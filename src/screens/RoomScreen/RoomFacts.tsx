import { BedDouble, Building, Eye, Ruler, Square } from 'lucide-react';
import type { Amenity, RoomSummary } from '@/data/types';
import { amenityIcon } from '@/components/iconMaps';
import { roomTypeLabel, sizeLabel, viewLabel } from '@/lib/format';
import { useSettingsStore } from '@/store/settingsStore';

const NEAR_LABEL: Record<Amenity, string> = { elevator: 'Elevator', ice: 'Ice machine', stairs: 'Stairs', housekeeping: 'Housekeeping' };

/** Room facts row: floor, type, view, size, what it's near. */
export function RoomFacts({ s }: { s: RoomSummary }) {
  const units = useSettingsStore((x) => x.units);
  const r = s.room;
  const facts = [
    { icon: Building, label: `Floor ${r.floor}` },
    { icon: BedDouble, label: roomTypeLabel[r.type] },
    { icon: Eye, label: viewLabel[r.view] },
    { icon: Ruler, label: sizeLabel(r.sizeSqFt, units) },
    ...(r.isCorner ? [{ icon: Square, label: 'Corner room' }] : []),
    ...r.near.map((n) => ({ icon: amenityIcon[n], label: `Near: ${NEAR_LABEL[n]}` })),
  ];
  return (
    <ul className="scroll-x border-y border-line bg-surface py-3" aria-label="Room facts" tabIndex={0}>
      {facts.map((f) => (
        <li key={f.label} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 text-[13px] font-medium">
          <f.icon className="h-4 w-4 text-ink-2" aria-hidden />
          {f.label}
        </li>
      ))}
    </ul>
  );
}
