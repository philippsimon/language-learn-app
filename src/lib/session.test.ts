import { describe, expect, it } from 'vitest';
import { answerCard, planSession } from './session.ts';
import { defaultState, type AppState } from './storage.ts';
import type { Word } from './words.ts';

const words: Word[] = ['eins', 'zwei', 'drei', 'vier', 'fuenf'].map(id => ({
  id,
  topic: 'numbers',
  text: { de: id, en: id, es: id, fr: id, it: id, pt: id },
  priority: 1,
}));
const today = '2026-12-12';
const noShuffle = () => 0.99;

function state(overrides: Partial<AppState['settings']> = {}): AppState {
  const s = defaultState();
  s.settings = { ...s.settings, baseLang: 'de', targetLangs: ['en', 'es'], newPerDay: 3, ...overrides };
  return s;
}

describe('planSession', () => {
  it('limits new words per day and asks all studied languages', () => {
    const plan = planSession(words, state(), today, noShuffle);
    expect(plan.newCount).toBe(3);
    expect(plan.cards.map(card => card.wordId)).toEqual(['eins', 'zwei', 'drei']);
    expect(plan.cards.every(card => card.langs.join() === 'en,es')).toBe(true);
  });

  it('puts due reviews first and only asks the due languages', () => {
    const s = state({ newPerDay: 0 });
    s.progress.en = { vier: { box: 2, due: today, last: '2026-12-10', known: 1, unknown: 0 } };
    s.progress.es = { vier: { box: 3, due: '2026-12-20', last: '2026-12-10', known: 2, unknown: 0 } };
    const plan = planSession(words, s, today, noShuffle);
    expect(plan.cards).toEqual([{ wordId: 'vier', langs: ['en'], backward: false, repeat: false }]);
  });

  it('introduces higher-priority words first', () => {
    const mixed = words.map((word, i) => ({ ...word, priority: (i < 3 ? 2 : 1) as 1 | 2 }));
    expect(planSession(mixed, state(), today, noShuffle).cards.map(card => card.wordId)).toEqual(['vier', 'fuenf', 'eins']);
  });

  it('respects new words already introduced today', () => {
    const s = state();
    s.log[today] = { reviews: 4, known: 4, newWords: 2 };
    expect(planSession(words, s, today, noShuffle).newCount).toBe(1);
  });
});

describe('answerCard', () => {
  it('updates boxes per language and repeats unknown languages later', () => {
    const s = state();
    const { cards } = planSession(words, s, today, noShuffle);
    const queue = answerCard(s, cards, { en: true, es: false }, today);
    expect(s.progress.en?.eins?.box).toBe(2);
    expect(s.progress.es?.eins?.box).toBe(1);
    expect(s.log[today]).toEqual({ reviews: 2, known: 1, newWords: 1 });
    expect(queue.map(card => card.wordId)).toEqual(['zwei', 'drei', 'eins']);
    expect(queue[2]).toMatchObject({ langs: ['es'], repeat: true });

    // A repeat changes nothing in the boxes or the log.
    const after = answerCard(s, [queue[2]!], { es: true }, today);
    expect(after).toEqual([]);
    expect(s.progress.es?.eins?.box).toBe(1);
    expect(s.log[today]?.reviews).toBe(2);
  });
});
