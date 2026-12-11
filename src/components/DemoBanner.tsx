import { FlaskConical, X } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';

/** Dismissible "Demo mode — data is simulated." banner (docs/03). */
export function DemoBanner() {
  const dismissed = useSettingsStore((s) => s.demoBannerDismissed);
  const set = useSettingsStore((s) => s.set);
  if (dismissed) return null;
  return (
    <aside aria-label="Demo notice" className="flex items-center gap-2 bg-night px-4 py-1.5 text-[13px] text-white">
      <FlaskConical className="h-4 w-4 shrink-0 text-bad" aria-hidden />
      <span className="flex-1">Demo mode — data is simulated. Hotels and guests are fictional.</span>
      <button type="button" onClick={() => set({ demoBannerDismissed: true })} aria-label="Dismiss demo banner" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10">
        <X className="h-4 w-4" aria-hidden />
      </button>
    </aside>
  );
}
