import { motion } from 'framer-motion';
import { createRng } from '@/lib/rng';

const COLORS = ['#5B4BFF', '#12A16B', '#E39B12', '#E0435A', '#4CC9F0'];
const rng = createRng(7);
const PIECES = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  x: (rng.next() - 0.5) * 360,
  y: -120 - rng.next() * 260,
  r: rng.next() * 540 - 270,
  color: COLORS[i % COLORS.length],
  w: 6 + rng.next() * 6,
  delay: rng.next() * 0.15,
}));

/** 40-piece confetti burst. Render only when motion is allowed. */
export function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-40 flex justify-center" aria-hidden>
      {PIECES.map((p) => (
        <motion.span
          key={p.id}
          className="absolute block rounded-sm"
          style={{ width: p.w, height: p.w * 0.45, background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 420], opacity: [1, 1, 0], rotate: p.r }}
          transition={{ duration: 1.8, delay: p.delay, ease: 'easeOut', times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}
