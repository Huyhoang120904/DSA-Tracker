# DevOps Track — Design & Contract (Unified Content Schema v2)

## Goal
Add a third **15-week / 105-day** track, **DevOps & SRE**, to Cadence on the shared track engine and Unified Content Schema v2 (`src/content/schema.ts`, `src/content/compile.ts`, `src/content/validate.ts`), honoring the exact same 9–6 cadence, spaced repetition, Theory → Practice flow, prerequisite DAG mindmap, lazy bundle splitting, WCAG AA token discipline, and CI verification as DSA and System Design.

**Zero-regression invariant:** DSA (`SCHEDULE.md`) and System Design (`SCHEDULE_SYSTEM_DESIGN.md`) behavior, storage keys, and generated schedules remain **byte-identical**.

## Confirmed Design Decisions (Issue #6 + v2 Parity)
- **Length & Scope:** 15 weeks · 105 days · 5 phases + 10 deep Foundations primers (`src/content/tracks/devops/`).
- **Track ID & Storage:** `TrackId = 'devops'`, storage key `cadence_devops_v1`.
- **Default Schedule Dates:** `2027-06-28` → `2027-10-10` (starts the Monday immediately after System Design ends on `2027-06-27`).
- **Cadence:** Mon–Fri 45–60 min evening slots (`weekday`), Sat review-queue clearance + light drill/incident (`saturday`), Sun full lab/incident + Sunday capsule (`sunday`).
- **Exercise Taxonomy:** `LabExercise` (`kind: 'lab'`) with `exerciseType: 'drill' | 'lab' | 'incident' | 'mock'`.
- **Timer Presets:** `{ practice: 30, mock: 45 }` (fits the 60m weekday cap).
- **Sunday Capsule Label:** `Postmortem & Runbook` / `Phân tích Sự cố & Runbook` (`CoreCsCategory` extended with `'Postmortem' | 'Runbook'`).
- **Tooling & Cloud Flavor:** Cloud-agnostic core + AWS for IaC/Cloud (Linux, Bash/Python, Docker, kind/Kubernetes, Helm/Argo CD, GitHub Actions, Terraform on AWS, Ansible/Packer, Prometheus/Grafana/OpenTelemetry, Vault/KMS/Trivy/Cosign/OPA).
- **LabWorkbench Tab 2 UX:** Numbered `steps` visible immediately; `configSkeleton` (filename/language labeled, copyable) and `verificationChecks` (copyable command + expected output) collapsed by default behind progressive reveal with a `Reveal all / Hide all` toggle.
- **TrackSwitcher 3-Track Layout:** Equal 3-column compact segmented control (`grid grid-cols-3`) inside the 240px desktop rail and mobile drawer showing Lucide icons + concise `compactLabel` (`DSA` · `SD` · `DevOps`) with full `title`/`aria-label`, zero orphan row, 44px mobile touch targets, zero horizontal overflow at 390px.
- **Language:** Vietnamese default (`vi`) + English (`en`), 100% bilingual coverage. Lesson titles, CLI commands, tool names, and YAML/HCL/Bash/Dockerfile configs remain English.
- **Generated Schedule:** `SCHEDULE_DEVOPS.md`, verified via `git diff --exit-code` in CI alongside `SCHEDULE.md` and `SCHEDULE_SYSTEM_DESIGN.md`.
- **Lazy Chunking:** Loaded exclusively via dynamic `import('./devops')` in `src/tracks/registry.ts`; `DevOpsDiagram.tsx` lazy-loaded via `React.lazy()` in `WeekTheorySection.tsx`.

