import { ProblemProgress } from '@/data/types';
import { addDays, diffDays, getMonthGrid, isValidISODate, formatISODate } from './dateUtils';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Policy for scheduled skip days (`skippedDates`) when evaluating streaks:
 * - `'preserve'` (default): scheduled skip days act as transparent bridges.
 *   They preserve an active streak across skipped days (including if today is
 *   skipped) without incrementing the streak count.
 * - `'strict'`: skipped days are treated like ordinary inactive days and break
 *   the streak.
 */
export type SkippedDayPolicy = 'preserve' | 'strict';

export type ActivityInput =
  | readonly string[]
  | ReadonlySet<string>
  | Readonly<Record<string, number>>;

export interface ComputeStreaksOptions {
  /** Defaults to `'preserve'`. */
  policy?: SkippedDayPolicy;
}

export interface StreakResult {
  currentStreak: number;
  bestStreak: number;
  activeToday: boolean;
  activeDatesCount: number;
  /** True when today has no activity yet, is a scheduled skip day, and an active streak is preserved behind it. */
  preservedBySkipToday: boolean;
  policy: SkippedDayPolicy;
}

export interface EndOfDayCountdown {
  hours: number;
  minutes: number;
  seconds: number;
  /** Zero-padded `HH:MM:SS` representation. */
  formatted: string;
  totalSeconds: number;
}

export interface CalendarGridCell {
  dateISO: string;
  dayOfMonth: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  /** 0 = Sun .. 6 = Sat */
  weekday: number;
}

function normalizeActiveDates(input: ActivityInput, todayISO: string): Set<string> {
  const result = new Set<string>();
  if (Array.isArray(input)) {
    for (const d of input) {
      if (typeof d === 'string' && isValidISODate(d) && d <= todayISO) {
        result.add(d);
      }
    }
    return result;
  }
  if (input instanceof Set) {
    for (const d of input) {
      if (typeof d === 'string' && isValidISODate(d) && d <= todayISO) {
        result.add(d);
      }
    }
    return result;
  }
  for (const [d, count] of Object.entries(input)) {
    if (
      isValidISODate(d) &&
      d <= todayISO &&
      typeof count === 'number' &&
      Number.isFinite(count) &&
      count > 0
    ) {
      result.add(d);
    }
  }
  return result;
}

function normalizeSkippedDates(
  skippedDates: readonly string[] | ReadonlySet<string> | undefined,
  todayISO: string,
  policy: SkippedDayPolicy,
): Set<string> {
  const result = new Set<string>();
  if (policy === 'strict' || !skippedDates) return result;
  for (const d of skippedDates) {
    if (typeof d === 'string' && isValidISODate(d) && d <= todayISO) {
      result.add(d);
    }
  }
  return result;
}

function areAllIntermediateDaysSkipped(
  fromISO: string,
  gapDays: number,
  skippedSet: ReadonlySet<string>,
): boolean {
  const missingDays = gapDays - 1;
  if (missingDays <= 0) return true;
  if (skippedSet.size < missingDays) return false;
  for (let i = 1; i < gapDays; i++) {
    if (!skippedSet.has(addDays(fromISO, i))) {
      return false;
    }
  }
  return true;
}

/**
 * Computes current and best study streaks using UTC-safe ISO date arithmetic
 * (no DST drift across month, year, or leap-year boundaries).
 *
 * Future dates (`> todayISO`) and invalid ISO strings are ignored.
 * Multiple completions on the same day count as a single active day.
 *
 * Skipped-day policy (`options.policy`, default `'preserve'`):
 * - `'preserve'`: scheduled skip days bridge gaps without incrementing the count.
 * - `'strict'`: scheduled skip days break the streak like any inactive day.
 */
export function computeStreaks(
  activityDates: ActivityInput,
  todayISO: string,
  skippedDates?: readonly string[] | ReadonlySet<string>,
  options?: ComputeStreaksOptions,
): StreakResult {
  const policy: SkippedDayPolicy = options?.policy ?? 'preserve';
  if (!isValidISODate(todayISO)) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      activeToday: false,
      activeDatesCount: 0,
      preservedBySkipToday: false,
      policy,
    };
  }

  const activeSet = normalizeActiveDates(activityDates, todayISO);
  if (activeSet.size === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      activeToday: false,
      activeDatesCount: 0,
      preservedBySkipToday: false,
      policy,
    };
  }

  const skippedSet = normalizeSkippedDates(skippedDates, todayISO, policy);
  const sortedActive = Array.from(activeSet).sort();
  const earliestActive = sortedActive[0];
  const activeToday = activeSet.has(todayISO);

  // Best streak across sorted unique active dates
  let bestStreak = 1;
  let run = 1;
  for (let i = 1; i < sortedActive.length; i++) {
    const prev = sortedActive[i - 1];
    const curr = sortedActive[i];
    const gap = diffDays(prev, curr);
    if (
      gap === 1 ||
      (policy === 'preserve' && areAllIntermediateDaysSkipped(prev, gap, skippedSet))
    ) {
      run++;
    } else {
      run = 1;
    }
    if (run > bestStreak) {
      bestStreak = run;
    }
  }

  // Current streak walking backward from today (or yesterday if today is not yet active)
  let currentStreak = 0;
  let cursor = activeToday ? todayISO : addDays(todayISO, -1);
  while (cursor >= earliestActive) {
    if (activeSet.has(cursor)) {
      currentStreak++;
      cursor = addDays(cursor, -1);
    } else if (skippedSet.has(cursor)) {
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  const preservedBySkipToday =
    policy === 'preserve' && !activeToday && currentStreak > 0 && skippedSet.has(todayISO);

  return {
    currentStreak,
    bestStreak,
    activeToday,
    activeDatesCount: activeSet.size,
    preservedBySkipToday,
    policy,
  };
}

/**
 * Sanitizes a raw activityLog object loaded from storage or JSON backup.
 * Returns `undefined` if `raw` is not a plain record so callers can distinguish
 * absent legacy logs from an explicitly empty `{}`.
 */
export function sanitizeActivityLog(raw: unknown): Record<string, number> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const cleaned: Record<string, number> = {};
  for (const [dateISO, count] of Object.entries(raw as Record<string, unknown>)) {
    if (
      isValidISODate(dateISO) &&
      typeof count === 'number' &&
      Number.isFinite(count) &&
      count > 0
    ) {
      cleaned[dateISO] = Math.round(count);
    }
  }
  return cleaned;
}

