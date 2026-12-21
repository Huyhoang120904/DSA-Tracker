import { describe, expect, it } from 'vitest';
import { CourseStoreState, TrackId } from '@/data/types';
import { applyRating } from '@/lib/spacedRepetition';
import {
  TRACK_STORAGE_KEYS,
  computeCrossTrackSummary,
  countWeeklyActivity,
  readWeeklyGoal,
} from '@/lib/crossTrackStats';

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

function makeMemoryStorage(entries: Record<string, string>) {
  return {
    getItem(key: string): string | null {
      return Object.prototype.hasOwnProperty.call(entries, key) ? entries[key] : null;
    },
  };
}

describe('countWeeklyActivity', () => {
  it('sums Monday-to-Sunday activity up through todayISO and ignores prior week or future dates', () => {
    const log = {
      '2026-12-20': 5, // previous Sunday (excluded)
      '2026-12-21': 2, // Monday (included)
      '2026-12-23': 3, // Wednesday = today (included)
      '2026-12-24': 4, // Thursday future (excluded)
      'bad-date': 9,
      '2026-12-22': 0,
    };
    expect(countWeeklyActivity(log, '2026-12-23')).toBe(5);
    // On Sunday 2026-12-27, whole Mon..Sun week (Dec 21..27) is counted
    expect(countWeeklyActivity(log, '2026-12-27')).toBe(9);
    expect(countWeeklyActivity(undefined, '2026-12-23')).toBe(0);
    expect(countWeeklyActivity(log, 'invalid')).toBe(0);
  });
});

