import type { ReactNode } from 'react';
import { Info } from 'lucide-react';
import type { RoomSummary } from '@/data/types';
import { ScoreRing } from '@/components/ScoreRing';
import { VerdictBadge } from '@/components/VerdictBadge';
import { FreshnessLabel } from '@/components/FreshnessLabel';
import { plural } from '@/lib/format';
import { bandMeta } from '@/components/verdict';
import { scoreBand } from '@/data/scoring';

/** Verdict hero: big score, verdict badge, summary line, freshness. */
export function RoomHero({ s, hotelName, actions }: { s: RoomSummary; hotelName: string; actions?: ReactNode }) {
  const empty = s.reportCount === 0;
  const glow = empty ? '#5B4BFF' : bandMeta(scoreBand(s.score)).hex;
  return (
    <section
      className="relative isolate flex flex-col items-center overflow-hidden px-4 pb-6 pt-2 text-center"
      style={{ backgroundImage: `radial-gradient(55% 45% at 50% 42%, ${glow}38 0%, transparent 70%), linear-gradient(180deg, #FFFFFF 0%, #F7F5FF 70%, #F4F2FC 100%)` }}
    >
      <span className="art-floor !opacity-60 [background-image:linear-gradient(rgba(91,75,255,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(91,75,255,0.10)_1px,transparent_1px)]" aria-hidden />
      <p className="text-[13px] font-semibold text-ink-2">{hotelName}</p>
      <h1 className="font-display text-display">Room {s.room.number}</h1>
      <div className="relative mt-3">
        <span className="absolute -bottom-3 left-1/2 h-4 w-24 -translate-x-1/2 rounded-[50%] bg-ink/20 blur-md" aria-hidden />
        <ScoreRing score={s.score} size="lg" />
      </div>
      {s.confidence === 'low' && !empty && (
        <p className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-2">
          <Info className="h-3.5 w-3.5" aria-hidden /> Low confidence — only {plural(s.reportCount, 'rating')}
        </p>
      )}
      <VerdictBadge verdict={s.verdict} size="lg" emoji className="mt-3" />
      <p className="mt-3 max-w-[320px] text-[17px] font-medium leading-6">
        {empty ? `No one has rated Room ${s.room.number} yet. You could be the first (+50 pts first-rating bonus).` : s.summaryLine}
      </p>
      {!empty && (
        <p className="mt-2 text-[13px]">
          <FreshnessLine s={s} />
        </p>
      )}
      {actions}
    </section>
  );
}

function FreshnessLine({ s }: { s: RoomSummary }) {
  return (
    <>
      <FreshnessLabel date={s.lastReportedAt} /> <span className="text-ink-2">· {plural(s.reportCount, 'rating')}</span>
    </>
  );
}
