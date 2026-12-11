/** Synchronous read queries over the world (wrapped by repo.ts with latency). */
import type { Category, CityWithStats, HotelWithStats, RoomSummary, RoomType, Verdict, ViewType } from './types';
import { author, hotelMemo, hotelSummaries, isPublic, publicReports, state, summary, confirmations } from './world';
import { hotelScore, rankScore, roomScore, scoreBand } from './scoring';
import { addDays } from '@/lib/dates';

export type HotelSort = 'best' | 'most_reports' | 'most_improved' | 'az';
export interface HotelFilters {
  priceTiers?: number[];
  neighborhoods?: string[];
  tenGoodRooms?: boolean;
}

export function hotelStats(hotelId: string): HotelWithStats | undefined {
  const s = state();
  const hotel = s.hotelById.get(hotelId);
  if (!hotel) return undefined;
  return hotelMemo(hotelId, 'stats', () => {
    const sums = hotelSummaries(hotelId);
    const reported = sums.filter((x) => x.reportCount > 0);
    const counts = { good: 0, bad: 0, ugly: 0 };
    for (const x of reported) {
      counts.good += x.counts.good;
      counts.bad += x.counts.bad;
      counts.ugly += x.counts.ugly;
    }
    const best = reported.filter((x) => x.reportCount >= 3).sort((a, b) => rankScore(b.score, b.reportCount) - rankScore(a.score, a.reportCount))[0];
    const score = hotelScore(reported);
    return {
      ...hotel,
      cityName: s.cityById.get(hotel.cityId)?.name ?? '',
      score,
      counts,
      reportCount: reported.reduce((a, x) => a + x.reportCount, 0),
      reportedRoomCount: reported.length,
      roomCount: sums.length,
      bestRoom: best ? { id: best.room.id, number: best.room.number } : null,
      improvement: score === null ? 0 : score - (hotelScoreAt(hotelId, addDays(new Date(), -90)) ?? score),
      goodRoomCount: reported.filter((x) => scoreBand(x.score) === 'good').length,
    };
  });
}

function hotelScoreAt(hotelId: string, at: Date): number | null {
  const iso = at.toISOString();
  const rooms = (state().roomsByHotel.get(hotelId) ?? []).map((room) => {
    const rs = publicReports(room.id).filter((r) => r.createdAt <= iso);
    const cs = confirmations(room.id).filter((c) => c.createdAt <= iso);
    return { score: roomScore(rs, cs, at), reportCount: rs.length };
  });
  return hotelScore(rooms);
}

export function cityStats(): CityWithStats[] {
  const s = state();
  return s.world.cities.map((c) => {
    const hs = s.world.hotels.filter((h) => h.cityId === c.id);
    return { ...c, hotelCount: hs.length, reportCount: hs.reduce((a, h) => a + (hotelStats(h.id)?.reportCount ?? 0), 0) };
  });
}

