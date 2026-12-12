import { describe, expect, it } from 'vitest';
import { defaultState, exportState, importState, loadState, sanitizeSettings, saveState, STORAGE_KEY } from './storage.ts';

describe('settings', () => {
  it('keeps at most four studied languages and never the base language', () => {
    const settings = sanitizeSettings({ baseLang: 'de', targetLangs: ['de', 'en', 'es', 'fr', 'it', 'pt', 'xx'] });
    expect(settings.targetLangs).toEqual(['en', 'es', 'fr', 'it']);
  });

  it('falls back to one studied language', () => {
    expect(sanitizeSettings({ baseLang: 'en', targetLangs: [] }).targetLangs).toEqual(['de']);
  });
});

describe('export and import', () => {
  it('round-trips the state', () => {
    const state = defaultState();
    state.progress.de = { apfel: { box: 3, due: '2026-12-16', last: '2026-12-12', known: 2, unknown: 1 } };
    state.log['2026-12-12'] = { reviews: 3, known: 2, newWords: 1 };
    expect(importState(exportState(state))).toEqual(state);
  });

  it('rejects files from elsewhere and drops malformed cards', () => {
    expect(() => importState('nope')).toThrow(/JSON/);
    expect(() => importState('{"app":"other"}')).toThrow(/not a progress export/);
    const file = JSON.parse(exportState(defaultState()));
    file.state.progress = { de: { ok: { box: 1, due: '2026-12-13', last: '2026-12-12', known: 0, unknown: 1 }, bad: { box: 9 } }, xx: {} };
    expect(importState(JSON.stringify(file)).progress).toEqual({ de: { ok: { box: 1, due: '2026-12-13', last: '2026-12-12', known: 0, unknown: 1 } } });
  });
});

describe('localStorage', () => {
  it('saves and loads, and starts fresh on corrupt data', () => {
    const memory = new Map<string, string>();
    const storage = { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => void memory.set(key, value) };
    const state = defaultState();
    state.settings.targetLangs = ['es', 'fr'];
    saveState(storage, state);
    expect(loadState(storage)).toEqual(state);
    memory.set(STORAGE_KEY, '{broken');
    expect(loadState(storage)).toEqual(defaultState());
  });
});
