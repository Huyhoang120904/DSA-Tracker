import * as React from 'react';
import { motion } from 'framer-motion';
import {
  List,
  Calendar,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  CalendarOff,
  RotateCcw,
} from 'lucide-react';
import {
  CourseSettings,
  Language,
  MasteryRating,
  ProblemProgress,
  ScheduleResult,
  ScheduledDay,
} from '@/data/types';
import {
  formatHumanDate,
  formatMonthYear,
  getCalendarWeekdayHeaders,
  getMonthGrid,
  parseISODate,
  shiftMonth,
} from '@/lib/dateUtils';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { isDesignProblem } from '@/lib/studyItem';
import { EASE_OUT_EXPO, SPRING_INDICATOR } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, SelectField } from '@/components/ui/Input';
import { DifficultyBadge, EmptyState, MasteryBadge } from '@/components/ui/Status';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/Drawer';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Md } from '@/components/ui/InlineMarkdown';
import { useTrack } from '@/tracks/TrackContext';

interface ScheduleViewProps {
  schedule: ScheduleResult;
  settings: CourseSettings;
  progress: Record<string, ProblemProgress>;
  todayISO: string;
  lang: Language;
  onOpenDayProblem: (dayIndex: number, problemId: string) => void;
  onToggleSkipDate: (dateISO: string) => void;
}

