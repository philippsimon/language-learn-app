<script setup lang="ts">
import { computed, ref } from 'vue';
import { mdiDelete, mdiDownload, mdiUpload } from '@mdi/js';
import { useI18n } from 'vue-i18n';
import { replaceState, useStore } from '../composables/useStore.ts';
import { useUiLang } from '../composables/useUiLang.ts';
import { toDay } from '../lib/dates.ts';
import { LANGS, LANG_INFO, MAX_TARGET_LANGS, type Lang } from '../lib/languages.ts';
import { defaultState, exportState, ImportError, importState, sanitizeSettings, type AppState } from '../lib/storage.ts';
import { TOPICS } from '../lib/words.ts';

const store = useStore();
const { t } = useI18n();
const { langName } = useUiLang();
const fileInput = ref<HTMLInputElement | null>(null);
const pendingImport = ref<AppState | null>(null);
const confirmReset = ref(false);
const message = ref<{ text: string; color: string } | null>(null);

const langItems = computed(() => LANGS.map(lang => ({ value: lang, title: `${LANG_INFO[lang].flag} ${langName(lang)}` })));
// UI languages are named in their own language so everyone finds theirs.
const uiLangItems = computed(() => [
  { value: 'auto', title: t('settings.automatic') },
  ...LANGS.map(lang => ({ value: lang, title: `${LANG_INFO[lang].flag} ${LANG_INFO[lang].native}` })),
]);
const topicItems = computed(() => Object.keys(TOPICS).map(value => ({ value, title: t(`topics.${value}`) })));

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
    message.value = { text: t(`settings.importErrors.${error instanceof ImportError ? error.code : 'json'}`), color: 'error' };
  }
}

function applyImport(): void {
  if (!pendingImport.value) return;
  replaceState(pendingImport.value);
  pendingImport.value = null;
  message.value = { text: t('settings.imported'), color: 'success' };
}

function reset(): void {
  replaceState(defaultState());
  confirmReset.value = false;
  message.value = { text: t('settings.resetDone'), color: 'success' };
}
</script>

<template>
  <div class="mx-auto settings">
    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-4">{{ t('settings.languages') }}</div>
      <v-select v-model="store.settings.uiLang" :items="uiLangItems" :label="t('settings.appLanguage')" variant="outlined" class="mb-2" />
      <v-select v-model="baseLang" :items="langItems" :label="t('settings.iKnow')" variant="outlined" :hint="t('settings.shownAsQuestion')" persistent-hint class="mb-4" />
      <div class="text-body-medium mb-2">{{ t('settings.learning', { max: MAX_TARGET_LANGS }) }}</div>
      <v-chip-group v-model="targetLangs" multiple :max="MAX_TARGET_LANGS" column selected-class="text-primary">
        <v-chip v-for="lang in LANGS.filter(l => l !== store.settings.baseLang)" :key="lang" :value="lang" filter variant="outlined">
          {{ LANG_INFO[lang].flag }} {{ langName(lang) }}
        </v-chip>
      </v-chip-group>
      <p class="text-body-small text-medium-emphasis mt-1">{{ t('settings.ownProgress') }}</p>
    </v-card>

    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-4">{{ t('settings.study') }}</div>
      <v-radio-group v-model="store.settings.direction" :label="t('settings.question')" inline>
        <v-radio value="forward" :label="t('settings.forward', { lang: langName(store.settings.baseLang) })" />
        <v-radio value="backward" :label="t('settings.backward', { lang: langName(store.settings.baseLang) })" />
        <v-radio value="mixed" :label="t('settings.mixed')" />
      </v-radio-group>
      <v-number-input v-model="store.settings.newPerDay" :min="0" :max="200" :label="t('settings.newPerDay')" variant="outlined" control-variant="split" class="mb-2" />
      <v-autocomplete
        v-model="store.settings.topics"
        :items="topicItems"
        :label="t('settings.topics')"
        :placeholder="t('settings.allTopics')"
        persistent-placeholder
        multiple
        chips
        closable-chips
        clearable
        variant="outlined"
      />
    </v-card>

    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-4">{{ t('settings.appearance') }}</div>
      <v-btn-toggle v-model="store.settings.theme" mandatory color="primary" variant="outlined" divided>
        <v-btn value="light">{{ t('settings.light') }}</v-btn>
        <v-btn value="system">{{ t('settings.system') }}</v-btn>
        <v-btn value="dark">{{ t('settings.dark') }}</v-btn>
      </v-btn-toggle>
    </v-card>

    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-2">{{ t('settings.yourData') }}</div>
      <p class="text-body-medium mb-4">{{ t('settings.dataInfo') }}</p>
      <div class="d-flex flex-wrap ga-3">
        <v-btn color="primary" :prepend-icon="mdiDownload" @click="download">{{ t('settings.download') }}</v-btn>
        <v-btn variant="tonal" :prepend-icon="mdiUpload" @click="fileInput?.click()">{{ t('settings.upload') }}</v-btn>
        <v-btn variant="text" color="error" :prepend-icon="mdiDelete" @click="confirmReset = true">{{ t('settings.reset') }}</v-btn>
      </div>
      <input ref="fileInput" type="file" accept="application/json,.json" hidden @change="onFile" />
    </v-card>

    <v-dialog :model-value="pendingImport !== null" max-width="420" @update:model-value="pendingImport = null">
      <v-card :title="t('settings.replaceTitle')" :text="t('settings.replaceText')">
        <template #actions>
          <v-btn @click="pendingImport = null">{{ t('settings.cancel') }}</v-btn>
          <v-btn color="primary" @click="applyImport">{{ t('settings.replace') }}</v-btn>
        </template>
      </v-card>
    </v-dialog>

    <v-dialog v-model="confirmReset" max-width="420">
      <v-card :title="t('settings.resetTitle')" :text="t('settings.resetText')">
        <template #actions>
          <v-btn @click="confirmReset = false">{{ t('settings.cancel') }}</v-btn>
          <v-btn color="error" @click="reset">{{ t('settings.reset') }}</v-btn>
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
