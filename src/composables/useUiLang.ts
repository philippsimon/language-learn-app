import { computed } from 'vue';
import { detectLanguage, languageName, languageNameInline } from '../i18n/index.ts';
import type { Lang } from '../lib/languages.ts';
import { useStore } from './useStore.ts';

/** The resolved UI language and helpers for language names in it. */
export function useUiLang() {
  const store = useStore();
  const uiLang = computed<Lang>(() => (store.settings.uiLang === 'auto' ? detectLanguage() : store.settings.uiLang));
  return {
    uiLang,
    langName: (lang: Lang) => languageName(lang, uiLang.value),
    langNameInline: (lang: Lang) => languageNameInline(lang, uiLang.value),
  };
}
