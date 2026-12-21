import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  CheckCircle2,
  List,
  Network,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { Language, ProblemProgress } from '@/data/types';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import {
  EASE_OUT_EXPO,
  SPRING_INDICATOR,
  svgDrawVariants,
} from '@/lib/motion';
import {
  RoadmapMasteryCounts,
  computeBoardEdges,
  computeMasteryCounts,
  resolveNodeStatus,
} from '@/lib/roadmapBoard';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/Drawer';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { stripInlineMarkdown } from '@/lib/inlineMarkdown';
import { Md } from '@/components/ui/InlineMarkdown';
import { useTrack } from '@/tracks/TrackContext';
import { MasteryProgressBar, getNodeStatusVisual } from './MasteryProgressBar';

interface RoadmapMindmapProps {
  progress: Record<string, ProblemProgress>;
  completedTheoryWeeks: number[];
  activeWeek: number;
  lang: Language;
  onReadTheory: (week: number) => void;
  onStartPractice: (week: number) => void;
}

const EMPTY_MASTERY_COUNTS: RoadmapMasteryCounts = {
  mastered: 0,
  review: 0,
  weak: 0,
  untouched: 0,
  attempted: 0,
  total: 0,
  pctMastered: 0,
  pctAttempted: 0,
};

export function RoadmapMindmap({
  progress,
  completedTheoryWeeks,
  activeWeek,
  lang,
  onReadTheory,
  onStartPractice,
}: RoadmapMindmapProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const { viewBox: mindmapViewBox, nodeSize: mindmapNodeSize, nodes: mindmapNodes, edges: mindmapEdges } = track.mindmap;
  const prefersReduced = Boolean(useReducedMotion());
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [viewMode, setViewMode] = React.useState<'diagram' | 'list'>('diagram');
  const [selectedWeek, setSelectedWeek] = React.useState<number>(activeWeek);
  const [hoveredWeek, setHoveredWeek] = React.useState<number | null>(null);
  const [keyboardFocusedWeek, setKeyboardFocusedWeek] = React.useState<number | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = React.useState(false);
  const diagramScrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setSelectedWeek(activeWeek);
  }, [activeWeek]);

  React.useEffect(() => {
    if (isDesktop && mobileSheetOpen) {
      setMobileSheetOpen(false);
    }
  }, [isDesktop, mobileSheetOpen]);

  // Center the 600px+ SVG horizontally on narrow mobile screens so Week 1 (top-center) isn't clipped
  React.useEffect(() => {
    if (viewMode !== 'diagram') return;
    const el = diagramScrollRef.current;
    if (!el) return;
    const raf = window.requestAnimationFrame(() => {
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft = Math.round((el.scrollWidth - el.clientWidth) / 2);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [viewMode, isDesktop]);

  const focusedWeek = hoveredWeek ?? selectedWeek;

  const weekStats = React.useMemo(() => {
    const map = new Map<number, RoadmapMasteryCounts>();
    for (let w = 1; w <= track.totalWeeks; w++) {
      map.set(w, computeMasteryCounts(track.getItemsForWeek(w), progress));
    }
    return map;
  }, [progress, track]);

  const boardEdges = React.useMemo(
    () =>
      computeBoardEdges(mindmapNodes, mindmapEdges, mindmapNodeSize, {
        trackId: track.id,
      }),
    [mindmapNodes, mindmapEdges, mindmapNodeSize, track.id],
  );

  const completedTheorySet = React.useMemo(
    () => new Set(completedTheoryWeeks),
    [completedTheoryWeeks],
  );

  const prereqChain = React.useMemo(
    () => track.getPrerequisiteChain(focusedWeek),
    [focusedWeek, track],
  );
  const highlightedNodes = React.useMemo(() => {
    const set = new Set(prereqChain);
    set.add(focusedWeek);
    return set;
  }, [prereqChain, focusedWeek]);

  const activeEdgeSet = React.useMemo(() => {
    const set = new Set<string>();
    for (const edge of boardEdges) {
      if (highlightedNodes.has(edge.from) && highlightedNodes.has(edge.to)) {
        set.add(edge.key);
      }
    }
    return set;
  }, [highlightedNodes, boardEdges]);

  const inspectedTheory = track.getWeekTheory(selectedWeek);
  const inspectedPhase = track.getPhaseForWeek(selectedWeek);
  const inspectedMeta = track.localizeWeek(track.getWeekMeta(selectedWeek), lang);
  const inspectedStats = weekStats.get(selectedWeek) ?? EMPTY_MASTERY_COUNTS;
  const inspectedStatusVisual = getNodeStatusVisual(
    resolveNodeStatus(inspectedStats),
    copy.roadmapBoard,
  );
  const inspectedTheoryDone = completedTheorySet.has(selectedWeek);
  const unlockedWeeks = track.getDirectUnlockedWeeks(selectedWeek);

  const handleSelectDiagramNode = (weekNum: number) => {
    setSelectedWeek(weekNum);
    if (!isDesktop) {
      setMobileSheetOpen(true);
    }
  };

  const phaseBands = React.useMemo(() => {
    return track.phases.map((phase, idx) => {
      const pNodes = mindmapNodes.filter((n) => phase.weeks.includes(n.week));
      if (pNodes.length === 0) {
        return { id: phase.id, y: 12 + idx * 180, h: 170 };
      }
      const minY = Math.min(...pNodes.map((n) => n.y));
      const maxY = Math.max(...pNodes.map((n) => n.y + mindmapNodeSize.height));
      return { id: phase.id, y: Math.max(8, minY - 30), h: maxY - minY + 46 };
    });
  }, [track.phases, mindmapNodes, mindmapNodeSize.height]);

  const inspectorBody = (
    <div className="flex flex-col gap-4">
      {/* Unified Theory + Practice Status */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{copy.mindmap.inspectorTheoryStatus}</span>
          <span
            className={cn(
              'inline-flex items-center gap-1 font-medium',
              inspectedTheoryDone ? 'text-status-green-text' : 'text-muted-foreground',
            )}
          >
            {inspectedTheoryDone ? (
              <BookCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {inspectedTheoryDone ? copy.timetable.theoryDoneTag : copy.timetable.theoryUnreadTag}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{copy.mindmap.inspectorPracticeStatus}</span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-foreground">
              <inspectedStatusVisual.Icon
                className={cn('h-3.5 w-3.5 shrink-0', inspectedStatusVisual.textClass)}
                aria-hidden="true"
              />
              <span>
                {inspectedStats.mastered}/{inspectedStats.total}
              </span>
            </span>
          </div>
          <MasteryProgressBar
            mastered={inspectedStats.mastered}
            review={inspectedStats.review}
            weak={inspectedStats.weak}
            total={inspectedStats.total}
            className="h-2"
            label={`${copy.mindmap.inspectorPracticeStatus}: ${inspectedStats.mastered}/${inspectedStats.total} (${inspectedStatusVisual.label})`}
          />
        </div>
      </div>

      {/* Focus Patterns */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-foreground">
          {copy.mindmap.inspectorFocusPatterns}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {inspectedMeta.focusPatterns.map((pat) => (
            <Badge key={pat} variant="neutral" className="text-[11px]">
              <Md text={pat} />
            </Badge>
          ))}
        </div>
      </div>

      {/* Prerequisites & Unlocks */}
      <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 text-xs">
        <div className="flex flex-col gap-1.5">
          <span className="font-medium text-muted-foreground">{copy.mindmap.inspectorPrereqs}</span>
          {inspectedTheory.prerequisites.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {inspectedTheory.prerequisites.map((pw) => (
                <button
                  key={pw}
                  type="button"
                  onClick={() => setSelectedWeek(pw)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-sm border border-border bg-surface-elevated px-2 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-primary hover:text-primary focus-ring"
                >
                  {copy.timetable.weekPrefix}
                  {pw} · {track.getWeekTheory(pw).shortLabel[lang]}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">{copy.mindmap.inspectorNoPrereqs}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-medium text-muted-foreground">{copy.mindmap.inspectorUnlocks}</span>
          {unlockedWeeks.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {unlockedWeeks.map((uw) => (
                <button
                  key={uw}
                  type="button"
                  onClick={() => setSelectedWeek(uw)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-sm border border-border bg-background px-2 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-primary hover:text-primary focus-ring"
                >
                  <ArrowRight className="h-3 w-3 text-primary" aria-hidden="true" />
                  {copy.timetable.weekPrefix}
                  {uw} · {track.getWeekTheory(uw).shortLabel[lang]}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">{copy.mindmap.inspectorFinalNode}</p>
          )}
        </div>
      </div>

      {/* Primary & Secondary CTAs */}
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <Button
          className="min-h-[44px] w-full"
          onClick={() => {
            setMobileSheetOpen(false);
            onReadTheory(selectedWeek);
          }}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          {copy.mindmap.inspectorReadTheory(selectedWeek)}
        </Button>
        <Button
          variant="secondary"
          className="min-h-[44px] w-full"
          onClick={() => {
            setMobileSheetOpen(false);
            onStartPractice(selectedWeek);
          }}
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          {copy.mindmap.inspectorStartPractice(selectedWeek)}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Top Toolbar: View Toggle + Compact Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-md border border-border bg-surface p-1">
          {(
            [
              { id: 'diagram', label: copy.mindmap.viewDiagram, icon: Network },
              { id: 'list', label: copy.mindmap.viewListPhases(track.phases.length), icon: List },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                aria-pressed={active}
                className={cn(
                  'relative inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors focus-ring',
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="mindmap-view-toggle"
                    transition={SPRING_INDICATOR}
                    className="absolute inset-0 rounded-sm bg-surface-elevated"
                    aria-hidden="true"
                  />
                ) : null}
                <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">{mode.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BookCheck className="h-3.5 w-3.5 text-status-green" aria-hidden="true" />
            {copy.mindmap.legendTheoryDone}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden="true" />
            {copy.mindmap.legendPrereq}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-status-green" aria-hidden="true" />
            {copy.mindmap.legendMastered}
          </span>
        </div>
      </div>

      {viewMode === 'diagram' ? (
        <motion.div
          key="diagram"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1.45fr)_minmax(380px,0.8fr)]"
        >
            {/* Interactive SVG Dependency Graph */}
            <div className="flex flex-col gap-3 overflow-hidden rounded-lg border border-border bg-surface p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">{copy.mindmap.diagramHint}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMobileSheetOpen(true)}
                  className="h-8 gap-1.5 px-2.5 text-xs lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>
                    {copy.timetable.weekPrefix}
                    {selectedWeek} · {inspectedTheory.shortLabel[lang]}
                  </span>
                </Button>
              </div>

              <div ref={diagramScrollRef} className="overflow-x-auto pb-1">
                <svg
                  viewBox={`0 0 ${mindmapViewBox.width} ${mindmapViewBox.height}`}
                  className="mx-auto h-auto w-full min-w-[600px]"
                  role="group"
                  aria-label={trackCopy.diagramAriaFor(track.brand[lang], track.totalWeeks)}
                  onMouseLeave={() => setHoveredWeek(null)}
                >
                  <defs>
                    <marker
                      id="mm-arrow-default"
                      markerWidth="7"
                      markerHeight="7"
                      refX="6"
                      refY="3.5"
                      orient="auto"
                    >
                      <path d="M0,0.8 L6,3.5 L0,6.2 Z" fill="hsl(var(--border-strong))" />
                    </marker>
                    <marker
                      id="mm-arrow-active"
                      markerWidth="8"
                      markerHeight="8"
                      refX="7"
                      refY="4"
                      orient="auto"
                    >
                      <path d="M0,0.8 L7,4 L0,7.2 Z" fill="hsl(var(--primary))" />
                    </marker>
                  </defs>

                  {/* Phase subtle horizontal bands */}
                  {phaseBands.map((band) => {
                    const phase = track.phases.find((p) => p.id === band.id)!;
                    return (
                      <g key={band.id}>
                        <rect
                          x="10"
                          y={band.y}
                          width={mindmapViewBox.width - 20}
                          height={band.h}
                          rx="10"
                          fill="hsl(var(--background) / 0.55)"
                          stroke="hsl(var(--border))"
                          strokeWidth="1"
                        />
                        <text
                          x="22"
                          y={band.y + 18}
                          fill="hsl(var(--muted-foreground))"
                          fontSize="10.5"
                          fontFamily="var(--font-mono)"
                          fontWeight="600"
                        >
                          {copy.mindmap.phaseLabel(phase.id)}
                        </text>
                      </g>
                    );
                  })}

                  {/* Edges with smooth prerequisite draw & active flow */}
                  {boardEdges.map((edge, idx) => {
                    const isActive = activeEdgeSet.has(edge.key);
                    return (
                      <g key={edge.key}>
                        <motion.path
                          d={edge.pathD}
                          fill="none"
                          stroke={isActive ? 'hsl(var(--primary))' : 'hsl(var(--border-strong))'}
                          strokeWidth={isActive ? 2.5 : 1.75}
                          markerEnd={isActive ? 'url(#mm-arrow-active)' : 'url(#mm-arrow-default)'}
                          variants={svgDrawVariants}
                          custom={{
                            delay: Math.min(idx * 0.025, 0.25),
                            duration: 0.45,
                            opacity: isActive ? 1 : 0.42,
                          }}
                          initial={prefersReduced ? false : 'hidden'}
                          animate="visible"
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
                              opacity: { duration: 0.2 },
                            }}
                          />
                        ) : null}
                      </g>
                    );
                  })}

                  {/* Nodes */}
                  {mindmapNodes.map((node, nodeIdx) => {
                    const theory = track.getWeekTheory(node.week);
                    const stats = weekStats.get(node.week) ?? EMPTY_MASTERY_COUNTS;
                    const theoryDone = completedTheorySet.has(node.week);
                    const isSelected = selectedWeek === node.week;
                    const isHighlighted = highlightedNodes.has(node.week);
                    const isKeyboardFocused = keyboardFocusedWeek === node.week;
                    const nodeStatus = resolveNodeStatus(stats);
                    const allMastered = nodeStatus === 'mastered';

                    const x = node.cx - mindmapNodeSize.width / 2;
                    const y = node.y;
                    const w = mindmapNodeSize.width;
                    const h = mindmapNodeSize.height;
                    const barW = w - 24;
                    const trackW = barW - 32;
                    const denom = Math.max(1, stats.total);
                    const greenW =
                      stats.mastered > 0 ? Math.min(trackW, (stats.mastered / denom) * trackW) : 0;
                    const yellowW =
                      stats.review > 0
                        ? Math.min(trackW - greenW, (stats.review / denom) * trackW)
                        : 0;
                    const redW =
                      stats.weak > 0
                        ? Math.min(trackW - greenW - yellowW, (stats.weak / denom) * trackW)
                        : 0;

                    const shortPlain = stripInlineMarkdown(theory.shortLabel[lang]);
                    const labelText = `${copy.timetable.weekPrefix}${node.week}: ${shortPlain} — ${stats.mastered}/${stats.total}`;

                    return (
                      <motion.g
                        key={node.week}
                        role="button"
                        tabIndex={0}
                        aria-label={labelText}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectDiagramNode(node.week)}
                        onMouseEnter={() => setHoveredWeek(node.week)}
                        onFocus={(e) => {
                          setHoveredWeek(node.week);
                          if (e.currentTarget.matches(':focus-visible')) {
                            setKeyboardFocusedWeek(node.week);
                          }
                        }}
                        onBlur={() => {
                          setHoveredWeek(null);
                          setKeyboardFocusedWeek((prev) => (prev === node.week ? null : prev));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectDiagramNode(node.week);
                          }
                        }}
                        className="cursor-pointer outline-none"
                        initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                        animate={{
                          opacity: isHighlighted ? 1 : 0.45,
                          y: 0,
                        }}
                        transition={{
                          y: {
                            duration: 0.3,
                            delay: Math.min(nodeIdx * 0.02, 0.22),
                            ease: EASE_OUT_EXPO,
                          },
                          opacity: { duration: 0.16 },
                        }}
                      >
                        {isKeyboardFocused ? (
                          <rect
                            x={x - 3}
                            y={y - 3}
                            width={w + 6}
                            height={h + 6}
                            rx="10"
                            fill="none"
                            stroke="hsl(var(--ring))"
                            strokeWidth="2"
                          />
                        ) : null}
                        <rect
                          x={x}
                          y={y}
                          width={w}
                          height={h}
                          rx="8"
                          fill={
                            isSelected
                              ? 'hsl(var(--primary-soft))'
                              : allMastered
                                ? 'hsl(var(--status-green-soft))'
                                : 'hsl(var(--surface))'
                          }
                          stroke={
                            isSelected
                              ? 'hsl(var(--primary))'
                              : allMastered
                                ? 'hsl(var(--status-green))'
                                : isHighlighted
                                  ? 'hsl(var(--primary) / 0.7)'
                                  : 'hsl(var(--border-strong))'
                          }
                          strokeWidth={isSelected ? 2.25 : 1.4}
                        />

                        {/* Week code */}
                        <text
                          x={x + 12}
                          y={y + 20}
                          fill={isSelected ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'}
                          fontSize="11"
                          fontFamily="var(--font-mono)"
                          fontWeight="700"
                        >
                          {copy.timetable.weekPrefix}
                          {node.week}
                        </text>

                        {/* Theory indicator dot + label */}
                        <g transform={`translate(${x + w - 28}, ${y + 10})`}>
                          <rect
                            width="16"
                            height="13"
                            rx="2.5"
                            fill={
                              theoryDone
                                ? 'hsl(var(--status-green-soft))'
                                : 'hsl(var(--surface-elevated))'
                            }
                            stroke={
                              theoryDone ? 'hsl(var(--status-green))' : 'hsl(var(--border-strong))'
                            }
                            strokeWidth="1.2"
                          />
                          {theoryDone ? (
                            <path
                              d="M4.2 6.8 L6.8 9.4 L11.8 3.8"
                              fill="none"
                              stroke="hsl(var(--status-green-text))"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ) : (
                            <line
                              x1="4.5"
                              y1="6.5"
                              x2="11.5"
                              y2="6.5"
                              stroke="hsl(var(--muted-foreground))"
                              strokeWidth="1.2"
                            />
                          )}
                        </g>

                        {/* Short title */}
                        <text
                          x={x + 12}
                          y={y + 38}
                          fill="hsl(var(--foreground))"
                          fontSize="11.5"
                          fontFamily="var(--font-sans)"
                          fontWeight="600"
                        >
                          {shortPlain.length > 20
                            ? `${shortPlain.slice(0, 19)}…`
                            : shortPlain}
                        </text>

                        {/* Progress track + segmented G/Y/R fill + numeric count */}
                        <rect
                          x={x + 12}
                          y={y + 49}
                          width={trackW}
                          height="4.5"
                          rx="2.25"
                          fill="hsl(var(--surface-elevated))"
                        />
                        {greenW > 0 ? (
                          <rect
                            x={x + 12}
                            y={y + 49}
                            width={greenW}
                            height="4.5"
                            rx="2.25"
                            fill="hsl(var(--status-green))"
                          />
                        ) : null}
                        {yellowW > 0 ? (
                          <rect
                            x={x + 12 + greenW}
                            y={y + 49}
                            width={yellowW}
                            height="4.5"
                            rx="1.5"
                            fill="hsl(var(--status-yellow))"
                          />
                        ) : null}
                        {redW > 0 ? (
                          <rect
                            x={x + 12 + greenW + yellowW}
                            y={y + 49}
                            width={redW}
                            height="4.5"
                            rx="1.5"
                            fill="hsl(var(--status-red))"
                          />
                        ) : null}
                        <text
                          x={x + w - 12}
                          y={y + 54}
                          textAnchor="end"
                          fill="hsl(var(--muted-foreground))"
                          fontSize="9.5"
                          fontFamily="var(--font-mono)"
                        >
                          {stats.mastered}/{stats.total}
                        </text>
                      </motion.g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Sticky Right Node Inspector (Desktop >= 1024px) */}
            <aside className="hidden h-fit flex-col gap-4 rounded-lg border border-border bg-surface p-5 lg:sticky lg:top-[76px] lg:flex">
              <motion.div
                key={selectedWeek}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                className="flex flex-col gap-4"
              >
                  <div className="flex flex-col gap-1.5 border-b border-border pb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary">
                        {copy.timetable.weekPrefix}
                        {selectedWeek}
                      </Badge>
                      <Badge variant="neutral">{inspectedPhase.title[lang]}</Badge>
                    </div>
                    <h2 className="mt-1 text-base font-semibold text-foreground">
                      {inspectedMeta.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      <Md text={inspectedMeta.subtitle} />
                    </p>
                  </div>

                  {inspectorBody}
              </motion.div>
            </aside>

            {/* Mobile Swipeable Bottom Sheet Node Inspector (< 1024px, Vaul) */}
            <Drawer open={mobileSheetOpen} onOpenChange={setMobileSheetOpen} direction="bottom">
              <DrawerContent direction="bottom" className="lg:hidden" overlayClassName="lg:hidden">
                <DrawerHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">
                      {copy.timetable.weekPrefix}
                      {selectedWeek}
                    </Badge>
                    <Badge variant="neutral">{inspectedPhase.title[lang]}</Badge>
                  </div>
                  <DrawerTitle className="mt-1">{inspectedMeta.title}</DrawerTitle>
                  <DrawerDescription>
                    <Md text={inspectedMeta.subtitle} />
                  </DrawerDescription>
                </DrawerHeader>
                <div className="overflow-y-auto px-4 py-4">{inspectorBody}</div>
              </DrawerContent>
            </Drawer>
        </motion.div>
      ) : (
        /* Accessible Phase List View */
        <motion.div
          key="list"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className="flex flex-col gap-5"
        >
            {track.phases.map((phase) => (
              <section
                key={phase.id}
                className="overflow-hidden rounded-lg border border-border bg-surface"
              >
                <div className="border-b border-border bg-background/60 px-4 py-3 sm:px-5">
                  <h2 className="text-sm font-semibold text-foreground">{phase.title[lang]}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <Md text={phase.subtitle[lang]} />
                  </p>
                </div>
                <div className="divide-y divide-border">
                  {phase.weeks.map((weekNum) => {
                    const theory = track.getWeekTheory(weekNum);
                    const stats = weekStats.get(weekNum) ?? EMPTY_MASTERY_COUNTS;
                    const theoryDone = completedTheorySet.has(weekNum);
                    return (
                      <div
                        key={weekNum}
                        className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-primary">
                              {copy.timetable.weekPrefix}
                              {weekNum}
                            </span>
                            <span className="text-sm font-semibold text-foreground">
                              {theory.shortLabel[lang]}
                            </span>
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[11px] font-medium',
                                theoryDone
                                  ? 'bg-status-green-soft text-status-green-text'
                                  : 'bg-surface-elevated text-muted-foreground',
                              )}
                            >
                              {theoryDone ? (
                                <BookCheck className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <BookOpen className="h-3 w-3" aria-hidden="true" />
                              )}
                              {theoryDone
                                ? copy.timetable.theoryDoneTag
                                : copy.timetable.theoryUnreadTag}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <MasteryProgressBar
                              mastered={stats.mastered}
                              review={stats.review}
                              weak={stats.weak}
                              total={stats.total}
                              decorative
                              className="h-1.5 w-24 shrink-0"
                            />
                            <span className="font-mono tabular-nums text-foreground">
                              {trackCopy.weekProgress(stats.mastered, stats.total)}
                            </span>
                            {theory.prerequisites.length > 0 ? (
                              <span>
                                {copy.theory.prerequisitesLabel}{' '}
                                <span className="font-mono text-foreground">
                                  {theory.prerequisites
                                    .map((p) => `${copy.timetable.weekPrefix}${p}`)
                                    .join(', ')}
                                </span>
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            variant={theoryDone ? 'outline' : 'default'}
                            onClick={() => onReadTheory(weekNum)}
                            className="min-h-[38px]"
                          >
                            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            {copy.mindmap.inspectorTheoryStatus}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => onStartPractice(weekNum)}
                            className="min-h-[38px]"
                          >
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            {copy.mindmap.inspectorPracticeStatus}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
        </motion.div>
      )}
    </div>
  );
}
