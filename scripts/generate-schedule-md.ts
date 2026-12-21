import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exportToMarkdown } from '../src/lib/exporters';
import { generateSchedule } from '../src/lib/scheduler';
import { DSA_TRACK } from '../src/tracks/dsa';
import { SYSTEM_DESIGN_TRACK } from '../src/tracks/systemDesign';
import { DEVOPS_TRACK } from '../src/tracks/devops';
import type { TrackRuntime } from '../src/tracks/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function writeScheduleMarkdown(track: TrackRuntime, filename: string) {
  const outPath = path.resolve(__dirname, '..', filename);
  const settings = {
    startDate: track.defaultStartDate,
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
    track.totalDays,
    settings.lang,
    track,
  );
  const markdown = exportToMarkdown(schedule, {}, settings, track);
  writeFileSync(outPath, markdown, 'utf-8');
  console.log(
    `Generated ${outPath} (${schedule.days.length} days, ${schedule.startDate} -> ${schedule.endDate}, lang=${settings.lang})`,
  );
}

writeScheduleMarkdown(DSA_TRACK, 'SCHEDULE.md');
writeScheduleMarkdown(SYSTEM_DESIGN_TRACK, 'SCHEDULE_SYSTEM_DESIGN.md');
writeScheduleMarkdown(DEVOPS_TRACK, 'SCHEDULE_DEVOPS.md');
