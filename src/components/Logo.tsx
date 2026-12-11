import { cn } from '@/lib/cn';

/** Stayzz wordmark: "Stay" in ink, a raised italic "zz" in brand violet. */
export function Logo({ className, onDark, size = 24 }: { className?: string; onDark?: boolean; size?: number }) {
  return (
    <span
      className={cn('inline-flex items-baseline font-display font-bold leading-none', className)}
      style={{ fontSize: size }}
      aria-label="Stayzz"
      role="img"
    >
      <span className={onDark ? 'text-white' : 'text-ink'} aria-hidden>
        Stay
      </span>
      <span
        className={cn('relative -top-[0.5em] ml-[0.04em] text-[0.72em] italic tracking-[-0.02em]', onDark ? 'text-[#B3AAFF]' : 'text-brand')}
        aria-hidden
      >
        zz
      </span>
    </span>
  );
}

/** Rounded door mark with "zz" inside. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="14" fill="#1E1A4D" />
      <path d="M18 54V20a14 14 0 0 1 28 0v34z" fill="#5B4BFF" />
      <text x="32" y="40" fontFamily="Arial,sans-serif" fontWeight="700" fontStyle="italic" fontSize="16" fill="#FFD66B" textAnchor="middle">
        zz
      </text>
    </svg>
  );
}
