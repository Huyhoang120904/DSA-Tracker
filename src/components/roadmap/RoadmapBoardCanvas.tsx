import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Circle,
  FilterX,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { Language, ProblemProgress } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { stripInlineMarkdown } from '@/lib/inlineMarkdown';
import {
  BreakdownDimension,
  NodeStatus,
  RoadmapBoardFilter,
  RoadmapBoardSummary,
  RoadmapNodeProgress,
  RoadmapTransform,
  computeCenterOnNodeTransform,
  computeFitTransform,
  filterRoadmapItems,
  findNextNodeInDirection,
  hasActiveBoardFilter,
} from '@/lib/roadmapBoard';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { useTrack } from '@/tracks/TrackContext';

const MIN_SCALE = 0.45;
const MAX_SCALE = 1.8;
const ZOOM_STEP = 0.15;
const DEFAULT_FIT_PADDING = 16;
const DEFAULT_TRANSFORM: RoadmapTransform = { x: 0, y: 0, scale: 0.72 };

export interface RoadmapBoardCanvasProps {
  summary: RoadmapBoardSummary;
  progress: Readonly<Record<string, ProblemProgress>>;
  selectedWeek: number | null;
  highlightedWeek?: number | null;
  focusRequestToken?: number;
  filter?: RoadmapBoardFilter | null;
  breakdownDimension?: BreakdownDimension;
  activeFilterLabel?: string | null;
  showLabels?: boolean;
  lang: Language;
  onSelectNode: (week: number) => void;
  onClearSelection?: () => void;
  onResetFilters?: () => void;
  className?: string;
}

function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

function getStatusVisual(status: NodeStatus, copy: ReturnType<typeof getCopy>['roadmapBoard']) {
  switch (status) {
    case 'mastered':
      return {
        label: copy.status.mastered,
        Icon: CheckCircle2,
        textClass: 'text-status-green-text',
        badgeClass: 'bg-status-green-soft text-status-green-text border-status-green/35',
      };
    case 'needs-review':
      return {
        label: copy.status.needsReview,
        Icon: RotateCcw,
        textClass: 'text-status-red-text',
        badgeClass: 'bg-status-red-soft text-status-red-text border-status-red/35',
      };
    case 'in-progress':
      return {
        label: copy.status.inProgress,
        Icon: AlertTriangle,
        textClass: 'text-status-yellow-text',
        badgeClass: 'bg-status-yellow-soft text-status-yellow-text border-status-yellow/35',
      };
    default:
      return {
        label: copy.status.untouched,
        Icon: Circle,
        textClass: 'text-muted-foreground',
        badgeClass: 'bg-surface-elevated text-muted-foreground border-border',
      };
  }
}

function SegmentedMasteryBar({
  mastered,
  review,
  weak,
  total,
  label,
  className,
}: {
  mastered: number;
  review: number;
  weak: number;
  total: number;
  label: string;
  className?: string;
}) {
  const denom = Math.max(1, total);
  const gPct = (mastered / denom) * 100;
  const yPct = (review / denom) * 100;
  const rPct = (weak / denom) * 100;

  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'flex h-1.5 w-full gap-px overflow-hidden rounded-full bg-surface-elevated',
        className,
      )}
    >
      {mastered > 0 ? (
        <span className="h-full bg-status-green" style={{ width: `${gPct}%` }} />
      ) : null}
      {review > 0 ? (
        <span className="h-full bg-status-yellow" style={{ width: `${yPct}%` }} />
      ) : null}
      {weak > 0 ? (
        <span className="h-full bg-status-red" style={{ width: `${rPct}%` }} />
      ) : null}
    </div>
  );
}

