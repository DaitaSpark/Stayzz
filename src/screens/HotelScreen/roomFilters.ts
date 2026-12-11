import type { RoomType, ViewType } from '@/data/types';

export interface ExtraFilters {
  floorMin?: number;
  floorMax?: number;
  types?: RoomType[];
  views?: ViewType[];
  hasPhotos?: boolean;
}

export const countFilters = (f: ExtraFilters) =>
  (f.floorMin !== undefined || f.floorMax !== undefined ? 1 : 0) + (f.types?.length ? 1 : 0) + (f.views?.length ? 1 : 0) + (f.hasPhotos ? 1 : 0);

