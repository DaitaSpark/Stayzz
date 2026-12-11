/**
 * Handcrafted demo rooms (docs/07 → Hero rooms). These must look exactly as described.
 * Days are "days before today"; the generator converts them to dates.
 */
import type { Category, Rating, RoomType, Verdict } from '../types';
import { LAKEVIEW_ID, MERIDIAN_ID } from './hotels';

export interface HeroReport {
  v: Verdict;
  days: number;
  tags: string[];
  ratings?: Partial<Record<Category, Rating>>;
  note?: string;
  photos?: string[];
  author?: string;
  helpful?: number;
}

export interface HeroConfirmation {
  tag: string;
  kind: 'still_true' | 'fixed';
  days: number;
}

export interface HeroRoom {
  hotelId: string;
  number: string;
  type?: RoomType;
  sizeSqFt?: number;
  view?: import('../types').ViewType;
  reports: HeroReport[];
  confirmations?: HeroConfirmation[];
}

/** n reports of one verdict, spread evenly between fromDays and toDays ago. */
function series(n: number, v: Verdict, fromDays: number, toDays: number): HeroReport[] {
  return Array.from({ length: n }, (_, i) => ({
    v,
    days: Math.round(fromDays + ((toDays - fromDays) * i) / Math.max(1, n - 1)),
    tags: [],
  }));
}

