import { motion } from 'framer-motion';
import { levelFor } from '@/data/rewards';
import { useReducedMotion } from '@/lib/useReducedMotion';

/** Level name + progress bar to the next level ("Room Scout · 340 / 500 pts"). Animates from `from` when given. */
export function LevelProgress({ points, from, onDark }: { points: number; from?: number; onDark?: boolean }) {
  const reduce = useReducedMotion();
  const info = levelFor(points);
  const start = from !== undefined && levelFor(from).index === info.index ? levelFor(from).progress : 0;
  return (
    <div>
      <div className={`mb-1.5 flex justify-between text-[13px] ${onDark ? 'text-white/90' : 'text-ink-2'}`}>
        <span className="font-semibold">{info.level.name}</span>
        <span className="tnum">{info.next ? `${points.toLocaleString()} / ${info.next.min.toLocaleString()} pts` : `${points.toLocaleString()} pts · max level`}</span>
      </div>
      <div
        className={`h-2.5 overflow-hidden rounded-full ${onDark ? 'bg-white/25' : 'bg-line'}`}
        role="progressbar"
        aria-label={info.next ? `Progress to ${info.next.name}` : 'Max level'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(info.progress * 100)}
      >
        <motion.div
          className={`h-full rounded-full ${onDark ? 'bg-white' : 'bg-brand'}`}
          initial={{ width: `${(reduce ? info.progress : start) * 100}%` }}
          animate={{ width: `${info.progress * 100}%` }}
          transition={{ duration: reduce ? 0 : 1, delay: reduce ? 0 : 0.4, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
