import type { UnifiedQuickRefRow, UnifiedToolkitItem } from '@/content/schema';

export const DEVOPS_TOOLKIT: UnifiedToolkitItem[] = [
  {
    id: 'do-tool-linux-cli',
    name: 'Linux, systemd & Triage CLI',
    module: 'OS & Runtime · systemd / journalctl / procfs',
    summary: {
      vi: 'Bộ công cụ lõi để chẩn đoán tiến trình, file descriptor, inode, dịch vụ systemd và dấu hiệu OOM trực tiếp trên node Linux.',
      en: 'Core host utilities for triaging processes, file descriptors, inodes, systemd units, and OOM events directly on Linux nodes.',
    },
    operations: [
      {
        op: 'systemctl status|restart <unit>',
        complexity: 'Unit lifecycle · exit 0/3',
        note: {
          vi: 'Kiểm tra trạng thái dịch vụ, PID, memory cgroup và các dòng log gần nhất',
          en: 'Inspect unit state, main PID, cgroup memory usage, and latest status lines',
        },
      },
      {
        op: 'journalctl -u <unit> -S -15m -f',
        complexity: 'Structured journal · indexed',
        note: {
          vi: 'Lọc log theo unit và mốc thời gian mà không phải grep toàn bộ syslog',
          en: 'Filter logs by unit and time window without scanning raw syslog files',
        },
      },
      {
        op: 'df -h && df -i && lsof +L1',
        complexity: 'Disk vs inode · unlinked open files',
        note: {
          vi: 'Phân biệt đầy dung lượng thật, cạn inode và file đã xóa nhưng tiến trình vẫn giữ fd',
          en: 'Separate full blocks, inode exhaustion, and deleted files still pinned open by PIDs',
        },
      },
      {
        op: 'ss -tulpn && dmesg -T | grep -i oom',
        complexity: 'Sockets & kernel ring buffer',
        note: {
          vi: 'Soi cổng đang listen và xác nhận kernel OOM-killer có bắn tiến trình không',
          en: 'List listening sockets and confirm whether the kernel OOM-killer terminated a PID',
        },
      },
    ],
    snippet: `# Quick 60-second Linux incident triage
uptime && free -h && vmstat 1 3
df -h && df -i
ss -s && ss -tulpn
systemctl --failed
journalctl -u api.service -S "-15 min" -p err --no-pager
lsof +L1 | head -n 20`,
    docUrl: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html',
  },
  {
    id: 'do-tool-networking',
    name: 'DNS, TCP & TLS Diagnostics',
    module: 'Networking · dig / curl / openssl / tcpdump',
    summary: {
      vi: 'Tách lỗi theo từng tầng OSI: phân giải DNS, bắt tay TCP, chuỗi chứng chỉ X.509/TLS 1.3 và thời gian phản hồi HTTP.',
      en: 'Isolate network failures layer by layer across DNS resolution, TCP handshakes, X.509/TLS 1.3 chains, and HTTP timings.',
    },
    operations: [
      {
        op: 'dig +trace +short <host>',
        complexity: 'UDP/TCP 53 · TTL & CNAME chain',
        note: {
          vi: 'Theo dấu bản ghi từ root → TLD → authoritative để bắt lỗi DNS cũ hoặc sai CNAME',
          en: 'Walk root → TLD → authoritative records to catch stale TTLs or broken CNAME chains',
        },
      },
      {
        op: 'curl -sS -o /dev/null -w "%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer}\\n"',
        complexity: 'Per-phase RTT breakdown',
        note: {
          vi: 'Đo riêng độ trễ DNS, TCP, TLS handshake và TTFB trong một lệnh duy nhất',
          en: 'Measure DNS, TCP, TLS handshake, and TTFB latencies separately in one command',
        },
      },
      {
        op: 'openssl s_client -connect host:443 -servername host',
        complexity: 'SNI + X.509 chain & expiry',
        note: {
          vi: 'Kiểm tra chứng chỉ trung gian bị thiếu, sai SAN hoặc sắp hết hạn trước khi gây sự cố',
          en: 'Verify missing intermediates, mismatched SANs, and certificate expiration dates',
        },
      },
      {
        op: 'tcpdump -ni any port 443 -c 50',
        complexity: 'Kernel packet capture · BPF filter',
        note: {
          vi: 'Xác minh gói SYN/RST/retransmit thực tế rời NIC thay vì suy đoán ở tầng ứng dụng',
          en: 'Confirm actual SYNs, RSTs, and retransmits on the wire instead of guessing at app layer',
        },
      },
    ],
    snippet: `# Break down DNS / TCP / TLS / TTFB latency + inspect cert expiry
curl -sS -o /dev/null \\
  -w "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s code=%{http_code}\\n" \\
  https://api.example.com/healthz

echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null \\
  | openssl x509 -noout -dates -subject -issuer`,
    docUrl: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security',
  },
  {
    id: 'do-tool-nginx',
    name: 'Nginx Reverse Proxy & Edge',
    module: 'L7 Proxy · TLS / Rate Limit / Failover',
    summary: {
      vi: 'Cấu hình terminate TLS, cân bằng tải upstream, keep-alive, rate limit và reload không gián đoạn kết nối.',
      en: 'Configure TLS termination, upstream load balancing, keep-alive pools, rate limiting, and zero-downtime reloads.',
    },
    operations: [
      {
        op: 'nginx -t && nginx -s reload',
        complexity: 'Validate syntax → graceful HUP',
        note: {
          vi: 'Luôn kiểm tra cú pháp trước khi reload worker mới mà không làm rớt request cũ',
          en: 'Always validate config syntax before gracefully rotating workers without dropping traffic',
        },
      },
      {
        op: 'limit_req_zone + burst + nodelay',
        complexity: 'Leaky-bucket · returns 429',
        note: {
          vi: 'Chặn bão request ở edge trước khi backend bị cạn connection pool',
          en: 'Shed abusive bursts at the edge before backend connection pools saturate',
        },
      },
      {
        op: 'proxy_next_upstream error timeout http_502',
        complexity: 'Passive health failover',
        note: {
          vi: 'Tự chuyển sang upstream lành mạnh cho request idempotent (GET/HEAD)',
          en: 'Automatically fail over safe idempotent requests away from unhealthy upstreams',
        },
      },
    ],
    snippet: `limit_req_zone $binary_remote_addr zone=api_limit:10m rate=20r/s;

upstream app_backend {
    least_conn;
    server 10.0.1.10:8080 max_fails=3 fail_timeout=10s;
    server 10.0.1.11:8080 max_fails=3 fail_timeout=10s;
    keepalive 32;
}

server {
    listen 443 ssl;
    http2 on;
    location /api/ {
        limit_req zone=api_limit burst=40 nodelay;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_pass http://app_backend;
    }
}`,
    docUrl: 'https://nginx.org/en/docs/',
  },
  {
    id: 'do-tool-git',
    name: 'Git Workflows & Release Engineering',
    module: 'SCM · Trunk-Based / Bisect / Revert',
    summary: {
      vi: 'Quản lý lịch sử sạch, truy tìm commit gây lỗi bằng bisect, đánh thẻ SemVer và hoàn tác production an toàn không force-push.',
      en: 'Keep history clean, isolate regressions with bisect, cut signed SemVer tags, and roll back production safely without force-push.',
    },
    operations: [
      {
        op: 'git revert -m 1 <merge-sha>',
        complexity: 'Safe rollback · preserves history',
        note: {
          vi: 'Hoàn tác merge commit trên nhánh main mà không viết lại lịch sử dùng chung',
          en: 'Revert a bad merge commit on main without rewriting shared branch history',
        },
      },
      {
        op: 'git bisect start <bad> <good>',
        complexity: 'O(log N) regression search',
        note: {
          vi: 'Tự động tìm chính xác commit gây lỗi bằng `git bisect run <test-cmd>`',
          en: 'Binary-search the exact breaking commit, optionally automated via `git bisect run`',
        },
      },
      {
        op: 'git tag -s v1.4.2 -m "release v1.4.2"',
        complexity: 'Signed SemVer release tag',
        note: {
          vi: 'Gắn thẻ bất biến có chữ ký GPG/SSH để CI build đúng artifact phát hành',
          en: 'Create immutable signed release tags so CI builds traceable production artifacts',
        },
      },
      {
        op: 'git rebase -i --autosquash main',
        complexity: 'Clean PR history · feature branch only',
        note: {
          vi: 'Chỉ rebase trên nhánh cá nhân chưa chia sẻ để tránh làm lệch đồng đội',
          en: 'Rebase only unshared feature branches to keep reviewable atomic commits',
        },
      },
    ],
    snippet: `# Safely revert a bad production merge commit and open a PR
git fetch origin main
git checkout -b hotfix/revert-checkout-regression origin/main
git revert -m 1 <bad-merge-sha>
git push -u origin hotfix/revert-checkout-regression

# Automated regression hunt
git bisect start HEAD v1.4.0
git bisect run pytest tests/smoke/test_checkout.py
git bisect reset`,
    docUrl: 'https://git-scm.com/book/en/v2',
  },
  {
    id: 'do-tool-bash-python',
    name: 'Bash & Python Automation CLI',
    module: 'Scripting · Strict Mode / flock / argparse',
    summary: {
      vi: 'Viết script vận hành an toàn, idempotent, có khóa chống chạy chồng, log rõ ràng và mã thoát chuẩn cho CI/cron.',
      en: 'Write safe, idempotent operational scripts with overlap locks, structured logging, strict error handling, and clean exit codes.',
    },
    operations: [
      {
        op: 'set -Eeuo pipefail + trap cleanup EXIT',
        complexity: 'Fail-fast Bash · clean teardown',
        note: {
          vi: 'Dừng ngay khi lỗi, biến rỗng hoặc pipeline fail; luôn dọn file tạm khi thoát',
          en: 'Abort immediately on errors, unset vars, or pipe failures and always clean up temp state',
        },
      },
      {
        op: 'flock -n 9 || exit 0',
        complexity: 'Atomic overlap guard',
        note: {
          vi: 'Ngăn hai lần chạy cron/timer chồng lên nhau gây khóa DB hoặc đầy RAM',
          en: 'Prevent overlapping cron/timer runs from piling up and exhausting DB or memory',
        },
      },
      {
        op: 'shellcheck -x script.sh',
        complexity: 'Static lint · catches quoting bugs',
        note: {
          vi: 'Bắt sớm lỗi word splitting, globbing và exit code bị nuốt trong CI',
          en: 'Catch word-splitting, globbing, and swallowed exit-code bugs in CI before deploy',
        },
      },
      {
        op: 'argparse + --dry-run + retries',
        complexity: 'Maintainable Python CLI',
        note: {
          vi: 'Chuyển sang Python khi cần JSON phức tạp, retry có backoff hoặc API SDK',
          en: 'Graduate from Bash to Python once logic needs JSON parsing, backoff retries, or SDKs',
        },
      },
    ],
    snippet: `#!/usr/bin/env bash
set -Eeuo pipefail
IFS=$'\\n\\t'

LOCK_FILE="/var/lock/db-backup.lock"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

exec 9>"$LOCK_FILE"
flock -n 9 || { echo "backup already running, exiting" >&2; exit 0; }

# Idempotent target write via temp file + atomic rename
pg_dump --format=custom "$DATABASE_URL" > "$TMP_DIR/backup.dump"
aws s3 cp "$TMP_DIR/backup.dump" "s3://\${BUCKET}/daily/$(date -u +%F).dump"`,
    docUrl: 'https://www.gnu.org/software/bash/manual/bash.html',
  },
  {
    id: 'do-tool-docker',
    name: 'Docker & Container Hardening',
    module: 'Containers · BuildKit / Multi-Stage / Compose',
    summary: {
      vi: 'Xây dựng image nhỏ, tái lập, chạy non-root với read-only filesystem, tận dụng layer cache và giới hạn log trên host.',
      en: 'Build small, reproducible, non-root container images with read-only filesystems, BuildKit caching, and bounded host logs.',
    },
    operations: [
      {
        op: 'docker buildx build --target runtime',
        complexity: 'Multi-stage · strips build toolchain',
        note: {
          vi: 'Loại bỏ compiler và package manager khỏi image runtime để giảm CVE và kích thước',
          en: 'Strip compilers and build tools from runtime images to shrink attack surface and size',
        },
      },
      {
        op: 'USER 65532:65532 + --read-only + --cap-drop ALL',
        complexity: 'Least-privilege container runtime',
        note: {
          vi: 'Chạy non-root, drop Linux capabilities và chỉ mount `/tmp` dưới dạng tmpfs',
          en: 'Drop Linux capabilities, run as non-root UID, and mount only `/tmp` writable via tmpfs',
        },
      },
      {
        op: 'docker stats / docker system df -v',
        complexity: 'RAM/CPU & layer disk triage',
        note: {
          vi: 'Phát hiện container rò bộ nhớ, build cache phình to hoặc log không rotation',
          en: 'Spot leaking containers, runaway BuildKit cache, or unrotated JSON log files',
        },
      },
    ],
    snippet: `# syntax=docker/dockerfile:1
FROM node:22-slim AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM gcr.io/distroless/nodejs22-debian12:nonroot AS runtime
WORKDIR /app
COPY --from=builder --chown=nonroot:nonroot /app/dist ./dist
COPY --from=builder --chown=nonroot:nonroot /app/node_modules ./node_modules
USER nonroot
EXPOSE 8080
CMD ["dist/server.js"]`,
    docUrl: 'https://docs.docker.com/build/building/best-practices/',
  },
  {
    id: 'do-tool-k8s-core',
    name: 'Kubernetes & kubectl Operations',
    module: 'Orchestration · Deployments / Probes / Debug',
    summary: {
      vi: 'Quản lý workload trên K8s với probe, resource requests/limits, NetworkPolicy và chẩn đoán nhanh CrashLoopBackOff/OOM.',
      en: 'Operate Kubernetes workloads with probes, resource requests/limits, NetworkPolicies, and rapid CrashLoopBackOff/OOM triage.',
    },
    operations: [
      {
        op: 'kubectl describe pod <pod> + events --sort-by',
        complexity: 'Scheduler, pull & OOM signals',
        note: {
          vi: 'Kiểm tra lý do Pending, ImagePullBackOff, probe fail hoặc exit code 137',
          en: 'Surface Pending reasons, ImagePullBackOff, probe failures, and exit code 137 kills',
        },
      },
      {
        op: 'kubectl logs <pod> -c <ctr> --previous',
        complexity: 'Pre-crash stdout/stderr',
        note: {
          vi: 'Luôn xem log container trước đó (`--previous`) khi pod đang restart loop',
          en: 'Always inspect `--previous` container logs when debugging a restarting pod',
        },
      },
      {
        op: 'kubectl rollout status|undo deploy/<name>',
        complexity: 'Zero-downtime deploy & rollback',
        note: {
          vi: 'Theo dõi tiến độ ReplicaSet mới và quay về revision trước trong vài giây',
          en: 'Track ReplicaSet progression and revert to the previous healthy revision in seconds',
        },
      },
      {
        op: 'kubectl top pods --sort-by=memory',
        complexity: 'Live cgroup metrics-server',
        note: {
          vi: 'So sánh mức dùng thực tế với requests/limits để chặn noisy neighbor OOM',
          en: 'Compare live usage against requests/limits to prevent noisy-neighbor OOM storms',
        },
      },
    ],
    snippet: `# Triage a failing Deployment in < 60 seconds
kubectl get pods -n prod -l app=checkout -o wide
kubectl get events -n prod --sort-by=.lastTimestamp | tail -n 20
kubectl describe pod -n prod <pod-name>
kubectl logs -n prod <pod-name> --previous --tail=100
kubectl rollout history deploy/checkout -n prod
kubectl rollout undo deploy/checkout -n prod`,
    docUrl: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
  },
  {
    id: 'do-tool-helm-gitops',
    name: 'Helm & Argo CD (GitOps)',
    module: 'Delivery · Charts / Drift / Reconciliation',
    summary: {
      vi: 'Đóng gói manifest K8s có tham số bằng Helm và đồng bộ tự động từ Git về cluster bằng Argo CD kèm phát hiện drift.',
      en: 'Package parameterized Kubernetes manifests with Helm and continuously reconcile cluster state from Git using Argo CD.',
    },
    operations: [
      {
        op: 'helm lint && helm template <rel> <chart>',
        complexity: 'Static render before cluster touch',
        note: {
          vi: 'Bắt lỗi indentation, template thiếu biến và render diff ngay trong PR CI',
          en: 'Catch template errors, missing values, and manifest diffs inside pull-request CI',
        },
      },
      {
        op: 'helm upgrade --install --atomic --timeout 5m',
        complexity: 'Auto-rollback on failed release',
        note: {
          vi: 'Tự động quay về release khỏe mạnh nếu pod mới không vượt readiness probe',
          en: 'Automatically roll back the release if new pods fail readiness within the timeout',
        },
      },
      {
        op: 'argocd app diff|sync <app>',
        complexity: 'Git-to-cluster reconciliation',
        note: {
          vi: 'So sánh live cluster với Git và bật selfHeal cẩn trọng với prune',
          en: 'Diff live cluster state against Git and enable `selfHeal` carefully with `prune`',
        },
      },
    ],
    snippet: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: checkout-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/org/platform-gitops.git
    targetRevision: main
    path: charts/checkout
    helm:
      valueFiles: [values-prod.yaml]
  destination:
    server: https://kubernetes.default.svc
    namespace: prod
  syncPolicy:
    automated:
      selfHeal: true
      prune: false   # flip true only after explicit review`,
    docUrl: 'https://argo-cd.readthedocs.io/en/stable/',
  },
  {
    id: 'do-tool-gh-actions',
    name: 'GitHub Actions & OIDC CI/CD',
    module: 'CI/CD · Pipelines / Caching / Keyless Auth',
    summary: {
      vi: 'Thiết kế workflow CI/CD nhanh, tối thiểu quyền (`permissions`), không lưu AWS key tĩnh nhờ OIDC và hỗ trợ canary rollback.',
      en: 'Build fast, least-privilege CI/CD pipelines with dependency/layer caching, keyless AWS OIDC auth, and safe rollout gates.',
    },
    operations: [
      {
        op: 'permissions: { id-token: write, contents: read }',
        complexity: 'Least-privilege GITHUB_TOKEN + OIDC',
        note: {
          vi: 'Cấp quyền tối thiểu theo từng job thay vì dùng token read/write toàn repo',
          en: 'Scope token permissions per job instead of granting repo-wide write access',
        },
      },
      {
        op: 'concurrency: { group: ..., cancel-in-progress }',
        complexity: 'Prevent duplicate deploys',
        note: {
          vi: 'Hủy run PR cũ; giữ `cancel-in-progress: false` cho job deploy production',
          en: 'Cancel stale PR checks while setting `cancel-in-progress: false` on prod deploys',
        },
      },
      {
        op: 'Pin action SHA + environment approval',
        complexity: 'Supply-chain & release safety',
        note: {
          vi: 'Pin third-party action theo commit SHA đầy đủ để tránh tag hijacking',
          en: 'Pin third-party actions to full commit SHAs to defend against tag hijacking',
        },
      },
    ],
    snippet: `name: deploy-prod
on:
  push:
    branches: [main]
permissions:
  id-token: write
  contents: read
concurrency:
  group: prod-deploy
  cancel-in-progress: false
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@<pinned-40-char-sha>
      - uses: aws-actions/configure-aws-credentials@<pinned-40-char-sha>
        with:
          role-to-assume: arn:aws:iam::123456789012:role/gha-deployer
          aws-region: ap-southeast-1
      - run: ./scripts/deploy-canary.sh "\${{ github.sha }}"`,
    docUrl: 'https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/about-security-hardening-with-openid-connect',
  },
  {
    id: 'do-tool-terraform',
    name: 'Terraform & Remote State IaC',
    module: 'IaC · HCL / S3 Backend / Locking',
    summary: {
      vi: 'Khai báo hạ tầng lặp lại được bằng module pin phiên bản, khóa state từ xa, kiểm tra drift và review plan trước khi apply.',
      en: 'Provision reproducible infrastructure with pinned modules, locked remote state, drift checks, and PR-reviewed execution plans.',
    },
    operations: [
      {
        op: 'terraform init -backend=true && validate',
        complexity: 'Lockfile & syntax verification',
        note: {
          vi: 'Commit `.terraform.lock.hcl` để cố định checksum provider giữa dev và CI',
          en: 'Commit `.terraform.lock.hcl` to pin exact provider checksums across dev and CI',
        },
      },
      {
        op: 'terraform plan -out=tfplan && show tfplan',
        complexity: 'Deterministic change preview',
        note: {
          vi: 'Chú ý dấu `-/+` (destroy & recreate) trên DB/VPC trước khi bấm apply',
          en: 'Scrutinize `-/+` (destroy/replace) actions on stateful DB or VPC resources before apply',
        },
      },
      {
        op: 'terraform state list|mv + moved {} block',
        complexity: 'Zero-downtime refactor',
        note: {
          vi: 'Dùng `moved` block trong code thay vì sửa state tay để không phá tài nguyên sống',
          en: 'Prefer declarative `moved` blocks over manual state surgery during refactors',
        },
      },
      {
        op: 'terraform force-unlock <LOCK_ID>',
        complexity: 'Emergency recovery only',
        note: {
          vi: 'Chỉ mở khóa sau khi chắc chắn không còn pipeline apply nào đang chạy song song',
          en: 'Only force-unlock after verifying no concurrent CI apply process is still running',
        },
      },
    ],
    snippet: `terraform {
  required_version = ">= 1.9"
  backend "s3" {
    bucket       = "org-tfstate-prod"
    key          = "network/vpc.tfstate"
    region       = "ap-southeast-1"
    encrypt      = true
    use_lockfile = true   # native S3 locking (or dynamodb_table on older TF)
  }
}

moved {
  from = aws_subnet.app_a
  to   = module.vpc.aws_subnet.private[0]
}`,
    docUrl: 'https://developer.hashicorp.com/terraform/language/state',
  },
  {
    id: 'do-tool-ansible-packer',
    name: 'Ansible & Packer (Golden Images)',
    module: 'Config & Images · Playbooks / Roles / AMI',
    summary: {
      vi: 'Tạo golden AMI bất biến bằng Packer để khởi động nhanh và cấu hình OS/dịch vụ idempotent bằng role Ansible.',
      en: 'Bake immutable golden AMIs with Packer for fast auto-scaling and apply idempotent host hardening via Ansible roles.',
    },
    operations: [
      {
        op: 'ansible-playbook site.yml --check --diff',
        complexity: 'Dry-run drift inspection',
        note: {
          vi: 'Xem trước thay đổi file/dịch vụ; đảm bảo chạy lần 2 báo `changed=0`',
          en: 'Preview config diffs before mutating hosts; verify second run reports `changed=0`',
        },
      },
      {
        op: 'ansible-vault edit group_vars/prod/vault.yml',
        complexity: 'Encrypted repo secrets',
        note: {
          vi: 'Không bao giờ commit plaintext password/key vào inventory hoặc role vars',
          en: 'Never commit plaintext credentials into inventory files or role variable defaults',
        },
      },
      {
        op: 'packer init . && packer build -var-file=prod.pkrvars.hcl .',
        complexity: 'Immutable golden AMI build',
        note: {
          vi: 'Nướng sẵn gói bảo mật, agent OTel và CIS baseline rồi thay instance theo đợt',
          en: 'Pre-bake security patches, OTel agents, and CIS baselines, then roll fleets immutably',
        },
      },
    ],
    snippet: `# Idempotent Ansible task with handler notification
- name: Render hardened sshd config
  ansible.builtin.template:
    src: sshd_config.j2
    dest: /etc/ssh/sshd_config
    owner: root
    group: root
    mode: "0600"
    validate: "/usr/sbin/sshd -t -f %s"
  notify: Reload sshd

handlers:
  - name: Reload sshd
    ansible.builtin.service:
      name: sshd
      state: reloaded`,
    docUrl: 'https://docs.ansible.com/',
  },
  {
    id: 'do-tool-aws-core',
    name: 'AWS CLI, IAM, VPC & FinOps',
    module: 'Cloud · IAM / Multi-AZ VPC / Cost Controls',
    summary: {
      vi: 'Quản trị danh tính quyền tối thiểu, kiểm tra định tuyến subnet/NAT/SG và giám sát chi phí egress/tài nguyên nhàn rỗi trên AWS.',
      en: 'Manage least-privilege IAM roles, debug VPC subnet/NAT/SG routing, and control egress and idle-resource costs on AWS.',
    },
    operations: [
      {
        op: 'aws sts get-caller-identity',
        complexity: 'Verify active IAM role/account',
        note: {
          vi: 'Luôn chạy đầu tiên trước thao tác phá hủy để chắc chắn đang ở đúng account',
          en: 'Run before any mutating command to confirm the active AWS account and role ARN',
        },
      },
      {
        op: 'aws ec2 describe-route-tables|security-groups',
        complexity: 'Private subnet reachability',
        note: {
          vi: 'Lần theo đường đi Private Subnet → NAT GW → IGW khi instance không kéo được image',
          en: 'Trace Private Subnet → NAT GW → IGW routes when workloads fail outbound calls',
        },
      },
      {
        op: 'Gateway VPC Endpoint (S3 / DynamoDB)',
        complexity: '$0/GB vs ~$0.045/GB NAT processing',
        note: {
          vi: 'Định tuyến traffic S3/DynamoDB nội bộ để triệt tiêu hóa đơn NAT Gateway tăng vọt',
          en: 'Bypass NAT Gateway charges for S3 and DynamoDB traffic at zero per-GB data cost',
        },
      },
    ],
    snippet: `# Confirm identity & audit public security groups
aws sts get-caller-identity
aws ec2 describe-security-groups \\
  --filters Name=ip-permission.cidr,Values=0.0.0.0/0 \\
  --query "SecurityGroups[].{Id:GroupId,Name:GroupName,Ports:IpPermissions[].FromPort}" \\
  --output table

# Check last 30 days EC2/NAT spend by service
aws ce get-cost-and-usage --time-period Start=2027-06-01,End=2027-07-01 \\
  --granularity MONTHLY --metrics UnblendedCost \\
  --group-by Type=DIMENSION,Key=SERVICE`,
    docUrl: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
  },
  {
    id: 'do-tool-otel-prom',
    name: 'Prometheus, PromQL & OpenTelemetry',
    module: 'Observability · Metrics / Logs / Traces',
    summary: {
      vi: 'Theo dõi 4 Golden Signals (latency, traffic, errors, saturation), liên kết log/trace bằng correlation ID và kiểm soát cardinality.',
      en: 'Track the Four Golden Signals (latency, traffic, errors, saturation), correlate logs with trace IDs, and guard label cardinality.',
    },
    operations: [
      {
        op: 'histogram_quantile(0.99, sum by (le) (rate(..._bucket[5m])))',
        complexity: 'Accurate cluster-wide p99',
        note: {
          vi: 'Luôn `sum by (le)` trước khi tính quantile — cấm lấy trung bình các p99',
          en: 'Always `sum by (le)` before computing quantiles — never average pre-computed p99s',
        },
      },
      {
        op: 'Avoid high-cardinality labels (user_id, request_id)',
        complexity: 'Memory safety in TSDB',
        note: {
          vi: 'Đưa ID có số lượng vô hạn vào trace/log, giữ label metric dưới tập giá trị hữu hạn',
          en: 'Put unbounded IDs in traces and structured logs; keep metric labels low-cardinality',
        },
      },
      {
        op: 'OTel traceparent header propagation',
        complexity: 'W3C distributed context',
        note: {
          vi: 'Xuyên suốt API gateway → service → queue để truy lỗi chậm trong vài giây',
          en: 'Propagate trace context across gateways, services, and queues for instant root cause',
        },
      },
    ],
    snippet: `# p99 HTTP latency & 5xx error ratio (5-minute rolling window)
histogram_quantile(
  0.99,
  sum by (le, route) (rate(http_server_request_duration_seconds_bucket[5m]))
)

sum(rate(http_requests_total{status=~"5.."}[5m]))
  /
sum(rate(http_requests_total[5m]))`,
    docUrl: 'https://prometheus.io/docs/introduction/overview/',
  },
  {
    id: 'do-tool-sre-slo',
    name: 'SLOs, Burn-Rate Alerts & Incident Drills',
    module: 'SRE · Error Budgets / Multi-Window / Postmortem',
    summary: {
      vi: 'Chuyển từ alert theo CPU sang alert theo tốc độ đốt error budget, tổ chức ứng phó IC/Comms/Scribe và viết postmortem không đổ lỗi.',
      en: 'Alert on user-facing error-budget burn instead of raw CPU, run IC/Comms/Scribe incident response, and write blameless postmortems.',
    },
    operations: [
      {
        op: 'Error Budget = (1 - SLO) × window',
        complexity: '99.9% → 43.2m / 30d',
        note: {
          vi: 'Đo bằng số event lỗi/tổng event tốt để cả dev lẫn ops thống nhất tốc độ release',
          en: 'Quantify allowed failure ratio so product and ops align on release pace vs reliability',
        },
      },
      {
        op: 'Fast burn 14.4× (1h & 5m) → Page',
        complexity: 'Consumes 2% budget in 1h',
        note: {
          vi: 'Hai cửa sổ (dài + ngắn) giúp phát hiện nhanh và tự tắt cảnh báo khi lỗi hết',
          en: 'Paired long/short windows alert fast on real outages and reset quickly after recovery',
        },
      },
      {
        op: 'Slow burn 6× (6h & 30m) → Page / 3× → Ticket',
        complexity: 'Catches gradual leaks',
        note: {
          vi: 'Giảm alert fatigue bằng cách phân tầng page khẩn cấp và ticket giờ hành chính',
          en: 'Slash alert fatigue by separating paging events from business-hours tickets',
        },
      },
    ],
    snippet: `# Google SRE multi-window fast-burn alert rule (Prometheus)
- alert: CheckoutErrorBudgetFastBurn
  expr: |
    (
      job:http_error_ratio:rate5m{job="checkout"} > (14.4 * 0.001)
      and
      job:http_error_ratio:rate1h{job="checkout"} > (14.4 * 0.001)
    )
  labels:
    severity: page
  annotations:
    summary: "Checkout burning >14.4x error budget (2% in 1h)"
    runbook: "https://runbooks.internal/checkout/slo-burn"`,
    docUrl: 'https://sre.google/workbook/alerting-on-slos/',
  },
  {
    id: 'do-tool-devsecops',
    name: 'Trivy, Cosign, OPA & Vault',
    module: 'DevSecOps · SBOM / Signing / Secrets',
    summary: {
      vi: 'Quét lỗ hổng image & IaC trong CI, ký image bằng Cosign (SLSA), chặn manifest sai chính sách bằng OPA và xoay vòng secret tự động.',
      en: 'Scan images and IaC in CI, generate SBOMs and Cosign signatures, enforce OPA admission rules, and rotate secrets dynamically.',
    },
    operations: [
      {
        op: 'trivy image --severity HIGH,CRITICAL --exit-code 1',
        complexity: 'CI gate for container CVEs',
        note: {
          vi: 'Thêm `--ignore-unfixed` tạm thời để tập trung vá CVE đã có bản sửa thực tế',
          en: 'Fail CI on actionable HIGH/CRITICAL CVEs while tracking unfixed findings separately',
        },
      },
      {
        op: 'trivy config ./infra && trivy fs --scanners secret .',
        complexity: 'IaC misconfig & secret leak scan',
        note: {
          vi: 'Chặn S3 public, SG mở 0.0.0.0/0 và API key bị dính nhầm vào Git commit',
          en: 'Block public buckets, open security groups, and accidentally committed credentials',
        },
      },
      {
        op: 'cosign sign --yes <image@sha256:digest>',
        complexity: 'Keyless Sigstore / SLSA proof',
        note: {
          vi: 'Luôn ký và deploy theo digest bất biến thay vì tag `:latest` có thể bị ghi đè',
          en: 'Always sign and deploy immutable digests rather than mutable `:latest` tags',
        },
      },
      {
        op: 'vault kv get / dynamic DB lease',
        complexity: 'Short-lived rotated creds',
        note: {
          vi: 'Thay password tĩnh dùng chung bằng chứng thực ngắn hạn tự thu hồi khi hết TTL',
          en: 'Replace static shared credentials with short-lived leases revoked automatically at TTL',
        },
      },
    ],
    snippet: `# Scan, generate SBOM, and sign an immutable image digest in CI
DIGEST="$(docker buildx build --push -q -t ghcr.io/org/api:\${GITHUB_SHA} . --iidfile /dev/null && \\
  crane digest ghcr.io/org/api:\${GITHUB_SHA})"

trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "ghcr.io/org/api@\${DIGEST}"
trivy image --format cyclonedx --output sbom.cdx.json "ghcr.io/org/api@\${DIGEST}"
cosign sign --yes "ghcr.io/org/api@\${DIGEST}"`,
    docUrl: 'https://trivy.dev/docs/latest/',
  },
];

