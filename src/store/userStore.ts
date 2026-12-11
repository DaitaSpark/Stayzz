import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Category, ReportDraft, UpcomingStay, User } from '@/data/types';
import { addDays, startOfToday } from '@/lib/dates';
import { MERIDIAN_ID } from '@/data/seed/hotels';

export interface SavedDraft {
  id: string;
  draft: ReportDraft;
  updatedAt: string;
}

export interface UserState extends User {
  /** The in-progress report (autosaved on every change). */
  draft: ReportDraft | null;
  /** Drafts the user chose to keep ("Save draft" on close). */
  savedDrafts: SavedDraft[];
  addPoints: (n: number) => void;
  addBadges: (ids: string[]) => void;
  toggleSavedRoom: (roomId: string) => boolean;
  toggleSavedHotel: (hotelId: string) => boolean;
  toggleCompare: (roomId: string) => 'added' | 'removed' | 'full';
  clearCompare: () => void;
  removeCompare: (roomId: string) => void;
  pushRecentHotel: (hotelId: string) => void;
  setPriorities: (p: Category[]) => void;
  setHandle: (h: string) => void;
  setUpcomingStay: (s: UpcomingStay | undefined) => void;
  setDraft: (d: ReportDraft | null) => void;
  saveDraft: () => void;
  deleteSavedDraft: (id: string) => void;
  resumeDraft: (id: string) => void;
  reset: () => void;
}

export const emptyDraft = (patch: Partial<ReportDraft> = {}): ReportDraft => ({
  tags: [],
  customTags: [],
  agreedTags: [],
  ratings: {},
  note: '',
  photos: [],
  stayingNow: false,
  ...patch,
});

/** Seed current user (docs/07 → Seed current user). */
export function seedUser(): User {
  const today = startOfToday();
  return {
    id: 'me',
    handle: 'You',
    points: 340,
    badges: ['first-checkin', 'night-owl'],
    priorities: ['noise', 'view', 'bed'],
    savedRoomIds: [],
    savedHotelIds: [],
    compareRoomIds: [],
    recentHotelIds: [MERIDIAN_ID],
    upcomingStay: { hotelId: MERIDIAN_ID, checkIn: addDays(today, 9).toISOString(), checkOut: addDays(today, 12).toISOString() },
  };
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** The current user's profile. Persisted under stayzz:v1:user (DECISIONS D10). */
export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      ...seedUser(),
      draft: null,
      savedDrafts: [],
      addPoints: (n) => set({ points: get().points + n }),
      addBadges: (ids) => set({ badges: Array.from(new Set([...get().badges, ...ids])) }),
      toggleSavedRoom: (id) => {
        const next = toggle(get().savedRoomIds, id);
        set({ savedRoomIds: next });
        return next.includes(id);
      },
      toggleSavedHotel: (id) => {
        const next = toggle(get().savedHotelIds, id);
        set({ savedHotelIds: next });
        return next.includes(id);
      },
      toggleCompare: (id) => {
        const list = get().compareRoomIds;
        if (list.includes(id)) {
          set({ compareRoomIds: list.filter((x) => x !== id) });
          return 'removed';
        }
        if (list.length >= 3) return 'full';
        set({ compareRoomIds: [...list, id] });
        return 'added';
      },
      clearCompare: () => set({ compareRoomIds: [] }),
      removeCompare: (id) => set({ compareRoomIds: get().compareRoomIds.filter((x) => x !== id) }),
      pushRecentHotel: (id) => set({ recentHotelIds: [id, ...get().recentHotelIds.filter((x) => x !== id)].slice(0, 6) }),
      setPriorities: (p) => set({ priorities: p.slice(0, 3) }),
      setHandle: (h) => set({ handle: h.trim().slice(0, 24) || 'You' }),
      setUpcomingStay: (s) => set({ upcomingStay: s }),
      setDraft: (d) => set({ draft: d }),
      saveDraft: () => {
        const d = get().draft;
        if (!d) return;
        set({ savedDrafts: [{ id: `d-${Date.now()}`, draft: d, updatedAt: new Date().toISOString() }, ...get().savedDrafts], draft: null });
      },
      deleteSavedDraft: (id) => set({ savedDrafts: get().savedDrafts.filter((d) => d.id !== id) }),
      resumeDraft: (id) => {
        const found = get().savedDrafts.find((d) => d.id === id);
        if (!found) return;
        set({ draft: found.draft, savedDrafts: get().savedDrafts.filter((d) => d.id !== id) });
      },
      reset: () => set({ ...seedUser(), draft: null, savedDrafts: [] }),
    }),
    { name: 'stayzz:v1:user', version: 1 },
  ),
);
