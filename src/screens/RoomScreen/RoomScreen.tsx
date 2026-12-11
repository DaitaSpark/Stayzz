import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeftRight, ChevronRight, PenLine, Share2 } from 'lucide-react';
import type { TagStat } from '@/data/types';
import { TopBar } from '@/components/TopBar';
import { IconButton } from '@/components/IconButton';
import { SaveButton } from '@/components/SaveButton';
import { Section } from '@/components/Section';
import { CategoryBar } from '@/components/CategoryBar';
import { Sparkline } from '@/components/Sparkline';
import { RequestScriptCard } from '@/components/RequestScriptCard';
import { RoomCard } from '@/components/RoomCard';
import { ReportCard } from '@/components/ReportCard';
import { ConfirmSheet } from '@/components/ConfirmSheet';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/useToast';
import { useRepo } from '@/lib/useAsync';
import { useShare } from '@/lib/useCopy';
import { useUserStore } from '@/store/userStore';
import { allCategories } from '@/data/seed/gamification';
import * as repo from '@/data/repo';
import NotFoundScreen from '@/screens/NotFoundScreen/NotFoundScreen';
import { RoomHero } from './RoomHero';
import { RoomFacts } from './RoomFacts';
import { VerdictColumns } from './VerdictColumns';
import { RoomPhotos } from './RoomPhotos';
import { cn } from '@/lib/cn';

/** S5 — Room: "Should I ask for this room?" in 3 seconds. */
export default function RoomScreen() {
  const { roomId = '' } = useParams();
  const room = useRepo(() => repo.getRoom(roomId), [roomId]);
  const cols = useRepo(() => repo.getRoomColumns(roomId), [roomId]);
  const reports = useRepo(() => repo.listReports(roomId), [roomId]);
  const similar = useRepo(() => repo.similarRooms(roomId), [roomId]);
  const priorities = useUserStore((s) => s.priorities);
  const inCompare = useUserStore((s) => s.compareRoomIds.includes(roomId));
  const toggleCompare = useUserStore((s) => s.toggleCompare);
  const [confirm, setConfirm] = useState<TagStat | null>(null);
  const toast = useToast();
  const share = useShare();

  if (room.error) return <NotFoundScreen />;
  const s = room.data;
  const hotel = s ? repo.getHotelNow(s.room.hotelId) : undefined;
  const title = s ? `Room ${s.room.number}` : 'Room';
  const cats = [...priorities, ...allCategories.filter((c) => !priorities.includes(c))];
  const onCompare = () => {
    const r = toggleCompare(roomId);
    toast.show(r === 'added' ? `${title} added to compare` : r === 'removed' ? `${title} removed from compare` : 'Compare holds 3 rooms — remove one first', { tone: r === 'full' ? 'neutral' : 'brand' });
  };

  return (
    <>
      <TopBar title={title} />
      {!s || !hotel ? (
        <div className="space-y-4 p-4" role="status" aria-label="Loading room">
          <Skeleton className="mx-auto h-28 w-28 rounded-full" />
          <Skeleton className="h-6" />
          <Skeleton className="h-40 rounded-card" />
        </div>
      ) : (
        <div className="pb-28">
          <RoomHero
            s={s}
            hotelName={hotel.name}
            actions={
              <div className="mt-4 flex items-center justify-center gap-3" role="group" aria-label="Room actions">
                <span className="rounded-full bg-surface shadow-key"><SaveButton kind="room" id={roomId} name={title} /></span>
                <span className="rounded-full bg-surface shadow-key">
                  <IconButton icon={<ArrowLeftRight className={cn('h-5 w-5', inCompare && 'text-brand')} aria-hidden />} label={inCompare ? `Remove ${title} from compare` : `Add ${title} to compare`} aria-pressed={inCompare} onClick={onCompare} />
                </span>
                <span className="rounded-full bg-surface shadow-key">
                  <IconButton icon={<Share2 className="h-5 w-5" aria-hidden />} label={`Share ${title}`} onClick={() => share(`${title} at ${hotel.name}`)} />
                </span>
              </div>
            }
          />
          <RoomFacts s={s} />
          {s.reportCount > 0 && (
            <>
              <div className="px-4 pt-5">{cols.data ? <VerdictColumns cols={cols.data} onTag={setConfirm} /> : <Skeleton className="h-48 rounded-card" />}</div>
              <Section title="Room details" id="h-cats">
                <div className="mx-4 space-y-3 rounded-card bg-surface p-4 shadow-card">
                  {cats.map((c) => <CategoryBar key={c} category={c} value={s.categoryScores[c] ?? null} priority={priorities.includes(c)} />)}
                </div>
              </Section>
              <Section title="Score over time" id="h-trend">
                <div className="mx-4 rounded-card bg-surface p-4 shadow-card">
                  <Sparkline points={s.trend} note={s.trendNote} />
                </div>
              </Section>
              <RoomPhotos roomId={roomId} />
            </>
          )}
          <div className="mt-6 px-4">
            <RequestScriptCard room={s} hotel={hotel} mode={s.verdict === 'good' || s.reportCount === 0 ? 'request' : 'avoid'} />
          </div>
          {similar.data && similar.data.length > 0 && (
            <Section title="Better options nearby" id="h-similar">
              <div className="space-y-3 px-4">{similar.data.map((r) => <RoomCard key={r.room.id} room={r} />)}</div>
            </Section>
          )}
          {s.reportCount > 0 && (
            <Section title="Latest ratings" id="h-reports">
              <div className="space-y-3 px-4">
                {reports.data ? reports.data.slice(0, 3).map((r) => <ReportCard key={r.id} report={r} />) : <Skeleton className="h-40 rounded-card" />}
                <Link to={`/room/${roomId}/reports`} className="flex min-h-[48px] items-center justify-center gap-1 rounded-btn bg-surface bg-surface-grad shadow-key font-semibold text-brand">
                  See all {s.reportCount} ratings <ChevronRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Section>
          )}
        </div>
      )}
      {s && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-app items-center gap-3 border-t border-white/70 glass px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 ">
          <span className="text-[14px] font-semibold text-ink-2">Stayed here?</span>
          <Link to={`/report?roomId=${roomId}`} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-btn bg-brand bg-brand-grad shadow-raised transition active:translate-y-px active:shadow-pressed font-semibold text-white">
            <PenLine className="h-5 w-5" aria-hidden /> Rate this room
          </Link>
        </div>
      )}
      <ConfirmSheet roomId={roomId} stat={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
