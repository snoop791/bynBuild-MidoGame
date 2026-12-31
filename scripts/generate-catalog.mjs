// Game Import / Katalog-Generator (CLI).
// Usage:
//   node scripts/generate-catalog.mjs --input data/sources-example.csv [--limit 100] [--target 1000] [--apply]
//   node scripts/generate-catalog.mjs --input feed.json --limit 50 --apply
// Ohne --apply: nur Vorschau + Fehlerbericht (stdout / import-report.json). Mit --apply: merged in data/games.json.
// Es werden AUSSCHLIESSLICH Einträge aus der angegebenen Quelldatei übernommen (kein Scraping, keine fremden Spiele).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, fb) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : fb; };

function slugify(s) {
  return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'game';
}
function parseCsv(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim());
  if (lines.length < 2) return [];
  const split = (line) => {
    const out = []; let cur = ''; let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') { if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
      else if (c === ',' && !inQ) { out.push(cur); cur = ''; } else cur += c;
    }
    out.push(cur); return out.map((s) => s.trim());
  };
  const head = split(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => { const v = split(line); const o = {}; head.forEach((h, i) => { o[h] = v[i] ?? ''; }); return o; });
}

const input = opt('--input', 'data/sources-example.csv');
const limit = Number(opt('--limit', '0')) || 0; // 0 = alle (Presets: 50/100/200/custom)
const apply = args.includes('--apply');
const inPath = join(root, input);
if (!existsSync(inPath)) { console.error(`Datei nicht gefunden: ${input}`); process.exit(1); }
const text = readFileSync(inPath, 'utf8');
let rows;
if (input.toLowerCase().endsWith('.csv')) rows = parseCsv(text);
else { const p = JSON.parse(text); rows = Array.isArray(p) ? p : (p.games ?? []); }
if (limit > 0) rows = rows.slice(0, limit);

const gamesPath = join(root, 'data/games.json');
const existing = JSON.parse(readFileSync(gamesPath, 'utf8'));
const slugSet = new Set(existing.map((g) => g.slug));
const urlSet = new Set(existing.map((g) => g.playUrl));
const report = { input, processed: rows.length, added: 0, duplicates: [], errors: [], warnings: [] };
const added = [];

for (const [i, r] of rows.entries()) {
  const title = String(r.title ?? '').trim();
  const playUrl = String(r.playUrl ?? r.url ?? '').trim();
  const license = String(r.license ?? '').trim();
  const slug = slugify(r.slug ?? title ?? 'game');
  if (!title || !playUrl) { report.errors.push({ row: i + 1, reason: 'title/playUrl fehlt' }); continue; }
  if (!/^(https?:\/\/|\/)/.test(playUrl)) { report.errors.push({ row: i + 1, reason: `playUrl ungültig: ${playUrl}` }); continue; }
  if (!license) report.warnings.push({ row: i + 1, reason: 'Keine Lizenz – vor Publish prüfen' });
  if (slugSet.has(slug) || urlSet.has(playUrl)) { report.duplicates.push({ row: i + 1, slug, playUrl }); continue; }
  slugSet.add(slug); urlSet.add(playUrl);
  added.push({
    id: `g-${Date.now().toString(36)}-${i}`, slug, title,
    description: { de: String(r.descriptionDe ?? r.description ?? title), en: String(r.descriptionEn ?? title), ar: String(r.descriptionAr ?? title) },
    category: String(r.category ?? 'arcade').toLowerCase(),
    tags: String(r.tags ?? '').split(',').map((s) => s.trim()).filter(Boolean),
    developer: String(r.developer ?? 'Unbekannt'), source: String(r.source ?? 'Import'),
    license: license || 'UNGEPRÜFT', playUrl,
    embedType: playUrl.startsWith('/') ? 'local' : 'external',
    thumbnail: String(r.thumbnail ?? r.image ?? `https://picsum.photos/seed/${slug}/640/400`),
    rating: Number(r.rating ?? 4.0) || 4.0, plays: 0, status: 'draft',
    featured: false, trending: false, devices: ['mobile', 'desktop'],
    createdAt: new Date().toISOString().slice(0, 10),
  });
  report.added++;
}
report.targetNote = 'Zielgröße 1000: Diese Datei enthält nur Einträge aus der Quelldatei. Für 1000 veröffentlichte Spiele eine entsprechend große, lizenzgeprüfte Quellliste bereitstellen (z. B. eigene/freigegebene HTML5-Spiele) und erneut laufen lassen.';
console.log(JSON.stringify(report, null, 2));
writeFileSync(join(root, 'import-report.json'), JSON.stringify(report, null, 2));
if (apply) {
  const merged = [...existing, ...added];
  writeFileSync(gamesPath, JSON.stringify(merged, null, 2));
  console.log(`[apply] ${added.length} Spiele (Entwurf) zu data/games.json hinzugefügt. Gesamt: ${merged.length}. Im Admin veröffentlichen.`);
} else {
  console.log('[preview] Nichts geschrieben (--apply fehlt). Bericht: import-report.json');
}