## Community References
- [roadmap.sh/devops](https://roadmap.sh/devops)
- [90DaysOfDevOps](https://github.com/MichaelCade/90DaysOfDevOps)
- [bregman-arie/devops-exercises](https://github.com/bregman-arie/devops-exercises)
- [Google SRE Book](https://sre.google/sre-book/table-of-contents/) & [SRE Workbook](https://sre.google/workbook/table-of-contents/)
- [DORA Research](https://dora.dev/) (deployment frequency, lead time for changes, change failure rate, MTTR / failed deployment recovery time)
- Official docs: Linux/systemd, Nginx, Git, Docker, Kubernetes, Helm, Argo CD, GitHub Actions, Terraform, Ansible, Packer, AWS, Prometheus, Grafana, OpenTelemetry, HashiCorp Vault, Trivy, Sigstore/Cosign, SLSA, OPA

---

## Types & Engine Contracts

### `src/data/types.ts`
```ts
export type TrackId = 'dsa' | 'sysdesign' | 'devops';

export type LabExerciseType = 'drill' | 'lab' | 'incident' | 'mock';
export type StudyExerciseType = DesignExerciseType | LabExerciseType;

// CoreCsCategory extended with:
//   | 'Postmortem'
//   | 'Runbook'

export interface LabConfigSkeleton {
  filename: string; // e.g. 'Dockerfile', 'k8s/deployment.yaml', 'main.tf', '.github/workflows/ci.yml'
  language: string; // e.g. 'dockerfile', 'yaml', 'hcl', 'bash', 'python', 'nginx', 'promql'
  code: string;     // > 20 chars
}

export interface LabVerificationCheck {
  command: string;  // non-empty CLI command
  expected: string; // non-empty expected output / assertion
}

export interface LabExercise {
  kind: 'lab';
  id: string;                 // /^devops-w\d{1,2}-[a-z0-9-]+$/
  week: number;
  dayIndex: number;           // 0..104
  slotType: SlotType;
  title: string;
  difficulty: Difficulty;
  topic: string;
  pattern: string;            // core operational pattern
  exerciseType: LabExerciseType;
  timeboxMinutes: number;     // 20..60
  referenceUrl: string;       // https only
  referenceSource: string;
  objective: string;
  environment: string;        // e.g. 'Ubuntu 24.04 · Docker 27 · kind'
  prerequisites: string[];    // >= 2
  steps: string[];            // >= 3
  configSkeleton: LabConfigSkeleton;
  verificationChecks: LabVerificationCheck[]; // >= 2
  troubleshooting: DesignDeepDive[];          // >= 2 (reuses { question, answer })
  tools: string[];            // >= 1, ids from DEVOPS_TOOLKIT
  hint: string;               // > 10 chars
  edgeCases: string[];        // >= 3 hardening / failure checks (uses progress.checkedEdgeCases)
  isMockSession?: boolean;
}

export type StudyItem = Problem | DesignProblem | LabExercise;

export interface LabExerciseTranslation extends ProblemTranslation {
  objective: string;
  prerequisites: string[];
  steps: string[];
  verificationExpected: string[]; // same length as verificationChecks
  troubleshooting: DesignDeepDive[];
}
```

### `src/lib/studyItem.ts`
Export:
- `isDesignProblem(item: StudyItem): item is DesignProblem`
- `isLabExercise(item: StudyItem): item is LabExercise`
- `isDsaProblem(item: StudyItem): item is Problem`
- `getItemReferenceUrl(item: StudyItem): string`
- `getItemReferenceSource(item: StudyItem): string`

### `src/content/schema.ts`
```ts
export interface LocalizedVerificationCheck {
  command: string;
  expected: LocalizedText;
}

export interface LabLesson extends BaseUnifiedLesson {
  kind: 'lab';
  exerciseType: LabExerciseType;
  timeboxMinutes: number;
  referenceUrl: string;
  referenceSource: string;
  objective: LocalizedText;
  environment: string;
  prerequisites: LocalizedText[];
  steps: LocalizedText[];
  configSkeleton: LabConfigSkeleton;
  verificationChecks: LocalizedVerificationCheck[];
  troubleshooting: LocalizedQA[];
  tools: string[];
}

export type UnifiedLesson = DsaLesson | DesignLesson | LabLesson;
```

### `src/content/compile.ts` & `src/content/validate.ts`
- `compile.ts` handles `lesson.kind === 'lab'`, emitting EN `LabExercise` in `items` and VI `LabExerciseTranslation` in `translations.items[lesson.id]`.
- `validate.ts` adds exhaustive `else if (lesson.kind === 'lab')` checks:
  - `isHttpsUrl(lesson.referenceUrl)`, non-empty `referenceSource`
  - `exerciseType` in `['drill', 'lab', 'incident', 'mock']`
  - `timeboxMinutes` finite in `20..60`
  - bilingual `objective` (`minEnLength: 11`), non-empty `environment`
  - `prerequisites.length >= 2` (bilingual), `steps.length >= 3` (bilingual)
  - `configSkeleton.filename` non-empty, `configSkeleton.language` non-empty, `configSkeleton.code.trim().length > 20`
  - `verificationChecks.length >= 2` (non-empty `command`, bilingual `expected`)
  - `troubleshooting.length >= 2` (bilingual `question` & `answer`)
  - `tools.length >= 1`, every ID present in `toolkitIds`

### `src/tracks/*`
- `types.ts`: `TrackTranslations.items: Record<string, ProblemTranslation | DesignProblemTranslation | LabExerciseTranslation>`
- `runtime.ts`: `localizeItem` handles `isLabExercise(item)` (mapping `hint`, `edgeCases`, `objective`, `prerequisites`, `steps`, `verificationChecks` expected strings, `troubleshooting`).
- `prefs.ts`: `readActiveTrackId()` accepts `'dsa' | 'sysdesign' | 'devops'` (fallback `'dsa'`).
- `devops.ts`: `export const DEVOPS_TRACK: TrackRuntime = compileTrack(DEVOPS_CONTENT);`
- `registry.ts`: `TRACK_IDS = ['dsa', 'sysdesign', 'devops'] as const`; `loadTrack('devops')` dynamically imports `'./devops'`.

### `src/lib/*`, `scripts/*`, `.github/workflows/ci.yml`
- `crossTrackStats.ts`: `TRACK_STORAGE_KEYS.devops = 'cadence_devops_v1'`.
- `roadmapBoard.ts`: `getBreakdownTone` returns `'primary'` for `'lab'` and `'red'` for `'incident'`; `getItemExerciseType` checks `isLabExercise(item)`.
- `exporters.ts`: `isDevOps = track.id === 'devops'` branches in Markdown/ICS/CSV (zero changes to DSA or SD output!). `parseImportedJSON` accepts `'devops'`.
  - Markdown title: `# Cadence DevOps — Lộ trình 15 Tuần Thực chiến` (VI) / `# Cadence DevOps — 15-Week DevOps & SRE Roadmap` (EN).
  - Table header (no LeetCode): `| Xong | Ngày | Thứ | Buổi | Lab / Bài tập | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |` (VI) / `| Done | Date | Day | Slot | Lab Item | Type | Diff | Timebox | Pattern | Rating | Pattern Trigger |` (EN).
  - Slot labels: `Tối (T2–T6)` / `Evening`, `T7 (Ôn + Drill)` / `Sat (Review + Drill)`, `CN (Lab + Postmortem)` / `Sun (Lab + Postmortem)`.
  - ICS: `uidPrefix = 'cadence-devops-'`, `PRODID:-//Cadence DevOps//${track.totalWeeks}-Week DevOps & SRE Plan//EN`, `X-WR-CALNAME:Cadence DevOps — ...`.
  - CSV: non-LeetCode columns (`Type`, `Timebox`, `Reference`) for `isLabExercise`.
- `i18n.ts`: `TrackCopy.compactLabel` (`dsa: 'DSA'`, `sysdesign: 'SD'`, `devops: 'DevOps'`), `StudyExerciseType` in breakdown & `exerciseTypeLabels`, complete `TRACK_COPY.devops` (`vi` and `en`).
- `scripts/validate-content.ts`: validates `DEVOPS_CONTENT` and includes `tracks.devops` in `--json`.
- `scripts/generate-schedule-md.ts`: writes `SCHEDULE_DEVOPS.md`.
- `scripts/check-hygiene.ts`: Gate 2 checks `devops` static imports; Gate 4 checks `devops-*.js` (> 100 KB) split from `index-*.js` (< 500 KB) with sentinel `'"devops-w1-'`.
- `.github/workflows/ci.yml`: checks `test -s SCHEDULE_DEVOPS.md` and `git diff --exit-code SCHEDULE.md SCHEDULE_SYSTEM_DESIGN.md SCHEDULE_DEVOPS.md`.

---

## Mindmap Layout & Verified Prerequisite DAG (`viewBox: 760×1160`, `nodeSize: 166×62`)

Phase bands use `top = max(8, minY - 30)`, `bottom = top + (maxY - minY + 46)`:
- **Phase 1 · Foundations & Automation (W1–W4)** — band `[8..300]`
  - `W1` (`devops-w1`): `prereq: []`, `cx: 380, y: 38`, `diagramKey: 'do-linux-systemd'`
  - `W2` (`devops-w2`): `prereq: [1]`, `cx: 220, y: 130`, `diagramKey: 'do-networking-tls'`
  - `W3` (`devops-w3`): `prereq: [1]`, `cx: 540, y: 130`, `diagramKey: 'do-git-release'`
  - `W4` (`devops-w4`): `prereq: [1, 2, 3]`, `cx: 380, y: 222`, `diagramKey: 'do-automation-idempotent'`
- **Phase 2 · Containers & Delivery (W5–W8)** — band `[310..602]`
  - `W5` (`devops-w5`): `prereq: [1, 2, 4]`, `cx: 220, y: 340`, `diagramKey: 'do-docker-multistage'`
  - `W6` (`devops-w6`): `prereq: [2, 5]`, `cx: 220, y: 432`, `diagramKey: 'do-k8s-core'`
  - `W7` (`devops-w7`): `prereq: [3, 6]`, `cx: 220, y: 524`, `diagramKey: 'do-k8s-gitops'`
  - `W8` (`devops-w8`): `prereq: [3, 4, 5]`, `cx: 540, y: 432`, `diagramKey: 'do-cicd-dora'`
- **Phase 3 · Infrastructure as Code & Cloud (W9–W11)** — band `[614..814]`
  - `W9` (`devops-w9`): `prereq: [4, 8]`, `cx: 220, y: 644`, `diagramKey: 'do-terraform-state'`
  - `W10` (`devops-w10`): `prereq: [1, 4, 5]`, `cx: 540, y: 644`, `diagramKey: 'do-ansible-packer'`
  - `W11` (`devops-w11`): `prereq: [2, 9, 10]`, `cx: 380, y: 736`, `diagramKey: 'do-aws-vpc-iam'`
- **Phase 4 · Observability, SRE & DevSecOps (W12–W14)** — band `[826..1026]`
  - `W12` (`devops-w12`): `prereq: [6, 11]`, `cx: 220, y: 856`, `diagramKey: 'do-observability-otel'`
  - `W13` (`devops-w13`): `prereq: [7, 12]`, `cx: 380, y: 948`, `diagramKey: 'do-sre-slo-incident'`
  - `W14` (`devops-w14`): `prereq: [5, 7, 8, 11]`, `cx: 540, y: 856`, `diagramKey: 'do-devsecops-supply-chain'`
- **Phase 5 · Capstone & Timed Mocks (W15)** — band `[1038..1146]`
  - `W15` (`devops-w15`): `prereq: [7, 8, 12, 13, 14]`, `cx: 380, y: 1068`, `diagramKey: 'do-capstone-mock-clock'`

All nodes stay strictly inside `760×1160`, zero node overlaps, zero band overlaps, all edges strictly downward, DAG acyclic, all 15 weeks reachable from W1, `chain(15) == {1..14}`.

### Radar Domains (8)
1. `linux-net`: `[1, 2]` — `Linux & Mạng` / `Linux & Net`
2. `git-auto`: `[3, 4]` — `Git & Tự động` / `Git & Auto`
3. `docker-k8s`: `[5, 6]` — `Docker & K8s` / `Docker & K8s`
4. `gitops-cicd`: `[7, 8]` — `GitOps & CI/CD` / `GitOps & CI/CD`
5. `iac-config`: `[9, 10]` — `IaC & Cấu hình` / `IaC & Config`
6. `aws-finops`: `[11]` — `AWS & FinOps` / `AWS & FinOps`
7. `obs-sre-sec`: `[12, 13, 14]` — `Obs, SRE & Sec` / `Obs, SRE & Sec`
8. `capstone`: `[15]` — `Capstone & Mock` / `Capstone & Mocks`

---

## 15 Toolkit IDs (`DEVOPS_TOOLKIT` in `src/content/tracks/devops/toolkit.ts`)
1. `do-tool-linux-cli`
2. `do-tool-networking`
3. `do-tool-nginx`
4. `do-tool-git`
5. `do-tool-bash-python`
6. `do-tool-docker`
7. `do-tool-k8s-core`
8. `do-tool-helm-gitops`
9. `do-tool-gh-actions`
10. `do-tool-terraform`
11. `do-tool-ansible-packer`
12. `do-tool-aws-core`
13. `do-tool-otel-prom`
14. `do-tool-sre-slo`
15. `do-tool-devsecops`

## Quick-Ref Table (`DEVOPS_QUICK_REF` in `toolkit.ts`)
14–16 rows covering concrete DevOps benchmarks: DORA Elite thresholds, 99.9%/99.95%/99.99% error budgets, Google SRE multi-window burn-rate alerts (14.4×/6×), K8s exit codes (137 OOMKilled, 143 SIGTERM, 126/127), container image footprints (distroless vs Alpine vs slim vs full), Terraform state locking & blast radius, TLS 1.3 RTT & keep-alive, Linux fd/inode/ulimit thresholds, RTO/RPO tiers, Prometheus cardinality hygiene.

## 48 Resource IDs (`DEVOPS_RESOURCES` in `src/content/tracks/devops/resources.ts`)
100% unique `do-*` IDs, disjoint from all DSA and SD IDs, valid real `https://` URLs:
- Community & Core: `do-roadmap-sh`, `do-90days`, `do-devops-exercises`, `do-sre-book`, `do-sre-workbook`, `do-dora`
- Linux & Shell: `do-linux-man`, `do-systemd-docs`, `do-linux-perf`, `do-bash-manual`, `do-shellcheck`, `do-python-argparse`
- Networking & Proxy: `do-cloudflare-dns`, `do-mdn-tls`, `do-nginx-docs`, `do-haproxy-docs`, `do-wireshark-docs`
- Git & Releases: `do-pro-git`, `do-conventional-commits`, `do-semver`, `do-trunk-based`
- Containers: `do-docker-docs`, `do-dockerfile-bp`, `do-docker-multistage`, `do-oci-spec`, `do-distroless`
- Kubernetes & GitOps: `do-k8s-docs`, `do-k8s-debug`, `do-k8s-probes`, `do-k8s-network-policies`, `do-kind-docs`, `do-helm-docs`, `do-argocd-docs`
- CI/CD: `do-gha-docs`, `do-gha-oidc`, `do-gha-security`
- IaC & Config: `do-terraform-docs`, `do-terraform-state`, `do-ansible-docs`, `do-packer-docs`
- AWS & FinOps: `do-aws-iam`, `do-aws-vpc`, `do-aws-eks`, `do-aws-well-architected`, `do-finops-framework`
- Observability, Security & Incidents: `do-prometheus-docs`, `do-grafana-docs`, `do-otel-docs`, `do-vault-docs`, `do-trivy-docs`, `do-sigstore-docs`, `do-slsa`, `do-opa-docs`, `do-owasp-cicd`, `do-pagerduty-ir`, `do-postmortems-gh`

*(Workers must use ONLY IDs defined in `resources.ts` — verify 100% match with the 48+ IDs exported there.)*

## 10 Deep Foundations (`src/content/tracks/devops/foundations/`)
Each `FoundationTopic` satisfies `validate.ts`: `readMinutes >= 15`, `concepts >= 4` (`bullets >= 3`), `rulesOfThumb >= 3`, `pitfalls >= 3`, `quickCheck >= 3` (unique `id`), `deepReadings >= 3` (real `https://` URLs), optional 3-col `comparisonTable` & `codeExamples`, valid `resourceIds`.
1. `01-linux-kernel-namespaces.ts` — `id: 'devops-f-linux-kernel'`, `order: 1`
2. `02-networking-tls-proxies.ts` — `id: 'devops-f-networking-tls'`, `order: 2`
3. `03-git-release-supply-chain.ts` — `id: 'devops-f-git-supply-chain'`, `order: 3`
4. `04-containers-oci-runtime.ts` — `id: 'devops-f-containers-oci'`, `order: 4`
5. `05-kubernetes-control-plane.ts` — `id: 'devops-f-kubernetes-control-plane'`, `order: 5`
6. `06-cicd-deployment-dora.ts` — `id: 'devops-f-cicd-dora'`, `order: 6`
7. `07-iac-terraform-state.ts` — `id: 'devops-f-iac-state'`, `order: 7`
8. `08-cloud-iam-vpc-finops.ts` — `id: 'devops-f-cloud-iam-vpc'`, `order: 8`
9. `09-observability-otel-promql.ts` — `id: 'devops-f-observability-telemetry'`, `order: 9`
10. `10-sre-error-budgets-devsecops.ts` — `id: 'devops-f-sre-devsecops'`, `order: 10`

## 15-Week Outline (105 Lessons: `day: 0..6`, IDs `devops-w{N}-{slug}`)
- **W1 (Linux Internals & Shell Ops):** users/permissions/ACLs, processes/signals/OOM, `systemd` units & `journalctl`, pipes/text-processing (`awk`/`sed`/`jq`), disk/inodes/mounts & `lsof`, Sat drill (Linux triage), Sun lab (harden & service-manage an app daemon). Capsule: Postmortem (inode/fd exhaustion outage).
- **W2 (Networking, DNS, TLS & Reverse Proxies):** DNS records/TTL/`dig`, TCP/sockets/`ss`/`TIME_WAIT`, TLS 1.3 & X.509 cert chains, Nginx reverse proxy & rate limiting, L4/L7 health checks & upstream failover, Sat drill (packet/TLS debug), Sun lab (Nginx TLS + reverse proxy + blue/green upstream). Capsule: Postmortem (expired TLS cert cascade).
- **W3 (Git Workflows & Release Engineering):** branching strategies (trunk-based vs GitFlow), interactive rebase & bisect, Git hooks & pre-commit checks, SemVer & release tags/changelogs, monorepo/CODEOWNERS/protected branches, Sat incident (revert bad prod merge safely), Sun lab (automated release tag + hotfix workflow). Capsule: Runbook (emergency release rollback).
- **W4 (Scripting & Idempotent Automation):** strict Bash (`set -euo pipefail` + `trap`), ShellCheck & quoting safety, idempotent scripts & lockfiles (`flock`), Python CLI (`argparse`, retries, exit codes), cron/`systemd` timers & log rotation, Sat incident (runaway cron job storm), Sun lab (idempotent backup/restore CLI tool). Capsule: Runbook (safe scheduled job hygiene).
- **W5 (Containers & Docker Hardening):** multi-stage Dockerfiles, layer caching & `.dockerignore`, non-root users/read-only fs/capabilities, distroless/Alpine image sizing & CVE scan, Docker Compose networking/healthchecks, Sat incident (container crash & disk bloat), Sun lab (production-hardened API + worker Compose stack). Capsule: Postmortem (unbounded container logs filling root disk).
- **W6 (Kubernetes Core Workloads & Networking):** Pods/ReplicaSets/Deployments, readiness/liveness/startup probes, Services (`ClusterIP`/`NodePort`/`LB`) & CoreDNS, Ingress & TLS termination, ConfigMaps/Secrets/Resource requests & limits, Sat incident (debug `CrashLoopBackOff` & `ImagePullBackOff`), Sun lab (deploy 2-tier app on `kind` with probes & Ingress). Capsule: Postmortem (missing resource limits causing noisy neighbor OOM).
- **W7 (Kubernetes Production, Helm & GitOps):** HPA/PDB/topology spread & graceful shutdown, RBAC & NetworkPolicies (zero-trust default deny), StatefulSets/PVCs & backup considerations, Helm charts/values/linting & template diff, Argo CD GitOps reconciliation & drift detection, Sat incident (debug stuck rollout & failing PDB), Sun lab (Helm chart + Argo CD sync with automated rollback). Capsule: Postmortem (GitOps drift & accidental namespace prune).
- **W8 (CI/CD Pipelines & Deployment Strategies):** GitHub Actions jobs/matrix/reusable workflows, dependency & Docker layer caching, artifact promotion & environment approvals, keyless AWS OIDC auth (no long-lived keys), blue-green & canary progressive rollouts + DORA metrics, Sat drill (optimize slow CI pipeline), Sun lab (end-to-end build/test/scan/push/deploy pipeline with rollback). Capsule: Postmortem (bad deploy without canary or auto-rollback).
- **W9 (Terraform & Infrastructure as Code):** HCL fundamentals/providers/variables/outputs, remote S3 backend + DynamoDB state locking, reusable modules & version pinning, drift detection/`import`/`moved` blocks & workspaces, `plan` review in PRs & blast-radius splitting, Sat incident (recover stuck state lock & drifted SG), Sun lab (modular VPC + app infra with remote state). Capsule: Postmortem (manual console change causing Terraform destroy plan).
- **W10 (Ansible & Immutable Images with Packer):** inventory/facts/YAML playbooks, idempotent roles/handlers/templates (Jinja2), Ansible Vault & check-mode dry runs, Packer golden AMI pipeline & CIS baseline, mutable vs immutable fleet patching strategy, Sat drill (debug non-idempotent playbook), Sun lab (Packer golden image + Ansible hardening role). Capsule: Runbook (zero-downtime OS patching cadence).
- **W11 (AWS Cloud Architecture, IAM & FinOps):** least-privilege IAM policies/roles/assume-role, VPC subnets/NAT/IGW/Route Tables/Security Groups/NACLs, EC2/ASG/ALB/ECS fundamentals, S3/RDS/EBS durability, lifecycle & encryption, FinOps tagging/budgets/rightsizing/NAT egress cost, Sat incident (diagnose unreachable private subnet service), Sun lab (Multi-AZ AWS reference stack + cost guardrails). Capsule: Postmortem (runaway NAT Gateway / egress bill spike).
- **W12 (Observability: Metrics, Logs & Tracing):** Golden Signals & RED/USE methodologies, Prometheus scraping & PromQL queries, Grafana dashboards & cardinality limits, structured JSON logging & Loki/correlation IDs, OpenTelemetry instrumentation & distributed tracing, Sat incident (high-cardinality OOM in Prometheus), Sun lab (instrument service with OTel + Prometheus/Grafana stack + alert rules). Capsule: Runbook (alert fatigue cleanup).
- **W13 (SRE, SLOs, Incident Response & DR):** SLIs/SLOs/SLAs & error budget math, multi-window burn-rate alerting, incident command (IC/Comms/Scribe) & severity tiers, blameless postmortems & action items, backups/restore drills/RPO/RTO/chaos testing, Sat incident (on-call DB failover simulation), Sun lab (define SLOs + burn-rate alerts + full DR restore drill). Capsule: Postmortem (silent backup corruption discovered during incident).
- **W14 (Security, Secrets & Supply-Chain DevSecOps):** secret management (Vault/AWS Secrets Manager/ESO & rotation), container & IaC scanning (Trivy/Checkov/tfsec), SBOM generation & Cosign image signing (SLSA), policy-as-code (OPA/Gatekeeper or Kyverno), runtime hardening & audit logging, Sat incident (rotate leaked credential in Git history), Sun lab (signed SBOM CI gate + secret rotation workflow). Capsule: Postmortem (leaked CI token & supply-chain compromise).
- **W15 (Production Capstone & Timed 45-Min Mocks — ALL `exerciseType: 'mock'`, `isMockSession: true`, `timeboxMinutes: 45`):**
  - D98: Capstone: Production-Ready Multi-Tier Service Platform
  - D99: Mock: Production 502/504 Outage Triage (Nginx → K8s → DB)
  - D100: Mock: Zero-Downtime CI/CD & Rollback Architecture
  - D101: Mock: Secure Multi-Account AWS + Terraform Design
  - D102: Mock: Kubernetes Pod Eviction & OOM Storm Debug
  - D103: Mock: SLO & Burn-Rate Alerting Design for Checkout API
  - D104: Mock: Leaked Secret & Supply-Chain Incident Response
  - Capsule: `Behavioral` — Leading blameless incident reviews & explaining DevOps trade-offs.

---

## Quality Bar (Every Week & Lesson)
- Per week theory module (~20–30 KB): `readMinutes` 15–25; `mentalModel`, `analogy`, `diagramCaption`; `whenToUse >= 4`; `coreTemplate.code > 30`; `dryRun.steps >= 4`; `pitfalls >= 4`; `deepDiveSections >= 4` (`bullets >= 3`, `explanation` 3–6 sentences, `keyInsight`, optional `codeExample`/`complexityTable`); `blogQuotes >= 2` (real `https://` URLs); `miniQuiz >= 3`; `resourceIds >= 4` (valid `do-*` IDs).
- Per `LabLesson`: all minimums above enforced by `validate.ts`, concrete real CLI commands/YAML/HCL/Bash/Dockerfile configs, real `https://` `referenceUrl` matching `DEVOPS_RESOURCES`, realistic `troubleshooting` trade-offs, natural Vietnamese translations.
- Zero raw hex/rgb/numeric hsl in any UI/diagram file (`check-hygiene.ts` Gate 1).
- Zero static imports of `dsa`, `sysdesign`, or `devops` data from app/UI code (`check-hygiene.ts` Gate 2).

## File Ownership (Disjoint — Swarm Execution)
| Worker | Files Owned |
| --- | --- |
| `engine` | `src/data/types.ts`, `src/lib/studyItem.ts`, `src/content/{schema,compile,validate}.ts`, `src/tracks/{types,runtime,prefs,devops,registry}.ts`, `src/lib/{crossTrackStats,roadmapBoard,exporters,i18n}.ts`, `src/content/tracks/devops/index.ts`, `scripts/{validate-content,generate-schedule-md,check-hygiene}.ts`, `.github/workflows/ci.yml`, `SCHEDULE_DEVOPS.md`, `src/lib/__tests__/{devops,tracks,trackSwitcher,crossTrackStats,contentSchema,inlineMarkdown,viewsRender}.test.ts` |
| `catalog` | `src/content/tracks/devops/{track,resources,toolkit}.ts`, `src/content/tracks/devops/foundations/0{1..5}-*.ts`, `PRODUCT.md`, `DESIGN.md`, `README.md` |
| `diagrams` | `src/components/theory/DevOpsDiagram.tsx`, `src/content/tracks/devops/foundations/{06..10}-*.ts`, `src/content/tracks/devops/foundations/index.ts` |
| `ui-workbench` | `src/lib/i18nLab.ts`, `src/components/workbench/{LabWorkbench,StudyTimer,StudyPhaseStepper}.tsx`, `src/pages/TodayView.tsx` |
| `ui-shell` | `src/components/layout/TrackSwitcher.tsx`, `src/components/theory/WeekTheorySection.tsx`, `src/components/roadmap/RoadmapNodeDrawer.tsx`, `src/pages/{ScheduleView,ReviewsView,DashboardView}.tsx` |
| `weeks-a` | `src/content/tracks/devops/weeks/week-0{1..5}.ts` |
| `weeks-b` | `src/content/tracks/devops/weeks/week-{06..10}.ts` |
| `weeks-c` | `src/content/tracks/devops/weeks/week-1{1..5}.ts` |
| `verifier` | Read-only audit & test runner — never edits source files; reports defects to owners by `@name`. |

## Acceptance Criteria
1. `bun run typecheck` exits `0`.
2. `bun run test` exits `0` (all existing + new `devops.test.ts` + updated tests covering 3 tracks and `devops` in `vi`/`en` + all 15 `DevOpsDiagram` scenes).
3. `bun run content:validate` exits `0` (`errors=0 warnings=0` for `dsa`, `sysdesign`, `devops`) and `bun scripts/validate-content.ts --json` succeeds.
4. `bun run build` exits `0`.
5. `bun run check:hygiene --check-dist` exits `0` (`0 violations`): separate `devops-*.js` (> 100 KB) & `DevOpsDiagram-*.js` lazy chunks, `index-*.js < 500 KB`, zero `"devops-w1-` hits in entry bundle, zero raw colors, zero static track imports, WCAG AA >= 4.5:1.
6. `bun run generate:schedule` creates `SCHEDULE_DEVOPS.md` (`2027-06-28 → 2027-10-10`, 105 days) while `git diff --exit-code SCHEDULE.md SCHEDULE_SYSTEM_DESIGN.md` exits `0`.
7. `impeccable detect --json --changed` shows 0 blocking UI findings.
8. 3-track `TrackSwitcher` renders equal 3-column `grid-cols-3` (`DSA · SD · DevOps`) cleanly on desktop rail and mobile drawer (44px touch targets, keyboard nav, zero overflow at 390px).
