import {
  CourseSettings,
  CourseStoreState,
  Language,
  ProblemProgress,
  ScheduleResult,
  TrackId,
} from '@/data/types';
import { TrackRuntime } from '@/tracks/types';
import { formatFullDate, isValidISODate } from './dateUtils';
import { formatSlotTimeRange } from './scheduler';
import { isDesignProblem, isLabExercise } from './studyItem';

function ratingLabel(rating: ProblemProgress['rating'] | undefined, lang: Language): string {
  if (lang === 'vi') {
    if (rating === 'green') return 'Xanh (Thành thạo)';
    if (rating === 'yellow') return 'Vàng (Ôn +3 ngày)';
    if (rating === 'red') return 'Đỏ (Làm lại +3/+7 ngày)';
    return 'Chưa làm';
  }
  if (rating === 'green') return 'Green (Mastered)';
  if (rating === 'yellow') return 'Yellow (Review +3d)';
  if (rating === 'red') return 'Red (Redo +3d/+7d)';
  return 'Not Started';
}

function escapeCSV(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeICS(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toICSDateTime(dateISO: string, timeHHMM: string): string {
  const [y, m, d] = dateISO.split('-');
  const [hh, mm] = timeHHMM.split(':');
  return `${y}${m}${d}T${(hh || '20').padStart(2, '0')}${(mm || '00').padStart(2, '0')}00`;
}

function addMinutesToDateTime(dateISO: string, timeHHMM: string, addMin: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const [hh, mm] = timeHHMM.split(':').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, hh, mm + addMin));
  const yy = dt.getUTCFullYear();
  const mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const da = String(dt.getUTCDate()).padStart(2, '0');
  const hr = String(dt.getUTCHours()).padStart(2, '0');
  const mi = String(dt.getUTCMinutes()).padStart(2, '0');
  return `${yy}${mo}${da}T${hr}${mi}00`;
}

