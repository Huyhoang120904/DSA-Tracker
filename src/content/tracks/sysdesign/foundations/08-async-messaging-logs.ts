import type { FoundationTopic } from '@/content/schema';

export const asyncMessagingLogs: FoundationTopic = {
  id: 'sd-f-async-messaging',
  order: 8,
  readMinutes: 26,
  shortTitle: {
    vi: 'Queue, Log & Outbox',
    en: 'Async & Event Logs',
  },
  badge: {
    vi: 'Nền tảng 08 · Messaging & Logs',
    en: 'Foundation 08 · Messaging & Logs',
  },
  title: {
    vi: 'Messaging Bất đồng bộ, Distributed Event Log, Outbox/CDC & Idempotency',
    en: 'Asynchronous Messaging, Event Logs, Transactional Outbox & Idempotency',
  },
  summary: {
    vi: 'Phân biệt Queue điểm-tới-điểm (SQS/RabbitMQ) với **Append-Only Partitioned Log** (Kafka), giải thích vì sao "exactly-once delivery" qua mạng là bất khả thi nếu thiếu **idempotency end-to-end**, khắc phục lỗi Dual-Write bằng **Transactional Outbox SQL + Debezium CDC**, thiết kế **Stripe Idempotency Key state machine**, DLQ và xử lý Hot Partition.',
    en: 'Contrast point-to-point queues (SQS/RabbitMQ) against **append-only partitioned logs** (Kafka), demystify at-least-once vs **effectively-once**, eliminate dual-write bugs via **Transactional Outbox + CDC**, build Stripe-grade **idempotency state machines**, and manage DLQs and skewed partitions.',
  },
  whyItMatters: {
    vi: 'Gọi REST đồng bộ qua 5 microservices ghép chặt cả hệ thống lại với nhau — 1 service lag kéo sập toàn bộ. Chuyển sang kiến trúc hướng sự kiện giải phóng throughput nhưng mở ra lớp lỗi mới (tin trùng, lệch thứ tự, ghi kép DB+Kafka). Nắm Outbox và Idempotency là bắt buộc cho mọi bài thiết kế thanh toán, thông báo và pipeline dữ liệu.',
    en: 'Event-driven systems decouple teams and smooth traffic spikes — yet introduce duplicate deliveries, dual-write drift, and out-of-order consumers. Outbox + CDC and Stripe-grade idempotency keys are table stakes for reliable payments, feeds, and pipelines.',
  },
  concepts: [
    {
      heading: {
        vi: 'Point-to-Point Queue (SQS/RabbitMQ) vs Append-Only Log (Kafka)',
        en: 'Point-to-Point Queues (SQS/RabbitMQ) vs Append-Only Logs (Kafka)',
      },
      explanation: {
        vi: 'Queue truyền thống **xóa tin sau khi worker ACK** (rất hợp cho hàng đợi job rời rạc, retry độc lập từng tin). **Kafka** là một **log phân mảnh bất biến chỉ thêm vào đuôi (append-only)**: tin giữ nguyên theo `retention` (7 ngày–vĩnh viễn), cho phép **nhiều Consumer Group độc lập** tự đọc bằng con trỏ `offset` và **replay** lại lịch sử!',
        en: 'Classic queues **delete jobs upon ACK**, ideal for competing workers processing independent tasks. **Kafka** stores an **immutable partitioned append-only log**: records persist for configurable retention so **multiple independent consumer groups** read at their own offset and **replay** history on demand.',
      },
      bullets: [
        {
          vi: 'Độ song song & Thứ tự trong Kafka: `key` được băm để chọn partition. Thứ tự **CHỈ được đảm bảo bên trong 1 partition**, và số consumer chạy song song tối đa trong 1 group = **số partition** của topic!',
          en: 'Ordering & Parallelism: Kafka guarantees strict order **strictly within a single partition**; max active consumers per consumer group equals the topic’s partition count.',
        },
        {
          vi: 'SQS Visibility Timeout: Khi worker kéo 1 job, SQS tạm ẩn tin đó trong `30s`. Nếu worker crash trước khi ACK, tin tự hiện lại để worker khác nhận — dễ xảy ra **xử lý lặp** nếu job chạy chậm hơn `30s`!',
          en: 'Visibility Timeout (SQS): Leased messages hide for e.g. `30s`; crashes or slow handlers past timeout cause redelivery, making worker idempotency mandatory.',
        },
        {
          vi: 'Log Compaction: Kafka giữ lại bản ghi mới nhất cho mỗi `key` thay vì xóa hết theo thời gian — biến topic thành bảng state có thể tái tạo cache/index.',
          en: 'Log Compaction retains only the latest record per key, letting services bootstrap fresh caches or materialized views directly from Kafka.',
        },
      ],
    },
    {
      heading: {
        vi: 'Delivery Guarantees: Vì sao "Effectively-Once" cần Idempotency đầu-cuối',
        en: 'Delivery Guarantees: At-Least-Once + Idempotency = Effectively-Once',
      },
      explanation: {
        vi: 'Trong mạng phân tán không tin cậy, producer/broker không bao giờ chắc 100% liệu gói ACK bị rớt hay tin chưa từng tới đích (Two Generals’ Problem). Vì vậy hệ thống thực tế chọn **At-Least-Once** kết hợp **Idempotent Consumer** để đạt kết quả tương đương **Effectively-Once**.',
        en: 'Because ACK loss is indistinguishable from message loss over networks, real systems embrace **At-Least-Once** delivery paired with **idempotent consumers** — achieving **Effectively-Once** outcomes.',
      },
      bullets: [
        {
          vi: 'At-Most-Once: Fire-and-forget (mất gói không retry) — hợp cho telemetry/metrics mất 0.1% không sao.',
          en: 'At-Most-Once: Fire-and-forget (no retries) — suited for lossy telemetry or best-effort heartbeats.',
        },
        {
          vi: 'At-Least-Once: Retry đến khi có ACK — **an toàn không mất tin nhưng có thể gửi trùng** (trừ tiền 2 lần nếu thiếu idempotency!).',
          en: 'At-Least-Once: Retries until ACKed — zero lost events, yet duplicates happen routinely after timeouts/rebalances.',
        },
        {
          vi: 'Đừng nhầm Kafka "Exactly-Once" (EOS): Kafka chỉ đảm bảo EOS **bên trong ranh giới Kafka** (produce→consume→produce). Ngay khi consumer gọi **API Stripe hay gửi email bên ngoài**, bắt buộc dùng **Idempotency Key**!',
          en: 'Kafka EOS stays strictly inside Kafka-to-Kafka pipelines; external side effects (Stripe charges, emails, DB writes) still demand end-to-end idempotency keys!',
        },
      ],
    },
    {
      heading: {
        vi: 'Lỗi Dual-Write & Transactional Outbox + CDC (Debezium)',
        en: 'The Dual-Write Bug & Transactional Outbox + CDC (Debezium)',
      },
      explanation: {
        vi: 'Viết `db.save(order); kafka.send(order_paid)` là **lỗi Dual-Write kinh điển**: nếu app crash đúng giữa 2 dòng (hoặc Kafka timeout), DB đã có đơn hàng nhưng sự kiện không bao giờ phát đi — Search/Billing/Email lệch vĩnh viễn! **Transactional Outbox** biến 2 thao tác rời thành **1 transaction ACID duy nhất**.',
        en: 'Calling `db.save(order)` followed by `kafka.send(event)` creates an unrecoverable **dual-write** race on crashes or network blips. **Transactional Outbox** folds both writes into **one local ACID commit**.',
      },
      bullets: [
        {
          vi: 'Trong cùng 1 TX Postgres: `INSERT INTO orders ...; INSERT INTO outbox (event_id, topic, payload) ...; COMMIT;` — hoặc cả hai cùng lưu, hoặc cả hai cùng hủy!',
          en: 'One local SQL transaction writes both domain state (`orders`) and event intent (`outbox`) atomically — zero possibility of partial commit.',
        },
        {
          vi: 'Phát tin từ Outbox: **Polling Relay** (đơn giản, poll `SELECT ... WHERE sent=false`) vs **CDC / Debezium** (đọc thẳng Postgres WAL / MySQL binlog với độ trễ `<100 ms`, không tạo tải polling lên bảng chính!).',
          en: 'Relay options: simple Polling workers vs **Debezium CDC** tailing the DB WAL/binlog (`<100 ms` lag, zero polling load on hot tables).',
        },
        {
          vi: 'Outbox đảm bảo **At-Least-Once** (nếu relay crash sau khi gửi Kafka nhưng trước khi commit offset), nên consumer vẫn bắt buộc kiểm `processed_events(event_id)` UNIQUE!',
          en: 'Because relays replay after crashes, downstream consumers still deduplicate on `event_id` for complete safety.',
        },
      ],
    },
    {
      heading: {
        vi: 'Stripe Idempotency Key State Machine, DLQ & Poison Messages',
        en: 'Stripe Idempotency Keys, DLQs & Poison-Message Isolation',
      },
      explanation: {
        vi: 'Để API thanh toán chịu retry an toàn, client sinh `Idempotency-Key` (UUIDv4) cho mỗi ý định mua hàng. Server lưu trạng thái xử lý theo khóa đó như một **state machine** chặt chẽ để phân biệt request đang chạy, đã xong hay bị gửi sai payload.',
        en: 'Client-generated `Idempotency-Key` headers turn flaky retries into safe operations backed by an explicit server-side state machine.',
      },
      bullets: [
        {
          vi: '3 trạng thái khóa: (1) Chưa tồn tại → `INSERT` nguyên tử trạng thái `IN_PROGRESS` kèm `request_hash`; (2) Đang `IN_PROGRESS` → trả `409 Conflict` (hoặc chờ); (3) Đã `COMPLETED` → kiểm tra **`request_hash` khớp** rồi **replay nguyên văn HTTP response đã lưu** (nếu payload khác → trả `422 Unprocessable`!).',
          en: 'State machine: `NEW → INSERT IN_PROGRESS + request_hash`; `IN_PROGRESS → 409 Conflict`; `COMPLETED →` verify matching hash and **replay saved HTTP response** (mismatch → `422`)!',
        },
        {
          vi: 'Poison Pill & **Dead-Letter Queue (DLQ)**: 1 tin nhắn hỏng JSON khiến worker crash liên tục và làm nghẽn toàn bộ partition. Sau `maxReceiveCount` (vd 5 lần backoff), chuyển tin lỗi sang DLQ để **cách ly**, alert on-call và hỗ trợ **redrive** sau khi vá bug!',
          en: 'Route unprocessable "poison pills" to a **DLQ** after `N` failed retries so healthy traffic keeps flowing, alerting engineers for inspection and replay.',
        },
        {
          vi: 'Hot Partition & Consumer Lag: Theo dõi metric **`consumer_lag`** (chỉ số vàng!). Nếu 1 key lớn (vd `merchant_id`) dồn tải vào 1 partition, dùng 2-stage salted pre-aggregation hoặc thêm partitions khi mở rộng.',
          en: 'Alert on **`consumer_lag`** growth; break skewed mega-keys using salted partitioning or parallel worker pools where strict global order isn’t required.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Cần **nhiều team/service đọc lại cùng dòng sự kiện hoặc replay lịch sử** → chọn **Kafka**; cần **hàng đợi job đơn giản, retry từng tin độc lập** → chọn **SQS / RabbitMQ**.',
      en: 'Pick **Kafka** for multi-consumer fan-out and replayable history; pick **SQS/RabbitMQ** for straightforward point-to-point job queues.',
    },
    {
      vi: 'Ghi DB **và** phát event trong cùng 1 endpoint? Luôn vẽ **Transactional Outbox (+ Debezium CDC)** — tuyệt đối không dual-write!',
      en: 'Whenever a handler mutates a DB AND emits a domain event, draw **Transactional Outbox (+ CDC)** — never dual-write.',
    },
    {
      vi: 'Bất kỳ consumer nào chạy theo kiểu At-Least-Once cũng **phải idempotent** (`UNIQUE(event_id)` / upsert) và có **DLQ** riêng.',
      en: 'Pair every At-Least-Once consumer with explicit deduplication (`event_id`) and a monitored Dead-Letter Queue.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Đặc tính', en: 'Characteristic' },
      { vi: 'Message Queue (SQS / RabbitMQ)', en: 'Queue (SQS / RabbitMQ)' },
      { vi: 'Event Log (Kafka / Pulsar)', en: 'Distributed Log (Kafka)' },
    ],
    rows: [
      {
        label: 'Message Retention',
        metric: 'Deleted after ACK',
        note: {
          vi: 'Kafka giữ theo thời gian/kích thước (days–∞) và **replay** thoải mái.',
          en: 'Kafka retains immutable segments for replay across days or forever.',
        },
      },
      {
        label: 'Fan-Out Consumers',
        metric: '1 job -> 1 worker',
        note: {
          vi: 'Kafka cho phép nhiều **Consumer Group** độc lập đọc trọn cùng 1 stream.',
          en: 'Kafka supports unlimited independent consumer groups reading identical streams.',
        },
      },
      {
        label: 'Ordering & Parallelism',
        metric: 'Best-effort / FIFO capped',
        note: {
          vi: 'Kafka giữ thứ tự chặt trong 1 partition; max parallelism = số partition.',
          en: 'Kafka preserves strict per-partition order; max parallelism = partition count.',
        },
      },
      {
        label: 'Per-Job Retry / DLQ',
        metric: 'Native visibility timeout',
        note: {
          vi: '1 bản ghi lỗi dễ chặn đầu partition (HOL) → phải chuyển sang **retry topic / DLQ** rồi commit offset.',
          en: 'A bad record can stall its partition head-of-line → route to **retry topics / DLQ** and advance offset.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Transactional Outbox SQL + Stripe Idempotency Key State Check',
        en: 'Transactional Outbox SQL + Idempotency Key State Machine',
      },
      complexity: '1 local ACID TX · At-Least-Once relay',
      code: `-- 1. TRANSACTIONAL OUTBOX (eliminates DB + Kafka dual-write!)
BEGIN;
  INSERT INTO orders (id, user_id, total_cents, status)
  VALUES ('ord_901', 'u_42', 4900, 'PAID');

  INSERT INTO outbox (event_id, topic, partition_key, payload)
  VALUES ('evt_771', 'order.events', 'ord_901', '{"order_id":"ord_901"}');
COMMIT;  -- Debezium CDC tails Postgres WAL -> publishes to Kafka (<100 ms)!

# 2. IDEMPOTENCY KEY STATE MACHINE (Stripe-style)
def handle_payment(key: str, payload_hash: str, req):
    row = db.insert_if_absent(key, status="IN_PROGRESS", req_hash=payload_hash)
    if not row.inserted:
        if row.req_hash != payload_hash:
            return Response(422, "Idempotency key reused with different payload")
        if row.status == "IN_PROGRESS":
            return Response(409, "Request already in flight; retry shortly")
        return Response(row.saved_status, row.saved_body)  # exact replay!
    resp = execute_charge_and_save_result(key, req)
    return resp`,
    },
  ],
  pitfalls: [
    {
      vi: 'Tăng số consumer Pod từ `12` lên `30` trên topic Kafka chỉ có `12` partitions → 18 pod thừa ngồi không, lag vẫn không giảm!',
      en: 'Scaling a consumer group past the topic’s partition count leaves extra pods completely idle.',
    },
    {
      vi: 'Lưu bảng `outbox` nhưng quên job dọn/archive các dòng cũ (sau vài tháng bảng phình hàng trăm GB!).',
      en: 'Forgetting to truncate/vacuum processed outbox rows bloats Postgres (or use Debezium logical replication slot monitoring).',
    },
    {
      vi: 'Chạy `db.commit()` rồi mới gọi `kafka.send()` mà không bọc Outbox → mất event mỗi khi pod restart đúng lúc deploy.',
      en: 'Publishing to Kafka right after DB commit drops events during crashes or deploys — use Outbox + CDC instead.',
    },
    {
      vi: 'Đẩy nhầm event vĩnh viễn vào retry loop vô hạn khi payload sai schema thay vì đẩy sang DLQ sau `5` lần thử.',
      en: 'Retrying schema-corrupted poison messages forever halts partition progress completely.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f8m-q1',
      question: {
        vi: 'Vì sao Debezium (tailing Postgres WAL) lại vượt trội hơn worker `SELECT * FROM outbox WHERE sent = false`?',
        en: 'Why does **Debezium CDC** reading the WAL beat polling workers on high-write Outbox tables?',
      },
      answer: {
        vi: 'Polling tạo tải đọc/lock `UPDATE sent=true` liên tục trên Postgres OLTP và tốn độ trễ poll interval (0.5–5s); CDC đọc tuần tự file WAL có sẵn nên **0 tải query bổ sung** và độ trễ chỉ `<100 ms`!',
        en: 'Polling hammers OLTP tables with `SELECT/UPDATE` churn and lag; CDC tails the existing sequential WAL for near-zero table overhead and `<100 ms` latency.',
      },
    },
    {
      id: 'sd-f8m-q2',
      question: {
        vi: 'Client vô tình gửi lại cùng `Idempotency-Key` cũ nhưng đổi số tiền từ `$50` sang `$90`. Server nên xử lý thế nào?',
        en: 'A client reuses an existing `Idempotency-Key` with a modified body (`$50 → $90`). What should the API return?',
      },
      answer: {
        vi: 'Từ chối ngay với **`422 Unprocessable Entity`** (so sánh `request_hash`) — tuyệt đối KHÔNG lặng lẽ trả response `$50` cũ khiến client tưởng đã thanh toán `$90`!',
        en: 'Reject with **`422 Unprocessable Entity`** after detecting the `request_hash` mismatch — never silently replay a `$50` receipt for a `$90` request.',
      },
    },
    {
      id: 'sd-f8m-q3',
      question: {
        vi: 'Một topic Kafka có 6 partitions và 2 Consumer Group độc lập (`billing`, `analytics`). Mỗi group có tối đa bao nhiêu worker cùng xử lý?',
        en: 'A Kafka topic has 6 partitions and 2 independent consumer groups (`billing`, `analytics`). How many parallel workers can each group run?',
      },
      answer: {
        vi: 'Mỗi group tối đa **6 workers** (tổng 12 workers chạy song song, 1 partition chỉ giao cho 1 worker trong CÙNG 1 group nhưng cả 2 group đều đọc đủ 100% sự kiện!).',
        en: 'Up to **6 workers per group** (12 total). Each group reads 100% of events independently; extra workers beyond 6 stay idle.',
      },
    },
    {
      id: 'sd-f8m-q4',
      question: {
        vi: 'Tại sao giữ một giao dịch HTTP gọi Stripe bên trong một SQL transaction mở (`BEGIN; ... call Stripe ...; COMMIT;`) lại là anti-pattern chết người?',
        en: 'Why is calling an external payment API (`Stripe`) inside an open SQL `BEGIN..COMMIT` transaction fatal?',
      },
      answer: {
        vi: 'Gọi mạng ngoài tốn 200 ms–10 s giữ cứng row lock và connection pool Postgres → 200 concurrent checkouts lập tức làm treo sạch DB! Phải ghi `PENDING` → `COMMIT` → gọi Stripe ngoài TX → cập nhật `PAID` bằng webhook/retry.',
        en: 'Slow 200 ms–10 s HTTP calls hold row locks and DB connections open, starving the entire pool under light spikes. Commit `PENDING` first, call Stripe outside the TX, then reconcile.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Why Dual Writes Are a Bad Idea — Using Logs for Solid Data Infrastructure',
      authorOrSource: 'Martin Kleppmann (Confluent)',
      kind: 'blog',
      url: 'https://www.confluent.io/blog/using-logs-to-build-a-solid-data-infrastructure-or-why-dual-writes-are-a-bad-idea/',
      sectionHint: {
        vi: 'Đọc phân tích race condition dual-write và vai trò của commit log thống nhất (Jay Kreps)',
        en: 'Read the dual-write ordering failure diagram and Jay Kreps’ unifying log abstraction',
      },
      whyRead: {
        vi: 'Lý giải thuyết phục nhất lý do DB + Search + Cache không thể đồng bộ đúng bằng lệnh ghi kép từ ứng dụng.',
        en: 'Crisp proof of why dual writes inevitably diverge and how a single ordered log fixes consistency.',
      },
      estimatedTime: '22 min',
      level: 'core',
    },
    {
      title: 'Apache Kafka — Official Documentation',
      authorOrSource: 'Apache Software Foundation',
      kind: 'docs',
      url: 'https://kafka.apache.org/documentation/',
      sectionHint: {
        vi: 'Đọc Sec 1 (Introduction), Sec 4.6 (Replication & ISR) và Sec 4.7 (Delivery Semantics)',
        en: 'Read Introduction, Replication / min.insync.replicas, and Message Delivery Semantics',
      },
      whyRead: {
        vi: 'Nắm rõ `acks=all`, In-Sync Replicas (`ISR`), consumer offset commits và giới hạn chính xác của Kafka EOS.',
        en: 'Primary source for `acks=all`, ISR durability guarantees, rebalancing, and delivery-semantics boundaries.',
      },
      estimatedTime: '30 min',
      level: 'core',
    },
    {
      title: 'Debezium Architecture — Log-Based CDC',
      authorOrSource: 'Debezium Project',
      kind: 'docs',
      url: 'https://debezium.io/documentation/reference/stable/architecture.html',
      sectionHint: {
        vi: 'Đọc luồng Postgres WAL/MySQL binlog → Debezium Connector → Kafka Connect',
        en: 'Review how WAL/binlog streaming replaces polling with low-overhead Kafka event emission',
      },
      whyRead: {
        vi: 'Thấy rõ cách kết nối Transactional Outbox với Kafka trong kiến trúc production thực tế.',
        en: 'Demystifies how modern teams wire database WALs reliably into downstream search, cache, and OLAP.',
      },
      estimatedTime: '15 min',
      level: 'reference',
    },
    {
      title: 'Transactional Outbox Pattern',
      authorOrSource: 'Chris Richardson (microservices.io)',
      kind: 'blog',
      url: 'https://microservices.io/patterns/data/transactional-outbox.html',
      sectionHint: {
        vi: 'So sánh Polling Publisher vs Transaction Log Tailing',
        en: 'Compare Polling Publisher vs Transaction Log Tailing trade-offs',
      },
      whyRead: {
        vi: 'Mẫu tham chiếu chuẩn xác và dễ trích dẫn khi giải quyết bài toán phát event tin cậy trong phỏng vấn.',
        en: 'Clean architectural blueprint for reliable event publishing without fragile 2PC commits.',
      },
      estimatedTime: '10 min',
      level: 'core',
    },
    {
      title: 'Designing Robust and Predictable APIs with Idempotency',
      authorOrSource: 'Brandur Leach (Stripe Engineering)',
      kind: 'blog',
      url: 'https://stripe.com/blog/idempotency',
      sectionHint: {
        vi: 'Đọc kỹ atomic recovery points và cách lưu trữ nguyên văn response để replay',
        en: 'Focus on recovery points, atomic phase commits, and exact response replay',
      },
      whyRead: {
        vi: 'Bài viết huyền thoại của Stripe dạy cách thiết kế API thanh toán sống sót trước mọi sự cố đứt mạng giữa chừng.',
        en: 'The definitive production guide to safe payment retries, recovery points, and idempotent state machines.',
      },
      estimatedTime: '18 min',
      level: 'deep',
    },
  ],
  resourceIds: ['sd-kafka-intro', 'sd-kafka-log', 'sd-outbox', 'sd-stripe-idempotency'],
};
