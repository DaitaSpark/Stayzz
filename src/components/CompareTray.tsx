import { Link, useLocation } from 'react-router-dom';
import { ArrowLeftRight, X } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { shouldHideTabBar } from '@/lib/routes';
import { cn } from '@/lib/cn';

/** Sticky pill when 1–3 rooms are queued for comparison. */
export function CompareTray() {
  const ids = useUserStore((s) => s.compareRoomIds);
  const clear = useUserStore((s) => s.clearCompare);
  const { pathname } = useLocation();
  if (ids.length === 0 || /^\/(compare|report|onboarding)/.test(pathname)) return null;
  const onRoom = pathname.startsWith('/room/');
  const raised = !shouldHideTabBar(pathname);
  return (
    <div className={cn('fixed inset-x-0 z-40 mx-auto flex max-w-app justify-center px-4', raised ? 'bottom-[92px]' : onRoom ? 'bottom-[84px]' : 'bottom-4')}>
      <div className="glass-dark flex items-center gap-1 rounded-full py-1 pl-1 pr-1 text-white shadow-float ring-1 ring-white/10">
        <Link to={`/compare?rooms=${ids.join(',')}`} className="inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[14px] font-semibold">
          <ArrowLeftRight className="h-4 w-4" aria-hidden />
          Compare {ids.length} room{ids.length === 1 ? '' : 's'} →
        </Link>
        <button type="button" onClick={clear} aria-label="Clear compare list" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
