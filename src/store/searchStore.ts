import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SearchState {
  recent: string[];
  push: (q: string) => void;
  clear: () => void;
  reset: () => void;
}

/** Recent search chips. */
export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      recent: ['Las Vegas', 'Chicago', '2214'],
      push: (q) => {
        const t = q.trim();
        if (t.length < 2) return;
        set({ recent: [t, ...get().recent.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6) });
      },
      clear: () => set({ recent: [] }),
      reset: () => set({ recent: ['Las Vegas', 'Chicago', '2214'] }),
    }),
    { name: 'stayzz:v1:search' },
  ),
);
