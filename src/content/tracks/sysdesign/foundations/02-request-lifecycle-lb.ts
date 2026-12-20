import type { FoundationTopic } from '@/content/schema';

export const requestLifecycleLb: FoundationTopic = {
  id: 'sd-f-web-request-lifecycle',
  order: 2,
  readMinutes: 26,
  shortTitle: {
    vi: 'Vòng đời & LB',
    en: 'Lifecycle & LB',
  },
  badge: {
    vi: 'Nền tảng 02 · Edge & LB',
    en: 'Foundation 02 · Edge & LB',
  },
  title: {
    vi: 'Vòng đời Web Request, Edge/CDN & Kiến trúc Load Balancer Nội tại',
    en: 'Request Lifecycle, Edge/CDN & Load Balancing Internals',
  },
  summary: {
    vi: 'Theo dấu trọn vẹn một request từ biên mạng (Anycast BGP, CDN + Origin Shield) qua L4/L7 Load Balancer (Round-Robin, Least-Conn, P2C, Consistent Hashing) vào tầng Stateless App (Redis Session vs JWT), đến graceful draining `SIGTERM` và tách ranh giới Sync/Async.',
    en: 'Trace a request end-to-end from Anycast BGP and CDN Origin Shields through L4/L7 Load Balancers (RR, Least-Conn, Power of Two Choices, Consistent Hashing) into stateless app tiers, graceful `SIGTERM` draining, and sync vs async boundaries.',
  },
  whyItMatters: {
    vi: 'Hầu hết sự cố deploy (`502` đột biến), sập cache biên khi flash sale, hay lệch tải do sticky session đều xảy ra ở chặng giữa Client và App server. Nắm rõ nội tại của CDN, Load Balancer và vòng đời tắt container giúp sơ đồ của bạn bền vững ở quy mô thật chứ không chỉ chạy trên giấy.',
    en: 'Real-world `502` deploy spikes, origin meltdowns during viral launches, and uneven backend hot spots all live between the client and the app tier. Mastering CDNs, LB algorithms, and graceful shutdowns turns box diagrams into production-ready architectures.',
  },
  concepts: [
    {
      heading: {
        vi: 'CDN Edge Internals: Anycast BGP, Cache Keys & Origin Shield',
        en: 'CDN Edge Internals: Anycast BGP, Cache Keys & Origin Shield',
      },
      explanation: {
        vi: 'CDN không chỉ là ổ đĩa tĩnh ở xa — đó là mạng lưới hàng trăm PoP quảng bá chung dải IP qua **Anycast BGP** để hệ thống định tuyến Internet tự kéo người dùng về PoP gần nhất. Khi file hết hạn cùng lúc ở 200 PoP, **Origin Shield** đứng giữa gom 200 miss thành đúng 1 lần gọi về origin!',
        en: 'A CDN is hundreds of edge PoPs announcing shared IPs via **Anycast BGP** so internet routing lands users at the nearest metro node. When hot objects expire globally, a regional **Origin Shield** collapses hundreds of PoP misses into a single origin fetch.',
      },
      bullets: [
        {
          vi: 'Push vs Pull CDN: Pull tự nạp khi miss (linh hoạt, chuẩn cho ảnh/JS); Push nạp chủ động lên biên trước giờ ra mắt (phù hợp file firmware/game cực lớn).',
          en: 'Pull CDNs populate lazily on cache miss (ideal for dynamic/hashed web assets); Push CDNs pre-upload predictable massive binaries (game patches, trailers).',
        },
        {
          vi: 'URL Content Hashing & `Vary`: Gắn hash vào tên file (`app.8a2f.js`) + `Cache-Control: public, max-age=31536000, immutable` để không bao giờ phải purge thủ công; cẩn thận header `Vary: Accept-Encoding` / `Cookie` tránh làm vỡ hit ratio.',
          en: 'Use content-hashed URLs (`app.8a2f.js`) with `immutable` 1-year TTLs instead of purges; keep `Vary` narrow so headers like `User-Agent` do not fragment edge hit ratios.',
        },
        {
          vi: 'Origin Shield & Request Coalescing: Chặn thundering herd khi cache lạnh — PoP địa phương gom các request trùng key trong vài ms chờ lượt fetch đầu xong rồi trả chung.',
          en: 'Request coalescing + Origin Shields ensure 10,000 concurrent cold misses for a trending thumbnail send exactly 1 upstream fetch to S3/origin.',
        },
      ],
    },
    {
      heading: {
        vi: 'Load Balancing L4 vs L7, Direct Server Return (DSR) & P2C',
        en: 'L4 vs L7 Load Balancing, DSR & Power of Two Choices (P2C)',
      },
      explanation: {
        vi: 'L4 Load Balancer (NLB/Maglev) định tuyến ở tầng TCP/UDP (`IP:port`) với độ trễ cực thấp (~0.1 ms) và có thể dùng **DSR (Direct Server Return)** để backend trả thẳng byte video về client không vòng lại LB. L7 Load Balancer (ALB/Envoy/Nginx) giải mã TLS, đọc HTTP path/header/cookie để route linh hoạt.',
        en: 'L4 balancers (NLB/Maglev) route raw TCP/UDP tuples (~0.1 ms) and can bypass the LB on egress via **Direct Server Return (DSR)**. L7 proxies (ALB/Envoy/Nginx) terminate TLS and inspect HTTP paths, headers, and cookies for smart routing.',
      },
      bullets: [
        {
          vi: 'Round-Robin & Least-Conn: RR chỉ tốt khi request nặng đều nhau; **Least-Connections** vượt trội khi thời gian xử lý lệch mạnh (10 ms vs 5 s).',
          en: 'Round-Robin assumes uniform request cost; **Least Connections** adapts cleanly when latencies span 10 ms to 5 s.',
        },
        {
          vi: '**Power of Two Choices (P2C)**: Trong cụm 100 LB phân tán không chia sẻ trạng thái, chọn ngẫu nhiên **2 backend** rồi giao cho máy có ít kết nối/latency hơn! Toán học chứng minh P2C giảm độ lệch hàng đợi tối đa từ `O(log n / log log n)` xuống còn **`O(log log n)`** — gần ngang Least-Conn toàn cục mà tốn `O(1)` bộ nhớ!',
          en: '**Power of Two Choices (P2C)**: Pick **2 random backends** and route to the less-loaded one! Mitzenmacher’s theorem drops worst-case queue skew from `O(log n / log log n)` (pure random) down to **`O(log log n)`** with zero global coordination!',
        },
        {
          vi: 'Consistent Hashing tại tầng LB: Dùng khi backend giữ local cache ấm (vd video chunk cache / shard routing) để khi 1 node rớt chỉ `K/N` request phải nhảy sang node khác.',
          en: 'Consistent Hashing routes identical keys to the same backend to maximize local L1 cache affinity while minimizing churn (`K/N`) on node failures.',
        },
      ],
    },
    {
      heading: {
        vi: 'Tầng Stateless App: Externalize State & Session Redis vs JWT',
        en: 'Stateless App Tier: Externalizing State & Redis Sessions vs JWT',
      },
      explanation: {
        vi: 'Để auto-scale mượt từ 2 lên 200 container, không một node app nào được giữ dữ liệu độc quyền trong RAM hoặc ổ đĩa. Mọi trạng thái gắn với người dùng (session, file upload, rate counter, cron lock) phải chuyển ra dịch vụ ngoài dùng chung.',
        en: 'Autoscaling from 2 to 200 replicas demands interchangeable compute nodes. Any machine-pinned state — login sessions, uploads, rate-limit counters, or cron locks — must be externalized.',
      },
      bullets: [
        {
          vi: 'Redis Opaque Session vs Short-Lived JWT: Session Redis cho phép thu hồi/ban **tức thì** (`DEL sid`) nhưng tốn 1 hop `<1 ms` và đòi Redis HA; JWT (ký RS256/EdDSA, verify qua cached JWKS) tốn `0 hop` nhưng khó thu hồi trước `exp` — giải pháp thực tế là **JWT ngắn (15p) + Refresh Token xoay vòng trong DB/Redis**.',
          en: 'Redis sessions enable **instant revocation** at a `<1 ms` hop cost; standalone JWTs verify locally (`0 hops`) via cached JWKS yet survive until `exp`. Production hybrids pair **15m JWTs with revocable refresh tokens**.',
        },
        {
          vi: 'Upload Media: Tuyệt đối không stream file lớn qua app RAM/disk — cấp **S3 Presigned PUT URL** có giới hạn dung lượng/MIME để client tải thẳng lên Object Storage.',
          en: 'Issue **S3 Presigned PUT URLs** (capped size/content-type) so multi-MB uploads never touch web-server RAM or NICs.',
        },
        {
          vi: 'Tránh Sticky Session (`ip_hash`): IP văn phòng/trường học gom hàng nghìn user sau 1 NAT công cộng làm 1 backend cháy CPU trong khi máy bên cạnh rảnh rỗi.',
          en: 'Sticky `ip_hash` routing skews traffic badly behind corporate/mobile carrier NATs and drops active users whenever a host crashes.',
        },
      ],
    },
    {
      heading: {
        vi: 'Graceful Draining (`SIGTERM`), Health Checks & Sync vs Async',
        en: 'Graceful Draining (`SIGTERM`), Health Checks & Sync vs Async',
      },
      explanation: {
        vi: 'Tắt đột ngột container khi deploy gây lỗi `502 Bad Gateway` vì Load Balancer còn đang gửi request tới IP vừa tắt. Quy trình tắt sạch phối hợp `/readyz`, `preStop` delay và xả kết nối keep-alive giữ deploy hoàn toàn vô hình với người dùng.',
        en: 'Hard-killing pods during deploys triggers `502` bursts because LBs route requests to dying endpoints before deregistration propagates. Coordinating `/readyz`, `preStop` sleep, and keep-alive draining makes deployments invisible.',
      },
      bullets: [
        {
          vi: 'Phân biệt `/healthz` (Liveness: tiến trình có bị deadlock không? — restart pod nếu fail) vs `/readyz` (Readiness: có nhận traffic được không? — chỉ gỡ khỏi LB pool, ĐỪNG ping service phụ dễ gây sập dây chuyền!).',
          en: 'Separate `/healthz` (liveness → restart on deadlock) from `/readyz` (readiness → drop from LB pool; never ping optional downstreams here!).',
        },
        {
          vi: 'Trình tự `SIGTERM` chuẩn (Kubernetes / ALB): `t=0s` đánh fail `/readyz` + chờ `preStop` (5–15s) để kube-proxy/LB cập nhật bảng định tuyến → `t=10s` ngừng nhận socket mới nhưng vẫn xử lý xong request đang bay (drain 20–30s) → `t=30s` đóng DB pool → exit `0`.',
          en: 'Standard `SIGTERM` timeline: `t=0s` flip `/readyz` to `503` + `preStop` sleep (5–15s) while LBs propagate removal → `t=10s` stop accepting new sockets and finish in-flight work → `t=30s` close DB pool and exit `0`.',
        },
        {
          vi: 'Ranh giới Sync vs Async: Giữ trên đường HTTP đồng bộ mọi thứ user phải chờ ngay (auth, thanh toán, giữ ghế); đẩy tác vụ >50 ms chịu trễ được (email, thumbnail, search index, webhook) sang queue để trả `202 Accepted` nhanh.',
          en: 'Keep only user-blocking invariants synchronous (auth, ledger, seat hold); offload >50 ms side effects (email, transcoding, search sync) behind queues returning `202 Accepted`.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tách rõ 2 đường ngay từ đầu sơ đồ HLD: đường **Static/Media** (`Client → CDN → S3`) và đường **Dynamic API** (`Client → L7 LB → App → Cache/DB/Queue`).',
      en: 'Always draw two distinct lanes in your HLD: **Static/Media** (`Client → CDN → S3`) and **Dynamic APIs** (`Client → L7 LB → App → Cache/DB/Queue`).',
    },
    {
      vi: 'Khi có hàng chục node proxy độc lập cùng chia tải, **Power of Two Choices (P2C)** thắng đậm Round-Robin và gần tiệm cận Least-Conn toàn cục.',
      en: 'Across distributed stateless proxies without shared state, **P2C** slashes tail queue skew sharply versus random or round-robin routing.',
    },
    {
      vi: 'Luôn cấu hình `terminationGracePeriodSeconds` lớn hơn `preStop sleep + max request timeout` để deploy rolling không bao giờ cắt ngang đơn hàng.',
      en: 'Keep `terminationGracePeriodSeconds > preStop_sleep + max_handler_timeout` so rolling updates never sever active checkouts.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Thuật toán / Tầng LB', en: 'LB Tier / Algorithm' },
      { vi: 'Độ phức tạp & Skew', en: 'Overhead & Queue Skew' },
      { vi: 'Trường hợp dùng chuẩn', en: 'Best-Fit Workload' },
    ],
    rows: [
      {
        label: 'L4 TCP / NLB (Maglev/DSR)',
        metric: '~0.1 ms · millions rps',
        note: {
          vi: 'Stream video, game UDP, DB proxy; thông lượng cực đại không giải mã TLS.',
          en: 'Video egress, gaming UDP, raw TCP where TLS/HTTP inspection is unneeded.',
        },
      },
      {
        label: 'L7 HTTP / ALB / Envoy',
        metric: '~0.5–2 ms · TLS term',
        note: {
          vi: 'Route theo `/api/*`, verify JWT, rate limit, canary split, gRPC per-RPC LB.',
          en: 'Path/header routing, JWT checks, canary traffic splits, per-RPC gRPC balancing.',
        },
      },
      {
        label: 'Round-Robin / Weighted',
        metric: 'O(1) · High skew if bimodal',
        note: {
          vi: 'Request đều nhau và node đồng cấu hình (hoặc canary 5% / 95% weight).',
          en: 'Uniform cheap handlers or fixed-weight canary rollouts.',
        },
      },
      {
        label: 'Power of Two Choices (P2C)',
        metric: 'O(1) · O(log log n) skew',
        note: {
          vi: 'Mặc định khuyên dùng trong Envoy/Nginx phân tán khi latency biến thiên lớn.',
          en: 'Gold standard for distributed proxies handling mixed-latency requests.',
        },
      },
      {
        label: 'Consistent Hashing',
        metric: 'O(log V) · ~K/N remap',
        note: {
          vi: 'Cụm cache/router cần affinity theo `user_id` hoặc `room_id` để giữ ấm RAM.',
          en: 'Stateful caches or room/shard routers maximizing local RAM hit rates.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Trace hoàn chỉnh: POST /v1/orders (Warm Connection) + SIGTERM Graceful Drain',
        en: 'Full Trace: POST /v1/orders (Warm Connection) + SIGTERM Graceful Drain',
      },
      complexity: 'Warm ~29 ms · Drain ~28 s',
      code: `# === REQUEST LIFECYCLE TRACE (POST /v1/orders warm connection) ===
# 1. Anycast Edge / WAF         ->  8 ms (TLS terminated, DDoS/rate check)
# 2. L7 Load Balancer (P2C)     ->  1 ms (pick healthier of 2 random app pods)
# 3. Stateless App Pod:
#      verify JWT via JWKS      ->  0.3 ms (0 DB calls!)
#      Redis idempotency check  ->  0.6 ms
#      Postgres TX (order+outbx)->  8.5 ms (sync WAL fsync within AZ)
#      SQS email enqueue        ->  3.0 ms (async; worker sends SMTP later)
# 4. Return 201 Created         ->  8.0 ms return leg  (total ~29 ms!)

# === GRACEFUL SHUTDOWN (SIGTERM) ===
# t=0s   SIGTERM received -> set ready=false (/readyz returns 503)
# t=0-10s preStop sleep   -> keep serving while LB removes pod from endpoints
# t=10s  stop accepting new connections; drain in-flight requests (<=20s)
# t=28s  flush telemetry + close DB/Redis pools -> exit(0) (ZERO 502s!)`,
    },
  ],
  pitfalls: [
    {
      vi: 'Cho `/readyz` gọi sâu tới Redis/Stripe/Recommendation → 1 dịch vụ phụ giật 2 giây khiến LB gạch tên **100% app pods** cùng lúc!',
      en: 'Having `/readyz` probe optional downstreams causes a minor dependency blip to mark the entire healthy fleet unready at once.',
    },
    {
      vi: 'Bỏ quên **Origin Shield** trên CDN trước S3/Origin khi phát sóng sự kiện lớn khiến hàng trăm PoP đồng loạt miss và dội bão vào origin.',
      en: 'Omitting an Origin Shield lets hundreds of regional CDN PoPs miss simultaneously and stampede your origin during launches.',
    },
    {
      vi: 'Đặt timeout tại LB nhỏ hơn timeout ở App (hoặc ngược lại) gây request "chạy ma": user đã thấy `504` và bấm retry, trong khi App vẫn âm thầm trừ tiền.',
      en: 'Misaligned timeouts (LB 5s < App 15s) leave orphaned writes committing after clients already got `504` and retried!',
    },
    {
      vi: 'Gom việc nặng 500 ms (resize ảnh, gửi mail) ngay trong luồng HTTP đồng bộ khiến thread pool nghẽn cứng khi đối tác chậm.',
      en: 'Executing slow non-critical side effects synchronously binds worker threads and collapses throughput under minor upstream lag.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f2l-q1',
      question: {
        vi: 'Vì sao **Power of Two Choices (P2C)** lại vượt trội hơn random thuần khi chọn backend từ 100 máy không có bộ điều phối trung tâm?',
        en: 'Why does **Power of Two Choices (P2C)** beat pure random selection across 100 independent stateless proxies?',
      },
      answer: {
        vi: 'Chọn ngẫu nhiên thuần có độ lệch tối đa `O(log n / log log n)`. Chỉ cần lấy mẫu **2 máy** rồi chọn máy rảnh hơn đã ép độ lệch sụp xuống `O(log log n)` mà không tốn đồng bộ toàn cụm.',
        en: 'Sampling just **two** random hosts and picking the lighter one reduces max expected load exponentially from `O(log n / log log n)` to `O(log log n)` with zero shared state.',
      },
    },
    {
      id: 'sd-f2l-q2',
      question: {
        vi: 'Điều gì gây lỗi `502` khi deploy Kubernetes ngay cả khi app code mới không hề có bug?',
        en: 'What causes transient `502` spikes during zero-bug rolling deploys?',
      },
      answer: {
        vi: 'Race condition khi `SIGTERM`: app đóng socket lắng nghe **trước khi** LB/kube-proxy kịp cập nhật danh sách endpoint mới. Cần `preStop` sleep 5–15s sau khi flip `/readyz` sang `503`.',
        en: 'A shutdown race: the container closes its listening socket before LB/kube-proxy stops sending packets. Add a `preStop` delay after marking `/readyz` unhealthy before exiting.',
      },
    },
    {
      id: 'sd-f2l-q3',
      question: {
        vi: 'Khi nào một CDN **Origin Shield** tạo khác biệt sống còn?',
        en: 'When does a CDN **Origin Shield** prevent an origin outage?',
      },
      answer: {
        vi: 'Khi một tài nguyên nóng vừa hết TTL hoặc vừa xuất bản được truy cập đồng loạt từ nhiều lục địa — Origin Shield gom hàng trăm miss ở các PoP biên thành đúng **1 lần kéo dữ liệu** từ origin.',
        en: 'During cold-cache launches or mass TTL expirations across global PoPs — the shield collapses hundreds of edge misses into a single origin fetch.',
      },
    },
    {
      id: 'sd-f2l-q4',
      question: {
        vi: 'Vì sao dùng `Direct Server Return (DSR)` ở tầng L4 rất được chuộng trong hệ thống phát video/CDN?',
        en: 'Why do high-bandwidth streaming stacks favor L4 **Direct Server Return (DSR)**?',
      },
      answer: {
        vi: 'Request HTTP gửi vào nhỏ (~1 KB) nhưng response video trả ra rất lớn (MB/s–Gbps); DSR cho phép backend gửi response thẳng về client qua router, loại bỏ băng thông nút cổ chai trên Load Balancer.',
        en: 'Inbound requests are tiny (~1 KB) while outbound media is huge; DSR routes heavy egress packets directly from backend to client, keeping the LB off the bandwidth bottleneck.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Cloudflare Learning — What Is a CDN?',
      authorOrSource: 'Cloudflare',
      kind: 'docs',
      url: 'https://www.cloudflare.com/learning/cdn/what-is-a-cdn/',
      sectionHint: {
        vi: 'Đọc phần edge PoP, caching static vs dynamic và cách CDN hấp thụ DDoS',
        en: 'Focus on edge PoP topology, cache hit/miss paths, and DDoS absorption',
      },
      whyRead: {
        vi: 'Nắm trọn cơ chế giảm RTT nhờ biên mạng toàn cầu và cách phân tách nội dung tĩnh/động thực chiến.',
        en: 'Clear mental model of edge caching, geographic RTT elimination, and origin protection.',
      },
      estimatedTime: '12 min',
      level: 'core',
    },
    {
      title: 'Cloudflare Learning — What Is Load Balancing?',
      authorOrSource: 'Cloudflare',
      kind: 'docs',
      url: 'https://www.cloudflare.com/learning/performance/what-is-load-balancing/',
      sectionHint: {
        vi: 'So sánh L4 vs L7, health check và thuật toán dynamic load balancing',
        en: 'Compare L4 vs L7 tiers, active health probes, and dynamic balancing algorithms',
      },
      whyRead: {
        vi: 'Làm rõ sự khác biệt giữa định tuyến gói tin tầng 4 và kiểm tra HTTP/TLS tầng 7 kèm failover tự động.',
        en: 'Concrete distinction between L4 forwarding and L7 application-aware routing with automated health failover.',
      },
      estimatedTime: '12 min',
      level: 'core',
    },
    {
      title: 'NGINX Docs — HTTP Load Balancing',
      authorOrSource: 'NGINX',
      kind: 'docs',
      url: 'https://nginx.org/en/docs/http/load_balancing.html',
      sectionHint: {
        vi: 'Đọc `least_conn`, `ip_hash`, `weight`, `max_fails`/`fail_timeout` và keepalive',
        en: 'Read `least_conn`, `ip_hash`, `weight`, passive health checks, and upstream keepalives',
      },
      whyRead: {
        vi: 'Thấy trực tiếp cách cấu hình reverse proxy production xử lý node chậm và loại bỏ node lỗi tạm thời.',
        en: 'Grounds abstract LB concepts in concrete production config directives for weights, failover, and draining.',
      },
      estimatedTime: '15 min',
      level: 'reference',
    },
    {
      title: 'Hello Interview — System Design Core Concepts',
      authorOrSource: 'Hello Interview',
      kind: 'blog',
      url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/core-concepts',
      sectionHint: {
        vi: 'Đọc mục Networking Essentials, API Gateways & Scaling Stateless Services',
        en: 'Read Networking Essentials, API Gateways, and Scaling Stateless Services',
      },
      whyRead: {
        vi: 'Gắn kết lý thuyết CDN, LB và stateless tier thành đúng ngôn ngữ trình bày súc tích trong buổi phỏng vấn 45 phút.',
        en: 'Bridges edge/LB mechanics directly into the concise vocabulary interviewers expect during HLD walkthroughs.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
  ],
  resourceIds: ['sd-cloudflare-cdn', 'sd-cloudflare-lb', 'sd-nginx-lb', 'sd-hello-core-concepts'],
};
