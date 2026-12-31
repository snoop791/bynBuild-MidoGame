import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Category, Game, HomepageConfig, Settings, Translations } from './types';
import { loadCategories, loadGames, loadHomepage, loadSettings, loadTranslations, saveViaGitHub, adminApiHasServer } from './data';
import { getAdminOverride, setAdminOverride } from './store';

interface CatalogCtx {
  games: Game[];
  categories: Category[];
  settings: Settings | null;
  homepage: HomepageConfig | null;
  translations: Translations;
  loading: boolean;
  serverMode: boolean | null;
  persistGames: (g: Game[]) => Promise<'server' | 'local'>;
  persistSettings: (s: Settings) => Promise<'server' | 'local'>;
  persistHomepage: (h: HomepageConfig) => Promise<'server' | 'local'>;
  logAction: (msg: string) => void;
  adminLog: string[];
}

const Ctx = createContext<CatalogCtx | null>(null);
export function useCatalog(): CatalogCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('CatalogContext fehlt');
  return c;
}

const LOG_KEY = 'mgv.adminLog';
function readLog(): string[] { try { return JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); } catch { return []; } }

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<Game[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [homepage, setHomepage] = useState<HomepageConfig | null>(null);
  const [translations, setTranslations] = useState<Translations>({ de: {}, en: {}, ar: {} });
  const [loading, setLoading] = useState(true);
  const [serverMode, setServerMode] = useState<boolean | null>(null);
  const [adminLog, setAdminLog] = useState<string[]>(() => readLog());

  useEffect(() => {
    let alive = true;
    (async () => {
      const [g, c, s, h, tr] = await Promise.all([loadGames(), loadCategories(), loadSettings(), loadHomepage(), loadTranslations()]);
      if (!alive) return;
      const localGames = getAdminOverride<Game[]>('games');
      setGames(localGames ?? g);
      setCategories(c);
      setSettings(getAdminOverride<Settings>('settings') ?? s);
      setHomepage(getAdminOverride<HomepageConfig>('homepage') ?? h);
      setTranslations(tr);
      setLoading(false);
      adminApiHasServer().then((v) => alive && setServerMode(v), () => alive && setServerMode(false));
    })();
    return () => { alive = false; };
  }, []);

  const logAction = useCallback((msg: string) => {
    const entry = `${new Date().toISOString()} ${msg}`;
    setAdminLog((prev) => {
      const next = [entry, ...prev].slice(0, 100);
      try { localStorage.setItem(LOG_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const persist = useCallback(async (slot: string, path: string, content: unknown, message: string): Promise<'server' | 'local'> => {
    if (serverMode) {
      try {
        await saveViaGitHub(path, content, message);
        logAction(`Gespeichert via GitHub: ${path}`);
        setAdminOverride(slot, null as unknown as never);
        return 'server';
      } catch (e) {
        logAction(`GitHub-Speichern fehlgeschlagen (${path}): ${(e as Error).message} — lokaler Fallback`);
      }
    }
    setAdminOverride(slot, content);
    logAction(`Lokal gespeichert (Demo-Modus): ${path}`);
    return 'local';
  }, [serverMode, logAction]);

  const persistGames = useCallback(async (g: Game[]) => { setGames(g); return persist('games', 'data/games.json', g, 'Admin: Spielekatalog aktualisiert'); }, [persist]);
  const persistSettings = useCallback(async (s: Settings) => { setSettings(s); return persist('settings', 'data/settings.json', s, 'Admin: Einstellungen aktualisiert'); }, [persist]);
  const persistHomepage = useCallback(async (h: HomepageConfig) => { setHomepage(h); return persist('homepage', 'data/homepage.json', h, 'Admin: Startseite aktualisiert'); }, [persist]);

  return (
    <Ctx.Provider value={{ games, categories, settings, homepage, translations, loading, serverMode, persistGames, persistSettings, persistHomepage, logAction, adminLog }}>
      {children}
    </Ctx.Provider>
  );
}