describe('computeCrossTrackSummary', () => {
  it('handles single active track with no saved inactive tracks', () => {
    const active = makeState({
      progress: {
        'w1-a': applyRating(undefined, 'green', '2026-12-22'),
        'w1-b': applyRating(undefined, 'yellow', '2026-12-23'),
      },
      activityLog: { '2026-12-22': 1, '2026-12-23': 1 },
    });

    const summary = computeCrossTrackSummary({
      activeTrackId: 'dsa',
      activeState: active,
      activeTotalItems: 120,
      todayISO: '2026-12-23',
      storage: makeMemoryStorage({}),
    });

    expect(summary).toMatchObject({
      tracksWithData: 1,
      trackIds: ['dsa'],
      mastered: 1,
      attempted: 2,
      green: 1,
      yellow: 1,
      red: 0,
      totalKnownItems: 120,
      activeDaysMerged: 2,
      currentStreak: 2,
      bestStreak: 2,
      activeToday: true,
      weeklySolved: 2,
    });
    expect(summary.perTrack).toHaveLength(1);
  });

  it('merges DSA and System Design progress, legacy activity logs, and streaks across skip days', () => {
    const dsaState = makeState({
      progress: {
        'w1-two-sum': applyRating(undefined, 'green', '2026-12-21'),
        'w1-anagram': applyRating(undefined, 'red', '2026-12-23'),
      },
      activityLog: { '2026-12-21': 1, '2026-12-23': 2 },
      settings: { ...makeState().settings, skippedDates: ['2026-12-22'] },
    });

    // Legacy SD backup without activityLog -> derived from progress dates (Dec 20, Dec 23)
    const sdLegacy = makeState({
      progress: {
        'sd-w1-a': applyRating(undefined, 'green', '2026-12-20'),
        'sd-w1-b': applyRating(undefined, 'yellow', '2026-12-23'),
      },
      activityLog: undefined,
    });

    const storage = makeMemoryStorage({
      [TRACK_STORAGE_KEYS.sysdesign]: JSON.stringify(sdLegacy),
    });

    const preserved = computeCrossTrackSummary({
      activeTrackId: 'dsa',
      activeState: dsaState,
      activeTotalItems: 120,
      todayISO: '2026-12-23',
      storage,
      knownTotalsByTrack: { sysdesign: 105 },
      streakPolicy: 'preserve',
    });

    expect(preserved).toMatchObject({
      tracksWithData: 2,
      trackIds: ['dsa', 'sysdesign'],
      mastered: 2,
      attempted: 4,
      green: 2,
      yellow: 1,
      red: 1,
      totalKnownItems: 225,
      activeDaysMerged: 3, // Dec 20, Dec 21, Dec 23
      currentStreak: 3, // Dec 20 + Dec 21 + (Dec 22 skip bridge) + Dec 23
      bestStreak: 3,
      activeToday: true,
      weeklySolved: 4, // Mon Dec 21 (1) + Wed Dec 23 (2 + 1); Dec 20 Sun excluded
    });

    const strict = computeCrossTrackSummary({
      activeTrackId: 'dsa',
      activeState: dsaState,
      activeTotalItems: 120,
      todayISO: '2026-12-23',
      storage,
      streakPolicy: 'strict',
    });
    expect(strict.currentStreak).toBe(1);
    expect(strict.bestStreak).toBe(2); // Dec 20 + Dec 21
    expect(strict.totalKnownItems).toBe(122); // 120 active + 2 keys in inactive progress
  });

  it('merges DSA, System Design, and DevOps progress cleanly', () => {
    expect(TRACK_STORAGE_KEYS.devops).toBe('cadence_devops_v1');

    const dsaState = makeState({
      progress: {
        'w1-two-sum': applyRating(undefined, 'green', '2026-12-21'),
        'w1-anagram': applyRating(undefined, 'red', '2026-12-23'),
      },
      activityLog: { '2026-12-21': 1, '2026-12-23': 2 },
      settings: { ...makeState().settings, skippedDates: ['2026-12-22'] },
    });

    // Legacy SD backup without activityLog -> derived from progress dates (Dec 20, Dec 23)
    const sdLegacy = makeState({
      progress: {
        'sd-w1-a': applyRating(undefined, 'green', '2026-12-20'),
        'sd-w1-b': applyRating(undefined, 'yellow', '2026-12-23'),
      },
      activityLog: undefined,
    });

    const devopsState = makeState({
      progress: {
        'devops-w1-a': applyRating(undefined, 'green', '2026-12-23'),
      },
      activityLog: { '2026-12-23': 1 },
    });

    const storage = makeMemoryStorage({
      [TRACK_STORAGE_KEYS.sysdesign]: JSON.stringify(sdLegacy),
      [TRACK_STORAGE_KEYS.devops]: JSON.stringify(devopsState),
    });

    const preserved = computeCrossTrackSummary({
      activeTrackId: 'dsa',
      activeState: dsaState,
      activeTotalItems: 120,
      todayISO: '2026-12-23',
      storage,
      knownTotalsByTrack: { sysdesign: 105, devops: 105 },
      streakPolicy: 'preserve',
    });

    expect(preserved).toMatchObject({
      tracksWithData: 3,
      trackIds: ['dsa', 'sysdesign', 'devops'],
      mastered: 3,
      attempted: 5,
      green: 3,
      yellow: 1,
      red: 1,
      totalKnownItems: 330,
      activeDaysMerged: 3,
      currentStreak: 3,
      bestStreak: 3,
      activeToday: true,
      weeklySolved: 5,
    });
  });

  it('ignores corrupt JSON, empty inactive tracks, and supports future track storage keys', () => {
    const storage = makeMemoryStorage({
      [TRACK_STORAGE_KEYS.sysdesign]: '{not valid json',
      [TRACK_STORAGE_KEYS.devops]: JSON.stringify(makeState()),
      cadence_frontend_v1: JSON.stringify(
        makeState({
          progress: { 'fe-1': applyRating(undefined, 'green', '2026-12-23') },
          activityLog: { '2026-12-23': 1 },
        }),
      ),
    });

    const summary = computeCrossTrackSummary({
      activeTrackId: 'dsa',
      activeState: makeState(),
      activeTotalItems: 120,
      todayISO: '2026-12-23',
      trackIds: ['dsa', 'sysdesign', 'devops', 'frontend'] as unknown as readonly TrackId[],
      storage,
    });

    expect(summary.tracksWithData).toBe(1);
    expect(summary.trackIds).toEqual(['frontend']);
    expect(summary.mastered).toBe(1);
    expect(summary.currentStreak).toBe(1);
  });

  it('defaults weekly goal safely in SSR environment', () => {
    expect(readWeeklyGoal()).toBe(7);
    expect(readWeeklyGoal(99)).toBe(50);
    expect(readWeeklyGoal(0)).toBe(1);
  });
});
