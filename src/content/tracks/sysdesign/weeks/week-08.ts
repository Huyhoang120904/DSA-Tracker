import { defineWeek, type DesignLesson } from '@/content/schema';

export const week08 = defineWeek<DesignLesson>({
  week: 8,
  phase: 2,
  title: {
    vi: 'Xử lý bất đồng bộ & Messaging',
    en: 'Async Processing & Messaging',
  },
  subtitle: {
    vi: 'Tách việc chậm bằng queue và Kafka log, transactional outbox/CDC và dead-letter queue.',
    en: 'Decouple slow work with queues and Kafka logs, outbox/CDC, and dead-letter handling.',
  },
  shortLabel: {
    vi: 'Xử lý bất đồng bộ & Messaging',
    en: 'Async Processing & Messaging',
  },
  topicKey: 'Messaging & Async',
  lessonTopic: 'Async Processing & Messaging',
  focusPatterns: [
    'Queue vs Partitioned Log',
    'At-Least-Once + Idempotency',
    'Transactional Outbox',
    'Backpressure & DLQ',
  ],
  prerequisites: [5],
  mindmap: { cx: 136, y: 440 },
  resourceIds: [
    'sd-kafka-intro',
    'sd-kafka-log',
    'sd-outbox',
    'sd-aws-backoff',
    'sd-ddia',
    'sd-hello-core-concepts',
  ],
  capsule: {
    title: {
      vi: 'Case Study: The Log tại LinkedIn (Apache Kafka)',
      en: 'Case Study: The Log at LinkedIn (Apache Kafka)',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Log append-only có thứ tự thay thế mạng tích hợp ETL điểm-tới-điểm O(N²) rối rắm bằng một trục xương sống duy nhất.',
        en: 'An append-only ordered log replaces brittle O(N²) point-to-point ETL integrations with a single decoupled backbone.',
      },
      {
        vi: 'Khác với queue xóa tin sau khi đọc, Kafka lưu giữ event để nhiều consumer group độc lập đọc và replay theo tốc độ riêng.',
        en: 'Unlike destructive queues, Kafka retains events so multiple independent consumer groups read and replay at their own pace.',
      },
      {
        vi: 'Thứ tự chỉ được đảm bảo trong cùng 1 partition — hãy chọn partition key cẩn thận (ví dụ user_id hoặc order_id).',
        en: 'Ordering is guaranteed only inside a single partition — choose partition keys carefully (e.g., user_id or order_id).',
      },
      {
        vi: 'Kết hợp ghi DB với transactional outbox + CDC relay để tránh mất event giữa lúc commit và publish.',
        en: 'Pair DB writes with a transactional outbox + CDC relay so you never lose events between commit and publish.',
      },
    ],
    interviewPrompt: {
      vi: 'Khi nào chọn SQS thay vì Kafka, và làm sao tránh lỗi dual-write giữa Postgres và Kafka?',
      en: 'When would you choose SQS over Kafka, and how do you avoid dual-write bugs between Postgres and Kafka?',
    },
    resourceIds: ['sd-kafka-log', 'sd-kafka-intro', 'sd-outbox'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 7,
    mentalModel: {
      vi: 'Không phải công việc nào cũng cần hoàn tất trước khi trả HTTP `200 OK`. Message queue và event log cắt rời (decouple) producer nhanh khỏi consumer chậm, làm phẳng đỉnh tải (shock absorber), cô lập lỗi và cho phép nhiều dịch vụ hạ nguồn tiêu thụ cùng một sự kiện độc lập. Quy luật vàng của mạng: hãy thiết kế theo giả định **at-least-once delivery** và làm mọi consumer trở nên **idempotent**.',
      en: 'Not every side effect belongs inside the synchronous HTTP `200 OK` path. Message queues and event logs decouple fast producers from slower consumers, absorb traffic spikes, isolate downstream outages, and let multiple subscribers react independently. The golden rule of distributed messaging: assume **at-least-once delivery** and make every consumer **idempotent**.',
    },
    analogy: {
      vi: 'Message Queue (SQS/RabbitMQ) giống phiếu gọi món trong bếp: món nấu xong là xé phiếu bỏ đi. Event Log (Kafka) giống cuốn sổ cái ghi tuần tự không bao giờ xé trang: cả kế toán, kho lẫn thống kê đều có thể cầm dấu trang (offset) riêng đọc đi đọc lại cùng một cuốn sổ theo tốc độ của mình.',
      en: 'A Message Queue (SQS/RabbitMQ) is a kitchen order ticket: once cooked, the ticket is thrown away. An Event Log (Kafka) is an append-only ledger book: accounting, inventory, and analytics each hold their own bookmark (offset) and replay the same ledger independently at their own pace.',
    },
    diagramCaption: {
      vi: 'Transactional Outbox đảm bảo cập nhật DB và sự kiện cùng commit nguyên tử; CDC đẩy sự kiện vào Kafka partitions theo key; mỗi consumer group đọc song song và chuyển message lỗi lặp lại sang DLQ.',
      en: 'The Transactional Outbox commits domain state and event rows atomically; CDC publishes events into keyed Kafka partitions; consumer groups process in parallel and route poison messages to a DLQ.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Giao việc độc lập (gửi email, nén video, resize ảnh) và xóa sau khi xong',
          en: 'Point-to-point background tasks deleted once processed',
        },
        pattern: 'Work Queue (SQS / RabbitMQ)',
        complexity: 'Visibility timeout + DLQ',
        why: {
          vi: 'Không cần replay lịch sử; tự cân bằng tải giữa các worker và scale tự nhiên.',
          en: 'No replay needed; distributes work across competing workers cleanly.',
        },
      },
      {
        signal: {
          vi: 'Nhiều service cùng nghe 1 sự kiện, cần replay & giữ thứ tự theo key',
          en: 'Fan-out to many subscribers, replayable history, per-key order',
        },
        pattern: 'Partitioned Log (Kafka)',
        complexity: 'Ordered per partition',
        why: {
          vi: 'Append-only log cho thông lượng cực cao và lưu giữ dài ngày để replay.',
          en: 'Append-only disk log delivers high throughput and multi-day replayability.',
        },
      },
      {
        signal: {
          vi: 'Phải cập nhật DB VÀ bắn sự kiện không bao giờ bị lệch/mất (dual-write)',
          en: 'Update DB AND emit event reliably without dual-write bugs',
        },
        pattern: 'Transactional Outbox + CDC',
        complexity: 'Atomic local DB commit',
        why: {
          vi: 'Ghi cả bản ghi nghiệp vụ và dòng `outbox` trong cùng 1 ACID transaction.',
          en: 'Writes business state and event payload in a single atomic DB transaction.',
        },
      },
      {
        signal: {
          vi: 'Consumer bị nghẽn hoặc gặp dữ liệu lỗi (poison pill) chặn cả hàng đợi',
          en: 'Slow downstream or poison-pill message stalling a queue',
        },
        pattern: 'Retry w/ Backoff + Jitter + DLQ',
        complexity: 'Isolate after N attempts',
        why: {
          vi: 'Tách riêng message lỗi ra Dead-Letter Queue để luồng chính tiếp tục chạy bình thường.',
          en: 'Quarantines unprocessable messages in a DLQ so healthy traffic keeps flowing.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Transactional Outbox + Idempotent Consumer Skeleton',
        en: 'Transactional Outbox + Idempotent Consumer Skeleton',
      },
      code: `-- Step 1: Atomic DB write (NO dual-write to Kafka inside request!)
BEGIN;
  INSERT INTO orders (id, user_id, total_cents, status)
  VALUES ('ord_901', 'u_42', 4900, 'CREATED');

  INSERT INTO outbox_events (event_id, aggregate_id, topic, payload)
  VALUES ('evt_771', 'ord_901', 'orders.created', '{"orderId":"ord_901","userId":"u_42"}');
COMMIT;

# Step 2: Idempotent Kafka Consumer (safe under at-least-once replay)
def handle_order_created(event: dict, db, mailer):
    event_id = event["event_id"]
    # Claim event atomically before running side effect
    with db.transaction():
        inserted = db.execute(
            "INSERT INTO processed_events (event_id) VALUES (%s) ON CONFLICT DO NOTHING",
            event_id,
        )
        if inserted.rowcount == 0:
            return  # Duplicate delivery — skip cleanly
        db.execute("UPDATE user_stats SET orders = orders + 1 WHERE user_id = %s", event["userId"])
    mailer.send_receipt(event["orderId"], idempotency_key=event_id)`,
    },
    dryRun: {
      input: 'POST /orders creates ord_901; network drops right after consumer updates user_stats, before Kafka offset commit.',
      steps: [
        {
          vi: 'Order service commit đồng thời dòng `orders` và `outbox_events` (`evt_771`) trong cùng 1 transaction Postgres.',
          en: 'Order service commits both the `orders` row and `outbox_events` (`evt_771`) in one Postgres transaction.',
        },
        {
          vi: 'Debezium CDC đọc WAL của Postgres và phát `evt_771` vào topic `orders.created` với partition key = `ord_901`.',
          en: 'Debezium CDC tails Postgres WAL and publishes `evt_771` to `orders.created` keyed by `ord_901`.',
        },
        {
          vi: 'Consumer đọc `evt_771`, chèn vào `processed_events`, tăng `orders` count, gửi email kèm idempotency key — nhưng rớt mạng trước khi commit offset.',
          en: 'Consumer reads `evt_771`, inserts into `processed_events`, increments `orders`, sends receipt with idempotency key — then crashes before committing offset.',
        },
        {
          vi: 'Kafka rebalance và giao lại `evt_771` cho worker mới (at-least-once redelivery).',
          en: 'Kafka rebalances and redelivers `evt_771` to a healthy consumer (at-least-once).',
        },
        {
          vi: 'Worker mới chạy `INSERT INTO processed_events ... ON CONFLICT DO NOTHING` trả rowcount=0 → bỏ qua an toàn và commit offset.',
          en: 'The replacement consumer sees `rowcount == 0` from the unique constraint → safely skips duplicate side effects and commits the offset.',
        },
      ],
      output: 'Exactly-once business effect: 1 order row, user_stats incremented by 1, 1 email sent.',
    },
    pitfalls: [
      {
        vi: 'Dual-write kinh điển: `db.commit()` rồi mới gọi `kafka.publish()` trong code app → process chết giữa hai dòng làm DB có dữ liệu nhưng hạ nguồn không bao giờ nhận sự kiện.',
        en: 'Classic dual-write bug: committing to DB then calling `kafka.publish()` → a crash between the two silently drops the event forever.',
      },
      {
        vi: 'Tưởng Kafka đảm bảo thứ tự *toàn cục* trên cả topic: thực tế thứ tự chỉ được đảm bảo **trong phạm vi một partition** (phải đặt cùng partition key, vd `order_id` hoặc `user_id`).',
        en: 'Assuming Kafka guarantees global topic ordering: ordering holds **only inside a single partition** (you must key related events identically, e.g. by `order_id`).',
      },
      {
        vi: 'Tạo số lượng consumer vượt quá số partition trong 1 consumer group rồi thắc mắc tại sao worker thừa ngồi chơi không tải được traffic.',
        en: 'Spinning up more consumers in a group than partitions and wondering why extra pods sit completely idle.',
      },
      {
        vi: 'Retry tức thì vô hạn khi service hạ nguồn đang yếu → tạo cơn bão retry làm sập hẳn hệ thống thay vì cho nó thở để phục hồi.',
        en: 'Immediate infinite retries against a struggling downstream → creates a retry storm that turns a brief hiccup into a full outage.',
      },
      {
        vi: 'Để poison-pill message chặn cứng offset một partition mà không có timeout/DLQ, làm đứng toàn bộ dữ liệu phía sau nó hàng giờ.',
        en: 'Letting a single malformed poison-pill message block a partition offset forever because no retry cap or Dead-Letter Queue is configured.',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w7-queue-vs-log',
        title: {
          vi: 'Work Queue (SQS/RabbitMQ) vs Event Log/Stream (Kafka)',
          en: 'Work Queue (SQS/RabbitMQ) vs Event Log/Stream (Kafka)',
        },
        explanation: {
          vi: 'Dù cả hai đều đặt giữa producer và consumer, bản chất dữ liệu hoàn toàn khác nhau. Work Queue đẩy/giao việc theo kiểu cạnh tranh: message được worker xử lý và xóa khỏi hàng đợi (`ack`). Event Log (Kafka) ghi nối tiếp vào đĩa theo thứ tự thời gian và giữ lại theo retention (vd 7 ngày hoặc vô hạn): nhiều consumer group đọc độc lập từ offset riêng, cho phép replay lại lịch sử để sửa bug hoặc dựng search index mới mà không phải chạy lại từ DB.',
          en: 'Both sit between producers and consumers, yet their underlying abstractions differ fundamentally. A Work Queue models competing task dispatch: once a worker ACKs a message, it is removed. An Event Log (Kafka) appends immutable records to disk retained for days or indefinitely: independent consumer groups track their own offsets, letting you replay history to fix bugs or rebuild search indexes without scanning OLTP databases.',
        },
        bullets: [
          {
            vi: 'Smart broker / dumb consumer (RabbitMQ): hỗ trợ routing phức tạp (exchange/binding), priority queue, nhưng throughput mỗi queue thường thấp hơn Kafka.',
            en: 'Smart broker / dumb consumer (RabbitMQ): rich routing exchanges and per-message priorities, generally lower raw throughput than log brokers.',
          },
          {
            vi: 'Dumb broker / smart consumer (Kafka): tận dụng sequential disk I/O + zero-copy `sendfile()`, dễ đạt hàng trăm nghìn đến triệu msg/s mỗi cụm nhỏ.',
            en: 'Dumb broker / smart consumer (Kafka): leverages sequential disk I/O and zero-copy `sendfile()` to sustain hundreds of thousands to millions of messages per second.',
          },
          {
            vi: 'Tái sử dụng song song: cùng một topic `orders.created` nuôi đồng thời Notification Service, Analytics Warehouse, Fraud Check và Search Indexer.',
            en: 'Effortless fan-out: one `orders.created` topic feeds Notifications, Data Warehouse, Fraud Detection, and Search Indexers independently.',
          },
        ],
        keyInsight: {
          vi: 'Khi phỏng vấn: chọn **SQS** cho job queue đơn giản (ít vận hành, tự scale, retry/DLQ có sẵn) và chọn **Kafka** khi có nhiều consumer, cần giữ thứ tự theo key, thông lượng cao hoặc cần replay.',
          en: 'Rule of thumb in interviews: pick **SQS** for straightforward background jobs (zero ops, built-in DLQ) and **Kafka** when you need multi-subscriber fan-out, per-key ordering, high throughput, or replay.',
        },
        complexityTable: [
          {
            operation: 'SQS / RabbitMQ',
            average: 'Delete on ACK',
            worst: 'Hard to replay past events',
            note: {
              vi: 'Rất tốt cho background tasks & delay queues',
              en: 'Ideal for background workers & delayed jobs',
            },
          },
          {
            operation: 'Kafka (Log)',
            average: 'Retained by time/size',
            worst: 'Ops heavier; no per-msg priority',
            note: {
              vi: 'Fan-out độc lập, replay, ordered per partition',
              en: 'Multi-group fan-out, replay, ordered per partition',
            },
          },
        ],
      },
      {
        id: 'sd-w7-delivery-idempotency',
        title: {
          vi: 'Delivery Semantics & Kỹ thuật Idempotent Consumer',
          en: 'Delivery Semantics & Building Idempotent Consumers',
        },
        explanation: {
          vi: 'Trên mạng không đáng tin cậy, hệ thống chỉ chọn được ba mức bảo đảm giao nhận: **at-most-once** (commit offset trước khi xử lý — mất việc nếu crash, chỉ hợp metrics/logs), **at-least-once** (xử lý xong rồi mới commit offset — chắc chắn không mất việc nhưng có thể lặp), và **exactly-once** (thực chất là *at-least-once + khử trùng* để hiệu ứng nghiệp vụ xảy ra đúng một lần). Vì vậy, thiết kế consumer idempotent là kỹ năng bắt buộc ở mọi bài thiết kế thanh toán, thông báo hay đồng bộ kho.',
          en: 'Across unreliable networks, messaging offers three delivery guarantees: **at-most-once** (commit offset before work — can drop events, fine for telemetry), **at-least-once** (process first, commit after — never drops, may duplicate), and **exactly-once** (practically *at-least-once + deduplication* so business effects execute once). Designing idempotent consumers is therefore mandatory for payments, notifications, and inventory pipelines.',
        },
        bullets: [
          {
            vi: 'Deduplication table: chèn `event_id` vào bảng có UNIQUE constraint trong cùng transaction DB với thay đổi nghiệp vụ.',
            en: 'Deduplication table: insert `event_id` under a UNIQUE constraint inside the same DB transaction as the state change.',
          },
          {
            vi: 'Natural idempotency: đặt trạng thái tuyệt đối (`SET status = "PAID"`) thay vì cộng dồn mù (`balance += 100`) bất cứ khi nào có thể.',
            en: 'Natural idempotency: prefer absolute state transitions (`SET status = "PAID"`) or version checks over blind relative increments (`balance += 100`).',
          },
          {
            vi: 'Downstream external APIs: truyền kèm `Idempotency-Key` (như Stripe) để lần gọi lại khi timeout không tạo hai hóa đơn.',
            en: 'External side effects: forward a deterministic `Idempotency-Key` (Stripe-style) so timeout retries never double-charge or double-send.',
          },
        ],
        keyInsight: {
          vi: 'Không có phép màu mạng nào tự tạo ra "exactly-once end-to-end" cho API bên ngoài; công thức thực tế duy nhất là `At-least-once delivery + Idempotent consumer`.',
          en: 'No broker magic makes external API calls truly exactly-once across network timeouts; the real production formula is always `At-least-once delivery + Idempotent consumer`.',
        },
      },
      {
        id: 'sd-w7-partitions-outbox',
        title: {
          vi: 'Partitioning, Consumer Groups, Transactional Outbox & CDC',
          en: 'Partitions, Consumer Groups, Transactional Outbox & CDC',
        },
        explanation: {
          vi: 'Trong Kafka, một topic được chia thành `P` partitions; mỗi partition chỉ do tối đa **một consumer trong cùng một consumer group** đọc tại một thời điểm để giữ đúng thứ tự. Khi cần nối cơ sở dữ liệu quan hệ với Kafka mà không dính lỗi dual-write, mẫu **Transactional Outbox + CDC (Debezium)** trở thành tiêu chuẩn công nghiệp: app ghi dữ liệu nghiệp vụ và dòng sự kiện vào bảng `outbox` trong cùng 1 transaction cục bộ, còn tiến trình CDC đọc transaction log (WAL/binlog) để phát tin cậy sang Kafka.',
          en: 'In Kafka, a topic splits into `P` partitions, and each partition is owned by at most **one consumer within a consumer group** at any moment to preserve strict ordering. To bridge relational databases and Kafka without dual-write inconsistency, **Transactional Outbox + CDC (Debezium)** is the standard pattern: the app commits domain data and an `outbox` row inside one local transaction, while CDC tails the DB write-ahead log (WAL/binlog) and publishes reliably to Kafka.',
        },
        bullets: [
          {
            vi: 'Chọn partition key cẩn thận: đặt `partition_key = user_id` hoặc `order_id` giúp mọi sự kiện của cùng 1 thực thể giữ đúng thứ tự (`CREATED → PAID → SHIPPED`).',
            en: 'Pick partition keys carefully: keying by `order_id` or `user_id` keeps related lifecycle events (`CREATED → PAID → SHIPPED`) strictly ordered.',
          },
          {
            vi: 'Dọn dẹp bảng outbox: khi CDC đã đọc WAL/binlog, có thể xóa ngay hoặc partition theo ngày rồi drop để bảng outbox luôn nhỏ và index cực nhanh.',
            en: 'Keep the outbox table lean: because CDC captures inserts from the WAL/binlog, rows can be pruned or dropped by daily partition.',
          },
          {
            vi: 'Tránh rebalance storm: dùng `CooperativeStickyAssignor` và giữ thời gian xử lý mỗi batch nhỏ hơn `max.poll.interval.ms`.',
            en: 'Avoid rebalance storms: tune batch sizes so processing always finishes well within `max.poll.interval.ms`.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi khi sơ đồ thiết kế của bạn vẽ một mũi tên từ service ghi sang CẢ Postgres LẪN Kafka, hãy chủ động tự hỏi và nêu ngay mẫu **Transactional Outbox + CDC**.',
          en: 'Whenever your whiteboard shows a service writing to BOTH a DB AND a message broker, proactively call out **Transactional Outbox + CDC** — senior interviewers look specifically for this.',
        },
      },
      {
        id: 'sd-w7-backpressure-dlq',
        title: {
          vi: 'Backpressure, Retries, Exponential Backoff & Dead-Letter Queues',
          en: 'Backpressure, Retries, Exponential Backoff & Dead-Letter Queues',
        },
        explanation: {
          vi: 'Hàng đợi chỉ trì hoãn chứ không tiêu biến tải: nếu producer ghi 10,000 msg/s trong khi consumer chỉ xử lý 3,000 msg/s, **consumer lag** sẽ tăng mãi đến khi đầy đĩa hoặc SLA trễ vượt ngưỡng. Hệ thống vững chắc cần kiểm soát **backpressure** (giới hạn prefetch, scale worker theo lag, rate-limit producer không ưu tiên), kết hợp retry có exponential backoff + jitter và **Dead-Letter Queue (DLQ)** để cách ly message lỗi độc hại khỏi đường chính.',
          en: 'Queues smooth bursts; they do not erase sustained overload. If producers emit 10,000 msg/s while consumers drain 3,000 msg/s, **consumer lag** grows without bound until disks fill or SLAs break. Resilient pipelines combine **backpressure** (bounded prefetch, lag-based autoscaling, shedding low-priority producers) with exponential-backoff retries plus jitter and a **Dead-Letter Queue (DLQ)** to quarantine poison pills.',
        },
        bullets: [
          {
            vi: 'Retry topic riêng (non-blocking retry): với Kafka, đừng `sleep()` trên luồng xử lý partition; đẩy message lỗi sang `retry-1m`, `retry-5m` rồi mới tới `DLQ`.',
            en: 'Non-blocking retry topics: in Kafka, avoid sleeping inside a partition consumer; route failed records to `retry-1m` / `retry-5m` topics and finally to `DLQ`.',
          },
          {
            vi: 'Phân loại lỗi: **transient** (503, network timeout → retry có giới hạn) khác hẳn **permanent** (JSON sai schema, 400 Bad Request → gửi thẳng DLQ, đừng tốn công retry).',
            en: 'Classify failures: **transient** errors (503, timeout → bounded retry) vs. **permanent** errors (schema mismatch, 400 → send straight to DLQ).',
          },
          {
            vi: 'Cảnh báo theo **consumer lag** và **DLQ depth > 0**, và luôn viết runbook/script để replay message từ DLQ sau khi vá bug.',
            en: 'Alert on **consumer lag** growth and **DLQ depth > 0**, and keep a one-command replay tool ready after shipping a bug fix.',
          },
        ],
        keyInsight: {
          vi: 'Một DLQ không có cảnh báo (alert) và quy trình replay thực chất chỉ là "thùng rác âm thầm" giấu mất dữ liệu khách hàng.',
          en: 'A DLQ without monitoring alerts and a tested replay workflow is just a silent trash can where customer events go to disappear.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w7-q1',
        quote: {
          vi: 'Phát triển từ khái niệm log của Jay Kreps (LinkedIn), bài viết của Confluent chỉ rõ rằng một event log append-only có thứ tự cho phép các hệ thống tất định hội tụ về đúng cùng trạng thái và tránh hẳn lỗi dual-write của mạng lưới kết nối điểm-điểm N×N.',
          en: 'Building on Jay Kreps’ distributed log abstraction, this Confluent essay explains how an ordered append-only log lets deterministic consumers converge to the same state while eliminating fragile dual-writes across point-to-point integrations.',
        },
        takeaway: {
          vi: 'Diễn giải từ bài viết Confluent: một central log biến hàng chục kết nối chằng chịt thành mô hình publish một lần, tiêu thụ nhiều nơi.',
          en: 'Paraphrased from Confluent’s post: one unified log turns brittle point-to-point integrations into publish-once, subscribe-many.',
        },
        sourceName: 'Confluent (Kleppmann / Kreps)',
        articleTitle: 'Using Logs to Build a Solid Data Infrastructure',
        url: 'https://www.confluent.io/blog/using-logs-to-build-a-solid-data-infrastructure-or-why-dual-writes-are-a-bad-idea/',
        resourceId: 'sd-kafka-log',
      },
      {
        id: 'sd-w7-q2',
        quote: {
          vi: 'Mẫu Transactional Outbox trên microservices.io chỉ rõ: thay vì ghi đồng thời DB và broker (rủi ro lệch trạng thái), hãy ghi bản ghi sự kiện vào bảng `OUTBOX` trong cùng database transaction cục bộ để một relay bất đồng bộ đảm bảo phát tối thiểu một lần.',
          en: 'The Transactional Outbox pattern on microservices.io recommends recording domain events inside an `OUTBOX` table within the same local DB transaction as business state changes, letting an async relay publish them reliably at least once.',
        },
        takeaway: {
          vi: 'Gọn nhẹ và chắc chắn hơn rất nhiều so với cố ép Two-Phase Commit (2PC) xuyên qua database và message broker.',
          en: 'Far simpler and more reliable than trying to coordinate Two-Phase Commit (2PC) across a database and a message broker.',
        },
        sourceName: 'Microservices.io',
        articleTitle: 'Pattern: Transactional outbox',
        url: 'https://microservices.io/patterns/data/transactional-outbox.html',
        resourceId: 'sd-outbox',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w7-quiz-1',
        question: {
          vi: 'Topic `payments` có 6 partitions. Một team triển khai consumer group gồm 10 pod giống hệt nhau để tăng tốc xử lý. Điều gì xảy ra?',
          en: 'A `payments` topic has 6 partitions, and a team scales its consumer group to 10 identical pods. What happens?',
        },
        answer: {
          vi: 'Chỉ **6 pod** được gán mỗi pod 1 partition và xử lý thực tế; **4 pod còn lại ngồi rảnh hoàn toàn** (chỉ làm hot standby khi 1 pod khác crash). Muốn tăng song song vượt 6, phải tăng số lượng partitions (hoặc tách worker pool bên trong mỗi consumer nhưng chấp nhận phức tạp hóa offset commit và thứ tự).',
          en: 'Only **6 pods** receive one partition each and do work; the remaining **4 pods sit completely idle** as standbys. To parallelize beyond 6, increase the topic’s partition count.',
        },
      },
      {
        id: 'sd-w7-quiz-2',
        question: {
          vi: 'Tại sao việc đặt `kafka.send()` ngay *bên trong* hàm `try { db.commit(); kafka.send(); }` vẫn có thể làm mất sự kiện vĩnh viễn?',
          en: 'Why can `db.commit(); kafka.send();` inside application code still silently lose events forever?',
        },
        answer: {
          vi: 'Nếu container bị OOM kill, mất điện hoặc network partition xảy ra đúng giữa `db.commit()` (đã lưu bền vững) và `kafka.send()` (chưa kịp gửi), đơn hàng tồn tại trong DB nhưng không service hạ nguồn nào được thông báo. Cách sửa triệt để là **Transactional Outbox + CDC**.',
          en: 'If the container is OOM-killed or loses network right between `db.commit()` and `kafka.send()`, the row is durable in the DB while downstream services never hear about it. Fix it with **Transactional Outbox + CDC**.',
        },
      },
      {
        id: 'sd-w7-quiz-3',
        question: {
          vi: 'Một message `order_created` bị lỗi JSON parsing vì schema mới. Bạn nên retry với exponential backoff 10 lần hay chuyển thẳng sang DLQ?',
          en: 'A consumer hits a JSON schema parsing error on an `order_created` message. Should it retry 10 times with backoff or route straight to the DLQ?',
        },
        answer: {
          vi: 'Chuyển thẳng sang **DLQ** ngay lập tức và bắn alert! Đây là **lỗi vĩnh viễn (permanent/poison-pill)** — retry 10 lần vẫn thất bại 10 lần, chỉ lãng phí CPU và làm kẹt partition.',
          en: 'Route straight to the **DLQ** and alert! Schema mismatch is a **permanent (poison-pill) error** — retrying 10 times always fails identically, wasting resources and stalling healthy messages.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w7-queue-vs-log',
      day: 0,
      title: 'Queue vs log/stream (SQS/RabbitMQ vs Kafka)',
      difficulty: 'Easy',
      pattern: 'Work Queue vs Distributed Append-Only Log',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://kafka.apache.org/intro',
      referenceSource: 'Apache Kafka Docs',
      prompt: {
        vi: 'Chọn giữa Work Queue (SQS/RabbitMQ) và Partitioned Log (Kafka) cho: (1) xuất hóa đơn PDF bất đồng bộ, (2) thu thập clickstream cho analytics + ML + fraud, và (3) gửi nhắc giỏ hàng bỏ quên sau 30 phút.',
        en: 'Choose between a Work Queue (SQS/RabbitMQ) and a Partitioned Log (Kafka) for: (1) async PDF invoice generation, (2) clickstream ingestion feeding analytics + ML + fraud, and (3) delayed 30-minute abandoned-cart reminders.',
      },
      functionalRequirements: [
        {
          vi: 'Hóa đơn PDF: chạy mỗi job một lần trên nhóm worker co giãn và xóa sau khi xong.',
          en: 'PDF invoices: execute each job once on auto-scaled workers and discard after completion.',
        },
        {
          vi: 'Clickstream: phát cùng một sự kiện cho 4 team độc lập kèm khả năng replay 14 ngày.',
          en: 'Clickstream: broadcast identical events to 4 independent teams with 14-day replay capability.',
        },
        {
          vi: 'Nhắc giỏ hàng: hẹn giờ phát message theo độ trễ riêng cho từng giỏ.',
          en: 'Reminders: schedule future messages with automatic per-message delay timers.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Clickstream chịu tải 200.000 sự kiện/giây và giữ thứ tự theo từng user.',
          en: 'Clickstream sustains 200,000 events/sec with per-user ordering.',
        },
        {
          vi: 'Worker PDF tự co giãn từ 2 đến 50 pod theo độ sâu hàng đợi.',
          en: 'PDF workers scale dynamically from 2 to 50 based on queue depth.',
        },
        {
          vi: 'Tối giản chi phí vận hành ở những luồng không cần streaming phức tạp.',
          en: 'Operational overhead stays minimal where complex streaming isn’t needed.',
        },
      ],
      estimation: {
        vi: 'Clickstream: 200K sự kiện/s × 500B = 100 MB/s ≈ 8,6 TB/ngày. Giữ 14 ngày × RF=3 ≈ 360 TB đĩa (đẩy segment cũ sang Object Storage!). Job PDF: 50K/ngày (~0,6/s) — quá nhẹ nhàng cho SQS.',
        en: 'Clickstream: 200K events/s × 500B = 100 MB/s × 86,400s ≈ 8.6 TB/day. 14-day retention × RF=3 ≈ 360 TB disk (tier older segments to object storage!). PDF jobs: 50K/day (~0.6/s) — completely trivial for SQS.',
      },
      coreEntities: [
        'InvoiceJob {job_id, order_id, attempt_count, visibility_timeout}',
        'ClickEvent {user_id (key), session_id, action, ts, offset}',
        'DelayedReminder {cart_id, fire_at_epoch}',
      ],
      apiSketch: `Invoice   -> SQS Standard + DLQ (competing consumers, delete on ACK)
Clickstream -> Kafka topic "clicks.v1" (32 partitions, key=user_id, 14d retention)
              ├── Group A: Warehouse Sink   (offset 98120)
              ├── Group B: Fraud Detector   (offset 99402)
              └── Group C: ML Feature Pipe  (offset 99380)
Reminders -> SQS Delay / Redis ZSET scheduler -> dispatch email worker`,
      highLevelDesign: [
        {
          vi: 'Chọn SQS (kèm visibility timeout + DLQ) cho job hóa đơn PDF vì các tác vụ độc lập, dùng xong bỏ, không cần replay.',
          en: 'Use SQS (with visibility timeout + DLQ) for PDF invoice jobs because tasks are independent, disposable, and need zero replay or ops.',
        },
        {
          vi: 'Chọn Kafka cho clickstream để producer phát một lần còn 4 consumer group tự giữ offset riêng và replay thoải mái 14 ngày.',
          en: 'Use Kafka for clickstream so producers emit once while 4 independent consumer groups maintain separate offsets and replay 14 days of history freely.',
        },
        {
          vi: 'Chọn delay queue (SQS delay hoặc lịch DB/Redis ZSET) cho nhắc giỏ hàng vì Kafka log không hỗ trợ tốt việc trễ tùy ý từng message.',
          en: 'Use per-message delay queues (SQS delay/Step Functions or a DB/Redis ZSET scheduler) for abandoned-cart reminders because Kafka logs lack native arbitrary per-message delay.',
        },
        {
          vi: 'Cấp sẵn 32 partitions cho topic clickstream (key=`user_id`) để đảm bảo thứ tự phiên và mở rộng song song.',
          en: 'Keep Kafka partition count (`32`) above peak consumer parallelism needed per group, keying click events by `user_id` for session order.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Kafka đạt thông lượng cao hơn hẳn message queue truyền thống?',
            en: 'Why does Kafka achieve much higher throughput than traditional message queues?',
          },
          answer: {
            vi: 'Kafka lưu trữ dạng append-only sequential disk log, tận dụng OS page cache + zero-copy `sendfile()` bắn thẳng ra socket mạng, gom lô message, và đẩy việc theo dõi offset về phía consumer thay vì xóa ngẫu nhiên từng message trên đĩa.',
            en: 'Kafka treats storage as an append-only sequential disk log, uses OS page cache + zero-copy `sendfile()` straight to network sockets, batches messages, and delegates offset tracking to consumers instead of maintaining per-message ACK state and random disk deletions.',
          },
        },
        {
          question: {
            vi: 'Có dùng SQS FIFO thay Kafka được không nếu chỉ cần giữ thứ tự?',
            en: 'Can you use SQS FIFO instead of Kafka if you need ordering?',
          },
          answer: {
            vi: 'SQS FIFO giữ thứ tự theo message group và không tốn công vận hành, rất hợp ở lưu lượng vừa phải. Nhưng một khi cần nhiều nhóm subscriber đọc độc lập, log compaction hay replay 7–30 ngày thì Kafka vượt trội hoàn toàn.',
            en: 'SQS FIFO preserves per-message-group ordering and is zero-ops, making it great up to moderate throughput (thousands/sec with high-throughput mode). Once you need multi-subscriber independent fan-out, log compaction, or 7–30 day event replay, Kafka wins decisively.',
          },
        },
      ],
      buildingBlocks: ['bb-message-queue', 'bb-event-stream', 'bb-stream-processor'],
      hint: {
        vi: 'Hỏi đúng hai câu chẩn đoán: "Có nhiều team cùng đọc/replay không?" và "Có cần delay/priority từng message không?"',
        en: 'Ask two diagnostic questions: "Do multiple teams need to read/replay the same event?" and "Do I need per-message delay/priority?"',
      },
      edgeCases: [
        {
          vi: 'Một job render PDF chậm vượt visibility timeout của SQS bị worker thứ hai bốc trùng',
          en: 'One slow PDF render exceeds SQS visibility timeout and gets picked up twice',
        },
        {
          vi: 'Team ML mới gia nhập yêu cầu replay lại 10 ngày lịch sử clickstream',
          en: 'New ML consumer team requests replaying 10 days of clickstream history',
        },
        {
          vi: 'Một `user_id` dạng bot/celebrity làm lệch tải đúng một partition Kafka',
          en: 'Hot celebrity/bot `user_id` skews one Kafka partition while 31 stay idle',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w7-delivery-idempotency',
      day: 1,
      title: 'Delivery semantics & idempotent consumers',
      difficulty: 'Medium',
      pattern: 'At-Least-Once + Deduplication / Idempotency Key',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://stripe.com/blog/idempotency',
      referenceSource: 'Stripe Engineering',
      prompt: {
        vi: 'Khắc phục microservice tích điểm thưởng đọc sự kiện Kafka `order.completed`, nơi việc restart pod và timeout mạng thỉnh thoảng cộng đúp điểm hoặc bỏ sót thưởng.',
        en: 'Fix a loyalty-points microservice consuming Kafka `order.completed` events where pod restarts and network timeouts periodically award users double points or skip rewards entirely.',
      },
      functionalRequirements: [
        {
          vi: 'Cộng điểm thưởng cho mỗi đơn hàng hoàn tất đúng một lần trên sổ cái nghiệp vụ.',
          en: 'Credit every completed order’s loyalty points exactly once in the business ledger.',
        },
        {
          vi: 'Chịu được Kafka rebalance, retry trùng từ producer và crash giữa chừng của consumer.',
          en: 'Handle Kafka rebalances, duplicate producer retries, and consumer crashes mid-execution.',
        },
        {
          vi: 'Giữ khả năng kiểm toán liên kết từng giao dịch điểm về đúng `event_id` gốc.',
          en: 'Keep full auditability linking every point award to its originating `event_id`.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tuyệt đối không làm rơi điểm thưởng khi broker/consumer restart.',
          en: 'Zero lost reward credits under broker/consumer restarts.',
        },
        {
          vi: 'Tuyệt đối không cộng đúp điểm khi redelivery hoặc nhiều worker chạy song song.',
          en: 'Zero duplicate point grants under redelivery or concurrent workers.',
        },
        {
          vi: 'Độ trễ xử lý P99 < 100 ms mỗi sự kiện.',
          en: 'P99 processing latency < 100 ms per event.',
        },
      ],
      estimation: {
        vi: '1.000 đơn hoàn tất/giây = 86,4M sự kiện/ngày. Bảng `(event_id 16B + ts 8B)` lưu 30 ngày ≈ 2,6B dòng (~100 GB index) — partition theo ngày để drop nhanh dữ liệu cũ.',
        en: '1,000 completed orders/sec × 86,400s = 86.4M events/day. Storing `(event_id UUID 16B + ts 8B)` for 30 days ≈ 2.6B rows (~100 GB indexed) — partition `processed_events` daily so old days drop cheaply.',
      },
      coreEntities: [
        'OrderCompletedEvent {event_id, order_id, user_id, points}',
        'ProcessedEvent {event_id (PK), processed_at}',
        'PointsLedger {entry_id, user_id, event_id (UNIQUE), delta_points}',
      ],
      apiSketch: `BEGIN;
  -- Atomic unique guard: duplicate delivery fails cleanly without side effect
  INSERT INTO points_ledger (entry_id, user_id, event_id, delta_points)
  VALUES ($1, $2, $3, $4)
  ON CONFLICT (event_id) DO NOTHING;

  -- Only update cached balance if the ledger row was newly inserted
  UPDATE user_balances SET points = points + $4
  WHERE user_id = $2 AND FOUND;
COMMIT;
-- Commit Kafka offset ONLY AFTER DB COMMIT succeeds!`,
      highLevelDesign: [
        {
          vi: 'Tắt auto-commit (`enable.auto.commit=false`) để offset không bao giờ tiến lên trước khi dữ liệu đã lưu bền vững (sửa lỗi at-most-once làm rơi điểm).',
          en: 'Disable broker auto-commit (`enable.auto.commit=false`) so offsets never advance before work commits (fixes skipped rewards / at-most-once bug).',
        },
        {
          vi: 'Áp ràng buộc `UNIQUE(event_id)` ngay trên bảng `points_ledger` trong CÙNG transaction ACID với thao tác cộng `user_balances`.',
          en: 'Enforce a `UNIQUE(event_id)` constraint directly on `points_ledger` inside the same ACID transaction that updates `user_balances`.',
        },
        {
          vi: 'Chỉ commit Kafka offset **sau khi** DB transaction thành công (at-least-once + DB idempotent = hiệu ứng nghiệp vụ exactly-once).',
          en: 'Commit Kafka offset only **after** the DB transaction succeeds (at-least-once delivery + idempotent DB write = exactly-once business effect).',
        },
        {
          vi: 'Partition `points_ledger` / `processed_events` theo ngày để dọn dữ liệu bằng lệnh DROP partition thay vì DELETE gây nặng vacuum.',
          en: 'Partition `points_ledger`/`processed_events` by day so retention cleanup drops whole partitions instead of hammering vacuum/deletes.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao không kiểm tra `event_id` bằng Redis `SETNX` trước khi cập nhật Postgres?',
            en: 'Why not just store `event_id` in Redis `SETNX` before updating Postgres?',
          },
          answer: {
            vi: 'Dùng Redis + Postgres tách rời lại sinh cửa sổ dual-write! Nếu pod crash sau khi `SETNX` thành công nhưng trước khi Postgres commit, lần retry thấy key đã có trong Redis và bỏ qua cộng điểm vĩnh viễn. Đặt khóa dedup trong **cùng transaction Postgres** bảo đảm nguyên tử.',
            en: 'Redis + Postgres creates a dual-write window! If the pod crashes after `SETNX` in Redis succeeds but before Postgres commits, the retry sees the key already in Redis and skips awarding points forever. Putting the dedup key inside the **same Postgres transaction** guarantees atomicity.',
          },
        },
        {
          question: {
            vi: 'Khi nào `at-most-once` lại là lựa chọn đúng đắn?',
            en: 'When is `at-most-once` actually the right choice?',
          },
          answer: {
            vi: 'Với dữ liệu telemetry khối lượng lớn không mang tính tài chính (số liệu hover UI, debug log, CPU lấy mẫu) nơi mất 0,01% bản ghi khi restart rẻ hơn nhiều so với chi phí dedup giao dịch.',
            en: 'Non-critical high-volume telemetry (UI hover metrics, debug logs, sampled CPU gauges) where dropping 0.01% of events during a restart is far cheaper than paying transactional dedup overhead.',
          },
        },
      ],
      buildingBlocks: ['bb-event-stream', 'bb-sql-db', 'bb-cache-redis'],
      hint: {
        vi: 'Tuyệt đối không tách bước kiểm tra trùng lặp và bước cập nhật trạng thái ra hai database khác nhau.',
        en: 'Never split the deduplication check and the state mutation across two different databases.',
      },
      edgeCases: [
        {
          vi: 'Producer retry trước khi nhận ACK và sinh hai `event_id` khác nhau cho cùng `order_id` (nên khóa unique theo `order_id` + loại hành động!)',
          en: 'Producer retries before broker ACK and emits two different `event_id`s for the same `order_id` (key uniqueness on `order_id` + action instead!)',
        },
        {
          vi: 'Auto-commit chạy nền trong khi batch chậm chưa xong làm mất sự kiện khi crash',
          en: 'Auto-commit timer fires while a slow batch is still executing, losing events on crash',
        },
        {
          vi: 'Gọi webhook đối tác ngoài không có transaction — phải truyền kèm `Idempotency-Key` tất định',
          en: 'Downstream third-party webhook lacks transaction — pass deterministic `Idempotency-Key`',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w7-partitions-consumer-groups',
      day: 2,
      title: 'Pub/sub, partitions, ordering & consumer groups',
      difficulty: 'Medium',
      pattern: 'Keyed Partitions + Consumer Group Scaling',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.confluent.io/blog/using-logs-to-build-a-solid-data-infrastructure-or-why-dual-writes-are-a-bad-idea/',
      referenceSource: 'Confluent Engineering',
      prompt: {
        vi: 'Thiết kế phân mảnh topic Kafka, cách chọn key và topology consumer group cho luồng vòng đời đơn hàng sao cho `CREATED → PAID → SHIPPED → DELIVERED` không bao giờ đến sai thứ tự theo từng đơn.',
        en: 'Design the Kafka topic partitioning, key selection, and consumer-group topology for an order lifecycle platform where `CREATED → PAID → SHIPPED → DELIVERED` must never arrive out of order per order.',
      },
      functionalRequirements: [
        {
          vi: 'Đảm bảo thứ tự chuyển trạng thái nghiêm ngặt cho từng `order_id`.',
          en: 'Guarantee strict state-transition order for every individual `order_id`.',
        },
        {
          vi: 'Giao sự kiện độc lập cho Kho, Thanh toán, Thông báo và Analytics.',
          en: 'Deliver events independently to Inventory, Billing, Notifications, and Analytics services.',
        },
        {
          vi: 'Mở rộng ngang consumer dễ dàng khi tải checkout tăng 5× dịp lễ.',
          en: 'Scale consumers horizontally as peak checkout traffic grows 5× during holiday sales.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Thông lượng nhập đỉnh: 50.000 sự kiện/giây (~50 MB/giây).',
          en: 'Peak ingestion: 50,000 events/sec (~50 MB/s).',
        },
        {
          vi: 'Độ trễ xử lý đầu-cuối (lag) < 2 giây lúc cao điểm.',
          en: 'End-to-end processing lag < 2 seconds at peak.',
        },
        {
          vi: 'Không gây đóng băng toàn cục khi một pod consumer deploy hoặc restart.',
          en: 'Zero stop-the-world stalls when one consumer pod deploys or restarts.',
        },
      ],
      estimation: {
        vi: 'Nếu 1 consumer xử lý 2.000 msg/s (I/O bound), 50.000 msg/s cần tối thiểu 25 consumer. Cấp dư partition lên **64** (khoảng thở 2,5× tới 128K msg/s) để không phải repartition sớm.',
        en: 'If each single consumer processes 2,000 msg/s (I/O bound ~5 ms batched), 50,000 msg/s requires at least 25 consumers. Over-provision partitions to **64** (allowing ~2.5× headroom up to 128K msg/s without later reparti­tioning).',
      },
      coreEntities: [
        'OrderEvent {key: order_id, type, version, payload, ts}',
        'ConsumerGroup {group_id, assigned_partitions[], committed_offsets{}}',
      ],
      apiSketch: `Topic: orders.lifecycle (partitions=64, RF=3, min.insync.replicas=2)
Producer:
  key = order_id   # hash(order_id) % 64 -> same partition preserves strict order
  acks = all       # durable across broker failure

Consumer Groups (independent offsets):
  cg-inventory     (32 pods -> 2 partitions each)
  cg-notifications (16 pods -> 4 partitions each)
  cg-analytics     (batch S3 sink, tolerates higher lag)`,
      highLevelDesign: [
        {
          vi: 'Chọn `order_id` làm Kafka partition key để mọi sự kiện của cùng đơn hàng đi nối tiếp vào đúng một partition.',
          en: 'Pick `order_id` as the Kafka partition key so every state transition for an order lands sequentially in the exact same partition.',
        },
        {
          vi: 'Tạo sẵn 64 partitions để mỗi consumer group độc lập co giãn tối đa tới 64 pod song song.',
          en: 'Provision 64 partitions (sized for 2.5× peak) so each independent consumer group can scale out to 64 parallel pods cleanly.',
        },
        {
          vi: 'Cấu hình producer `acks=all` kèm `min.insync.replicas=2` để sự kiện đã xác nhận không mất khi sập broker.',
          en: 'Use `acks=all` + `min.insync.replicas=2` on producers to prevent acknowledged order events from disappearing on broker crash.',
        },
        {
          vi: 'Dùng `CooperativeStickyAssignor` để các đợt rolling deploy chỉ chuyển giao tối thiểu partition thay vì dừng toàn bộ 64.',
          en: 'Switch group assignment to `CooperativeStickyAssignor` so rolling deploys only reassign moved partitions instead of pausing all 64.',
        },
        {
          vi: 'Tách nhóm Analytics chậm sang consumer group riêng để backfill không bao giờ ảnh hưởng Kho hay Thông báo.',
          en: 'Isolate slow Analytics sinks into their own consumer group so batch backfills never slow down Inventory or Notifications.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao tăng số partition về sau lại làm hỏng đảm bảo thứ tự?',
            en: 'Why does changing a topic’s partition count later break ordering guarantees?',
          },
          answer: {
            vi: 'Partitioner mặc định tính `hash(key) % num_partitions`. Khi đổi từ 16 sang 32, sự kiện mới của một `order_id` cũ sẽ bay sang partition khác trong khi sự kiện cũ vẫn nằm ở partition cũ — gây đảo thứ tự cho tới khi cạn backlog. Hãy dự phòng số partition hợp lý từ đầu.',
            en: 'Kafka’s default partitioner computes `hash(key) % num_partitions`. Changing from 16 to 32 immediately routes future events for an existing `order_id` to a different partition while older events are still sitting in the old partition — breaking per-order sequencing until the old backlog drains. Size partitions thoughtfully up front.',
          },
        },
        {
          question: {
            vi: 'Nếu một consumer mở thread pool nội bộ để chạy nhanh hơn thì có rủi ro gì?',
            en: 'What if your consumer uses an internal thread pool to process faster?',
          },
          answer: {
            vi: 'Chia ngẫu nhiên message trong cùng partition sang nhiều thread sẽ phá thứ tự VÀ làm hỏng offset commit (commit offset 105 khi offset 102 lỗi sẽ làm mất 102). Hoặc giữ xử lý đơn luồng mỗi partition, hoặc hash queue nội bộ theo `order_id` và chỉ commit offset liên tiếp nhỏ nhất đã xong.',
            en: 'Naively dispatching messages from one partition across threads destroys ordering AND makes offset commits unsafe (committing offset 105 while offset 102 fails drops 102). Either keep single-threaded processing per partition, or key internal worker queues by `order_id` and track lowest contiguous completed offset.',
          },
        },
      ],
      buildingBlocks: ['bb-event-stream', 'bb-stream-processor'],
      hint: {
        vi: 'Tính số partition từ tải đỉnh tương lai ÷ tốc độ 1 consumer, và nhớ `số pod tối đa == số partition`.',
        en: 'Choose partitions from future peak throughput ÷ single-consumer speed, and remember `max pods == partition count`.',
      },
      edgeCases: [
        {
          vi: 'Team kéo lên 80 pod cho topic 64 partition → 16 pod ngồi chơi hoàn toàn',
          en: 'Team spins up 80 pods on a 64-partition topic → 16 pods remain completely idle',
        },
        {
          vi: 'Query DB chậm trong vòng lặp poll vượt `max.poll.interval.ms` gây bão rebalance',
          en: 'Slow DB call inside poll loop exceeds `max.poll.interval.ms` triggering rebalance storm',
        },
        {
          vi: 'Một đơn hàng B2B phát 100K sự kiện chung 1 key làm nghẽn cục bộ 1 partition',
          en: 'One bulk corporate order emits 100K items under one key causing single-partition skew',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w7-transactional-outbox-cdc',
      day: 3,
      title: 'Transactional outbox & CDC',
      difficulty: 'Medium',
      pattern: 'Transactional Outbox + Debezium CDC',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://microservices.io/patterns/data/transactional-outbox.html',
      referenceSource: 'Microservices.io',
      prompt: {
        vi: 'Loại bỏ hoàn toàn lỗi dual-write trong Order Service hiện đang lưu đơn hàng vào PostgreSQL rồi gọi trực tiếp `kafka.produce("order.created")` từ code ứng dụng.',
        en: 'Eliminate dual-write bugs in an e-commerce Order Service that currently saves orders to PostgreSQL and then calls `kafka.produce("order.created")` from application code.',
      },
      functionalRequirements: [
        {
          vi: 'Đảm bảo mọi đơn hàng đã commit chắc chắn phát ra sự kiện `order.created`.',
          en: 'Guarantee every committed order row produces a corresponding `order.created` event.',
        },
        {
          vi: 'Đảm bảo transaction bị rollback TUYỆT ĐỐI không bao giờ phát sự kiện ma.',
          en: 'Guarantee rolled-back order transactions NEVER emit phantom `order.created` events.',
        },
        {
          vi: 'Giữ nguyên thứ tự commit theo từng `order_id` trên topic Kafka.',
          en: 'Preserve exact commit order per `order_id` on the published Kafka topic.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ phát sự kiện (từ DB commit → hiện trên Kafka) < 500 ms P99.',
          en: 'Event publication latency (DB commit → Kafka visible) < 500 ms P99.',
        },
        {
          vi: 'Giảm thiểu write amplification và không để bảng outbox phình vô hạn.',
          en: 'Minimal write amplification and zero unbounded table growth on Postgres.',
        },
        {
          vi: 'Không mất sự kiện dù Order Service crash hoặc Kafka tạm ngưng.',
          en: 'Survive Order Service crashes and Kafka broker downtime without losing events.',
        },
      ],
      estimation: {
        vi: '2.000 đơn/giây × 1 KB dòng outbox = 2 MB/giây tải WAL (~173 GB/ngày). Partition `outbox_events` theo ngày cho phép `DROP TABLE` tức thì mỗi nửa đêm không nặng VACUUM.',
        en: '2,000 orders/sec × 1 KB outbox row = 2 MB/s WAL traffic (~173 GB/day). Partitioning `outbox_events` by day allows instant `DROP TABLE` cleanup every midnight with zero VACUUM bloat.',
      },
      coreEntities: [
        'Order {id, user_id, status, total_cents, created_at}',
        'OutboxEvent {event_id, aggregate_type, aggregate_id, event_type, payload, created_at}',
      ],
      apiSketch: `BEGIN;
  INSERT INTO orders (id, user_id, total_cents, status) VALUES ('ord_1', 'u_9', 5900, 'CREATED');
  INSERT INTO outbox_events (event_id, aggregate_id, event_type, payload)
  VALUES ('evt_1', 'ord_1', 'order.created', '{"orderId":"ord_1","total":5900}');
COMMIT;
-- Debezium CDC reads Postgres logical replication slot -> Kafka topic keyed by aggregate_id`,
      highLevelDesign: [
        {
          vi: 'Thêm bảng `outbox_events` nằm chung trong đúng database PostgreSQL của bảng `orders`.',
          en: 'Add an `outbox_events` table inside the exact same PostgreSQL database as `orders`.',
        },
        {
          vi: 'Gỡ bỏ lệnh gọi `kafka.produce()` trực tiếp; chèn cả dòng đơn hàng và dòng outbox trong cùng một transaction ACID.',
          en: 'Remove the direct `kafka.produce()` call from request handlers; insert both domain row and outbox row inside one ACID transaction.',
        },
        {
          vi: 'Triển khai Debezium (Kafka Connect) đọc logical replication slot (WAL) của Postgres để đẩy sự kiện vào Kafka với key=`aggregate_id`.',
          en: 'Deploy Debezium (Kafka Connect) reading Postgres’s logical replication slot (WAL) to stream newly committed outbox rows into Kafka keyed by `aggregate_id`.',
        },
        {
          vi: 'Vì CDC phát tối thiểu một lần (có thể phát lại LSN cuối khi restart), consumer phải khử trùng theo `event_id`.',
          en: 'Because Kafka publishing is at-least-once (Debezium restarts may replay the last WAL LSN), require consumers to deduplicate on `event_id`.',
        },
        {
          vi: 'Partition `outbox_events` theo ngày (hoặc xóa ngay bằng WAL-only) để bảng luôn nhỏ gọn.',
          en: 'Partition `outbox_events` by day (or delete immediately in-transaction via WAL-only capture) to keep table size tiny.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh Polling Publisher với WAL-based CDC (Debezium) khi đẩy outbox.',
            en: 'Compare Polling Publisher vs WAL-based CDC (Debezium) for relaying outbox rows.',
          },
          answer: {
            vi: 'Polling publisher (`SELECT ... WHERE sent=false LIMIT 500`) dễ dựng nhưng đánh tải liên tục lên DB, độ trễ cao hơn và dễ tranh chấp khóa giữa nhiều poller. CDC đọc WAL lấy thẳng dữ liệu từ log có sẵn của Postgres, trễ dưới 1 giây, không tốn query lên bảng nghiệp vụ và giữ chặt thứ tự commit — đổi lại vận hành Kafka Connect phức tạp hơn.',
            en: 'A polling publisher (`SELECT ... WHERE sent=false LIMIT 500`) is easy to run with zero extra infra, but hammers the DB with repeated polling queries and adds higher latency + concurrent-poller lock contention. Log-based CDC (Debezium) streams directly from Postgres’s existing WAL with sub-second latency, near-zero read load on business tables, and guaranteed commit order — at higher operational setup (Kafka Connect).',
          },
        },
        {
          question: {
            vi: 'Chuyện gì xảy ra nếu Kafka sập 2 tiếng trong khi Debezium giữ mở replication slot trên Postgres?',
            en: 'What happens if Kafka goes down for 2 hours while Debezium keeps a Postgres replication slot open?',
          },
          answer: {
            vi: 'Postgres buộc giữ toàn bộ file WAL chưa được xác nhận trên đĩa! Nếu thiếu cảnh báo ổ đĩa và giới hạn `max_slot_wal_keep_size`, đĩa Postgres sẽ đầy cứng và làm sập DB chính. Phải giám sát replication-slot lag sát sao.',
            en: 'Postgres retains every unconsumed WAL segment on disk until Debezium acknowledges it! Without disk alerts and a slot-size cap (`max_slot_wal_keep_size`), Postgres’s disk can fill up completely and crash the primary DB. Monitor replication-slot lag aggressively and alert well before disk thresholds.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-event-stream'],
      hint: {
        vi: 'Một commit DB cục bộ + đọc WAL thay thế hoàn toàn mô hình 2PC phân tán mong manh.',
        en: 'One local DB commit + WAL tailing replaces brittle distributed 2PC completely.',
      },
      edgeCases: [
        {
          vi: 'Replication slot không được giám sát làm đầy đĩa Postgres khi Kafka ngừng lâu',
          en: 'Unmonitored Postgres replication slot fills disk during prolonged Kafka outage',
        },
        {
          vi: 'Debezium restart phát lại vài LSN cuối cùng (consumer bắt buộc phải idempotent)',
          en: 'Debezium crash replays last few committed LSNs (consumers must be idempotent)',
        },
        {
          vi: 'Đổi schema `payload` làm gãy consumer hạ nguồn nếu thiếu Schema Registry / versioning',
          en: 'Schema changes to `payload` break downstream consumers without Schema Registry / versioning',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w7-backpressure-dlq',
      day: 4,
      title: 'Backpressure, retries & dead-letter queues',
      difficulty: 'Medium',
      pattern: 'Non-Blocking Retry Topics + DLQ + Backpressure',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
      referenceSource: 'AWS Builders’ Library',
      prompt: {
        vi: 'Thiết kế cơ chế chịu lỗi, backpressure và quy trình dead-letter cho dịch vụ bắn webhook từ Kafka tới các endpoint đối tác bên thứ ba không ổn định.',
        en: 'Design resilient failure handling, backpressure, and dead-letter workflows for a Kafka-driven webhook dispatcher sending merchant notifications to unpredictable third-party endpoints.',
      },
      functionalRequirements: [
        {
          vi: 'Giao webhook tin cậy ngay cả khi endpoint đối tác trả lỗi 503 suốt 15 phút.',
          en: 'Deliver webhooks reliably even when a merchant endpoint returns 503 for 15 minutes.',
        },
        {
          vi: 'Ngăn một đối tác chậm/chết làm tắc nghẽn luồng giao tới các đối tác khỏe.',
          en: 'Prevent one slow or dead merchant endpoint from stalling deliveries to healthy merchants.',
        },
        {
          vi: 'Cách ly các webhook lỗi vĩnh viễn (400/410) để kiểm tra và replay thủ công.',
          en: 'Quarantine permanently failing webhooks (400/410) for inspection and manual replay.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Các đối tác khỏe giữ độ trễ giao P99 < 2 giây.',
          en: 'Healthy merchants maintain P99 webhook delivery < 2 seconds.',
        },
        {
          vi: 'Không tràn bộ nhớ RAM trong pod dispatcher khi tải tăng đột biến.',
          en: 'Zero memory exhaustion inside dispatcher pods during traffic spikes.',
        },
        {
          vi: 'Cảnh báo on-call trong vòng 5 phút nếu lượng đổ vào DLQ tăng bất thường.',
          en: 'Alert on-call within 5 minutes if global DLQ inflow spikes abnormally.',
        },
      ],
      estimation: {
        vi: '10.000 webhook/giây; nếu 5% nhắm vào đối tác chậm timeout 5s, chặn luồng chính sẽ khóa cứng 500 × 5s = 2.500 slot worker ngay lập tức! Retry topic không chặn giúp luồng chính giữ độ trễ dưới 200 ms.',
        en: '10,000 webhooks/sec; if 5% target degraded merchants taking 5s timeout each, blocking the main thread ties up 500 × 5s = 2,500 worker slots instantly! Non-blocking retry topics keep main dispatchers under 200 ms latency.',
      },
      coreEntities: [
        'WebhookEvent {event_id, merchant_id, url, payload, attempt, next_retry_at}',
        'MerchantCircuit {merchant_id, state: CLOSED|OPEN|HALF_OPEN, failure_rate}',
      ],
      apiSketch: `Main Topic (webhooks.fast)
  ├─ 2xx OK            -> commit offset
  ├─ 4xx Permanent     -> publish immediately to webhooks.dlq (no retry!)
  └─ 5xx / Timeout     -> publish to delayed retry topics:
       retry-30s -> retry-2m -> retry-10m -> retry-1h -> webhooks.dlq`,
      highLevelDesign: [
        {
          vi: 'Đặt timeout kết nối/đọc chặt (vd connect 2s, read 5s) và giới hạn số worker đồng thời để endpoint chậm không ngốn hết RAM.',
          en: 'Enforce strict HTTP connect/read timeouts (e.g., 2s connect, 5s read) and bounded worker concurrency so slow endpoints never pile up memory.',
        },
        {
          vi: 'Phân loại lỗi rõ ràng: **lỗi vĩnh viễn** (400, 404, 410, sai JSON) chuyển thẳng sang **DLQ**; **lỗi tạm thời** (429, 502/503/504, timeout) đi vào retry.',
          en: 'Classify errors cleanly: **permanent** (400, 404, 410, invalid JSON) jump straight to the **DLQ**; **transient** (429, 502/503/504, timeout) enter retry stages.',
        },
        {
          vi: 'Dùng **non-blocking retry topics** (`retry-30s`, `retry-2m`, `retry-10m`, `retry-1h`) kèm exponential backoff + full jitter thay vì gọi `sleep()` trên luồng chính.',
          en: 'Use **non-blocking retry topics** (`retry-30s`, `retry-2m`, `retry-10m`, `retry-1h`) with exponential backoff + full jitter instead of calling `sleep()` inside main consumers.',
        },
        {
          vi: 'Áp **circuit breaker theo từng merchant** và trần đồng thời (backpressure) để một đối tác chập chờn không nuốt trọn HTTP pool chung.',
          en: 'Apply **per-merchant circuit breakers** and concurrency caps (backpressure) so one flapping merchant cannot exhaust the shared HTTP pool.',
        },
        {
          vi: 'Trang bị dashboard DLQ + công cụ replay và autoscale worker dựa trên **consumer lag**.',
          en: 'Provide a DLQ dashboard + replay CLI and auto-scale consumers on **consumer lag** (and shed low-priority batch webhooks when lag crosses critical thresholds).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao retry bắt buộc phải có random **jitter** kèm exponential backoff?',
            en: 'Why must retries include random **jitter** alongside exponential backoff?',
          },
          answer: {
            vi: 'Nếu thiếu jitter, 10.000 webhook lỗi cùng lúc tại t=0 sẽ đồng loạt retry ở t=30s, t=120s, t=600s — đánh sập trở lại máy chủ đối tác vừa hồi phục (retry storm). Full jitter rải đều các lần thử lại xuyên suốt cửa sổ chờ.',
            en: 'Without jitter, 10,000 webhooks failing simultaneously at t=0 all retry synchronously at t=30s, t=120s, t=600s — slamming a recovering merchant server with synchronized waves (retry storm). Full jitter spreads retries uniformly across the backoff window.',
          },
        },
        {
          question: {
            vi: 'Đánh đổi của non-blocking retry topics là gì?',
            en: 'What trade-off do non-blocking retry topics introduce?',
          },
          answer: {
            vi: 'Sự kiện đẩy sang `retry-30s` có thể hoàn tất *sau* sự kiện mới hơn ở topic chính, làm lỏng thứ tự tuyệt đối theo key. Nếu thứ tự quan trọng (vd `paid` trước `refunded`), hãy đính kèm `version`/timestamp vào payload để đối tác tự bỏ qua bản tin cũ.',
            en: 'Events moved to `retry-30s` can finish *after* a newer event on the main topic, relaxing strict per-key ordering. If ordering matters (e.g. `order.paid` before `order.refunded`), include a `version` timestamp on the webhook payload so merchants ignore stale updates, or gate per-entity ordering intentionally.',
          },
        },
      ],
      buildingBlocks: ['bb-event-stream', 'bb-message-queue', 'bb-api-gateway'],
      hint: {
        vi: 'Tuyệt đối đừng gọi `sleep()` bên trong consumer của một partition Kafka — đẩy ngay sang làn retry riêng.',
        en: 'Never `sleep()` inside a Kafka partition consumer — push failures off the fast lane immediately.',
      },
      edgeCases: [
        {
          vi: 'Đối tác trả 429 kèm header `Retry-After` dài hơn mức chờ mặc định',
          en: 'Merchant returns 429 with `Retry-After` header longer than default tier',
        },
        {
          vi: 'Webhook đến ngược thứ tự sau retry (`shipped` đến trước `paid`)',
          en: 'Out-of-order webhook delivery after retry (`shipped` arrives before `paid`)',
        },
        {
          vi: 'Replay DLQ vô tình bắn lại hai lần thông báo cũ cho đối tác vừa hồi phục',
          en: 'DLQ replay accidentally fires stale webhooks twice to recovered merchants',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w7-notification-system',
      day: 5,
      title: 'Design a Notification System',
      difficulty: 'Medium',
      pattern: 'Fan-out Queues + Channel Workers + Rate Limiting',
      exerciseType: 'drill',
      timeboxMinutes: 40,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế Hệ thống Thông báo đa kênh giao Push (iOS/Android), SMS và Email cho cả tin giao dịch lẫn quảng cáo, kèm tùy chọn người dùng, khử trùng và retry.',
        en: 'Design a multi-channel Notification System delivering transactional and promotional Push (iOS/Android), SMS, and Email messages with user preferences, deduplication, and retries.',
      },
      functionalRequirements: [
        {
          vi: 'Nhận yêu cầu gửi thông báo từ dịch vụ nội bộ qua các kênh Push, SMS và Email.',
          en: 'Accept notification requests from internal services across Push, SMS, and Email channels.',
        },
        {
          vi: 'Tôn trọng cấu hình bật/tắt từng kênh, giờ yên tĩnh và giới hạn tần suất quảng cáo của mỗi user.',
          en: 'Respect per-user channel opt-in settings, quiet hours, and promotional frequency caps.',
        },
        {
          vi: 'Hỗ trợ render template, theo dõi trạng thái giao nhận và gửi hẹn giờ/hàng loạt.',
          en: 'Support template rendering, delivery status tracking, and scheduled/bulk sends.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tin giao dịch khẩn (OTP, cảnh báo gian lận) đến tay user < 5s P99, không bị kẹt sau tin marketing.',
          en: 'Transactional alerts (OTP, fraud) delivered < 5s P99 without getting stuck behind marketing blasts.',
        },
        {
          vi: 'Mở rộng tới 10M push, 5M email và 1M SMS/ngày (chịu đỉnh bùng nổ 10×).',
          en: 'Scale to 10M push, 5M emails, and 1M SMS/day (with 10× burst capability).',
        },
        {
          vi: 'Ngăn gửi thông báo trùng khi dịch vụ gọi phía trên retry do timeout.',
          en: 'Prevent duplicate notifications when upstream callers retry on timeouts.',
        },
      ],
      estimation: {
        vi: '16M thông báo/ngày ≈ 185/s TB; đỉnh marketing 10× ≈ 2.000–5.000/s. Log trạng thái: 16M × 500B = 8 GB/ngày (~2,9 TB/năm; DB nóng giữ 30 ngày ≈ 240 GB, dữ liệu cũ lưu S3).',
        en: '16M notifications/day ≈ 185 avg/sec; 10× marketing blast bursts ≈ 2,000–5,000/sec. Notification log storage: 16M × 500B = 8 GB/day (~2.9 TB/year; hot DB keeps 30 days ≈ 240 GB, archive older to S3).',
      },
      coreEntities: [
        'NotificationRequest {idempotency_key, user_id, template_id, priority, channels[], payload}',
        'UserPreference {user_id, email_opt_in, push_opt_in, sms_opt_in, quiet_hours, tz}',
        'DeviceToken {user_id, platform: ios|android, token, last_active_at}',
      ],
      apiSketch: `POST /v1/notifications   (Idempotency-Key header) -> 202 {notification_id}
PUT  /v1/users/{id}/preferences                    -> 200
POST /v1/devices/register  {platform, token}       -> 204
POST /v1/webhooks/provider/{ses|twilio|apns}       -> 200 (bounce / delivered status)`,
      highLevelDesign: [
        {
          vi: 'Kiểm tra hợp lệ + khử trùng bằng `idempotency_key`, đối chiếu tùy chọn & rate cap từ Redis, rồi trả `202 Accepted` ngay lập tức.',
          en: 'Validate request + deduplicate via `idempotency_key`, check Redis-cached user preferences/rate caps, and immediately return `202 Accepted`.',
        },
        {
          vi: 'Đẩy vào **các hàng đợi/topic cách ly theo độ ưu tiên và kênh** (`push.critical`, `push.bulk`, `sms.critical`, `email.bulk`) để 1M email marketing không làm chậm 1 mã OTP.',
          en: 'Publish onto **priority-isolated queues/topics** per channel (`push.critical`, `push.bulk`, `sms.critical`, `email.bulk`) so 1M marketing emails never delay a single OTP SMS.',
        },
        {
          vi: 'Worker chuyên biệt từng kênh rút tin, render template đa ngôn ngữ, lấy device token và gọi nhà cung cấp ngoài (APNs, FCM, SES, Twilio).',
          en: 'Dedicated channel workers pull messages, render localized templates, fetch active device tokens, and invoke third-party providers (APNs, FCM, SES, Twilio).',
        },
        {
          vi: 'Lỗi tạm thời đẩy vào hàng đợi retry có backoff (hoặc chuyển sang vendor SMS dự phòng Twilio→Vonage); lỗi cứng (token hỏng/email bounce) đưa vào DLQ và vô hiệu hóa địa chỉ.',
          en: 'Failed transient sends bounce to exponential-backoff retry queues (or fail over SMS vendor Twilio→Vonage); permanent bounces (invalid token/hard email bounce) move to DLQ and deactivate stale addresses.',
        },
        {
          vi: 'Ghi lại mọi bước chuyển trạng thái (`QUEUED → SENT → DELIVERED → FAILED`) vào bảng log phân theo thời gian để tra cứu và báo cáo.',
          en: 'Record every delivery state transition (`QUEUED → SENT → DELIVERED → FAILED`) in a time-partitioned notification log for analytics and support debugging.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Làm sao áp cứng giới hạn "tối đa 3 push quảng cáo mỗi user một ngày" khi đồng thời cao?',
            en: 'How do you enforce "at most 3 promotional pushes per user per day" at high concurrency?',
          },
          answer: {
            vi: 'Dùng bộ đếm nguyên tử trên Redis (`INCR promo_cap:{user_id}:{date}` kèm TTL 24h bằng Lua script) trước khi đưa vào queue hàng loạt. Nếu vượt 3 thì bỏ qua gọn và ghi log `RATE_LIMITED`. Tin giao dịch/OTP bỏ qua giới hạn này hoàn toàn.',
            en: 'Use a Redis atomic counter (`INCR promo_cap:{user_id}:{date}` with 24h TTL via Lua script) before enqueueing bulk sends. If count > 3, suppress cleanly and log `RATE_LIMITED`. Transactional OTP/security messages bypass this cap completely.',
          },
        },
        {
          question: {
            vi: 'Tại sao phải tách riêng queue từng nhà cung cấp thay vì dùng chung một queue `notifications`?',
            en: 'Why isolate provider queues instead of using one single `notifications` queue?',
          },
          answer: {
            vi: 'Mỗi nhà cung cấp có độ trễ, quota và kiểu sập khác hẳn nhau (APNs vs SMTP chậm vs giới hạn mạng viễn thông SMS). Tách queue cô lập phạm vi ảnh hưởng, chỉnh riêng concurrency/rate limit cho từng nhóm worker, và bảo vệ tuyệt đối độ trễ OTP.',
            en: 'Each vendor has wildly different latency, quotas, and outage profiles (APNs vs slow SMTP vs strict SMS carrier rate limits). Separate queues isolate blast radius, let each worker pool tune concurrency/rate-limit independently, and protect OTP latency with dedicated high-priority lanes.',
          },
        },
      ],
      buildingBlocks: [
        'bb-api-gateway',
        'bb-message-queue',
        'bb-event-stream',
        'bb-cache-redis',
        'bb-sql-db',
        'bb-nosql-kv',
      ],
      hint: {
        vi: 'Phân làn ưu tiên (giao dịch vs quảng cáo) và cô lập queue theo từng kênh là linh hồn của thiết kế này.',
        en: 'Priority lanes (transactional vs marketing) + per-channel queue isolation are the heart of this design.',
      },
      edgeCases: [
        {
          vi: 'Device token APNs/FCM chết không được dọn làm tụt uy tín gửi thông báo',
          en: 'Stale APNs/FCM tokens degrade sender reputation if not cleaned on feedback webhooks',
        },
        {
          vi: 'Nhà cung cấp SMS sập làm kẹt OTP — tự động failover sang vendor thứ hai',
          en: 'SMS provider outage causes OTP failure — route to secondary vendor automatically',
        },
        {
          vi: 'Người dùng đổi múi giờ trong lúc tin digest đang xếp hàng chờ giờ yên tĩnh',
          en: 'User switches time zone while scheduled quiet-hours digest is queued',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w7-web-crawler',
      day: 6,
      title: 'Design a Web Crawler',
      difficulty: 'Hard',
      pattern: 'Polite URL Frontier + Content Dedup + Distributed Workers',
      exerciseType: 'design',
      timeboxMinutes: 55,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/web-crawler',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế Web Crawler phân tán tải, phân tích và lưu trữ 1 tỷ trang web mỗi tháng cho công cụ tìm kiếm, tuân thủ quy tắc lịch sự (`robots.txt`), tránh bẫy crawler và lọc trùng.',
        en: 'Design a distributed Web Crawler that fetches, parses, and stores 1 billion web pages per month for a search engine, respecting politeness rules (`robots.txt`) and avoiding traps and duplicates.',
      },
      functionalRequirements: [
        {
          vi: 'Bắt đầu từ tập seed URL và liên tục khám phá, tải, bóc tách và lưu trữ trang HTML.',
          en: 'Start from seed URLs and continuously discover, fetch, parse, and archive HTML pages.',
        },
        {
          vi: 'Tuân thủ quy tắc `robots.txt` và giới hạn tốc độ theo từng domain (politeness).',
          en: 'Respect per-domain `robots.txt` policies and rate limits (politeness).',
        },
        {
          vi: 'Bỏ qua URL trùng và nội dung gần trùng, đồng thời thu thập lại định kỳ các trang hay đổi.',
          en: 'Skip duplicate URLs and near-duplicate page contents, and periodically recrawl changing pages.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Crawl liên tục 1 tỷ trang/tháng (~400 trang/s TB, ~1.500 trang/s đỉnh).',
          en: 'Crawl 1B pages/month continuously (~400 pages/sec avg, ~1,500 pages/sec peak).',
        },
        {
          vi: 'Không bao giờ bắn song song dồn dập vào một host (vd tối đa 1 req/s/domain).',
          en: 'Never hammer a single host with parallel bursts (e.g. max 1 req/s/domain).',
        },
        {
          vi: 'Cô lập các spider trap (lịch vô hạn, tổ hợp query) và payload độc hại.',
          en: 'Isolate spider traps (infinite calendars/query permutations) and malicious payloads.',
        },
      ],
      estimation: {
        vi: '1B trang/tháng ÷ 2,59M giây ≈ 386 trang/s TB (thiết kế chịu đỉnh 1.500/s). Lưu trữ: 1B × 500 KB HTML thô = 500 TB/tháng (nén gzip ~5× → ~100 TB/tháng trên Object Storage). Metadata URL: 10B frontier URL × 200B ≈ 2 TB.',
        en: '1B pages/month ÷ 2.59M sec ≈ 386 pages/sec avg (design for 1,500/s peak). Storage: 1B × 500 KB avg raw HTML = 500 TB/month (gzip ~5× → ~100 TB/month in Object Storage). URL metadata: 1B × 200B ≈ 200 GB (10B frontier URLs ≈ 2 TB).',
      },
      coreEntities: [
        'FrontierURL {url_hash, url, domain, priority, next_fetch_at}',
        'RobotsRule {domain, disallowed_paths[], crawl_delay_s, expires_at}',
        'PageArtifact {url_hash, content_simhash, s3_uri, fetched_at, http_status}',
      ],
      apiSketch: `# Internal pipeline interfaces (worker pool, no public user API)
Frontier.dequeue(worker_id)     -> {url, domain, priority}  # enforces per-host delay
Fetcher.fetch(url, timeout=5s)  -> {status, headers, body_bytes}
Parser.extract(body)            -> {text, canonical_url, out_links[]}
Dedup.seen(simhash, url_hash)   -> bool  # Bloom filter + KV verification`,
      highLevelDesign: [
        {
          vi: 'Thiết kế **URL Frontier** hai tầng: **Priority queues** (xếp theo PageRank/độ mới) cấp vào **Politeness queues** (mỗi domain 1 FIFO qua consistent hashing, lấy ra theo min-heap `next_fetch_at`).',
          en: 'Seed **URL Frontier** split into two sub-stages: **Priority queues** (PageRank/freshness/update rate) feeding **Politeness queues** (one FIFO per host domain mapped via consistent hashing, drained via min-heap on `next_fetch_at`).',
        },
        {
          vi: 'Cụm **HTML Fetchers** rút từ queue domain được gán (mỗi domain chỉ 1 worker tải tuần tự), dùng **DNS resolver có cache** nội bộ để tránh nghẽn DNS công cộng, và ép timeout/kích thước tối đa (vd 2 MB).',
          en: 'Distributed **HTML Fetchers** pull from assigned host queues (1 worker fetches a given domain sequentially), use local caching **DNS resolvers** to avoid public DNS bottlenecks, and enforce strict timeouts/size caps (e.g. 2 MB).',
        },
        {
          vi: 'Cache quy tắc `robots.txt` đã parse trong Redis/KV với TTL 24h theo domain trước khi tải.',
          en: 'Cache parsed `robots.txt` rules in Redis/KV with TTL (e.g., 24h) per domain before requesting any path.',
        },
        {
          vi: 'Chạy **kiểm tra trùng nội dung** bằng SHA-256 (trùng hệt) và **SimHash** (gần trùng) trước khi lưu HTML nén vào Object Storage (S3).',
          en: 'Run **Content Seen? dedup** using SHA-256 (exact match) and **SimHash** (near-duplicate detection) before saving compressed HTML to Object Storage (S3).',
        },
        {
          vi: 'Tách liên kết, chuẩn hóa URL (viết thường host, cắt fragment/tracking), lọc spider trap, kiểm tra **URL Seen?** (Bloom filter + KV) rồi nạp URL mới lại vào Frontier.',
          en: 'Extract links, normalize URLs (lowercase host, strip fragments/tracking params), filter spider traps (max depth/length, blacklist), check **URL Seen?** (Bloom filter + disk-backed KV), and enqueue fresh URLs back into the Frontier.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'URL Frontier hai tầng làm thế nào đảm bảo CẢ độ ưu tiên LẪN phép lịch sự cùng lúc?',
            en: 'How does the two-tier URL Frontier achieve both priority AND politeness simultaneously?',
          },
          answer: {
            vi: 'Một hàng đợi ưu tiên duy nhất dễ rút cùng lúc 50 URL của `nytimes.com` gây DDoS ngoài ý muốn. Hàng đợi trước xếp theo độ quan trọng rồi chia về hàng đợi sau theo từng domain; heap lập lịch chỉ nhả domain khi hết thời gian nghỉ `next_fetch_at`, đảm bảo <= 1 request đồng thời mỗi domain mà vẫn ưu tiên trang lớn.',
            en: 'A single priority queue risks pulling 50 high-PageRank URLs from `nytimes.com` at the exact same second and DDoS-ing it. Front queues rank URLs by importance and route them into per-domain back queues; a scheduler heap pops whichever domain’s `next_fetch_at` cooldown has elapsed, guaranteeing ≤ 1 concurrent request per domain while prioritizing important hosts.',
          },
        },
        {
          question: {
            vi: 'Vì sao crawler cần DNS resolver có cache riêng thay vì gọi DNS của hệ điều hành?',
            en: 'Why does a crawler need its own caching DNS resolver instead of calling OS DNS?',
          },
          answer: {
            vi: 'Lời gọi DNS chuẩn thường đồng bộ chặn luồng với độ trễ cao (10–100 ms) và bị rate limit. Ở 1.500 trang/giây, DNS nhanh chóng thành điểm nghẽn số 1. Một dịch vụ DNS cache nội bộ bất đồng bộ giữ thời gian phân giải dưới 1 ms.',
            en: 'Standard DNS calls are often synchronous blocking calls with high external latency (10–100 ms) and strict rate limits. At 1,500 pages/sec, DNS quickly becomes the #1 bottleneck. A dedicated local caching DNS service (UDP async + negative caching) keeps resolution under 1 ms.',
          },
        },
      ],
      buildingBlocks: [
        'bb-message-queue',
        'bb-object-storage',
        'bb-nosql-kv',
        'bb-cache-redis',
        'bb-search-index',
      ],
      hint: {
        vi: 'Trọng tâm của crawler lịch sự là URL Frontier (front priority + back per-host delay) và các lớp chống trap/dedup.',
        en: 'A polite crawler is defined by its URL Frontier (front priority + back per-host delay) and its trap/dedup defenses.',
      },
      edgeCases: [
        {
          vi: 'Spider trap dạng lịch vô hạn hoặc gắn session ID sinh hàng tỷ URL giả',
          en: 'Infinite calendar / session-ID URL spider trap generates billions of fake URLs',
        },
        {
          vi: 'File nén gzip bomb 1 GB hoặc file nhị phân nuốt RAM/băng thông fetcher (phải giới hạn content-type & kích thước)',
          en: 'Huge 1 GB gzip bomb or binary file wastes fetcher RAM/bandwidth (enforce content-type & max byte cap)',
        },
        {
          vi: 'Trang SPA render bằng JS cần hàng đợi headless browser tách riêng có chọn lọc',
          en: 'Server serves dynamic JS SPA pages requiring selective headless browser rendering queue',
        },
      ],
    },
  ],
});
