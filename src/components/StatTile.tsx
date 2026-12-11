/** Number + label tile. */
export function StatTile({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-surface px-2 py-3 text-center shadow-card">
      <span className="tnum font-display text-h2 text-ink">{typeof value === 'number' ? value.toLocaleString() : value}</span>
      <span className="text-[12px] font-medium text-ink-2">{label}</span>
    </div>
  );
}
