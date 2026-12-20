import { describe, expect, it } from 'vitest';
import { ProblemProgress } from '@/data/types';
import { applyRating } from '@/lib/spacedRepetition';
import {
  computeStreaks,
  deriveActivityLogFromProgress,
  getActivityHeatLevel,
  getEndOfDayCountdown,
  getMonthCalendarGrid,
  recordActivity,
  sanitizeActivityLog,
} from '@/lib/streaks';

describe('computeStreaks', () => {
  it('handles empty inputs across array, Set, and Record shapes', () => {
    expect(computeStreaks([], '2026-12-20')).toEqual({
      currentStreak: 0,
      bestStreak: 0,
      activeToday: false,
      activeDatesCount: 0,
      preservedBySkipToday: false,
      policy: 'preserve',
    });
    expect(computeStreaks(new Set<string>(), '2026-12-20').currentStreak).toBe(0);
    expect(computeStreaks({}, '2026-12-20').bestStreak).toBe(0);
  });

  it('handles single active day today vs yesterday vs two days ago', () => {
    const today = '2026-12-20';
    expect(computeStreaks([today], today)).toMatchObject({
      currentStreak: 1,
      bestStreak: 1,
      activeToday: true,
      activeDatesCount: 1,
    });
    expect(computeStreaks(['2026-12-19'], today)).toMatchObject({
      currentStreak: 1,
      bestStreak: 1,
      activeToday: false,
      activeDatesCount: 1,
    });
    expect(computeStreaks(['2026-12-18'], today)).toMatchObject({
      currentStreak: 0,
      bestStreak: 1,
      activeToday: false,
      activeDatesCount: 1,
    });
  });

  it('computes multi-day streaks and keeps bestStreak across gaps', () => {
    const res = computeStreaks(
      [
        '2026-12-01',
        '2026-12-02',
        '2026-12-03',
        '2026-12-04',
        '2026-12-05',
        // gap on Dec 6
        '2026-12-07',
        '2026-12-08',
      ],
      '2026-12-09',
    );
    expect(res.currentStreak).toBe(2);
    expect(res.bestStreak).toBe(5);
    expect(res.activeToday).toBe(false);
    expect(res.activeDatesCount).toBe(7);
  });

  it('counts multiple completions on the same day once and ignores non-positive counts', () => {
    expect(
      computeStreaks(
        ['2026-12-18', '2026-12-19', '2026-12-19', '2026-12-20', '2026-12-20', '2026-12-20'],
        '2026-12-20',
      ),
    ).toMatchObject({
      currentStreak: 3,
      bestStreak: 3,
      activeDatesCount: 3,
    });

    expect(
      computeStreaks(
        {
          '2026-12-17': 0,
          '2026-12-18': -2,
          '2026-12-19': 4,
          '2026-12-20': 7,
        },
        '2026-12-20',
      ),
    ).toMatchObject({
      currentStreak: 2,
      bestStreak: 2,
      activeDatesCount: 2,
    });
  });

  it('ignores future dates and invalid ISO strings safely', () => {
    expect(
      computeStreaks(
        ['2026-12-19', '2026-12-20', '2026-12-21', '2027-01-01', 'invalid', '2026-02-30'],
        '2026-12-20',
      ),
    ).toMatchObject({
      currentStreak: 2,
      bestStreak: 2,
      activeToday: true,
      activeDatesCount: 2,
    });
    expect(computeStreaks(['2026-12-20'], 'not-a-date')).toMatchObject({
      currentStreak: 0,
      bestStreak: 0,
      activeDatesCount: 0,
    });
  });

  it('handles month, year, and leap-year boundaries without off-by-one errors', () => {
    // Leap year 2024: Feb 28 -> Feb 29 -> Mar 1
    expect(computeStreaks(['2024-02-28', '2024-02-29', '2024-03-01'], '2024-03-01')).toMatchObject({
      currentStreak: 3,
      bestStreak: 3,
    });
    // Non-leap year 2025: Feb 28 -> Mar 1
    expect(computeStreaks(['2025-02-28', '2025-03-01'], '2025-03-01')).toMatchObject({
      currentStreak: 2,
      bestStreak: 2,
    });
    // Year boundary
    expect(computeStreaks(['2026-12-30', '2026-12-31', '2027-01-01'], '2027-01-01')).toMatchObject({
      currentStreak: 3,
      bestStreak: 3,
    });
  });

  it('is safe across DST transition weekends (spring forward & fall back)', () => {
    // US spring forward (2026-03-08) and fall back (2026-11-01)
    expect(computeStreaks(['2026-03-07', '2026-03-08', '2026-03-09'], '2026-03-09')).toMatchObject({
      currentStreak: 3,
      bestStreak: 3,
    });
    expect(computeStreaks(['2026-10-31', '2026-11-01', '2026-11-02'], '2026-11-02')).toMatchObject({
      currentStreak: 3,
      bestStreak: 3,
    });
  });

  it('preserves streak across skipped schedule days without incrementing in preserve mode', () => {
    // Historical skip bridge + current skip bridge
    const active = ['2026-12-01', '2026-12-03', '2026-12-04', '2026-12-17', '2026-12-19'];
    const skipped = ['2026-12-02', '2026-12-18', '2026-12-20'];

    const preserved = computeStreaks(active, '2026-12-20', skipped, { policy: 'preserve' });
    expect(preserved.currentStreak).toBe(2); // Dec 17 + Dec 19 only (skips don't increment)
    expect(preserved.bestStreak).toBe(3); // Dec 1 + Dec 3 + Dec 4
    expect(preserved.preservedBySkipToday).toBe(true);
    expect(preserved.policy).toBe('preserve');

    // Consecutive skipped days between active day and today
    expect(
      computeStreaks(['2026-12-16', '2026-12-17'], '2026-12-20', ['2026-12-18', '2026-12-19']),
    ).toMatchObject({
      currentStreak: 2,
      bestStreak: 2,
      preservedBySkipToday: false,
    });

    // Active day that also happens to be listed in skippedDates still counts (+1)
    expect(
      computeStreaks(['2026-12-18', '2026-12-19', '2026-12-20'], '2026-12-20', ['2026-12-19']),
    ).toMatchObject({
      currentStreak: 3,
      bestStreak: 3,
    });
  });

  it('breaks streak on skipped schedule days when policy is strict', () => {
    const active = ['2026-12-01', '2026-12-03', '2026-12-04', '2026-12-17', '2026-12-19'];
    const skipped = ['2026-12-02', '2026-12-18', '2026-12-20'];

    const strict = computeStreaks(active, '2026-12-20', skipped, { policy: 'strict' });
    expect(strict.currentStreak).toBe(1); // Dec 19 only
    expect(strict.bestStreak).toBe(2); // Dec 3 + Dec 4
    expect(strict.preservedBySkipToday).toBe(false);
    expect(strict.policy).toBe('strict');
  });
});

