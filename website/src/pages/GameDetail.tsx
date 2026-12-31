import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Heart, Monitor, Play, Share2, Smartphone, Star } from 'lucide-react';
import { useCatalog } from '../catalog';
import { useI18n } from '../i18n';
import { usePrefs } from '../store';
import GameCard from '../components/GameCard';
import { SectionTitle } from '../components/misc';
import { useSeo } from '../components/layout';
import { formatPlays } from '../utils';

export default function GameDetail() {
  const { slug } = useParams();
  const { games, categories } = useCatalog();
  const { t, loc } = useI18n();
  const { toggleFavorite, isFavorite } = usePrefs();
  const [copied, setCopied] = useState(false);
  const game = games.find((g) => g.slug === slug && g.status === 'published');
  useSeo(game ? `${game.title} — MidoGameVerse` : 'MidoGameVerse', game?.description.de);
  const related = useMemo(() => (game ? games.filter((g) => g.status === 'published' && g.category === game.category && g.slug !== game.slug).slice(0, 4) : []), [games, game]);
  if (!game) return <div className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">404 — {t('games.noResults')} <Link to="/games" className="text-accent font-bold">{t('nav.games')}</Link></div>;
  const cat = categories.find((c) => c.slug === game.category);
  const fav = isFavorite(game.slug);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: game.title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    } catch { /* abgebrochen */ }
  };
  return (
    <div>
      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl border border-line">
          <img src={game.thumbnail} alt={game.title} className="aspect-[16/10] w-full object-cover" />
          <Link to={`/play/${game.slug}`} className="absolute inset-0 flex items-center justify-center bg-black/35 hover:bg-black/45 transition">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-white shadow-glow"><Play size={32} fill="currentColor" /></span>
          </Link>
        </div>
        <div>
          <span className="rounded-full bg-surface2 px-3 py-1 text-xs font-bold">{cat?.icon} {cat ? loc(cat.name) : game.category}</span>
          <h1 className="mt-3 text-3xl font-black">{game.title}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm text-muted">
            <span className="flex items-center gap-1 text-amber-400"><Star size={14} fill="currentColor" />{game.rating.toFixed(1)}</span>
            <span>{formatPlays(game.plays)} {t('games.plays')}</span>
            <span className="flex items-center gap-1">{game.devices.includes('mobile') && <Smartphone size={14} />}{game.devices.includes('desktop') && <Monitor size={14} />}</span>
          </div>
          <p className="mt-4 text-muted leading-relaxed">{loc(game.description)}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to={`/play/${game.slug}`} className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-bold text-white shadow-glow hover:opacity-90"><Play size={18} fill="currentColor" />{t('game.playNow')}</Link>
            <button onClick={() => toggleFavorite(game.slug)} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 font-semibold ${fav ? 'border-pink-500 text-pink-500' : 'border-line bg-surface'}`}>
              <Heart size={18} fill={fav ? 'currentColor' : 'none'} />{fav ? t('fav.remove') : t('fav.add')}
            </button>
            <button onClick={share} className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 font-semibold">{copied ? <Check size={18} className="text-emerald-400" /> : <Share2 size={18} />}{copied ? '✓' : ''}</button>
          </div>
        </div>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-bold mb-3">{t('games.details')}</h2>
          <dl className="space-y-2 text-sm">
            {([[t('game.developer'), game.developer], [t('game.source'), game.source], [t('game.license'), game.license], [t('game.category'), cat ? loc(cat.name) : game.category]] as const).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line/60 pb-2"><dt className="text-muted">{k}</dt><dd className="font-medium text-end">{v}</dd></div>
            ))}
            <div className="flex justify-between gap-4"><dt className="text-muted">{t('game.tags')}</dt><dd className="flex flex-wrap gap-1 justify-end">{game.tags.map((tg) => <span key={tg} className="rounded-full bg-surface2 px-2 py-0.5 text-xs">{tg}</span>)}</dd></div>
          </dl>
        </section>
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-bold mb-2">{game.title}</h2>
          <p className="text-sm text-muted leading-relaxed">{loc(game.description)}</p>
          <p className="mt-3 text-xs text-muted break-all" dir="ltr">{game.playUrl}</p>
        </section>
      </div>
      {related.length > 0 && (
        <section className="mt-10">
          <SectionTitle>{cat ? loc(cat.name) : game.category}</SectionTitle>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{related.map((g) => <GameCard key={g.slug} game={g} />)}</div>
        </section>
      )}
    </div>
  );
}
