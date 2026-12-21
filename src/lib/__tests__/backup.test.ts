import { describe, expect, it } from 'vitest';
import { CourseStoreState } from '@/data/types';
import { applyRating, createEmptyProgress } from '@/lib/spacedRepetition';
import { computeImportDiff, getBackupReminderStatus, parseBackupJson } from '@/lib/backup';

function makeState(overrides?: Partial<CourseStoreState>): CourseStoreState {
  return {
    version: 1,
    settings: {
      startDate: '2026-12-21',
      theme: 'dark',
      lang: 'vi',
      weekdayTime: '20:00',
      weekdayDurationMin: 60,
      weekendTime: '09:00',
      weekendDurationMin: 150,
      skippedDates: [],
    },
    progress: {},
    activityLog: {},
    bookmarkedResourceIds: [],
    completedCsWeeks: [],
    completedTheoryWeeks: [],
    completedFoundationIds: [],
    ...overrides,
  };
}

describe('getBackupReminderStatus', () => {
  it('never reminds when user has no activity or todayISO is invalid', () => {
    expect(
      getBackupReminderStatus({
        lastExportISO: null,
        dismissedISO: null,
        todayISO: '2026-12-20',
        hasActivity: false,
      }),
    ).toEqual({
      shouldRemind: false,
      daysSinceExport: null,
      neverExported: true,
    });

    expect(
      getBackupReminderStatus({
        lastExportISO: null,
        dismissedISO: null,
        todayISO: 'invalid',
        hasActivity: true,
      }).shouldRemind,
    ).toBe(false);
  });

  it('reminds when never exported or threshold elapsed, and respects 7-day snooze', () => {
    expect(
      getBackupReminderStatus({
        lastExportISO: null,
        dismissedISO: null,
        todayISO: '2026-12-20',
        hasActivity: true,
      }),
    ).toEqual({
      shouldRemind: true,
      daysSinceExport: null,
      neverExported: true,
    });

    expect(
      getBackupReminderStatus({
        lastExportISO: '2026-12-10',
        dismissedISO: null,
        todayISO: '2026-12-20',
        hasActivity: true,
      }),
    ).toEqual({
      shouldRemind: false,
      daysSinceExport: 10,
      neverExported: false,
    });

    expect(
      getBackupReminderStatus({
        lastExportISO: '2026-12-06',
        dismissedISO: null,
        todayISO: '2026-12-20',
        hasActivity: true,
      }),
    ).toEqual({
      shouldRemind: true,
      daysSinceExport: 14,
      neverExported: false,
    });

    // Snoozed within 7 days of dismiss
    expect(
      getBackupReminderStatus({
        lastExportISO: '2026-12-01',
        dismissedISO: '2026-12-14',
        todayISO: '2026-12-20',
        hasActivity: true,
      }),
    ).toMatchObject({ shouldRemind: false, daysSinceExport: 19, neverExported: false });

    // Snooze expired at day 7
    expect(
      getBackupReminderStatus({
        lastExportISO: '2026-12-01',
        dismissedISO: '2026-12-13',
        todayISO: '2026-12-20',
        hasActivity: true,
      }),
    ).toMatchObject({ shouldRemind: true, daysSinceExport: 19 });
  });
});

describe('parseBackupJson', () => {
  it('parses valid objects and rejects malformed or non-object JSON without throwing', () => {
    expect(parseBackupJson('{"version":1}')).toEqual({ ok: true, data: { version: 1 } });
    expect(parseBackupJson('{bad json').ok).toBe(false);
    expect(parseBackupJson('[1,2,3]').ok).toBe(false);
    expect(parseBackupJson('null').ok).toBe(false);
    expect(parseBackupJson('"str"').ok).toBe(false);
  });
});

describe('computeImportDiff', () => {
  it('reports no changes for identical states', () => {
    const p1 = { ...applyRating(undefined, 'green', '2026-12-20'), notes: 'clean' };
    const state = makeState({
      progress: { 'w1-a': p1 },
      activityLog: { '2026-12-20': 1 },
      completedTheoryWeeks: [1],
      completedFoundationIds: ['f1'],
    });
    expect(computeImportDiff(state, structuredClone(state))).toEqual({
      itemsAdded: 0,
      itemsUpdated: 0,
      itemsUnchanged: 1,
      itemsRemoved: 0,
      masteredBefore: 1,
      masteredAfter: 1,
      notesChanged: 0,
      theoryWeeksBefore: 1,
      theoryWeeksAfter: 1,
      foundationsBefore: 1,
      foundationsAfter: 1,
      activityDaysBefore: 1,
      activityDaysAfter: 1,
      startDateChanged: false,
      skippedDaysDelta: 0,
      hasChanges: false,
    });
  });

  it('computes accurate deltas for added, updated, removed items, notes, legacy activity, and settings', () => {
    const current = makeState({
      progress: {
        keep: { ...applyRating(undefined, 'green', '2026-12-10') },
        modify: { ...applyRating(undefined, 'yellow', '2026-12-11'), notes: 'old note' },
        remove: { ...createEmptyProgress(), patternTrigger: 'old trigger' },
      },
      activityLog: { '2026-12-10': 1, '2026-12-11': 1 },
      completedTheoryWeeks: [1],
      completedFoundationIds: ['f1'],
      settings: {
        ...makeState().settings,
        skippedDates: ['2026-12-25'],
      },
    });

    const incoming = makeState({
      progress: {
        keep: { ...applyRating(undefined, 'green', '2026-12-10') },
        modify: { ...applyRating(undefined, 'green', '2026-12-12'), notes: 'new note' },
        added: { ...applyRating(undefined, 'green', '2026-12-13'), patternTrigger: 'window' },
      },
      // Legacy backup missing activityLog -> derived from progress timestamps (Dec 10, 12, 13)
      activityLog: undefined,
      completedTheoryWeeks: [1, 2, 3],
      completedFoundationIds: ['f1', 'f2'],
      settings: {
        ...makeState().settings,
        startDate: '2027-01-04',
        skippedDates: ['2026-12-25', '2027-01-01', '2027-01-02'],
      },
    });

    expect(computeImportDiff(current, incoming)).toEqual({
      itemsAdded: 1,
      itemsUpdated: 1,
      itemsUnchanged: 1,
      itemsRemoved: 1,
      masteredBefore: 1,
      masteredAfter: 3,
      notesChanged: 3,
      theoryWeeksBefore: 1,
      theoryWeeksAfter: 3,
      foundationsBefore: 1,
      foundationsAfter: 2,
      activityDaysBefore: 2,
      activityDaysAfter: 3,
      startDateChanged: true,
      skippedDaysDelta: 2,
      hasChanges: true,
    });
  });

  it('flags hasChanges when only schedule skippedDates differ with same count', () => {
    const a = makeState({ settings: { ...makeState().settings, skippedDates: ['2026-12-25'] } });
    const b = makeState({ settings: { ...makeState().settings, skippedDates: ['2026-12-26'] } });
    const diff = computeImportDiff(a, b);
    expect(diff.skippedDaysDelta).toBe(0);
    expect(diff.hasChanges).toBe(true);
  });
});
