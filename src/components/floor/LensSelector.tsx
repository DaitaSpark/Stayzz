import { useRef } from 'react';
import type { Lens } from '@/data/types';
import { cn } from '@/lib/cn';
import { LENSES } from './lenses';



/** Lens: recolor the floor plan by one category. Radio group with arrow keys. */
export function LensSelector({ value, onChange }: { value: Lens; onChange: (l: Lens) => void }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  return (
    <div role="radiogroup" aria-label="Map lens" className="scroll-x gap-2 py-1">
      {LENSES.map((l, i) => {
        const active = l.value === value;
        return (
          <button
            key={l.value}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(l.value)}
            onKeyDown={(e) => {
              const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const n = (i + d + LENSES.length) % LENSES.length;
              onChange(LENSES[n].value);
              refs.current[n]?.focus();
            }}
            className={cn(
              'inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition',
              active ? 'border-transparent bg-ink bg-night-grad text-white shadow-raised-sm' : 'border-transparent bg-surface bg-surface-grad text-ink-2 shadow-key hover:text-ink',
            )}
          >
            <l.icon className="h-4 w-4" aria-hidden />
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
