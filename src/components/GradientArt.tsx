import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Gradient "art" block with the lit-windows motif (no stock photos). */
export function GradientArt({ colors, className, children }: { colors: [string, string]; className?: string; children?: ReactNode }) {
  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{
        backgroundImage: `radial-gradient(circle, rgba(255,214,107,.9) 1.4px, transparent 1.9px), radial-gradient(circle, rgba(255,255,255,.22) 1.4px, transparent 1.9px), linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
        backgroundSize: '61px 37px, 12px 12px, 100% 100%',
        backgroundPosition: '7px 5px, 0 0, 0 0',
      }}
    >
      {children}
    </div>
  );
}
