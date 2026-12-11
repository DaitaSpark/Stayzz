import { Info } from 'lucide-react';
import type { RoomSummary } from '@/data/types';
import { ScoreRing } from '@/components/ScoreRing';
import { VerdictBadge } from '@/components/VerdictBadge';
import { FreshnessLabel } from '@/components/FreshnessLabel';
import { plural } from '@/lib/format';

/** Verdict hero: big score, verdict badge, summary line, freshness. */
export function RoomHero({ s, hotelName }: { s: RoomSummary; hotelName: string }) {
  const empty = s.reportCount === 0;
  return (
    <section className="flex flex-col items-center bg-surface px-4 pb-5 pt-2 text-center">
      <p className="text-[13px] font-semibold text-ink-2">{hotelName}</p>
      <h1 className="font-display text-display">Room {s.room.number}</h1>
      <ScoreRing score={s.score} size="lg" className="mt-3" />
      {s.confidence === 'low' && !empty && (
        <p className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-2">
          <Info className="h-3.5 w-3.5" aria-hidden /> Low confidence — only {plural(s.reportCount, 'report')}
        </p>
      )}
      <VerdictBadge verdict={s.verdict} size="lg" emoji className="mt-3" />
      <p className="mt-3 max-w-[320px] text-[17px] font-medium leading-6">
        {empty ? `No one has reported Room ${s.room.number} yet. You could be the first (+50 pts first-report bonus).` : s.summaryLine}
      </p>
      {!empty && (
        <p className="mt-2 text-[13px]">
          <FreshnessLine s={s} />
        </p>
      )}
    </section>
  );
}

function FreshnessLine({ s }: { s: RoomSummary }) {
  return (
    <>
      <FreshnessLabel date={s.lastReportedAt} /> <span className="text-ink-2">· {plural(s.reportCount, 'report')}</span>
    </>
  );
}
