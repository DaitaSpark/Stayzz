import { Star } from 'lucide-react';
import type { Category } from '@/data/types';
import { categoryLabels } from '@/data/seed/gamification';
import { categoryIcon } from './iconMaps';
import { cn } from '@/lib/cn';

/** Category label + 1–5 bar + number; ★ when it's one of the user's priorities. */
export function CategoryBar({ category, value, priority }: { category: Category; value: number | null; priority?: boolean }) {
  const Icon = categoryIcon[category];
  const fill = value === null ? '' : value >= 4 ? 'bg-good' : value >= 3 ? 'bg-bad' : 'bg-ugly';
  return (
    <div className="flex items-center gap-3">
      <span className="flex w-[120px] shrink-0 items-center gap-1.5 text-[14px] font-medium">
        <Icon className="h-4 w-4 text-ink-2" aria-hidden />
        {categoryLabels[category]}
        {priority && (
          <>
            <Star className="h-3.5 w-3.5 fill-bad text-bad-ink" aria-hidden />
            <span className="sr-only">(your priority)</span>
          </>
        )}
      </span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
        {value !== null && <div className={cn('h-full rounded-full', fill)} style={{ width: `${(value / 5) * 100}%` }} />}
      </div>
      <span className="tnum w-12 text-right text-[14px] font-semibold">
        {value === null ? <span className="text-ink-3">—</span> : value.toFixed(1)}
        <span className="sr-only"> out of 5</span>
      </span>
    </div>
  );
}
