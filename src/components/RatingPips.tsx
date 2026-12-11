import { useId, useRef } from 'react';
import type { Rating } from '@/data/types';
import { cn } from '@/lib/cn';

const FACES = ['😫', '🙁', '😐', '🙂', '😍'];
const WORDS = ['Awful', 'Poor', 'Okay', 'Good', 'Great'];

/** 1–5 rating with emoji faces. Radio group: arrow keys move; clicking the current value clears it. */
export function RatingPips({ value, onChange, label, icon, priority }: { value?: Rating; onChange: (v: Rating | undefined) => void; label: string; icon?: React.ReactNode; priority?: boolean }) {
  const id = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  return (
    <div className="flex items-center gap-2">
      <span id={id} className="flex w-[112px] shrink-0 items-center gap-1.5 text-[14px] font-medium">
        {icon}
        {label}
        {priority && <span className="text-bad-ink" aria-label="your priority">★</span>}
      </span>
      <div role="radiogroup" aria-labelledby={id} className="flex flex-1 justify-between">
        {[1, 2, 3, 4, 5].map((n, i) => {
          const on = value === n;
          return (
            <button
              key={n}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`${n} – ${WORDS[i]}`}
              tabIndex={on || (!value && n === 3) ? 0 : -1}
              onClick={() => onChange(on ? undefined : (n as Rating))}
              onKeyDown={(e) => {
                const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
                if (!d) return;
                e.preventDefault();
                const next = Math.max(1, Math.min(5, (value ?? 3) + d)) as Rating;
                onChange(next);
                refs.current[next - 1]?.focus();
              }}
              className={cn('flex h-11 w-11 items-center justify-center rounded-full text-[22px] transition', on ? 'scale-110 bg-brand-soft ring-2 ring-brand' : value ? 'opacity-40 grayscale' : 'opacity-70 hover:opacity-100')}
            >
              <span aria-hidden>{FACES[i]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
