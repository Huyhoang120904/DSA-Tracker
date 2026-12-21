import type {
  BilingualText,
  CoreCsCategory,
  CurriculumPhaseId,
  DaySlotMeta,
  DeepReadingKind,
  DesignExerciseType,
  Difficulty,
  FoundationCodeExample,
  FoundationComparisonRow,
  FoundationConceptBlock,
  FoundationDeepReading,
  FoundationTopic,
  LabConfigSkeleton,
  LabExerciseType,
  RadarDomainConfig,
  ResourceCategory,
  ReviewIntervalPolicy,
  StudySessionDefaults,
  TheoryBlogQuote,
  TheoryCheckQuestion,
  TheoryDeepSection,
  TheorySignalRow,
  TrackId,
  TrackScheduleConfig,
} from '@/data/types';

export type {
  DaySlotMeta,
  DeepReadingKind,
  FoundationCodeExample,
  FoundationComparisonRow,
  FoundationConceptBlock,
  FoundationDeepReading,
  FoundationTopic,
  LabConfigSkeleton,
  LabExerciseType,
  RadarDomainConfig,
  ReviewIntervalPolicy,
  StudySessionDefaults,
  TrackScheduleConfig,
};

export const CONTENT_SCHEMA_VERSION = 2 as const;

export const DEFAULT_REVIEW_INTERVALS: ReviewIntervalPolicy = {
  yellow: [3],
  red: [3, 7],
  reviewDayOfWeek: 6,
};

export const DEFAULT_STUDY_SESSION: StudySessionDefaults = {
  weekdayTime: '20:00',
  weekdayDurationMin: 60,
  weekendTime: '09:00',
  weekendDurationMin: 150,
};

export type LocalizedText = BilingualText;

export interface LocalizedQA {
  question: LocalizedText;
  answer: LocalizedText;
}

export interface UnifiedPhaseMeta {
  id: CurriculumPhaseId;
  title: LocalizedText;
  subtitle: LocalizedText;
}

export interface UnifiedResource {
  id: string;
  title: string;
  url: string;
  source: string;
  category: ResourceCategory;
  topics: string[];
  summary: LocalizedText;
  readTime: string;
}

export interface UnifiedToolkitOperation {
  op: string;
  complexity: string;
  note: LocalizedText;
}

export interface UnifiedToolkitItem {
  id: string;
  name: string;
  module: string;
  summary: LocalizedText;
  operations: UnifiedToolkitOperation[];
  snippet: string;
  docUrl: string;
}

export interface UnifiedQuickRefRow {
  constraint: string;
  maxComplexity: string;
  typicalPattern: LocalizedText;
}

export interface UnifiedCapsule {
  title: LocalizedText;
  category: CoreCsCategory;
  durationMinutes: number;
  keyPoints: LocalizedText[];
  interviewPrompt: LocalizedText;
  resourceIds: string[];
}

export interface UnifiedTheoryContent {
  readMinutes: number;
  diagramKey?: number | string;
  mentalModel: LocalizedText;
  analogy: LocalizedText;
  diagramCaption: LocalizedText;
  whenToUse: TheorySignalRow[];
  coreTemplate: {
    title: LocalizedText;
    code: string;
  };
  dryRun: {
    input: string;
    steps: LocalizedText[];
    output: string;
  };
  pitfalls: LocalizedText[];
  deepDiveSections: TheoryDeepSection[];
  blogQuotes: TheoryBlogQuote[];
  miniQuiz: TheoryCheckQuestion[];
  resourceIds?: string[];
}

export interface BaseUnifiedLesson {
  id: string;
  day: number;
  title: string;
  difficulty: Difficulty;
  topic?: string;
  pattern: string;
  hint: LocalizedText;
  edgeCases: LocalizedText[];
  isMockSession?: boolean;
  estimatedMinutes?: number;
  tags?: string[];
}

export interface DsaLesson extends BaseUnifiedLesson {
  kind: 'dsa';
  leetcodeNum: number;
  leetcodeUrl: string;
  timeComplexity: string;
  spaceComplexity: string;
  pythonToolkit: string[];
  pythonTemplate: string;
}

export interface DesignLesson extends BaseUnifiedLesson {
  kind: 'design';
  exerciseType: DesignExerciseType;
  timeboxMinutes: number;
  referenceUrl: string;
  referenceSource: string;
  prompt: LocalizedText;
  functionalRequirements: LocalizedText[];
  nonFunctionalRequirements: LocalizedText[];
  estimation: LocalizedText;
  coreEntities: string[];
  apiSketch: string;
  highLevelDesign: LocalizedText[];
  deepDives: LocalizedQA[];
  buildingBlocks: string[];
}

export interface LocalizedVerificationCheck {
  command: string;
  expected: LocalizedText;
}

export interface LabLesson extends BaseUnifiedLesson {
  kind: 'lab';
  exerciseType: LabExerciseType;
  timeboxMinutes: number;
  referenceUrl: string;
  referenceSource: string;
  objective: LocalizedText;
  environment: string;
  prerequisites: LocalizedText[];
  steps: LocalizedText[];
  configSkeleton: LabConfigSkeleton;
  verificationChecks: LocalizedVerificationCheck[];
  troubleshooting: LocalizedQA[];
  tools: string[];
}

export type UnifiedLesson = DsaLesson | DesignLesson | LabLesson;

export interface WeekUnit<TLesson extends UnifiedLesson = UnifiedLesson> {
  week: number;
  phase: CurriculumPhaseId;
  title: LocalizedText;
  subtitle: LocalizedText;
  shortLabel: LocalizedText;
  topicKey: string;
  lessonTopic?: string;
  focusPatterns: string[];
  prerequisites: number[];
  mindmap: { cx: number; y: number };
  durationDays?: number;
  reviewDayOffsets?: number[];
  capsuleDayOffsets?: number[];
  resourceIds: string[];
  capsule: UnifiedCapsule;
  theory: UnifiedTheoryContent;
  lessons: TLesson[];
}

export interface UnifiedTrackContent<TLesson extends UnifiedLesson = UnifiedLesson> {
  schemaVersion: typeof CONTENT_SCHEMA_VERSION;
  id: TrackId;
  storageKey: string;
  label: LocalizedText;
  brand: LocalizedText;
  documentTitle: LocalizedText;
  capsuleLabel: LocalizedText;
  schedule: TrackScheduleConfig;
  defaultBookmarks: string[];
  mindmapLayout: {
    viewBox: { width: number; height: number };
    nodeSize: { width: number; height: number };
  };
  phases: UnifiedPhaseMeta[];
  radarDomains?: RadarDomainConfig[];
  resources: UnifiedResource[];
  toolkit: UnifiedToolkitItem[];
  quickRef: UnifiedQuickRefRow[];
  foundations?: FoundationTopic[];
  weeks: WeekUnit<TLesson>[];
}

export function defineFoundations(topics: FoundationTopic[]): FoundationTopic[] {
  return topics;
}

export function defineWeek<TLesson extends UnifiedLesson = UnifiedLesson>(
  week: WeekUnit<TLesson>,
): WeekUnit<TLesson> {
  return week;
}

export function defineTrack<TLesson extends UnifiedLesson = UnifiedLesson>(
  track: UnifiedTrackContent<TLesson>,
): UnifiedTrackContent<TLesson> {
  return track;
}
