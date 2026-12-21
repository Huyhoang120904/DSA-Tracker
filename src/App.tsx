import * as React from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { RouteKey, StudyStep, TrackId } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { TRANSITION_ENTER } from '@/lib/motion';
import {
  getBackupReminderStatus,
  readBackupDismissISO,
  readLastExportISO,
  writeBackupDismissISO,
} from '@/lib/backup';
import {
  computeCrossTrackSummary,
  readWeeklyGoal,
  writeWeeklyGoal,
} from '@/lib/crossTrackStats';
import { findDayIndexForDate } from '@/lib/scheduler';
import { computeStreaks } from '@/lib/streaks';
import { useCourseStore } from '@/hooks/useCourseStore';
import { useAuthSession } from '@/hooks/useAuthSession';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { TrackProvider } from '@/tracks/TrackContext';
import { loadTrack } from '@/tracks/registry';
import { readActiveTrackId, readSharedPrefs, writeActiveTrackId } from '@/tracks/prefs';
import type { TrackRuntime } from '@/tracks/types';
import { AccessKeyGate } from '@/components/auth/AccessKeyGate';
import { AppShell } from '@/components/layout/AppShell';
import { TodayView } from '@/pages/TodayView';
import type { CourseHubTab } from '@/pages/CourseView';

const DashboardView = React.lazy(() =>
  import('@/pages/DashboardView').then((m) => ({ default: m.DashboardView })),
);
const RoadmapBoardView = React.lazy(() =>
  import('@/pages/RoadmapBoardView').then((m) => ({ default: m.RoadmapBoardView })),
);
const ScheduleView = React.lazy(() =>
  import('@/pages/ScheduleView').then((m) => ({ default: m.ScheduleView })),
);
const ReviewsView = React.lazy(() =>
  import('@/pages/ReviewsView').then((m) => ({ default: m.ReviewsView })),
);
const CourseView = React.lazy(() =>
  import('@/pages/CourseView').then((m) => ({ default: m.CourseView })),
);
const ResourcesView = React.lazy(() =>
  import('@/pages/ResourcesView').then((m) => ({ default: m.ResourcesView })),
);
const SettingsExportsView = React.lazy(() =>
  import('@/pages/SettingsExportsView').then((m) => ({ default: m.SettingsExportsView })),
);

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[260px] w-full items-center justify-center rounded-lg border border-border bg-surface/60"
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-primary animate-pulse" aria-hidden="true" />
        <span className="font-mono">Loading…</span>
      </div>
    </div>
  );
}

interface CourseAppProps {
  track: TrackRuntime;
  activeTrackId: TrackId;
  onSwitchTrack: (id: TrackId) => void;
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  auth: ReturnType<typeof useAuthSession>;
  isDesktop: boolean;
}

