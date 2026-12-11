/**
 * In-memory world: generated seed + the user's own data from localStorage, merged on load.
 * Synchronous and framework-free; `repo.ts` wraps it in an async API.
 */
import type { Author, City, Confirmation, Hotel, Report, Room, RoomSummary, Tip } from './types';
import { generateWorld, ME_ID, type World } from './generator';
import { summarizeRoom } from './scoring';
import { startOfToday } from '@/lib/dates';

export const STORAGE_KEYS = {
  reports: 'stayzz:v1:world:reports',
  confirmations: 'stayzz:v1:world:confirmations',
  tips: 'stayzz:v1:world:tips',
  helpful: 'stayzz:v1:world:helpful',
  tipVotes: 'stayzz:v1:world:tipVotes',
  flags: 'stayzz:v1:world:flags',
} as const;

export interface UserData {
  reports: Report[];
  confirmations: Confirmation[];
  tips: Tip[];
  helpful: string[];
  tipVotes: string[];
  flags: string[];
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function emptyUserData(): UserData {
  return { reports: [], confirmations: [], tips: [], helpful: [], tipVotes: [], flags: [] };
}

function loadUserData(): UserData {
  if (typeof localStorage === 'undefined') return emptyUserData();
  return {
    reports: read(STORAGE_KEYS.reports, []),
    confirmations: read(STORAGE_KEYS.confirmations, []),
    tips: read(STORAGE_KEYS.tips, []),
    helpful: read(STORAGE_KEYS.helpful, []),
    tipVotes: read(STORAGE_KEYS.tipVotes, []),
    flags: read(STORAGE_KEYS.flags, []),
  };
}

export function saveUserData(key: keyof UserData): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(state().user[key]));
}

export interface WorldState {
  world: World;
  user: UserData;
  roomById: Map<string, Room>;
  roomsByHotel: Map<string, Room[]>;
  hotelById: Map<string, Hotel>;
  cityById: Map<string, City>;
  authorById: Map<string, Author>;
  reportsByRoom: Map<string, Report[]>;
  confsByRoom: Map<string, Confirmation[]>;
  summaryCache: Map<string, RoomSummary>;
  /** Per-hotel caches (stats etc.), dropped when any room in the hotel changes. */
  hotelCache: Map<string, Map<string, unknown>>;
}

let current: WorldState | null = null;

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

function build(): WorldState {
  const world = generateWorld(startOfToday());
  const user = loadUserData();
  const roomsByHotel = new Map<string, Room[]>();
  for (const r of world.rooms) push(roomsByHotel, r.hotelId, r);
  const reportsByRoom = new Map<string, Report[]>();
  for (const r of [...world.reports, ...user.reports]) push(reportsByRoom, r.roomId, r);
  const confsByRoom = new Map<string, Confirmation[]>();
  for (const c of [...world.confirmations, ...user.confirmations]) push(confsByRoom, c.roomId, c);
  return {
    world,
    user,
    roomById: new Map(world.rooms.map((r) => [r.id, r])),
    roomsByHotel,
    hotelById: new Map(world.hotels.map((h) => [h.id, h])),
    cityById: new Map(world.cities.map((c) => [c.id, c])),
    authorById: new Map(world.authors.map((a) => [a.id, a])),
    reportsByRoom,
    confsByRoom,
    summaryCache: new Map(),
    hotelCache: new Map(),
  };
}

/** The lazily-built world. */
export function state(): WorldState {
  if (!current) current = build();
  return current;
}

/** Drop everything and rebuild (after Reset demo data). */
export function rebuild(): void {
  current = null;
}

/** Public = live, or scheduled whose checkout has passed (DECISIONS D6). */
export function isPublic(r: Report, now: Date = new Date()): boolean {
  if (r.status === 'live') return true;
  return r.status === 'scheduled' && !!r.publishAfter && new Date(r.publishAfter) <= now;
}

export function publicReports(roomId: string): Report[] {
  return (state().reportsByRoom.get(roomId) ?? []).filter((r) => isPublic(r));
}

export function confirmations(roomId: string): Confirmation[] {
  return state().confsByRoom.get(roomId) ?? [];
}

/** Cached derived summary for a room. */
export function summary(roomId: string): RoomSummary | undefined {
  const s = state();
  const cached = s.summaryCache.get(roomId);
  if (cached) return cached;
  const room = s.roomById.get(roomId);
  if (!room) return undefined;
  const sum = summarizeRoom(room, publicReports(roomId), confirmations(roomId), new Date());
  s.summaryCache.set(roomId, sum);
  return sum;
}

export function hotelSummaries(hotelId: string): RoomSummary[] {
  return (state().roomsByHotel.get(hotelId) ?? []).map((r) => summary(r.id)!);
}

/** Memoize a per-hotel computation until that hotel changes. */
export function hotelMemo<T>(hotelId: string, key: string, compute: () => T): T {
  const s = state();
  let m = s.hotelCache.get(hotelId);
  if (!m) {
    m = new Map();
    s.hotelCache.set(hotelId, m);
  }
  if (!m.has(key)) m.set(key, compute());
  return m.get(key) as T;
}

export function invalidateRoom(roomId: string): void {
  const s = state();
  s.summaryCache.delete(roomId);
  const room = s.roomById.get(roomId);
  if (room) s.hotelCache.delete(room.hotelId);
  s.hotelCache.delete('*');
}

export function addReport(r: Report): void {
  const s = state();
  s.user.reports.push(r);
  push(s.reportsByRoom, r.roomId, r);
  saveUserData('reports');
  invalidateRoom(r.roomId);
}

export function addConfirmation(c: Confirmation): void {
  const s = state();
  s.user.confirmations.push(c);
  push(s.confsByRoom, c.roomId, c);
  saveUserData('confirmations');
  invalidateRoom(c.roomId);
}

export function myConfirmations(): Confirmation[] {
  return state().user.confirmations.filter((c) => c.userId === ME_ID);
}

/** Every report by me (seed + user-created), any status. */
export function myReports(): Report[] {
  const s = state();
  return [...s.world.reports, ...s.user.reports].filter((r) => r.authorId === ME_ID);
}

export function author(id: string): Author {
  return state().authorById.get(id) ?? { id, handle: 'Guest', points: 0 };
}

export function clearUserData(): void {
  if (typeof localStorage !== 'undefined') for (const k of Object.values(STORAGE_KEYS)) localStorage.removeItem(k);
  rebuild();
}
