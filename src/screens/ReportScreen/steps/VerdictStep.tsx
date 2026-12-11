import { useEffect, useRef } from 'react';
import { VerdictPicker } from '@/components/VerdictPicker';
import type { StepProps } from './types';

/** Step 3 — The verdict. Auto-advances 300ms after a pick. */
export function VerdictStep({ draft, update, next }: StepProps) {
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <VerdictPicker
      value={draft.verdict}
      onChange={(v) => {
        update({ verdict: v });
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(next, 300);
      }}
    />
  );
}
