/**
 * Deterministic world generator (seeded mulberry32, seed 20261210).
 * Dates are generated relative to `now` (start of today) so the world always feels fresh,
 * while the structure — rooms, verdicts, tags, authors — is identical on every load.
 */
import type { Author, Confirmation, Hotel, Report, Room, RoomType, Tip, Verdict } from './types';
import { cities } from './seed/cities';
import { hotels } from './seed/hotels';
import { tags } from './seed/tags';
import { heroRooms, reservedEmptyRooms } from './seed/heroes';
import { genericNotes, handleParts, photoCaptions, tagNotes } from './seed/text';
import { buildTips } from './tipsGen';
import { createRng, type Rng } from '@/lib/rng';
import { addDays, monthKey } from '@/lib/dates';

export const WORLD_SEED = 20261210;
export const ME_ID = 'me';

export interface World {
  now: Date;
  cities: typeof cities;
  hotels: Hotel[];
  rooms: Room[];
  reports: Report[];
  confirmations: Confirmation[];
  tips: Tip[];
  authors: Author[];
  reservedEmptyRoomIds: Set<string>;
}

export const roomNumber = (floor: number, index: number) =>
  `${String(floor).padStart(2, '0')}${String(index).padStart(2, '0')}`;
export const roomIdFor = (hotelId: string, number: string) => `${hotelId}-${number}`;

const POSITIVE = tags.filter((t) => t.sentiment === 'positive' && t.category !== 'accessibility').map((t) => t.id);
const NEGATIVE = tags
  .filter((t) => t.sentiment === 'negative' && !['accessibility', 'location'].includes(t.category))
  .filter((t) => !['ice-machine', 'elevator-noise', 'street-noise', 'parking-lot-view', 'wall-view', 'pests'].includes(t.id))
  .map((t) => t.id);
const HERO_HOTELS = new Set(heroRooms.map((h) => h.hotelId));
const SIZE: Record<RoomType, [number, number]> = {
  king: [340, 420],
  double_queen: [380, 460],
  suite: [600, 850],
  accessible_king: [380, 430],
  studio: [260, 320],
};

function buildRooms(rng: Rng, hotel: Hotel): Room[] {
  const L = hotel.layout;
  const rooms: Room[] = [];
  for (let floor = L.floors.min; floor <= L.floors.max; floor++) {
    for (let index = 1; index <= L.roomsPerFloor; index++) {
      const isCorner = L.cornerRooms.includes(index);
      const side = index % 2 === 0 ? 'even' : 'odd';
      let view = L.sides[side].view;
      if (L.sides.street === side && floor <= L.floors.min + 2) view = rng.chance(0.6) ? 'parking' : 'wall';
      let type: RoomType;
      if (isCorner) type = rng.chance(0.5) ? 'suite' : 'king';
      else if (index === 3 && floor % 3 === 0) type = 'accessible_king';
      else {
        const r = rng.next();
        type = r < 0.47 ? 'king' : r < 0.9 ? 'double_queen' : 'studio';
      }
      const near: Room['near'] = [];
      if (L.elevatorNear.includes(index)) near.push('elevator');
      if (L.iceMachineNear.includes(index)) near.push('ice');
      if (L.stairsNear.includes(index)) near.push('stairs');
      if (L.housekeepingNear.includes(index)) near.push('housekeeping');
      const [lo, hi] = SIZE[type];
      const number = roomNumber(floor, index);
      rooms.push({
        id: roomIdFor(hotel.id, number),
        hotelId: hotel.id,
        number,
        floor,
        index,
        type,
        view,
        sizeSqFt: Math.round(rng.int(lo, hi) / 5) * 5,
        near,
        isCorner,
      });
    }
  }
  return rooms;
}

function buildAuthors(rng: Rng): Author[] {
  const seen = new Set<string>();
  const out: Author[] = [];
  while (out.length < 120) {
    let handle = rng.pick(handleParts.a) + rng.pick(handleParts.b);
    if (rng.chance(0.45)) handle += rng.int(2, 99);
    if (seen.has(handle)) continue;
    seen.add(handle);
    const r = rng.next();
    const points = Math.round(r < 0.5 ? rng.int(20, 480) : r < 0.85 ? rng.int(500, 1490) : r < 0.97 ? rng.int(1500, 4900) : rng.int(5000, 9000));
    out.push({ id: `u${out.length + 1}`, handle, points });
  }
  out.push({ id: ME_ID, handle: 'You', points: 340 });
  return out;
}

