import { useState } from 'react';
import { Heart, Hotel } from 'lucide-react';
import { TopBar } from '@/components/TopBar';
import { SegmentedControl } from '@/components/SegmentedControl';
import { RoomCard } from '@/components/RoomCard';
import { HotelCard } from '@/components/HotelCard';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { useRepo } from '@/lib/useAsync';
import { useUserStore } from '@/store/userStore';
import * as repo from '@/data/repo';

/** S8 — Saved rooms (grouped by hotel) and saved hotels. */
export default function SavedScreen() {
  const [seg, setSeg] = useState<'rooms' | 'hotels'>('rooms');
  const roomIds = useUserStore((s) => s.savedRoomIds);
  const hotelIds = useUserStore((s) => s.savedHotelIds);
  const rooms = useRepo(() => Promise.all(roomIds.map((id) => repo.getRoom(id))), [roomIds]);
  const hotels = useRepo(() => Promise.all(hotelIds.map((id) => repo.getHotel(id))), [hotelIds]);
  const groups = new Map<string, NonNullable<typeof rooms.data>>();
  for (const r of rooms.data ?? []) {
    const list = groups.get(r.room.hotelId) ?? [];
    list.push(r);
    groups.set(r.room.hotelId, list);
  }
  return (
    <>
      <TopBar title="Saved" onBack={false} />
      <div className="p-4">
        <h1 className="sr-only">Saved</h1>
        <SegmentedControl label="Saved type" value={seg} onChange={setSeg} options={[{ value: 'rooms', label: `Rooms (${roomIds.length})` }, { value: 'hotels', label: `Hotels (${hotelIds.length})` }]} />
        <div className="mt-4 space-y-5">
          {seg === 'rooms' ? (
            roomIds.length === 0 ? (
              <EmptyState icon={Heart} title="No saved rooms yet" body="Tap ♥ on a room to keep it for your next stay." />
            ) : !rooms.data ? (
              <Skeleton className="h-32 rounded-card" />
            ) : (
              [...groups.entries()].map(([hid, list]) => (
                <section key={hid} aria-label={repo.getHotelNow(hid)?.name}>
                  <h2 className="mb-2 text-h3">{repo.getHotelNow(hid)?.name}</h2>
                  <div className="space-y-3">{list.map((r) => <RoomCard key={r.room.id} room={r} />)}</div>
                </section>
              ))
            )
          ) : hotelIds.length === 0 ? (
            <EmptyState icon={Hotel} title="No saved hotels yet" body="Tap ♥ on a hotel to find it fast later." />
          ) : !hotels.data ? (
            <Skeleton className="h-48 rounded-card" />
          ) : (
            hotels.data.map((h) => <HotelCard key={h.id} hotel={h} />)
          )}
        </div>
      </div>
    </>
  );
}
