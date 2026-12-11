/** Narrative insights: tag cloud, floor sentences, recent changes, feeds, search, trending. */
import type { Hotel, ReportWithAuthor, RoomSummary, Sentiment } from './types';
import { author, confirmations, hotelMemo, hotelSummaries, state, summary } from './world';
import { allPublicReportsSorted, hotelStats } from './queries';
import { scoreBand } from './scoring';
import { tagById } from './seed/tags';
import { endingList } from './tipsGen';
import { daysBetween } from '@/lib/dates';

export interface TagCloudItem {
  tagId: string;
  label: string;
  count: number;
  sentiment: Sentiment;
}

export function hotelTagCloud(hotelId: string, n = 14): TagCloudItem[] {
  return hotelMemo(hotelId, 'cloud', () => {
    const acc = new Map<string, number>();
    for (const s of hotelSummaries(hotelId)) for (const t of s.topTags) acc.set(t.tagId, (acc.get(t.tagId) ?? 0) + t.count);
    return [...acc.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([tagId, count]) => ({ tagId, count, label: tagById[tagId]?.label ?? tagId, sentiment: tagById[tagId]?.sentiment ?? 'negative' }));
  });
}

function tagShare(rooms: RoomSummary[], tagId: string): number {
  const reported = rooms.filter((r) => r.reportCount > 0);
  if (reported.length === 0) return 0;
  return reported.filter((r) => r.topTags.some((t) => t.tagId === tagId && !t.likelyFixed)).length / reported.length;
}

/** Auto-generated floor sentences, only when the data backs them up. */
export function floorInsights(hotel: Hotel): string[] {
  return hotelMemo(hotel.id, 'insights', () => {
    const L = hotel.layout;
    const all = hotelSummaries(hotel.id);
    const out: string[] = [];
    const streetParity = L.sides.street === 'even' ? 0 : 1;
    const lowStreet = all.filter((s) => s.room.floor <= 5 && s.room.index % 2 === streetParity);
    if (tagShare(lowStreet, 'street-noise') > 0.2) {
      out.push(`Floors ${L.floors.min}–${Math.min(5, L.floors.max)} on the ${L.sides[L.sides.street].label} report street noise.`);
    }
    const corners = all.filter((s) => L.cornerRooms.includes(s.room.index) && s.room.index > 2);
    const cornerScore = avg(corners.map((s) => s.score));
    if (cornerScore !== null && cornerScore >= 70) {
      out.push(`Rooms ending in ${endingList(L.cornerRooms.filter((c) => c > 2))} are corner rooms with views.`);
    }
    const ice = all.filter((s) => L.iceMachineNear.includes(s.room.index));
    if (tagShare(ice, 'ice-machine') > 0.25) out.push(`Rooms ending in ${endingList(L.iceMachineNear)} are next to the ice machine.`);
    const elev = all.filter((s) => L.elevatorNear.includes(s.room.index));
    if (tagShare(elev, 'elevator-noise') > 0.2) out.push(`Rooms ending in ${endingList(L.elevatorNear)} hear the elevators.`);
    const mid = Math.round((L.floors.min + L.floors.max) / 2);
    const high = avg(all.filter((s) => s.room.floor > mid).map((s) => s.score));
    const low = avg(all.filter((s) => s.room.floor <= mid).map((s) => s.score));
    if (high !== null && low !== null && high - low >= 8) out.push(`Floors above ${mid} score ${Math.round(high - low)} points higher on average.`);
    return out;
  });
}

function avg(xs: Array<number | null>): number | null {
  const v = xs.filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

export interface ChangedRoom {
  summary: RoomSummary;
  text: string;
}

/** Rooms whose issues were recently confirmed fixed — "Room 1108 improved: AC fixed (3 confirmations)". */
export function recentlyChanged(hotelId: string, n = 3): ChangedRoom[] {
  return hotelMemo(hotelId, 'changed', () => {
    const out: ChangedRoom[] = [];
    for (const s of hotelSummaries(hotelId)) {
      const fixed = s.topTags.find((t) => t.likelyFixed);
      if (!fixed) continue;
      const label = tagById[fixed.tagId]?.label.replace(/ broken$/i, '') ?? 'Issue';
      out.push({ summary: s, text: `Room ${s.room.number} improved: ${label} fixed (${fixed.fixedCount} confirmation${fixed.fixedCount > 1 ? 's' : ''})` });
    }
    return out.sort((a, b) => (b.summary.lastReportedAt ?? '').localeCompare(a.summary.lastReportedAt ?? '')).slice(0, n);
  });
}

export function withAuthor(r: ReturnType<typeof allPublicReportsSorted>[number]): ReportWithAuthor {
  const s = state();
  const room = s.roomById.get(r.roomId)!;
  const helpfulBoost = s.user.helpful.includes(r.id) ? 1 : 0;
  return { ...r, helpfulCount: r.helpfulCount + helpfulBoost, author: author(r.authorId), room, hotelName: s.hotelById.get(room.hotelId)?.name ?? '' };
}

export interface FeedItem {
  id: string;
  kind: 'report' | 'confirmation';
  createdAt: string;
  roomId: string;
  roomNumber: string;
  text: string;
  verdict?: ReportWithAuthor['verdict'];
  handle: string;
}

/** Hotel activity: reports + confirmations, newest first. */
export function hotelActivity(hotelId: string, n = 30): FeedItem[] {
  const s = state();
  const rooms = s.roomsByHotel.get(hotelId) ?? [];
  const items: FeedItem[] = [];
  for (const room of rooms) {
    for (const r of (s.reportsByRoom.get(room.id) ?? []).filter((x) => x.status === 'live')) {
      const top = r.tags[0] ? tagById[r.tags[0]]?.label : undefined;
      items.push({ id: r.id, kind: 'report', createdAt: r.createdAt, roomId: room.id, roomNumber: room.number, verdict: r.verdict, handle: author(r.authorId).handle, text: top ? `reported ${top.toLowerCase()}` : 'reported this room' });
    }
    for (const c of confirmations(room.id)) {
      const label = tagById[c.tagId]?.label ?? c.tagId;
      items.push({ id: c.id, kind: 'confirmation', createdAt: c.createdAt, roomId: room.id, roomNumber: room.number, handle: author(c.userId).handle, text: c.kind === 'fixed' ? `says “${label}” is fixed now` : `confirmed “${label}” is still true` });
    }
  }
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, n);
}

