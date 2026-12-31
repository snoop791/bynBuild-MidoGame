// Erzeugt website/public/sitemap.xml aus data/games.json + categories.json (SEO).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = (process.env.SITE_URL || 'https://midogameverse.example.com').replace(/\/$/, '');
const readJson = (p, fb) => { try { return JSON.parse(readFileSync(join(root, p), 'utf8')); } catch { return fb; } };
const games = readJson('data/games.json', []);
const cats = readJson('data/categories.json', []);
const urls = ['/', '/games', '/categories', '/search'];
for (const c of cats) urls.push(`/category/${c.slug}`);
for (const g of games.filter((x) => x.status === 'published')) urls.push(`/game/${g.slug}`);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n') + '\n</urlset>\n';
const out = join(root, 'website/public/sitemap.xml');
writeFileSync(out, xml);
console.log(`[sitemap] ${urls.length} URLs -> website/public/sitemap.xml (Basis: ${base})`);
