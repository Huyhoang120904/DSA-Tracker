import * as React from 'react';
import { MotionConfig } from 'framer-motion';
import { RouteKey, StudyStep } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { findDayIndexForDate } from '@/lib/scheduler';
import { useCourseStore } from '@/hooks/useCourseStore';
import { useAuthSession } from '@/hooks/useAuthSession';
import { AccessKeyGate } from '@/components/auth/AccessKeyGate';
import { AppShell } from '@/components/layout/AppShell';
import { TodayView } from '@/pages/TodayView';
import { DashboardView } from '@/pages/DashboardView';
import { ScheduleView } from '@/pages/ScheduleView';
import { ReviewsView } from '@/pages/ReviewsView';
import { CourseHubTab, CourseView } from '@/pages/CourseView';
import { ResourcesView } from '@/pages/ResourcesView';
import { SettingsExportsView } from '@/pages/SettingsExportsView';

export function App() {
  const store = useCourseStore();
  const auth = useAuthSession();
  const copy = getCopy(store.lang);
  const [activeRoute, setActiveRoute] = React.useState<RouteKey>('today');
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
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const notify = React.useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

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
      notify(copy.toasts.theoryMarkedDone(week));
    }
  };

  const handleSkipToday = () => {
    const added = store.skipDateAndShift(store.todayISO);
    if (added) {
      notify(copy.toasts.skippedToday(store.todayISO));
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
      <AppShell
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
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
        toastMessage={toastMessage}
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
            bookmarkedResourceIds={store.state.bookmarkedResourceIds}
            studyStep={studyStep}
            onChangeStudyStep={setStudyStep}
            onToggleTheoryWeek={store.toggleTheoryWeek}
            onCompleteTheoryAndPractice={handleCompleteTheoryAndPractice}
            onOpenMindmap={handleOpenMindmap}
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
              if (rating === 'green') notify(copy.toasts.ratedGreen);
              else if (rating === 'yellow') notify(copy.toasts.ratedYellow);
              else if (rating === 'red') notify(copy.toasts.ratedRed);
            }}
            onUpdateNotes={store.updateProblemNotes}
            onToggleEdgeCase={store.toggleEdgeCase}
            onLogSeconds={store.logTimerSeconds}
            onToggleCoreCsWeek={store.toggleCoreCsWeek}
          />
        ) : null}

        {activeRoute === 'dashboard' ? (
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
        ) : null}

        {activeRoute === 'schedule' ? (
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
              );
            }}
          />
        ) : null}

        {activeRoute === 'reviews' ? (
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
              notify(copy.toasts.reviewUpdated(label));
            }}
          />
        ) : null}

        {activeRoute === 'course' ? (
          <CourseView
            progress={store.state.progress}
            completedTheoryWeeks={store.state.completedTheoryWeeks}
            bookmarkedResourceIds={store.state.bookmarkedResourceIds}
            activeWeek={activeDay?.week ?? 1}
            initialTab={courseTab}
            initialWeek={courseFocusWeek}
            lang={store.lang}
            onToggleTheoryWeek={store.toggleTheoryWeek}
            onOpenWeekPractice={handleOpenWeekPractice}
            onToggleBookmark={store.toggleBookmark}
            onOpenResources={() => setActiveRoute('resources')}
          />
        ) : null}

        {activeRoute === 'resources' ? (
          <ResourcesView
            bookmarkedIds={store.state.bookmarkedResourceIds}
            lang={store.lang}
            onToggleBookmark={store.toggleBookmark}
          />
        ) : null}

        {activeRoute === 'settings' ? (
          <SettingsExportsView
            state={store.state}
            schedule={store.schedule}
            lang={store.lang}
            onSetStartDate={store.setStartDate}
            onUpdateStudyTimes={store.updateStudyTimes}
            onToggleSkipDate={store.toggleSkipDate}
            onApplyHolidayPreset={store.applyHolidayPreset}
            onImportState={store.importState}
            onResetAll={store.resetAllProgress}
            onNotify={notify}
          />
        ) : null}
      </AppShell>
    </MotionConfig>
  );
}

export default App;
