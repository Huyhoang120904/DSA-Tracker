import { defineWeek, type DesignLesson } from '@/content/schema';

export const week05 = defineWeek<DesignLesson>({
  week: 5,
  phase: 1,
  title: {
    vi: 'Mở rộng tầng Stateless',
    en: 'Scaling the Stateless Tier',
  },
  subtitle: {
    vi: 'Bổ sung load balancer L4/L7, CDN, API gateway, autoscaling và đường upload bằng presigned URL.',
    en: 'Add L4/L7 load balancers, CDNs, API gateways, autoscaling, and presigned upload paths.',
  },
  shortLabel: {
    vi: 'Mở rộng tầng Stateless',
    en: 'Scaling the Stateless Tier',
  },
  topicKey: 'Stateless Scaling',
  lessonTopic: 'Scaling the Stateless Tier',
  focusPatterns: ['L4 vs L7 Load Balancing', 'CDN & Cache-Control', 'API Gateway', 'Presigned Upload URLs'],
  prerequisites: [3],
  mindmap: { cx: 220, y: 314 },
  resourceIds: [
    'sd-cloudflare-lb',
    'sd-nginx-lb',
    'sd-cloudflare-cdn',
    'sd-hello-core-concepts',
    'sd-netflix-blog',
    'sd-aws-backoff',
    'sd-primer',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Netflix Open Connect / CDN ở quy mô lớn',
      en: 'Case Study: Netflix Open Connect / CDN at Scale',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Tách control plane (AWS: metadata, auth, gợi ý) khỏi data plane (thiết bị Open Connect đặt ngay trong hạ tầng ISP).',
        en: 'Separates control plane (AWS: metadata, auth, recommendations) from data plane (custom Open Connect Appliances inside ISPs).',
      },
      {
        vi: 'Chủ động đẩy nội dung phổ biến ra edge vào giờ thấp điểm dựa trên dự báo thay vì đợi cache miss lạnh.',
        en: 'Proactively fills edge storage during off-peak hours using popularity forecasts instead of waiting for cold misses.',
      },
      {
        vi: 'Tách file tĩnh/media sang CDN hoặc presigned S3 URL giúp app server giữ stateless và autoscale rẻ tiền.',
        en: 'Offloading static/media traffic via CDN or presigned S3 URLs keeps app servers stateless and cheap to autoscale.',
      },
      {
        vi: 'Dùng origin shield để các cache miss cùng khu vực gộp thành một lần gọi về storage gốc.',
        en: 'Think about origin shielding so regional cache misses do not stampede back to storage.',
      },
    ],
    interviewPrompt: {
      vi: 'Làm thế nào để luồng upload ảnh/video không làm nghẽn băng thông và CPU của tầng app server?',
      en: 'How do you keep a photo or video upload path from saturating your application servers and bandwidth?',
    },
    resourceIds: ['sd-netflix-blog', 'sd-cloudflare-cdn', 'sd-cloudflare-lb'],
  },
  theory: {
    readMinutes: 19,
    diagramKey: 4,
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
        signal: {
          vi: 'Cần mở rộng vượt trần 1 máy chủ hoặc loại bỏ SPOF khi deploy',
          en: 'Scaling beyond one box or removing single-node deploy downtime',
        },
        pattern: 'Stateless Pool + Shared Redis / JWT',
        complexity: 'Linear horizontal scale',
        why: {
          vi: 'Bất kỳ pod nào cũng xử lý được mọi request; crash hoặc rollout không làm rớt đăng nhập người dùng.',
          en: 'Any node handles any request identically; crashes and rolling deploys never drop user sessions.',
        },
      },
      {
        signal: {
          vi: 'Cần định tuyến theo URL/host, chấm dứt TLS, hoặc cân bằng gRPC',
          en: 'Path/host routing, TLS termination, or per-RPC gRPC balancing',
        },
        pattern: 'L7 Load Balancer + `/readyz` Drain',
        complexity: 'L4 front + L7 Envoy/ALB',
        why: {
          vi: 'L4 gánh gói TCP siêu lớn phía trước; L7 hiểu HTTP/HTTP2 để route thông minh và eject pod lỗi.',
          en: 'L4 absorbs massive raw packet scale; L7 inspects HTTP/gRPC for smart routing and health ejection.',
        },
      },
      {
        signal: {
          vi: 'File tĩnh/ảnh/video làm nghẽn băng thông origin và TTFB xa chậm',
          en: 'Static/media egress saturating origin or hurting global TTFB',
        },
        pattern: 'CDN + `Cache-Control` + Content Hash',
        complexity: '90–98% origin offload',
        why: {
          vi: 'Đưa byte ra cạnh người dùng (<30 ms) với chi phí egress rẻ hơn nhiều so với kéo thẳng từ origin/S3.',
          en: 'Serves bytes from edge PoPs (<30 ms) while slashing origin egress by 10×–20×.',
        },
      },
      {
        signal: {
          vi: 'Người dùng upload ảnh/video lớn (5–500 MB) gây nghẽn RAM/NIC app',
          en: 'Large user uploads (5–500 MB) choking app RAM and NICs',
        },
        pattern: 'Presigned URL Direct Upload + Async Queue',
        complexity: 'Control/Data plane split',
        why: {
          vi: 'App chỉ phát JSON URL ký tạm (~500 B); byte nhị phân chảy thẳng từ client → S3 và xử lý nền qua sự kiện S3.',
          en: 'API serves tiny signed JSON while raw bytes stream straight client → S3 and trigger async workers.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Checklist Stateless Tier: Presigned URL + Cache-Control + Health Probes',
        en: 'Stateless Tier Blueprint: Presigned URL + Cache-Control + Probes',
      },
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
            note: {
              vi: 'TCP/UDP raw, giữ IP gốc, chống DDoS',
              en: 'Raw TCP/UDP, preserves client IP, huge scale',
            },
          },
          {
            operation: 'L7 Load Balancer',
            average: '10k–200k RPS',
            worst: 'Higher CPU (TLS)',
            note: {
              vi: 'Path routing, TLS term, retries, gRPC',
              en: 'Path/header routing, TLS, retries, gRPC-aware',
            },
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
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w4-vertical-horizontal-sessions',
      day: 0,
      title: 'Vertical vs horizontal scaling & stateless sessions',
      difficulty: 'Easy',
      pattern: 'Stateless App Tier + Externalized State',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://github.com/donnemartin/system-design-primer',
      referenceSource: 'System Design Primer',
      prompt: {
        vi: 'Một ứng dụng SaaS đang chạy trên 1 server lưu session đăng nhập trong RAM và avatar tải lên ở ổ đĩa cục bộ. Hãy giải thích vì sao thêm server thứ 2 làm hỏng ngay đăng nhập và ảnh đại diện, so sánh scale dọc vs scale ngang, và tái cấu trúc tầng app thành hoàn toàn stateless.',
        en: 'A growing SaaS app runs on one server storing login sessions in local RAM and uploaded avatars on local disk. Explain why adding a second server breaks logins and avatars immediately, compare vertical vs horizontal scaling, and refactor the app tier to be strictly stateless.',
      },
      functionalRequirements: [
        {
          vi: 'So sánh scale dọc (scale-up) vs scale ngang (scale-out) theo giới hạn, chịu lỗi, chi phí và độ phức tạp.',
          en: 'Compare vertical scaling (scale-up) vs horizontal scaling (scale-out) across limits, failover, cost, and complexity.',
        },
        {
          vi: 'Đưa TOÀN BỘ trạng thái cục bộ ra ngoài app: session, file upload, khóa cron job và bộ đếm rate-limit.',
          en: 'Externalize ALL server-local state: session data, local uploaded files, cron locks, and local rate counters.',
        },
        {
          vi: 'So sánh sticky sessions vs session store Redis dùng chung vs JWT ký số stateless.',
          en: 'Compare stateful sticky sessions vs shared Redis sessions vs stateless signed JWTs.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Mọi instance app phải phục vụ được MỌI request giống hệt nhau (thay thế dễ dàng như gia súc, không chăm riêng như thú cưng).',
          en: 'Any app instance must be able to serve ANY user request identically (interchangeable cattle, not pets).',
        },
        {
          vi: 'Không làm người dùng bị văng đăng nhập khi rolling deploy hoặc sập bất ngờ 1 máy.',
          en: 'Zero user logouts during rolling deploys or sudden instance crashes.',
        },
        {
          vi: 'Độ trễ kiểm tra session < 2 ms mỗi request.',
          en: 'Session validation latency < 2 ms per request.',
        },
      ],
      estimation: {
        vi: 'Một máy dọc mạnh chạm trần ~128–192 vCPU / 1–4 TB RAM (và vẫn là điểm lỗi đơn!). Redis session store: 10M session hoạt động × 500 B = 5 GB RAM — dư sức phục vụ 100k lookups/s. JWT (HS256/RS256): ~0.05 ms xác minh CPU, 0 hop mạng, kích thước ~300–600 B.',
        en: 'Single vertical box tops out around ~128–192 vCPU / 1–4 TB RAM (still a single point of failure!). Redis session store: 10M active sessions × 500 B = 5 GB RAM — handles 100k lookups/s easily. JWT (HS256/RS256): ~0.05 ms CPU verify, 0 network hops, ~300–600 B cookie/header.',
      },
      coreEntities: [
        'Session (sessionId -> {userId, role, expiresAt}) in Redis with TTL',
        'JWT (header.payload.signature) — signed, stateless, self-contained token',
        'Media Objects stored in S3/Object Storage (never local `/uploads` disk)',
      ],
      apiSketch: `// BAD (Stateful — breaks on horizontal scale or deploy):
app.sessions[cookieId] = user       // trapped in Server A's RAM!
fs.writeFile("/var/uploads/a.png")  // invisible to Server B!

// GOOD (Stateless Tier):
// 1. Shared Session Store (Redis) — instant server-side revocation
const user = await redis.get("sess:" + sessionId);  // O(1), ~0.5 ms

// 2. OR Signed JWT + short TTL (15m) + Redis-backed Refresh Token
//    Verify signature locally with public key; revoke refresh token on logout.

// 3. Shared Object Storage (S3) + CDN
s3.putObject({ Bucket: "media", Key: "avatars/u42.png" });`,
      highLevelDesign: [
        {
          vi: 'Chuyển session khỏi RAM tiến trình sang cụm Redis dùng chung (hoặc dùng JWT ngắn hạn + refresh token có thể thu hồi).',
          en: 'Move user sessions out of process memory into a shared Redis cluster (or adopt short-lived JWT + revocable refresh tokens).',
        },
        {
          vi: 'Chuyển file upload cục bộ, cache và file tạm sang Object Storage (S3) và Redis chung.',
          en: 'Move local file uploads, caches, and temp artifacts to Object Storage (S3) and shared Redis.',
        },
        {
          vi: 'Chuyển cron job nội bộ sang scheduler ngoài hoặc worker có bầu chọn leader để 10 pod web không gửi 10 email trùng.',
          en: 'Move in-process cron jobs to an external job runner or leader-elected worker so 10 web pods do not send 10 duplicate emails.',
        },
        {
          vi: 'Sau khi stateless hoàn toàn, đặt Load Balancer trước mặt và tự tin mở rộng từ 2 lên 200 pods.',
          en: 'Once stateless, place a Load Balancer in front and scale pods horizontally from 2 to 200 safely.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Sticky sessions vs Redis session store chung vs JWT — nên chọn cách nào?',
            en: 'Sticky sessions vs shared Redis session store vs JWT — which should you pick?',
          },
          answer: {
            vi: 'Sticky sessions (LB ghim user X vào Server A) gây lệch tải, làm mất session khi Server A sập và vướng rolling deploy — tránh dùng trừ ứng dụng cũ/WebSocket stateful. Redis session chung cho phép đăng xuất/thu hồi tức thì, cookie siêu nhẹ, đổi lại 1 hop mạng (~0.5 ms). JWT ngắn hạn (15p) + refresh token bỏ được hop Redis lúc đọc nhưng không thu hồi ngay được token bị lộ cho tới khi hết hạn (trừ khi thêm blacklist — quay lại Redis!).',
            en: 'Sticky sessions (LB routes user X always to Server A) create uneven load, break whenever Server A crashes (instant logout), and complicate rolling deploys — avoid except for rare legacy apps or stateful WebSockets. Shared Redis sessions allow instant server-side logout/revocation and keep cookies tiny, at the cost of 1 fast network hop (~0.5 ms). Short-lived JWTs (15 min) + stored refresh tokens avoid the per-request Redis lookup for reads, but cannot instantly revoke a stolen access token until it expires (unless you add a blacklist — bringing Redis back!).',
          },
        },
        {
          question: {
            vi: 'Tại sao vẫn nên scale dọc một chút trước khi vội vàng chuyển sang microservices/horizontal phức tạp?',
            en: 'Why should teams STILL scale vertically a little before rushing to microservices/horizontal complexity?',
          },
          answer: {
            vi: 'Nâng cấp DB hoặc monolith từ 2 vCPU lên 16 vCPU mất 5 phút không phát sinh bug hệ phân tán. Scale ngang bắt buộc cho tính sẵn sàng cao (tối thiểu 2+ node stateless xuyên AZ), deploy không gián đoạn và vượt trần 1 máy — không phải cái cớ để xé nhỏ sớm 1 app sạch thành 20 services.',
            en: 'Upgrading a DB or monolith from 2 vCPU to 16 vCPU takes 5 minutes with zero distributed-systems bugs. Horizontal scaling is mandatory for high availability (minimum 2+ stateless app nodes across AZs!), zero-downtime deploys, and exceeding single-box ceilings — not as a premature excuse to split a clean app into 20 services.',
          },
        },
      ],
      buildingBlocks: ['bb-load-balancer', 'bb-cache-redis', 'bb-object-storage'],
      hint: {
        vi: 'Quy tắc vàng: tầng web stateless mở rộng ngang cực dễ; đẩy TOÀN BỘ trạng thái xuống Redis, DB và S3.',
        en: 'Rule of thumb: stateless web tier scales horizontally effortlessly; push ALL state down to Redis, DB, and S3.',
      },
      edgeCases: [
        {
          vi: 'Chạy cron job trong từng pod web khiến thu tiền hoặc gửi email lặp N lần khi mở rộng N bản sao',
          en: 'Running an in-process cron job inside every web pod, causing duplicate billing charges or emails when scaled to N replicas',
        },
        {
          vi: 'Nhét dữ liệu nhạy cảm PII vào payload JWT base64 không mã hóa (JWT chỉ được KÝ, KHÔNG được MÃ HÓA!)',
          en: 'Putting sensitive PII inside unencrypted base64 JWT payloads (JWTs are signed, NOT encrypted!)',
        },
        {
          vi: 'Dùng sticky sessions chữa cháy khiến toàn bộ user trên 1 pod bị crash mất giỏ hàng',
          en: 'Using sticky sessions as a shortcut and watching all users on a crashed pod lose their shopping carts',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w4-load-balancers',
      day: 1,
      title: 'Load balancers L4 vs L7, algorithms, health checks',
      difficulty: 'Easy',
      pattern: 'Traffic Distribution & Health Probing',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://www.cloudflare.com/learning/performance/what-is-load-balancing/',
      referenceSource: 'Cloudflare Learning Center',
      prompt: {
        vi: 'So sánh cân bằng tải tầng 4 (Transport) và tầng 7 (Application), đánh giá 5 thuật toán phân phối (Round Robin, Weighted RR, Least Connections, IP Hash, Random/P2C), và thiết kế đúng `/healthz` (liveness) vs `/readyz` (readiness) để rolling deploy không rơi request nào.',
        en: 'Compare Layer 4 (Transport) vs Layer 7 (Application) load balancers, evaluate 5 routing algorithms (Round Robin, Weighted RR, Least Connections, IP Hash, Random/P2C), and design proper `/healthz` (liveness) vs `/readyz` (readiness) checks so rolling deploys drop zero requests.',
      },
      functionalRequirements: [
        {
          vi: 'Phân biệt L4 vs L7 kiểm tra, chấm dứt, định tuyến và cache được những gì.',
          en: 'Distinguish what L4 vs L7 can inspect, terminate, route, and cache.',
        },
        {
          vi: 'Chọn đúng thuật toán cho API đồng nhất, server khác cấu hình, WebSocket dài hạn và gRPC.',
          en: 'Select the right routing algorithm for homogeneous APIs, heterogeneous instances, long-lived WebSockets, and gRPC.',
        },
        {
          vi: 'Tách biệt kiểm tra sống (liveness — restart container?) với sẵn sàng (readiness — gửi tải?) và tắt mềm.',
          en: 'Separate liveness checks (restart container?) from readiness checks (send traffic?) and connection draining.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Bản thân Load Balancer KHÔNG được là điểm lỗi đơn (chạy active-passive / active-active đa AZ).',
          en: 'Load balancer itself must NOT be a single point of failure (active-passive / active-active across AZs).',
        },
        {
          vi: 'Phát hiện và loại node lỗi trong vài giây mà không gây hiệu ứng restart dây chuyền.',
          en: 'Detect and eject dead backends within seconds without causing false-positive cascading restarts.',
        },
        {
          vi: 'Xử lý tắt mềm (`SIGTERM`): rút hết request đang chạy dở trước khi dừng pod.',
          en: 'Handle graceful shutdown (`SIGTERM`): drain in-flight requests before terminating pods.',
        },
      ],
      estimation: {
        vi: 'L4 LB (vd AWS NLB / Maglev): hàng triệu gói/s mỗi node, overhead dưới ms, giữ nguyên IP client. L7 LB (ALB / Nginx / Envoy): chục đến hàng trăm nghìn HTTP RPS tùy chi phí TLS/đọc body. Health check điển hình: chu kỳ 5–10 s, ngưỡng lỗi 2–3 lần → cô lập node hỏng sau 15–30 s.',
        en: 'L4 LB (e.g., AWS NLB / Maglev): millions of packets/s per node, sub-ms overhead, preserves client IP. L7 LB (e.g., ALB / Nginx / Envoy): tens–hundreds of thousands HTTP RPS per node depending on TLS & body inspection. Typical health check: interval 5–10 s, unhealthy threshold 2–3 failures -> bad node ejected in 15–30 s.',
      },
      coreEntities: [
        'L4 Load Balancer (TCP/UDP IP:port forwarding, ultra-fast, blind to URLs/headers)',
        'L7 Load Balancer (TLS termination, HTTP path/header routing, retries, gRPC-aware)',
        'Health Check (Active probe `/readyz` vs Passive outlier detection on 5xx spikes)',
      ],
      apiSketch: `// Classic Two-Tier Cloud LB Setup
Internet -> Anycast DNS -> L4 LB (ECMP / NLB, absorbs DDoS & huge TCP scale)
                        -> L7 LB (Envoy / Nginx / ALB: TLS term, /api vs /ws routing)
                        -> Stateless App Pool

// Kubernetes / LB Probe Separation
GET /healthz  (Liveness)  -> 200 if process event loop is alive (DO NOT check DB!)
GET /readyz   (Readiness) -> 200 if DB/cache pool ready & NOT shutting down

// Nginx upstream example
upstream api_pool {
  least_conn;
  server 10.0.1.10:8080 weight=3 max_fails=3 fail_timeout=15s;
  server 10.0.1.11:8080 weight=1 max_fails=3 fail_timeout=15s;
}`,
      highLevelDesign: [
        {
          vi: 'Đặt L4 LB trước L7 proxies (hoặc trực tiếp cho TCP/UDP, game, database) để hấp thụ tải gói tin khổng lồ.',
          en: 'Use L4 LB in front of L7 proxies (or directly for raw TCP/UDP workloads, games, databases) for massive packet throughput.',
        },
        {
          vi: 'Dùng L7 LB chấm dứt TLS, route theo path/host (`/v1/upload` → cụm upload, `/ws` → cụm socket), gắn trace header và cân bằng từng RPC gRPC.',
          en: 'Use L7 LB to terminate TLS, route by path/host (`/v1/upload` → upload pool, `/ws` → socket pool), inject trace headers, and balance gRPC per-request.',
        },
        {
          vi: 'Chọn `Least Connections` (hoặc Power-of-Two-Choices) thay Round Robin khi thời gian request chênh lệch lớn hoặc giữ kết nối lâu.',
          en: 'Pick `Least Connections` (or Power-of-Two-Choices) over Round Robin whenever request durations vary widely or connections live long.',
        },
        {
          vi: 'Kết hợp probe `/readyz` với tắt mềm SIGTERM (đánh dấu unready, chờ 5 s cho LB cập nhật, xử lý nốt request dở rồi thoát).',
          en: 'Pair active `/readyz` checks with graceful SIGTERM draining (mark unready, wait 5 s for LB sync, finish in-flight requests, exit).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao kiểm tra database bên trong Liveness probe (`/healthz`) lại là nguyên nhân kinh điển gây outage diện rộng?',
            en: 'Why is checking the database inside a Liveness (`/healthz`) probe a notorious production outage trigger?',
          },
          answer: {
            vi: 'Nếu Postgres chập chờn 5 giây khiến `/healthz` lỗi trên mọi pod, orchestrator sẽ restart TẤT CẢ 50 pod đang khỏe mạnh cùng lúc! Khi Postgres hồi lại, 50 pod lạnh đổ ập vào bằng bão kết nối và cache miss, biến sự cố 5 giây thành outage 20 phút. Kiểm tra phụ thuộc DB ở `/readyz` (ngừng gửi tải) — giữ `/healthz` thuần nội bộ tiến trình.',
            en: 'If Postgres suffers a 5-second blip and `/healthz` fails on every app pod, the orchestrator restarts ALL 50 healthy app pods simultaneously! When Postgres recovers, 50 cold-starting pods hammer it with fresh connection storms and cache misses, turning a 5-second glitch into a 20-minute cascading outage. Check dependencies in `/readyz` (stop routing) — keep `/healthz` strictly local to the process.',
          },
        },
        {
          question: {
            vi: 'Tại sao "Power of Two Choices" (P2C) vượt trội hơn Least Connections tuyệt đối trên cụm nhiều L7 proxy?',
            en: 'Why does "Power of Two Choices" (P2C) outperform strict Least Connections in distributed L7 proxies?',
          },
          answer: {
            vi: 'Khi nhiều LB chạy độc lập cùng lúc, biết chính xác Least Connections toàn cục cần đồng bộ trạng thái (hoặc mọi LB đều dồn cùng lúc vào đúng 1 pod rảnh nhất — herd effect). P2C chọn ngẫu nhiên 2 backend khỏe rồi đẩy tới node ít bận hơn, đạt cân bằng gần tối ưu mà không cần giao tiếp giữa các LB.',
            en: 'When multiple independent LB nodes route simultaneously, strict global Least Connections requires shared state (or risks every LB piling onto the same single "least loaded" pod simultaneously — herd effect). P2C picks 2 healthy backends at random and sends traffic to the less busy one, achieving near-optimal balance with zero cross-LB coordination.',
          },
        },
      ],
      buildingBlocks: ['bb-load-balancer', 'bb-api-gateway'],
      hint: {
        vi: 'Không bao giờ kiểm tra DB chung trong Liveness probe, và nhớ đổi từ Round Robin sang Least Connections cho request dài/không đều.',
        en: 'Never check shared DBs inside Liveness probes, and remember to switch from Round Robin to Least Connections for long/variable requests.',
      },
      edgeCases: [
        {
          vi: 'Tắt pod ngay khi nhận `SIGTERM` trước khi LB kịp gỡ IP khỏi pool, sinh bão lỗi `502 Bad Gateway`',
          en: 'Killing a pod immediately on `SIGTERM` before the LB finishes propagating its removal, causing 502 Bad Gateway bursts',
        },
        {
          vi: 'Cấu hình `Round Robin` cho cụm máy cấu hình lệch nhau (máy nhỏ quá tải trong khi máy to rảnh)',
          en: 'Misconfiguring `Round Robin` for heterogeneous instance sizes (small pod gets crushed while large pod idles)',
        },
        {
          vi: 'Mất IP nguồn của client sau L7 proxy (chỉ đọc `X-Forwarded-For` an toàn từ các hop proxy tin cậy)',
          en: 'Losing client source IP behind L7 proxy (must read `X-Forwarded-For` safely from trusted proxy hops only)',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w4-cdn-http-caching',
      day: 2,
      title: 'CDN & HTTP caching headers',
      difficulty: 'Easy',
      pattern: 'Edge Caching & Cache-Control Strategy',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://www.cloudflare.com/learning/cdn/what-is-a-cdn/',
      referenceSource: 'Cloudflare — What is a CDN?',
      prompt: {
        vi: 'Thiết kế header HTTP cache và hành vi CDN cho 4 loại tài nguyên: (1) bundle JS/CSS có mã băm (`app.9f3a1c.js`), (2) ảnh đại diện thi thoảng đổi, (3) JSON danh mục sản phẩm công khai, và (4) số dư tài khoản ngân hàng cần xác thực. So sánh Push vs Pull CDN và cách vô hiệu hóa cache.',
        en: 'Design HTTP caching headers and CDN behavior for four asset types: (1) versioned JS/CSS bundles (`app.9f3a1c.js`), (2) user avatar updated occasionally, (3) public product catalog JSON, and (4) authenticated banking balance response. Compare Push vs Pull CDNs and cache invalidation strategies.',
      },
      functionalRequirements: [
        {
          vi: 'Chọn chính xác header `Cache-Control`, `ETag` và `Vary` cho tài nguyên tĩnh, bán tĩnh, public API và private.',
          en: 'Select exact `Cache-Control`, `ETag`, and `Vary` headers for static, semi-static, public API, and private responses.',
        },
        {
          vi: 'Giải thích đánh đổi giữa Pull CDN (kéo từ origin khi miss) và Push CDN (đẩy sẵn lên biên).',
          en: 'Explain Pull CDN (origin fetch on miss) vs Push CDN (pre-upload) trade-offs.',
        },
        {
          vi: 'Chống lỗi kẹt tài nguyên cũ sau deploy bằng tên file gắn content-hash và xóa cache có mục tiêu.',
          en: 'Prevent stale-asset broken deploys via content-hashed filenames (cache busting) and targeted purges.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Giảm 90%+ băng thông tĩnh/media khỏi origin và kéo TTFB toàn cầu từ ~150 ms xuống < 30 ms.',
          en: 'Offload 90%+ of static/media egress from origin servers and cut global TTFB from ~150 ms to < 30 ms.',
        },
        {
          vi: 'Tuyệt đối không để CDN dùng chung cache dữ liệu riêng tư/xác thực (rò rỉ dữ liệu nghiêm trọng).',
          en: 'Zero risk of caching private/authenticated user responses in a shared CDN edge (catastrophic data leak).',
        },
        {
          vi: 'Tránh thundering herd về origin khi mục phổ biến trên CDN hết hạn (`stale-while-revalidate` / Origin Shield).',
          en: 'Avoid origin thundering herd when a popular CDN entry expires (`stale-while-revalidate` / origin shielding).',
        },
      ],
      estimation: {
        vi: 'Phục vụ 100 GB/giờ ảnh thẳng từ S3/origin 1 vùng: chi phí egress cao + TTFB toàn cầu ~150 ms. Với tỷ lệ trúng CDN 95%: origin chỉ còn gánh 5 GB/giờ (giảm 20×!) và người dùng nhận từ edge PoP cách < 20–30 ms.',
        en: 'Serving 100 GB/hr of images directly from S3/origin in 1 region: high egress cost + ~150 ms global TTFB. With 95% CDN hit ratio: origin only serves 5 GB/hr (20× reduction!) and global users hit an edge PoP < 20–30 ms away.',
      },
      coreEntities: [
        'Browser Cache (private single-user store)',
        'CDN Edge PoP (shared multi-user cache close to end users)',
        'Origin Shield (regional mid-tier cache consolidating misses before hitting S3/API)',
      ],
      apiSketch: `// 1. Immutable content-hashed JS/CSS bundle (never changes at that URL)
Cache-Control: public, max-age=31536000, immutable

// 2. Public product catalog JSON (fast edge hit + graceful background refresh)
Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600
Vary: Accept-Encoding, Accept-Language

// 3. Revalidated user avatar / semi-static file
Cache-Control: public, max-age=3600
ETag: "v4-89ab2c"   // repeat check returns 304 Not Modified (0 body bytes!)

// 4. Private banking balance (NEVER cache on CDN!)
Cache-Control: private, no-store`,
      highLevelDesign: [
        {
          vi: 'Mặc định dùng Pull CDN: edge PoP tự lấy từ Origin/S3 lần miss đầu và giữ theo `s-maxage`; không cần pipeline đẩy phức tạp.',
          en: 'Use Pull CDN by default: edge PoP fetches from Origin/S3 on first miss and caches according to `s-maxage`; zero extra upload pipeline.',
        },
        {
          vi: 'Chỉ dùng Push CDN cho đợt phát hành cực lớn biết trước (bản cập nhật OS, patch game, Netflix Open Connect).',
          en: 'Use Push CDN only for massive, rare, predictable launches (e.g., OS updates, game patches, Netflix Open Connect pre-positioning).',
        },
        {
          vi: 'Gắn hash nội dung vào URL tĩnh (`main.a8c2e1.js`) để cache 1 năm an toàn mà khỏi phải purge thủ công.',
          en: 'Content-hash immutable static URLs (`main.a8c2e1.js`) so you can cache for 1 year with zero manual invalidation.',
        },
        {
          vi: 'Bật Origin Shield / request collapsing để 100 PoP cùng hết hạn chỉ phát sinh 1 lần hỏi origin thay vì 100.',
          en: 'Enable Origin Shield / request collapsing on the CDN so 100 global PoPs expiring simultaneously trigger 1 origin fetch, not 100.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Sự khác biệt giữa `no-cache` và `no-store` là gì — và vì sao nhầm lẫn gây lỗi bảo mật?',
            en: 'What is the difference between `no-cache` and `no-store` — and why does mixing them up cause security bugs?',
          },
          answer: {
            vi: '`no-cache` VẪN cho phép lưu bản sao ở trình duyệt/CDN nhưng bắt buộc kiểm tra lại (`If-None-Match` / `ETag`) với origin trước khi dùng. `no-store` cấm ghi vào BẤT KỲ bộ nhớ đệm hay ổ đĩa nào. Luôn gắn `private, no-store` cho token, PII và số liệu tài chính nhạy cảm.',
            en: '`no-cache` DOES allow storing the response in browser/CDN caches, but forces revalidation (`If-None-Match` / `ETag`) with origin before reuse. `no-store` forbids writing the response to ANY cache or disk whatsoever. Always use `private, no-store` for sensitive auth tokens, PII, and financial data so shared proxies and browsers never persist them.',
          },
        },
        {
          question: {
            vi: 'Tại sao thêm `Vary: User-Agent` hoặc `Vary: Cookie` lại đánh sập tỷ lệ trúng cache CDN?',
            en: 'Why does adding `Vary: User-Agent` or `Vary: Cookie` destroy CDN hit ratios?',
          },
          answer: {
            vi: 'Mỗi giá trị khác nhau của header trong `Vary` tách ra 1 bản cache riêng biệt. Với hàng nghìn chuỗi `User-Agent` hay `Cookie` phiên duy nhất, hit rate tụt từ 95% về gần 0%, biến CDN thành proxy chuyển tiếp đắt đỏ. Chỉ nên `Vary` theo header ít giá trị như `Accept-Encoding` (gzip/br) hoặc `Accept-Language`.',
            en: 'Every distinct value of a `Vary` header fragments the cache key into a separate copy. With thousands of browser `User-Agent` strings or unique session `Cookie` values, hit ratio plunges from 95% to ~0%, turning the CDN into an expensive pass-through proxy. Vary only on low-cardinality headers like `Accept-Encoding` (gzip/br) or `Accept-Language`.',
          },
        },
      ],
      buildingBlocks: ['bb-cdn', 'bb-object-storage', 'bb-load-balancer'],
      hint: {
        vi: 'Gắn hash vào file tĩnh để cache 1 năm `immutable`, dùng `s-maxage` + `stale-while-revalidate` cho public API, và `private, no-store` cho dữ liệu bí mật.',
        en: 'Content-hash static files for 1-year `immutable` caching, use `s-maxage` + `stale-while-revalidate` for public APIs, and `private, no-store` for user secrets.',
      },
      edgeCases: [
        {
          vi: 'Cache luôn `index.html` 1 năm khiến user kẹt mãi ở chunk JS cũ sau khi deploy (luôn để `no-cache` cho entrypoint HTML)',
          en: 'Caching `index.html` for 1 year so users stay stuck on old JS chunk hashes after a deploy (always `no-cache` on HTML entrypoints)',
        },
        {
          vi: 'Rule CDN cấu hình sai lỡ ghi đè `Cache-Control: private` trên API cần xác thực',
          en: 'Accidentally stripping `Cache-Control: private` on authenticated API responses cached by a misconfigured CDN rule',
        },
        {
          vi: 'Thiếu Origin Shield khiến 200+ edge PoP đồng loạt đập vào origin DB khi mục nóng hết hạn',
          en: 'Missing Origin Shield causing 200+ edge PoPs to slam the origin database simultaneously on cache expiry',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w4-reverse-proxy-gateway',
      day: 3,
      title: 'Reverse proxy & API gateway responsibilities',
      difficulty: 'Easy',
      pattern: 'Edge Cross-Cutting Concerns',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://nginx.org/en/docs/http/load_balancing.html',
      referenceSource: 'Nginx Load Balancing Docs',
      prompt: {
        vi: 'Làm rõ phần việc nào thuộc Reverse Proxy (Nginx/HAProxy/Envoy), phần nào thuộc API Gateway (Kong/AWS API GW), và phần nào nằm trong microservices. Thiết kế pipeline xử lý request cho gateway đứng trước 15 services mà không biến nó thành monolith cồng kềnh.',
        en: 'Clarify what belongs in a Reverse Proxy (Nginx/HAProxy/Envoy), an API Gateway (Kong/AWS API GW), and inside application microservices. Design the request pipeline for an edge gateway fronting 15 internal services without letting the gateway turn into a bloated monolith.',
      },
      functionalRequirements: [
        {
          vi: 'Phân tách trách nhiệm Reverse Proxy (TLS, nén, buffering, routing) vs API Gateway (authN, rate limiting, versioning, observability).',
          en: 'Separate concerns across Reverse Proxy (TLS, compression, buffering, routing) vs API Gateway (authN, rate limiting, API versioning, observability).',
        },
        {
          vi: 'Giữ toàn bộ logic nghiệp vụ và truy vấn DB ở BÊN NGOÀI tầng gateway.',
          en: 'Keep domain business logic and heavy DB queries strictly OUT of the gateway layer.',
        },
        {
          vi: 'Lan truyền distributed trace ID (`traceparent`) và claim định danh đã xác thực (`X-User-Id`) an toàn xuống dưới.',
          en: 'Propagate distributed trace IDs (`traceparent`) and verified identity claims (`X-User-Id`) safely downstream.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Ngân sách độ trễ overhead của gateway < 2–5 ms ở p99.',
          en: 'Gateway overhead budget < 2–5 ms per request at p99.',
        },
        {
          vi: 'Xóa sạch mọi header giả `X-User-Id` / `X-Internal-*` từ client ngay tại edge trước khi gắn claim thật.',
          en: 'Strip spoofed external `X-User-Id` / `X-Internal-*` headers at the edge boundary before injecting verified claims.',
        },
        {
          vi: 'Gateway phải stateless, tự scale ngang và không có điểm nghẽn đơn.',
          en: 'Gateway must be stateless, horizontally auto-scaled, and avoid single-point bottlenecks.',
        },
      ],
      estimation: {
        vi: 'Chấm dứt TLS + xác minh chữ ký JWT RS256 + kiểm tra rate-limit Redis + route header cộng thêm khoảng ~1–3 ms p99. Một node Envoy/Nginx 4 vCPU xử lý ~20k–50k RPS với JSON nhẹ.',
        en: 'TLS termination + JWT RS256 verify + Redis rate limit check + header routing adds ~1–3 ms total p99 latency. One 4-vCPU Envoy/Nginx node handles ~20k–50k RPS for lightweight JSON proxying.',
      },
      coreEntities: [
        'Reverse Proxy (edge buffering, TLS termination, gzip/brotli, IP allow/deny, static serving)',
        'API Gateway (routing, authN/JWT verification, rate limiting, quota metering, schema check, CORS)',
        'Internal Microservice (business logic, authZ fine-grained permissions, DB transactions)',
      ],
      apiSketch: `// Request Pipeline inside API Gateway (strictly cross-cutting, < 3 ms)
1. Terminate TLS, enforce body size limit & HTTP timeouts
2. Strip untrusted client headers (X-User-Id, X-Admin, X-Internal-*)
3. Generate/propagate W3C traceparent ID for distributed tracing
4. Rate-limit check (tier quota via Redis/local token bucket) -> 429
5. Verify JWT signature (authN — cached JWKS public keys) -> 401
6. Route to upstream service (/v1/orders -> orders-svc:8080, /v1/users -> users-svc:8080)
7. Upstream performs fine-grained authZ ("does user 42 own order 99?") & business logic`,
      highLevelDesign: [
        {
          vi: 'Chấm dứt TLS và bảo vệ backend khỏi client chậm (slow-loris) bằng buffering ở reverse proxy.',
          en: 'Terminate TLS and protect upstream servers from slow-loris clients via reverse-proxy buffering.',
        },
        {
          vi: 'Gom một chỗ tại API Gateway: authN (xác minh JWT qua JWKS cache), rate limiting, CORS và log truy cập có cấu trúc.',
          en: 'Centralize authN (JWT verification via cached JWKS), rate limiting, CORS, and structured access logs once at the API Gateway.',
        },
        {
          vi: 'Cài timeout và circuit breaker tường minh trên gateway để 1 service treo không chiếm hết thread của proxy.',
          en: 'Enforce explicit upstream timeouts and circuit breakers at the gateway so one slow microservice does not exhaust all proxy threads.',
        },
        {
          vi: 'Tránh phản mẫu "smart gateway": KHÔNG nhét điều phối nhiều service, truy vấn SQL hay biến đổi payload phức tạp vào config gateway.',
          en: 'Avoid "smart gateway" anti-pattern: do NOT put cross-service orchestration, SQL queries, or complex response transformations inside gateway config.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao API Gateway lo xác thực (AuthN) nhưng từng microservice vẫn phải tự phân quyền (AuthZ)?',
            en: 'Why does the API Gateway handle Authentication (authN), while microservices still handle Authorization (authZ)?',
          },
          answer: {
            vi: 'AuthN ("bạn là ai?") chỉ cần chữ ký JWT và khóa công khai JWKS đã cache — stateless, đồng nhất và rẻ khi chạy 1 chỗ ở biên. AuthZ chi tiết ("user 42 có được sửa tài liệu 99 thuộc org 7?") gắn chặt thực thể miền, vai trò và quyền sở hữu trong từng service. Đẩy AuthZ vào gateway bắt nó chọc vào DB mọi service và phải deploy lại mỗi khi có tính năng mới.',
            en: 'AuthN ("who is this user?") only needs the JWT signature and cached JWKS public keys — stateless, uniform, and cheap to enforce once at the edge. Fine-grained AuthZ ("can user 42 edit document 99 in org 7?") depends on domain entities, roles, and ownership rules owned by each microservice. Pushing fine-grained authZ into the gateway forces it to read every service’s database and redeploy on every feature change.',
          },
        },
        {
          question: {
            vi: 'Cơ chế buffering trong reverse proxy bảo vệ app server backend như thế nào?',
            en: 'How does request buffering in a reverse proxy protect backend app servers?',
          },
          answer: {
            vi: 'Client di động mạng 3G yếu có thể mất 10 giây để đẩy body 50 KB hoặc nhận về 1 MB. Nếu thiếu buffering proxy, 1 worker thread đắt tiền của Node/Python/Java bị giữ chặt đủ 10 giây. Nginx/Envoy hứng dần I/O chậm bằng epoll bất đồng bộ, giao trọn gói tin cho app qua LAN trong 1 ms để giải phóng worker ngay, rồi nhỏ giọt response về client chậm.',
            en: 'A mobile client on shaky 3G might take 10 seconds to upload a 50 KB request body or download a 1 MB response. Without a buffering reverse proxy, an expensive Node/Python/Java worker thread sits blocked for 10 full seconds. Nginx/Envoy buffers the slow I/O cheaply using epoll async sockets, delivers the completed request to the app over LAN in 1 ms, frees the app worker immediately, and trickles the response back to the slow client.',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-load-balancer', 'bb-cache-redis'],
      hint: {
        vi: 'Gateway = authN, rate limit, TLS, routing, trace ID. Microservices = authZ, quy tắc nghiệp vụ, dữ liệu. Không bao giờ viết SQL trong gateway.',
        en: 'Gateway = authN, rate limits, TLS, routing, trace IDs. Microservices = authZ, business rules, data. Never put SQL in the gateway.',
      },
      edgeCases: [
        {
          vi: 'Tin nhầm header `X-User-Id` client gửi lên khi gateway quên xóa giá trị gốc (leo thang đặc quyền)',
          en: 'Trusting client-supplied `X-User-Id` when a request bypasses or isn’t stripped by the gateway (privilege escalation)',
        },
        {
          vi: 'Đặt timeout upstream của gateway DÀI HƠN timeout phía client gây xử lý thừa request đã bị bỏ',
          en: 'Setting gateway upstream timeout LONGER than client timeout, causing pointless work on abandoned requests',
        },
        {
          vi: 'Biến gateway thành BFF nguyên khối nơi mọi team đều đẩy plugin Lua/JS hàng tuần dễ gây sập toàn hệ thống',
          en: 'Turning the gateway into a monolithic BFF where every team deploys weekly Lua/JS plugins and risks a global outage',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w4-autoscaling-degradation',
      day: 4,
      title: 'Autoscaling & graceful degradation',
      difficulty: 'Medium',
      pattern: 'Reactive/Predictive Scaling + Load Shedding',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
      referenceSource: 'AWS Builders’ Library',
      prompt: {
        vi: 'Tầng web stateless thương mại điện tử của bạn đối mặt đột biến tải tăng 8× khi mở bán flash sale. Hãy thiết kế chính sách autoscaling (chỉ số, cooldown, warm pool) VÀ luật hạ cấp mềm / load shedding để giữ luồng checkout sống sót trong khi cắt tạm việc không thiết yếu.',
        en: 'Your e-commerce stateless web tier faces a sudden 8× traffic spike during a flash sale announcement. Design autoscaling policies (metrics, cooldowns, warm pools) AND graceful degradation / load-shedding rules to keep checkout alive while shedding non-essential work.',
      },
      functionalRequirements: [
        {
          vi: 'Chọn tín hiệu autoscale phù hợp (CPU, RPS/concurrency, độ sâu queue, p95 latency) kèm quy tắc tăng/giảm an toàn.',
          en: 'Pick appropriate autoscaling signals (CPU, RPS/concurrency, queue depth, p95 latency) and safe scale-up vs scale-down policies.',
        },
        {
          vi: 'Đối phó độ trễ khởi động lạnh (2–5 phút boot VM/pod) bằng dư địa an toàn, pre-warming và scale theo lịch.',
          en: 'Handle cold-start delay (2–5 min VM/pod boot) using over-provisioning headroom, pre-warming, and scheduled scaling.',
        },
        {
          vi: 'Ưu tiên endpoint trọng yếu (checkout, auth) hơn tính năng phụ (gợi ý, analytics) qua load shedding.',
          en: 'Prioritize critical endpoints (checkout, auth) over low-value work (recommendations, analytics) via load shedding.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không bao giờ scale down quá nhanh khi tải dao động mạnh (tránh flapping / thrashing).',
          en: 'Never scale down aggressively during spiky traffic (avoid flapping / thrashing loops).',
        },
        {
          vi: 'Khống chế concurrency xuống tầng dưới để cú tăng 10× ở web không biến thành DDoS đánh sập SQL DB.',
          en: 'Cap downstream concurrency so a 10× web-tier surge does NOT immediately DDoS your relational database.',
        },
        {
          vi: 'Trả nhanh `503 Service Unavailable` hoặc dữ liệu fallback cache khi bão hòa thay vì để treo tới 30 s timeout.',
          en: 'Respond fast with `503 Service Unavailable` or cached fallback when saturated, instead of letting latency climb to 30 s timeouts.',
        },
      ],
      estimation: {
        vi: 'Tải thường: 2,000 RPS trên 10 pods (200 RPS/pod, 40% CPU). Đột biến 8× = 16,000 RPS → cần ~80 pods. Nếu boot container + warm-up mất 90 s, 10 pods cũ phải gánh 1,600 RPS/pod ngay phút đầu — thiếu load shedding hoặc pre-warm, cả 10 pods OOM/crash trước khi pod mới kịp sẵn sàng!',
        en: 'Normal load: 2,000 RPS across 10 pods (200 RPS/pod, 40% CPU). 8× spike = 16,000 RPS -> needs ~80 pods. If container boot + warm-up takes 90 s, 10 pods receive 1,600 RPS each during minute 1 — without load shedding or pre-warmed headroom, all 10 pods OOM/crash before new pods become ready!',
      },
      coreEntities: [
        'HPA / Auto Scaling Group (target metric, min/max replicas, scale-up/down cooldown)',
        'Load Shedder (concurrency limit / priority queue dropping low-priority traffic first)',
        'Feature Flag / Degradation Switch (static fallback, disable personalized recs)',
      ],
      apiSketch: `// Priority Tiers under Flash-Sale Overload
P0 (PROTECT):  POST /v1/checkout, POST /v1/payments, GET /healthz
P1 (DEGRADE):  GET /v1/products/{id} -> serve stale CDN/Redis cache (skip live stock count)
P2 (SHED):     GET /v1/recommendations, POST /v1/analytics -> return cached/empty 200 or 503

// Asymmetric Scaling Policy (fast up, slow down)
scaleUp:   target CPU 60% | step +50% or +10 pods | cooldown 60s
scaleDown: target CPU 35% | step -10%             | stabilizationWindow 300s-600s
minReplicas: scheduled bump BEFORE known sale event!`,
      highLevelDesign: [
        {
          vi: 'Tăng nhanh (bước lớn, cooldown ngắn) và giảm chậm (cửa sổ ổn định 5–10 phút) để chống dao động liên tục.',
          en: 'Scale up fast (large step, short cooldown) and scale down slowly (5–10 min stabilization window) to prevent oscillation.',
        },
        {
          vi: 'Với đột biến biết trước (flash sale, quảng cáo TV, trả lương), đặt lịch pre-warm trước 15–30 phút — autoscale phản ứng luôn chậm hơn cú dựng đứng.',
          en: 'For predictable spikes (flash sales, TV ads, payroll), trigger scheduled pre-warming 15–30 min beforehand — reactive autoscaling is always too slow for instant cliffs.',
        },
        {
          vi: 'Ghép autoscaling với giới hạn concurrency và DB connection pooling (PgBouncer) để thêm pod web không đè nát DB.',
          en: 'Pair autoscaling with concurrency limits and DB connection pooling (PgBouncer) so extra web pods cannot crush the database.',
        },
        {
          vi: 'Đặt công tắc hạ cấp mềm: tự động tắt gọi gợi ý cá nhân hóa/ML đắt tiền và trả mặc định cache khi p99 vượt ngưỡng.',
          en: 'Implement graceful degradation switches: disable expensive personalization/ML calls and return static/cached defaults automatically when p99 crosses threshold.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao autoscale chỉ dựa vào CPU lại thất bại với API thiên I/O hoặc queue worker?',
            en: 'Why does autoscaling on CPU alone fail for I/O-bound web APIs or queue workers?',
          },
          answer: {
            vi: 'API đang kẹt chờ DB hoặc đối tác ngoài chậm có thể chỉ ăn 15% CPU trong khi toàn bộ 200 worker threads đã cạn và p99 vọt lên 10 giây — autoscale CPU không hề kích hoạt! Tương tự, Kafka/SQS consumer cần scale theo độ sâu queue / consumer lag chứ không phải CPU.',
            en: 'An API blocked waiting on slow downstream DB queries or external APIs can sit at 15% CPU while all 200 worker threads are saturated and p99 latency spikes to 10 seconds — CPU autoscaling never fires! Similarly, Kafka/SQS consumers should scale on queue depth / consumer lag (time-to-drain), not CPU.',
          },
        },
        {
          question: {
            vi: 'Vì sao trả `503` nhanh (load shedding) tốt hơn xếp hàng chờ vô hạn?',
            en: 'Why is returning `503` fast (load shedding) better than queuing requests indefinitely?',
          },
          answer: {
            vi: 'Khi request dồn trong queue không giới hạn, thời gian chờ vượt quá timeout client (vd 5 s). Server đốt CPU xử lý cho những user đã bỏ cuộc và bấm F5 (tạo vòng xoáy tử thần retry!). Từ chối nhanh phần vượt ngưỡng bằng `503` (kèm `Retry-After`) giữ queue nông và bảo vệ độ trễ nhanh cho các request được nhận.',
            en: 'When requests pile up in unbounded queues, queue wait time exceeds the client timeout (say 5 s). The server ends up burning CPU completing requests for users who already gave up and hit Refresh (creating a retry death spiral!). Shedding excess low-priority requests immediately with `503` (or `Retry-After`) keeps queue depth shallow and preserves fast latency for the accepted requests.',
          },
        },
      ],
      buildingBlocks: ['bb-load-balancer', 'bb-api-gateway', 'bb-cache-redis', 'bb-message-queue'],
      hint: {
        vi: 'Scale up nhanh, scale down chậm, pre-warm trước sự kiện biết trước, và cắt tải phụ trước khi hàng đợi gây bão retry.',
        en: 'Scale up fast, scale down slow, pre-warm for known events, and shed low-priority traffic before queue delays cause a retry storm.',
      },
      edgeCases: [
        {
          vi: 'Đặt `maxReplicas: 200` trên web pod khi mỗi pod mở 20 kết nối Postgres (4,000 kết nối đánh sập Postgres!)',
          en: 'Setting `maxReplicas: 200` on stateless pods when each pod opens 20 Postgres connections (4,000 connections crash Postgres!)',
        },
        {
          vi: 'Pod JVM/Node mới khởi động bị dội 100% tải tức thì trước khi JIT/connection pool kịp nóng',
          en: 'Cold-start JVM/Node apps getting full traffic instantly before JIT/connection pools warm up',
        },
        {
          vi: 'Client retry lỗi `503` liên tục thiếu jitter làm biến cú spike ngắn thành outage kéo dài',
          en: 'Retrying `503` responses aggressively without jitter, amplifying a brief spike into a sustained outage',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w4-zero-to-millions',
      day: 5,
      title: 'Zero-to-millions architecture evolution',
      difficulty: 'Medium',
      pattern: 'Incremental Bottleneck-Driven Evolution',
      exerciseType: 'drill',
      timeboxMinutes: 35,
      referenceUrl: 'https://github.com/donnemartin/system-design-primer',
      referenceSource: 'System Design Primer',
      prompt: {
        vi: 'Tiến hóa một ứng dụng web đơn lẻ qua 5 cột mốc tăng trưởng: 1 user → 1,000 → 100,000 → 1,000,000 → 10,000,000 users. Ở MỖI mốc, nêu đúng nút thắt vừa vỡ, thành phần tối thiểu thêm vào để giải quyết, và lý do bạn CHƯA thêm nó ở mốc trước.',
        en: 'Evolve a simple single-server web app step by step across five growth stages: 1 user → 1,000 → 100,000 → 1,000,000 → 10,000,000 users. At EACH stage, name the exact bottleneck that just broke, the minimal component you add to fix it, and why you did NOT add it earlier.',
      },
      functionalRequirements: [
        {
          vi: 'Lần qua từng mốc từ 1 máy chủ tới cụm stateless đa AZ + cache + read replica + CDN + async queue + sharding/đa vùng.',
          en: 'Trace each architecture milestone from single box to multi-AZ stateless pool + cache + read replicas + CDN + async queues + sharded/multi-region.',
        },
        {
          vi: 'Gắn mỗi khối xây dựng thêm vào với triệu chứng đo được cụ thể (bão hòa CPU/RAM, read IOPS, egress tĩnh, sập 1 AZ).',
          en: 'Tie every added building block to a measurable symptom (CPU/RAM saturation, read IOPS, static egress, single-AZ outage).',
        },
        {
          vi: 'Giữ mọi bước thật tối giản — chứng minh bạn tránh được over-engineering sớm.',
          en: 'Keep every step minimal — prove you avoid premature over-engineering.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Xóa sạch điểm lỗi đơn ngay khi chạm quy mô sản phẩm/doanh thu (100k+ users).',
          en: 'Zero single points of failure once business reaches revenue/production scale (100k+ users).',
        },
        {
          vi: 'Tách tác vụ nền chậm đủ sớm để giữ p99 web sắc nét dưới tải đột biến.',
          en: 'Decouple slow background work early enough that web p99 stays crisp under bursts.',
        },
        {
          vi: 'Dựa trên số đo (QPS, p99, CPU, replication lag, cache hit %) để kích hoạt mỗi lần nâng cấp.',
          en: 'Use metrics (QPS, p99, CPU, replication lag, cache hit %) to trigger each upgrade.',
        },
      ],
      estimation: {
        vi: '1k users: ~1 QPS (1 VM nhỏ, $20/tháng). 100k users: ~50–100 QPS (tách DB + LB + 2 app nodes). 1M users: ~500–2k QPS (Redis cache + 2–3 read replicas + CDN + S3). 10M users: ~5k–20k QPS (multi-AZ, async queues, DB sharding hoặc kho chuyên biệt, edge/read replica đa vùng).',
        en: '1k users: ~1 QPS (1 small VM, $20/mo). 100k users: ~50–100 QPS (separate DB + LB + 2 app nodes). 1M users: ~500–2k QPS (Redis cache + 2–3 read replicas + CDN + S3). 10M users: ~5k–20k QPS (multi-AZ, async queues, DB sharding or specialized stores, multi-region edge/read replicas).',
      },
      coreEntities: [
        'Stage 1 (Single Box): DNS -> App + DB on 1 VM',
        'Stage 2 (Separate Tiers): App VM + Managed DB + Backups',
        'Stage 3 (Horizontal Stateless + HA): LB -> 2+ App Nodes + Shared Redis Sessions + S3/CDN',
        'Stage 4 (Scale Reads & Async): Read Replicas + Cache-Aside + Message Queue Workers',
        'Stage 5 (Scale Writes & Global): DB Sharding + Multi-AZ/Region + Observability',
      ],
      apiSketch: `// Evolution Cheat-Map (Symptom -> Minimal Fix)
Single box OOM / CPU contention  -> Separate Web Server & DB Server
Single web node outage / deploy  -> Load Balancer + 2+ Stateless Web Nodes
Session/file loss across nodes   -> Shared Redis Sessions + S3 Object Storage
Static bandwidth / global TTFB   -> CDN in front of S3 & static assets
DB reads > 70% CPU (read-heavy)  -> Cache-Aside (Redis) + SQL Read Replicas
Slow API waiting on emails/jobs  -> Message Queue (SQS) + Async Workers
DB write CPU/disk hits ceiling   -> Vertical upgrade first -> Partition/Shard DB`,
      highLevelDesign: [
        {
          vi: 'Khởi đầu đơn giản: 1 app + 1 managed DB có backup tự động. Đừng dựng Kafka và Kubernetes ở Ngày 1.',
          en: 'Start simple: one app + one managed DB with automated backups. Do not invent Kafka and Kubernetes on Day 1.',
        },
        {
          vi: 'Thêm Load Balancer + node stateless thứ 2 xuyên AZ ngay khi downtime hoặc deploy ảnh hưởng khách (tách session sang Redis, file sang S3).',
          en: 'Add Load Balancer + 2nd stateless node across AZs as soon as downtime or deploys matter (externalize sessions to Redis, files to S3).',
        },
        {
          vi: 'Đẩy static/media ra CDN và đọc nóng sang Redis + read replica khi IOPS/độ trễ đọc tăng cao.',
          en: 'Offload static/media to CDN and hot DB reads to Redis + read replicas when read IOPS/latency climb.',
        },
        {
          vi: 'Chuyển việc phụ sang queue, và chỉ đụng tới DB sharding hay đa vùng khi 1 máy primary thật sự chạm trần ghi vật lý.',
          en: 'Move slow non-blocking side effects to queues, then add DB sharding and multi-region only when a single primary genuinely hits physical write limits.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Trong phỏng vấn System Design, nên vẽ Mốc 1 hay nhảy thẳng tới Mốc 5?',
            en: 'In a system design interview, should you draw Stage 1 or jump straight to Stage 5?',
          },
          answer: {
            vi: 'Tuyệt đối không vẽ ngay 1 rừng hộp có Kafka, shard và 3 vùng trước khi kiểm tra số liệu — người phỏng vấn sẽ đánh giá là máy móc (cargo-culting). Bắt đầu từ sơ đồ HLD gọn sạch đáp ứng FR (Client → LB → App → DB + S3), rồi dùng ước lượng tải chứng minh nút thắt NÀO thật sự xuất hiện để thêm cache, replica, queue hay sharding có chủ đích ở Deep Dives.',
            en: 'Never jump straight to a giant box-soup with Kafka, shards, and 3 regions before checking the numbers — interviewers flag that as cargo-culting. Start with the clean high-level flow that satisfies FRs (Client → LB → App → DB + S3), then use your capacity estimation to prove WHICH bottlenecks actually appear at target scale and add caching, replicas, queues, or sharding purposefully in Deep Dives.',
          },
        },
        {
          question: {
            vi: 'Tại sao CDN + Redis thường mua thêm 10× dư địa với 1/10 độ phức tạp so với sharding DB?',
            en: 'Why does adding a CDN + Redis usually buy 10× more headroom for 1/10th the complexity of DB sharding?',
          },
          answer: {
            vi: 'Đa số ứng dụng thiên đọc 10:1 đến 100:1. Sharding DB quan hệ làm gãy join/transaction xuyên shard và đẻ ra bài toán rebalancing rất đau. Hấp thụ 80–95% lượt đọc ở CDN + Redis (phần còn lại scale bằng read replica) giúp trì hoãn sharding ghi nhiều năm mà vẫn giữ trọn ACID SQL.',
            en: 'Most apps are 10:1 to 100:1 read-heavy. Sharding a relational database breaks cross-shard joins/transactions and introduces painful rebalancing. Absorbing 80–95% of reads in CDN + Redis (and scaling remaining reads with replicas) delays write-sharding by years while keeping ACID SQL intact.',
          },
        },
      ],
      buildingBlocks: [
        'bb-load-balancer',
        'bb-cdn',
        'bb-cache-redis',
        'bb-sql-db',
        'bb-object-storage',
        'bb-message-queue',
      ],
      hint: {
        vi: 'Đừng thêm một chiếc hộp nào nếu bạn không gọi tên được chỉ số hay sự cố cụ thể sẽ xảy ra khi thiếu nó.',
        en: 'Never add a box unless you can name the exact metric or failure mode that broke without it.',
      },
      edgeCases: [
        {
          vi: 'Thêm read replica nhưng quên độ trễ nhân bản gây lỗi "vừa sửa hồ sơ xong F5 lại thấy tên cũ"',
          en: 'Adding read replicas and forgetting replication lag breaks "user updates profile and refreshes page, sees old name"',
        },
        {
          vi: 'Mở rộng pod web lên 50 node mà không kiểm soát giới hạn kết nối của 1 DB primary duy nhất',
          en: 'Scaling stateless web servers to 50 nodes without monitoring the single primary DB connection limit',
        },
        {
          vi: 'Shard DB quá sớm trước khi tối ưu index, tuning query, caching và nâng cấp dọc',
          en: 'Sharding the database prematurely before trying proper indexes, query tuning, caching, and vertical upgrade',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w4-photo-sharing-design',
      day: 6,
      title: 'Design a Photo Sharing Service (upload & view path, presigned URLs)',
      difficulty: 'Medium',
      pattern: 'Presigned Direct Upload + Async Processing + CDN View Path',
      exerciseType: 'design',
      timeboxMinutes: 50,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế dịch vụ chia sẻ ảnh có khả năng mở rộng cao (kiểu Imgur / lõi media của Instagram) cho phép tải ảnh lên tối đa 20 MB, tự tạo thumbnail nhiều cỡ (nhỏ/vừa/gốc) và xem toàn cầu độ trễ thấp. Trọng tâm là giữ byte nhị phân NGOÀI tầng app stateless bằng presigned URLs.',
        en: 'Design a scalable Photo Sharing Service (like Imgur / core Instagram media pipeline) where users upload photos up to 20 MB, generate responsive thumbnails (small/medium/original), and view photos globally with low latency. Focus heavily on keeping binary bytes OUT of your stateless app tier using presigned URLs.',
      },
      functionalRequirements: [
        {
          vi: 'Người dùng tải lên ảnh (JPEG/PNG/WebP tới 20 MB) kèm chú thích và chế độ hiển thị (`public` / `unlisted`).',
          en: 'Users upload photos (JPEG/PNG/WebP up to 20 MB) with optional caption and visibility (`public` / `unlisted`).',
        },
        {
          vi: 'Hệ thống tự động kiểm tra, xóa metadata EXIF GPS nhạy cảm và tạo nhiều cỡ thumbnail bất đồng bộ.',
          en: 'System automatically validates, strips EXIF GPS privacy data, and generates multiple thumbnail sizes asynchronously.',
        },
        {
          vi: 'Xem ảnh toàn cầu qua ID ngắn hoặc URL album với tốc độ tải mượt.',
          en: 'Users view photos globally by short ID or album URL with fast progressive loading.',
        },
        {
          vi: 'Chủ sở hữu xóa được ảnh của mình (gỡ metadata + quyền truy cập CDN/object).',
          en: 'Users can delete photos they own (removing metadata + CDN/object access).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Thiên về đọc: tỷ lệ xem/tải lên ~50:1 (10M lượt upload/ngày, 500M lượt xem/ngày).',
          en: 'Read-heavy: ~50:1 view-to-upload ratio (10M uploads/day, 500M photo views/day).',
        },
        {
          vi: 'Độ trễ xem: p99 < 150 ms toàn cầu nhờ edge cache CDN.',
          en: 'View latency: p99 < 150 ms globally via CDN edge caching.',
        },
        {
          vi: 'Độ tin cậy upload: 99.9%+ (bền vững đối tượng 11 số 9 trên S3) và hỗ trợ retry an toàn.',
          en: 'Upload reliability: 99.9%+ durability (99.999999999% object durability via S3) and resumable/retry-safe uploads.',
        },
        {
          vi: 'Không proxy byte ảnh qua server API stateless (bảo vệ RAM, CPU và NIC của tầng app).',
          en: 'Zero binary upload traffic proxied through stateless API servers (protect app RAM, CPU, and NIC).',
        },
      ],
      estimation: {
        vi: 'Upload: 10M/ngày ÷ 10^5 = 100 uploads/s avg (~300 đỉnh). Cỡ gốc trung bình ≈ 2 MB (+ ~500 KB thumbnails = 2.5 MB tổng). Lưu trữ/ngày: 10M × 2.5 MB = 25 TB/ngày → 5 năm ≈ 45.6 PB trên S3! Lượt xem: 500M/ngày ÷ 10^5 = 5,000 views/s avg (~15,000 đỉnh). Băng thông nếu không cache: 5,000 × 500 KB = 2.5 GB/s (20 Gbps) — trúng CDN 95% giảm egress origin xuống chỉ còn 125 MB/s (1 Gbps)!',
        en: 'Uploads: 10M/day ÷ 10^5 = 100 uploads/s avg (~300 peak). Avg compressed original ≈ 2 MB (+ ~500 KB thumbnails = 2.5 MB total). Daily storage: 10M × 2.5 MB = 25 TB/day → 5 yrs ≈ 45.6 PB in S3! Views: 500M/day ÷ 10^5 = 5,000 views/s avg (~15,000 peak). Bandwidth if uncached: 5,000 × 500 KB (avg viewed size) = 2.5 GB/s (20 Gbps) — with 95% CDN hit rate, origin egress drops to 125 MB/s (1 Gbps)!',
      },
      coreEntities: [
        'Photo (photoId: PK, ownerId, caption, status: PENDING|PROCESSING|READY|FAILED, visibility, originalKey, variantsJson, createdAt)',
        'UploadIntent (objectKey, contentType, maxBytes, expiresAt) — enforced inside presigned policy',
      ],
      apiSketch: `// Step 1: Request Presigned Upload URL (tiny JSON request to API tier)
POST /v1/photos/upload-url
Body: { "filename": "sunset.jpg", "contentType": "image/jpeg", "sizeBytes": 2400000 }
201 Created -> {
  "photoId": "ph_7k2Qx",
  "uploadUrl": "https://s3.amazonaws.com/uploads/ph_7k2Qx?X-Amz-Signature=...",
  "expiresInSeconds": 300
}

// Step 2: Client uploads binary DIRECTLY to S3 (bypasses app servers!)
PUT <uploadUrl>  (Content-Type: image/jpeg, Content-Length: 2400000)
200 OK

// Step 3: S3 Event Notification -> Queue -> Resize Worker -> DB status = READY
// Step 4: View Path (returns CDN URLs, NEVER raw S3 private URLs)
GET /v1/photos/{photoId}
200 OK -> {
  "status": "READY",
  "urls": { "thumb": "https://cdn.app.io/ph/7k2Qx_sm.webp", "full": "https://cdn.app.io/ph/7k2Qx_lg.webp" }
}`,
      highLevelDesign: [
        {
          vi: 'Luồng Upload (tách Control Plane vs Data Plane): client gọi Photo API xin **presigned URL** ngắn hạn của S3 (xác thực quyền, quota, MIME, trần byte) và tạo dòng DB ở trạng thái `PENDING`.',
          en: 'Upload Path (Control Plane vs Data Plane split): Client calls stateless Photo API for a short-lived S3 **presigned URL** (validates auth, quota, MIME type, max byte size) and creates a `PENDING` DB row.',
        },
        {
          vi: 'Upload nhị phân trực tiếp: client đẩy thẳng file 2–20 MB lên S3 staging bucket — API server stateless KHÔNG bao giờ giữ đệm ảnh megabyte nào.',
          en: 'Direct Binary Upload: Client streams the 2–20 MB file straight to S3 staging bucket — stateless API servers NEVER buffer megabytes of image bytes, keeping RAM/NIC lean and cheap.',
        },
        {
          vi: 'Pipeline xử lý nền: S3 phát sự kiện `ObjectCreated` vào Message Queue (SQS/Kafka). Image Workers kéo job idempotent, kiểm tra magic bytes thật, xóa EXIF GPS, xuất bản WebP/JPEG (150px, 720px, 1920px), lưu vào bucket public và đổi trạng thái DB sang `READY`.',
          en: 'Async Processing Pipeline: S3 emits an `ObjectCreated` event into a Message Queue (SQS/Kafka). Stateless Image Workers pull jobs idempotently, validate magic bytes, strip EXIF GPS metadata, transcode WebP/JPEG variants (150px, 720px, 1920px), upload variants to public S3 bucket, and mark DB row `READY`.',
        },
        {
          vi: 'Luồng Xem: client lấy metadata (trúng Redis cache); API trả URL **CDN bất biến** (`cdn.app.io/ph/{id}_lg.webp`) kèm `Cache-Control: public, max-age=31536000, immutable`. Trình duyệt kéo byte từ PoP CDN gần nhất (<30 ms).',
          en: 'View Path: Client requests photo metadata (cached in Redis); API returns immutable **CDN URLs** (`cdn.app.io/ph/{id}_lg.webp`) with `Cache-Control: public, max-age=31536000, immutable`. Browser downloads bytes from the nearest CDN edge PoP (<30 ms).',
        },
        {
          vi: 'Ảnh riêng tư/đã xóa: dùng CDN Signed URLs/Cookies ngắn hạn cho album riêng tư; khi xóa thì bỏ dòng DB, xếp lịch xóa S3 và gọi CDN purge (hoặc chờ TTL signed URL ngắn).',
          en: 'Private/Deleted Photos: for private albums use short-lived CDN Signed URLs/Cookies; for deletes remove DB row, enqueue S3 delete, and trigger CDN purge (or rely on short signed-URL TTL).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao presigned URL vượt trội hơn hẳn việc đẩy ảnh 20 MB xuyên qua server API stateless?',
            en: 'Why are presigned URLs so much better than uploading 20 MB photos through your stateless Node/Go/Python API servers?',
          },
          answer: {
            vi: 'Proxy qua API nhân đôi băng thông (client → API → S3), khóa chặt worker thread/RAM nhiều giây mỗi lượt upload 3G chậm, ép autoscale đội lớn khi spike và phơi tầng API trước tấn công slow-loris. Presigned URL đẩy trọn data plane sang hạ tầng S3 toàn cầu trong khi API chỉ xử lý JSON control plane ~500 B. Đánh đổi: phải kiểm tra an toàn file (magic bytes, malware, kích thước thật) bất đồng bộ sau khi S3 nhận xong trước khi công khai.',
            en: 'Proxying uploads through API servers doubles network bandwidth (client → API → S3), ties up worker threads/memory for seconds per slow mobile upload, requires giant autoscaling fleets during spikes, and exposes your API tier to slow-loris attacks. Presigned URLs push the entire data plane onto S3’s globally scaled ingress while your API handles only tiny ~500 B control-plane JSON calls. Trade-off: you must validate file integrity (real magic bytes, malware, size) asynchronously after S3 receives the object before publishing it.',
          },
        },
        {
          question: {
            vi: 'Chuyện gì xảy ra nếu client xin presigned URL, upload xong lên S3 rồi sập app trước khi gọi API "confirm"?',
            en: 'What happens if a client requests a presigned URL, uploads to S3, and then crashes before calling "confirm"?',
          },
          answer: {
            vi: 'Đừng tin callback từ client làm nguồn kích hoạt duy nhất! Hãy kích hoạt pipeline resize thẳng từ **S3 ObjectCreated event notification** đổ vào queue — kể cả khi user tắt nguồn ngay giây byte cuối chạm S3, thumbnail vẫn được tạo và ảnh chuyển `READY`. Ngược lại, nếu client upload dở rồi bỏ, S3 lifecycle rule tự xóa object `PENDING` rác sau 24 giờ.',
            en: 'Never trust the client solely for the completion callback! Drive processing directly from **S3 ObjectCreated event notifications** sent straight to the queue — even if the user closes their phone the instant the last byte hits S3, thumbnails still generate and the photo transitions to `READY`. Conversely, if the client never finishes uploading, an S3 lifecycle rule automatically purges abandoned `PENDING` staging uploads after 24 hours.',
          },
        },
        {
          question: {
            vi: 'So sánh sinh thumbnail sẵn (eager lúc upload) vs resize theo yêu cầu (lazy lúc xem lần đầu qua CDN).',
            en: 'Compare eager thumbnail generation (at upload) vs lazy on-demand resizing (first view via CDN).',
          },
          answer: {
            vi: 'Eager tạo trước 3 cỡ chuẩn (`thumb`, `medium`, `large`) một lần ở nền giúp MỌI người xem trúng CDN ngay, đổi lại tốn thêm ~25% dung lượng cho ảnh không ai xem. Lazy resize (vd Cloudflare Images / imgproxy) tiết kiệm dung lượng cho cỡ hiếm, nhưng có rủi ro độ trễ lạnh và bão CPU trên ảnh viral nếu thiếu cache. Kết hợp eager cho 2–3 cỡ cốt lõi + lazy cho tỷ lệ lạ là điểm cân bằng đẹp nhất.',
            en: 'Eager generation predicts the 3 standard sizes (`thumb`, `medium`, `large`) once in background workers so EVERY viewer gets instant CDN hits, at the cost of extra storage (~25% more) for photos that are never viewed. Lazy resizing (e.g., Cloudflare Images / imgproxy) saves storage for rare sizes, but risks slow cold-start latency and CPU stampedes on viral uploads unless cached aggressively. Eager for the 2–3 core sizes + lazy for exotic aspect ratios is the sweet spot.',
          },
        },
      ],
      buildingBlocks: [
        'bb-load-balancer',
        'bb-api-gateway',
        'bb-object-storage',
        'bb-cdn',
        'bb-message-queue',
        'bb-sql-db',
        'bb-cache-redis',
      ],
      hint: {
        vi: 'Tách control plane (JSON presigned URL + metadata) khỏi data plane (upload thẳng client → S3, tải CDN → client), và kích hoạt resize bằng sự kiện S3.',
        en: 'Separate control plane (tiny JSON presigned URL + metadata) from data plane (direct client → S3 upload, CDN → client download), and trigger resizing from S3 events.',
      },
      edgeCases: [
        {
          vi: 'Tin vào đuôi file `.jpg` lúc cấp presigned URL mà không kiểm tra magic bytes thật ở worker nền (rủi ro malware/polyglot)',
          en: 'Trusting the file extension `.jpg` in the presigned request without inspecting real magic bytes in the async worker (polyglot/malware upload risk)',
        },
        {
          vi: 'Quên xóa thẻ GPS EXIF trên ảnh công khai khiến vô tình lộ địa chỉ nhà người dùng',
          en: 'Forgetting to strip EXIF GPS tags from public photos, accidentally leaking users’ home addresses',
        },
        {
          vi: 'Ảnh riêng tư đã xóa nhưng vẫn nằm cache CDN vô thời hạn (dùng signed URL ngắn hạn hoặc invalidation rõ ràng)',
          en: 'Leaving deleted private photos cached indefinitely at CDN edge nodes (issue short-TTL signed URLs or explicit invalidation)',
        },
      ],
    },
  ],
});
