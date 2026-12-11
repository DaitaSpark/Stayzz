/**
 * Repository — the ONLY data API components use. Async with fake latency (150–400ms)
 * so loading states are visible. Swap the bodies for real API calls later; signatures stay.
 */
import type {
  Category, City, CityWithStats, Confirmation, HotelWithStats, Notification, Report, ReportDraft,
  ReportWithAuthor, RoomSummary, SubmitResult, Tip, TipWithAuthor, User,
} from './types';
import * as W from './world';
import * as Q from './queries';
import * as I from './insights';
import { ME_ID } from './generator';
import { earnedBadges, levelFor, reportPoints } from './rewards';
import { POINTS } from './seed/gamification';
import { tagById } from './seed/tags';
import { addDays, monthKey } from '@/lib/dates';

export type { HotelSort, HotelFilters, RoomSort, RoomFilters } from './queries';
export type { Trending, SearchResults, FeedItem, TagCloudItem, ChangedRoom } from './insights';

// ── change notifications (screens re-fetch when the world changes) ──
let version = 0;
const listeners = new Set<() => void>();
export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function getVersion(): number {
  return version;
}
function changed() {
  version++;
  listeners.forEach((fn) => fn());
}

/** Fake network latency. Set to 0 in tests via `setLatency(0)`. */
let latency: [number, number] = [150, 400];
export function setLatency(min: number, max = min) {
  latency = [min, max];
}
function delay<T>(fn: () => T): Promise<T> {
  const ms = latency[0] + Math.random() * (latency[1] - latency[0]);
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      try {
        resolve(fn());
      } catch (e) {
        reject(e);
      }
    }, ms),
  );
}

export class NotFoundError extends Error {}
export class AlreadyConfirmedError extends Error {}

// ── reads ──
export const listCities = (): Promise<CityWithStats[]> => delay(() => Q.cityStats());
export const getCity = (id: string): Promise<City> =>
  delay(() => W.state().cityById.get(id) ?? fail(`City ${id} not found`));
export const listHotels = (cityId: string, opts: { sort?: Q.HotelSort; filters?: Q.HotelFilters } = {}): Promise<HotelWithStats[]> =>
  delay(() => Q.listHotelsIn(cityId, opts.sort, opts.filters));
export const getHotel = (id: string): Promise<HotelWithStats> => delay(() => Q.hotelStats(id) ?? fail(`Hotel ${id} not found`));
export const listRooms = (hotelId: string, opts: Parameters<typeof Q.listHotelRooms>[1] = {}): Promise<RoomSummary[]> =>
  delay(() => Q.listHotelRooms(hotelId, opts));
export const getFloor = (hotelId: string, floor: number): Promise<RoomSummary[]> => delay(() => Q.floorSummaries(hotelId, floor));
export const getFloorAverages = (hotelId: string) => delay(() => Q.floorAverages(hotelId));
export const getRoom = (roomId: string): Promise<RoomSummary> => delay(() => W.summary(roomId) ?? fail(`Room ${roomId} not found`));
/** Sync lookup used for validation while typing (no latency). */
export const getRoomNow = (roomId: string): RoomSummary | undefined => W.summary(roomId);
export const findRoomNow = (hotelId: string, number: string): RoomSummary | undefined => Q.roomByNumber(hotelId, number);
export const getHotelNow = (hotelId: string) => W.state().hotelById.get(hotelId);
export const listAllHotelsNow = () => W.state().world.hotels;

export const getHotelOverview = (hotelId: string) =>
  delay(() => {
    const hotel = W.state().hotelById.get(hotelId) ?? fail(`Hotel ${hotelId} not found`);
    return {
      best: Q.bestRooms(hotelId),
      avoid: Q.worstRooms(hotelId),
      cloud: I.hotelTagCloud(hotelId),
      insights: I.floorInsights(hotel),
      changed: I.recentlyChanged(hotelId),
    };
  });

export const similarRooms = (roomId: string) => delay(() => Q.similarRooms(roomId));

/**
 * Split a room's tags into Good / Bad / Ugly columns: positive tags → Good; negative tags →
 * Bad or Ugly, whichever verdict mentions them more (ties → Ugly, the safer call).
 */
export const getRoomColumns = (roomId: string) =>
  delay(() => {
    const sum = W.summary(roomId) ?? fail(`Room ${roomId} not found`);
    const reports = W.publicReports(roomId);
    const cols: Record<'good' | 'bad' | 'ugly', typeof sum.topTags> = { good: [], bad: [], ugly: [] };
    for (const t of sum.topTags) {
      const c = { good: 0, bad: 0, ugly: 0 };
      for (const r of reports) if (r.tags.includes(t.tagId)) c[r.verdict]++;
      // Positive tags always live under Good; negative tags go to Bad or Ugly by where they're reported most.
      const col = tagSentimentColumn(t.tagId) === 'good' ? 'good' : c.bad > c.ugly ? 'bad' : 'ugly';
      cols[col].push(t);
    }
    return cols;
  });

function tagSentimentColumn(tagId: string): 'good' | 'ugly' {
  return tagById[tagId]?.sentiment === 'positive' ? 'good' : 'ugly';
}

