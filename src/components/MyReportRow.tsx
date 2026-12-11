import { Link } from 'react-router-dom';
import type { ReportWithAuthor } from '@/data/types';
import { VerdictBadge } from './VerdictBadge';
import { ReportStatusPill } from './ReportStatusPill';
import { formatStayMonth } from '@/lib/dates';

/** One of my reports: room, hotel, stay month, verdict + status. */
export function MyReportRow({ report: r }: { report: ReportWithAuthor }) {
  return (
    <Link to={`/room/${r.roomId}`} className="flex items-center gap-3 rounded-card bg-surface p-4 shadow-card">
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">Room {r.room.number}</span>
        <span className="block truncate text-[13px] text-ink-2">{r.hotelName} · Stayed {formatStayMonth(r.stayMonth)}</span>
        <span className="mt-1.5 block"><ReportStatusPill status={r.status} /></span>
      </span>
      <VerdictBadge verdict={r.verdict} size="sm" />
    </Link>
  );
}
