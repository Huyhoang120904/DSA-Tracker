import {
  Language,
  MasteryRating,
  MindmapNodeLayout,
  ProblemProgress,
  StudyItem,
} from '@/data/types';
import { TrackRuntime } from '@/tracks/types';
import { isDesignProblem, isLabExercise } from './studyItem';

export type RingMetricMode = 'mastered' | 'attempted';
export type NodeStatus = 'mastered' | 'in-progress' | 'needs-review' | 'untouched';
export type BreakdownDimension = 'difficulty' | 'exerciseType' | 'kind';
export type BreakdownTone = 'green' | 'yellow' | 'red' | 'primary' | 'neutral';

export interface RoadmapMasteryCounts {
  mastered: number;
  review: number;
  weak: number;
  untouched: number;
  attempted: number;
  total: number;
  pctMastered: number;
  pctAttempted: number;
}

export interface RoadmapNodeProgress extends RoadmapMasteryCounts {
  week: number;
  phaseId: number;
  title: string;
  fullTitle: string;
  cx: number;
  y: number;
  x: number;
  width: number;
  height: number;
  status: NodeStatus;
  theoryDone: boolean;
  prerequisites: number[];
  unlocks: number[];
  items: StudyItem[];
}

export interface RoadmapRingStats extends RoadmapMasteryCounts {
  mode: RingMetricMode;
  value: number;
  pct: number;
}

export interface RoadmapBreakdownRow extends RoadmapMasteryCounts {
  key: string;
  dimension: BreakdownDimension;
  label: string;
  tone: BreakdownTone;
}

export interface RoadmapBreakdown {
  dimension: BreakdownDimension;
  rows: RoadmapBreakdownRow[];
}

export interface RoadmapEdgeGeometry {
  key: string;
  from: number;
  to: number;
  pathD: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
}

export interface RoadmapBoardBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface RoadmapTransform {
  x: number;
  y: number;
  scale: number;
}

export interface RoadmapBoardFilter {
  breakdownKey?: string | null;
  breakdownDimension?: BreakdownDimension | null;
  status?: MasteryRating | null;
  week?: number | null;
  search?: string | null;
}

export interface RoadmapBoardSummary {
  nodes: RoadmapNodeProgress[];
  edges: RoadmapEdgeGeometry[];
  bounds: RoadmapBoardBounds;
  viewBox: { width: number; height: number };
  nodeSize: { width: number; height: number };
  overall: RoadmapMasteryCounts;
  ringMastered: RoadmapRingStats;
  ringAttempted: RoadmapRingStats;
  breakdown: RoadmapBreakdown;
}

export interface FitTransformOptions {
  padding?: number;
  minScale?: number;
  maxScale?: number;
}

export interface PickRandomUnsolvedOptions {
  filter?: RoadmapBoardFilter | null;
  dimension?: BreakdownDimension;
  rng?: () => number;
  /** Default `true`: treats only green as solved (yellow/red/none are eligible). */
  includeInProgress?: boolean;
}

const DIFFICULTY_ORDER = ['Easy', 'Medium', 'Hard'] as const;
const EXERCISE_TYPE_ORDER = ['drill', 'design', 'lab', 'incident', 'mock'] as const;

