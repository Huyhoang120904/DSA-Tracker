import { describe, expect, it } from 'vitest';
import { isDsaProblem } from '@/lib/studyItem';
import { DSA_TRACK } from '@/tracks/dsa';

const ALL_PROBLEMS = DSA_TRACK.items;
const ALL_WEEKS = DSA_TRACK.weeks;
const TOTAL_COURSE_DAYS = DSA_TRACK.totalDays;
const TECH_RESOURCES = DSA_TRACK.resources;
const PYTHON_TOOLKIT_ITEMS = DSA_TRACK.toolkitItems;
const {
  items: ALL_PROBLEMS_VI,
  weeks: WEEKS_VI,
  resources: RESOURCES_VI,
  toolkit: TOOLKIT_VI,
} = DSA_TRACK.translations;

describe('curriculum integrity', () => {
  it('contains 15 complete weeks with unique Core CS capsules', () => {
    expect(ALL_WEEKS).toHaveLength(15);
    const weekNums = ALL_WEEKS.map((w) => w.week);
    expect(weekNums).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    for (const w of ALL_WEEKS) {
      expect(w.coreCs.title.length).toBeGreaterThan(3);
      expect(w.coreCs.keyPoints.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('contains 120 unique problems with valid LeetCode URLs, hints, templates, and edge cases', () => {
    expect(ALL_PROBLEMS.length).toBe(120);
    const ids = new Set<string>();
    const nums = new Set<number>();

    for (const p of ALL_PROBLEMS) {
      if (!isDsaProblem(p)) throw new Error(`Unexpected non-DSA item in DSA track: ${p.id}`);
      expect(ids.has(p.id)).toBe(false);
      ids.add(p.id);
      expect(nums.has(p.leetcodeNum)).toBe(false);
      nums.add(p.leetcodeNum);
      expect(p.leetcodeUrl).toMatch(/^https:\/\/leetcode\.com\/problems\/.+\/$/);
      expect(p.hint.trim().length).toBeGreaterThan(10);
      expect(p.pythonTemplate.trim().length).toBeGreaterThan(20);
      expect(p.edgeCases.length).toBeGreaterThanOrEqual(3);
      expect(p.dayIndex).toBeGreaterThanOrEqual(0);
      expect(p.dayIndex).toBeLessThan(TOTAL_COURSE_DAYS);
    }
  });

  it('populates every single week with at least 7 problems', () => {
    for (let w = 1; w <= 15; w++) {
      const count = ALL_PROBLEMS.filter((p) => p.week === w).length;
      expect(count).toBeGreaterThanOrEqual(7);
    }
  });

  it('contains 10 deep bilingual DSA Foundation modules with canonical deepReadings and valid resource refs', () => {
    expect(DSA_TRACK.foundations).toHaveLength(10);
    const totalMinutes = DSA_TRACK.foundations.reduce((s, t) => s + t.readMinutes, 0);
    const totalReadings = DSA_TRACK.foundations.reduce((s, t) => s + t.deepReadings.length, 0);
    expect(totalMinutes).toBeGreaterThanOrEqual(240);
    expect(totalReadings).toBeGreaterThanOrEqual(40);
    const resourceIdSet = new Set(TECH_RESOURCES.map((r) => r.id));
    for (const topic of DSA_TRACK.foundations) {
      expect(topic.shortTitle?.vi.trim().length).toBeGreaterThan(0);
      expect(topic.shortTitle?.en.trim().length).toBeGreaterThan(0);
      expect(topic.readMinutes).toBeGreaterThanOrEqual(20);
      expect(topic.concepts.length).toBeGreaterThanOrEqual(4);
      expect(topic.quickCheck.length).toBeGreaterThanOrEqual(3);
      expect(topic.deepReadings.length).toBeGreaterThanOrEqual(3);
      for (const dr of topic.deepReadings) {
        expect(dr.url).toMatch(/^https:\/\//);
        expect(dr.whyRead.vi.trim().length).toBeGreaterThan(0);
        expect(dr.whyRead.en.trim().length).toBeGreaterThan(0);
      }
      for (const rid of topic.resourceIds ?? []) {
        expect(resourceIdSet.has(rid), `Unknown foundation resourceId ${rid}`).toBe(true);
      }
    }
  });

  it('includes 35+ unique curated technical docs & blogs with valid HTTPS URLs', () => {
    expect(TECH_RESOURCES.length).toBeGreaterThanOrEqual(35);
    const ids = new Set<string>();
    for (const r of TECH_RESOURCES) {
      expect(ids.has(r.id)).toBe(false);
      ids.add(r.id);
      expect(r.url).toMatch(/^https:\/\//);
    }
  });

  it('has 100% Vietnamese translation coverage across all problems, weeks, toolkit, and docs', () => {
    for (const p of ALL_PROBLEMS) {
      const tr = ALL_PROBLEMS_VI[p.id];
      expect(tr, `Missing VI translation for ${p.id}`).toBeDefined();
      expect(tr.hint.trim().length).toBeGreaterThan(10);
      expect(tr.edgeCases.length).toBeGreaterThanOrEqual(3);
    }
    for (const w of ALL_WEEKS) {
      const tr = WEEKS_VI[w.week];
      expect(tr, `Missing VI week ${w.week}`).toBeDefined();
      expect(tr.coreCsKeyPoints.length).toBeGreaterThanOrEqual(3);
    }
    for (const item of PYTHON_TOOLKIT_ITEMS) {
      expect(TOOLKIT_VI[item.id], `Missing VI toolkit ${item.id}`).toBeDefined();
    }
    for (const r of TECH_RESOURCES) {
      expect(RESOURCES_VI[r.id], `Missing VI resource ${r.id}`).toBeDefined();
    }
  });
});
