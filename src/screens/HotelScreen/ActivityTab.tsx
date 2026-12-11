import { Construction } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { EmptyState } from '@/components/EmptyState';

/** Hotel → Activity (placeholder). */
export function ActivityTab(_props: { hotel: HotelWithStats; initialFloor?: number }) {
  return <EmptyState icon={Construction} title="Activity" body="The hotel activity feed arrives in Phase 6." />;
}