const DEFAULT_BREAKDOWN_LABELS: Record<Language, Record<string, string>> = {
  en: {
    Easy: 'Easy',
    Medium: 'Medium',
    Hard: 'Hard',
    drill: 'Drill',
    design: 'Design',
    lab: 'Lab',
    incident: 'Incident',
    mock: 'Mock',
  },
  vi: {
    Easy: 'Dễ',
    Medium: 'Trung bình',
    Hard: 'Khó',
    drill: 'Drill',
    design: 'Thiết kế',
    lab: 'Lab',
    incident: 'Sự cố',
    mock: 'Mock',
  },
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function titleCase(raw: string): string {
  if (!raw) return raw;
  return raw
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getBreakdownTone(dimension: BreakdownDimension, key: string): BreakdownTone {
  if (dimension === 'difficulty') {
    if (key === 'Easy') return 'green';
    if (key === 'Medium') return 'yellow';
    if (key === 'Hard') return 'red';
    return 'neutral';
  }
  if (dimension === 'exerciseType') {
    if (key === 'drill') return 'green';
    if (key === 'design') return 'primary';
    if (key === 'lab') return 'primary';
    if (key === 'incident') return 'red';
    if (key === 'mock') return 'yellow';
    return 'neutral';
  }
  return 'neutral';
}

function getItemExerciseType(item: StudyItem): string | undefined {
  if (isDesignProblem(item) || isLabExercise(item)) {
    return item.exerciseType;
  }
  const maybe = (item as unknown as { exerciseType?: unknown }).exerciseType;
  return typeof maybe === 'string' && maybe.trim().length > 0 ? maybe : undefined;
}

function getItemKind(item: StudyItem): string | undefined {
  const maybe = (item as unknown as { kind?: unknown }).kind;
  return typeof maybe === 'string' && maybe.trim().length > 0 ? maybe : undefined;
}

function getItemDifficulty(item: StudyItem): string | undefined {
  const maybe = (item as unknown as { difficulty?: unknown }).difficulty;
  return typeof maybe === 'string' && maybe.trim().length > 0 ? maybe : undefined;
}

/**
 * Computes deduplicated G/Y/R mastery counts and rounded percentages for a set of items.
 */
export function computeMasteryCounts(
  items: readonly StudyItem[],
  progress: Readonly<Record<string, ProblemProgress>>,
): RoadmapMasteryCounts {
  const seen = new Set<string>();
  let mastered = 0;
  let review = 0;
  let weak = 0;
  let untouched = 0;

  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const rating: MasteryRating = progress[item.id]?.rating ?? 'none';
    if (rating === 'green') mastered++;
    else if (rating === 'yellow') review++;
    else if (rating === 'red') weak++;
    else untouched++;
  }

  const total = mastered + review + weak + untouched;
  const attempted = mastered + review + weak;
  return {
    mastered,
    review,
    weak,
    untouched,
    attempted,
    total,
    pctMastered: total > 0 ? Math.round((mastered / total) * 100) : 0,
    pctAttempted: total > 0 ? Math.round((attempted / total) * 100) : 0,
  };
}

/**
 * Derives a single accessible node status from its G/Y/R mastery counts.
 */
export function resolveNodeStatus(counts: RoadmapMasteryCounts): NodeStatus {
  if (counts.total > 0 && counts.mastered === counts.total) return 'mastered';
  if (counts.weak > 0) return 'needs-review';
  if (counts.attempted > 0) return 'in-progress';
  return 'untouched';
}

/**
 * Produces ring stats for either `'mastered'` (green/total) or `'attempted'` (G+Y+R/total).
 */
export function computeRingStats(
  counts: RoadmapMasteryCounts,
  mode: RingMetricMode,
): RoadmapRingStats {
  const value = mode === 'attempted' ? counts.attempted : counts.mastered;
  const pct = mode === 'attempted' ? counts.pctAttempted : counts.pctMastered;
  return { ...counts, mode, value, pct };
}

/**
 * Detects the best breakdown dimension purely from item fields (no track-specific imports):
 * - Items with `exerciseType` (e.g. System Design) -> `'exerciseType'` (`drill`/`design`/`mock`)
 * - DSA-style items with `difficulty` and `kind` absent or `'dsa'` -> `'difficulty'` (`Easy`/`Medium`/`Hard`)
 * - Future tracks with custom `kind` values (e.g. DevOps `lab`/`incident`) -> `'kind'`
 */
export function detectBreakdownDimension(items: readonly StudyItem[]): BreakdownDimension {
  if (items.length === 0) return 'difficulty';

  const hasExerciseType = items.some((item) => getItemExerciseType(item) !== undefined);
  if (hasExerciseType) return 'exerciseType';

  const kinds = new Set<string>();
  let allHaveDifficulty = true;
  for (const item of items) {
    const kind = getItemKind(item);
    if (kind !== undefined) kinds.add(kind);
    if (getItemDifficulty(item) === undefined) allHaveDifficulty = false;
  }

  const hasCustomKind = Array.from(kinds).some((k) => k !== 'dsa');
  if (hasCustomKind) return 'kind';
  if (allHaveDifficulty) return 'difficulty';
  if (kinds.size > 0) return 'kind';
  return 'difficulty';
}

/**
 * Extracts the grouping key for an item under the chosen breakdown dimension.
 */
export function getItemBreakdownKey(item: StudyItem, dimension: BreakdownDimension): string {
  if (dimension === 'exerciseType') {
    return getItemExerciseType(item) ?? getItemKind(item) ?? getItemDifficulty(item) ?? 'other';
  }
  if (dimension === 'kind') {
    return getItemKind(item) ?? getItemDifficulty(item) ?? 'other';
  }
  return getItemDifficulty(item) ?? getItemKind(item) ?? 'other';
}

function sortBreakdownKeys(keys: string[], dimension: BreakdownDimension): string[] {
  const preferred: readonly string[] =
    dimension === 'difficulty'
      ? DIFFICULTY_ORDER
      : dimension === 'exerciseType'
        ? EXERCISE_TYPE_ORDER
        : [];
  const rank = new Map<string, number>();
  preferred.forEach((key, idx) => rank.set(key, idx));

  return [...keys].sort((a, b) => {
    const ra = rank.get(a);
    const rb = rank.get(b);
    if (ra !== undefined && rb !== undefined) return ra - rb;
    if (ra !== undefined) return -1;
    if (rb !== undefined) return 1;
    return a.localeCompare(b);
  });
}

/**
 * Computes dynamic breakdown rows for any track runtime.
 */
export function computeTrackBreakdown(
  items: readonly StudyItem[],
  progress: Readonly<Record<string, ProblemProgress>>,
  lang: Language = 'en',
  customLabels?: Readonly<Record<string, string>>,
): RoadmapBreakdown {
  const dimension = detectBreakdownDimension(items);
  const buckets = new Map<string, StudyItem[]>();
  const seen = new Set<string>();

  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const key = getItemBreakdownKey(item, dimension);
    const list = buckets.get(key);
    if (list) list.push(item);
    else buckets.set(key, [item]);
  }

  const orderedKeys = sortBreakdownKeys(Array.from(buckets.keys()), dimension);
  const defaults = DEFAULT_BREAKDOWN_LABELS[lang] ?? DEFAULT_BREAKDOWN_LABELS.en;

  const rows: RoadmapBreakdownRow[] = orderedKeys.map((key) => {
    const bucketItems = buckets.get(key) ?? [];
    const counts = computeMasteryCounts(bucketItems, progress);
    return {
      key,
      dimension,
      label: customLabels?.[key] ?? defaults[key] ?? titleCase(key),
      tone: getBreakdownTone(dimension, key),
      ...counts,
    };
  });

  return { dimension, rows };
}

