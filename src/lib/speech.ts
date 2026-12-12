import { LANG_INFO, type Lang } from './languages.ts';

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Reads a word aloud with the browser's built-in voices (no network use by the app). */
export function speak(text: string, lang: Lang): void {
  if (!canSpeak()) return;
  const utterance = new SpeechSynthesisUtterance(text.replace(/\(.*?\)/g, '').replace(/[;/]/g, ','));
  utterance.lang = LANG_INFO[lang].speech;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
