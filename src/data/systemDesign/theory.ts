import {
  CurriculumPhase,
  MindmapNodeLayout,
  WeekTheoryModule,
} from '@/data/types';
import { SD_THEORY_PART_1 } from './theoryPart1';
import { SD_THEORY_PART_2 } from './theoryPart2';
import { SD_THEORY_PART_3 } from './theoryPart3';

export const SD_PHASES: CurriculumPhase[] = [
  {
    id: 1,
    weeks: [1, 2, 3, 4],
    title: {
      vi: 'Giai đoạn 1 · Nền tảng',
      en: 'Phase 1 · Foundations',
    },
    subtitle: {
      vi: 'Đóng khung đề bài, ước lượng tải, thiết kế API & mô hình dữ liệu, mở rộng tầng web stateless.',
      en: 'Frame any prompt, estimate capacity, design APIs and data models, and scale a stateless web tier.',
    },
  },
  {
    id: 2,
    weeks: [5, 6, 7],
    title: {
      vi: 'Giai đoạn 2 · Mở rộng Đọc & Ghi',
      en: 'Phase 2 · Scaling Reads & Writes',
    },
    subtitle: {
      vi: 'Cache đường nóng, phân mảnh & nhân bản dữ liệu, tách rời xử lý bằng hàng đợi và stream.',
      en: 'Cache hot paths, partition and replicate data, and decouple work with queues and streams.',
    },
  },
  {
    id: 3,
    weeks: [8, 9, 10],
    title: {
      vi: 'Giai đoạn 3 · Đúng đắn trong Hệ phân tán',
      en: 'Phase 3 · Distributed Correctness',
    },
    subtitle: {
      vi: 'Lập luận về nhất quán, đồng thuận, tranh chấp và lỗi — rồi làm hệ thống quan sát được.',
      en: 'Reason about consistency, consensus, contention and failure — then make systems observable.',
    },
  },
  {
    id: 4,
    weeks: [11, 12],
    title: {
      vi: 'Giai đoạn 4 · Thiết kế Sản phẩm & Tổng duyệt',
      en: 'Phase 4 · Product Designs & Capstone',
    },
    subtitle: {
      vi: 'Kết hợp mọi khối xây dựng trong các bài thiết kế kinh điển và mock 45 phút bấm giờ.',
      en: 'Combine every building block in classic product designs and timed 45-minute mocks.',
    },
  },
];

export const SD_THEORY_MODULES: WeekTheoryModule[] = [
  ...SD_THEORY_PART_1,
  ...SD_THEORY_PART_2,
  ...SD_THEORY_PART_3,
];

export const SD_MINDMAP_VIEWBOX = { width: 760, height: 740 };
export const SD_MINDMAP_NODE_SIZE = { width: 166, height: 62 };

// Layered DAG layout matching prerequisites:
// 1:[] 2:[1] 3:[1] 4:[2] 5:[3,4] 6:[3] 7:[4] 8:[6] 9:[7,8] 10:[4,7] 11:[5,6,7] 12:[9,10,11]
export const SD_MINDMAP_NODES: MindmapNodeLayout[] = [
  { week: 1, cx: 380, y: 20 },
  { week: 2, cx: 220, y: 128 },
  { week: 3, cx: 540, y: 128 },
  { week: 4, cx: 220, y: 236 },
  { week: 6, cx: 540, y: 236 },
  { week: 7, cx: 140, y: 348 },
  { week: 5, cx: 380, y: 348 },
  { week: 8, cx: 620, y: 348 },
  { week: 10, cx: 140, y: 466 },
  { week: 11, cx: 380, y: 466 },
  { week: 9, cx: 620, y: 466 },
  { week: 12, cx: 380, y: 600 },
];

export const SD_MINDMAP_EDGES: { from: number; to: number }[] = SD_THEORY_MODULES.flatMap((mod) =>
  mod.prerequisites.map((prereq) => ({ from: prereq, to: mod.week })),
);