/**
 * Computes curved bezier edge path & anchor coordinates mirroring RoadmapMindmap conventions.
 */
export function computeEdgePath(
  from: MindmapNodeLayout,
  to: MindmapNodeLayout,
  nodeSize: { width: number; height: number },
  options?: { trackId?: string },
): { pathD: string; start: { x: number; y: number }; end: { x: number; y: number } } {
  const halfW = nodeSize.width / 2;
  const h = nodeSize.height;
  const isDsaTrack = options?.trackId === 'dsa';

  // Dedicated left-gutter curve for DSA W7 -> W15 so it never crosses W9/W12/W13
  if (isDsaTrack && from.week === 7 && to.week === 15) {
    const start = { x: from.cx - halfW + 22, y: from.y + h };
    const end = { x: to.cx - halfW, y: to.y + h / 2 };
    return {
      pathD: `M ${start.x} ${start.y} C ${start.x} ${start.y + 340}, ${start.x} ${end.y}, ${end.x} ${end.y}`,
      start,
      end,
    };
  }

  // Dedicated right-lane curve for DSA W8 -> W11 so it routes cleanly right of W10
  if (isDsaTrack && from.week === 8 && to.week === 11) {
    const start = { x: from.cx - 12, y: from.y + h };
    const end = { x: to.cx + halfW - 22, y: to.y };
    return {
      pathD: `M ${start.x} ${start.y} C ${start.x} ${start.y + 95}, ${start.x} ${end.y - 40}, ${end.x} ${end.y}`,
      start,
      end,
    };
  }

  const start = { x: from.cx, y: from.y + h };
  const end = { x: to.cx, y: to.y };
  const midY = start.y + (end.y - start.y) * 0.5;
  return {
    pathD: `M ${start.x} ${start.y} C ${start.x} ${midY}, ${end.x} ${midY}, ${end.x} ${end.y}`,
    start,
    end,
  };
}

/**
 * Computes all drawable DAG edges, skipping any edge that references a missing node.
 */
export function computeBoardEdges(
  nodes: readonly MindmapNodeLayout[],
  edges: readonly { from: number; to: number }[],
  nodeSize: { width: number; height: number },
  options?: { trackId?: string },
): RoadmapEdgeGeometry[] {
  const byWeek = new Map<number, MindmapNodeLayout>();
  for (const node of nodes) {
    byWeek.set(node.week, node);
  }

  const result: RoadmapEdgeGeometry[] = [];
  for (const edge of edges) {
    const fromNode = byWeek.get(edge.from);
    const toNode = byWeek.get(edge.to);
    if (!fromNode || !toNode) continue;
    const { pathD, start, end } = computeEdgePath(fromNode, toNode, nodeSize, options);
    result.push({
      key: `${edge.from}-${edge.to}`,
      from: edge.from,
      to: edge.to,
      pathD,
      start,
      end,
    });
  }
  return result;
}

