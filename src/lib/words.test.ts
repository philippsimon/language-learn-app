import { describe, expect, it } from 'vitest';
import { LANGS } from './languages.ts';
import { alternatives, parseWordList, slugify } from './words.ts';
import source from '../data/goethe-a1-fit1.txt?raw';


describe('word list', () => {
  const words = parseWordList(source);

  it('contains the Goethe A1 Fit1 headwords with all five translations', () => {
    expect(words.length).toBeGreaterThan(650);
    for (const word of words) {
      for (const lang of LANGS) expect(word.text[lang], `${word.id} ${lang}`).toBeTruthy();
    }
  });

  it('has stable unique ids', () => {
    expect(new Set(words.map(word => word.id)).size).toBe(words.length);
    expect(words.find(word => word.id === 'der-apfel')).toMatchObject({ plural: 'Äpfel', text: { en: 'apple' } });
    expect(slugify('die Größe')).toBe('die-groesse');
  });

  it('has priorities and words with several translations', () => {
    expect(new Set(words.map(word => word.priority))).toEqual(new Set([1, 2, 3]));
    const karte = words.find(word => word.id === 'die-karte');
    expect(alternatives(karte!.text.en)).toEqual([{ text: 'card' }, { text: 'map' }, { text: 'ticket', context: 'cinema, train' }]);
  });

  it('rejects malformed lines', () => {
    expect(() => parseWordList('food|der Apfel|Äpfel|apple')).toThrow(/9 nonempty fields/);
    expect(() => parseWordList('nope|a|-|a|a|a|a|a|1')).toThrow(/unknown topic/);
    expect(() => parseWordList('food|a|-|a|a|a|a|a|4')).toThrow(/priority/);
  });
});