export const DEVOPS_QUICK_REF: UnifiedQuickRefRow[] = [
  {
    constraint: 'DORA Elite · Deploy Frequency',
    maxComplexity: 'On-demand (multiple / day)',
    typicalPattern: {
      vi: 'Trunk-based, CI nhanh, feature flags và rollout tự động',
      en: 'Trunk-based dev, fast CI, feature flags, automated rollouts',
    },
  },
  {
    constraint: 'DORA Elite · Lead / CFR / MTTR',
    maxComplexity: '< 1h lead · ≤ 5% CFR · < 1h MTTR',
    typicalPattern: {
      vi: 'Batch nhỏ, canary có auto-rollback và runbook sẵn sàng',
      en: 'Small batches, automated canary rollbacks, tested runbooks',
    },
  },
  {
    constraint: 'SLO 99.9% (Three Nines)',
    maxComplexity: '43.2 min / 30d · 8.76h / yr',
    typicalPattern: {
      vi: 'Mặc định thực tế cho hầu hết API sản phẩm B2B/B2C',
      en: 'Pragmatic default for most customer-facing APIs',
    },
  },
  {
    constraint: 'SLO 99.95% Error Budget',
    maxComplexity: '21.6 min / 30d · 4.38h / yr',
    typicalPattern: {
      vi: 'Yêu cầu Multi-AZ tự failover và diễn tập backup định kỳ',
      en: 'Requires Multi-AZ auto-failover and tested restore drills',
    },
  },
  {
    constraint: 'SLO 99.99% (Four Nines)',
    maxComplexity: '4.32 min / 30d · 52.6m / yr',
    typicalPattern: {
      vi: 'Đa vùng chủ động, canary chặt và cô lập blast radius',
      en: 'Active-active multi-region, tight canaries, cell isolation',
    },
  },
  {
    constraint: 'SRE Burn Rate · Fast Page',
    maxComplexity: '14.4× (1h & 5m) = 2% in 1h',
    typicalPattern: {
      vi: 'Đánh thức on-call ngay khi sự cố đốt ngân sách nhanh',
      en: 'Immediate page for severe outages burning budget fast',
    },
  },
  {
    constraint: 'SRE Burn Rate · Slow Page',
    maxComplexity: '6× (6h & 30m) = 5% in 6h',
    typicalPattern: {
      vi: 'Bắt suy giảm kéo dài mà cửa sổ ngắn dễ bỏ sót',
      en: 'Catches sustained degradation missed by short spike alerts',
    },
  },
  {
    constraint: 'K8s Exit Code 137',
    maxComplexity: 'SIGKILL (128 + 9) · OOMKilled',
    typicalPattern: {
      vi: 'Vượt memory limit cgroup hoặc node áp lực RAM; kiểm tra leak/requests',
      en: 'Hit cgroup memory limit or host OOM; inspect leaks and limits',
    },
  },
  {
    constraint: 'K8s Exit Code 143 / 126 / 127',
    maxComplexity: 'SIGTERM · perm denied · cmd not found',
    typicalPattern: {
      vi: '143: drain graceful khi terminate; 126/127: lỗi chmod hoặc PATH entrypoint',
      en: '143: normal graceful stop; 126/127: bad chmod or missing binary',
    },
  },
  {
    constraint: 'Container Image Footprint',
    maxComplexity: 'Distroless ~20–50 MB vs Full 500 MB+',
    typicalPattern: {
      vi: 'Alpine ~5–15 MB · Slim ~80–180 MB; ít package giúp pull nhanh và giảm CVE',
      en: 'Alpine ~5–15 MB · Slim ~80–180 MB; fewer packages speed pulls & cut CVEs',
    },
  },
  {
    constraint: 'Terraform State & Blast Radius',
    maxComplexity: '1 state / env × layer (network/app/data)',
    typicalPattern: {
      vi: 'Remote S3 + lock ngăn ghi đè; tách state để tránh lỗi lan rộng',
      en: 'Locked remote S3 state prevents corruption; layered states limit blast radius',
    },
  },
  {
    constraint: 'TLS 1.3 Handshake & Keep-Alive',
    maxComplexity: '1-RTT (0-RTT resumed) vs TLS 1.2 2-RTT',
    typicalPattern: {
      vi: 'Bật HTTP keep-alive & upstream pool để tránh lặp bắt tay TLS',
      en: 'Enable HTTP keep-alive and upstream pooling to amortize handshakes',
    },
  },
  {
    constraint: 'Linux fd / Inode / ulimit',
    maxComplexity: 'Alert > 80% · nofile ≥ 65536 (edge)',
    typicalPattern: {
      vi: 'Nginx/DB hết `nofile` gây lỗi Accept; cạn inode dù `df -h` còn trống',
      en: 'Proxies/DBs hit `nofile` limits; small files exhaust inodes before disk bytes',
    },
  },
  {
    constraint: 'DR Tiers · RTO / RPO',
    maxComplexity: 'Backup hrs · Pilot 10–30m · Warm <5m · A-A ~0',
    typicalPattern: {
      vi: 'Chọn tầng theo thiệt hại downtime vs chi phí nhân bản liên tục',
      en: 'Match tier to downtime cost vs continuous replication expense',
    },
  },
  {
    constraint: 'Prometheus Label Cardinality',
    maxComplexity: '< 10k active series / job guideline',
    typicalPattern: {
      vi: 'Cấm đưa `user_id`, IP, URL thô vào label; đặt `route` template chuẩn hóa',
      en: 'Never label by `user_id`, IP, or raw URL; normalize route templates',
    },
  },
];
