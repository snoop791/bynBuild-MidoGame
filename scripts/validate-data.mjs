// Validiert data/*.json (Pflichtfelder, Kategorien, Duplikate, URLs). Exit 1 bei Fehlern.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (f) => JSON.parse(readFileSync(join(root, 'data', f), 'utf8'));
const games = load('games.json'); const cats = load('categories.json');
const catSlugs = new Set(cats.map((c) => c.slug));
const errors = []; const slugs = new Set(); const urls = new Set();
for (const g of games) {
  for (const f of ['slug', 'title', 'category', 'playUrl', 'license', 'status']) if (!g[f]) errors.push(`${g.slug || g.id}: Feld "${f}" fehlt`);
  if (g.category && !catSlugs.has(g.category)) errors.push(`${g.slug}: Kategorie "${g.category}" unbekannt`);
  if (slugs.has(g.slug)) errors.push(`Duplikat-Slug: ${g.slug}`);
  if (urls.has(g.playUrl)) errors.push(`Duplikat-playUrl: ${g.playUrl}`);
  slugs.add(g.slug); urls.add(g.playUrl);
  if (g.playUrl && !/^(https?:\/\/|\/)/.test(g.playUrl)) errors.push(`${g.slug}: playUrl muss http(s):// oder / sein`);
}
const published = games.filter((g) => g.status === 'published').length;
console.log(`Spiele gesamt: ${games.length} (veröffentlicht: ${published}, Entwurf: ${games.length - published})`);
if (errors.length) { console.error('\nFEHLER:\n' + errors.map((e) => ' - ' + e).join('\n')); process.exit(1); }
console.log('data/*.json gültig ✓');
