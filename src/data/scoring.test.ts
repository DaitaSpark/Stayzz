import { describe, expect, it } from 'vitest';
import type { Confirmation, Report, RoomSummary, Verdict } from './types';
import {
  confidenceFor, dominantVerdict, hotelScore, lensScore, recencyWeight, roomScore, scoreBand,
  summaryLine, tagStats, trendNote,
} from './scoring';
import { reportPoints, levelFor, hasMonthStreak } from './rewards';
import { addDays } from '@/lib/dates';

const NOW = new Date('2026-12-10T12:00:00Z');
let n = 0;
function rep(verdict: Verdict, daysAgo: number, tags: string[] = [], ratings: Report['ratings'] = {}): Report {
  return {
    id: `t${++n}`, roomId: 'room', authorId: 'a', verdict, tags, ratings, photos: [],
    stayMonth: '2026-11', createdAt: addDays(NOW, -daysAgo).toISOString(), status: 'live', helpfulCount: 0,
  };
}
function conf(tagId: string, kind: Confirmation['kind'], daysAgo: number): Confirmation {
  return { id: `c${++n}`, roomId: 'room', tagId, userId: 'u', kind, createdAt: addDays(NOW, -daysAgo).toISOString() };
}

describe('recencyWeight', () => {
  it('halves every 180 days', () => {
    expect(recencyWeight(0)).toBe(1);
    expect(recencyWeight(180)).toBeCloseTo(0.5);
    expect(recencyWeight(360)).toBeCloseTo(0.25);
    expect(recencyWeight(-5)).toBe(1);
  });
});

describe('roomScore', () => {
  it('is null with no reports', () => {
    expect(roomScore([], [], NOW)).toBeNull();
  });
  it('maps verdict values good=100, bad=45, ugly=5', () => {
    expect(roomScore([rep('good', 0)], [], NOW)).toBe(100);
    expect(roomScore([rep('bad', 0)], [], NOW)).toBe(45);
    expect(roomScore([rep('ugly', 0)], [], NOW)).toBe(5);
  });
  it('weights fresh reports more than old ones', () => {
    const s = roomScore([rep('good', 0), rep('ugly', 360)], [], NOW)!;
    // weights 1 and 0.25 → (100 + 1.25) / 1.25 = 81
    expect(s).toBe(81);
  });
  it('applies rating adjustment (avg − 3) × 5', () => {
    expect(roomScore([rep('bad', 0, [], { noise: 5, bed: 5 })], [], NOW)).toBe(55);
    expect(roomScore([rep('bad', 0, [], { noise: 1 })], [], NOW)).toBe(35);
  });
  it('adds up to +4 per negative tag from Fixed-now confirmations', () => {
    const r = [rep('bad', 0, ['ac-broken'])];
    const base = roomScore(r, [], NOW)!;
    const fixed = roomScore(r, [conf('ac-broken', 'fixed', 1), conf('ac-broken', 'fixed', 2), conf('ac-broken', 'fixed', 3)], NOW)!;
    // fixedRatio = 3 / (0 + 3 + 1) = 0.75 → +3
    expect(fixed - base).toBe(3);
  });
  it('clamps to 0..100', () => {
    expect(roomScore([rep('good', 0, [], { noise: 5 })], [], NOW)).toBe(100);
    expect(roomScore([rep('ugly', 0, [], { noise: 1 })], [], NOW)).toBe(0);
  });
});

describe('dominantVerdict', () => {
  it('picks the heaviest weighted verdict', () => {
    expect(dominantVerdict([rep('good', 0), rep('good', 10), rep('ugly', 5)], NOW)).toBe('good');
  });
  it('breaks ties toward the worse verdict', () => {
    expect(dominantVerdict([rep('good', 0), rep('ugly', 0)], NOW)).toBe('ugly');
    expect(dominantVerdict([rep('good', 0), rep('bad', 0)], NOW)).toBe('bad');
  });
});

describe('bands & confidence', () => {
  it('maps score to band', () => {
    expect(scoreBand(75)).toBe('good');
    expect(scoreBand(74)).toBe('bad');
    expect(scoreBand(45)).toBe('bad');
    expect(scoreBand(44)).toBe('ugly');
    expect(scoreBand(null)).toBe('none');
  });
  it('maps report count to confidence', () => {
    expect(confidenceFor(2)).toBe('low');
    expect(confidenceFor(3)).toBe('medium');
    expect(confidenceFor(10)).toBe('high');
  });
});

describe('tagStats', () => {
  it('counts reports + still-true confirmations', () => {
    const stats = tagStats([rep('ugly', 1, ['ice-machine']), rep('ugly', 2, ['ice-machine'])], [conf('ice-machine', 'still_true', 1)], NOW);
    expect(stats[0]).toMatchObject({ tagId: 'ice-machine', count: 3, stillTrue: 1 });
  });
  it('marks likely fixed when fixed ≥ 2 and > still true within 120 days', () => {
    const r = [rep('ugly', 400, ['ac-broken'])];
    expect(tagStats(r, [conf('ac-broken', 'fixed', 10), conf('ac-broken', 'fixed', 20)], NOW)[0].likelyFixed).toBe(true);
    expect(tagStats(r, [conf('ac-broken', 'fixed', 10)], NOW)[0].likelyFixed).toBe(false);
    expect(tagStats(r, [conf('ac-broken', 'fixed', 200), conf('ac-broken', 'fixed', 300)], NOW)[0].likelyFixed).toBe(false);
    expect(
      tagStats(r, [conf('ac-broken', 'fixed', 10), conf('ac-broken', 'fixed', 11), conf('ac-broken', 'still_true', 5), conf('ac-broken', 'still_true', 6)], NOW)[0].likelyFixed,
    ).toBe(false);
  });
});

