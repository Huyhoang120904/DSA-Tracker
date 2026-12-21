import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Cpu,
  ExternalLink,
  GraduationCap,
  MessageSquare,
  RotateCcw,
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
import { isDesignProblem, isLabExercise } from '@/lib/studyItem';
import { formatFullDate } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { getDesignCopy } from '@/lib/i18nDesign';
import { getLabCopy } from '@/lib/i18nLab';
import { formatSlotTimeRange } from '@/lib/scheduler';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import { Md } from '@/components/ui/InlineMarkdown';
import { TimetableStrip } from '@/components/workbench/TimetableStrip';
import { StudyPhaseStepper } from '@/components/workbench/StudyPhaseStepper';
import { WeekTheorySection } from '@/components/theory/WeekTheorySection';
import { StudyTimer } from '@/components/workbench/StudyTimer';
import { ProblemWorkbench } from '@/components/workbench/ProblemWorkbench';
import { DesignWorkbench } from '@/components/workbench/DesignWorkbench';
import { LabWorkbench } from '@/components/workbench/LabWorkbench';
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
  const isDevOps = track.id === 'devops';
  const copy = getCopy(lang);
  const dcopy = getDesignCopy(lang);
  const lcopy = getLabCopy(lang);
  const [workbenchTab, setWorkbenchTab] = React.useState('hint');
  const [designTab, setDesignTab] = React.useState('prompt');
  const [labTab, setLabTab] = React.useState('brief');
  const [coreCsOpen, setCoreCsOpen] = React.useState(false);
  const [protocolOpen, setProtocolOpen] = React.useState(false);
  const prefersReduced = Boolean(useReducedMotion());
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
  const activeIsLab = activeProblem ? isLabExercise(activeProblem) : false;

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
    <div className="flex min-w-0 flex-col gap-4">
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

      {/* Unified Active Day Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h1 className="text-lg font-semibold leading-snug tracking-tight text-foreground sm:text-xl">
              {formatFullDate(day.dateISO, lang)}
            </h1>
            <Badge variant={isSelectedToday ? 'primary' : 'neutral'}>
              {isSelectedToday
                ? copy.today.todayBadge
                : copy.today.dayOf(day.dayIndex + 1, schedule.days.length)}
            </Badge>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {slotTime}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {copy.today.weekPrefix(day.week)}:{' '}
            <span className="font-medium text-foreground">{weekMeta.title}</span> —{' '}
            <Md text={weekMeta.subtitle} />
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!isSelectedToday ? (
            <Button
              variant="outline"
              size="sm"
              className="max-lg:min-h-[44px]"
              onClick={onJumpToToday}
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.today.jumpToToday}
            </Button>
          ) : null}
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8 max-lg:h-11 max-lg:w-11"
            disabled={day.dayIndex === 0}
            onClick={() => onSelectDay(day.dayIndex - 1)}
            aria-label={copy.today.prevDayAria}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="h-8 w-8 max-lg:h-11 max-lg:w-11"
            disabled={day.dayIndex >= schedule.days.length - 1}
            onClick={() => onSelectDay(day.dayIndex + 1)}
            aria-label={copy.today.nextDayAria}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Merged Notice Strip (Due Reviews & Foundations Onboarding) */}
      {dueNowCount > 0 || showFoundationsBanner ? (
        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {dueNowCount > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-status-yellow-soft/45 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2 text-xs text-status-yellow-text sm:text-sm">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{copy.today.dueBanner(dueNowCount)}</span>
              </div>
              <Button
                variant="yellow"
                size="sm"
                className="shrink-0 max-lg:min-h-[44px]"
                onClick={onOpenReviews}
              >
                {copy.today.openReviewQueue}
              </Button>
            </div>
          ) : null}

          {showFoundationsBanner ? (
            <section
              aria-label={copy.foundations.bannerTitle}
              className="flex flex-wrap items-center justify-between gap-3 bg-primary-soft/30 px-3.5 py-2.5"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <GraduationCap
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold leading-snug text-foreground">
                      {copy.foundations.bannerTitle}
                    </h2>
                    <span className="font-mono text-[11px] font-medium tabular-nums text-primary">
                      {foundationsDoneCount}/{foundationsTotal}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {copy.foundations.bannerDesc(foundationsDoneCount, foundationsTotal)}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={onOpenFoundations}
                className="shrink-0 max-lg:min-h-[44px]"
              >
                <span>{copy.foundations.bannerCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </section>
          ) : null}
        </div>
      ) : null}

      {/* Slim Underline 2-Step Learning Flow: Theory First -> Practice */}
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
          initial={prefersReduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.18, ease: EASE_OUT_EXPO }}
          className="min-w-0"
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
          initial={prefersReduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.18, ease: EASE_OUT_EXPO }}
          className="min-w-0"
        >
          {/* Calm 2-Column Study Workspace */}
          <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_312px] xl:grid-cols-[minmax(0,1fr)_336px]">
            {/* Left: Primary Stage (Problem Selector + Active Workbench) */}
            <div className="flex min-w-0 flex-col gap-3.5">
              {day.problems.length > 1 || day.hasSaturdayReview ? (
                <div className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto border-b border-border pb-2 sm:flex-wrap sm:overflow-visible">
                  {day.problems.map((p) => {
                    const pRating = progress[p.id]?.rating ?? 'none';
                    const active = activeProblem?.id === p.id;
                    const difficultyTextClass =
                      p.difficulty === 'Easy'
                        ? 'text-status-green-text'
                        : p.difficulty === 'Medium'
                          ? 'text-status-yellow-text'
                          : 'text-status-red-text';

                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSelectProblem(p.id)}
                        className={cn(
                          'inline-flex min-h-[36px] shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-ring max-lg:min-h-[44px]',
                          active
                            ? 'bg-surface-elevated text-foreground'
                            : 'text-muted-foreground hover:bg-surface-elevated/50 hover:text-foreground',
                        )}
                      >
                        {pRating === 'green' ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-status-green" aria-hidden="true" />
                        ) : pRating === 'yellow' ? (
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-status-yellow" aria-hidden="true" />
                        ) : pRating === 'red' ? (
                          <RotateCcw className="h-3.5 w-3.5 shrink-0 text-status-red" aria-hidden="true" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
                        )}
                        <span className="max-w-[180px] truncate sm:max-w-[220px]">{p.title}</span>
                        <span className={cn('text-[11px] font-medium', difficultyTextClass)}>
                          {copy.badges.difficulty[p.difficulty]}
                        </span>
                      </button>
                    );
                  })}

                  {day.hasSaturdayReview ? (
                    <button
                      type="button"
                      onClick={onOpenReviews}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-dashed border-border-strong px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground focus-ring max-lg:min-h-[44px]"
                    >
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {copy.today.satQueueBtn(reviewBuckets.saturdayQueue.length)}
                    </button>
                  ) : null}
                </div>
              ) : null}

              {activeProblem ? (
                <motion.div
                  key={activeProblem.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.18, ease: EASE_OUT_EXPO }}
                  className="min-w-0"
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
                  ) : isLabExercise(activeProblem) ? (
                    <LabWorkbench
                      problem={activeProblem}
                      progress={progress[activeProblem.id]}
                      activeTab={labTab}
                      lang={lang}
                      onTabChange={setLabTab}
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

            {/* Right: Unified Quiet Session Rail */}
            <aside className="min-w-0 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface lg:sticky lg:top-[76px]">
              {activeProblem ? (
                <StudyTimer
                  defaultMinutes={
                    isDesignProblem(activeProblem) || isLabExercise(activeProblem)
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
                    activeIsDesign
                      ? setDesignTab('prompt')
                      : activeIsLab
                        ? setLabTab('brief')
                        : setWorkbenchTab('hint')
                  }
                />
              ) : null}

              {/* Sunday Core CS / Case Study / Postmortem & Runbook Capsule (default collapsed) */}
              {day.coreCs ? (
                <section
                  aria-label={
                    isDesign
                      ? dcopy.today.capsuleHeading(track.capsuleLabel[lang], day.coreCs.category)
                      : isDevOps
                        ? lcopy.today.capsuleHeading(track.capsuleLabel[lang], day.coreCs.category)
                        : copy.today.coreCsHeading(day.coreCs.category)
                  }
                >
                  <h2 className="min-w-0">
                    <button
                      type="button"
                      aria-expanded={coreCsOpen}
                      onClick={() => setCoreCsOpen((v) => !v)}
                      className="flex min-h-[48px] w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-surface-elevated/40 focus-ring"
                    >
                      <span className="flex min-w-0 flex-1 items-start gap-2">
                        {csDone ? (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-status-green"
                            aria-hidden="true"
                          />
                        ) : (
                          <Cpu
                            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                        )}
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="text-xs font-semibold leading-snug text-foreground">
                            {isDesign
                              ? dcopy.today.capsuleHeading(
                                  track.capsuleLabel[lang],
                                  day.coreCs.category,
                                )
                              : isDevOps
                                ? lcopy.today.capsuleHeading(
                                    track.capsuleLabel[lang],
                                    day.coreCs.category,
                                  )
                                : copy.today.coreCsHeading(day.coreCs.category)}
                          </span>
                          {!coreCsOpen ? (
                            <span className="line-clamp-1 text-[11px] font-normal leading-snug text-muted-foreground">
                              <Md text={day.coreCs.title} />
                            </span>
                          ) : null}
                        </span>
                      </span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-normal',
                          coreCsOpen && 'rotate-180',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </h2>
                  <CollapsibleMotion open={coreCsOpen}>
                    <div className="px-4 pb-4 pt-1">
                      <p className="mb-2 text-xs font-medium leading-snug text-foreground">
                        <Md text={day.coreCs.title} />
                      </p>
                      <ul className="mb-3 flex flex-col gap-1.5 text-xs leading-relaxed text-muted-foreground">
                        {day.coreCs.keyPoints.map((pt, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span
                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary"
                              aria-hidden="true"
                            />
                            <Md text={pt} />
                          </li>
                        ))}
                      </ul>
                      <p className="mb-3 rounded-md bg-surface-elevated/50 px-3 py-2 text-xs leading-relaxed text-foreground">
                        <span className="font-semibold">{copy.today.practicePrompt}</span>
                        <Md text={day.coreCs.interviewPrompt} />
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap gap-1.5">
                          {csResources.map((res) => (
                            <a
                              key={res.id}
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-sm bg-surface-elevated/80 px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-surface-elevated hover:text-primary focus-ring max-lg:min-h-[44px]"
                            >
                              {res.source}
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                        <Button
                          size="sm"
                          variant={csDone ? 'green' : 'secondary'}
                          onClick={() => onToggleCoreCsWeek(day.week)}
                          className="h-8 shrink-0 px-2.5 text-xs max-lg:min-h-[44px] max-lg:px-3"
                        >
                          {csDone ? copy.today.done : copy.today.markDone}
                        </Button>
                      </div>
                    </div>
                  </CollapsibleMotion>
                </section>
              ) : null}

              {/* Talk-Aloud 5-Step Protocol / Hello Interview Framework / DevOps Operational Protocol (default collapsed) */}
              <section
                aria-label={
                  isDevOps
                    ? lcopy.today.protocolTitle
                    : isDesign
                      ? dcopy.today.deliveryTitle
                      : copy.today.talkAloudTitle
                }
              >
                <h2 className="min-w-0">
                  <button
                    type="button"
                    aria-expanded={protocolOpen}
                    onClick={() => setProtocolOpen((v) => !v)}
                    className="flex min-h-[48px] w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-surface-elevated/40 focus-ring"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <MessageSquare className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="truncate text-xs font-semibold leading-snug text-foreground">
                        {isDevOps
                          ? lcopy.today.protocolTitle
                          : isDesign
                            ? dcopy.today.deliveryTitle
                            : copy.today.talkAloudTitle}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-normal',
                        protocolOpen && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h2>
                <CollapsibleMotion open={protocolOpen}>
                  <ol className="flex flex-col gap-2 px-4 pb-4 pt-1 text-xs leading-relaxed text-muted-foreground">
                    {(isDevOps
                      ? lcopy.today.protocolSteps
                      : isDesign
                        ? dcopy.today.deliverySteps
                        : copy.today.talkAloudSteps
                    ).map(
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
                </CollapsibleMotion>
              </section>
            </aside>
          </div>
        </motion.div>
      )}
    </div>
  );
}
