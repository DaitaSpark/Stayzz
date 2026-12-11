import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, Copy, Plus, X } from 'lucide-react';
import type { Category, RoomSummary } from '@/data/types';
import { TopBar } from '@/components/TopBar';
import { ScoreRing } from '@/components/ScoreRing';
import { VerdictBadge } from '@/components/VerdictBadge';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { Button } from '@/components/Button';
import { useRepo } from '@/lib/useAsync';
import { useCopy } from '@/lib/useCopy';
import { useUserStore } from '@/store/userStore';
import { allCategories, categoryLabels } from '@/data/seed/gamification';
import { tagById } from '@/data/seed/tags';
import { frontDeskScript } from '@/lib/scripts';
import { roomTypeLabel, viewLabel } from '@/lib/format';
import { timeAgo } from '@/lib/dates';
import { rankScore } from '@/data/scoring';
import * as repo from '@/data/repo';
import { AddRoomSheet } from './AddRoomSheet';
import { cn } from '@/lib/cn';

interface Row {
  label: string;
  render: (s: RoomSummary) => React.ReactNode;
  /** Numeric value for "best in row" highlighting (higher is better). */
  value?: (s: RoomSummary) => number | null;
}

const topTag = (s: RoomSummary, sent: 'positive' | 'negative') => s.topTags.find((t) => tagById[t.tagId]?.sentiment === sent && !t.likelyFixed);

