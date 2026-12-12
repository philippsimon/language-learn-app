import 'vuetify/styles';
import { createVuetify } from 'vuetify';
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg';
import { de, en, es, fr, it, pt } from 'vuetify/locale';

export const vuetify = createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  locale: { locale: 'en', fallback: 'en', messages: { de, en, es, fr, it, pt } },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: { colors: { primary: '#3949AB', secondary: '#00897B', success: '#2E7D32', error: '#C62828' } },
      dark: { dark: true, colors: { primary: '#9FA8DA', secondary: '#4DB6AC', success: '#66BB6A', error: '#EF5350' } },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg' },
    VCard: { rounded: 'xl' },
  },
});
