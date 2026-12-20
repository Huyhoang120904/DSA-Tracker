# Cadence — Lộ trình 12 Tuần Phỏng vấn DSA (Python) & System Design (9–6 Friendly)

Ứng dụng web cá nhân giúp lập trình viên đi làm giờ hành chính (9–6) ôn luyện **2 track dùng chung một engine**: **DSA bằng Python** (12 tuần / 84 ngày / 96 bài Blind 75 + NeetCode 150) và **System Design** (12 tuần / 84 ngày / 84 bài drill, thiết kế & mock 45 phút), kèm chuyển đổi track ngay trên thanh điều hướng, lịch học động, ôn tập chống quên, thư viện tài liệu/blog và xuất lịch đa định dạng.

## Tính năng chính

- **Lộ trình 12 tuần thiết kế riêng cho lịch 9–6:**
  - Thứ 2–Thứ 6: 45–60 phút buổi tối (1 bài/ngày)
  - Thứ 7: Dọn hàng đợi ôn tập + 1–2 bài mới
  - Chủ nhật: 1–2 bài mới + 1 chuyên đề **Core CS** (OOP, Python Internals, SQL, Index B-Tree, ACID, OS, Deadlock, HTTP/REST, TCP/DNS, System Design, Behavioral STAR)
- **Tự chọn ngày bắt đầu & dời lịch không áp lực:** Đổi ngày bắt đầu bất kỳ lúc nào, bật sẵn ngày nghỉ (**Tết Dương Lịch 2027**, **Tết Nguyên Đán 2027**, **Nghỉ 30/4 – 1/5/2027**), hoặc bấm **Nghỉ hôm nay (+1d)** để dời toàn bộ các buổi sau.
- **Ôn tập lặp lại ngắt quãng (Spaced Repetition):**
  - **Xanh:** Thành thạo (xóa khỏi hàng đợi)
  - **Vàng:** Ôn lại sau `+3 ngày`
  - **Đỏ:** Làm lại sau `+3 ngày` và `+7 ngày`
  - Lưu **1 dòng dấu hiệu Pattern** để tự kiểm tra trí nhớ.
- **Không gian luyện bài tập trung:** Đồng hồ quy tắc **20 / 35 phút (DSA)** và **30 / 45 phút (System Design kèm checkpoint Hello Interview)**, gợi ý ẩn, checklist edge cases / failure modes, mẫu code Python hoặc khung kiến trúc sao chép nhanh và tài liệu liên quan theo từng chủ đề.
- **Thư viện kiến thức theo track:**
  - **DSA:** **10 thẻ công cụ Python Ngày 0** + bảng quy đổi `n → Big-O` + **38 docs Python chính thức, blog pattern, visualizer & tài liệu Core CS**.
  - **System Design:** **15 thẻ Building Blocks** (`bb-*`) + bảng **14 con số Latency, Capacity & Availability** + **46 tài nguyên chọn lọc** (tài liệu gốc, engineering blog, case study).
- **Đa ngôn ngữ (`VI / EN`) & Giao diện Tối/Sáng:** Mặc định tiếng Việt (font `Be Vietnam Pro` + `JetBrains Mono`), chuyển nhanh `VI / EN` và Dark/Light mode dùng chung giữa hai track.
- **Xuất lịch theo từng track & Sao lưu:** Tải trực tiếp **Markdown (`.md`)**, **Google/Apple Calendar (`.ics`)**, **CSV (`.csv`)** và sao lưu/khôi phục **JSON (`.json`)** (tự động từ chối import nhầm track). Xem ngay bản lịch tĩnh tại [`SCHEDULE.md`](./SCHEDULE.md) và [`SCHEDULE_SYSTEM_DESIGN.md`](./SCHEDULE_SYSTEM_DESIGN.md).

## Track System Design (12 tuần · 84 ngày · 84 bài)

- **Chuyển track nhanh (Track Switcher):** Bộ điều khiển phân đoạn truy cập bằng bàn phím (`DSA` / `System Design`) ở đầu thanh điều hướng desktop và drawer mobile. Track System Design được **lazy-load thành chunk riêng**, không làm nặng bundle khởi động của DSA.
- **Cấu trúc 4 giai đoạn (tương tự nhịp 9–6):**
  - *Giai đoạn 1 · Nền tảng (T1–T4):* Khung làm bài & ước lượng tải, mạng & API, cơ sở dữ liệu & mô hình hóa, mở rộng tầng stateless.
  - *Giai đoạn 2 · Mở rộng Đọc & Ghi (T5–T7):* Caching, phân mảnh & nhân bản, xử lý bất đồng bộ & messaging.
  - *Giai đoạn 3 · Đúng đắn trong Hệ phân tán (T8–T10):* Nhất quán/đồng thuận/ID, tranh chấp & giao dịch phân tán, độ tin cậy/rate limiting/observability.
  - *Giai đoạn 4 · Thiết kế Sản phẩm & Tổng duyệt (T11–T12):* Thiết kế end-to-end (chat, video, cloud sync, đặt xe, autocomplete, ads) và **7 buổi mock mù 45 phút** ở Tuần 12.
