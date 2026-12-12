import { LANGS, type Lang } from './languages.ts';

export interface Word {
  /** Stable id derived from the German headword; progress is stored under it. */
  id: string;
  topic: string;
  /** German plural, if the word is a noun with a plural form. */
  plural?: string;
  text: Record<Lang, string>;
}

export const TOPICS: Record<string, string> = {
  general: 'Basic words',
  verbs: 'Verbs',
  adjectives: 'Adjectives',
  people: 'People & family',
  body: 'Body & health',
  home: 'Home',
  food: 'Food & drink',
  school: 'School & learning',
  time: 'Time & calendar',
  numbers: 'Numbers & measures',
  colors: 'Colours',
  travel: 'Travel & countries',
  city: 'Town',
  shopping: 'Shopping & money',
  clothes: 'Clothes & things',
  leisure: 'Leisure & hobbies',
  media: 'Media & communication',
  nature: 'Nature & animals',
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Parses the word list. Each non-comment line is
 * `topic|German|German plural|en|es|fr|it|pt`; `-` means "no plural".
 */
export function parseWordList(source: string): Word[] {
  const words: Word[] = [];
  const ids = new Set<string>();
  source.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const fields = line.split('|').map(field => field.trim());
    if (fields.length !== 8 || fields.some(field => !field)) {
      throw new Error(`Word list line ${index + 1}: expected 8 nonempty fields`);
    }
    const [topic, de, plural, ...translations] = fields as [string, string, string, ...string[]];
    if (!(topic in TOPICS)) {
      throw new Error(`Word list line ${index + 1}: unknown topic ${topic}`);
    }
    const id = slugify(de);
    if (!id || ids.has(id)) {
      throw new Error(`Word list line ${index + 1}: duplicate or empty id "${id}"`);
    }
    ids.add(id);
    const text = { de } as Record<Lang, string>;
    LANGS.slice(1).forEach((lang, i) => {
      text[lang] = translations[i] ?? '';
    });
    words.push({ id, topic, text, ...(plural !== '-' ? { plural } : {}) });
  });
  return words;
}

/** German plural with its article, e.g. "die Äpfel". */
export function germanPlural(word: Word): string | undefined {
  return word.plural ? `die ${word.plural}` : undefined;
}
