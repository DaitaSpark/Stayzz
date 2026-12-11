import { Bath, BedDouble, Camera, Monitor, Mountain, Square } from 'lucide-react';
import { hashString } from '@/lib/rng';
import { cn } from '@/lib/cn';

const CAPTION_ICON: Record<string, typeof Camera> = { Bathroom: Bath, View: Mountain, Bed: BedDouble, Room: Square, Desk: Monitor, Window: Square };
const GRADS: Array<[string, string]> = [['#ECEAFF', '#C7C0FF'], ['#E3F6EE', '#A7E3C9'], ['#FDF2DC', '#F7D38D'], ['#E0F2FE', '#A5D8F5'], ['#FDE6EA', '#F6B1BD']];

/** A report photo: real data URL, or a generated placeholder tile ("ph:Bathroom"). */
export function PhotoTile({ src, className, onClick }: { src: string; className?: string; onClick?: () => void }) {
  const isPlaceholder = src.startsWith('ph:');
  const caption = isPlaceholder ? src.slice(3) : 'Guest photo';
  const Icon = CAPTION_ICON[caption] ?? Camera;
  const g = GRADS[hashString(src) % GRADS.length];
  const inner = isPlaceholder ? (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-ink-2" style={{ background: `linear-gradient(135deg, ${g[0]}, ${g[1]})` }}>
      <Icon className="h-6 w-6" aria-hidden />
      <span className="text-[11px] font-semibold">{caption}</span>
    </div>
  ) : (
    <img src={src} alt="" className="h-full w-full object-cover" />
  );
  const cls = cn('block aspect-square overflow-hidden rounded-xl', className);
  return onClick ? (
    <button type="button" onClick={onClick} className={cls} aria-label={`Open photo: ${caption}`}>
      {inner}
    </button>
  ) : (
    <div className={cls} role="img" aria-label={`Photo: ${caption}`}>
      {inner}
    </div>
  );
}
