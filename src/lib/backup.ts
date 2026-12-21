import { CourseStoreState, ProblemProgress } from '@/data/types';
import { diffDays, isValidISODate } from './dateUtils';
import { deriveActivityLogFromProgress, sanitizeActivityLog } from './streaks';

export const LAST_EXPORT_STORAGE_KEY = 'cadence.backup.lastExportISO.v1';
export const BACKUP_DISMISS_STORAGE_KEY = 'cadence.backup.dismissedISO.v1';

export interface BackupReminderParams {
  lastExportISO: string | null;
  dismissedISO: string | null;
  todayISO: string;
  hasActivity: boolean;
  /** Default 14 days since last export before reminding. */
  thresholdDays?: number;
  /** Default 7 days snooze after dismissing reminder. */
  snoozeDays?: number;
}

export interface BackupReminderStatus {
  shouldRemind: boolean;
  daysSinceExport: number | null;
  neverExported: boolean;
}

export interface ImportDiffSummary {
  itemsAdded: number;
  itemsUpdated: number;
  itemsUnchanged: number;
  itemsRemoved: number;
  masteredBefore: number;
  masteredAfter: number;
  notesChanged: number;
  theoryWeeksBefore: number;
  theoryWeeksAfter: number;
  foundationsBefore: number;
  foundationsAfter: number;
  activityDaysBefore: number;
  activityDaysAfter: number;
  startDateChanged: boolean;
  skippedDaysDelta: number;
  hasChanges: boolean;
}

function readStorageISO(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw && isValidISODate(raw) ? raw : null;
  } catch {
    return null;
  }
}

function writeStorageISO(key: string, dateISO: string): void {
  if (typeof window === 'undefined' || !isValidISODate(dateISO)) return;
  try {
    window.localStorage.setItem(key, dateISO);
  } catch {
    // Ignore storage quota / access errors
  }
}

export function readLastExportISO(): string | null {
  return readStorageISO(LAST_EXPORT_STORAGE_KEY);
}

export function writeLastExportISO(dateISO: string): void {
  writeStorageISO(LAST_EXPORT_STORAGE_KEY, dateISO);
}

export function readBackupDismissISO(): string | null {
  return readStorageISO(BACKUP_DISMISS_STORAGE_KEY);
}

export function writeBackupDismissISO(dateISO: string): void {
  writeStorageISO(BACKUP_DISMISS_STORAGE_KEY, dateISO);
}

/**
 * Computes whether to show a gentle backup reminder banner/nudge.
 * Never reminds when `hasActivity` is false or within `snoozeDays` (default 7) of dismissal.
 */
export function getBackupReminderStatus({
  lastExportISO,
  dismissedISO,
  todayISO,
  hasActivity,
  thresholdDays = 14,
  snoozeDays = 7,
}: BackupReminderParams): BackupReminderStatus {
  const validLastExport = lastExportISO && isValidISODate(lastExportISO) ? lastExportISO : null;
  const neverExported = validLastExport === null;

  if (!isValidISODate(todayISO)) {
    return { shouldRemind: false, daysSinceExport: null, neverExported };
  }

  const daysSinceExport = validLastExport
    ? Math.max(0, diffDays(validLastExport, todayISO))
    : null;

  if (!hasActivity) {
    return { shouldRemind: false, daysSinceExport, neverExported };
  }

  if (dismissedISO && isValidISODate(dismissedISO)) {
    const daysSinceDismiss = diffDays(dismissedISO, todayISO);
    if (daysSinceDismiss >= 0 && daysSinceDismiss < snoozeDays) {
      return { shouldRemind: false, daysSinceExport, neverExported };
    }
  }

  return {
    shouldRemind: neverExported || (daysSinceExport ?? 0) >= thresholdDays,
    daysSinceExport,
    neverExported,
  };
}

/**
 * Safely parses raw JSON text into a plain object without throwing.
 */
export function parseBackupJson(
  rawText: string,
): { ok: true; data: Record<string, unknown> } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Backup JSON must be an object.' };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid JSON.',
    };
  }
}

function sameNumberArray(a: readonly number[] | undefined, b: readonly number[] | undefined): boolean {
  const left = a ?? [];
  const right = b ?? [];
  if (left.length !== right.length) return false;
  for (let i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) return false;
  }
  return true;
}

function sameProgress(a: ProblemProgress, b: ProblemProgress): boolean {
  return (
    a.rating === b.rating &&
    a.completedDate === b.completedDate &&
    a.lastReviewedDate === b.lastReviewedDate &&
    a.nextReviewDate === b.nextReviewDate &&
    a.reviewStep === b.reviewStep &&
    a.reviewCount === b.reviewCount &&
    a.patternTrigger === b.patternTrigger &&
    a.notes === b.notes &&
    (a.secondsLogged ?? 0) === (b.secondsLogged ?? 0) &&
    sameNumberArray(a.remainingIntervals, b.remainingIntervals) &&
    sameNumberArray(a.checkedEdgeCases, b.checkedEdgeCases)
  );
}

