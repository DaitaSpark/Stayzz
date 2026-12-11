import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SettingsState {
  units: 'sqft' | 'm2';
  showPhotos: boolean;
  reduceMotion: boolean;
  onboarded: boolean;
  demoBannerDismissed: boolean;
  set: (patch: Partial<Omit<SettingsState, 'set' | 'reset'>>) => void;
  reset: () => void;
}

const defaults = {
  units: 'sqft' as const,
  showPhotos: true,
  reduceMotion: false,
  onboarded: false,
  demoBannerDismissed: false,
};

/** App preferences (Settings screen). Persisted under stayzz:v1:settings. */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      set: (patch) => set(patch),
      reset: () => set(defaults),
    }),
    { name: 'stayzz:v1:settings' },
  ),
);
