import { describe, expect, it } from 'vitest';
import { LabExerciseTranslation } from '@/data/types';
import { DSA_TRACK } from '@/tracks/dsa';
import { SYSTEM_DESIGN_TRACK } from '@/tracks/systemDesign';
import { DEVOPS_TRACK } from '@/tracks/devops';

const DSA_RESOURCES = DSA_TRACK.resources;
const SD_RESOURCES = SYSTEM_DESIGN_TRACK.resources;
const DO_ITEMS = DEVOPS_TRACK.items;
const DO_WEEKS = DEVOPS_TRACK.weeks;
const DO_PHASES = DEVOPS_TRACK.phases;
const DO_THEORY_MODULES = DEVOPS_TRACK.theoryModules;
const DO_FOUNDATIONS = DEVOPS_TRACK.foundations;
const DO_RESOURCES = DEVOPS_TRACK.resources;
const DO_TOOLKIT_ITEMS = DEVOPS_TRACK.toolkitItems;
const DO_QUICK_TABLE = DEVOPS_TRACK.quickTable;
const {
  viewBox: DO_MINDMAP_VIEWBOX,
  nodeSize: DO_MINDMAP_NODE_SIZE,
  nodes: DO_MINDMAP_NODES,
  edges: DO_MINDMAP_EDGES,
} = DEVOPS_TRACK.mindmap;
const {
  items: DO_ITEMS_VI_RAW,
  weeks: DO_WEEKS_VI,
  resources: DO_RESOURCES_VI,
  toolkit: DO_TOOLKIT_VI,
  quickTable: DO_QUICK_TABLE_VI,
} = DEVOPS_TRACK.translations;
const DO_ITEMS_VI = DO_ITEMS_VI_RAW as Record<string, LabExerciseTranslation>;

