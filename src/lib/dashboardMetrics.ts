import {
  BilingualText,
  CurriculumPhase,
  CurriculumPhaseId,
  Difficulty,
  ProblemProgress,
  ReviewBucketItem,
  ReviewBuckets,
  ScheduleResult,
  StudyItem,
} from '@/data/types';
import { DSA_TRACK } from '@/tracks/dsa';
import { addDays, diffDays } from './dateUtils';
import { findDayIndexForDate } from './scheduler';

export interface WeekProgressRow {
  week: number;
  mastered: number;
  yellow: number;
  red: number;
  unstarted: number;
  total: number;
  theoryDone: boolean;
  csDone: boolean;
  firstDayIndex: number;
}

export interface PhaseProgressSummary {
  id: CurriculumPhaseId;
  title: BilingualText;
  subtitle: BilingualText;
  weeks: WeekProgressRow[];
  mastered: number;
  yellow: number;
  red: number;
  unstarted: number;
  total: number;
  theoryDone: number;
  csDone: number;
}

export interface DifficultyBreakdownRow {
  difficulty: Difficulty;
  mastered: number;
  yellow: number;
  red: number;
  unstarted: number;
  total: number;
}

export interface ActivityDayCell {
  dateISO: string;
  count: number;
}

export interface WeeklyCumulativePoint {
  week: number;
  plannedTotal: number;
  attemptedTotal: number;
  masteredTotal: number;
  weekMastered: number;
  weekYellow: number;
  weekRed: number;
  weekUnstarted: number;
  weekTotal: number;
  theoryDone: boolean;
}

export interface SkillRadarAxis {
  id: string;
  label: BilingualText;
  weeks: number[];
  mastered: number;
  attempted: number;
  total: number;
  theoryDone: number;
  theoryTotal: number;
  masteryPct: number;
  readinessPct: number;
}

export type DashboardNextAction =
  | { kind: 'reviews'; count: number }
  | { kind: 'completed' }
  | { kind: 'theory'; week: number; dayIndex: number }
  | { kind: 'practice'; week: number; dayIndex: number; dayNumber: number; remainingToday: number };

export interface DashboardMetrics {
  overall: {
    totalProblems: number;
    mastered: number;
    yellow: number;
    red: number;
    unstarted: number;
    attempted: number;
    masteryPct: number;
    theoryDone: number;
    theoryTotal: number;
    csDone: number;
    csTotal: number;
    loggedMinutes: number;
    skippedDaysCount: number;
    currentCourseDay: number;
    totalCourseDays: number;
  };
  byDifficulty: DifficultyBreakdownRow[];
  byPhase: PhaseProgressSummary[];
  weeklyCumulative: WeeklyCumulativePoint[];
  skillRadar: SkillRadarAxis[];
  attentionQueue: ReviewBucketItem[];
  recentActivity: ActivityDayCell[];
  currentStreak: number;
  activeDaysLast14: number;
  nextAction: DashboardNextAction;
}

export interface ComputeDashboardMetricsInput {
  schedule: ScheduleResult;
  progress: Record<string, ProblemProgress>;
  reviewBuckets: ReviewBuckets;
  completedTheoryWeeks: number[];
  completedCsWeeks: number[];
  todayISO: string;
  phases?: CurriculumPhase[];
  radarDomains?: Array<{ id: string; label: BilingualText; weeks: number[] }>;
}

const DIFFICULTY_ORDER: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const TOTAL_WEEKS = 12;

const SKILL_RADAR_DOMAINS: Array<{ id: string; label: BilingualText; weeks: number[] }> = [
  { id: 'arrays', label: { vi: 'Mảng & Window', en: 'Arrays & Window' }, weeks: [1, 2] },
  { id: 'linear', label: { vi: 'Stack, BS & List', en: 'Stack, BS & List' }, weeks: [3, 4] },
  { id: 'trees', label: { vi: 'Cây, BST & Trie', en: 'Trees, BST & Trie' }, weeks: [5, 6] },
  { id: 'heaps', label: { vi: 'Heap & Intervals', en: 'Heaps & Intervals' }, weeks: [7] },
  { id: 'backtrack', label: { vi: 'Quay lui & Tham lam', en: 'Backtrack & Greedy' }, weeks: [8] },
  { id: 'graphs', label: { vi: 'Đồ thị & Dijkstra', en: 'Graphs & Dijkstra' }, weeks: [9, 10] },
  { id: 'dp', label: { vi: 'Quy hoạch động', en: 'Dynamic Prog.' }, weeks: [11] },
  { id: 'capstone', label: { vi: 'Mock & Phỏng vấn', en: 'Mocks & Interview' }, weeks: [12] },
];

