import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, ChevronLeft, Clock, MapPin, SearchX } from 'lucide-react';
import { SearchInput } from '@/components/SearchInput';
import { SegmentedControl } from '@/components/SegmentedControl';
import { HotelCard } from '@/components/HotelCard';
import { RoomCard } from '@/components/RoomCard';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { IconButton } from '@/components/IconButton';
import { useRepo } from '@/lib/useAsync';
import { useSearchStore } from '@/store/searchStore';
import * as repo from '@/data/repo';
import { plural } from '@/lib/format';

type Seg = 'cities' | 'hotels' | 'rooms';

/** S2 — Search: cities, hotels and room numbers. */
export default function SearchScreen() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [text, setText] = useState(params.get('q') ?? '');
  const q = params.get('q') ?? '';
  const recent = useSearchStore((s) => s.recent);
  const pushRecent = useSearchStore((s) => s.push);
  const res = useRepo(() => repo.search(q), [q]);
  const [seg, setSeg] = useState<Seg>('hotels');

  const counts = useMemo(() => ({ cities: res.data?.cities.length ?? 0, hotels: res.data?.hotels.length ?? 0, rooms: res.data?.rooms.length ?? 0 }), [res.data]);
  useEffect(() => {
    if (!res.data) return;
    const isNumber = /^\d{3,4}$/.test(q.trim());
    const first: Seg = isNumber && counts.rooms ? 'rooms' : counts.cities ? 'cities' : counts.hotels ? 'hotels' : 'rooms';
    setSeg(first);
  }, [res.data, q, counts.cities, counts.hotels, counts.rooms]);

  const commit = (v: string) => {
    setParams(v ? { q: v } : {}, { replace: true });
    if (v.trim().length >= 2) pushRecent(v);
  };
  const hotelName = (id: string) => repo.getHotelNow(id)?.name ?? '';

  return (
    <div>
      <div className="sticky top-0 z-30 flex items-center gap-1 border-b border-line bg-surface/95 px-2 py-2 backdrop-blur">
        <IconButton icon={<ChevronLeft className="h-6 w-6" aria-hidden />} label="Back" onClick={() => navigate(-1)} />
        <SearchInput
          className="flex-1"
          label="Search cities, hotels or room numbers"
          placeholder="City, hotel, or room number"
          autoFocus
          value={text}
          onChange={setText}
          onDebouncedChange={commit}
          enterKeyHint="search"
        />
      </div>
      <h1 className="sr-only">Search</h1>

      {!q.trim() ? (
        <div className="p-4">
          {recent.length > 0 && (
            <>
              <h2 className="mb-2 text-micro-up text-ink-2">Recent searches</h2>
              <div className="flex flex-wrap gap-2">
                {recent.map((r) => (
                  <button key={r} type="button" onClick={() => { setText(r); commit(r); }} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-[13px] font-semibold text-ink-2">
                    <Clock className="h-3.5 w-3.5" aria-hidden /> {r}
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="mt-6 text-[14px] text-ink-2">Tip: type a room number like <b>2214</b> to see it across every hotel.</p>
        </div>
      ) : res.loading || !res.data ? (
        <div className="space-y-3 p-4" role="status" aria-label="Searching">
          <Skeleton className="h-10" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : counts.cities + counts.hotels + counts.rooms === 0 ? (
        <EmptyState icon={SearchX} title={`No matches for “${q}”`} body="Try a city like Chicago, or a room number like 2214." />
      ) : (
        <div className="p-4">
          <SegmentedControl<Seg>
            label="Result type"
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'cities', label: `Cities (${counts.cities})` },
              { value: 'hotels', label: `Hotels (${counts.hotels})` },
              { value: 'rooms', label: `Rooms (${counts.rooms})` },
            ]}
          />
          <div className="mt-4 space-y-3" aria-live="polite">
            {seg === 'cities' &&
              (counts.cities ? res.data.cities.map((c) => (
                <Link key={c.id} to={`/city/${c.id}`} className="card flex items-center gap-3 p-4">
                  <MapPin className="h-5 w-5 text-brand" aria-hidden />
                  <span className="font-semibold">{c.name}, {c.state}</span>
                </Link>
              )) : <p className="text-ink-2">No cities match.</p>)}
            {seg === 'hotels' &&
              (counts.hotels ? res.data.hotels.map((h) => (
                <div key={h.id}>
                  <p className="mb-1 flex items-center gap-1 text-[12px] font-semibold text-ink-2"><Building2 className="h-3.5 w-3.5" aria-hidden />{h.cityName} · score {h.score ?? '—'} · {plural(h.reportCount, 'report')}</p>
                  <HotelCard hotel={h} />
                </div>
              )) : <p className="text-ink-2">No hotels match.</p>)}
            {seg === 'rooms' &&
              (counts.rooms ? res.data.rooms.map((r) => <RoomCard key={r.room.id} room={r} hotelName={hotelName(r.room.hotelId)} />) : <p className="text-ink-2">Type a 3–4 digit room number to find rooms.</p>)}
          </div>
        </div>
      )}
    </div>
  );
}
