import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));

// Book Blah-Blah lives next to the other games and is built into
// dist/book-blah-blah so the same GitHub Pages deploy publishes it.
export default defineConfig({
  root: here,
  base: './',
  server: { port: 5178, strictPort: true, fs: { allow: ['..'] } },
  preview: { port: 4178, strictPort: true },
  build: {
    target: 'es2020',
    outDir: '../dist/book-blah-blah',
    emptyOutDir: true,
  },
});
