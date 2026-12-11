import { Link } from 'react-router-dom';
import { ChevronRight, Lightbulb, TrendingUp } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { Section } from '@/components/Section';
import { RoomCard } from '@/components/RoomCard';
import { TagChip } from '@/components/TagChip';
import { Skeleton } from '@/components/Skeleton';
import { useRepo } from '@/lib/useAsync';
import * as repo from '@/data/repo';

/** Hotel → Overview: best rooms, rooms to avoid, tag cloud, floor insights, recent changes. */
export function OverviewTab({ hotel, onSeeAll }: { hotel: HotelWithStats; onSeeAll: () => void }) {
  const ov = useRepo(() => repo.getHotelOverview(hotel.id), [hotel.id]);
  if (!ov.data) {
    return (
      <div className="space-y-3 p-4" role="status" aria-label="Loading overview">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-28 rounded-card" />
        <Skeleton className="h-28 rounded-card" />
      </div>
    );
  }
  const { best, avoid, cloud, insights, changed } = ov.data;
  const seeAll = (
    <button type="button" onClick={onSeeAll} className="inline-flex min-h-[44px] items-center gap-0.5 text-[14px] font-semibold text-brand">
      See all <ChevronRight className="h-4 w-4" aria-hidden />
    </button>
  );
  return (
    <div className="pb-6">
      <Section title="Best rooms" id="h-best" action={seeAll}>
        <div className="space-y-3 px-4">
          {best.length ? best.map((r) => <RoomCard key={r.room.id} room={r} accent="good" />) : <p className="text-ink-2">Not enough reports yet.</p>}
        </div>
      </Section>
      <Section title="Rooms to avoid" id="h-avoid">
        <div className="space-y-3 px-4">
          {avoid.length ? avoid.map((r) => <RoomCard key={r.room.id} room={r} accent="ugly" preferNegative />) : <p className="text-ink-2">No rooms flagged yet. Nice.</p>}
        </div>
      </Section>
      <Section title="What guests talk about" id="h-cloud">
        <div className="flex flex-wrap gap-2 px-4">
          {cloud.map((t) => <TagChip key={t.tagId} tag={t.tagId} count={t.count} showTagIcon />)}
        </div>
      </Section>
      {insights.length > 0 && (
        <Section title="Floor insights" id="h-insights">
          <ul className="mx-4 space-y-2 rounded-card bg-surface p-4 shadow-card">
            {insights.map((s) => (
              <li key={s} className="flex gap-2 text-[15px]">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-bad-ink" aria-hidden />
                {s}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {changed.length > 0 && (
        <Section title="Recently changed" id="h-changed">
          <ul className="space-y-2 px-4">
            {changed.map((c) => (
              <li key={c.summary.room.id}>
                <Link to={`/room/${c.summary.room.id}`} className="card flex items-center gap-3 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-good-soft text-good-ink">
                    <TrendingUp className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="flex-1 text-[15px] font-medium">{c.text}</span>
                  <ChevronRight className="h-5 w-5 text-ink-3" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
