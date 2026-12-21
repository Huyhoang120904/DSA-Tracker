import * as React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookCheck,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Cpu,
  Flame,
  Network,
  RotateCcw,
} from 'lucide-react';
import {
  Language,
  ProblemProgress,
  ReviewBuckets,
  ScheduleResult,
  StudyStep,
} from '@/data/types';
import { isDesignProblem, isLabExercise } from '@/lib/studyItem';
import { computeDashboardMetrics } from '@/lib/dashboardMetrics';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DifficultyBadge, MasteryBadge } from '@/components/ui/Status';
import {
  ActivityBarChartSvg,
  MasteryDonutChart,
  SkillRadarChartCard,
  WeeklyProgressChartCard,
} from '@/components/dashboard/DashboardCharts';
import { AnimatedNumber } from '@/components/ui/MotionPrimitives';
import { Md } from '@/components/ui/InlineMarkdown';
import { useTrack } from '@/tracks/TrackContext';

interface DashboardViewProps {
  schedule: ScheduleResult;
  progress: Record<string, ProblemProgress>;
  reviewBuckets: ReviewBuckets;
  completedTheoryWeeks: number[];
  completedCsWeeks: number[];
  todayISO: string;
  lang: Language;
  onOpenToday: (dayIndex?: number, problemId?: string, step?: StudyStep) => void;
  onOpenWeekTheory: (week: number) => void;
  onOpenWeekPractice: (week: number) => void;
  onOpenProblem: (dayIndex: number, problemId: string) => void;
  onOpenReviews: () => void;
  onOpenMindmap: () => void;
}

function pct(part: number, total: number): number {
  if (total <= 0) return 0;
  return (part / total) * 100;
}

