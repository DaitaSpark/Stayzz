import { Map as MapIcon } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { EmptyState } from '@/components/EmptyState';

/** City map view — implemented with react-leaflet in Phase 6. */
export function CityMap(_props: { cityId: string; hotels: HotelWithStats[] }) {
  return <EmptyState icon={MapIcon} title="Map view is on its way" body="Hotel pins colored by score arrive in the polish phase." />;
}
