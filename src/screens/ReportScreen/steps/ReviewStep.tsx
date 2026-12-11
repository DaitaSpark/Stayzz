import { CalendarClock, Globe } from 'lucide-react';
import { VerdictBadge } from '@/components/VerdictBadge';
import { TagChip } from '@/components/TagChip';
import { PhotoTile } from '@/components/PhotoTile';
import { reportPoints } from '@/data/rewards';
import { categoryLabels } from '@/data/seed/gamification';
import { formatStayMonth } from '@/lib/dates';
import * as repo from '@/data/repo';
import type { Category } from '@/data/types';
import type { StepProps } from './types';

/** Step 7 — Review & submit (summary + computed points preview). */
export function ReviewStep({ draft }: StepProps) {
  const hotel = draft.hotelId ? repo.getHotelNow(draft.hotelId) : undefined;
  const existing = draft.hotelId && draft.roomNumber ? repo.findRoomNow(draft.hotelId, draft.roomNumber) : undefined;
  const isFirstReport = !existing || existing.reportCount === 0;
  const agreed = existing ? draft.agreedTags.filter((t) => !repo.hasConfirmed(existing.room.id, t)) : [];
  const pts = reportPoints({ ...draft, agreedTags: agreed }, { isFirstReport });
  const tags = Array.from(new Set([...draft.tags, ...agreed]));
  const ratings = Object.entries(draft.ratings) as Array<[Category, number]>;
  return (
    <div className="space-y-4">
      <section className="card space-y-3 p-4" aria-label="Report summary">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] text-ink-2">{hotel?.name}</p>
            <p className="font-display text-h2 font-bold">Room {draft.roomNumber}</p>
            <p className="text-[13px] text-ink-2">Stayed {draft.stayMonth ? formatStayMonth(draft.stayMonth) : '—'}{draft.tripType ? ` · ${draft.tripType[0].toUpperCase()}${draft.tripType.slice(1)}` : ''}</p>
          </div>
          {draft.verdict && <VerdictBadge verdict={draft.verdict} size="lg" emoji />}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => <TagChip key={t} tag={t} size="sm" />)}
          {draft.customTags.map((t) => <TagChip key={t} tag={t} label={t} size="sm" sentiment={draft.verdict === 'good' ? 'positive' : 'negative'} />)}
        </div>
        {ratings.length > 0 && (
          <p className="text-[13px] text-ink-2">{ratings.map(([c, v]) => `${categoryLabels[c]} ${v}/5`).join(' · ')}</p>
        )}
        {draft.note.trim() && <p className="line-clamp-3 text-[15px] italic">“{draft.note.trim()}”</p>}
        {draft.photos.length > 0 && (
          <div className="flex gap-2">{draft.photos.map((p, i) => <PhotoTile key={i} src={p} className="h-16 w-16" />)}</div>
        )}
      </section>
      <section className="rounded-card bg-brand-soft p-4" aria-label="Points preview">
        <p className="text-[17px]">You’ll earn <strong className="font-display text-h2 text-brand-ink">{pts.total} pts</strong></p>
        <ul className="mt-2 space-y-1 text-[14px]">
          {pts.lines.map((l) => (
            <li key={l.label} className="flex justify-between"><span>{l.label}</span><span className="tnum font-semibold">+{l.points}</span></li>
          ))}
        </ul>
      </section>
      <p className="flex items-start gap-2 text-[14px] text-ink-2">
        {draft.stayingNow ? <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <Globe className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
        {draft.stayingNow ? 'Goes live after your checkout. We never show who’s in a room right now.' : 'Goes live right away with your stay month only — never exact dates.'}
      </p>
    </div>
  );
}
