import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  HelpCircle,
  Layers,
  RotateCcw,
  Settings,
  Shuffle,
  SignalHigh,
  SignalLow,
  SignalMedium,
  Tag,
  Timer,
  Wrench,
} from 'lucide-react';
import { Language, TrackId } from '@/data/types';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { DURATION, EASE_OUT_EXPO } from '@/lib/motion';
import {
  BreakdownDimension,
  BreakdownTone,
  RingMetricMode,
  RoadmapBreakdown,
  RoadmapBreakdownRow,
  RoadmapRingStats,
} from '@/lib/roadmapBoard';
import { cn } from '@/lib/utils';
import { useTrack } from '@/tracks/TrackContext';
import { TRACK_IDS } from '@/tracks/registry';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/Input';
import { Panel } from '@/components/ui/Panel';

const RING_SIZE = 96;
const RING_CENTER = 48;
const RING_RADIUS = 40;
const RING_STROKE = 8;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const TONE_ICON_CLASS: Record<BreakdownTone, string> = {
  green: 'text-status-green-text',
  yellow: 'text-status-yellow-text',
  red: 'text-status-red-text',
  primary: 'text-primary',
  neutral: 'text-muted-foreground',
};

function getBreakdownIcon(row: RoadmapBreakdownRow): React.ComponentType<{ className?: string }> {
  if (row.dimension === 'difficulty') {
    if (row.key === 'Easy') return SignalLow;
    if (row.key === 'Medium') return SignalMedium;
    if (row.key === 'Hard') return SignalHigh;
  }
  if (row.dimension === 'exerciseType') {
    if (row.key === 'drill') return Wrench;
    if (row.key === 'design') return Layers;
    if (row.key === 'mock') return Timer;
  }
  return Tag;
}

export interface RoadmapStatsCardProps {
  ringMastered: RoadmapRingStats;
  ringAttempted: RoadmapRingStats;
  ringMode: RingMetricMode;
  onRingModeChange: (mode: RingMetricMode) => void;
  breakdown: RoadmapBreakdown;
  activeBreakdownKey: string | null;
  onToggleBreakdownKey: (key: string, dimension: BreakdownDimension) => void;
  activeTrackId?: TrackId;
  trackIds?: readonly TrackId[];
  onSwitchTrack: (id: TrackId) => void;
  hasActiveFilters: boolean;
  onPickRandom: () => void;
  onResetFilters: () => void;
  onOpenHelp: () => void;
  onOpenSettings: () => void;
  lang: Language;
  className?: string;
}