export function RoadmapBoardCanvas({
  summary,
  progress,
  selectedWeek,
  highlightedWeek = null,
  focusRequestToken = 0,
  filter = null,
  breakdownDimension,
  activeFilterLabel = null,
  showLabels = true,
  lang,
  onSelectNode,
  onClearSelection,
  onResetFilters,
  className,
}: RoadmapBoardCanvasProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const rb = copy.roadmapBoard;
  const prefersReduced = Boolean(useReducedMotion());
  const rawMarkerId = React.useId();
  const markerPrefix = React.useMemo(() => rawMarkerId.replace(/[^a-zA-Z0-9_-]/g, ''), [rawMarkerId]);

  const viewportRef = React.useRef<HTMLDivElement>(null);
  const nodeRefs = React.useRef<Map<number, HTMLButtonElement>>(new Map());
  const pointersRef = React.useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragOriginRef = React.useRef<{
    clientX: number;
    clientY: number;
    tx: number;
    ty: number;
  } | null>(null);
  const pinchOriginRef = React.useRef<{
    distance: number;
    scale: number;
    worldX: number;
    worldY: number;
  } | null>(null);
  const hasFittedTrackRef = React.useRef<string | null>(null);
  const lastFocusKeyRef = React.useRef<string | null>(null);
  const nodeByWeekRef = React.useRef<Map<number, RoadmapNodeProgress>>(new Map());

  const [transform, setTransform] = React.useState<RoadmapTransform>(DEFAULT_TRANSFORM);
  const [isDragging, setIsDragging] = React.useState(false);
  const [hoveredWeek, setHoveredWeek] = React.useState<number | null>(null);
  const [focusedWeek, setFocusedWeek] = React.useState<number | null>(null);
  const [rovingWeek, setRovingWeek] = React.useState<number | null>(
    selectedWeek ?? highlightedWeek ?? summary.nodes[0]?.week ?? null,
  );

  const effectiveDimension = breakdownDimension ?? summary.breakdown.dimension;
  const hasFilter = hasActiveBoardFilter(filter);

  const nodeByWeek = React.useMemo(() => {
    const map = new Map<number, RoadmapNodeProgress>();
    for (const node of summary.nodes) {
      map.set(node.week, node);
    }
    return map;
  }, [summary.nodes]);
  nodeByWeekRef.current = nodeByWeek;

  const nodeMatchCount = React.useMemo(() => {
    const map = new Map<number, number>();
    if (!hasFilter) {
      for (const node of summary.nodes) {
        map.set(node.week, node.items.length);
      }
      return map;
    }
    for (const node of summary.nodes) {
      const hits = filterRoadmapItems(node.items, progress, filter, effectiveDimension);
      map.set(node.week, hits.length);
    }
    return map;
  }, [hasFilter, summary.nodes, progress, filter, effectiveDimension]);

  const totalMatchingItems = React.useMemo(() => {
    let total = 0;
    for (const count of nodeMatchCount.values()) {
      total += count;
    }
    return total;
  }, [nodeMatchCount]);

  // Keep roving tabIndex anchored to a valid node in the current track.
  React.useEffect(() => {
    if (selectedWeek !== null && nodeByWeek.has(selectedWeek)) {
      setRovingWeek(selectedWeek);
      return;
    }
    if (highlightedWeek !== null && nodeByWeek.has(highlightedWeek)) {
      setRovingWeek(highlightedWeek);
      return;
    }
    if (rovingWeek === null || !nodeByWeek.has(rovingWeek)) {
      setRovingWeek(summary.nodes[0]?.week ?? null);
    }
  }, [selectedWeek, highlightedWeek, rovingWeek, nodeByWeek, summary.nodes]);

  const fitToViewport = React.useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const width = el.clientWidth;
    const height = el.clientHeight;
    if (width <= 0 || height <= 0) return;
    const fitted = computeFitTransform(summary.bounds, width, height, {
      padding: DEFAULT_FIT_PADDING,
      minScale: MIN_SCALE,
      maxScale: 1.05,
    });
    setTransform(fitted);
  }, [summary.bounds]);

  // Auto-fit once per track load and whenever viewport first acquires non-zero dimensions.
  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const el = viewportRef.current;
    if (!el) return undefined;

    const tryInitialFit = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0 && hasFittedTrackRef.current !== track.id) {
        hasFittedTrackRef.current = track.id;
        fitToViewport();
      }
    };

    tryInitialFit();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => {
      tryInitialFit();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [track.id, fitToViewport]);

  const centerOnNode = React.useCallback((week: number, minScale = 0.85) => {
    const el = viewportRef.current;
    const node = nodeByWeekRef.current.get(week);
    if (!el || !node || el.clientWidth <= 0 || el.clientHeight <= 0) return;
    setTransform((prev) => {
      const nextScale = clampScale(Math.max(prev.scale, minScale));
      return computeCenterOnNodeTransform(
        node,
        node.height,
        el.clientWidth,
        el.clientHeight,
        nextScale,
      );
    });
  }, []);

  // Smoothly auto-pan/center only when a new highlight/focus request arrives.
  React.useEffect(() => {
    if (highlightedWeek === null) {
      lastFocusKeyRef.current = null;
      return;
    }
    const key = `${track.id}:${highlightedWeek}:${focusRequestToken}`;
    if (key === lastFocusKeyRef.current) return;
    lastFocusKeyRef.current = key;
    centerOnNode(highlightedWeek, focusRequestToken > 0 ? 0.9 : 0.85);
  }, [track.id, highlightedWeek, focusRequestToken, centerOnNode]);

  const zoomAtPoint = React.useCallback(
    (nextScaleRaw: number, clientX?: number, clientY?: number) => {
      const el = viewportRef.current;
      const nextScale = clampScale(nextScaleRaw);
      setTransform((prev) => {
        if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) {
          return { ...prev, scale: nextScale };
        }
        const rect = el.getBoundingClientRect();
        const anchorX = clientX !== undefined ? clientX - rect.left : el.clientWidth / 2;
        const anchorY = clientY !== undefined ? clientY - rect.top : el.clientHeight / 2;
        const worldX = (anchorX - prev.x) / prev.scale;
        const worldY = (anchorY - prev.y) / prev.scale;
        return {
          scale: nextScale,
          x: anchorX - worldX * nextScale,
          y: anchorY - worldY * nextScale,
        };
      });
    },
    [],
  );

  const handleZoomIn = React.useCallback(() => {
    setTransform((prev) => {
      const nextScale = clampScale(Math.round((prev.scale + ZOOM_STEP) * 100) / 100);
      const el = viewportRef.current;
      if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) {
        return { ...prev, scale: nextScale };
      }
      const cx = el.clientWidth / 2;
      const cy = el.clientHeight / 2;
      const worldX = (cx - prev.x) / prev.scale;
      const worldY = (cy - prev.y) / prev.scale;
      return { scale: nextScale, x: cx - worldX * nextScale, y: cy - worldY * nextScale };
    });
  }, []);

  const handleZoomOut = React.useCallback(() => {
    setTransform((prev) => {
      const nextScale = clampScale(Math.round((prev.scale - ZOOM_STEP) * 100) / 100);
      const el = viewportRef.current;
      if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) {
        return { ...prev, scale: nextScale };
      }
      const cx = el.clientWidth / 2;
      const cy = el.clientHeight / 2;
      const worldX = (cx - prev.x) / prev.scale;
      const worldY = (cy - prev.y) / prev.scale;
      return { scale: nextScale, x: cx - worldX * nextScale, y: cy - worldY * nextScale };
    });
  }, []);

  // Attach non-passive wheel listener for smooth cursor-anchored zoom without scrolling the page.
  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.09 : 1 / 1.09;
      setTransform((prev) => {
        const nextScale = clampScale(prev.scale * factor);
        const rect = el.getBoundingClientRect();
        const anchorX = event.clientX - rect.left;
        const anchorY = event.clientY - rect.top;
        const worldX = (anchorX - prev.x) / prev.scale;
        const worldY = (anchorY - prev.y) / prev.scale;
        return {
          scale: nextScale,
          x: anchorX - worldX * nextScale,
          y: anchorY - worldY * nextScale,
        };
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a, [data-canvas-ui]')) return;

    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);

    if (pointersRef.current.size === 1) {
      dragOriginRef.current = {
        clientX: event.clientX,
        clientY: event.clientY,
        tx: transform.x,
        ty: transform.y,
      };
      pinchOriginRef.current = null;
      setIsDragging(true);
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = event.currentTarget.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
      pinchOriginRef.current = {
        distance: Math.max(1, dist),
        scale: transform.scale,
        worldX: (midX - transform.x) / transform.scale,
        worldY: (midY - transform.y) / transform.scale,
      };
      dragOriginRef.current = null;
      setIsDragging(true);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size === 2 && pinchOriginRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = event.currentTarget.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
      const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
      const origin = pinchOriginRef.current;
      const nextScale = clampScale(origin.scale * (dist / origin.distance));
      setTransform({
        scale: nextScale,
        x: midX - origin.worldX * nextScale,
        y: midY - origin.worldY * nextScale,
      });
      return;
    }

    if (pointersRef.current.size === 1 && dragOriginRef.current) {
      const origin = dragOriginRef.current;
      const dx = event.clientX - origin.clientX;
      const dy = event.clientY - origin.clientY;
      setTransform((prev) => ({
        ...prev,
        x: origin.tx + dx,
        y: origin.ty + dy,
      }));
    }
  };

  const endPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(event.pointerId)) {
      pointersRef.current.delete(event.pointerId);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
    if (pointersRef.current.size === 0) {
      dragOriginRef.current = null;
      pinchOriginRef.current = null;
      setIsDragging(false);
    } else if (pointersRef.current.size === 1) {
      const [remaining] = Array.from(pointersRef.current.values());
      dragOriginRef.current = {
        clientX: remaining.x,
        clientY: remaining.y,
        tx: transform.x,
        ty: transform.y,
      };
      pinchOriginRef.current = null;
    }
  };

  // Highlight prerequisite ancestor chain + direct unlocked dependents on hover/focus/select/random-pick.
  const activeWeek = hoveredWeek ?? focusedWeek ?? selectedWeek ?? highlightedWeek;

  const { highlightedNodes, activeEdges } = React.useMemo(() => {
    const nodesSet = new Set<number>();
    const edgesSet = new Set<string>();
    if (activeWeek === null || !nodeByWeek.has(activeWeek)) {
      return { highlightedNodes: nodesSet, activeEdges: edgesSet };
    }

    const prereqs = new Set(track.getPrerequisiteChain(activeWeek));
    const prereqWithActive = new Set(prereqs);
    prereqWithActive.add(activeWeek);

    const activeNode = nodeByWeek.get(activeWeek);
    nodesSet.add(activeWeek);
    for (const pw of prereqs) nodesSet.add(pw);
    if (activeNode) {
      for (const uw of activeNode.unlocks) nodesSet.add(uw);
    }

    for (const edge of summary.edges) {
      if (
        (prereqWithActive.has(edge.from) && prereqWithActive.has(edge.to)) ||
        edge.from === activeWeek
      ) {
        edgesSet.add(edge.key);
      }
    }

    return { highlightedNodes: nodesSet, activeEdges: edgesSet };
  }, [activeWeek, nodeByWeek, track, summary.edges]);

  const moveFocusToNode = (targetWeek: number) => {
    setRovingWeek(targetWeek);
    const btn = nodeRefs.current.get(targetWeek);
    if (btn) {
      btn.focus();
    }
    const el = viewportRef.current;
    const node = nodeByWeek.get(targetWeek);
    if (!el || !node) return;
    const left = node.x * transform.scale + transform.x;
    const right = (node.x + node.width) * transform.scale + transform.x;
    const top = node.y * transform.scale + transform.y;
    const bottom = (node.y + node.height) * transform.scale + transform.y;
    const pad = 48;
    if (left < pad || right > el.clientWidth - pad || top < pad || bottom > el.clientHeight - pad) {
      centerOnNode(targetWeek, transform.scale);
    }
  };

  const handleNodeKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    node: RoadmapNodeProgress,
  ) => {
    if (
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight'
    ) {
      event.preventDefault();
      let target: number | null = null;

      if (event.key === 'ArrowUp' && node.prerequisites.length > 0) {
        const candidates = node.prerequisites
          .map((w) => nodeByWeek.get(w))
          .filter((n): n is RoadmapNodeProgress => Boolean(n));
        if (candidates.length > 0) {
          candidates.sort((a, b) => Math.abs(a.cx - node.cx) - Math.abs(b.cx - node.cx));
          target = candidates[0].week;
        }
      } else if (event.key === 'ArrowDown' && node.unlocks.length > 0) {
        const candidates = node.unlocks
          .map((w) => nodeByWeek.get(w))
          .filter((n): n is RoadmapNodeProgress => Boolean(n));
        if (candidates.length > 0) {
          candidates.sort((a, b) => Math.abs(a.cx - node.cx) - Math.abs(b.cx - node.cx));
          target = candidates[0].week;
        }
      }

      if (target === null) {
        const dir =
          event.key === 'ArrowUp'
            ? 'up'
            : event.key === 'ArrowDown'
              ? 'down'
              : event.key === 'ArrowLeft'
                ? 'left'
                : 'right';
        target = findNextNodeInDirection(summary.nodes, node.week, dir);
      }

      if (target !== null) {
        moveFocusToNode(target);
      }
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      const roots = summary.nodes
        .filter((n) => n.prerequisites.length === 0)
        .sort((a, b) => a.week - b.week);
      const first = roots[0] ?? summary.nodes[0];
      if (first) moveFocusToNode(first.week);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      const sorted = [...summary.nodes].sort((a, b) => b.y - a.y || b.week - a.week);
      const last = sorted[0];
      if (last) moveFocusToNode(last.week);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectNode(node.week);
    }
  };

  const handleViewportKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      handleZoomIn();
      return;
    }
    if (event.key === '-' || event.key === '_') {
      event.preventDefault();
      handleZoomOut();
      return;
    }
    if (event.key === '0' || event.key === 'f' || event.key === 'F') {
      event.preventDefault();
      fitToViewport();
      return;
    }
    if (event.key === 'Escape') {
      if (selectedWeek !== null || highlightedWeek !== null) {
        event.preventDefault();
        onClearSelection?.();
      }
    }
  };

  const groupedMobilePhases = React.useMemo(() => {
    const assigned = new Set<number>();
    const sections = track.phases
      .map((phase) => {
        const phaseNodes = phase.weeks
          .map((w) => nodeByWeek.get(w))
          .filter((n): n is RoadmapNodeProgress => Boolean(n));
        for (const n of phaseNodes) assigned.add(n.week);
        return {
          id: String(phase.id),
          title: phase.title[lang],
          nodes: phaseNodes,
        };
      })
      .filter((s) => s.nodes.length > 0);

    const remaining = summary.nodes
      .filter((n) => !assigned.has(n.week))
      .sort((a, b) => a.week - b.week);

    if (remaining.length > 0) {
      sections.push({
        id: 'other',
        title: track.brand[lang],
        nodes: remaining,
      });
    }

    return sections;
  }, [track.phases, track.brand, lang, nodeByWeek, summary.nodes]);

  const stageWidth = Math.max(summary.viewBox.width, Math.ceil(summary.bounds.maxX));
  const stageHeight = Math.max(summary.viewBox.height, Math.ceil(summary.bounds.maxY));
  const zoomPct = Math.round(transform.scale * 100);
  const arrowDefaultId = `${markerPrefix}-arrow-default`;
  const arrowActiveId = `${markerPrefix}-arrow-active`;
  const gridSpacing = Math.max(10, 20 * transform.scale);
  const useAnimatedTransform = !isDragging && !prefersReduced;

  return (
    <div className={cn('min-w-0 lg:h-full lg:min-h-0', className)}>
      {/* Desktop Interactive Dotted-Grid DAG Canvas (>= 1024px) */}
      <div
        ref={viewportRef}
        role="region"
        aria-label={rb.canvas.ariaLabel(track.brand[lang])}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onKeyDown={handleViewportKeyDown}
        onDoubleClick={(e) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest('button, a, [data-canvas-ui]')) return;
          zoomAtPoint(transform.scale + ZOOM_STEP, e.clientX, e.clientY);
        }}
        className={cn(
          'relative hidden select-none overflow-hidden rounded-lg border border-border bg-background lg:block lg:h-full lg:min-h-0',
          isDragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
        style={{
          backgroundImage:
            'radial-gradient(circle, hsl(var(--border-strong) / 0.55) 1.25px, transparent 1.25px)',
          backgroundSize: `${gridSpacing}px ${gridSpacing}px`,
          backgroundPosition: `${transform.x}px ${transform.y}px`,
          touchAction: 'none',
        }}
      >
        {/* Top-left active filter banner */}
        {hasFilter ? (
          <div
            data-canvas-ui
            className="absolute left-3 top-3 z-20 inline-flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2 rounded-md border border-primary/30 bg-surface/95 px-2.5 py-1.5 text-xs shadow-sm backdrop-blur-sm"
          >
            <span className="font-medium text-foreground">
              {activeFilterLabel ? rb.drawer.activeFilterBadge(activeFilterLabel) : rb.stats.breakdownTitle}
            </span>
            <span className="font-mono tabular-nums text-muted-foreground">
              {rb.drawer.itemsCount(totalMatchingItems, summary.overall.total)}
            </span>
            {onResetFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onResetFilters}
                className="h-7 gap-1 px-2 text-[11px]"
              >
                <FilterX className="h-3 w-3" aria-hidden="true" />
                {rb.actions.resetFilters}
              </Button>
            ) : null}
          </div>
        ) : null}

        {/* Transformed shared DAG stage (SVG edges z-0 + HTML node cards z-10) */}
        <div
          className="absolute left-0 top-0 origin-top-left will-change-transform"
          style={{
            width: stageWidth,
            height: stageHeight,
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transition: useAnimatedTransform
              ? 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)'
              : 'none',
          }}
        >
          {/* SVG bezier dependency edges */}
          <svg
            width={stageWidth}
            height={stageHeight}
            viewBox={`0 0 ${stageWidth} ${stageHeight}`}
            className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <marker
                id={arrowDefaultId}
                markerWidth="7"
                markerHeight="7"
                refX="6"
                refY="3.5"
                orient="auto"
              >
                <path d="M0,0.8 L6,3.5 L0,6.2 Z" fill="hsl(var(--border-strong))" />
              </marker>
              <marker
                id={arrowActiveId}
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,0.8 L7,4 L0,7.2 Z" fill="hsl(var(--primary))" />
              </marker>
            </defs>

            {summary.edges.map((edge) => {
              const isActive = activeEdges.has(edge.key);
              const edgeOpacity = activeWeek === null ? 0.55 : isActive ? 1 : 0.22;
              return (
                <g key={edge.key}>
                  <path
                    d={edge.pathD}
                    fill="none"
                    stroke={isActive ? 'hsl(var(--primary))' : 'hsl(var(--border-strong))'}
                    strokeWidth={
                      isActive ? 'var(--mindmap-edge-active-width)' : 'var(--mindmap-edge-width)'
                    }
                    strokeOpacity={edgeOpacity}
                    strokeLinecap="round"
                    markerEnd={isActive ? `url(#${arrowActiveId})` : `url(#${arrowDefaultId})`}
                  />
                  {isActive && !prefersReduced ? (
                    <motion.path
                      d={edge.pathD}
                      fill="none"
                      stroke="hsl(var(--primary-hover))"
                      strokeWidth={2.5}
                      strokeDasharray="6 14"
                      strokeLinecap="round"
                      initial={{ strokeDashoffset: 40, opacity: 0 }}
                      animate={{ strokeDashoffset: 0, opacity: 0.9 }}
                      transition={{
                        strokeDashoffset: {
                          duration: 1.4,
                          repeat: Infinity,
                          ease: 'linear',
                        },
                        opacity: { duration: 0.18 },
                      }}
                    />
                  ) : null}
                </g>
              );
            })}
          </svg>

          {/* HTML interactive node cards */}
          <div className="relative z-10 h-full w-full">
            {summary.nodes.map((node) => {
              const statusVisual = getStatusVisual(node.status, rb);
              const StatusIcon = statusVisual.Icon;
              const plainTitle = stripInlineMarkdown(node.title);
              const plainFullTitle = stripInlineMarkdown(node.fullTitle);
              const isSelected = selectedWeek === node.week;
              const isRandomHighlighted = highlightedWeek === node.week;
              const isConnected = activeWeek !== null && highlightedNodes.has(node.week);
              const isUnrelated = activeWeek !== null && !highlightedNodes.has(node.week);
              const matches = nodeMatchCount.get(node.week) ?? 0;
              const isFilterMuted = hasFilter && matches === 0;
              const isRoving = rovingWeek === node.week;

              const nodeAria = rb.canvas.nodeAriaLabel(
                node.week,
                plainFullTitle,
                node.mastered,
                node.total,
                statusVisual.label,
              );

              return (
                <button
                  key={node.week}
                  ref={(el) => {
                    if (el) nodeRefs.current.set(node.week, el);
                    else nodeRefs.current.delete(node.week);
                  }}
                  type="button"
                  tabIndex={isRoving ? 0 : -1}
                  aria-pressed={isSelected}
                  aria-label={nodeAria}
                  title={`${copy.timetable.weekPrefix}${node.week}: ${plainFullTitle} — ${node.mastered}/${node.total} (${statusVisual.label})`}
                  onClick={() => {
                    setRovingWeek(node.week);
                    onSelectNode(node.week);
                  }}
                  onMouseEnter={() => setHoveredWeek(node.week)}
                  onMouseLeave={() => setHoveredWeek((prev) => (prev === node.week ? null : prev))}
                  onFocus={() => {
                    setFocusedWeek(node.week);
                    setRovingWeek(node.week);
                  }}
                  onBlur={() => setFocusedWeek((prev) => (prev === node.week ? null : prev))}
                  onKeyDown={(e) => handleNodeKeyDown(e, node)}
                  style={{
                    left: node.x,
                    top: node.y,
                    width: node.width,
                    height: node.height,
                  }}
                  className={cn(
                    'absolute flex cursor-pointer flex-col justify-between rounded-[var(--mindmap-node-radius)] border px-2.5 py-[5px] text-left transition-[border-color,background-color,opacity,box-shadow] duration-fast focus-ring',
                    isSelected
                      ? 'border-2 border-primary bg-primary-soft/70'
                      : node.status === 'mastered'
                        ? 'border-status-green/50 bg-status-green-soft/60 hover:border-status-green'
                        : isConnected
                          ? 'border-primary/75 bg-surface hover:border-primary'
                          : 'border-border-strong bg-surface hover:border-primary/70 hover:bg-surface-elevated/40',
                    isRandomHighlighted && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
                    isFilterMuted
                      ? 'border-dashed border-border opacity-30 hover:opacity-75'
                      : isUnrelated
                        ? 'opacity-45 hover:opacity-100'
                        : 'opacity-100',
                  )}
                >
                  {/* Row 1: week code + icon+text status indicator */}
                  <div className="flex w-full min-w-0 items-center justify-between gap-1.5">
                    <span
                      className={cn(
                        'shrink-0 font-mono text-[10.5px] font-semibold leading-none tabular-nums',
                        isSelected ? 'text-primary' : 'text-muted-foreground',
                      )}
                    >
                      {copy.timetable.weekPrefix}
                      {node.week}
                    </span>

                    <span
                      className={cn(
                        'inline-flex min-w-0 items-center gap-0.5 text-[9.5px] font-medium leading-none',
                        statusVisual.textClass,
                      )}
                    >
                      <StatusIcon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      <span className={showLabels ? 'truncate whitespace-nowrap' : 'sr-only'}>
                        {statusVisual.label}
                      </span>
                    </span>
                  </div>

                  {/* Row 2: concise topic title */}
                  <div className="w-full min-w-0 truncate text-[11.5px] font-semibold leading-tight text-foreground">
                    {plainTitle}
                  </div>

                  {/* Row 3: inline segmented G/Y/R bar + compact count */}
                  <div className="flex w-full items-center gap-1.5">
                    <SegmentedMasteryBar
                      mastered={node.mastered}
                      review={node.review}
                      weak={node.weak}
                      total={node.total}
                      label={`${rb.drawer.masteryMixLabel}: ${node.mastered}/${node.total}`}
                      className="flex-1"
                    />
                    <span className="shrink-0 font-mono text-[9.5px] leading-none tabular-nums text-muted-foreground">
                      {node.mastered}/{node.total}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom-left floating pan/zoom/fit toolbar */}
        <div
          data-canvas-ui
          role="toolbar"
          aria-label={rb.canvas.controlsAriaLabel}
          className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface/95 p-1 shadow-md backdrop-blur-sm"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleZoomOut}
            disabled={transform.scale <= MIN_SCALE + 0.001}
            aria-label={rb.canvas.zoomOut}
            title={`${rb.canvas.zoomOut} (-)`}
            className="h-9 w-9 text-foreground"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </Button>
          <button
            type="button"
            onClick={fitToViewport}
            aria-label={rb.canvas.resetView}
            title={`${rb.canvas.resetView} (0)`}
            className="h-9 w-12 rounded-md font-mono text-xs font-medium tabular-nums text-foreground transition-colors hover:bg-surface-elevated focus-ring"
          >
            {rb.canvas.zoomPercent(zoomPct)}
          </button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleZoomIn}
            disabled={transform.scale >= MAX_SCALE - 0.001}
            aria-label={rb.canvas.zoomIn}
            title={`${rb.canvas.zoomIn} (+)`}
            className="h-9 w-9 text-foreground"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </Button>
          <div className="mx-0.5 h-5 w-px bg-border" aria-hidden="true" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={fitToViewport}
            aria-label={rb.canvas.fitToScreen}
            title={`${rb.canvas.fitToScreen} (F)`}
            className="h-9 w-9 text-foreground"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Quiet bottom-right interaction hint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 z-20 hidden max-w-[calc(100%-13.5rem)] truncate rounded-sm border border-border bg-surface/85 px-2 py-1 text-[11px] text-muted-foreground xl:inline-block"
        >
          {rb.canvas.panHint} · ←↑↓→ · Enter
        </div>
      </div>

      {/* Mobile & Tablet Stacked Topic List Fallback (< 1024px, zero horizontal overflow) */}
      <div className="flex flex-col gap-3 lg:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">{rb.mobile.listIntro}</p>
          {hasFilter && onResetFilters ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className="min-h-[44px] gap-1.5 px-3 text-xs"
            >
              <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
              {rb.actions.resetFilters}
            </Button>
          ) : null}
        </div>

        {groupedMobilePhases.map((section) => (
          <section
            key={section.id}
            className="min-w-0 overflow-hidden rounded-lg border border-border bg-surface"
          >
            <div className="border-b border-border bg-background/60 px-4 py-2.5">
              <h2 className="text-sm font-semibold text-foreground">{section.title}</h2>
            </div>

            <div className="divide-y divide-border">
              {section.nodes.map((node) => {
                const statusVisual = getStatusVisual(node.status, rb);
                const StatusIcon = statusVisual.Icon;
                const plainTitle = stripInlineMarkdown(node.fullTitle);
                const isSelected = selectedWeek === node.week;
                const isHighlighted = highlightedWeek === node.week;
                const matches = nodeMatchCount.get(node.week) ?? 0;
                const isFilterMuted = hasFilter && matches === 0;
                const prereqText = node.prerequisites
                  .map((pw) => `${copy.timetable.weekPrefix}${pw}`)
                  .join(', ');

                return (
                  <button
                    key={node.week}
                    type="button"
                    onClick={() => onSelectNode(node.week)}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex min-h-[60px] w-full min-w-0 items-center gap-3 px-4 py-3 text-left transition-colors duration-fast hover:bg-surface-elevated/50 focus-ring',
                      isSelected && 'bg-primary-soft/60',
                      isHighlighted && 'ring-2 ring-inset ring-primary',
                      isFilterMuted && 'opacity-45',
                    )}
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center rounded-sm border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-foreground">
                          {copy.timetable.weekPrefix}
                          {node.week}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[11px] font-medium',
                            statusVisual.badgeClass,
                          )}
                        >
                          <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{statusVisual.label}</span>
                        </span>
                        {prereqText ? (
                          <span className="font-mono text-[10.5px] text-muted-foreground">
                            {rb.mobile.prereqShort(prereqText)}
                          </span>
                        ) : null}
                      </div>

                      <div className="truncate text-sm font-semibold text-foreground">
                        {plainTitle}
                      </div>

                      <div className="flex items-center gap-2">
                        <SegmentedMasteryBar
                          mastered={node.mastered}
                          review={node.review}
                          weak={node.weak}
                          total={node.total}
                          label={`${rb.drawer.masteryMixLabel}: ${node.mastered}/${node.total}`}
                          className="h-2 flex-1"
                        />
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                          {node.mastered}/{node.total}
                        </span>
                      </div>
                    </div>

                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
