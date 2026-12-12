import vue from '@vitejs/plugin-vue';
import vuetify from 'vite-plugin-vuetify';
import { defineConfig } from 'vitest/config';

// Relative base so the same build works on GitHub Pages under /<repo>/ and locally.
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 700 },
  plugins: [vue(), vuetify({ autoImport: true })],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    server: { deps: { inline: ['vuetify'] } },
  },
});
