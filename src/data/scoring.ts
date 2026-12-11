/**
 * Pure scoring functions — docs/07-data-model-and-mock-data.md → Scoring.
 * No I/O, no globals: every function takes `now` so tests are deterministic.
 */
import type {
  Category,
  Confidence,
  Confirmation,
  Lens,
  Rating,
  Report,
  RoomSummary,
  Room,
  TagStat,
  TrendPoint,
  Verdict,
} from './types';
import { tagById } from './seed/tags';
import { daysBetween, endOfMonth, monthKeyOffset, shortMonth } from '@/lib/dates';

export const VERDICT_VALUE: Record<Verdict, number> = { good: 100, bad: 45, ugly: 5 };
const VERDICT_RANK: Record<Verdict, number> = { good: 0, bad: 1, ugly: 2 };
const LIKELY_FIXED_WINDOW_DAYS = 120;

export type Band = Verdict | 'none';

/** w = 0.5 ^ (ageInDays / 180): 6 months old counts half, 1 year a quarter. */
export function recencyWeight(ageDays: number): number {
  return Math.pow(0.5, Math.max(0, ageDays) / 180);
}

export function reportWeight(r: Pick<Report, 'createdAt'>, now: Date): number {
  return recencyWeight(daysBetween(r.createdAt, now));
}

/** Score band → color token. 75+ good, 45–74 bad, <45 ugly, null none. */
export function scoreBand(score: number | null): Band {
  if (score === null) return 'none';
  if (score >= 75) return 'good';
  if (score >= 45) return 'bad';
  return 'ugly';
}

export function confidenceFor(reportCount: number): Confidence {
  if (reportCount < 3) return 'low';
  if (reportCount < 10) return 'medium';
  return 'high';
}

