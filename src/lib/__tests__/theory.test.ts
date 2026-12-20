import { describe, expect, it } from 'vitest';
import { DSA_TRACK } from '@/tracks/dsa';

const ALL_WEEKS = DSA_TRACK.weeks;
const TECH_RESOURCES = DSA_TRACK.resources;
const CURRICULUM_PHASES = DSA_TRACK.phases;
const WEEK_THEORY_MODULES = DSA_TRACK.theoryModules;
const {
  viewBox: MINDMAP_VIEWBOX,
  nodeSize: MINDMAP_NODE_SIZE,
  nodes: MINDMAP_NODES,
  edges: MINDMAP_EDGES,
} = DSA_TRACK.mindmap;
const getDirectUnlockedWeeks = DSA_TRACK.getDirectUnlockedWeeks;
const getPrerequisiteChain = DSA_TRACK.getPrerequisiteChain;

describe('theory curriculum & mindmap DAG integrity', () => {
  it('covers all 15 weeks with complete VI and EN theory content', () => {
    expect(WEEK_THEORY_MODULES).toHaveLength(15);
    expect(WEEK_THEORY_MODULES.map((m) => m.week)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ]);

    for (const mod of WEEK_THEORY_MODULES) {
      expect(mod.readMinutes).toBeGreaterThanOrEqual(5);
      expect(mod.shortLabel.vi.trim().length).toBeGreaterThan(3);
      expect(mod.shortLabel.en.trim().length).toBeGreaterThan(3);
      expect(mod.mentalModel.vi.trim().length).toBeGreaterThan(20);
      expect(mod.mentalModel.en.trim().length).toBeGreaterThan(20);
      expect(mod.analogy.vi.trim().length).toBeGreaterThan(15);
      expect(mod.analogy.en.trim().length).toBeGreaterThan(15);
      expect(mod.diagramCaption.vi.trim().length).toBeGreaterThan(15);
      expect(mod.diagramCaption.en.trim().length).toBeGreaterThan(15);
      expect(mod.whenToUse.length).toBeGreaterThanOrEqual(3);
      expect(mod.coreTemplate.code.trim().length).toBeGreaterThan(30);
      expect(mod.dryRun.steps.length).toBeGreaterThanOrEqual(2);
      expect(mod.pitfalls.length).toBeGreaterThanOrEqual(3);
    }

    const phaseWeeks = CURRICULUM_PHASES.flatMap((p) => p.weeks).sort((a, b) => a - b);
    expect(phaseWeeks).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  });

  it('places all 15 mindmap nodes inside viewBox with zero overlap', () => {
    expect(MINDMAP_NODES).toHaveLength(15);
    const halfW = MINDMAP_NODE_SIZE.width / 2;
    const h = MINDMAP_NODE_SIZE.height;

    for (const node of MINDMAP_NODES) {
      expect(node.cx - halfW).toBeGreaterThanOrEqual(0);
      expect(node.cx + halfW).toBeLessThanOrEqual(MINDMAP_VIEWBOX.width);
      expect(node.y).toBeGreaterThanOrEqual(0);
      expect(node.y + h).toBeLessThanOrEqual(MINDMAP_VIEWBOX.height);
    }

    for (let i = 0; i < MINDMAP_NODES.length; i++) {
      for (let j = i + 1; j < MINDMAP_NODES.length; j++) {
        const a = MINDMAP_NODES[i];
        const b = MINDMAP_NODES[j];
        const overlapX = Math.abs(a.cx - b.cx) < MINDMAP_NODE_SIZE.width;
        const overlapY = Math.abs(a.y - b.y) < h;
        expect(overlapX && overlapY, `Overlap between W${a.week} and W${b.week}`).toBe(false);
      }
    }
  });

  it('forms a valid acyclic DAG with every week reachable from Week 1', () => {
    const indegree = new Map<number, number>();
    const adj = new Map<number, number[]>();
    for (let w = 1; w <= 15; w++) {
      indegree.set(w, 0);
      adj.set(w, []);
    }

    for (const edge of MINDMAP_EDGES) {
      expect(edge.from).toBeGreaterThanOrEqual(1);
      expect(edge.from).toBeLessThanOrEqual(15);
      expect(edge.to).toBeGreaterThanOrEqual(1);
      expect(edge.to).toBeLessThanOrEqual(15);
      adj.get(edge.from)!.push(edge.to);
      indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1);
    }

    // Kahn topological sort checks acyclicity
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
    expect(order).toHaveLength(15);

    // Reachability BFS from Week 1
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
    expect(seen.size).toBe(15);
  });

  it('computes accurate prerequisite chains and direct unlocks', () => {
    const chain11 = getPrerequisiteChain(11);
    expect(Array.from(chain11).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 8, 10]);
    expect(getPrerequisiteChain(1).size).toBe(0);
    expect(getDirectUnlockedWeeks(6).sort((a, b) => a - b)).toEqual([7, 8, 9, 10]);
    expect(getDirectUnlockedWeeks(15)).toEqual([]);
  });

  it('includes deep-dive sections, valid blog quotes, mini-quiz, and verified resources for every week', () => {
    const resourceIdSet = new Set(TECH_RESOURCES.map((r) => r.id));
    expect(resourceIdSet.size).toBe(TECH_RESOURCES.length);

    for (const mod of WEEK_THEORY_MODULES) {
      expect(mod.deepDiveSections.length, `W${mod.week} deepDiveSections`).toBeGreaterThanOrEqual(3);
      for (const sec of mod.deepDiveSections) {
        expect(sec.title.vi.trim().length, `W${mod.week} ${sec.id} title.vi`).toBeGreaterThan(0);
        expect(sec.title.en.trim().length, `W${mod.week} ${sec.id} title.en`).toBeGreaterThan(0);
        expect(sec.explanation.vi.trim().length, `W${mod.week} ${sec.id} explanation.vi`).toBeGreaterThan(0);
        expect(sec.explanation.en.trim().length, `W${mod.week} ${sec.id} explanation.en`).toBeGreaterThan(0);
        expect(sec.bullets.length, `W${mod.week} ${sec.id} bullets`).toBeGreaterThanOrEqual(2);
        expect(sec.keyInsight.vi.trim().length, `W${mod.week} ${sec.id} keyInsight.vi`).toBeGreaterThan(0);
        expect(sec.keyInsight.en.trim().length, `W${mod.week} ${sec.id} keyInsight.en`).toBeGreaterThan(0);
      }

      expect(mod.blogQuotes.length, `W${mod.week} blogQuotes`).toBeGreaterThanOrEqual(2);
      for (const q of mod.blogQuotes) {
        expect(q.url, `W${mod.week} ${q.id} url`).toMatch(/^https:\/\//);
        expect(q.quote.vi.trim().length, `W${mod.week} ${q.id} quote.vi`).toBeGreaterThan(0);
        expect(q.quote.en.trim().length, `W${mod.week} ${q.id} quote.en`).toBeGreaterThan(0);
        expect(q.takeaway.vi.trim().length, `W${mod.week} ${q.id} takeaway.vi`).toBeGreaterThan(0);
        expect(q.takeaway.en.trim().length, `W${mod.week} ${q.id} takeaway.en`).toBeGreaterThan(0);
        expect(q.sourceName.trim().length, `W${mod.week} ${q.id} sourceName`).toBeGreaterThan(0);
        expect(q.articleTitle.trim().length, `W${mod.week} ${q.id} articleTitle`).toBeGreaterThan(0);
        if (q.resourceId) {
          expect(resourceIdSet.has(q.resourceId), `W${mod.week} ${q.id} resourceId=${q.resourceId}`).toBe(true);
        }
      }

      expect(mod.miniQuiz.length, `W${mod.week} miniQuiz`).toBeGreaterThanOrEqual(2);
      for (const item of mod.miniQuiz) {
        expect(item.question.vi.trim().length, `W${mod.week} ${item.id} question.vi`).toBeGreaterThan(0);
        expect(item.question.en.trim().length, `W${mod.week} ${item.id} question.en`).toBeGreaterThan(0);
        expect(item.answer.vi.trim().length, `W${mod.week} ${item.id} answer.vi`).toBeGreaterThan(0);
        expect(item.answer.en.trim().length, `W${mod.week} ${item.id} answer.en`).toBeGreaterThan(0);
      }

      expect(mod.resourceIds.length, `W${mod.week} resourceIds`).toBeGreaterThanOrEqual(4);
      for (const rid of mod.resourceIds) {
        expect(resourceIdSet.has(rid), `W${mod.week} theory resourceId=${rid}`).toBe(true);
      }
    }

    expect(ALL_WEEKS).toHaveLength(15);
    for (const w of ALL_WEEKS) {
      expect(w.resourceIds.length, `ALL_WEEKS W${w.week} resourceIds`).toBeGreaterThanOrEqual(4);
      for (const rid of w.resourceIds) {
        expect(resourceIdSet.has(rid), `ALL_WEEKS W${w.week} resourceId=${rid}`).toBe(true);
      }
    }
  });
});