function CourseApp({
  track,
  activeTrackId,
  onSwitchTrack,
  activeRoute,
  onNavigate: setActiveRoute,
  auth,
  isDesktop,
}: CourseAppProps) {
  const store = useCourseStore(track);
  const copy = getCopy(store.lang);
  const [selectedDayIndex, setSelectedDayIndex] = React.useState<number>(() =>
    findDayIndexForDate(store.schedule, store.todayISO),
  );
  const [selectedProblemId, setSelectedProblemId] = React.useState<string | null>(null);
  const [studyStep, setStudyStep] = React.useState<StudyStep>(() => {
    const idx = findDayIndexForDate(store.schedule, store.todayISO);
    const wk = store.schedule.days[idx]?.week ?? 1;
    return store.state.completedTheoryWeeks.includes(wk) ? 'practice' : 'theory';
  });
  const [courseTab, setCourseTab] = React.useState<CourseHubTab>('mindmap');
  const [courseFocusWeek, setCourseFocusWeek] = React.useState<number>(() => {
    const idx = findDayIndexForDate(store.schedule, store.todayISO);
    return store.schedule.days[idx]?.week ?? 1;
  });
  const [weeklyGoal, setWeeklyGoal] = React.useState<number>(() => readWeeklyGoal(7));
  const [lastExportISO, setLastExportISO] = React.useState<string | null>(() => readLastExportISO());
  const [backupDismissISO, setBackupDismissISO] = React.useState<string | null>(() =>
    readBackupDismissISO(),
  );

  const handleChangeWeeklyGoal = React.useCallback((goal: number) => {
    writeWeeklyGoal(goal);
    setWeeklyGoal(goal);
  }, []);

  const handleBackupExported = React.useCallback(() => {
    setLastExportISO(readLastExportISO());
  }, []);

  const handleDismissBackupReminder = React.useCallback(() => {
    writeBackupDismissISO(store.todayISO);
    setBackupDismissISO(store.todayISO);
  }, [store.todayISO]);

  const notify = React.useCallback(
    (message: string, tone: 'default' | 'success' | 'warning' | 'error' = 'default') => {
      if (tone === 'success') {
        toast.success(message);
      } else if (tone === 'warning') {
        toast.warning(message);
      } else if (tone === 'error') {
        toast.error(message);
      } else {
        toast(message);
      }
    },
    [],
  );

  const handleOpenDayProblem = (dayIndex: number, problemId?: string) => {
    setSelectedDayIndex(dayIndex);
    if (problemId) {
      setSelectedProblemId(problemId);
      setStudyStep('practice');
    } else {
      const targetDay = store.schedule.days[dayIndex];
      setSelectedProblemId(targetDay?.problems[0]?.id ?? null);
      const wk = targetDay?.week ?? 1;
      setStudyStep(store.state.completedTheoryWeeks.includes(wk) ? 'practice' : 'theory');
    }
    setActiveRoute('today');
  };

  const handleOpenWeekPractice = (week: number) => {
    const first = store.schedule.days.find((d) => d.week === week);
    if (!first) return;
    setSelectedDayIndex(first.dayIndex);
    setSelectedProblemId(first.problems[0]?.id ?? null);
    setStudyStep('practice');
    setActiveRoute('today');
  };

  const handleOpenWeekTheory = (week: number) => {
    setCourseFocusWeek(week);
    setCourseTab('theory');
    setActiveRoute('course');
  };

  const handleOpenMindmap = (week: number) => {
    setCourseFocusWeek(week);
    setCourseTab('mindmap');
    setActiveRoute('course');
  };

  const handleCompleteTheoryAndPractice = (week: number) => {
    const wasDone = store.state.completedTheoryWeeks.includes(week);
    store.markTheoryWeekDone(week);
    setStudyStep('practice');
    if (!wasDone) {
      notify(copy.toasts.theoryMarkedDone(week), 'success');
    }
  };

  const handleSkipToday = () => {
    const added = store.skipDateAndShift(store.todayISO);
    if (added) {
      notify(copy.toasts.skippedToday(store.todayISO), 'warning');
    } else {
      notify(copy.toasts.alreadySkipped(store.todayISO));
    }
  };

  const handleJumpToToday = () => {
    const idx = findDayIndexForDate(store.schedule, store.todayISO);
    handleOpenDayProblem(idx);
  };

  const activeDay = store.schedule.days[selectedDayIndex] ?? store.schedule.days[0];
  const todayIsSkipped = store.schedule.skippedDateSet.has(store.todayISO);
  const headerStreak = React.useMemo(() => {
    const res = computeStreaks(
      store.activityLog,
      store.todayISO,
      store.state.settings.skippedDates,
    );
    return {
      current: res.currentStreak,
      best: res.bestStreak,
      activeToday: res.activeToday,
    };
  }, [store.activityLog, store.todayISO, store.state.settings.skippedDates]);

  const crossTrack = React.useMemo(
    () =>
      computeCrossTrackSummary({
        activeTrackId,
        activeState: store.state,
        activeTotalItems: track.items.length,
        todayISO: store.todayISO,
      }),
    [activeTrackId, store.state, track.items.length, store.todayISO],
  );

  const backupReminder = React.useMemo(
    () =>
      getBackupReminderStatus({
        lastExportISO,
        dismissedISO: backupDismissISO,
        todayISO: store.todayISO,
        hasActivity:
          Object.keys(store.activityLog).length > 0 ||
          store.stats.attempted > 0 ||
          crossTrack.activeDaysMerged > 0,
      }),
    [
      lastExportISO,
      backupDismissISO,
      store.todayISO,
      store.activityLog,
      store.stats.attempted,
      crossTrack.activeDaysMerged,
    ],
  );

  if (auth.status === 'checking') {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background text-foreground">
        <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" aria-hidden="true" />
          <span>{copy.auth.checkingSession}</span>
        </div>
      </div>
    );
  }

  if (auth.status === 'locked') {
    return (
      <MotionConfig reducedMotion="user">
        <Toaster
          theme={store.state.settings.theme}
          position="bottom-center"
          duration={3000}
          closeButton
        />
        <AccessKeyGate
          lang={store.lang}
          theme={store.state.settings.theme}
          error={auth.error}
          submitting={auth.submitting}
          onToggleLang={store.toggleLang}
          onToggleTheme={store.toggleTheme}
          onSubmitKey={auth.login}
          onClearError={auth.clearError}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <Toaster
        theme={store.state.settings.theme}
        position="bottom-right"
        offset={isDesktop ? { bottom: 20, right: 20 } : { bottom: 76, right: 12 }}
        mobileOffset={{ bottom: 76, left: 12, right: 12 }}
        duration={3000}
        closeButton
      />
      <AppShell
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        activeTrackId={activeTrackId}
        onSwitchTrack={onSwitchTrack}
        startDate={store.state.settings.startDate}
        endDate={store.schedule.endDate}
        activeWeek={activeDay?.week ?? 1}
        todayISO={store.todayISO}
        theme={store.state.settings.theme}
        lang={store.lang}
        onToggleTheme={store.toggleTheme}
        onToggleLang={store.toggleLang}
        onLock={() => {
          void auth.logout();
          notify(copy.auth.lockedToast);
        }}
        onSkipToday={handleSkipToday}
        todayIsSkipped={todayIsSkipped}
        stats={store.stats}
        streak={headerStreak}
        crossTrack={crossTrack}
        weeklySolved={crossTrack.weeklySolved}
        weeklyGoal={weeklyGoal}
        onChangeWeeklyGoal={handleChangeWeeklyGoal}
        backupReminder={backupReminder}
        onDismissBackupReminder={handleDismissBackupReminder}
      >
        <motion.div
          key={activeRoute}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TRANSITION_ENTER}
          className="min-w-0"
        >
          {activeRoute === 'today' ? (
            <TodayView
              schedule={store.schedule}
              settings={store.state.settings}
              progress={store.state.progress}
              reviewBuckets={store.reviewBuckets}
              todayISO={store.todayISO}
              lang={store.lang}
              selectedDayIndex={selectedDayIndex}
              selectedProblemId={selectedProblemId}
              completedCsWeeks={store.state.completedCsWeeks}
              completedTheoryWeeks={store.state.completedTheoryWeeks}
              completedFoundationIds={store.state.completedFoundationIds ?? []}
              bookmarkedResourceIds={store.state.bookmarkedResourceIds}
              studyStep={studyStep}
              onChangeStudyStep={setStudyStep}
              onToggleTheoryWeek={store.toggleTheoryWeek}
              onCompleteTheoryAndPractice={handleCompleteTheoryAndPractice}
              onOpenMindmap={handleOpenMindmap}
              onOpenFoundations={() => {
                setCourseTab('foundations');
                setActiveRoute('course');
              }}
              onToggleBookmark={store.toggleBookmark}
              onOpenResources={() => setActiveRoute('resources')}
              onSelectDay={(dayIdx) => {
                const prevWeek = store.schedule.days[selectedDayIndex]?.week;
                const nextDay = store.schedule.days[dayIdx];
                const nextWeek = nextDay?.week ?? 1;
                setSelectedDayIndex(dayIdx);
                setSelectedProblemId(nextDay?.problems[0]?.id ?? null);
                if (nextWeek !== prevWeek) {
                  setStudyStep(
                    store.state.completedTheoryWeeks.includes(nextWeek) ? 'practice' : 'theory',
                  );
                }
              }}
              onSelectProblem={setSelectedProblemId}
              onJumpToToday={handleJumpToToday}
              onOpenReviews={() => setActiveRoute('reviews')}
              onRateProblem={(id, rating) => {
                store.rateProblem(id, rating);
                if (rating === 'green') notify(copy.toasts.ratedGreen, 'success');
                else if (rating === 'yellow') notify(copy.toasts.ratedYellow, 'warning');
                else if (rating === 'red') notify(copy.toasts.ratedRed, 'error');
              }}
              onUpdateNotes={store.updateProblemNotes}
              onToggleEdgeCase={store.toggleEdgeCase}
              onLogSeconds={store.logTimerSeconds}
              onToggleCoreCsWeek={store.toggleCoreCsWeek}
            />
          ) : null}

          {activeRoute === 'dashboard' ? (
            <React.Suspense fallback={<RouteFallback />}>
              <DashboardView
                schedule={store.schedule}
                progress={store.state.progress}
                reviewBuckets={store.reviewBuckets}
                completedTheoryWeeks={store.state.completedTheoryWeeks}
                completedCsWeeks={store.state.completedCsWeeks}
                todayISO={store.todayISO}
                lang={store.lang}
                onOpenToday={(dayIndex, problemId, step) => {
                  const targetIndex =
                    dayIndex ?? findDayIndexForDate(store.schedule, store.todayISO);
                  const targetDay = store.schedule.days[targetIndex];
                  setSelectedDayIndex(targetIndex);
                  setSelectedProblemId(problemId ?? targetDay?.problems[0]?.id ?? null);
                  if (step) {
                    setStudyStep(step);
                  } else {
                    const wk = targetDay?.week ?? 1;
                    setStudyStep(
                      store.state.completedTheoryWeeks.includes(wk) ? 'practice' : 'theory',
                    );
                  }
                  setActiveRoute('today');
                }}
                onOpenWeekTheory={handleOpenWeekTheory}
                onOpenWeekPractice={handleOpenWeekPractice}
                onOpenProblem={handleOpenDayProblem}
                onOpenReviews={() => setActiveRoute('reviews')}
                onOpenMindmap={() => handleOpenMindmap(activeDay?.week ?? 1)}
              />
            </React.Suspense>
          ) : null}

          {activeRoute === 'roadmap' ? (
            <React.Suspense fallback={<RouteFallback />}>
              <RoadmapBoardView
                progress={store.state.progress}
                completedTheoryWeeks={store.state.completedTheoryWeeks}
                activityLog={store.activityLog}
                skippedDates={store.state.settings.skippedDates}
                todayISO={store.todayISO}
                lang={store.lang}
                activeTrackId={activeTrackId}
                onSwitchTrack={onSwitchTrack}
                onOpenInToday={(item) => handleOpenDayProblem(item.dayIndex, item.id)}
                onOpenWeekTheory={handleOpenWeekTheory}
                onStartWeekPractice={handleOpenWeekPractice}
                onNotify={notify}
              />
            </React.Suspense>
          ) : null}

          {activeRoute === 'schedule' ? (
            <React.Suspense fallback={<RouteFallback />}>
              <ScheduleView
                schedule={store.schedule}
                settings={store.state.settings}
                progress={store.state.progress}
                todayISO={store.todayISO}
                lang={store.lang}
                onOpenDayProblem={handleOpenDayProblem}
                onToggleSkipDate={(dateISO) => {
                  const wasSkipped = store.state.settings.skippedDates.includes(dateISO);
                  store.toggleSkipDate(dateISO);
                  notify(
                    wasSkipped
                      ? copy.toasts.restoredDate(dateISO)
                      : copy.toasts.markedOffDate(dateISO),
                    wasSkipped ? 'success' : 'warning',
                  );
                }}
              />
            </React.Suspense>
          ) : null}

          {activeRoute === 'reviews' ? (
            <React.Suspense fallback={<RouteFallback />}>
              <ReviewsView
                reviewBuckets={store.reviewBuckets}
                lang={store.lang}
                onPracticeProblem={handleOpenDayProblem}
                onRateProblem={(id, rating) => {
                  store.rateProblem(id, rating);
                  const label =
                    rating === 'green'
                      ? copy.badges.mastered
                      : rating === 'yellow'
                        ? copy.badges.review3d
                        : rating === 'red'
                          ? copy.badges.redo37d
                          : copy.badges.unrated;
                  notify(
                    copy.toasts.reviewUpdated(label),
                    rating === 'green' ? 'success' : rating === 'yellow' ? 'warning' : 'error',
                  );
                }}
              />
            </React.Suspense>
          ) : null}

          {activeRoute === 'course' ? (
            <React.Suspense fallback={<RouteFallback />}>
              <CourseView
                progress={store.state.progress}
                completedTheoryWeeks={store.state.completedTheoryWeeks}
                completedFoundationIds={store.state.completedFoundationIds ?? []}
                bookmarkedResourceIds={store.state.bookmarkedResourceIds}
                activeWeek={activeDay?.week ?? 1}
                initialTab={courseTab}
                initialWeek={courseFocusWeek}
                lang={store.lang}
                onToggleTheoryWeek={store.toggleTheoryWeek}
                onToggleFoundationTopic={store.toggleFoundationTopic}
                onMarkAllFoundationsDone={store.markAllFoundationsDone}
                onOpenWeekPractice={handleOpenWeekPractice}
                onOpenWeekTheory={handleOpenWeekTheory}
                onToggleBookmark={store.toggleBookmark}
                onOpenResources={() => setActiveRoute('resources')}
              />
            </React.Suspense>
          ) : null}

          {activeRoute === 'resources' ? (
            <React.Suspense fallback={<RouteFallback />}>
              <ResourcesView
                bookmarkedIds={store.state.bookmarkedResourceIds}
                lang={store.lang}
                onToggleBookmark={store.toggleBookmark}
              />
            </React.Suspense>
          ) : null}

          {activeRoute === 'settings' ? (
            <React.Suspense fallback={<RouteFallback />}>
              <SettingsExportsView
                state={store.state}
                schedule={store.schedule}
                lang={store.lang}
                todayISO={store.todayISO}
                lastExportISO={lastExportISO}
                onBackupExported={handleBackupExported}
                onSetStartDate={store.setStartDate}
                onUpdateStudyTimes={store.updateStudyTimes}
                onToggleSkipDate={store.toggleSkipDate}
                onApplyHolidayPreset={store.applyHolidayPreset}
                onImportState={store.importState}
                onResetAll={store.resetAllProgress}
                onNotify={(msg) => notify(msg, 'success')}
              />
            </React.Suspense>
          ) : null}
        </motion.div>
      </AppShell>
    </MotionConfig>
  );
}

