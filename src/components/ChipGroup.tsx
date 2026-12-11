import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ChipOption<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
}

/** Multi- or single-select chips with an optional max. */
export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  max,
  single,
  label,
  className,
}: {
  options: ChipOption<T>[];
  value: T[];
  onChange: (v: T[]) => void;
  max?: number;
  single?: boolean;
  label: string;
  className?: string;
}) {
  const toggle = (v: T) => {
    if (single) return onChange(value.includes(v) ? [] : [v]);
    if (value.includes(v)) return onChange(value.filter((x) => x !== v));
    if (max && value.length >= max) return;
    onChange([...value, v]);
  };
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((o) => {
        const on = value.includes(o.value);
        const disabled = !on && !!max && value.length >= max && !single;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={() => toggle(o.value)}
            className={cn(
              'inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition',
              on ? 'border-brand/40 bg-brand-soft text-brand-ink shadow-[inset_0_1px_0_#fff,0_4px_12px_-4px_rgba(91,75,255,0.45)]' : 'border-transparent bg-surface bg-surface-grad text-ink-2 shadow-key hover:text-ink',
              'active:translate-y-px',
              disabled && 'opacity-40',
            )}
          >
            {on ? <Check className="h-3.5 w-3.5" aria-hidden strokeWidth={2.5} /> : o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
