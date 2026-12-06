import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));

// Architect Blah-Blah lives next to Archery Maya and is built into
// dist/architect-blah-blah so the same GitHub Pages deploy publishes all the games.
export default defineConfig({
  root: here,
  base: './',
  server: { port: 5177, strictPort: true, fs: { allow: ['..'] } },
  preview: { port: 4177, strictPort: true },
  build: {
    target: 'es2020',
    outDir: '../dist/architect-blah-blah',
    emptyOutDir: true,
  },
});
