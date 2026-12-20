import * as React from 'react';
import { Language } from '@/data/types';
import {
  ActivityDayCell,
  SkillRadarAxis,
  WeeklyCumulativePoint,
} from '@/lib/dashboardMetrics';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type MasterySliceKey = 'green' | 'yellow' | 'red' | 'none';

function splitAxisLabel(label: string): string[] {
  if (label.length <= 12) return [label];
  const ampIdx = label.indexOf(' & ');
  if (ampIdx !== -1) {
    const first = label.slice(0, ampIdx).trim();
    const second = label.slice(ampIdx + 1).trim();
    if (first.length <= second.length) {
      return [`${first} &`, second.replace(/^&\s*/, '')];
    }
    return [first, second];
  }
  const mid = Math.floor(label.length / 2);
  const spaceAfter = label.indexOf(' ', mid);
  const spaceBefore = label.lastIndexOf(' ', mid);
  const splitAt = spaceBefore > 2 ? spaceBefore : spaceAfter;
  if (splitAt > 0) {
    return [label.slice(0, splitAt), label.slice(splitAt + 1)];
  }
  return [label];
}

function handleEnterOrSpace(event: React.KeyboardEvent, callback: () => void) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    callback();
  }
}

/* -------------------------------------------------------------------------- */
/* 1. Weekly Progress Chart Card (Burn-Up & Stacked Columns)                  */
/* -------------------------------------------------------------------------- */

interface WeeklyProgressChartCardProps {
  data: WeeklyCumulativePoint[];
  activeWeek?: number;
  lang: Language;
  onOpenWeekPractice: (week: number) => void;
}

