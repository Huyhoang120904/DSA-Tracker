# Cadence DSA — Lộ trình 12 Tuần Phỏng vấn Python (9–6 Friendly)

Ứng dụng web cá nhân giúp lập trình viên đi làm giờ hành chính (9–6) ôn luyện **DSA bằng Python** trong **12 tuần (84 ngày / 96 bài chọn lọc Blind 75 + NeetCode 150 cốt lõi)**, kèm lịch học động, ôn tập chống quên, thư viện tài liệu/blog và xuất lịch đa định dạng.

## Tính năng chính

- **Lộ trình 12 tuần thiết kế riêng cho lịch 9–6:**
  - Thứ 2–Thứ 6: 45–60 phút buổi tối (1 bài/ngày)
  - Thứ 7: Dọn hàng đợi ôn tập + 1–2 bài mới
  - Chủ nhật: 1–2 bài mới + 1 chuyên đề **Core CS** (OOP, Python Internals, SQL, Index B-Tree, ACID, OS, Deadlock, HTTP/REST, TCP/DNS, System Design, Behavioral STAR)
- **Tự chọn ngày bắt đầu & dời lịch không áp lực:** Đổi ngày bắt đầu bất kỳ lúc nào, bật sẵn ngày nghỉ (**Tết Dương Lịch 2027**, **Tết Nguyên Đán 2027**), hoặc bấm **Nghỉ hôm nay (+1d)** để dời toàn bộ các buổi sau.
- **Ôn tập lặp lại ngắt quãng (Spaced Repetition):**
  - **Xanh:** Thành thạo (xóa khỏi hàng đợi)
  - **Vàng:** Ôn lại sau `+3 ngày`
  - **Đỏ:** Làm lại sau `+3 ngày` và `+7 ngày`
  - Lưu **1 dòng dấu hiệu Pattern** để tự kiểm tra trí nhớ.
- **Không gian luyện bài tập trung:** Đồng hồ quy tắc **20 phút / 35 phút (thi thử)**, gợi ý ẩn, checklist edge cases, mẫu code Python sao chép nhanh và tài liệu liên quan theo từng chủ đề.
- **Thư viện kiến thức:** **10 thẻ công cụ Python Ngày 0** + bảng quy đổi `n → Big-O` + **38 docs Python chính thức, blog pattern, visualizer & tài liệu Core CS**.
- **Đa ngôn ngữ (`VI / EN`) & Giao diện Tối/Sáng:** Mặc định tiếng Việt (font `Be Vietnam Pro` + `JetBrains Mono`), chuyển nhanh `VI / EN` và Dark/Light mode ngay trên thanh công cụ.
- **Xuất lịch theo ngày & Sao lưu:** Tải trực tiếp **Markdown (`.md`)**, **Google/Apple Calendar (`.ics`)**, **CSV (`.csv`)** và sao lưu/khôi phục **JSON (`.json`)**. Xem ngay bản lịch tĩnh tại [`SCHEDULE.md`](./SCHEDULE.md).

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
| `bun run generate:schedule` | Tạo lại file [`SCHEDULE.md`](./SCHEDULE.md) từ lịch mặc định (Bun native TS) |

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
- Dữ liệu tiến độ lưu 100% ở trình duyệt (`localStorage` key `cadence_dsa_v1`) — không cần backend.
