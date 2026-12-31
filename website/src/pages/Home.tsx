import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Crown, Medal, Play, Star, Trophy } from 'lucide-react';
import { useCatalog } from '../catalog';
import { useI18n } from '../i18n';
import { usePrefs } from '../store';
import GameCard from '../components/GameCard';
import AdSlot, { SectionTitle } from '../components/misc';
import { useSeo } from '../components/layout';
import { formatPlays, sortGames } from '../utils';
import type { Game } from '../types';

/** Hero wie in der Vorlage: 3 große Featured-Karten mit Play-Now-Pill, per Pfeile/Auto rotierend. */
function Hero() {
  const { homepage, games } = useCatalog();
  const { t } = useI18n();
  const featured = useMemo(() => games.filter((g) => g.status === 'published' && g.featured), [games]);
  const [start, setStart] = useState(0);
  useEffect(() => {
    if (featured.length < 2) return;
    const id = setInterval(() => setStart((s) => (s + 1) % featured.length), 6000);
    return () => clearInterval(id);
  }, [featured.length]);
  if (!homepage?.hero.enabled || featured.length === 0) return null;
  const visible: Game[] = [0, 1, 2].map((i) => featured[(start + i) % featured.length]!).filter((g, i, a) => a.indexOf(g) === i);
  const step = (d: number) => setStart((s) => (s + d + featured.length) % featured.length);
  return (
    <section>
      <div className="grid gap-4 md:grid-cols-3">
        {visible.map((g) => (
          <LinkFade key={g.slug} game={g} t={t} />
        ))}
      </div>
      {featured.length > 3 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          <button onClick={() => step(-1)} className="rounded-full border border-line bg-surface p-2 hover:border-accent" aria-label="prev"><ChevronLeft size={16} /></button>
          <div className="flex gap-1.5">
            {featured.map((f, i) => (
              <button key={f.slug} onClick={() => setStart(i)} aria-label={f.title} className={`h-2 rounded-full transition-all ${i === start ? 'w-6 bg-accent' : 'w-2 bg-muted/40'}`} />
            ))}
          </div>
          <button onClick={() => step(1)} className="rounded-full border border-line bg-surface p-2 hover:border-accent" aria-label="next"><ChevronRight size={16} /></button>
        </div>
      )}
    </section>
  );
}

function LinkFade({ game, t }: { game: Game; t: (k: string) => string }) {
  return (
    <Link to={`/game/${game.slug}`} className="group relative block h-52 overflow-hidden rounded-[22px] border border-line card-glow fade-up md:h-60">
      <img src={game.thumbnail} alt={game.title} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
      <span className="absolute top-3 start-3 rounded-full bg-black/50 backdrop-blur px-2.5 py-1 text-[11px] font-bold text-cyan-300">★ {game.rating.toFixed(1)}</span>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
        <div className="min-w-0">
          <div className="text-xl font-black text-white drop-shadow truncate">{game.title}</div>
          <div className="text-xs font-bold text-cyan-300">{formatPlays(game.plays)} {t('home.players')}</div>
        </div>
        <span className="play-btn shrink-0 inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-black transition group-hover:scale-105">
          <Play size={15} fill="currentColor" />{t('game.playNow')}
        </span>
      </div>
    </Link>
  );
}

