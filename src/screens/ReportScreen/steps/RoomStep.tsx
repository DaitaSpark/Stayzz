import { useState } from 'react';
import { CheckCircle2, Map, Sparkles, TriangleAlert } from 'lucide-react';
import type { TripType } from '@/data/types';
import { MonthPicker } from '@/components/MonthPicker';
import { ChipGroup } from '@/components/ChipGroup';
import { VerdictBadge } from '@/components/VerdictBadge';
import { RoomPickerSheet } from './RoomPickerSheet';
import * as repo from '@/data/repo';
import { monthKey, monthKeyOffset } from '@/lib/dates';
import { plural } from '@/lib/format';
import type { StepProps } from './types';
import { validateRoom } from './validation';

const TRIPS: Array<{ value: TripType; label: string }> = [
  { value: 'business', label: 'Business' },
  { value: 'leisure', label: 'Leisure' },
  { value: 'family', label: 'Family' },
  { value: 'couple', label: 'Couple' },
  { value: 'solo', label: 'Solo' },
];

/** Step 2 — Which room? Number (or pick from map), stay month, trip type. */
export function RoomStep({ draft, update }: StepProps) {
  const [picking, setPicking] = useState(false);
  const now = new Date();
  const max = monthKey(now);
  const min = monthKeyOffset(now, 36);
  const v = validateRoom(draft.hotelId, draft.roomNumber);
  const existing = v.ok && draft.hotelId && draft.roomNumber ? repo.findRoomNow(draft.hotelId, draft.roomNumber) : undefined;
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="room-no" className="mb-2 block text-[13px] font-semibold text-ink-2">Room number</label>
        <input
          id="room-no"
          inputMode="numeric"
          autoComplete="off"
          pattern="[0-9]*"
          maxLength={5}
          placeholder="e.g. 2214"
          value={draft.roomNumber ?? ''}
          onChange={(e) => update({ roomNumber: e.target.value.replace(/\D/g, '').slice(0, 5) })}
          aria-describedby="room-help"
          aria-invalid={!!draft.roomNumber && !v.ok}
          className="tnum h-16 w-full rounded-btn border-2 border-line bg-surface px-4 text-center font-display text-[32px] font-bold tracking-widest outline-none focus:border-brand focus:ring-2 focus:ring-brand/25"
        />
        <div id="room-help" className="mt-2 min-h-[44px]" aria-live="polite">
          {draft.roomNumber && !v.ok && v.message && (
            <p className="flex items-center gap-1.5 text-[14px] font-semibold text-ugly-ink"><TriangleAlert className="h-4 w-4" aria-hidden />{v.message}</p>
          )}
          {existing && existing.reportCount > 0 && (
            <p className="flex flex-wrap items-center gap-2 text-[14px]"><CheckCircle2 className="h-4 w-4 text-good-ink" aria-hidden />Room {existing.room.number} · {plural(existing.reportCount, 'rating')} <VerdictBadge verdict={existing.verdict} size="sm" /></p>
          )}
          {existing && existing.reportCount === 0 && (
            <p className="flex items-center gap-1.5 text-[14px] font-semibold text-brand-ink"><Sparkles className="h-4 w-4" aria-hidden />New room! You’ll be the first (+50 pts).</p>
          )}
        </div>
        <button type="button" onClick={() => setPicking(true)} className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brand">
          <Map className="h-4 w-4" aria-hidden /> Pick from floor map
        </button>
      </div>
      <MonthPicker value={draft.stayMonth ?? max} onChange={(m) => update({ stayMonth: m })} min={min} max={max} label="When did you stay?" />
      <div>
        <h3 className="mb-2 text-[13px] font-semibold text-ink-2">Trip type (optional)</h3>
        <ChipGroup<TripType> label="Trip type" single value={draft.tripType ? [draft.tripType] : []} onChange={(t) => update({ tripType: t[0] })} options={TRIPS} />
      </div>
      <label className="flex items-start gap-3 rounded-card bg-surface p-4 shadow-card">
        <input type="checkbox" className="mt-1 h-5 w-5 accent-brand" checked={draft.stayingNow} onChange={(e) => update({ stayingNow: e.target.checked })} />
        <span>
          <span className="block font-semibold">I’m staying here right now</span>
          <span className="block text-[13px] text-ink-2">Your rating waits and goes live after checkout. We never show who’s in a room.</span>
        </span>
      </label>
      {draft.hotelId && <RoomPickerSheet open={picking} onClose={() => setPicking(false)} hotelId={draft.hotelId} onPick={(n) => { update({ roomNumber: n }); setPicking(false); }} />}
    </div>
  );
}
