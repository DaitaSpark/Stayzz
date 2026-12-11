import { useEffect, useState } from 'react';
import { Camera, Sparkles } from 'lucide-react';
import { PhotoPicker } from '@/components/PhotoPicker';
import { POINTS } from '@/data/seed/gamification';
import { cn } from '@/lib/cn';
import type { StepProps } from './types';

const PLACEHOLDERS = ['What should the next guest know?', 'Any tip for requesting this room?'];
const MAX = 500;

/** Step 6 — Note & photos (optional). */
export function NoteStep({ draft, update }: StepProps) {
  const [ph, setPh] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setPh((p) => (p + 1) % PLACEHOLDERS.length), 3500);
    return () => window.clearInterval(t);
  }, []);
  const len = draft.note.length;
  const bonus = draft.note.trim().length >= 40;
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="note" className="mb-2 block text-[13px] font-semibold text-ink-2">Note</label>
        <textarea
          id="note"
          rows={5}
          maxLength={MAX}
          value={draft.note}
          onChange={(e) => update({ note: e.target.value })}
          placeholder={PLACEHOLDERS[ph]}
          aria-describedby="note-help"
          className="w-full resize-none rounded-card border border-line bg-surface p-4 outline-none focus:border-brand focus:ring-2 focus:ring-brand/25"
        />
        <div id="note-help" className="mt-1 flex items-center justify-between text-[13px]">
          <span className={cn('flex items-center gap-1 font-semibold', bonus ? 'text-good-ink' : 'text-brand-ink')}>
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {bonus ? `+${POINTS.note} pts unlocked` : `Add 40+ characters for +${POINTS.note} pts`}
          </span>
          <span className="tnum text-ink-2">{len}/{MAX}</span>
        </div>
      </div>
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-ink-2"><Camera className="h-4 w-4" aria-hidden />Photos (up to {POINTS.maxPhotos}, +{POINTS.photo} pts each)</h3>
        <PhotoPicker value={draft.photos} onChange={(photos) => update({ photos })} max={POINTS.maxPhotos} />
        <p className="mt-2 text-[13px] text-ink-2">No people, documents, or key cards please.</p>
      </div>
    </div>
  );
}
