import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Send, X } from 'lucide-react';
import { StepProgress } from '@/components/StepProgress';
import { Button } from '@/components/Button';
import { useToast } from '@/components/useToast';
import { emptyDraft, useUserStore } from '@/store/userStore';
import { useRewards, useUserSnap } from '@/lib/useRewards';
import { monthKey } from '@/lib/dates';
import { useReducedMotion } from '@/lib/useReducedMotion';
import * as repo from '@/data/repo';
import type { ReportDraft } from '@/data/types';
import { STEPS } from './steps';
import { CloseSheet } from './CloseSheet';

/** Build the starting draft + step from the URL (docs/05 → Entry points). */
function initial(params: URLSearchParams, current: ReportDraft | null): { draft: ReportDraft; step: number } {
  const base = { stayMonth: monthKey(new Date()) };
  const roomId = params.get('roomId');
  const hotelId = params.get('hotelId');
  if (roomId) {
    const s = repo.getRoomNow(roomId);
    if (s) return { draft: emptyDraft({ ...base, hotelId: s.room.hotelId, roomNumber: s.room.number }), step: 2 };
  }
  if (hotelId && repo.getHotelNow(hotelId)) {
    const room = params.get('room') ?? undefined;
    const stayingNow = params.get('stay') === '1';
    return { draft: emptyDraft({ ...base, hotelId, roomNumber: room, stayingNow }), step: room ? 2 : 1 };
  }
  if (current) {
    const first = STEPS.findIndex((s) => !s.valid(current));
    return { draft: { ...base, ...current }, step: first === -1 ? STEPS.length - 1 : first };
  }
  return { draft: emptyDraft(base), step: 0 };
}

/** S7 — The Good / Bad / Ugly report flow (full-screen, 7 steps). */
export default function ReportScreen() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const stored = useUserStore((s) => s.draft);
  const setDraft = useUserStore((s) => s.setDraft);
  const pushRecent = useUserStore((s) => s.pushRecentHotel);
  const [init] = useState(() => initial(params, stored));
  const [step, setStep] = useState(init.step);
  const [closing, setClosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const draft = ready && stored ? stored : init.draft;
  const snap = useUserSnap();
  const reward = useRewards();
  const toast = useToast();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const [dir, setDir] = useState(1);

  useEffect(() => {
    setDraft(init.draft);
    setReady(true);
  }, [init, setDraft]);
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const def = STEPS[step];
  const valid = def.valid(draft);
  const update = (patch: Partial<ReportDraft>) => setDraft({ ...useUserStore.getState().draft ?? draft, ...patch });
  const next = () => {
    setDir(1);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };
  const back = () => {
    if (step === 0) return requestClose();
    setDir(-1);
    setStep((s) => s - 1);
  };
  const dirty = !!draft.hotelId;
  const leave = () => (window.history.length > 1 ? navigate(-1) : navigate('/'));
  function requestClose() {
    if (dirty) setClosing(true);
    else {
      setDraft(null);
      leave();
    }
  }

  const submit = async () => {
    setBusy(true);
    try {
      const res = await repo.submitReport(draft, snap);
      const pointsBefore = useUserStore.getState().points;
      reward(res);
      if (draft.hotelId) pushRecent(draft.hotelId);
      setDraft(null);
      navigate('/report/success', { replace: true, state: { result: res, pointsBefore } });
    } catch (e) {
      toast.show(e instanceof Error ? e.message : 'Could not submit', { tone: 'ugly' });
      setBusy(false);
    }
  };

  const Step = def.Component;
  const verdictVariant = draft.verdict ?? 'primary';
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="sticky top-0 z-20 bg-canvas/95 px-4 pb-3 pt-3 backdrop-blur">
        <div className="mb-3 flex items-center gap-2">
          <button type="button" onClick={requestClose} aria-label="Close report" className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface">
            <X className="h-6 w-6" aria-hidden />
          </button>
          <p className="flex-1 text-center text-[13px] font-semibold text-ink-2">Step {step + 1} of {STEPS.length}</p>
          <span className="w-11" />
        </div>
        <StepProgress step={step + 1} total={STEPS.length} />
        <h1 ref={headingRef} tabIndex={-1} className="mt-4 font-display text-h1 font-bold outline-none">{def.title}</h1>
      </header>
      <div className="flex-1 px-4 pb-32 pt-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={reduce ? false : { x: 24 * dir, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduce ? { opacity: 1, transition: { duration: 0 } } : { x: -24 * dir, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Step draft={draft} update={update} next={next} />
          </motion.div>
        </AnimatePresence>
      </div>
      <footer className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-app border-t border-line bg-surface/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {def.optional && (
          <button type="button" onClick={next} className="mb-2 block w-full text-center text-[14px] font-semibold text-brand">Skip this step</button>
        )}
        <div className="flex gap-3">
          <Button variant="secondary" size="lg" onClick={back} icon={<ArrowLeft className="h-5 w-5" aria-hidden />} aria-label={step === 0 ? 'Cancel' : 'Back'}>
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>
          {step < STEPS.length - 1 ? (
            <Button size="lg" block disabled={!valid} onClick={next}>Next</Button>
          ) : (
            <Button size="lg" block variant={verdictVariant} loading={busy} onClick={submit} icon={<Send className="h-5 w-5" aria-hidden />}>Submit report</Button>
          )}
        </div>
      </footer>
      <CloseSheet
        open={closing}
        onClose={() => setClosing(false)}
        onDiscard={() => { setDraft(null); leave(); }}
        onSave={() => { useUserStore.getState().saveDraft(); toast.show('Draft saved to My reports'); leave(); }}
      />
    </div>
  );
}
