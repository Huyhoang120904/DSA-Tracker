export type TrackId = 'dsa' | 'sysdesign' | 'devops';

export type DesignExerciseType = 'drill' | 'design' | 'mock';

export type LabExerciseType = 'drill' | 'lab' | 'incident' | 'mock';

export type StudyExerciseType = DesignExerciseType | LabExerciseType;

export interface DesignDeepDive {
  question: string;
  answer: string;
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type MasteryRating = 'none' | 'green' | 'yellow' | 'red';

export type SlotType = 'weekday' | 'saturday' | 'sunday';

export type ThemeMode = 'dark' | 'light';

export type Language = 'vi' | 'en';

export type RouteKey = 'today' | 'dashboard' | 'roadmap' | 'schedule' | 'reviews' | 'course' | 'resources' | 'settings';

export type StudyStep = 'theory' | 'practice';

export type CurriculumPhaseId = number;

export interface ReviewIntervalPolicy {
  yellow: number[];
  red: number[];
  reviewDayOfWeek?: number;
}

export interface StudySessionDefaults {
  weekdayTime: string;
  weekdayDurationMin: number;
  weekendTime: string;
  weekendDurationMin: number;
}

export interface TrackScheduleConfig {
  defaultStartDate: string;
  daysPerWeek: number;
  reviewDayOffsets?: number[];
  capsuleDayOffsets?: number[];
  defaultSession: StudySessionDefaults;
  timerPresets: { practice: number; mock: number };
  reviewIntervals: ReviewIntervalPolicy;
}

export interface RadarDomainConfig {
  id: string;
  label: BilingualText;
  weeks: number[];
}

export interface DaySlotMeta {
  dayIndex: number;
  week: number;
  dayInWeek: number;
  slotType: SlotType;
  hasSaturdayReview: boolean;
  hasSundayCoreCs: boolean;
}

export interface BilingualText {
  vi: string;
  en: string;
}

export interface CurriculumPhase {
  id: CurriculumPhaseId;
  weeks: number[];
  title: BilingualText;
  subtitle: BilingualText;
}

export interface TheorySignalRow {
  signal: BilingualText;
  pattern: string;
  complexity: string;
  why: BilingualText;
}

export interface TheoryComplexityRow {
  operation: string;
  average: string;
  worst: string;
  note: BilingualText;
}

export interface TheoryDeepSection {
  id: string;
  title: BilingualText;
  explanation: BilingualText;
  bullets: BilingualText[];
  keyInsight: BilingualText;
  codeExample?: {
    title: BilingualText;
    code: string;
    complexity: string;
  };
  complexityTable?: TheoryComplexityRow[];
}

export interface TheoryBlogQuote {
  id: string;
  quote: BilingualText;
  takeaway: BilingualText;
  sourceName: string;
  articleTitle: string;
  url: string;
  resourceId?: string;
}

export interface TheoryCheckQuestion {
  id: string;
  question: BilingualText;
  answer: BilingualText;
}

export interface WeekTheoryModule {
  week: number;
  phase: CurriculumPhaseId;
  prerequisites: number[];
  readMinutes: number;
  diagramKey?: number | string;
  shortLabel: BilingualText;
  mentalModel: BilingualText;
  analogy: BilingualText;
  diagramCaption: BilingualText;
  whenToUse: TheorySignalRow[];
  coreTemplate: {
    title: BilingualText;
    code: string;
  };
  dryRun: {
    input: string;
    steps: BilingualText[];
    output: string;
  };
  pitfalls: BilingualText[];
  deepDiveSections: TheoryDeepSection[];
  blogQuotes: TheoryBlogQuote[];
  miniQuiz: TheoryCheckQuestion[];
  resourceIds: string[];
}

export interface FoundationConceptBlock {
  heading: BilingualText;
  explanation: BilingualText;
  bullets: BilingualText[];
}

export interface FoundationCodeExample {
  title: BilingualText;
  code: string;
  complexity?: string;
  explanation?: BilingualText;
}

export interface FoundationComparisonRow {
  label: string;
  metric: string;
  note: BilingualText;
}

export type DeepReadingKind = 'book' | 'blog' | 'paper' | 'docs' | 'course' | 'visualizer';

export interface FoundationDeepReading {
  title: string;
  authorOrSource: string;
  kind: DeepReadingKind;
  url: string;
  sectionHint?: BilingualText;
  whyRead: BilingualText;
  estimatedTime?: string;
  level?: 'core' | 'deep' | 'reference';
}

export interface FoundationTopic {
  id: string;
  order: number;
  readMinutes: number;
  badge: BilingualText;
  shortTitle?: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  whyItMatters: BilingualText;
  concepts: FoundationConceptBlock[];
  rulesOfThumb: BilingualText[];
  comparisonTable?: {
    columns: [BilingualText, BilingualText, BilingualText];
    rows: FoundationComparisonRow[];
  };
  codeExamples?: FoundationCodeExample[];
  pitfalls: BilingualText[];
  quickCheck: TheoryCheckQuestion[];
  deepReadings: FoundationDeepReading[];
  resourceIds?: string[];
}

export interface MindmapNodeLayout {
  week: number;
  cx: number;
  y: number;
}

export type ResourceCategory =
  | 'Official Docs'
  | 'Pattern Blog'
  | 'Engineering Blog'
  | 'Roadmap & Sheet'
  | 'Visualizer'
  | 'Core CS'
  | 'Interview Craft';

export type CoreCsCategory =
  | 'OOP'
  | 'DBMS / SQL'
  | 'OS'
  | 'Networks'
  | 'System Design'
  | 'Case Study'
  | 'Postmortem'
  | 'Runbook'
  | 'Behavioral';

export interface Problem {
  kind?: 'dsa';
  id: string;
  week: number;
  dayIndex: number; // 0..83
  slotType: SlotType;
  title: string;
  leetcodeNum: number;
  leetcodeUrl: string;
  difficulty: Difficulty;
  topic: string;
  pattern: string;
  timeComplexity: string;
  spaceComplexity: string;
  pythonToolkit: string[];
  hint: string;
  pythonTemplate: string;
  edgeCases: string[];
  isMockSession?: boolean;
}

export interface DesignProblem {
  kind: 'design';
  id: string; // /^sd-w\d{1,2}-[a-z0-9-]+$/
  week: number;
  dayIndex: number; // 0..83
  slotType: SlotType;
  title: string;
  difficulty: Difficulty;
  topic: string;
  pattern: string;
  exerciseType: DesignExerciseType;
  timeboxMinutes: number; // 20..60
  referenceUrl: string; // https only
  referenceSource: string;
  prompt: string;
  functionalRequirements: string[]; // >=3
  nonFunctionalRequirements: string[]; // >=3
  estimation: string; // back-of-envelope with numbers
  coreEntities: string[]; // >=2
  apiSketch: string; // code text (REST/gRPC/schema), >20 chars
  highLevelDesign: string[]; // >=3 ordered steps
  deepDives: DesignDeepDive[]; // >=2
  buildingBlocks: string[]; // >=1, ids from SD_TOOLKIT_ITEMS
  hint: string; // >10 chars
  edgeCases: string[]; // >=3 failure modes / trade-off checks
  isMockSession?: boolean;
}

export interface LabConfigSkeleton {
  filename: string;
  language: string;
  code: string;
}

export interface LabVerificationCheck {
  command: string;
  expected: string;
}

export interface LabExercise {
  kind: 'lab';
  id: string; // /^devops-w\d{1,2}-[a-z0-9-]+$/
  week: number;
  dayIndex: number; // 0..104
  slotType: SlotType;
  title: string;
  difficulty: Difficulty;
  topic: string;
  pattern: string;
  exerciseType: LabExerciseType;
  timeboxMinutes: number; // 20..60
  referenceUrl: string; // https only
  referenceSource: string;
  objective: string;
  environment: string;
  prerequisites: string[]; // >=2
  steps: string[]; // >=3
  configSkeleton: LabConfigSkeleton;
  verificationChecks: LabVerificationCheck[]; // >=2
  troubleshooting: DesignDeepDive[]; // >=2
  tools: string[]; // >=1, ids from DEVOPS_TOOLKIT
  hint: string; // >10 chars
  edgeCases: string[]; // >=3 hardening / failure checks
  isMockSession?: boolean;
}

export type StudyItem = Problem | DesignProblem | LabExercise;

export interface QuickRefRow {
  constraint: string;
  maxComplexity: string;
  typicalPattern: string;
}

export interface ProblemTranslation {
  hint: string;
  edgeCases: string[];
}

export interface DesignProblemTranslation extends ProblemTranslation {
  prompt: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  estimation: string;
  highLevelDesign: string[];
  deepDives: DesignDeepDive[];
}

export interface LabExerciseTranslation extends ProblemTranslation {
  objective: string;
  prerequisites: string[];
  steps: string[];
  verificationExpected: string[];
  troubleshooting: DesignDeepDive[];
}

export interface WeekTranslation {
  title: string;
  subtitle: string;
  coreCsTitle: string;
  coreCsKeyPoints: string[];
  coreCsPrompt: string;
}

export interface ToolkitTranslation {
  summary: string;
  notes: Record<string, string>;
}

export interface CoreCsCapsule {
  title: string;
  category: CoreCsCategory;
  durationMinutes: number;
  keyPoints: string[];
  interviewPrompt: string;
  resourceIds: string[];
}

export interface WeekMeta {
  week: number;
  title: string;
  subtitle: string;
  topicKey: string;
  focusPatterns: string[];
  targetCount: number;
  resourceIds: string[];
  coreCs: CoreCsCapsule;
}

export interface TechResource {
  id: string;
  title: string;
  url: string;
  source: string;
  category: ResourceCategory;
  topics: string[];
  summary: string;
  readTime: string;
}

export interface PythonToolkitItem {
  id: string;
  name: string;
  module: string;
  summary: string;
  operations: { op: string; complexity: string; note: string }[];
  snippet: string;
  docUrl: string;
}

export interface ScheduledDay {
  dayIndex: number; // 0..83
  week: number; // 1..12
  dayInWeek: number; // 0..6 (0=first day of week)
  dateISO: string; // YYYY-MM-DD
  weekdayName: string; // Mon..Sun
  slotType: SlotType;
  problems: StudyItem[];
  hasSaturdayReview: boolean;
  hasSundayCoreCs: boolean;
  coreCs?: CoreCsCapsule;
}

export interface ScheduleResult {
  days: ScheduledDay[];
  skippedDateSet: Set<string>;
  startDate: string;
  endDate: string;
}

export interface ProblemProgress {
  rating: MasteryRating;
  completedDate: string | null; // YYYY-MM-DD when first/last rated
  lastReviewedDate: string | null;
  nextReviewDate: string | null; // YYYY-MM-DD for yellow/red
  reviewStep: number; // 0=new, 1=+3d scheduled, 2=+7d scheduled
  remainingIntervals: number[]; // e.g. [3, 7] for Red, [3] for Yellow, [] for Green
  reviewCount: number;
  patternTrigger: string;
  notes: string;
  checkedEdgeCases: number[];
  secondsLogged: number;
}

export interface CourseSettings {
  startDate: string; // YYYY-MM-DD
  theme: ThemeMode;
  lang?: Language;
  weekdayTime: string; // HH:mm
  weekdayDurationMin: number;
  weekendTime: string; // HH:mm
  weekendDurationMin: number;
  skippedDates: string[]; // YYYY-MM-DD[]
  reviewIntervals?: Partial<ReviewIntervalPolicy>;
}

export interface CourseStoreState {
  version: 1;
  track?: TrackId;
  settings: CourseSettings;
  progress: Record<string, ProblemProgress>;
  activityLog?: Record<string, number>;
  bookmarkedResourceIds: string[];
  completedCsWeeks: number[];
  completedTheoryWeeks: number[];
  completedFoundationIds?: string[];
}

export interface ReviewBucketItem {
  problem: StudyItem;
  progress: ProblemProgress;
  dueDate: string | null;
  daysUntilDue: number | null;
}

export interface ReviewBuckets {
  overdue: ReviewBucketItem[];
  dueToday: ReviewBucketItem[];
  saturdayQueue: ReviewBucketItem[];
  upcoming: ReviewBucketItem[];
  mastered: ReviewBucketItem[];
}

export interface HolidayPreset {
  id: string;
  label: string;
  description: string;
  dates: string[];
}
