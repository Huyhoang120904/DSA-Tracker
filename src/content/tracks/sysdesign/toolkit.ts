import type { UnifiedQuickRefRow, UnifiedToolkitItem } from '@/content/schema';

export const SYSTEM_DESIGN_TOOLKIT: UnifiedToolkitItem[] = [
  {
    id: 'bb-load-balancer',
    name: 'Load Balancer (L4 / L7)',
    module: 'Traffic & Edge · NGINX / ALB / Envoy',
    summary: {
      vi: 'Phân phối lưu lượng đến các backend stateless khỏe mạnh để loại bỏ single point of failure và hỗ trợ mở rộng ngang.',
      en: 'Distributes incoming client traffic across healthy stateless backends to prevent single points of failure and enable horizontal scaling.',
    },
    operations: [
      {
        op: 'L4 TCP/UDP forwarding (e.g., NLB)',
        complexity: '~0.1–0.5 ms overhead · millions req/s',
        note: {
          vi: 'Định tuyến theo IP/port không đọc payload HTTP; độ trễ thấp nhất',
          en: 'Routes by IP/port without inspecting HTTP payloads; lowest latency',
        },
      },
      {
        op: 'L7 HTTP routing & TLS termination',
        complexity: '~0.5–2 ms overhead · 100k+ req/s/node',
        note: {
          vi: 'Định tuyến theo path, header, cookie; hỗ trợ sticky session và canary',
          en: 'Routes by path, headers, or cookies; supports sticky sessions and canary splits',
        },
      },
      {
        op: 'Active health check & drain',
        complexity: 'Every 5–30 s interval',
        note: {
          vi: 'Loại instance lỗi trước khi mất request; xả kết nối mượt khi deploy',
          en: 'Removes unhealthy instances before user traffic drops; graceful connection draining on deploy',
        },
      },
      {
        op: 'Least-connections / weighted routing',
        complexity: 'O(1)–O(k) per request',
        note: {
          vi: 'Hiệu quả hơn round-robin khi thời gian xử lý mỗi request chênh lệch lớn',
          en: 'Beats round-robin when request durations vary widely',
        },
      },
    ],
    snippet: `upstream app_pool {
    least_conn;
    server app-1:8080 max_fails=3 fail_timeout=10s;
    server app-2:8080 max_fails=3 fail_timeout=10s;
    server app-3:8080 backup;
    keepalive 64;
}

server {
    listen 443 ssl http2;
    location /api/ {
        proxy_pass http://app_pool;
        proxy_next_upstream error timeout http_502 http_503;
    }
}`,
    docUrl: 'https://nginx.org/en/docs/http/load_balancing.html',
  },
  {
    id: 'bb-cdn',
    name: 'CDN (Content Delivery Network)',
    module: 'Traffic & Edge · Cloudflare / CloudFront',
    summary: {
      vi: 'Cache tài nguyên tĩnh, mảnh media và response API có thể cache tại edge PoP toàn cầu để giảm latency và che chắn origin.',
      en: 'Caches static assets, media segments, and cacheable API responses at globally distributed edge PoPs to slash latency and shield origin servers.',
    },
    operations: [
      {
        op: 'Edge cache hit (PoP → client)',
        complexity: '~5–30 ms RTT',
        note: {
          vi: 'Phục vụ thẳng từ edge gần user nhất, không chạm về origin',
          en: 'Serves bytes from the nearest metro edge without touching the origin',
        },
      },
      {
        op: 'Edge cache miss (origin shield fetch)',
        complexity: '~50–200 ms RTT',
        note: {
          vi: 'Origin shield gộp các miss đồng thời theo vùng thành một request duy nhất',
          en: 'Origin shield collapses concurrent misses per region into a single fetch',
        },
      },
      {
        op: 'Surrogate-key / path invalidation',
        complexity: '~1–10 s global propagation',
        note: {
          vi: 'Ưu tiên URL kèm hash nội dung + max-age dài thay vì xóa cache liên tục',
          en: 'Prefer content-hashed URLs (app.a3f9c.js) + long max-age over frequent purges',
        },
      },
    ],
    snippet: `# Immutable versioned static assets (JS/CSS/images)
Cache-Control: public, max-age=31536000, immutable

# Short-lived dynamic API response with stale-while-revalidate
Cache-Control: public, s-maxage=60, stale-while-revalidate=30
Vary: Accept-Encoding

# Signed private media URL (expiration + HMAC signature)
https://cdn.example.com/v/9421/720p.m3u8?exp=1760000000&sig=abc123`,
    docUrl: 'https://www.cloudflare.com/learning/cdn/what-is-a-cdn/',
  },
  {
    id: 'bb-api-gateway',
    name: 'API Gateway & Reverse Proxy',
    module: 'Traffic & Edge · Kong / AWS API GW / Envoy',
    summary: {
      vi: 'Cửa ngõ công khai duy nhất để terminate TLS, kiểm tra auth/rate limit, validate input và định tuyến xuống microservices.',
      en: 'Single public entry point that terminates TLS, enforces authentication and rate limits, validates requests, and routes to downstream microservices.',
    },
    operations: [
      {
        op: 'TLS + JWT authN/Z verification',
        complexity: '~0.2–1 ms (cached JWKS)',
        note: {
          vi: 'Gom kiểm tra danh tính về một chỗ để tránh lặp code ở service nội bộ',
          en: 'Centralizes identity checks so internal services avoid duplicating boilerplate',
        },
      },
      {
        op: 'Rate limiting (token bucket / sliding window)',
        complexity: '~0.5–2 ms (Redis Lua check)',
        note: {
          vi: 'Chặn client lạm dụng và bão retry; trả 429 kèm Retry-After',
          en: 'Protects backends from abusive clients and retry storms; returns 429 + Retry-After',
        },
      },
      {
        op: 'Request aggregation / protocol translation',
        complexity: 'Depends on fan-out',
        note: {
          vi: 'Chuyển REST/JSON bên ngoài sang gRPC nội bộ và gắn trace ID phân tán',
          en: 'Translates public REST/JSON to internal gRPC and emits distributed trace IDs',
        },
      },
    ],
    snippet: `# Envoy-style route + rate limit policy (conceptual)
routes:
  - match: { prefix: "/v1/orders" }
    route: { cluster: orders_grpc, timeout: 2.0s }
    retry_policy: { retry_on: "5xx,connect-failure", num_retries: 2 }
    rate_limit:
      key: user_id
      algorithm: token_bucket
      capacity: 100
      refill_per_sec: 20
response_headers:
  X-RateLimit-Remaining: "42"`,
    docUrl: 'https://docs.cloud.google.com/apis/design',
  },
  {
    id: 'bb-cache-redis',
    name: 'Distributed Cache (Redis)',
    module: 'Caching & State · Redis / Valkey / Memcached',
    summary: {
      vi: 'Kho lưu trữ trên RAM cho tốc độ đọc dưới 1 ms, session, bộ đếm rate limit, leaderboard và khóa tạm.',
      en: 'In-memory data structure store for sub-millisecond reads, session state, rate-limit counters, leaderboards, and distributed coordination primitives.',
    },
    operations: [
      {
        op: 'GET / SET / INCR (string key)',
        complexity: '~0.2–1 ms · ~100k ops/s/shard',
        note: {
          vi: 'Vòng lặp đơn luồng giúp thao tác trên 1 key luôn atomic',
          en: 'Single-threaded command loop gives atomic single-key operations',
        },
      },
      {
        op: 'ZADD / ZREVRANGE (sorted set)',
        complexity: 'O(log N) / O(log N + M)',
        note: {
          vi: 'Xây leaderboard real-time, sliding-window rate limiter và delayed queue',
          en: 'Powers real-time leaderboards, sliding-window rate limiters, and delayed queues',
        },
      },
      {
        op: 'SET key val NX PX ttl',
        complexity: '~0.5 ms atomic lease',
        note: {
          vi: 'Dùng làm khóa chống cache stampede và dấu idempotency ngắn hạn',
          en: 'Used for cache-stampede locks and short-lived idempotency markers',
        },
      },
      {
        op: 'Lua script / pipelining',
        complexity: '1 RTT per batch',
        note: {
          vi: 'Triệt tiêu race condition trong các chuỗi kiểm tra đọc-sửa-ghi nhiều bước',
          en: 'Eliminates race conditions in multi-step read-modify-write checks',
        },
      },
    ],
    snippet: `# Cache-aside with jittered TTL to avoid mass expiration
def get_user(user_id):
    key = f"user:{user_id}"
    cached = redis.get(key)
    if cached is not None:
        return json.loads(cached)
    row = db.query("SELECT * FROM users WHERE id = %s", user_id)
    if row is None:
        redis.setex(key, 60, "null")  # negative cache
        return None
    ttl = 300 + random.randint(0, 60)
    redis.setex(key, ttl, json.dumps(row))
    return row`,
    docUrl: 'https://redis.io/docs/latest/',
  },
  {
    id: 'bb-sql-db',
    name: 'Relational DB (PostgreSQL)',
    module: 'Storage · PostgreSQL / MySQL',
    summary: {
      vi: 'Cơ sở dữ liệu quan hệ OLTP chuẩn ACID với B-Tree index, join và khóa ngoại cho tiền, tồn kho và thực thể cốt lõi.',
      en: 'ACID-compliant OLTP database with B-Tree indexes, joins, foreign keys, and strong transactional guarantees for money, inventory, and core entities.',
    },
    operations: [
      {
        op: 'Primary-key / B-Tree index lookup',
        complexity: '~1–5 ms · 10k–50k reads/s',
        note: {
          vi: 'Duyệt O(log N); composite index tuân theo quy tắc tiền tố trái nhất',
          en: 'O(log N) disk/buffer-pool traversal; composite index obeys leftmost-prefix rule',
        },
      },
      {
        op: 'Transactional write (WAL + commit)',
        complexity: '~2–10 ms · 2k–15k writes/s',
        note: {
          vi: '1 primary nhận ghi; mở rộng đọc ngang bằng async read replica',
          en: 'Single primary handles writes; scale reads horizontally via async read replicas',
        },
      },
      {
        op: 'SELECT ... FOR UPDATE / optimistic version',
        complexity: 'Row-lock duration bound',
        note: {
          vi: 'Chống đặt trùng và mất cập nhật trên tồn kho hoặc số dư có tranh chấp',
          en: 'Prevents double-booking and lost updates on contended inventory or balances',
        },
      },
    ],
    snippet: `-- Idempotent reservation with optimistic concurrency check
BEGIN;
UPDATE seats
SET status = 'HELD',
    held_by = $1,
    hold_expires_at = NOW() + INTERVAL '10 minutes',
    version = version + 1
WHERE seat_id = $2
  AND status = 'AVAILABLE'
  AND version = $3;
-- Check affected_rows == 1 before committing
COMMIT;`,
    docUrl: 'https://www.postgresql.org/docs/current/indexes.html',
  },
  {
    id: 'bb-nosql-kv',
    name: 'Key-Value / Document NoSQL',
    module: 'Storage · DynamoDB / MongoDB',
    summary: {
      vi: 'Kho NoSQL mở rộng ngang cho tốc độ đọc/ghi vài ms dự đoán được theo khóa partition/sort định sẵn mà không cần join nặng.',
      en: 'Horizontally scalable non-relational store designed for predictable single-digit millisecond access by known partition/sort keys without expensive joins.',
    },
    operations: [
      {
        op: 'GetItem / PutItem by partition key',
        complexity: '~1–10 ms p99 · scales linearly',
        note: {
          vi: 'Định tuyến băm thẳng tới shard sở hữu; tránh tạo hot partition key',
          en: 'Hash-routed directly to owning shard; avoid hot partition keys',
        },
      },
      {
        op: 'Query by (PK, SK range)',
        complexity: '~2–15 ms (paginated)',
        note: {
          vi: 'Đọc liên tiếp các item chung partition key được sắp theo sort key',
          en: 'Reads contiguous items sharing a partition key sorted by SK',
        },
      },
      {
        op: 'Conditional write (expected version/attr)',
        complexity: 'Atomic per item',
        note: {
          vi: 'Hỗ trợ idempotency key và CAS nhẹ trên từng item mà không cần khóa nhiều dòng',
          en: 'Supports idempotency keys and lightweight CAS without multi-row locks',
        },
      },
    ],
    snippet: `# Access-pattern-first DynamoDB key schema (orders + items)
Table: Commerce
  PK = "USER#u42"   SK = "ORDER#2026-12-20#o901"  -> order summary
  PK = "ORDER#o901" SK = "ITEM#sku-77"            -> line item
  PK = "IDEMP#k88"  SK = "META"                   -> ttl=86400s

# Conditional put prevents duplicate order creation
PutItem(
  Item={"PK": "IDEMP#k88", "SK": "META", "order_id": "o901"},
  ConditionExpression="attribute_not_exists(PK)"
)`,
    docUrl: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html',
  },
  {
    id: 'bb-wide-column',
    name: 'Wide-Column Store',
    module: 'Storage · Cassandra / ScyllaDB / Bigtable',
    summary: {
      vi: 'Kho LSM-tree không leader tối ưu cho tải ghi cực lớn, dữ liệu chuỗi thời gian, lịch sử chat và sẵn sàng đa vùng.',
      en: 'Leaderless LSM-tree distributed store tuned for massive write throughput, time-series logs, chat histories, and multi-region availability.',
    },
    operations: [
      {
        op: 'Append / write (commit log + MemTable)',
        complexity: '~1–5 ms · 100k+ writes/s/cluster',
        note: {
          vi: 'Ghi tuần tự tránh disk seek ngẫu nhiên; tùy chỉnh quorum W + R > N',
          en: 'Sequential I/O avoids random disk seeks; tunable quorum W + R > N',
        },
      },
      {
        op: 'Partition-bounded range scan',
        complexity: '~2–15 ms p99',
        note: {
          vi: 'Luôn truy vấn đủ partition key + thứ tự clustering; chia bucket cho partition nóng',
          en: 'Always query by full partition key + clustering key order; bucket hot partitions',
        },
      },
      {
        op: 'Delete (tombstone marker)',
        complexity: 'Cheap write, costly read',
        note: {
          vi: 'Xóa nhiều làm chậm scan cho tới khi compaction dọn hết tombstone',
          en: 'Heavy deletes slow scans until compaction clears tombstones',
        },
      },
    ],
    snippet: `-- Time-bucketed chat messages (Discord-style bounded partitions)
CREATE TABLE messages (
    channel_id bigint,
    bucket     int,      -- e.g. 10-day window derived from Snowflake ID
    message_id bigint,   -- time-sortable 64-bit Snowflake ID
    author_id  bigint,
    content    text,
    PRIMARY KEY ((channel_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);`,
    docUrl: 'https://cassandra.apache.org/doc/',
  },
  {
    id: 'bb-object-storage',
    name: 'Object Storage (Blob)',
    module: 'Storage · Amazon S3 / GCS / MinIO',
    summary: {
      vi: 'Kho lưu trữ blob gần như vô hạn, độ bền 11 số 9 cho ảnh, video, chunk, backup và log qua HTTP với key bất biến.',
      en: 'Virtually unlimited, 11-nines durable storage for unstructured blobs (images, videos, chunks, backups, logs) accessed over HTTP via immutable keys.',
    },
    operations: [
      {
        op: 'GET / PUT object (single stream)',
        complexity: '~20–100 ms TTFB · GB/s aggregate',
        note: {
          vi: 'Thông lượng cao nhưng quá chậm cho việc cập nhật dòng OLTP nóng',
          en: 'High throughput but too slow for hot OLTP row updates',
        },
      },
      {
        op: 'Presigned upload / download URL',
        complexity: '0 bytes through app tier',
        note: {
          vi: 'Client truyền thẳng với S3, giữ app server nhẹ và không tốn băng thông',
          en: 'Clients transfer directly to/from object storage, keeping web servers light',
        },
      },
      {
        op: 'Multipart upload (5 MB–5 GB parts)',
        complexity: 'Parallelizable + resumable',
        note: {
          vi: 'Thiết yếu cho video lớn và đồng bộ chia mảnh kiểu Dropbox',
          en: 'Essential for large video files and Dropbox-style chunked sync',
        },
      },
    ],
    snippet: `# Backend issues a short-lived presigned PUT URL
url = s3.generate_presigned_url(
    ClientMethod="put_object",
    Params={
        "Bucket": "media-raw",
        "Key": f"uploads/{user_id}/{uuid4()}.mp4",
        "ContentType": "video/mp4",
    },
    ExpiresIn=300,
)
# Client PUTs binary directly to S3; S3 event triggers transcode worker`,
    docUrl: 'https://docs.aws.amazon.com/s3/',
  },
  {
    id: 'bb-message-queue',
    name: 'Message Queue (Point-to-Point)',
    module: 'Async & Messaging · Amazon SQS / RabbitMQ',
    summary: {
      vi: 'Tách rời producer khỏi nhóm worker xử lý nền cho email, thông báo và job retry kèm dead-letter queue.',
      en: 'Decouples producers from competing worker pools for background jobs, emails, notifications, and retryable tasks with dead-letter queues.',
    },
    operations: [
      {
        op: 'Enqueue message',
        complexity: '~1–10 ms durable ack',
        note: {
          vi: 'Làm mượt xung tải đột biến trước khi dồn xuống worker chậm hơn',
          en: 'Smooths bursty spikes before they hit slower downstream workers',
        },
      },
      {
        op: 'Receive + visibility timeout + ACK',
        complexity: 'At-least-once delivery',
        note: {
          vi: 'Worker bắt buộc idempotent; tin chưa ACK sẽ xuất hiện lại để retry',
          en: 'Workers must be idempotent; un-ACKed messages reappear for retry',
        },
      },
      {
        op: 'Dead-letter queue (DLQ) redirect',
        complexity: 'After maxReceiveCount (e.g. 5)',
        note: {
          vi: 'Cách ly poison message để không làm tắc toàn bộ hàng đợi lành mạnh',
          en: 'Isolates poison messages so they cannot block healthy queue traffic',
        },
      },
    ],
    snippet: `# Idempotent queue worker loop with exponential retry + DLQ
msg = sqs.receive_message(VisibilityTimeout=30, WaitTimeSeconds=20)
event = json.loads(msg.body)
if db.already_processed(event["idempotency_key"]):
    sqs.delete_message(msg.receipt_handle)
    continue
try:
    send_notification(event)
    db.mark_processed(event["idempotency_key"])
    sqs.delete_message(msg.receipt_handle)
except TransientError:
    pass  # visibility timeout expires; broker redelivers (DLQ after 5)`,
    docUrl: 'https://docs.aws.amazon.com/sqs/',
  },
  {
    id: 'bb-event-stream',
    name: 'Event Stream / Distributed Log',
    module: 'Async & Messaging · Apache Kafka / Pulsar',
    summary: {
      vi: 'Log phân mảnh bền vững hỗ trợ pub/sub thông lượng lớn, nhiều consumer group độc lập và replay theo offset.',
      en: 'Durable, append-only partitioned log supporting high-throughput pub/sub, multiple independent consumer groups, and offset-based replay.',
    },
    operations: [
      {
        op: 'Produce (acks=all, batched)',
        complexity: '~2–15 ms · MB/s–GB/s cluster',
        note: {
          vi: 'Khóa băm chọn partition, đảm bảo thứ tự nghiêm ngặt bên trong 1 partition',
          en: 'Keyed hash selects partition, guaranteeing strict ordering within one partition',
        },
      },
      {
        op: 'Consume by offset (consumer group)',
        complexity: 'Sequential disk read · zero-copy',
        note: {
          vi: 'Độ song song tối đa của mỗi group bằng số partition của topic',
          en: 'Max parallelism per group equals the topic partition count',
        },
      },
      {
        op: 'Replay from earliest / timestamp',
        complexity: 'Bounded by retention (days–∞)',
        note: {
          vi: 'Dựng lại search index, cache hoặc bảng phân tích từ dòng event gốc',
          en: 'Rebuilds search indexes, caches, or analytics tables from source events',
        },
      },
    ],
    snippet: `# Partition key guarantees per-order event ordering
producer.send(
    topic="order.events",
    key=order_id.encode(),       # same order_id -> same partition
    value=json.dumps({
        "event_id": str(uuid4()),
        "type": "ORDER_PAID",
        "order_id": order_id,
        "amount_cents": 4900,
    }).encode(),
)
# Independent consumer groups: billing-svc, search-indexer, analytics`,
    docUrl: 'https://kafka.apache.org/intro',
  },
  {
    id: 'bb-search-index',
    name: 'Search Index (Inverted Index)',
    module: 'Search & Discovery · Elasticsearch / OpenSearch',
    summary: {
      vi: 'Chỉ mục đảo toàn văn (inverted index) tối ưu cho tìm kiếm xếp hạng từ khóa, autocomplete, phân tích log và lọc faceted.',
      en: 'Full-text inverted index and faceted query engine optimized for ranked keyword search, prefix autocomplete, log analytics, and fuzzy matching.',
    },
    operations: [
      {
        op: 'Tokenized full-text query (BM25)',
        complexity: '~10–50 ms p95',
        note: {
          vi: 'Scatter-gather qua các shard; tránh phân trang quá sâu (dùng search_after)',
          en: 'Scatter-gather across index shards; keep deep pagination bounded (search_after)',
        },
      },
      {
        op: 'Index write (near-real-time refresh)',
        complexity: '~1 s visibility lag',
        note: {
          vi: 'Không phải nguồn dữ liệu gốc — đồng bộ bất đồng bộ từ DB qua CDC/Kafka',
          en: 'Not a primary system of record — sync asynchronously from DB via CDC/Kafka',
        },
      },
      {
        op: 'Prefix / edge-ngram autocomplete',
        complexity: '~5–20 ms p95',
        note: {
          vi: 'Kết hợp Redis hoặc CDN cache cho các truy vấn đầu bảng nóng nhất',
          en: 'Combine with Redis or CDN cache for hottest head queries',
        },
      },
    ],
    snippet: `GET /products/_search
{
  "query": {
    "bool": {
      "must":   { "match": { "title": "wireless headphones" } },
      "filter": [{ "term": { "in_stock": true } }, { "range": { "price": { "lte": 200 } } }]
    }
  },
  "sort": [{ "_score": "desc" }, { "id": "asc" }],
  "size": 20
}`,
    docUrl: 'https://www.elastic.co/docs',
  },
  {
    id: 'bb-realtime-gateway',
    name: 'Real-time Gateway (WebSockets / SSE)',
    module: 'Real-time · WebSockets / SSE / gRPC Streams',
    summary: {
      vi: 'Duy trì hàng chục nghìn kết nối TCP bền vững trên mỗi node cho chat, bình luận trực tiếp, thông báo và trạng thái online.',
      en: 'Holds tens of thousands of stateful long-lived TCP connections per node for instant chat messages, live comments, notifications, and presence updates.',
    },
    operations: [
      {
        op: 'Connection upgrade & auth',
        complexity: '1 HTTP handshake · ~10–50 KB RAM/conn',
        note: {
          vi: 'Lưu bảng ánh xạ user_id → gateway_node trong Redis để định tuyến tin nhắn',
          en: 'Track user_id → gateway_node in Redis/connection registry for routing',
        },
      },
      {
        op: 'Push fan-out message delivery',
        complexity: '~10–100 ms end-to-end',
        note: {
          vi: 'Dùng SSE cho luồng 1 chiều server→client; WebSockets cho chat 2 chiều',
          en: 'Use SSE for server→client streams (live feeds); WebSockets for bidirectional chat',
        },
      },
      {
        op: 'Heartbeat ping/pong + reconnect jitter',
        complexity: 'Every 15–30 s',
        note: {
          vi: 'Phát hiện socket treo và chặn bão kết nối lại sau khi deploy',
          en: 'Detects half-open sockets and prevents thundering-herd reconnects after deploy',
        },
      },
    ],
    snippet: `# Server-side message routing to a user's active WebSocket gateway
def deliver(recipient_id, payload):
    gateway_nodes = redis.smembers(f"ws:user:{recipient_id}")
    if not gateway_nodes:
        enqueue_offline_push(recipient_id, payload)
        return
    for node_id in gateway_nodes:
        pubsub.publish(f"gw:{node_id}", json.dumps({
            "to": recipient_id,
            "data": payload,
        }))`,
    docUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API',
  },
  {
    id: 'bb-coordination',
    name: 'Coordination Service (CP)',
    module: 'Consensus & Metadata · etcd / ZooKeeper',
    summary: {
      vi: 'Kho metadata nhất quán mạnh dùng Raft/Zab cho bầu chọn leader, cấu hình, bản đồ shard và lease kèm fencing token.',
      en: 'Raft/Zab-backed strongly consistent small-data store for leader election, configuration metadata, shard ownership maps, and leases with fencing tokens.',
    },
    operations: [
      {
        op: 'Linearizable read / compare-and-swap',
        complexity: '~5–20 ms (quorum RTT)',
        note: {
          vi: 'Chỉ lưu dữ liệu nhỏ (MB, không phải GB) — dành cho metadata, không lưu blob',
          en: 'Keep datasets small (MBs, not GBs) — meant for metadata, never user blobs',
        },
      },
      {
        op: 'Lease grant + ephemeral lock key',
        complexity: 'TTL heartbeat (e.g. 10 s)',
        note: {
          vi: 'Tự nhả khóa khi holder sập; kết hợp fencing token tăng đơn điệu',
          en: 'Auto-releases if holder crashes; pair with monotonically increasing fencing token',
        },
      },
      {
        op: 'Watch prefix for config/leader changes',
        complexity: 'Sub-second push notify',
        note: {
          vi: 'Tránh việc hàng trăm worker polling liên tục gây tải vô ích',
          en: 'Avoids aggressive polling from hundreds of worker nodes',
        },
      },
    ],
    snippet: `# Lease-backed lock with fencing token (conceptual etcd flow)
lease = etcd.lease(ttl=10)
ok, rev = etcd.put_if_absent("/locks/payout-job", worker_id, lease=lease)
if ok:
    # Pass monotonic revision as fencing token to downstream DB!
    # DB rejects writes where token < last_seen_token.
    db.run_payout(job_id, fencing_token=rev)`,
    docUrl: 'https://etcd.io/docs/',
  },
  {
    id: 'bb-stream-processor',
    name: 'Stream Processor',
    module: 'Analytics & Compute · Apache Flink / Kafka Streams',
    summary: {
      vi: 'Tính toán liên tục các phép tổng hợp theo cửa sổ, join, phát hiện gian lận và top-K trên luồng event vô hạn có checkpoint.',
      en: 'Continuously computes stateful windowed aggregations, joins, fraud signals, and top-K counts over unbounded event streams with checkpointed recovery.',
    },
    operations: [
      {
        op: 'Tumbling / sliding window aggregate',
        complexity: 'Sub-second–few seconds lag',
        note: {
          vi: 'Gom event theo event-time kết hợp watermark để chịu được dữ liệu đến trễ',
          en: 'Groups events by event time using watermarks to tolerate late arrivals',
        },
      },
      {
        op: 'State backend checkpoint',
        complexity: 'Every 10–60 s async snapshot',
        note: {
          vi: 'Lưu snapshot RocksDB + offset lên S3 để khôi phục chính xác khi node lỗi',
          en: 'Persists RocksDB state + offsets to S3 for exact recovery after node failure',
        },
      },
      {
        op: 'Deduplication by event_id + TTL',
        complexity: 'O(1) local RocksDB lookup',
        note: {
          vi: 'Xử lý đầu vào at-least-once để số liệu click quảng cáo/tính phí chính xác',
          en: 'Handles at-least-once upstream retries for accurate ad-click or billing counts',
        },
      },
    ],
    snippet: `-- Conceptual windowed ad-click aggregation (event-time + watermark)
SELECT
  ad_id,
  TUMBLE_START(event_time, INTERVAL '1' MINUTE) AS window_start,
  COUNT(*) AS clicks
FROM ad_clicks_stream /* WATERMARK: event_time - 10s */
GROUP BY ad_id, TUMBLE(event_time, INTERVAL '1' MINUTE);`,
    docUrl: 'https://flink.apache.org/docs/',
  },
  {
    id: 'bb-geo-index',
    name: 'Geospatial Index',
    module: 'Location · Geohash / Quadtree / Uber H3 / PostGIS',
    summary: {
      vi: 'Ánh xạ tọa độ vĩ độ/kinh độ 2D thành ô phân cấp hoặc R-tree để truy vấn "tìm xung quanh" không phải quét toàn bảng.',
      en: 'Maps 2D latitude/longitude coordinates into hierarchical cells or R-trees so "find nearby drivers/places" avoids expensive full-table distance scans.',
    },
    operations: [
      {
        op: 'Point → cell ID encode (Geohash / H3)',
        complexity: 'O(1) · <1 µs CPU',
        note: {
          vi: 'Đổi (lat, lon) thành tiền tố chuỗi/số nguyên làm key cho Redis, KV hoặc shard',
          en: 'Convert (lat, lon) to string/int prefix for Redis, KV, or sharding keys',
        },
      },
      {
        op: 'k-ring / 9-neighbor proximity query',
        complexity: '~1–10 ms',
        note: {
          vi: 'Quét ô trung tâm cùng 8 ô kề cận để tránh sót điểm nằm sát ranh giới',
          en: 'Query target cell plus 8 adjacent cells to eliminate boundary edge bugs',
        },
      },
      {
        op: 'PostGIS / Redis GEOSEARCH radius',
        complexity: '~1–15 ms (indexed)',
        note: {
          vi: 'Dùng Redis GEO cho vị trí tài xế biến động; PostGIS/S2/H3 cho dữ liệu POI bền vững',
          en: 'Use Redis GEO for volatile driver pings; PostGIS/S2/H3 for persistent POI catalogs',
        },
      },
    ],
    snippet: `# Redis GEO commands for real-time driver locations (Uber-style)
GEOADD drivers:hcm 106.7009 10.7769 "driver:1042"
GEOSEARCH drivers:hcm FROMLONLAT 106.701 10.777 BYRADIUS 3 km ASC COUNT 10

# For sharding / KV lookups: always fetch center cell + 8 neighbors
cells = [geohash_center] + geohash_neighbors(geohash_center)`,
    docUrl: 'https://h3geo.org/docs/',
  },
];

