import { Copy } from 'lucide-react';
import { VerdictBadge } from '@/components/VerdictBadge';

/** Card 1: hotel facade, one window glowing green, one red. */
export function FacadeArt() {
  const lit = new Set([7, 16]);
  return (
    <div className="mx-auto w-[220px] rounded-t-[28px] bg-white/10 p-4 pb-0" aria-hidden>
      <div className="grid grid-cols-5 gap-2.5">
        {Array.from({ length: 30 }, (_, i) => (
          <span
            key={i}
            className={i === 7 ? 'h-7 rounded bg-good shadow-[0_0_18px_4px_rgba(18,161,107,0.7)]' : i === 16 ? 'h-7 rounded bg-ugly shadow-[0_0_18px_4px_rgba(224,67,90,0.7)]' : lit.has(i) ? '' : 'h-7 rounded bg-white/15'}
          />
        ))}
      </div>
      <div className="mx-auto mt-3 h-10 w-12 rounded-t-lg bg-white/25" />
    </div>
  );
}

/** Card 2: three big verdict chips. */
export function VerdictsArt() {
  return (
    <div className="flex flex-col items-center gap-3" aria-hidden>
      <VerdictBadge verdict="good" size="lg" emoji />
      <VerdictBadge verdict="bad" size="lg" emoji />
      <VerdictBadge verdict="ugly" size="lg" emoji />
    </div>
  );
}

/** Card 3: phone with a copy-able front-desk script. */
export function ScriptArt() {
  return (
    <div className="mx-auto w-[220px] rounded-[30px] border-4 border-white/30 bg-white p-4 text-left text-ink shadow-float" aria-hidden>
      <p className="text-micro-up text-ink-2">Ask the front desk</p>
      <p className="mt-2 text-[14px] leading-snug">“Hi! Could I please have room <strong>2231</strong> or another high-floor, odd-numbered room away from the elevator?”</p>
      <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-[12px] font-semibold text-white"><Copy className="h-3.5 w-3.5" />Copy</span>
    </div>
  );
}
