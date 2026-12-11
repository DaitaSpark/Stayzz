import { describe, expect, it } from 'vitest';
import { generateWorld } from './generator';
import { summarizeRoom } from './scoring';
import { startOfToday } from '@/lib/dates';

const now = startOfToday();
const world = generateWorld(now);
const sum = (id: string) => {
  const room = world.rooms.find((r) => r.id === id)!;
  return summarizeRoom(room, world.reports.filter((r) => r.roomId === id && r.status === 'live'), world.confirmations.filter((c) => c.roomId === id), now);
};
const M = 'las-vegas-the-meridian-tower-';
const C = 'chicago-the-lakeview-ashby-';

describe('generated world', () => {
  it('is deterministic', () => {
    const again = generateWorld(now);
    expect(again.reports.length).toBe(world.reports.length);
    expect(again.reports[500]).toEqual(world.reports[500]);
    expect(again.authors.map((a) => a.handle)).toEqual(world.authors.map((a) => a.handle));
  });
  it('has 6 cities and 18 hotels', () => {
    expect(world.cities).toHaveLength(6);
    expect(world.hotels).toHaveLength(18);
  });
  it('never shows exact stay dates (YYYY-MM only)', () => {
    expect(world.reports.every((r) => /^\d{4}-\d{2}$/.test(r.stayMonth))).toBe(true);
  });
});

describe('hero rooms (docs/07)', () => {
  it('2214 is Ugly ~18 with 23 reports and the right top tags', () => {
    const s = sum(`${M}2214`);
    expect(s.verdict).toBe('ugly');
    expect(s.reportCount).toBe(23);
    expect(s.score).toBeGreaterThanOrEqual(12);
    expect(s.score).toBeLessThanOrEqual(24);
    expect(s.topTags.slice(0, 3).map((t) => [t.tagId, t.count])).toEqual([['ice-machine', 14], ['thin-walls', 6], ['comfy-bed', 5]]);
  });
  it('2231 is Good ~94 with 17 reports', () => {
    const s = sum(`${M}2231`);
    expect(s.verdict).toBe('good');
    expect(s.reportCount).toBe(17);
    expect(s.score).toBeGreaterThanOrEqual(90);
    expect(s.room.view).toBe('strip');
    expect(s.topTags.slice(0, 3).map((t) => [t.tagId, t.count])).toEqual([['great-view', 15], ['corner-room', 12], ['dead-quiet', 9]]);
  });
  it('1108 recovers: AC likely fixed, trend climbs with a note', () => {
    const s = sum(`${M}1108`);
    expect(s.verdict).toBe('good');
    expect(s.topTags.find((t) => t.tagId === 'ac-broken')?.likelyFixed).toBe(true);
    expect(s.trend[s.trend.length - 1].score - s.trend[0].score).toBeGreaterThanOrEqual(30);
    expect(s.trendNote).toMatch(/fixed\?/);
  });
  it('0412 is Ugly with street noise, parking lot view and musty smell', () => {
    const s = sum(`${M}0412`);
    expect(s.verdict).toBe('ugly');
    expect(s.room.view).toBe('parking');
    expect(s.topTags.slice(0, 3).map((t) => t.tagId).sort()).toEqual(['musty-smell', 'parking-lot-view', 'street-noise']);
  });
  it('Lakeview 1731 good, 0907 bad, 1219 ugly', () => {
    expect(sum(`${C}1731`).verdict).toBe('good');
    expect(sum(`${C}1731`).room.view).toBe('water');
    expect(sum(`${C}0907`).verdict).toBe('bad');
    expect(sum(`${C}1219`).verdict).toBe('ugly');
  });
  it('1626 exists and stays unreported', () => {
    expect(sum(`${M}1626`).reportCount).toBe(0);
  });
});
