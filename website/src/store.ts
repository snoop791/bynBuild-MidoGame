import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Lang, Settings } from './types';

const FAV_KEY = 'mgv.favorites';
const HIST_KEY = 'mgv.history';
const SET_KEY = 'mgv.settings';
const ADMIN_KEY = 'mgv.adminSession';
const ADMIN_DATA_KEY = 'mgv.adminData';

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function write(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

export interface PrefsState {
  lang: Lang;
  theme: string;
  light: boolean;
  favorites: string[];
  history: string[];
  setLang: (l: Lang) => void;
  setTheme: (t: string) => void;
  setLight: (v: boolean) => void;
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  pushHistory: (slug: string) => void;
  clearHistory: () => void;
}

export const PrefsContext = createContext<PrefsState | null>(null);

export function usePrefs(): PrefsState {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('PrefsContext fehlt');
  return ctx;
}

export function usePrefsProvider(defaultSettings?: Settings | null): PrefsState {
  const [lang, setLangState] = useState<Lang>(() => read<Lang>('mgv.lang', (defaultSettings?.defaultLanguage as Lang) || 'de'));
  const [theme, setThemeState] = useState<string>(() => read<string>('mgv.theme', defaultSettings?.theme || 'midnight'));
  const [light, setLightState] = useState<boolean>(() => read<boolean>('mgv.light', false));
  const [favorites, setFavorites] = useState<string[]>(() => read<string[]>(FAV_KEY, []));
  const [history, setHistory] = useState<string[]>(() => read<string[]>(HIST_KEY, []));

  useEffect(() => { write('mgv.lang', lang); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }, [lang]);
  useEffect(() => { write('mgv.theme', theme); document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { write('mgv.light', light); document.documentElement.classList.toggle('light', light); }, [light]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const setTheme = useCallback((t: string) => setThemeState(t), []);
  const setLight = useCallback((v: boolean) => setLightState(v), []);
  const toggleFavorite = useCallback((slug: string) => {
    setFavorites((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev];
      write(FAV_KEY, next); return next;
    });
  }, []);
  const isFavorite = useCallback((slug: string) => favorites.includes(slug), [favorites]);
  const pushHistory = useCallback((slug: string) => {
    setHistory((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 30);
      write(HIST_KEY, next); return next;
    });
  }, []);
  const clearHistory = useCallback(() => { setHistory([]); write(HIST_KEY, []); }, []);

  return useMemo(() => ({ lang, theme, light, favorites, history, setLang, setTheme, setLight, toggleFavorite, isFavorite, pushHistory, clearHistory }),
    [lang, theme, light, favorites, history, setLang, setTheme, setLight, toggleFavorite, isFavorite, pushHistory, clearHistory]);
}

export const prefsStorage = { read, write };

/** Admin-Session (nur lokaler Demo-Modus; mit Server-Deploy läuft echte GitHub-OAuth-Session). */
export function getLocalAdmin(): string | null { return read<string | null>(ADMIN_KEY, null); }
export function setLocalAdmin(login: string | null): void { write(ADMIN_KEY, login); }

/** Lokaler Admin-Daten-Override (Demo-Modus bzw. Offline). Server-Modus speichert via GitHub-Function. */
export function getAdminOverride<T>(slot: string): T | null { return read<Record<string, T>>(ADMIN_DATA_KEY, {})[slot] ?? null; }
export function setAdminOverride(slot: string, value: unknown): void {
  const all = read<Record<string, unknown>>(ADMIN_DATA_KEY, {});
  all[slot] = value; write(ADMIN_DATA_KEY, all);
}
export { SET_KEY };
