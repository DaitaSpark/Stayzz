import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { levelFor } from '@/data/rewards';

/** Level name + points; links to the profile. */
export function LevelPill({ points, compact }: { points: number; compact?: boolean }) {
  const { level } = levelFor(points);
  return (
    <Link
      to="/me"
      className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-soft px-3 text-[12px] font-semibold text-brand-ink shadow-key"
      aria-label={`${level.name}, ${points} points. Open profile`}
    >
      <Trophy className="h-3.5 w-3.5" aria-hidden />
      {!compact && <>{level.name} · </>}<span className="tnum">{points.toLocaleString()}</span>{compact && ' pts'}
    </Link>
  );
}
