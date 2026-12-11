import { Heart } from 'lucide-react';
import { IconButton } from './IconButton';
import { useUserStore } from '@/store/userStore';
import { useToast } from './useToast';
import { cn } from '@/lib/cn';

/** ♥ toggle for a room or hotel, with a toast. */
export function SaveButton({ kind, id, name, onDark }: { kind: 'room' | 'hotel'; id: string; name: string; onDark?: boolean }) {
  const saved = useUserStore((s) => (kind === 'room' ? s.savedRoomIds : s.savedHotelIds).includes(id));
  const toggleRoom = useUserStore((s) => s.toggleSavedRoom);
  const toggleHotel = useUserStore((s) => s.toggleSavedHotel);
  const toast = useToast();
  return (
    <IconButton
      label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      aria-pressed={saved}
      tone={onDark ? 'onDark' : 'default'}
      icon={<Heart className={cn('h-5 w-5', saved && 'fill-ugly text-ugly')} aria-hidden />}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const now = kind === 'room' ? toggleRoom(id) : toggleHotel(id);
        toast.show(now ? `Saved ${name}` : `Removed ${name}`, { tone: now ? 'brand' : 'neutral' });
      }}
    />
  );
}
