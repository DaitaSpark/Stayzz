import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { animate, motion } from 'framer-motion';
import { ArrowRight, CalendarClock, PartyPopper, Trophy } from 'lucide-react';
import type { SubmitResult } from '@/data/types';
import { BadgeCard } from '@/components/BadgeCard';
import { Button } from '@/components/Button';
import { LevelProgress } from '@/components/LevelProgress';
import { badgeById } from '@/data/seed/gamification';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useUserStore } from '@/store/userStore';
import * as repo from '@/data/repo';
import { Confetti } from './Confetti';
import { TopBar } from '@/components/TopBar';

interface SuccessState {
  result: SubmitResult;
  pointsBefore: number;
}

/** Report success: confetti, points count-up, level progress, level-up + badge cards. */
export default function ReportSuccessScreen() {
  const loc = useLocation();
  const navigate = useNavigate();
  const st = loc.state as SuccessState | null;
  const reduce = useReducedMotion();
  const points = useUserStore((s) => s.points);
  const [shown, setShown] = useState(reduce ? st?.result.pointsEarned ?? 0 : 0);
  useEffect(() => {
    if (!st || reduce) return;
    const c = animate(0, st.result.pointsEarned, { duration: 0.9, delay: 0.2, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v)) });
    return () => c.stop();
  }, [st, reduce]);
  if (!st) return <Navigate to="/me/reports" replace />;
  const { result, pointsBefore } = st;
  const room = repo.getRoomNow(result.report.roomId);
  const scheduled = result.report.status === 'scheduled';
  return (
    <>
    <TopBar brand title="Rating submitted" />
    <div className="relative min-h-dvh overflow-hidden px-4 pb-10 pt-6">
      {!reduce && <Confetti />}
      <h1 className="sr-only">Rating submitted</h1>
      <div className="text-center">
        <PartyPopper className="mx-auto h-12 w-12 text-brand" aria-hidden />
        <p className="mt-3 text-[17px] font-semibold">Thanks! Your rating is in.</p>
        <motion.p
          className="tnum font-display text-[64px] font-extrabold leading-none text-brand"
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          aria-label={`Plus ${result.pointsEarned} points`}
        >
          +{shown} pts
        </motion.p>
        <ul className="mx-auto mt-3 max-w-[280px] space-y-0.5 text-[13px] text-ink-2">
          {result.breakdown.map((l) => (
            <li key={l.label} className="flex justify-between"><span>{l.label}</span><span className="tnum">+{l.points}</span></li>
          ))}
        </ul>
      </div>
      <div className="card mt-6 p-4">
        <LevelProgress points={points} from={pointsBefore} />
      </div>
      {result.levelUp && (
        <motion.div initial={reduce ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.2 }} className="mt-3 flex items-center gap-3 rounded-card bg-night p-4 text-white">
          <Trophy className="h-8 w-8 shrink-0 text-bad" aria-hidden />
          <p className="text-[17px]">You’re now a <strong>{result.levelUp}</strong>!</p>
        </motion.div>
      )}
      {result.newBadges.map((b) =>
        badgeById[b] ? (
          <motion.div key={b} className="mt-3" initial={reduce ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.4 }}>
            <p className="mb-1 text-micro-up text-ink-2">New badge unlocked</p>
            <BadgeCard badge={badgeById[b]} earned variant="row" />
          </motion.div>
        ) : null,
      )}
      {scheduled ? (
        <p className="mt-5 flex items-start gap-2 rounded-card bg-brand-soft p-4 text-[14px]">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Your rating on Room {room?.room.number} is scheduled. It goes live after checkout — we never show who’s in a room.
        </p>
      ) : (
        <Link to={`/room/${result.report.roomId}`} className="mt-5 flex min-h-[56px] items-center justify-between gap-2 rounded-card bg-surface p-4 font-semibold text-brand shadow-card">
          See how your rating changed Room {room?.room.number}
          <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
        </Link>
      )}
      <div className="mt-6 space-y-2">
        <Button block size="lg" variant="secondary" onClick={() => navigate('/report', { replace: true })}>Rate another room</Button>
        <Button block size="lg" onClick={() => navigate('/', { replace: true })}>Done</Button>
      </div>
    </div>
    </>
  );
}
