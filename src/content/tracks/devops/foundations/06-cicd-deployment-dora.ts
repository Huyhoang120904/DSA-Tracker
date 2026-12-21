import type { FoundationTopic } from '@/content/schema';

export const cicdDeploymentDora: FoundationTopic = {
  id: 'devops-f-cicd-dora',
  order: 6,
  readMinutes: 24,
  shortTitle: {
    vi: 'CI/CD & DORA',
    en: 'CI/CD & DORA',
  },
  badge: {
    vi: 'Nền tảng 06 · Delivery',
    en: 'Foundation 06 · Delivery',
  },
  title: {
    vi: 'CI/CD, Chiến lược Deploy An toàn, OIDC Không Khóa Tĩnh & DORA Metrics',
    en: 'CI/CD Pipelines, Progressive Deployment Strategies, Keyless OIDC & DORA Metrics',
  },
  summary: {
    vi: 'Thiết kế pipeline build-once/promote-many nhanh và an toàn với GitHub Actions, xác thực cloud không static key qua OIDC, so sánh Rolling/Blue-Green/Canary/Feature Flags, và dùng 4 chỉ số DORA để dẫn dắt cải tiến thật.',
    en: 'Design fast, hardened build-once/promote-many pipelines in GitHub Actions, replace long-lived cloud keys with OIDC federation, compare Rolling, Blue-Green, Canary, and Feature Flags, and drive reliability improvements with the four DORA metrics.',
  },
  whyItMatters: {
    vi: 'Một pipeline chậm 30 phút khiến kỹ sư gộp PR khổng lồ và ngại sửa hotfix, làm tăng mạnh tỷ lệ lỗi production. Ngược lại, CI giữ AWS access key dài hạn hoặc cho phép deploy trực tiếp mà không có canary/auto-rollback biến mỗi lần merge thành một canh bạc an ninh và độ tin cậy.',
    en: 'Slow 30-minute pipelines encourage giant batched PRs that amplify outage blast radius, while pipelines carrying static cloud keys or shipping straight to 100% traffic turn every routine merge into a security and availability gamble.',
  },
  concepts: [
    {
      heading: {
        vi: 'Nguyên tắc Build Once, Promote Many & Kiến trúc Artifact Bất biến',
        en: 'Build Once, Promote Many & Immutable Artifact Promotion',
      },
      explanation: {
        vi: 'Chỉ biên dịch container image **một lần duy nhất** trên commit SHA, gắn digest bất biến (`sha256:...`), chạy test/scan trên đúng binary đó rồi quảng bá (promote) chính digest đó từ staging lên production. Cấu hình khác nhau theo môi trường phải nạp lúc runtime qua biến môi trường hoặc ConfigMap/Secret, không bao giờ rebuild riêng image cho prod.',
        en: 'Compile your container image **once** per commit SHA, pin it by immutable digest (`sha256:...`), test and scan that exact artifact, and promote it unchanged across staging and production. Environment differences belong strictly in runtime config, never separate environment builds.',
      },
      bullets: [
        {
          vi: 'Tránh bẫy `:latest` và `:prod`: Tag mutable có thể bị ghi đè khiến pod đang chạy bản khác nhau giữa các node và phá hỏng khả năng rollback chính xác.',
          en: 'Avoid mutable `:latest` or `:prod` tags: overwritten tags cause mixed versions across nodes and make deterministic rollbacks impossible.',
        },
        {
          vi: 'Tối ưu tốc độ CI bằng caching theo tầng: Tách cache dependency (`package-lock.json` / `go.sum`) và Docker BuildKit layer cache (`type=gha`) để build thường ngày hoàn tất dưới `5 phút`.',
          en: 'Keep feedback tight (< `5 min`) by caching dependency manifests and Docker BuildKit layers (`type=gha`) separately from volatile application source layers.',
        },
        {
          vi: 'Concurrency groups & approvals: Dùng `concurrency.cancel-in-progress: true` cho PR branch để bỏ build cũ lỗi thời, nhưng **tắt cancel** trên nhánh deploy prod để không ngắt dở quá trình migration.',
          en: 'Use `cancel-in-progress: true` for stale PR runs, yet **disable cancellation** on production deploy jobs so database migrations or rollouts never abort mid-flight.',
        },
      ],
    },
    {
      heading: {
        vi: 'Xác thực Keyless bằng OIDC & Bảo mật Runner CI/CD',
        en: 'Keyless Cloud Auth via OIDC & Runner Hardening',
      },
      explanation: {
        vi: 'Lưu `AWS_ACCESS_KEY_ID` và `AWS_SECRET_ACCESS_KEY` trong GitHub Secrets tạo ra mục tiêu tấn công dài hạn: chỉ cần một action bên thứ ba bị chiếm quyền là kẻ xấu rút được key vĩnh viễn. **OIDC federation** cho phép GitHub Actions đổi một JWT ngắn hạn (gắn chặt với repo, branch, environment) lấy chứng thực STS AWS tự hết hạn sau 15–60 phút.',
        en: 'Long-lived cloud keys stored in CI secrets turn any compromised workflow dependency into persistent account access. **OIDC federation** exchanges a short-lived signed JWT scoped to exact repository, branch, and environment claims for ephemeral cloud STS credentials that expire automatically.',
      },
      bullets: [
        {
          vi: 'Trust policy hẹp nhất có thể: Trong IAM `Condition`, bắt buộc kiểm tra `token.actions.githubusercontent.com:sub` khớp `repo:org/app:environment:production` (chặn PR fork và branch lạ).',
          en: 'Pin the IAM trust condition strictly to `repo:org/app:environment:production` so pull requests, forks, and feature branches can never assume the production role.',
        },
        {
          vi: 'Pin action bằng commit SHA đầy đủ (40 ký tự): Tag `@v4` có thể bị di chuyển âm thầm; SHA bất biến ngăn tấn công chuỗi cung ứng kiểu force-push tag.',
          en: 'Pin third-party GitHub Actions to full 40-character commit SHAs rather than movable major tags (`@v4`) to eliminate silent tag-hijack supply-chain attacks.',
        },
        {
          vi: 'Nguyên tắc `permissions` tối thiểu & chống script injection: Mặc định đặt `permissions: contents: read` ở cấp workflow và truyền `${{ github.event.pull_request.title }}` qua biến môi trường `env:` thay vì nội suy thẳng vào `run:`.',
          en: 'Set top-level `permissions: contents: read` (granting `id-token: write` only per deploy job) and pass untrusted event fields via `env:` instead of direct `${{ ... }}` interpolation inside `run:`.',
        },
      ],
    },
    {
      heading: {
        vi: 'Chiến lược Deploy Tiến dần: Rolling, Blue-Green, Canary & Feature Flags',
        en: 'Deployment Strategies: Rolling, Blue-Green, Canary & Feature Flags',
      },
      explanation: {
        vi: 'Deploy code (đưa container mới lên server) phải tách biệt với release tính năng (bật hành vi mới cho user). Chọn chiến lược phụ thuộc vào khả năng rollback nhanh, chi phí hạ tầng dự phòng kép và yêu cầu tương thích ngược của schema cơ sở dữ liệu.',
        en: 'Separating **deployment** (putting new bits on servers) from **release** (exposing new behavior to users) cuts incident severity dramatically. Pick your rollout pattern based on rollback speed, spare capacity cost, and database migration compatibility.',
      },
      bullets: [
        {
          vi: 'Rolling Update: Mặc định của Kubernetes (`maxUnavailable: 0`, `maxSurge: 1`). Tiết kiệm tài nguyên nhưng trong vài phút chuyển tiếp hai phiên bản chạy song song và rollback chậm hơn Blue-Green.',
          en: 'Rolling updates swap pods incrementally (`maxUnavailable: 0`, `maxSurge: 1`): zero duplicate fleet cost, though both versions serve traffic simultaneously during rollout.',
        },
        {
          vi: 'Blue-Green: Giữ song song hai cụm giống hệt nhau (Blue sống, Green mới), chạy smoke test xong mới chuyển router/LB 100%. Rollback gần như tức thì (`< 10s`), nhưng tốn gấp đôi compute tạm thời và cần chú ý migration schema tương thích cả hai bản.',
          en: 'Blue-Green stands up an identical idle environment (Green), validates it, and flips traffic instantaneously. Rollbacks take seconds, at the cost of 2× peak compute and backward-compatible DB schemas.',
        },
        {
          vi: 'Canary + Feature Flags: Đẩy `5% → 25% → 100%` lưu lượng kèm cổng kiểm tra SLI tự động (ví dụ 5xx > 1% hoặc p95 > 500 ms thì tự rollback). Kết hợp **Expand-and-Contract** cho DB migration để rollback code không làm gãy dữ liệu.',
          en: 'Canary shifts `5% → 25% → 100%` traffic gated by automated SLI checks (auto-aborting on 5xx spikes or p95 regressions). Pair with **Expand-and-Contract** DB migrations so code rollbacks stay safe.',
        },
      ],
    },
    {
      heading: {
        vi: 'DORA Metrics: Đo lường Cân bằng giữa Tốc độ & Độ ổn định',
        en: 'DORA Metrics: Balancing Delivery Velocity and Operational Stability',
      },
      explanation: {
        vi: 'Bốn chỉ số nghiên cứu **DORA** không phải công cụ để ép KPI cá nhân mà là bảng đo sức khỏe hệ thống phân phối. Hai chỉ số **throughput** (Tần suất Deploy, Lead Time) và hai chỉ số **stability** (Tỷ lệ lỗi thay đổi, Thời gian khôi phục) luôn đi thành cặp để ngăn team đánh đổi tốc độ lấy sập hệ thống.',
        en: 'The four **DORA** metrics measure system delivery health — never individual developer output. Two **throughput** metrics (Deployment Frequency, Lead Time) pair directly with two **stability** metrics (Change Failure Rate, Failed Deployment Recovery Time) so velocity cannot mask fragility.',
      },
      bullets: [
        {
          vi: 'Deployment Frequency & Lead Time for Changes: Team **Elite** deploy nhiều lần/ngày và thời gian từ commit đến production `< 1 giờ` nhờ batch nhỏ, test tự động tin cậy và bỏ cổng duyệt tay rườm rà.',
          en: 'Elite teams deploy on-demand (multiple times daily) with commit-to-production Lead Time `< 1 hour` by shrinking batch sizes and replacing manual gates with trustworthy automated checks.',
        },
        {
          vi: 'Change Failure Rate (CFR) & Recovery Time (MTTR): Tỷ lệ deploy gây incident hoặc cần rollback nên dưới `5%`, và thời gian khôi phục dịch vụ `< 1 giờ` nhờ runbook rõ ràng, canary tự rollback và feature flag kill-switch.',
          en: 'Target Change Failure Rate `< 5%` and Recovery Time `< 1 hour` via automated canary rollbacks, feature-flag kill switches, and well-rehearsed rollback runbooks.',
        },
        {
          vi: 'Goodhart’s Law: Nếu lấy số lượng deploy để thưởng, kỹ sư sẽ chẻ commit rỗng vô nghĩa; luôn theo dõi **xu hướng cùng nhau** với SLO error budget và sự mệt mỏi của trực on-call.',
          en: 'Guard against Goodhart’s Law: incentivizing deploy counts creates empty commits. Always review all four metrics jointly alongside customer SLOs and on-call burden.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tối ưu CI vòng lặp nhanh (`< 5–8 phút`) cho unit/lint/security scan; đẩy e2e test nặng sang song song hoặc trước bước promote prod để lập trình viên không mất nhịp.',
      en: 'Keep PR feedback checks under `5–8 minutes` via parallelism and caching; run slow end-to-end suites asynchronously or at promotion gates.',
    },
    {
      vi: 'Luôn dùng **Expand-and-Contract** cho thay đổi schema DB: (1) thêm cột nullable, (2) ghi kép, (3) backfill, (4) đọc cột mới, (5) xóa cột cũ ở release sau — rollback code mọi lúc đều an toàn.',
      en: 'Apply **Expand-and-Contract** for database migrations (add nullable → dual-write → backfill → switch reads → drop old in a later release) so instant app rollbacks never break queries.',
    },
    {
      vi: 'Mọi bước deploy production phải hỗ trợ khôi phục trong **một thao tác** (`helm rollback`, `argocd`, hoặc flip traffic Blue-Green) và đã từng chạy thử thật trước sự cố.',
      en: 'Every production deployment path must offer a **one-command rollback** verified in staging before it is ever needed during a live outage.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Chiến lược Deploy', en: 'Deployment Strategy' },
      { vi: 'Rủi ro & Tốc độ Rollback', en: 'Blast Radius & Rollback' },
      { vi: 'Chi phí & Điều kiện cần', en: 'Cost & Prerequisite' },
    ],
    rows: [
      {
        label: 'Rolling Update',
        metric: 'Medium · Minutes',
        note: {
          vi: 'Không tốn thêm cụm kép; đòi hỏi readiness probe chuẩn và API tương thích ngược.',
          en: 'Minimal extra compute; requires accurate readiness probes and backward-compatible versions.',
        },
      },
      {
        label: 'Blue-Green',
        metric: 'High switch · < 10s',
        note: {
          vi: 'Rollback tức thì bằng chuyển traffic LB, nhưng cần 2× compute lúc deploy.',
          en: 'Near-instant traffic flip rollback, requiring 2× peak capacity during cutover.',
        },
      },
      {
        label: 'Canary (5→25→100%)',
        metric: 'Low (5%) · Automated',
        note: {
          vi: 'Cần L7 router chia % và metric SLI tự động để abort trước khi lan rộng.',
          en: 'Needs weighted L7 routing and reliable automated SLI checks to halt bad releases early.',
        },
      },
      {
        label: 'Feature Flags',
        metric: 'Per-user · Instant',
        note: {
          vi: 'Tách deploy khỏi release; phải dọn flag cũ định kỳ để tránh nợ kỹ thuật.',
          en: 'Decouples deploy from release; schedule flag retirement to prevent branching sprawl.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'GitHub Actions tối thiểu quyền: AWS OIDC Keyless + Build Digest + SHA Pin',
        en: 'Hardened GitHub Actions Deploy: Keyless AWS OIDC, Digest Pin & Least Privilege',
      },
      complexity: 'CI Security Baseline',
      code: `permissions:
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    permissions:
      contents: read
      id-token: write # Required strictly for OIDC JWT exchange
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c199c26e07a166bc970b6b # v4.0.2
        with:
          role-to-assume: arn:aws:iam::123456789012:role/gha-prod-deploy
          aws-region: ap-southeast-1
      - name: Deploy immutable image digest
        env:
          IMAGE_DIGEST: \${{ needs.build.outputs.digest }}
        run: |
          helm upgrade --install api ./charts/api \\
            --set image.digest="$IMAGE_DIGEST" --atomic --timeout 5m`,
      explanation: {
        vi: 'Lưu ý ba chốt bảo mật chính: `id-token: write` chỉ cấp riêng ở job deploy, `IMAGE_DIGEST` đi qua `env:` để tránh injection, và `--atomic` tự rollback Helm release nếu readiness probe thất bại.',
        en: 'Three key guardrails: `id-token: write` is scoped strictly to the deploy job, `IMAGE_DIGEST` passes through `env:` to block injection, and `--atomic` reverts Helm automatically on failed readiness probes.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Để lộ `AWS_SECRET_ACCESS_KEY` tĩnh trong repo/org secret thay vì OIDC federation, khiến blast radius kéo dài vô hạn khi bị rò rỉ token.',
      en: 'Storing static long-lived cloud keys in CI secrets instead of OIDC roles turns one leaked log or action into indefinite account compromise.',
    },
    {
      vi: 'Nội suy trực tiếp `${{ github.event.pull_request.title }}` trong block `run:`, mở lỗ hổng command injection trực tiếp từ PR ngoài (poisoned pipeline execution).',
      en: 'Interpolating untrusted event fields directly inside `run:` shell commands allows arbitrary command injection via malicious PR titles or branch names.',
    },
    {
      vi: 'Dùng `DROP COLUMN` hoặc `NOT NULL` không default trong cùng migration với bản code mới, làm hỏng hoàn toàn khả năng rollback blue-green/canary khi sự cố nổ ra.',
      en: 'Running destructive schema changes (`DROP COLUMN`, tight `NOT NULL`) in the same release as app code eliminates safe rollback paths when new pods fail.',
    },
    {
      vi: 'Bật canary 5% nhưng **không có cảnh báo hay auto-abort gắn SLI** — kết quả là lỗi vẫn lọt qua 100% vì không ai nhìn dashboard trong lúc chờ pipeline.',
      en: 'Shipping a 5% canary without automated SLI abort gates just delays a 100% outage because nobody watches dashboards continuously during promotion.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f6-q1',
      question: {
        vi: 'Vì sao build riêng một Docker image cho staging và một image khác cho production làm mất ý nghĩa của bước kiểm thử staging?',
        en: 'Why does rebuilding a separate Docker image for production undermine everything tested in staging?',
      },
      answer: {
        vi: 'Vì dependency mới hơn, patch OS hoặc build flag khác có thể lọt vào image prod dù cùng commit SHA. Chỉ khi quảng bá đúng **image digest bất biến** đã qua test/scan ở staging mới đảm bảo "what you tested is what you ship".',
        en: 'Floating dependency updates, base-image patches, or build-arg drift can yield a different binary for production. Promoting the exact immutable `sha256` digest guarantees production runs the exact bytes validated in staging.',
      },
    },
    {
      id: 'do-f6-q2',
      question: {
        vi: 'Tại sao trust policy OIDC của AWS IAM phải ràng buộc cả `environment` hoặc `refs/heads/main`, thay vì chỉ `repo:org/*`?',
        en: 'Why should an AWS IAM OIDC trust policy restrict `sub` to a specific branch or environment instead of `repo:org/*`?',
      },
      answer: {
        vi: 'Với wildcard `repo:org/*`, bất kỳ branch tính năng, repo sandbox hay workflow thiếu kiểm soát nào trong tổ chức cũng xin được quyền assume role production. Khóa chặt `sub` tới `environment:production` buộc deploy đi qua reviewer và rule bảo vệ nhánh.',
        en: 'A broad `repo:org/*` wildcard lets any sandbox repo or unreviewed branch mint production STS credentials. Scoping `sub` to `environment:production` enforces branch protection and required reviewers at the cloud boundary.',
      },
    },
    {
      id: 'do-f6-q3',
      question: {
        vi: 'Làm thế nào để giữ Deployment Frequency cao mà không làm tăng Change Failure Rate?',
        en: 'How can a team increase Deployment Frequency without spiking Change Failure Rate?',
      },
      answer: {
        vi: 'Giảm kích thước mỗi batch thay đổi (trunk-based PR nhỏ), đầu tư test tự động đáng tin cậy + canary auto-rollback dựa trên SLI, và tách code deploy khỏi feature launch bằng feature flag.',
        en: 'Shrink batch sizes via trunk-based development, invest in fast deterministic tests paired with SLI-gated canary rollbacks, and decouple code deploys from user exposure using feature flags.',
      },
    },
    {
      id: 'do-f6-q4',
      question: {
        vi: 'Đâu là rủi ro lớn nhất khi triển khai Blue-Green trên ứng dụng có cơ sở dữ liệu quan hệ đang hoạt động?',
        en: 'What is the trickiest part of executing a Blue-Green switch for a service backed by a relational database?',
      },
      answer: {
        vi: 'Cả Blue lẫn Green đều truy cập chung một DB tại khoảnh khắc chuyển traffic. Vì vậy mọi thay đổi schema phải tương thích ngược hai chiều (Expand-and-Contract) để khi rollback tức thì từ Green về Blue, code cũ vẫn đọc/ghi bình thường.',
        en: 'Blue and Green share the same live database during cutover and rollback. Schema changes must remain backward-compatible (Expand-and-Contract) so reverting traffic from Green to Blue never breaks queries.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'DORA Research — Four Keys & Annual State of DevOps',
      authorOrSource: 'dora.dev',
      kind: 'blog',
      url: 'https://dora.dev/',
      sectionHint: {
        vi: 'Đọc phần định nghĩa 4 chỉ số cốt lõi và phân biệt performance cluster (Low → Elite)',
        en: 'Review the four key metric definitions and throughput/stability pairing research',
      },
      whyRead: {
        vi: 'Nguồn nghiên cứu thực chứng chuẩn ngành chứng minh tốc độ và độ ổn định bổ trợ nhau chứ không loại trừ nhau.',
        en: 'Empirical industry benchmark showing that elite velocity and low failure rates reinforce one another when supported by sound CI/CD practices.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'GitHub Actions — Security Hardening with OpenID Connect',
      authorOrSource: 'GitHub Docs',
      kind: 'docs',
      url: 'https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/about-security-hardening-with-openid-connect',
      sectionHint: {
        vi: 'Tập trung vào cấu trúc JWT claim `sub` và mẫu trust policy IAM cho AWS',
        en: 'Focus on OIDC `sub` claim formatting and least-privilege AWS IAM trust policies',
      },
      whyRead: {
        vi: 'Hướng dẫn chính thức từng bước giúp loại bỏ hoàn toàn AWS static access key khỏi CI/CD pipeline.',
        en: 'Official implementation reference for replacing long-lived static cloud credentials with ephemeral federated roles.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'GitHub Actions — Security Hardening Guides',
      authorOrSource: 'GitHub Docs',
      kind: 'docs',
      url: 'https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions',
      sectionHint: {
        vi: 'Đọc kỹ mục SHA pinning, `GITHUB_TOKEN` permissions và script injection',
        en: 'Focus on full commit SHA pinning, default `GITHUB_TOKEN` scoping, and script injection prevention',
      },
      whyRead: {
        vi: 'Đóng kín các lỗ hổng phổ biến nhất bị khai thác trên workflow CI công khai và nội bộ.',
        en: 'Practical defense checklist against the top workflow injection and third-party action hijack vectors.',
      },
      estimatedTime: '20 min',
      level: 'reference',
    },
    {
      title: 'OWASP Top 10 CI/CD Security Risks',
      authorOrSource: 'OWASP Foundation',
      kind: 'docs',
      url: 'https://owasp.org/www-project-top-10-ci-cd-security-risks/',
      sectionHint: {
        vi: 'Đọc CICD-SEC-1 (Flow Control), CICD-SEC-4 (PPE) và CICD-SEC-6 (Credential Hygiene)',
        en: 'Prioritize CICD-SEC-1 (Flow Control), CICD-SEC-4 (Poisoned Pipeline Execution), and CICD-SEC-6',
      },
      whyRead: {
        vi: 'Hệ thống hóa cách kẻ tấn công nhắm vào build runner như cửa hậu bước vào production.',
        en: 'Structured threat model explaining how attackers target CI/CD runners as a lateral path into production.',
      },
      estimatedTime: '25 min',
      level: 'deep',
    },
  ],
  resourceIds: ['do-gha-docs', 'do-gha-oidc', 'do-gha-security', 'do-dora', 'do-owasp-cicd'],
};
