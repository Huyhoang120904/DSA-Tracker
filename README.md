# Cadence — Lộ trình 15 Tuần DSA (Python), System Design & DevOps / SRE (9–6 Friendly)

Ứng dụng web cá nhân giúp lập trình viên đi làm giờ hành chính (9–6) ôn luyện **3 track dùng chung một engine Unified Content Schema v2** — mỗi track gồm **15 tuần / 105 ngày / 5 giai đoạn + 10 bài Foundations chuyên sâu**:

- **DSA bằng Python (`dsa`):** 120 bài LeetCode (Blind 75 + NeetCode 150 + mock tuần 15), mặc định `2026-12-21 → 2027-04-04`
- **System Design (`sysdesign`):** 105 bài drill, thiết kế & mock 45 phút, mặc định `2027-03-15 → 2027-06-27`
- **DevOps & SRE (`devops`):** 105 bài drill, lab thực hành, điều tra sự cố & mock 45 phút, mặc định `2027-06-28 → 2027-10-10`

## Tính năng chính

- **Lộ trình 15 tuần thiết kế riêng cho lịch 9–6:**
  - Thứ 2–Thứ 6: 45–60 phút buổi tối (1 bài/lab/thiết kế mỗi ngày)
  - Thứ 7: Dọn hàng đợi ôn tập + bài luyện / xử lý sự cố nhẹ
  - Chủ nhật: Bài đầy đủ + chuyên đề cuối tuần (**Core CS** cho DSA, **Case Study / Behavioral** cho SD, **Postmortem / Runbook / Behavioral** cho DevOps)
- **Tự chọn ngày bắt đầu & dời lịch không áp lực:** Đổi ngày bắt đầu bất kỳ lúc nào, bật sẵn ngày nghỉ (**Tết Dương Lịch 2027**, **Tết Nguyên Đán 2027**, **Nghỉ 30/4 – 1/5/2027**), hoặc bấm **Nghỉ hôm nay (+1d)** để dời toàn bộ các buổi sau.
- **Ôn tập lặp lại ngắt quãng (Spaced Repetition):**
  - **Xanh:** Thành thạo (xóa khỏi hàng đợi)
  - **Vàng:** Ôn lại sau `+3 ngày`
  - **Đỏ:** Làm lại sau `+3 ngày` và `+7 ngày`
  - Lưu **1 dòng dấu hiệu Pattern** để tự kiểm tra trí nhớ.
- **Không gian luyện tập theo track:** Đồng hồ **20 / 35 phút (DSA)** và **30 / 45 phút (SD kèm checkpoint Hello Interview; DevOps kèm checkpoint Triage 5 · Inspect 10 · Fix 15 · Verify 8 · Postmortem 7)**, gợi ý ẩn, checklist edge cases / hardening, mẫu code/kiến trúc/config sao chép nhanh và tài liệu liên quan theo chủ đề.
- **Thư viện kiến thức & 10 Foundations mỗi track:**
  - **DSA:** **10 thẻ công cụ Python Ngày 0** + bảng **7 mốc `n → Big-O`** + **45 tài nguyên chọn lọc**.
  - **System Design:** **15 thẻ Building Blocks** (`bb-*`) + bảng **14 mốc Latency, Capacity & Availability** + **56 tài nguyên chọn lọc**.
  - **DevOps & SRE:** **15 thẻ Toolkit (`do-tool-*`)** + bảng **15 mốc chuẩn DORA / SLO / Burn Rate / K8s exit codes / Container / Terraform / TLS / Linux / DR / Cardinality** + **56 tài nguyên `do-*` chọn lọc**.
- **Đa ngôn ngữ (`VI / EN`) & Giao diện Tối/Sáng:** Mặc định tiếng Việt (font `Be Vietnam Pro` + `JetBrains Mono`), chuyển nhanh `VI / EN` và Dark/Light mode dùng chung giữa ba track.
- **Xuất lịch theo từng track & Sao lưu:** Tải trực tiếp **Markdown (`.md`)**, **Google/Apple Calendar (`.ics`)**, **CSV (`.csv`)** và sao lưu/khôi phục **JSON (`.json`)** (tự động từ chối import nhầm track). Xem ngay bản lịch tĩnh tại [`SCHEDULE.md`](./SCHEDULE.md), [`SCHEDULE_SYSTEM_DESIGN.md`](./SCHEDULE_SYSTEM_DESIGN.md) và [`SCHEDULE_DEVOPS.md`](./SCHEDULE_DEVOPS.md).

