import { addDays } from './dates.ts';

/**
 * Leitner system with five boxes. A known card moves up one box, an unknown
 * card goes back to box 1. The box decides when the card is due again.
 */
export const BOXES = [1, 2, 3, 4, 5] as const;
export type Box = (typeof BOXES)[number];

/** Days until the next review after a card lands in the box. */
export const BOX_INTERVAL_DAYS: Record<Box, number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
/** Interval when a card in the last box is known again. */
export const MASTERED_INTERVAL_DAYS = 32;

export interface CardState {
  box: Box;
  /** Next review day (YYYY-MM-DD). */
  due: string;
  /** Last review day (YYYY-MM-DD). */
  last: string;
  known: number;
  unknown: number;
}

export function isBox(value: unknown): value is Box {
  return typeof value === 'number' && (BOXES as readonly number[]).includes(value);
}

/** Applies one self-assessment to a card (undefined = never studied). */
export function review(state: CardState | undefined, knew: boolean, today: string): CardState {
  const known = (state?.known ?? 0) + (knew ? 1 : 0);
  const unknown = (state?.unknown ?? 0) + (knew ? 0 : 1);
  if (!knew) {
    return { box: 1, due: addDays(today, BOX_INTERVAL_DAYS[1]), last: today, known, unknown };
  }
  if (!state) {
    // Known at first sight: skip the first box.
    return { box: 2, due: addDays(today, BOX_INTERVAL_DAYS[2]), last: today, known, unknown };
  }
  if (state.box === 5) {
    return { box: 5, due: addDays(today, MASTERED_INTERVAL_DAYS), last: today, known, unknown };
  }
  const box = (state.box + 1) as Box;
  return { box, due: addDays(today, BOX_INTERVAL_DAYS[box]), last: today, known, unknown };
}

export function isDue(state: CardState | undefined, today: string): boolean {
  return state !== undefined && state.due <= today;
}
