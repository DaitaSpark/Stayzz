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
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: px, height: px }}
      role="img"
      aria-label={score === null ? 'No score yet' : `Stayzz score ${score} out of 100, ${meta.label}`}
    >
      <svg width={px} height={px} className="-rotate-90" aria-hidden>
        <circle cx={px / 2} cy={px / 2} r={r} fill="white" stroke="#E6E4F0" strokeWidth={stroke} strokeDasharray={score === null ? '4 4' : undefined} />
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
            initial={{ strokeDashoffset: reduce ? c * (1 - frac) : c }}
            animate={{ strokeDashoffset: c * (1 - frac) }}
            transition={{ duration: reduce ? 0 : 0.6, ease: 'easeOut' }}
          />
        )}
      </svg>
      <span className={cn('tnum absolute font-display font-bold text-ink', text)} aria-hidden>
        {score ?? '—'}
      </span>
    </div>
  );
}
