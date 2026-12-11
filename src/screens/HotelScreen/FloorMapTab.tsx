import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { HotelWithStats, Lens, RoomSummary } from '@/data/types';
import { FloorPicker } from '@/components/floor/FloorPicker';
import { LensSelector } from '@/components/floor/LensSelector';
import { LENSES } from '@/components/floor/lenses';
import { FloorPlan } from '@/components/floor/FloorPlan';
import { MapLegend } from '@/components/floor/MapLegend';
import { RoomPreviewSheet } from '@/components/floor/RoomPreviewSheet';
import { Skeleton } from '@/components/Skeleton';
import { useRepo } from '@/lib/useAsync';
import { useUserStore } from '@/store/userStore';
import { scoreBand } from '@/data/scoring';
import * as repo from '@/data/repo';

/** Default lens = first priority that has a lens, else Overall (DECISIONS D7). */
function defaultLens(priorities: string[]): Lens {
  return (priorities.find((p) => LENSES.some((l) => l.value === p)) as Lens | undefined) ?? 'overall';
}

/** Hotel → Floor Map: the signature heat-map. */
export function FloorMapTab({ hotel, initialFloor }: { hotel: HotelWithStats; initialFloor?: number }) {
  const navigate = useNavigate();
  const priorities = useUserStore((s) => s.priorities);
  const { min, max } = hotel.layout.floors;
  const bestFloor = hotel.bestRoom ? Number(hotel.bestRoom.number.slice(0, 2)) : Math.round((min + max) / 2);
  const start = initialFloor && initialFloor >= min && initialFloor <= max ? initialFloor : bestFloor;
  const [floor, setFloor] = useState(start);
  const [lens, setLens] = useState<Lens>(() => defaultLens(priorities));
  const [selected, setSelected] = useState<RoomSummary | null>(null);
  const avgs = useRepo(() => repo.getFloorAverages(hotel.id), [hotel.id]);
  const rooms = useRepo(() => repo.getFloor(hotel.id, floor), [hotel.id, floor]);
  useEffect(() => setFloor(start), [start]);

  const changeFloor = (f: number) => {
    setFloor(f);
    setSelected(null);
    navigate(`/hotel/${hotel.id}/floor/${f}`, { replace: true });
  };
  const lensLabel = LENSES.find((l) => l.value === lens)?.label ?? 'Overall';
  const stats = useMemo(() => {
    const c = { good: 0, bad: 0, ugly: 0, none: 0 };
    for (const r of rooms.data ?? []) c[scoreBand(r.score)]++;
    return c;
  }, [rooms.data]);

  return (
    <div className="space-y-3 pb-8 pt-4">
      <div>
        <h2 className="px-4 text-micro-up text-ink-2">Floor</h2>
        {avgs.data ? <FloorPicker floors={avgs.data} value={floor} onChange={changeFloor} /> : <Skeleton className="mx-4 h-14" />}
      </div>
      <div>
        <h2 className="px-4 text-micro-up text-ink-2">Lens</h2>
        <LensSelector value={lens} onChange={setLens} />
      </div>
      <div className="px-4">
        <h2 className="font-display text-h2">Floor {floor}</h2>
        <p className="text-[13px] text-ink-2" aria-live="polite">
          {stats.good} good · {stats.bad} bad · {stats.ugly} ugly · {stats.none} not reported · colored by {lensLabel.toLowerCase()}
        </p>
      </div>
      {rooms.data ? (
        <FloorPlan hotel={hotel} floor={floor} rooms={rooms.data} lens={lens} selectedId={selected?.room.id ?? null} onRoomClick={setSelected} />
      ) : (
        <div className="px-4"><Skeleton className="h-44 rounded-2xl" /></div>
      )}
      <div className="px-4">
        <MapLegend lensLabel={lensLabel} />
        <p className="mt-2 text-center text-[12px] text-ink-2">
          {hotel.layout.sides.odd.label} ↕ {hotel.layout.sides.even.label} · ◻ marks corner rooms
        </p>
      </div>
      <RoomPreviewSheet room={selected} lens={lens} onClose={() => setSelected(null)} />
    </div>
  );
}
