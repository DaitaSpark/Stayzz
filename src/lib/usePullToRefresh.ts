import { useRef, useState } from 'react';

/** Cosmetic pull-to-refresh for touch screens. Returns handlers to spread on the scroll root. */
export function usePullToRefresh(onRefresh: () => void, threshold = 70) {
  const start = useRef<number | null>(null);
  const [offset, setOffset] = useState(0);
  const handlers = {
    onTouchStart: (e: React.TouchEvent) => {
      start.current = window.scrollY <= 0 ? e.touches[0].clientY : null;
    },
    onTouchMove: (e: React.TouchEvent) => {
      if (start.current === null) return;
      const dy = e.touches[0].clientY - start.current;
      setOffset(dy > 0 ? Math.min(90, dy * 0.5) : 0);
    },
    onTouchEnd: () => {
      if (offset >= threshold * 0.5) {
        onRefresh();
        window.setTimeout(() => setOffset(0), 500);
      } else setOffset(0);
      start.current = null;
    },
  };
  return { handlers, offset, ready: offset >= threshold * 0.5 };
}
