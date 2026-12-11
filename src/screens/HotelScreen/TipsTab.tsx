import { Construction } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { EmptyState } from '@/components/EmptyState';

/** Hotel → Tips (placeholder). */
export function TipsTab(_props: { hotel: HotelWithStats; initialFloor?: number }) {
  return <EmptyState icon={Construction} title="Tips" body="Crowd tips arrive in Phase 6." />;
}
