import { useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { ArrowDown, ArrowUp, CheckCircle2, Download, FileJson, RefreshCw, Upload } from 'lucide-react';
import { useCatalog } from '../catalog';
import { downloadJson } from '../data';
import { usePrefs } from '../store';
import type { Game, HomepageConfig, Localized, Settings } from '../types';
import { parseImportFile, type ImportRow } from '../utils';

const inputCls = 'w-full rounded-lg border border-line bg-surface2 px-3 py-2 text-sm outline-none focus:border-accent';
const btnPrimary = 'inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-white hover:opacity-90';
const btnGhost = 'inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 text-sm font-semibold hover:border-accent';
type Tab = 'import' | 'design' | 'homepage' | 'ads' | 'seo' | 'system';

export default function AdminTools({ tab }: { tab: Tab }) {
  switch (tab) {
    case 'import': return <ImportManager />;
    case 'design': return <DesignAdmin />;
    case 'homepage': return <HomepageAdmin />;
    case 'ads': return <AdsAdmin />;
    case 'seo': return <SeoAdmin />;
    case 'system': return <SystemAdmin />;
    default: return null;
  }
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-line bg-surface2 p-3 text-sm">{children}</p>;
}

/* ---------------- Import Manager ---------------- */
function ImportManager() {
  const { games, persistGames, logAction } = useCatalog();
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [limitMode, setLimitMode] = useState<string>('all');
  const [customLimit, setCustomLimit] = useState(50);
  const [asPublished, setAsPublished] = useState(false);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [zipInfo, setZipInfo] = useState('');
  const [done, setDone] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const validCount = rows.filter((r) => r.errors.length === 0).length;

  const applyLimit = (all: ImportRow[]) => {
    const n = limitMode === 'all' ? 0 : limitMode === 'custom' ? customLimit : Number(limitMode);
    return n > 0 ? all.slice(0, n) : all;
  };

  const onFile = async (file: File) => {
    setError(''); setDone(''); setZipInfo(''); setFileName(file.name);
    try {
      if (file.name.toLowerCase().endsWith('.zip')) {
        const zip = await JSZip.loadAsync(file);
        const names = Object.keys(zip.files).filter((n) => !n.endsWith('/'));
        const idx = names.find((n) => /(^|\/)index\.html$/i.test(n));
        if (!idx) { setError('ZIP ohne index.html — kein gültiges HTML5-Spielpaket.'); return; }
        const total = names.reduce((s, n) => s + ((zip.files[n] as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0), 0);
        setZipInfo(`ZIP geprüft: ${names.length} Dateien, ${(total / 1024).toFixed(0)} KB, Einstieg: ${idx}. Nächster Schritt: entpackten Ordner nach website/public/games-local/<slug>/ ins GitHub-Repo committen, dann unten als Entwurf übernehmen (URL unten vorausgefüllt).`);
        const slug = file.name.replace(/\.zip$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'zip-game';
        const draft: ImportRow = {
          game: {
            id: `g-${Date.now().toString(36)}`, slug, title: file.name.replace(/\.zip$/i, ''),
            description: { de: 'Aus ZIP importiert (HTML5).', en: 'Imported from ZIP (HTML5).', ar: 'تم الاستيراد من ZIP.' },
            category: 'arcade', tags: ['zip-import'], developer: 'Unbekannt', source: `ZIP: ${file.name}`,
            license: 'Zu prüfen (ZIP-Import)', playUrl: `/games-local/${slug}/index.html`, embedType: 'local',
            thumbnail: `https://picsum.photos/seed/${slug}/640/400`, rating: 4, plays: 0,
            status: 'draft', featured: false, trending: false, devices: ['mobile', 'desktop'],
            createdAt: new Date().toISOString().slice(0, 10),
          },
          errors: [], warnings: ['ZIP-Dateien müssen noch ins Repo commitet werden (siehe Hinweis).'], duplicate: games.some((g) => g.slug === slug),
        };
        setRows([draft]); setSelected(new Set([0]));
        return;
      }
      const text = await file.text();
      let parsed: ImportRow[];
      try {
        parsed = parseImportFile(text, file.name, games);
      } catch (e) { setError(`Datei konnte nicht gelesen werden: ${(e as Error).message}`); return; }
      const limited = applyLimit(parsed);
      setRows(limited);
      setSelected(new Set(limited.map((r, i) => r.errors.length === 0 ? i : -1).filter((i) => i >= 0)));
      logAction(`Import gelesen: ${file.name} (${limited.length} Zeilen, Limit: ${limitMode})`);
    } catch (e) { setError((e as Error).message); }
  };

  const publishSelected = async () => {
    const toAdd = rows.filter((r, i) => selected.has(i) && r.errors.length === 0 && r.game.title)
      .map((r) => ({ ...(r.game as Game), status: asPublished && !(r.game.license ?? '').includes('prüfen') && r.game.license !== 'UNGEPRÜFT' && (r.game.license ?? '').trim() ? ('published' as const) : ('draft' as const) }));
    if (toAdd.length === 0) { setError('Keine gültigen ausgewählten Einträge.'); return; }
    await persistGames([...games, ...toAdd]);
    setDone(`✓ ${toAdd.length} Spiele übernommen (${asPublished ? 'veröffentlicht, sofern Lizenz gesetzt' : 'Entwürfe'}). Im Spiele-Tab prüfen/freischalten.`);
    logAction(`Import übernommen: ${toAdd.length} Spiele aus ${fileName}`);
    setRows([]); setSelected(new Set());
  };

  const downloadReport = () => downloadJson('import-report.json', {
    file: fileName, processed: rows.length, valid: validCount,
    rows: rows.map((r, i) => ({ row: i + 1, slug: r.game.slug, title: r.game.title, errors: r.errors, warnings: r.warnings, duplicate: r.duplicate })),
  });

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-black text-lg">📥 Game Import Manager</h2>
        <p className="mt-1 text-sm text-muted">JSON oder CSV (Felder: <code dir="ltr">title, playUrl, category, developer, source, license, rating, tags</code>) oder HTML5-ZIP (wird geprüft). Nur eigene oder ausdrücklich freigegebene Spiele importieren — keine fremden Inhalte kopieren.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button className={btnPrimary} onClick={() => fileRef.current?.click()}><Upload size={16} /> Datei wählen</button>
          <input ref={fileRef} type="file" accept=".json,.csv,.zip" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); e.target.value = ''; }} />
          <select className={inputCls + ' w-44'} value={limitMode} onChange={(e) => setLimitMode(e.target.value)}>
            <option value="all">Alle</option><option value="50">50 Spiele</option><option value="100">100 Spiele</option><option value="200">200 Spiele</option><option value="custom">Individuell</option>
          </select>
          {limitMode === 'custom' && <input type="number" min="1" className={inputCls + ' w-28'} value={customLimit} onChange={(e) => setCustomLimit(Number(e.target.value) || 0)} />}
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={asPublished} onChange={(e) => setAsPublished(e.target.checked)} /> Als veröffentlicht übernehmen (nur mit Lizenz)</label>
        </div>
        {fileName && <p className="mt-2 text-xs text-muted" dir="ltr">{fileName}</p>}
        {zipInfo && <div className="mt-3"><Notice>{zipInfo}</Notice></div>}
        {error && <p className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button className={btnGhost} onClick={() => downloadJson('games-import-template.json', [{ title: 'Mein Spiel', playUrl: 'https://example.com/spiel/', category: 'arcade', developer: 'Studio', source: 'Eigene Website', license: 'MIT' }])}><FileJson size={16} /> JSON-Vorlage</button>
          <button className={btnGhost} onClick={() => { const blob = new Blob(['title,playUrl,category,developer,source,license\nMein Spiel,https://example.com/spiel/,arcade,Studio,Eigene Website,MIT\n'], { type: 'text/csv' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'games-import-template.csv'; a.click(); }}>CSV-Vorlage</button>
          <span className="text-sm text-muted">CLI-Alternative: <code dir="ltr">node scripts/generate-catalog.mjs --input … --limit 100 --apply</code></span>
        </div>
      </section>

      {rows.length > 0 && (
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold">Vorschau: {rows.length} Zeilen · {validCount} gültig · {rows.filter((r) => r.duplicate).length} Duplikate</h3>
            <span className="ml-auto flex gap-2">
              <button className={btnGhost} onClick={downloadReport}><Download size={16} /> Fehlerbericht</button>
              <button className={btnPrimary} onClick={publishSelected}><CheckCircle2 size={16} /> Ausgewählte übernehmen ({selected.size})</button>
            </span>
          </div>
          <div className="mt-4 space-y-2 max-h-[480px] overflow-auto pe-1">
            {rows.map((r, i) => (
              <label key={i} className={`flex items-start gap-3 rounded-xl border p-3 ${r.errors.length ? 'border-red-500/40' : 'border-line'}`}>
                <input type="checkbox" className="mt-1" checked={selected.has(i)} disabled={r.errors.length > 0} onChange={(e) => { const s = new Set(selected); e.target.checked ? s.add(i) : s.delete(i); setSelected(s); }} />
                <span className="min-w-0 flex-1">
                  <span className="font-bold">{i + 1}. {r.game.title || '(ohne Titel)'} <span className="text-xs text-muted" dir="ltr">{r.game.slug} · {r.game.category}</span></span>
                  <span className="block text-xs text-muted break-all" dir="ltr">{r.game.playUrl}</span>
                  {r.errors.map((e) => <span key={e} className="block text-xs text-red-300">✗ {e}</span>)}
                  {r.warnings.map((w) => <span key={w} className="block text-xs text-amber-300">⚠ {w}</span>)}
                </span>
              </label>
            ))}
          </div>
        </section>
      )}
      {done && <Notice>{done}</Notice>}
    </div>
  );
}

/* ---------------- Design ---------------- */
function DesignAdmin() {
  const { settings, persistSettings } = useCatalog();
  const { setTheme, setLight, light } = usePrefs();
  const [theme, setThemeLocal] = useState(settings?.theme ?? 'midnight');
  const [logoText, setLogoText] = useState(settings?.logoText ?? '');
  const [color, setColor] = useState(settings?.primaryColor ?? '#a855f7');
  const [font, setFont] = useState(settings?.fontFamily ?? 'Inter, system-ui, sans-serif');
  const [notice, setNotice] = useState('');
  if (!settings) return <p className="text-muted">…</p>;
  const save = async () => {
    const next: Settings = { ...settings, theme, logoText, primaryColor: color, fontFamily: font };
    const mode = await persistSettings(next);
    setTheme(theme);
    document.documentElement.style.setProperty('--accent', color);
    document.body.style.fontFamily = font;
    setNotice(mode === 'server' ? '✓ Design via GitHub gespeichert.' : '✓ Design lokal gespeichert (Demo). Für Server-Modus JSON exportieren.');
  };
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 space-y-5 max-w-2xl">
      <h2 className="font-black text-lg">🎨 Design Management (3 Themes)</h2>
      <div>
        <div className="mb-2 font-bold">Theme</div>
        <div className="flex flex-wrap gap-2">
          {['midnight', 'cyber', 'royal'].map((th) => (
            <button key={th} onClick={() => { setThemeLocal(th); setTheme(th); }} className={`rounded-xl px-4 py-3 font-bold border ${theme === th ? 'border-accent bg-accent text-white' : 'border-line bg-surface2'}`}>{th === 'midnight' ? '🌌 Midnight Neon' : th === 'cyber' ? '🛰️ Cyber Cyan' : '👑 Royal Violet'}</button>
          ))}
        </div>
      </div>
      <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={light} onChange={(e) => setLight(e.target.checked)} /> Light Mode (global für Besucher umschaltbar im Header)</label>
      <div><label className="text-sm font-semibold">Logo-Text<input className={inputCls + ' mt-1'} value={logoText} onChange={(e) => setLogoText(e.target.value)} /></label></div>
      <div className="flex items-end gap-3">
        <label className="text-sm font-semibold">Akzentfarbe<input type="color" className="mt-1 block h-11 w-20 cursor-pointer rounded-lg border border-line bg-surface2" value={color} onChange={(e) => { setColor(e.target.value); document.documentElement.style.setProperty('--accent', e.target.value); }} /></label>
        <code className="text-xs" dir="ltr">{color}</code>
      </div>
      <label className="block text-sm font-semibold">Schriftart
        <select className={inputCls + ' mt-1'} value={font} onChange={(e) => setFont(e.target.value)}>
          <option value="Inter, system-ui, sans-serif">Inter / System</option>
          <option value="system-ui, sans-serif">System Sans</option>
          <option value="Georgia, serif">Serif (Georgia)</option>
          <option value="'Segoe UI', system-ui, sans-serif">Segoe UI</option>
        </select>
      </label>
      <button className={btnPrimary} onClick={save}><CheckCircle2 size={16} /> Design speichern</button>
      {notice && <Notice>{notice}</Notice>}
      <p className="text-xs text-muted">Hinweis: Farb-/Schrift-Änderungen wirken sofort lokal; dauerhaft (für alle Besucher) nach Speichern via GitHub bzw. Commit der exportierten settings.json.</p>
    </section>
  );
}

/* ---------------- Homepage ---------------- */
function HomepageAdmin() {
  const { homepage, persistHomepage } = useCatalog();
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState<HomepageConfig | null>(null);
  const data = draft ?? homepage;
  if (!data) { return <p className="text-muted">…</p>; }
  const set = (next: HomepageConfig) => setDraft(next);
  const locField = (path: 'title' | 'subtitle' | 'cta', lang: keyof Localized, v: string) =>
    set({ ...data, hero: { ...data.hero, [path]: { ...data.hero[path], [lang]: v } } });
  const move = (idx: number, dir: -1 | 1) => {
    const sections = [...data.sections];
    const j = idx + dir;
    if (j < 0 || j >= sections.length) return;
    [sections[idx], sections[j]] = [sections[j]!, sections[idx]!];
    set({ ...data, sections: sections.map((s, i) => ({ ...s, order: i + 1 })) });
  };
  const save = async () => { const mode = await persistHomepage(data); setNotice(mode === 'server' ? '✓ Startseite via GitHub gespeichert.' : '✓ Lokal gespeichert (Demo). Export im System-Tab.'); };
  return (
    <div className="space-y-5 max-w-3xl">
      <section className="rounded-2xl border border-line bg-surface p-5 space-y-3">
        <h2 className="font-black text-lg">🏠 Hero / Slider</h2>
        <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={data.hero.enabled} onChange={(e) => set({ ...data, hero: { ...data.hero, enabled: e.target.checked } })} /> Hero aktiviert</label>
        {(['de', 'en', 'ar'] as (keyof Localized)[]).map((l) => (
          <div key={l} className="grid gap-2 md:grid-cols-3">
            <input className={inputCls} placeholder={`Titel ${l.toUpperCase()}`} value={data.hero.title[l]} onChange={(e) => locField('title', l, e.target.value)} />
            <input className={inputCls} placeholder={`Untertitel ${l.toUpperCase()}`} value={data.hero.subtitle[l]} onChange={(e) => locField('subtitle', l, e.target.value)} />
            <input className={inputCls} placeholder={`CTA ${l.toUpperCase()}`} value={data.hero.cta[l]} onChange={(e) => locField('cta', l, e.target.value)} />
          </div>
        ))}
      </section>
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-black text-lg mb-3">Bereiche (Reihenfolge & Limits)</h2>
        <div className="space-y-2">
          {data.sections.map((s, i) => (
            <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface2 p-3">
              <span className="font-bold w-36">{s.id}</span>
              <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={s.enabled} onChange={(e) => set({ ...data, sections: data.sections.map((x) => x.id === s.id ? { ...x, enabled: e.target.checked } : x) })} /> Aktiv</label>
              <label className="text-sm">Limit <input type="number" min="0" max="100" className={inputCls + ' w-20 inline-block ml-1'} value={s.limit} onChange={(e) => set({ ...data, sections: data.sections.map((x) => x.id === s.id ? { ...x, limit: Number(e.target.value) } : x) })} /></label>
              <span className="ml-auto flex gap-1">
                <button className={btnGhost} onClick={() => move(i, -1)} aria-label="up"><ArrowUp size={15} /></button>
                <button className={btnGhost} onClick={() => move(i, 1)} aria-label="down"><ArrowDown size={15} /></button>
              </span>
            </div>
          ))}
        </div>
      </section>
      <button className={btnPrimary} onClick={save}><CheckCircle2 size={16} /> Startseite speichern</button>
      {notice && <Notice>{notice}</Notice>}
    </div>
  );
}

/* ---------------- Ads ---------------- */
function AdsAdmin() {
  const { settings, persistSettings } = useCatalog();
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState<Settings | null>(null);
  const data = draft ?? settings;
  if (!data) return <p className="text-muted">…</p>;
  const patchSlot = (id: string, patch: Partial<Settings['ads']['slots'][number]>) =>
    setDraft({ ...data, ads: { ...data.ads, slots: data.ads.slots.map((s) => s.id === id ? { ...s, ...patch } : s) } });
  const save = async () => { const mode = await persistSettings(data); setNotice(mode === 'server' ? '✓ Werbeeinstellungen via GitHub gespeichert.' : '✓ Lokal gespeichert (Demo).'); };
  return (
    <div className="space-y-5 max-w-3xl">
      <section className="rounded-2xl border border-line bg-surface p-5 space-y-3">
        <h2 className="font-black text-lg">📢 Advertising</h2>
        <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={data.ads.enabled} onChange={(e) => setDraft({ ...data, ads: { ...data.ads, enabled: e.target.checked } })} /> Werbung global aktiviert</label>
        <p className="text-sm text-muted">Zulässige Anbieter sind z. B. Google AdSense oder eigene Codes des Betreibers. Keine künstlichen Klicks, keine gefälschten Statistiken. AdSense-Freischaltung/DSGVO-Consent obliegt dem Betreiber (siehe CONFIGURATION.md). Codes werden nur im Admin gesetzt und sind serverseitig geschützt.</p>
        {data.ads.slots.map((s) => (
          <div key={s.id} className="rounded-xl border border-line bg-surface2 p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <b className="capitalize">{s.position}</b>
              <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={s.enabled} onChange={(e) => patchSlot(s.id, { enabled: e.target.checked })} /> Aktiv</label>
              <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={s.devices.includes('desktop')} onChange={(e) => patchSlot(s.id, { devices: e.target.checked ? [...new Set([...s.devices, 'desktop' as const])] : s.devices.filter((d) => d !== 'desktop') })} /> Desktop</label>
              <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={s.devices.includes('mobile')} onChange={(e) => patchSlot(s.id, { devices: e.target.checked ? [...new Set([...s.devices, 'mobile' as const])] : s.devices.filter((d) => d !== 'mobile') })} /> Mobile</label>
            </div>
            <textarea className={inputCls} rows={3} placeholder={`Werbecode ${s.position} (HTML/AdSense…)`} value={s.code} onChange={(e) => patchSlot(s.id, { code: e.target.value })} dir="ltr" />
          </div>
        ))}
      </section>
      <button className={btnPrimary} onClick={save}><CheckCircle2 size={16} /> Werbung speichern</button>
      {notice && <Notice>{notice}</Notice>}
    </div>
  );
}

/* ---------------- SEO ---------------- */
function SeoAdmin() {
  const { settings, persistSettings } = useCatalog();
  const [notice, setNotice] = useState('');
  const [title, setTitle] = useState(settings?.seo.title ?? '');
  const [desc, setDesc] = useState(settings?.seo.description ?? '');
  const [kw, setKw] = useState(settings?.seo.keywords ?? '');
  if (!settings) return <p className="text-muted">…</p>;
  const save = async () => { const mode = await persistSettings({ ...settings, seo: { title, description: desc, keywords: kw } }); setNotice(mode === 'server' ? '✓ SEO via GitHub gespeichert. Sitemap wird beim Build neu erzeugt.' : '✓ Lokal gespeichert (Demo).'); };
  return (
    <div className="space-y-5 max-w-2xl">
      <section className="rounded-2xl border border-line bg-surface p-5 space-y-3">
        <h2 className="font-black text-lg">🔎 SEO</h2>
        <label className="block text-sm font-semibold">Meta-Titel<input className={inputCls + ' mt-1'} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label className="block text-sm font-semibold">Meta-Beschreibung<textarea className={inputCls + ' mt-1'} rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} /></label>
        <label className="block text-sm font-semibold">Keywords<input className={inputCls + ' mt-1'} value={kw} onChange={(e) => setKw(e.target.value)} /></label>
        <div className="flex flex-wrap gap-2">
          <a className={btnGhost} href="/sitemap.xml" target="_blank" rel="noreferrer">sitemap.xml ansehen</a>
          <a className={btnGhost} href="/robots.txt" target="_blank" rel="noreferrer">robots.txt</a>
        </div>
        <p className="text-xs text-muted">Sitemap wird bei jedem Build aus <code>data/games.json</code> generiert (<code dir="ltr">scripts/generate-sitemap.mjs</code>, Basis-URL via Env <code>SITE_URL</code>). Open-Graph/Twitter im <code>index.html</code>, Canonical inklusive.</p>
      </section>
      <button className={btnPrimary} onClick={save}><CheckCircle2 size={16} /> SEO speichern</button>
      {notice && <Notice>{notice}</Notice>}
    </div>
  );
}

