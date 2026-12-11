import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ActivityState {
  /** Ids of notifications the user has read. */
  readIds: string[];
  /** Ids of all current notifications (set by the Activity data loader). */
  allIds: string[];
  setAll: (ids: string[]) => void;
  markAllRead: () => void;
  reset: () => void;
}

/** Tracks which activity notifications are unread (drives the tab dot). */
export const useActivityStore = create<ActivityState>()(
  persist(
    (set, get) => ({
      readIds: [],
      allIds: [],
      setAll: (ids) => set({ allIds: ids }),
      markAllRead: () => set({ readIds: Array.from(new Set([...get().readIds, ...get().allIds])) }),
      reset: () => set({ readIds: [], allIds: [] }),
    }),
    { name: 'stayzz:v1:activity' },
  ),
);

export function useUnreadCount(): number {
  return useActivityStore((s) => s.allIds.filter((id) => !s.readIds.includes(id)).length);
}
