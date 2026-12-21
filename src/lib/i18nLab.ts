import { LabExerciseType, Language } from '@/data/types';

export interface LabUICopy {
  exerciseType: Record<LabExerciseType, string>;
  timeboxLabel: (minutes: number) => string;
  openReference: (source: string) => string;
  environmentLabel: string;
  toolsLabel: string;
  toolOpenTitle: (name: string) => string;
  tabs: {
    brief: string;
    steps: string;
    troubleshooting: (count: number) => string;
    checklist: (checked: number, total: number) => string;
  };
  briefTab: {
    objectiveHeading: string;
    environmentHeading: string;
    prerequisitesHeading: string;
    hintPrompt: string;
    revealHint: string;
    hideHint: string;
  };
  stepsTab: {
    stepsHeading: string;
    accordionsIntro: string;
    revealAll: string;
    hideAll: string;
    stageCount: (revealed: number, total: number) => string;
    configHeading: string;
    configHint: string;
    verificationHeading: string;
    verificationHint: (count: number) => string;
    revealSection: string;
    hideSection: string;
    checkLabel: (n: number) => string;
    expectedLabel: string;
    copy: string;
    copied: string;
    copyConfigAria: (filename: string) => string;
    copyCommandAria: (n: number) => string;
  };
  troubleshootingTab: {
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
    protocolTitle: string;
    protocolSteps: string[];
    capsuleHeading: (label: string, cat: string) => string;
  };
}

