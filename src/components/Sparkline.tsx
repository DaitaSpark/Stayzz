import type { TrendPoint } from '@/data/types';
import { shortMonth } from '@/lib/dates';
import { scoreBand } from '@/data/scoring';
import { bandMeta } from './verdict';

/** Monthly score line with an optional annotation dot at the biggest jump. */
export function Sparkline({ points, note, height = 64 }: { points: TrendPoint[]; note?: string | null; height?: number }) {
  if (points.length < 2) return <p className="text-[14px] text-ink-2">Not enough history yet.</p>;
  const W = 320;
  const pad = 6;
  const x = (i: number) => pad + (i * (W - pad * 2)) / (points.length - 1);
  const y = (s: number) => pad + (1 - s / 100) * (height - pad * 2);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.score).toFixed(1)}`).join(' ');
  let jump = 1;
  for (let i = 1; i < points.length; i++) if (points[i].score - points[i - 1].score > points[jump].score - points[jump - 1].score) jump = i;
  const last = points[points.length - 1];
  const color = bandMeta(scoreBand(last.score)).hex;
  const summary = `Score went from ${points[0].score} in ${shortMonth(points[0].month)} to ${last.score} in ${shortMonth(last.month)}.`;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${height + 16}`} className="w-full" role="img" aria-label={summary}>
        <line x1={pad} x2={W - pad} y1={y(75)} y2={y(75)} stroke="#E6E4F0" strokeDasharray="3 4" />
        <line x1={pad} x2={W - pad} y1={y(45)} y2={y(45)} stroke="#E6E4F0" strokeDasharray="3 4" />
        <path d={`${d} L${x(points.length - 1)},${height} L${x(0)},${height} Z`} fill={color} opacity={0.1} />
        <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {note && <circle cx={x(jump)} cy={y(points[jump].score)} r={5} fill="#5B4BFF" stroke="white" strokeWidth={2} />}
        <circle cx={x(points.length - 1)} cy={y(last.score)} r={4} fill={color} />
        <text x={x(0)} y={height + 14} fontSize="11" fill="#6E6A8A">{shortMonth(points[0].month)}</text>
        <text x={x(points.length - 1)} y={height + 14} fontSize="11" fill="#6E6A8A" textAnchor="end">{shortMonth(last.month)}</text>
      </svg>
      {note && (
        <figcaption className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-brand-ink">
          <span className="h-2.5 w-2.5 rounded-full bg-brand" aria-hidden />
          {note}
        </figcaption>
      )}
    </figure>
  );
}
