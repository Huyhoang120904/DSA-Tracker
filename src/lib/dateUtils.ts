import { Language } from '@/data/types';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WEEKDAYS_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;
const MONTHS_SHORT_EN = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;
const MONTHS_SHORT_VI = [
  'Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6',
  'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12',
] as const;
const MONTHS_LONG_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;
const MONTHS_LONG_VI = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12',
] as const;

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
}

export function formatISODate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidISODate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const parsed = parseISODate(iso);
  return formatISODate(parsed) === iso;
}

export function addDays(iso: string, days: number): string {
  const dt = parseISODate(iso);
  return formatISODate(new Date(dt.getTime() + days * DAY_MS));
}

export function diffDays(fromISO: string, toISO: string): number {
  const a = parseISODate(fromISO).getTime();
  const b = parseISODate(toISO).getTime();
  return Math.round((b - a) / DAY_MS);
}

export function getWeekdayName(iso: string, lang: Language = 'en'): string {
  const idx = parseISODate(iso).getUTCDay();
  return lang === 'vi' ? WEEKDAYS_VI[idx] : WEEKDAYS_EN[idx];
}

export function getUTCDayNumber(iso: string): number {
  return parseISODate(iso).getUTCDay();
}

export function getShortMonthLabel(iso: string, lang: Language = 'en'): string {
  const idx = parseISODate(iso).getUTCMonth();
  return lang === 'vi' ? MONTHS_SHORT_VI[idx] : MONTHS_SHORT_EN[idx];
}

export function formatHumanDate(iso: string, includeYear = false, lang: Language = 'en'): string {
  const dt = parseISODate(iso);
  const day = dt.getUTCDate();
  if (lang === 'vi') {
    const mon = MONTHS_SHORT_VI[dt.getUTCMonth()];
    return includeYear ? `${day} ${mon}, ${dt.getUTCFullYear()}` : `${day} ${mon}`;
  }
  const mon = MONTHS_SHORT_EN[dt.getUTCMonth()];
  return includeYear ? `${mon} ${day}, ${dt.getUTCFullYear()}` : `${mon} ${day}`;
}

export function formatFullDate(iso: string, lang: Language = 'en'): string {
  return `${getWeekdayName(iso, lang)}, ${formatHumanDate(iso, true, lang)}`;
}

export function formatMonthYear(year: number, monthIndex: number, lang: Language = 'en'): string {
  if (lang === 'vi') {
    return `${MONTHS_LONG_VI[monthIndex]} ${year}`;
  }
  return `${MONTHS_LONG_EN[monthIndex]} ${year}`;
}

export function getCalendarWeekdayHeaders(lang: Language = 'en'): string[] {
  return lang === 'vi'
    ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface MonthCell {
  dateISO: string;
  dayOfMonth: number;
  inCurrentMonth: boolean;
}

/** Monday-first 6-week (42-cell) calendar grid for a given UTC year & monthIndex (0..11). */
export function getMonthGrid(year: number, monthIndex: number): MonthCell[] {
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const jsDay = firstOfMonth.getUTCDay(); // 0=Sun..6=Sat
  const mondayOffset = (jsDay + 6) % 7; // 0=Mon..6=Sun
  const startMs = firstOfMonth.getTime() - mondayOffset * DAY_MS;

  const cells: MonthCell[] = [];
  for (let i = 0; i < 42; i++) {
    const dt = new Date(startMs + i * DAY_MS);
    cells.push({
      dateISO: formatISODate(dt),
      dayOfMonth: dt.getUTCDate(),
      inCurrentMonth: dt.getUTCMonth() === monthIndex && dt.getUTCFullYear() === year,
    });
  }
  return cells;
}

export function shiftMonth(year: number, monthIndex: number, delta: number): { year: number; monthIndex: number } {
  const total = year * 12 + monthIndex + delta;
  return {
    year: Math.floor(total / 12),
    monthIndex: ((total % 12) + 12) % 12,
  };
}
