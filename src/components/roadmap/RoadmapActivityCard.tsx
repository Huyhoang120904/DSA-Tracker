import * as React from 'react';
import { Award, ChevronLeft, ChevronRight, Clock, Flame } from 'lucide-react';
import { Language } from '@/data/types';
import {
  formatMonthYear,
  getCalendarWeekdayHeaders,
  parseISODate,
  shiftMonth,
} from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import {
  EndOfDayCountdown,
  SkippedDayPolicy,
  computeStreaks,
  getActivityHeatLevel,
  getEndOfDayCountdown,
  getMonthCalendarGrid,
} from '@/lib/streaks';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';

function extractDaysUnitSuffix(formatted: string, value: number): string {
  return formatted.replace(String(value), '').trim();
}

export interface RoadmapActivityCardProps {
  activityLog: Readonly<Record<string, number>>;
  skippedDates?: readonly string[] | ReadonlySet<string>;
  todayISO: string;
  policy: SkippedDayPolicy;
  lang: Language;
  className?: string;
}

export function RoadmapActivityCard({
  activityLog,
  skippedDates,
  todayISO,
  policy,
  lang,
  className,
}: RoadmapActivityCardProps) {
  const copy = getCopy(lang);
  const boardCalCopy = copy.roadmapBoard.calendar;
  const streakCopy = copy.roadmapBoard.streaks;
  const headingId = React.useId();

  const todayDate = React.useMemo(() => parseISODate(todayISO), [todayISO]);
  const todayYear = todayDate.getUTCFullYear();
  const todayMonth = todayDate.getUTCMonth();

  const [view, setView] = React.useState<{ year: number; month: number }>({
    year: todayYear,
    month: todayMonth,
  });

  // Guard countdown interval strictly inside useEffect for SSR safety
  const [countdown, setCountdown] = React.useState<EndOfDayCountdown | null>(null);
  React.useEffect(() => {
    setCountdown(getEndOfDayCountdown());
    const id = window.setInterval(() => {
      setCountdown(getEndOfDayCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const skippedSet = React.useMemo(
    () => (skippedDates ? new Set(skippedDates) : new Set<string>()),
    [skippedDates],
  );

  const streaks = React.useMemo(
    () => computeStreaks(activityLog, todayISO, skippedDates, { policy }),
    [activityLog, todayISO, skippedDates, policy],
  );

  const weekdayHeaders = React.useMemo(() => getCalendarWeekdayHeaders(lang), [lang]);
  const cells = React.useMemo(
    () => getMonthCalendarGrid(view.year, view.month, 1, todayISO),
    [view.year, view.month, todayISO],
  );

  const isViewingCurrentMonth = view.year === todayYear && view.month === todayMonth;

  const handleShiftMonth = (delta: number) => {
    setView((prev) => {
      const next = shiftMonth(prev.year, prev.month, delta);
      return { year: next.year, month: next.monthIndex };
    });
  };

  const handleJumpToToday = () => {
    setView({ year: todayYear, month: todayMonth });
  };

  const currentUnit = extractDaysUnitSuffix(
    streakCopy.daysUnit(streaks.currentStreak),
    streaks.currentStreak,
  );
  const bestUnit = extractDaysUnitSuffix(
    streakCopy.daysUnit(streaks.bestStreak),
    streaks.bestStreak,
  );

  return (
    <Panel className={cn('shrink-0 overflow-hidden', className)}>
      <section aria-labelledby={headingId}>
        <h2 id={headingId} className="sr-only">
          {boardCalCopy.title}
        </h2>

        {/* Current & Best Streak Tiles */}
        <div className="grid grid-cols-2 divide-x divide-border border-b border-border">
          <div className="flex flex-col gap-0.5 px-3.5 py-3 lg:gap-0 lg:px-3 lg:py-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium leading-snug text-muted-foreground lg:text-[11px] lg:leading-snug">
              <Flame
                className={cn(
                  'h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3',
                  streaks.currentStreak > 0
                    ? 'text-status-yellow'
                    : 'text-muted-foreground',
                )}
                aria-hidden="true"
              />
              <span className="truncate">{streakCopy.currentStreakLabel}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-lg font-bold leading-tight tabular-nums text-foreground lg:text-base">
                {streaks.currentStreak}
              </span>
              <span className="text-xs text-muted-foreground lg:text-[11px]">{currentUnit}</span>
            </div>
          </div>

          <div className="flex flex-col gap-0.5 px-3.5 py-3 lg:gap-0 lg:px-3 lg:py-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium leading-snug text-muted-foreground lg:text-[11px] lg:leading-snug">
              <Award
                className={cn(
                  'h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3',
                  streaks.bestStreak > 0 ? 'text-primary' : 'text-muted-foreground',
                )}
                aria-hidden="true"
              />
              <span className="truncate">{streakCopy.bestStreakLabel}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-lg font-bold leading-tight tabular-nums text-foreground lg:text-base">
                {streaks.bestStreak}
              </span>
              <span className="text-xs text-muted-foreground lg:text-[11px]">{bestUnit}</span>
            </div>
          </div>
        </div>

        {/* Concise Streak Prompt & Active Policy Badge */}
        <div className="flex flex-col gap-1.5 border-b border-border px-4 py-2.5 lg:gap-1 lg:px-3 lg:py-1.5">
          <p className="text-xs leading-snug text-muted-foreground lg:text-[11px] lg:leading-tight">
            {streakCopy.keepStreakPrompt}
          </p>
          {streaks.preservedBySkipToday ? (
            <p className="text-[11px] leading-snug text-status-yellow-text lg:text-[10.5px] lg:leading-tight">
              {streakCopy.preservedBySkipNote}
            </p>
          ) : null}
          <Badge
            variant="neutral"
            className="w-fit whitespace-normal text-[10px] font-normal leading-snug lg:px-1.5 lg:py-0 lg:leading-tight"
          >
            {policy === 'preserve'
              ? streakCopy.policyPreserveNote
              : streakCopy.policyStrictNote}
          </Badge>
        </div>

        {/* Month Navigation Header */}
        <div className="flex items-center justify-between gap-1.5 px-4 pb-1.5 pt-3 lg:px-3 lg:pb-1 lg:pt-1.5">
          <h3 className="min-w-0 truncate text-sm font-semibold tabular-nums text-foreground lg:text-xs">
            {formatMonthYear(view.year, view.month, lang)}
          </h3>
          <div className="flex shrink-0 items-center gap-1">
            {!isViewingCurrentMonth ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleJumpToToday}
                className="h-8 px-2 text-[11px] max-lg:min-h-[44px] lg:h-7 lg:px-1.5 lg:text-[10.5px]"
              >
                {boardCalCopy.jumpToToday}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleShiftMonth(-1)}
              aria-label={boardCalCopy.prevMonth}
              className="h-8 w-8 max-lg:h-11 max-lg:w-11 lg:h-7 lg:w-7"
            >
              <ChevronLeft className="h-4 w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleShiftMonth(1)}
              aria-label={boardCalCopy.nextMonth}
              className="h-8 w-8 max-lg:h-11 max-lg:w-11 lg:h-7 lg:w-7"
            >
              <ChevronRight className="h-4 w-4 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Monthly Activity Calendar Grid */}
        <div
          className="px-3 pb-2.5 lg:px-2.5 lg:pb-1.5"
          role="region"
          aria-label={formatMonthYear(view.year, view.month, lang)}
        >
          <div className="mb-1 grid grid-cols-7 gap-1 lg:mb-0.5 lg:gap-0.5">
            {weekdayHeaders.map((day) => (
              <div
                key={day}
                className="text-center font-mono text-[10px] font-medium text-muted-foreground"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid min-h-[196px] grid-cols-7 gap-1 lg:min-h-0 lg:gap-0.5">
            {cells.map((cell) => {
              const count = activityLog[cell.dateISO] ?? 0;
              const heat = getActivityHeatLevel(count);
              const isSkipped = skippedSet.has(cell.dateISO) && count === 0;
              const baseLabel =
                count > 0
                  ? boardCalCopy.activeDayAria(cell.dateISO, count, cell.isToday)
                  : boardCalCopy.inactiveDayAria(cell.dateISO, cell.isToday);
              const ariaLabel = isSkipped
                ? `${baseLabel} (${boardCalCopy.skippedDayLabel})`
                : baseLabel;

              return (
                <div
                  key={cell.dateISO}
                  aria-current={cell.isToday ? 'date' : undefined}
                  title={ariaLabel}
                  className={cn(
                    'relative flex aspect-square select-none flex-col items-center justify-center gap-0.5 rounded-sm border font-mono text-xs tabular-nums lg:aspect-auto lg:h-[26px] lg:gap-px lg:text-[11px]',
                    !cell.inCurrentMonth && 'opacity-40',
                    isSkipped
                      ? 'skipped-hatch border-dashed border-status-skipped text-muted-foreground'
                      : heat === 0
                        ? 'border-border/60 bg-surface-elevated/60 text-muted-foreground'
                        : heat === 1
                          ? 'border-primary/35 bg-primary/15 text-foreground'
                          : heat === 2
                            ? 'border-primary/60 bg-primary/30 font-medium text-foreground'
                            : 'border-primary bg-primary font-semibold text-primary-foreground',
                    cell.isToday &&
                      (heat === 3
                        ? 'ring-2 ring-foreground ring-offset-1 ring-offset-surface'
                        : 'font-bold ring-2 ring-inset ring-primary'),
                  )}
                >
                  <span className="sr-only">{ariaLabel}</span>
                  <span aria-hidden="true" className="leading-none">
                    {cell.dayOfMonth}
                  </span>
                  {heat === 1 ? (
                    <span
                      className="h-1 w-1 rounded-full bg-primary lg:h-[3px] lg:w-[3px]"
                      aria-hidden="true"
                    />
                  ) : heat === 2 ? (
                    <span
                      className="h-0.5 w-3 rounded-full bg-primary lg:w-2.5"
                      aria-hidden="true"
                    />
                  ) : heat === 3 ? (
                    <span
                      className="h-0.5 w-4 rounded-full bg-primary-foreground/85 lg:w-3"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="h-1 w-1 lg:h-[3px] lg:w-[3px]" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer: Compact Legend + Live EOD Countdown */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border px-4 py-2.5 text-[11px] lg:gap-x-2 lg:gap-y-1 lg:px-3 lg:py-1.5 lg:text-[10px]">
          <div className="flex flex-wrap items-center gap-1.5 text-muted-foreground lg:gap-1">
            <span>{boardCalCopy.legendLess}</span>
            <span
              className="h-3 w-3 rounded-sm border border-border/60 bg-surface-elevated/60 lg:h-2.5 lg:w-2.5"
              aria-hidden="true"
            />
            <span
              className="flex h-3 w-3 items-center justify-center rounded-sm border border-primary/35 bg-primary/15 lg:h-2.5 lg:w-2.5"
              aria-hidden="true"
            >
              <span className="h-1 w-1 rounded-full bg-primary" />
            </span>
            <span
              className="h-3 w-3 rounded-sm border border-primary/60 bg-primary/30 lg:h-2.5 lg:w-2.5"
              aria-hidden="true"
            />
            <span
              className="h-3 w-3 rounded-sm border border-primary bg-primary lg:h-2.5 lg:w-2.5"
              aria-hidden="true"
            />
            <span>{boardCalCopy.legendMore}</span>
            <span
              role="img"
              className="skipped-hatch ml-1 h-3 w-3 rounded-sm border border-dashed border-status-skipped lg:ml-0.5 lg:h-2.5 lg:w-2.5"
              title={boardCalCopy.skippedDayLabel}
              aria-label={boardCalCopy.skippedDayLabel}
            />
          </div>

          <div
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-muted-foreground lg:gap-1"
            aria-live="off"
          >
            <Clock className="h-3.5 w-3.5 shrink-0 lg:h-3 lg:w-3" aria-hidden="true" />
            <span>{boardCalCopy.eodCountdownLabel}:</span>
            <span
              className="font-mono font-semibold tabular-nums text-foreground"
              title={
                countdown
                  ? boardCalCopy.eodCountdownAria(countdown.formatted)
                  : boardCalCopy.eodCountdownLabel
              }
            >
              {countdown ? countdown.formatted : '--:--:--'}
            </span>
          </div>
        </div>
      </section>
    </Panel>
  );
}