export function DashboardView({
  schedule,
  progress,
  reviewBuckets,
  completedTheoryWeeks,
  completedCsWeeks,
  todayISO,
  lang,
  onOpenToday,
  onOpenWeekTheory,
  onOpenWeekPractice,
  onOpenProblem,
  onOpenReviews,
  onOpenMindmap,
}: DashboardViewProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const [activeMasterySlice, setActiveMasterySlice] = React.useState<
    'green' | 'yellow' | 'red' | 'none' | null
  >(null);

  const metrics = React.useMemo(
    () =>
      computeDashboardMetrics({
        schedule,
        progress,
        reviewBuckets,
        completedTheoryWeeks,
        completedCsWeeks,
        todayISO,
        phases: track.phases,
        radarDomains: track.radarDomains,
      }),
    [
      schedule,
      progress,
      reviewBuckets,
      completedTheoryWeeks,
      completedCsWeeks,
      todayISO,
      track.phases,
      track.radarDomains,
    ],
  );

  const { overall, nextAction } = metrics;

  const actionContent = React.useMemo(() => {
    if (nextAction.kind === 'reviews') {
      return {
        icon: RotateCcw,
        tone: 'yellow' as const,
        title: copy.dashboard.nextReviewTitle(nextAction.count),
        description: copy.dashboard.nextReviewDesc,
        cta: copy.dashboard.nextReviewBtn,
        onClick: onOpenReviews,
      };
    }
    if (nextAction.kind === 'completed') {
      return {
        icon: Award,
        tone: 'green' as const,
        title: copy.dashboard.nextDoneTitle,
        description: trackCopy.dashboardNextDoneDesc(overall.totalProblems),
        cta: copy.dashboard.nextDoneBtn,
        onClick: onOpenMindmap,
      };
    }
    if (nextAction.kind === 'theory') {
      const shortName = track.getWeekTheory(nextAction.week).shortLabel[lang];
      return {
        icon: BookOpen,
        tone: 'primary' as const,
        title: copy.dashboard.nextTheoryTitle(nextAction.week, shortName),
        description: trackCopy.dashboardNextTheoryDesc,
        cta: copy.dashboard.nextTheoryBtn,
        onClick: () => onOpenToday(nextAction.dayIndex, undefined, 'theory'),
      };
    }
    return {
      icon: Compass,
      tone: 'primary' as const,
      title: copy.dashboard.nextPracticeTitle(nextAction.dayNumber, nextAction.remainingToday),
      description: trackCopy.dashboardNextPracticeDesc,
      cta: copy.dashboard.nextPracticeBtn,
      onClick: () => onOpenToday(nextAction.dayIndex, undefined, 'practice'),
    };
  }, [nextAction, copy, trackCopy, track, overall.totalProblems, lang, onOpenReviews, onOpenMindmap, onOpenToday]);

  const ActionIcon = actionContent.icon;

  const activeWeekForChart = React.useMemo(() => {
    const idx = Math.min(
      Math.max(0, overall.currentCourseDay - 1),
      Math.max(0, schedule.days.length - 1),
    );
    return schedule.days[idx]?.week ?? 1;
  }, [overall.currentCourseDay, schedule.days]);

  const masteryLegend: {
    key: 'green' | 'yellow' | 'red' | 'none';
    label: string;
    count: number;
    icon: typeof CheckCircle2;
    textClass: string;
  }[] = [
    {
      key: 'green',
      label: copy.dashboard.legendMastered,
      count: overall.mastered,
      icon: CheckCircle2,
      textClass: 'text-status-green-text',
    },
    {
      key: 'yellow',
      label: copy.dashboard.legendYellow,
      count: overall.yellow,
      icon: AlertTriangle,
      textClass: 'text-status-yellow-text',
    },
    {
      key: 'red',
      label: copy.dashboard.legendRed,
      count: overall.red,
      icon: RotateCcw,
      textClass: 'text-status-red-text',
    },
    {
      key: 'none',
      label: copy.dashboard.legendUnstarted,
      count: overall.unstarted,
      icon: Circle,
      textClass: 'text-muted-foreground',
    },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.dashboard.title}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{copy.dashboard.subtitle}</p>
      </div>

      {/* Unified Top Action & Pace Strip */}
      <section
        aria-label={copy.dashboard.nextActionTitle}
        className="grid overflow-hidden rounded-lg border border-border bg-surface divide-y divide-border lg:grid-cols-[minmax(0,1fr)_auto] lg:divide-x lg:divide-y-0"
      >
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 p-4 sm:flex-nowrap sm:p-5">
          <div className="flex min-w-0 items-start gap-3.5">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-md border',
                actionContent.tone === 'yellow'
                  ? 'border-status-yellow/35 bg-status-yellow-soft text-status-yellow-text'
                  : actionContent.tone === 'green'
                    ? 'border-status-green/35 bg-status-green-soft text-status-green-text'
                    : 'border-primary/30 bg-primary-soft text-primary',
              )}
            >
              <ActionIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold leading-snug text-foreground">
                  {actionContent.title}
                </h2>
                <Badge variant="neutral">{copy.dashboard.nextActionTitle}</Badge>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                <Md text={actionContent.description} />
              </p>
            </div>
          </div>

          <Button
            size="lg"
            variant={actionContent.tone === 'yellow' ? 'yellow' : actionContent.tone === 'green' ? 'green' : 'default'}
            onClick={actionContent.onClick}
            className="min-h-[44px] w-full shrink-0 sm:w-auto"
          >
            <span>{actionContent.cta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Inline Tabular Pace & Counts Summary */}
        <div className="flex min-w-0 flex-col justify-center gap-3 bg-background/40 p-4 sm:p-5 lg:min-w-[360px] xl:min-w-[420px]">
          <dl className="grid grid-cols-2 gap-x-5 gap-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-xs text-muted-foreground">{copy.dashboard.metricPractice}</dt>
              <dd className="font-mono text-sm font-semibold tabular-nums text-status-green-text">
                <AnimatedNumber value={overall.mastered} />/{overall.totalProblems}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-xs text-muted-foreground">{copy.dashboard.metricTheory}</dt>
              <dd className="font-mono text-sm font-semibold tabular-nums text-foreground">
                <AnimatedNumber value={overall.theoryDone} />/{overall.theoryTotal}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-xs text-muted-foreground">{trackCopy.capsuleLabel}</dt>
              <dd className="font-mono text-sm font-semibold tabular-nums text-foreground">
                <AnimatedNumber value={overall.csDone} />/{overall.csTotal}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-xs text-muted-foreground">{copy.dashboard.metricStudyTime}</dt>
              <dd className="shrink-0 whitespace-nowrap font-mono text-sm font-semibold tabular-nums text-foreground">
                <AnimatedNumber value={overall.loggedMinutes} />
                <span className="ml-0.5 text-xs font-normal text-muted-foreground">
                  {lang === 'vi' ? 'phút' : 'min'}
                </span>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-2.5 font-mono text-xs tabular-nums text-muted-foreground">
            <span className="text-foreground">
              {copy.dashboard.paceCourseDay(overall.currentCourseDay, overall.totalCourseDays)}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {copy.dashboard.paceProjectedEnd(formatHumanDate(schedule.endDate, true, lang))}
            </span>
            {overall.skippedDaysCount > 0 ? (
              <Badge variant="yellow" className="font-mono text-[11px]">
                {copy.dashboard.paceShifted(overall.skippedDaysCount)}
              </Badge>
            ) : null}
          </div>
        </div>
      </section>

      {/* Interactive Charts Band: 12-Week Progress + 8-Domain Skill Radar */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <WeeklyProgressChartCard
          data={metrics.weeklyCumulative}
          activeWeek={activeWeekForChart}
          lang={lang}
          onOpenWeekPractice={onOpenWeekPractice}
        />
        <SkillRadarChartCard axes={metrics.skillRadar} lang={lang} />
      </div>

      {/* Main 2-Column Analytical Grid */}
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1.45fr)_minmax(400px,0.85fr)]">
        {/* Left: 4 Phases & 12-Week Progress Matrix */}
        <section className="min-w-0 overflow-hidden rounded-lg border border-border bg-surface">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">
                {copy.dashboard.phasesTitle}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {copy.dashboard.phasesSubtitle}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={onOpenMindmap} className="shrink-0">
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.dashboard.openMindmapBtn}
            </Button>
          </header>

          <div className="divide-y divide-border">
            {metrics.byPhase.map((phase) => (
              <div key={phase.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background/60 px-5 py-2.5">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-foreground">
                      {phase.title[lang]}
                    </span>
                    <span className="hidden text-xs text-muted-foreground sm:inline">
                      {' '}
                      — <Md text={phase.subtitle[lang]} />
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
                    <span className="inline-flex items-center gap-1" title={copy.dashboard.metricTheory}>
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {phase.theoryDone}/{phase.weeks.length}
                    </span>
                    <span className="text-foreground">
                      {phase.mastered}/{phase.total}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-border">
                  {phase.weeks.map((weekRow) => {
                    const weekShort = track.getWeekTheory(weekRow.week).shortLabel[lang];
                    const gPct = pct(weekRow.mastered, weekRow.total);
                    const yPct = pct(weekRow.yellow, weekRow.total);
                    const rPct = pct(weekRow.red, weekRow.total);
                    return (
                      <div
                        key={weekRow.week}
                        className="flex min-h-[48px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 py-2.5 transition-colors hover:bg-surface-elevated/35 sm:flex-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenWeekPractice(weekRow.week)}
                          aria-label={copy.dashboard.openPracticeAria(weekRow.week)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-sm py-1 text-left focus-ring"
                        >
                          <span className="w-8 shrink-0 font-mono text-xs font-semibold tabular-nums text-primary">
                            {copy.timetable.weekPrefix}
                            {weekRow.week}
                          </span>
                          <span className="truncate text-sm font-medium text-foreground">
                            {weekShort}
                          </span>
                        </button>

                        <div className="flex w-full items-center justify-between gap-2.5 sm:w-auto sm:shrink-0 sm:justify-end">
                          <button
                            type="button"
                            onClick={() => onOpenWeekTheory(weekRow.week)}
                            aria-label={copy.dashboard.openTheoryAria(weekRow.week)}
                            aria-pressed={weekRow.theoryDone}
                            className={cn(
                              'inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium transition-colors focus-ring',
                              weekRow.theoryDone
                                ? 'border-status-green/35 bg-status-green-soft text-status-green-text hover:bg-status-green/20'
                                : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
                            )}
                          >
                            {weekRow.theoryDone ? (
                              <BookCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{copy.dashboard.metricTheory}</span>
                          </button>

                          <div
                            role="img"
                            aria-label={`${copy.timetable.weekPrefix}${weekRow.week}: ${weekRow.mastered}/${weekRow.total}`}
                            className="flex h-2 w-24 shrink-0 overflow-hidden rounded-full bg-surface-elevated sm:w-28"
                          >
                            {gPct > 0 ? (
                              <div
                                className="h-full bg-status-green transition-[width] duration-slow"
                                style={{ width: `${gPct}%` }}
                              />
                            ) : null}
                            {yPct > 0 ? (
                              <div
                                className="h-full bg-status-yellow transition-[width] duration-slow"
                                style={{ width: `${yPct}%` }}
                              />
                            ) : null}
                            {rPct > 0 ? (
                              <div
                                className="h-full bg-status-red transition-[width] duration-slow"
                                style={{ width: `${rPct}%` }}
                              />
                            ) : null}
                          </div>

                          <span className="w-10 shrink-0 text-right font-mono text-xs tabular-nums text-foreground">
                            {weekRow.mastered}/{weekRow.total}
                          </span>

                          <span
                            className="flex w-4 shrink-0 items-center justify-center"
                            title={
                              weekRow.csDone
                                ? `${trackCopy.capsuleLabel}: ${copy.today.done}`
                                : undefined
                            }
                          >
                            {weekRow.csDone ? (
                              <Cpu
                                className="h-3.5 w-3.5 text-primary"
                                aria-label={`${trackCopy.capsuleLabel}: ${copy.today.done}`}
                              />
                            ) : null}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Diagnostic Sections */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* 1. Mastery Mix & Difficulty */}
          <section className="rounded-lg border border-border bg-surface p-5">
            <h2 className="text-base font-semibold text-foreground">
              {copy.dashboard.masteryMixTitle}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-4 sm:flex-nowrap">
              <MasteryDonutChart
                mastered={overall.mastered}
                yellow={overall.yellow}
                red={overall.red}
                unstarted={overall.unstarted}
                masteryPct={overall.masteryPct}
                activeKey={activeMasterySlice}
                onActiveKeyChange={setActiveMasterySlice}
                lang={lang}
              />

              <dl className="flex min-w-[140px] flex-1 flex-col gap-1.5 text-xs">
                {masteryLegend.map((item) => {
                  const Icon = item.icon;
                  const share = Math.round(pct(item.count, overall.totalProblems));
                  const isHighlighted = activeMasterySlice === item.key;
                  return (
                    <div
                      key={item.key}
                      onMouseEnter={() => setActiveMasterySlice(item.key)}
                      onMouseLeave={() => setActiveMasterySlice(null)}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-sm px-2 py-1 transition-colors',
                        isHighlighted ? 'bg-surface-elevated' : 'hover:bg-surface-elevated/60',
                      )}
                    >
                      <dt className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                        <Icon
                          className={cn('h-3.5 w-3.5 shrink-0', item.textClass)}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </dt>
                      <dd className="shrink-0 font-mono tabular-nums text-foreground">
                        {item.count}{' '}
                        <span className="text-muted-foreground">({share}%)</span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="mt-4 border-t border-border pt-4">
              <h3 className="mb-3 text-xs font-semibold text-foreground">
                {copy.dashboard.difficultyHeading}
              </h3>
              <div className="flex flex-col gap-2.5">
                {metrics.byDifficulty.map((row) => (
                  <div key={row.difficulty} className="flex items-center gap-2.5">
                    <div className="w-[74px] shrink-0">
                      <DifficultyBadge difficulty={row.difficulty} lang={lang} />
                    </div>
                    <div className="flex h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-elevated">
                      {row.mastered > 0 ? (
                        <div
                          className="h-full bg-status-green transition-[width] duration-slow"
                          style={{ width: `${pct(row.mastered, row.total)}%` }}
                        />
                      ) : null}
                      {row.yellow > 0 ? (
                        <div
                          className="h-full bg-status-yellow transition-[width] duration-slow"
                          style={{ width: `${pct(row.yellow, row.total)}%` }}
                        />
                      ) : null}
                      {row.red > 0 ? (
                        <div
                          className="h-full bg-status-red transition-[width] duration-slow"
                          style={{ width: `${pct(row.red, row.total)}%` }}
                        />
                      ) : null}
                    </div>
                    <span className="w-11 shrink-0 text-right font-mono text-xs tabular-nums text-foreground">
                      {row.mastered}/{row.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 2. Needs Attention (Watchlist) */}
          <section className="overflow-hidden rounded-lg border border-border bg-surface">
            <header className="flex items-center justify-between gap-2 border-b border-border px-5 py-3.5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <RotateCcw className="h-4 w-4 shrink-0 text-status-yellow" aria-hidden="true" />
                {copy.dashboard.attentionTitle}
              </h2>
              <Button variant="ghost" size="sm" onClick={onOpenReviews} className="shrink-0 text-xs">
                {copy.dashboard.viewAllReviewsBtn}
              </Button>
            </header>

            {metrics.attentionQueue.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-5 py-7 text-center">
                <CheckCircle2 className="h-5 w-5 text-status-green" aria-hidden="true" />
                <p className="text-sm font-medium text-foreground">
                  {copy.dashboard.attentionEmptyTitle}
                </p>
                <p className="max-w-[30ch] text-xs leading-relaxed text-muted-foreground">
                  {copy.dashboard.attentionEmptyDesc}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {metrics.attentionQueue.map((item) => (
                  <li
                    key={item.problem.id}
                    className="flex min-h-[48px] items-center justify-between gap-3 px-5 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {isDesignProblem(item.problem) || isLabExercise(item.problem) ? (
                          <span className="shrink-0 rounded-sm border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tabular-nums text-muted-foreground">
                            {trackCopy.exerciseTypeLabels[item.problem.exerciseType]} · {item.problem.timeboxMinutes}m
                          </span>
                        ) : (
                          <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                            #{item.problem.leetcodeNum}
                          </span>
                        )}
                        <span className="truncate text-sm font-medium text-foreground">
                          {item.problem.title}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <DifficultyBadge difficulty={item.problem.difficulty} lang={lang} />
                        <MasteryBadge rating={item.progress.rating} lang={lang} />
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenProblem(item.problem.dayIndex, item.problem.id)}
                      className="min-h-[36px] shrink-0 text-xs"
                    >
                      <span>{copy.dashboard.attentionActionBtn}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 3. Last 14 Days Activity */}
          <section className="rounded-lg border border-border bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-foreground">
                {copy.dashboard.activityTitle}
              </h2>
              <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-foreground">
                <Flame className="h-3.5 w-3.5 text-status-yellow" aria-hidden="true" />
                {copy.dashboard.streakLabel(metrics.currentStreak)}
              </span>
            </div>

            <p className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground">
              {copy.dashboard.activeDaysLabel(metrics.activeDaysLast14)}
            </p>

            <div className="mt-3">
              <ActivityBarChartSvg
                activity={metrics.recentActivity}
                todayISO={todayISO}
                lang={lang}
              />
            </div>

            {metrics.activeDaysLast14 === 0 ? (
              <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                {copy.dashboard.activityEmptyHint}
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
