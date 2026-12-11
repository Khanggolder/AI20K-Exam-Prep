import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

function offline(): Plugin {
  return {
    name: 'ai20k-offline', apply: 'build', enforce: 'post',
    generateBundle(_options, bundle) {
      const files = [...new Set(['index.html', 'favicon.svg', 'cats/cat-high.webp', 'cats/cat-mid.webp', 'cats/cat-low.webp', ...Object.keys(bundle)])].sort();
      const source = readFileSync(new URL('./scripts/offline-worker.js', import.meta.url), 'utf8');
      const version = createHash('sha256').update(source).update(JSON.stringify(files)).digest('hex').slice(0, 16);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: source.replace('__ASSET_MANIFEST__', JSON.stringify(files)).replace('__CACHE_VERSION__', JSON.stringify(version)) });
    }
  };
}

export default defineConfig({
  plugins: [react(), offline()],
  base: './',
  build: {
    sourcemap: false,
    minify: 'esbuild'
  }
});
