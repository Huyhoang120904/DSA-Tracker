import { Language, Problem, PythonToolkitItem, QuickRefRow, StudyItem, TechResource, WeekMeta } from '@/data/types';
import { TrackRuntime } from '@/tracks/types';

export function localizeProblem(problem: Problem, lang: Language, track: TrackRuntime): Problem {
  return track.localizeItem(problem, lang);
}

export function localizeStudyItem<T extends StudyItem>(
  item: T,
  lang: Language,
  track: TrackRuntime,
): T {
  return track.localizeItem(item, lang);
}

export function localizeWeek(week: WeekMeta, lang: Language, track: TrackRuntime): WeekMeta {
  return track.localizeWeek(week, lang);
}

export function localizeResource(
  resource: TechResource,
  lang: Language,
  track: TrackRuntime,
): TechResource {
  return track.localizeResource(resource, lang);
}

export function localizeToolkitItem(
  item: PythonToolkitItem,
  lang: Language,
  track: TrackRuntime,
): PythonToolkitItem {
  return track.localizeToolkitItem(item, lang);
}

export function localizeBigORow(row: QuickRefRow, lang: Language, track: TrackRuntime) {
  return track.localizeQuickRow(row, lang);
}
