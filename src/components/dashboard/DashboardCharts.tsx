import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Language } from '@/data/types';
import {
  ActivityDayCell,
  SkillRadarAxis,
  WeeklyCumulativePoint,
} from '@/lib/dashboardMetrics';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { EASE_OUT_EXPO, SPRING_INDICATOR } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { AnimatedNumber } from '@/components/ui/MotionPrimitives';
import { stripInlineMarkdown } from '@/lib/inlineMarkdown';
import { useTrack } from '@/tracks/TrackContext';

type MasterySliceKey = 'green' | 'yellow' | 'red' | 'none';

const TOKEN = {
  primary: 'hsl(var(--primary))',
  green: 'hsl(var(--status-green))',
  yellow: 'hsl(var(--status-yellow))',
  red: 'hsl(var(--status-red))',
  border: 'hsl(var(--border))',
  borderStrong: 'hsl(var(--border-strong))',
  mutedFg: 'hsl(var(--muted-foreground))',
  fg: 'hsl(var(--foreground))',
  surface: 'hsl(var(--surface))',
  elevated: 'hsl(var(--surface-elevated))',
};

const AXIS_TICK_STYLE = {
  fill: TOKEN.mutedFg,
  fontFamily: 'var(--font-mono)',
  fontSize: 11,
};

const TOOLTIP_WRAPPER_CLASS =
  'rounded-md border border-border-strong bg-surface/95 px-3 py-2 text-xs shadow-md backdrop-blur-sm';

