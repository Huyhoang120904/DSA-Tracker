import type { FoundationTopic } from '@/content/schema';

export const gitReleaseSupplyChain: FoundationTopic = {
  id: 'devops-f-git-supply-chain',
  order: 3,
  readMinutes: 20,
  shortTitle: {
    vi: 'Git & Quản lý Phát hành',
    en: 'Git & Release Engineering',
  },
  badge: {
    vi: 'Nền tảng 03 · Git',
    en: 'Foundation 03 · Git',
  },
  title: {
    vi: 'Git Internals, Trunk-Based Development, SemVer & An toàn Phát hành',
    en: 'Git Internals, Trunk-Based Development, SemVer & Safe Release Engineering',
  },
  summary: {
    vi: 'Hiểu mô hình DAG bất biến của Git (blob/tree/commit/SHA), chọn trunk-based thay vì nhánh dài ngày, tự động hóa release bằng Conventional Commits + SemVer, và rollback production bằng `git revert` / `bisect` mà không phá lịch sử dùng chung.',
    en: 'Understand Git’s immutable DAG (blobs, trees, commits, SHAs), adopt trunk-based workflows over long-lived branches, automate SemVer releases with Conventional Commits, and execute safe rollbacks via `git revert` and `bisect`.',
  },
  whyItMatters: {
    vi: 'Trong DevOps hiện đại và GitOps, kho Git chính là **nguồn chân lý duy nhất** cho cả code ứng dụng lẫn cấu hình hạ tầng. Một thao tác `force-push` sai nhánh, tag bị ghi đè hay thiếu branch protection có thể xóa dấu vết audit và làm Argo CD/CI triển khai nhầm bản chưa review lên production.',
    en: 'In modern DevOps and GitOps, Git is the **single source of truth** for both application code and infrastructure. A reckless force-push, overwritten release tag, or missing branch protection destroys auditability and lets unreviewed code flow straight into production.',
  },
  concepts: [
    {
      heading: {
        vi: 'Git DAG, Content-Addressable Objects & `reflog`',
        en: 'Git DAG, Content-Addressable Objects & `reflog`',
      },
      explanation: {
        vi: 'Git lưu trữ ảnh chụp (snapshot) dưới dạng đồ thị DAG bất biến đánh địa chỉ bằng mã băm SHA-1/SHA-256: **blob** (nội dung file), **tree** (thư mục), **commit** (tree + parent + tác giả), và **tag** (nhãn). Branch chỉ là con trỏ 41 byte trỏ tới một commit.',
        en: 'Git stores snapshots as an immutable content-addressable DAG: **blobs** (file bytes), **trees** (directories), **commits** (tree + parents + metadata), and **tags**. Branches are merely movable 41-byte pointers to a commit SHA.',
      },
      bullets: [
        {
          vi: 'Commit history là dấu vết audit: Bất kỳ thay đổi nội dung hay parent nào cũng sinh SHA mới — vì thế nhánh `main` được bảo vệ cấm rewrite lịch sử.',
          en: 'Immutable audit trail: altering file bytes, timestamps, or parents produces a brand-new commit SHA, which is why protected `main` branches forbid history rewrites.',
        },
        {
          vi: 'Lưới an toàn `git reflog`: Ngay cả khi bạn lỡ `reset --hard` nhầm trên máy local, commit cũ vẫn còn sống ~30–90 ngày trong `reflog` cho tới khi GC dọn.',
          en: '`git reflog` is your local undo log: orphaned commits from a bad `reset --hard` remain recoverable for weeks before garbage collection.',
        },
        {
          vi: 'Lightweight vs Annotated Signed Tag: Release production phải dùng **annotated signed tag** (`git tag -s v2.1.0`) để ghi nhận người tạo, ngày giờ và chữ ký mật mã xác minh nguồn gốc (SLSA).',
          en: 'Always cut **annotated signed tags** (`git tag -s v2.1.0`) for releases so the tagger identity, timestamp, and cryptographic signature stay auditable.',
        },
      ],
    },
    {
      heading: {
        vi: 'Trunk-Based Development vs GitFlow',
        en: 'Trunk-Based Development vs GitFlow',
      },
      explanation: {
        vi: 'GitFlow duy trì nhiều nhánh sống lâu (`develop`, `release/*`, `hotfix/*`), làm tăng mạnh xung đột merge và kéo dài lead time. **Trunk-Based Development** giữ nhánh `main` luôn deploy được nhờ nhánh tính năng ngắn hạn (< 1–2 ngày) và feature flag.',
        en: 'GitFlow keeps multiple long-lived branches (`develop`, `release/*`, `hotfix/*`), breeding merge conflicts and batch-release lag. **Trunk-Based Development** keeps `main` continuously deployable via short-lived branches (< 1–2 days) and feature flags.',
      },
      bullets: [
        {
          vi: 'Liên hệ trực tiếp với DORA Elite: Batch thay đổi nhỏ hợp nhất hằng ngày giúp giảm Change Failure Rate và rút ngắn Lead Time từ nhiều tuần xuống dưới 1 giờ.',
          en: 'Direct link to DORA Elite: small daily merges reduce batch risk, slash Change Failure Rate, and collapse lead time from weeks to under an hour.',
        },
        {
          vi: 'Tách biệt Deploy và Release: Deploy code chưa xong lên prod sau **feature flag** đang tắt để kiểm chứng tích hợp sớm mà user chưa thấy tính năng.',
          en: 'Decouple deployment from release: merge unfinished work behind an inactive **feature flag** to integrate continuously without exposing it to customers.',
        },
        {
          vi: 'Khi nào vẫn cần release branch: Chỉ khi bạn phân phối phần mềm đóng gói đa phiên bản song song (ví dụ CLI/DB hỗ trợ đồng thời `v1.x` và `v2.x` LTS).',
          en: 'Use release branches selectively: they fit multi-version shipped products (e.g., maintaining `v1.x` and `v2.x` LTS simultaneously), not single-version SaaS APIs.',
        },
      ],
    },
    {
      heading: {
        vi: 'SemVer, Conventional Commits & Truy tìm Lỗi với `git bisect`',
        en: 'SemVer, Conventional Commits & Regression Hunting with `git bisect`',
      },
      explanation: {
        vi: 'Kết hợp **Conventional Commits** (`feat:`, `fix:`, `feat!:`) với **SemVer 2.0.0** (`MAJOR.MINOR.PATCH`) giúp CI tự tính số phiên bản, sinh changelog và cảnh báo breaking change mà không phụ thuộc thao tác tay.',
        en: 'Pairing **Conventional Commits** (`feat:`, `fix:`, `feat!:`) with **SemVer 2.0.0** (`MAJOR.MINOR.PATCH`) lets CI compute versions, generate changelogs, and flag breaking changes automatically.',
      },
      bullets: [
        {
          vi: 'Ý nghĩa hợp đồng của `MAJOR.MINOR.PATCH`: `PATCH` sửa lỗi tương thích ngược, `MINOR` thêm tính năng tương thích ngược, `MAJOR` chứa thay đổi phá vỡ API/values/schema.',
          en: '`MAJOR.MINOR.PATCH` contract: `PATCH` for backward-compatible fixes, `MINOR` for compatible features, and `MAJOR` for breaking API, chart, or schema changes.',
        },
        {
          vi: 'Pin SHA/tag bất biến: Trong CI/CD và Dockerfile, tránh dùng nhánh `main` hay tag động `:latest`; luôn phát hành theo SHA hoặc SemVer bất biến.',
          en: 'Reference immutable versions: avoid mutable `:latest` tags or bare branch refs in production deploys — tie artifacts directly to commit SHAs or locked SemVer tags.',
        },
        {
          vi: '`git bisect run` tìm commit hỏng trong `O(log N)`: Qua 1.000 commit chỉ mất ~10 bước tự động chạy smoke test thay vì đọc diff bằng mắt suốt buổi.',
          en: '`git bisect run` isolates regressions in `O(log N)` steps — roughly 10 automated smoke-test runs to pinpoint a culprit across 1,000 commits.',
        },
      ],
    },
    {
      heading: {
        vi: 'Branch Protection, CODEOWNERS & Rollback An toàn',
        en: 'Branch Protection, CODEOWNERS & Safe Rollback Playbooks',
      },
      explanation: {
        vi: 'Kiểm soát rủi ro thay đổi bắt đầu ngay trên repository: bắt buộc CI xanh, tối thiểu 1–2 reviewer (theo `CODEOWNERS` cho thư mục `infra/` hoặc `.github/workflows/`), cấm force-push và luôn hoàn tác bằng `git revert` tạo commit mới.',
        en: 'Change safety starts at the repository boundary: require green status checks, enforce `CODEOWNERS` reviews on sensitive paths (`infra/`, `.github/workflows/`), block force-pushes, and always roll back via forward `git revert` commits.',
      },
      bullets: [
        {
          vi: '`git revert -m 1 <merge-sha>` là chuẩn vàng trên `main`: Giữ nguyên bằng chứng commit lỗi đã từng tồn tại và cho phép rollback gọn trong 1 PR được CI kiểm tra.',
          en: 'Use `git revert -m 1 <merge-sha>` for bad merges on `main`: it preserves full history, keeps audit logs intact, and flows cleanly through normal CI checks.',
        },
        {
          vi: 'Bẫy khi re-merge sau revert: Nếu revert một PR rồi sửa lỗi sau đó, phải **revert lại commit revert** hoặc tạo commit mới trước khi merge lại — nếu không Git coi thay đổi đã có và bỏ qua.',
          en: 'Remember the revert-of-a-revert trap: re-merging the same branch after reverting ignores prior diffs unless you revert the revert commit or cherry-pick fresh commits.',
        },
        {
          vi: 'Secret scanning bằng pre-commit + CI: Hook trên máy dev (`gitleaks`/`detect-secrets`) tiện lợi nhưng có thể bị `--no-verify` bỏ qua — luôn chạy lại trên server CI bắt buộc.',
          en: 'Enforce secret scanning on the server too: local pre-commit hooks (`gitleaks`) catch mistakes early yet are bypassed by `--no-verify`; always gate merges in CI.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Trên nhánh dùng chung (`main`/`release/*`), **chỉ `git revert`**, tuyệt đối cấm `git reset --hard` + `git push --force`.',
      en: 'On shared branches (`main`/`release/*`), **only use `git revert`** — never rewrite published history with `reset --hard` and `push --force`.',
    },
    {
      vi: 'Mọi đường dẫn nhạy cảm (`.github/workflows/`, `terraform/prod/`, `charts/*/values-prod.yaml`) phải nằm trong **`CODEOWNERS`** và bắt buộc review riêng.',
      en: 'Protect high-blast-radius paths (`.github/workflows/`, `terraform/prod/`, prod Helm values) via **`CODEOWNERS`** required reviews.',
    },
    {
      vi: 'Tag release và commit gắn trực tiếp vào **build artifact SHA** để lúc 2 giờ sáng sự cố có thể trả lời trong 10 giây: "production đang chạy chính xác commit nào?"',
      en: 'Embed the exact **Git commit SHA** in every image label and `/version` endpoint so on-call knows what is live in under 10 seconds.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Thao tác Git', en: 'Git Operation' },
      { vi: 'An toàn trên `main`?', en: 'Safe on Shared `main`?' },
      { vi: 'Khi nào Nên Dùng', en: 'Recommended Use Case' },
    ],
    rows: [
      {
        label: 'git revert -m 1 <sha>',
        metric: 'Yes (creates new commit)',
        note: {
          vi: 'Rollback production chuẩn, giữ nguyên audit trail và chạy qua PR/CI.',
          en: 'Standard prod rollback preserving audit history and CI validation.',
        },
      },
      {
        label: 'git rebase -i main',
        metric: 'No (rewrites SHAs)',
        note: {
          vi: 'Chỉ dùng dọn dẹp commit trên nhánh feature cá nhân trước khi merge.',
          en: 'Use only on unshared feature branches to keep PR commits atomic.',
        },
      },
      {
        label: 'git push --force-with-lease',
        metric: 'Feature branch only',
        note: {
          vi: 'An toàn hơn `--force` vì từ chối ghi đè nếu đồng đội vừa push thêm.',
          en: 'Safer than `--force` on personal branches; aborts on upstream changes.',
        },
      },
      {
        label: 'git bisect run <cmd>',
        metric: 'Yes (read-only hunt)',
        note: {
          vi: 'Tìm nhị phân commit gây bug trong `O(log N)` bằng bài test tự động.',
          en: 'Automated `O(log N)` binary search to isolate the breaking commit.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Rollback khẩn cấp merge commit + kiểm tra nhanh bằng `bisect`',
        en: 'Emergency merge rollback + automated `git bisect` hunt',
      },
      complexity: 'O(log N) regression isolation',
      code: `# 1. Emergency safe rollback of a bad merge on main
git fetch origin main
git checkout -b hotfix/revert-pr-412 origin/main
git revert -m 1 <merge-commit-sha>
git push -u origin hotfix/revert-pr-412
# Open PR -> wait for green CI -> merge -> CD deploys clean artifact

# 2. Find exact commit that introduced a failing smoke test
git bisect start HEAD v2.3.0
git bisect run ./scripts/smoke-test.sh
git bisect reset`,
      explanation: {
        vi: 'Cờ `-m 1` chỉ cho Git biết parent thứ nhất (`main`) là luồng lịch sử chính cần giữ lại khi hoàn tác merge commit.',
        en: '`-m 1` selects the first parent (`main` mainline) when computing the inverse diff of a merge commit.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Để mật khẩu/token lỡ commit rồi chỉ xóa bằng commit mới — secret vẫn nằm vĩnh viễn trong lịch sử Git và phải **xoay vòng (rotate) khóa ngay lập tức** trước khi dọn repo.',
      en: 'Deleting a leaked token in a follow-up commit leaves it readable in Git history forever — **rotate the credential immediately** before rewriting history.',
    },
    {
      vi: 'Dùng `git push --force` trên nhánh dùng chung làm mất commit của đồng đội và làm lệch SHA mà hệ thống CI/GitOps đang tham chiếu.',
      en: 'Force-pushing shared branches drops teammates’ commits and invalidates SHAs referenced by CI logs and GitOps audit trails.',
    },
    {
      vi: 'Dịch chuyển (move) một release tag cũ `v1.2.0` trỏ sang commit mới — phá vỡ khả năng tái lập bản build và đánh lừa cache artifact/Helm.',
      en: 'Force-moving an existing release tag (`v1.2.0`) breaks reproducible builds and poisons downstream artifact and chart caches.',
    },
    {
      vi: 'Tin rằng Git hook local (`.git/hooks/pre-commit`) đủ bảo vệ repository trong khi dev có thể bỏ qua dễ dàng bằng `--no-verify` hoặc chưa cài hook.',
      en: 'Relying solely on local pre-commit hooks for policy or secret scanning fails whenever someone bypasses them with `--no-verify`.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f3-q1',
      question: {
        vi: 'Khác biệt cốt lõi giữa `git revert` và `git reset --hard` khi cần hoàn tác một thay đổi đã deploy từ nhánh `main`?',
        en: 'What is the operational difference between `git revert` and `git reset --hard` when rolling back a bad change already merged to `main`?',
      },
      answer: {
        vi: '`git revert` tạo **commit mới** đảo ngược diff và giữ nguyên lịch sử audit (an toàn với branch protection và đồng đội). `git reset --hard` xóa con trỏ lịch sử, buộc phải `force-push` gây rối mọi clone và mất dấu vết kiểm toán.',
        en: '`git revert` adds a **new inverse commit** preserving audit history and working cleanly with branch protection. `git reset --hard` moves history backward, forcing destructive rewrites on teammates and CI.',
      },
    },
    {
      id: 'do-f3-q2',
      question: {
        vi: 'Tại sao cờ `-m 1` bắt buộc khi chạy `git revert <merge-sha>`?',
        en: 'Why do you pass `-m 1` when running `git revert` on a merge commit?',
      },
      answer: {
        vi: 'Vì merge commit có **hai parent** (thường parent 1 là nhánh `main`, parent 2 là nhánh tính năng). `-m 1` nói rõ cho Git biết ta muốn giữ dòng lịch sử của `main` và hoàn tác thay đổi đến từ nhánh tính năng.',
        en: 'Merge commits have **two parents** (typically parent 1 = `main`, parent 2 = feature branch). `-m 1` tells Git to keep `main`’s mainline and undo the changes introduced by the feature branch.',
      },
    },
    {
      id: 'do-f3-q3',
      question: {
        vi: 'Trong Trunk-Based Development, làm sao merge một tính năng đang làm dở 5 ngày mà vẫn không làm hỏng production?',
        en: 'In Trunk-Based Development, how do engineers merge a 5-day feature safely without breaking production?',
      },
      answer: {
        vi: 'Chia nhỏ thành các PR sống ngắn (< 1–2 ngày) và giấu hành vi mới sau **feature flag** mặc định tắt (hoặc kỹ thuật branch-by-abstraction). Tách bạch hoàn toàn bước *deploy* khỏi bước *release*.',
        en: 'Break it into short-lived PRs (< 1–2 days) gated behind a default-off **feature flag** (or branch by abstraction), separating deployment from user-facing release.',
      },
    },
    {
      id: 'do-f3-q4',
      question: {
        vi: 'Một API key AWS vừa bị push nhầm lên nhánh public rồi 30 giây sau bị xóa bằng commit mới. Việc đầu tiên phải làm là gì?',
        en: 'An AWS access key was accidentally pushed to a public repo and deleted in a follow-up commit 30 seconds later. What is step one?',
      },
      answer: {
        vi: '**Vô hiệu hóa và xoay vòng (revoke/rotate) khóa trên AWS IAM ngay lập tức**, sau đó kiểm tra CloudTrail tìm truy cập trái phép. Bot quét GitHub thu thập key trong vài giây — xóa commit không hề vô hiệu hóa khóa.',
        en: '**Revoke and rotate the IAM key immediately**, then audit CloudTrail for unauthorized usage. Automated bots scrape pushed secrets in seconds; deleting history never cancels a live credential.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Pro Git Book (2nd Edition)',
      authorOrSource: 'Scott Chacon & Ben Straub',
      kind: 'book',
      url: 'https://git-scm.com/book/en/v2',
      sectionHint: {
        vi: 'Ch. 3 (Branching & Rebase), Ch. 7 (Debugging / Bisect) và Ch. 10 (Git Internals)',
        en: 'Ch. 3 (Branching & Rebasing), Ch. 7 (Bisect & Debugging), and Ch. 10 (Git Internals)',
      },
      whyRead: {
        vi: 'Hiểu sâu cách Git lưu object và ref giúp xử lý bình tĩnh mọi tình huống xung đột hay khôi phục lịch sử.',
        en: 'Deep fluency with Git’s object model turns scary recovery and bisect moments into calm routine.',
      },
      estimatedTime: '45 min (selected chapters)',
      level: 'core',
    },
    {
      title: 'Trunk Based Development',
      authorOrSource: 'Paul Hammant',
      kind: 'docs',
      url: 'https://trunkbaseddevelopment.com/',
      sectionHint: {
        vi: 'Xem Scaled Trunk-Based Development, Feature Flags và Branch by Abstraction',
        en: 'Read Scaled Trunk-Based Development, Feature Flags, and Branch by Abstraction',
      },
      whyRead: {
        vi: 'Chỉ rõ cách đội lớn vẫn release hằng ngày mà không cần nhánh `develop` rối rắm.',
        en: 'Practical blueprint for continuous integration and high DORA frequency across growing teams.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'SLSA — Supply-chain Levels for Software Artifacts',
      authorOrSource: 'OpenSSF',
      kind: 'docs',
      url: 'https://slsa.dev/',
      sectionHint: {
        vi: 'Đọc phần Threats overview và Provenance requirements (Level 1–3)',
        en: 'Review the Threats overview and Build Provenance levels (L1–L3)',
      },
      whyRead: {
        vi: 'Nối kết quy trình Git sạch trực tiếp với bảo mật chuỗi cung ứng CI/CD ở tuần 14.',
        en: 'Connects clean source-control integrity directly to downstream CI/CD artifact signing and provenance.',
      },
      estimatedTime: '15 min',
      level: 'reference',
    },
  ],
  resourceIds: ['do-pro-git', 'do-conventional-commits', 'do-semver', 'do-trunk-based', 'do-slsa'],
};