/* ---------------- System ---------------- */
function SystemAdmin() {
  const { games, settings, homepage, serverMode, adminLog, logAction } = useCatalog();
  const [notice, setNotice] = useState('');
  const [checks, setChecks] = useState<string[] | null>(null);
  const runChecks = () => {
    const out: string[] = [];
    const slugs = new Set<string>(); const urls = new Set<string>();
    for (const g of games) {
      if (!g.title || !g.playUrl) out.push(`${g.slug}: Titel/URL fehlt`);
      if (slugs.has(g.slug)) out.push(`Duplikat-Slug ${g.slug}`);
      if (urls.has(g.playUrl)) out.push(`Duplikat-URL ${g.playUrl}`);
      slugs.add(g.slug); urls.add(g.playUrl);
      if (!g.license) out.push(`${g.slug}: Lizenz fehlt (prüfen)`);
    }
    setChecks(out.length ? out : ['✓ Keine Fehler gefunden.']);
  };
  const resetLocal = () => {
    try { localStorage.removeItem('mgv.adminData'); } catch { /* ignore */ }
    logAction('Lokale Overrides zurückgesetzt');
    window.location.reload();
  };
  return (
    <div className="space-y-5 max-w-3xl">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-4"><b>GitHub-Modus</b><div className="text-2xl font-black text-accent mt-1">{serverMode === null ? '…' : serverMode ? 'SERVER' : 'DEMO'}</div><p className="text-xs text-muted">{serverMode ? 'Schreiben via Netlify Function + GitHub App.' : 'LocalStorage. Export für Commit nötig.'}</p></div>
        <div className="rounded-2xl border border-line bg-surface p-4"><b>Spiele</b><div className="text-2xl font-black text-accent mt-1">{games.length}</div><p className="text-xs text-muted">{games.filter((g) => g.status === 'published').length} veröffentlicht</p></div>
        <div className="rounded-2xl border border-line bg-surface p-4"><b>Backup</b><div className="text-2xl font-black text-accent mt-1">Git</div><p className="text-xs text-muted">Jede Änderung = Commit (Server-Modus). Wiederherstellung via GitHub-Historie.</p></div>
      </div>
      <section className="rounded-2xl border border-line bg-surface p-5 space-y-3">
        <h2 className="font-black">💾 Backups / Exporte (JSON)</h2>
        <div className="flex flex-wrap gap-2">
          <button className={btnGhost} onClick={() => downloadJson('games.json', games)}><Download size={15} /> games.json</button>
          <button className={btnGhost} onClick={() => settings && downloadJson('settings.json', settings)}><Download size={15} /> settings.json</button>
          <button className={btnGhost} onClick={() => homepage && downloadJson('homepage.json', homepage)}><Download size={15} /> homepage.json</button>
          <button className={btnGhost} onClick={runChecks}><RefreshCw size={15} /> Daten prüfen</button>
          <button className="inline-flex items-center gap-2 rounded-xl border border-red-500/50 bg-red-500/10 px-3.5 py-2 text-sm font-semibold text-red-300" onClick={resetLocal}><RefreshCw size={15} /> Lokale Änderungen verwerfen</button>
        </div>
        <p className="text-xs text-muted">Wiederherstellung: exportierte JSON im GitHub-Repo unter <code>data/</code> committen → Netlify baut automatisch neu; Android lädt den Katalog ohne neues APK.</p>
        {checks && <ul className="space-y-1 text-sm max-h-48 overflow-auto">{checks.map((c, i) => <li key={i} className={c.startsWith('✓') ? 'text-emerald-300' : 'text-amber-300'}>{c}</li>)}</ul>}
        {notice && <Notice>{notice}</Notice>}
      </section>
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-black mb-2">📋 Systemprotokoll</h2>
        {adminLog.length === 0 ? <p className="text-sm text-muted">Noch keine Einträge.</p> : <ul className="space-y-1 text-sm text-muted max-h-56 overflow-auto">{adminLog.map((l, i) => <li key={i} dir="ltr" className="text-start">{l}</li>)}</ul>}
      </section>
    </div>
  );
}
