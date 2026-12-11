import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  icon: ReactNode;
  /** Required accessible name. */
  label: string;
  tone?: 'default' | 'onDark' | 'active';
}

/** Icon-only 44×44 button with a required accessible label. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, tone = 'default', className, type, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition',
        tone === 'default' && 'text-ink hover:bg-canvas',
        tone === 'onDark' && 'bg-white/15 text-white backdrop-blur hover:bg-white/25',
        tone === 'active' && 'text-ugly-ink hover:bg-ugly-soft',
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  );
});
