import type { Game } from './types';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'game';
}

export function sortGames(games: Game[], mode: string): Game[] {
  const arr = [...games];
  switch (mode) {
    case 'popular': return arr.sort((a, b) => b.plays - a.plays);
    case 'toprated': return arr.sort((a, b) => b.rating - a.rating);
    case 'new': return arr.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'az': return arr.sort((a, b) => a.title.localeCompare(b.title));
    default: return arr;
  }
}

export function searchGames(games: Game[], query: string): Game[] {
  const q = query.trim().toLowerCase();
  if (!q) return games;
  return games.filter((g) =>
    g.title.toLowerCase().includes(q) ||
    g.category.toLowerCase().includes(q) ||
    g.tags.some((t) => t.toLowerCase().includes(q)) ||
    g.developer.toLowerCase().includes(q) ||
    Object.values(g.description).some((d) => d.toLowerCase().includes(q)),
  );
}

export interface ImportRow { game: Partial<Game>; errors: string[]; warnings: string[]; duplicate: boolean; }

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const split = (line: string) => {
    const out: string[] = []; let cur = ''; let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') { if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
      else if (c === ',' && !inQ) { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur); return out.map((s) => s.trim());
  };
  const head = split(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const vals = split(line);
    const obj: Record<string, string> = {};
    head.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
    return obj;
  });
}

export function normalizeImported(raw: Record<string, unknown>, existing: Game[]): ImportRow {
  const errors: string[] = []; const warnings: string[] = [];
  const title = String(raw.title ?? '').trim();
  const playUrl = String(raw.playUrl ?? raw.url ?? raw.gameurl ?? '').trim();
  const category = String(raw.category ?? 'arcade').trim().toLowerCase();
  const license = String(raw.license ?? '').trim();
  if (!title) errors.push('title fehlt');
  if (!playUrl) errors.push('playUrl fehlt');
  else if (!(/^(https?:\/\/|\/)/.test(playUrl))) errors.push('playUrl muss http(s):// oder / sein');
  if (!license) warnings.push('Keine Lizenz angegeben – vor Veröffentlichung prüfen');
  const slug = slugify(String(raw.slug ?? title ?? 'game'));
  const duplicate = existing.some((g) => g.slug === slug || g.playUrl === playUrl);
  if (duplicate) warnings.push('Duplikat (Slug oder URL existiert bereits)');
  const thumb = String(raw.thumbnail ?? raw.image ?? '') || `https://picsum.photos/seed/${slug}/640/400`;
  const descRaw = (raw.description ?? {}) as Record<string, string>;
  const game: Partial<Game> = {
    id: `g-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6)}`,
    slug, title, category, playUrl, license,
    description: {
      de: String(descRaw.de ?? raw.descriptionDe ?? title),
      en: String(descRaw.en ?? raw.descriptionEn ?? title),
      ar: String(descRaw.ar ?? raw.descriptionAr ?? title),
    },
    tags: Array.isArray(raw.tags) ? (raw.tags as string[]) : String(raw.tags ?? '').split(',').map((s) => s.trim()).filter(Boolean),
    developer: String(raw.developer ?? 'Unbekannt'),
    source: String(raw.source ?? 'Import'),
    embedType: playUrl.startsWith('/') ? 'local' : 'external',
    thumbnail: thumb,
    rating: Number(raw.rating ?? 4.0) || 4.0,
    plays: Number(raw.plays ?? 0) || 0,
    status: (raw.status === 'published' ? 'published' : 'draft') as Game['status'],
    featured: Boolean(raw.featured), trending: Boolean(raw.trending),
    devices: ['mobile', 'desktop'],
    createdAt: String(raw.createdAt ?? new Date().toISOString().slice(0, 10)),
  };
  return { game, errors, warnings, duplicate };
}

export function parseImportFile(text: string, filename: string, existing: Game[]): ImportRow[] {
  const lower = filename.toLowerCase();
  let rows: Record<string, unknown>[];
  if (lower.endsWith('.csv')) rows = parseCsv(text) as Record<string, unknown>[];
  else {
    const parsed = JSON.parse(text) as unknown;
    const list = Array.isArray(parsed) ? parsed : (((parsed as Record<string, unknown>).games ?? []) as unknown[]);
    if (!Array.isArray(list)) throw new Error('JSON muss ein Array oder {games:[...]} sein');
    rows = list as Record<string, unknown>[];
  }
  return rows.map((r) => normalizeImported(r, existing));
}

export function formatPlays(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

export function isHttpUrl(u: string): boolean {
  try { const x = new URL(u); return x.protocol === 'http:' || x.protocol === 'https:'; } catch { return false; }
}
