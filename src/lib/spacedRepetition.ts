import { DEFAULT_REVIEW_INTERVALS } from '@/content/schema';
import {
  MasteryRating,
  ProblemProgress,
  ReviewBucketItem,
  ReviewBuckets,
  ReviewIntervalPolicy,
  StudyItem,
} from '@/data/types';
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
 * - yellow: Advances through policy.yellow (default [3]), or honors queued follow-up when moving from red.
 * - red: Advances through policy.red (default [3, 7]), clamping at the final interval.
 */
export function applyRating(
  existing: ProblemProgress | undefined,
  rating: MasteryRating,
  todayISO: string,
  policy: ReviewIntervalPolicy = DEFAULT_REVIEW_INTERVALS,
): ProblemProgress {
  const base = existing ?? createEmptyProgress();
  const yellow = policy.yellow.length > 0 ? policy.yellow : [3];
  const red = policy.red.length > 0 ? policy.red : [3, 7];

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
    // If progressing out of Red with queued follow-up intervals, honor the next tail interval.
    if (base.rating === 'red' && base.remainingIntervals.length > 1) {
      const nextRemaining = base.remainingIntervals.slice(1);
      const nextInterval = nextRemaining[0];
      return {
        ...base,
        rating: 'yellow',
        completedDate: base.completedDate ?? todayISO,
        lastReviewedDate: todayISO,
        nextReviewDate: addDays(todayISO, nextInterval),
        reviewStep: Math.min(red.length, base.reviewStep + 1),
        remainingIntervals: nextRemaining,
        reviewCount: base.reviewCount + 1,
      };
    }

    const idx =
      base.rating === 'yellow'
        ? Math.max(0, Math.min(base.reviewStep, yellow.length - 1))
        : 0;
    const nextInterval = yellow[idx];
    return {
      ...base,
      rating: 'yellow',
      completedDate: base.completedDate ?? todayISO,
      lastReviewedDate: todayISO,
      nextReviewDate: addDays(todayISO, nextInterval),
      reviewStep: idx + 1,
      remainingIntervals: yellow.slice(idx),
      reviewCount: base.reviewCount + 1,
    };
  }

  // rating === 'red'
  const idx =
    base.rating === 'red'
      ? Math.max(0, Math.min(base.reviewStep, red.length - 1))
      : 0;
  const interval = red[idx];

  return {
    ...base,
    rating: 'red',
    completedDate: base.completedDate ?? todayISO,
    lastReviewedDate: todayISO,
    nextReviewDate: addDays(todayISO, interval),
    reviewStep: idx + 1,
    remainingIntervals: red.slice(idx),
    reviewCount: base.reviewCount + 1,
  };
}

export function getReviewBuckets(
  problems: StudyItem[],
  progressMap: Record<string, ProblemProgress>,
  todayISO: string,
  reviewDayOfWeek = DEFAULT_REVIEW_INTERVALS.reviewDayOfWeek ?? 6,
): ReviewBuckets {
  const overdue: ReviewBucketItem[] = [];
  const dueToday: ReviewBucketItem[] = [];
  const saturdayQueue: ReviewBucketItem[] = [];
  const upcoming: ReviewBucketItem[] = [];
  const mastered: ReviewBucketItem[] = [];

  // Next configured review day (default Saturday = 6) on or after today
  const dow = getUTCDayNumber(todayISO);
  const normalizedTarget = ((reviewDayOfWeek % 7) + 7) % 7;
  const daysToReview = (normalizedTarget - dow + 7) % 7;
  const nextSaturdayISO = addDays(todayISO, daysToReview);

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
