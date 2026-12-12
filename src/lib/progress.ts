import { BOXES, isDue, type Box } from './leitner.ts';
import type { Lang } from './languages.ts';
import type { AppState } from './storage.ts';
import type { Word } from './words.ts';

export interface LangSummary {
  lang: Lang;
  total: number;
  studied: number;
  due: number;
  boxes: Record<Box, number>;
}

export function summarize(words: Word[], state: AppState, lang: Lang, today: string): LangSummary {
  const cards = state.progress[lang] ?? {};
  const boxes = Object.fromEntries(BOXES.map(box => [box, 0])) as Record<Box, number>;
  let studied = 0;
  let due = 0;
  for (const word of words) {
    const card = cards[word.id];
    if (!card) continue;
    studied++;
    boxes[card.box]++;
    if (isDue(card, today)) due++;
  }
  return { lang, total: words.length, studied, due, boxes };
}
