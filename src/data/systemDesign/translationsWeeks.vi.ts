import type { ToolkitTranslation, WeekTranslation } from '../types';

export const SD_WEEKS_VI: Record<number, WeekTranslation> = {
  1: {
    title: 'Khung làm bài & Ước lượng tải (Back-of-the-Envelope)',
    subtitle: 'Đóng khung mọi đề bài 45 phút, ước lượng QPS & dung lượng lưu trữ, tính toán availability.',
    coreCsTitle: 'Case Study: Mở rộng web app tới 1 triệu user đầu tiên',
    coreCsKeyPoints: [
      'Bắt đầu đơn giản với 1 server + DB quản lý sẵn, chỉ mở rộng khi xuất hiện bottleneck thực tế.',
      'Thứ tự mở rộng điển hình: tách DB → load balancer + app tier stateless → read replica → cache → CDN → async queue → sharding.',
      'Mọi độ phức tạp kiến trúc đều phải gắn với con số ước lượng cụ thể (QPS, dung lượng/năm, p99 latency).',
      'Nắm trần hiệu năng tham khảo của 1 node Postgres (~10k reads/s, vài nghìn writes/s) trước khi đề xuất shard.',
    ],
    coreCsPrompt: 'Hãy đi qua các bottleneck thực tế khi đưa một app CRUD từ 1.000 lên 1.000.000 người dùng hoạt động mỗi ngày.',
  },
  2: {
    title: 'Mạng & Thiết kế API',
    subtitle: 'Thiết kế contract REST/gRPC sạch, pagination, idempotency và giao thức real-time.',
    coreCsTitle: 'Case Study: Idempotency Keys tại Stripe',
    coreCsKeyPoints: [
      'Client tự sinh Idempotency-Key (UUID) duy nhất cho mỗi thao tác ghi và retry an toàn khi bị timeout mạng.',
      'Server lưu key, fingerprint request và response trong transaction ACID cùng ranh giới với thay đổi dữ liệu.',
      'Nếu retry tới khi request đầu đang xử lý, trả 409 Conflict hoặc chờ; nếu xong rồi, replay đúng response đã lưu.',
      'Đặt thời hạn TTL cho key (ví dụ 24 giờ) và từ chối tái sử dụng key cũ cho payload khác nhau.',
    ],
    coreCsPrompt: 'Làm sao đảm bảo user chỉ bị trừ tiền đúng một lần khi mobile client bị timeout và retry POST /payments?',
  },
  3: {
    title: 'Cơ sở dữ liệu & Mô hình hóa dữ liệu',
    subtitle: 'Chọn SQL vs NoSQL, thiết kế index & schema, và truy vấn dữ liệu địa lý (geospatial).',
    coreCsTitle: 'Case Study: Cách Discord lưu hàng nghìn tỷ tin nhắn',
    coreCsKeyPoints: [
      'Tiến hóa theo bottleneck: MongoDB đơn → cụm Cassandra 177 node → ScyllaDB (C++, shard-per-core, không bị JVM GC pause).',
      'Giới hạn kích thước partition bằng khóa phức hợp ((channel_id, bucket), message_id) để tránh kênh hot phình vô hạn.',
      'Xóa tin nhắn tạo ra tombstone làm chậm thao tác đọc cho tới khi compaction dọn sạch; gộp request (coalescing) giúp giảm tải hot read.',
      'Snowflake ID nhúng timestamp sẵn nên tự động sắp xếp theo thời gian và phân trang range rất gọn.',
    ],
    coreCsPrompt: 'Vì sao Discord partition tin nhắn theo (channel_id, bucket) thay vì chỉ channel_id, và vì sao xóa dữ liệu lại làm chậm thao tác đọc?',
  },
  4: {
    title: 'Mở rộng tầng Stateless',
    subtitle: 'Bổ sung load balancer L4/L7, CDN, API gateway, autoscaling và đường upload bằng presigned URL.',
    coreCsTitle: 'Case Study: Netflix Open Connect / CDN ở quy mô lớn',
    coreCsKeyPoints: [
      'Tách control plane (AWS: metadata, auth, gợi ý) khỏi data plane (thiết bị Open Connect đặt ngay trong hạ tầng ISP).',
      'Chủ động đẩy nội dung phổ biến ra edge vào giờ thấp điểm dựa trên dự báo thay vì đợi cache miss lạnh.',
      'Tách file tĩnh/media sang CDN hoặc presigned S3 URL giúp app server giữ stateless và autoscale rẻ tiền.',
      'Dùng origin shield để các cache miss cùng khu vực gộp thành một lần gọi về storage gốc.',
    ],
    coreCsPrompt: 'Làm thế nào để luồng upload ảnh/video không làm nghẽn băng thông và CPU của tầng app server?',
  },
  5: {
    title: 'Caching',
    subtitle: 'Làm chủ các mẫu Redis, eviction, invalidation, chống stampede và fan-out news feed.',
    coreCsTitle: 'Case Study: Mở rộng Memcache tại Facebook',
    coreCsKeyPoints: [
      'Lease token giải quyết cả stale set (ghi đè dữ liệu cũ) lẫn thundering herd (chỉ 1 client nạp lại cache khi miss).',
      'Dùng regional pool + McRouter xử lý hot key; invalidation liên vùng đi bất đồng bộ qua log của DB.',
      'Gutter pool hứng tải khi cụm cache lạnh hoặc node sập, ngăn database bị sập dây chuyền.',
      'Không bao giờ coi cache phân tán là nguồn dữ liệu bền duy nhất nếu chưa thiết kế cơ chế persistence và rebuild.',
    ],
    coreCsPrompt: 'Một key viral vừa hết hạn trên Redis trong khi có 50.000 req/s ập tới. Nêu 3 cách bảo vệ DB không bị sập.',
  },
  6: {
    title: 'Phân mảnh & Nhân bản (Partitioning & Replication)',
    subtitle: 'Nhân bản tăng độ sẵn sàng, shard bằng consistent hashing và tinh chỉnh quorum.',
    coreCsTitle: 'Case Study: Bài báo Amazon Dynamo (2007)',
    coreCsKeyPoints: [
      'Consistent hashing kèm virtual nodes chia đều tải giữa phần cứng khác nhau và giảm tối đa lượng key phải di chuyển.',
      'Quorum không leader (leaderless): W + R > N tạo vùng giao nhau; sloppy quorum + hinted handoff giữ hệ thống luôn ghi được khi đứt mạng.',
      'Vector clock phát hiện ghi đồng thời; Dynamo ưu tiên giỏ hàng "luôn ghi được" và xử lý xung đột khi đọc.',
      'Anti-entropy dùng Merkle tree âm thầm sửa sai lệch giữa các replica ở background.',
    ],
    coreCsPrompt: 'Giải thích cơ chế N=3, W=2, R=2 khi 1 node sập, và vì sao sloppy quorum có thể tạm thời trả dữ liệu cũ.',
  },
  7: {
    title: 'Xử lý bất đồng bộ & Messaging',
    subtitle: 'Tách việc chậm bằng queue và Kafka log, transactional outbox/CDC và dead-letter queue.',
    coreCsTitle: 'Case Study: The Log tại LinkedIn (Apache Kafka)',
    coreCsKeyPoints: [
      'Log append-only có thứ tự thay thế mạng tích hợp ETL điểm-tới-điểm O(N²) rối rắm bằng một trục xương sống duy nhất.',
      'Khác với queue xóa tin sau khi đọc, Kafka lưu giữ event để nhiều consumer group độc lập đọc và replay theo tốc độ riêng.',
      'Thứ tự chỉ được đảm bảo trong cùng 1 partition — hãy chọn partition key cẩn thận (ví dụ user_id hoặc order_id).',
      'Kết hợp ghi DB với transactional outbox + CDC relay để tránh mất event giữa lúc commit và publish.',
    ],
    coreCsPrompt: 'Khi nào chọn SQS thay vì Kafka, và làm sao tránh lỗi dual-write giữa Postgres và Kafka?',
  },
  8: {
    title: 'Nhất quán, Đồng thuận & Sinh ID',
    subtitle: 'Áp dụng CAP/PACELC, đồng thuận Raft, sinh ID phân tán và xử lý xung đột.',
    coreCsTitle: 'Case Study: Twitter Snowflake IDs',
    coreCsKeyPoints: [
      'Gói 64 bit gồm: 1 bit dấu + 41 bit timestamp theo ms (~69 năm) + 10 bit worker ID + 12 bit sequence (4.096 ID/ms/node).',
      'Sinh ID phi tập trung xóa bỏ nghẽn auto-increment của DB nhưng vẫn giữ thứ tự gần đúng theo thời gian tốt cho B-Tree.',
      'Xử lý lệch đồng hồ phòng thủ: khi NTP lùi giờ phải tạm dừng sinh ID hoặc cảnh báo thay vì phát sinh ID trùng.',
      'So sánh rõ phương án: UUIDv4 (ngẫu nhiên, phình B-Tree), ticket server (SPOF ở DB), Snowflake (nhanh, có thứ tự, cần canh clock).',
    ],
    coreCsPrompt: 'Phân tích cấu trúc 64 bit của Snowflake ID và xử lý thế nào nếu đồng hồ trên worker bị lùi 200 ms?',
  },
  9: {
    title: 'Tranh chấp & Giao dịch phân tán',
    subtitle: 'Chống đặt trùng và trừ tiền kép với lock, fencing token và mô hình Saga.',
    coreCsTitle: 'Case Study: Kleppmann về Distributed Locking',
    coreCsKeyPoints: [
      'Phân biệt lock dùng cho hiệu năng (tránh làm trùng việc) với lock dùng cho tính đúng đắn (tránh hỏng dữ liệu).',
      'GC pause hoặc trễ mạng có thể kéo dài hơn TTL của lock, khiến 2 client tưởng mình đều đang giữ lock.',
      'Bảo vệ tính đúng đắn tại tầng storage bằng fencing token tăng đơn điệu, từ chối mọi thao tác mang token cũ.',
      'Với luồng liên service như thanh toán + giữ kho, ưu tiên Saga kèm thao tác idempotent và compensating action thay vì 2PC.',
    ],
    coreCsPrompt: 'Worker lấy lock Redis TTL 10s, bị dừng GC 15s rồi mới ghi vào Postgres. Làm sao ngăn hỏng dữ liệu?',
  },
  10: {
    title: 'Độ tin cậy, Rate Limiting & Quan sát hệ thống',
    subtitle: 'Bảo vệ API bằng rate limiter, retry có jitter, SLO, metrics và bảo mật cơ bản.',
    coreCsTitle: 'Case Study: Google SRE — SLO & Error Budget',
    coreCsKeyPoints: [
      'SLI đo trải nghiệm thật của user (p99 latency, tỷ lệ thành công); SLO đặt mục tiêu; SLA gắn điều khoản phạt hợp đồng.',
      '100% uptime là mục tiêu sai — error budget biến mâu thuẫn giữa độ ổn định và tốc độ ra tính năng thành con số rõ ràng.',
      'Cảnh báo theo triệu chứng (burn rate / vi phạm SLO) thay vì báo ồn do CPU tăng ngắn hạn.',
      'Kết hợp timeout, retry giới hạn kèm exponential backoff + full jitter và circuit breaker để chặn sập dây chuyền.',
    ],
    coreCsPrompt: 'Bạn chọn SLI/SLO thế nào cho API thanh toán và chặn bão retry từ mobile app đánh sập backend ra sao?',
  },
  11: {
    title: 'Thiết kế sản phẩm: Real-time, Media & Vị trí',
    subtitle: 'Ghép toàn bộ building blocks qua bài chat, video, cloud sync, đặt xe, autocomplete và quảng cáo.',
    coreCsTitle: 'Behavioral: Giải thích trade-off & thể hiện level',
    coreCsKeyPoints: [
      'Ứng viên senior chủ động dẫn dắt buổi phỏng vấn, nêu rõ giả định và giải thích vì sao loại bỏ phương án khác.',
      'Mọi lựa chọn đều có giá: nói trước điểm sẽ gãy đầu tiên khi tải tăng 10× hoặc rớt 1 region.',
      'Tránh nhồi buzzword — chỉ đưa Kafka, Redis hay microservices vào khi gắn với yêu cầu hoặc bottleneck cụ thể.',
      'Chuẩn bị 2–3 câu chuyện production thật có số liệu tải, xử lý sự cố hoặc bảo vệ trade-off liên team.',
    ],
    coreCsPrompt: 'Kể về một quyết định trade-off kiến trúc bạn từng bảo vệ trên production. Bạn đã loại phương án nào và điều gì gãy sau đó?',
  },
  12: {
    title: 'Mock phỏng vấn bấm giờ',
    subtitle: '7 buổi mock mù 45 phút hoàn chỉnh theo khung Hello Interview.',
    coreCsTitle: 'Checklist & Kịch bản ngày phỏng vấn',
    coreCsKeyPoints: [
      'Canh giờ chặt chẽ: Req 5p · Entities 2p · API 5p · High-Level Design 15p · Deep Dives 15p · Wrap-up 3p.',
      'Vẽ sớm các khối có nhãn rõ ràng (client, LB/gateway, service, DB, cache, queue) và thuyết minh luồng dữ liệu trái → phải.',
      'Hỏi xác nhận với interviewer trước khi đào sâu: "Em thấy 2 bottleneck lớn là X và Y. Mình đi sâu X trước nhé?"',
      'Giữ lại 3 phút cuối để nói về observability, failure modes và phần nào ship trước ở v1 so với v2.',
    ],
    coreCsPrompt: 'Thực hành mở đầu 60 giây cho mọi đề bài: chốt FR/NFR, nêu giả định tải và phác kế hoạch vẽ sơ đồ.',
  },
};