describe('activity log helpers', () => {
  it('derives initial activity log from existing progress timestamps', () => {
    const progress: Record<string, ProblemProgress> = {
      a: {
        ...applyRating(undefined, 'green', '2026-12-10'),
        completedDate: '2026-12-10',
        lastReviewedDate: '2026-12-10', // same day -> counted once
      },
      b: {
        ...applyRating(undefined, 'yellow', '2026-12-10'),
        completedDate: '2026-12-10',
        lastReviewedDate: '2026-12-13', // two distinct days
      },
      c: {
        ...applyRating(undefined, 'none', '2026-12-14'),
        completedDate: null,
        lastReviewedDate: null,
      },
      d: {
        ...applyRating(undefined, 'red', '2026-12-13'),
        completedDate: 'bad-date',
        lastReviewedDate: '2026-12-13',
      },
    };
    const log = deriveActivityLogFromProgress(progress);
    expect(log).toEqual({
      '2026-12-10': 2,
      '2026-12-13': 2,
    });
    expect(deriveActivityLogFromProgress(undefined)).toEqual({});
  });

  it('records and sanitizes activity logs cleanly', () => {
    let log = recordActivity(undefined, '2026-12-20');
    log = recordActivity(log, '2026-12-20', 2);
    log = recordActivity(log, 'invalid-date', 5);
    expect(log).toEqual({ '2026-12-20': 3 });

    log = recordActivity(log, '2026-12-20', -3);
    expect(log).toEqual({});

    expect(sanitizeActivityLog(undefined)).toBeUndefined();
    expect(sanitizeActivityLog([])).toBeUndefined();
    expect(sanitizeActivityLog({})).toEqual({});
    expect(
      sanitizeActivityLog({
        '2026-12-20': 2.4,
        '2026-12-21': 0,
        '2026-12-22': -1,
        oops: 5,
      }),
    ).toEqual({ '2026-12-20': 2 });
  });

  it('maps activity counts to heat levels 0..3 matching legend (0, 1, 2-3, 4+)', () => {
    expect(getActivityHeatLevel(0)).toBe(0);
    expect(getActivityHeatLevel(-1)).toBe(0);
    expect(getActivityHeatLevel(1)).toBe(1);
    expect(getActivityHeatLevel(2)).toBe(2);
    expect(getActivityHeatLevel(3)).toBe(2);
    expect(getActivityHeatLevel(4)).toBe(3);
    expect(getActivityHeatLevel(12)).toBe(3);
  });
});

