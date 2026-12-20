import {
  CurriculumPhase,
  DesignProblemTranslation,
  Language,
  PythonToolkitItem,
  QuickRefRow,
  StudyItem,
  TechResource,
  WeekMeta,
  WeekTheoryModule,
} from '@/data/types';
import { isDesignProblem } from '@/lib/studyItem';
import { TrackDefinition, TrackRuntime } from './types';

export function buildTrackRuntime(def: TrackDefinition): TrackRuntime {
  const itemById = new Map<string, StudyItem>();
  const itemsByDay = new Map<number, StudyItem[]>();
  const itemsByWeek = new Map<number, StudyItem[]>();
  for (const item of def.items) {
    itemById.set(item.id, item);
    const dayList = itemsByDay.get(item.dayIndex);
    if (dayList) dayList.push(item);
    else itemsByDay.set(item.dayIndex, [item]);
    const weekList = itemsByWeek.get(item.week);
    if (weekList) weekList.push(item);
    else itemsByWeek.set(item.week, [item]);
  }

  const resourceById = new Map<string, TechResource>();
  for (const r of def.resources) {
    resourceById.set(r.id, r);
  }

  const theoryByWeek = new Map<number, WeekTheoryModule>();
  for (const m of def.theoryModules) {
    theoryByWeek.set(m.week, m);
  }

  const getWeekMeta = (week: number): WeekMeta => {
    return def.weeks[week - 1] ?? def.weeks[0];
  };

  const getItemsForDay = (dayIndex: number): StudyItem[] => {
    return itemsByDay.get(dayIndex) ?? [];
  };

  const getItemsForWeek = (week: number): StudyItem[] => {
    return itemsByWeek.get(week) ?? [];
  };

  const getItemById = (id: string): StudyItem | undefined => {
    return itemById.get(id);
  };

  const findResource = (id: string): TechResource | undefined => {
    return resourceById.get(id);
  };

  const getWeekTheory = (week: number): WeekTheoryModule => {
    return theoryByWeek.get(week) ?? def.theoryModules[0];
  };

  const getPhaseForWeek = (week: number): CurriculumPhase => {
    return def.phases.find((p) => p.weeks.includes(week)) ?? def.phases[0];
  };

  const getPrerequisiteChain = (week: number): Set<number> => {
    const visited = new Set<number>();
    const startMod = theoryByWeek.get(week);
    if (!startMod) return visited;
    const stack = [...startMod.prerequisites];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (visited.has(curr)) continue;
      visited.add(curr);
      const currMod = theoryByWeek.get(curr);
      if (!currMod) continue;
      for (const parent of currMod.prerequisites) {
        if (!visited.has(parent)) stack.push(parent);
      }
    }
    return visited;
  };

  const getDirectUnlockedWeeks = (week: number): number[] => {
    return def.theoryModules
      .filter((m) => m.prerequisites.includes(week))
      .map((m) => m.week);
  };

  const localizeItem = <T extends StudyItem>(item: T, lang: Language): T => {
    if (lang !== 'vi') return item;
    const tr = def.translations.items[item.id];
    if (!tr) return item;
    if (isDesignProblem(item)) {
      const dtr = tr as DesignProblemTranslation;
      return {
        ...item,
        hint: dtr.hint,
        edgeCases: dtr.edgeCases,
        prompt: dtr.prompt,
        functionalRequirements: dtr.functionalRequirements,
        nonFunctionalRequirements: dtr.nonFunctionalRequirements,
        estimation: dtr.estimation,
        highLevelDesign: dtr.highLevelDesign,
        deepDives: dtr.deepDives,
      } as T;
    }
    return {
      ...item,
      hint: tr.hint,
      edgeCases: tr.edgeCases,
    } as T;
  };

  const localizeWeek = (w: WeekMeta, lang: Language): WeekMeta => {
    if (lang !== 'vi') return w;
    const tr = def.translations.weeks[w.week];
    if (!tr) return w;
    return {
      ...w,
      title: tr.title,
      subtitle: tr.subtitle,
      coreCs: {
        ...w.coreCs,
        title: tr.coreCsTitle,
        keyPoints: tr.coreCsKeyPoints,
        interviewPrompt: tr.coreCsPrompt,
      },
    };
  };

  const localizeResource = (r: TechResource, lang: Language): TechResource => {
    if (lang !== 'vi') return r;
    const summary = def.translations.resources[r.id];
    if (!summary) return r;
    return {
      ...r,
      summary,
    };
  };

  const localizeToolkitItem = (i: PythonToolkitItem, lang: Language): PythonToolkitItem => {
    if (lang !== 'vi') return i;
    const tr = def.translations.toolkit[i.id];
    if (!tr) return i;
    return {
      ...i,
      summary: tr.summary,
      operations: i.operations.map((op) => ({
        ...op,
        note: tr.notes[op.op] ?? op.note,
      })),
    };
  };

  const localizeQuickRow = (row: QuickRefRow, lang: Language): QuickRefRow => {
    if (lang !== 'vi') return row;
    return {
      ...row,
      typicalPattern: def.translations.quickTable[row.constraint] ?? row.typicalPattern,
    };
  };

  return {
    ...def,
    getWeekMeta,
    getItemsForDay,
    getItemsForWeek,
    getItemById,
    findResource,
    getWeekTheory,
    getPhaseForWeek,
    getPrerequisiteChain,
    getDirectUnlockedWeeks,
    localizeItem,
    localizeWeek,
    localizeResource,
    localizeToolkitItem,
    localizeQuickRow,
  };
}
