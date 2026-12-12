<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { mdiCheck, mdiCheckAll, mdiClose, mdiCloseThick, mdiEye, mdiPlay, mdiPartyPopper } from '@mdi/js';
import { useI18n } from 'vue-i18n';
import { useStore } from '../composables/useStore.ts';
import { useUiLang } from '../composables/useUiLang.ts';
import { toDay } from '../lib/dates.ts';
import { LANG_INFO, type Lang } from '../lib/languages.ts';
import { answerCard, planSession, type SessionCard } from '../lib/session.ts';
import { WORDS, WORDS_BY_ID } from '../lib/wordlist.ts';
import WordText from './WordText.vue';

const emit = defineEmits<{ openSettings: [] }>();
const store = useStore();
const { t } = useI18n();
const { langName, langNameInline } = useUiLang();

const queue = ref<SessionCard[] | null>(null);
const total = ref(0);
const revealed = ref(false);
const answers = reactive<Partial<Record<Lang, boolean>>>({});
const stats = reactive({ cards: 0, known: 0, answers: 0 });

const preview = computed(() => planSession(WORDS, store, toDay(), () => 0.5));
const card = computed(() => queue.value?.[0]);
const word = computed(() => (card.value ? WORDS_BY_ID.get(card.value.wordId) : undefined));
const done = computed(() => queue.value !== null && queue.value.length === 0);
const progress = computed(() => (total.value ? (100 * stats.cards) / total.value : 0));
const languageNames = computed(() => store.settings.targetLangs.map(langName).join(', '));

function start(): void {
  const plan = planSession(WORDS, store, toDay());
  queue.value = plan.cards;
  total.value = plan.cards.length;
  Object.assign(stats, { cards: 0, known: 0, answers: 0 });
  reset();
}

function reset(): void {
  revealed.value = false;
  for (const key of Object.keys(answers) as Lang[]) delete answers[key];
}

function reveal(): void {
  if (card.value) revealed.value = true;
}

function submit(): void {
  if (!queue.value || !card.value) return;
  const current = card.value;
  if (!current.repeat) {
    stats.cards++;
    stats.answers += current.langs.length;
    stats.known += current.langs.filter(lang => answers[lang]).length;
  }
  queue.value = answerCard(store, queue.value, { ...answers }, toDay());
  reset();
}

function rate(lang: Lang, knew: boolean): void {
  answers[lang] = knew;
  if (card.value && card.value.langs.every(l => answers[l] !== undefined)) submit();
}

function rateAll(knew: boolean): void {
  if (!card.value) return;
  for (const lang of card.value.langs) answers[lang] = knew;
  submit();
}

function onKey(event: KeyboardEvent): void {
  if (!card.value || event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey || event.altKey) return;
  if (!revealed.value && (event.key === ' ' || event.key === 'Enter')) {
    event.preventDefault();
    reveal();
  } else if (revealed.value && ['ArrowRight', 'j', 'y', '2'].includes(event.key)) {
    event.preventDefault();
    rateAll(true);
  } else if (revealed.value && ['ArrowLeft', 'n', '1'].includes(event.key)) {
    event.preventDefault();
    rateAll(false);
  }
}

onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <div class="mx-auto study">
    <!-- Start screen -->
    <v-card v-if="queue === null" class="pa-6 text-center" elevation="2">
      <div class="text-headline-small mb-2">{{ t('study.ready') }}</div>
      <div class="text-body-large mb-4">
        {{ LANG_INFO[store.settings.baseLang].flag }} {{ langName(store.settings.baseLang) }}
        → {{ store.settings.targetLangs.map(l => LANG_INFO[l].flag).join(' ') }} {{ languageNames }}
      </div>
      <div class="d-flex justify-center ga-4 mb-6">
        <v-chip color="primary" variant="tonal" size="large">{{ t('study.toReview', { n: preview.reviewCount }) }}</v-chip>
        <v-chip color="secondary" variant="tonal" size="large">{{ t('study.new', { n: preview.newCount }) }}</v-chip>
      </div>
      <v-btn v-if="preview.cards.length" color="primary" size="x-large" :prepend-icon="mdiPlay" @click="start">{{ t('study.start') }}</v-btn>
      <template v-else>
        <p class="text-body-large mb-4">{{ t('study.nothingDue') }}</p>
        <v-btn variant="tonal" @click="emit('openSettings')">{{ t('study.openSettings') }}</v-btn>
      </template>
    </v-card>

    <!-- Finished -->
    <v-card v-else-if="done" class="pa-6 text-center" elevation="2">
      <v-icon :icon="mdiPartyPopper" size="64" color="secondary" class="mb-2" />
      <div class="text-headline-small mb-2">{{ t('study.complete') }}</div>
      <p class="text-body-large mb-4">
        {{ t('study.summary', { cards: stats.cards, known: stats.known, answers: stats.answers }) }}
      </p>
      <v-btn color="primary" @click="queue = null">{{ t('study.back') }}</v-btn>
    </v-card>

    <!-- Card -->
    <template v-else-if="card && word">
      <v-progress-linear :model-value="progress" color="primary" rounded height="8" class="mb-4" />
      <v-card class="pa-5" elevation="3">
        <div class="d-flex justify-space-between mb-3 text-body-small text-medium-emphasis">
          <span>{{ t('study.left', { n: queue!.length }) }}</span>
          <span v-if="card.repeat">{{ t('study.again') }}</span>
        </div>

        <!-- Question side -->
        <template v-if="!card.backward">
          <WordText :word="word" :lang="store.settings.baseLang" size="large" />
        </template>
        <template v-else>
          <WordText v-for="lang in card.langs" :key="lang" :word="word" :lang="lang" size="large" class="mb-2" />
        </template>

        <v-divider class="my-5" />

        <div v-if="!revealed" class="text-center">
          <p class="text-body-large mb-4">
            {{ t('study.question', { langs: card.backward ? langNameInline(store.settings.baseLang) : card.langs.map(langNameInline).join(', ') }) }}
          </p>
          <v-btn color="primary" size="x-large" block :prepend-icon="mdiEye" @click="reveal">{{ t('study.showAnswer') }}</v-btn>
          <div class="text-body-small text-medium-emphasis mt-2 d-none d-sm-block">{{ t('study.spaceKey') }}</div>
        </div>

        <template v-else>
          <!-- Forward: one row per studied language, each rated on its own -->
          <template v-if="!card.backward">
            <div v-for="lang in card.langs" :key="lang" class="answer-row d-flex align-center ga-2 py-2">
              <WordText :word="word" :lang="lang" class="flex-grow-1" />
              <template v-if="card.langs.length > 1">
                <v-btn :icon="mdiClose" :color="answers[lang] === false ? 'error' : undefined" :variant="answers[lang] === false ? 'flat' : 'tonal'" :aria-label="t('study.ariaDidntKnow', { lang: langNameInline(lang) })" @click="rate(lang, false)" />
                <v-btn :icon="mdiCheck" :color="answers[lang] === true ? 'success' : undefined" :variant="answers[lang] === true ? 'flat' : 'tonal'" :aria-label="t('study.ariaKnew', { lang: langNameInline(lang) })" @click="rate(lang, true)" />
              </template>
            </div>
          </template>
          <!-- Backward: the base word answers every studied language -->
          <template v-else>
            <WordText :word="word" :lang="store.settings.baseLang" class="py-2" />
            <div v-if="card.langs.length > 1" class="mt-3">
              <div class="text-body-medium mb-2">{{ t('study.whichKnew') }}</div>
              <div v-for="lang in card.langs" :key="lang" class="d-flex align-center ga-2 py-1">
                <span class="flex-grow-1">{{ LANG_INFO[lang].flag }} {{ word.text[lang] }}</span>
                <v-btn :icon="mdiClose" :color="answers[lang] === false ? 'error' : undefined" :variant="answers[lang] === false ? 'flat' : 'tonal'" size="small" :aria-label="t('study.ariaDidntKnow', { lang: langNameInline(lang) })" @click="rate(lang, false)" />
                <v-btn :icon="mdiCheck" :color="answers[lang] === true ? 'success' : undefined" :variant="answers[lang] === true ? 'flat' : 'tonal'" size="small" :aria-label="t('study.ariaKnew', { lang: langNameInline(lang) })" @click="rate(lang, true)" />
              </div>
            </div>
          </template>

          <div class="d-flex ga-3 mt-5">
            <v-btn class="flex-1-1" color="error" variant="tonal" size="large" :prepend-icon="card.langs.length > 1 ? mdiCloseThick : mdiClose" @click="rateAll(false)">
              {{ card.langs.length > 1 ? t('study.knewNone') : t('study.didntKnow') }}
            </v-btn>
            <v-btn class="flex-1-1" color="success" variant="flat" size="large" :prepend-icon="card.langs.length > 1 ? mdiCheckAll : mdiCheck" @click="rateAll(true)">
              {{ card.langs.length > 1 ? t('study.knewAll') : t('study.knewIt') }}
            </v-btn>
          </div>
          <div class="text-body-small text-medium-emphasis mt-2 text-center d-none d-sm-block">{{ t('study.keyHint') }}</div>
        </template>
      </v-card>
      <div class="text-center mt-4">
        <v-btn variant="text" size="small" @click="queue = null">{{ t('study.endSession') }}</v-btn>
      </div>
    </template>
  </div>
</template>

<style scoped>
.study { max-width: 640px; }
.answer-row + .answer-row { border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
</style>
