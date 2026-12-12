<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { useDisplay, useTheme } from 'vuetify';
import { mdiCardsOutline, mdiChartBar, mdiCog, mdiFormatListBulleted } from '@mdi/js';
import { useStore } from './composables/useStore.ts';
import ProgressView from './components/ProgressView.vue';
import SettingsView from './components/SettingsView.vue';
import StudyView from './components/StudyView.vue';
import WordsView from './components/WordsView.vue';

type Tab = 'study' | 'words' | 'progress' | 'settings';
const tab = ref<Tab>('study');
const store = useStore();
const theme = useTheme();
const { xs } = useDisplay();

const tabs: { value: Tab; title: string; icon: string }[] = [
  { value: 'study', title: 'Study', icon: mdiCardsOutline },
  { value: 'words', title: 'Words', icon: mdiFormatListBulleted },
  { value: 'progress', title: 'Progress', icon: mdiChartBar },
  { value: 'settings', title: 'Settings', icon: mdiCog },
];

const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)');
const systemDark = ref(prefersDark?.matches ?? false);
prefersDark?.addEventListener('change', event => (systemDark.value = event.matches));

watchEffect(() => {
  const choice = store.settings.theme;
  theme.change(choice === 'system' ? (systemDark.value ? 'dark' : 'light') : choice);
});
</script>

<template>
  <v-app>
    <v-app-bar :color="theme.current.value.dark ? undefined : 'primary'" density="comfortable" :extension-height="xs ? 72 : 48" flat>
      <v-app-bar-title>Vocabulary Trainer</v-app-bar-title>
      <template #extension>
        <v-tabs v-model="tab" align-tabs="center" grow :stacked="xs" class="w-100">
          <v-tab v-for="t in tabs" :key="t.value" :value="t.value" :prepend-icon="t.icon">
            {{ t.title }}
          </v-tab>
        </v-tabs>
      </template>
    </v-app-bar>
    <v-main>
      <v-container class="py-6">
        <StudyView v-if="tab === 'study'" @open-settings="tab = 'settings'" />
        <WordsView v-else-if="tab === 'words'" />
        <ProgressView v-else-if="tab === 'progress'" />
        <SettingsView v-else />
      </v-container>
    </v-main>
    <v-footer class="text-body-small justify-center text-medium-emphasis">
      Words: Goethe-Zertifikat A1: Fit in Deutsch 1 word list (Goethe-Institut). Translations made for this app. Progress stays in your browser.
    </v-footer>
  </v-app>
</template>
