import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play, Star } from 'lucide-react';
import type { Game } from '../types';
import { formatPlays } from '../utils';
import { usePrefs } from '../store';
import { useCatalog } from '../catalog';
import { useI18n } from '../i18n';

export default function GameCard({ game, variant = 'standard' }: { game: Game; variant?: 'standard' | 'quick' }) {
  const { categories } = useCatalog();
  const { toggleFavorite, isFavorite } = usePrefs();
  const { t } = useI18n();
  const [broken, setBroken] = useState(false);
  const fav = isFavorite(game.slug);
  const cat = categories.find((c) => c.slug === game.category);
  const thumb = broken
    ? <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-600 via-fuchsia-600 to-cyan-500 text-6xl">{cat?.icon ?? '🎮'}</div>
    : <img src={game.thumbnail} alt={game.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-110 transition duration-500" onError={() => setBroken(true)} />;

  const favBtn = (
    <button onClick={(e) => { e.preventDefault(); toggleFavorite(game.slug); }} aria-label="favorite"
      className={`absolute top-2 end-2 z-10 rounded-full p-2 backdrop-blur transition ${fav ? 'bg-pink-500 text-white' : 'bg-black/45 text-white/85 hover:text-pink-400'}`}>
      <Heart size={16} fill={fav ? 'currentColor' : 'none'} />
    </button>
  );

  if (variant === 'quick') {
    return (
      <Link to={`/game/${game.slug}`} className="group relative block overflow-hidden rounded-[18px] border border-line card-hover fade-up" style={{ aspectRatio: '3/4' }}>
        <div className="absolute inset-0">{thumb}</div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
        {favBtn}
        {game.featured && <span className="absolute top-2 start-2 z-10 rounded-full bg-accent px-2 py-0.5 text-[11px] font-black text-white shadow-glow">★</span>}
        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="font-extrabold leading-tight text-white drop-shadow">{game.title}</div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-cyan-300">
            <Star size={11} fill="currentColor" />{game.rating.toFixed(1)}<span className="text-white/60">·</span>{formatPlays(game.plays)} {t('home.players')}
          </div>
          <span className="play-btn mt-2 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-black"><Play size={12} fill="currentColor" />{t('game.playNow')}</span>
        </div>
      </Link>
    );
  }

  return (
    <article className="fade-up group overflow-hidden rounded-[18px] border border-line bg-surface card-hover">
      <Link to={`/game/${game.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-surface2">
        {thumb}
        <span className="absolute inset-0 flex items-end justify-start p-3 opacity-0 group-hover:opacity-100 transition bg-gradient-to-t from-black/70 via-transparent to-transparent">
          <span className="play-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-black"><Play size={15} fill="currentColor" />{t('game.playNow')}</span>
        </span>
        {game.featured && <span className="absolute top-2 start-2 rounded-full bg-accent px-2 py-0.5 text-[11px] font-black text-white shadow-glow">★</span>}
      </Link>
      <div className="relative p-3">
        {favBtn}
        <Link to={`/game/${game.slug}`} className="font-bold leading-tight hover:text-accent pe-8 block truncate">{game.title}</Link>
        <div className="mt-1 flex items-center justify-between text-xs text-muted">
          <span>{cat?.icon} {game.category}</span>
          <span className="flex items-center gap-1"><Star size={12} className="text-amber-400" fill="currentColor" />{game.rating.toFixed(1)} · {formatPlays(game.plays)}</span>
        </div>
      </div>
    </article>
  );
}
