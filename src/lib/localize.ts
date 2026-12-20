import { Language, Problem, PythonToolkitItem, QuickRefRow, StudyItem, TechResource, WeekMeta } from '@/data/types';
import { DSA_TRACK } from '@/tracks/dsa';
import { TrackRuntime } from '@/tracks/types';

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
  return track.localizeWeek(week, lang);
}

export function localizeResource(
  resource: TechResource,
  lang: Language,
  track: TrackRuntime = DSA_TRACK,
): TechResource {
  return track.localizeResource(resource, lang);
}

export function localizeToolkitItem(
  item: PythonToolkitItem,
  lang: Language,
  track: TrackRuntime = DSA_TRACK,
): PythonToolkitItem {
  return track.localizeToolkitItem(item, lang);
}

export function localizeBigORow(row: QuickRefRow, lang: Language, track: TrackRuntime = DSA_TRACK) {
  return track.localizeQuickRow(row, lang);
}