export function exportToMarkdown(
  schedule: ScheduleResult,
  progressMap: Record<string, ProblemProgress>,
  settings: CourseSettings,
  track: TrackRuntime,
): string {
  const lang: Language = settings.lang ?? 'vi';
  const isVi = lang === 'vi';
  const isSd = track.id === 'sysdesign';
  const isDevOps = track.id === 'devops';
  const lines: string[] = [];
  const weekdayRange = formatSlotTimeRange(settings.weekdayTime, settings.weekdayDurationMin);
  const weekendRange = formatSlotTimeRange(settings.weekendTime, settings.weekendDurationMin);

  const totalProblems = schedule.days.reduce((acc, d) => acc + d.problems.length, 0);
  const doneProblems = schedule.days.reduce(
    (acc, d) =>
      acc +
      d.problems.filter((p) => progressMap[p.id]?.rating && progressMap[p.id].rating !== 'none').length,
    0,
  );

  lines.push(
    isDevOps
      ? isVi
        ? `# Cadence DevOps — Lộ trình ${track.totalWeeks} Tuần Thực chiến`
        : `# Cadence DevOps — ${track.totalWeeks}-Week DevOps & SRE Roadmap`
      : isSd
        ? isVi
          ? `# Cadence System Design — Lộ trình ${track.totalWeeks} Tuần Phỏng vấn`
          : `# Cadence System Design — ${track.totalWeeks}-Week System Design Schedule`
        : isVi
          ? `# Cadence DSA — Lộ trình ${track.totalWeeks} Tuần Phỏng vấn Python`
          : `# Cadence DSA — ${track.totalWeeks}-Week Python Interview Schedule`,
  );
  lines.push('');
  lines.push(
    isVi
      ? `- **Khoảng ngày:** ${formatFullDate(schedule.startDate, lang)} → ${formatFullDate(schedule.endDate, lang)}`
      : `- **Date Range:** ${formatFullDate(schedule.startDate, lang)} → ${formatFullDate(schedule.endDate, lang)}`,
  );
  lines.push(
    isVi
      ? `- **Khung giờ T2–T6 (phù hợp làm 9–6):** ${weekdayRange} (${settings.weekdayDurationMin} phút)`
      : `- **Weekday Slot (9–6 Friendly):** ${weekdayRange} (${settings.weekdayDurationMin} min)`,
  );
  lines.push(
    isVi
      ? `- **Khung giờ Cuối tuần:** ${weekendRange} (${settings.weekendDurationMin} phút)`
      : `- **Weekend Slot:** ${weekendRange} (${settings.weekendDurationMin} min)`,
  );
  lines.push(
    isVi
      ? `- **Tiến độ:** ${doneProblems} / ${totalProblems} bài đã làm`
      : `- **Progress:** ${doneProblems} / ${totalProblems} problems attempted`,
  );
  if (settings.skippedDates.length > 0) {
    lines.push(
      isVi
        ? `- **Ngày nghỉ / Nghỉ lễ:** ${settings.skippedDates.join(', ')}`
        : `- **Skipped / Holiday Dates:** ${settings.skippedDates.join(', ')}`,
    );
  }
  lines.push('');
  lines.push(
    isVi
      ? `> **Quy tắc chống quên:** Hẹn giờ ${track.timerPresets.practice} phút tự nghĩ → **Xanh** (Thành thạo), **Vàng** (làm lại +3 ngày), **Đỏ** (làm lại +3 & +7 ngày). Luôn ghi 1 dòng dấu hiệu Pattern cho mọi bài Vàng/Đỏ.`
      : `> **Anti-Forgetting Rule:** ${track.timerPresets.practice}-minute struggle timer → **Green** (Mastered), **Yellow** (re-solve +3d), **Red** (re-solve +3d & +7d). Write a 1-line Pattern Trigger for every Yellow/Red problem.`,
  );
  lines.push('');

  for (const rawWeek of track.weeks) {
    const weekMeta = track.localizeWeek(rawWeek, lang);
    const weekDays = schedule.days.filter((d) => d.week === weekMeta.week);
    if (weekDays.length === 0) continue;
    const firstDate = weekDays[0].dateISO;
    const lastDate = weekDays[weekDays.length - 1].dateISO;

    lines.push(
      isVi
        ? `## Tuần ${weekMeta.week}: ${weekMeta.title} (${firstDate} → ${lastDate})`
        : `## Week ${weekMeta.week}: ${weekMeta.title} (${firstDate} → ${lastDate})`,
    );
    lines.push('');
    lines.push(`_${weekMeta.subtitle}_`);
    lines.push('');
    if (isDevOps) {
      lines.push(
        isVi
          ? '| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |'
          : '| Done | Date | Day | Slot | Lab Item | Type | Diff | Timebox | Pattern | Rating | Pattern Trigger |',
      );
      lines.push('| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
    } else if (isSd) {
      lines.push(
        isVi
          ? '| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |'
          : '| Done | Date | Day | Slot | Design Item | Type | Diff | Timebox | Pattern | Rating | Pattern Trigger |',
      );
      lines.push('| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
    } else {
      lines.push(
        isVi
          ? '| Xong | Ngày | Thứ | Buổi | Bài toán | Độ khó | Pattern | Time / Space | Đánh giá | Dấu hiệu Pattern |'
          : '| Done | Date | Day | Slot | Problem | Diff | Pattern | Time / Space | Rating | Pattern Trigger |',
      );
      lines.push('| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
    }

    for (const day of weekDays) {
      const slotLabel = isDevOps
        ? isVi
          ? day.slotType === 'weekday'
            ? 'Tối (T2–T6)'
            : day.slotType === 'saturday'
              ? 'T7 (Ôn + Drill)'
              : 'CN (Lab + Postmortem)'
          : day.slotType === 'weekday'
            ? 'Evening'
            : day.slotType === 'saturday'
              ? 'Sat (Review + Drill)'
              : 'Sun (Lab + Postmortem)'
        : isSd
          ? isVi
            ? day.slotType === 'weekday'
              ? 'Tối (T2–T6)'
              : day.slotType === 'saturday'
                ? 'T7 (Ôn + Luyện)'
                : 'CN (Thiết kế + Case Study)'
            : day.slotType === 'weekday'
              ? 'Evening'
              : day.slotType === 'saturday'
                ? 'Sat (Review + Drill)'
                : 'Sun (Design + Case Study)'
          : isVi
            ? day.slotType === 'weekday'
              ? 'Tối (T2–T6)'
              : day.slotType === 'saturday'
                ? 'T7 (Ôn + Mới)'
                : 'CN (Mới + CS)'
            : day.slotType === 'weekday'
              ? 'Evening'
              : day.slotType === 'saturday'
                ? 'Sat (Review + New)'
                : 'Sun (New + Core CS)';

      for (const p of day.problems) {
        const prog = progressMap[p.id];
        const checked = prog && prog.rating !== 'none' ? 'x' : ' ';
        const trigger = (prog?.patternTrigger ?? '').replace(/\|/g, '\\|');
        if (isDesignProblem(p) || isLabExercise(p)) {
          lines.push(
            `| [${checked}] | ${day.dateISO} | ${day.weekdayName} | ${slotLabel} | [${p.title}](${p.referenceUrl}) | ${p.exerciseType} | ${p.difficulty} | ${p.timeboxMinutes}m | ${p.pattern} | ${ratingLabel(prog?.rating, lang)} | ${trigger} |`,
          );
        } else {
          lines.push(
            `| [${checked}] | ${day.dateISO} | ${day.weekdayName} | ${slotLabel} | [${p.title} (#${p.leetcodeNum})](${p.leetcodeUrl}) | ${p.difficulty} | ${p.pattern} | \`${p.timeComplexity}\` / \`${p.spaceComplexity}\` | ${ratingLabel(prog?.rating, lang)} | ${trigger} |`,
          );
        }
      }
    }

    if (weekDays.some((d) => d.coreCs)) {
      lines.push('');
      lines.push(
        isSd || isDevOps
          ? isVi
            ? `**Chủ nhật ${track.capsuleLabel.vi} (${weekMeta.coreCs.category}):** ${weekMeta.coreCs.title} (~${weekMeta.coreCs.durationMinutes} phút)`
            : `**Sunday ${track.capsuleLabel.en} (${weekMeta.coreCs.category}):** ${weekMeta.coreCs.title} (~${weekMeta.coreCs.durationMinutes} min)`
          : isVi
            ? `**Chủ nhật Core CS (${weekMeta.coreCs.category}):** ${weekMeta.coreCs.title} (~${weekMeta.coreCs.durationMinutes} phút)`
            : `**Sunday Core CS Capsule (${weekMeta.coreCs.category}):** ${weekMeta.coreCs.title} (~${weekMeta.coreCs.durationMinutes} min)`,
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function exportToICS(
  schedule: ScheduleResult,
  settings: CourseSettings,
  track: TrackRuntime,
): string {
  const lang: Language = settings.lang ?? 'vi';
  const isVi = lang === 'vi';
  const isSd = track.id === 'sysdesign';
  const isDevOps = track.id === 'devops';
  const uidPrefix = isDevOps
    ? 'cadence-devops-'
    : isSd
      ? 'cadence-sysdesign-'
      : 'cadence-dsa-';
  const capsuleTag = isSd || isDevOps ? track.capsuleLabel.en : 'Core CS';
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    isDevOps
      ? `PRODID:-//Cadence DevOps//${track.totalWeeks}-Week DevOps & SRE Plan//EN`
      : isSd
        ? `PRODID:-//Cadence System Design//${track.totalWeeks}-Week System Design Plan//EN`
        : `PRODID:-//Cadence DSA//${track.totalWeeks}-Week Python Plan//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    isDevOps
      ? isVi
        ? `X-WR-CALNAME:Cadence DevOps — Lộ trình ${track.totalWeeks} Tuần`
        : `X-WR-CALNAME:Cadence DevOps — ${track.totalWeeks}-Week Plan`
      : isSd
        ? isVi
          ? `X-WR-CALNAME:Cadence System Design — Lộ trình ${track.totalWeeks} Tuần`
          : `X-WR-CALNAME:Cadence System Design — ${track.totalWeeks}-Week Plan`
        : isVi
          ? `X-WR-CALNAME:Cadence DSA — Lộ trình ${track.totalWeeks} Tuần`
          : `X-WR-CALNAME:Cadence DSA — ${track.totalWeeks}-Week Plan`,
  ];

  const dtstamp = '20261220T000000Z';

  for (const day of schedule.days) {
    const isWeekday = day.slotType === 'weekday';
    const startTime = isWeekday ? settings.weekdayTime : settings.weekendTime;
    const durationMin = isWeekday ? settings.weekdayDurationMin : settings.weekendDurationMin;
    const dtStart = toICSDateTime(day.dateISO, startTime);
    const dtEnd = addMinutesToDateTime(day.dateISO, startTime, durationMin);

    const problemNames = day.problems
      .map((p) =>
        isDesignProblem(p) || isLabExercise(p)
          ? `${p.title} (${p.exerciseType}, ${p.timeboxMinutes}m)`
          : `${p.title} (#${p.leetcodeNum})`,
      )
      .join(', ');
    const summaryPrefix = isVi
      ? day.slotType === 'saturday'
        ? `[Cadence T${day.week} T7] Ôn tập + `
        : day.slotType === 'sunday'
          ? `[Cadence T${day.week} CN] ${capsuleTag} + `
          : `[Cadence T${day.week}] `
      : day.slotType === 'saturday'
        ? `[Cadence W${day.week} Sat] Review + `
        : day.slotType === 'sunday'
          ? `[Cadence W${day.week} Sun] ${capsuleTag} + `
          : `[Cadence W${day.week}] `;

    const descParts: string[] = [];
    for (const p of day.problems) {
      if (isDesignProblem(p) || isLabExercise(p)) {
        descParts.push(
          `- ${p.title} (${p.exerciseType}, ${p.difficulty}, ${p.timeboxMinutes}m) — ${p.pattern}: ${p.referenceUrl}`,
        );
      } else {
        descParts.push(`- ${p.title} (#${p.leetcodeNum}, ${p.difficulty}) — ${p.pattern}: ${p.leetcodeUrl}`);
      }
    }
    if (day.hasSaturdayReview) {
      descParts.push(
        isVi
          ? '- 60 phút đầu: Dọn sạch hàng đợi ôn tập Vàng/Đỏ.'
          : '- First 60 min: Clear Yellow/Red spaced-repetition queue.',
      );
    }
    if (day.coreCs) {
      descParts.push(
        isVi
          ? `- ${capsuleTag} (${day.coreCs.category}): ${day.coreCs.title} (${day.coreCs.durationMinutes} phút)`
          : `- ${capsuleTag} (${day.coreCs.category}): ${day.coreCs.title} (${day.coreCs.durationMinutes} min)`,
      );
    }

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uidPrefix}day-${day.dayIndex}-${day.dateISO}@cadence.local`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART:${dtStart}`);
    lines.push(`DTEND:${dtEnd}`);
    lines.push(`SUMMARY:${escapeICS(summaryPrefix + problemNames)}`);
    lines.push(`DESCRIPTION:${escapeICS(descParts.join('\n'))}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function exportToCSV(
  schedule: ScheduleResult,
  progressMap: Record<string, ProblemProgress>,
  lang: Language = 'vi',
  track?: TrackRuntime,
): string {
  if (!track) {
    throw new Error('exportToCSV() requires an explicit TrackRuntime argument.');
  }
  const isVi = lang === 'vi';
  const isSd = track.id === 'sysdesign';
  const isDevOps = track.id === 'devops';
  const headers = isDevOps
    ? isVi
      ? [
          'Ngày',
          'Tuần',
          'Thứ',
          'Buổi',
          'Lab / Bài tập',
          'Loại',
          'Thời lượng (phút)',
          'Độ khó',
          'Chủ đề',
          'Pattern',
          'Đánh giá',
          'Ngày ôn tiếp theo',
          'Dấu hiệu Pattern',
          'Tài liệu tham khảo',
        ]
      : [
          'Date',
          'Week',
          'Day',
          'Slot',
          'Lab Item',
          'Type',
          'Timebox (min)',
          'Difficulty',
          'Topic',
          'Pattern',
          'Rating',
          'Next Review Date',
          'Pattern Trigger',
          'Reference URL',
        ]
    : isSd
      ? isVi
        ? [
            'Ngày',
            'Tuần',
            'Thứ',
            'Buổi',
            'Bài thiết kế',
            'Loại',
            'Thời lượng (phút)',
            'Độ khó',
            'Chủ đề',
            'Pattern',
            'Đánh giá',
            'Ngày ôn tiếp theo',
            'Dấu hiệu Pattern',
            'Tài liệu tham khảo',
          ]
        : [
            'Date',
            'Week',
            'Day',
            'Slot',
            'Design Item',
            'Type',
            'Timebox (min)',
            'Difficulty',
            'Topic',
            'Pattern',
            'Rating',
            'Next Review Date',
            'Pattern Trigger',
            'Reference URL',
          ]
      : isVi
        ? [
            'Ngày',
            'Tuần',
            'Thứ',
            'Buổi',
            'LeetCode #',
            'Bài toán',
            'Độ khó',
            'Chủ đề',
            'Pattern',
            'Time Complexity',
            'Space Complexity',
            'Đánh giá',
            'Ngày ôn tiếp theo',
            'Dấu hiệu Pattern',
            'LeetCode URL',
          ]
        : [
            'Date',
            'Week',
            'Day',
            'Slot',
            'LeetCode #',
            'Problem',
            'Difficulty',
            'Topic',
            'Pattern',
            'Time Complexity',
            'Space Complexity',
            'Rating',
            'Next Review Date',
            'Pattern Trigger',
            'LeetCode URL',
          ];

  const rows: string[] = [headers.map(escapeCSV).join(',')];

  for (const day of schedule.days) {
    for (const p of day.problems) {
      const prog = progressMap[p.id];
      if (isDesignProblem(p) || isLabExercise(p)) {
        rows.push(
          [
            day.dateISO,
            isVi ? `Tuần ${day.week}` : `Week ${day.week}`,
            day.weekdayName,
            day.slotType,
            p.title,
            p.exerciseType,
            p.timeboxMinutes,
            p.difficulty,
            p.topic,
            p.pattern,
            ratingLabel(prog?.rating, lang),
            prog?.nextReviewDate ?? '',
            prog?.patternTrigger ?? '',
            p.referenceUrl,
          ]
            .map(escapeCSV)
            .join(','),
        );
      } else {
        rows.push(
          [
            day.dateISO,
            isVi ? `Tuần ${day.week}` : `Week ${day.week}`,
            day.weekdayName,
            day.slotType,
            p.leetcodeNum,
            p.title,
            p.difficulty,
            p.topic,
            p.pattern,
            p.timeComplexity,
            p.spaceComplexity,
            ratingLabel(prog?.rating, lang),
            prog?.nextReviewDate ?? '',
            prog?.patternTrigger ?? '',
            p.leetcodeUrl,
          ]
            .map(escapeCSV)
            .join(','),
        );
      }
    }
  }

  return rows.join('\n');
}

export function exportToJSON(state: CourseStoreState, trackId?: TrackId): string {
  const payload: CourseStoreState = {
    ...state,
    track: trackId ?? state.track ?? 'dsa',
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedJSON(
  raw: string,
  expectedTrack: TrackId = 'dsa',
  lang: Language = 'vi',
): { ok: true; state: CourseStoreState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<CourseStoreState>;
    if (!parsed || typeof parsed !== 'object') {
      return {
        ok: false,
        error:
          lang === 'vi'
            ? 'File sao lưu phải là một đối tượng JSON.'
            : 'Backup file must be a JSON object.',
      };
    }

    if (
      parsed.track !== undefined &&
      parsed.track !== 'dsa' &&
      parsed.track !== 'sysdesign' &&
      parsed.track !== 'devops'
    ) {
      return {
        ok: false,
        error:
          lang === 'vi'
            ? `Lộ trình không hợp lệ trong file sao lưu: "${String(parsed.track)}". (Invalid track)`
            : `Invalid track in backup file: "${String(parsed.track)}".`,
      };
    }

    // Legacy backups without a `track` field belong to DSA.
    const fileTrack: TrackId = parsed.track ?? 'dsa';
    if (fileTrack !== expectedTrack) {
      return {
        ok: false,
        error:
          lang === 'vi'
            ? `Sai lộ trình: file sao lưu thuộc "${fileTrack}" nhưng bạn đang ở "${expectedTrack}". (Track mismatch: expected "${expectedTrack}", got "${fileTrack}")`
            : `Track mismatch: backup belongs to "${fileTrack}", expected "${expectedTrack}".`,
      };
    }

    if (!parsed.settings || typeof parsed.settings !== 'object') {
      return {
        ok: false,
        error:
          lang === 'vi'
            ? 'Thiếu trường "settings" trong file sao lưu.'
            : 'Missing "settings" field in backup file.',
      };
    }
    if (!isValidISODate(parsed.settings.startDate ?? '')) {
      return {
        ok: false,
        error:
          lang === 'vi'
            ? 'settings.startDate không hợp lệ (cần định dạng YYYY-MM-DD).'
            : 'Invalid settings.startDate (expected YYYY-MM-DD).',
      };
    }
    if (!parsed.progress || typeof parsed.progress !== 'object') {
      return {
        ok: false,
        error:
          lang === 'vi'
            ? 'Thiếu trường "progress" trong file sao lưu.'
            : 'Missing "progress" field in backup file.',
      };
    }

    const cleanState: CourseStoreState = {
      version: 1,
      track: expectedTrack,
      settings: {
        startDate: parsed.settings.startDate,
        theme: parsed.settings.theme === 'light' ? 'light' : 'dark',
        lang: parsed.settings.lang === 'en' ? 'en' : 'vi',
        weekdayTime: typeof parsed.settings.weekdayTime === 'string' ? parsed.settings.weekdayTime : '20:00',
        weekdayDurationMin:
          typeof parsed.settings.weekdayDurationMin === 'number' && parsed.settings.weekdayDurationMin >= 15
            ? parsed.settings.weekdayDurationMin
            : 60,
        weekendTime: typeof parsed.settings.weekendTime === 'string' ? parsed.settings.weekendTime : '09:00',
        weekendDurationMin:
          typeof parsed.settings.weekendDurationMin === 'number' && parsed.settings.weekendDurationMin >= 30
            ? parsed.settings.weekendDurationMin
            : 150,
        skippedDates: Array.isArray(parsed.settings.skippedDates)
          ? parsed.settings.skippedDates.filter((d): d is string => typeof d === 'string' && isValidISODate(d))
          : [],
      },
      progress: parsed.progress as Record<string, ProblemProgress>,
      bookmarkedResourceIds: Array.isArray(parsed.bookmarkedResourceIds)
        ? parsed.bookmarkedResourceIds.filter((id): id is string => typeof id === 'string')
        : [],
      completedCsWeeks: Array.isArray(parsed.completedCsWeeks)
        ? parsed.completedCsWeeks.filter(
            (w): w is number => typeof w === 'number' && Number.isInteger(w) && w >= 1,
          )
        : [],
      completedTheoryWeeks: Array.isArray(parsed.completedTheoryWeeks)
        ? parsed.completedTheoryWeeks.filter(
            (w): w is number => typeof w === 'number' && Number.isInteger(w) && w >= 1,
          )
        : [],
      completedFoundationIds: Array.isArray(parsed.completedFoundationIds)
        ? Array.from(
            new Set(
              parsed.completedFoundationIds.filter((id): id is string => typeof id === 'string'),
            ),
          )
        : [],
    };

    return { ok: true, state: cleanState };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? `JSON không hợp lệ: ${err.message}` : 'Không thể đọc file sao lưu JSON.',
    };
  }
}

export function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
