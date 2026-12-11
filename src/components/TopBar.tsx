import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { IconButton } from './IconButton';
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
  /** Render the title as the page's h1 (only for screens without their own h1). */
  heading?: boolean;
}

/** Sticky top bar: back button, title, right-side actions. Turns solid on scroll. */
export function TopBar({ title, onBack, actions, transparent, left, heading }: TopBarProps) {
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
  const handleBack = () => {
    if (onBack) return onBack();
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };
  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-14 items-center gap-1 px-2 transition-colors',
        solid ? 'border-b border-line bg-surface/95 text-ink backdrop-blur' : 'bg-transparent text-white',
        transparent && '-mb-14',
      )}
    >
      {left ??
        (onBack !== false && (
          <IconButton
            icon={<ChevronLeft className="h-6 w-6" aria-hidden />}
            label="Back"
            tone={solid ? 'default' : 'onDark'}
            onClick={handleBack}
          />
        ))}
      <Title
        className={cn(
          'min-w-0 flex-1 truncate px-1 font-display text-h3 transition-opacity',
          !solid && 'opacity-0',
        )}
        aria-hidden={!heading || !title ? true : undefined}
      >
        {title}
      </Title>
      {actions && (
        <div className="flex items-center gap-1">{typeof actions === 'function' ? actions(solid) : actions}</div>
      )}
    </header>
  );
}