describe('summaryLine', () => {
  it('uses the catch template for bad/ugly', () => {
    const stats = tagStats([rep('ugly', 1, ['ice-machine', 'comfy-bed']), rep('ugly', 2, ['ice-machine'])], [], NOW);
    expect(summaryLine('ugly', stats)).toBe('Ice machine is the catch, but the bed is comfy.');
  });
  it('lists positives for good', () => {
    const stats = tagStats([rep('good', 1, ['corner-room', 'great-view', 'dead-quiet']), rep('good', 1, ['corner-room', 'great-view']), rep('good', 1, ['corner-room'])], [], NOW);
    expect(summaryLine('good', stats)).toBe('Corner room, great view and dead quiet.');
  });
  it('keeps acronyms capitalised', () => {
    const stats = tagStats([rep('good', 1, ['dead-quiet', 'ac-works-great']), rep('good', 1, ['dead-quiet'])], [], NOW);
    expect(summaryLine('good', stats)).toBe('Dead quiet and AC works great.');
  });
});

describe('lens & hotel scores', () => {
  const base: RoomSummary = {
    room: {} as RoomSummary['room'], score: 60, verdict: 'bad', counts: { good: 0, bad: 1, ugly: 0 }, categoryScores: {},
    topTags: [], reportCount: 1, lastReportedAt: null, trend: [], trendNote: null, summaryLine: '', confidence: 'low', hasPhotos: false,
  };
  it('maps category ratings 1..5 to 0..100', () => {
    expect(lensScore({ ...base, categoryScores: { noise: 5 } }, 'noise')).toBe(100);
    expect(lensScore({ ...base, categoryScores: { noise: 1 } }, 'noise')).toBe(0);
    expect(lensScore({ ...base, categoryScores: { noise: 3 } }, 'noise')).toBe(50);
  });
  it('infers from tags when there are no ratings', () => {
    const topTags = [{ tagId: 'ice-machine', count: 3, stillTrue: 0, fixedCount: 0, lastConfirmedAt: '', likelyFixed: false }, { tagId: 'dead-quiet', count: 1, stillTrue: 0, fixedCount: 0, lastConfirmedAt: '', likelyFixed: false }];
    expect(lensScore({ ...base, topTags }, 'noise')).toBe(Math.round((3 * 25 + 80) / 4));
    expect(lensScore({ ...base, topTags }, 'view')).toBeNull();
  });
  it('overall lens is the room score; unreported is null', () => {
    expect(lensScore(base, 'overall')).toBe(60);
    expect(lensScore({ ...base, score: null, reportCount: 0 }, 'noise')).toBeNull();
  });
  it('hotel score is report-count weighted and skips unreported rooms', () => {
    expect(hotelScore([{ score: 100, reportCount: 3 }, { score: 0, reportCount: 1 }, { score: null, reportCount: 0 }])).toBe(75);
    expect(hotelScore([])).toBeNull();
  });
});

describe('trendNote', () => {
  it('annotates a big climb with the fixed tag', () => {
    const trend = [{ month: '2026-01', score: 30 }, { month: '2026-02', score: 32 }, { month: '2026-03', score: 70 }, { month: '2026-04', score: 82 }];
    const stats = [{ tagId: 'ac-broken', count: 4, stillTrue: 0, fixedCount: 3, lastConfirmedAt: '', likelyFixed: true }];
    expect(trendNote(trend, stats)).toBe('AC broken fixed? Score +50 since Feb');
  });
  it('is null for flat trends', () => {
    expect(trendNote([{ month: '2026-01', score: 50 }, { month: '2026-02', score: 55 }], [])).toBeNull();
  });
});

describe('rewards', () => {
  it('computes the points breakdown', () => {
    const p = reportPoints({ note: 'x'.repeat(40), photos: ['a', 'b', 'c', 'd'], agreedTags: ['a', 'b'] }, { isFirstReport: true });
    expect(p.total).toBe(20 + 10 + 15 + 50 + 10);
  });
  it('caps agrees at 5', () => {
    expect(reportPoints({ note: '', photos: [], agreedTags: ['1', '2', '3', '4', '5', '6', '7'] }, { isFirstReport: false }).total).toBe(45);
  });
  it('finds levels and progress', () => {
    const l = levelFor(340);
    expect(l.level.name).toBe('Room Scout');
    expect(l.next?.name).toBe('Floor Captain');
    expect(l.progress).toBeCloseTo(0.6);
    expect(levelFor(9999).next).toBeNull();
  });
  it('detects month streaks across year boundaries', () => {
    expect(hasMonthStreak(['2025-11', '2025-12', '2026-01'], 3)).toBe(true);
    expect(hasMonthStreak(['2025-11', '2026-01'], 3)).toBe(false);
  });
});
