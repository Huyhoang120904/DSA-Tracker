import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOTAL_COURSE_DAYS } from '../src/data/curriculum';
import { exportToMarkdown } from '../src/lib/exporters';
import { DEFAULT_START_DATE, generateSchedule } from '../src/lib/scheduler';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outPath = path.resolve(__dirname, '../SCHEDULE.md');

const settings = {
  startDate: DEFAULT_START_DATE,
  theme: 'dark' as const,
  lang: 'vi' as const,
  weekdayTime: '20:00',
  weekdayDurationMin: 60,
  weekendTime: '09:00',
  weekendDurationMin: 150,
  skippedDates: [] as string[],
};

const schedule = generateSchedule(
  settings.startDate,
  settings.skippedDates,
  TOTAL_COURSE_DAYS,
  settings.lang,
);
const markdown = exportToMarkdown(schedule, {}, settings);

writeFileSync(outPath, markdown, 'utf-8');
console.log(
  `Generated ${outPath} (${schedule.days.length} days, ${schedule.startDate} -> ${schedule.endDate}, lang=${settings.lang})`,
);
