/** Crowd tips derived from each hotel's layout patterns, so tips agree with the floor map. */
import type { Author, Hotel, Tip } from './types';
import type { Rng } from '@/lib/rng';
import { addDays } from '@/lib/dates';

const pad = (n: number) => String(n).padStart(2, '0');

/** "14 and 15", "31–34", "17–20". */
export function endingList(idx: number[]): string {
  const s = [...idx].sort((a, b) => a - b);
  if (s.length === 0) return '';
  if (s.length === 1) return pad(s[0]);
  const contiguous = s.every((v, i) => i === 0 || v === s[i - 1] + 1);
  if (contiguous && s.length > 2) return `${pad(s[0])}–${pad(s[s.length - 1])}`;
  return `${s.slice(0, -1).map(pad).join(', ')} and ${pad(s[s.length - 1])}`;
}

export function buildTips(rng: Rng, now: Date, hotel: Hotel, authors: Author[]): Tip[] {
  const L = hotel.layout;
  const mid = Math.round((L.floors.min + L.floors.max) / 2);
  const streetSide = L.sides[L.sides.street];
  const niceSide = L.sides.street === 'even' ? L.sides.odd : L.sides.even;
  const niceParity = L.sides.street === 'even' ? 'odd' : 'even';
  const highCorners = L.cornerRooms.filter((c) => c > 2);
  const pool = [
    `Avoid rooms ending in ${endingList(L.iceMachineNear)} — the ice machine is right outside.`,
    `Ask for an ${niceParity}-numbered room above floor ${mid} — ${niceSide.label.replace(' side', '')} view.`,
    `Rooms ending in ${endingList(L.elevatorNear)} sit by the elevators. Light sleepers should skip them.`,
    `Floors ${L.floors.min}–${Math.min(5, L.floors.max)} on the ${streetSide.label} get street noise. Go higher.`,
    `Corner rooms (ending ${endingList(highCorners.length ? highCorners : L.cornerRooms)}) are bigger and brighter. Worth asking for at check-in.`,
    `Housekeeping carts start early near rooms ending ${endingList(L.housekeepingNear)}.`,
    'Check in after 4pm — the front desk has more rooms to choose from.',
    'Email the hotel 48 hours before arrival with your room request. It works more often than you’d think.',
    `Rooms ending in ${endingList(L.stairsNear)} are next to the stairwell — handy, but doors slam.`,
  ];
  const n = rng.int(4, 8);
  // Always keep the two most useful (ice machine + best side), then sample the rest.
  const chosen = [pool[0], pool[1], ...rng.sample(pool.slice(2), n - 2)];
  return chosen.map((text, i) => ({
    id: `${hotel.id}-tip-${i + 1}`,
    hotelId: hotel.id,
    authorId: rng.pick(authors).id,
    text,
    upvotes: Math.max(0, Math.round((n - i) * rng.int(3, 9) + rng.int(0, 6))),
    createdAt: addDays(now, -rng.int(5, 400)).toISOString(),
  }));
}
