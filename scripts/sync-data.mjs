// Kopiert /data/*.json nach website/src/data/ (Fallback-Imports) und website/public/data/ (CDN für Web + Flutter-Fetch).
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = ['games.json', 'categories.json', 'homepage.json', 'settings.json', 'translations.json'];
for (const dir of ['website/src/data', 'website/public/data', 'android/assets/data']) mkdirSync(join(root, dir), { recursive: true });
for (const f of files) {
  const src = join(root, 'data', f);
  if (!existsSync(src)) { console.warn(`[sync] fehlt: data/${f}`); continue; }
  copyFileSync(src, join(root, 'website/src/data', f));
  copyFileSync(src, join(root, 'website/public/data', f));
  copyFileSync(src, join(root, 'android/assets/data', f));
  console.log(`[sync] data/${f} -> website/{src/data,public/data} + android/assets/data`);
}
