import type { FoundationTopic } from '@/content/schema';

export const capacityObservabilityCraft: FoundationTopic = {
  id: 'sd-f-estimation-tradeoffs',
  order: 10,
  readMinutes: 26,
  shortTitle: {
    vi: 'Ước lượng & Quan sát',
    en: 'Estimation & Ops',
  },
  badge: {
    vi: 'Nền tảng 10 · Scale & Observability',
    en: 'Foundation 10 · Scale & Observability',
  },
  title: {
    vi: 'Toán Back-of-the-Envelope, Lộ trình 0→10M Users, Observability & Bảo vệ Trade-Off',
    en: 'Capacity Math, 0→10M Users Playbook, Observability & Trade-Off Defense',
  },
  summary: {
    vi: 'Thuần thục lũy thừa 10, bẫy chi phí Cloud (**egress $/GB, cross-AZ, NAT Gateway, provisioned IOPS**), bảng tiến hóa thực tế **0 → 10M users**, 3 trụ cột **Observability** (Logs JSON, **RED** vs **USE**, **HDR Histogram** / chứng minh p99 không cộng được, W3C tracing), và kịch bản **defend & pivot** khi interviewer đổi quy mô 10×.',
    en: 'Master powers-of-10 sizing, hidden **cloud cost traps** (egress $/GB, cross-AZ, NAT, IOPS), the **0→10M user evolution table**, **Observability** (structured logs, **RED** vs **USE**, **HDR histograms** & non-additive p99 proof, W3C tracing), and calm trade-off pivots under interview pushback.',
  },
  whyItMatters: {
    vi: 'Kiến trúc tuyệt vời nhất vẫn thất bại nếu tốn hóa đơn cloud gấp 5× doanh thu, mù tịt không biết service nào nghẽn lúc 2 giờ sáng, hay đóng băng khi interviewer đột ngột hỏi *"tăng tải lên 10 lần thì hộp nào sập trước?"*. Đây là module gom toàn bộ nền tảng thành phản xạ thực chiến.',
    en: 'Even elegant designs fail if cloud egress burns margin, dashboards hide outages behind bogus averaged p99s, or an interviewer’s 10× scale twist derails your diagram. This capstone foundation turns all 9 prior topics into executive-level judgment.',
  },
  concepts: [
    {
      heading: {
        vi: 'Lũy thừa 10, Định cỡ Cache 80/20 & Bẫy Chi phí Cloud (`$/GB`)',
        en: 'Powers-of-10 Math, 80/20 Sizing & Cloud Cost Traps (`$/GB`)',
      },
      explanation: {
        vi: 'Ước lượng tải chỉ tốn `<2 phút` để khóa bậc độ lớn (đúng `±2×` là xuất sắc): chia cho `10^5 s/ngày`, nhân `2–5×` đỉnh, nhân `×3` replication + `30%` disk headroom. Sau đó luôn ngó qua **3 khoản phí ẩn** thường ăn mòn hóa đơn cloud hơn cả CPU!',
        en: 'Back-of-the-envelope math takes `<2 min` to nail order-of-magnitude bottlenecks (`÷ 10^5 s/day`, `×2–5` peak, `×3` replication + `30%` headroom). Then sanity-check the **3 hidden cloud bill killers**!',
      },
      bullets: [
        {
          vi: 'Neo thời gian & dung lượng: `1 ngày = 86,400 s ≈ 10^5 s`; `1 tháng ≈ 2.5×10^6 s`; `1 năm ≈ 3×10^7 s`. `1 KB × 1M = 1 GB`, `1 MB × 1M = 1 TB`, `1 GB × 1M = 1 PB`. Cache nóng = `20%` lượng dữ liệu truy cập trong ngày (Pareto 80/20).',
          en: 'Anchors: `1 d ≈ 10^5 s`, `1 mo ≈ 2.5×10^6 s`, `1 yr ≈ 3×10^7 s`. `1 KB × 1M = 1 GB`, `1 MB × 1M = 1 TB`, `1 GB × 1M = 1 PB`. Size cache at `20%` daily read bytes.',
        },
        {
          vi: '**Bẫy Egress Internet & Cross-AZ**: AWS tính phí **~$0.09/GB egress** ra Internet (truyền `100 TB/tháng` video thẳng từ S3 tốn **~$9,000/tháng** — đặt CDN rẻ hơn 3–10×!). Ngay cả gọi RPC **chéo AZ** cũng tốn `$0.01/GB × 2` chiều + NAT Gateway **~$0.045/GB** (luôn bật VPC S3 Gateway Endpoint miễn phí!).',
          en: '**Egress & Cross-AZ Tax**: Direct S3 egress (`~$0.09/GB`) makes `100 TB/mo` cost **`~$9,000/mo`** (CDNs cut this sharply); cross-AZ hops cost `~$0.01/GB` each way and NAT gateways add `~$0.045/GB`!',
        },
        {
          vi: '**Bẫy IOPS & Log Ingestion**: Đĩa NVMe/SSD gắn thêm provisioned IOPS rất đắt, và log JSON `DEBUG` tràn lan ở `50k QPS` (`50k × 1 KB = 4.3 TB/ngày`!) có thể tốn tiền lưu observability **đắt hơn cả cụm app server** — phải sampling!',
          en: '**IOPS & Log Bloat**: Unsampled `DEBUG` logs at `50k QPS` emit `~4.3 TB/day` — frequently costing more in SaaS ingestion than the compute fleet itself! Use head/tail sampling.',
        },
      ],
    },
    {
      heading: {
        vi: 'Lộ trình Tiến hóa Thực tế: 0 → 10M Người dùng (Không Over-Engineer)',
        en: '0 → 10M Users Scaling Playbook (Earn Every Box)',
      },
      explanation: {
        vi: 'Không có công ty nào xây kiến trúc multi-region Kubernetes + Kafka ở ngày 1. Vẽ sơ đồ trưởng thành theo đúng bottleneck giúp interviewer thấy tư duy thực tế và biết điểm dừng đúng lúc.',
        en: 'No healthy product ships multi-region Kafka on day one. Scaling strictly when a measured bottleneck fires shows pragmatic engineering judgment.',
      },
      bullets: [
        {
          vi: '`0 → 10K` DAU (~`<10 QPS`): **1 Monolith + 1 Managed Postgres + Backup** (đừng vẽ microservices!).',
          en: '`0 → 10K` DAU (`<10 QPS`): One monolith + managed Postgres + automated backups.',
        },
        {
          vi: '`10K → 1M` DAU (`~100–3k QPS`): Tách DB, thêm **S3 + CDN**, **L7 LB + Stateless App Pool**, **Redis Cache-Aside**, **Read Replicas** và **Async Queue** (SQS) cho việc chậm.',
          en: '`10K → 1M` DAU (`100–3k QPS`): S3/CDN offload, L7 LB + stateless pool, Redis Cache-Aside, read replicas, and SQS workers.',
        },
        {
          vi: '`1M → 10M+` DAU (`10k–100k+ QPS`): **Kafka/CDC**, Search/OLAP tách biệt (ES/ClickHouse), **DB Sharding** (hoặc LSM cho tải ghi khủng), **Multi-AZ Static Stability → Multi-Region Cells** + Rate Limiting toàn cục.',
          en: '`1M → 10M+` DAU (`10k–100k+ QPS`): Kafka/CDC, dedicated Search/OLAP, database sharding/LSM, global rate limiting, and multi-region cells.',
        },
      ],
    },
    {
      heading: {
        vi: 'Observability: Logs JSON, RED vs USE, HDR Histograms & Tracing',
        en: 'Observability: Structured Logs, RED vs USE, HDR Histograms & Tracing',
      },
      explanation: {
        vi: 'Hệ thống không thể debug lúc 3h sáng nếu chỉ có biểu đồ CPU. Bộ ba **Metrics (nhanh, cảnh báo), Traces (soi đường đi qua microservices), Logs (bằng chứng chi tiết)** nối nhau qua **`trace_id`** trả lời nhanh câu hỏi: *"Chậm ở đâu và vì sao?"*',
        en: 'Blind systems fail slowly. Linking **Metrics** (cheap SLO alerts), **Distributed Traces** (hop latency breakdown), and **Structured Logs** (high-context events) via a shared **`trace_id`** compresses MTTR from hours to minutes.',
      },
      bullets: [
        {
          vi: '**RED** (cho *dịch vụ/user* — Tom Wilkie): **R**ate (QPS), **E**rrors (tỷ lệ lỗi), **D**uration (p50/p95/p99). **USE** (cho *tài nguyên phần cứng* — Brendan Gregg): **U**tilization (%), **S**aturation (độ dài hàng đợi), **E**rrors (packet drop/OOM).',
          en: '**RED** measures *service health* (Rate, Errors, Duration); **USE** diagnoses *resource limits* (Utilization, Saturation, Errors) across CPU, RAM, disk, and NICs.',
        },
        {
          vi: '**Vì sao KHÔNG được lấy trung bình của p99 (Non-Additive!)**: Giả sử Node A có `100` req (`p99 = 10 ms`), Node B có `10,000` req (`p99 = 900 ms`). Trung bình `(10+900)/2 = 455 ms` — **SAI HẲN** so với thực tế `~900 ms`! Phải xuất **HDR Histogram / Prometheus buckets / t-digest** để gộp đúng phân vị!',
          en: '**Why Averaging p99 Fails**: Node A (`100` reqs, `p99=10 ms`) + Node B (`10,000` reqs, `p99=900 ms`) averages to `455 ms`, hiding that real fleet p99 is `~900 ms`! Always merge **HDR Histograms / t-digest**.',
        },
        {
          vi: '**Distributed Tracing (OpenTelemetry W3C `traceparent`)**: Truyền `trace_id` + `span_id` qua HTTP/gRPC/Kafka headers; dùng **Tail-based Sampling** (giữ 100% traces bị lỗi hoặc `>500 ms`, chỉ giữ `1%` traces khỏe!) để tiết kiệm 95% chi phí lưu trữ.',
          en: '**W3C `traceparent` + Tail Sampling**: Propagate `trace_id` across HTTP/gRPC/Kafka; keep 100% of error/slow traces and `~1%` of fast successes.',
        },
      ],
    },
    {
      heading: {
        vi: 'Bảo vệ Trade-Off & Phản xạ khi Interviewer Đổi Đề (Pivot Drills)',
        en: 'Trade-Off Defense & Handling 10× Interview Pivots',
      },
      explanation: {
        vi: 'Trong 15 phút Deep Dives cuối, interviewer chắc chắn sẽ bẻ lái đề bài (*"Nếu đột nhiên gấp 10× tải?"*, *"Nếu yêu cầu RPO=0 thay vì eventual?"*). Đừng hoảng — điềm tĩnh dùng khung 3 câu: **Xác định nút vỡ mới → Đặt 2 phương án lên bàn cân → Chọn 1 và nêu rõ thứ hy sinh**.',
        en: 'Interviewers probe seniority by twisting assumptions mid-flight. Answer every twist calmly in 3 beats: **Name the breaking component → Contrast 2 options → Pick one and state what you sacrifice**.',
      },
      bullets: [
        {
          vi: 'Cấu trúc bảo vệ quyết định: *"Với `[con số NFR]`, em chọn `[giải pháp A]` thay vì `[B]` vì `[lợi ích cụ thể]`; chấp nhận đánh đổi `[nhược điểm]` và giảm thiểu bằng `[cơ chế]`."*',
          en: 'Template: *"Given `[NFR number]`, I pick `[Option A]` over `[Option B]` for `[gain]`, accepting `[cost]` mitigated by `[guardrail]`."*',
        },
        {
          vi: 'Chủ động chỉ ra **điểm gãy tiếp theo** trước khi bị hỏi: *"Thiết kế v1 cân mượt tới `20k` read QPS; nếu chạm `100k` hoặc `5k` write QPS em mới tách shard/read-replica theo `tenant_id`."*',
          en: 'Pre-empt scale questions: *"This v1 handles `20k` reads cleanly; my first breaking point is `5k` primary writes, where I would shard by `tenant_id`."*',
        },
        {
          vi: 'Tuyệt đối đừng bào chữa cố chấp: nếu interviewer chỉ ra lỗ hổng thật (vd dual-write race), ghi nhận ngay và vá sạch bằng Outbox/CDC trong 30 giây.',
          en: 'Never get defensive on valid critiques — acknowledge the race cleanly and drop in the right fix (e.g., Outbox or Fencing Token) immediately.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tóm gọn phần ước lượng trong `<2 phút` và kết thúc bằng đúng **1 câu phán quyết kiến trúc** (nút cổ chai số 1 là đọc, ghi, lưu trữ hay băng thông?).',
      en: 'Cap capacity math at `<2 min` and end with **one verdict line** identifying the dominant bottleneck (reads, writes, storage, or egress).',
    },
    {
      vi: 'Dùng **RED** để đặt cảnh báo SLO (khách hàng có đau không?) và **USE** để khoanh vùng máy/tài nguyên (ổ đĩa hay CPU bị nghẽn?).',
      en: 'Page on **RED** (user symptoms); debug bottlenecks with **USE** (resource saturation).',
    },
    {
      vi: 'Mọi hộp mới vẽ thêm ở phút 15–40 đều phải trả lời được: *"Nó cứu con số NFR nào, và ta chấp nhận độ phức tạp gì?"*',
      en: 'Every box added to a diagram must justify which NFR forced it and what operational complexity it introduces.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Giai đoạn Quy mô (DAU)', en: 'Scale Tier (DAU)' },
      { vi: 'Tải & Nút thắt điển hình', en: 'Typical Load & Bottleneck' },
      { vi: 'Nâng cấp kiến trúc đúng mức', en: 'Right-Sized Architecture' },
    ],
    rows: [
      {
        label: '0 → 10K DAU',
        metric: '<10 QPS · <50 GB',
        note: {
          vi: 'Chưa có nghẽn hạ tầng — **Monolith + 1 Postgres + backup tự động**.',
          en: 'Zero infra bottleneck — **monolith + managed Postgres + backups**.',
        },
      },
      {
        label: '10K → 100K DAU',
        metric: '10–200 QPS · ~200 GB',
        note: {
          vi: 'Tách media tĩnh sang **S3 + CDN**, thêm **L7 LB + 2+ Stateless App + Redis**.',
          en: 'Offload media to **S3 + CDN**; add **L7 LB, 2+ stateless nodes, Redis**.',
        },
      },
      {
        label: '100K → 1M DAU',
        metric: '200–3K QPS · ~2 TB',
        note: {
          vi: 'Thêm **Read Replicas**, **SQS/Async workers**, composite/covering indexes, Multi-AZ.',
          en: 'Add **read replicas**, **SQS workers**, covering indexes, multi-AZ HA.',
        },
      },
      {
        label: '1M → 10M+ DAU',
        metric: '3K–100K+ QPS · 20 TB+',
        note: {
          vi: '**Kafka/CDC**, **DB Sharding / LSM**, Search/OLAP tách biệt, Rate Limit & **Multi-Region**.',
          en: '**Kafka/CDC**, **sharding/LSM**, dedicated Search/OLAP, **multi-region cells**.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Cloud Cost Sanity Check, Non-Additive p99 Proof & Worked Pivot',
        en: 'Cloud Egress Cost Math, Non-Additive p99 Proof & 10× Pivot',
      },
      complexity: 'O(1) interview sanity check',
      code: `# === 1. NON-ADDITIVE p99 PROOF ===
# Host A: 100 reqs   (p99 =  10 ms)
# Host B: 10000 reqs (p99 = 900 ms)
# WRONG mean-of-p99s: (10 + 900) / 2 = 455 ms  (misses real experience!)
# TRUE fleet p99:     ~900 ms (99% of traffic hit Host B!) -> use HDR Histogram!

# === 2. CLOUD EGRESS COST TRAP ===
# 5000 img/s * 200 KB = 1 GB/s = 2.6 PB/month!
# Direct S3 egress @ $0.05-0.09/GB = $130,000 - $234,000 / month!!
# CDN + WebP compression (60 KB) + 97% hit cuts bill drastically!

# === 3. WORKED 10x INTERVIEW PIVOT (QPS: 5k -> 50k writes/s) ===
# Breaking point: Single Postgres leader saturates near ~5k-10k write IOPS.
# Option A: Keep Postgres, shard 16x by user_id (keeps ACID, harder ops)
# Option B: Move append-heavy logs/events to Cassandra/ScyllaDB LSM-tree
# Verdict: "For chat history with zero joins, I pick Option B (ScyllaDB)
#   accepting eventual reads & time-bucketed keys for linear write scaling."`,
    },
  ],
  pitfalls: [
    {
      vi: 'Tách 15 microservices + Kafka + Cassandra ngay phút 3 khi tải tính ra chỉ `25 QPS` và `30 GB` dữ liệu.',
      en: 'Drawing 15 microservices, Kafka, and Cassandra in minute 3 when the math yields `25 QPS` and `30 GB`.',
    },
    {
      vi: 'Bỏ quên **chi phí logging & egress**: truyền video 1 MB qua NAT Gateway hoặc gửi full HTTP body vào Datadog ở 20k QPS.',
      en: 'Ignoring egress, cross-AZ traffic, NAT fees, and unsampled trace/log ingestion costs at scale.',
    },
    {
      vi: 'Cảnh báo pager on-call chỉ dựa vào `CPU > 80%` (tài nguyên) thay vì **SLO burn-rate / RED errors** (trải nghiệm người dùng).',
      en: 'Paging on-call engineers on raw host CPU instead of user-impacting RED metrics and error-budget burn rates.',
    },
    {
      vi: 'Lập luận "cái này tốt hơn" một chiều mà không nói rõ mình **hy sinh** điều gì và **khi nào** sẽ đổi hướng.',
      en: 'Pitching designs as universally optimal instead of naming explicit trade-offs and future breaking points.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f10e-q1',
      question: {
        vi: 'Nên dùng bộ chỉ số **RED** hay **USE** để kiểm tra xem ổ đĩa NVMe của Postgres có đang bão hòa hàng đợi I/O hay không?',
        en: 'Should you apply **RED** or **USE** to check if a Postgres NVMe disk is saturating its I/O queue?',
      },
      answer: {
        vi: '**USE** (**U**tilization, **S**aturation queue depth, **E**rrors) — dành cho tài nguyên phần cứng (CPU/RAM/Disk/NIC). **RED** (Rate, Errors, Duration) dành cho endpoint/dịch vụ mà người dùng gọi vào.',
        en: '**USE** (Utilization, Saturation, Errors) targets hardware resources like NVMe queues; **RED** (Rate, Errors, Duration) monitors request-serving endpoints.',
      },
    },
    {
      id: 'sd-f10e-q2',
      question: {
        vi: 'Ứng dụng nhận `200 triệu` lượt đọc/ngày, mỗi bản ghi `1 KB`. Bộ nhớ đệm Redis cho 20% nóng nhất cần khoảng bao nhiêu RAM?',
        en: 'With `200M` daily reads of `1 KB` records (assume ~50M unique items/day), how much RAM caches the hot 20% working set?',
      },
      answer: {
        vi: '`50M unique × 1 KB = 50 GB` dữ liệu nóng trong ngày → `20%` nóng nhất ≈ **`10 GB` RAM** (lưu ý cộng thêm ~30–50% overhead của Redis key/struct ≈ `15 GB` → vừa 1 node HA gọn nhẹ!).',
        en: '`50M unique × 1 KB = 50 GB/day`; hot `20%` ≈ **`10 GB`** payload (`~15 GB` with Redis metadata overhead — easily fits one HA node!).',
      },
    },
    {
      id: 'sd-f10e-q3',
      question: {
        vi: 'Vì sao **Tail-Based Sampling** trong OpenTelemetry lại hữu ích hơn Head-Based Sampling (`1%` ngẫu nhiên ngay từ đầu)?',
        en: 'Why is **Tail-Based Sampling** superior to 1% random Head-Based Sampling in distributed tracing?',
      },
      answer: {
        vi: 'Head sampling có 99% xác suất **bỏ lọt** đúng request bị lỗi `500` hoặc lag `3 giây`! Tail sampling chờ kết thúc trace rồi giữ **100% lỗi/chậm** và chỉ lấy `1%` request nhanh khỏe mạnh — chi phí rẻ nhưng không mất bằng chứng sự cố.',
        en: 'Random head sampling discards 99% of rare outages; tail sampling retains 100% of error and high-latency traces while sampling down healthy baseline traffic.',
      },
    },
    {
      id: 'sd-f10e-q4',
      question: {
        vi: 'Khi có `100 TB/tháng` tải xuống trực tiếp từ S3 ra Internet (~`$0.09/GB`), thay đổi nào vừa giảm độ trễ vừa giảm mạnh hóa đơn hàng tháng?',
        en: 'Serving `100 TB/mo` directly from S3 costs `~$9,000/mo` in egress alone. Which change cuts both latency and cloud bill?',
      },
      answer: {
        vi: 'Đặt **CDN** phía trước (Cloudflare/CloudFront) + nén ảnh/video (WebP/AV1): hit ratio 95% cắt thẳng egress từ origin S3 về ~5 TB/tháng và giảm mạnh RTT cho user toàn cầu!',
        en: 'Front S3 with a **CDN** (plus WebP/AV1 compression) — high edge hit ratios slash origin egress fees dramatically while shrinking global RTT.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'The System Design Primer',
      authorOrSource: 'Donne Martin (GitHub)',
      kind: 'docs',
      url: 'https://github.com/donnemartin/system-design-primer',
      sectionHint: {
        vi: 'Đọc bảng Powers-of-2, Latency Cheat-Sheet và case study mở rộng 0 → Millions',
        en: 'Read the Back-of-the-Envelope table, Scalability steps, and worked architectures',
      },
      whyRead: {
        vi: 'Kho tài liệu mã nguồn mở đầy đủ nhất tổng hợp các nấc thang mở rộng web từ đơn giản tới phức tạp.',
        en: 'Broad visual synthesis connecting every core building block from single-node MVP to global scale.',
      },
      estimatedTime: '45 min',
      level: 'core',
    },
    {
      title: 'Hello Interview — System Design Delivery Framework',
      authorOrSource: 'Hello Interview',
      kind: 'blog',
      url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
      sectionHint: {
        vi: 'Ghi nhớ nhịp 5 bước (5m Req · 2m Entities · 5m API · 15m HLD · 10m+ Deep Dives)',
        en: 'Internalize the 5-step interview clock and how to drive Deep Dives proactively',
      },
      whyRead: {
        vi: 'Khung dẫn dắt súc tích giúp bạn biến toàn bộ kiến thức nền thành buổi phỏng vấn mạch lạc đúng giờ.',
        en: 'Battle-tested pacing framework translating technical depth into crisp 45-minute interview execution.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'The RED Method: How to Instrument Your Services',
      authorOrSource: 'Tom Wilkie (Grafana Labs)',
      kind: 'blog',
      url: 'https://grafana.com/blog/2018/08/03/the-red-method-how-to-instrument-your-services/',
      sectionHint: {
        vi: 'Đọc sự khác biệt giữa RED (request-scoped) và USE (resource-scoped)',
        en: 'Focus on pairing RED dashboards with Golden Signals across microservices',
      },
      whyRead: {
        vi: 'Hướng dẫn ngắn gọn chuẩn hóa bộ chỉ số dashboard đầu tiên cho mọi microservice mới.',
        en: 'Concise recipe for designing consistent Rate, Error, and Duration service dashboards.',
      },
      estimatedTime: '12 min',
      level: 'core',
    },
    {
      title: 'The USE Method',
      authorOrSource: 'Brendan Gregg',
      kind: 'docs',
      url: 'https://www.brendangregg.com/usemethod.html',
      sectionHint: {
        vi: 'Xem bảng checklist CPU / Memory / Disk / Network (Utilization, Saturation, Errors)',
        en: 'Study the resource checklist mapping Utilization, Saturation, and Errors to Linux metrics',
      },
      whyRead: {
        vi: 'Phương pháp chẩn đoán nút thắt phần cứng từ trên xuống nhanh nhất của kỹ sư hiệu năng hệ thống.',
        en: 'Top-down methodology for pinpointing hardware saturation bottlenecks without guesswork.',
      },
      estimatedTime: '20 min',
      level: 'deep',
    },
    {
      title: 'OpenTelemetry — Concepts & Signals',
      authorOrSource: 'CNCF / OpenTelemetry',
      kind: 'docs',
      url: 'https://opentelemetry.io/docs/concepts/',
      sectionHint: {
        vi: 'Đọc mục Signals (Traces, Metrics, Logs), Context Propagation và Collector',
        en: 'Read Signals (Traces, Metrics, Logs), W3C Context Propagation, and Sampling',
      },
      whyRead: {
        vi: 'Chuẩn mở hiện đại giúp liên kết metrics, logs và distributed traces xuyên suốt hệ thống microservices.',
        en: 'Vendor-neutral standard unifying logs, metrics, and trace context across distributed services.',
      },
      estimatedTime: '25 min',
      level: 'reference',
    },
  ],
  resourceIds: ['sd-primer', 'sd-hello-delivery', 'sd-sre-slo', 'sd-latency-numbers'],
};
