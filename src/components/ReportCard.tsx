import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flag, ThumbsUp } from 'lucide-react';
import type { Category, ReportWithAuthor, TripType } from '@/data/types';
import { Avatar } from './Avatar';
import { VerdictBadge } from './VerdictBadge';
import { TagChip } from './TagChip';
import { PhotoTile } from './PhotoTile';
import { categoryIcon } from './iconMaps';
import { useToast } from './useToast';
import { categoryLabels } from '@/data/seed/gamification';
import { levelFor } from '@/data/rewards';
import { formatStayMonth } from '@/lib/dates';
import { useUserStore } from '@/store/userStore';
import * as repo from '@/data/repo';
import { cn } from '@/lib/cn';

const TRIP: Record<TripType, string> = { business: 'Business', leisure: 'Leisure', family: 'Family', couple: 'Couple', solo: 'Solo' };

/** One guest report. Shows stay month only — never exact dates (safety rule). */
export function ReportCard({ report: r, variant = 'full', showRoom, onPhoto }: { report: ReportWithAuthor; variant?: 'full' | 'compact'; showRoom?: boolean; onPhoto?: (src: string) => void }) {
  const myHandle = useUserStore((s) => s.handle);
  const myPoints = useUserStore((s) => s.points);
  const isMe = r.authorId === 'me';
  const handle = isMe ? myHandle : r.author.handle;
  const level = levelFor(isMe ? myPoints : r.author.points).level.name;
  const [expanded, setExpanded] = useState(false);
  const [helpful, setHelpful] = useState(() => repo.hasMarkedHelpful(r.id));
  const [flagged, setFlagged] = useState(() => repo.hasFlagged(r.id));
  const toast = useToast();
  const compact = variant === 'compact';
  const note = r.note ?? '';
  const long = note.length > 140;

  const header = (
    <div className="flex items-start gap-3">
      <Avatar handle={handle} size={compact ? 32 : 40} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="truncate font-semibold">{handle}</span>
          {!compact && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">{level}</span>}
        </div>
        <p className="text-[12px] text-ink-2">
          Stayed {formatStayMonth(r.stayMonth)}
          {r.tripType && ` · ${TRIP[r.tripType]}`}
          {showRoom && ` · Room ${r.room.number}, ${r.hotelName}`}
        </p>
      </div>
      <VerdictBadge verdict={r.verdict} size="sm" />
    </div>
  );

  if (compact) {
    return (
      <Link to={`/room/${r.roomId}`} className="card block p-4">
        {header}
        {note ? <p className="mt-2 line-clamp-2 text-[14px] text-ink">{note}</p> : null}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {r.tags.slice(0, 3).map((t) => <TagChip key={t} tag={t} size="sm" />)}
        </div>
      </Link>
    );
  }

  return (
    <article className="card p-4" aria-label={`Rating by ${handle}, ${r.verdict}`}>
      {header}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {r.tags.map((t) => <TagChip key={t} tag={t} size="sm" />)}
        {(r.customTags ?? []).map((t) => <TagChip key={t} tag={t} label={t} sentiment={r.verdict === 'good' ? 'positive' : 'negative'} size="sm" />)}
      </div>
      {Object.keys(r.ratings).length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-ink-2" aria-label="Ratings">
          {(Object.entries(r.ratings) as Array<[Category, number]>).map(([c, v]) => {
            const Icon = categoryIcon[c];
            return (
              <li key={c} className="inline-flex items-center gap-1">
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {categoryLabels[c]} <b className="tnum text-ink">{v}/5</b>
              </li>
            );
          })}
        </ul>
      )}
      {note && (
        <p className="mt-3 text-[15px] leading-[22px] text-ink">
          {long && !expanded ? `${note.slice(0, 140).trimEnd()}… ` : `${note} `}
          {long && (
            <button type="button" className="font-semibold text-brand" onClick={() => setExpanded(!expanded)}>
              {expanded ? 'less' : 'more'}
            </button>
          )}
        </p>
      )}
      {r.photos.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {r.photos.map((p, i) => <PhotoTile key={i} src={p} onClick={onPhoto ? () => onPhoto(p) : undefined} />)}
        </div>
      )}
      <div className="mt-3 flex items-center justify-between border-t border-line pt-2">
        <button
          type="button"
          aria-pressed={helpful}
          disabled={isMe}
          onClick={async () => {
            if (helpful) return;
            setHelpful(true);
            await repo.markHelpful(r.id);
            toast.show('Marked helpful — thanks!', { tone: 'brand' });
          }}
          className={cn('inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold', helpful ? 'text-brand' : 'text-ink-2 hover:bg-canvas', isMe && 'opacity-60')}
        >
          <ThumbsUp className={cn('h-4 w-4', helpful && 'fill-brand-soft')} aria-hidden />
          Helpful <span className="tnum">({r.helpfulCount + (helpful && !repo.hasMarkedHelpful(r.id) ? 1 : 0)})</span>
        </button>
        <button
          type="button"
          disabled={isMe || flagged}
          onClick={async () => {
            setFlagged(true);
            await repo.flagReport(r.id);
            toast.show('Thanks — we’ll take a look.', { tone: 'neutral' });
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-ink-2 hover:bg-canvas disabled:opacity-60"
        >
          <Flag className="h-4 w-4" aria-hidden />
          {flagged ? 'Flagged' : 'Flag'}
        </button>
      </div>
    </article>
  );
}