export const SYSTEM_DESIGN_QUICK_REF: UnifiedQuickRefRow[] = [
  {
    constraint: 'L1 cache reference',
    maxComplexity: '0.5 ns',
    typicalPattern: {
      vi: 'Mốc chuẩn thanh ghi CPU / vòng lặp cực chặt',
      en: 'CPU register / tight inner loop baseline',
    },
  },
  {
    constraint: 'L2 cache reference',
    maxComplexity: '7 ns (~14× L1)',
    typicalPattern: {
      vi: 'Duyệt mảng tuần tự luôn nhanh hơn nhảy con trỏ',
      en: 'Sequential array access beats pointer chasing',
    },
  },
  {
    constraint: 'Mutex lock / unlock',
    maxComplexity: '25–100 ns',
    typicalPattern: {
      vi: 'Đồng bộ trong tiến trình; tranh chấp vẫn giết thông lượng',
      en: 'In-process synchronization; contention still kills throughput',
    },
  },
  {
    constraint: 'Main memory (RAM) read',
    maxComplexity: '100 ns (~200× L1)',
    typicalPattern: {
      vi: 'Nền tảng tạo nên tốc độ in-memory của Redis/Memcached',
      en: 'Basis for Redis/Memcached in-memory speed',
    },
  },
  {
    constraint: 'Read 1 MB sequentially from RAM',
    maxComplexity: '250 µs (~4 GB/s)',
    typicalPattern: {
      vi: 'Ngân sách quét bộ nhớ & serialize dữ liệu',
      en: 'In-memory scans & serialization budget',
    },
  },
  {
    constraint: 'Same-DC network round trip',
    maxComplexity: '0.5 ms',
    typicalPattern: {
      vi: 'Ngân sách RPC App → Redis / DB trong cùng một AZ',
      en: 'App → Redis / DB RPC budget inside one AZ',
    },
  },
  {
    constraint: 'SSD random read (4 KB)',
    maxComplexity: '0.1–0.15 ms',
    typicalPattern: {
      vi: 'Đọc trang index DB ngẫu nhiên (chậm gấp ~1.000× RAM)',
      en: 'Random DB index page fetch (~1,000× slower than RAM)',
    },
  },
  {
    constraint: 'Read 1 MB sequentially from SSD',
    maxComplexity: '1 ms (~1 GB/s)',
    typicalPattern: {
      vi: 'Lý do compaction LSM & đọc log Kafka chuộng I/O tuần tự',
      en: 'Why LSM compaction & Kafka log scans favor sequential I/O',
    },
  },
  {
    constraint: 'HDD seek + read 1 MB',
    maxComplexity: '10 ms seek · 20–30 ms/MB',
    typicalPattern: {
      vi: 'Mốc chuẩn lưu trữ lạnh / ổ cứng cơ quay',
      en: 'Cold archive / spinning disk baseline',
    },
  },
  {
    constraint: 'Cross-continent packet (CA ↔ NL)',
    maxComplexity: '150 ms RTT',
    typicalPattern: {
      vi: 'Lý do cần CDN, đọc đa vùng và giảm số vòng round-trip',
      en: 'Why CDNs, multi-region reads, and fewer round trips matter',
    },
  },
  {
    constraint: 'Seconds per day',
    maxComplexity: '86,400 s (≈ 10^5 s)',
    typicalPattern: {
      vi: 'Chia tổng request/ngày cho 10^5 để nhẩm nhanh QPS',
      en: 'Divide daily events by 10^5 for quick mental QPS',
    },
  },
  {
    constraint: '1M req/day throughput',
    maxComplexity: '≈ 12 QPS avg · 25–35 peak',
    typicalPattern: {
      vi: 'Nhân QPS trung bình với 2–3× (5–10× cho flash sale)',
      en: 'Multiply avg QPS by 2–3× (5–10× for flash spikes)',
    },
  },
  {
    constraint: 'Availability: 99.9% (3 nines)',
    maxComplexity: '8.76 hr/yr · 43.8 min/mo',
    typicalPattern: {
      vi: 'Mức SLO phổ biến cho API B2B / consumer web',
      en: 'Standard B2B/consumer web API SLO baseline',
    },
  },
  {
    constraint: 'Availability: 99.99% (4 nines)',
    maxComplexity: '52.6 min/yr · 4.38 min/mo',
    typicalPattern: {
      vi: 'Thanh toán / hạ tầng lõi — đòi hỏi failover multi-AZ tự động',
      en: 'Payments/core infra — requires multi-AZ failover & automation',
    },
  },
];
