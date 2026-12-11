import { CalendarClock, CircleCheck, PencilLine } from 'lucide-react';
import { cn } from '@/lib/cn';

export type MyReportStatus = 'live' | 'scheduled' | 'draft';

const META: Record<MyReportStatus, { label: string; cls: string; Icon: typeof CircleCheck }> = {
  live: { label: 'Live', cls: 'bg-good-soft text-good-ink', Icon: CircleCheck },
  scheduled: { label: 'Scheduled after checkout', cls: 'bg-brand-soft text-brand-ink', Icon: CalendarClock },
  draft: { label: 'Draft', cls: 'bg-line text-ink-2', Icon: PencilLine },
};

/** Status pill for the user's own reports (icon + label, never color alone). */
export function ReportStatusPill({ status }: { status: MyReportStatus }) {
  const m = META[status];
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold', m.cls)}>
      <m.Icon className="h-3.5 w-3.5" aria-hidden />
      {m.label}
    </span>
  );
}
