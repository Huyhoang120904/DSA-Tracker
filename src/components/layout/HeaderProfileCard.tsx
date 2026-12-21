import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  Flame,
  LayoutDashboard,
  Map as MapIcon,
  RotateCcw,
  Target,
  User,
  X,
} from 'lucide-react';
import { Language, RouteKey, TrackId } from '@/data/types';
import { BackupReminderStatus } from '@/lib/backup';
import { CrossTrackSummary } from '@/lib/crossTrackStats';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { DURATION, EASE_OUT_EXPO } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Controls';

export interface HeaderProfileStats {
  total: number;
  attempted: number;
  green: number;
  yellow: number;
  red: number;
  dueCount: number;
  theoryDone: number;
  theoryTotal: number;
}

export interface HeaderProfileStreak {
  current: number;
  best: number;
  activeToday: boolean;
}

export interface HeaderProfileCardProps {
  stats: HeaderProfileStats;
  streak?: HeaderProfileStreak;
  activeTrackId: TrackId;
  lang: Language;
  onNavigate: (route: RouteKey) => void;
  crossTrack?: CrossTrackSummary;
  weeklySolved?: number;
  weeklyGoal?: number;
  onChangeWeeklyGoal?: (goal: number) => void;
  backupReminder?: BackupReminderStatus;
  onDismissBackupReminder?: () => void;
  className?: string;
}

