import { createI18n } from 'vue-i18n';
import type { LANGS, Lang } from '../lib/languages.ts';
import de from './de.ts';
import en from './en.ts';
import es from './es.ts';
import fr from './fr.ts';
import it from './it.ts';
import pt from './pt.ts';

export type Messages = typeof en;

export const UI_LOCALES: Record<Lang, string> = { de: 'de-DE', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', pt: 'pt-PT' };

export { detectLanguage } from '../lib/languages.ts';

export const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages: { de, en, es, fr, it, pt } satisfies Record<(typeof LANGS)[number], Messages>,
});

/** Language name in the UI language as used inside a sentence, e.g. "spagnolo" for es in it. */
export function languageNameInline(lang: Lang, uiLang: Lang): string {
  return new Intl.DisplayNames([UI_LOCALES[uiLang]], { type: 'language' }).of(lang) ?? lang;
}

/** Language name as a label, starting with a capital letter, e.g. "Spagnolo". */
export function languageName(lang: Lang, uiLang: Lang): string {
  const name = languageNameInline(lang, uiLang);
  return name.charAt(0).toLocaleUpperCase(UI_LOCALES[uiLang]) + name.slice(1);
}