/** Add `tag` to `n` reports picked by `which` (indexes into the list). */
function tag(list: HeroReport[], tagId: string, which: number[]): void {
  for (const i of which) if (list[i] && !list[i].tags.includes(tagId)) list[i].tags.push(tagId);
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function rate(list: HeroReport[], which: number[], ratings: Partial<Record<Category, Rating>>): void {
  for (const i of which) if (list[i]) list[i].ratings = { ...list[i].ratings, ...ratings };
}

// ── 2214 — Ugly ~18, 23 reports. Ice machine ×14, Thin walls ×6, Comfy bed ×5. ──
const r2214 = [...series(17, 'ugly', 20, 700), ...series(5, 'bad', 45, 520), ...series(1, 'good', 610, 610)];
tag(r2214, 'ice-machine', [...range(0, 11), 17, 18]); // 14
tag(r2214, 'thin-walls', [12, 13, 14, 15, 16, 19]); // 6
tag(r2214, 'comfy-bed', [3, 9, 17, 20, 22]); // 5
tag(r2214, 'hvac-rattle', [20, 21]);
tag(r2214, 'dusty', [21]);
rate(r2214, [0, 2, 4, 6, 8, 13, 17, 19], { noise: 1, bed: 4, cleanliness: 4 });
r2214[0].note = 'The ice machine is literally outside the door. It clunks every 20 minutes all night.';
r2214[0].helpful = 31;
r2214[5].note = 'Asked for a new room on night two. Front desk said the ice machine complaints are common.';
r2214[13].note = 'Walls are thin. Heard the neighbor’s TV clearly.';

// ── 2231 — Good ~94, 17 reports. Great view ×15, Corner room ×12, Dead quiet ×9. ──
const r2231 = [...series(14, 'good', 12, 640), ...series(3, 'bad', 90, 420)];
tag(r2231, 'great-view', [...range(0, 13), 15]); // 15
tag(r2231, 'corner-room', [0, 1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 16]); // 12
tag(r2231, 'dead-quiet', [0, 2, 4, 5, 7, 8, 10, 12, 13]); // 9
tag(r2231, 'spacious', [1, 6, 11]);
tag(r2231, 'curtains-leak-light', [14, 15, 16]);
rate(r2231, [0, 1, 3, 5, 7, 9, 11, 14], { view: 5, noise: 4, bed: 4, space: 4, cleanliness: 3 });
r2231[0].note = 'Floor-to-ceiling Strip view. Ask for this one.';
r2231[0].helpful = 42;
r2231[0].photos = ['ph:View', 'ph:Room'];
r2231[3].note = 'Corner room with windows on two sides. Quiet even on a Saturday night.';

// ── 1108 — Recovery arc: AC broken (2025) → Fixed now ×3 → Good recently. ──
const r1108: HeroReport[] = [
  { v: 'ugly', days: 600, tags: ['ac-broken', 'too-hot'], ratings: { climate: 1, bed: 3 }, note: 'AC barely worked. Room was stuffy all night and engineering couldn’t fix it.' },
  { v: 'ugly', days: 540, tags: ['ac-broken'], ratings: { climate: 1 } },
  { v: 'bad', days: 500, tags: ['ac-broken', 'comfy-bed'] },
  { v: 'ugly', days: 470, tags: ['ac-broken', 'too-hot'], ratings: { climate: 1, noise: 3 } },
  { v: 'bad', days: 430, tags: ['loud-ac', 'comfy-bed'], ratings: { climate: 2, bed: 4 } },
  { v: 'good', days: 400, tags: ['comfy-bed', 'spacious'] },
  { v: 'bad', days: 380, tags: ['ac-broken'], ratings: { climate: 2 } },
  { v: 'good', days: 150, tags: ['ac-works-great', 'comfy-bed'], ratings: { climate: 4, bed: 4 } },
  { v: 'good', days: 110, tags: ['ac-works-great', 'dead-quiet'], ratings: { climate: 5, noise: 4 } },
  { v: 'good', days: 70, tags: ['ac-works-great', 'comfy-bed'], ratings: { climate: 4, bed: 4 }, note: 'AC works great now. Cool and quiet. Clearly they replaced the unit.', author: 'me', helpful: 3 },
  { v: 'bad', days: 200, tags: ['thin-walls', 'ac-works-great'], ratings: { noise: 2, climate: 4 } },
  { v: 'good', days: 26, tags: ['spacious', 'ac-works-great'], ratings: { climate: 4, space: 3 } },
];

// ── 0412 — Ugly: Street noise, Parking lot view, Musty smell. ──
const r0412 = [...series(6, 'ugly', 35, 560), ...series(2, 'bad', 120, 300)];
tag(r0412, 'street-noise', [0, 1, 2, 3, 5, 6]);
tag(r0412, 'parking-lot-view', [0, 2, 3, 4, 7]);
tag(r0412, 'musty-smell', [1, 3, 4, 6]);
rate(r0412, [0, 3, 6], { noise: 1, view: 1, cleanliness: 2 });
r0412[0].note = 'Low floor facing the street and the parking lot. Sirens until 2am and a musty smell.';

// ── Lakeview 1731 — Good ~91: Water view, Spacious, Great shower. ──
const r1731 = [...series(10, 'good', 18, 520), ...series(2, 'bad', 160, 300)];
tag(r1731, 'water-view', range(0, 9));
tag(r1731, 'spacious', [0, 2, 3, 5, 7, 9, 10]);
tag(r1731, 'great-shower', [1, 2, 4, 6, 8, 10]);
tag(r1731, 'thin-walls', [10, 11]);
tag(r1731, 'water-view', [10]);
rate(r1731, [0, 2, 4, 6, 8], { view: 5, space: 4, bathroom: 4, noise: 4 });
r1731[0].note = 'Gorgeous lake view from the bed. Big room and a great shower. Request it by number.';

// ── Lakeview 0907 — Bad ~58: great room, Weak water pressure. ──
const r0907 = [...series(3, 'good', 40, 400), ...series(5, 'bad', 25, 330), ...series(1, 'ugly', 200, 200)];
tag(r0907, 'weak-water-pressure', [1, 3, 4, 5, 6, 7, 8]);
tag(r0907, 'spacious', [0, 1, 2, 3]);
tag(r0907, 'great-view', [0, 2]);
tag(r0907, 'comfy-bed', [0, 2, 5]);
rate(r0907, [0, 4, 5, 8], { bathroom: 2, space: 4, bed: 4 });
r0907[4].note = 'Lovely room but the shower pressure is weak. Takes forever to rinse.';

// ── Lakeview 1219 — Ugly ~22: Connecting door noise, Smoke smell. ──
const r1219 = [...series(6, 'ugly', 30, 480), ...series(3, 'bad', 120, 260), ...series(1, 'good', 520, 520)];
tag(r1219, 'connecting-door-noise', [0, 1, 2, 3, 4, 5, 7, 8]);
tag(r1219, 'smoke-smell', [0, 2, 3, 5, 6, 8]);
tag(r1219, 'comfy-bed', [9]);
rate(r1219, [0, 3, 6], { noise: 1, view: 3 });
r1219[0].note = 'The connecting door lets every sound through, and the curtains smell like smoke.';

export const heroRooms: HeroRoom[] = [
  { hotelId: MERIDIAN_ID, number: '2214', type: 'king', sizeSqFt: 420, reports: r2214, confirmations: [] },
  { hotelId: MERIDIAN_ID, number: '2231', type: 'suite', sizeSqFt: 640, reports: r2231 },
  {
    hotelId: MERIDIAN_ID,
    number: '1108',
    type: 'king',
    sizeSqFt: 400,
    reports: r1108,
    confirmations: [
      { tag: 'ac-broken', kind: 'still_true', days: 420 },
      { tag: 'ac-broken', kind: 'fixed', days: 95 },
      { tag: 'ac-broken', kind: 'fixed', days: 60 },
      { tag: 'ac-broken', kind: 'fixed', days: 21 },
    ],
  },
  { hotelId: MERIDIAN_ID, number: '0412', type: 'double_queen', view: 'parking', reports: r0412 },
  { hotelId: LAKEVIEW_ID, number: '1731', type: 'king', sizeSqFt: 480, reports: r1731 },
  { hotelId: LAKEVIEW_ID, number: '0907', type: 'double_queen', reports: r0907 },
  { hotelId: LAKEVIEW_ID, number: '1219', type: 'king', reports: r1219 },
];

/** Rooms that must stay unreported so "Be the first" always works (DECISIONS D2). */
export const reservedEmptyRooms: Array<{ hotelId: string; number: string }> = [
  { hotelId: MERIDIAN_ID, number: '1626' },
];