export function listHotelsIn(cityId: string, sort: HotelSort = 'best', f: HotelFilters = {}): HotelWithStats[] {
  let list = state()
    .world.hotels.filter((h) => h.cityId === cityId)
    .map((h) => hotelStats(h.id)!);
  if (f.priceTiers?.length) list = list.filter((h) => f.priceTiers!.includes(h.priceTier));
  if (f.neighborhoods?.length) list = list.filter((h) => f.neighborhoods!.includes(h.neighborhood));
  if (f.tenGoodRooms) list = list.filter((h) => h.goodRoomCount >= 10);
  const by: Record<HotelSort, (a: HotelWithStats, b: HotelWithStats) => number> = {
    best: (a, b) => (b.score ?? -1) - (a.score ?? -1),
    most_reports: (a, b) => b.reportCount - a.reportCount,
    most_improved: (a, b) => b.improvement - a.improvement,
    az: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(by[sort]);
}

export type RoomSort = 'for_you' | 'highest' | 'lowest' | 'most_reports' | 'recent';
export interface RoomFilters {
  verdicts?: Verdict[];
  floorMin?: number;
  floorMax?: number;
  types?: RoomType[];
  views?: ViewType[];
  hasPhotos?: boolean;
}

/** "Best for you": 60% overall score + 40% the user's priority categories. */
export function forYouScore(s: RoomSummary, priorities: Category[]): number {
  const base = rankScore(s.score, s.reportCount);
  const vals = priorities.map((c) => s.categoryScores[c]).filter((v): v is number => v !== undefined);
  if (vals.length === 0) return base;
  const pri = ((vals.reduce((a, b) => a + b, 0) / vals.length - 1) / 4) * 100;
  return base * 0.6 + rankScore(pri, s.reportCount) * 0.4;
}

export function listHotelRooms(
  hotelId: string,
  opts: { sort?: RoomSort; filters?: RoomFilters; query?: string; priorities?: Category[] } = {},
): RoomSummary[] {
  const q = opts.query?.trim();
  let list = hotelSummaries(hotelId).filter((s) => s.reportCount > 0);
  if (q) list = hotelSummaries(hotelId).filter((s) => s.room.number.startsWith(q) || s.room.number.replace(/^0/, '').startsWith(q));
  if (q) list = list.filter((s) => s.reportCount > 0 || s.room.number === q.padStart(4, '0'));
  const f = opts.filters ?? {};
  if (f.verdicts?.length) list = list.filter((s) => s.verdict && f.verdicts!.includes(s.verdict));
  if (f.floorMin !== undefined) list = list.filter((s) => s.room.floor >= f.floorMin!);
  if (f.floorMax !== undefined) list = list.filter((s) => s.room.floor <= f.floorMax!);
  if (f.types?.length) list = list.filter((s) => f.types!.includes(s.room.type));
  if (f.views?.length) list = list.filter((s) => f.views!.includes(s.room.view));
  if (f.hasPhotos) list = list.filter((s) => s.hasPhotos);
  const pri = opts.priorities ?? [];
  const by: Record<RoomSort, (a: RoomSummary, b: RoomSummary) => number> = {
    for_you: (a, b) => forYouScore(b, pri) - forYouScore(a, pri),
    highest: (a, b) => rankScore(b.score, b.reportCount) - rankScore(a.score, a.reportCount),
    lowest: (a, b) => rankScore(a.score, a.reportCount) - rankScore(b.score, b.reportCount),
    most_reports: (a, b) => b.reportCount - a.reportCount,
    recent: (a, b) => (b.lastReportedAt ?? '').localeCompare(a.lastReportedAt ?? ''),
  };
  return list.sort(by[opts.sort ?? 'for_you']);
}

/** Best or worst rooms with enough reports to trust. */
export function bestRooms(hotelId: string, n = 3): RoomSummary[] {
  return hotelSummaries(hotelId)
    .filter((s) => s.reportCount >= 3 && scoreBand(s.score) === 'good')
    .sort((a, b) => rankScore(b.score, b.reportCount) - rankScore(a.score, a.reportCount))
    .slice(0, n);
}

export function worstRooms(hotelId: string, n = 3): RoomSummary[] {
  return hotelSummaries(hotelId)
    .filter((s) => s.reportCount >= 3 && scoreBand(s.score) === 'ugly')
    .sort((a, b) => rankScore(a.score, a.reportCount) - rankScore(b.score, b.reportCount))
    .slice(0, n);
}

export function floorSummaries(hotelId: string, floor: number): RoomSummary[] {
  return hotelSummaries(hotelId)
    .filter((s) => s.room.floor === floor)
    .sort((a, b) => a.room.index - b.room.index);
}

/** Average score per floor (null when no reports) — for FloorPicker dots. */
export function floorAverages(hotelId: string): Array<{ floor: number; score: number | null }> {
  return hotelMemo(hotelId, 'floors', () => {
    const h = state().hotelById.get(hotelId)!;
    const out: Array<{ floor: number; score: number | null }> = [];
    for (let f = h.layout.floors.min; f <= h.layout.floors.max; f++) out.push({ floor: f, score: hotelScore(floorSummaries(hotelId, f)) });
    return out;
  });
}

export function similarRooms(roomId: string, n = 3): RoomSummary[] {
  const me = summary(roomId);
  if (!me) return [];
  const base = me.score ?? 0;
  return hotelSummaries(me.room.hotelId)
    .filter((s) => s.room.id !== roomId && s.reportCount >= 2 && (s.score ?? 0) > base)
    .map((s) => ({ s, d: Math.abs(s.room.floor - me.room.floor) + (s.room.type === me.room.type ? 0 : 4) }))
    .sort((a, b) => a.d - b.d || (b.s.score ?? 0) - (a.s.score ?? 0))
    .slice(0, n)
    .map((x) => x.s);
}

/** Room number exists in hotel layout? */
export function roomByNumber(hotelId: string, number: string): RoomSummary | undefined {
  const n = number.padStart(4, '0');
  return summary(`${hotelId}-${n}`);
}

export function authorOf(id: string) {
  return author(id);
}

/** Newest public reports across all hotels (cached until anything changes). */
export function allPublicReportsSorted(): ReturnType<typeof publicReports> {
  return hotelMemo('*', 'recent', () =>
    [...state().reportsByRoom.values()]
      .flat()
      .filter((r) => isPublic(r))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 300),
  );
}
