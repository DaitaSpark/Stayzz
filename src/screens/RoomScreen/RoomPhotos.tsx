import { useState } from 'react';
import { Section } from '@/components/Section';
import { PhotoTile } from '@/components/PhotoTile';
import { BottomSheet } from '@/components/BottomSheet';
import { useRepo } from '@/lib/useAsync';
import { useSettingsStore } from '@/store/settingsStore';
import * as repo from '@/data/repo';

/** Photo grid + lightbox. Hidden when the user turned photos off. */
export function RoomPhotos({ roomId }: { roomId: string }) {
  const show = useSettingsStore((s) => s.showPhotos);
  const photos = useRepo(() => repo.getRoomPhotos(roomId), [roomId]);
  const [open, setOpen] = useState<string | null>(null);
  if (!show || !photos.data || photos.data.length === 0) return null;
  return (
    <Section title="Photos" id="h-photos">
      <div className="grid grid-cols-3 gap-2 px-4">
        {photos.data.slice(0, 9).map((p, i) => <PhotoTile key={i} src={p} onClick={() => setOpen(p)} />)}
      </div>
      <BottomSheet open={!!open} onClose={() => setOpen(null)} title="Photo">
        {open && <PhotoTile src={open} className="w-full" />}
        <p className="mt-2 text-[12px] text-ink-2">Guest photos never show people, documents or key cards.</p>
      </BottomSheet>
    </Section>
  );
}
