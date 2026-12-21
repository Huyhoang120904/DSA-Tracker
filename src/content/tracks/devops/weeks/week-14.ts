import { defineWeek, type LabLesson } from '@/content/schema';

export const week14 = defineWeek<LabLesson>({
  week: 14,
  phase: 4,
  title: {
    vi: 'Bảo mật, Quản trị Secrets & DevSecOps Chuỗi cung ứng',
    en: 'Security, Secrets & Supply-Chain DevSecOps',
  },
  subtitle: {
    vi: 'Loại bỏ secret tĩnh bằng Vault/ESO, quét CVE & IaC với Trivy, tạo SBOM + ký image keyless bằng Cosign/SLSA, thực thi policy-as-code (OPA) và gia cố runtime.',
    en: 'Replace static secrets with Vault/ESO dynamic leases, scan containers and IaC with Trivy, sign immutable digests and SBOMs with Cosign/SLSA, enforce OPA policy-as-code, and harden runtimes.',
  },
  shortLabel: {
    vi: 'DevSecOps & Supply Chain',
    en: 'DevSecOps & Supply Chain',
  },
  topicKey: 'Security',
  lessonTopic: 'DevSecOps & Supply Chain',
  focusPatterns: ['Dynamic Secrets & Rotation', 'Shift-Left CVE / IaC Scanning', 'SBOM & Keyless Signing (SLSA)', 'Policy-as-Code & Runtime Audit'],
  prerequisites: [5, 7, 8, 11],
  mindmap: { cx: 540, y: 856 },
  resourceIds: [
    'do-vault-docs',
    'do-trivy-docs',
    'do-sigstore-docs',
    'do-slsa',
    'do-opa-docs',
    'do-owasp-cicd',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: Rò rỉ CI Deploy Token từ Fork PR gây Xâm nhập Chuỗi cung ứng Artifact',
      en: 'Postmortem: Leaked CI Token & Supply-Chain Compromise via Unsafe Workflow',
    },
    category: 'Postmortem',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Workflow dùng `pull_request_target` và chạy script không tin cậy từ nhánh fork kèm `GITHUB_TOKEN` mặc định quyền `write-all` + AWS key tĩnh, giúp kẻ tấn công đẩy image giả lên registry.',
        en: 'A workflow combined `pull_request_target` with untrusted fork checkout, a `write-all` `GITHUB_TOKEN`, and static cloud keys — enabling malicious image pushes to production registries.',
      },
      {
        vi: 'Cluster production chỉ kiểm tra tag `:latest` mà không xác minh chữ ký Cosign hay digest bất biến nên tự kéo image giả khi pod restart.',
        en: 'Production deployments pulled mutable `:latest` tags with zero Cosign signature or admission verification, silently loading the tampered artifact on pod restart.',
      },
      {
        vi: 'Khắc phục toàn diện: bỏ hẳn AWS static key sang OIDC ràng buộc theo repo/branch, pin third-party actions theo SHA 40 ký tự, xuất SBOM và chặn deploy image chưa ký bằng OPA/Kyverno.',
        en: 'Remediation: migrate to branch-scoped OIDC, SHA-pin every third-party action, emit signed SBOM attestations, and reject unsigned images at cluster admission.',
      },
      {
        vi: 'Luôn coi mọi secret đã xuất hiện trong Git history hoặc CI log là đã bị lộ vĩnh viễn — xoay vòng (rotate) trước, xóa lịch sử Git sau.',
        en: 'Treat any credential exposed in Git history or CI logs as permanently compromised — revoke and rotate immediately before rewriting Git history.',
      },
    ],
    interviewPrompt: {
      vi: 'Một kỹ sư vô tình commit AWS secret key và DB password lên repo private rồi xóa ở commit kế tiếp. Quy trình xử lý đầy đủ của bạn là gì để đảm bảo an toàn chuỗi cung ứng?',
      en: 'An engineer pushed an AWS secret key and DB password to a private repo and deleted them in the next commit. Walk through your exact containment and prevention plan.',
    },
    resourceIds: ['do-owasp-cicd', 'do-gha-security', 'do-sigstore-docs', 'do-slsa'],
  },
  theory: {
    readMinutes: 23,
    diagramKey: 'do-devsecops-supply-chain',
    mentalModel: {
      vi: 'DevSecOps bảo vệ **toàn bộ chuỗi chuyển đổi** từ dòng code đến container đang chạy (Code → Build → Artifact → Admission → Runtime) theo nguyên tắc **Defense in Depth** và **Zero Trust**: (1) **Secrets** không bao giờ nằm trong Git hay env tĩnh mà được cấp ngắn hạn từ Vault/Secrets Manager qua ESO; (2) **Scanning** (Trivy/Checkov) chặn sớm CVE và lỗi cấu hình ngay trong PR; (3) **Provenance** (SBOM + Cosign keyless + SLSA) chứng minh artifact chạy trên prod đúng là do CI hợp pháp tạo ra; (4) **Policy-as-Code** (OPA/Kyverno) khóa chặt cổng admission Kubernetes.',
      en: 'DevSecOps protects the entire path from commit to running workload (Code → Build → Artifact → Admission → Runtime) through **Defense in Depth**: (1) **Secrets** live outside Git in Vault/Secrets Manager with short-lived leases via ESO; (2) **Shift-left scanning** (Trivy) blocks CVEs, misconfigs, and leaked tokens in PRs; (3) **Supply-chain provenance** (SBOM + keyless Cosign + SLSA) proves production images came strictly from trusted CI builds; (4) **Policy-as-code** (OPA) enforces cluster admission invariants automatically.',
    },
    analogy: {
      vi: 'Hãy hình dung chuỗi cung ứng dược phẩm: kiểm tra nguyên liệu đầu vào (SAST/secret scan), kiểm định lô thuốc (Trivy CVE), dán tem chống hàng giả kèm bảng thành phần niêm phong (Cosign + SBOM), bảo vệ cửa kho chỉ nhận đúng thùng còn nguyên tem (OPA admission gate), và thay mã két sắt mỗi ca làm việc (Vault dynamic secrets).',
      en: 'Picture pharmaceutical supply chains: inspect raw ingredients (SAST/secret scan), test finished batches (Trivy CVE), seal each box with tamper-proof signatures and an ingredient manifest (Cosign + SBOM), block unsealed cartons at the warehouse gate (OPA admission), and rotate vault codes every shift (dynamic secrets).',
    },
    diagramCaption: {
      vi: 'Chuỗi cung ứng tin cậy: PR commit đi qua secret/SAST/Trivy scan → build không root + xuất SBOM CycloneDX → ký keyless Cosign qua OIDC/Fulcio/Rekor → OPA admission gate kiểm chứng chữ ký trước khi Pod chạy kèm secret ngắn hạn từ Vault.',
      en: 'Trusted delivery pipeline: commits pass secret/SAST/Trivy gates → hardened build emits a CycloneDX SBOM → keyless Cosign signs via OIDC/Fulcio/Rekor → OPA admission enforces signatures before pods consume short-lived Vault secrets.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Ứng dụng dùng chung DB password tĩnh lưu trong K8s Secret YAML hoặc `.env`',
          en: 'Services share static DB passwords stored inside plain K8s Secret manifests or `.env`',
        },
        pattern: 'Vault Dynamic Secrets / External Secrets Operator',
        complexity: 'Short TTL · auto-rotate',
        why: {
          vi: 'Mỗi pod nhận credential riêng tự thu hồi sau TTL; rò rỉ 1 token không mở cửa vĩnh viễn.',
          en: 'Issues short-lived, revocable credentials automatically so leaked leases expire quickly.',
        },
      },
      {
        signal: {
          vi: 'Cần chặn CVE `CRITICAL`, Dockerfile chạy `root` hoặc Terraform mở SG `0.0.0.0/0`',
          en: 'Need to block CRITICAL CVEs, root containers, or open `0.0.0.0/0` security groups',
        },
        pattern: 'Unified Trivy Image + Config + Secret Gate',
        complexity: 'Shift-left PR check',
        why: {
          vi: 'Phát hiện lỗi ngay ở bước PR rẻ gấp 10× so với sửa khẩn cấp sau khi lên production.',
          en: 'Catching misconfigs and secrets in PRs prevents costly emergency remediation post-deploy.',
        },
      },
      {
        signal: {
          vi: 'Cần đảm bảo không ai đẩy tay container chưa qua CI lên production registry',
          en: 'Must prevent tampered or manually pushed images from entering production',
        },
        pattern: 'SBOM + Keyless Cosign (SLSA Provenance)',
        complexity: 'Digest-pinned `@sha256`',
        why: {
          vi: 'Xác thực cryptographic nguồn gốc build CI thông qua Rekor transparency log công khai/nội bộ.',
          en: 'Cryptographically proves build origin against Fulcio OIDC identities and Rekor logs.',
        },
      },
      {
        signal: {
          vi: 'Hàng chục team cùng deploy lên EKS và dễ quên `readOnlyRootFilesystem` hoặc tag `:latest`',
          en: 'Multiple teams deploy to shared clusters and accidentally ship `:latest` or privileged pods',
        },
        pattern: 'OPA Gatekeeper / Conftest Policy-as-Code',
        complexity: 'Audit → Deny enforcement',
        why: {
          vi: 'Biến quy chuẩn bảo mật thành code Rego tự kiểm tra và chặn ngay ở cổng API Server.',
          en: 'Codifies security baselines in Rego so cluster admission automatically rejects violations.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Các Cổng Bảo mật Chuỗi cung ứng Cốt lõi (Trivy + Cosign + OPA)',
        en: 'Core Supply-Chain Gate Commands (Trivy + Cosign + OPA)',
      },
      code: `# === 1. SHIFT-LEFT SCAN (PR / CI) ===
trivy fs --scanners secret,misconfig --exit-code 1 .
trivy config --severity HIGH,CRITICAL --exit-code 1 ./infra

# === 2. IMAGE CVE + SBOM (ALWAYS USE IMMUTABLE DIGEST!) ===
IMAGE_REF="ghcr.io/org/api@sha256:<digest>"
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "$IMAGE_REF"
trivy image --format cyclonedx --output sbom.cdx.json "$IMAGE_REF"

# === 3. KEYLESS SIGN & VERIFY (SIGSTORE / COSIGN) ===
cosign sign --yes "$IMAGE_REF"
cosign verify "$IMAGE_REF" \\
  --certificate-identity-regexp "^https://github.com/org/api/.github/workflows/release.yml@refs/heads/main$" \\
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"

# === 4. POLICY-AS-CODE CHECK (OPA / CONFTEST) ===
conftest test k8s/deployment.yaml -p policy/`,
    },
    dryRun: {
      input: 'Scenario: "A developer pushes an emergency image built on a laptop using tag api:prod"',
      steps: [
        {
          vi: 'Admission controller (OPA/Kyverno) đọc manifest Pod thấy image dùng tag biến đổi `:prod` thay vì `@sha256:...` và từ chối ngay.',
          en: 'Cluster admission (OPA/Kyverno) flags the mutable `:prod` tag instead of an immutable `@sha256` digest and rejects creation.',
        },
        {
          vi: 'Ngay cả khi gắn digest, bước `cosign verify` kiểm tra Rekor log và OIDC issuer không khớp workflow `release.yml@main` nên tiếp tục chặn.',
          en: 'Even if pinned by digest, signature verification fails because no valid Fulcio/Rekor attestation ties it to `release.yml@main`.',
        },
        {
          vi: 'Quét Trivy CI phát hiện image build local thiếu patch OpenSSL `CVE-CRITICAL` và ghi nhận vi phạm vào audit log tập trung.',
          en: 'Automated Trivy scanning flags missing security patches and logs the policy denial to centralized audit logs.',
        },
        {
          vi: 'Phát hành đúng qua pipeline chuẩn → SBOM gắn kèm digest, Cosign ký OIDC, OPA cho qua và Vault cấp DB credential TTL 1h riêng cho pod.',
          en: 'Re-shipping through CI produces a scanned, SBOM-attested, Cosign-signed digest admitted by OPA and consuming 1h Vault DB leases.',
        },
      ],
      output: 'Tampered/local image blocked before scheduling; clean CI artifact admitted with short-lived creds',
    },
    pitfalls: [
      {
        vi: 'Tin rằng `git rm .env && git commit` đã "xóa sạch" secret — token vẫn nằm nguyên trong Git history, clone/fork của dev và cache CI.',
        en: 'Assuming a follow-up commit deleting `.env` remediates a leak — exposed tokens stay permanently accessible in Git history and caches.',
      },
      {
        vi: 'Ký image nhưng vẫn deploy bằng tag `:latest` hoặc `:v1.2.3` có thể bị ghi đè sau khi ký.',
        en: 'Signing images while still deploying mutable tags (`:latest` / `:v1.2`) allows silent tag-repointing after verification.',
      },
      {
        vi: 'Bật OPA `enforcementAction: deny` ngay lập tức trên cụm production cũ mà không chạy chế độ `dryrun`/`warn` trước để rà soát ngoại lệ.',
        en: 'Flipping OPA directly to `deny` without a `dryrun`/audit soak period breaks legitimate production workloads overnight.',
      },
      {
        vi: 'Lạm dụng `--ignore-unfixed` mãi mãi không theo dõi hoặc giữ quá nhiều bypass exception (`# trivy:ignore`) vô thời hạn.',
        en: 'Indefinite `--ignore-unfixed` flags or unexpiring suppression rules let real high-risk CVEs linger unpatched for months.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w14-secrets',
        title: {
          vi: 'Vault, AWS Secrets Manager & External Secrets Operator (ESO)',
          en: 'Vault, Secrets Manager & External Secrets Operator',
        },
        explanation: {
          vi: 'Kubernetes `Secret` mặc định chỉ mã hóa Base64 (không phải encryption!) nên cấm commit vào Git. Mô hình chuẩn là lưu secret gốc trong Vault / AWS Secrets Manager (có KMS encryption + audit log + rotation), dùng **External Secrets Operator (ESO)** đồng bộ tự động vào cụm, và ưu tiên **dynamic secrets** có TTL ngắn.',
          en: 'Default Kubernetes `Secret` objects use Base64 encoding — obfuscation, not encryption — and never belong in Git. Store canonical secrets inside Vault or AWS Secrets Manager (KMS-encrypted with audit trails), sync via **External Secrets Operator (ESO)**, and adopt short-lived **dynamic leases** wherever supported.',
        },
        bullets: [
          {
            vi: 'Cấp quyền Kubernetes pod lấy secret qua **Pod Identity/IRSA** hoặc **Vault Kubernetes Auth** (không lưu `VAULT_TOKEN` tĩnh).',
            en: 'Authenticate pods via **Vault Kubernetes Auth** or **EKS Pod Identity/IRSA** instead of static `VAULT_TOKEN` env vars.',
          },
          {
            vi: 'Dynamic DB secret cấp user/pass tạm thời (`role_ttl = 1h`), tự thu hồi khi pod tắt — thu hẹp tối đa bán kính thiệt hại.',
            en: 'Dynamic DB leases issue unique short-lived credentials (`ttl=1h`) revoked automatically on expiry, shrinking blast radius.',
          },
          {
            vi: 'Bật KMS Encryption at Rest cho Kubernetes `etcd` và cấm `kubectl get secret` đối với role developer thông thường.',
            en: 'Enable KMS encryption at rest for `etcd` and lock `secrets` RBAC reads away from standard developer roles.',
          },
        ],
        keyInsight: {
          vi: 'Secret tốt nhất là secret ngắn hạn tự chết sau vài chục phút; secret nguy hiểm nhất là mật khẩu tĩnh không ai dám đổi vì sợ sập prod.',
          en: 'The safest secret expires automatically within an hour; the riskiest is a static shared password nobody dares rotate.',
        },
      },
      {
        id: 'do-w14-scanning',
        title: {
          vi: 'Quét Thống nhất: Image CVEs, IaC Misconfig & Secret Leaks',
          en: 'Unified Scanning: CVEs, IaC Misconfigs & Secret Detection',
        },
        explanation: {
          vi: 'Bề mặt tấn công hiện đại gồm cả 3 lớp: thư viện OS/app bị CVE, cấu hình hạ tầng sai quyền (S3 public, privileged pod) và credential dính trong code. Công cụ thống nhất như **Trivy** (kèm Checkov/Gitleaks) giúp giữ tốc độ CI nhanh với 1 định dạng báo cáo SARIF dễ tích hợp.',
          en: 'Modern cloud risk spans vulnerable dependencies, IaC misconfigurations (public buckets, privileged pods), and accidentally committed secrets. Unified scanners like **Trivy** (paired with Gitleaks/Checkov) catch all three in PR checks using standardized SARIF reports.',
        },
        bullets: [
          {
            vi: 'Đặt cổng `severity: HIGH,CRITICAL` fail CI, và xuất riêng JSON/SARIF để đẩy lên Security tab theo dõi backlog.',
            en: 'Gate builds on actionable `HIGH,CRITICAL` findings while uploading full SARIF output for backlog visibility.',
          },
          {
            vi: 'Dùng base image tối giản (Distroless/Alpine/Wolfi) để cắt từ 200+ CVE nền OS xuống dưới 5 CVE.',
            en: 'Adopt minimal runtimes (Distroless/Wolfi) to slash baseline OS CVE noise from hundreds down to single digits.',
          },
          {
            vi: 'Cài **pre-commit hook** (`gitleaks`) trên laptop dev để chặn secret trước cả khi rời máy tính cá nhân.',
            en: 'Run local pre-commit secret scanning (`gitleaks`) to stop credentials before they ever hit a remote push.',
          },
        ],
        keyInsight: {
          vi: 'Chặn secret trên CI là quá muộn một nửa vì token đã rời máy tính và nằm trên Git remote — hãy kết hợp cả pre-commit lẫn CI gate.',
          en: 'CI secret detection catches leaks after push; pair local pre-commit hooks with CI scanning and fast revocation drills.',
        },
      },
      {
        id: 'do-w14-supply-chain',
        title: {
          vi: 'SBOM, Keyless Signing (Cosign/Sigstore) & Khung SLSA',
          en: 'SBOMs, Keyless Cosign Signing & SLSA Provenance',
        },
        explanation: {
          vi: 'Khi có lỗ hổng zero-day kiểu Log4Shell, **SBOM** (CycloneDX/SPDX) trả lời trong 5 giây "dịch vụ nào đang chạy gói thư viện này?". **Sigstore/Cosign** ký artifact mà không cần cất giữ private key dài hạn: CI đổi OIDC token lấy chứng chỉ ngắn hạn từ Fulcio và ghi dấu vết bất biến vào Rekor transparency log.',
          en: 'During zero-days like Log4Shell, an **SBOM** (CycloneDX/SPDX) answers within seconds which services ship the vulnerable library. **Sigstore/Cosign** eliminates long-lived signing keys by issuing ephemeral Fulcio certificates bound to CI OIDC claims and logging signatures inside Rekor.',
        },
        bullets: [
          {
            vi: 'Luôn gắn SBOM attestation vào chính digest `@sha256:...` của image thay vì lưu file rời dễ thất lạc.',
            en: 'Attach SBOM attestations directly alongside the immutable `@sha256` OCI digest in your registry.',
          },
          {
            vi: 'Trong GitHub Actions, **pin action bên thứ ba theo SHA 40 ký tự** để tránh tấn công ghi đè tag `@v4`.',
            en: 'Pin third-party GitHub Actions to full 40-character commit SHAs to defeat mutable tag-hijacking attacks.',
          },
          {
            vi: 'Khung **SLSA** tăng dần bảo đảm: L1 (tạo provenance) → L2 (build trên CI host cô lập, có chữ ký) → L3 (builder bất biến, chống giả mạo chéo job).',
            en: 'Progress cleanly through **SLSA** tiers: L1 (provenance generated), L2 (hosted signed build), L3 (isolated tamper-resistant builders).',
          },
        ],
        keyInsight: {
          vi: 'Không có SBOM và chữ ký digest, câu hỏi "chính xác code nào đang chạy trên production?" sẽ không thể trả lời đáng tin cậy.',
          en: 'Without SBOMs and signed digests, you cannot cryptographically prove what code actually runs in production.',
        },
      },
      {
        id: 'do-w14-opa-runtime',
        title: {
          vi: 'Policy-as-Code (OPA/Rego), Runtime Hardening & Audit Log',
          en: 'Policy-as-Code (OPA), Runtime Hardening & Audit Logs',
        },
        explanation: {
          vi: 'Đừng dựa vào checklist review thủ công cho các bất biến bảo mật: viết chúng thành rule **OPA Rego** kiểm tra ở cả 2 đầu — sớm trong CI (`conftest`) và chặn cứng tại cluster admission (Gatekeeper/Kyverno). Sau khi container đã chạy, khóa quyền syscall và bật audit log bất biến.',
          en: 'Replace fragile manual security checklists with **OPA Rego** rules enforced twice: early in CI (`conftest`) and authoritatively at cluster admission (Gatekeeper/Kyverno). Pair admission controls with strict container runtime defaults and immutable audit logging.',
        },
        bullets: [
          {
            vi: '3 rule admission tối thiểu cho prod: cấm tag `:latest`, bắt buộc `runAsNonRoot: true`, và cấm `privileged: true`.',
            en: 'Three baseline prod policies: ban `:latest` tags, require `runAsNonRoot: true`, and forbid `privileged: true`.',
          },
          {
            vi: 'Gia cố runtime: `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`, `seccompProfile: RuntimeDefault`.',
            en: 'Harden pod specs with `readOnlyRootFilesystem`, `allowPrivilegeEscalation: false`, `drop: ["ALL"]`, and `RuntimeDefault` seccomp.',
          },
          {
            vi: 'Đẩy CloudTrail, EKS Audit Log và Vault Audit Log sang bucket S3 Object Lock tách tài khoản để không kẻ tấn công nào xóa dấu vết.',
            en: 'Stream CloudTrail, K8s API audit, and Vault audit logs to a separate immutable Object-Lock account.',
          },
        ],
        keyInsight: {
          vi: 'Audit log chỉ có giá trị pháp y khi chúng được ghi ra nơi mà quyền admin của workload chính không thể xóa hoặc sửa đổi.',
          en: 'Audit logs stay forensically trustworthy only when shipped out-of-account to immutable storage.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w14-q1',
        quote: {
          vi: 'Bảo mật chuỗi cung ứng đòi hỏi xác minh cả nguồn gốc build (provenance) lẫn tính bất biến của artifact thay vì chỉ tin tưởng tên tag trong registry.',
          en: 'Software supply-chain security requires verifiable build provenance and immutable artifact identities rather than trusting mutable tags.',
        },
        takeaway: {
          vi: 'Từ SLSA & Sigstore: ký digest bằng OIDC ngắn hạn và kiểm tra chữ ký trước khi workload được schedule.',
          en: 'From SLSA and Sigstore: sign immutable digests via keyless OIDC and enforce verification at admission time.',
        },
        sourceName: 'SLSA',
        articleTitle: 'SLSA — Supply-chain Levels for Software Artifacts',
        url: 'https://slsa.dev/',
        resourceId: 'do-slsa',
      },
      {
        id: 'do-w14-q2',
        quote: {
          vi: 'Token và pipeline CI/CD nắm giữ quyền lực ngang admin production — mọi workflow chạy code từ bên ngoài đều phải chạy với quyền tối thiểu.',
          en: 'CI/CD pipelines hold production-grade power — scope every runner, token, and third-party action strictly to least privilege.',
        },
        takeaway: {
          vi: 'Từ OWASP Top 10 CI/CD Risks: pin SHA cho actions, loại bỏ `pull_request_target` nguy hiểm và không dùng secret tĩnh.',
          en: 'From OWASP Top 10 CI/CD Risks: SHA-pin actions, avoid unsafe `pull_request_target` checkouts, and migrate to OIDC.',
        },
        sourceName: 'OWASP',
        articleTitle: 'Top 10 CI/CD Security Risks',
        url: 'https://owasp.org/www-project-top-10-ci-cd-security-risks/',
        resourceId: 'do-owasp-cicd',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w14-mq1',
        question: {
          vi: 'Vì sao Kubernetes `Secret` mặc định KHÔNG an toàn để commit vào kho Git dù giá trị đã được mã hóa dạng `ZW5jcnlwdGVk`?',
          en: 'Why is a default Kubernetes `Secret` YAML unsafe to commit to Git even though its values look scrambled?',
        },
        answer: {
          vi: 'Đó chỉ là mã hóa **Base64** (bất kỳ ai cũng giải mã trong 1 giây bằng `base64 -d`), không phải encryption. Hãy dùng Vault/Secrets Manager + ESO (hoặc Sealed Secrets/SOPS nếu lưu GitOps).',
          en: 'Kubernetes `Secret` values are merely **Base64-encoded**, decoded instantly by anyone via `base64 -d`. Store secrets in Vault/Secrets Manager synced via ESO (or SOPS/Sealed Secrets).',
        },
      },
      {
        id: 'do-w14-mq2',
        question: {
          vi: 'Ký image bằng Cosign keyless (`cosign sign`) giải quyết khó khăn vận hành gì so với cặp khóa RSA truyền thống?',
          en: 'What major operational headache does keyless Cosign eliminate compared to traditional RSA signing keys?',
        },
        answer: {
          vi: 'Không còn private key dài hạn để cất giữ, xoay vòng hay sợ bị lộ! Chữ ký gắn liền với danh tính OIDC ngắn hạn của CI workflow và được ghi minh bạch vào Rekor log.',
          en: 'It removes long-lived private keys you would otherwise store, rotate, and guard against theft — binding signatures to ephemeral CI OIDC identities anchored in Rekor.',
        },
      },
      {
        id: 'do-w14-mq3',
        question: {
          vi: 'Nếu lỡ push AWS Access Key lên GitHub, thứ tự 2 bước đầu tiên phải làm là gì — rewrite Git history trước hay revoke key trên IAM trước?',
          en: 'After accidentally pushing an AWS Access Key to GitHub, which comes first: rewriting Git history or revoking the IAM key?',
        },
        answer: {
          vi: 'Luôn **revoke/disable & rotate key trên IAM NGAY LẬP TỨC** (giả định bot đã quét chỉ sau vài giây), kiểm tra CloudTrail tìm thao tác lạ, rồi mới dọn Git history và thêm `gitleaks` gate.',
          en: 'Always **deactivate/rotate the IAM key immediately** (bots scrape pushed commits in seconds), audit CloudTrail for unauthorized calls, and only then clean Git history and add secret-scan gates.',
        },
      },
    ],
    resourceIds: [
      'do-vault-docs',
      'do-trivy-docs',
      'do-sigstore-docs',
      'do-slsa',
      'do-opa-docs',
      'do-owasp-cicd',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w14-vault-eso-secrets',
      day: 0,
      title: 'Lab: Sync Short-Lived Secrets with Vault & External Secrets Operator',
      difficulty: 'Medium',
      pattern: 'Dynamic Secrets & Rotation',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://developer.hashicorp.com/vault/docs',
      referenceSource: 'HashiCorp Vault Docs',
      objective: {
        vi: 'Viết cấu hình Vault policy quyền tối thiểu cho `checkout-api` và manifest `ExternalSecret` (ESO) tự đồng bộ + làm mới secret theo chu kỳ 15 phút mà không lưu giá trị nhạy cảm vào Git.',
        en: 'Author a read-only Vault policy scoped to `checkout-api` plus an External Secrets Operator manifest refreshing runtime secrets every 15 minutes with zero secrets in Git.',
      },
      environment: 'Vault CLI · Kubernetes (`external-secrets.io/v1beta1`) · YAML',
      prerequisites: [
        { vi: 'Hiểu KV v2 path layout (`secret/data/...`) trong HashiCorp Vault.', en: 'Understand Vault KV v2 paths (`secret/data/...`) versus legacy KV v1.' },
        { vi: 'Phân biệt `ClusterSecretStore` và `ExternalSecret` trên Kubernetes.', en: 'Know how `ExternalSecret` syncs Vault entries into runtime K8s Secrets.' },
      ],
      steps: [
        { vi: 'Tạo Vault HCL policy chỉ cho phép `["read"]` tại `secret/data/prod/checkout/*`, tuyệt đối không cấp `list`/`create`/`delete` hay wildcard toàn cụm.', en: 'Write a Vault HCL policy granting only `["read"]` on `secret/data/prod/checkout/*` with no write or wildcard privileges.' },
        { vi: 'Khai báo `ExternalSecret` với `refreshInterval: "15m"`, `creationPolicy: Owner` và ánh xạ rõ khóa `DB_URL`, `API_SIGNING_KEY`.', en: 'Author an `ExternalSecret` with `refreshInterval: "15m"`, `creationPolicy: Owner`, and explicit key mappings.' },
        { vi: 'Thêm annotation `reloader.stakater.com/auto: "true"` trên Deployment hoặc cơ chế hot-reload của app để tự đọc secret mới sau khi rotate.', en: 'Pair rotation with app hot-reload or a secret-reloader annotation so pods adopt rotated credentials cleanly.' },
      ],
      configSkeleton: {
        filename: 'security/eso/checkout-external-secret.yaml',
        language: 'yaml',
        code: `apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: checkout-api-secrets
  namespace: prod
spec:
  refreshInterval: 15m
  secretStoreRef:
    name: vault-backend
    kind: ClusterSecretStore
  target:
    name: checkout-api-runtime
    creationPolicy: Owner
  data:
    - secretKey: DB_URL
      remoteRef:
        key: prod/checkout/database
        property: url
    - secretKey: STRIPE_API_KEY
      remoteRef:
        key: prod/checkout/payments
        property: api_key`,
      },
      verificationChecks: [
        {
          command: 'grep -E "refreshInterval:|creationPolicy: Owner" security/eso/checkout-external-secret.yaml',
          expected: { vi: 'Xác nhận chu kỳ tự refresh và quyền sở hữu lifecycle của ESO.', en: 'Confirms periodic secret refresh and clean ESO ownership lifecycle.' },
        },
        {
          command: '! grep -iqE "sk_live_|postgres://.*:.*@" security/eso/checkout-external-secret.yaml',
          expected: { vi: 'Exit code `0` — zero giá trị secret thô nằm trong manifest Git.', en: 'Exit code `0` — zero literal credentials committed inside Git.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao Vault trả `403 permission denied` dù policy đã viết `secret/prod/checkout/*`?', en: 'Why does Vault return `403 permission denied` when the policy grants `secret/prod/checkout/*` on KV v2?' },
          answer: { vi: 'KV v2 chèn thêm phân đoạn `/data/` vào API đọc thực tế — policy phải là `secret/data/prod/checkout/*` thay vì `secret/prod/checkout/*`.', en: 'KV v2 inserts `/data/` into read API paths — policies must reference `secret/data/prod/checkout/*`.' },
        },
        {
          question: { vi: 'Nếu secret bị xoay vòng trong Vault, pod đang chạy đọc env cũ hay mới?', en: 'Do running pods see rotated env vars automatically after ESO updates the K8s Secret?' },
          answer: { vi: 'Biến môi trường (`envFrom`) **không** tự cập nhật trong process đang sống; dùng volume mount (với app watch file) hoặc Reloader để trigger rolling restart khi checksum secret đổi.', en: 'Environment variables stay frozen for running processes; mount secrets as files with hot-reload or trigger controlled rolling restarts via Reloader.' },
        },
      ],
      tools: ['do-tool-devsecops', 'do-tool-k8s-core'],
      hint: {
        vi: 'Ở Vault production, bật `audit device` dạng file/syslog trước khi cấp credential động cho app.',
        en: 'Enable at least one Vault audit device so every secret read leaves a redacted forensic record.',
      },
      edgeCases: [
        { vi: 'Đặt `refreshInterval` quá ngắn (`10s`) trên hàng trăm app dễ gây rate-limit API Vault / AWS Secrets Manager và tăng phí.', en: 'Overly aggressive `refreshInterval` (`10s`) across large fleets spikes Secrets Manager API bills and Vault load.' },
        { vi: 'Cho `dataFrom.extract` toàn bộ path dễ lộ nhầm secret của service khác nếu phân quyền lỏng.', en: 'Prefer explicit `remoteRef` key mappings over broad wildcards to minimize unintended secret exposure.' },
        { vi: 'Cân nhắc `deletionPolicy: Retain` hoặc backup nếu vô tình xóa `ExternalSecret` làm mất Secret runtime đang chạy.', en: 'Understand `creationPolicy: Owner` deletion behavior so accidental GitOps prunes do not erase active secrets.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w14-trivy-iac-scanning',
      day: 1,
      title: 'Lab: Enforce Unified Trivy Image, IaC & Secret Gates in CI',
      difficulty: 'Medium',
      pattern: 'Shift-Left CVE / IaC Scanning',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://trivy.dev/docs/latest/',
      referenceSource: 'Trivy Docs',
      objective: {
        vi: 'Cấu hình file `trivy.yaml` và `.trivyignore.yaml` có hạn sử dụng (`expired_at`) để quét đồng thời CVE container, lỗi Terraform/K8s và secret trong pipeline.',
        en: 'Configure `trivy.yaml` and time-bounded `.trivyignore.yaml` exceptions enforcing CVE, Terraform/K8s misconfig, and secret scanning gates in CI.',
      },
      environment: 'Trivy CLI · GitHub Actions · YAML',
      prerequisites: [
        { vi: 'Đã chạy Docker multi-stage build từ Tuần 5 và Terraform từ Tuần 9.', en: 'Built multi-stage images (Week 5) and Terraform stacks (Week 9).' },
        { vi: 'Hiểu khác nhau giữa `fixed` và `unfixed` CVEs.', en: 'Understand why unfixed upstream CVEs require tracked exceptions rather than blind ignores.' },
      ],
      steps: [
        { vi: 'Tạo `trivy.yaml` chuẩn cho team: `severity: [HIGH, CRITICAL]`, `exit-code: 1`, `ignore-unfixed: true`, bật đủ scanners `vuln,misconfig,secret`.', en: 'Define `trivy.yaml` failing on `HIGH,CRITICAL`, enabling `vuln,misconfig,secret` scanners.' },
        { vi: 'Tạo mẫu `.trivyignore.yaml` bắt buộc ghi `statement` (lý do miễn trừ) và `expired_at` (tối đa 30–60 ngày) thay vì ignore vô thời hạn.', en: 'Write `.trivyignore.yaml` requiring a justification `statement` and explicit `expired_at` date for every temporary exception.' },
        { vi: 'Chạy 2 lệnh cục bộ quét source (`trivy fs .`) và image (`trivy image`) để kiểm chứng báo cáo bảng và mã thoát.', en: 'Run both `trivy fs .` and `trivy image` locally to confirm clean exit-code gating.' },
      ],
      configSkeleton: {
        filename: 'security/trivy/trivy.yaml',
        language: 'yaml',
        code: `severity:
  - HIGH
  - CRITICAL
exit-code: 1
ignore-unfixed: true
scan:
  scanners:
    - vuln
    - misconfig
    - secret
  skip-dirs:
    - node_modules
    - .git
misconfiguration:
  include-non-failures: false
secret:
  config: ""`,
      },
      verificationChecks: [
        {
          command: 'trivy fs --config security/trivy/trivy.yaml .',
          expected: { vi: 'Exit code `0` khi không có CVE nghiêm trọng, secret lộ hay lỗi IaC HIGH/CRITICAL.', en: 'Exit code `0` when zero HIGH/CRITICAL CVEs, secrets, or IaC misconfigs remain.' },
        },
        {
          command: 'trivy config --severity HIGH,CRITICAL --exit-code 1 infra/',
          expected: { vi: 'Chặn mọi lỗi cấu hình Terraform/K8s nguy hiểm trước khi merge PR.', en: 'Fails CI immediately on high-severity Terraform or K8s misconfigurations.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao cùng một image hôm qua CI pass nhưng hôm nay tự nhiên fail dù không ai sửa code?', en: 'Why did the exact same unchanged image pass Trivy yesterday and fail today?' },
          answer: { vi: 'Cơ sở dữ liệu CVE cập nhật mỗi vài giờ — một lỗ hổng mới vừa được công bố trong base image hoặc thư viện. Hãy rebuild trên base image mới hơn hoặc tạo exception có `expired_at` kèm ticket vá.', en: 'Vulnerability DBs refresh continuously as new CVEs publish. Rebuild against patched base images or log a time-boxed exception with a remediation ticket.' },
        },
        {
          question: { vi: 'Vì sao không nên dùng file `.trivyignore` text phẳng không ghi ngày hết hạn?', en: 'Why prefer `.trivyignore.yaml` over a flat `.trivyignore` text file?' },
          answer: { vi: 'Định dạng YAML hỗ trợ `expired_at` bắt buộc Trivy tự fail lại khi đến hạn, ngăn rủi ro "tắt cảnh báo tạm rồi quên suốt 2 năm".', en: 'YAML supports `expired_at`, automatically re-failing CI once waivers expire so temporary ignores never become permanent blind spots.' },
        },
      ],
      tools: ['do-tool-devsecops', 'do-tool-gh-actions'],
      hint: {
        vi: 'Thêm `cache` cho thư mục Trivy DB trong GitHub Actions để giảm thời gian tải database mỗi lần chạy PR.',
        en: 'Cache Trivy’s vulnerability DB in CI (or run a scheduled mirror) to shave seconds off PR checks and avoid rate limits.',
      },
      edgeCases: [
        { vi: 'Bỏ sót file `.env.local` trong `.gitignore` nhưng vẫn dính vào Docker build context (kiểm tra `.dockerignore`).', en: 'Secret files excluded from Git can still sneak into image layers unless blocked in `.dockerignore`.' },
        { vi: 'Cần quét cả `CRITICAL` trên **base image đã push** theo lịch hằng đêm (nightly), không chỉ lúc PR mở.', en: 'Schedule nightly scans against deployed production digests so newly disclosed zero-days page promptly.' },
        { vi: 'Chỉ dựa vào 1 máy quét có thể bỏ sót pattern riêng của công ty — tùy biến rule regex cho prefix token nội bộ.', en: 'Add custom regex rules for internal API token prefixes that generic secret scanners miss.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w14-sbom-cosign-slsa',
      day: 2,
      title: 'Lab: Generate a CycloneDX SBOM & Keylessly Sign Images with Cosign',
      difficulty: 'Hard',
      pattern: 'SBOM & Keyless Signing (SLSA)',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.sigstore.dev/',
      referenceSource: 'Sigstore Docs',
      objective: {
        vi: 'Viết job GitHub Actions dùng quyền `id-token: write` tối thiểu, pin commit SHA, xuất SBOM CycloneDX từ image digest bất biến, ký keyless bằng Cosign và đính kèm attestation.',
        en: 'Author a least-privilege GitHub Actions job (`id-token: write`) generating a CycloneDX SBOM from an immutable image digest, keylessly signing it with Cosign, and attaching provenance attestation.',
      },
      environment: 'GitHub Actions · Trivy · Cosign v2 · GHCR',
      prerequisites: [
        { vi: 'Hiểu OIDC federation (`id-token: write`) từ Tuần 8.', en: 'Familiar with GitHub Actions OIDC (`id-token: write`) from Week 8.' },
        { vi: 'Biết sự khác biệt giữa image tag `:v1.0` và immutable digest `@sha256:...`.', en: 'Understand immutable OCI digests (`@sha256:...`) vs mutable tags.' },
      ],
      steps: [
        { vi: 'Khai báo `permissions` cấp job: `contents: read`, `packages: write`, `id-token: write` (tuyệt đối không bật `write-all`).', en: 'Scope job permissions strictly to `contents: read`, `packages: write`, and `id-token: write`.' },
        { vi: 'Dùng output `steps.build.outputs.digest` để luôn tham chiếu `ghcr.io/org/app@${DIGEST}` trong mọi bước scan/SBOM/sign.', en: 'Reference `ghcr.io/org/app@${DIGEST}` from the build step output across Trivy, SBOM, and Cosign commands.' },
        { vi: 'Tạo `sbom.cdx.json` bằng Trivy, ký image bằng `cosign sign --yes` và đính kèm SBOM bằng `cosign attest --type cyclonedx`.', en: 'Emit `sbom.cdx.json` with Trivy, run `cosign sign --yes`, and bind it via `cosign attest --type cyclonedx`.' },
        { vi: 'Xác minh lại bằng `cosign verify` chỉ chấp nhận `certificate-identity-regexp` khớp đúng workflow `main`.', en: 'Verify signatures with `cosign verify` pinned strictly to the trusted workflow identity and OIDC issuer.' },
      ],
      configSkeleton: {
        filename: '.github/workflows/sign-and-sbom.yml',
        language: 'yaml',
        code: `name: sign-and-attest
on:
  push:
    branches: [main]
permissions:
  contents: read
  packages: write
  id-token: write
jobs:
  attest:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
      - uses: sigstore/cosign-installer@3454372f43399081f03b144f973992329524c509 # v3.7.0
      - name: Scan, emit SBOM, and keylessly sign digest
        env:
          IMAGE_DIGEST: \${{ needs.build.outputs.image_digest }}
        run: |
          set -euo pipefail
          trivy image --format cyclonedx --output sbom.cdx.json "$IMAGE_DIGEST"
          cosign sign --yes "$IMAGE_DIGEST"
          cosign attest --yes --predicate sbom.cdx.json --type cyclonedx "$IMAGE_DIGEST"`,
      },
      verificationChecks: [
        {
          command: 'cosign verify "$IMAGE_DIGEST" --certificate-identity-regexp "^https://github.com/org/app/.github/workflows/sign-and-sbom.yml@refs/heads/main$" --certificate-oidc-issuer "https://token.actions.githubusercontent.com"',
          expected: { vi: 'Xác nhận chữ ký hợp lệ trong Rekor log và khớp đúng workflow phát hành.', en: 'Validates signature against Rekor and proves it came from the exact trusted workflow.' },
        },
        {
          command: 'jq -e \'.bomFormat == "CycloneDX" and (.components | length > 0)\' sbom.cdx.json',
          expected: { vi: 'File SBOM đúng chuẩn CycloneDX và chứa danh sách thư viện đầy đủ.', en: 'Valid CycloneDX SBOM containing non-empty dependency components.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao không dùng `cosign sign` cho repository private nếu bạn lo lộ tên image trên public Rekor log?', en: 'What privacy trade-off applies when using public Sigstore Rekor with private repositories?' },
          answer: { vi: 'Rekor công khai ghi lại certificate identity (URL repo/workflow) và digest — dù không lộ source code, tên repo private vẫn hiển thị nếu không cấu hình private Sigstore/Rekor hoặc KMS key signing nội bộ.', en: 'Public Rekor logs publish the Fulcio certificate identity (repo/workflow URI) and digest metadata. Regulated orgs can run private Rekor or AWS KMS-backed Cosign keys.' },
        },
        {
          question: { vi: 'Chuyện gì xảy ra nếu dùng `cosign sign` với biến truyền thẳng `${{ github.event.pull_request.title }}` trong `run:`?', en: 'Why must untrusted GitHub event fields never be interpolated directly inside `run:` shell commands?' },
          answer: { vi: 'Dính lỗ hổng **script injection** (attacker đặt tiêu đề PR chứa `$(...)` để lấy quyền job). Luôn truyền qua biến `env:` rồi quote kép `"$VAR"`.', en: 'Direct interpolation opens **script injection** via crafted PR titles or branches. Always bind values via `env:` and double-quote them.' },
        },
      ],
      tools: ['do-tool-devsecops', 'do-tool-gh-actions'],
      hint: {
        vi: 'Thay hash SHA mẫu của GitHub Action bằng SHA commit chính thức mới nhất khi áp dụng thực tế cho repo thật.',
        en: 'Always verify third-party action commit SHAs directly against official release tags when adopting workflows.',
      },
      edgeCases: [
        { vi: 'Job `build` chưa upload/pass `image_digest` qua `outputs` hoặc thiếu `needs: build` khiến `$IMAGE_DIGEST` rỗng.', en: 'Verify `needs: build` passes a real `repo@sha256:...` digest output rather than an empty string.' },
        { vi: 'Quyền `packages: write` không cần thiết nếu tách job `verify` riêng (nguyên tắc separation of duties).', en: 'Separate signing (`packages: write`) from verification jobs so read-only checks never hold publish rights.' },
        { vi: 'Phải khóa nhánh `main` và bật branch protection required reviewers để chặn đẩy workflow sửa đổi lách luật.', en: 'Enforce branch protection and CODEOWNERS on `.github/workflows/` so attackers cannot alter signing policies.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w14-opa-policy-as-code',
      day: 3,
      title: 'Lab: Write & Test OPA Rego Admission Policies with Conftest',
      difficulty: 'Medium',
      pattern: 'Policy-as-Code & Runtime Audit',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.openpolicyagent.org/docs/latest/',
      referenceSource: 'OPA Docs',
      objective: {
        vi: 'Viết file chính sách Rego chặn 3 lỗi bảo mật Kubernetes kinh điển (`:latest`, thiếu `runAsNonRoot: true`, `privileged: true`) và kiểm thử bằng `conftest test` + unit test.',
        en: 'Write OPA Rego policies rejecting three classic K8s risks (`:latest` image tags, missing `runAsNonRoot`, and `privileged: true`) verified via `conftest test`.',
      },
      environment: 'OPA / Conftest CLI · Kubernetes YAML',
      prerequisites: [
        { vi: 'Hiểu cấu trúc manifest `Deployment` (`spec.template.spec.containers`).', en: 'Know Kubernetes `Deployment` pod spec paths.' },
        { vi: 'Nắm khái niệm admission webhook vs CI manifest gating.', en: 'Understand how CI `conftest` complements in-cluster Gatekeeper/Kyverno admission.' },
      ],
      steps: [
        { vi: 'Viết `policy/k8s_security.rego` với package `main` chứa 3 rule `deny contains msg if { ... }` (cú pháp Rego v1).', en: 'Author `policy/k8s_security.rego` under `package main` with three Rego v1 `deny contains msg if` rules.' },
        { vi: 'Tạo 1 file `bad-deploy.yaml` (dùng `:latest`, root, privileged) và 1 file `good-deploy.yaml` (pinned `@sha256`, non-root UID 65532, readOnlyRootFilesystem).', en: 'Create a failing `bad-deploy.yaml` fixture and a hardened `good-deploy.yaml` fixture.' },
        { vi: 'Chạy `conftest test` trên cả hai file để khẳng định chặn đúng 3 lỗi ở file xấu và trả pass `0 failures` trên file chuẩn.', en: 'Run `conftest test` on both fixtures confirming three denials on the bad manifest and zero failures on the hardened one.' },
      ],
      configSkeleton: {
        filename: 'policy/k8s_security.rego',
        language: 'rego',
        code: `package main

import rego.v1

deny contains msg if {
  input.kind == "Deployment"
  c := input.spec.template.spec.containers[_]
  endswith(c.image, ":latest")
  msg := sprintf("container %q must not use mutable :latest tag", [c.name])
}

deny contains msg if {
  input.kind == "Deployment"
  c := input.spec.template.spec.containers[_]
  not c.securityContext.runAsNonRoot
  msg := sprintf("container %q must set securityContext.runAsNonRoot=true", [c.name])
}

deny contains msg if {
  input.kind == "Deployment"
  c := input.spec.template.spec.containers[_]
  c.securityContext.privileged == true
  msg := sprintf("container %q must not run privileged", [c.name])
}`,
      },
      verificationChecks: [
        {
          command: 'conftest test fixtures/good-deploy.yaml -p policy/',
          expected: { vi: 'Exit code `0`, `0 failures` — manifest chuẩn vượt qua mọi chính sách.', en: 'Exit code `0`, `0 failures` — hardened deployment passes all rules.' },
        },
        {
          command: 'conftest test fixtures/bad-deploy.yaml -p policy/',
          expected: { vi: 'Exit code khác `0` và báo chính xác cả 3 lỗi vi phạm `:latest`, `runAsNonRoot`, `privileged`.', en: 'Non-zero exit printing all three explicit Rego denial messages.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Rule `runAsNonRoot` báo fail dù team đã set `runAsNonRoot: true` ở `spec.template.spec.securityContext` (cấp Pod) — vì sao?', en: 'Why does the Rego rule reject a manifest that sets `runAsNonRoot: true` at Pod level rather than container level?' },
          answer: { vi: 'Policy trên mới kiểm tra cấp container (`c.securityContext`). Cần cải tiến kiểm tra `pod_sc.runAsNonRoot == true` OR `c.securityContext.runAsNonRoot == true` (nhưng cấm container ghi đè thành `false`).', en: 'The rule only inspects container-level `securityContext`. Check pod-level defaults merged with container overrides (and reject explicit `false` overrides).' },
        },
        {
          question: { vi: 'Làm sao áp dụng rule mới lên cụm Kubernetes đang có 50 service cũ mà không làm sập deploy?', en: 'How do you roll out new admission policies on an existing cluster without blocking legacy teams overnight?' },
          answer: { vi: 'Triển khai theo 3 pha: `dryrun`/audit mode (2 tuần đo vi phạm) → `warn` (hiển thị cảnh báo khi `kubectl apply`) → `deny` từng namespace hoặc chỉ áp cho resource tạo mới.', en: 'Phase rollout across three stages: `dryrun`/audit metrics first, `warn` feedback next, then `deny` per namespace once legacy services remediate.' },
        },
      ],
      tools: ['do-tool-devsecops', 'do-tool-k8s-core'],
      hint: {
        vi: 'Kiểm tra thêm `not contains(c.image, "@sha256:")` thay vì chỉ chặn `:latest` để ép deploy hoàn toàn bằng digest bất biến.',
        en: 'Tighten the tag rule to require `@sha256:` digests if your platform wants full immutability beyond banning `:latest`.',
      },
      edgeCases: [
        { vi: 'Container dạng `initContainers` hoặc `ephemeralContainers` cũng có thể chạy privileged — nhớ lặp kiểm tra chúng!', en: 'Extend rules to cover `initContainers` as well as standard `containers`.' },
        { vi: 'Khai báo `image: nginx` không có `:tag` vẫn mặc định tải `:latest` dù `endswith(..., ":latest")` trả `false`.', en: 'Bare image names without any tag (`nginx`) silently resolve to `:latest` and slip past `endswith(":latest")`.' },
        { vi: 'Phiên bản Rego v0 (`deny[msg] { ... }`) khác Rego v1 (`deny contains msg if { ... }`) — giữ nhất quán phiên bản OPA.', en: 'Keep OPA/Conftest versions pinned consistently when adopting Rego v1 `import rego.v1` syntax.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w14-runtime-hardening-audit',
      day: 4,
      title: 'Drill: Harden Pod Runtime Security Context & Audit Policy',
      difficulty: 'Easy',
      pattern: 'Policy-as-Code & Runtime Audit',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Áp dụng chuẩn Pod Security Restricted cho một workload production (`seccomp`, drop capabilities, read-only rootfs, `emptyDir` `/tmp`, tắt automount token) và cấu hình K8s Audit Policy ghi lại thao tác nhạy cảm.',
        en: 'Harden a production Pod spec to Pod Security Restricted standards (`seccomp`, dropped caps, read-only rootfs, disabled token automount) and review API audit policy rules.',
      },
      environment: 'Kubernetes 1.30+ · kubectl · YAML',
      prerequisites: [
        { vi: 'Hiểu Docker non-root và read-only rootfs từ Tuần 5.', en: 'Familiar with non-root users and read-only filesystems from Week 5.' },
        { vi: 'Biết cơ chế `automountServiceAccountToken` trong Kubernetes RBAC.', en: 'Know why unused ServiceAccount tokens expose cluster API risk.' },
      ],
      steps: [
        { vi: 'Tắt `automountServiceAccountToken: false` nếu ứng dụng không gọi Kubernetes API.', en: 'Set `automountServiceAccountToken: false` on pods that never query the Kubernetes API.' },
        { vi: 'Đặt `runAsNonRoot: true`, `runAsUser: 65532`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]` và `seccompProfile.type: RuntimeDefault`.', en: 'Apply `runAsNonRoot: true`, `runAsUser: 65532`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `drop: ["ALL"]`, and `seccompProfile: RuntimeDefault`.' },
        { vi: 'Mount `emptyDir` nhỏ (sizeLimit `64Mi`) tại `/tmp` nếu app/runtime cần ghi file tạm.', en: 'Mount a size-limited `emptyDir` (`64Mi`) at `/tmp` for ephemeral runtime writes.' },
      ],
      configSkeleton: {
        filename: 'security/runtime/hardened-pod.yaml',
        language: 'yaml',
        code: `apiVersion: v1
kind: Pod
metadata:
  name: api-hardened
  namespace: prod
  labels:
    app: checkout-api
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 65532
    runAsGroup: 65532
    fsGroup: 65532
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: api
      image: ghcr.io/org/checkout-api@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
      volumeMounts:
        - name: tmp
          mountPath: /tmp
  volumes:
    - name: tmp
      emptyDir:
        sizeLimit: 64Mi`,
      },
      verificationChecks: [
        {
          command: 'grep -E "automountServiceAccountToken: false|readOnlyRootFilesystem: true|RuntimeDefault" security/runtime/hardened-pod.yaml',
          expected: { vi: 'Đủ cả 3 lớp gia cố runtime trọng yếu.', en: 'Confirms all three critical runtime hardening controls.' },
        },
        {
          command: 'kubectl apply --dry-run=client -f security/runtime/hardened-pod.yaml',
          expected: { vi: 'Cú pháp manifest Kubernetes hợp lệ (không lỗi schema).', en: 'Passes Kubernetes schema validation cleanly.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Bật `readOnlyRootFilesystem: true` làm Nginx hoặc app crash với `Permission denied /var/cache/nginx` — xử lý thế nào?', en: 'Enabling `readOnlyRootFilesystem: true` crashes Nginx with `Read-only file system` on `/var/cache/nginx` — how do you fix it?' },
          answer: { vi: 'Không tắt `readOnlyRootFilesystem`! Chỉ mount `emptyDir` đúng thư mục tạm cần ghi (`/var/cache/nginx`, `/var/run`, `/tmp`) kèm `sizeLimit`.', en: 'Keep `readOnlyRootFilesystem: true` and mount bounded `emptyDir` volumes exclusively on required temp paths (`/var/cache/nginx`, `/var/run`, `/tmp`).' },
        },
        {
          question: { vi: 'Tại sao `capabilities.drop: ["ALL"]` lại có tác dụng bảo mật cao?', en: 'Why does `capabilities.drop: ["ALL"]` dramatically limit container escape risk?' },
          answer: { vi: 'Gỡ bỏ các quyền kernel nguy hiểm như `CAP_NET_RAW` (giả mạo gói), `CAP_SYS_PTRACE` hoặc `CAP_CHOWN` mà web app thông thường hoàn toàn không cần.', en: 'It strips unnecessary kernel privileges such as `CAP_NET_RAW`, `CAP_SYS_PTRACE`, and `CAP_CHOWN` that normal web services never need.' },
        },
      ],
      tools: ['do-tool-devsecops', 'do-tool-k8s-core'],
      hint: {
        vi: 'Gắn nhãn namespace `pod-security.kubernetes.io/enforce: restricted` để Kubernetes API Server tự bảo vệ không cần cài thêm add-on.',
        en: 'Label production namespaces `pod-security.kubernetes.io/enforce: restricted` to get built-in admission enforcement for free.',
      },
      edgeCases: [
        { vi: 'Bind cổng `< 1024` (như 80/443) với non-root user sẽ fail — đổi app sang listen cổng `8080`/`8443`.', en: 'Non-root processes cannot bind privileged ports below 1024 — run services on `8080`/`8443`.' },
        { vi: 'Không set `sizeLimit` cho `emptyDir` cho phép container ghi đầy ổ đĩa ephemeral của worker node.', en: 'Unbounded `emptyDir` mounts can fill worker-node ephemeral storage and evict neighbor pods.' },
        { vi: 'K8s Audit Policy không nên log level `RequestResponse` cho Secret vì sẽ in nguyên nội dung secret vào log!', en: 'Log Kubernetes `secrets` events at `Metadata` level — never `RequestResponse` — to avoid leaking values into audit logs.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w14-leaked-secret-git-incident',
      day: 5,
      title: 'Incident: Contain & Rotate a Leaked Credential in Git History',
      difficulty: 'Hard',
      pattern: 'Dynamic Secrets & Rotation',
      exerciseType: 'incident',
      timeboxMinutes: 35,
      referenceUrl: 'https://owasp.org/www-project-top-10-ci-cd-security-risks/',
      referenceSource: 'OWASP CI/CD Top 10',
      objective: {
        vi: 'Thực thi playbook ứng phó khẩn cấp khi một AWS key/API token bị lộ trong commit Git: thu hồi ngay lập tức, điều tra audit log (CloudTrail), xoay vòng secret an toàn, quét lại repo bằng `gitleaks` và dọn history bằng `git filter-repo`.',
        en: 'Execute containment for a credential committed to Git: revoke immediately, audit CloudTrail usage, rotate callers safely, scan the repo with `gitleaks`, and purge history with `git filter-repo`.',
      },
      environment: 'AWS CLI v2 · gitleaks · git filter-repo · Bash',
      prerequisites: [
        { vi: 'Hiểu tại sao `git revert` không xóa bỏ credential khỏi Git history.', en: 'Understand why `git revert` keeps leaked secrets readable in historical commits.' },
        { vi: 'Nắm quy tắc điều tra identity qua `aws cloudtrail lookup-events`.', en: 'Basic familiarity querying `aws cloudtrail lookup-events`.' },
      ],
      steps: [
        { vi: 'Phút 0–5 (Containment): vô hiệu hóa/revoke key ngay lập tức (`update-access-key --status Inactive` hoặc revoke token) — coi như bot đã quét từ giây đầu tiên.', en: 'Minute 0–5 (Contain): immediately deactivate the leaked key/token — assume automated scraping occurred within seconds.' },
        { vi: 'Phút 5–15 (Forensics): truy vấn CloudTrail lọc theo `AccessKeyId` tìm IP lạ, lời gọi `iam:*`, `sts:*`, `s3:GetObject` hoặc `ec2:RunInstances`.', en: 'Minute 5–15 (Audit): query CloudTrail for the exposed `AccessKeyId` spotting unexpected IPs or privilege/data events.' },
        { vi: 'Phút 15–25 (Rotate & Fix): chuyển workload sang OIDC / Vault secret động thay vì tạo lại key tĩnh mới.', en: 'Minute 15–25 (Rotate): migrate the affected service onto OIDC or Vault/ESO dynamic secrets instead of issuing another static key.' },
        { vi: 'Phút 25–35 (Clean & Prevent): chạy `gitleaks detect` kiểm tra toàn repo, dọn history bằng `git filter-repo` (chỉ sau khi phối hợp force-push team) và bật push protection.', en: 'Minute 25–35 (Clean & Prevent): sweep the repo with `gitleaks`, coordinate `git filter-repo` cleanup, and enable GitHub Push Protection.' },
      ],
      configSkeleton: {
        filename: 'scripts/contain-leaked-aws-key.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

IAM_USER="\${1:?usage: $0 <iam-user> <access-key-id> <iso-start-utc>}"
KEY_ID="\${2:?missing access key id}"
START_TIME="\${3:?missing ISO start time, e.g. 2027-10-01T00:00:00Z}"

echo "=== 1. Disable exposed key immediately ==="
aws iam update-access-key \\
  --user-name "$IAM_USER" \\
  --access-key-id "$KEY_ID" \\
  --status Inactive

echo "=== 2. Audit CloudTrail activity since leak ==="
aws cloudtrail lookup-events \\
  --lookup-attributes "AttributeKey=AccessKeyId,AttributeValue=$KEY_ID" \\
  --start-time "$START_TIME" \\
  --query "Events[].{Time:EventTime,Event:EventName,Source:EventSource,IP:SourceIPAddress,UA:UserAgent}" \\
  --output table

echo "=== 3. Scan full Git history for other secrets ==="
gitleaks detect --source . --redact --verbose`,
      },
      verificationChecks: [
        {
          command: 'bash -n scripts/contain-leaked-aws-key.sh && shellcheck scripts/contain-leaked-aws-key.sh',
          expected: { vi: 'Pass cú pháp và ShellCheck sạch cảnh báo.', en: 'Passes `bash -n` and `shellcheck` with zero issues.' },
        },
        {
          command: 'gitleaks detect --source . --redact --exit-code 1',
          expected: { vi: 'Exit code `0` sau khi quét sạch không còn secret lộ mới (cờ `--redact` không in key ra CI log).', en: 'Exit code `0` confirming clean repo while `--redact` keeps findings out of logs.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao phải dùng cờ `--redact` khi chạy `gitleaks` trên CI?', en: 'Why always pass `--redact` when running secret scanners inside CI?' },
          answer: { vi: 'Không có `--redact`, scanner có thể in chính nguyên văn mật khẩu bị rò rỉ ra stdout/CI logs — tạo thêm 1 chỗ lộ secret thứ hai!', en: 'Without `--redact`, scanners echo exposed secrets verbatim into CI logs, duplicating the leak into another system.' },
        },
        {
          question: { vi: 'Có cần `git filter-repo` nếu key đã bị vô hiệu hóa hoàn toàn?', en: 'Should you still rewrite history with `git filter-repo` after revoking the key?' },
          answer: { vi: 'Có để đáp ứng kiểm toán (compliance) và làm sạch kết quả scanner CI, nhưng chỉ là bước phụ **sau** khi revoke — vì ai đã clone repo cũ vẫn giữ bản sao.', en: 'Yes for compliance and clean future scans, but treat it strictly as follow-up hygiene **after** revocation since prior clones retain old commits.' },
        },
      ],
      tools: ['do-tool-devsecops', 'do-tool-aws-core', 'do-tool-git'],
      hint: {
        vi: 'Ghi chú tắt tạm `--status Inactive` trước khi `--delete` để nếu có job prod bị ảnh hưởng vẫn có thể kiểm tra event chính xác trong CloudTrail.',
        en: 'Deactivate (`Inactive`) immediately before deleting so you preserve forensics while halting unauthorized calls instantly.',
      },
      edgeCases: [
        { vi: 'Bỏ sót secret nằm trong commit PR đã đóng, Git stash, artifact CI hoặc Docker image layer cũ.', en: 'Check closed PR refs, CI artifacts, and published container layers in addition to `main`.' },
        { vi: 'Nếu token bị lộ có quyền `iam:CreateAccessKey`, kẻ tấn công có thể đã tạo key phụ hoặc backdoor role — phải rà soát toàn bộ IAM account.', en: 'If the leaked key held IAM write permissions, audit for newly minted keys, roles, or trust-policy backdoors.' },
        { vi: 'Thông báo security lead để mở incident SEV1/SEV2 nếu phát hiện IP lạ đã truy xuất dữ liệu khách hàng.', en: 'Escalate immediately to security/legal teams whenever CloudTrail confirms unauthorized data access.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w14-supply-chain-ci-gate',
      day: 6,
      title: 'Lab: Complete Signed SBOM CI Gate + Admission & Rotation Workflow',
      difficulty: 'Hard',
      pattern: 'SBOM & Keyless Signing (SLSA)',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://slsa.dev/',
      referenceSource: 'SLSA Framework',
      objective: {
        vi: 'Kết nối trọn vẹn pipeline DevSecOps end-to-end: Secret scan (`gitleaks`) → Trivy IaC/Image → SBOM CycloneDX → Cosign keyless sign → OPA Conftest gate → ESO secret sync.',
        en: 'Assemble an end-to-end DevSecOps pipeline linking `gitleaks`, Trivy IaC/image scanning, CycloneDX SBOM generation, keyless Cosign signing, OPA `conftest` gating, and ESO runtime secrets.',
      },
      environment: 'GitHub Actions · Trivy · Cosign · Conftest · gitleaks',
      prerequisites: [
        { vi: 'Hoàn thành các bài tập Vault/ESO, Trivy, Cosign, OPA và Runtime trong Tuần 14.', en: 'Completed Week 14’s ESO, Trivy, Cosign, OPA, and runtime hardening exercises.' },
        { vi: 'Hiểu cơ chế `needs:` giữa các job có mức quyền khác nhau trong GitHub Actions.', en: 'Understand isolating privileged publish jobs behind `needs:` gates.' },
      ],
      steps: [
        { vi: 'Thiết kế 3 job tách biệt quyền: `security-checks` (`contents: read` — chạy gitleaks, trivy config, conftest), `build-and-sign` (`packages: write`, `id-token: write`), và `verify-deploy` (`contents: read`).', en: 'Split permissions across three jobs: `security-checks` (read-only), `build-and-sign` (publish + OIDC), and `verify-deploy` (read-only verify).' },
        { vi: 'Ghi `SBOM` và kết quả `trivy` dưới dạng GitHub Actions artifact + attestation gắn digest.', en: 'Attach CycloneDX SBOMs as OCI attestations bound directly to the immutable image digest.' },
        { vi: 'Chặn mọi bước deploy nếu `conftest`, `trivy` hoặc `cosign verify` trả khác `0`.', en: 'Ensure deployment stays blocked whenever `conftest`, `trivy`, or `cosign verify` fails.' },
        { vi: 'Chạy kiểm chứng toàn bộ local checks (`gitleaks`, `trivy config`, `conftest`) và rà soát không còn biến secret tĩnh hay tag `:latest`.', en: 'Run the local check suite (`gitleaks`, `trivy config`, `conftest`) and confirm zero static secrets or `:latest` tags.' },
      ],
      configSkeleton: {
        filename: '.github/workflows/devsecops-gate.yml',
        language: 'yaml',
        code: `name: devsecops-release-gate
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  policy-and-secrets:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          fetch-depth: 0
      - name: Scan secrets (redacted)
        run: gitleaks detect --source . --redact --exit-code 1
      - name: Scan IaC & K8s misconfigs
        run: trivy config --severity HIGH,CRITICAL --exit-code 1 infra/ k8s/
      - name: Enforce OPA policy-as-code
        run: conftest test k8s/ -p policy/

  verify-release:
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    needs: [policy-and-secrets]
    runs-on: ubuntu-latest
    steps:
      - name: Verify signed digest before deploy
        env:
          IMAGE_DIGEST: \${{ vars.RELEASE_IMAGE_DIGEST }}
        run: |
          cosign verify "$IMAGE_DIGEST" \\
            --certificate-identity-regexp "^https://github.com/org/app/.github/workflows/sign-and-sbom.yml@refs/heads/main$" \\
            --certificate-oidc-issuer "https://token.actions.githubusercontent.com"`,
      },
      verificationChecks: [
        {
          command: 'gitleaks detect --source . --redact --exit-code 1 && trivy config --severity HIGH,CRITICAL --exit-code 1 infra/',
          expected: { vi: 'Không có secret rò rỉ hay lỗi IaC HIGH/CRITICAL.', en: 'Zero leaked secrets or HIGH/CRITICAL IaC misconfigurations.' },
        },
        {
          command: 'conftest test fixtures/good-deploy.yaml -p policy/',
          expected: { vi: 'Chính sách OPA xác nhận manifest triển khai sạch 100%.', en: 'OPA policies pass cleanly against production deployment manifests.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao bước `actions/checkout` trong job quét `gitleaks` phải bật `fetch-depth: 0`?', en: 'Why set `fetch-depth: 0` when running `gitleaks` inside GitHub Actions?' },
          answer: { vi: 'Mặc định checkout shallow (`fetch-depth: 1`) chỉ kéo 1 commit cuối nên bỏ sót secret bị lén commit ở đầu nhánh PR trước đó.', en: 'Default shallow checkouts fetch only the tip commit, hiding credentials introduced earlier in the same pull request.' },
        },
        {
          question: { vi: 'Nếu muốn chạy xác minh chữ ký Cosign trực tiếp trong Kubernetes cluster thay vì chỉ ở CI thì dùng công cụ nào?', en: 'Which controllers enforce Cosign signatures right inside Kubernetes admission?' },
          answer: { vi: 'Dùng **Kyverno** (`verifyImages` rule) hoặc **Sigstore policy-controller** để ngay cả khi có ai `kubectl apply` tay bỏ qua CI, image chưa ký vẫn bị API Server từ chối.', en: 'Deploy **Kyverno** (`verifyImages`) or Sigstore **policy-controller** so even manual `kubectl apply` calls bypassing CI cannot schedule unsigned images.' },
        },
      ],
      tools: ['do-tool-devsecops', 'do-tool-gh-actions', 'do-tool-k8s-core'],
      hint: {
        vi: 'Thêm `permissions: contents: read` ở cấp root workflow để mọi job mới mặc định chỉ có quyền đọc trừ khi khai báo rõ ngoại lệ.',
        en: 'Keep top-level workflow permissions at `contents: read` so new jobs inherit least privilege by default.',
      },
      edgeCases: [
        { vi: 'Bật `pull_request_target` không cần thiết sẽ cấp quyền secrets cho code untrusted từ fork.', en: 'Never combine `pull_request_target` with checking out untrusted fork HEAD commits.' },
        { vi: 'Lỡ pass `vars.RELEASE_IMAGE_DIGEST` dạng tag thay vì `@sha256:...` sẽ vô hiệu hóa tính bất biến.', en: 'Validate in shell that `$IMAGE_DIGEST` strictly matches `@sha256:[a-f0-9]{64}` before calling `cosign verify`.' },
        { vi: 'Khi kiểm toán, lưu trữ báo cáo SARIF + SBOM + kết quả test policy tối thiểu 90 ngày làm bằng chứng compliance.', en: 'Retain signed SBOMs, SARIF scan summaries, and policy proofs to satisfy compliance audits swiftly.' },
      ],
    },
  ],
});
