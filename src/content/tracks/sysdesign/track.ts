import type { DesignLesson, UnifiedTrackContent } from '@/content/schema';

export const SYSTEM_DESIGN_TRACK_META: Pick<
  UnifiedTrackContent<DesignLesson>,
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
  id: 'sysdesign',
  storageKey: 'cadence_sysdesign_v1',
  label: {
    vi: 'System Design',
    en: 'System Design',
  },
  brand: {
    vi: 'Cadence System Design',
    en: 'Cadence System Design',
  },
  documentTitle: {
    vi: 'Cadence System Design — Lộ trình 15 Tuần Phỏng vấn',
    en: 'Cadence System Design — 15-Week System Design Workbench',
  },
  capsuleLabel: {
    vi: 'Tình huống thực tế',
    en: 'Case Study',
  },
  schedule: {
    defaultStartDate: '2027-03-15',
    daysPerWeek: 7,
    reviewDayOffsets: [5],
    capsuleDayOffsets: [6],
    defaultSession: {
      weekdayTime: '20:00',
      weekdayDurationMin: 60,
      weekendTime: '09:00',
      weekendDurationMin: 150,
    },
    timerPresets: { practice: 30, mock: 45 },
    reviewIntervals: {
      yellow: [3],
      red: [3, 7],
      reviewDayOfWeek: 6,
    },
  },
  defaultBookmarks: ['sd-hello-delivery', 'sd-primer', 'sd-latency-numbers', 'sd-bytebytego-101'],
  mindmapLayout: {
    viewBox: { width: 760, height: 1100 },
    nodeSize: { width: 166, height: 62 },
  },
  phases: [
    {
      id: 1,
      title: {
        vi: 'Giai đoạn 1 · Nền tảng & Giao thức',
        en: 'Phase 1 · Foundations & Core Primitives',
      },
      subtitle: {
        vi: 'Nắm vòng đời request, độ trễ phần cứng, availability, khung giải 45p, API và mô hình dữ liệu.',
        en: 'Master request lifecycles, latency numbers, availability math, the 45-min framework, APIs, and data modeling.',
      },
    },
    {
      id: 2,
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
      title: {
        vi: 'Giai đoạn 3 · Đúng đắn & Độ tin cậy',
        en: 'Phase 3 · Distributed Correctness & Reliability',
      },
      subtitle: {
        vi: 'Lập luận về nhất quán, đồng thuận, tranh chấp và lỗi — rồi làm hệ thống quan sát được.',
        en: 'Reason about consistency, consensus, contention and failure — then make systems observable.',
      },
    },
    {
      id: 4,
      title: {
        vi: 'Giai đoạn 4 · Sản phẩm, Tìm kiếm & Hệ thống Hiện đại',
        en: 'Phase 4 · Products, Search & Modern Systems',
      },
      subtitle: {
        vi: 'Thiết kế sản phẩm kinh điển, tìm kiếm & analytics thời gian thực, đa vùng Active-Active, bảo mật và AI/RAG.',
        en: 'Combine blocks in classic products, real-time search & analytics, multi-region failover, auth, and AI/RAG.',
      },
    },
    {
      id: 5,
      title: {
        vi: 'Giai đoạn 5 · Tổng duyệt Mock 45 phút',
        en: 'Phase 5 · Timed 45-Min Mock Capstone',
      },
      subtitle: {
        vi: '7 buổi mock mù bấm giờ sát thực tế để luyện nhịp thời gian, trình bày trade-off và phản xạ sự cố.',
        en: 'Seven blind timed 45-minute mocks sharpening pacing, trade-off narration, and failure-mode instincts.',
      },
    },
  ],
  radarDomains: [
    {
      id: 'foundations',
      label: { vi: 'Nền tảng', en: 'Foundations' },
      weeks: [1, 2, 3],
    },
    {
      id: 'data-scale',
      label: { vi: 'Dữ liệu & Web', en: 'Data & Web' },
      weeks: [4, 5],
    },
    {
      id: 'cache-shard',
      label: { vi: 'Cache & Shard', en: 'Cache & Shard' },
      weeks: [6, 7],
    },
    {
      id: 'async-cons',
      label: { vi: 'Stream & Raft', en: 'Stream & Raft' },
      weeks: [8, 9],
    },
    {
      id: 'ops-tx',
      label: { vi: 'TX & SRE', en: 'TX & SRE' },
      weeks: [10, 11],
    },
    {
      id: 'products',
      label: { vi: 'Sản phẩm', en: 'Products' },
      weeks: [12],
    },
    {
      id: 'search-ai',
      label: { vi: 'Search & AI', en: 'Search & AI' },
      weeks: [13, 14],
    },
    {
      id: 'mocks',
      label: { vi: 'Mock 45p', en: '45m Mocks' },
      weeks: [15],
    },
  ],
};
