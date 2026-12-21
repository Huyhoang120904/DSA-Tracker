import { CourseStoreState, ProblemProgress, TrackId } from '@/data/types';
import { TRACK_IDS } from '@/tracks/registry';
import { addDays, getUTCDayNumber, isValidISODate } from './dateUtils';
import {
  SkippedDayPolicy,
  computeStreaks,
  deriveActivityLogFromProgress,
  sanitizeActivityLog,
} from './streaks';

export const WEEKLY_GOAL_STORAGE_KEY = 'cadence.weeklyGoal.v1';

/**
 * Lightweight per-track storage key lookup (zero static imports of track content!).
 * Unknown future tracks fall back cleanly to `cadence_<id>_v1`.
 */
export const TRACK_STORAGE_KEYS: Readonly<Record<string, string>> = {
  dsa: 'cadence_dsa_v1',
  sysdesign: 'cadence_sysdesign_v1',
  devops: 'cadence_devops_v1',
};

export interface PerTrackSummary {
  id: TrackId;
  mastered: number;
  attempted: number;
  green: number;
  yellow: number;
  red: number;
  activeDays: number;
}

export interface CrossTrackSummary {
  tracksWithData: number;
  trackIds: TrackId[];
  mastered: number;
  attempted: number;
  green: number;
  yellow: number;
  red: number;
  totalKnownItems: number;
  activeDaysMerged: number;
  currentStreak: number;
  bestStreak: number;
  activeToday: boolean;
  weeklySolved: number;
  perTrack: PerTrackSummary[];
}

export interface ComputeCrossTrackSummaryInput {
  activeTrackId: TrackId;
  activeState: CourseStoreState;
  activeTotalItems: number;
  todayISO: string;
  trackIds?: readonly TrackId[];
  /** Optional storage adapter for pure unit tests (defaults to window.localStorage). */
  storage?: Pick<Storage, 'getItem'> | null;
  /** Optional total item counts for inactive tracks when callers already know them. */
  knownTotalsByTrack?: Partial<Record<TrackId, number>>;
  streakPolicy?: SkippedDayPolicy;
}

function getStorageKeyForTrack(id: TrackId): string {
  return TRACK_STORAGE_KEYS[id] ?? `cadence_${id}_v1`;
}

function readTrackStateFromStorage(
  id: TrackId,
  storage: Pick<Storage, 'getItem'> | null | undefined,
): Partial<CourseStoreState> | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(getStorageKeyForTrack(id));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as Partial<CourseStoreState>;
  } catch {
    return null;
  }
}

function countProgressRatings(progress: Readonly<Record<string, ProblemProgress>> | undefined) {
  let green = 0;
  let yellow = 0;
  let red = 0;
  if (progress && typeof progress === 'object') {
    for (const entry of Object.values(progress)) {
      if (!entry || typeof entry !== 'object') continue;
      if (entry.rating === 'green') green++;
      else if (entry.rating === 'yellow') yellow++;
      else if (entry.rating === 'red') red++;
    }
  }
  return { green, yellow, red, attempted: green + yellow + red, mastered: green };
}

function resolveActivityLog(state: Partial<CourseStoreState>): Record<string, number> {
  const sanitized = sanitizeActivityLog(state.activityLog);
  if (sanitized !== undefined) return sanitized;
  return deriveActivityLogFromProgress(state.progress);
}

function clampWeeklyGoal(goal: number, fallback = 7): number {
  if (!Number.isFinite(goal)) return fallback;
  return Math.min(50, Math.max(1, Math.round(goal)));
}

/**
 * SSR-safe reader for the persisted weekly activity goal (clamped to `1..50`, default `7`).
 */
export function readWeeklyGoal(defaultGoal = 7): number {
  const safeDefault = clampWeeklyGoal(defaultGoal, 7);
  if (typeof window === 'undefined') return safeDefault;
  try {
    const raw = window.localStorage.getItem(WEEKLY_GOAL_STORAGE_KEY);
    if (!raw) return safeDefault;
    return clampWeeklyGoal(Number(raw), safeDefault);
  } catch {
    return safeDefault;
  }
}

/**
 * SSR-safe writer for the persisted weekly activity goal (clamped to `1..50`).
 */
export function writeWeeklyGoal(goal: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WEEKLY_GOAL_STORAGE_KEY, String(clampWeeklyGoal(goal)));
  } catch {
    // Ignore storage quota / access errors
  }
}

/**
 * Sums positive activity counts across the Monday–Sunday week containing `todayISO`
 * (ignoring dates strictly after `todayISO` and invalid ISO keys).
 */