export function computeDashboardMetrics({
  schedule,
  progress,
  reviewBuckets,
  completedTheoryWeeks,
  completedCsWeeks,
  todayISO,
  phases = DSA_TRACK.phases,
  radarDomains,
}: ComputeDashboardMetricsInput): DashboardMetrics {
  const seenProblemIds = new Set<string>();
  const allProblems: StudyItem[] = [];
  const weekFirstDay = new Map<number, number>();

  for (const day of schedule.days) {
    if (!weekFirstDay.has(day.week)) {
      weekFirstDay.set(day.week, day.dayIndex);
    }
    for (const problem of day.problems) {
      if (!seenProblemIds.has(problem.id)) {
        seenProblemIds.add(problem.id);
        allProblems.push(problem);
      }
    }
  }

  const theoryDoneSet = new Set(completedTheoryWeeks.filter((w) => w >= 1 && w <= TOTAL_WEEKS));
  const csDoneSet = new Set(completedCsWeeks.filter((w) => w >= 1 && w <= TOTAL_WEEKS));

  let mastered = 0;
  let yellow = 0;
  let red = 0;
  let unstarted = 0;
  let totalSeconds = 0;

  const diffMap = new Map<Difficulty, DifficultyBreakdownRow>();
  for (const diff of DIFFICULTY_ORDER) {
    diffMap.set(diff, {
      difficulty: diff,
      mastered: 0,
      yellow: 0,
      red: 0,
      unstarted: 0,
      total: 0,
    });
  }

  const weekMap = new Map<number, WeekProgressRow>();
  for (let w = 1; w <= TOTAL_WEEKS; w++) {
    weekMap.set(w, {
      week: w,
      mastered: 0,
      yellow: 0,
      red: 0,
      unstarted: 0,
      total: 0,
      theoryDone: theoryDoneSet.has(w),
      csDone: csDoneSet.has(w),
      firstDayIndex: weekFirstDay.get(w) ?? (w - 1) * 7,
    });
  }

  // Track unique active problem IDs per calendar date
  const activityByDate = new Map<string, Set<string>>();
  const recordActivity = (dateISO: string | null | undefined, problemId: string) => {
    if (!dateISO) return;
    let bucket = activityByDate.get(dateISO);
    if (!bucket) {
      bucket = new Set<string>();
      activityByDate.set(dateISO, bucket);
    }
    bucket.add(problemId);
  };

  for (const problem of allProblems) {
    const p = progress[problem.id];
    const rating = p?.rating ?? 'none';
    const diffRow = diffMap.get(problem.difficulty)!;
    const weekRow = weekMap.get(problem.week);

    diffRow.total++;
    if (weekRow) weekRow.total++;
    if (p) {
      totalSeconds += Math.max(0, p.secondsLogged || 0);
      recordActivity(p.lastReviewedDate, problem.id);
      recordActivity(p.completedDate, problem.id);
    }

    if (rating === 'green') {
      mastered++;
      diffRow.mastered++;
      if (weekRow) weekRow.mastered++;
    } else if (rating === 'yellow') {
      yellow++;
      diffRow.yellow++;
      if (weekRow) weekRow.yellow++;
    } else if (rating === 'red') {
      red++;
      diffRow.red++;
      if (weekRow) weekRow.red++;
    } else {
      unstarted++;
      diffRow.unstarted++;
      if (weekRow) weekRow.unstarted++;
    }
  }

  const totalProblems = allProblems.length;
  const attempted = mastered + yellow + red;
  const masteryPct = totalProblems > 0 ? Math.round((mastered / totalProblems) * 100) : 0;

  const byDifficulty = DIFFICULTY_ORDER.map((diff) => diffMap.get(diff)!);

  const byPhase: PhaseProgressSummary[] = phases.map((phase) => {
    const weeks = phase.weeks.map((w) => weekMap.get(w)!);
    return {
      id: phase.id,
      title: phase.title,
      subtitle: phase.subtitle,
      weeks,
      mastered: weeks.reduce((s, r) => s + r.mastered, 0),
      yellow: weeks.reduce((s, r) => s + r.yellow, 0),
      red: weeks.reduce((s, r) => s + r.red, 0),
      unstarted: weeks.reduce((s, r) => s + r.unstarted, 0),
      total: weeks.reduce((s, r) => s + r.total, 0),
      theoryDone: weeks.filter((r) => r.theoryDone).length,
      csDone: weeks.filter((r) => r.csDone).length,
    };
  });

  // Cumulative burn-up & weekly stacked breakdown (W1..W12)
  let plannedTotal = 0;
  let attemptedTotal = 0;
  let masteredTotal = 0;
  const weeklyCumulative: WeeklyCumulativePoint[] = [];
  for (let w = 1; w <= TOTAL_WEEKS; w++) {
    const row = weekMap.get(w)!;
    const weekAttempted = row.mastered + row.yellow + row.red;
    plannedTotal += row.total;
    attemptedTotal += weekAttempted;
    masteredTotal += row.mastered;
    weeklyCumulative.push({
      week: w,
      plannedTotal,
      attemptedTotal,
      masteredTotal,
      weekMastered: row.mastered,
      weekYellow: row.yellow,
      weekRed: row.red,
      weekUnstarted: row.unstarted,
      weekTotal: row.total,
      theoryDone: row.theoryDone,
    });
  }

  const activeRadarDomains =
    radarDomains ??
    (phases === DSA_TRACK.phases
      ? SKILL_RADAR_DOMAINS
      : phases.map((phase) => ({
          id: `phase-${phase.id}`,
          label: phase.title,
          weeks: phase.weeks,
        })));

  // 8-domain skill radar (defaults to DSA domains for DSA track, or phases for custom tracks)
  const skillRadar: SkillRadarAxis[] = activeRadarDomains.map((domain) => {
    let domMastered = 0;
    let domAttempted = 0;
    let domTotal = 0;
    let domTheoryDone = 0;
    const domTheoryTotal = domain.weeks.length;
    for (const w of domain.weeks) {
      const row = weekMap.get(w);
      if (!row) continue;
      domMastered += row.mastered;
      domAttempted += row.mastered + row.yellow + row.red;
      domTotal += row.total;
      if (row.theoryDone) domTheoryDone++;
    }
    const domMasteryPct = domTotal > 0 ? Math.round((domMastered / domTotal) * 100) : 0;
    const practiceRatio = domTotal > 0 ? domAttempted / domTotal : 0;
    const theoryRatio = domTheoryTotal > 0 ? domTheoryDone / domTheoryTotal : 0;
    const readinessPct = Math.round(70 * practiceRatio + 30 * theoryRatio);
    return {
      id: domain.id,
      label: domain.label,
      weeks: domain.weeks,
      mastered: domMastered,
      attempted: domAttempted,
      total: domTotal,
      theoryDone: domTheoryDone,
      theoryTotal: domTheoryTotal,
      masteryPct: domMasteryPct,
      readinessPct,
    };
  });

  // Attention queue: overdue -> dueToday -> remaining red -> remaining yellow (max 5, deduplicated)
  const attentionQueue: ReviewBucketItem[] = [];
  const attentionSeen = new Set<string>();
  const pushAttention = (item: ReviewBucketItem) => {
    if (attentionQueue.length >= 5) return;
    if (attentionSeen.has(item.problem.id)) return;
    attentionSeen.add(item.problem.id);
    attentionQueue.push(item);
  };

  for (const item of reviewBuckets.overdue) pushAttention(item);
  for (const item of reviewBuckets.dueToday) pushAttention(item);

  const toReviewItem = (problem: StudyItem): ReviewBucketItem => {
    const prog = progress[problem.id];
    const dueDate = prog?.nextReviewDate ?? null;
    return {
      problem,
      progress: prog,
      dueDate,
      daysUntilDue: dueDate ? diffDays(todayISO, dueDate) : null,
    };
  };

  const sortRemaining = (a: StudyItem, b: StudyItem) => {
    const aDue = progress[a.id]?.nextReviewDate ?? '9999-12-31';
    const bDue = progress[b.id]?.nextReviewDate ?? '9999-12-31';
    const cmp = aDue.localeCompare(bDue);
    return cmp !== 0 ? cmp : a.dayIndex - b.dayIndex;
  };

  if (attentionQueue.length < 5) {
    const remainingRed = allProblems
      .filter((p) => progress[p.id]?.rating === 'red' && !attentionSeen.has(p.id))
      .sort(sortRemaining);
    for (const p of remainingRed) pushAttention(toReviewItem(p));
  }

  if (attentionQueue.length < 5) {
    const remainingYellow = allProblems
      .filter((p) => progress[p.id]?.rating === 'yellow' && !attentionSeen.has(p.id))
      .sort(sortRemaining);
    for (const p of remainingYellow) pushAttention(toReviewItem(p));
  }

  // Recent 14-day activity window: [todayISO - 13d .. todayISO]
  const recentActivity: ActivityDayCell[] = [];
  let activeDaysLast14 = 0;
  for (let offset = -13; offset <= 0; offset++) {
    const dateISO = addDays(todayISO, offset);
    const count = activityByDate.get(dateISO)?.size ?? 0;
    if (count > 0) activeDaysLast14++;
    recentActivity.push({ dateISO, count });
  }

  // Current streak: consecutive active days ending todayISO, or yesterday if today has 0
  let currentStreak = 0;
  let cursorISO = (activityByDate.get(todayISO)?.size ?? 0) > 0 ? todayISO : addDays(todayISO, -1);
  while ((activityByDate.get(cursorISO)?.size ?? 0) > 0) {
    currentStreak++;
    cursorISO = addDays(cursorISO, -1);
  }

  const todayDayIndex = findDayIndexForDate(schedule, todayISO);
  const dueCount = reviewBuckets.overdue.length + reviewBuckets.dueToday.length;

  let nextAction: DashboardNextAction;
  if (dueCount > 0) {
    nextAction = { kind: 'reviews', count: dueCount };
  } else if (totalProblems > 0 && mastered === totalProblems) {
    nextAction = { kind: 'completed' };
  } else {
    const todayDay = schedule.days[todayDayIndex];
    if (todayDay && !theoryDoneSet.has(todayDay.week)) {
      nextAction = {
        kind: 'theory',
        week: todayDay.week,
        dayIndex: todayDay.dayIndex,
      };
    } else if (todayDay) {
      const unmasteredOnToday = todayDay.problems.filter(
        (p) => (progress[p.id]?.rating ?? 'none') !== 'green',
      ).length;
      nextAction = {
        kind: 'practice',
        week: todayDay.week,
        dayIndex: todayDay.dayIndex,
        dayNumber: todayDay.dayIndex + 1,
        remainingToday: unmasteredOnToday || todayDay.problems.length,
      };
    } else {
      nextAction = { kind: 'completed' };
    }
  }

  return {
    overall: {
      totalProblems,
      mastered,
      yellow,
      red,
      unstarted,
      attempted,
      masteryPct,
      theoryDone: theoryDoneSet.size,
      theoryTotal: TOTAL_WEEKS,
      csDone: csDoneSet.size,
      csTotal: TOTAL_WEEKS,
      loggedMinutes: Math.round(totalSeconds / 60),
      skippedDaysCount: schedule.skippedDateSet.size,
      currentCourseDay: todayDayIndex + 1,
      totalCourseDays: schedule.days.length,
    },
    byDifficulty,
    byPhase,
    weeklyCumulative,
    skillRadar,
    attentionQueue,
    recentActivity,
    currentStreak,
    activeDaysLast14,
    nextAction,
  };
}