function avgRating(r: Report): number | null {
  const vals = Object.values(r.ratings).filter((v): v is Rating => typeof v === 'number');
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

interface TagCounts {
  reportsWithTag: number;
  stillTrue: number;
  fixed: number;
}

function countTag(tagId: string, reports: Report[], confirmations: Confirmation[]): TagCounts {
  let reportsWithTag = 0;
  for (const r of reports) if (r.tags.includes(tagId)) reportsWithTag++;
  let stillTrue = 0;
  let fixed = 0;
  for (const c of confirmations) {
    if (c.tagId !== tagId) continue;
    if (c.kind === 'fixed') fixed++;
    else stillTrue++;
  }
  return { reportsWithTag, stillTrue, fixed };
}

function negativeTagIds(reports: Report[], confirmations: Confirmation[]): string[] {
  const ids = new Set<string>();
  for (const r of reports) for (const t of r.tags) if (tagById[t]?.sentiment === 'negative') ids.add(t);
  for (const c of confirmations) if (tagById[c.tagId]?.sentiment === 'negative') ids.add(c.tagId);
  return [...ids];
}

/**
 * Room score 0–100 (null with no reports):
 * base = weighted mean of verdict values; + (ratingAvg − 3) × 5; + Σ 4 × fixedRatio per negative tag (cap +12).
 */
export function roomScore(reports: Report[], confirmations: Confirmation[], now: Date): number | null {
  if (reports.length === 0) return null;
  let wSum = 0;
  let vSum = 0;
  let rwSum = 0;
  let rSum = 0;
  for (const r of reports) {
    const w = reportWeight(r, now);
    wSum += w;
    vSum += w * VERDICT_VALUE[r.verdict];
    const a = avgRating(r);
    if (a !== null) {
      rwSum += w;
      rSum += w * a;
    }
  }
  const base = vSum / wSum;
  const ratingAdj = rwSum > 0 ? (rSum / rwSum - 3) * 5 : 0;
  let confirmAdj = 0;
  for (const tagId of negativeTagIds(reports, confirmations)) {
    const c = countTag(tagId, reports, confirmations);
    const denom = c.stillTrue + c.fixed + c.reportsWithTag;
    if (denom > 0) confirmAdj += 4 * (c.fixed / denom);
  }
  confirmAdj = Math.min(confirmAdj, 12);
  return clamp(Math.round(base + ratingAdj + confirmAdj), 0, 100);
}

/** Weighted verdict counts; highest wins; ties go to the worse verdict (safer for guests). */
export function dominantVerdict(reports: Report[], now: Date): Verdict | null {
  if (reports.length === 0) return null;
  const w: Record<Verdict, number> = { good: 0, bad: 0, ugly: 0 };
  for (const r of reports) w[r.verdict] += reportWeight(r, now);
  const order: Verdict[] = ['ugly', 'bad', 'good'];
  let best: Verdict = 'ugly';
  for (const v of order) if (w[v] > w[best] + 1e-9) best = v;
  return best;
}

export function verdictCounts(reports: Report[]): { good: number; bad: number; ugly: number } {
  const c = { good: 0, bad: 0, ugly: 0 };
  for (const r of reports) c[r.verdict]++;
  return c;
}

/** Recency-weighted average rating (1..5) per category. */
export function categoryScores(reports: Report[], now: Date): Partial<Record<Category, number>> {
  const acc: Partial<Record<Category, { w: number; s: number }>> = {};
  for (const r of reports) {
    const w = reportWeight(r, now);
    for (const [cat, val] of Object.entries(r.ratings) as Array<[Category, Rating]>) {
      const a = (acc[cat] ??= { w: 0, s: 0 });
      a.w += w;
      a.s += w * val;
    }
  }
  const out: Partial<Record<Category, number>> = {};
  for (const [cat, a] of Object.entries(acc) as Array<[Category, { w: number; s: number }]>) {
    out[cat] = Math.round((a.s / a.w) * 10) / 10;
  }
  return out;
}

/**
 * Per-tag stats. count = reports with tag + "still true" confirmations.
 * likelyFixed when, in the last 120 days, fixed ≥ 2 and fixed > stillTrue.
 */
export function tagStats(reports: Report[], confirmations: Confirmation[], now: Date): TagStat[] {
  const map = new Map<string, TagStat & { recentFixed: number; recentStill: number }>();
  const get = (tagId: string) => {
    let s = map.get(tagId);
    if (!s) {
      s = { tagId, count: 0, stillTrue: 0, fixedCount: 0, lastConfirmedAt: '', likelyFixed: false, recentFixed: 0, recentStill: 0 };
      map.set(tagId, s);
    }
    return s;
  };
  for (const r of reports) {
    for (const t of r.tags) {
      const s = get(t);
      s.count++;
      if (r.createdAt > s.lastConfirmedAt) s.lastConfirmedAt = r.createdAt;
    }
  }
  for (const c of confirmations) {
    const s = get(c.tagId);
    const recent = daysBetween(c.createdAt, now) <= LIKELY_FIXED_WINDOW_DAYS;
    if (c.kind === 'fixed') {
      s.fixedCount++;
      if (recent) s.recentFixed++;
    } else {
      s.stillTrue++;
      s.count++;
      if (recent) s.recentStill++;
    }
    if (c.createdAt > s.lastConfirmedAt) s.lastConfirmedAt = c.createdAt;
  }
  const out: TagStat[] = [];
  for (const s of map.values()) {
    const likelyFixed = s.recentFixed >= 2 && s.recentFixed > s.recentStill;
    out.push({ tagId: s.tagId, count: s.count, stillTrue: s.stillTrue, fixedCount: s.fixedCount, lastConfirmedAt: s.lastConfirmedAt, likelyFixed });
  }
  return out.sort((a, b) => b.count - a.count || b.lastConfirmedAt.localeCompare(a.lastConfirmedAt));
}

const POS_PHRASE: Record<string, string> = {
  'dead-quiet': "it's otherwise quiet",
  'good-soundproofing': 'the soundproofing is solid',
  'great-view': 'the view is great',
  'corner-room': "it's a corner room",
  'water-view': 'the water view is lovely',
  'city-view': 'the city view is nice',
  'sunrise-sunset': 'the sunsets are great',
  spotless: "it's spotless",
  'fresh-linens': 'the linens are fresh',
  'comfy-bed': 'the bed is comfy',
  'great-pillows': 'the pillows are great',
  'great-shower': 'the shower is great',
  'strong-water-pressure': 'the water pressure is strong',
  bathtub: "there's a bathtub",
  'ac-works-great': 'the AC works great',
  'windows-open': 'the windows open',
  'fast-wifi': 'the Wi‑Fi is fast',
  'plenty-of-outlets': "there's plenty of outlets",
  spacious: "it's spacious",
  'lots-of-light': 'it gets lots of light',
  'blackout-curtains': 'the blackout curtains work',
  'close-to-elevator': "it's close to the elevator",
  'away-from-elevator': "it's away from the elevator",
  'roll-in-shower': "there's a roll-in shower",
  'grab-bars': 'it has grab bars',
};

/** Lowercase the first letter unless the word is an acronym ("AC", "TV"). */
const lower = (s: string) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

/**
 * One-line summary from top tags.
 * Bad/Ugly: "{Neg} is the catch, but {pos}."  Good: "{Pos}, {pos2} and {pos3}."
 */
export function summaryLine(verdict: Verdict | null, stats: TagStat[]): string {
  if (!verdict || stats.length === 0) return 'No ratings yet.';
  const negs = stats.filter((s) => tagById[s.tagId]?.sentiment === 'negative' && !s.likelyFixed);
  const poss = stats.filter((s) => tagById[s.tagId]?.sentiment === 'positive');
  const label = (id: string) => tagById[id]?.label ?? id;
  if (verdict === 'good') {
    const p = poss.slice(0, 3).map((s) => label(s.tagId));
    if (p.length === 0) return 'Guests liked this room.';
    if (p.length === 1) return `${p[0]}.`;
    if (p.length === 2) return `${p[0]} and ${lower(p[1])}.`;
    return `${p[0]}, ${lower(p[1])} and ${lower(p[2])}.`;
  }
  if (negs.length === 0) {
    return poss[0] ? `Mixed reviews, but ${POS_PHRASE[poss[0].tagId] ?? lower(label(poss[0].tagId)) + ' gets praise'}.` : 'Mixed reviews.';
  }
  const neg = label(negs[0].tagId);
  const pos = poss[0] ? POS_PHRASE[poss[0].tagId] ?? `${lower(label(poss[0].tagId))} gets praise` : null;
  return pos ? `${neg} is the catch, but ${pos}.` : `${neg} is the catch.`;
}

/** Monthly score over the last 12 months (months with no data so far are skipped). */
export function scoreTrend(reports: Report[], confirmations: Confirmation[], now: Date): TrendPoint[] {
  if (reports.length === 0) return [];
  const out: TrendPoint[] = [];
  for (let back = 11; back >= 0; back--) {
    const key = monthKeyOffset(now, back);
    const end = back === 0 ? now : endOfMonth(key);
    const endIso = end.toISOString();
    const rs = reports.filter((r) => r.createdAt <= endIso);
    if (rs.length === 0) continue;
    const cs = confirmations.filter((c) => c.createdAt <= endIso);
    const score = roomScore(rs, cs, end);
    if (score !== null) out.push({ month: key, score });
  }
  return out;
}

/** Annotation for the sparkline, e.g. "AC broken fixed? Score +18 since Aug". */
export function trendNote(trend: TrendPoint[], stats: TagStat[]): string | null {
  if (trend.length < 2) return null;
  const first = trend[0];
  const last = trend[trend.length - 1];
  const delta = last.score - first.score;
  if (Math.abs(delta) < 15) return null;
  if (delta > 0) {
    let jumpIdx = 1;
    let jump = -Infinity;
    for (let i = 1; i < trend.length; i++) {
      const d = trend[i].score - trend[i - 1].score;
      if (d > jump) {
        jump = d;
        jumpIdx = i;
      }
    }
    const since = trend[jumpIdx - 1];
    const gain = last.score - since.score;
    const fixed = stats.find((s) => s.likelyFixed);
    const prefix = fixed ? `${tagById[fixed.tagId]?.label ?? 'Issue'} fixed? ` : '';
    return `${prefix}Score +${gain} since ${shortMonth(since.month)}`;
  }
  return `Score ${delta} since ${shortMonth(first.month)}`;
}

export const LENS_CATEGORY: Record<Exclude<Lens, 'overall'>, Category> = {
  noise: 'noise',
  view: 'view',
  cleanliness: 'cleanliness',
  climate: 'climate',
  bed: 'bed',
};

/**
 * Lens score 0..100: the category's weighted rating mapped from 1..5,
 * else inferred from that category's tags (positive → 80, negative → 25, weighted by count), else null.
 */
export function lensScore(summary: RoomSummary, lens: Lens): number | null {
  if (lens === 'overall') return summary.score;
  if (summary.reportCount === 0) return null;
  const cat = LENS_CATEGORY[lens];
  const rating = summary.categoryScores[cat];
  if (rating !== undefined) return Math.round(((rating - 1) / 4) * 100);
  let w = 0;
  let s = 0;
  for (const t of summary.topTags) {
    const tag = tagById[t.tagId];
    if (!tag || tag.category !== cat) continue;
    const v = tag.sentiment === 'positive' ? 80 : t.likelyFixed ? 60 : 25;
    w += t.count;
    s += t.count * v;
  }
  return w > 0 ? Math.round(s / w) : null;
}

/** Hotel score: mean of room scores weighted by report count (unreported rooms excluded). */
export function hotelScore(rooms: Array<Pick<RoomSummary, 'score' | 'reportCount'>>): number | null {
  let w = 0;
  let s = 0;
  for (const r of rooms) {
    if (r.score === null || r.reportCount === 0) continue;
    w += r.reportCount;
    s += r.reportCount * r.score;
  }
  return w > 0 ? Math.round(s / w) : null;
}

/** Full derived summary for one room. `reports` must already be filtered to public (live) ones. */
export function summarizeRoom(room: Room, reports: Report[], confirmations: Confirmation[], now: Date): RoomSummary {
  const score = roomScore(reports, confirmations, now);
  const topTags = tagStats(reports, confirmations, now);
  const trend = scoreTrend(reports, confirmations, now);
  // Displayed verdict follows the score band so color, number and label never disagree (DECISIONS D20).
  const band = scoreBand(score);
  const verdict: Verdict | null = band === 'none' ? null : band;
  let last: string | null = null;
  for (const r of reports) if (!last || r.createdAt > last) last = r.createdAt;
  return {
    room,
    score,
    verdict,
    counts: verdictCounts(reports),
    categoryScores: categoryScores(reports, now),
    topTags,
    reportCount: reports.length,
    lastReportedAt: last,
    trend,
    trendNote: trendNote(trend, topTags),
    summaryLine: summaryLine(verdict, topTags),
    confidence: confidenceFor(reports.length),
    hasPhotos: reports.some((r) => r.photos.length > 0),
  };
}

export function verdictRank(v: Verdict): number {
  return VERDICT_RANK[v];
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Confidence-weighted ranking score (DECISIONS D25): shrinks small samples toward a neutral
 * prior so a 100 from 2 reports doesn't outrank a 94 from 17. Used for sorting only — never displayed.
 */
export function rankScore(score: number | null, reportCount: number, prior = 60, k = 6): number {
  if (score === null) return -1;
  return (score * reportCount + prior * k) / (reportCount + k);
}
