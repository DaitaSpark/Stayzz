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
  primary: 'bg-brand bg-brand-grad text-white shadow-raised hover:brightness-110 active:shadow-pressed',
  secondary: 'bg-surface bg-surface-grad text-ink shadow-key hover:brightness-[0.98] active:shadow-sunken',
  ghost: 'bg-transparent text-brand hover:bg-brand-soft',
  danger: 'bg-ugly-ink bg-ugly-grad text-white shadow-raised-sm hover:brightness-110 active:shadow-pressed',
  good: 'bg-good-ink bg-good-grad text-white shadow-raised-sm hover:brightness-110 active:shadow-pressed',
  bad: 'bg-bad bg-bad-grad text-ink shadow-raised-sm hover:brightness-105 active:shadow-pressed',
  ugly: 'bg-ugly-ink bg-ugly-grad text-white shadow-raised-sm hover:brightness-110 active:shadow-pressed',
  light: 'bg-white text-brand-ink shadow-key hover:bg-white/90 active:shadow-sunken',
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
        'inline-flex select-none items-center justify-center rounded-btn transition active:translate-y-px',
        'disabled:shadow-none disabled:active:translate-y-0',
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
