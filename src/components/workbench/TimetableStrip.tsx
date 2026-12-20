import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  BookCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  RotateCcw,
} from 'lucide-react';
import { Language, ProblemProgress, ScheduleResult, ScheduledDay } from '@/data/types';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { SPRING_INDICATOR } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Controls';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import { stripInlineMarkdown } from '@/lib/inlineMarkdown';
import { useTrack } from '@/tracks/TrackContext';

interface TimetableStripProps {
  schedule: ScheduleResult;
  progress: Record<string, ProblemProgress>;
  completedTheoryWeeks?: number[];
  selectedDayIndex: number;
  todayISO: string;
  lang: Language;
  onSelectDay: (dayIndex: number) => void;
}

function getDayState(day: ScheduledDay, progress: Record<string, ProblemProgress>) {
  if (day.problems.length === 0) return 'none';
  const ratings = day.problems.map((p) => progress[p.id]?.rating ?? 'none');
  if (ratings.includes('red')) return 'red';
  if (ratings.includes('yellow')) return 'yellow';
  if (ratings.every((r) => r === 'green')) return 'green';
  if (ratings.some((r) => r === 'green')) return 'partial';
  return 'none';
}

export function TimetableStrip({
  schedule,
  progress,
  completedTheoryWeeks = [],
  selectedDayIndex,
  todayISO,
  lang,
  onSelectDay,
}: TimetableStripProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const prefersReduced = Boolean(useReducedMotion());
  const [expanded, setExpanded] = React.useState(false);

  const selectedDay = schedule.days[selectedDayIndex] ?? schedule.days[0];
  const activeWeek = selectedDay?.week ?? 1;
  const weekDays = schedule.days.filter((d) => d.week === activeWeek);
  const weekProblems = track.getItemsForWeek(activeWeek);
  const weekGreen = weekProblems.filter((p) => progress[p.id]?.rating === 'green').length;
  const theoryDoneSet = new Set(completedTheoryWeeks);
  const activeTheoryDone = theoryDoneSet.has(activeWeek);
  const skippedCount = schedule.skippedDateSet.size;

  const weekStartISO = weekDays[0]?.dateISO ?? schedule.startDate;
  const weekEndISO = weekDays[weekDays.length - 1]?.dateISO ?? schedule.endDate;

  const jumpToWeek = (targetWeek: number) => {
    const first = schedule.days.find((d) => d.week === targetWeek);
    if (first) {
      onSelectDay(first.dayIndex);
      setExpanded(false);
    }
  };

  return (
    <section
      aria-label={copy.timetable.ariaLabel}
      className="flex min-w-0 flex-col gap-2.5 border-b border-border pb-3"
    >
      {/* Top Week Switcher Row (week title lives once in TodayView header) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="inline-flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 max-lg:h-11 max-lg:w-11"
              disabled={activeWeek <= 1}
              aria-label={copy.timetable.prevWeekAria}
              onClick={() => jumpToWeek(activeWeek - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="font-mono text-xs font-semibold tabular-nums text-primary">
              {copy.timetable.weekPrefix}
              {activeWeek}/{track.totalWeeks}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 max-lg:h-11 max-lg:w-11"
              disabled={activeWeek >= track.totalWeeks}
              aria-label={copy.timetable.nextWeekAria}
              onClick={() => jumpToWeek(Math.min(track.totalWeeks, activeWeek + 1))}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <span className="hidden font-mono text-xs tabular-nums text-muted-foreground sm:inline">
            {formatHumanDate(weekStartISO, false, lang)} – {formatHumanDate(weekEndISO, false, lang)}
          </span>
          {skippedCount > 0 ? (
            <span className="rounded-sm bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
              {copy.timetable.shifted(skippedCount)}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span
            className={cn(
              'inline-flex items-center gap-1 text-xs font-medium',
              activeTheoryDone ? 'text-status-green-text' : 'text-muted-foreground',
            )}
          >
            {activeTheoryDone ? (
              <BookCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {activeTheoryDone ? copy.timetable.theoryDoneTag : copy.timetable.theoryUnreadTag}
            </span>
          </span>

          <span className="font-mono text-xs tabular-nums text-foreground">
            {trackCopy.weekProgress(weekGreen, weekProblems.length)}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="h-8 gap-1 px-2.5 text-xs max-lg:min-h-[44px]"
          >
            <span>
              {expanded
                ? copy.timetable.collapseAllWeeks(track.totalWeeks)
                : copy.timetable.expandAllWeeks(track.totalWeeks)}
            </span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-normal',
                expanded && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>

      {/* Default View: 7 Crisp Days of the Active Week */}
      <div className="grid min-w-0 grid-cols-7 gap-1 sm:gap-1.5">
        {weekDays.map((day) => {
          const state = getDayState(day, progress);
          const isSelected = day.dayIndex === selectedDayIndex;
          const isToday = day.dateISO === todayISO;
          const dayNum = day.dateISO.slice(8, 10);
          const weekendLabel =
            day.slotType === 'saturday'
              ? copy.timetable.weekendTagSat
              : day.slotType === 'sunday'
                ? copy.timetable.weekendTagSun
                : null;

          const tooltipText = stripInlineMarkdown(
            `${day.weekdayName} ${day.dateISO} — ${day.problems.map((p) => p.title).join(', ')}`,
          );

          return (
            <button
              key={day.dayIndex}
              type="button"
              onClick={() => onSelectDay(day.dayIndex)}
              title={tooltipText}
              aria-label={tooltipText}
              aria-pressed={isSelected}
              className={cn(
                'relative flex min-h-[52px] min-w-0 flex-col items-center justify-between rounded-md border px-0.5 py-1.5 text-center transition-colors duration-fast focus-ring max-lg:min-h-[56px] sm:px-2',
                isSelected
                  ? 'border-transparent text-foreground'
                  : state === 'green'
                    ? 'border-status-green/45 bg-status-green-soft/65 text-status-green-text hover:border-status-green'
                    : state === 'yellow'
                      ? 'border-status-yellow/45 bg-status-yellow-soft/65 text-status-yellow-text hover:border-status-yellow'
                      : state === 'red'
                        ? 'border-status-red/45 bg-status-red-soft/65 text-status-red-text hover:border-status-red'
                        : 'border-border bg-surface text-foreground hover:border-border-strong',
                isToday && !isSelected && 'ring-1 ring-inset ring-primary/60',
              )}
            >
              {isSelected ? (
                <motion.span
                  layoutId="timetable-selected-day"
                  transition={prefersReduced ? { duration: 0 } : SPRING_INDICATOR}
                  className="absolute inset-0 rounded-md border border-primary bg-primary-soft"
                  aria-hidden="true"
                />
              ) : null}

              <span
                className={cn(
                  'relative z-10 max-w-full truncate text-[10px] font-medium leading-tight sm:text-[11px]',
                  isSelected || isToday ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {day.weekdayName}
              </span>
              <span className="relative z-10 font-mono text-xs font-semibold tabular-nums leading-tight">
                {dayNum}
              </span>
              <span className="relative z-10 flex items-center justify-center gap-0.5 leading-none">
                {state === 'green' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-status-green" aria-hidden="true" />
                ) : state === 'partial' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-status-green opacity-70" aria-hidden="true" />
                ) : state === 'yellow' ? (
                  <AlertTriangle className="h-3.5 w-3.5 text-status-yellow" aria-hidden="true" />
                ) : state === 'red' ? (
                  <RotateCcw className="h-3.5 w-3.5 text-status-red" aria-hidden="true" />
                ) : (
                  <Circle className="h-2.5 w-2.5 text-muted-foreground/45" aria-hidden="true" />
                )}
                {weekendLabel ? (
                  <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">
                    {weekendLabel}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {/* Expandable Progressive-Disclosure Full Track Overview */}
      <CollapsibleMotion open={expanded}>
        <div className="mt-1 flex flex-col gap-3 border-t border-border pt-3">
          {track.phases.map((phase) => (
            <div key={phase.id} className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                {phase.title[lang]}
              </span>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {phase.weeks.map((weekNum) => {
                  const theory = track.getWeekTheory(weekNum);
                  const probs = track.getItemsForWeek(weekNum);
                  const green = probs.filter((p) => progress[p.id]?.rating === 'green').length;
                  const tDone = theoryDoneSet.has(weekNum);
                  const isCurr = weekNum === activeWeek;
                  return (
                    <button
                      key={weekNum}
                      type="button"
                      onClick={() => jumpToWeek(weekNum)}
                      className={cn(
                        'flex min-h-[54px] flex-col gap-2 rounded-md border px-3 py-2.5 text-left transition-colors focus-ring max-lg:min-h-[56px]',
                        isCurr
                          ? 'border-primary bg-primary-soft'
                          : 'border-border bg-surface hover:border-border-strong',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-foreground">
                          <span className="mr-1 font-mono text-primary">
                            {copy.timetable.weekPrefix}
                            {weekNum}
                          </span>
                          {theory.shortLabel[lang]}
                        </span>
                        {tDone ? (
                          <BookCheck
                            className="h-3.5 w-3.5 shrink-0 text-status-green"
                            aria-hidden="true"
                          />
                        ) : (
                          <BookOpen
                            className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <ProgressBar
                          value={green}
                          max={probs.length}
                          className="h-1 flex-1"
                          indicatorClassName="bg-status-green"
                          label={stripInlineMarkdown(theory.shortLabel[lang])}
                        />
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                          {green}/{probs.length}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </CollapsibleMotion>
    </section>
  );
}
