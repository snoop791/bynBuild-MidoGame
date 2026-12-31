import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, Github, LogOut, Plus, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { useCatalog } from '../catalog';
import { useI18n } from '../i18n';
import { downloadJson, getSession, adminApiHasServer, FUNCTIONS_BASE } from '../data';
import { getLocalAdmin, setLocalAdmin } from '../store';
import type { Game } from '../types';
import { slugify } from '../utils';
import AdminTools from './AdminTools';

type Tab = 'dashboard' | 'games' | 'import' | 'design' | 'homepage' | 'ads' | 'seo' | 'system';
const TABS: Tab[] = ['dashboard', 'games', 'import', 'design', 'homepage', 'ads', 'seo', 'system'];

const inputCls = 'w-full rounded-lg border border-line bg-surface2 px-3 py-2 text-sm outline-none focus:border-accent';
const btnPrimary = 'inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-bold text-white hover:opacity-90';
const btnGhost = 'inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 font-semibold hover:border-accent';

function useAdminAuth(): { ready: boolean; login: string | null; serverConfigured: boolean | null; mode: 'server' | 'local' | null } {
  const [serverLogin, setServerLogin] = useState<string | null>(null);
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    (async () => {
      const configured = await adminApiHasServer().catch(() => false);
      if (!alive) return;
      setServerConfigured(configured);
      if (configured) { const s = await getSession().catch(() => null); if (alive) setServerLogin(s?.login ?? null); }
      if (alive) setReady(true);
    })();
    return () => { alive = false; };
  }, []);
  const local = getLocalAdmin();
  if (serverConfigured && serverLogin) return { ready, login: serverLogin, serverConfigured, mode: 'server' };
  if (serverConfigured === false && local) return { ready, login: local, serverConfigured, mode: 'local' };
  return { ready, login: null, serverConfigured, mode: null };
}

