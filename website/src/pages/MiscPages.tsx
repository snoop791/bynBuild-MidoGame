import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Globe, Search, Trash2 } from 'lucide-react';
import { useCatalog } from '../catalog';
import { useI18n } from '../i18n';
import { usePrefs } from '../store';
import GameCard from '../components/GameCard';
import { useSeo } from '../components/layout';
import { searchGames } from '../utils';
import type { Lang } from '../types';

function Empty({ text }: { text: string }) {
  return <div className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">{text}</div>;
}

export function FavoritesPage() {
  const { games } = useCatalog();
  const { favorites, clearHistory } = usePrefs();
  const { t } = useI18n();
  useSeo(`${t('nav.favorites')} — MidoGameVerse`);
  void clearHistory;
  const list = games.filter((g) => favorites.includes(g.slug) && g.status === 'published');
  return (
    <div>
      <h1 className="text-3xl font-black">♥ {t('nav.favorites')}</h1>
      {list.length === 0 ? <Empty text={t('fav.empty')} /> : (
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">{list.map((g) => <GameCard key={g.slug} game={g} />)}</div>
      )}
    </div>
  );
}

export function HistoryPage() {
  const { games } = useCatalog();
  const { history, clearHistory } = usePrefs();
  const { t } = useI18n();
  useSeo(`${t('nav.history')} — MidoGameVerse`);
  const list = history.map((s) => games.find((g) => g.slug === s && g.status === 'published')).filter(Boolean) as NonNullable<ReturnType<typeof games.find>>[];
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black">🕘 {t('nav.history')}</h1>
        {list.length > 0 && <button onClick={clearHistory} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-red-400"><Trash2 size={16} />↺</button>}
      </div>
      {list.length === 0 ? <Empty text={t('hist.empty')} /> : (
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">{list.map((g) => <GameCard key={g.slug} game={g} />)}</div>
      )}
    </div>
  );
}

const LANGS: Lang[] = ['de', 'en', 'ar'];