/** Leaderboard-Bänder der Top-3 nach Bewertung (echte Katalogdaten, Rang 1/2/3). */
function Leaderboard({ limit }: { limit: number }) {
  const { games } = useCatalog();
  const { t } = useI18n();
  const top = useMemo(() => sortGames(games.filter((g) => g.status === 'published'), 'toprated').slice(0, Math.max(1, Math.min(3, limit))), [games, limit]);
  const styles = [
    { bg: 'from-violet-600/35 to-fuchsia-600/10', ring: 'border-violet-400/50', chip: 'bg-violet-500', Icon: Crown },
    { bg: 'from-amber-500/30 to-orange-600/10', ring: 'border-amber-400/50', chip: 'bg-amber-500', Icon: Trophy },
    { bg: 'from-rose-500/30 to-red-600/10', ring: 'border-rose-400/50', chip: 'bg-rose-500', Icon: Medal },
  ];
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="inline-block pb-1 text-xl font-extrabold md:text-2xl tab-underline">{t('home.leaderboard')}</h2>
          <p className="mt-1 text-xs text-muted">{t('home.top')} · ★ / {t('games.plays')}</p>
        </div>
        <Link to="/games" className="text-sm font-bold text-accent hover:underline">{t('nav.games')} →</Link>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {top.map((g, i) => {
          const st = styles[i]!;
          return (
            <div key={g.slug} className={`relative overflow-hidden rounded-[20px] border ${st.ring} bg-gradient-to-br ${st.bg} bg-surface p-4 fade-up`}>
              <div className="flex items-center gap-3">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${st.chip} text-white shadow-glow`}><st.Icon size={26} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black">#{i + 1}</span>
                    <Link to={`/game/${g.slug}`} className="truncate font-extrabold hover:text-accent2">{g.title}</Link>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold text-muted">
                    <span className="flex items-center gap-1 text-amber-400"><Star size={12} fill="currentColor" />{g.rating.toFixed(1)}</span>
                    <span>{formatPlays(g.plays)} {t('games.plays')}</span>
                    <span className="rounded-full bg-black/30 px-2 py-0.5">{g.category}</span>
                  </div>
                </div>
                <Link to={`/play/${g.slug}`} className="play-btn shrink-0 inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-black"><Play size={14} fill="currentColor" />{t('games.play')}</Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Home() {
  const { homepage, games, categories, settings } = useCatalog();
  const { t, loc } = useI18n();
  const { history } = usePrefs();
  useSeo(settings?.seo.title || 'MidoGameVerse', settings?.seo.description);
  const published = useMemo(() => games.filter((g) => g.status === 'published'), [games]);

  const renderSection = (id: string, limit: number) => {
    if (id === 'leaderboard') return <Leaderboard key={id} limit={limit} />;
    if (id === 'quickgames') {
      const list = sortGames(published, 'popular').slice(0, limit);
      if (!list.length) return null;
      return (
        <section key={id}>
          <SectionTitle action={<Link to="/games" className="rounded-lg bg-accent px-3 py-1.5 text-xs font-black text-white hover:opacity-90">{t('nav.games')} →</Link>}>
            <span className="tab-underline pb-1 inline-block">{t('home.quickgames')}</span>
          </SectionTitle>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {list.map((g) => <GameCard key={g.slug} game={g} variant="quick" />)}
          </div>
        </section>
      );
    }
    let list: Game[] = [];
    switch (id) {
      case 'featured': list = published.filter((g) => g.featured); break;
      case 'trending': list = published.filter((g) => g.trending); break;
      case 'popular': list = sortGames(published, 'popular'); break;
      case 'new': list = sortGames(published, 'new'); break;
      case 'toprated': list = sortGames(published, 'toprated'); break;
      case 'recommended': list = sortGames(published.filter((g) => g.rating >= 4.4), 'toprated'); break;
      case 'recent': list = history.map((s) => published.find((g) => g.slug === s)).filter(Boolean) as Game[]; break;
      case 'categories': return (
        <section key={id}>
          <SectionTitle>{t('home.categories')}</SectionTitle>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {categories.slice(0, limit).map((c) => (
              <Link key={c.slug} to={`/category/${c.slug}`} className="rounded-[18px] border border-line bg-surface p-4 card-hover">
                <div className="text-3xl">{c.icon}</div>
                <div className="mt-2 font-bold">{loc(c.name)}</div>
                <div className="text-xs text-muted">{published.filter((g) => g.category === c.slug).length} {t('games.count')}</div>
              </Link>
            ))}
          </div>
        </section>
      );
      default: return null;
    }
    if (list.length === 0) return null;
    return (
      <section key={id}>
        <SectionTitle action={<Link to="/games" className="text-sm text-accent font-semibold hover:underline">{t('nav.games')} →</Link>}>{t(`home.${id}`)}</SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
          {list.slice(0, limit).map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      </section>
    );
  };

  const sections = [...(homepage?.sections ?? [])].filter((s) => s.enabled).sort((a, b) => a.order - b.order);
  return (
    <div className="space-y-10">
      <Hero />
      <AdSlot position="infeed" />
      {sections.map((s) => renderSection(s.id, s.limit))}
    </div>
  );
}
