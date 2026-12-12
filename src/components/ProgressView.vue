<script setup lang="ts">
import { computed } from 'vue';
import { useStore } from '../composables/useStore.ts';
import { addDays, toDay } from '../lib/dates.ts';
import { LANG_INFO } from '../lib/languages.ts';
import { BOXES, BOX_INTERVAL_DAYS } from '../lib/leitner.ts';
import { summarize } from '../lib/progress.ts';
import { wordsInScope } from '../lib/session.ts';
import { WORDS } from '../lib/wordlist.ts';

const store = useStore();
const today = toDay();
const summaries = computed(() => store.settings.targetLangs.map(lang => summarize(wordsInScope(WORDS, store), store, lang, today)));
const days = computed(() =>
  Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    return { day, label: new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' }), ...(store.log[day] ?? { reviews: 0, known: 0, newWords: 0 }) };
  }),
);
const maxReviews = computed(() => Math.max(1, ...days.value.map(d => d.reviews)));
const boxColors = ['#E53935', '#FB8C00', '#FDD835', '#7CB342', '#2E7D32'];
</script>

<template>
  <div class="mx-auto progress">
    <v-card v-for="s in summaries" :key="s.lang" class="pa-5 mb-4">
      <div class="d-flex align-center justify-space-between mb-3">
        <div class="text-title-large">{{ LANG_INFO[s.lang].flag }} {{ LANG_INFO[s.lang].name }}</div>
        <div class="text-body-medium">{{ s.studied }} / {{ s.total }} words · {{ s.due }} due</div>
      </div>
      <div class="boxes d-flex mb-2" role="img" :aria-label="`Words per box: ${BOXES.map(b => s.boxes[b]).join(', ')}, not started ${s.total - s.studied}`">
        <div v-for="(b, i) in BOXES" :key="b" :style="{ flexGrow: s.boxes[b], background: boxColors[i] }" />
        <div :style="{ flexGrow: s.total - s.studied }" class="rest" />
      </div>
      <div class="d-flex flex-wrap ga-3 text-body-small">
        <span v-for="(b, i) in BOXES" :key="b"><span class="dot" :style="{ background: boxColors[i] }" /> Box {{ b }}: {{ s.boxes[b] }}</span>
        <span><span class="dot rest" /> Not started: {{ s.total - s.studied }}</span>
      </div>
    </v-card>

    <v-card class="pa-5 mb-4">
      <div class="text-title-large mb-3">Last 7 days</div>
      <div class="d-flex align-end ga-2 chart">
        <div v-for="d in days" :key="d.day" class="flex-1-1 d-flex flex-column align-center justify-end h-100">
          <div class="text-body-small">{{ d.reviews || '' }}</div>
          <div class="bar" :style="{ height: `${(100 * d.reviews) / maxReviews}%` }" :title="`${d.reviews} answers, ${d.known} known, ${d.newWords} new words`" />
          <div class="text-body-small text-medium-emphasis">{{ d.label }}</div>
        </div>
      </div>
    </v-card>

    <v-card class="pa-5">
      <div class="text-title-large mb-2">How it works</div>
      <p class="text-body-medium mb-2">
        Every word has a box per language. When you knew a word it moves up a box and comes back later; when you didn't, it goes back to box 1 and is asked again in the same session.
      </p>
      <p class="text-body-medium">
        Next review after: {{ BOXES.map(b => `box ${b} ${BOX_INTERVAL_DAYS[b]} ${BOX_INTERVAL_DAYS[b] === 1 ? 'day' : 'days'}`).join(', ') }}; known again in box 5: 32 days.
      </p>
    </v-card>
  </div>
</template>

<style scoped>
.progress { max-width: 640px; }
.boxes { height: 16px; border-radius: 8px; overflow: hidden; }
.boxes > div { min-width: 0; }
.rest { background: rgba(var(--v-theme-on-surface), 0.12); }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; vertical-align: middle; }
.chart { height: 140px; }
.bar { width: 100%; max-width: 36px; min-height: 2px; background: rgb(var(--v-theme-primary)); border-radius: 4px 4px 0 0; }
</style>
