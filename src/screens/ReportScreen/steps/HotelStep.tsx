import { useMemo, useState } from 'react';
import { BedDouble, Building2, ChevronRight } from 'lucide-react';
import { SearchInput } from '@/components/SearchInput';
import { useUserStore } from '@/store/userStore';
import * as repo from '@/data/repo';
import type { StepProps } from './types';
import { cn } from '@/lib/cn';

/** Step 1 — Which hotel? */
export function HotelStep({ draft, update, next }: StepProps) {
  const [q, setQ] = useState('');
  const recent = useUserStore((s) => s.recentHotelIds);
  const stay = useUserStore((s) => s.upcomingStay);
  const hotels = repo.listAllHotelsNow();
  const cityName = (id: string) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return hotels.filter((h) => h.name.toLowerCase().includes(t) || h.cityId.replace('-', ' ').includes(t) || h.neighborhood.toLowerCase().includes(t)).slice(0, 8);
  }, [q, hotels]);
  const pick = (hotelId: string, stayingNow = false) => {
    update({ hotelId, stayingNow, roomNumber: draft.hotelId === hotelId ? draft.roomNumber : undefined });
    next();
  };
  const row = (id: string, sub?: string, stayingNow = false) => {
    const h = repo.getHotelNow(id);
    if (!h) return null;
    return (
      <li key={id + sub}>
        <button type="button" onClick={() => pick(id, stayingNow)} className={cn('flex w-full items-center gap-3 rounded-card border bg-surface p-4 text-left shadow-card', draft.hotelId === id ? 'border-brand ring-2 ring-brand/25' : 'border-transparent')}>
          {stayingNow ? <BedDouble className="h-6 w-6 shrink-0 text-brand" aria-hidden /> : <Building2 className="h-6 w-6 shrink-0 text-ink-2" aria-hidden />}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{h.name}</span>
            <span className="block text-[13px] text-ink-2">{sub ?? `${h.neighborhood}, ${cityName(h.cityId)}`}</span>
          </span>
          <ChevronRight className="h-5 w-5 text-ink-3" aria-hidden />
        </button>
      </li>
    );
  };
  return (
    <div className="space-y-5">
      <SearchInput label="Search hotels" placeholder="Search hotel or city" value={q} onChange={setQ} />
      {q.trim() ? (
        <ul className="space-y-2">{results.length ? results.map((h) => row(h.id)) : <li className="text-ink-2">No hotels match “{q}”.</li>}</ul>
      ) : (
        <>
          {stay && (
            <section>
              <h3 className="mb-2 text-micro-up text-ink-2">Staying now?</h3>
              <ul>{row(stay.hotelId, 'I’m staying here now · publishes after checkout', true)}</ul>
            </section>
          )}
          {recent.length > 0 && (
            <section>
              <h3 className="mb-2 text-micro-up text-ink-2">Recent hotels</h3>
              <ul className="space-y-2">{recent.map((id) => row(id))}</ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
