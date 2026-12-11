import type { Hotel, RoomSummary } from '@/data/types';
import { tagById } from '@/data/seed/tags';
import { formatShortDate } from './dates';
import { roomTypeLabel } from './format';

export type ScriptMode = 'request' | 'avoid';
export type ScriptTone = 'polite' | 'direct';

const AVOID_REASON: Record<string, string> = {
  'ice-machine': 'near the ice machine',
  'elevator-noise': 'next to the elevators',
  'street-noise': 'on low floors facing the street',
  'thin-walls': 'with thin walls',
  'connecting-door-noise': 'with a connecting door',
  'smoke-smell': 'that smell of smoke',
  'musty-smell': 'that have a musty smell',
  'weak-water-pressure': 'with weak water pressure',
  'ac-broken': 'with AC problems',
  'parking-lot-view': 'facing the parking lot',
  'wall-view': 'facing a wall',
  'near-housekeeping': 'next to housekeeping',
};

/** Front-desk script for requesting a good room or avoiding a bad one (docs/04 → S5 §7). */
export function frontDeskScript(s: RoomSummary, hotel: Pick<Hotel, 'name'>, mode: ScriptMode, tone: ScriptTone, checkIn?: string): string {
  const n = s.room.number;
  const when = checkIn ? `on ${formatShortDate(checkIn)}` : 'soon';
  if (mode === 'request') {
    const feature = s.room.isCorner ? 'a similar corner room' : `a similar ${roomTypeLabel[s.room.type].toLowerCase()} room`;
    const high = s.room.floor >= 10 ? ' on a high floor' : '';
    return tone === 'polite'
      ? `Hi! I'm checking in at ${hotel.name} ${when}. If it's available, could I be placed in room ${n} or ${feature}${high}? Thank you so much!`
      : `Hi — checking in ${when}. Please assign room ${n} if available, otherwise ${feature}${high}. Thanks.`;
  }
  const neg = s.topTags.find((t) => tagById[t.tagId]?.sentiment === 'negative' && !t.likelyFixed);
  const reason = neg ? AVOID_REASON[neg.tagId] ?? `with ${tagById[neg.tagId]?.label.toLowerCase()} issues` : 'with known issues';
  return tone === 'polite'
    ? `Hi! I'm checking in at ${hotel.name} ${when}. Could you please avoid placing me in rooms ${reason} on floor ${s.room.floor} (e.g. ${n})? A quiet room would be wonderful. Thank you!`
    : `Hi — checking in ${when}. Please don't assign room ${n} or other rooms ${reason} on floor ${s.room.floor}. A quiet room, please. Thanks.`;
}
