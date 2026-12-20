import { describe, expect, it } from 'vitest';
import { ProblemProgress, StudyItem } from '@/data/types';
import { applyRating } from '@/lib/spacedRepetition';
import {
  buildRoadmapBoardSummary,
  computeBoardBounds,
  computeBoardEdges,
  computeCenterOnNodeTransform,
  computeFitTransform,
  computeMasteryCounts,
  computeRingStats,
  computeTrackBreakdown,
  detectBreakdownDimension,
  filterRoadmapItems,
  findNextNodeInDirection,
  hasActiveBoardFilter,
  pickRandomUnsolvedItem,
  resolveNodeStatus,
} from '@/lib/roadmapBoard';
import { DSA_TRACK } from '@/tracks/dsa';
import { SYSTEM_DESIGN_TRACK } from '@/tracks/systemDesign';

describe('mastery mix & ring stats', () => {
  it('computes deduplicated G/Y/R mastery mix, node status, and both ring definitions', () => {
    const sample = DSA_TRACK.items.slice(0, 5);
    const duplicated = [...sample, sample[0]];
    const progress: Record<string, ProblemProgress> = {
      [sample[0].id]: applyRating(undefined, 'green', '2026-12-20'),
      [sample[1].id]: applyRating(undefined, 'green', '2026-12-20'),
      [sample[2].id]: applyRating(undefined, 'yellow', '2026-12-20'),
      [sample[3].id]: applyRating(undefined, 'red', '2026-12-20'),
    };

    const counts = computeMasteryCounts(duplicated, progress);
    expect(counts).toEqual({
      mastered: 2,
      review: 1,
      weak: 1,
      untouched: 1,
      attempted: 4,
      total: 5,
      pctMastered: 40,
      pctAttempted: 80,
    });
    expect(resolveNodeStatus(counts)).toBe('needs-review');

    expect(
      resolveNodeStatus({
        mastered: 2,
        review: 0,
        weak: 0,
        untouched: 0,
        attempted: 2,
        total: 2,
        pctMastered: 100,
        pctAttempted: 100,
      }),
    ).toBe('mastered');
    expect(
      resolveNodeStatus({
        mastered: 1,
        review: 1,
        weak: 0,
        untouched: 1,
        attempted: 2,
        total: 3,
        pctMastered: 33,
        pctAttempted: 67,
      }),
    ).toBe('in-progress');
    expect(resolveNodeStatus(computeMasteryCounts(sample, {}))).toBe('untouched');

    const masteredRing = computeRingStats(counts, 'mastered');
    expect(masteredRing).toMatchObject({ mode: 'mastered', value: 2, pct: 40, total: 5 });

    const attemptedRing = computeRingStats(counts, 'attempted');
    expect(attemptedRing).toMatchObject({ mode: 'attempted', value: 4, pct: 80, total: 5 });
  });

  it('handles empty item collections safely', () => {
    const empty = computeMasteryCounts([], {});
    expect(empty.total).toBe(0);
    expect(empty.pctMastered).toBe(0);
    expect(empty.pctAttempted).toBe(0);
    expect(computeTrackBreakdown([], {}, 'en')).toEqual({ dimension: 'difficulty', rows: [] });
  });
});

