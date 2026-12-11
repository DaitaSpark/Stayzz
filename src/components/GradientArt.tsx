import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Gradient "art" block with the lit-windows motif (no stock photos). */
export function GradientArt({ colors, className, children }: { colors: [string, string]; className?: string; children?: ReactNode }) {
  return (
    <div
      className={cn('relative isolate overflow-hidden', className)}
      style={{
        backgroundImage: `radial-gradient(circle, rgba(255,214,107,.9) 1.4px, transparent 1.9px), radial-gradient(circle, rgba(255,255,255,.22) 1.4px, transparent 1.9px), linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
        backgroundSize: '61px 37px, 12px 12px, 100% 100%',
        backgroundPosition: '7px 5px, 0 0, 0 0',
      }}
    >
      {/* 3D depth: a perspective grid "floor" and a glossy light sweep behind the content. */}
      <span className="art-floor" aria-hidden />
      <span className="pointer-events-none absolute -left-1/4 -top-1/2 -z-10 h-[140%] w-3/4 rotate-12 bg-gradient-to-r from-white/0 via-white/15 to-white/0 blur-md" aria-hidden />
      {children}
    </div>
  );
}
