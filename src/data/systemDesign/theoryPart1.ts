import type { WeekTheoryModule } from '../types';

export const SD_THEORY_PART_1: WeekTheoryModule[] = [
  // =========================================================================
  // WEEK 1 — FRAMEWORK & BACK-OF-THE-ENVELOPE
  // =========================================================================
  {
    week: 1,
    phase: 1,
    prerequisites: [],
    readMinutes: 20,
    shortLabel: { vi: 'Khung giải & Ước lượng tải', en: 'Framework & Estimation' },
    mentalModel: {
      vi: 'System Design không phải cuộc thi vẽ thật nhiều hộp. Hãy tư duy theo khung 5 bước của Hello Interview: đóng khung Yêu cầu (FR/NFR) → liệt kê Thực thể cốt lõi → thiết kế API → vẽ Luồng kiến trúc cơ bản (HLD) → rồi mới giải quyết nút thắt thật bằng Deep Dives. Mọi quyết định kỹ thuật đều phải trả lời được câu hỏi: "Con số tải hoặc yêu cầu phi chức năng nào buộc tôi phải thêm thành phần này?"',
      en: 'System Design is not a box-drawing contest. Drive every prompt with the 5-step Hello Interview framework: Requirements (FR/NFR) → Core Entities → API → clean High-Level Design → Deep Dives on real bottlenecks. Every box you add must answer: "Which concrete number or NFR forced this component onto the whiteboard?"',
    },
    analogy: {
      vi: 'Giống kiến trúc sư xây nhà: trước khi chọn thép hay thang máy tốc độ cao, bạn luôn hỏi chủ nhà số phòng ngủ (FR), chịu tải bao nhiêu người và ngân sách thế nào (NFR), phác thảo mặt bằng (Entities & API), dựng khung thô (HLD), rồi mới gia cố móng và chống động đất (Deep Dives).',
      en: 'Like a building architect: before specifying steel beams or high-speed elevators, you confirm how many bedrooms (FR), occupancy limits and budget (NFR), floor plan nouns (Entities & API), structural shell (HLD), and finally earthquake reinforcement (Deep Dives).',
    },
    diagramCaption: {
      vi: 'Dòng thời gian 45 phút theo khung Hello Interview (Req 5p · Entities 2p · API 5p · HLD 15p · Deep Dives 10p+) kèm phễu ước lượng nhanh từ DAU ra QPS, băng thông và dung lượng 5 năm.',
      en: '45-minute Hello Interview timeline (Req 5m · Entities 2m · API 5m · HLD 15m · Deep Dives 10m+) paired with the estimation funnel from DAU to QPS, bandwidth, and 5-year storage.',
    },
    whenToUse: [
      {
        signal: { vi: 'Đề bài mơ hồ kiểu "Thiết kế Twitter / Bitly / Pastebin"', en: 'Open-ended prompt like "Design Twitter / Bitly / Pastebin"' },
        pattern: '5-Step Delivery Framework',
        complexity: '45 min budget',
        why: {
          vi: 'Khóa chặt phạm vi trong 5 phút đầu, tránh sa đà vẽ tiểu tiết trước khi thống nhất yêu cầu.',
          en: 'Locks scope in the first 5 minutes so you never spend 30 minutes solving the wrong feature.',
        },
      },
      {
        signal: { vi: 'Cần biết 1 máy chủ DB đủ không hay phải cache/shard', en: 'Deciding if one DB node suffices or needs cache/sharding' },
        pattern: 'Back-of-the-Envelope (÷ 10^5 s/day)',
        complexity: '±1 order of mag',
        why: {
          vi: 'Chỉ mất 2 phút chia cho 10^5 để thấy đọc 20k QPS cần Redis/CDN hay ghi 100 TB/năm cần Object Storage.',
          en: 'Two minutes dividing by 10^5 reveals whether 20k read QPS needs caching or 100 TB/yr media needs S3.',
        },
      },
      {
        signal: { vi: 'Cần giải thích tại sao p99 chậm hoặc chọn RAM thay vì HDD', en: 'Justifying p99 latency or RAM vs SSD vs HDD choices' },
        pattern: 'Hardware Latency Hierarchy',
        complexity: 'ns → μs → ms',
        why: {
          vi: 'Chuyển nhanh chi phí thực tế: RAM nhanh hơn SSD ngẫu nhiên ~100× và nhanh hơn HDD seek ~100,000×.',
          en: 'Anchors trade-offs in physics: RAM beats random SSD by ~100× and HDD seeks by ~100,000×.',
        },
      },
      {
        signal: { vi: 'Đề bài đòi "99.99% uptime" hoặc chuỗi nhiều microservices', en: 'Prompt demands "99.99% uptime" across chained services' },
        pattern: 'Availability Math & SLO/SLA',
        complexity: 'Serial A^k vs Parallel',
        why: {
          vi: 'Tính ngay ngân sách downtime (4.38 phút/tháng ở 99.99%) và chứng minh vì sao chuỗi đồng bộ làm tụt số 9.',
          en: 'Translates nines into concrete minutes/month (4.38m at 99.99%) and exposes serial failure multiplication.',
        },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung nhẩm tải nhanh & Template Delivery 5 bước', en: 'Quick Capacity Math & 5-Step Delivery Skeleton' },
      code: `# === 1. TIME & SCALE ANCHORS ===
DAY_SEC = 86_400      # round to 10^5 s for fast mental QPS
MONTH_SEC = 2_600_000 # round to 2.5 * 10^6 s
YEAR_SEC = 31_536_000 # round to 3 * 10^7 s

def estimate_qps(daily_events: int, peak_mult: float = 3.0) -> tuple[float, float]:
    avg_qps = daily_events / 100_000
    return avg_qps, avg_qps * peak_mult

def estimate_storage_tb(daily_events: int, bytes_per_row: int, years: int = 5, replicas: int = 3) -> float:
    raw_bytes = daily_events * bytes_per_row * 365 * years
    return (raw_bytes * replicas) / (1024 ** 4)

# === 2. 5-STEP INTERVIEW PACE ===
# [00-05m] Requirements: 3 FRs, out-of-scope, 3-4 quantified NFRs (QPS, p99, nines, AP/CP)
# [05-07m] Core Entities: 2-4 domain nouns (NO Redis/LB here)
# [07-12m] API Contract: 2-4 REST/WS/gRPC endpoints + status codes
# [12-27m] High-Level Design: walk 1 FR at a time end-to-end
# [27-45m] Deep Dives: bottlenecks, failure modes, trade-offs, alternatives`,
    },
    dryRun: {
      input: 'Prompt: "Design a URL Shortener (100M new links/mo, 10B redirects/mo, 5-year retention)"',
      steps: [
        {
          vi: 'Bước 1 — Requirements (5p): Chốt 3 FR (rút gọn URL, redirect 302/301, alias/hết hạn tuỳ chọn); tạm bỏ analytics UI ra ngoài phạm vi v1. NFR: tỷ lệ đọc/ghi 100:1, p99 < 50 ms, availability 99.99% cho đọc (ưu tiên AP hơn CP).',
          en: 'Step 1 — Requirements (5m): Lock 3 FRs (shorten, redirect 302/301, optional alias/TTL); defer analytics UI out of v1 scope. NFRs: 100:1 read/write, p99 < 50 ms, 99.99% read availability (favor AP over CP).',
        },
        {
          vi: 'Bước 2 — Ước lượng nhanh (2p): Ghi = 100M / 2.5e6 ≈ 40 QPS avg (200 peak). Đọc = 10B / 2.5e6 ≈ 4,000 QPS avg (20k peak). Tổng 5 năm = 6B links × 500 B = 3 TB raw (×3 replicas ≈ 9 TB). Bộ nhớ cache 20% link nóng trong ngày ~33 GB RAM.',
          en: 'Step 2 — Estimation (2m): Writes = 100M / 2.5e6 ≈ 40 QPS avg (200 peak). Reads = 10B / 2.5e6 ≈ 4,000 QPS avg (20k peak). 5-yr storage = 6B links × 500 B = 3 TB raw (×3 replicas ≈ 9 TB). Hot 20% daily cache ≈ 33 GB RAM.',
        },
        {
          vi: 'Bước 3 — Core Entities & API (7p): ShortLink(shortCode, longUrl, expiresAt, createdAt). API: `POST /v1/urls` (201/409), `GET /{shortCode}` (302/404/410), `DELETE /v1/urls/{shortCode}` (204).',
          en: 'Step 3 — Core Entities & API (7m): ShortLink(shortCode, longUrl, expiresAt, createdAt). API: `POST /v1/urls` (201/409), `GET /{shortCode}` (302/404/410), `DELETE /v1/urls/{shortCode}` (204).',
        },
        {
          vi: 'Bước 4 — HLD (12p): Client → LB/CDN → Write Service (cấp dải ID qua ZooKeeper/etcd + Base62) → SQL/KV DB; Read Service kiểm tra Redis trước, miss mới đọc DB rồi nạp cache, trả 302 và đẩy sự kiện click bất đồng bộ vào queue.',
          en: 'Step 4 — HLD (12m): Client → LB/CDN → Write Service (range-leased IDs via ZooKeeper/etcd + Base62) → SQL/KV DB; Read Service checks Redis first, falls back to DB on miss, returns 302, and pushes click events asynchronously to a queue.',
        },
        {
          vi: 'Bước 5 — Deep Dives (10p+): So sánh Hash+truncate vs Auto-increment vs Range-leased Base62; phòng chống hot key / cache stampede bằng local LRU + singleflight; chặn bot quét mã giả bằng Bloom filter hoặc negative caching.',
          en: 'Step 5 — Deep Dives (10m+): Compare Hash+truncate vs Auto-increment vs Range-leased Base62; defend hot keys/stampedes with local LRU + singleflight; block bot enumeration scans with Bloom filters or negative caching.',
        },
      ],
      output: 'Complete 45-min architecture backed by concrete math (20k peak read QPS, 9 TB replicated metadata, 33 GB cache)',
    },
    pitfalls: [
      {
        vi: 'Lao vào vẽ Kafka, microservices và multi-region ngay phút thứ 2 khi chưa hỏi rõ quy mô hay yêu cầu chính (cargo-cult architecture).',
        en: 'Jumping straight to Kafka, microservices, and multi-region in minute 2 before clarifying requirements or scale (cargo-culting).',
      },
      {
        vi: 'Viết NFR chung chung kiểu "scalable, fast, secure" thay vì lượng hoá bằng con số thúc đẩy thiết kế (ví dụ "p99 < 100 ms ở 10k QPS").',
        en: 'Writing vague NFRs like "scalable, fast, reliable" instead of quantified targets that force design decisions (e.g. "p99 < 100 ms at 10k QPS").',
      },
      {
        vi: 'Tính nhẩm quá chi li từng chữ số lẻ (nhân 86,400 × 365 × 1.073) và đốt mất 10 phút quý giá đáng lẽ dành cho Deep Dives.',
        en: 'Doing exact decimal arithmetic (86,400 × 365 × 1.073) and burning 10 minutes that belonged to Deep Dives.',
      },
      {
        vi: 'Đặt mục tiêu SLA = SLO = 99.99% trùng nhau, không để lại khoảng đệm Error Budget để team kỹ thuật xử lý sự cố trước khi vi phạm hợp đồng.',
        en: 'Setting external SLA equal to internal SLO (both 99.99%), leaving zero error-budget buffer before financial penalties trigger.',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w1-framework',
        title: {
          vi: 'Phân bổ 45 phút với Hello Interview Delivery Framework',
          en: 'Pacing 45 Minutes with the Hello Interview Delivery Framework',
        },
        explanation: {
          vi: 'Phần lớn ứng viên rớt System Design không phải vì thiếu kiến thức sâu, mà vì cháy giờ trước khi kịp giải quyết bài toán khó. Khung 5 bước tạo nhịp điệu tuyến tính rõ ràng: 5 phút đầu hiểu đúng đề bài, 2 phút chốt dữ liệu, 5 phút chốt giao diện, 15 phút vẽ kiến trúc chạy được end-to-end, và giữ trọn 10–15 phút cuối cho Deep Dives — nơi phân biệt rõ rệt Mid, Senior và Staff. Đặc biệt ở bước HLD, hãy đi lần lượt từng Functional Requirement một thay vì vẽ hết hộp rồi bỏ lửng luồng dữ liệu.',
          en: 'Most candidates fail System Design interviews from poor time management rather than shallow knowledge. The 5-step delivery framework locks a predictable cadence: 5 min framing the problem, 2 min data nouns, 5 min API contracts, 15 min working end-to-end architecture, and 10–15 min reserved for Deep Dives — where Mid, Senior, and Staff leveling is decided. During HLD, trace one functional requirement at a time so every box proves its purpose.',
        },
        bullets: [
          {
            vi: 'Requirements (5p): Tách bạch FR (người dùng làm gì) vs NFR (chất lượng & quy mô), và chủ động nói rõ 1–2 tính năng **ngoài phạm vi** (out of scope).',
            en: 'Requirements (5m): Separate FRs (user capabilities) from NFRs (scale/quality) and explicitly state 1–2 **out-of-scope** features.',
          },
          {
            vi: 'Core Entities (2p): Chỉ liệt kê 2–4 danh từ miền nghiệp vụ (vd: `User`, `ShortLink`, `Order`), tuyệt đối chưa nhét `Redis` hay `Kafka` vào đây.',
            en: 'Core Entities (2m): List only 2–4 domain nouns (`User`, `ShortLink`, `Order`) — do not clutter with infrastructure components.',
          },
          {
            vi: 'API (5p): Thiết kế 2–4 endpoint chính (REST/WS/gRPC), chỉ rõ status code quan trọng (`201`, `302`, `409`, `429`) và khóa chống trùng (`Idempotency-Key`) nếu cần.',
            en: 'API (5m): Sketch 2–4 core endpoints (REST/WS/gRPC) with accurate status codes (`201`, `302`, `409`, `429`) and idempotency semantics.',
          },
          {
            vi: 'HLD (15p): Bắt đầu từ sơ đồ tối giản nhất chạy đúng FR; nói rõ luồng ghi và luồng đọc qua từng mũi tên có nhãn.',
            en: 'HLD (15m): Start with the simplest working diagram covering every FR; narrate both write and read paths across labeled arrows.',
          },
          {
            vi: 'Deep Dives (10–15p): Quay lại đúng NFR đã hứa (tải nóng, race condition, failover, tối ưu chi phí), luôn nêu **ít nhất 2 phương án và sự đánh đổi**.',
            en: 'Deep Dives (10–15m): Revisit the hardest NFRs (hot keys, race conditions, failover, cost) and always contrast **at least 2 alternatives with trade-offs**.',
          },
        ],
        keyInsight: {
          vi: 'Khung 5 bước giúp bạn giữ thế chủ động: nếu sắp lố phút ở bước API, chính đồng hồ sẽ nhắc bạn chuyển ngay sang HLD để không mất điểm Deep Dives.',
          en: 'Timeboxes keep you in the driver’s seat: if API drafting hits minute 12, move to HLD immediately so you protect your highest-signal Deep Dives.',
        },
      },
      {
        id: 'sd-w1-estimation',
        title: {
          vi: 'Quy tắc Back-of-the-Envelope (Lũy thừa 10 & Neo DAU)',
          en: 'Back-of-the-Envelope Rules (Powers of 10 & DAU Anchors)',
        },
        explanation: {
          vi: 'Mục đích của ước lượng tải là **kiểm tra bậc độ lớn (order of magnitude)** chứ không phải kế toán chính xác tới hàng đơn vị. Nếu con số cho thấy ~50 QPS và 100 GB/5 năm, một máy chủ Postgres có thể cân trọn vẹn; nếu con số ra 50,000 QPS và 100 PB media, bạn buộc phải thiết kế cache, sharding và S3/CDN. Luôn neo vào số người dùng hoạt động hằng ngày (DAU), chia cho 100,000 giây/ngày để ra QPS trung bình, nhân 2×–5× cho đỉnh tải (peak), và nhớ tách riêng dữ liệu cấu trúc (KB) với media nhị phân (MB).',
          en: 'Estimation exists to prove **order-of-magnitude** bottlenecks, not to do accounting. If the math gives ~50 QPS and 100 GB over 5 years, one Postgres box handles it comfortably; if it yields 50,000 QPS and 100 PB of media, caching, sharding, and S3/CDN become mandatory. Anchor on DAU, divide by 100,000 seconds/day for average QPS, multiply by 2×–5× for peak bursts, and always separate small structured metadata (KB) from large binary blobs (MB).',
        },
        bullets: [
          {
            vi: 'Đổi nhanh thời gian: `1 ngày = 86,400 s ≈ 10^5 s`; `1 triệu req/ngày ≈ 12 QPS trung bình` (~36–60 QPS đỉnh); `1 tháng ≈ 2.5 × 10^6 s`; `1 năm ≈ 3 × 10^7 s`.',
            en: 'Time shortcuts: `1 day = 86,400 s ≈ 10^5 s`; `1M req/day ≈ 12 QPS avg` (~36–60 QPS peak); `1 month ≈ 2.5 × 10^6 s`; `1 year ≈ 3 × 10^7 s`.',
          },
          {
            vi: 'Đổi nhanh dung lượng: `1 KB × 1M = 1 GB`, `1 MB × 1M = 1 TB`, `1 GB × 1M = 1 PB` (luôn nhân hệ số nhân bản `×3` và biên an toàn ổ đĩa ~30%).',
            en: 'Storage shortcuts: `1 KB × 1M = 1 GB`, `1 MB × 1M = 1 TB`, `1 GB × 1M = 1 PB` (remember `×3` replication and ~30% disk headroom).',
          },
          {
            vi: 'Quy tắc Pareto 80/20 cho bộ nhớ Cache: ~20% bản ghi tạo ra 80% lưu lượng đọc. Nếu dữ liệu hoạt động mỗi ngày là 100 GB, cache nóng thường chỉ cần ~20 GB RAM.',
            en: 'Pareto 80/20 cache sizing: ~20% of objects serve ~80% of reads. If daily active reads touch 100 GB, ~20 GB of Redis RAM absorbs most traffic.',
          },
          {
            vi: 'Luôn kiểm tra băng thông mạng: `QPS × payload_size`. Ví dụ 10 Gbps NIC tối đa chỉ ~1.25 GB/s — có thể nghẽn trước cả CPU!',
            en: 'Always sanity-check NIC bandwidth: `QPS × payload_size`. A 10 Gbps NIC caps at ~1.25 GB/s and can saturate long before CPU hits 100%.',
          },
        ],
        keyInsight: {
          vi: 'Đừng ước lượng theo phản xạ vô nghĩa — ngay sau khi tính xong con số, hãy chỉ ra 1 quyết định kiến trúc rút ra trực tiếp từ con số đó.',
          en: 'Never compute numbers in a vacuum — immediately translate every number into one concrete architectural decision.',
        },
        complexityTable: [
          {
            operation: '1M req/day',
            average: '~12 QPS',
            worst: '~36–60 QPS peak',
            note: { vi: '1 node app + 1 Postgres cân tốt', en: 'Single app + Postgres node handles easily' },
          },
          {
            operation: '100M req/day',
            average: '~1,200 QPS',
            worst: '~3.6k–6k QPS peak',
            note: { vi: 'Cần LB, cache nóng, read replica', en: 'Needs LB, hot cache, read replicas' },
          },
          {
            operation: '1B req/day',
            average: '~12,000 QPS',
            worst: '~36k–60k QPS peak',
            note: { vi: 'Bắt buộc cluster cache, CDN, phân mảnh DB', en: 'Requires cache cluster, CDN, DB sharding' },
          },
          {
            operation: '10B req/day',
            average: '~120,000 QPS',
            worst: '~360k+ QPS peak',
            note: { vi: 'Multi-tier cache, edge offload, horizontal shard', en: 'Multi-tier cache, edge offload, horizontal scale' },
          },
        ],
      },
      {
        id: 'sd-w1-latency-numbers',
        title: {
          vi: 'Thang độ trễ phần cứng & Trần năng lực 1 máy chủ',
          en: 'Hardware Latency Hierarchy & Single-Server Ceilings',
        },
        explanation: {
          vi: 'Trực giác về độ trễ giúp bạn loại bỏ tức khắc các thiết kế ngây thơ như "gọi đồng bộ sang 3 châu lục" hay "quét 10 triệu dòng từ HDD". Trên thang đo phần cứng hiện đại, đọc từ RAM mất vài trăm nanosecond đến microsecond, NVMe SSD nhanh hơn rất nhiều so với ổ quay HDD truyền thống, còn một vòng mạng xuyên lục địa (cross-region RTT) chậm gấp hàng trăm lần gọi trong cùng datacenter. Nắm được trần năng lực 1 server hiện đại cũng ngăn bạn shard quá sớm (premature sharding).',
          en: 'Latency intuition kills bad designs immediately — like synchronous cross-continent RPC chains or unindexed HDD scans. On modern hardware, RAM sits in the nanosecond-to-microsecond tier, NVMe SSDs crush spinning HDDs on random I/O, and cross-region network round trips cost ~100–200× more than same-datacenter hops. Knowing single-server ceilings also saves you from premature sharding.',
        },
        bullets: [
          {
            vi: 'Đọc 1 MB tuần tự: RAM ≈ 0.1–0.25 ms · NVMe SSD ≈ 0.5–1 ms · HDD ≈ 20 ms · RTT nội vùng ≈ 0.5 ms · RTT xuyên châu lục (US↔EU) ≈ 70–150 ms.',
            en: '1 MB sequential / RTT anchors: RAM ≈ 0.1–0.25 ms · NVMe SSD ≈ 0.5–1 ms · HDD ≈ 20 ms · Same-DC RTT ≈ 0.5 ms · Cross-region (US↔EU) ≈ 70–150 ms.',
          },
          {
            vi: 'Lỗi N+1 RPC/SQL giết chết p99: 20 truy vấn tuần tự × 3 ms = 60 ms tối thiểu chưa tính độ trễ đuôi; gộp batch hoặc gọi song song giảm về ~5 ms.',
            en: 'Sequential N+1 queries destroy p99: 20 serial 3 ms queries cost >= 60 ms before tail amplification; batching or parallel fan-out cuts it to ~5 ms.',
          },
          {
            vi: 'Trần 1 node hiện đại (tham khảo): Nginx/Go stateless ≈ 50k–100k RPS · Redis (1 core) ≈ 100k ops/s · Postgres indexed OLTP (NVMe) ≈ 5k–15k reads/s, 2k–5k writes/s.',
            en: 'Modern single-node ballpark: Nginx/Go stateless ≈ 50k–100k RPS · Redis (1 thread) ≈ 100k ops/s · Indexed Postgres OLTP (NVMe) ≈ 5k–15k reads/s, 2k–5k writes/s.',
          },
        ],
        keyInsight: {
          vi: 'Ở hệ thống phân tán, chi phí vòng mạng (network RTT) và disk seek ngẫu nhiên hầu như luôn áp đảo chi phí tính toán CPU.',
          en: 'In distributed systems, network round trips and random disk seeks almost always dominate CPU cycles.',
        },
      },
      {
        id: 'sd-w1-availability-slo',
        title: {
          vi: 'Toán học về độ sẵn sàng (Nines), SLI/SLO/SLA & Error Budget',
          en: 'Availability Math (Nines), SLI/SLO/SLA & Error Budgets',
        },
        explanation: {
          vi: 'Mỗi con số "9" thêm vào độ sẵn sàng tốn chi phí và độ phức tạp tăng theo hàm mũ: đi từ 99.9% (43.8 phút lỗi/tháng) lên 99.99% (4.38 phút/tháng) đòi hỏi tự động failover đa vùng (multi-AZ), deploy không gián đoạn và giám sát chặt chẽ. Với Google SRE framework, SLI là chỉ số đo thực tế, SLO là mục tiêu nội bộ kèm Error Budget (`1 - SLO`), còn SLA là hợp đồng pháp lý lỏng hơn SLO để đội ngũ luôn có khoảng đệm sửa lỗi trước khi phải bồi thường khách hàng.',
          en: 'Every extra "nine" of availability costs exponentially more engineering effort: moving from 99.9% (43.8 min/mo downtime) to 99.99% (4.38 min/mo) demands automated multi-AZ failover, zero-downtime deploys, and tight alerting. In Google’s SRE model, SLIs measure real user experience, SLOs set internal targets yielding an Error Budget (`1 - SLO`), and SLAs stay looser legal contracts so engineers react well before customer credits trigger.',
        },
        bullets: [
          {
            vi: 'Nối tiếp (Serial — cùng bắt buộc sống): `A_total = A1 × A2 × A3`. Ba service 99.9% gọi đồng bộ nối tiếp chỉ còn `0.999^3 ≈ 99.7%` (~2.16 giờ lỗi/tháng!).',
            en: 'Serial dependencies (AND): `A_total = A1 × A2 × A3`. Three synchronous 99.9% services drop to `0.999^3 ≈ 99.7%` (~2.16 hr/mo downtime!).',
          },
          {
            vi: 'Song song độc lập (Parallel failover): `A_total = 1 - (1 - A1)(1 - A2)`. Thực tế hiếm khi độc lập hoàn toàn vì lỗi cấu hình/DNS/migration chung.',
            en: 'Parallel redundancy (OR): `A_total = 1 - (1 - A1)(1 - A2)`. Real systems face correlated failures (bad deploys, DNS, migrations) so extra AZs usually buy ~1 nine, not 3.',
          },
          {
            vi: 'Tách phụ thuộc không thiết yếu (email, analytics, audit log) sang hàng đợi bất đồng bộ để rút ngắn chuỗi lỗi đồng bộ.',
            en: 'Move non-critical dependencies (email, analytics, audit logs) behind async queues to shorten the synchronous failure chain.',
          },
        ],
        keyInsight: {
          vi: '100% availability là ảo tưởng và còn gây hại: Error Budget > 0 mới cho phép team phát hành tính năng mới liên tục mà vẫn giữ cam kết với người dùng.',
          en: '100% reliability is a costly myth: a non-zero Error Budget lets teams balance rapid feature delivery against stability.',
        },
        complexityTable: [
          {
            operation: '99% (2 nines)',
            average: '7.2 hrs / month',
            worst: '3.65 days / year',
            note: { vi: 'Công cụ nội bộ / MVP thử nghiệm', en: 'Internal tools / early MVPs' },
          },
          {
            operation: '99.9% (3 nines)',
            average: '43.8 min / month',
            worst: '8.76 hrs / year',
            note: { vi: 'Chuẩn phổ biến cho SaaS & API', en: 'Standard SaaS & web APIs' },
          },
          {
            operation: '99.99% (4 nines)',
            average: '4.38 min / month',
            worst: '52.6 min / year',
            note: { vi: 'Thanh toán, auth, đường redirect cốt lõi', en: 'Payments, auth, critical read paths' },
          },
          {
            operation: '99.999% (5 nines)',
            average: '26.3 sec / month',
            worst: '5.26 min / year',
            note: { vi: 'Hạ tầng viễn thông / active-active đa vùng', en: 'Global core infra / multi-region active-active' },
          },
        ],
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w1-q1',
        quote: {
          vi: 'Hello Interview khuyến nghị đi tuyến tính qua 5 bước có bấm giờ — Yêu cầu, Thực thể cốt lõi, API, HLD từng yêu cầu một, và Deep Dives — để bạn luôn dành đủ thời gian cho các đánh đổi cấp Senior.',
          en: 'Hello Interview recommends walking linearly through five time-boxed steps — Requirements, Core Entities, API, requirement-by-requirement HLD, and Deep Dives — so candidates always reserve time for Senior-level trade-offs.',
        },
        takeaway: {
          vi: 'Luyện bấm giờ 5 phút đầu và 10 phút cuối trên mọi bài tập trong khoá này để biến khung 5 bước thành phản xạ tự nhiên.',
          en: 'Practice the 5-minute opening and 10-minute deep-dive finish on every drill until the cadence is automatic.',
        },
        sourceName: 'Hello Interview',
        articleTitle: 'System Design in a Hurry — Delivery Framework',
        url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
        resourceId: 'sd-hello-delivery',
      },
      {
        id: 'sd-w1-q2',
        quote: {
          vi: 'Sách Google SRE nhấn mạnh nên đo SLI bằng tỷ lệ sự kiện tốt trên tổng sự kiện người dùng gặp, giữ SLO nội bộ chặt hơn SLA hợp đồng, và dùng Error Budget để cân bằng tốc độ phát hành với độ ổn định.',
          en: 'Google’s SRE Book stresses defining SLIs as ratios of good events to total user-facing events, keeping internal SLOs stricter than external SLAs, and using the Error Budget to govern release velocity.',
        },
        takeaway: {
          vi: 'Trong phỏng vấn, khi nói về độ tin cậy, hãy nêu luôn SLI cụ thể (vd tỷ lệ request non-5xx < 300 ms) thay vì chỉ nói "hệ thống 99.99%".',
          en: 'In interviews, pair any "nines" target with a concrete user-facing SLI (e.g. non-5xx responses under 300 ms) and explain the SLA buffer.',
        },
        sourceName: 'Google SRE Book',
        articleTitle: 'Service Level Objectives',
        url: 'https://sre.google/sre-book/service-level-objectives/',
        resourceId: 'sd-sre-slo',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w1-mq1',
        question: {
          vi: 'Nếu hệ thống có 50M DAU và trung bình mỗi người tạo 4 yêu cầu đọc/ngày, hãy nhẩm QPS đọc trung bình và đỉnh (3×).',
          en: 'With 50M DAU making 4 read requests/user/day, estimate average and 3× peak read QPS.',
        },
        answer: {
          vi: '50M × 4 = 200M req/ngày. Chia 10^5 s ≈ 2,000 QPS trung bình, đỉnh 3× ≈ 6,000 QPS (lưu ý chính xác hơn với 86,400 s là ~2,315 avg / ~6,944 peak).',
          en: '50M × 4 = 200M req/day. Divided by 10^5 s ≈ 2,000 QPS avg, 3× peak ≈ 6,000 QPS (~2,315 avg / ~6,944 peak with exact 86,400 s).',
        },
      },
      {
        id: 'sd-w1-mq2',
        question: {
          vi: 'Một endpoint checkout gọi đồng bộ 3 dịch vụ có độ sẵn sàng lần lượt 99.9%, 99.9%, và 99.5%. Tổng availability lý thuyết là bao nhiêu và cách cải thiện?',
          en: 'A checkout endpoint synchronously calls three services at 99.9%, 99.9%, and 99.5% availability. What is the combined availability and how do you improve it?',
        },
        answer: {
          vi: 'Nối tiếp: 0.999 × 0.999 × 0.995 ≈ 99.30% (~5 giờ downtime/tháng!). Cải thiện bằng cách chuyển dịch vụ không cốt yếu (vd gửi email/logging) sang async queue và thêm redundancy/fallback cho dịch vụ 99.5%.',
          en: 'Serial product: 0.999 × 0.999 × 0.995 ≈ 99.30% (~5 hr/mo down!). Fix by moving non-critical steps to an async queue and adding redundancy/fallbacks around the 99.5% dependency.',
        },
      },
      {
        id: 'sd-w1-mq3',
        question: {
          vi: 'Tại sao URL Shortener lại thường ưu tiên mã Base62 7 ký tự hơn Base36 6 ký tự?',
          en: 'Why does a URL Shortener prefer 7-character Base62 over 6-character Base36?',
        },
        answer: {
          vi: 'Base62 7 ký tự cho 62^7 ≈ 3.52 nghìn tỷ mã (đủ dùng hàng trăm năm ở 100M link/tháng), còn Base36 6 ký tự chỉ có 36^6 ≈ 2.18 tỷ mã — cạn kiệt rất nhanh sau chưa đầy 2 năm.',
          en: '7-char Base62 yields 62^7 ≈ 3.52 trillion codes (centuries of headroom at 100M links/mo), while 6-char Base36 holds only ~2.18B codes — exhausting in under 2 years.',
        },
      },
    ],
    resourceIds: ['sd-hello-delivery', 'sd-hello-core-concepts', 'sd-primer', 'sd-latency-numbers', 'sd-sre-slo'],
  },

  // =========================================================================
  // WEEK 2 — NETWORKING & API DESIGN
  // =========================================================================
  {
    week: 2,
    phase: 1,
    prerequisites: [1],
    readMinutes: 20,
    shortLabel: { vi: 'Mạng & Thiết kế API', en: 'Networking & API Design' },
    mentalModel: {
      vi: 'API là hợp đồng sống còn giữa các tầng, còn mạng là thứ luôn chậm hơn và kém tin cậy hơn bạn tưởng. Trước khi vẽ database, hãy tự hỏi ba điều: (1) Request mất bao nhiêu RTT để tới server?, (2) Hợp đồng REST/gRPC/GraphQL nào vừa sạch vừa an toàn khi client retry?, và (3) Khi cần cập nhật thời gian thực, phương thức đẩy nào đơn giản nhất (Polling → SSE → WebSockets)?',
      en: 'APIs are durable contracts between boundaries, and networks are always slower and less reliable than you assume. Before drawing storage boxes, ask three questions: (1) How many RTTs does a request pay?, (2) Which REST/gRPC/GraphQL contract stays safe under client retries?, and (3) For live updates, what is the simplest transport that works (Polling → SSE → WebSockets)?',
    },
    analogy: {
      vi: 'So sánh bốn kiểu nhận hàng: Short Polling là mỗi 5 phút gọi hỏi bưu điện "có thư chưa?"; Long Polling là đứng chờ tại quầy đến khi thư tới; SSE là đăng ký nhận báo gửi thẳng một chiều về hộp thư; WebSockets là cuộc gọi điện thoại hai chiều nói qua lại liên tục.',
      en: 'Compare live transports like mail: Short Polling asks the post office "any mail?" every 5 minutes; Long Polling stands at the counter until mail arrives; SSE is a one-way newspaper subscription; WebSockets is an open two-way phone call.',
    },
    diagramCaption: {
      vi: 'Vòng đời một request HTTPS từ Client → DNS → TCP/TLS → Load Balancer → App → DB và so sánh truyền thông HTTP một chiều (SSE) vs song công (WebSockets).',
      en: 'Full HTTPS request lifecycle from Client → DNS → TCP/TLS → Load Balancer → App → DB alongside one-way SSE vs full-duplex WebSocket transport notes.',
    },
    whenToUse: [
      {
        signal: { vi: 'API công khai cho web/mobile/partner, cần cache HTTP/CDN tốt', en: 'Public web/mobile/partner API needing CDN/HTTP caching' },
        pattern: 'REST + OpenAPI + Cursor Pagination',
        complexity: 'Stateless, cache-friendly',
        why: {
          vi: 'Mọi trình duyệt, curl, CDN đều hiểu sẵn HTTP verbs, status codes, `ETag` và `Cache-Control`.',
          en: 'Universal tooling with native HTTP verbs, status codes, `ETag`, and CDN `Cache-Control` support.',
        },
      },
      {
        signal: { vi: 'Giao tiếp nội bộ tốc độ cao giữa các microservices', en: 'Low-latency internal service-to-service RPC' },
        pattern: 'gRPC (Protobuf over HTTP/2)',
        complexity: 'Binary, ~6× smaller',
        why: {
          vi: 'Schema chặt chẽ sinh code tự động, gói tin nhị phân nhỏ gọn, hỗ trợ streaming hai chiều.',
          en: 'Strictly typed codegen schemas, compact binary framing, and built-in bi-directional streaming.',
        },
      },
      {
        signal: { vi: 'Màn hình mobile phức tạp cần gom dữ liệu từ nhiều dịch vụ', en: 'Complex mobile UI aggregating data from multiple services' },
        pattern: 'GraphQL / BFF Gateway',
        complexity: '1 RTT, watch N+1',
        why: {
          vi: 'Tránh over-fetching và waterfall nhiều request trên mạng di động yếu (cần DataLoader + giới hạn độ sâu).',
          en: 'Eliminates over-fetching and round-trip waterfalls on cellular links (guard with DataLoader + depth caps).',
        },
      },
      {
        signal: { vi: 'Thao tác ghi nhạy cảm (thanh toán, đặt vé) có nguy cơ timeout mạng', en: 'Mutating writes (payments, bookings) subject to network retries' },
        pattern: 'Idempotency-Key + Tape Replay',
        complexity: 'Safe at-least-once retry',
        why: {
          vi: 'Client gửi lại cùng UUID khi rớt mạng mà không bao giờ bị trừ tiền hoặc tạo đơn hai lần.',
          en: 'Lets clients safely retry ambiguous timeouts without double-charging or creating duplicate orders.',
        },
      },
      {
        signal: { vi: 'Đẩy cập nhật một chiều Server → Client (live comments, AI stream)', en: 'One-way Server → Client updates (live comments, LLM streams)' },
        pattern: 'SSE (`text/event-stream`)',
        complexity: 'HTTP/2 mux, auto-reconnect',
        why: {
          vi: 'Đơn giản hơn WebSocket rất nhiều, đi xuyên proxy/firewall mượt và hỗ trợ tự nối lại bằng `Last-Event-ID`.',
          en: 'Far simpler than WebSockets, proxy-friendly over HTTP/2, with built-in `Last-Event-ID` reconnect.',
        },
      },
    ],
    coreTemplate: {
      title: { vi: 'Mẫu API an toàn: Cursor Pagination + Idempotency + Rate-Limit Headers', en: 'Hardened API Template: Cursor + Idempotency + Rate-Limit Headers' },
      code: `# 1. Cursor / Keyset Pagination (O(limit) even at page 10,000)
# SELECT * FROM items
# WHERE feed_id = %s AND (created_at, id) < (%s, %s)
# ORDER BY created_at DESC, id DESC LIMIT %s;  -- fetch limit + 1 to set has_more

# 2. Idempotent POST Handler (Stripe-style tape-recorder pattern)
def handle_create_payment(user_id: str, idem_key: str, payload: dict) -> tuple[int, dict]:
    req_hash = sha256_canonical(payload)
    existing = db.get_idempotency_record(user_id, idem_key)
    if existing:
        if existing.req_hash != req_hash:
            return 422, {"error": {"code": "IDEMPOTENCY_KEY_REUSED_DIFFERENT_BODY"}}
        if existing.state == "IN_PROGRESS":
            return 409, {"error": {"code": "REQUEST_IN_PROGRESS"}}
        return existing.status_code, existing.response_body  # replay exact saved response!

    db.insert_idempotency_lock(user_id, idem_key, req_hash, state="IN_PROGRESS")
    status, body = execute_charge_and_persist_atomically(user_id, payload)
    db.complete_idempotency_record(user_id, idem_key, status, body, ttl_hours=24)
    return status, body

# 3. Rate-Limited Response Headers (429 Too Many Requests)
# Retry-After: 18
# X-RateLimit-Limit: 60
# X-RateLimit-Remaining: 0
# X-RateLimit-Reset: 1790000060`,
    },
    dryRun: {
      input: 'User on mobile taps "Pay $50" over flaky 4G (`POST /v1/payments`) + live feed updates via SSE',
      steps: [
        {
          vi: 'DNS + kết nối: App dùng lại kết nối TLS 1.3 HTTP/2 đang ấm tới CDN/Edge gần nhất (tiết kiệm 2–3 RTT mở mới ~120 ms).',
          en: 'DNS + connect: App reuses a warm TLS 1.3 HTTP/2 connection to the nearest edge (saving 2–3 cold handshake RTTs ≈ 120 ms).',
        },
        {
          vi: 'Trước khi gửi request, app sinh `Idempotency-Key: uuid-A` ĐÚNG MỘT LẦN cho thao tác bấm nút này và đính vào header.',
          en: 'Before sending, the client generates `Idempotency-Key: uuid-A` ONCE per button press and attaches it to the header.',
        },
        {
          vi: 'Server trừ tiền thành công và lưu `(user_id, uuid-A, 201, {paymentId})` — nhưng gói tin trả về bị rớt trên mạng 4G nên app timeout!',
          en: 'Server commits the charge and saves `(user_id, uuid-A, 201, {paymentId})` — but the response drops on flaky 4G, timing out the client.',
        },
        {
          vi: 'App retry sau 1s + jitter với ĐÚNG `uuid-A`. Server thấy bản ghi `COMPLETED` khớp hash body → phát lại đúng `201 {paymentId}` mà KHÔNG trừ tiền lần hai.',
          en: 'Client retries after 1s + jitter with the SAME `uuid-A`. Server sees `COMPLETED` with matching request hash and replays `201 {paymentId}` without double-charging.',
        },
        {
          vi: 'Trạng thái giao dịch và live feed được đẩy về trình duyệt qua kênh SSE một chiều có `id:` để tự nối lại mượt khi đổi Wi-Fi ↔ 4G.',
          en: 'Order status and live comments stream one-way over SSE with monotonic `id:` fields so Wi-Fi ↔ 4G handoffs resume cleanly.',
        },
      ],
      output: 'Exactly-once charge effect + zero-duplicate cursor feed + smooth SSE reconnect',
    },
    pitfalls: [
      {
        vi: 'Dùng `OFFSET 100000 LIMIT 20` cho bảng lớn: DB vẫn phải quét rồi vứt bỏ 100,000 dòng đầu, làm chậm dần ở trang sâu và lệch/trùng item khi có insert mới.',
        en: 'Using `OFFSET 100000 LIMIT 20` on large tables: the DB scans and discards 100k rows and skips/duplicates items under concurrent inserts.',
      },
      {
        vi: 'Sinh `Idempotency-Key` mới ở MỖI lần lặp retry thay vì sinh một lần cho mỗi hành động người dùng — phá hủy hoàn toàn tác dụng chống trùng.',
        en: 'Generating a fresh `Idempotency-Key` inside the retry loop instead of once per logical user action — completely nullifying idempotency.',
      },
      {
        vi: 'Trả `200 OK` kèm `{ "success": false }` cho mọi lỗi: làm hỏng metrics, API gateway, cache, và cơ chế retry tự động của SDK.',
        en: 'Returning `200 OK` with `{ "success": false }` for errors, breaking HTTP observability, caching, proxies, and SDK retries.',
      },
      {
        vi: 'Mặc định dùng WebSockets cho mọi tính năng live kể cả khi luồng dữ liệu chỉ chạy một chiều Server → Client (gánh thêm upgrade, keep-alive, auth phức tạp).',
        en: 'Defaulting to WebSockets for strictly one-way Server → Client streams where plain HTTP SSE is simpler and scales cleaner.',
      },
      {
        vi: 'Dùng cân bằng tải L4 ngây thơ cho gRPC: gRPC dồn nhiều RPC lên 1 kết nối TCP HTTP/2 khiến toàn bộ tải đổ dồn vào đúng 1 pod backend.',
        en: 'Putting naive L4 load balancing in front of gRPC: HTTP/2 multiplexing pins all RPCs on one TCP socket to a single backend pod.',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w2-lifecycle-http',
        title: {
          vi: 'Vòng đời Request & Tiến hoá HTTP/1.1 → HTTP/2 → HTTP/3',
          en: 'Request Lifecycle & HTTP/1.1 → HTTP/2 → HTTP/3',
        },
        explanation: {
          vi: 'Mỗi kết nối HTTPS lạnh tốn lần lượt DNS lookup (nếu chưa cache), 1 RTT bắt tay TCP (SYN/SYN-ACK/ACK), 1 RTT cho TLS 1.3 (TLS 1.2 cũ tốn 2 RTT), rồi mới gửi HTTP request đầu tiên. Chấm dứt TLS ở CDN/Edge gần người dùng giúp giảm từng RTT từ 150 ms xuống ~15–30 ms. Sau đó, giữ kết nối ấm (keep-alive / connection pooling) giữa Edge và Origin giúp các request sau chạy ngay trong ~1 RTT.',
          en: 'Every cold HTTPS connect pays DNS lookup (if uncached), 1 RTT for TCP’s 3-way handshake, 1 RTT for TLS 1.3 (2 RTTs for TLS 1.2), and only then transmits the first HTTP byte. Terminating TLS at a nearby CDN/edge shrinks every handshake RTT from ~150 ms down to ~15–30 ms, and pooling warm backend connections makes steady-state requests cost ~1 RTT + server work.',
        },
        bullets: [
          {
            vi: 'HTTP/1.1: mỗi kết nối xử lý 1 request/lượt (head-of-line blocking cấp ứng dụng); trình duyệt phải mở ~6 TCP connections song song.',
            en: 'HTTP/1.1: one active request per connection (app-level HOL blocking), forcing browsers to open ~6 parallel TCP sockets.',
          },
          {
            vi: 'HTTP/2: dồn (multiplex) hàng trăm streams lên 1 TCP socket + nén header HPACK, nhưng vẫn bị TCP head-of-line blocking nếu rớt 1 gói tin.',
            en: 'HTTP/2: multiplexes streams over 1 TCP socket with HPACK header compression, but a single dropped TCP packet stalls all streams.',
          },
          {
            vi: 'HTTP/3 (QUIC trên UDP): tích hợp sẵn TLS 1.3 (1-RTT, 0-RTT resume), mỗi stream có thứ tự độc lập — mất gói ở Stream A không chặn Stream B.',
            en: 'HTTP/3 (QUIC over UDP): integrates TLS 1.3 (1-RTT/0-RTT) with per-stream ordering — packet loss on Stream A never stalls Stream B.',
          },
          {
            vi: 'TTL của DNS là đánh đổi tốc độ vs failover: TTL dài (giờ) giảm lookup nhưng làm chuyển vùng khẩn cấp chậm; API thường đặt 60–300 s kết hợp Anycast BGP.',
            en: 'DNS TTL trades lookup speed vs failover time: long TTLs speed resolution but delay emergency failovers; APIs favor 60–300 s plus Anycast BGP.',
          },
        ],
        keyInsight: {
          vi: 'Đừng chỉ đếm số hops logic — hãy đếm số **RTT lạnh** trên mạng di động và tránh mở TCP/TLS mới giữa các microservices nội bộ.',
          en: 'Count **cold RTTs** across high-latency links, and always pool persistent connections between internal microservices.',
        },
      },
      {
        id: 'sd-w2-rest-grpc-graphql',
        title: {
          vi: 'So sánh REST vs gRPC vs GraphQL theo ranh giới kiến trúc',
          en: 'REST vs gRPC vs GraphQL Across Architecture Boundaries',
        },
        explanation: {
          vi: 'Không có giao thức nào tốt nhất cho mọi tầng; các hệ thống lớn thường kết hợp cả ba theo đúng ranh giới. REST tỏa sáng ở public API vì tính phổ quát và cache HTTP/CDN sẵn có. GraphQL (thường đặt tại tầng BFF) giảm over-fetching cho mobile UI nhưng mang theo rủi ro N+1 và truy vấn quá sâu. gRPC thống trị giao tiếp nội bộ giữa các microservices nhờ Protobuf nhị phân nhỏ gọn, kiểm kiểu nghiêm ngặt và streaming trên HTTP/2.',
          en: 'No single protocol wins every boundary; mature systems combine all three deliberately. REST dominates public APIs thanks to universal tooling and native HTTP/CDN caching. GraphQL excels at mobile BFF aggregation to kill over-fetching, at the cost of N+1 and query-complexity defenses. gRPC dominates internal service-to-service meshes with compact Protobuf framing, strict schemas, and HTTP/2 streaming.',
        },
        bullets: [
          {
            vi: 'Public API bên thứ ba → REST + OpenAPI + JSON + `Cache-Control` / `ETag`.',
            en: 'External partner/public API → REST + OpenAPI + JSON + `Cache-Control` / `ETag`.',
          },
          {
            vi: 'Mobile app nhiều màn hình gom dữ liệu phức tạp → GraphQL / BFF (dùng DataLoader batching + giới hạn độ sâu query + persisted queries).',
            en: 'Multi-screen mobile clients aggregating many services → GraphQL / BFF (add DataLoader batching, depth limits, and persisted queries).',
          },
          {
            vi: 'Nội bộ giữa các microservices & streaming → gRPC + Protobuf (nhớ dùng L7 gRPC-aware LB thay vì L4 thuần).',
            en: 'Internal microservices & low-latency RPC/streaming → gRPC + Protobuf (pair with L7 per-request load balancing, not raw L4).',
          },
        ],
        keyInsight: {
          vi: 'Trình duyệt chuẩn không chạy trực tiếp gRPC thuần (cần gRPC-Web proxy); vì vậy mô hình phổ biến nhất là Edge REST/GraphQL → Nội bộ gRPC.',
          en: 'Browsers cannot speak raw gRPC directly (without gRPC-Web); the classic winning split is external REST/GraphQL → internal gRPC.',
        },
        complexityTable: [
          {
            operation: 'REST (HTTP/JSON)',
            average: 'Text (larger)',
            worst: 'CDN GET friendly',
            note: { vi: 'Public API, dễ debug bằng curl', en: 'Public APIs, native caching, easy debugging' },
          },
          {
            operation: 'gRPC (Protobuf)',
            average: 'Binary (~6× smaller)',
            worst: 'L7 LB required',
            note: { vi: 'Internal RPC, bi-di streaming, strict schema', en: 'Internal RPC, streaming, strict codegen' },
          },
          {
            operation: 'GraphQL',
            average: 'Exact JSON fields',
            worst: 'No HTTP GET cache',
            note: { vi: 'Mobile BFF aggregation, cần chặn N+1/depth', en: 'Mobile BFF reads; guard N+1 and depth' },
          },
        ],
      },
      {
        id: 'sd-w2-pagination-idempotency',
        title: {
          vi: 'Phân trang Keyset/Cursor & Tính bất biến (Idempotency) kiểu Stripe',
          en: 'Cursor Pagination & Stripe-Style Idempotency Keys',
        },
        explanation: {
          vi: 'Mạng không đáng tin cậy tạo ra trạng thái mơ hồ: khi client `POST /v1/payments` bị timeout, client không biết server đã trừ tiền chưa trước khi gói phản hồi bị rớt. Stripe giải quyết triệt để bằng mô hình "máy ghi băng" (`Idempotency-Key`): request đầu ghi lại trạng thái và response, các lần retry cùng key chỉ phát lại đúng kết quả cũ. Tương tự ở chiều đọc, phân trang Cursor thay `OFFSET` bằng cặp khóa `(created_at, id)` giúp tốc độ luôn O(limit) và không bao giờ nhảy mất bài khi có dữ liệu mới chèn vào.',
          en: 'Unreliable networks create ambiguity: when `POST /v1/payments` times out, the client cannot tell whether the charge succeeded before the response dropped. Stripe solves this with a "tape recorder" `Idempotency-Key` model: the first execution saves its result, and retries replay that exact saved response instead of re-executing side effects. On reads, cursor/keyset pagination replaces slow `OFFSET` scans with a `(created_at, id)` tuple so page latency stays O(limit) with zero skipped items.',
        },
        bullets: [
          {
            vi: 'Luôn kèm tie-breaker duy nhất (`id`) cạnh `created_at` trong cursor để tránh bỏ sót các bản ghi trùng chính xác cùng millisecond.',
            en: 'Always pair `created_at` with a unique tie-breaker (`id`) in cursors so rows sharing the exact same millisecond are never dropped.',
          },
          {
            vi: 'Fetch `limit + 1` dòng để xác định `hasMore` thay vì chạy thêm `SELECT COUNT(*)` cực nặng trên bảng triệu dòng.',
            en: 'Fetch `limit + 1` rows to compute `hasMore` instead of running expensive `COUNT(*)` scans.',
          },
          {
            vi: 'Phạm vi hóa khóa theo `(user_id, idempotency_key)` + băm request body (`req_hash`); nếu cùng key mà khác payload → trả `422`.',
            en: 'Scope keys by `(user_id, idempotency_key)` and compare canonical payload hashes; reject mismatched bodies with `422`.',
          },
          {
            vi: 'Đặt TTL dọn dẹp khóa idempotency (thường 24 giờ như Stripe) để tránh phình dung lượng bảng vô hạn.',
            en: 'Expire stored idempotency records after a bounded window (e.g., 24 hours, as Stripe does) to cap storage growth.',
          },
        ],
        keyInsight: {
          vi: 'Ở mọi bài thiết kế API có tác dụng phụ (thanh toán, đặt vé, tạo đơn), nhắc chủ động `Idempotency-Key` luôn là điểm cộng Senior rõ rệt.',
          en: 'Proactively adding `Idempotency-Key` to mutating endpoints (payments, orders, bookings) is an instant Senior-level signal.',
        },
      },
      {
        id: 'sd-w2-realtime',
        title: {
          vi: 'Thang giao thức thời gian thực: Polling → Long Polling → SSE → WebSockets',
          en: 'Real-Time Transport Ladder: Polling → Long Polling → SSE → WebSockets',
        },
        explanation: {
          vi: 'Không phải bài nào gắn chữ "real-time" cũng cần WebSockets. Đứng từ dưới đi lên: Short Polling phù hợp với tác vụ thưa (check trạng thái export file mỗi 5s); Long Polling giảm độ trễ nhưng tạo churn kết nối HTTP liên tục; SSE (`text/event-stream`) là chân ái cho luồng **một chiều** Server → Client như bình luận livestream, giá cổ phiếu, hay token LLM streaming; còn WebSockets dành riêng cho giao tiếp **hai chiều** tần suất cao như chat, game, hay cộng tác đồng thời.',
          en: 'Not every "real-time" feature deserves WebSockets. Climb the ladder from simplest up: Short Polling fits infrequent status checks (e.g. export job progress); Long Polling cuts latency but churns HTTP connections; SSE (`text/event-stream`) shines for **one-way** Server → Client streams (live comments, tickers, LLM tokens); WebSockets are reserved for high-frequency **bidirectional** interactions (chat, gaming, collaborative docs).',
        },
        bullets: [
          {
            vi: 'Ngăn disconnect storm khi deploy node gateway: drain dần từng đợt và bắt client reconnect bằng exponential backoff + random jitter.',
            en: 'Prevent reconnect storms during gateway deploys: drain connections in staggered waves and enforce exponential backoff + jitter on clients.',
          },
          {
            vi: 'SSE cần tắt buffer ở reverse proxy (`X-Accel-Buffering: no` trên Nginx) và gắn `id:` để tự gửi `Last-Event-ID` khi nối lại.',
            en: 'Configure reverse proxies to disable SSE buffering (`X-Accel-Buffering: no` on Nginx) and emit `id:` headers for automatic `Last-Event-ID` replay.',
          },
          {
            vi: 'Nhớ tính giới hạn bộ nhớ & file descriptor (`ulimit -n`): 1 node gateway thường gánh khoảng 20k–50k kết nối nhàn rỗi (~4–10 KB/socket).',
            en: 'Budget memory and file descriptors (`ulimit -n`): one gateway node comfortably holds ~20k–50k idle persistent sockets (~4–10 KB/conn).',
          },
        ],
        keyInsight: {
          vi: 'Luôn hỏi câu: "Client có gửi tin nhắn lên liên tục không, hay chủ yếu chỉ nhận?" Nếu chủ yếu nhận → `REST POST + SSE` gọn nhẹ và dễ scale hơn WebSockets rất nhiều.',
          en: 'Always ask: "Do clients send high-frequency upstream messages, or mostly receive?" If mostly receive → `REST POST + SSE` beats WebSockets on simplicity and scaling.',
        },
        complexityTable: [
          {
            operation: 'Short Polling',
            average: 'Stateless HTTP',
            worst: 'High wasted QPS',
            note: { vi: 'Đơn giản nhất; hợp job thưa >10–30 s', en: 'Simplest; fits infrequent checks >10–30 s' },
          },
          {
            operation: 'Long Polling',
            average: 'Held HTTP GET',
            worst: 'Conn churn under load',
            note: { vi: 'Fallback khi proxy chặn WS/SSE', en: 'Fallback for restrictive proxies' },
          },
          {
            operation: 'SSE',
            average: '1-way HTTP/2 mux',
            worst: 'Text only (UTF-8)',
            note: { vi: 'Live comments, ticker, LLM tokens, `Last-Event-ID`', en: 'Live feeds, tickers, LLM streams, auto-reconnect' },
          },
          {
            operation: 'WebSocket',
            average: '2-way full duplex',
            worst: 'Stateful upgrade/ops',
            note: { vi: 'Chat, multiplayer game, binary framing', en: 'Chat, games, collaborative editing, binary' },
          },
        ],
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w2-q1',
        quote: {
          vi: 'Bài viết kinh điển của Brandur Leach trên Stripe Blog ví API idempotency như chiếc "máy ghi băng" (tape recorder): lưu lại kết quả lần chạy đầu và phát lại chính xác nó khi client gửi lại cùng Idempotency-Key trong vòng 24 giờ, kết hợp retry có exponential backoff và jitter.',
          en: 'Stripe’s classic engineering post on idempotency compares the pattern to a tape recorder rather than a sieve: save the outcome of the first execution and replay that exact response for retries carrying the same `Idempotency-Key` within its retention window (24h), paired with exponential backoff and jitter.',
        },
        takeaway: {
          vi: 'Đừng chỉ bảo vệ happy path — luôn nói rõ cơ chế `req_hash` mismatch (422), retry có jitter, và thời hạn lưu key (24h).',
          en: 'Go beyond happy path: specify `req_hash` mismatch errors (422), jittered retries, and bounded 24h key retention.',
        },
        sourceName: 'Stripe Engineering',
        articleTitle: 'Designing Robust and Predictable APIs with Idempotency',
        url: 'https://stripe.com/blog/idempotency',
        resourceId: 'sd-stripe-idempotency',
      },
      {
        id: 'sd-w2-q2',
        quote: {
          vi: 'Hướng dẫn Google Cloud API Design Guide ưu tiên mô hình tài nguyên (resource-oriented) dùng danh từ số nhiều, giữ lồng ghép URL nông, dùng hành động tùy biến (`:cancel`) cho chuyển trạng thái phi-CRUD và gắn mã lỗi HTTP chuẩn xác.',
          en: 'Google’s API Design Guide advocates resource-oriented endpoints built on plural nouns, shallow nesting, custom action verbs (`:cancel`) for non-CRUD state transitions, and semantically accurate HTTP status codes.',
        },
        takeaway: {
          vi: 'Một API đẹp tự giải thích được chính nó mà không cần đọc tài liệu dài dòng — điểm cộng lớn ngay ở phút thứ 8 buổi phỏng vấn.',
          en: 'A clean, idiomatic API communicates intent instantly at minute 8 of the interview before you draw a single server box.',
        },
        sourceName: 'Google Cloud',
        articleTitle: 'API Design Guide',
        url: 'https://docs.cloud.google.com/apis/design',
        resourceId: 'sd-google-api-design',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w2-mq1',
        question: {
          vi: 'Vì sao HTTP/2 đã hỗ trợ multiplexing nhiều streams nhưng HTTP/3 (QUIC) vẫn cần thiết trên mạng di động chập chờn?',
          en: 'Why was HTTP/3 (QUIC) still needed on lossy mobile networks even though HTTP/2 already multiplexed streams?',
        },
        answer: {
          vi: 'HTTP/2 chạy trên 1 kết nối TCP đơn lẻ nên khi rớt 1 gói tin, TCP dừng TOÀN BỘ streams để chờ truyền lại (TCP head-of-line blocking). HTTP/3 dùng QUIC trên UDP để mỗi stream có thứ tự độc lập.',
          en: 'HTTP/2 rides on a single TCP connection, so one dropped packet stalls EVERY stream waiting for retransmission (TCP HOL blocking). HTTP/3 runs QUIC over UDP so each stream recovers independently.',
        },
      },
      {
        id: 'sd-w2-mq2',
        question: {
          vi: 'Tại sao cursor pagination chỉ dùng `created_at < last_ts` lại bị sót dữ liệu?',
          en: 'Why can cursor pagination using only `created_at < last_ts` silently drop records?',
        },
        answer: {
          vi: 'Vì nhiều bản ghi có thể trùng chính xác cùng một timestamp; dấu `<` bỏ qua mọi bản ghi còn lại cùng millisecond đó. Phải dùng cặp `(created_at, id) < (last_ts, last_id)` để tạo thứ tự toàn phần nghiêm ngặt.',
          en: 'Multiple rows can share the exact same millisecond timestamp, so strict `<` drops the remaining ties. Pairing `(created_at, id) < (last_ts, last_id)` guarantees a strict total order.',
        },
      },
      {
        id: 'sd-w2-mq3',
        question: {
          vi: 'Tại sao Facebook Live Comments có thể ưu tiên `REST POST + SSE` thay vì mở WebSocket cho 1 triệu người xem?',
          en: 'Why can Facebook Live Comments prefer `REST POST + SSE` over WebSockets for 1M concurrent viewers?',
        },
        answer: {
          vi: 'Lưu lượng cực kỳ bất đối xứng: 1 triệu người chủ yếu chỉ ĐỌC bình luận mới (một chiều), còn số người gửi rất ít. SSE chạy trên HTTP/2 chuẩn, xuyên proxy dễ, tự reconnect với `Last-Event-ID`, còn việc gửi dùng REST POST bình thường.',
          en: 'Traffic is heavily asymmetric: 1M viewers overwhelmingly READ new comments (one-way) while few post at once. SSE rides native HTTP/2, traverses proxies cleanly, and auto-reconnects via `Last-Event-ID`, while posting uses plain REST `POST`.',
        },
      },
    ],
    resourceIds: ['sd-mdn-http', 'sd-mdn-sse', 'sd-google-api-design', 'sd-grpc-intro', 'sd-stripe-idempotency'],
  },

  // =========================================================================
  // WEEK 3 — DATABASES & DATA MODELING
  // =========================================================================
  {
    week: 3,
    phase: 1,
    prerequisites: [1],
    readMinutes: 22,
    shortLabel: { vi: 'Cơ sở dữ liệu & Mô hình hóa', en: 'Databases & Data Modeling' },
    mentalModel: {
      vi: 'Cơ sở dữ liệu không phải là cái hộp "DB" chung chung — đó là cấu trúc dữ liệu sống trên ổ đĩa quyết định mọi giới hạn tốc độ và tính đúng đắn của hệ thống. Luôn mặc định chọn SQL quan hệ (Postgres/MySQL) khi cần ACID và truy vấn linh hoạt; chỉ chuyển sang KV, Wide-Column, Search hay Geo Index khi **mẫu truy cập cụ thể** và **khối lượng đọc/ghi** chứng minh được ưu thế vượt trội.',
      en: 'A database is not a generic "DB" cylinder — it is a disk-backed data structure that governs your latency, throughput, and correctness invariants. Default to relational SQL (Postgres/MySQL) for ACID and flexible queries; step out to KV, Wide-Column, Search, or Geo Indexes only when **specific access patterns** and **measured read/write scale** justify the trade-off.',
    },
    analogy: {
      vi: 'Giống sắp xếp thư viện: B-Tree là tủ thẻ mục lục xếp ngăn nắp theo vần để tra đúng một quyển cực nhanh; LSM-Tree là chồng nhật ký ghi nối đuôi liên tục vào sổ nháp (ghi siêu tốc) rồi ban đêm mới gộp sắp xếp lại; còn Geohash là chia bản đồ thế giới thành các ô lưới mã chữ để hỏi "quanh đây có gì?" bằng tiền tố chuỗi.',
      en: 'Like a library: a B-Tree is a neatly sorted card catalog built for instant point lookups; an LSM-Tree is a fast append-only notepad merged neatly overnight (compaction); and a Geohash folds a 2D map into 1D grid prefixes so ordinary indexes can answer "what’s nearby?".',
    },
    diagramCaption: {
      vi: 'So sánh đường đọc/ghi của SQL vs NoSQL và cấu trúc lưu trữ B-Tree (cập nhật tại chỗ theo page) vs LSM-Tree (WAL + MemTable + SSTable compaction).',
      en: 'SQL vs NoSQL workload fit alongside B-Tree (in-place page updates) vs LSM-Tree (WAL + MemTable + SSTable compaction) read/write paths.',
    },
    whenToUse: [
      {
        signal: { vi: 'Sổ cái ngân hàng, đặt vé, tồn kho, cần giao dịch ACID đa dòng', en: 'Financial ledgers, bookings, inventory needing ACID' },
        pattern: 'Relational SQL (Postgres / MySQL)',
        complexity: 'B-Tree + MVCC',
        why: {
          vi: 'Khóa ngoại, ràng buộc UNIQUE và transaction đảm bảo đúng đắn mà không phải tự viết khóa phân tán.',
          en: 'Constraints, foreign keys, and ACID transactions enforce invariants cleanly without brittle app-side locking.',
        },
      },
      {
        signal: { vi: 'Lưu tin nhắn chat, log, IoT time-series (>50k writes/s)', en: 'Chat history, logs, IoT time-series (>50k writes/s)' },
        pattern: 'Wide-Column (Cassandra / ScyllaDB)',
        complexity: 'LSM-Tree append-only',
        why: {
          vi: 'Ghi tuần tự vào WAL + MemTable cực nhanh, quét theo `(partition_key, time DESC)` rất hiệu quả.',
          en: 'Sequential WAL + MemTable writes absorb huge throughput with fast time-ordered partition scans.',
        },
      },
      {
        signal: { vi: 'Quy mô hàng trăm TB nhưng mẫu truy vấn cực rõ và ổn định', en: 'Massive scale with rigid, well-known access patterns' },
        pattern: 'DynamoDB / KV Partition + Sort Key',
        complexity: 'O(1) PK seek, no joins',
        why: {
          vi: 'Thiết kế ngược từ truy vấn với PK cardinality cao giúp phân tán tải đều và độ trễ ổn định.',
          en: 'Access-pattern-first key modeling with high-cardinality PKs yields predictable single-digit-ms latency.',
        },
      },
      {
        signal: { vi: 'Tìm quán ăn / tài xế trong bán kính R km quanh (lat, lng)', en: 'Nearby places or drivers within radius R of (lat, lng)' },
        pattern: 'Geohash / Quadtree / H3 + Haversine',
        complexity: '9-cell / 6-hex scan',
        why: {
          vi: 'Nén tọa độ 2D thành khóa 1D có thể đánh index, tránh quét toàn bảng trên cột `lat` và `lng` riêng lẻ.',
          en: 'Maps 2D coordinates to indexable 1D cells, avoiding expensive dual-range scans across millions of rows.',
        },
      },
    ],
    coreTemplate: {
      title: { vi: 'Mẫu Schema chuẩn + Composite Index (ESR) + Geohash 9 ô', en: 'Schema + Composite Index (ESR) + 9-Cell Geohash Template' },
      code: `-- 1. Relational Schema with bidirectional composite indexes & time-ordered BIGINT IDs
CREATE TABLE follows (
  follower_id BIGINT NOT NULL,
  followee_id BIGINT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followee_id)      -- "who do I follow?"
);
CREATE INDEX idx_follows_rev ON follows (followee_id, follower_id); -- "who follows me?"

-- 2. Composite Covering Index (Equality -> Sort/Range -> INCLUDE payload)
CREATE INDEX idx_orders_lookup
  ON orders (user_id, status, created_at DESC)
  INCLUDE (id, total_cents);  -- Index-Only Scan!

-- 3. DynamoDB Wide-Row / Item Collection Key Pattern
-- PK="CUST#u42"  SK="PROFILE"                     -> Profile
-- PK="CUST#u42"  SK="ORDER#2027-03-15T10:00#o99" -> Orders newest-first (ScanIndexForward=false)
-- GSI1PK="STATUS#PENDING#<0..9>"  GSI1SK="<ts>"  -> Write-sharded fulfillment queue

-- 4. Geohash nearby lookup (always query center + 8 adjacent neighbors!)
-- cells = [geohash(lat, lng, 6)] + neighbors(center)
-- SELECT id, name, lat, lng FROM businesses WHERE geohash_6 = ANY($1);`,
    },
    dryRun: {
      input: 'Query: Find top 20 coffee shops within 2 km of (10.7769, 106.7009) across 200M global places',
      steps: [
        {
          vi: 'Naive SQL `WHERE lat BETWEEN ... AND lng BETWEEN ...` quét giao của 2 index rất lớn → tốn hàng trăm ms đến vài giây dưới tải 25k QPS.',
          en: 'Naive SQL `WHERE lat BETWEEN ... AND lng BETWEEN ...` intersects huge index ranges → degrades to hundreds of ms under 25k QPS.',
        },
        {
          vi: 'Đổi `(lat, lng)` sang Geohash độ chính xác 6 (~1.2 × 0.6 km) và lấy thêm 8 ô lân cận để xử lý trọn vẹn các quán nằm sát đường biên ô.',
          en: 'Encode `(lat, lng)` to Geohash precision 6 (~1.2 × 0.6 km) and add its 8 adjacent neighbors to prevent border blind spots.',
        },
        {
          vi: 'Tra Redis cache `geohash_cell -> [business_ids]` cho cả 9 ô (đa số trúng cache vì hàng nghìn user ở trung tâm dùng chung đúng 9 khóa ô đó!).',
          en: 'Check Redis cache `geohash_cell -> [business_ids]` for all 9 cells (high hit rate because nearby users share the same discrete cell keys!).',
        },
        {
          vi: 'Với các ô miss, quét composite B-Tree index `(geohash_6, business_id)` trên Read Replica Postgres (chỉ vài chục ms hoặc <5 ms nhờ RAM warm).',
          en: 'On cell misses, query the compact `(geohash_6, business_id)` index on a Postgres Read Replica (~3.2 GB index fits easily in RAM).',
        },
        {
          vi: 'Gộp tập ứng viên, tính khoảng cách Haversine chính xác trong bộ nhớ app, lọc `<= 2 km`, sắp xếp và nạp chi tiết quán từ cache `businessId -> JSON`.',
          en: 'Merge candidates, compute exact Haversine distances in app memory, filter `<= 2 km`, sort, and hydrate details from `businessId -> JSON` cache.',
        },
      ],
      output: 'p99 < 25 ms nearby search across 200M businesses with >90% cache hit ratio',
    },
    pitfalls: [
      {
        vi: 'Chọn NoSQL ngay từ đầu cho bài toán tài chính/booking rồi tự viết lại giao dịch và khóa phân tán đầy lỗi ở tầng ứng dụng.',
        en: 'Picking NoSQL prematurely for ledgers or bookings and painfully re-implementing fragile transactions in application code.',
      },
      {
        vi: 'Đặt cột điều kiện khoảng (`created_at >= ?`) đứng TRƯỚC cột so sánh bằng (`status = ?`) trong composite index, làm mất khả năng quét liên tiếp.',
        en: 'Putting a range column (`created_at >= ?`) BEFORE an equality column (`status = ?`) in a composite index, shattering contiguous leaf scans.',
      },
      {
        vi: 'Tin rằng `REPEATABLE READ` (Snapshot Isolation) chặn được Write Skew — thực tế nó không chặn được nếu hai transaction sửa hai dòng khác nhau cùng vi phạm invariant.',
        en: 'Assuming Snapshot Isolation / Repeatable Read prevents Write Skew — concurrent transactions updating disjoint rows still break cross-row invariants.',
      },
      {
        vi: 'Dùng tọa độ số thực `(lat, lng)` làm key cache cho tìm kiếm lân cận (tỷ lệ cache hit gần bằng 0%) hoặc chỉ hỏi đúng 1 ô Geohash mà quên 8 ô viền.',
        en: 'Caching raw floating-point `(lat, lng)` (near-0% hit rate) or querying only a single Geohash cell without its 8 neighbors.',
      },
      {
        vi: 'Dùng UUIDv4 ngẫu nhiên làm Clustered PK trên bảng ghi liên tục, gây phân mảnh page B-Tree nặng và tụt IOPS (hãy dùng Snowflake 64-bit / UUIDv7).',
        en: 'Using random UUIDv4 as a clustered primary key on high-insert tables, triggering B-Tree page splits and write amplification (prefer Snowflake/UUIDv7).',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w3-btree-lsm',
        title: {
          vi: 'Bên trong Engine: B-Tree vs LSM-Tree & Composite Indexes',
          en: 'Under the Hood: B-Tree vs LSM-Tree & Composite Indexes',
        },
        explanation: {
          vi: 'Postgres và MySQL InnoDB lưu dữ liệu theo **B-Tree** gồm các trang cố định (4–16 KB) cập nhật tại chỗ: đọc/quét khoảng cực ổn định chỉ qua 3–4 bước nhảy page, nhưng ghi ngẫu nhiên tốn nhiều thao tác seek/page split. Ngược lại, Cassandra, ScyllaDB và RocksDB dùng **LSM-Tree**: mọi lệnh ghi nối đuôi tuần tự vào Write-Ahead Log và MemTable trên RAM (nhanh gấp hàng chục lần khi ghi ồ ạt), rồi flush thành các tệp SSTable bất biến được gộp nền (compaction). Hiểu hai cấu trúc này giải thích trực tiếp vì sao chat/time-series chuộng LSM còn OLTP chuộng B-Tree.',
          en: 'Postgres and MySQL InnoDB organize data in **B-Trees** of fixed 4–16 KB pages updated in place: reads and range scans hit a predictable 3–4 page hops, while random writes cause page splits and write amplification. By contrast, Cassandra, ScyllaDB, and RocksDB run **LSM-Trees**: writes append sequentially to a WAL and in-memory MemTable (huge write throughput), then flush into immutable SSTables merged by background compaction. This single distinction explains why chat/telemetry favors LSM while classic OLTP favors B-Trees.',
        },
        bullets: [
          {
            vi: 'B-Tree Composite Index tuân thủ **Leftmost Prefix**: index `(a, b, c)` phục vụ `a`, `(a, b)`, `(a, b, c)` nhưng vô dụng với query chỉ lọc `b` hoặc `c`.',
            en: 'Composite B-Trees follow **Leftmost Prefix**: `(a, b, c)` serves `a`, `(a, b)`, `(a, b, c)` but cannot seek efficiently on `b` or `c` alone.',
          },
          {
            vi: 'Quy tắc xếp cột tối ưu: Equality (`=`) trước → Sort/Range (`ORDER BY`, `>=`, `<`) sau → cột chỉ trả về đưa vào `INCLUDE` (Covering Index).',
            en: 'Column ordering rule: Equality (`=`) first → Sort/Range (`ORDER BY`, `>=`, `<`) next → extra projection columns in `INCLUDE` (Covering Index).',
          },
          {
            vi: 'Chi phí ẩn của LSM-Tree: compaction CPU/disk có thể gây spike tail latency, đọc miss quét nhiều SSTable (giảm nhờ Bloom filter), và tombstone từ thao tác DELETE làm chậm quét vùng.',
            en: 'LSM-Tree hidden taxes: background compaction I/O spikes, multi-SSTable read amplification (mitigated by Bloom filters), and DELETE tombstones slowing scans.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi index phụ tăng tốc đọc nhưng làm chậm MỌI lệnh ghi vì DB phải cập nhật tất cả các cây index — hãy chỉ đánh index khớp đúng truy vấn thật.',
          en: 'Every secondary index speeds up reads while slowing down EVERY write — index strictly for measured query paths.',
        },
        complexityTable: [
          {
            operation: 'B-Tree (Postgres/MySQL)',
            average: 'Read: 3–4 hops',
            worst: 'Random writes split pages',
            note: { vi: 'Đọc ổn định, update tại chỗ, OLTP', en: 'Predictable read p99, in-place updates, OLTP' },
          },
          {
            operation: 'LSM-Tree (Scylla/RocksDB)',
            average: 'Write: seq append',
            worst: 'Compaction + tombstones',
            note: { vi: 'Ghi cực nhanh, nén tốt, time-series/chat', en: 'Massive write throughput, great compression' },
          },
        ],
      },
      {
        id: 'sd-w3-isolation',
        title: {
          vi: 'Các mức cô lập Transaction (Isolation) & Bẫy Write Skew',
          en: 'Transaction Isolation Levels & the Write Skew Trap',
        },
        explanation: {
          vi: 'Hai transaction chạy song song có thể tạo ra 4 bất thường kinh điển: Dirty Read (đọc dữ liệu chưa commit), Non-Repeatable Read (đọc lại cùng dòng thấy giá trị mới), Phantom Read (truy vấn khoảng thấy dòng mới thêm/xóa), và Write Skew (hai transaction đọc chung điều kiện nhưng ghi hai dòng KHÁC nhau làm vỡ quy tắc toàn cục). Lưu ý rằng PostgreSQL mặc định là `READ COMMITTED`, còn MySQL InnoDB mặc định là `REPEATABLE READ` — không phải lúc nào cũng tự bảo vệ khỏi mất cập nhật hay Write Skew.',
          en: 'Concurrent transactions expose four classic anomalies: Dirty Reads (uncommitted data), Non-Repeatable Reads (a row changes mid-tx), Phantom Reads (new rows match a range query), and Write Skew (two transactions inspect the same premise and update DISJOINT rows, violating an invariant). Always remember defaults differ: PostgreSQL defaults to `READ COMMITTED`, while MySQL InnoDB defaults to `REPEATABLE READ` — and neither automatically guarantees zero anomalies under arbitrary logic.',
        },
        bullets: [
          {
            vi: 'Cập nhật số dư/tồn kho đơn giản: ưu tiên 1 câu SQL nguyên tử `UPDATE stock SET qty = qty - 1 WHERE sku = $1 AND qty >= 1` thay vì đọc lên app rồi ghi lại.',
            en: 'Simple balance/stock guards: prefer single atomic SQL `UPDATE stock SET qty = qty - 1 WHERE sku = $1 AND qty >= 1` over read-modify-write in app code.',
          },
          {
            vi: 'Chặn Write Skew / double-booking: dùng `UNIQUE`/exclusion constraint, khóa dòng cha (`SELECT ... FOR UPDATE`), hoặc bật `SERIALIZABLE` kèm vòng lặp retry khi gặp mã lỗi `40001`.',
            en: 'Prevent Write Skew / double-booking: enforce `UNIQUE`/exclusion constraints, lock a parent anchor row (`FOR UPDATE`), or run `SERIALIZABLE` with `40001` retries.',
          },
          {
            vi: 'Chặn deadlock khi khóa 2 tài khoản (`A -> B` vs `B -> A`): luôn khóa các ID theo thứ tự tăng dần (`min(A,B)` trước `max(A,B)`).',
            en: 'Eliminate pairwise deadlocks (`A -> B` vs `B -> A`): always acquire row locks in deterministic ascending ID order.',
          },
        ],
        keyInsight: {
          vi: 'MVCC giúp người đọc không chặn người ghi, nhưng hai người ghi đồng thời vẫn va chạm hoặc tạo Write Skew — luôn ép invariant ở tầng DB.',
          en: 'MVCC lets readers never block writers, yet concurrent writers still collide or trigger Write Skew — enforce critical invariants inside the DB.',
        },
      },
      {
        id: 'sd-w3-access-pattern',
        title: {
          vi: 'Mô hình hóa ngược từ mẫu truy cập (DynamoDB & Wide-Column)',
          en: 'Access-Pattern-First Key Design (DynamoDB & Wide-Column)',
        },
        explanation: {
          vi: 'Khác với SQL cho phép chuẩn hóa dữ liệu rồi thoải mái `JOIN` sau, cơ sở dữ liệu Key-Value và Wide-Column bắt bạn **liệt kê mọi câu truy vấn ngay từ đầu**. Khóa phân vùng (Partition Key `PK`) quyết định dữ liệu nằm trên máy chủ nào nên bắt buộc phải có độ phân tán cao (high cardinality); khóa sắp xếp (Sort Key `SK`) xếp dữ liệu liên tiếp bên trong cùng phân vùng để phục vụ quét tiền tố và thứ tự thời gian trong đúng 1 network hop.',
          en: 'Unlike SQL — where you normalize tables first and invent joins later — Key-Value and Wide-Column stores demand **listing every access pattern upfront**. The Partition Key (`PK`) decides which physical shard stores the row and must carry high cardinality to prevent hot partitions; the Sort Key (`SK`) orders rows contiguously inside that partition for single-hop prefix and chronological scans.',
        },
        bullets: [
          {
            vi: 'Tránh PK cardinality thấp như `status = PENDING` hoặc `country = US` vì 100% tải ghi sẽ đè nát đúng 1 shard (write sharding `<0..9>` giúp dàn đều tải).',
            en: 'Avoid low-cardinality PKs like `status = PENDING` that hammer a single shard; append random shard suffixes (`0..9`) to fan out hot writes.',
          },
          {
            vi: 'Bài học thực chiến từ Discord: thêm time `bucket` (vd 10 ngày) vào partition key `((channel_id, bucket), message_id)` để không một kênh chat nào tạo phân vùng phình vô hạn.',
            en: 'Discord’s production lesson: compound the partition key with a time bucket `((channel_id, bucket), message_id)` so active channels never grow unbounded partitions.',
          },
          {
            vi: 'Nhớ chi phí nhân bản dữ liệu & eventual consistency của GSI: mỗi thay đổi ở bảng gốc đồng bộ bất đồng bộ sang GSI.',
            en: 'Remember GSI trade-offs: extra write/storage amplification plus eventual consistency lag relative to the base table.',
          },
        ],
        keyInsight: {
          vi: 'Trong hệ thống NoSQL, "Partition Key chọn sai là phải migrate lại cả cụm" — hãy luôn kiểm tra độ phân tán (skew) trên cả kênh/user VIP.',
          en: 'In NoSQL, a bad Partition Key forces painful migrations — always stress-test your key design against viral/celebrity skew.',
        },
      },
      {
        id: 'sd-w3-geo',
        title: {
          vi: 'Chỉ mục không gian (Geospatial): Geohash vs Quadtree vs H3',
          en: 'Geospatial Indexing: Geohash vs Quadtree vs H3',
        },
        explanation: {
          vi: 'Các ứng dụng bản đồ và gọi xe (Yelp, Grab, Uber) đều cần tìm thực thể gần tọa độ `(lat, lng)`. Hai giải pháp kinh điển nhất là **Geohash** (nén 2D thành chuỗi Base32 dùng trực tiếp được trên SQL/Redis/DynamoDB) và **Quadtree** (cây bộ nhớ tự chia nhỏ các ô đông dân như quận trung tâm). Với bài toán có mật độ điểm thay đổi chậm (Yelp — 200M quán ăn), cả hai đều vừa gọn trên RAM; với tài xế di chuyển cập nhật mỗi 4 giây (Uber), Geohash/H3/Redis GEO vượt trội nhờ chi phí cập nhật O(1) không phải tái cân bằng cây.',
          en: 'Location apps (Yelp, Uber, DoorDash) need fast radius queries around `(lat, lng)`. The two classic foundations are **Geohash** (folds 2D into a Base32 string that works natively inside SQL/Redis/DynamoDB) and **Quadtree** (in-memory tree subdividing dense downtown cells automatically). For static places (Yelp — 200M POIs), both fit comfortably in RAM; for moving drivers pinging every 4 seconds (Uber), static-grid Geohash/H3/Redis GEO wins via O(1) cell updates without tree rebalancing locks.',
        },
        bullets: [
          {
            vi: 'Luôn truy vấn ô trung tâm + các ô lân cận (9 ô cho Geohash hình chữ nhật, 6 ô cho H3 lục giác) để không bỏ sót quán cách 20m bên kia vạch biên.',
            en: 'Always query center + neighbor cells (9 for rectangular Geohash, 6 for hexagonal H3) so points just across a grid edge are never missed.',
          },
          {
            vi: 'Chọn độ dài tiền tố Geohash động theo bán kính tìm kiếm: 500 m → len 6 (~1.2×0.6 km), 5 km → len 5 (~4.9×4.9 km), 20 km → len 4.',
            en: 'Pick Geohash precision dynamically from search radius: 500 m → len 6, 5 km → len 5, 20 km → len 4.',
          },
          {
            vi: 'Tách 2 tầng cache cho Yelp: `geohash_cell -> [business_ids]` và `business_id -> detail_json` để sửa giờ mở cửa 1 quán không xóa cache cả khu phố.',
            en: 'Split caches for Yelp: `geohash_cell -> [business_ids]` and `business_id -> detail_json` so editing one shop never invalidates the whole neighborhood.',
          },
        ],
        keyInsight: {
          vi: 'Static POIs (Yelp) → Read-replica Geohash / Quadtree + 2-tier cache. Moving objects (Uber) → H3 / Geohash in Redis / volatile in-memory shards.',
          en: 'Static POIs (Yelp) → Geohash/Quadtree on read replicas + 2-tier cache. Moving vehicles (Uber) → H3/Geohash in volatile in-memory shards.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w3-q1',
        quote: {
          vi: 'Discord kể lại hành trình mở rộng lên hàng nghìn tỷ tin nhắn: chuyển từ 177 node Cassandra sang 72 node ScyllaDB (C++, không còn JVM GC pauses) giảm p99 đọc từ 40–125 ms xuống ~15 ms, đồng thời đặt tầng Rust data services phía trước để gộp request trùng (request coalescing) trên các kênh chat quá nóng.',
          en: 'Discord’s engineering case study on storing trillions of messages highlights two lessons: migrating from 177 Cassandra nodes to 72 ScyllaDB nodes eliminated JVM GC pauses (dropping p99 reads from 40–125 ms to ~15 ms), while a Rust data-services layer coalesced concurrent reads to shield hot partitions upstream.',
        },
        takeaway: {
          vi: 'Khi kênh/partition quá nóng, đổi DB nhanh hơn thôi chưa đủ — bạn cần thêm tầng request coalescing / caching phía trước DB.',
          en: 'A faster database alone cannot stop hot partitions — pair it with upstream request coalescing and caching.',
        },
        sourceName: 'Discord Engineering',
        articleTitle: 'How Discord Stores Trillions of Messages',
        url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages',
        resourceId: 'sd-discord-messages',
      },
      {
        id: 'sd-w3-q2',
        quote: {
          vi: 'Use The Index, Luke giải thích vì sao thứ tự cột trong composite B-Tree index quyết định tốc độ: DB sắp xếp nút lá từ trái sang phải theo đúng thứ tự định nghĩa, nên bỏ qua cột đầu tiên (leftmost prefix) khiến cây mất khả năng seek trực tiếp.',
          en: 'Use The Index, Luke demonstrates that composite B-Tree leaf nodes are ordered lexicographically from the leftmost column onward — skipping the leading column disables contiguous tree seeks and forces broad scans.',
        },
        takeaway: {
          vi: 'Luôn kiểm tra mệnh đề `WHERE` và `ORDER BY` của truy vấn thật trước khi chốt thứ tự cột index.',
          en: 'Always verify the actual `WHERE` and `ORDER BY` clauses before picking composite index column order.',
        },
        sourceName: 'Use The Index, Luke',
        articleTitle: 'Concatenated / Composite Indexes Explained',
        url: 'https://use-the-index-luke.com/',
        resourceId: 'sd-use-the-index',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w3-mq1',
        question: {
          vi: 'Với composite index `(user_id, created_at, status)`, truy vấn `WHERE user_id = 5 AND status = "PAID"` có tận dụng tốt cả 3 cột không?',
          en: 'With composite index `(user_id, created_at, status)`, does `WHERE user_id = 5 AND status = "PAID"` seek cleanly across all three columns?',
        },
        answer: {
          vi: 'Không! Nó chỉ seek được bằng `user_id = 5`, sau đó phải quét lọc mọi `status` vì thiếu cột giữa `created_at`. Đổi thứ tự thành `(user_id, status, created_at)` để tận dụng trọn vẹn cột bằng trước.',
          en: 'No — it seeks only on `user_id = 5`, then scans/filters all timestamps because `created_at` sits in the middle. Reorder to `(user_id, status, created_at)` (equality before range).',
        },
      },
      {
        id: 'sd-w3-mq2',
        question: {
          vi: 'Tại sao Yelp không nên cache kết quả tìm kiếm bằng key `(lat, lng, radius)` nguyên bản?',
          en: 'Why should Yelp avoid caching nearby search results under raw `(lat, lng, radius)` keys?',
        },
        answer: {
          vi: 'Số thực GPS có độ chính xác vô hạn: hai người đứng cách nhau 5 mét vẫn ra 2 key khác nhau, khiến tỷ lệ cache hit gần 0%. Phải lượng tử hóa tọa độ về ô Geohash rồi cache theo cell ID.',
          en: 'Floating-point GPS coords differ for users standing 5 meters apart, driving cache hit rate near 0%. Quantize coordinates into discrete Geohash cells first.',
        },
      },
      {
        id: 'sd-w3-mq3',
        question: {
          vi: 'Cho 1 ví dụ ngắn về Write Skew mà Snapshot Isolation / Repeatable Read không tự chặn được.',
          en: 'Give a brief example of Write Skew that Snapshot Isolation / Repeatable Read fails to prevent.',
        },
        answer: {
          vi: 'Quy tắc "luôn còn ít nhất 1 bác sĩ trực". Hiện có Alice và Bob (tổng = 2). Cả hai transaction cùng đọc thấy `count = 2`, rồi T1 đặt Alice nghỉ và T2 đặt Bob nghỉ (2 dòng khác nhau) — cả hai cùng commit và còn 0 bác sĩ trực!',
          en: 'Rule: "at least 1 doctor stays on call." Both Alice and Bob are on call (count=2). Both transactions read count=2 simultaneously; T1 updates Alice off-call and T2 updates Bob off-call (disjoint rows) — both commit, leaving 0 doctors!',
        },
      },
    ],
    resourceIds: ['sd-ddia', 'sd-postgres-indexes', 'sd-postgres-isolation', 'sd-use-the-index', 'sd-dynamodb-modeling', 'sd-discord-messages'],
  },

  // =========================================================================
  // WEEK 4 — SCALING THE STATELESS TIER
  // =========================================================================
  {
    week: 4,
    phase: 1,
    prerequisites: [2],
    readMinutes: 19,
    shortLabel: { vi: 'Mở rộng tầng Stateless', en: 'Scaling the Stateless Tier' },
    mentalModel: {
      vi: 'Bí quyết mở rộng tầng web từ 1 server lên 1,000 server nằm ở một quy tắc tối giản: **tách sạch trạng thái (state) ra khỏi tiến trình ứng dụng**. Khi app server trở thành "gia súc thay thế được" (stateless cattle) — sessions ở Redis/JWT, file media ở S3 + CDN, tác vụ nền ở queue — bạn có thể đặt Load Balancer phía trước, scale ngang tự động, deploy không gián đoạn và chịu lỗi cả một Availability Zone dễ dàng.',
      en: 'Scaling the web tier from 1 server to 1,000 hinges on one discipline: **strip every ounce of state out of app processes**. Once app nodes are interchangeable stateless instances — sessions in Redis/JWT, binary files in S3 + CDN, background jobs on queues — Load Balancers, autoscaling, zero-downtime deploys, and AZ failover all fall into place effortlessly.',
    },
    analogy: {
      vi: 'Giống quầy thu ngân siêu thị: mọi thu ngân đều truy cập chung một hệ thống hóa đơn trung tâm (Redis/DB) nên khách hàng xếp hàng ở quầy nào cũng được. Nếu mỗi thu ngân tự ghi sổ riêng vào túi áo (stateful session), hễ quầy đó nghỉ giải lao là khách hàng mất sạch giỏ hàng!',
      en: 'Like supermarket checkout lanes: every cashier talks to one shared inventory/POS backend (Redis/DB), so any lane can serve any shopper. If each cashier kept receipts in their own pocket (in-memory sessions), closing one lane wipes out every customer in line.',
    },
    diagramCaption: {
      vi: 'Kiến trúc tầng stateless hoàn chỉnh: Client → CDN Edge (media tĩnh) & L4/L7 Load Balancer → Cụm App Server stateless → Shared Session Store (Redis) + Object Storage (S3).',
      en: 'Stateless tier blueprint: Client → CDN Edge (static/media) & L4/L7 Load Balancer → Stateless App Pool → Shared Session Store (Redis) + Object Storage (S3).',
    },
    whenToUse: [
      {
        signal: { vi: 'Cần mở rộng vượt trần 1 máy chủ hoặc loại bỏ SPOF khi deploy', en: 'Scaling beyond one box or removing single-node deploy downtime' },
        pattern: 'Stateless Pool + Shared Redis / JWT',
        complexity: 'Linear horizontal scale',
        why: {
          vi: 'Bất kỳ pod nào cũng xử lý được mọi request; crash hoặc rollout không làm rớt đăng nhập người dùng.',
          en: 'Any node handles any request identically; crashes and rolling deploys never drop user sessions.',
        },
      },
      {
        signal: { vi: 'Cần định tuyến theo URL/host, chấm dứt TLS, hoặc cân bằng gRPC', en: 'Path/host routing, TLS termination, or per-RPC gRPC balancing' },
        pattern: 'L7 Load Balancer + `/readyz` Drain',
        complexity: 'L4 front + L7 Envoy/ALB',
        why: {
          vi: 'L4 gánh gói TCP siêu lớn phía trước; L7 hiểu HTTP/HTTP2 để route thông minh và eject pod lỗi.',
          en: 'L4 absorbs massive raw packet scale; L7 inspects HTTP/gRPC for smart routing and health ejection.',
        },
      },
      {
        signal: { vi: 'File tĩnh/ảnh/video làm nghẽn băng thông origin và TTFB xa chậm', en: 'Static/media egress saturating origin or hurting global TTFB' },
        pattern: 'CDN + `Cache-Control` + Content Hash',
        complexity: '90–98% origin offload',
        why: {
          vi: 'Đưa byte ra cạnh người dùng (<30 ms) với chi phí egress rẻ hơn nhiều so với kéo thẳng từ origin/S3.',
          en: 'Serves bytes from edge PoPs (<30 ms) while slashing origin egress by 10×–20×.',
        },
      },
      {
        signal: { vi: 'Người dùng upload ảnh/video lớn (5–500 MB) gây nghẽn RAM/NIC app', en: 'Large user uploads (5–500 MB) choking app RAM and NICs' },
        pattern: 'Presigned URL Direct Upload + Async Queue',
        complexity: 'Control/Data plane split',
        why: {
          vi: 'App chỉ phát JSON URL ký tạm (~500 B); byte nhị phân chảy thẳng từ client → S3 và xử lý nền qua sự kiện S3.',
          en: 'API serves tiny signed JSON while raw bytes stream straight client → S3 and trigger async workers.',
        },
      },
    ],
    coreTemplate: {
      title: { vi: 'Checklist Stateless Tier: Presigned URL + Cache-Control + Health Probes', en: 'Stateless Tier Blueprint: Presigned URL + Cache-Control + Probes' },
      code: `# 1. Presigned Direct Upload (Keep binary bytes OUT of stateless app tier!)
POST /v1/photos/upload-url -> API validates auth/size/mime, writes status='PENDING'
                           -> returns short-lived S3 PUT URL (expires 300s)
Client: PUT <presigned_url> directly to S3 staging bucket
S3 Event Notification -> SQS Queue -> Worker validates magic bytes, strips EXIF,
                                      creates WebP variants (sm/md/lg), sets status='READY'

# 2. HTTP Caching Matrix
# JS/CSS (hashed) : Cache-Control: public, max-age=31536000, immutable
# HTML entrypoint : Cache-Control: no-cache  (always revalidate chunk hashes!)
# Public API JSON : Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600
# Auth / Balance  : Cache-Control: private, no-store

# 3. Kubernetes / LB Probes
# GET /healthz (liveness)  -> local process event loop OK? (NEVER query DB here!)
# GET /readyz  (readiness) -> DB/Redis pool warm AND not draining SIGTERM?`,
    },
    dryRun: {
      input: 'User uploads a 12 MB travel photo and 10,000 global followers open it within 1 minute',
      steps: [
        {
          vi: 'Upload Control Plane: Mobile gọi `POST /v1/photos/upload-url` (~500 B JSON) qua API Gateway (đã verify JWT + rate limit). App server ghi dòng `PENDING` vào Postgres và trả Presigned S3 URL hết hạn sau 5 phút.',
          en: 'Upload Control Plane: Mobile sends a ~500 B JSON `POST /v1/photos/upload-url` via the API Gateway (JWT + rate-limit verified). App writes a `PENDING` row and returns a 5-min presigned S3 PUT URL.',
        },
        {
          vi: 'Upload Data Plane: Mobile đẩy thẳng 12 MB nhị phân lên S3 staging bucket — cụm API server không tốn một byte RAM hay băng thông tải ảnh nào!',
          en: 'Upload Data Plane: Mobile streams 12 MB straight to S3 staging — stateless API servers buffer zero image bytes.',
        },
        {
          vi: 'Async Processing: S3 phát sự kiện `ObjectCreated` vào SQS. Resize Worker kiểm tra magic bytes thật, xóa EXIF GPS nhạy cảm, xuất 3 bản WebP (`150px`, `720px`, `1920px`), đẩy sang bucket công khai và cập nhật `READY`.',
          en: 'Async Processing: S3 emits `ObjectCreated` to SQS. A worker verifies real magic bytes, strips sensitive EXIF GPS tags, transcodes 3 WebP variants, writes to the public bucket, and flips DB status to `READY`.',
        },
        {
          vi: 'View Path: 10,000 followers xin metadata ảnh (lấy từ Redis cache) nhận về URL CDN bất biến `cdn.app.io/ph/{id}_lg.webp` kèm header `immutable`.',
          en: 'View Path: 10,000 followers fetch photo metadata (cached in Redis) receiving immutable CDN URLs `cdn.app.io/ph/{id}_lg.webp`.',
        },
        {
          vi: '95–99% lượt tải ảnh được CDN PoP gần nhất trả về trong ~20 ms; Origin Shield gom các miss đồng thời để S3 chỉ phục vụ đúng vài request thay vì 10,000.',
          en: 'Edge CDN PoPs serve 95–99% of views in ~20 ms; Origin Shield collapses concurrent misses so S3 serves a handful of fetches instead of 10,000.',
        },
      ],
      output: 'Zero API-server memory/NIC saturation on 12 MB uploads + ~20 ms global photo viewing via CDN',
    },
    pitfalls: [
      {
        vi: 'Kiểm tra kết nối Postgres bên trong Liveness probe (`/healthz`): khi DB chập chờn 5 giây, orchestrator khởi động lại TOÀN BỘ 50 app pod khỏe mạnh, biến lỗi nhỏ thành outage dây chuyền.',
        en: 'Checking Postgres inside the Liveness probe (`/healthz`): a 5-second DB hiccup restarts all 50 healthy app pods at once, creating a cascading outage.',
      },
      {
        vi: 'Để API server proxy trực tiếp file upload 20 MB rồi mới đẩy sang S3: nhân đôi băng thông, kẹt worker thread và OOM dưới tải spike.',
        en: 'Proxying 20 MB file uploads through API servers before S3: doubles egress/ingress cost, stalls worker threads, and risks OOM spikes.',
      },
      {
        vi: 'Cache `index.html` với `max-age=31536000` hoặc gắn `Vary: Cookie` / `Vary: User-Agent` trên CDN (gây kẹt bản cũ hoặc sập cache hit xuống 0%).',
        en: 'Caching `index.html` for a year (stuck deploys) or adding `Vary: Cookie` / `User-Agent` (collapsing CDN hit rate to ~0%).',
      },
      {
        vi: 'Nhầm `Cache-Control: no-cache` (được lưu nhưng phải revalidate) với `no-store` (cấm lưu tuyệt đối) cho dữ liệu tài chính/nhạy cảm.',
        en: 'Confusing `no-cache` (stores and revalidates) with `no-store` (never caches anywhere) on sensitive financial or PII payloads.',
      },
      {
        vi: 'Tăng `maxReplicas: 200` cho web pods mà không có PgBouncer / giới hạn pool DB — 200 pods × 20 kết nối = 4,000 connections đánh sập Postgres!',
        en: 'Setting `maxReplicas: 200` without connection pooling (PgBouncer) — 200 pods × 20 conns opens 4,000 connections and melts Postgres.',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w4-lb-health',
        title: {
          vi: 'Cân bằng tải L4 vs L7, Thuật toán phân phối & Graceful Shutdown',
          en: 'L4 vs L7 Load Balancing, Algorithms & Graceful Shutdown',
        },
        explanation: {
          vi: 'Kiến trúc cloud chuẩn thường xếp hai tầng Load Balancer: **L4 LB** ở ngoài cùng chuyển tiếp TCP/UDP cực nhanh (hàng triệu gói tin/s, giữ IP nguồn) và **L7 LB** phía sau (Nginx/Envoy/ALB) lo giải mã TLS, định tuyến theo URL/header (`/api` vs `/ws`) và cân bằng từng RPC gRPC. Khi chọn thuật toán, `Round Robin` chỉ ổn khi mọi server đồng cấu hình và request nhanh đều nhau; hễ có tác vụ dài hoặc kết nối WebSocket hãy đổi sang `Least Connections` hoặc `Power of Two Choices (P2C)`.',
          en: 'Production cloud stacks often layer two load balancers: an outer **L4 LB** forwarding raw TCP/UDP packets at massive scale, feeding an inner **L7 LB** (Nginx/Envoy/ALB) that terminates TLS, routes by URL/headers (`/api` vs `/ws`), and balances gRPC per RPC. `Round Robin` assumes identical servers and uniform request times; whenever request durations vary or sockets stay open, switch to `Least Connections` or `Power of Two Choices (P2C)`.',
        },
        bullets: [
          {
            vi: 'Tách rõ `/healthz` (process sống? → restart) và `/readyz` (sẵn sàng nhận tải? → đưa vào/rút khỏi LB).',
            en: 'Keep `/healthz` (restart container?) strictly local and put dependency readiness + drain state in `/readyz` (stop routing traffic?).',
          },
          {
            vi: 'Quy trình tắt mềm (SIGTERM drain): đánh dấu `/readyz` fail → chờ ~5s để LB cập nhật → hoàn tất request đang chạy → thoát sạch để không sinh lỗi `502`.',
            en: 'Graceful SIGTERM shutdown: flip `/readyz` to failing → pause ~5s for LB sync → finish in-flight requests → exit cleanly with zero `502` bursts.',
          },
          {
            vi: 'Power of Two Choices (P2C): mỗi LB chọn ngẫu nhiên 2 backend khỏe rồi gửi tới node rảnh hơn — cân bằng gần tối ưu mà không cần đồng bộ state giữa nhiều LB.',
            en: 'Power of Two Choices (P2C): pick 2 healthy backends randomly and forward to the less loaded one — near-optimal balance with zero cross-LB coordination.',
          },
        ],
        keyInsight: {
          vi: 'Một Load Balancer không bao giờ được là SPOF: luôn chạy ít nhất 2 node active-active / active-passive xuyên Availability Zones.',
          en: 'Never let the Load Balancer itself become a single point of failure — always run redundant active-active/passive pairs across AZs.',
        },
        complexityTable: [
          {
            operation: 'L4 Load Balancer',
            average: 'Millions pps',
            worst: 'Blind to URL/HTTP2',
            note: { vi: 'TCP/UDP raw, giữ IP gốc, chống DDoS', en: 'Raw TCP/UDP, preserves client IP, huge scale' },
          },
          {
            operation: 'L7 Load Balancer',
            average: '10k–200k RPS',
            worst: 'Higher CPU (TLS)',
            note: { vi: 'Path routing, TLS term, retries, gRPC', en: 'Path/header routing, TLS, retries, gRPC-aware' },
          },
        ],
      },
      {
        id: 'sd-w4-cdn-headers',
        title: {
          vi: 'CDN (Pull vs Push), Origin Shield & HTTP Caching Headers',
          en: 'CDN (Pull vs Push), Origin Shield & HTTP Caching Headers',
        },
        explanation: {
          vi: 'CDN đặt hàng trăm điểm hiện diện (PoP) sát người dùng để phục vụ ảnh, video, JS/CSS và cả public API mà không cần chạm tới server gốc. Mô hình **Pull CDN** (tự kéo từ origin khi miss) phù hợp với 95% sản phẩm web vì không cần pipeline đồng bộ phức tạp; **Push CDN** (như Netflix Open Connect hoặc patch game lớn) chỉ dùng khi bạn biết trước lưu lượng khổng lồ lặp lại. Để tối đa cache hit mà vẫn deploy an toàn, luôn gắn mã băm nội dung vào tên tệp tĩnh (`app.9f3a1c.js`).',
          en: 'CDNs place hundreds of edge PoPs near users to serve assets, media, and cacheable public APIs without waking your origin. **Pull CDNs** (fetch origin on miss) suit 95% of web products with zero extra upload pipelines; **Push CDNs** (like Netflix Open Connect or game patches) pay off only for massive predictable catalogs. Pair Pull CDNs with content-hashed filenames (`app.9f3a1c.js`) so immutable assets cache safely for a full year.',
        },
        bullets: [
          {
            vi: '`s-maxage` ghi đè `max-age` riêng cho CDN/proxy chia sẻ; `stale-while-revalidate` trả nhanh bản cũ trong khi nền tự làm mới origin.',
            en: '`s-maxage` overrides `max-age` strictly for shared CDNs; `stale-while-revalidate` keeps responses instant while refreshing origin asynchronously.',
          },
          {
            vi: 'Bật Origin Shield / request collapsing để 200 PoP hết hạn cùng lúc chỉ gộp thành ĐÚNG 1 request về S3/origin.',
            en: 'Enable Origin Shield / request collapsing so 200 expiring edge PoPs coalesce into ONE origin fetch instead of a thundering herd.',
          },
          {
            vi: 'Dùng `ETag` + `If-None-Match` cho tài nguyên thay đổi thưa để trả `304 Not Modified` không tốn băng thông body.',
            en: 'Pair `ETag` + `If-None-Match` on semi-static files to return zero-body `304 Not Modified` responses.',
          },
        ],
        keyInsight: {
          vi: 'Gắn hash vào tên file JS/CSS/ảnh cho phép cache 1 năm (`immutable`) — xóa hẳn bài toán "xóa cache CDN bị chậm" khi phát hành tính năng.',
          en: 'Content-hashing static URLs turns cache invalidation into a non-problem: new code ships under a brand-new immutable URL.',
        },
      },
      {
        id: 'sd-w4-gateway-stateless',
        title: {
          vi: 'Reverse Proxy vs API Gateway & Quản lý Session Stateless',
          en: 'Reverse Proxy vs API Gateway & Stateless Session Management',
        },
        explanation: {
          vi: 'Reverse Proxy (Nginx, Envoy) lo phần hạ tầng HTTP thấp như buffering client 3G chậm, nén gzip/brotli và giải mã TLS. API Gateway (Kong, AWS API GW) ngồi lên trên một nấc để gom các mối quan tâm xuyên suốt (authN kiểm tra JWT qua JWKS, rate limiting, routing, gắn `traceparent`). Quy tắc vàng: giữ API Gateway "mỏng" và **không bao giờ** đưa logic nghiệp vụ, truy vấn SQL hay phân quyền chi tiết (authZ) vào đó.',
          en: 'A Reverse Proxy (Nginx, Envoy) absorbs low-level HTTP mechanics like slow-client I/O buffering, compression, and TLS termination. An API Gateway builds one layer higher to centralize cross-cutting concerns: JWT authN (via cached JWKS), rate limiting, routing, and `traceparent` injection. Golden rule: keep the gateway thin — **never** bury SQL queries, orchestration, or fine-grained domain authZ inside it.',
        },
        bullets: [
          {
            vi: 'Luôn xóa các header định danh giả từ bên ngoài (`X-User-Id`, `X-Admin`) tại gateway trước khi chèn claim đã xác thực.',
            en: 'Always strip untrusted external identity headers (`X-User-Id`, `X-Admin`) at the gateway edge before injecting verified claims.',
          },
          {
            vi: 'So sánh session: Sticky Session (tránh vì mất giỏ hàng khi pod chết) vs Redis Session (thu hồi tức thì, tốn ~0.5 ms hop) vs Short-lived JWT + Refresh Token (0 hop đọc, khó thu hồi tức thì).',
            en: 'Session trade-off: Sticky sessions (avoid — node crash loses state) vs Redis sessions (instant revocation, ~0.5 ms hop) vs short-lived JWT + refresh token (0 read hops, delayed revocation).',
          },
          {
            vi: 'Nhớ chuyển các cron job định kỳ ra khỏi pod web sang worker bầu chọn leader/scheduler để scale 10 pod không gửi 10 email trùng.',
            en: 'Move in-process cron jobs to an external scheduler/leader-elected worker so 10 web replicas never send 10 duplicate emails.',
          },
        ],
        keyInsight: {
          vi: 'AuthN ("bạn là ai?") nằm ở API Gateway; AuthZ ("bạn có quyền sửa đơn #99?") nằm ở từng microservice sở hữu dữ liệu đó.',
          en: 'AuthN ("who are you?") belongs at the API Gateway; AuthZ ("can you edit order #99?") belongs inside the owning microservice.',
        },
      },
      {
        id: 'sd-w4-autoscaling-evolution',
        title: {
          vi: 'Autoscaling, Load Shedding & Tiến hoá 0 → 10M người dùng',
          en: 'Autoscaling, Load Shedding & Zero-to-Millions Evolution',
        },
        explanation: {
          vi: 'Hệ thống thật hiếm khi tăng trưởng đều tăm tắp — flash sale hoặc bài đăng viral có thể đẩy tải tăng 8× chỉ trong 30 giây, nhanh hơn nhiều so với 90 giây boot pod mới. Hãy kết hợp ba tuyến phòng thủ: (1) lên lịch pre-warm trước sự kiện biết trước, (2) scale up nhanh nhưng scale down chậm (stabilization 5–10 phút), và (3) hạ cấp mềm (graceful degradation) + từ chối nhanh `503` cho API phụ (recommendations/analytics) để cứu sống luồng thanh toán.',
          en: 'Real traffic spikes violently — a flash sale or viral tweet jumps load 8× in 30 seconds, far faster than a 90-second pod boot cycle. Combine three defenses: (1) scheduled pre-warming before known events, (2) asymmetric autoscaling (scale up aggressively, scale down slowly over 5–10 min), and (3) graceful degradation + fast `503` load shedding on low-priority endpoints (recommendations/analytics) so checkout stays fast.',
        },
        bullets: [
          {
            vi: 'Đừng chỉ autoscale theo CPU: API kẹt I/O DB có thể chỉ ăn 15% CPU trong khi p99 vọt lên 10s — hãy theo dõi thêm concurrency/queue lag/p95.',
            en: 'Never autoscale on CPU alone: I/O-bound APIs stall threads at 15% CPU; also track in-flight concurrency, queue lag, and p95 latency.',
          },
          {
            vi: 'Trả `503` nhanh tốt hơn xếp hàng chờ vô hạn: xếp hàng vượt timeout client chỉ đốt CPU xử lý cho request đã bị hủy và kích hoạt retry storm.',
            en: 'Shedding excess load fast with `503` beats unbounded queues: waiting past client timeouts burns CPU on abandoned requests and sparks retry storms.',
          },
          {
            vi: 'Lộ trình 0 → 10M users: 1 VM → tách Web & DB → LB + 2+ stateless nodes + Redis/S3 → CDN + Read Replicas + Queues → Sharding & Multi-Region.',
            en: '0 → 10M progression: 1 VM → split Web/DB → LB + 2+ stateless nodes + Redis/S3 → CDN + Read Replicas + Queues → Sharding & Multi-Region.',
          },
        ],
        keyInsight: {
          vi: 'Ở mọi buổi phỏng vấn, đừng thêm hộp mới nếu bạn chưa chỉ ra được chỉ số hay lỗi nào sẽ phá vỡ kiến trúc hiện tại khi thiếu nó.',
          en: 'In interviews, never add a box unless you can name the exact metric or failure mode that breaks without it.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w4-q1',
        quote: {
          vi: 'Tài liệu Cloudflare Load Balancing nhấn mạnh việc kết hợp health check chủ động (active probes) và bị động (giám sát lỗi 5xx thực tế) cùng các thuật toán như Least Connections và steering địa lý giúp loại bỏ nhanh node lỗi mà không cần can thiệp thủ công.',
          en: 'Cloudflare’s Load Balancing guide highlights combining active health probes with passive failure tracking and algorithms like Least Connections and geo-steering to isolate degraded origins automatically.',
        },
        takeaway: {
          vi: 'Luôn nói rõ cả health check, thuật toán phân tải (RR vs Least Conn/P2C) và chiến lược tắt mềm khi trình bày tầng LB.',
          en: 'When drawing a load balancer, briefly state its layer (L4/L7), algorithm (RR vs Least Conn/P2C), and `/readyz` probe behavior.',
        },
        sourceName: 'Cloudflare Learning',
        articleTitle: 'What Is Load Balancing?',
        url: 'https://www.cloudflare.com/learning/performance/what-is-load-balancing/',
        resourceId: 'sd-cloudflare-lb',
      },
      {
        id: 'sd-w4-q2',
        quote: {
          vi: 'Cloudflare CDN giải thích cách mạng biên (edge PoP) phục vụ nội dung tĩnh và cacheable ngay gần người dùng, giảm mạnh cả độ trễ TTFB lẫn chi phí băng thông kéo từ server gốc (origin).',
          en: 'Cloudflare’s CDN overview details how globally distributed edge PoPs absorb static and cacheable responses near users, cutting both global TTFB and origin egress load dramatically.',
        },
        takeaway: {
          vi: 'Với mọi bài có ảnh, video hay JS/CSS, hãy đặt CDN ngay trước Object Storage và kèm presigned URL ở chiều upload.',
          en: 'For any media-heavy prompt, pair a Pull CDN on the view path with presigned S3 URLs on the upload path.',
        },
        sourceName: 'Cloudflare Learning',
        articleTitle: 'What Is a CDN?',
        url: 'https://www.cloudflare.com/learning/cdn/what-is-a-cdn/',
        resourceId: 'sd-cloudflare-cdn',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w4-mq1',
        question: {
          vi: 'Vì sao không nên đặt truy vấn `SELECT 1` vào Postgres bên trong Liveness probe (`/healthz`) của Kubernetes?',
          en: 'Why should you avoid running `SELECT 1` against Postgres inside a Kubernetes Liveness probe (`/healthz`)?',
        },
        answer: {
          vi: 'Nếu DB giật nhẹ vài giây, mọi pod khỏe mạnh đều fail liveness và bị Kubernetes restart đồng loạt — khi DB phục hồi sẽ bị bão kết nối lạnh đè sập tiếp (cascading outage). Hãy kiểm tra DB ở `/readyz` (ngừng gửi traffic), không restart pod.',
          en: 'A brief DB hiccup fails liveness on every healthy pod simultaneously, triggering a mass restart storm that slams Postgres when it recovers. Check DB connectivity in `/readyz` (stop routing) instead of `/healthz` (restart).',
        },
      },
      {
        id: 'sd-w4-mq2',
        question: {
          vi: 'Trong thiết kế Photo Sharing, nếu client upload xong lên S3 qua presigned URL rồi tắt app trước khi gọi API confirm thì xử lý thế nào?',
          en: 'In a Photo Sharing app, what if a client finishes uploading via a presigned URL and crashes before calling the "confirm" endpoint?',
        },
        answer: {
          vi: 'Dùng S3 Event Notification (`ObjectCreated`) đẩy thẳng vào SQS/Kafka để kích hoạt worker resize — không phụ thuộc callback từ client! Đồng thời bật lifecycle rule tự xóa các upload dở dang sau 24 giờ.',
          en: 'Trigger resizing directly from S3 `ObjectCreated` event notifications into SQS/Kafka instead of trusting client callbacks, and attach an S3 lifecycle rule to garbage-collect abandoned staging objects after 24h.',
        },
      },
      {
        id: 'sd-w4-mq3',
        question: {
          vi: 'Khác biệt cốt lõi giữa `Cache-Control: no-cache` và `Cache-Control: no-store` là gì?',
          en: 'What is the core difference between `Cache-Control: no-cache` and `Cache-Control: no-store`?',
        },
        answer: {
          vi: '`no-cache` vẫn cho phép lưu bản sao nhưng bắt buộc xác thực lại (`ETag`/304) với origin trước khi dùng. `no-store` cấm lưu trữ hoàn toàn ở mọi trình duyệt và proxy — bắt buộc dùng cho dữ liệu nhạy cảm/tài chính.',
          en: '`no-cache` allows storing a copy as long as the cache revalidates (`ETag`/304) with origin before reuse. `no-store` forbids caching anywhere and must be used for private financial/PII data.',
        },
      },
    ],
    resourceIds: ['sd-cloudflare-lb', 'sd-cloudflare-cdn', 'sd-nginx-lb', 'sd-aws-backoff', 'sd-primer', 'sd-netflix-blog'],
  },
];
