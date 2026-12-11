import { Clock } from 'lucide-react';
import { daysBetween, timeAgo } from '@/lib/dates';
import { cn } from '@/lib/cn';

/** "Last reported 3 weeks ago" — fades as it ages. */
export function FreshnessLabel({ date, prefix = 'Last reported', className }: { date: string | null; prefix?: string; className?: string }) {
  if (!date) return <span className={cn('text-ink-2', className)}>No reports yet</span>;
  const age = daysBetween(date, new Date());
  return (
    <span className={cn('inline-flex items-center gap-1', age < 45 ? 'text-ink-2' : 'text-ink-3', age > 365 && 'italic', className)}>
      <Clock className="h-3.5 w-3.5" aria-hidden />
      {prefix} {timeAgo(date)}
    </span>
  );
}
