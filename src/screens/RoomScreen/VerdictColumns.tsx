import type { TagStat } from '@/data/types';
import { TagChip } from '@/components/TagChip';
import { VERDICT } from '@/components/verdict';
import { cn } from '@/lib/cn';

/** The Good / The Bad / The Ugly — tag chips per verdict; each chip opens "Still true?". */
export function VerdictColumns({ cols, onTag }: { cols: Record<'good' | 'bad' | 'ugly', TagStat[]>; onTag: (t: TagStat) => void }) {
  return (
    <div className="grid gap-3">
      {(['good', 'bad', 'ugly'] as const).map((v) => {
        const m = VERDICT[v];
        const Icon = m.icon;
        return (
          <section key={v} className={cn('rounded-card p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_8px_20px_-10px_rgba(20,18,43,0.25)] ring-1 ring-white/60', m.soft)} aria-labelledby={`col-${v}`}>
            <h2 id={`col-${v}`} className="mb-2 flex items-center gap-1.5 text-h3">
              <Icon className="h-5 w-5" aria-hidden /> The {m.label}
            </h2>
            {cols[v].length === 0 ? (
              <p className="text-[14px] text-ink-2">Nothing reported.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {cols[v].slice(0, 6).map((t) => (
                  <TagChip key={t.tagId} tag={t.tagId} count={t.count} likelyFixed={t.likelyFixed} onClick={() => onTag(t)} />
                ))}
              </div>
            )}
          </section>
        );
      })}
      <p className="text-[12px] text-ink-2">Tap a tag to confirm it’s still true — or fixed.</p>
    </div>
  );
}
