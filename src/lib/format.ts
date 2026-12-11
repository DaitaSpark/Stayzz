import type { RoomType, ViewType } from '@/data/types';

export const roomTypeLabel: Record<RoomType, string> = {
  king: 'King',
  double_queen: 'Double Queen',
  suite: 'Suite',
  accessible_king: 'Accessible King',
  studio: 'Studio',
};

export const viewLabel: Record<ViewType, string> = {
  city: 'City view',
  water: 'Water view',
  strip: 'Strip view',
  mountain: 'Mountain view',
  pool: 'Pool view',
  courtyard: 'Courtyard view',
  wall: 'Wall view',
  parking: 'Parking lot view',
};

export const priceTierLabel = (t: number) => '$'.repeat(t);

export function sizeLabel(sqft: number, units: 'sqft' | 'm2'): string {
  return units === 'm2' ? `${Math.round(sqft * 0.0929)} m²` : `${sqft} sq ft`;
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString()} ${n === 1 ? one : many}`;
}

export function pct(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}