export const SD_RESOURCES_VI: Record<string, string> = {
  'sd-hello-delivery': 'Khung quản lý thời gian 45 phút: Requirements, Core Entities, API, High-Level Design và Deep Dives.',
  'sd-hello-core-concepts': 'Tổng quan súc tích về networking, thiết kế API, mở rộng đọc/ghi, sharding, replication và consistency.',
  'sd-hello-key-tech': 'Hướng dẫn thực tế cách chọn Postgres, DynamoDB, Redis, Kafka, Elasticsearch và S3 khi phỏng vấn.',
  'sd-hello-breakdowns': 'Các bài giải trọn vẹn cho những đề thiết kế kinh điển phân loại theo độ khó và pattern.',
  'sd-primer': 'Kho tài liệu mã nguồn mở kinh điển gồm trade-off, flashcard Anki, sơ đồ và các bài mẫu có lời giải.',
  'sd-bytebytego-101': 'Bộ hình minh họa dễ hiểu về REST vs gRPC, caching, Kafka, consistent hashing và luồng thanh toán.',
  'sd-bytebytego-blog': 'Bản tin minh họa hằng tuần phân tích kiến trúc thực tế và bài học vận hành ở quy mô lớn.',
  'sd-roadmap-sh': 'Lộ trình trực quan theo thứ tự học cho mọi chủ đề cốt lõi của hệ thống phân tán và scalability.',
  'sd-latency-numbers': 'Bảng độ trễ kinh điển theo bậc độ lớn từ L1 cache (0.5 ns) tới gói tin xuyên lục địa (150 ms).',
  'sd-ddia': 'Cuốn sách gối đầu giường của Martin Kleppmann về storage engine, replication, partitioning, transaction và consensus.',
  'sd-excalidraw': 'Bảng trắng trực tuyến nhẹ, nhanh, cực kỳ phổ biến trong các buổi phỏng vấn và mock System Design.',
  'sd-mdn-http': 'Tài liệu chuẩn về HTTP method, status code, header cache, CORS, TLS và HTTP/2–3.',
  'sd-mdn-websockets': 'Hướng dẫn giao thức TCP song công bền vững cho chat, live comments và ứng dụng cộng tác.',
  'sd-mdn-sse': 'Streaming HTTP một chiều gọn nhẹ, lý tưởng cho live feed, bảng giá và luồng token AI.',
  'sd-google-api-design': 'Quy chuẩn ngành cho REST/gRPC hướng tài nguyên, xử lý lỗi, phân trang và đánh phiên bản.',
  'sd-grpc-intro': 'Cách Protobuf, HTTP/2 multiplexing và streaming RPC phục vụ giao tiếp nội bộ giữa microservices.',
  'sd-stripe-idempotency': 'Cách Stripe dùng idempotency key, lưu atomic và replay response để retry thanh toán an toàn.',
  'sd-stripe-rate-limiters': 'Thực chiến token bucket, giới hạn concurrent request và load shedder bảo vệ cụm API Stripe.',
  'sd-postgres-indexes': 'Tài liệu gốc về B-Tree, GIN, GiST, BRIN, partial index và composite index kèm trade-off.',
  'sd-postgres-isolation': 'Hành vi MVCC chi tiết cho Read Committed, Repeatable Read và Serializable trong Postgres.',
  'sd-use-the-index': 'Giải thích cực dễ hiểu về B-Tree, quy tắc tiền tố trái nhất và covering index.',
  'sd-dynamodb-modeling': 'Thiết kế khóa theo access pattern, partition/sort key, denormalization và tránh hot partition.',
  'sd-discord-messages': 'Hành trình Discord chuyển từ MongoDB sang Cassandra rồi ScyllaDB, time-bucketing và xử lý tombstone.',
  'sd-cloudflare-cdn': 'Giải thích rõ ràng về edge PoP, cache hit/miss, giảm độ trễ và hấp thụ lưu lượng DDoS.',
  'sd-cloudflare-lb': 'Tổng quan phân tải L4/L7, failover, health check và các thuật toán load balancing động.',
  'sd-nginx-lb': 'Cấu hình reverse proxy cụ thể cho round-robin, least-connections, ip_hash, trọng số và health check.',
  'sd-aws-caching': 'Bài học production về TTL, warm cache, chống thundering herd và tránh hệ thống "nghiện cache".',
  'sd-redis-docs': 'Tài liệu chính thức về cấu trúc dữ liệu Redis (string, hash, sorted set, stream), eviction và cluster.',
  'sd-memcache-fb': 'Bài báo kinh điển giới thiệu lease, gutter pool, regional replication và invalidation liên vùng.',
  'sd-dynamo-paper': 'Tổng kết của Werner Vogels về consistent hashing, sloppy quorum, hinted handoff và vector clock.',
  'sd-consistent-hashing': 'Minh họa trực quan vòng băm (hash ring), virtual node và giảm di chuyển key khi thêm/bớt server.',
  'sd-kafka-intro': 'Tổng quan chính thức về event streaming, topic, partition, broker, consumer group và retention.',
  'sd-kafka-log': 'Martin Kleppmann bàn về trục log thống nhất của Jay Kreps và lý do dual-write gây lệch dữ liệu.',
  'sd-outbox': 'Mẫu transactional outbox giúp phát event tin cậy cùng giao dịch DB cục bộ mà không cần 2PC.',
  'sd-saga': 'Điều phối quy trình liên service theo choreography hoặc orchestration kèm bước hoàn tác (compensation).',
  'sd-raft': 'Mô phỏng tương tác trên trình duyệt về bầu chọn leader, nhân bản log, term và xử lý split-vote.',
  'sd-jepsen-consistency': 'Sơ đồ phân cấp chuẩn phân biệt linearizability, sequential, causal và eventual consistency.',
  'sd-twitter-snowflake': 'Bài viết gốc giới thiệu định dạng ID phân tán 64 bit có thứ tự thời gian sau khi rời MySQL auto-increment.',
  'sd-kleppmann-locking': 'Phân tích kinh điển về Redlock, GC pause, lệch đồng hồ và lý do cần fencing token cho tính đúng đắn.',
  'sd-aws-backoff': 'Vì sao retry ngây thơ làm sập nặng hơn và cách backoff mũ + full jitter giúp hệ thống ổn định.',
  'sd-sre-slo': 'Định nghĩa chuẩn về SLI, SLO, SLA, error budget và cách chọn chỉ số sát trải nghiệm người dùng.',
  'sd-owasp-api': 'Checklist bảo mật API thiết yếu gồm BOLA/IDOR, lỗi xác thực, SSRF và giới hạn tài nguyên.',
  'sd-netflix-blog': 'Bài viết production sâu về Open Connect CDN, adaptive streaming, chaos engineering và chống lỗi.',
  'sd-uber-blog': 'Câu chuyện kiến trúc về chỉ mục địa lý H3, điều phối real-time, chuyển đổi DB và observability.',
  'sd-highscalability': 'Kho lưu trữ lâu năm các case study mở rộng quy mô và bài học kiến trúc hệ thống thực tế.',
  'sd-tih-behavioral': 'Cách cấu trúc câu chuyện về trade-off, xử lý sự cố và bất đồng rõ ràng bằng khung STAR.',
};

