import { describe, expect, it } from 'vitest';
import { TECH_RESOURCES } from '@/data/resources';
import {
  SD_ALL_PROBLEMS,
  SD_ALL_PROBLEMS_VI,
  SD_MINDMAP_EDGES,
  SD_MINDMAP_NODES,
  SD_MINDMAP_NODE_SIZE,
  SD_MINDMAP_VIEWBOX,
  SD_PHASES,
  SD_QUICK_TABLE,
  SD_RESOURCES,
  SD_THEORY_MODULES,
  SD_TOOLKIT_ITEMS,
  SD_WEEKS,
} from '@/data/systemDesign';
import {
  SD_QUICK_TABLE_VI,
  SD_RESOURCES_VI,
  SD_TOOLKIT_VI,
  SD_WEEKS_VI,
} from '@/data/systemDesign/translationsWeeks.vi';
import { SYSTEM_DESIGN_TRACK } from '@/tracks/systemDesign';

describe('system design track content & integrity', () => {
  it('covers 12 weeks [1..12] and exactly 84 items mapped 1:1 to dayIndex 0..83', () => {
    expect(SD_WEEKS).toHaveLength(12);
    expect(SD_WEEKS.map((w) => w.week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

    expect(SD_ALL_PROBLEMS).toHaveLength(84);
    const seenIds = new Set<string>();
    const seenDays = new Set<number>();
    const toolkitIds = new Set(SD_TOOLKIT_ITEMS.map((t) => t.id));

    for (const item of SD_ALL_PROBLEMS) {
      expect(item.kind).toBe('design');
      expect(item.id).toMatch(/^sd-w\d{1,2}-[a-z0-9-]+$/);
      expect(seenIds.has(item.id), `Duplicate ID ${item.id}`).toBe(false);
      seenIds.add(item.id);

      expect(item.dayIndex).toBeGreaterThanOrEqual(0);
      expect(item.dayIndex).toBeLessThanOrEqual(83);
      expect(seenDays.has(item.dayIndex), `Duplicate dayIndex ${item.dayIndex}`).toBe(false);
      seenDays.add(item.dayIndex);

      const expectedWeek = Math.floor(item.dayIndex / 7) + 1;
      const dayInWeek = item.dayIndex % 7;
      const expectedSlot = dayInWeek === 5 ? 'saturday' : dayInWeek === 6 ? 'sunday' : 'weekday';
      expect(item.week, `${item.id} week`).toBe(expectedWeek);
      expect(item.slotType, `${item.id} slotType`).toBe(expectedSlot);

      expect(item.referenceUrl, `${item.id} referenceUrl`).toMatch(/^https:\/\//);
      expect(item.referenceSource.trim().length, `${item.id} referenceSource`).toBeGreaterThan(0);
      expect(item.timeboxMinutes, `${item.id} timeboxMinutes`).toBeGreaterThanOrEqual(20);
      expect(item.timeboxMinutes, `${item.id} timeboxMinutes`).toBeLessThanOrEqual(60);

      expect(item.prompt.trim().length, `${item.id} prompt`).toBeGreaterThan(10);
      expect(item.functionalRequirements.length, `${item.id} FR`).toBeGreaterThanOrEqual(3);
      expect(item.nonFunctionalRequirements.length, `${item.id} NFR`).toBeGreaterThanOrEqual(3);
      expect(item.estimation, `${item.id} estimation numbers`).toMatch(/\d/);
      expect(item.coreEntities.length, `${item.id} coreEntities`).toBeGreaterThanOrEqual(2);
      expect(item.apiSketch.trim().length, `${item.id} apiSketch`).toBeGreaterThan(20);
      expect(item.highLevelDesign.length, `${item.id} HLD`).toBeGreaterThanOrEqual(3);
      expect(item.deepDives.length, `${item.id} deepDives`).toBeGreaterThanOrEqual(2);
      for (const dd of item.deepDives) {
        expect(dd.question.trim().length, `${item.id} dd.question`).toBeGreaterThan(0);
        expect(dd.answer.trim().length, `${item.id} dd.answer`).toBeGreaterThan(0);
      }

      expect(item.buildingBlocks.length, `${item.id} buildingBlocks`).toBeGreaterThanOrEqual(1);
      for (const bb of item.buildingBlocks) {
        expect(toolkitIds.has(bb), `${item.id} unknown building block ${bb}`).toBe(true);
      }

      expect(item.hint.trim().length, `${item.id} hint`).toBeGreaterThan(10);
      expect(item.edgeCases.length, `${item.id} edgeCases`).toBeGreaterThanOrEqual(3);

      if (item.week === 12) {
        expect(item.exerciseType, `${item.id} W12 mock`).toBe('mock');
        expect(item.isMockSession, `${item.id} W12 isMockSession`).toBe(true);
        expect(item.timeboxMinutes, `${item.id} W12 timebox`).toBe(45);
      }
    }

    expect(seenDays.size).toBe(84);
  });

  it('has 100% Vietnamese translation coverage with matching array lengths', () => {
    for (const item of SD_ALL_PROBLEMS) {
      const tr = SD_ALL_PROBLEMS_VI[item.id];
      expect(tr, `Missing VI translation for ${item.id}`).toBeDefined();
      expect(tr.prompt.trim().length, `${item.id} vi.prompt`).toBeGreaterThan(0);
      expect(tr.hint.trim().length, `${item.id} vi.hint`).toBeGreaterThan(0);
      expect(tr.estimation.trim().length, `${item.id} vi.estimation`).toBeGreaterThan(0);
      expect(tr.edgeCases.length, `${item.id} vi.edgeCases length`).toBe(item.edgeCases.length);
      expect(tr.functionalRequirements.length, `${item.id} vi.FR length`).toBe(
        item.functionalRequirements.length,
      );
      expect(tr.nonFunctionalRequirements.length, `${item.id} vi.NFR length`).toBe(
        item.nonFunctionalRequirements.length,
      );
      expect(tr.highLevelDesign.length, `${item.id} vi.HLD length`).toBe(item.highLevelDesign.length);
      expect(tr.deepDives.length, `${item.id} vi.deepDives length`).toBe(item.deepDives.length);
    }

    for (const week of SD_WEEKS) {
      const tr = SD_WEEKS_VI[week.week];
      expect(tr, `Missing VI week translation for W${week.week}`).toBeDefined();
      expect(tr.title.trim().length).toBeGreaterThan(0);
      expect(tr.subtitle.trim().length).toBeGreaterThan(0);
      expect(tr.coreCsTitle.trim().length).toBeGreaterThan(0);
      expect(tr.coreCsKeyPoints.length).toBe(week.coreCs.keyPoints.length);
      expect(tr.coreCsPrompt.trim().length).toBeGreaterThan(0);
    }

    for (const res of SD_RESOURCES) {
      expect(SD_RESOURCES_VI[res.id]?.trim().length, `Missing VI resource ${res.id}`).toBeGreaterThan(0);
    }

    for (const tk of SD_TOOLKIT_ITEMS) {
      const tr = SD_TOOLKIT_VI[tk.id];
      expect(tr, `Missing VI toolkit ${tk.id}`).toBeDefined();
      expect(tr.summary.trim().length).toBeGreaterThan(0);
      for (const op of tk.operations) {
        expect(tr.notes[op.op]?.trim().length, `Missing VI op note ${tk.id}:${op.op}`).toBeGreaterThan(0);
      }
    }

    expect(SD_QUICK_TABLE.length).toBeGreaterThan(0);
    for (const row of SD_QUICK_TABLE) {
      expect(
        SD_QUICK_TABLE_VI[row.constraint]?.trim().length,
        `Missing VI quickTable row ${row.constraint}`,
      ).toBeGreaterThan(0);
    }
  });

  it('has >=40 unique HTTPS SD resources disjoint from DSA resources', () => {
    expect(SD_RESOURCES.length).toBeGreaterThanOrEqual(40);
    const dsaIds = new Set(TECH_RESOURCES.map((r) => r.id));
    const sdIds = new Set<string>();
    for (const r of SD_RESOURCES) {
      expect(sdIds.has(r.id), `Duplicate SD resource ${r.id}`).toBe(false);
      expect(dsaIds.has(r.id), `Collision with DSA resource ${r.id}`).toBe(false);
      expect(r.url, `Non-HTTPS SD resource ${r.id}`).toMatch(/^https:\/\//);
      sdIds.add(r.id);
    }

    for (const w of SD_WEEKS) {
      expect(w.resourceIds.length, `W${w.week} resourceIds`).toBeGreaterThanOrEqual(4);
      for (const rid of w.resourceIds) {
        expect(sdIds.has(rid), `W${w.week} unknown resourceId ${rid}`).toBe(true);
      }
    }
  });

  it('meets theory module quality bar across all 12 weeks', () => {
    expect(SD_THEORY_MODULES).toHaveLength(12);
    expect(SD_THEORY_MODULES.map((m) => m.week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

    const sdResIds = new Set(SD_RESOURCES.map((r) => r.id));
    for (const mod of SD_THEORY_MODULES) {
      expect(mod.readMinutes, `W${mod.week} readMinutes`).toBeGreaterThanOrEqual(15);
      expect(mod.readMinutes, `W${mod.week} readMinutes`).toBeLessThanOrEqual(25);
      expect(mod.shortLabel.vi.trim().length).toBeGreaterThan(2);
      expect(mod.shortLabel.en.trim().length).toBeGreaterThan(2);
      expect(mod.mentalModel.vi.trim().length).toBeGreaterThan(20);
      expect(mod.mentalModel.en.trim().length).toBeGreaterThan(20);
      expect(mod.analogy.vi.trim().length).toBeGreaterThan(15);
      expect(mod.analogy.en.trim().length).toBeGreaterThan(15);
      expect(mod.diagramCaption.vi.trim().length).toBeGreaterThan(15);
      expect(mod.diagramCaption.en.trim().length).toBeGreaterThan(15);
      expect(mod.whenToUse.length, `W${mod.week} whenToUse`).toBeGreaterThanOrEqual(4);
      expect(mod.coreTemplate.code.trim().length, `W${mod.week} coreTemplate`).toBeGreaterThanOrEqual(30);
      expect(mod.dryRun.steps.length, `W${mod.week} dryRun.steps`).toBeGreaterThanOrEqual(4);
      expect(mod.pitfalls.length, `W${mod.week} pitfalls`).toBeGreaterThanOrEqual(4);

      expect(mod.deepDiveSections.length, `W${mod.week} deepDiveSections`).toBeGreaterThanOrEqual(4);
      for (const sec of mod.deepDiveSections) {
        expect(sec.title.vi.trim().length).toBeGreaterThan(0);
        expect(sec.title.en.trim().length).toBeGreaterThan(0);
        expect(sec.explanation.vi.trim().length).toBeGreaterThan(0);
        expect(sec.explanation.en.trim().length).toBeGreaterThan(0);
        expect(sec.bullets.length, `W${mod.week} ${sec.id} bullets`).toBeGreaterThanOrEqual(3);
        expect(sec.keyInsight.vi.trim().length).toBeGreaterThan(0);
        expect(sec.keyInsight.en.trim().length).toBeGreaterThan(0);
      }

      expect(mod.blogQuotes.length, `W${mod.week} blogQuotes`).toBeGreaterThanOrEqual(2);
      for (const q of mod.blogQuotes) {
        expect(q.url, `W${mod.week} ${q.id} url`).toMatch(/^https:\/\//);
        if (q.resourceId) {
          expect(sdResIds.has(q.resourceId), `W${mod.week} ${q.id} resourceId=${q.resourceId}`).toBe(true);
        }
      }

      expect(mod.miniQuiz.length, `W${mod.week} miniQuiz`).toBeGreaterThanOrEqual(3);
      expect(mod.resourceIds.length, `W${mod.week} resourceIds`).toBeGreaterThanOrEqual(4);
      for (const rid of mod.resourceIds) {
        expect(sdResIds.has(rid), `W${mod.week} theory resourceId=${rid}`).toBe(true);
      }
    }

    const phaseWeeks = SD_PHASES.flatMap((p) => p.weeks).sort((a, b) => a - b);
    expect(phaseWeeks).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('places all 12 mindmap nodes inside viewBox with zero overlap and forms a valid DAG', () => {
    expect(SD_MINDMAP_NODES).toHaveLength(12);
    const halfW = SD_MINDMAP_NODE_SIZE.width / 2;
    const h = SD_MINDMAP_NODE_SIZE.height;

    for (const node of SD_MINDMAP_NODES) {
      expect(node.cx - halfW).toBeGreaterThanOrEqual(0);
      expect(node.cx + halfW).toBeLessThanOrEqual(SD_MINDMAP_VIEWBOX.width);
      expect(node.y).toBeGreaterThanOrEqual(0);
      expect(node.y + h).toBeLessThanOrEqual(SD_MINDMAP_VIEWBOX.height);
    }

    for (let i = 0; i < SD_MINDMAP_NODES.length; i++) {
      for (let j = i + 1; j < SD_MINDMAP_NODES.length; j++) {
        const a = SD_MINDMAP_NODES[i];
        const b = SD_MINDMAP_NODES[j];
        const overlapX = Math.abs(a.cx - b.cx) < SD_MINDMAP_NODE_SIZE.width;
        const overlapY = Math.abs(a.y - b.y) < h;
        expect(overlapX && overlapY, `Overlap between W${a.week} and W${b.week}`).toBe(false);
      }
    }

    const indegree = new Map<number, number>();
    const adj = new Map<number, number[]>();
    for (let w = 1; w <= 12; w++) {
      indegree.set(w, 0);
      adj.set(w, []);
    }
    for (const edge of SD_MINDMAP_EDGES) {
      adj.get(edge.from)!.push(edge.to);
      indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1);
    }

    const queue: number[] = [];
    for (const [w, deg] of indegree.entries()) {
      if (deg === 0) queue.push(w);
    }
    const order: number[] = [];
    while (queue.length > 0) {
      const u = queue.shift()!;
      order.push(u);
      for (const v of adj.get(u)!) {
        indegree.set(v, indegree.get(v)! - 1);
        if (indegree.get(v) === 0) queue.push(v);
      }
    }
    expect(order).toHaveLength(12);

    // Reachability from W1
    const seen = new Set<number>([1]);
    const bfs = [1];
    while (bfs.length > 0) {
      const u = bfs.shift()!;
      for (const v of adj.get(u)!) {
        if (!seen.has(v)) {
          seen.add(v);
          bfs.push(v);
        }
      }
    }
    expect(seen.size).toBe(12);

    // Prerequisite chain of W12 includes 1..11
    const chain12 = Array.from(SYSTEM_DESIGN_TRACK.getPrerequisiteChain(12)).sort((a, b) => a - b);
    expect(chain12).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(SYSTEM_DESIGN_TRACK.getPrerequisiteChain(1).size).toBe(0);
    expect(SYSTEM_DESIGN_TRACK.getDirectUnlockedWeeks(12)).toEqual([]);
  });
});
