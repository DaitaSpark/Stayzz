import { useId } from 'react';
import { Select } from './Select';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Month + year selects producing 'YYYY-MM', clamped to [min, max]. */
export function MonthPicker({ value, onChange, min, max, label = 'Stay month' }: { value: string; onChange: (v: string) => void; min: string; max: string; label?: string }) {
  const id = useId();
  const [y, m] = value.split('-').map(Number);
  const [minY, minM] = min.split('-').map(Number);
  const [maxY, maxM] = max.split('-').map(Number);
  const years = Array.from({ length: maxY - minY + 1 }, (_, i) => String(maxY - i));
  const months = MONTHS.map((name, i) => ({ value: String(i + 1), label: name })).filter((o) => {
    const n = Number(o.value);
    return !(y === maxY && n > maxM) && !(y === minY && n < minM);
  });
  const set = (yy: number, mm: number) => {
    let key = `${yy}-${String(mm).padStart(2, '0')}`;
    if (key > max) key = max;
    if (key < min) key = min;
    onChange(key);
  };
  return (
    <fieldset aria-labelledby={id}>
      <legend id={id} className="mb-2 text-[13px] font-semibold text-ink-2">{label}</legend>
      <div className="grid grid-cols-[1.4fr_1fr] gap-2">
        <Select label="Month" hideLabel value={String(m)} onChange={(v) => set(y, Number(v))} options={months} />
        <Select label="Year" hideLabel value={String(y)} onChange={(v) => set(Number(v), m)} options={years.map((v) => ({ value: v, label: v }))} />
      </div>
    </fieldset>
  );
}
