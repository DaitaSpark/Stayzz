import { forwardRef, useEffect, useRef, useState, type InputHTMLAttributes } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string;
  /** Called on every keystroke. */
  onChange: (v: string) => void;
  /** Called after typing pauses (debounced). */
  onDebouncedChange?: (v: string) => void;
  debounceMs?: number;
  label: string;
}

/** Search field with icon, clear button and optional debounced callback. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { value, onChange, onDebouncedChange, debounceMs = 200, label, className, placeholder, ...rest },
  ref,
) {
  const timer = useRef<number>();
  const [, force] = useState(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const set = (v: string) => {
    onChange(v);
    if (onDebouncedChange) {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => onDebouncedChange(v), debounceMs);
    }
    force((n) => n + 1);
  };
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3" aria-hidden />
      <input
        ref={ref}
        type="search"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
        className="h-12 w-full rounded-btn border border-line bg-surface pl-11 pr-11 text-body text-ink shadow-card outline-none transition placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/25 [&::-webkit-search-cancel-button]:hidden"
        {...rest}
      />
      {value && (
        <button
          type="button"
          onClick={() => set('')}
          aria-label="Clear search"
          className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-2 hover:bg-canvas"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
});
