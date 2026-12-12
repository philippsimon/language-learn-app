import { createApp } from 'vue';
import App from './App.vue';
import { i18n } from './i18n/index.ts';
import { vuetify } from './plugins/vuetify.ts';

createApp(App).use(i18n).use(vuetify).mount('#app');