/**
 * Safely returns a new activity log with `dateISO` incremented by `delta` (default 1).
 * Invalid dates and non-finite deltas leave the entries unchanged. Non-positive resulting
 * counts are removed so the log contains only active dates.
 */
export function recordActivity(
  log: Readonly<Record<string, number>> | undefined,
  dateISO: string,
  delta = 1,
): Record<string, number> {
  const next: Record<string, number> = log ? { ...log } : {};
  if (!isValidISODate(dateISO) || !Number.isFinite(delta) || delta === 0) {
    return next;
  }
  const prev = typeof next[dateISO] === 'number' && Number.isFinite(next[dateISO]) ? next[dateISO] : 0;
  const updated = Math.round(prev + delta);
  if (updated <= 0) {
    delete next[dateISO];
  } else {
    next[dateISO] = updated;
  }
  return next;
}

/**
 * Derives an initial ISO-date -> count activity log from existing `ProblemProgress`
 * timestamps (`completedDate` and `lastReviewedDate`). Used for backward-compatible
 * hydration when `activityLog` is absent in persisted state or legacy backups.
 *
 * If a single item has the same `completedDate` and `lastReviewedDate`, that item is
 * counted once on that date.
 */
export function deriveActivityLogFromProgress(
  progress: Readonly<Record<string, ProblemProgress>> | undefined,
): Record<string, number> {
  if (!progress || typeof progress !== 'object') return {};
  const counts = new Map<string, number>();

  for (const entry of Object.values(progress)) {
    if (!entry || typeof entry !== 'object') continue;
    const dates = new Set<string>();
    if (entry.completedDate && isValidISODate(entry.completedDate)) {
      dates.add(entry.completedDate);
    }
    if (entry.lastReviewedDate && isValidISODate(entry.lastReviewedDate)) {
      dates.add(entry.lastReviewedDate);
    }
    for (const dateISO of dates) {
      counts.set(dateISO, (counts.get(dateISO) ?? 0) + 1);
    }
  }

  const sorted: Record<string, number> = {};
  for (const dateISO of Array.from(counts.keys()).sort()) {
    sorted[dateISO] = counts.get(dateISO)!;
  }
  return sorted;
}

/**
 * Computes time remaining until the next local midnight (end of the user's current day).
 */
export function getEndOfDayCountdown(now: Date = new Date()): EndOfDayCountdown {
  const endOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  const diffMs = Math.max(0, endOfDay.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const formatted = [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
  return { hours, minutes, seconds, formatted, totalSeconds };
}

/**
 * Returns a fixed 6-week (42-cell) calendar grid for a given year and 0-based `month`
 * (0 = Jan .. 11 = Dec, matching `Date.getMonth()` and `dateUtils.getMonthGrid`).
 *
 * `weekStartsOn`: `1` for Monday-first (default, matches app calendar convention),
 * `0` for Sunday-first.
 * Pass `todayISO` explicitly to keep rendering pure and SSR-hydration-safe.
 */
export function getMonthCalendarGrid(
  year: number,
  month: number,
  weekStartsOn: 0 | 1 = 1,
  todayISO?: string,
): CalendarGridCell[] {
  const validToday = todayISO && isValidISODate(todayISO) ? todayISO : undefined;

  if (weekStartsOn === 1) {
    return getMonthGrid(year, month).map((cell, idx) => ({
      ...cell,
      isToday: validToday !== undefined && cell.dateISO === validToday,
      weekday: (idx + 1) % 7,
    }));
  }

  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const targetYear = firstOfMonth.getUTCFullYear();
  const targetMonth = firstOfMonth.getUTCMonth();
  const sundayOffset = firstOfMonth.getUTCDay(); // 0=Sun..6=Sat
  const startMs = firstOfMonth.getTime() - sundayOffset * DAY_MS;

  const cells: CalendarGridCell[] = [];
  for (let i = 0; i < 42; i++) {
    const dt = new Date(startMs + i * DAY_MS);
    const dateISO = formatISODate(dt);
    cells.push({
      dateISO,
      dayOfMonth: dt.getUTCDate(),
      inCurrentMonth: dt.getUTCMonth() === targetMonth && dt.getUTCFullYear() === targetYear,
      isToday: validToday !== undefined && dateISO === validToday,
      weekday: dt.getUTCDay(),
    });
  }
  return cells;
}

/**
 * Maps a daily activity count to discrete calendar heat levels matching the UI legend:
 * `0` (0 items), `1` (1 item), `2` (2–3 items), `3` (4+ items).
 */
export function getActivityHeatLevel(count: number): 0 | 1 | 2 | 3 {
  if (!Number.isFinite(count) || count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  return 3;
}
