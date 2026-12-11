import { useState } from 'react';
import { Check, Plus, Users } from 'lucide-react';
import type { TagCategory, TagStat, Verdict } from '@/data/types';
import { tags, tagById, tagCategoryLabels, tagCategoryOrder } from '@/data/seed/tags';
import { TagChip } from './TagChip';
import { cn } from '@/lib/cn';

const SOFT_MAX = 8;

export interface TagPickerProps {
  verdict?: Verdict;
  existingTags: TagStat[];
  value: string[];
  onChange: (v: string[]) => void;
  agreed: string[];
  onAgreedChange: (v: string[]) => void;
  custom: string[];
  onCustomChange: (v: string[]) => void;
}

/**
 * Grouped sentiment tags. After Good, positive tags come first; after Bad/Ugly, negative first.
 * "Others said…" lets you agree with existing tags (counts as confirmations).
 */
export function TagPicker({ verdict, existingTags, value, onChange, agreed, onAgreedChange, custom, onCustomChange }: TagPickerProps) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const total = value.length + custom.length + agreed.filter((a) => !value.includes(a)).length;
  const full = total >= SOFT_MAX;
  const preferPositive = verdict === 'good';
  const toggle = (id: string) => {
    if (value.includes(id)) onChange(value.filter((x) => x !== id));
    else if (!full) onChange([...value, id]);
  };
  const others = existingTags.filter((t) => !t.likelyFixed).slice(0, 6);
  const order = [...tagCategoryOrder].sort((a, b) => relevance(b, preferPositive) - relevance(a, preferPositive));

  return (
    <div className="space-y-5">
      <p className="text-[13px] font-semibold text-ink-2" aria-live="polite">
        {total} selected{full ? ` · that’s plenty (max ${SOFT_MAX})` : ''}
      </p>
      {others.length > 0 && (
        <section aria-labelledby="others-h" className="rounded-card bg-brand-soft/60 p-4">
          <h3 id="others-h" className="mb-2 flex items-center gap-1.5 text-h3">
            <Users className="h-5 w-5 text-brand" aria-hidden /> Others said…
          </h3>
          <div className="flex flex-wrap gap-2">
            {others.map((t) => {
              const on = agreed.includes(t.tagId);
              return (
                <button
                  key={t.tagId}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && full}
                  onClick={() => onAgreedChange(on ? agreed.filter((x) => x !== t.tagId) : [...agreed, t.tagId])}
                  className={cn('inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold disabled:opacity-40', on ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink')}
                >
                  <Check className={cn('h-4 w-4', !on && 'text-ink-3')} aria-hidden />
                  {tagById[t.tagId]?.label} <span className="opacity-70">×{t.count}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[12px] text-ink-2">Tap ✓ to agree. Each counts as a confirmation (+5 pts, max 5).</p>
        </section>
      )}
      {order.map((cat) => {
        const list = tags
          .filter((t) => t.category === cat)
          .sort((a, b) => Number(b.sentiment === 'positive') - Number(a.sentiment === 'positive'))
          .sort((a, b) => (preferPositive ? 0 : Number(a.sentiment === 'positive') - Number(b.sentiment === 'positive')));
        return (
          <section key={cat} aria-labelledby={`cat-${cat}`}>
            <h3 id={`cat-${cat}`} className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-ink-2">{tagCategoryLabels[cat]}</h3>
            <div className="flex flex-wrap gap-2">
              {list.map((t) => (
                <TagChip key={t.id} tag={t.id} showTagIcon selected={value.includes(t.id) || agreed.includes(t.id)} onClick={() => (agreed.includes(t.id) ? onAgreedChange(agreed.filter((x) => x !== t.id)) : toggle(t.id))} />
              ))}
            </div>
          </section>
        );
      })}
      <section aria-label="Custom tags">
        <div className="flex flex-wrap gap-2">
          {custom.map((c) => (
            <TagChip key={c} tag={c} label={c} selected sentiment={preferPositive ? 'positive' : 'negative'} onClick={() => onCustomChange(custom.filter((x) => x !== c))} />
          ))}
        </div>
        {adding ? (
          <form
            className="mt-2 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const t = text.trim().slice(0, 24);
              if (t && !custom.includes(t) && !full) onCustomChange([...custom, t]);
              setText('');
              setAdding(false);
            }}
          >
            <label className="sr-only" htmlFor="custom-tag">Custom tag</label>
            <input id="custom-tag" autoFocus maxLength={24} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Noisy minibar" className="h-11 flex-1 rounded-btn border border-line px-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/25" />
            <button type="submit" className="h-11 rounded-btn bg-brand bg-brand-grad shadow-raised transition active:translate-y-px active:shadow-pressed px-4 font-semibold text-white">Add</button>
          </form>
        ) : (
          <button type="button" disabled={full} onClick={() => setAdding(true)} className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-dashed border-ink-3 px-3.5 text-[13px] font-semibold text-ink-2 disabled:opacity-40">
            <Plus className="h-4 w-4" aria-hidden /> Something else
          </button>
        )}
      </section>
    </div>
  );
}

/** Categories with tags matching the preferred sentiment float up a little; noise & view lead. */
function relevance(cat: TagCategory, preferPositive: boolean): number {
  const base = 20 - tagCategoryOrder.indexOf(cat);
  if (cat === 'accessibility' || cat === 'location') return base - 5;
  return preferPositive && (cat === 'view' || cat === 'space') ? base + 3 : base;
}
