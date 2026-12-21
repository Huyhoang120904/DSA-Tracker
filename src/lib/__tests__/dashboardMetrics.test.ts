import { describe, expect, it } from 'vitest';
import { ProblemProgress } from '@/data/types';
import { DSA_TRACK } from '@/tracks/dsa';
import { addDays } from '@/lib/dateUtils';
import { computeDashboardMetrics } from '@/lib/dashboardMetrics';
import { generateSchedule } from '@/lib/scheduler';
import { applyRating, createEmptyProgress, getReviewBuckets } from '@/lib/spacedRepetition';

const ALL_PROBLEMS = DSA_TRACK.items;

const START = '2026-12-21';

function makeMetrics(opts: {
  progress?: Record<string, ProblemProgress>;
  completedTheoryWeeks?: number[];
  completedCsWeeks?: number[];
  skippedDates?: string[];
  todayISO?: string;
}) {
  const todayISO = opts.todayISO ?? START;
  const progress = opts.progress ?? {};
  const schedule = generateSchedule(START, opts.skippedDates ?? [], undefined, 'en', DSA_TRACK);
  const reviewBuckets = getReviewBuckets(ALL_PROBLEMS, progress, todayISO);
  return computeDashboardMetrics({
    schedule,
    progress,
    reviewBuckets,
    completedTheoryWeeks: opts.completedTheoryWeeks ?? [],
    completedCsWeeks: opts.completedCsWeeks ?? [],
    todayISO,
    phases: DSA_TRACK.phases,
    radarDomains: DSA_TRACK.radarDomains,
  });
}

