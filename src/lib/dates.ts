const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function parseISODate(iso: string): Date {
  // Accepts both a plain 'YYYY-MM-DD' string and a full ISO timestamp
  // (the database driver can return either depending on the column).
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function todayAtMidnight(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function todayISO(): string {
  const t = todayAtMidnight();
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, '0');
  const d = String(t.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = parseISODate(iso);
  return `${String(d.getDate()).padStart(2, '0')} ${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`;
}

export function daysSince(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const d = parseISODate(iso);
  return Math.round((todayAtMidnight().getTime() - d.getTime()) / 86400000);
}

export function monthsAddedIsPast(iso: string | null | undefined, months: number): boolean {
  if (!iso) return false;
  const d = parseISODate(iso);
  const target = new Date(d.getFullYear(), d.getMonth() + months, d.getDate());
  return todayAtMidnight().getTime() >= target.getTime();
}

export function isProductionOverdue(daysElapsed: number, slaDays: number): boolean {
  return daysElapsed > slaDays;
}

export function isUrgent(daysWaiting: number, urgencyDays: number): boolean {
  return daysWaiting >= urgencyDays;
}
