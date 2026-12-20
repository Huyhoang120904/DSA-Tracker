import { defineWeek, type DesignLesson } from '@/content/schema';

export const week03 = defineWeek<DesignLesson>({
  week: 3,
  phase: 1,
  title: {
    vi: 'Mạng & Thiết kế API',
    en: 'Networking & API Design',
  },
  subtitle: {
    vi: 'Thiết kế contract REST/gRPC sạch, pagination, idempotency và giao thức real-time.',
    en: 'Model clean REST/gRPC contracts, pagination, idempotency, and real-time transports.',
  },
  shortLabel: {
    vi: 'Mạng & Thiết kế API',
    en: 'Networking & API Design',
  },
  topicKey: 'Networking & APIs',
  lessonTopic: 'Networking & API Design',
  focusPatterns: ['Cursor Pagination', 'Idempotency Keys', 'Protocol Selection', 'Real-time Transport'],
  prerequisites: [2],
  mindmap: { cx: 220, y: 222 },
  resourceIds: [
    'sd-mdn-http',
    'sd-google-api-design',
    'sd-grpc-intro',
    'sd-mdn-websockets',
    'sd-mdn-sse',
    'sd-stripe-idempotency',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Idempotency Keys tại Stripe',
      en: 'Case Study: Stripe Idempotency Keys',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Client tự sinh Idempotency-Key (UUID) duy nhất cho mỗi thao tác ghi và retry an toàn khi bị timeout mạng.',
        en: 'Clients generate a unique Idempotency-Key (UUID) per logical mutation and safely retry on network timeouts.',
      },
      {
        vi: 'Server lưu key, fingerprint request và response trong transaction ACID cùng ranh giới với thay đổi dữ liệu.',
        en: 'Server stores the key, request fingerprint, and cached response in an ACID table inside the same boundary as the state change.',
      },
      {
        vi: 'Nếu retry tới khi request đầu đang xử lý, trả 409 Conflict hoặc chờ; nếu xong rồi, replay đúng response đã lưu.',
        en: 'If a retry arrives while the first request is in-flight, reject with 409 Conflict or wait; once complete, replay the exact saved response.',
      },
      {
        vi: 'Đặt thời hạn TTL cho key (ví dụ 24 giờ) và từ chối tái sử dụng key cũ cho payload khác nhau.',
        en: 'Expire keys after a bounded window (e.g., 24 hours) and never let keys with mismatched payloads reuse an earlier result.',
      },
    ],
    interviewPrompt: {
      vi: 'Làm sao đảm bảo user chỉ bị trừ tiền đúng một lần khi mobile client bị timeout và retry POST /payments?',
      en: 'How do you guarantee a user is charged exactly once when their mobile client times out and retries POST /payments?',
    },
    resourceIds: ['sd-stripe-idempotency', 'sd-google-api-design'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 2,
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
        signal: {
          vi: 'API công khai cho web/mobile/partner, cần cache HTTP/CDN tốt',
          en: 'Public web/mobile/partner API needing CDN/HTTP caching',
        },
        pattern: 'REST + OpenAPI + Cursor Pagination',
        complexity: 'Stateless, cache-friendly',
        why: {
          vi: 'Mọi trình duyệt, curl, CDN đều hiểu sẵn HTTP verbs, status codes, `ETag` và `Cache-Control`.',
          en: 'Universal tooling with native HTTP verbs, status codes, `ETag`, and CDN `Cache-Control` support.',
        },
      },
      {
        signal: {
          vi: 'Giao tiếp nội bộ tốc độ cao giữa các microservices',
          en: 'Low-latency internal service-to-service RPC',
        },
        pattern: 'gRPC (Protobuf over HTTP/2)',
        complexity: 'Binary, ~6× smaller',
        why: {
          vi: 'Schema chặt chẽ sinh code tự động, gói tin nhị phân nhỏ gọn, hỗ trợ streaming hai chiều.',
          en: 'Strictly typed codegen schemas, compact binary framing, and built-in bi-directional streaming.',
        },
      },
      {
        signal: {
          vi: 'Màn hình mobile phức tạp cần gom dữ liệu từ nhiều dịch vụ',
          en: 'Complex mobile UI aggregating data from multiple services',
        },
        pattern: 'GraphQL / BFF Gateway',
        complexity: '1 RTT, watch N+1',
        why: {
          vi: 'Tránh over-fetching và waterfall nhiều request trên mạng di động yếu (cần DataLoader + giới hạn độ sâu).',
          en: 'Eliminates over-fetching and round-trip waterfalls on cellular links (guard with DataLoader + depth caps).',
        },
      },
      {
        signal: {
          vi: 'Thao tác ghi nhạy cảm (thanh toán, đặt vé) có nguy cơ timeout mạng',
          en: 'Mutating writes (payments, bookings) subject to network retries',
        },
        pattern: 'Idempotency-Key + Tape Replay',
        complexity: 'Safe at-least-once retry',
        why: {
          vi: 'Client gửi lại cùng UUID khi rớt mạng mà không bao giờ bị trừ tiền hoặc tạo đơn hai lần.',
          en: 'Lets clients safely retry ambiguous timeouts without double-charging or creating duplicate orders.',
        },
      },
      {
        signal: {
          vi: 'Đẩy cập nhật một chiều Server → Client (live comments, AI stream)',
          en: 'One-way Server → Client updates (live comments, LLM streams)',
        },
        pattern: 'SSE (`text/event-stream`)',
        complexity: 'HTTP/2 mux, auto-reconnect',
        why: {
          vi: 'Đơn giản hơn WebSocket rất nhiều, đi xuyên proxy/firewall mượt và hỗ trợ tự nối lại bằng `Last-Event-ID`.',
          en: 'Far simpler than WebSockets, proxy-friendly over HTTP/2, with built-in `Last-Event-ID` reconnect.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Mẫu API an toàn: Cursor Pagination + Idempotency + Rate-Limit Headers',
        en: 'Hardened API Template: Cursor + Idempotency + Rate-Limit Headers',
      },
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
            note: {
              vi: 'Public API, dễ debug bằng curl',
              en: 'Public APIs, native caching, easy debugging',
            },
          },
          {
            operation: 'gRPC (Protobuf)',
            average: 'Binary (~6× smaller)',
            worst: 'L7 LB required',
            note: {
              vi: 'Internal RPC, bi-di streaming, strict schema',
              en: 'Internal RPC, streaming, strict codegen',
            },
          },
          {
            operation: 'GraphQL',
            average: 'Exact JSON fields',
            worst: 'No HTTP GET cache',
            note: {
              vi: 'Mobile BFF aggregation, cần chặn N+1/depth',
              en: 'Mobile BFF reads; guard N+1 and depth',
            },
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
            note: {
              vi: 'Đơn giản nhất; hợp job thưa >10–30 s',
              en: 'Simplest; fits infrequent checks >10–30 s',
            },
          },
          {
            operation: 'Long Polling',
            average: 'Held HTTP GET',
            worst: 'Conn churn under load',
            note: {
              vi: 'Fallback khi proxy chặn WS/SSE',
              en: 'Fallback for restrictive proxies',
            },
          },
          {
            operation: 'SSE',
            average: '1-way HTTP/2 mux',
            worst: 'Text only (UTF-8)',
            note: {
              vi: 'Live comments, ticker, LLM tokens, `Last-Event-ID`',
              en: 'Live feeds, tickers, LLM streams, auto-reconnect',
            },
          },
          {
            operation: 'WebSocket',
            average: '2-way full duplex',
            worst: 'Stateful upgrade/ops',
            note: {
              vi: 'Chat, multiplayer game, binary framing',
              en: 'Chat, games, collaborative editing, binary',
            },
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
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w2-request-lifecycle',
      day: 0,
      title: 'Request lifecycle: DNS→TCP→TLS→HTTP',
      difficulty: 'Easy',
      pattern: 'Layered Network Request Path',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
      referenceSource: 'MDN Web Docs — HTTP',
      prompt: {
        vi: 'Lần theo mọi bước từ lúc người dùng bấm Enter ở `https://api.example.com/v1/feed` đến khi JSON hiển thị. Định lượng số RTT cho kết nối lạnh DNS+TCP+TLS 1.3+HTTP/2 so với kết nối keep-alive ấm, và giải thích nơi HTTP/3 (QUIC) xóa bỏ head-of-line blocking.',
        en: 'Trace what happens from the moment a user presses Enter on `https://api.example.com/v1/feed` until the JSON renders. Quantify round-trip times (RTTs) for cold DNS+TCP+TLS 1.3+HTTP/2 vs warm keep-alive connections, and explain where HTTP/3 (QUIC) eliminates head-of-line blocking.',
      },
      functionalRequirements: [
        {
          vi: 'Đi từng bước: Browser cache → phân giải DNS → bắt tay TCP 3 bước → TLS 1.3 → HTTP request/response.',
          en: 'Walk step-by-step through Browser cache → DNS resolution → TCP 3-way handshake → TLS 1.3 handshake → HTTP request/response.',
        },
        {
          vi: 'Tính độ trễ RTT của kết nối HTTPS lạnh so với kết nối HTTP/2 hoặc HTTP/3 tái sử dụng.',
          en: 'Calculate RTT overhead for a cold HTTPS connection vs a reused HTTP/2 or HTTP/3 connection.',
        },
        {
          vi: 'Chỉ ra nơi DNS caching, CDN Anycast, TLS termination và connection pooling cắt giảm độ trễ.',
          en: 'Explain where DNS caching, CDN Anycast, TLS termination, and connection pooling cut latency.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Thiết lập kết nối lạnh tốn thêm 2–3+ RTT trước khi byte dữ liệu đầu tiên được gửi đi.',
          en: 'Cold connection setup adds 2–3+ RTTs before the first byte of application data travels.',
        },
        {
          vi: 'Với TLS 1.3 + keep-alive, độ trễ ổn định xấp xỉ 1 RTT + thời gian xử lý server.',
          en: 'With TLS 1.3 + TCP Fast Open or keep-alive, steady-state API latency approaches 1 RTT + server processing.',
        },
        {
          vi: 'DNS TTL dài giúp tra nhanh nhưng làm chậm failover IP khẩn cấp (thường đặt 60–300 s cho API).',
          en: 'Long DNS TTL speeds lookups but slows emergency IP failover (typically 60–300 s for APIs).',
        },
      ],
      estimation: {
        vi: 'Giả sử 1 RTT = 40 ms (client ↔ edge gần). DNS lạnh (chưa cache): ~20–100 ms. TCP handshake: 1 RTT (40 ms). TLS 1.3: 1 RTT (40 ms; so với TLS 1.2 = 2 RTT / 80 ms). HTTP GET: 1 RTT (40 ms). Tổng kết nối lạnh ≈ 140–220 ms. Kết nối keep-alive ấm ≈ 40 ms + 5 ms xử lý = ~45 ms!',
        en: 'Assume single RTT = 40 ms (client ↔ nearby edge). DNS cold lookup (uncached recursive): ~20–100 ms. TCP handshake (SYN, SYN-ACK, ACK): 1 RTT (40 ms). TLS 1.3 handshake: 1 RTT (40 ms; vs TLS 1.2 = 2 RTT / 80 ms). HTTP GET: 1 RTT (40 ms). Cold total ≈ 140–220 ms. Warm keep-alive total ≈ 40 ms + server time (5 ms) = ~45 ms!',
      },
      coreEntities: [
        'DNS Record (A / AAAA / CNAME) with TTL governing cache freshness',
        'TCP Socket / TLS Session (resumption ticket, cipher suite, SNI, ALPN)',
        'HTTP Stream (multiplexed over HTTP/2 TCP or HTTP/3 QUIC/UDP)',
      ],
      apiSketch: `// Cold HTTPS Connect (TLS 1.3 over TCP) — RTT Timeline
t=0   : DNS lookup -> api.example.com -> 203.0.113.10 (cached? 0 ms; cold? 20-100 ms)
t=1RTT: TCP SYN -> SYN-ACK -> ACK (connection established)
t=2RTT: TLS 1.3 ClientHello (+key_share) -> ServerHello + Cert + Finished (encrypted!)
t=3RTT: HTTP/2 GET /v1/feed -> 200 OK (response bytes arrive)

// HTTP/1.1 vs HTTP/2 vs HTTP/3
HTTP/1.1: 1 req/conn (browsers open ~6 parallel TCP conns), text headers, HOL blocking
HTTP/2  : multiplexed streams on 1 TCP conn, HPACK header compression, STILL TCP HOL blocking
HTTP/3  : QUIC over UDP, TLS 1.3 built-in (1-RTT/0-RTT), NO cross-stream HOL blocking`,
      highLevelDesign: [
        {
          vi: 'Trình duyệt kiểm tra DNS cache nội bộ/OS rồi hỏi recursive resolver (Root → TLD → Authoritative) tuân thủ TTL.',
          en: 'Browser checks local/OS DNS cache, then asks ISP/recursive resolver (Root → TLD → Authoritative nameserver) respecting TTL.',
        },
        {
          vi: 'Bắt tay TCP 3 bước đảm bảo truyền byte tin cậy; TLS 1.3 thiết lập mã hóa trong 1 RTT (0-RTT khi resume).',
          en: 'TCP 3-way handshake establishes reliable ordered byte delivery; TLS 1.3 negotiates encryption in 1 RTT (0-RTT with session resumption).',
        },
        {
          vi: 'Request tới CDN/Edge (thường qua Anycast IP) chấm dứt TLS ngay gần người dùng, giảm RTT bắt tay từ 150 ms còn ~15 ms.',
          en: 'Request reaches CDN/Edge (often via Anycast IP) which terminates TLS close to the user, reducing handshake RTT from 150 ms to ~15 ms.',
        },
        {
          vi: 'Edge chuyển tiếp qua kết nối pool ấm (HTTP/2 hoặc mTLS nội bộ) tới API gateway/LB và app server.',
          en: 'Edge forwards over a warm pooled backend connection (HTTP/2 or internal mTLS) to the API gateway/load balancer and app servers.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao HTTP/2 vẫn bị Head-of-Line (HOL) blocking còn HTTP/3 khắc phục được?',
            en: 'Why does HTTP/2 still suffer from Head-of-Line (HOL) blocking while HTTP/3 fixes it?',
          },
          answer: {
            vi: 'HTTP/2 giải quyết HOL cấp ứng dụng bằng cách dồn nhiều stream logic trên 1 kết nối TCP. Nhưng TCP bắt buộc giao byte theo đúng thứ tự toàn socket: rớt 1 gói tin của Stream A trên Wi-Fi yếu là kernel chặn đứng TẤT CẢ stream (B, C, D) chờ truyền lại. HTTP/3 thay TCP bằng QUIC trên UDP để mỗi stream có thứ tự độc lập — mất gói chỉ dừng đúng stream đó.',
            en: 'HTTP/2 solves application-level HOL blocking by multiplexing many logical streams over one TCP connection. However, TCP guarantees strict in-order byte delivery across the whole socket. If a single packet from Stream A is dropped on lossy mobile Wi-Fi, the OS kernel stalls ALL streams (B, C, D) until A is retransmitted. HTTP/3 replaces TCP with QUIC over UDP, making each stream independently ordered so packet loss only pauses the affected stream.',
          },
        },
        {
          question: {
            vi: 'Đánh đổi giữa DNS TTL dài và ngắn là gì?',
            en: 'What is the trade-off between long vs short DNS TTLs?',
          },
          answer: {
            vi: 'TTL dài (1–24 giờ) giảm tải DNS và tiết kiệm độ trễ cho khách quay lại. TTL ngắn (30–60 s) giúp chuyển hướng traffic nhanh khi sự cố vùng hoặc di chuyển server. Thực tế nhiều API giữ TTL ngắn (60 s) kết hợp Anycast/BGP failover để phục hồi tức thì (<5 s).',
            en: 'Long TTLs (1–24 hours) lower DNS query load and avoid DNS lookup latency for repeat clients. Short TTLs (30–60 s) let operators reroute traffic quickly during a regional outage or migration. Trade-off: many APIs use short TTL (60 s) at the DNS layer while relying on Anycast/L4 BGP failover for instant (<5 s) recovery.',
          },
        },
      ],
      buildingBlocks: ['bb-cdn', 'bb-load-balancer', 'bb-api-gateway'],
      hint: {
        vi: 'Đếm số RTT từ người dùng tới điểm chấm dứt TLS: đưa TLS termination ra CDN edge gần nhất sẽ cắt độ trễ bắt tay rõ rệt.',
        en: 'Count RTTs from the user to the TLS terminator: moving TLS termination to a nearby CDN edge cuts handshake latency dramatically.',
      },
      edgeCases: [
        {
          vi: 'Resolver ISP phớt lờ TTL quá ngắn (<30 s) làm chậm quá trình failover bằng DNS',
          en: 'Client/ISP DNS resolvers ignoring very short TTLs (<30 s), delaying DNS-based failover',
        },
        {
          vi: 'Các microservices nội bộ mở kết nối TCP+TLS mới mỗi request thay vì tái sử dụng connection pool',
          en: 'Internal microservices opening a brand-new TCP+TLS connection per request instead of reusing connection pools',
        },
        {
          vi: 'Tường lửa doanh nghiệp chặn UDP/443 buộc HTTP/3 âm thầm quay về HTTP/2 trên TCP',
          en: 'Corporate firewalls blocking UDP/443, forcing HTTP/3 clients to silently fall back to HTTP/2 over TCP',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w2-rest-modeling',
      day: 1,
      title: 'REST resource modeling & status codes',
      difficulty: 'Easy',
      pattern: 'Resource-Oriented REST Design',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://docs.cloud.google.com/apis/design',
      referenceSource: 'Google Cloud API Design Guide',
      prompt: {
        vi: 'Thiết kế endpoint REST theo hướng tài nguyên cho dịch vụ Order & Refund thương mại điện tử (tạo đơn, danh sách đơn của user, xem 1 đơn, hủy đơn, hoàn tiền). Gán đúng HTTP method, tính idempotent, versioning và status code chuẩn.',
        en: 'Design clean, resource-oriented REST endpoints for an e-commerce Order & Refund service (creating orders, listing a user’s orders, fetching one order, canceling an order, issuing a refund). Assign proper HTTP methods, idempotency expectations, versioning, and precise status codes.',
      },
      functionalRequirements: [
        {
          vi: 'Dùng danh từ số nhiều (`/orders`, `/refunds`) thay vì động từ RPC (`/createOrder`, `/getOrderById`).',
          en: 'Model plural nouns (`/orders`, `/refunds`) rather than RPC verbs (`/createOrder`, `/getOrderById`).',
        },
        {
          vi: 'Ánh xạ chính xác ngữ nghĩa safe/idempotent qua `GET`, `POST`, `PUT`, `PATCH` và `DELETE`.',
          en: 'Map safe/idempotent semantics accurately across `GET`, `POST`, `PUT`, `PATCH`, and `DELETE`.',
        },
        {
          vi: 'Trả về cấu trúc lỗi thống nhất (`code`, `message`, `requestId`, `details`) kèm mã 4xx/5xx chính xác.',
          en: 'Return consistent error envelopes (`code`, `message`, `requestId`, `details`) with exact 4xx/5xx status codes.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Chiến lược versioning tương thích ngược (vd prefix `/v1/` hoặc mở rộng trường tương thích thêm mới).',
          en: 'Backward-compatible API versioning strategy (e.g., `/v1/` URI prefix or additive schema evolution).',
        },
        {
          vi: 'Đặt tên JSON nhất quán (`camelCase` hoặc `snake_case`, timestamp UTC ISO-8601, số nguyên đơn vị nhỏ cho tiền như `amountCents`).',
          en: 'Consistent JSON naming convention (`camelCase` or `snake_case`, ISO-8601 UTC timestamps, integer minor units for money like `amountCents`).',
        },
        {
          vi: 'Tách bạch lỗi client (`4xx`, không retry nguyên xi) và lỗi server tạm thời (`5xx`, retry an toàn có backoff).',
          en: 'Clear separation between client mistakes (`4xx`, do not retry unchanged) and transient server errors (`5xx`, safe to retry with backoff).',
        },
      ],
      estimation: {
        vi: 'Response REST JSON điển hình ≈ 1–5 KB (nén gzip/br còn ~0.3–1.2 KB). Ở 10k RPS, egress ≈ 12 MB/s (~100 Mbps) sau nén — thoải mái cho 1 tầng L7 proxy.',
        en: 'Typical JSON REST response ≈ 1–5 KB (compressed gzip/br ≈ 0.3–1.2 KB). At 10k RPS, egress ≈ 12 MB/s (~100 Mbps) compressed — well within a single L7 proxy tier.',
      },
      coreEntities: [
        'Order (orderId, userId, status: PENDING|PAID|CANCELLED, totalCents, currency, items[], createdAt)',
        'Refund (refundId, orderId, amountCents, status: REQUESTED|SUCCEEDED|FAILED, reason)',
      ],
      apiSketch: `// Collection & Resource CRUD
POST   /v1/orders                  -> 201 Created (+ Location: /v1/orders/{id})
GET    /v1/orders?status=PAID      -> 200 OK ({ data: [...], nextCursor: "..." })
GET    /v1/orders/{orderId}        -> 200 OK | 404 Not Found | 403 Forbidden
PATCH  /v1/orders/{orderId}        -> 200 OK (partial update, e.g. shippingAddress)

// State transition custom actions (Google AIP-136 style)
POST   /v1/orders/{orderId}:cancel -> 200 OK | 409 Conflict (already shipped)
POST   /v1/orders/{orderId}/refunds -> 202 Accepted (async processing) | 422 Unprocessable Entity

// Standard Error Envelope
{ "error": { "code": "ORDER_ALREADY_SHIPPED", "message": "...", "requestId": "req_9f2a" } }`,
      highLevelDesign: [
        {
          vi: 'Xác định danh từ cốt lõi và quan hệ: giữ độ lồng URL nông (tối đa 1–2 cấp, vd `/orders/{id}/refunds`).',
          en: 'Identify core nouns and relationships: keep nesting shallow (max 1–2 levels, e.g. `/orders/{id}/refunds`).',
        },
        {
          vi: 'Chọn đúng động từ HTTP: `GET` (safe+idempotent), `PUT`/`DELETE` (idempotent), `POST` (không idempotent nếu thiếu Idempotency-Key).',
          en: 'Pick exact HTTP verbs: `GET` (safe+idempotent), `PUT`/`DELETE` (idempotent), `POST` (non-idempotent unless guarded by Idempotency-Key).',
        },
        {
          vi: 'Dùng hậu tố hành động tùy biến (`:cancel`) hoặc sub-resource (`/refunds`) khi chuyển trạng thái khó ép vào CRUD thuần.',
          en: 'Use custom action suffixes (`:cancel`) or sub-resources (`/refunds`) when domain transitions do not fit naive CRUD.',
        },
        {
          vi: 'Trả `202 Accepted` kèm URL theo dõi trạng thái cho quy trình bất đồng bộ chậm (như hoàn tiền ngân hàng).',
          en: 'Return `202 Accepted` + status polling URL for slow async workflows (like bank refunds) instead of holding sockets open.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Khi nào trả `409 Conflict`, `422 Unprocessable Entity` và `400 Bad Request`?',
            en: 'When should you return `409 Conflict` vs `422 Unprocessable Entity` vs `400 Bad Request`?',
          },
          answer: {
            vi: '`400 Bad Request` dùng cho cú pháp hỏng hoặc thiếu trường bắt buộc (`totalCents: "abc"`). `422 Unprocessable Entity` là JSON đúng cú pháp nhưng vi phạm luật nghiệp vụ (`amountCents <= 0`). `409 Conflict` là yêu cầu xung đột với trạng thái hiện tại trên server (vd hủy đơn đã giao hoặc trùng `Idempotency-Key` khác body). Mã đúng giúp client biết nên sửa input, làm mới state hay dừng hẳn.',
            en: '`400 Bad Request` means malformed syntax or missing required fields (`totalCents: "abc"`). `422 Unprocessable Entity` means syntactically valid JSON that violates a domain validation rule (`amountCents <= 0` or negative quantity). `409 Conflict` means the request clashes with current server state (e.g., canceling an already-shipped order or duplicate `Idempotency-Key` with a different body). Returning accurate codes tells clients whether to fix input, refresh state, or abort.',
          },
        },
        {
          question: {
            vi: 'Tại sao tuyệt đối tránh số thực float cho tiền tệ trong JSON API?',
            en: 'Why avoid floating-point numbers for currency in JSON APIs?',
          },
          answer: {
            vi: 'Số thực IEEE-754 không biểu diễn chính xác `0.1` hay `0.2` (`0.1 + 0.2 = 0.30000000000000004`), gây lệch làm tròn âm thầm khi tính tổng và hoàn tiền. Luôn truyền tiền bằng số nguyên đơn vị nhỏ nhất (`"amountCents": 1999`) kèm mã tiền tệ ISO-4217 (`"currency": "USD"`).',
            en: 'IEEE-754 floats cannot represent values like `0.1` or `0.2` exactly (`0.1 + 0.2 = 0.30000000000000004`), causing subtle rounding drift in totals and refunds. Always transmit money as integer minor units (`"amountCents": 1999`) paired with an explicit ISO-4217 currency code (`"currency": "USD"`).',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-sql-db'],
      hint: {
        vi: 'Giữ URL dựa trên danh từ, lồng tối đa 2 cấp và dùng `202 Accepted` cho tác vụ bất đồng bộ chậm như hoàn tiền.',
        en: 'Keep URL paths noun-based, nest at most two levels, and use `202 Accepted` for slow async side effects like refunds.',
      },
      edgeCases: [
        {
          vi: 'Dùng `GET` cho thao tác thay đổi dữ liệu (crawler hoặc prefetcher sẽ vô tình kích hoạt sửa đổi)',
          en: 'Using `GET` for state-changing actions (prefetchers or crawlers will trigger mutations)',
        },
        {
          vi: 'Trả `200 OK` kèm `{ "ok": false }` làm hỏng metrics HTTP, retry, cache và API gateway',
          en: 'Returning `200 OK` with `{ "ok": false }`, which breaks HTTP metrics, retries, caches, and API gateways',
        },
        {
          vi: 'Lộ ID số nguyên tăng dần (`GET /orders/42`) giúp kẻ xấu cào sản lượng đơn hoặc khai thác lỗi IDOR',
          en: 'Exposing sequential DB integer IDs (`GET /orders/42`) allowing attackers to scrape competitor order volume or hit IDOR bugs',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w2-pagination-idempotency',
      day: 2,
      title: 'Pagination (offset vs cursor) & idempotency keys',
      difficulty: 'Medium',
      pattern: 'Keyset Pagination + Idempotency Keys',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://stripe.com/blog/idempotency',
      referenceSource: 'Stripe Engineering Blog',
      prompt: {
        vi: 'So sánh phân trang Offset (`LIMIT/OFFSET`) và Cursor/Keyset (`WHERE (created_at, id) < (?, ?)`) trên bảng feed 10M dòng. Sau đó thiết kế `Idempotency-Key` kiểu Stripe để việc retry `POST /v1/payments` sau timeout mạng không bao giờ trừ tiền hai lần.',
        en: 'Compare offset pagination (`LIMIT/OFFSET`) vs cursor/keyset pagination (`WHERE (created_at, id) < (?, ?)`) on a 10M-row activity feed. Then design Stripe-style `Idempotency-Key` handling so retrying `POST /v1/payments` after a network timeout never double-charges a user.',
      },
      functionalRequirements: [
        {
          vi: 'Phân trang ngược thời gian trên 10M sự kiện feed mà không bỏ sót hay trùng lặp khi có bản ghi mới.',
          en: 'Paginate chronologically backward across 10M feed events without skipping or duplicating items under live inserts.',
        },
        {
          vi: 'Chấp nhận header `Idempotency-Key` (UUID) trên các request `POST` có thay đổi trạng thái.',
          en: 'Accept an `Idempotency-Key` header (UUID) on mutating `POST` requests.',
        },
        {
          vi: 'Phát lại chính xác response gốc khi trùng khóa và từ chối nếu payload bị đổi khác.',
          en: 'Replay the exact original HTTP response on duplicate keys and reject mismatched request bodies.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ lấy trang phải giữ ở O(limit) kể cả trang 10,000 — không quét bỏ dòng đầu.',
          en: 'Page fetch latency must stay O(limit) even at page 10,000 — never scan discarded rows.',
        },
        {
          vi: 'Kiểm tra idempotency + thực thi tác dụng phụ phải nguyên tử khi có retry đồng thời.',
          en: 'Idempotency check + side effect must execute atomically with concurrent duplicate retries.',
        },
        {
          vi: 'Lưu giữ bản ghi idempotency có TTL giới hạn (vd 24 giờ) để khống chế dung lượng.',
          en: 'Retain idempotency records for a bounded TTL (e.g., 24 hours) to keep storage cost bounded.',
        },
      ],
      estimation: {
        vi: 'Offset ở trang 5,000 (`OFFSET 100000 LIMIT 20`) quét & vứt 100,000 dòng (~50–200 ms+). Cursor (`WHERE (created_at, id) < cursor LIMIT 20`) nhảy thẳng vào composite B-tree index trong ~1 ms! Bảng idempotency: 1M writes/ngày × TTL 24h × 1 KB ≈ ~1 GB dữ liệu hoạt động.',
        en: 'Offset on page 5,000 (`OFFSET 100000 LIMIT 20`) scans & discards 100,000 rows (~50–200 ms+). Cursor (`WHERE (created_at, id) < cursor LIMIT 20`) seeks straight into a composite B-tree index in ~1 ms! Idempotency table: 1M writes/day × 24h TTL × 1 KB saved response = ~1 GB active data.',
      },
      coreEntities: [
        'FeedEvent (id, userId, createdAt, payload) with composite index `(user_id, created_at DESC, id DESC)`',
        'IdempotencyRecord (key: PK, userId, requestHash, state: IN_PROGRESS|COMPLETED, statusCode, responseBody, expiresAt)',
      ],
      apiSketch: `// Cursor Pagination (opaque base64 token encoding last (created_at, id))
GET /v1/events?limit=20&cursor=eyJ0cyI6IjIwMjctMDEtMDFUMDA6MDAiLCJpZCI6OTg3Nn0=
SQL:
  SELECT * FROM events
  WHERE user_id = $1 AND (created_at, id) < ($2, $3)
  ORDER BY created_at DESC, id DESC
  LIMIT 21;  -- fetch limit+1 to compute hasMore accurately

// Stripe-style Idempotency Key Flow
POST /v1/payments
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
1. INSERT INTO idempotency_keys (key, user_id, req_hash, state) VALUES (..., 'IN_PROGRESS') ON CONFLICT DO NOTHING;
2. If already IN_PROGRESS -> return 409 Conflict (retry shortly)
3. If COMPLETED & req_hash matches -> replay saved (status_code, response_body)
4. If COMPLETED & req_hash differs -> return 422 Unprocessable Entity (key reused with different payload!)`,
      highLevelDesign: [
        {
          vi: 'Thay `OFFSET` bằng cursor tổng hợp `(sort_col, unique_id)` mã hóa base64 mờ (opaque) để client không phụ thuộc schema nội bộ.',
          en: 'Replace `OFFSET` with a composite tie-breaker cursor `(sort_col, unique_id)` encoded as an opaque base64 string so clients cannot depend on internal schema.',
        },
        {
          vi: 'Lấy `limit + 1` dòng thay vì chạy `SELECT COUNT(*)` nặng nề để tính chính xác `hasMore`.',
          en: 'Fetch `limit + 1` rows instead of running an expensive `SELECT COUNT(*)` to compute `hasMore`.',
        },
        {
          vi: 'Client sinh UUID `Idempotency-Key` ĐÚNG MỘT LẦN cho mỗi thao tác logic (trước vòng lặp retry) và giữ nguyên khi thử lại.',
          en: 'Client generates the `Idempotency-Key` UUID ONCE per logical action (before the retry loop) and reuses it across retries.',
        },
        {
          vi: 'Server lưu `(key, req_hash, response)` trong cùng transaction ACID với mutation (hoặc phối hợp khóa quanh lời gọi cổng thanh toán ngoài).',
          en: 'Server stores `(key, req_hash, response)` in the same ACID DB transaction as the mutation (or coordinates locking around external payment gateway calls).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao cursor phải kèm tie-breaker duy nhất như `id` bên cạnh `created_at`?',
            en: 'Why must a cursor include a unique tie-breaker like `id` alongside `created_at`?',
          },
          answer: {
            vi: 'Nhiều sự kiện thường trùng chính xác cùng một millisecond. Lọc bằng `created_at < last_ts` sẽ bỏ sót mọi sự kiện còn lại trong cùng ms đó; dùng `<=` lại làm trùng item ở trang sau. Cặp `(created_at, id) < (last_ts, last_id)` tạo thứ tự toàn phần nghiêm ngặt không sót không trùng — và khớp thẳng composite B-tree index.',
            en: 'Multiple events often share the exact same millisecond timestamp. Filtering strictly with `created_at < last_ts` silently drops every remaining event from that same millisecond; using `<=` duplicates events on the next page. A composite tuple `(created_at, id) < (last_ts, last_id)` defines a strict total order with zero gaps or duplicates — and maps directly to a composite B-tree index scan.',
          },
        },
        {
          question: {
            vi: 'Chuyện gì xảy ra nếu dùng lại `Idempotency-Key` sau khi server lỗi 5xx?',
            en: 'What happens if the same `Idempotency-Key` is reused after a 5xx server failure?',
          },
          answer: {
            vi: 'Cần phân biệt lỗi trước khi thực thi (rớt kết nối, timeout DB trước commit) với kết quả đã commit. Theo mô hình Stripe, một khi giao dịch đã chạm điểm commit trả 2xx/4xx xác định, mọi lần retry sẽ phát lại đúng response đã lưu. Nếu server crash khiến key kẹt ở `IN_PROGRESS`, cần lease timeout hoặc rollback nguyên tử để retry không bị treo vĩnh viễn.',
            en: 'Distinguish pre-execution/transient failures (connection refused, DB timeout before commit) from committed results. As Stripe notes in its idempotency model, once execution commits a deterministic 2xx/4xx result (or a recorded recovery point), replay the saved response. If a crash leaves a key stuck in `IN_PROGRESS`, use a lease timeout or atomic DB rollback so retries never wedge forever.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-api-gateway', 'bb-cache-redis'],
      hint: {
        vi: 'Dùng cặp `(created_at, id)` cho cursor không sót dữ liệu, và sinh `Idempotency-Key` 1 lần mỗi cú bấm — không bao giờ sinh trong vòng lặp retry.',
        en: 'Use `(created_at, id)` tuples for gap-free cursor pagination, and generate `Idempotency-Key` once per user click — never inside the retry loop.',
      },
      edgeCases: [
        {
          vi: 'Sinh UUID mới bên trong vòng lặp retry làm mất sạch tác dụng idempotency',
          en: 'Generating a fresh UUID inside the retry loop, which completely defeats idempotency protection',
        },
        {
          vi: 'Nhảy mất/trùng dòng khi dùng Offset pagination lúc có dữ liệu mới chèn vào đầu trang',
          en: 'Skipping items during offset pagination when a new row is inserted while the user reads page 1',
        },
        {
          vi: 'Đặt phạm vi khóa idempotency toàn cục thay vì theo `(user_id, key)` khiến hai khách hàng đụng hoặc lộ dữ liệu nhau',
          en: 'Scoping idempotency keys globally instead of per `(user_id, key)`, allowing one tenant to collide with or leak another tenant’s response',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w2-rest-grpc-graphql',
      day: 3,
      title: 'REST vs gRPC vs GraphQL',
      difficulty: 'Medium',
      pattern: 'Protocol Selection Trade-offs',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://grpc.io/docs/what-is-grpc/introduction/',
      referenceSource: 'gRPC Official Docs',
      prompt: {
        vi: 'Với ba ranh giới API trong nền tảng gọi xe — (1) public partner REST API, (2) màn hình chính mobile gom dữ liệu tài xế/chuyến/khuyến mãi, và (3) RPC nội bộ độ trễ thấp giữa Dispatch ↔ Pricing — hãy chọn giữa REST, GraphQL và gRPC rồi giải thích đánh đổi.',
        en: 'For three distinct API boundaries inside a ride-sharing platform — (1) public partner REST API, (2) mobile app home screen aggregating driver/trip/promo data, and (3) internal low-latency Dispatch ↔ Pricing microservice RPC — choose between REST, GraphQL, and gRPC and justify each trade-off.',
      },
      functionalRequirements: [
        {
          vi: 'So sánh định dạng payload, giao thức truyền, caching, tiến hóa schema và hỗ trợ trình duyệt giữa REST, gRPC và GraphQL.',
          en: 'Compare payload format, transport protocol, caching, schema evolution, and browser support for REST, gRPC, and GraphQL.',
        },
        {
          vi: 'Gán đúng giao thức cho đối tác ngoài, mobile BFF và mesh microservices nội bộ.',
          en: 'Assign the best-fit protocol to external partners, mobile BFF (Backend-for-Frontend), and internal service-to-service mesh.',
        },
        {
          vi: 'Chỉ ra rủi ro vận hành từng lựa chọn (vd N+1 ở GraphQL, cân bằng tải HTTP/2 của gRPC).',
          en: 'Identify operational risks of each choice (e.g., GraphQL N+1 queries, gRPC load balancing on HTTP/2).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Giảm tối đa số round-trip và kích thước payload trên mạng di động 3G/4G chậm.',
          en: 'Minimize mobile round-trips and payload bloat over slow 3G/4G cellular links.',
        },
        {
          vi: 'Giữ độ trễ RPC nội bộ thấp (<5 ms serialize + truyền) kèm hợp đồng kiểu chặt chẽ.',
          en: 'Keep internal microservice latency low (<5 ms serialization + transport overhead) with strict typed contracts.',
        },
        {
          vi: 'Tối đa hóa cache HTTP/CDN và tính quen thuộc cho lập trình viên bên thứ ba trên API công khai.',
          en: 'Maximize HTTP/CDN cacheability and developer familiarity on public third-party APIs.',
        },
      ],
      estimation: {
        vi: 'JSON vs Protobuf: báo giá chuyến xe tốn ~480 B JSON (~220 B gzip) so với ~75 B nhị phân Protobuf (nhỏ hơn 6×, parse nhanh hơn 5–10×). Ở 50k RPC/s nội bộ, Protobuf tiết kiệm ~20 MB/s băng thông thô và giảm mạnh tải CPU/GC.',
        en: 'JSON vs Protobuf: a typical Dispatch quote object is ~480 B in JSON (~220 B gzipped) vs ~75 B in binary Protobuf (6× smaller, ~5–10× faster CPU parse). At 50k internal RPC/s, Protobuf saves ~20 MB/s raw bandwidth and significant GC/CPU overhead.',
      },
      coreEntities: [
        'External Partner API -> REST + OpenAPI + HTTP/JSON',
        'Mobile BFF Aggregation -> GraphQL (single query over multiple services)',
        'Internal Microservice Mesh -> gRPC + Protobuf over HTTP/2',
      ],
      apiSketch: `// 1. gRPC (.proto contract — internal Dispatch <-> Pricing)
service PricingService {
  rpc GetFareEstimate (FareRequest) returns (FareResponse);
  rpc StreamSurgeZones (Region) returns (stream SurgeUpdate);
}

// 2. GraphQL (mobile client fetching exact fields in 1 round-trip)
query HomeScreen($tripId: ID!) {
  trip(id: $tripId) { status etaMinutes driver { name rating } }
  activePromo { code discountCents }
}

// 3. REST (public partner API — CDN cacheable, universal tooling)
GET /v1/partners/trips/trp_123  -> 200 OK (ETag, Cache-Control)`,
      highLevelDesign: [
        {
          vi: 'Dùng REST cho API công khai: hỗ trợ sẵn curl/browser, cache HTTP/CDN dễ, rate-limit đơn giản và tài liệu OpenAPI.',
          en: 'Use REST for public APIs: universal curl/browser support, effortless HTTP/CDN caching, simple rate limiting, and OpenAPI docs.',
        },
        {
          vi: 'Dùng GraphQL (hoặc BFF) cho UI đa dạng cần gom nhiều nguồn mà không over-fetch hay gọi waterfall.',
          en: 'Use GraphQL (or a tailored BFF) for diverse UI clients needing flexible aggregation without over-fetching or waterfall calls.',
        },
        {
          vi: 'Dùng gRPC cho giao tiếp nội bộ giữa microservices và streaming: Protobuf nhỏ gọn, codegen chặt chẽ, đa kênh HTTP/2.',
          en: 'Use gRPC for internal microservice-to-microservice calls and streaming: compact binary Protobuf, strict codegen schemas, HTTP/2 multiplexing.',
        },
        {
          vi: 'Đặt API Gateway / BFF ở biên để dịch REST/GraphQL bên ngoài sang RPC gRPC bên trong.',
          en: 'Place an API Gateway / BFF at the edge to translate external REST/GraphQL calls into internal gRPC RPCs.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao cân bằng tải L4 ngây thơ lại phá hỏng khả năng mở rộng của gRPC?',
            en: 'Why does naive L4 load balancing break gRPC scaling?',
          },
          answer: {
            vi: 'gRPC dồn hàng nghìn RPC lên một kết nối TCP HTTP/2 duy nhất. L4 LB chỉ nhìn thấy 1 kết nối TCP nên ghim TẤT CẢ RPC vào đúng 1 pod backend đầu tiên dù bạn đã autoscale từ 2 lên 20 pod! Cách sửa: dùng L7 gRPC-aware LB (Envoy/ALB) để cân bằng theo từng RPC, hoặc client-side LB kèm xoay vòng kết nối định kỳ.',
            en: 'gRPC multiplexes thousands of RPCs over a single persistent HTTP/2 TCP connection. An L4 load balancer sees only one TCP connection and pins ALL RPC traffic to whichever backend pod opened it first — even when you autoscale from 2 pods to 20! Fix: use L7 gRPC-aware load balancing (Envoy/ALB) that balances per RPC request, or client-side load balancing with periodic connection cycling.',
          },
        },
        {
          question: {
            vi: 'Các bẫy production lớn nhất khi triển khai GraphQL là gì?',
            en: 'What are the biggest production pitfalls when adopting GraphQL?',
          },
          answer: {
            vi: 'Ba bẫy kinh điển: (1) truy vấn N+1 trong resolver đánh sập DB (xử lý bằng DataLoader batching), (2) độ sâu truy vấn không giới hạn tạo vector DoS (dùng persisted queries, depth limit và cost budget), và (3) mất cache HTTP GET/CDN mặc định vì đa số query gửi qua `POST /graphql`.',
            en: 'Three classic traps: (1) N+1 resolver queries hitting the DB per nested item (solve with DataLoader batching), (2) unbounded query depth/complexity allowing malicious clients to trigger giant joins (solve with persisted queries, depth limits, and cost budgets), and (3) losing out-of-the-box HTTP GET/CDN caching because queries travel as `POST /graphql`.',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-load-balancer', 'bb-cdn'],
      hint: {
        vi: 'REST cho public & cache, GraphQL cho UI gom nhiều nguồn linh hoạt, gRPC cho RPC nội bộ tải cao và streaming hai chiều.',
        en: 'REST for public & cached, GraphQL for flexible multi-source UI reads, gRPC for high-throughput internal RPC & bi-directional streaming.',
      },
      edgeCases: [
        {
          vi: 'Gọi gRPC thuần trực tiếp từ trình duyệt mà không qua gRPC-Web proxy (trình duyệt không lộ raw HTTP/2 trailers)',
          en: 'Using gRPC directly from browsers without gRPC-Web proxy (standard browsers cannot expose raw HTTP/2 trailers)',
        },
        {
          vi: 'Bỏ mở GraphQL introspection và lồng vô hạn trên production (lỗ hổng DoS dễ khai thác)',
          en: 'Leaving GraphQL introspection and unlimited nesting open in production (trivial DoS vector)',
        },
        {
          vi: 'Đổi số tag trường Protobuf gây vỡ tương thích ngược thay vì thêm tag mới và đánh dấu `reserved`',
          en: 'Using breaking Protobuf field number changes instead of appending new tags and marking old fields `reserved`',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w2-realtime-transport',
      day: 4,
      title: 'Real-time transport: polling vs long polling vs SSE vs WebSockets',
      difficulty: 'Medium',
      pattern: 'Push Transport Selection',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events',
      referenceSource: 'MDN — Server-Sent Events',
      prompt: {
        vi: 'So sánh Short Polling, Long Polling, Server-Sent Events (SSE) và WebSockets theo chiều giao tiếp, giao thức, tương thích firewall, nối lại kết nối và chi phí RAM server. Chọn phương thức đúng cho: (a) trạng thái xuất file batch, (b) bảng giá chứng khoán / stream token LLM, (c) chat 1-1 có typing indicator.',
        en: 'Compare Short Polling, Long Polling, Server-Sent Events (SSE), and WebSockets across directionality, protocol, firewall friendliness, reconnection, and server memory cost. Pick the right transport for: (a) batch export job status, (b) live stock ticker / LLM token stream, and (c) 1-on-1 chat with typing indicators.',
      },
      functionalRequirements: [
        {
          vi: 'Đối chiếu cả 4 kiểu real-time theo độ trễ, overhead, chiều giao tiếp và khả năng scale ngang.',
          en: 'Contrast all four real-time patterns across latency, overhead, duplex directionality, and horizontal scaling.',
        },
        {
          vi: 'Chọn giao thức đơn giản nhất đáp ứng từng bài toán, tránh lạm dụng WebSockets stateful.',
          en: 'Select the simplest transport that satisfies each use case without over-engineering stateful WebSockets.',
        },
        {
          vi: 'Mô tả cơ chế nối lại (`Last-Event-ID` ở SSE, heartbeat/ping + exponential backoff ở WebSockets).',
          en: 'Describe reconnection semantics (`Last-Event-ID` for SSE, heartbeat/ping + exponential backoff for WebSockets).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tránh lưu lượng polling rỗng lãng phí tài nguyên đọc DB và pin điện thoại.',
          en: 'Avoid unnecessary idle polling traffic that wastes DB read capacity and mobile battery.',
        },
        {
          vi: 'Hỗ trợ proxy L7/CDN stateless sạch sẽ bất cứ khi nào luồng 1 chiều là đủ.',
          en: 'Support stateless L7 proxies/CDNs cleanly wherever one-way streaming suffices.',
        },
        {
          vi: 'Tính trước cách quản lý trạng thái kết nối (sticky session hoặc pub/sub routing) khi mở rộng WebSockets quá 1 server.',
          en: 'Plan connection state management (sticky sessions or pub/sub routing) whenever scaling WebSockets past 1 server.',
        },
      ],
      estimation: {
        vi: 'Short polling (1M user hỏi mỗi 2 s): 500,000 req/s kể cả khi không có tin mới! Header ~1 KB → ~500 MB/s hoàn toàn lãng phí. SSE/WS giữ kết nối: 1M socket nhàn rỗi × ~4–10 KB RAM buffer ≈ 4–10 GB RAM chia đều cho ~20–50 server (20k–50k conns/node) với CPU nghỉ gần bằng 0.',
        en: 'Short polling (1M users polling every 2 s): 500,000 req/s even when nothing changed! Assuming ~1 KB headers, ~500 MB/s pure waste. Persistent SSE/WS: 1M idle connections × ~4–10 KB kernel+app buffer ≈ 4–10 GB RAM across ~20–50 servers (20k–50k conns/node) with near-zero idle CPU.',
      },
      coreEntities: [
        'Short Polling: timer-driven HTTP GET (simple, stateless, wasteful)',
        'Long Polling: held HTTP GET returning on event or timeout (better latency, high churn)',
        'SSE: persistent HTTP response `text/event-stream` (1-way server->client, auto-reconnect)',
        'WebSocket: upgraded full-duplex TCP socket (2-way binary/text, lowest framing overhead)',
      ],
      apiSketch: `// Server-Sent Events (SSE) — ideal for live feeds, scores, LLM token streams
GET /v1/streams/prices?symbols=BTC,ETH
Accept: text/event-stream
Last-Event-ID: 1042

HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache

id: 1043
event: price
data: {"symbol":"BTC","usd":98420}

// WebSocket Upgrade — ideal for chat, multiplayer games, collaborative cursors
GET /v1/ws HTTP/1.1
Upgrade: websocket
Connection: Upgrade`,
      highLevelDesign: [
        {
          vi: 'Dùng Short Polling cho tác vụ thưa (>30 s) hoặc ngắn hạn (check tiến độ xuất file trong 2 phút).',
          en: 'Use Short Polling when updates are infrequent (>30 s) or temporary (export job status check for 2 minutes).',
        },
        {
          vi: 'Dùng SSE khi dữ liệu chảy thuần 1 chiều Server → Client (bình luận live, thông báo, giá cổ phiếu, token LLM): HTTP chuẩn, tự reconnect, `Last-Event-ID`.',
          en: 'Use SSE when data flows strictly Server → Client (live comments, notifications, stock tickers, LLM streaming): plain HTTP, auto-reconnects, `Last-Event-ID` catch-up.',
        },
        {
          vi: 'Chỉ dùng WebSockets khi thật sự cần nhắn tin 2 chiều độ trễ thấp (chat, game, cộng tác) hoặc đóng gói nhị phân.',
          en: 'Use WebSockets only when you need low-latency bidirectional messaging (chat, games, live collaboration) or binary framing.',
        },
        {
          vi: 'Giữ Long Polling làm dự phòng cho proxy khắt khe chặn upgrade WebSocket hoặc buffer SSE.',
          en: 'Keep Long Polling as a fallback for restricted proxies that block WebSocket upgrades or SSE buffering.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao SSE thường thắng WebSockets ở luồng live chỉ đọc như Facebook Live Comments hay LLM streaming?',
            en: 'Why does SSE often beat WebSockets for read-only live updates like Facebook Live Comments or LLM streaming?',
          },
          answer: {
            vi: 'SSE chạy trên HTTP/2 chuẩn (dồn kênh chung với API thường, không tốn thêm kết nối TCP mỗi tab), xuyên proxy/CDN mượt, tự động reconnect kèm `Last-Event-ID` và dùng nguyên header auth HTTP. WebSockets đòi hỏi upgrade riêng, ping/pong, tự viết reconnect và flow auth tùy chỉnh. Chỉ đáng trả chi phí WebSocket khi client đẩy dữ liệu lên liên tục.',
            en: 'SSE runs over standard HTTP/2 (multiplexed cleanly alongside normal API calls without burning an extra TCP connection per tab), works seamlessly through corporate proxies/CDNs, supports built-in browser auto-reconnect with `Last-Event-ID`, and uses standard HTTP auth headers. WebSockets require custom upgrade handling, ping/pong keep-alives, manual reconnect logic, and custom auth flows. Only pay WebSocket complexity when clients must stream high-frequency messages upstream too.',
          },
        },
        {
          question: {
            vi: 'Xử lý "bão mất kết nối" (disconnect storm) khi restart server WebSocket/SSE như thế nào?',
            en: 'How do you handle the "disconnect storm" when a WebSocket/SSE gateway server restarts?',
          },
          answer: {
            vi: 'Nếu 50,000 client cùng rớt mạng và nối lại ngay lập tức, sóng retry sẽ đè sập các node khỏe còn lại (thundering herd). Bắt buộc client dùng exponential backoff kèm jitter ngẫu nhiên (vd `1s + rand(0..5s)`), và server ngắt kết nối dần theo từng đợt nhỏ khi deploy.',
            en: 'If 50,000 clients disconnect simultaneously and reconnect immediately, the retry wave can knock over healthy nodes (thundering herd). Clients must apply exponential backoff with randomized jitter (e.g., `1s + rand(0..5s)`), and servers should send a graceful close/drain signal in staggered batches during deploys.',
          },
        },
      ],
      buildingBlocks: ['bb-realtime-gateway', 'bb-load-balancer', 'bb-event-stream'],
      hint: {
        vi: 'Luôn leo thang từ đơn giản lên phức tạp: Short Polling → SSE → WebSockets. Đừng dùng WebSockets cho feed 1 chiều trừ khi cần binary hoặc tần suất 2 chiều rất cao.',
        en: 'Always climb the complexity ladder from bottom up: Short Polling → SSE → WebSockets. Do not use WebSockets for one-way feeds unless you need binary or extreme duplex frequency.',
      },
      edgeCases: [
        {
          vi: 'Reverse proxy (Nginx/ALB) giữ đệm chunk SSE khiến tin đến theo cụm 30s nếu quên cấu hình `X-Accel-Buffering: no`',
          en: 'Reverse proxies (Nginx/ALB) buffering SSE chunks unless `X-Accel-Buffering: no` / flush is configured',
        },
        {
          vi: 'Rơi tin nhắn khi rớt mạng ngắn vì quên gắn `id:` / bộ đệm `Last-Event-ID` trong SSE',
          en: 'Losing messages during brief disconnects when SSE omits `id:` / `Last-Event-ID` replay window',
        },
        {
          vi: 'Chạm trần file descriptor (`ulimit -n`) hoặc ephemeral port trước khi CPU đầy trên gateway stateful',
          en: 'Hitting OS file-descriptor (`ulimit -n`) or ephemeral port limits before CPU maxes out on stateful gateways',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w2-pastebin-api-ratelimit',
      day: 5,
      title: 'API design + rate-limit headers for Pastebin',
      difficulty: 'Medium',
      pattern: 'Hardened REST API + Quota Headers',
      exerciseType: 'drill',
      timeboxMinutes: 35,
      referenceUrl: 'https://stripe.com/blog/rate-limiters',
      referenceSource: 'Stripe Engineering Blog',
      prompt: {
        vi: 'Nâng cấp API Pastebin ở Tuần 2 lên chuẩn production: đầy đủ endpoint (tạo, đọc, raw, xóa, sửa TTL), phân trang cho "my pastes", idempotency khi ghi, cursor token, cấu trúc lỗi chuẩn hóa và header rate-limit (`429 Too Many Requests`).',
        en: 'Take the Pastebin API from Week 2 and make it production-ready: full endpoint contract (create, read, raw, delete, update TTL), pagination for "my pastes", idempotency for writes, cursor tokens, standardized error responses, and HTTP rate-limit headers (`429 Too Many Requests`).',
      },
      functionalRequirements: [
        {
          vi: 'Các endpoint CRUD cho Paste cộng `GET /v1/users/me/pastes` phân trang bằng cursor.',
          en: 'CRUD endpoints for Pastes plus `GET /v1/users/me/pastes` with cursor pagination.',
        },
        {
          vi: 'Áp hạn mức theo gói (ẩn danh: 10 writes/phút, free: 60, pro: 600) và giới hạn payload 10 MB.',
          en: 'Enforce per-tier rate limits (e.g., anonymous: 10 writes/min, free user: 60 writes/min, pro: 600 writes/min) and payload size limits (10 MB).',
        },
        {
          vi: 'Trả rõ header `RateLimit-*` / `Retry-After` trên cả response hợp lệ lẫn bị chặn (`429`).',
          en: 'Return clear `RateLimit-*` / `Retry-After` headers on both allowed and throttled (`429`) responses.',
        },
        {
          vi: 'Hỗ trợ retry an toàn khi tạo paste qua `Idempotency-Key`.',
          en: 'Support safe retries on paste creation via `Idempotency-Key`.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Quyết định rate-limit thực thi < 2 ms tại API Gateway bằng Lua script Redis nguyên tử hoặc counter nội bộ.',
          en: 'Rate-limit decisions execute in < 2 ms at the API Gateway using Redis atomic Lua script or in-memory local counter.',
        },
        {
          vi: 'Định nghĩa rõ chính sách fail-open vs fail-closed (vd đọc fail-open nếu Redis chập chờn; ghi rơi về limiter cục bộ mỗi node).',
          en: 'Fail-open vs fail-closed policy defined explicitly (e.g., read path fails open if Redis blips; write path falls back to local per-node limiter).',
        },
        {
          vi: 'Bảo vệ endpoint raw paste khỏi XSS và MIME-sniffing.',
          en: 'Protect raw paste endpoint from XSS and MIME-sniffing attacks.',
        },
      ],
      estimation: {
        vi: 'Lưu lượng ẩn danh: 10k IP hoạt động/phút × 100 B key Redis = ~1 MB RAM. Gateway kiểm tra 500 peak RPS → rất nhẹ (<1% 1 node Redis). Trần 10 MB chặn ngay tại L7 proxy (`client_max_body_size`) trước khi nạp vào RAM app.',
        en: 'Anonymous traffic: 10k active IPs/min × 100 B Redis key = ~1 MB memory. Gateway check: 500 peak RPS → trivial (<1% of one Redis node). Large pastes: 10 MB cap enforced at L7 proxy (`client_max_body_size`) before buffering in app memory.',
      },
      coreEntities: [
        'Paste (pasteKey, ownerId?, title, syntax, sizeBytes, visibility: PUBLIC|UNLISTED, expiresAt, createdAt)',
        'RateLimitBucket (tier, key: ip|userId, remaining, resetAt)',
      ],
      apiSketch: `// Rate-limited Create
POST /v1/pastes
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
-> 429 Too Many Requests
Retry-After: 18
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1790000060
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Write quota exceeded. Retry after 18 seconds.",
    "requestId": "req_8c11"
  }
}

// List My Pastes (cursor paginated)
GET /v1/users/me/pastes?limit=20&cursor=eyJ0cyI6...
-> 200 OK { "data": [...], "nextCursor": "eyJ0cyI6...", "hasMore": true }

// Safe Raw Download
GET /raw/{pasteKey}
-> 200 OK
Content-Type: text/plain; charset=utf-8
X-Content-Type-Options: nosniff
Content-Security-Policy: sandbox`,
      highLevelDesign: [
        {
          vi: 'Chấm dứt TLS và từ chối body quá 10 MB hoặc header lỗi ngay ở API Gateway trước khi tới app server.',
          en: 'Terminate TLS and reject oversized bodies (>10 MB) and malformed headers at the API Gateway before reaching app servers.',
        },
        {
          vi: 'Áp hạn mức theo tầng định danh `userId` (đã login) hoặc IP/subnet (ẩn danh), tách riêng hạn mức đọc và ghi.',
          en: 'Apply tiered rate limits keyed by `userId` (authenticated) or IP/subnet (anonymous) with separate read vs write quotas.',
        },
        {
          vi: 'Trả chuẩn header (`X-RateLimit-Limit`, `Remaining`, `Reset`, `Retry-After`) để SDK client tự biết lùi nhịp mượt mà.',
          en: 'Include standard rate-limit headers (`X-RateLimit-Limit`, `Remaining`, `Reset`, `Retry-After`) so well-behaved SDKs back off smoothly.',
        },
        {
          vi: 'Gắn `ETag` + `If-None-Match` cho paste bất biến để lần tải lặp trả `304 Not Modified` 0 byte body.',
          en: 'Use `ETag` + `If-None-Match` on immutable paste reads so repeat fetches return `304 Not Modified` with zero body bytes.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao đặt khóa rate-limit cho user ẩn danh cần cẩn trọng với NAT doanh nghiệp và IPv6?',
            en: 'Why key anonymous rate limits carefully when users sit behind corporate NAT or IPv6 subnets?',
          },
          answer: {
            vi: 'Chỉ chặn theo IPv4 sẽ phạt oan cả văn phòng/trường đại học dùng chung 1 địa chỉ NAT. Còn chặn theo cả 128-bit IPv6 thì kẻ xấu xoay hàng nghìn tỷ IP trong đúng 1 khối `/64`. Cách tốt: xác thực dùng `userId`/API key; ẩn danh IPv4 giới hạn thoáng burst theo IP; IPv6 gom theo tiền tố `/64` (kèm challenge bot khi spike).',
            en: 'Keying purely by IPv4 penalizes an entire university or office sharing one NAT address. Keying purely by full 128-bit IPv6 allows an attacker to rotate through trillions of addresses inside one `/64` block trivially. Best practice: key authenticated users by `userId`/API key, key anonymous IPv4 by IP with a slightly looser burst limit, and key IPv6 by `/64` prefix (plus optional bot/CAPTCHA challenge on spikes).',
          },
        },
        {
          question: {
            vi: 'Gateway nên fail-open hay fail-closed khi cụm Redis rate-limiter bị sập?',
            en: 'Should the gateway fail-open or fail-closed if the Redis rate-limiter cluster goes down?',
          },
          answer: {
            vi: 'Fail-open cho luồng đọc nhẹ (ưu tiên giữ dịch vụ sống thay vì sập 100% chỉ vì bộ đếm phụ). Với luồng ghi tốn kém (tạo paste / S3 upload), dùng token bucket cục bộ trong RAM từng node gateway làm fallback để Redis lỗi không giết sạch lượt ghi hợp lệ mà cũng không thả rông S3.',
            en: 'Fail-open for normal read traffic (letting users read pastes rather than triggering a 100% outage due to an auxiliary counter). For expensive write paths (paste creation / S3 uploads), use a local in-memory per-gateway fallback token bucket so a single Redis blip neither kills legitimate writes nor leaves S3 completely unprotected from abuse.',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-cache-redis', 'bb-sql-db', 'bb-object-storage'],
      hint: {
        vi: 'Tách riêng hạn mức đọc và ghi, trả `Retry-After` ở mã 429, và chặn kích thước body cùng header `nosniff` ngay tại edge.',
        en: 'Separate read and write quotas, return `Retry-After` on 429s, and enforce payload limits and `nosniff` headers right at the edge.',
      },
      edgeCases: [
        {
          vi: 'Tin thẳng header `X-Forwarded-For` client gửi lên mà không lọc giá trị giả mạo ở edge LB',
          en: 'Trusting raw client-supplied `X-Forwarded-For` header without stripping spoofed upstream values at the edge LB',
        },
        {
          vi: 'Tính lượt đọc trúng cache `GET /raw` vào chung rổ quota gắt của `POST /v1/pastes`',
          en: 'Counting `GET /raw` cache hits against the same strict bucket as `POST /v1/pastes`',
        },
        {
          vi: 'Quên gắn `ownerId` vào scope của `Idempotency-Key` gây va chạm ngoài ý muốn giữa hai người dùng',
          en: 'Omitting `Idempotency-Key` scoping by `ownerId`, allowing unintended collisions between users',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w2-fb-live-comments',
      day: 6,
      title: 'Design Facebook Live Comments',
      difficulty: 'Medium',
      pattern: 'SSE Fan-Out + Hierarchical Pub/Sub',
      exerciseType: 'design',
      timeboxMinutes: 50,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế hệ thống bình luận trực tiếp (live comments) cho video livestream kiểu Facebook Live / YouTube Live. Hàng triệu người xem đồng thời một buổi phát sóng và thấy bình luận mới trong ~2 giây kèm khả năng cuộn ngược xem lịch sử.',
        en: 'Design a live comments system for live-streaming videos (like Facebook Live / YouTube Live). Millions of concurrent viewers watch a popular broadcast and see comments appear within ~2 seconds while scrolling back through history.',
      },
      functionalRequirements: [
        {
          vi: 'Người xem gửi được bình luận văn bản lên video đang livestream.',
          en: 'Viewers can post a text comment on an active live video stream.',
        },
        {
          vi: 'Mọi người xem buổi live đó nhận bình luận mới gần thời gian thực (1–2 s).',
          en: 'Viewers watching that live video receive new comments in near real-time (1–2 s).',
        },
        {
          vi: 'Người vào sau hoặc cuộn lên có thể phân trang xem lại bình luận cũ (dùng cursor).',
          en: 'Late joiners or scrolling users can paginate backward through historical comments (cursor-based).',
        },
        {
          vi: 'Hỗ trợ hàng nghìn buổi live đồng thời, gồm cả mega-stream có 1M+ người xem.',
          en: 'Support thousands of concurrent live streams, including mega-streams with 1M+ viewers.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ giao bình luận đầu-cuối < 2 s (không cần <50 ms như game).',
          en: 'End-to-end comment delivery latency < 2 s (no need for <50 ms gaming latency).',
        },
        {
          vi: 'Bất đối xứng fan-out khổng lồ: 1 bình luận gửi lên → phát tới tối đa 1M+ người cùng xem.',
          en: 'Massive read fan-out asymmetry: 1 comment posted → delivered to up to 1M+ viewers watching the same video.',
        },
        {
          vi: 'Độ sẵn sàng cao (99.9%+): rơi vài bình luận lúc bão spike vẫn chấp nhận được; KHÔNG được làm sập video stream.',
          en: 'High availability (99.9%+): dropping an occasional comment on a viral flood is acceptable; crashing the video stream is NOT.',
        },
        {
          vi: 'Thứ tự thời gian theo từng video (tương đối chấp nhận được khi quá tải cực đoan).',
          en: 'Chronological ordering per video (approximate time order acceptable under extreme spikes).',
        },
      ],
      estimation: {
        vi: 'Mega-stream đỉnh: 1M người xem đồng thời 1 video. Giả sử 0.1% comment/giây = 1,000 comments/s ghi vào 1 video đó! Nếu đẩy lẻ: 1,000 × 1M = 1 TỶ gói gửi/giây! Gom lô (batching) thành 1 frame SSE/giây (10–50 comment) kéo số frame xuống 1M/s trên các gateway (1M conns ÷ 25k conns/node ≈ 40–50 node edge gateway).',
        en: 'Peak mega-stream: 1M concurrent viewers watching 1 video. Suppose 0.1% comment/sec = 1,000 comments/s written to that single video! Fan-out = 1,000 comments/s × 1M viewers = 1 BILLION comment deliveries/s if pushed unbatched! Batching into 1 SSE frame/s containing 10–50 top/recent comments cuts frames to 1M/s across gateway servers (1M conns ÷ 25k conns/node ≈ 40–50 edge gateway nodes).',
      },
      coreEntities: [
        'LiveVideo (videoId, creatorId, status: LIVE|ENDED, startedAt)',
        'Comment (commentId, videoId, authorId, text, createdAt)',
      ],
      apiSketch: `// 1. Post a comment (standard REST POST)
POST /v1/videos/{videoId}/comments
Headers: Authorization: Bearer <jwt>, Idempotency-Key: <uuid>
Body: { "text": "Great demo!" }
201 Created -> { "commentId": "cmt_9182", "createdAt": "..." }

// 2. Subscribe to live comments (SSE — 1-way Server -> Client)
GET /v1/videos/{videoId}/comments/stream
Accept: text/event-stream
Last-Event-ID: cmt_9180
-> event: comment_batch
-> data: [{"commentId":"cmt_9181",...},{"commentId":"cmt_9182",...}]

// 3. History / Scroll-back pagination
GET /v1/videos/{videoId}/comments?limit=25&cursor=<opaque_ts_id>
200 OK -> { "data": [...], "nextCursor": "..." }`,
      highLevelDesign: [
        {
          vi: 'Tách đường ghi (`POST` REST), đường đẩy trực tiếp (SSE stream) và đường lịch sử (`GET` phân trang). Không cần WebSocket vì bình luận gửi thưa so với luồng đọc liên tục.',
          en: 'Split write path (POST REST) from read-push path (SSE stream) and history path (paginated GET). WebSockets are unnecessary because comments are posted rarely relative to continuous read streaming.',
        },
        {
          vi: 'Luồng ghi: Comment Service kiểm tra, rate-limit theo user/video, ghi vào DB phân mảnh theo `videoId` (sắp theo `commentId`/`createdAt`), và phát sự kiện vào Pub/Sub / Event Stream theo khóa `videoId`.',
          en: 'Write path: Comment Service validates, rate-limits per user/video, writes comment to sharded DB (partitioned by `videoId`, sorted by `commentId`/`createdAt`), and publishes event to a partitioned Pub/Sub / Event Stream keyed by `videoId`.',
        },
        {
          vi: 'Cụm Realtime Gateway: hàng triệu kết nối SSE bền vững trên edge gateways (20k–50k conns/node). Mỗi gateway giữ map RAM `videoId -> Set<ClientStream>`.',
          en: 'Realtime Gateway Pool: thousands of viewers open persistent SSE connections to edge Realtime Gateways (20k–50k conns/node). Each gateway maintains an in-memory map `videoId -> Set<ClientStream>`.',
        },
        {
          vi: 'Tối ưu fan-out: thay vì để mọi gateway nối thẳng vào 1 node Redis pub/sub nóng, dựng tầng Regional Dispatcher / Aggregator (fan-out hình cây) VÀ gộp comment mỗi 500–1,000 ms theo từng `videoId`.',
          en: 'Fan-out optimization: instead of every gateway subscribing directly to millions of individual streams or a central Redis pub/sub node, introduce an intermediate Regional Dispatcher / Aggregator layer (tree fan-out) OR have gateways batch comments every 500–1,000 ms per `videoId`.',
        },
        {
          vi: 'Hạ cấp mượt trên mega-stream: lấy mẫu / tiết lưu tốc độ hiển thị (vd tối đa 10–20 comment/s mỗi client) để UI đọc được và băng thông có trần.',
          en: 'Degrade gracefully on mega-streams: sample/throttle display rate (e.g., max 10–20 comments/sec rendered per client) so UIs remain readable and bandwidth stays bounded.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao chọn SSE thay vì WebSockets và Short Polling cho Live Comments?',
            en: 'Why choose SSE over WebSockets and Short Polling for Live Comments?',
          },
          answer: {
            vi: 'Short polling ở 1M người × 0.5 req/s = 500k req/s kể cả lúc vắng, tốn overhead header khổng lồ. WebSockets chạy được nhưng thêm độ phức tạp upgrade, ping/pong, auth tùy chỉnh khi client chủ yếu chỉ ĐỌC. Kết hợp REST `POST` với `SSE` một chiều tận dụng trọn HTTP/2 multiplexing, xuyên proxy sạch và tự reconnect bằng `Last-Event-ID`.',
            en: 'Short polling at 1M viewers × 0.5 req/s = 500k HTTP req/s even for quiet streams, with constant header overhead. WebSockets work, but add stateful upgrade complexity, ping/pong framing, and non-trivial auth when clients mostly just READ. Because posting a comment happens infrequently (~1 per few minutes per user) and viewing is strictly 1-way Server → Client, pairing standard REST `POST` with `SSE` delivers HTTP/2 multiplexing, proxy friendliness, and built-in `Last-Event-ID` reconnect.',
          },
        },
        {
          question: {
            vi: 'Một mega-stream có 1M người xem và 1,000 comment/s — làm sao ngăn 1 `videoId` nóng đốt cháy Redis Pub/Sub hay DB?',
            en: 'A single mega-stream has 1M viewers and 1,000 comments/s. How do you stop one hot `videoId` from melting Redis Pub/Sub or your database?',
          },
          answer: {
            vi: 'Ở phía ghi: gộp lô insert DB hoặc thêm hậu tố shard `(videoId, shardBucket)` (0..9 ngẫu nhiên cho stream nóng rồi gộp khi đọc). Ở phía đẩy: TUYỆT ĐỐI không đẩy 1,000 gói lẻ/s tới 1M socket — gom và lấy mẫu trong Dispatcher thành batch 1 giây (`tối đa 20 comment/lô`). Đồng thời dùng cây fan-out 2 tầng (Kafka partition → ~10 Regional Dispatchers → ~50 Edge SSE Gateways) để nguồn phát chỉ gửi 10 bản sao thay vì 1M.',
            en: 'First, on the write side, batch comment DB inserts or shard hot partitions using composite key `(videoId, shardBucket)` (e.g., random `0..9` bucket for hot streams, merged on read). Second, on the push side, NEVER send 1,000 individual pub/sub frames/sec to 1M sockets: aggregate and sample comments inside a per-video Dispatcher into 1-second micro-batches (`max 20 comments/batch`). Third, use a 2-tier fan-out tree (Kafka partition → ~10 Regional Dispatchers → ~50 Edge SSE Gateways) so upstream sends only 10 copies, not 1M copies.',
          },
        },
        {
          question: {
            vi: 'Người vào trễ hoặc mất mạng ngắn giữ đồng bộ mà không mất comment bằng cách nào?',
            en: 'How do late joiners and reconnecting clients stay consistent without missing comments?',
          },
          answer: {
            vi: 'Mỗi frame SSE đính cursor/timestamp đơn điệu `id:`. Khi reconnect, trình duyệt tự gửi `Last-Event-ID`; gateway tra ring buffer nhỏ trên RAM (giữ ~60 s gần nhất cho mỗi video đang live) để phát bù tức thì, và chỉ gọi DB lịch sử nếu khoảng trống lớn hơn 60 s.',
            en: 'Each SSE frame carries a monotonic cursor/timestamp `id:`. On reconnect, the browser automatically sends `Last-Event-ID`; the gateway checks a tiny in-memory ring buffer (last ~60 s of comments per active video) and replays missed events instantly, falling back to the DB history endpoint only if the gap exceeds 60 s.',
          },
        },
      ],
      buildingBlocks: [
        'bb-load-balancer',
        'bb-api-gateway',
        'bb-realtime-gateway',
        'bb-event-stream',
        'bb-wide-column',
        'bb-cache-redis',
      ],
      hint: {
        vi: 'Chọn REST POST + SSE cho bài live comment bất đối xứng một chiều, rồi giải nút thắt mega-stream bằng micro-batching và cây Regional Dispatcher.',
        en: 'Choose REST POST + SSE for asymmetric 1-way live comments, then solve the mega-stream fan-out with batching + regional dispatcher tree.',
      },
      edgeCases: [
        {
          vi: 'Render thẳng 1,000 DOM node/giây không tiết lưu làm đơ trình duyệt di động lúc stream bùng nổ',
          en: 'Unthrottled UI rendering 1,000 DOM nodes/sec crashing mobile browsers during viral streams',
        },
        {
          vi: 'Một `videoId` quá nóng bão hòa đúng 1 partition DB (giảm tải bằng write bucketing + batching bất đồng bộ)',
          en: 'One hot `videoId` saturating a single DB partition key (mitigate with write bucketing + async batching)',
        },
        {
          vi: 'Reverse proxy giữ đệm SSE khiến comment đổ dồn từng cục sau 30 giây thay vì mượt mỗi 1 giây',
          en: 'Reverse proxy buffering SSE responses so comments arrive in awkward 30-second bursts instead of every 1 second',
        },
      ],
    },
  ],
});
