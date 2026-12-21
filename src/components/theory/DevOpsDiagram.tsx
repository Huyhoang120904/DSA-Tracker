import * as React from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Language } from '@/data/types';
import { EASE_OUT_EXPO, svgDrawVariants } from '@/lib/motion';

export interface DevOpsDiagramProps {
  week: number;
  diagramKey?: number | string;
  lang: Language;
}

const FONT_MONO = 'var(--font-mono)';
const FONT_SANS = 'var(--font-sans)';

const C = {
  surface: 'hsl(var(--surface))',
  elevated: 'hsl(var(--surface-elevated))',
  bg: 'hsl(var(--background))',
  fg: 'hsl(var(--foreground))',
  muted: 'hsl(var(--muted-foreground))',
  border: 'hsl(var(--border-strong))',
  borderSoft: 'hsl(var(--border))',
  primary: 'hsl(var(--primary))',
  primarySoft: 'hsl(var(--primary-soft))',
  green: 'hsl(var(--status-green))',
  greenSoft: 'hsl(var(--status-green-soft))',
  greenText: 'hsl(var(--status-green-text))',
  yellow: 'hsl(var(--status-yellow))',
  yellowSoft: 'hsl(var(--status-yellow-soft))',
  yellowText: 'hsl(var(--status-yellow-text))',
  red: 'hsl(var(--status-red))',
  redSoft: 'hsl(var(--status-red-soft))',
  redText: 'hsl(var(--status-red-text))',
};

const SCENE_KEYS = [
  'do-linux-systemd',
  'do-networking-tls',
  'do-git-release',
  'do-automation-idempotent',
  'do-docker-multistage',
  'do-k8s-core',
  'do-k8s-gitops',
  'do-cicd-dora',
  'do-terraform-state',
  'do-ansible-packer',
  'do-aws-vpc-iam',
  'do-observability-otel',
  'do-sre-slo-incident',
  'do-devsecops-supply-chain',
  'do-capstone-mock-clock',
] as const;

type DevOpsSceneKey = (typeof SCENE_KEYS)[number];

const WEEK_TO_SCENE: Record<number, DevOpsSceneKey> = {
  1: 'do-linux-systemd',
  2: 'do-networking-tls',
  3: 'do-git-release',
  4: 'do-automation-idempotent',
  5: 'do-docker-multistage',
  6: 'do-k8s-core',
  7: 'do-k8s-gitops',
  8: 'do-cicd-dora',
  9: 'do-terraform-state',
  10: 'do-ansible-packer',
  11: 'do-aws-vpc-iam',
  12: 'do-observability-otel',
  13: 'do-sre-slo-incident',
  14: 'do-devsecops-supply-chain',
  15: 'do-capstone-mock-clock',
};

const SCENE_META: Record<DevOpsSceneKey, { en: string; vi: string; descEn: string; descVi: string }> = {
  'do-linux-systemd': {
    en: 'Linux User/Kernel Space & systemd Unit Lifecycle',
    vi: 'Không gian User/Kernel Linux & Vòng đời systemd',
    descEn: 'User-space systemd, journald, and file descriptors crossing syscalls into kernel VFS, cgroups, scheduler, and socket buffers, plus the systemd unit state machine.',
    descVi: 'Tiến trình systemd, journald và file descriptor ở user space gọi syscall xuống kernel VFS, cgroups, scheduler và socket buffer cùng máy trạng thái systemd.',
  },
  'do-networking-tls': {
    en: 'DNS, TCP, TLS 1.3 & Nginx L7 Reverse Proxy',
    vi: 'DNS, TCP, TLS 1.3 & Nginx L7 Reverse Proxy',
    descEn: 'Request path from client through DNS, TCP 3-way handshake, TLS 1.3, and Nginx L7 proxy to upstream servers with active/passive health checks.',
    descVi: 'Đường đi request từ client qua DNS, bắt tay TCP, TLS 1.3 và Nginx L7 proxy tới upstream kèm kiểm tra sức khỏe chủ động/thụ động.',
  },
  'do-git-release': {
    en: 'Trunk-Based Branches, CI Hooks, SemVer & Hotfix',
    vi: 'Trunk-Based, CI Hook, SemVer & Nhánh Hotfix',
    descEn: 'Trunk-based main branch receiving CI-gated feature PRs, tagged with SemVer releases, and protected by hotfix and safe revert paths.',
    descVi: 'Nhánh chính trunk-based nhận PR qua cổng CI, gắn thẻ SemVer và bảo vệ bằng nhánh hotfix cùng đường revert an toàn.',
  },
  'do-automation-idempotent': {
    en: 'Idempotent Automation: Timer, flock, Verify & Trap',
    vi: 'Tự động hóa Idempotent: Timer, flock, Verify & Trap',
    descEn: 'Scheduled timer acquires flock, checks current state, applies atomically if needed, verifies exit code, and skips redundant runs cleanly with bash trap cleanup.',
    descVi: 'Timer lấy khóa flock, kiểm tra trạng thái hiện tại, áp dụng nguyên tử khi cần, xác minh mã thoát và dọn tài nguyên qua trap.',
  },
  'do-docker-multistage': {
    en: 'Multi-Stage Docker Build & Hardened Runtime',
    vi: 'Build Docker Multi-Stage & Runtime Bảo mật',
    descEn: 'Large builder stage compiles static binary copied into a tiny non-root read-only distroless runtime image scanned for CVEs with Trivy.',
    descVi: 'Tầng builder lớn biên dịch binary tĩnh rồi chép sang image distroless nhỏ gọn chạy non-root, read-only fs và quét CVE bằng Trivy.',
  },
  'do-k8s-core': {
    en: 'Kubernetes Core Workloads, Probes & Traffic Routing',
    vi: 'Workload Cốt lõi Kubernetes, Probe & Định tuyến',
    descEn: 'Ingress terminates TLS and routes via ClusterIP Service to healthy Deployment Pods managed by ReplicaSet, wired to ConfigMap, Secret, and CoreDNS.',
    descVi: 'Ingress kết thúc TLS và chuyển qua Service ClusterIP tới các Pod khỏe mạnh của Deployment/ReplicaSet cùng ConfigMap, Secret và CoreDNS.',
  },
  'do-k8s-gitops': {
    en: 'GitOps Reconcile Loop: Git, Helm & Argo CD',
    vi: 'Vòng lặp GitOps: Git, Helm & Argo CD',
    descEn: 'Git desired state templated by Helm is continuously reconciled by Argo CD into Kubernetes, detecting drift and self-healing automatically.',
    descVi: 'Trạng thái mong muốn trên Git qua Helm được Argo CD đối chiếu liên tục với cluster Kubernetes để phát hiện sai lệch và tự phục hồi.',
  },
  'do-cicd-dora': {
    en: 'GitHub Actions CI/CD, OIDC, Canary & DORA Loop',
    vi: 'CI/CD GitHub Actions, OIDC, Canary & Vòng DORA',
    descEn: 'Pipeline runs build, test, security scan, keyless AWS OIDC push, and progressive canary rollout with automatic rollback feeding DORA metrics.',
    descVi: 'Pipeline chạy build, test, quét bảo mật, đẩy artifact qua AWS OIDC không key tĩnh và canary rollout tự rollback nuôi vòng đo DORA.',
  },
  'do-terraform-state': {
    en: 'Terraform HCL Modules, Remote State & Locking',
    vi: 'Terraform Module HCL, Remote State & Khóa DynamoDB',
    descEn: 'HCL modules go through PR plan review and CI apply against AWS infrastructure while storing encrypted state in S3 locked via DynamoDB.',
    descVi: 'Module HCL đi qua plan trên PR và apply trên CI tới hạ tầng AWS, lưu state mã hóa trên S3 và khóa đồng thời bằng DynamoDB.',
  },
  'do-ansible-packer': {
    en: 'Packer Golden Images vs Ansible Idempotent Roles',
    vi: 'Ảnh chuẩn Packer vs Playbook Idempotent Ansible',
    descEn: 'Comparison between immutable Packer golden AMI replacement pipeline and mutable Ansible inventory, roles, and handler convergence.',
    descVi: 'So sánh pipeline bất biến tạo golden AMI bằng Packer với cấu hình khả biến theo inventory, role và handler của Ansible.',
  },
  'do-aws-vpc-iam': {
    en: 'Multi-AZ AWS VPC, Subnets & Least-Privilege IAM',
    vi: 'AWS VPC Multi-AZ, Subnet & IAM Quyền tối thiểu',
    descEn: 'Multi-AZ VPC with public ALB and NAT Gateways routing to private app and RDS subnets, guarded by least-privilege IAM roles, security groups, and FinOps guardrails.',
    descVi: 'VPC Multi-AZ với ALB và NAT Gateway công khai dẫn vào subnet riêng chứa app/RDS, bảo vệ bởi IAM role quyền tối thiểu, SG và chốt chi phí FinOps.',
  },
  'do-observability-otel': {
    en: 'OpenTelemetry Pipeline: Metrics, Logs & Traces',
    vi: 'Pipeline OpenTelemetry: Metrics, Logs & Traces',
    descEn: 'Service instrumented with OpenTelemetry SDK exports metrics to Prometheus, logs to Loki, and traces to Tempo, unified in Grafana and Alertmanager.',
    descVi: 'Dịch vụ gắn OpenTelemetry SDK đẩy metrics sang Prometheus, logs sang Loki và traces sang Tempo để hợp nhất trên Grafana và Alertmanager.',
  },
  'do-sre-slo-incident': {
    en: 'SRE Error Budget Burn-Rate, IC & Postmortem',
    vi: 'SRE: Tốc độ đốt Error Budget, IC & Postmortem',
    descEn: 'SLI/SLO error budget burn-rate alerts at 14.4x and 6x trigger Incident Commander response and blameless postmortems with DR verification.',
    descVi: 'Cảnh báo tốc độ đốt ngân sách lỗi 14.4x và 6x kích hoạt phản ứng chỉ huy sự cố IC và postmortem không đổ lỗi kèm kiểm thử DR.',
  },
  'do-devsecops-supply-chain': {
    en: 'DevSecOps Supply Chain, OPA Gate & Secret Rotation',
    vi: 'Chuỗi cung ứng DevSecOps, Cổng OPA & Xoay Secret',
    descEn: 'Code passes SAST and Trivy scans, SBOM generation with Cosign signing, and OPA admission checks, paired with Vault and ESO secret rotation.',
    descVi: 'Mã nguồn qua SAST/Trivy, tạo SBOM và ký Cosign, kiểm duyệt qua cổng OPA kết hợp xoay secret tự động từ Vault qua ESO.',
  },
  'do-capstone-mock-clock': {
    en: '45-Minute DevOps / SRE Mock Incident Clock',
    vi: 'Đồng hồ Mock Sự cố DevOps / SRE (45 phút)',
    descEn: 'Donut clock allocating 45 minutes across Triage (5m), Inspect (10m), Fix (15m), Verify (8m), and Postmortem (7m).',
    descVi: 'Biểu đồ vòng chia 45 phút xử lý sự cố: Phân loại 5p, Điều tra 10p, Khắc phục 15p, Xác minh 8p và Postmortem 7p.',
  },
};

