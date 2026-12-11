import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Bell, CheckCheck, Heart, Lightbulb, ThumbsUp, TrendingDown, TrendingUp, Users } from 'lucide-react';
import type { Notification } from '@/data/types';
import { TopBar } from '@/components/TopBar';
import { SegmentedControl } from '@/components/SegmentedControl';
import { RoomCard } from '@/components/RoomCard';
import { HotelCard } from '@/components/HotelCard';
import { Section } from '@/components/Section';
import { Skeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useRepo } from '@/lib/useAsync';
import { timeAgo } from '@/lib/dates';
import { useActivityStore } from '@/store/activityStore';
import * as repo from '@/data/repo';
import { cn } from '@/lib/cn';

const KIND_ICON: Record<Notification['kind'], typeof Bell> = {
  confirmations: Users,
  saved_changed: Heart,
  badge: Award,
  helpful: ThumbsUp,
  tip: Lightbulb,
};

/** S9 — Activity: For you (notifications) · Trending (movers + hot hotels). */
export default function ActivityScreen() {
  const [seg, setSeg] = useState<'you' | 'trending'>('you');
  return (
    <>
      <TopBar title="Activity" onBack={false} />
      <div className="p-4">
        <h1 className="sr-only">Activity</h1>
        <SegmentedControl label="Activity view" value={seg} onChange={setSeg} options={[{ value: 'you', label: 'For you' }, { value: 'trending', label: 'Trending' }]} />
        <div className="mt-4">{seg === 'you' ? <ForYou /> : <TrendingList />}</div>
      </div>
    </>
  );
}

function ForYou() {
  const list = useRepo(() => repo.listNotifications(), []);
  const readIds = useActivityStore((s) => s.readIds);
  const markAllRead = useActivityStore((s) => s.markAllRead);
  const [seen] = useState(() => new Set(readIds));
  // Viewing the list marks everything read; highlight what was new on arrival.
  useEffect(() => {
    if (list.data) markAllRead();
  }, [list.data, markAllRead]);
  if (!list.data) return <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-card" />)}</div>;
  if (list.data.length === 0) return <EmptyState icon={Bell} title="Nothing yet" body="Report a room and you’ll hear when guests confirm it." />;
  return (
    <>
      <p className="mb-2 flex items-center gap-1.5 text-[13px] text-ink-2"><CheckCheck className="h-4 w-4" aria-hidden />All caught up</p>
      <ul className="space-y-2">
        {list.data.map((n) => {
          const Icon = KIND_ICON[n.kind];
          const isNew = !seen.has(n.id);
          const body = (
            <>
              <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full', isNew ? 'bg-brand text-white' : 'bg-brand-soft text-brand-ink')}><Icon className="h-5 w-5" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-snug">{n.text}</span>
                <span className="mt-0.5 block text-[13px] text-ink-2">{timeAgo(n.createdAt)}{isNew && <strong className="ml-2 text-brand-ink">New</strong>}</span>
              </span>
            </>
          );
          return (
            <li key={n.id}>
              {n.link ? (
                <Link to={n.link} className="flex items-start gap-3 rounded-card bg-surface p-4 shadow-card">{body}</Link>
              ) : (
                <div className="flex items-start gap-3 rounded-card bg-surface p-4 shadow-card">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function TrendingList() {
  const m = useRepo(() => repo.movers(), []);
  if (!m.data) return <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-card" />)}</div>;
  return (
    <div className="space-y-6">
      <Section title="Biggest movers">
        <ul className="space-y-2">
          {m.data.rooms.map(({ summary, delta }) => {
            const up = delta > 0;
            const Arrow = up ? TrendingUp : TrendingDown;
            return (
              <li key={summary.room.id}>
                <RoomCard
                  room={summary}
                  variant="compact"
                  fluid
                  hotelName={repo.getHotelNow(summary.room.hotelId)?.name}
                  preferNegative={!up}
                  trailing={
                    <span className={cn('tnum inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[13px] font-bold', up ? 'bg-good-soft text-good-ink' : 'bg-ugly-soft text-ugly-ink')}>
                      <Arrow className="h-3.5 w-3.5" aria-hidden />
                      <span className="sr-only">{up ? 'Up' : 'Down'}</span>
                      {up ? '+' : '−'}{Math.abs(Math.round(delta))}
                    </span>
                  }
                />
              </li>
            );
          })}
        </ul>
      </Section>
      <Section title="Hot hotels this month">
        <ul className="space-y-3">
          {m.data.hotels.map(({ hotel, recent }) => (
            <li key={hotel.id}>
              <HotelCard hotel={hotel} />
              <p className="mt-1 px-1 text-[13px] text-ink-2">{recent} new reports in the last 30 days</p>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
