import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DoorOpen, MapPinOff, SlidersHorizontal } from 'lucide-react';
import type { HotelWithStats, Verdict } from '@/data/types';
import { SearchInput } from '@/components/SearchInput';
import { Select } from '@/components/Select';
import { ChipGroup } from '@/components/ChipGroup';
import { RoomCard } from '@/components/RoomCard';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { Button } from '@/components/Button';
import { VERDICT } from '@/components/verdict';
import { useRepo } from '@/lib/useAsync';
import { useUserStore } from '@/store/userStore';
import * as repo from '@/data/repo';
import { RoomFiltersSheet } from './RoomFiltersSheet';
import { countFilters, type ExtraFilters } from './roomFilters';
import { plural } from '@/lib/format';

const SORTS: Array<{ value: repo.RoomSort; label: string }> = [
  { value: 'for_you', label: 'Best for you' },
  { value: 'highest', label: 'Highest score' },
  { value: 'lowest', label: 'Lowest score' },
  { value: 'most_reports', label: 'Most reports' },
  { value: 'recent', label: 'Recently reported' },
];
const PAGE = 25;

/** Hotel → Rooms: find, sort and filter reported rooms; "Be the first" for unknown numbers. */
export function RoomsTab({ hotel }: { hotel: HotelWithStats }) {
  const priorities = useUserStore((s) => s.priorities);
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<repo.RoomSort>('for_you');
  const [verdicts, setVerdicts] = useState<Verdict[]>([]);
  const [extra, setExtra] = useState<ExtraFilters>({});
  const [sheet, setSheet] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const filters = { verdicts, ...extra };
  const rooms = useRepo(() => repo.listRooms(hotel.id, { sort, filters, query, priorities }), [hotel.id, sort, filters, query, priorities]);
  const L = hotel.layout;
  const q = query.trim();
  const isNumber = /^\d{3,4}$/.test(q);
  const exact = isNumber ? repo.findRoomNow(hotel.id, q) : undefined;
  const nExtra = countFilters(extra);

  return (
    <div className="px-4 pb-8 pt-4">
      <SearchInput
        label="Find a room number"
        placeholder="Find a room number"
        inputMode="numeric"
        value={text}
        onChange={(v) => setText(v.replace(/\D/g, '').slice(0, 4))}
        onDebouncedChange={(v) => { setQuery(v.replace(/\D/g, '').slice(0, 4)); setLimit(PAGE); }}
      />
      <div className="mt-3 flex items-center gap-2">
        <Select label="Sort" value={sort} onChange={setSort} options={SORTS} className="flex-1" />
        <Button variant="secondary" size="sm" icon={<SlidersHorizontal className="h-4 w-4" aria-hidden />} onClick={() => setSheet(true)} aria-label={`Filters${nExtra ? `, ${nExtra} active` : ''}`}>
          Filters{nExtra ? ` (${nExtra})` : ''}
        </Button>
      </div>
      <ChipGroup<Verdict>
        label="Verdict"
        className="mt-3"
        value={verdicts}
        onChange={(v) => { setVerdicts(v); setLimit(PAGE); }}
        options={(['good', 'bad', 'ugly'] as const).map((v) => {
          const Icon = VERDICT[v].icon;
          return { value: v, label: VERDICT[v].label, icon: <Icon className={`h-3.5 w-3.5 ${VERDICT[v].text}`} aria-hidden /> };
        })}
      />

      <div className="mt-4 space-y-3" aria-live="polite">
        {rooms.loading || !rooms.data ? (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32 rounded-card" />)
        ) : isNumber && !exact ? (
          <EmptyState
            icon={MapPinOff}
            title={`Room ${q} isn’t on the map`}
            body={`${hotel.name} has floors ${L.floors.min}–${L.floors.max} with rooms 01–${String(L.roomsPerFloor).padStart(2, '0')} on each.`}
          />
        ) : isNumber && exact && exact.reportCount === 0 ? (
          <EmptyState
            icon={DoorOpen}
            title={`No reports for Room ${exact.room.number} yet — be the first`}
            body="First report for a room earns a +50 pts bonus."
            action={
              <Link to={`/report?hotelId=${hotel.id}&room=${exact.room.number}`} className="inline-flex h-11 items-center rounded-btn bg-brand bg-brand-grad shadow-raised transition active:translate-y-px active:shadow-pressed px-4 font-semibold text-white">
                Report Room {exact.room.number}
              </Link>
            }
          />
        ) : rooms.data.length === 0 ? (
          <EmptyState icon={DoorOpen} title="No rooms match" body="Try removing a filter." />
        ) : (
          <>
            <p className="text-[13px] text-ink-2">{plural(rooms.data.length, 'reported room')}</p>
            {rooms.data.slice(0, limit).map((r) => <RoomCard key={r.room.id} room={r} />)}
            {rooms.data.length > limit && (
              <Button variant="secondary" block onClick={() => setLimit(limit + PAGE)}>
                Show more rooms
              </Button>
            )}
          </>
        )}
      </div>
      <RoomFiltersSheet open={sheet} onClose={() => setSheet(false)} hotel={hotel} value={extra} onChange={(v) => { setExtra(v); setLimit(PAGE); }} />
    </div>
  );
}
