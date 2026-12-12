<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDisplay, useLocale, useTheme } from 'vuetify';
import { mdiCardsOutline, mdiChartBar, mdiCog, mdiFormatListBulleted } from '@mdi/js';
import { useStore } from './composables/useStore.ts';
import { useUiLang } from './composables/useUiLang.ts';
import ProgressView from './components/ProgressView.vue';
import SettingsView from './components/SettingsView.vue';
import StudyView from './components/StudyView.vue';
import WordsView from './components/WordsView.vue';

type Tab = 'study' | 'words' | 'progress' | 'settings';
const activeTab = ref<Tab>('study');
const store = useStore();
const theme = useTheme();
const { xs } = useDisplay();
const { t, locale } = useI18n();
const vuetifyLocale = useLocale();
const { uiLang } = useUiLang();

const tabs: { value: Tab; icon: string }[] = [
  { value: 'study', icon: mdiCardsOutline },
  { value: 'words', icon: mdiFormatListBulleted },
  { value: 'progress', icon: mdiChartBar },
  { value: 'settings', icon: mdiCog },
];

const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)');
const systemDark = ref(prefersDark?.matches ?? false);
prefersDark?.addEventListener('change', event => (systemDark.value = event.matches));

watchEffect(() => {
  locale.value = uiLang.value;
  vuetifyLocale.current.value = uiLang.value;
  document.documentElement.lang = uiLang.value;
  document.title = t('app.title');
});

watchEffect(() => {
  const choice = store.settings.theme;
  theme.change(choice === 'system' ? (systemDark.value ? 'dark' : 'light') : choice);
});
</script>

<template>
  <v-app>
    <v-app-bar :color="theme.current.value.dark ? undefined : 'primary'" density="comfortable" :extension-height="xs ? 72 : 48" flat>
      <v-app-bar-title>{{ t('app.title') }}</v-app-bar-title>
      <template #extension>
        <v-tabs v-model="activeTab" align-tabs="center" grow :stacked="xs" class="w-100">
          <v-tab v-for="tab in tabs" :key="tab.value" :value="tab.value" :prepend-icon="tab.icon">
            {{ t(`app.tabs.${tab.value}`) }}
          </v-tab>
        </v-tabs>
      </template>
    </v-app-bar>
    <v-main>
      <v-container class="py-6">
        <StudyView v-if="activeTab === 'study'" @open-settings="activeTab = 'settings'" />
        <WordsView v-else-if="activeTab === 'words'" />
        <ProgressView v-else-if="activeTab === 'progress'" />
        <SettingsView v-else />
      </v-container>
    </v-main>
    <v-footer class="text-body-small justify-center text-medium-emphasis">
      {{ t('app.footer') }}
    </v-footer>
  </v-app>
</template>
