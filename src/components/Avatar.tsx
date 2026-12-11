import { hashString } from '@/lib/rng';
import { cn } from '@/lib/cn';

const COLORS = ['#4F3FE6', '#0A7A50', '#C42D45', '#8A5A00', '#0369A1', '#7E22CE', '#0F766E', '#C2410C'];
const RADII = ['9999px', '30%', '45% 55% 50% 50%'];

/** Generated avatar: initials on a deterministic color + shape (never a real face). */
export function Avatar({ handle, size = 36, className }: { handle: string; size?: number; className?: string }) {
  const h = hashString(handle);
  const initials = handle.replace(/[^A-Za-z]/g, '').replace(/([a-z])([A-Z])/, '$1 $2').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() || '?';
  return (
    <span
      aria-hidden
      className={cn('inline-flex shrink-0 items-center justify-center font-display font-bold text-white', className)}
      style={{ width: size, height: size, backgroundColor: COLORS[h % COLORS.length], backgroundImage: 'linear-gradient(160deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,.12) 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), inset 0 -2px 0 rgba(0,0,0,.15), 0 4px 10px -3px rgba(20,18,43,.35)', borderRadius: RADII[(h >> 3) % RADII.length], fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}
