import { ALL_WEEKS, TOTAL_COURSE_DAYS, getProblemsForDay } from '@/data/curriculum';
import { HolidayPreset, Language, ScheduleResult, ScheduledDay, SlotType } from '@/data/types';
import { addDays, getWeekdayName, isValidISODate } from './dateUtils';
import { localizeWeek } from './localize';

export const DEFAULT_START_DATE = '2026-12-21';

export const HOLIDAY_PRESETS: HolidayPreset[] = [
  {
    id: 'ny-2027',
    label: 'New Year 2027',
    description: 'Skip Fri, Jan 1, 2027 and shift remaining days forward +1d.',
    dates: ['2027-01-01'],
  },
  {
    id: 'tet-2027',
    label: 'Tet 2027 Break (5 days)',
    description: 'Skip Feb 5–9, 2027 so you can rest cleanly without losing your place.',
    dates: ['2027-02-05', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09'],
  },
];

export function getHolidayPresets(lang: Language = 'en'): HolidayPreset[] {
  if (lang === 'vi') {
    return [
      {
        id: 'ny-2027',
        label: 'Tết Dương Lịch 2027 (1/1)',
        description: 'Bỏ qua Thứ 6, 1/1/2027 và dời các buổi còn lại +1 ngày.',
        dates: ['2027-01-01'],
      },
      {
        id: 'tet-2027',
        label: 'Nghỉ Tết Nguyên Đán 2027 (5–9/2)',
        description: 'Bỏ qua 5–9/2/2027 để nghỉ Tết trọn vẹn không mất nhịp.',
        dates: ['2027-02-05', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09'],
      },
    ];
  }
  return HOLIDAY_PRESETS;
}

export function generateSchedule(
  startDate: string,
  skippedDates: string[] = [],
  totalDays: number = TOTAL_COURSE_DAYS,
  lang: Language = 'en',
): ScheduleResult {
  const safeStart = isValidISODate(startDate) ? startDate : DEFAULT_START_DATE;
  const skippedDateSet = new Set(skippedDates.filter(isValidISODate));
  const days: ScheduledDay[] = [];

  let cursor = safeStart;
  let safetyCounter = 0;

  for (let dayIndex = 0; dayIndex < totalDays; dayIndex++) {
    while (skippedDateSet.has(cursor) && safetyCounter < 1000) {
      cursor = addDays(cursor, 1);
      safetyCounter++;
    }

    const week = Math.floor(dayIndex / 7) + 1;
    const dayInWeek = dayIndex % 7;
    const slotType: SlotType = dayInWeek === 5 ? 'saturday' : dayInWeek === 6 ? 'sunday' : 'weekday';
    const rawMeta = ALL_WEEKS[week - 1];
    const weekMeta = rawMeta ? localizeWeek(rawMeta, lang) : undefined;

    days.push({
      dayIndex,
      week,
      dayInWeek,
      dateISO: cursor,
      weekdayName: getWeekdayName(cursor, lang),
      slotType,
      problems: getProblemsForDay(dayIndex),
      hasSaturdayReview: slotType === 'saturday',
      hasSundayCoreCs: slotType === 'sunday',
      coreCs: slotType === 'sunday' && weekMeta ? weekMeta.coreCs : undefined,
    });

    cursor = addDays(cursor, 1);
  }

  return {
    days,
    skippedDateSet,
    startDate: days[0]?.dateISO ?? safeStart,
    endDate: days[days.length - 1]?.dateISO ?? safeStart,
  };
}

export function findDayIndexForDate(schedule: ScheduleResult, targetISO: string): number {
  const exact = schedule.days.find((d) => d.dateISO === targetISO);
  if (exact) return exact.dayIndex;
  if (targetISO < schedule.startDate) return 0;
  if (targetISO > schedule.endDate) return schedule.days.length - 1;
  const next = schedule.days.find((d) => d.dateISO > targetISO);
  return next ? next.dayIndex : 0;
}

export function formatSlotTimeRange(startHHMM: string, durationMin: number): string {
  const [hStr, mStr] = startHHMM.split(':');
  const startTotal = Number(hStr || 0) * 60 + Number(mStr || 0);
  const endTotal = (startTotal + durationMin) % (24 * 60);
  const fmt = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${period}`;
  };
  return `${fmt(startTotal)} – ${fmt(endTotal)}`;
}