export function App() {
  const auth = useAuthSession();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [activeRoute, setActiveRoute] = React.useState<RouteKey>('today');
  const [activeTrackId, setActiveTrackId] = React.useState<TrackId>(readActiveTrackId);
  const [track, setTrack] = React.useState<TrackRuntime | null>(null);
  const trackCacheRef = React.useRef<Partial<Record<TrackId, TrackRuntime>>>({});

  React.useEffect(() => {
    const cached = trackCacheRef.current[activeTrackId];
    if (cached) {
      setTrack(cached);
      return;
    }
    let cancelled = false;
    setTrack(null);
    void loadTrack(activeTrackId).then((loaded) => {
      if (cancelled) return;
      trackCacheRef.current[activeTrackId] = loaded;
      setTrack(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [activeTrackId]);

  const handleSwitchTrack = React.useCallback((nextId: TrackId) => {
    writeActiveTrackId(nextId);
    setActiveTrackId(nextId);
  }, []);

  // Ensure initial theme class is applied even while an async track chunk loads.
  React.useEffect(() => {
    if (track) return;
    const prefs = readSharedPrefs();
    document.documentElement.classList.toggle('dark', prefs.theme === 'dark');
    document.documentElement.lang = prefs.lang;
  }, [track]);

  if (!track) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background p-6 text-foreground">
        <RouteFallback />
      </div>
    );
  }

  return (
    <TrackProvider track={track}>
      <CourseApp
        key={track.id}
        track={track}
        activeTrackId={activeTrackId}
        onSwitchTrack={handleSwitchTrack}
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        auth={auth}
        isDesktop={isDesktop}
      />
    </TrackProvider>
  );
}

export default App;
