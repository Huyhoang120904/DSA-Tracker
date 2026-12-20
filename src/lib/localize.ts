import { Language, Problem, PythonToolkitItem, QuickRefRow, StudyItem, TechResource, WeekMeta } from '@/data/types';
import { BIG_O_VI, RESOURCES_VI, TOOLKIT_VI, WEEKS_VI } from '@/data/translationsWeeks.vi';
import { PROBLEMS_VI_1 } from '@/data/translationsProblems1.vi';
import { PROBLEMS_VI_2 } from '@/data/translationsProblems2.vi';
import { DSA_TRACK } from '@/tracks/dsa';
import { TrackRuntime } from '@/tracks/types';

export const ALL_PROBLEMS_VI = {
  ...PROBLEMS_VI_1,
  ...PROBLEMS_VI_2,
};

export function localizeProblem(problem: Problem, lang: Language): Problem {
  return DSA_TRACK.localizeItem(problem, lang);
}

export function localizeStudyItem<T extends StudyItem>(
  item: T,
  lang: Language,
  track: TrackRuntime = DSA_TRACK,
): T {
  return track.localizeItem(item, lang);
}

export function localizeWeek(week: WeekMeta, lang: Language, track: TrackRuntime = DSA_TRACK): WeekMeta {
  if (track !== DSA_TRACK) return track.localizeWeek(week, lang);
  if (lang !== 'vi') return week;
  const tr = WEEKS_VI[week.week];
  if (!tr) return week;
  return {
    ...week,
    title: tr.title,
    subtitle: tr.subtitle,
    coreCs: {
      ...week.coreCs,
      title: tr.coreCsTitle,
      keyPoints: tr.coreCsKeyPoints,
      interviewPrompt: tr.coreCsPrompt,
    },
  };
}

export function localizeResource(
  resource: TechResource,
  lang: Language,
  track: TrackRuntime = DSA_TRACK,
): TechResource {
  if (track !== DSA_TRACK) return track.localizeResource(resource, lang);
  if (lang !== 'vi') return resource;
  const summary = RESOURCES_VI[resource.id];
  if (!summary) return resource;
  return {
    ...resource,
    summary,
  };
}

export function localizeToolkitItem(
  item: PythonToolkitItem,
  lang: Language,
  track: TrackRuntime = DSA_TRACK,
): PythonToolkitItem {
  if (track !== DSA_TRACK) return track.localizeToolkitItem(item, lang);
  if (lang !== 'vi') return item;
  const tr = TOOLKIT_VI[item.id];
  if (!tr) return item;
  return {
    ...item,
    summary: tr.summary,
    operations: item.operations.map((op) => ({
      ...op,
      note: tr.notes[op.op] ?? op.note,
    })),
  };
}

export function localizeBigORow(row: QuickRefRow, lang: Language, track: TrackRuntime = DSA_TRACK) {
  if (track !== DSA_TRACK) return track.localizeQuickRow(row, lang);
  if (lang !== 'vi') return row;
  return {
    ...row,
    typicalPattern: BIG_O_VI[row.constraint] ?? row.typicalPattern,
  };
}
