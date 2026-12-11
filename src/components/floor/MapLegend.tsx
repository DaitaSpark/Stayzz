import { VERDICT } from '../verdict';
import { cn } from '@/lib/cn';

/** Legend: Good / Bad / Ugly / No data — icon + color + label. */
export function MapLegend({ lensLabel }: { lensLabel: string }) {
  return (
    <div className="rounded-2xl bg-surface p-3 shadow-card">
      <p className="mb-2 text-micro-up text-ink-2">{lensLabel === 'Overall' ? 'Overall score' : `${lensLabel} score`}</p>
      <ul className="grid grid-cols-2 gap-2 text-[13px] font-semibold">
        {(['good', 'bad', 'ugly', 'none'] as const).map((v) => {
          const m = VERDICT[v];
          const Icon = m.icon;
          return (
            <li key={v} className="flex items-center gap-2">
              <span className={cn('flex h-6 w-6 items-center justify-center rounded-md', v === 'none' ? 'border-2 border-dashed border-neutral bg-surface text-ink-2' : v === 'good' ? 'bg-good-ink text-white' : v === 'ugly' ? 'bg-ugly-ink text-white' : 'bg-bad text-ink')}>
                <Icon className="h-3.5 w-3.5" aria-hidden strokeWidth={2.5} />
              </span>
              {v === 'none' ? 'No data' : m.label}
              <span className="font-normal text-ink-2">{v === 'good' ? '75+' : v === 'bad' ? '45–74' : v === 'ugly' ? '0–44' : ''}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
