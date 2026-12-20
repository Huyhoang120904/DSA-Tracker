import { defineWeek, type DesignLesson } from '@/content/schema';

export const week01 = defineWeek<DesignLesson>({
  week: 1,
  phase: 1,
  title: {
    vi: 'Nền tảng Hệ thống: Vòng đời Request, Độ trễ, Availability & Nguyên thủy',
    en: 'Systems Foundations — Request Lifecycle, Latency, Availability & Primitives',
  },
  subtitle: {
    vi: 'Nắm vững chặng đường HTTP, độ trễ phần cứng, toán 9s, tách tầng stateless và chọn đúng storage/cache trước khi vào thiết kế đầy đủ.',
    en: 'Build rock-solid intuition for request hops, hardware latency, availability nines, stateless scaling, and core storage/cache primitives before tackling full designs.',
  },
  shortLabel: {
    vi: 'Nền tảng & Nguyên thủy',
    en: 'Systems Foundations',
  },
  topicKey: 'Foundations',
  lessonTopic: 'Systems Foundations',
  focusPatterns: ['Request Lifecycle', 'Latency & Little’s Law', 'Availability Math', 'CAP / PACELC'],
  prerequisites: [],
  mindmap: { cx: 380, y: 38 },
  resourceIds: [
    'sd-hello-core-concepts',
    'sd-latency-numbers',
    'sd-sre-slo',
    'sd-cloudflare-cdn',
    'sd-cloudflare-lb',
    'sd-primer',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Giải phẫu một Web Stack hiện đại — Từ 1 VPS tới Kiến trúc Đa tầng',
      en: 'Anatomy of a Modern Web Stack: From Single VPS to Multi-Tier Architecture',
    },
    category: 'Case Study',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Mọi startup đều khởi đầu lành mạnh bằng 1 VPS + managed DB; đừng vội tách microservices khi tải chưa vượt 100 QPS.',
        en: 'Healthy startups begin on one VPS + managed DB; avoid microservices until team size or load genuinely breaks a monolith.',
      },
      {
        vi: 'Chuỗi nâng cấp chuẩn theo bottleneck: tách DB → CDN cho media tĩnh → L7 LB + App Stateless → Redis Cache → Read Replica → Async Queue.',
        en: 'Classic bottleneck-driven progression: separate DB → CDN for static assets → L7 LB + stateless pool → Redis cache → read replicas → async queues.',
      },
      {
        vi: 'Đo trước khi tối ưu: tách p50/p95/p99, error rate (SLI) và tài nguyên bão hòa để biết chính xác thành phần nào đang nghẽn.',
        en: 'Measure before scaling: track p50/p95/p99 latency, error rate (SLI), and saturation so every new box fixes a proven bottleneck.',
      },
      {
        vi: 'Gắn mọi thay đổi kiến trúc với độ tin cậy: loại bỏ SPOF bằng Multi-AZ standby và failover tự động khi đạt SLO >= 99.95%.',
        en: 'Pair scale with resilience: eliminate SPOFs via multi-AZ standbys and automated failover once SLOs pass 99.95%.',
      },
    ],
    interviewPrompt: {
      vi: 'Một web app đang chạy chung Nginx + Node + Postgres trên 1 máy duy nhất bắt đầu chậm vào giờ cao điểm. Bạn đo những chỉ số nào và tách tầng theo thứ tự nào?',
      en: 'A single-VPS app running Nginx, Node, and Postgres stalls at peak hours. Which metrics do you inspect first, and in what exact order do you split tiers?',
    },
    resourceIds: ['sd-primer', 'sd-highscalability', 'sd-hello-core-concepts'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 'sd-foundations',
    mentalModel: {
      vi: 'Trước khi học cách thiết kế Twitter hay Uber, hãy xây "trực giác vật lý" về hệ thống web. Mọi hộp trên bảng trắng đều tuân theo 4 quy luật bất biến: (1) **Đường đi của request** (`DNS → TLS → CDN → LB → Stateless App → Cache/DB/Queue`), (2) **Thang độ trễ phần cứng** (RAM ~100 ns vs SSD ~100 µs vs LAN ~0.5 ms vs xuyên lục địa ~150 ms), (3) **Toán độ sẵn sàng** (chuỗi nối tiếp giảm số 9, song song độc lập tăng số 9), và (4) **Cô lập trạng thái** (tách stateless compute khỏi stateful storage).',
      en: 'Before designing Twitter or Uber, build physical intuition for how web systems actually behave. Every whiteboard box obeys four laws: (1) the **request path** (`DNS → TLS → CDN → LB → Stateless App → Cache/DB/Queue`), (2) **hardware latency physics** (RAM ~100 ns vs SSD ~100 µs vs AZ LAN ~0.5 ms vs cross-continent ~150 ms), (3) **availability math** (serial calls erode nines, independent redundancy multiplies them), and (4) **state isolation** (stateless compute over durable storage).',
    },
    analogy: {
      vi: 'Hãy hình dung một nhà hàng bận rộn: lễ tân là Load Balancer, quầy trà pha sẵn mang đi ngay là CDN/Cache, đầu bếp làm theo đơn không nhớ khách quen là Stateless Worker, tủ lạnh chứa nguyên liệu gốc là Database, và khay phiếu giao việc bếp bánh chạy nền là Message Queue.',
      en: 'Picture a busy restaurant: the host stand is the Load Balancer, pre-packaged grab-and-go counter is the CDN/Cache, line cooks who follow any ticket interchangeably are stateless app servers, the walk-in freezer is the Database, and the pastry ticket rail worked asynchronously is the Message Queue.',
    },
    diagramCaption: {
      vi: 'Trên: Đường đi chuẩn của web request từ Client qua DNS/CDN/LB đến Stateless App và các tầng dữ liệu Cache/DB/Queue. Dưới: Thang logarit độ trễ phần cứng từ RAM (100 ns) đến xuyên lục địa (150 ms).',
      en: 'Top: Canonical web request lifecycle from Client through DNS/CDN/LB into a stateless app tier and Cache/DB/Queue. Bottom: Logarithmic hardware latency ladder from RAM (100 ns) to cross-continent fiber (150 ms).',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Cần xác định request mất thời gian ở chặng nào (cold vs warm)',
          en: 'Diagnosing where user-perceived latency actually lives (cold vs warm)',
        },
        pattern: 'Hop-by-Hop Latency Budget',
        complexity: 'ns → µs → ms',
        why: {
          vi: 'Phân tách rõ DNS, TCP/TLS, edge RTT, app CPU, cache/DB I/O để tối ưu đúng mắt xích lớn nhất.',
          en: 'Breaks latency into DNS, TCP/TLS, edge RTT, app CPU, and DB I/O so you fix the dominant hop first.',
        },
      },
      {
        signal: {
          vi: 'Đề bài yêu cầu thông lượng lớn (QPS) hoặc băng thông media cao',
          en: 'Prompt specifies heavy QPS or large binary media egress',
        },
        pattern: 'Little’s Law & Bandwidth Math',
        complexity: 'L = λ × W',
        why: {
          vi: 'Đổi QPS + kích thước payload + p99 latency ra số connection pool và Gbps để biết khi nào cần CDN/S3.',
          en: 'Converts QPS, payload bytes, and latency into concurrent connections and Gbps to trigger CDN/S3 offloads.',
        },
      },
      {
        signal: {
          vi: 'Hệ thống phải chạy liên tục với cam kết 99.9%–99.99% uptime',
          en: 'Target specifies 99.9%–99.99% availability with zero SPOFs',
        },
        pattern: 'Serial/Parallel Nines + Error Budget',
        complexity: 'A^k vs 1-(1-A)^k',
        why: {
          vi: 'Quy đổi số 9 ra phút/tháng và tránh chuỗi phụ thuộc đồng bộ dài dễ kéo sập API lõi.',
          en: 'Translates nines into concrete minutes/month and keeps non-critical calls off the synchronous path.',
        },
      },
      {
        signal: {
          vi: 'Phân vân giữa SQL, NoSQL, Redis Cache và Async Queue',
          en: 'Choosing among SQL, NoSQL, Redis Cache, and Async Queues',
        },
        pattern: 'Workload Profile & CAP/PACELC',
        complexity: 'Read:Write · Consistency',
        why: {
          vi: 'Chọn primitive theo tỷ lệ đọc/ghi, kích thước dữ liệu và mức chịu đựng dữ liệu cũ (staleness).',
          en: 'Matches each primitive to read/write ratio, dataset shape, and staleness tolerance under PACELC.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Bảng kiểm Nền tảng (4 bước trước khi vẽ HLD)',
        en: 'Foundations Pre-Flight Check (4 Steps Before Any HLD)',
      },
      code: `# === FOUNDATIONS MENTAL CHECKLIST ===
# 1. Request Path Budget (aim <= 3-4 sync hops inside DC)
#    Client -> DNS -> TLS -> CDN (static) -> LB -> Stateless App -> Cache / DB / Queue
#
# 2. Physics & Numbers (divide daily events by 10^5 s/day)
#    avg_qps = daily_reqs / 100_000
#    peak_qps = avg_qps * 3
#    concurrency (Little's Law) = peak_qps * avg_latency_sec
#    egress_MBps = peak_qps * payload_bytes / 1_000_000
#
# 3. Availability & Failure Domains
#    99.9%  -> 43.8 min/mo  | 99.99% -> 4.38 min/mo
#    Serial:   A_total = prod(A_i)          # keep sync chain short!
#    Parallel: A_total = 1 - prod(1 - A_i)  # must span AZs/regions!
#
# 4. Data & Consistency Primitives (PACELC)
#    Money/Bookings -> Postgres (ACID, PC/EC)
#    Hot reads      -> Redis Cache-Aside (jitter TTL, DEL on write)
#    Huge writes    -> Kafka + Cassandra/ClickHouse (PA/EL)
#    Slow side-fx   -> SQS/Kafka async worker (202 Accepted)`,
    },
    dryRun: {
      input: 'Scenario: "Single-VPS e-commerce app stalls at 2,000 QPS peak (product images + checkout)"',
      steps: [
        {
          vi: 'Đo nút thắt bằng hop trace: phát hiện 85% CPU/băng thông VPS tốn để gửi ảnh 300 KB (2,000 × 0.3 MB = 600 MB/s ≈ 4.8 Gbps) và gọi SMTP đồng bộ 400 ms lúc checkout.',
          en: 'Trace request hops: 85% of VPS bandwidth serves 300 KB product images (600 MB/s ≈ 4.8 Gbps) while checkout waits synchronously on a 400 ms SMTP call.',
        },
        {
          vi: 'Đẩy ảnh tĩnh lên S3 + CDN edge: hit ratio 96% cắt egress origin xuống còn ~24 MB/s và giảm độ trễ tải ảnh từ 180 ms xuống 15 ms.',
          en: 'Offload images to S3 + CDN edge: a 96% hit ratio drops origin egress to ~24 MB/s and slashes image load latency from 180 ms to 15 ms.',
        },
        {
          vi: 'Tách DB Postgres sang managed multi-AZ instance (loại bỏ SPOF 1 đĩa), gỡ session khỏi RAM app sang Redis, và đặt L7 LB trước 3 stateless app nodes.',
          en: 'Split Postgres onto a multi-AZ managed instance (removing single-disk SPOF), move local sessions to Redis, and front 3 stateless app nodes with an L7 LB.',
        },
        {
          vi: 'Chuyển gửi email hóa đơn sang SQS async worker + thêm Redis Cache-Aside cho catalog đọc 95:5 → checkout p99 hạ từ 850 ms xuống <60 ms ở 99.95% SLO.',
          en: 'Move receipt emails onto an SQS worker and add Redis Cache-Aside for the 95:5 catalog → checkout p99 drops from 850 ms to <60 ms at a 99.95% SLO.',
        },
      ],
      output: 'Egress -96% · Checkout p99 850 ms -> <60 ms · Zero single-node SPOF',
    },
    pitfalls: [
      {
        vi: 'Vẽ "Load Balancer" hay "Cache" theo thói quen mà không giải thích chúng chặn bao nhiêu QPS hoặc giảm bao nhiêu ms độ trễ.',
        en: 'Drawing Load Balancers or Redis by reflex without stating how many QPS they absorb or ms they shave off.',
      },
      {
        vi: 'Nhầm `10 Gbps = 10 GB/s` (sai 8× vì quên `1 Byte = 8 bits`).',
        en: 'Treating `10 Gbps` as `10 GB/s` — an 8× unit error from forgetting `1 Byte = 8 bits`.',
      },
      {
        vi: 'Quên lỗi tương quan (correlated failure): 2 container chạy trên cùng 1 máy vật lý hoặc 1 AZ không tạo ra độ sẵn sàng `1 - (1 - A)^2`.',
        en: 'Ignoring correlated failures: two replicas sharing one host or AZ do not yield independent parallel availability.',
      },
      {
        vi: 'Dùng thuật ngữ CAP như khẩu hiệu ("DB này là CA") dù mọi hệ thống mạng phân tán đều phải đối mặt với Partition (`P`).',
        en: 'Claiming a distributed database is "CA" — real networks always partition, forcing a CP vs AP choice during outages.',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w1f-lifecycle',
        title: {
          vi: 'Đường đi chuẩn của Request & Vị trí của Từng Tầng',
          en: 'The Canonical Request Path & Every Tier’s Responsibility',
        },
        explanation: {
          vi: 'Khi gõ `https://api.example.com/items/42`, gói tin đi qua lớp phân giải địa chỉ (DNS), thiết lập kênh mã hóa (TCP + TLS), chạm vào lớp biên (CDN/WAF), qua Load Balancer chọn app server khỏe mạnh, rồi mới tương tác với Cache/DB/Queue.',
          en: 'Typing `https://api.example.com/items/42` traverses name resolution (DNS), transport encryption (TCP + TLS), edge caching/filtering (CDN/WAF), traffic distribution (LB), stateless compute, and finally durable/async stores.',
        },
        bullets: [
          {
            vi: 'Đường tĩnh (Static) kết thúc ngay tại **CDN Edge** (`10–25 ms`) nhờ content-hashed URL và `Cache-Control: immutable`.',
            en: 'Static reads terminate early at the **CDN Edge** (`10–25 ms`) using content-hashed URLs and `Cache-Control: immutable`.',
          },
          {
            vi: 'Đường động (Dynamic) đi qua **L7 LB** → **Stateless App** → **Redis** (hit `<1 ms`) → **DB** (miss `2–10 ms`).',
            en: 'Dynamic reads pass **L7 LB** → **Stateless App** → **Redis** (`<1 ms` hit) → **DB** (`2–10 ms` miss).',
          },
          {
            vi: 'Tác vụ phụ chậm (email, webhook, transcode, index) rời đường nóng qua **Queue/Kafka** để bảo vệ p99 người dùng.',
            en: 'Slow side effects (email, webhooks, transcoding, indexing) leave the hot path via **Queue/Kafka** to protect p99 latency.',
          },
        ],
        keyInsight: {
          vi: 'Kiến trúc giỏi là đẩy câu trả lời càng gần người dùng càng tốt (Browser → CDN → Redis → DB) và giữ công việc chậm càng xa đường nóng càng tốt (Queue).',
          en: 'Great architecture answers reads as close to the user as possible (Browser → CDN → Redis → DB) and pushes slow work as far off the hot path as possible (Queues).',
        },
      },
      {
        id: 'sd-w1f-latency',
        title: {
          vi: 'Tail Latency, Little’s Law & Bậc độ lớn Phần cứng',
          en: 'Tail Latency, Little’s Law & Hardware Orders of Magnitude',
        },
        explanation: {
          vi: 'Hiệu năng trong hệ phân tán được định hình bởi tốc độ ánh sáng trong cáp quang, chi phí I/O ngẫu nhiên trên SSD và hành vi cộng hưởng ở phân vị p99 khi một dịch vụ fan-out sang nhiều node con.',
          en: 'Distributed performance is governed by fiber-optic propagation, random SSD seeks, and p99 tail amplification whenever one page fans out across many downstream calls.',
        },
        bullets: [
          {
            vi: 'Mốc bắt buộc nhớ: RAM `~100 ns`, SSD random `~100 µs`, AZ LAN `~0.5 ms`, Cross-region `50–150 ms`.',
            en: 'Must-know anchors: RAM `~100 ns`, random SSD `~100 µs`, AZ LAN `~0.5 ms`, Cross-region `50–150 ms`.',
          },
          {
            vi: 'Little’s Law (`L = λ × W`): Latency tăng gấp 5× đồng nghĩa thread/connection pool đầy nhanh gấp 5× dù QPS không đổi!',
            en: 'Little’s Law (`L = λ × W`): A 5× latency slowdown multiplies open connections 5× even at flat QPS.',
          },
          {
            vi: 'Với 40 lời gọi song song mỗi cái p99 = 1% chậm, `1 - 0.99^40 ≈ 33%` người dùng hứng trọn độ trễ cao nhất!',
            en: 'With 40 parallel RPCs each suffering a 1% p99 stall, `1 - 0.99^40 ≈ 33%` of users eat the worst tail!',
          },
        ],
        keyInsight: {
          vi: 'Để thắng p99, giảm số bước gọi nối tiếp và cắt bỏ phụ thuộc không thiết yếu luôn hiệu quả hơn nâng cấp CPU.',
          en: 'Trimming sequential hops and isolating non-critical calls beats throwing bigger CPUs at p99 latency.',
        },
      },
      {
        id: 'sd-w1f-nines',
        title: {
          vi: 'Kỹ thuật Số 9, Error Budget & Chống Lỗi Dây Chuyền',
          en: 'The Nines, Error Budgets & Failure Domain Isolation',
        },
        explanation: {
          vi: 'Con số availability luôn đi kèm chi phí hạ tầng tăng vọt. Tách rõ SLI (đo lường), SLO (mục tiêu đội kỹ thuật) và SLA (hợp đồng khách hàng) giúp team chủ động cân bằng giữa tốc độ ra tính năng và độ ổn định.',
          en: 'Each extra nine raises operational and hardware costs steeply. Separating SLIs (measured truth), SLOs (internal targets), and SLAs (external penalties) lets teams balance shipping speed against reliability.',
        },
        bullets: [
          {
            vi: '`99.9%` = 43.8 phút/tháng; `99.99%` = 4.38 phút/tháng; `99.999%` = 26 giây/tháng.',
            en: '`99.9%` = 43.8 min/mo; `99.99%` = 4.38 min/mo; `99.999%` = 26 sec/mo.',
          },
          {
            vi: 'Đặt phụ thuộc không quan trọng sau fallback (vd: thiếu Recommendation thì ẩn khung gợi ý, nút Mua vẫn chạy 100%).',
            en: 'Graceful degradation keeps optional calls (recommendations, badges) behind soft timeouts so checkout survives partial outages.',
          },
          {
            vi: 'Dự phòng đúng nghĩa phải nằm khác failure domain (multi-AZ / multi-region), kèm diễn tập failover định kỳ.',
            en: 'Real redundancy spans separate failure domains (multi-AZ / multi-region) and is proven via regular failover drills.',
          },
        ],
        keyInsight: {
          vi: 'Một SLA chưa từng tính bằng phút chết/tháng chỉ là con số trang trí; Error Budget mới là công cụ ra quyết định thực tế.',
          en: 'An availability number means nothing until converted into monthly downtime minutes and tied to an error budget.',
        },
      },
      {
        id: 'sd-w1f-primitives',
        title: {
          vi: 'Lựa chọn Primitives theo CAP / PACELC & Tỷ lệ Read:Write',
          en: 'Picking Primitives with CAP / PACELC & Read:Write Ratio',
        },
        explanation: {
          vi: 'Mỗi tầng lưu trữ được thiết kế cho một điểm cân bằng riêng: PostgreSQL ưu tiên tính đúng đắn ACID, Redis hy sinh độ bền để đạt dưới 1 ms, Kafka ưu tiên ghi tuần tự bền vững và replay, còn S3 đánh đổi độ trễ lấy chi phí rẻ và 11 số 9 durability.',
          en: 'Each store occupies a distinct trade-off corner: PostgreSQL guarantees ACID integrity, Redis trades durability for sub-ms RAM speed, Kafka optimizes sequential durable logs, and S3 trades latency for cheap 11-nines durability.',
        },
        bullets: [
          {
            vi: 'CAP chỉ xảy ra khi đứt mạng (`P`); PACELC mở rộng sang lúc bình thường (`E`: Latency `L` vs Consistency `C`).',
            en: 'CAP governs rare network partitions (`P`); PACELC captures the everyday trade-off (`E`: Latency `L` vs Consistency `C`).',
          },
          {
            vi: 'Strong consistency tốn RTT đồng bộ đa node — chỉ bắt buộc cho tiền tệ, tồn kho, khóa và phân quyền.',
            en: 'Strong consistency pays quorum RTT — reserve it strictly for money, inventory, locks, and auth state.',
          },
          {
            vi: 'Read-Your-Own-Writes cho cảm giác "mạnh tức thì" với chi phí rẻ hơn nhiều so với đồng bộ hóa toàn cầu.',
            en: 'Read-Your-Own-Writes delivers snappy UX to authors at a fraction of global linearizability’s cost.',
          },
        ],
        keyInsight: {
          vi: 'Chọn công nghệ dựa trên mô hình truy cập và độ trễ chấp nhận được, không bao giờ dựa trên trào lưu.',
          en: 'Choose stores from access patterns and acceptable staleness — never from resume-driven hype.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w1f-q1',
        quote: {
          vi: 'Mỗi thêm một số 9 về độ sẵn sàng đòi hỏi ta phải loại bỏ thêm cả một lớp lỗi khỏi con người lẫn phần cứng.',
          en: 'Each additional nine of availability costs an order of magnitude more effort to engineer out both hardware and human failures.',
        },
        takeaway: {
          vi: 'Đừng đặt mặc định 99.999% cho mọi dịch vụ — chọn SLO phù hợp mức độ quan trọng của từng đường đi người dùng.',
          en: 'Paraphrased from the Google SRE Book: calibrate SLOs tightly to user impact instead of blindly requesting five nines.',
        },
        sourceName: 'Google SRE Book',
        articleTitle: 'Service Level Objectives',
        url: 'https://sre.google/sre-book/service-level-objectives/',
        resourceId: 'sd-sre-slo',
      },
      {
        id: 'sd-w1f-q2',
        quote: {
          vi: 'Hệ thống phân tán thực thụ không thể né tránh partition — câu hỏi thiết kế luôn là hành xử thế nào khi mạng chậm hoặc đứt.',
          en: 'Network partitions are inevitable in distributed systems, so every design must explicitly decide how to behave when messages stall or drop.',
        },
        takeaway: {
          vi: 'Từ DDIA / Jepsen: luôn nói rõ hệ thống chọn CP hay AP khi đứt mạng và chọn EL hay EC khi mạng khỏe.',
          en: 'Takeaway from Jepsen & DDIA: name your exact CAP posture during partitions and your latency/consistency trade-off during normal ops.',
        },
        sourceName: 'Jepsen',
        articleTitle: 'Consistency Models Map',
        url: 'https://jepsen.io/consistency',
        resourceId: 'sd-jepsen-consistency',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w1f-mq1',
        question: {
          vi: 'Nếu bạn cần tối thiểu 99.95% uptime cho trang sản phẩm đọc nhiều, việc gọi đồng bộ 1 dịch vụ AI gợi ý sản phẩm (99% uptime) có hợp lý không?',
          en: 'If your product page targets 99.95% uptime, should a 99% recommendation service be a hard synchronous dependency?',
        },
        answer: {
          vi: 'Không — chuỗi nối tiếp sẽ kéo availability tụt xuống <= 99%. Hãy đặt timeout ngắn (vd 150 ms) và fallback ẩn khung gợi ý khi dịch vụ AI chậm/lỗi.',
          en: 'No — serial multiplication caps page uptime at <= 99%. Guard it with a tight timeout (e.g. 150 ms) and graceful fallback (hide recommendations).',
        },
      },
      {
        id: 'sd-w1f-mq2',
        question: {
          vi: 'Vì sao cùng là lưu trữ "trên mạng" nhưng đọc 1 object nhỏ từ Redis (~0.6 ms) nhanh hơn S3 (~50 ms) gần 80 lần?',
          en: 'Why does fetching a tiny value from Redis (~0.6 ms) beat S3 (~50 ms) by ~80× inside the same region?',
        },
        answer: {
          vi: 'Redis phục vụ thẳng từ RAM nội bộ AZ qua kết nối TCP bền vững; còn S3 đi qua tầng front-end phân tán đa AZ, kiểm tra metadata và đọc đĩa/erasure-coded storage tối ưu cho throughput blob.',
          en: 'Redis serves directly from local-AZ RAM over persistent TCP; S3 traverses multi-AZ HTTP front ends, authorization/metadata hops, and durable disk storage tuned for blob throughput.',
        },
      },
      {
        id: 'sd-w1f-mq3',
        question: {
          vi: 'Khi một API 500 QPS bị tăng latency từ 40 ms lên 400 ms do thiếu index DB, triệu chứng đầu tiên ở tầng app server là gì?',
          en: 'When DB missing indexes push a 500 QPS API from 40 ms to 400 ms, what breaks first on the app tier?',
        },
        answer: {
          vi: 'Theo Little’s Law (`L = λ × W`), số request/connection đồng thời nhảy từ `20` lên `200`, làm cạn thread pool & DB connection pool và gây lỗi 503/timeout hàng loạt.',
          en: 'By Little’s Law (`L = λ × W`), active connections jump 10× from `20` to `200`, exhausting thread and DB connection pools and triggering cascading 503 timeouts.',
        },
      },
    ],
    resourceIds: [
      'sd-hello-core-concepts',
      'sd-latency-numbers',
      'sd-sre-slo',
      'sd-cloudflare-cdn',
      'sd-cloudflare-lb',
    ],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w0-request-hop-trace',
      day: 0,
      title: 'Drill: Trace an End-to-End Web Request (DNS → DB)',
      difficulty: 'Easy',
      pattern: 'Request Lifecycle',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/core-concepts',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Truy vết đầy đủ hành trình của một request `GET https://shop.example.com/products/42` từ lúc người dùng nhấn Enter đến khi trang hiển thị xong ảnh sản phẩm và tồn kho. Lập ngân sách độ trễ cold vs warm và tách rõ đường tĩnh vs đường động.',
        en: 'Trace every hop of `GET https://shop.example.com/products/42` from pressing Enter until the product page renders images and stock count. Budget both cold and warm latency and separate static vs dynamic paths.',
      },
      functionalRequirements: [
        { vi: 'Phân giải tên miền và thiết lập kết nối HTTPS an toàn (DNS + TCP + TLS 1.3).', en: 'Resolve domain and establish encrypted HTTPS connectivity (DNS + TCP + TLS 1.3).' },
        { vi: 'Trả về HTML/CSS/ảnh sản phẩm nhanh nhất qua CDN edge.', en: 'Serve static JS/CSS/product images from the nearest CDN edge PoP.' },
        { vi: 'Lấy thông tin sản phẩm & tồn kho động qua LB → Stateless App → Cache / DB.', en: 'Fetch dynamic product metadata and stock via LB → Stateless App → Cache / DB.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Độ trễ đường nóng (warm API): p99 < 80 ms trong cùng vùng.', en: 'Warm API latency: p99 < 80 ms within the serving region.' },
        { vi: 'Ảnh tĩnh đạt CDN hit ratio >= 95%, không đi qua app server.', en: 'Static image assets maintain >= 95% CDN hit ratio without hitting app servers.' },
        { vi: 'Tổng số hop mạng đồng bộ nội bộ <= 3 chặng (LB → App → Redis/DB).', en: 'Total sequential internal sync hops <= 3 (LB → App → Redis/DB).' },
      ],
      estimation: {
        vi: 'Cold handshake: DNS ~35 ms + TCP 1 RTT (20 ms) + TLS 1.3 1 RTT (20 ms) = ~75 ms trước byte đầu tiên. Warm connection (HTTP/2 keep-alive): 0 ms setup + CDN hit 15 ms (ảnh) + API Redis hit ~25 ms RTT.',
        en: 'Cold path: DNS ~35 ms + TCP 1 RTT (20 ms) + TLS 1.3 1 RTT (20 ms) ≈ 75 ms before first byte. Warm HTTP/2 path: 0 ms setup + 15 ms CDN image hit + ~25 ms Redis-backed API RTT.',
      },
      coreEntities: ['BrowserClient', 'DnsResolver', 'CdnEdge', 'LoadBalancer', 'ProductRecord'],
      apiSketch: `GET https://shop.example.com/v1/products/42
  -> 200 OK | Cache-Control: public, s-maxage=30, stale-while-revalidate=60
  -> { id: 42, title, priceCents, imageUrl, stockStatus }

GET https://cdn.example.com/img/p42.a9f3c.webp
  -> 200 OK | Cache-Control: public, max-age=31536000, immutable`,
      highLevelDesign: [
        { vi: 'Tách 2 domain/path: `cdn.example.com` cho ảnh/JS tĩnh (immutable hash) và `api.example.com` cho JSON động.', en: 'Split traffic between `cdn.example.com` for hashed static assets and `api.example.com` for dynamic JSON.' },
        { vi: 'Terminate TLS tại biên/L7 Load Balancer để tái sử dụng kết nối keep-alive vào pool app server stateless.', en: 'Terminate TLS at the edge / L7 Load Balancer and maintain keep-alive pools to stateless app instances.' },
        { vi: 'App server kiểm tra Redis Cache-Aside trước cho mô tả sản phẩm; đọc tồn kho mới từ Postgres (hoặc cache ngắn 5–10s).', en: 'App reads Redis Cache-Aside for product metadata and fetches authoritative stock from Postgres (or a short 5–10s TTL).' },
      ],
      deepDives: [
        {
          question: { vi: 'Nếu TLS 1.2 tốn 2 RTT còn TLS 1.3 tốn 1 RTT, vì sao Keep-Alive và HTTP/2 vẫn tạo khác biệt lớn?', en: 'If TLS 1.3 trims handshake to 1 RTT, why do Keep-Alive and HTTP/2 multiplexing still matter so much?' },
          answer: { vi: 'Vì 1 trang web tải hàng chục ảnh/API; tái sử dụng 1 kết nối TCP/TLS duy nhất tiết kiệm hàng chục ms và bỏ hẳn giai đoạn TCP slow-start trên mỗi request kế tiếp.', en: 'A single page loads dozens of assets and API calls; multiplexing over one warm TCP/TLS socket avoids paying repeated handshakes and TCP slow-start penalties.' },
        },
        {
          question: { vi: 'Vì sao không cache luôn số lượng tồn kho tại CDN 1 giờ để giảm tải tối đa?', en: 'Why not cache inventory counts on the CDN for 1 hour to maximize hit ratio?' },
          answer: { vi: 'User sẽ thấy "Còn hàng" giả và gặp lỗi khi thanh toán (oversell). Tách riêng ảnh/mô tả ít đổi (cache dài) khỏi tồn kho nhạy cảm (TTL cực ngắn hoặc đọc DB).', en: 'Users would see ghost availability and fail at checkout. Split immutable media/descriptions (long edge TTL) from volatile stock counts (short TTL or DB read).' },
        },
      ],
      buildingBlocks: ['bb-cdn', 'bb-load-balancer', 'bb-cache-redis', 'bb-sql-db'],
      hint: {
        vi: 'Vẽ hai làn song song: làn trên `Client → CDN → S3` cho ảnh tĩnh, làn dưới `Client → LB → App → Redis/DB` cho JSON động.',
        en: 'Draw two parallel lanes from the client: static assets (`Client → CDN → S3`) and dynamic APIs (`Client → LB → App → Redis/DB`).',
      },
      edgeCases: [
        { vi: 'DNS resolver bị stale sau khi đổi IP origin (phải hạ TTL trước khi migrate).', en: 'Stale DNS cache after origin IP rotation — lower DNS TTL well before migrating.' },
        { vi: 'Cold miss trên CDN khi 10,000 user cùng mở sản phẩm flash sale (dùng Origin Shield).', en: 'Cold CDN miss surge during flash sales — coalesce misses with an Origin Shield.' },
        { vi: 'TLS certificate hết hạn làm toàn bộ request fail trước khi chạm Load Balancer.', en: 'Expired TLS certificate breaks every request before traffic ever reaches app servers.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w0-latency-throughput-lab',
      day: 1,
      title: 'Drill: Latency vs Throughput, Tail p99 & Little’s Law',
      difficulty: 'Easy',
      pattern: 'Latency & Little’s Law',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://gist.github.com/jboner/2841832',
      referenceSource: 'Latency Numbers Gist',
      prompt: {
        vi: 'Một trang dashboard tổng hợp gọi song song 25 microservice con (p50 = 20 ms, p99 = 600 ms) ở tải 4,000 QPS. Tính số kết nối đang mở theo Little’s Law, xác suất trang dính p99, và đề xuất 3 biện pháp giảm tail latency.',
        en: 'An executive dashboard fans out in parallel to 25 microservices (p50 = 20 ms, p99 = 600 ms) at 4,000 QPS. Compute concurrent in-flight calls via Little’s Law, the probability a load hits a p99 stall, and propose 3 mitigations.',
      },
      functionalRequirements: [
        { vi: 'Tổng hợp số liệu từ 25 dịch vụ downstream trong 1 màn hình dashboard.', en: 'Aggregate metrics from 25 downstream services into one dashboard response.' },
        { vi: 'Xác định công thức tính độ đồng thời (`L = λ × W`) cho trạng thái bình thường và khi sự cố.', en: 'Calculate concurrency (`L = λ × W`) for steady state and degraded downstream latency.' },
        { vi: 'Giữ các widget quan trọng sống sót ngay cả khi 1 widget phụ bị timeout.', en: 'Keep core widgets rendering cleanly even when a secondary widget times out.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Dashboard p99 < 250 ms ngay cả khi 1 dịch vụ con bị chậm đột biến.', en: 'Dashboard p99 < 250 ms even when one child service experiences a spike.' },
        { vi: 'Không làm cạn thread/connection pool của API Gateway khi downstream lag 10×.', en: 'Gateway thread/connection pools remain bounded if a child stalls 10×.' },
        { vi: 'Băng thông tổng hợp <= 400 MB/s ở tải 4,000 QPS (100 KB/payload).', en: 'Total egress stays <= 400 MB/s at 4,000 QPS (~100 KB compressed payload).' },
      ],
      estimation: {
        vi: 'Xác suất dính >= 1 p99 khi fan-out 25 gọi: `1 - 0.99^25 ≈ 22.2%`! Theo Little’s Law ở 4,000 QPS: bình thường 50 ms → `200` req đồng thời; nếu tụt xuống 600 ms → `2,400` req đồng thời (gấp 12×!).',
        en: 'Tail hit probability across 25 parallel RPCs: `1 - 0.99^25 ≈ 22.2%`! Little’s Law at 4,000 QPS: 50 ms avg → `200` concurrent requests; spiking to 600 ms → `2,400` concurrent (12× jump!).',
      },
      coreEntities: ['DashboardRequest', 'WidgetResponse', 'DeadlineBudget'],
      apiSketch: `GET /v1/dashboard?range=24h
Headers: X-Request-Deadline-Ms: 200
Response 200 (partial OK):
  { widgets: { revenue: {...}, orders: {...} }, degraded: ["loyalty_pts"] }`,
      highLevelDesign: [
        { vi: 'Áp deadline budget (200 ms) tại API Gateway và truyền xuống toàn bộ 25 RPC con qua context cancellation.', en: 'Enforce a strict 200 ms deadline at the API Gateway and propagate cancellation down all 25 RPCs.' },
        { vi: 'Cô lập thread pool theo bulkhead và cache snapshot của widget ít đổi (5–30s) trong Redis.', en: 'Isolate dependency calls with bulkheads and cache slower-changing widgets in Redis (5–30s TTL).' },
        { vi: 'Hedged request cho các read idempotent trọng yếu: gửi thêm bản sao sang replica khác nếu quá p95.', en: 'Apply hedged requests on idempotent critical reads if the first replica exceeds its p95 budget.' },
      ],
      deepDives: [
        {
          question: { vi: 'Vì sao không được lấy trung bình của 25 giá trị p99 từng server để báo cáo SLA?', en: 'Why can you never average per-node p99 values to report cluster-wide SLA latency?' },
          answer: { vi: 'Phân vị không có tính cộng tính (non-additive); 1 node quá tải có thể kéo trải nghiệm thật tệ hơn nhiều so với trung bình số học. Phải hợp nhất histogram (HDRHistogram/t-digest).', en: 'Percentiles are non-additive; one hot shard affects far more users than arithmetic averaging implies. Merge raw histograms (HDRHistogram / t-digest) instead.' },
        },
        {
          question: { vi: 'Hedged request có thể gây tác hại gì nếu bật bừa trên mọi endpoint?', en: 'What outage risk do hedged requests introduce if enabled carelessly?' },
          answer: { vi: 'Khi cả cluster quá tải, gửi bản sao nhân đôi tải tức thì (load amplification) — luôn giới hạn tỷ lệ hedging (vd <= 5% tổng request) và hủy ngay nhánh chậm khi nhánh kia về.', en: 'During cluster-wide saturation, duplicated calls amplify overload into a collapse. Cap hedging budgets (<= 5%) and only hedge idempotent reads.' },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-cache-redis'],
      hint: {
        vi: 'Ghi ngay công thức `1 - 0.99^25` và `L = 4000 × 0.6` để chứng minh tail amplification bằng con số.',
        en: 'Lead with `1 - 0.99^25 ≈ 22%` and `L = 4000 × 0.6 = 2,400` to make tail risk unmistakable.',
      },
      edgeCases: [
        { vi: 'Retry đồng bộ trên cả 25 widget nhân tải gấp 3×–5× đúng lúc hệ thống đang yếu.', en: 'Unbounded retries across 25 branches multiply downstream traffic during partial outages.' },
        { vi: 'Payload 1 MB chưa nén (gzip/brotli) ở 4,000 QPS gây nghẽn 4 GB/s (32 Gbps) card mạng.', en: 'Uncompressed 1 MB JSON payloads saturate 32 Gbps egress at 4,000 QPS.' },
        { vi: 'Không truyền timeout/cancel context làm các RPC mồ côi vẫn ngốn CPU sau khi client đã đóng tab.', en: 'Missing cancellation propagation leaves orphaned RPCs burning DB CPU after clients disconnect.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w0-powers-of-10-math',
      day: 2,
      title: 'Drill: Powers-of-10 Back-of-the-Envelope Sprint',
      difficulty: 'Easy',
      pattern: 'Capacity Estimation',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://github.com/donnemartin/system-design-primer',
      referenceSource: 'System Design Primer',
      prompt: {
        vi: 'Hoàn thành 3 bài ước lượng tải trong dưới 10 phút chỉ dùng lũy thừa 10: (A) Microblog 50M DAU, (B) Ứng dụng ghi nhận GPS tài xế (200k tài xế ping mỗi 5 giây), và (C) Dịch vụ upload ảnh du lịch 5M ảnh/ngày. Rút ra đúng 1 kết luận kiến trúc cho mỗi bài.',
        en: 'Complete 3 mental capacity estimates in under 10 minutes using powers of 10: (A) 50M DAU microblog, (B) 200k active drivers pinging GPS every 5 s, and (C) 5M photo uploads/day. End each with one concrete architectural verdict.',
      },
      functionalRequirements: [
        { vi: 'Tính Read/Write QPS trung bình và đỉnh (peak 3×) cho cả 3 kịch bản.', en: 'Compute average and 3× peak Read/Write QPS for all three scenarios.' },
        { vi: 'Tách dung lượng metadata có cấu trúc (KB) khỏi file nhị phân (MB).', en: 'Separate structured metadata storage (KB) from binary blobs (MB).' },
        { vi: 'Tính bộ nhớ cache nóng theo quy luật 80/20 và băng thông egress (MB/s & Mbps).', en: 'Size 80/20 hot caches and egress bandwidth with correct MB/s vs Mbps units.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Hoàn tất mỗi bài ước lượng trong <= 3 phút (sai số chấp nhận ±2×).', en: 'Finish each estimate in <= 3 minutes (within ±2× order-of-magnitude accuracy).' },
        { vi: 'Ghi rõ hệ số nhân bản `×3` và biên an toàn ổ đĩa `30%`.', en: 'Include `×3` replication factor and `30%` disk headroom in storage sizing.' },
        { vi: 'Mỗi con số phải dẫn thẳng tới quyết định công nghệ (vd: Redis, S3, Kafka, Cassandra).', en: 'Every calculation directly justifies a concrete component (Redis, S3, Kafka, Cassandra).' },
      ],
      estimation: {
        vi: '(A) 50M × 20 reads/10^5 = 10k avg / 30k peak QPS → Redis. (B) 200k / 5 s = 40k write QPS liên tục (~2.4M/min) → Kafka + LSM/Redis GEO. (C) 5M × 2 MB/day = 10 TB/day ≈ 3.6 PB/yr (×3 rep ≈ 11 PB) → S3 + CDN bắt buộc!',
        en: '(A) 50M × 20 reads / 10^5 = 10k avg / 30k peak QPS → Redis. (B) 200k / 5s = 40k sustained write QPS → Kafka + Redis GEO/LSM. (C) 5M × 2 MB/day = 10 TB/day ≈ 3.6 PB/yr (×3 ≈ 11 PB) → mandatory S3 + CDN!',
      },
      coreEntities: ['TrafficEstimate', 'StorageProfile', 'CacheWorkingSet'],
      apiSketch: `# Template Cheat Sheet
Avg QPS   = daily_events / 100_000        # 1 day = 86,400 s ~= 10^5
Peak QPS  = Avg QPS * 3                   # 5x-10x for flash spikes
5y Raw DB = daily_writes * row_B * 1825   # x3 replicas + 30% headroom
Cache RAM = daily_unique_read_bytes * 0.2 # Pareto 80/20 rule`,
      highLevelDesign: [
        { vi: 'Microblog (30k peak read): đặt Redis Cache-Aside + read replica trước Postgres (metadata ~500 B chỉ vài TB/5 năm).', en: 'Microblog (30k peak read): Redis Cache-Aside + read replicas in front of Postgres (tiny metadata footprint).' },
        { vi: 'GPS (40k write/s bền bỉ): không ghi từng ping vào Postgres; cập nhật trực tiếp Redis GEO (TTL) + đẩy lịch sử qua Kafka xuống kho chuỗi thời gian.', en: 'GPS (40k write/s): bypass Postgres — write live coordinates to Redis GEO (TTL) and stream history via Kafka to a time-series store.' },
        { vi: 'Ảnh (10 TB/day): cấp presigned S3 upload URL để client tải thẳng, CDN phân phối ảnh nén WebP.', en: 'Photos (10 TB/day): issue S3 presigned URLs for direct uploads and serve compressed WebP derivatives via CDN.' },
      ],
      deepDives: [
        {
          question: { vi: 'Ở bài GPS (40k ping/s, mỗi bản ghi 100 B), băng thông vào là bao nhiêu và có cần nén không?', en: 'In the GPS case (40k pings/s × 100 B), what is the ingress bandwidth and why is Postgres wrong?' },
          answer: { vi: 'Chỉ `4 MB/s` (~32 Mbps) băng thông rất nhỏ, NHƯNG `40k IOPS` ghi ngẫu nhiên giết chết 1 node B-Tree Postgres. Nút nghẽn ở số lượng write/s (IOPS), không phải byte!', en: 'Only `4 MB/s` (~32 Mbps) bandwidth — tiny! Yet `40k random writes/s` crushes a single B-Tree Postgres node. IOPS, not bytes, is the bottleneck!' },
        },
        {
          question: { vi: 'Tại sao bài ảnh du lịch lại cấm tuyệt đối lưu BLOB 2 MB trong DB quan hệ?', en: 'Why is storing 2 MB image blobs directly in PostgreSQL catastrophic at 5M uploads/day?' },
          answer: { vi: 'Làm phình buffer pool RAM (mất cache index nóng), kéo dài backup/replication lên hàng ngày và tốn chi phí SSD gấp 5–10× Object Storage S3.', en: 'It evicts hot index pages from RAM, explodes backup/replication times, and costs 5–10× more per GB than S3 object storage.' },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-object-storage', 'bb-cdn', 'bb-event-stream'],
      hint: {
        vi: 'Ghi rõ đơn vị (`QPS`, `MB/s`, `TB/yr`, `GB RAM`) và phân biệt bottleneck do **IOPS** (GPS) vs **Dung lượng/Băng thông** (Ảnh).',
        en: 'Label every unit explicitly and contrast **IOPS bottlenecks** (GPS pings) against **storage/bandwidth bottlenecks** (photos).',
      },
      edgeCases: [
        { vi: 'Bỏ sót hệ số đỉnh giờ cao điểm (`3×–5×`) khiến hệ thống chỉ đủ chịu tải trung bình và sập lúc 20:00.', en: 'Sizing only for average QPS causes brownouts during the daily 3×–5× evening peak.' },
        { vi: 'Nhầm `10 TB/day` sang `365 GB/yr` vì lệch 1 bậc số 0 khi nhân `10^3` vs `10^6`.', en: 'Dropping one zero when converting `10 TB/day` yields a fatal 10×–1000× storage error.' },
        { vi: 'Tính đúng dung lượng thô (raw) nhưng quên nhân `×3` bản sao replication + WAL/index.', en: 'Sizing raw payload only while omitting `×3` replication, indexes, and compaction overhead.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w0-availability-error-budget',
      day: 3,
      title: 'Drill: Availability Nines, SPOF Audit & Error Budgets',
      difficulty: 'Easy',
      pattern: 'Availability Math',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://sre.google/sre-book/service-level-objectives/',
      referenceSource: 'Google SRE Book',
      prompt: {
        vi: 'Kiểm toán một sơ đồ thương mại điện tử: 1 DNS → 1 Nginx LB → 2 App VM (chung 1 AZ) → 1 Postgres primary (backup hằng đêm) → gọi đồng bộ Payment (99.9%) + Loyalty (99.5%) + Email (99%). Tìm mọi SPOF, tính availability hiện tại và thiết kế nâng lên 99.95% SLO.',
        en: 'Audit an e-commerce topology: 1 DNS → 1 Nginx LB → 2 App VMs (same AZ) → 1 Postgres primary (nightly backups) → sync calls to Payment (99.9%), Loyalty (99.5%), and Email (99%). Spot every SPOF, compute current availability, and upgrade it to a 99.95% SLO.',
      },
      functionalRequirements: [
        { vi: 'Xác định toàn bộ SPOF từ edge đến database và dịch vụ phụ thuộc.', en: 'Identify every SPOF from edge routing down to database and external dependencies.' },
        { vi: 'Tính tổng availability nối tiếp hiện tại so với ngân sách downtime 99.95%.', en: 'Compute current serial availability versus a 99.95% downtime budget.' },
        { vi: 'Thiết kế SLI, SLO, SLA và cơ chế degradation cho từng dịch vụ phụ.', en: 'Define concrete SLIs, SLO, SLA, and graceful degradation rules per dependency.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'SLO mục tiêu cho `/checkout`: `99.95%` (~21.9 phút downtime/tháng); SLA cam kết `99.9%`.', en: 'Target `/checkout` SLO: `99.95%` (~21.9 min/mo); external SLA: `99.9%`.' },
        { vi: 'RTO <= 60 giây khi sập 1 AZ; RPO = 0 cho giao dịch thanh toán đã commit.', en: 'RTO <= 60 s on AZ failure; RPO = 0 for committed payment records.' },
        { vi: 'Dịch vụ Email/Loyalty lỗi không được chặn luồng đặt hàng.', en: 'Email or Loyalty outages must never block order placement.' },
      ],
      estimation: {
        vi: 'Chuỗi cũ (bỏ qua SPOF phần cứng): `0.999 × 0.995 × 0.99 ≈ 98.4%` (~11.5 giờ chết/tháng!). Sau khi tách Email/Loyalty sang async queue + multi-AZ DB standby (`99.99%`), availability phụ thuộc chính = `0.9999 × 0.9995 ≈ 99.94–99.95%` (~22 phút/tháng).',
        en: 'Legacy serial chain (ignoring SPOFs): `0.999 × 0.995 × 0.99 ≈ 98.4%` (~11.5 hr/mo downtime!). Moving Email/Loyalty async + multi-AZ sync DB standby lifts core checkout toward `99.95%` (~21.9 min/mo).',
      },
      coreEntities: ['AvailabilityAudit', 'SloDefinition', 'ErrorBudgetPolicy'],
      apiSketch: `# SLI / SLO Definition (YAML sketch)
sli_checkout_success: rate(http_2xx_or_4xx_valid[5m]) / rate(http_total[5m])
slo_target: 99.95%  # 21.9 min/mo error budget
sla_contract: 99.90% # 43.8 min/mo external commitment
alert_burn_rate: >14.4x over 1h -> page on-call`,
      highLevelDesign: [
        { vi: 'Thay 1 Nginx LB đơn bằng Managed Multi-AZ Load Balancer (Active-Active) + app VMs trải đều tối thiểu 2–3 AZ.', en: 'Replace the lone Nginx box with a managed multi-AZ LB and spread stateless app instances across >= 2 AZs.' },
        { vi: 'Nâng cấp Postgres lên Multi-AZ với **synchronous standby** (RPO = 0) + WAL archiving liên tục lên S3.', en: 'Upgrade Postgres to multi-AZ with a synchronous standby (RPO = 0) plus continuous WAL archiving to S3.' },
        { vi: 'Tách Email và Loyalty khỏi luồng đồng bộ sang SQS/Kafka (transactional outbox) kèm fallback/retry nền.', en: 'Move Email and Loyalty off the synchronous checkout path via an outbox + async queue with retries.' },
      ],
      deepDives: [
        {
          question: { vi: 'Vì sao giữ Loyalty (99.5%) gọi đồng bộ lại nguy hiểm hơn cả việc thiếu 1 server app?', en: 'Why was synchronous Loyalty (99.5%) a bigger availability killer than having only 2 app VMs?' },
          answer: { vi: 'Một node app còn dự phòng chéo; còn 99.5% nối tiếp đảm bảo chắc chắn tối thiểu 3.6 giờ lỗi/tháng ngay cả khi toàn bộ server của bạn khỏe mạnh 100%!', en: 'App VMs back each other up in parallel; a serial 99.5% dependency guarantees >= 3.6 hours/month of checkout failures even if your own fleet stays 100% healthy!' },
        },
        {
          question: { vi: 'Sự khác nhau giữa RPO = 0 và RTO <= 60s khi chọn synchronous vs asynchronous DB replication?', en: 'How do RPO = 0 and RTO <= 60s force your DB replication mode choice?' },
          answer: { vi: 'RPO = 0 (không mất đơn hàng vừa trả tiền) bắt buộc synchronous replication sang AZ phụ trước khi ACK. Async replication chấp nhận mất vài ms–giây dữ liệu mới nhất khi primary đột tử.', en: 'RPO = 0 forbids losing committed payments, forcing synchronous replication to a standby AZ before ACKing. Async risks dropping the last few seconds of writes during a hard crash.' },
        },
      ],
      buildingBlocks: ['bb-load-balancer', 'bb-sql-db', 'bb-message-queue'],
      hint: {
        vi: 'Gạch chéo ngay mọi mắt xích đơn (`1 LB`, `1 AZ`, `1 DB`) và nhân xác suất `0.999 × 0.995 × 0.99` để thấy mức `98.4%` đáng báo động.',
        en: 'Highlight every single-node SPOF (`1 LB`, `1 AZ`, `1 DB`) and multiply `0.999 × 0.995 × 0.99` to expose the shocking `98.4%` baseline.',
      },
      edgeCases: [
        { vi: 'Bad DB migration (khóa bảng hoặc xóa nhầm cột) đánh sập đồng thời cả primary lẫn standby (replica lỗi tương quan).', en: 'Destructive DB migration takes out both primary and synchronous standby simultaneously.' },
        { vi: 'Quên diễn tập failover khiến DNS/connection string vẫn trỏ về IP primary đã chết.', en: 'Untested failover scripts leave apps trying to write to the dead primary IP.' },
        { vi: 'Gom lỗi `4xx` do user nhập sai thẻ vào mẫu số SLI 5xx làm báo cháy error budget giả.', en: 'Counting client `4xx` validation errors as availability failures triggers false error-budget freezes.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w0-stateless-refactor',
      day: 4,
      title: 'Drill: Refactor a Stateful Monolith into a Stateless Fleet',
      difficulty: 'Easy',
      pattern: 'Stateless Scaling',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://nginx.org/en/docs/http/load_balancing.html',
      referenceSource: 'NGINX Docs',
      prompt: {
        vi: 'Một app Node/Python hiện lưu (1) session đăng nhập trong RAM `sessions = {}`, (2) ảnh đại diện trên `/var/data/uploads`, (3) rate-limit counter trong bộ nhớ process, và (4) cron gửi báo cáo 8:00 AM bên trong web server. Hãy thiết kế lại để auto-scale an toàn từ 1 lên 20 node.',
        en: 'A single-server app stores (1) login sessions in process RAM, (2) uploaded avatars on local `/var/data/uploads`, (3) rate-limit counters in memory, and (4) an 8:00 AM digest cron inside the web process. Refactor all 4 so it autoscales cleanly from 1 to 20 nodes.',
      },
      functionalRequirements: [
        { vi: 'Người dùng không bị đăng xuất khi LB chuyển request giữa 20 node hoặc khi rolling deploy.', en: 'Users remain logged in when requests bounce across 20 nodes or during rolling deploys.' },
        { vi: 'Ảnh đại diện upload xong phải đọc được ngay từ mọi server & CDN.', en: 'Uploaded avatars are immediately readable from every node and CDN edge.' },
        { vi: 'Giới hạn rate limit chính xác toàn cụm và cron báo cáo chỉ chạy đúng 1 lần mỗi sáng.', en: 'Cluster-wide rate limits stay accurate and the morning digest runs exactly once per day.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Đọc session / check rate-limit overhead <= 2 ms (p95) nội bộ AZ.', en: 'Session lookup and rate-limit checks add <= 2 ms (p95) inside the AZ.' },
        { vi: 'Không dùng sticky session (`ip_hash`); hỗ trợ graceful drain 30 giây khi scale-in.', en: 'Zero sticky sessions (`ip_hash`); graceful 30s connection draining on scale-in.' },
        { vi: 'Khóa tài khoản / logout có hiệu lực trong vòng <= 1 giây toàn hệ thống.', en: 'Forced logout or account ban takes effect cluster-wide within <= 1 s.' },
      ],
      estimation: {
        vi: 'Ở 500k active sessions × 1 KB/session = **500 MB RAM** trên Redis (dư sức 1 cluster nhỏ HA). 20 app node × 1k RPS = **20k RPS**; nếu mỗi request upload ảnh 500 KB đi thẳng lên S3 presigned URL thì bandwidth app tier = **0 MB/s** cho binary!',
        en: '500k active sessions × 1 KB ≈ **500 MB RAM** in Redis (fits a small HA cluster). At 20k RPS, offloading 500 KB avatar uploads via S3 presigned URLs cuts app-tier media bandwidth to **0 MB/s**.',
      },
      coreEntities: ['SessionRecord', 'PresignedUpload', 'RateLimitBucket', 'ScheduledJobLock'],
      apiSketch: `POST /v1/avatars/upload-url -> { putUrl, objectKey, expiresIn: 300 }
PUT  <putUrl> (direct client -> S3 binary upload)
POST /v1/avatars/confirm { objectKey } -> 200 OK
Cookie: sid=<opaque-256bit-token>  (lookup in Redis)`,
      highLevelDesign: [
        { vi: 'Đẩy session sang Redis cluster (kèm TTL trượt) hoặc cặp JWT 15p + Refresh Token trong Redis/DB để vừa nhanh vừa thu hồi tức thì.', en: 'Move sessions to HA Redis (or short-lived JWT + revocable Redis refresh token) for instant logout without sticky sessions.' },
        { vi: 'Thay local disk upload bằng S3 presigned URL + CDN, chỉ lưu `objectKey` trong Postgres.', en: 'Replace local disk uploads with S3 presigned PUT URLs + CDN delivery, saving only `objectKey` in Postgres.' },
        { vi: 'Chuyển rate-limit counter sang Redis Lua token bucket và tách cron sang 1 worker/scheduler dùng leader lease (`etcd`/DB lock + unique `job_date`).', en: 'Centralize rate-limit counters in Redis Lua scripts and extract the cron into a scheduled worker guarded by a unique DB/etcd lease.' },
      ],
      deepDives: [
        {
          question: { vi: 'So sánh dùng Redis Session vs Signed JWT thuần khi có yêu cầu thu hồi token trong 1 giây?', en: 'Compare Redis opaque sessions vs standalone JWTs given the <= 1s revocation requirement?' },
          answer: { vi: 'Redis thắng về độ đơn giản và thu hồi tức thì (`DEL sid`). JWT thuần không check server nên không khóa được trong 1s trừ khi giữ thêm Redis denylist (khi đó lại giống Redis session).', en: 'Redis sessions win cleanly (`DEL sid` revokes immediately). Standalone JWTs cannot revoke in <= 1s unless paired with a shared denylist, negating their zero-lookup advantage.' },
        },
        {
          question: { vi: 'Chuyện gì xảy ra nếu 2 scheduler cùng thức dậy lúc 8:00 AM để chạy cron digest?', en: 'What prevents duplicate digest emails if two scheduler containers fire at 8:00 AM?' },
          answer: { vi: "Chèn dòng `(job_name='daily_digest', run_date='2027-03-19')` với ràng buộc `UNIQUE` trong Postgres (hoặc lease + fencing token ở etcd) — chỉ 1 node insert thành công và chạy job.", en: 'Insert `(job_name, run_date)` under a SQL `UNIQUE` constraint (or acquire an etcd lease) — only the single winner executes the digest.' },
        },
      ],
      buildingBlocks: ['bb-load-balancer', 'bb-cache-redis', 'bb-object-storage', 'bb-sql-db'],
      hint: {
        vi: 'Đi rà đúng 4 trạng thái bị "dính máy": RAM session, local disk, local counter, và per-node cron — tách hết ra tầng ngoài.',
        en: 'Audit all 4 pieces of machine-pinned state (RAM sessions, local disk, in-proc counters, embedded cron) and externalize every one.',
      },
      edgeCases: [
        { vi: 'Scale-in tắt app container giữa chừng khi request POST đang xử lý (phải drain kết nối qua `/readyz`).', en: 'Scale-in termination kills in-flight requests unless readiness drops first and connections drain gracefully.' },
        { vi: 'Redis session cluster failover mất tạm kết nối (dùng Sentinel/multi-AZ replica).', en: 'Redis single-node restart logs every user out unless deployed with multi-AZ replication/failover.' },
        { vi: 'Client lấy presigned PUT URL xong nhưng upload file rác quá lớn (giới hạn `Content-Length-Range` trên policy).', en: 'Abusive clients upload oversized blobs unless presigned URLs enforce size and content-type policies.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w0-primitive-selection',
      day: 5,
      title: 'Drill: Choosing SQL vs NoSQL, Cache, Object Store & Queue',
      difficulty: 'Medium',
      pattern: 'Workload Profile & Primitives',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Cho 5 tính năng trong cùng một siêu ứng dụng: (1) Sổ cái số dư ví, (2) Phiên giỏ hàng TTL 7 ngày, (3) Lịch sử tin nhắn 1 tỷ/ngày, (4) Video hướng dẫn HD, (5) Đếm lượt click quảng cáo để tổng hợp theo phút. Chọn đúng primitive cho từng mục và giải thích 1 lựa chọn bạn LOẠI BỎ.',
        en: 'Given 5 features inside one super-app — (1) wallet ledger, (2) 7-day shopping cart session, (3) 1B chat messages/day, (4) HD tutorial videos, and (5) real-time ad-click counts per minute — pick the exact storage/messaging primitive for each and explain one alternative you rejected.',
      },
      functionalRequirements: [
        { vi: 'Ánh xạ cả 5 tính năng vào đúng công nghệ chuyên dụng (SQL / KV / Wide-Column / S3 / Redis / Kafka).', en: 'Map all 5 features to their optimal primitive (SQL / KV / Wide-Column / S3 / Redis / Kafka).' },
        { vi: 'Chứng minh lựa chọn bằng tỷ lệ Đọc:Ghi, yêu cầu giao dịch và kích thước dữ liệu.', en: 'Justify each pick using Read:Write ratio, transaction needs, and payload size.' },
        { vi: 'Nêu rõ 1 lựa chọn bị bác bỏ và hậu quả nếu dùng sai cho từng tính năng.', en: 'State one rejected alternative per feature and the concrete failure mode it would cause.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Sổ cái ví đảm bảo double-entry ACID, không mất/trùng tiền (RPO = 0).', en: 'Wallet ledger guarantees strict ACID double-entry correctness (RPO = 0).' },
        { vi: 'Chat chịu tải ghi bền bỉ ~12k avg / 40k peak msg/s với p99 < 50 ms.', en: 'Chat absorbs ~12k avg / 40k peak msg/s writes at p99 < 50 ms.' },
        { vi: 'Video giữ chi phí lưu trữ thấp nhất, độ bền 11 số 9 và streaming toàn cầu.', en: 'Video minimizes cost/GB with 11-nines durability and global edge streaming.' },
      ],
      estimation: {
        vi: '1B msg/day ÷ 10^5 = **10k–12k write QPS avg** (~35k peak), × 300 B = 300 GB/day (~110 TB/yr raw, 330 TB replicated). Ví: ít QPS nhưng cần serialization tuyệt đối; Clicks: 500k events/s không thể `UPDATE` trực tiếp Postgres.',
        en: '1B chat msgs/day ÷ 10^5 ≈ **10k–12k avg write QPS** (~35k peak) × 300 B = 300 GB/day (~110 TB/yr raw). Wallet is low-QPS high-contention ACID; ad clicks cannot directly `UPDATE` Postgres rows.',
      },
      coreEntities: ['LedgerEntry', 'CartState', 'ChatMessage', 'VideoAsset', 'ClickEvent'],
      apiSketch: `Wallet:   BEGIN; UPDATE wallets SET bal=bal-$a WHERE id=$1 AND bal>=$a; INSERT ledger; COMMIT;
Cart:     PutItem(PK="CART#u42", TTL=now+7d)
Chat:     INSERT INTO messages (channel_id, bucket, msg_id, body)
Video:    S3 multipart PUT -> CloudFront HLS (.m3u8)
Clicks:   Kafka("ad.clicks") -> Stream Aggregator -> OLAP`,
      highLevelDesign: [
        { vi: '(1) Ví → PostgreSQL ACID (từ chối Cassandra vì thiếu multi-row TX). (2) Giỏ hàng → DynamoDB/Redis TTL (từ chối Postgres join nặng cho key đơn).', en: '(1) Wallet → PostgreSQL ACID (reject Cassandra: weak multi-row TX). (2) Cart → DynamoDB/Redis TTL (avoid Postgres churn for simple KV reads).' },
        { vi: '(3) Chat → Cassandra/ScyllaDB LSM-tree time-bucketed (từ chối 1 node Postgres bị nghẽn IOPS & dung lượng). (4) Video → S3 + CDN (từ chối DB BLOB).', en: '(3) Chat → Cassandra/ScyllaDB time-bucketed (single Postgres hits write/size walls). (4) Video → S3 + CDN (reject DB blobs).' },
        { vi: '(5) Ad clicks → Kafka + Stream Processor (Flink/ClickHouse) (từ chối direct DB row counter bị lock contention).', en: '(5) Ad clicks → Kafka + Stream Processor (avoid hot-row `UPDATE` lock contention in OLTP DB).' },
      ],
      deepDives: [
        {
          question: { vi: 'Nếu team chỉ có 4 kỹ sư và chat mới đạt 50 QPS, có nhất thiết phải chạy Cassandra ngay không?', en: 'If a 4-person startup only sees 50 chat QPS today, should they still deploy Cassandra on day 1?' },
          answer: { vi: 'Không! Postgres quản lý sẵn xử lý mượt >10k read/2k write QPS với chi phí vận hành cực thấp — chỉ tách Cassandra khi dung lượng/IOPS thực tế tiến sát trần.', en: 'No! Managed Postgres handles orders of magnitude more than 50 QPS with minimal ops overhead. Move to Cassandra once measured load approaches Postgres limits.' },
        },
        {
          question: { vi: 'Tại sao lại kết hợp Redis (tạm) + DynamoDB (bền) cho giỏ hàng thay vì chỉ lưu trên Redis?', en: 'Why might an e-commerce site persist carts in DynamoDB instead of Redis alone?' },
          answer: { vi: 'Giỏ hàng 7 ngày chứa ý định mua hàng giá trị cao; Redis pure cache có thể evict/restart làm mất giỏ, còn DynamoDB bền vững + TTL tự dọn dẹp cực rẻ.', en: '7-day carts represent real revenue intent; volatile Redis evictions wipe user carts, whereas DynamoDB offers durable keyed storage with automatic TTL cleanup.' },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-nosql-kv', 'bb-wide-column', 'bb-object-storage', 'bb-event-stream'],
      hint: {
        vi: 'Mỗi tính năng có đúng 1 "động lực chọn": ACID (Ví), Key+TTL (Giỏ), Ghi tuần tự khủng (Chat), Blob rẻ (Video), Tách tải nóng (Clicks).',
        en: 'Anchor each choice on one dominant force: ACID (wallet), keyed TTL (cart), huge write ingest (chat), cheap blobs (video), hot-counter decoupling (clicks).',
      },
      edgeCases: [
        { vi: 'Dùng MongoDB/Cassandra không leader cho chuyển tiền dẫn tới double-spend khi mạng chia cắt.', en: 'Using an AP/leaderless store for wallet transfers risks double-spending during partitions.' },
        { vi: 'Lưu video trên S3 nhưng quên phát qua CDN gây chi phí egress đám mây khổng lồ và buffer chậm.', en: 'Serving HD video straight from S3 without a CDN inflates egress bills and global buffering.' },
        { vi: 'Ghi trực tiếp `UPDATE ads SET clicks = clicks + 1` cho 1 quảng cáo hot tạo row-lock deadlock toàn DB.', en: 'Direct `clicks = clicks + 1` updates serialize every click on one hot row lock.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w0-cap-pacelc-matrix',
      day: 6,
      title: 'Drill: Practical CAP, PACELC & Consistency Selection',
      difficulty: 'Medium',
      pattern: 'CAP / PACELC',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://jepsen.io/consistency',
      referenceSource: 'Jepsen',
      prompt: {
        vi: 'Phân loại 5 kịch bản dưới theo cả CAP (khi đứt mạng liên vùng) lẫn PACELC (khi mạng khỏe) và chỉ rõ trải nghiệm người dùng khi có partition: (1) Đặt ghế máy bay, (2) Đếm lượt thích bài viết, (3) Khóa gia hạn leader etcd, (4) Người dùng sửa tiểu sử hồ sơ, (5) Giỏ hàng vùng US/EU.',
        en: 'Classify 5 scenarios under both CAP (during a cross-region partition) and PACELC (during healthy ops), specifying exact UX behavior under failure: (1) airline seat booking, (2) post like count, (3) etcd leader lock, (4) user editing their own bio, and (5) multi-region shopping cart.',
      },
      functionalRequirements: [
        { vi: 'Chọn đúng CP vs AP cho tình huống mạng chia cắt ở cả 5 bài toán.', en: 'Assign CP vs AP under partition for all 5 scenarios with clear failure UX.' },
        { vi: 'Chỉ ra lựa chọn EL vs EC khi mạng bình thường (PACELC).', en: 'Specify EL (low latency) vs EC (strong consistency) during normal operation (PACELC).' },
        { vi: 'Đề xuất cơ chế Read-Your-Own-Writes cho bài sửa tiểu sử (không tốn chi phí linearizable toàn cầu).', en: 'Design Read-Your-Own-Writes for bio updates without paying global linearizability cost.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Ghế máy bay & khóa leader không bao giờ được cấp trùng (Zero double-booking / split-brain).', en: 'Zero double-booked seats and zero split-brain leaders during partitions.' },
        { vi: 'Lượt like & giỏ hàng ưu tiên phản hồi nhanh `p99 < 40 ms` và vẫn ghi được khi 1 vùng cô lập.', en: 'Likes and carts remain writable at `p99 < 40 ms` even if a region isolates.' },
        { vi: 'Hội tụ dữ liệu AP sau khi nối mạng <= 5 giây kèm quy tắc hòa giải xung đột rõ ràng.', en: 'AP replicas converge within <= 5 s post-heal with deterministic conflict resolution.' },
      ],
      estimation: {
        vi: 'Đồng bộ xuyên lục địa (US↔EU) tốn tối thiểu **~80–120 ms RTT** mỗi lần ghi `CP / EC`; ngược lại ghi cục bộ `AP / EL` hoàn tất trong **~2–5 ms** (nhanh hơn ~30× nhưng có cửa sổ stale ~100–500 ms).',
        en: 'Cross-continent quorum commits (US↔EU) pay **~80–120 ms RTT** minimum (`CP / EC`), whereas local `AP / EL` acks in **~2–5 ms** (~30× faster with a brief convergence window).',
      },
      coreEntities: ['ConsistencyPolicy', 'PartitionBehavior', 'VersionToken'],
      apiSketch: `# Example RYOW Routing Hint (Cookie / Header)
PATCH /v1/users/me { bio: "Backend engineer" }
  -> 200 OK | Set-Cookie: ryow_until=1760000010; HttpOnly

GET /v1/users/me
  -> If now < ryow_until -> route to Primary DB
  -> Else                -> route to nearest Read Replica`,
      highLevelDesign: [
        { vi: 'CP/EC (Đặt ghế, etcd lock): chỉ node nằm trong quorum đa số mới nhận ghi; phía thiểu số trả `503 Try Again` để bảo toàn bất biến.', en: 'CP/EC (seats, etcd locks): accept writes only in the majority quorum; minority partition fails closed with `503`.' },
        { vi: 'AP/EL (Likes, Giỏ hàng): ghi cục bộ tại vùng gần nhất, hợp nhất sau khi mạng thông bằng CRDT counter (likes) hoặc union/merge items (cart).', en: 'AP/EL (likes, cart): accept local writes and merge post-heal via CRDT counters (likes) or item-union resolution (carts).' },
        { vi: 'RYOW (Sửa tiểu sử): ghi primary, gắn cookie/token `ryow_until = now + 5s` để author đọc ngay kết quả mới trong khi người khác đọc async replica.', en: 'RYOW (bio edit): write primary and set a short `ryow_until` token so the author hits primary briefly while others read fast replicas.' },
      ],
      deepDives: [
        {
          question: { vi: 'Vì sao dùng Last-Write-Wins (LWW theo timestamp) cho giỏ hàng rất nguy hiểm?', en: 'Why can naive Last-Write-Wins (LWW) lose items in a multi-region shopping cart?' },
          answer: { vi: 'Lệch đồng hồ giữa 2 vùng có thể khiến bản ghi "thêm áo" bị bản ghi "xóa mũ" ghi đè toàn bộ giỏ! Hợp nhất ở cấp phần tử (CRDT/OR-Set hoặc vector clock) giữ an toàn ý định người dùng.', en: 'Clock skew across regions can let one concurrent edit wipe out an item added elsewhere. Element-level merge (OR-Set / union or vector clocks) avoids silent item loss.' },
        },
        {
          question: { vi: 'Điều gì khiến người mới hay hiểu sai cụm từ "CA system" khi đọc sách về CAP?', en: 'Why is the label "CA system" misleading for multi-node deployments?' },
          answer: { vi: 'CA chỉ tồn tại trên **1 máy đơn** (không có mạng để đứt). Ngay khi có >= 2 máy giao tiếp qua mạng, partition chắc chắn xảy ra ngoài ý muốn — bạn chỉ được chọn CP hoặc AP.', en: 'CA applies strictly to a single-node box with no network. Once >= 2 machines communicate, partitions will happen — you can only design for CP or AP.' },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-coordination', 'bb-nosql-kv', 'bb-wide-column'],
      hint: {
        vi: 'Trả lời theo bảng 4 cột cho từng kịch bản: `CAP`, `PACELC`, `UX khi đứt mạng`, và `Cách hòa giải khi mạng thông`.',
        en: 'Use a crisp 4-column matrix: `CAP`, `PACELC`, `Partition UX`, and `Post-Heal Reconciliation`.',
      },
      edgeCases: [
        { vi: 'Gọi Read Replica ngay sau ghi để kiểm tra điều kiện nghiệp vụ (TOCTOU race condition).', en: 'Reading async replicas to validate business rules right after writes causes stale TOCTOU bugs.' },
        { vi: 'Split-brain khi cả hai phía partition đều nghĩ mình là leader vì thiếu quorum lẻ (phải dùng 3 hoặc 5 node).', en: 'Even node counts invite split-brain ties; consensus quorums require odd counts (3 or 5).' },
        { vi: 'Quên cơ chế TTL/dọn dẹp cho cookie RYOW hoặc ghi quá dài làm dồn toàn bộ đọc về primary.', en: 'Excessive RYOW windows push too much read traffic back onto the primary DB.' },
      ],
    },
  ],
});
