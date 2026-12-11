const DAY = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Midnight (local) today — the anchor for the generated world. */
export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * DAY);
}

export function daysBetween(a: Date | string, b: Date | string): number {
  return (new Date(b).getTime() - new Date(a).getTime()) / DAY;
}

/** 'YYYY-MM' for a date. */
export function monthKey(d: Date | string): string {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
}

/** Month key n months before the given date's month. */
export function monthKeyOffset(d: Date, monthsBack: number): string {
  const x = new Date(d.getFullYear(), d.getMonth() - monthsBack, 1);
  return monthKey(x);
}

/** Last instant of a 'YYYY-MM' month. */
export function endOfMonth(key: string): Date {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0, 23, 59, 59, 999);
}

/** 'YYYY-MM' → 'Oct 2026'. Stay dates are never shown more precisely (safety rule). */
export function formatStayMonth(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** 'YYYY-MM' → 'Oct'. */
export function shortMonth(key: string): string {
  return MONTHS[Number(key.split('-')[1]) - 1];
}

/** "3 weeks ago", "5 months ago", "today". */
export function timeAgo(date: Date | string, now: Date = new Date()): string {
  const days = Math.max(0, Math.floor(daysBetween(date, now)));
  if (days < 1) return 'today';
  if (days < 2) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) {
    const w = Math.floor(days / 7);
    return w === 1 ? '1 week ago' : `${w} weeks ago`;
  }
  if (days < 365) {
    const m = Math.floor(days / 30);
    return m === 1 ? '1 month ago' : `${m} months ago`;
  }
  const y = Math.floor(days / 365);
  return y === 1 ? '1 year ago' : `${y} years ago`;
}

/** Human date for the user's own upcoming stay ("Dec 19"). */
export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** Date input value 'YYYY-MM-DD'. */
export function toDateInput(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