## Track System Design (15 tuần · 105 ngày · 105 bài)

- **Chuyển track nhanh (Track Switcher):** Bộ điều khiển phân đoạn 3 cột đều (`DSA` · `SD` · `DevOps`) truy cập bằng bàn phím ở đầu thanh điều hướng desktop và drawer mobile. System Design và DevOps được **lazy-load thành chunk riêng**, giữ nhẹ bundle khởi động.
- **Cấu trúc 5 giai đoạn:** Nền tảng & Giao thức (T1–T5) · Mở rộng Đọc & Ghi (T6–T8) · Đúng đắn & Độ tin cậy (T9–T11) · Sản phẩm, Search & Hệ thống Hiện đại (T12–T14) · **7 buổi mock mù 45 phút** (T15).
- **Luyện tập có dẫn dắt (`DesignWorkbench`):** 4 tab (*Đề bài & Yêu cầu*, *Design Walkthrough*, *Deep Dives*, *Checklist & Ghi chú*) kèm **15 sơ đồ kiến trúc SVG song ngữ** (`SystemDesignDiagram.tsx`).
- **Tham khảo cộng đồng:** Hello Interview Delivery Framework; Alex Xu (*System Design Interview* Vol 1–2); [`donnemartin/system-design-primer`](https://github.com/donnemartin/system-design-primer); [`ByteByteGoHq/system-design-101`](https://github.com/ByteByteGoHq/system-design-101); Martin Kleppmann (*Designing Data-Intensive Applications*).

## Track DevOps & SRE (15 tuần · 105 ngày · 105 bài)

- **Định hướng kỹ thuật:** Cốt lõi cloud-agnostic kết hợp AWS cho IaC/Cloud (Linux/`systemd`, Bash/Python, Nginx/TLS, Git, Docker, `kind`/Kubernetes, Helm/Argo CD, GitHub Actions OIDC, Terraform trên AWS, Ansible/Packer, Prometheus/Grafana/OpenTelemetry, Vault/Trivy/Cosign/OPA).
- **Cấu trúc 5 giai đoạn:**
  - *Giai đoạn 1 · Nền tảng & Tự động hóa (T1–T4):* Linux internals & `systemd`, Networking/DNS/TLS/Nginx, Git & release engineering, scripting Bash/Python idempotent.
  - *Giai đoạn 2 · Container & Triển khai (T5–T8):* Docker multi-stage & hardening, Kubernetes core workloads, Helm & Argo CD GitOps, CI/CD GitHub Actions & DORA.
  - *Giai đoạn 3 · Hạ tầng dạng Code & Cloud (T9–T11):* Terraform remote state & locking, Ansible & Packer golden AMI, AWS Multi-AZ VPC, IAM & FinOps.
  - *Giai đoạn 4 · Observability, SRE & DevSecOps (T12–T14):* Prometheus/PromQL/Grafana/OTel, SLI/SLO/burn-rate alerts & DR, secret rotation, SBOM/Cosign/OPA.
  - *Giai đoạn 5 · Capstone & Mock 45 phút (T15):* **7 buổi tổng duyệt bấm giờ 45 phút** (multi-tier platform, 502/504 outage, zero-downtime CI/CD, multi-account AWS, pod eviction/OOM storm, SLO burn-rate design, leaked secret response).
- **Luyện tập có dẫn dắt (`LabWorkbench`):** 4 tab (*Lab Brief*, *Steps & Config* — hiển thị ngay các bước đánh số, còn `Config Skeleton` và `Verification Checks` thu gọn mặc định kèm nút sao chép & `Reveal all / Hide all` — *Troubleshooting* Q&A ẩn/hiện, *Hardening & Notes* gắn thẳng ôn tập Xanh/Vàng/Đỏ), giao thức vận hành 5 bước thu gọn trong `TodayView` và **15 sơ đồ SVG song ngữ** (`DevOpsDiagram.tsx`, lazy-load).
- **Tham khảo cộng đồng:** [`roadmap.sh/devops`](https://roadmap.sh/devops), [`MichaelCade/90DaysOfDevOps`](https://github.com/MichaelCade/90DaysOfDevOps), [`bregman-arie/devops-exercises`](https://github.com/bregman-arie/devops-exercises), [Google SRE Book](https://sre.google/sre-book/table-of-contents/) & [Workbook](https://sre.google/workbook/table-of-contents/), [DORA Research](https://dora.dev/).

## Cài đặt & Chạy local

```bash
bun install
bun run dev
```

Mở trình duyệt tại `http://localhost:5173`.

## Các lệnh hữu ích

| Lệnh | Mô tả |
| :--- | :--- |
| `bun run dev` | Chạy dev server (Vite trên Bun) |
| `bun run test` | Chạy bộ unit test (Vitest trên Bun — curriculum, scheduler, spaced repetition, exporters, 3 tracks, `devops`, 100% VI coverage) |
| `bun run typecheck` | Kiểm tra TypeScript (`tsc --noEmit` qua Bun) |
| `bun run content:validate` | Kiểm tra Unified Content Schema v2 cho cả 3 track (`dsa`, `sysdesign`, `devops`) |
| `bun run build` | Build production vào `dist/` (typecheck + Vite trên Bun) |
| `bun run check:hygiene --check-dist` | Cổng kiểm tra token màu (0 raw hex/rgb/hsl), không import tĩnh track data, tách lazy chunk (`devops-*.js`, `DevOpsDiagram-*.js`, `index-*.js < 500 KB`) và tương phản WCAG AA |
| `bun run generate:schedule` | Tạo lại [`SCHEDULE.md`](./SCHEDULE.md), [`SCHEDULE_SYSTEM_DESIGN.md`](./SCHEDULE_SYSTEM_DESIGN.md) và [`SCHEDULE_DEVOPS.md`](./SCHEDULE_DEVOPS.md) từ lịch mặc định |

## Bảo mật bằng Access Key (Vercel Functions + HttpOnly Cookie)

Ứng dụng được bảo vệ bằng màn hình khóa **Access Key**, xác thực hoàn toàn phía server (`api/auth/login.ts`, `api/auth/session.ts`, `api/auth/logout.ts`) bằng `crypto.timingSafeEqual` và cookie phiên **`HttpOnly`** ký HMAC-SHA256 (hạn 30 ngày):

- **Chạy local:** Sao chép `.env.example` → `.env.local` và điền `APP_ACCESS_KEY` (Vite dev server tự đọc qua middleware `cadence-dev-auth`).
- **Trên Vercel:** Vào **Project Settings → Environment Variables**, cấu hình `APP_ACCESS_KEY` (và tùy chọn `AUTH_COOKIE_SECRET`) với loại **Sensitive** cho cả **Production** và **Preview**, sau đó **Redeploy** khi bạn đổi key.
- Không bao giờ commit `.env.local` hay key thật lên Git.

## CI/CD

- **GitHub Actions (`.github/workflows/ci.yml`):** Tự động chạy trên Bun (`bun install --frozen-lockfile` → `bun run typecheck` → `bun run test` → `bun run content:validate` → `bun run build` → `bun run check:hygiene --check-dist` → `bun run generate:schedule` + `test -s` + `git diff --exit-code SCHEDULE.md SCHEDULE_SYSTEM_DESIGN.md SCHEDULE_DEVOPS.md`) trên mọi **Pull Request** và push vào `main`.
- **Vercel Git Integration:** Tự động tạo **Preview Deployment** cho mọi PR/branch và deploy **Production** khi merge vào `main` (chạy trên **Bun 1.4.x** runtime, install bằng `bun install --frozen-lockfile`).

## Kiến trúc Design System

- Three-layer CSS Design Tokens (`assets/design-tokens.json` → `src/styles/tokens/{primitives,semantic,components}.css` → `tailwind.config.ts`).
- Chi tiết sản phẩm & hệ thống thiết kế: [`PRODUCT.md`](./PRODUCT.md) và [`DESIGN.md`](./DESIGN.md).
- Dữ liệu tiến độ lưu 100% ở trình duyệt, tách riêng từng track (`cadence_dsa_v1` cho DSA, `cadence_sysdesign_v1` cho System Design, `cadence_devops_v1` cho DevOps); track đang chọn và tùy chọn `theme`/`lang` dùng chung lưu tại `cadence_active_track_v1` và `cadence_prefs_v1` — không cần backend lưu tiến độ.
