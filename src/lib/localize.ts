import { Language, Problem, PythonToolkitItem, TechResource, WeekMeta } from '@/data/types';
import { BIG_O_VI, RESOURCES_VI, TOOLKIT_VI, WEEKS_VI } from '@/data/translationsWeeks.vi';
import { PROBLEMS_VI_1 } from '@/data/translationsProblems1.vi';
import { PROBLEMS_VI_2 } from '@/data/translationsProblems2.vi';

export const ALL_PROBLEMS_VI = {
  ...PROBLEMS_VI_1,
  ...PROBLEMS_VI_2,
};

export function localizeProblem(problem: Problem, lang: Language): Problem {
  if (lang !== 'vi') return problem;
  const tr = ALL_PROBLEMS_VI[problem.id];
  if (!tr) return problem;
  return {
    ...problem,
    hint: tr.hint,
    edgeCases: tr.edgeCases,
  };
}

export function localizeWeek(week: WeekMeta, lang: Language): WeekMeta {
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

export function localizeResource(resource: TechResource, lang: Language): TechResource {
  if (lang !== 'vi') return resource;
  const summary = RESOURCES_VI[resource.id];
  if (!summary) return resource;
  return {
    ...resource,
    summary,
  };
}

export function localizeToolkitItem(item: PythonToolkitItem, lang: Language): PythonToolkitItem {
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

export function localizeBigORow(
  row: { constraint: string; maxComplexity: string; typicalPattern: string },
  lang: Language,
) {
  if (lang !== 'vi') return row;
  return {
    ...row,
    typicalPattern: BIG_O_VI[row.constraint] ?? row.typicalPattern,
  };
}