export function ScheduleView({
  schedule,
  settings,
  progress,
  todayISO,
  lang,
  onOpenDayProblem,
  onToggleSkipDate,
}: ScheduleViewProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const [viewMode, setViewMode] = React.useState<'timeline' | 'calendar'>('timeline');
  const [search, setSearch] = React.useState('');
  const [weekFilter, setWeekFilter] = React.useState('all');
  const [diffFilter, setDiffFilter] = React.useState('all');
  const [ratingFilter, setRatingFilter] = React.useState('all');
  const [collapsedWeeks, setCollapsedWeeks] = React.useState<Set<number>>(new Set());

  const initialStart = parseISODate(schedule.startDate);
  const isXlDesktop = useMediaQuery('(min-width: 1280px)');
  const [calMonth, setCalMonth] = React.useState({
    year: initialStart.getUTCFullYear(),
    monthIndex: initialStart.getUTCMonth(),
  });
  const [inspectedDateISO, setInspectedDateISO] = React.useState<string>(schedule.startDate);
  const [mobileDaySheetOpen, setMobileDaySheetOpen] = React.useState(false);

  React.useEffect(() => {
    const nextStart = parseISODate(schedule.startDate);
    setCalMonth({
      year: nextStart.getUTCFullYear(),
      monthIndex: nextStart.getUTCMonth(),
    });
    setInspectedDateISO(schedule.startDate);
  }, [schedule.startDate]);

  React.useEffect(() => {
    if (isXlDesktop && mobileDaySheetOpen) {
      setMobileDaySheetOpen(false);
    }
  }, [isXlDesktop, mobileDaySheetOpen]);

  const dateMap = React.useMemo(() => {
    const map = new Map<string, ScheduledDay>();
    for (const d of schedule.days) {
      map.set(d.dateISO, d);
    }
    return map;
  }, [schedule.days]);

  const reviewDueMap = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const prog of Object.values(progress)) {
      if (prog.nextReviewDate && (prog.rating === 'yellow' || prog.rating === 'red')) {
        map.set(prog.nextReviewDate, (map.get(prog.nextReviewDate) ?? 0) + 1);
      }
    }
    return map;
  }, [progress]);

  const toggleWeekCollapse = (w: number) => {
    setCollapsedWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(w)) next.delete(w);
      else next.add(w);
      return next;
    });
  };

  const query = search.trim().toLowerCase();

  const matchesFilter = (day: ScheduledDay, p: ScheduledDay['problems'][number]) => {
    if (weekFilter !== 'all' && String(day.week) !== weekFilter) return false;
    if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
    const rating: MasteryRating = progress[p.id]?.rating ?? 'none';
    if (ratingFilter !== 'all' && rating !== ratingFilter) return false;
    if (query) {
      const trigger = (progress[p.id]?.patternTrigger ?? '').toLowerCase();
      const extraMatch = isDesignProblem(p)
        ? p.exerciseType.toLowerCase().includes(query) ||
          p.referenceSource.toLowerCase().includes(query) ||
          `${p.timeboxMinutes}m`.includes(query)
        : String(p.leetcodeNum).includes(query);
      return (
        p.title.toLowerCase().includes(query) ||
        p.pattern.toLowerCase().includes(query) ||
        p.topic.toLowerCase().includes(query) ||
        day.dateISO.includes(query) ||
        trigger.includes(query) ||
        extraMatch
      );
    }
    return true;
  };

  const localizedWeeks = React.useMemo(
    () => track.weeks.map((w) => track.localizeWeek(w, lang)),
    [track, lang],
  );

  const filteredWeeks = localizedWeeks
    .map((w) => {
      const weekDays = schedule.days.filter((d) => d.week === w.week);
      const rows: { day: ScheduledDay; problem: ScheduledDay['problems'][number] }[] = [];
      for (const d of weekDays) {
        for (const p of d.problems) {
          if (matchesFilter(d, p)) rows.push({ day: d, problem: p });
        }
      }
      return {
        meta: w,
        rows,
        startDate: weekDays[0]?.dateISO ?? '',
        endDate: weekDays[weekDays.length - 1]?.dateISO ?? '',
      };
    })
    .filter((group) => group.rows.length > 0);

  const monthCells = getMonthGrid(calMonth.year, calMonth.monthIndex);
  const inspectedDay = dateMap.get(inspectedDateISO);
  const inspectedSkipped = schedule.skippedDateSet.has(inspectedDateISO);
  const weekdayHeaders = getCalendarWeekdayHeaders(lang);

  const handleSelectCalendarDate = (dateISO: string) => {
    setInspectedDateISO(dateISO);
    if (!isXlDesktop) {
      setMobileDaySheetOpen(true);
    }
  };

  const inspectedDesc = inspectedSkipped
    ? copy.schedule.markedOffDesc
    : inspectedDay
      ? copy.schedule.weekSlotDesc(
          inspectedDay.week,
          inspectedDay.slotType === 'weekday'
            ? settings.weekdayTime
            : inspectedDay.slotType === 'saturday'
              ? copy.schedule.slotSat
              : trackCopy.scheduleSlotSun,
        )
      : copy.schedule.outsideDesc;

  const dayInspectorContent = (
    <div className="flex flex-col gap-3">
      {inspectedDay ? (
        <div className="flex flex-col gap-2">
          {inspectedDay.problems.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-2 rounded-md border border-border bg-background p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-medium text-foreground">{p.title}</span>
                <DifficultyBadge difficulty={p.difficulty} lang={lang} />
              </div>
              <div className="flex items-center justify-between gap-2">
                <MasteryBadge rating={progress[p.id]?.rating ?? 'none'} lang={lang} />
                <Button
                  size="sm"
                  variant="outline"
                  className="min-h-[34px] px-2.5 text-xs"
                  onClick={() => {
                    setMobileDaySheetOpen(false);
                    onOpenDayProblem(inspectedDay.dayIndex, p.id);
                  }}
                >
                  {copy.schedule.studyNow}
                </Button>
              </div>
            </div>
          ))}
          {inspectedDay.coreCs ? (
            <div className="rounded-md border border-border bg-surface-elevated p-3 text-xs">
              <span className="font-semibold text-foreground">
                {trackCopy.capsuleLabel} ({inspectedDay.coreCs.category}):
              </span>{' '}
              <span className="text-muted-foreground">
                <Md text={inspectedDay.coreCs.title} />
              </span>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          {inspectedSkipped ? copy.schedule.shiftedHelp : copy.schedule.outsideHelp}
        </p>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {copy.schedule.title}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            <span className="font-mono tabular-nums text-foreground">
              {formatHumanDate(schedule.startDate, true, lang)}
            </span>{' '}
            →{' '}
            <span className="font-mono tabular-nums text-foreground">
              {formatHumanDate(schedule.endDate, true, lang)}
            </span>
            {settings.skippedDates.length > 0
              ? copy.schedule.shiftedSuffix(settings.skippedDates.length)
              : ''}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-md border border-border bg-surface p-1">
          {(
            [
              { id: 'timeline', label: copy.schedule.timelineBtn, icon: List },
              { id: 'calendar', label: copy.schedule.calendarBtn, icon: Calendar },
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
                    layoutId="schedule-view-toggle"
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
      </div>

      {viewMode === 'timeline' ? (
        <motion.div
          key="timeline"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className="flex flex-col gap-4"
        >
            <div className="grid gap-2 rounded-lg border border-border bg-surface p-3 sm:flex sm:flex-wrap sm:items-center">
              <div className="relative min-w-0 sm:min-w-[200px] sm:flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={trackCopy.scheduleSearchPlaceholder}
                  className="pl-8"
                  aria-label={copy.schedule.searchAria}
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
                <SelectField
                  aria-label={copy.schedule.allWeeks}
                  value={weekFilter}
                  onChange={(e) => setWeekFilter(e.target.value)}
                >
                  <option value="all">{copy.schedule.allWeeks}</option>
                  {localizedWeeks.map((w) => (
                    <option key={w.week} value={String(w.week)}>
                      {copy.schedule.weekOption(w.week, w.title)}
                    </option>
                  ))}
                </SelectField>

                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <SelectField
                    aria-label={copy.schedule.allDiff}
                    value={diffFilter}
                    onChange={(e) => setDiffFilter(e.target.value)}
                  >
                    <option value="all">{copy.schedule.allDiff}</option>
                    <option value="Easy">{copy.badges.difficulty.Easy}</option>
                    <option value="Medium">{copy.badges.difficulty.Medium}</option>
                    <option value="Hard">{copy.badges.difficulty.Hard}</option>
                  </SelectField>

                  <SelectField
                    aria-label={copy.schedule.allRatings}
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(e.target.value)}
                  >
                    <option value="all">{copy.schedule.allRatings}</option>
                    <option value="none">{copy.schedule.ratingNone}</option>
                    <option value="green">{copy.schedule.ratingGreen}</option>
                    <option value="yellow">{copy.schedule.ratingYellow}</option>
                    <option value="red">{copy.schedule.ratingRed}</option>
                  </SelectField>
                </div>
              </div>
            </div>

            {filteredWeeks.length === 0 ? (
              <EmptyState
                icon={<Search className="h-5 w-5" />}
                title={copy.schedule.emptyTitle}
                description={copy.schedule.emptyDesc}
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSearch('');
                      setWeekFilter('all');
                      setDiffFilter('all');
                      setRatingFilter('all');
                    }}
                  >
                    {copy.schedule.clearFilters}
                  </Button>
                }
              />
            ) : (
              <div className="flex flex-col gap-3">
                {filteredWeeks.map(({ meta, rows, startDate, endDate }) => {
                  const isCollapsed = collapsedWeeks.has(meta.week);
                  const weekMastered = rows.filter(
                    (r) => progress[r.problem.id]?.rating === 'green',
                  ).length;
                  return (
                    <section
                      key={meta.week}
                      className="overflow-hidden rounded-lg border border-border bg-surface"
                    >
                      <button
                        type="button"
                        onClick={() => toggleWeekCollapse(meta.week)}
                        aria-expanded={!isCollapsed}
                        className="flex min-h-[48px] w-full flex-wrap items-center justify-between gap-2 bg-surface px-4 py-3 text-left transition-colors hover:bg-surface-elevated focus-ring"
                      >
                        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                          <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                            {copy.timetable.weekPrefix}
                            {meta.week}
                          </span>
                          <span className="text-sm font-semibold text-foreground">{meta.title}</span>
                          <span className="hidden font-mono text-xs tabular-nums text-muted-foreground sm:inline">
                            {startDate} → {endDate}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs tabular-nums text-muted-foreground">
                            {copy.schedule.masteredCount(weekMastered, rows.length)}
                          </span>
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 text-muted-foreground transition-transform duration-normal',
                              !isCollapsed && 'rotate-180',
                            )}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      <CollapsibleMotion open={!isCollapsed}>
                        {/* Mobile Stacked Cards (< md) — Zero horizontal table scrolling */}
                        <div className="divide-y divide-border border-t border-border md:hidden">
                          {rows.map(({ day, problem }) => {
                            const prog = progress[problem.id];
                            const isToday = day.dateISO === todayISO;
                            return (
                              <div
                                key={problem.id}
                                className={cn(
                                  'flex flex-col gap-2.5 p-3.5',
                                  isToday && 'bg-primary-soft/35',
                                )}
                              >
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="font-mono tabular-nums text-muted-foreground">
                                    {day.dateISO} · {day.weekdayName}
                                  </span>
                                  <span className="text-muted-foreground">
                                    {day.slotType === 'weekday'
                                      ? settings.weekdayTime
                                      : day.slotType === 'saturday'
                                        ? copy.schedule.slotSat
                                        : trackCopy.scheduleSlotSun}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onOpenDayProblem(day.dayIndex, problem.id)}
                                  className="text-left text-sm font-semibold text-foreground hover:text-primary focus-ring"
                                >
                                  {problem.title}{' '}
                                  {isDesignProblem(problem) ? (
                                    <span className="ml-1 inline-flex items-center gap-1 align-middle font-mono text-[11px] font-normal text-muted-foreground">
                                      <Badge variant="neutral" className="px-1.5 py-0 text-[10px] uppercase">
                                        {trackCopy.exerciseTypeLabels[problem.exerciseType]}
                                      </Badge>
                                      {problem.timeboxMinutes}m
                                    </span>
                                  ) : (
                                    <span className="font-mono text-xs font-normal text-muted-foreground">
                                      #{problem.leetcodeNum}
                                    </span>
                                  )}
                                </button>

                                {prog?.patternTrigger ? (
                                  <p className="text-xs text-muted-foreground">
                                    {copy.schedule.triggerPrefix} {prog.patternTrigger}
                                  </p>
                                ) : null}

                                <div className="flex flex-wrap items-center gap-1.5">
                                  <DifficultyBadge difficulty={problem.difficulty} lang={lang} />
                                  <MasteryBadge rating={prog?.rating ?? 'none'} lang={lang} />
                                  <span className="text-xs text-muted-foreground">
                                    · <Md text={problem.pattern} />
                                  </span>
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-1">
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    className="min-h-[36px] flex-1 text-xs"
                                    onClick={() => onOpenDayProblem(day.dayIndex, problem.id)}
                                  >
                                    {copy.schedule.openBtn}
                                  </Button>
                                  <a
                                    href={isDesignProblem(problem) ? problem.referenceUrl : problem.leetcodeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={
                                      isDesignProblem(problem)
                                        ? `${problem.title} — ${problem.referenceSource}`
                                        : `${problem.title} — LeetCode`
                                    }
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-surface-elevated hover:text-foreground focus-ring"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Desktop Dense Table (>= md) */}
                        <div className="hidden overflow-x-auto border-t border-border md:block">
                          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                            <thead>
                              <tr className="border-b border-border bg-background text-xs font-medium text-muted-foreground">
                                <th className="px-4 py-2.5">{copy.schedule.colDate}</th>
                                <th className="px-3 py-2.5">{copy.schedule.colSlot}</th>
                                <th className="px-3 py-2.5">{trackCopy.scheduleColProblem}</th>
                                <th className="px-3 py-2.5">{copy.schedule.colDiff}</th>
                                <th className="px-3 py-2.5">{trackCopy.scheduleColPattern}</th>
                                <th className="px-3 py-2.5">{copy.schedule.colStatus}</th>
                                <th className="px-4 py-2.5 text-right">{copy.schedule.colAction}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {rows.map(({ day, problem }) => {
                                const prog = progress[problem.id];
                                const isToday = day.dateISO === todayISO;
                                return (
                                  <tr
                                    key={problem.id}
                                    className={cn(
                                      'transition-colors hover:bg-surface-elevated/60',
                                      isToday && 'bg-primary-soft/40',
                                    )}
                                  >
                                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs tabular-nums text-foreground">
                                      {day.dateISO}{' '}
                                      <span className="text-muted-foreground">{day.weekdayName}</span>
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2.5 text-xs text-muted-foreground">
                                      {day.slotType === 'weekday'
                                        ? settings.weekdayTime
                                        : day.slotType === 'saturday'
                                          ? copy.schedule.slotSat
                                          : trackCopy.scheduleSlotSun}
                                    </td>
                                    <td className="px-3 py-2.5">
                                      <div className="flex flex-col gap-0.5">
                                        <button
                                          type="button"
                                          onClick={() => onOpenDayProblem(day.dayIndex, problem.id)}
                                          className="w-fit text-left font-medium text-foreground hover:text-primary hover:underline focus-ring"
                                        >
                                          {problem.title}{' '}
                                          {isDesignProblem(problem) ? (
                                            <span className="ml-1 inline-flex items-center gap-1 align-middle font-mono text-[11px] font-normal text-muted-foreground">
                                              <Badge variant="neutral" className="px-1.5 py-0 text-[10px] uppercase">
                                                {trackCopy.exerciseTypeLabels[problem.exerciseType]}
                                              </Badge>
                                              {problem.timeboxMinutes}m
                                            </span>
                                          ) : (
                                            <span className="font-mono text-xs font-normal text-muted-foreground">
                                              #{problem.leetcodeNum}
                                            </span>
                                          )}
                                        </button>
                                        {prog?.patternTrigger ? (
                                          <span className="max-w-[340px] truncate text-xs text-muted-foreground">
                                            {copy.schedule.triggerPrefix} {prog.patternTrigger}
                                          </span>
                                        ) : null}
                                      </div>
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2.5">
                                      <DifficultyBadge difficulty={problem.difficulty} lang={lang} />
                                    </td>
                                    <td className="px-3 py-2.5 text-xs text-muted-foreground">
                                      <Md text={problem.pattern} />
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2.5">
                                      <MasteryBadge rating={prog?.rating ?? 'none'} lang={lang} />
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-2.5 text-right">
                                      <div className="inline-flex items-center gap-1">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-7 px-2 text-xs"
                                          onClick={() => onOpenDayProblem(day.dayIndex, problem.id)}
                                        >
                                          {copy.schedule.openBtn}
                                        </Button>
                                        <a
                                          href={isDesignProblem(problem) ? problem.referenceUrl : problem.leetcodeUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          title={
                                            isDesignProblem(problem)
                                              ? problem.referenceSource
                                              : 'LeetCode'
                                          }
                                          aria-label={
                                            isDesignProblem(problem)
                                              ? `${problem.title} — ${problem.referenceSource}`
                                              : `${problem.title} — LeetCode`
                                          }
                                          className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground hover:bg-surface-elevated hover:text-foreground focus-ring"
                                        >
                                          <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </CollapsibleMotion>
                    </section>
                  );
                })}
              </div>
            )}
        </motion.div>
      ) : (
        <motion.div
          key="calendar"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[minmax(0,1.45fr)_minmax(380px,0.75fr)]"
        >
            <section className="overflow-hidden rounded-lg border border-border bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3.5 py-3 sm:px-4">
                <h2 className="text-base font-semibold text-foreground">
                  {formatMonthYear(calMonth.year, calMonth.monthIndex, lang)}
                </h2>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={copy.schedule.prevMonthAria}
                    onClick={() => setCalMonth((m) => shiftMonth(m.year, m.monthIndex, -1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => {
                      const dt = parseISODate(schedule.startDate);
                      setCalMonth({ year: dt.getUTCFullYear(), monthIndex: dt.getUTCMonth() });
                    }}
                  >
                    {copy.schedule.startMonthBtn}
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={copy.schedule.nextMonthAria}
                    onClick={() => setCalMonth((m) => shiftMonth(m.year, m.monthIndex, 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="w-full">
                <div className="grid grid-cols-7 border-b border-border bg-background text-center text-[11px] font-medium text-muted-foreground sm:text-xs">
                  {weekdayHeaders.map((d) => (
                    <div key={d} className="py-2">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7">
                  {monthCells.map((cell) => {
                    const schedDay = dateMap.get(cell.dateISO);
                    const isSkipped = schedule.skippedDateSet.has(cell.dateISO);
                    const isToday = cell.dateISO === todayISO;
                    const isInspected = cell.dateISO === inspectedDateISO;
                    const dueReviews = reviewDueMap.get(cell.dateISO) ?? 0;

                    return (
                      <button
                        key={cell.dateISO}
                        type="button"
                        onClick={() => handleSelectCalendarDate(cell.dateISO)}
                        className={cn(
                          'flex min-h-[60px] flex-col gap-1 border-b border-r border-border p-1.5 text-left transition-colors focus-ring sm:min-h-[92px] sm:p-2',
                          !cell.inCurrentMonth && 'bg-background/50 text-muted-foreground/60',
                          cell.inCurrentMonth && 'bg-surface hover:bg-surface-elevated/60',
                          isSkipped && 'skipped-hatch',
                          isInspected && 'ring-2 ring-inset ring-primary',
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-0.5">
                          <span
                            className={cn(
                              'font-mono text-[11px] tabular-nums sm:text-xs',
                              isToday
                                ? 'rounded-sm bg-primary px-1 py-0.5 font-semibold text-primary-foreground sm:px-1.5'
                                : cell.inCurrentMonth
                                  ? 'text-foreground'
                                  : 'text-muted-foreground/60',
                            )}
                          >
                            {cell.dayOfMonth}
                          </span>
                          {schedDay ? (
                            <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">
                              {copy.timetable.weekPrefix}
                              {schedDay.week}
                            </span>
                          ) : null}
                        </div>

                        {/* Mobile compact status dots (< sm) */}
                        <div className="mt-auto flex flex-wrap items-center gap-1 sm:hidden">
                          {isSkipped ? (
                            <CalendarOff className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                          ) : null}
                          {schedDay?.problems.map((p) => {
                            const r = progress[p.id]?.rating ?? 'none';
                            return (
                              <span
                                key={p.id}
                                className={cn(
                                  'h-2 w-2 rounded-full',
                                  r === 'green' && 'bg-status-green',
                                  r === 'yellow' && 'bg-status-yellow',
                                  r === 'red' && 'bg-status-red',
                                  r === 'none' && 'bg-primary/60',
                                )}
                              />
                            );
                          })}
                          {dueReviews > 0 ? (
                            <span className="h-2 w-2 rounded-full ring-1 ring-status-yellow bg-status-yellow-soft" />
                          ) : null}
                        </div>

                        {/* Desktop problem pills (>= sm) */}
                        <div className="hidden flex-col gap-1 sm:flex">
                          {isSkipped ? (
                            <span className="inline-flex w-fit items-center gap-1 rounded-sm border border-border-strong bg-surface-elevated px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                              <CalendarOff className="h-2.5 w-2.5" aria-hidden="true" />
                              {copy.schedule.dayOff}
                            </span>
                          ) : null}

                          {schedDay?.problems.map((p) => {
                            const r = progress[p.id]?.rating ?? 'none';
                            return (
                              <span
                                key={p.id}
                                className={cn(
                                  'truncate rounded-sm px-1.5 py-0.5 text-[10px] font-medium',
                                  r === 'green' && 'bg-status-green-soft text-status-green-text',
                                  r === 'yellow' && 'bg-status-yellow-soft text-status-yellow-text',
                                  r === 'red' && 'bg-status-red-soft text-status-red-text',
                                  r === 'none' && 'bg-surface-elevated text-foreground',
                                )}
                              >
                                {p.title}
                              </span>
                            );
                          })}

                          {dueReviews > 0 ? (
                            <span className="inline-flex w-fit items-center gap-1 rounded-sm bg-status-yellow-soft px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-status-yellow-text">
                              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                              {copy.schedule.dueSuffix(dueReviews)}
                            </span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Desktop Day Inspector (>= xl) */}
            <aside className="hidden h-fit flex-col gap-3 rounded-lg border border-border bg-surface p-4 xl:sticky xl:top-[76px] xl:flex">
              <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h3 className="font-mono text-sm font-semibold tabular-nums text-foreground">
                    {inspectedDateISO}
                  </h3>
                  <p className="text-xs text-muted-foreground">{inspectedDesc}</p>
                </div>
                <Button
                  variant={inspectedSkipped ? 'default' : 'secondary'}
                  size="sm"
                  onClick={() => onToggleSkipDate(inspectedDateISO)}
                >
                  {inspectedSkipped ? copy.schedule.unskipDay : copy.schedule.markDayOff}
                </Button>
              </div>
              {dayInspectorContent}
            </aside>

            {/* Mobile/Tablet Swipeable Bottom Sheet Day Inspector (< xl, Vaul) */}
            <Drawer
              open={mobileDaySheetOpen}
              onOpenChange={setMobileDaySheetOpen}
              direction="bottom"
            >
              <DrawerContent direction="bottom" className="xl:hidden" overlayClassName="xl:hidden">
                <DrawerHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <DrawerTitle className="font-mono tabular-nums">
                        {inspectedDateISO}
                      </DrawerTitle>
                      <DrawerDescription>{inspectedDesc}</DrawerDescription>
                    </div>
                    <Button
                      variant={inspectedSkipped ? 'default' : 'secondary'}
                      size="sm"
                      onClick={() => onToggleSkipDate(inspectedDateISO)}
                    >
                      {inspectedSkipped ? copy.schedule.unskipDay : copy.schedule.markDayOff}
                    </Button>
                  </div>
                </DrawerHeader>
                <div className="overflow-y-auto px-4 py-4">{dayInspectorContent}</div>
              </DrawerContent>
            </Drawer>
        </motion.div>
      )}
    </div>
  );
}