describe('devops track content & integrity', () => {
  it('covers 15 weeks [1..15] and exactly 105 lab items mapped 1:1 to dayIndex 0..104', () => {
    expect(DEVOPS_TRACK.id).toBe('devops');
    expect(DEVOPS_TRACK.storageKey).toBe('cadence_devops_v1');
    expect(DEVOPS_TRACK.defaultStartDate).toBe('2027-06-28');
    expect(DEVOPS_TRACK.timerPresets).toEqual({ practice: 30, mock: 45 });

    expect(DO_WEEKS).toHaveLength(15);
    expect(DO_WEEKS.map((w) => w.week)).toEqual(
      Array.from({ length: 15 }, (_, idx) => idx + 1),
    );

    expect(DO_ITEMS).toHaveLength(105);
    const seenIds = new Set<string>();
    const seenDays = new Set<number>();
    const toolkitIds = new Set(DO_TOOLKIT_ITEMS.map((t) => t.id));
    expect(toolkitIds.size).toBe(15);

    for (const item of DO_ITEMS) {
      if (item.kind !== 'lab') throw new Error(`Unexpected non-lab item: ${item.id}`);
      expect(item.kind).toBe('lab');
      expect(item.id).toMatch(/^devops-w\d{1,2}-[a-z0-9-]+$/);
      expect(seenIds.has(item.id), `Duplicate ID ${item.id}`).toBe(false);
      seenIds.add(item.id);

      expect(item.dayIndex).toBeGreaterThanOrEqual(0);
      expect(item.dayIndex).toBeLessThanOrEqual(104);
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

      expect(item.objective.trim().length, `${item.id} objective`).toBeGreaterThan(10);
      expect(item.environment.trim().length, `${item.id} environment`).toBeGreaterThan(0);
      expect(item.prerequisites.length, `${item.id} prerequisites`).toBeGreaterThanOrEqual(2);
      expect(item.steps.length, `${item.id} steps`).toBeGreaterThanOrEqual(3);
      expect(item.configSkeleton.filename.trim().length, `${item.id} config filename`).toBeGreaterThan(0);
      expect(item.configSkeleton.language.trim().length, `${item.id} config language`).toBeGreaterThan(0);
      expect(item.configSkeleton.code.trim().length, `${item.id} config code`).toBeGreaterThan(20);

      expect(item.verificationChecks.length, `${item.id} verificationChecks`).toBeGreaterThanOrEqual(2);
      for (const vc of item.verificationChecks) {
        expect(vc.command.trim().length, `${item.id} vc.command`).toBeGreaterThan(0);
        expect(vc.expected.trim().length, `${item.id} vc.expected`).toBeGreaterThan(0);
      }

      expect(item.troubleshooting.length, `${item.id} troubleshooting`).toBeGreaterThanOrEqual(2);
      for (const tr of item.troubleshooting) {
        expect(tr.question.trim().length, `${item.id} tr.question`).toBeGreaterThan(0);
        expect(tr.answer.trim().length, `${item.id} tr.answer`).toBeGreaterThan(0);
      }

      expect(item.tools.length, `${item.id} tools`).toBeGreaterThanOrEqual(1);
      for (const toolId of item.tools) {
        expect(toolkitIds.has(toolId), `${item.id} unknown tool ${toolId}`).toBe(true);
      }

      expect(item.hint.trim().length, `${item.id} hint`).toBeGreaterThan(10);
      expect(item.edgeCases.length, `${item.id} edgeCases`).toBeGreaterThanOrEqual(3);

      if (item.week === DEVOPS_TRACK.totalWeeks) {
        expect(item.exerciseType, `${item.id} W15 mock`).toBe('mock');
        expect(item.isMockSession, `${item.id} W15 isMockSession`).toBe(true);
        expect(item.timeboxMinutes, `${item.id} W15 timebox`).toBe(45);
      }
    }

    expect(seenDays.size).toBe(105);
  });

  it('has 100% Vietnamese translation coverage with matching array lengths & working localizeItem', () => {
    for (const item of DO_ITEMS) {
      if (item.kind !== 'lab') throw new Error(`Unexpected non-lab item: ${item.id}`);
      const tr = DO_ITEMS_VI[item.id];
      expect(tr, `Missing VI translation for ${item.id}`).toBeDefined();
      expect(tr.objective.trim().length, `${item.id} vi.objective`).toBeGreaterThan(0);
      expect(tr.hint.trim().length, `${item.id} vi.hint`).toBeGreaterThan(0);
      expect(tr.edgeCases.length, `${item.id} vi.edgeCases length`).toBe(item.edgeCases.length);
      expect(tr.prerequisites.length, `${item.id} vi.prerequisites length`).toBe(
        item.prerequisites.length,
      );
      expect(tr.steps.length, `${item.id} vi.steps length`).toBe(item.steps.length);
      expect(tr.verificationExpected.length, `${item.id} vi.verificationExpected length`).toBe(
        item.verificationChecks.length,
      );
      expect(tr.troubleshooting.length, `${item.id} vi.troubleshooting length`).toBe(
        item.troubleshooting.length,
      );

      const localizedVi = DEVOPS_TRACK.localizeItem(item, 'vi');
      expect(localizedVi.objective).toBe(tr.objective);
      expect(localizedVi.steps).toEqual(tr.steps);
      expect(localizedVi.verificationChecks.map((c) => c.expected)).toEqual(tr.verificationExpected);
      expect(localizedVi.troubleshooting).toEqual(tr.troubleshooting);
      expect(DEVOPS_TRACK.localizeItem(item, 'en').objective).toBe(item.objective);
    }

    for (const week of DO_WEEKS) {
      const tr = DO_WEEKS_VI[week.week];
      expect(tr, `Missing VI week translation for W${week.week}`).toBeDefined();
      expect(tr.title.trim().length).toBeGreaterThan(0);
      expect(tr.subtitle.trim().length).toBeGreaterThan(0);
      expect(tr.coreCsTitle.trim().length).toBeGreaterThan(0);
      expect(tr.coreCsKeyPoints.length).toBe(week.coreCs.keyPoints.length);
      expect(tr.coreCsPrompt.trim().length).toBeGreaterThan(0);
    }

    for (const res of DO_RESOURCES) {
      expect(DO_RESOURCES_VI[res.id]?.trim().length, `Missing VI resource ${res.id}`).toBeGreaterThan(0);
    }

    for (const tk of DO_TOOLKIT_ITEMS) {
      const tr = DO_TOOLKIT_VI[tk.id];
      expect(tr, `Missing VI toolkit ${tk.id}`).toBeDefined();
      expect(tr.summary.trim().length).toBeGreaterThan(0);
      for (const op of tk.operations) {
        expect(tr.notes[op.op]?.trim().length, `Missing VI op note ${tk.id}:${op.op}`).toBeGreaterThan(0);
      }
    }

    expect(DO_QUICK_TABLE.length).toBeGreaterThanOrEqual(14);
    for (const row of DO_QUICK_TABLE) {
      expect(
        DO_QUICK_TABLE_VI[row.constraint]?.trim().length,
        `Missing VI quickTable row ${row.constraint}`,
      ).toBeGreaterThan(0);
    }
  });

  it('has >=45 unique HTTPS do-* resources disjoint from DSA and SD resources', () => {
    expect(DO_RESOURCES.length).toBeGreaterThanOrEqual(45);
    const otherIds = new Set([
      ...DSA_RESOURCES.map((r) => r.id),
      ...SD_RESOURCES.map((r) => r.id),
    ]);
    const doIds = new Set<string>();
    for (const r of DO_RESOURCES) {
      expect(r.id, `Expected do-* prefix for ${r.id}`).toMatch(/^do-/);
      expect(doIds.has(r.id), `Duplicate DevOps resource ${r.id}`).toBe(false);
      expect(otherIds.has(r.id), `Collision with DSA/SD resource ${r.id}`).toBe(false);
      expect(r.url, `Non-HTTPS DevOps resource ${r.id}`).toMatch(/^https:\/\//);
      doIds.add(r.id);
    }

    for (const w of DO_WEEKS) {
      expect(w.resourceIds.length, `W${w.week} resourceIds`).toBeGreaterThanOrEqual(4);
      for (const rid of w.resourceIds) {
        expect(doIds.has(rid), `W${w.week} unknown resourceId ${rid}`).toBe(true);
      }
    }
  });

  it('includes 10 deep bilingual DevOps foundation topics with valid deepReadings & resources', () => {
    expect(DO_FOUNDATIONS).toHaveLength(10);
    expect(DO_FOUNDATIONS.map((f) => f.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(DO_FOUNDATIONS.map((f) => f.id)).toEqual([
      'devops-f-linux-kernel',
      'devops-f-networking-tls',
      'devops-f-git-supply-chain',
      'devops-f-containers-oci',
      'devops-f-kubernetes-control-plane',
      'devops-f-cicd-dora',
      'devops-f-iac-state',
      'devops-f-cloud-iam-vpc',
      'devops-f-observability-telemetry',
      'devops-f-sre-devsecops',
    ]);

    const doResIds = new Set(DO_RESOURCES.map((r) => r.id));
    let totalMinutes = 0;
    for (const topic of DO_FOUNDATIONS) {
      totalMinutes += topic.readMinutes;
      expect(topic.readMinutes, `${topic.id} readMinutes`).toBeGreaterThanOrEqual(20);
      expect(topic.readMinutes, `${topic.id} readMinutes`).toBeLessThanOrEqual(35);
      expect(topic.shortTitle?.vi.trim().length, `${topic.id} shortTitle.vi`).toBeGreaterThan(0);
      expect(topic.shortTitle?.en.trim().length, `${topic.id} shortTitle.en`).toBeGreaterThan(0);
      expect(topic.badge.vi.trim().length).toBeGreaterThan(0);
      expect(topic.badge.en.trim().length).toBeGreaterThan(0);
      expect(topic.title.vi.trim().length).toBeGreaterThan(0);
      expect(topic.title.en.trim().length).toBeGreaterThan(0);
      expect(topic.summary.vi.trim().length).toBeGreaterThan(0);
      expect(topic.summary.en.trim().length).toBeGreaterThan(0);
      expect(topic.whyItMatters.vi.trim().length).toBeGreaterThan(0);
      expect(topic.whyItMatters.en.trim().length).toBeGreaterThan(0);
      expect(topic.concepts.length, `${topic.id} concepts`).toBeGreaterThanOrEqual(4);
      for (const c of topic.concepts) {
        expect(c.bullets.length, `${topic.id} concept bullets`).toBeGreaterThanOrEqual(3);
      }
      expect(topic.rulesOfThumb.length).toBeGreaterThanOrEqual(3);
      expect(topic.pitfalls.length).toBeGreaterThanOrEqual(3);
      expect(topic.quickCheck.length).toBeGreaterThanOrEqual(3);
      expect(topic.deepReadings.length, `${topic.id} deepReadings`).toBeGreaterThanOrEqual(3);
      for (const dr of topic.deepReadings) {
        expect(dr.url, `${topic.id} dr.url`).toMatch(/^https:\/\//);
        expect(dr.whyRead.vi.trim().length).toBeGreaterThan(10);
        expect(dr.whyRead.en.trim().length).toBeGreaterThan(10);
      }
      for (const rid of topic.resourceIds ?? []) {
        expect(doResIds.has(rid), `${topic.id} unknown resourceId ${rid}`).toBe(true);
      }
    }
    expect(totalMinutes).toBeGreaterThanOrEqual(220);
  });

  it('meets theory module quality bar across all 15 weeks', () => {
    expect(DO_THEORY_MODULES).toHaveLength(15);
    expect(DO_THEORY_MODULES.map((m) => m.week)).toEqual(
      Array.from({ length: 15 }, (_, idx) => idx + 1),
    );

    const doResIds = new Set(DO_RESOURCES.map((r) => r.id));
    for (const mod of DO_THEORY_MODULES) {
      expect(mod.diagramKey, `W${mod.week} diagramKey`).toBeDefined();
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
      expect(mod.coreTemplate.code.trim().length, `W${mod.week} coreTemplate`).toBeGreaterThan(30);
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
          expect(doResIds.has(q.resourceId), `W${mod.week} ${q.id} resourceId=${q.resourceId}`).toBe(true);
        }
      }

      expect(mod.miniQuiz.length, `W${mod.week} miniQuiz`).toBeGreaterThanOrEqual(3);
      expect(mod.resourceIds.length, `W${mod.week} resourceIds`).toBeGreaterThanOrEqual(4);
      for (const rid of mod.resourceIds) {
        expect(doResIds.has(rid), `W${mod.week} theory resourceId=${rid}`).toBe(true);
      }
    }

    expect(DO_PHASES).toHaveLength(5);
    const phaseWeeks = DO_PHASES.flatMap((p) => p.weeks).sort((a, b) => a - b);
    expect(phaseWeeks).toEqual(Array.from({ length: 15 }, (_, idx) => idx + 1));

    const radarWeeks = (DEVOPS_TRACK.radarDomains ?? [])
      .flatMap((d) => d.weeks)
      .sort((a, b) => a - b);
    expect(radarWeeks).toEqual(Array.from({ length: 15 }, (_, idx) => idx + 1));
  });

  it('places all 15 mindmap nodes inside viewBox with zero overlap and forms a valid DAG', () => {
    expect(DO_MINDMAP_NODES).toHaveLength(15);
    const halfW = DO_MINDMAP_NODE_SIZE.width / 2;
    const h = DO_MINDMAP_NODE_SIZE.height;

    for (const node of DO_MINDMAP_NODES) {
      expect(node.cx - halfW).toBeGreaterThanOrEqual(0);
      expect(node.cx + halfW).toBeLessThanOrEqual(DO_MINDMAP_VIEWBOX.width);
      expect(node.y).toBeGreaterThanOrEqual(0);
      expect(node.y + h).toBeLessThanOrEqual(DO_MINDMAP_VIEWBOX.height);
    }

    for (let i = 0; i < DO_MINDMAP_NODES.length; i++) {
      for (let j = i + 1; j < DO_MINDMAP_NODES.length; j++) {
        const a = DO_MINDMAP_NODES[i];
        const b = DO_MINDMAP_NODES[j];
        const overlapX = Math.abs(a.cx - b.cx) < DO_MINDMAP_NODE_SIZE.width;
        const overlapY = Math.abs(a.y - b.y) < h;
        expect(overlapX && overlapY, `Overlap between W${a.week} and W${b.week}`).toBe(false);
      }
    }

    const indegree = new Map<number, number>();
    const adj = new Map<number, number[]>();
    for (let w = 1; w <= 15; w++) {
      indegree.set(w, 0);
      adj.set(w, []);
    }
    for (const edge of DO_MINDMAP_EDGES) {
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
    expect(order).toHaveLength(15);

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

    const chain15 = Array.from(DEVOPS_TRACK.getPrerequisiteChain(15)).sort((a, b) => a - b);
    expect(chain15).toEqual(Array.from({ length: 14 }, (_, idx) => idx + 1));
    expect(DEVOPS_TRACK.getPrerequisiteChain(1).size).toBe(0);
    expect(DEVOPS_TRACK.getDirectUnlockedWeeks(15)).toEqual([]);
  });
});
