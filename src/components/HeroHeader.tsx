import type { ReactNode } from 'react';
import { GradientArt } from './GradientArt';

/** City / Hotel hero: gradient + lit-window grid, title and stats. Sits under a transparent TopBar. */
export function HeroHeader({ colors, eyebrow, title, children }: { colors: [string, string]; eyebrow?: ReactNode; title: ReactNode; children?: ReactNode }) {
  return (
    <GradientArt colors={colors} className="px-4 pb-6 pt-16 text-white">
      <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-night/20 to-transparent" aria-hidden />
      <div className="relative">
        {eyebrow && <p className="text-micro-up opacity-90">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-display drop-shadow-sm">{title}</h1>
        {children}
      </div>
    </GradientArt>
  );
}
