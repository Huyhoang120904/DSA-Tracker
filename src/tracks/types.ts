import {
  BilingualText,
  CurriculumPhase,
  DesignProblemTranslation,
  Language,
  MindmapNodeLayout,
  ProblemTranslation,
  PythonToolkitItem,
  QuickRefRow,
  StudyItem,
  TechResource,
  ToolkitTranslation,
  TrackId,
  WeekMeta,
  WeekTheoryModule,
  WeekTranslation,
} from '@/data/types';

export interface TrackMindmapConfig {
  viewBox: { width: number; height: number };
  nodeSize: { width: number; height: number };
  nodes: MindmapNodeLayout[];
  edges: { from: number; to: number }[];
}

export interface TrackTranslations {
  items: Record<string, ProblemTranslation | DesignProblemTranslation>;
  weeks: Record<number, WeekTranslation>;
  resources: Record<string, string>;
  toolkit: Record<string, ToolkitTranslation>;
  quickTable: Record<string, string>;
}

export interface TrackDefinition {
  id: TrackId;
  storageKey: string;
  defaultStartDate: string;
  totalDays: number;
  totalWeeks: number;
  label: BilingualText;
  brand: BilingualText;
  documentTitle: BilingualText;
  capsuleLabel: BilingualText;
  items: StudyItem[];
  weeks: WeekMeta[];
  phases: CurriculumPhase[];
  theoryModules: WeekTheoryModule[];
  mindmap: TrackMindmapConfig;
  resources: TechResource[];
  toolkitItems: PythonToolkitItem[];
  quickTable: QuickRefRow[];
  translations: TrackTranslations;
  timerPresets: { practice: number; mock: number };
  defaultBookmarks: string[];
}

export interface TrackRuntime extends TrackDefinition {
  getWeekMeta(week: number): WeekMeta;
  getItemsForDay(dayIndex: number): StudyItem[];
  getItemsForWeek(week: number): StudyItem[];
  getItemById(id: string): StudyItem | undefined;
  findResource(id: string): TechResource | undefined;
  getWeekTheory(week: number): WeekTheoryModule;
  getPhaseForWeek(week: number): CurriculumPhase;
  getPrerequisiteChain(week: number): Set<number>;
  getDirectUnlockedWeeks(week: number): number[];
  localizeItem<T extends StudyItem>(item: T, lang: Language): T;
  localizeWeek(w: WeekMeta, lang: Language): WeekMeta;
  localizeResource(r: TechResource, lang: Language): TechResource;
  localizeToolkitItem(i: PythonToolkitItem, lang: Language): PythonToolkitItem;
  localizeQuickRow(row: QuickRefRow, lang: Language): QuickRefRow;
}