interface Profile {
  quality: number;
  pos: string[];
  neg: string[];
  /** Pattern tags forced with a probability on non-good reports. */
  forced: Array<{ tag: string; p: number }>;
}

function profileFor(rng: Rng, hotel: Hotel, room: Room): Profile {
  const L = hotel.layout;
  const p: Profile = { quality: rng.pick([0.85, 0.75, 0.65, 0.55, 0.45, 0.35]), pos: [], neg: [], forced: [] };
  const mid = (L.floors.min + L.floors.max) / 2;
  const side = room.index % 2 === 0 ? 'even' : 'odd';
  if (room.near.includes('ice')) {
    p.quality = 0.25;
    p.forced.push({ tag: 'ice-machine', p: 0.7 });
  }
  if (room.near.includes('elevator')) {
    p.quality = Math.min(p.quality, 0.4);
    p.forced.push({ tag: 'elevator-noise', p: 0.55 });
  }
  if (room.near.includes('housekeeping') && rng.chance(0.5)) p.neg.push('near-housekeeping');
  if (room.isCorner && room.floor > mid) {
    p.quality = 0.9;
    p.pos.push('corner-room', 'great-view');
  }
  if (L.sides.street === side && room.floor <= 5) {
    p.quality = Math.min(p.quality, 0.35);
    p.forced.push({ tag: 'street-noise', p: 0.6 });
  }
  if (room.view === 'water') p.pos.push('water-view');
  if (room.view === 'city' || room.view === 'strip') p.pos.push(room.floor > mid ? 'great-view' : 'city-view');
  if (room.view === 'parking') p.neg.push('parking-lot-view');
  if (room.view === 'wall') p.neg.push('wall-view');
  p.pos.push(...rng.sample(POSITIVE.filter((t) => !p.pos.includes(t)), rng.int(1, 3)));
  p.neg.push(...rng.sample(NEGATIVE, rng.int(1, 2)));
  // Demo tuning (DECISIONS D25): in the two hero hotels, generated rooms never outshine the hero rooms.
  if (HERO_HOTELS.has(hotel.id)) p.quality = Math.min(p.quality, 0.65);
  return p;
}

function pickVerdict(rng: Rng, quality: number): Verdict {
  const r = rng.next();
  if (r < quality) return 'good';
  return r < quality + (1 - quality) * 0.55 ? 'bad' : 'ugly';
}

function reportCountFor(rng: Rng): number {
  const r = rng.next();
  if (r < 0.62) return rng.int(1, 4);
  if (r < 0.92) return rng.int(5, 10);
  return rng.int(11, 25);
}

let reportSeq = 0;
let confSeq = 0;

function makeReport(rng: Rng, now: Date, room: Room, authors: Author[], v: Verdict, daysAgo: number, tagIds: string[]): Report {
  const created = addDays(now, -daysAgo);
  const stay = addDays(created, -rng.int(1, 6));
  return {
    id: `r${++reportSeq}`,
    roomId: room.id,
    authorId: rng.pick(authors).id,
    verdict: v,
    tags: tagIds,
    ratings: {},
    photos: [],
    stayMonth: monthKey(stay),
    tripType: rng.chance(0.7) ? rng.pick(['business', 'leisure', 'family', 'couple', 'solo'] as const) : undefined,
    createdAt: created.toISOString(),
    status: 'live',
    helpfulCount: rng.chance(0.4) ? rng.int(1, rng.chance(0.15) ? 30 : 8) : 0,
  };
}