function isDevOpsSceneKey(value: string): value is DevOpsSceneKey {
  return (SCENE_KEYS as readonly string[]).includes(value);
}

function ArrowDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <marker id={`${idPrefix}-primary`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.primary} />
      </marker>
      <marker id={`${idPrefix}-primary-bi`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto-start-reverse">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.primary} />
      </marker>
      <marker id={`${idPrefix}-muted`} markerWidth="6.5" markerHeight="6.5" refX="5.5" refY="3.25" orient="auto">
        <path d="M0,0.8 L5.5,3.25 L0,5.7 Z" fill={C.border} />
      </marker>
      <marker id={`${idPrefix}-green`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.green} />
      </marker>
      <marker id={`${idPrefix}-yellow`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.yellow} />
      </marker>
      <marker id={`${idPrefix}-red`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.red} />
      </marker>
    </defs>
  );
}

function donutArcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startMin: number,
  endMin: number,
  total = 45,
): string {
  const startRad = ((startMin / total) * 360 - 90) * (Math.PI / 180);
  const endRad = ((endMin / total) * 360 - 90) * (Math.PI / 180);
  const large = endMin - startMin > total / 2 ? 1 : 0;
  const x1 = cx + rOuter * Math.cos(startRad);
  const y1 = cy + rOuter * Math.sin(startRad);
  const x2 = cx + rOuter * Math.cos(endRad);
  const y2 = cy + rOuter * Math.sin(endRad);
  const x3 = cx + rInner * Math.cos(endRad);
  const y3 = cy + rInner * Math.sin(endRad);
  const x4 = cx + rInner * Math.cos(startRad);
  const y4 = cy + rInner * Math.sin(startRad);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

const diagramRevealVariants: Variants = {
  hidden: ({ dy }: { delay: number; dy: number }) => ({ opacity: 0, y: dy }),
  visible: ({ delay }: { delay: number; dy: number }) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, delay, ease: EASE_OUT_EXPO },
  }),
};

