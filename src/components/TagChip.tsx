import { Check, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { Sentiment } from '@/data/types';
import { tagById } from '@/data/seed/tags';
import { NamedIcon } from './icons';
import { cn } from '@/lib/cn';

export interface TagChipProps {
  tag: string;
  count?: number;
  sentiment?: Sentiment;
  onClick?: () => void;
  selected?: boolean;
  likelyFixed?: boolean;
  /** Use the tag's own icon instead of the thumbs sentiment glyph. */
  showTagIcon?: boolean;
  size?: 'sm' | 'md';
  label?: string;
}

/** Tag pill: label + ×count, sentiment color AND icon. Button when clickable. */
export function TagChip({ tag, count, sentiment, onClick, selected, likelyFixed, showTagIcon, size = 'md', label }: TagChipProps) {
  const t = tagById[tag];
  const sent = sentiment ?? t?.sentiment ?? 'negative';
  const text = label ?? t?.label ?? tag;
  const Sent = sent === 'positive' ? ThumbsUp : ThumbsDown;
  const cls = cn(
    'inline-flex max-w-full items-center gap-1.5 rounded-full border font-medium transition',
    size === 'sm' ? 'min-h-[28px] px-2.5 text-[12px]' : 'min-h-[36px] px-3 text-[13px]',
    selected
      ? 'border-brand bg-brand-soft text-brand-ink ring-2 ring-brand/30'
      : likelyFixed
        ? 'border-line bg-canvas text-ink-2'
        : sent === 'positive'
          ? 'border-good/30 bg-good-soft text-good-ink'
          : 'border-ugly/25 bg-ugly-soft text-ugly-ink',
    onClick && 'shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_2px_6px_-2px_rgba(20,18,43,0.18)] hover:brightness-[0.97] active:translate-y-px active:shadow-none',
  );
  const content = (
    <>
      {selected ? (
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden strokeWidth={2.5} />
      ) : showTagIcon && t ? (
        <NamedIcon name={t.icon} className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Sent className="h-3.5 w-3.5 shrink-0" aria-hidden strokeWidth={2} />
      )}
      <span className={cn('truncate', likelyFixed && 'line-through')}>{text}</span>
      {count !== undefined && <span className="tnum font-semibold">×{count}</span>}
      {likelyFixed && <span className="rounded-full bg-good-soft px-1.5 text-[11px] font-semibold text-good-ink no-underline">Fixed?</span>}
      <span className="sr-only">
        {sent === 'positive' ? '(positive)' : '(negative)'}
        {likelyFixed ? ', likely fixed' : ''}
      </span>
    </>
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={selected} className={cls}>
        {content}
      </button>
    );
  }
  return <span className={cls}>{content}</span>;
}
