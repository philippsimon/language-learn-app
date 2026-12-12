import { describe, expect, it } from 'vitest';
import { isDue, review } from './leitner.ts';

describe('review', () => {
  it('puts a new known card into box 2 and an unknown one into box 1', () => {
    expect(review(undefined, true, '2026-12-12')).toEqual({ box: 2, due: '2026-12-14', last: '2026-12-12', known: 1, unknown: 0 });
    expect(review(undefined, false, '2026-12-12')).toEqual({ box: 1, due: '2026-12-13', last: '2026-12-12', known: 0, unknown: 1 });
  });

  it('moves a known card up one box with growing intervals', () => {
    const box3 = review({ box: 2, due: '2026-12-12', last: '2026-12-10', known: 1, unknown: 0 }, true, '2026-12-12');
    expect(box3).toMatchObject({ box: 3, due: '2026-12-16' });
    expect(review({ ...box3, box: 4 }, true, '2026-12-12')).toMatchObject({ box: 5, due: '2026-12-28' });
    expect(review({ ...box3, box: 5 }, true, '2026-12-12')).toMatchObject({ box: 5, due: '2027-01-13' });
  });

  it('sends an unknown card back to box 1', () => {
    expect(review({ box: 4, due: '2026-12-12', last: '2026-12-04', known: 3, unknown: 0 }, false, '2026-12-12'))
      .toEqual({ box: 1, due: '2026-12-13', last: '2026-12-12', known: 3, unknown: 1 });
  });

  it('is due on or after its day only', () => {
    const state = review(undefined, true, '2026-12-12');
    expect(isDue(state, '2026-12-13')).toBe(false);
    expect(isDue(state, '2026-12-14')).toBe(true);
    expect(isDue(undefined, '2026-12-14')).toBe(false);
  });
});
