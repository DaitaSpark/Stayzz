import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { IconButton } from './IconButton';
import { Logo } from './Logo';
import { cn } from '@/lib/cn';

export interface TopBarProps {
  title?: ReactNode;
  /** Custom back action. Pass `false` to hide the back button. Default: history back. */
  onBack?: (() => void) | false;
  /** Right-side actions; pass a function to adapt to the solid/transparent state. */
  actions?: ReactNode | ((solid: boolean) => ReactNode);
  /** Transparent over a hero until the user scrolls. */
  transparent?: boolean;
  left?: ReactNode;
  /** Top-level tab screens: show the Stayzz logo (links home) on the left instead of a back button. */
  brand?: boolean;
  /** Render the title as the page's h1 (only for screens without their own h1). */
  heading?: boolean;
}

/** Sticky top bar: back button (or logo on tab screens), centered title, right-side actions. Turns solid on scroll. */
export function TopBar({ title, onBack, actions, transparent, left, heading, brand }: TopBarProps) {
  const Title = heading ? 'h1' : 'p';
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const solid = !transparent || scrolled;
  // Keep the title truly centered: both side slots take the width of the wider one.
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [side, setSide] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const l = leftRef.current?.firstElementChild?.getBoundingClientRect().width ?? 0;
      const r = rightRef.current?.firstElementChild?.getBoundingClientRect().width ?? 0;
      const max = Math.ceil(Math.max(l, r));
      // If balancing would squeeze the title, let it sit slightly off-center instead of truncating.
      const total = headerRef.current?.clientWidth ?? 0;
      const need = titleRef.current?.scrollWidth ?? 0;
      const roomForTitle = total - 16 - 8 - 2 * max;
      setSide(need > roomForTitle ? 0 : max);
    };
    measure();
    const ro = new ResizeObserver(measure);
    [leftRef.current?.firstElementChild, rightRef.current?.firstElementChild].forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  });
  const handleBack = () => {
    if (onBack) return onBack();
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };
  const leftSlot =
    left ??
    (brand ? (
      <Link to="/" aria-label="Stayzz home" className="flex min-h-[44px] items-center rounded-lg px-2">
        <Logo onDark={!solid} size={22} />
      </Link>
    ) : (
      onBack !== false && (
        <IconButton icon={<ChevronLeft className="h-6 w-6" aria-hidden />} label="Back" tone={solid ? 'default' : 'onDark'} onClick={handleBack} />
      )
    ));
  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-30 flex h-14 items-center gap-1 px-2 transition-colors',
        solid ? 'border-b border-white/70 glass text-ink' : 'bg-transparent text-white',
        transparent && '-mb-14',
      )}
    >
      <div ref={leftRef} className="flex shrink-0 items-center justify-start" style={{ width: side || undefined }}>
        {leftSlot ? <div className="flex items-center">{leftSlot}</div> : null}
      </div>
      <Title
        ref={titleRef}
        className={cn(
          'min-w-0 flex-1 truncate text-center font-display text-h3 transition-opacity',
          !solid && 'opacity-0',
        )}
        aria-hidden={!heading || !title ? true : undefined}
      >
        {title}
      </Title>
      <div ref={rightRef} className="flex shrink-0 items-center justify-end" style={{ width: side || undefined }}>
        {actions ? <div className="flex items-center gap-1">{typeof actions === 'function' ? actions(solid) : actions}</div> : null}
      </div>
    </header>
  );
}
