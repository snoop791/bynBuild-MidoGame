import type { ReactNode } from 'react';
import { useCatalog } from '../catalog';

export default function AdSlot({ position }: { position: string }) {
  const { settings } = useCatalog();
  if (!settings?.ads?.enabled) return null;
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const slot = settings.ads.slots.find((s) => s.position === position && s.enabled && s.code.trim() &&
    s.devices.includes(isMobile ? 'mobile' : 'desktop'));
  if (!slot) return null;
  // Admin-konfigurierte Werbecode-Einbindung. Nur für vertrauenswürdige Admins (siehe SECURITY.md).
  return (
    <div className="my-4 overflow-hidden rounded-xl border border-line bg-surface2 p-2 text-center" aria-label="advertisement">
      <div dangerouslySetInnerHTML={{ __html: slot.code }} />
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <h2 className="text-xl md:text-2xl font-extrabold"><span className="mr-2 inline-block h-5 w-1.5 rounded bg-accent align-middle" />{children}</h2>
      {action}
    </div>
  );
}