const WEEKLY_GOAL_PRESETS = [5, 7, 10, 14] as const;

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export function HeaderProfileCard({
  stats,
  streak,
  activeTrackId,
  lang,
  onNavigate,
  crossTrack,
  weeklySolved,
  weeklyGoal,
  onChangeWeeklyGoal,
  backupReminder,
  onDismissBackupReminder,
  className,
}: HeaderProfileCardProps) {
  const [open, setOpen] = React.useState(false);
  const [scope, setScope] = React.useState<'active' | 'all'>('active');
  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const dialogId = React.useId();
  const headingId = React.useId();
  const prefersReduced = useReducedMotion();

  const text = getCopy(lang).profileCard;
  const trackCopy = getTrackCopy(activeTrackId, lang);

  const showingAll = scope === 'all' && crossTrack !== undefined;

  const currentStreak = showingAll
    ? crossTrack.currentStreak
    : (streak?.current ?? 0);
  const bestStreak = showingAll ? crossTrack.bestStreak : (streak?.best ?? 0);
  const activeToday = showingAll
    ? crossTrack.activeToday
    : (streak?.activeToday ?? false);

  const viewGreen = showingAll ? crossTrack.green : stats.green;
  const viewYellow = showingAll ? crossTrack.yellow : stats.yellow;
  const viewRed = showingAll ? crossTrack.red : stats.red;
  const viewMastered = showingAll ? crossTrack.mastered : stats.green;
  const viewAttempted = showingAll ? crossTrack.attempted : stats.attempted;
  const viewTotal = showingAll ? crossTrack.totalKnownItems : stats.total;

  const masteredPct = pct(viewMastered, viewTotal);
  const attemptedPct = pct(viewAttempted, viewTotal);
  const gWidth = viewTotal > 0 ? (viewGreen / viewTotal) * 100 : 0;
  const yWidth = viewTotal > 0 ? (viewYellow / viewTotal) * 100 : 0;
  const rWidth = viewTotal > 0 ? (viewRed / viewTotal) * 100 : 0;

  const triggerStreak = streak?.current ?? 0;
  const triggerActiveToday = streak?.activeToday ?? false;
  const showBackupDot = Boolean(backupReminder?.shouldRemind);

  const resolvedWeeklySolved = weeklySolved ?? crossTrack?.weeklySolved;
  const showWeeklyGoal =
    typeof resolvedWeeklySolved === 'number' && typeof weeklyGoal === 'number' && weeklyGoal > 0;
  const goalReached = showWeeklyGoal && resolvedWeeklySolved >= weeklyGoal;

  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && containerRef.current && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleNavigate = (route: RouteKey) => {
    setOpen(false);
    onNavigate(route);
  };

  const triggerAriaLabel = showBackupDot
    ? `${text.triggerAria(stats.green, stats.total, triggerStreak)} — ${text.backupNudgeTitle}`
    : text.triggerAria(stats.green, stats.total, triggerStreak);

  return (
    <div ref={containerRef} className={cn('relative flex shrink-0 items-center', className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? dialogId : undefined}
        aria-label={triggerAriaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'inline-flex h-9 max-w-full items-center gap-1.5 rounded-full border border-border bg-surface-elevated/60 px-1.5 text-xs text-foreground transition-colors hover:border-border-strong hover:bg-surface-elevated focus-ring sm:gap-2 sm:px-2.5',
          open && 'border-primary/50 bg-primary-soft/50',
        )}
      >
        <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary-soft text-primary">
          <User className="h-3.5 w-3.5" aria-hidden="true" />
          {triggerActiveToday ? (
            <span
              className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-status-green ring-1 ring-surface"
              aria-hidden="true"
            />
          ) : null}
          {showBackupDot ? (
            <span
              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-status-yellow ring-1 ring-surface"
              aria-hidden="true"
            />
          ) : null}
        </span>

        <span className="hidden items-center gap-1.5 font-mono tabular-nums md:inline-flex">
          <span className="font-semibold text-foreground">
            {`${stats.green}/${stats.total}`}
          </span>
          <span className="hidden text-muted-foreground xl:inline">{`${pct(stats.green, stats.total)}%`}</span>
        </span>

        <span
          className="inline-flex items-center gap-0.5 font-mono text-[11px] tabular-nums sm:text-xs"
          aria-hidden="true"
        >
          <Flame
            className={cn(
              'h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5',
              triggerStreak > 0 ? 'text-status-yellow' : 'text-muted-foreground',
            )}
          />
          <span className={cn(triggerStreak > 0 ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
            {`${triggerStreak}d`}
          </span>
        </span>

        <ChevronDown
          className={cn(
            'hidden h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-fast md:block',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={dialogId}
            role="dialog"
            aria-labelledby={headingId}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: prefersReduced ? 0 : DURATION.fast, ease: EASE_OUT_EXPO }}
            className="fixed right-3 top-[calc(var(--header-height)+0.5rem)] z-50 max-h-[min(82dvh,560px)] w-[min(320px,calc(100vw-1.5rem))] overflow-y-auto rounded-lg border border-border-strong bg-surface p-4 text-foreground shadow-lg sm:absolute sm:right-0 sm:top-full sm:mt-2"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary-soft text-primary">
                  <User className="h-4 w-4" aria-hidden="true" />
                  {activeToday ? (
                    <span
                      className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-status-green ring-2 ring-surface"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
                <div className="min-w-0">
                  <h2 id={headingId} className="truncate text-sm font-semibold text-foreground">
                    {text.learnerName}
                  </h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <Badge variant="primary" className="text-[10px]">
                      {showingAll
                        ? text.tracksTracked(crossTrack.tracksWithData)
                        : trackCopy.shortLabel}
                    </Badge>
                    {activeToday ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-status-green-text">
                        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {text.activeToday}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            {/* Scope Toggle: Active Track | All Tracks */}
            {crossTrack ? (
              <div
                role="group"
                aria-label={text.dialogLabel}
                className="mb-3 grid grid-cols-2 gap-1 rounded-md border border-border bg-background p-0.5"
              >
                {(
                  [
                    { key: 'active', label: text.scopeActive },
                    { key: 'all', label: text.scopeAll },
                  ] as const
                ).map((item) => {
                  const selected = scope === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setScope(item.key)}
                      className={cn(
                        'min-h-[30px] rounded-sm border px-2 py-1 text-xs font-medium transition-colors duration-fast focus-ring max-lg:min-h-[40px]',
                        selected
                          ? 'border-primary/30 bg-primary-soft text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* 4-tile KPI Grid */}
            <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
              <div className="rounded-md border border-border bg-background/60 px-2.5 py-2">
                <div className="text-[11px] text-muted-foreground">{text.mastered}</div>
                <div className="mt-0.5 flex items-baseline justify-between gap-1 font-mono tabular-nums">
                  <span className="text-sm font-bold text-status-green-text">
                    {viewTotal > 0 ? `${viewMastered}/${viewTotal}` : viewMastered}
                  </span>
                  {viewTotal > 0 ? (
                    <span className="text-[11px] text-muted-foreground">{masteredPct}%</span>
                  ) : null}
                </div>
              </div>

              <div className="rounded-md border border-border bg-background/60 px-2.5 py-2">
                <div className="text-[11px] text-muted-foreground">{text.attempted}</div>
                <div className="mt-0.5 flex items-baseline justify-between gap-1 font-mono tabular-nums">
                  <span className="text-sm font-bold text-foreground">
                    {viewTotal > 0 ? `${viewAttempted}/${viewTotal}` : viewAttempted}
                  </span>
                  {viewTotal > 0 ? (
                    <span className="text-[11px] text-muted-foreground">{attemptedPct}%</span>
                  ) : null}
                </div>
              </div>

              <div className="rounded-md border border-border bg-background/60 px-2.5 py-2">
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Flame
                    className={cn(
                      'h-3 w-3 shrink-0',
                      currentStreak > 0 ? 'text-status-yellow' : 'text-muted-foreground',
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate">{text.currentStreak}</span>
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                  {currentStreak}{' '}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {text.daysUnit(currentStreak)}
                  </span>
                </div>
              </div>

              <div className="rounded-md border border-border bg-background/60 px-2.5 py-2">
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Award
                    className={cn(
                      'h-3 w-3 shrink-0',
                      bestStreak > 0 ? 'text-primary' : 'text-muted-foreground',
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate">{text.bestStreak}</span>
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                  {bestStreak}{' '}
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {text.daysUnit(bestStreak)}
                  </span>
                </div>
              </div>
            </div>

            {/* G/Y/R Mastery Mix */}
            <div className="mt-3 border-t border-border pt-3">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-foreground">{text.masteryMix}</span>
                <span className="font-mono tabular-nums text-muted-foreground">
                  {viewTotal > 0 ? `${viewAttempted}/${viewTotal}` : viewAttempted}
                </span>
              </div>
              <div
                role="img"
                aria-label={`${text.masteryMix}: ${text.green} ${viewGreen}, ${text.yellow} ${viewYellow}, ${text.red} ${viewRed}`}
                className="flex h-2 w-full gap-px overflow-hidden rounded-full bg-surface-elevated"
              >
                {gWidth > 0 ? (
                  <div className="h-full bg-status-green" style={{ width: `${gWidth}%` }} />
                ) : null}
                {yWidth > 0 ? (
                  <div className="h-full bg-status-yellow" style={{ width: `${yWidth}%` }} />
                ) : null}
                {rWidth > 0 ? (
                  <div className="h-full bg-status-red" style={{ width: `${rWidth}%` }} />
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                <span className="inline-flex items-center gap-1 text-status-green-text">
                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="font-sans">{text.green}</span> {viewGreen}
                </span>
                <span className="inline-flex items-center gap-1 text-status-yellow-text">
                  <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="font-sans">{text.yellow}</span> {viewYellow}
                </span>
                <span className="inline-flex items-center gap-1 text-status-red-text">
                  <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="font-sans">{text.red}</span> {viewRed}
                </span>
              </div>

              {showingAll && crossTrack.perTrack.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {crossTrack.perTrack.map((entry) => (
                    <Badge
                      key={entry.id}
                      variant="neutral"
                      className="font-mono text-[10px] tabular-nums"
                    >
                      <span className="font-sans">{getTrackCopy(entry.id, lang).shortLabel}</span>
                      {' · '}
                      {entry.mastered}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Weekly Goal Progress + Presets */}
            {showWeeklyGoal ? (
              <div className="mt-3 border-t border-border pt-3">
                <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <Target className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                    <span>{text.weeklyGoalLabel}</span>
                  </span>
                  <span
                    className={cn(
                      'font-mono tabular-nums',
                      goalReached ? 'font-semibold text-status-green-text' : 'text-muted-foreground',
                    )}
                  >
                    {goalReached
                      ? text.weeklyGoalReached
                      : text.weeklyGoalProgress(resolvedWeeklySolved, weeklyGoal)}
                  </span>
                </div>

                <ProgressBar
                  value={resolvedWeeklySolved}
                  max={weeklyGoal}
                  className="h-1.5"
                  indicatorClassName={goalReached ? 'bg-status-green' : 'bg-primary'}
                  label={text.weeklyGoalLabel}
                />

                {onChangeWeeklyGoal ? (
                  <div
                    role="group"
                    aria-label={text.weeklyGoalPresetsAria}
                    className="mt-2 grid grid-cols-4 gap-1"
                  >
                    {WEEKLY_GOAL_PRESETS.map((preset) => {
                      const active = weeklyGoal === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onChangeWeeklyGoal(preset)}
                          className={cn(
                            'min-h-[28px] rounded-sm border font-mono text-[11px] font-medium tabular-nums transition-colors duration-fast focus-ring max-lg:min-h-[36px]',
                            active
                              ? 'border-primary/40 bg-primary-soft text-primary'
                              : 'border-border bg-background/60 text-muted-foreground hover:border-border-strong hover:text-foreground',
                          )}
                        >
                          {preset}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Backup Nudge Banner */}
            {backupReminder?.shouldRemind ? (
              <div
                role="status"
                className="mt-3 rounded-md border border-status-yellow/35 bg-status-yellow-soft/60 px-2.5 py-2 text-xs text-status-yellow-text"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1 font-semibold">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{text.backupNudgeTitle}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug">
                      {backupReminder.neverExported || backupReminder.daysSinceExport === null
                        ? text.backupNudgeNever
                        : text.backupNudgeDesc(backupReminder.daysSinceExport)}
                    </p>
                  </div>
                  {onDismissBackupReminder ? (
                    <button
                      type="button"
                      onClick={onDismissBackupReminder}
                      aria-label={text.backupNudgeDismiss}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-status-yellow-text transition-colors hover:bg-background/30 focus-ring"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleNavigate('settings')}
                    className="h-7 px-2.5 text-[11px]"
                  >
                    {text.backupNudgeCta}
                  </Button>
                  {onDismissBackupReminder ? (
                    <button
                      type="button"
                      onClick={onDismissBackupReminder}
                      className="text-[11px] font-medium underline-offset-2 hover:underline focus-ring"
                    >
                      {text.backupNudgeDismiss}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Compact Summary Rows (active track only) */}
            {!showingAll ? (
              <dl className="mt-3 divide-y divide-border border-t border-border text-xs">
                <div className="flex items-center justify-between py-2">
                  <dt className="text-muted-foreground">{text.theory}</dt>
                  <dd className="font-mono font-semibold tabular-nums text-foreground">
                    {stats.theoryDone}/{stats.theoryTotal}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-muted-foreground">{text.dueReview}</dt>
                  <dd
                    className={cn(
                      'font-mono font-semibold tabular-nums',
                      stats.dueCount > 0 ? 'text-status-yellow-text' : 'text-foreground',
                    )}
                  >
                    {stats.dueCount}
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="mt-3" />
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleNavigate('dashboard')}
                className="min-h-[36px] max-lg:min-h-[44px]"
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{text.openDashboard}</span>
              </Button>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={() => handleNavigate('roadmap')}
                className="min-h-[36px] max-lg:min-h-[44px]"
              >
                <MapIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{text.openRoadmap}</span>
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
