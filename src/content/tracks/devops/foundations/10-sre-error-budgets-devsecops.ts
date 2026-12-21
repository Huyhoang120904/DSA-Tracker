import type { FoundationTopic } from '@/content/schema';

export const sreErrorBudgetsDevsecops: FoundationTopic = {
  id: 'devops-f-sre-devsecops',
  order: 10,
  readMinutes: 26,
  shortTitle: {
    vi: 'SRE, SLO & DevSecOps',
    en: 'SRE, SLO & DevSecOps',
  },
  badge: {
    vi: 'Nền tảng 10 · SRE & Sec',
    en: 'Foundation 10 · SRE & Sec',
  },
  title: {
    vi: 'SRE & Chuỗi Cung Ứng DevSecOps: Error Budgets, Burn Rate, DR, Vault, Cosign & OPA',
    en: 'SRE & Supply-Chain DevSecOps: Error Budgets, Burn Rate, DR, Vault, Cosign & OPA',
  },
  summary: {
    vi: 'Chốt lại nền tảng vận hành production: lượng hóa độ tin cậy bằng SLI/SLO và error budget burn-rate (14.4× / 6×), điều phối sự cố bình tĩnh với Incident Command + postmortem không đổ lỗi + diễn tập DR, và khóa kín chuỗi cung ứng phần mềm bằng Vault, Trivy, SBOM, Cosign (SLSA) và OPA.',
    en: 'Close the production readiness loop: quantify reliability with SLIs, SLOs, and multi-window burn-rate alerts (14.4× / 6×), run calm Incident Command with blameless postmortems and real DR restore drills, and lock down the software supply chain with Vault, Trivy, SBOMs, Cosign (SLSA), and OPA.',
  },
  whyItMatters: {
    vi: '100% uptime là mục tiêu sai về kinh tế vì ngăn team phát triển tính năng mới và tiêu tốn chi phí vô hạn. Error budget cân bằng tốc độ và độ ổn định bằng toán học. Song song đó, một secret bị lộ trong Git hoặc container chưa ký/chưa quét có thể biến cả chuỗi CI/CD thành kênh phát tán mã độc vào production.',
    en: 'Chasing 100% availability stalls product velocity and burns infinite spend, while error budgets balance risk mathematically. Meanwhile, one committed secret or unsigned container image lets attackers turn your own CI/CD pipeline into a production malware delivery channel.',
  },
  concepts: [
    {
      heading: {
        vi: 'SLI, SLO, SLA & Toán học Ngân sách Lỗi (Error Budget)',
        en: 'SLIs, SLOs, SLAs & Error Budget Math',
      },
      explanation: {
        vi: '**SLI** là tỷ lệ đo thực tế trải nghiệm người dùng (ví dụ: tỷ lệ request hợp lệ trả `< 300 ms` và không lỗi 5xx). **SLO** là mục tiêu nội bộ trong 30 ngày (ví dụ `99.9%` → `43.8 phút` lỗi tối đa). **SLA** là cam kết pháp lý/đền bù với khách hàng, luôn đặt **lỏng hơn** SLO nội bộ để có vùng đệm hành động trước khi bị phạt tiền.',
        en: '**SLI** measures real user experience (e.g., valid requests returning non-5xx under `300 ms`). **SLO** sets your internal 30-day target (`99.9%` = `43.8m` monthly error budget). **SLA** is the external legal contract — always looser than the SLO so teams intervene before breaching penalties.',
      },
      bullets: [
        {
          vi: 'Cảnh báo đa cửa sổ (Google SRE Multi-Window Burn Rate): **14.4× trong 1h** (tiêu thụ 2% budget/giờ, hết budget sau ~50h) → **Page khẩn cấp** kèm cửa sổ ngắn `5m` xác nhận lỗi vẫn đang diễn ra; **6× trong 6h** (5% budget) → **Ticket**; ngăn báo động giả và không bỏ lọt rò rỉ chậm.',
          en: 'Multi-window burn-rate alerts (Google SRE): **14.4× burn** (`2%` budget in `1h`, guarded by a `5m` short window) triggers a **Page**; **6× burn** (`5%` in `6h`, `30m` short window) files a **Ticket**. Eliminates both flaky blips and silent slow leaks.',
        },
        {
          vi: 'Chính sách error budget có hiệu lực thật: Khi budget tháng còn dương, ưu tiên ra mắt tính năng; khi **âm (exhausted)**, tạm dừng release không khẩn cấp và dồn sprint cho độ tin cậy, test và rollback.',
          en: 'Error budget policy: positive budget approves normal feature velocity; **exhausted budget** pauses risky launches to fund reliability work, retries, and test coverage until health recovers.',
        },
        {
          vi: 'Mỗi thêm "một số 9" đắt gấp ~10 lần: Từ `99.9%` (`43.8m/mo`) lên `99.99%` (`4.38m/mo`) đòi hỏi multi-region active-active, tự động failover và zero manual intervention.',
          en: 'Every extra nine multiplies architectural cost and complexity roughly 10×: jumping from `99.9%` (`43.8m/mo`) to `99.99%` (`4.38m/mo`) eliminates human failover from the critical path.',
        },
      ],
    },
    {
      heading: {
        vi: 'Incident Command, Blameless Postmortem & Diễn tập Khôi phục (DR)',
        en: 'Incident Command, Blameless Postmortems & Real DR Drills',
      },
      explanation: {
        vi: 'Khi SEV1 nổ ra, kẻ thù lớn nhất là hỗn loạn thông tin (10 người cùng sửa DB, không ai báo khách hàng). Phân vai rõ ràng theo **Incident Command** — **IC** (điều phối, không tự gõ lệnh), **Operations** (sửa hệ thống), **Comms** (cập nhật status page), **Scribe** (ghi timeline). Sau sự cố, viết **blameless postmortem** tập trung vào lỗ hổng hệ thống chứ không truy lỗi cá nhân.',
        en: 'During SEV1 outages, chaos multiplies blast radius faster than the bug itself. Separate responsibilities via **Incident Command**: **IC** (coordinates, never types fixes), **Ops** (mitigates), **Comms** (updates stakeholders), and **Scribe** (records timeline). Follow up with a **blameless postmortem** targeting systemic guardrails, never individual blame.',
      },
      bullets: [
        {
          vi: 'Giảm thiểu trước, điều tra gốc sau: Ưu tiên **rollback / failover / rate-limit** để cầm máu SLO trước khi tốn 1 giờ mổ xẻ vì sao bug xảy ra.',
          en: 'Mitigate first, root-cause second: roll back, drain a bad zone, or flip a kill-switch to stop customer bleeding before chasing deep root cause.',
        },
        {
          vi: 'Action items phải cụ thể, có owner & hạn chót: Tránh câu vô nghĩa như "cẩn thận hơn khi review PR"; thay bằng "thêm rule `OPA`/CI chặn `maxUnavailable: 100%` kèm test tự động".',
          en: 'Write concrete, assigned, time-bound action items: never "be more careful"; add automated gates, alerts, or tests that make the failure class structurally impossible.',
        },
        {
          vi: 'Backup chưa từng restore = không có backup: Luôn đo thực tế **RPO** (mất tối đa bao nhiêu phút dữ liệu) và **RTO** (mất bao lâu đứng dậy lại) bằng bài tập restore định kỳ sang môi trường sạch.',
          en: 'Untested backups are illusions: schedule regular automated **restore drills** into isolated environments to prove your actual **RPO** (data loss window) and **RTO** (recovery duration).',
        },
      ],
    },
    {
      heading: {
        vi: 'Quản lý Secret Động (Vault / Secrets Manager / ESO) & Xoay Vòng',
        en: 'Dynamic Secrets (Vault, KMS, ESO) & Incident Rotation',
      },
      explanation: {
        vi: 'Kubernetes `Secret` mặc định chỉ mã hóa **Base64** (không phải encryption!) và nằm plaintext trong etcd nếu không bật KMS encryption-at-rest. Giải pháp production là lưu secret tập trung tại **Vault** hoặc **AWS Secrets Manager**, đồng bộ qua **External Secrets Operator (ESO)** hoặc CSI driver, và cấp chứng thực DB động ngắn hạn (TTL tính bằng giờ).',
        en: 'Default Kubernetes `Secret` objects are merely **Base64-encoded**, not encrypted. Store secrets centrally in **HashiCorp Vault** or **AWS Secrets Manager**, sync them via **External Secrets Operator (ESO)** or CSI mounts, and prefer short-lived dynamic leases that auto-expire.',
      },
      bullets: [
        {
          vi: 'Xoay vòng tự động (Zero-downtime rotation): Thiết kế ứng dụng hỗ trợ đọc hai phiên bản credential (old + new) trong cửa sổ chuyển tiếp để rotate key không rớt request.',
          en: 'Support dual-key overlap windows so scheduled or emergency rotations switch active database/API credentials with zero dropped requests.',
        },
        {
          vi: 'Xử lý lộ key trong Git history: **Xóa commit không đủ!** Bước (1) **revoke & rotate key ngay lập tức**, (2) rà soát audit log xem có truy cập trái phép không, (3) mới dọn lịch sử Git (`git filter-repo`) và bật pre-commit/push secret scanning.',
          en: 'When a secret hits Git history, **amending the commit is useless**: (1) **revoke & rotate immediately**, (2) inspect audit logs for unauthorized use, (3) purge history (`git filter-repo`) and enforce secret scanning.',
        },
        {
          vi: 'Cấm truyền secret qua biến CLI/URL query: Dễ bị lưu lại trong shell history, `ps aux`, hay nginx access logs — dùng file mount tạm quyền `0400` hoặc stdin/env bảo vệ.',
          en: 'Keep secrets out of command arguments and query strings where `ps`, shell history, and proxy access logs leak them; mount restricted `0400` files or memory-backed secrets.',
        },
      ],
    },
    {
      heading: {
        vi: 'Bảo mật Chuỗi Cung Ứng: Trivy, SBOM, Cosign (SLSA) & Cổng OPA',
        en: 'Supply-Chain DevSecOps: Trivy, SBOM, Cosign (SLSA) & OPA Admission Gate',
      },
      explanation: {
        vi: 'Dù ứng dụng không có bug logic, một gói dependency độc hại hoặc image chưa xác thực vẫn xuyên thủng production. Phòng thủ chuỗi cung ứng gồm bốn chốt nối tiếp nhau: (1) **SAST/IaC/CVE scan** (Trivy), (2) xuất **SBOM** (CycloneDX/SPDX) để biết ngay thư viện nào dính CVE zero-day, (3) **ký image keyless bằng Cosign/Sigstore** (provenance chuẩn SLSA), và (4) **OPA Gatekeeper / Kyverno** chặn image chưa ký hoặc chạy root ngay tại cổng admission của Kubernetes.',
        en: 'Supply-chain hardening chains four automated gates: (1) **Trivy** scans code, IaC, and container CVEs; (2) **SBOM** generation (CycloneDX/SPDX) catalogs exact components for rapid zero-day triage; (3) **Cosign / Sigstore** signs images keyless with SLSA provenance; and (4) **OPA / Kyverno** rejects unsigned or root containers right at Kubernetes admission.',
      },
      bullets: [
        {
          vi: 'Quét có bộ lọc giảm nhiễu: Chặn build CI trên CVE mức `CRITICAL`/`HIGH` **đã có bản vá (`--ignore-unfixed`)** kèm danh sách ngoại lệ có ngày hết hạn rõ ràng để không làm đóng băng phát triển.',
          en: 'Gate CI on `CRITICAL`/`HIGH` **fixable** CVEs (`--ignore-unfixed`) with time-boxed exception entries so teams patch real risks without stalling delivery on unpatched base noise.',
        },
        {
          vi: 'Cosign keyless + Rekor transparency log: Dùng danh tính OIDC ngắn hạn của GitHub Actions để ký artifact mà không cần cất giữ private signing key.',
          en: 'Sigstore Cosign signs OCI digests using ephemeral CI OIDC identities anchored in the immutable Rekor log — zero long-lived signing keys to protect.',
        },
        {
          vi: 'Policy-as-Code (Rego / OPA): Khóa chặt chuẩn bảo mật cụm (`privileged: false`, `runAsNonRoot: true`, chỉ cho phép registry nội bộ và image đã có chữ ký Cosign) thành code có unit test.',
          en: 'Encode cluster guardrails in **OPA/Rego** or Kyverno (deny `privileged`, require `runAsNonRoot`, enforce signed internal-registry digests) with CI unit tests.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Chặn **100% `kubectl apply` image chưa ký** hoặc tag `:latest` trên production bằng OPA/Kyverno — defense-in-depth luôn mạnh hơn quy ước miệng.',
      en: 'Enforce signed immutable digests (`@sha256:...`) and block `:latest` or privileged pods via admission controllers rather than wiki conventions.',
    },
    {
      vi: 'Gắn `Page` chỉ với **multi-window burn-rate alerts** (`14.4× / 1h` + `5m` short window); giữ SLO nội bộ chặt hơn SLA để team luôn có không gian phản ứng trước khi mất tiền phạt.',
      en: 'Page strictly on **multi-window burn-rate alerts** (`14.4× / 1h` paired with `5m` short window) and set internal SLOs tighter than contractual SLAs.',
    },
    {
      vi: 'Khi nghi ngờ rò rỉ secret, luôn **revoke & rotate trước tiên** trong vòng vài phút — đừng bao giờ coi `git push --force` xóa file là đã xử lý xong sự cố.',
      en: 'On any suspected secret leak, **revoke and rotate first** — deleting the string from Git history never un-reads a token once pushed.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Mức SLO (30 ngày)', en: '30-Day SLO Target' },
      { vi: 'Error Budget / tháng', en: 'Monthly Error Budget' },
      { vi: 'Định tuyến Alert đề xuất', en: 'Recommended Alert Tier' },
    ],
    rows: [
      {
        label: '99.9% (Three nines)',
        metric: '43.8 min downtime',
        note: {
          vi: 'Phù hợp phần lớn ứng dụng B2B/SaaS chuẩn trên 1 region Multi-AZ.',
          en: 'Sweet spot for single-region Multi-AZ SaaS APIs balancing cost and uptime.',
        },
      },
      {
        label: '99.95%',
        metric: '21.9 min downtime',
        note: {
          vi: 'Đòi hỏi tự động canary rollback, PDB chuẩn và trực on-call phản hồi < 15 phút.',
          en: 'Requires automated rollback, solid PDBs, and < 15-minute on-call response.',
        },
      },
      {
        label: '99.99% (Four nines)',
        metric: '4.38 min downtime',
        note: {
          vi: 'Yêu cầu kiến trúc multi-region, failover tự động không chờ người; chi phí tăng vọt.',
          en: 'Demands automated multi-region failover with zero human steps; steep infra cost.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Multi-Window Burn-Rate Alert (14.4× Page) + Verify Cosign Keyless',
        en: 'Google SRE 14.4× Burn-Rate Alert Rule & Cosign Verification',
      },
      complexity: 'Production Ready',
      code: `# Prometheus multi-window fast-burn alert (SLO = 99.9%, budget = 0.001)
- alert: ErrorBudgetFastBurn
  expr: |
    (sli:error_ratio:rate1h > (14.4 * 0.001))
    and
    (sli:error_ratio:rate5m > (14.4 * 0.001))
  labels:
    severity: page
  annotations:
    summary: "Burning >2% of 30d error budget in 1h"
    runbook_url: "https://runbooks.internal/error-budget-burn"

# Verify keyless signed container digest before prod rollout
cosign verify \\
  --certificate-identity-regexp '^https://github.com/acme/' \\
  --certificate-oidc-issuer 'https://token.actions.githubusercontent.com' \\
  ghcr.io/acme/api@sha256:REPLACE_WITH_DIGEST`,
      explanation: {
        vi: 'Cặp cửa sổ `1h` + `5m` đảm bảo lỗi vừa đủ lớn vừa vẫn còn đang cháy (hết báo động giả sau khi tự lành); lệnh `cosign verify` kiểm tra đúng workflow GitHub của công ty đã ký digest đó.',
        en: 'Pairing `1h` and `5m` windows prevents post-recovery phantom pages, while `cosign verify` cryptographically proves the image digest originated from your authorized GitHub workflow.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Viết cảnh báo `error_rate > 1%` một cửa sổ phẳng mà không gắn error budget hay cửa sổ ngắn xác nhận, làm bùng nổ page lúc lỗi đã tự hết từ 20 phút trước.',
      en: 'Using static single-window alerts without burn-rate math and short recovery windows floods on-call with stale pages long after brief spikes resolve.',
    },
    {
      vi: 'Tổ chức postmortem biến thành phiên thẩm vấn đổ lỗi ("ai bấm nhầm nút deploy?") khiến kỹ sư giấu thông tin lỗi và lặp lại sự cố nặng hơn lần sau.',
      en: 'Blameful postmortems teach engineers to hide mistakes rather than report near-misses, destroying organizational learning and safety.',
    },
    {
      vi: 'Lưu bản backup S3/RDS tự động suốt nhiều năm nhưng **chưa từng thử khôi phục một lần**, đến sự cố thật mới phát hiện thiếu KMS key hoặc dump hỏng.',
      en: 'Running automated backups for years without a single restore drill conceals broken encryption keys, missing WAL segments, or corrupt dumps until disaster strikes.',
    },
    {
      vi: 'Quét Trivy và sinh SBOM đầy đủ trên CI nhưng **bỏ quên cổng OPA/admission** trên cluster, để container lỗi vẫn được `kubectl apply` thẳng vào production.',
      en: 'Generating Trivy reports and SBOMs in CI without enforcing admission policy in Kubernetes leaves manual `kubectl` or compromised images bypassing security checks.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f10-q1',
      question: {
        vi: 'Dịch vụ có SLO 30 ngày là `99.9%`. Error budget một tháng là bao nhiêu phút, và vì sao cảnh báo `14.4× burn rate` trong 1h lại cần thêm điều kiện cửa sổ ngắn `5m`?',
        en: 'For a `99.9%` 30-day SLO, how much monthly error budget do you have, and why does a `14.4× / 1h` alert also check a `5m` window?',
      },
      answer: {
        vi: 'Ngân sách lỗi `0.1% × 43,200 phút = 43.2 phút/tháng` (≈ `43.8m` theo 30.4 ngày). Cửa sổ ngắn `5m` đảm bảo **sự cố vẫn đang diễn ra ngay lúc này**, tránh đánh thức kỹ sư vì một đỉnh lỗi đã tự hồi phục trước đó 30 phút.',
        en: 'Budget is `0.1% × 43,200 min = 43.2 min/month` (`~43.8m` over 30.4d). The short `5m` window confirms the incident is **still actively burning** so responders are not woken after a resolved blip.',
      },
    },
    {
      id: 'do-f10-q2',
      question: {
        vi: 'Một API key sản xuất vô tình bị push lên nhánh public trên GitHub 10 phút trước. Thứ tự hành động bắt buộc là gì?',
        en: 'A production API key was accidentally pushed to a public GitHub repo 10 minutes ago. What is the exact sequence of actions?',
      },
      answer: {
        vi: 'Coi như key **đã bị lộ ngay lập tức**: (1) **revoke & rotate** key mới trên cloud/nhà cung cấp trước, (2) kiểm tra audit logs phát hiện truy cập lạ, (3) dọn lịch sử Git (`git filter-repo`) và cập nhật secret manager, (4) bật pre-commit/push secret scanner + chuyển sang OIDC.',
        en: 'Assume immediate compromise: (1) **revoke and rotate** the credential immediately, (2) audit access logs for misuse, (3) rewrite Git history (`git filter-repo`) and update Secrets Manager, (4) enable push-protection scanning and migrate to OIDC.',
      },
    },
    {
      id: 'do-f10-q3',
      question: {
        vi: 'Sự khác nhau giữa vai trò của **SBOM**, **Cosign** và **OPA Gatekeeper** trong chuỗi cung ứng phần mềm là gì?',
        en: 'How do **SBOM**, **Cosign**, and **OPA Gatekeeper** complement each other across software supply-chain security?',
      },
      answer: {
        vi: '**SBOM** liệt kê toàn bộ thư viện/phiên bản bên trong image (tìm nhanh ảnh hưởng zero-day), **Cosign** ký mật mã chứng minh artifact thật từ đúng pipeline tin cậy, còn **OPA Gatekeeper** đứng chặn ở cổng admission Kubernetes để từ chối image chưa ký hoặc cấu hình không an toàn.',
        en: '**SBOM** inventories every package inside the artifact for rapid vulnerability lookup, **Cosign** cryptographically attests build origin, and **OPA Gatekeeper** enforces admission policy blocking unsigned or insecure pods before scheduling.',
      },
    },
    {
      id: 'do-f10-q4',
      question: {
        vi: 'Tại sao **Incident Commander (IC)** trong sự cố SEV1 không nên tự mình gõ lệnh khôi phục database?',
        en: 'Why should the **Incident Commander (IC)** avoid running recovery commands directly during a SEV1 outage?',
      },
      answer: {
        vi: 'Khi vừa gõ CLI vừa phải quản lý bức tranh lớn, IC bị **tunnel vision** (cuốn sâu vào một giả thuyết sai), bỏ sót cập nhật status page, quên phân vai kiểm tra blast radius và mất khả năng giữ tiến độ tổng thể.',
        en: 'Debugging hands-on induces **tunnel vision**: an IC lost inside terminal logs stops coordinating tracks, forgets stakeholder updates, misses parallel hypotheses, and loses situational awareness.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Google SRE Workbook — Alerting on SLOs',
      authorOrSource: 'sre.google',
      kind: 'book',
      url: 'https://sre.google/workbook/table-of-contents/',
      sectionHint: {
        vi: 'Đọc chương 2 (Implementing SLOs) và chương 5 (Alerting on SLOs — multi-window burn rate)',
        en: 'Read Ch. 2 (Implementing SLOs) and Ch. 5 (Multi-window burn-rate alerts)',
      },
      whyRead: {
        vi: 'Nguồn gốc của bảng hệ số 14.4× / 6× / 3× chuẩn ngành để loại bỏ báo động rác.',
        en: 'Exact derivation of the industry-standard 14.4× / 6× / 3× multi-window burn-rate thresholds.',
      },
      estimatedTime: '30 min',
      level: 'core',
    },
    {
      title: 'PagerDuty Incident Response Guide',
      authorOrSource: 'PagerDuty',
      kind: 'docs',
      url: 'https://response.pagerduty.com/',
      sectionHint: {
        vi: 'Tập trung mục Roles & Responsibilities (IC, Comms, Scribe) và Severity Levels',
        en: 'Review Incident Commander, Comms, Scribe roles and severity matrix',
      },
      whyRead: {
        vi: 'Cẩm nang ứng trực thực chiến được hàng nghìn đội kỹ thuật lớn áp dụng cho SEV1–SEV4.',
        en: 'Battle-tested incident coordination playbook keeping high-stress outages calm and structured.',
      },
      estimatedTime: '22 min',
      level: 'core',
    },
    {
      title: 'SLSA — Supply-chain Levels for Software Artifacts',
      authorOrSource: 'OpenSSF / slsa.dev',
      kind: 'docs',
      url: 'https://slsa.dev/',
      sectionHint: {
        vi: 'Đọc Build Levels 1–3 và yêu cầu provenance bất biến',
        en: 'Focus on Build Levels 1–3 and verifiable artifact provenance',
      },
      whyRead: {
        vi: 'Khung tham chiếu giúp từng bước khóa chặt CI build pipeline chống giả mạo artifact.',
        en: 'Incremental roadmap for hardening build pipelines and proving artifact provenance.',
      },
      estimatedTime: '16 min',
      level: 'deep',
    },
    {
      title: 'Sigstore, Trivy & HashiCorp Vault Official Docs',
      authorOrSource: 'CNCF / Sigstore',
      kind: 'docs',
      url: 'https://docs.sigstore.dev/',
      sectionHint: {
        vi: 'Xem tổng quan Cosign keyless signing với Fulcio CA và Rekor transparency log',
        en: 'Walk through keyless Cosign signing with Fulcio and Rekor transparency logs',
      },
      whyRead: {
        vi: 'Nắm cách ký/xác minh container digest không cần giữ private key dài hạn.',
        en: 'Keyless signing architecture enabling cryptographic verification without static key sprawl.',
      },
      estimatedTime: '18 min',
      level: 'reference',
    },
  ],
  resourceIds: [
    'do-sre-book',
    'do-sre-workbook',
    'do-pagerduty-ir',
    'do-vault-docs',
    'do-trivy-docs',
    'do-sigstore-docs',
    'do-slsa',
    'do-opa-docs',
  ],
};