describe('computeDashboardMetrics', () => {
  it('handles empty initial state cleanly', () => {
    const m = makeMetrics({ todayISO: START });

    expect(m.overall.totalProblems).toBe(120);
    expect(m.overall.mastered).toBe(0);
    expect(m.overall.yellow).toBe(0);
    expect(m.overall.red).toBe(0);
    expect(m.overall.unstarted).toBe(120);
    expect(m.overall.attempted).toBe(0);
    expect(m.overall.masteryPct).toBe(0);
    expect(m.overall.theoryDone).toBe(0);
    expect(m.overall.theoryTotal).toBe(15);
    expect(m.overall.csDone).toBe(0);
    expect(m.overall.csTotal).toBe(15);
    expect(m.overall.loggedMinutes).toBe(0);
    expect(m.overall.skippedDaysCount).toBe(0);
    expect(m.overall.currentCourseDay).toBe(1);
    expect(m.overall.totalCourseDays).toBe(105);

    expect(m.byDifficulty.map((d) => d.difficulty)).toEqual(['Easy', 'Medium', 'Hard']);
    expect(m.byDifficulty.reduce((s, d) => s + d.total, 0)).toBe(120);

    expect(m.byPhase).toHaveLength(5);
    expect(m.byPhase.reduce((s, p) => s + p.total, 0)).toBe(120);
    expect(m.byPhase.flatMap((p) => p.weeks)).toHaveLength(15);

    expect(m.attentionQueue).toEqual([]);
    expect(m.recentActivity).toHaveLength(14);
    expect(m.recentActivity.every((c) => c.count === 0)).toBe(true);
    expect(m.currentStreak).toBe(0);
    expect(m.activeDaysLast14).toBe(0);

    expect(m.nextAction).toEqual({ kind: 'theory', week: 1, dayIndex: 0 });
  });

  it('aggregates partial progress, difficulty totals, phases, study minutes, and skipped days', () => {
    const progress: Record<string, ProblemProgress> = {};
    const [p0, p1, p2, p3] = ALL_PROBLEMS;
    progress[p0.id] = { ...applyRating(undefined, 'green', START), secondsLogged: 600 };
    progress[p1.id] = { ...applyRating(undefined, 'yellow', START), secondsLogged: 900 };
    progress[p2.id] = { ...applyRating(undefined, 'red', START), secondsLogged: 360 };
    progress[p3.id] = { ...createEmptyProgress(), secondsLogged: 60 }; // unstarted with timer

    const m = makeMetrics({
      progress,
      completedTheoryWeeks: [1, 2, 1], // deduped
      completedCsWeeks: [1, 99], // ignores out-of-range
      skippedDates: ['2026-12-25', '2026-12-26'],
      todayISO: START,
    });

    expect(m.overall.mastered).toBe(1);
    expect(m.overall.yellow).toBe(1);
    expect(m.overall.red).toBe(1);
    expect(m.overall.unstarted).toBe(117);
    expect(m.overall.attempted).toBe(3);
    expect(m.overall.masteryPct).toBe(Math.round((1 / 120) * 100));
    expect(m.overall.theoryDone).toBe(2);
    expect(m.overall.csDone).toBe(1);
    expect(m.overall.loggedMinutes).toBe(Math.round((600 + 900 + 360 + 60) / 60));
    expect(m.overall.skippedDaysCount).toBe(2);

    expect(m.byDifficulty.reduce((s, d) => s + d.mastered, 0)).toBe(1);
    expect(m.byDifficulty.reduce((s, d) => s + d.yellow, 0)).toBe(1);
    expect(m.byDifficulty.reduce((s, d) => s + d.red, 0)).toBe(1);
    expect(m.byDifficulty.reduce((s, d) => s + d.unstarted, 0)).toBe(117);
    expect(m.byDifficulty.reduce((s, d) => s + d.total, 0)).toBe(120);

    const w1 = m.byPhase[0].weeks[0];
    expect(w1.week).toBe(1);
    expect(w1.theoryDone).toBe(true);
    expect(w1.csDone).toBe(true);
    expect(w1.firstDayIndex).toBe(0);
    expect(m.byPhase[0].theoryDone).toBe(2);
    expect(m.byPhase[0].csDone).toBe(1);
    expect(m.byPhase.reduce((s, p) => s + p.mastered, 0)).toBe(1);
    expect(m.byPhase.reduce((s, p) => s + p.unstarted, 0)).toBe(117);
  });

  it('orders and deduplicates attentionQueue: overdue -> dueToday -> remaining red -> remaining yellow (max 5)', () => {
    const today = '2026-12-30';
    const [pOverdue, pDueToday, pRed1, pRed2, pYellow1, pYellow2] = ALL_PROBLEMS;
    const progress: Record<string, ProblemProgress> = {
      [pOverdue.id]: {
        ...applyRating(undefined, 'red', addDays(today, -5)),
        nextReviewDate: addDays(today, -2),
      },
      [pDueToday.id]: {
        ...applyRating(undefined, 'yellow', addDays(today, -3)),
        nextReviewDate: today,
      },
      [pRed1.id]: {
        ...applyRating(undefined, 'red', today),
        nextReviewDate: addDays(today, 2),
      },
      [pRed2.id]: {
        ...applyRating(undefined, 'red', today),
        nextReviewDate: addDays(today, 1),
      },
      [pYellow1.id]: {
        ...applyRating(undefined, 'yellow', today),
        nextReviewDate: addDays(today, 2),
      },
      [pYellow2.id]: {
        ...applyRating(undefined, 'yellow', today),
        nextReviewDate: addDays(today, 3),
      },
    };

    const m = makeMetrics({ progress, todayISO: today });
    expect(m.attentionQueue).toHaveLength(5);
    expect(m.attentionQueue.map((item) => item.problem.id)).toEqual([
      pOverdue.id,
      pDueToday.id,
      pRed2.id,
      pRed1.id,
      pYellow1.id,
    ]);
    expect(new Set(m.attentionQueue.map((item) => item.problem.id)).size).toBe(5);
  });

  it('computes 14-day unique activity counts and current streak (active today and active yesterday)', () => {
    const today = '2027-01-10';
    const [p0, p1, p2, p3] = ALL_PROBLEMS;

    // Active today (streak = 3: Jan 8, Jan 9, Jan 10), p0 completed & reviewed on same day counted once
    const progressToday: Record<string, ProblemProgress> = {
      [p0.id]: { ...applyRating(undefined, 'green', today), completedDate: today, lastReviewedDate: today },
      [p1.id]: { ...applyRating(undefined, 'yellow', addDays(today, -1)) },
      [p2.id]: { ...applyRating(undefined, 'red', addDays(today, -2)) },
      [p3.id]: { ...applyRating(undefined, 'green', addDays(today, -15)) }, // outside 14-day window
    };

    const mToday = makeMetrics({ progress: progressToday, todayISO: today });
    expect(mToday.recentActivity[13]).toEqual({ dateISO: today, count: 1 });
    expect(mToday.recentActivity[12]).toEqual({ dateISO: addDays(today, -1), count: 1 });
    expect(mToday.recentActivity[11]).toEqual({ dateISO: addDays(today, -2), count: 1 });
    expect(mToday.recentActivity[0].dateISO).toBe(addDays(today, -13));
    expect(mToday.activeDaysLast14).toBe(3);
    expect(mToday.currentStreak).toBe(3);

    // Active yesterday (today has 0 -> streak still holds at 2)
    const progressYesterday: Record<string, ProblemProgress> = {
      [p1.id]: { ...applyRating(undefined, 'green', addDays(today, -1)) },
      [p2.id]: { ...applyRating(undefined, 'green', addDays(today, -2)) },
    };
    const mYesterday = makeMetrics({ progress: progressYesterday, todayISO: today });
    expect(mYesterday.recentActivity[13].count).toBe(0);
    expect(mYesterday.activeDaysLast14).toBe(2);
    expect(mYesterday.currentStreak).toBe(2);

    // Gap on yesterday breaks streak
    const progressGap: Record<string, ProblemProgress> = {
      [p2.id]: { ...applyRating(undefined, 'green', addDays(today, -2)) },
    };
    const mGap = makeMetrics({ progress: progressGap, todayISO: today });
    expect(mGap.currentStreak).toBe(0);
    expect(mGap.activeDaysLast14).toBe(1);
  });

  it('selects all 4 nextAction branches in strict priority order', () => {
    const today = '2026-12-24';

    // 1. Reviews take priority over theory & practice
    const dueProgress: Record<string, ProblemProgress> = {
      [ALL_PROBLEMS[0].id]: {
        ...applyRating(undefined, 'red', START),
        nextReviewDate: today,
      },
      [ALL_PROBLEMS[1].id]: {
        ...applyRating(undefined, 'yellow', START),
        nextReviewDate: addDays(today, -1),
      },
    };
    expect(makeMetrics({ progress: dueProgress, todayISO: today }).nextAction).toEqual({
      kind: 'reviews',
      count: 2,
    });

    // 2. Completed when all 120 problems are green and no due reviews
    const allGreen: Record<string, ProblemProgress> = {};
    for (const p of ALL_PROBLEMS) {
      allGreen[p.id] = applyRating(undefined, 'green', START);
    }
    expect(makeMetrics({ progress: allGreen, todayISO: START }).nextAction).toEqual({
      kind: 'completed',
    });

    // 3. Theory when today's week theory is unread
    expect(makeMetrics({ todayISO: START }).nextAction).toEqual({
      kind: 'theory',
      week: 1,
      dayIndex: 0,
    });

    // 4. Practice when theory is read (counts unmastered problems on today, fallback to total if all today done)
    const schedule = generateSchedule(START, [], undefined, 'en', DSA_TRACK);
    const day0Problems = schedule.days[0].problems;
    expect(day0Problems.length).toBeGreaterThan(0);
    const allTodayGreen: Record<string, ProblemProgress> = {};
    for (const p of day0Problems) {
      allTodayGreen[p.id] = applyRating(undefined, 'green', START);
    }
    expect(
      makeMetrics({
        progress: allTodayGreen,
        completedTheoryWeeks: [1],
        todayISO: START,
      }).nextAction,
    ).toEqual({
      kind: 'practice',
      week: 1,
      dayIndex: 0,
      dayNumber: 1,
      remainingToday: day0Problems.length,
    });

    if (day0Problems.length >= 2) {
      const partialToday: Record<string, ProblemProgress> = {
        [day0Problems[0].id]: applyRating(undefined, 'green', START),
      };
      expect(
        makeMetrics({
          progress: partialToday,
          completedTheoryWeeks: [1],
          todayISO: START,
        }).nextAction,
      ).toEqual({
        kind: 'practice',
        week: 1,
        dayIndex: 0,
        dayNumber: 1,
        remainingToday: day0Problems.length - 1,
      });
    }
  });

  it('computes monotonic weeklyCumulative burn-up points matching overall totals', () => {
    const progress: Record<string, ProblemProgress> = {};
    const w1Problems = ALL_PROBLEMS.filter((p) => p.week === 1);
    const w3Problems = ALL_PROBLEMS.filter((p) => p.week === 3);
    progress[w1Problems[0].id] = applyRating(undefined, 'green', START);
    progress[w1Problems[1].id] = applyRating(undefined, 'yellow', START);
    progress[w3Problems[0].id] = applyRating(undefined, 'red', START);

    const m = makeMetrics({
      progress,
      completedTheoryWeeks: [1, 3],
      todayISO: START,
    });

    expect(m.weeklyCumulative).toHaveLength(15);
    expect(m.weeklyCumulative.map((pt) => pt.week)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ]);

    for (let i = 0; i < m.weeklyCumulative.length; i++) {
      const pt = m.weeklyCumulative[i];
      if (i > 0) {
        expect(pt.plannedTotal).toBeGreaterThan(m.weeklyCumulative[i - 1].plannedTotal);
        expect(pt.attemptedTotal).toBeGreaterThanOrEqual(m.weeklyCumulative[i - 1].attemptedTotal);
        expect(pt.masteredTotal).toBeGreaterThanOrEqual(m.weeklyCumulative[i - 1].masteredTotal);
      }
      expect(pt.masteredTotal).toBeLessThanOrEqual(pt.attemptedTotal);
      expect(pt.attemptedTotal).toBeLessThanOrEqual(pt.plannedTotal);
      expect(pt.weekMastered + pt.weekYellow + pt.weekRed + pt.weekUnstarted).toBe(pt.weekTotal);
    }

    expect(m.weeklyCumulative[0].theoryDone).toBe(true);
    expect(m.weeklyCumulative[1].theoryDone).toBe(false);
    expect(m.weeklyCumulative[2].theoryDone).toBe(true);
    expect(m.weeklyCumulative[0].weekMastered).toBe(1);
    expect(m.weeklyCumulative[0].weekYellow).toBe(1);
    expect(m.weeklyCumulative[2].weekRed).toBe(1);

    const last = m.weeklyCumulative[14];
    expect(last.plannedTotal).toBe(120);
    expect(last.attemptedTotal).toBe(m.overall.attempted);
    expect(last.masteredTotal).toBe(m.overall.mastered);
  });

  it('computes 8-domain skillRadar covering weeks 1..15 with accurate mastery and readiness', () => {
    const progress: Record<string, ProblemProgress> = {};
    const w8Problems = ALL_PROBLEMS.filter((p) => p.week === 8);
    const dpProblems = ALL_PROBLEMS.filter((p) => [12, 13, 14].includes(p.week));

    // W8 (heaps, single week): master half (floor) and attempt 1 more as yellow, theory NOT done
    const halfW8 = Math.floor(w8Problems.length / 2);
    for (let i = 0; i < halfW8; i++) {
      progress[w8Problems[i].id] = applyRating(undefined, 'green', START);
    }
    progress[w8Problems[halfW8].id] = applyRating(undefined, 'yellow', START);

    // W12 (dp, 3 weeks: 12, 13, 14): theory done for W12 only (0 attempted)
    // W1, W2, W3 (foundations, 3 weeks): theory done for W1 only, 0 attempted
    const m = makeMetrics({
      progress,
      completedTheoryWeeks: [1, 12],
      todayISO: START,
    });

    expect(m.skillRadar).toHaveLength(8);
    expect(m.skillRadar.map((a) => a.id)).toEqual([
      'foundations',
      'linear',
      'trees',
      'heaps',
      'backtrack',
      'graphs',
      'dp',
      'capstone',
    ]);

    const coveredWeeks = m.skillRadar.flatMap((a) => a.weeks).sort((a, b) => a - b);
    expect(coveredWeeks).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    expect(m.skillRadar.reduce((s, a) => s + a.total, 0)).toBe(120);

    for (const axis of m.skillRadar) {
      expect(axis.masteryPct).toBeGreaterThanOrEqual(0);
      expect(axis.masteryPct).toBeLessThanOrEqual(100);
      expect(axis.readinessPct).toBeGreaterThanOrEqual(0);
      expect(axis.readinessPct).toBeLessThanOrEqual(100);
      expect(axis.label.vi.trim().length).toBeGreaterThan(0);
      expect(axis.label.en.trim().length).toBeGreaterThan(0);
    }

    const foundations = m.skillRadar.find((a) => a.id === 'foundations')!;
    expect(foundations.theoryDone).toBe(1);
    expect(foundations.theoryTotal).toBe(3);
    expect(foundations.attempted).toBe(0);
    expect(foundations.masteryPct).toBe(0);
    expect(foundations.readinessPct).toBe(10); // 30% * 1/3

    const heaps = m.skillRadar.find((a) => a.id === 'heaps')!;
    expect(heaps.mastered).toBe(halfW8);
    expect(heaps.attempted).toBe(halfW8 + 1);
    expect(heaps.theoryDone).toBe(0);
    expect(heaps.masteryPct).toBe(Math.round((halfW8 / w8Problems.length) * 100));
    expect(heaps.readinessPct).toBe(Math.round(70 * ((halfW8 + 1) / w8Problems.length)));

    const dp = m.skillRadar.find((a) => a.id === 'dp')!;
    expect(dp.total).toBe(dpProblems.length);
    expect(dp.masteryPct).toBe(0);
    expect(dp.readinessPct).toBe(10); // 30% * 1/3
  });
});
