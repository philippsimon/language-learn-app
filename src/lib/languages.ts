export const LANGS = ['de', 'en', 'es', 'fr', 'it', 'pt'] as const;
export type Lang = (typeof LANGS)[number];

export const MAX_TARGET_LANGS = 4;

export const LANG_INFO: Record<Lang, { name: string; native: string; flag: string; speech: string }> = {
  de: { name: 'German', native: 'Deutsch', flag: '🇩🇪', speech: 'de-DE' },
  en: { name: 'English', native: 'English', flag: '🇬🇧', speech: 'en-GB' },
  es: { name: 'Spanish', native: 'Español', flag: '🇪🇸', speech: 'es-ES' },
  fr: { name: 'French', native: 'Français', flag: '🇫🇷', speech: 'fr-FR' },
  it: { name: 'Italian', native: 'Italiano', flag: '🇮🇹', speech: 'it-IT' },
  pt: { name: 'Portuguese', native: 'Português', flag: '🇵🇹', speech: 'pt-PT' },
};

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value);
}

/** First browser language the app supports, else English. */
export function detectLanguage(languages: readonly string[] = globalThis.navigator?.languages ?? []): Lang {
  for (const tag of languages) {
    const base = tag.toLowerCase().split('-')[0];
    if (isLang(base)) return base;
  }
  return 'en';
}
