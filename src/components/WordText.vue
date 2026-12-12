<script setup lang="ts">
import { computed } from 'vue';
import { mdiVolumeHigh } from '@mdi/js';
import { useI18n } from 'vue-i18n';
import { useUiLang } from '../composables/useUiLang.ts';
import { LANG_INFO, type Lang } from '../lib/languages.ts';
import { canSpeak, speak } from '../lib/speech.ts';
import { alternatives, germanPlural, type Word } from '../lib/words.ts';

const props = defineProps<{ word: Word; lang: Lang; size?: 'large' | 'medium' }>();
const { t } = useI18n();
const { langName } = useUiLang();
const text = computed(() => props.word.text[props.lang]);
const options = computed(() => alternatives(text.value));
const plural = computed(() => (props.lang === 'de' ? germanPlural(props.word) : undefined));
</script>

<template>
  <div class="d-flex align-center ga-3">
    <span class="flag" :title="langName(lang)" aria-hidden="true">{{ LANG_INFO[lang].flag }}</span>
    <div class="flex-grow-1" :lang="lang">
      <div :class="size === 'large' ? 'text-headline-large' : 'text-title-large'" class="word">
        <span v-for="(option, i) in options" :key="i" class="option">
          {{ option.text }}<span v-if="option.context" class="context text-medium-emphasis"> ({{ option.context }})</span><span v-if="i < options.length - 1" class="text-disabled">; </span>
        </span>
      </div>
      <div v-if="plural" class="text-body-medium text-medium-emphasis">{{ t('word.plural', { plural }) }}</div>
    </div>
    <v-btn
      v-if="canSpeak()"
      :icon="mdiVolumeHigh"
      variant="text"
      size="small"
      :aria-label="t('word.readAloud', { lang: langName(lang) })"
      @click.stop="speak(text, lang)"
    />
  </div>
</template>

<style scoped>
.flag { font-size: 1.75rem; line-height: 1; }
.word { word-break: break-word; }
.context { font-size: 0.6em; }
</style>