export function countWeeklyActivity(
  activityLog: Readonly<Record<string, number>> | undefined,
  todayISO: string,
): number {
  if (!activityLog || !isValidISODate(todayISO)) return 0;
  const dow = getUTCDayNumber(todayISO); // 0=Sun..6=Sat
  const mondayOffset = (dow + 6) % 7; // 0=Mon..6=Sun
  const weekStart = addDays(todayISO, -mondayOffset);
  const weekEnd = addDays(weekStart, 6);
  const upperBound = weekEnd < todayISO ? weekEnd : todayISO;

  let sum = 0;
  for (const [dateISO, count] of Object.entries(activityLog)) {
    if (
      isValidISODate(dateISO) &&
      dateISO >= weekStart &&
      dateISO <= upperBound &&
      typeof count === 'number' &&
      Number.isFinite(count) &&
      count > 0
    ) {
      sum += Math.round(count);
    }
  }
  return sum;
}

/**
 * Computes combined learner progress & streaks across all tracks with saved data,
 * without statically importing any track curriculum content.
 */
export function computeCrossTrackSummary({
  activeTrackId,
  activeState,
  activeTotalItems,
  todayISO,
  trackIds = TRACK_IDS,
  storage,
  knownTotalsByTrack,
  streakPolicy = 'preserve',
}: ComputeCrossTrackSummaryInput): CrossTrackSummary {
  const effectiveStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  const uniqueTrackIds = Array.from(new Set([...trackIds, activeTrackId]));
  const mergedActivityLog: Record<string, number> = {};
  const mergedSkippedDates = new Set<string>();
  const perTrack: PerTrackSummary[] = [];
  const dataTrackIds: TrackId[] = [];

  let green = 0;
  let yellow = 0;
  let red = 0;
  let totalKnownItems = 0;

  for (const id of uniqueTrackIds) {
    const rawState: Partial<CourseStoreState> | null =
      id === activeTrackId ? activeState : readTrackStateFromStorage(id, effectiveStorage);

    if (!rawState) continue;

    const counts = countProgressRatings(rawState.progress);
    const activityLog = resolveActivityLog(rawState);
    const activeDays = Object.keys(activityLog).filter(
      (dateISO) => isValidISODate(dateISO) && activityLog[dateISO] > 0 && dateISO <= todayISO,
    ).length;

    const hasTrackData =
      counts.attempted > 0 ||
      activeDays > 0 ||
      (rawState.completedTheoryWeeks?.length ?? 0) > 0 ||
      (rawState.completedFoundationIds?.length ?? 0) > 0;

    if (hasTrackData) {
      dataTrackIds.push(id);
    }

    for (const [dateISO, count] of Object.entries(activityLog)) {
      if (isValidISODate(dateISO) && Number.isFinite(count) && count > 0) {
        mergedActivityLog[dateISO] = (mergedActivityLog[dateISO] ?? 0) + Math.round(count);
      }
    }

    if (Array.isArray(rawState.settings?.skippedDates)) {
      for (const d of rawState.settings.skippedDates) {
        if (typeof d === 'string' && isValidISODate(d)) {
          mergedSkippedDates.add(d);
        }
      }
    }

    green += counts.green;
    yellow += counts.yellow;
    red += counts.red;

    if (id === activeTrackId) {
      totalKnownItems += Math.max(0, activeTotalItems);
    } else if (knownTotalsByTrack?.[id] !== undefined) {
      totalKnownItems += Math.max(0, knownTotalsByTrack[id]!);
    } else if (rawState.progress && typeof rawState.progress === 'object') {
      totalKnownItems += Object.keys(rawState.progress).length;
    }

    perTrack.push({
      id,
      mastered: counts.mastered,
      attempted: counts.attempted,
      green: counts.green,
      yellow: counts.yellow,
      red: counts.red,
      activeDays,
    });
  }

  const streaks = computeStreaks(mergedActivityLog, todayISO, mergedSkippedDates, {
    policy: streakPolicy,
  });

  return {
    tracksWithData: dataTrackIds.length,
    trackIds: dataTrackIds,
    mastered: green,
    attempted: green + yellow + red,
    green,
    yellow,
    red,
    totalKnownItems,
    activeDaysMerged: streaks.activeDatesCount,
    currentStreak: streaks.currentStreak,
    bestStreak: streaks.bestStreak,
    activeToday: streaks.activeToday,
    weeklySolved: countWeeklyActivity(mergedActivityLog, todayISO),
    perTrack,
  };
}
