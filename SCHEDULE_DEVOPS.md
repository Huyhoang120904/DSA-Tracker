# Cadence DevOps — Lộ trình 15 Tuần Thực chiến

- **Khoảng ngày:** T2, 28 Th6, 2027 → CN, 10 Th10, 2027
- **Khung giờ T2–T6 (phù hợp làm 9–6):** 8:00 PM – 9:00 PM (60 phút)
- **Khung giờ Cuối tuần:** 9:00 AM – 11:30 AM (150 phút)
- **Tiến độ:** 0 / 105 bài đã làm

> **Quy tắc chống quên:** Hẹn giờ 30 phút tự nghĩ → **Xanh** (Thành thạo), **Vàng** (làm lại +3 ngày), **Đỏ** (làm lại +3 & +7 ngày). Luôn ghi 1 dòng dấu hiệu Pattern cho mọi bài Vàng/Đỏ.

## Tuần 1: Linux Internals & Vận hành Shell: Quyền hạn, Tiến trình, systemd & Tài nguyên (2027-06-28 → 2027-07-04)

_Nắm vững ACL, tín hiệu POSIX, OOM killer, unit systemd có sandbox, pipeline xử lý log và chẩn đoán đĩa/inode/fd trong 60 giây đầu._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-06-28 | T2 | Tối (T2–T6) | [Users, Least-Privilege Groups, SGID & POSIX ACLs](https://man7.org/linux/man-pages/index.html) | drill | Easy | 30m | Least-Privilege POSIX | Chưa làm |  |
| [ ] | 2027-06-29 | T3 | Tối (T2–T6) | [Processes, POSIX Signals, Zombies & OOM Score Inspection](https://man7.org/linux/man-pages/index.html) | drill | Easy | 30m | POSIX Signal Handling | Chưa làm |  |
| [ ] | 2027-06-30 | T4 | Tối (T2–T6) | [Author & Query a Sandboxed systemd Service Unit](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html) | lab | Medium | 35m | systemd Sandboxing | Chưa làm |  |
| [ ] | 2027-07-01 | T5 | Tối (T2–T6) | [Log Triage Pipelines with awk, sed & jq](https://www.gnu.org/software/bash/manual/bash.html) | drill | Easy | 30m | Structured Log Triage | Chưa làm |  |
| [ ] | 2027-07-02 | T6 | Tối (T2–T6) | [Disk Usage, Inode Exhaustion, Mounts & lsof Audit](https://www.brendangregg.com/linuxperf.html) | lab | Medium | 35m | Fd & Inode Hygiene | Chưa làm |  |
| [ ] | 2027-07-03 | T7 | T7 (Ôn + Drill) | [Saturday Drill: 60-Second Linux Performance Triage](https://www.brendangregg.com/linuxperf.html) | drill | Medium | 30m | USE Method Triage | Chưa làm |  |
| [ ] | 2027-07-04 | CN | CN (Lab + Postmortem) | [Sunday Lab: Harden & Service-Manage a Production-Style Daemon](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html) | lab | Medium | 55m | systemd Sandboxing | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Sự cố cạn kiệt Inode & File Descriptor dù ổ đĩa còn 40% trống (~20 phút)

## Tuần 2: Mạng máy tính, DNS, TLS & Reverse Proxy (Nginx / Failover) (2027-07-05 → 2027-07-11)

_Hiểu sâu phân giải DNS/TTL, vòng đời socket TCP (`TIME_WAIT`), chuỗi chứng chỉ TLS 1.3, rate limiting trên Nginx và failover L4/L7._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-07-05 | T2 | Tối (T2–T6) | [DNS Records, Authoritative Traces & TTL Cutover Audit](https://www.cloudflare.com/learning/dns/what-is-dns/) | drill | Easy | 30m | DNS Resolution & TTL | Chưa làm |  |
| [ ] | 2027-07-06 | T3 | Tối (T2–T6) | [TCP Socket States, Ephemeral Ports & TIME_WAIT Inspection](https://man7.org/linux/man-pages/index.html) | drill | Medium | 30m | TCP State Hygiene | Chưa làm |  |
| [ ] | 2027-07-07 | T4 | Tối (T2–T6) | [TLS 1.3 Inspection & Local X.509 Certificate Chain Lab](https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security) | lab | Medium | 35m | TLS 1.3 Chain Verification | Chưa làm |  |
| [ ] | 2027-07-08 | T5 | Tối (T2–T6) | [Nginx Reverse Proxy, Forwarded Headers & Rate Limiting](https://nginx.org/en/docs/) | lab | Medium | 35m | L7 Reverse Proxy & Failover | Chưa làm |  |
| [ ] | 2027-07-09 | T6 | Tối (T2–T6) | [L4/L7 Health Checks & Upstream Failover Behavior](https://docs.haproxy.org/) | lab | Medium | 35m | L7 Reverse Proxy & Failover | Chưa làm |  |
| [ ] | 2027-07-10 | T7 | T7 (Ôn + Drill) | [Saturday Drill: Packet Capture (`tcpdump`) & TLS Handshake Debug](https://www.wireshark.org/docs/) | drill | Medium | 30m | TLS 1.3 Chain Verification | Chưa làm |  |
| [ ] | 2027-07-11 | CN | CN (Lab + Postmortem) | [Sunday Lab: Nginx TLS Termination + Blue/Green Upstream Switch](https://nginx.org/en/docs/) | lab | Hard | 55m | L7 Reverse Proxy & Failover | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Chuỗi sự cố sập toàn bộ API vì chứng chỉ TLS hết hạn & thiếu Intermediate CA (~20 phút)

## Tuần 3: Quy trình Git & Kỹ thuật Release: Trunk-Based, Rebase/Bisect, Hooks & SemVer (2027-07-12 → 2027-07-18)

_Quản trị nhánh sạch sẽ, tìm commit lỗi tự động bằng `git bisect`, chuẩn hóa Conventional Commits/SemVer, bảo vệ `main` và revert production an toàn._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-07-12 | T2 | Tối (T2–T6) | [Trunk-Based Workflow vs GitFlow Simulation](https://trunkbaseddevelopment.com/) | drill | Easy | 25m | Trunk-Based Delivery | Chưa làm |  |
| [ ] | 2027-07-13 | T3 | Tối (T2–T6) | [Interactive Rebase Hygiene & Automated git bisect](https://git-scm.com/book/en/v2) | drill | Medium | 30m | Safe History Operations | Chưa làm |  |
| [ ] | 2027-07-14 | T4 | Tối (T2–T6) | [Shareable Git Hooks: Conventional Commits & Secret Guard](https://www.conventionalcommits.org/en/v1.0.0/) | lab | Easy | 35m | Automated Release Tagging | Chưa làm |  |
| [ ] | 2027-07-15 | T5 | Tối (T2–T6) | [SemVer Release Tagging & Automated Changelog Generation](https://semver.org/) | lab | Easy | 30m | Automated Release Tagging | Chưa làm |  |
| [ ] | 2027-07-16 | T6 | Tối (T2–T6) | [CODEOWNERS, Protected Branches & Monorepo Hygiene](https://docs.github.com/en/actions) | lab | Medium | 35m | Branch Protection & Rollback | Chưa làm |  |
| [ ] | 2027-07-17 | T7 | T7 (Ôn + Drill) | [Saturday Incident: Safely Revert a Bad Production Merge](https://git-scm.com/book/en/v2) | incident | Medium | 30m | Branch Protection & Rollback | Chưa làm |  |
| [ ] | 2027-07-18 | CN | CN (Lab + Postmortem) | [Sunday Lab: Automated Release Tagging & Hotfix Branch Workflow](https://git-scm.com/book/en/v2) | lab | Medium | 50m | Automated Release Tagging | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Runbook):** Runbook: Quy trình Revert khẩn cấp Merge Commit lỗi trên Production & Hotfix (~18 phút)

## Tuần 4: Scripting & Tự động hóa Idempotent: Strict Bash, ShellCheck, Python CLI & Timers (2027-07-19 → 2027-07-25)

_Viết automation chạy lại nhiều lần không hỏng (`flock`, atomic writes), bắt lỗi sớm với ShellCheck, nâng cấp sang Python `argparse` và thay cron mù bằng systemd timers._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-07-19 | T2 | Tối (T2–T6) | [Strict Bash (`set -euo pipefail`), Cleanup Traps & Error Reporting](https://www.gnu.org/software/bash/manual/bash.html) | drill | Easy | 30m | Strict Bash & Traps | Chưa làm |  |
| [ ] | 2027-07-20 | T3 | Tối (T2–T6) | [ShellCheck Static Analysis & Quoting Bug Hunt](https://www.shellcheck.net/) | drill | Easy | 30m | Strict Bash & Traps | Chưa làm |  |
| [ ] | 2027-07-21 | T4 | Tối (T2–T6) | [Idempotent Scripts, `flock` Concurrency Locks & Atomic Writes](https://man7.org/linux/man-pages/index.html) | lab | Medium | 35m | Idempotency & Locking | Chưa làm |  |
| [ ] | 2027-07-22 | T5 | Tối (T2–T6) | [Production Python CLI: argparse, Retries, Logging & Exit Codes](https://docs.python.org/3/library/argparse.html) | lab | Medium | 40m | Python CLI Design | Chưa làm |  |
| [ ] | 2027-07-23 | T6 | Tối (T2–T6) | [Replace Bare Cron with `systemd` Timers & Freshness Metrics](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html) | lab | Medium | 35m | Scheduled Job Hygiene | Chưa làm |  |
| [ ] | 2027-07-24 | T7 | T7 (Ôn + Drill) | [Saturday Incident: Stop a Runaway Cron Job Storm](https://man7.org/linux/man-pages/index.html) | incident | Medium | 30m | Scheduled Job Hygiene | Chưa làm |  |
| [ ] | 2027-07-25 | CN | CN (Lab + Postmortem) | [Sunday Lab: Idempotent Backup & Verified Restore CLI Tool](https://docs.python.org/3/library/argparse.html) | lab | Hard | 55m | Idempotency & Locking | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Runbook):** Runbook: Vệ sinh Scheduled Job An toàn — Ngăn Bão Cron Chồng Lấn (~20 phút)

## Tuần 5: Containers & Docker Hardening: Multi-Stage, Cache, Non-Root & Compose (2027-07-26 → 2027-08-01)

_Xây dựng container image gọn nhẹ bằng multi-stage và distroless, tối ưu layer cache, khóa quyền non-root/read-only/capabilities, quét CVE và bảo vệ ổ đĩa host._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-07-26 | T2 | Tối (T2–T6) | [Multi-Stage Dockerfile: Shrink a Service Image 5×+](https://docs.docker.com/build/building/multi-stage/) | lab | Easy | 35m | Multi-Stage Builds | Chưa làm |  |
| [ ] | 2027-07-27 | T3 | Tối (T2–T6) | [Layer Cache Ordering & Strict `.dockerignore` Hygiene](https://docs.docker.com/build/building/best-practices/) | drill | Easy | 25m | Layer Cache & Context | Chưa làm |  |
| [ ] | 2027-07-28 | T4 | Tối (T2–T6) | [Hardening Runtime: Non-Root, Read-Only FS & Drop Capabilities](https://docs.docker.com/build/building/best-practices/) | lab | Medium | 35m | Least-Privilege Runtime | Chưa làm |  |
| [ ] | 2027-07-29 | T5 | Tối (T2–T6) | [Distroless vs Alpine vs Slim Sizing & Trivy CVE Scan](https://trivy.dev/docs/latest/) | lab | Medium | 35m | Multi-Stage Builds | Chưa làm |  |
| [ ] | 2027-07-30 | T6 | Tối (T2–T6) | [Docker Compose Networking, Healthchecks & Log Rotation](https://docs.docker.com/compose/) | lab | Medium | 35m | Compose Health & Logs | Chưa làm |  |
| [ ] | 2027-07-31 | T7 | T7 (Ôn + Drill) | [Saturday Incident: Container Crash Loop & Disk Bloat Triage](https://docs.docker.com/engine/reference/commandline/system_df/) | incident | Medium | 30m | Compose Health & Logs | Chưa làm |  |
| [ ] | 2027-08-01 | CN | CN (Lab + Postmortem) | [Sunday Lab: Production-Hardened API + Worker Compose Stack](https://docs.docker.com/compose/) | lab | Hard | 55m | Least-Privilege Runtime | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Log Container Không Giới Hạn Làm Đầy 100% Root Disk & Đánh Sập Node (~20 phút)

## Tuần 6: Kubernetes Lõi: Workloads, Probes, Services, Ingress & Tài nguyên (2027-08-02 → 2027-08-08)

_Triển khai ứng dụng stateless an toàn với Deployment, tách biệt 3 loại probe, định tuyến Service/CoreDNS/Ingress và giới hạn CPU/RAM tránh OOM._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-08-02 | T2 | Tối (T2–T6) | [Drill: Deployments, ReplicaSets & Safe Rolling Updates](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) | drill | Easy | 30m | Declarative Reconciliation | Chưa làm |  |
| [ ] | 2027-08-03 | T3 | Tối (T2–T6) | [Drill: Startup, Readiness & Liveness Probes in Practice](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/) | drill | Medium | 30m | Probe Separation | Chưa làm |  |
| [ ] | 2027-08-04 | T4 | Tối (T2–T6) | [Drill: ClusterIP, NodePort & CoreDNS Service Discovery](https://kubernetes.io/docs/concepts/services-networking/service/) | drill | Easy | 30m | Service Discovery | Chưa làm |  |
| [ ] | 2027-08-05 | T5 | Tối (T2–T6) | [Lab: Ingress Routing & TLS Termination on kind](https://kubernetes.io/docs/concepts/services-networking/ingress/) | lab | Medium | 35m | Service Discovery | Chưa làm |  |
| [ ] | 2027-08-06 | T6 | Tối (T2–T6) | [Lab: ConfigMaps, Secrets, Requests/Limits & LimitRange](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/) | lab | Medium | 35m | Resource QoS | Chưa làm |  |
| [ ] | 2027-08-07 | T7 | T7 (Ôn + Drill) | [Incident: Triage CrashLoopBackOff & ImagePullBackOff](https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/) | incident | Medium | 30m | Declarative Reconciliation | Chưa làm |  |
| [ ] | 2027-08-08 | CN | CN (Lab + Postmortem) | [Lab: Deploy a 2-Tier App on kind with Probes, Secrets & Ingress](https://kind.sigs.k8s.io/docs/user/quick-start/) | lab | Hard | 55m | Declarative Reconciliation | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Thiếu resource limits gây OOMKill dây chuyền (Noisy Neighbor) (~25 phút)

## Tuần 7: Kubernetes Production, Helm & GitOps với Argo CD (2027-08-09 → 2027-08-15)

_Gia cố độ sẵn sàng bằng HPA/PDB/topology spread, bảo mật zero-trust RBAC/NetworkPolicy, đóng gói Helm chart và tự động reconcile bằng Argo CD._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-08-09 | T2 | Tối (T2–T6) | [Lab: HPA, PodDisruptionBudget & Topology Spread Constraints](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/) | lab | Medium | 35m | Disruption Resilience | Chưa làm |  |
| [ ] | 2027-08-10 | T3 | Tối (T2–T6) | [Lab: Least-Privilege RBAC & Default-Deny NetworkPolicies](https://kubernetes.io/docs/concepts/services-networking/network-policies/) | lab | Medium | 35m | Zero-Trust RBAC & NetPol | Chưa làm |  |
| [ ] | 2027-08-11 | T4 | Tối (T2–T6) | [Lab: StatefulSets, PVCs & Retention Verification](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/) | lab | Medium | 35m | Disruption Resilience | Chưa làm |  |
| [ ] | 2027-08-12 | T5 | Tối (T2–T6) | [Lab: Package & Lint a Reusable Helm Chart with Env Values](https://helm.sh/docs/chart_template_guide/getting_started/) | lab | Medium | 35m | Parameterized Packaging | Chưa làm |  |
| [ ] | 2027-08-13 | T6 | Tối (T2–T6) | [Lab: Argo CD GitOps Sync, Drift Detection & Safe Pruning](https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/) | lab | Medium | 35m | Pull-Based GitOps | Chưa làm |  |
| [ ] | 2027-08-14 | T7 | T7 (Ôn + Drill) | [Incident: Debug Stuck Rollout, Failing PDB & OutOfSync Loop](https://kubernetes.io/docs/tasks/run-application/configure-pdb/) | incident | Hard | 35m | Disruption Resilience | Chưa làm |  |
| [ ] | 2027-08-15 | CN | CN (Lab + Postmortem) | [Lab: End-to-End Helm Chart + Argo CD Sync & Git-Revert Rollback](https://argo-cd.readthedocs.io/en/stable/getting_started/) | lab | Hard | 55m | Pull-Based GitOps | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: GitOps drift & tự động prune xóa nhầm namespace production (~25 phút)

## Tuần 8: CI/CD Pipelines, Keyless OIDC, Canary & Chỉ số DORA (2027-08-16 → 2027-08-22)

_Xây pipeline GitHub Actions nhanh và tối thiểu quyền, xác thực AWS không khóa tĩnh bằng OIDC, quảng bá artifact bất biến và đo tốc độ/ổn định theo DORA._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-08-16 | T2 | Tối (T2–T6) | [Drill: GitHub Actions Matrix & Reusable CI Workflow](https://docs.github.com/en/actions/sharing-automations/reusing-workflows) | drill | Easy | 30m | Build-Once Promote-Many | Chưa làm |  |
| [ ] | 2027-08-17 | T3 | Tối (T2–T6) | [Drill: Dependency & Docker BuildKit Layer Caching in CI](https://docs.docker.com/build/ci/github-actions/cache/) | drill | Easy | 30m | Build-Once Promote-Many | Chưa làm |  |
| [ ] | 2027-08-18 | T4 | Tối (T2–T6) | [Lab: Immutable Artifact Promotion & Environment Approvals](https://docs.github.com/en/actions/deployment/targeting-different-environments/using-environments-for-deployment) | lab | Medium | 35m | Build-Once Promote-Many | Chưa làm |  |
| [ ] | 2027-08-19 | T5 | Tối (T2–T6) | [Lab: Keyless AWS OIDC Federation & Scoped IAM Trust Policy](https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/about-security-hardening-with-openid-connect) | lab | Medium | 35m | Least-Privilege OIDC | Chưa làm |  |
| [ ] | 2027-08-20 | T6 | Tối (T2–T6) | [Lab: Canary Traffic Splitting & Auto-Rollback Script with DORA Tracking](https://dora.dev/) | lab | Medium | 40m | Progressive Rollout | Chưa làm |  |
| [ ] | 2027-08-21 | T7 | T7 (Ôn + Drill) | [Drill: Diagnose & Slash a Slow 14-Minute CI Pipeline](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions) | drill | Medium | 30m | DORA Feedback Loop | Chưa làm |  |
| [ ] | 2027-08-22 | CN | CN (Lab + Postmortem) | [Lab: End-to-End Build, Test, Scan, Push & Canary Rollback Pipeline](https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions) | lab | Hard | 55m | Build-Once Promote-Many | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Deploy big-bang không có canary và auto-rollback gây sập 42 phút (~25 phút)

## Tuần 9: Terraform & Hạ tầng dạng Code (IaC): State, Modules & Drift (2027-08-23 → 2027-08-29)

_Quản trị hạ tầng tái lập với HCL, remote S3 state có locking, module pin phiên bản, refactor an toàn bằng `moved`/`import` và tách blast radius trước khi `apply`._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-08-23 | T2 | Tối (T2–T6) | [Drill: HCL Providers, Validated Variables, Locals & Outputs](https://developer.hashicorp.com/terraform/language/values/variables) | drill | Easy | 30m | Pinned Module Reuse | Chưa làm |  |
| [ ] | 2027-08-24 | T3 | Tối (T2–T6) | [Lab: Remote S3 Backend, Encryption & State Locking](https://developer.hashicorp.com/terraform/language/backend/s3) | lab | Medium | 35m | Remote State Locking | Chưa làm |  |
| [ ] | 2027-08-25 | T4 | Tối (T2–T6) | [Lab: Reusable Version-Pinned Terraform Modules](https://developer.hashicorp.com/terraform/language/modules/develop) | lab | Medium | 35m | Pinned Module Reuse | Chưa làm |  |
| [ ] | 2027-08-26 | T5 | Tối (T2–T6) | [Lab: Zero-Downtime Refactor with `moved`, `import` & Drift Check](https://developer.hashicorp.com/terraform/language/moved) | lab | Medium | 35m | Safe State Refactor | Chưa làm |  |
| [ ] | 2027-08-27 | T6 | Tối (T2–T6) | [Drill: PR Plan Review Checklist & Blast-Radius Splitting](https://developer.hashicorp.com/terraform/tutorials/automation/automate-terraform) | drill | Easy | 30m | Blast-Radius Splitting | Chưa làm |  |
| [ ] | 2027-08-28 | T7 | T7 (Ôn + Drill) | [Incident: Recover a Stuck State Lock & Drifted Security Group](https://developer.hashicorp.com/terraform/cli/commands/force-unlock) | incident | Hard | 35m | Remote State Locking | Chưa làm |  |
| [ ] | 2027-08-29 | CN | CN (Lab + Postmortem) | [Lab: Modular Multi-AZ VPC + App Infra Stack with Remote State](https://developer.hashicorp.com/terraform/docs) | lab | Hard | 55m | Blast-Radius Splitting | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Sửa tay trên AWS Console khiến Terraform lên plan phá hủy (destroy) Subnet production (~25 phút)

## Tuần 10: Ansible & Image Bất biến với Packer (Golden AMI) (2027-08-30 → 2027-09-05)

_Viết Ansible playbook/role idempotent có check-mode và Vault, nướng golden AMI bất biến bằng Packer kèm CIS baseline để vá OS không gián đoạn._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-08-30 | T2 | Tối (T2–T6) | [Drill: Ansible Inventory, Facts & Declarative Playbook](https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html) | drill | Easy | 30m | Idempotent Convergence | Chưa làm |  |
| [ ] | 2027-08-31 | T3 | Tối (T2–T6) | [Lab: Idempotent Role with Jinja2 Template, Validate & Handler](https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html) | lab | Medium | 35m | Idempotent Convergence | Chưa làm |  |
| [ ] | 2027-09-01 | T4 | Tối (T2–T6) | [Drill: Ansible Vault Secrets & Safe `--check --diff` Dry-Run](https://docs.ansible.com/ansible/latest/vault_guide/index.html) | drill | Easy | 30m | Secret-Safe Configuration | Chưa làm |  |
| [ ] | 2027-09-02 | T5 | Tối (T2–T6) | [Lab: Packer Golden AMI Pipeline & CIS Hardening Baseline](https://developer.hashicorp.com/packer/docs/templates/hcl_templates) | lab | Medium | 35m | Immutable Golden Image | Chưa làm |  |
| [ ] | 2027-09-03 | T6 | Tối (T2–T6) | [Drill: Mutable vs Immutable Fleet Patching & Rollback Plan](https://docs.aws.amazon.com/autoscaling/ec2/userguide/instance-refresh-overview.html) | drill | Easy | 30m | Zero-Downtime Patching | Chưa làm |  |
| [ ] | 2027-09-04 | T7 | T7 (Ôn + Drill) | [Drill: Debug & Fix a Non-Idempotent Broken Playbook](https://ansible.readthedocs.io/projects/lint/) | drill | Medium | 30m | Idempotent Convergence | Chưa làm |  |
| [ ] | 2027-09-05 | CN | CN (Lab + Postmortem) | [Lab: Golden Image Pipeline — Packer + CIS Ansible Hardening Role](https://developer.hashicorp.com/packer/integrations/hashicorp/ansible) | lab | Hard | 55m | Immutable Golden Image | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Runbook):** Runbook: Quy trình vá lỗi bảo mật OS không gián đoạn (Zero-Downtime Patching Cadence) (~25 phút)

## Tuần 11: Kiến trúc AWS Cloud, IAM Quyền tối thiểu & FinOps (2027-09-06 → 2027-09-12)

_Thiết kế mạng VPC Multi-AZ, phân quyền IAM theo nguyên tắc quyền tối thiểu, vận hành compute/storage bền vững và kiểm soát chi phí egress/NAT._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-09-06 | T2 | Tối (T2–T6) | [Drill: Author a Least-Privilege IAM Role & Trust Policy](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html) | drill | Medium | 30m | Least-Privilege IAM | Chưa làm |  |
| [ ] | 2027-09-07 | T3 | Tối (T2–T6) | [Lab: Build a 3-Tier Multi-AZ VPC with Security Groups & Endpoints](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html) | lab | Medium | 35m | Multi-AZ VPC Isolation | Chưa làm |  |
| [ ] | 2027-09-08 | T4 | Tối (T2–T6) | [Lab: Configure ALB Health Checks & ECS Fargate Auto-Scaling](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) | lab | Medium | 35m | Multi-AZ VPC Isolation | Chưa làm |  |
| [ ] | 2027-09-09 | T5 | Tối (T2–T6) | [Drill: Harden S3 Lifecycle, EBS Encryption & RDS Backups](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) | drill | Easy | 30m | Storage Durability & Encryption | Chưa làm |  |
| [ ] | 2027-09-10 | T6 | Tối (T2–T6) | [Drill: Set Up FinOps Tagging, Budgets & NAT Egress Audit](https://www.finops.org/framework/) | drill | Easy | 30m | FinOps Guardrails | Chưa làm |  |
| [ ] | 2027-09-11 | T7 | T7 (Ôn + Drill) | [Incident: Diagnose Unreachable Private-Subnet Service](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html) | incident | Hard | 35m | Multi-AZ VPC Isolation | Chưa làm |  |
| [ ] | 2027-09-12 | CN | CN (Lab + Postmortem) | [Lab: Multi-AZ AWS Reference Stack with Cost Guardrails](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) | lab | Hard | 55m | Multi-AZ VPC Isolation | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Hóa đơn NAT Gateway & Egress tăng vọt gấp 12 lần sau một đợt backfill ảnh (~25 phút)

## Tuần 12: Observability: Metrics, Logs & Distributed Tracing (2027-09-13 → 2027-09-19)

_Áp dụng 4 Golden Signals/RED/USE, truy vấn PromQL chuẩn, dashboard Grafana gọn sạch, structured JSON logs và distributed tracing với OpenTelemetry._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-09-13 | T2 | Tối (T2–T6) | [Drill: Map Golden Signals, RED & USE for an E-Commerce Stack](https://sre.google/sre-book/monitoring-distributed-systems/) | drill | Easy | 25m | RED / USE & Golden Signals | Chưa làm |  |
| [ ] | 2027-09-14 | T3 | Tối (T2–T6) | [Lab: Configure Prometheus Scraping, Recording Rules & PromQL](https://prometheus.io/docs/introduction/overview/) | lab | Medium | 35m | PromQL & Cardinality Hygiene | Chưa làm |  |
| [ ] | 2027-09-15 | T4 | Tối (T2–T6) | [Lab: Build a Low-Cardinality Grafana RED Dashboard JSON](https://grafana.com/docs/grafana/latest/) | lab | Medium | 35m | PromQL & Cardinality Hygiene | Chưa làm |  |
| [ ] | 2027-09-16 | T5 | Tối (T2–T6) | [Lab: Emit Structured JSON Logs with Trace Correlation & Loki Filters](https://grafana.com/docs/grafana/latest/) | lab | Medium | 35m | Structured Logging & Correlation IDs | Chưa làm |  |
| [ ] | 2027-09-17 | T6 | Tối (T2–T6) | [Lab: Configure an OpenTelemetry Collector Pipeline & Tail Sampling](https://opentelemetry.io/docs/) | lab | Hard | 40m | OpenTelemetry Tracing | Chưa làm |  |
| [ ] | 2027-09-18 | T7 | T7 (Ôn + Drill) | [Incident: Triage High-Cardinality OOM Storm in Prometheus](https://prometheus.io/docs/introduction/overview/) | incident | Hard | 35m | PromQL & Cardinality Hygiene | Chưa làm |  |
| [ ] | 2027-09-19 | CN | CN (Lab + Postmortem) | [Lab: End-to-End OTel + Prometheus + Grafana Stack & Alert Rules](https://opentelemetry.io/docs/) | lab | Hard | 55m | OpenTelemetry Tracing | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Runbook):** Runbook: Dọn dẹp Alert Fatigue & Chuẩn hóa Cảnh báo Hành động Được (~25 phút)

## Tuần 13: SRE, SLOs, Ứng phó Sự cố & Diễn tập DR (2027-09-20 → 2027-09-26)

_Biến độ tin cậy thành con số đo được bằng SLI/SLO/Error Budget, cảnh báo multi-window burn rate, điều phối IC/Comms/Scribe, postmortem không đổ lỗi và diễn tập backup/restore._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-09-20 | T2 | Tối (T2–T6) | [Drill: Calculate SLIs, SLOs & Error Budgets for Two Services](https://sre.google/sre-book/table-of-contents/) | drill | Easy | 25m | SLI / SLO & Error Budgets | Chưa làm |  |
| [ ] | 2027-09-21 | T3 | Tối (T2–T6) | [Lab: Author Multi-Window Burn-Rate Alert Rules in Prometheus](https://sre.google/workbook/alerting-on-slos/) | lab | Medium | 35m | Multi-Window Burn-Rate Alerts | Chưa làm |  |
| [ ] | 2027-09-22 | T4 | Tối (T2–T6) | [Drill: Run a Timed SEV1 Incident Command & Comms Simulation](https://response.pagerduty.com/) | drill | Medium | 30m | Incident Command (IC/Comms/Scribe) | Chưa làm |  |
| [ ] | 2027-09-23 | T5 | Tối (T2–T6) | [Drill: Convert a Raw Outage Timeline into a Blameless Postmortem](https://github.com/danluu/post-mortems) | drill | Easy | 30m | Blameless Postmortem & DR | Chưa làm |  |
| [ ] | 2027-09-24 | T6 | Tối (T2–T6) | [Lab: Automate Verified Postgres Backup & Timed Restore Drill](https://sre.google/sre-book/table-of-contents/) | lab | Hard | 40m | Blameless Postmortem & DR | Chưa làm |  |
| [ ] | 2027-09-25 | T7 | T7 (Ôn + Drill) | [Incident: On-Call Primary Database Failover Simulation](https://sre.google/workbook/table-of-contents/) | incident | Hard | 35m | Incident Command (IC/Comms/Scribe) | Chưa làm |  |
| [ ] | 2027-09-26 | CN | CN (Lab + Postmortem) | [Lab: Complete SLO + Burn-Rate Alerting + DR Restore Drill](https://sre.google/workbook/alerting-on-slos/) | lab | Hard | 60m | Blameless Postmortem & DR | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Backup Postgres chạy xanh suốt 8 tháng nhưng file dump trống rỗng lúc khôi phục sự cố (~25 phút)

## Tuần 14: Bảo mật, Quản trị Secrets & DevSecOps Chuỗi cung ứng (2027-09-27 → 2027-10-03)

_Loại bỏ secret tĩnh bằng Vault/ESO, quét CVE & IaC với Trivy, tạo SBOM + ký image keyless bằng Cosign/SLSA, thực thi policy-as-code (OPA) và gia cố runtime._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-09-27 | T2 | Tối (T2–T6) | [Lab: Sync Short-Lived Secrets with Vault & External Secrets Operator](https://developer.hashicorp.com/vault/docs) | lab | Medium | 35m | Dynamic Secrets & Rotation | Chưa làm |  |
| [ ] | 2027-09-28 | T3 | Tối (T2–T6) | [Lab: Enforce Unified Trivy Image, IaC & Secret Gates in CI](https://trivy.dev/docs/latest/) | lab | Medium | 35m | Shift-Left CVE / IaC Scanning | Chưa làm |  |
| [ ] | 2027-09-29 | T4 | Tối (T2–T6) | [Lab: Generate a CycloneDX SBOM & Keylessly Sign Images with Cosign](https://docs.sigstore.dev/) | lab | Hard | 35m | SBOM & Keyless Signing (SLSA) | Chưa làm |  |
| [ ] | 2027-09-30 | T5 | Tối (T2–T6) | [Lab: Write & Test OPA Rego Admission Policies with Conftest](https://www.openpolicyagent.org/docs/latest/) | lab | Medium | 35m | Policy-as-Code & Runtime Audit | Chưa làm |  |
| [ ] | 2027-10-01 | T6 | Tối (T2–T6) | [Drill: Harden Pod Runtime Security Context & Audit Policy](https://kubernetes.io/docs/concepts/services-networking/network-policies/) | drill | Easy | 30m | Policy-as-Code & Runtime Audit | Chưa làm |  |
| [ ] | 2027-10-02 | T7 | T7 (Ôn + Drill) | [Incident: Contain & Rotate a Leaked Credential in Git History](https://owasp.org/www-project-top-10-ci-cd-security-risks/) | incident | Hard | 35m | Dynamic Secrets & Rotation | Chưa làm |  |
| [ ] | 2027-10-03 | CN | CN (Lab + Postmortem) | [Lab: Complete Signed SBOM CI Gate + Admission & Rotation Workflow](https://slsa.dev/) | lab | Hard | 55m | SBOM & Keyless Signing (SLSA) | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Postmortem):** Postmortem: Rò rỉ CI Deploy Token từ Fork PR gây Xâm nhập Chuỗi cung ứng Artifact (~25 phút)

## Tuần 15: Capstone Production & 7 Buổi Mock Thực chiến 45 Phút (2027-10-04 → 2027-10-10)

_Tổng duyệt toàn bộ 14 tuần dưới đồng hồ 45 phút: dựng platform đa tầng, triage 502/504, thiết kế CI/CD rollback, AWS đa account, OOM storm, SLO burn-rate và sự cố lộ secret._

| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-10-04 | T2 | Tối (T2–T6) | [Capstone: Production-Ready Multi-Tier Service Platform](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) | mock | Hard | 45m | End-to-End Platform Design | Chưa làm |  |
| [ ] | 2027-10-05 | T3 | Tối (T2–T6) | [Mock: Production 502/504 Outage Triage (Nginx → K8s → DB)](https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/) | mock | Hard | 45m | Calm Outage Triage | Chưa làm |  |
| [ ] | 2027-10-06 | T4 | Tối (T2–T6) | [Mock: Zero-Downtime CI/CD & Rollback Architecture](https://dora.dev/) | mock | Hard | 45m | End-to-End Platform Design | Chưa làm |  |
| [ ] | 2027-10-07 | T5 | Tối (T2–T6) | [Mock: Secure Multi-Account AWS + Terraform Design](https://developer.hashicorp.com/terraform/language/state) | mock | Hard | 45m | End-to-End Platform Design | Chưa làm |  |
| [ ] | 2027-10-08 | T6 | Tối (T2–T6) | [Mock: Kubernetes Pod Eviction & OOM Storm Debug](https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/) | mock | Hard | 45m | Calm Outage Triage | Chưa làm |  |
| [ ] | 2027-10-09 | T7 | T7 (Ôn + Drill) | [Mock: SLO & Burn-Rate Alerting Design for Checkout API](https://sre.google/workbook/alerting-on-slos/) | mock | Hard | 45m | End-to-End Platform Design | Chưa làm |  |
| [ ] | 2027-10-10 | CN | CN (Lab + Postmortem) | [Mock: Leaked Secret & Supply-Chain Incident Response](https://owasp.org/www-project-top-10-ci-cd-security-risks/) | mock | Hard | 45m | Behavioral Trade-Off Defense | Chưa làm |  |

**Chủ nhật Phân tích Sự cố & Runbook (Behavioral):** Behavioral: Dẫn dắt Review Postmortem Không Đổ lỗi & Bảo vệ Trade-Off DevOps (~25 phút)
