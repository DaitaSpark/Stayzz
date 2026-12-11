import { useState } from 'react';
import { BottomSheet } from '@/components/BottomSheet';
import { SearchInput } from '@/components/SearchInput';
import { ScoreRing } from '@/components/ScoreRing';
import { useRepo } from '@/lib/useAsync';
import * as repo from '@/data/repo';

/** Pick another reported room from the same hotel. */
export function AddRoomSheet({ open, onClose, hotelId, exclude, onPick }: { open: boolean; onClose: () => void; hotelId: string; exclude: string[]; onPick: (id: string) => void }) {
  const [q, setQ] = useState('');
  const rooms = useRepo(() => (open ? repo.listRooms(hotelId, { sort: 'highest', query: q }) : Promise.resolve([])), [open, hotelId, q]);
  const list = (rooms.data ?? []).filter((r) => !exclude.includes(r.room.id) && r.reportCount > 0).slice(0, 20);
  return (
    <BottomSheet open={open} onClose={onClose} title={`Add a room from ${repo.getHotelNow(hotelId)?.name ?? 'this hotel'}`}>
      <SearchInput label="Room number" placeholder="Room number" inputMode="numeric" value={q} onChange={(v) => setQ(v.replace(/\D/g, '').slice(0, 4))} />
      <ul className="mt-3 divide-y divide-line">
        {list.map((r) => (
          <li key={r.room.id}>
            <button type="button" onClick={() => onPick(r.room.id)} className="flex w-full items-center gap-3 py-2 text-left">
              <ScoreRing score={r.score} size="sm" />
              <span className="flex-1">
                <span className="block font-semibold">Room {r.room.number}</span>
                <span className="text-[12px] text-ink-2">Floor {r.room.floor} · {r.reportCount} reports</span>
              </span>
            </button>
          </li>
        ))}
        {rooms.data && list.length === 0 && <li className="py-4 text-ink-2">No matching reported rooms.</li>}
      </ul>
    </BottomSheet>
  );
}