export interface Trending {
  rooms: RoomSummary[];
  freshReports: ReportWithAuthor[];
  avoid: RoomSummary[];
}

const PINNED_TRENDING = ['las-vegas-the-meridian-tower-2231', 'chicago-the-lakeview-ashby-1731'];
const PINNED_AVOID = ['las-vegas-the-meridian-tower-2214'];

/** Home feed. `shuffle` reorders the non-pinned trending rooms (pull-to-refresh). */
export function trending(shuffle = 0): Trending {
  const recent = allPublicReportsSorted();
  const now = new Date();
  const activity = new Map<string, number>();
  for (const r of recent) if (daysBetween(r.createdAt, now) <= 90) activity.set(r.roomId, (activity.get(r.roomId) ?? 0) + 1);
  const ranked = [...activity.keys()].map((id) => summary(id)!).filter((s) => s.reportCount >= 3);
  const good = ranked.filter((s) => scoreBand(s.score) === 'good' && !PINNED_TRENDING.includes(s.room.id));
  const rotated = good.slice(shuffle % Math.max(1, good.length)).concat(good.slice(0, shuffle % Math.max(1, good.length)));
  const rooms = [...PINNED_TRENDING.map((id) => summary(id)!), ...rotated].slice(0, 8);
  const ugly = ranked.filter((s) => scoreBand(s.score) === 'ugly' && !PINNED_AVOID.includes(s.room.id));
  const avoid = [...PINNED_AVOID.map((id) => summary(id)!), ...ugly.sort((a, b) => b.reportCount - a.reportCount)].slice(0, 3);
  return { rooms, avoid, freshReports: recent.slice(0, 5).map(withAuthor) };
}

export interface SearchResults {
  cities: ReturnType<typeof state>['world']['cities'];
  hotels: NonNullable<ReturnType<typeof hotelStats>>[];
  rooms: RoomSummary[];
}

export function search(q: string): SearchResults {
  const s = state();
  const query = q.trim().toLowerCase();
  if (!query) return { cities: [], hotels: [], rooms: [] };
  const cities = s.world.cities.filter((c) => c.name.toLowerCase().includes(query) || c.state.toLowerCase() === query);
  const cityIds = new Set(cities.map((c) => c.id));
  const hotels = s.world.hotels
    .filter((h) => h.name.toLowerCase().includes(query) || h.neighborhood.toLowerCase().includes(query) || cityIds.has(h.cityId))
    .map((h) => hotelStats(h.id)!);
  let rooms: RoomSummary[] = [];
  if (/^\d{3,4}$/.test(query)) {
    const n = query.padStart(4, '0');
    rooms = s.world.hotels
      .map((h) => summary(`${h.id}-${n}`))
      .filter((x): x is RoomSummary => !!x && x.reportCount > 0)
      .sort((a, b) => b.reportCount - a.reportCount);
  }
  return { cities, hotels, rooms };
}

/** Biggest score movers (last ~3 months of trend) and hottest hotels (reports in 30 days). */
export function movers(n = 6): { rooms: Array<{ summary: RoomSummary; delta: number }>; hotels: Array<{ hotel: NonNullable<ReturnType<typeof hotelStats>>; recent: number }> } {
  return hotelMemo('*', 'movers', () => {
    const now = new Date();
    const recent = allPublicReportsSorted().filter((r) => daysBetween(r.createdAt, now) <= 60);
    const roomIds = new Set(recent.map((r) => r.roomId));
    const rooms = [...roomIds]
      .map((id) => summary(id)!)
      .map((s) => {
        const t = s.trend;
        const from = t.length >= 4 ? t[t.length - 4].score : t[0]?.score ?? s.score ?? 0;
        return { summary: s, delta: (s.score ?? 0) - from };
      })
      .filter((x) => Math.abs(x.delta) >= 5)
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
      .slice(0, n);
    const byHotel = new Map<string, number>();
    for (const r of recent) {
      const h = state().roomById.get(r.roomId)?.hotelId;
      if (h && daysBetween(r.createdAt, now) <= 30) byHotel.set(h, (byHotel.get(h) ?? 0) + 1);
    }
    const hotels = [...byHotel.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([id, c]) => ({ hotel: hotelStats(id)!, recent: c }));
    return { rooms, hotels };
  });
}

