import { Construction } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { EmptyState } from '@/components/EmptyState';

/** Hotel → Floor Map (placeholder). */
export function FloorMapTab(_props: { hotel: HotelWithStats; initialFloor?: number }) {
  return <EmptyState icon={Construction} title="Floor Map" body="The color-coded floor heat-map arrives in Phase 4." />;
}
