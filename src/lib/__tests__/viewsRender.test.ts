import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MotionConfig } from 'framer-motion';
import { Language } from '@/data/types';
import { createDefaultState } from '@/hooks/useCourseStore';
import { generateSchedule } from '@/lib/scheduler';
import { getReviewBuckets } from '@/lib/spacedRepetition';
import { TrackProvider } from '@/tracks/TrackContext';
import { DSA_TRACK } from '@/tracks/dsa';
import { SYSTEM_DESIGN_TRACK } from '@/tracks/systemDesign';
import type { TrackRuntime } from '@/tracks/types';
import { AppShell } from '@/components/layout/AppShell';
import { SystemDesignDiagram } from '@/components/theory/SystemDesignDiagram';
import { TodayView } from '@/pages/TodayView';
import { DashboardView } from '@/pages/DashboardView';
import { ScheduleView } from '@/pages/ScheduleView';
import { ReviewsView } from '@/pages/ReviewsView';
import { CourseView, type CourseHubTab } from '@/pages/CourseView';
import { ResourcesView } from '@/pages/ResourcesView';
import { SettingsExportsView } from '@/pages/SettingsExportsView';

const noop = () => {};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

function renderWithTrack(track: TrackRuntime, node: React.ReactElement): string {
  return renderToString(
    React.createElement(MotionConfig, {
      reducedMotion: 'user',
      children: React.createElement(TrackProvider, { track, children: node }),
    }),
  );
}

function makeFixture(track: TrackRuntime, lang: Language) {
  const baseState = createDefaultState(track);
  const state = {
    ...baseState,
    settings: {
      ...baseState.settings,
      lang,
    },
  };
  const schedule = generateSchedule(
    track.defaultStartDate,
    [],
    track.totalDays,
    lang,
    track,
  );
  const reviewBuckets = getReviewBuckets(track.items, state.progress, track.defaultStartDate);
  const stats = {
    total: track.items.length,
    attempted: 0,
    green: 0,
    yellow: 0,
    red: 0,
    totalMinutes: 0,
    dueCount: 0,
    theoryDone: 0,
    theoryTotal: track.totalWeeks,
  };
  return { state, schedule, reviewBuckets, stats };
}