/** All photos posted for a room, newest first. */
export const getRoomPhotos = (roomId: string) =>
  delay(() =>
    W.publicReports(roomId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .flatMap((r) => r.photos),
  );

export const listReports = (
  roomId: string,
  opts: { filter?: 'all' | 'good' | 'bad' | 'ugly' | 'photos'; sort?: 'newest' | 'helpful' } = {},
): Promise<ReportWithAuthor[]> =>
  delay(() => {
    let list = W.publicReports(roomId).map(I.withAuthor);
    const f = opts.filter ?? 'all';
    if (f === 'photos') list = list.filter((r) => r.photos.length > 0);
    else if (f !== 'all') list = list.filter((r) => r.verdict === f);
    return list.sort((a, b) =>
      opts.sort === 'helpful' ? b.helpfulCount - a.helpfulCount || b.createdAt.localeCompare(a.createdAt) : b.createdAt.localeCompare(a.createdAt),
    );
  });

export const listTips = (hotelId: string): Promise<TipWithAuthor[]> =>
  delay(() => {
    const s = W.state();
    return [...s.world.tips, ...s.user.tips]
      .filter((t) => t.hotelId === hotelId)
      .map((t) => ({ ...t, upvotes: t.upvotes + (s.user.tipVotes.includes(t.id) ? 1 : 0), author: W.author(t.authorId) }))
      .sort((a, b) => b.upvotes - a.upvotes);
  });
export const hasVotedTip = (tipId: string) => W.state().user.tipVotes.includes(tipId);

export const search = (q: string) => delay(() => I.search(q));
export const trending = (shuffle = 0) => delay(() => I.trending(shuffle));
export const hotelActivity = (hotelId: string) => delay(() => I.hotelActivity(hotelId));
export const movers = () => delay(() => I.movers());

/** My ratings (seed + mine), newest first, with live/scheduled status resolved. */
export const listMyReports = (): Promise<ReportWithAuthor[]> =>
  delay(() =>
    W.myReports()
      .map((r) => ({ ...I.withAuthor(r), status: W.isPublic(r) ? ('live' as const) : r.status }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );

export const myStats = () =>
  delay(() => {
    const reps = W.myReports();
    const cities = new Set(reps.map((r) => W.state().hotelById.get(W.state().roomById.get(r.roomId)?.hotelId ?? '')?.cityId));
    return {
      reports: reps.length,
      confirmations: W.myConfirmations().length,
      helpful: reps.reduce((a, r) => a + r.helpfulCount, 0) + W.state().user.helpful.filter((id) => reps.some((r) => r.id === id)).length,
      cities: [...cities].filter(Boolean).length,
    };
  });

export const hasConfirmed = (roomId: string, tagId: string): boolean =>
  W.myConfirmations().some((c) => c.roomId === roomId && c.tagId === tagId);
export const hasMarkedHelpful = (reportId: string) => W.state().user.helpful.includes(reportId);
export const hasFlagged = (reportId: string) => W.state().user.flags.includes(reportId);

/** Mock notifications for the Activity tab (seed + derived). */
export const listNotifications = (): Promise<Notification[]> =>
  delay(() => {
    const now = new Date();
    const s2231 = W.summary('las-vegas-the-meridian-tower-2231');
    const ago = (d: number) => addDays(now, -d).toISOString();
    const own = W.state().user.reports.filter((r) => r.authorId === ME_ID).slice(-3).reverse();
    const derived: Notification[] = own.map((r) => ({
      id: `n-own-${r.id}`,
      kind: 'confirmations',
      text: W.isPublic(r)
        ? `Your rating on Room ${W.state().roomById.get(r.roomId)?.number} is live. Thanks for helping the next guest!`
        : `Your rating on Room ${W.state().roomById.get(r.roomId)?.number} goes live after checkout.`,
      createdAt: r.createdAt,
      link: `/room/${r.roomId}`,
    }));
    return [
      ...derived,
      { id: 'n1', kind: 'confirmations', text: '3 guests confirmed your rating on Room 1108 (+15 pts)', createdAt: ago(1), link: '/room/las-vegas-the-meridian-tower-1108' },
      { id: 'n2', kind: 'saved_changed', text: `A room you saved changed: 2231 is now ${s2231?.score ?? 94}`, createdAt: ago(2), link: '/room/las-vegas-the-meridian-tower-2231' },
      { id: 'n3', kind: 'badge', text: 'New badge: Night Owl', createdAt: ago(6), link: '/me/badges' },
      { id: 'n4', kind: 'helpful', text: 'Your Room 1108 report was marked helpful (+2 pts)', createdAt: ago(9), link: '/room/las-vegas-the-meridian-tower-1108' },
    ];
  });

// ── writes ──
type UserSnap = Pick<User, 'points' | 'badges' | 'upcomingStay'>;

function newBadges(user: UserSnap, tipsBonus = 0): string[] {
  const s = W.state();
  const all = earnedBadges({
    myReports: W.myReports(),
    myConfirmations: W.myConfirmations(),
    tipCount: s.user.tips.length + tipsBonus,
    roomById: (id) => s.roomById.get(id),
    cityOfHotel: (h) => s.hotelById.get(h)?.cityId,
  });
  return all.filter((b) => !user.badges.includes(b));
}

/** Validate + publish a report. Returns points, new badges and level-up for the store to apply (D10). */
export function submitReport(draft: ReportDraft, user: UserSnap): Promise<SubmitResult> {
  return delay(() => {
    if (!draft.hotelId || !draft.roomNumber || !draft.verdict || !draft.stayMonth) throw new Error('Rating is incomplete');
    if (draft.tags.length + draft.customTags.length + draft.agreedTags.length === 0) throw new Error('Pick at least one tag');
    const room = Q.roomByNumber(draft.hotelId, draft.roomNumber);
    if (!room) throw new Error(`Room ${draft.roomNumber} is not in this hotel`);
    const roomId = room.room.id;
    const isFirstReport = W.publicReports(roomId).length === 0;
    const now = new Date();
    const scheduled = draft.stayingNow;
    const checkout = user.upcomingStay?.hotelId === draft.hotelId ? user.upcomingStay.checkOut : addDays(now, 1).toISOString();
    const agreed = draft.agreedTags.filter((t) => !hasConfirmed(roomId, t)).slice(0, POINTS.maxAgreesPerReport);
    const report: Report = {
      id: `me-${now.getTime()}`,
      roomId,
      authorId: ME_ID,
      verdict: draft.verdict,
      tags: Array.from(new Set([...draft.tags, ...agreed])),
      customTags: draft.customTags,
      ratings: draft.ratings,
      note: draft.note.trim() || undefined,
      photos: draft.photos.slice(0, POINTS.maxPhotos),
      stayMonth: draft.stayMonth > monthKey(now) ? monthKey(now) : draft.stayMonth,
      tripType: draft.tripType,
      createdAt: now.toISOString(),
      status: scheduled ? 'scheduled' : 'live',
      publishAfter: scheduled ? checkout : undefined,
      helpfulCount: 0,
    };
    W.addReport(report);
    for (const t of agreed) W.addConfirmation(conf(roomId, t, 'still_true'));
    const pts = reportPoints({ ...draft, agreedTags: agreed }, { isFirstReport });
    const badges = newBadges(user);
    const before = levelFor(user.points).level.name;
    const after = levelFor(user.points + pts.total).level.name;
    changed();
    return { report, pointsEarned: pts.total, breakdown: pts.lines, newBadges: badges, levelUp: after !== before ? after : undefined };
  });
}

function conf(roomId: string, tagId: string, kind: Confirmation['kind']): Confirmation {
  return { id: `mc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, roomId, tagId, userId: ME_ID, kind, createdAt: new Date().toISOString() };
}

/** "Still true" / "Fixed now" on a tag. One per user per tag per room. */
export function confirmTag(roomId: string, tagId: string, kind: Confirmation['kind'], user: UserSnap): Promise<{ pointsEarned: number; newBadges: string[] }> {
  return delay(() => {
    if (hasConfirmed(roomId, tagId)) throw new AlreadyConfirmedError('You already confirmed this');
    W.addConfirmation(conf(roomId, tagId, kind));
    const badges = newBadges(user);
    changed();
    return { pointsEarned: POINTS.confirm, newBadges: badges };
  });
}

export function markHelpful(reportId: string): Promise<void> {
  return delay(() => {
    const s = W.state();
    if (s.user.helpful.includes(reportId)) return;
    s.user.helpful.push(reportId);
    W.saveUserData('helpful');
    changed();
  });
}

export function flagReport(reportId: string): Promise<void> {
  return delay(() => {
    const s = W.state();
    if (!s.user.flags.includes(reportId)) s.user.flags.push(reportId);
    W.saveUserData('flags');
    changed();
  });
}

export function addTip(hotelId: string, text: string, user: UserSnap): Promise<{ tip: Tip; pointsEarned: number; newBadges: string[] }> {
  return delay(() => {
    const clean = text.trim();
    if (clean.length < 10) throw new Error('Tips need at least 10 characters');
    const tip: Tip = { id: `me-tip-${Date.now()}`, hotelId, authorId: ME_ID, text: clean.slice(0, 280), upvotes: 0, createdAt: new Date().toISOString() };
    const badges = newBadges(user, 1);
    W.state().user.tips.push(tip);
    W.saveUserData('tips');
    changed();
    return { tip, pointsEarned: POINTS.tip, newBadges: badges };
  });
}

export function upvoteTip(tipId: string): Promise<void> {
  return delay(() => {
    const s = W.state();
    if (s.user.tipVotes.includes(tipId)) return;
    s.user.tipVotes.push(tipId);
    W.saveUserData('tipVotes');
    changed();
  });
}

/** Clear every user-created world record and reseed. (The user store resets itself.) */
export function resetDemo(): Promise<void> {
  return delay(() => {
    W.clearUserData();
    changed();
  });
}

export type { Category };

function fail(msg: string): never {
  throw new NotFoundError(msg);
}
