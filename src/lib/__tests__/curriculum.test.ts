import { describe, expect, it } from 'vitest';
import { ALL_PROBLEMS, ALL_WEEKS, TOTAL_COURSE_DAYS } from '@/data/curriculum';
import { TECH_RESOURCES } from '@/data/resources';
import { PYTHON_TOOLKIT_ITEMS } from '@/data/pythonToolkit';
import { ALL_PROBLEMS_VI } from '@/lib/localize';
import { RESOURCES_VI, TOOLKIT_VI, WEEKS_VI } from '@/data/translationsWeeks.vi';

describe('curriculum integrity', () => {
  it('contains 12 complete weeks with unique Core CS capsules', () => {
    expect(ALL_WEEKS).toHaveLength(12);
    const weekNums = ALL_WEEKS.map((w) => w.week);
    expect(weekNums).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const w of ALL_WEEKS) {
      expect(w.coreCs.title.length).toBeGreaterThan(3);
      expect(w.coreCs.keyPoints.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('contains 96 unique problems with valid LeetCode URLs, hints, templates, and edge cases', () => {
    expect(ALL_PROBLEMS.length).toBe(96);
    const ids = new Set<string>();
    const nums = new Set<number>();

    for (const p of ALL_PROBLEMS) {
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
    for (let w = 1; w <= 12; w++) {
      const count = ALL_PROBLEMS.filter((p) => p.week === w).length;
      expect(count).toBeGreaterThanOrEqual(7);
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