export const SD_TOOLKIT_VI: Record<string, ToolkitTranslation> = {
  'bb-load-balancer': {
    summary: 'Phân phối lưu lượng đến các backend stateless khỏe mạnh để loại bỏ single point of failure và hỗ trợ mở rộng ngang.',
    notes: {
      'L4 TCP/UDP forwarding (e.g., NLB)': 'Định tuyến theo IP/port không đọc payload HTTP; độ trễ thấp nhất',
      'L7 HTTP routing & TLS termination': 'Định tuyến theo path, header, cookie; hỗ trợ sticky session và canary',
      'Active health check & drain': 'Loại instance lỗi trước khi mất request; xả kết nối mượt khi deploy',
      'Least-connections / weighted routing': 'Hiệu quả hơn round-robin khi thời gian xử lý mỗi request chênh lệch lớn',
    },
  },
  'bb-cdn': {
    summary: 'Cache tài nguyên tĩnh, mảnh media và response API có thể cache tại edge PoP toàn cầu để giảm latency và che chắn origin.',
    notes: {
      'Edge cache hit (PoP → client)': 'Phục vụ thẳng từ edge gần user nhất, không chạm về origin',
      'Edge cache miss (origin shield fetch)': 'Origin shield gộp các miss đồng thời theo vùng thành một request duy nhất',
      'Surrogate-key / path invalidation': 'Ưu tiên URL kèm hash nội dung + max-age dài thay vì xóa cache liên tục',
    },
  },
  'bb-api-gateway': {
    summary: 'Cửa ngõ công khai duy nhất để terminate TLS, kiểm tra auth/rate limit, validate input và định tuyến xuống microservices.',
    notes: {
      'TLS + JWT authN/Z verification': 'Gom kiểm tra danh tính về một chỗ để tránh lặp code ở service nội bộ',
      'Rate limiting (token bucket / sliding window)': 'Chặn client lạm dụng và bão retry; trả 429 kèm Retry-After',
      'Request aggregation / protocol translation': 'Chuyển REST/JSON bên ngoài sang gRPC nội bộ và gắn trace ID phân tán',
    },
  },
  'bb-cache-redis': {
    summary: 'Kho lưu trữ trên RAM cho tốc độ đọc dưới 1 ms, session, bộ đếm rate limit, leaderboard và khóa tạm.',
    notes: {
      'GET / SET / INCR (string key)': 'Vòng lặp đơn luồng giúp thao tác trên 1 key luôn atomic',
      'ZADD / ZREVRANGE (sorted set)': 'Xây leaderboard real-time, sliding-window rate limiter và delayed queue',
      'SET key val NX PX ttl': 'Dùng làm khóa chống cache stampede và dấu idempotency ngắn hạn',
      'Lua script / pipelining': 'Triệt tiêu race condition trong các chuỗi kiểm tra đọc-sửa-ghi nhiều bước',
    },
  },
  'bb-sql-db': {
    summary: 'Cơ sở dữ liệu quan hệ OLTP chuẩn ACID với B-Tree index, join và khóa ngoại cho tiền, tồn kho và thực thể cốt lõi.',
    notes: {
      'Primary-key / B-Tree index lookup': 'Duyệt O(log N); composite index tuân theo quy tắc tiền tố trái nhất',
      'Transactional write (WAL + commit)': '1 primary nhận ghi; mở rộng đọc ngang bằng async read replica',
      'SELECT ... FOR UPDATE / optimistic version': 'Chống đặt trùng và mất cập nhật trên tồn kho hoặc số dư có tranh chấp',
    },
  },
  'bb-nosql-kv': {
    summary: 'Kho NoSQL mở rộng ngang cho tốc độ đọc/ghi vài ms dự đoán được theo khóa partition/sort định sẵn mà không cần join nặng.',
    notes: {
      'GetItem / PutItem by partition key': 'Định tuyến băm thẳng tới shard sở hữu; tránh tạo hot partition key',
      'Query by (PK, SK range)': 'Đọc liên tiếp các item chung partition key được sắp theo sort key',
      'Conditional write (expected version/attr)': 'Hỗ trợ idempotency key và CAS nhẹ trên từng item mà không cần khóa nhiều dòng',
    },
  },
  'bb-wide-column': {
    summary: 'Kho LSM-tree không leader tối ưu cho tải ghi cực lớn, dữ liệu chuỗi thời gian, lịch sử chat và sẵn sàng đa vùng.',
    notes: {
      'Append / write (commit log + MemTable)': 'Ghi tuần tự tránh disk seek ngẫu nhiên; tùy chỉnh quorum W + R > N',
      'Partition-bounded range scan': 'Luôn truy vấn đủ partition key + thứ tự clustering; chia bucket cho partition nóng',
      'Delete (tombstone marker)': 'Xóa nhiều làm chậm scan cho tới khi compaction dọn hết tombstone',
    },
  },
  'bb-object-storage': {
    summary: 'Kho lưu trữ blob gần như vô hạn, độ bền 11 số 9 cho ảnh, video, chunk, backup và log qua HTTP với key bất biến.',
    notes: {
      'GET / PUT object (single stream)': 'Thông lượng cao nhưng quá chậm cho việc cập nhật dòng OLTP nóng',
      'Presigned upload / download URL': 'Client truyền thẳng với S3, giữ app server nhẹ và không tốn băng thông',
      'Multipart upload (5 MB–5 GB parts)': 'Thiết yếu cho video lớn và đồng bộ chia mảnh kiểu Dropbox',
    },
  },
  'bb-message-queue': {
    summary: 'Tách rời producer khỏi nhóm worker xử lý nền cho email, thông báo và job retry kèm dead-letter queue.',
    notes: {
      'Enqueue message': 'Làm mượt xung tải đột biến trước khi dồn xuống worker chậm hơn',
      'Receive + visibility timeout + ACK': 'Worker bắt buộc idempotent; tin chưa ACK sẽ xuất hiện lại để retry',
      'Dead-letter queue (DLQ) redirect': 'Cách ly poison message để không làm tắc toàn bộ hàng đợi lành mạnh',
    },
  },
  'bb-event-stream': {
    summary: 'Log phân mảnh bền vững hỗ trợ pub/sub thông lượng lớn, nhiều consumer group độc lập và replay theo offset.',
    notes: {
      'Produce (acks=all, batched)': 'Khóa băm chọn partition, đảm bảo thứ tự nghiêm ngặt bên trong 1 partition',
      'Consume by offset (consumer group)': 'Độ song song tối đa của mỗi group bằng số partition của topic',
      'Replay from earliest / timestamp': 'Dựng lại search index, cache hoặc bảng phân tích từ dòng event gốc',
    },
  },
  'bb-search-index': {
    summary: 'Chỉ mục đảo toàn văn (inverted index) tối ưu cho tìm kiếm xếp hạng từ khóa, autocomplete, phân tích log và lọc faceted.',
    notes: {
      'Tokenized full-text query (BM25)': 'Scatter-gather qua các shard; tránh phân trang quá sâu (dùng search_after)',
      'Index write (near-real-time refresh)': 'Không phải nguồn dữ liệu gốc — đồng bộ bất đồng bộ từ DB qua CDC/Kafka',
      'Prefix / edge-ngram autocomplete': 'Kết hợp Redis hoặc CDN cache cho các truy vấn đầu bảng nóng nhất',
    },
  },
  'bb-realtime-gateway': {
    summary: 'Duy trì hàng chục nghìn kết nối TCP bền vững trên mỗi node cho chat, bình luận trực tiếp, thông báo và trạng thái online.',
    notes: {
      'Connection upgrade & auth': 'Lưu bảng ánh xạ user_id → gateway_node trong Redis để định tuyến tin nhắn',
      'Push fan-out message delivery': 'Dùng SSE cho luồng 1 chiều server→client; WebSockets cho chat 2 chiều',
      'Heartbeat ping/pong + reconnect jitter': 'Phát hiện socket treo và chặn bão kết nối lại sau khi deploy',
    },
  },
  'bb-coordination': {
    summary: 'Kho metadata nhất quán mạnh dùng Raft/Zab cho bầu chọn leader, cấu hình, bản đồ shard và lease kèm fencing token.',
    notes: {
      'Linearizable read / compare-and-swap': 'Chỉ lưu dữ liệu nhỏ (MB, không phải GB) — dành cho metadata, không lưu blob',
      'Lease grant + ephemeral lock key': 'Tự nhả khóa khi holder sập; kết hợp fencing token tăng đơn điệu',
      'Watch prefix for config/leader changes': 'Tránh việc hàng trăm worker polling liên tục gây tải vô ích',
    },
  },
  'bb-stream-processor': {
    summary: 'Tính toán liên tục các phép tổng hợp theo cửa sổ, join, phát hiện gian lận và top-K trên luồng event vô hạn có checkpoint.',
    notes: {
      'Tumbling / sliding window aggregate': 'Gom event theo event-time kết hợp watermark để chịu được dữ liệu đến trễ',
      'State backend checkpoint': 'Lưu snapshot RocksDB + offset lên S3 để khôi phục chính xác khi node lỗi',
      'Deduplication by event_id + TTL': 'Xử lý đầu vào at-least-once để số liệu click quảng cáo/tính phí chính xác',
    },
  },
  'bb-geo-index': {
    summary: 'Ánh xạ tọa độ vĩ độ/kinh độ 2D thành ô phân cấp hoặc R-tree để truy vấn "tìm xung quanh" không phải quét toàn bảng.',
    notes: {
      'Point → cell ID encode (Geohash / H3)': 'Đổi (lat, lon) thành tiền tố chuỗi/số nguyên làm key cho Redis, KV hoặc shard',
      'k-ring / 9-neighbor proximity query': 'Quét ô trung tâm cùng 8 ô kề cận để tránh sót điểm nằm sát ranh giới',
      'PostGIS / Redis GEOSEARCH radius': 'Dùng Redis GEO cho vị trí tài xế biến động; PostGIS/S2/H3 cho dữ liệu POI bền vững',
    },
  },
};

