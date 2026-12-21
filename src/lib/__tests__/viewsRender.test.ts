import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MotionConfig } from 'framer-motion';
import { Language, ProblemProgress } from '@/data/types';
import { createDefaultState } from '@/hooks/useCourseStore';
import { addDays } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { generateSchedule } from '@/lib/scheduler';
import { getReviewBuckets } from '@/lib/spacedRepetition';
import { isLabExercise } from '@/lib/studyItem';
import { TrackProvider } from '@/tracks/TrackContext';
import { DEVOPS_TRACK } from '@/tracks/devops';
import { DSA_TRACK } from '@/tracks/dsa';
import { SYSTEM_DESIGN_TRACK } from '@/tracks/systemDesign';
import type { TrackRuntime } from '@/tracks/types';
import { AppShell } from '@/components/layout/AppShell';
import { DevOpsDiagram } from '@/components/theory/DevOpsDiagram';
import { SystemDesignDiagram } from '@/components/theory/SystemDesignDiagram';
import { TheoryDiagram } from '@/components/theory/TheoryDiagram';
import { LabWorkbench } from '@/components/workbench/LabWorkbench';
import { TodayView } from '@/pages/TodayView';
import { DashboardView } from '@/pages/DashboardView';
import { RoadmapBoardView } from '@/pages/RoadmapBoardView';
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

