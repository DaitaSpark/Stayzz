import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import type { Amenity, Hotel, Lens, RoomSummary } from '@/data/types';
import { lensScore } from '@/data/scoring';
import { amenityIcon } from '../iconMaps';
import { RoomTile } from './RoomTile';
import { LENSES } from './lenses';

const AMENITY_LABEL: Record<Amenity, string> = { elevator: 'Elevators', ice: 'Ice machine', stairs: 'Stairs', housekeeping: 'Housekeeping' };
const TILE = 56;
const GAP = 6;

export interface FloorPlanProps {
  hotel: Hotel;
  floor: number;
  rooms: RoomSummary[];
  lens: Lens;
  selectedId: string | null;
  onRoomClick: (s: RoomSummary) => void;
}

/**
 * Stylized floor: odd rooms on the top row, even rooms on the bottom row, a corridor between
 * them with amenity icons. The corridor wraps into stacked bands sized to the screen so the
 * whole floor is visible at a glance (DECISIONS D28). Arrow keys move between tiles.
 */
export function FloorPlan({ hotel, floor, rooms, lens, selectedId, onRoomClick }: FloorPlanProps) {
  const L = hotel.layout;
  const cols = Math.ceil(L.roomsPerFloor / 2);
  const byIndex = new Map(rooms.map((r) => [r.room.index, r]));
  const lensLabel = LENSES.find((l) => l.value === lens)?.label ?? 'Overall';
  const [focusIdx, setFocusIdx] = useState(1);
  const tileRefs = useRef(new Map<number, HTMLButtonElement>());
  const wrap = useRef<HTMLDivElement>(null);
  const [perBand, setPerBand] = useState(5);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    // clientWidth includes the px-4 padding (32) and each band has p-2 (16).
    const measure = () => setPerBand(Math.max(4, Math.floor((el.clientWidth - 48 + GAP) / (TILE + GAP))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => setFocusIdx(1), [floor]);

  const has = (list: number[], col: number) => list.includes(col * 2 - 1) || list.includes(col * 2);
  const amenitiesAt = (col: number, bandStart: number): Amenity[] => {
    const all: Array<[Amenity, number[]]> = [['elevator', L.elevatorNear], ['ice', L.iceMachineNear], ['stairs', L.stairsNear], ['housekeeping', L.housekeepingNear]];
    // One icon per contiguous run (e.g. one elevator icon for 17–20), restarting each band.
    return all.filter(([, list]) => has(list, col) && (col === bandStart || !has(list, col - 1))).map(([a]) => a);
  };

  const onKey = (e: React.KeyboardEvent, index: number) => {
    let next = index;
    if (e.key === 'ArrowRight') next = index + 2;
    else if (e.key === 'ArrowLeft') next = index - 2;
    else if (e.key === 'ArrowUp') next = index % 2 === 0 ? index - 1 : index - perBand * 2 + 1;
    else if (e.key === 'ArrowDown') next = index % 2 === 1 ? index + 1 : index + perBand * 2 - 1;
    else if (e.key === 'Home') next = 1;
    else if (e.key === 'End') next = L.roomsPerFloor;
    else return;
    e.preventDefault();
    if (next < 1 || next > L.roomsPerFloor || !byIndex.has(next)) return;
    setFocusIdx(next);
    tileRefs.current.get(next)?.focus();
  };

  const tile = (index: number) => {
    const s = byIndex.get(index);
    if (!s) return <div key={`e${index}`} style={{ width: TILE }} className="shrink-0" aria-hidden />;
    return (
      <RoomTile
        key={s.room.id}
        ref={(el) => {
          if (el) tileRefs.current.set(index, el);
          else tileRefs.current.delete(index);
        }}
        room={s}
        lensScore={lensScore(s, lens)}
        lensLabel={lensLabel}
        selected={s.room.id === selectedId}
        focusable={index === focusIdx}
        onClick={() => {
          setFocusIdx(index);
          onRoomClick(s);
        }}
        onKeyDown={(e) => onKey(e, index)}
      />
    );
  };

  const bands: number[][] = [];
  for (let c = 1; c <= cols; c += perBand) bands.push(Array.from({ length: Math.min(perBand, cols - c + 1) }, (_, i) => c + i));

  return (
    <div ref={wrap} className="px-4">
      <div className="flex items-center justify-between text-[12px] font-semibold text-ink-2">
        <span className="inline-flex items-center gap-1"><ArrowUp className="h-3.5 w-3.5" aria-hidden />{L.sides.odd.label} · odd</span>
        <span className="inline-flex items-center gap-1">{L.sides.even.label} · even<ArrowDown className="h-3.5 w-3.5" aria-hidden /></span>
      </div>
      <div role="group" aria-label={`Floor ${floor} plan, ${rooms.length} rooms. Arrow keys move between rooms.`} className="mt-1 space-y-2">
        {bands.map((band) => (
          <div key={band[0]} className="inline-flex w-full flex-col gap-1.5 rounded-2xl bg-surface p-2 shadow-card">
            <div className="flex" style={{ gap: GAP }}>{band.map((c) => tile(c * 2 - 1))}</div>
            <div className="flex h-8 items-center rounded-lg bg-line/70" style={{ gap: GAP }} role="group" aria-label={`Corridor, rooms ${band[0] * 2 - 1}–${band[band.length - 1] * 2}`}>
              {band.map((c) => (
                <div key={c} className="flex shrink-0 items-center justify-center gap-0.5" style={{ width: TILE }}>
                  {amenitiesAt(c, band[0]).map((a) => {
                    const Icon = amenityIcon[a];
                    return (
                      <span key={a} className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white" title={AMENITY_LABEL[a]} role="img" aria-label={`${AMENITY_LABEL[a]} by rooms ending ${String(c * 2 - 1).padStart(2, '0')}–${String(c * 2).padStart(2, '0')}`}>
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex" style={{ gap: GAP }}>{band.map((c) => tile(c * 2))}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
