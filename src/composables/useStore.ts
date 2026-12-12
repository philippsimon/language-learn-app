import { reactive, watch } from 'vue';
import { loadState, saveState, type AppState } from '../lib/storage.ts';

function browserStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

const state = reactive<AppState>(loadState(browserStorage()));

watch(state, value => {
  try {
    saveState(browserStorage(), value);
  } catch (error) {
    console.error('Could not save progress', error);
  }
}, { deep: true });

/** The single app state, persisted to localStorage on every change. */
export function useStore(): AppState {
  return state;
}

/** Replaces the whole state, e.g. after an import or reset. */
export function replaceState(next: AppState): void {
  state.settings = next.settings;
  state.progress = next.progress;
  state.log = next.log;
}
