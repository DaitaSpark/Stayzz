import { Link } from 'react-router-dom';
import { CheckCircle2, MessageSquareText, Inbox } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { VerdictBadge } from '@/components/VerdictBadge';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { useRepo } from '@/lib/useAsync';
import { timeAgo } from '@/lib/dates';
import * as repo from '@/data/repo';

/** Hotel → Activity: chronological feed of reports + confirmations (relative "posted" time only). */
export function ActivityTab({ hotel }: { hotel: HotelWithStats; initialFloor?: number }) {
  const feed = useRepo(() => repo.hotelActivity(hotel.id), [hotel.id]);
  if (!feed.data) return <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-card" />)}</div>;
  if (feed.data.length === 0) return <EmptyState icon={Inbox} title="No activity yet" body="Be the first to report a room here." />;
  return (
    <ol className="relative space-y-2" aria-label={`Recent activity at ${hotel.name}`}>
      {feed.data.map((f) => {
        const Icon = f.kind === 'report' ? MessageSquareText : CheckCircle2;
        return (
          <li key={f.id}>
            <Link to={`/room/${f.roomId}`} className="flex items-center gap-3 rounded-card bg-surface p-3 shadow-card">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-ink"><Icon className="h-5 w-5" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] leading-snug"><strong className="font-semibold">{f.handle}</strong> {f.text} in <strong className="font-semibold">Room {f.roomNumber}</strong></span>
                <span className="block text-[12px] text-ink-2">Posted {timeAgo(f.createdAt)}</span>
              </span>
              {f.verdict && <VerdictBadge verdict={f.verdict} size="sm" />}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
