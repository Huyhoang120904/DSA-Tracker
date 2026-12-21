import { describe, expect, it } from 'vitest';
import { createDefaultState } from '@/hooks/useCourseStore';
import { computeDashboardMetrics } from '@/lib/dashboardMetrics';
import {
  exportToCSV,
  exportToICS,
  exportToJSON,
  exportToMarkdown,
  parseImportedJSON,
} from '@/lib/exporters';
import { HOLIDAY_PRESETS, generateSchedule, getHolidayPresets } from '@/lib/scheduler';
import { applyRating, getReviewBuckets } from '@/lib/spacedRepetition';
import { addDays } from '@/lib/dateUtils';
import { isDesignProblem, isLabExercise } from '@/lib/studyItem';
import { DEVOPS_TRACK } from '@/tracks/devops';
import { DSA_TRACK } from '@/tracks/dsa';
import { TRACK_IDS, loadTrack } from '@/tracks/registry';
import { buildTrackRuntime } from '@/tracks/runtime';
import { SYSTEM_DESIGN_TRACK } from '@/tracks/systemDesign';

describe('multi-track engine & runtime', () => {
  it('exposes distinct storage keys, defaults, and async track loading', async () => {
    expect(TRACK_IDS).toEqual(['dsa', 'sysdesign', 'devops']);
    expect(DSA_TRACK.storageKey).toBe('cadence_dsa_v1');
    expect(SYSTEM_DESIGN_TRACK.storageKey).toBe('cadence_sysdesign_v1');
    expect(DEVOPS_TRACK.storageKey).toBe('cadence_devops_v1');
    expect(
      new Set([DSA_TRACK.storageKey, SYSTEM_DESIGN_TRACK.storageKey, DEVOPS_TRACK.storageKey]).size,
    ).toBe(3);

    expect(DSA_TRACK.defaultStartDate).toBe('2026-12-21');
    expect(SYSTEM_DESIGN_TRACK.defaultStartDate).toBe('2027-03-15');
    expect(DEVOPS_TRACK.defaultStartDate).toBe('2027-06-28');
    expect(DSA_TRACK.timerPresets).toEqual({ practice: 20, mock: 35 });
    expect(SYSTEM_DESIGN_TRACK.timerPresets).toEqual({ practice: 30, mock: 45 });
    expect(DEVOPS_TRACK.timerPresets).toEqual({ practice: 30, mock: 45 });

    const [dsaA, dsaB, sdA, sdB, doA, doB] = await Promise.all([
      loadTrack('dsa'),
      loadTrack('dsa'),
      loadTrack('sysdesign'),
      loadTrack('sysdesign'),
      loadTrack('devops'),
      loadTrack('devops'),
    ]);
    expect(dsaA).toBe(DSA_TRACK);
    expect(dsaB).toBe(dsaA);
    expect(sdA).toBe(SYSTEM_DESIGN_TRACK);
    expect(sdB).toBe(sdA);
    expect(doA).toBe(DEVOPS_TRACK);
    expect(doB).toBe(doA);
  });

  it('provides accurate lookups and localization through buildTrackRuntime', () => {
    expect(DSA_TRACK.getWeekMeta(1).week).toBe(1);
    expect(DSA_TRACK.getItemsForDay(0).length).toBeGreaterThanOrEqual(1);
    expect(DSA_TRACK.getItemsForWeek(1).length).toBeGreaterThanOrEqual(1);

    const firstDsa = DSA_TRACK.items[0];
    expect(DSA_TRACK.getItemById(firstDsa.id)?.id).toBe(firstDsa.id);
    expect(isDesignProblem(firstDsa)).toBe(false);
    expect(isLabExercise(firstDsa)).toBe(false);
    expect(isLabExercise(DEVOPS_TRACK.items[0])).toBe(true);

    const firstRes = DSA_TRACK.resources[0];
    expect(DSA_TRACK.findResource(firstRes.id)?.id).toBe(firstRes.id);
    expect(DSA_TRACK.findResource('non-existent-id')).toBeUndefined();

    expect(DSA_TRACK.getWeekTheory(1).week).toBe(1);
    expect(DSA_TRACK.getPhaseForWeek(1).id).toBe(1);
    expect(DSA_TRACK.getPrerequisiteChain(1).size).toBe(0);
    expect(DSA_TRACK.getDirectUnlockedWeeks(1).length).toBeGreaterThan(0);

    const localizedVi = DSA_TRACK.localizeItem(firstDsa, 'vi');
    expect(localizedVi.hint.trim().length).toBeGreaterThan(0);
    const localizedEn = DSA_TRACK.localizeItem(firstDsa, 'en');
    expect(localizedEn.hint).toBe(firstDsa.hint);

    expect(DSA_TRACK.localizeWeek(DSA_TRACK.weeks[0], 'vi').title).not.toBe('');
    expect(DSA_TRACK.localizeResource(firstRes, 'vi').summary).not.toBe('');
    expect(DSA_TRACK.localizeToolkitItem(DSA_TRACK.toolkitItems[0], 'vi').summary).not.toBe('');
    expect(DSA_TRACK.localizeQuickRow(DSA_TRACK.quickTable[0], 'vi').typicalPattern).not.toBe('');
  });

  it('includes the reunification-2027 holiday preset in EN and VI', () => {
    const en = HOLIDAY_PRESETS.find((h) => h.id === 'reunification-2027');
    expect(en).toBeDefined();
    expect(en?.dates).toEqual(['2027-04-30', '2027-05-01']);

    const vi = getHolidayPresets('vi').find((h) => h.id === 'reunification-2027');
    expect(vi).toBeDefined();
    expect(vi?.dates).toEqual(['2027-04-30', '2027-05-01']);
    expect(vi?.label).toContain('30/4');
  });

  it('generates SD schedule 2027-03-15 -> 2027-06-27 and supports skip shifting', () => {
    const sdSchedule = generateSchedule(
      SYSTEM_DESIGN_TRACK.defaultStartDate,
      [],
      SYSTEM_DESIGN_TRACK.totalDays,
      'vi',
      SYSTEM_DESIGN_TRACK,
    );
    expect(sdSchedule.days).toHaveLength(105);
    expect(sdSchedule.startDate).toBe('2027-03-15');
    expect(sdSchedule.endDate).toBe('2027-06-27');
    expect(sdSchedule.days[0].weekdayName).toBe('T2');
    expect(sdSchedule.days[104].weekdayName).toBe('CN');

    const preset = HOLIDAY_PRESETS.find((h) => h.id === 'reunification-2027')!;
    const shifted = generateSchedule(
      SYSTEM_DESIGN_TRACK.defaultStartDate,
      preset.dates,
      SYSTEM_DESIGN_TRACK.totalDays,
      'en',
      SYSTEM_DESIGN_TRACK,
    );
    expect(shifted.days).toHaveLength(105);
    const dates = new Set(shifted.days.map((d) => d.dateISO));
    expect(dates.size).toBe(105);
    expect(dates.has('2027-04-30')).toBe(false);
    expect(dates.has('2027-05-01')).toBe(false);
    expect(shifted.endDate).toBe('2027-06-29');
  });

  it('exports SD Markdown, ICS, and CSV without LeetCode columns and with SD identifiers', () => {
    const settings = {
      startDate: SYSTEM_DESIGN_TRACK.defaultStartDate,
      theme: 'dark' as const,
      lang: 'en' as const,
      weekdayTime: '20:00',
      weekdayDurationMin: 60,
      weekendTime: '09:00',
      weekendDurationMin: 150,
      skippedDates: [] as string[],
    };
    const schedule = generateSchedule(
      settings.startDate,
      settings.skippedDates,
      SYSTEM_DESIGN_TRACK.totalDays,
      'en',
      SYSTEM_DESIGN_TRACK,
    );

    const md = exportToMarkdown(schedule, {}, settings, SYSTEM_DESIGN_TRACK);
    expect(md).toContain('# Cadence System Design');
    expect(md).toContain('2027-03-15');
    expect(md).toContain('2027-06-27');
    expect(md).not.toMatch(/LeetCode #/i);
    expect(md).toContain('| Type |');
    expect(md).toContain('| Timebox |');

    const mdVi = exportToMarkdown(
      generateSchedule(settings.startDate, [], SYSTEM_DESIGN_TRACK.totalDays, 'vi', SYSTEM_DESIGN_TRACK),
      {},
      { ...settings, lang: 'vi' },
      SYSTEM_DESIGN_TRACK,
    );
    expect(mdVi).toContain('# Cadence System Design');
    expect(mdVi).not.toMatch(/LeetCode #/i);

    const ics = exportToICS(schedule, settings, SYSTEM_DESIGN_TRACK);
    expect(ics).toContain('PRODID:-//Cadence System Design//');
    expect(ics).toContain('UID:cadence-sysdesign-day-0-2027-03-15@cadence.local');
    expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(105);

    const csvEn = exportToCSV(schedule, {}, 'en', SYSTEM_DESIGN_TRACK);
    const headerEn = csvEn.split('\n')[0];
    expect(headerEn).not.toMatch(/LeetCode/i);
    expect(headerEn).toContain('Type');
    expect(headerEn).toContain('Timebox (min)');
    expect(headerEn).toContain('Reference URL');
    expect(csvEn.split('\n').length).toBe(1 + SYSTEM_DESIGN_TRACK.items.length);

    const csvVi = exportToCSV(schedule, {}, 'vi', SYSTEM_DESIGN_TRACK);
    const headerVi = csvVi.split('\n')[0];
    expect(headerVi).not.toMatch(/LeetCode/i);
  });

  it('generates DevOps schedule 2027-06-28 -> 2027-10-10, supports skip shifting, and exports cleanly without LeetCode', () => {
    const settings = {
      startDate: DEVOPS_TRACK.defaultStartDate,
      theme: 'dark' as const,
      lang: 'en' as const,
      weekdayTime: '20:00',
      weekdayDurationMin: 60,
      weekendTime: '09:00',
      weekendDurationMin: 150,
      skippedDates: [] as string[],
    };
    const schedule = generateSchedule(
      settings.startDate,
      [],
      DEVOPS_TRACK.totalDays,
      'vi',
      DEVOPS_TRACK,
    );
    expect(schedule.days).toHaveLength(105);
    expect(schedule.startDate).toBe('2027-06-28');
    expect(schedule.endDate).toBe('2027-10-10');
    expect(schedule.days[0].weekdayName).toBe('T2');
    expect(schedule.days[104].weekdayName).toBe('CN');

    const shifted = generateSchedule(
      settings.startDate,
      ['2027-09-02'],
      DEVOPS_TRACK.totalDays,
      'en',
      DEVOPS_TRACK,
    );
    expect(shifted.days).toHaveLength(105);
    expect(shifted.days.some((d) => d.dateISO === '2027-09-02')).toBe(false);
    expect(shifted.endDate).toBe('2027-10-11');

    const scheduleEn = generateSchedule(
      settings.startDate,
      [],
      DEVOPS_TRACK.totalDays,
      'en',
      DEVOPS_TRACK,
    );
    const mdEn = exportToMarkdown(scheduleEn, {}, settings, DEVOPS_TRACK);
    expect(mdEn).toContain('# Cadence DevOps — 15-Week DevOps & SRE Roadmap');
    expect(mdEn).toContain('2027-06-28');
    expect(mdEn).toContain('2027-10-10');
    expect(mdEn).not.toMatch(/LeetCode/i);
    expect(mdEn).toContain('| Type |');
    expect(mdEn).toContain('| Timebox |');
    expect(mdEn).toContain('Sun (Lab + Postmortem)');

    const mdVi = exportToMarkdown(schedule, {}, { ...settings, lang: 'vi' }, DEVOPS_TRACK);
    expect(mdVi).toContain('# Cadence DevOps — Lộ trình 15 Tuần Thực chiến');
    expect(mdVi).not.toMatch(/LeetCode/i);
    expect(mdVi).toContain('CN (Lab + Postmortem)');

    const ics = exportToICS(scheduleEn, settings, DEVOPS_TRACK);
    expect(ics).toContain('PRODID:-//Cadence DevOps//15-Week DevOps & SRE Plan//EN');
    expect(ics).toContain('UID:cadence-devops-day-0-2027-06-28@cadence.local');
    expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(105);
    expect(ics).not.toMatch(/LeetCode/i);

    const csvEn = exportToCSV(scheduleEn, {}, 'en', DEVOPS_TRACK);
    const headerEn = csvEn.split('\n')[0];
    expect(headerEn).not.toMatch(/LeetCode/i);
    expect(headerEn).toContain('Lab Item');
    expect(headerEn).toContain('Type');
    expect(headerEn).toContain('Timebox (min)');
    expect(headerEn).toContain('Reference URL');
    expect(csvEn.split('\n').length).toBe(1 + DEVOPS_TRACK.items.length);

    const csvVi = exportToCSV(schedule, {}, 'vi', DEVOPS_TRACK);
    expect(csvVi.split('\n')[0]).not.toMatch(/LeetCode/i);
  });

  it('includes track in exportToJSON and validates track mismatch in parseImportedJSON', () => {
    const dsaState = createDefaultState(DSA_TRACK);
    const dsaJson = exportToJSON(dsaState, 'dsa');
    expect(JSON.parse(dsaJson).track).toBe('dsa');

    const sdState = createDefaultState(SYSTEM_DESIGN_TRACK);
    const sdJson = exportToJSON(sdState, 'sysdesign');
    expect(JSON.parse(sdJson).track).toBe('sysdesign');

    const doState = createDefaultState(DEVOPS_TRACK);
    const doJson = exportToJSON(doState, 'devops');
    expect(JSON.parse(doJson).track).toBe('devops');

    // Valid round-trips
    const dsaParsed = parseImportedJSON(dsaJson, 'dsa');
    expect(dsaParsed.ok).toBe(true);
    if (dsaParsed.ok) expect(dsaParsed.state.track).toBe('dsa');

    const sdParsed = parseImportedJSON(sdJson, 'sysdesign');
    expect(sdParsed.ok).toBe(true);
    if (sdParsed.ok) expect(sdParsed.state.track).toBe('sysdesign');

    const doParsed = parseImportedJSON(doJson, 'devops');
    expect(doParsed.ok).toBe(true);
    if (doParsed.ok) expect(doParsed.state.track).toBe('devops');

    // Mismatches rejected across all 3 tracks
    const dsaIntoSd = parseImportedJSON(dsaJson, 'sysdesign', 'vi');
    expect(dsaIntoSd.ok).toBe(false);
    if (!dsaIntoSd.ok) expect(dsaIntoSd.error).toMatch(/dsa/i);

    const sdIntoDsa = parseImportedJSON(sdJson, 'dsa', 'en');
    expect(sdIntoDsa.ok).toBe(false);
    if (!sdIntoDsa.ok) expect(sdIntoDsa.error).toMatch(/sysdesign/i);

    const doIntoDsa = parseImportedJSON(doJson, 'dsa', 'en');
    expect(doIntoDsa.ok).toBe(false);
    if (!doIntoDsa.ok) expect(doIntoDsa.error).toMatch(/devops/i);

    const doIntoSd = parseImportedJSON(doJson, 'sysdesign', 'vi');
    expect(doIntoSd.ok).toBe(false);
    if (!doIntoSd.ok) expect(doIntoSd.error).toMatch(/devops/i);

    const dsaIntoDo = parseImportedJSON(dsaJson, 'devops', 'en');
    expect(dsaIntoDo.ok).toBe(false);
    if (!dsaIntoDo.ok) expect(dsaIntoDo.error).toMatch(/dsa/i);

    const sdIntoDo = parseImportedJSON(sdJson, 'devops', 'en');
    expect(sdIntoDo.ok).toBe(false);
    if (!sdIntoDo.ok) expect(sdIntoDo.error).toMatch(/sysdesign/i);

    // Legacy backup without `track` accepted for DSA, rejected for SD & DevOps
    const legacyRaw = JSON.stringify({ ...dsaState });
    expect(parseImportedJSON(legacyRaw, 'dsa').ok).toBe(true);
    expect(parseImportedJSON(legacyRaw, 'sysdesign').ok).toBe(false);
    expect(parseImportedJSON(legacyRaw, 'devops').ok).toBe(false);
  });

  it('computes dashboard metrics using custom track phases', () => {
    const schedule = generateSchedule(
      SYSTEM_DESIGN_TRACK.defaultStartDate,
      [],
      SYSTEM_DESIGN_TRACK.totalDays,
      'vi',
      SYSTEM_DESIGN_TRACK,
    );
    const buckets = getReviewBuckets(SYSTEM_DESIGN_TRACK.items, {}, '2027-03-15');
    const metrics = computeDashboardMetrics({
      schedule,
      progress: {},
      reviewBuckets: buckets,
      completedTheoryWeeks: [1],
      completedCsWeeks: [],
      todayISO: '2027-03-15',
      phases: SYSTEM_DESIGN_TRACK.phases,
    });
    expect(metrics.byPhase).toHaveLength(5);
    expect(metrics.byPhase[0].title.en).toBe('Phase 1 · Foundations & Core Primitives');
    expect(metrics.overall.theoryDone).toBe(1);
    expect(metrics.overall.totalProblems).toBe(SYSTEM_DESIGN_TRACK.items.length);
  });

  it('supports custom multi-step reviewIntervals policy with fallback safety', () => {
    const policy = { yellow: [2, 5], red: [1, 3, 7, 14], reviewDayOfWeek: 0 };

    const y1 = applyRating(undefined, 'yellow', '2026-12-21', policy);
    expect(y1.nextReviewDate).toBe('2026-12-23');
    expect(y1.reviewStep).toBe(1);
    expect(y1.remainingIntervals).toEqual([2, 5]);

    const y2 = applyRating(y1, 'yellow', '2026-12-23', policy);
    expect(y2.nextReviewDate).toBe('2026-12-28');
    expect(y2.reviewStep).toBe(2);
    expect(y2.remainingIntervals).toEqual([5]);

    const y3 = applyRating(y2, 'yellow', '2026-12-28', policy);
    expect(y3.nextReviewDate).toBe('2027-01-02');
    expect(y3.reviewStep).toBe(2);
    expect(y3.remainingIntervals).toEqual([5]);

    const r1 = applyRating(undefined, 'red', '2026-12-21', policy);
    expect(r1.nextReviewDate).toBe('2026-12-22');
    expect(r1.reviewStep).toBe(1);
    expect(r1.remainingIntervals).toEqual([1, 3, 7, 14]);

    const r2 = applyRating(r1, 'red', '2026-12-22', policy);
    expect(r2.nextReviewDate).toBe('2026-12-25');
    expect(r2.reviewStep).toBe(2);
    expect(r2.remainingIntervals).toEqual([3, 7, 14]);

    const r3 = applyRating(r2, 'red', '2026-12-25', policy);
    expect(r3.nextReviewDate).toBe('2027-01-01');
    expect(r3.reviewStep).toBe(3);
    expect(r3.remainingIntervals).toEqual([7, 14]);

    const r4 = applyRating(r3, 'red', '2027-01-01', policy);
    expect(r4.nextReviewDate).toBe('2027-01-15');
    expect(r4.reviewStep).toBe(4);
    expect(r4.remainingIntervals).toEqual([14]);

    const r5 = applyRating(r4, 'red', '2027-01-15', policy);
    expect(r5.nextReviewDate).toBe('2027-01-29');
    expect(r5.reviewStep).toBe(4);
    expect(r5.remainingIntervals).toEqual([14]);

    // Progressing red -> yellow honors queued follow-up tail interval
    const rToY = applyRating(r1, 'yellow', '2026-12-22', policy);
    expect(rToY.rating).toBe('yellow');
    expect(rToY.nextReviewDate).toBe('2026-12-25');
    expect(rToY.reviewStep).toBe(2);
    expect(rToY.remainingIntervals).toEqual([3, 7, 14]);

    // Empty arrays safely fall back to defaults [3] and [3, 7]
    const emptyFallback = applyRating(undefined, 'red', '2026-12-21', { yellow: [], red: [] });
    expect(emptyFallback.nextReviewDate).toBe('2026-12-24');
    expect(emptyFallback.remainingIntervals).toEqual([3, 7]);
  });

  it('buckets saturdayQueue against a custom reviewDayOfWeek', () => {
    const [p1, p2] = DSA_TRACK.items;
    const today = '2026-12-21'; // Monday (dow = 1)
    const progress = {
      [p1.id]: { ...applyRating(undefined, 'yellow', today), nextReviewDate: addDays(today, 2) }, // Wed (dow = 3)
      [p2.id]: { ...applyRating(undefined, 'yellow', today), nextReviewDate: addDays(today, 3) }, // Thu (dow = 4)
    };

    const wedBuckets = getReviewBuckets([p1, p2], progress, today, 3);
    expect(wedBuckets.saturdayQueue.map((item) => item.problem.id)).toEqual([p1.id]);

    const sunBuckets = getReviewBuckets([p1, p2], progress, today, 0);
    expect(sunBuckets.saturdayQueue.map((item) => item.problem.id)).toEqual([p1.id, p2.id]);
  });

  it('computes dynamic dashboard metrics and default session for non-12-week tracks', () => {
    const customPhases = [
      {
        id: 1,
        weeks: [1, 2],
        title: { vi: 'Giai đoạn 1', en: 'Phase 1' },
        subtitle: { vi: 'Nền tảng', en: 'Foundations' },
      },
      {
        id: 2,
        weeks: [3],
        title: { vi: 'Giai đoạn 2', en: 'Phase 2' },
        subtitle: { vi: 'Tổng hợp', en: 'Capstone' },
      },
    ];
    const items = [
      { ...DSA_TRACK.items[0], week: 1, dayIndex: 0 },
      { ...DSA_TRACK.items[1], week: 2, dayIndex: 5 },
      { ...DSA_TRACK.items[2], week: 3, dayIndex: 10 },
    ];
    const customTrack = buildTrackRuntime({
      ...DSA_TRACK,
      totalDays: 15,
      totalWeeks: 3,
      items,
      weeks: DSA_TRACK.weeks.slice(0, 3),
      phases: customPhases,
      daySlots: undefined,
      schedule: {
        defaultStartDate: '2027-01-04',
        daysPerWeek: 5,
        reviewDayOffsets: [3],
        capsuleDayOffsets: [4],
        defaultSession: {
          weekdayTime: '19:30',
          weekdayDurationMin: 45,
          weekendTime: '10:00',
          weekendDurationMin: 90,
        },
        timerPresets: { practice: 25, mock: 40 },
        reviewIntervals: { yellow: [2, 5], red: [1, 3, 7], reviewDayOfWeek: 4 },
      },
    });

    const defaults = createDefaultState(customTrack);
    expect(defaults.settings.weekdayTime).toBe('19:30');
    expect(defaults.settings.weekdayDurationMin).toBe(45);
    expect(defaults.settings.weekendTime).toBe('10:00');
    expect(defaults.settings.weekendDurationMin).toBe(90);

    const schedule = generateSchedule(customTrack.defaultStartDate, [], undefined, 'en', customTrack);
    const buckets = getReviewBuckets(customTrack.items, {}, customTrack.defaultStartDate, 4);
    const metrics = computeDashboardMetrics({
      schedule,
      progress: {},
      reviewBuckets: buckets,
      completedTheoryWeeks: [1, 4, 12],
      completedCsWeeks: [3, 9],
      todayISO: customTrack.defaultStartDate,
      phases: customPhases,
    });

    expect(metrics.overall.theoryTotal).toBe(3);
    expect(metrics.overall.csTotal).toBe(3);
    expect(metrics.overall.theoryDone).toBe(1);
    expect(metrics.overall.csDone).toBe(1);
    expect(metrics.overall.totalCourseDays).toBe(15);
    expect(metrics.weeklyCumulative.map((pt) => pt.week)).toEqual([1, 2, 3]);
    expect(metrics.byPhase).toHaveLength(2);
    expect(metrics.byPhase[0].weeks[1].firstDayIndex).toBe(5);
    expect(metrics.byPhase[1].weeks[0].firstDayIndex).toBe(10);
  });
});