describe('views SSR render smoke suite (DSA & System Design × VI & EN)', () => {
  const tracks: TrackRuntime[] = [DSA_TRACK, SYSTEM_DESIGN_TRACK];
  const langs: Language[] = ['vi', 'en'];
  const sampleDays = [0, 40, 80];
  const courseTabs: CourseHubTab[] = ['mindmap', 'theory', 'python'];

  for (const track of tracks) {
    for (const lang of langs) {
      describe(`${track.id} / ${lang}`, () => {
        const { state, schedule, reviewBuckets, stats } = makeFixture(track, lang);

        it('renders AppShell with TrackSwitcher radiogroup', () => {
          const html = renderWithTrack(
            track,
            React.createElement(
              AppShell,
              {
                activeRoute: 'today',
                onNavigate: noop,
                activeTrackId: track.id,
                onSwitchTrack: noop,
                startDate: state.settings.startDate,
                endDate: schedule.endDate,
                activeWeek: 1,
                todayISO: track.defaultStartDate,
                theme: state.settings.theme,
                lang,
                onToggleTheme: noop,
                onToggleLang: noop,
                onLock: noop,
                onSkipToday: noop,
                todayIsSkipped: false,
                stats,
                children: React.createElement('div', null, 'content'),
              },
            ),
          );
          expect(html).toContain('role="radiogroup"');
        });

        for (const dayIndex of sampleDays) {
          for (const studyStep of ['theory', 'practice'] as const) {
            it(`renders TodayView (${studyStep}) day ${dayIndex}`, () => {
              const day = schedule.days[dayIndex];
              const html = renderWithTrack(
                track,
                React.createElement(TodayView, {
                  schedule,
                  settings: state.settings,
                  progress: state.progress,
                  reviewBuckets,
                  todayISO: track.defaultStartDate,
                  lang,
                  selectedDayIndex: dayIndex,
                  selectedProblemId: day.problems[0]?.id ?? null,
                  completedCsWeeks: [],
                  completedTheoryWeeks: studyStep === 'practice' ? [day.week] : [],
                  bookmarkedResourceIds: state.bookmarkedResourceIds,
                  studyStep,
                  onChangeStudyStep: noop,
                  onToggleTheoryWeek: noop,
                  onCompleteTheoryAndPractice: noop,
                  onOpenMindmap: noop,
                  onToggleBookmark: noop,
                  onOpenResources: noop,
                  onSelectDay: noop,
                  onSelectProblem: noop,
                  onJumpToToday: noop,
                  onOpenReviews: noop,
                  onRateProblem: noop,
                  onUpdateNotes: noop,
                  onToggleEdgeCase: noop,
                  onLogSeconds: noop,
                  onToggleCoreCsWeek: noop,
                }),
              );

              expect(html.length).toBeGreaterThan(100);

              if (dayIndex === 0 && studyStep === 'theory') {
                const mod = track.getWeekTheory(1);
                if (mod.mentalModel[lang].includes('**')) {
                  expect(html).not.toContain('**');
                }
                expect(html).toContain('<strong');
                expect(html).toContain('<code class="rounded');
              }

              if (dayIndex === 0 && studyStep === 'practice') {
                const firstItem = day.problems[0];
                expect(html).toContain(escapeHtml(firstItem.title));
                if (track.id === 'sysdesign') {
                  expect(html).not.toContain('LeetCode');
                } else {
                  expect(html).toContain('LeetCode');
                }
              }
            });
          }
        }

        it('renders DashboardView, ScheduleView, ReviewsView, ResourcesView, SettingsExportsView', () => {
          const dashboardHtml = renderWithTrack(
            track,
            React.createElement(DashboardView, {
              schedule,
              progress: state.progress,
              reviewBuckets,
              completedTheoryWeeks: [],
              completedCsWeeks: [],
              todayISO: track.defaultStartDate,
              lang,
              onOpenToday: noop,
              onOpenWeekTheory: noop,
              onOpenWeekPractice: noop,
              onOpenProblem: noop,
              onOpenReviews: noop,
              onOpenMindmap: noop,
            }),
          );
          expect(dashboardHtml.length).toBeGreaterThan(100);

          const scheduleHtml = renderWithTrack(
            track,
            React.createElement(ScheduleView, {
              schedule,
              settings: state.settings,
              progress: state.progress,
              todayISO: track.defaultStartDate,
              lang,
              onOpenDayProblem: noop,
              onToggleSkipDate: noop,
            }),
          );
          expect(scheduleHtml.length).toBeGreaterThan(100);
          if (track.id === 'sysdesign') {
            expect(scheduleHtml).toContain('2027-03-15');
          }

          const reviewsHtml = renderWithTrack(
            track,
            React.createElement(ReviewsView, {
              reviewBuckets,
              lang,
              onPracticeProblem: noop,
              onRateProblem: noop,
            }),
          );
          expect(reviewsHtml.length).toBeGreaterThan(100);

          const resourcesHtml = renderWithTrack(
            track,
            React.createElement(ResourcesView, {
              bookmarkedIds: state.bookmarkedResourceIds,
              lang,
              onToggleBookmark: noop,
            }),
          );
          expect(resourcesHtml.length).toBeGreaterThan(100);

          const settingsHtml = renderWithTrack(
            track,
            React.createElement(SettingsExportsView, {
              state,
              schedule,
              lang,
              onSetStartDate: noop,
              onUpdateStudyTimes: noop,
              onToggleSkipDate: noop,
              onApplyHolidayPreset: noop,
              onImportState: noop,
              onResetAll: noop,
              onNotify: noop,
            }),
          );
          expect(settingsHtml.length).toBeGreaterThan(100);
        });

        for (const tab of courseTabs) {
          it(`renders CourseView (${tab})`, () => {
            const html = renderWithTrack(
              track,
              React.createElement(CourseView, {
                progress: state.progress,
                completedTheoryWeeks: [],
                bookmarkedResourceIds: state.bookmarkedResourceIds,
                activeWeek: 1,
                initialTab: tab,
                initialWeek: 1,
                lang,
                onToggleTheoryWeek: noop,
                onOpenWeekPractice: noop,
                onToggleBookmark: noop,
                onOpenResources: noop,
              }),
            );
            expect(html.length).toBeGreaterThan(100);

            if (track.id === 'sysdesign' && tab === 'mindmap') {
              for (const mod of track.theoryModules) {
                expect(html, `Missing SD mindmap label W${mod.week}`).toContain(
                  escapeHtml(mod.shortLabel[lang]),
                );
              }
            }
          });
        }
      });
    }
  }

  it('renders SystemDesignDiagram with role="img" for all 12 weeks × VI & EN', () => {
    for (let week = 1; week <= 12; week++) {
      for (const lang of langs) {
        const html = renderToString(
          React.createElement(
            MotionConfig,
            { reducedMotion: 'user' },
            React.createElement(SystemDesignDiagram, { week, lang }),
          ),
        );
        expect(html, `W${week} ${lang} role="img"`).toContain('role="img"');
      }
    }
  });
});
