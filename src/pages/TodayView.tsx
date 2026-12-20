import * as React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  MessageSquare,
  ExternalLink,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import {
  CourseSettings,
  Language,
  MasteryRating,
  ProblemProgress,
  ReviewBuckets,
  ScheduleResult,
  StudyStep,
} from '@/data/types';
import { useTrack } from '@/tracks/TrackContext';
import { isDesignProblem } from '@/lib/studyItem';
import { formatFullDate } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { getDesignCopy } from '@/lib/i18nDesign';
import { formatSlotTimeRange } from '@/lib/scheduler';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DifficultyBadge } from '@/components/ui/Status';
import { Md } from '@/components/ui/InlineMarkdown';
import { TimetableStrip } from '@/components/workbench/TimetableStrip';
import { StudyPhaseStepper } from '@/components/workbench/StudyPhaseStepper';
import { WeekTheorySection } from '@/components/theory/WeekTheorySection';
import { StudyTimer } from '@/components/workbench/StudyTimer';
import { ProblemWorkbench } from '@/components/workbench/ProblemWorkbench';
import { DesignWorkbench } from '@/components/workbench/DesignWorkbench';
import { EASE_OUT_EXPO } from '@/lib/motion';

interface TodayViewProps {
  schedule: ScheduleResult;
  settings: CourseSettings;
  progress: Record<string, ProblemProgress>;
  reviewBuckets: ReviewBuckets;
  todayISO: string;
  lang: Language;
  selectedDayIndex: number;
  selectedProblemId: string | null;
  completedCsWeeks: number[];
  completedTheoryWeeks: number[];
  completedFoundationIds?: string[];
  bookmarkedResourceIds?: string[];
  studyStep: StudyStep;
  onChangeStudyStep: (step: StudyStep) => void;
  onToggleTheoryWeek: (week: number) => void;
  onCompleteTheoryAndPractice: (week: number) => void;
  onOpenMindmap: (week: number) => void;
  onOpenFoundations?: () => void;
  onToggleBookmark?: (resourceId: string) => void;
  onOpenResources?: () => void;
  onSelectDay: (dayIndex: number) => void;
  onSelectProblem: (problemId: string) => void;
  onJumpToToday: () => void;
  onOpenReviews: () => void;
  onRateProblem: (problemId: string, rating: MasteryRating) => void;
  onUpdateNotes: (problemId: string, patch: { patternTrigger?: string; notes?: string }) => void;
  onToggleEdgeCase: (problemId: string, index: number) => void;
  onLogSeconds: (problemId: string, seconds: number) => void;
  onToggleCoreCsWeek: (week: number) => void;
  onOpenToolkit?: (buildingBlockId: string) => void;
}

