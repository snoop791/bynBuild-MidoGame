import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { useCatalog } from '../catalog';
import { useI18n } from '../i18n';
import GameCard from '../components/GameCard';
import { useSeo } from '../components/layout';
import { searchGames, sortGames } from '../utils';
import type { Game } from '../types';

export default function Games({ presetCategory }: { presetCategory?: string }) {
  const { games, categories } = useCatalog();
  const { slug } = useParams();
  const { t, loc } = useI18n();
  const initialCat = presetCategory || slug || 'all';
  const [cat, setCat] = useState(initialCat);
  const [searchParams] = useSearchParams();
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [q, setQ] = useState('');
  const [visible, setVisible] = useState(24);
  useSeo(`${t('nav.games')} — MidoGameVerse`);

  const list = useMemo(() => {
    let arr = games.filter((g) => g.status === 'published');
    if (cat !== 'all') arr = arr.filter((g) => g.category === cat);
    arr = searchGames(arr, q);
    return sortGames(arr, sort);
  }, [games, cat, q, sort]);

  const activeCat = categories.find((c) => c.slug === cat);
  return (
    <div>
      <h1 className="text-3xl font-black">{activeCat ? `${activeCat.icon} ${loc(activeCat.name)}` : t('games.all')}</h1>
      {activeCat && <p className="mt-1 text-muted">{loc(activeCat.description)}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button onClick={() => setCat('all')} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${cat === 'all' ? 'bg-accent text-white' : 'bg-surface border border-line'}`}>{t('games.all')}</button>
        {categories.map((c) => (
          <button key={c.slug} onClick={() => setCat(c.slug)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${cat === c.slug ? 'bg-accent text-white' : 'bg-surface border border-line'}`}>
            {c.icon} {loc(c.name)}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <label className="flex flex-1 min-w-52 items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
          <Search size={16} className="text-muted" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setVisible(24); }} placeholder={t('games.searchPlaceholder')} className="w-full bg-transparent text-sm outline-none" />
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-line bg-surface px-3 py-2 text-sm">
          <option value="popular">{t('home.popular')}</option>
          <option value="toprated">{t('home.toprated')}</option>
          <option value="new">{t('home.new')}</option>
          <option value="az">A–Z</option>
        </select>
      </div>
      <p className="mt-3 text-sm text-muted">{list.length} {t('games.count')}</p>
      {list.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-10 text-center text-muted">{t('games.noResults')}<br /><Link to="/games" className="text-accent font-semibold">↺</Link></div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            {list.slice(0, visible).map((g: Game) => <GameCard key={g.slug} game={g} />)}
          </div>
          {visible < list.length && (
            <div className="mt-8 text-center">
              <button onClick={() => setVisible(visible + 24)} className="inline-flex items-center gap-2 rounded-xl bg-surface border border-line px-5 py-2.5 font-semibold hover:border-accent">
                <ChevronDown size={16} /> +24
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
