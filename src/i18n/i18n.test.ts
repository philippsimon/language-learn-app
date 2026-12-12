import { describe, expect, it } from 'vitest';
import { TOPICS } from '../lib/words.ts';
import { LANGS } from '../lib/languages.ts';
import { detectLanguage, i18n, languageName, languageNameInline } from './index.ts';

function keys(value: unknown, prefix = ''): string[] {
  return typeof value === 'object' && value !== null
    ? Object.entries(value).flatMap(([key, child]) => keys(child, `${prefix}${key}.`))
    : [prefix.slice(0, -1)];
}

describe('i18n', () => {
  it('picks the first supported browser language, else English', () => {
    expect(detectLanguage(['pt-PT', 'en'])).toBe('pt');
    expect(detectLanguage(['nl-NL', 'fr-CH', 'de'])).toBe('fr');
    expect(detectLanguage(['ja'])).toBe('en');
    expect(detectLanguage([])).toBe('en');
  });

  it('has every message and topic in every UI language', () => {
    const messages = i18n.global.messages.value as Record<string, unknown>;
    const reference = keys(messages.en).sort();
    for (const lang of LANGS) expect(keys(messages[lang]).sort(), lang).toEqual(reference);
    expect(Object.keys((messages.en as { topics: object }).topics).sort()).toEqual(Object.keys(TOPICS).sort());
  });

  it('names languages in the UI language', () => {
    expect(languageName('es', 'de')).toBe('Spanisch');
    expect(languageNameInline('de', 'it')).toBe('tedesco');
    expect(languageName('de', 'pt')).toBe('Alemão');
  });
});
