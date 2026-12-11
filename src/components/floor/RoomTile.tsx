import { forwardRef } from 'react';
import { Square } from 'lucide-react';
import type { RoomSummary } from '@/data/types';
import { scoreBand } from '@/data/scoring';
import { VERDICT } from '../verdict';
import { cn } from '@/lib/cn';

export interface RoomTileProps {
  room: RoomSummary;
  lensScore: number | null;
  lensLabel: string;
  selected: boolean;
  focusable: boolean;
  onClick: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

/** One room on the plan: number + color + verdict icon; dashed grey when no data. */
export const RoomTile = forwardRef<HTMLButtonElement, RoomTileProps>(function RoomTile(
  { room: s, lensScore, lensLabel, selected, focusable, onClick, onKeyDown },
  ref,
) {
  const band = scoreBand(lensScore);
  const m = VERDICT[band];
  const Icon = m.icon;
  const name = `Room ${s.room.number}, ${band === 'none' ? (s.reportCount ? `no ${lensLabel.toLowerCase()} data` : 'no reports') : `${m.label}, ${lensLabel.toLowerCase()} score ${lensScore}`}${s.room.isCorner ? ', corner room' : ''}`;
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={focusable ? 0 : -1}
      aria-label={name}
      aria-pressed={selected}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        'relative flex h-[60px] w-[56px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-tile text-[13px] font-bold transition-all duration-150',
        // 3D "blocks": glossy top edge + a darker extruded lip below; pressing sinks the block.
        band !== 'none' && 'shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-4px_0_rgba(0,0,0,0.2),0_6px_10px_-4px_rgba(20,18,43,0.45)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]',
        band === 'none' && 'border-2 border-dashed border-neutral bg-surface/70 text-ink-2 shadow-sunken',
        band === 'good' && 'bg-good-ink bg-good-grad text-white',
        band === 'bad' && 'bg-bad bg-bad-grad text-ink',
        band === 'ugly' && 'bg-ugly-ink bg-ugly-grad text-white',
        selected && '-translate-y-1 ring-[3px] ring-brand ring-offset-2 ring-offset-[#F4F2FC]',
      )}
    >
      <span className="tnum leading-none [text-shadow:0_1px_1px_rgba(0,0,0,.18)]">{s.room.number}</span>
      <Icon className="h-3.5 w-3.5" aria-hidden strokeWidth={2.5} />
      {s.room.isCorner && <Square className="absolute right-1 top-1 h-2.5 w-2.5 fill-current opacity-70" aria-hidden />}
    </button>
  );
});
