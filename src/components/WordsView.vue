<script setup lang="ts">
import { computed, ref } from 'vue';
import { mdiMagnify } from '@mdi/js';
import { useStore } from '../composables/useStore.ts';
import { LANG_INFO, type Lang } from '../lib/languages.ts';
import { WORDS } from '../lib/wordlist.ts';
import { TOPICS, germanPlural } from '../lib/words.ts';

const store = useStore();
const search = ref('');
const topic = ref<string | null>(null);
const topicItems = Object.entries(TOPICS).map(([value, title]) => ({ value, title }));

const langs = computed<Lang[]>(() => [store.settings.baseLang, ...store.settings.targetLangs]);
const headers = computed(() => [
  ...langs.value.map(lang => ({ key: lang, title: `${LANG_INFO[lang].flag} ${LANG_INFO[lang].name}`, sortable: true })),
  { key: 'topic', title: 'Topic', sortable: true },
]);

const items = computed(() =>
  WORDS.filter(word => !topic.value || word.topic === topic.value).map(word => ({
    id: word.id,
    topic: TOPICS[word.topic] ?? word.topic,
    plural: germanPlural(word),
    ...word.text,
  })),
);

function box(lang: Lang, id: string): number | undefined {
  return store.progress[lang]?.[id]?.box;
}
</script>

<template>
  <v-card class="pa-4">
    <div class="d-flex flex-wrap ga-3 mb-2">
      <v-text-field v-model="search" :prepend-inner-icon="mdiMagnify" label="Search" variant="outlined" density="compact" hide-details clearable class="search" />
      <v-select v-model="topic" :items="topicItems" label="Topic" variant="outlined" density="compact" hide-details clearable class="search" />
    </div>
    <p class="text-body-small text-medium-emphasis mb-2">
      {{ WORDS.length }} words from the Goethe-Zertifikat A1: Fit in Deutsch 1 word list. The number shows the Leitner box (1–5) of each studied language.
    </p>
    <v-data-table :headers="headers" :items="items" :search="search ?? ''" item-value="id" density="comfortable" :items-per-page="25">
      <template v-for="lang in langs" :key="lang" #[`item.${lang}`]="{ item }">
        <span :lang="lang">{{ item[lang] }}</span>
        <span v-if="lang === 'de' && item.plural" class="text-body-small text-medium-emphasis"> · {{ item.plural }}</span>
        <v-chip v-if="lang !== store.settings.baseLang && box(lang, item.id)" size="x-small" color="primary" variant="tonal" class="ml-1">{{ box(lang, item.id) }}</v-chip>
      </template>
    </v-data-table>
  </v-card>
</template>

<style scoped>
.search { min-width: 200px; max-width: 320px; }
</style>
