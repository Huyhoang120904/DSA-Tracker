import { defineWeek, type DesignLesson } from '@/content/schema';

export const week12 = defineWeek<DesignLesson>({
  week: 12,
  phase: 4,
  title: {
    vi: 'Thiết kế sản phẩm: Real-time, Media & Vị trí',
    en: 'Product Designs: Real-time, Media & Location',
  },
  subtitle: {
    vi: 'Ghép toàn bộ building blocks qua bài chat, video, cloud sync, đặt xe, autocomplete và quảng cáo.',
    en: 'Combine every building block across chat, video, cloud sync, ride matching, search, and ads.',
  },
  shortLabel: {
    vi: 'Thiết kế sản phẩm kinh điển',
    en: 'Classic Product Designs',
  },
  topicKey: 'Product Designs',
  lessonTopic: 'Product Designs: Real-time, Media & Location',
  focusPatterns: ['End-to-End Composition', 'Media Pipelines', 'Real-time Fan-Out', 'Geo & Aggregation'],
  prerequisites: [6, 7, 8],
  mindmap: { cx: 380, y: 784 },
  resourceIds: [
    'sd-hello-breakdowns',
    'sd-uber-blog',
    'sd-netflix-blog',
    'sd-bytebytego-101',
    'sd-tih-behavioral',
    'sd-hello-delivery',
    'sd-kafka-intro',
  ],
  capsule: {
    title: {
      vi: 'Behavioral: Giải thích trade-off & thể hiện level',
      en: 'Behavioral: Explaining Trade-offs & Signaling Level',
    },
    category: 'Behavioral',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Ứng viên senior chủ động dẫn dắt buổi phỏng vấn, nêu rõ giả định và giải thích vì sao loại bỏ phương án khác.',
        en: 'Senior candidates drive the conversation, explicitly state assumptions, and justify why they rejected an alternative.',
      },
      {
        vi: 'Mọi lựa chọn đều có giá: nói trước điểm sẽ gãy đầu tiên khi tải tăng 10× hoặc rớt 1 region.',
        en: 'Every choice has a cost: say what breaks first under 10× traffic or a regional outage before the interviewer asks.',
      },
      {
        vi: 'Tránh nhồi buzzword — chỉ đưa Kafka, Redis hay microservices vào khi gắn với yêu cầu hoặc bottleneck cụ thể.',
        en: 'Avoid buzzword soup — only add Kafka, Redis, or microservices when tied to a specific requirement or bottleneck.',
      },
      {
        vi: 'Chuẩn bị 2–3 câu chuyện production thật có số liệu tải, xử lý sự cố hoặc bảo vệ trade-off liên team.',
        en: 'Prepare 2–3 real production stories showing measurable scale, failure recovery, or cross-team design trade-offs.',
      },
    ],
    interviewPrompt: {
      vi: 'Kể về một quyết định trade-off kiến trúc bạn từng bảo vệ trên production. Bạn đã loại phương án nào và điều gì gãy sau đó?',
      en: 'Tell me about a system design trade-off you defended in production. What alternative did you reject and what broke later?',
    },
    resourceIds: ['sd-tih-behavioral', 'sd-hello-delivery'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 11,
    mentalModel: {
      vi: 'Khi bước vào các bài thiết kế sản phẩm trọn vẹn (Chat, YouTube, Dropbox, Uber, Autocomplete, Job Scheduler, Ad Click Aggregator), đừng cố phát minh mọi thứ từ đầu. Mỗi sản phẩm là một phép ghép của 3–4 pattern cốt lõi bạn đã học: **Stateful Connection Routing** (Chat), **Blob Pipeline + CDN** (YouTube/Dropbox), **Geospatial + Low-latency Matching** (Uber), **In-memory Prefix Trie** (Autocomplete), hoặc **Event Stream + Windowed Aggregation** (Ad Clicks).',
      en: 'Full product designs (Chat, YouTube, Dropbox, Uber, Autocomplete, Job Scheduler, Ad Click Aggregator) rarely require exotic new inventions. Each combines 3–4 recurring building blocks: **Stateful Connection Routing** (Chat), **Blob Pipeline + CDN** (YouTube/Dropbox), **Geospatial Indexing** (Uber), **In-Memory Prefix Trie** (Autocomplete), or **Stream Windowed Aggregation** (Ad Clicks).',
    },
    analogy: {
      vi: 'Giống nấu một bữa tiệc lớn từ những kỹ thuật bếp cơ bản: một khi bạn thuần thục áp chảo, hầm, lên men và căn lửa, mỗi món phức tạp chỉ là biết chọn đúng tổ hợp kỹ thuật nào và điều phối thứ tự phục vụ cho đúng giờ.',
      en: 'Like running a restaurant kitchen from core culinary techniques: once you know searing, braising, emulsifying, and timing, every signature dish is just recognizing which techniques to combine and where bottlenecks live.',
    },
    diagramCaption: {
      vi: 'Kiến trúc tổng hợp WhatsApp-style Chat: Clients ↔ WebSocket Gateway (stateful) ↔ Session Registry (Redis) ↔ Message Service ↔ Wide-Column DB + Push Fan-out.',
      en: 'Composite WhatsApp-style chat architecture: Clients ↔ stateful WebSocket Gateway ↔ Redis session registry ↔ Message Service ↔ Wide-Column store + offline Push fan-out.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Tin nhắn 2 chiều độ trễ thấp, typing indicator, presence online/offline (WhatsApp/Slack)',
          en: 'Low-latency bidirectional messaging, typing indicators, presence (WhatsApp/Slack)',
        },
        pattern: 'Stateful WS Gateway + Wide-Column DB',
        complexity: 'RAM per conn · Pub/Sub routing',
        why: {
          vi: 'Giữ hàng triệu kết nối TCP lâu dài tại gateway; ánh xạ `user_id → gateway_node` trong Redis; lưu tin nhắn theo `(conversation_id, msg_id)`.',
          en: 'Hold millions of long-lived connections at edge gateways; track `user_id → node` in Redis; partition message history by `(conversation_id, msg_id)`.',
        },
      },
      {
        signal: {
          vi: 'Tải lên & phân phối file nhị phân cực lớn (YouTube video, Dropbox sync)',
          en: 'Uploading & distributing large binary media (YouTube, Dropbox)',
        },
        pattern: 'Presigned URL + Chunking + Async DAG + CDN',
        complexity: 'Decoupled bandwidth & compute',
        why: {
          vi: 'Cho client upload trực tiếp lên Object Storage bằng multipart/chunked URL để tránh nghẽn app server; transcode HLS/DASH chạy nền.',
          en: 'Keep multi-GB bytes off app servers via presigned chunked uploads to Object Storage; transcode adaptive bitrates asynchronously and serve via CDN.',
        },
      },
      {
        signal: {
          vi: 'Ghi vị trí di động tần suất cao và tìm tài xế gần nhất (Uber/Grab)',
          en: 'High-frequency GPS pings & nearest-driver matching (Uber)',
        },
        pattern: 'In-memory Geo Index (H3/Geohash) + Redis',
        complexity: 'High write QPS · Ephemeral state',
        why: {
          vi: 'Tọa độ tài xế thay đổi mỗi 4s nên không ghi thẳng xuống disk RDBMS; cập nhật vào Redis/in-memory shard theo ô H3/geohash.',
          en: 'Driver coordinates expire in seconds—avoid RDBMS write amplification by updating ephemeral H3/geohash cell indexes in memory.',
        },
      },
      {
        signal: {
          vi: 'Đếm sự kiện khổng lồ gần real-time & chống tính trùng (Ad Click Aggregator)',
          en: 'High-volume real-time event counting with dedup (Ad Click Aggregator)',
        },
        pattern: 'Kafka + Flink Windowing + OLAP DB',
        complexity: 'Event-time watermarks · At-least-once',
        why: {
          vi: 'Xử lý sự kiện đến trễ/lặp bằng event-time window + watermark + dedup key; flush rollup theo phút vào OLAP/ClickHouse.',
          en: 'Handle late and duplicate clicks with event-time watermarks and idempotent window aggregation before sinking minute rollups to OLAP.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Bảng ánh xạ nhanh Product Prompt → Pattern cốt lõi & Key Bottleneck',
        en: 'Product Prompt → Core Pattern & Bottleneck Blueprint',
      },
      code: `Chat (WhatsApp)      : WS Gateways (stateful) + Redis user->gw + Cassandra (chat_id, msg_id)
                       Bottleneck: hot group fan-out, offline sync, ordering per chat.
Video (YouTube)      : Presigned multipart upload -> S3 raw -> Kafka -> Transcode DAG (HLS/DASH) -> CDN
                       Bottleneck: egress bandwidth cost, multi-bitrate transcode tail latency.
File Sync (Dropbox)  : Content-defined chunks (4MB SHA-256 dedup) -> S3 blocks + Metadata SQL + WS notify
                       Bottleneck: concurrent edit conflicts, delta sync bandwidth.
Ride Match (Uber)    : Driver WS/HTTP 4s ping -> H3 cell index (Redis) -> Offer Lock (15s TTL)
                       Bottleneck: write QPS of live GPS, double-dispatching one driver.
Autocomplete         : In-memory Prefix Trie (top-k precomputed per node) <- Offline Spark/Stream rollup
                       Bottleneck: p99 < 100ms, safe hot updates without rebuilding live Trie.
Job Scheduler        : DB/Cron schedule + Time-wheel/Delay Queue -> Kafka -> Idempotent Workers + Lease
                       Bottleneck: thundering herd at :00:00, zombie worker recovery.
Ad Click Aggregator  : Click API -> Kafka -> Flink (watermark + dedup + 1-min tumbling window) -> OLAP
                       Bottleneck: late/out-of-order events, click fraud, reconcilable billing.`,
    },
    dryRun: {
      input: 'User A gửi tin nhắn có kèm video ngắn cho nhóm 50 người trong WhatsApp; 10 người đang offline.',
      steps: [
        {
          vi: 'Bước 1 — Upload media song song: App của A xin presigned URL, tải video trực tiếp lên Object Storage (S3), nhận `media_id` và thumbnail nén qua async transcode.',
          en: 'Step 1 — Out-of-band media upload: A requests a presigned URL, uploads video chunks straight to Object Storage, and receives a `media_id` while background workers create compressed previews.',
        },
        {
          vi: 'Bước 2 — Persist & Assign ID: A gửi payload văn bản + `media_id` qua WebSocket Gateway. Message Service cấp `msg_id` (Snowflake/Lamport tăng dần theo chat) và ghi bền vững vào Wide-Column DB theo partition `conversation_id`.',
          en: 'Step 2 — Persist with monotonic ID: A sends text + `media_id` over WebSocket. The Message Service assigns a time-ordered `msg_id` and persists it to Wide-Column storage partitioned by `conversation_id`.',
        },
        {
          vi: 'Bước 3 — Online Fan-out: Gateway tra danh sách 50 thành viên, tìm Redis mapping `user_id → ws_gateway_node` của 40 người đang online và đẩy tin nhắn trực tiếp qua internal gRPC/Redis Pub/Sub (nhóm lớn >1.000 người dùng pull inbox để tránh storm).',
          en: 'Step 3 — Online delivery: The service resolves the 50 group members, checks Redis for active `user_id → gateway_node` sessions for the 40 online users, and pushes via internal routing.',
        },
        {
          vi: 'Bước 4 — Offline Push & Ack: Với 10 người offline, event đẩy vào Kafka → Push Notification Worker gọi APNs/FCM. Khi họ mở app, client gửi `last_seen_msg_id` để kéo đúng phần tin nhắn còn thiếu.',
          en: 'Step 4 — Offline sync & push: Offline members receive APNs/FCM wakeups via Kafka workers. Upon reconnect, clients send `last_seen_msg_id` to pull exact missed deltas.',
        },
      ],
      output: 'Người online nhận <150 ms, người offline nhận push và đồng bộ đầy đủ không mất/lặp tin nhắn.',
    },
    pitfalls: [
      {
        vi: 'Cho video/file nhiều GB chảy xuyên qua application server (chế độ proxy): làm đầy băng thông NIC, tốn RAM và gây sập API thông thường.',
        en: 'Streaming multi-GB uploads or downloads through application servers saturates NIC bandwidth and starves lightweight API requests.',
      },
      {
        vi: 'Trong Chat/Group lớn (10.000+ thành viên), lưu 1 bảng inbox cho từng user và fan-out ghi 10.000 lần cho 1 tin nhắn (write amplification khổng lồ).',
        en: 'Fanning out a single message in a 10,000-member group to 10,000 per-user inbox rows explodes write amplification—switch large channels to pull-on-read by `group_id`.',
      },
      {
        vi: 'Trong Ad Click Aggregator, dùng `processing time` thay vì `event time` khi gom nhóm theo phút: sự kiện bị nghẽn mạng đến trễ sẽ bị đếm sai sang phút tiếp theo.',
        en: 'Aggregating ad clicks by processing time rather than event time misattributes delayed clicks to the wrong minute bucket—always explain watermarks.',
      },
      {
        vi: "Trong Autocomplete, chọc thẳng SQL `LIKE 'abc%'` xuống DB mỗi lần gõ phím thay vì giữ Trie phân mảnh trên RAM có sẵn Top-K ở mỗi node.",
        en: "Hitting SQL `LIKE 'prefix%'` on every keystroke instead of serving precomputed top-k results from a memory-resident Trie fails the 100 ms latency target.",
      },
    ],
    deepDiveSections: [
      {
        id: 'w11-realtime-media',
        title: {
          vi: 'Chat Real-time & Media Pipeline: Stateful Edge vs Stateless Compute',
          en: 'Stateful Chat Edges vs Asynchronous Media Pipelines',
        },
        explanation: {
          vi: 'Điểm chung của WhatsApp và YouTube là cả hai phải tránh nghẽn ở tầng ứng dụng trung tâm nhưng theo hai cách ngược nhau. Chat giữ trạng thái TCP lâu dài ở rìa (WebSocket Gateway) và chuyển logic nghiệp vụ ra Message Service stateless phía sau; mỗi gateway node có thể gánh ~50k–100k kết nối nhàn rỗi nếu tuning OS file descriptor (`ulimit`, `epoll`). Ngược lại, YouTube giữ upload hoàn toàn đi thẳng tới Object Storage rồi chạy một DAG worker chuyển mã song song theo từng chunk để xuất nhiều độ phân giải (360p → 4K) theo chuẩn HLS/DASH.',
          en: 'WhatsApp and YouTube both protect the stateless middle tier, via opposite patterns. Chat terminates persistent sockets on stateful WebSocket gateways (50k–100k idle conns per node via `epoll` tuning) backed by stateless services. YouTube routes heavy bytes directly to Object Storage via presigned URLs, then fans video chunks across a transcoding DAG to generate adaptive bitrate manifests (HLS/DASH) served from CDN edges.',
        },
        bullets: [
          {
            vi: 'Chat message ordering: không dựa vào đồng hồ máy client. Dùng Snowflake/sequence per conversation và client deduplicate theo `client_msg_id`.',
            en: 'Never order chat messages by client wall clocks; assign per-conversation sequences or time-sorted IDs and deduplicate retries via `client_msg_id`.',
          },
          {
            vi: 'YouTube chunked transcode: cắt video 2h thành đoạn 5–10s chạy song song để rút thời gian xử lý từ vài giờ xuống vài phút.',
            en: 'Split long uploads into 5–10 s chunks transcoded in parallel so 2-hour videos become playable in minutes instead of hours.',
          },
          {
            vi: 'Dropbox content-defined chunking (4 MB) + SHA-256 hash: chỉ upload lại phần byte thay đổi (delta sync) và tự deduplicate các file giống nhau.',
            en: 'Dropbox-style fixed/content-defined chunking with SHA-256 hashes enables delta sync and cross-file deduplication.',
          },
        ],
        keyInsight: {
          vi: 'Tách biệt rõ **Control Plane** (metadata, auth, routing — nhẹ, cần latency thấp) khỏi **Data Plane** (video bytes, file chunks — nặng, tối ưu throughput & CDN egress).',
          en: 'Always draw a clean boundary between the **Control Plane** (metadata, auth, routing) and the **Data Plane** (media bytes, chunk transfers, CDN).',
        },
      },
      {
        id: 'w11-geo-autocomplete',
        title: {
          vi: 'Uber Geo-matching & Search Autocomplete: Precompute để đạt p99 thấp',
          en: 'Low-Latency Geo-Matching & Prefix Autocomplete',
        },
        explanation: {
          vi: 'Cả Uber lẫn Search Autocomplete đều không thể quét toàn bộ dữ liệu lúc user hỏi. Uber chia bản đồ thành lưới ô (H3 hexagonal hoặc Geohash) và chỉ quét 1 ô hiện tại cùng các ô kề cận (~7 ô H3) trong RAM để tìm tài xế trống trong vài mili-giây. Autocomplete lưu sẵn danh sách Top-5/Top-10 từ khóa phổ biến ngay tại TỪNG node của cây Trie — nhờ đó tra cứu prefix độ dài `p` chỉ tốn đúng `O(p)` thao tác mà không phải duyệt cả cây con phía dưới.',
          en: 'Neither Uber nor Search Autocomplete can afford full scans on the read path. Uber indexes live drivers into spatial cells (H3 hexagons or Geohash) and probes only the rider’s cell plus immediate neighbors (~7 cells) in memory. Autocomplete precomputes the top-K suggestions at every Trie node so lookups run in `O(prefix_len)` without traversing subtrees.',
        },
        bullets: [
          {
            vi: 'Uber dispatch race: 2 rider gần nhau có thể được ghép với cùng 1 tài xế. Giải quyết bằng atomic driver offer lock với TTL 15s (từ chối/hết giờ tự chuyển tài xế kế tiếp).',
            en: 'Prevent double-dispatching a driver via an atomic 15-second offer lease; timeouts or declines cascade automatically to the next candidate.',
          },
          {
            vi: 'H3 (lục giác) ưu điểm hơn Geohash (chữ nhật): mọi ô kề cạnh đều cách tâm một khoảng xấp xỉ nhau, giảm sai lệch góc.',
            en: 'Uber H3 hexagons beat rectangular Geohash cells because all 6 neighbors share uniform center-to-center distance.',
          },
          {
            vi: 'Autocomplete cập nhật offline (build Trie mới mỗi giờ/ngày rồi swap atomic trên RAM) thay vì ghi trực tiếp vào live Trie khi người dùng đang gõ.',
            en: 'Rebuild Trie snapshots offline from aggregated query logs and hot-swap atomically in memory to avoid lock contention on hot prefixes.',
          },
        ],
        keyInsight: {
          vi: 'Khi đề bài yêu cầu p99 < 100 ms trên dữ liệu động, câu trả lời gần như luôn là **phân vùng không gian/tiền tố + tính sẵn kết quả (precompute) ở RAM**.',
          en: 'When a product demands sub-100 ms p99 over dynamic datasets, combine spatial/prefix partitioning with precomputed in-memory views.',
        },
      },
      {
        id: 'w11-scheduler-adclick',
        title: {
          vi: 'Distributed Job Scheduler & Ad Click Aggregator',
          en: 'Distributed Job Scheduler & Stream Ad Aggregation',
        },
        explanation: {
          vi: 'Hai bài này đại diện cho nửa "hệ thống nền" của product design. Job Scheduler giải quyết độ tin cậy thực thi: đảm bảo hàng triệu tác vụ cron hoặc trễ (delayed jobs) chạy đúng giờ, không mất việc khi worker chết và không chạy chồng nhau (at-least-once + idempotent handler). Ad Click Aggregator lại tập trung vào độ chính xác của luồng thống kê khổng lồ: nhận hàng trăm nghìn click/giây, loại bỏ trùng lặp/gian lận, đếm theo cửa sổ event-time và đối soát lại (reconciliation) bằng batch job để hóa đơn quảng cáo không sai một xu.',
          en: 'These two problems represent backend infrastructure depth. A Job Scheduler guarantees reliable delayed or cron execution across crashing workers via durable leases and idempotent tasks. An Ad Click Aggregator processes massive clickstreams with deduplication, event-time windowing, and lambda/kappa batch reconciliation so advertiser invoices remain exact.',
        },
        bullets: [
          {
            vi: 'Job Scheduler chống thundering herd giờ chẵn (`:00`): thêm jitter giây ngẫu nhiên hoặc sharded timer wheel + phân tầng ưu tiên hàng đợi.',
            en: 'Smooth `:00` cron spikes using slight schedule jitter, sharded time buckets, and priority queues separating SLA-critical tasks from bulk jobs.',
          },
          {
            vi: 'Ad Click watermarking: giữ cửa sổ mở thêm ví dụ 2 phút sau khi qua mốc để đón event trễ; click trễ hơn nữa ghi vào side-output cho batch job cuối ngày cộng bù.',
            en: 'Configure watermarks (e.g., 2-minute late-event tolerance) for real-time dashboards and route ultra-late events to batch reconciliation.',
          },
          {
            vi: 'Chống double-counting trên Kafka/Flink: gắn `impression_id`/`click_id` duy nhất và dùng checkpoint + idempotent upsert vào OLAP.',
            en: 'Attach unique `click_id` tokens to every ad URL and combine Flink checkpoints with idempotent OLAP upserts.',
          },
        ],
        keyInsight: {
          vi: 'Mọi đường ống tính tiền/hóa đơn đều nên có **Speed Layer** (phản hồi nhanh để advertiser theo dõi) + **Reconciliation Batch Layer** (chính xác tuyệt đối để chốt sổ).',
          en: 'Billing-sensitive analytics pair a fast streaming path for live dashboards with a deterministic batch reconciliation pass for invoicing.',
        },
      },
      {
        id: 'w11-behavioral-leveling',
        title: {
          vi: 'Kỹ năng Behavioral: Giải thích Trade-off & Tín hiệu phân cấp (Leveling)',
          en: 'Behavioral Craft: Explaining Trade-offs & Leveling Signals',
        },
        explanation: {
          vi: 'Rất nhiều kỹ sư giỏi kỹ thuật vẫn rớt vòng Senior/Staff vì trả lời theo kiểu kể lể "em code xong rồi nó chạy". Khi dùng khung STAR (Situation → Task → Action → Result), hội đồng chấm điểm dựa vào chất lượng **trade-off** bạn đã cân nhắc và phạm vi ảnh hưởng: Mid-level nói về tối ưu cục bộ (latency/RAM của hàm); Senior nói về phạm vi MVP, nợ kỹ thuật vs deadline, rủi ro vận hành; Staff+ nói về chiến lược đa team, chi phí cơ hội và bài học hệ thống lâu dài.',
          en: 'Strong engineers still miss Senior/Staff bars when behavioral answers merely list tasks completed. Hiring committees evaluate STAR stories (Situation, Task, Action, Result) by the caliber of **trade-offs** articulated and scope owned: Mid-level covers local technical constraints; Senior weighs scope, tech debt, and delivery risk; Staff+ frames cross-team alignment, opportunity cost, and durable organizational leverage.',
        },
        bullets: [
          {
            vi: 'Luôn chuẩn bị 5–6 câu chuyện cốt lõi xoay quanh: sự cố production lớn, bất đồng kỹ thuật với đồng nghiệp/PM, dự án mơ hồ phải tự đóng khung, quyết định cắt scope để kịp tiến độ, và mentoring người khác.',
            en: 'Prepare 5–6 versatile stories: a tough production incident, technical disagreement, ambiguous project scoping, pragmatic trade-off under a deadline, and mentoring.',
          },
          {
            vi: 'Dùng đại từ "tôi" (I) rõ ràng cho hành động và quyết định của chính mình — tránh ẩn toàn bộ sau "chúng tôi" (we).',
            en: 'Use "I" for your specific judgment calls and execution rather than hiding behind vague "we" statements.',
          },
          {
            vi: 'Chốt Result bằng con số cụ thể (p99 giảm từ 800 ms xuống 120 ms, tiết kiệm $4k/tháng) + 1 câu rút kinh nghiệm (Reflection).',
            en: 'Quantify outcomes (p99 cut from 800 ms to 120 ms, $4k/mo saved) and close with one concise reflection on what you would change today.',
          },
        ],
        keyInsight: {
          vi: 'Người phỏng vấn không tìm giải pháp hoàn hảo không tì vết — họ tìm người hiểu rõ mình đã *đánh đổi cái gì* và *tại sao chọn hướng đó*.',
          en: 'Interviewers rarely look for flawless choices—they look for engineers who explicitly articulate what they gave up and why the trade-off fit the context.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w11-q1',
        quote: {
          vi: 'Ở các vòng phỏng vấn Senior và Staff, điều tạo nên khác biệt không phải kể lại đúng mọi chi tiết code mà là cách bạn chủ động nêu phương án thay thế, giải thích trade-off rõ ràng và sở hữu kết quả đo được bằng số.',
          en: 'In Senior and Staff interviews, differentiation comes from weighing alternatives openly, articulating clear trade-offs, and anchoring results to concrete, measurable impact.',
        },
        takeaway: {
          vi: 'Tóm lược từ Tech Interview Handbook: với mỗi câu chuyện STAR, hãy dành ít nhất 1/3 thời lượng để nói về các lựa chọn đã loại bỏ và lý do.',
          en: 'Paraphrased from Tech Interview Handbook: spend a meaningful slice of every STAR story explaining the options you rejected and why.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Behavioral Interviews for Software Engineers',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
        resourceId: 'sd-tih-behavioral',
      },
      {
        id: 'w11-q2',
        quote: {
          vi: 'Mọi bài thiết kế sản phẩm phức tạp trên Hello Interview đều bám chung một xương sống 5 bước: Requirements → Core Entities → API → High-Level Design → Deep Dives — đi đúng nhịp giúp bạn không lạc đề và để dành đủ thời gian ghi điểm ở phần khó nhất.',
          en: 'Strong system design walkthroughs follow a repeatable five-step spine—Requirements, Core Entities, API, High-Level Design, and Deep Dives—preserving time for the hardest scaling bottlenecks.',
        },
        takeaway: {
          vi: 'Tóm lược từ Hello Interview Delivery Framework: giữ tốc độ HLD xong trước phút 25–27 để có trọn 15 phút đào sâu trade-off.',
          en: 'Paraphrased from Hello Interview: aim to finish HLD around minute 25–27 so you protect 15 minutes for deep dives.',
        },
        sourceName: 'Hello Interview',
        articleTitle: 'System Design in a Hurry — Delivery Framework',
        url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
        resourceId: 'sd-hello-delivery',
      },
    ],
    miniQuiz: [
      {
        id: 'w11-quiz-1',
        question: {
          vi: 'Trong thiết kế YouTube, tại sao ta dùng presigned URL để client upload trực tiếp lên S3 thay vì gửi multipart file qua backend API server?',
          en: 'In YouTube design, why use presigned URLs so clients upload directly to Object Storage instead of proxying through app servers?',
        },
        answer: {
          vi: 'File video rất lớn (hàng trăm MB tới nhiều GB). Đẩy qua app server sẽ chiếm hết băng thông mạng, thread worker và RAM, làm nghẽn cả các API nhẹ (like/comment/search). Presigned URL ủy quyền ghi tạm thời, giúp scale trực tiếp bằng hạ tầng S3.',
          en: 'Large video payloads saturate app server NIC bandwidth, threads, and memory, starving lightweight APIs. Presigned URLs grant scoped upload access straight into infinitely scalable Object Storage.',
        },
      },
      {
        id: 'w11-quiz-2',
        question: {
          vi: 'Trong Uber, tại sao không ghi tọa độ tài xế mỗi 4 giây thẳng xuống PostgreSQL với index B-Tree truyền thống?',
          en: 'In Uber, why avoid writing every driver GPS ping every 4 seconds directly into a B-Tree indexed PostgreSQL table?',
        },
        answer: {
          vi: 'Với 1 triệu tài xế đang hoạt động, tải ghi lên tới 250.000 writes/giây. Dữ liệu vị trí cũ nhanh chóng lỗi thời chỉ sau vài giây; ghi liên tục xuống disk B-Tree gây write amplification khổng lồ và thrashing index. Dùng in-memory/Redis Geo/H3 index cho live location và batch xuống storage lạnh cho analytics.',
          en: 'One million active drivers produce ~250k writes/sec of ephemeral coordinates. Continuous random disk updates thrash B-Tree indexes. Keep live positions in sharded Redis/in-memory H3 indexes and stream historical breadcrumbs asynchronously to analytics storage.',
        },
      },
      {
        id: 'w11-quiz-3',
        question: {
          vi: 'Trong Ad Click Aggregator, khái niệm "watermark" dùng để giải quyết vấn đề gì?',
          en: 'In an Ad Click Aggregator, what problem does a stream watermark solve?',
        },
        answer: {
          vi: 'Click từ điện thoại hoặc mạng di động thường đến trễ hoặc sai thứ tự so với thời điểm bấm thật (`event_time`). Watermark cho stream processor (Flink) biết nên chờ thêm bao lâu trước khi coi một cửa sổ thời gian là "đã hoàn tất" và chốt kết quả, đồng thời tách click quá trễ sang luồng đối soát batch.',
          en: 'Mobile clicks often arrive late or out of order relative to `event_time`. A watermark tells Flink how long to wait before closing a time window and emitting totals, routing ultra-late events to batch reconciliation.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w11-chat-whatsapp',
      day: 0,
      title: 'Design a Chat System (WhatsApp)',
      difficulty: 'Hard',
      pattern: 'Stateful WebSocket Gateway + Session Map + Wide-Column DB',
      exerciseType: 'design',
      timeboxMinutes: 60,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview — System Design Breakdowns',
      prompt: {
        vi: 'Thiết kế hệ thống chat 1-1 và nhóm thời gian thực như WhatsApp hỗ trợ gửi tin tức thì, dấu đã gửi/đã nhận/đã đọc, trạng thái online, thông báo push khi offline và gửi ảnh/video cho 500M DAU.',
        en: 'Design a real-time 1-on-1 and group chat system like WhatsApp supporting instant messaging, delivery/read receipts, online presence, offline push notifications, and media attachments for 500M DAU.',
      },
      functionalRequirements: [
        {
          vi: 'Gửi/nhận tin nhắn 1-1 và nhóm (tới ~1.000 thành viên) real-time kèm lưu lịch sử.',
          en: 'Send/receive 1-on-1 and group messages (up to ~1,000 members) in real time with persisted history.',
        },
        {
          vi: 'Hiển thị trạng thái sent/delivered/read và online/last-seen.',
          en: 'Display sent/delivered/read ticks and online/last-seen presence indicators.',
        },
        {
          vi: 'Đồng bộ đầy đủ tin nhắn lỡ khi người dùng online lại hoặc chuyển thiết bị.',
          en: 'Sync missed messages seamlessly when a user reconnects from offline or switches devices.',
        },
        {
          vi: 'Hỗ trợ đính kèm ảnh/video qua luồng upload tách biệt.',
          en: 'Support image/video attachments via out-of-band upload.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ giao tin nhắn p99 < 150 ms trong cùng region.',
          en: 'Message delivery latency < 150 ms p99 within the same region.',
        },
        {
          vi: 'Thứ tự tin nhắn chặt chẽ theo từng hội thoại, không mất và không trùng tin.',
          en: 'Strict per-conversation ordering and zero lost or duplicated messages.',
        },
        {
          vi: 'Hỗ trợ 50M+ kết nối TCP bền bỉ đồng thời toàn cầu.',
          en: 'Support 50M+ concurrent persistent connections globally.',
        },
      ],
      estimation: {
        vi: '500M DAU × 100 tin/ngày = 50B tin/ngày (~580k tin/s TB, ~1,5M tin/s đỉnh). Payload text TB 100 B → 5 TB/ngày (~1,8 PB/năm trước nhân bản/media). 50M socket đồng thời / 50k kết nối mỗi pod WebSocket gateway ≈ 1.000 gateway node toàn cầu (~10 KB/conn ≈ 500 MB RAM overhead/pod).',
        en: '500M DAU, 100 messages/day/user = 50B messages/day (~580k msgs/s avg, ~1.5M msgs/s peak). Avg text payload 100 B -> 5 TB/day (~1.8 PB/year before replication/media). 50M concurrent sockets / 50k conns per tuned WebSocket gateway pod ≈ 1,000 gateway nodes globally (RAM ~10 KB/conn ≈ 500 MB/pod socket overhead).',
      },
      coreEntities: [
        'messages(conversation_id, msg_id_snowflake, sender_id, content, media_id, created_at)',
        'conversations(conversation_id, type, member_count, last_msg_id)',
        'user_sessions(user_id, device_id -> ws_gateway_node) in Redis',
        'user_inbox_cursor(user_id, conversation_id, last_delivered_id, last_read_id)',
      ],
      apiSketch: `WSS /v1/ws  (persistent TLS socket)
-> { "type": "SEND_MSG", "clientMsgId": "c-99", "conversationId": "conv-7", "text": "Hey!" }
<- { "type": "ACK", "clientMsgId": "c-99", "msgId": 7291042188 }
<- { "type": "DELIVER_MSG", "conversationId": "conv-7", "msgId": 7291042188, "from": "u-1" }

GET /v1/conversations/{id}/messages?after=7291042100&limit=50  (offline delta sync)`,
      highLevelDesign: [
        {
          vi: 'Duy trì kết nối bền bỉ tại **WebSocket Gateways** stateful (~50k–100k kết nối/node); lưu ánh xạ `user_id → gateway_node` trong Redis kèm heartbeat TTL.',
          en: 'Terminate persistent client connections on stateful **WebSocket Gateways** (~50k–100k idle conns/node); record `user_id → gateway_node` in Redis with heartbeat TTLs.',
        },
        {
          vi: 'Chuyển frame tin nhắn vào **Chat Services** stateless để dedup bằng `clientMsgId`, cấp `msg_id` tăng dần (Snowflake/sequence theo chat) và ghi bền vững vào **Wide-Column DB (Cassandra/ScyllaDB)** phân vùng theo `conversation_id`.',
          en: 'Route incoming frames to stateless **Chat Services** that deduplicate via `clientMsgId`, assign monotonic time-ordered `msg_id` (Snowflake/per-chat sequence), and write durably to **Wide-Column DB (Cassandra/ScyllaDB)** partitioned by `conversation_id`.',
        },
        {
          vi: 'Tra node gateway của người nhận trong Redis và đẩy tin trực tiếp qua internal gRPC/Redis Pub/Sub; với người offline thì đẩy Kafka → worker gọi APNs/FCM.',
          en: 'Look up recipients’ active gateway nodes in Redis and push live frames over internal gRPC/Redis Pub/Sub; trigger Kafka -> APNs/FCM push notifications for offline recipients.',
        },
        {
          vi: 'Upload media trực tiếp bằng presigned URL lên Object Storage + CDN để dữ liệu nặng không đi qua chat gateway.',
          en: 'Handle media uploads via presigned Object Storage URLs + CDN so binary bytes never touch chat gateways.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Làm sao đảm bảo thứ tự và chống trùng tin khi mạng di động chập chờn?',
            en: 'How do you handle ordering and deduplication when mobile networks flake out?',
          },
          answer: {
            vi: 'Không dựa vào đồng hồ máy client. Client đính UUID `clientMsgId` để retry an toàn (idempotent); backend cấp sequence tăng dần theo hội thoại (hoặc Snowflake ID) khi ghi bền vững. `ACK` trả về chuyển UI từ đồng hồ → 1 tick; xác nhận từ máy nhận chuyển sang 2 tick.',
            en: 'Never order by client clock. Clients attach a UUID `clientMsgId` for idempotency on retries; the backend assigns a monotonic per-conversation sequence (or Snowflake ID) on write and persists once. Returning an `ACK` transitions the client UI from clock -> single check; recipient ACK triggers double check.',
          },
        },
        {
          question: {
            vi: 'Làm sao tránh bão fan-out presence khi người dùng có 500 bạn bè chập chờn online/offline?',
            en: 'How do you avoid presence fan-out storms when a user with 500 friends flaps online/offline?',
          },
          answer: {
            vi: 'Heartbeat cập nhật Redis mỗi 30 s với TTL 60 s (trì hoãn 10 s trước khi phát sự kiện offline để chống nhấp nháy). Chỉ subscribe/lấy presence cho những người bạn đang hiển thị trên màn hình (active-chat subscription) thay vì broadcast cho toàn bộ danh bạ.',
            en: 'Heartbeat pings update Redis presence keys every 30 s with a 60 s TTL (debounce disconnect flaps by waiting 10 s before broadcasting offline). Only fetch/subscribe to presence for friends currently visible on screen (pull-on-view / active-chat subscription) rather than broadcasting to all 500 contacts globally.',
          },
        },
        {
          question: {
            vi: 'Lưu theo `(conversation_id, msg_id)` vs lưu hộp thư inbox riêng cho từng user trong nhóm lớn?',
            en: 'Per-conversation storage vs per-user inbox storage for large groups?',
          },
          answer: {
            vi: 'Lưu 1 bản duy nhất theo `(conversation_id, msg_id)` giữ write amplification = 1× ngay cả với nhóm 1.000 người (kèm cursor nhỏ `last_read_id` từng user). Bảng inbox theo từng user nhân bản ghi rất nặng (dù kiểu E2EE của WhatsApp chỉ giữ hàng đợi tạm chưa giao rồi xóa khi đã ACK).',
            en: 'Storing one copy per `(conversation_id, msg_id)` keeps write amplification at 1x even in a 1,000-person group (and pairs with small per-user `last_read_id` cursors). Per-user inbox tables explode writes on large groups, though WhatsApp-style E2EE keeps transient undelivered queues per device until ACK then deletes them from servers.',
          },
        },
      ],
      buildingBlocks: [
        'bb-realtime-gateway',
        'bb-cache-redis',
        'bb-wide-column',
        'bb-event-stream',
        'bb-object-storage',
      ],
      hint: {
        vi: 'Giữ WebSocket gateway thật mỏng (chỉ quản lý socket) và đẩy persistence, cấp ID, routing fan-out sang service stateless + Wide-Column DB.',
        en: 'Keep WebSocket gateways strictly thin (connection management only) and push persistence, ID assignment, and fan-out routing to stateless backend services + Wide-Column DB.',
      },
      edgeCases: [
        {
          vi: '1 pod WS gateway sập làm rơi 50k client cùng lúc (reconnect bắt buộc có exponential backoff + full jitter!).',
          en: 'WS gateway node crash drops 50k clients at once (reconnect with exponential backoff + full jitter!).',
        },
        {
          vi: 'Đồng bộ đa thiết bị (ánh xạ `user_id` tới danh sách `(device_id, gateway_node)`).',
          en: 'Multi-device sync for one user (map `user_id` to a list of `(device_id, gateway_node)` entries).',
        },
        {
          vi: 'Kênh thông báo/celebrity cực lớn (chuyển sang cơ chế pull hoặc shard fan-out worker).',
          en: 'Hot celebrity/broadcast channels (switch to pull-based delivery or shard fan-out workers).',
        },
        {
          vi: 'Partition wide-column phình quá lớn theo nhiều năm (chia bucket theo `(conversation_id, month)`).',
          en: 'Wide-column partition growing huge over years (bucket partition key by `(conversation_id, month)`).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w11-youtube',
      day: 1,
      title: 'Design YouTube (upload, transcode, adaptive streaming)',
      difficulty: 'Hard',
      pattern: 'Presigned Resumable Upload + Chunked Transcode DAG + CDN',
      exerciseType: 'design',
      timeboxMinutes: 60,
      referenceUrl: 'https://netflixtechblog.com/',
      referenceSource: 'Netflix Tech Blog — Media & Streaming Architecture',
      prompt: {
        vi: 'Thiết kế nền tảng chia sẻ và phát video trực tuyến như YouTube hỗ trợ upload video nhiều GB có thể tiếp tục (resumable), transcode đa độ phân giải (HLS/DASH) và phát mượt toàn cầu cho 1B người xem.',
        en: 'Design a video sharing and streaming platform like YouTube supporting resumable multi-GB uploads, multi-resolution adaptive bitrate transcoding (HLS/DASH), and low-rebuffering global playback for 1B viewers.',
      },
      functionalRequirements: [
        {
          vi: 'Upload video lớn (tới nhiều GB) hỗ trợ tạm dừng và tiếp tục.',
          en: 'Upload large videos (up to several GB) with pause/resume support.',
        },
        {
          vi: 'Chuyển mã (transcode) bất đồng bộ sang nhiều độ phân giải (360p–4K), nhiều codec kèm ảnh thumbnail.',
          en: 'Transcode uploaded videos asynchronously into multiple resolutions (360p–4K) and codecs with thumbnails.',
        },
        {
          vi: 'Phát video mượt bằng adaptive bitrate (HLS/DASH) tự co giãn theo băng thông mạng.',
          en: 'Stream videos smoothly via adaptive bitrate switching (HLS/DASH) adapting to user bandwidth.',
        },
        {
          vi: 'Phục vụ metadata video, lượt xem và lịch sử xem cơ bản.',
          en: 'Serve video metadata, view counts, and basic watch history.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ bắt đầu phát < 1–2 s toàn cầu nhờ cache CDN edge.',
          en: 'Playback start latency < 1–2 s globally via edge CDN caching.',
        },
        {
          vi: 'Upload chịu được đứt mạng di động mà không phải tải lại từ byte 0.',
          en: 'Upload pipeline must survive mobile disconnects without restarting from byte 0.',
        },
        {
          vi: 'Độ lệch đọc/ghi cực lớn (~100:1 đến 1000:1 lượt xem so với upload).',
          en: 'Extreme read/write skew (~100:1 to 1000:1 views vs uploads).',
        },
      ],
      estimation: {
        vi: '500k video mới/ngày (TB 100 MB thô = 50 TB/ngày thô; ~5× bản transcode = ~250 TB/ngày → ~90 PB/năm!). Streaming: 500M DAU × 30 phút/ngày ≈ 250M giờ/ngày. Với 3 Mbps TB (~1,35 GB/giờ), tổng băng thông egress ≈ 337 PB/ngày (~31 Tbps TB, ~70+ Tbps đỉnh!) — bắt buộc phải dựa vào CDN edge (>95% cache hit).',
        en: '500k new videos/day (avg 100 MB raw = 50 TB/day raw; ~5x transcoded variants = ~250 TB/day stored -> ~90 PB/year!). Streaming: 500M DAU * 30 min/day avg ≈ 250M hours/day. At 3 Mbps avg (~1.35 GB/hr), total egress ≈ 337 PB/day (~31 Tbps average, ~70+ Tbps peak!) — impossible without CDN edge offloading (>95% cache hit for popular videos).',
      },
      coreEntities: [
        'videos(video_id, owner_id, title, status: UPLOADING | PROCESSING | READY, duration_s, manifest_url)',
        'video_chunks(video_id, chunk_idx, resolution, codec, s3_path)',
        'upload_sessions(upload_id, video_id, uploaded_parts_json, expires_at)',
      ],
      apiSketch: `POST /v1/videos/uploads
{ "title": "System Design 101", "sizeBytes": 524288000, "contentType": "video/mp4" }
-> 201 { "videoId": "v-99", "uploadId": "up-1", "presignedPartUrls": ["https://s3.../part=1", ...] }

POST /v1/videos/v-99/complete   { "parts": [{ "partNum": 1, "etag": "..." }] }

GET /v1/videos/v-99/playback
-> 200 { "hlsManifestUrl": "https://cdn.../v-99/master.m3u8", "thumbnails": [...] }`,
      highLevelDesign: [
        {
          vi: 'Không đưa byte video qua app server: cấp **presigned multipart upload URLs** để client đẩy từng phần 5–10 MB thẳng lên **Object Storage (S3)** thô và resume được.',
          en: 'Keep video bytes off app servers: issue **presigned multipart upload URLs** so clients upload 5–10 MB chunks directly to raw **Object Storage (S3)** with client-side resume.',
        },
        {
          vi: 'Upload xong, S3 bắn event vào **Kafka** kích hoạt **Transcode DAG Orchestrator** cắt video theo keyframe thành đoạn 5–10 s và transcode song song (360p–4K, H.264/HEVC/AV1).',
          en: 'On upload completion, S3 emits an event into **Kafka**, triggering a **Transcode DAG Orchestrator** that splits the video into 5–10 s GOP-aligned chunks and transcodes them in parallel across worker pools (H.264/HEVC/AV1 across 360p–4K).',
        },
        {
          vi: 'Xuất manifest HLS/DASH `.m3u8`/`.mpd`, lưu các đoạn video lên S3 đã xử lý và đánh dấu `READY` trong DB metadata SQL.',
          en: 'Generate HLS/DASH `.m3u8`/`.mpd` adaptive manifests, upload encoded segments to processed Object Storage, and mark video `READY` in the metadata SQL DB.',
        },
        {
          vi: 'Phục vụ manifest và segment 5 s qua mạng **CDN** toàn cầu (edge cache + origin shield); cache metadata nóng trong Redis.',
          en: 'Serve manifest + 5 s video segments through a global **CDN** (multi-tier edge cache + origin shield) while caching hot metadata in Redis.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao phải cắt video thành các chunk 5–10 giây TRƯỚC khi transcode?',
            en: 'Why split videos into 5–10 second chunks BEFORE transcoding?',
          },
          answer: {
            vi: 'Transcode tuần tự video 4K dài 2 giờ trên một máy mất nhiều giờ đồng hồ. Cắt tại keyframe thành đoạn 5–10 s độc lập giúp 100 worker chạy song song, rút thời gian chờ xuống vài phút — ĐỒNG THỜI tạo sẵn đúng các segment HLS/DASH phục vụ tua nhanh và adaptive bitrate.',
            en: 'Serial transcoding of a 2-hour 4K video on one machine takes hours. Splitting at keyframes into independent 5–10 s segments lets 100 workers transcode in parallel, cutting turnaround time to minutes — AND produces exact HLS/DASH segments needed for instant seek and adaptive bitrate switching.',
          },
        },
        {
          question: {
            vi: 'Làm sao kiểm soát chi phí băng thông CDN khổng lồ giữa video viral và video ít người xem?',
            en: 'How do you control massive CDN egress costs for long-tail vs viral videos?',
          },
          answer: {
            vi: 'Cache mạnh nhóm top 10–20% video nóng (chiếm >80% lượt xem) tại edge PoP và máy chủ kiểu ISP Open Connect; lưu video đuôi dài ở tầng S3 rẻ kèm origin shield kéo khi cần. Chỉ transcode codec đắt tiền (4K/AV1) khi video vượt ngưỡng lượt xem nhất định.',
            en: 'Cache top 10–20% hot videos (driving >80% of views) aggressively at edge PoPs and ISP Open Connect–style caches; store cold long-tail videos in cheaper S3 storage tiers with origin-shielded pull on demand. Transcode exotic high-res codecs (4K/AV1) lazily only after a video crosses a view threshold.',
          },
        },
      ],
      buildingBlocks: ['bb-object-storage', 'bb-cdn', 'bb-event-stream', 'bb-sql-db', 'bb-cache-redis'],
      hint: {
        vi: 'Tách thật rõ **pipeline upload/transcode bất đồng bộ** (control plane + S3 multipart + Kafka + DAG workers) khỏi **luồng đọc phát video** (HLS/DASH qua CDN).',
        en: 'Clearly separate the **upload/transcode async pipeline** (control plane + S3 multipart + Kafka + DAG workers) from the **playback read path** (adaptive HLS/DASH segments via CDN).',
      },
      edgeCases: [
        {
          vi: 'Đứt mạng giữa chừng khi đang tải file 2 GB (resumable multipart lưu ETag từng part đã xong).',
          en: 'Network drop halfway through a 2 GB upload (resumable multipart tracks completed part ETags).',
        },
        {
          vi: 'File video lỗi làm crash transcoder pod (cô lập worker + giới hạn retry + DLQ + thông báo lỗi rõ).',
          en: 'Poison/corrupt video crashing a transcoder pod (isolate workers + retry limit + DLQ + clear user error).',
        },
        {
          vi: 'Bước kiểm duyệt bản quyền/nội dung an toàn trước khi bật trạng thái `PUBLIC`.',
          en: 'Live copyright/safety moderation gate before flipping status to `PUBLIC`.',
        },
        {
          vi: 'Video viral gây cache miss stampede đồng loạt ở các CDN PoP (gom request / origin shield).',
          en: 'Hot viral video causing cache miss stampede across CDN PoPs (request coalescing / origin shield).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w11-dropbox-drive',
      day: 2,
      title: 'Design Dropbox / Google Drive (chunking & sync)',
      difficulty: 'Hard',
      pattern: 'Content-Defined Chunking + SHA-256 Dedup + Metadata Sync',
      exerciseType: 'design',
      timeboxMinutes: 60,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview — System Design Breakdowns',
      prompt: {
        vi: 'Thiết kế dịch vụ lưu trữ và đồng bộ file đa thiết bị như Dropbox / Google Drive hỗ trợ file lớn, delta sync tiết kiệm băng thông, sửa offline, lịch sử phiên bản và chia sẻ nhóm.',
        en: 'Design a cloud file storage and multi-device sync service like Dropbox / Google Drive supporting large files, bandwidth-efficient delta updates, offline edits, file versioning, and sharing across devices.',
      },
      functionalRequirements: [
        {
          vi: 'Upload, download, đổi tên và xóa file/thư mục xuyên suốt desktop, web và mobile.',
          en: 'Upload, download, rename, and delete files/folders across desktop, web, and mobile clients.',
        },
        {
          vi: 'Chỉ đồng bộ phần dữ liệu thay đổi (delta sync) khi chỉnh sửa một file lớn.',
          en: 'Sync only modified portions (delta sync) when a user edits a large file.',
        },
        {
          vi: 'Thông báo nhanh tới mọi thiết bị online cùng tài khoản/thư mục chung khi có thay đổi.',
          en: 'Notify all online devices of the same user/shared folder quickly when changes occur.',
        },
        {
          vi: 'Giữ lịch sử version và xử lý an toàn xung đột sửa offline mà không làm mất dữ liệu.',
          en: 'Preserve file revision history and handle concurrent offline edits cleanly without data loss.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Strong consistency cho metadata và độ bền blob 11 số 9.',
          en: 'Strong metadata consistency and zero silent file loss (11 nines blob durability).',
        },
        {
          vi: 'Deduplicate các khối dữ liệu trùng nhau để tiết kiệm dung lượng và băng thông.',
          en: 'Deduplicate identical blocks across users/versions to reduce storage and bandwidth.',
        },
        {
          vi: 'Thông báo sync lan truyền trong < 2–5 s khi thiết bị đang online.',
          en: 'Fast sync notification propagation (< 2–5 s) when devices are online.',
        },
      ],
      estimation: {
        vi: '100M user đăng ký, 20M DAU, 100M lượt sửa/ngày (~1.160 sync commit/s TB, ~5k/s đỉnh). TB phần block thay đổi upload ~200 KB → 20 TB/ngày block mới (~7 PB/năm trước dedup; thường giảm 30–50% nhờ dedup SHA-256). Metadata: 1B file × 1 KB ≈ 1 TB (sharded Postgres/MySQL).',
        en: '100M registered users, 20M DAU, 100M file edits/day (~1,160 sync commits/s avg, ~5k/s peak). Avg modified chunk upload ~200 KB -> 20 TB/day new unique blocks (~7 PB/year before dedup; often 30–50% savings with SHA-256 block dedup). Metadata: 1B files * 1 KB ≈ 1 TB (sharded Postgres/MySQL).',
      },
      coreEntities: [
        'files(file_id, namespace_id, path, latest_version_id, is_deleted)',
        'file_versions(version_id, file_id, parent_version_id, block_hash_list, size_bytes, author_id)',
        'blocks(sha256_hash, s3_key, size_bytes, ref_count)',
        'sync_cursors(device_id, namespace_id, last_applied_seq)',
      ],
      apiSketch: `POST /v1/sync/preflight
{ "fileId": "f-12", "baseVersion": 4, "blockHashes": ["h1", "h2", "h3_new"] }
-> 200 { "missingHashes": ["h3_new"], "presignedUploadUrls": { "h3_new": "https://s3..." } }

POST /v1/sync/commit
{ "fileId": "f-12", "baseVersion": 4, "blockHashes": ["h1", "h2", "h3_new"] }
-> 200 { "newVersion": 5 } | 409 CONFLICT { "serverVersion": 5 }

GET /v1/sync/delta?cursor=88412  (long-poll or triggered via WebSocket ping)`,
      highLevelDesign: [
        {
          vi: 'Client watcher trên máy cắt file thành **chunk 4 MB theo nội dung (content-defined chunking)**, nén & băm **SHA-256**, gọi `preflight` để chỉ upload các block còn thiếu thẳng lên **Object Storage (S3)**.',
          en: 'Desktop client watcher detects local changes, splits files into **4 MB content-defined chunks** (rolling hash), compresses & hashes each with **SHA-256**, and calls `preflight` so only missing blocks upload directly to **Object Storage (S3)**.',
        },
        {
          vi: 'Upload block xong, client gọi `commit` kèm `baseVersion` tới **Metadata Service** (SQL shard), chỉ tạo `file_version` mới bất biến khi `baseVersion == latest_version`.',
          en: 'Once chunks finish uploading, client calls `commit` with `baseVersion` against the **Metadata Service** (sharded SQL DB), appending an immutable `file_version` record only if `baseVersion == latest_version`.',
        },
        {
          vi: 'Khi commit thành công, phát event kèm `namespace_seq` tăng dần vào **Kafka / Notification Service** để đẩy ping invalidation qua long-poll/WebSocket tới các thiết bị liên quan.',
          en: 'On commit, write an event with a monotonic `namespace_seq` to **Kafka / Notification Service**, pushing lightweight invalidation pings over long-poll/WebSocket to linked devices.',
        },
        {
          vi: 'Thiết bị nhận ping gọi `GET /sync/delta?cursor=...`, tải duy nhất các chunk thiếu từ S3/CDN và ghép lại file nguyên tử trên đĩa.',
          en: 'Notified devices call `GET /sync/delta?cursor=...`, download only missing chunks from S3/CDN, and reconstruct the updated file atomically on disk.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Fixed-size 4 MB chunking vs Content-Defined Chunking (rolling hash / Rabin)?',
            en: 'Fixed-size 4 MB chunking vs Content-Defined Chunking (rolling hash / Rabin)?',
          },
          answer: {
            vi: 'Nếu chèn thêm 10 byte vào đầu file 100 MB, mọi offset phía sau bị lệch làm hỏng hết cả 25 chunk cố định và phải upload lại toàn bộ! Content-defined chunking đặt ranh giới cắt theo hash nội dung, cô lập thay đổi trong đúng 1 chunk cục bộ và tái sử dụng nguyên 24 chunk còn lại.',
            en: 'Inserting 10 bytes at the start of a 100 MB file shifts every byte offset, invalidating ALL 25 fixed-size chunks and forcing a full re-upload! Content-defined chunking places split boundaries based on content hashes, isolating the shift to just 1 local chunk while reusing the other 24.',
          },
        },
        {
          question: {
            vi: 'Xử lý thế nào khi hai laptop cùng sửa 1 file lúc offline rồi nối mạng lại?',
            en: 'How do you handle two laptops editing the same file offline and reconnecting?',
          },
          answer: {
            vi: 'Không bao giờ âm thầm ghi đè! Optimistic concurrency (`baseVersion`) cho thiết bị đến trước commit version 5; thiết bị sau nhận `409 Conflict` và giữ nguyên phần sửa của mình thành **bản copy xung đột** (`report (conflicted copy).docx`) để không mất công sức người dùng.',
            en: 'Never silently overwrite! Optimistic concurrency (`baseVersion` check) lets the first device commit version 5; the second receives `409 Conflict`, keeping its edits in a renamed **conflicted copy** (`report (conflicted copy).docx`) so zero user work is ever lost.',
          },
        },
        {
          question: {
            vi: 'Rủi ro bảo mật tinh vi của deduplication chéo giữa nhiều người dùng?',
            en: 'What is the subtle security risk of cross-user block deduplication?',
          },
          answer: {
            vi: 'Kẻ tấn công biết sẵn mã SHA-256 của file mật có thể gọi thử `preflight` để dò xem người khác đã từng upload file đó chưa (existence oracle). Giảm thiểu bằng cách giới hạn dedup trong từng tenant/user hoặc dùng mã hóa hội tụ kèm HMAC salt server.',
            en: 'An attacker knowing a secret file’s SHA-256 hash can probe `preflight` to learn whether another user already uploaded it (existence oracle). Mitigate by scoping dedup per tenant/user or using convergent encryption + server-side HMAC salts.',
          },
        },
      ],
      buildingBlocks: ['bb-object-storage', 'bb-sql-db', 'bb-realtime-gateway', 'bb-event-stream', 'bb-cdn'],
      hint: {
        vi: 'Ghi nhớ 3 chữ ký thiết kế của Dropbox: **tách Block Storage vs Metadata DB**, **Content-Defined Chunking + SHA-256 delta sync**, và **giữ conflicted copy chống mất bài**.',
        en: 'Anchor the design on three Dropbox signatures: **Block Storage vs Metadata DB split**, **Content-Defined Chunking + SHA-256 delta sync**, and **conflicted-copy preservation**.',
      },
      edgeCases: [
        {
          vi: 'Chunk đã tải lên S3 nhưng `commit` không tới (chạy GC dọn block mồ côi không có tham chiếu sau TTL).',
          en: 'Chunk uploaded to S3 successfully but `commit` never arrives (garbage-collect unreferenced orphan blocks after TTL).',
        },
        {
          vi: 'Xóa file chia sẻ khi thiết bị khác vẫn giữ metadata cũ (soft delete + GC đếm tham chiếu).',
          en: 'Deleting a shared file while another device holds stale references (soft delete + ref-counting GC).',
        },
        {
          vi: 'Thư mục lớn chứa 100k file nhỏ khi khởi động đồng bộ (gộp batch manifest + giới hạn tốc độ RPC nhỏ).',
          en: 'Huge folder with 100k tiny files syncing on startup (batch metadata manifest + rate-limit small chunk RPCs).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w11-uber-ride-matching',
      day: 3,
      title: 'Design Uber ride matching',
      difficulty: 'Hard',
      pattern: 'In-Memory Spatial Index (H3/Geohash) + Atomic Driver Offer Lease',
      exerciseType: 'design',
      timeboxMinutes: 60,
      referenceUrl: 'https://www.uber.com/blog/engineering/',
      referenceSource: 'Uber Engineering Blog',
      prompt: {
        vi: 'Thiết kế backend ghép chuyến thời gian thực như Uber: theo dõi tọa độ tài xế trực tiếp, hiển thị xe gần nhất cho khách, điều phối cuốc xe độ trễ thấp và đảm bảo không gán 1 tài xế cho 2 khách cùng lúc.',
        en: 'Design a real-time ride-hailing matching backend like Uber that tracks live driver locations, shows nearby cars to riders, dispatches ride requests with low latency, and prevents assigning the same driver to two riders.',
      },
      functionalRequirements: [
        {
          vi: 'Thu nhận liên tục tín hiệu GPS từ tài xế đang hoạt động mỗi ~4 giây.',
          en: 'Ingest continuous GPS location updates from active drivers every ~4 seconds.',
        },
        {
          vi: 'Trả về danh sách tài xế trống quanh điểm đón kèm ước tính ETA.',
          en: 'Return nearby available drivers for a rider’s pickup point and ETA estimate.',
        },
        {
          vi: 'Gửi lời mời chuyến tới ứng viên tốt nhất, tự chuyển người tiếp theo nếu từ chối hoặc hết giờ.',
          en: 'Dispatch a ride request to the best candidate driver, cascading to the next if declined or timed out.',
        },
        {
          vi: 'Theo dõi máy trạng thái chuyến đi (`REQUESTED → MATCHED → IN_PROGRESS → COMPLETED`).',
          en: 'Track trip state transitions (`REQUESTED → MATCHED → IN_PROGRESS → COMPLETED`).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Throughput ghi tạm thời rất cao (~250k+ GPS ping/giây toàn cầu).',
          en: 'High ephemeral write throughput (~250k+ GPS pings/sec globally).',
        },
        {
          vi: 'Độ trễ matching & dispatch p99 < 500 ms (tìm xe gần < 50 ms).',
          en: 'Matching and dispatch p99 < 500 ms (nearby lookup < 50 ms).',
        },
        {
          vi: 'Đảm bảo chặt không điều phối trùng cùng một tài xế.',
          en: 'Strong guarantee against double-dispatching a single driver.',
        },
      ],
      estimation: {
        vi: '1.000.000 tài xế online gửi GPS mỗi 4 s = 250.000 GPS writes/s! Mỗi bản ghi sống (`driver_id, lat, lng, status, h3_cell, ts`) ~100 B → 1M × 100 B = 100 MB tập dữ liệu nóng (nằm gọn trong RAM/Redis shard!). Yêu cầu đặt xe: ~100k chuyến/giờ đỉnh (~30 QPS match toàn cầu, dồn cục theo thành phố).',
        en: '1,000,000 active drivers pinging every 4 s = 250,000 GPS writes/sec! Each live record (`driver_id, lat, lng, status, h3_cell, ts`) ≈ 100 B -> 1M * 100 B = 100 MB hot working set total (fits trivially in sharded RAM/Redis!). Ride requests: ~100k rides/hr peak (~30 QPS match requests globally, concentrated in metro hubs).',
      },
      coreEntities: [
        'driver_live_location(driver_id, lat, lng, h3_cell, status, updated_at) in Redis/in-memory',
        'rides(ride_id, rider_id, driver_id, pickup_h3, status, fare_cents)',
        'driver_offers(offer_id, ride_id, driver_id, expires_at, status)',
      ],
      apiSketch: `POST /v1/drivers/location  (every 4s over WS/HTTP)
{ "driverId": "d-77", "lat": 10.7769, "lng": 106.7009, "status": "AVAILABLE" }

POST /v1/rides/request
Idempotency-Key: uuid
{ "pickupLat": 10.775, "pickupLng": 106.701, "dropoffLat": 10.80, "dropoffLng": 106.66 }
-> 202 { "rideId": "r-901", "status": "MATCHING" }

POST /v1/drivers/offers/{offerId}/accept  -> atomic lease lock check`,
      highLevelDesign: [
        {
          vi: 'Đưa luồng GPS tần suất cao vào **Location Service**, ánh xạ `(lat, lng)` sang ô lục giác **H3** và cập nhật kho RAM/Redis Geo shard (TTL 30 s tự loại tài xế mất tín hiệu), KHÔNG ghi thẳng RDBMS.',
          en: 'Route high-frequency driver GPS pings to a **Location Service** that maps `(lat, lng)` to an **H3 hexagonal cell** and updates sharded in-memory / Redis Geo stores (with 30 s TTL for silent disconnects), NOT disk-bound RDBMS.',
        },
        {
          vi: 'Đẩy bản sao breadcrumb GPS bất đồng bộ sang Kafka → lưu lạnh phục vụ ML ETA/surge pricing và xem lại hành trình.',
          en: 'Async stream GPS breadcrumbs to Kafka -> cold storage for ML ETA/surge pricing and trip replay.',
        },
        {
          vi: 'Khi khách đặt xe, **Matching Service** quét ô đón + 6 ô H3 kề cận (mở vòng k-ring nếu trống), lọc top ~10 ứng viên qua dịch vụ ETA theo đường giao thông thực tế rồi điều phối lần lượt.',
          en: 'On ride request, the **Matching Service** queries the pickup cell plus its 6 surrounding H3 rings (k-ring expansion if empty), ranks top ~10 drivers via real road-network ETA service (not straight-line distance!), and dispatches sequentially.',
        },
        {
          vi: 'Chống ghép trùng bằng **atomic offer lock 15 giây** trên Redis/SQL (`AVAILABLE → OFFERED`) trước khi đẩy cuốc sang máy tài xế.',
          en: 'Protect against double-dispatch by taking an atomic **15-second driver offer lock** in Redis/SQL (`AVAILABLE → OFFERED`) before pushing the prompt to the driver’s app.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Lưới lục giác H3 vs Geohash vs Quadtree cho vị trí tài xế di động?',
            en: 'H3 hexagonal grid vs Geohash vs Quadtree for live drivers?',
          },
          answer: {
            vi: 'Quadtree tái cân bằng kém dưới tải 250k writes/s của các điểm di chuyển liên tục. Geohash hình chữ nhật bị lệch khoảng cách ở 4 góc ô. **Uber H3** dùng ô lục giác đồng đều: cả 6 ô hàng xóm đều cách tâm như nhau và dễ đổi độ phân giải theo mật độ từng khu vực mà không phải khóa cây.',
            en: 'Quadtrees rebalance poorly under 250k writes/sec of moving points. Geohash rectangular cells have uneven corner neighbor distances and edge artifacts. **Uber H3** uses uniform hexagonal cells where all 6 neighbors sit at equal center-to-center distance, and resolution levels cleanly match city density without mutating tree pointers.',
          },
        },
        {
          question: {
            vi: 'Vì sao phải lọc sơ trước khi gọi dịch vụ Routing/ETA?',
            en: 'Why batch/filter before calling the Routing/ETA service?',
          },
          answer: {
            vi: 'Tính ETA giao thông thật cho 1.000 tài xế quanh điểm đón là quá chậm. Dùng H3 k-ring trong RAM lọc nhanh 10–20 ứng viên gần đường chim bay nhất trong < 5 ms, rồi mới gọi dịch vụ tính đường (xét sông, đường một chiều, kẹt xe) cho nhóm nhỏ này.',
            en: 'Computing exact road-network ETAs across 1,000 nearby drivers per ride is too slow. Use H3 k-ring in memory to narrow down to the 10–20 closest straight-line candidates in < 5 ms, then call the graph-based routing/ETA service only on those candidates (taking rivers, one-way streets, and traffic into account).',
          },
        },
      ],
      buildingBlocks: ['bb-geo-index', 'bb-cache-redis', 'bb-realtime-gateway', 'bb-sql-db', 'bb-event-stream'],
      hint: {
        vi: 'Tách bạch **ghi tọa độ nóng tạm thời (in-memory H3/Redis)** khỏi **chuyển trạng thái chuyến bền vững (SQL + atomic driver offer lock)**.',
        en: 'Separate **hot ephemeral location writes (in-memory H3/Redis)** from **durable trip state transitions (SQL + atomic driver offer lock)**.',
      },
      edgeCases: [
        {
          vi: 'Tài xế đi vào hầm mất GPS (TTL 30 s tự chuyển offline tránh ghép khách vào xe ma).',
          en: 'Driver enters tunnel and stops sending GPS pings (30 s TTL marks offline so riders aren’t matched to ghosts).',
        },
        {
          vi: 'Hai khách cùng được chọn ghép vào đúng 1 tài xế gần nhất (atomic `driver_lock` TTL 15 s phân thắng thua).',
          en: 'Two riders simultaneously dispatch the exact same nearest driver (atomic `driver_lock` TTL 15 s resolves race).',
        },
        {
          vi: 'Tài xế bấm nhận cuốc đúng giây 14,9 sát lúc hết giờ (kiểm tra trạng thái offer nguyên tử trong SQL/Redis).',
          en: 'Driver accepts offer at second 14.9 just as timeout fires (verify offer state atomically inside SQL/Redis).',
        },
        {
          vi: 'Nhu cầu tăng vọt toàn khu (sân bay/trời mưa) cần shed tải theo ô nóng và surge pricing.',
          en: 'City-wide demand spike (airport/rain) requiring hot-cell load shedding and surge pricing.',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w11-search-autocomplete',
      day: 4,
      title: 'Design Search Autocomplete',
      difficulty: 'Medium',
      pattern: 'In-Memory Sharded Prefix Trie + Precomputed Top-K',
      exerciseType: 'design',
      timeboxMinutes: 45,
      referenceUrl: 'https://github.com/donnemartin/system-design-primer',
      referenceSource: 'System Design Primer — Typeahead / Autocomplete',
      prompt: {
        vi: 'Thiết kế dịch vụ gợi ý tìm kiếm tự động (Search Autocomplete / Typeahead) trả về top 5 từ khóa phổ biến nhất mỗi lần gõ phím trong dưới 100 ms cho 10M DAU mà không gây tải cho DB tìm kiếm chính.',
        en: 'Design a global search autocomplete (typeahead) service returning the top 5 query suggestions per keystroke in under 100 ms for 10M DAU without stressing primary search databases.',
      },
      functionalRequirements: [
        {
          vi: 'Trả top 5 từ khóa gợi ý phổ biến nhất khớp tiền tố người dùng vừa gõ.',
          en: 'Return top 5 most popular query suggestions matching a user-typed prefix.',
        },
        {
          vi: 'Cập nhật bảng xếp hạng định kỳ theo xu hướng mới và lọc từ phản cảm/nhạy cảm.',
          en: 'Update suggestion rankings periodically to reflect trending searches while filtering profanity/sensitive terms.',
        },
        {
          vi: 'Hỗ trợ debounce ở client và cache tiền tố tại edge.',
          en: 'Support debounced client requests and prefix caching at the edge.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ đầu-cuối < 100 ms p99 (tra cứu server < 15 ms).',
          en: 'End-to-end latency < 100 ms p99 (server-side lookup < 15 ms).',
        },
        {
          vi: 'Availability cao (trả danh sách rỗng nếu lỗi — không bao giờ chặn thao tác tìm kiếm chính).',
          en: 'High availability (graceful empty list if down — never block main search submission).',
        },
        {
          vi: 'Chịu tải 50k+ QPS trong khung giờ cao điểm.',
          en: 'Support 50k+ QPS during peak browsing hours.',
        },
      ],
      estimation: {
        vi: '10M DAU × 10 lượt tìm/ngày × 4 phím/lượt = 400M truy vấn/ngày (~4.600 QPS TB, ~20k–50k QPS đỉnh có debounce). Truy vấn duy nhất sau làm sạch: 100M × 20 B = 2 GB thô; cây Trie lưu sẵn top-5 ở mỗi node phình ~20–40 GB RAM — chạy gọn trên cụm replicate nhỏ (có thể shard theo 2 ký tự đầu).',
        en: '10M DAU * 10 searches/day * 4 keystrokes/search = 400M typeahead queries/day (~4,600 QPS avg, ~20k–50k QPS peak with client debounce). Unique cleaned queries: 100M * 20 B = 2 GB raw strings; Trie storing top-5 pointers per prefix node expands to ~20–40 GB RAM — fits comfortably in a small replicated cluster (sharded by 2-char prefix if needed).',
      },
      coreEntities: [
        'trie_node(prefix_char, children_map, top_k_queries[{query, score}])',
        'query_frequency_rollup(window_date, normalized_query, weighted_count)',
      ],
      apiSketch: `GET /v1/autocomplete?q=sys&limit=5&locale=en
Cache-Control: public, max-age=300
-> 200 {
  "prefix": "sys",
  "suggestions": ["system design", "system design primer", "system monitor", "systemd", "sysctl"]
}`,
      highLevelDesign: [
        {
          vi: 'Giảm tải từ client bằng debounce 100–200 ms, ngưỡng tối thiểu 2 ký tự và browser cache; đặt **CDN / Redis** phía trước cho tiền tố ngắn 1–3 ký tự (hit rate rất cao).',
          en: 'Reduce QPS at the client with 100–200 ms debounce, minimum 2-character threshold, and browser caching; put popular 1–3 char prefixes behind **CDN / Redis** (huge hit rate).',
        },
        {
          vi: 'Xử lý cache miss bằng **Prefix Trie trên RAM** mà **mỗi node đã tính sẵn danh sách Top-K**, giúp tra cứu chỉ mất `O(len(prefix))` (~1–2 ms) không cần duyệt cây con.',
          en: 'Serve misses from an **in-memory Prefix Trie** where **every node precomputes its Top-K suggestions** so lookup takes `O(len(prefix))` (~1–2 ms) with zero subtree traversal.',
        },
        {
          vi: 'Ghi log truy vấn bất đồng bộ qua **Kafka** → **batch Spark** áp suy giảm theo thời gian (recency decay) và lọc từ cấm.',
          en: 'Log raw searches asynchronously via **Kafka** -> offline **batch aggregation (Spark)** applying recency decay + profanity filtering.',
        },
        {
          vi: 'Xây snapshot Trie mới offline mỗi giờ/ngày, đẩy lên Object Storage rồi **hoán đổi con trỏ nguyên tử (hot-swap)** trên serving pod để không khóa luồng đọc.',
          en: 'Build fresh Trie snapshots offline every hour/day, push to object storage, and **atomically hot-swap** pointers in serving pods (blue/green reload) to avoid lock contention during updates.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao xây lại Trie offline thay vì cộng bộ đếm trực tiếp trên Trie đang chạy?',
            en: 'Why rebuild the Trie offline instead of updating node counts live on every keystroke?',
          },
          answer: {
            vi: 'Ghi đè node Trie chung ở 50k QPS gây tranh chấp lock nặng và khiến bot dễ bơm từ khóa rác trong vài giây. Tổng hợp offline theo giờ giúp áp decay, lọc spam và xuất file snapshot bất biến hoàn toàn lock-free.',
            en: 'Writing to shared Trie nodes on 50k QPS introduces lock contention and lets bots poison autocomplete within seconds. Offline hourly aggregation applies exponential decay, spam filtering, and produces immutable memory-mapped snapshots with zero read lock overhead.',
          },
        },
        {
          question: {
            vi: 'Làm sao bắt kịp từ khóa tin nóng đột biến nếu bản build offline chạy mỗi giờ?',
            en: 'How do you handle a sudden breaking-news trending query if offline builds run hourly?',
          },
          answer: {
            vi: 'Phủ thêm một lớp **cache hot-prefix trending** cỡ nhỏ (Flink/stream cập nhật mỗi 1–2 phút) và trộn nhanh trên RAM với kết quả của Trie gốc ngay lúc trả lời.',
            en: 'Layer a tiny fast-moving **trending hot-prefix cache** (updated every 1–2 minutes by Flink/stream counting) merged in memory with the base hourly Trie results at query time.',
          },
        },
      ],
      buildingBlocks: ['bb-search-index', 'bb-cache-redis', 'bb-cdn', 'bb-event-stream', 'bb-object-storage'],
      hint: {
        vi: 'Ghi nhớ tối ưu cốt lõi: **lưu sẵn Top-K ngay tại từng node Trie** và rebuild snapshot offline thay vì mutate dữ liệu nóng trên RAM.',
        en: 'Memorize the core optimization: store **precomputed Top-K results directly on every Trie node** and rebuild snapshots offline rather than mutating live RAM.',
      },
      edgeCases: [
        {
          vi: 'Lệch tải shard theo tiền tố nóng (`"a"`, `"s"` nóng hơn `"z"` nhiều lần → replicate shard nóng thay vì chia cứng 1 chữ cái).',
          en: 'Hot prefix shard skew (e.g., `"a"`, `"s"` far hotter than `"z"` -> replicate hot prefix shards instead of naive single-char sharding).',
        },
        {
          vi: 'Chuẩn hóa Unicode, chữ hoa/thường và dấu tiếng Việt trên khóa tiền tố.',
          en: 'Unicode, accents, and Vietnamese diacritics normalization on prefix keys.',
        },
        {
          vi: 'Cắt độ dài tối đa (giới hạn độ sâu Trie ~30–50 ký tự để khóa trần RAM).',
          en: 'Query length truncation (cap Trie depth at ~30–50 chars to bound RAM).',
        },
        {
          vi: 'Từ khóa chứa PII hoặc nội dung độc hại lọt lên Top-K (lọc blocklist trước khi build snapshot).',
          en: 'Toxic/PII queries accidentally climbing into Top-K (blocklist filter before snapshot build).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w11-job-scheduler',
      day: 5,
      title: 'Design a Distributed Job Scheduler',
      difficulty: 'Hard',
      pattern: 'Time-Bucketed Dispatch + Worker Lease + Idempotent Retry',
      exerciseType: 'drill',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview — System Design Breakdowns',
      prompt: {
        vi: 'Thiết kế bộ lập lịch tác vụ phân tán (Distributed Job Scheduler) hỗ trợ cả tác vụ trễ một lần ("nhắc lịch sau 30 phút") lẫn cron định kỳ cho hàng triệu job, đảm bảo chạy tối thiểu một lần và phục hồi khi worker crash.',
        en: 'Design a distributed job scheduler supporting both one-off delayed tasks ("send reminder in 30 min") and recurring cron schedules across millions of jobs with at-least-once execution and crash recovery.',
      },
      functionalRequirements: [
        {
          vi: 'Tạo, tạm dừng, sửa và hủy các job trễ hoặc cron định kỳ.',
          en: 'Create, pause, update, and cancel delayed or recurring cron jobs.',
        },
        {
          vi: 'Điều phối job đến hạn sang worker pool trong vài giây quanh mốc `run_at`.',
          en: 'Dispatch due jobs to worker pools within a few seconds of scheduled `run_at`.',
        },
        {
          vi: 'Retry job lỗi bằng exponential backoff và đẩy job cạn lượt sang Dead-Letter Queue (DLQ).',
          en: 'Retry failed executions with exponential backoff and route exhausted jobs to a Dead-Letter Queue (DLQ).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Đảm bảo at-least-once (không làm rơi job âm thầm khi scheduler/worker chết).',
          en: 'At-least-once execution guarantee (zero silently dropped jobs when a scheduler/worker crashes).',
        },
        {
          vi: 'Chịu mượt đỉnh tải cron đầu giờ `:00:00` không đánh sập worker.',
          en: 'Handle top-of-the-hour `:00:00` cron bursts smoothly without crashing workers.',
        },
        {
          vi: 'Mở rộng ngang tới 10M+ lịch chạy hoạt động.',
          en: 'Horizontal scalability to 10M+ active schedules.',
        },
      ],
      estimation: {
        vi: '10M job/ngày (~115 job/s TB), đỉnh nặng lúc tròn giờ `:00` khi 20% bắn cùng phút → ~50.000 job trong 1 phút (~850 job/s đỉnh). Mỗi dòng job ~512 B → 10M dòng ≈ 5 GB DB; truy vấn cực nhanh nhờ composite index `(status, shard_id, next_run_at)`.',
        en: '10M scheduled jobs/day (~115 jobs/s avg), with heavy top-of-the-hour cron spike where 20% fire at `00:00` -> burst ~50,000 jobs within 1 minute (~850 jobs/s peak). Each job row ≈ 512 B -> 10M rows ≈ 5 GB DB footprint; easily queried via composite index `(status, shard_id, next_run_at)`.',
      },
      coreEntities: [
        'jobs(job_id, shard_id, schedule_expr, payload, status, next_run_at, max_retries)',
        'job_executions(exec_id, job_id, scheduled_for, attempt, status, lease_until, worker_id)',
      ],
      apiSketch: `POST /v1/jobs
Idempotency-Key: uuid
{ "type": "SEND_DIGEST", "cron": "0 9 * * *", "payload": { "tenantId": 42 }, "maxRetries": 3 }
-> 201 { "jobId": "job-55", "nextRunAt": "2027-03-16T09:00:00Z" }

-- Scheduler poll query (no duplicate pickup across dispatchers!)
SELECT exec_id, payload FROM job_executions
WHERE shard_id = $1 AND status = 'SCHEDULED' AND scheduled_for <= NOW()
ORDER BY scheduled_for LIMIT 500
FOR UPDATE SKIP LOCKED;`,
      highLevelDesign: [
        {
          vi: 'Lưu định nghĩa job và các lượt chạy cụ thể sắp tới trong **SQL DB chia shard** đánh index `(shard_id, status, scheduled_for)`.',
          en: 'Persist jobs and concrete upcoming executions in a **sharded SQL DB** indexed on `(shard_id, status, scheduled_for)`.',
        },
        {
          vi: 'Các **Dispatcher node** stateless giành quyền xử lý shard qua lease (etcd) và chạy `FOR UPDATE SKIP LOCKED` để đẩy job đến hạn vào **Kafka / SQS** không bị trùng.',
          en: 'Stateless **Dispatcher nodes** claim shards via coordination leases (etcd) and run short queries with `FOR UPDATE SKIP LOCKED` to move due jobs cleanly into **Kafka / SQS** task queues.',
        },
        {
          vi: '**Worker pools** tiêu thụ tác vụ kèm visibility timeout/lease, chạy handler idempotent và ghi `SUCCEEDED` hoặc lên lịch retry backoff.',
          en: 'Stateless **Worker pools** consume queued tasks (with visibility timeout / lease), execute idempotent job handlers, and commit `SUCCEEDED` or schedule backoff retries.',
        },
        {
          vi: 'Tiến trình **Reaper** nhẹ quét các dòng `RUNNING` có `lease_until < NOW()` (worker đã chết) để đẩy chạy lại an toàn; job hết retry vào **DLQ** kèm cảnh báo.',
          en: 'A lightweight **Reaper** scans stuck `RUNNING` rows whose `lease_until < NOW()` (crashed worker) and re-enqueues them safely; exhausted tasks land in a **DLQ** with alert hooks.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Xử lý thế nào với thundering herd khi hàng loạt cron cùng nổ đúng mốc `:00:00`?',
            en: 'How do you handle a massive `:00:00` cron thundering herd?',
          },
          answer: {
            vi: 'Thêm jitter ngẫu nhiên nhỏ (`+0..60 s`) cho các job không đòi hỏi chính xác từng giây, tách hàng đợi ưu tiên SLA khỏi hàng đợi batch nặng, và để Kafka hấp thụ spike trong khi worker kéo việc theo sức chịu (backpressure).',
            en: 'Add optional small random jitter (`+0..60 s`) to non-strict cron jobs, separate high-priority SLA queues from bulk batch queues, and let Kafka buffer the dispatch spike while workers pull at their own sustainable concurrency (backpressure).',
          },
        },
        {
          question: {
            vi: 'Ngăn chặn chạy trùng thế nào khi worker treo quá visibility timeout?',
            en: 'How do you prevent double-execution when a worker hangs past its visibility timeout?',
          },
          answer: {
            vi: 'Scheduler phân tán về bản chất là *at-least-once*. Ghép khóa duy nhất `(job_id, scheduled_for)` với handler idempotent (vd kiểm tra digest đã gửi chưa trước khi bắn mail) và fencing token lúc ghi trạng thái để đạt hiệu quả *effectively-once*.',
            en: 'Distributed schedulers fundamentally offer *at-least-once* dispatch. Combine unique `(job_id, scheduled_for)` execution keys with idempotent handlers (e.g., check if digest already sent before mailing) and fencing tokens on execution writes to achieve *effectively-once* outcomes.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-message-queue', 'bb-coordination', 'bb-event-stream'],
      hint: {
        vi: 'Tách **tầng định thời/lập lịch** (SQL `FOR UPDATE SKIP LOCKED` / chia bucket thời gian) khỏi **tầng thực thi** (queue + worker idempotent + visibility lease).',
        en: 'Separate the **timing/scheduling plane** (SQL `FOR UPDATE SKIP LOCKED` / sharded time buckets) from the **execution plane** (queue + idempotent workers + visibility lease).',
      },
      edgeCases: [
        {
          vi: 'Cron job chạy dài hơn chu kỳ lặp lại (rõ chính sách overlap: `SKIP` vs `ALLOW`).',
          en: 'Recurring cron job taking longer than its interval (enforce overlap policy: `SKIP` vs `ALLOW`).',
        },
        {
          vi: 'Chuyển giờ mùa hè DST gây lặp/nhảy giờ cron (lưu UTC hoặc quy tắc múi giờ IANA rõ ràng).',
          en: 'Daylight Saving Time transitions causing ambiguous/skipped cron hours (store UTC or explicit IANA TZ rules).',
        },
        {
          vi: 'Hủy job khi task đã lỡ đẩy vào Kafka (worker kiểm tra lại DB `status != CANCELLED` trước khi chạy).',
          en: 'Deleting/cancelling a job already pushed into Kafka (workers check DB `status != CANCELLED` before running).',
        },
        {
          vi: 'Poison job làm crash mọi worker đụng vào (đếm số lần thử → đẩy DLQ + báo alert).',
          en: 'Poison job crashing every worker pod it touches (track attempt count -> DLQ + alert).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w11-ad-click-aggregator',
      day: 6,
      title: 'Design an Ad Click Aggregator',
      difficulty: 'Hard',
      pattern: 'Kafka + Flink Event-Time Windowing + Batch Reconciliation',
      exerciseType: 'design',
      timeboxMinutes: 60,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview — System Design Breakdowns',
      prompt: {
        vi: 'Thiết kế hệ thống tổng hợp lượt click quảng cáo thời gian thực (Ad Click Aggregator) nhận click trên hàng triệu quảng cáo, phục vụ dashboard theo phút cho nhà quảng cáo, lọc click trùng và xuất số liệu đối soát tính tiền chính xác.',
        en: 'Design a real-time Ad Click Aggregator tracking clicks across millions of ads, serving near-real-time advertiser dashboards (1-minute granularity), deduplicating invalid clicks, and producing auditable billing numbers.',
      },
      functionalRequirements: [
        {
          vi: 'Thu nhận liên tục sự kiện click quảng cáo mà không làm chậm tốc độ chuyển hướng (redirect).',
          en: 'Ingest ad click events continuously with low impact on redirect latency.',
        },
        {
          vi: 'Trả về số lượng click theo `ad_id` theo từng khung 1 phút cho dashboard nhà quảng cáo.',
          en: 'Return click counts per `ad_id` over recent 1-minute windows for advertiser dashboards.',
        },
        {
          vi: 'Loại bỏ click trùng lặp/bot và xử lý chính xác sự kiện di động đến trễ.',
          en: 'Deduplicate retried/bot duplicate clicks and handle delayed mobile events accurately.',
        },
        {
          vi: 'Tạo số liệu chốt ngày chính xác có thể kiểm toán để xuất hóa đơn.',
          en: 'Produce reconciled exact daily totals suitable for advertiser invoicing.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Thu nhận đỉnh 100.000 clicks/giây không mất dữ liệu.',
          en: 'Ingest peak 100,000 clicks/sec without losing events.',
        },
        {
          vi: 'Độ tươi dashboard chậm hơn thời gian thực < 1–2 phút.',
          en: 'Dashboard freshness < 1–2 minutes behind real time.',
        },
        {
          vi: 'Độ trễ truy vấn báo cáo p95 < 500 ms.',
          en: 'Query latency p95 < 500 ms for advertiser campaign reports.',
        },
      ],
      estimation: {
        vi: '100.000 clicks/s × 86.400 s = ~8,6B clicks/ngày! Event thô ~200 B → ~1,7 TB/ngày thô nén xuống ~400 GB/ngày trong Parquet/S3. Tổng hợp khung 1 phút cho 1M quảng cáo active (~100k active/phút × 100 B = 10 MB/phút) → ~14,4 GB/ngày trong OLAP (ClickHouse/Pinot) — nhỏ hơn ~100× để query siêu nhanh!',
        en: '100,000 clicks/sec * 86,400 s = ~8.6B clicks/day! Raw event ≈ 200 B -> ~1.7 TB/day raw compressed down to ~400 GB/day in Parquet/S3. Aggregated to 1-minute buckets across 1M active ads (~100k active/min * 100 B = 10 MB/min) -> ~14.4 GB/day in OLAP (ClickHouse/Pinot) — ~100x smaller for fast queries!',
      },
      coreEntities: [
        'click_event(click_id, ad_id, campaign_id, user_id, event_time, ip, device_fp)',
        'ad_click_agg_1m(ad_id, window_start_utc, click_count, unique_users)',
        'daily_billing_rollup(ad_id, date_utc, reconciled_clicks, amount_cents)',
      ],
      apiSketch: `GET /v1/click?adId=a-42&impId=imp-991&sig=hmac  -> 302 Redirect to landing page + async emit

GET /v1/ads/{adId}/stats?from=2027-03-15T10:00Z&to=2027-03-15T11:00Z&granularity=1m
-> 200 { "adId": "a-42", "buckets": [{ "ts": "...", "clicks": 1842 }] }`,
      highLevelDesign: [
        {
          vi: 'Redirect Service trả ngay `302 Found` về trang đích của nhà quảng cáo đồng thời phát sự kiện click có chữ ký (key theo `ad_id`) bất đồng bộ vào **Kafka**.',
          en: 'Redirect Service immediately returns `302 Found` to the advertiser landing page while asynchronously producing signed click events (keyed by `ad_id`) into **Kafka**.',
        },
        {
          vi: '**Apache Flink** đọc Kafka, lọc gian lận/trùng bằng state dedup `click_id` / `(impression_id, ad_id)` (có TTL), rồi cộng dồn theo **event-time tumbling window 1 phút** kèm watermark.',
          en: '**Apache Flink** consumes Kafka, filters fraud/duplicates using `click_id` / `(impression_id, ad_id)` dedup state (TTL window), and aggregates 1-minute **event-time tumbling windows** with watermarks.',
        },
        {
          vi: 'Ghi idempotent kết quả khung đã chốt vào kho **OLAP / Time-Series (ClickHouse / Pinot / DynamoDB)** phục vụ dashboard.',
          en: 'Sink finalized window counts idempotently into a fast **OLAP / Time-Series store (ClickHouse / Pinot / DynamoDB)** powering advertiser dashboards.',
        },
        {
          vi: 'Đồng thời ghi raw event từ Kafka xuống **Object Storage (S3/Parquet)** để job **batch reconciliation** ban đêm xử lý click quá trễ và chốt hóa đơn chính xác.',
          en: 'Simultaneously dump raw Kafka events to **Object Storage (S3/Parquet)** for an overnight **batch reconciliation job** that processes ultra-late events and generates final billing invoices.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Processing time vs Event time + Watermarks — vì sao đây là chi tiết quyết định?',
            en: 'Processing time vs Event time + Watermarks — why is this the make-or-break detail?',
          },
          answer: {
            vi: 'Một click bấm lúc `10:00:58` trên mạng 3G yếu tới server lúc `10:02:15`. Đếm theo processing time sẽ tính nhầm sang khung `10:02`. Dùng **event time** kèm **watermark 2 phút** cho phép Flink chờ thêm sự kiện trễ trước khi chốt khung `10:00`, còn click trễ hơn nữa chuyển sang nhánh batch reconciliation.',
            en: 'A click made at `10:00:58` on a flaky 3G train arrives at `10:02:15`. Processing-time aggregation wrongly bills it to the `10:02` bucket. Using **event time** with a 2-minute **watermark** lets Flink hold the `10:00` window open briefly for late arrivals while emitting dashboards promptly, routing anything even later to the batch side-output.',
          },
        },
        {
          question: {
            vi: 'Xử lý thế nào nếu một quảng cáo siêu hot nhận 30.000 clicks/s làm nghẽn đúng 1 partition Kafka?',
            en: 'How do you handle a viral Super Bowl ad sending 30,000 clicks/sec to one `ad_id` partition?',
          },
          answer: {
            vi: 'Một key `ad_id` duy nhất làm lệch tải 1 partition và 1 slot Flink. Áp dụng **salted pre-aggregation** (`ad_id + "_" + rand(0..9)`) ở tầng 1 để trải tải ra 10 worker, rồi cộng 10 tổng con ở tầng 2.',
            en: 'A single `ad_id` key skews one Kafka partition and one Flink task slot. Use **salted pre-aggregation** (`ad_id + "_" + rand(0..9)`) in stage 1 to split clicks across 10 workers, then sum the 10 partial counts in stage 2.',
          },
        },
        {
          question: {
            vi: 'Làm sao chốt hóa đơn chính xác tuyệt đối khi stream processor chạy at-least-once?',
            en: 'How do you make billing exact when streaming systems run at-least-once?',
          },
          answer: {
            vi: 'Kết hợp Flink RocksDB checkpoint + dedup theo `click_id` có chữ ký server (cấp lúc hiển thị quảng cáo để bot không tự bịa ID mới) + upsert idempotent vào OLAP theo `(ad_id, window_start)`. Đêm đến đối soát lại bằng log Parquet bất biến trên S3.',
            en: 'Pair Flink RocksDB checkpoints + deterministic `click_id` deduplication (signed token issued on ad impression so bots cannot invent fresh IDs) + idempotent OLAP upserts `(ad_id, window_start)`. Reconcile nightly against immutable raw Parquet logs in S3.',
          },
        },
      ],
      buildingBlocks: ['bb-event-stream', 'bb-stream-processor', 'bb-object-storage', 'bb-wide-column'],
      hint: {
        vi: 'Luôn ghép **Speed Layer** (Flink event-time windows + watermark + dedup) với **Batch Reconciliation Layer** (S3 Parquet → chốt hóa đơn) và nhắc kỹ salted keys cho ad quá nóng.',
        en: 'Always combine the **Speed Layer** (Flink event-time windows + watermark + dedup) with the **Batch Reconciliation Layer** (S3 Parquet -> exact billing) and call out salted keys for viral ads.',
      },
      edgeCases: [
        {
          vi: 'Bot click fraud replay lại cùng một URL redirect (xác minh chữ ký `impression_id` kèm hạn dùng).',
          en: 'Click fraud bots replaying the same redirect URL (verify server-signed `impression_id` with expiry).',
        },
        {
          vi: 'Worker Flink sập giữa khung thời gian (khôi phục state chính xác từ checkpoint lưu trên S3).',
          en: 'Flink worker crash mid-window (recover exact state from distributed checkpoints stored in S3).',
        },
        {
          vi: 'Quảng cáo viral làm ngập 1 partition Kafka (dùng salted key / cộng dồn 2 bước).',
          en: 'Hot celebrity ad saturating one Kafka partition (salted keys / two-stage aggregation).',
        },
        {
          vi: 'Sự kiện đến trễ nhiều giờ sau khi qua watermark (side-output → batch đối soát cuối ngày).',
          en: 'Events arriving hours late past the watermark cutoff (side-output -> batch reconciliation).',
        },
      ],
    },
  ],
});
