import type { LabLesson, UnifiedTrackContent } from '@/content/schema';

export const DEVOPS_TRACK_META: Pick<
  UnifiedTrackContent<LabLesson>,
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
  id: 'devops',
  storageKey: 'cadence_devops_v1',
  label: {
    vi: 'DevOps & SRE',
    en: 'DevOps & SRE',
  },
  brand: {
    vi: 'Cadence DevOps',
    en: 'Cadence DevOps',
  },
  documentTitle: {
    vi: 'Cadence DevOps — Lộ trình 15 Tuần Thực chiến',
    en: 'Cadence DevOps — 15-Week DevOps & SRE Workbench',
  },
  capsuleLabel: {
    vi: 'Phân tích Sự cố & Runbook',
    en: 'Postmortem & Runbook',
  },
  schedule: {
    defaultStartDate: '2027-06-28',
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
  defaultBookmarks: ['do-roadmap-sh', 'do-90days', 'do-devops-exercises', 'do-sre-book'],
  mindmapLayout: {
    viewBox: { width: 760, height: 1160 },
    nodeSize: { width: 166, height: 62 },
  },
  phases: [
    {
      id: 1,
      title: {
        vi: 'Giai đoạn 1 · Nền tảng & Tự động hóa',
        en: 'Phase 1 · Foundations & Automation',
      },
      subtitle: {
        vi: 'Làm chủ Linux/systemd, mạng DNS/TLS/Nginx, quy trình Git release và script Bash/Python idempotent.',
        en: 'Master Linux/systemd, DNS/TLS/Nginx networking, Git release engineering, and idempotent Bash/Python automation.',
      },
    },
    {
      id: 2,
      title: {
        vi: 'Giai đoạn 2 · Container & Triển khai',
        en: 'Phase 2 · Containers & Delivery',
      },
      subtitle: {
        vi: 'Đóng gói Docker an toàn, vận hành Kubernetes, GitOps với Helm/Argo CD và pipeline CI/CD đo theo DORA.',
        en: 'Build hardened Docker images, operate Kubernetes, adopt Helm/Argo CD GitOps, and ship CI/CD measured by DORA.',
      },
    },
    {
      id: 3,
      title: {
        vi: 'Giai đoạn 3 · Hạ tầng dạng Code & Cloud',
        en: 'Phase 3 · Infrastructure as Code & Cloud',
      },
      subtitle: {
        vi: 'Quản trị state Terraform, image bất biến với Ansible/Packer, kiến trúc AWS Multi-AZ, IAM và tối ưu FinOps.',
        en: 'Manage Terraform state safely, build immutable images with Ansible/Packer, and design AWS Multi-AZ, IAM, and FinOps guardrails.',
      },
    },
    {
      id: 4,
      title: {
        vi: 'Giai đoạn 4 · Observability, SRE & DevSecOps',
        en: 'Phase 4 · Observability, SRE & DevSecOps',
      },
      subtitle: {
        vi: 'Thu thập metrics/logs/traces với OTel & Prometheus, đặt SLO/error budget, ứng phó sự cố và bảo mật chuỗi cung ứng.',
        en: 'Instrument metrics/logs/traces with OTel & Prometheus, define SLOs/error budgets, run incident response, and secure the supply chain.',
      },
    },
    {
      id: 5,
      title: {
        vi: 'Giai đoạn 5 · Capstone & Mock 45 phút',
        en: 'Phase 5 · Capstone & Timed Mocks',
      },
      subtitle: {
        vi: '7 buổi tổng duyệt 45 phút mô phỏng triển khai nền tảng production, xử lý sự cố 502/OOM/rò rỉ secret và phản biện trade-off.',
        en: 'Seven timed 45-minute drills covering production platform builds, 502/OOM/leaked-secret triage, and trade-off defense.',
      },
    },
  ],
  radarDomains: [
    {
      id: 'linux-net',
      label: { vi: 'Linux & Mạng', en: 'Linux & Net' },
      weeks: [1, 2],
    },
    {
      id: 'git-auto',
      label: { vi: 'Git & Tự động', en: 'Git & Auto' },
      weeks: [3, 4],
    },
    {
      id: 'docker-k8s',
      label: { vi: 'Docker & K8s', en: 'Docker & K8s' },
      weeks: [5, 6],
    },
    {
      id: 'gitops-cicd',
      label: { vi: 'GitOps & CI/CD', en: 'GitOps & CI/CD' },
      weeks: [7, 8],
    },
    {
      id: 'iac-config',
      label: { vi: 'IaC & Cấu hình', en: 'IaC & Config' },
      weeks: [9, 10],
    },
    {
      id: 'aws-finops',
      label: { vi: 'AWS & FinOps', en: 'AWS & FinOps' },
      weeks: [11],
    },
    {
      id: 'obs-sre-sec',
      label: { vi: 'Obs, SRE & Sec', en: 'Obs, SRE & Sec' },
      weeks: [12, 13, 14],
    },
    {
      id: 'capstone',
      label: { vi: 'Capstone & Mock', en: 'Capstone & Mocks' },
      weeks: [15],
    },
  ],
};
