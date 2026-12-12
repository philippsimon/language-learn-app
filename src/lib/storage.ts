import { isDay } from './dates.ts';
import { LANGS, MAX_TARGET_LANGS, isLang, type Lang } from './languages.ts';
import { isBox, type CardState } from './leitner.ts';
import { TOPICS } from './words.ts';

export const STORAGE_KEY = 'language-learn-app:state';
export const STATE_VERSION = 1;
export const EXPORT_APP_ID = 'language-learn-app';

export type Direction = 'forward' | 'backward' | 'mixed';
export type ThemeChoice = 'light' | 'dark' | 'system';

export interface Settings {
  /** The language the user already knows; shown as the question by default. */
  baseLang: Lang;
  /** One to four languages that are studied in parallel. */
  targetLangs: Lang[];
  /** Maximum number of words introduced per day. */
  newPerDay: number;
  /** Topics to study; empty means all topics. */
  topics: string[];
  /** forward: base → targets, backward: targets → base, mixed: random. */
  direction: Direction;
  theme: ThemeChoice;
}

export interface DayLog {
  reviews: number;
  known: number;
  newWords: number;
}

export interface AppState {
  version: typeof STATE_VERSION;
  settings: Settings;
  /** Leitner state per studied language and word id. */
  progress: Partial<Record<Lang, Record<string, CardState>>>;
  /** Study log per day (YYYY-MM-DD). */
  log: Record<string, DayLog>;
}

export interface ExportFile {
  app: typeof EXPORT_APP_ID;
  exportedAt: string;
  state: AppState;
}

export function defaultSettings(): Settings {
  return { baseLang: 'en', targetLangs: ['de'], newPerDay: 10, topics: [], direction: 'forward', theme: 'system' };
}

export function defaultState(): AppState {
  return { version: STATE_VERSION, settings: defaultSettings(), progress: {}, log: {} };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function count(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : undefined;
}

export function sanitizeSettings(value: unknown): Settings {
  const defaults = defaultSettings();
  if (!isRecord(value)) return defaults;
  const baseLang = isLang(value.baseLang) ? value.baseLang : defaults.baseLang;
  let targetLangs = Array.isArray(value.targetLangs)
    ? [...new Set(value.targetLangs.filter(isLang))].filter(lang => lang !== baseLang).slice(0, MAX_TARGET_LANGS)
    : [];
  if (targetLangs.length === 0) {
    targetLangs = [LANGS.find(lang => lang !== baseLang) ?? 'de'];
  }
  const newPerDay = count(value.newPerDay);
  const topics = Array.isArray(value.topics)
    ? [...new Set(value.topics.filter((topic): topic is string => typeof topic === 'string' && topic in TOPICS))]
    : [];
  const direction = value.direction === 'backward' || value.direction === 'mixed' ? value.direction : 'forward';
  const theme = value.theme === 'light' || value.theme === 'dark' ? value.theme : 'system';
  return {
    baseLang,
    targetLangs,
    newPerDay: newPerDay !== undefined ? Math.min(newPerDay, 200) : defaults.newPerDay,
    topics,
    direction,
    theme,
  };
}

function sanitizeCard(value: unknown): CardState | undefined {
  if (!isRecord(value) || !isBox(value.box) || !isDay(value.due) || !isDay(value.last)) return undefined;
  const known = count(value.known);
  const unknown = count(value.unknown);
  if (known === undefined || unknown === undefined) return undefined;
  return { box: value.box, due: value.due, last: value.last, known, unknown };
}

/** Validates untrusted data (localStorage or an uploaded file) and drops anything malformed. */
export function sanitizeState(value: unknown): AppState {
  if (!isRecord(value) || value.version !== STATE_VERSION) {
    throw new Error('Unsupported or missing progress format version.');
  }
  const progress: AppState['progress'] = {};
  if (isRecord(value.progress)) {
    for (const [lang, cards] of Object.entries(value.progress)) {
      if (!isLang(lang) || !isRecord(cards)) continue;
      const clean: Record<string, CardState> = {};
      for (const [id, card] of Object.entries(cards)) {
        const state = sanitizeCard(card);
        if (state && /^[a-z0-9-]{1,100}$/.test(id)) clean[id] = state;
      }
      progress[lang] = clean;
    }
  }
  const log: Record<string, DayLog> = {};
  if (isRecord(value.log)) {
    for (const [day, entry] of Object.entries(value.log)) {
      if (!isDay(day) || !isRecord(entry)) continue;
      const reviews = count(entry.reviews);
      const known = count(entry.known);
      const newWords = count(entry.newWords);
      if (reviews !== undefined && known !== undefined && newWords !== undefined) {
        log[day] = { reviews, known, newWords };
      }
    }
  }
  return { version: STATE_VERSION, settings: sanitizeSettings(value.settings), progress, log };
}

export function loadState(storage: Pick<Storage, 'getItem'> | undefined): AppState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    return raw ? sanitizeState(JSON.parse(raw)) : defaultState();
  } catch {
    return defaultState();
  }
}

export function saveState(storage: Pick<Storage, 'setItem'> | undefined, state: AppState): void {
  storage?.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function exportState(state: AppState, now: Date = new Date()): string {
  const file: ExportFile = { app: EXPORT_APP_ID, exportedAt: now.toISOString(), state };
  return JSON.stringify(file, null, 2);
}

/** Parses an exported file. Throws an Error with a readable message on invalid input. */
export function importState(text: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('The file is not valid JSON.');
  }
  if (!isRecord(parsed) || parsed.app !== EXPORT_APP_ID) {
    throw new Error('The file is not a progress export of this app.');
  }
  return sanitizeState(parsed.state);
}
