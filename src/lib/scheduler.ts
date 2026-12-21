import { HolidayPreset, Language, ScheduleResult, ScheduledDay } from '@/data/types';
import { TrackRuntime } from '@/tracks/types';
import { addDays, getWeekdayName, isValidISODate } from './dateUtils';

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
  {
    id: 'reunification-2027',
    label: 'Reunification & Labour Day 2027',
    description: 'Skip Apr 30 – May 1, 2027 and shift remaining days forward +2d.',
    dates: ['2027-04-30', '2027-05-01'],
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
      {
        id: 'reunification-2027',
        label: 'Nghỉ 30/4 – 1/5/2027',
        description: 'Bỏ qua 30/4 – 1/5/2027 và dời các buổi còn lại +2 ngày.',
        dates: ['2027-04-30', '2027-05-01'],
      },
    ];
  }
  return HOLIDAY_PRESETS;
}

export function generateSchedule(
  startDate: string,
  skippedDates: string[] = [],
  totalDays?: number,
  lang: Language = 'en',
  track?: TrackRuntime,
): ScheduleResult {
  if (!track) {
    throw new Error('generateSchedule() requires an explicit TrackRuntime argument.');
  }
  const resolvedTotalDays = totalDays ?? track.totalDays;
  const safeStart = isValidISODate(startDate) ? startDate : track.defaultStartDate;
  const skippedDateSet = new Set(skippedDates.filter(isValidISODate));
  const days: ScheduledDay[] = [];

  let cursor = safeStart;
  let safetyCounter = 0;

  for (let dayIndex = 0; dayIndex < resolvedTotalDays; dayIndex++) {
    while (skippedDateSet.has(cursor) && safetyCounter < 1000) {
      cursor = addDays(cursor, 1);
      safetyCounter++;
    }

    const slot = track.getDaySlot(dayIndex);
    const rawMeta = track.weeks.find((w) => w.week === slot.week);
    const weekMeta = rawMeta ? track.localizeWeek(rawMeta, lang) : undefined;

    days.push({
      dayIndex,
      week: slot.week,
      dayInWeek: slot.dayInWeek,
      dateISO: cursor,
      weekdayName: getWeekdayName(cursor, lang),
      slotType: slot.slotType,
      problems: track.getItemsForDay(dayIndex),
      hasSaturdayReview: slot.hasSaturdayReview,
      hasSundayCoreCs: slot.hasSundayCoreCs,
      coreCs: slot.hasSundayCoreCs && weekMeta ? weekMeta.coreCs : undefined,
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
