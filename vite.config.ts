import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { LANGUAGE_DEFINITIONS } from './src/utils/code-language.ts';

export default defineConfig({
  // GitHub Pages serves project sites from /<repository>/. CI overrides this
  // with VITE_BASE_PATH; local dev, preview, and E2E keep the root base.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [vue()],
  optimizeDeps: {
    // Shiki is loaded lazily on the first code block. Pre-bundle every shiki
    // entry up front so Vite's dev dependency discovery cannot trigger a page
    // reload while a streamed result is on screen.
    include: [
      'shiki/core',
      'shiki/engine/javascript',
      ...LANGUAGE_DEFINITIONS.map((definition) => definition.module),
    ],
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        designSystem: fileURLToPath(new URL('./design-system.html', import.meta.url)),
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
});