- **Luyện tập có dẫn dắt (`DesignWorkbench`):** 4 tab (*Đề bài & Yêu cầu*, *Design Walkthrough* tiết lộ từng bước Core Entities → API/Schema → HLD, *Deep Dives* ẩn/hiện đáp án, *Checklist & Ghi chú* gắn thẳng với hệ thống ôn tập Xanh/Vàng/Đỏ) kèm 12 sơ đồ kiến trúc SVG song ngữ (`SystemDesignDiagram`) và 12 chuyên đề **Case Study / Behavioral** Chủ nhật.
- **Tham khảo cộng đồng:** Hello Interview Delivery Framework (*Requirements → Core Entities → API → High-Level Design → Deep Dives*); Alex Xu (*System Design Interview* Vol 1–2); [`donnemartin/system-design-primer`](https://github.com/donnemartin/system-design-primer); [`ByteByteGoHq/system-design-101`](https://github.com/ByteByteGoHq/system-design-101); Martin Kleppmann (*Designing Data-Intensive Applications*).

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
| `bun run test` | Chạy bộ unit test (Vitest trên Bun — curriculum, scheduler, spaced repetition, exporters, 100% VI coverage) |
| `bun run typecheck` | Kiểm tra TypeScript (`tsc --noEmit` qua Bun) |
| `bun run build` | Build production vào `dist/` (Vite trên Bun) |
| `bun run generate:schedule` | Tạo lại cả [`SCHEDULE.md`](./SCHEDULE.md) và [`SCHEDULE_SYSTEM_DESIGN.md`](./SCHEDULE_SYSTEM_DESIGN.md) từ lịch mặc định (Bun native TS) |

## Bảo mật bằng Access Key (Vercel Functions + HttpOnly Cookie)

Ứng dụng được bảo vệ bằng màn hình khóa **Access Key**, xác thực hoàn toàn phía server (`api/auth/login.ts`, `api/auth/session.ts`, `api/auth/logout.ts`) bằng `crypto.timingSafeEqual` và cookie phiên **`HttpOnly`** ký HMAC-SHA256 (hạn 30 ngày):

- **Chạy local:** Sao chép `.env.example` → `.env.local` và điền `APP_ACCESS_KEY` (Vite dev server tự đọc qua middleware `cadence-dev-auth`).
- **Trên Vercel:** Vào **Project Settings → Environment Variables**, cấu hình `APP_ACCESS_KEY` (và tùy chọn `AUTH_COOKIE_SECRET`) với loại **Sensitive** cho cả **Production** và **Preview**, sau đó **Redeploy** khi bạn đổi key.
- Không bao giờ commit `.env.local` hay key thật lên Git.

## CI/CD

- **GitHub Actions (`.github/workflows/ci.yml`):** Tự động chạy trên Bun (`bun install --frozen-lockfile` → `bun run typecheck` → `bun run test` → `bun run build` → `bun run generate:schedule`) trên mọi **Pull Request** và push vào `main`.
- **Vercel Git Integration:** Tự động tạo **Preview Deployment** cho mọi PR/branch và deploy **Production** khi merge vào `main` (chạy trên **Bun 1.4.x** runtime, install bằng `bun install --frozen-lockfile`).

## Kiến trúc Design System

- Three-layer CSS Design Tokens (`assets/design-tokens.json` → `src/styles/tokens/{primitives,semantic,components}.css` → `tailwind.config.ts`).
- Chi tiết sản phẩm & hệ thống thiết kế: [`PRODUCT.md`](./PRODUCT.md) và [`DESIGN.md`](./DESIGN.md).
- Dữ liệu tiến độ lưu 100% ở trình duyệt, tách riêng từng track (`cadence_dsa_v1` cho DSA, `cadence_sysdesign_v1` cho System Design); track đang chọn và tùy chọn `theme`/`lang` dùng chung lưu tại `cadence_active_track_v1` và `cadence_prefs_v1` — không cần backend lưu tiến độ.
