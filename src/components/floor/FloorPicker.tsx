import { useEffect, useRef } from 'react';
import { scoreBand } from '@/data/scoring';
import { bandMeta } from '../verdict';
import { cn } from '@/lib/cn';

/** Horizontal floor numbers with a small dot for each floor's average score. */
export function FloorPicker({ floors, value, onChange }: { floors: Array<{ floor: number; score: number | null }>; value: number; onChange: (f: number) => void }) {
  const refs = useRef(new Map<number, HTMLButtonElement>());
  useEffect(() => {
    refs.current.get(value)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [value]);
  const move = (dir: number) => {
    const i = floors.findIndex((f) => f.floor === value);
    const next = floors[Math.max(0, Math.min(floors.length - 1, i + dir))];
    if (next) {
      onChange(next.floor);
      refs.current.get(next.floor)?.focus();
    }
  };
  return (
    <div role="radiogroup" aria-label="Floor" className="scroll-x gap-2 py-1">
      {floors.map((f) => {
        const active = f.floor === value;
        const m = bandMeta(scoreBand(f.score));
        return (
          <button
            key={f.floor}
            ref={(el) => { if (el) refs.current.set(f.floor, el); }}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`Floor ${f.floor}, average ${f.score === null ? 'no data' : `${f.score}, ${m.label}`}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(f.floor)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
              if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
            }}
            className={cn(
              'flex h-14 w-12 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border font-display text-[17px] font-bold transition',
              active ? 'border-transparent bg-brand bg-brand-grad text-white shadow-raised -translate-y-0.5' : 'border-transparent bg-surface bg-surface-grad text-ink shadow-key hover:-translate-y-0.5',
            )}
          >
            {f.floor}
            <span className={cn('h-2 w-2 rounded-full', m.fill, active && 'ring-2 ring-white')} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
