import type { HotelWithStats, RoomType, ViewType } from '@/data/types';
import { BottomSheet } from '@/components/BottomSheet';
import { ChipGroup } from '@/components/ChipGroup';
import { Button } from '@/components/Button';
import { Select } from '@/components/Select';
import { roomTypeLabel, viewLabel } from '@/lib/format';
import type { ExtraFilters } from './roomFilters';

const TYPES: RoomType[] = ['king', 'double_queen', 'suite', 'accessible_king', 'studio'];
const VIEWS: ViewType[] = ['city', 'water', 'strip', 'mountain', 'pool', 'courtyard', 'wall', 'parking'];

/** Floor range, room type, view and photos filters for the Rooms tab. */
export function RoomFiltersSheet({ open, onClose, hotel, value, onChange }: { open: boolean; onClose: () => void; hotel: HotelWithStats; value: ExtraFilters; onChange: (v: ExtraFilters) => void }) {
  const { min, max } = hotel.layout.floors;
  const floors = Array.from({ length: max - min + 1 }, (_, i) => String(min + i));
  const views = VIEWS.filter((v) => hotel.layout.sides.even.view === v || hotel.layout.sides.odd.view === v || v === 'parking' || v === 'wall');
  return (
    <BottomSheet open={open} onClose={onClose} title="Filter rooms">
      <div className="space-y-5 pb-2">
        <fieldset>
          <legend className="mb-2 text-[13px] font-semibold text-ink-2">Floor range</legend>
          <div className="grid grid-cols-2 gap-3">
            <Select label="From" value={String(value.floorMin ?? min)} onChange={(v) => onChange({ ...value, floorMin: Number(v) === min ? undefined : Number(v) })} options={floors.map((f) => ({ value: f, label: `Floor ${f}` }))} />
            <Select label="To" value={String(value.floorMax ?? max)} onChange={(v) => onChange({ ...value, floorMax: Number(v) === max ? undefined : Number(v) })} options={floors.map((f) => ({ value: f, label: `Floor ${f}` }))} />
          </div>
        </fieldset>
        <div>
          <h3 className="mb-2 text-[13px] font-semibold text-ink-2">Room type</h3>
          <ChipGroup<RoomType> label="Room type" value={value.types ?? []} onChange={(t) => onChange({ ...value, types: t })} options={TYPES.map((t) => ({ value: t, label: roomTypeLabel[t] }))} />
        </div>
        <div>
          <h3 className="mb-2 text-[13px] font-semibold text-ink-2">View</h3>
          <ChipGroup<ViewType> label="View" value={value.views ?? []} onChange={(v) => onChange({ ...value, views: v })} options={views.map((v) => ({ value: v, label: viewLabel[v].replace(' view', '') }))} />
        </div>
        <ChipGroup label="Photos" value={value.hasPhotos ? ['p'] : []} onChange={(v) => onChange({ ...value, hasPhotos: v.length > 0 || undefined })} options={[{ value: 'p', label: 'Has photos' }]} />
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => onChange({})}>
            Clear
          </Button>
          <Button block onClick={onClose}>
            Show rooms
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
