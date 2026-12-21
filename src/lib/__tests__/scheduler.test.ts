import { describe, expect, it } from 'vitest';
import { DEFAULT_REVIEW_INTERVALS, DEFAULT_STUDY_SESSION } from '@/content/schema';
import { DaySlotMeta } from '@/data/types';
import { DEFAULT_START_DATE, HOLIDAY_PRESETS, generateSchedule } from '@/lib/scheduler';
import { addDays } from '@/lib/dateUtils';
import { DSA_TRACK } from '@/tracks/dsa';
import { buildTrackRuntime } from '@/tracks/runtime';
import { TrackRuntime } from '@/tracks/types';

function makeCustomTrack(overrides: {
  daysPerWeek: number;
  weekDurations: number[];
  reviewDayOffsets?: number[];
  capsuleDayOffsets?: number[];
}): TrackRuntime {
  const { daysPerWeek, weekDurations, reviewDayOffsets, capsuleDayOffsets } = overrides;
  const daySlots: DaySlotMeta[] = [];
  let cursor = 0;
  weekDurations.forEach((duration, idx) => {
    const week = idx + 1;
    const reviewSet = new Set(reviewDayOffsets ?? (duration >= 2 ? [duration - 2] : []));
    const capsuleSet = new Set(capsuleDayOffsets ?? (duration >= 2 ? [duration - 1] : []));
    for (let dayInWeek = 0; dayInWeek < duration; dayInWeek++) {
      const hasSaturdayReview = reviewSet.has(dayInWeek);
      const hasSundayCoreCs = capsuleSet.has(dayInWeek);
      daySlots.push({
        dayIndex: cursor++,
        week,
        dayInWeek,
        slotType: hasSundayCoreCs
          ? ('sunday' as const)
          : hasSaturdayReview
            ? ('saturday' as const)
            : ('weekday' as const),
        hasSaturdayReview,
        hasSundayCoreCs,
      });
    }
  });

  const weeks = weekDurations.map((_, idx) => ({
    ...DSA_TRACK.weeks[idx],
    week: idx + 1,
  }));

  return buildTrackRuntime({
    ...DSA_TRACK,
    id: 'dsa',
    defaultStartDate: '2027-01-04',
    totalDays: daySlots.length,
    totalWeeks: weekDurations.length,
    items: [],
    weeks,
    schedule: {
      defaultStartDate: '2027-01-04',
      daysPerWeek,
      reviewDayOffsets,
      capsuleDayOffsets,
      defaultSession: { ...DEFAULT_STUDY_SESSION },
      timerPresets: { practice: 25, mock: 40 },
      reviewIntervals: {
        yellow: [...DEFAULT_REVIEW_INTERVALS.yellow],
        red: [...DEFAULT_REVIEW_INTERVALS.red],
        reviewDayOfWeek: DEFAULT_REVIEW_INTERVALS.reviewDayOfWeek,
      },
    },
    daySlots,
  });
}

describe('scheduler', () => {
  it('maps default 2026-12-21 start date to 105 consecutive days ending 2027-04-04', () => {
    const res = generateSchedule(DEFAULT_START_DATE, [], undefined, 'en', DSA_TRACK);
    expect(res.days).toHaveLength(105);
    expect(res.startDate).toBe('2026-12-21');
    expect(res.endDate).toBe('2027-04-04');
    expect(res.days[0].weekdayName).toBe('Mon');
    expect(res.days[104].weekdayName).toBe('Sun');
  });

  it('recalculates all dates cleanly when user changes start date', () => {
    const res = generateSchedule('2027-01-04', [], undefined, 'en', DSA_TRACK);
    expect(res.startDate).toBe('2027-01-04');
    expect(res.endDate).toBe(addDays('2027-01-04', 104));
  });

  it('shifts subsequent days forward by +1 when a single workday is skipped', () => {
    const res = generateSchedule('2026-12-21', ['2026-12-23'], undefined, 'en', DSA_TRACK);
    expect(res.days).toHaveLength(105);
    const assignedDates = res.days.map((d) => d.dateISO);
    expect(assignedDates).not.toContain('2026-12-23');
    expect(res.days[1].dateISO).toBe('2026-12-22');
    expect(res.days[2].dateISO).toBe('2026-12-24');
    expect(res.endDate).toBe('2027-04-05');
  });

  it('skips multi-day Tet holiday preset with zero duplicate dates and preserves all 105 days', () => {
    const tet = HOLIDAY_PRESETS.find((h) => h.id === 'tet-2027')!;
    const res = generateSchedule('2026-12-21', tet.dates, undefined, 'en', DSA_TRACK);
    expect(res.days).toHaveLength(105);
    const uniqueDates = new Set(res.days.map((d) => d.dateISO));
    expect(uniqueDates.size).toBe(105);
    for (const d of tet.dates) {
      expect(uniqueDates.has(d)).toBe(false);
    }
    expect(res.endDate).toBe('2027-04-09');
  });

  it('defaults totalDays to track.totalDays and respects custom daysPerWeek: 5', () => {
    const track = makeCustomTrack({
      daysPerWeek: 5,
      weekDurations: [5, 5],
      reviewDayOffsets: [3],
      capsuleDayOffsets: [4],
    });

    const res = generateSchedule(track.defaultStartDate, [], undefined, 'en', track);
    expect(res.days).toHaveLength(10);
    expect(res.endDate).toBe(addDays('2027-01-04', 9));

    expect(res.days[0]).toMatchObject({
      week: 1,
      dayInWeek: 0,
      slotType: 'weekday',
      hasSaturdayReview: false,
      hasSundayCoreCs: false,
    });
    expect(res.days[3]).toMatchObject({
      week: 1,
      dayInWeek: 3,
      slotType: 'saturday',
      hasSaturdayReview: true,
      hasSundayCoreCs: false,
    });
    expect(res.days[4]).toMatchObject({
      week: 1,
      dayInWeek: 4,
      slotType: 'sunday',
      hasSaturdayReview: false,
      hasSundayCoreCs: true,
    });
    expect(res.days[4].coreCs).toBeDefined();
    expect(res.days[5]).toMatchObject({ week: 2, dayInWeek: 0, slotType: 'weekday' });
    expect(res.days[9]).toMatchObject({ week: 2, dayInWeek: 4, slotType: 'sunday' });
  });

  it('supports per-week durationDays overrides via track daySlots', () => {
    const track = makeCustomTrack({
      daysPerWeek: 5,
      weekDurations: [5, 10],
    });

    const res = generateSchedule(track.defaultStartDate, [], undefined, 'en', track);
    expect(res.days).toHaveLength(15);
    expect(res.days.slice(0, 5).every((d) => d.week === 1)).toBe(true);
    expect(res.days.slice(5, 15).every((d) => d.week === 2)).toBe(true);
    expect(res.days[14].dayInWeek).toBe(9);
  });
});
