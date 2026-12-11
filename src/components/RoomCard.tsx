import { Link } from 'react-router-dom';
import type { RoomSummary } from '@/data/types';
import { ScoreRing } from './ScoreRing';
import { VerdictBadge } from './VerdictBadge';
import { TagChip } from './TagChip';
import { SaveButton } from './SaveButton';
import { roomTypeLabel, viewLabel, plural } from '@/lib/format';
import { tagById } from '@/data/seed/tags';
import { cn } from '@/lib/cn';

export interface RoomCardProps {
  room: RoomSummary;
  variant?: 'full' | 'compact';
  hotelName?: string;
  accent?: 'good' | 'ugly';
  /** Highlight negative tags first (for "rooms to avoid"). */
  preferNegative?: boolean;
  trailing?: React.ReactNode;
  /** Compact layout but full width (vertical lists). */
  fluid?: boolean;
}

/** Room summary: number, facts, score, verdict, top tags, report count, ♥. */
export function RoomCard({ room: s, variant = 'full', hotelName, accent, preferNegative, trailing, fluid }: RoomCardProps) {
  const tags = (preferNegative
    ? [...s.topTags].sort((a, b) => Number(tagById[b.tagId]?.sentiment === 'negative') - Number(tagById[a.tagId]?.sentiment === 'negative'))
    : s.topTags
  ).slice(0, 2);
  const compact = variant === 'compact';
  return (
    <div
      className={cn(
        'card relative',
        compact && !fluid && 'w-[230px] shrink-0',
        accent === 'good' && 'border-l-4 border-good',
        accent === 'ugly' && 'border-l-4 border-ugly',
      )}
    >
      <Link to={`/room/${s.room.id}`} className="flex gap-3 p-4 pr-12 focus-visible:outline-offset-[-3px]">
        <ScoreRing score={s.score} size={compact ? 'sm' : 'md'} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-h3">Room {s.room.number}</h3>
          </div>
          {hotelName && <p className="truncate text-[12px] font-semibold text-ink-2">{hotelName}</p>}
          <p className="truncate text-[12px] text-ink-2">
            Floor {s.room.floor} · {roomTypeLabel[s.room.type]}
            {!compact && ` · ${viewLabel[s.room.view]}`}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <VerdictBadge verdict={s.verdict} size="sm" />
            <span className="text-[12px] text-ink-2">{plural(s.reportCount, 'rating')}</span>
          </div>
          {!compact && tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <TagChip key={t.tagId} tag={t.tagId} count={t.count} size="sm" likelyFixed={t.likelyFixed} />
              ))}
            </div>
          )}
          {compact && tags[0] && (
            <p className={cn('mt-1.5 truncate text-[12px] font-semibold', tagById[tags[0].tagId]?.sentiment === 'positive' ? 'text-good-ink' : 'text-ugly-ink')}>
              {tagById[tags[0].tagId]?.label} ×{tags[0].count}
            </p>
          )}
        </div>
      </Link>
      <div className="absolute right-1 top-1">{trailing ?? <SaveButton kind="room" id={s.room.id} name={`Room ${s.room.number}`} />}</div>
    </div>
  );
}
