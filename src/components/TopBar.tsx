import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, X } from 'lucide-react';
import { IconButton } from './IconButton';
import { Logo } from './Logo';
import { LevelPill } from './LevelPill';
import { useUserStore } from '@/store/userStore';
import { cn } from '@/lib/cn';

export interface TopBarProps {
  title?: ReactNode;
  /** Custom back action. Pass `false` to hide the back button. Default: history back. */
  onBack?: (() => void) | false;
  /** Use a close (✕) icon instead of a back chevron (full-screen flows). */
  closeIcon?: boolean;
  backLabel?: string;
  /** Transparent over a hero until the user scrolls. */
  transparent?: boolean;
  /** Top-level tab screens: no back button, just the logo. */
  brand?: boolean;
  /** Render the title as the page's h1 (only for screens without their own h1). */
  heading?: boolean;
}

/**
 * The one app header (DECISIONS D35): [back] logo · centered title · points pill — on every screen.
 * Turns frosted on scroll when `transparent`.
 */
export function TopBar({ title, onBack, closeIcon, backLabel, transparent, brand, heading }: TopBarProps) {
  const Title = heading ? 'h1' : 'p';
  const navigate = useNavigate();
  const points = useUserStore((s) => s.points);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const solid = !transparent || scrolled;
  const handleBack = () => {
    if (onBack) return onBack();
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };
  const showBack = !brand && onBack !== false;

  // Keep the title truly centered: both side slots take the width of the wider one,
  // unless that would squeeze the title — then it sits slightly off-center instead of truncating.
  const headerRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [side, setSide] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const l = leftRef.current?.firstElementChild?.getBoundingClientRect().width ?? 0;
      const r = rightRef.current?.firstElementChild?.getBoundingClientRect().width ?? 0;
      const max = Math.ceil(Math.max(l, r));
      const room = (headerRef.current?.clientWidth ?? 0) - 16 - 8 - 2 * max;
      setSide((titleRef.current?.scrollWidth ?? 0) > room ? 0 : max);
    };
    measure();
    const ro = new ResizeObserver(measure);
    [leftRef.current?.firstElementChild, rightRef.current?.firstElementChild, headerRef.current].forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  });

  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-30 flex h-14 items-center gap-1 px-2 transition-colors',
        solid ? 'glass border-b border-white/70 text-ink' : 'bg-transparent text-white',
        transparent && '-mb-14',
      )}
    >
      <div ref={leftRef} className="flex shrink-0 items-center" style={{ width: side || undefined }}>
        <div className="flex items-center">
          {showBack && (
            <IconButton
              icon={closeIcon ? <X className="h-6 w-6" aria-hidden /> : <ChevronLeft className="h-6 w-6" aria-hidden />}
              label={backLabel ?? (closeIcon ? 'Close' : 'Back')}
              tone={solid ? 'default' : 'onDark'}
              onClick={handleBack}
              className={showBack ? '-mr-1' : undefined}
            />
          )}
          <Link to="/" aria-label="Stayzz home" className={cn('flex min-h-[44px] items-center rounded-lg', showBack ? 'px-1' : 'px-2')}>
            <Logo onDark={!solid} size={showBack ? 19 : 22} />
          </Link>
        </div>
      </div>
      <Title
        ref={titleRef}
        className="min-w-0 flex-1 truncate text-center font-display text-h3"
        aria-hidden={!heading || !title ? true : undefined}
      >
        {title}
      </Title>
      <div ref={rightRef} className="flex shrink-0 items-center justify-end" style={{ width: side || undefined }}>
        <div className="flex items-center pr-1">
          <LevelPill points={points} compact />
        </div>
      </div>
    </header>
  );
}
