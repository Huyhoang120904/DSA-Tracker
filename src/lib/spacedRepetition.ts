import { MasteryRating, ProblemProgress, ReviewBucketItem, ReviewBuckets, StudyItem } from '@/data/types';
import { addDays, diffDays, getUTCDayNumber } from './dateUtils';

export function createEmptyProgress(): ProblemProgress {
  return {
    rating: 'none',
    completedDate: null,
    lastReviewedDate: null,
    nextReviewDate: null,
    reviewStep: 0,
    remainingIntervals: [],
    reviewCount: 0,
    patternTrigger: '',
    notes: '',
    checkedEdgeCases: [],
    secondsLogged: 0,
  };
}

/**
 * Compute updated spaced-repetition fields after rating a problem:
 * - green: Mastered, clears queue.
 * - yellow: Review once in +3 days.
 * - red: Redo in +3 days, then +7 days after the +3d pass (if re-rated yellow/red).
 */
export function applyRating(
  existing: ProblemProgress | undefined,
  rating: MasteryRating,
  todayISO: string,
): ProblemProgress {
  const base = existing ?? createEmptyProgress();

  if (rating === 'none') {
    return {
      ...base,
      rating: 'none',
      nextReviewDate: null,
      reviewStep: 0,
      remainingIntervals: [],
    };
  }

  if (rating === 'green') {
    return {
      ...base,
      rating: 'green',
      completedDate: base.completedDate ?? todayISO,
      lastReviewedDate: todayISO,
      nextReviewDate: null,
      reviewStep: 0,
      remainingIntervals: [],
      reviewCount: base.reviewCount + 1,
    };
  }

  if (rating === 'yellow') {
    // If progressing out of Red step 1, honor the queued +7d follow-up if present.
    const nextInterval =
      base.rating === 'red' && base.remainingIntervals.length > 1
        ? base.remainingIntervals[1]
        : 3;
    return {
      ...base,
      rating: 'yellow',
      completedDate: base.completedDate ?? todayISO,
      lastReviewedDate: todayISO,
      nextReviewDate: addDays(todayISO, nextInterval),
      reviewStep: nextInterval === 7 ? 2 : 1,
      remainingIntervals: [nextInterval],
      reviewCount: base.reviewCount + 1,
    };
  }

  // rating === 'red'
  const isSecondPass = base.rating === 'red' && base.reviewStep === 1;
  const interval = isSecondPass ? 7 : 3;
  const remainingIntervals = isSecondPass ? [7] : [3, 7];

  return {
    ...base,
    rating: 'red',
    completedDate: base.completedDate ?? todayISO,
    lastReviewedDate: todayISO,
    nextReviewDate: addDays(todayISO, interval),
    reviewStep: isSecondPass ? 2 : 1,
    remainingIntervals,
    reviewCount: base.reviewCount + 1,
  };
}

export function getReviewBuckets(
  problems: StudyItem[],
  progressMap: Record<string, ProblemProgress>,
  todayISO: string,
): ReviewBuckets {
  const overdue: ReviewBucketItem[] = [];
  const dueToday: ReviewBucketItem[] = [];
  const saturdayQueue: ReviewBucketItem[] = [];
  const upcoming: ReviewBucketItem[] = [];
  const mastered: ReviewBucketItem[] = [];

  // Next Saturday on or after today
  const dow = getUTCDayNumber(todayISO);
  const daysToSat = (6 - dow + 7) % 7;
  const nextSaturdayISO = addDays(todayISO, daysToSat);

  for (const problem of problems) {
    const progress = progressMap[problem.id];
    if (!progress || progress.rating === 'none') continue;

    if (progress.rating === 'green') {
      mastered.push({ problem, progress, dueDate: null, daysUntilDue: null });
      continue;
    }

    const dueDate = progress.nextReviewDate;
    const daysUntilDue = dueDate ? diffDays(todayISO, dueDate) : null;
    const item: ReviewBucketItem = { problem, progress, dueDate, daysUntilDue };

    if (dueDate && dueDate < todayISO) {
      overdue.push(item);
      saturdayQueue.push(item);
    } else if (dueDate && dueDate === todayISO) {
      dueToday.push(item);
      saturdayQueue.push(item);
    } else if (dueDate) {
      upcoming.push(item);
      if (dueDate <= nextSaturdayISO) {
        saturdayQueue.push(item);
      }
    }
  }

  const byDueAsc = (a: ReviewBucketItem, b: ReviewBucketItem) =>
    (a.dueDate ?? '').localeCompare(b.dueDate ?? '');

  overdue.sort(byDueAsc);
  dueToday.sort(byDueAsc);
  saturdayQueue.sort(byDueAsc);
  upcoming.sort(byDueAsc);
  mastered.sort((a, b) =>
    (b.progress.lastReviewedDate ?? '').localeCompare(a.progress.lastReviewedDate ?? ''),
  );

  return { overdue, dueToday, saturdayQueue, upcoming, mastered };
}
