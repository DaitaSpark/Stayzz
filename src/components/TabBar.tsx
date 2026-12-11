import { NavLink, useNavigate } from 'react-router-dom';
import { Bell, Compass, Heart, Plus, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useUnreadCount } from '@/store/activityStore';

interface TabDef {
  to: string;
  label: string;
  icon: ReactNode;
  dot?: boolean;
}

/** Bottom navigation with a raised center Rate FAB. */
export function TabBar() {
  const navigate = useNavigate();
  const unread = useUnreadCount();
  const left: TabDef[] = [
    { to: '/', label: 'Explore', icon: <Compass className="h-6 w-6" aria-hidden /> },
    { to: '/saved', label: 'Saved', icon: <Heart className="h-6 w-6" aria-hidden /> },
  ];
  const right: TabDef[] = [
    { to: '/activity', label: 'Activity', icon: <Bell className="h-6 w-6" aria-hidden />, dot: unread > 0 },
    { to: '/me', label: 'Me', icon: <User className="h-6 w-6" aria-hidden /> },
  ];
  const renderTab = (t: TabDef) => (
    <NavLink
      key={t.to}
      to={t.to}
      end={t.to === '/'}
      aria-label={t.dot ? `${t.label}, ${unread} unread` : t.label}
      className={({ isActive }) =>
        cn(
          'group relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-semibold transition-colors',
          isActive ? 'text-brand-ink' : 'text-ink-2 hover:text-ink',
        )
      }
    >
      <span className="relative grid h-8 w-12 place-items-center rounded-full transition-all group-aria-[current=page]:bg-white group-aria-[current=page]:shadow-key group-aria-[current=page]:[&>svg]:drop-shadow-[0_2px_4px_rgba(91,75,255,0.45)]">
        {t.icon}
        {t.dot && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-ugly" aria-hidden />}
      </span>
      <span aria-hidden>{t.label}</span>
    </NavLink>
  );
  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto max-w-app px-3 pb-[max(10px,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto flex items-end rounded-[28px] border-[1.5px] border-brand/35 bg-[#E6E2FF]/95 px-1.5 pb-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_28px_-6px_rgba(20,18,43,0.35),0_30px_60px_-20px_rgba(58,45,214,0.45)] backdrop-blur-xl">
        {left.map(renderTab)}
        <div className="flex flex-1 flex-col items-center">
          <button
            type="button"
            onClick={() => navigate('/report')}
            aria-label="Rate a room"
            className="relative -mt-8 flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_26%,#A79DFF_0%,#6A5BFF_38%,#3A2DD6_100%)] text-white shadow-glow ring-4 ring-[#E6E2FF] transition hover:brightness-110 active:translate-y-0.5 active:scale-95"
          >
            <span className="pointer-events-none absolute inset-x-3 top-1.5 h-4 rounded-full bg-white/35 blur-[2px]" aria-hidden />
            <Plus className="relative h-7 w-7 drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]" strokeWidth={2.75} aria-hidden />
          </button>
          <span className="pb-1.5 pt-0.5 text-[11px] font-semibold text-brand-ink" aria-hidden>
            Rate
          </span>
        </div>
        {right.map(renderTab)}
      </div>
    </nav>
  );
}
