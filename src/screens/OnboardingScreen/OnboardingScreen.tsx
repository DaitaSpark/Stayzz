import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Category } from '@/data/types';
import { Button } from '@/components/Button';
import { ChipGroup } from '@/components/ChipGroup';
import { Logo } from '@/components/Logo';
import { priorityChips } from '@/data/seed/gamification';
import { useSettingsStore } from '@/store/settingsStore';
import { useUserStore } from '@/store/userStore';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { cn } from '@/lib/cn';
import { FacadeArt, ScriptArt, VerdictsArt } from './Illustrations';

const CARDS = [
  { title: 'Not all rooms are equal.', sub: 'Same hotel. Same price. Very different night.', Art: FacadeArt },
  { title: 'The Good, the Bad & the Ugly.', sub: 'Real guests rate real room numbers.', Art: VerdictsArt },
  { title: 'Ask for the right room.', sub: 'Know which room to request before you check in.', Art: ScriptArt },
];

/** S0 — Onboarding: 3 swipeable cards, then a priorities picker. */
export default function OnboardingScreen() {
  const navigate = useNavigate();
  const loc = useLocation();
  const [params] = useSearchParams();
  const replay = params.get('replay') === '1';
  const from = (loc.state as { from?: string } | null)?.from;
  const reduce = useReducedMotion();
  const setSettings = useSettingsStore((s) => s.set);
  const priorities = useUserStore((s) => s.priorities);
  const setPriorities = useUserStore((s) => s.setPriorities);
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const last = CARDS.length; // index of the priorities page
  const go = (n: number) => {
    setDir(n > i ? 1 : -1);
    setI(Math.max(0, Math.min(last, n)));
  };
  const finish = () => {
    setSettings({ onboarded: true });
    if (replay) navigate(-1);
    else navigate(from && from !== '/onboarding' ? from : '/', { replace: true });
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(i + 1);
    else if (info.offset.x > 60) go(i - 1);
  };
  const card = CARDS[i];
  return (
    <div className="hero-windows relative flex min-h-dvh flex-col text-white">
      <div className="flex items-center justify-between px-4 pt-4">
        <Logo onDark />
        {i < last && <button type="button" onClick={() => go(last)} className="min-h-[44px] px-3 font-semibold text-white/90">Skip</button>}
      </div>
      <div className="relative flex flex-1 flex-col overflow-hidden px-6">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.section
            key={i}
            custom={dir}
            initial={reduce ? false : { x: 40 * dir, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { x: -40 * dir, opacity: 0 }}
            transition={{ duration: 0.22 }}
            drag={i < last && !reduce ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={onDragEnd}
            className="flex flex-1 flex-col justify-center py-6"
            aria-roledescription="slide"
            aria-label={`${Math.min(i + 1, last + 1)} of ${last + 1}`}
          >
            {card ? (
              <>
                <div className="mb-10 min-h-[260px] content-center"><card.Art /></div>
                <h1 className="font-display text-display leading-tight">{card.title}</h1>
                <p className="mt-3 text-[17px] text-white/85">{card.sub}</p>
              </>
            ) : (
              <div className="rounded-sheet bg-surface p-5 text-ink shadow-float">
                <h1 className="font-display text-h1">What matters most to you?</h1>
                <p className="mb-4 mt-1 text-ink-2">Pick up to 3. We’ll sort rooms for you.</p>
                <ChipGroup<Category> label="Your priorities" max={3} value={priorities} onChange={setPriorities} options={priorityChips.map((c) => ({ value: c.category, label: c.label }))} />
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>
      <div className="px-6 pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="mb-5 flex justify-center gap-2" role="tablist" aria-label="Onboarding pages">
          {Array.from({ length: last + 1 }, (_, n) => (
            <button key={n} type="button" role="tab" aria-selected={n === i} aria-label={`Page ${n + 1}`} onClick={() => go(n)} className="grid h-8 w-8 place-items-center">
              <span className={cn('block h-2 rounded-full transition-all', n === i ? 'w-6 bg-white' : 'w-2 bg-white/40')} />
            </button>
          ))}
        </div>
        {i < last - 1 ? (
          <Button block size="lg" variant="light" onClick={() => go(i + 1)} icon={<ArrowRight className="h-5 w-5" aria-hidden />}>Next</Button>
        ) : i === last - 1 ? (
          <Button block size="lg" variant="light" onClick={() => go(last)}>Pick my priorities</Button>
        ) : (
          <Button block size="lg" variant="light" onClick={finish}>{replay ? 'Done' : 'Start exploring'}</Button>
        )}
      </div>
    </div>
  );
}
