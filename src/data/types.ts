export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type MasteryRating = 'none' | 'green' | 'yellow' | 'red';

export type SlotType = 'weekday' | 'saturday' | 'sunday';

export type ThemeMode = 'dark' | 'light';

export type Language = 'vi' | 'en';

export type RouteKey = 'today' | 'schedule' | 'reviews' | 'course' | 'resources' | 'settings';

export type ResourceCategory =
  | 'Official Docs'
  | 'Pattern Blog'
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
  | 'Behavioral';

export interface Problem {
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
  problems: Problem[];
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
}

export interface CourseStoreState {
  version: 1;
  settings: CourseSettings;
  progress: Record<string, ProblemProgress>;
  bookmarkedResourceIds: string[];
  completedCsWeeks: number[];
}

export interface ReviewBucketItem {
  problem: Problem;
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