describe('views SSR render smoke suite (DSA, System Design & DevOps × VI & EN)', () => {
  const tracks: TrackRuntime[] = [DSA_TRACK, SYSTEM_DESIGN_TRACK, DEVOPS_TRACK];
  const langs: Language[] = ['vi', 'en'];
  const sampleDays = [0, 40, 80, 104];
  const courseTabs: CourseHubTab[] = ['foundations', 'mindmap', 'theory', 'python'];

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
          expect(html).toContain(escapeHtml(getCopy(lang).roadmapBoard.navLabel));
        });

        it('renders AppShell with activeRoute="roadmap" and header profile stats (incl. cross-track/goal/backup)', () => {
          const crossTrack = {
            tracksWithData: 2,
            trackIds: ['dsa', 'sysdesign'] as const,
            mastered: 12,
            attempted: 20,
            green: 12,
            yellow: 5,
            red: 3,
            totalKnownItems: 225,
            activeDaysMerged: 10,
            currentStreak: 4,
            bestStreak: 9,
            activeToday: true,
            weeklySolved: 6,
            perTrack: [
              { id: 'dsa' as const, mastered: 5, attempted: 8, green: 5, yellow: 2, red: 1, activeDays: 6 },
              { id: 'sysdesign' as const, mastered: 7, attempted: 12, green: 7, yellow: 3, red: 2, activeDays: 4 },
            ],
          };
          const html = renderWithTrack(
            track,
            React.createElement(
              AppShell,
              {
                activeRoute: 'roadmap',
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
                stats: { ...stats, green: 5, attempted: 8 },
                streak: { current: 4, best: 9, activeToday: true },
                crossTrack: { ...crossTrack, trackIds: [...crossTrack.trackIds] },
                weeklySolved: 6,
                weeklyGoal: 7,
                onChangeWeeklyGoal: noop,
                backupReminder: { shouldRemind: true, daysSinceExport: null, neverExported: true },
                onDismissBackupReminder: noop,
                children: React.createElement('div', null, 'roadmap-content'),
              },
            ),
          );
          expect(html).toContain('aria-current="page"');
          expect(html).toContain('roadmap-content');
          expect(html).toContain(`5/${stats.total}`);
          expect(html).toContain('4d');
          expect(html).toContain('aria-haspopup="dialog"');
          expect(html).toContain(escapeHtml(getCopy(lang).profileCard.backupNudgeTitle));
        });

        for (const variant of ['empty', 'populated'] as const) {
          it(`renders RoadmapBoardView (${variant}) with ring, breakdown, streaks & calendar`, () => {
            const copy = getCopy(lang);
            const rb = copy.roadmapBoard;
            const populatedProgress: Record<string, ProblemProgress> = { ...state.progress };
            const activityLog: Record<string, number> = {};
            const skippedDates: string[] = [];
            let completedTheoryWeeks: number[] = [];

            if (variant === 'populated') {
              const firstThree = track.items.slice(0, 3);
              const ratings: ('green' | 'yellow' | 'red')[] = ['green', 'yellow', 'red'];
              firstThree.forEach((item, idx) => {
                populatedProgress[item.id] = {
                  rating: ratings[idx] ?? 'green',
                  completedDate: track.defaultStartDate,
                  lastReviewedDate: track.defaultStartDate,
                  nextReviewDate: idx === 0 ? null : addDays(track.defaultStartDate, 3),
                  reviewStep: idx === 0 ? 0 : 1,
                  remainingIntervals: idx === 0 ? [] : idx === 1 ? [3] : [3, 7],
                  reviewCount: 1,
                  patternTrigger: '',
                  notes: '',
                  checkedEdgeCases: [],
                  secondsLogged: 900,
                };
              });
              completedTheoryWeeks = [1];
              const skipDay = addDays(track.defaultStartDate, -1);
              skippedDates.push(skipDay);
              activityLog[track.defaultStartDate] = 3;
              activityLog[addDays(track.defaultStartDate, -2)] = 2;
              activityLog[addDays(track.defaultStartDate, -3)] = 1;
            }

            const html = renderWithTrack(
              track,
              React.createElement(RoadmapBoardView, {
                progress: populatedProgress,
                completedTheoryWeeks,
                activityLog,
                skippedDates,
                todayISO: track.defaultStartDate,
                lang,
                activeTrackId: track.id,
                onSwitchTrack: noop,
                onOpenInToday: noop,
                onOpenWeekTheory: noop,
                onStartWeekPractice: noop,
                onNotify: noop,
              }),
            );

            expect(html).toContain(escapeHtml(rb.pageTitle));
            expect(html).toContain(escapeHtml(rb.stats.title));
            expect(html).toContain('role="progressbar"');
            expect(html).toContain(escapeHtml(rb.stats.ringMasteredDef));
            expect(html).toContain(escapeHtml(rb.stats.trackSelectorLabel));
            expect(html).toContain(escapeHtml(rb.streaks.currentStreakLabel));
            expect(html).toContain(escapeHtml(rb.streaks.bestStreakLabel));
            expect(html).toContain(escapeHtml(rb.streaks.keepStreakPrompt));
            expect(html).toContain(escapeHtml(rb.calendar.title));
            expect(html).toContain('aria-current="date"');
            expect(html).toContain(escapeHtml(rb.calendar.eodCountdownLabel));
            expect(html).toContain('--:--:--');

            if (track.id === 'dsa') {
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.difficulty.Easy));
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.difficulty.Medium));
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.difficulty.Hard));
            } else if (track.id === 'devops') {
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.exerciseType.drill));
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.exerciseType.lab));
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.exerciseType.incident));
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.exerciseType.mock));
            } else {
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.exerciseType.drill));
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.exerciseType.design));
              expect(html).toContain(escapeHtml(rb.stats.breakdownLabels.exerciseType.mock));
            }

            if (variant === 'populated') {
              // 3 active days (today, today-2, today-3) bridged by skipped today-1 -> streak 3
              expect(html).toContain('>3<');

              const preservedHtml = renderWithTrack(
                track,
                React.createElement(RoadmapBoardView, {
                  progress: populatedProgress,
                  completedTheoryWeeks,
                  activityLog: {
                    [addDays(track.defaultStartDate, -1)]: 2,
                    [addDays(track.defaultStartDate, -2)]: 1,
                  },
                  skippedDates: [track.defaultStartDate],
                  todayISO: track.defaultStartDate,
                  lang,
                  activeTrackId: track.id,
                  onSwitchTrack: noop,
                  onOpenInToday: noop,
                  onOpenWeekTheory: noop,
                  onStartWeekPractice: noop,
                  onNotify: noop,
                }),
              );
              expect(preservedHtml).toContain(escapeHtml(rb.streaks.preservedBySkipNote));
            }
          });
        }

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
                  completedFoundationIds: [],
                  onOpenFoundations: noop,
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
                  expect(html).toContain('<strong');
                }
                if (mod.mentalModel[lang].includes('`')) {
                  expect(html).toContain('<code class="rounded');
                }
              }

              if (dayIndex === 0) {
                const expectedBannerTitle =
                  lang === 'vi' ? 'Trước khi bắt đầu' : 'Before You Start';
                expect(html, `${track.id}/${lang} should show onboarding banner`).toContain(
                  expectedBannerTitle,
                );
              }

              if (dayIndex === 0 && studyStep === 'practice') {
                const firstItem = day.problems[0];
                expect(html).toContain(escapeHtml(firstItem.title));
                if (track.id === 'sysdesign' || track.id === 'devops') {
                  expect(html).not.toContain('LeetCode');
                } else {
                  expect(html).toContain('LeetCode');
                }
              }
            });
          }
        }

        it('hides Foundations onboarding banner once all foundations are completed', () => {
          const day = schedule.days[0];
          const html = renderWithTrack(
            track,
            React.createElement(TodayView, {
              schedule,
              settings: state.settings,
              progress: state.progress,
              reviewBuckets,
              todayISO: track.defaultStartDate,
              lang,
              selectedDayIndex: 0,
              selectedProblemId: day.problems[0]?.id ?? null,
              completedCsWeeks: [],
              completedTheoryWeeks: [],
              completedFoundationIds: track.foundations.map((f) => f.id),
              bookmarkedResourceIds: state.bookmarkedResourceIds,
              studyStep: 'theory',
              onChangeStudyStep: noop,
              onToggleTheoryWeek: noop,
              onCompleteTheoryAndPractice: noop,
              onOpenMindmap: noop,
              onOpenFoundations: noop,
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
          const expectedBannerTitle =
            lang === 'vi' ? 'Trước khi bắt đầu' : 'Before You Start';
          expect(html).not.toContain(expectedBannerTitle);
        });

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
          } else if (track.id === 'devops') {
            expect(scheduleHtml).toContain('2027-06-28');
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
              todayISO: track.defaultStartDate,
              lastExportISO: null,
              onBackupExported: noop,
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
          expect(settingsHtml).toContain(escapeHtml(getCopy(lang).backup.neverBackedUp));

          const backedUpSettingsHtml = renderWithTrack(
            track,
            React.createElement(SettingsExportsView, {
              state,
              schedule,
              lang,
              todayISO: track.defaultStartDate,
              lastExportISO: track.defaultStartDate,
              onBackupExported: noop,
              onSetStartDate: noop,
              onUpdateStudyTimes: noop,
              onToggleSkipDate: noop,
              onApplyHolidayPreset: noop,
              onImportState: noop,
              onResetAll: noop,
              onNotify: noop,
            }),
          );
          expect(backedUpSettingsHtml).toContain(
            escapeHtml(getCopy(lang).backup.lastBackupLabel(track.defaultStartDate, 0)),
          );
        });

        for (const tab of courseTabs) {
          it(`renders CourseView (${tab})`, () => {
            const html = renderWithTrack(
              track,
              React.createElement(CourseView, {
                progress: state.progress,
                completedTheoryWeeks: [],
                completedFoundationIds: [],
                bookmarkedResourceIds: state.bookmarkedResourceIds,
                activeWeek: 1,
                initialTab: tab,
                initialWeek: 1,
                lang,
                onToggleTheoryWeek: noop,
                onToggleFoundationTopic: noop,
                onMarkAllFoundationsDone: noop,
                onOpenWeekTheory: noop,
                onOpenWeekPractice: noop,
                onToggleBookmark: noop,
                onOpenResources: noop,
              }),
            );
            expect(html.length).toBeGreaterThan(100);

            if (tab === 'foundations' && track.foundations.length > 0) {
              const first = track.foundations[0];
              expect(html, `Missing first foundation title for ${track.id}/${lang}`).toContain(
                escapeHtml(first.title[lang]),
              );
              expect(html, `Missing deepReadings anchor for ${track.id}/${lang}`).toContain(
                'id="foundation-deep-readings"',
              );
              expect(html, `Missing first deepReading title for ${track.id}/${lang}`).toContain(
                escapeHtml(first.deepReadings[0].title),
              );
              expect(html, `Missing first deepReading URL for ${track.id}/${lang}`).toContain(
                escapeHtml(first.deepReadings[0].url),
              );
              if (first.shortTitle) {
                expect(html, `Missing shortTitle pill for ${track.id}/${lang}`).toContain(
                  escapeHtml(first.shortTitle[lang]),
                );
              }
            }

            if ((track.id === 'sysdesign' || track.id === 'devops') && tab === 'mindmap') {
              for (const mod of track.theoryModules) {
                expect(html, `Missing ${track.id} mindmap label W${mod.week}`).toContain(
                  escapeHtml(mod.shortLabel[lang]),
                );
              }
            }
          });
        }
      });
    }
  }

  it('renders SystemDesignDiagram with role="img" for all 15 SD weeks (with diagramKey) × VI & EN', () => {
    for (const mod of SYSTEM_DESIGN_TRACK.theoryModules) {
      for (const lang of langs) {
        const html = renderToString(
          React.createElement(
            MotionConfig,
            { reducedMotion: 'user' },
            React.createElement(SystemDesignDiagram, {
              week: mod.week,
              diagramKey: mod.diagramKey,
              lang,
            }),
          ),
        );
        expect(html, `SD W${mod.week} (${String(mod.diagramKey)}) ${lang} role="img"`).toContain(
          'role="img"',
        );
      }
    }
  });

  it('renders DevOpsDiagram with role="img" for all 15 DevOps weeks (with diagramKey) × VI & EN', () => {
    for (const mod of DEVOPS_TRACK.theoryModules) {
      for (const lang of langs) {
        const html = renderToString(
          React.createElement(
            MotionConfig,
            { reducedMotion: 'user' },
            React.createElement(DevOpsDiagram, {
              week: mod.week,
              diagramKey: mod.diagramKey,
              lang,
            }),
          ),
        );
        expect(html, `DevOps W${mod.week} (${String(mod.diagramKey)}) ${lang} role="img"`).toContain(
          'role="img"',
        );
      }
    }
  });

  it('renders LabWorkbench cleanly in VI & EN across all 4 tabs', () => {
    const firstLab = DEVOPS_TRACK.items[0];
    if (!isLabExercise(firstLab)) throw new Error('Expected LabExercise');
    for (const lang of langs) {
      for (const activeTab of ['brief', 'steps', 'troubleshooting', 'checklist'] as const) {
        const html = renderWithTrack(
          DEVOPS_TRACK,
          React.createElement(LabWorkbench, {
            problem: firstLab,
            progress: undefined,
            activeTab,
            lang,
            onTabChange: noop,
            onRate: noop,
            onUpdateNotes: noop,
            onToggleEdgeCase: noop,
            onOpenToolkit: noop,
          }),
        );
        expect(html).toContain(escapeHtml(firstLab.title));
        expect(html).not.toContain('LeetCode');
      }
    }
  });

  it('renders TheoryDiagram with role="img" for all 15 DSA weeks (with diagramKey) × VI & EN', () => {
    for (const mod of DSA_TRACK.theoryModules) {
      for (const lang of langs) {
        const html = renderToString(
          React.createElement(
            MotionConfig,
            { reducedMotion: 'user' },
            React.createElement(TheoryDiagram, {
              week: mod.week,
              diagramKey: mod.diagramKey,
              lang,
            }),
          ),
        );
        expect(html, `DSA W${mod.week} (${String(mod.diagramKey)}) ${lang} role="img"`).toContain(
          'role="img"',
        );
      }
    }
  });
});