export const SD_QUICK_TABLE_VI: Record<string, string> = {
  'L1 cache reference': 'Mốc chuẩn thanh ghi CPU / vòng lặp cực chặt',
  'L2 cache reference': 'Duyệt mảng tuần tự luôn nhanh hơn nhảy con trỏ',
  'Mutex lock / unlock': 'Đồng bộ trong tiến trình; tranh chấp vẫn giết thông lượng',
  'Main memory (RAM) read': 'Nền tảng tạo nên tốc độ in-memory của Redis/Memcached',
  'Read 1 MB sequentially from RAM': 'Ngân sách quét bộ nhớ & serialize dữ liệu',
  'Same-DC network round trip': 'Ngân sách RPC App → Redis / DB trong cùng một AZ',
  'SSD random read (4 KB)': 'Đọc trang index DB ngẫu nhiên (chậm gấp ~1.000× RAM)',
  'Read 1 MB sequentially from SSD': 'Lý do compaction LSM & đọc log Kafka chuộng I/O tuần tự',
  'HDD seek + read 1 MB': 'Mốc chuẩn lưu trữ lạnh / ổ cứng cơ quay',
  'Cross-continent packet (CA ↔ NL)': 'Lý do cần CDN, đọc đa vùng và giảm số vòng round-trip',
  'Seconds per day': 'Chia tổng request/ngày cho 10^5 để nhẩm nhanh QPS',
  '1M req/day throughput': 'Nhân QPS trung bình với 2–3× (5–10× cho flash sale)',
  'Availability: 99.9% (3 nines)': 'Mức SLO phổ biến cho API B2B / consumer web',
  'Availability: 99.99% (4 nines)': 'Thanh toán / hạ tầng lõi — đòi hỏi failover multi-AZ tự động',
};
