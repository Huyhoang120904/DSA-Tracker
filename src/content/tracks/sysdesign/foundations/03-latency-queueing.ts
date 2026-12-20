import type { FoundationTopic } from '@/content/schema';

export const latencyQueueing: FoundationTopic = {
  id: 'sd-f-latency-throughput',
  order: 3,
  readMinutes: 26,
  shortTitle: {
    vi: 'Độ trễ & Hàng đợi',
    en: 'Latency & Queueing',
  },
  badge: {
    vi: 'Nền tảng 03 · Performance Physics',
    en: 'Foundation 03 · Performance Physics',
  },
  title: {
    vi: 'Độ trễ, Thông lượng, Tail Latency, Little’s Law & Queueing Theory',
    en: 'Latency, Throughput, Tail Latency, Little’s Law & Queueing Theory',
  },
  summary: {
    vi: 'Phân biệt chính xác ms vs QPS vs MB/s (`Gbps ≠ GB/s`), thuộc bảng độ trễ L1 → RAM → NVMe → SATA → HDD → LAN → Cross-Region, chứng minh hiệu ứng fan-out tail (`1 - (1-p)^k`), áp dụng Little’s Law (`L = λW`) và đường cong gậy khúc côn cầu **M/M/1** để hiểu vì sao chạy CPU 90% làm độ trễ nổ 9× kèm Backpressure & Load Shedding.',
    en: 'Distinguish ms vs QPS vs MB/s (`Gbps ≠ GB/s`), internalize L1 → RAM → NVMe → SATA → HDD → LAN → Cross-Region physics, quantify fan-out tails (`1 - (1-p)^k`), apply Little’s Law (`L = λW`) and the **M/M/1 hockey-stick curve**, and defend against overload with backpressure and load shedding.',
  },
  whyItMatters: {
    vi: 'Hai sai lầm phổ biến nhất của kỹ sư backend là (1) lấy p50/average để đánh giá SLA mà quên mất hiệu ứng khuếch đại tail trong microservices, và (2) định cỡ server chạy 90% công suất rồi ngỡ ngàng khi một gợn tải nhỏ 5% đẩy độ trễ từ 20 ms lên 2 giây. Queueing theory là chiếc chìa khóa toán học giải thích trọn vẹn cả hai.',
    en: 'Two production blind spots wreck distributed systems: evaluating SLAs by averages instead of fan-out tail percentiles, and running fleets at 90% utilization where a tiny 5% burst turns 20 ms latency into 2-second stalls. Queueing math makes both behaviors crystal clear.',
  },
  concepts: [
    {
      heading: {
        vi: 'Latency vs Throughput vs Bandwidth & Sai lầm Bit/Byte',
        en: 'Latency vs Throughput vs Bandwidth & Bit/Byte Units',
      },
      explanation: {
        vi: '**Latency** là thời gian 1 tác vụ hoàn tất (`ms`), **Throughput** là tốc độ hoàn tất (`QPS`/`RPS`), còn **Bandwidth** là tổng lượng dữ liệu/giây (`MB/s` hay `Gbps`). Tối ưu cái này đôi khi hy sinh cái kia (ví dụ batching tăng throughput nhờ giảm syscall nhưng kéo nhẹ latency của gói đầu tiên).',
        en: '**Latency** measures one request’s duration (`ms`), **Throughput** counts completed requests per second (`QPS`/`RPS`), and **Bandwidth** measures bytes moved per second (`MB/s` or `Gbps`). Optimizing throughput via batching can slightly raise latency for the earliest item waiting in the batch.',
      },
      bullets: [
        {
          vi: 'Phân biệt bit & byte: `1 Byte = 8 bits`. Một card mạng `10 Gbps` truyền tối đa lý thuyết `1.25 GB/s` (thực tế sau overhead TCP/TLS ~`1.0–1.1 GB/s`).',
          en: 'Mind bits vs bytes: `1 Byte = 8 bits`. A `10 Gbps` NIC caps near `1.25 GB/s` raw (`~1.0–1.1 GB/s` usable after protocol headers).',
        },
        {
          vi: 'Băng thông = `QPS × avg_payload_bytes`. Ví dụ `5,000 QPS × 200 KB ảnh = 1 GB/s = 8 Gbps` — ngay lập tức chứng minh bạn cần CDN.',
          en: 'Bandwidth = `QPS × avg_payload`. At `5,000 QPS × 200 KB`, egress hits `1 GB/s (8 Gbps)` — proving CDN offload is mandatory.',
        },
        {
          vi: 'NVMe vs SATA SSD vs HDD: Đừng gộp chung "SSD"! Đọc 4 KB ngẫu nhiên trên NVMe chỉ ~`10–25 µs` (hàng trăm nghìn IOPS), SATA SSD ~`80–150 µs`, còn đầu từ HDD seek mất `~8–10 ms` (chậm gấp **500×** NVMe!).',
          en: 'Distinguish storage media: random 4 KB reads take `~10–25 µs` on NVMe, `~80–150 µs` on SATA SSD, and `~8–10 ms` seek on spinning HDD (`~500×` slower than NVMe!).',
        },
      ],
    },
    {
      heading: {
        vi: 'Tail Latency (`p95`/`p99`/`p99.9`), Fan-Out Math & Coordinated Omission',
        en: 'Tail Latency (`p95`/`p99`/`p99.9`), Fan-Out Math & Coordinated Omission',
      },
      explanation: {
        vi: 'Khi một API tổng hợp gọi song song `k` microservice con độc lập, API chỉ hoàn thành khi **nhánh chậm nhất** về đích. Chỉ cần mỗi dịch vụ có 1% request chậm (p99), xác suất người dùng hứng trọn độ trễ cao nhất vọt lên theo cấp số mũ `1 - (1 - p)^k`!',
        en: 'When a page fans out in parallel to `k` independent child services, completion waits for the **slowest** branch. Even if each child suffers only 1% tail stalls, user-facing stall probability explodes as `1 - (1 - p)^k`.',
      },
      bullets: [
        {
          vi: 'Con số thực tế: `k = 10` → `9.6%` chạm p99; `k = 50` → `39.5%`; `k = 100` → **`63.4%` lượt tải trang** phải chờ trọn mức p99 của 1 node!',
          en: 'Exact impact: `k = 10` → `9.6%` hit a p99 stall; `k = 50` → `39.5%`; `k = 100` → **`63.4%` of all page loads** wait on the slowest p99 outlier!',
        },
        {
          vi: 'Hedged Requests (Jeff Dean, *The Tail at Scale*): Chờ quá ngưỡng `p95` thì bắn thêm 1 bản sao idempotent sang replica thứ 2 và hủy bản chậm — cắt mạnh `p99.9` chỉ với `<5%` tải tăng thêm (phải đặt cap để không khuếch đại khi quá tải toàn cụm!).',
          en: 'Hedged Requests: after `p95`, fire a duplicate idempotent read to another replica and cancel the loser — slashing `p99.9` with `<5%` extra load (always cap hedging budgets during outages!).',
        },
        {
          vi: '**Coordinated Omission** (bẫy benchmark): Nếu tool load-test chờ request trước xong mới gửi request tiếp theo, khi server bị pause GC 2 giây, tool bỏ lỡ toàn bộ request lẽ ra phải gửi trong 2 giây đó — khiến báo cáo p99 giả tạo đẹp hơn thực tế gấp nhiều lần!',
          en: '**Coordinated Omission**: Closed-loop benchmark tools that wait for responses before sending new requests stop firing during server stalls, hiding massive queueing delays and reporting artificially rosy p99s!',
        },
      ],
    },
    {
      heading: {
        vi: 'Little’s Law (`L = λW`) & Đường cong gậy khúc côn cầu M/M/1',
        en: 'Little’s Law (`L = λW`) & the M/M/1 Hockey-Stick Curve',
      },
      explanation: {
        vi: 'Định luật Little (`L = λ × W`) đúng với **mọi** hệ thống ổn định bất kể phân phối: số tác vụ đang nằm trong hệ (`L`) bằng tốc độ đến (`λ`) nhân thời gian lưu trú trung bình (`W`). Còn lý thuyết hàng đợi **M/M/1** cho thấy độ trễ chờ `W_q` tăng theo `ρ / (1 - ρ)` — tiến tới **vô cực** khi độ sử dụng tài nguyên `ρ → 100%`!',
        en: 'Little’s Law (`L = λ × W`) holds for **any** stable system: concurrency (`L`) equals arrival rate (`λ`) × mean residency time (`W`). In an **M/M/1 queue** with utilization `ρ = λ / μ`, waiting time scales as **`ρ / (1 - ρ)`** — exploding hyperbolically as `ρ → 100%`!',
      },
      bullets: [
        {
          vi: 'Đọc đường cong M/M/1 (`W_q = [ρ / (1 - ρ)] × S`): Ở `ρ = 50%` chờ = `1×S`; `ρ = 75%` chờ = `3×S`; **`ρ = 90%` chờ = `9×S`**; `ρ = 95%` chờ = `19×S`; `ρ = 99%` chờ = **`99×S`**! (Ví dụ service time `S = 10 ms` thì ở `99%` tải, thời gian xếp hàng lên tới ~`1 giây`!).',
          en: 'M/M/1 scaling (`W_q = [ρ/(1-ρ)]·S`): `50%` → `1×S`; `75%` → `3×S`; **`90%` → `9×S`**; `95%` → `19×S`; `99%` → **`99×S`**! A `10 ms` call stalls `~1 second` in queue at `99%` utilization!',
        },
        {
          vi: 'Hệ quả định cỡ thực chiến: Luôn giữ mục tiêu utilization steady-state quanh **`50–70%`** (và thấp hơn `<50%` nếu chạy Active-Active 2 vùng!) để hấp thụ đột biến mà không rơi vào vực thẳm hockey-stick.',
          en: 'Practical sizing rule: target **`50–70%` steady-state utilization** (or `<50%` for 2-region Active-Active) so normal bursts stay off the vertical cliff.',
        },
        {
          vi: 'Liên hệ Little’s Law khi DB chậm: Ở `1,000 QPS`, latency tăng từ `20 ms` lên `400 ms` khiến số connection mở đồng thời nhảy ngay từ `20` lên `400` → làm tràn connection pool ngay lập tức!',
          en: 'Little’s Law during slowdowns: at `1,000 QPS`, latency jumping `20 ms → 400 ms` expands live connections `20 → 400`, exhausting pools instantly.',
        },
      ],
    },
    {
      heading: {
        vi: 'Backpressure, Bounded Queues & Load Shedding',
        en: 'Backpressure, Bounded Queues & Load Shedding',
      },
      explanation: {
        vi: 'Khi tốc độ đến `λ` vượt quá năng lực xử lý `μ` (`ρ > 1`), hàng đợi vô hạn KHÔNG giúp hệ thống bền hơn — nó chỉ biến độ trễ tăng mãi cho tới khi mọi request đều timeout trước khi tới lượt (và server chết vì OOM!).',
        en: 'When arrival rate `λ` exceeds service capacity `μ` (`ρ > 1`), unbounded queues never absorb the overload — they only add latency until every queued request expires and the host OOMs.',
      },
      bullets: [
        {
          vi: 'Bounded Queue + LIFO / CoDel: Giới hạn cứng kích thước hàng đợi; khi quá tải, ưu tiên **đào thải request quá cũ (hoặc drop ở đầu queue)** thay vì tốn CPU phục vụ cho client đã đóng tab!',
          en: 'Bounded queues + **CoDel / LIFO** under saturation: stop burning CPU on stale requests whose callers already timed out — serve fresh callers first!',
        },
        {
          vi: 'Load Shedding theo độ ưu tiên (Priority Shedding): Gắn cấp độ cho request (P0 thanh toán/đăng nhập, P1 đọc feed, P2 analytics/gợi ý). Khi vượt ngưỡng, trả nhanh `503`/`429` cho P2/P1 để giữ sống 100% **goodput** cho P0!',
          en: 'Priority Load Shedding: tag traffic (`P0` checkout, `P1` browsing, `P2` prefetch/analytics) and shed `P2`/`P1` fast with `503`/`429` so `P0` goodput stays healthy.',
        },
        {
          vi: 'Backpressure ngược lên upstream: Truyền tín hiệu chậm lại (`TCP window 0`, gRPC flow control, Kafka consumer pause) để tầng trên ngừng bơm thêm rác khi tầng dưới đang phục hồi.',
          en: 'Apply backpressure upstream (concurrency limits, `429 Retry-After`, Kafka consumer pauses) rather than piling unbounded retries on struggling storage.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Cấm đánh giá hệ thống bằng latency "average" — luôn tách `p50` (trải nghiệm thường), `p95/p99` (ngưỡng SLA) và `p99.9` (đuôi xấu nhất).',
      en: 'Never specify SLAs by average latency — always quantify `p50`, `p95/p99`, and `p99.9` on an open-loop load generator.',
    },
    {
      vi: 'Khi độ sử dụng tài nguyên chạm `80%`, bắt đầu lập kế hoạch scale out — ở `90%+` độ trễ xếp hàng đã gấp **9 lần** mức `50%`!',
      en: 'Autoscale well before `80%` utilization — M/M/1 queueing pushes wait times **9× higher** at `90%` than at `50%`.',
    },
    {
      vi: 'Luôn chọn **bounded queue + fail fast (`429`/`503`)** thay vì để hàng đợi vô hạn gây sập toàn bộ goodput về `0`.',
      en: 'Prefer **bounded queues + fail-fast shedding (`429`/`503`)** so overload degrades gracefully instead of collapsing goodput to zero.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Tầng phần cứng / mạng', en: 'Hardware / Network Operation' },
      { vi: 'Độ trễ xấp xỉ', en: 'Approx. Latency' },
      { vi: 'Quy đổi trực giác (L1 = 1 giây)', en: 'Human Scale (L1 = 1 s)' },
    ],
    rows: [
      {
        label: 'L1 cache / Main memory (RAM)',
        metric: '~1 ns / ~100 ns',
        note: {
          vi: '1 giây / ~2 phút — lý do CPU prefetch và Redis trong RAM siêu nhanh.',
          en: '1 s / ~2 min — basis for CPU cache friendliness and in-memory Redis.',
        },
      },
      {
        label: 'NVMe SSD random read (4 KB)',
        metric: '~15–25 µs',
        note: {
          vi: '~4–7 giờ — ổ cloud thế hệ mới cho hàng trăm nghìn IOPS.',
          en: '~4–7 hrs — modern NVMe volumes delivering hundreds of thousands of IOPS.',
        },
      },
      {
        label: 'SATA SSD random read (4 KB)',
        metric: '~100–150 µs',
        note: {
          vi: '~1.2–1.7 ngày — truy vấn trang B+Tree miss buffer pool.',
          en: '~1.2–1.7 days — typical random B+Tree page read missing RAM buffer pool.',
        },
      },
      {
        label: 'Same-AZ LAN round trip',
        metric: '~0.5 ms',
        note: {
          vi: '~6 ngày — 1 RPC nội bộ App → Redis / DB trong cùng AZ.',
          en: '~6 days — one internal App → Redis/DB RPC inside the same AZ.',
        },
      },
      {
        label: 'HDD seek (7200 RPM)',
        metric: '~8–10 ms',
        note: {
          vi: '~3–4 tháng — chậm gấp ~500× NVMe; chỉ hợp quét tuần tự lưu trữ lạnh.',
          en: '~3–4 months — ~500× slower than NVMe; suited only for sequential cold archives.',
        },
      },
      {
        label: 'Cross-Region / Continent RTT',
        metric: '50–150 ms',
        note: {
          vi: '~2–5 năm — bị chặn bởi tốc độ ánh sáng trong cáp quang.',
          en: '~2–5 years — physically limited by speed of light in fiber.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'M/M/1 Hockey-Stick Curve, Fan-Out Tail & Little’s Law (Python)',
        en: 'M/M/1 Queueing Table, Fan-Out Amplification & Little’s Law',
      },
      complexity: 'O(1) per calculation',
      code: `# 1. M/M/1 Queue wait time multiplier: rho / (1 - rho)
# Assumes exponential arrivals/service (real bursts are even worse!)
for rho in (0.50, 0.75, 0.90, 0.95, 0.99):
    mult = rho / (1 - rho)
    print(f"util={int(rho*100):2d}% -> queue wait = {mult:5.1f}x service_time")
# util=50% ->  1.0x | util=75% ->  3.0x | util=90% ->  9.0x
# util=95% -> 19.0x | util=99% -> 99.0x  <-- hockey-stick cliff!

# 2. Fan-out tail probability across k parallel RPCs (each 1% p99 slow)
def p_slow_page(k: int, p: float = 0.01) -> float:
    return 1.0 - (1.0 - p) ** k
# k=10 -> 9.6% | k=50 -> 39.5% | k=100 -> 63.4%

# 3. Little's Law (L = lambda * W)
normal_conns = 2000 * 0.025   # 2000 QPS * 25 ms  =  50 in-flight
stall_conns  = 2000 * 0.500   # 2000 QPS * 500 ms = 1000 in-flight (20x pool!)`,
      explanation: {
        vi: 'Lưu ý: mô hình M/M/1 giả định traffic đến ngẫu nhiên mượt (Poisson); ngoài đời traffic có burst/tương quan nên vách đá độ trễ thậm chí dốc hơn `ρ/(1-ρ)`!',
        en: 'Real traffic arrives in correlated bursts rather than smooth Poisson processes, making the real latency cliff even steeper than M/M/1 predicts!',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Cộng/trung bình trực tiếp p99 của từng server để ra p99 cụm (phân vị không có tính cộng tính — bắt buộc gom histogram HDR/t-digest).',
      en: 'Averaging per-host p99 values to report fleet p99 — percentiles are non-additive and must be merged from histograms.',
    },
    {
      vi: 'Đặt concurrency limit vô hạn hoặc queue không giới hạn khiến server chấp nhận việc vượt công suất cho tới khi cả RAM lẫn goodput sụp đổ.',
      en: 'Leaving thread queues unbounded forces servers to work on already-timed-out requests, collapsing goodput to zero.',
    },
    {
      vi: 'Chạy load-test kiểu closed-loop bị dính **Coordinated Omission** nên tưởng server chịu nổi `5,000 QPS` dù p99 thực tế đã vượt 3 giây.',
      en: 'Closed-loop load tests suffer **Coordinated Omission**, masking queueing stalls whenever the server pauses.',
    },
    {
      vi: 'Đổ lỗi sai chỗ giữa IOPS và băng thông: 40k bản ghi GPS `100 B/s` chỉ tốn `4 MB/s` băng thông nhưng làm cháy đĩa Postgres do ghi ngẫu nhiên 40k IOPS!',
      en: 'Confusing bandwidth with IOPS: 40k tiny 100 B writes/s are only `4 MB/s` yet crush single B-Tree disks via random write IOPS.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f3l-q1',
      question: {
        vi: 'Theo M/M/1, nếu độ trễ xử lý thuần của 1 API là `20 ms`, thì khi độ sử dụng CPU tăng từ `50%` lên `95%`, thời gian chờ hàng đợi xấp xỉ tăng từ bao nhiêu lên bao nhiêu?',
        en: 'Under M/M/1 with a `20 ms` mean service time, how does queue wait time change from `50%` to `95%` utilization?',
      },
      answer: {
        vi: 'Ở `50%`: `0.5/0.5 × 20 = 20 ms`. Ở `95%`: `0.95/0.05 × 20 = 380 ms` — **tăng 19 lần** (tổng độ trễ nhảy từ `40 ms` lên `400 ms`)!',
        en: 'At `50%`: `1×20 = 20 ms` wait (`40 ms` total). At `95%`: `19×20 = 380 ms` wait (`400 ms` total) — a **19× jump** in queueing wait!',
      },
    },
    {
      id: 'sd-f3l-q2',
      question: {
        vi: 'Tại sao lúc hệ thống quá tải nặng, **LIFO** (xử lý request mới nhất trước) lại cứu được nhiều user hơn FIFO?',
        en: 'Why can **LIFO** queueing save more users than FIFO during brief overload spikes?',
      },
      answer: {
        vi: 'Ở FIFO, mọi request đều bị già đi trong queue và hết hạn (timeout) đồng loạt — tốn CPU cho việc vô ích. Ở LIFO, các request mới nhất được xử lý thành công trước khi timeout, giữ **goodput** dương trong lúc shed request quá cũ.',
        en: 'In FIFO during a jam, every queued request ages past client timeout and burns wasted CPU. LIFO serves fresh requests within deadline, preserving positive **goodput** while expiring stale ones fast.',
      },
    },
    {
      id: 'sd-f3l-q3',
      question: {
        vi: 'Một màn hình checkout gọi song song 40 service con, mỗi service đạt p99 = 400 ms. Bao nhiêu % người dùng phải chờ ~400 ms?',
        en: 'A page calls 40 parallel RPCs each with a 1% chance of stalling 400 ms. Roughly what share of page loads stall?',
      },
      answer: {
        vi: '`1 - 0.99^40 ≈ 33.1%` — gần **1 trong 3 người dùng** dính trọn mức chậm nhất!',
        en: '`1 - 0.99^40 ≈ 33.1%` — roughly **1 in every 3** page loads hits the 400 ms tail!',
      },
    },
    {
      id: 'sd-f3l-q4',
      question: {
        vi: 'Card mạng `10 Gbps` mất tối thiểu bao lâu để truyền hết một backup DB nặng `12.5 GB`?',
        en: 'What is the theoretical minimum time to transfer a `12.5 GB` backup over a `10 Gbps` link?',
      },
      answer: {
        vi: '`10 Gbps = 1.25 GB/s` → `12.5 / 1.25 = 10 giây` (thực tế có TCP/TLS overhead mất ~11–13 giây).',
        en: '`10 Gbps = 1.25 GB/s` → `12.5 / 1.25 = 10 s` theoretical minimum (~11–13 s with protocol overhead).',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Latency Numbers Every Programmer Should Know',
      authorOrSource: 'Jeff Dean / Jonas Bonér',
      kind: 'docs',
      url: 'https://gist.github.com/jboner/2841832',
      sectionHint: {
        vi: 'Ghi nhớ nhóm bậc độ lớn: RAM (~100 ns), SSD (~100 µs), LAN (~0.5 ms), Cross-DC (~150 ms)',
        en: 'Internalize the order-of-magnitude gaps: RAM (~100 ns), SSD (~100 µs), LAN (~0.5 ms), Cross-DC (~150 ms)',
      },
      whyRead: {
        vi: 'Bảng tham chiếu bất hủ giúp neo mọi ước lượng độ trễ và giải thích lựa chọn bộ nhớ bằng con số vật lý.',
        en: 'Canonical latency cheat-sheet grounding every caching, replication, and round-trip decision in hardware physics.',
      },
      estimatedTime: '5 min',
      level: 'core',
    },
    {
      title: 'The Tail at Scale',
      authorOrSource: 'Jeffrey Dean & Luiz André Barroso (Google)',
      kind: 'paper',
      url: 'https://research.google/pubs/the-tail-at-scale/',
      sectionHint: {
        vi: 'Đọc kỹ phần fan-out tail amplification, hedged requests và tied requests',
        en: 'Read fan-out tail amplification, hedged requests, tied requests, and micro-partitioning',
      },
      whyRead: {
        vi: 'Bài báo kinh điển chứng minh vì sao ngay cả các dịch vụ con 99% nhanh vẫn tạo ra trải nghiệm chậm thường trực khi fan-out lớn.',
        en: 'Classic Google paper showing how to suppress p99.9 stalls at scale using hedging, cancellation, and prioritization.',
      },
      estimatedTime: '25 min',
      level: 'deep',
    },
    {
      title: 'Google SRE Book — Chapter 21: Handling Overload',
      authorOrSource: 'Google SRE',
      kind: 'book',
      url: 'https://sre.google/sre-book/handling-overload/',
      sectionHint: {
        vi: 'Đọc phần Client-Side Throttling, Criticality Tiers và Utilization Signals',
        en: 'Focus on Client-Side Throttling, Criticality levels, and Utilization Signals',
      },
      whyRead: {
        vi: 'Hướng dẫn thực tế cách định nghĩa độ ưu tiên request và cắt tải chủ động để hệ thống không rơi về goodput = 0.',
        en: 'Operational playbook for criticality-tiered load shedding, adaptive client throttling, and protecting backend capacity.',
      },
      estimatedTime: '25 min',
      level: 'core',
    },
    {
      title: 'AWS Builders’ Library — Using Load Shedding to Avoid Overload',
      authorOrSource: 'David Yanacek (Amazon)',
      kind: 'blog',
      url: 'https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/',
      sectionHint: {
        vi: 'Đọc phần Little’s Law, FIFO vs LIFO queues và bảo vệ CPU khi overload',
        en: 'Focus on Little’s Law concurrency bounds, queue expiration, and preserving goodput',
      },
      whyRead: {
        vi: 'Thấy rõ cách AWS kết hợp hàng đợi có giới hạn thời gian và early drop để vượt qua những cơn bão traffic thực tế.',
        en: 'First-hand Amazon engineering lessons on shedding excess traffic early before queues poison fleet latency.',
      },
      estimatedTime: '20 min',
      level: 'deep',
    },
  ],
  resourceIds: ['sd-latency-numbers', 'sd-sre-slo', 'sd-aws-backoff'],
};
