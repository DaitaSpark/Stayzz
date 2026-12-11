import { motion } from 'framer-motion';
import type { Verdict } from '@/data/types';
import { VERDICT } from './verdict';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/cn';

/** Three big verdict cards (Report step 3). */
export function VerdictPicker({ value, onChange }: { value?: Verdict; onChange: (v: Verdict) => void }) {
  const reduce = useReducedMotion();
  return (
    <div role="radiogroup" aria-label="Your verdict" className="space-y-3">
      {(['good', 'bad', 'ugly'] as const).map((v) => {
        const m = VERDICT[v];
        const on = value === v;
        return (
          <motion.button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            animate={on && !reduce ? { scale: [1, 1.04, 1] } : { scale: 1 }}
            transition={{ duration: 0.25 }}
            className={cn(
              'relative flex w-full items-center gap-4 overflow-hidden rounded-card border-2 p-5 text-left transition-colors',
              on ? cn(m.solid, 'border-transparent shadow-float') : 'border-line bg-surface hover:border-ink-3',
            )}
          >
            <span className="text-[44px] leading-none" aria-hidden>{m.emoji}</span>
            <span>
              <span className="block font-display text-h1 uppercase tracking-wide">{m.label}</span>
              <span className={cn('block text-[15px]', on ? 'opacity-95' : 'text-ink-2')}>{m.meaning}</span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
