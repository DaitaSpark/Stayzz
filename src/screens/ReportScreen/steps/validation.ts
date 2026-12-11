import * as repo from '@/data/repo';

/** Validate a room number against the hotel layout. */
export function validateRoom(hotelId: string | undefined, number: string | undefined): { ok: boolean; message?: string } {
  if (!hotelId || !number) return { ok: false };
  if (!/^\d{3,5}$/.test(number)) return { ok: false, message: 'Room numbers are 3–5 digits.' };
  const h = repo.getHotelNow(hotelId);
  if (!h) return { ok: false };
  const n = number.padStart(4, '0');
  const floor = Number(n.slice(0, -2));
  const idx = Number(n.slice(-2));
  if (floor < h.layout.floors.min || floor > h.layout.floors.max) return { ok: false, message: `${h.name} has floors ${h.layout.floors.min}–${h.layout.floors.max}.` };
  if (idx < 1 || idx > h.layout.roomsPerFloor) return { ok: false, message: `Rooms on each floor run 01–${String(h.layout.roomsPerFloor).padStart(2, '0')}.` };
  return { ok: true };
}
