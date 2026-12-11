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

/** Bottom navigation with a raised center Report FAB. */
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
          'relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold',
          isActive ? 'text-brand' : 'text-ink-3 hover:text-ink-2',
        )
      }
    >
      <span className="relative">
        {t.icon}
        {t.dot && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-ugly" aria-hidden />}
      </span>
      <span aria-hidden>{t.label}</span>
    </NavLink>
  );
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-app border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <div className="flex items-end px-2">
        {left.map(renderTab)}
        <div className="flex flex-1 flex-col items-center">
          <button
            type="button"
            onClick={() => navigate('/report')}
            aria-label="Report a room"
            className="-mt-7 flex h-[60px] w-[60px] items-center justify-center rounded-full bg-brand text-white shadow-float ring-4 ring-surface transition hover:bg-brand-ink active:scale-95"
          >
            <Plus className="h-7 w-7" strokeWidth={2.5} aria-hidden />
          </button>
          <span className="pb-1.5 pt-0.5 text-[11px] font-semibold text-brand" aria-hidden>
            Report
          </span>
        </div>
        {right.map(renderTab)}
      </div>
    </nav>
  );
}