export function WeeklyProgressChartCard({
  data,
  activeWeek,
  lang,
  onOpenWeekPractice,
}: WeeklyProgressChartCardProps) {
  const copy = getCopy(lang);
  const [chartMode, setChartMode] = React.useState<'burnup' | 'columns'>('burnup');
  const [focusedWeek, setFocusedWeek] = React.useState<number>(
    activeWeek ?? data[0]?.week ?? 1,
  );

  React.useEffect(() => {
    if (activeWeek && data.some((d) => d.week === activeWeek)) {
      setFocusedWeek(activeWeek);
    }
  }, [activeWeek, data]);

  const focusedPoint =
    data.find((d) => d.week === focusedWeek) ?? data[0];

  const LEFT = 42;
  const RIGHT = 582;
  const TOP = 20;
  const BOTTOM = 198;
  const PLOT_W = RIGHT - LEFT;
  const PLOT_H = BOTTOM - TOP;

  const maxPlanned = Math.max(1, ...data.map((d) => d.plannedTotal));
  const burnUpTicks =
    maxPlanned === 96
      ? [0, 24, 48, 72, 96]
      : Array.from({ length: 5 }, (_, idx) => Math.round((maxPlanned * idx) / 4));

  const xForBurn = (idx: number) =>
    data.length > 1 ? LEFT + (idx / (data.length - 1)) * PLOT_W : LEFT + PLOT_W / 2;
  const yForBurn = (val: number) =>
    BOTTOM - Math.max(0, Math.min(1, val / maxPlanned)) * PLOT_H;

  const plannedPolyline = data
    .map((d, i) => `${xForBurn(i).toFixed(1)},${yForBurn(d.plannedTotal).toFixed(1)}`)
    .join(' ');
  const attemptedPolyline = data
    .map((d, i) => `${xForBurn(i).toFixed(1)},${yForBurn(d.attemptedTotal).toFixed(1)}`)
    .join(' ');
  const masteredPolyline = data
    .map((d, i) => `${xForBurn(i).toFixed(1)},${yForBurn(d.masteredTotal).toFixed(1)}`)
    .join(' ');

  const firstX = data.length > 0 ? xForBurn(0).toFixed(1) : String(LEFT);
  const lastX = data.length > 0 ? xForBurn(data.length - 1).toFixed(1) : String(RIGHT);
  const attemptedArea = `${firstX},${BOTTOM} ${attemptedPolyline} ${lastX},${BOTTOM}`;
  const masteredArea = `${firstX},${BOTTOM} ${masteredPolyline} ${lastX},${BOTTOM}`;

  const maxWeekTotal = Math.max(1, ...data.map((d) => d.weekTotal));
  const colTickStep = maxWeekTotal <= 6 ? 2 : maxWeekTotal <= 12 ? 3 : Math.ceil(maxWeekTotal / 4);
  const colTicks: number[] = [];
  for (let v = 0; v < maxWeekTotal; v += colTickStep) colTicks.push(v);
  if (colTicks[colTicks.length - 1] !== maxWeekTotal) colTicks.push(maxWeekTotal);
  const yForCol = (val: number) =>
    BOTTOM - Math.max(0, Math.min(1, val / maxWeekTotal)) * PLOT_H;
  const colSlotW = PLOT_W / Math.max(1, data.length);
  const colBarW = Math.min(28, colSlotW * 0.62);

  const focusedIdx = Math.max(
    0,
    data.findIndex((d) => d.week === focusedPoint?.week),
  );

  const readoutText = focusedPoint
    ? chartMode === 'burnup'
      ? copy.dashboard.charts.weekTooltip(
          focusedPoint.week,
          focusedPoint.plannedTotal,
          focusedPoint.attemptedTotal,
          focusedPoint.masteredTotal,
        )
      : `${copy.timetable.weekPrefix}${focusedPoint.week}: ${copy.dashboard.legendMastered} ${focusedPoint.weekMastered}/${focusedPoint.weekTotal} · ${copy.dashboard.legendYellow} ${focusedPoint.weekYellow} · ${copy.dashboard.legendRed} ${focusedPoint.weekRed}${focusedPoint.theoryDone ? ` · ${copy.timetable.theoryDoneTag}` : ''}`
    : '';

  return (
    <section className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">
            {copy.dashboard.charts.paceTitle}
          </h2>
          <p className="mt-1 font-mono text-xs tabular-nums text-primary">{readoutText}</p>
        </div>

        <div
          role="tablist"
          aria-label={copy.dashboard.charts.paceTitle}
          className="inline-flex shrink-0 rounded-md border border-border bg-background p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={chartMode === 'burnup'}
            onClick={() => setChartMode('burnup')}
            className={cn(
              'rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-ring',
              chartMode === 'burnup'
                ? 'bg-primary-soft text-primary'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {copy.dashboard.charts.tabBurnUp}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chartMode === 'columns'}
            onClick={() => setChartMode('columns')}
            className={cn(
              'rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-ring',
              chartMode === 'columns'
                ? 'bg-primary-soft text-primary'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {copy.dashboard.charts.tabColumns}
          </button>
        </div>
      </div>

      <div className="mt-3 w-full min-w-0">
        {chartMode === 'burnup' ? (
          <svg
            viewBox="0 0 600 240"
            role="img"
            aria-label={copy.dashboard.charts.tabBurnUp}
            className="h-auto w-full select-none"
          >
            <title>{copy.dashboard.charts.tabBurnUp}</title>

            {/* Horizontal dashed gridlines & Y ticks */}
            {burnUpTicks.map((tick) => {
              const y = yForBurn(tick);
              return (
                <g key={tick}>
                  <line
                    x1={LEFT}
                    y1={y}
                    x2={RIGHT}
                    y2={y}
                    stroke="hsl(var(--border))"
                    strokeWidth={1}
                    strokeDasharray={tick === 0 ? undefined : '4 4'}
                  />
                  <text
                    x={LEFT - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="hsl(var(--muted-foreground))"
                    style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Focused vertical cursor */}
            {data.length > 0 ? (
              <line
                x1={xForBurn(focusedIdx)}
                y1={TOP}
                x2={xForBurn(focusedIdx)}
                y2={BOTTOM}
                stroke="hsl(var(--border-strong))"
                strokeWidth={1}
                strokeDasharray="2 3"
              />
            ) : null}

            {/* Attempted area + stroke */}
            {data.length > 0 ? (
              <>
                <polygon
                  points={attemptedArea}
                  fill="hsl(var(--primary))"
                  fillOpacity={0.16}
                />
                <polygon
                  points={masteredArea}
                  fill="hsl(var(--status-green))"
                  fillOpacity={0.2}
                />
                <polyline
                  points={plannedPolyline}
                  fill="none"
                  stroke="hsl(var(--border-strong))"
                  strokeWidth={1.75}
                  strokeDasharray="5 4"
                />
                <polyline
                  points={attemptedPolyline}
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
                <polyline
                  points={masteredPolyline}
                  fill="none"
                  stroke="hsl(var(--status-green))"
                  strokeWidth={2.25}
                  strokeLinejoin="round"
                />
              </>
            ) : null}

            {/* Vertices, X labels & transparent hit columns */}
            {data.map((d, i) => {
              const cx = xForBurn(i);
              const isFocused = focusedPoint?.week === d.week;
              const hitW =
                data.length > 1 ? PLOT_W / (data.length - 1) : PLOT_W;
              const hitX = Math.max(LEFT - 12, cx - hitW / 2);
              const clampedW = Math.min(hitW, RIGHT + 12 - hitX);
              return (
                <g key={d.week}>
                  <circle
                    cx={cx}
                    cy={yForBurn(d.attemptedTotal)}
                    r={isFocused ? 4 : 2.5}
                    fill="hsl(var(--primary))"
                    stroke="hsl(var(--surface))"
                    strokeWidth={1.5}
                  />
                  <circle
                    cx={cx}
                    cy={yForBurn(d.masteredTotal)}
                    r={isFocused ? 4.5 : 3}
                    fill="hsl(var(--status-green))"
                    stroke="hsl(var(--surface))"
                    strokeWidth={1.5}
                  />
                  <text
                    x={cx}
                    y={216}
                    textAnchor="middle"
                    fill={
                      isFocused
                        ? 'hsl(var(--foreground))'
                        : 'hsl(var(--muted-foreground))'
                    }
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      fontWeight: isFocused ? 700 : 500,
                    }}
                  >
                    {copy.timetable.weekPrefix}
                    {d.week}
                  </text>
                  {d.theoryDone ? (
                    <circle
                      cx={cx}
                      cy={228}
                      r={3}
                      fill="hsl(var(--status-green))"
                    />
                  ) : null}
                  <rect
                    x={hitX}
                    y={TOP - 6}
                    width={clampedW}
                    height={BOTTOM - TOP + 34}
                    fill="transparent"
                    role="button"
                    tabIndex={0}
                    aria-label={copy.dashboard.charts.weekTooltip(
                      d.week,
                      d.plannedTotal,
                      d.attemptedTotal,
                      d.masteredTotal,
                    )}
                    className="cursor-pointer focus-ring"
                    onMouseEnter={() => setFocusedWeek(d.week)}
                    onFocus={() => setFocusedWeek(d.week)}
                    onClick={() => onOpenWeekPractice(d.week)}
                    onKeyDown={(e) =>
                      handleEnterOrSpace(e, () => onOpenWeekPractice(d.week))
                    }
                  />
                </g>
              );
            })}
          </svg>
        ) : (
          <svg
            viewBox="0 0 600 240"
            role="img"
            aria-label={copy.dashboard.charts.tabColumns}
            className="h-auto w-full select-none"
          >
            <title>{copy.dashboard.charts.tabColumns}</title>

            {colTicks.map((tick) => {
              const y = yForCol(tick);
              return (
                <g key={tick}>
                  <line
                    x1={LEFT}
                    y1={y}
                    x2={RIGHT}
                    y2={y}
                    stroke="hsl(var(--border))"
                    strokeWidth={1}
                    strokeDasharray={tick === 0 ? undefined : '4 4'}
                  />
                  <text
                    x={LEFT - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="hsl(var(--muted-foreground))"
                    style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {data.map((d, i) => {
              const slotX = LEFT + i * colSlotW;
              const cx = slotX + colSlotW / 2;
              const barX = cx - colBarW / 2;
              const isFocused = focusedPoint?.week === d.week;

              const capH = (d.weekTotal / maxWeekTotal) * PLOT_H;
              const capY = BOTTOM - capH;
              const gH = (d.weekMastered / maxWeekTotal) * PLOT_H;
              const yH = (d.weekYellow / maxWeekTotal) * PLOT_H;
              const rH = (d.weekRed / maxWeekTotal) * PLOT_H;

              const gY = BOTTOM - gH;
              const yY = gY - yH;
              const rY = yY - rH;

              return (
                <g key={d.week}>
                  <rect
                    x={barX}
                    y={capY}
                    width={colBarW}
                    height={capH}
                    rx={4}
                    fill="hsl(var(--surface-elevated))"
                    stroke={
                      isFocused
                        ? 'hsl(var(--primary))'
                        : 'hsl(var(--border))'
                    }
                    strokeWidth={isFocused ? 1.5 : 1}
                  />
                  {gH > 0 ? (
                    <rect
                      x={barX}
                      y={gY}
                      width={colBarW}
                      height={gH}
                      rx={2}
                      fill="hsl(var(--status-green))"
                    />
                  ) : null}
                  {yH > 0 ? (
                    <rect
                      x={barX}
                      y={yY}
                      width={colBarW}
                      height={yH}
                      fill="hsl(var(--status-yellow))"
                    />
                  ) : null}
                  {rH > 0 ? (
                    <rect
                      x={barX}
                      y={rY}
                      width={colBarW}
                      height={rH}
                      fill="hsl(var(--status-red))"
                    />
                  ) : null}

                  <text
                    x={cx}
                    y={216}
                    textAnchor="middle"
                    fill={
                      isFocused
                        ? 'hsl(var(--foreground))'
                        : 'hsl(var(--muted-foreground))'
                    }
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      fontWeight: isFocused ? 700 : 500,
                    }}
                  >
                    {copy.timetable.weekPrefix}
                    {d.week}
                  </text>
                  {d.theoryDone ? (
                    <circle
                      cx={cx}
                      cy={228}
                      r={3.2}
                      fill="hsl(var(--status-green))"
                    />
                  ) : (
                    <circle
                      cx={cx}
                      cy={228}
                      r={2.5}
                      fill="none"
                      stroke="hsl(var(--border-strong))"
                      strokeWidth={1}
                    />
                  )}
                  <rect
                    x={slotX}
                    y={TOP - 6}
                    width={colSlotW}
                    height={BOTTOM - TOP + 34}
                    fill="transparent"
                    role="button"
                    tabIndex={0}
                    aria-label={copy.dashboard.openPracticeAria(d.week)}
                    className="cursor-pointer focus-ring"
                    onMouseEnter={() => setFocusedWeek(d.week)}
                    onFocus={() => setFocusedWeek(d.week)}
                    onClick={() => onOpenWeekPractice(d.week)}
                    onKeyDown={(e) =>
                      handleEnterOrSpace(e, () => onOpenWeekPractice(d.week))
                    }
                  />
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Explicit Legend + Usage Hint */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
        {chartMode === 'burnup' ? (
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-border-strong" aria-hidden="true" />
              {copy.dashboard.charts.legendPlanned}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
              {copy.dashboard.charts.legendAttempted}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-status-green" aria-hidden="true" />
              {copy.dashboard.charts.legendMastered}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-status-green" aria-hidden="true" />
              {copy.dashboard.legendMastered}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-status-yellow" aria-hidden="true" />
              {copy.dashboard.legendYellow}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-status-red" aria-hidden="true" />
              {copy.dashboard.legendRed}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-status-green" aria-hidden="true" />
              {copy.dashboard.metricTheory}
            </span>
          </div>
        )}
        <p className="text-[11px] leading-snug text-muted-foreground">
          {chartMode === 'burnup'
            ? copy.dashboard.charts.burnUpHint
            : copy.dashboard.charts.columnsHint}
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Skill Radar Chart Card (8-Domain Octagonal SVG)                         */
/* -------------------------------------------------------------------------- */

interface SkillRadarChartCardProps {
  axes: SkillRadarAxis[];
  lang: Language;
}

export function SkillRadarChartCard({ axes, lang }: SkillRadarChartCardProps) {
  const copy = getCopy(lang);
  const [activeIdx, setActiveIdx] = React.useState(0);

  const CX = 190;
  const CY = 145;
  const R = 92;
  const RING_LEVELS = [0.25, 0.5, 0.75, 1];

  const count = Math.max(1, axes.length);
  const angleAt = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / count;
  const pointAt = (i: number, ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    const a = angleAt(i);
    return {
      x: CX + Math.cos(a) * R * clamped,
      y: CY + Math.sin(a) * R * clamped,
    };
  };

  const octagonPoints = (ratio: number) =>
    axes
      .map((_, i) => {
        const pt = pointAt(i, ratio);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const readinessPoints = axes
    .map((axis, i) => {
      const pt = pointAt(i, axis.readinessPct / 100);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const masteryPoints = axes
    .map((axis, i) => {
      const pt = pointAt(i, axis.masteryPct / 100);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const activeAxis = axes[activeIdx] ?? axes[0];

  return (
    <section className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-5">
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-foreground">
          {copy.dashboard.charts.radarTitle}
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {copy.dashboard.charts.radarSubtitle}
        </p>
      </div>

      <div className="mt-2 flex flex-1 items-center justify-center">
        <svg
          viewBox="0 0 380 290"
          role="img"
          aria-label={copy.dashboard.charts.radarTitle}
          className="h-auto w-full max-w-[480px] select-none"
        >
          <title>{copy.dashboard.charts.radarTitle}</title>

          {/* Concentric octagon rings */}
          {RING_LEVELS.map((lvl) => (
            <polygon
              key={lvl}
              points={octagonPoints(lvl)}
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth={lvl === 1 ? 1.25 : 1}
              strokeDasharray={lvl === 1 ? undefined : '3 3'}
            />
          ))}

          {/* Radial spokes */}
          {axes.map((axis, i) => {
            const outer = pointAt(i, 1);
            const isActive = i === activeIdx;
            return (
              <line
                key={axis.id}
                x1={CX}
                y1={CY}
                x2={outer.x}
                y2={outer.y}
                stroke={isActive ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
                strokeWidth={isActive ? 1.5 : 1}
              />
            );
          })}

          {/* Polygons */}
          {axes.length >= 3 ? (
            <>
              <polygon
                points={readinessPoints}
                fill="hsl(var(--primary))"
                fillOpacity={0.16}
                stroke="hsl(var(--primary))"
                strokeWidth={1.75}
                strokeLinejoin="round"
              />
              <polygon
                points={masteryPoints}
                fill="hsl(var(--status-green))"
                fillOpacity={0.28}
                stroke="hsl(var(--status-green))"
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
            </>
          ) : null}

          {/* Vertex dots, labels & interactive hit targets */}
          {axes.map((axis, i) => {
            const a = angleAt(i);
            const cos = Math.cos(a);
            const sin = Math.sin(a);
            const isActive = i === activeIdx;

            const rPt = pointAt(i, axis.readinessPct / 100);
            const mPt = pointAt(i, axis.masteryPct / 100);
            const outer = pointAt(i, 1);

            const labelR = R + 16;
            const lx = CX + cos * labelR;
            const ly = CY + sin * labelR;

            const textAnchor =
              Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
            const lines = splitAxisLabel(axis.label[lang]);
            const startDy =
              sin < -0.7
                ? lines.length > 1
                  ? -10
                  : -2
                : sin > 0.7
                  ? 10
                  : lines.length > 1
                    ? -2
                    : 3.5;

            return (
              <g key={axis.id}>
                <circle
                  cx={rPt.x}
                  cy={rPt.y}
                  r={isActive ? 3.5 : 2.2}
                  fill="hsl(var(--primary))"
                />
                <circle
                  cx={mPt.x}
                  cy={mPt.y}
                  r={isActive ? 4 : 2.8}
                  fill="hsl(var(--status-green))"
                  stroke="hsl(var(--surface))"
                  strokeWidth={1.2}
                />
                <text
                  x={lx}
                  y={ly + startDy}
                  textAnchor={textAnchor}
                  fill={
                    isActive
                      ? 'hsl(var(--foreground))'
                      : 'hsl(var(--muted-foreground))'
                  }
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 10.5,
                    fontWeight: isActive ? 600 : 500,
                  }}
                >
                  {lines.map((line, lineIdx) => (
                    <tspan
                      key={lineIdx}
                      x={lx}
                      dy={lineIdx === 0 ? 0 : 12}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
                <circle
                  cx={outer.x}
                  cy={outer.y}
                  r={18}
                  fill="transparent"
                  role="button"
                  tabIndex={0}
                  aria-label={`${axis.label[lang]}: ${copy.dashboard.charts.radarAxisDetail(
                    axis.mastered,
                    axis.total,
                    axis.theoryDone,
                    axis.theoryTotal,
                  )}`}
                  className="cursor-pointer focus-ring"
                  onMouseEnter={() => setActiveIdx(i)}
                  onFocus={() => setActiveIdx(i)}
                  onClick={() => setActiveIdx(i)}
                  onKeyDown={(e) => handleEnterOrSpace(e, () => setActiveIdx(i))}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live readout + 2-item legend */}
      <div className="mt-2 flex flex-col gap-2.5 border-t border-border pt-3">
        {activeAxis ? (
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-foreground">
              {activeAxis.label[lang]}
            </span>
            <span className="font-mono tabular-nums text-muted-foreground">
              {copy.dashboard.charts.radarAxisDetail(
                activeAxis.mastered,
                activeAxis.total,
                activeAxis.theoryDone,
                activeAxis.theoryTotal,
              )}
            </span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            {copy.dashboard.charts.radarReadiness}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-status-green" aria-hidden="true" />
            {copy.dashboard.charts.radarMastery}
          </span>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Mastery Donut Chart                                                     */
/* -------------------------------------------------------------------------- */

interface MasteryDonutChartProps {
  mastered: number;
  yellow: number;
  red: number;
  unstarted: number;
  masteryPct: number;
  activeKey: MasterySliceKey | null;
  onActiveKeyChange: (key: MasterySliceKey | null) => void;
  lang: Language;
}

export function MasteryDonutChart({
  mastered,
  yellow,
  red,
  unstarted,
  masteryPct,
  activeKey,
  onActiveKeyChange,
  lang,
}: MasteryDonutChartProps) {
  const copy = getCopy(lang);
  const total = mastered + yellow + red + unstarted;
  const safeTotal = Math.max(1, total);
  const R = 52;
  const C = 2 * Math.PI * R;

  const slices: {
    key: Exclude<MasterySliceKey, 'none'>;
    value: number;
    label: string;
    color: string;
  }[] = [
    {
      key: 'green',
      value: mastered,
      label: copy.dashboard.legendMastered,
      color: 'hsl(var(--status-green))',
    },
    {
      key: 'yellow',
      value: yellow,
      label: copy.dashboard.legendYellow,
      color: 'hsl(var(--status-yellow))',
    },
    {
      key: 'red',
      value: red,
      label: copy.dashboard.legendRed,
      color: 'hsl(var(--status-red))',
    },
  ];

  let offset = 0;
  const arcs = slices.map((slice) => {
    const length = (slice.value / safeTotal) * C;
    const arc = { ...slice, length, offset };
    offset += length;
    return arc;
  });

  const centerInfo = (() => {
    if (activeKey === 'green') {
      return {
        pct: Math.round((mastered / safeTotal) * 100),
        label: copy.dashboard.legendMastered,
      };
    }
    if (activeKey === 'yellow') {
      return {
        pct: Math.round((yellow / safeTotal) * 100),
        label: copy.dashboard.legendYellow,
      };
    }
    if (activeKey === 'red') {
      return {
        pct: Math.round((red / safeTotal) * 100),
        label: copy.dashboard.legendRed,
      };
    }
    if (activeKey === 'none') {
      return {
        pct: Math.round((unstarted / safeTotal) * 100),
        label: copy.dashboard.legendUnstarted,
      };
    }
    return { pct: masteryPct, label: copy.dashboard.charts.donutCenterLabel };
  })();

  return (
    <svg
      viewBox="0 0 140 140"
      role="img"
      aria-label={`${copy.dashboard.masteryMixTitle}: ${masteryPct}%`}
      className="h-[132px] w-[132px] shrink-0 select-none"
      onMouseLeave={() => onActiveKeyChange(null)}
    >
      <title>{copy.dashboard.masteryMixTitle}</title>
      {/* Background unstarted track */}
      <circle
        cx={70}
        cy={70}
        r={R}
        fill="none"
        stroke="hsl(var(--surface-elevated))"
        strokeWidth={activeKey === 'none' ? 18 : 16}
        className="transition-all"
        onMouseEnter={() => onActiveKeyChange('none')}
      />

      <g transform="rotate(-90 70 70)">
        {arcs.map((arc) =>
          arc.value > 0 ? (
            <circle
              key={arc.key}
              cx={70}
              cy={70}
              r={R}
              fill="none"
              stroke={arc.color}
              strokeWidth={activeKey === arc.key ? 19 : 16}
              strokeDasharray={`${arc.length} ${C}`}
              strokeDashoffset={-arc.offset}
              role="button"
              tabIndex={0}
              aria-label={`${arc.label}: ${arc.value}/${total}`}
              className="cursor-pointer transition-all focus-ring"
              onMouseEnter={() => onActiveKeyChange(arc.key)}
              onFocus={() => onActiveKeyChange(arc.key)}
              onBlur={() => onActiveKeyChange(null)}
            />
          ) : null,
        )}
      </g>

      <text
        x={70}
        y={67}
        textAnchor="middle"
        fill="hsl(var(--foreground))"
        style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700 }}
      >
        {centerInfo.pct}%
      </text>
      <text
        x={70}
        y={84}
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        style={{ fontFamily: 'var(--font-sans)', fontSize: 10.5 }}
      >
        {centerInfo.label}
      </text>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Last 14 Days Activity SVG Mini Bar Chart                                */
/* -------------------------------------------------------------------------- */

interface ActivityBarChartSvgProps {
  activity: ActivityDayCell[];
  todayISO: string;
  lang: Language;
}

export function ActivityBarChartSvg({
  activity,
  todayISO,
  lang,
}: ActivityBarChartSvgProps) {
  const copy = getCopy(lang);
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const LEFT = 8;
  const RIGHT = 312;
  const TOP = 24;
  const BOTTOM = 86;
  const PLOT_W = RIGHT - LEFT;
  const PLOT_H = BOTTOM - TOP;

  const maxCount = Math.max(1, ...activity.map((d) => d.count));
  const countDays = Math.max(1, activity.length);
  const slotW = PLOT_W / countDays;
  const barW = Math.min(15, slotW * 0.68);

  const hoveredCell = hoveredIdx !== null ? activity[hoveredIdx] : null;
  const firstDate = activity[0]?.dateISO ?? todayISO;
  const midDate = activity[Math.floor(activity.length / 2)]?.dateISO ?? todayISO;
  const lastDate = activity[activity.length - 1]?.dateISO ?? todayISO;

  return (
    <svg
      viewBox="0 0 320 112"
      role="img"
      aria-label={copy.dashboard.activityTitle}
      className="h-auto w-full select-none"
      onMouseLeave={() => setHoveredIdx(null)}
    >
      <title>{copy.dashboard.activityTitle}</title>

      {/* Top readout (hovered bar detail) & max reference tick */}
      {hoveredCell ? (
        <text
          x={LEFT}
          y={15}
          textAnchor="start"
          fill="hsl(var(--primary))"
          style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}
        >
          {formatHumanDate(hoveredCell.dateISO, false, lang)}: {hoveredCell.count}{' '}
          {copy.dashboard.charts.activityAxisUnit}
        </text>
      ) : null}

      <line
        x1={LEFT}
        y1={TOP}
        x2={RIGHT}
        y2={TOP}
        stroke="hsl(var(--border))"
        strokeWidth={1}
        strokeDasharray="3 3"
      />
      <text
        x={RIGHT}
        y={15}
        textAnchor="end"
        fill="hsl(var(--muted-foreground))"
        style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}
      >
        {maxCount} {copy.dashboard.charts.activityAxisUnit}
      </text>

      {/* Baseline */}
      <line
        x1={LEFT}
        y1={BOTTOM}
        x2={RIGHT}
        y2={BOTTOM}
        stroke="hsl(var(--border-strong))"
        strokeWidth={1}
      />

      {/* 14 bars */}
      {activity.map((cell, i) => {
        const cx = LEFT + i * slotW + slotW / 2;
        const isToday = cell.dateISO === todayISO;
        const isHovered = hoveredIdx === i;
        const barH =
          cell.count > 0 ? Math.max(8, (cell.count / maxCount) * PLOT_H) : 4;
        const barY = BOTTOM - barH;
        const ariaText = copy.dashboard.activityCountAria(cell.dateISO, cell.count);

        return (
          <g key={cell.dateISO}>
            <rect
              x={cx - barW / 2}
              y={barY}
              width={barW}
              height={barH}
              rx={cell.count > 0 ? 3 : 2}
              fill={
                cell.count > 0
                  ? isToday
                    ? 'hsl(var(--status-green))'
                    : 'hsl(var(--primary))'
                  : 'hsl(var(--surface-elevated))'
              }
              stroke={
                isHovered
                  ? 'hsl(var(--foreground))'
                  : isToday && cell.count === 0
                    ? 'hsl(var(--border-strong))'
                    : 'none'
              }
              strokeWidth={isHovered ? 1.25 : 1}
              role="button"
              tabIndex={0}
              aria-label={ariaText}
              className="cursor-pointer focus-ring"
              onMouseEnter={() => setHoveredIdx(i)}
              onFocus={() => setHoveredIdx(i)}
              onBlur={() => setHoveredIdx(null)}
            />
          </g>
        );
      })}

      {/* Date axis labels */}
      <text
        x={LEFT}
        y={104}
        textAnchor="start"
        fill="hsl(var(--muted-foreground))"
        style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}
      >
        {formatHumanDate(firstDate, false, lang)}
      </text>
      <text
        x={(LEFT + RIGHT) / 2}
        y={104}
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}
      >
        {formatHumanDate(midDate, false, lang)}
      </text>
      <text
        x={RIGHT}
        y={104}
        textAnchor="end"
        fill="hsl(var(--foreground))"
        style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 600 }}
      >
        {formatHumanDate(lastDate, false, lang)}
      </text>
    </svg>
  );
}
