import { VERDICT } from './verdict';
import { pct } from '@/lib/format';
import { cn } from '@/lib/cn';

/** Stacked horizontal bar of Good / Bad / Ugly shares, with icon + label legend. */
export function VerdictBar({
  counts,
  compact,
  className,
}: {
  counts: { good: number; bad: number; ugly: number };
  compact?: boolean;
  className?: string;
}) {
  const total = counts.good + counts.bad + counts.ugly;
  const parts = (['good', 'bad', 'ugly'] as const).map((v) => ({ v, n: counts[v], p: pct(counts[v], total) }));
  const label = total
    ? parts.map((x) => `${x.p}% ${VERDICT[x.v].label}`).join(', ')
    : 'No ratings yet';
  return (
    <div className={cn('w-full', className)} role="img" aria-label={label}>
      <div className={cn('flex w-full overflow-hidden rounded-full bg-line', compact ? 'h-1.5' : 'h-2.5')} aria-hidden>
        {parts.map((x) => x.n > 0 && <div key={x.v} className={VERDICT[x.v].fill} style={{ width: `${(x.n / total) * 100}%` }} />)}
      </div>
      {!compact && total > 0 && (
        <div className="mt-1.5 flex gap-3 text-[12px] font-semibold" aria-hidden>
          {parts.map((x) => {
            const Icon = VERDICT[x.v].icon;
            return (
              <span key={x.v} className={cn('inline-flex items-center gap-1', VERDICT[x.v].text)}>
                <Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
                {x.p}% {VERDICT[x.v].label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
