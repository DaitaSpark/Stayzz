import type { ReactNode } from 'react';
import { Building, DoorOpen, MapPin } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { HeroHeader } from '@/components/HeroHeader';
import { ScoreRing } from '@/components/ScoreRing';
import { VerdictBar } from '@/components/VerdictBar';
import { plural, priceTierLabel } from '@/lib/format';

/** Hotel hero + score strip. */
export function HotelHero({ hotel: h, actions }: { hotel: HotelWithStats; actions?: ReactNode }) {
  const floors = h.layout.floors.max - h.layout.floors.min + 1;
  return (
    <>
      <HeroHeader colors={h.gradient} eyebrow={h.cityName} title={h.name}>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] opacity-95">
          <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden />{h.neighborhood}</span>
          <span aria-label={`Price tier ${h.priceTier} of 4`}>{priceTierLabel(h.priceTier)}</span>
          <span className="inline-flex items-center gap-1"><Building className="h-4 w-4" aria-hidden />{floors} floors</span>
          <span className="inline-flex items-center gap-1"><DoorOpen className="h-4 w-4" aria-hidden />{h.roomCount.toLocaleString()} rooms</span>
        </p>
        {actions}
      </HeroHeader>
      <div className="relative z-10 mx-4 -mt-4 flex items-center gap-4 rounded-card bg-surface p-4 shadow-card">
        <ScoreRing score={h.score} size="md" />
        <div className="min-w-0 flex-1">
          <p className="text-micro-up text-ink-2">Hotel Stayzz score</p>
          <VerdictBar counts={h.counts} className="mt-1.5" />
          <p className="mt-1.5 text-[12px] text-ink-2">
            Based on {plural(h.reportCount, 'rating')} from {plural(h.reportedRoomCount, 'room')}
          </p>
        </div>
      </div>
    </>
  );
}
