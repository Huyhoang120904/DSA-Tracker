import { DesignExerciseType, Language } from '@/data/types';

export interface DesignUICopy {
  exerciseType: Record<DesignExerciseType, string>;
  timeboxLabel: (minutes: number) => string;
  openReference: (source: string) => string;
  buildingBlocksLabel: string;
  buildingBlockOpenTitle: (name: string) => string;
  tabs: {
    prompt: string;
    walkthrough: string;
    deepDives: (count: number) => string;
    checklist: (checked: number, total: number) => string;
  };
  promptTab: {
    promptHeading: string;
    frHeading: string;
    nfrHeading: string;
    estimationHeading: string;
    estimationBadge: string;
    hintPrompt: string;
    revealHint: string;
    hideHint: string;
  };
  walkthroughTab: {
    intro: string;
    revealAll: string;
    hideAll: string;
    stageCount: (revealed: number, total: number) => string;
    stageEntities: string;
    stageEntitiesHint: string;
    stageApi: string;
    stageApiHint: string;
    stageHld: string;
    stageHldHint: string;
    revealStage: string;
    hideStage: string;
    apiBlockHeader: string;
    copy: string;
    copied: string;
  };
  deepDivesTab: {
    intro: string;
    revealAnswer: string;
    hideAnswer: string;
    revealAll: string;
    hideAll: string;
    questionLabel: (n: number) => string;
    answerLabel: string;
  };
  checklistTab: {
    edgesPrompt: string;
    rateHeading: string;
    nextReview: (d: string) => string;
    clearedQueue: string;
    greenTitle: string;
    greenSub: string;
    yellowTitle: string;
    yellowSub: string;
    redTitle: string;
    redSub: string;
    triggerLabel: string;
    triggerPlaceholder: string;
    savedLocally: string;
    notesLabel: string;
    notesPlaceholder: string;
  };
  timer: {
    ariaLabel: string;
    title: (m: number) => string;
    descPractice: (m: number) => string;
    descMock: (m: number) => string;
    reachedBanner: (m: number) => string;
    openHint: string;
    checkpointsTitle: string;
    checkpoints: { label: string; minutes: number }[];
  };
  stepper: {
    ariaLabel: string;
    step1Meta: (m: number) => string;
    step2Title: string;
    step2Meta: (done: number, total: number) => string;
    reviewTheoryPrompt: (w: number) => string;
  };
  today: {
    deliveryTitle: string;
    deliverySteps: string[];
    capsuleHeading: (label: string, cat: string) => string;
  };
}

