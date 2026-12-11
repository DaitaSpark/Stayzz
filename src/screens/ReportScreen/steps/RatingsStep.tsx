import { Star } from 'lucide-react';
import type { Category, Rating } from '@/data/types';
import { RatingPips } from '@/components/RatingPips';
import { allCategories, categoryLabels } from '@/data/seed/gamification';
import { categoryIcon } from '@/components/iconMaps';
import { useUserStore } from '@/store/userStore';
import type { StepProps } from './types';

/** Step 5 — Rate the details (optional). Priority categories first with ★. */
export function RatingsStep({ draft, update }: StepProps) {
  const priorities = useUserStore((s) => s.priorities);
  const order: Category[] = [...priorities, ...allCategories.filter((c) => !priorities.includes(c))];
  const set = (c: Category, v: Rating | undefined) => {
    const ratings = { ...draft.ratings };
    if (v === undefined) delete ratings[c];
    else ratings[c] = v;
    update({ ratings });
  };
  return (
    <div className="space-y-2">
      <p className="mb-3 text-ink-2">1 = awful, 5 = perfect. Leave any blank — unrated isn’t counted.</p>
      {order.map((c) => {
        const Icon = categoryIcon[c];
        const pr = priorities.includes(c);
        return (
          <RatingPips
            key={c}
            label={categoryLabels[c]}
            priority={pr}
            icon={<span className="flex items-center gap-1"><Icon className="h-5 w-5" aria-hidden />{pr && <Star className="h-3.5 w-3.5 fill-brand text-brand" aria-label="Your priority" />}</span>}
            value={draft.ratings[c]}
            onChange={(v) => set(c, v)}
          />
        );
      })}
    </div>
  );
}
