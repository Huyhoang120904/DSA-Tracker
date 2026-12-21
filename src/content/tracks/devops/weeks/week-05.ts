import { defineWeek, type LabLesson } from '@/content/schema';

export const week05 = defineWeek<LabLesson>({
  week: 5,
  phase: 2,
  title: {
    vi: 'Containers & Docker Hardening: Multi-Stage, Cache, Non-Root & Compose',
    en: 'Containers & Docker Hardening — Multi-Stage, Caching, Non-Root & Compose',
  },
  subtitle: {
    vi: 'Xây dựng container image gọn nhẹ bằng multi-stage và distroless, tối ưu layer cache, khóa quyền non-root/read-only/capabilities, quét CVE và bảo vệ ổ đĩa host.',
    en: 'Ship minimal multi-stage and distroless images, tune BuildKit layer caching, enforce non-root read-only containers, scan CVEs, and run healthy Compose stacks.',
  },
  shortLabel: {
    vi: 'Docker Hardening',
    en: 'Docker Hardening',
  },
  topicKey: 'Containers & K8s',
  lessonTopic: 'Containers & Docker Hardening',
  focusPatterns: ['Multi-Stage Builds', 'Layer Cache & Context', 'Least-Privilege Runtime', 'Compose Health & Logs'],
  prerequisites: [1, 2, 4],
  mindmap: { cx: 220, y: 340 },
  resourceIds: [
    'do-docker-docs',
    'do-dockerfile-bp',
    'do-docker-multistage',
    'do-oci-spec',
    'do-distroless',
    'do-trivy-docs',
    'do-postmortems-gh',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: Log Container Không Giới Hạn Làm Đầy 100% Root Disk & Đánh Sập Node',
      en: 'Postmortem: Unbounded Container Logs Filling Root Disk & Evicting Host Services',
    },
    category: 'Postmortem',
    durationMinutes: 20,
    keyPoints: [
      {
        vi: 'Nguyên nhân gốc rễ: Docker `json-file` logging driver mặc định KHÔNG xoay vòng (`max-size` không đặt). Một worker bị vòng lặp retry connection log 400 MB/phút và nuốt sạch `/var/lib/docker` chỉ sau vài giờ.',
        en: 'Root cause: Docker’s default `json-file` log driver performs zero rotation. A noisy retry loop wrote 400 MB/min and saturated `/var/lib/docker` within hours.',
      },
      {
        vi: 'Hiệu ứng dây chuyền: đĩa đầy làm cả container app lẫn `dockerd`, `containerd`, SSH và monitoring agent không ghi được state tạm → node "mất tích" khỏi cụm.',
        en: 'Cascade: root disk exhaustion stalled `dockerd`, `containerd`, SSH, and telemetry agents simultaneously, turning one chatty container into a full node outage.',
      },
      {
        vi: 'Cứu hộ an toàn: kiểm tra `docker system df -v`, xác định file `*-json.log` lớn nhất dưới `/var/lib/docker/containers/`, `truncate -s 0` làm van xả tạm (không `rm` nóng vì dockerd còn giữ fd) rồi khắc phục bug retry storm.',
        en: 'Safe recovery: inspect `docker system df -v`, emergency `truncate -s 0` the runaway `*-json.log` (never `rm` while open), and fix the underlying log loop.',
      },
      {
        vi: 'Khóa chặn vĩnh viễn: cấu hình `/etc/docker/daemon.json` đặt `"max-size": "10m", "max-file": "3"`, tách phân vùng riêng cho `/var/lib/docker` và đẩy log ra stdout → Fluent Bit/Loki có rate limit.',
        en: 'Permanent guard: enforce `"max-size": "10m", "max-file": "3"` globally in `/etc/docker/daemon.json`, isolate `/var/lib/docker` on its own volume, and ship logs off-host.',
      },
    ],
    interviewPrompt: {
      vi: 'Một node Docker báo `No space left on device` nhưng `docker ps` chỉ thấy 4 container chạy image nhỏ 50 MB. Bạn kiểm tra những gì theo thứ tự để tìm chính xác nơi ngốn 100 GB đĩa?',
      en: 'A Docker host hits `No space left on device` while `docker ps` shows just four tiny 50 MB containers. Which commands do you run in order to find the missing 100 GB?',
    },
    resourceIds: ['do-docker-docs', 'do-dockerfile-bp', 'do-linux-perf', 'do-postmortems-gh'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 'do-docker-multistage',
    mentalModel: {
      vi: 'Container không phải máy ảo mini — nó chỉ là **một tiến trình Linux thông thường được gói bằng namespaces (cô lập tầm nhìn), cgroups (giới hạn tài nguyên) và filesystem xếp lớp (OverlayFS)**. Vì vậy mọi tối ưu Docker production đều xoay quanh 4 nguyên lý: (1) **Tách Builder khỏi Runtime** (multi-stage → distroless/slim 15–50 MB thay vì 1 GB SDK), (2) **Thứ tự Layer Cache** (copy lockfile trước, cài dep, rồi mới copy source; chặn rác bằng `.dockerignore`), (3) **Least-Privilege Runtime** (`USER 65532`, `read_only`, `cap_drop: [ALL]`, `no-new-privileges`), và (4) **Vận hành Bền bỉ** (healthchecks, `SIGTERM` PID 1, log rotation).',
      en: 'Containers are not tiny VMs — they are **Linux processes wrapped in namespaces (visibility), cgroups (resource caps), and layered filesystems (OverlayFS)**. Production Docker engineering rests on four principles: (1) **Builder/Runtime Separation** (multi-stage into slim/distroless images), (2) **Deterministic Layer Caching** (copy lockfiles before source + strict `.dockerignore`), (3) **Least-Privilege Runtime** (`USER 65532`, `read_only`, `cap_drop: [ALL]`, `no-new-privileges`), and (4) **Host Hygiene** (healthchecks, clean PID 1 `SIGTERM`, bounded log rotation).',
    },
    analogy: {
      vi: 'Multi-stage build giống công trường xây nhà: giai đoạn 1 mang máy trộn bê tông, giàn giáo, máy cắt gạch vào công trường (`builder` stage); giai đoạn 2 bàn giao ngôi nhà đã sơn xong gọn gàng (`runtime` stage) — không ai chuyển nhà ở mà vẫn giữ nguyên xe ủi trong phòng khách.',
      en: 'Multi-stage builds resemble building a house: stage 1 brings scaffolding, saws, and wet cement (`builder`); stage 2 hands over only the finished furnished house (`runtime`) — nobody moves in with a bulldozer parked in the living room.',
    },
    diagramCaption: {
      vi: 'Kiến trúc Multi-Stage Hardened Build: Context đã lọc `.dockerignore` → `builder` stage (SDK, cache lockfile, compile) → copy duy nhất binary/artifact sang `runtime` distroless/slim (`USER 65532`, không shell/apt, quét CVE Trivy, giới hạn read-only & log rotation).',
      en: 'Multi-stage hardened build flow: `.dockerignore`-filtered context → `builder` stage (compilers, cached deps) → copy only compiled artifact into `runtime` distroless/slim (`USER 65532`, no shell/pkg manager, Trivy CVE scan, read-only rootfs).',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Image nặng > 800 MB, chứa sẵn compiler, git, curl và hàng trăm CVE không liên quan app',
          en: 'Images exceed 800 MB and ship compilers, `curl`, and hundreds of unused OS CVEs',
        },
        pattern: 'Multi-Stage Builds',
        complexity: '1 GB → 20–60 MB',
        why: {
          vi: 'Tách builder/runtime giảm mạnh thời gian pull pod trên K8s, tiết kiệm egress registry và cắt giảm bề mặt tấn công.',
          en: 'Splitting build and runtime trims pod pull times, registry storage, and exploitable OS packages dramatically.',
        },
      },
      {
        signal: {
          vi: 'Sửa 1 dòng code mà Docker build lại `npm ci` / `pip install` mất 5 phút từ đầu',
          en: 'A single-line source change invalidates dependency installation and takes 5 minutes',
        },
        pattern: 'Layer Cache & Context',
        complexity: 'lockfile before src',
        why: {
          vi: 'Đặt lệnh ít đổi (`COPY package*.json` + install) lên trên và chặn `.git`/`node_modules` trong `.dockerignore`.',
          en: 'Order rarely changing lockfile layers ahead of source code and exclude `.git`/`node_modules` via `.dockerignore`.',
        },
      },
      {
        signal: {
          vi: 'Container mặc định chạy bằng `root` (UID 0), ghi được toàn bộ rootfs và giữ Linux capabilities thừa',
          en: 'Containers default to UID 0 (`root`), writable rootfs, and unnecessary kernel capabilities',
        },
        pattern: 'Least-Privilege Runtime',
        complexity: 'non-root · ro · cap_drop',
        why: {
          vi: 'Nếu app bị RCE, kẻ tấn công không thể cài tool, sửa binary hay leo thang ra host kernel.',
          en: 'If an app suffers RCE, attackers cannot drop binaries, mutate code, or abuse extra capabilities.',
        },
      },
      {
        signal: {
          vi: 'Dịch vụ multi-container lỗi race condition startup DB hoặc đĩa host đầy vì log `json-file`',
          en: 'Multi-container stacks race DB startup or fill host disks with unrotated container logs',
        },
        pattern: 'Compose Health & Logs',
        complexity: 'healthcheck · max-size',
        why: {
          vi: 'Kết hợp `condition: service_healthy`, mạng nội bộ tách biệt và cấu hình `logging: max-size/max-file`.',
          en: 'Pair `condition: service_healthy`, isolated bridge networks, and mandatory log rotation caps.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Dockerfile Multi-Stage Hardened Chuẩn Production (Pin Version + Non-Root)',
        en: 'Production Hardened Multi-Stage Dockerfile (Pinned + Non-Root)',
      },
      code: `# syntax=docker/dockerfile:1
FROM python:3.12-slim AS builder
WORKDIR /build
ENV PIP_NO_CACHE_DIR=1 PIP_DISABLE_PIP_VERSION_CHECK=1
COPY requirements.txt .
RUN pip install --prefix=/install -r requirements.txt

FROM python:3.12-slim AS runtime
RUN groupadd --system --gid 10001 app \
 && useradd --system --uid 10001 --gid app --no-create-home --shell /usr/sbin/nologin app
WORKDIR /app
COPY --from=builder /install /usr/local
COPY --chown=app:app app.py .

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/healthz', timeout=2)" || exit 1
ENTRYPOINT ["python3", "app.py"]`,
    },
    dryRun: {
      input: 'Audit: "payments-worker image is 1.14 GB, builds in 6m30s, runs as root, 42 Critical CVEs"',
      steps: [
        {
          vi: 'Kiểm tra `.dockerignore` và `docker history`: phát hiện `COPY . .` nằm TRƯỚC `pip install` và copy cả `.git` + `tests/` (400 MB) vào context.',
          en: 'Inspect `docker history` and build context: `.git/` and `tests/` inflate uploads while `COPY . .` sits ahead of `pip install`.',
        },
        {
          vi: 'Chuyển sang 2-stage Dockerfile (`builder` → `python:3.12-slim` hoặc `distroless`), copy `requirements.txt` trước rồi mới copy `app/`, bỏ dùng `ENV` chứa build token.',
          en: 'Split into builder + slim/distroless runtime stages, copy `requirements.txt` before source, and remove unused SDK layers.',
        },
        {
          vi: 'Thêm user non-root UID `10001`, chạy `--read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges:true` và cấu hình log rotation `10m × 3`.',
          en: 'Add UID `10001`, launch with `--read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges`, and cap log files.',
        },
        {
          vi: 'Quét lại bằng `trivy image --severity HIGH,CRITICAL`: kích thước giảm từ `1.14 GB` → `138 MB`, cache build còn `12s`, CVE Critical giảm `42 → 0`.',
          en: 'Re-scan with Trivy: image drops from `1.14 GB` → `138 MB`, incremental build drops to `12 s`, and Critical CVEs fall from `42 → 0`.',
        },
      ],
      output: 'Size 1.14 GB -> 138 MB · Build 6m30s -> 12s · Critical CVEs 42 -> 0',
    },
    pitfalls: [
      {
        vi: 'Truyền secret vào `ARG` hoặc `ENV` rồi xóa bằng `RUN rm secret` ở layer sau — secret vẫn nằm NGUYÊN trong lịch sử layer image (`docker history`)! Dùng BuildKit `--mount=type=secret`.',
        en: 'Passing secrets via `ARG`/`ENV` or deleting them in a later `RUN` leaves them embedded inside earlier image layers — use BuildKit `--mount=type=secret`.',
      },
      {
        vi: 'Dùng tag di động `:latest` hoặc `:python` thay vì version cụ thể + SHA digest, làm bản build hôm nay khác hẳn tuần sau.',
        en: 'Pinning base images to `:latest` breaks reproducible builds and silently introduces breaking updates.',
      },
      {
        vi: 'Dùng `CMD "python3 app.py"` dạng shell form khiến `/bin/sh -c` giữ PID 1 và nuốt mất `SIGTERM`, làm mỗi lần stop mất 10 giây timeout.',
        en: 'Shell-form `CMD`/`ENTRYPOINT` wraps your process in `/bin/sh -c` as PID 1, blocking `SIGTERM` and forcing 10-second `SIGKILL` delays.',
      },
      {
        vi: 'Mount `/var/run/docker.sock` vào container web không tin cậy — tương đương trao quyền **full root** trên toàn bộ máy chủ host!',
        en: 'Mounting `/var/run/docker.sock` inside an app container effectively hands unrestricted root control over the host.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w5-multistage',
        title: {
          vi: 'Multi-Stage Builds, Layer Cache & `.dockerignore`',
          en: 'Multi-Stage Builds, Layer Cache & `.dockerignore`',
        },
        explanation: {
          vi: 'Mỗi chỉ thị `FROM`, `RUN`, `COPY` tạo ra một layer bất biến. Docker tái sử dụng layer nếu cả lệnh lẫn checksum file đầu vào không đổi. Đặt các bước nặng nhưng ít thay đổi lên trên, lọc sạch `.dockerignore` và gộp bước compile vào `builder` stage là đòn bẩy lớn nhất cho tốc độ CI lẫn kích thước image.',
          en: 'Each `FROM`, `RUN`, and `COPY` produces an immutable layer cached by instruction and input checksums. Putting stable dependency installs ahead of volatile source code, pruning build context via `.dockerignore`, and compiling in a discarded `builder` stage dramatically shrinks images and CI latency.',
        },
        bullets: [
          {
            vi: 'Đặt `.dockerignore` loại bỏ `.git`, `node_modules`, `__pycache__`, `.env`, `*.log`, `dist/` để tránh upload hàng trăm MB rác và lộ file `.env`.',
            en: 'Exclude `.git`, `node_modules`, `__pycache__`, `.env`, and logs in `.dockerignore` to speed builds and stop accidental secret leaks.',
          },
          {
            vi: 'Dùng **`--mount=type=cache`** của BuildKit cho apt/pip/npm/go cache để rebuild không tải lại gói từ mạng.',
            en: 'Leverage BuildKit **`--mount=type=cache`** for package managers so dependency rebuilds stay fast.',
          },
          {
            vi: 'Dùng `COPY` thay vì `ADD` trừ khi thực sự cần giải nén tar cục bộ có chủ đích.',
            en: 'Prefer explicit `COPY` over magical `ADD` to avoid unintended archive extraction or remote fetches.',
          },
        ],
        keyInsight: {
          vi: 'Xếp layer từ "ít đổi nhất" (base OS → dependency lockfile) xuống "đổi liên tục" (source code) để 90% PR hit cache.',
          en: 'Order layers from least volatile (base image → lockfiles) to most volatile (app code) so typical PRs hit cache effortlessly.',
        },
      },
      {
        id: 'do-w5-hardening',
        title: {
          vi: 'Hardening Runtime: Non-Root, Read-Only Rootfs & Capabilities',
          en: 'Runtime Hardening: Non-Root, Read-Only Rootfs & Capabilities',
        },
        explanation: {
          vi: 'Chạy container mặc định không an toàn hơn host bao nhiêu nếu tiến trình vẫn là UID 0 và có quyền ghi khắp filesystem. Khi kết hợp `USER` không đặc quyền, `--read-only`, `--tmpfs /tmp`, `--cap-drop ALL` và `no-new-privileges`, một lỗi ứng dụng hiếm khi leo thang thành sự cố cấp node.',
          en: 'Default containers still leave too much blast radius when running as UID 0 with a writable rootfs. Pairing an explicit non-root `USER`, `--read-only` rootfs, `--tmpfs /tmp`, `--cap-drop ALL`, and `no-new-privileges` sharply limits post-exploitation options.',
        },
        bullets: [
          {
            vi: 'Dùng numeric UID (`USER 10001:10001`) để Kubernetes `runAsNonRoot: true` xác minh được mà không cần tra `/etc/passwd`.',
            en: 'Specify numeric UIDs (`USER 10001:10001`) so K8s `runAsNonRoot: true` verifies non-root execution without parsing `/etc/passwd`.',
          },
          {
            vi: 'Bật **`--read-only`** và chỉ mở `tmpfs` nhỏ cho `/tmp` hoặc volume riêng cho thư mục dữ liệu bắt buộc ghi.',
            en: 'Mount the rootfs **`--read-only`**, granting small writable `tmpfs` mounts solely for `/tmp` or explicit data dirs.',
          },
          {
            vi: 'Thêm **`--init`** (tini) hoặc handler `SIGTERM` chuẩn trong exec-form `ENTRYPOINT ["..."]` để tránh zombie và dừng tức thì.',
            en: 'Use exec-form `ENTRYPOINT ["..."]` (plus `--init` if spawning children) so `SIGTERM` reaches the app cleanly.',
          },
        ],
        keyInsight: {
          vi: 'Nếu container bị tấn công và kẻ xâm nhập không thể `apt install`, không ghi được file mới và không có shell — chi phí khai thác tăng gấp bội.',
          en: 'Taking away write access, root UID, extra capabilities, and interactive shells stops most container breakouts cold.',
        },
      },
      {
        id: 'do-w5-sizing-cve',
        title: {
          vi: 'Distroless vs Alpine vs Slim & Quét CVE Thực dụng',
          en: 'Distroless vs Alpine vs Slim & Pragmatic CVE Scanning',
        },
        explanation: {
          vi: 'Chọn base image là cân bằng giữa kích thước, tính tương thích C library (`glibc` vs `musl`) và bề mặt CVE. Go/Rust biên dịch tĩnh hợp nhất với `distroless`/`scratch`; Python/Node với thư viện C-extension thường ổn định và nhanh hơn trên `-slim` (Debian glibc) so với Alpine (`musl`).',
          en: 'Choosing a base image balances footprint, libc compatibility (`glibc` vs `musl`), and CVE surface. Static Go/Rust binaries shine on `distroless`/`scratch`, while Python/Node apps with native wheels often avoid subtle DNS/build bugs on Debian `-slim` over Alpine `musl`.',
        },
        bullets: [
          {
            vi: '**Distroless** không có `sh`/`curl`/`apt` (~2–25 MB) — debug trên K8s bằng `kubectl debug` ephemeral container.',
            en: '**Distroless** removes shells and package managers (~2–25 MB); inspect live pods via ephemeral debug containers.',
          },
          {
            vi: '**Alpine (`musl`)** rất nhỏ (~5–15 MB) nhưng cẩn thận lỗi hiệu năng/tương thích wheel Python (phải compile từ source) và DNS quirk cũ.',
            en: '**Alpine (`musl`)** is tiny (~5–15 MB) yet watch for slow source wheel builds on Python and subtle DNS differences.',
          },
          {
            vi: 'Chạy **`trivy image --ignore-unfixed --severity HIGH,CRITICAL`** để tập trung vá CVE thực sự có bản sửa thay vì bị ngập cảnh báo giả.',
            en: 'Gate CI with **`trivy image --ignore-unfixed --severity HIGH,CRITICAL`** so teams prioritize actionable fixes.',
          },
        ],
        keyInsight: {
          vi: 'Không có image nào "0 CVE mãi mãi" — hãy rebuild base image định kỳ hàng tuần kèm quét tự động để bắt kịp bản vá bảo mật.',
          en: 'Zero CVEs today decays tomorrow; schedule weekly base-image rebuilds paired with automated Trivy gates.',
        },
      },
      {
        id: 'do-w5-compose-ops',
        title: {
          vi: 'Docker Compose Networking, Healthchecks & Quản lý Đĩa',
          en: 'Docker Compose Networking, Healthchecks & Disk Hygiene',
        },
        explanation: {
          vi: '`depends_on` đơn thuần chỉ chờ container *khởi động*, KHÔNG chờ Postgres/Redis sẵn sàng nhận TCP. Kết hợp `healthcheck`, `condition: service_healthy`, network nội bộ `internal: true`, giới hạn bộ nhớ `mem_limit` và cấu hình log rotation giúp môi trường local/staging sát với production.',
          en: 'Plain `depends_on` only waits for container creation — not database readiness. Combining `healthcheck`, `condition: service_healthy`, isolated `internal: true` networks, memory caps, and log rotation prevents classic local-to-prod surprises.',
        },
        bullets: [
          {
            vi: 'Tách **`frontend`** bridge network khỏi **`backend`** (`internal: true`) để không lộ DB/Redis ra cổng host.',
            en: 'Separate **`frontend`** and **`backend`** (`internal: true`) networks so DBs never bind public host ports.',
          },
          {
            vi: 'Đặt **`logging: { driver: json-file, options: { max-size: "10m", max-file: "3" } }`** cho MỌI service trong Compose hoặc toàn cục ở `daemon.json`.',
            en: 'Enforce **`max-size: "10m"` / `max-file: "3"`** log rotation on every service (and globally in `daemon.json`).',
          },
          {
            vi: 'Dùng `docker system df -v` kiểm tra 4 thủ phạm chiếm đĩa: Images, Containers (RW layer), Local Volumes mồ côi và Build Cache.',
            en: 'Use `docker system df -v` to attribute disk across images, container writable layers, dangling volumes, and build cache.',
          },
        ],
        keyInsight: {
          vi: 'Giữ file `compose.yaml` chuẩn sạch chính là bản nháp sống động nhất trước khi chuyển sang Kubernetes manifests tuần 6.',
          en: 'Disciplined Compose specs (healthchecks, non-root, limits, private networks) translate directly into Week 6 Kubernetes manifests.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w5-q1',
        quote: {
          vi: 'Multi-stage builds giúp Dockerfile dễ đọc, gọn nhẹ và loại bỏ toàn bộ công cụ biên dịch khỏi image chạy thực tế.',
          en: 'Multi-stage builds optimize images dramatically while keeping Dockerfiles clean by separating build toolchains from final runtime layers.',
        },
        takeaway: {
          vi: 'Từ Docker Docs: luôn build trong stage riêng và chỉ copy artifact cuối sang base runtime tối giản (slim/distroless).',
          en: 'From docs.docker.com: compile in a disposable builder stage and ship only the final artifact in a lean runtime stage.',
        },
        sourceName: 'docs.docker.com',
        articleTitle: 'Multi-Stage Builds',
        url: 'https://docs.docker.com/build/building/multi-stage/',
        resourceId: 'do-docker-multistage',
      },
      {
        id: 'do-w5-q2',
        quote: {
          vi: 'Loại bỏ shell, trình quản lý gói và tiện ích thừa khỏi image giúp giảm cả kích thước lẫn bề mặt tấn công.',
          en: 'Restricting runtime images to your application and required runtime dependencies dramatically reduces scanner noise and CVEs.',
        },
        takeaway: {
          vi: 'Từ Google Distroless: đừng mang `apt`, `curl`, `bash` lên production nếu chỉ cần chạy một binary.',
          en: 'From GoogleContainerTools/distroless: minimal runtime surfaces keep CVE scans quiet and frustrate post-compromise tooling.',
        },
        sourceName: 'github.com',
        articleTitle: 'GoogleContainerTools / distroless',
        url: 'https://github.com/GoogleContainerTools/distroless',
        resourceId: 'do-distroless',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w5-mq1',
        question: {
          vi: 'Nếu bạn ghi `RUN echo $API_KEY > /tmp/k` ở dòng 5 rồi `RUN rm /tmp/k` ở dòng 6, liệu `API_KEY` đã an toàn chưa?',
          en: 'If a Dockerfile writes a secret in layer 5 and deletes it with `RUN rm` in layer 6, is the secret safely gone?',
        },
        answer: {
          vi: 'Chưa! Layer 5 vẫn nằm nguyên trong image và bất kỳ ai pull image đều trích xuất được bằng `docker save`/dive. Hãy dùng BuildKit `--mount=type=secret` để secret không bao giờ chạm layer.',
          en: 'No — layer 5 still ships inside the image manifest and is trivially recoverable. Use BuildKit `--mount=type=secret` instead.',
        },
      },
      {
        id: 'do-w5-mq2',
        question: {
          vi: 'Vì sao phải ưu tiên exec form `ENTRYPOINT ["python3", "app.py"]` thay vì shell form `ENTRYPOINT python3 app.py`?',
          en: 'Why prefer exec form `ENTRYPOINT ["python3", "app.py"]` over shell form `ENTRYPOINT python3 app.py`?',
        },
        answer: {
          vi: 'Shell form sinh `/bin/sh -c` làm PID 1, không chuyển tiếp tín hiệu `SIGTERM` tới app → container treo 10 giây rồi bị `SIGKILL` (exit 137). Exec form đặt app làm PID 1 nhận thẳng `SIGTERM`.',
          en: 'Shell form puts `/bin/sh -c` at PID 1, swallowing `SIGTERM` and forcing a 10-second `SIGKILL`. Exec form lets your app handle shutdown directly.',
        },
      },
      {
        id: 'do-w5-mq3',
        question: {
          vi: 'Một volume Postgres trên Compose báo không mất dữ liệu khi `docker compose down`, nhưng bị xóa sạch khi ai đó gõ thêm cờ nào?',
          en: 'Which `docker compose down` flag silently wipes persistent database volumes?',
        },
        answer: {
          vi: 'Cờ **`-v` (`--volumes`)** xóa toàn bộ named volumes gắn với stack. Luôn cảnh báo rõ trong README và sao lưu trước khi dùng `down -v`.',
          en: 'The **`-v` / `--volumes`** flag deletes named volumes declared in the Compose project — guard against accidental use.',
        },
      },
    ],
    resourceIds: [
      'do-docker-docs',
      'do-dockerfile-bp',
      'do-docker-multistage',
      'do-distroless',
      'do-trivy-docs',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w5-multistage-dockerfile',
      day: 0,
      title: 'Multi-Stage Dockerfile: Shrink a Service Image 5×+',
      difficulty: 'Easy',
      pattern: 'Multi-Stage Builds',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.docker.com/build/building/multi-stage/',
      referenceSource: 'Docker Docs',
      objective: {
        vi: 'Viết lại một Dockerfile single-stage cồng kềnh sang multi-stage build (`builder` → `runtime`), đo và so sánh kích thước trước/sau cùng số layer.',
        en: 'Refactor a bloated single-stage Dockerfile into a multi-stage build (`builder` → `runtime`) and compare final image size and layer count.',
      },
      environment: 'Ubuntu 24.04 · Docker 27+ (BuildKit)',
      prerequisites: [
        { vi: 'Docker Engine đã cài và user hiện tại chạy được `docker info`.', en: 'Docker Engine running with BuildKit enabled.' },
        { vi: 'Biết khái niệm biến dịch/compile dependencies vs runtime dependencies.', en: 'Distinguish build-time toolchains from runtime dependencies.' },
      ],
      steps: [
        { vi: 'Tạo một ứng dụng Go/Python nhỏ kèm `Dockerfile.naive` dùng full base image (`python:3.12` hoặc `golang:1.22`).', en: 'Create a tiny sample Go or Python app with a single-stage `Dockerfile.naive` using the full SDK image.' },
        { vi: 'Build bản naive tag `demo:naive` và ghi lại kích thước bằng `docker images demo`.', en: 'Build `demo:naive` and record its uncompressed size via `docker images demo`.' },
        { vi: 'Viết `Dockerfile` multi-stage tách rõ `AS builder` và `AS runtime` (`python:3.12-slim` hoặc `distroless/static`).', en: 'Author a multi-stage `Dockerfile` separating `AS builder` and lean `AS runtime`.' },
        { vi: 'Build `demo:slim`, đối chiếu kích thước và kiểm tra container chạy trả HTTP `200` đúng cổng.', en: 'Build `demo:slim`, compare sizes, and verify the running container serves HTTP `200`.' },
      ],
      configSkeleton: {
        filename: 'Dockerfile',
        language: 'dockerfile',
        code: `# syntax=docker/dockerfile:1
FROM golang:1.22-alpine AS builder
WORKDIR /src
COPY go.mod ./
RUN go mod download
COPY main.go ./
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/server .

FROM gcr.io/distroless/static-debian12:nonroot AS runtime
COPY --from=builder /out/server /server
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/server"]`,
      },
      verificationChecks: [
        {
          command: 'docker images demo --format "table {{.Repository}}:{{.Tag}}\\t{{.Size}}"',
          expected: { vi: '`demo:slim` nhỏ hơn gấp 5×–20× so với `demo:naive` (Go static + distroless ~5–15 MB).', en: '`demo:slim` shrinks 5×–20× relative to `demo:naive`.' },
        },
        {
          command: 'docker history demo:slim --no-trunc',
          expected: { vi: 'Không còn thấy `go build`, toolchain, cache apt/pip hay mã nguồn trong lịch sử runtime.', en: 'Zero compilers, package caches, or source files appear in final image layers.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao binary Go chạy trên `distroless/static` báo lỗi `exec /server: no such file or directory` dù file tồn tại?', en: 'Why can a compiled Go binary fail inside `distroless/static` with `no such file or directory`?' },
          answer: { vi: 'Binary chưa tắt CGO (`CGO_ENABLED=0`) nên vẫn đòi dynamic linker `glibc`/`musl` vốn không có mặt trong `static`. Biên dịch tĩnh `CGO_ENABLED=0` hoặc dùng `distroless/base`.', en: 'Dynamic linking requires libc missing from `distroless/static`. Compile with `CGO_ENABLED=0` or switch to `distroless/base`.' },
        },
        {
          question: { vi: 'Build multi-stage xong nhưng vẫn thấy image nặng vì sao?', en: 'Why might a multi-stage image stay unexpectedly bloated?' },
          answer: { vi: 'Thường do quên chỉ định `--from=builder` hẹp (lỡ `COPY --from=builder / /`) hoặc stage cuối vẫn dùng full SDK image.', en: 'Usually caused by over-broad `COPY --from=builder` paths or picking a full SDK base for the final stage.' },
        },
      ],
      tools: ['do-tool-docker'],
      hint: {
        vi: 'Thêm `-ldflags="-s -w"` cho Go để lược bỏ bảng ký hiệu debug, giảm thêm ~30% kích thước binary.',
        en: 'Pass `-ldflags="-s -w"` to `go build` to strip debug symbols and trim ~30% off static binaries.',
      },
      edgeCases: [
        { vi: 'Gọi `https://` bên trong `scratch` fail vì thiếu bundle CA certificates (dùng `distroless` có sẵn `/etc/ssl/certs`).', en: 'Raw `scratch` lacks CA bundles, breaking outbound HTTPS; `distroless` includes trusted roots.' },
        { vi: 'Đặt lệnh `docker build` không pin phiên bản minor base image gây build không tái tạo.', en: 'Floating base tags like `golang:alpine` change silently over time.' },
        { vi: 'Không đặt `AS runtime` ở cuối khi dùng `--target builder` trên CI khiến luồng test/build lẫn nhau.', en: 'Named stages let CI target `--target builder` for unit tests without duplicating Dockerfiles.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w5-layer-cache-dockerignore',
      day: 1,
      title: 'Layer Cache Ordering & Strict `.dockerignore` Hygiene',
      difficulty: 'Easy',
      pattern: 'Layer Cache & Context',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://docs.docker.com/build/building/best-practices/',
      referenceSource: 'Docker Docs',
      objective: {
        vi: 'Cắt giảm thời gian rebuild khi đổi 1 dòng source code xuống < 2 giây nhờ sắp xếp layer cache chuẩn và thu nhỏ build context bằng `.dockerignore`.',
        en: 'Slash rebuild time on single-line source edits to <2 seconds via lockfile-first layer ordering and a tight `.dockerignore`.',
      },
      environment: 'Ubuntu 24.04 · Docker 27+ (BuildKit)',
      prerequisites: [
        { vi: 'Hiểu cơ chế cache invalidated theo thứ tự layer từ trên xuống.', en: 'Understand top-down Docker layer cache invalidation.' },
        { vi: 'Hoàn thành bài multi-stage (D0).', en: 'Completed Day 0 multi-stage build lab.' },
      ],
      steps: [
        { vi: 'Tạo `.dockerignore` chặn `.git`, `node_modules`, `__pycache__`, `.env*`, `*.log`, `tests/`, `docs/`.', en: 'Write `.dockerignore` excluding `.git`, `node_modules`, `__pycache__`, `.env*`, `*.log`, and `tests/`.' },
        { vi: 'Build lần 1 để làm ấm cache, sau đó tạo file rác 100 MB (như `dummy.log`) và build lại — xác nhận build context KHÔNG tăng.', en: 'Warm the cache, add an ignored 100 MB `dummy.log`, and verify the build context size stays tiny.' },
        { vi: 'Sửa 1 dòng trong `app.py` và chạy `docker build --progress=plain`; xác nhận layer cài dependency in `CACHED`.', en: 'Edit one line in `app.py` and run `--progress=plain` to verify dependency install layers report `CACHED`.' },
      ],
      configSkeleton: {
        filename: '.dockerignore',
        language: 'ini',
        code: `# Version control & CI metadata
.git
.github
.gitignore

# Secrets & local overrides (NEVER send to build context)
.env
.env.*
*.pem
*.key

# Local caches, artifacts & test clutter
node_modules
__pycache__
*.pyc
.venv
dist
build
*.log
tests
README.md
docs`,
      },
      verificationChecks: [
        {
          command: 'docker build --progress=plain -t cache-demo:1 . 2>&1 | grep -E "transferring context|CACHED"',
          expected: { vi: 'Context chỉ vài KB (không kéo `.git` hay `dummy.log`) và layer cài package báo `CACHED`.', en: 'Transfers only kilobytes of context and reports `CACHED` on dependency layers.' },
        },
        {
          command: 'docker run --rm cache-demo:1 ls -la 2>/dev/null || docker inspect cache-demo:1 --format "{{.Size}}"',
          expected: { vi: 'Không chứa `.env`, `.git` hay file rác thử nghiệm trong image.', en: 'Confirms zero `.env`, `.git`, or ignored artifacts entered the image.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao chạy `RUN apt-get update` tách rời ở 1 dòng và `RUN apt-get install -y curl` ở dòng dưới lại gây lỗi `404 Not Found` sau vài tuần?', en: 'Why does splitting `apt-get update` and `apt-get install` into two `RUN` lines break weeks later?' },
          answer: { vi: 'Layer `update` cũ được cache mãi mãi nên danh sách gói bị cũ (stale); khi bổ sung gói mới, apt tải phiên bản đã bị mirror xóa. Luôn gộp chung `RUN apt-get update && apt-get install -y --no-install-recommends ... && rm -rf /var/lib/apt/lists/*`.', en: 'A cached `apt-get update` layer serves stale package indexes referencing removed mirror versions. Always chain update, install, and list cleanup in one `RUN`.' },
        },
        {
          question: { vi: 'Tại sao `.dockerignore` đã có `.env` nhưng container vẫn đọc được `.env`?', en: 'Why might a container still see `.env` despite `.dockerignore`?' },
          answer: { vi: 'Có thể bạn đặt `env_file:` hoặc bind-mount `volumes:` lúc `docker run`/Compose, hoặc `.dockerignore` đặt sai tên/thư mục không nằm ở root build context.', en: 'Either runtime `env_file`/bind mounts injected it, or `.dockerignore` was not placed at the build context root.' },
        },
      ],
      tools: ['do-tool-docker'],
      hint: {
        vi: 'Thêm `--no-install-recommends` khi dùng `apt-get install` để tránh kéo theo hàng chục MB gói gợi ý thừa.',
        en: 'Pass `--no-install-recommends` to `apt-get install` to prevent installing unnecessary recommended packages.',
      },
      edgeCases: [
        { vi: 'Gọi `COPY . .` trước `COPY package-lock.json` phá hủy cache mỗi khi đổi dù chỉ 1 dấu chấm trong README.', en: 'Putting `COPY . .` ahead of lockfiles busts dependency caching on every doc tweak.' },
        { vi: 'Lỡ để `*.pem`/`*.key` lọt qua context khiến BuildKit lưu trong cache layer dù chưa `COPY` tường minh.', en: 'Missing secret exclusions sends keys into the Docker daemon unnecessarily.' },
        { vi: 'Quên `rm -rf /var/lib/apt/lists/*` trong cùng câu lệnh `RUN` làm phình layer vĩnh viễn.', en: 'Cleaning package caches in a subsequent `RUN` does not shrink the previous immutable layer.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w5-nonroot-readonly-caps',
      day: 2,
      title: 'Hardening Runtime: Non-Root, Read-Only FS & Drop Capabilities',
      difficulty: 'Medium',
      pattern: 'Least-Privilege Runtime',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.docker.com/build/building/best-practices/',
      referenceSource: 'Docker Docs',
      objective: {
        vi: 'Chạy container ứng dụng HTTP dưới chế độ bảo mật tối đa: non-root numeric UID, `--read-only`, `--tmpfs /tmp`, `--cap-drop ALL`, `--security-opt no-new-privileges`, memory/CPU/pids limits.',
        en: 'Run an HTTP container under hardened runtime flags: numeric non-root UID, `--read-only`, `--tmpfs /tmp`, `--cap-drop ALL`, `no-new-privileges`, and cgroup memory/PID caps.',
      },
      environment: 'Ubuntu 24.04 · Docker 27+',
      prerequisites: [
        { vi: 'Hiểu khái niệm POSIX UID/GID và quyền ghi `/tmp` từ tuần 1.', en: 'Understand POSIX UID/GID and read-only paths (Week 1).' },
        { vi: 'Đã build được image mẫu `cache-demo:1` từ D1.', en: 'Have a runnable local image (from Day 0–1).' },
      ],
      steps: [
        { vi: 'Chạy thử container bình thường và kiểm tra `docker exec ... id` (mặc định là `uid=0(root)`).', en: 'Inspect default container identity (`uid=0(root)`) before hardening.' },
        { vi: 'Khởi chạy container hardened bằng script `run-hardened.sh` có `--read-only`, `--tmpfs /tmp:rw,noexec,nosuid,size=16m`, `--cap-drop ALL`, `--pids-limit 64`, `--memory 128m`.', en: 'Launch the hardened container via `run-hardened.sh` enforcing read-only rootfs, `noexec` tmpfs, dropped caps, and memory/PID caps.' },
        { vi: 'Kiểm chứng bên trong container: ghi vào `/app/evil` BỊ TỪ CHỐI (`Read-only file system`), ghi vào `/tmp` hoạt động bình thường nhưng chạy script trong `/tmp` bị chặn (`noexec`).', en: 'Confirm writes to `/app` fail, `/tmp` accepts data, and executing binaries from `/tmp` fails (`noexec`).' },
      ],
      configSkeleton: {
        filename: 'run-hardened.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
IMAGE="\${1:-nginxinc/nginx-unprivileged:1.27-alpine}"

docker rm -f hardened-web >/dev/null 2>&1 || true
docker run -d --name hardened-web \
  -p 127.0.0.1:8085:8080 \
  --user 101:101 \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=16m \
  --tmpfs /var/cache/nginx:rw,noexec,nosuid,size=16m \
  --tmpfs /var/run:rw,noexec,nosuid,size=4m \
  --cap-drop ALL \
  --security-opt no-new-privileges:true \
  --pids-limit 64 \
  --memory 128m \
  --cpus 0.5 \
  --log-driver json-file \
  --log-opt max-size=10m \
  --log-opt max-file=3 \
  "$IMAGE"`,
      },
      verificationChecks: [
        {
          command: 'docker exec hardened-web id && docker inspect hardened-web --format "ro={{.HostConfig.ReadonlyRootfs}} capDrop={{.HostConfig.CapDrop}}"',
          expected: { vi: 'In `uid=101(...)` (không phải `0`), `ro=true capDrop=[ALL]`.', en: 'Reports non-zero UID (`101`), `ro=true`, and `capDrop=[ALL]`.' },
        },
        {
          command: 'docker exec hardened-web sh -c "touch /etc/pwn 2>&1 || true" && curl -sf -o /dev/null -w "%{http_code}\\n" http://127.0.0.1:8085/',
          expected: { vi: 'Báo `Read-only file system` khi thử ghi `/etc/pwn` nhưng HTTP vẫn trả `200`.', en: 'Rejects `/etc/pwn` with `Read-only file system` while serving HTTP `200`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao image `nginx` chính thức lỗi khi thêm `--user 101` và `--cap-drop ALL`?', en: 'Why does stock `nginx` fail under `--user 101 --cap-drop ALL`?' },
          answer: { vi: 'Image `nginx` gốc listen port `80` (`<1024`, cần `CAP_NET_BIND_SERVICE`) và ghi PID/cache dưới `/var/cache/nginx`. Dùng `nginx-unprivileged` listen `8080` + mount `tmpfs` cho cache/run.', en: 'Stock Nginx binds port `80` (needs `CAP_NET_BIND_SERVICE`) and writes cache dirs as root; `nginx-unprivileged` listens on `8080` cleanly.' },
        },
        {
          question: { vi: 'Gắn `-p 8085:8080` khác gì `-p 127.0.0.1:8085:8080` trên host Linux có `ufw`?', en: 'Why bind `-p 127.0.0.1:8085:8080` instead of `-p 8085:8080` on public hosts?' },
          answer: { vi: 'Docker thao tác thẳng bảng `iptables` và **bỏ qua rule `ufw`** mặc định! Bind `0.0.0.0:8085` vô tình phơi container ra Internet nếu không chặn `DOCKER-USER` chain.', en: 'Docker publishes ports via `iptables` bypassing `ufw`; binding `127.0.0.1` keeps containers strictly local behind your edge proxy.' },
        },
      ],
      tools: ['do-tool-docker', 'do-tool-devsecops'],
      hint: {
        vi: 'Kiểm tra quyền file/thư mục của các layer `COPY`: dùng `COPY --chown=10001:10001` để khỏi tạo thêm 1 layer `chown -R` nhân đôi dung lượng.',
        en: 'Use `COPY --chown=10001:10001` instead of a trailing `RUN chown -R`, which duplicates every file into a new layer.',
      },
      edgeCases: [
        { vi: 'Không đặt `--pids-limit` cho phép lỗi fork/thread leak làm sập toàn bộ host.', en: 'Omitting `--pids-limit` exposes the host PID table to runaway thread creation.' },
        { vi: 'Bật `--privileged` để sửa lỗi vặt — vô hiệu hóa mọi cô lập container trên kernel.', en: 'Using `--privileged` disables container isolation and grants near-host-root access.' },
        { vi: 'Gắn `no-new-privileges` thiếu trên image có binary SUID (`ping`, `su`) cho phép leo thang trong container.', en: 'Without `no-new-privileges`, SUID binaries inside an image remain usable for privilege escalation.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w5-distroless-trivy-cve',
      day: 3,
      title: 'Distroless vs Alpine vs Slim Sizing & Trivy CVE Scan',
      difficulty: 'Medium',
      pattern: 'Multi-Stage Builds',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://trivy.dev/docs/latest/',
      referenceSource: 'Trivy Docs',
      objective: {
        vi: 'Quét lỗ hổng CVE bằng `trivy image` trên cùng ứng dụng đóng gói bởi 3 base image (`full`, `slim`/`alpine`, `distroless`), so sánh số lượng HIGH/CRITICAL và lập báo cáo quyết định.',
        en: 'Benchmark CVE counts and image sizes across full, slim/alpine, and distroless bases using `trivy image` and verify zero unaddressed fixable Critical CVEs.',
      },
      environment: 'Ubuntu 24.04 · Docker 27+ · trivy',
      prerequisites: [
        { vi: 'Cài sẵn CLI `trivy` (hoặc chạy qua container `aquasec/trivy`).', en: '`trivy` installed locally (or run via official container).' },
        { vi: 'Đã nắm multi-stage build từ D0.', en: 'Completed Day 0 multi-stage build.' },
      ],
      steps: [
        { vi: 'Build hoặc pull 2–3 biến thể base image (vd: `python:3.12`, `python:3.12-slim`, `python:3.12-alpine` hoặc `demo:naive` vs `demo:slim`).', en: 'Pull/compare full, slim, and alpine (or `demo:naive` vs `demo:slim`) variants.' },
        { vi: 'Chạy `trivy image --severity HIGH,CRITICAL --ignore-unfixed` trên từng biến thể và ghi lại số lượng CVE + dung lượng MB.', en: 'Run `trivy image --severity HIGH,CRITICAL --ignore-unfixed` against each variant and record counts plus size.' },
        { vi: 'Xuất báo cáo bảng Markdown `image-audit.md` giải thích rõ khi nào chọn `-slim` vs `alpine` vs `distroless`.', en: 'Record a brief trade-off matrix (`image-audit.md`) explaining when to pick `slim` vs `alpine` vs `distroless`.' },
      ],
      configSkeleton: {
        filename: 'scan-images.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

IMAGES=(
  "python:3.12"
  "python:3.12-slim"
  "python:3.12-alpine"
)

for img in "\${IMAGES[@]}"; do
  echo "=== Scanning $img ==="
  trivy image --quiet --severity HIGH,CRITICAL --ignore-unfixed \
    --format table "$img" | tail -n 20 || true
done

# CI gate example: exit 1 when fixable CRITICAL CVEs exist
# trivy image --exit-code 1 --severity CRITICAL --ignore-unfixed my-app:1.0.0`,
      },
      verificationChecks: [
        {
          command: 'bash scan-images.sh',
          expected: { vi: 'So sánh trực quan thấy `slim`/`alpine` ít gói OS và ít CVE hơn hẳn bản `python:3.12` full.', en: 'Shows visibly smaller package sets and lower CVE totals on slim/alpine vs full images.' },
        },
        {
          command: 'trivy image --exit-code 0 --severity CRITICAL --ignore-unfixed --format json python:3.12-alpine | jq ".Results | length"',
          expected: { vi: 'Trả JSON hợp lệ để tự động hóa kiểm tra trong CI/CD pipeline.', en: 'Produces structured JSON suitable for automated CI policy gating.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao cờ `--exit-code 1` trong CI lại làm fail cả PR chỉ sửa typo README?', en: 'Why might a strict `--exit-code 1` Trivy gate suddenly break unrelated PRs?' },
          answer: { vi: 'CVE mới được công bố hàng ngày (zero-day upstream). Dùng `--ignore-unfixed` kết hợp `.trivyignore` có thời hạn review và rebuild base image hàng tuần.', en: 'New CVEs publish daily. Filter with `--ignore-unfixed`, track time-boxed waivers in `.trivyignore`, and rebuild bases weekly.' },
        },
        {
          question: { vi: 'Không có shell trong `distroless`, vậy khi prod lỗi thì vào xem bằng cách nào?', en: 'How do you troubleshoot a crashed distroless container that has no `sh` or `curl`?' },
          answer: { vi: 'Trên Docker dùng container phụ chung namespace (`docker run --rm --pid=container:<app> --net=container:<app> busybox`); trên K8s dùng `kubectl debug -it <pod> --image=busybox`.', en: 'Attach a temporary sidecar sharing PID/net namespaces (`--pid=container:` / `kubectl debug`) instead of bloating production images.' },
        },
      ],
      tools: ['do-tool-docker', 'do-tool-devsecops'],
      hint: {
        vi: 'Thêm `--cache-dir ~/.cache/trivy` khi chạy lặp lại để Trivy không phải tải lại DB lỗ hổng mỗi lượt.',
        en: 'Reuse a persistent Trivy DB cache directory in CI to cut scan times from minutes to seconds.',
      },
      edgeCases: [
        { vi: 'Chỉ quét tầng OS package mà bỏ qua `--vuln-type library` (pip/npm/go modules) làm lọt CVE ứng dụng nghiêm trọng.', en: 'Skipping library/lockfile scanning misses vulnerable npm, pip, and Go dependencies.' },
        { vi: 'Cài `curl`/`vim` lại vào `alpine` production để debug vô tình đưa CVE trở lại.', en: 'Baking debug tools back into production images undoes hardening.' },
        { vi: 'Tin tưởng mù điểm xanh nếu quên kiểm tra `trivy` DB đã cũ quá 7 ngày (air-gapped runner).', en: 'Stale vulnerability databases in offline runners produce false-clean scans.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w5-compose-networking-health',
      day: 4,
      title: 'Docker Compose Networking, Healthchecks & Log Rotation',
      difficulty: 'Medium',
      pattern: 'Compose Health & Logs',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.docker.com/compose/',
      referenceSource: 'Docker Docs',
      objective: {
        vi: 'Xây dựng `compose.yaml` gồm `proxy`/`api` và `redis` tách biệt mạng `frontend`/`backend` (`internal: true`), chờ `service_healthy`, giới hạn RAM và xoay vòng log `10m × 3`.',
        en: 'Author a hardened `compose.yaml` separating `frontend` and `internal: true` `backend` networks with `service_healthy` startup ordering, memory limits, and log rotation.',
      },
      environment: 'Ubuntu 24.04 · Docker Compose v2',
      prerequisites: [
        { vi: 'Phiên bản `docker compose version` >= v2.20.', en: 'Docker Compose v2 (`docker compose version`) available.' },
        { vi: 'Đã nắm runtime hardening từ D2.', en: 'Completed Day 2 runtime hardening flags.' },
      ],
      steps: [
        { vi: 'Tạo `compose.yaml` có 2 service: `api` (hardened, đọc config từ env) và `redis` (`internal: true`, healthcheck `redis-cli ping`).', en: 'Define `api` and `redis` in `compose.yaml` with `redis-cli ping` healthcheck and isolated `backend` network.' },
        { vi: 'Thêm `x-logging` anchor giới hạn `max-size: "10m"`, `max-file: "3"` áp dụng cho cả 2 service.', en: 'Attach a YAML `x-logging` anchor capping container logs at `10m × 3` files.' },
        { vi: 'Chạy `docker compose config --quiet` validate cú pháp, rồi `docker compose up -d --wait`.', en: 'Validate via `docker compose config --quiet` and launch cleanly with `docker compose up -d --wait`.' },
        { vi: 'Kiểm chứng `redis` không bị phơi port ra host và `api` chỉ khởi động sau khi `redis` báo `(healthy)`.', en: 'Confirm Redis exposes zero host ports and `api` waits until Redis turns `(healthy)`.' },
      ],
      configSkeleton: {
        filename: 'compose.yaml',
        language: 'yaml',
        code: `x-logging: &default-logging
  driver: json-file
  options:
    max-size: "10m"
    max-file: "3"

services:
  redis:
    image: redis:7.4-alpine
    command: ["redis-server", "--save", "", "--appendonly", "no"]
    read_only: true
    tmpfs: ["/tmp:rw,noexec,nosuid,size=16m"]
    cap_drop: ["ALL"]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 128m
    networks: [backend]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 2s
      retries: 5
    logging: *default-logging

  web:
    image: nginxinc/nginx-unprivileged:1.27-alpine
    ports: ["127.0.0.1:8086:8080"]
    read_only: true
    tmpfs:
      - "/tmp:rw,noexec,nosuid,size=16m"
      - "/var/cache/nginx:rw,noexec,nosuid,size=16m"
      - "/var/run:rw,noexec,nosuid,size=4m"
    cap_drop: ["ALL"]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 128m
    depends_on:
      redis:
        condition: service_healthy
    networks: [frontend, backend]
    logging: *default-logging

networks:
  frontend: {}
  backend:
    internal: true`,
      },
      verificationChecks: [
        {
          command: 'docker compose config --quiet && docker compose up -d --wait && docker compose ps',
          expected: { vi: 'Cả `redis` và `web` đạt trạng thái `Up (healthy)` / `running`, cột port của `redis` trống (không expose host).', en: 'Shows `redis` healthy with no published host ports and `web` bound only to `127.0.0.1:8086`.' },
        },
        {
          command: 'docker inspect $(docker compose ps -q web) --format "{{.HostConfig.LogConfig.Config}}"',
          expected: { vi: 'In rõ `map[max-file:3 max-size:10m]`.', en: 'Displays `map[max-file:3 max-size:10m]` confirming log rotation is active.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao Compose báo `service "redis" didn’t complete successfully: exit` khi healthcheck dùng `curl` trên Alpine?', en: 'Why do Compose healthchecks fail immediately on minimal images like Alpine or distroless?' },
          answer: { vi: 'Minimal image thường không có sẵn `curl`/`wget`. Hãy dùng công cụ nội tại (`redis-cli ping`, `pg_isready`, hoặc `python3`/`wget` sẵn có) hoặc binary healthcheck nhỏ.', en: 'Minimal images omit `curl`; call native tools (`redis-cli ping`, `pg_isready`) or a tiny built-in health probe.' },
        },
        {
          question: { vi: 'Tại sao gọi `localhost:6379` từ trong container `web` bị lỗi `Connection refused`?', en: 'Why does connecting to `localhost:6379` from the `web` container fail?' },
          answer: { vi: 'Mỗi container có network namespace riêng (`localhost` là chính `web`). Dùng DNS service name **`redis:6379`** của mạng Docker nội bộ.', en: 'Each container owns an isolated loopback interface; resolve peer services via Compose DNS (`redis:6379`).' },
        },
      ],
      tools: ['do-tool-docker', 'do-tool-networking'],
      hint: {
        vi: 'Luôn dọn lab bằng `docker compose down` (KHÔNG thêm `-v` nếu muốn giữ volume dữ liệu DB).',
        en: 'Clean up stacks with `docker compose down` — avoid `-v` unless you intend to wipe persistent volumes.',
      },
      edgeCases: [
        { vi: 'Để `ports: ["6379:6379"]` cho Redis không mật khẩu làm botnet quét và mã hóa trong vòng vài phút trên VPS public.', en: 'Exposing unauthenticated Redis on `0.0.0.0:6379` leads to rapid automated compromise.' },
        { vi: 'Bỏ sót `internal: true` khiến DB vẫn tự ý kết nối ngược ra Internet nếu bị lợi dụng.', en: 'Dropping `internal: true` allows compromised backend containers to reach external hosts freely.' },
        { vi: 'Đặt `restart: always` thiếu `mem_limit` khiến 1 container lỗi gây OOM liên hoàn.', en: 'Combine `restart: unless-stopped` with explicit memory ceilings to contain leaks.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w5-incident-crash-disk-bloat',
      day: 5,
      title: 'Saturday Incident: Container Crash Loop & Disk Bloat Triage',
      difficulty: 'Medium',
      pattern: 'Compose Health & Logs',
      exerciseType: 'incident',
      timeboxMinutes: 30,
      referenceUrl: 'https://docs.docker.com/engine/reference/commandline/system_df/',
      referenceSource: 'Docker Docs',
      objective: {
        vi: 'Chẩn đoán 1 container bị crash lặp (`exit 137`/`exit 1`) và kiểm toán đĩa Docker bằng `docker system df -v`, đọc `docker inspect`/`docker logs`, sau đó thu hồi dung lượng an toàn.',
        en: 'Triage a crashing container (`exit 1` / `137` OOM) with `docker inspect` and `docker logs`, audit host storage with `docker system df -v`, and reclaim bloat safely.',
      },
      environment: 'Ubuntu 24.04 · Docker 27+',
      prerequisites: [
        { vi: 'Hoàn thành review queue tuần 5 nếu có thẻ đến hạn.', en: 'Clear any due review queue items first.' },
        { vi: 'Hiểu exit code `137` (OOM/`SIGKILL`) từ tuần 1.', en: 'Know exit code `137` (`SIGKILL`/OOM) from Week 1.' },
      ],
      steps: [
        { vi: 'Tái hiện container OOM bằng `docker run -d --name oom-repro --memory 32m --memory-swap 32m python:3.12-alpine python3 -c "x = bytearray(64 * 1024 * 1024)"`.', en: 'Trigger a controlled OOM container capped at `32m` allocating `64 MB`.' },
        { vi: 'Chạy `docker inspect oom-repro --format "Exit={{.State.ExitCode}} OOM={{.State.OOMKilled}}"` để xác nhận nguyên nhân kernel.', en: 'Verify `Exit=137` and `OOMKilled=true` via `docker inspect`.' },
        { vi: 'Kiểm toán dung lượng bằng `docker system df -v` (images, build cache, dangling volumes) và log file container.', en: 'Run `docker system df -v` to separate image bloat, build cache, and unrotated logs.' },
        { vi: 'Dọn dẹp an toàn container lỗi và build cache cũ bằng `docker rm oom-repro` + `docker builder prune --filter until=24h`.', en: 'Remove the failed container and prune aged build cache safely (never blind-prune live volumes!).' },
      ],
      configSkeleton: {
        filename: 'docker-triage.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Container States & Exit Codes ==="
docker ps -a --format "table {{.Names}}\\t{{.Status}}\\t{{.Size}}"

echo "=== 2. Disk Footprint Summary ==="
docker system df

echo "=== 3. Check OOM / Restart Details ==="
for c in $(docker ps -aq); do
  docker inspect "$c" --format '{{.Name}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}} restarts={{.RestartCount}}'
done

echo "=== Safe daemon log rotation (/etc/docker/daemon.json) ==="
cat <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}
EOF`,
      },
      verificationChecks: [
        {
          command: 'docker inspect oom-repro --format "exit={{.State.ExitCode}} oom={{.State.OOMKilled}}"',
          expected: { vi: 'Trả chính xác `exit=137 oom=true`.', en: 'Prints `exit=137 oom=true` proving cgroup OOM termination.' },
        },
        {
          command: 'bash docker-triage.sh',
          expected: { vi: 'Xuất đủ 3 bảng kiểm tra trạng thái, dung lượng và trạng thái OOM/restart của mọi container.', en: 'Reports container states, `docker system df` summary, and OOM flags.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao chạy `docker system prune -a --volumes` trên production cực kỳ nguy hiểm?', en: 'Why is `docker system prune -a --volumes` dangerous on production hosts?' },
          answer: { vi: 'Lệnh đó xóa sạch MỌI volume không đang mount (bao gồm DB backup/state của service tạm dừng) và xóa cả image cũ cần cho rollback nhanh!', en: 'It deletes detached persistent volumes (e.g. stopped DBs) and wipes cached rollback images simultaneously.' },
        },
        {
          question: { vi: 'Container báo `exit 137` nhưng `OOMKilled` lại là `false` — nguyên nhân gì?', en: 'What causes `exit 137` when `OOMKilled` reports `false`?' },
          answer: { vi: 'Tiến trình bị gửi `SIGKILL` từ bên ngoài: hết timeout `docker stop` (10s) do app lờ `SIGTERM`, hoặc bị K8s/admin `kill -9`.', en: 'An external `SIGKILL`: usually `docker stop` timing out after 10 seconds on an app that ignored `SIGTERM`.' },
        },
      ],
      tools: ['do-tool-docker', 'do-tool-linux-cli'],
      hint: {
        vi: 'Kiểm tra thêm cột `{{.Size}}` trong `docker ps -as` để bắt quả tang app ghi file rác trực tiếp vào writable layer thay vì volume.',
        en: 'Use `docker ps -as` to catch containers bloating their writable overlay layer instead of using volumes.',
      },
      edgeCases: [
        { vi: 'Chỉnh `/etc/docker/daemon.json` chỉ áp dụng cho container TẠO MỚI — container cũ vẫn giữ log driver cũ đến khi recreate.', en: 'Changing `daemon.json` log defaults only affects newly created containers, not existing ones.' },
        { vi: 'Cấp `--memory 32m` mà quên `--memory-swap 32m` khiến container âm thầm swap làm chậm cả host.', en: 'Without matching `--memory-swap`, Docker allows containers to consume host swap silently.' },
        { vi: 'Ghi `docker logs` vô hạn khi điều tra làm nghẽn I/O — luôn gắn `--tail 100 --since 15m`.', en: 'Always scope `docker logs` with `--tail` and `--since` on busy containers.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w5-production-compose-stack',
      day: 6,
      title: 'Sunday Lab: Production-Hardened API + Worker Compose Stack',
      difficulty: 'Hard',
      pattern: 'Least-Privilege Runtime',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://docs.docker.com/compose/',
      referenceSource: 'Docker Docs',
      objective: {
        vi: 'Xây dựng trọn gói stack sản phẩm 3 service (`edge` Nginx, `api` Python non-root, `worker` nền + `redis` nội bộ): multi-stage Dockerfile, `.dockerignore`, read-only/cap_drop, healthcheck, log rotation, graceful `SIGTERM` và pass quét Trivy.',
        en: 'Deliver a hardened multi-tier Compose stack (`edge` proxy, custom multi-stage non-root `api`, background `worker`, internal `redis`) passing healthchecks, read-only audits, and Trivy scans.',
      },
      environment: 'Ubuntu 24.04 · Docker 27+ · Compose v2 · trivy',
      prerequisites: [
        { vi: 'Hoàn thành bài D0–D5 (multi-stage, `.dockerignore`, hardening, Trivy, Compose).', en: 'Completed Days 0–5 covering builds, hardening, scanning, and Compose.' },
        { vi: 'Đọc kỹ Postmortem log container đầy root disk tuần 5.', en: 'Reviewed the Week 5 unbounded-logs postmortem.' },
      ],
      steps: [
        { vi: 'Tạo `.dockerignore` và multi-stage `Dockerfile` cho `api` (non-root UID `10001`, exec-form `ENTRYPOINT`, bắt `SIGTERM`).', en: 'Write `.dockerignore` and a multi-stage `Dockerfile` running `api` as UID `10001` with exec-form `ENTRYPOINT` and `SIGTERM` handling.' },
        { vi: 'Cấu hình `compose.yaml` kết nối `edge` (`127.0.0.1:8088`), `api`, `worker` và `redis` trên mạng tách `frontend`/`backend` (`internal: true`).', en: 'Wire `edge`, `api`, `worker`, and `redis` across separate `frontend` and `internal: true` `backend` networks.' },
        { vi: 'Áp toàn bộ tiêu chuẩn bảo mật (`read_only`, `tmpfs`, `cap_drop: [ALL]`, `no-new-privileges`, `mem_limit`, `pids_limit`, `x-logging`).', en: 'Apply `read_only`, `tmpfs`, `cap_drop: [ALL]`, `no-new-privileges`, `mem_limit`, `pids_limit`, and log rotation to every service.' },
        { vi: 'Chạy `docker compose up -d --build --wait`, quét `trivy image` (0 fixable Critical), và đo thời gian `docker compose stop` (< 3 giây nhờ bắt `SIGTERM`).', en: 'Launch with `--build --wait`, confirm zero fixable Critical CVEs with Trivy, and verify graceful shutdown under 3 seconds.' },
      ],
      configSkeleton: {
        filename: 'compose.prod.yaml',
        language: 'yaml',
        code: `x-hardened: &hardened
  read_only: true
  cap_drop: ["ALL"]
  security_opt: ["no-new-privileges:true"]
  pids_limit: 64
  restart: unless-stopped
  logging:
    driver: json-file
    options:
      max-size: "10m"
      max-file: "3"

services:
  redis:
    <<: *hardened
    image: redis:7.4-alpine
    command: ["redis-server", "--save", "", "--appendonly", "no"]
    tmpfs: ["/tmp:rw,noexec,nosuid,size=16m"]
    mem_limit: 128m
    networks: [backend]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 2s
      retries: 5

  api:
    <<: *hardened
    build:
      context: .
      dockerfile: Dockerfile
    user: "10001:10001"
    tmpfs: ["/tmp:rw,noexec,nosuid,size=16m"]
    mem_limit: 192m
    environment:
      REDIS_HOST: redis
    depends_on:
      redis: { condition: service_healthy }
    networks: [frontend, backend]

  worker:
    <<: *hardened
    build:
      context: .
      dockerfile: Dockerfile
    user: "10001:10001"
    command: ["--mode", "worker"]
    tmpfs: ["/tmp:rw,noexec,nosuid,size=16m"]
    mem_limit: 128m
    depends_on:
      redis: { condition: service_healthy }
    networks: [backend]

networks:
  frontend: {}
  backend:
    internal: true`,
      },
      verificationChecks: [
        {
          command: 'docker compose -f compose.prod.yaml config --quiet && docker compose -f compose.prod.yaml up -d --build --wait',
          expected: { vi: 'Toàn bộ service khởi động sạch, không lỗi cấu hình và healthy.', en: 'Validates cleanly and brings all services to healthy/running state.' },
        },
        {
          command: 'time docker compose -f compose.prod.yaml stop -t 10',
          expected: { vi: 'Dừng mượt trong `< 3s` (không chạm timeout 10s `SIGKILL`).', en: 'Stops gracefully in `< 3 s` without hitting the 10-second `SIGKILL` timeout.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao dùng YAML anchor `<<: *hardened` lại không tự gộp mảng `tmpfs` khi ghi đè ở service con?', en: 'Why does YAML merge key `<<: *hardened` replace lists like `tmpfs` instead of appending?' },
          answer: { vi: 'YAML merge chỉ gộp key-value ở map cấp 1 (shallow merge). Khi service con khai báo lại mảng `tmpfs:`, nó ghi đè toàn bộ — hãy đặt `tmpfs` riêng từng service hoặc dùng Compose `extends`.', en: 'YAML anchors perform shallow map merges; redeclaring a list overrides it completely. Declare per-service `tmpfs` lists explicitly.' },
        },
        {
          question: { vi: 'Tái sử dụng cùng 1 image cho `api` và `worker` có lợi gì?', en: 'Why reuse one hardened image across both `api` and `worker` with different `command:` flags?' },
          answer: { vi: 'Chỉ build/scan/ký 1 artifact duy nhất, chia sẻ layer cache trên mọi node và loại bỏ lệch phiên bản thư viện giữa API và worker.', en: 'One build, one Trivy scan, shared node layer cache, and zero dependency drift between API and worker.' },
        },
      ],
      tools: ['do-tool-docker', 'do-tool-devsecops', 'do-tool-linux-cli'],
      hint: {
        vi: 'Dùng `docker inspect` xác nhận cả `api`, `worker`, `redis` đều có `User != ""`, `ReadonlyRootfs == true`, và `CapDrop == [ALL]`.',
        en: 'Audit every running container via `docker inspect` to verify non-root UID, `ReadonlyRootfs: true`, and `CapDrop: [ALL]`.',
      },
      edgeCases: [
        { vi: 'Ghi `redis-server` với password hardcode trong `compose.prod.yaml` — dùng Docker `secrets:` hoặc biến môi trường từ secret manager.', en: 'Never hardcode Redis passwords in committed YAML; inject secrets at runtime.' },
        { vi: 'Dùng `worker` thiếu heartbeat khiến tiến trình chết treo âm thầm không tự restart.', en: 'Background workers lack HTTP ports; expose a lightweight liveness file/process check.' },
        { vi: 'Chạy `docker compose build` không tách `cache-from`/`cache-to` làm CI rebuild chậm mỗi ngày.', en: 'Configure BuildKit registry caching in CI once images exceed simple single-host builds.' },
      ],
    },
  ],
});
