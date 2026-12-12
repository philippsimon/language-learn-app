import { LANGS, type Lang } from './languages.ts';

export interface Word {
  /** Stable id derived from the German headword; progress is stored under it. */
  id: string;
  topic: string;
  /** German plural, if the word is a noun with a plural form. */
  plural?: string;
  /** Translations; several meanings are separated by ";" (see `alternatives`). */
  text: Record<Lang, string>;
  /** 1 = learn first, 2 = useful, 3 = less common. New words are introduced in this order. */
  priority: Priority;
}

export const PRIORITIES = [1, 2, 3] as const;
export type Priority = (typeof PRIORITIES)[number];

export interface Alternative {
  text: string;
  /** Short note on when this translation applies, e.g. "school" or "music". */
  context?: string;
}

/** Splits "card; map; ticket (cinema, train)" into translations with optional context notes. */
export function alternatives(text: string): Alternative[] {
  return text.split(';').map(part => part.trim()).filter(Boolean).map(part => {
    const match = /^(.*?)\s*\(([^()]*)\)$/.exec(part);
    return match?.[1] ? { text: match[1], context: match[2] } : { text: part };
  });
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
 * `topic|German|German plural|en|es|fr|it|pt|priority`; `-` means "no plural".
 */
export function parseWordList(source: string): Word[] {
  const words: Word[] = [];
  const ids = new Set<string>();
  source.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const fields = line.split('|').map(field => field.trim());
    if (fields.length !== 9 || fields.some(field => !field)) {
      throw new Error(`Word list line ${index + 1}: expected 9 nonempty fields`);
    }
    const [topic, de, plural, ...rest] = fields as [string, string, string, ...string[]];
    const translations = rest.slice(0, 5);
    const priority = Number(rest[5]);
    if (!(PRIORITIES as readonly number[]).includes(priority)) {
      throw new Error(`Word list line ${index + 1}: priority must be 1, 2 or 3`);
    }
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
    words.push({ id, topic, text, priority: priority as Priority, ...(plural !== '-' ? { plural } : {}) });
  });
  return words;
}

/** German plural with its article, e.g. "die Äpfel". */
export function germanPlural(word: Word): string | undefined {
  return word.plural ? `die ${word.plural}` : undefined;
}
