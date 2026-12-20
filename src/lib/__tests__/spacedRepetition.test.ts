import { describe, expect, it } from 'vitest';
import { DSA_TRACK } from '@/tracks/dsa';
import { applyRating, getReviewBuckets } from '@/lib/spacedRepetition';

const ALL_PROBLEMS = DSA_TRACK.items;

describe('spacedRepetition', () => {
  it('schedules Yellow rating for +3 days', () => {
    const prog = applyRating(undefined, 'yellow', '2026-12-21');
    expect(prog.rating).toBe('yellow');
    expect(prog.nextReviewDate).toBe('2026-12-24');
    expect(prog.reviewCount).toBe(1);
  });

  it('schedules Red rating for +3 days on step 1, then +7 days on step 2', () => {
    const step1 = applyRating(undefined, 'red', '2026-12-21');
    expect(step1.nextReviewDate).toBe('2026-12-24');
    expect(step1.reviewStep).toBe(1);
    expect(step1.remainingIntervals).toEqual([3, 7]);

    const step2 = applyRating(step1, 'red', '2026-12-24');
    expect(step2.nextReviewDate).toBe('2026-12-31');
    expect(step2.reviewStep).toBe(2);
    expect(step2.remainingIntervals).toEqual([7]);
  });

  it('clears review queue on Green rating', () => {
    const red = applyRating(undefined, 'red', '2026-12-21');
    const green = applyRating(red, 'green', '2026-12-24');
    expect(green.rating).toBe('green');
    expect(green.nextReviewDate).toBeNull();
    expect(green.remainingIntervals).toEqual([]);
    expect(green.reviewCount).toBe(2);
  });

  it('buckets overdue, dueToday, saturdayQueue, upcoming, and mastered properly', () => {
    const p1 = ALL_PROBLEMS[0];
    const p2 = ALL_PROBLEMS[1];
    const p3 = ALL_PROBLEMS[2];
    const p4 = ALL_PROBLEMS[3];

    const map = {
      [p1.id]: applyRating(undefined, 'yellow', '2026-12-17'), // due 2026-12-20 (overdue on Dec 21)
      [p2.id]: applyRating(undefined, 'red', '2026-12-18'), // due 2026-12-21 (dueToday)
      [p3.id]: applyRating(undefined, 'yellow', '2026-12-21'), // due 2026-12-24 (upcoming + in saturdayQueue)
      [p4.id]: applyRating(undefined, 'green', '2026-12-21'), // mastered
    };

    const buckets = getReviewBuckets(ALL_PROBLEMS, map, '2026-12-21');
    expect(buckets.overdue.map((x) => x.problem.id)).toEqual([p1.id]);
    expect(buckets.dueToday.map((x) => x.problem.id)).toEqual([p2.id]);
    expect(buckets.upcoming.map((x) => x.problem.id)).toEqual([p3.id]);
    expect(buckets.saturdayQueue.map((x) => x.problem.id)).toContain(p3.id);
    expect(buckets.mastered.map((x) => x.problem.id)).toEqual([p4.id]);
  });
});