/* -------------------------------------------------------------------------- */
/* 1. Weekly Progress Chart Card (Recharts Burn-Up & Stacked Columns)         */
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
  const prefersReduced = Boolean(useReducedMotion());
  const [chartMode, setChartMode] = React.useState<'burnup' | 'columns'>('burnup');
  const [focusedWeek, setFocusedWeek] = React.useState<number>(
    activeWeek ?? data[0]?.week ?? 1,
  );

  React.useEffect(() => {
    if (activeWeek && data.some((d) => d.week === activeWeek)) {
      setFocusedWeek(activeWeek);
    }
  }, [activeWeek, data]);

  const chartData = React.useMemo(
    () =>
      data.map((d) => ({
        ...d,
        weekLabel: `${copy.timetable.weekPrefix}${d.week}`,
        weekUnstarted: Math.max(0, d.weekTotal - d.weekMastered - d.weekYellow - d.weekRed),
      })),
    [data, copy.timetable.weekPrefix],
  );

  const focusedPoint = data.find((d) => d.week === focusedWeek) ?? data[0];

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

  const maxPlanned = Math.max(1, ...data.map((d) => d.plannedTotal));
  const burnUpTicks =
    maxPlanned === 96 ? [0, 24, 48, 72, 96] : undefined;

  return (
    <section className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">
            {copy.dashboard.charts.paceTitle}
          </h2>
          <p className="mt-1 font-mono text-xs leading-relaxed tabular-nums text-primary">
            {readoutText}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={copy.dashboard.charts.paceTitle}
          className="inline-flex w-fit shrink-0 rounded-md border border-border bg-background p-0.5"
        >
          {(
            [
              { id: 'burnup', label: copy.dashboard.charts.tabBurnUp },
              { id: 'columns', label: copy.dashboard.charts.tabColumns },
            ] as const
          ).map((tab) => {
            const active = chartMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setChartMode(tab.id)}
                className={cn(
                  'relative min-h-[32px] rounded-sm px-2.5 py-1 text-xs font-medium transition-colors focus-ring',
                  active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="dashboard-chart-mode"
                    transition={SPRING_INDICATOR}
                    className="absolute inset-0 rounded-sm bg-primary-soft"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 h-[220px] w-full min-w-0 sm:h-[248px]">
        {chartMode === 'burnup' ? (
          <motion.div
            key="burnup"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="h-full w-full"
          >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={chartData}
                  margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                  onMouseMove={(state) => {
                    const idx =
                      typeof state?.activeTooltipIndex === 'number'
                        ? state.activeTooltipIndex
                        : -1;
                    if (idx >= 0 && chartData[idx]) {
                      setFocusedWeek(chartData[idx].week);
                    }
                  }}
                  onClick={(state) => {
                    const idx =
                      typeof state?.activeTooltipIndex === 'number'
                        ? state.activeTooltipIndex
                        : -1;
                    if (idx >= 0 && chartData[idx]) {
                      onOpenWeekPractice(chartData[idx].week);
                    }
                  }}
                >
                  <defs>
                    <linearGradient id="cadence-attempted-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={TOKEN.primary} stopOpacity={0.26} />
                      <stop offset="95%" stopColor={TOKEN.primary} stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="cadence-mastered-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={TOKEN.green} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={TOKEN.green} stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke={TOKEN.border}
                    strokeDasharray="4 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="weekLabel"
                    tick={AXIS_TICK_STYLE}
                    tickLine={false}
                    axisLine={{ stroke: TOKEN.border }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    ticks={burnUpTicks}
                    domain={[0, maxPlanned]}
                    tick={AXIS_TICK_STYLE}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ stroke: TOKEN.borderStrong, strokeDasharray: '3 3' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const row = payload[0]?.payload as (typeof chartData)[number] | undefined;
                      if (!row) return null;
                      return (
                        <div className={TOOLTIP_WRAPPER_CLASS}>
                          <div className="mb-1 flex items-center justify-between gap-4 font-mono font-semibold text-foreground">
                            <span>{row.weekLabel}</span>
                            {row.theoryDone ? (
                              <span className="text-[11px] text-status-green-text">
                                {copy.timetable.theoryDoneTag}
                              </span>
                            ) : null}
                          </div>
                          <div className="flex flex-col gap-0.5 font-mono text-[11px] tabular-nums">
                            <span className="text-muted-foreground">
                              {copy.dashboard.charts.legendPlanned}: {row.plannedTotal}
                            </span>
                            <span className="text-primary">
                              {copy.dashboard.charts.legendAttempted}: {row.attemptedTotal}
                            </span>
                            <span className="text-status-green-text">
                              {copy.dashboard.charts.legendMastered}: {row.masteredTotal}
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="plannedTotal"
                    stroke={TOKEN.borderStrong}
                    strokeWidth={1.75}
                    strokeDasharray="5 4"
                    dot={false}
                    activeDot={false}
                    isAnimationActive={!prefersReduced}
                    animationDuration={500}
                  />
                  <Area
                    type="monotone"
                    dataKey="attemptedTotal"
                    stroke={TOKEN.primary}
                    strokeWidth={2}
                    fill="url(#cadence-attempted-grad)"
                    dot={{ r: 2.5, fill: TOKEN.primary, strokeWidth: 0 }}
                    activeDot={{ r: 4.5, fill: TOKEN.primary, stroke: TOKEN.surface, strokeWidth: 2 }}
                    isAnimationActive={!prefersReduced}
                    animationDuration={550}
                  />
                  <Area
                    type="monotone"
                    dataKey="masteredTotal"
                    stroke={TOKEN.green}
                    strokeWidth={2.25}
                    fill="url(#cadence-mastered-grad)"
                    dot={{ r: 3, fill: TOKEN.green, strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: TOKEN.green, stroke: TOKEN.surface, strokeWidth: 2 }}
                    isAnimationActive={!prefersReduced}
                    animationDuration={620}
                  />
                </ComposedChart>
              </ResponsiveContainer>
          </motion.div>
        ) : (
          <motion.div
            key="columns"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="h-full w-full"
          >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                  barCategoryGap="24%"
                  onMouseMove={(state) => {
                    const idx =
                      typeof state?.activeTooltipIndex === 'number'
                        ? state.activeTooltipIndex
                        : -1;
                    if (idx >= 0 && chartData[idx]) {
                      setFocusedWeek(chartData[idx].week);
                    }
                  }}
                  onClick={(state) => {
                    const idx =
                      typeof state?.activeTooltipIndex === 'number'
                        ? state.activeTooltipIndex
                        : -1;
                    if (idx >= 0 && chartData[idx]) {
                      onOpenWeekPractice(chartData[idx].week);
                    }
                  }}
                >
                  <CartesianGrid
                    stroke={TOKEN.border}
                    strokeDasharray="4 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="weekLabel"
                    tick={AXIS_TICK_STYLE}
                    tickLine={false}
                    axisLine={{ stroke: TOKEN.border }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={AXIS_TICK_STYLE}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(var(--surface-elevated) / 0.5)' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const row = payload[0]?.payload as (typeof chartData)[number] | undefined;
                      if (!row) return null;
                      return (
                        <div className={TOOLTIP_WRAPPER_CLASS}>
                          <div className="mb-1 font-mono font-semibold text-foreground">
                            {row.weekLabel} ({row.weekMastered}/{row.weekTotal})
                          </div>
                          <div className="flex flex-col gap-0.5 font-mono text-[11px] tabular-nums">
                            <span className="text-status-green-text">
                              {copy.dashboard.legendMastered}: {row.weekMastered}
                            </span>
                            <span className="text-status-yellow-text">
                              {copy.dashboard.legendYellow}: {row.weekYellow}
                            </span>
                            <span className="text-status-red-text">
                              {copy.dashboard.legendRed}: {row.weekRed}
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="weekMastered"
                    stackId="a"
                    fill={TOKEN.green}
                    radius={[0, 0, 2, 2]}
                    isAnimationActive={!prefersReduced}
                    animationDuration={450}
                  />
                  <Bar
                    dataKey="weekYellow"
                    stackId="a"
                    fill={TOKEN.yellow}
                    isAnimationActive={!prefersReduced}
                    animationDuration={480}
                  />
                  <Bar
                    dataKey="weekRed"
                    stackId="a"
                    fill={TOKEN.red}
                    isAnimationActive={!prefersReduced}
                    animationDuration={510}
                  />
                  <Bar
                    dataKey="weekUnstarted"
                    stackId="a"
                    fill={TOKEN.elevated}
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={!prefersReduced}
                    animationDuration={540}
                  />
                </BarChart>
              </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {/* Explicit Legend + Usage Hint */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
        {chartMode === 'burnup' ? (
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-border-strong"
                aria-hidden="true"
              />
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
/* 2. Skill Radar Chart Card (Recharts 8-Domain Radar + Interactive Pills)    */
/* -------------------------------------------------------------------------- */

interface SkillRadarChartCardProps {
  axes: SkillRadarAxis[];
  lang: Language;
}

export function SkillRadarChartCard({ axes, lang }: SkillRadarChartCardProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIdx, setActiveIdx] = React.useState(0);

  const radarData = React.useMemo(
    () =>
      axes.map((axis, idx) => {
        const domain = stripInlineMarkdown(axis.label[lang]);
        return {
          idx,
          id: axis.id,
          domain,
          shortDomain: domain.length > 13 ? `${domain.slice(0, 12)}…` : domain,
          readiness: axis.readinessPct,
          mastery: axis.masteryPct,
          mastered: axis.mastered,
          total: axis.total,
          theoryDone: axis.theoryDone,
          theoryTotal: axis.theoryTotal,
        };
      }),
    [axes, lang],
  );

  const activeAxis = axes[activeIdx] ?? axes[0];

  return (
    <section className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-foreground">
          {trackCopy.dashboardRadarTitle}
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {copy.dashboard.charts.radarSubtitle}
        </p>
      </div>

      <div className="mt-2 h-[225px] w-full min-w-0 sm:h-[248px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={radarData} outerRadius="68%">
            <PolarGrid stroke={TOKEN.border} strokeDasharray="3 3" />
            <PolarAngleAxis
              dataKey="shortDomain"
              tick={{
                fill: TOKEN.mutedFg,
                fontFamily: 'var(--font-sans)',
                fontSize: 10.5,
              }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof radarData)[number] | undefined;
                if (!row) return null;
                return (
                  <div className={TOOLTIP_WRAPPER_CLASS}>
                    <div className="mb-1 font-semibold text-foreground">{row.domain}</div>
                    <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {copy.dashboard.charts.radarAxisDetail(
                        row.mastered,
                        row.total,
                        row.theoryDone,
                        row.theoryTotal,
                      )}
                    </div>
                  </div>
                );
              }}
            />
            <Radar
              name={copy.dashboard.charts.radarReadiness}
              dataKey="readiness"
              stroke={TOKEN.primary}
              fill={TOKEN.primary}
              fillOpacity={0.16}
              strokeWidth={1.75}
              isAnimationActive={!prefersReduced}
              animationDuration={550}
            />
            <Radar
              name={copy.dashboard.charts.radarMastery}
              dataKey="mastery"
              stroke={TOKEN.green}
              fill={TOKEN.green}
              fillOpacity={0.28}
              strokeWidth={2.2}
              isAnimationActive={!prefersReduced}
              animationDuration={620}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Touch & Keyboard Accessible Domain Selector Pills */}
      <div className="no-scrollbar -mx-1 mt-1 flex items-center gap-1 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {axes.map((axis, idx) => {
          const isSelected = idx === activeIdx;
          return (
            <button
              key={axis.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-pressed={isSelected}
              className={cn(
                'shrink-0 rounded-sm border px-2 py-1 text-[11px] font-medium transition-colors focus-ring',
                isSelected
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
              )}
            >
              {stripInlineMarkdown(axis.label[lang])}
            </button>
          );
        })}
      </div>

      {/* Live readout + 2-item legend */}
      <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
        {activeAxis ? (
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-foreground">
              {stripInlineMarkdown(activeAxis.label[lang])}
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
/* 3. Mastery Donut Chart (Recharts PieChart + NumberFlow Center)             */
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
  const prefersReduced = Boolean(useReducedMotion());
  const total = mastered + yellow + red + unstarted;
  const safeTotal = Math.max(1, total);

  const allSlices: {
    key: MasterySliceKey;
    value: number;
    label: string;
    color: string;
  }[] = [
    { key: 'green', value: mastered, label: copy.dashboard.legendMastered, color: TOKEN.green },
    { key: 'yellow', value: yellow, label: copy.dashboard.legendYellow, color: TOKEN.yellow },
    { key: 'red', value: red, label: copy.dashboard.legendRed, color: TOKEN.red },
    { key: 'none', value: unstarted, label: copy.dashboard.legendUnstarted, color: TOKEN.elevated },
  ];
  const slices = allSlices.filter((s) => s.value > 0);

  const pieData =
    slices.length > 0
      ? slices
      : [{ key: 'none' as MasterySliceKey, value: 1, label: copy.dashboard.legendUnstarted, color: TOKEN.elevated }];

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
    <div
      className="relative h-[136px] w-[136px] shrink-0 select-none"
      role="img"
      aria-label={`${copy.dashboard.masteryMixTitle}: ${masteryPct}%`}
      onMouseLeave={() => onActiveKeyChange(null)}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="50%"
            startAngle={90}
            endAngle={-270}
            innerRadius={44}
            outerRadius={60}
            paddingAngle={pieData.length > 1 ? 1.5 : 0}
            stroke="none"
            isAnimationActive={!prefersReduced}
            animationDuration={550}
            onMouseEnter={(_, idx) => {
              const item = pieData[idx];
              if (item) onActiveKeyChange(item.key);
            }}
            onClick={(_, idx) => {
              const item = pieData[idx];
              if (!item) return;
              onActiveKeyChange(activeKey === item.key ? null : item.key);
            }}
          >
            {pieData.map((entry) => {
              const isHighlighted = activeKey === entry.key;
              const isDimmed = activeKey !== null && activeKey !== entry.key;
              return (
                <Cell
                  key={entry.key}
                  fill={entry.color}
                  fillOpacity={isDimmed ? 0.35 : 1}
                  stroke={isHighlighted ? TOKEN.fg : 'none'}
                  strokeWidth={isHighlighted ? 1.5 : 0}
                  className="cursor-pointer outline-none transition-opacity duration-fast"
                />
              );
            })}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
        <span className="font-mono text-xl font-bold leading-none tabular-nums text-foreground">
          <AnimatedNumber value={centerInfo.pct} suffix="%" />
        </span>
        <span className="mt-1 max-w-[82px] truncate text-[10.5px] leading-tight text-muted-foreground">
          {centerInfo.label}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Last 14 Days Activity Mini Bar Chart (Recharts BarChart)                */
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
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const prefersReduced = Boolean(useReducedMotion());

  const maxCount = React.useMemo(
    () => Math.max(4, ...activity.map((cell) => cell.count)),
    [activity],
  );

  const chartData = React.useMemo(
    () =>
      activity.map((cell) => ({
        ...cell,
        displayCount: cell.count > 0 ? cell.count : maxCount * 0.06,
        shortDate: formatHumanDate(cell.dateISO, false, lang),
        isToday: cell.dateISO === todayISO,
      })),
    [activity, maxCount, todayISO, lang],
  );

  const firstDate = activity[0]?.dateISO ?? todayISO;
  const midDate = activity[Math.floor(activity.length / 2)]?.dateISO ?? todayISO;
  const lastDate = activity[activity.length - 1]?.dateISO ?? todayISO;

  return (
    <div
      className="flex w-full flex-col gap-1.5 select-none"
      role="img"
      aria-label={copy.dashboard.activityTitle}
    >
      <div className="h-[104px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 2, left: 2, bottom: 2 }} barCategoryGap="24%">
            <YAxis hide domain={[0, maxCount]} />
            <Tooltip
              cursor={{ fill: 'hsl(var(--surface-elevated) / 0.55)' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof chartData)[number] | undefined;
                if (!row) return null;
                return (
                  <div className={TOOLTIP_WRAPPER_CLASS}>
                    <div className="font-mono text-[11px] font-semibold text-foreground">
                      {row.shortDate}
                    </div>
                    <div className="font-mono text-[11px] tabular-nums text-primary">
                      {row.count} {trackCopy.dashboardActivityAxisUnit}
                    </div>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="displayCount"
              radius={[3, 3, 1, 1]}
              isAnimationActive={!prefersReduced}
              animationDuration={460}
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.dateISO}
                  fill={
                    entry.count > 0
                      ? entry.isToday
                        ? TOKEN.green
                        : TOKEN.primary
                      : TOKEN.elevated
                  }
                  stroke={entry.isToday && entry.count === 0 ? TOKEN.borderStrong : 'none'}
                  strokeWidth={1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-muted-foreground">
        <span>{formatHumanDate(firstDate, false, lang)}</span>
        <span>{formatHumanDate(midDate, false, lang)}</span>
        <span className="font-semibold text-foreground">{formatHumanDate(lastDate, false, lang)}</span>
      </div>
    </div>
  );
}