describe('dynamic track breakdown', () => {
  it('detects Easy/Medium/Hard for DSA track', () => {
    const progress: Record<string, ProblemProgress> = {
      [DSA_TRACK.items[0].id]: applyRating(undefined, 'green', '2026-12-20'),
    };
    const breakdown = computeTrackBreakdown(DSA_TRACK.items, progress, 'en');
    expect(breakdown.dimension).toBe('difficulty');
    expect(breakdown.rows.map((r) => r.key)).toEqual(['Easy', 'Medium', 'Hard']);
    expect(breakdown.rows.reduce((sum, r) => sum + r.total, 0)).toBe(DSA_TRACK.items.length);
    expect(breakdown.rows.reduce((sum, r) => sum + r.mastered, 0)).toBe(1);

    const vi = computeTrackBreakdown(DSA_TRACK.items, {}, 'vi');
    expect(vi.rows.map((r) => r.label)).toEqual(['Dễ', 'Trung bình', 'Khó']);
  });

  it('detects drill/design/mock for System Design track', () => {
    const sdMock = SYSTEM_DESIGN_TRACK.items.find(
      (i) => i.kind === 'design' && i.exerciseType === 'mock',
    )!;
    const progress: Record<string, ProblemProgress> = {
      [sdMock.id]: applyRating(undefined, 'yellow', '2026-12-20'),
    };
    const breakdown = computeTrackBreakdown(SYSTEM_DESIGN_TRACK.items, progress, 'vi');
    expect(breakdown.dimension).toBe('exerciseType');
    expect(breakdown.rows.map((r) => r.key)).toEqual(['drill', 'design', 'mock']);
    expect(breakdown.rows.map((r) => r.label)).toEqual(['Drill', 'Thiết kế', 'Mock']);
    expect(breakdown.rows.reduce((sum, r) => sum + r.total, 0)).toBe(
      SYSTEM_DESIGN_TRACK.items.length,
    );
    expect(breakdown.rows.find((r) => r.key === 'mock')?.review).toBe(1);
  });

  it('falls back cleanly to item kind for future tracks (e.g. DevOps)', () => {
    const devopsItems = [
      { ...DSA_TRACK.items[0], id: 'do-1', kind: 'lab' },
      { ...DSA_TRACK.items[1], id: 'do-2', kind: 'lab' },
      { ...DSA_TRACK.items[2], id: 'do-3', kind: 'incident' },
      { ...DSA_TRACK.items[3], id: 'do-4', kind: 'runbook' },
    ] as unknown as StudyItem[];

    expect(detectBreakdownDimension(devopsItems)).toBe('kind');
    const breakdown = computeTrackBreakdown(devopsItems, {}, 'en');
    expect(breakdown.dimension).toBe('kind');
    expect(breakdown.rows.map((r) => [r.key, r.label, r.total])).toEqual([
      ['incident', 'Incident', 1],
      ['lab', 'Lab', 2],
      ['runbook', 'Runbook', 1],
    ]);

    const overridden = computeTrackBreakdown(devopsItems, {}, 'en', { lab: 'Hands-on Lab' });
    expect(overridden.rows.find((r) => r.key === 'lab')?.label).toBe('Hands-on Lab');
  });
});

describe('board summary, DAG edges & fit transform', () => {
  it('covers all 15 weeks and valid DAG edges for both DSA and System Design tracks', () => {
    for (const track of [DSA_TRACK, SYSTEM_DESIGN_TRACK]) {
      const summary = buildRoadmapBoardSummary(track, {}, [1, 2], 'en');
      expect(summary.nodes.map((n) => n.week).sort((a, b) => a - b)).toEqual(
        Array.from({ length: 15 }, (_, i) => i + 1),
      );
      expect(summary.edges.length).toBe(track.mindmap.edges.length);
      expect(summary.edges.every((e) => e.pathD.startsWith('M '))).toBe(true);
      expect(summary.overall.total).toBe(track.items.length);
      expect(summary.nodes.find((n) => n.week === 1)?.theoryDone).toBe(true);
      expect(summary.nodes.find((n) => n.week === 3)?.theoryDone).toBe(false);
      expect(summary.bounds.width).toBeGreaterThan(0);
      expect(summary.bounds.height).toBeGreaterThan(0);
    }

    // DSA W7->W15 uses dedicated left-gutter anchor rather than center x
    const dsaEdges = computeBoardEdges(
      DSA_TRACK.mindmap.nodes,
      DSA_TRACK.mindmap.edges,
      DSA_TRACK.mindmap.nodeSize,
      { trackId: 'dsa' },
    );
    const w7To15 = dsaEdges.find((e) => e.key === '7-15')!;
    const w7 = DSA_TRACK.mindmap.nodes.find((n) => n.week === 7)!;
    expect(w7To15.start.x).toBeLessThan(w7.cx);

    // Missing node edges are skipped gracefully instead of throwing
    expect(
      computeBoardEdges(
        DSA_TRACK.mindmap.nodes,
        [{ from: 1, to: 999 }],
        DSA_TRACK.mindmap.nodeSize,
      ),
    ).toEqual([]);
  });

  it('computes centered fit-to-screen transform and respects scale clamps', () => {
    const bounds = computeBoardBounds(
      DSA_TRACK.mindmap.nodes,
      DSA_TRACK.mindmap.nodeSize,
      DSA_TRACK.mindmap.viewBox,
      20,
    );

    const fit = computeFitTransform(bounds, 1000, 800, { padding: 40, minScale: 0.25, maxScale: 1 });
    expect(fit.scale).toBeGreaterThanOrEqual(0.25);
    expect(fit.scale).toBeLessThanOrEqual(1);

    // Centered horizontally: minX and maxX sit equidistant from viewport edges
    const leftScreen = bounds.minX * fit.scale + fit.x;
    const rightScreen = bounds.maxX * fit.scale + fit.x;
    expect(leftScreen).toBeCloseTo(1000 - rightScreen, 5);

    const topScreen = bounds.minY * fit.scale + fit.y;
    const bottomScreen = bounds.maxY * fit.scale + fit.y;
    expect(topScreen).toBeCloseTo(800 - bottomScreen, 5);

    // Tiny viewport clamps to minScale
    const tiny = computeFitTransform(bounds, 100, 100, { minScale: 0.3, maxScale: 1 });
    expect(tiny.scale).toBe(0.3);

    // Zero/invalid viewport returns identity
    expect(computeFitTransform(bounds, 0, 800)).toEqual({ x: 0, y: 0, scale: 1 });

    // Empty nodes fall back to viewBox
    expect(computeBoardBounds([], { width: 100, height: 50 }, { width: 640, height: 480 })).toEqual({
      minX: 0,
      minY: 0,
      maxX: 640,
      maxY: 480,
      width: 640,
      height: 480,
    });

    // Center-on-node transform places node center exactly at viewport center
    const w1 = DSA_TRACK.mindmap.nodes[0];
    const centered = computeCenterOnNodeTransform(w1, DSA_TRACK.mindmap.nodeSize.height, 800, 600, 1.2);
    expect(w1.cx * 1.2 + centered.x).toBeCloseTo(400, 5);
    expect((w1.y + DSA_TRACK.mindmap.nodeSize.height / 2) * 1.2 + centered.y).toBeCloseTo(300, 5);
  });

  it('finds directional neighbors for keyboard DAG navigation', () => {
    const summary = buildRoadmapBoardSummary(DSA_TRACK, {}, [], 'en');
    // From W1 (top center), down moves to W2
    expect(findNextNodeInDirection(summary.nodes, 1, 'down')).toBe(2);
    // From W4 (middle of W3/W4/W5 row), left moves to W3 and right moves to W5
    expect(findNextNodeInDirection(summary.nodes, 4, 'left')).toBe(3);
    expect(findNextNodeInDirection(summary.nodes, 4, 'right')).toBe(5);
    expect(findNextNodeInDirection(summary.nodes, 1, 'up')).toBeNull();
  });
});

