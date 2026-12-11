import type { Badge, Category, Level } from '../types';

export const levels: Level[] = [
  { name: 'Lobby Lurker', min: 0 },
  { name: 'Room Scout', min: 100 },
  { name: 'Floor Captain', min: 500 },
  { name: 'Concierge', min: 1500 },
  { name: 'Suite Sage', min: 5000 },
];

export const badges: Badge[] = [
  { id: 'first-checkin', name: 'First Check-in', description: 'Submitted your first room report.', icon: 'KeyRound' },
  { id: 'night-owl', name: 'Night Owl', description: 'Reported a noise issue.', icon: 'Moon' },
  { id: 'eagle-eye', name: 'Eagle Eye', description: 'Added 5 photos across your reports.', icon: 'Camera' },
  { id: 'myth-buster', name: 'Myth Buster', description: 'Marked 10 issues as "Fixed now".', icon: 'Wrench' },
  { id: 'globetrotter', name: 'Globetrotter', description: 'Reported rooms in 3 different cities.', icon: 'Globe' },
  { id: 'corner-hunter', name: 'Corner Hunter', description: 'Reported 3 corner rooms.', icon: 'Square' },
  { id: 'streak-3', name: 'Streak ×3', description: 'Reported stays 3 months in a row.', icon: 'Flame' },
  { id: 'truth-teller', name: 'Truth Teller', description: 'Made 25 confirmations.', icon: 'BadgeCheck' },
  { id: 'tipster', name: 'Tipster', description: 'Posted your first hotel tip.', icon: 'Lightbulb' },
];

export const badgeById: Record<string, Badge> = Object.fromEntries(badges.map((b) => [b.id, b]));

/** Points table (docs/04-screens.md → S10). */
export const POINTS = {
  report: 20,
  note: 10,
  photo: 5,
  maxPhotos: 3,
  firstReport: 50,
  confirm: 5,
  maxAgreesPerReport: 5,
  tip: 10,
  helpful: 2,
} as const;

export const categoryLabels: Record<Category, string> = {
  noise: 'Noise',
  cleanliness: 'Cleanliness',
  view: 'View',
  bed: 'Bed',
  bathroom: 'Bathroom',
  climate: 'Climate',
  wifi: 'Wi‑Fi',
  space: 'Space',
};

export const allCategories: Category[] = ['noise', 'cleanliness', 'view', 'bed', 'bathroom', 'climate', 'wifi', 'space'];

/** Onboarding chip labels → categories (DECISIONS D8). */
export const priorityChips: Array<{ label: string; category: Category }> = [
  { label: 'Quiet', category: 'noise' },
  { label: 'View', category: 'view' },
  { label: 'Clean', category: 'cleanliness' },
  { label: 'Bed', category: 'bed' },
  { label: 'Bathroom', category: 'bathroom' },
  { label: 'Climate', category: 'climate' },
  { label: 'Wi‑Fi', category: 'wifi' },
  { label: 'Space', category: 'space' },
];
