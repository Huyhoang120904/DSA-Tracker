import { WEEKS } from './curriculumWeeks';
import { PROBLEMS_PART_1 } from './curriculumPart1';
import { PROBLEMS_PART_2 } from './curriculumPart2';
import { Problem, WeekMeta } from './types';

export const TOTAL_COURSE_DAYS = 84;
export const TOTAL_WEEKS = 12;

export const ALL_PROBLEMS: Problem[] = [...PROBLEMS_PART_1, ...PROBLEMS_PART_2];

export const ALL_WEEKS: WeekMeta[] = WEEKS;

export function getWeekMeta(week: number): WeekMeta {
  return ALL_WEEKS[week - 1] ?? ALL_WEEKS[0];
}

export function getProblemsForDay(dayIndex: number): Problem[] {
  return ALL_PROBLEMS.filter((p) => p.dayIndex === dayIndex);
}

export function getProblemsForWeek(week: number): Problem[] {
  return ALL_PROBLEMS.filter((p) => p.week === week);
}

export function getProblemById(id: string): Problem | undefined {
  return ALL_PROBLEMS.find((p) => p.id === id);
}

export { WEEKS };