describe('filterRoadmapItems & pickRandomUnsolvedItem', () => {
  it('filters by breakdown key, rating status, week, and search query', () => {
    const w1Items = DSA_TRACK.items.filter((i) => i.week === 1);
    const progress: Record<string, ProblemProgress> = {
      [w1Items[0].id]: applyRating(undefined, 'green', '2026-12-20'),
      [w1Items[1].id]: applyRating(undefined, 'yellow', '2026-12-20'),
    };

    expect(hasActiveBoardFilter(null)).toBe(false);
    expect(hasActiveBoardFilter({ search: '   ' })).toBe(false);
    expect(hasActiveBoardFilter({ breakdownKey: 'Easy' })).toBe(true);

    expect(
      filterRoadmapItems(DSA_TRACK.items, progress, { week: 1, status: 'yellow' }, 'difficulty').map(
        (i) => i.id,
      ),
    ).toEqual([w1Items[1].id]);

    const searchTarget = w1Items[0].title;
    expect(
      filterRoadmapItems(DSA_TRACK.items, progress, { search: searchTarget.toLowerCase() }, 'difficulty'),
    ).toContain(w1Items[0]);

    // System Design exerciseType filter
    const sdMocks = filterRoadmapItems(
      SYSTEM_DESIGN_TRACK.items,
      {},
      { breakdownKey: 'mock' },
      'exerciseType',
    );
    expect(sdMocks.length).toBeGreaterThan(0);
    expect(sdMocks.every((i) => i.kind === 'design' && i.exerciseType === 'mock')).toBe(true);
  });

  it('picks deterministically with rng injection and handles all-solved edge case', () => {
    const subset = DSA_TRACK.items.slice(0, 3);
    const progress: Record<string, ProblemProgress> = {
      [subset[0].id]: applyRating(undefined, 'green', '2026-12-20'),
      [subset[1].id]: applyRating(undefined, 'yellow', '2026-12-20'),
    };

    // includeInProgress = true (default): eligible = [subset[1], subset[2]]
    expect(pickRandomUnsolvedItem(subset, progress, { rng: () => 0 })?.id).toBe(subset[1].id);
    expect(pickRandomUnsolvedItem(subset, progress, { rng: () => 0.99 })?.id).toBe(subset[2].id);

    // includeInProgress = false: eligible = [subset[2]] only
    expect(
      pickRandomUnsolvedItem(subset, progress, { includeInProgress: false, rng: () => 0 })?.id,
    ).toBe(subset[2].id);

    // All solved returns null
    const allSolved: Record<string, ProblemProgress> = {
      [subset[0].id]: applyRating(undefined, 'green', '2026-12-20'),
      [subset[1].id]: applyRating(undefined, 'green', '2026-12-20'),
      [subset[2].id]: applyRating(undefined, 'green', '2026-12-20'),
    };
    expect(pickRandomUnsolvedItem(subset, allSolved, { rng: () => 0.5 })).toBeNull();

    // Respects filter returning null when filtered pool is solved
    expect(
      pickRandomUnsolvedItem(subset, progress, {
        filter: { status: 'green' },
        rng: () => 0,
      }),
    ).toBeNull();
  });
});
