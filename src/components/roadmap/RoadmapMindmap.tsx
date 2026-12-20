import * as React from 'react';
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  CheckCircle2,
  List,
  Network,
  Play,
} from 'lucide-react';
import { getProblemsForWeek, getWeekMeta } from '@/data/curriculum';
import {
  CURRICULUM_PHASES,
  MINDMAP_EDGES,
  MINDMAP_NODES,
  MINDMAP_NODE_SIZE,
  MINDMAP_VIEWBOX,
  getDirectUnlockedWeeks,
  getPhaseForWeek,
  getPrerequisiteChain,
  getWeekTheory,
} from '@/data/theoryCurriculum';
import { Language, ProblemProgress } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { localizeWeek } from '@/lib/localize';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/Controls';

interface RoadmapMindmapProps {
  progress: Record<string, ProblemProgress>;
  completedTheoryWeeks: number[];
  activeWeek: number;
  lang: Language;
  onReadTheory: (week: number) => void;
  onStartPractice: (week: number) => void;
}

function getEdgePath(fromWeek: number, toWeek: number): string {
  const from = MINDMAP_NODES.find((n) => n.week === fromWeek)!;
  const to = MINDMAP_NODES.find((n) => n.week === toWeek)!;
  const halfW = MINDMAP_NODE_SIZE.width / 2;
  const h = MINDMAP_NODE_SIZE.height;

  // Dedicated left-gutter curve for W6 -> W12 so it never crosses W8 or W11
  if (fromWeek === 6 && toWeek === 12) {
    const startX = from.cx - halfW + 22;
    const startY = from.y + h;
    const endX = to.cx - halfW;
    const endY = to.y + h / 2;
    return `M ${startX} ${startY} C ${startX} ${startY + 210}, 110 ${endY}, ${endX} ${endY}`;
  }

  // Slight horizontal offset for W7 -> W10 so it flows gracefully down the right lane
  if (fromWeek === 7 && toWeek === 10) {
    const startX = from.cx - 12;
    const startY = from.y + h;
    const endX = to.cx + halfW - 22;
    const endY = to.y;
    return `M ${startX} ${startY} C ${startX} ${startY + 72}, ${endX} ${endY - 56}, ${endX} ${endY}`;
  }

  const startX = from.cx;
  const startY = from.y + h;
  const endX = to.cx;
  const endY = to.y;
  const midY = startY + (endY - startY) * 0.5;
  return `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;
}

export function RoadmapMindmap({
  progress,
  completedTheoryWeeks,
  activeWeek,
  lang,
  onReadTheory,
  onStartPractice,
}: RoadmapMindmapProps) {
  const copy = getCopy(lang);
  const [viewMode, setViewMode] = React.useState<'diagram' | 'list'>('diagram');
  const [selectedWeek, setSelectedWeek] = React.useState<number>(activeWeek);
  const [hoveredWeek, setHoveredWeek] = React.useState<number | null>(null);

  React.useEffect(() => {
    setSelectedWeek(activeWeek);
  }, [activeWeek]);

  const focusedWeek = hoveredWeek ?? selectedWeek;

  const weekStats = React.useMemo(() => {
    const map = new Map<number, { green: number; attempted: number; total: number }>();
    for (let w = 1; w <= 12; w++) {
      const probs = getProblemsForWeek(w);
      const green = probs.filter((p) => progress[p.id]?.rating === 'green').length;
      const attempted = probs.filter(
        (p) => progress[p.id]?.rating && progress[p.id].rating !== 'none',
      ).length;
      map.set(w, { green, attempted, total: probs.length });
    }
    return map;
  }, [progress]);

  const completedTheorySet = React.useMemo(
    () => new Set(completedTheoryWeeks),
    [completedTheoryWeeks],
  );

  const prereqChain = React.useMemo(() => getPrerequisiteChain(focusedWeek), [focusedWeek]);
  const highlightedNodes = React.useMemo(() => {
    const set = new Set(prereqChain);
    set.add(focusedWeek);
    return set;
  }, [prereqChain, focusedWeek]);

  const activeEdgeSet = React.useMemo(() => {
    const set = new Set<string>();
    for (const edge of MINDMAP_EDGES) {
      if (highlightedNodes.has(edge.from) && highlightedNodes.has(edge.to)) {
        set.add(`${edge.from}-${edge.to}`);
      }
    }
    return set;
  }, [highlightedNodes]);

  const inspectedTheory = getWeekTheory(selectedWeek);
  const inspectedPhase = getPhaseForWeek(selectedWeek);
  const inspectedMeta = localizeWeek(getWeekMeta(selectedWeek), lang);
  const inspectedStats = weekStats.get(selectedWeek) ?? { green: 0, attempted: 0, total: 0 };
  const inspectedTheoryDone = completedTheorySet.has(selectedWeek);
  const unlockedWeeks = getDirectUnlockedWeeks(selectedWeek);

  const phaseBands = [
    { id: 1, y: 12, h: 178 },
    { id: 2, y: 204, h: 180 },
    { id: 3, y: 396, h: 184 },
    { id: 4, y: 590, h: 138 },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Top Toolbar: View Toggle + Compact Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-md border border-border bg-surface p-1">
          <button
            type="button"
            onClick={() => setViewMode('diagram')}
            aria-pressed={viewMode === 'diagram'}
            className={cn(
              'inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors focus-ring',
              viewMode === 'diagram'
                ? 'bg-surface-elevated text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.mindmap.viewDiagram}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            className={cn(
              'inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors focus-ring',
              viewMode === 'list'
                ? 'bg-surface-elevated text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.mindmap.viewList}
          </button>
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
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1.45fr)_minmax(380px,0.8fr)]">
          {/* Interactive SVG Dependency Graph */}
          <div className="overflow-hidden rounded-lg border border-border bg-surface p-3 sm:p-4">
            <p className="mb-2 text-xs text-muted-foreground">{copy.mindmap.diagramHint}</p>
            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${MINDMAP_VIEWBOX.width} ${MINDMAP_VIEWBOX.height}`}
                className="mx-auto h-auto w-full min-w-[620px]"
                role="group"
                aria-label={copy.mindmap.diagramAria}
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
                  const phase = CURRICULUM_PHASES.find((p) => p.id === band.id)!;
                  return (
                    <g key={band.id}>
                      <rect
                        x="10"
                        y={band.y}
                        width={MINDMAP_VIEWBOX.width - 20}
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

                {/* Edges */}
                {MINDMAP_EDGES.map((edge) => {
                  const key = `${edge.from}-${edge.to}`;
                  const isActive = activeEdgeSet.has(key);
                  return (
                    <path
                      key={key}
                      d={getEdgePath(edge.from, edge.to)}
                      fill="none"
                      stroke={isActive ? 'hsl(var(--primary))' : 'hsl(var(--border-strong))'}
                      strokeWidth={isActive ? 'var(--mindmap-edge-active-width)' : 'var(--mindmap-edge-width)'}
                      opacity={isActive ? 1 : 0.45}
                      markerEnd={isActive ? 'url(#mm-arrow-active)' : 'url(#mm-arrow-default)'}
                      style={{ transition: 'stroke 150ms ease, opacity 150ms ease' }}
                    />
                  );
                })}

                {/* Nodes */}
                {MINDMAP_NODES.map((node) => {
                  const theory = getWeekTheory(node.week);
                  const stats = weekStats.get(node.week) ?? { green: 0, attempted: 0, total: 1 };
                  const theoryDone = completedTheorySet.has(node.week);
                  const isSelected = selectedWeek === node.week;
                  const isHighlighted = highlightedNodes.has(node.week);
                  const allMastered = stats.total > 0 && stats.green === stats.total;

                  const x = node.cx - MINDMAP_NODE_SIZE.width / 2;
                  const y = node.y;
                  const w = MINDMAP_NODE_SIZE.width;
                  const h = MINDMAP_NODE_SIZE.height;
                  const barW = w - 24;
                  const fillW = stats.total > 0 ? Math.round((stats.green / stats.total) * barW) : 0;

                  const labelText = `${copy.timetable.weekPrefix}${node.week}: ${theory.shortLabel[lang]} — ${stats.green}/${stats.total}`;

                  return (
                    <g
                      key={node.week}
                      role="button"
                      tabIndex={0}
                      aria-label={labelText}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedWeek(node.week)}
                      onMouseEnter={() => setHoveredWeek(node.week)}
                      onFocus={() => setHoveredWeek(node.week)}
                      onBlur={() => setHoveredWeek(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedWeek(node.week);
                        }
                      }}
                      className="cursor-pointer outline-none"
                      opacity={isHighlighted ? 1 : 0.48}
                      style={{ transition: 'opacity 150ms ease' }}
                    >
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
                          fill={theoryDone ? 'hsl(var(--status-green-soft))' : 'hsl(var(--surface-elevated))'}
                          stroke={theoryDone ? 'hsl(var(--status-green))' : 'hsl(var(--border-strong))'}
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
                        {theory.shortLabel[lang].length > 20
                          ? `${theory.shortLabel[lang].slice(0, 19)}…`
                          : theory.shortLabel[lang]}
                      </text>

                      {/* Progress track + numeric count */}
                      <rect
                        x={x + 12}
                        y={y + 49}
                        width={barW - 32}
                        height="4.5"
                        rx="2.25"
                        fill="hsl(var(--surface-elevated))"
                      />
                      {fillW > 0 ? (
                        <rect
                          x={x + 12}
                          y={y + 49}
                          width={Math.min(barW - 32, Math.max(4, Math.round((fillW / barW) * (barW - 32))))}
                          height="4.5"
                          rx="2.25"
                          fill="hsl(var(--status-green))"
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
                        {stats.green}/{stats.total}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Sticky Right Node Inspector */}
          <aside className="flex h-fit flex-col gap-4 rounded-lg border border-border bg-surface p-5 lg:sticky lg:top-[76px]">
            <div className="flex flex-col gap-1.5 border-b border-border pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">
                  {copy.timetable.weekPrefix}
                  {selectedWeek}
                </Badge>
                <Badge variant="neutral">{inspectedPhase.title[lang]}</Badge>
              </div>
              <h2 className="mt-1 text-base font-semibold text-foreground">{inspectedMeta.title}</h2>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {inspectedMeta.subtitle}
              </p>
            </div>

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
                  {inspectedTheoryDone
                    ? copy.timetable.theoryDoneTag
                    : copy.timetable.theoryUnreadTag}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {copy.mindmap.inspectorPracticeStatus}
                  </span>
                  <span className="font-mono tabular-nums text-foreground">
                    {inspectedStats.green}/{inspectedStats.total}
                  </span>
                </div>
                <ProgressBar
                  value={inspectedStats.green}
                  max={inspectedStats.total}
                  className="h-1.5"
                  indicatorClassName="bg-status-green"
                  label={copy.mindmap.inspectorPracticeStatus}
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
                    {pat}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Prerequisites & Unlocks */}
            <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 text-xs">
              <div className="flex flex-col gap-1.5">
                <span className="font-medium text-muted-foreground">
                  {copy.mindmap.inspectorPrereqs}
                </span>
                {inspectedTheory.prerequisites.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {inspectedTheory.prerequisites.map((pw) => (
                      <button
                        key={pw}
                        type="button"
                        onClick={() => setSelectedWeek(pw)}
                        className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-elevated px-2 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-primary hover:text-primary focus-ring"
                      >
                        {copy.timetable.weekPrefix}
                        {pw} · {getWeekTheory(pw).shortLabel[lang]}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">{copy.mindmap.inspectorNoPrereqs}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-medium text-muted-foreground">
                  {copy.mindmap.inspectorUnlocks}
                </span>
                {unlockedWeeks.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {unlockedWeeks.map((uw) => (
                      <button
                        key={uw}
                        type="button"
                        onClick={() => setSelectedWeek(uw)}
                        className="inline-flex items-center gap-1 rounded-sm border border-border bg-background px-2 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-primary hover:text-primary focus-ring"
                      >
                        <ArrowRight className="h-3 w-3 text-primary" aria-hidden="true" />
                        {copy.timetable.weekPrefix}
                        {uw} · {getWeekTheory(uw).shortLabel[lang]}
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
                className="min-h-[42px] w-full"
                onClick={() => onReadTheory(selectedWeek)}
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                {copy.mindmap.inspectorReadTheory(selectedWeek)}
              </Button>
              <Button
                variant="secondary"
                className="min-h-[42px] w-full"
                onClick={() => onStartPractice(selectedWeek)}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                {copy.mindmap.inspectorStartPractice(selectedWeek)}
              </Button>
            </div>
          </aside>
        </div>
      ) : (
        /* Accessible 4-Phase List View */
        <div className="flex flex-col gap-5">
          {CURRICULUM_PHASES.map((phase) => (
            <section
              key={phase.id}
              className="overflow-hidden rounded-lg border border-border bg-surface"
            >
              <div className="border-b border-border bg-background/60 px-5 py-3">
                <h2 className="text-sm font-semibold text-foreground">{phase.title[lang]}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{phase.subtitle[lang]}</p>
              </div>
              <div className="divide-y divide-border">
                {phase.weeks.map((weekNum) => {
                  const theory = getWeekTheory(weekNum);
                  const stats = weekStats.get(weekNum) ?? { green: 0, attempted: 0, total: 0 };
                  const theoryDone = completedTheorySet.has(weekNum);
                  return (
                    <div
                      key={weekNum}
                      className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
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
                          <span className="font-mono tabular-nums text-foreground">
                            {copy.timetable.weekProgress(stats.green, stats.total)}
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
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          {copy.mindmap.inspectorTheoryStatus}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => onStartPractice(weekNum)}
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
        </div>
      )}
    </div>
  );
}
