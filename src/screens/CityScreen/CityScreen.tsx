import { lazy, Suspense, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Hotel as HotelIcon, List, Map as MapIcon } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { HeroHeader } from '@/components/HeroHeader';
import { HotelCard } from '@/components/HotelCard';
import { Select } from '@/components/Select';
import { ChipGroup } from '@/components/ChipGroup';
import { SegmentedControl } from '@/components/SegmentedControl';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { Button } from '@/components/Button';
import { useRepo } from '@/lib/useAsync';
import * as repo from '@/data/repo';
import { plural, priceTierLabel } from '@/lib/format';
import NotFoundScreen from '@/screens/NotFoundScreen/NotFoundScreen';

const CityMap = lazy(() => import('./CityMap'));

const SORTS: Array<{ value: repo.HotelSort; label: string }> = [
  { value: 'best', label: 'Best rated' },
  { value: 'most_reports', label: 'Most reports' },
  { value: 'most_improved', label: 'Most improved' },
  { value: 'az', label: 'A–Z' },
];

/** S3 — City: hotel list (or map) with sort & filters. */
export default function CityScreen() {
  const { cityId = '' } = useParams();
  const [sort, setSort] = useState<repo.HotelSort>('best');
  const [tiers, setTiers] = useState<string[]>([]);
  const [hoods, setHoods] = useState<string[]>([]);
  const [tenGood, setTenGood] = useState<string[]>([]);
  const [view, setView] = useState<'list' | 'map'>('list');
  const city = useRepo(() => repo.listCities().then((cs) => cs.find((c) => c.id === cityId) ?? null), [cityId]);
  const all = useRepo(() => repo.listHotels(cityId), [cityId]);
  const filters = { priceTiers: tiers.map(Number), neighborhoods: hoods, tenGoodRooms: tenGood.length > 0 };
  const hotels = useRepo(() => repo.listHotels(cityId, { sort, filters }), [cityId, sort, filters]);
  const neighborhoods = useMemo(() => [...new Set((all.data ?? []).map((h) => h.neighborhood))], [all.data]);

  if (city.data === null) return <NotFoundScreen />;
  const c = city.data;
  const activeFilters = tiers.length + hoods.length + tenGood.length;

  return (
    <>
      <TopBar title={c?.name ?? 'City'} transparent />
      {c ? (
        <HeroHeader colors={c.gradient} eyebrow={c.state} title={c.name}>
          <p className="mt-1 text-[15px] opacity-95">{plural(c.hotelCount, 'hotel')} · {plural(c.reportCount, 'report')}</p>
        </HeroHeader>
      ) : (
        <Skeleton className="h-48 rounded-none" />
      )}

      <div className="sticky top-14 z-20 space-y-2 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <Select label="Sort" value={sort} onChange={setSort} options={SORTS} className="flex-1" />
          <SegmentedControl<'list' | 'map'>
            label="View"
            size="sm"
            className="w-[120px]"
            value={view}
            onChange={setView}
            options={[
              { value: 'list', label: <List className="h-4 w-4" aria-hidden />, ariaLabel: 'List view' },
              { value: 'map', label: <MapIcon className="h-4 w-4" aria-hidden />, ariaLabel: 'Map view' },
            ]}
          />
        </div>
        <div className="-mx-4 overflow-x-auto px-4">
          <div className="flex w-max gap-2">
            <ChipGroup label="Price" value={tiers} onChange={setTiers} options={[1, 2, 3, 4].map((t) => ({ value: String(t), label: priceTierLabel(t) }))} className="flex-nowrap" />
            <ChipGroup label="Quality" value={tenGood} onChange={setTenGood} options={[{ value: 'ten', label: 'Has 10+ Good rooms' }]} />
          </div>
        </div>
        {neighborhoods.length > 1 && (
          <div className="-mx-4 overflow-x-auto px-4">
            <ChipGroup label="Neighborhood" value={hoods} onChange={setHoods} options={neighborhoods.map((n) => ({ value: n, label: n }))} className="w-max flex-nowrap" />
          </div>
        )}
      </div>

      {view === 'map' ? (
        <Suspense fallback={<div className="h-[60vh] animate-pulse bg-line" role="status" aria-label="Loading map" />}>
          <CityMap cityId={cityId} hotels={hotels.data ?? []} />
        </Suspense>
      ) : (
        <div className="space-y-4 p-4" aria-live="polite">
          {hotels.loading || !hotels.data ? (
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-48 rounded-card" />)
          ) : hotels.data.length === 0 ? (
            <EmptyState
              icon={HotelIcon}
              title="No hotels match"
              body="Try removing a filter."
              action={activeFilters > 0 && <Button variant="secondary" onClick={() => { setTiers([]); setHoods([]); setTenGood([]); }}>Clear filters</Button>}
            />
          ) : (
            hotels.data.map((h) => <HotelCard key={h.id} hotel={h} />)
          )}
        </div>
      )}
    </>
  );
}