function sameStringSet(a: readonly string[] | undefined, b: readonly string[] | undefined): boolean {
  const left = new Set(a ?? []);
  const right = new Set(b ?? []);
  if (left.size !== right.size) return false;
  for (const val of left) {
    if (!right.has(val)) return false;
  }
  return true;
}

function sameNumberSet(a: readonly number[] | undefined, b: readonly number[] | undefined): boolean {
  const left = new Set(a ?? []);
  const right = new Set(b ?? []);
  if (left.size !== right.size) return false;
  for (const val of left) {
    if (!right.has(val)) return false;
  }
  return true;
}

function resolveActivityDays(state: CourseStoreState): Record<string, number> {
  return sanitizeActivityLog(state.activityLog) ?? deriveActivityLogFromProgress(state.progress);
}

function sameActivityLog(a: Record<string, number>, b: Record<string, number>): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

function countMastered(progress: Readonly<Record<string, ProblemProgress>>): number {
  let count = 0;
  for (const entry of Object.values(progress)) {
    if (entry?.rating === 'green') count++;
  }
  return count;
}

/**
 * Pure diff summary comparing the current store state against a validated incoming backup.
 */
export function computeImportDiff(
  current: CourseStoreState,
  incoming: CourseStoreState,
): ImportDiffSummary {
  const curProgress = current.progress ?? {};
  const nextProgress = incoming.progress ?? {};
  const allIds = new Set([...Object.keys(curProgress), ...Object.keys(nextProgress)]);

  let itemsAdded = 0;
  let itemsUpdated = 0;
  let itemsUnchanged = 0;
  let itemsRemoved = 0;
  let notesChanged = 0;

  for (const id of allIds) {
    const prev = curProgress[id];
    const next = nextProgress[id];
    if (!prev && next) {
      itemsAdded++;
      if ((next.notes ?? '').length > 0 || (next.patternTrigger ?? '').length > 0) {
        notesChanged++;
      }
    } else if (prev && !next) {
      itemsRemoved++;
      if ((prev.notes ?? '').length > 0 || (prev.patternTrigger ?? '').length > 0) {
        notesChanged++;
      }
    } else if (prev && next) {
      if (sameProgress(prev, next)) {
        itemsUnchanged++;
      } else {
        itemsUpdated++;
        if (prev.notes !== next.notes || prev.patternTrigger !== next.patternTrigger) {
          notesChanged++;
        }
      }
    }
  }

  const masteredBefore = countMastered(curProgress);
  const masteredAfter = countMastered(nextProgress);

  const curTheorySet = new Set(current.completedTheoryWeeks ?? []);
  const nextTheorySet = new Set(incoming.completedTheoryWeeks ?? []);
  const curFoundSet = new Set(current.completedFoundationIds ?? []);
  const nextFoundSet = new Set(incoming.completedFoundationIds ?? []);

  const curActivity = resolveActivityDays(current);
  const nextActivity = resolveActivityDays(incoming);
  const activityDaysBefore = Object.keys(curActivity).length;
  const activityDaysAfter = Object.keys(nextActivity).length;

  const curSkippedSet = new Set(current.settings.skippedDates ?? []);
  const nextSkippedSet = new Set(incoming.settings.skippedDates ?? []);
  const startDateChanged = current.settings.startDate !== incoming.settings.startDate;
  const skippedDaysDelta = nextSkippedSet.size - curSkippedSet.size;

  const settingsChanged =
    startDateChanged ||
    !sameStringSet(current.settings.skippedDates, incoming.settings.skippedDates) ||
    current.settings.weekdayTime !== incoming.settings.weekdayTime ||
    current.settings.weekdayDurationMin !== incoming.settings.weekdayDurationMin ||
    current.settings.weekendTime !== incoming.settings.weekendTime ||
    current.settings.weekendDurationMin !== incoming.settings.weekendDurationMin ||
    JSON.stringify(current.settings.reviewIntervals ?? null) !==
      JSON.stringify(incoming.settings.reviewIntervals ?? null);

  const hasChanges =
    itemsAdded > 0 ||
    itemsUpdated > 0 ||
    itemsRemoved > 0 ||
    !sameNumberSet(current.completedTheoryWeeks, incoming.completedTheoryWeeks) ||
    !sameStringSet(current.completedFoundationIds, incoming.completedFoundationIds) ||
    !sameNumberSet(current.completedCsWeeks, incoming.completedCsWeeks) ||
    !sameStringSet(current.bookmarkedResourceIds, incoming.bookmarkedResourceIds) ||
    !sameActivityLog(curActivity, nextActivity) ||
    settingsChanged;

  return {
    itemsAdded,
    itemsUpdated,
    itemsUnchanged,
    itemsRemoved,
    masteredBefore,
    masteredAfter,
    notesChanged,
    theoryWeeksBefore: curTheorySet.size,
    theoryWeeksAfter: nextTheorySet.size,
    foundationsBefore: curFoundSet.size,
    foundationsAfter: nextFoundSet.size,
    activityDaysBefore,
    activityDaysAfter,
    startDateChanged,
    skippedDaysDelta,
    hasChanges,
  };
}
