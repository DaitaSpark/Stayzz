import { Lock } from 'lucide-react';
import type { Badge } from '@/data/types';
import { NamedIcon } from './icons';
import { cn } from '@/lib/cn';

/** A badge: icon disc, name, description. Locked badges are greyed with a lock icon + label. */
export function BadgeCard({ badge, earned, variant = 'tile' }: { badge: Badge; earned: boolean; variant?: 'tile' | 'row' }) {
  const disc = (
    <span className={cn('relative grid h-14 w-14 shrink-0 place-items-center rounded-full', earned ? 'bg-[radial-gradient(circle_at_35%_28%,#FFFFFF_0%,#E4E0FF_45%,#BDB4FF_100%)] text-brand-ink shadow-[inset_0_-3px_6px_rgba(58,45,214,0.25),inset_0_2px_0_#fff,0_8px_16px_-6px_rgba(91,75,255,0.55)]' : 'bg-[#ECEAF4] text-ink-3 shadow-sunken')}>
      <NamedIcon name={badge.icon} className="h-7 w-7" />
      {!earned && <Lock className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-surface p-0.5 text-ink-2" aria-hidden />}
    </span>
  );
  if (variant === 'row') {
    return (
      <div className="flex items-center gap-3 rounded-card bg-surface p-4 shadow-card">
        {disc}
        <div>
          <p className="font-semibold">{badge.name}</p>
          <p className="text-[13px] text-ink-2">{badge.description}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={cn('flex flex-col items-center gap-2 rounded-card bg-surface bg-surface-grad p-3 text-center shadow-card', !earned && 'opacity-80')}>
      {disc}
      <p className="text-[13px] font-semibold leading-tight">{badge.name}</p>
      <p className="text-[12px] leading-snug text-ink-2">{badge.description}</p>
      <span className="sr-only">{earned ? 'Earned' : 'Locked'}</span>
      {!earned && <span className="text-micro-up text-ink-2" aria-hidden>Locked</span>}
    </div>
  );
}