export function TodayView({
  schedule,
  settings,
  progress,
  reviewBuckets,
  todayISO,
  lang,
  selectedDayIndex,
  selectedProblemId,
  completedCsWeeks,
  completedTheoryWeeks,
  completedFoundationIds = [],
  bookmarkedResourceIds,
  studyStep,
  onChangeStudyStep,
  onToggleTheoryWeek,
  onCompleteTheoryAndPractice,
  onOpenMindmap,
  onOpenFoundations,
  onToggleBookmark,
  onOpenResources,
  onSelectDay,
  onSelectProblem,
  onJumpToToday,
  onOpenReviews,
  onRateProblem,
  onUpdateNotes,
  onToggleEdgeCase,
  onLogSeconds,
  onToggleCoreCsWeek,
  onOpenToolkit,
}: TodayViewProps) {
  const track = useTrack();
  const isDesign = track.id === 'sysdesign';
  const copy = getCopy(lang);
  const dcopy = getDesignCopy(lang);
  const [workbenchTab, setWorkbenchTab] = React.useState('hint');
  const [designTab, setDesignTab] = React.useState('prompt');
  const day = schedule.days[selectedDayIndex] ?? schedule.days[0];
  const weekMeta = React.useMemo(
    () => track.localizeWeek(track.getWeekMeta(day.week), lang),
    [track, day.week, lang],
  );
  const weekTheory = React.useMemo(() => track.getWeekTheory(day.week), [track, day.week]);
  const theoryCompleted = completedTheoryWeeks.includes(day.week);
  const dayMasteredCount = day.problems.filter((p) => progress[p.id]?.rating === 'green').length;
  const dueNowCount = reviewBuckets.overdue.length + reviewBuckets.dueToday.length;
  const foundationsTotal = track.foundations.length;
  const foundationsDoneCount = React.useMemo(() => {
    const doneSet = new Set(completedFoundationIds);
    return track.foundations.filter((f) => doneSet.has(f.id)).length;
  }, [track.foundations, completedFoundationIds]);
  const showFoundationsBanner =
    foundationsTotal > 0 && foundationsDoneCount < foundationsTotal && Boolean(onOpenFoundations);

  const activeProblem =
    day.problems.find((p) => p.id === selectedProblemId) ?? day.problems[0];
  const activeIsDesign = activeProblem ? isDesignProblem(activeProblem) : false;

  const isSelectedToday = day.dateISO === todayISO;
  const slotTime =
    day.slotType === 'weekday'
      ? formatSlotTimeRange(settings.weekdayTime, settings.weekdayDurationMin)
      : formatSlotTimeRange(settings.weekendTime, settings.weekendDurationMin);

  const csDone = completedCsWeeks.includes(day.week);
  const csResources = day.coreCs
    ? track.resources.filter((r) => day.coreCs?.resourceIds.includes(r.id))
    : [];

  return (
    <div className="flex flex-col gap-5">
      {/* Compact Current-Week 7-Day Cadence Strip */}
      <TimetableStrip
        schedule={schedule}
        progress={progress}
        completedTheoryWeeks={completedTheoryWeeks}
        selectedDayIndex={day.dayIndex}
        todayISO={todayISO}
        lang={lang}
        onSelectDay={onSelectDay}
      />

      {/* Active Day Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {formatFullDate(day.dateISO, lang)}
            </h1>
            <Badge variant={isSelectedToday ? 'primary' : 'neutral'}>
              {isSelectedToday
                ? copy.today.todayBadge
                : copy.today.dayOf(day.dayIndex + 1, schedule.days.length)}
            </Badge>
            <Badge variant="mono">{slotTime}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {copy.today.weekPrefix(day.week)}:{' '}
            <span className="text-foreground">{weekMeta.title}</span> —{' '}
            <Md text={weekMeta.subtitle} />
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {!isSelectedToday ? (
            <Button variant="outline" size="sm" onClick={onJumpToToday}>
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.today.jumpToToday}
            </Button>
          ) : null}
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8"
            disabled={day.dayIndex === 0}
            onClick={() => onSelectDay(day.dayIndex - 1)}
            aria-label={copy.today.prevDayAria}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8"
            disabled={day.dayIndex >= schedule.days.length - 1}
            onClick={() => onSelectDay(day.dayIndex + 1)}
            aria-label={copy.today.nextDayAria}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Due Reviews Strip */}
      {dueNowCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-status-yellow/35 bg-status-yellow-soft px-4 py-2.5">
          <div className="flex items-center gap-2 text-sm text-status-yellow-text">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.today.dueBanner(dueNowCount)}</span>
          </div>
          <Button variant="yellow" size="sm" onClick={onOpenReviews}>
            {copy.today.openReviewQueue}
          </Button>
        </div>
      ) : null}

      {/* Onboarding Primer Callout (auto-hides once all foundations understood) */}
      {showFoundationsBanner ? (
        <section
          aria-label={copy.foundations.bannerTitle}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary-soft/45 px-4 py-3"
        >
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-surface text-primary">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  {copy.foundations.bannerTitle}
                </h2>
                <Badge variant="primary" className="font-mono text-[11px] tabular-nums">
                  {foundationsDoneCount}/{foundationsTotal}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {copy.foundations.bannerDesc(foundationsDoneCount, foundationsTotal)}
              </p>
            </div>
          </div>
          <Button size="sm" onClick={onOpenFoundations} className="shrink-0">
            <span>{copy.foundations.bannerCta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </section>
      ) : null}

      {/* 2-Step Learning Flow: Theory First -> LeetCode Practice */}
      <StudyPhaseStepper
        week={day.week}
        step={studyStep}
        theoryCompleted={theoryCompleted}
        theoryReadMinutes={weekTheory.readMinutes}
        dayProblemCount={day.problems.length}
        dayMasteredCount={dayMasteredCount}
        lang={lang}
        onSelectStep={onChangeStudyStep}
      />

      {studyStep === 'theory' ? (
        <motion.div
          key={`theory-${day.week}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
        >
          <WeekTheorySection
            week={day.week}
            lang={lang}
            isCompleted={theoryCompleted}
            mode="today-step"
            todayProblemCount={day.problems.length}
            bookmarkedIds={bookmarkedResourceIds}
            onToggleBookmark={onToggleBookmark}
            onOpenResources={onOpenResources}
            onToggleComplete={onToggleTheoryWeek}
            onProceedToPractice={() => onCompleteTheoryAndPractice(day.week)}
            onOpenMindmap={() => onOpenMindmap(day.week)}
          />
        </motion.div>
      ) : (
        <motion.div
          key={`practice-${day.dayIndex}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className="flex flex-col gap-5"
        >
            {/* Quick 1-Line Theory Recall Shortcut */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface px-4 py-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {isDesign
                  ? dcopy.stepper.reviewTheoryPrompt(day.week)
                  : copy.stepper.reviewTheoryPrompt(day.week)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2.5 text-xs text-primary hover:text-primary"
                onClick={() => onChangeStudyStep('theory')}
              >
                {copy.stepper.reviewTheoryBtn}
              </Button>
            </div>

            {/* Main 2-Column Study Workbench */}
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1.45fr)_minmax(380px,0.75fr)]">
              {/* Left: Day Problem Selector + Workbench */}
              <div className="flex min-w-0 flex-col gap-4">
                {day.problems.length > 1 || day.hasSaturdayReview ? (
                  <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                    {day.problems.map((p) => {
                      const pRating = progress[p.id]?.rating ?? 'none';
                      const active = activeProblem?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => onSelectProblem(p.id)}
                          className={cn(
                            'inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors focus-ring',
                            active
                              ? 'border-primary bg-primary-soft text-foreground'
                              : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground',
                          )}
                        >
                          {pRating === 'green' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-status-green" aria-hidden="true" />
                          ) : pRating === 'yellow' ? (
                            <AlertTriangle className="h-3.5 w-3.5 text-status-yellow" aria-hidden="true" />
                          ) : pRating === 'red' ? (
                            <RotateCcw className="h-3.5 w-3.5 text-status-red" aria-hidden="true" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                          )}
                          <span className="max-w-[180px] truncate sm:max-w-[220px]">{p.title}</span>
                          <DifficultyBadge difficulty={p.difficulty} lang={lang} />
                        </button>
                      );
                    })}

                    {day.hasSaturdayReview ? (
                      <button
                        type="button"
                        onClick={onOpenReviews}
                        className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border border-dashed border-border-strong bg-surface px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground focus-ring"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.today.satQueueBtn(reviewBuckets.saturdayQueue.length)}
                      </button>
                    ) : null}
                  </div>
                ) : null}

                {activeProblem ? (
                  <motion.div
                    key={activeProblem.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                  >
                    {isDesignProblem(activeProblem) ? (
                      <DesignWorkbench
                        problem={activeProblem}
                        progress={progress[activeProblem.id]}
                        activeTab={designTab}
                        lang={lang}
                        onTabChange={setDesignTab}
                        onRate={onRateProblem}
                        onUpdateNotes={onUpdateNotes}
                        onToggleEdgeCase={onToggleEdgeCase}
                        onOpenToolkit={onOpenToolkit}
                      />
                    ) : (
                      <ProblemWorkbench
                        problem={activeProblem}
                        progress={progress[activeProblem.id]}
                        activeTab={workbenchTab}
                        lang={lang}
                        onTabChange={setWorkbenchTab}
                        onRate={onRateProblem}
                        onUpdateNotes={onUpdateNotes}
                        onToggleEdgeCase={onToggleEdgeCase}
                      />
                    )}
                  </motion.div>
                ) : null}
              </div>

              {/* Right: Timer + Talk-Aloud Loop + Core CS / Case Study Capsule */}
              <aside className="flex flex-col gap-4">
                {activeProblem ? (
                  <StudyTimer
                    defaultMinutes={
                      isDesignProblem(activeProblem)
                        ? activeProblem.isMockSession
                          ? track.timerPresets.mock
                          : activeProblem.timeboxMinutes
                        : activeProblem.isMockSession
                          ? track.timerPresets.mock
                          : track.timerPresets.practice
                    }
                    presets={track.timerPresets}
                    problemId={activeProblem.id}
                    lang={lang}
                    loggedSeconds={progress[activeProblem.id]?.secondsLogged ?? 0}
                    onLogSeconds={onLogSeconds}
                    onSuggestHint={() =>
                      activeIsDesign ? setDesignTab('prompt') : setWorkbenchTab('hint')
                    }
                  />
                ) : null}

                {/* Sunday Core CS / Case Study Capsule */}
                {day.coreCs ? (
                  <section className="rounded-lg border border-border bg-surface p-4">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Cpu className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        {isDesign
                          ? dcopy.today.capsuleHeading(track.capsuleLabel[lang], day.coreCs.category)
                          : copy.today.coreCsHeading(day.coreCs.category)}
                      </h2>
                      <Button
                        size="sm"
                        variant={csDone ? 'green' : 'secondary'}
                        onClick={() => onToggleCoreCsWeek(day.week)}
                        className="h-7 shrink-0 px-2 text-xs"
                      >
                        {csDone ? copy.today.done : copy.today.markDone}
                      </Button>
                    </div>
                    <p className="mb-2 text-sm font-medium text-foreground">
                      <Md text={day.coreCs.title} />
                    </p>
                    <ul className="mb-3 flex flex-col gap-1.5 text-xs leading-relaxed text-muted-foreground">
                      {day.coreCs.keyPoints.map((pt, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                          <Md text={pt} />
                        </li>
                      ))}
                    </ul>
                    <p className="mb-3 rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground">
                      <span className="font-semibold">{copy.today.practicePrompt}</span>
                      <Md text={day.coreCs.interviewPrompt} />
                    </p>
                    {csResources.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {csResources.map((res) => (
                          <a
                            key={res.id}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-elevated px-2 py-1 text-xs text-foreground hover:border-primary/60 hover:text-primary focus-ring"
                          >
                            {res.source}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {/* Talk-Aloud 5-Step Protocol / Hello Interview Framework */}
                <section className="rounded-lg border border-border bg-surface p-4">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                    <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
                    {isDesign ? dcopy.today.deliveryTitle : copy.today.talkAloudTitle}
                  </h2>
                  <ol className="flex flex-col gap-2 text-xs leading-relaxed text-muted-foreground">
                    {(isDesign ? dcopy.today.deliverySteps : copy.today.talkAloudSteps).map(
                      (step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-surface-elevated font-mono text-[11px] font-medium tabular-nums text-foreground">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ),
                    )}
                  </ol>
                </section>
              </aside>
            </div>
        </motion.div>
      )}
    </div>
  );
}
