import { Link } from 'react-router-dom';
import type { CityWithStats } from '@/data/types';
import { GradientArt } from './GradientArt';
import { plural } from '@/lib/format';

/** City tile: gradient art + name + counts. */
export function CityCard({ city }: { city: CityWithStats }) {
  return (
    <Link to={`/city/${city.id}`} className="block w-[150px] shrink-0 overflow-hidden rounded-card bg-surface shadow-card">
      <GradientArt colors={city.gradient} className="flex h-24 items-end p-3">
        <span className="font-display text-h3 text-white drop-shadow">{city.name}</span>
      </GradientArt>
      <div className="px-3 py-2 text-[12px] leading-4 text-ink-2">
        {plural(city.hotelCount, 'hotel')} · {plural(city.reportCount, 'room report')}
      </div>
    </Link>
  );
}
