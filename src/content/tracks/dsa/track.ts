import type { DsaLesson, UnifiedTrackContent } from '@/content/schema';

export const DSA_TRACK_META: Pick<
  UnifiedTrackContent<DsaLesson>,
  | 'id'
  | 'storageKey'
  | 'label'
  | 'brand'
  | 'documentTitle'
  | 'capsuleLabel'
  | 'schedule'
  | 'defaultBookmarks'
  | 'mindmapLayout'
  | 'phases'
  | 'radarDomains'
> = {
  id: 'dsa',
  storageKey: 'cadence_dsa_v1',
  label: {
    vi: 'DSA & Python',
    en: 'DSA & Python',
  },
  brand: {
    vi: 'Cadence DSA',
    en: 'Cadence DSA',
  },
  documentTitle: {
    vi: 'Cadence DSA — Lộ trình 15 Tuần Phỏng vấn Python',
    en: 'Cadence DSA — 15-Week Python Interview Workbench',
  },
  capsuleLabel: {
    vi: 'Core CS',
    en: 'Core CS',
  },
  schedule: {
    defaultStartDate: '2026-12-21',
    daysPerWeek: 7,
    reviewDayOffsets: [5],
    capsuleDayOffsets: [6],
    defaultSession: {
      weekdayTime: '20:00',
      weekdayDurationMin: 60,
      weekendTime: '09:00',
      weekendDurationMin: 150,
    },
    timerPresets: { practice: 20, mock: 35 },
    reviewIntervals: {
      yellow: [3],
      red: [3, 7],
      reviewDayOfWeek: 6,
    },
  },
  defaultBookmarks: ['neetcode-roadmap', 'py-collections', 'py-time-complexity', 'tih-coding'],
  mindmapLayout: {
    viewBox: { width: 760, height: 1100 },
    nodeSize: { width: 166, height: 62 },
  },
  phases: [
    {
      id: 1,
      title: {
        vi: 'Giai đoạn 1 · Nền tảng & Tuyến tính',
        en: 'Phase 1 · Foundations & Linear',
      },
      subtitle: {
        vi: 'Nắm Big-O, đệ quy, tra cứu O(1), hai con trỏ, ngăn xếp, tìm kiếm nhị phân và con trỏ node.',
        en: 'Build Big-O and recursion intuition, then master O(1) lookup, pointers, stacks, binary search, and linked lists.',
      },
    },
    {
      id: 2,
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
      title: {
        vi: 'Giai đoạn 4 · Quy hoạch động & Bit/Matrix',
        en: 'Phase 4 · DP, Bits & Matrices',
      },
      subtitle: {
        vi: 'Đi từ DP 1D tới DP 2D/state machine/knapsack và làm chủ phép toán bit, ma trận tại chỗ.',
        en: 'Advance from 1D DP to 2D grids, state machines, knapsack, bit manipulation, and in-place matrix transforms.',
      },
    },
    {
      id: 5,
      title: {
        vi: 'Giai đoạn 5 · Phỏng vấn Tổng duyệt',
        en: 'Phase 5 · Interview Capstone',
      },
      subtitle: {
        vi: 'Luyện giải đề trộn chủ đề và nói lưu loát dưới áp lực đồng hồ 35 phút.',
        en: 'Run mixed-topic timed 35-minute mock interviews and clear every weak spot.',
      },
    },
  ],
  radarDomains: [
    {
      id: 'foundations',
      label: { vi: 'Nền tảng & Window', en: 'Foundations & Window' },
      weeks: [1, 2, 3],
    },
    {
      id: 'linear',
      label: { vi: 'Stack, BS & List', en: 'Stack, BS & List' },
      weeks: [4, 5],
    },
    {
      id: 'trees',
      label: { vi: 'Cây, BST & Trie', en: 'Trees, BST & Trie' },
      weeks: [6, 7],
    },
    {
      id: 'heaps',
      label: { vi: 'Heap & Intervals', en: 'Heaps & Intervals' },
      weeks: [8],
    },
    {
      id: 'backtrack',
      label: { vi: 'Quay lui & Tham lam', en: 'Backtrack & Greedy' },
      weeks: [9],
    },
    {
      id: 'graphs',
      label: { vi: 'Đồ thị & Dijkstra', en: 'Graphs & Dijkstra' },
      weeks: [10, 11],
    },
    {
      id: 'dp',
      label: { vi: 'DP & Bit/Matrix', en: 'DP, Bits & Matrix' },
      weeks: [12, 13, 14],
    },
    {
      id: 'capstone',
      label: { vi: 'Mock & Phỏng vấn', en: 'Mocks & Interview' },
      weeks: [15],
    },
  ],
};
