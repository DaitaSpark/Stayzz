import { ArrowUpDown, BedDouble, Footprints, Maximize2, Mountain, ShowerHead, Snowflake, Sparkles, SprayCan, Thermometer, Volume2, Wifi, type LucideIcon } from 'lucide-react';
import type { Category } from '@/data/types';

/** Category icons (docs/08 → Iconography). */
export const categoryIcon: Record<Category, LucideIcon> = {
  noise: Volume2,
  cleanliness: Sparkles,
  view: Mountain,
  bed: BedDouble,
  bathroom: ShowerHead,
  climate: Thermometer,
  wifi: Wifi,
  space: Maximize2,
};

export const amenityIcon = { elevator: ArrowUpDown, ice: Snowflake, stairs: Footprints, housekeeping: SprayCan } as const;
