import { CircleDashed, ThumbsUp, TriangleAlert, OctagonX, type LucideIcon } from 'lucide-react';
import type { Verdict } from '@/data/types';
import type { Band } from '@/data/scoring';

export interface VerdictMeta {
  label: string;
  emoji: string;
  icon: LucideIcon;
  /** Filled pill (white or ink text — AA verified, DECISIONS D9). */
  solid: string;
  /** Soft background + readable text. */
  soft: string;
  /** Text-only color for small labels. */
  text: string;
  /** Raw fill for big surfaces (rings, tiles, bars). */
  fill: string;
  hex: string;
  meaning: string;
}

export const VERDICT: Record<Verdict | 'none', VerdictMeta> = {
  good: {
    label: 'Good', emoji: '😎', icon: ThumbsUp, solid: 'bg-good-ink bg-good-grad text-white shadow-raised-sm', soft: 'bg-good-soft text-good-ink',
    text: 'text-good-ink', fill: 'bg-good', hex: '#12A16B', meaning: 'I’d ask for this room again.',
  },
  bad: {
    label: 'Bad', emoji: '😕', icon: TriangleAlert, solid: 'bg-bad bg-bad-grad text-ink shadow-raised-sm', soft: 'bg-bad-soft text-bad-ink',
    text: 'text-bad-ink', fill: 'bg-bad', hex: '#E39B12', meaning: 'It was okay, but there’s a catch.',
  },
  ugly: {
    label: 'Ugly', emoji: '🤢', icon: OctagonX, solid: 'bg-ugly-ink bg-ugly-grad text-white shadow-raised-sm', soft: 'bg-ugly-soft text-ugly-ink',
    text: 'text-ugly-ink', fill: 'bg-ugly', hex: '#E0435A', meaning: 'Avoid. I’d ask to switch.',
  },
  none: {
    label: 'No reports', emoji: '—', icon: CircleDashed, solid: 'bg-canvas text-ink-2 border border-dashed border-neutral',
    soft: 'bg-canvas text-ink-2', text: 'text-ink-2', fill: 'bg-neutral', hex: '#B9B6CC', meaning: 'No one has reported this room yet.',
  },
};

export const bandMeta = (b: Band | Verdict | null): VerdictMeta => VERDICT[b ?? 'none'];
