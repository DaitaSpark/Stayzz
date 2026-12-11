import { TopBar } from '@/components/TopBar';
import { BadgeCard } from '@/components/BadgeCard';
import { badges } from '@/data/seed/gamification';
import { useUserStore } from '@/store/userStore';

/** Badge cabinet: earned first, then locked with how to unlock. */
export default function BadgesScreen() {
  const earned = useUserStore((s) => s.badges);
  const sorted = [...badges].sort((a, b) => Number(earned.includes(b.id)) - Number(earned.includes(a.id)));
  const count = badges.filter((b) => earned.includes(b.id)).length;
  return (
    <>
      <TopBar title="Badges" />
      <div className="p-4">
        <h1 className="font-display text-h1">Badge cabinet</h1>
        <p className="mb-4 text-ink-2">{count} of {badges.length} earned</p>
        <ul className="grid grid-cols-2 gap-3">
          {sorted.map((b) => <li key={b.id}><BadgeCard badge={b} earned={earned.includes(b.id)} /></li>)}
        </ul>
      </div>
    </>
  );
}
