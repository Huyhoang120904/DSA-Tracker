import { describe, expect, it } from 'vitest';
import { DEFAULT_START_DATE, HOLIDAY_PRESETS, generateSchedule } from '@/lib/scheduler';
import { addDays } from '@/lib/dateUtils';

describe('scheduler', () => {
  it('maps default 2026-12-21 start date to 84 consecutive days ending 2027-03-14', () => {
    const res = generateSchedule(DEFAULT_START_DATE, []);
    expect(res.days).toHaveLength(84);
    expect(res.startDate).toBe('2026-12-21');
    expect(res.endDate).toBe('2027-03-14');
    expect(res.days[0].weekdayName).toBe('Mon');
    expect(res.days[83].weekdayName).toBe('Sun');
  });

  it('recalculates all dates cleanly when user changes start date', () => {
    const res = generateSchedule('2027-01-04', []);
    expect(res.startDate).toBe('2027-01-04');
    expect(res.endDate).toBe(addDays('2027-01-04', 83));
  });

  it('shifts subsequent days forward by +1 when a single workday is skipped', () => {
    const res = generateSchedule('2026-12-21', ['2026-12-23']);
    expect(res.days).toHaveLength(84);
    const assignedDates = res.days.map((d) => d.dateISO);
    expect(assignedDates).not.toContain('2026-12-23');
    expect(res.days[1].dateISO).toBe('2026-12-22');
    expect(res.days[2].dateISO).toBe('2026-12-24');
    expect(res.endDate).toBe('2027-03-15');
  });

  it('skips multi-day Tet holiday preset with zero duplicate dates and preserves all 84 days', () => {
    const tet = HOLIDAY_PRESETS.find((h) => h.id === 'tet-2027')!;
    const res = generateSchedule('2026-12-21', tet.dates);
    expect(res.days).toHaveLength(84);
    const uniqueDates = new Set(res.days.map((d) => d.dateISO));
    expect(uniqueDates.size).toBe(84);
    for (const d of tet.dates) {
      expect(uniqueDates.has(d)).toBe(false);
    }
    expect(res.endDate).toBe('2027-03-19');
  });
});
