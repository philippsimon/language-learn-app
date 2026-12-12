import { isDue, review, type CardState } from './leitner.ts';
import type { Lang } from './languages.ts';
import type { AppState, Direction } from './storage.ts';
import type { Word } from './words.ts';

export interface SessionCard {
  wordId: string;
  /** Studied languages asked on this card. */
  langs: Lang[];
  /** Shows the studied languages and asks for the base language. */
  backward: boolean;
  /** True for a repeat of a card that was not known earlier in this session. */
  repeat: boolean;
}

export interface SessionPlan {
  cards: SessionCard[];
  reviewCount: number;
  newCount: number;
}

/** Position at which an unknown card comes back in the same session. */
export const REPEAT_GAP = 3;

export type Random = () => number;

export function shuffle<T>(items: T[], random: Random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

function cardState(state: AppState, lang: Lang, wordId: string): CardState | undefined {
  return state.progress[lang]?.[wordId];
}

export function wordsInScope(words: Word[], state: AppState): Word[] {
  const { topics } = state.settings;
  return topics.length ? words.filter(word => topics.includes(word.topic)) : words;
}

export function newWordsLeftToday(state: AppState, today: string): number {
  return Math.max(0, state.settings.newPerDay - (state.log[today]?.newWords ?? 0));
}

function backwardFor(direction: Direction, random: Random): boolean {
  return direction === 'backward' || (direction === 'mixed' && random() < 0.5);
}

/**
 * Builds today's session: every word with a due studied language, then up to
 * the remaining daily limit of words never studied in any selected language.
 */
export function planSession(words: Word[], state: AppState, today: string, random: Random = Math.random): SessionPlan {
  const { targetLangs, direction } = state.settings;
  const reviews: SessionCard[] = [];
  const fresh: SessionCard[] = [];
  let newLeft = newWordsLeftToday(state, today);
  // Stable sort: higher-priority words are introduced first, in list order.
  const ordered = [...wordsInScope(words, state)].sort((a, b) => a.priority - b.priority);
  for (const word of ordered) {
    const due = targetLangs.filter(lang => isDue(cardState(state, lang, word.id), today));
    const unseen = targetLangs.filter(lang => !cardState(state, lang, word.id));
    if (due.length) {
      // A language added later is introduced together with the due review.
      reviews.push({ wordId: word.id, langs: targetLangs.filter(l => due.includes(l) || unseen.includes(l)), backward: false, repeat: false });
    } else if (unseen.length === targetLangs.length && newLeft > 0) {
      fresh.push({ wordId: word.id, langs: [...targetLangs], backward: false, repeat: false });
      newLeft--;
    } else if (unseen.length && unseen.length < targetLangs.length && newLeft > 0) {
      // Known in some languages, never studied in a newly added one.
      fresh.push({ wordId: word.id, langs: unseen, backward: false, repeat: false });
      newLeft--;
    }
  }
  const cards = [...shuffle(reviews, random), ...fresh].map(card => ({ ...card, backward: backwardFor(direction, random) }));
  return { cards, reviewCount: reviews.length, newCount: fresh.length };
}

/** Whether a card introduces a word that has no progress in any language yet. */
export function isNewWord(state: AppState, wordId: string): boolean {
  return Object.values(state.progress).every(cards => !cards?.[wordId]);
}

/**
 * Records the answers for one card and returns the remaining queue. Unknown
 * languages come back later in the session; repeats do not move boxes again.
 */
export function answerCard(
  state: AppState,
  queue: SessionCard[],
  answers: Partial<Record<Lang, boolean>>,
  today: string,
): SessionCard[] {
  const [card, ...rest] = queue;
  if (!card) return queue;
  const log = (state.log[today] ??= { reviews: 0, known: 0, newWords: 0 });
  if (!card.repeat) {
    if (isNewWord(state, card.wordId)) log.newWords++;
    for (const lang of card.langs) {
      const knew = answers[lang] === true;
      const cards = (state.progress[lang] ??= {});
      cards[card.wordId] = review(cards[card.wordId], knew, today);
      log.reviews++;
      if (knew) log.known++;
    }
  }
  const missed = card.langs.filter(lang => answers[lang] !== true);
  if (!missed.length) return rest;
  const again: SessionCard = { ...card, langs: missed, repeat: true };
  return [...rest.slice(0, REPEAT_GAP), again, ...rest.slice(REPEAT_GAP)];
}
