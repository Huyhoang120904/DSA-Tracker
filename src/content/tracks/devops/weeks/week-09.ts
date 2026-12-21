import { defineWeek, type LabLesson } from '@/content/schema';

export const week09 = defineWeek<LabLesson>({
  week: 9,
  phase: 3,
  title: {
    vi: 'Terraform & Hạ tầng dạng Code (IaC): State, Modules & Drift',
    en: 'Terraform & Infrastructure as Code — State, Modules & Drift',
  },
  subtitle: {
    vi: 'Quản trị hạ tầng tái lập với HCL, remote S3 state có locking, module pin phiên bản, refactor an toàn bằng `moved`/`import` và tách blast radius trước khi `apply`.',
    en: 'Provision reproducible cloud infrastructure using HCL, locked remote S3 state, pinned reusable modules, zero-downtime `moved`/`import` refactors, and blast-radius splitting.',
  },
  shortLabel: {
    vi: 'Terraform IaC',
    en: 'Terraform IaC',
  },
  topicKey: 'IaC & Cloud',
  lessonTopic: 'Terraform & IaC',
  focusPatterns: ['Remote State Locking', 'Blast-Radius Splitting', 'Pinned Module Reuse', 'Safe State Refactor'],
  prerequisites: [4, 8],
  mindmap: { cx: 220, y: 644 },
  resourceIds: [
    'do-terraform-docs',
    'do-terraform-state',
    'do-aws-vpc',
    'do-aws-iam',
    'do-trivy-docs',
    'do-postmortems-gh',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: Sửa tay trên AWS Console khiến Terraform lên plan phá hủy (destroy) Subnet production',
      en: 'Postmortem: Manual Console Edits Triggering a Destructive Terraform Replace Plan',
    },
    category: 'Postmortem',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Một kỹ sư đổi CIDR/SG trực tiếp trên Console lúc nửa đêm; 2 tuần sau, một PR thêm tag đơn giản chạy `terraform apply` tự động mà không đọc kỹ dấu `-/+` và đã **xóa tạo lại** subnet đang chứa app!',
        en: 'An engineer hot-patched a subnet/SG in the AWS Console at midnight; two weeks later an unrelated tag PR skipped inspecting `-/+` lines and **replaced** live infrastructure.',
      },
      {
        vi: 'Một nguyên nhân khác thường gặp là đặt chung VPC, RDS và ứng dụng vào đúng 1 file state khổng lồ (blast radius toàn hệ thống).',
        en: 'Monolithic state files bundling VPC, RDS, and app compute multiplied the blast radius of a single careless apply.',
      },
      {
        vi: 'Biện pháp bảo vệ: bật `prevent_destroy = true` cho VPC/RDS/KMS, chạy `plan` comment trên PR với reviewer bắt buộc và tách state theo tốc độ thay đổi (`network` / `data` / `app`).',
        en: 'Guardrails: set `prevent_destroy = true` on stateful resources, review saved PR plans strictly, and split state by change cadence (`network` / `data` / `app`).',
      },
      {
        vi: 'Quản lý quyền tối thiểu: khóa quyền ghi Console ở production (chỉ Break-Glass có audit) và chạy drift detection `terraform plan -detailed-exitcode` hàng ngày.',
        en: 'Lock down prod Console writes behind audited break-glass roles and run scheduled daily `terraform plan -detailed-exitcode` drift checks.',
      },
    ],
    interviewPrompt: {
      vi: 'Bạn thấy dòng `Plan: 1 to add, 0 to change, 1 to destroy` (dấu `-/+`) trên `aws_db_instance` trong PR Terraform chỉ đổi tên biến module. Bạn làm gì để hoàn thành refactor với 0 giây downtime?',
      en: 'A Terraform PR that merely renames a module shows `-/+` (replace) on `aws_db_instance`. How do you refactor it safely with zero downtime?',
    },
    resourceIds: ['do-terraform-state', 'do-terraform-docs', 'do-postmortems-gh'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 'do-terraform-state',
    mentalModel: {
      vi: 'Terraform là cầu nối giữa **3 thực tại**: (1) **HCL code** (ý định mong muốn), (2) **State file** (bản đồ ánh xạ resource address ↔ ID thật trên cloud), và (3) **Real Cloud API** (hạ tầng đang chạy). Mọi thảm họa IaC đều xuất phát từ việc một trong ba lệch nhau mà không ai kiểm soát (`local state` mất/ghi đè, sửa tay Console gây drift, hoặc gộp chung tất cả vào 1 state khổng lồ).',
      en: 'Terraform reconciles **three realities**: (1) **HCL code** (declared intent), (2) **State** (the mapping between resource addresses and real cloud IDs), and (3) **Live Cloud APIs**. Almost every IaC outage happens when those three diverge without locking, plan review, or blast-radius boundaries.',
    },
    analogy: {
      vi: 'Giống sổ đỏ địa chính: HCL là bản vẽ kiến trúc, Cloud là ngôi nhà thật, còn State là sổ địa chính ghi "thửa A ứng với nhà số 12". Nếu bạn làm mất sổ hoặc hai người cùng sửa một cuốn sổ không khóa (`no locking`), thợ xây sẽ phá nhầm nhà hàng xóm!',
      en: 'Think of a land registry: HCL is the blueprint, AWS is the physical building, and State is the deed ledger linking parcel A to house #12. Losing the ledger or letting two teams edit it unlocked causes bulldozers to knock down the wrong house.',
    },
    diagramCaption: {
      vi: 'Luồng Terraform chuẩn đội ngũ: HCL Modules (pin version) → PR `terraform plan` → Remote S3 State (mã hóa + versioned) + State Lock (native S3/DynamoDB) → Apply kiểm soát theo tầng VPC/DB/App.',
      en: 'Team Terraform workflow: version-pinned HCL Modules → PR `terraform plan` → encrypted, versioned S3 Remote State with locking (native S3 or DynamoDB) → layered VPC/DB/App apply.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Có từ 2 người trở lên hoặc CI/CD cùng chạy Terraform',
          en: 'Two or more engineers or CI runners touching infrastructure',
        },
        pattern: 'Remote S3 Backend + Locking',
        complexity: 'AES256/KMS + Versioning',
        why: {
          vi: 'Ngăn 2 lệnh `apply` song song làm hỏng state và không bao giờ commit state lên Git.',
          en: 'Prevents concurrent applies from corrupting state while keeping secrets out of Git.',
        },
      },
      {
        signal: {
          vi: 'Lặp lại cùng cụm VPC/RDS/EKS trên dev, staging và prod',
          en: 'Repeating VPC/RDS/app topologies across dev, staging, and prod',
        },
        pattern: 'Pinned Reusable Modules',
        complexity: 'SemVer `version = "~> 5.0"`',
        why: {
          vi: 'Tái sử dụng chuẩn bảo mật và nâng cấp dần từng môi trường không ảnh hưởng đột ngột.',
          en: 'Shares hardened defaults while upgrading environments independently.',
        },
      },
      {
        signal: {
          vi: 'Thay đổi nhỏ trên app nhưng lo ngại chạm tới VPC hay production DB',
          en: 'Frequent app changes sharing state with rare VPC/DB edits',
        },
        pattern: 'Blast-Radius State Splitting',
        complexity: 'network / data / app',
        why: {
          vi: 'Cô lập phạm vi plan/apply theo vòng đời và quyền IAM riêng biệt.',
          en: 'Contains accidental destroys and separates IAM permissions per layer.',
        },
      },
      {
        signal: {
          vi: 'Cần đổi tên resource hoặc đưa tài nguyên tạo tay vào quản lý Terraform',
          en: 'Renaming addresses or adopting manually created cloud resources',
        },
        pattern: 'Declarative `moved` & `import`',
        complexity: '0-downtime PR-reviewed',
        why: {
          vi: 'Chuyển địa chỉ state trong Git review được thay vì chạy `state mv` rủi ro từ laptop.',
          en: 'Performs state refactors via reviewed PRs instead of error-prone manual CLI surgery.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Terraform Remote Backend, Provider Lock & Safe Lifecycle Guard',
        en: 'Terraform Remote Backend, Provider Constraint & Lifecycle Guard',
      },
      code: `terraform {
  required_version = ">= 1.10.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }

  backend "s3" {
    bucket       = "acme-tfstate-prod"
    key          = "network/vpc/terraform.tfstate"
    region       = "ap-southeast-1"
    encrypt      = true
    use_lockfile = true   # native S3 locking (TF >= 1.10); use dynamodb_table on older TF
  }
}

provider "aws" {
  region = var.aws_region
  default_tags {
    tags = {
      ManagedBy   = "terraform"
      Environment = var.env
      Owner       = var.owner
    }
  }
}

moved {
  from = aws_vpc.main
  to   = module.vpc.aws_vpc.this[0]
}`,
    },
    dryRun: {
      input: 'Scenario: "Refactor inline aws_vpc.main into module.vpc while CI enforces plan review"',
      steps: [
        {
          vi: 'Thêm block `moved { from = aws_vpc.main; to = module.vpc.aws_vpc.this[0] }` vào PR thay vì xóa cũ viết mới.',
          en: 'Add a declarative `moved` block linking `aws_vpc.main` to `module.vpc.aws_vpc.this[0]` in the PR.',
        },
        {
          vi: 'CI chạy `terraform plan -out=tfplan`: Terraform tự ghi nhận `0 to add, 0 to change, 0 to destroy` (1 moved in state).',
          en: 'CI runs `terraform plan -out=tfplan` and reports `0 to add, 0 to change, 0 to destroy` (state-only move).',
        },
        {
          vi: 'Khóa S3 giữ state độc quyền suốt lúc `apply`; không ai khác có thể ghi đè cùng lúc.',
          en: 'S3 state locking serializes access during `apply` so concurrent runs cannot race or corrupt state.',
        },
        {
          vi: 'Sau khi merge và verify không còn drift, dọn `moved` block ở PR sau nếu muốn gọn code.',
          en: 'Once applied across all environments, keep or retire the `moved` block cleanly in a follow-up PR.',
        },
      ],
      output: '0 destroys · 0 downtime · Full refactor reviewed inside Git',
    },
    pitfalls: [
      {
        vi: 'Lưu `terraform.tfstate` trong Git hoặc laptop cá nhân → lộ thẳng DB password/private key dạng plaintext và mất state khi đổi máy.',
        en: 'Committing `terraform.tfstate` to Git or storing it locally leaks plaintext secrets and breaks team collaboration.',
      },
      {
        vi: 'Dùng `terraform workspace` để tách `dev`/`prod` chung 1 backend nhưng quên tách IAM account/credentials → rất dễ gõ nhầm `apply` vào prod!',
        en: 'Using workspaces for prod/dev isolation without separate accounts or IAM roles invites accidental cross-environment applies.',
      },
      {
        vi: 'Chạy `terraform force-unlock` theo thói quen ngay khi thấy lỗi lock mà chưa xác minh CI runner cũ có thực sự chết hay chưa.',
        en: 'Blindly running `force-unlock` while another CI apply is still mutating cloud APIs corrupts the state file.',
      },
      {
        vi: 'Đọc `plan` lướt qua và bỏ sót dấu `~` → `-/+` (**forces replacement**) trên RDS, EBS volume hoặc KMS key.',
        en: 'Skimming `plan` output and missing `-/+` (**forces replacement**) on RDS, EBS, or KMS resources.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w9-state-locking',
        title: {
          vi: 'Kiến trúc Remote State: Mã hóa, Versioning & State Locking',
          en: 'Remote State Architecture: Encryption, Versioning & Locking',
        },
        explanation: {
          vi: 'File `terraform.tfstate` chứa toàn bộ thuộc tính nhạy cảm (kể cả `sensitive = true` vẫn lưu plaintext trong JSON state!). Vì vậy bucket S3 chứa state bắt buộc phải bật `Block Public Access`, mã hóa KMS/SSE-S3, `Versioning` để khôi phục nếu state hỏng, và cơ chế locking (native `use_lockfile = true` từ Terraform 1.10+ hoặc DynamoDB table cho bản cũ).',
          en: 'Terraform state stores resource attributes — including `sensitive` values — as plaintext JSON. Your state bucket must enforce public-access blocks, encryption, object versioning for rollback, and exclusive locking (`use_lockfile = true` on TF 1.10+ or DynamoDB on older releases).',
        },
        bullets: [
          {
            vi: 'Luôn commit `.terraform.lock.hcl` vào Git để cố định checksum provider giữa máy dev và CI (chống provider drift).',
            en: 'Commit `.terraform.lock.hcl` so dev laptops and CI use identical provider binaries and checksums.',
          },
          {
            vi: 'Không chia sẻ state giữa nhiều team bằng `terraform_remote_state` quyền đọc toàn bộ; ưu tiên đọc `data` source có tag hoặc SSM Parameter Store.',
            en: 'Avoid exposing entire state files via `terraform_remote_state`; share narrow outputs via SSM parameters or tagged `data` lookups.',
          },
          {
            vi: 'Tạo riêng **bootstrap state** cho chính S3 bucket state để không rơi vào vòng lặp gà-trứng.',
            en: 'Bootstrap the state bucket once in an isolated root module with `prevent_destroy = true`.',
          },
        ],
        keyInsight: {
          vi: 'Biến `sensitive = true` chỉ che output trên màn hình terminal — nó **không** mã hóa giá trị bên trong `terraform.tfstate`!',
          en: 'Marking a variable `sensitive = true` redacts terminal output — it does **not** encrypt the value inside `terraform.tfstate`!',
        },
      },
      {
        id: 'do-w9-modules',
        title: {
          vi: 'Module Tái sử dụng, Version Pinning & Giới hạn Over-Abstraction',
          en: 'Reusable Modules, Version Pinning & Avoiding Wrapper Bloat',
        },
        explanation: {
          vi: 'Module tốt đóng gói một mẫu hạ tầng có ý kiến rõ ràng (vd `vpc` chuẩn 3 AZ + flow logs + gateway endpoint) với `variables` có `validation {}` chặt chẽ và `outputs` gọn. Module tệ chỉ bọc 1 resource duy nhất (`aws_s3_bucket`) làm mất tính năng mới của provider mà không thêm giá trị bảo mật.',
          en: 'Strong modules bundle an opinionated multi-resource pattern (e.g. 3-AZ VPC + flow logs + gateway endpoints) with validated inputs and narrow outputs. Thin single-resource wrappers obscure provider features without adding safety.',
        },
        bullets: [
          {
            vi: 'Pin cả provider version (`~> 5.80`) lẫn module source (`?ref=v5.19.0` cho Git tag bất biến, cấm branch `main`).',
            en: 'Pin provider constraints and module refs to immutable release tags — never floating `main` branches.',
          },
          {
            vi: 'Thêm block `validation { condition = ... }` trên CIDR, `env` và instance size để chặn lỗi nhập sớm ngay lúc `plan`.',
            en: 'Add HCL `validation {}` blocks to fail invalid CIDRs, names, or tiers immediately during `plan`.',
          },
          {
            vi: 'Dùng `for_each` (map/set theo key định danh) thay vì `count` (index số `0, 1, 2`) để xóa 1 phần tử ở giữa không đánh sập các phần tử sau.',
            en: 'Prefer `for_each` over `count` so deleting one middle item never shifts indexes and recreates healthy siblings.',
          },
        ],
        keyInsight: {
          vi: '`count` với danh sách subnet/SG giống quả bom hẹn giờ: xóa index 0 sẽ khiến index 1 và 2 bị destroy & recreate toàn bộ!',
          en: 'Using `count` on named subnets or SGs is a trap: removing item 0 shifts every trailing index and triggers mass recreation!',
        },
      },
      {
        id: 'do-w9-drift-refactor',
        title: {
          vi: 'Phát hiện Drift, `import` Block & Refactor Zero-Downtime với `moved`',
          en: 'Drift Detection, `import` Blocks & Zero-Downtime `moved`',
        },
        explanation: {
          vi: 'Drift xảy ra khi ai đó sửa tay trên cloud hoặc controller tự động đổi thuộc tính. Thay vì chạy các lệnh imperatively trên laptop (`terraform state mv`, `terraform import`), Terraform hiện đại cung cấp block khai báo `moved {}`, `import {}` và `removed {}` nằm thẳng trong Git PR.',
          en: 'Drift occurs whenever out-of-band Console or controller edits diverge from HCL. Modern Terraform replaces risky ad-hoc state commands with reviewable declarative `moved {}`, `import {}`, and `removed {}` blocks.',
        },
        bullets: [
          {
            vi: 'Chạy cron CI hàng ngày: `terraform plan -detailed-exitcode` (`0` = sạch, `1` = lỗi, `2` = có drift cần cảnh báo).',
            en: 'Schedule daily `terraform plan -detailed-exitcode` jobs (`0` clean, `1` error, `2` drift detected).',
          },
          {
            vi: 'Dùng `lifecycle { ignore_changes = [desired_count, task_definition] }` cho thuộc tính do autoscaler/CD quản lý để dập tắt drift giả.',
            en: 'Scope `ignore_changes` strictly to fields owned by autoscalers or deployers to eliminate noisy diffs.',
          },
          {
            vi: 'Với tài nguyên cũ có dữ liệu thật, đặt `lifecycle { prevent_destroy = true }` trước khi refactor.',
            en: 'Guard databases, KMS keys, and S3 buckets with `lifecycle { prevent_destroy = true }`.',
          },
        ],
        keyInsight: {
          vi: 'Cấm dùng `terraform apply -target=...` làm quy trình chuẩn; nó tạo trạng thái nửa vời và che giấu phụ thuộc bị gãy.',
          en: 'Reserve `-target` strictly for emergency break-glass recovery — routine targeted applies leave hidden partial drift.',
        },
      },
      {
        id: 'do-w9-blast-radius',
        title: {
          vi: 'Quy trình Review Plan trong PR & Tách Blast Radius',
          en: 'PR Plan Review Discipline & Blast-Radius Architecture',
        },
        explanation: {
          vi: 'Quy mô thư mục Terraform nên đi theo **tần suất thay đổi và mức độ nhạy cảm**. Tách rõ thư mục (hoặc separate root module) theo môi trường (`envs/staging`, `envs/prod`) kết hợp CI comment output `plan` và quét bảo mật bằng `trivy config` giúp việc review nhanh và an toàn hơn gấp nhiều lần.',
          en: 'Organize Terraform root modules by **change cadence and sensitivity**. Explicit directory roots per environment (`envs/staging`, `envs/prod`) paired with saved PR plans and `trivy config` scans keep blast radius small and audits effortless.',
        },
        bullets: [
          {
            vi: 'Thứ tự 4 tầng chuẩn: `01-bootstrap-state` → `02-network-vpc` → `03-data-rds-s3` → `04-app-compute`.',
            en: 'Four classic layers: `01-bootstrap` → `02-network` → `03-data` → `04-app`.',
          },
          {
            vi: 'Trong PR plan review, luôn tìm 3 từ khóa đỏ: `destroy`, `replaced`, `0.0.0.0/0` trước khi duyệt.',
            en: 'Scan every PR plan for three red flags first: `destroy`, `replaced`, and `0.0.0.0/0`.',
          },
          {
            vi: 'Apply **đúng** artifact plan đã được review (`terraform apply tfplan`) thay vì chạy `apply` tính lại plan mới lúc merge.',
            en: 'Always execute the reviewed saved binary plan (`terraform apply tfplan`) rather than re-planning after approval.',
          },
        ],
        keyInsight: {
          vi: 'Tách thư mục `staging/` và `prod/` rõ ràng hơn workspaces rất nhiều khi cần IAM role và AWS account riêng biệt.',
          en: 'Explicit `staging/` and `prod/` directories beat workspaces whenever environments live in separate cloud accounts.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w9-q1',
        quote: {
          vi: 'State là bắt buộc để Terraform ánh xạ cấu hình với tài nguyên thế giới thực, theo dõi metadata và ngăn xung đột khi làm việc nhóm qua locking.',
          en: 'Terraform requires state to map real-world resources to your configuration, track metadata, and serialize team changes with remote locking.',
        },
        takeaway: {
          vi: 'Từ tài liệu HashiCorp: mã hóa, bật versioning và locking cho remote state là điều kiện tiên quyết trước khi đưa Terraform vào production.',
          en: 'Per HashiCorp docs: encrypted, versioned, locked remote state is non-negotiable for any shared environment.',
        },
        sourceName: 'HashiCorp Terraform Docs',
        articleTitle: 'State & Remote Locking',
        url: 'https://developer.hashicorp.com/terraform/language/state',
        resourceId: 'do-terraform-state',
      },
      {
        id: 'do-w9-q2',
        quote: {
          vi: 'Giảm phạm vi mỗi cấu hình Terraform xuống một nhóm tài nguyên có cùng vòng đời giúp plan nhanh hơn và giới hạn bán kính sự cố.',
          en: 'Keep root configurations focused on tightly coupled resources with matching lifecycles to speed up plans and shrink blast radius.',
        },
        takeaway: {
          vi: 'Đừng dồn toàn bộ công ty vào 1 `main.tf` — tách layer mạng, dữ liệu và ứng dụng rõ ràng ngay từ đầu.',
          en: 'Split network, stateful data, and application tiers into separate state roots from day one.',
        },
        sourceName: 'HashiCorp Terraform Docs',
        articleTitle: 'Documentation & Architecture Guides',
        url: 'https://developer.hashicorp.com/terraform/docs',
        resourceId: 'do-terraform-docs',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w9-mq1',
        question: {
          vi: 'Một bạn mới đặt `sensitive = true` cho biến `db_password` và bảo "vậy là password đã an toàn khi dùng local state trên Git". Điều đó đúng không?',
          en: 'A teammate marks `db_password` as `sensitive = true` and claims it is safe to commit state to Git. True or false?',
        },
        answer: {
          vi: 'Sai hoàn toàn! `sensitive = true` chỉ ẩn giá trị trong terminal log; file `terraform.tfstate` vẫn ghi plaintext nguyên vẹn. Phải dùng remote S3 backend mã hóa và tuyệt đối `.gitignore` `*.tfstate`.',
          en: 'Completely false — `sensitive = true` only masks CLI stdout. State JSON still holds plaintext values; always use encrypted remote backends and gitignore `*.tfstate`.',
        },
      },
      {
        id: 'do-w9-mq2',
        question: {
          vi: 'Bạn có list 3 subnets dùng `count = length(var.subnets)`. Nếu xóa phần tử ở vị trí `[0]`, hậu quả là gì?',
          en: 'You provision 3 subnets via `count = length(var.subnets)`. What happens when you remove index `[0]`?',
        },
        answer: {
          vi: 'Index `[1]` và `[2]` dịch về `[0]` và `[1]`, khiến Terraform đánh giá sai địa chỉ và **destroy + recreate** cả hai subnet lành! Đổi sang `for_each` map theo key tên subnet.',
          en: 'Items `[1]` and `[2]` shift down, tricking Terraform into destroying/replacing healthy subnets. Switch to `for_each` keyed by stable logical names.',
        },
      },
      {
        id: 'do-w9-mq3',
        question: {
          vi: 'Mã thoát `2` của lệnh `terraform plan -detailed-exitcode` có nghĩa là gì?',
          en: 'What does exit code `2` signify from `terraform plan -detailed-exitcode`?',
        },
        answer: {
          vi: 'Thành công nhưng **có sự thay đổi/drift** giữa HCL/state với hạ tầng thực tế (`0` = không đổi, `1` = lỗi). Rất hữu ích cho cron job báo drift hàng ngày.',
          en: 'Succeeded **with pending diff/drift** (`0` = no changes, `1` = error) — ideal for automated drift-detection jobs.',
        },
      },
    ],
    resourceIds: ['do-terraform-docs', 'do-terraform-state', 'do-aws-vpc', 'do-trivy-docs'],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w9-hcl-fundamentals',
      day: 0,
      title: 'Drill: HCL Providers, Validated Variables, Locals & Outputs',
      difficulty: 'Easy',
      pattern: 'Pinned Module Reuse',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://developer.hashicorp.com/terraform/language/values/variables',
      referenceSource: 'Terraform Docs',
      objective: {
        vi: 'Viết bộ file Terraform chuẩn (`versions.tf`, `variables.tf`, `main.tf`, `outputs.tf`) dùng provider `local` (chạy offline không tốn phí AWS), có `validation {}`, `fmt` và `validate`.',
        en: 'Create a standard Terraform module layout (`versions.tf`, `variables.tf`, `main.tf`, `outputs.tf`) using the local provider offline with input `validation {}`, `fmt`, and `validate`.',
      },
      environment: 'Terraform >= 1.10 · local provider (zero AWS cost)',
      prerequisites: [
        { vi: 'Đã cài Terraform CLI (`terraform version`).', en: 'Terraform CLI installed locally.' },
        { vi: 'Biết cấu trúc cơ bản `.gitignore` cho `*.tfstate` và `.terraform/`.', en: 'Know to gitignore `.terraform/` and `*.tfstate*`.' },
      ],
      steps: [
        { vi: 'Tạo cấu trúc `infra/w9-drill/` gồm `versions.tf` (pin `required_version` và provider `hashicorp/local`), `variables.tf` (có `validation` env in `dev|staging|prod`).', en: 'Create `infra/w9-drill/` with pinned provider constraints and a validated `env` variable.' },
        { vi: 'Tạo resource `local_file` dùng `for_each` sinh file config cho danh sách service và xuất map path qua `outputs.tf`.', en: 'Generate service config files using `for_each` over a set and expose paths via `outputs.tf`.' },
        { vi: 'Chạy `terraform init`, `terraform fmt -check -recursive`, `terraform validate`, rồi thử truyền `-var="env=invalid"` để chứng minh validation hoạt động.', en: 'Run `init`, `fmt -check`, `validate`, then test `-var="env=invalid"` to confirm early validation rejection.' },
      ],
      configSkeleton: {
        filename: 'infra/w9-drill/main.tf',
        language: 'hcl',
        code: `terraform {
  required_version = ">= 1.9.0"
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}

variable "env" {
  type = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env must be dev, staging, or prod."
  }
}

variable "services" {
  type    = set(string)
  default = ["api", "worker"]
}

resource "local_file" "service_cfg" {
  for_each = var.services
  filename = "\${path.module}/out/\${var.env}-\${each.key}.conf"
  content  = "service=\${each.key}\\nenv=\${var.env}\\n"
}

output "generated_files" {
  value = { for k, v in local_file.service_cfg : k => v.filename }
}`,
      },
      verificationChecks: [
        {
          command: 'terraform -chdir=infra/w9-drill fmt -check && terraform -chdir=infra/w9-drill validate',
          expected: { vi: 'Định dạng chuẩn và in `Success! The configuration is valid.`', en: 'Formatting clean and prints `Success! The configuration is valid.`' },
        },
        {
          command: 'terraform -chdir=infra/w9-drill plan -var="env=bad"',
          expected: { vi: 'Thất bại rõ ràng với thông báo `env must be dev, staging, or prod.`', en: 'Fails cleanly with `env must be dev, staging, or prod.`' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao nên commit `.terraform.lock.hcl` nhưng `.gitignore` thư mục `.terraform/`?', en: 'Why commit `.terraform.lock.hcl` while ignoring `.terraform/`?' },
          answer: { vi: '`.terraform/` chứa binary provider nặng hàng trăm MB; còn `.terraform.lock.hcl` chỉ vài KB khóa đúng checksum để mọi máy kéo cùng phiên bản an toàn.', en: '`.terraform/` stores bulky binaries; `.terraform.lock.hcl` pins exact provider hashes deterministically across machines.' },
        },
        {
          question: { vi: 'Khác nhau giữa `var`, `local`, và `output`?', en: 'When do you put a value in `locals` vs `variables`?' },
          answer: { vi: '`variable` là đầu vào caller cấu hình; `local` là biểu thức tính toán/tái sử dụng nội bộ (giúp code DRY); `output` xuất thông tin cho module cha hoặc con người.', en: '`variable` is the external contract; `local` computes internal reusable values; `output` exports references outward.' },
        },
      ],
      tools: ['do-tool-terraform'],
      hint: {
        vi: 'Dùng `terraform -chdir=...` trong script CI để không phải `cd` nhảy thư mục làm rối đường dẫn tương đối.',
        en: 'Use `terraform -chdir=...` in CI scripts instead of subshell `cd` gymnastics.',
      },
      edgeCases: [
        { vi: 'Truyền giá trị nhạy cảm vào `local_file` hoặc `output` không che được plaintext trong state file.', en: 'Sensitive outputs and `local_file` contents remain plaintext in Terraform state.' },
        { vi: 'Pin thiếu `~>` (vd `>= 2.0`) cho phép nhảy major breaking version ở lần `init -upgrade` tiếp theo.', en: 'Overly loose constraints like `>= 2.0` invite silent major breaking provider upgrades.' },
        { vi: 'Quên `terraform destroy` khi thử tài nguyên cloud sandbox dẫn tới hóa đơn phát sinh âm thầm.', en: 'Always clean up temporary cloud lab resources after finishing exercises.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w9-s3-remote-state',
      day: 1,
      title: 'Lab: Remote S3 Backend, Encryption & State Locking',
      difficulty: 'Medium',
      pattern: 'Remote State Locking',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://developer.hashicorp.com/terraform/language/backend/s3',
      referenceSource: 'Terraform Docs',
      objective: {
        vi: 'Thiết kế cấu hình bootstrap S3 bucket an toàn (Public Access Block, SSE/KMS, Versioning, `prevent_destroy`) và backend S3 có locking (`use_lockfile = true` / DynamoDB) kèm kiểm tra với `trivy config`.',
        en: 'Author a hardened S3 state-bucket bootstrap configuration (public access block, encryption, versioning, `prevent_destroy`) and remote locking backend validated via `trivy config`.',
      },
      environment: 'Terraform >= 1.10 · trivy · AWS sandbox (optional)',
      prerequisites: [
        { vi: 'Hiểu `lifecycle { prevent_destroy = true }` và versioning S3.', en: 'Understand S3 versioning and `prevent_destroy`.' },
        { vi: 'Hoàn thành bài HCL cơ bản Ngày 0.', en: 'Completed Day 0 HCL drill.' },
      ],
      steps: [
        { vi: 'Viết `infra/01-bootstrap/main.tf` khai báo bucket state bật versioning, SSE-AES256, public access block đủ 4 cờ và `prevent_destroy = true`.', en: 'Author `infra/01-bootstrap/main.tf` with versioning, encryption, all four public-access block flags, and `prevent_destroy = true`.' },
        { vi: 'Khai báo `backend "s3"` trong `infra/02-network/backend.tf` có `encrypt = true` và `use_lockfile = true` (ghi chú `dynamodb_table` nếu dùng TF < 1.10).', en: 'Configure `backend "s3"` with `encrypt = true` and `use_lockfile = true` (or `dynamodb_table` on TF < 1.10).' },
        { vi: 'Chạy `terraform validate` (với `-backend=false` nếu chạy offline) và `trivy config infra/01-bootstrap` để kiểm chứng zero misconfig nghiêm trọng.', en: 'Run `init -backend=false`, `validate`, and `trivy config` offline to verify zero critical IaC misconfigurations.' },
      ],
      configSkeleton: {
        filename: 'infra/01-bootstrap/main.tf',
        language: 'hcl',
        code: `resource "aws_s3_bucket" "tfstate" {
  bucket = "acme-org-tfstate-prod"
  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_versioning" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "tfstate" {
  bucket                  = aws_s3_bucket.tfstate.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`,
      },
      verificationChecks: [
        {
          command: 'terraform -chdir=infra/01-bootstrap fmt -check && terraform -chdir=infra/01-bootstrap validate',
          expected: { vi: 'Valid cấu hình sạch sau `init -backend=false`.', en: 'Passes format and syntax validation cleanly.' },
        },
        {
          command: 'trivy config --severity HIGH,CRITICAL infra/01-bootstrap',
          expected: { vi: 'Không có cảnh báo S3 public hoặc thiếu encryption (0 HIGH/CRITICAL liên quan public/SSE).', en: 'Reports zero public-bucket or missing-encryption HIGH/CRITICAL findings.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao không đặt biến `var.bucket_name` bên trong block `backend "s3" { ... }`?', en: 'Why does Terraform reject variables inside the `backend "s3" {}` block?' },
          answer: { vi: 'Backend được nạp ở bước `terraform init` trước khi parser đọc variable/locals. Muốn tái sử dụng dùng file `backend-prod.hcl` với `init -backend-config=backend-prod.hcl`.', en: 'Backend blocks initialize before variable evaluation. Supply per-env settings via `-backend-config=env.hcl`.' },
        },
        {
          question: { vi: 'Nếu state S3 lỡ bị corrupt do sự cố, bạn khôi phục bằng cách nào?', en: 'How do you recover a corrupted S3 Terraform state file?' },
          answer: { vi: 'Nhờ bật `S3 Versioning`, tải object version khỏe gần nhất, kiểm tra diff bằng `terraform plan` trước khi upload/push khôi phục.', en: 'Restore the prior healthy object version from S3 Versioning and verify zero surprise diffs with `terraform plan`.' },
        },
      ],
      tools: ['do-tool-terraform', 'do-tool-aws-core', 'do-tool-devsecops'],
      hint: {
        vi: 'Gắn thêm bucket policy `aws:SecureTransport: false -> Deny` để bắt buộc mọi request state đều qua HTTPS/TLS.',
        en: 'Add a bucket policy denying requests where `aws:SecureTransport` is `false` to enforce TLS in transit.',
      },
      edgeCases: [
        { vi: 'Tắt `versioning` khiến không thể rollback nếu `state rm` hoặc crash giữa lúc ghi state.', en: 'Without S3 versioning, a broken state push or bad `state rm` can permanently orphan infrastructure.' },
        { vi: 'Quên đặt `key` khác nhau cho từng layer/môi trường làm 2 module ghi đè mất state của nhau!', en: 'Reusing the same S3 `key` across two root modules overwrites one state completely with the other.' },
        { vi: 'Cấp quyền `s3:DeleteObjectVersion` rộng rãi cho dev làm vô hiệu hóa khả năng bảo vệ lịch sử backup.', en: 'Restrict `s3:DeleteObjectVersion` away from regular CI roles so state history stays tamper-resistant.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w9-reusable-modules',
      day: 2,
      title: 'Lab: Reusable Version-Pinned Terraform Modules',
      difficulty: 'Medium',
      pattern: 'Pinned Module Reuse',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://developer.hashicorp.com/terraform/language/modules/develop',
      referenceSource: 'Terraform Docs',
      objective: {
        vi: 'Đóng gói logic lặp lại thành module cục bộ `modules/service-config/` có `variables.tf`, `main.tf`, `outputs.tf` và gọi lại cho `staging` + `prod` với ràng buộc phiên bản.',
        en: 'Extract repeated config into a reusable `modules/service-config/` module with validated inputs and invoke it separately for `staging` and `prod` environments.',
      },
      environment: 'Terraform >= 1.10 · local provider',
      prerequisites: [
        { vi: 'Nắm vững `for_each` và `validation {}` từ Ngày 0.', en: 'Completed Day 0 HCL drill.' },
        { vi: 'Hiểu quy tắc SemVer `~>` cho version pinning.', en: 'Familiar with SemVer pinning rules.' },
      ],
      steps: [
        { vi: 'Tạo module `infra/modules/service-config/` nhận `name`, `env`, `replicas` (validation `>= 1`), `tags` map và xuất `config_path`.', en: 'Build `infra/modules/service-config/` accepting `name`, `env`, `replicas` (`>= 1`), and `tags`.' },
        { vi: 'Tạo 2 root module tách biệt: `envs/staging/main.tf` và `envs/prod/main.tf` (state độc lập!) cùng gọi module đó với cấu hình khác nhau.', en: 'Call the module from separate `envs/staging` and `envs/prod` roots with independent states.' },
        { vi: 'Chạy `init` + `plan` + `apply` ở staging trước, xác minh không chạm một file nào ở prod.', en: 'Plan and apply `staging` first and verify `prod` state stays completely untouched.' },
      ],
      configSkeleton: {
        filename: 'infra/envs/prod/main.tf',
        language: 'hcl',
        code: `module "checkout_cfg" {
  source   = "../../modules/service-config"
  name     = "checkout"
  env      = "prod"
  replicas = 3
  tags = {
    ManagedBy = "terraform"
    Tier      = "critical"
  }
}

output "checkout_config_path" {
  value = module.checkout_cfg.config_path
}`,
      },
      verificationChecks: [
        {
          command: 'terraform -chdir=infra/envs/prod init -backend=false && terraform -chdir=infra/envs/prod validate',
          expected: { vi: 'Module được liên kết và trả `Success! The configuration is valid.`', en: 'Links module cleanly and reports valid configuration.' },
        },
        {
          command: 'test -f infra/envs/staging/main.tf && test -f infra/envs/prod/main.tf && echo "OK: isolated env roots"',
          expected: { vi: 'In ra `OK: isolated env roots`.', en: 'Prints `OK: isolated env roots`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao khi gọi module từ Git repo thật phải pin `?ref=v1.2.3` thay vì mặc định branch `main`?', en: 'Why must remote Git module sources pin `?ref=v1.2.3` instead of tracking `main`?' },
          answer: { vi: 'Một commit mới trên `main` của repo module sẽ tự động thay đổi plan của toàn bộ dự án prod đang phụ thuộc vào nó.', en: 'Floating module refs silently pull breaking changes into production plans during any `init -upgrade`.' },
        },
        {
          question: { vi: 'Khi sửa code trong local module, tại sao đôi khi Terraform báo chưa cập nhật?', en: 'Why does adding a new local module require re-running `terraform init`?' },
          answer: { vi: '`terraform init` tạo bản đồ tải module trong `.terraform/modules/modules.json`; thêm/đổi `source` hoặc module version mới luôn cần `init` lại.', en: 'Module source links live in `.terraform/modules/modules.json` and update only on `terraform init`.' },
        },
      ],
      tools: ['do-tool-terraform'],
      hint: {
        vi: 'Tránh truyền `provider` block bên trong module con — để root module định nghĩa provider để dễ test và hỗ trợ multi-region.',
        en: 'Keep `provider` configuration blocks inside root modules, never hard-coded inside child reusable modules.',
      },
      edgeCases: [
        { vi: 'Tạo quá nhiều boolean toggle (`enable_x`, `enable_y`) khiến module biến thành mê cung không test nổi.', en: 'Over-parameterized mega-modules become unreadable and risky to upgrade.' },
        { vi: 'Thay đổi `default` value trong module chung có thể âm thầm sửa hàng loạt service prod khi bump minor version.', en: 'Changing a module variable default triggers silent drift across every consumer upgrading it.' },
        { vi: 'Xóa output của module vẫn đang được root khác dùng sẽ gãy pipeline ngay lúc `validate`.', en: 'Removing a published module output breaks downstream callers — deprecate gradually first.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w9-moved-import-drift',
      day: 3,
      title: 'Lab: Zero-Downtime Refactor with `moved`, `import` & Drift Check',
      difficulty: 'Medium',
      pattern: 'Safe State Refactor',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://developer.hashicorp.com/terraform/language/moved',
      referenceSource: 'Terraform Docs',
      objective: {
        vi: 'Chuyển địa chỉ resource trong state mà không destroy bằng `moved {}`, đưa 1 file có sẵn ngoài Terraform vào quản lý bằng `import {}` và kiểm tra drift bằng `-detailed-exitcode`.',
        en: 'Refactor a resource address with zero destroys via `moved {}`, adopt a pre-existing unmanaged resource via `import {}`, and verify drift using `-detailed-exitcode`.',
      },
      environment: 'Terraform >= 1.10 · local provider',
      prerequisites: [
        { vi: 'Có thư mục `infra/w9-drill` đã apply từ Ngày 0.', en: 'Applied `infra/w9-drill` workspace from Day 0.' },
        { vi: 'Hiểu khác biệt giữa xóa resource + tạo mới (`-/+`) và di chuyển trong state.', en: 'Understand replace (`-/+`) vs state-only move.' },
      ],
      steps: [
        { vi: 'Chạy `terraform plan -detailed-exitcode` lúc sạch để xác nhận exit code `0`.', en: 'Run `terraform plan -detailed-exitcode` on clean state and confirm exit code `0`.' },
        { vi: 'Sửa trực tiếp 1 file đầu ra ngoài Terraform (mô phỏng Console edit), chạy lại `-detailed-exitcode` và xác nhận exit code `2` (phát hiện drift!).', en: 'Mutate one generated file out-of-band to simulate Console drift and confirm exit code `2`.' },
        { vi: 'Đổi tên resource `local_file.service_cfg` → `local_file.app_cfg` kèm block `moved {}` và xác minh plan ghi `0 to add, 0 to destroy`.', en: 'Rename `local_file.service_cfg` → `local_file.app_cfg` with a `moved {}` block and confirm `0 to add, 0 to destroy`.' },
        { vi: 'Dùng `import {}` block (kèm ví dụ `aws_s3_bucket` trong comment) để nắm vững mẫu khai báo chuẩn PR-reviewable.', en: 'Practice declarative `import {}` syntax and review generated config (`-generate-config-out`).' },
      ],
      configSkeleton: {
        filename: 'infra/w9-drill/refactor.tf',
        language: 'hcl',
        code: `moved {
  from = local_file.service_cfg
  to   = local_file.app_cfg
}

# Example declarative import (TF >= 1.5) for adopting Console-created cloud infra:
# import {
#   to = aws_s3_bucket.legacy_logs
#   id = "acme-legacy-app-logs"
# }
# Run: terraform plan -generate-config-out=generated_import.tf`,
      },
      verificationChecks: [
        {
          command: 'terraform -chdir=infra/w9-drill plan -detailed-exitcode; echo "EXIT=$?"',
          expected: { vi: 'Trả `EXIT=0` khi sạch và `EXIT=2` khi có drift out-of-band.', en: 'Returns `EXIT=0` when clean and `EXIT=2` when drifted.' },
        },
        {
          command: 'terraform -chdir=infra/w9-drill plan | grep -E "Plan:|has moved to"',
          expected: { vi: 'Hiển thị thông báo `has moved to` và `0 to destroy` (không tạo/xóa mất resource).', en: 'Prints `has moved to` and reports zero destroys.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Lợi ích lớn nhất của `import {}` block so với lệnh `terraform import` cũ là gì?', en: 'Why prefer declarative `import {}` blocks over the legacy `terraform import` CLI command?' },
          answer: { vi: '`import {}` nằm ngay trong Git PR, được review kế hoạch qua `terraform plan` và áp dụng đồng bộ trên CI thay vì sửa state mù trên laptop.', en: '`import {}` lives in Git, previews cleanly inside `terraform plan`, and executes safely through reviewed CI pipelines.' },
        },
        {
          question: { vi: 'Sau khi apply `moved {}` xong, có được xóa ngay block đó không?', en: 'When is it safe to remove a `moved {}` block from HCL?' },
          answer: { vi: 'Chỉ xóa sau khi **mọi** environment/state (dev, staging, prod) đều đã chạy `apply` qua commit đó; nếu không môi trường chạy trễ sẽ bị destroy/recreate.', en: 'Only after every environment state has applied the move; deleting it early causes lagging environments to recreate the resource.' },
        },
      ],
      tools: ['do-tool-terraform'],
      hint: {
        vi: 'Kết hợp cron GitHub Actions chạy `plan -detailed-exitcode` mỗi sáng để bắt ngay drift từ Console trước khi tới kỳ release.',
        en: 'Wire `plan -detailed-exitcode` into a nightly CI schedule to catch Console drift before the next release PR.',
      },
      edgeCases: [
        { vi: 'Không thể dùng `moved {}` để di chuyển resource xuyên hai backend state file khác nhau (cần `state mv` thủ công có backup hoặc `removed` + `import`).', en: '`moved {}` works inside one state file; cross-state moves require `removed { lifecycle { destroy = false } }` paired with `import {}`.' },
        { vi: 'Một số resource nhạy cảm (như password random) tạo drift giả nếu thuộc tính provider trả về khác định dạng HCL.', en: 'Provider-side formatting drift can trigger perpetual `EXIT=2` plans until normalized in HCL.' },
        { vi: 'Khi refactor từ `count` sang `for_each`, cần viết từng block `moved` từ `[0]` → `["api"]` chính xác tuyệt đối.', en: 'Migrating `count` → `for_each` needs explicit per-index `moved` blocks mapping every element accurately.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w9-plan-review-blast-radius',
      day: 4,
      title: 'Drill: PR Plan Review Checklist & Blast-Radius Splitting',
      difficulty: 'Easy',
      pattern: 'Blast-Radius Splitting',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://developer.hashicorp.com/terraform/tutorials/automation/automate-terraform',
      referenceSource: 'Terraform Docs',
      objective: {
        vi: 'Phân tách một cấu hình monolith trộn VPC + RDS + ECS thành 3 layer state độc lập và thực hành bắt 3 rủi ro chết người khi đọc output `terraform plan`.',
        en: 'Split a monolithic VPC/RDS/app plan into three blast-radius layers and practice spotting three critical red flags inside PR `terraform plan` output.',
      },
      environment: 'Terraform >= 1.10 · jq (plan JSON inspection)',
      prerequisites: [
        { vi: 'Hiểu các ký hiệu plan: `+` create, `~` update, `-` destroy, `-/+` replace.', en: 'Read Terraform action symbols (`+`, `~`, `-`, `-/+`).' },
        { vi: 'Biết cơ bản về `terraform show -json tfplan`.', en: 'Basic familiarity with `terraform show -json`.' },
      ],
      steps: [
        { vi: 'Thiết kế sơ đồ 4 thư mục layer: `01-bootstrap`, `02-network`, `03-data`, `04-app` với khóa state S3 riêng biệt.', en: 'Map out `01-bootstrap`, `02-network`, `03-data`, and `04-app` with distinct state keys and IAM roles.' },
        { vi: 'Viết script kiểm tra JSON plan (`jq`) phát hiện tự động bất kỳ action `delete` nào trên tài nguyên có `aws_db_instance`/`aws_s3_bucket`/`aws_vpc`.', en: 'Write a `jq` policy check flagging any `delete` action targeting `aws_db_instance`, `aws_s3_bucket`, or `aws_vpc`.' },
        { vi: 'Chạy thử bộ lọc trên `tfplan.json` giả lập để chặn sớm destructive replacement trong PR CI.', en: 'Test the `jq` gate against sample plan JSON to catch destructive replacements in CI.' },
      ],
      configSkeleton: {
        filename: 'scripts/check-tfplan.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -Eeuo pipefail

PLAN_JSON="\${1:?usage: check-tfplan.sh <tfplan.json>}"
DESTROYS="$(jq -r '
  .resource_changes[]?
  | select(.change.actions | index("delete"))
  | select(.type | test("^(aws_vpc|aws_db_instance|aws_s3_bucket|aws_kms_key)$"))
  | "\\(.address): \\(.change.actions | join(","))"
' "$PLAN_JSON")"

if [[ -n "$DESTROYS" ]]; then
  echo "BLOCKED: Destructive changes on protected resources:" >&2
  echo "$DESTROYS" >&2
  exit 1
fi
echo "OK: Zero destructive actions on protected stateful resources."`,
      },
      verificationChecks: [
        {
          command: 'echo \'{"resource_changes":[{"address":"aws_db_instance.prod","type":"aws_db_instance","change":{"actions":["delete","create"]}}]}\' > /tmp/bad.json && bash scripts/check-tfplan.sh /tmp/bad.json; echo "EXIT=$?"',
          expected: { vi: 'Báo `BLOCKED: Destructive changes` liệt kê `aws_db_instance.prod` và `EXIT=1`.', en: 'Prints `BLOCKED:` for `aws_db_instance.prod` and returns `EXIT=1`.' },
        },
        {
          command: 'echo \'{"resource_changes":[{"address":"aws_lb_target_group.app","type":"aws_lb_target_group","change":{"actions":["update"]}}]}\' > /tmp/ok.json && bash scripts/check-tfplan.sh /tmp/ok.json',
          expected: { vi: 'In `OK: Zero destructive actions...` và exit `0`.', en: 'Prints `OK:` and exits `0`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao không nên chỉ đếm số `destroy` bằng `grep "0 to destroy"` trên text output?', en: 'Why prefer inspecting `terraform show -json` over grepping plain-text plan output?' },
          answer: { vi: 'Text output có thể đổi format/mã màu ANSI theo version Terraform; JSON schema ổn định và kiểm tra chính xác theo `type` và `actions` (cả `["delete","create"]`).', en: 'ANSI colors and phrasing vary across releases; JSON schema inspects `type` and `actions` deterministically.' },
        },
        {
          question: { vi: 'Tại sao CI luôn lưu file `tfplan` làm artifact thay vì chỉ comment text rồi chạy lại `apply` trần?', en: 'Why execute the exact saved `tfplan` file instead of running a bare `terraform apply` post-merge?' },
          answer: { vi: 'Giữa lúc review và lúc merge có thể xuất hiện thay đổi mới từ repo/Console; saved plan đảm bảo apply đúng từng dòng đã ký duyệt.', en: 'Saved plans guarantee Terraform applies the exact reviewed diff rather than recomputing an unapproved mutation.' },
        },
      ],
      tools: ['do-tool-terraform', 'do-tool-bash-python'],
      hint: {
        vi: 'Phân quyền `apply` cũng tách theo layer: lập trình viên app chỉ cần duyệt đổi `04-app`, còn `02-network` và `03-data` cần Platform team approve.',
        en: 'Mirror state layers in CODEOWNERS so Platform teams approve `02-network`/`03-data` while app teams ship `04-app` fast.',
      },
      edgeCases: [
        { vi: 'File `tfplan` nhị phân chứa cả secret/plaintext values — mã hóa artifact và xóa ngay sau khi apply xong.', en: 'Binary `tfplan` artifacts contain sensitive state attributes; restrict access and set short retention.' },
        { vi: 'Tránh tạo circular dependency giữa `02-network` và `04-app` (mũi tên phụ thuộc chỉ đi một chiều xuống dưới).', en: 'Keep state dependencies strictly acyclic from compute down toward data and networking.' },
        { vi: 'Một số đổi tag tưởng vô hại trên resource cũ đôi khi kích hoạt `forces replacement` nếu provider AWS chưa hỗ trợ in-place update.', en: 'Verify even tiny tag/description edits — some attributes unexpectedly force replacement.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w9-stuck-lock-drift-incident',
      day: 5,
      title: 'Incident: Recover a Stuck State Lock & Drifted Security Group',
      difficulty: 'Hard',
      pattern: 'Remote State Locking',
      exerciseType: 'incident',
      timeboxMinutes: 35,
      referenceUrl: 'https://developer.hashicorp.com/terraform/cli/commands/force-unlock',
      referenceSource: 'Terraform Docs',
      objective: {
        vi: 'Xử lý đúng quy trình sự cố kép: CI runner bị crash giữa chừng để lại lock treo (`Error acquiring the state lock`) đồng thời phát hiện Security Group prod bị ai đó mở tay `0.0.0.0/0` cổng 22.',
        en: 'Follow safe incident recovery for a dead CI runner leaving a stale state lock alongside an out-of-band Console edit opening SSH `0.0.0.0/0` on a production Security Group.',
      },
      environment: 'Terraform >= 1.10 · Runbook simulation · AWS CLI',
      prerequisites: [
        { vi: 'Hiểu cơ chế state lock ID và `terraform force-unlock`.', en: 'Completed Day 1 remote locking lab.' },
        { vi: 'Nắm quy tắc kiểm tra bằng chứng trước khi sửa production.', en: 'Habit of verifying active runners/logs before unlocking.' },
      ],
      steps: [
        { vi: 'Ghi nhận đầy đủ `ID`, `Operation`, `Who`, `Created` từ thông báo `Error acquiring the state lock`.', en: 'Record `ID`, `Operation`, `Who`, and `Created` from the lock error banner.' },
        { vi: 'Xác minh **không còn** CI job hay operator nào đang thực thi `apply` (kiểm tra GitHub Actions runs + CloudTrail/process).', en: 'Verify zero live CI runs or operator processes are currently executing `apply`.' },
        { vi: 'Sao lưu state version hiện hành trên S3 trước khi chạy `terraform force-unlock <LOCK_ID>`.', en: 'Confirm current S3 state version backup before issuing `terraform force-unlock <LOCK_ID>`.' },
        { vi: 'Chạy `terraform plan` phát hiện drift cổng `22/tcp` mở `0.0.0.0/0`, review kỹ rồi `apply` đóng lại về CIDR VPN/SSM và mở postmortem điều tra vì sao Console có quyền ghi.', en: 'Run `terraform plan`, catch the drifted `0.0.0.0/0` SSH ingress rule, restore least-privilege rules, and document Console-lockdown action items.' },
      ],
      configSkeleton: {
        filename: 'runbooks/tf-unlock-recovery.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -Eeuo pipefail

# Checklist BEFORE force-unlock:
# 1. Confirm no active GitHub Actions / CI apply run matches Lock Info "Who"/"Created"
# 2. Confirm latest S3 state version exists and is readable:
#    aws s3api list-object-versions --bucket acme-tfstate-prod --prefix network/vpc/
# 3. Export safe read-only audit before touching state:
LOCK_ID="\${1:?usage: tf-unlock-recovery.sh <LOCK_ID>}"
echo "Dry-run audit verified for lock: $LOCK_ID"
echo "Run manually ONLY after CI confirmation:"
echo "  terraform force-unlock -force $LOCK_ID"
echo "  terraform plan -detailed-exitcode -out=reconcile.tfplan"`,
      },
      verificationChecks: [
        {
          command: 'bash runbooks/tf-unlock-recovery.sh 9f3c2d11-1234-5678-9abc-deadbeef0000',
          expected: { vi: 'Hiển thị hướng dẫn audit rõ ràng và lệnh khôi phục từng bước, exit `0`.', en: 'Prints ordered verification checklist and recovery commands, exiting `0`.' },
        },
        {
          command: 'grep -q "list-object-versions" runbooks/tf-unlock-recovery.sh && echo "OK: backup checked first"',
          expected: { vi: 'Xác nhận bước kiểm tra backup S3 version luôn đứng trước `force-unlock`.', en: 'Confirms S3 version backup check precedes `force-unlock`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Chuyện gì xảy ra nếu bạn chạy `force-unlock` khi một lệnh `apply` cũ vẫn đang chạy ngầm ở runner khác?', en: 'What goes wrong if you run `force-unlock` while another `apply` is still running?' },
          answer: { vi: 'Hai process ghi đè lên cùng một file state đồng thời (split-brain), làm mất tracking của hàng chục resource vừa tạo và gây orphan/duplicate infra.', en: 'Two writers corrupt state simultaneously, losing resource mappings and creating orphaned/duplicated infrastructure.' },
        },
        {
          question: { vi: 'Làm sao loại bỏ nhu cầu mở cổng SSH `22` trên Security Group production về lâu dài?', en: 'How do you eliminate SSH port 22 ingress rules on production instances permanently?' },
          answer: { vi: 'Dùng AWS Systems Manager Session Manager (SSM) hoặc EC2 Instance Connect Endpoint đi qua IAM/audit log mà không cần mở inbound port 22 hay public IP.', en: 'Replace public SSH with AWS SSM Session Manager governed by IAM roles and full session logging.' },
        },
      ],
      tools: ['do-tool-terraform', 'do-tool-aws-core'],
      hint: {
        vi: 'Sau mỗi lần sửa drift bảo mật (SG mở `0.0.0.0/0`), kiểm tra CloudTrail tìm xem ai đã thao tác Console và siết SCP/IAM ngay.',
        en: 'Always pair drift remediation with CloudTrail root-cause analysis and tighter Console IAM guardrails.',
      },
      edgeCases: [
        { vi: 'Sau khi runner bị kill giữa lúc tạo resource cloud, resource đó có thể đã tồn tại nhưng chưa kịp ghi vào state → dùng `import {}` khi reconciliation.', en: 'Hard-killed applies can leave cloud resources created yet untracked in state — reconcile with `import {}`.' },
        { vi: 'Lưu ý không dùng `terraform apply -lock=false` trừ trường hợp bất khả kháng có solo-maintenance window.', en: 'Never normalize `-lock=false` in CI scripts — it removes concurrent-write safety.' },
        { vi: 'Kiểm tra cả `egress` và `nacl` sau khi sửa SG để đảm bảo không khóa nhầm traffic hợp lệ của hệ thống.', en: 'Verify active app health checks immediately after reverting drifted Security Group rules.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w9-modular-vpc-app-lab',
      day: 6,
      title: 'Lab: Modular Multi-AZ VPC + App Infra Stack with Remote State',
      difficulty: 'Hard',
      pattern: 'Blast-Radius Splitting',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://developer.hashicorp.com/terraform/docs',
      referenceSource: 'Terraform Docs',
      objective: {
        vi: 'Xây dựng bộ khung IaC chuẩn production gồm 2 layer tách biệt (`02-network` Multi-AZ VPC + `04-app` Security Group/IAM/Launch config) với S3 backend config mẫu, `moved`/`prevent_destroy`, `trivy config` sạch và script `check-tfplan.sh`.',
        en: 'Build a production-grade 2-layer Terraform layout (`02-network` Multi-AZ VPC and `04-app` SG/app layer) with encrypted S3 backend config, `prevent_destroy`, clean `trivy config`, and plan gating.',
      },
      environment: 'Terraform >= 1.10 · trivy · jq (AWS creds optional)',
      prerequisites: [
        { vi: 'Hoàn thành các bài W9 Ngày 0–4 (`bootstrap`, `modules`, `check-tfplan.sh`).', en: 'Completed W9 Days 0–4 labs and scripts.' },
        { vi: 'Hiểu phân chia public vs private subnet và gateway S3 endpoint.', en: 'Understand public/private subnet isolation and S3 gateway endpoints.' },
      ],
      steps: [
        { vi: 'Tạo `infra/02-network/main.tf` khai báo VPC CIDR `10.20.0.0/16`, 2 public subnet & 2 private subnet trải 2 AZ (`for_each`), `prevent_destroy` trên VPC và S3 backend lock.', en: 'Define `infra/02-network/main.tf` with CIDR `10.20.0.0/16`, 2-AZ public/private subnets via `for_each`, and `prevent_destroy`.' },
        { vi: 'Tạo `infra/02-network/outputs.tf` xuất `vpc_id` và `private_subnet_ids`, sau đó thêm `trivy config` scan + `terraform validate`.', en: 'Export `vpc_id` and `private_subnet_ids` and pass `validate` plus `trivy config` checks.' },
        { vi: 'Gắn tag chuẩn (`ManagedBy`, `Env`, `Owner`, `CostCenter`) qua `provider "aws" default_tags` để sẵn sàng FinOps Tuần 11.', en: 'Enforce `default_tags` (`ManagedBy`, `Env`, `Owner`, `CostCenter`) ready for Week 11 FinOps.' },
      ],
      configSkeleton: {
        filename: 'infra/02-network/main.tf',
        language: 'hcl',
        code: `terraform {
  required_version = ">= 1.10.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.80" }
  }
  backend "s3" {
    bucket       = "acme-org-tfstate-prod"
    key          = "network/vpc/terraform.tfstate"
    region       = "ap-southeast-1"
    encrypt      = true
    use_lockfile = true
  }
}

locals {
  azs = {
    a = { pub = "10.20.0.0/24", priv = "10.20.10.0/24" }
    b = { pub = "10.20.1.0/24", priv = "10.20.11.0/24" }
  }
}

resource "aws_vpc" "main" {
  cidr_block           = "10.20.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true
  tags                 = { Name = "prod-vpc" }
  lifecycle { prevent_destroy = true }
}

resource "aws_subnet" "private" {
  for_each          = local.azs
  vpc_id            = aws_vpc.main.id
  cidr_block        = each.value.priv
  availability_zone = "ap-southeast-1\${each.key}"
  tags              = { Name = "prod-private-\${each.key}", Tier = "private" }
}

resource "aws_subnet" "public" {
  for_each                = local.azs
  vpc_id                  = aws_vpc.main.id
  cidr_block              = each.value.pub
  availability_zone       = "ap-southeast-1\${each.key}"
  map_public_ip_on_launch = false
  tags                    = { Name = "prod-public-\${each.key}", Tier = "public" }
}

output "vpc_id" { value = aws_vpc.main.id }
output "private_subnet_ids" { value = { for k, s in aws_subnet.private : k => s.id } }`,
      },
      verificationChecks: [
        {
          command: 'terraform -chdir=infra/02-network fmt -check && terraform -chdir=infra/02-network init -backend=false && terraform -chdir=infra/02-network validate',
          expected: { vi: 'Định dạng chuẩn và trả `Success! The configuration is valid.`', en: 'Passes format and offline validation cleanly.' },
        },
        {
          command: 'trivy config --severity HIGH,CRITICAL infra/02-network',
          expected: { vi: 'Không có subnet tự gán public IP (`map_public_ip_on_launch = false`) hay rule `0.0.0.0/0` nguy hiểm.', en: 'Zero public-auto-assign or open-ingress HIGH/CRITICAL issues.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao đặt `map_public_ip_on_launch = false` ngay cả trên public subnet?', en: 'Why set `map_public_ip_on_launch = false` even on public subnets?' },
          answer: { vi: 'Public subnet chỉ nên chứa Load Balancer/NAT Gateway; tắt tự gán IP giúp không vô tình phơi EC2 nội bộ thẳng ra Internet.', en: 'Only ALBs and NAT Gateways belong on public subnets; disabling auto public IPs prevents accidental exposure of compute nodes.' },
        },
        {
          question: { vi: 'Làm sao truyền `vpc_id` sang layer `04-app` mà không mở quyền đọc toàn bộ state của `02-network`?', en: 'How should `04-app` consume `vpc_id` safely without reading `02-network`’s raw state?' },
          answer: { vi: 'Dùng `data "aws_vpc" "selected" { tags = { Name = "prod-vpc" } }` hoặc xuất ID không nhạy cảm sang SSM Parameter Store.', en: 'Use tagged `data "aws_vpc"` / `aws_subnets` lookups or non-sensitive SSM Parameters rather than sharing full remote state.' },
        },
      ],
      tools: ['do-tool-terraform', 'do-tool-aws-core', 'do-tool-devsecops'],
      hint: {
        vi: 'Ghi nhớ thêm Gateway VPC Endpoint cho S3/DynamoDB ở Tuần 11 để giảm mạnh hóa đơn NAT Gateway.',
        en: 'Next layer (Week 11): attach free S3/DynamoDB Gateway VPC Endpoints to eliminate NAT egress charges.',
      },
      edgeCases: [
        { vi: 'CIDR `/24` chứa 251 IP dùng được trên AWS (mất 5 IP dự phòng); VPC cho EKS lớn nên chia `/20` hoặc `/19` từ đầu.', en: 'AWS reserves 5 IPs per subnet — size pod/EKS subnets generously up front because CIDRs cannot shrink easily.' },
        { vi: 'Tắt `enable_dns_hostnames` khiến PrivateLink/VPC Endpoints và EKS node joining bị lỗi ngầm.', en: 'Disabling `enable_dns_hostnames` breaks VPC Endpoints and cluster DNS resolution.' },
        { vi: 'Tạo chỉ 1 NAT Gateway ở AZ-a tiết kiệm tiền nhưng biến nó thành Single Point of Failure cho cả AZ-b (đánh đổi chi phí vs HA ở Tuần 11).', en: 'A single NAT Gateway saves hourly cost but creates a cross-AZ SPOF (trade-off unpacked in Week 11).' },
      ],
    },
  ],
});
