import { useUserStore } from '@/store/userStore';
import { useToast } from '@/components/useToast';
import { badgeById } from '@/data/seed/gamification';

/** Apply points + badges returned by the repo (single source of truth: the store — D10). */
export function useRewards() {
  const addPoints = useUserStore((s) => s.addPoints);
  const addBadges = useUserStore((s) => s.addBadges);
  const toast = useToast();
  return (r: { pointsEarned: number; newBadges: string[] }, message?: string) => {
    addPoints(r.pointsEarned);
    addBadges(r.newBadges);
    if (message) toast.show(message, { tone: 'brand' });
    for (const b of r.newBadges) {
      const badge = badgeById[b];
      if (badge) window.setTimeout(() => toast.show(`New badge: ${badge.name}!`, { tone: 'good' }), 600);
    }
  };
}

/** Snapshot of the user for repo calls. */
export function useUserSnap() {
  const points = useUserStore((s) => s.points);
  const badges = useUserStore((s) => s.badges);
  const upcomingStay = useUserStore((s) => s.upcomingStay);
  return { points, badges, upcomingStay };
}
