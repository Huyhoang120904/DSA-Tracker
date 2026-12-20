import { defineWeek, type DesignLesson } from '@/content/schema';

export const week02 = defineWeek<DesignLesson>({
  week: 2,
  phase: 1,
  title: {
    vi: 'Khung làm bài & Ước lượng tải (Back-of-the-Envelope)',
    en: 'Framework & Back-of-the-Envelope',
  },
  subtitle: {
    vi: 'Đóng khung mọi đề bài 45 phút, ước lượng QPS & dung lượng lưu trữ, tính toán availability.',
    en: 'Structure any 45-minute prompt, estimate QPS & storage, and reason about availability.',
  },
  shortLabel: {
    vi: 'Khung giải & Ước lượng tải',
    en: 'Framework & Estimation',
  },
  topicKey: 'Foundations',
  lessonTopic: 'Framework & Estimation',
  focusPatterns: ['Hello Interview Delivery', 'Capacity Estimation', 'FR / NFR Framing', 'Availability Math'],
  prerequisites: [1],
  mindmap: { cx: 380, y: 130 },
  resourceIds: [
    'sd-hello-delivery',
    'sd-latency-numbers',
    'sd-primer',
    'sd-sre-slo',
    'sd-excalidraw',
    'sd-hello-core-concepts',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Mở rộng web app tới 1 triệu user đầu tiên',
      en: 'Scaling a Web App to the First Million Users',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Bắt đầu đơn giản với 1 server + DB quản lý sẵn, chỉ mở rộng khi xuất hiện bottleneck thực tế.',
        en: 'Start simple with a single server + managed DB, then evolve only when a real bottleneck appears.',
      },
      {
        vi: 'Thứ tự mở rộng điển hình: tách DB → load balancer + app tier stateless → read replica → cache → CDN → async queue → sharding.',
        en: 'Order of typical scaling unlocks: separate DB → load balancer + stateless app pool → read replicas → cache → CDN → async queues → sharding.',
      },
      {
        vi: 'Mọi độ phức tạp kiến trúc đều phải gắn với con số ước lượng cụ thể (QPS, dung lượng/năm, p99 latency).',
        en: 'Always tie architectural complexity back to a concrete number from your capacity estimate (QPS, storage/year, p99 latency).',
      },
      {
        vi: 'Nắm trần hiệu năng tham khảo của 1 node Postgres (~10k reads/s, vài nghìn writes/s) trước khi đề xuất shard.',
        en: 'Know the rough ceiling of a single Postgres node (~10k reads/s, few thousand writes/s) before proposing shards.',
      },
    ],
    interviewPrompt: {
      vi: 'Hãy đi qua các bottleneck thực tế khi đưa một app CRUD từ 1.000 lên 1.000.000 người dùng hoạt động mỗi ngày.',
      en: 'Walk through the exact bottlenecks you hit moving a CRUD app from 1,000 to 1,000,000 daily active users.',
    },
    resourceIds: ['sd-primer', 'sd-bytebytego-blog', 'sd-highscalability'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 1,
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
        signal: {
          vi: 'Đề bài mơ hồ kiểu "Thiết kế Twitter / Bitly / Pastebin"',
          en: 'Open-ended prompt like "Design Twitter / Bitly / Pastebin"',
        },
        pattern: '5-Step Delivery Framework',
        complexity: '45 min budget',
        why: {
          vi: 'Khóa chặt phạm vi trong 5 phút đầu, tránh sa đà vẽ tiểu tiết trước khi thống nhất yêu cầu.',
          en: 'Locks scope in the first 5 minutes so you never spend 30 minutes solving the wrong feature.',
        },
      },
      {
        signal: {
          vi: 'Cần biết 1 máy chủ DB đủ không hay phải cache/shard',
          en: 'Deciding if one DB node suffices or needs cache/sharding',
        },
        pattern: 'Back-of-the-Envelope (÷ 10^5 s/day)',
        complexity: '±1 order of mag',
        why: {
          vi: 'Chỉ mất 2 phút chia cho 10^5 để thấy đọc 20k QPS cần Redis/CDN hay ghi 100 TB/năm cần Object Storage.',
          en: 'Two minutes dividing by 10^5 reveals whether 20k read QPS needs caching or 100 TB/yr media needs S3.',
        },
      },
      {
        signal: {
          vi: 'Cần giải thích tại sao p99 chậm hoặc chọn RAM thay vì HDD',
          en: 'Justifying p99 latency or RAM vs SSD vs HDD choices',
        },
        pattern: 'Hardware Latency Hierarchy',
        complexity: 'ns → μs → ms',
        why: {
          vi: 'Chuyển nhanh chi phí thực tế: RAM nhanh hơn SSD ngẫu nhiên ~100× và nhanh hơn HDD seek ~100,000×.',
          en: 'Anchors trade-offs in physics: RAM beats random SSD by ~100× and HDD seeks by ~100,000×.',
        },
      },
      {
        signal: {
          vi: 'Đề bài đòi "99.99% uptime" hoặc chuỗi nhiều microservices',
          en: 'Prompt demands "99.99% uptime" across chained services',
        },
        pattern: 'Availability Math & SLO/SLA',
        complexity: 'Serial A^k vs Parallel',
        why: {
          vi: 'Tính ngay ngân sách downtime (4.38 phút/tháng ở 99.99%) và chứng minh vì sao chuỗi đồng bộ làm tụt số 9.',
          en: 'Translates nines into concrete minutes/month (4.38m at 99.99%) and exposes serial failure multiplication.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung nhẩm tải nhanh & Template Delivery 5 bước',
        en: 'Quick Capacity Math & 5-Step Delivery Skeleton',
      },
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
            note: {
              vi: '1 node app + 1 Postgres cân tốt',
              en: 'Single app + Postgres node handles easily',
            },
          },
          {
            operation: '100M req/day',
            average: '~1,200 QPS',
            worst: '~3.6k–6k QPS peak',
            note: {
              vi: 'Cần LB, cache nóng, read replica',
              en: 'Needs LB, hot cache, read replicas',
            },
          },
          {
            operation: '1B req/day',
            average: '~12,000 QPS',
            worst: '~36k–60k QPS peak',
            note: {
              vi: 'Bắt buộc cluster cache, CDN, phân mảnh DB',
              en: 'Requires cache cluster, CDN, DB sharding',
            },
          },
          {
            operation: '10B req/day',
            average: '~120,000 QPS',
            worst: '~360k+ QPS peak',
            note: {
              vi: 'Multi-tier cache, edge offload, horizontal shard',
              en: 'Multi-tier cache, edge offload, horizontal scale',
            },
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
            note: {
              vi: 'Công cụ nội bộ / MVP thử nghiệm',
              en: 'Internal tools / early MVPs',
            },
          },
          {
            operation: '99.9% (3 nines)',
            average: '43.8 min / month',
            worst: '8.76 hrs / year',
            note: {
              vi: 'Chuẩn phổ biến cho SaaS & API',
              en: 'Standard SaaS & web APIs',
            },
          },
          {
            operation: '99.99% (4 nines)',
            average: '4.38 min / month',
            worst: '52.6 min / year',
            note: {
              vi: 'Thanh toán, auth, đường redirect cốt lõi',
              en: 'Payments, auth, critical read paths',
            },
          },
          {
            operation: '99.999% (5 nines)',
            average: '26.3 sec / month',
            worst: '5.26 min / year',
            note: {
              vi: 'Hạ tầng viễn thông / active-active đa vùng',
              en: 'Global core infra / multi-region active-active',
            },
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
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w1-url-shortener-reqs',
      day: 0,
      title: 'Requirements drill: URL shortener FR/NFR',
      difficulty: 'Easy',
      pattern: 'Requirements Scoping (FR vs NFR)',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Bạn có 5 phút đầu buổi phỏng vấn để đóng khung đề bài URL Shortener kiểu Bitly. Hãy tách bạch yêu cầu chức năng cốt lõi (tính năng người dùng thấy) với yêu cầu phi chức năng (quy mô, độ trễ, độ sẵn sàng, nhất quán) và nêu rõ các tính năng tạm gác ngoài phạm vi.',
        en: 'You have 5 minutes at the start of an interview to scope a Bitly-style URL shortener. Separate core functional requirements (user-visible features) from non-functional requirements (scale, latency, availability, consistency), and explicitly list out-of-scope features.',
      },
      functionalRequirements: [
        {
          vi: 'Người dùng gửi một URL dài và nhận về bí danh URL ngắn duy nhất (vd `sho.rt/aB3x9K2`).',
          en: 'Users submit a long URL and receive a unique short URL alias (e.g. `sho.rt/aB3x9K2`).',
        },
        {
          vi: 'Truy cập URL ngắn sẽ chuyển hướng (redirect) client tới URL gốc bằng HTTP 301 hoặc 302.',
          en: 'Visiting a short URL redirects the client to the original long URL via HTTP 301 or 302.',
        },
        {
          vi: 'Người dùng có thể tùy chọn nhập bí danh riêng (custom alias) và thời hạn hết hạn.',
          en: 'Users may optionally supply a custom alias and an expiration timestamp.',
        },
        {
          vi: 'Ngoài phạm vi (v1): dashboard phân tích lượt click, thanh toán, và quét preview link.',
          en: 'Out of scope (for v1): click analytics dashboards, user billing, and link preview scraping.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tải thiên về đọc: tỷ lệ đọc/ghi ~100:1 (~100M link mới/tháng, ~10B lượt redirect/tháng).',
          en: 'Read-heavy workload: ~100:1 read-to-write ratio (~100M new links/month, ~10B redirects/month).',
        },
        {
          vi: 'Độ trễ redirect thấp: p99 < 50 ms ở edge/app tier để cảm giác chuyển trang tức thì.',
          en: 'Low redirect latency: p99 < 50 ms at the edge/app tier so links feel instantaneous.',
        },
        {
          vi: 'Độ sẵn sàng cao: 99.99% trên đường redirect; ưu tiên sẵn sàng (AP) hơn nhất quán mạnh (eventual consistency chấp nhận được cho chỉnh sửa/analytics).',
          en: 'High availability: 99.99% on the redirect path; prioritize availability over strong read consistency (eventual consistency acceptable for edits/analytics).',
        },
        {
          vi: 'Mã ngắn phải duy nhất (không đụng độ), khó đoán nếu riêng tư, và lưu bền vững 5+ năm.',
          en: 'Short codes must be unique (no collisions), non-guessable if private, and durable for 5+ years.',
        },
      ],
      estimation: {
        vi: 'Ghi: 100M/tháng ÷ (2.5 × 10^6 s) ≈ 40 writes/s trung bình, ~200 writes/s đỉnh (5×). Đọc: 10B/tháng ÷ (2.5 × 10^6 s) ≈ 4,000 reads/s trung bình, ~20,000 reads/s đỉnh. Tổng link sau 5 năm = 100M × 60 = 6B link.',
        en: 'Writes: 100M/mo ÷ (2.5 × 10^6 s) ≈ 40 writes/s avg, ~200 writes/s peak (5×). Reads: 10B/mo ÷ (2.5 × 10^6 s) ≈ 4,000 reads/s avg, ~20,000 reads/s peak. Total 5-year links = 100M × 60 = 6B links.',
      },
      coreEntities: [
        'ShortLink (shortCode, longUrl, userId, customAlias, expiresAt, createdAt)',
        'User (userId, email, tier) — optional if anonymous creation is allowed',
      ],
      apiSketch: `// Scope Checklist (not yet full endpoint specs)
// IN SCOPE (FR):
POST /v1/urls            -> create short alias (optional alias, expiresAt)
GET  /{shortCode}        -> 302/301 redirect to longUrl

// NON-FUNCTIONAL TARGETS (NFR):
Read QPS:    4,000 avg / 20,000 peak
Latency:     p99 < 50 ms (redirect)
Availability: 99.99% (reads), 99.9% (writes)
Retention:   5 years (~6B active mappings)`,
      highLevelDesign: [
        {
          vi: 'Hỏi 2–3 câu làm rõ trước: có cho phép ẩn danh không, có custom alias/expiration không, phạm vi analytics tới đâu.',
          en: 'Ask 2–3 clarifying questions first: anonymous vs authenticated, custom aliases, expiration, and analytics scope.',
        },
        {
          vi: 'Liệt kê 3 FR cốt lõi từ góc nhìn người dùng và chủ động loại các tính năng phụ (analytics, QR code, quét spam) khỏi phạm vi.',
          en: 'List 3 core FRs from the user perspective and explicitly defer nice-to-haves (analytics, QR codes, spam scanning) as out of scope.',
        },
        {
          vi: 'Lượng hóa mọi NFR bằng con số: tỷ lệ đọc/ghi, mục tiêu p99, số 9 availability, và đánh đổi CAP (AP vs CP).',
          en: 'Quantify every NFR with a number: read/write ratio, target p99 latency, availability nines, and CAP trade-off (AP vs CP).',
        },
        {
          vi: 'Xác nhận lại phạm vi với người phỏng vấn trước khi sang Core Entities để cả hai thống nhất trọng tâm Deep Dives.',
          en: 'Confirm scope with the interviewer before moving to Core Entities so both sides agree on what Deep Dives will matter.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao nên cân nhắc 302 Found thay vì 301 Moved Permanently trong phần yêu cầu?',
            en: 'Why specify 302 Found instead of 301 Moved Permanently in requirements?',
          },
          answer: {
            vi: '301 bảo trình duyệt và CDN cache redirect vĩnh viễn, giúp giảm tải origin và độ trễ cực mạnh nhưng khiến server không đếm được lượt click lặp lại hoặc thu hồi/sửa link về sau. 302 đưa mọi lượt truy cập qua server để thống kê và kiểm tra hết hạn chính xác. Đánh đổi: 301 tối đa tốc độ & offload cache; 302 tối đa khả năng kiểm soát & quan sát. Mặc định dùng 302 khi cần analytics hoặc link có thể đổi đích.',
            en: '301 tells browsers and CDNs to cache the redirect permanently, which slashes origin traffic and latency but prevents the server from counting repeat clicks or revoking/updating links later. 302 routes every visit through your server so analytics and expiration enforcement stay accurate. Trade-off: 301 maximizes cache offload and speed; 302 maximizes control and observability. Default to 302 when analytics or mutable targets matter, or make it configurable per link.',
          },
        },
        {
          question: {
            vi: 'Làm sao biết NFR nào thật sự dẫn dắt quyết định kiến trúc?',
            en: 'How do you decide which NFRs actually drive architecture changes?',
          },
          answer: {
            vi: 'Chỉ ghi NFR buộc ta phải đưa ra lựa chọn thiết kế. "Hệ thống scalable và bảo mật" là sáo rỗng. Nói "20k redirect RPS đỉnh với p99 < 50 ms" trực tiếp biện minh cho Redis cache và read replica/CDN; "không trùng mã ngắn khi ghi đồng thời" dẫn tới bộ sinh khóa duy nhất hoặc ràng buộc UNIQUE; "99.99% availability cho đọc" dẫn tới multi-AZ và tách analytics bất đồng bộ.',
            en: 'Only list NFRs that force a design decision. "System should be scalable and secure" is fluff. Saying "20k peak redirect RPS with p99 < 50 ms" directly justifies a Redis cache and read replicas/CDN; saying "no duplicate short codes under concurrent writes" justifies a unique key generator or atomic DB unique constraint; saying "99.99% read availability" justifies multi-AZ redundancy and decoupling async analytics from the redirect path.',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-cache-redis', 'bb-sql-db'],
      hint: {
        vi: 'Mỗi NFR phải chứa một con số cụ thể hoặc một sự đánh đổi rõ ràng (AP vs CP, độ trễ vs nhất quán, bền vững vs chi phí).',
        en: 'Every NFR should contain a concrete number or a clear trade-off (AP vs CP, latency vs consistency, durability vs cost).',
      },
      edgeCases: [
        {
          vi: 'Lẫn lộn FR (người dùng làm gì) với giải pháp kỹ thuật (vd viết "dùng Redis" trong mục NFR)',
          en: 'Confusing FRs (what users do) with implementation choices (e.g., writing "use Redis" inside NFRs)',
        },
        {
          vi: 'Quên nêu tính năng ngoài phạm vi rồi mất 15 phút vẽ analytics thay vì luồng redirect chính',
          en: 'Forgetting to state out-of-scope features and losing 15 minutes on analytics instead of core redirection',
        },
        {
          vi: 'Bỏ sót tỷ lệ đọc/ghi khiến không thấy rõ caching là trọng tâm kiến trúc',
          en: 'Omitting read-to-write ratio, which hides that caching dominates the architecture',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w1-twitter-estimation',
      day: 1,
      title: 'Estimation: Twitter-scale QPS & storage',
      difficulty: 'Easy',
      pattern: 'Back-of-the-Envelope Capacity Math',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://github.com/donnemartin/system-design-primer',
      referenceSource: 'System Design Primer',
      prompt: {
        vi: 'Ước lượng QPS trung bình và đỉnh, dung lượng lưu trữ 5 năm (text + media), băng thông egress, và RAM cache nóng cho nền tảng microblog có 300M MAU, 150M DAU, trung bình 2 tweet/người/ngày, và 20% tweet có đính kèm media.',
        en: 'Estimate average and peak QPS, 5-year storage (text + media), egress bandwidth, and hot-cache RAM for a microblogging platform with 300M monthly active users (MAU), 150M daily active users (DAU), 2 tweets posted/user/day, and 20% of tweets containing media.',
      },
      functionalRequirements: [
        {
          vi: 'Tính QPS ghi mỗi ngày và mỗi giây (trung bình và đỉnh) khi tạo tweet mới.',
          en: 'Compute daily and per-second write QPS (average and peak) for tweet creation.',
        },
        {
          vi: 'Tính QPS đọc timeline giả sử mỗi DAU tải trang chủ 10 lần/ngày (20 tweet/trang).',
          en: 'Compute timeline read QPS assuming each DAU refreshes their home timeline 10 times/day (20 tweets/page).',
        },
        {
          vi: 'Ước lượng dung lượng lưu trữ thô 5 năm cho metadata văn bản so với ảnh/video (kèm hệ số nhân bản).',
          en: 'Estimate 5-year raw storage for text metadata vs images/videos including replication factor.',
        },
        {
          vi: 'Ước lượng băng thông ingress/egress mỗi ngày và RAM cần để cache 20% lượt đọc trong ngày (quy tắc 80/20).',
          en: 'Estimate daily ingress/egress bandwidth and memory needed to cache 20% of daily reads (80/20 rule).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Làm tròn theo lũy thừa của 10 (1 ngày ≈ 86,400 s ≈ 10^5 s để chia nhẩm nhanh).',
          en: 'Use clean powers-of-10 rounding (1 day ≈ 86,400 s ≈ 10^5 s for fast mental division).',
        },
        {
          vi: 'Giữ sai số trong phạm vi 1 bậc độ lớn — không phí thời gian nhân chia số lẻ chính xác.',
          en: 'Keep every calculation within one order of magnitude — never waste time multiplying exact decimals.',
        },
        {
          vi: 'Tính đến đột biến tải đỉnh (thường 2×–5× trung bình) khi định cỡ compute và DB pool.',
          en: 'Account for peak traffic bursts (typically 2×–5× average) when sizing compute and DB pools.',
        },
        {
          vi: 'Tính cả hệ số nhân bản (vd 3×) và khoảng trống ổ đĩa (~30%) khi quy đổi ra dung lượng cấp phát.',
          en: 'Include replication factor (e.g. 3×) and disk headroom (~30%) when converting raw data to provisioned storage.',
        },
      ],
      estimation: {
        vi: 'Ghi: 150M DAU × 2 = 300M tweet/ngày ÷ 10^5 s = 3,000 QPS avg (đỉnh 3× ≈ 9,000 QPS). Đọc: 150M × 10 = 1.5B lượt tải timeline/ngày ÷ 10^5 s = 15,000 QPS avg (đỉnh ≈ 45,000 QPS). Lưu trữ text: 300M × 500 B = 150 GB/ngày → 5 năm ≈ 274 TB (×3 replicas ≈ 822 TB). Media: 300M × 20% × 1 MB = 60 TB/ngày → 5 năm ≈ 110 PB. Cache (20% tweet đọc trong ngày): 300M × 0.2 × 500 B ≈ 30 GB (~300 GB kể cả index/JSON overhead).',
        en: 'Writes: 150M DAU × 2 = 300M tweets/day ÷ 10^5 s = 3,000 QPS avg (peak 3× ≈ 9,000 QPS). Reads: 150M × 10 = 1.5B timeline loads/day ÷ 10^5 s = 15,000 QPS avg (peak ≈ 45,000 QPS). Text storage: 300M × 500 B (text+meta) = 150 GB/day → 5 yrs ≈ 274 TB (×3 replicas ≈ 822 TB). Media: 300M × 20% × 1 MB avg = 60 TB/day → 5 yrs ≈ 110 PB. Cache (20% of daily tweet objects read): 300M × 0.2 × 500 B ≈ 30 GB (or ~300 GB incl. index/JSON overhead).',
      },
      coreEntities: [
        'Tweet (tweetId, authorId, text, mediaUrls[], createdAt) — ~500 B metadata',
        'MediaBlob (objectKey, mimeType, sizeBytes) — avg ~1 MB compressed image/short video',
      ],
      apiSketch: `// Mental Shortcuts Cheatsheet
1 day         = 86,400 s  ≈ 10^5 s  (error ~15%, conservative for QPS)
1 month       = 2.6M s    ≈ 2.5 × 10^6 s
1 year        = 31.5M s   ≈ 3 × 10^7 s
1M req/day    ≈ 12 QPS    (avg)  |  ~36–60 QPS (peak)
100M req/day  ≈ 1,200 QPS (avg)  |  ~3,600–6,000 QPS (peak)

// Storage Rule
1 KB × 1M = 1 GB  |  1 MB × 1M = 1 TB  |  1 GB × 1M = 1 PB`,
      highLevelDesign: [
        {
          vi: 'Neo tính toán vào DAU (người dùng hoạt động hằng ngày), không neo vào tổng tài khoản hay MAU để tránh đội số 2×–10×.',
          en: 'Anchor on DAU (active daily users), not total registered users or MAU, to avoid 2×–10× overestimation.',
        },
        {
          vi: 'Tách riêng công thức Write QPS và Read QPS bằng `số_sự_kiện_ngày / 100,000` (dư an toàn ~15%).',
          en: 'Derive Write QPS and Read QPS separately using `events_per_day / 100,000` (round up ~15% for safety margin).',
        },
        {
          vi: 'Tách riêng dung lượng bản ghi cấu trúc (SQL/NoSQL, vài trăm TB) với blob media (S3/CDN, hàng chục PB).',
          en: 'Separate structured row storage (SQL/NoSQL, hundreds of TB) from blob storage (S3/CDN, tens of PB).',
        },
        {
          vi: 'Định cỡ RAM cache bằng Pareto (80/20): 20% bản ghi nóng thường nằm gọn trong cụm Redis vừa phải.',
          en: 'Size cache memory using Pareto (80/20): 20% of hot daily records fit comfortably in a small Redis cluster.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao việc tách metadata (274 TB) khỏi media (110 PB) lại thay đổi hẳn kiến trúc?',
            en: 'Why does separating metadata storage (274 TB) from media storage (110 PB) change the architecture?',
          },
          answer: {
            vi: '274 TB metadata JSON/row hoàn toàn nằm được trong cụm database phân mảnh với SSD IOPS ổn định và index nhanh. Nhưng 110 PB ảnh/video trong DB quan hệ sẽ cực kỳ đắt và chậm. Tách riêng giúp đẩy byte nhị phân thẳng vào Object Storage (S3) sau CDN, giữ cho DB gọn nhẹ, sao lưu nhanh và dễ shard. Tỷ lệ chênh lệch dung lượng là ~400×.',
            en: '274 TB of JSON/row metadata fits in a sharded database cluster with predictable SSD IOPS and low-latency indexing. 110 PB of images/videos would be catastrophically expensive and slow inside a relational DB. Separating them routes binary blobs straight to object storage (S3) behind a CDN, leaving the database slim, fast to back up, and easy to shard. Ratio: media dominates bytes by ~400×.',
          },
        },
        {
          question: {
            vi: 'Khi nào nên ước lượng nhanh còn khi nào nên tính sâu?',
            en: 'When should you skip back-of-the-envelope math vs do it in depth?',
          },
          answer: {
            vi: 'Giữ ước lượng trong 2–3 phút ở phần Requirements trừ khi đề bài nhạy cảm với nút thắt (như sizing lưu trữ, fan-out ghi, hay bộ nhớ cache). Tính chi li tới số lẻ hiếm khi ghi điểm bằng việc chứng minh 1 node Postgres đủ dùng (100 QPS, 50 GB) hay phải cần sharding + CDN (50k QPS, 100 PB).',
            en: 'Keep estimation to 2–3 minutes during the Requirements phase unless the prompt is bottleneck-sensitive (like storage sizing, fan-out write amplification, or cache sizing). Doing precision arithmetic on "5-year metadata" adds little signal compared to proving whether a single Postgres node works (100 QPS, 50 GB) vs requiring sharding and CDN offload (50k QPS, 100 PB).',
          },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-object-storage', 'bb-cdn'],
      hint: {
        vi: 'Chia số sự kiện ngày cho 10^5 (86,400 làm tròn lên), rồi nhân 3× cho QPS đỉnh và 3× cho hệ số nhân bản lưu trữ.',
        en: 'Divide daily counts by 10^5 (86,400 rounded up), then multiply by 3× for peak QPS and 3× for storage replication.',
      },
      edgeCases: [
        {
          vi: 'Dùng 10^5 thay 86,400 mà quên rằng 1M/ngày thực chất ≈ 12 QPS (cao hơn 10 QPS một chút)',
          en: 'Using 10^5 vs 86,400 without remembering 1M/day ≈ 12 QPS (slightly higher than 10 QPS)',
        },
        {
          vi: 'Bỏ sót overhead lưu trữ (index, UTF-8 đa byte, key JSON) khiến tweet 140 byte thực tế chiếm 500 B–1 KB',
          en: 'Forgetting object overhead (indexes, UTF-8 multibyte, JSON keys) which inflates a 140-byte tweet to ~500 B–1 KB on disk',
        },
        {
          vi: 'Giả định video trung bình chỉ 1 MB trong khi file gốc tải lên thường tới 50–500 MB trước khi transcode',
          en: 'Assuming video averages 1 MB when raw uploads can be 50–500 MB before transcoding',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w1-latency-numbers',
      day: 2,
      title: 'Latency numbers & single-server capacity',
      difficulty: 'Easy',
      pattern: 'Hardware Latency Hierarchy',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://gist.github.com/jboner/2841832',
      referenceSource: 'Latency Numbers Every Programmer Should Know',
      prompt: {
        vi: 'So sánh chi phí độ trễ khi đọc tuần tự 1 MB từ RAM, NVMe SSD, mạng nội bộ DC và ổ HDD quay, cộng thêm vòng mạng xuyên lục địa. Dùng các con số đó để đánh giá trần năng lực 1 máy chủ hiện đại (16 vCPU, 64 GB RAM, NVMe) trước khi nghĩ tới sharding.',
        en: 'Compare the latency cost of reading 1 MB sequentially from RAM, NVMe SSD, intra-DC network, and spinning disk (HDD), plus a cross-continent round trip. Use those numbers to judge how much a single modern server (16 vCPU, 64 GB RAM, NVMe) can handle before you even consider sharding.',
      },
      functionalRequirements: [
        {
          vi: 'Sắp xếp các mốc độ trễ từ nhanh tới chậm: L1/L2 cache, RAM, SSD ngẫu nhiên, RTT nội DC, HDD seek, RTT xuyên vùng.',
          en: 'Order key latencies from fastest to slowest: L1/L2 cache, RAM, SSD random read, same-DC RTT, HDD seek, cross-region RTT.',
        },
        {
          vi: 'Tính tổng độ trễ của một request có 1 lần tra Redis + 3 truy vấn DB tuần tự so với 3 truy vấn song song.',
          en: 'Calculate the latency of a web request making 1 Redis lookup + 3 sequential DB queries vs 3 parallel DB queries.',
        },
        {
          vi: 'Ước lượng trần throughput 1 server cho API stateless, Redis ops/s và truy vấn OLTP Postgres có index.',
          en: 'Estimate single-server throughput ceilings for stateless API handling, Redis ops/s, and Postgres OLTP queries/s.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Phân biệt rõ độ trễ (latency — thời gian 1 request) và thông lượng (throughput — số req/s nhờ đồng thời).',
          en: 'Distinguish latency (time per request) from throughput (requests per second via concurrency).',
        },
        {
          vi: 'Nhớ rằng RTT mạng thường áp đảo khi chuỗi microservice gọi fan-out tuần tự (N+1).',
          en: 'Remember that network round-trips dominate intra-DC microservice fan-out chains (N+1 queries).',
        },
        {
          vi: 'Ưu tiên scale dọc và caching trên 1 máy mạnh trước khi gánh chi phí vận hành của sharding phân tán.',
          en: 'Prefer vertical scaling and caching on one strong node before paying the operational tax of distributed sharding.',
        },
      ],
      estimation: {
        vi: 'Đọc RAM (1 MB seq): ~0.1–0.25 ms. SSD (4 KB random): ~0.05–0.15 ms; 1 MB seq: ~0.5–1 ms. RTT cùng DC: ~0.5 ms. HDD seek: ~5–10 ms; 1 MB seq: ~20 ms. RTT xuyên vùng (US↔EU): ~70–150 ms. Trần 1 server: Nginx/Go API ≈ 50k–100k RPS; Redis (1 core) ≈ 100k ops/s; Postgres OLTP (NVMe, có index) ≈ 5k–15k reads/s, 2k–5k writes/s.',
        en: 'RAM read (1 MB seq): ~0.1–0.25 ms. SSD read (4 KB random): ~0.05–0.15 ms; 1 MB seq: ~0.5–1 ms. Same-DC RTT: ~0.5 ms. HDD seek: ~5–10 ms; 1 MB seq: ~20 ms. Cross-region (US East ↔ EU): ~70–150 ms. Single server ceiling: Nginx/Go API ≈ 50k–100k RPS; Redis (single core) ≈ 100k ops/s; Postgres OLTP (NVMe, indexed) ≈ 5k–15k reads/s, 2k–5k writes/s.',
      },
      coreEntities: [
        'MemoryTier (L1/L2/RAM) — nanoseconds to microseconds',
        'StorageTier (NVMe SSD / HDD) — microseconds to milliseconds',
        'NetworkTier (same-DC / cross-AZ / cross-region) — 0.5 ms to 150 ms',
      ],
      apiSketch: `// Latency Budget Example (p99 target: 100 ms)
TLS + DNS (cached/keep-alive):   ~2 ms (same region) / ~150 ms (cold cross-region)
API Gateway + Auth JWT check:    ~1 ms (CPU verify, no DB hop)
Redis cache hit (intra-DC):      ~0.5 - 1 ms
Postgres indexed SELECT (NVMe):  ~1 - 5 ms
10 sequential DB queries (N+1!): ~30 - 50 ms  <-- latency killer!
10 parallel DB queries (async):  ~5 - 8 ms    (bounded by slowest)
HDD random seek × 5:             ~40 - 50 ms  (100x slower than RAM!)`,
      highLevelDesign: [
        {
          vi: 'Ghi nhớ thang bậc độ lớn (tỷ lệ người: 1 ns = 1 giây → RAM ~2 phút, SSD ~2 ngày, RTT xuyên châu lục ~5 năm).',
          en: 'Memorize order-of-magnitude anchors (human scale: 1 ns = 1 second → RAM is ~2 min, SSD is ~2 days, cross-continent RTT is ~5 years).',
        },
        {
          vi: 'Tìm nút thắt áp đảo trên đường request: thường là RTT xuyên vùng, quét đĩa không index, hoặc N+1 RPC tuần tự.',
          en: 'Identify the dominant bottleneck in any request path: usually cross-region RTT, unindexed disk scans, or sequential N+1 RPCs.',
        },
        {
          vi: 'Kiểm tra trần 1 máy trước khi tăng độ phức tạp: 64 GB RAM chứa ~60M bản ghi 1 KB; 1 node Postgres NVMe gánh tốt hàng triệu user.',
          en: 'Check single-node limits before adding complexity: 64 GB RAM holds ~60M 1 KB hot records; one NVMe Postgres node serves most startups to millions of users.',
        },
        {
          vi: 'Chia ngân sách độ trễ từ trên xuống (top-down): phân bổ ms cho edge, auth, cache, DB và serialize.',
          en: 'Design latency budgets top-down: allocate ms across edge, auth, cache, DB, and serialization.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao mẫu N+1 tuần tự vẫn phá nát p99 dù mỗi truy vấn chỉ tốn 2 ms?',
            en: 'Why does a sequential N+1 query pattern ruin p99 latency even when every query takes only 2 ms?',
          },
          answer: {
            vi: '20 truy vấn tuần tự có index tốn tối thiểu 20 × 2 ms = 40 ms chỉ để chờ RTT, cộng thêm khuếch đại độ trễ đuôi (nếu mỗi query p99 = 5 ms, chuỗi 20 bước vọt lên 60–100 ms). Gộp thành 1 câu `WHERE id IN (...)` hoặc gọi song song có giới hạn kéo độ trễ về lại ~3–6 ms và tiết kiệm slot kết nối DB.',
            en: '20 sequential indexed queries take 20 × 2 ms = 40 ms minimum just waiting on round trips, plus tail-latency amplification: if each query has p99 = 5 ms, chaining 20 sequentially pushes overall latency past 60–100 ms. Batching into one `WHERE id IN (...)` query or running independent calls in parallel with bounded concurrency cuts latency back to ~3–6 ms and saves DB connection slots.',
          },
        },
        {
          question: {
            vi: 'Nếu Redis đạt ~100k ops/s trên 1 luồng, tại sao băng thông mạng vẫn có thể nghẽn trước CPU?',
            en: 'If Redis is ~100k ops/s on one thread, why can network bandwidth still saturate first?',
          },
          answer: {
            vi: '100k ops/s với value 100 byte chỉ tốn 10 MB/s (80 Mbps). Nhưng với blob 100 KB thì thành 10 GB/s (80 Gbps), làm bão hòa card mạng 10 Gbps hoặc 25 Gbps từ rất lâu trước khi CPU chạm 100%. Luôn kiểm tra đồng thời cả ops/s lẫn `ops/s × payload_size` (NIC 10 Gbps ≈ 1.25 GB/s tối đa).',
            en: '100k ops/s of 100-byte values is only 10 MB/s (80 Mbps). But 100k ops/s of 100 KB blobs is 10 GB/s (80 Gbps), saturating a 10 Gbps or 25 Gbps NIC far before CPU hits 100%. Always check BOTH ops/s and `ops/s × payload_size` against NIC throughput (10 Gbps ≈ 1.25 GB/s max).',
          },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-load-balancer'],
      hint: {
        vi: 'RAM nhanh hơn SSD ngẫu nhiên ~100× và nhanh hơn HDD seek ~100,000×; RTT nội DC (~0.5 ms) nhanh hơn RTT xuyên lục địa (~100 ms) ~200×.',
        en: 'RAM is ~100× faster than random SSD and ~100,000× faster than HDD seek; intra-DC RTT (~0.5 ms) is ~200× faster than cross-continent RTT (~100 ms).',
      },
      edgeCases: [
        {
          vi: 'Nhầm lẫn băng thông đọc tuần tự HDD (~150 MB/s) với IOPS seek ngẫu nhiên (~100–200 IOPS)',
          en: 'Confusing sequential HDD bandwidth (~150 MB/s) with random seek IOPS (~100–200 IOPS)',
        },
        {
          vi: 'Bỏ quên nghẽn card mạng (NIC) khi ước lượng API QPS cao trả JSON lớn (>50 KB)',
          en: 'Ignoring NIC saturation when estimating high-QPS endpoints with large JSON payloads (>50 KB)',
        },
        {
          vi: 'Mải tối ưu vài microsecond CPU nhưng bỏ sót một lời gọi DB xuyên vùng mất 150 ms',
          en: 'Optimizing CPU microseconds while overlooking a 150 ms cross-region database round trip',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w1-url-shortener-api',
      day: 3,
      title: 'Core entities & API for a URL shortener',
      difficulty: 'Easy',
      pattern: 'Entity Modeling & Contract-First API',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://docs.cloud.google.com/apis/design',
      referenceSource: 'Google Cloud API Design Guide',
      prompt: {
        vi: 'Thiết kế các thực thể cốt lõi tối giản và hợp đồng HTTP API cho URL shortener đã đóng khung ở Ngày 0. Bao gồm tạo link (kèm custom alias & hạn dùng tùy chọn), redirect, xóa, schema request/response và mã HTTP chuẩn xác.',
        en: 'Design the minimal core entities and HTTP API contract for the URL shortener scoped on Day 0. Include creation (with optional custom alias and expiry), redirection, deletion, request/response schemas, and exact HTTP status codes.',
      },
      functionalRequirements: [
        {
          vi: 'Tạo URL ngắn từ URL dài hợp lệ, cho phép truyền thêm `customAlias` và `expiresAt`.',
          en: 'Create a short URL from a validated long URL, optionally specifying `customAlias` and `expiresAt`.',
        },
        {
          vi: 'Giải mã `/{shortCode}` với mã redirect đúng chuẩn kèm header `Location`.',
          en: 'Resolve `/{shortCode}` with the right redirect status code and `Location` header.',
        },
        {
          vi: 'Lấy thông tin chi tiết link (cho chủ sở hữu) và xóa/vô hiệu hóa link ngắn.',
          en: 'Retrieve link metadata (for owners) and delete/disable a short link.',
        },
        {
          vi: 'Trả về lỗi rõ ràng, dễ đọc cho máy đối với URL sai định dạng, trùng alias hoặc link hết hạn/không tồn tại.',
          en: 'Return clear, machine-readable errors for invalid URLs, duplicate custom aliases, and expired/missing links.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Đặt tên REST nhất quán, kiểm tra đầu vào chặt chẽ (chặn `javascript:` hoặc đích SSRF nội bộ).',
          en: 'Consistent RESTful naming, strict input validation (reject `javascript:` or internal SSRF targets).',
        },
        {
          vi: 'Xóa idempotent an toàn và rate-limit endpoint tạo link để chặn spam/lạm dụng.',
          en: 'Idempotent safe deletion and rate-limited creation endpoint to curb spam/abuse.',
        },
        {
          vi: 'Hợp đồng API tách khỏi tầng lưu trữ để có thể đổi SQL/NoSQL mà không ảnh hưởng client.',
          en: 'API contract decoupled from storage internals so we can swap SQL/NoSQL without breaking clients.',
        },
        {
          vi: 'Payload tối thiểu trên đường redirect nóng (`302` kèm `Location`, body rỗng).',
          en: 'Minimal payload size on hot redirect path (`302` with `Location`, empty body).',
        },
      ],
      estimation: {
        vi: 'Độ dài mã ngắn: bảng chữ Base62 (`[0-9a-zA-Z]`, 62 ký tự). 6 ký tự = 62^6 ≈ 56.8B mã; 7 ký tự = 62^7 ≈ 3.52T mã (đủ dùng >900 năm ở 100M link/tháng). Request POST trung bình ≈ 250 B; response redirect ≈ 180 B header.',
        en: 'Short code length: Base62 alphabet (`[0-9a-zA-Z]`, 62 chars). 6 chars = 62^6 ≈ 56.8B codes; 7 chars = 62^7 ≈ 3.52T codes (enough for >900 years at 100M links/mo). Average POST payload ≈ 250 B; redirect response ≈ 180 B headers.',
      },
      coreEntities: [
        'ShortLink { shortCode: PK, longUrl: string, userId?: string, expiresAt?: timestamp, isCustom: bool, createdAt: timestamp, deletedAt?: timestamp }',
        'User { userId: PK, apiKeyHash: string, tier: enum, createdAt: timestamp }',
      ],
      apiSketch: `// 1. Create short link (authenticated or rate-limited anon)
POST /v1/urls
Req:  { "longUrl": "https://example.com/a/b", "customAlias": "my-sale", "expiresAt": "2028-01-01T00:00:00Z" }
Res:  201 Created
      { "shortCode": "my-sale", "shortUrl": "https://sho.rt/my-sale", "expiresAt": "2028-01-01T00:00:00Z" }
Err:  400 Bad Request (invalid URL) | 409 Conflict (alias taken) | 429 Too Many Requests

// 2. Redirect (hot path)
GET /{shortCode}
Res:  302 Found  |  Location: https://example.com/a/b
Err:  404 Not Found (unknown) | 410 Gone (expired or deleted)

// 3. Delete link
DELETE /v1/urls/{shortCode}
Auth: Bearer <token> (must own link)
Res:  204 No Content | 403 Forbidden | 404 Not Found`,
      highLevelDesign: [
        {
          vi: 'Chỉ liệt kê danh từ trực tiếp phục vụ FR — không nhét cache, LB hay queue vào Core Entities.',
          en: 'List only the nouns that directly back FRs — do not pollute Core Entities with caches, LBs, or queues.',
        },
        {
          vi: 'Đánh dấu rõ khóa chính (`shortCode`) và trường tùy chọn/nullable để ràng buộc schema khớp yêu cầu.',
          en: 'Mark primary key (`shortCode`) and optional/nullable fields clearly so schema constraints reflect requirements.',
        },
        {
          vi: 'Chọn đúng động từ và status code HTTP (`201`, `302`, `400`, `404`, `409`, `410`, `429`) thay vì luôn trả `200 { error }`.',
          en: 'Pick exact HTTP verbs and status codes (`201`, `302`, `400`, `404`, `409`, `410`, `429`) instead of returning `200 { error }`.',
        },
        {
          vi: 'Bảo vệ POST công khai khỏi URL độc hại, đường dẫn hệ thống (`/v1`, `/health`) và lạm dụng open-redirect.',
          en: 'Guard public POST endpoints against malformed URLs, reserved paths (`/v1`, `/health`), and open-redirect abuse.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Mã `shortCode` có nên phân biệt hoa/thường không? Nếu không phân biệt thì sao?',
            en: 'Should `shortCode` be case-sensitive? What happens if you make it case-insensitive?',
          },
          answer: {
            vi: 'Base62 (`0-9a-zA-Z`) phân biệt hoa/thường cho 62^7 ≈ 3.52T mã trong 7 ký tự. Base36 (`0-9a-z`) không phân biệt hoa/thường giảm xuống 36^7 ≈ 78B mã (nhỏ hơn 45×), buộc dùng 8 ký tự (2.8T). Đánh đổi: Base62 gọn hơn 1 byte, còn Base36 tránh đọc nhầm chữ hoa/thường khi in ấn. Đa số hệ thống hiện đại chọn Base62.',
            en: 'Base62 (`0-9a-zA-Z`) is case-sensitive and gives 62^7 ≈ 3.52T codes in 7 characters. Case-insensitive Base36 (`0-9a-z`) drops capacity to 36^7 ≈ 78B codes (45× smaller), forcing 8 chars to stay comfortable (2.8T). Trade-off: Base62 saves 1 byte and yields shorter links, while Base36 prevents human typo confusion when links are read aloud or printed. Most modern shorteners use case-sensitive Base62.',
          },
        },
        {
          question: {
            vi: 'Làm sao tránh custom alias trùng với route API hoặc từ khóa hệ thống?',
            en: 'How do you prevent a custom alias from colliding with API routes or reserved words?',
          },
          answer: {
            vi: 'Kiểm tra alias bằng regex chặt (`^[a-zA-Z0-9_-]{4,32}$`), giữ danh sách tiền tố cấm (`api`, `v1`, `admin`, `health`, `static`), hoặc tách API sang subdomain riêng (`api.sho.rt` vs `sho.rt/{code}`). Tách subdomain xóa sạch nguy cơ đụng namespace và giúp cấu hình CDN cho redirect độc lập hoàn toàn.',
            en: 'Validate custom aliases against a strict regex (`^[a-zA-Z0-9_-]{4,32}$`), maintain a denylist of reserved prefixes (`api`, `v1`, `admin`, `health`, `static`), or serve API routes on a separate subdomain (`api.sho.rt` vs `sho.rt/{code}`). Separate subdomains cleanly eliminate namespace collisions forever and let CDN rules tune redirect caching independently.',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-sql-db'],
      hint: {
        vi: 'Tách `api.sho.rt/v1/urls` khỏi `sho.rt/{shortCode}` để triệt tiêu xung đột route và cấu hình cache CDN gọn gàng.',
        en: 'Separate `api.sho.rt/v1/urls` from `sho.rt/{shortCode}` if you want zero route collision risk and clean CDN rules.',
      },
      edgeCases: [
        {
          vi: 'Trả `200 OK` thay vì redirect `301/302` trên `GET /{shortCode}`',
          en: 'Returning 200 OK instead of 301/302 redirect on `GET /{shortCode}`',
        },
        {
          vi: 'Quên trả `409 Conflict` khi trùng `customAlias` và `410 Gone` cho link đã hết hạn',
          en: 'Forgetting 409 Conflict for duplicate `customAlias` and 410 Gone for expired links',
        },
        {
          vi: 'Cho phép scheme nguy hiểm (`javascript:`, `data:`) hoặc vòng lặp tự trỏ (`sho.rt/a -> sho.rt/a`)',
          en: 'Allowing unsafe URL schemes (`javascript:`, `data:`) or self-referential redirect loops (`sho.rt/a -> sho.rt/a`)',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w1-availability-math',
      day: 4,
      title: 'Availability math: nines, SLA/SLO/SLI',
      difficulty: 'Medium',
      pattern: 'Reliability Math & Error Budgets',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://sre.google/sre-book/service-level-objectives/',
      referenceSource: 'Google SRE Book — SLOs',
      prompt: {
        vi: 'Tính ngân sách downtime mỗi tháng và năm cho 99%, 99.9%, 99.95%, 99.99% và 99.999%. Sau đó tính độ sẵn sàng tổng hợp của chuỗi nối tiếp 3 service 99.9% so với 2 service 99.9% chạy song song dự phòng, rồi định nghĩa SLI, SLO, SLA và Error Budget cho một checkout API.',
        en: 'Compute monthly and yearly downtime budgets for 99%, 99.9%, 99.95%, 99.99%, and 99.999%. Then compute combined availability for a serial dependency chain of three 99.9% services vs two parallel redundant 99.9% services, and define an SLI, SLO, SLA, and Error Budget for a checkout API.',
      },
      functionalRequirements: [
        {
          vi: 'Quy đổi số lượng "số 9" thành thời gian downtime cho phép mỗi ngày, tháng (30 ngày) và năm (365 ngày).',
          en: 'Convert "nines" targets into concrete allowable downtime per day, month (30 days), and year (365 days).',
        },
        {
          vi: 'Tính availability tổng hợp cho chuỗi nối tiếp (`A × B × C`) và failover song song (`1 - (1-A)(1-B)`).',
          en: 'Calculate composite availability for serial chains (`A × B × C`) and parallel failovers (`1 - (1-A)(1-B)`).',
        },
        {
          vi: 'Phân biệt rõ SLI (tỷ lệ đo thực tế), SLO (mục tiêu nội bộ), Error Budget (`1 - SLO`) và SLA (hợp đồng ngoài).',
          en: 'Distinguish SLI (measured ratio), SLO (internal target), Error Budget (`1 - SLO`), and SLA (external contract).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không bao giờ cam kết 100% availability — chi phí biên tăng theo hàm mũ với mỗi số 9 thêm vào.',
          en: 'Never promise 100% availability — marginal cost grows exponentially per extra nine.',
        },
        {
          vi: 'Giữ SLO nội bộ chặt hơn SLA bên ngoài để team kịp phản ứng trước khi vi phạm hợp đồng.',
          en: 'Keep internal SLOs stricter than external SLAs so teams react before contract penalties trigger.',
        },
        {
          vi: 'Đo SLI từ góc nhìn người dùng/edge (request tốt / tổng request hợp lệ), không chỉ nhìn CPU server.',
          en: 'Measure SLIs from the user/edge perspective (good requests / total valid requests), not just server CPU.',
        },
      ],
      estimation: {
        vi: '99% = 3.65 ngày/năm (7.2 giờ/tháng). 99.9% = 8.76 giờ/năm (43.8 phút/tháng). 99.95% = 4.38 giờ/năm (21.9 phút/tháng). 99.99% = 52.6 phút/năm (4.38 phút/tháng). 99.999% = 5.26 phút/năm (26.3 s/tháng). Nối tiếp (3 × 99.9%): 0.999^3 ≈ 99.7% (2.16 giờ/tháng lỗi!). Song song (2 × 99.9%): 1 - 0.001^2 = 99.9999% lý thuyết (chưa tính lỗi tương quan chung!).',
        en: '99% = 3.65 d/yr (7.2 h/mo). 99.9% = 8.76 h/yr (43.8 min/mo). 99.95% = 4.38 h/yr (21.9 min/mo). 99.99% = 52.6 min/yr (4.38 min/mo). 99.999% = 5.26 min/yr (26.3 s/mo). Serial (3 × 99.9%): 0.999^3 ≈ 99.7% (2.16 h/mo down!). Parallel (2 × 99.9%): 1 - 0.001^2 = 99.9999% theoretical (ignores shared failure domains!).',
      },
      coreEntities: [
        'SLI: fraction of valid HTTP requests returning non-5xx within 300 ms over a 30-day rolling window',
        'SLO: SLI >= 99.9% (allows 0.1% error budget ≈ 43 min/mo)',
        'SLA: contract >= 99.5% with service credits if breached',
      ],
      apiSketch: `// Serial vs Parallel Availability Rules
Serial (AND — all must succeed):
  A_total = A_1 × A_2 × A_3
  Example: Auth(99.9%) -> Order(99.9%) -> DB(99.9%)
  Result : 0.999^3 = 0.997003 (~99.7%, >3x downtime!)

Parallel (OR — independent failover):
  A_total = 1 - (1 - A_1) × (1 - A_2)
  Example: Active-Active LB in Zone A (99.9%) & Zone B (99.9%)
  Result : 1 - (0.001)^2 = 0.999999 (if truly independent!)

Error Budget:
  Budget = (1 - SLO) × Total_Requests
  At 99.9% SLO and 10M req/mo -> 10,000 failed req allowed`,
      highLevelDesign: [
        {
          vi: 'Định nghĩa SLI hướng người dùng (tỷ lệ thành công + percentile độ trễ) tại ranh giới load balancer / probe giả lập.',
          en: 'Define user-centric SLIs (availability ratio + latency percentile) at the load balancer / synthetic probe boundary.',
        },
        {
          vi: 'Đặt SLO bám nhu cầu kinh doanh (công cụ nội bộ: 99.5%, SaaS API: 99.9%, lõi thanh toán: 99.99%), tránh chạy theo số 9 ảo.',
          en: 'Set SLO based on business need (internal tool: 99.5%, SaaS API: 99.9%, payments core: 99.99%), NOT vanity nines.',
        },
        {
          vi: 'Công khai Error Budget để cân bằng tốc độ và ổn định: còn ngân sách thì deploy nhanh; cạn ngân sách thì dừng feature tập trung độ bền.',
          en: 'Expose the Error Budget to balance velocity vs reliability: ship fast while budget remains; freeze releases to fix reliability when exhausted.',
        },
        {
          vi: 'Xóa điểm lỗi đơn (SPOF) trên chuỗi đồng bộ trọng yếu; đẩy phụ thuộc không thiết yếu sang queue bất đồng bộ hoặc fallback mềm.',
          en: 'Eliminate serial single points of failure on the critical path; use async queues or graceful fallbacks for non-critical dependencies.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao công thức song song `1 - 0.001^2 = 99.9999%` thường đánh lừa ta trong thực tế?',
            en: 'Why does parallel math `1 - 0.001^2 = 99.9999%` lie in real-world distributed systems?',
          },
          answer: {
            vi: 'Công thức đó giả định hai sự cố hoàn toàn độc lập thống kê. Thực tế, lỗi tương quan (correlated failures) mới là thủ phạm chính: cấu hình đẩy sai, sự cố DNS, migration schema lỗi, hay bug ở control plane đánh sập cùng lúc cả hai replica. Dự phòng đa AZ thực tế thường mua thêm ~1 số 9 (99.9% → 99.99%), không phải 3 số 9.',
            en: 'That formula assumes failure events are statistically independent. In reality, correlated failures dominate: a bad config push, a DNS outage, a schema migration, a shared control-plane bug, or a single region power event knocks out both replicas simultaneously. Real-world redundancy across AZs typically buys ~1 extra nine (99.9% → 99.99%), not 3 nines.',
          },
        },
        {
          question: {
            vi: 'Chuyển một phụ thuộc từ đồng bộ sang bất đồng bộ giúp tăng độ sẵn sàng như thế nào?',
            en: 'How does moving a dependency from synchronous to asynchronous improve availability?',
          },
          answer: {
            vi: 'Giả sử Checkout gọi đồng bộ EmailService (99.9%) và FraudLog (99.9%). Cộng với Payment (99.9%), tổng chỉ còn 99.7%. Đẩy Email/FraudLog vào queue bền vững (SQS/Kafka) thay vì chặn response giúp Checkout chỉ phụ thuộc đồng bộ vào Payment (99.9%), giảm 3× tỷ lệ lỗi khách hàng gặp phải.',
            en: 'Suppose Checkout synchronously calls EmailService (99.9%) and FraudLog (99.9%). Combined with Payment (99.9%), availability drops to 99.7%. By pushing Email/FraudLog events to a durable queue (like SQS/Kafka) instead of blocking the response, Checkout only depends synchronously on Payment (99.9%), cutting customer-facing failures by 3× while retrying downstream work later.',
          },
        },
      ],
      buildingBlocks: ['bb-load-balancer', 'bb-message-queue', 'bb-coordination'],
      hint: {
        vi: 'Phụ thuộc nối tiếp nhân lại (`0.999^k`, càng tệ đi); dự phòng song song độc lập nhân xác suất lỗi (`1 - 0.001^k`, tốt lên).',
        en: 'Serial dependencies multiply (`0.999^k`, getting worse); independent parallel failover multiplies failure rates (`1 - 0.001^k`, getting better).',
      },
      edgeCases: [
        {
          vi: 'Nhầm lẫn SLO (mục tiêu nội bộ) với SLA (hợp đồng pháp lý có bồi thường tài chính)',
          en: 'Confusing SLO (internal target) with SLA (legal contract with financial penalties)',
        },
        {
          vi: 'Đặt SLA và SLO bằng nhau khiến không còn vùng đệm cảnh báo trước khi vi phạm hợp đồng',
          en: 'Setting the exact same target for SLA and SLO, leaving zero buffer to react before breaching contracts',
        },
        {
          vi: 'Gộp lỗi 4xx của client vào SLI availability của server làm nhiễu cảnh báo 5xx thật',
          en: 'Counting client 4xx errors against server availability SLI, masking real 5xx incidents',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w1-pastebin-walkthrough',
      day: 5,
      title: 'Timed framework walkthrough: Pastebin',
      difficulty: 'Medium',
      pattern: 'Hello Interview Delivery Framework',
      exerciseType: 'drill',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Chạy trọn khung 5 bước Hello Interview cho bài Pastebin trong 35 phút bấm giờ: Requirements (5p) → Core Entities (2p) → API (5p) → High-Level Design (13p) → Deep Dives (10p). Người dùng dán văn bản (tối đa 10 MB) và chia sẻ link ngắn chỉ đọc kèm hạn dùng tùy chọn.',
        en: 'Run the full 5-step Hello Interview Delivery Framework on Pastebin under a 35-minute timer: Requirements (5m) → Core Entities (2m) → API (5m) → High-Level Design (13m) → Deep Dives (10m). Users upload text snippets (up to 10 MB) and share a short read-only link with optional expiration.',
      },
      functionalRequirements: [
        {
          vi: 'Người dùng dán đoạn text (tối đa 10 MB) và nhận về một URL ngắn duy nhất.',
          en: 'Users paste text (up to 10 MB) and receive a unique short URL.',
        },
        {
          vi: 'Bất kỳ ai có URL đều xem được nội dung thô hoặc tô màu cú pháp cho tới khi hết hạn.',
          en: 'Anyone with the URL can view the raw or syntax-highlighted paste until it expires.',
        },
        {
          vi: 'Có thể tùy chọn TTL hết hạn (10 phút, 1 ngày, 1 năm, hoặc không hết hạn) và custom slug.',
          en: 'Users may optionally set an expiration TTL (10 min, 1 day, 1 year, or never) and a custom slug.',
        },
        {
          vi: 'Paste hết hạn trả `410 Gone`/`404` và được dọn dẹp dần khỏi bộ lưu trữ.',
          en: 'Expired pastes return 410 Gone/404 and are eventually purged from storage.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Thiên về đọc: tỷ lệ đọc/ghi ~10:1 (1M paste mới/ngày, 10M lượt đọc/ngày).',
          en: 'Read-heavy: ~10:1 read-to-write ratio (1M new pastes/day, 10M reads/day).',
        },
        {
          vi: 'Độ trễ đọc thấp: p99 < 100 ms cho paste văn bản nhỏ (<100 KB).',
          en: 'Low read latency: p99 < 100 ms for small text pastes (<100 KB).',
        },
        {
          vi: 'Độ sẵn sàng cao (99.9%) cho chiều đọc; eventual consistency chấp nhận được cho thống kê/dọn rác.',
          en: 'High availability (99.9%) for reads; eventual consistency acceptable for analytics/deletion cleanup.',
        },
        {
          vi: 'Bền vững: paste đã nhận không được mất (99.999%+); giới hạn cứng tối đa 10 MB.',
          en: 'Durability: accepted pastes must not be lost (99.999%+); max paste size enforced at 10 MB.',
        },
      ],
      estimation: {
        vi: 'Ghi: 1M/ngày ÷ 10^5 ≈ 10 writes/s avg (~50 đỉnh). Đọc: 10M/ngày ÷ 10^5 ≈ 100 reads/s avg (~500 đỉnh). Cỡ paste trung bình ≈ 10 KB (đuôi dài tới 10 MB). Lưu trữ/ngày: 1M × 10 KB = 10 GB/ngày → 5 năm ≈ 18.25 TB (×3 replicas ≈ 55 TB). Metadata (200 B/dòng): 1.825B dòng × 200 B ≈ 365 GB — nằm gọn trong 1 DB SQL (có shard nhẹ)!',
        en: 'Writes: 1M/day ÷ 10^5 ≈ 10 writes/s avg (~50 peak). Reads: 10M/day ÷ 10^5 ≈ 100 reads/s avg (~500 peak). Avg paste size ≈ 10 KB (long tail up to 10 MB). Daily storage: 1M × 10 KB = 10 GB/day → 5 yrs ≈ 18.25 TB (×3 replicas ≈ 55 TB). Metadata (200 B/row): 1M × 365 × 5 = 1.825B rows × 200 B ≈ 365 GB — fits easily on one sharded SQL DB!',
      },
      coreEntities: [
        'PasteMetadata (pasteKey: PK, objectUrl, sizeBytes, contentType, expiresAt, createdAt, userId?)',
        'PasteContent (binary/text blob stored in Object Storage, keyed by pasteKey)',
      ],
      apiSketch: `POST /v1/pastes
Req: { "content": "print('hi')", "syntax": "python", "ttlSeconds": 86400, "customKey": null }
Res: 201 Created { "pasteKey": "k9Lp2Qx", "url": "https://paste.dev/k9Lp2Qx", "expiresAt": "..." }

GET /v1/pastes/{pasteKey}
Res: 200 OK { "content": "...", "syntax": "python", "createdAt": "...", "expiresAt": "..." }
Err: 404 Not Found | 410 Gone (expired)

GET /raw/{pasteKey}
Res: 200 OK (Content-Type: text/plain; charset=utf-8; X-Content-Type-Options: nosniff)`,
      highLevelDesign: [
        {
          vi: 'Client gửi POST/GET qua API Gateway / Load Balancer có rate-limit theo IP và giới hạn body 10 MB.',
          en: 'Client sends POST/GET through an API Gateway / Load Balancer with per-IP rate limiting and 10 MB body limit.',
        },
        {
          vi: 'Luồng ghi: Paste Service validate, cấp khóa Base62 duy nhất, đẩy blob văn bản lên Object Storage (S3), rồi commit metadata (key, s3Path, expiresAt) vào DB.',
          en: 'Write path: Paste Service validates payload, gets a unique Base62 key, uploads the text blob to Object Storage (S3), and commits metadata (key, s3Path, expiresAt) to the Metadata DB.',
        },
        {
          vi: 'Luồng đọc: kiểm tra Redis cache (paste nóng), miss thì đọc DB kiểm tra `expiresAt` và lấy `s3Path`, tải blob từ S3 (hoặc trả CDN signed URL với file lớn) rồi nạp cache.',
          en: 'Read path: Paste Service checks Redis cache (hot pastes), falls back to Metadata DB for `expiresAt` check and `s3Path`, fetches blob from S3 (or serves CDN signed URL for large pastes), and populates cache.',
        },
        {
          vi: 'Worker dọn dẹp: tác vụ định kỳ quét các dòng hết hạn qua index `expiresAt` (hoặc S3 lifecycle rule) để xóa dần metadata và blob.',
          en: 'Cleanup worker: periodic job scans expired keys via an index on `expiresAt` (or S3 lifecycle rules) to delete stale metadata and blobs asynchronously.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao lưu nội dung paste vào Object Storage (S3) thay vì cột TEXT trong Postgres?',
            en: 'Why store paste bodies in Object Storage (S3) instead of a TEXT column in Postgres?',
          },
          answer: {
            vi: 'Metadata chỉ ~200 B/dòng (~365 GB sau 5 năm) — cực nhanh để đánh index, cache và backup trong Postgres. Còn nội dung paste có thể tới 10 MB (tổng 18+ TB thô). Nhồi blob nhiều MB vào Postgres làm phình buffer cache, chậm backup/vacuum và hỏng OLTP IOPS. Đánh đổi: thêm S3 tốn thêm 1 hop mạng khi miss cache (~10–20 ms), được che bởi Redis/CDN.',
            en: 'Metadata rows are tiny (~200 B), totaling ~365 GB over 5 years — fast to index, cache, and back up in Postgres. Paste bodies can reach 10 MB and total 18+ TB raw. Storing multi-MB blobs in Postgres bloats buffer caches, slows backups/vacuums, and hurts OLTP IOPS. Trade-off: adding S3 adds one extra network hop on cache miss (~10–20 ms), which we hide with Redis/CDN for popular pastes.',
          },
        },
        {
          question: {
            vi: 'Xử lý lỗi bán phần khi ghi cả S3 và Postgres như thế nào?',
            en: 'How do you handle partial failures when writing to both S3 and Postgres?',
          },
          answer: {
            vi: 'Ghi S3 TRƯỚC rồi mới insert metadata vào Postgres. Nếu S3 lỗi, DB sạch và client retry thoải mái. Nếu Postgres lỗi sau khi S3 xong, client nhận lỗi và chỉ dư 1 blob mồ côi vô hình trong S3 (worker/lifecycle quét dọn sau). Nếu đảo ngược thứ tự sẽ sinh metadata treo trỏ vào blob không tồn tại, gây lỗi 500 khi đọc.',
            en: 'Write to S3 FIRST, then insert metadata into Postgres. If S3 fails, nothing is committed in DB and the client retries cleanly. If Postgres fails after S3 succeeds, the client gets an error and an orphan blob sits in S3 (invisible to users, swept later by an S3 lifecycle/GC job comparing metadata). Reversing the order risks "dangling metadata" pointing to a nonexistent blob, which causes 500s on user reads.',
          },
        },
      ],
      buildingBlocks: [
        'bb-load-balancer',
        'bb-api-gateway',
        'bb-sql-db',
        'bb-object-storage',
        'bb-cache-redis',
        'bb-cdn',
      ],
      hint: {
        vi: 'Bấm giờ nghiêm túc: chốt xong Requirements ở phút 5, giữ Entities tối giản, dành 10 phút cuối nói sâu về tách blob/metadata và dọn blob mồ côi.',
        en: 'Timebox strictly: stop refining Requirements at minute 5, keep Entities tiny, and spend the last 10 minutes on blob vs metadata split and orphan cleanup.',
      },
      edgeCases: [
        {
          vi: 'Phục vụ nội dung thô với `text/html` tạo lỗ hổng XSS lưu trữ (luôn dùng `text/plain` + `nosniff` hoặc domain sandbox)',
          en: 'Serving raw user HTML/JS with `text/html`, creating a stored XSS vulnerability (always use `text/plain` + `nosniff` or sandboxed domain)',
        },
        {
          vi: 'Xóa dòng hết hạn bằng 1 câu `DELETE` khổng lồ làm khóa bảng thay vì xóa theo lô bất đồng bộ',
          en: 'Deleting expired rows with one giant `DELETE` statement that locks the table instead of batched async cleanup',
        },
        {
          vi: 'Thiếu ràng buộc UNIQUE khi hai request đồng thời đòi cùng một custom key',
          en: 'Missing uniqueness enforcement if two concurrent writers request the same custom key',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w1-url-shortener-design',
      day: 6,
      title: 'Design a URL Shortener (Bitly)',
      difficulty: 'Medium',
      pattern: 'Base62 + Key Generation / Counter Range',
      exerciseType: 'design',
      timeboxMinutes: 50,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế hệ thống URL Shortener cấp production (Bitly) phục vụ 100M link mới/tháng và 10B lượt redirect/tháng. Bao phủ sinh khóa không đụng độ, caching, custom alias, hết hạn, ngữ nghĩa redirect và đếm click bất đồng bộ.',
        en: 'Design a production-grade URL shortener (Bitly) supporting 100M new short URLs/month and 10B redirects/month. Cover collision-free key generation, caching, custom aliases, expiration, redirect semantics, and asynchronous click counting.',
      },
      functionalRequirements: [
        {
          vi: 'Sinh URL ngắn duy nhất (`https://sho.rt/{code}`) từ mọi URL dài hợp lệ.',
          en: 'Generate a unique short URL (`https://sho.rt/{code}`) from any valid long URL.',
        },
        {
          vi: 'Chuyển hướng người truy cập từ `/{code}` về URL gốc với độ trễ rất thấp.',
          en: 'Redirect visitors from `/{code}` to the original URL with low latency.',
        },
        {
          vi: 'Hỗ trợ custom alias tùy chọn (duy nhất) và thời hạn hết hạn (TTL).',
          en: 'Support optional custom alias (unique) and optional expiration TTL.',
        },
        {
          vi: 'Đếm tổng lượt click bất đồng bộ mà không làm chậm đường redirect.',
          en: 'Track aggregate click counts asynchronously without slowing down the redirect path.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tỷ lệ đọc/ghi 100:1: ~40 writes/s avg (200 đỉnh), ~4,000 reads/s avg (20,000 đỉnh).',
          en: '100:1 read-to-write ratio: ~40 writes/s avg (200 peak), ~4,000 reads/s avg (20,000 peak).',
        },
        {
          vi: 'Độ trễ redirect p99 < 50 ms toàn cầu (mục tiêu < 10 ms khi trúng cache).',
          en: 'Redirect latency p99 < 50 ms globally (target < 10 ms on cache hit).',
        },
        {
          vi: 'Độ sẵn sàng cao (99.99% cho đọc); mã ngắn đảm bảo duy nhất và bền vững 5+ năm.',
          en: 'High availability (99.99% reads); short codes guaranteed unique and durable for 5+ years.',
        },
        {
          vi: 'Khó đoán/không tuần tự để đối thủ không đoán được sản lượng tạo link hằng ngày.',
          en: 'Unpredictable/non-sequential codes desirable so competitors cannot enumerate creation volume.',
        },
      ],
      estimation: {
        vi: 'Tổng link 5 năm = 100M × 60 = 6B link. Cỡ dòng ≈ 500 B → 6B × 500 B = 3 TB thô (×3 replicas ≈ 9 TB). Cache (20% link nóng trong ngày ≈ 66M mã × 500 B ≈ 33 GB RAM — vừa gọn 1–2 shard Redis có replica). Không gian Base62 7 ký tự = 62^7 ≈ 3.52 nghìn tỷ mã (>500× nhu cầu 5 năm).',
        en: '5-year links = 100M × 60 = 6B links. Row size ≈ 500 B (code + longUrl + userId + timestamps) → 6B × 500 B = 3 TB raw (×3 replicas ≈ 9 TB). Cache (20% of daily redirects ≈ 66M distinct codes/day × 500 B ≈ 33 GB RAM — fits in 1–2 Redis shards with replication). Base62 7-char space = 62^7 ≈ 3.52 trillion codes (>500× our 5-year need).',
      },
      coreEntities: [
        'ShortLink (shortCode: PK, longUrl, userId?, expiresAt?, createdAt, clickCount?)',
        'KeyRange (rangeId: PK, startId, endId, assignedWorkerId, allocatedAt) — for distributed counter leasing',
      ],
      apiSketch: `// Create short URL
POST /v1/urls
Headers: Authorization: Bearer <jwt> (optional), Idempotency-Key: <uuid>
Body: { "longUrl": "https://docs.example.com/guide", "customAlias": "guide27", "expiresAt": "2028-06-01T00:00:00Z" }
201 Created -> { "shortCode": "guide27", "shortUrl": "https://sho.rt/guide27" }

// Redirect (CDN/Edge or L7 LB -> Redirect Service)
GET /{shortCode}
302 Found
Location: https://docs.example.com/guide
Cache-Control: private, max-age=0, no-store   // or public, max-age=300 if analytics tolerance allows

// Async click event (emitted to queue/stream after redirect)
{ "shortCode": "guide27", "ts": 1790000000, "country": "VN", "referrer": "x.com" }`,
      highLevelDesign: [
        {
          vi: 'Client qua DNS → CDN/L7 Load Balancer → tách riêng Write Service (POST) và Read/Redirect Service (GET) stateless để scale độc lập.',
          en: 'Clients hit DNS → CDN/L7 Load Balancer → stateless Write Service (POST) and Read/Redirect Service (GET), scaled independently.',
        },
        {
          vi: 'Luồng ghi: cấp dải số 64-bit duy nhất qua ZooKeeper/etcd (vd thuê lô 1M ID trên RAM mỗi server), xáo bit bằng Feistel/Hashids để chống đoán tuần tự, mã hóa Base62 7 ký tự rồi lưu DB.',
          en: 'Write path: allocate a unique 64-bit integer from a ZooKeeper/etcd-coordinated counter range (e.g., 1M IDs leased in memory per app node), obfuscate via Feistel cipher or Hashids to prevent sequential guessing, Base62-encode to 7 chars, and persist in the DB.',
        },
        {
          vi: 'Luồng đọc: kiểm tra cache RAM/Redis (`code -> {longUrl, expiresAt}`). Miss thì hỏi DB sharded/replica, kiểm tra hạn dùng, nạp Redis kèm TTL và trả `302 Found`.',
          en: 'Read path: check in-memory/Redis cache (`code -> {longUrl, expiresAt}`). On miss, query sharded DB (or read replica) by `shortCode`, validate expiration, populate Redis with TTL, and return `302 Found`.',
        },
        {
          vi: 'Negative caching: cache tạm các mã không tồn tại/đã xóa (vd sentinel `NULL` TTL 60s) để bot quét mã bừa không đánh sập DB.',
          en: 'Negative caching: cache unknown/deleted codes briefly (e.g. `NULL` sentinel with 60s TTL) so bot scans for nonexistent codes do not hammer the DB.',
        },
        {
          vi: 'Luồng analytics: đẩy sự kiện click bất đồng bộ vào Message Queue / Event Stream; consumer gộp đếm theo lô vào DB phân tích để redirect không bao giờ chờ ghi click.',
          en: 'Analytics path: push click events asynchronously to a Message Queue / Event Stream; stream consumer batches counters every few seconds into an analytics DB so redirects never wait on click writes.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh 3 cách sinh mã: Hash+Truncate (MD5/SHA256), Auto-Increment trung tâm, và Counter thuê lô + Base62.',
            en: 'Compare three key-generation strategies: Hash+Truncate (MD5/SHA256), Central DB Auto-Increment, and Range-Leased Counter + Base62.',
          },
          answer: {
            vi: 'Hash+Truncate (7 ký tự đầu của MD5/Base62) không cần trạng thái và khó đoán, nhưng xác suất đụng độ (birthday) buộc kiểm tra DB & thử lại. Auto-Increment trung tâm đảm bảo duy nhất nhưng thành nút thắt ghi đơn và lộ sản lượng kinh doanh (`a`, `b`, `c`). Counter thuê lô (ZooKeeper/etcd cấp từng block 1M ID) cho 0 round-trip DB mỗi lần ghi, 0 đụng độ, scale ngang thoải mái, kết hợp hoán vị bit Feistel tạo mã 7 ký tự khó đoán. Đánh đổi: hụt vài ID nếu node crash — hoàn toàn vô hại.',
            en: 'Hash+Truncate (first 7 chars of MD5/Base62) is stateless and unpredictable, but birthday collisions force a DB existence check and retry loop (plus same URL hashes identically unless salted). Central DB Auto-Increment guarantees uniqueness, but becomes a single write bottleneck and exposes business volume via sequential IDs (`a`, `b`, `c`). Range-Leased Counter (via ZooKeeper/etcd/Postgres sequence blocks of 1M IDs) gives zero DB round-trips per write, zero collisions, horizontal write scaling, and when paired with a reversible permutation (Feistel/bit-shuffle) produces non-guessable 7-char codes. Trade-off: small gap of unused IDs if a server crashes — completely harmless.',
          },
        },
        {
          question: {
            vi: 'Làm sao bảo vệ khỏi hot key viral và cache stampede (vd link người nổi tiếng nhận 50k RPS)?',
            en: 'How do you protect against viral hot keys and cache stampedes (e.g. a celebrity link getting 50k RPS)?',
          },
          answer: {
            vi: 'Thứ nhất, thêm Redis replica hoặc cache LRU nội bộ trên RAM mỗi Redirect pod (TTL 60s) để hấp thụ 50k RPS tại chỗ mà không chạm Redis. Thứ hai, dùng singleflight / gộp request khi cache miss để chỉ 1 request xuống DB cho mỗi mã lạnh. Thứ ba, với link 301/bất biến, cho CDN edge cache (`s-maxage=3600`) để chặn tải ngay tại PoP.',
            en: 'First, size Redis cluster replication with read replicas or local in-process LRU cache (e.g. 60s TTL inside Redirect Service) to absorb 50k RPS locally without touching Redis at all. Second, use singleflight / request coalescing on cache miss so only 1 request hits the DB per cold key while concurrent waiters reuse the result. Third, for 301/immutable links, allow CDN edge caching (`s-maxage=3600`) so traffic never leaves the PoP.',
          },
        },
        {
          question: {
            vi: 'Làm sao cho custom alias sống chung an toàn với mã Base62 tự sinh?',
            en: 'How do custom aliases coexist cleanly with generated Base62 codes?',
          },
          answer: {
            vi: 'Dùng ràng buộc `UNIQUE` trên cột `shortCode` (DB đảm bảo nguyên tử khi tranh chấp, trả `409 Conflict` nếu đã có). Có thể tách quy tắc độ dài (mã sinh luôn 7 ký tự, custom alias ≥ 8 hoặc chứa `-`) HOẶC để unique index bảo vệ chung cả hai namespace.',
            en: 'Use a dedicated `customAlias` write path guarded by a `UNIQUE` index on `shortCode` (DB enforces atomicity against race conditions, returning `409 Conflict` if taken). Either enforce a reserved length rule (e.g. generated codes are always 7 chars, custom aliases >= 8 or contain `-`) OR simply let the unique constraint protect both namespaces — checking uniqueness only on custom aliases keeps generated writes wait-free.',
          },
        },
      ],
      buildingBlocks: [
        'bb-load-balancer',
        'bb-cdn',
        'bb-cache-redis',
        'bb-sql-db',
        'bb-coordination',
        'bb-event-stream',
      ],
      hint: {
        vi: 'Tách riêng đường redirect thiên đọc khỏi đường ghi và analytics. Thuê lô dải counter trong RAM để mỗi lệnh ghi không phải đồng bộ toàn cục.',
        en: 'Separate the read-heavy redirect path from writes and analytics. Lease counter blocks in memory so writes require zero coordination per request.',
      },
      edgeCases: [
        {
          vi: 'Hai request đồng thời đăng ký trùng custom alias (phải dựa vào ràng buộc UNIQUE của DB, không read-then-write)',
          en: 'Two concurrent requests claim the same custom alias (must rely on DB UNIQUE constraint, not read-then-write)',
        },
        {
          vi: 'Bot quét ngẫu nhiên mã 7 ký tự gây 100% cache miss làm quá tải DB (xử lý bằng Bloom filter hoặc negative cache TTL ngắn)',
          en: 'Bot scanning random 7-char codes causing 100% cache misses and DB overload (solve with Bloom filter or short negative-cache TTL)',
        },
        {
          vi: 'Coordinator cấp lô ID gián đoạn ngắn (app server vẫn tiếp tục chạy bằng lô ID đã thuê sẵn trên RAM)',
          en: 'Range-leasing coordinator goes down briefly (app servers keep serving from their already-leased in-memory block until exhausted)',
        },
      ],
    },
  ],
});
