import { defineWeek, type LabLesson } from '@/content/schema';

export const week10 = defineWeek<LabLesson>({
  week: 10,
  phase: 3,
  title: {
    vi: 'Ansible & Image Bất biến với Packer (Golden AMI)',
    en: 'Ansible & Immutable Images with Packer (Golden AMIs)',
  },
  subtitle: {
    vi: 'Viết Ansible playbook/role idempotent có check-mode và Vault, nướng golden AMI bất biến bằng Packer kèm CIS baseline để vá OS không gián đoạn.',
    en: 'Write idempotent Ansible playbooks and roles with check mode and Vault, bake immutable CIS-hardened golden AMIs with Packer, and patch fleets with zero downtime.',
  },
  shortLabel: {
    vi: 'Ansible & Packer',
    en: 'Ansible & Packer',
  },
  topicKey: 'IaC & Cloud',
  lessonTopic: 'Ansible & Packer',
  focusPatterns: ['Idempotent Convergence', 'Immutable Golden Image', 'Secret-Safe Configuration', 'Zero-Downtime Patching'],
  prerequisites: [1, 4, 5],
  mindmap: { cx: 540, y: 644 },
  resourceIds: [
    'do-ansible-docs',
    'do-packer-docs',
    'do-systemd-docs',
    'do-linux-man',
    'do-vault-docs',
    'do-aws-well-architected',
  ],
  capsule: {
    title: {
      vi: 'Runbook: Quy trình vá lỗi bảo mật OS không gián đoạn (Zero-Downtime Patching Cadence)',
      en: 'Runbook: Zero-Downtime OS Patching Cadence via Golden AMIs',
    },
    category: 'Runbook',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Tránh chạy `apt upgrade` đồng loạt lên máy chủ đang phục vụ khách (mutable patching gây configuration drift và restart không đồng bộ).',
        en: 'Avoid running live `apt upgrade` across active servers (mutable patching introduces drift and unpredictable mid-request restarts).',
      },
      {
        vi: 'Quy trình bất biến hàng tuần: CI chạy Packer lấy base Ubuntu LTS mới → áp Ansible hardening role + OTel agent → quét Trivy/CIS → xuất AMI tag ngày/SHA.',
        en: 'Weekly immutable pipeline: Packer builds fresh Ubuntu LTS base → applies Ansible hardening + OTel agent → scans CIS/Trivy → stamps versioned AMI.',
      },
      {
        vi: 'Rollout theo đợt an toàn qua Terraform/ASG Instance Refresh: `10% → 50% → 100%` kèm health check warmup và giữ AMI cũ tối thiểu 14 ngày để rollback.',
        en: 'Roll fleets via ASG Instance Refresh (`10% → 50% → 100%`) gated by warmup health checks, retaining prior AMIs for 14 days for instant rollback.',
      },
      {
        vi: 'Với CVE critical zero-day (CVSS >= 9.0): kích hoạt out-of-band build và hoàn tất toàn bộ fleet trong SLA `< 24–48 giờ` thay vì đợi chu kỳ tháng.',
        en: 'For critical zero-days (CVSS >= 9.0), trigger out-of-band AMI builds and finish fleet rotation inside a `< 24–48h` SLA.',
      },
    ],
    interviewPrompt: {
      vi: 'Khi có lỗ hổng OpenSSH/Linux kernel nghiêm trọng trên 80 máy chủ EC2, tại sao bạn chọn nướng lại Packer golden AMI + ASG rolling replace thay vì chạy Ansible `apt upgrade` trực tiếp?',
      en: 'A critical kernel CVE drops affecting 80 EC2 nodes. Why rebuild a Packer golden AMI and roll the ASG rather than running live Ansible `apt upgrade`?',
    },
    resourceIds: ['do-packer-docs', 'do-ansible-docs', 'do-aws-well-architected'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 'do-ansible-packer',
    mentalModel: {
      vi: 'Hiểu đúng vị trí của **3 công cụ** giúp không dùng sai: **Terraform** dựng hạ tầng (VPC, ASG, LB, RDS), **Packer** nướng sẵn phần mềm/bản vá OS vào **golden image bất biến** lúc build, và **Ansible** cấu hình hội tụ **idempotent** (tuyệt vời nhất khi chạy *bên trong* Packer để tạo image, hoặc quản lý máy stateful/bare-metal không thể thay nóng mỗi tuần).',
      en: 'Place all **three tools** cleanly: **Terraform** provisions cloud infrastructure (VPC, ASG, LB, RDS), **Packer** bakes OS patches and agents into **immutable golden images** at build time, and **Ansible** drives **idempotent** host configuration (best run *inside* Packer builds, or managing stateful/bare-metal hosts).',
    },
    analogy: {
      vi: 'Mutable server (chạy Ansible thẳng lên máy sống) giống sửa ống nước ngay khi khách đang ở trong phòng — lâu dần mỗi phòng một kiểu ("snowflake"). Immutable golden AMI giống đóng sẵn module phòng chuẩn ở nhà máy (Packer + Ansible), mang tới công trường đổi nguyên phòng cũ lấy phòng mới tinh!',
      en: 'Mutable patching is like renovating hotel plumbing while guests stay inside — every room drifts into a unique snowflake. Immutable Packer golden AMIs factory-seal identical rooms and swap whole units cleanly on rollout.',
    },
    diagramCaption: {
      vi: 'Hai đường chiến lược: Trên — Packer pipeline (base AMI → Ansible hardening provisioner → test/scan → Golden AMI → ASG refresh). Dưới — Ansible playbook idempotent (inventory → tasks/templates → handlers → changed=0 lần 2).',
      en: 'Two complementary tracks: Top — Packer pipeline (base AMI → Ansible provisioner → scan → Golden AMI → ASG rollout). Bottom — Idempotent Ansible convergence (inventory → tasks/templates → handlers → `changed=0` second run).',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Cụm EC2/ASG auto-scale cần khởi động nhanh trong < 60 giây và giống hệt nhau 100%',
          en: 'Auto-scaling fleets needing < 60s boot time and identical host state',
        },
        pattern: 'Packer Golden AMI + ASG Refresh',
        complexity: 'Bake once · replace fleet',
        why: {
          vi: 'Tránh chờ `apt install` 5 phút mỗi lần scale peak và xóa bỏ configuration drift.',
          en: 'Eliminates slow boot-time installs during spikes and prevents snowflake drift.',
        },
      },
      {
        signal: {
          vi: 'Cấu hình SSH, sysctl, Nginx, systemd hoặc bare-metal chạy lặp đi lặp lại',
          en: 'Hardening SSH, sysctl, systemd units, or stateful/bare-metal hosts',
        },
        pattern: 'Idempotent Ansible Roles',
        complexity: 'Run #2 ⇒ changed=0',
        why: {
          vi: 'Dễ đọc, agentless (chạy qua SSH) và chỉ reload dịch vụ qua `handler` khi file thật sự đổi.',
          en: 'Agentless YAML convergence that triggers service reloads only on real diffs.',
        },
      },
      {
        signal: {
          vi: 'Cần xem trước tác động trước khi áp dụng cấu hình lên 50 host production',
          en: 'Inspecting upcoming host changes before touching production nodes',
        },
        pattern: '`--check --diff` Dry-Run',
        complexity: 'Read-only preview',
        why: {
          vi: 'Bắt sớm template Jinja2 sai cú pháp hoặc sửa nhầm quyền file `sshd_config`.',
          en: 'Catches template errors and unintended diffs before mutating any live server.',
        },
      },
      {
        signal: {
          vi: 'Phải lưu chứng chỉ hoặc biến nhạy cảm phục vụ role Ansible trong repo Git',
          en: 'Handling environment credentials referenced by Ansible group vars',
        },
        pattern: 'Ansible Vault (AES256)',
        complexity: 'Encrypted at rest in Git',
        why: {
          vi: 'Chặn rò rỉ plaintext secret trong commit history, chỉ giải mã trong RAM lúc chạy.',
          en: 'Prevents plaintext credential leaks while decrypting strictly in memory at runtime.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Packer HCL2 Pipeline Gọi Ansible Hardening Role (Immutable AMI)',
        en: 'Packer HCL2 Golden AMI Template with Ansible Provisioner',
      },
      code: `packer {
  required_plugins {
    amazon = {
      source  = "github.com/hashicorp/amazon"
      version = "~> 1.3"
    }
    ansible = {
      source  = "github.com/hashicorp/ansible"
      version = "~> 1.1"
    }
  }
}

variable "aws_region" { type = string }

source "amazon-ebs" "ubuntu_golden" {
  region        = var.aws_region
  instance_type = "t3.small"
  ssh_username  = "ubuntu"
  ami_name      = "acme-ubuntu24-hardened-{{timestamp}}"
  source_ami_filter {
    filters = {
      name                = "ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"
      virtualization-type = "hvm"
    }
    owners      = ["099720109477"]
    most_recent = true
  }
}

build {
  sources = ["source.amazon-ebs.ubuntu_golden"]
  provisioner "ansible" {
    playbook_file = "./ansible/hardening.yml"
  }
}`,
    },
    dryRun: {
      input: 'Scenario: "Run Ansible role twice against a fresh Packer build instance, then boot an ASG node"',
      steps: [
        {
          vi: 'Packer khởi tạo EC2 tạm từ Ubuntu 24.04 LTS mới nhất của Canonical (`owners: 099720109477`).',
          en: 'Packer launches a temporary builder EC2 instance from Canonical’s latest Ubuntu 24.04 LTS image.',
        },
        {
          vi: 'Ansible chạy `hardening.yml`: tắt root SSH login, khóa password auth, cài fail2ban/auditd/OTel agent, kiểm tra `sshd -t` qua `validate:` rồi notify handler reload.',
          en: 'Ansible executes `hardening.yml`: disables root/password SSH, installs monitoring/audit agents, validates `sshd -t`, and reloads only on change.',
        },
        {
          vi: 'Chạy lại lần 2 trong CI test: `ok=8 changed=0 failed=0` — chứng minh 100% **idempotent**.',
          en: 'A second verification pass reports `ok=8 changed=0 failed=0`, proving full idempotency.',
        },
        {
          vi: 'Packer đóng băng EBS snapshot thành `ami-0abc...`, xóa builder tạm; ASG nâng cấp instance mới lên với thời gian boot `< 30s`.',
          en: 'Packer snapshots the AMI, destroys the temporary builder, and ASG Instance Refresh rolls new `< 30s` booting nodes.',
        },
      ],
      output: 'changed=0 verified · Immutable golden AMI ready · Zero drift across fleet',
    },
    pitfalls: [
      {
        vi: 'Dùng module `ansible.builtin.shell` hoặc `command` bừa bãi (vd `echo "line" >> /etc/sysctl.conf`) → chạy 5 lần nhân bản 5 dòng, phá hỏng idempotency!',
        en: 'Abusing `shell`/`command` (e.g. `echo >> file`) appends duplicate lines on every run and destroys idempotency.',
      },
      {
        vi: 'Sửa `sshd_config` mà **không có `validate: "/usr/sbin/sshd -t -f %s"`** → một lỗi typo tự khóa sạch quyền SSH của chính bạn trên 50 máy chủ.',
        en: 'Templating `sshd_config` without `validate: "/usr/sbin/sshd -t -f %s"` lets one typo lock you out of every server simultaneously.',
      },
      {
        vi: 'Nướng bí mật (API key, DB password, SSH private key) vào golden AMI bằng Packer — bất kỳ ai có quyền Launch/AMI snapshot đều trích xuất được.',
        en: 'Baking secrets or TLS private keys inside a Packer AMI exposes them permanently inside snapshots — inject secrets at boot time via Vault/SSM.',
      },
      {
        vi: 'Bỏ quên `owners = ["099720109477"]` trong `source_ami_filter` của Packer → nguy cơ kéo nhầm AMI giả mạo trùng tên trên AWS Marketplace/public.',
        en: 'Omitting explicit `owners` in Packer’s `source_ami_filter` risks building from an untrusted third-party public AMI.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w10-ansible-basics',
        title: {
          vi: 'Ansible Inventory, Facts & Cấu trúc Playbook Chuẩn',
          en: 'Ansible Inventory, Facts & Declarative Playbook Design',
        },
        explanation: {
          vi: 'Ansible hoạt động **agentless** qua SSH/Python. `inventory` nhóm host theo vai trò và môi trường (`web`, `db`, `staging`, `prod`), `group_vars/` giữ biến theo nhóm, còn **facts** (`ansible_distribution`, `ansible_memtotal_mb`) cho phép template tự thích nghi với phần cứng từng host.',
          en: 'Ansible operates **agentlessly** over SSH and Python. Inventories group hosts logically (`web`, `db`, `staging`, `prod`), `group_vars/` supplies scoped defaults, and gathered **facts** adapt templates cleanly to host architecture and memory.',
        },
        bullets: [
          {
            vi: 'Ưu tiên **native modules** (`apt`, `package`, `lineinfile`, `template`, `systemd`, `user`) có sẵn trạng thái hội tụ thay vì `shell`.',
            en: 'Always prefer declarative modules (`package`, `template`, `systemd`, `user`) over raw `shell` commands.',
          },
          {
            vi: 'Luôn gắn **FQCN** (`ansible.builtin.template`, `ansible.builtin.service`) để tránh xung đột namespace giữa các collection.',
            en: 'Use Fully Qualified Collection Names (FQCN) like `ansible.builtin.template` to avoid ambiguity.',
          },
          {
            vi: 'Với production, luôn giới hạn bán kính rollout bằng `serial: "25%"` và `any_errors_fatal: true`.',
            en: 'Bound live blast radius with `serial: "25%"` and `any_errors_fatal: true`.',
          },
        ],
        keyInsight: {
          vi: 'Tiêu chuẩn vàng của một Ansible role: chạy liên tiếp hai lần thì lần thứ hai phải luôn báo `changed=0`.',
          en: 'Golden rule of every Ansible role: running it a second time back-to-back must report `changed=0`.',
        },
      },
      {
        id: 'do-w10-roles-handlers',
        title: {
          vi: 'Roles, Handlers, Jinja2 Templates & `validate:` Safety',
          en: 'Roles, Handlers, Jinja2 Templates & Validation Guards',
        },
        explanation: {
          vi: 'Role chia nhỏ playbook thành cấu trúc tái sử dụng (`tasks/`, `handlers/`, `templates/`, `defaults/`, `vars/`). `handlers` chỉ chạy **đúng một lần ở cuối play** nếu task có `notify` báo `changed=true` — cực kỳ sạch khi cập nhật nhiều file config Nginx hay SSH.',
          en: 'Roles organize logic cleanly into `tasks/`, `handlers/`, `templates/`, `defaults/`, and `vars/`. `handlers` fire **once at play end** only when notified tasks changed, avoiding redundant reloads.',
        },
        bullets: [
          {
            vi: 'Mọi template config nhạy cảm (`nginx.conf`, `sshd_config`, `sudoers`) đều bắt buộc có `validate:` kiểm tra cú pháp trước khi ghi đè file đích.',
            en: 'Attach `validate:` to every critical daemon template (`nginx -t`, `sshd -t`, `visudo -cf`).',
          },
          {
            vi: 'Gắn comment `# Managed by Ansible - do not edit manually` lên đầu file Jinja2 để tránh kỹ sư sửa tay gây drift.',
            en: 'Header-stamp rendered configs with `# Managed by Ansible` so operators avoid manual drift.',
          },
          {
            vi: 'Luôn chạy `ansible-lint` trong CI trước khi merge bất kỳ role nào.',
            en: 'Run `ansible-lint` in PR CI to catch deprecated syntax, bare `shell`, and missing file modes.',
          },
        ],
        keyInsight: {
          vi: 'Luôn đặt tường minh `owner`, `group` và `mode: "0600"` (có dấu ngoặc kép!) trên file key/config để YAML không ép số bát phân lỗi.',
          en: 'Always declare explicit `owner`, `group`, and quoted `mode: "0600"` so YAML never misparses octal permissions.',
        },
      },
      {
        id: 'do-w10-vault-check',
        title: {
          vi: 'Ansible Vault, `--check --diff` & Quản trị Secret An toàn',
          en: 'Ansible Vault, `--check --diff` & Secret Hygiene',
        },
        explanation: {
          vi: '`ansible-vault` mã hóa AES256 từng file biến (`vault.yml`) hoặc chuỗi inline ngay trong Git. Khi đi kèm cờ `--check --diff`, kỹ sư kiểm chứng chính xác từng dòng cấu hình sắp thay đổi mà chưa chạm một byte nào trên server.',
          en: '`ansible-vault` encrypts var files (`vault.yml`) or individual strings with AES256 inside Git. Running `--check --diff` previews exact line-level mutations without altering target hosts.',
        },
        bullets: [
          {
            vi: 'Gắn `no_log: true` cho mọi task thao tác mật khẩu/token để Ansible không in plaintext ra log CI.',
            en: 'Set `no_log: true` on tasks handling tokens or passwords so CI transcripts never leak secrets.',
          },
          {
            vi: 'Đặt biến thường trong `group_vars/prod/vars.yml` tham chiếu `{{ vault_db_pass }}` nằm riêng trong `vault.yml` — dễ review diff code hơn.',
            en: 'Keep non-secret vars readable in `vars.yml` referencing `{{ vault_* }}` keys from encrypted `vault.yml`.',
          },
          {
            vi: 'Lưu mật khẩu Vault trong AWS Secrets Manager / CI secret thay vì file plaintext cạnh repo.',
            en: 'Supply vault passwords strictly from CI secret stores or cloud KMS — never checked into Git.',
          },
        ],
        keyInsight: {
          vi: 'Chạy `--check --diff` trên production không có nghĩa là tuyệt đối không tác dụng phụ — module `command`/`shell` vẫn bị bỏ qua trừ khi khai báo `changed_when`.',
          en: '`--check` skips raw `shell`/`command` tasks by default; use native modules or explicit `check_mode: false` only for read-only probes.',
        },
      },
      {
        id: 'do-w10-mutable-vs-immutable',
        title: {
          vi: 'Mutable vs Immutable Infrastructure & Chiến lược Vá Fleet',
          en: 'Mutable vs Immutable Fleets & CIS Patching Cadence',
        },
        explanation: {
          vi: 'Hạ tầng **mutable** vá trực tiếp lên máy đang chạy (nhanh với 1 DB duy nhất nhưng dễ trôi cấu hình). Hạ tầng **immutable** dựng image mới qua Packer, chạy kiểm thử bảo mật rồi thay thế máy cũ theo đợt (lý tưởng cho stateless compute/EKS worker). Thực tế production thường kết hợp cả hai.',
          en: '**Mutable** hosts patch in place (practical for unique stateful nodes yet prone to drift). **Immutable** fleets bake fresh Packer images, scan them, and swap instances in waves (ideal for ASGs and EKS nodes). Production typically blends both intentionally.',
        },
        bullets: [
          {
            vi: 'Stateless compute (web/API, worker, EKS node group) luôn ưu tiên **immutable** để đảm bảo 100% node đồng nhất và rollback tức thì bằng AMI cũ.',
            en: 'Default stateless fleets (web/API, workers, EKS nodes) to **immutable** builds for identical hosts and instant AMI rollbacks.',
          },
          {
            vi: 'Giữ **mutable** chỉ cho ngoại lệ thực tế như database bare-metal/appliance không thể thay thế nóng, nhưng vẫn quản lý chặt qua Ansible role + check-mode.',
            en: 'Reserve **mutable** patching strictly for stateful appliances or bare-metal nodes that cannot be replaced easily, still converged via Ansible roles.',
          },
          {
            vi: 'Đặt lịch tự động **rebuild AMI hàng tuần** + cảnh báo nếu bất kỳ EC2 instance nào chạy image quá tuổi (> 30–60 ngày) để tránh nợ CVE.',
            en: 'Automate **weekly AMI rebuilds** and alert on running instances booted from images older than 30–60 days to stop CVE drift.',
          },
        ],
        complexityTable: [
          { operation: 'Mutable (Live Ansible)', average: 'Fast ad-hoc patch', worst: 'Snowflake drift & partial fail', note: { vi: 'Dùng cho DB stateful / bare-metal legacy', en: 'Best for stateful DBs or legacy bare-metal' } },
          { operation: 'Immutable (Packer AMI)', average: 'Consistent & fast boot', worst: 'Rebuild delay (5–15 min)', note: { vi: 'Chuẩn vàng cho ASG, EKS nodes, web fleets', en: 'Gold standard for ASGs, EKS nodes, and web pools' } },
        ],
        keyInsight: {
          vi: 'Gắn tag ngày build, Git SHA và kết quả scan CVE lên mỗi AMI; tự động xóa AMI quá cũ (`> 90 ngày`) trừ AMI đang chạy để kiểm soát phí EBS snapshot.',
          en: 'Tag every AMI with Git SHA and scan date, and deregister stale AMIs/snapshots (`> 90d`) safely to control EBS spend.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w10-q1',
        quote: {
          vi: 'Các module Ansible được thiết kế để idempotent: mô tả trạng thái mong muốn thay vì viết chuỗi lệnh thay đổi mù quáng.',
          en: 'Most Ansible modules are idempotent, declaring the desired end state rather than blindly running imperative commands.',
        },
        takeaway: {
          vi: 'Ưu tiên module gốc + `validate:` + `handler` để mỗi lần chạy playbook lặp lại đều an toàn và có thể dự đoán.',
          en: 'Lean on native modules, `validate:` checks, and handlers so repeated convergence stays boring and safe.',
        },
        sourceName: 'Ansible Docs',
        articleTitle: 'Playbooks & Best Practices',
        url: 'https://docs.ansible.com/',
        resourceId: 'do-ansible-docs',
      },
      {
        id: 'do-w10-q2',
        quote: {
          vi: 'Tạo machine image đồng nhất bằng Packer giúp mọi instance khi scale lên đã sẵn sàng bảo mật và khởi động nhanh hơn nhiều so với cài đặt lúc boot.',
          en: 'Pre-baking golden machine images with Packer delivers consistent security baselines and far faster scale-out boot times than runtime provisioning.',
        },
        takeaway: {
          vi: 'Đưa cấu hình nặng vào build time (Packer), chỉ giữ config môi trường/secret nhẹ ở runtime (SSM/Vault).',
          en: 'Shift heavy OS setup left into Packer build time, leaving only dynamic secrets and env config for boot.',
        },
        sourceName: 'HashiCorp Packer Docs',
        articleTitle: 'Packer Overview & HCL2 Templates',
        url: 'https://developer.hashicorp.com/packer/docs',
        resourceId: 'do-packer-docs',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w10-mq1',
        question: {
          vi: 'Tại sao tuyệt đối không lưu API key hoặc private key TLS bên trong golden AMI khi nướng bằng Packer?',
          en: 'Why must API keys and TLS private keys never be baked inside a Packer golden AMI?',
        },
        answer: {
          vi: 'Image được snapshot lâu dài và chia sẻ cho nhiều tài khoản/ASG; lộ 1 AMI hay quay vòng khóa đều buộc phải nướng lại toàn bộ image. Hãy lấy secret lúc boot từ Vault/Secrets Manager/SSM.',
          en: 'AMIs persist as static snapshots and rotating baked keys forces full rebuilds. Fetch dynamic secrets at boot via Vault/SSM/Secrets Manager.',
        },
      },
      {
        id: 'do-w10-mq2',
        question: {
          vi: 'Bạn viết task `ansible.builtin.shell: "echo net.ipv4.ip_forward=1 >> /etc/sysctl.conf"`. Sửa thế nào cho đúng idempotent?',
          en: 'How do you fix `shell: "echo net.ipv4.ip_forward=1 >> /etc/sysctl.conf"` so it becomes cleanly idempotent?',
        },
        answer: {
          vi: 'Thay bằng module gốc `ansible.posix.sysctl: { name: net.ipv4.ip_forward, value: "1", state: present, reload: true }`. Chạy 100 lần vẫn chỉ báo `changed=0` từ lần thứ hai!',
          en: 'Switch to `ansible.posix.sysctl` with `state: present, reload: true` — repeated runs settle cleanly at `changed=0`.',
        },
      },
      {
        id: 'do-w10-mq3',
        question: {
          vi: 'Cờ `--check --diff` giúp gì và hạn chế lớn nhất của nó là gì?',
          en: 'What value does `--check --diff` provide and what is its main blind spot?',
        },
        answer: {
          vi: 'Cho phép xem trước dòng thay đổi của template/package mà không chạm file thật. Hạn chế: không chạy task `shell`/`command` và không kiểm tra được lỗi runtime sau khi restart service thực sự.',
          en: 'It previews file/package diffs safely without mutating hosts, but skips `shell`/`command` tasks and cannot predict runtime restart failures.',
        },
      },
    ],
    resourceIds: ['do-ansible-docs', 'do-packer-docs', 'do-systemd-docs', 'do-vault-docs'],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w10-inventory-playbooks',
      day: 0,
      title: 'Drill: Ansible Inventory, Facts & Declarative Playbook',
      difficulty: 'Easy',
      pattern: 'Idempotent Convergence',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html',
      referenceSource: 'Ansible Docs',
      objective: {
        vi: 'Tạo inventory YAML chuẩn phân tách `staging`/`prod`, chạy playbook gather facts trên `localhost` (`connection: local`) và đảm bảo cú pháp pass `ansible-lint`.',
        en: 'Author a structured YAML inventory grouping `staging`/`prod`, execute a local Ansible playbook using host facts, and validate cleanly with `ansible-lint`.',
      },
      environment: 'Ansible core >= 2.17 · ansible-lint · Ubuntu/WSL2',
      prerequisites: [
        { vi: 'Đã cài `ansible` và `ansible-lint` cục bộ.', en: '`ansible` and `ansible-lint` installed locally.' },
        { vi: 'Hiểu cú pháp YAML cơ bản và file permissions Linux (Tuần 1).', en: 'Basic YAML syntax and Linux file modes (Week 1).' },
      ],
      steps: [
        { vi: 'Tạo `ansible/inventory.yml` gồm group `local_lab` (`ansible_connection: local`) và nhóm mô phỏng `web` (`prod`, `staging`).', en: 'Create `ansible/inventory.yml` separating `local_lab` and sample `web` groups.' },
        { vi: 'Viết `ansible/facts-playbook.yml` dùng `ansible.builtin.file` và `ansible.builtin.copy` ghi thông tin OS/RAM fact ra `/tmp/host-summary.txt` với `mode: "0644"`.', en: 'Write `facts-playbook.yml` creating `/tmp/host-summary.txt` (`mode: "0644"`) from gathered OS/memory facts.' },
        { vi: 'Chạy playbook 2 lần liên tiếp: lần 1 `changed=1`, lần 2 **bắt buộc** `changed=0`.', en: 'Run the playbook twice: confirm run #1 reports `changed=1` and run #2 reports `changed=0`.' },
      ],
      configSkeleton: {
        filename: 'ansible/facts-playbook.yml',
        language: 'yaml',
        code: `---
- name: Gather host facts and render summary
  hosts: localhost
  connection: local
  gather_facts: true
  tasks:
    - name: Write idempotent host summary file
      ansible.builtin.copy:
        dest: /tmp/host-summary.txt
        mode: "0644"
        content: |
          # Managed by Ansible - do not edit manually
          host={{ inventory_hostname }}
          os={{ ansible_distribution }} {{ ansible_distribution_version }}
          mem_mb={{ ansible_memtotal_mb }}`,
      },
      verificationChecks: [
        {
          command: 'ansible-playbook ansible/facts-playbook.yml && ansible-playbook ansible/facts-playbook.yml',
          expected: { vi: 'Ở lần chạy thứ hai, `PLAY RECAP` ghi `changed=0 unreachable=0 failed=0`.', en: 'Second run `PLAY RECAP` reports `changed=0 unreachable=0 failed=0`.' },
        },
        {
          command: 'ansible-playbook ansible/facts-playbook.yml --syntax-check',
          expected: { vi: 'Exit `0` không lỗi cú pháp YAML hoặc FQCN.', en: 'Exits `0` with clean syntax.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao đặt `mode: 0644` (không ngoặc kép) gây lỗi hoặc quyền sai trên Ansible?', en: 'Why must `mode: "0644"` always be quoted in YAML?' },
          answer: { vi: 'YAML parser đọc số không dấu ngoặc kép theo hệ 8 hoặc hệ 10 khác nhau, biến `0644` thành decimal `420` (hoặc lỗi syntax). Luôn quote thành chuỗi `"0644"`.', en: 'Unquoted octal numbers get coerced into decimal integers or fail parsing; quote modes explicitly as `"0644"`.' },
        },
        {
          question: { vi: 'Làm sao chạy thử trên 100 host nhanh hơn mà không nghẽn cổ chai mặc định?', en: 'How does Ansible scale execution speed across large inventories?' },
          answer: { vi: 'Mặc định `forks = 5`; tăng `forks` trong `ansible.cfg` kèm `pipelining = True` (hoặc chuyển sang immutable Packer AMI khi fleet > 50 máy).', en: 'Raise `forks` and enable SSH `pipelining` in `ansible.cfg`, or adopt immutable AMIs for large fleets.' },
        },
      ],
      tools: ['do-tool-ansible-packer', 'do-tool-linux-cli'],
      hint: {
        vi: 'Luôn kiểm tra `PLAY RECAP` dòng `changed=` ở lần chạy thứ hai — đó là bài test đơn giản nhất cho idempotency.',
        en: 'Make running every new playbook twice a reflex — run #2 must always show `changed=0`.',
      },
      edgeCases: [
        { vi: 'Tắt `gather_facts: false` để chạy nhanh nhưng gọi `ansible_distribution` sẽ lỗi undefined variable.', en: 'Disabling `gather_facts` speeds plays but breaks tasks referencing gathered host facts.' },
        { vi: 'Không đặt `host_key_checking = False` trên CI production (mở nguy cơ MITM SSH).', en: 'Avoid disabling SSH host key verification globally in production pipelines.' },
        { vi: 'Quên `become: true` cho task sửa `/etc` báo Permission denied giữa chừng play.', en: 'Explicitly scope `become: true` at the task level rather than running the entire play as root blindly.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w10-roles-handlers-jinja2',
      day: 1,
      title: 'Lab: Idempotent Role with Jinja2 Template, Validate & Handler',
      difficulty: 'Medium',
      pattern: 'Idempotent Convergence',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html',
      referenceSource: 'Ansible Docs',
      objective: {
        vi: 'Đóng gói cấu hình Nginx hoặc `sshd` thành role `ansible/roles/sshd_hardening/` dùng Jinja2 template, kiểm tra cú pháp bằng `validate:` và chỉ reload qua `handler` khi file đổi.',
        en: 'Package hardened `sshd` configuration into a reusable role featuring a Jinja2 template, `validate: sshd -t -f %s`, and handler-driven reload strictly on config change.',
      },
      environment: 'Ansible core >= 2.17 · OpenSSH/Nginx CLI · Docker target (or local dry-run)',
      prerequisites: [
        { vi: 'Hiểu cấu trúc thư mục role (`tasks`, `handlers`, `templates`, `defaults`).', en: 'Familiar with standard Ansible role directory layout.' },
        { vi: 'Đã nắm `mode` và quyền Linux từ Tuần 1.', en: 'Know Linux file ownership and modes (`0600`).' },
      ],
      steps: [
        { vi: 'Tạo `ansible/roles/sshd_hardening/{defaults,tasks,handlers,templates}/main.yml` (và `sshd_config.j2`).', en: 'Scaffold `defaults`, `tasks`, `handlers`, and `templates/sshd_config.j2`.' },
        { vi: 'Viết task `ansible.builtin.template` gắn `validate: "/usr/sbin/sshd -t -f %s"` (hoặc test với file đích `/tmp/sshd_config.test`) và `notify: Reload sshd`.', en: 'Author the template task with `validate:` guard and `notify: Reload sshd`.' },
        { vi: 'Chạy với `--check --diff` xem diff sạch, sau đó kiểm chứng handler chỉ kích hoạt khi template đổi giá trị biến.', en: 'Run `--check --diff`, apply twice, and verify the handler fires exclusively on changes.' },
      ],
      configSkeleton: {
        filename: 'ansible/roles/sshd_hardening/tasks/main.yml',
        language: 'yaml',
        code: `---
- name: Render hardened sshd configuration
  ansible.builtin.template:
    src: sshd_config.j2
    dest: /etc/ssh/sshd_config
    owner: root
    group: root
    mode: "0600"
    validate: "/usr/sbin/sshd -t -f %s"
  notify: Reload sshd

- name: Ensure sshd service is enabled and running
  ansible.builtin.service:
    name: ssh
    state: started
    enabled: true`,
      },
      verificationChecks: [
        {
          command: 'ansible-playbook ansible/site.yml --check --diff --limit staging',
          expected: { vi: 'Hiển thị unified diff rõ ràng giữa file cũ và template Jinja2 mới mà chưa ghi đè file thật.', en: 'Prints clear unified diff preview without mutating target hosts.' },
        },
        {
          command: 'grep -q "validate:" ansible/roles/sshd_hardening/tasks/main.yml && echo "OK: validated template"',
          expected: { vi: 'In ra `OK: validated template`.', en: 'Prints `OK: validated template`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao dùng `state: reloaded` (HUP) tốt hơn `state: restarted` cho `sshd` / `nginx`?', en: 'Why prefer `state: reloaded` over `state: restarted` in daemon handlers?' },
          answer: { vi: '`reloaded` nạp lại cấu hình mới mượt mà mà không ngắt các kết nối SSH/HTTP hiện có đang mở.', en: '`reloaded` adopts new config gracefully without dropping active SSH sessions or in-flight HTTP requests.' },
        },
        {
          question: { vi: 'Nếu task thứ 5 fail giữa play sau khi task thứ 2 đã `notify` handler, handler có chạy không?', en: 'If a later task fails before the play ends, does a previously notified handler still run?' },
          answer: { vi: 'Mặc định là **Không** (bỏ lỡ reload!) trừ khi gọi `meta: flush_handlers` hoặc chạy với `--force-handlers`.', en: 'By default **no** — use `meta: flush_handlers` where immediate verified reload matters.' },
        },
      ],
      tools: ['do-tool-ansible-packer', 'do-tool-linux-cli'],
      hint: {
        vi: 'Đặt biến `sshd_permit_root_login: "no"` trong `defaults/main.yml` để role vẫn override an toàn khi test lab đặc biệt.',
        en: 'Expose safe defaults (`permit_root_login: "no"`, `password_auth: "no"`) inside `defaults/main.yml`.',
      },
      edgeCases: [
        { vi: 'Tắt `PasswordAuthentication` khi chưa kiểm tra SSH key hoạt động sẽ tự khóa vĩnh viễn khỏi máy ảo.', en: 'Verify key-based SSH access works before disabling password authentication!' },
        { vi: 'Trên Ubuntu 24.04, `/etc/ssh/sshd_config.d/*.conf` drop-in có thể ghi đè cấu hình chính nếu không kiểm soát.', en: 'Ubuntu cloud-init drop-ins in `sshd_config.d/` take precedence and can silently override main config values.' },
        { vi: 'Quên `mode: "0600"` khiến `sshd` từ chối khởi động vì quyền file quá lỏng.', en: 'Overly permissive modes on SSH configs or authorized keys cause OpenSSH to reject logins.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w10-vault-check-mode',
      day: 2,
      title: 'Drill: Ansible Vault Secrets & Safe `--check --diff` Dry-Run',
      difficulty: 'Easy',
      pattern: 'Secret-Safe Configuration',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://docs.ansible.com/ansible/latest/vault_guide/index.html',
      referenceSource: 'Ansible Docs',
      objective: {
        vi: 'Mã hóa file biến nhạy cảm bằng `ansible-vault`, gắn `no_log: true` trên task sử dụng secret và xác minh chạy dry-run `--check --diff` mà không rò rỉ plaintext vào terminal hay Git.',
        en: 'Encrypt sensitive group variables with `ansible-vault`, shield consuming tasks with `no_log: true`, and verify dry-run execution without leaking plaintext.',
      },
      environment: 'Ansible core >= 2.17 · ansible-vault',
      prerequisites: [
        { vi: 'Biết tạo file mật khẩu ngoài Git (vd `/tmp/.vault-pass`, quyền `0600`).', en: 'Store Vault password outside Git with mode `0600`.' },
        { vi: 'Hoàn thành Ngày 0 inventory/playbook drill.', en: 'Completed Day 0 drill.' },
      ],
      steps: [
        { vi: 'Tạo `ansible/group_vars/all/vault.yml` chứa `vault_api_token` giả lập rồi mã hóa bằng `ansible-vault encrypt`.', en: 'Create and encrypt `ansible/group_vars/all/vault.yml` containing a dummy `vault_api_token`.' },
        { vi: 'Tạo `ansible/group_vars/all/vars.yml` không mã hóa chỉ tham chiếu `api_token: "{{ vault_api_token }}"`.', en: 'Reference the encrypted key cleanly from readable `vars.yml`.' },
        { vi: 'Chạy playbook tiêu thụ token với `no_log: true` và `--ask-vault-pass` (hoặc `--vault-password-file`).', en: 'Execute a consuming task guarded with `no_log: true` via `--vault-password-file`.' },
      ],
      configSkeleton: {
        filename: 'ansible/vault-demo.yml',
        language: 'yaml',
        code: `---
- name: Consume Ansible Vault secret safely
  hosts: localhost
  connection: local
  gather_facts: false
  tasks:
    - name: Write token config without leaking stdout
      ansible.builtin.copy:
        dest: /tmp/app-secret.env
        mode: "0600"
        content: "API_TOKEN={{ vault_api_token }}\\n"
      no_log: true`,
      },
      verificationChecks: [
        {
          command: 'head -n 1 ansible/group_vars/all/vault.yml',
          expected: { vi: 'Bắt đầu bằng `$ANSIBLE_VAULT;1.1;AES256` (tuyệt đối không còn plaintext).', en: 'Header begins with `$ANSIBLE_VAULT;1.1;AES256`.' },
        },
        {
          command: 'ansible-playbook ansible/vault-demo.yml --vault-password-file /tmp/.vault-pass --check --diff',
          expected: { vi: 'Hoàn tất exit `0` và ẩn toàn bộ giá trị secret (`censored: the output has been hidden`).', en: 'Exits `0` with secret output censored via `no_log: true`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao không nên mã hóa luôn toàn bộ `vars.yml` mà nên tách `vars.yml` + `vault.yml`?', en: 'Why split readable `vars.yml` from encrypted `vault.yml`?' },
          answer: { vi: 'Nếu mã hóa cả file, mọi PR đổi một biến cấu hình bình thường đều biến thành blob hex không ai review nổi.', en: 'Encrypting whole config files turns routine PR diffs into unreadable ciphertext blobs.' },
        },
        {
          question: { vi: 'Khi lỡ chạy `git add` file `vault.yml` trước khi encrypt, chỉ encrypt lại có đủ an toàn không?', en: 'If plaintext secrets were accidentally committed once, is encrypting the next commit enough?' },
          answer: { vi: 'Không! Commit cũ vẫn giữ nguyên plaintext trong lịch sử Git — phải **xoay vòng (rotate)** secret ngay lập tức (kỹ năng Tuần 14).', en: 'No — plaintext persists in Git history. Rotate the leaked credential immediately!' },
        },
      ],
      tools: ['do-tool-ansible-packer', 'do-tool-devsecops'],
      hint: {
        vi: 'Thêm kiểm tra `pre-commit` kiểm tra header `$ANSIBLE_VAULT` cho mọi file tên `vault.yml` để không bao giờ lỡ tay commit plaintext.',
        en: 'Add a `pre-commit` hook verifying every `vault.yml` starts with `$ANSIBLE_VAULT` before commit.',
      },
      edgeCases: [
        { vi: 'Quên `no_log: true` khi dùng cờ `-vvv` hay `--diff` in thẳng mật khẩu lên màn hình log CI!', en: 'Running `--diff` or `-vvv` without `no_log: true` leaks decrypted secrets directly into CI logs.' },
        { vi: 'Lưu file `.vault-pass` ngay trong repo (quên `.gitignore`) vô hiệu hóa hoàn toàn AES256.', en: 'Accidentally committing `.vault-pass` beside encrypted files defeats Vault completely.' },
        { vi: 'Ở quy mô lớn nên lấy secret động lúc runtime từ HashiCorp Vault / AWS Secrets Manager thay vì lưu tĩnh dù đã mã hóa.', en: 'Prefer dynamic runtime secret stores (Vault/AWS Secrets Manager) over long-lived static encrypted files.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w10-packer-golden-ami',
      day: 3,
      title: 'Lab: Packer Golden AMI Pipeline & CIS Hardening Baseline',
      difficulty: 'Medium',
      pattern: 'Immutable Golden Image',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://developer.hashicorp.com/packer/docs/templates/hcl_templates',
      referenceSource: 'Packer Docs',
      objective: {
        vi: 'Viết template Packer HCL2 (`golden-ubuntu.pkr.hcl`) có `owners` cố định, gọi provisioner Ansible hardening role, xuất `manifest.json` và pass `packer validate`.',
        en: 'Write a Packer HCL2 template pinning official Canonical AMI owners, invoking the Ansible hardening role, writing `manifest.json`, and passing `packer validate`.',
      },
      environment: 'Packer >= 1.11 · amazon & ansible plugins (AWS optional for live build)',
      prerequisites: [
        { vi: 'Đã cài Packer CLI (`packer version`).', en: 'Packer CLI installed locally.' },
        { vi: 'Hoàn thành bài Ansible role Ngày 1.', en: 'Completed Day 1 Ansible role lab.' },
      ],
      steps: [
        { vi: 'Tạo `packer/golden-ubuntu.pkr.hcl` với `required_plugins` pin phiên bản (`amazon`, `ansible`), `owners = ["099720109477"]` và tag metadata Git SHA.', en: 'Author `packer/golden-ubuntu.pkr.hcl` pinning plugins, Canonical `owners`, and Git SHA AMI tags.' },
        { vi: 'Thêm `provisioner "ansible"` chạy `hardening.yml` kèm `post-processor "manifest"` xuất `ami_id` cho Terraform.', en: 'Add the Ansible provisioner and `manifest` post-processor to emit the resulting AMI ID.' },
        { vi: 'Chạy `packer init`, `packer fmt -check` và `packer validate -var="git_sha=local"` để xác thực toàn bộ template.', en: 'Run `packer init`, `packer fmt -check`, and `packer validate` cleanly offline.' },
      ],
      configSkeleton: {
        filename: 'packer/golden-ubuntu.pkr.hcl',
        language: 'hcl',
        code: `packer {
  required_plugins {
    amazon = { source = "github.com/hashicorp/amazon", version = "~> 1.3" }
    ansible = { source = "github.com/hashicorp/ansible", version = "~> 1.1" }
  }
}

variable "aws_region" {
  type    = string
  default = "ap-southeast-1"
}

variable "git_sha" {
  type = string
}

source "amazon-ebs" "ubuntu" {
  region        = var.aws_region
  instance_type = "t3.small"
  ssh_username  = "ubuntu"
  ami_name      = "acme-ubuntu24-\${var.git_sha}-{{timestamp}}"
  source_ami_filter {
    filters = {
      name                = "ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"
      virtualization-type = "hvm"
    }
    owners      = ["099720109477"]
    most_recent = true
  }
  tags = {
    GitSHA    = var.git_sha
    ManagedBy = "packer"
    Baseline  = "cis-l1"
  }
}

build {
  sources = ["source.amazon-ebs.ubuntu"]
  provisioner "ansible" {
    playbook_file = "../ansible/site.yml"
  }
  post-processor "manifest" {
    output = "manifest.json"
  }
}`,
      },
      verificationChecks: [
        {
          command: 'packer fmt -check packer/ && packer init packer/ && packer validate -var="git_sha=dev123" packer/',
          expected: { vi: 'In `The configuration is valid.` với exit `0`.', en: 'Prints `The configuration is valid.` and exits `0`.' },
        },
        {
          command: 'grep -q "099720109477" packer/golden-ubuntu.pkr.hcl && echo "OK: pinned Canonical owner"',
          expected: { vi: 'Xác nhận `source_ami_filter` đã khóa cứng owner ID chính thức của Canonical.', en: 'Confirms official Canonical owner pinning.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao phải dùng `ami_name` có `{{timestamp}}` hoặc Git SHA thay vì tên cố định?', en: 'Why must `ami_name` include a timestamp or unique Git SHA?' },
          answer: { vi: 'AWS không cho phép tạo AMI trùng tên trong cùng region; chèn SHA + timestamp vừa tránh lỗi build vừa truy vết ngược về đúng commit.', en: 'AWS forbids duplicate AMI names per region; embedding SHA and timestamp guarantees uniqueness and commit traceability.' },
        },
        {
          question: { vi: 'Làm sao thu gọn dung lượng disk và dọn dấu vết tạm trước khi snapshot thành AMI?', en: 'What cleanup step belongs at the end of a Packer build before snapshotting?' },
          answer: { vi: 'Xóa cache apt, `/tmp/*`, log build và SSH host keys/authorized_keys tạm (hoặc chạy `cloud-init clean`).', en: 'Clear apt caches, `/tmp`, temporary logs, and host SSH keys (e.g. `cloud-init clean`).' },
        },
      ],
      tools: ['do-tool-ansible-packer', 'do-tool-aws-core'],
      hint: {
        vi: 'Thêm `encrypt_boot = true` trong `source "amazon-ebs"` khi xây image production để đảm bảo mã hóa at-rest theo chuẩn bảo mật.',
        en: 'Enable `encrypt_boot = true` on production `amazon-ebs` builders to enforce KMS/AES encryption at rest.',
      },
      edgeCases: [
        { vi: 'Packer build chạy trên VPC private cần cấu hình `ssh_interface = "session_manager"` để không mở public IP/port 22.', en: 'Use SSM Session Manager in private build subnets so builder VMs need zero public IPs.' },
        { vi: 'Quên xóa builder bị lỗi giữa chừng (nếu chạy với `-on-error=ask`) để lại EC2 chạy ngầm tốn tiền.', en: 'CI runs should always use `-on-error=cleanup` so failed builds destroy temporary instances.' },
        { vi: 'Base AMI cũ không được cập nhật định kỳ tạo lỗ hổng CVE tích tụ — lên lịch CI rebuild mỗi tuần.', en: 'Schedule weekly CI rebuilds so base OS security updates bake in continuously.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w10-mutable-vs-immutable',
      day: 4,
      title: 'Drill: Mutable vs Immutable Fleet Patching & Rollback Plan',
      difficulty: 'Easy',
      pattern: 'Zero-Downtime Patching',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://docs.aws.amazon.com/autoscaling/ec2/userguide/instance-refresh-overview.html',
      referenceSource: 'AWS Docs',
      objective: {
        vi: 'Thiết kế cấu hình ASG Instance Refresh rolling (`MinHealthyPercentage: 90`, `InstanceWarmup: 120`) và so sánh định lượng thời gian vá + rollback giữa mutable Ansible vs immutable Packer AMI.',
        en: 'Draft an ASG Instance Refresh policy (`MinHealthyPercentage: 90`, `InstanceWarmup: 120`) and compare patching and rollback timelines across mutable Ansible vs immutable Packer fleets.',
      },
      environment: 'JSON/HCL config · AWS ASG concept',
      prerequisites: [
        { vi: 'Hiểu khái niệm Launch Template, ASG và ALB health check.', en: 'Familiar with ASG, Launch Templates, and ALB health checks.' },
        { vi: 'Hoàn thành bài Packer golden AMI Ngày 3.', en: 'Completed Day 3 Packer AMI lab.' },
      ],
      steps: [
        { vi: 'Viết file `asg/instance-refresh.json` đặt `MinHealthyPercentage: 90`, `InstanceWarmup: 120` và bật `AutoRollback: true` khi CloudWatch Alarm báo lỗi.', en: 'Define `asg/instance-refresh.json` with `MinHealthyPercentage: 90`, `InstanceWarmup: 120`, and `AutoRollback` enabled.' },
        { vi: 'Lập bảng so sánh 4 tiêu chí cho fleet 60 EC2: thời gian patch, khả năng drift, thời gian rollback, và rủi ro đứt giữa chừng.', en: 'Compare mutable vs immutable for a 60-node fleet across patch time, drift risk, rollback speed, and partial-failure blast radius.' },
        { vi: 'Kiểm chứng cú pháp JSON bằng `jq` và xác minh ngưỡng rollback an toàn.', en: 'Validate JSON via `jq` and verify health-check rollback triggers.' },
      ],
      configSkeleton: {
        filename: 'asg/instance-refresh.json',
        language: 'json',
        code: `{
  "Strategy": "Rolling",
  "Preferences": {
    "MinHealthyPercentage": 90,
    "MaxHealthyPercentage": 110,
    "InstanceWarmup": 120,
    "AutoRollback": true,
    "CheckpointPercentages": [10, 50, 100],
    "CheckpointDelay": 300
  }
}`,
      },
      verificationChecks: [
        {
          command: 'jq -e ".Preferences.AutoRollback == true and .Preferences.MinHealthyPercentage >= 90" asg/instance-refresh.json',
          expected: { vi: 'Trả `true` và exit `0`.', en: 'Outputs `true` and exits `0`.' },
        },
        {
          command: 'jq -r ".Preferences.CheckpointPercentages | join(\\" -> \\")" asg/instance-refresh.json',
          expected: { vi: 'In ra `10 -> 50 -> 100`.', en: 'Prints `10 -> 50 -> 100`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao giữ `CheckpointPercentages: [10, 50, 100]` kèm `CheckpointDelay: 300` lại cứu được fleet lớn?', en: 'Why add staged `CheckpointPercentages` with a 300s delay on fleet refreshes?' },
          answer: { vi: 'Chặn đứng rollout ngay ở 10% đầu tiên nếu golden AMI mới có lỗi memory leak hoặc agent OTel fail kết nối, giữ 90% máy cũ lành mạnh.', en: 'It pauses after the first 10% wave so subtle regressions trigger `AutoRollback` while 90% stays healthy.' },
        },
        {
          question: { vi: 'Khi nào vẫn bắt buộc phải dùng vá in-place (mutable) dù đã biết ưu thế immutable?', en: 'When does in-place mutable patching remain the pragmatic choice?' },
          answer: { vi: 'Trên máy chủ stateful dung lượng petabyte, appliance legacy không có API tạo image, hoặc môi trường on-prem bare-metal.', en: 'Unique petabyte stateful nodes, legacy appliances without image APIs, or physical bare-metal hosts.' },
        },
      ],
      tools: ['do-tool-ansible-packer', 'do-tool-aws-core'],
      hint: {
        vi: 'Ghi thêm quy tắc `AutoRollback` gắn CloudWatch Alarm tỷ lệ 5xx ALB để tự dừng ngay nếu canary instance gây lỗi ứng dụng.',
        en: 'Wire `AlarmSpecification` to an ALB 5xx alarm so refreshes roll back automatically on application errors.',
      },
      edgeCases: [
        { vi: 'Nếu `MinHealthyPercentage: 90` trên ASG chỉ có 2 máy → AWS không thay được máy nào (cần `MaxHealthyPercentage: 150` để surge trước).', en: 'Small ASGs (< 10 nodes) need `MaxHealthyPercentage > 100` to surge replacements before terminating healthy nodes.' },
        { vi: 'Quên drain kết nối ALB (`deregistration_delay`) làm rớt request HTTP 502 mỗi lần terminate node cũ.', en: 'Always align ALB `deregistration_delay` with app graceful shutdown during instance termination.' },
        { vi: 'Đổi kernel/driver làm EC2 mới không boot được SSH → luôn kiểm thử AMI mới trên 1 smoke instance trước khi nâng Launch Template.', en: 'Boot-test freshly baked AMIs with an automated smoke check before updating production Launch Templates.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w10-fix-non-idempotent',
      day: 5,
      title: 'Drill: Debug & Fix a Non-Idempotent Broken Playbook',
      difficulty: 'Medium',
      pattern: 'Idempotent Convergence',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://ansible.readthedocs.io/projects/lint/',
      referenceSource: 'Ansible Lint Docs',
      objective: {
        vi: 'Phân tích một playbook đầy anti-pattern (`shell` ghi nối file, `chmod` trần, thiếu `mode`, tự restart mỗi lần chạy), tái cấu trúc về native modules để đạt `changed=0` ở lần chạy 2 và pass `ansible-lint`.',
        en: 'Refactor a broken playbook plagued by anti-patterns (`shell` appends, missing modes, unconditional restarts) into native idempotent modules achieving `changed=0` on run #2.',
      },
      environment: 'Ansible core >= 2.17 · ansible-lint',
      prerequisites: [
        { vi: 'Hoàn thành Ngày 0–1 Ansible labs.', en: 'Completed Days 0–1 Ansible exercises.' },
        { vi: 'Biết đọc kết quả cảnh báo từ `ansible-lint`.', en: 'Familiar with `ansible-lint` diagnostics.' },
      ],
      steps: [
        { vi: 'Lưu mẫu playbook lỗi (`ansible/broken-playbook.yml`) dùng `shell: echo ... >> /tmp/demo.conf` và `shell: mkdir -p`.', en: 'Inspect the broken playbook using `shell` appends and imperative `mkdir`/`chmod` commands.' },
        { vi: 'Chạy 2 lần liên tiếp ghi nhận file `/tmp/demo.conf` bị nhân đôi dòng và `changed=3` liên tục.', en: 'Run it twice and observe duplicated config lines plus perpetual `changed=3`.' },
        { vi: 'Viết lại bằng `ansible.builtin.file` (`state: directory`), `ansible.builtin.lineinfile` (hoặc `blockinfile`/`copy`) với `mode` tường minh.', en: 'Refactor to `ansible.builtin.file` and `ansible.builtin.lineinfile` with explicit quoted `mode`.' },
        { vi: 'Chạy 2 lần + `ansible-lint`: lần chạy 2 báo `changed=0` và file không có dòng trùng lặp.', en: 'Verify run #2 returns `changed=0` with zero duplicate lines and clean `ansible-lint`.' },
      ],
      configSkeleton: {
        filename: 'ansible/fixed-playbook.yml',
        language: 'yaml',
        code: `---
- name: Idempotent replacement for broken shell tasks
  hosts: localhost
  connection: local
  gather_facts: false
  tasks:
    - name: Ensure target config directory exists
      ansible.builtin.file:
        path: /tmp/w10-fix
        state: directory
        mode: "0755"

    - name: Ensure single canonical line in demo.conf
      ansible.builtin.lineinfile:
        path: /tmp/w10-fix/demo.conf
        create: true
        mode: "0644"
        regexp: "^max_connections="
        line: "max_connections=200"`,
      },
      verificationChecks: [
        {
          command: 'ansible-playbook ansible/fixed-playbook.yml && ansible-playbook ansible/fixed-playbook.yml',
          expected: { vi: 'Lần chạy thứ 2 trả `changed=0`, `failed=0`.', en: 'Run #2 reports `changed=0` and `failed=0`.' },
        },
        {
          command: 'grep -c "max_connections=" /tmp/w10-fix/demo.conf',
          expected: { vi: 'Trả về đúng `1` (không bao giờ nhân đôi dòng).', en: 'Outputs exactly `1` (zero duplicate lines).' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Khi sửa giá trị từ `max_connections=100` lên `200`, tại sao `regexp: "^max_connections="` quan trọng?', en: 'Why does `regexp: "^max_connections="` matter inside `lineinfile`?' },
          answer: { vi: 'Thiếu `regexp`, Ansible chỉ so nguyên dòng và sẽ append thêm `max_connections=200` bên cạnh dòng `100` cũ!', en: 'Without `regexp`, `lineinfile` appends a conflicting line instead of replacing the old setting cleanly.' },
        },
        {
          question: { vi: 'Trong trường hợp thực sự bắt buộc gọi CLI ngoài (`command`), làm sao để báo đúng `changed`?', en: 'When a native module does not exist and `command` is unavoidable, how do you restore idempotency?' },
          answer: { vi: 'Dùng `creates:`/`removes:` hoặc kiểm tra trạng thái trước bằng `register` + `changed_when:` để chỉ mutate khi cần thiết.', en: 'Guard execution with `creates:`/`removes:` or check current state first with `register` and `changed_when:`.' },
        },
      ],
      tools: ['do-tool-ansible-packer'],
      hint: {
        vi: 'Với file quản lý trọn gói (> 2 dòng), ưu tiên `template`/`copy` thay vì xếp 15 task `lineinfile` rời rạc.',
        en: 'For fully managed config files (> 2 lines), prefer `template` over stacking fragile `lineinfile` tasks.',
      },
      edgeCases: [
        { vi: 'Bật `changed_when: false` mù quáng để giả tạo `changed=0` sẽ che giấu thay đổi thật trên production.', en: 'Never fake idempotency with blanket `changed_when: false` on mutating commands.' },
        { vi: '`lineinfile` khi không có `create: true` sẽ fail nếu file chưa tồn tại trên server mới.', en: 'Omitting `create: true` breaks fresh hosts where the target config file does not exist yet.' },
        { vi: 'Dùng `ignore_errors: true` bừa bãi nuốt sạch lỗi phân quyền và khiến playbook báo xanh giả.', en: 'Blanket `ignore_errors: true` hides real breakage behind false green runs.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w10-packer-ansible-hardening-lab',
      day: 6,
      title: 'Lab: Golden Image Pipeline — Packer + CIS Ansible Hardening Role',
      difficulty: 'Hard',
      pattern: 'Immutable Golden Image',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://developer.hashicorp.com/packer/integrations/hashicorp/ansible',
      referenceSource: 'Packer Docs',
      objective: {
        vi: 'Kết hợp hoàn chỉnh: Packer HCL2 template → gọi Ansible role CIS baseline (khóa SSH root/password, sysctl network hardening, journald cap, cleanup) → kiểm tra `packer validate`, `ansible-lint` và test idempotency `changed=0`.',
        en: 'Deliver the complete immutable-image pipeline: Packer HCL2 template invoking a CIS-aligned Ansible hardening role (SSH lockdown, sysctl hardening, bounded journald, image cleanup), validated via `packer validate`, `ansible-lint`, and `changed=0`.',
      },
      environment: 'Packer >= 1.11 · Ansible >= 2.17 · ansible-lint',
      prerequisites: [
        { vi: 'Hoàn thành các bài W10 Ngày 0–5.', en: 'Completed W10 Days 0–5 exercises.' },
        { vi: 'Hiểu các directive hardening Linux & systemd từ Tuần 1.', en: 'Familiar with systemd/journald and SSH hardening from Week 1.' },
      ],
      steps: [
        { vi: 'Hoàn thiện role `ansible/roles/cis_baseline/` gồm 3 tác vụ idempotent: `sshd_config` template có `validate:`, `sysctl` kernel hardening (`rp_filter`, `syncookies`), và giới hạn dung lượng `journald` (`SystemMaxUse=500M`).', en: 'Build `cis_baseline` combining validated `sshd_config`, kernel `sysctl` hardening, and bounded `journald` (`500M`).' },
        { vi: 'Thêm task dọn sạch temp/cache (chỉ kích hoạt theo tag `packer-cleanup` để không xóa nhầm khi test cục bộ).', en: 'Add a `packer-cleanup` tagged task clearing temporary caches/logs right before snapshotting.' },
        { vi: 'Cập nhật `packer/golden-ubuntu.pkr.hcl` gắn `encrypt_boot = true`, tag GitSHA và chạy `packer validate` + `ansible-lint` + test idempotency.', en: 'Configure `encrypt_boot = true` in Packer, then pass `packer validate`, `ansible-lint`, and idempotency verification.' },
      ],
      configSkeleton: {
        filename: 'ansible/roles/cis_baseline/tasks/main.yml',
        language: 'yaml',
        code: `---
- name: Harden TCP and IP spoofing sysctl defaults
  ansible.posix.sysctl:
    name: "{{ item.key }}"
    value: "{{ item.value }}"
    state: present
    sysctl_file: /etc/sysctl.d/99-cis-hardening.conf
    reload: true
  loop:
    - { key: "net.ipv4.tcp_syncookies", value: "1" }
    - { key: "net.ipv4.conf.all.rp_filter", value: "1" }
    - { key: "net.ipv4.conf.all.accept_redirects", value: "0" }
    - { key: "kernel.kptr_restrict", value: "2" }

- name: Cap systemd journald disk footprint
  ansible.builtin.copy:
    dest: /etc/systemd/journald.conf.d/99-size-limit.conf
    mode: "0644"
    content: |
      [Journal]
      SystemMaxUse=500M
      MaxRetentionSec=14day
  notify: Restart journald

- name: Clean transient image caches during Packer build
  ansible.builtin.command: cloud-init clean --logs
  tags: ["packer-cleanup", "never"]
  changed_when: true`,
      },
      verificationChecks: [
        {
          command: 'ansible-lint ansible/ && packer fmt -check packer/ && packer validate -var="git_sha=release1" packer/',
          expected: { vi: 'Toàn bộ `ansible-lint`, `packer fmt` và `packer validate` đều pass exit `0`.', en: '`ansible-lint`, `packer fmt`, and `packer validate` all exit `0`.' },
        },
        {
          command: 'grep -q "SystemMaxUse=500M" ansible/roles/cis_baseline/tasks/main.yml && echo "OK: bounded logs"',
          expected: { vi: 'In ra `OK: bounded logs`, ngăn log hệ thống làm đầy root disk trên mọi AMI mới.', en: 'Confirms bounded `journald` log cap baked into every golden AMI.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao gắn `tags: ["packer-cleanup", "never"]` cho task `cloud-init clean`?', en: 'Why tag `cloud-init clean` with `["packer-cleanup", "never"]`?' },
          answer: { vi: 'Tag đặc biệt `never` ngăn task chạy nhầm khi ai đó gọi `ansible-playbook` bình thường trên máy chủ sống; nó chỉ chạy khi Packer truyền `--tags packer-cleanup` tường minh.', en: 'The `never` tag guarantees cleanup runs only when Packer explicitly requests it, never on live running hosts.' },
        },
        {
          question: { vi: 'Làm sao chắc chắn một golden AMI mới đạt chuẩn bảo mật trước khi promote cho production ASG?', en: 'How do you verify a freshly built AMI before promoting it into production?' },
          answer: { vi: 'Chạy automated smoke test (InSpec/Goss/Trivy) xác minh SSH root tắt, port thừa đóng, OTel agent active và disk encrypted.', en: 'Run automated InSpec/Goss/Trivy verification confirming hardened SSH, expected ports, active telemetry agent, and encrypted disks.' },
        },
      ],
      tools: ['do-tool-ansible-packer', 'do-tool-linux-cli', 'do-tool-devsecops'],
      hint: {
        vi: 'Ghi nhớ: cài sẵn `aws-ssm-agent` và `otelcol` trong golden AMI để mọi node mới boot lên là quan sát được ngay và không cần mở port 22.',
        en: 'Pre-bake `ssm-agent` and `otelcol` so every auto-scaled instance is immediately observable without public SSH.',
      },
      edgeCases: [
        { vi: 'Bật `net.ipv4.conf.all.rp_filter=1` có thể làm rớt gói tin trên node router/NAT định tuyến bất đối xứng — test kỹ workload Kubernetes/CNI.', en: 'Strict `rp_filter=1` can break asymmetric routing on VPN/NAT/CNI nodes — validate per role.' },
        { vi: 'Không đặt giới hạn `journald` khiến log trên node bận rộn đầy 100% ổ root trước kỳ xoay vòng AMI.', en: 'Unbounded `journald` logs can exhaust root disk before the weekly AMI rotation window.' },
        { vi: 'Sau khi Packer build AMI mới, đừng quên truyền đúng `ami_id` đó qua Terraform data source hoặc SSM Parameter (không hardcode rải rác).', en: 'Publish newly verified AMI IDs to SSM Parameter Store so Terraform/ASG consumes them traceably.' },
      ],
    },
  ],
});
