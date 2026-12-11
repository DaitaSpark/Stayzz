import { useState } from 'react';
import { BottomSheet } from '@/components/BottomSheet';
import { Select } from '@/components/Select';
import { useRepo } from '@/lib/useAsync';
import * as repo from '@/data/repo';
import { scoreBand } from '@/data/scoring';
import { cn } from '@/lib/cn';

/** Compact floor-map picker: choose a floor, tap a room. */
export function RoomPickerSheet({ open, onClose, hotelId, onPick }: { open: boolean; onClose: () => void; hotelId: string; onPick: (number: string) => void }) {
  const h = repo.getHotelNow(hotelId)!;
  const [floor, setFloor] = useState(Math.round((h.layout.floors.min + h.layout.floors.max) / 2));
  const rooms = useRepo(() => (open ? repo.getFloor(hotelId, floor) : Promise.resolve([])), [open, hotelId, floor]);
  const floors = Array.from({ length: h.layout.floors.max - h.layout.floors.min + 1 }, (_, i) => String(h.layout.floors.min + i));
  return (
    <BottomSheet open={open} onClose={onClose} title="Pick your room">
      <Select label="Floor" value={String(floor)} onChange={(v) => setFloor(Number(v))} options={floors.map((f) => ({ value: f, label: `Floor ${f}` }))} />
      <div className="mt-3 grid grid-cols-6 gap-1.5">
        {(rooms.data ?? []).map((s) => {
          const b = scoreBand(s.score);
          return (
            <button
              key={s.room.id}
              type="button"
              onClick={() => onPick(s.room.number)}
              aria-label={`Room ${s.room.number}`}
              className={cn('tnum h-11 rounded-lg text-[12px] font-bold', b === 'none' ? 'border border-dashed border-neutral bg-surface text-ink-2' : b === 'good' ? 'bg-good-soft text-good-ink' : b === 'bad' ? 'bg-bad-soft text-bad-ink' : 'bg-ugly-soft text-ugly-ink')}
            >
              {s.room.number}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
}