export const LAB_UI_COPY: Record<Language, LabUICopy> = {
  vi: {
    exerciseType: {
      drill: 'Bài luyện nhanh',
      lab: 'Lab thực hành',
      incident: 'Xử lý sự cố',
      mock: 'Mock 45 phút',
    },
    timeboxLabel: (m) => `${m} phút`,
    openReference: (source) => `Mở ${source}`,
    environmentLabel: 'Môi trường:',
    toolsLabel: 'Công cụ CLI:',
    toolOpenTitle: (name) => `Xem chi tiết ${name} trong Bộ công cụ DevOps`,
    tabs: {
      brief: 'Đề bài & Môi trường',
      steps: 'Các bước & Cấu hình',
      troubleshooting: (n) => `Xử lý sự cố (${n})`,
      checklist: (c, t) => `Hardening & Ghi chú (${c}/${t})`,
    },
    briefTab: {
      objectiveHeading: 'Mục tiêu thực hành',
      environmentHeading: 'Môi trường & Điều kiện tiên quyết',
      prerequisitesHeading: 'Cần sẵn có trước khi bắt đầu',
      hintPrompt:
        'Hãy tự kiểm tra trạng thái hệ thống, phác thảo lệnh inspect và hướng xử lý trước khi mở gợi ý.',
      revealHint: 'Xem gợi ý',
      hideHint: 'Ẩn gợi ý',
    },
    stepsTab: {
      stepsHeading: 'Quy trình thực hiện',
      accordionsIntro:
        'Tự viết cấu hình và chọn lệnh kiểm chứng trước khi mở khung mẫu để rèn phản xạ thực chiến.',
      revealAll: 'Mở tất cả',
      hideAll: 'Ẩn tất cả',
      stageCount: (r, t) => `${r}/${t} phần đang mở`,
      configHeading: 'Khung cấu hình mẫu (Config Skeleton)',
      configHint: 'Tập tin cấu hình hoặc script tham chiếu để đối chiếu sau khi tự triển khai.',
      verificationHeading: 'Lệnh kiểm chứng (Verification Checks)',
      verificationHint: (n) => `${n} kiểm tra CLI kèm kết quả kỳ vọng để xác nhận trạng thái xanh.`,
      revealSection: 'Mở phần này',
      hideSection: 'Thu gọn',
      checkLabel: (n) => `Kiểm tra #${n}`,
      expectedLabel: 'Kết quả kỳ vọng',
      copy: 'Sao chép',
      copied: 'Đã chép',
      copyConfigAria: (filename) => `Sao chép nội dung tệp ${filename}`,
      copyCommandAria: (n) => `Sao chép lệnh kiểm tra số ${n}`,
    },
    troubleshootingTab: {
      intro:
        'Tự suy luận lệnh chẩn đoán và nguyên nhân gốc cho từng lỗi thực tế trước khi mở đáp án.',
      revealAnswer: 'Xem đáp án',
      hideAnswer: 'Ẩn đáp án',
      revealAll: 'Mở tất cả đáp án',
      hideAll: 'Ẩn tất cả',
      questionLabel: (n) => `Tình huống ${n}`,
      answerLabel: 'Chẩn đoán & Khắc phục',
    },
    checklistTab: {
      edgesPrompt:
        'Rà soát từng kiểm tra hardening và rủi ro vận hành trước khi đóng bài lab hoặc sự cố:',
      rateHeading: 'Chấm mức độ nhớ (tự động lên lịch ôn)',
      nextReview: (d) => `Ôn tiếp theo: ${d}`,
      clearedQueue: 'Đã xóa khỏi hàng đợi ôn tập',
      greenTitle: 'Xanh · Thành thạo',
      greenSub: 'Tự làm, verify xanh & debug trôi chảy',
      yellowTitle: 'Vàng · Ôn lại',
      yellowSub: 'Làm lại sau +3 ngày',
      redTitle: 'Đỏ · Làm lại',
      redSub: 'Làm lại +3d & +7d',
      triggerLabel: '1 dòng dấu hiệu Pattern (để tự kiểm tra trí nhớ)',
      triggerPlaceholder: 'vd: "Exit 137 + OOMKilled -> kiểm tra memory limit & p99 RSS"',
      savedLocally: 'Đã lưu trên máy',
      notesLabel: 'Ghi chú cá nhân / runbook cần nhớ',
      notesPlaceholder: 'Ghi lại cờ lệnh quan trọng, lỗi đã gặp hoặc bước rollback nhanh...',
    },
    timer: {
      ariaLabel: 'Đồng hồ bấm giờ Lab DevOps & SRE',
      title: (m) => `Đồng hồ Lab ${m} phút`,
      descPractice: (m) =>
        `Thực hành hoặc triage độc lập trong ${m} phút: kiểm tra, áp dụng cấu hình rồi xác minh trước khi mở gợi ý.`,
      descMock: (m) =>
        `Mock DevOps/SRE ${m} phút: Triage → Inspect → Fix → Verify → Postmortem.`,
      reachedBanner: (m) => `Đã đủ ${m} phút — mở Gợi ý & chốt lại lệnh verify chính.`,
      openHint: 'Mở gợi ý',
      checkpointsTitle: 'Mốc Mock DevOps/SRE (45p)',
      checkpoints: [
        { label: 'Triage', minutes: 5 },
        { label: 'Inspect', minutes: 10 },
        { label: 'Fix', minutes: 15 },
        { label: 'Verify', minutes: 8 },
        { label: 'Postmortem', minutes: 7 },
      ],
    },
    stepper: {
      ariaLabel: 'Luồng học 2 bước: Lý thuyết trước, Lab DevOps & SRE sau',
      step1Meta: (m) => `~${m} phút · Sơ đồ & Quyết định`,
      step2Title: 'Bước 2 · Thực hành Lab',
      step2Meta: (done, total) => `${done}/${total} bài hôm nay đã xanh`,
      reviewTheoryPrompt: (w) => `Cần xem lại kiến trúc hoặc cấu hình mẫu Tuần ${w}?`,
    },
    today: {
      protocolTitle: 'Quy trình vận hành 5 bước (DevOps/SRE)',
      protocolSteps: [
        'Làm rõ SLO và phạm vi ảnh hưởng trước khi chạm vào hệ thống.',
        'Kiểm tra log/metric và tái hiện lỗi bằng lệnh read-only.',
        'Áp dụng bản vá nhỏ nhất, có tính idempotent và dễ rollback.',
        'Xác minh bằng lệnh CLI, health check và chỉ số thực tế.',
        'Gia cố (hardening) và ghi lại 1 dòng dấu hiệu pattern/runbook.',
      ],
      capsuleHeading: (label, cat) => `${label} Chủ nhật (${cat})`,
    },
  },
  en: {
    exerciseType: {
      drill: 'Drill',
      lab: 'Lab',
      incident: 'Incident',
      mock: 'Mock 45m',
    },
    timeboxLabel: (m) => `${m}m`,
    openReference: (source) => `Open ${source}`,
    environmentLabel: 'Environment:',
    toolsLabel: 'CLI tools:',
    toolOpenTitle: (name) => `Inspect ${name} in DevOps Toolkit`,
    tabs: {
      brief: 'Lab Brief',
      steps: 'Steps & Config',
      troubleshooting: (n) => `Troubleshooting (${n})`,
      checklist: (c, t) => `Hardening & Notes (${c}/${t})`,
    },
    briefTab: {
      objectiveHeading: 'Objective',
      environmentHeading: 'Environment & Prerequisites',
      prerequisitesHeading: 'Prerequisites',
      hintPrompt:
        'Check system state, plan your inspection commands, and sketch the fix before revealing the hint.',
      revealHint: 'Reveal Hint',
      hideHint: 'Hide hint',
    },
    stepsTab: {
      stepsHeading: 'Execution Steps',
      accordionsIntro:
        'Draft the config and verification commands yourself before revealing the reference blocks.',
      revealAll: 'Reveal all',
      hideAll: 'Hide all',
      stageCount: (r, t) => `${r}/${t} revealed`,
      configHeading: 'Config Skeleton',
      configHint: 'Reference manifest or script to compare against after writing your own.',
      verificationHeading: 'Verification Checks',
      verificationHint: (n) => `${n} copyable CLI checks with expected outputs to confirm recovery.`,
      revealSection: 'Reveal section',
      hideSection: 'Hide section',
      checkLabel: (n) => `Check #${n}`,
      expectedLabel: 'Expected output',
      copy: 'Copy',
      copied: 'Copied',
      copyConfigAria: (filename) => `Copy contents of ${filename}`,
      copyCommandAria: (n) => `Copy verification command ${n}`,
    },
    troubleshootingTab: {
      intro: 'Reason through the diagnostic command and root cause aloud before revealing each answer.',
      revealAnswer: 'Reveal answer',
      hideAnswer: 'Hide answer',
      revealAll: 'Reveal all answers',
      hideAll: 'Hide all',
      questionLabel: (n) => `Scenario ${n}`,
      answerLabel: 'Diagnosis & Fix',
    },
    checklistTab: {
      edgesPrompt:
        'Verify each hardening and failure-mode check aloud before closing out this lab or incident:',
      rateHeading: 'Rate mastery (auto-schedules review)',
      nextReview: (d) => `Next review: ${d}`,
      clearedQueue: 'Cleared from review queue',
      greenTitle: 'Green · Mastered',
      greenSub: 'Completed, verified & debugged cleanly',
      yellowTitle: 'Yellow · Review',
      yellowSub: 'Re-run in +3 days',
      redTitle: 'Red · Redo',
      redSub: 'Re-run +3d & +7d',
      triggerLabel: '1-line Pattern Trigger (for active recall)',
      triggerPlaceholder: 'e.g. "Exit 137 + OOMKilled -> check memory limit & p99 RSS"',
      savedLocally: 'Saved locally',
      notesLabel: 'Personal notes / runbook reminders',
      notesPlaceholder: 'Capture key flags, gotchas encountered, or rollback commands...',
    },
    timer: {
      ariaLabel: 'DevOps & SRE Lab Study Timer',
      title: (m) => `${m}-Minute Lab Timer`,
      descPractice: (m) =>
        `Work through the lab or triage independently for ${m} min: inspect, apply config, and verify before revealing hints.`,
      descMock: (m) =>
        `${m}-min DevOps/SRE mock: Triage → Inspect → Fix → Verify → Postmortem.`,
      reachedBanner: (m) => `${m}m reached — reveal the hint & lock in verification checks.`,
      openHint: 'Open Hint',
      checkpointsTitle: 'DevOps/SRE Mock Checkpoints (45m)',
      checkpoints: [
        { label: 'Triage', minutes: 5 },
        { label: 'Inspect', minutes: 10 },
        { label: 'Fix', minutes: 15 },
        { label: 'Verify', minutes: 8 },
        { label: 'Postmortem', minutes: 7 },
      ],
    },
    stepper: {
      ariaLabel: 'Two-step flow: Theory first, DevOps & SRE Lab Practice second',
      step1Meta: (m) => `~${m} min · Diagram & Decisions`,
      step2Title: 'Step 2 · Lab Practice',
      step2Meta: (done, total) => `${done}/${total} mastered today`,
      reviewTheoryPrompt: (w) => `Need a refresher on Week ${w} architecture or config patterns?`,
    },
    today: {
      protocolTitle: '5-Step Operational Protocol',
      protocolSteps: [
        'Clarify SLO and blast radius / impact before touching production.',
        'Inspect logs/metrics and reproduce safely with read-only commands.',
        'Apply the minimal idempotent fix with a clear rollback path.',
        'Verify with CLI commands, health checks, and live metrics.',
        'Harden defenses and document a 1-line pattern trigger.',
      ],
      capsuleHeading: (label, cat) => `Sunday ${label} (${cat})`,
    },
  },
};

export function getLabCopy(lang: Language): LabUICopy {
  return LAB_UI_COPY[lang] ?? LAB_UI_COPY.vi;
}
