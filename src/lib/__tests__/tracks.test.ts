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
import { getReviewBuckets } from '@/lib/spacedRepetition';
import { isDesignProblem } from '@/lib/studyItem';
import { DSA_TRACK } from '@/tracks/dsa';
import { TRACK_IDS, loadTrack } from '@/tracks/registry';
import { SYSTEM_DESIGN_TRACK } from '@/tracks/systemDesign';

describe('multi-track engine & runtime', () => {
  it('exposes distinct storage keys, defaults, and async track loading', async () => {
    expect(TRACK_IDS).toEqual(['dsa', 'sysdesign']);
    expect(DSA_TRACK.storageKey).toBe('cadence_dsa_v1');
    expect(SYSTEM_DESIGN_TRACK.storageKey).toBe('cadence_sysdesign_v1');
    expect(DSA_TRACK.storageKey).not.toBe(SYSTEM_DESIGN_TRACK.storageKey);

    expect(DSA_TRACK.defaultStartDate).toBe('2026-12-21');
    expect(SYSTEM_DESIGN_TRACK.defaultStartDate).toBe('2027-03-15');
    expect(DSA_TRACK.timerPresets).toEqual({ practice: 20, mock: 35 });
    expect(SYSTEM_DESIGN_TRACK.timerPresets).toEqual({ practice: 30, mock: 45 });

    expect(await loadTrack('dsa')).toBe(DSA_TRACK);
    expect(await loadTrack('sysdesign')).toBe(SYSTEM_DESIGN_TRACK);
  });

  it('provides accurate lookups and localization through buildTrackRuntime', () => {
    expect(DSA_TRACK.getWeekMeta(1).week).toBe(1);
    expect(DSA_TRACK.getItemsForDay(0).length).toBeGreaterThanOrEqual(1);
    expect(DSA_TRACK.getItemsForWeek(1).length).toBeGreaterThanOrEqual(1);

    const firstDsa = DSA_TRACK.items[0];
    expect(DSA_TRACK.getItemById(firstDsa.id)?.id).toBe(firstDsa.id);
    expect(isDesignProblem(firstDsa)).toBe(false);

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

  it('generates SD schedule 2027-03-15 -> 2027-06-06 and supports skip shifting', () => {
    const sdSchedule = generateSchedule(
      SYSTEM_DESIGN_TRACK.defaultStartDate,
      [],
      SYSTEM_DESIGN_TRACK.totalDays,
      'vi',
      SYSTEM_DESIGN_TRACK,
    );
    expect(sdSchedule.days).toHaveLength(84);
    expect(sdSchedule.startDate).toBe('2027-03-15');
    expect(sdSchedule.endDate).toBe('2027-06-06');
    expect(sdSchedule.days[0].weekdayName).toBe('T2');
    expect(sdSchedule.days[83].weekdayName).toBe('CN');

    const preset = HOLIDAY_PRESETS.find((h) => h.id === 'reunification-2027')!;
    const shifted = generateSchedule(
      SYSTEM_DESIGN_TRACK.defaultStartDate,
      preset.dates,
      SYSTEM_DESIGN_TRACK.totalDays,
      'en',
      SYSTEM_DESIGN_TRACK,
    );
    expect(shifted.days).toHaveLength(84);
    const dates = new Set(shifted.days.map((d) => d.dateISO));
    expect(dates.size).toBe(84);
    expect(dates.has('2027-04-30')).toBe(false);
    expect(dates.has('2027-05-01')).toBe(false);
    expect(shifted.endDate).toBe('2027-06-08');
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
    expect(md).toContain('2027-06-06');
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
    expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(84);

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

  it('includes track in exportToJSON and validates track mismatch in parseImportedJSON', () => {
    const dsaState = createDefaultState(DSA_TRACK);
    const dsaJson = exportToJSON(dsaState, 'dsa');
    expect(JSON.parse(dsaJson).track).toBe('dsa');

    const sdState = createDefaultState(SYSTEM_DESIGN_TRACK);
    const sdJson = exportToJSON(sdState, 'sysdesign');
    expect(JSON.parse(sdJson).track).toBe('sysdesign');

    // Valid round-trips
    const dsaParsed = parseImportedJSON(dsaJson, 'dsa');
    expect(dsaParsed.ok).toBe(true);
    if (dsaParsed.ok) expect(dsaParsed.state.track).toBe('dsa');

    const sdParsed = parseImportedJSON(sdJson, 'sysdesign');
    expect(sdParsed.ok).toBe(true);
    if (sdParsed.ok) expect(sdParsed.state.track).toBe('sysdesign');

    // Mismatches rejected with clear error
    const dsaIntoSd = parseImportedJSON(dsaJson, 'sysdesign', 'vi');
    expect(dsaIntoSd.ok).toBe(false);
    if (!dsaIntoSd.ok) expect(dsaIntoSd.error).toMatch(/dsa/i);

    const sdIntoDsa = parseImportedJSON(sdJson, 'dsa', 'en');
    expect(sdIntoDsa.ok).toBe(false);
    if (!sdIntoDsa.ok) expect(sdIntoDsa.error).toMatch(/sysdesign/i);

    // Legacy backup without `track` accepted for DSA, rejected for SD
    const legacyRaw = JSON.stringify({ ...dsaState });
    expect(parseImportedJSON(legacyRaw, 'dsa').ok).toBe(true);
    expect(parseImportedJSON(legacyRaw, 'sysdesign').ok).toBe(false);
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
    expect(metrics.byPhase).toHaveLength(4);
    expect(metrics.byPhase[0].title.en).toBe('Phase 1 · Foundations');
    expect(metrics.overall.theoryDone).toBe(1);
    expect(metrics.overall.totalProblems).toBe(SYSTEM_DESIGN_TRACK.items.length);
  });
});
