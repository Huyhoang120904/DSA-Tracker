import { describe, expect, it } from 'vitest';
import { compileTrack } from '@/content/compile';
import {
  CONTENT_SCHEMA_VERSION,
  defineTrack,
  defineWeek,
  type DsaLesson,
  type UnifiedLesson,
  type UnifiedTrackContent,
} from '@/content/schema';
import { validateTrackContent } from '@/content/validate';
import { DSA_CONTENT } from '@/content/tracks/dsa';
import { SYSTEM_DESIGN_CONTENT } from '@/content/tracks/sysdesign';
import { DEVOPS_CONTENT } from '@/content/tracks/devops';
import { createDefaultState } from '@/hooks/useCourseStore';
import { computeDashboardMetrics } from '@/lib/dashboardMetrics';
import { exportToCSV, exportToICS, exportToMarkdown } from '@/lib/exporters';
import { generateSchedule } from '@/lib/scheduler';
import { applyRating, getReviewBuckets } from '@/lib/spacedRepetition';

function cloneContent<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function makeSyntheticTrack(): UnifiedTrackContent<DsaLesson> {
  const resources = [1, 2, 3, 4].map((n) => ({
    id: `syn-res-${n}`,
    title: `Synthetic Resource ${n}`,
    url: `https://example.com/resource-${n}`,
    source: 'Example',
    category: 'Official Docs' as const,
    topics: ['Foundations'],
    summary: { vi: `Tài liệu mẫu ${n}`, en: `Synthetic resource summary ${n}` },
    readTime: '5 min',
  }));

  const toolkit = [
    {
      id: 'syn-tool-1',
      name: 'dict',
      module: 'builtins',
      summary: { vi: 'Bảng băm mẫu', en: 'Synthetic hash map tool' },
      operations: [
        {
          op: 'd[k]',
          complexity: 'O(1)',
          note: { vi: 'Tra cứu', en: 'Lookup key' },
        },
      ],
      snippet: 'd = {}\nd["a"] = 1\nprint(d["a"])',
      docUrl: 'https://docs.python.org/3/library/stdtypes.html#mapping-types-dict',
    },
  ];

  const quickRef = [
    {
      constraint: 'n <= 10^5',
      maxComplexity: 'O(n log n)',
      typicalPattern: { vi: 'Sort / Hash Map', en: 'Sort / Hash Map' },
    },
  ];

  const phases = [1, 2, 3, 4, 5].map((id) => ({
    id,
    title: { vi: `Giai đoạn ${id}`, en: `Phase ${id}` },
    subtitle: { vi: `Mô tả giai đoạn ${id}`, en: `Phase ${id} description` },
  }));

  const weeks = Array.from({ length: 14 }, (_, idx) => {
    const week = idx + 1;
    const phase = Math.min(5, Math.floor(idx / 3) + 1);
    const col = idx % 3;
    const row = phase - 1;
    const durationDays = week === 14 ? 10 : undefined;

    const lesson: DsaLesson = {
      kind: 'dsa',
      id: `syn-w${week}-p1`,
      day: week === 14 ? 9 : 0,
      title: `Synthetic Problem ${week}`,
      difficulty: week <= 5 ? 'Easy' : week <= 10 ? 'Medium' : 'Hard',
      pattern: 'Hash Map',
      leetcodeNum: 1000 + week,
      leetcodeUrl: `https://leetcode.com/problems/synthetic-problem-${week}/`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['dict'],
      hint: {
        vi: `Gợi ý cho bài toán tuần ${week} dùng bảng băm.`,
        en: `Use a hash map to solve synthetic week ${week} in linear time.`,
      },
      pythonTemplate: `def solve_w${week}(nums: list[int]) -> int:\n    seen = set()\n    return len(seen)`,
      edgeCases: [
        { vi: 'Mảng rỗng', en: 'Empty array' },
        { vi: 'Một phần tử', en: 'Single element' },
        { vi: 'Phần tử trùng lặp', en: 'Duplicate elements' },
      ],
    };

    return defineWeek<DsaLesson>({
      week,
      phase,
      title: { vi: `Tuần ${week}`, en: `Week ${week}` },
      subtitle: { vi: `Phụ đề tuần ${week}`, en: `Week ${week} subtitle` },
      shortLabel: { vi: `T${week}`, en: `W${week}` },
      topicKey: `Topic ${week}`,
      focusPatterns: ['Hash Map'],
      prerequisites: week === 1 ? [] : [week - 1],
      mindmap: { cx: 120 + col * 240, y: 38 + row * 126 },
      ...(durationDays !== undefined ? { durationDays } : {}),
      resourceIds: resources.map((r) => r.id),
      capsule: {
        title: { vi: `Chủ đề bổ trợ ${week}`, en: `Capsule ${week}` },
        category: 'System Design',
        durationMinutes: 25,
        keyPoints: [
          { vi: 'Điểm 1', en: 'Key point 1' },
          { vi: 'Điểm 2', en: 'Key point 2' },
          { vi: 'Điểm 3', en: 'Key point 3' },
        ],
        interviewPrompt: { vi: 'Câu hỏi phỏng vấn mẫu?', en: 'Sample interview prompt?' },
        resourceIds: ['syn-res-1'],
      },
      theory: {
        readMinutes: 10,
        mentalModel: { vi: 'Mô hình tư duy mẫu cho tuần học.', en: 'Synthetic mental model for this week.' },
        analogy: { vi: 'Ví dụ trực quan mẫu.', en: 'Synthetic analogy for intuition.' },
        diagramCaption: { vi: 'Chú thích sơ đồ mẫu.', en: 'Synthetic diagram caption.' },
        whenToUse: [1, 2, 3].map((k) => ({
          signal: { vi: `Dấu hiệu ${k}`, en: `Signal ${k}` },
          pattern: 'Hash Map',
          complexity: 'O(n)',
          why: { vi: `Lý do ${k}`, en: `Reason ${k}` },
        })),
        coreTemplate: {
          title: { vi: 'Mẫu code cốt lõi', en: 'Core Template' },
          code: 'def template(xs: list[int]) -> dict[int, int]:\n    return {x: i for i, x in enumerate(xs)}',
        },
        dryRun: {
          input: '[1, 2, 3]',
          steps: [
            { vi: 'Bước 1', en: 'Step 1' },
            { vi: 'Bước 2', en: 'Step 2' },
          ],
          output: '{1: 0, 2: 1, 3: 2}',
        },
        pitfalls: [
          { vi: 'Lỗi 1', en: 'Pitfall 1' },
          { vi: 'Lỗi 2', en: 'Pitfall 2' },
          { vi: 'Lỗi 3', en: 'Pitfall 3' },
        ],
        deepDiveSections: [1, 2, 3].map((s) => ({
          id: `sec-${s}`,
          title: { vi: `Chuyên sâu ${s}`, en: `Deep Dive ${s}` },
          explanation: { vi: `Giải thích ${s}`, en: `Explanation ${s}` },
          bullets: [
            { vi: 'Ý A', en: 'Bullet A' },
            { vi: 'Ý B', en: 'Bullet B' },
          ],
          keyInsight: { vi: `Insight ${s}`, en: `Insight ${s}` },
        })),
        blogQuotes: [1, 2].map((q) => ({
          id: `quote-${q}`,
          quote: { vi: `Trích dẫn ${q}`, en: `Quote ${q}` },
          takeaway: { vi: `Bài học ${q}`, en: `Takeaway ${q}` },
          sourceName: 'Example Blog',
          articleTitle: `Article ${q}`,
          url: `https://example.com/blog-${q}`,
          resourceId: 'syn-res-1',
        })),
        miniQuiz: [1, 2].map((q) => ({
          id: `quiz-${q}`,
          question: { vi: `Câu hỏi ${q}?`, en: `Question ${q}?` },
          answer: { vi: `Đáp án ${q}`, en: `Answer ${q}` },
        })),
      },
      lessons: [lesson],
    });
  });

  return defineTrack<DsaLesson>({
    schemaVersion: CONTENT_SCHEMA_VERSION,
    id: 'dsa',
    storageKey: 'cadence_synthetic_14w_v1',
    label: { vi: 'Synthetic 14W', en: 'Synthetic 14W' },
    brand: { vi: 'Cadence Synthetic', en: 'Cadence Synthetic' },
    documentTitle: { vi: 'Synthetic 14W', en: 'Synthetic 14W' },
    capsuleLabel: { vi: 'Capsule', en: 'Capsule' },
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
      reviewIntervals: {
        yellow: [2, 5],
        red: [1, 3, 7, 14],
        reviewDayOfWeek: 0,
      },
    },
    defaultBookmarks: ['syn-res-1'],
    mindmapLayout: {
      viewBox: { width: 1000, height: 700 },
      nodeSize: { width: 160, height: 60 },
    },
    phases,
    radarDomains: [
      { id: 'early', label: { vi: 'Sớm', en: 'Early' }, weeks: [1, 2, 3, 4, 5] },
      { id: 'mid', label: { vi: 'Giữa', en: 'Mid' }, weeks: [6, 7, 8, 9, 10] },
      { id: 'late', label: { vi: 'Cuối', en: 'Late' }, weeks: [11, 12, 13, 14] },
    ],
    resources,
    toolkit,
    quickRef,
    weeks,
  });
}