export function RoadmapStatsCard({
  ringMastered,
  ringAttempted,
  ringMode,
  onRingModeChange,
  breakdown,
  activeBreakdownKey,
  onToggleBreakdownKey,
  activeTrackId,
  trackIds = TRACK_IDS,
  onSwitchTrack,
  hasActiveFilters,
  onPickRandom,
  onResetFilters,
  onOpenHelp,
  onOpenSettings,
  lang,
  className,
}: RoadmapStatsCardProps) {
  const track = useTrack();
  const prefersReduced = Boolean(useReducedMotion());
  const copy = getCopy(lang);
  const statsCopy = copy.roadmapBoard.stats;
  const actionsCopy = copy.roadmapBoard.actions;

  const headingId = React.useId();
  const selectId = React.useId();

  const currentTrackId = activeTrackId ?? track.id;
  const activeRing = ringMode === 'attempted' ? ringAttempted : ringMastered;
  const activeRingLabel =
    ringMode === 'attempted' ? copy.roadmapBoard.settingsModal.ringModeAttempted : copy.roadmapBoard.settingsModal.ringModeMastered;
  const activeRingDef =
    ringMode === 'attempted' ? statsCopy.ringAttemptedDef : statsCopy.ringMasteredDef;

  const pctRatio = Math.min(1, Math.max(0, activeRing.pct / 100));
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - pctRatio);
  const ringArcColor =
    ringMode === 'attempted' ? 'hsl(var(--primary))' : 'hsl(var(--status-green))';
  const ringAria = statsCopy.ringAriaLabel(
    activeRingLabel,
    activeRing.value,
    activeRing.total,
    activeRing.pct,
  );

  const trackOptions = React.useMemo(() => {
    const ids = trackIds.includes(currentTrackId) ? trackIds : [currentTrackId, ...trackIds];
    return ids.map((id) => ({
      id,
      label: getTrackCopy(id, lang).trackLabel || (id === track.id ? track.label[lang] : id),
    }));
  }, [trackIds, currentTrackId, track.id, track.label, lang]);

  return (
    <Panel className={cn('shrink-0 overflow-hidden', className)}>
      <section aria-labelledby={headingId}>
        {/* Header: Heading + Track Selector */}
        <div className="flex flex-col gap-2 border-b border-border px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-2 lg:px-3 lg:py-1.5">
          <div className="flex items-center justify-between gap-2 lg:min-w-0">
            <h2
              id={headingId}
              className="text-sm font-semibold leading-snug text-foreground lg:truncate lg:text-[13px]"
            >
              {statsCopy.title}
            </h2>
            <label
              htmlFor={selectId}
              className="text-xs font-medium text-muted-foreground lg:sr-only"
            >
              {statsCopy.trackSelectorLabel}
            </label>
          </div>
          <SelectField
            id={selectId}
            value={currentTrackId}
            onChange={(e) => onSwitchTrack(e.target.value as TrackId)}
            className="h-9 w-full max-lg:min-h-[44px] lg:h-7 lg:w-[132px] lg:shrink-0 lg:px-2 lg:text-xs"
          >
            {trackOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </div>

        {/* Solved Progress Ring */}
        <div className="flex items-center gap-4 px-4 py-3.5 lg:gap-3 lg:px-3 lg:py-1.5">
          <div
            role="progressbar"
            aria-valuenow={activeRing.value}
            aria-valuemin={0}
            aria-valuemax={activeRing.total}
            aria-valuetext={ringAria}
            aria-label={ringAria}
            className="relative h-24 w-24 shrink-0 select-none lg:h-[68px] lg:w-[68px]"
          >
            <svg
              viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
              className="h-full w-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx={RING_CENTER}
                cy={RING_CENTER}
                r={RING_RADIUS}
                fill="none"
                stroke="hsl(var(--surface-elevated))"
                strokeWidth={RING_STROKE}
              />
              <motion.circle
                cx={RING_CENTER}
                cy={RING_CENTER}
                r={RING_RADIUS}
                fill="none"
                stroke={ringArcColor}
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                initial={false}
                animate={{ strokeDashoffset }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: DURATION.slow, ease: EASE_OUT_EXPO }
                }
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-xl font-bold leading-none tabular-nums text-foreground lg:text-base">
                {activeRing.pct}%
              </span>
              <span className="mt-1 font-mono text-[11px] leading-none tabular-nums text-muted-foreground lg:mt-0.5 lg:text-[10px]">
                {activeRing.value}/{activeRing.total}
              </span>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-2 lg:gap-1.5">
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight text-foreground lg:text-xs">
                {activeRingLabel}
              </p>
              <p className="mt-0.5 text-xs leading-snug text-muted-foreground lg:text-[11px] lg:leading-tight">
                {activeRingDef}
              </p>
            </div>

            <div
              role="group"
              aria-label={copy.roadmapBoard.settingsModal.ringModeLabel}
              className="grid grid-cols-2 gap-1 rounded-md border border-border bg-background p-0.5 lg:gap-0.5"
            >
              {(
                [
                  { mode: 'mastered', label: statsCopy.ringMasteredLabel },
                  { mode: 'attempted', label: statsCopy.ringAttemptedLabel },
                ] as const
              ).map((item) => {
                const selected = ringMode === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onRingModeChange(item.mode)}
                    className={cn(
                      'min-h-[32px] min-w-0 rounded-sm border px-2 py-1 text-xs font-medium leading-tight transition-colors duration-fast focus-ring max-lg:min-h-[44px] lg:min-h-[26px] lg:px-1.5 lg:py-0.5 lg:text-[11px]',
                      selected
                        ? 'border-primary/30 bg-primary-soft text-primary'
                        : 'border-transparent bg-transparent text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Breakdown Rows */}
        <div className="border-t border-border px-4 py-3 lg:px-3 lg:py-1.5">
          <div className="mb-1 flex items-baseline justify-between gap-2 lg:mb-1">
            <h3 className="text-xs font-semibold text-foreground">{statsCopy.breakdownTitle}</h3>
            <span className="text-[11px] text-muted-foreground lg:text-[10.5px]">
              {statsCopy.breakdownDimensions[breakdown.dimension]}
            </span>
          </div>
          <p className="mb-2 text-[11px] leading-snug text-muted-foreground lg:sr-only">
            {statsCopy.breakdownFilterHint}
          </p>

          <div className="flex flex-col gap-1.5 lg:gap-1">
            {breakdown.rows.map((row) => {
              const Icon = getBreakdownIcon(row);
              const isActive = activeBreakdownKey === row.key;
              const safeTotal = Math.max(1, row.total);
              const greenPct = (row.mastered / safeTotal) * 100;
              const yellowPct = (row.review / safeTotal) * 100;
              const redPct = (row.weak / safeTotal) * 100;
              const countValue = ringMode === 'attempted' ? row.attempted : row.mastered;

              return (
                <button
                  key={`${row.dimension}-${row.key}`}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={
                    isActive
                      ? `${statsCopy.breakdownActiveAria(row.label)} (${countValue}/${row.total})`
                      : undefined
                  }
                  onClick={() => onToggleBreakdownKey(row.key, row.dimension)}
                  className={cn(
                    'flex min-h-[38px] w-full flex-col justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-left transition-colors duration-fast focus-ring max-lg:min-h-[44px] lg:min-h-[36px] lg:gap-1.5 lg:px-2.5 lg:py-1.5',
                    isActive
                      ? 'border-primary/40 bg-primary-soft/60'
                      : 'border-border bg-background/60 hover:border-border-strong hover:bg-surface-elevated/50',
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium leading-snug text-foreground lg:text-[11.5px] lg:leading-snug">
                      <Icon
                        className={cn('h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3', TONE_ICON_CLASS[row.tone])}
                        aria-hidden="true"
                      />
                      <span className="truncate py-px">{row.label}</span>
                      {isActive ? (
                        <Check
                          className="h-3 w-3 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      ) : null}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] leading-snug tabular-nums text-muted-foreground">
                      {countValue}/{row.total}
                    </span>
                  </span>

                  <span
                    className="flex h-1.5 w-full gap-px overflow-hidden rounded-full bg-surface-elevated lg:h-1"
                    aria-hidden="true"
                  >
                    {greenPct > 0 ? (
                      <span
                        className="h-full bg-status-green"
                        style={{ width: `${greenPct}%` }}
                      />
                    ) : null}
                    {yellowPct > 0 ? (
                      <span
                        className="h-full bg-status-yellow"
                        style={{ width: `${yellowPct}%` }}
                      />
                    ) : null}
                    {redPct > 0 ? (
                      <span
                        className="h-full bg-status-red"
                        style={{ width: `${redPct}%` }}
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-2 border-t border-border p-3 lg:gap-1.5 lg:p-2">
          <div className="col-span-2 grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-1.5">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={onPickRandom}
              className="h-auto min-h-[40px] w-full whitespace-normal px-3 py-2 text-center leading-tight max-lg:min-h-[44px] lg:min-h-[30px] lg:px-2 lg:py-1 lg:text-[11px]"
            >
              <Shuffle className="h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3" aria-hidden="true" />
              <span>{actionsCopy.pickRandom}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!hasActiveFilters}
              onClick={onResetFilters}
              className="h-auto min-h-[36px] w-full whitespace-normal px-3 py-1.5 text-center leading-tight max-lg:min-h-[44px] lg:min-h-[30px] lg:w-auto lg:px-2 lg:py-1 lg:text-[11px]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3" aria-hidden="true" />
              <span>{actionsCopy.resetFilters}</span>
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenHelp}
            className="h-auto min-h-[36px] min-w-0 whitespace-normal px-2.5 py-1.5 text-center leading-tight max-lg:min-h-[44px] lg:min-h-[28px] lg:px-2 lg:py-1 lg:text-[11px]"
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3" aria-hidden="true" />
            <span>{actionsCopy.help}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenSettings}
            className="h-auto min-h-[36px] min-w-0 whitespace-normal px-2.5 py-1.5 text-center leading-tight max-lg:min-h-[44px] lg:min-h-[28px] lg:px-2 lg:py-1 lg:text-[11px]"
          >
            <Settings className="h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3" aria-hidden="true" />
            <span>{actionsCopy.settings}</span>
          </Button>
        </div>
      </section>
    </Panel>
  );
}
