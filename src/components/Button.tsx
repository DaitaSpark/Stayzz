import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'good' | 'bad' | 'ugly' | 'light';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  block?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-ink active:bg-brand-ink',
  secondary: 'bg-surface text-ink border border-line hover:bg-canvas',
  ghost: 'bg-transparent text-brand hover:bg-brand-soft',
  danger: 'bg-ugly-ink text-white hover:brightness-95',
  good: 'bg-good-ink text-white hover:brightness-95',
  bad: 'bg-bad text-ink hover:brightness-95',
  ugly: 'bg-ugly-ink text-white hover:brightness-95',
  light: 'bg-white text-brand-ink hover:bg-white/90',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-caption gap-1.5',
  md: 'h-11 px-4 text-body font-semibold gap-2',
  lg: 'h-14 px-5 text-[17px] font-semibold gap-2',
};

/** Standard button. Variants: primary, secondary, ghost, danger and verdict colors. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, icon, block, className, children, disabled, type, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-btn transition',
        'disabled:cursor-not-allowed disabled:opacity-50',
        sizes[size],
        variants[variant],
        block && 'w-full',
        size === 'sm' && 'min-h-[36px]',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});