export default function Admin({ initialTab = 'dashboard' }: { initialTab?: Tab }) {
  const { t } = useI18n();
  const auth = useAdminAuth();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get('tab') as Tab | null;
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : initialTab;
  const setTab = (next: Tab) => setParams(next === 'dashboard' ? {} : { tab: next });
  const [demoName, setDemoName] = useState('');

  if (!auth.ready) return <div className="p-16 text-center text-muted">…</div>;

  if (!auth.login) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-line bg-surface p-8 text-center">
        <ShieldAlert size={40} className="mx-auto text-accent" />
        <h1 className="mt-3 text-2xl font-black">{t('admin.login')}</h1>
        {auth.serverConfigured ? (
          <>
            <p className="mt-2 text-sm text-muted">GitHub OAuth (serverseitig via Netlify Functions, Allowlist in <code>ADMIN_GITHUB_LOGINS</code>).</p>
            <a href={`${FUNCTIONS_BASE}/.netlify/functions/github-auth?action=login`} className={`${btnPrimary} mt-5 w-full justify-center`}><Github size={18} /> Mit GitHub anmelden</a>
          </>
        ) : (
          <>
            <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-left text-sm text-amber-200">
              <b>Demo-Modus (lokale Vorschau):</b> Netlify-Functions/GitHub-App sind nicht konfiguriert (kein <code>/.netlify/functions/github-auth</code>). Änderungen werden nur in diesem Browser gespeichert (LocalStorage) und können als JSON exportiert werden. <b>Keine echte Sicherheit.</b> Für Produktion: siehe <code>CONFIGURATION.md</code> (OWNER: GitHub-App + Env-Variablen in Netlify).
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (demoName.trim()) setLocalAdmin(demoName.trim()); }} className="mt-4 space-y-2">
              <input value={demoName} onChange={(e) => setDemoName(e.target.value)} placeholder="GitHub-Benutzername (Demo)" className={inputCls} />
              <button className={`${btnPrimary} w-full justify-center`}><Github size={18} /> {t('admin.login')} (Demo)</button>
            </form>
          </>
        )}
      </div>
    );
  }

  const logout = () => {
    if (auth.mode === 'server') { window.location.href = `${FUNCTIONS_BASE}/.netlify/functions/github-auth?action=logout`; }
    else { setLocalAdmin(null); window.location.reload(); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-black">🛡️ {t('nav.admin')}</h1>
        <span className="rounded-full bg-surface2 border border-line px-3 py-1 text-sm font-semibold" dir="ltr">@{auth.login}</span>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${auth.mode === 'server' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'}`}>
          {auth.mode === 'server' ? 'Server-Modus (GitHub)' : 'Demo-Modus (lokal)'}
        </span>
        <button onClick={logout} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-red-400"><LogOut size={16} />{t('admin.logout')}</button>
      </div>
      <nav className="mt-5 flex flex-wrap gap-2">
        {TABS.map((tb) => (
          <button key={tb} onClick={() => setTab(tb)} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === tb ? 'bg-accent text-white' : 'bg-surface border border-line hover:border-accent'}`}>{t(`admin.${tb}`)}</button>
        ))}
      </nav>
      <div className="mt-6">
        {tab === 'dashboard' && <Dashboard go={setTab} />}
        {tab === 'games' && <GamesAdmin />}
        {tab !== 'dashboard' && tab !== 'games' && <AdminTools tab={tab} />}
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="text-3xl font-black text-accent">{value}</div>
      <div className="mt-1 font-semibold">{label}</div>
      {hint && <div className="text-xs text-muted">{hint}</div>}
    </div>
  );
}

function Dashboard({ go }: { go: (t: Tab) => void }) {
  const { games, serverMode, adminLog } = useCatalog();
  const { t } = useI18n();
  const now = Date.now();
  const fresh = games.filter((g) => now - new Date(g.createdAt).getTime() < 30 * 864e5).length;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label={t('admin.games')} value={games.length} />
        <Stat label={t('games.plays')} value={games.filter((g) => g.status === 'published').length} hint="published" />
        <Stat label="Entwürfe" value={games.filter((g) => g.status === 'draft').length} hint="draft" />
        <Stat label="+30 Tage" value={fresh} />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <button onClick={() => go('import')} className="rounded-2xl border border-line bg-surface p-5 text-start font-bold hover:border-accent">📥 {t('admin.import')}<div className="text-sm font-normal text-muted mt-1">JSON/CSV · 50/100/200/custom · ZIP-Check</div></button>
        <button onClick={() => go('games')} className="rounded-2xl border border-line bg-surface p-5 text-start font-bold hover:border-accent">🎮 {t('admin.games')}<div className="text-sm font-normal text-muted mt-1">Hinzufügen · Bearbeiten · Löschen · Veröffentlichen</div></button>
        <button onClick={() => go('system')} className="rounded-2xl border border-line bg-surface p-5 text-start font-bold hover:border-accent">⚙️ {t('admin.system')}<div className="text-sm font-normal text-muted mt-1">Status: {serverMode === null ? '…' : serverMode ? 'GitHub verbunden' : 'Demo (lokal)'}</div></button>
      </div>
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-bold mb-2">Letzte Aktionen</h2>
        {adminLog.length === 0 ? <p className="text-sm text-muted">—</p> : <ul className="space-y-1 text-sm text-muted max-h-44 overflow-auto">{adminLog.slice(0, 12).map((l, i) => <li key={i} dir="ltr" className="text-start">{l}</li>)}</ul>}
      </section>
    </div>
  );
}

const emptyGame = (): Game => ({
  id: `g-${Date.now().toString(36)}`, slug: '', title: '',
  description: { de: '', en: '', ar: '' }, category: 'arcade', tags: [],
  developer: '', source: '', license: '', playUrl: '', embedType: 'external',
  thumbnail: '', rating: 4, plays: 0, status: 'draft', featured: false, trending: false,
  devices: ['mobile', 'desktop'], createdAt: new Date().toISOString().slice(0, 10),
});

function GamesAdmin() {
  const { games, categories, persistGames, logAction } = useCatalog();
  const [form, setForm] = useState<Game>(emptyGame());
  const [editingNew, setEditingNew] = useState(true);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState('');
  const [cause, setCause] = useState<'server' | 'local' | null>(null);

  const filtered = useMemo(() => games.filter((g) => (g.title + g.slug + g.category).toLowerCase().includes(q.toLowerCase())), [games, q]);

  const save = async () => {
    if (!form.title.trim() || !form.playUrl.trim()) { setNotice('⚠ Titel und Spiel-URL sind Pflicht.'); return; }
    const slug = form.slug.trim() || slugify(form.title);
    const g: Game = { ...form, slug, embedType: form.playUrl.startsWith('/') ? 'local' : 'external', thumbnail: form.thumbnail || `https://picsum.photos/seed/${slug}/640/400` };
    const exists = games.some((x) => x.id === g.id);
    const next = exists ? games.map((x) => (x.id === g.id ? g : x)) : [...games, g];
    const mode = await persistGames(next);
    setCause(mode); setNotice(mode === 'server' ? '✓ Via GitHub gespeichert (Commit). Website aktualisiert nach Deploy automatisch.' : '✓ Lokal gespeichert (Demo-Modus). Export im System-Tab für GitHub-Commit.');
    logAction(`Spiel gespeichert: ${g.slug} (${g.status})`);
  };

  const remove = async (list: Game[], label: string) => {
    if (!window.confirm(`${label} wirklich löschen?`)) return;
    await persistGames(list); logAction(`Gelöscht: ${label}`);
  };

  const bulk = async (action: 'publish' | 'unpublish' | 'delete') => {
    if (selected.size === 0) return;
    let next = games;
    if (action === 'publish') next = games.map((g) => selected.has(g.id) ? { ...g, status: 'published' as const } : g);
    if (action === 'unpublish') next = games.map((g) => selected.has(g.id) ? { ...g, status: 'draft' as const } : g);
    if (action === 'delete') { if (!window.confirm(`${selected.size} Spiele löschen?`)) return; next = games.filter((g) => !selected.has(g.id)); }
    await persistGames(next); setSelected(new Set()); logAction(`Massenaktion ${action}: ${selected.size}`);
  };

  const set = (patch: Partial<Game>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <section className="rounded-2xl border border-line bg-surface p-5 h-fit">
        <div className="flex items-center justify-between">
          <h2 className="font-black">{editingNew ? '➕ Neu / Bearbeiten' : '✏️ Bearbeiten'}</h2>
          <button className={btnGhost + ' px-2 py-1 text-sm'} onClick={() => { setForm(emptyGame()); setEditingNew(true); }}><Plus size={16} />Neu</button>
        </div>
        <div className="mt-4 space-y-2.5">
          <input className={inputCls} placeholder="Titel *" value={form.title} onChange={(e) => set({ title: e.target.value })} />
          <input className={inputCls} placeholder="Slug (leer = automatisch)" value={form.slug} onChange={(e) => set({ slug: e.target.value })} dir="ltr" />
          <input className={inputCls} placeholder="Spiel-URL * (https://… oder /games-local/…)" value={form.playUrl} onChange={(e) => set({ playUrl: e.target.value })} dir="ltr" />
          <input className={inputCls} placeholder="Thumbnail-URL (leer = Platzhalter)" value={form.thumbnail} onChange={(e) => set({ thumbnail: e.target.value })} dir="ltr" />
          <select className={inputCls} value={form.category} onChange={(e) => set({ category: e.target.value })}>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.icon} {c.slug}</option>)}
          </select>
          <input className={inputCls} placeholder="Entwickler" value={form.developer} onChange={(e) => set({ developer: e.target.value })} />
          <input className={inputCls} placeholder="Quelle (Publisher/Repo)" value={form.source} onChange={(e) => set({ source: e.target.value })} />
          <input className={inputCls} placeholder="Lizenz (z. B. MIT / Free to play)" value={form.license} onChange={(e) => set({ license: e.target.value })} />
          <input className={inputCls} placeholder="Tags (kommagetrennt)" value={form.tags.join(', ')} onChange={(e) => set({ tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} />
          <textarea className={inputCls} rows={2} placeholder="Beschreibung DE" value={form.description.de} onChange={(e) => set({ description: { ...form.description, de: e.target.value } })} />
          <textarea className={inputCls} rows={2} placeholder="Description EN" value={form.description.en} onChange={(e) => set({ description: { ...form.description, en: e.target.value } })} />
          <textarea className={inputCls} rows={2} placeholder="الوصف AR" value={form.description.ar} onChange={(e) => set({ description: { ...form.description, ar: e.target.value } })} dir="ltr" />
          <div className="grid grid-cols-2 gap-2">
            <label className="text-sm">Rating<input type="number" step="0.1" min="0" max="5" className={inputCls} value={form.rating} onChange={(e) => set({ rating: Number(e.target.value) })} /></label>
            <label className="text-sm">Aufrufe<input type="number" className={inputCls} value={form.plays} onChange={(e) => set({ plays: Number(e.target.value) })} /></label>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.status === 'published'} onChange={(e) => set({ status: e.target.checked ? 'published' : 'draft' })} /> Veröffentlicht</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => set({ featured: e.target.checked })} /> Featured</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.trending} onChange={(e) => set({ trending: e.target.checked })} /> Trending</label>
          {!form.license.trim() && <p className="text-xs text-amber-300">⚠ Keine Lizenz angegeben — vor Veröffentlichung prüfen (nur eigene/freigegebene Spiele).</p>}
          <button onClick={save} className={`${btnPrimary} w-full justify-center`}><CheckCircle2 size={18} /> Speichern</button>
          <button className={`${btnGhost} w-full justify-center`} onClick={() => downloadJson(`${form.slug || 'game'}.json`, form)}><Download size={16} /> Einzel-Export</button>
          {notice && <p className="rounded-lg bg-surface2 border border-line p-3 text-sm">{notice}{cause === 'local' && ' Tipp: Erst im System-Tab JSON exportieren und in GitHub nach data/games.json committen für Dauerhaftigkeit im Server-Modus.'}</p>}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex flex-1 min-w-44 items-center gap-2 rounded-xl border border-line bg-surface2 px-3 py-2"><Search size={16} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Spiel suchen…" className="w-full bg-transparent text-sm outline-none" /></label>
          <button onClick={() => bulk('publish')} className={btnGhost + ' text-sm'}>✓ Veröffentlichen ({selected.size})</button>
          <button onClick={() => bulk('unpublish')} className={btnGhost + ' text-sm'}>Entwurf</button>
          <button onClick={() => bulk('delete')} className="inline-flex items-center gap-2 rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-2.5 font-semibold text-red-300 text-sm"><Trash2 size={16} />Löschen</button>
        </div>
        <div className="mt-4 space-y-2 max-h-[640px] overflow-auto pe-1">
          {filtered.map((g) => (
            <div key={g.id} className={`flex items-center gap-3 rounded-xl border p-3 ${form.id === g.id && !editingNew ? 'border-accent bg-surface2' : 'border-line'}`}>
              <input type="checkbox" checked={selected.has(g.id)} onChange={(e) => { const s = new Set(selected); e.target.checked ? s.add(g.id) : s.delete(g.id); setSelected(s); }} />
              <img src={g.thumbnail} alt="" className="h-11 w-16 rounded-lg object-cover bg-surface2" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              <div className="min-w-0 flex-1">
                <div className="font-bold truncate">{g.title} <span className="text-xs text-muted" dir="ltr">({g.slug})</span></div>
                <div className="text-xs text-muted truncate">{g.category} · {g.status} · ★{g.rating.toFixed(1)} · {g.plays}</div>
              </div>
              <button className={btnGhost + ' px-2.5 py-1.5 text-sm'} onClick={() => { setForm(g); setEditingNew(false); }}>✏️</button>
              <button className="rounded-xl border border-red-500/50 bg-red-500/10 p-2 text-red-300" onClick={() => remove(games.filter((x) => x.id !== g.id), g.title)} aria-label="delete"><Trash2 size={16} /></button>
            </div>
          ))}
          {filtered.length === 0 && <p className="text-muted text-sm">Keine Spiele.</p>}
        </div>
      </section>
    </div>
  );
}
