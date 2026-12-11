import { hashString } from '@/lib/rng';
import { cn } from '@/lib/cn';

const COLORS = ['#5B4BFF', '#12A16B', '#E0435A', '#E39B12', '#0EA5E9', '#9333EA', '#14B8A6', '#F97316'];
const RADII = ['9999px', '30%', '45% 55% 50% 50%'];

/** Generated avatar: initials on a deterministic color + shape (never a real face). */
export function Avatar({ handle, size = 36, className }: { handle: string; size?: number; className?: string }) {
  const h = hashString(handle);
  const initials = handle.replace(/[^A-Za-z]/g, '').replace(/([a-z])([A-Z])/, '$1 $2').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() || '?';
  return (
    <span
      aria-hidden
      className={cn('inline-flex shrink-0 items-center justify-center font-display font-bold text-white', className)}
      style={{ width: size, height: size, background: COLORS[h % COLORS.length], borderRadius: RADII[(h >> 3) % RADII.length], fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}
