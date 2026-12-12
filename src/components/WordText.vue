<script setup lang="ts">
import { computed } from 'vue';
import { mdiVolumeHigh } from '@mdi/js';
import { useI18n } from 'vue-i18n';
import { useUiLang } from '../composables/useUiLang.ts';
import { LANG_INFO, type Lang } from '../lib/languages.ts';
import { canSpeak, speak } from '../lib/speech.ts';
import { germanPlural, type Word } from '../lib/words.ts';

const props = defineProps<{ word: Word; lang: Lang; size?: 'large' | 'medium' }>();
const { t } = useI18n();
const { langName } = useUiLang();
const text = computed(() => props.word.text[props.lang]);
const plural = computed(() => (props.lang === 'de' ? germanPlural(props.word) : undefined));
</script>

<template>
  <div class="d-flex align-center ga-3">
    <span class="flag" :title="langName(lang)" aria-hidden="true">{{ LANG_INFO[lang].flag }}</span>
    <div class="flex-grow-1" :lang="lang">
      <div :class="size === 'large' ? 'text-headline-large' : 'text-title-large'" class="word">{{ text }}</div>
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
</style>
