import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Loader2, Maximize, RotateCcw } from 'lucide-react';
import { useCatalog } from '../catalog';
import { useI18n } from '../i18n';
import { usePrefs } from '../store';
import { useSeo } from '../components/layout';
import PlayerError from './PlayerError';

export default function Player() {
  const { slug } = useParams();
  const { games } = useCatalog();
  const { t } = useI18n();
  const { pushHistory } = usePrefs();
  const game = games.find((g) => g.slug === slug);
  const [loaded, setLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  useSeo(game ? `${game.title} — ${t('games.play')}` : 'MidoGameVerse');

  useEffect(() => { if (game) pushHistory(game.slug); }, [game, pushHistory]);
  useEffect(() => {
    setLoaded(false); setTimedOut(false);
    const id = setTimeout(() => setTimedOut(true), 9000);
    return () => clearTimeout(id);
  }, [slug, reloadKey]);

  const fullscreen = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => { /* nicht unterstützt */ });
  }, []);

  if (!game) return <div className="p-10 text-center text-muted">404</div>;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Link to={`/game/${game.slug}`} className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold"><ArrowLeft size={16} />{t('player.back')}</Link>
        <h1 className="font-extrabold text-lg mr-auto">{game.title}</h1>
        <button onClick={() => setReloadKey(reloadKey + 1)} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold"><RotateCcw size={16} />{t('player.restart')}</button>
        <a href={game.playUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold"><ExternalLink size={16} />{t('player.openExternal')}</a>
        <button onClick={fullscreen} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-bold text-white"><Maximize size={16} />{t('player.fullscreen')}</button>
      </div>
      <div ref={wrapRef} className="relative overflow-hidden rounded-2xl border border-line bg-black" style={{ aspectRatio: '16/10', maxHeight: '78dvh' }} dir="ltr">
        {!loaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 text-white bg-black/70">
            <Loader2 className="animate-spin" size={36} />
            <span>{t('player.loading')}</span>
          </div>
        )}
        <iframe
          key={`${game.slug}-${reloadKey}`}
          src={game.playUrl}
          title={game.title}
          className="h-full w-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-modals"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope"
          allowFullScreen
          onLoad={() => setLoaded(true)}
        />
      </div>
      <p className="mt-2 text-xs text-muted portrait:block landscape:hidden">📱 Tipp: Gerät quer drehen (Landscape) für beste Darstellung — Vollbild-Button oben.</p>
      {timedOut && !loaded && <PlayerError playUrl={game.playUrl} />}
      {timedOut && loaded && game.embedType === 'external' && (
        <p className="mt-3 text-xs text-muted">{t('player.error')} <a className="text-accent font-semibold" href={game.playUrl} target="_blank" rel="noreferrer">{t('player.openExternal')}</a></p>
      )}
    </div>
  );
}
