import { BedDouble, Gauge, Mountain, Sparkles, Thermometer, Volume2 } from 'lucide-react';
import type { Lens } from '@/data/types';

/** Floor-map lenses (docs/04 → Floor Map). */
export const LENSES: Array<{ value: Lens; label: string; icon: typeof Gauge }> = [
  { value: 'overall', label: 'Overall', icon: Gauge },
  { value: 'noise', label: 'Noise', icon: Volume2 },
  { value: 'view', label: 'View', icon: Mountain },
  { value: 'cleanliness', label: 'Cleanliness', icon: Sparkles },
  { value: 'climate', label: 'Climate', icon: Thermometer },
  { value: 'bed', label: 'Bed', icon: BedDouble },
];
