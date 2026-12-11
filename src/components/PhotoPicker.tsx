import { useRef } from 'react';
import { Camera, X } from 'lucide-react';
import { PhotoTile } from './PhotoTile';
import { useToast } from './useToast';

/** Resize an image file to ≤ maxPx on its long edge; returns a JPEG data URL. */
async function resize(file: File, maxPx = 800): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.78);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Up to 3 photos with thumbnails and remove buttons. */
export function PhotoPicker({ value, onChange, max = 3 }: { value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    const room = max - value.length;
    const picked = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, room);
    try {
      const urls = await Promise.all(picked.map((f) => resize(f)));
      onChange([...value, ...urls]);
    } catch {
      toast.show('Couldn’t read that image', { tone: 'neutral' });
    }
    if (input.current) input.current.value = '';
  };
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {value.map((p, i) => (
          <div key={i} className="relative">
            <PhotoTile src={p} />
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`} className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-ink/80 text-white">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ))}
        {value.length < max && (
          <button type="button" onClick={() => input.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand/40 bg-brand-soft/50 text-[13px] font-semibold text-brand">
            <Camera className="h-6 w-6" aria-hidden />
            Add photo
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => onFiles(e.target.files)} />
      <p className="mt-2 text-[12px] text-ink-2">No people, documents, or key cards please. Up to {max} photos.</p>
    </div>
  );
}