describe('getEndOfDayCountdown', () => {
  it('computes formatted HH:MM:SS remaining until local midnight', () => {
    const mid = new Date(2026, 11, 20, 14, 30, 15, 500);
    expect(getEndOfDayCountdown(mid)).toEqual({
      hours: 9,
      minutes: 29,
      seconds: 44,
      formatted: '09:29:44',
      totalSeconds: 9 * 3600 + 29 * 60 + 44,
    });

    const lastSec = new Date(2026, 11, 20, 23, 59, 59, 0);
    expect(getEndOfDayCountdown(lastSec)).toMatchObject({
      hours: 0,
      minutes: 0,
      seconds: 1,
      formatted: '00:00:01',
    });
  });
});

describe('getMonthCalendarGrid', () => {
  it('builds Monday-first and Sunday-first 42-cell grids across month and leap-year boundaries', () => {
    // Feb 2024 starts on Thursday (2024-02-01) and has 29 days
    const monGrid = getMonthCalendarGrid(2024, 1, 1, '2024-02-29');
    expect(monGrid).toHaveLength(42);
    expect(monGrid[0]).toMatchObject({
      dateISO: '2024-01-29',
      inCurrentMonth: false,
      weekday: 1,
      isToday: false,
    });
    expect(monGrid[3]).toMatchObject({
      dateISO: '2024-02-01',
      dayOfMonth: 1,
      inCurrentMonth: true,
      weekday: 4,
    });
    const febDays = monGrid.filter((c) => c.inCurrentMonth);
    expect(febDays).toHaveLength(29);
    expect(febDays[28]).toMatchObject({ dateISO: '2024-02-29', isToday: true });

    const sunGrid = getMonthCalendarGrid(2024, 1, 0);
    expect(sunGrid).toHaveLength(42);
    expect(sunGrid[0]).toMatchObject({
      dateISO: '2024-01-28',
      inCurrentMonth: false,
      weekday: 0,
      isToday: false,
    });
    expect(sunGrid.every((c) => !c.isToday)).toBe(true);

    // December -> January rollover
    const decGrid = getMonthCalendarGrid(2026, 11, 1, '2027-01-01');
    const janFirst = decGrid.find((c) => c.dateISO === '2027-01-01');
    expect(janFirst).toMatchObject({ inCurrentMonth: false, isToday: true });
  });
});