export function SettingsPage() {
  const { t, lang } = useI18n();
  const { setLang, theme, setTheme, light, setLight } = usePrefs();
  const { settings } = useCatalog();
  const [saved, setSaved] = useState(false);
  useSeo(`${t('nav.settings')} — MidoGameVerse`);
  const done = () => { setSaved(true); setTimeout(() => setSaved(false), 1800); };
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-black">⚙️ {t('nav.settings')}</h1>
      <section className="mt-6 rounded-2xl border border-line bg-surface p-5 space-y-5">
        <div>
          <div className="mb-2 flex items-center gap-2 font-bold"><Globe size={18} className="text-accent" />{t('settings.language')}</div>
          <div className="flex gap-2">
            {LANGS.map((l) => (
              <button key={l} onClick={() => { setLang(l); done(); }} className={`rounded-xl px-4 py-2.5 font-bold ${lang === l ? 'bg-accent text-white' : 'bg-surface2 border border-line'}`}>{l === 'de' ? 'Deutsch' : l === 'en' ? 'English' : 'العربية'}</button>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">AR = RTL</p>
        </div>
        <div>
          <div className="mb-2 font-bold">{t('settings.theme')}</div>
          <div className="flex flex-wrap gap-2">
            {(settings?.themesAvailable ?? ['midnight', 'cyber', 'royal']).map((th) => (
              <button key={th} onClick={() => { setTheme(th); done(); }} className={`rounded-xl px-4 py-2.5 font-bold ${theme === th ? 'bg-accent text-white' : 'bg-surface2 border border-line'}`}>{t(`settings.theme.${th}`)}</button>
            ))}
            <button onClick={() => { setLight(!light); done(); }} className={`rounded-xl px-4 py-2.5 font-bold ${light ? 'bg-white text-black border' : 'bg-surface2 border border-line'}`}>{light ? '☀️ Light' : '🌙 Dark'}</button>
          </div>
        </div>
        <div>
          <div className="mb-1 font-bold">{t('settings.catalogUrl')}</div>
          <code className="block break-all rounded-lg bg-surface2 p-3 text-xs" dir="ltr">{settings?.catalogUrl}</code>
          <p className="mt-1 text-xs text-muted">Die Android-App lädt diese URL (im Admin/Settings änderbar).</p>
        </div>
        {saved && <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-sm font-semibold text-emerald-300">✓ {t('settings.saved')}</div>}
      </section>
      <p className="mt-4 text-center text-sm text-muted"><Link to="/admin" className="text-accent font-semibold">{t('nav.admin')} →</Link></p>
    </div>
  );
}

export function CategoriesPage() {
  const { categories, games } = useCatalog();
  const { t, loc } = useI18n();
  useSeo(`${t('categories.title')} — MidoGameVerse`);
  const published = games.filter((g) => g.status === 'published');
  return (
    <div>
      <h1 className="text-3xl font-black">{t('categories.title')}</h1>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
        {categories.map((c) => (
          <Link key={c.slug} to={`/category/${c.slug}`} className="rounded-2xl border border-line bg-surface p-5 card-hover">
            <div className="text-4xl">{c.icon}</div>
            <div className="mt-2 text-lg font-bold">{loc(c.name)}</div>
            <p className="text-sm text-muted">{loc(c.description)}</p>
            <p className="mt-2 text-xs font-bold text-accent">{published.filter((g) => g.category === c.slug).length} {t('games.count')}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const { games } = useCatalog();
  const { t } = useI18n();
  useSeo(`${t('search.title')} — MidoGameVerse`);
  const results = useMemo(() => searchGames(games.filter((g) => g.status === 'published'), q), [games, q]);
  return (
    <div>
      <h1 className="text-3xl font-black">🔍 {t('search.title')}</h1>
      <label className="mt-5 flex max-w-xl items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3">
        <Search size={18} className="text-muted" />
        <input autoFocus value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})} placeholder={t('games.searchPlaceholder')} className="w-full bg-transparent outline-none" />
      </label>
      {q.trim() && <p className="mt-3 text-sm text-muted">{results.length} {t('games.count')} — „{q}“</p>}
      {results.length === 0 ? <Empty text={t('games.noResults')} /> : (
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">{results.map((g) => <GameCard key={g.slug} game={g} />)}</div>
      )}
    </div>
  );
}

export function PrivacyPage() {
  const { lang } = useI18n();
  useSeo('Privacy — MidoGameVerse');
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-line bg-surface p-6 leading-relaxed space-y-3">
      <h1 className="text-2xl font-black">{lang === 'ar' ? 'سياسة الخصوصية' : lang === 'en' ? 'Privacy Policy' : 'Datenschutzerklärung'}</h1>
      <p className="text-muted">
        {lang === 'ar'
          ? 'تخزّن هذه المنصة التفضيلات المحلية (اللغة، المفضلة، السجل) فقط على جهازك (LocalStorage). تُحمّل الألعاب الخارجية من خوادم مزوّديها مباشرة في إطار iframe — قد يسجّل المزوّد طلبك وفق سياسته. لا نبيع بيانات ولا نتتبّعك لأغراض إعلانية عبر حسابات.'
          : lang === 'en'
            ? 'This platform stores local preferences (language, favorites, history) only on your device (localStorage). External games load directly from their providers’ servers in an iframe — the provider may log your request under its own policy. We do not sell data or track you via accounts.'
            : 'Diese Plattform speichert lokale Einstellungen (Sprache, Favoriten, Verlauf) ausschließlich auf deinem Gerät (LocalStorage). Externe Spiele werden direkt von den Servern ihrer Anbieter in einem iframe geladen — der Anbieter kann deine Anfrage nach seiner Policy protokollieren. Wir verkaufen keine Daten und tracken dich nicht über Konten.'}
      </p>
      <p className="text-muted">
        {lang === 'en' ? 'Advertising, if enabled by the operator, is loaded only from the configured provider. Contact: see Imprint.' : lang === 'ar' ? 'الإعلانات، إذا فعّلها المشغّل، تُحمّل فقط من المزوّد المُعدّ. التواصل: انظر بيانات النشر.' : 'Werbung wird — falls vom Betreiber aktiviert — nur vom konfigurierten Anbieter geladen. Kontakt: siehe Impressum.'}
      </p>
    </article>
  );
}

export function ImprintPage() {
  const { settings } = useCatalog();
  const { lang } = useI18n();
  useSeo('Imprint — MidoGameVerse');
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border border-line bg-surface p-6 leading-relaxed space-y-3">
      <h1 className="text-2xl font-black">{lang === 'ar' ? 'بيانات النشر' : lang === 'en' ? 'Imprint' : 'Impressum'}</h1>
      <p className="text-muted">{settings?.siteName || 'MidoGameVerse'}</p>
      <p className="text-muted">
        {lang === 'en' ? 'Operator details (name, address, contact email) must be added by the site operator before going live — see CONFIGURATION.md. External games remain the property of their respective publishers; listed sources/licences are shown on each game page.' : lang === 'ar' ? 'يجب على مشغّل الموقع إضافة بياناته (الاسم، العنوان، البريد) قبل الإطلاق — انظر CONFIGURATION.md. الألعاب الخارجية ملك لناشريها؛ المصادر والتراخيص موضّحة في صفحة كل لعبة.' : 'Betreiberangaben (Name, Adresse, Kontakt-E-Mail) müssen vor dem Livegang vom Seitenbetreiber eingetragen werden — siehe CONFIGURATION.md. Externe Spiele verbleiben Eigentum ihrer jeweiligen Publisher; Quellen/Lizenzen stehen auf jeder Spielseite.'}
      </p>
    </article>
  );
}
