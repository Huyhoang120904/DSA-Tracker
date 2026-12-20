import * as React from 'react';
import { MotionConfig } from 'framer-motion';
import { RouteKey } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { findDayIndexForDate } from '@/lib/scheduler';
import { useCourseStore } from '@/hooks/useCourseStore';
import { AppShell } from '@/components/layout/AppShell';
import { TodayView } from '@/pages/TodayView';
import { ScheduleView } from '@/pages/ScheduleView';
import { ReviewsView } from '@/pages/ReviewsView';
import { CourseView } from '@/pages/CourseView';
import { ResourcesView } from '@/pages/ResourcesView';
import { SettingsExportsView } from '@/pages/SettingsExportsView';

export function App() {
  const store = useCourseStore();
  const copy = getCopy(store.lang);
  const [activeRoute, setActiveRoute] = React.useState<RouteKey>('today');
  const [selectedDayIndex, setSelectedDayIndex] = React.useState<number>(() =>
    findDayIndexForDate(store.schedule, store.todayISO),
  );
  const [selectedProblemId, setSelectedProblemId] = React.useState<string | null>(null);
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
    if (problemId) setSelectedProblemId(problemId);
    else {
      const first = store.schedule.days[dayIndex]?.problems[0];
      setSelectedProblemId(first?.id ?? null);
    }
    setActiveRoute('today');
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
            onSelectDay={(dayIdx) => {
              setSelectedDayIndex(dayIdx);
              setSelectedProblemId(store.schedule.days[dayIdx]?.problems[0]?.id ?? null);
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
            completedCsWeeks={store.state.completedCsWeeks}
            lang={store.lang}
            onOpenWeek={(dayIdx) => handleOpenDayProblem(dayIdx)}
            onToggleCoreCsWeek={store.toggleCoreCsWeek}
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
