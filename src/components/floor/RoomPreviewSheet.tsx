import { Link } from 'react-router-dom';
import { ChevronRight, PenLine } from 'lucide-react';
import type { Lens, RoomSummary } from '@/data/types';
import { BottomSheet } from '../BottomSheet';
import { ScoreRing } from '../ScoreRing';
import { VerdictBadge } from '../VerdictBadge';
import { TagChip } from '../TagChip';
import { lensScore } from '@/data/scoring';
import { LENSES } from './lenses';
import { roomTypeLabel, viewLabel, plural } from '@/lib/format';

/** Bottom-sheet preview of a room tapped on the floor plan. */
export function RoomPreviewSheet({ room: s, lens, onClose }: { room: RoomSummary | null; lens: Lens; onClose: () => void }) {
  const lensLabel = LENSES.find((l) => l.value === lens)?.label ?? 'Overall';
  const ls = s ? lensScore(s, lens) : null;
  return (
    <BottomSheet open={!!s} onClose={onClose} title={s ? `Room ${s.room.number}` : ''}>
      {s && (
        <div className="space-y-4 pb-2">
          <div className="flex items-center gap-4">
            <ScoreRing score={s.score} size="md" />
            <div className="min-w-0 flex-1">
              <VerdictBadge verdict={s.verdict} />
              <p className="mt-1 text-[13px] text-ink-2">
                Floor {s.room.floor} · {roomTypeLabel[s.room.type]} · {viewLabel[s.room.view]}
              </p>
              <p className="text-[13px] text-ink-2">
                {s.reportCount ? plural(s.reportCount, 'report') : 'No reports yet'}
                {s.confidence === 'low' && s.reportCount > 0 && ' · Low confidence'}
              </p>
            </div>
          </div>
          {lens !== 'overall' && s.reportCount > 0 && (
            <p className="rounded-btn bg-canvas px-3 py-2 text-[14px]">
              {lensLabel} score: <b className="tnum">{ls ?? '—'}</b>
              {ls === null && <span className="text-ink-2"> (no {lensLabel.toLowerCase()} data yet)</span>}
            </p>
          )}
          {s.reportCount > 0 ? (
            <>
              <p className="text-[15px]">{s.summaryLine}</p>
              <div className="flex flex-wrap gap-2">
                {s.topTags.slice(0, 3).map((t) => <TagChip key={t.tagId} tag={t.tagId} count={t.count} likelyFixed={t.likelyFixed} />)}
              </div>
            </>
          ) : (
            <p className="text-ink-2">No one has reported this room yet. Be the first for +50 pts.</p>
          )}
          <div className="flex gap-2">
            {s.reportCount > 0 ? (
              <Link to={`/room/${s.room.id}`} className="inline-flex h-12 flex-1 items-center justify-center gap-1 rounded-btn bg-brand bg-brand-grad shadow-raised transition active:translate-y-px active:shadow-pressed font-semibold text-white">
                Open room <ChevronRight className="h-5 w-5" aria-hidden />
              </Link>
            ) : null}
            <Link
              to={`/report?roomId=${s.room.id}`}
              className={s.reportCount > 0 ? 'inline-flex h-12 items-center gap-2 rounded-btn border border-line px-4 font-semibold text-ink' : 'inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-btn bg-brand bg-brand-grad shadow-raised transition active:translate-y-px active:shadow-pressed font-semibold text-white'}
            >
              <PenLine className="h-4 w-4" aria-hidden /> Report
            </Link>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
