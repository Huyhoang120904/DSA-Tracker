import type { FoundationTopic } from '@/content/schema';

export const iacTerraformState: FoundationTopic = {
  id: 'devops-f-iac-state',
  order: 7,
  readMinutes: 25,
  shortTitle: {
    vi: 'IaC, State & Packer',
    en: 'IaC, State & Packer',
  },
  badge: {
    vi: 'Nền tảng 07 · IaC',
    en: 'Foundation 07 · IaC',
  },
  title: {
    vi: 'Infrastructure as Code: Terraform State, Khóa Đồng Thời, Drift, Ansible & Packer',
    en: 'Infrastructure as Code: Terraform State, Locking, Drift, Ansible & Packer',
  },
  summary: {
    vi: 'Nắm vững bản chất khai báo (declarative) của Terraform qua remote state S3 + DynamoDB lock, chiến lược tách blast radius, xử lý drift với `import`/`moved`, và biết rõ khi nào dùng Packer ảnh chuẩn bất biến thay vì Ansible playbook.',
    en: 'Master declarative infrastructure with Terraform remote state (S3 + DynamoDB locking), blast-radius decomposition, drift remediation via `import`/`moved` blocks, and when immutable Packer golden images beat mutable Ansible configuration.',
  },
  whyItMatters: {
    vi: 'Một file `terraform.tfstate` để trên laptop cá nhân hoặc gộp toàn bộ VPC + EKS + RDS vào chung một root module có thể xóa sạch database production chỉ vì một dòng diff nhỏ bị duyệt ẩu. Hiểu đúng ranh giới state và bất biến vs khả biến giúp hạ tầng tái lập chính xác mọi lúc.',
    en: 'Storing `terraform.tfstate` on a laptop or cramming VPC, EKS, and RDS into one giant root module turns a casual PR approval into a catastrophic production destroy event. Clean state boundaries and immutable image hygiene make infrastructure repeatable and calm.',
  },
  concepts: [
    {
      heading: {
        vi: 'Terraform State & Remote Backend: Nguồn sự thật gắn Tài nguyên thực',
        en: 'Terraform State & Remote Backends: Mapping Code to Real Resources',
      },
      explanation: {
        vi: 'Terraform không chỉ đọc file `.tf`; nó đối chiếu ba góc: **cấu hình HCL mong muốn**, **file state** (ánh xạ ID tài nguyên như `vpc-0abc...` + dependency metadata), và **cloud API thực tế**. Remote backend như S3 (bật encryption KMS + versioning) kết hợp DynamoDB lock đảm bảo chỉ một tiến trình `plan`/`apply` ghi state tại một thời điểm.',
        en: 'Terraform reconciles three views: **desired HCL config**, the **state file** (binding logical resource names to cloud IDs and metadata), and **live cloud APIs**. An encrypted, versioned S3 backend paired with DynamoDB locking prevents concurrent applies from corrupting state.',
      },
      bullets: [
        {
          vi: 'State chứa dữ liệu nhạy cảm dạng plaintext: Mật khẩu RDS sinh ngẫu nhiên hay TLS private key đều nằm thẳng trong JSON state dù đã gắn `sensitive = true` — luôn bật SSE-KMS và khóa quyền IAM truy cập bucket state.',
          en: 'State stores secrets in plaintext JSON even when outputs are marked `sensitive = true` — always enforce KMS encryption, bucket versioning, TLS-only policies, and strict IAM read access.',
        },
        {
          vi: 'Khóa đồng thời (State Locking) & khôi phục kẹt lock: Khi CI bị kill đột ngột giữa apply, DynamoDB giữ `LockID`. Chỉ chạy `terraform force-unlock <id>` sau khi xác nhận 100% không còn runner nào đang chạm cloud API.',
          en: 'Stuck lock recovery: if a CI job dies mid-apply, DynamoDB retains `LockID`. Never run `force-unlock` blindly — confirm zero active jobs are mutating the cloud first.',
        },
        {
          vi: 'State là đơn vị blast radius: Tách riêng state theo vòng đời và mức rủi ro (`00-network`, `10-data`, `20-cluster`, `30-app`) thay vì nhét chung toàn bộ công ty vào một root module.',
          en: 'Split state by lifecycle and blast radius (`00-network`, `10-data`, `20-cluster`, `30-app`) so an app change can never accidentally plan a VPC or database replacement.',
        },
      ],
    },
    {
      heading: {
        vi: 'Tách Module, Pin Phiên bản & Chống Drift bằng PR Plan',
        en: 'Module Design, Version Pinning & Drift Remediation',
      },
      explanation: {
        vi: 'Mọi thay đổi hạ tầng đều phải đi qua **PR chạy `terraform plan`** và comment diff lên pull request để reviewer kiểm tra các dòng `-/+ destroy and recreate`. Refactor tên tài nguyên hoặc chuyển vào module phải dùng khối `moved` để Terraform cập nhật state tại chỗ thay vì xóa tạo lại.',
        en: 'Route every infrastructure change through a **PR `terraform plan`** review, flagging `-/+ must be replaced` actions immediately. When refactoring resource addresses or module paths, declare `moved` blocks so Terraform relocates state metadata without destroying live assets.',
      },
      bullets: [
        {
          vi: 'Commit `.terraform.lock.hcl` & pin provider/module: Dùng ràng buộc phiên bản rõ ràng (`~> 5.40` hoặc tag git cố định) để tránh bản major provider mới tự đổi default thuộc tính gây destroy ngoài ý muốn.',
          en: 'Pin provider and module versions explicitly and commit `.terraform.lock.hcl` so unexpected upstream provider upgrades never silently alter resource defaults.',
        },
        {
          vi: 'Chữa click-ops drift có kỷ luật: Khi ai đó sửa tay Security Group trên console AWS, chạy scheduled `plan` phát hiện drift sớm; đưa cấu hình thật vào HCL bằng khối `import` rồi khóa quyền ghi console production.',
          en: 'Catch click-ops drift with scheduled read-only `plan` checks. Adopt legitimate hotfixes into HCL using declarative `import` blocks, then enforce read-only console access in production.',
        },
        {
          vi: 'Workspace vs thư mục tách riêng theo môi trường: Terraform CLI workspace chia sẻ chung một backend config — rất dễ chạy nhầm `prod` khi quên đổi context. Production nên dùng **thư mục/state backend riêng biệt** kèm IAM role tách rời.',
          en: 'Prefer **separate directories and backend configs per environment** (with isolated IAM roles) over CLI workspaces for production so engineers cannot apply staging tweaks to `prod` via a forgotten context switch.',
        },
      ],
    },
    {
      heading: {
        vi: 'Mutable (Ansible) vs Immutable (Packer): Chọn Mô hình Quản trị Fleet',
        en: 'Mutable Configuration (Ansible) vs Immutable Golden Images (Packer)',
      },
      explanation: {
        vi: 'Ansible quản lý cấu hình bằng cách SSH vào máy chủ đang sống và hội tụ (converge) trạng thái qua YAML playbook — nhanh gọn cho bare-metal hoặc máy chủ tồn tại lâu dài, nhưng dễ sinh **configuration drift** theo thời gian. Packer lại đóng gói sẵn OS patch, CIS hardening và agent vào một **golden AMI bất biến**, rồi ASG thay mới máy chủ cũ.',
        en: 'Ansible configures running hosts over SSH using idempotent YAML playbooks — ideal for long-lived VMs and bare metal, though susceptible to gradual drift. Packer bakes patches, CIS hardening, and agents into an **immutable golden AMI** so fleets update by replacing instances cleanly.',
      },
      bullets: [
        {
          vi: 'Idempotency trong Ansible: Ưu tiên module khai báo (`ansible.builtin.apt`, `template`, `systemd`) kèm `handlers` chỉ restart khi file thật sự đổi; tránh `shell:` / `command:` thiếu `creates:` hoặc `changed_when:`.',
          en: 'Write idempotent Ansible tasks with declarative modules and `handlers` triggered strictly on changes; guard unavoidable `shell`/`command` tasks with `creates:` or explicit `changed_when:`.',
        },
        {
          vi: 'Dry-run & bảo mật secret: Luôn chạy `ansible-playbook --check --diff` trước khi áp dụng rộng và mã hóa biến nhạy cảm bằng **Ansible Vault** (tuyệt đối không để mật khẩu rõ trong `group_vars`).',
          en: 'Preview changes safely with `--check --diff` and encrypt variable secrets via **Ansible Vault** or external secret lookups — never plaintext `group_vars`.',
        },
        {
          vi: 'Chiến lược hybrid thực tế: Dùng **Terraform** dựng VPC/IAM/ASG/RDS, dùng **Packer + Ansible provisioner** nướng golden AMI bất biến mỗi tuần (0 drift, rollback 1 phút), và chỉ dùng Ansible trực tiếp cho host stateful đặc thù.',
          en: 'Real-world hybrid pattern: **Terraform** provisions cloud resources, **Packer** (reusing Ansible hardening roles) bakes weekly golden AMIs, and direct SSH Ansible stays reserved for specialized stateful hosts.',
        },
      ],
    },
    {
      heading: {
        vi: 'Kiểm tra Chính sách IaC & Bảo vệ Tài nguyên Không được Xóa',
        en: 'IaC Guardrails: Lifecycle Rules, Policy-as-Code & Automated Checks',
      },
      explanation: {
        vi: 'Đừng đặt niềm tin hoàn toàn vào mắt người đọc diff 500 dòng. Kết hợp `terraform validate`, `tflint`, quét bảo mật tĩnh (`trivy config` / Checkov) và rule `lifecycle { prevent_destroy = true }` cho dữ liệu quan trọng như RDS, S3 log bucket và KMS key.',
        en: 'Never rely solely on tired human eyes scanning a 500-line plan diff. Enforce automated checks (`terraform validate`, `tflint`, `trivy config`) alongside `lifecycle { prevent_destroy = true }` on critical stateful assets like RDS instances, S3 buckets, and KMS keys.',
      },
      bullets: [
        {
          vi: '`prevent_destroy` & `deletion_protection`: Kết hợp cả khóa ở tầng HCL lẫn thuộc tính `deletion_protection = true` của cloud provider để chống xóa nhầm ngay cả khi ai đó chạy `terraform destroy` từ CLI.',
          en: 'Layer HCL `prevent_destroy = true` with cloud-native `deletion_protection = true` so neither accidental refactors nor stray CLI destroys can wipe stateful databases.',
        },
        {
          vi: '`create_before_destroy` cho tài nguyên không downtime: Rất hữu ích khi thay Security Group hoặc Launch Template đang gắn với ASG/ALB để tránh khoảng trống mất kết nối.',
          en: 'Enable `create_before_destroy = true` when replacing Launch Templates or certificates attached to live ALBs so traffic never experiences a replacement outage gap.',
        },
        {
          vi: 'Quét policy trước apply: Chặn sớm `0.0.0.0/0` mở cổng `22`/`5432`, S3 bucket public hoặc EBS chưa mã hóa ngay trong pull request thay vì đợi phát hiện lúc audit quý.',
          en: 'Fail PR checks automatically on `0.0.0.0/0` SSH/DB ingress, public S3 buckets, or unencrypted EBS volumes before they ever reach `terraform apply`.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Không bao giờ chạy `terraform apply` từ máy cá nhân lên production — chỉ runner CI được cấp quyền ghi state sau khi `plan` đã lưu artifact và được reviewer duyệt.',
      en: 'Ban local laptop `terraform apply` against production; execute saved plans strictly inside gated CI pipelines with peer approval.',
    },
    {
      vi: 'Mỗi root module chỉ nên chứa tài nguyên đổi cùng tần suất (**network ≠ database ≠ stateless app**) để giới hạn blast radius và giữ `plan` dưới 30 giây.',
      en: 'Keep root modules small and lifecycle-aligned (**network ≠ database ≠ app**) to cap blast radius and keep plans under 30 seconds.',
    },
    {
      vi: 'Dùng **Terraform** cho cloud infrastructure (API-driven), **Packer** cho golden VM images, và **Ansible** cho OS configuration/hardening bên trong — đừng ép một công cụ làm sai sở trường.',
      en: 'Match the tool to the layer: **Terraform** for cloud APIs, **Packer** for immutable OS images, and **Ansible** for convergent host configuration.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Công cụ / Mô hình', en: 'Tool / Model' },
      { vi: 'Tính chất & Trạng thái', en: 'Model & State' },
      { vi: 'Dùng tốt nhất cho', en: 'Best Fit' },
    ],
    rows: [
      {
        label: 'Terraform (IaC)',
        metric: 'Declarative · State JSON',
        note: {
          vi: 'Vòng đời VPC, IAM, RDS, EKS, DNS với diff plan rõ ràng trước khi đổi.',
          en: 'Cloud API resources (VPC, IAM, RDS, EKS, DNS) with deterministic pre-apply plans.',
        },
      },
      {
        label: 'Packer (Immutable)',
        metric: 'Build-time · Golden AMI',
        note: {
          vi: 'Đóng gói OS patch + agent sẵn; rollback nhanh bằng launch template cũ, 0 drift.',
          en: 'Pre-baked patched VM images; zero runtime drift and fast ASG rollback.',
        },
      },
      {
        label: 'Ansible (Mutable)',
        metric: 'Convergent · Agentless SSH',
        note: {
          vi: 'Cấu hình package/service/CIS trên host sống hoặc làm provisioner cho Packer.',
          en: 'OS config, hardening, and legacy/stateful fleet tasks — also great inside Packer builds.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Terraform Remote Backend chuẩn Production (S3 + KMS + DynamoDB Lock)',
        en: 'Production Terraform Backend (Encrypted S3 + DynamoDB Locking)',
      },
      complexity: 'Zero State Race',
      code: `terraform {
  required_version = ">= 1.7.0"
  backend "s3" {
    bucket         = "acme-prod-tfstate-ap-se1"
    key            = "envs/prod/20-data/terraform.tfstate"
    region         = "ap-southeast-1"
    encrypt        = true
    kms_key_id     = "alias/tfstate-prod"
    dynamodb_table = "acme-tf-locks"
  }
}

# Safe refactor without destroying live resources:
moved {
  from = aws_db_instance.main
  to   = module.orders_db.aws_db_instance.this
}`,
      explanation: {
        vi: 'Key tách rõ theo tầng (`envs/prod/20-data`), mã hóa KMS đầu-cuối, khóa đồng thời qua DynamoDB, và khối `moved` giúp chuyển resource vào module mà không gây gián đoạn DB.',
        en: 'Layered state keys (`envs/prod/20-data`), KMS encryption, DynamoDB locking, and declarative `moved` blocks let you refactor modules without replacing live databases.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Commit file `terraform.tfstate` hoặc `.tfvars` chứa secret vào Git — lộ toàn bộ khóa AWS/DB ngay lập tức trong lịch sử commit.',
      en: 'Committing `terraform.tfstate` or secret-bearing `.tfvars` files into Git permanently leaks credentials into repository history.',
    },
    {
      vi: 'Chạy `terraform force-unlock` theo thói quen mỗi khi thấy lỗi lock mà không kiểm tra xem đồng nghiệp hay CI job khác có đang chạy `apply` hay không, làm hỏng hoàn toàn state file.',
      en: 'Running `terraform force-unlock` blindly while another pipeline is mid-apply races state writes and leaves orphaned or corrupted infrastructure metadata.',
    },
    {
      vi: 'Đổi tên block resource trong HCL mà quên thêm `moved {}` — Terraform hiểu là **xóa tài nguyên cũ rồi tạo tài nguyên mới** (mất dữ liệu RDS hoặc đổi IP EIP!).',
      en: 'Renaming a resource address without a `moved` block instructs Terraform to destroy the original resource and recreate it from scratch.',
    },
    {
      vi: 'Viết Ansible task dùng module `shell:` không kiểm soát idempotency khiến mỗi lần chạy đều báo `changed` và khởi động lại nginx/app không cần thiết.',
      en: 'Unchecked Ansible `shell:` tasks report `changed` on every run, triggering unnecessary handler restarts across production fleets.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f7-q1',
      question: {
        vi: 'Vì sao bật `sensitive = true` cho một biến hoặc output trong Terraform vẫn không ngăn được giá trị bí mật nằm dạng rõ trong S3 state?',
        en: 'Why does marking a variable `sensitive = true` in Terraform fail to keep its secret value out of `terraform.tfstate`?',
      },
      answer: {
        vi: '`sensitive = true` chỉ che output trên màn hình terminal/log CI. Terraform vẫn cần lưu giá trị thực tế trong file JSON state để so sánh diff lần sau — do đó bắt buộc mã hóa state bằng KMS và giới hạn chặt quyền đọc S3.',
        en: '`sensitive = true` only redacts values in CLI stdout/plan logs. Terraform still writes the plaintext value into state JSON for future diffs, requiring KMS encryption and strict IAM access controls on the state bucket.',
      },
    },
    {
      id: 'do-f7-q2',
      question: {
        vi: 'Khi bạn cần di chuyển một `aws_s3_bucket` đang có dữ liệu thật vào bên trong module mới, nên làm gì để không làm gián đoạn hệ thống?',
        en: 'How should you refactor an existing production `aws_s3_bucket` into a new Terraform module without risking deletion?',
      },
      answer: {
        vi: 'Thêm khối `moved { from = ... to = module.xxx.aws_s3_bucket.this }`, chạy `terraform plan` xác nhận chỉ có thao tác **move** (`0 to add, 0 to destroy`), sau đó apply qua CI.',
        en: 'Declare a `moved` block mapping the old address to the module path, run `terraform plan` to confirm pure metadata relocation (`0 to add, 0 to destroy`), and apply via CI.',
      },
    },
    {
      id: 'do-f7-q3',
      question: {
        vi: 'Trong đội vận hành 50 EC2 autoscaling instances, tại sao kết hợp Packer golden AMI thường ít lỗi hơn chạy Ansible trực tiếp lúc máy mới boot?',
        en: 'For a 50-instance Auto Scaling Group, why does booting a Packer golden AMI usually beat running Ansible during instance startup?',
      },
      answer: {
        vi: 'Instance khởi động từ golden AMI chỉ mất vài giây, không phụ thuộc mirror `apt`/`yum` hay GitHub có đang sập khi autoscale sự cố hay không, và đảm bảo 100% node giống hệt nhau (immutable).',
        en: 'Pre-baked AMIs boot in seconds, eliminate runtime failures from flaky external package mirrors during outage scale-ups, and guarantee byte-identical immutable hosts across the entire fleet.',
      },
    },
    {
      id: 'do-f7-q4',
      question: {
        vi: 'Làm sao phát hiện sớm một kỹ sư đã sửa tay rule Security Group trên AWS console mà chưa cập nhật Terraform?',
        en: 'How do you catch manual AWS console edits (click-ops drift) to a production Security Group before the next feature deploy?',
      },
      answer: {
        vi: 'Chạy job CI định kỳ (hàng giờ hoặc hàng ngày) thực hiện `terraform plan -detailed-exitcode` (read-only) — exit code `2` nghĩa là phát hiện drift và bắn cảnh báo ngay để hòa giải qua PR.',
        en: 'Schedule a read-only CI drift job running `terraform plan -detailed-exitcode`; exit code `2` flags live divergence immediately so teams reconcile it via PR before the next release.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Terraform Documentation — State & Remote Locking',
      authorOrSource: 'HashiCorp Developer',
      kind: 'docs',
      url: 'https://developer.hashicorp.com/terraform/language/state',
      sectionHint: {
        vi: 'Đọc mục Sensitive Data in State, Locking và Remote State',
        en: 'Focus on Sensitive Data in State, Locking semantics, and Remote Backends',
      },
      whyRead: {
        vi: 'Giải thích chính xác vai trò sống còn của file state, dữ liệu nhạy cảm bên trong và cơ chế khóa đồng thời.',
        en: 'Primary specification explaining how Terraform tracks resource bindings, protects state secrets, and coordinates team applies.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'Terraform Docs — Refactoring with moved & import Blocks',
      authorOrSource: 'HashiCorp Developer',
      kind: 'docs',
      url: 'https://developer.hashicorp.com/terraform/docs',
      sectionHint: {
        vi: 'Tra cứu mục `moved` blocks, `import` blocks và module version constraints',
        en: 'Review `moved` blocks, declarative `import` blocks, and module version pinning',
      },
      whyRead: {
        vi: 'Nắm trọn bộ công cụ refactor hạ tầng không downtime thay cho lệnh `terraform state mv` dễ gõ nhầm.',
        en: 'Essential workflows for zero-downtime state refactoring without risky manual CLI state surgery.',
      },
      estimatedTime: '20 min',
      level: 'reference',
    },
    {
      title: 'HashiCorp Packer Documentation',
      authorOrSource: 'HashiCorp Developer',
      kind: 'docs',
      url: 'https://developer.hashicorp.com/packer/docs',
      sectionHint: {
        vi: 'Đọc phần Golden Image Pipeline & AWS EBS Builder (`amazon-ebs`)',
        en: 'Explore HCL2 image templates and the `amazon-ebs` builder workflow',
      },
      whyRead: {
        vi: 'Hiểu quy trình tự động nướng và gắn phiên bản golden AMI bất biến để loại bỏ drift trên fleet cloud.',
        en: 'Blueprint for building reproducible, pre-patched golden VM images integrated directly into CI/CD.',
      },
      estimatedTime: '18 min',
      level: 'core',
    },
    {
      title: 'Ansible Documentation — Playbooks, Roles & Vault',
      authorOrSource: 'Red Hat / Ansible',
      kind: 'docs',
      url: 'https://docs.ansible.com/',
      sectionHint: {
        vi: 'Đọc mục Handlers, Check Mode (`--check --diff`) và Best Practices cho Roles',
        en: 'Read Handlers, Check Mode (`--check --diff`), and role layout best practices',
      },
      whyRead: {
        vi: 'Nền tảng chuẩn để viết automation idempotent rõ ràng cho OS hardening và cấu hình service.',
        en: 'Canonical reference for maintainable idempotent roles, Jinja2 templating, and encrypted secrets via Vault.',
      },
      estimatedTime: '20 min',
      level: 'reference',
    },
  ],
  resourceIds: ['do-terraform-docs', 'do-terraform-state', 'do-ansible-docs', 'do-packer-docs'],
};
