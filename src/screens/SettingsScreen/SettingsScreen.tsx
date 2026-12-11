import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, RotateCcw } from 'lucide-react';
import type { Category } from '@/data/types';
import { TopBar } from '@/components/TopBar';
import { Switch } from '@/components/Switch';
import { SegmentedControl } from '@/components/SegmentedControl';
import { BottomSheet } from '@/components/BottomSheet';
import { ChipGroup } from '@/components/ChipGroup';
import { Button } from '@/components/Button';
import { ResetDemoSheet } from '@/components/ResetDemoSheet';
import { allCategories, categoryLabels } from '@/data/seed/gamification';
import { useSettingsStore } from '@/store/settingsStore';
import { useUserStore } from '@/store/userStore';

/** S11 — Settings. */
export default function SettingsScreen() {
  const s = useSettingsStore();
  const priorities = useUserStore((u) => u.priorities);
  const setPriorities = useUserStore((u) => u.setPriorities);
  const [prioOpen, setPrioOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const row = 'flex min-h-[56px] w-full items-center gap-3 border-t border-line px-4 text-left font-semibold';
  return (
    <>
      <TopBar title="Settings" />
      <div className="space-y-6 p-4">
        <h1 className="sr-only">Settings</h1>
        <section className="card p-4">
          <h2 className="mb-2 text-[13px] font-semibold text-ink-2">Room size units</h2>
          <SegmentedControl label="Units" value={s.units} onChange={(units) => s.set({ units })} options={[{ value: 'sqft', label: 'sq ft' }, { value: 'm2', label: 'm²' }]} />
        </section>
        <section className="card overflow-hidden">
          <Switch label="Show photos" description="Turn off to save data." checked={s.showPhotos} onChange={(showPhotos) => s.set({ showPhotos })} />
          <div className="border-t border-line">
            <Switch label="Reduce motion" description="Fewer animations (also follows your device setting)." checked={s.reduceMotion} onChange={(reduceMotion) => s.set({ reduceMotion })} />
          </div>
        </section>
        <section className="card overflow-hidden">
          <button type="button" onClick={() => setPrioOpen(true)} className={`${row} border-t-0`}>
            <span className="flex-1">Edit priorities<span className="block text-[13px] font-normal text-ink-2">{priorities.map((c) => categoryLabels[c]).join(' · ') || 'None'}</span></span>
            <ChevronRight className="h-5 w-5 text-ink-3" aria-hidden />
          </button>
          <Link to="/onboarding?replay=1" className={row}><span className="flex-1">Replay onboarding</span><ChevronRight className="h-5 w-5 text-ink-3" aria-hidden /></Link>
          <button type="button" onClick={() => setResetOpen(true)} className={`${row} text-ugly-ink`}>
            <RotateCcw className="h-5 w-5" aria-hidden /><span className="flex-1">Reset demo data</span>
          </button>
        </section>
        <p className="text-center text-[13px] text-ink-2">Stayzz demo · all hotels and guests are fictional.</p>
      </div>
      <BottomSheet open={prioOpen} onClose={() => setPrioOpen(false)} title="What matters most?">
        <p className="mb-3 text-ink-2">Pick up to 3.</p>
        <ChipGroup<Category> label="Priorities" max={3} value={priorities} onChange={setPriorities} options={allCategories.map((c) => ({ value: c, label: categoryLabels[c] }))} />
        <Button block size="lg" className="mt-5" onClick={() => setPrioOpen(false)}>Done</Button>
      </BottomSheet>
      <ResetDemoSheet open={resetOpen} onClose={() => setResetOpen(false)} />
    </>
  );
}
