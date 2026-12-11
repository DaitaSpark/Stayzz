import { Suspense, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { TabBar } from '@/components/TabBar';
import { ToastHost } from '@/components/Toast';
import { CompareTray } from '@/components/CompareTray';
import { DemoBanner } from '@/components/DemoBanner';
import { Skeleton } from '@/components/Skeleton';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/cn';
import { shouldHideTabBar } from '@/lib/routes';
import { useActivityStore } from '@/store/activityStore';
import * as repo from '@/data/repo';

/** Phone-width app column: renders the current screen, tab bar, and toasts. */
export function AppShell() {
  const { pathname, search } = useLocation();
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);
  const onboarded = useSettingsStore((s) => s.onboarded);
  const hideTabBar = shouldHideTabBar(pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Keep the Activity tab's unread dot in sync with the notification list.
  useEffect(() => {
    const load = () => void repo.listNotifications().then((n) => useActivityStore.getState().setAll(n.map((x) => x.id)));
    load();
    return repo.subscribe(load);
  }, []);

  // First launch: show onboarding once, then return to the link the user opened.
  if (!onboarded && pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace state={{ from: pathname + search }} />;
  }

  return (
    <div
      className={cn(
        'app-canvas relative mx-auto min-h-[100dvh] max-w-app sm:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_120px_-20px_rgba(91,75,255,0.55)]',
        reduceMotion && 'reduce-motion',
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[70] focus:rounded-btn focus:bg-brand focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      {!hideTabBar && <DemoBanner />}
      <main id="main" className={cn(!hideTabBar && 'pb-28')}>
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <CompareTray />
      {!hideTabBar && <TabBar />}
      <ToastHost raised={!hideTabBar || /^\/(room|compare)/.test(pathname)} />
    </div>
  );
}

function RouteFallback() {
  return (
    <div className="space-y-4 p-4" role="status" aria-label="Loading">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}