function generatedReports(rng: Rng, now: Date, hotel: Hotel, room: Room, authors: Author[]): Report[] {
  const prof = profileFor(rng, hotel, room);
  const n = HERO_HOTELS.has(hotel.id) ? Math.min(6, reportCountFor(rng)) : reportCountFor(rng);
  const out: Report[] = [];
  for (let i = 0; i < n; i++) {
    const v = pickVerdict(rng, prof.quality);
    const t = new Set<string>();
    if (v !== 'good') for (const f of prof.forced) if (rng.chance(f.p)) t.add(f.tag);
    if (v === 'good') {
      for (const id of prof.pos) if (rng.chance(0.55)) t.add(id);
    } else {
      if (t.size === 0 || rng.chance(0.4)) t.add(rng.pick(prof.neg));
      if (v === 'ugly' && rng.chance(0.35)) t.add(rng.pick(prof.neg));
      if (rng.chance(v === 'bad' ? 0.6 : 0.25)) t.add(rng.pick(prof.pos));
    }
    if (t.size === 0) t.add(v === 'good' ? rng.pick(prof.pos) : rng.pick(prof.neg));
    const daysAgo = rng.chance(0.3) ? rng.int(3, 120) : rng.int(3, 900);
    const r = makeReport(rng, now, room, authors, v, daysAgo, [...t]);
    if (rng.chance(0.6)) r.ratings = ratingsFor(rng, v, r.tags);
    if (rng.chance(0.35)) r.note = noteFor(rng, v, r.tags);
    if (rng.chance(0.15)) r.photos = rng.sample(photoCaptions, rng.int(1, 2)).map((c) => `ph:${c}`);
    out.push(r);
  }
  return out;
}

const CAT_OF: Record<string, string> = Object.fromEntries(tags.map((t) => [t.id, t.category]));

function ratingsFor(rng: Rng, v: Verdict, tagIds: string[]): Report['ratings'] {
  const base = v === 'good' ? [3, 5] : v === 'bad' ? [2, 4] : [1, 3];
  const cats = rng.sample(['noise', 'cleanliness', 'view', 'bed', 'bathroom', 'climate', 'wifi', 'space'] as const, rng.int(2, 5));
  const out: Report['ratings'] = {};
  for (const c of cats) out[c] = rng.int(base[0], base[1]) as 1 | 2 | 3 | 4 | 5;
  for (const id of tagIds) {
    const cat = CAT_OF[id] as keyof Report['ratings'];
    if (!['noise', 'cleanliness', 'view', 'bed', 'bathroom', 'climate', 'wifi', 'space'].includes(cat)) continue;
    const positive = tags.find((t) => t.id === id)?.sentiment === 'positive';
    out[cat] = (positive ? rng.int(4, 5) : rng.int(1, 2)) as 1 | 2 | 3 | 4 | 5;
  }
  return out;
}

function noteFor(rng: Rng, v: Verdict, tagIds: string[]): string {
  const withNotes = tagIds.filter((t) => tagNotes[t]);
  if (withNotes.length && rng.chance(0.8)) return rng.pick(tagNotes[rng.pick(withNotes)]);
  return rng.pick(genericNotes[v]);
}

function confirmationsFor(rng: Rng, now: Date, room: Room, reports: Report[], authors: Author[]): Confirmation[] {
  const out: Confirmation[] = [];
  const negTags = new Set(reports.flatMap((r) => r.tags).filter((t) => tags.find((x) => x.id === t)?.sentiment === 'negative'));
  for (const t of negTags) {
    if (!rng.chance(0.3)) continue;
    const n = rng.int(1, 4);
    for (let i = 0; i < n; i++) {
      out.push({ id: `c${++confSeq}`, roomId: room.id, tagId: t, userId: rng.pick(authors).id, kind: 'still_true', createdAt: addDays(now, -rng.int(5, 300)).toISOString() });
    }
  }
  return out;
}

/** Recovery arc: old Ugly "AC broken" → recent "Fixed now" confirmations + Good reports. */
function recoveryArc(rng: Rng, now: Date, room: Room, authors: Author[]): { reports: Report[]; confirmations: Confirmation[] } {
  const reports: Report[] = [];
  for (let i = 0; i < rng.int(3, 5); i++) {
    const r = makeReport(rng, now, room, authors, rng.chance(0.7) ? 'ugly' : 'bad', rng.int(370, 640), ['ac-broken']);
    if (rng.chance(0.5)) r.tags.push('too-hot');
    r.ratings = { climate: 1 };
    reports.push(r);
  }
  for (let i = 0; i < rng.int(2, 4); i++) {
    const r = makeReport(rng, now, room, authors, 'good', rng.int(10, 150), ['ac-works-great']);
    r.tags.push(rng.pick(['comfy-bed', 'dead-quiet', 'spacious', 'great-view']));
    r.ratings = { climate: rng.int(4, 5) as 4 | 5 };
    reports.push(r);
  }
  const confirmations: Confirmation[] = [];
  for (let i = 0; i < rng.int(2, 4); i++) {
    confirmations.push({ id: `c${++confSeq}`, roomId: room.id, tagId: 'ac-broken', userId: rng.pick(authors).id, kind: 'fixed', createdAt: addDays(now, -rng.int(7, 100)).toISOString() });
  }
  return { reports, confirmations };
}

