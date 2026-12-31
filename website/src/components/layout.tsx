import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Flame, Gamepad2, Globe, Heart, History, Home, LayoutGrid, Moon, Search, Settings as SettingsIcon, Shield, Sun, Trophy } from 'lucide-react';
import { useCatalog } from '../catalog';
import { useI18n } from '../i18n';
import { usePrefs } from '../store';
import type { Lang } from '../types';
import AdSlot from './misc';

const LANGS: Lang[] = ['de', 'en', 'ar'];
const THEME_DOTS: Record<string, string> = { midnight: '#a855f7', cyber: '#22d3ee', royal: '#e879f9' };

function useNavItems() {
  const { t } = useI18n();
  return [
    { to: '/', label: t('nav.home'), Icon: Home, end: true },
    { to: '/games', label: t('nav.games'), Icon: Gamepad2 },
    { to: '/categories', label: t('nav.categories'), Icon: LayoutGrid },
    { to: '/favorites', label: t('nav.favorites'), Icon: Heart },
    { to: '/history', label: t('nav.history'), Icon: History },
    { to: '/settings', label: t('nav.settings'), Icon: SettingsIcon },
    { to: '/admin', label: t('nav.admin'), Icon: Shield },
  ];
}

function Logo() {
  const { settings } = useCatalog();
  return (
    <Link to="/" className="flex items-center gap-2.5 font-extrabold text-[17px] tracking-tight">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 text-white shadow-glow"><Gamepad2 size={20} /></span>
      <span className="gradient-text">{settings?.logoText || settings?.siteName || 'MidoGameVerse'}</span>
    </Link>
  );
}

function Controls({ vertical = false }: { vertical?: boolean }) {
  const { settings } = useCatalog();
  const { t, lang } = useI18n();
  const { setLang, theme, setTheme, light, setLight } = usePrefs();
  return (
    <div className={vertical ? 'space-y-3' : 'flex items-center gap-2'}>
      <div className="flex items-center gap-1">
        <Globe size={15} className="text-muted" />
        {LANGS.map((l) => (
          <button key={l} onClick={() => setLang(l)} className={`rounded-md px-2 py-1 text-[11px] font-bold ${lang === l ? 'bg-accent text-white' : 'text-muted hover:text-fg bg-surface2'}`}>{l.toUpperCase()}</button>
        ))}
      </div>
      <div className="flex items-center gap-1.5" title="Theme">
        {(settings?.themesAvailable ?? ['midnight', 'cyber', 'royal']).map((th) => (
          <button key={th} onClick={() => setTheme(th)} aria-label={t(`settings.theme.${th}`)}
            className={`h-5 w-5 rounded-full border-2 ${theme === th ? 'border-white scale-110' : 'border-transparent opacity-60 hover:opacity-100'}`}
            style={{ background: THEME_DOTS[th] ?? '#a855f7' }} />
        ))}
        <button onClick={() => setLight(!light)} className="rounded-md p-1.5 bg-surface2 hover:text-accent2" aria-label="light-mode">{light ? <Moon size={15} /> : <Sun size={15} />}</button>
      </div>
    </div>
  );
}

/** Desktop: feste Sidebar wie in der Vorlage. Mobil: Topbar + Bottom-Nav. */
export function Header() {
  const navItems = useNavItems();
  const { t } = useI18n();
  const { theme } = usePrefs();
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const submit = (e: React.FormEvent) => { e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`); };
  const sideCls = ({ isActive }: { isActive: boolean }) =>
    `side-link flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${isActive ? 'side-active' : 'text-muted hover:text-fg'}`;

  return (
    <>
      {/* Sidebar (Desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-e border-line bg-surface/90 backdrop-blur lg:flex">
        <div className="px-5 pt-5"><Logo /></div>
        <form onSubmit={submit} className="mx-4 mt-5 flex items-center gap-2 rounded-full border border-line bg-bg px-3.5 py-2.5 focus-within:border-accent">
          <Search size={15} className="text-muted shrink-0" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('games.searchPlaceholder')} className="w-full bg-transparent text-sm outline-none placeholder:text-muted/70" />
        </form>
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
          {navItems.slice(0, 2).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={sideCls}><n.Icon size={18} />{n.label}</NavLink>
          ))}
          <NavLink to="/games?sort=popular" className={sideCls}><Flame size={18} className="text-orange-400" />{t('home.trending')}</NavLink>
          {navItems.slice(2).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={sideCls}><n.Icon size={18} />{n.label}</NavLink>
          ))}
          <div className="pt-3 mt-3 border-t border-line">
            <NavLink to="/search" className={sideCls}><Search size={18} />{t('nav.search')}</NavLink>
          </div>
        </nav>
        <div className="border-t border-line p-4 space-y-3">
          <Controls vertical />
          <Link to="/settings" className="flex items-center gap-2.5 rounded-xl bg-surface2 p-2.5 hover:border hover:border-accent transition">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent2 font-black text-white text-sm">M</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold leading-tight">{t('nav.settings')}</span>
              <span className="block text-[11px] text-emerald-400 leading-tight">● {t('settings.theme')}: {t(`settings.theme.${theme}`)}</span>
            </span>
          </Link>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="sticky top-0 z-40 border-b border-line glass lg:hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <Logo />
          <div className="ml-auto flex items-center gap-2">
            <Link to="/search" className="rounded-full bg-surface2 p-2" aria-label={t('nav.search')}><Search size={18} /></Link>
            <Controls />
          </div>
        </div>
        <div className="px-4 pb-3"><AdSlot position="header" /></div>
      </header>

      {/* Mobile Bottom-Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line glass pb-[env(safe-area-inset-bottom)] lg:hidden" dir="ltr">
        <div className="grid grid-cols-5">
          {navItems.slice(0, 5).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold ${isActive ? 'text-accent' : 'text-muted'}`}>
              <n.Icon size={20} />{n.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}

export function Footer() {
  const { settings } = useCatalog();
  const { t, loc } = useI18n();
  return (
    <footer className="mt-16 border-t border-line bg-surface pb-24 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <AdSlot position="footer" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-bold"><Gamepad2 size={18} className="text-accent" />{settings?.siteName || 'MidoGameVerse'}</div>
            <p className="text-sm text-muted mt-1">{loc(settings?.footerText)}</p>
          </div>
          <nav className="flex gap-4 text-sm text-muted">
            <Link to="/privacy" className="hover:text-fg">{t('footer.privacy')}</Link>
            <Link to="/imprint" className="hover:text-fg">{t('footer.imprint')}</Link>
            <Link to="/settings" className="hover:text-fg">{t('nav.settings')}</Link>
            {settings?.social?.github && <a href={settings.social.github} target="_blank" rel="noreferrer" className="hover:text-fg">GitHub</a>}
          </nav>
        </div>
        <p className="mt-6 flex items-center gap-1.5 text-xs text-muted"><Trophy size={13} className="text-amber-400" /> {t('app.tagline')}</p>
      </div>
    </footer>
  );
}

export function useSeo(title: string, description?: string) {
  useEffect(() => {
    document.title = title;
    if (description) {
      let m = document.querySelector('meta[name="description"]');
      if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'description'); document.head.appendChild(m); }
      m.setAttribute('content', description);
    }
  }, [title, description]);
}