/**
 * Computes the bounding box enclosing all mindmap node cards plus symmetric padding.
 */
export function computeBoardBounds(
  nodes: readonly MindmapNodeLayout[],
  nodeSize: { width: number; height: number },
  fallbackViewBox: { width: number; height: number } = { width: 760, height: 1100 },
  padding = 32,
): RoadmapBoardBounds {
  if (nodes.length === 0) {
    return {
      minX: 0,
      minY: 0,
      maxX: fallbackViewBox.width,
      maxY: fallbackViewBox.height,
      width: Math.max(1, fallbackViewBox.width),
      height: Math.max(1, fallbackViewBox.height),
    };
  }

  const halfW = nodeSize.width / 2;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    const left = node.cx - halfW;
    const right = node.cx + halfW;
    const top = node.y;
    const bottom = node.y + nodeSize.height;
    if (left < minX) minX = left;
    if (right > maxX) maxX = right;
    if (top < minY) minY = top;
    if (bottom > maxY) maxY = bottom;
  }

  minX -= padding;
  minY -= padding;
  maxX += padding;
  maxY += padding;

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

/**
 * Computes a centered fit-to-screen `{ x, y, scale }` pan/zoom transform for a viewport.
 */
export function computeFitTransform(
  bounds: RoadmapBoardBounds,
  viewportWidth: number,
  viewportHeight: number,
  options?: FitTransformOptions,
): RoadmapTransform {
  if (
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(viewportHeight) ||
    viewportWidth <= 0 ||
    viewportHeight <= 0 ||
    bounds.width <= 0 ||
    bounds.height <= 0
  ) {
    return { x: 0, y: 0, scale: 1 };
  }

  const padding = Math.max(0, options?.padding ?? 32);
  const minScale = options?.minScale ?? 0.25;
  const maxScale = options?.maxScale ?? 1.0;

  const availW = Math.max(1, viewportWidth - padding * 2);
  const availH = Math.max(1, viewportHeight - padding * 2);
  const rawScale = Math.min(availW / bounds.width, availH / bounds.height);
  const scale = clamp(rawScale, minScale, maxScale);

  const x = (viewportWidth - bounds.width * scale) / 2 - bounds.minX * scale;
  const y = (viewportHeight - bounds.height * scale) / 2 - bounds.minY * scale;

  return { x, y, scale };
}

/**
 * Computes a transform that centers a specific node card inside the viewport at `scale`.
 */
export function computeCenterOnNodeTransform(
  node: Pick<MindmapNodeLayout, 'cx' | 'y'> & { height?: number },
  nodeHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  scale = 1,
): RoadmapTransform {
  const h = node.height ?? nodeHeight;
  const centerY = node.y + h / 2;
  return {
    x: viewportWidth / 2 - node.cx * scale,
    y: viewportHeight / 2 - centerY * scale,
    scale,
  };
}

/**
 * Spatial keyboard-navigation helper: finds the best neighboring node in the arrow direction.
 */
export function findNextNodeInDirection(
  nodes: readonly Pick<RoadmapNodeProgress, 'week' | 'cx' | 'y' | 'height'>[],
  currentWeek: number,
  direction: 'up' | 'down' | 'left' | 'right',
): number | null {
  const current = nodes.find((n) => n.week === currentWeek);
  if (!current) return nodes[0]?.week ?? null;

  const currY = current.y + current.height / 2;
  let bestWeek: number | null = null;
  let bestScore = Infinity;

  for (const candidate of nodes) {
    if (candidate.week === currentWeek) continue;
    const dx = candidate.cx - current.cx;
    const dy = candidate.y + candidate.height / 2 - currY;

    const primary =
      direction === 'right'
        ? dx
        : direction === 'left'
          ? -dx
          : direction === 'down'
            ? dy
            : -dy;
    if (primary <= 4) continue;

    const secondary = direction === 'left' || direction === 'right' ? Math.abs(dy) : Math.abs(dx);
    const score = primary + secondary * 1.8;
    if (score < bestScore) {
      bestScore = score;
      bestWeek = candidate.week;
    }
  }

  return bestWeek;
}

/**
 * Returns true if any roadmap board filter field is currently active.
 */
export function hasActiveBoardFilter(filter?: RoadmapBoardFilter | null): boolean {
  if (!filter) return false;
  return Boolean(
    filter.breakdownKey ||
      filter.status ||
      (filter.week !== null && filter.week !== undefined) ||
      (filter.search && filter.search.trim().length > 0),
  );
}

