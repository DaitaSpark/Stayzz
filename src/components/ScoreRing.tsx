import { motion } from 'framer-motion';
import { scoreBand } from '@/data/scoring';
import { bandMeta } from './verdict';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/cn';

const SIZES = { sm: { px: 44, stroke: 5, text: 'text-[14px]' }, md: { px: 60, stroke: 6, text: 'text-[19px]' }, lg: { px: 104, stroke: 9, text: 'text-[36px]' } };

/** 0–100 circular Stayzz score, colored by band; "—" when null. */
export function ScoreRing({ score, size = 'md', className }: { score: number | null; size?: keyof typeof SIZES; className?: string }) {
  const reduce = useReducedMotion();
  const { px, stroke, text } = SIZES[size];
  const r = (px - stroke) / 2;
  const c = 2 * Math.PI * r;
  const band = scoreBand(score);
  const meta = bandMeta(band);
  const frac = score === null ? 0 : score / 100;
  return (
    <div
      className={cn('relative inline-flex shrink-0 items-center justify-center rounded-full bg-surface-grad shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(20,18,43,0.08),0_6px_14px_-4px_rgba(58,45,214,0.28)]', className)}
      style={{ width: px, height: px }}
      role="img"
      aria-label={score === null ? 'No score yet' : `Stayzz score ${score} out of 100, ${meta.label}`}
    >
      <svg width={px} height={px} className="-rotate-90 overflow-visible" aria-hidden>
        <circle cx={px / 2} cy={px / 2} r={r} fill="none" stroke="#E9E6F6" strokeWidth={stroke} strokeDasharray={score === null ? '4 4' : undefined} />
        {score !== null && (
          <motion.circle
            cx={px / 2}
            cy={px / 2}
            r={r}
            fill="none"
            stroke={meta.hex}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            style={{ filter: `drop-shadow(0 0 ${stroke * 0.6}px ${meta.hex}99)` }}
            initial={{ strokeDashoffset: reduce ? c * (1 - frac) : c }}
            animate={{ strokeDashoffset: c * (1 - frac) }}
            transition={{ duration: reduce ? 0 : 0.6, ease: 'easeOut' }}
          />
        )}
      </svg>
      <span
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff_0%,#F6F4FF_60%,#ECE9FB_100%)] shadow-[inset_0_-2px_4px_rgba(58,45,214,0.10),0_1px_2px_rgba(20,18,43,0.10)]"
        style={{ inset: stroke * 1.6 }}
        aria-hidden
      />
      <span className={cn('tnum absolute font-display font-bold text-ink', text)} aria-hidden>
        {score ?? '—'}
      </span>
    </div>
  );
}
