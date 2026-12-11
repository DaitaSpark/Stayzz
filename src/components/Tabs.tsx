import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';

/** Sticky in-page tabs (Hotel page). Arrow keys move between tabs. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  idPrefix,
}: {
  tabs: Array<{ id: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
  idPrefix: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };
  return (
    <div className="sticky top-14 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div role="tablist" aria-label={label} className="scroll-x gap-1 px-2 pb-0">
        {tabs.map((t, i) => {
          const active = t.id === value;
          return (
            <button
              key={t.id}
              ref={(el) => (refs.current[i] = el)}
              id={`${idPrefix}-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls={`${idPrefix}-panel-${t.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(t.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                'relative min-h-[48px] shrink-0 whitespace-nowrap px-3 text-[14px] font-semibold transition',
                active ? 'text-brand' : 'text-ink-2 hover:text-ink',
              )}
            >
              {t.label}
              {active && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-brand" aria-hidden />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