/**
 * Pure item filter respecting active breakdown category, mastery rating, week, and search query.
 */
export function filterRoadmapItems(
  items: readonly StudyItem[],
  progress: Readonly<Record<string, ProblemProgress>>,
  filter: RoadmapBoardFilter | null | undefined,
  dimension: BreakdownDimension = 'difficulty',
): StudyItem[] {
  if (!filter || !hasActiveBoardFilter(filter)) {
    return [...items];
  }

  const effectiveDim = filter.breakdownDimension ?? dimension;
  const query = filter.search?.trim().toLowerCase() ?? '';

  return items.filter((item) => {
    if (filter.week !== null && filter.week !== undefined && item.week !== filter.week) {
      return false;
    }
    if (filter.breakdownKey && getItemBreakdownKey(item, effectiveDim) !== filter.breakdownKey) {
      return false;
    }
    if (filter.status) {
      const rating: MasteryRating = progress[item.id]?.rating ?? 'none';
      if (rating !== filter.status) return false;
    }
    if (query) {
      const haystack = `${item.title} ${item.pattern} ${item.topic}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

/**
 * Picks a random unsolved item matching active filters. Supports deterministic `rng` injection.
 * Returns `null` when all matching items are already solved (or the filter matches nothing).
 */
export function pickRandomUnsolvedItem(
  items: readonly StudyItem[],
  progress: Readonly<Record<string, ProblemProgress>>,
  options?: PickRandomUnsolvedOptions,
): StudyItem | null {
  const dimension = options?.dimension ?? detectBreakdownDimension(items);
  const includeInProgress = options?.includeInProgress ?? true;
  const rng = options?.rng ?? Math.random;

  const filtered = filterRoadmapItems(items, progress, options?.filter, dimension);
  const pool = filtered.filter((item) => {
    const rating: MasteryRating = progress[item.id]?.rating ?? 'none';
    return includeInProgress ? rating !== 'green' : rating === 'none';
  });

  if (pool.length === 0) return null;
  const index = clamp(Math.floor(rng() * pool.length), 0, pool.length - 1);
  return pool[index];
}

/**
 * Builds the complete track-agnostic roadmap board snapshot for rendering canvas, drawer, and sidebar.
 * Zero static track imports — reads strictly from the supplied `TrackRuntime`.
 */
export function buildRoadmapBoardSummary(
  track: TrackRuntime,
  progress: Readonly<Record<string, ProblemProgress>>,
  completedTheoryWeeks: readonly number[],
  lang: Language,
  breakdownLabels?: Readonly<Record<string, string>>,
): RoadmapBoardSummary {
  const theoryDoneSet = new Set(completedTheoryWeeks);
  const { viewBox, nodeSize, nodes: layoutNodes, edges: layoutEdges } = track.mindmap;
  const halfW = nodeSize.width / 2;

  const nodes: RoadmapNodeProgress[] = layoutNodes.map((layout) => {
    const items = track.getItemsForWeek(layout.week);
    const counts = computeMasteryCounts(items, progress);
    const theory = track.getWeekTheory(layout.week);
    const meta = track.localizeWeek(track.getWeekMeta(layout.week), lang);
    const phase = track.getPhaseForWeek(layout.week);

    return {
      week: layout.week,
      phaseId: phase.id,
      title: theory.shortLabel[lang],
      fullTitle: meta.title,
      cx: layout.cx,
      y: layout.y,
      x: layout.cx - halfW,
      width: nodeSize.width,
      height: nodeSize.height,
      status: resolveNodeStatus(counts),
      theoryDone: theoryDoneSet.has(layout.week),
      prerequisites: [...theory.prerequisites],
      unlocks: track.getDirectUnlockedWeeks(layout.week),
      items,
      ...counts,
    };
  });

  const edges = computeBoardEdges(layoutNodes, layoutEdges, nodeSize, { trackId: track.id });
  const bounds = computeBoardBounds(layoutNodes, nodeSize, viewBox);
  const overall = computeMasteryCounts(track.items, progress);
  const ringMastered = computeRingStats(overall, 'mastered');
  const ringAttempted = computeRingStats(overall, 'attempted');
  const breakdown = computeTrackBreakdown(track.items, progress, lang, breakdownLabels);

  return {
    nodes,
    edges,
    bounds,
    viewBox,
    nodeSize,
    overall,
    ringMastered,
    ringAttempted,
    breakdown,
  };
}
