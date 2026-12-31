import { AlertTriangle, ExternalLink } from 'lucide-react';
import { useI18n } from '../i18n';

export default function PlayerError({ playUrl }: { playUrl: string }) {
  const { t } = useI18n();
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
      <span className="flex items-center gap-2"><AlertTriangle size={18} className="text-amber-400" />{t('player.error')}</span>
      <a href={playUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 font-bold text-black"><ExternalLink size={16} />{t('player.openExternal')}</a>
    </div>
  );
}
