import type { Verdict } from '@/data/types';
import { VERDICT } from './verdict';
import { cn } from '@/lib/cn';

/** Icon + label + color pill: GOOD / BAD / UGLY (never color alone). */
export function VerdictBadge({
  verdict,
  size = 'md',
  tone = 'solid',
  emoji,
  className,
}: {
  verdict: Verdict | null;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'solid' | 'soft';
  emoji?: boolean;
  className?: string;
}) {
  const m = VERDICT[verdict ?? 'none'];
  const Icon = m.icon;
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full font-semibold uppercase tracking-[0.06em]',
        tone === 'solid' ? m.solid : m.soft,
        size === 'sm' && 'px-2 py-0.5 text-[11px]',
        size === 'md' && 'px-2.5 py-1 text-[12px]',
        size === 'lg' && 'px-3.5 py-1.5 text-[15px]',
        className,
      )}
    >
      {emoji ? <span aria-hidden>{m.emoji}</span> : <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden strokeWidth={2.25} />}
      {m.label}
    </span>
  );
}
