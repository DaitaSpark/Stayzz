import { useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Share2 } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { Tabs } from '@/components/Tabs';
import { Skeleton } from '@/components/Skeleton';
import { IconButton } from '@/components/IconButton';
import { SaveButton } from '@/components/SaveButton';
import { useRepo } from '@/lib/useAsync';
import { useShare } from '@/lib/useCopy';
import { useUserStore } from '@/store/userStore';
import * as repo from '@/data/repo';
import NotFoundScreen from '@/screens/NotFoundScreen/NotFoundScreen';
import { HotelHero } from './HotelHero';
import { OverviewTab } from './OverviewTab';
import { RoomsTab } from './RoomsTab';
import { FloorMapTab } from './FloorMapTab';
import { TipsTab } from './TipsTab';
import { ActivityTab } from './ActivityTab';

type TabId = 'overview' | 'rooms' | 'floors' | 'tips' | 'activity';
const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'floors', label: 'Floor Map' },
  { id: 'tips', label: 'Tips' },
  { id: 'activity', label: 'Activity' },
];

/** S4 — Hotel. Everything here points to a room. */
export default function HotelScreen() {
  const { hotelId = '', floor } = useParams();
  const [params, setParams] = useSearchParams();
  const tab = (floor ? 'floors' : (params.get('tab') as TabId)) || 'overview';
  const hotel = useRepo(() => repo.getHotel(hotelId), [hotelId]);
  const share = useShare();
  const navigate = useNavigate();
  const pushRecent = useUserStore((s) => s.pushRecentHotel);
  useEffect(() => {
    if (hotel.data) pushRecent(hotel.data.id);
  }, [hotel.data, pushRecent]);

  if (hotel.error) return <NotFoundScreen />;
  const h = hotel.data;
  const setTab = (t: TabId) => {
    if (floor) return navigate(`/hotel/${hotelId}?tab=${t}`, { replace: true });
    const next = new URLSearchParams(params);
    next.set('tab', t);
    setParams(next, { replace: true });
  };

  return (
    <>
      <TopBar title={h?.name ?? 'Hotel'} transparent />
      {h ? (
        <HotelHero
          hotel={h}
          actions={
            <div className="mt-3 flex gap-2" role="group" aria-label="Hotel actions">
              <span className="rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur"><SaveButton kind="hotel" id={h.id} name={h.name} onDark /></span>
              <span className="rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur">
                <IconButton icon={<Share2 className="h-5 w-5" aria-hidden />} label={`Share ${h.name}`} tone="onDark" onClick={() => share(h.name)} />
              </span>
            </div>
          }
        />
      ) : <Skeleton className="h-72 rounded-none" />}
      <Tabs tabs={TABS} value={tab} onChange={setTab} label="Hotel sections" idPrefix="hotel" />
      <div role="tabpanel" id={`hotel-panel-${tab}`} aria-labelledby={`hotel-tab-${tab}`} className="min-h-[50vh]">
        {h && tab === 'overview' && <OverviewTab hotel={h} onSeeAll={() => setTab('rooms')} />}
        {h && tab === 'rooms' && <RoomsTab hotel={h} />}
        {h && tab === 'floors' && <FloorMapTab hotel={h} initialFloor={floor ? Number(floor) : undefined} />}
        {h && tab === 'tips' && <TipsTab hotel={h} />}
        {h && tab === 'activity' && <ActivityTab hotel={h} />}
      </div>
    </>
  );
}
