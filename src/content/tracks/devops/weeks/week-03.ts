import { defineWeek, type LabLesson } from '@/content/schema';

export const week03 = defineWeek<LabLesson>({
  week: 3,
  phase: 1,
  title: {
    vi: 'Quy trình Git & Kỹ thuật Release: Trunk-Based, Rebase/Bisect, Hooks & SemVer',
    en: 'Git Workflows & Release Engineering — Trunk-Based, Bisect, Hooks & SemVer',
  },
  subtitle: {
    vi: 'Quản trị nhánh sạch sẽ, tìm commit lỗi tự động bằng `git bisect`, chuẩn hóa Conventional Commits/SemVer, bảo vệ `main` và revert production an toàn.',
    en: 'Keep integration branches clean with trunk-based delivery, automate regressions via `git bisect`, enforce hooks and `CODEOWNERS`, tag SemVer releases, and revert bad merges safely.',
  },
  shortLabel: {
    vi: 'Git & Release Ops',
    en: 'Git & Release Ops',
  },
  topicKey: 'Git & Releases',
  lessonTopic: 'Git Workflows & Release Engineering',
  focusPatterns: ['Trunk-Based Delivery', 'Safe History Operations', 'Automated Release Tagging', 'Branch Protection & Rollback'],
  prerequisites: [1],
  mindmap: { cx: 540, y: 130 },
  resourceIds: [
    'do-pro-git',
    'do-conventional-commits',
    'do-semver',
    'do-trunk-based',
    'do-dora',
    'do-gha-docs',
  ],
  capsule: {
    title: {
      vi: 'Runbook: Quy trình Revert khẩn cấp Merge Commit lỗi trên Production & Hotfix',
      en: 'Runbook: Emergency Production Merge Revert & Forward Hotfix Workflow',
    },
    category: 'Runbook',
    durationMinutes: 18,
    keyPoints: [
      {
        vi: 'Nguyên tắc vàng trên nhánh dùng chung (`main`): KHÔNG BAO GIỜ chạy `git reset --hard` + `git push --force`. Luôn tạo commit đảo ngược mới bằng `git revert` để giữ nguyên audit trail.',
        en: 'Golden rule on shared branches (`main`): NEVER `git reset --hard` and force-push. Always append an inverse commit via `git revert` to preserve the audit trail.',
      },
      {
        vi: 'Khi revert một merge commit (`-m 1`), số `1` đại diện cho mainline parent (`main` cũ); nếu sau đó cần merge lại feature branch đã fix, bạn phải revert chính commit revert đó trước!',
        en: 'When reverting a merge commit (`git revert -m 1 <sha>`), `1` selects the mainline parent. Before re-merging the fixed feature branch later, revert the revert commit first.',
      },
      {
        vi: 'Luôn kiểm tra migration cơ sở dữ liệu kèm theo: code có thể revert trong 2 phút nhưng schema DB phá hủy (`DROP COLUMN`) thì không — hãy áp dụng expand/contract.',
        en: 'Check paired database migrations before reverting: code flips back in minutes, destructive schema drops do not — require expand/contract migrations.',
      },
      {
        vi: 'Sau khi production xanh trở lại: gắn tag patch mới (`vX.Y.(Z+1)`), viết ngắn gọn nguyên nhân + link PR và bổ sung test hồi quy chặn lỗi lặp lại.',
        en: 'Once stable, tag the next SemVer patch (`vX.Y.(Z+1)`), record incident links in release notes, and ship a regression test with the follow-up fix.',
      },
    ],
    interviewPrompt: {
      vi: 'Một merge commit chứa 12 commit con đã lên `main` và làm gãy checkout trên production. Vì sao `git revert -m 1` an toàn hơn `git reset --hard`, và bẫy nào xảy ra khi developer merge lại feature branch đó vào ngày hôm sau?',
      en: 'A merge commit bundling 12 commits just broke production checkout on `main`. Why is `git revert -m 1` safer than `git reset --hard`, and what subtle trap awaits when re-merging the fixed branch tomorrow?',
    },
    resourceIds: ['do-pro-git', 'do-trunk-based', 'do-semver', 'do-dora'],
  },
  theory: {
    readMinutes: 18,
    diagramKey: 'do-git-release',
    mentalModel: {
      vi: 'Git không chỉ là chỗ lưu code — nó là **sổ cái bất biến điều khiển release và CI/CD**. Mọi thực hành release chuyên nghiệp xoay quanh 4 trụ: (1) **Nhánh ngắn hạn (Trunk-Based)** giữ merge conflict gần bằng 0 và đẩy tốc độ DORA, (2) **Thao tác lịch sử có kỷ luật** (rebase nhánh riêng chưa push, revert nhánh chung đã push, `bisect` tìm hồi quy `O(log N)`), (3) **Cổng kiểm soát tự động** (local hook → `CODEOWNERS` → required checks → branch protection), và (4) **Hợp đồng phiên bản** (Conventional Commits → SemVer tag bất biến → changelog + hotfix branch).',
      en: 'Git is not merely source storage — it is the **immutable ledger driving CI/CD and release safety**. High-performing engineering teams rely on four pillars: (1) **Short-lived trunk-based branches** to maximize DORA cadence, (2) **Disciplined history operations** (rebase private work, revert shared `main`, binary-search bugs in `O(log N)` with `bisect`), (3) **Automated gates** (hooks, `CODEOWNERS`, protected branches), and (4) **Release contracts** (Conventional Commits, immutable SemVer tags, changelogs, and clean hotfixes).',
    },
    analogy: {
      vi: 'Hãy hình dung nhánh `main` như sổ kế toán của ngân hàng: mọi bút toán đã công bố sai thì phải ghi thêm một bút toán điều chỉnh âm (`git revert`), tuyệt đối không được dùng bút xóa xé trang (`push --force`). Còn sổ nháp cá nhân (feature branch chưa share) thì bạn có thể gạch sửa gọn gàng (`rebase -i`) trước khi nộp.',
      en: 'Treat `main` like a bank ledger: once a bad entry posts, you book a reversing entry (`git revert`) rather than ripping out pages (`push --force`). Private draft branches behave like scratch paper you can tidy neatly (`rebase -i`) before submission.',
    },
    diagramCaption: {
      vi: 'Chu trình Trunk-Based & Release: nhánh tính năng ngắn → Git hook/PR checks/CODEOWNERS → squash/merge vào `main` → Conventional Commits tính SemVer tag (`v1.4.0`) → nhánh `hotfix` hoặc `git revert -m 1` khi sự cố.',
      en: 'Trunk-based release flow: short-lived feature branch → local hooks/PR checks/`CODEOWNERS` → merge into protected `main` → Conventional Commits bump immutable SemVer tag (`v1.4.0`) → `revert -m 1` or cherry-picked hotfix on incidents.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Team tốn hàng giờ mỗi thứ Sáu để giải quyết "merge hell" giữa các nhánh kéo dài hàng tuần',
          en: 'Team burns hours every week resolving merge conflicts across multi-week branches',
        },
        pattern: 'Trunk-Based Delivery',
        complexity: 'PR < 1 day · flags',
        why: {
          vi: 'Nhánh ngắn < 24–48 giờ kèm feature flag giảm rủi ro tích hợp và cải thiện trực tiếp Lead Time theo DORA.',
          en: 'Short-lived branches paired with feature flags shrink merge risk and cut DORA Lead Time for Changes.',
        },
      },
      {
        signal: {
          vi: 'Phát hiện bug hồi quy sau 200 commit nhưng không ai biết PR nào gây ra',
          en: 'A regression surfaced after 200 commits and nobody knows which change introduced it',
        },
        pattern: 'Safe History Operations',
        complexity: 'git bisect O(log N)',
        why: {
          vi: '`git bisect run` thu hẹp 200 commit xuống đúng 1 thủ phạm trong chỉ `~8` bước test tự động.',
          en: '`git bisect run` pinpoints the exact offending commit among 200 in roughly `8` automated steps.',
        },
      },
      {
        signal: {
          vi: 'Lỡ commit secret/file rác hoặc cần chặn commit message sai chuẩn trước khi push',
          en: 'Preventing accidental secrets, lint errors, or malformed commit messages early',
        },
        pattern: 'Automated Release Tagging',
        complexity: 'hooks · SemVer',
        why: {
          vi: 'Git hooks kết hợp CI check tạo lớp bảo vệ nhanh; Conventional Commits tự động hóa versioning chính xác.',
          en: 'Pre-commit/commit-msg hooks catch mistakes fast while Conventional Commits drive deterministic SemVer bumps.',
        },
      },
      {
        signal: {
          vi: 'Bản deploy `main` mới bị lỗi nghiêm trọng trên prod và cần khôi phục ngay có kiểm toán',
          en: 'A recent `main` merge broke production and requires an auditable rollback',
        },
        pattern: 'Branch Protection & Rollback',
        complexity: 'git revert -m 1',
        why: {
          vi: 'Branch protection chặn force-push phá hủy; `git revert` lùi code sạch mà vẫn giữ lịch sử kiểm toán đầy đủ.',
          en: 'Protected branches block destructive force pushes while `git revert` rolls back safely with full traceability.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Quy ước Git Hooks, CODEOWNERS & Workflow Revert/Release An toàn',
        en: 'Git Hooks, CODEOWNERS & Safe Revert/Release Playbook',
      },
      code: `# .github/CODEOWNERS
*                         @platform-eng
/infra/terraform/         @sre-team @security-team
/.github/workflows/       @platform-eng @security-team

# Conventional Commits -> SemVer mapping
# fix: ...          -> PATCH (1.2.3 -> 1.2.4)
# feat: ...         -> MINOR (1.2.3 -> 1.3.0)
# feat!: ...        -> MAJOR (1.2.3 -> 2.0.0)

# Safe bisect (automated)
git bisect start HEAD v1.2.0
git bisect run pytest tests/test_checkout.py
git bisect reset

# Safe rollback of a merge commit on shared main
git switch main && git pull --ff-only
git revert -m 1 <merge_commit_sha>
git push origin main`,
    },
    dryRun: {
      input: 'Incident: "v2.4.0 deployed from main causes 100% cart discount calculation errors"',
      steps: [
        {
          vi: 'Chạy `git bisect start v2.4.0 v2.3.2` rồi `git bisect run pytest tests/test_discount.py` — 5 bước tìm đúng commit merge `a81c4f2`.',
          en: 'Run `git bisect start v2.4.0 v2.3.2` and `git bisect run pytest tests/test_discount.py` to isolate merge `a81c4f2` in 5 checks.',
        },
        {
          vi: 'Kiểm tra `git show --stat a81c4f2`: xác nhận không có DB schema migration phá hủy, chỉ có logic tính toán và config.',
          en: 'Inspect `git show --stat a81c4f2`: confirm no destructive database migration shipped alongside the logic bug.',
        },
        {
          vi: 'Tạo nhánh `revert/a81c4f2`, chạy `git revert -m 1 a81c4f2`, mở PR hotfix được required checks + 1 review duyệt nhanh (không tắt branch protection).',
          en: 'Open `revert/a81c4f2` with `git revert -m 1 a81c4f2`, pass fast CI checks, and merge through protected `main`.',
        },
        {
          vi: 'Gắn signed tag `v2.4.1` kèm release note liên kết incident, rồi ghi chú revert-the-revert khi tác giả mở lại PR sửa lỗi.',
          en: 'Publish annotated/signed tag `v2.4.1` linking the incident, and note the revert-of-revert rule before re-merging.',
        },
      ],
      output: 'Offending merge isolated in <2 min · Clean rollback v2.4.1 · Zero force-push',
    },
    pitfalls: [
      {
        vi: 'Chạy `git push --force` thay vì `git push --force-with-lease` ngay cả trên nhánh riêng — vô tình ghi đè commit đồng nghiệp vừa đẩy lên.',
        en: 'Using `--force` instead of `--force-with-lease` on rebased branches silently overwrites a teammate’s pushed commits.',
      },
      {
        vi: 'Dùng `git revert` trên nhánh `main` nhưng quên rằng commit revert khiến Git tưởng toàn bộ code tính năng "đã được merge", dẫn tới re-merge rỗng.',
        en: 'Re-merging a fixed branch directly after reverting its prior merge silently drops all original changes — revert the revert first.',
      },
      {
        vi: 'Bỏ quên không pin commit/tag bất biến (vd: deploy luôn `latest` hoặc nhánh) khiến rollback không tái tạo được bản build cũ.',
        en: 'Deploying moving branch names instead of immutable tags/SHAs prevents deterministic rollbacks.',
      },
      {
        vi: 'Coi client-side `pre-commit` hook là lớp bảo mật duy nhất — bất kỳ ai cũng có thể vượt qua bằng `git commit --no-verify`.',
        en: 'Treating local Git hooks as authoritative gates — `--no-verify` bypasses them instantly unless mirrored in server-side CI.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w3-branching',
        title: {
          vi: 'Trunk-Based Development vs GitFlow & Chi phí Tích hợp',
          en: 'Trunk-Based Development vs GitFlow & Integration Cost',
        },
        explanation: {
          vi: 'GitFlow từng phổ biến cho phần mềm đóng hộp phát hành theo quý, nhưng với web/SaaS deploy mỗi ngày, các nhánh `develop`/`release` song song tạo độ trễ đồng bộ và xung đột khổng lồ. Trunk-Based Development giữ mọi nhánh tính năng sống dưới 1–2 ngày và dùng feature flag để giấu tính năng chưa hoàn thiện.',
          en: 'GitFlow fits quarterly boxed software, whereas daily SaaS delivery suffers severe drift across parallel `develop` and `release` branches. Trunk-Based Development limits branches to 1–2 days and decouples code deployment from feature release via flags.',
        },
        bullets: [
          {
            vi: 'Đo trực tiếp qua **DORA**: Deployment Frequency cao + Lead Time ngắn luôn đi đôi với kích thước PR nhỏ (`< 300 dòng`).',
            en: 'DORA research links elite Deployment Frequency and Lead Time directly to small batch sizes and fast PR merges.',
          },
          {
            vi: 'Tách rõ **Deploy** (đưa code mới lên server) và **Release** (bật flag cho 5% → 100% người dùng).',
            en: 'Separate **Deploy** (shipping code to servers) from **Release** (flipping flags from 5% to 100% traffic).',
          },
          {
            vi: 'Nếu phải hỗ trợ nhiều phiên bản khách hàng cài đặt riêng (self-hosted), chỉ cắt nhánh `release/vX.Y` khi phát hành và `cherry-pick` hotfix từ `main`.',
            en: 'For multi-version enterprise software, branch `release/vX.Y` late and cherry-pick fixes downstream from `main`.',
          },
        ],
        keyInsight: {
          vi: 'Nếu bạn không thể release giữa chừng lúc feature mới làm được 30%, hãy thêm feature flag chứ đừng nuôi nhánh Git 3 tuần.',
          en: 'When an unfinished feature blocks merging, wrap it behind a flag instead of nursing a three-week branch.',
        },
      },
      {
        id: 'do-w3-history',
        title: {
          vi: 'Rebase, Bisect, Reflog & Kỷ luật Không Phá Hủy',
          en: 'Rebase, Bisect, Reflog & Non-Destructive Recovery',
        },
        explanation: {
          vi: 'Git lưu trữ đối tượng theo nội dung (content-addressable DAG). Miễn là commit đã được tạo cục bộ, `git reflog` vẫn giữ con trỏ trong ~30–90 ngày giúp bạn cứu dữ liệu sau các thao tác `reset`/`rebase` lỗi. Nắm vững khi nào `rebase` và khi nào `revert` là ranh giới giữa junior và senior engineer.',
          en: 'Git stores immutable objects in a content-addressable DAG, and `git reflog` retains local HEAD moves for weeks so most local mistakes remain recoverable. Knowing precisely when to rebase, bisect, or revert separates confident operators from cautious ones.',
        },
        bullets: [
          {
            vi: '**`rebase -i`** chỉ dùng trên nhánh tính năng cá nhân để gộp commit `wip`/`fixup` trước khi review.',
            en: 'Reserve **`rebase -i`** strictly for private branches to tidy `wip`/`fixup` commits before review.',
          },
          {
            vi: '**`git bisect run <cmd>`** dùng exit code `0` (good), `1..124` (bad), và `125` (skip commit không compile được).',
            en: '**`git bisect run`** reads exit `0` (good), `1..124` (bad), and `125` (skip unbuildable commits).',
          },
          {
            vi: 'Nhớ **`git rebase --abort`** và **`git reflog`** làm lưới an toàn khi xử lý conflict phức tạp.',
            en: 'Use **`git rebase --abort`** and **`git reflog`** as guaranteed escape hatches during tricky history operations.',
          },
        ],
        keyInsight: {
          vi: 'Cấm force-push lên nhánh chung, và dùng `--force-with-lease` thay `--force` trên nhánh cá nhân.',
          en: 'Forbid force-pushes on shared branches and always prefer `--force-with-lease` on personal feature branches.',
        },
      },
      {
        id: 'do-w3-hooks-governance',
        title: {
          vi: 'Git Hooks, CODEOWNERS & Branch Protection Rules',
          en: 'Git Hooks, CODEOWNERS & Branch Protection Rules',
        },
        explanation: {
          vi: 'Phòng tuyến tốt nhất gồm 2 lớp: lớp phản hồi nhanh cục bộ (`pre-commit`, `commit-msg`) giúp dev sửa ngay trong vài giây, và lớp cưỡng chế phía server (protected branch, required status checks, `CODEOWNERS` review, signed commits) đảm bảo không ai lách luật lên `main`.',
          en: 'Effective governance pairs fast local feedback (`pre-commit`, `commit-msg`) with enforceable server-side controls (branch protection, required checks, `CODEOWNERS`, and signed commits) so no change bypasses policy.',
        },
        bullets: [
          {
            vi: 'Hook nằm trong `.git/hooks/` KHÔNG được Git theo dõi khi clone — dùng **`core.hooksPath`** hoặc framework `pre-commit` để chia sẻ cả team.',
            en: '`.git/hooks/` is never version-controlled; share hooks via **`core.hooksPath`** or the `pre-commit` framework.',
          },
          {
            vi: 'Đặt **`CODEOWNERS`** bảo vệ riêng `/infra/`, `/.github/workflows/` và file cấu hình bảo mật.',
            en: 'Scope **`CODEOWNERS`** explicitly to `/infra/`, `/.github/workflows/`, and security-critical paths.',
          },
          {
            vi: 'Luôn chạy lại kiểm tra secret scan, linter và commit message validator trên CI dù đã có hook cục bộ.',
            en: 'Always mirror hook checks in CI because local hooks are easily bypassed via `--no-verify`.',
          },
        ],
        keyInsight: {
          vi: 'Hook cục bộ vì tốc độ trải nghiệm dev; bảo vệ nhánh phía server mới là lớp bảo mật thật sự.',
          en: 'Local hooks optimize developer feedback speed; server-side branch protection provides real enforcement.',
        },
      },
      {
        id: 'do-w3-semver-releases',
        title: {
          vi: 'SemVer, Conventional Commits & Tag Bất Biến',
          en: 'SemVer, Conventional Commits & Immutable Release Tags',
        },
        explanation: {
          vi: 'Mỗi artifact production (container image, Helm chart, Terraform module, thư viện) cần một hợp đồng tương thích rõ ràng. Chuẩn hóa tiền tố commit giúp công cụ tự quyết định nâng `MAJOR`, `MINOR` hay `PATCH` và tự động sinh changelog nhất quán cho người vận hành.',
          en: 'Every production artifact — OCI image, Helm chart, or Terraform module — needs an explicit compatibility contract. Conventional Commits automate deterministic `MAJOR.MINOR.PATCH` version bumps and operator-ready changelogs.',
        },
        bullets: [
          {
            vi: 'Dùng **annotated tag** (`git tag -a v1.2.0 -m ...` hoặc `-s` để ký GPG/SSH) thay vì lightweight tag thiếu metadata tác giả/ngày giờ.',
            en: 'Create **annotated or signed tags** (`git tag -a` / `-s`) for releases so tagger identity and timestamps are preserved.',
          },
          {
            vi: 'Tuyệt đối không di chuyển (force-update) một release tag đã xuất bản; nếu hỏng hãy phát hành patch mới `v1.2.1`.',
            en: 'Never move a published release tag; ship a new immutable patch tag (`v1.2.1`) instead.',
          },
          {
            vi: 'Phân biệt `feat:` (`MINOR`), `fix:` (`PATCH`), và `BREAKING CHANGE:` / `!` (`MAJOR`) trong mọi PR merge.',
            en: 'Map `fix:` → `PATCH`, `feat:` → `MINOR`, and `BREAKING CHANGE:` / `!` → `MAJOR` consistently.',
          },
        ],
        keyInsight: {
          vi: 'Khi mọi commit và tag đều mang ý nghĩa cấu trúc, câu hỏi "đang chạy cái gì trên prod?" luôn được trả lời trong 3 giây.',
          en: 'Structured commits and immutable tags turn "what is running in production right now?" into a 3-second lookup.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w3-q1',
        quote: {
          vi: 'Các nhánh kéo dài càng lâu thì chi phí và rủi ro xung đột khi hợp nhất càng tăng vọt.',
          en: 'Long-lived feature branches compound integration risk; keeping branches short and integrating daily unlocks continuous delivery.',
        },
        takeaway: {
          vi: 'Từ Trunk Based Development guide: kết hợp nhánh ngắn (< 1–2 ngày) với feature flag để giữ `main` luôn sẵn sàng phát hành.',
          en: 'From trunkbaseddevelopment.com: pair sub-day branches with feature flags so `main` stays permanently releasable.',
        },
        sourceName: 'trunkbaseddevelopment.com',
        articleTitle: 'Trunk Based Development Guide',
        url: 'https://trunkbaseddevelopment.com/',
        resourceId: 'do-trunk-based',
      },
      {
        id: 'do-w3-q2',
        quote: {
          vi: 'Mọi đội muốn phát hành phần mềm đáng tin cậy đều phải biết chính xác bản thay đổi nào làm hỏng hệ thống và có đường lùi sạch.',
          en: 'Semantic versioning and disciplined Git history give both consumers and operators an unambiguous contract for upgrades and rollbacks.',
        },
        takeaway: {
          vi: 'Từ Pro Git & SemVer: dùng annotated tag bất biến, `git bisect` để tìm gốc rễ và `git revert` trên nhánh chung.',
          en: 'From SemVer 2.0.0 & Pro Git: never rewrite shared history or move released tags — advance forward with clean patches.',
        },
        sourceName: 'semver.org',
        articleTitle: 'Semantic Versioning 2.0.0',
        url: 'https://semver.org/',
        resourceId: 'do-semver',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w3-mq1',
        question: {
          vi: 'Vì sao không thể chia sẻ Git hook bằng cách chỉnh trực tiếp `.git/hooks/pre-commit` rồi `git add`?',
          en: 'Why can you not share a Git hook simply by editing `.git/hooks/pre-commit` and committing it?',
        },
        answer: {
          vi: 'Thư mục `.git/` không được Git đồng bộ khi push/clone. Hãy đặt hook trong `.githooks/` (commit vào repo) và cấu hình `git config core.hooksPath .githooks`, hoặc dùng framework `pre-commit` kèm kiểm tra lặp lại trên CI.',
          en: '`.git/` is local metadata and never transferred by push/clone. Commit hooks under `.githooks/` with `core.hooksPath` (or adopt `pre-commit`) and mirror checks in CI.',
        },
      },
      {
        id: 'do-w3-mq2',
        question: {
          vi: 'Trong lệnh `git revert -m 1 <merge-sha>`, con số `1` có ý nghĩa gì?',
          en: 'What does the `-m 1` flag specify in `git revert -m 1 <merge-sha>`?',
        },
        answer: {
          vi: 'Merge commit có 2 parent: parent `1` là nhánh đích (`main` lúc merge), parent `2` là nhánh được merge vào. `-m 1` giữ lại trạng thái theo nhánh `main` và đảo ngược toàn bộ phần thay đổi từ nhánh tính năng.',
          en: 'A merge commit has two parents: parent `1` is the target mainline (`main`) and parent `2` is the merged feature branch. `-m 1` preserves `main` and reverses the feature diff.',
        },
      },
      {
        id: 'do-w3-mq3',
        question: {
          vi: 'Khác nhau giữa `git push --force` và `git push --force-with-lease` là gì?',
          en: 'How does `git push --force-with-lease` protect you compared to `git push --force`?',
        },
        answer: {
          vi: '`--force-with-lease` chỉ ghi đè remote nếu nhánh trên server vẫn khớp chính xác với commit cuối bạn đã fetch cục bộ — tránh vô tình xóa mất commit đồng nghiệp vừa push.',
          en: '`--force-with-lease` aborts if the remote branch advanced since your last fetch, preventing accidental erasure of a teammate’s newly pushed commits.',
        },
      },
    ],
    resourceIds: [
      'do-pro-git',
      'do-conventional-commits',
      'do-semver',
      'do-trunk-based',
      'do-dora',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w3-branching-strategies',
      day: 0,
      title: 'Trunk-Based Workflow vs GitFlow Simulation',
      difficulty: 'Easy',
      pattern: 'Trunk-Based Delivery',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://trunkbaseddevelopment.com/',
      referenceSource: 'trunkbaseddevelopment.com',
      objective: {
        vi: 'Mô phỏng nhanh nhánh ngắn hạn trunk-based kèm feature flag toggle và so sánh với lịch sử phân nhánh kiểu GitFlow trên một repo Git cục bộ.',
        en: 'Practice a short-lived trunk-based workflow with a config feature flag in a local sandbox repo and inspect the resulting commit graph.',
      },
      environment: 'Ubuntu 24.04 · git 2.43+',
      prerequisites: [
        { vi: 'Cấu hình sẵn `user.name` và `user.email` trong Git.', en: 'Git `user.name` and `user.email` configured locally.' },
        { vi: 'Quen với `git switch -c`, `merge --no-ff` và `log --graph`.', en: 'Familiar with `git switch -c`, `merge`, and `log --graph`.' },
      ],
      steps: [
        { vi: 'Khởi tạo repo thử nghiệm với commit đầu tiên trên `main` chứa file `features.json` (`{"new_checkout": false}`).', en: 'Initialize a sandbox repo on `main` with `features.json` (`{"new_checkout": false}`).' },
        { vi: 'Tạo nhánh ngắn `feat/checkout-v2`, thêm logic sau cờ `new_checkout`, commit theo chuẩn `feat:` và merge vào `main`.', en: 'Create short-lived `feat/checkout-v2`, gate code behind `new_checkout`, commit with `feat:`, and merge into `main`.' },
        { vi: 'Mở commit bật cờ riêng (`feat: enable new_checkout flag`) để chứng minh Deploy tách biệt khỏi Release.', en: 'Flip the flag in a separate commit (`feat: enable new_checkout`) demonstrating deploy-vs-release decoupling.' },
        { vi: 'Vẽ đồ thị bằng `git log --oneline --graph --decorate --all` và xóa nhánh đã merge.', en: 'Inspect `git log --oneline --graph --decorate --all` and prune merged branches.' },
      ],
      configSkeleton: {
        filename: 'trunk-demo.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
REPO=/tmp/trunk-lab
rm -rf "$REPO" && mkdir -p "$REPO" && cd "$REPO"
git init -b main
echo '{"new_checkout": false}' > features.json
git add features.json && git commit -m "chore: initial feature flags"

git switch -c feat/checkout-v2
echo "export const checkoutV2 = true;" > checkout-v2.js
git add checkout-v2.js && git commit -m "feat: add checkout v2 behind flag"

git switch main
git merge --no-ff feat/checkout-v2 -m "merge: feat/checkout-v2"
git branch -d feat/checkout-v2
git log --oneline --graph --decorate`,
      },
      verificationChecks: [
        {
          command: 'git -C /tmp/trunk-lab log --oneline --graph --decorate',
          expected: { vi: 'Đồ thị gọn, chỉ còn nhánh `main`, thấy rõ merge commit và nhánh tính năng đã dọn sạch.', en: 'Clean graph on `main` with merged feature branch deleted.' },
        },
        {
          command: 'git -C /tmp/trunk-lab branch --list',
          expected: { vi: 'Chỉ còn duy nhất nhánh `* main` (không còn nhánh stale tồn đọng).', en: 'Lists only `* main` with zero stale local branches.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Khi nào nhóm nhỏ vẫn có lợi khi dùng nhánh `release/vX` bên cạnh trunk-based?', en: 'When does a trunk-based team legitimately cut a `release/vX` branch?' },
          answer: { vi: 'Chỉ khi cần duy trì song song nhiều bản major/minor cho khách hàng cài on-prem/mobile cũ. Mọi fix vẫn làm trên `main` rồi `cherry-pick` xuống nhánh release.', en: 'When maintaining concurrent supported versions (self-hosted or mobile). Author fixes on `main` first, then cherry-pick downward.' },
        },
        {
          question: { vi: 'Lỡ để quá nhiều feature flag cũ không dọn thì gây rủi ro gì?', en: 'What risk arises if old feature flags are never cleaned up?' },
          answer: { vi: 'Tổ hợp nhánh logic `2^N` phình to khiến bug ẩn và test khó. Gắn ngày hết hạn/ticket dọn flag ngay trong PR bật 100%.', en: 'Stale flags multiply code paths (`2^N`) and hide dead bugs; schedule a flag-removal PR as soon as rollout hits 100%.' },
        },
      ],
      tools: ['do-tool-git'],
      hint: {
        vi: 'Thêm `git config pull.ff only` toàn cục để tránh các merge commit rác khi `git pull` trên nhánh local.',
        en: 'Set `git config --global pull.ff only` to prevent accidental messy merge commits on local pulls.',
      },
      edgeCases: [
        { vi: 'Bật feature flag mặc định `true` trong PR đầu tiên làm mất tác dụng cô lập rủi ro.', en: 'Defaulting a brand-new feature flag to `true` defeats dark launching.' },
        { vi: 'Nuôi nhánh `develop` lệch khỏi `main` quá 2 tuần gây conflict lặp đi lặp lại mỗi đợt release.', en: 'Letting `develop` drift far behind `main` recreates multi-day release merges.' },
        { vi: 'Xóa nhầm nhánh đang chứa commit chưa merge nếu gõ `-D` thay vì `-d`.', en: 'Using `git branch -D` blindly can orphan unmerged work; stick to `-d` for safety.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w3-rebase-bisect',
      day: 1,
      title: 'Interactive Rebase Hygiene & Automated git bisect',
      difficulty: 'Medium',
      pattern: 'Safe History Operations',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://git-scm.com/book/en/v2',
      referenceSource: 'Pro Git Book',
      objective: {
        vi: 'Sử dụng `git bisect run` tự động tìm đúng commit gây hỏng trong lịch sử 16 commit, và luyện tập `git rebase -i` / `git reflog` cứu commit.',
        en: 'Automate regression hunting across 16 commits using `git bisect run`, tidy private commits via rebase, and recover a dropped commit via `git reflog`.',
      },
      environment: 'Ubuntu 24.04 · git · bash',
      prerequisites: [
        { vi: 'Biết khái niệm commit SHA và con trỏ `HEAD`.', en: 'Familiar with commit SHAs and `HEAD` references.' },
        { vi: 'Hiểu cơ bản về exit code `0` vs nonzero trong Bash.', en: 'Understand exit code `0` (pass) vs nonzero (fail).' },
      ],
      steps: [
        { vi: 'Tạo repo gồm 16 commit tăng dần file `calc.sh`; cố ý cài bug vào commit thứ #9.', en: 'Generate a 16-commit sandbox repo updating `calc.sh` with a subtle bug injected at commit #9.' },
        { vi: 'Chạy `git bisect start HEAD <good_sha>` rồi `git bisect run bash test-calc.sh`.', en: 'Run `git bisect start HEAD <good_sha>` followed by `git bisect run bash test-calc.sh`.' },
        { vi: 'Ghi nhận commit SHA thủ phạm, chạy `git bisect reset` để quay về `HEAD` ban đầu.', en: 'Note the culprit SHA and exit cleanly with `git bisect reset`.' },
        { vi: 'Thử `git reset --hard HEAD~1` trên nhánh nháp rồi dùng `git reflog` khôi phục lại đúng commit đó.', en: 'Run `git reset --hard HEAD~1` on a scratch branch and recover the commit from `git reflog`.' },
      ],
      configSkeleton: {
        filename: 'bisect-lab.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
REPO=/tmp/bisect-lab
rm -rf "$REPO" && mkdir -p "$REPO" && cd "$REPO"
git init -b main

for i in $(seq 1 16); do
  if (( i >= 9 )); then
    echo 'echo $((2 + 3))' > calc.sh   # injected regression (expected 4)
  else
    echo 'echo $((2 + 2))' > calc.sh
  fi
  git add calc.sh
  git commit -qm "chore: iteration $i"
done

cat <<'EOF' >test-calc.sh
#!/usr/bin/env bash
[[ "$(bash calc.sh)" == "4" ]]
EOF
chmod +x test-calc.sh

GOOD="$(git rev-list --max-parents=0 HEAD)"
git bisect start HEAD "$GOOD"
git bisect run ./test-calc.sh
git bisect reset`,
      },
      verificationChecks: [
        {
          command: 'bash bisect-lab.sh | grep -E "is the first bad commit|iteration 9"',
          expected: { vi: 'In chính xác commit `chore: iteration 9` là `first bad commit` sau chỉ ~4 bước.', en: 'Pinpoints `chore: iteration 9` as the `first bad commit` in ~4 checks.' },
        },
        {
          command: 'git -C /tmp/bisect-lab reflog -n 5',
          expected: { vi: 'Thấy rõ lịch sử dịch chuyển `HEAD` để có thể khôi phục khi cần.', en: 'Displays recent `HEAD` movements enabling instant recovery.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Điều gì xảy ra nếu script test cho `git bisect run` vô tình nằm trong repo và bị untracked/overwrite khi checkout commit cũ?', en: 'What if your `bisect` test script is modified or deleted as Git checks out older commits?' },
          answer: { vi: 'Luôn đặt script test ở `/tmp/test-calc.sh` (bên ngoài working tree) hoặc đảm bảo file không bị commit trong repo.', en: 'Store automated bisect runners outside the repository (e.g. `/tmp/test-calc.sh`) so checkouts never alter them.' },
        },
        {
          question: { vi: 'Một commit cũ ở giữa không compile được thì làm sao để `bisect` bỏ qua?', en: 'How do you skip an unbuildable commit in the middle of a `git bisect run`?' },
          answer: { vi: 'Cho script test trả về exit code **`125`** khi bước build lỗi — Git hiểu `125` là `git bisect skip`.', en: 'Exit **`125`** from the test script on compile failures; Git treats `125` as `skip`.' },
        },
      ],
      tools: ['do-tool-git', 'do-tool-bash-python'],
      hint: {
        vi: 'Ghi nhớ: `git bisect` chỉ mất `log2(N)` bước — với 1,000 commit chỉ cần chạy test đúng ~10 lần!',
        en: 'Binary search finds regressions across 1,000 commits in roughly 10 automated runs.',
      },
      edgeCases: [
        { vi: 'Quên chạy `git bisect reset` để lại repository ở trạng thái `detached HEAD`.', en: 'Forgetting `git bisect reset` strands your working copy in `detached HEAD`.' },
        { vi: 'Rebase nhánh đã được người khác pull về gây lệch lịch sử nghiêm trọng trên máy đồng đội.', en: 'Rebasing a shared branch forces teammates into messy duplicate-commit merges.' },
        { vi: 'Trả exit code `127` (command not found) trong `bisect run` sẽ đánh dấu nhầm commit là bad.', en: 'Exit `127` (missing binary) is treated as bad — guard tool checks or skip with `125`.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w3-git-hooks-precommit',
      day: 2,
      title: 'Shareable Git Hooks: Conventional Commits & Secret Guard',
      difficulty: 'Easy',
      pattern: 'Automated Release Tagging',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.conventionalcommits.org/en/v1.0.0/',
      referenceSource: 'conventionalcommits.org',
      objective: {
        vi: 'Tạo bộ Git hooks chia sẻ được qua `core.hooksPath .githooks` kiểm tra chuẩn Conventional Commits (`commit-msg`) và chặn rò rỉ khóa bí mật (`pre-commit`).',
        en: 'Build version-controlled `.githooks/` wired via `core.hooksPath` enforcing Conventional Commits (`commit-msg`) and blocking accidental secret commits (`pre-commit`).',
      },
      environment: 'Ubuntu 24.04 · git · bash · grep',
      prerequisites: [
        { vi: 'Hiểu quy tắc Conventional Commits (`feat`, `fix`, `chore`, `refactor`, `docs`, `ci`).', en: 'Know basic Conventional Commit prefixes (`feat`, `fix`, `chore`, `ci`).' },
        { vi: 'Biết cấp quyền thực thi `chmod +x` cho script.', en: 'Comfortable making shell scripts executable (`chmod +x`).' },
      ],
      steps: [
        { vi: 'Tạo thư mục `.githooks/` với file `commit-msg` kiểm tra regex Conventional Commits.', en: 'Create `.githooks/commit-msg` validating staged commit messages with regex.' },
        { vi: 'Tạo `.githooks/pre-commit` quét file staged (`git diff --cached`) chặn mẫu `AKIA[0-9A-Z]{16}` hoặc `PRIVATE KEY`.', en: 'Create `.githooks/pre-commit` scanning `git diff --cached` for leaked key markers.' },
        { vi: 'Cấp quyền `+x` và bật `git config core.hooksPath .githooks`.', en: 'Mark both scripts executable and activate `git config core.hooksPath .githooks`.' },
        { vi: 'Kiểm thử cả 2 trường hợp bị chặn (message `"update stuff"`, fake key) lẫn 1 commit hợp lệ.', en: 'Verify both rejection cases and one valid commit pass cleanly.' },
      ],
      configSkeleton: {
        filename: '.githooks/commit-msg',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

MSG_FILE="\${1:?missing commit message file}"
FIRST_LINE="$(head -n 1 "$MSG_FILE")"
PATTERN='^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\\([a-z0-9._-]+\\))?!?: .{3,}'

if ! [[ "$FIRST_LINE" =~ $PATTERN ]]; then
  echo "ERROR: Invalid commit message: '$FIRST_LINE'" >&2
  echo "Expected: <type>(<scope>): <summary>  (e.g. feat(ci): add trivy scan)" >&2
  exit 1
fi`,
      },
      verificationChecks: [
        {
          command: 'git config --get core.hooksPath && ls -la .githooks/',
          expected: { vi: 'Trả `.githooks` và cả `commit-msg`, `pre-commit` đều có bit `x`.', en: 'Prints `.githooks` with executable permissions on both hook scripts.' },
        },
        {
          command: 'echo "bad msg" > /tmp/msg && ! .githooks/commit-msg /tmp/msg && echo "feat(ops): add check" > /tmp/msg && .githooks/commit-msg /tmp/msg',
          expected: { vi: 'Hook từ chối `"bad msg"` và chấp nhận `"feat(ops): add check"`.', en: 'Rejects `"bad msg"` and accepts `"feat(ops): add check"`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao đặt file trong `.githooks/` xong nhưng `git commit` không hề chạy hook?', en: 'Why does `git commit` ignore scripts placed inside `.githooks/`?' },
          answer: { vi: 'Kiểm tra 2 việc: đã chạy `git config core.hooksPath .githooks` chưa, và file có bit thực thi (`chmod +x`) chưa.', en: 'Confirm both `git config core.hooksPath .githooks` and `chmod +x .githooks/*` were applied.' },
        },
        {
          question: { vi: 'Làm sao quét đúng nội dung ĐANG staged chứ không quét nhầm file unstaged hoặc file nhị phân?', en: 'How should `pre-commit` inspect only staged text changes?' },
          answer: { vi: 'Dùng `git diff --cached -U0 --diff-filter=ACMR` kèm lọc dòng thêm mới `^+[^+]` để tránh bắt nhầm dòng đang bị xóa.', en: 'Scan `git diff --cached -U0 --diff-filter=ACMR` filtered to added lines (`^+[^+]`) so deletions never trigger false positives.' },
        },
      ],
      tools: ['do-tool-git', 'do-tool-devsecops'],
      hint: {
        vi: 'Khi commit message bắt đầu bằng `Merge `, hãy thêm ngoại lệ `^Merge ` nếu repo dùng merge commits.',
        en: 'Allow `^Merge ` or `^Revert ` in `commit-msg` if your repo generates standard Git merge/revert titles.',
      },
      edgeCases: [
        { vi: 'Developer vẫn bỏ qua hook cục bộ bằng `git commit --no-verify` nếu không có check trên CI.', en: 'Local hooks never block `--no-verify` — enforce the same rules in CI.' },
        { vi: 'Regex `pre-commit` khớp nhầm chính file `.githooks/pre-commit` khi commit lần đầu.', en: 'Secret regexes can falsely match literal test strings inside the hook file itself.' },
        { vi: 'Dòng CRLF (`\\r\\n`) trên Windows làm shebang `#!/usr/bin/env bash` báo `No such file or directory`.', en: 'CRLF line endings break hook shebang execution; lock `*.sh` to LF via `.gitattributes`.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w3-semver-tags-changelog',
      day: 3,
      title: 'SemVer Release Tagging & Automated Changelog Generation',
      difficulty: 'Easy',
      pattern: 'Automated Release Tagging',
      exerciseType: 'lab',
      timeboxMinutes: 30,
      referenceUrl: 'https://semver.org/',
      referenceSource: 'semver.org',
      objective: {
        vi: 'Viết script đọc commit theo chuẩn Conventional Commits kể từ tag trước, tự tính phiên bản SemVer kế tiếp (`MAJOR.MINOR.PATCH`), sinh changelog Markdown và gắn annotated tag.',
        en: 'Automate SemVer calculation from Conventional Commits since the last tag, generate a categorized Markdown changelog, and create an annotated release tag.',
      },
      environment: 'Ubuntu 24.04 · git · bash',
      prerequisites: [
        { vi: 'Hiểu quy tắc SemVer 2.0.0 (`MAJOR.MINOR.PATCH`).', en: 'Understand SemVer 2.0.0 compatibility rules.' },
        { vi: 'Biết tạo commit chuẩn `feat:`, `fix:`, `feat!:`.', en: 'Familiar with Conventional Commit prefixes (`feat:`, `fix:`, `feat!:`).' },
      ],
      steps: [
        { vi: 'Gắn tag khởi đầu `git tag -a v1.0.0 -m "Release v1.0.0"`.', en: 'Create baseline annotated tag `v1.0.0`.' },
        { vi: 'Thêm các commit `fix:`, `feat:` và kiểm chứng script `next-version.sh` đề xuất đúng `v1.1.0`.', en: 'Add `fix:` and `feat:` commits and verify `next-version.sh` calculates `v1.1.0`.' },
        { vi: 'Xuất phần `CHANGELOG` nhóm theo `Features`, `Fixes`, `Breaking Changes` kèm mã commit ngắn.', en: 'Emit Markdown release notes grouped by Breaking Changes, Features, and Fixes.' },
        { vi: 'Gắn tag `v1.1.0` dạng annotated và xác nhận `git describe --tags --always` trả đúng tag.', en: 'Create annotated tag `v1.1.0` and confirm `git describe --tags --always`.' },
      ],
      configSkeleton: {
        filename: 'next-version.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

LAST_TAG="$(git describe --tags --abbrev=0 2>/dev/null || echo v0.0.0)"
VER="\${LAST_TAG#v}"
IFS='.' read -r MAJOR MINOR PATCH <<<"$VER"

LOG="$(git log "\${LAST_TAG}..HEAD" --pretty=format:'%s (%h)' 2>/dev/null || git log --pretty=format:'%s (%h)')"

if grep -qE '^[a-z]+(\([^)]+\))?!:|BREAKING CHANGE:' <<<"$LOG"; then
  MAJOR=$((MAJOR + 1)); MINOR=0; PATCH=0
elif grep -qE '^feat(\([^)]+\))?:' <<<"$LOG"; then
  MINOR=$((MINOR + 1)); PATCH=0
elif grep -qE '^fix(\([^)]+\))?:' <<<"$LOG"; then
  PATCH=$((PATCH + 1))
else
  echo "No releasable feat/fix commits since $LAST_TAG" >&2
  exit 0
fi

echo "v\${MAJOR}.\${MINOR}.\${PATCH}"`,
      },
      verificationChecks: [
        {
          command: 'bash next-version.sh',
          expected: { vi: 'Trả `v1.1.0` khi có `feat:`, `v1.0.1` khi chỉ có `fix:`, và `v2.0.0` khi có `BREAKING CHANGE`/`!`.', en: 'Outputs `v1.1.0` for `feat:`, `v1.0.1` for `fix:`, and `v2.0.0` for breaking changes.' },
        },
        {
          command: 'git tag -l --sort=-v:refname | head -n 5',
          expected: { vi: 'Hiển thị các release tag đúng thứ tự phiên bản giảm dần (`v1.1.0` trước `v1.0.0`).', en: 'Lists tags sorted semantically (`v1.1.0` above `v1.0.0`).' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao dùng `git tag -l | sort` lại xếp `v1.10.0` đứng SAU `v1.2.0`?', en: 'Why does plain `sort` order `v1.10.0` behind `v1.2.0`?' },
          answer: { vi: 'Sắp xếp từ điển so sánh ký tự `1` < `2`. Hãy dùng `git tag -l --sort=-v:refname` (hoặc `sort -V`) để sắp xếp đúng chuẩn SemVer.', en: 'Lexicographic sort compares `"1"` before `"2"`. Use `git tag --sort=-v:refname` (version sort).' },
        },
        {
          question: { vi: 'Sự khác biệt giữa lightweight tag và annotated tag khi chạy `git describe` là gì?', en: 'Why do `git describe` and release pipelines prefer annotated tags over lightweight tags?' },
          answer: { vi: 'Annotated tag là đối tượng Git đầy đủ (có tên người tạo, ngày, chữ ký GPG/SSH); mặc định `git describe` và `git push --follow-tags` chỉ nhận annotated tag.', en: 'Annotated tags store tagger metadata and signatures; `git describe` and `git push --follow-tags` ignore lightweight tags by default.' },
        },
      ],
      tools: ['do-tool-git', 'do-tool-bash-python'],
      hint: {
        vi: 'Ghi tag kèm tiền tố `v` thống nhất (`v1.2.3`) hoặc không `v` toàn bộ repo — đừng trộn lẫn hai chuẩn.',
        en: 'Standardize on one tag format (`vMAJOR.MINOR.PATCH`) across git tags, OCI images, and Helm charts.',
      },
      edgeCases: [
        { vi: 'Shallow clone trong CI (`fetch-depth: 1`) làm `git describe` báo lỗi không thấy tag cũ.', en: 'CI shallow clones (`fetch-depth: 1`) break `git describe` and changelog ranges.' },
        { vi: 'Ghi `BREAKING CHANGE` trong thân commit (body) mà script chỉ đọc `%s` (subject) dẫn tới bump nhầm `MINOR`.', en: 'Checking only `%s` misses `BREAKING CHANGE:` footers inside commit bodies — inspect `%B` in production scripts.' },
        { vi: 'Tái sử dụng/dịch chuyển release tag đã công bố làm cache Go/Terraform checksum bị lệch.', en: 'Moving a published release tag invalidates checksums in downstream package managers.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w3-codeowners-protected',
      day: 4,
      title: 'CODEOWNERS, Protected Branches & Monorepo Hygiene',
      difficulty: 'Medium',
      pattern: 'Branch Protection & Rollback',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.github.com/en/actions',
      referenceSource: 'GitHub Docs',
      objective: {
        vi: 'Thiết kế `.github/CODEOWNERS`, `.gitattributes` (LF line endings) và policy branch protection cho một monorepo chứa `apps/`, `infra/` và `.github/workflows/`.',
        en: 'Author `.github/CODEOWNERS`, `.gitattributes`, and a branch-protection checklist for a multi-team monorepo spanning `apps/`, `infra/`, and CI workflows.',
      },
      environment: 'Ubuntu 24.04 · git · text editor',
      prerequisites: [
        { vi: 'Hiểu quy tắc glob và thứ tự ghi đè (last match wins) trong file `CODEOWNERS`.', en: 'Know glob precedence ("last matching rule wins") in `CODEOWNERS`.' },
        { vi: 'Quen với cấu trúc thư mục monorepo cơ bản.', en: 'Familiar with monorepo folder layouts.' },
      ],
      steps: [
        { vi: 'Tạo `.github/CODEOWNERS` đặt owner mặc định rồi ghi đè cụ thể cho `/infra/`, `/.github/workflows/`, `/apps/payments/`.', en: 'Write `.github/CODEOWNERS` with a catch-all owner followed by specific overrides for `/infra/`, `/.github/workflows/`, and `/apps/payments/`.' },
        { vi: 'Tạo `.gitattributes` ép LF cho `*.sh`, `*.yml`, `Dockerfile` và đánh dấu file nhị phân.', en: 'Add `.gitattributes` locking shell scripts, YAML, and Dockerfiles to LF line endings.' },
        { vi: 'Soạn file `docs/branch-protection.md` định nghĩa rõ required checks, cấm force-push/delete và dismiss stale approvals.', en: 'Document branch-protection rules: required status checks, zero force-push/delete, and stale-review dismissal.' },
        { vi: 'Kiểm chứng `.gitattributes` bằng `git check-attr eol script.sh` và kiểm tra quy tắc path trong `CODEOWNERS`.', en: 'Verify line-ending enforcement via `git check-attr` and review `CODEOWNERS` rule ordering.' },
      ],
      configSkeleton: {
        filename: '.github/CODEOWNERS',
        language: 'ini',
        code: `# Order matters: last matching pattern takes precedence!
*                          @org/engineering-default

# Platform & CI supply-chain controls
/.github/workflows/        @org/platform-eng @org/security
/.github/CODEOWNERS        @org/platform-eng @org/security

# Production infrastructure
/infra/                    @org/sre-team
/infra/iam/                @org/security @org/sre-team

# Sensitive product services
/apps/payments/            @org/payments-owners @org/security`,
      },
      verificationChecks: [
        {
          command: 'git check-attr eol deploy.sh Makefile Dockerfile',
          expected: { vi: 'Báo `eol: lf` cho các file cấu hình và script.', en: 'Confirms `eol: lf` across shell scripts and Dockerfiles.' },
        },
        {
          command: 'grep -nE "^[^#]" .github/CODEOWNERS',
          expected: { vi: 'Mọi rule đều đặt rule chung (`*`) lên đầu và rule cụ thể (`/infra/iam/`) xuống dưới.', en: 'Shows broad catch-all rule first and stricter overrides below.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao PR sửa `/infra/iam/role.tf` lại không yêu cầu team `@org/security` review?', en: 'Why might a PR touching `/infra/iam/role.tf` fail to request `@org/security` review?' },
          answer: { vi: 'Trong `CODEOWNERS`, dòng KHỚP CUỐI CÙNG thắng! Nếu bạn đặt `/infra/ @org/sre-team` phía sau `/infra/iam/`, quyền security sẽ bị ghi đè mất.', en: 'Last match wins in `CODEOWNERS`. Placing `/infra/` below `/infra/iam/` silently overrides the stricter IAM rule.' },
        },
        {
          question: { vi: 'Vì sao GitHub vẫn cho merge khi team ghi trong `CODEOWNERS` không có quyền Write trên repo?', en: 'Why does a `CODEOWNERS` rule sometimes silently stop blocking PR merges?' },
          answer: { vi: 'Nếu team/user chưa được cấp tối thiểu quyền `Write` hoặc rule branch protection chưa bật `Require review from Code Owners`, nó không còn hiệu lực chặn.', en: 'Code owners must hold explicit `Write` access and branch protection must enable "Require review from Code Owners".' },
        },
      ],
      tools: ['do-tool-git', 'do-tool-gh-actions'],
      hint: {
        vi: 'Luôn tự bảo vệ chính file `/.github/CODEOWNERS` và `/.github/workflows/` để ngăn PR tự gỡ người duyệt.',
        en: 'Protect `/.github/CODEOWNERS` itself so no PR can quietly strip required reviewers.',
      },
      edgeCases: [
        { vi: 'Để `main` không bật `Dismiss stale pull request approvals` khiến author push code độc sau khi đã được Approve.', en: 'Without dismissing stale approvals on new pushes, unreviewed code slips into `main`.' },
        { vi: 'Bỏ sót `path` filter trong CI khiến required status check bị treo `Waiting for status` trên PR chỉ sửa docs.', en: 'Path-filtered CI jobs never run as required checks, deadlocking doc-only PRs unless handled carefully.' },
        { vi: 'File binary lớn (zip/mp4/pdf) bị commit trực tiếp làm repo phình hàng GB vĩnh viễn.', en: 'Unchecked binary commits permanently bloat clone times; block them via CI size gates or Git LFS.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w3-incident-revert-merge',
      day: 5,
      title: 'Saturday Incident: Safely Revert a Bad Production Merge',
      difficulty: 'Medium',
      pattern: 'Branch Protection & Rollback',
      exerciseType: 'incident',
      timeboxMinutes: 30,
      referenceUrl: 'https://git-scm.com/book/en/v2',
      referenceSource: 'Pro Git Book',
      objective: {
        vi: 'Xử lý sự cố merge lỗi vào `main`: đảo ngược merge commit bằng `git revert -m 1`, rồi chứng minh hiện tượng mất code nếu re-merge thẳng và xử lý đúng bằng "revert the revert".',
        en: 'Remediate a broken merge on `main` via `git revert -m 1`, reproduce the classic empty re-merge trap, and re-introduce the fixed feature cleanly by reverting the revert.',
      },
      environment: 'Ubuntu 24.04 · git 2.43+',
      prerequisites: [
        { vi: 'Hoàn thành review queue tuần 3 nếu còn thẻ Vàng/Đỏ.', en: 'Clear any due Yellow/Red review items first.' },
        { vi: 'Hiểu khái niệm parent 1 vs parent 2 của merge commit.', en: 'Understand first vs second parent on a merge commit.' },
      ],
      steps: [
        { vi: 'Tái hiện repo có nhánh `feat/pricing` chứa 2 commit (1 tính năng tốt + 1 lỗi) đã được `merge --no-ff` vào `main`.', en: 'Build a repo where `feat/pricing` (2 commits) was merged (`--no-ff`) into `main`.' },
        { vi: 'Thực hiện `git revert -m 1 <merge_sha>` trên `main` và xác nhận file lỗi đã được gỡ sạch.', en: 'Run `git revert -m 1 <merge_sha>` on `main` and confirm the buggy change is removed.' },
        { vi: 'Thêm commit sửa lỗi trên `feat/pricing` rồi thử `git merge feat/pricing` — quan sát Git KHÔNG mang lại thay đổi tốt ban đầu!', en: 'Commit a bugfix onto `feat/pricing` and merge it — observe that the original feature commits stay missing!' },
        { vi: 'Sửa đúng quy trình: `git revert <revert_sha>` (revert the revert) rồi merge lại commit bugfix từ `feat/pricing`.', en: 'Fix properly by running `git revert <revert_sha>` first, then merging the bugfix cleanly.' },
      ],
      configSkeleton: {
        filename: 'revert-incident.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
REPO=/tmp/revert-lab
rm -rf "$REPO" && mkdir -p "$REPO" && cd "$REPO"
git init -b main
echo "v1" > app.txt && git add app.txt && git commit -qm "chore: base"

git switch -c feat/pricing
echo "discount=20%" > pricing.txt && git add pricing.txt && git commit -qm "feat: discount"
echo "bug=crash" >> pricing.txt && git add pricing.txt && git commit -qm "feat: broken calc"

git switch main
git merge --no-ff feat/pricing -qm "merge: feat/pricing"
MERGE_SHA="$(git rev-parse HEAD)"

git revert --no-edit -m 1 "$MERGE_SHA"
REVERT_SHA="$(git rev-parse HEAD)"
echo "After revert, pricing.txt exists? $(test -f pricing.txt && echo YES || echo NO)"
echo "Revert SHA: $REVERT_SHA"`,
      },
      verificationChecks: [
        {
          command: 'bash revert-incident.sh',
          expected: { vi: 'Báo `After revert, pricing.txt exists? NO` và in ra `Revert SHA` mới trên `main`.', en: 'Confirms `pricing.txt` is removed while preserving a new `Revert SHA` commit.' },
        },
        {
          command: 'git -C /tmp/revert-lab log --oneline --graph',
          expected: { vi: 'Lịch sử còn nguyên merge commit gốc và commit `Revert "merge: feat/pricing"` nằm phía trên.', en: 'History retains both the original merge and the subsequent `Revert` commit.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Gõ `git revert <merge_sha>` thiếu `-m 1` thì Git báo lỗi gì?', en: 'What error does Git print if you forget `-m 1` when reverting a merge commit?' },
          answer: { vi: '`error: commit ... is a merge but no -m option was given.` Git từ chối đoán vì không biết bạn muốn giữ lịch sử theo nhánh nào.', en: 'Git aborts with `is a merge but no -m option was given` because it refuses to guess which parent represents mainline.' },
        },
        {
          question: { vi: 'Làm sao tránh bẫy "revert the revert" hoàn toàn?', en: 'How do teams avoid the revert-of-revert trap day to day?' },
          answer: { vi: 'Dùng **Squash Merge** cho mọi PR vào `main`, hoặc bọc tính năng sau feature flag (rollback chỉ bằng đổi config) thay vì merge commit đa nhánh.', en: 'Prefer squash merges on `main` or toggle risky features off via flags rather than reverting multi-commit merges.' },
        },
      ],
      tools: ['do-tool-git'],
      hint: {
        vi: 'Kiểm tra thứ tự parent trước khi revert bằng `git show --pretty=raw <merge_sha> | grep parent`.',
        en: 'Confirm parent order via `git show --pretty=raw <merge_sha> | grep parent` before passing `-m 1`.',
      },
      edgeCases: [
        { vi: 'Merge commit chứa DB migration không tương thích ngược — revert code không thể hồi sinh cột đã `DROP`.', en: 'Code reverts never restore dropped DB columns — always use backward-compatible expand/contract migrations.' },
        { vi: 'Conflict khi revert do có commit khác sửa cùng dòng sau đó — kiểm tra kỹ trước khi `git revert --continue`.', en: 'Subsequent edits touching reverted lines cause conflicts requiring careful manual reconciliation.' },
        { vi: 'Ai đó chạy `git reset --hard` trên `main` rồi tắt protection để force-push làm đứt build tags đã phát hành.', en: 'Disabling protection to force-push orphans commit SHAs referenced by deployed artifacts and incidents.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w3-release-hotfix-lab',
      day: 6,
      title: 'Sunday Lab: Automated Release Tagging & Hotfix Branch Workflow',
      difficulty: 'Medium',
      pattern: 'Automated Release Tagging',
      exerciseType: 'lab',
      timeboxMinutes: 50,
      referenceUrl: 'https://git-scm.com/book/en/v2',
      referenceSource: 'Pro Git Book',
      objective: {
        vi: 'Vận hành trọn vẹn một chu trình release chuyên nghiệp: `v1.0.0` → phát triển tiếp trên `main` → phát hiện bug trên `v1.0.0` → cắt `hotfix/v1.0.1` từ tag, cherry-pick bản vá từ `main`, phát hành `v1.0.1` kèm changelog tự động.',
        en: 'Execute an end-to-end release and hotfix drill: ship `v1.0.0`, advance `main`, branch `hotfix/v1.0.1` from the release tag, cherry-pick the fix from `main`, and publish `v1.0.1` with notes.',
      },
      environment: 'Ubuntu 24.04 · git · bash',
      prerequisites: [
        { vi: 'Đã hoàn thành bài hook, SemVer và revert (D2–D5).', en: 'Completed Days 2–5 covering hooks, SemVer, and reverts.' },
        { vi: 'Đọc kỹ Runbook Emergency Rollback của tuần 3.', en: 'Reviewed the Week 3 rollback runbook capsule.' },
      ],
      steps: [
        { vi: 'Khởi tạo repo với release `v1.0.0` (annotated tag) và cấu hình `.githooks/commit-msg` từ D2.', en: 'Bootstrap a repo at annotated tag `v1.0.0` with `.githooks/commit-msg` enabled.' },
        { vi: 'Trên `main`, thêm 1 commit `feat: add billing v2` (chưa sẵn sàng phát hành) rồi 1 commit `fix: prevent null invoice crash` độc lập.', en: 'Add an unreleased `feat:` commit followed by an independent `fix:` commit on `main`.' },
        { vi: 'Cắt nhánh `hotfix/v1.0.1` từ tag `v1.0.0` và chạy `git cherry-pick -x <fix_sha>` (tuyệt đối không kéo `feat` chưa hoàn thiện vào hotfix).', en: 'Branch `hotfix/v1.0.1` from `v1.0.0` and run `git cherry-pick -x <fix_sha>` without dragging the unreleased feature.' },
        { vi: 'Sinh `RELEASE_NOTES.md` từ `v1.0.0..hotfix/v1.0.1`, gắn annotated tag `v1.0.1` và kiểm chứng nội dung bản vá.', en: 'Generate `RELEASE_NOTES.md` for `v1.0.0..hotfix/v1.0.1` and create annotated tag `v1.0.1`.' },
      ],
      configSkeleton: {
        filename: 'hotfix-release.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
REPO=/tmp/release-lab
rm -rf "$REPO" && mkdir -p "$REPO" && cd "$REPO"
git init -b main
echo "billing=v1" > app.conf && git add app.conf && git commit -qm "chore: v1.0.0 baseline"
git tag -a v1.0.0 -m "Release v1.0.0"

echo "billing=v2-wip" >> app.conf && git add app.conf && git commit -qm "feat: unreleased billing v2"
echo "null_guard=true" > guard.conf && git add guard.conf && git commit -qm "fix: prevent null invoice crash"
FIX_SHA="$(git rev-parse HEAD)"

git switch -c hotfix/v1.0.1 v1.0.0
git cherry-pick -x "$FIX_SHA"
git log v1.0.0..HEAD --pretty=format:'- %s (%h)' > RELEASE_NOTES.md
git add RELEASE_NOTES.md && git commit -qm "docs: add v1.0.1 release notes"
git tag -a v1.0.1 -m "Hotfix v1.0.1"
cat RELEASE_NOTES.md`,
      },
      verificationChecks: [
        {
          command: 'git -C /tmp/release-lab show v1.0.1:app.conf && git -C /tmp/release-lab show v1.0.1:guard.conf',
          expected: { vi: '`v1.0.1` giữ nguyên `billing=v1` (không bị lọt `v2-wip`) nhưng có đủ `null_guard=true`.', en: '`v1.0.1` keeps `billing=v1` (excluding `v2-wip`) while shipping `null_guard=true`.' },
        },
        {
          command: 'git -C /tmp/release-lab tag -l --sort=-v:refname',
          expected: { vi: 'Thứ tự tag đúng `v1.0.1` rồi đến `v1.0.0`.', en: 'Lists `v1.0.1` above `v1.0.0` in semantic order.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao phải dùng cờ `-x` khi `git cherry-pick` hotfix?', en: 'Why include `-x` when cherry-picking a hotfix onto a release branch?' },
          answer: { vi: '`-x` tự ghi dòng `(cherry picked from commit <sha>)` vào message để truy vết audit dễ dàng xem commit vá đã có mặt trên cả `main` lẫn hotfix.', en: '`-x` appends `(cherry picked from commit <sha>)` for clear audit linkage back to the originating commit on `main`.' },
        },
        {
          question: { vi: 'Nếu sửa thẳng trên nhánh `hotfix/v1.0.1` mà quên đưa về `main` thì hậu quả gì?', en: 'What goes wrong when a hotfix is committed only on `hotfix/v1.0.1` and never landed on `main`?' },
          answer: { vi: 'Lỗi cũ sẽ TÁI XUẤT HIỆN ở bản release lớn kế tiếp (`v1.1.0`)! Quy tắc bắt buộc: fix trên `main` trước, rồi cherry-pick xuống nhánh hotfix.', en: 'The bug silently regresses in the very next release (`v1.1.0`). Always fix on `main` first, then cherry-pick downward.' },
        },
      ],
      tools: ['do-tool-git', 'do-tool-bash-python'],
      hint: {
        vi: 'Trên production, kết hợp `git tag -s` để ký cryptographic GPG/SSH cho mỗi bản release tag.',
        en: 'Use signed tags (`git tag -s`) on production repositories for verifiable release provenance.',
      },
      edgeCases: [
        { vi: 'Tách `hotfix` từ `main` thay vì từ tag `v1.0.0` làm lọt code chưa test ra production.', en: 'Branching a hotfix from `main` instead of the live tag ships untested WIP changes.' },
        { vi: 'Đặt tên tag thiếu `v` hoặc ghi đè tag `v1.0.0` cũ làm hỏng CI cache & artifact mapping.', en: 'Overwriting an existing release tag breaks traceability between deployed containers and source commits.' },
        { vi: 'Commit hotfix dính nhiều thay đổi liên quan refactor lớn khiến `cherry-pick` conflict nặng.', en: 'Bundling refactors inside bugfix commits makes clean emergency cherry-picks impossible.' },
      ],
    },
  ],
});
