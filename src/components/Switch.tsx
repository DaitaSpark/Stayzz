import { useId } from 'react';
import { cn } from '@/lib/cn';

/** Labelled on/off switch (role="switch"); state shown by knob position + "On/Off" text, not color alone. */
export function Switch({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-[56px] items-center gap-3 px-4 py-2">
      <div className="min-w-0 flex-1">
        <p id={id} className="font-semibold">{label}</p>
        {description && <p className="text-[13px] text-ink-2">{description}</p>}
      </div>
      <span className="text-[12px] font-semibold text-ink-2" aria-hidden>{checked ? 'On' : 'Off'}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className={cn('relative h-8 w-14 shrink-0 rounded-full transition-colors', checked ? 'bg-brand' : 'bg-neutral')}
      >
        <span className={cn('absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-[left]', checked ? 'left-7' : 'left-1')} />
      </button>
    </div>
  );
}
