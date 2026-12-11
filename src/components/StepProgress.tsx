import { cn } from '@/lib/cn';

/** Segmented progress bar for multi-step flows. */
export function StepProgress({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step} aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors', i < step ? 'bg-brand' : 'bg-line')} />
      ))}
    </div>
  );
}
