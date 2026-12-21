import { defineWeek, type LabLesson } from '@/content/schema';

export const week15 = defineWeek<LabLesson>({
  week: 15,
  phase: 5,
  title: {
    vi: 'Capstone Production & 7 Buổi Mock Thực chiến 45 Phút',
    en: 'Production Capstone & Timed 45-Min Mocks',
  },
  subtitle: {
    vi: 'Tổng duyệt toàn bộ 14 tuần dưới đồng hồ 45 phút: dựng platform đa tầng, triage 502/504, thiết kế CI/CD rollback, AWS đa account, OOM storm, SLO burn-rate và sự cố lộ secret.',
    en: 'Synthesize Weeks 1–14 under a strict 45-minute clock: multi-tier platform builds, 502/504 triage, zero-downtime CI/CD, multi-account AWS, OOM storms, SLO alerting, and supply-chain incident response.',
  },
  shortLabel: {
    vi: 'Capstone & Mock 45p',
    en: 'Capstone & Mocks',
  },
  topicKey: 'Capstone & Mocks',
  lessonTopic: 'Capstone & Mock Interviews',
  focusPatterns: ['45-Min Mock Clock', 'End-to-End Platform Design', 'Calm Outage Triage', 'Behavioral Trade-Off Defense'],
  prerequisites: [7, 8, 12, 13, 14],
  mindmap: { cx: 380, y: 1068 },
  resourceIds: [
    'do-devops-exercises',
    'do-sre-book',
    'do-sre-workbook',
    'do-dora',
    'do-aws-well-architected',
    'do-postmortems-gh',
  ],
  capsule: {
    title: {
      vi: 'Behavioral: Dẫn dắt Review Postmortem Không Đổ lỗi & Bảo vệ Trade-Off DevOps',
      en: 'Leading Blameless Incident Reviews & Explaining DevOps Trade-Offs',
    },
    category: 'Behavioral',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Trả lời câu hỏi hành vi theo cấu trúc **STAR + Numbers** (Situation, Task, Action kỹ thuật cụ thể, Result đo bằng DORA/MTTR/chi phí/SLO).',
        en: 'Frame incident and platform stories with **STAR + Numbers** — always quantify results in MTTR, CFR, SLO error budget, or cloud spend.',
      },
      {
        vi: 'Khi bảo vệ quyết định kiến trúc, luôn nêu rõ **2 lựa chọn đã loại bỏ** và tại sao (vd ECS Fargate vs EKS, 1 NAT vs NAT mỗi AZ, Terraform state tách layer vs monolith).',
        en: 'Defend trade-offs by naming the **rejected alternative** and operational cost (e.g. ECS Fargate vs EKS, monolith vs layered state, multi-AZ NAT vs cost).',
      },
      {
        vi: 'Nhấn mạnh văn hóa không đổ lỗi: trình bày rõ cách bạn biến sai sót con người thành rào cản tự động (canary, OPA gate, restore drill) thay vì nói "nhắc nhở team cẩn thận hơn".',
        en: 'Highlight blameless leadership: show how you turned human slips into automated safeguards (canaries, OPA checks, restore drills) instead of lecturing teammates.',
      },
      {
        vi: 'Thẳng thắn thừa nhận góc khuất kỹ thuật và bài học ("nếu làm lại, tôi sẽ thêm Synthetic Probe ở edge sớm hơn") — dấu hiệu của kỹ sư Senior thực thụ.',
        en: 'Candidly name what you would improve next time — honest reflection signals senior engineering judgment far better than claiming perfection.',
      },
    ],
    interviewPrompt: {
      vi: 'Hãy kể về sự cố production nghiêm trọng nhất bạn từng xử lý hoặc một lần bạn từ chối yêu cầu triển khai nhanh vì rủi ro độ tin cậy. Bạn đã thương lượng và đo kết quả ra sao?',
      en: 'Tell me about the toughest production outage you led — or a time you pushed back on a rushed launch for reliability reasons. How did you communicate trade-offs and measure impact?',
    },
    resourceIds: ['do-devops-exercises', 'do-sre-book', 'do-pagerduty-ir', 'do-postmortems-gh'],
  },
  theory: {
    readMinutes: 18,
    diagramKey: 'do-capstone-mock-clock',
    mentalModel: {
      vi: 'Mọi buổi phỏng vấn DevOps/SRE thực chiến hoặc ca trực SEV1 kéo dài **45 phút** đều thắng nhờ kỷ luật phân bổ thời gian thay vì biết thuộc lòng mọi cờ CLI: **(1) Triage (5p)** — chốt phạm vi ảnh hưởng, SLO và ràng buộc; **(2) Inspect (10p)** — khoanh vùng theo tín hiệu RED/USE từ biên vào lõi; **(3) Fix (15p)** — đưa bản vá/thiết kế idempotent tối thiểu, ưu tiên mitigation; **(4) Verify (8p)** — chứng minh bằng lệnh kiểm tra và metrics; **(5) Postmortem (7p)** — chốt hardening, guardrails và trade-off chi phí.',
      en: 'Every 45-minute DevOps/SRE mock interview or live triage wins on time pacing, not memorized CLI flags: **(1) Triage (5m)** — quantify impact, SLO, and scope; **(2) Inspect (10m)** — narrow from edge to core with RED/USE; **(3) Fix (15m)** — deliver the smallest idempotent mitigation or clean design; **(4) Verify (8m)** — prove health with commands and metrics; **(5) Postmortem (7m)** — name hardening guardrails and cost trade-offs.',
    },
    analogy: {
      vi: 'Giống như bác sĩ cấp cứu trong 45 phút đầu: không bao giờ ngồi đọc sách giải phẫu giữa lúc bệnh nhân tụt huyết áp — luôn cầm máu (mitigate), ổn định chỉ số sinh tồn (verify SLO), rồi mới tìm nguyên nhân gốc và viết phác đồ phòng ngừa tái phát.',
      en: 'Think like an ER trauma lead during the first 45 minutes: stop the bleeding first (mitigate), confirm vitals stabilize (verify SLI/SLO), then diagnose root cause and prescribe long-term prevention.',
    },
    diagramCaption: {
      vi: 'Đồng hồ Mock DevOps/SRE 45 phút: Triage 5p · Inspect 10p · Fix 15p · Verify 8p · Postmortem 7p — đảm bảo luôn chừa đủ 15 phút cuối để kiểm chứng và tổng kết trade-off.',
      en: 'The 45-minute DevOps/SRE mock clock: Triage 5m · Inspect 10m · Fix 15m · Verify 8m · Postmortem 7m — protecting the final 15 minutes for proof and trade-offs.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Phỏng vấn Live Troubleshooting ("API đang 502/504, bạn làm gì?")',
          en: 'Live troubleshooting prompt ("Checkout is returning 502/504, walk me through it")',
        },
        pattern: '5-Phase Outage Triage Clock',
        complexity: '5 · 10 · 15 · 8 · 7 min',
        why: {
          vi: 'Giữ mạch tư duy lớp lang, hỏi đúng metric trước khi đoán lệnh và luôn chốt bước rollback/verify.',
          en: 'Prevents rambling CLI guesses by gating hypotheses on signals and protecting verification time.',
        },
      },
      {
        signal: {
          vi: 'Phỏng vấn Architecture / Platform Design (AWS, K8s, CI/CD, Multi-Account)',
          en: 'Platform/cloud architecture prompt (AWS, K8s, CI/CD, Multi-Account)',
        },
        pattern: 'Requirements → Blast Radius → Trade-Offs',
        complexity: 'HA · Security · Cost · Ops',
        why: {
          vi: 'Giúp trình bày đầy đủ 4 chiều thực tế mà Senior SRE/Platform engineer luôn cân đo.',
          en: 'Covers the four real-world axes interviewers score: reliability, security, cost, and toil.',
        },
      },
      {
        signal: {
          vi: 'Tình huống bảo mật khẩn cấp (lộ key, CVE zero-day, supply-chain)',
          en: 'Security emergency (leaked credentials, zero-day CVE, supply-chain tamper)',
        },
        pattern: 'Contain → Audit → Rotate → Gate',
        complexity: 'Revoke before cleanup',
        why: {
          vi: 'Chặn đứng thiệt hại trong 5 phút đầu trước khi đi sâu vào pháp y và tự động hóa.',
          en: 'Stops active blast radius in the first five minutes before deep forensics and CI gates.',
        },
      },
      {
        signal: {
          vi: 'Câu hỏi hành vi / đánh giá cấp bậc Senior/Staff',
          en: 'Behavioral and senior-level conflict or postmortem questions',
        },
        pattern: 'STAR + Quantified Operational Metrics',
        complexity: 'MTTR · CFR · SLO · $$$',
        why: {
          vi: 'Biến trải nghiệm thành câu chuyện thuyết phục chứng minh ảnh hưởng vượt ra ngoài phạm vi 1 server.',
          en: 'Turns hands-on work into crisp evidence of org-level reliability and mentoring impact.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung 45 Phút Nói Thành Tiếng (DevOps / SRE Mock Playbook)',
        en: '45-Minute Think-Aloud Playbook (DevOps & SRE Mocks)',
      },
      code: `# [00-05m] TRIAGE & CLARIFY
#   - Impact & scope: % users, region/AZ, exact HTTP status (502 vs 504 vs 503)
#   - SLO / Severity: SEV1/SEV2? Recent deploy / config / traffic change?
#   - Safety constraint: "Mitigate first — capture logs/describe before restart!"
#
# [05-15m] INSPECT (EDGE -> CORE)
#   - Client/DNS/TLS -> ALB/Nginx -> K8s Ingress/Svc/Pod -> App -> DB/Queue
#   - Metrics (RED/USE), Events, Logs (--previous), Traces (slow span?)
#   - Form 2-3 falsifiable hypotheses (don't guess blindly!)
#
# [15-30m] FIX / ARCHITECT (MINIMAL & IDEMPOTENT)
#   - Outage: rollback release / scale / isolate bad AZ / revoke secret
#   - Design: state concrete components, IAM/VPC boundaries, CI gates, DR
#
# [30-38m] VERIFY
#   - Exact CLI/PromQL checks proving SLI recovered & stayed green
#   - No regressions on latency, saturation, queues, or security policy
#
# [38-45m] POSTMORTEM & TRADE-OFFS
#   - Cost / Toil / Blast radius trade-off + 2 owned preventive action items`,
    },
    dryRun: {
      input: 'Mock Prompt: "Checkout returns 504 for 30% of requests starting 4 minutes after release v9.3"',
      steps: [
        {
          vi: '0–5p (Triage): Khai báo SEV1, giữ IC khỏi terminal, hỏi 3 câu — có khớp chính xác giờ deploy `v9.3` không, lỗi ở cả 2 AZ không, và SLO burn rate bao nhiêu?',
          en: '0–5m (Triage): Declare SEV1, confirm blast radius across AZs, correlate start time with release `v9.3`, and check SLO burn rate.',
        },
        {
          vi: '5–15p (Inspect): Lần từ edge → core: Nginx báo `upstream timed out (504)`, pod v9.3 khỏe nhưng trace chỉ ra `db.connect` chờ khóa 30s do thiếu timeout/pool limit.',
          en: '5–15m (Inspect): Walk edge → core: Nginx logs `upstream timed out`, pods stay Running, and traces show `db.connect` stalls waiting on exhausted connections.',
        },
        {
          vi: '15–30p (Fix): Chụp nhanh log/metrics bằng chứng rồi thực thi **rollback `v9.2`** (`kubectl rollout undo` / Argo sync) thay vì vá nóng trực tiếp trên pod.',
          en: '15–30m (Fix): Capture forensic snapshots, then roll back immediately to `v9.2` via GitOps/rollout undo rather than patching live pods.',
        },
        {
          vi: '30–45p (Verify + Postmortem): Xác minh error ratio < 0.1% trong 15p + drain backlog queue; chốt 2 guardrail (canary 10% auto-rollback + CI pool cap check).',
          en: '30–45m (Verify + Postmortem): Confirm `<0.1%` errors sustained + queue drain; propose canary auto-rollback and CI connection-pool cap checks.',
        },
      ],
      output: '45-min loop hit every grading signal: calm scope, layered debug, fast mitigation, proof, and guardrails',
    },
    pitfalls: [
      {
        vi: 'Nhảy thẳng vào gõ `kubectl delete pod` ngay phút thứ 2 — vừa phá hủy bằng chứng root cause vừa làm vấn đề lặp lại khi pod mới boot.',
        en: 'Jumping straight to `kubectl delete pod` at minute 2 destroys forensic evidence and loops right back into the same failure.',
      },
      {
        vi: 'Im lặng debug một mình suốt 15 phút khiến người phỏng vấn không thể đánh giá tư duy phân tích hay gợi ý đúng hướng.',
        en: 'Debugging silently for 15 minutes hides your structured reasoning and prevents interviewers from giving helpful nudges.',
      },
      {
        vi: 'Dành 38 phút vẽ sơ đồ hoàn hảo rồi quên hẳn SLO alerting, secret management, DR/backup và trade-off chi phí.',
        en: 'Spending 38 minutes sketching compute boxes leaves zero time for SLOs, secrets, DR/backups, and cost trade-offs.',
      },
      {
        vi: 'Chỉ liệt kê tên công cụ ("dùng K8s + Kafka + Vault") mà không giải thích *tại sao* cần nó ở quy mô hiện tại và chi phí vận hành đi kèm.',
        en: 'Name-dropping tools ("add K8s + Kafka + Vault") without justifying scale needs or operational toil hurts senior scores.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w15-pacing',
        title: {
          vi: 'Quản trị Đồng hồ 45 Phút & Nói Thành Tiếng Hiệu quả',
          en: 'Mastering the 45-Minute Clock & Crisp Think-Aloud',
        },
        explanation: {
          vi: 'Nhiều ứng viên giỏi kỹ thuật trượt vòng phỏng vấn thực chiến vì sa lầy ở chi tiết phụ (cố nhớ cờ `openssl` hoặc chỉnh từng dòng YAML). Bí quyết là tuyên bố rõ mốc thời gian của mình ngay đầu buổi và chốt giả thuyết trước khi yêu cầu dữ liệu.',
          en: 'Strong engineers often fail timed mocks by getting lost in minor syntax instead of driving the problem end-to-end. State your pacing plan up front and announce each hypothesis before checking metrics or logs.',
        },
        bullets: [
          {
            vi: 'Mỗi giả thuyết gắn 1 câu kiểm chứng: "Tôi nghi DNS cũ vì vừa đổi LB → tôi kiểm tra `dig` và `ttl` trước."',
            en: 'Tie every hypothesis to one decisive check: "Suspecting stale DNS post-cutover, I will verify `dig` TTLs first."',
          },
          {
            vi: 'Khi bị bí 1 cờ lệnh, nói rõ ý định ("cần liệt kê file đã xóa nhưng còn fd mở — tôi nhớ `lsof +L1` hoặc tra man page") rồi bước tiếp.',
            en: 'If a flag slips your mind, state the exact operational intent cleanly and keep momentum moving.',
          },
          {
            vi: 'Tới phút 30 dù còn chi tiết nhỏ chưa xong, chủ động chuyển sang **Verify & Trade-Offs** để bài làm trọn vẹn.',
            en: 'At minute 30, deliberately pivot to **Verification & Trade-Offs** so every rubric pillar earns full credit.',
          },
        ],
        keyInsight: {
          vi: 'Điểm Senior nằm ở khả năng **thu hẹp không gian tìm kiếm nhanh nhất** với rủi ro thấp nhất, không phải gõ nhiều lệnh nhất.',
          en: 'Seniority shows in how quickly and safely you shrink the search space — not how many commands you rattle off.',
        },
      },
      {
        id: 'do-w15-rubric',
        title: {
          vi: 'Tiêu chí Chấm điểm 5 Trụ cột DevOps / SRE',
          en: 'The Five-Pillar DevOps / SRE Interview Rubric',
        },
        explanation: {
          vi: 'Dù đề bài là thiết kế platform, CI/CD hay debug sự cố, người phỏng vấn gần như luôn chấm trên 5 trục: **Độ tin cậy (HA/SLO/DR)**, **Bảo mật (IAM/Secrets/Supply Chain)**, **Tự động hóa (IaC/GitOps/Rollback)**, **Khả năng quan sát (RED/USE/Logs/Traces)** và **Chi phí/Vận hành thực dụng (FinOps & Toil)**.',
          en: 'Whether framed as design, delivery, or triage, interviewers grade across five constants: **Reliability (HA/SLO/DR)**, **Security (IAM/Secrets/Supply Chain)**, **Automation (IaC/GitOps/Rollback)**, **Observability (RED/USE/Traces)**, and **Pragmatic Cost/Toil**.',
        },
        bullets: [
          {
            vi: 'Trước khi kết thúc bài thiết kế, rà soát 10 giây qua 5 chữ cái **R-S-A-O-C** để không bỏ sót mảng lớn.',
            en: 'Run a 10-second **R-S-A-O-C** sweep before wrapping up so no major rubric domain goes unmentioned.',
          },
          {
            vi: 'Đưa con số cụ thể bất cứ khi nào có thể: `2 AZ`, `RPO 5m`, `RTO 30m`, `14.4× fast burn`, `non-root 65532`, `S3 Gateway Endpoint $0/GB`.',
            en: 'Anchor recommendations in concrete numbers: `2 AZs`, `RPO 5m`, `RTO 30m`, `14.4× burn`, `UID 65532`, `$0/GB S3 endpoint`.',
          },
          {
            vi: 'Phân biệt rõ thứ **bắt buộc làm ngay ngày 1** vs thứ **để Phase 2 khi quy mô lớn hơn** (chống over-engineering).',
            en: 'Explicitly separate **Day-1 essentials** from **Phase-2 scale additions** to prove pragmatic engineering judgment.',
          },
        ],
        keyInsight: {
          vi: 'Không có kiến trúc nào hoàn hảo tuyệt đối — câu trả lời mạnh nhất luôn chỉ rõ thứ bạn *cố tình đánh đổi* để giữ sự đơn giản.',
          en: 'No design wins every axis; naming what you *intentionally trade away* demonstrates real production maturity.',
        },
      },
      {
        id: 'do-w15-synthesis',
        title: {
          vi: 'Liên kết Toàn bộ 14 Tuần Thành Một Bức Tranh Duy Nhất',
          en: 'Synthesizing Weeks 1–14 Into One Cohesive Platform',
        },
        explanation: {
          vi: 'Hạ tầng thật không chia thành từng chương rời rạc. Một commit đi qua đúng chuỗi liên hoàn: Git/SemVer (W3) → CI/CD OIDC & Trivy/Cosign/SBOM (W8, W14) → Dockerfile non-root (W5) → Helm/Argo CD (W7) → EKS/ECS trên AWS Multi-AZ Terraform + Vault (W6, W9, W11, W14) → OTel/Prometheus/SLO Burn-Rate (W12, W13) → Linux/TLS/Nginx debug (W1, W2, W4).',
          en: 'Real production platforms unify every week into one chain: Git/SemVer (W3) → OIDC CI + Trivy/Cosign/SBOM (W8, W14) → hardened containers (W5) → Helm/Argo CD (W7) → Multi-AZ AWS via Terraform + Vault (W6, W9, W11, W14) → OTel/Prometheus/SLO burn-rate (W12, W13) → Linux/TLS/Nginx mastery (W1, W2, W4).',
        },
        bullets: [
          {
            vi: 'Luôn biết **nút thắt quay ngược**: khi Argo CD fail, soi Helm diff → K8s Events → Pod logs → Linux OOM/fd → VPC SG/NACL.',
            en: 'Navigate fluently downward across layers: Argo CD diff → K8s events → container logs → Linux OOM/fd → VPC SG/NACL.',
          },
          {
            vi: 'Dùng chuẩn nhất quán xuyên suốt: `immutable digest`, `least privilege`, `idempotent apply`, `blameless feedback`.',
            en: 'Carry four invariant principles across every mock: immutable digests, least privilege, idempotent changes, and blameless learning.',
          },
          {
            vi: 'Biến 4 chỉ số **DORA** thành ngôn ngữ chung khi nói chuyện với CTO/EM về giá trị của nền tảng bạn xây.',
            en: 'Translate platform investments into **DORA** outcomes (frequency, lead time, CFR, recovery time) for leadership.',
          },
        ],
        keyInsight: {
          vi: 'Khả năng nhảy mượt giữa **tư duy kiến trúc vĩ mô** và **một lệnh Linux/PromQL chính xác** là lợi thế lớn nhất của DevOps Engineer giỏi.',
          en: 'Fluidly zooming between high-level architecture and one decisive Linux or PromQL check is the hallmark of an exceptional DevOps/SRE engineer.',
        },
      },
      {
        id: 'do-w15-post-mock',
        title: {
          vi: 'Cách Tự Chấm Điểm & Đóng Lỗ hổng Sau Mỗi Buổi Mock',
          en: 'Post-Mock Self-Scoring & Rapid Gap Closure',
        },
        explanation: {
          vi: '7 buổi mock Tuần 15 phát huy hiệu quả tối đa khi bạn **nói/viết thật dưới timer 45 phút**, không đọc sẵn phần hướng dẫn trước. Ngay khi chuông hết giờ, tự đánh giá Đỏ / Vàng / Xanh và ghi lại đúng **1 Trigger** ngắn gọn.',
          en: 'These seven mocks work best under a real 45-minute timer with hints closed until the bell rings. Immediately rate Red / Yellow / Green and distill a single crisp pattern trigger.',
        },
        bullets: [
          {
            vi: 'Xanh (Green): hoàn thành trong 45p, không bỏ sót R-S-A-O-C, verify & trade-off thuyết phục.',
            en: 'Green: finished inside 45m hitting R-S-A-O-C with crisp verification checks and trade-offs.',
          },
          {
            vi: 'Vàng (Yellow): hướng đi đúng nhưng lúng túng công thức burn-rate, cờ lệnh hoặc thiếu verify -> ôn lại 3 ngày sau.',
            en: 'Yellow: sound direction yet shaky on math, config syntax, or verification -> review in 3 days.',
          },
          {
            vi: 'Đỏ (Red): kẹt > 10p hoặc chọn hướng sai (vd xóa pod mất bằng chứng, rotate sau clean Git) -> quay lại tuần gốc ôn kỹ.',
            en: 'Red: stalled >10m or hit a dangerous anti-pattern -> revisit the prerequisite week and re-run timed.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi buổi mock Đỏ hôm nay chính là một sai lầm SEV1 hoặc câu hỏi phỏng vấn được hóa giải trọn vẹn trước ngày đi làm thật.',
          en: 'Every Red mock caught in practice eliminates a real interview stumble or production SEV1 later.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w15-q1',
        quote: {
          vi: 'Hiệu suất phân phối phần mềm cao và độ ổn định vận hành không đối lập nhau — các đội Elite đạt đồng thời tốc độ release nhanh và tỷ lệ lỗi thấp nhờ tự động hóa và phản hồi nhanh.',
          en: 'Speed and stability reinforce one another: Elite teams achieve both high deployment frequency and low failure rates through automation and rapid recovery.',
        },
        takeaway: {
          vi: 'Từ DORA Research: luôn liên kết mọi quyết định CI/CD, GitOps và SLO về 4 chỉ số đo được.',
          en: 'From DORA Research: tie CI/CD, GitOps, and SLO investments straight back to the four empirical metrics.',
        },
        sourceName: 'DORA Research',
        articleTitle: 'Four Key Metrics',
        url: 'https://dora.dev/',
        resourceId: 'do-dora',
      },
      {
        id: 'do-w15-q2',
        quote: {
          vi: 'Chuẩn bị kỹ trước áp lực bằng luyện tập mô phỏng (game days & postmortem reviews) giúp đội ngũ phản ứng bình tĩnh khi sự cố thật ập đến.',
          en: 'Practicing under realistic pressure through game days and blameless postmortems builds calm muscle memory for real outages.',
        },
        takeaway: {
          vi: 'Áp dụng tinh thần Wheel of Misfortune của Google SRE cho đủ 7 buổi mock 45 phút trong Tuần 15.',
          en: 'From the Google SRE Book’s Wheel of Misfortune mindset: treat each Week 15 session as a dress rehearsal.',
        },
        sourceName: 'Google SRE Book',
        articleTitle: 'Accelerating SREs to On-Call and Beyond',
        url: 'https://sre.google/sre-book/table-of-contents/',
        resourceId: 'do-sre-book',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w15-mq1',
        question: {
          vi: 'Trong buổi mock 45 phút, nếu hết 15 phút đầu bạn vẫn chưa khoanh vùng xong lỗi nhưng đã nghi do 1 release vừa chạy, hành động tốt nhất là gì?',
          en: 'During a 45-minute triage mock, if minute 15 arrives without pinpoint root cause yet timing strongly matches a fresh release, what should you do?',
        },
        answer: {
          vi: 'Lưu nhanh bằng chứng (describe/logs/trace snapshot) rồi đề xuất **rollback ngay** để khôi phục SLO — tiếp tục tìm nguyên nhân gốc trên môi trường an toàn sau khi outage chấm dứt.',
          en: 'Snapshot logs/describe/traces for forensics and execute a **rollback** immediately to restore SLO — root-cause cleanly offline once users recover.',
        },
      },
      {
        id: 'do-w15-mq2',
        question: {
          vi: '5 chữ cái **R-S-A-O-C** nhắc bạn kiểm tra mảng nào trước khi chốt một thiết kế hạ tầng production?',
          en: 'What five rubric pillars does the **R-S-A-O-C** final sweep check before ending a platform design mock?',
        },
        answer: {
          vi: '**Reliability** (HA/Multi-AZ/SLO/DR), **Security** (IAM/Secrets/Supply Chain), **Automation** (IaC/GitOps/Rollback), **Observability** (RED/USE/Logs/Traces), **Cost & Toil** (FinOps/Rightsize).',
          en: '**Reliability** (HA/SLO/DR), **Security** (IAM/Secrets/Supply Chain), **Automation** (IaC/GitOps/Rollback), **Observability** (RED/USE/Traces), and **Cost & Toil** (FinOps).',
        },
      },
      {
        id: 'do-w15-mq3',
        question: {
          vi: 'Vì sao trả lời câu hỏi phỏng vấn behavioral bằng "tôi nhắc đồng nghiệp cẩn thận hơn lần sau" thường bị chấm điểm thấp?',
          en: 'Why does concluding a behavioral outage story with "I told teammates to be more careful" score poorly?' },
        answer: {
          vi: 'Nó vừa ngụ ý đổ lỗi cá nhân vừa không giải quyết được vấn đề hệ thống — người phỏng vấn muốn thấy một cơ chế tự động (CI check, canary, policy, drill) ngăn lỗi lặp lại.',
          en: 'It implies blame and relies on human vigilance rather than systemic safety — interviewers expect concrete automated guardrails (CI gates, canaries, policies, drills).',
        },
      },
    ],
    resourceIds: [
      'do-devops-exercises',
      'do-sre-book',
      'do-sre-workbook',
      'do-dora',
      'do-aws-well-architected',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w15-capstone-multitier-platform',
      day: 0,
      title: 'Capstone: Production-Ready Multi-Tier Service Platform',
      difficulty: 'Hard',
      pattern: 'End-to-End Platform Design',
      exerciseType: 'mock',
      isMockSession: true,
      timeboxMinutes: 45,
      referenceUrl: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
      referenceSource: 'AWS Well-Architected',
      objective: {
        vi: 'Thiết kế và phác thảo cấu trúc IaC/GitOps cho một nền tảng web đa tầng (Edge/TLS → K8s/ECS → RDS Multi-AZ → OTel/SLO → Signed CI/Vault) dưới đồng hồ 45 phút, chứng minh đủ 5 trục R-S-A-O-C.',
        en: 'Architect and sketch the IaC/GitOps layout for a production multi-tier service platform (Edge/TLS → K8s/ECS → Multi-AZ RDS → OTel/SLO → Signed CI/Vault) in 45 minutes covering all five R-S-A-O-C pillars.',
      },
      environment: '45-min Timed Mock · Terraform + Helm/Argo CD + OTel + AWS',
      prerequisites: [
        { vi: 'Hoàn thành Tuần 1–14 (đặc biệt GitOps, CI/CD, Terraform, AWS, OTel, SRE, DevSecOps).', en: 'Completed Weeks 1–14 across GitOps, CI/CD, Terraform, AWS, OTel, SRE, and DevSecOps.' },
        { vi: 'Chuẩn bị đồng hồ 45 phút và giấy/editor nháp không xem trước gợi ý.', en: 'Start a strict 45-minute timer with hints hidden.' },
      ],
      steps: [
        { vi: '[0–5p] Chốt tải (RPS, p99 SLO `99.95%`), RPO/RTO (`5m`/`30m`), tuân thủ bảo mật và lý do chọn ECS Fargate vs EKS.', en: '[0–5m] Pin requirements: peak RPS, `99.95%` SLO, RPO/RTO (`5m`/`30m`), compliance scope, and ECS vs EKS rationale.' },
        { vi: '[5–15p] Vẽ luồng traffic & ranh giới mạng: Route53 → WAF/ALB (ACM TLS) → Private App (2 AZ) → Isolated RDS Multi-AZ + S3 Gateway Endpoint.', en: '[5–15m] Sketch traffic & network boundaries: Route53 → WAF/ALB (TLS) → private compute across 2 AZs → isolated Multi-AZ RDS + S3 Gateway Endpoint.' },
        { vi: '[15–30p] Phác thảo đường đi delivery & secrets: GitHub Actions OIDC → Trivy + SBOM + Cosign → Argo CD/canary → ESO/Vault runtime leases.', en: '[15–30m] Outline delivery & secrets: OIDC CI → Trivy + SBOM + Cosign → Argo CD canary → ESO/Vault runtime leases.' },
        { vi: '[30–38p] Nêu rõ kế hoạch observability (`RED`/`USE`, OTel, burn-rate `14.4×`/`6×`) và lệnh verify sau rollout.', en: '[30–38m] Detail observability (`RED`/`USE`, OTel, `14.4×`/`6×` burn-rate) and post-deploy verification checks.' },
        { vi: '[38–45p] Tổng kết 2 đánh đổi chi phí/độ phức tạp (vd NAT mỗi AZ, Day-1 vs Phase-2 multi-region) và drill backup/restore.', en: '[38–45m] Defend two cost/complexity trade-offs (per-AZ NAT, Day-1 vs Phase-2 multi-region) and restore drills.' },
      ],
      configSkeleton: {
        filename: 'capstone/platform-blueprint.yaml',
        language: 'yaml',
        code: `platform: commerce-core
slo: { availability: 0.9995, p95_ms: 300, rpo_min: 5, rto_min: 30 }
layers:
  network: "Multi-AZ VPC (2 AZ), per-AZ NAT, S3 Gateway Endpoint, SG chaining"
  compute: "EKS/ECS private subnets, non-root UID 65532, readOnlyRootFilesystem"
  data: "RDS Postgres Multi-AZ (KMS, PITR 14d), Redis ElastiCache, S3 Object Lock"
  delivery: "GHA OIDC -> Trivy + SBOM + Cosign -> Argo CD canary (auto-rollback)"
  secrets: "Vault / AWS Secrets Manager -> External Secrets Operator (15m refresh)"
  observability: "OTel Collector (tail sampling) -> Prometheus/Loki/Tempo -> 14.4x/6x alerts"
finops:
  tags: [env, service, owner, cost-center]
  guardrails: ["AWS Budgets 80% actual / 100% forecast", "gp3 EBS", "off-hours staging"]`,
      },
      verificationChecks: [
        {
          command: 'grep -E "slo:|network:|delivery:|secrets:|observability:|finops:" capstone/platform-blueprint.yaml',
          expected: { vi: 'Phủ kín cả 5 trục R-S-A-O-C trong một bản thiết kế súc tích.', en: 'Covers all five R-S-A-O-C pillars in one cohesive blueprint.' },
        },
        {
          command: 'echo "Mock clock self-check: verified AZ failover, rollback, RPO/RTO, and cost controls"',
          expected: { vi: 'Kỹ sư trả lời rành mạch được câu hỏi follow-up về mất 1 AZ và rollback lỗi.', en: 'Clearly explains single-AZ loss recovery and automated rollback paths.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Khi phỏng vấn hỏi "sao không chạy thẳng Multi-Region Active-Active từ ngày 1?"', en: 'How do you answer "Why not launch multi-region active-active on day one?"' },
          answer: { vi: 'Multi-region tăng gấp 2–3× chi phí hạ tầng và độ phức tạp xung đột dữ liệu (split-brain/replication lag). Multi-AZ + backup cross-region đã đạt `99.95%` an toàn; chỉ lên active-active khi doanh thu/SLO `99.99%+` biện minh được.', en: 'Multi-region triples cost and introduces distributed data complexity. Multi-AZ plus cross-region immutable backups cleanly satisfies `99.95%`; defer active-active until `99.99%+` justifies the toil.' },
        },
        {
          question: { vi: 'Thành phần nào trong bản blueprint dễ bị quên nhất?', en: 'Which platform piece do candidates forget most often in capstone reviews?' },
          answer: { vi: 'Cơ chế **DNS/TLS tự động gia hạn**, **draining lúc shutdown**, **restore drill định kỳ** và **external dead-man’s switch** khi Prometheus chết.', en: 'Automated TLS renewal, graceful `SIGTERM` draining, periodic restore drills, and an external dead-man’s switch watching Prometheus.' },
        },
      ],
      tools: ['do-tool-aws-core', 'do-tool-terraform', 'do-tool-k8s-core', 'do-tool-otel-prom', 'do-tool-devsecops'],
      hint: {
        vi: 'Nói rõ ranh giới trách nhiệm giữa Terraform (tạo VPC/RDS/IAM/EKS) và Argo CD (triển khai app/Helm charts) để tránh 2 công cụ đánh nhau.',
        en: 'Draw a crisp boundary: Terraform owns infrastructure (VPC/RDS/EKS/IAM) while Argo CD owns workload delivery (Helm charts/apps).',
      },
      edgeCases: [
        { vi: 'Bỏ sót migration database tương thích ngược (expand-and-contract) làm canary rollback gãy app cũ.', en: 'Non-backward-compatible DB migrations break canary rollbacks — mandate expand-and-contract.' },
        { vi: 'Không đặt PDB (`minAvailable`) và `topologySpreadConstraints` khiến upgrade node dồn hết pod về 1 AZ.', en: 'Without PDBs and topology spread constraints, node upgrades can co-locate every replica in one AZ.' },
        { vi: 'Chưa tách AWS account `prod` vs `non-prod` làm 1 bug Terraform ở staging đe dọa dữ liệu thật.', en: 'Isolate `prod` and `non-prod` inside separate AWS accounts under Organizations SCPs.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w15-mock-502-504-triage',
      day: 1,
      title: 'Mock: Production 502/504 Outage Triage (Nginx → K8s → DB)',
      difficulty: 'Hard',
      pattern: 'Calm Outage Triage',
      exerciseType: 'mock',
      isMockSession: true,
      timeboxMinutes: 45,
      referenceUrl: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
      referenceSource: 'Kubernetes Debug Docs',
      objective: {
        vi: 'Mô phỏng trực tiếp 45 phút xử lý sự cố 502/504 dây chuyền xuyên qua Nginx → Kubernetes Ingress/Service/Pods → PostgreSQL: tách chính xác ý nghĩa 502 vs 504, khoanh vùng trong 10 phút và khôi phục sạch.',
        en: 'Run a 45-minute mock triaging cascading 502/504 errors across Nginx → Kubernetes → PostgreSQL, distinguishing reset (`502`) from timeout (`504`) and restoring health calmly.',
      },
      environment: '45-min Timed Mock · Nginx · kubectl · psql · curl',
      prerequisites: [
        { vi: 'Thành thạo HTTP status proxy (`502` vs `503` vs `504`) và keep-alive tuning (Tuần 2).', en: 'Solid grasp of proxy error codes (`502`/`503`/`504`) and keep-alive mismatches (Week 2).' },
        { vi: 'Biết đọc `kubectl describe`, `get endpoints` và `pg_stat_activity`.', en: 'Familiar with `kubectl describe`, `get endpoints`, and `pg_stat_activity`.' },
      ],
      steps: [
        { vi: '[0–5p] Khai báo tác động (% traffic, endpoint, có khớp giờ deploy/traffic spike không), giữ bằng chứng log trước khi restart.', en: '[0–5m] Scope user impact, affected routes, and correlation with deploys or traffic spikes; preserve logs before restarts.' },
        { vi: '[5–15p] Tách tầng bằng lệnh song song: Nginx error log (`upstream prematurely closed` = 502 vs `upstream timed out` = 504), `kubectl get endpoints`, `describe`, `logs --previous`.', en: '[5–15m] Isolate layer: Nginx error log (`prematurely closed` vs `timed out`), `kubectl get endpoints`, `describe`, and `logs --previous`.' },
        { vi: '[15–30p] Kiểm tra `pg_stat_activity` tìm lock/idle-in-transaction hoặc cạn `max_connections`; quyết định rollback / terminate query kẹt / tăng pool có kiểm soát.', en: '[15–30m] Check `pg_stat_activity` for lock chains or exhausted connections; mitigate via rollback, targeted query cancel, or safe scaling.' },
        { vi: '[30–38p] Xác minh `curl -w` TTFB, endpoint healthy, error ratio < 0.1% liên tục 15 phút.', en: '[30–38m] Verify TTFB, ready endpoints, and sustained `<0.1%` error ratio via `curl` and Prometheus.' },
        { vi: '[38–45p] Đề xuất 2 biện pháp chặn gốc: đồng bộ Nginx `keepalive_timeout` vs App idle timeout + `statement_timeout` trên Postgres.', en: '[38–45m] Close with root fixes: aligned keep-alive timeouts + Postgres `statement_timeout` and `PgBouncer`.' },
      ],
      configSkeleton: {
        filename: 'scripts/triage-502-504.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

NS="\${1:-prod}"
SVC="\${2:-checkout-api}"

echo "=== 1. K8s Service Endpoints & Pods ==="
kubectl get endpoints -n "$NS" "$SVC"
kubectl get pods -n "$NS" -l "app=$SVC" -o wide

echo "=== 2. Recent Warning Events ==="
kubectl get events -n "$NS" --field-selector type=Warning --sort-by=.lastTimestamp | tail -n 15

echo "=== 3. Active Nginx upstream failures ==="
grep -E "upstream (timed out|prematurely closed)" /var/log/nginx/error.log 2>/dev/null | tail -n 10 || true

echo "=== 4. Synthetic timing probe ==="
curl -sS -o /dev/null -w "code=%{http_code} dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer}\\n" \\
  "https://api.example.com/healthz"`,
      },
      verificationChecks: [
        {
          command: 'bash -n scripts/triage-502-504.sh && shellcheck scripts/triage-502-504.sh',
          expected: { vi: 'Script triage sạch lỗi cú pháp và ShellCheck.', en: 'Triage helper passes `bash -n` and `shellcheck` cleanly.' },
        },
        {
          command: 'grep -E "get endpoints|prematurely closed|time_starttransfer" scripts/triage-502-504.sh',
          expected: { vi: 'Tách đầy đủ cả 3 lớp K8s, Nginx và HTTP timing.', en: 'Probes K8s endpoints, Nginx error causes, and end-to-end HTTP phase timings.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao `502 upstream prematurely closed connection` hay nổ ngẫu nhiên dưới tải nhẹ?', en: 'Why does `502 upstream prematurely closed connection` spike sporadically even under low load?' },
          answer: { vi: 'Do **keep-alive timeout race**: App server (vd Node/Gunicorn default 5s) đóng socket TCP đúng lúc Nginx (60s) vừa tái sử dụng nó để gửi request mới! Luôn đặt App `keepAliveTimeout` **lớn hơn** timeout của Nginx/ALB.', en: 'A **keep-alive timeout race**: the app (e.g. default 5s) closes an idle socket just as Nginx/ALB (60s) reuses it. Keep app idle timeouts strictly **higher** than the proxy’s.' },
        },
        {
          question: { vi: 'Nếu `kubectl get endpoints checkout-api` rỗng dù 6 pod đều `Running`, lỗi nằm ở đâu?', en: 'Where is the bug when `kubectl get endpoints` is empty even though six pods show `Running`?' },
          answer: { vi: 'Một trong hai lỗi: selector label của `Service` không khớp label pod, HOẶC cả 6 pod đều đang fail `readinessProbe` (nên bị rút khỏi Endpoints).', en: 'Either the Service `selector` mismatches pod labels, or every pod is failing its `readinessProbe` and pulled from Endpoints.' },
        },
      ],
      tools: ['do-tool-nginx', 'do-tool-k8s-core', 'do-tool-networking'],
      hint: {
        vi: 'Trả lời 1 câu phân biệt `502` (backend reset/đóng kết nối sớm/sai HTTP) và `504` (backend treo quá timeout) ngay phút thứ 1!',
        en: 'Open with the distinction between `502` (bad response/reset) and `504` (upstream timeout) — it immediately anchors your triage.',
      },
      edgeCases: [
        { vi: 'Tăng replica pod lên 50 khi DB đang kẹt connection chỉ đổ thêm xăng vào đám cháy (dùng `PgBouncer` / pool cap).', en: 'Horizontally scaling pods during DB saturation makes connection storms worse — shed load or bound pools first.' },
        { vi: 'Retry mù quáng ở Nginx (`proxy_next_upstream`) trên phương thức `POST` thanh toán gây trừ tiền 2 lần!', en: 'Retrying non-idempotent `POST` requests across upstreams risks duplicate charges.' },
        { vi: 'Thiếu `preStop` sleep nhỏ (5s) làm pod nhận `SIGTERM` cắt kết nối trước khi kube-proxy cập nhật iptables xong.', en: 'Missing `preStop` delays drop in-flight requests while kube-proxy finishes removing terminating endpoints.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w15-mock-zero-downtime-cicd',
      day: 2,
      title: 'Mock: Zero-Downtime CI/CD & Rollback Architecture',
      difficulty: 'Hard',
      pattern: 'End-to-End Platform Design',
      exerciseType: 'mock',
      isMockSession: true,
      timeboxMinutes: 45,
      referenceUrl: 'https://dora.dev/',
      referenceSource: 'DORA Research',
      objective: {
        vi: 'Thiết kế pipeline CI/CD đưa code từ commit đến production đạt chuẩn DORA Elite (<15m lead time, deploy nhiều lần/ngày, zero downtime, rollback < 2 phút) kèm DB migration an toàn.',
        en: 'Design a DORA Elite CI/CD pipeline (<15m lead time, multiple daily deploys, zero downtime, <2m rollback) incorporating progressive delivery and safe DB migrations.',
      },
      environment: '45-min Timed Mock · GitHub Actions · Argo CD / Helm · Canary',
      prerequisites: [
        { vi: 'Nắm 4 chỉ số DORA và chiến lược Blue-Green/Canary (Tuần 8).', en: 'Know the four DORA metrics and Blue-Green/Canary mechanics (Week 8).' },
        { vi: 'Hiểu cơ chế expand-and-contract cho schema migration.', en: 'Understand backward-compatible expand-and-contract DB migrations.' },
      ],
      steps: [
        { vi: '[0–5p] Chốt mục tiêu DORA (`lead time < 15m`, `CFR < 5%`, `MTTR < 5m`), số service/team và ràng buộc compliance.', en: '[0–5m] Lock DORA targets (`lead time < 15m`, `CFR < 5%`, `MTTR < 5m`), repo topology, and compliance gates.' },
        { vi: '[5–15p] Thiết kế CI tối ưu tốc độ: chạy song song lint/unit/SAST/Trivy, Docker BuildKit registry cache, build **1 lần duy nhất** xuất artifact digest bất biến.', en: '[5–15m] Design fast parallel CI: lint/test/SAST/Trivy, BuildKit caching, **build once** promoting immutable digests across envs.' },
        { vi: '[15–30p] Thiết kế CD & rollback: staging tự động + smoke test → prod canary (`5% -> 25% -> 100%`) đo `5xx` + `p99`, tự rollback nếu breach + OIDC keyless auth.', en: '[15–30m] Architect progressive CD: auto staging + smoke tests → prod canary (`5% → 25% → 100%`) gated on `5xx`/`p99` with automated rollback and OIDC auth.' },
        { vi: '[30–38p] Giải quyết migration DB không downtime theo 3 bước Expand → Dual-Write/Backfill → Contract (tách deploy code khỏi xóa cột).', en: '[30–38m] Detail zero-downtime Expand → Backfill → Contract schema migrations decoupled from rollbackable app deploys.' },
        { vi: '[38–45p] Bảo vệ trade-off: Canary vs Blue-Green (chi phí compute gấp đôi ở Blue-Green), GitOps pull vs push.', en: '[38–45m] Trade off canary vs blue-green (compute cost) and pull-based GitOps vs direct CI push.' },
      ],
      configSkeleton: {
        filename: 'cicd/canary-rollout-strategy.yaml',
        language: 'yaml',
        code: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: checkout-api
  namespace: prod
spec:
  replicas: 6
  revisionHistoryLimit: 5
  strategy:
    canary:
      steps:
        - setWeight: 5
        - pause: { duration: 3m }
        - analysis:
            templates: [{ templateName: checkout-slo-gate }]
        - setWeight: 25
        - pause: { duration: 5m }
        - analysis:
            templates: [{ templateName: checkout-slo-gate }]
        - setWeight: 100
      maxUnavailable: 0
      maxSurge: 1`,
      },
      verificationChecks: [
        {
          command: 'grep -E "setWeight: 5|analysis:|maxUnavailable: 0" cicd/canary-rollout-strategy.yaml',
          expected: { vi: 'Đảm bảo rollout tăng tải từng nấc, có cổng SLO phân tích tự động và `maxUnavailable: 0`.', en: 'Confirms staged weights, automated SLO analysis gates, and zero-downtime `maxUnavailable: 0`.' },
        },
        {
          command: 'echo "Mock check: verified build-once digest promotion and expand-contract DB strategy"',
          expected: { vi: 'Chứng minh không rebuild lại image khác giữa staging và prod.', en: 'Proves the exact scanned digest moves untouched from staging to production.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao rebuild Docker image riêng cho staging và production là lỗi thiết kế nghiêm trọng?', en: 'Why is rebuilding separate images for staging and production a critical anti-pattern?' },
          answer: { vi: 'Mất đảm bảo "thứ đã test đúng là thứ sẽ chạy" (khác patch OS, khác npm/pip lock resolve). Luôn **build một lần** và promote chính `@sha256` digest đó qua môi trường bằng config bên ngoài.', en: 'Rebuilds pull drifting upstream packages and break parity between tested and shipped bytes. Build **once** and promote the exact immutable `@sha256` digest.' },
        },
        {
          question: { vi: 'Nếu bước canary trượt ở `25%`, Rollout tự làm gì?', en: 'What happens automatically when an SLO analysis template fails at the `25%` canary step?' },
          answer: { vi: 'Argo Rollouts lập tức abort, chuyển 100% traffic về ReplicaSet ổn định cũ trong vài giây và giữ nguyên pod lỗi để điều tra (hoặc scale xuống sau grace period).', en: 'Argo Rollouts aborts immediately, shifts 100% of traffic back to the stable ReplicaSet within seconds, and notifies on-call.' },
        },
      ],
      tools: ['do-tool-gh-actions', 'do-tool-helm-gitops', 'do-tool-devsecops'],
      hint: {
        vi: 'Tách biến `feature flag` khỏi `deploy`: release code dark (flag off) rồi bật dần cho người dùng nội bộ trước 100% khách hàng.',
        en: 'Decouple deployment from release via feature flags so risky logic rolls back instantly without even waiting on CI.',
      },
      edgeCases: [
        { vi: 'Không đặt `concurrency` group cho prod deploy làm 2 lần merge liên tiếp đua nhau ghi đè manifest.', en: 'Missing `concurrency` serialization causes racing deploys to overwrite newer releases.' },
        { vi: 'Chạy migration `DROP COLUMN` cùng PR xóa field ở code khiến pod cũ đang serve 95% traffic crash ngay.', en: 'Never drop DB columns in the same release removing code references — wait one full deploy cycle.' },
        { vi: 'Lưu ý rollback Argo CD phải cập nhật lại Git commit (revert PR) chứ không chỉ bấm nút UI rồi để `selfHeal` kéo bản lỗi về lại.', en: 'In GitOps, complete rollbacks by reverting the Git commit so `selfHeal` never re-applies the bad version.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w15-mock-multi-account-aws-tf',
      day: 3,
      title: 'Mock: Secure Multi-Account AWS + Terraform Design',
      difficulty: 'Hard',
      pattern: 'End-to-End Platform Design',
      exerciseType: 'mock',
      isMockSession: true,
      timeboxMinutes: 45,
      referenceUrl: 'https://developer.hashicorp.com/terraform/language/state',
      referenceSource: 'Terraform State Docs',
      objective: {
        vi: 'Thiết kế kiến trúc AWS Organizations đa tài khoản (`management`, `security/log-archive`, `shared`, `dev`, `staging`, `prod`) đi kèm cấu trúc repo Terraform cô lập blast radius, remote state locking và SCP guardrails.',
        en: 'Architect a secure multi-account AWS Organizations topology paired with blast-radius-isolated Terraform repos, locked remote state, OIDC CI plans, and SCP guardrails.',
      },
      environment: '45-min Timed Mock · AWS Organizations · Terraform >= 1.9 · OIDC',
      prerequisites: [
        { vi: 'Nắm Terraform remote S3 state locking, `moved` blocks và PR plan review (Tuần 9).', en: 'Solid grasp of Terraform S3 remote state locking and blast-radius splitting (Week 9).' },
        { vi: 'Hiểu IAM Evaluation Order (SCP vs Boundary vs Identity) từ Tuần 11.', en: 'Comfortable with AWS IAM evaluation order including SCPs (Week 11).' },
      ],
      steps: [
        { vi: '[0–5p] Nêu lý do tách AWS Account (ranh giới IAM, quota API, hóa đơn và blast radius mạnh hơn chỉ tách VPC hay prefix tên).', en: '[0–5m] Justify account isolation boundaries (IAM, API quotas, billing, and blast radius) over single-account folder prefixes.' },
        { vi: '[5–15p] Vẽ OU tree: `Security` (Log Archive S3 Object Lock, Audit), `Workloads` (`dev`, `staging`, `prod`), `Shared` (ECR/CI), `Sandbox`.', en: '[5–15m] Sketch OUs: `Security` (Log Archive + Audit), `Workloads` (`dev`/`staging`/`prod`), `Shared` (ECR), and `Sandbox`.' },
        { vi: '[15–30p] Tổ chức Terraform: tách state theo `account/region/layer` (`network`, `data`, `compute`), cấm Terraform `workspaces` cho prod/dev dùng chung backend yếu, dùng module version-pinned và 2 role OIDC (plan read-only vs apply trên `main`).', en: '[15–30m] Structure Terraform state per `account/region/layer`, pin module tags, and split read-only PR `plan` vs `main`-only `apply` OIDC roles.' },
        { vi: '[30–38p] Viết 3 SCP thực dụng: chặn tắt CloudTrail, chặn tạo IAM user/access key tĩnh ở workload OU, chặn region ngoài danh sách phê duyệt.', en: '[30–38m] List three core SCPs: block disabling CloudTrail, deny static IAM access keys in workload accounts, and allowlist approved regions.' },
        { vi: '[38–45p] Nêu cách xử lý sự cố drift thủ công & stuck state lock, plus trade-off giữa Terraform Cloud/Atlantis vs GitHub Actions.', en: '[38–45m] Explain manual-drift recovery, stuck locks, and GitHub Actions vs Atlantis/TFC trade-offs.' },
      ],
      configSkeleton: {
        filename: 'aws/scps/deny-cloudtrail-tamper.json',
        language: 'json',
        code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ProtectAuditTrail",
      "Effect": "Deny",
      "Action": [
        "cloudtrail:StopLogging",
        "cloudtrail:DeleteTrail",
        "cloudtrail:UpdateTrail"
      ],
      "Resource": "*"
    },
    {
      "Sid": "DenyUnapprovedRegions",
      "Effect": "Deny",
      "NotAction": ["iam:*", "organizations:*", "sts:*", "cloudfront:*", "route53:*"],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:RequestedRegion": ["ap-southeast-1", "us-east-1"]
        }
      }
    }
  ]
}`,
      },
      verificationChecks: [
        {
          command: 'jq -e \'.Statement | length >= 2\' aws/scps/deny-cloudtrail-tamper.json',
          expected: { vi: 'JSON SCP hợp lệ và chứa cả guard bảo vệ CloudTrail lẫn khóa region.', en: 'Valid SCP JSON enforcing both audit integrity and region allowlists.' },
        },
        {
          command: 'grep -q "NotAction" aws/scps/deny-cloudtrail-tamper.json',
          expected: { vi: 'Chừa đúng dịch vụ global (`iam`, `route53`, `cloudfront`) khỏi region lock để tránh tự khóa account.', en: 'Properly exempts global IAM/DNS/CDN services from the region-restriction SCP.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao khi viết SCP chặn region phải đưa `iam:*`, `cloudfront:*`, `route53:*` vào `NotAction`?', en: 'Why must global services like `iam:*` and `route53:*` sit inside `NotAction` in a region-deny SCP?' },
          answer: { vi: 'Các dịch vụ global gửi API control plane về `us-east-1` (hoặc không gắn region cụ thể); nếu thiếu `NotAction`, bạn sẽ tự khóa khả năng quản trị IAM/DNS trên toàn bộ tài khoản!', en: 'Global control-plane APIs always route through `us-east-1` (or global endpoints); omitting `NotAction` accidentally locks administrators out of IAM and DNS.' },
        },
        {
          question: { vi: 'Nên chạy `terraform apply` trực tiếp trên `pull_request` không?', en: 'Why split `plan` on PR from `apply` on merge to `main`?' },
          answer: { vi: 'PR chưa được approve nên chỉ chạy role OIDC read-only để bình luận plan diff; role `apply` có quyền ghi chỉ được assume sau khi merge `main` + qua environment approval.', en: 'Untrusted PR branches get only read-only plan credentials; privileged `apply` roles activate strictly on protected `main` merges with review gates.' },
        },
      ],
      tools: ['do-tool-aws-core', 'do-tool-terraform', 'do-tool-devsecops'],
      hint: {
        vi: 'Luôn nhắc tách `root` email vào alias nhóm + hardware MFA và cấm tuyệt đối dùng tài khoản `management` để chạy ứng dụng.',
        en: 'Keep workloads completely out of the Organizations management account and lock root logins behind hardware MFA.',
      },
      edgeCases: [
        { vi: 'Gắn `terraform plan` trực tiếp mà không khóa `concurrency` dễ gây xung đột state lock liên tục trong giờ cao điểm.', en: 'Serialize `apply` runs per state key with workflow concurrency groups to prevent lock collisions.' },
        { vi: 'State S3 chứa giá trị nhạy cảm (password DB) — bắt buộc bật KMS encryption, versioning và block public access.', en: 'Terraform state holds plaintext secrets; enforce KMS encryption, S3 versioning, and strict IAM access.' },
        { vi: 'Đặt SCP thử nghiệm lên `Root` OU ngay lập tức có thể làm sập pipeline deploy — luôn test trên OU `Sandbox` trước.', en: 'Test every new SCP on a `Sandbox` OU before promoting it to `Workloads/Prod`.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w15-mock-k8s-eviction-oom',
      day: 4,
      title: 'Mock: Kubernetes Pod Eviction & OOM Storm Debug',
      difficulty: 'Hard',
      pattern: 'Calm Outage Triage',
      exerciseType: 'mock',
      isMockSession: true,
      timeboxMinutes: 45,
      referenceUrl: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
      referenceSource: 'Kubernetes Debug Docs',
      objective: {
        vi: 'Xử lý mock 45 phút cụm Kubernetes xuất hiện hàng loạt pod `Evicted`, `OOMKilled (137)` và `Pending` kéo tụt capacity production: tách node pressure vs container cgroup limit và sửa đúng gốc.',
        en: 'Triage a 45-minute Kubernetes mock featuring cascading `Evicted`, `OOMKilled (137)`, and `Pending` pods, cleanly separating node-level pressure from container cgroup kills.',
      },
      environment: '45-min Timed Mock · kubectl · Metrics Server · Linux cgroup',
      prerequisites: [
        { vi: 'Nắm exit codes `137` (SIGKILL/OOMKilled) vs `143` (SIGTERM) và QoS (`Guaranteed`/`Burstable`/`BestEffort`).', en: 'Know exit `137` vs `143` and K8s QoS classes (`Guaranteed`/`Burstable`/`BestEffort`).' },
        { vi: 'Hiểu `requests` (scheduling) khác `limits` (cgroup enforcement).', en: 'Separate scheduling `requests` from runtime cgroup `limits`.' },
      ],
      steps: [
        { vi: '[0–5p] Kiểm tra phạm vi: node nào bị `MemoryPressure` / `DiskPressure`, service nào tụt dưới ngưỡng healthy replicas.', en: '[0–5m] Scope blast radius: identify pressured nodes (`MemoryPressure`/`DiskPressure`) and degraded deployments.' },
        { vi: '[5–15p] Chạy chẩn đoán: `kubectl describe node`, `get pods -A --field-selector status.phase=Failed`, `describe pod` (soi `Last State: Terminated / Reason: OOMKilled / Exit Code: 137`), `kubectl top pods --sort-by=memory`.', en: '[5–15m] Gather signals: `describe node`, failed/evicted pods, `Last State: OOMKilled (137)`, and `top pods --sort-by=memory`.' },
        { vi: '[15–30p] Khoanh vùng thủ phạm (`BestEffort` / noisy neighbor hoặc memory leak JVM/Node vượt `limit`); áp mitigation (tạm scale node/điều chỉnh limit + `NODE_OPTIONS=--max-old-space-size`, dọn `Evicted` pods sau khi lấy event).', en: '[15–30m] Pinpoint noisy neighbors or runtime heap mismatch; mitigate with tuned limits/runtime heap caps, extra node capacity, and safe eviction cleanup.' },
        { vi: '[30–38p] Xác minh 0 restart mới trong 15p, node condition `MemoryPressure: False`, pod `Pending: 0`.', en: '[30–38m] Verify zero new restarts, `MemoryPressure: False`, and zero `Pending` pods.' },
        { vi: '[38–45p] Phòng ngừa dài hạn: `LimitRange`/`ResourceQuota` cho namespace, đặt `requests == limits` memory (`Guaranteed`) cho dịch vụ lõi, và alert `container_memory_working_set / limit > 85%`.', en: '[38–45m] Lock prevention: namespace `LimitRange`/`ResourceQuota`, `Guaranteed` memory QoS for critical pods, and working-set alerts.' },
      ],
      configSkeleton: {
        filename: 'k8s/guardrails/limit-range.yaml',
        language: 'yaml',
        code: `apiVersion: v1
kind: LimitRange
metadata:
  name: prod-default-limits
  namespace: prod
spec:
  limits:
    - type: Container
      default:
        cpu: 500m
        memory: 512Mi
      defaultRequest:
        cpu: 100m
        memory: 256Mi
      min:
        memory: 64Mi
      max:
        memory: 4Gi`,
      },
      verificationChecks: [
        {
          command: 'kubectl apply --dry-run=client -f k8s/guardrails/limit-range.yaml',
          expected: { vi: 'Manifest `LimitRange` hợp lệ sẵn sàng ngăn chặn pod `BestEffort` không khai báo tài nguyên.', en: 'Valid `LimitRange` preventing unbounded `BestEffort` pods from landing in prod.' },
        },
        {
          command: 'echo "Mock check: distinguished container OOM (137) from kubelet node MemoryPressure eviction"',
          expected: { vi: 'Giải thích rành mạch thứ tự kubelet evict (`BestEffort` → `Burstable` → `Guaranteed`).', en: 'Correctly explains kubelet eviction order (`BestEffort` → `Burstable` → `Guaranteed`).' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao JVM hoặc Node.js vẫn bị `OOMKilled` dù memory container limit tận 1 GiB và heap app mới dùng 700 MiB?', en: 'Why do JVM or Node.js pods hit `OOMKilled` at a 1 GiB limit while heap reports only 700 MiB?' },
          answer: { vi: 'Kernel tính tổng **working set** (heap + off-heap/Buffers/Metaspace/native libraries/thread stacks), không chỉ riêng heap. Chừa 25–30% headroom trên heap cap hoặc set `MaxRAMPercentage=70.0`.', en: 'Linux cgroups enforce total working set (heap + native buffers/metaspace/thread stacks). Reserve 25–30% headroom via `MaxRAMPercentage` or `--max-old-space-size`.' },
        },
        {
          question: { vi: 'Sự khác nhau giữa `OOMKilled` do container limit và `Evicted` do node `MemoryPressure` là gì?', en: 'How does container `OOMKilled` differ from kubelet `Evicted` under `MemoryPressure`?' },
          answer: { vi: '`OOMKilled` (exit 137) là kernel giết riêng 1 container vượt `limits.memory` của chính nó (restart lại trên node cũ). `Evicted` là kubelet đẩy hẳn pod sang trạng thái `Failed` khi **tổng RAM trên node** sắp cạn, ưu tiên đuổi pod `BestEffort` trước.', en: '`OOMKilled` kills a single container breaching its own cgroup limit, whereas `Evicted` is kubelet removing pods when the **host node** runs low on memory or disk (targeting `BestEffort` first).' },
        },
      ],
      tools: ['do-tool-k8s-core', 'do-tool-linux-cli', 'do-tool-otel-prom'],
      hint: {
        vi: 'Tránh bẫy phổ biến: chỉ đặt `limits.memory` mà không đặt `requests.memory` khiến scheduler nhồi quá nhiều pod lên 1 node (overcommit) gây eviction dây chuyền.',
        en: 'Setting tight memory `limits` without accurate `requests` lets the scheduler overcommit nodes and trigger eviction storms.',
      },
      edgeCases: [
        { vi: 'Pod `Evicted` giữ `DiskPressure` từ log container hoặc `emptyDir` đầy làm Kubernetes liên tục evict lại pod mới.', en: 'Check `DiskPressure` (ephemeral storage / unrotated logs) alongside `MemoryPressure` during eviction storms.' },
        { vi: 'Node exporter/DaemonSet giám sát không đặt `priorityClassName: system-node-critical` có thể bị đuổi đầu tiên làm bạn mù telemetry!', en: 'Protect logging/metrics DaemonSets with high priority classes so outages never blind observability.' },
        { vi: 'Đặt `cpu.limit` quá thấp dễ gây CPU throttling âm thầm làm p99 nhảy vọt mà không báo restart nào.', en: 'Aggressive CPU limits cause silent CFS throttling spikes in p99 latency without restarting pods.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w15-mock-slo-burn-rate-checkout',
      day: 5,
      title: 'Mock: SLO & Burn-Rate Alerting Design for Checkout API',
      difficulty: 'Hard',
      pattern: 'End-to-End Platform Design',
      exerciseType: 'mock',
      isMockSession: true,
      timeboxMinutes: 45,
      referenceUrl: 'https://sre.google/workbook/alerting-on-slos/',
      referenceSource: 'Google SRE Workbook',
      objective: {
        vi: 'Trong 45 phút, chọn đúng SLI, đề xuất SLO thực tế (không mặc định 99.999%), tính error budget bằng phút và viết đủ bộ cảnh báo fast/slow/ticket burn-rate cho hệ thống Checkout API + Payment Gateway bên thứ ba.',
        en: 'Spend 45 minutes designing SLIs, calibrated SLOs, error-budget math, and tiered burn-rate alerts for a Checkout API relying on an external payment gateway.',
      },
      environment: '45-min Timed Mock · Prometheus / Alertmanager · OpenSLO YAML',
      prerequisites: [
        { vi: 'Thành thạo toán `99.9% / 99.95% / 99.99%` và hệ số `14.4× / 6× / 3×` (Tuần 13).', en: 'Fluent in error-budget math and `14.4×`/`6×`/`3×` multipliers (Week 13).' },
        { vi: 'Biết cách xử lý lỗi do nhà cung cấp bên thứ ba trong SLI.', en: 'Understand separating external dependency failures from internal availability budgets.' },
      ],
      steps: [
        { vi: '[0–5p] Hỏi lưu lượng đỉnh/thấp ban đêm, hợp đồng SLA với merchant, và tỷ lệ lỗi trung bình của payment gateway bên thứ ba (`99.9%`).', en: '[0–5m] Clarify peak vs overnight traffic, contractual SLA, and upstream payment-gateway reliability (`~99.9%`).' },
        { vi: '[5–15p] Chốt 2 SLI đo ở edge/ALB (Availability `!5xx` và Latency `<= 500ms`), chọn SLO khả thi `99.9%` (`43.2m/30d`) và nêu rõ lý do KHÔNG thể cam kết `99.99%` khi phụ thuộc nối tiếp vào gateway `99.9%`.', en: '[5–15m] Define edge availability + latency SLIs and defend a realistic `99.9%` SLO (explaining why serial `99.9%` dependencies cap achievable uptime).' },
        { vi: '[15–30p] Tính chính xác ngưỡng `14.4×` (`1.44%` trên `1h & 5m`), `6×` (`0.60%` trên `6h & 30m`), `3×` (`0.30%` trên `3d & 6h`) kèm `inhibit_rules` + minimum RPS floor.', en: '[15–30m] Compute exact `14.4×`, `6×`, and `3×` thresholds paired with `inhibit_rules` and minimum traffic floors.' },
        { vi: '[30–38p] Trình bày phương án kiểm thử bằng `promtool test rules` và tách alert theo nhãn `owner` (Payments vs Platform).', en: '[30–38m] Detail `promtool test rules` validation and clean Alertmanager routing to service owners.' },
        { vi: '[38–45p] Nêu Error Budget Policy khi budget < 0% và cách bổ sung synthetic canary ban đêm khi traffic thấp.', en: '[38–45m] Close with an exhausted-budget release policy and overnight synthetic probes for low-traffic windows.' },
      ],
      configSkeleton: {
        filename: 'sre/mock/checkout-burnrate-summary.yaml',
        language: 'yaml',
        code: `service: checkout-api
slo_30d:
  availability: 0.999   # 43.2 min/30d error budget (0.001)
  latency_500ms: 0.995
alerts:
  - name: CheckoutFastBurn
    burn_rate: 14.4
    threshold_ratio: 0.0144
    windows: [1h, 5m]
    severity: page
    budget_consumed_per_alert: "2% in 1h"
  - name: CheckoutSlowBurn
    burn_rate: 6.0
    threshold_ratio: 0.006
    windows: [6h, 30m]
    severity: page
    budget_consumed_per_alert: "5% in 6h"
  - name: CheckoutLowBurn
    burn_rate: 3.0
    threshold_ratio: 0.003
    windows: [3d, 6h]
    severity: ticket
    budget_consumed_per_alert: "10% in 3d"`,
      },
      verificationChecks: [
        {
          command: 'python3 -c "b=1-0.999; print(round(14.4*b,4), round(6*b,4), round(3*b,4), round(b*30*1440,1))"',
          expected: { vi: 'In chính xác `0.0144 0.006 0.003 43.2` — mọi con số đều khớp toán học.', en: 'Prints `0.0144 0.006 0.003 43.2` verifying exact threshold math.' },
        },
        {
          command: 'grep -E "windows:|severity:|budget_consumed_per_alert:" sre/mock/checkout-burnrate-summary.yaml',
          expected: { vi: 'Đầy đủ 3 tầng alert có phân biệt `page` vs `ticket`.', en: 'Covers all three burn tiers cleanly split between `page` and `ticket`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao không đặt `99.99%` cho Checkout khi Payment Gateway bên ngoài chỉ cam kết `99.9%`?', en: 'Why can Checkout not honestly promise `99.99%` while synchronously calling a `99.9%` payment gateway?' },
          answer: { vi: 'Theo luật xác suất nối tiếp (`A_total <= min(A_i)`), chỉ trừ khi có **nhiều payment gateway dự phòng tự failover** (parallel redundancy), bằng không SLO thực tế bị khóa cứng ở <= `99.9%`.', en: 'Serial availability cannot exceed the weakest hard dependency (`<= 99.9%`) unless multiple payment gateways fail over in parallel.' },
        },
        {
          question: { vi: 'Khác biệt gì giữa alerting theo `5xx` tại app vs alerting bằng synthetic check bên ngoài?', en: 'What blind spot does app-side `5xx` alerting miss that external synthetics catch?' },
          answer: { vi: 'Khi DNS hết hạn, TLS cert gãy, hoặc WAF chặn toàn bộ traffic, request không hề chạm tới app pod nên metric `5xx` của app đẹp `0%` trong khi khách hàng không vào được.', en: 'Expired TLS certs, bad DNS, or broken WAF rules block users before requests reach pods, leaving app `5xx` dashboards green during total outages.' },
        },
      ],
      tools: ['do-tool-sre-slo', 'do-tool-otel-prom'],
      hint: {
        vi: 'Trình bày rõ ràng công thức 1 dòng: `burn_rate * (1 - SLO)` — chỉ cần nhớ `14.4 / 6 / 3` là tính đúng cho mọi mức SLO!',
        en: 'Keep `burn_rate × (1 - SLO)` front and center — those three multipliers adapt to any SLO target instantly.',
      },
      edgeCases: [
        { vi: 'Tách riêng lỗi `payment_declined` (insufficient funds — lỗi nghiệp vụ hợp lệ) khỏi lỗi hệ thống `5xx`/`timeout`.', en: 'Never count legitimate card declines (`402`/`4xx`) against server availability budgets.' },
        { vi: 'Cửa hàng có lưu lượng giảm mạnh lúc 3h sáng — cần ngưỡng số request tối thiểu hoặc synthetic probe.', en: 'Guard ratio alerts with minimum-volume floors so quiet overnight blips do not spam on-call.' },
        { vi: 'Cấm nhồi 2 dịch vụ khác criticality (Checkout vs Recommendation) chung 1 SLO pool.', en: 'Isolate critical revenue paths from optional features so minor UI bugs never consume checkout budget.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w15-mock-leaked-secret-supply-chain',
      day: 6,
      title: 'Mock: Leaked Secret & Supply-Chain Incident Response',
      difficulty: 'Hard',
      pattern: 'Behavioral Trade-Off Defense',
      exerciseType: 'mock',
      isMockSession: true,
      timeboxMinutes: 45,
      referenceUrl: 'https://owasp.org/www-project-top-10-ci-cd-security-risks/',
      referenceSource: 'OWASP CI/CD Top 10',
      objective: {
        vi: 'Mock tổng kết cuối khóa (45 phút): phát hiện container prod có digest lạ chưa ký kèm token CI bị rò trong fork PR — chạy đủ quy trình Contain → Forensics → Rotate/Rebuild → Admission Hardening → Blameless Postmortem & Executive Summary.',
        en: 'Final 45-minute capstone mock: an unsigned production image digest surfaces alongside a leaked CI token — execute Contain → Forensics → Rotate/Rebuild → Admission Hardening → Executive Postmortem.',
      },
      environment: '45-min Timed Mock · AWS IAM/CloudTrail · Trivy · Cosign · OPA · Git',
      prerequisites: [
        { vi: 'Hoàn thành Tuần 14 (Vault/ESO, Trivy, Cosign, OPA, Git leak containment).', en: 'Completed Week 14 across Vault/ESO, Trivy, Cosign, OPA, and leak containment.' },
        { vi: 'Nắm vai trò IC/Comms/Scribe và viết executive update không jargon (Tuần 13).', en: 'Comfortable delivering calm IC updates and blameless postmortems (Week 13).' },
      ],
      steps: [
        { vi: '[0–5p] Khai báo SEV1 bảo mật, gọi Security Lead & IC/Comms/Scribe, đóng băng deploy tự động để chặn lây lan.', en: '[0–5m] Declare a security SEV1, engage Security + IC/Comms/Scribe, and pause automated deployments immediately.' },
        { vi: '[5–15p] Containment & Forensics: thu hồi CI token/role ngay, chụp digest & manifest đang chạy để lưu bằng chứng, kiểm tra CloudTrail / Rekor / K8s audit log xác định ai/từ đâu đẩy image.', en: '[5–15m] Revoke exposed credentials immediately, snapshot live pod manifests/digests for forensics, and audit CloudTrail, Rekor, and K8s audit logs.' },
        { vi: '[15–30p] Remediation: rebuild sạch từ commit đã xác minh trên runner cô lập, quét Trivy + xuất SBOM, ký keyless Cosign, xoay vòng mọi secret ứng dụng mà container lạ có thể đã đọc (DB, S3, Stripe), redeploy qua digest.', en: '[15–30m] Rebuild cleanly from a verified commit, scan + emit SBOM + sign with Cosign, rotate every downstream secret the rogue pod could access, and roll pods cleanly.' },
        { vi: '[30–38p] Xác minh toàn bộ pod trong cluster khớp digest đã ký qua `cosign verify` và 0 credential cũ còn hoạt động.', en: '[30–38m] Prove every running pod digest passes `cosign verify` and confirm zero stale keys remain active.' },
        { vi: '[38–45p] Chốt guardrails + thông điệp điều hành blameless: OIDC branch-scoped, pin SHA actions, OPA/Kyverno `verifyImages`, ESO dynamic secrets.', en: '[38–45m] Present structural fixes and a crisp blameless executive summary: OIDC, SHA-pinned actions, Kyverno signature gating, and dynamic Vault secrets.' },
      ],
      configSkeleton: {
        filename: 'security/mock/ir-checklist.md',
        language: 'markdown',
        code: `# Security SEV1 Checklist — Unsigned Image & Leaked CI Token
1. [00-05m] Freeze CI/CD deploys | Assign IC, Comms, SecLead, Scribe
2. [05-15m] Revoke CI token & IAM keys | Preserve pod logs & digest forensics
3. [05-15m] Audit CloudTrail + GitHub Audit Log + Registry push events + K8s Audit
4. [15-25m] Rotate EVERY secret reachable by compromised pod (DB/API/KMS grants)
5. [25-30m] Clean rebuild from verified main SHA -> Trivy + SBOM + Cosign sign -> Redeploy
6. [30-38m] Verify 100% live pods match signed digests; old creds return 401/AccessDenied
7. [38-45m] Ship guardrails: OIDC, SHA-pin actions, OPA/Kyverno verifyImages, gitleaks`,
      },
      verificationChecks: [
        {
          command: 'grep -E "Revoke|Audit CloudTrail|Rotate EVERY|cosign|OIDC" security/mock/ir-checklist.md',
          expected: { vi: 'Đủ chuỗi Containment → Forensics → Rotation → Clean Rebuild → Prevention.', en: 'Covers full Containment → Forensics → Rotation → Clean Rebuild → Prevention chain.' },
        },
        {
          command: 'echo "Capstone complete: 15 weeks / 105 days mastered under timed mock discipline"',
          expected: { vi: 'Hoàn tất trọn vẹn Mock cuối cùng và sẵn sàng bước vào phỏng vấn / vận hành production thật.', en: 'Final capstone mock complete — ready for real DevOps/SRE interviews and on-call.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao phải xoay vòng cả DB password và API key của ứng dụng dù kẻ tấn công chỉ lộ mỗi CI token?', en: 'Why rotate application DB/API secrets too when only the CI token leaked?' },
          answer: { vi: 'Nếu container lạ đã từng chạy trên cụm dù chỉ vài phút, nó có thể đã đọc và gửi ra ngoài mọi secret mount trong namespace đó. Coi toàn bộ secret trong tầm với của workload bị xâm nhập là đã bị lộ.', en: 'If a tampered image ran for even minutes, assume it exfiltrated every secret mounted into that pod/namespace. Rotate the entire reachable blast radius.' },
        },
        {
          question: { vi: 'Khi báo cáo vụ việc với lãnh đạo không chuyên (CEO/CTO), nên tránh điều gì?', en: 'What should you avoid when briefing non-specialist executives after a supply-chain incident?' },
          answer: { vi: 'Tránh đổ lỗi cá nhân và tránh chôn họ trong stack trace/lệnh CLI. Nói gọn 4 ý: tác động khách hàng (dữ liệu nào bị/không bị chạm), thời điểm đã khóa lỗ hổng, trạng thái xác minh hiện tại và chi phí/thời hạn các guardrails phòng ngừa.', en: 'Skip blame and CLI jargon. Cover four concise facts: customer/data exposure, exact containment timestamp, verification status, and preventive guardrail deadlines.' },
        },
      ],
      tools: ['do-tool-devsecops', 'do-tool-aws-core', 'do-tool-k8s-core', 'do-tool-gh-actions'],
      hint: {
        vi: 'Tuyệt đối KHÔNG chạy `kubectl rollout restart` trước khi xác minh digest thay thế đã được ký sạch và mọi secret cũ đã đổi xong.',
        en: 'Never restart compromised workloads before the clean signed digest is ready and reachable downstream secrets are rotated.',
      },
      edgeCases: [
        { vi: 'Bỏ quên persistent backdoor như cron job, K8s ClusterRoleBinding mới hoặc SSH key trong node AMI.', en: 'Audit K8s RBAC bindings, webhooks, and IAM trust policies for persistence mechanisms left behind.' },
        { vi: 'Dùng lại node worker cũ đã bị container privileged xâm phạm — terminate và thay bằng golden AMI mới.', en: 'If a compromised pod ran privileged, cordon, drain, and replace the entire underlying node from a clean golden AMI.' },
        { vi: 'Ghi chú nghĩa vụ pháp lý/thông báo khách hàng (breach notification SLA) nếu audit xác nhận truy cập PII.', en: 'Loop legal/privacy leads immediately whenever forensics confirm potential customer PII exposure.' },
      ],
    },
  ],
});
