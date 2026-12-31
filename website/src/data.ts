import type { Category, Game, HomepageConfig, Settings, Translations } from './types';
// Gebündelte Fallback-Daten (synced aus /data per scripts/sync-data.mjs)
import fallbackGames from './data/games.json';
import fallbackCategories from './data/categories.json';
import fallbackHomepage from './data/homepage.json';
import fallbackSettings from './data/settings.json';
import fallbackTranslations from './data/translations.json';

const cache = new Map<string, unknown>();

async function fetchJson<T>(url: string, fallback: T): Promise<T> {
  if (cache.has(url)) return cache.get(url) as T;
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as T;
    cache.set(url, data);
    return data;
  } catch {
    cache.set(url, fallback);
    return fallback;
  }
}

export const loadGames = () => fetchJson<Game[]>('/data/games.json', fallbackGames as Game[]);
export const loadCategories = () => fetchJson<Category[]>('/data/categories.json', fallbackCategories as Category[]);
export const loadHomepage = () => fetchJson<HomepageConfig>('/data/homepage.json', fallbackHomepage as HomepageConfig);
export const loadSettings = () => fetchJson<Settings>('/data/settings.json', fallbackSettings as Settings);
export const loadTranslations = () => fetchJson<Translations>('/data/translations.json', fallbackTranslations as Translations);

export const FUNCTIONS_BASE: string = (import.meta.env.VITE_FUNCTIONS_BASE as string) || '';

export async function adminApiHasServer(): Promise<boolean> {
  try {
    const res = await fetch(`${FUNCTIONS_BASE}/.netlify/functions/github-auth?action=me`, { credentials: 'include' });
    return res.status !== 503;
  } catch { return false; }
}

export async function getSession(): Promise<{ login: string } | null> {
  try {
    const res = await fetch(`${FUNCTIONS_BASE}/.netlify/functions/github-auth?action=me`, { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.login ? { login: String(data.login) } : null;
  } catch { return null; }
}

/** Schreibt eine JSON-Datei über die Netlify-Function (GitHub App) oder wirft Fehler. */
export async function saveViaGitHub(path: string, content: unknown, message: string): Promise<void> {
  const res = await fetch(`${FUNCTIONS_BASE}/.netlify/functions/github-content`, {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, content, message }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error || `Serverfehler ${res.status}`);
  }
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