export function DevOpsDiagram({ week, diagramKey, lang }: DevOpsDiagramProps) {
  const isVi = lang === 'vi';
  const prefersReduced = Boolean(useReducedMotion());
  const [replayKey, setReplayKey] = React.useState(0);

  const rawKey = diagramKey ?? week;
  const sceneKey: DevOpsSceneKey =
    typeof rawKey === 'string' && isDevOpsSceneKey(rawKey)
      ? rawKey
      : typeof rawKey === 'number' && WEEK_TO_SCENE[rawKey]
        ? WEEK_TO_SCENE[rawKey]
        : WEEK_TO_SCENE[week]
          ? WEEK_TO_SCENE[week]
          : 'do-linux-systemd';

  const meta = SCENE_META[sceneKey];
  const labelText = isVi
    ? `Sơ đồ DevOps Tuần ${week}: ${meta.vi}`
    : `Week ${week} DevOps diagram: ${meta.en}`;
  const descText = isVi ? meta.descVi : meta.descEn;
  const id = `do-diag-${sceneKey}`;

  const drawPath = (delay = 0.18, duration = 0.4) =>
    prefersReduced
      ? {}
      : {
          variants: svgDrawVariants,
          custom: { delay, duration, opacity: 1 },
          initial: 'hidden' as const,
          animate: 'visible' as const,
        };

  const revealGroup = (delay = 0, dy = 4) =>
    prefersReduced
      ? {}
      : {
          variants: diagramRevealVariants,
          custom: { delay, dy },
          initial: 'hidden' as const,
          animate: 'visible' as const,
        };

  const renderScene = () => {
    switch (sceneKey) {
      case 'do-linux-systemd': {
        const states = [
          { x: 16, w: 80, label: 'inactive', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 112, w: 90, label: 'activating', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { x: 218, w: 116, label: 'active (running)', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 350, w: 106, label: 'deactivating', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { x: 472, w: 152, label: 'failed / OOM (137)', fill: C.redSoft, stroke: C.red, text: C.redText },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Không gian User / Kernel & Vòng đời systemd' : 'Linux User / Kernel Space & systemd Unit Lifecycle'}
            </text>

            <motion.g {...revealGroup(0.02)}>
              <rect x="16" y="34" width="286" height="92" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="26" y="49" fill={C.primary} fontSize="9" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'USER SPACE (Ring 3)' : 'USER SPACE (Ring 3)'}
              </text>
              <rect x="26" y="57" width="118" height="30" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.3" />
              <text x="85" y="75.5" textAnchor="middle" fill={C.primary} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">systemd (PID 1)</text>
              <rect x="172" y="57" width="118" height="30" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.3" />
              <text x="231" y="75.5" textAnchor="middle" fill={C.greenText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">app.service</text>
              <line x1="145" y1="72" x2="170" y2="72" stroke={C.primary} strokeWidth="1.4" markerEnd={`url(#${id}-primary)`} />

              <rect x="26" y="94" width="126" height="24" rx="4" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1.1" />
              <text x="89" y="109.5" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>journald · logs</text>
              <rect x="164" y="94" width="126" height="24" rx="4" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1.1" />
              <text x="227" y="109.5" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>fd: 0 / 1 / 2 / sock</text>
            </motion.g>

            <motion.line
              x1="303"
              y1="72"
              x2="335"
              y2="72"
              stroke={C.primary}
              strokeWidth="1.6"
              markerEnd={`url(#${id}-primary)`}
              markerStart={`url(#${id}-primary-bi)`}
              {...drawPath(0.12, 0.24)}
            />
            <text x="319" y="63" textAnchor="middle" fill={C.muted} fontSize="7.6" fontFamily={FONT_MONO}>syscall</text>

            <motion.g {...revealGroup(0.08)}>
              <rect x="338" y="34" width="286" height="92" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="348" y="49" fill={C.yellowText} fontSize="9" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'KERNEL SPACE (Ring 0)' : 'KERNEL SPACE (Ring 0)'}
              </text>
              <rect x="348" y="57" width="128" height="30" rx="5" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1.2" />
              <text x="412" y="75.5" textAnchor="middle" fill={C.fg} fontSize="8.8" fontFamily={FONT_MONO}>VFS · inodes · ext4</text>
              <rect x="486" y="57" width="128" height="30" rx="5" fill={C.redSoft} stroke={C.red} strokeWidth="1.2" />
              <text x="550" y="75.5" textAnchor="middle" fill={C.redText} fontSize="8.8" fontFamily={FONT_MONO}>cgroups · OOM</text>
              <rect x="348" y="94" width="128" height="24" rx="4" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.1" />
              <text x="412" y="109.5" textAnchor="middle" fill={C.yellowText} fontSize="8.5" fontFamily={FONT_MONO}>signals · sched</text>
              <rect x="486" y="94" width="128" height="24" rx="4" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1.1" />
              <text x="550" y="109.5" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>TCP · epoll · buf</text>
            </motion.g>

            <text x="16" y="145" fill={C.muted} fontSize="8.8" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Vòng đời unit systemd (systemctl status)' : 'systemd unit lifecycle (systemctl status)'}
            </text>
            {states.map((s, i) => (
              <motion.g key={s.label} {...revealGroup(0.16 + i * 0.04, 3)}>
                <rect x={s.x} y="152" width={s.w} height="28" rx="5" fill={s.fill} stroke={s.stroke} strokeWidth="1.3" />
                <text x={s.x + s.w / 2} y="169.5" textAnchor="middle" fill={s.text} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">
                  {s.label}
                </text>
                {i < states.length - 1 ? (
                  <line
                    x1={s.x + s.w + 1}
                    y1="166"
                    x2={states[i + 1].x - 2}
                    y2="166"
                    stroke={C.border}
                    strokeWidth="1.3"
                    markerEnd={`url(#${id}-muted)`}
                  />
                ) : null}
              </motion.g>
            ))}

            <motion.path
              d="M 548 180 L 548 194 L 157 194 L 157 182"
              fill="none"
              stroke={C.yellow}
              strokeWidth="1.3"
              strokeDasharray="4 3"
              markerEnd={`url(#${id}-yellow)`}
              {...drawPath(0.38, 0.35)}
            />
            <rect x="276" y="185" width="144" height="16" rx="4" fill={C.bg} />
            <text x="348" y="196.5" textAnchor="middle" fill={C.yellowText} fontSize="8.2" fontFamily={FONT_MONO} fontWeight="600">
              Restart=on-failure
            </text>
            <text x="320" y="212" textAnchor="middle" fill={C.muted} fontSize="8.5" fontFamily={FONT_MONO}>
              SIGTERM (143) · SIGKILL (137) · journalctl -u app -f · lsof +L1
            </text>
          </>
        );
      }

      case 'do-networking-tls': {
        const hops = [
          { x: 16, w: 68, top: 'Client', sub: ':443 HTTPS', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 102, w: 72, top: 'DNS', sub: 'A · TTL', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 192, w: 80, top: 'TCP', sub: 'SYN / ACK', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 290, w: 82, top: 'TLS 1.3', sub: '1-RTT X.509', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 390, w: 100, top: 'Nginx L7', sub: 'limit · proxy', fill: C.primarySoft, stroke: C.primary, text: C.primary },
        ];
        const upstreams = [
          { y: 44, label: 'app-1 :8080', status: '200 OK', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { y: 74, label: 'app-2 :8080', status: '200 OK', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { y: 104, label: 'app-3 :8080', status: '502 DOWN', fill: C.redSoft, stroke: C.red, text: C.redText },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'DNS → TCP → TLS 1.3 → Nginx L7 & Health Check' : 'DNS → TCP → TLS 1.3 → Nginx L7 & Health Checks'}
            </text>

            {hops.map((h, i) => (
              <motion.g key={h.top} {...revealGroup(i * 0.045)}>
                <rect x={h.x} y="56" width={h.w} height="48" rx="6" fill={h.fill} stroke={h.stroke} strokeWidth="1.4" />
                <text x={h.x + h.w / 2} y="76" textAnchor="middle" fill={h.text} fontSize="9.8" fontFamily={FONT_MONO} fontWeight="600">
                  {h.top}
                </text>
                <text x={h.x + h.w / 2} y="92" textAnchor="middle" fill={C.muted} fontSize="8" fontFamily={FONT_MONO}>
                  {h.sub}
                </text>
                {i < hops.length - 1 ? (
                  <motion.line
                    x1={h.x + h.w + 1}
                    y1="80"
                    x2={hops[i + 1].x - 2}
                    y2="80"
                    stroke={i >= 2 ? C.primary : C.border}
                    strokeWidth="1.5"
                    markerEnd={`url(#${id}-${i >= 2 ? 'primary' : 'muted'})`}
                    {...drawPath(0.12 + i * 0.04, 0.2)}
                  />
                ) : null}
              </motion.g>
            ))}

            {upstreams.map((u, i) => (
              <motion.g key={u.label} {...revealGroup(0.22 + i * 0.04)}>
                <motion.line
                  x1="491"
                  y1={72 + i * 8}
                  x2="510"
                  y2={u.y + 12}
                  stroke={i === 2 ? C.red : C.green}
                  strokeWidth="1.35"
                  strokeDasharray={i === 2 ? '3 3' : undefined}
                  markerEnd={`url(#${id}-${i === 2 ? 'red' : 'green'})`}
                  {...drawPath(0.28 + i * 0.04, 0.22)}
                />
                <rect x="512" y={u.y} width="112" height="24" rx="5" fill={u.fill} stroke={u.stroke} strokeWidth="1.25" />
                <text x="518" y={u.y + 15.5} fill={u.text} fontSize="7.8" fontFamily={FONT_MONO} fontWeight="600">{u.label}</text>
                <text x="618" y={u.y + 15.5} textAnchor="end" fill={u.text} fontSize="7.1" fontFamily={FONT_MONO}>{u.status}</text>
              </motion.g>
            ))}

            <motion.g {...revealGroup(0.32, 3)}>
              <rect x="16" y="140" width="296" height="66" rx="6" fill={C.surface} stroke={C.borderSoft} strokeWidth="1.2" />
              <text x="28" y="157" fill={C.fg} fontSize="9.5" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Bắt tay TLS 1.3 & Socket Keep-Alive' : 'TLS 1.3 Handshake & Socket Hygiene'}
              </text>
              <text x="28" y="174" fill={C.muted} fontSize="8.3" fontFamily={FONT_MONO}>
                • {isVi ? 'TLS 1.3: 1-RTT · tái dùng phiên' : 'TLS 1.3: 1-RTT · session reuse'}
              </text>
              <text x="28" y="189" fill={C.muted} fontSize="8.3" fontFamily={FONT_MONO}>
                • dig +trace · ss -tulnp · openssl s_client
              </text>
            </motion.g>

            <motion.g {...revealGroup(0.36, 3)}>
              <rect x="328" y="140" width="296" height="66" rx="6" fill={C.surface} stroke={C.borderSoft} strokeWidth="1.2" />
              <text x="340" y="157" fill={C.fg} fontSize="9.5" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Cân bằng tải & Cắt upstream lỗi' : 'Health Checks & Upstream Failover'}
              </text>
              <text x="340" y="174" fill={C.muted} fontSize="8.3" fontFamily={FONT_MONO}>
                • max_fails=2 fail_timeout=10s
              </text>
              <text x="340" y="189" fill={C.muted} fontSize="8.3" fontFamily={FONT_MONO}>
                • {isVi ? 'Tách app-3 tới khi /healthz = 200' : 'Drain app-3 until /healthz = 200'}
              </text>
            </motion.g>
          </>
        );
      }

      case 'do-git-release': {
        const cards = [
          {
            x: 16,
            title: isVi ? 'Git Hook & Cổng PR' : 'Git Hooks & PR Gates',
            line1: 'pre-commit · CODEOWNERS',
            line2: isVi ? 'lint · quét secret · test' : 'lint · secret scan · test',
            fill: C.surface,
            stroke: C.borderSoft,
            titleFill: C.fg,
          },
          {
            x: 224,
            title: isVi ? 'Thẻ SemVer & Changelog' : 'SemVer Tags & Releases',
            line1: 'MAJOR.MINOR.PATCH',
            line2: isVi ? 'Conventional Commits' : 'Immutable release tags',
            fill: C.greenSoft,
            stroke: C.green,
            titleFill: C.greenText,
          },
          {
            x: 432,
            title: isVi ? 'Đường Rollback an toàn' : 'Safe Revert / Rollback',
            line1: 'git revert -m 1 <sha>',
            line2: isVi ? 'Cấm force-push main' : 'Never force-push main',
            fill: C.yellowSoft,
            stroke: C.yellow,
            titleFill: C.yellowText,
          },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Trunk-Based, CI Hook, SemVer & Hotfix' : 'Trunk-Based Flow, CI Hooks, SemVer & Hotfix'}
            </text>

            {/* Feature branch above trunk */}
            <motion.path
              d="M 76 86 Q 92 52 126 52 L 266 52 Q 294 52 310 86"
              fill="none"
              stroke={C.green}
              strokeWidth="1.6"
              {...drawPath(0.12, 0.35)}
            />
            <text x="196" y="42" textAnchor="middle" fill={C.greenText} fontSize="8.5" fontFamily={FONT_MONO} fontWeight="600">
              {isVi ? 'feat/api (ngắn hạn) → PR + CI Hook' : 'short-lived feat/api → PR + CI Hook'}
            </text>

            {/* Main trunk */}
            <motion.line
              x1="44"
              y1="86"
              x2="600"
              y2="86"
              stroke={C.primary}
              strokeWidth="2.4"
              markerEnd={`url(#${id}-primary)`}
              {...drawPath(0.05, 0.42)}
            />
            <text x="20" y="90" fill={C.primary} fontSize="9" fontFamily={FONT_MONO} fontWeight="700">main</text>

            {/* Hotfix branch below trunk */}
            <motion.path
              d="M 412 86 Q 428 122 460 122 L 520 122 Q 548 122 562 88"
              fill="none"
              stroke={C.red}
              strokeWidth="1.6"
              strokeDasharray="4 2"
              markerEnd={`url(#${id}-red)`}
              {...drawPath(0.28, 0.35)}
            />
            <text x="490" y="137" textAnchor="middle" fill={C.redText} fontSize="8.4" fontFamily={FONT_MONO} fontWeight="600">
              {isVi ? 'hotfix/v1.4.1 → cherry-pick / revert' : 'hotfix/v1.4.1 → cherry-pick / revert'}
            </text>

            {/* Commit nodes & SemVer tags */}
            {[
              { x: 76, y: 86, fill: C.primary },
              { x: 162, y: 52, fill: C.green },
              { x: 238, y: 52, fill: C.green },
              { x: 310, y: 86, fill: C.primary },
              { x: 412, y: 86, fill: C.green },
              { x: 490, y: 122, fill: C.red },
              { x: 562, y: 86, fill: C.yellow },
            ].map((n, i) => (
              <motion.circle
                key={`${n.x}-${n.y}`}
                cx={n.x}
                cy={n.y}
                r="5.5"
                fill={C.bg}
                stroke={n.fill}
                strokeWidth="2.2"
                {...revealGroup(0.08 + i * 0.04, 0)}
              />
            ))}

            <motion.g {...revealGroup(0.26, 2)}>
              <rect x="382" y="54" width="60" height="20" rx="4" fill={C.greenSoft} stroke={C.green} strokeWidth="1.2" />
              <text x="412" y="67.5" textAnchor="middle" fill={C.greenText} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="700">v1.4.0</text>
            </motion.g>
            <motion.g {...revealGroup(0.32, 2)}>
              <rect x="532" y="54" width="60" height="20" rx="4" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.2" />
              <text x="562" y="67.5" textAnchor="middle" fill={C.yellowText} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="700">v1.4.1</text>
            </motion.g>
            <text x="310" y="106" textAnchor="middle" fill={C.muted} fontSize="8" fontFamily={FONT_MONO}>merge</text>
            <text x="412" y="106" textAnchor="middle" fill={C.muted} fontSize="8" fontFamily={FONT_MONO}>tag</text>

            {cards.map((c, i) => (
              <motion.g key={c.title} {...revealGroup(0.34 + i * 0.05, 3)}>
                <rect x={c.x} y="150" width="192" height="54" rx="6" fill={c.fill} stroke={c.stroke} strokeWidth="1.2" />
                <text x={c.x + 12} y="167" fill={c.titleFill} fontSize="9.4" fontFamily={FONT_SANS} fontWeight="600">{c.title}</text>
                <text x={c.x + 12} y="182" fill={C.fg} fontSize="8.2" fontFamily={FONT_MONO}>{c.line1}</text>
                <text x={c.x + 12} y="196" fill={C.muted} fontSize="8" fontFamily={FONT_SANS}>{c.line2}</text>
              </motion.g>
            ))}
          </>
        );
      }

      case 'do-automation-idempotent': {
        const steps = [
          { x: 16, w: 90, top: 'Timer / cron', sub: 'OnCalendar', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 122, w: 80, top: 'flock -n', sub: 'mutex lock', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { x: 218, w: 98, top: '1. Check', sub: 'desired?', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { x: 332, w: 90, top: '2. Apply', sub: 'atomic mv', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { x: 438, w: 90, top: '3. Verify', sub: 'sha256 / rc', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 544, w: 80, top: 'Log / Exit', sub: 'journald', fill: C.elevated, stroke: C.border, text: C.fg },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Tự động hóa Idempotent: Timer → flock → Trap' : 'Idempotent Automation: Timer → flock → Trap'}
            </text>

            {steps.map((s, i) => (
              <motion.g key={s.top} {...revealGroup(i * 0.045)}>
                <rect x={s.x} y="48" width={s.w} height="48" rx="6" fill={s.fill} stroke={s.stroke} strokeWidth="1.35" />
                <text x={s.x + s.w / 2} y="68" textAnchor="middle" fill={s.text} fontSize="9.1" fontFamily={FONT_MONO} fontWeight="600">{s.top}</text>
                <text x={s.x + s.w / 2} y="84" textAnchor="middle" fill={C.muted} fontSize="7.9" fontFamily={FONT_MONO}>{s.sub}</text>
                {i < steps.length - 1 ? (
                  <motion.line
                    x1={s.x + s.w + 1}
                    y1="72"
                    x2={steps[i + 1].x - 2}
                    y2="72"
                    stroke={C.primary}
                    strokeWidth="1.45"
                    markerEnd={`url(#${id}-primary)`}
                    {...drawPath(0.12 + i * 0.04, 0.2)}
                  />
                ) : null}
              </motion.g>
            ))}

            {/* Idempotent skip path */}
            <motion.path
              d="M 267 96 L 267 116 L 584 116 L 584 98"
              fill="none"
              stroke={C.green}
              strokeWidth="1.4"
              strokeDasharray="4 3"
              markerEnd={`url(#${id}-green)`}
              {...drawPath(0.32, 0.3)}
            />
            <rect x="336" y="108" width="182" height="16" rx="4" fill={C.bg} />
            <text x="427" y="119" textAnchor="middle" fill={C.greenText} fontSize="8.2" fontFamily={FONT_MONO} fontWeight="600">
              {isVi ? 'đã khớp trạng thái → exit 0' : 'already converged → exit 0'}
            </text>

            {/* Contention abort path from flock */}
            <motion.line
              x1="162"
              y1="96"
              x2="162"
              y2="118"
              stroke={C.yellow}
              strokeWidth="1.3"
              strokeDasharray="3 2"
              markerEnd={`url(#${id}-yellow)`}
              {...drawPath(0.28, 0.2)}
            />
            <text x="162" y="128" textAnchor="middle" fill={C.yellowText} fontSize="7.7" fontFamily={FONT_MONO}>
              {isVi ? 'đang chạy → bỏ qua' : 'locked → skip run'}
            </text>

            <motion.g {...revealGroup(0.34, 3)}>
              <rect x="16" y="138" width="296" height="68" rx="6" fill={C.surface} stroke={C.borderSoft} strokeWidth="1.2" />
              <text x="28" y="155" fill={C.fg} fontSize="9.4" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'An toàn Bash & Trap dọn dẹp' : 'Strict Bash & Trap Cleanup'}
              </text>
              <text x="28" y="172" fill={C.primary} fontSize="8.3" fontFamily={FONT_MONO}>set -euo pipefail · shellcheck</text>
              <text x="28" y="187" fill={C.muted} fontSize="8.2" fontFamily={FONT_MONO}>trap &apos;rm -rf &quot;$tmp&quot;&apos; EXIT ERR</text>
              <text x="28" y="200" fill={C.muted} fontSize="7.9" fontFamily={FONT_SANS}>
                {isVi ? 'Ghi file tạm rồi đổi tên nguyên tử (mv).' : 'Write temp file, verify checksum, atomic mv.'}
              </text>
            </motion.g>

            <motion.g {...revealGroup(0.38, 3)}>
              <rect x="328" y="138" width="296" height="68" rx="6" fill={C.surface} stroke={C.borderSoft} strokeWidth="1.2" />
              <text x="340" y="155" fill={C.fg} fontSize="9.4" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Vận hành Timer không bão tải' : 'Cron / Timer Storm Prevention'}
              </text>
              <text x="340" y="172" fill={C.yellowText} fontSize="8.3" fontFamily={FONT_MONO}>timeout 300s · RandomizedDelaySec</text>
              <text x="340" y="187" fill={C.muted} fontSize="8.2" fontFamily={FONT_MONO}>logrotate · OnFailure=alert@%n</text>
              <text x="340" y="200" fill={C.muted} fontSize="7.9" fontFamily={FONT_SANS}>
                {isVi ? 'Chạy lặp N lần vẫn cho đúng 1 kết quả.' : 'Safe to re-run N times with identical outcome.'}
              </text>
            </motion.g>
          </>
        );
      }

      case 'do-docker-multistage': {
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Build Docker Multi-Stage & Runtime Bảo mật' : 'Multi-Stage Docker Build & Hardened Runtime'}
            </text>

            {/* Stage 1 builder */}
            <motion.g {...revealGroup(0.04)}>
              <rect x="16" y="40" width="214" height="118" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.35" />
              <text x="28" y="57" fill={C.fg} fontSize="9.4" fontFamily={FONT_MONO} fontWeight="700">Stage 1: builder</text>
              <text x="218" y="57" textAnchor="end" fill={C.redText} fontSize="8.3" fontFamily={FONT_MONO}>~850 MB</text>
              <rect x="28" y="66" width="190" height="22" rx="4" fill={C.surface} stroke={C.borderSoft} strokeWidth="1" />
              <text x="123" y="80.5" textAnchor="middle" fill={C.muted} fontSize="8.2" fontFamily={FONT_MONO}>SDK · gcc · pkg cache</text>
              <rect x="28" y="93" width="190" height="22" rx="4" fill={C.surface} stroke={C.borderSoft} strokeWidth="1" />
              <text x="123" y="107.5" textAnchor="middle" fill={C.fg} fontSize="8.2" fontFamily={FONT_MONO}>src + deps + unit tests</text>
              <rect x="28" y="120" width="190" height="22" rx="4" fill={C.primarySoft} stroke={C.primary} strokeWidth="1" />
              <text x="123" y="134.5" textAnchor="middle" fill={C.primary} fontSize="8.2" fontFamily={FONT_MONO} fontWeight="600">CGO_ENABLED=0 build /app</text>
              <text x="123" y="153" textAnchor="middle" fill={C.redText} fontSize="7.6" fontFamily={FONT_SANS}>
                {isVi ? 'Loại bỏ khỏi image cuối' : 'Discarded from final image'}
              </text>
            </motion.g>

            {/* COPY arrow */}
            <motion.line
              x1="231"
              y1="98"
              x2="288"
              y2="98"
              stroke={C.green}
              strokeWidth="1.8"
              markerEnd={`url(#${id}-green)`}
              {...drawPath(0.2, 0.25)}
            />
            <text x="260" y="88" textAnchor="middle" fill={C.greenText} fontSize="7.6" fontFamily={FONT_MONO} fontWeight="600">COPY</text>
            <text x="260" y="111" textAnchor="middle" fill={C.muted} fontSize="7.2" fontFamily={FONT_MONO}>--from</text>

            {/* Stage 2 runtime */}
            <motion.g {...revealGroup(0.14)}>
              <rect x="292" y="40" width="332" height="118" rx="7" fill={C.greenSoft} stroke={C.green} strokeWidth="1.4" />
              <text x="304" y="57" fill={C.greenText} fontSize="9.4" fontFamily={FONT_MONO} fontWeight="700">Stage 2: distroless / slim</text>
              <text x="612" y="57" textAnchor="end" fill={C.greenText} fontSize="8.3" fontFamily={FONT_MONO} fontWeight="700">~22 MB</text>

              <rect x="304" y="66" width="148" height="22" rx="4" fill={C.surface} stroke={C.green} strokeWidth="1" />
              <text x="378" y="80.5" textAnchor="middle" fill={C.fg} fontSize="8" fontFamily={FONT_MONO}>/app + ca-certificates</text>
              <rect x="462" y="66" width="150" height="22" rx="4" fill={C.surface} stroke={C.green} strokeWidth="1" />
              <text x="537" y="80.5" textAnchor="middle" fill={C.fg} fontSize="8" fontFamily={FONT_MONO}>USER 65532 (non-root)</text>

              <rect x="304" y="94" width="148" height="22" rx="4" fill={C.surface} stroke={C.green} strokeWidth="1" />
              <text x="378" y="108.5" textAnchor="middle" fill={C.fg} fontSize="8" fontFamily={FONT_MONO}>readOnlyRootFilesystem</text>
              <rect x="462" y="94" width="150" height="22" rx="4" fill={C.surface} stroke={C.green} strokeWidth="1" />
              <text x="537" y="108.5" textAnchor="middle" fill={C.fg} fontSize="8" fontFamily={FONT_MONO}>cap_drop: [ALL]</text>

              <rect x="304" y="124" width="308" height="24" rx="4" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.1" />
              <text x="458" y="139.5" textAnchor="middle" fill={C.yellowText} fontSize="8.2" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'Trivy CVE scan · SBOM · .dockerignore · no shell' : 'Trivy CVE scan · SBOM · .dockerignore · no shell'}
              </text>
            </motion.g>

            {/* Footprint bars */}
            <text x="16" y="178" fill={C.muted} fontSize="8.4" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'So sánh kích thước:' : 'Image footprint:'}
            </text>
            <motion.g {...revealGroup(0.28, 2)}>
              <rect x="134" y="168" width="400" height="14" rx="4" fill={C.redSoft} stroke={C.red} strokeWidth="1" />
              <text x="542" y="178.5" fill={C.redText} fontSize="8.3" fontFamily={FONT_MONO} fontWeight="600">850 MB (SDK)</text>
              <rect x="134" y="188" width="22" height="14" rx="4" fill={C.greenSoft} stroke={C.green} strokeWidth="1.2" />
              <text x="164" y="198.5" fill={C.greenText} fontSize="8.3" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? '22 MB (-97% bề mặt tấn công)' : '22 MB (-97% attack surface)'}
              </text>
            </motion.g>
          </>
        );
      }

      case 'do-k8s-core': {
        const pods = [
          { x: 244, name: 'Pod-1', status: 'Ready', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 372, name: 'Pod-2', status: 'Ready', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 500, name: 'Pod-3', status: 'Probe!', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Luồng Traffic & Workload Cốt lõi Kubernetes' : 'Kubernetes Core Workloads, Probes & Traffic'}
            </text>

            <motion.g {...revealGroup(0.03)}>
              <rect x="16" y="64" width="84" height="58" rx="6" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.4" />
              <text x="58" y="88" textAnchor="middle" fill={C.yellowText} fontSize="9.6" fontFamily={FONT_MONO} fontWeight="600">Ingress</text>
              <text x="58" y="104" textAnchor="middle" fill={C.muted} fontSize="7.9" fontFamily={FONT_MONO}>TLS · /api</text>
            </motion.g>
            <motion.line x1="101" y1="93" x2="120" y2="93" stroke={C.primary} strokeWidth="1.5" markerEnd={`url(#${id}-primary)`} {...drawPath(0.12, 0.2)} />

            <motion.g {...revealGroup(0.08)}>
              <rect x="122" y="64" width="88" height="58" rx="6" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.4" />
              <text x="166" y="88" textAnchor="middle" fill={C.primary} fontSize="9.6" fontFamily={FONT_MONO} fontWeight="600">Service</text>
              <text x="166" y="104" textAnchor="middle" fill={C.muted} fontSize="7.9" fontFamily={FONT_MONO}>ClusterIP</text>
            </motion.g>

            {/* Deployment / ReplicaSet box */}
            <motion.g {...revealGroup(0.12)}>
              <rect x="230" y="38" width="394" height="122" rx="8" fill={C.surface} stroke={C.border} strokeWidth="1.25" strokeDasharray="5 3" />
              <text x="242" y="52" fill={C.fg} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">
                Deployment → ReplicaSet (replicas: 3)
              </text>
            </motion.g>

            {/* Traffic distribution bus from Service to healthy Pods (skipping Pod-3) */}
            <motion.path
              d="M 211 93 L 220 93 L 220 62 L 429 62"
              fill="none"
              stroke={C.green}
              strokeWidth="1.4"
              {...drawPath(0.16, 0.24)}
            />
            <motion.line x1="301" y1="62" x2="301" y2="71" stroke={C.green} strokeWidth="1.4" markerEnd={`url(#${id}-green)`} {...drawPath(0.22, 0.14)} />
            <motion.line x1="429" y1="62" x2="429" y2="71" stroke={C.green} strokeWidth="1.4" markerEnd={`url(#${id}-green)`} {...drawPath(0.25, 0.14)} />
            <motion.line x1="429" y1="62" x2="557" y2="62" stroke={C.yellow} strokeWidth="1.25" strokeDasharray="3 3" {...drawPath(0.28, 0.16)} />
            <line x1="553" y1="58" x2="561" y2="66" stroke={C.red} strokeWidth="1.4" />
            <line x1="561" y1="58" x2="553" y2="66" stroke={C.red} strokeWidth="1.4" />

            {pods.map((p, i) => (
              <motion.g key={p.name} {...revealGroup(0.18 + i * 0.05)}>
                <rect x={p.x} y="73" width="114" height="67" rx="6" fill={p.fill} stroke={p.stroke} strokeWidth="1.35" />
                <text x={p.x + 10} y="88" fill={p.text} fontSize="9.2" fontFamily={FONT_MONO} fontWeight="700">{p.name}</text>
                <text x={p.x + 104} y="88" textAnchor="end" fill={p.text} fontSize="7.6" fontFamily={FONT_MONO} fontWeight="600">{p.status}</text>
                <text x={p.x + 10} y="103" fill={C.fg} fontSize="7.6" fontFamily={FONT_MONO}>ready · live · start</text>
                <text x={p.x + 10} y="117" fill={C.muted} fontSize="7.5" fontFamily={FONT_MONO}>req: 100m / 128Mi</text>
                <text x={p.x + 10} y="131" fill={C.muted} fontSize="7.5" fontFamily={FONT_MONO}>lim: 500m / 256Mi</text>
              </motion.g>
            ))}
            <text x="557" y="152" textAnchor="middle" fill={C.yellowText} fontSize="7.4" fontFamily={FONT_MONO}>
              {isVi ? 'tách khỏi Endpoints' : 'removed from Endpoints'}
            </text>

            {/* Bottom config / DNS row */}
            <motion.g {...revealGroup(0.32, 3)}>
              <rect x="16" y="172" width="194" height="32" rx="5" fill={C.redSoft} stroke={C.red} strokeWidth="1.15" />
              <text x="113" y="191.5" textAnchor="middle" fill={C.redText} fontSize="8.1" fontFamily={FONT_MONO} fontWeight="600">Exit 137 OOM · 143 SIGTERM</text>

              <rect x="230" y="172" width="122" height="32" rx="5" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1.15" />
              <text x="291" y="186" textAnchor="middle" fill={C.fg} fontSize="8.4" fontFamily={FONT_MONO} fontWeight="600">ConfigMap</text>
              <text x="291" y="198" textAnchor="middle" fill={C.muted} fontSize="7.3" fontFamily={FONT_MONO}>env · flags</text>

              <rect x="364" y="172" width="122" height="32" rx="5" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1.15" />
              <text x="425" y="186" textAnchor="middle" fill={C.fg} fontSize="8.4" fontFamily={FONT_MONO} fontWeight="600">Secret</text>
              <text x="425" y="198" textAnchor="middle" fill={C.muted} fontSize="7.3" fontFamily={FONT_MONO}>env / volume</text>

              <rect x="498" y="172" width="126" height="32" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.15" />
              <text x="561" y="186" textAnchor="middle" fill={C.primary} fontSize="8.4" fontFamily={FONT_MONO} fontWeight="600">CoreDNS</text>
              <text x="561" y="198" textAnchor="middle" fill={C.muted} fontSize="7.2" fontFamily={FONT_MONO}>svc.ns.svc.local</text>

              <line x1="291" y1="171" x2="291" y2="161" stroke={C.border} strokeWidth="1.2" strokeDasharray="3 2" />
              <line x1="425" y1="171" x2="425" y2="161" stroke={C.border} strokeWidth="1.2" strokeDasharray="3 2" />
            </motion.g>
          </>
        );
      }

      case 'do-k8s-gitops': {
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Vòng lặp GitOps: Git → Helm → Argo CD' : 'GitOps Pull Loop: Git → Helm → Argo CD'}
            </text>

            <motion.g {...revealGroup(0.03)}>
              <rect x="16" y="48" width="102" height="54" rx="6" fill={C.elevated} stroke={C.border} strokeWidth="1.35" />
              <text x="67" y="71" textAnchor="middle" fill={C.fg} fontSize="9.6" fontFamily={FONT_MONO} fontWeight="600">Git Repo</text>
              <text x="67" y="88" textAnchor="middle" fill={C.muted} fontSize="7.8" fontFamily={FONT_MONO}>desired state</text>
            </motion.g>
            <motion.line x1="119" y1="75" x2="140" y2="75" stroke={C.primary} strokeWidth="1.5" markerEnd={`url(#${id}-primary)`} {...drawPath(0.1, 0.2)} />

            <motion.g {...revealGroup(0.08)}>
              <rect x="142" y="48" width="108" height="54" rx="6" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.35" />
              <text x="196" y="71" textAnchor="middle" fill={C.primary} fontSize="9.6" fontFamily={FONT_MONO} fontWeight="600">Helm Chart</text>
              <text x="196" y="88" textAnchor="middle" fill={C.muted} fontSize="7.8" fontFamily={FONT_MONO}>values · lint</text>
            </motion.g>
            <motion.line x1="251" y1="75" x2="272" y2="75" stroke={C.primary} strokeWidth="1.5" markerEnd={`url(#${id}-primary)`} {...drawPath(0.16, 0.2)} />

            <motion.g {...revealGroup(0.13)}>
              <rect x="274" y="48" width="118" height="54" rx="6" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.5" />
              <text x="333" y="71" textAnchor="middle" fill={C.primary} fontSize="9.8" fontFamily={FONT_MONO} fontWeight="700">Argo CD</text>
              <text x="333" y="88" textAnchor="middle" fill={C.muted} fontSize="7.8" fontFamily={FONT_MONO}>reconcile loop</text>
            </motion.g>
            <motion.line x1="393" y1="75" x2="418" y2="75" stroke={C.green} strokeWidth="1.6" markerEnd={`url(#${id}-green)`} {...drawPath(0.22, 0.2)} />

            {/* K8s cluster box */}
            <motion.g {...revealGroup(0.18)}>
              <rect x="420" y="44" width="204" height="122" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.3" strokeDasharray="5 3" />
              <text x="432" y="60" fill={C.fg} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">K8s Cluster (Live)</text>
              <rect x="434" y="68" width="176" height="36" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.2" />
              <text x="522" y="84" textAnchor="middle" fill={C.greenText} fontSize="8.4" fontFamily={FONT_MONO} fontWeight="600">Deploy · HPA · PDB · RBAC</text>
              <text x="522" y="96.5" textAnchor="middle" fill={C.muted} fontSize="7.5" fontFamily={FONT_MONO}>Synced · Healthy</text>

              <rect x="434" y="114" width="176" height="38" rx="5" fill={C.redSoft} stroke={C.red} strokeWidth="1.2" />
              <text x="522" y="130" textAnchor="middle" fill={C.redText} fontSize="8.2" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'kubectl edit thủ công' : 'Manual kubectl edit'}
              </text>
              <text x="522" y="143" textAnchor="middle" fill={C.redText} fontSize="7.5" fontFamily={FONT_MONO}>OutOfSync / Drift!</text>
            </motion.g>

            {/* Reconcile feedback arrow */}
            <motion.path
              d="M 432 133 L 333 133 L 333 104"
              fill="none"
              stroke={C.yellow}
              strokeWidth="1.5"
              strokeDasharray="4 2"
              markerEnd={`url(#${id}-yellow)`}
              {...drawPath(0.3, 0.28)}
            />
            <text x="378" y="126" textAnchor="middle" fill={C.yellowText} fontSize="7.5" fontFamily={FONT_MONO} fontWeight="600">detect</text>

            {/* Bottom cards */}
            <motion.g {...revealGroup(0.34, 3)}>
              <rect x="16" y="122" width="170" height="44" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.2" />
              <text x="28" y="140" fill={C.greenText} fontSize="8.8" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Tự phục hồi (Self-Heal)' : 'Self-Heal Policy'}
              </text>
              <text x="28" y="156" fill={C.muted} fontSize="7.8" fontFamily={FONT_MONO}>
                {isVi ? 'ghi đè drift về Git SHA' : 'revert drift → Git SHA'}
              </text>

              <rect x="200" y="122" width="192" height="44" rx="6" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.2" />
              <text x="212" y="140" fill={C.yellowText} fontSize="8.8" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Chống prune & Rollback' : 'Prune Guard & Rollback'}
              </text>
              <text x="212" y="156" fill={C.muted} fontSize="7.8" fontFamily={FONT_MONO}>
                {isVi ? 'bảo vệ NS · git revert' : 'protect NS · git revert'}
              </text>
            </motion.g>

            <text x="320" y="198" textAnchor="middle" fill={C.muted} fontSize="8.5" fontFamily={FONT_MONO}>
              {isVi
                ? 'Pull-based: CI không giữ kubeconfig admin · Git là nguồn sự thật duy nhất'
                : 'Pull-based: CI holds zero cluster-admin creds · Git is the single source of truth'}
            </text>
          </>
        );
      }

      case 'do-cicd-dora': {
        const stages = [
          { x: 16, w: 98, top: '1. Build', sub: 'layer cache', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 130, w: 98, top: '2. Test', sub: 'unit · intg', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 244, w: 102, top: '3. Scan', sub: 'SAST · Trivy', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { x: 362, w: 114, top: '4. OIDC Push', sub: 'no static key', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 492, w: 132, top: '5. Canary', sub: '5 → 25 → 100%', fill: C.primarySoft, stroke: C.primary, text: C.primary },
        ];
        const dora = [
          { label: isVi ? 'Tần suất Deploy' : 'Deploy Freq', val: '≥ 1 / day' },
          { label: isVi ? 'Lead Time' : 'Lead Time', val: '< 1 hour' },
          { label: isVi ? 'Tỉ lệ lỗi' : 'Change Fail', val: '< 5%' },
          { label: 'MTTR', val: '< 1 hour' },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'CI/CD (OIDC + Canary) & Vòng đo DORA' : 'GitHub Actions CI/CD, OIDC, Canary & DORA'}
            </text>

            {stages.map((s, i) => (
              <motion.g key={s.top} {...revealGroup(i * 0.045)}>
                <rect x={s.x} y="46" width={s.w} height="48" rx="6" fill={s.fill} stroke={s.stroke} strokeWidth="1.35" />
                <text x={s.x + s.w / 2} y="66" textAnchor="middle" fill={s.text} fontSize="9.1" fontFamily={FONT_MONO} fontWeight="600">{s.top}</text>
                <text x={s.x + s.w / 2} y="82" textAnchor="middle" fill={C.muted} fontSize="7.8" fontFamily={FONT_MONO}>{s.sub}</text>
                {i < stages.length - 1 ? (
                  <motion.line
                    x1={s.x + s.w + 1}
                    y1="70"
                    x2={stages[i + 1].x - 2}
                    y2="70"
                    stroke={C.primary}
                    strokeWidth="1.45"
                    markerEnd={`url(#${id}-primary)`}
                    {...drawPath(0.12 + i * 0.04, 0.2)}
                  />
                ) : null}
              </motion.g>
            ))}

            {/* Canary auto-rollback */}
            <motion.g {...revealGroup(0.26, 2)}>
              <rect x="444" y="106" width="180" height="24" rx="5" fill={C.redSoft} stroke={C.red} strokeWidth="1.15" />
              <text x="534" y="121.5" textAnchor="middle" fill={C.redText} fontSize="8" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'lỗi > 1% → tự rollback' : 'err > 1% → auto-rollback'}
              </text>
              <line x1="558" y1="95" x2="558" y2="105" stroke={C.red} strokeWidth="1.3" markerEnd={`url(#${id}-red)`} />
            </motion.g>

            {/* DORA feedback band */}
            <motion.g {...revealGroup(0.32, 3)}>
              <rect x="16" y="142" width="608" height="64" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="28" y="158" fill={C.fg} fontSize="9.1" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Vòng phản hồi 4 chỉ số DORA (Elite target)' : 'DORA 4 Metrics Feedback Loop (Elite targets)'}
              </text>
              {dora.map((d, idx) => {
                const dx = 28 + idx * 149;
                return (
                  <g key={d.label}>
                    <rect x={dx} y="165" width="138" height="32" rx="5" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1" />
                    <text x={dx + 69} y="178" textAnchor="middle" fill={C.muted} fontSize="7.8" fontFamily={FONT_SANS}>{d.label}</text>
                    <text x={dx + 69} y="191.5" textAnchor="middle" fill={C.primary} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="700">{d.val}</text>
                  </g>
                );
              })}
            </motion.g>

            {/* Feedback arrow back to build */}
            <motion.path
              d="M 16 174 L 6 174 L 6 70 L 14 70"
              fill="none"
              stroke={C.green}
              strokeWidth="1.35"
              strokeDasharray="3 2"
              markerEnd={`url(#${id}-green)`}
              {...drawPath(0.38, 0.25)}
            />
          </>
        );
      }

      case 'do-terraform-state': {
        const steps = [
          { x: 16, w: 108, top: 'HCL Modules', sub: 'pinned ver', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 144, w: 104, top: 'PR plan', sub: 'blast radius', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { x: 268, w: 96, top: 'CI apply', sub: 'approved', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 384, w: 112, top: 'AWS Infra', sub: 'VPC · IAM · DB', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 516, w: 108, top: 'Drift Check', sub: 'import / moved', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Terraform: Module HCL, Remote State & Khóa' : 'Terraform HCL Modules, Remote State & Locking'}
            </text>

            {steps.map((s, i) => (
              <motion.g key={s.top} {...revealGroup(i * 0.045)}>
                <rect x={s.x} y="48" width={s.w} height="52" rx="6" fill={s.fill} stroke={s.stroke} strokeWidth="1.35" />
                <text x={s.x + s.w / 2} y="70" textAnchor="middle" fill={s.text} fontSize="9.2" fontFamily={FONT_MONO} fontWeight="600">{s.top}</text>
                <text x={s.x + s.w / 2} y="87" textAnchor="middle" fill={C.muted} fontSize="7.9" fontFamily={FONT_MONO}>{s.sub}</text>
                {i < steps.length - 1 ? (
                  <motion.line
                    x1={s.x + s.w + 1}
                    y1="74"
                    x2={steps[i + 1].x - 2}
                    y2="74"
                    stroke={C.primary}
                    strokeWidth="1.45"
                    markerEnd={`url(#${id}-primary)`}
                    {...drawPath(0.12 + i * 0.04, 0.2)}
                  />
                ) : null}
              </motion.g>
            ))}

            {/* Vertical links to remote backend */}
            <motion.line x1="196" y1="101" x2="196" y2="124" stroke={C.primary} strokeWidth="1.4" markerEnd={`url(#${id}-primary)`} markerStart={`url(#${id}-primary-bi)`} {...drawPath(0.24, 0.2)} />
            <motion.line x1="316" y1="101" x2="316" y2="124" stroke={C.yellow} strokeWidth="1.4" markerEnd={`url(#${id}-yellow)`} markerStart={`url(#${id}-primary-bi)`} {...drawPath(0.26, 0.2)} />

            <motion.g {...revealGroup(0.28, 3)}>
              <rect x="114" y="126" width="412" height="76" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" strokeDasharray="4 3" />
              <text x="320" y="143" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Remote Backend (mã hóa & versioning)' : 'Remote Backend (Encrypted & Versioned)'}
              </text>
              <rect x="130" y="152" width="182" height="38" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.2" />
              <text x="221" y="169" textAnchor="middle" fill={C.primary} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">S3 Remote State</text>
              <text x="221" y="182" textAnchor="middle" fill={C.muted} fontSize="7.4" fontFamily={FONT_MONO}>tfstate · SSE-KMS</text>

              <rect x="328" y="152" width="182" height="38" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.2" />
              <text x="419" y="169" textAnchor="middle" fill={C.yellowText} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">DynamoDB Lock</text>
              <text x="419" y="182" textAnchor="middle" fill={C.muted} fontSize="7.4" fontFamily={FONT_MONO}>LockID · no race</text>
            </motion.g>

            {/* Side guardrails */}
            <motion.g {...revealGroup(0.36, 2)}>
              <rect x="16" y="140" width="84" height="48" rx="5" fill={C.redSoft} stroke={C.red} strokeWidth="1.15" />
              <text x="58" y="160" textAnchor="middle" fill={C.redText} fontSize="7.8" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'Không sửa' : 'No console'}
              </text>
              <text x="58" y="174" textAnchor="middle" fill={C.muted} fontSize="7.4" fontFamily={FONT_SANS}>
                {isVi ? 'tay console' : 'click-ops'}
              </text>

              <rect x="540" y="140" width="84" height="48" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.15" />
              <text x="582" y="160" textAnchor="middle" fill={C.greenText} fontSize="7.8" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'Tách state' : 'Split state'}
              </text>
              <text x="582" y="174" textAnchor="middle" fill={C.muted} fontSize="7.4" fontFamily={FONT_SANS}>
                {isVi ? 'theo môi trường' : 'per env/tier'}
              </text>
            </motion.g>
          </>
        );
      }

      case 'do-ansible-packer': {
        const packer = [
          { x: 30, w: 102, top: 'Base OS', sub: 'Ubuntu AMI', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 152, w: 120, top: 'Provisioners', sub: 'CIS baseline', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { x: 292, w: 118, top: 'Golden AMI', sub: 'immutable tag', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 430, w: 180, top: 'ASG Replace', sub: '0 drift · fast rollback', fill: C.greenSoft, stroke: C.green, text: C.greenText },
        ];
        const ansible = [
          { x: 30, w: 102, top: 'Inventory', sub: 'hosts / tags', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 152, w: 120, top: 'Playbook / Role', sub: 'YAML + Jinja2', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { x: 292, w: 118, top: 'Handlers', sub: 'notify on diff', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { x: 430, w: 180, top: 'Target Fleet', sub: '--check · Vault · SSH', fill: C.elevated, stroke: C.border, text: C.fg },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Bất biến (Packer) vs Khả biến (Ansible)' : 'Immutable (Packer) vs Mutable (Ansible)'}
            </text>

            {/* Packer Lane */}
            <motion.g {...revealGroup(0.04)}>
              <rect x="16" y="38" width="608" height="74" rx="7" fill={C.surface} stroke={C.green} strokeWidth="1.25" />
              <text x="30" y="54" fill={C.greenText} fontSize="9.1" fontFamily={FONT_SANS} fontWeight="700">
                {isVi ? 'Packer — Pipeline Ảnh chuẩn Bất biến (Build once, Replace)' : 'Packer — Immutable Golden Image (Build once, Replace)'}
              </text>
              {packer.map((b, i) => (
                <g key={b.top}>
                  <rect x={b.x} y="62" width={b.w} height="40" rx="5" fill={b.fill} stroke={b.stroke} strokeWidth="1.2" />
                  <text x={b.x + b.w / 2} y="79" textAnchor="middle" fill={b.text} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">{b.top}</text>
                  <text x={b.x + b.w / 2} y="93" textAnchor="middle" fill={C.muted} fontSize="7.6" fontFamily={FONT_MONO}>{b.sub}</text>
                  {i < packer.length - 1 ? (
                    <line x1={b.x + b.w + 1} y1="82" x2={packer[i + 1].x - 2} y2="82" stroke={C.green} strokeWidth="1.4" markerEnd={`url(#${id}-green)`} />
                  ) : null}
                </g>
              ))}
            </motion.g>

            {/* Ansible Lane */}
            <motion.g {...revealGroup(0.18, 4)}>
              <rect x="16" y="128" width="608" height="76" rx="7" fill={C.surface} stroke={C.yellow} strokeWidth="1.25" />
              <text x="30" y="144" fill={C.yellowText} fontSize="9.1" fontFamily={FONT_SANS} fontWeight="700">
                {isVi ? 'Ansible — Cấu hình Idempotent Khả biến (Converge in place)' : 'Ansible — Idempotent Playbooks (Converge in place)'}
              </text>
              {ansible.map((b, i) => (
                <g key={b.top}>
                  <rect x={b.x} y="152" width={b.w} height="40" rx="5" fill={b.fill} stroke={b.stroke} strokeWidth="1.2" />
                  <text x={b.x + b.w / 2} y="169" textAnchor="middle" fill={b.text} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">{b.top}</text>
                  <text x={b.x + b.w / 2} y="183" textAnchor="middle" fill={C.muted} fontSize="7.6" fontFamily={FONT_MONO}>{b.sub}</text>
                  {i < ansible.length - 1 ? (
                    <line x1={b.x + b.w + 1} y1="172" x2={ansible[i + 1].x - 2} y2="172" stroke={C.yellow} strokeWidth="1.4" markerEnd={`url(#${id}-yellow)`} />
                  ) : null}
                </g>
              ))}
            </motion.g>
          </>
        );
      }

      case 'do-aws-vpc-iam': {
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'AWS VPC Multi-AZ, Public/Private & IAM Role' : 'Multi-AZ AWS VPC, Subnets & Least-Privilege IAM'}
            </text>

            <motion.g {...revealGroup(0.04)}>
              <rect x="16" y="36" width="454" height="170" rx="8" fill={C.surface} stroke={C.border} strokeWidth="1.3" strokeDasharray="5 3" />
              <text x="28" y="51" fill={C.primary} fontSize="8.7" fontFamily={FONT_MONO} fontWeight="700">VPC 10.0.0.0/16 · IGW</text>
              <text x="458" y="51" textAnchor="end" fill={C.muted} fontSize="7.8" fontFamily={FONT_MONO}>Route Tables</text>

              {/* AZ-a */}
              <rect x="28" y="58" width="206" height="138" rx="6" fill={C.bg} stroke={C.borderSoft} strokeWidth="1.15" />
              <text x="38" y="72" fill={C.fg} fontSize="8.3" fontFamily={FONT_MONO} fontWeight="600">AZ-a</text>
              <rect x="38" y="78" width="186" height="42" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.1" />
              <text x="46" y="92" fill={C.yellowText} fontSize="7.3" fontFamily={FONT_MONO}>Public Subnet</text>
              <rect x="46" y="97" width="80" height="18" rx="3" fill={C.surface} stroke={C.yellow} strokeWidth="0.9" />
              <text x="86" y="109" textAnchor="middle" fill={C.fg} fontSize="7.7" fontFamily={FONT_MONO} fontWeight="600">ALB</text>
              <rect x="136" y="97" width="80" height="18" rx="3" fill={C.surface} stroke={C.yellow} strokeWidth="0.9" />
              <text x="176" y="109" textAnchor="middle" fill={C.fg} fontSize="7.7" fontFamily={FONT_MONO} fontWeight="600">NAT GW</text>

              <rect x="38" y="128" width="186" height="60" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.1" />
              <text x="46" y="141" fill={C.primary} fontSize="7.3" fontFamily={FONT_MONO}>Private Subnet</text>
              <rect x="46" y="145" width="170" height="18" rx="3" fill={C.surface} stroke={C.primary} strokeWidth="0.9" />
              <text x="131" y="157" textAnchor="middle" fill={C.fg} fontSize="7.7" fontFamily={FONT_MONO}>ECS / EKS App</text>
              <rect x="46" y="166" width="170" height="18" rx="3" fill={C.surface} stroke={C.borderSoft} strokeWidth="0.9" />
              <text x="131" y="178" textAnchor="middle" fill={C.fg} fontSize="7.7" fontFamily={FONT_MONO}>RDS Primary</text>

              {/* AZ-b */}
              <rect x="252" y="58" width="206" height="138" rx="6" fill={C.bg} stroke={C.borderSoft} strokeWidth="1.15" />
              <text x="262" y="72" fill={C.fg} fontSize="8.3" fontFamily={FONT_MONO} fontWeight="600">AZ-b</text>
              <rect x="262" y="78" width="186" height="42" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.1" />
              <text x="270" y="92" fill={C.yellowText} fontSize="7.3" fontFamily={FONT_MONO}>Public Subnet</text>
              <rect x="270" y="97" width="80" height="18" rx="3" fill={C.surface} stroke={C.yellow} strokeWidth="0.9" />
              <text x="310" y="109" textAnchor="middle" fill={C.fg} fontSize="7.7" fontFamily={FONT_MONO} fontWeight="600">ALB</text>
              <rect x="360" y="97" width="80" height="18" rx="3" fill={C.surface} stroke={C.yellow} strokeWidth="0.9" />
              <text x="400" y="109" textAnchor="middle" fill={C.fg} fontSize="7.7" fontFamily={FONT_MONO} fontWeight="600">NAT GW</text>

              <rect x="262" y="128" width="186" height="60" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.1" />
              <text x="270" y="141" fill={C.primary} fontSize="7.3" fontFamily={FONT_MONO}>Private Subnet</text>
              <rect x="270" y="145" width="170" height="18" rx="3" fill={C.surface} stroke={C.primary} strokeWidth="0.9" />
              <text x="355" y="157" textAnchor="middle" fill={C.fg} fontSize="7.7" fontFamily={FONT_MONO}>ECS / EKS App</text>
              <rect x="270" y="166" width="170" height="18" rx="3" fill={C.surface} stroke={C.borderSoft} strokeWidth="0.9" />
              <text x="355" y="178" textAnchor="middle" fill={C.fg} fontSize="7.7" fontFamily={FONT_MONO}>RDS Standby</text>
            </motion.g>

            {/* Sync repl & ALB arrows */}
            <motion.line x1="86" y1="115" x2="86" y2="144" stroke={C.primary} strokeWidth="1.2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.2, 0.2)} />
            <motion.line x1="310" y1="115" x2="310" y2="144" stroke={C.primary} strokeWidth="1.2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.22, 0.2)} />
            <motion.line x1="217" y1="175" x2="269" y2="175" stroke={C.green} strokeWidth="1.3" strokeDasharray="3 2" markerEnd={`url(#${id}-green)`} {...drawPath(0.26, 0.2)} />

            {/* Right Governance Column */}
            <motion.g {...revealGroup(0.28, 3)}>
              <rect x="486" y="44" width="138" height="46" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.25" />
              <text x="555" y="63" textAnchor="middle" fill={C.greenText} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="700">IAM Role (STS)</text>
              <text x="555" y="79" textAnchor="middle" fill={C.muted} fontSize="7.5" fontFamily={FONT_SANS}>
                {isVi ? 'quyền tối thiểu' : 'least privilege'}
              </text>

              <rect x="486" y="102" width="138" height="46" rx="6" fill={C.elevated} stroke={C.border} strokeWidth="1.2" />
              <text x="555" y="121" textAnchor="middle" fill={C.fg} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">SG / NACL</text>
              <text x="555" y="137" textAnchor="middle" fill={C.muted} fontSize="7.5" fontFamily={FONT_SANS}>
                {isVi ? 'mặc định chặn' : 'deny by default'}
              </text>

              <rect x="486" y="160" width="138" height="46" rx="6" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.2" />
              <text x="555" y="179" textAnchor="middle" fill={C.yellowText} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">FinOps Guard</text>
              <text x="555" y="195" textAnchor="middle" fill={C.muted} fontSize="7.5" fontFamily={FONT_SANS}>VPCE · budgets</text>
            </motion.g>

            <motion.path
              d="M 485 67 L 474 67 L 474 154 L 442 154"
              fill="none"
              stroke={C.green}
              strokeWidth="1.25"
              strokeDasharray="3 2"
              markerEnd={`url(#${id}-green)`}
              {...drawPath(0.36, 0.25)}
            />
          </>
        );
      }

      case 'do-observability-otel': {
        const pillars = [
          { y: 44, top: 'Metrics', sub: 'Prometheus · PromQL', fill: C.greenSoft, stroke: C.green, text: C.greenText, marker: 'green' },
          { y: 94, top: 'Logs', sub: 'Loki · JSON struct', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText, marker: 'yellow' },
          { y: 144, top: 'Traces', sub: 'Tempo / Jaeger', fill: C.primarySoft, stroke: C.primary, text: C.primary, marker: 'primary' },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'OpenTelemetry: Metrics, Logs & Traces' : 'OpenTelemetry: Metrics, Logs & Traces Pipeline'}
            </text>

            <motion.g {...revealGroup(0.04)}>
              <rect x="16" y="64" width="114" height="104" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.4" />
              <text x="73" y="88" textAnchor="middle" fill={C.primary} fontSize="9.6" fontFamily={FONT_MONO} fontWeight="700">Service App</text>
              <text x="73" y="106" textAnchor="middle" fill={C.fg} fontSize="8.3" fontFamily={FONT_MONO}>+ OTel SDK</text>
              <rect x="26" y="116" width="94" height="18" rx="4" fill={C.surface} stroke={C.primary} strokeWidth="0.9" />
              <text x="73" y="128" textAnchor="middle" fill={C.muted} fontSize="7.4" fontFamily={FONT_MONO}>trace_id ctx</text>
              <text x="73" y="152" textAnchor="middle" fill={C.muted} fontSize="7.5" fontFamily={FONT_SANS}>Golden Signals</text>
            </motion.g>

            <motion.line x1="131" y1="116" x2="154" y2="116" stroke={C.primary} strokeWidth="1.6" markerEnd={`url(#${id}-primary)`} {...drawPath(0.14, 0.2)} />

            <motion.g {...revealGroup(0.1)}>
              <rect x="156" y="76" width="102" height="80" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.35" />
              <text x="207" y="104" textAnchor="middle" fill={C.fg} fontSize="9.1" fontFamily={FONT_MONO} fontWeight="700">OTel</text>
              <text x="207" y="118" textAnchor="middle" fill={C.fg} fontSize="9.1" fontFamily={FONT_MONO} fontWeight="700">Collector</text>
              <text x="207" y="138" textAnchor="middle" fill={C.muted} fontSize="7.4" fontFamily={FONT_MONO}>batch · redact</text>
            </motion.g>

            {pillars.map((p, i) => (
              <motion.g key={p.top} {...revealGroup(0.18 + i * 0.05)}>
                <motion.line
                  x1="259"
                  y1={100 + i * 16}
                  x2="288"
                  y2={p.y + 21}
                  stroke={p.stroke}
                  strokeWidth="1.45"
                  markerEnd={`url(#${id}-${p.marker})`}
                  {...drawPath(0.22 + i * 0.04, 0.22)}
                />
                <rect x="290" y={p.y} width="146" height="42" rx="6" fill={p.fill} stroke={p.stroke} strokeWidth="1.3" />
                <text x="363" y={p.y + 18} textAnchor="middle" fill={p.text} fontSize="9.4" fontFamily={FONT_MONO} fontWeight="700">{p.top}</text>
                <text x="363" y={p.y + 33} textAnchor="middle" fill={C.muted} fontSize="7.8" fontFamily={FONT_MONO}>{p.sub}</text>
                <motion.line
                  x1="437"
                  y1={p.y + 21}
                  x2="466"
                  y2={100 + i * 16}
                  stroke={p.stroke}
                  strokeWidth="1.35"
                  markerEnd={`url(#${id}-${p.marker})`}
                  {...drawPath(0.32 + i * 0.04, 0.22)}
                />
              </motion.g>
            ))}

            <motion.g {...revealGroup(0.3, 3)}>
              <rect x="468" y="54" width="156" height="122" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.35" />
              <text x="546" y="72" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_SANS} fontWeight="700">Grafana & Alerts</text>
              <rect x="480" y="80" width="132" height="26" rx="4" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1" />
              <text x="546" y="96.5" textAnchor="middle" fill={C.fg} fontSize="8" fontFamily={FONT_MONO}>RED / USE boards</text>
              <rect x="480" y="112" width="132" height="26" rx="4" fill={C.greenSoft} stroke={C.green} strokeWidth="1" />
              <text x="546" y="128.5" textAnchor="middle" fill={C.greenText} fontSize="8" fontFamily={FONT_MONO}>trace_id jump</text>
              <rect x="480" y="144" width="132" height="24" rx="4" fill={C.redSoft} stroke={C.red} strokeWidth="1" />
              <text x="546" y="159.5" textAnchor="middle" fill={C.redText} fontSize="8" fontFamily={FONT_MONO}>Alertmanager</text>
            </motion.g>

            <text x="320" y="206" textAnchor="middle" fill={C.muted} fontSize="8.3" fontFamily={FONT_MONO}>
              {isVi
                ? 'Giới hạn cardinality: cấm đặt user_id / request_id làm label Prometheus'
                : 'Cardinality hygiene: never put user_id / request_id in Prometheus labels'}
            </text>
          </>
        );
      }

      case 'do-sre-slo-incident': {
        const blocks = [
          { x: 16, w: 112, top: 'SLI / SLO', sub: '99.9% (43.8m/mo)', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 146, w: 148, top: 'Burn-Rate Alert', sub: '14.4× (1h) · 6× (6h)', fill: C.redSoft, stroke: C.red, text: C.redText },
          { x: 312, w: 146, top: 'Incident Cmd', sub: 'IC · Comms · Scribe', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { x: 476, w: 148, top: 'Postmortem', sub: 'blameless · actions', fill: C.primarySoft, stroke: C.primary, text: C.primary },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'SRE: Tốc độ đốt Budget → IC → Postmortem' : 'SRE: Error Budget Burn-Rate → IC → Postmortem'}
            </text>

            {blocks.map((b, i) => (
              <motion.g key={b.top} {...revealGroup(i * 0.05)}>
                <rect x={b.x} y="48" width={b.w} height="56" rx="6" fill={b.fill} stroke={b.stroke} strokeWidth="1.4" />
                <text x={b.x + b.w / 2} y="72" textAnchor="middle" fill={b.text} fontSize="9.3" fontFamily={FONT_MONO} fontWeight="700">{b.top}</text>
                <text x={b.x + b.w / 2} y="89" textAnchor="middle" fill={C.muted} fontSize="7.7" fontFamily={FONT_MONO}>{b.sub}</text>
                {i < blocks.length - 1 ? (
                  <motion.line
                    x1={b.x + b.w + 1}
                    y1="76"
                    x2={blocks[i + 1].x - 2}
                    y2="76"
                    stroke={i === 0 ? C.red : C.primary}
                    strokeWidth="1.5"
                    markerEnd={`url(#${id}-${i === 0 ? 'red' : 'primary'})`}
                    {...drawPath(0.14 + i * 0.05, 0.22)}
                  />
                ) : null}
              </motion.g>
            ))}

            {/* Multi-window error budget bar */}
            <motion.g {...revealGroup(0.28, 3)}>
              <rect x="16" y="122" width="608" height="84" rx="7" fill={C.surface} stroke={C.borderSoft} strokeWidth="1.2" />
              <text x="32" y="140" fill={C.fg} fontSize="9.2" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Ngân sách lỗi 30 ngày & Ngưỡng cảnh báo đa cửa sổ (Google SRE)' : '30-Day Error Budget & Multi-Window Burn Alerts (Google SRE)'}
              </text>

              <rect x="32" y="150" width="330" height="20" rx="4" fill={C.greenSoft} stroke={C.green} strokeWidth="1.15" />
              <rect x="366" y="150" width="120" height="20" rx="4" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.15" />
              <rect x="490" y="150" width="118" height="20" rx="4" fill={C.redSoft} stroke={C.red} strokeWidth="1.15" />

              <text x="197" y="163.5" textAnchor="middle" fill={C.greenText} fontSize="8.2" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'Ngân sách còn lại (ship)' : 'Remaining Budget (ship)'}
              </text>
              <text x="426" y="163.5" textAnchor="middle" fill={C.yellowText} fontSize="8" fontFamily={FONT_MONO} fontWeight="600">6× / 6h (Ticket)</text>
              <text x="549" y="163.5" textAnchor="middle" fill={C.redText} fontSize="8" fontFamily={FONT_MONO} fontWeight="600">14.4× / 1h (Page)</text>

              <text x="320" y="191" textAnchor="middle" fill={C.muted} fontSize="8.2" fontFamily={FONT_MONO}>
                {isVi
                  ? 'Kiểm thử khôi phục định kỳ: xác minh RPO / RTO thực tế trước sự cố'
                  : 'Chaos & DR drills: verify real RPO / RTO restore times before an outage'}
              </text>
            </motion.g>
          </>
        );
      }

      case 'do-devsecops-supply-chain': {
        const stages = [
          { x: 16, w: 86, top: 'Code + PR', sub: 'signed commit', fill: C.elevated, stroke: C.border, text: C.fg },
          { x: 120, w: 102, top: 'SAST / Trivy', sub: 'IaC · CVE', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { x: 240, w: 106, top: 'SBOM + Sign', sub: 'Cosign · SLSA', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { x: 364, w: 106, top: 'OPA Gate', sub: 'verify policy', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { x: 488, w: 136, top: 'Runtime', sub: 'K8s · audit log', fill: C.elevated, stroke: C.border, text: C.fg },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="304" y="20" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Chuỗi cung ứng DevSecOps & Xoay Secret' : 'DevSecOps Supply Chain & Secret Rotation'}
            </text>

            {stages.map((s, i) => (
              <motion.g key={s.top} {...revealGroup(i * 0.045)}>
                <rect x={s.x} y="48" width={s.w} height="52" rx="6" fill={s.fill} stroke={s.stroke} strokeWidth="1.35" />
                <text x={s.x + s.w / 2} y="70" textAnchor="middle" fill={s.text} fontSize="9" fontFamily={FONT_MONO} fontWeight="600">{s.top}</text>
                <text x={s.x + s.w / 2} y="87" textAnchor="middle" fill={C.muted} fontSize="7.7" fontFamily={FONT_MONO}>{s.sub}</text>
                {i < stages.length - 1 ? (
                  <motion.line
                    x1={s.x + s.w + 1}
                    y1="74"
                    x2={stages[i + 1].x - 2}
                    y2="74"
                    stroke={C.primary}
                    strokeWidth="1.45"
                    markerEnd={`url(#${id}-primary)`}
                    {...drawPath(0.12 + i * 0.04, 0.2)}
                  />
                ) : null}
              </motion.g>
            ))}

            {/* Bottom Secret Rotation Strip */}
            <motion.g {...revealGroup(0.28, 3)}>
              <rect x="16" y="124" width="608" height="80" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.2" strokeDasharray="4 3" />
              <text x="28" y="141" fill={C.fg} fontSize="9" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Quản lý & Xoay vòng Secret động (không hardcode trong Git)' : 'Dynamic Secret Management & Rotation (Zero Git Secrets)'}
              </text>

              <rect x="28" y="150" width="178" height="42" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.2" />
              <text x="117" y="168" textAnchor="middle" fill={C.primary} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="700">Vault / AWS KMS</text>
              <text x="117" y="182" textAnchor="middle" fill={C.muted} fontSize="7.5" fontFamily={FONT_MONO}>short TTL · dynamic</text>

              <line x1="207" y1="171" x2="230" y2="171" stroke={C.green} strokeWidth="1.4" markerEnd={`url(#${id}-green)`} />

              <rect x="232" y="150" width="176" height="42" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.2" />
              <text x="320" y="168" textAnchor="middle" fill={C.greenText} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="700">ESO / CSI Sync</text>
              <text x="320" y="182" textAnchor="middle" fill={C.muted} fontSize="7.5" fontFamily={FONT_MONO}>auto-rotate creds</text>

              <line x1="409" y1="171" x2="432" y2="171" stroke={C.red} strokeWidth="1.4" markerEnd={`url(#${id}-red)`} />

              <rect x="434" y="150" width="178" height="42" rx="5" fill={C.redSoft} stroke={C.red} strokeWidth="1.2" />
              <text x="523" y="168" textAnchor="middle" fill={C.redText} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="700">
                {isVi ? 'Quy trình lộ Key' : 'Leak Response'}
              </text>
              <text x="523" y="182" textAnchor="middle" fill={C.muted} fontSize="7.5" fontFamily={FONT_MONO}>revoke → rotate → audit</text>
            </motion.g>

            {/* Arrow feeding rotated creds up to Runtime */}
            <motion.path
              d="M 320 149 L 320 113 L 556 113 L 556 102"
              fill="none"
              stroke={C.green}
              strokeWidth="1.35"
              strokeDasharray="3 2"
              markerEnd={`url(#${id}-green)`}
              {...drawPath(0.34, 0.28)}
            />
          </>
        );
      }

      case 'do-capstone-mock-clock':
      default: {
        const cx = 128;
        const cy = 118;
        const segments = [
          { start: 0, end: 5, fill: C.elevated, stroke: C.border, time: '00–05m', dur: '5m', label: isVi ? 'Triage — Phân loại & SLO' : 'Triage — Scope & SLO impact' },
          { start: 5, end: 15, fill: C.yellowSoft, stroke: C.yellow, time: '05–15m', dur: '10m', label: isVi ? 'Inspect — Logs, Metrics, Diff' : 'Inspect — Logs, metrics, diff' },
          { start: 15, end: 30, fill: C.primary, stroke: C.primary, time: '15–30m', dur: '15m', label: isVi ? 'Fix — Rollback hoặc Hotfix' : 'Fix — Rollback or patch' },
          { start: 30, end: 38, fill: C.greenSoft, stroke: C.green, time: '30–38m', dur: '8m', label: isVi ? 'Verify — Probes & Error rate' : 'Verify — Probes & error rate' },
          { start: 38, end: 45, fill: C.yellow, stroke: C.yellow, time: '38–45m', dur: '7m', label: isVi ? 'Postmortem — Hành động ngừa' : 'Postmortem — Follow-up actions' },
        ];
        const ticks = [
          { m: 0, label: '0m' },
          { m: 5, label: '5m' },
          { m: 15, label: '15m' },
          { m: 30, label: '30m' },
          { m: 38, label: '38m' },
        ];
        return (
          <>
            <text x="304" y="21" textAnchor="middle" fill={C.muted} fontSize="11.2" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Đồng hồ Mock Sự cố DevOps / SRE (45 phút)' : '45-Minute DevOps / SRE Mock Incident Clock'}
            </text>
            {segments.map((seg, i) => (
              <motion.path
                key={seg.time}
                d={donutArcPath(cx, cy, 66, 42, seg.start, seg.end, 45)}
                fill={seg.fill}
                stroke={C.bg}
                strokeWidth="2"
                {...revealGroup(0.05 + i * 0.06, 0)}
              />
            ))}
            <text x={cx} y={cy + 2} textAnchor="middle" fill={C.fg} fontSize="19" fontFamily={FONT_MONO} fontWeight="700">45m</text>
            <text x={cx} y={cy + 17} textAnchor="middle" fill={C.muted} fontSize="9.2" fontFamily={FONT_MONO}>MOCK</text>

            {ticks.map((t) => {
              const rad = ((t.m / 45) * 360 - 90) * (Math.PI / 180);
              const tx = cx + 80 * Math.cos(rad);
              const ty = cy + 80 * Math.sin(rad) + 3.5;
              return (
                <text key={t.label} x={tx} y={ty} textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_MONO} fontWeight="600">
                  {t.label}
                </text>
              );
            })}

            {segments.map((seg, i) => {
              const y = 44 + i * 30;
              return (
                <motion.g key={seg.time} {...revealGroup(0.14 + i * 0.05, 3)}>
                  <rect x="266" y={y} width="356" height="25" rx="5" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1" />
                  <circle cx="280" cy={y + 12.5} r="4.5" fill={seg.fill} stroke={seg.stroke} strokeWidth="1.2" />
                  <text x="294" y={y + 16} fill={C.muted} fontSize="9.4" fontFamily={FONT_MONO} fontWeight="600">{seg.time}</text>
                  <text x="348" y={y + 16} fill={C.fg} fontSize="9.8" fontFamily={FONT_SANS} fontWeight="500">{seg.label}</text>
                  <text x="610" y={y + 16} textAnchor="end" fill={C.muted} fontSize="8.8" fontFamily={FONT_MONO} fontWeight="600">{seg.dur}</text>
                </motion.g>
              );
            })}
            <text x="444" y="209" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_SANS}>
              {isVi
                ? 'Nói rõ giả thuyết, lệnh kiểm tra & tác động trước khi chạy'
                : 'Narrate hypotheses, blast radius & commands before executing'}
            </text>
          </>
        );
      }
    }
  };

  return (
    <div className="relative w-full">
      <svg
        key={`${sceneKey}-${replayKey}`}
        viewBox="0 0 640 220"
        className="h-auto w-full rounded-md border border-border bg-background"
        role="img"
        aria-label={labelText}
      >
        <title>{labelText}</title>
        <desc>{descText}</desc>
        {renderScene()}
      </svg>

      {!prefersReduced ? (
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          aria-label={isVi ? 'Phát lại hoạt ảnh sơ đồ' : 'Replay diagram animation'}
          title={isVi ? 'Phát lại' : 'Replay'}
          className="absolute right-2 top-2 inline-flex min-h-[32px] min-w-[32px] max-lg:min-h-[44px] max-lg:min-w-[44px] items-center justify-center rounded-md border border-border bg-surface/90 text-muted-foreground backdrop-blur-sm transition-colors hover:border-border-strong hover:text-foreground focus-ring"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
