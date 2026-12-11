import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import type { HotelWithStats } from '@/data/types';
import { GradientArt } from './GradientArt';
import { ScoreRing } from './ScoreRing';
import { VerdictBar } from './VerdictBar';
import { SaveButton } from './SaveButton';
import { plural, priceTierLabel } from '@/lib/format';
import { cn } from '@/lib/cn';

/** Hotel summary card: art, name, neighborhood, price, score ring, G/B/U bar, best room. */
export function HotelCard({ hotel, variant = 'list' }: { hotel: HotelWithStats; variant?: 'list' | 'compact' }) {
  return (
    <div className={cn('card card-interactive relative overflow-hidden', variant === 'compact' && 'w-[260px] shrink-0')}>
      <Link to={`/hotel/${hotel.id}`} className="block focus-visible:outline-offset-[-3px]">
        <GradientArt colors={hotel.gradient} className={variant === 'list' ? 'h-24' : 'h-16'} />
        <div className="flex gap-3 p-4">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-h3">{hotel.name}</h2>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[13px] text-ink-2">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {hotel.neighborhood} · <span aria-label={`Price tier ${hotel.priceTier} of 4`}>{priceTierLabel(hotel.priceTier)}</span>
            </p>
            <VerdictBar counts={hotel.counts} compact className="mt-3" />
            <p className="mt-2 text-[12px] text-ink-2">
              {plural(hotel.reportCount, 'rating')}
              {hotel.bestRoom && (
                <>
                  {' · '}
                  <span className="inline-flex items-center gap-0.5 font-semibold text-good-ink">
                    <Star className="h-3 w-3" aria-hidden /> Best room: {hotel.bestRoom.number}
                  </span>
                </>
              )}
            </p>
          </div>
          <ScoreRing score={hotel.score} size="md" />
        </div>
      </Link>
      <div className="absolute right-2 top-2">
        <SaveButton kind="hotel" id={hotel.id} name={hotel.name} onDark />
      </div>
    </div>
  );
}
