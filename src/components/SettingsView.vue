<script setup lang="ts">
import { computed, ref } from 'vue';
import { mdiDelete, mdiDownload, mdiUpload } from '@mdi/js';
import { replaceState, useStore } from '../composables/useStore.ts';
import { toDay } from '../lib/dates.ts';
import { LANGS, LANG_INFO, MAX_TARGET_LANGS, type Lang } from '../lib/languages.ts';
import { defaultState, exportState, importState, sanitizeSettings, type AppState } from '../lib/storage.ts';
import { TOPICS } from '../lib/words.ts';

const store = useStore();
const fileInput = ref<HTMLInputElement | null>(null);
const pendingImport = ref<AppState | null>(null);
const confirmReset = ref(false);
const message = ref<{ text: string; color: string } | null>(null);

const langItems = LANGS.map(lang => ({ value: lang, title: `${LANG_INFO[lang].flag} ${LANG_INFO[lang].name}` }));
const topicItems = Object.entries(TOPICS).map(([value, title]) => ({ value, title }));

const baseLang = computed({
  get: () => store.settings.baseLang,
  set: (lang: Lang) => {
    store.settings = sanitizeSettings({ ...store.settings, baseLang: lang });
  },
});

const targetLangs = computed({
  get: () => store.settings.targetLangs,
  set: (langs: Lang[]) => {
    // At least one language stays selected.
    if (langs.length) store.settings.targetLangs = langs.slice(0, MAX_TARGET_LANGS);
  },
});

function download(): void {
  const blob = new Blob([exportState(store)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `vocabulary-progress-${toDay()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

async function onFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    pendingImport.value = importState(await file.text());
  } catch (error) {
    message.value = { text: error instanceof Error ? error.message : 'Import failed.', color: 'error' };
  }
}

function applyImport(): void {
  if (!pendingImport.value) return;
  replaceState(pendingImport.value);
  pendingImport.value = null;
  message.value = { text: 'Progress imported.', color: 'success' };
}

function reset(): void {
  replaceState(defaultState());
  confirmReset.value = false;
  message.value = { text: 'Progress reset.', color: 'success' };
}
</script>

<template>
  <div class="mx-auto settings">
    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-4">Languages</div>
      <v-select v-model="baseLang" :items="langItems" label="I know" variant="outlined" hint="Shown as the question" persistent-hint class="mb-4" />
      <div class="text-body-medium mb-2">I am learning (up to {{ MAX_TARGET_LANGS }} at the same time)</div>
      <v-chip-group v-model="targetLangs" multiple :max="MAX_TARGET_LANGS" column selected-class="text-primary">
        <v-chip v-for="lang in LANGS.filter(l => l !== store.settings.baseLang)" :key="lang" :value="lang" filter variant="outlined">
          {{ LANG_INFO[lang].flag }} {{ LANG_INFO[lang].name }}
        </v-chip>
      </v-chip-group>
      <p class="text-body-small text-medium-emphasis mt-1">Each language keeps its own progress, so you can add or remove one at any time.</p>
    </v-card>

    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-4">Study</div>
      <v-radio-group v-model="store.settings.direction" label="Question" inline>
        <v-radio value="forward" :label="`${LANG_INFO[store.settings.baseLang].name} → learning`" />
        <v-radio value="backward" :label="`Learning → ${LANG_INFO[store.settings.baseLang].name}`" />
        <v-radio value="mixed" label="Mixed" />
      </v-radio-group>
      <v-number-input v-model="store.settings.newPerDay" :min="0" :max="200" label="New words per day" variant="outlined" control-variant="split" class="mb-2" />
      <v-autocomplete
        v-model="store.settings.topics"
        :items="topicItems"
        label="Topics"
        placeholder="All topics"
        persistent-placeholder
        multiple
        chips
        closable-chips
        clearable
        variant="outlined"
      />
    </v-card>

    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-4">Appearance</div>
      <v-btn-toggle v-model="store.settings.theme" mandatory color="primary" variant="outlined" divided>
        <v-btn value="light">Light</v-btn>
        <v-btn value="system">System</v-btn>
        <v-btn value="dark">Dark</v-btn>
      </v-btn-toggle>
    </v-card>

    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-2">Your data</div>
      <p class="text-body-medium mb-4">
        Progress is saved only in this browser. Download it as a file to keep a backup or to continue on another device.
      </p>
      <div class="d-flex flex-wrap ga-3">
        <v-btn color="primary" :prepend-icon="mdiDownload" @click="download">Download progress</v-btn>
        <v-btn variant="tonal" :prepend-icon="mdiUpload" @click="fileInput?.click()">Upload progress</v-btn>
        <v-btn variant="text" color="error" :prepend-icon="mdiDelete" @click="confirmReset = true">Reset</v-btn>
      </div>
      <input ref="fileInput" type="file" accept="application/json,.json" hidden @change="onFile" />
    </v-card>

    <v-dialog :model-value="pendingImport !== null" max-width="420" @update:model-value="pendingImport = null">
      <v-card title="Replace progress?" text="The uploaded file replaces the progress and settings in this browser. Download a backup first if you want to keep them.">
        <template #actions>
          <v-btn @click="pendingImport = null">Cancel</v-btn>
          <v-btn color="primary" @click="applyImport">Replace</v-btn>
        </template>
      </v-card>
    </v-dialog>

    <v-dialog v-model="confirmReset" max-width="420">
      <v-card title="Reset all progress?" text="This deletes all progress and settings in this browser. It cannot be undone unless you have a downloaded file.">
        <template #actions>
          <v-btn @click="confirmReset = false">Cancel</v-btn>
          <v-btn color="error" @click="reset">Reset</v-btn>
        </template>
      </v-card>
    </v-dialog>

    <v-snackbar :model-value="message !== null" :color="message?.color" timeout="3000" @update:model-value="message = null">
      {{ message?.text }}
    </v-snackbar>
  </div>
</template>

<style scoped>
.settings { max-width: 640px; }
</style>
