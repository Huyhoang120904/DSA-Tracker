import {
  CurriculumPhase,
  MindmapNodeLayout,
  WeekTheoryModule,
} from './types';
import { THEORY_PART_1 } from './theoryPart1';
import { THEORY_PART_2 } from './theoryPart2';
import { THEORY_PART_3 } from './theoryPart3';

export const CURRICULUM_PHASES: CurriculumPhase[] = [
  {
    id: 1,
    weeks: [1, 2, 3, 4],
    title: {
      vi: 'Giai đoạn 1 · Nền tảng Tuyến tính',
      en: 'Phase 1 · Linear Foundations',
    },
    subtitle: {
      vi: 'Làm chủ tra cứu O(1), hai con trỏ, ngăn xếp, tìm kiếm nhị phân và thao tác con trỏ.',
      en: 'Master O(1) lookup, pointer invariants, stacks, binary search, and linked nodes.',
    },
  },
  {
    id: 2,
    weeks: [5, 6, 7],
    title: {
      vi: 'Giai đoạn 2 · Cây & Hàng đợi Ưu tiên',
      en: 'Phase 2 · Trees & Priority',
    },
    subtitle: {
      vi: 'Xây tư duy đệ quy theo cây con, cấu trúc có thứ tự và gộp khoảng theo ưu tiên.',
      en: 'Build subtree recursion intuition, ordered search structures, and priority sweeps.',
    },
  },
  {
    id: 3,
    weeks: [8, 9, 10],
    title: {
      vi: 'Giai đoạn 3 · Đệ quy & Đồ thị',
      en: 'Phase 3 · Search & Graphs',
    },
    subtitle: {
      vi: 'Mô hình hóa không gian lựa chọn, lưới BFS/DFS, phụ thuộc và đường đi ngắn nhất.',
      en: 'Model decision trees, grid flood-fill, dependency ordering, and weighted shortest paths.',
    },
  },
  {
    id: 4,
    weeks: [11, 12],
    title: {
      vi: 'Giai đoạn 4 · Tối ưu & Phỏng vấn',
      en: 'Phase 4 · Optimization & Capstone',
    },
    subtitle: {
      vi: 'Chuyển đệ quy sang quy hoạch động và luyện nói lưu loát dưới áp lực 35 phút.',
      en: 'Turn overlapping recursion into DP tables and run timed 35-minute mock interviews.',
    },
  },
];

export const WEEK_THEORY_MODULES: WeekTheoryModule[] = [
  ...THEORY_PART_1,
  ...THEORY_PART_2,
  ...THEORY_PART_3,
];

export const MINDMAP_VIEWBOX = { width: 760, height: 740 };
export const MINDMAP_NODE_SIZE = { width: 166, height: 62 };

export const MINDMAP_NODES: MindmapNodeLayout[] = [
  { week: 1, cx: 380, y: 24 },
  { week: 2, cx: 136, y: 118 },
  { week: 3, cx: 380, y: 118 },
  { week: 4, cx: 624, y: 118 },
  { week: 5, cx: 380, y: 218 },
  { week: 6, cx: 114, y: 312 },
  { week: 7, cx: 646, y: 312 },
  { week: 8, cx: 286, y: 408 },
  { week: 9, cx: 474, y: 408 },
  { week: 10, cx: 560, y: 506 },
  { week: 11, cx: 286, y: 536 },
  { week: 12, cx: 380, y: 650 },
];

export const MINDMAP_EDGES: { from: number; to: number }[] = WEEK_THEORY_MODULES.flatMap((mod) =>
  mod.prerequisites.map((prereq) => ({ from: prereq, to: mod.week })),
);

export function getWeekTheory(week: number): WeekTheoryModule {
  return WEEK_THEORY_MODULES.find((m) => m.week === week) ?? WEEK_THEORY_MODULES[0];
}

export function getPhaseForWeek(week: number): CurriculumPhase {
  return CURRICULUM_PHASES.find((p) => p.weeks.includes(week)) ?? CURRICULUM_PHASES[0];
}

export function getPrerequisiteChain(week: number): Set<number> {
  const visited = new Set<number>();
  const stack = [...getWeekTheory(week).prerequisites];
  while (stack.length > 0) {
    const curr = stack.pop()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    for (const parent of getWeekTheory(curr).prerequisites) {
      if (!visited.has(parent)) stack.push(parent);
    }
  }
  return visited;
}

export function getDirectUnlockedWeeks(week: number): number[] {
  return WEEK_THEORY_MODULES.filter((m) => m.prerequisites.includes(week)).map((m) => m.week);
}