/** Build the whole world. Same seed + same `now` day → identical output. */
export function generateWorld(now: Date, seed = WORLD_SEED): World {
  reportSeq = 0;
  confSeq = 0;
  const rng = createRng(seed);
  const authors = buildAuthors(rng);
  const others = authors.filter((a) => a.id !== ME_ID);
  const rooms: Room[] = [];
  const reports: Report[] = [];
  const confirmations: Confirmation[] = [];
  const heroIds = new Set(heroRooms.map((h) => roomIdFor(h.hotelId, h.number)));
  const reservedEmptyRoomIds = new Set(reservedEmptyRooms.map((r) => roomIdFor(r.hotelId, r.number)));

  for (const hotel of hotels) {
    const hotelRooms = buildRooms(rng, hotel);
    rooms.push(...hotelRooms);
    const candidates = hotelRooms.filter((r) => !heroIds.has(r.id) && !reservedEmptyRoomIds.has(r.id));
    const arcs = new Set(rng.sample(candidates.filter((r) => r.floor > hotel.layout.floors.min + 2), rng.int(2, 3)).map((r) => r.id));
    for (const room of candidates) {
      if (arcs.has(room.id)) {
        const a = recoveryArc(rng, now, room, others);
        reports.push(...a.reports);
        confirmations.push(...a.confirmations);
        continue;
      }
      const interesting = room.near.length > 0 || room.isCorner;
      if (!rng.chance(interesting ? 0.5 : 0.33)) continue;
      const rs = generatedReports(rng, now, hotel, room, others);
      reports.push(...rs);
      confirmations.push(...confirmationsFor(rng, now, room, rs, others));
    }
  }

  // Hero rooms — exact, handcrafted.
  const roomById = new Map(rooms.map((r) => [r.id, r]));
  for (const h of heroRooms) {
    const room = roomById.get(roomIdFor(h.hotelId, h.number));
    if (!room) throw new Error(`Hero room ${h.number} missing from layout`);
    if (h.type) room.type = h.type;
    if (h.sizeSqFt) room.sizeSqFt = h.sizeSqFt;
    if (h.view) room.view = h.view;
    for (const hr of h.reports) {
      const r = makeReport(rng, now, room, others, hr.v, hr.days, [...hr.tags]);
      if (hr.ratings) r.ratings = hr.ratings;
      if (hr.note) r.note = hr.note;
      if (hr.photos) r.photos = hr.photos;
      if (hr.author) r.authorId = hr.author;
      if (hr.helpful !== undefined) r.helpfulCount = hr.helpful;
      reports.push(r);
    }
    for (const c of h.confirmations ?? []) {
      confirmations.push({ id: `c${++confSeq}`, roomId: room.id, tagId: c.tag, userId: rng.pick(others).id, kind: c.kind, createdAt: addDays(now, -c.days).toISOString() });
    }
  }

  // "Me": one scheduled report (stay in progress, publishes after checkout — DECISIONS D6).
  const sched = roomById.get(roomIdFor('chicago-the-lakeview-ashby', '1504'));
  if (sched) {
    const r = makeReport(rng, now, sched, others, 'bad', 1, ['thin-walls', 'great-shower']);
    r.authorId = ME_ID;
    r.status = 'scheduled';
    r.publishAfter = addDays(now, 2).toISOString();
    r.stayMonth = monthKey(now);
    r.note = 'Great shower, but I can hear the room next door. Ask for a room away from the connecting door.';
    r.helpfulCount = 0;
    reports.push(r);
  }

  const tips = hotels.flatMap((h) => buildTips(rng, now, h, others));
  return { now, cities, hotels, rooms, reports, confirmations, tips, authors, reservedEmptyRoomIds };
}
