import { phoneApp } from '@bnana-phone/kit/vite';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    // Builds `dist/ui/app.js` and `app.css`, and leaves React and the kit out of them.
    phoneApp({ entry: 'src/ui/main.ts' }),
    checker({ typescript: { tsconfigPath: 'tsconfig.ui.json' } })
  ],
  build: {
    emptyOutDir: true,
    sourcemap: mode === 'development',
    minify: mode !== 'development'
  }
}));
