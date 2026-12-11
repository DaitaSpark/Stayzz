import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, HelpCircle, RotateCcw, Settings } from 'lucide-react';
import type { Category } from '@/data/types';
import { StatTile } from '@/components/StatTile';
import { Section } from '@/components/Section';
import { BadgeCard } from '@/components/BadgeCard';
import { MyReportRow } from '@/components/MyReportRow';
import { ChipGroup } from '@/components/ChipGroup';
import { Skeleton } from '@/components/Skeleton';
import { ResetDemoSheet } from '@/components/ResetDemoSheet';
import { ReportStatusPill } from '@/components/ReportStatusPill';
import { allCategories, badges, categoryLabels } from '@/data/seed/gamification';
import { useRepo } from '@/lib/useAsync';
import { useUserStore } from '@/store/userStore';
import * as repo from '@/data/repo';
import { ProfileHeader } from './ProfileHeader';
import { TopBar } from '@/components/TopBar';

/** S10 — Me / Profile. */
export default function MeScreen() {
  const earned = useUserStore((s) => s.badges);
  const priorities = useUserStore((s) => s.priorities);
  const setPriorities = useUserStore((s) => s.setPriorities);
  const drafts = useUserStore((s) => s.savedDrafts.length + (s.draft?.hotelId ? 1 : 0));
  const stats = useRepo(() => repo.myStats(), []);
  const reports = useRepo(() => repo.listMyReports(), []);
  const [resetOpen, setResetOpen] = useState(false);
  const shownBadges = [...earned.map((id) => badges.find((b) => b.id === id)!).filter(Boolean).reverse(), ...badges.filter((b) => !earned.includes(b.id))].slice(0, 6);
  return (
    <>
      <TopBar brand title="Me" />
      <ProfileHeader />
      <div className="space-y-7 p-4">
        <div className="-mt-1 grid grid-cols-4 gap-2" aria-label="Your stats">
          {stats.data ? (
            <>
              <StatTile value={stats.data.reports} label="Ratings" />
              <StatTile value={stats.data.confirmations} label="Confirms" />
              <StatTile value={stats.data.helpful} label="Helpful" />
              <StatTile value={stats.data.cities} label="Cities" />
            </>
          ) : (
            [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-2xl" />)
          )}
        </div>
        <Section title="Badges" to="/me/badges" linkLabel={`All ${badges.length}`}>
          <div className="grid grid-cols-3 gap-2">{shownBadges.map((b) => <BadgeCard key={b.id} badge={b} earned={earned.includes(b.id)} />)}</div>
        </Section>
        <Section title="My ratings" to="/me/reports">
          {!reports.data ? (
            <Skeleton className="h-20 rounded-card" />
          ) : (
            <ul className="space-y-2">
              {reports.data.slice(0, 3).map((r) => <li key={r.id}><MyReportRow report={r} /></li>)}
              {drafts > 0 && (
                <li>
                  <Link to="/me/reports" className="flex items-center justify-between rounded-card bg-surface p-4 shadow-card">
                    <span className="font-semibold">{drafts} unfinished draft{drafts > 1 ? 's' : ''}</span>
                    <ReportStatusPill status="draft" />
                  </Link>
                </li>
              )}
            </ul>
          )}
        </Section>
        <Section title="My priorities">
          <p className="mb-2 text-[13px] text-ink-2">Pick up to 3. They shape “For you” sorting and the default floor-map lens.</p>
          <ChipGroup<Category> label="My priorities" max={3} value={priorities} onChange={setPriorities} options={allCategories.map((c) => ({ value: c, label: categoryLabels[c] }))} />
        </Section>
        <nav aria-label="More" className="overflow-hidden rounded-card bg-surface shadow-card">
          <Link to="/settings" className="flex min-h-[56px] items-center gap-3 border-b border-line px-4"><Settings className="h-5 w-5 text-ink-2" aria-hidden /><span className="flex-1 font-semibold">Settings</span><ChevronRight className="h-5 w-5 text-ink-3" aria-hidden /></Link>
          <Link to="/onboarding?replay=1" className="flex min-h-[56px] items-center gap-3 border-b border-line px-4"><HelpCircle className="h-5 w-5 text-ink-2" aria-hidden /><span className="flex-1 font-semibold">How Stayzz works</span><ChevronRight className="h-5 w-5 text-ink-3" aria-hidden /></Link>
          <button type="button" onClick={() => setResetOpen(true)} className="flex min-h-[56px] w-full items-center gap-3 px-4 text-left"><RotateCcw className="h-5 w-5 text-ugly-ink" aria-hidden /><span className="flex-1 font-semibold text-ugly-ink">Reset demo data</span></button>
        </nav>
      </div>
      <ResetDemoSheet open={resetOpen} onClose={() => setResetOpen(false)} />
    </>
  );
}
