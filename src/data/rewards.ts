/** Pure gamification rules: points breakdown, levels, badge unlocks. */
import type { Confirmation, Level, Report, ReportDraft, Room } from './types';
import { levels, POINTS } from './seed/gamification';
import { tagById } from './seed/tags';
import { monthKey } from '@/lib/dates';

export interface PointsLine {
  label: string;
  points: number;
}

/** Points for a report draft (docs/04 → Points, DECISIONS D13). */
export function reportPoints(
  draft: Pick<ReportDraft, 'note' | 'photos' | 'agreedTags'>,
  opts: { isFirstReport: boolean },
): { total: number; lines: PointsLine[] } {
  const lines: PointsLine[] = [{ label: 'Room report', points: POINTS.report }];
  if (draft.note.trim().length >= 40) lines.push({ label: 'Helpful note (40+ chars)', points: POINTS.note });
  const photos = Math.min(draft.photos.length, POINTS.maxPhotos);
  if (photos > 0) lines.push({ label: `${photos} photo${photos > 1 ? 's' : ''}`, points: photos * POINTS.photo });
  if (opts.isFirstReport) lines.push({ label: 'First report for this room', points: POINTS.firstReport });
  const agrees = Math.min(draft.agreedTags.length, POINTS.maxAgreesPerReport);
  if (agrees > 0) lines.push({ label: `${agrees} confirmation${agrees > 1 ? 's' : ''}`, points: agrees * POINTS.confirm });
  return { total: lines.reduce((a, l) => a + l.points, 0), lines };
}

export interface LevelInfo {
  level: Level;
  index: number;
  next: Level | null;
  /** 0..1 progress to next level. */
  progress: number;
}

export function levelFor(points: number): LevelInfo {
  let index = 0;
  for (let i = 0; i < levels.length; i++) if (points >= levels[i].min) index = i;
  const level = levels[index];
  const next = levels[index + 1] ?? null;
  const progress = next ? (points - level.min) / (next.min - level.min) : 1;
  return { level, index, next, progress: Math.max(0, Math.min(1, progress)) };
}

export interface BadgeContext {
  myReports: Array<Pick<Report, 'tags' | 'photos' | 'stayMonth' | 'roomId'>>;
  myConfirmations: Array<Pick<Confirmation, 'kind'>>;
  tipCount: number;
  roomById: (id: string) => Pick<Room, 'isCorner' | 'hotelId'> | undefined;
  cityOfHotel: (hotelId: string) => string | undefined;
}

/** All badge ids the context qualifies for. */
export function earnedBadges(ctx: BadgeContext): string[] {
  const out: string[] = [];
  const reps = ctx.myReports;
  if (reps.length >= 1) out.push('first-checkin');
  if (reps.some((r) => r.tags.some((t) => tagById[t]?.category === 'noise' && tagById[t]?.sentiment === 'negative'))) {
    out.push('night-owl');
  }
  if (reps.reduce((a, r) => a + r.photos.length, 0) >= 5) out.push('eagle-eye');
  if (ctx.myConfirmations.filter((c) => c.kind === 'fixed').length >= 10) out.push('myth-buster');
  const cities = new Set(
    reps.map((r) => ctx.roomById(r.roomId)?.hotelId).map((h) => (h ? ctx.cityOfHotel(h) : undefined)).filter(Boolean),
  );
  if (cities.size >= 3) out.push('globetrotter');
  if (reps.filter((r) => ctx.roomById(r.roomId)?.isCorner).length >= 3) out.push('corner-hunter');
  if (hasMonthStreak(reps.map((r) => r.stayMonth), 3)) out.push('streak-3');
  if (ctx.myConfirmations.length >= 25) out.push('truth-teller');
  if (ctx.tipCount >= 1) out.push('tipster');
  return out;
}

/** True if the months contain `n` consecutive calendar months. */
export function hasMonthStreak(months: string[], n: number): boolean {
  const set = new Set(months);
  for (const m of set) {
    let ok = true;
    const [y, mo] = m.split('-').map(Number);
    for (let i = 1; i < n; i++) {
      if (!set.has(monthKey(new Date(y, mo - 1 + i, 1)))) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}