/** S7 — Compare up to 3 rooms side by side. */
export default function CompareScreen() {
  const [params, setParams] = useSearchParams();
  const storeIds = useUserStore((s) => s.compareRoomIds);
  const ids = (params.get('rooms') ?? storeIds.join(',')).split(',').filter(Boolean).slice(0, 3);
  const removeCompare = useUserStore((s) => s.removeCompare);
  const toggleCompare = useUserStore((s) => s.toggleCompare);
  const [adding, setAdding] = useState(false);
  const copy = useCopy();
  const rooms = useRepo(() => Promise.all(ids.map((id) => repo.getRoom(id))), [ids.join(',')]);
  useEffect(() => {
    for (const id of ids) if (!storeIds.includes(id)) toggleCompare(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- sync URL → store once

  const setIds = (next: string[]) => setParams(next.length ? { rooms: next.join(',') } : {}, { replace: true });
  const remove = (id: string) => { removeCompare(id); setIds(ids.filter((x) => x !== id)); };
  const add = (id: string) => { toggleCompare(id); setIds([...ids, id]); setAdding(false); };

  const rows: Row[] = useMemo(() => [
    { label: 'Score', render: (s) => <ScoreRing score={s.score} size="sm" />, value: (s) => s.score },
    { label: 'Verdict', render: (s) => <VerdictBadge verdict={s.verdict} size="sm" /> },
    { label: 'Floor', render: (s) => s.room.floor, value: (s) => s.room.floor },
    { label: 'Type', render: (s) => roomTypeLabel[s.room.type] },
    { label: 'Faces', render: (s) => viewLabel[s.room.view].replace(' view', '') },
    ...allCategories.map((c: Category): Row => ({ label: categoryLabels[c], render: (s) => (s.categoryScores[c] !== undefined ? `${s.categoryScores[c]!.toFixed(1)} / 5` : '—'), value: (s) => s.categoryScores[c] ?? null })),
    { label: 'Top Good', render: (s) => { const t = topTag(s, 'positive'); return t ? <span className="text-good-ink">{tagById[t.tagId].label}</span> : '—'; } },
    { label: 'Top Ugly', render: (s) => { const t = topTag(s, 'negative'); return t ? <span className="text-ugly-ink">{tagById[t.tagId].label}</span> : '—'; } },
    { label: 'Reports', render: (s) => s.reportCount, value: (s) => s.reportCount },
    { label: 'Last reported', render: (s) => (s.lastReportedAt ? timeAgo(s.lastReportedAt) : '—') },
  ], []);

  const list = rooms.data ?? [];
  const best = [...list].sort((a, b) => rankScore(b.score, b.reportCount) - rankScore(a.score, a.reportCount))[0];
  const bestHotel = best ? repo.getHotelNow(best.room.hotelId) : undefined;
  const hotelId = list[0]?.room.hotelId;

  return (
    <>
      <TopBar heading title="Compare rooms" />
      {ids.length === 0 ? (
        <EmptyState icon={ArrowLeftRight} title="Nothing to compare yet" body="Tap ⇄ on a room page to add it here (up to 3)." action={<Link to="/" className="font-semibold text-brand">Explore rooms</Link>} />
      ) : !rooms.data ? (
        <div className="p-4"><Skeleton className="h-96 rounded-card" /></div>
      ) : (
        <div className="pb-28">
          <div className="overflow-x-auto">
            <table className="w-max min-w-full border-separate border-spacing-0 text-[14px]">
              <caption className="sr-only">Room comparison. Best value in each row is highlighted and marked “best”.</caption>
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 z-10 w-[104px] bg-canvas p-2 text-left text-[12px] font-semibold text-ink-2">Room</th>
                  {list.map((s) => (
                    <th key={s.room.id} scope="col" className="w-[132px] bg-canvas p-2 text-left align-top">
                      <Link to={`/room/${s.room.id}`} className="font-display text-h3 text-ink underline-offset-2 hover:underline">{s.room.number}</Link>
                      <p className="truncate text-[11px] font-medium text-ink-2">{repo.getHotelNow(s.room.hotelId)?.name}</p>
                      <button type="button" onClick={() => remove(s.room.id)} className="mt-1 inline-flex min-h-[32px] items-center gap-1 text-[12px] font-semibold text-ugly-ink" aria-label={`Remove room ${s.room.number}`}>
                        <X className="h-3.5 w-3.5" aria-hidden /> Remove
                      </button>
                    </th>
                  ))}
                  {list.length < 3 && (
                    <th scope="col" className="w-[120px] bg-canvas p-2 align-top">
                      <button type="button" onClick={() => setAdding(true)} className="flex h-20 w-full flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-brand/40 text-[13px] font-semibold text-brand">
                        <Plus className="h-5 w-5" aria-hidden /> Add room
                      </button>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const vals = row.value ? list.map(row.value) : [];
                  const nums = vals.filter((v): v is number => v !== null);
                  const max = nums.length > 1 ? Math.max(...nums) : null;
                  const unique = max !== null && nums.filter((v) => v === max).length < nums.length;
                  return (
                    <tr key={row.label}>
                      <th scope="row" className="sticky left-0 z-10 border-t border-line bg-canvas p-2 text-left text-[12px] font-semibold text-ink-2">{row.label}</th>
                      {list.map((s, i) => {
                        const isBest = unique && vals[i] === max;
                        return (
                          <td key={s.room.id} className={cn('border-t border-line p-2 align-middle', isBest && 'bg-good-soft font-semibold')}>
                            {row.render(s)}
                            {isBest && <span className="ml-1 text-[11px] font-semibold uppercase text-good-ink">★ best</span>}
                          </td>
                        );
                      })}
                      {list.length < 3 && <td className="border-t border-line" />}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {best && bestHotel && (
            <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-app border-t border-line bg-surface/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
              <Button block size="lg" icon={<Copy className="h-5 w-5" aria-hidden />} onClick={() => copy(frontDeskScript(best, bestHotel, 'request', 'polite'), `Copied request for Room ${best.room.number}`)}>
                Copy request for {best.room.number}
              </Button>
            </div>
          )}
        </div>
      )}
      {hotelId && <AddRoomSheet open={adding} onClose={() => setAdding(false)} hotelId={hotelId} exclude={ids} onPick={add} />}
    </>
  );
}
