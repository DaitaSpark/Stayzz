import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, RefreshCw, Search } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { LevelPill } from '@/components/LevelPill';
import { Section } from '@/components/Section';
import { CityCard } from '@/components/CityCard';
import { RoomCard } from '@/components/RoomCard';
import { ReportCard } from '@/components/ReportCard';
import { Skeleton } from '@/components/Skeleton';
import { IconButton } from '@/components/IconButton';
import { useUserStore } from '@/store/userStore';
import { useRepo } from '@/lib/useAsync';
import { usePullToRefresh } from '@/lib/usePullToRefresh';
import * as repo from '@/data/repo';
import { tagById } from '@/data/seed/tags';
import { UpcomingStayCard } from './UpcomingStayCard';
import { cn } from '@/lib/cn';

/** S1 — Explore / Home. */
export default function ExploreScreen() {
  const points = useUserStore((s) => s.points);
  const [shuffle, setShuffle] = useState(0);
  const cities = useRepo(() => repo.listCities(), []);
  const trend = useRepo(() => repo.trending(shuffle), [shuffle]);
  const refresh = () => setShuffle((n) => n + 3);
  const pull = usePullToRefresh(refresh);
  const hotelName = (hotelId: string) => repo.getHotelNow(hotelId)?.name ?? '';

  return (
    <div {...pull.handlers}>
      <div className="flex justify-center overflow-hidden transition-all" style={{ height: pull.offset }} aria-hidden>
        <RefreshCw className={cn('mt-3 h-5 w-5 text-brand', pull.ready && 'animate-spin')} />
      </div>
      <header className="flex items-center justify-between px-4 pb-1 pt-4">
        <Logo />
        <LevelPill points={points} />
      </header>
      <div className="px-4 pt-3">
        <h1 className="text-grad text-display">Where are you staying?</h1>
        <Link to="/search" aria-label="Search cities, hotels or room numbers" className="mt-3 flex h-12 items-center gap-3 rounded-btn border border-line bg-surface px-4 text-ink-3 shadow-card">
          <Search className="h-5 w-5" aria-hidden />
          <span>City, hotel, or room number</span>
        </Link>
      </div>
      <UpcomingStayCard />

      <Section title="Popular cities" id="h-cities">
        <div className="scroll-x">
          {cities.loading || !cities.data
            ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[136px] w-[150px] shrink-0 rounded-card" />)
            : cities.data.map((c) => <CityCard key={c.id} city={c} />)}
        </div>
      </Section>

      <Section
        title={<span className="inline-flex items-center gap-1.5"><Flame className="h-5 w-5 text-ugly" aria-hidden />Trending rooms</span>}
        id="h-trending"
        action={<IconButton icon={<RefreshCw className="h-5 w-5" aria-hidden />} label="Refresh trending rooms" onClick={refresh} />}
      >
        <div className="scroll-x">
          {!trend.data
            ? Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-[112px] w-[230px] shrink-0 rounded-card" />)
            : trend.data.rooms.map((r) => <RoomCard key={r.room.id} room={r} variant="compact" hotelName={hotelName(r.room.hotelId)} />)}
        </div>
      </Section>

      <Section title="Fresh reports" id="h-fresh">
        <div className="space-y-3 px-4">
          {!trend.data
            ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-28 w-full rounded-card" />)
            : trend.data.freshReports.map((r) => <ReportCard key={r.id} report={r} variant="compact" showRoom />)}
        </div>
      </Section>

      <Section title="Rooms to avoid this week" id="h-avoid">
        <ul className="space-y-3 px-4">
          {!trend.data
            ? Array.from({ length: 3 }, (_, i) => <li key={i}><Skeleton className="h-20 w-full rounded-card" /></li>)
            : trend.data.avoid.map((r) => {
                const neg = r.topTags.find((t) => tagById[t.tagId]?.sentiment === 'negative' && !t.likelyFixed);
                return (
                  <li key={r.room.id}>
                    <RoomCard room={r} variant="compact" fluid hotelName={hotelName(r.room.hotelId)} accent="ugly" preferNegative />
                    {neg && <span className="sr-only">Top issue: {tagById[neg.tagId]?.label}</span>}
                  </li>
                );
              })}
        </ul>
      </Section>
      <div className="h-6" />
    </div>
  );
}
