<script setup lang="ts">
import { computed, ref } from 'vue';
import { mdiMagnify } from '@mdi/js';
import { useI18n } from 'vue-i18n';
import { useStore } from '../composables/useStore.ts';
import { useUiLang } from '../composables/useUiLang.ts';
import { LANG_INFO, type Lang } from '../lib/languages.ts';
import { WORDS } from '../lib/wordlist.ts';
import { PRIORITIES, TOPICS, germanPlural } from '../lib/words.ts';

const store = useStore();
const { t } = useI18n();
const { langName } = useUiLang();
const search = ref('');
const topic = ref<string | null>(null);
const priority = ref<number | null>(null);
const priorityItems = computed(() => PRIORITIES.map(value => ({ value, title: t(`words.priorities.${value}`) })));
const topicItems = computed(() => Object.keys(TOPICS).map(value => ({ value, title: t(`topics.${value}`) })));

const langs = computed<Lang[]>(() => [store.settings.baseLang, ...store.settings.targetLangs]);
const headers = computed(() => [
  ...langs.value.map(lang => ({ key: lang, title: `${LANG_INFO[lang].flag} ${langName(lang)}`, sortable: true })),
  { key: 'priority', title: t('words.priority'), sortable: true },
  { key: 'topic', title: t('words.topic'), sortable: true },
]);

const items = computed(() =>
  WORDS.filter(word => (!topic.value || word.topic === topic.value) && (!priority.value || word.priority === priority.value)).map(word => ({
    id: word.id,
    topic: t(`topics.${word.topic}`),
    plural: germanPlural(word),
    priority: word.priority,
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
      <v-text-field v-model="search" :prepend-inner-icon="mdiMagnify" :label="t('words.search')" variant="outlined" density="compact" hide-details clearable class="search" />
      <v-select v-model="topic" :items="topicItems" :label="t('words.topic')" variant="outlined" density="compact" hide-details clearable class="search" />
      <v-select v-model="priority" :items="priorityItems" :label="t('words.priority')" variant="outlined" density="compact" hide-details clearable class="search" />
    </div>
    <p class="text-body-small text-medium-emphasis mb-2">
      {{ t('words.info', { n: WORDS.length }) }}
    </p>
    <v-data-table :headers="headers" :items="items" :search="search ?? ''" item-value="id" density="comfortable" :items-per-page="25">
      <template v-for="lang in langs" :key="lang" #[`item.${lang}`]="{ item }">
        <span :lang="lang">{{ item[lang] }}</span>
        <span v-if="lang === 'de' && item.plural" class="text-body-small text-medium-emphasis"> · {{ item.plural }}</span>
        <v-chip v-if="lang !== store.settings.baseLang && box(lang, item.id)" size="x-small" color="primary" variant="tonal" class="ml-1">{{ box(lang, item.id) }}</v-chip>
      </template>
      <template #[`item.priority`]="{ item }">
        <v-chip size="small" :color="['', 'success', 'warning', 'grey'][item.priority]" variant="tonal" :title="t(`words.priorities.${item.priority}`)">{{ item.priority }}</v-chip>
      </template>
    </v-data-table>
  </v-card>
</template>

<style scoped>
.search { min-width: 200px; max-width: 320px; }
</style>
