import type { FoundationTopic } from '@/content/schema';

export const containersOciRuntime: FoundationTopic = {
  id: 'devops-f-containers-oci',
  order: 4,
  readMinutes: 23,
  shortTitle: {
    vi: 'Container & Chuẩn OCI',
    en: 'Containers & OCI Runtime',
  },
  badge: {
    vi: 'Nền tảng 04 · Containers',
    en: 'Foundation 04 · Containers',
  },
  title: {
    vi: 'Container Internals: Chuẩn OCI, OverlayFS Layers, Multi-Stage & Hardening',
    en: 'Container Internals: OCI Standards, OverlayFS Layers, Multi-Stage & Hardening',
  },
  summary: {
    vi: 'Hiểu luồng thực thi `Docker / kubectl → containerd → runc`, cơ chế copy-on-write của OverlayFS giải thích layer cache và image bloat, xây dựng multi-stage Distroless/Alpine tái lập, và siết quyền non-root, read-only rootfs, drop capabilities.',
    en: 'Trace `Docker/kubelet → containerd → runc`, learn how OverlayFS layers drive caching and image bloat, craft reproducible multi-stage Distroless/Alpine builds, and harden runtimes with non-root UIDs, read-only rootfs, and dropped capabilities.',
  },
  whyItMatters: {
    vi: 'Image nặng 1.2 GB kéo chậm autoscaling K8s, chứa hàng trăm CVE không cần thiết trong trình biên dịch và shell, đồng thời chạy mặc định dưới UID `0` (root). Làm chủ chuẩn OCI và hardening giúp bản build nhanh hơn 5×, nhẹ hơn 10× và an toàn ngay từ container đầu tiên.',
    en: 'Bloated 1.2 GB images stall Kubernetes autoscaling, pack hundreds of needless CVEs from compilers and shells, and default to UID `0` (root). Mastering OCI layers and hardening makes images dramatically faster to pull, smaller to scan, and far harder to exploit.',
  },
  concepts: [
    {
      heading: {
        vi: 'Kiến trúc Chuẩn OCI: Docker, `containerd` & `runc`',
        en: 'OCI Architecture: Docker, `containerd` & `runc`',
      },
      explanation: {
        vi: 'Chuẩn mở **OCI** tách biệt 3 lớp: **image-spec** (manifest + layer tarballs), **distribution-spec** (API registry như Docker Hub/ECR/GHCR), và **runtime-spec** (`runc` tạo namespaces/cgroups rồi `exec` tiến trình). Vì vậy image build bằng Docker chạy y hệt trên `containerd` của Kubernetes.',
        en: '**OCI** separates three open standards: **image-spec** (manifests & tar layers), **distribution-spec** (registry APIs like ECR/GHCR), and **runtime-spec** (`runc` wires namespaces/cgroups and execs the app). That is why Docker-built images run identically under Kubernetes `containerd`.',
      },
      bullets: [
        {
          vi: 'Phân biệt Tag và Digest: Tag (`node:22-slim`) là con trỏ **có thể thay đổi** bất cứ lúc nào; digest (`@sha256:9f...`) khóa cứng chính xác từng byte của image manifest.',
          en: 'Tags are mutable; digests are immutable: `app:1.2` can be overwritten tomorrow, whereas `@sha256:...` cryptographically pins the exact artifact bytes.',
        },
        {
          vi: 'BuildKit & multi-arch: BuildKit xây layer song song, hỗ trợ mount cache (`--mount=type=cache`) và `--mount=type=secret` để bí mật build không bao giờ dính lại trong layer history!',
          en: 'Use BuildKit features: `--mount=type=cache` speeds package installs and `--mount=type=secret` injects private registry tokens without baking them into image layers.',
        },
        {
          vi: 'Docker daemon không bắt buộc trên K8s: Kubelet nói chuyện trực tiếp với `containerd` qua CRI — bạn vẫn debug được container bằng `crictl` ngay cả khi host không cài `docker`.',
          en: 'Kubernetes dropped `dockershim`: kubelet talks straight to `containerd` over CRI, making `crictl` the node-level inspection tool when Docker isn’t installed.',
        },
      ],
    },
    {
      heading: {
        vi: 'OverlayFS, Layer Caching & Bẫy Xóa File Trong Layer Sau',
        en: 'OverlayFS, Layer Caching & the Multi-Layer Bloat Trap',
      },
      explanation: {
        vi: 'Mỗi chỉ thị `RUN`/`COPY`/`ADD` sinh ra một layer **chỉ đọc (immutable)** xếp chồng bởi OverlayFS (`lowerdir`). Khi container chạy, filesystem ghi đè vào một lớp tạm phía trên (`upperdir`) dùng cơ chế copy-on-write — mất sạch khi container bị xóa.',
        en: 'Each `RUN`/`COPY`/`ADD` creates an immutable read-only tarball stacked in OverlayFS (`lowerdir`). Running containers write deltas to a thin ephemeral `upperdir` using copy-on-write, wiped the moment the container is replaced.',
      },
      bullets: [
        {
          vi: 'Sắp xếp layer từ ít đổi → hay đổi: Copy `package.json`/`requirements.txt` và cài thư viện **trước** `COPY . .` để 1 dòng sửa code không phá cache `npm ci` tốn 2 phút.',
          en: 'Order layers cold-to-hot: copy lockfiles and install dependencies **before** `COPY . .` so a 1-line app edit never invalidates heavy dependency caches.',
        },
        {
          vi: 'Xóa file ở `RUN` sau không giảm kích thước image: Nếu layer 1 tải archive 500 MB và layer 2 chạy `rm archive`, layer 1 vẫn bị ship qua mạng! Phải gộp tải + giải nén + xóa vào **cùng 1 lệnh `RUN`** (hoặc dùng multi-stage).',
          en: 'Deleting in a later `RUN` saves zero bytes: removing a 500 MB tarball in layer N+1 only adds a whiteout marker — combine download, extract, and `rm` inside **one `RUN`**.',
        },
        {
          vi: 'Luôn có `.dockerignore`: Bỏ `.git/`, `node_modules/`, `.env`, `*.pem` để build context nhẹ và không vô tình copy file bí mật vào image!',
          en: 'Always ship a `.dockerignore`: exclude `.git/`, `node_modules/`, `.env`, and key files so builds stay fast and secrets never leak into layers.',
        },
      ],
    },
    {
      heading: {
        vi: 'Multi-Stage Builds & Lựa chọn Base Image (Full vs Slim vs Alpine vs Distroless)',
        en: 'Multi-Stage Builds & Base Image Selection',
      },
      explanation: {
        vi: 'Multi-stage tách giai đoạn build (SDK, compiler, devDeps) khỏi giai đoạn runtime sạch sẽ chỉ nhận binary hoặc artifact đã biên dịch. Kết hợp **Distroless** hoặc **Slim** cắt mạnh số lượng gói hệ điều hành và CVE.',
        en: 'Multi-stage Dockerfiles separate heavy build toolchains from a lean runtime stage carrying only compiled artifacts. Choosing **Distroless** or **Slim** base images cuts OS packages, pull times, and CVEs.',
      },
      bullets: [
        {
          vi: 'Distroless (`gcr.io/distroless/*`): Không shell (`/bin/sh`), không `apt`/`curl` — kẻ tấn công sau khi chiếm process khó tải malware; debug bằng `kubectl debug` ephemeral container.',
          en: 'Distroless eliminates shells and package managers, denying attackers living-off-the-land tools; troubleshoot via `kubectl debug` ephemeral containers.',
        },
        {
          vi: 'Cảnh báo Alpine (`musl libc`): Siêu nhỏ (~5–15 MB) nhưng thư viện Python/Node có C-extension biên dịch cho `glibc` đôi khi lỗi hoặc chạy chậm hơn khi build trên Alpine.',
          en: 'Mind Alpine’s `musl libc`: tiny (~5–15 MB), yet Python wheels and native C-extensions compiled for `glibc` can fail or compile slowly from source.',
        },
        {
          vi: 'Pin base image theo phiên bản cụ thể + digest: Ví dụ `python:3.12-slim@sha256:...` giúp hai lần build cách nhau 3 tháng ra đúng cùng bộ thư viện hệ thống.',
          en: 'Pin both minor tag and digest (e.g., `python:3.12-slim@sha256:...`) so builds stay reproducible across weeks and avoid surprise base regressions.',
        },
      ],
    },
    {
      heading: {
        vi: 'Hardening Runtime: Non-Root, Read-Only FS, Capabilities & Log Rotation',
        en: 'Runtime Hardening: Non-Root, Read-Only FS, Capabilities & Bounded Logs',
      },
      explanation: {
        vi: 'Nguyên tắc quyền tối thiểu không dừng lại ở Dockerfile. Khi chạy container trên VM hoặc Kubernetes, bạn phải chặn leo thang đặc quyền, bỏ các Linux capabilities không dùng và giới hạn kích thước log JSON tránh đầy ổ node.',
        en: 'Least privilege spans build time and runtime. Enforce non-root execution, drop unused Linux capabilities, mount the root filesystem read-only, and rotate container logs so hosts never run out of disk.',
      },
      bullets: [
        {
          vi: '`USER 65532:65532` (non-root) + `allowPrivilegeEscalation: false`: Ngay cả khi thoát container hoặc lỗi kernel, UID thường làm khó việc ghi đè tài nguyên host.',
          en: 'Run as an explicit numeric non-root UID (e.g., `65532`) with `allowPrivilegeEscalation: false` — numeric IDs also let Kubernetes verify non-root statically.',
        },
        {
          vi: '`--read-only` + `tmpfs /tmp` + `--cap-drop=ALL`: Chặn malware ghi file thực thi vào `/usr` hoặc lạm dụng raw socket (`NET_RAW`), `CHOWN`, `DAC_OVERRIDE`.',
          en: 'Pair `readOnlyRootFilesystem` with a writable `tmpfs` `/tmp` and `cap-drop=ALL` (adding back only explicitly required caps) to kill persistent tampering.',
        },
        {
          vi: 'Log rotation mặc định trên Docker Engine: Container in `stdout`/`stderr` không giới hạn sẽ làm file `*-json.log` ăn sạch `/var/lib/docker` — luôn cấu hình `max-size: "10m"`, `max-file: "3"`.',
          en: 'Cap Docker JSON logs globally (`max-size: "10m"`, `max-file: "3"`) — unbounded `stdout` logging is one of the fastest ways to crash a production VM disk.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tất cả service production nên dùng **multi-stage build**, chạy **non-root UID số**, bật **read-only rootfs** và cấm truyền secret qua `ENV`/`ARG`.',
      en: 'Ship production services using **multi-stage builds**, a **numeric non-root UID**, **read-only rootfs**, and zero secrets in `ENV` or `ARG`.',
    },
    {
      vi: 'Đưa cấu hình **Docker log rotation (`max-size` / `max-file`)** vào Ansible/Packer baseline trên mọi máy chủ Docker Compose.',
      en: 'Bake Docker daemon **log rotation (`max-size` / `max-file`)** into every VM baseline running Compose stacks.',
    },
    {
      vi: 'Chọn **`distroless` cho Go/Rust/Java/Node**, và **`debian-slim` cho Python có C-extensions** để tránh bẫy `musl` của Alpine.',
      en: 'Prefer **`distroless` for Go/Rust/Java/Node** and **`debian-slim` for Python workloads with native extensions** to dodge `musl` wheel headaches.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Base Image', en: 'Base Image Tier' },
      { vi: 'Kích thước Điển hình', en: 'Typical Runtime Size' },
      { vi: 'Đặc điểm & Bề mặt Tấn công', en: 'Trade-off & Attack Surface' },
    ],
    rows: [
      {
        label: 'Full (`ubuntu` / `python:3.12`)',
        metric: '500 MB – 1.2 GB',
        note: {
          vi: 'Chứa compiler, curl, shell — pull chậm và nhiều CVE; chỉ hợp stage builder.',
          en: 'Packs compilers, curl, and shells — slow pulls, high CVE count; builder only.',
        },
      },
      {
        label: 'Slim (`python:3.12-slim`)',
        metric: '80 – 180 MB',
        note: {
          vi: 'Dùng `glibc` chuẩn, dễ tương thích thư viện native và ít gói thừa hơn nhiều.',
          en: 'Standard `glibc` compatibility with drastically fewer packages and CVEs.',
        },
      },
      {
        label: 'Alpine (`alpine:3.20`)',
        metric: '5 – 15 MB (base)',
        note: {
          vi: 'Rất nhẹ nhưng dùng `musl libc` và có sẵn `sh`/`apk` trong runtime.',
          en: 'Ultra-small footprint, yet uses `musl libc` and retains a shell/`apk`.',
        },
      },
      {
        label: 'Distroless / `scratch`',
        metric: '2 – 50 MB',
        note: {
          vi: 'Không shell, không package manager — bề mặt tấn công nhỏ nhất cho production.',
          en: 'No shell or package manager — minimal attack surface for production.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Multi-stage Dockerfile hardened (BuildKit + cache mount + non-root)',
        en: 'Hardened multi-stage Dockerfile (BuildKit cache + non-root runtime)',
      },
      complexity: 'Slim & reproducible',
      code: `# syntax=docker/dockerfile:1
FROM python:3.12-slim AS builder
WORKDIR /build
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip \\
    pip install --no-compile -r requirements.txt

FROM python:3.12-slim AS runtime
RUN groupadd -g 65532 app && useradd -u 65532 -g app -s /usr/sbin/nologin app
WORKDIR /app
COPY --from=builder /opt/venv /opt/venv
COPY --chown=65532:65532 app/ ./app/
ENV PATH="/opt/venv/bin:$PATH" PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
USER 65532:65532
EXPOSE 8080
CMD ["python", "-m", "app.server"]`,
      explanation: {
        vi: '`PYTHONUNBUFFERED=1` đẩy log ngay ra `stdout` không bị kẹt trong buffer; `USER 65532:65532` dùng UID số giúp Kubernetes `runAsNonRoot: true` xác thực ngay không lỗi.',
        en: '`PYTHONUNBUFFERED=1` flushes logs straight to `stdout` for collectors; numeric `USER 65532:65532` satisfies Kubernetes `runAsNonRoot: true` checks statically.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Truyền token hoặc private key qua `ARG`/`ENV` khi build — dù có `unset` ở layer sau, ai chạy `docker history` hay đọc JSON manifest vẫn lấy được nguyên văn!',
      en: 'Passing secrets via `ARG` or `ENV` bakes them permanently into image metadata visible to `docker history` — use BuildKit `--mount=type=secret` instead.',
    },
    {
      vi: 'Quên `COPY --chown=...` hoặc tạo thư mục cache ghi được khiến container bị crash quyền truy cập ngay khi bật `USER 65532`.',
      en: 'Forgetting `COPY --chown` or failing to mount `/tmp` writable causes permission-denied crashes the moment you drop root privileges.',
    },
    {
      vi: 'Dùng `latest` hoặc tag major nổi (`node:22`) khiến lần build sửa lỗi khẩn cấp vô tình kéo về phiên bản runtime mới bị break.',
      en: 'Floating tags like `:latest` mean an emergency hotfix build silently pulls a breaking upstream base update.',
    },
    {
      vi: 'Lưu file upload người dùng hoặc database SQLite bên trong filesystem container không gắn volume → mất trắng dữ liệu ngay khi container thay thế.',
      en: 'Writing persistent user uploads or local DB files to the ephemeral OverlayFS upperdir destroys all state on the next redeploy.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f4-q1',
      question: {
        vi: 'Vì sao chạy `RUN apt-get update && apt-get install -y curl` ở layer 1 rồi `RUN rm -rf /var/lib/apt/lists/*` ở layer 2 lại KHÔNG giảm kích thước image?',
        en: 'Why does running `rm -rf /var/lib/apt/lists/*` in a separate `RUN` instruction fail to shrink the final image?',
      },
      answer: {
        vi: 'Mỗi `RUN` tạo một layer OverlayFS **bất biến**. Layer sau chỉ ghi thêm dấu whiteout che file đi chứ file gốc vẫn nằm nguyên trong layer trước và vẫn phải push/pull qua registry.',
        en: 'Each `RUN` commits an **immutable** OverlayFS layer. A later `rm` only records a whiteout mask while the original bytes stay stored and transferred inside the earlier layer.',
      },
    },
    {
      id: 'do-f4-q2',
      question: {
        vi: 'Nếu image `distroless` không có `/bin/sh` hay `curl`, bạn debug lỗi ứng dụng đang chạy trong pod Kubernetes bằng cách nào?',
        en: 'How do you interactively inspect a running `distroless` pod on Kubernetes if it ships neither `/bin/sh` nor `curl`?',
      },
      answer: {
        vi: 'Dùng **ephemeral debug container**: `kubectl debug -it <pod> --image=nicolaka/netshoot --target=<app-container>` để chia sẻ process/network namespace mà không sửa image production.',
        en: 'Attach an **ephemeral debug container** with `kubectl debug -it <pod> --image=busybox --target=<ctr>` to share namespaces cleanly without bloating production images.',
      },
    },
    {
      id: 'do-f4-q3',
      question: {
        vi: 'Cách an toàn nhất để cung cấp token npm private khi `docker build` mà token không bị lộ trong layer hay `docker history`?',
        en: 'What is the safest way to pass a private npm registry token during `docker build` without leaking it in layers or `docker history`?',
      },
      answer: {
        vi: 'Dùng **BuildKit secret mount**: `docker build --secret id=npmrc,src=$HOME/.npmrc .` kết hợp `RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci`. Secret chỉ tồn tại tạm trong quá trình chạy lệnh đó.',
        en: 'Use **BuildKit secret mounts** (`--secret id=npmrc` + `RUN --mount=type=secret,...`). The token is exposed only during that single build step and never committed to any layer or metadata.',
      },
    },
    {
      id: 'do-f4-q4',
      question: {
        vi: 'Vì sao đặt `USER 65532` (dạng số) tốt hơn `USER app` (dạng tên) khi deploy lên Kubernetes với `runAsNonRoot: true`?',
        en: 'Why is a numeric `USER 65532` better than a named `USER app` when deploying under Kubernetes `runAsNonRoot: true`?',
      },
      answer: {
        vi: 'Kubelet kiểm tra trước image metadata mà **không phân giải `/etc/passwd`**. Nếu chỉ ghi tên `USER app`, kubelet có thể từ chối chạy pod với lỗi `CreateContainerConfigError: image will run as root`.',
        en: 'Kubelet evaluates `runAsNonRoot` against image metadata **without parsing `/etc/passwd`**. A named user fails validation with `CreateContainerConfigError`, whereas numeric UID `65532` passes immediately.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Docker Docs — Best Practices for Writing Dockerfiles',
      authorOrSource: 'Docker',
      kind: 'docs',
      url: 'https://docs.docker.com/build/building/best-practices/',
      sectionHint: {
        vi: 'Tập trung mục Multi-stage builds, Leverage build cache và Exclude with `.dockerignore`',
        en: 'Focus on Multi-stage builds, build-cache ordering, and `.dockerignore`',
      },
      whyRead: {
        vi: 'Danh mục kiểm tra chính thức giúp tránh 90% lỗi phổ biến khi đóng gói ứng dụng production.',
        en: 'Official checklist eliminating the vast majority of build-time caching and security mistakes.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Docker Docs — Multi-Stage Builds',
      authorOrSource: 'Docker',
      kind: 'docs',
      url: 'https://docs.docker.com/build/building/multi-stage/',
      sectionHint: {
        vi: 'Xem cách đặt tên stage (`AS builder`) và build riêng một stage bằng `--target`',
        en: 'Learn named stages (`AS builder`), `--target` testing stages, and BuildKit copy flags',
      },
      whyRead: {
        vi: 'Kỹ thuật cốt lõi để xuất ra image sạch không dính compiler, test framework hay credential.',
        en: 'Core pattern for separating rich build/test environments from minimal runtime images.',
      },
      estimatedTime: '10 min',
      level: 'core',
    },
    {
      title: 'GoogleContainerTools / distroless',
      authorOrSource: 'Google Container Tools',
      kind: 'docs',
      url: 'https://github.com/GoogleContainerTools/distroless',
      sectionHint: {
        vi: 'Đọc bảng tag `:nonroot` và `:debug` cho từng ngôn ngữ',
        en: 'Compare `:nonroot` vs `:debug` tags across Node, Python, Java, and static binaries',
      },
      whyRead: {
        vi: 'Tham chiếu trực tiếp để chuyển dịch dịch vụ thật từ image 800 MB xuống distroless an toàn.',
        en: 'Direct reference for migrating production workloads onto minimal non-root runtime images.',
      },
      estimatedTime: '10 min',
      level: 'reference',
    },
  ],
  resourceIds: ['do-docker-docs', 'do-dockerfile-bp', 'do-docker-multistage', 'do-oci-spec', 'do-distroless'],
};
