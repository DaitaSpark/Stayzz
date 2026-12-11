import { useNavigate } from 'react-router-dom';
import { ClipboardList, Trash2 } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { Section } from '@/components/Section';
import { MyReportRow } from '@/components/MyReportRow';
import { ReportStatusPill } from '@/components/ReportStatusPill';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { Button } from '@/components/Button';
import { useRepo } from '@/lib/useAsync';
import { timeAgo } from '@/lib/dates';
import { useUserStore, type SavedDraft } from '@/store/userStore';
import * as repo from '@/data/repo';

/** My reports: drafts (resume/delete), then live + scheduled reports. */
export default function MyReportsScreen() {
  const navigate = useNavigate();
  const reports = useRepo(() => repo.listMyReports(), []);
  const saved = useUserStore((s) => s.savedDrafts);
  const current = useUserStore((s) => s.draft);
  const resume = useUserStore((s) => s.resumeDraft);
  const del = useUserStore((s) => s.deleteSavedDraft);
  const drafts: SavedDraft[] = [...(current?.hotelId ? [{ id: 'current', draft: current, updatedAt: new Date().toISOString() }] : []), ...saved];
  const open = (id: string) => {
    if (id !== 'current') {
      const cur = useUserStore.getState().draft;
      if (cur?.hotelId) useUserStore.getState().saveDraft();
      resume(id);
    }
    navigate('/report');
  };
  return (
    <>
      <TopBar title="My reports" />
      <div className="space-y-6 p-4">
        <h1 className="sr-only">My reports</h1>
        {drafts.length > 0 && (
          <Section title="Drafts">
            <ul className="space-y-2">
              {drafts.map((d) => {
                const h = d.draft.hotelId ? repo.getHotelNow(d.draft.hotelId) : undefined;
                return (
                  <li key={d.id} className="flex items-center gap-3 rounded-card bg-surface p-4 shadow-card">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{d.draft.roomNumber ? `Room ${d.draft.roomNumber}` : 'Room not chosen'}</p>
                      <p className="truncate text-[13px] text-ink-2">{h?.name ?? 'No hotel yet'} · {d.id === 'current' ? 'in progress' : `saved ${timeAgo(d.updatedAt)}`}</p>
                      <div className="mt-1.5"><ReportStatusPill status="draft" /></div>
                    </div>
                    <Button size="sm" onClick={() => open(d.id)}>Resume</Button>
                    {d.id !== 'current' && (
                      <button type="button" onClick={() => del(d.id)} aria-label={`Delete draft for room ${d.draft.roomNumber ?? ''}`} className="grid h-11 w-11 place-items-center rounded-full text-ugly-ink hover:bg-ugly-soft">
                        <Trash2 className="h-5 w-5" aria-hidden />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </Section>
        )}
        <Section title="Submitted">
          {!reports.data ? (
            <div className="space-y-2">{[0, 1].map((i) => <Skeleton key={i} className="h-20 rounded-card" />)}</div>
          ) : reports.data.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No reports yet" body="Your first report earns +20 pts and a badge." />
          ) : (
            <ul className="space-y-2">{reports.data.map((r) => <li key={r.id}><MyReportRow report={r} /></li>)}</ul>
          )}
        </Section>
      </div>
    </>
  );
}