describe('unified content schema v2', () => {
  it('validates DSA_CONTENT, SYSTEM_DESIGN_CONTENT, and DEVOPS_CONTENT with zero errors', () => {
    const dsaErrors = validateTrackContent(DSA_CONTENT).filter((i) => i.severity === 'error');
    const sdErrors = validateTrackContent(SYSTEM_DESIGN_CONTENT).filter((i) => i.severity === 'error');
    const doErrors = validateTrackContent(DEVOPS_CONTENT).filter((i) => i.severity === 'error');
    expect(dsaErrors).toEqual([]);
    expect(sdErrors).toEqual([]);
    expect(doErrors).toEqual([]);
  });

  it('compiles identically after pure JSON round-trip for all three tracks', () => {
    const tracks: UnifiedTrackContent<UnifiedLesson>[] = [
      DSA_CONTENT,
      SYSTEM_DESIGN_CONTENT,
      DEVOPS_CONTENT,
    ];
    for (const content of tracks) {
      const direct = compileTrack(content);
      const roundTripped = compileTrack(cloneContent(content));

      expect(roundTripped.items).toEqual(direct.items);
      expect(roundTripped.weeks).toEqual(direct.weeks);
      expect(roundTripped.theoryModules).toEqual(direct.theoryModules);
      expect(roundTripped.phases).toEqual(direct.phases);
      expect(roundTripped.mindmap).toEqual(direct.mindmap);
      expect(roundTripped.resources).toEqual(direct.resources);
      expect(roundTripped.toolkitItems).toEqual(direct.toolkitItems);
      expect(roundTripped.quickTable).toEqual(direct.quickTable);
      expect(roundTripped.daySlots).toEqual(direct.daySlots);
      expect(roundTripped.foundations).toEqual(direct.foundations);
    }
  });

  it('catches negative validation failures cleanly', () => {
    // 1. Duplicate lesson IDs
    const dupLesson = cloneContent(DSA_CONTENT);
    dupLesson.weeks[1].lessons[0].id = dupLesson.weeks[0].lessons[0].id;
    expect(
      validateTrackContent(dupLesson).some((i) => i.severity === 'error' && /duplicate lesson id/i.test(i.message)),
    ).toBe(true);

    // 2. Out-of-range day offset
    const badDay = cloneContent(DSA_CONTENT);
    badDay.weeks[0].lessons[0].day = 7;
    expect(
      validateTrackContent(badDay).some((i) => i.severity === 'error' && i.path.endsWith('.day')),
    ).toBe(true);

    // 3. DAG cycle
    const cycle = cloneContent(DSA_CONTENT);
    cycle.weeks[1].prerequisites = [3];
    cycle.weeks[2].prerequisites = [2];
    expect(
      validateTrackContent(cycle).some((i) => i.severity === 'error' && /cycle/i.test(i.message)),
    ).toBe(true);

    // 4. Unreachable week from Week 1
    const unreachable = cloneContent(DSA_CONTENT);
    unreachable.weeks[11].prerequisites = [];
    expect(
      validateTrackContent(unreachable).some(
        (i) => i.severity === 'error' && /not reachable/i.test(i.message),
      ),
    ).toBe(true);

    // 5. Mindmap bounding-box overlap & phase-band overlap
    const overlap = cloneContent(DSA_CONTENT);
    overlap.weeks[1].mindmap = { ...overlap.weeks[0].mindmap };
    expect(
      validateTrackContent(overlap).some((i) => i.severity === 'error' && /overlap/i.test(i.message)),
    ).toBe(true);

    const bandOverlap = cloneContent(SYSTEM_DESIGN_CONTENT);
    bandOverlap.weeks[5].mindmap = { cx: 380, y: 314 }; // Phase 2 node pulled into Phase 1 band
    expect(
      validateTrackContent(bandOverlap).some(
        (i) => i.severity === 'error' && /phase bands .* overlap/i.test(i.message),
      ),
    ).toBe(true);

    // 6. Missing VI or EN text
    const missingVi = cloneContent(DSA_CONTENT);
    missingVi.weeks[0].title.vi = '   ';
    expect(
      validateTrackContent(missingVi).some((i) => i.severity === 'error' && i.path === 'weeks[0].title.vi'),
    ).toBe(true);

    const missingEn = cloneContent(DSA_CONTENT);
    missingEn.weeks[0].lessons[0].hint.en = '';
    expect(
      validateTrackContent(missingEn).some(
        (i) => i.severity === 'error' && i.path === 'weeks[0].lessons[0].hint.en',
      ),
    ).toBe(true);

    // 7. Unknown resourceId
    const badRes = cloneContent(DSA_CONTENT);
    badRes.weeks[0].resourceIds.push('does-not-exist');
    expect(
      validateTrackContent(badRes).some(
        (i) => i.severity === 'error' && /unknown resourceid/i.test(i.message),
      ),
    ).toBe(true);

    // 8. Unknown buildingBlock (SD)
    const badBlock = cloneContent(SYSTEM_DESIGN_CONTENT);
    badBlock.weeks[0].lessons[0].buildingBlocks.push('bb-nonexistent');
    expect(
      validateTrackContent(badBlock).some(
        (i) => i.severity === 'error' && /buildingblock/i.test(i.message),
      ),
    ).toBe(true);

    // 9. Invalid reviewIntervals (empty / zero / negative)
    const emptyYellow = cloneContent(DSA_CONTENT);
    emptyYellow.schedule.reviewIntervals.yellow = [];
    expect(
      validateTrackContent(emptyYellow).some(
        (i) => i.severity === 'error' && i.path === 'schedule.reviewIntervals.yellow',
      ),
    ).toBe(true);

    const zeroRed = cloneContent(DSA_CONTENT);
    zeroRed.schedule.reviewIntervals.red = [0, 7];
    expect(
      validateTrackContent(zeroRed).some(
        (i) => i.severity === 'error' && i.path === 'schedule.reviewIntervals.red[0]',
      ),
    ).toBe(true);

    const negRed = cloneContent(DSA_CONTENT);
    negRed.schedule.reviewIntervals.red = [-2, 5];
    expect(
      validateTrackContent(negRed).some(
        (i) => i.severity === 'error' && i.path === 'schedule.reviewIntervals.red[0]',
      ),
    ).toBe(true);

    // 10. Foundations positive sorting + negative validation checks (Round 3 strict rules)
    const sdSortedCheck = cloneContent(SYSTEM_DESIGN_CONTENT);
    sdSortedCheck.foundations = [...(sdSortedCheck.foundations ?? [])].reverse();
    expect(validateTrackContent(sdSortedCheck).filter((i) => i.severity === 'error')).toEqual([]);
    expect(compileTrack(sdSortedCheck).foundations.map((f) => f.order)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);

    const fMissingVi = cloneContent(SYSTEM_DESIGN_CONTENT);
    fMissingVi.foundations![0].title.vi = '   ';
    expect(
      validateTrackContent(fMissingVi).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].title.vi',
      ),
    ).toBe(true);

    const fMissingEn = cloneContent(SYSTEM_DESIGN_CONTENT);
    fMissingEn.foundations![0].summary.en = '';
    expect(
      validateTrackContent(fMissingEn).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].summary.en',
      ),
    ).toBe(true);

    const fBadRes = cloneContent(SYSTEM_DESIGN_CONTENT);
    fBadRes.foundations![0].resourceIds = ['sd-missing-resource'];
    expect(
      validateTrackContent(fBadRes).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].resourceIds[0]',
      ),
    ).toBe(true);

    const fDupId = cloneContent(SYSTEM_DESIGN_CONTENT);
    fDupId.foundations![1].id = fDupId.foundations![0].id;
    expect(
      validateTrackContent(fDupId).some(
        (i) => i.severity === 'error' && /duplicate foundation id/i.test(i.message),
      ),
    ).toBe(true);

    const fTooFewQc = cloneContent(SYSTEM_DESIGN_CONTENT);
    fTooFewQc.foundations![0].quickCheck = fTooFewQc.foundations![0].quickCheck.slice(0, 2);
    expect(
      validateTrackContent(fTooFewQc).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].quickCheck',
      ),
    ).toBe(true);

    // 11. Round 3 strict deepReadings & depth checks
    const fTooShortRead = cloneContent(SYSTEM_DESIGN_CONTENT);
    fTooShortRead.foundations![0].readMinutes = 12;
    expect(
      validateTrackContent(fTooShortRead).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].readMinutes',
      ),
    ).toBe(true);

    const fTooFewConcepts = cloneContent(SYSTEM_DESIGN_CONTENT);
    fTooFewConcepts.foundations![0].concepts = fTooFewConcepts.foundations![0].concepts.slice(0, 3);
    expect(
      validateTrackContent(fTooFewConcepts).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].concepts',
      ),
    ).toBe(true);

    const fTooFewReadings = cloneContent(SYSTEM_DESIGN_CONTENT);
    fTooFewReadings.foundations![0].deepReadings = fTooFewReadings.foundations![0].deepReadings.slice(0, 2);
    expect(
      validateTrackContent(fTooFewReadings).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].deepReadings',
      ),
    ).toBe(true);

    const fBadReadingUrl = cloneContent(SYSTEM_DESIGN_CONTENT);
    fBadReadingUrl.foundations![0].deepReadings[0].url = 'http://example.com/insecure';
    expect(
      validateTrackContent(fBadReadingUrl).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].deepReadings[0].url',
      ),
    ).toBe(true);

    const fBadReadingKind = cloneContent(SYSTEM_DESIGN_CONTENT);
    (fBadReadingKind.foundations![0].deepReadings[0] as unknown as { kind: string }).kind = 'podcast';
    expect(
      validateTrackContent(fBadReadingKind).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].deepReadings[0].kind',
      ),
    ).toBe(true);

    const fBadReadingLevel = cloneContent(SYSTEM_DESIGN_CONTENT);
    (fBadReadingLevel.foundations![0].deepReadings[0] as unknown as { level: string }).level = 'expert';
    expect(
      validateTrackContent(fBadReadingLevel).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].deepReadings[0].level',
      ),
    ).toBe(true);

    const fEmptyShortTitle = cloneContent(SYSTEM_DESIGN_CONTENT);
    fEmptyShortTitle.foundations![0].shortTitle = { vi: '   ', en: 'OK' };
    expect(
      validateTrackContent(fEmptyShortTitle).some(
        (i) => i.severity === 'error' && i.path === 'foundations[0].shortTitle.vi',
      ),
    ).toBe(true);

    // 12. LabLesson negative validation checks (DevOps)
    const badLabType = cloneContent(DEVOPS_CONTENT);
    (badLabType.weeks[0].lessons[0] as unknown as { exerciseType: string }).exerciseType = 'design';
    expect(
      validateTrackContent(badLabType).some(
        (i) => i.severity === 'error' && i.path === 'weeks[0].lessons[0].exerciseType',
      ),
    ).toBe(true);

    const badLabTimebox = cloneContent(DEVOPS_CONTENT);
    badLabTimebox.weeks[0].lessons[0].timeboxMinutes = 90;
    expect(
      validateTrackContent(badLabTimebox).some(
        (i) => i.severity === 'error' && i.path === 'weeks[0].lessons[0].timeboxMinutes',
      ),
    ).toBe(true);

    const badLabTool = cloneContent(DEVOPS_CONTENT);
    badLabTool.weeks[0].lessons[0].tools.push('do-tool-nonexistent');
    expect(
      validateTrackContent(badLabTool).some(
        (i) => i.severity === 'error' && /unknown toolkit tool id/i.test(i.message),
      ),
    ).toBe(true);

    const badLabSkeleton = cloneContent(DEVOPS_CONTENT);
    badLabSkeleton.weeks[0].lessons[0].configSkeleton.code = 'echo hi';
    expect(
      validateTrackContent(badLabSkeleton).some(
        (i) => i.severity === 'error' && i.path === 'weeks[0].lessons[0].configSkeleton.code',
      ),
    ).toBe(true);

    const badLabChecks = cloneContent(DEVOPS_CONTENT);
    badLabChecks.weeks[0].lessons[0].verificationChecks = badLabChecks.weeks[0].lessons[0].verificationChecks.slice(0, 1);
    expect(
      validateTrackContent(badLabChecks).some(
        (i) => i.severity === 'error' && i.path === 'weeks[0].lessons[0].verificationChecks',
      ),
    ).toBe(true);

    const badLabSteps = cloneContent(DEVOPS_CONTENT);
    badLabSteps.weeks[0].lessons[0].steps = badLabSteps.weeks[0].lessons[0].steps.slice(0, 2);
    expect(
      validateTrackContent(badLabSteps).some(
        (i) => i.severity === 'error' && i.path === 'weeks[0].lessons[0].steps',
      ),
    ).toBe(true);

    const badLabPrereqs = cloneContent(DEVOPS_CONTENT);
    badLabPrereqs.weeks[0].lessons[0].prerequisites = badLabPrereqs.weeks[0].lessons[0].prerequisites.slice(0, 1);
    expect(
      validateTrackContent(badLabPrereqs).some(
        (i) => i.severity === 'error' && i.path === 'weeks[0].lessons[0].prerequisites',
      ),
    ).toBe(true);

    const badLabTrouble = cloneContent(DEVOPS_CONTENT);
    badLabTrouble.weeks[0].lessons[0].troubleshooting = badLabTrouble.weeks[0].lessons[0].troubleshooting.slice(0, 1);
    expect(
      validateTrackContent(badLabTrouble).some(
        (i) => i.severity === 'error' && i.path === 'weeks[0].lessons[0].troubleshooting',
      ),
    ).toBe(true);
  });

  it('expands cleanly for a synthetic 14-week / 5-phase / 5-day track with custom durationDays and reviewIntervals', () => {
    const synthetic = makeSyntheticTrack();
    expect(validateTrackContent(synthetic)).toEqual([]);

    const track = compileTrack(synthetic);
    // 13 weeks * 5 days + week 14 * 10 days = 75 days
    expect(track.totalWeeks).toBe(14);
    expect(track.totalDays).toBe(75);
    expect(track.phases).toHaveLength(5);
    expect(track.phases.flatMap((p) => p.weeks)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
    ]);
    expect(track.getDaySlot(74)).toMatchObject({ week: 14, dayInWeek: 9 });

    const state = createDefaultState(track);
    expect(state.settings.weekdayTime).toBe('19:30');
    expect(state.settings.weekdayDurationMin).toBe(45);
    expect(state.settings.weekendTime).toBe('10:00');
    expect(state.settings.weekendDurationMin).toBe(90);

    const schedule = generateSchedule(
      state.settings.startDate,
      state.settings.skippedDates,
      undefined,
      'en',
      track,
    );
    expect(schedule.days).toHaveLength(75);
    expect(schedule.days[74].week).toBe(14);
    expect(schedule.days[74].problems.map((p) => p.id)).toEqual(['syn-w14-p1']);

    const policy = track.schedule.reviewIntervals;
    const red1 = applyRating(undefined, 'red', '2027-01-04', policy);
    expect(red1.nextReviewDate).toBe('2027-01-05'); // +1
    const red2 = applyRating(red1, 'red', '2027-01-05', policy);
    expect(red2.nextReviewDate).toBe('2027-01-08'); // +3
    const red3 = applyRating(red2, 'red', '2027-01-08', policy);
    expect(red3.nextReviewDate).toBe('2027-01-15'); // +7
    const red4 = applyRating(red3, 'red', '2027-01-15', policy);
    expect(red4.nextReviewDate).toBe('2027-01-29'); // +14

    const yellow1 = applyRating(undefined, 'yellow', '2027-01-04', policy);
    expect(yellow1.nextReviewDate).toBe('2027-01-06'); // +2
    const yellow2 = applyRating(yellow1, 'yellow', '2027-01-06', policy);
    expect(yellow2.nextReviewDate).toBe('2027-01-11'); // +5

    const progress = {
      'syn-w1-p1': red1,
      'syn-w2-p1': yellow1,
    };
    const buckets = getReviewBuckets(track.items, progress, '2027-01-04', policy.reviewDayOfWeek);
    expect(buckets.saturdayQueue.map((x) => x.problem.id)).toContain('syn-w1-p1');

    const metrics = computeDashboardMetrics({
      schedule,
      progress,
      reviewBuckets: buckets,
      completedTheoryWeeks: [1, 14, 99],
      completedCsWeeks: [14],
      todayISO: '2027-01-04',
      phases: track.phases,
      radarDomains: track.radarDomains,
    });
    expect(metrics.overall.theoryTotal).toBe(14);
    expect(metrics.overall.csTotal).toBe(14);
    expect(metrics.overall.theoryDone).toBe(2);
    expect(metrics.overall.totalCourseDays).toBe(75);
    expect(metrics.weeklyCumulative).toHaveLength(14);
    expect(metrics.byPhase).toHaveLength(5);

    const md = exportToMarkdown(schedule, progress, { ...state.settings, lang: 'en' }, track);
    expect(md).toContain('14-Week');
    expect(md).toContain('## Week 14:');

    const ics = exportToICS(schedule, state.settings, track);
    expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(75);

    const csv = exportToCSV(schedule, progress, 'en', track);
    expect(csv.split('\n')).toHaveLength(15); // header + 14 lessons
  });
});