export const DESIGN_UI_COPY: Record<Language, DesignUICopy> = {
  vi: {
    exerciseType: {
      drill: 'Bài luyện nhanh',
      design: 'Thiết kế hệ thống',
      mock: 'Mock 45 phút',
    },
    timeboxLabel: (m) => `${m} phút`,
    openReference: (source) => `Mở ${source}`,
    buildingBlocksLabel: 'Khối xây dựng:',
    buildingBlockOpenTitle: (name) => `Xem chi tiết ${name} trong Bộ khối xây dựng`,
    tabs: {
      prompt: 'Đề bài & Yêu cầu',
      walkthrough: 'Các bước thiết kế',
      deepDives: (n) => `Phân tích sâu (${n})`,
      checklist: (c, t) => `Kiểm tra & Ghi chú (${c}/${t})`,
    },
    promptTab: {
      promptHeading: 'Đề bài',
      frHeading: 'Yêu cầu chức năng (FR)',
      nfrHeading: 'Yêu cầu phi chức năng (NFR)',
      estimationHeading: 'Ước lượng tải (Back-of-the-Envelope)',
      estimationBadge: 'Scale & Math',
      hintPrompt:
        'Hãy tự phác thảo FR/NFR, con số ước lượng và hướng tiếp cận trước khi mở gợi ý.',
      revealHint: 'Xem gợi ý',
      hideHint: 'Ẩn gợi ý',
    },
    walkthroughTab: {
      intro: 'Tự vẽ từng tầng trước khi mở xem đáp án tham chiếu để rèn phản xạ phỏng vấn.',
      revealAll: 'Mở tất cả',
      hideAll: 'Ẩn tất cả',
      stageCount: (r, t) => `${r}/${t} phần đang mở`,
      stageEntities: '1. Core Entities',
      stageEntitiesHint: 'Xác định các thực thể dữ liệu chính và quan hệ trước khi chọn DB.',
      stageApi: '2. API / Schema',
      stageApiHint: 'Viết chữ ký endpoint (REST/gRPC) hoặc schema chính phục vụ FR.',
      stageHld: '3. High-Level Design',
      stageHldHint: 'Nối các khối xây dựng thành luồng đọc/ghi hoàn chỉnh.',
      revealStage: 'Mở phần này',
      hideStage: 'Thu gọn',
      apiBlockHeader: 'api-schema.txt',
      copy: 'Sao chép',
      copied: 'Đã chép',
    },
    deepDivesTab: {
      intro: 'Trả lời to từng câu hỏi trade-off và failure mode trước khi bấm xem gợi ý.',
      revealAnswer: 'Xem đáp án',
      hideAnswer: 'Ẩn đáp án',
      revealAll: 'Mở tất cả đáp án',
      hideAll: 'Ẩn tất cả',
      questionLabel: (n) => `Câu hỏi ${n}`,
      answerLabel: 'Phân tích & Trade-off',
    },
    checklistTab: {
      edgesPrompt:
        'Rà soát to từng tình huống lỗi / trade-off quan trọng trước khi kết luận bài thiết kế:',
      rateHeading: 'Chấm mức độ nhớ (tự động lên lịch ôn)',
      nextReview: (d) => `Ôn tiếp theo: ${d}`,
      clearedQueue: 'Đã xóa khỏi hàng đợi ôn tập',
      greenTitle: 'Xanh · Thành thạo',
      greenSub: 'Tự thiết kế & nêu trade-off trôi chảy',
      yellowTitle: 'Vàng · Ôn lại',
      yellowSub: 'Làm lại sau +3 ngày',
      redTitle: 'Đỏ · Làm lại',
      redSub: 'Làm lại +3d & +7d',
      triggerLabel: '1 dòng dấu hiệu Pattern (để tự kiểm tra trí nhớ)',
      triggerPlaceholder: 'vd: "Đọc nhiều + URL ngắn -> Base62 + Cache-aside Redis"',
      savedLocally: 'Đã lưu trên máy',
      notesLabel: 'Ghi chú cá nhân / trade-off cần nhớ',
      notesPlaceholder: 'Ghi lại nút thắt cổ chai, con số ước lượng, hoặc câu hỏi mở rộng...',
    },
    timer: {
      ariaLabel: 'Đồng hồ bấm giờ System Design',
      title: (m) => `Đồng hồ Thiết kế ${m} phút`,
      descPractice: (m) =>
        `Tự phác thảo trong ${m} phút. Nếu kẹt, mở gợi ý hoặc xem từng tầng walkthrough.`,
      descMock: (m) =>
        `Mô phỏng phỏng vấn ${m} phút theo Hello Interview: Yêu cầu → Thực thể → API → HLD → Deep dives.`,
      reachedBanner: (m) => `Đã đủ ${m} phút — mở Gợi ý & chốt lại trade-off chính.`,
      openHint: 'Mở gợi ý',
      checkpointsTitle: 'Mốc Hello Interview (45p)',
      checkpoints: [
        { label: 'Req', minutes: 5 },
        { label: 'Entities', minutes: 2 },
        { label: 'API', minutes: 5 },
        { label: 'HLD', minutes: 15 },
        { label: 'Deep dives', minutes: 15 },
      ],
    },
    stepper: {
      ariaLabel: 'Luồng học 2 bước: Lý thuyết trước, Thiết kế hệ thống sau',
      step1Meta: (m) => `~${m} phút · Sơ đồ & Trade-off`,
      step2Title: 'Bước 2 · Thực hành Thiết kế',
      step2Meta: (done, total) => `${done}/${total} bài hôm nay đã xanh`,
      reviewTheoryPrompt: (w) => `Quên trực giác hoặc trade-off Tuần ${w}?`,
    },
    today: {
      deliveryTitle: 'Khung trình bày Hello Interview',
      deliverySteps: [
        'Làm rõ yêu cầu (FR/NFR) và ước lượng tải bằng con số cụ thể.',
        'Liệt kê Core Entities và mối quan hệ dữ liệu.',
        'Thiết kế API / Schema phục vụ đúng luồng chính.',
        'Vẽ High-Level Design cho cả đường đọc lẫn đường ghi.',
        'Đào sâu bottleneck, failure mode và trade-off thay thế.',
      ],
      capsuleHeading: (label, cat) => `${label} Chủ nhật (${cat})`,
    },
  },
  en: {
    exerciseType: {
      drill: 'Drill',
      design: 'Design',
      mock: 'Mock 45m',
    },
    timeboxLabel: (m) => `${m}m`,
    openReference: (source) => `Open ${source}`,
    buildingBlocksLabel: 'Building blocks:',
    buildingBlockOpenTitle: (name) => `Inspect ${name} in Building Blocks`,
    tabs: {
      prompt: 'Prompt & Requirements',
      walkthrough: 'Design Walkthrough',
      deepDives: (n) => `Deep Dives (${n})`,
      checklist: (c, t) => `Checklist & Notes (${c}/${t})`,
    },
    promptTab: {
      promptHeading: 'Prompt',
      frHeading: 'Functional Requirements (FR)',
      nfrHeading: 'Non-Functional Requirements (NFR)',
      estimationHeading: 'Back-of-the-Envelope Estimation',
      estimationBadge: 'Scale & Math',
      hintPrompt:
        'Draft your FR/NFR, capacity math, and core approach before revealing the hint.',
      revealHint: 'Reveal Hint',
      hideHint: 'Hide hint',
    },
    walkthroughTab: {
      intro: 'Sketch each stage on your own before revealing the reference walkthrough.',
      revealAll: 'Reveal all',
      hideAll: 'Hide all',
      stageCount: (r, t) => `${r}/${t} revealed`,
      stageEntities: '1. Core Entities',
      stageEntitiesHint: 'Identify the main domain entities and relationships before picking a DB.',
      stageApi: '2. API / Schema',
      stageApiHint: 'Sketch the endpoint signatures (REST/gRPC) or primary schema covering FRs.',
      stageHld: '3. High-Level Design',
      stageHldHint: 'Connect building blocks into end-to-end read and write paths.',
      revealStage: 'Reveal stage',
      hideStage: 'Hide stage',
      apiBlockHeader: 'api-schema.txt',
      copy: 'Copy',
      copied: 'Copied',
    },
    deepDivesTab: {
      intro: 'Answer each trade-off and failure-mode question aloud before revealing.',
      revealAnswer: 'Reveal answer',
      hideAnswer: 'Hide answer',
      revealAll: 'Reveal all answers',
      hideAll: 'Hide all',
      questionLabel: (n) => `Question ${n}`,
      answerLabel: 'Analysis & Trade-offs',
    },
    checklistTab: {
      edgesPrompt:
        'Walk through these failure modes and trade-offs aloud before concluding your design:',
      rateHeading: 'Rate mastery (auto-schedules review)',
      nextReview: (d) => `Next review: ${d}`,
      clearedQueue: 'Cleared from review queue',
      greenTitle: 'Green · Mastered',
      greenSub: 'Drove design & trade-offs cleanly',
      yellowTitle: 'Yellow · Review',
      yellowSub: 'Re-design in +3 days',
      redTitle: 'Red · Redo',
      redSub: 'Re-design +3d & +7d',
      triggerLabel: '1-line Pattern Trigger (for active recall)',
      triggerPlaceholder: 'e.g. "Read-heavy + short URL -> Base62 + Redis cache-aside"',
      savedLocally: 'Saved locally',
      notesLabel: 'Personal notes / trade-offs to remember',
      notesPlaceholder: 'Capture bottlenecks, capacity math, or follow-up questions...',
    },
    timer: {
      ariaLabel: 'System Design Study Timer',
      title: (m) => `${m}-Minute Design Timer`,
      descPractice: (m) =>
        `Design independently for ${m} min. If stuck, open the hint or step through the walkthrough.`,
      descMock: (m) =>
        `${m}-min Hello Interview mock: Requirements → Entities → API → HLD → Deep dives.`,
      reachedBanner: (m) => `${m}m reached — reveal the hint & lock in key trade-offs.`,
      openHint: 'Open Hint',
      checkpointsTitle: 'Hello Interview Checkpoints (45m)',
      checkpoints: [
        { label: 'Req', minutes: 5 },
        { label: 'Entities', minutes: 2 },
        { label: 'API', minutes: 5 },
        { label: 'HLD', minutes: 15 },
        { label: 'Deep dives', minutes: 15 },
      ],
    },
    stepper: {
      ariaLabel: 'Two-step flow: Theory first, Design Practice second',
      step1Meta: (m) => `~${m} min · Diagram & Trade-offs`,
      step2Title: 'Step 2 · Design Practice',
      step2Meta: (done, total) => `${done}/${total} mastered today`,
      reviewTheoryPrompt: (w) => `Need a refresher on Week ${w} concepts or trade-offs?`,
    },
    today: {
      deliveryTitle: 'Hello Interview Delivery Framework',
      deliverySteps: [
        'Clarify requirements (FR/NFR) and estimate scale with concrete numbers.',
        'List core entities and their data relationships.',
        'Sketch API / schema contracts covering primary flows.',
        'Draw high-level design for both read and write paths.',
        'Deep dive into bottlenecks, failure modes, and alternatives.',
      ],
      capsuleHeading: (label, cat) => `Sunday ${label} (${cat})`,
    },
  },
};

export function getDesignCopy(lang: Language): DesignUICopy {
  return DESIGN_UI_COPY[lang] ?? DESIGN_UI_COPY.vi;
}
