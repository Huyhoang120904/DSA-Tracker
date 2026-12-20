# Cadence System Design — Lộ trình 15 Tuần Phỏng vấn

- **Khoảng ngày:** T2, 15 Th3, 2027 → CN, 27 Th6, 2027
- **Khung giờ T2–T6 (phù hợp làm 9–6):** 8:00 PM – 9:00 PM (60 phút)
- **Khung giờ Cuối tuần:** 9:00 AM – 11:30 AM (150 phút)
- **Tiến độ:** 0 / 105 bài đã làm

> **Quy tắc chống quên:** Hẹn giờ 30 phút tự nghĩ → **Xanh** (Thành thạo), **Vàng** (làm lại +3 ngày), **Đỏ** (làm lại +3 & +7 ngày). Luôn ghi 1 dòng dấu hiệu Pattern cho mọi bài Vàng/Đỏ.

## Tuần 1: Nền tảng Hệ thống: Vòng đời Request, Độ trễ, Availability & Nguyên thủy (2027-03-15 → 2027-03-21)

_Nắm vững chặng đường HTTP, độ trễ phần cứng, toán 9s, tách tầng stateless và chọn đúng storage/cache trước khi vào thiết kế đầy đủ._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-03-15 | T2 | Tối (T2–T6) | [Drill: Trace an End-to-End Web Request (DNS → DB)](https://www.hellointerview.com/learn/system-design/in-a-hurry/core-concepts) | drill | Easy | 25m | Request Lifecycle | Chưa làm |  |
| [ ] | 2027-03-16 | T3 | Tối (T2–T6) | [Drill: Latency vs Throughput, Tail p99 & Little’s Law](https://gist.github.com/jboner/2841832) | drill | Easy | 25m | Latency & Little’s Law | Chưa làm |  |
| [ ] | 2027-03-17 | T4 | Tối (T2–T6) | [Drill: Powers-of-10 Back-of-the-Envelope Sprint](https://github.com/donnemartin/system-design-primer) | drill | Easy | 25m | Capacity Estimation | Chưa làm |  |
| [ ] | 2027-03-18 | T5 | Tối (T2–T6) | [Drill: Availability Nines, SPOF Audit & Error Budgets](https://sre.google/sre-book/service-level-objectives/) | drill | Easy | 25m | Availability Math | Chưa làm |  |
| [ ] | 2027-03-19 | T6 | Tối (T2–T6) | [Drill: Refactor a Stateful Monolith into a Stateless Fleet](https://nginx.org/en/docs/http/load_balancing.html) | drill | Easy | 25m | Stateless Scaling | Chưa làm |  |
| [ ] | 2027-03-20 | T7 | T7 (Ôn + Luyện) | [Drill: Choosing SQL vs NoSQL, Cache, Object Store & Queue](https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies) | drill | Medium | 30m | Workload Profile & Primitives | Chưa làm |  |
| [ ] | 2027-03-21 | CN | CN (Thiết kế + Case Study) | [Drill: Practical CAP, PACELC & Consistency Selection](https://jepsen.io/consistency) | drill | Medium | 30m | CAP / PACELC | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Giải phẫu một Web Stack hiện đại — Từ 1 VPS tới Kiến trúc Đa tầng (~25 phút)

## Tuần 2: Khung làm bài & Ước lượng tải (Back-of-the-Envelope) (2027-03-22 → 2027-03-28)

_Đóng khung mọi đề bài 45 phút, ước lượng QPS & dung lượng lưu trữ, tính toán availability._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-03-22 | T2 | Tối (T2–T6) | [Requirements drill: URL shortener FR/NFR](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery) | drill | Easy | 25m | Requirements Scoping (FR vs NFR) | Chưa làm |  |
| [ ] | 2027-03-23 | T3 | Tối (T2–T6) | [Estimation: Twitter-scale QPS & storage](https://github.com/donnemartin/system-design-primer) | drill | Easy | 25m | Back-of-the-Envelope Capacity Math | Chưa làm |  |
| [ ] | 2027-03-24 | T4 | Tối (T2–T6) | [Latency numbers & single-server capacity](https://gist.github.com/jboner/2841832) | drill | Easy | 25m | Hardware Latency Hierarchy | Chưa làm |  |
| [ ] | 2027-03-25 | T5 | Tối (T2–T6) | [Core entities & API for a URL shortener](https://docs.cloud.google.com/apis/design) | drill | Easy | 25m | Entity Modeling & Contract-First API | Chưa làm |  |
| [ ] | 2027-03-26 | T6 | Tối (T2–T6) | [Availability math: nines, SLA/SLO/SLI](https://sre.google/sre-book/service-level-objectives/) | drill | Medium | 25m | Reliability Math & Error Budgets | Chưa làm |  |
| [ ] | 2027-03-27 | T7 | T7 (Ôn + Luyện) | [Timed framework walkthrough: Pastebin](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | drill | Medium | 35m | Hello Interview Delivery Framework | Chưa làm |  |
| [ ] | 2027-03-28 | CN | CN (Thiết kế + Case Study) | [Design a URL Shortener (Bitly)](https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery) | design | Medium | 50m | Base62 + Key Generation / Counter Range | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Mở rộng web app tới 1 triệu user đầu tiên (~30 phút)

## Tuần 3: Mạng & Thiết kế API (2027-03-29 → 2027-04-04)

_Thiết kế contract REST/gRPC sạch, pagination, idempotency và giao thức real-time._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-03-29 | T2 | Tối (T2–T6) | [Request lifecycle: DNS→TCP→TLS→HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP) | drill | Easy | 25m | Layered Network Request Path | Chưa làm |  |
| [ ] | 2027-03-30 | T3 | Tối (T2–T6) | [REST resource modeling & status codes](https://docs.cloud.google.com/apis/design) | drill | Easy | 25m | Resource-Oriented REST Design | Chưa làm |  |
| [ ] | 2027-03-31 | T4 | Tối (T2–T6) | [Pagination (offset vs cursor) & idempotency keys](https://stripe.com/blog/idempotency) | drill | Medium | 25m | Keyset Pagination + Idempotency Keys | Chưa làm |  |
| [ ] | 2027-04-01 | T5 | Tối (T2–T6) | [REST vs gRPC vs GraphQL](https://grpc.io/docs/what-is-grpc/introduction/) | drill | Medium | 25m | Protocol Selection Trade-offs | Chưa làm |  |
| [ ] | 2027-04-02 | T6 | Tối (T2–T6) | [Real-time transport: polling vs long polling vs SSE vs WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events) | drill | Medium | 25m | Push Transport Selection | Chưa làm |  |
| [ ] | 2027-04-03 | T7 | T7 (Ôn + Luyện) | [API design + rate-limit headers for Pastebin](https://stripe.com/blog/rate-limiters) | drill | Medium | 35m | Hardened REST API + Quota Headers | Chưa làm |  |
| [ ] | 2027-04-04 | CN | CN (Thiết kế + Case Study) | [Design Facebook Live Comments](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | design | Medium | 50m | SSE Fan-Out + Hierarchical Pub/Sub | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Idempotency Keys tại Stripe (~30 phút)

## Tuần 4: Cơ sở dữ liệu & Mô hình hóa dữ liệu (2027-04-05 → 2027-04-11)

_Chọn SQL vs NoSQL, thiết kế index & schema, và truy vấn dữ liệu địa lý (geospatial)._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-04-05 | T2 | Tối (T2–T6) | [SQL vs NoSQL selection](https://dataintensive.net/) | drill | Easy | 25m | Storage Engine Selection Matrix | Chưa làm |  |
| [ ] | 2027-04-06 | T3 | Tối (T2–T6) | [Schema design: Instagram users/posts/follows](https://www.postgresql.org/docs/current/indexes.html) | drill | Easy | 25m | Normalized Relational Schema + Denormalized Counters | Chưa làm |  |
| [ ] | 2027-04-07 | T4 | Tối (T2–T6) | [Indexes: B-tree vs LSM, composite indexes](https://use-the-index-luke.com/) | drill | Medium | 25m | Storage Engine & Index Access Path | Chưa làm |  |
| [ ] | 2027-04-08 | T5 | Tối (T2–T6) | [Transactions & isolation anomalies](https://www.postgresql.org/docs/current/transaction-iso.html) | drill | Medium | 25m | ACID Isolation Levels & Anomaly Prevention | Chưa làm |  |
| [ ] | 2027-04-09 | T6 | Tối (T2–T6) | [Access-pattern-first key design (DynamoDB)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html) | drill | Medium | 30m | Single-Table / Partition + Sort Key Design | Chưa làm |  |
| [ ] | 2027-04-10 | T7 | T7 (Ôn + Luyện) | [Geospatial indexing: geohash vs quadtree](https://www.uber.com/blog/engineering/) | drill | Medium | 35m | Spatial Index (Geohash / Quadtree / S2) | Chưa làm |  |
| [ ] | 2027-04-11 | CN | CN (Thiết kế + Case Study) | [Design Yelp / Proximity Service](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | design | Medium | 50m | Geospatial Read/Write Split + Replica Scaling | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Cách Discord lưu hàng nghìn tỷ tin nhắn (~30 phút)

## Tuần 5: Mở rộng tầng Stateless (2027-04-12 → 2027-04-18)

_Bổ sung load balancer L4/L7, CDN, API gateway, autoscaling và đường upload bằng presigned URL._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-04-12 | T2 | Tối (T2–T6) | [Vertical vs horizontal scaling & stateless sessions](https://github.com/donnemartin/system-design-primer) | drill | Easy | 25m | Stateless App Tier + Externalized State | Chưa làm |  |
| [ ] | 2027-04-13 | T3 | Tối (T2–T6) | [Load balancers L4 vs L7, algorithms, health checks](https://www.cloudflare.com/learning/performance/what-is-load-balancing/) | drill | Easy | 25m | Traffic Distribution & Health Probing | Chưa làm |  |
| [ ] | 2027-04-14 | T4 | Tối (T2–T6) | [CDN & HTTP caching headers](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) | drill | Easy | 25m | Edge Caching & Cache-Control Strategy | Chưa làm |  |
| [ ] | 2027-04-15 | T5 | Tối (T2–T6) | [Reverse proxy & API gateway responsibilities](https://nginx.org/en/docs/http/load_balancing.html) | drill | Easy | 25m | Edge Cross-Cutting Concerns | Chưa làm |  |
| [ ] | 2027-04-16 | T6 | Tối (T2–T6) | [Autoscaling & graceful degradation](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) | drill | Medium | 25m | Reactive/Predictive Scaling + Load Shedding | Chưa làm |  |
| [ ] | 2027-04-17 | T7 | T7 (Ôn + Luyện) | [Zero-to-millions architecture evolution](https://github.com/donnemartin/system-design-primer) | drill | Medium | 35m | Incremental Bottleneck-Driven Evolution | Chưa làm |  |
| [ ] | 2027-04-18 | CN | CN (Thiết kế + Case Study) | [Design a Photo Sharing Service (upload & view path, presigned URLs)](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | design | Medium | 50m | Presigned Direct Upload + Async Processing + CDN View Path | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Netflix Open Connect / CDN ở quy mô lớn (~30 phút)

## Tuần 6: Caching (2027-04-19 → 2027-04-25)

_Làm chủ các mẫu Redis, eviction, invalidation, chống stampede và fan-out news feed._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-04-19 | T2 | Tối (T2–T6) | [Cache-aside vs read/write-through vs write-back](https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies) | drill | Easy | 25m | Cache Read/Write Strategy Selection | Chưa làm |  |
| [ ] | 2027-04-20 | T3 | Tối (T2–T6) | [Eviction (LRU/LFU) & TTL design with Redis](https://redis.io/docs/latest/develop/reference/eviction/) | drill | Easy | 25m | Memory Sizing + Eviction Policy + Jittered TTL | Chưa làm |  |
| [ ] | 2027-04-21 | T4 | Tối (T2–T6) | [Cache invalidation & consistency](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) | drill | Medium | 30m | Delete-on-Write + CDC Invalidation + Lease Tokens | Chưa làm |  |
| [ ] | 2027-04-22 | T5 | Tối (T2–T6) | [Stampede, thundering herd & hot keys](https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies) | drill | Medium | 30m | Singleflight + L1 Local Cache + Key Replication | Chưa làm |  |
| [ ] | 2027-04-23 | T6 | Tối (T2–T6) | [Multi-layer caching: browser, CDN, app, DB](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) | drill | Medium | 30m | Defense-in-Depth Layered Cache Hierarchy | Chưa làm |  |
| [ ] | 2027-04-24 | T7 | T7 (Ôn + Luyện) | [Real-time leaderboard with Redis sorted sets](https://redis.io/docs/latest/develop/data-types/sorted-sets/) | drill | Medium | 35m | Redis ZSET (Skiplist) + Sharded Top-K Merge | Chưa làm |  |
| [ ] | 2027-04-25 | CN | CN (Thiết kế + Case Study) | [Design a News Feed (fan-out on write vs read)](https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed) | design | Hard | 55m | Hybrid Fan-Out + Precomputed Redis Feed Cache | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Mở rộng Memcache tại Facebook (~30 phút)

## Tuần 7: Phân mảnh & Nhân bản (Partitioning & Replication) (2027-04-26 → 2027-05-02)

_Nhân bản tăng độ sẵn sàng, shard bằng consistent hashing và tinh chỉnh quorum._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-04-26 | T2 | Tối (T2–T6) | [Leader-follower, multi-leader, leaderless](https://dataintensive.net/) | drill | Easy | 25m | Replication Topology Trade-offs | Chưa làm |  |
| [ ] | 2027-04-27 | T3 | Tối (T2–T6) | [Read replicas & replication lag (read-your-writes)](https://dataintensive.net/) | drill | Easy | 25m | Replication Lag Consistency Guards | Chưa làm |  |
| [ ] | 2027-04-28 | T4 | Tối (T2–T6) | [Sharding: range vs hash vs directory, hot partitions](https://dataintensive.net/) | drill | Medium | 30m | Shard Key Selection & Hot-Spot Mitigation | Chưa làm |  |
| [ ] | 2027-04-29 | T5 | Tối (T2–T6) | [Consistent hashing with virtual nodes](https://www.toptal.com/big-data/consistent-hashing) | drill | Medium | 30m | Hash Ring + Virtual Nodes (Vnodes) | Chưa làm |  |
| [ ] | 2027-04-30 | T6 | Tối (T2–T6) | [Quorums (N, R, W) & hinted handoff](https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html) | drill | Medium | 30m | Tunable Quorums + Sloppy Quorum + Anti-Entropy | Chưa làm |  |
| [ ] | 2027-05-01 | T7 | T7 (Ôn + Luyện) | [Resharding & rebalancing](https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html) | drill | Medium | 35m | Expand-Migrate-Verify-Cutover (Zero Downtime) | Chưa làm |  |
| [ ] | 2027-05-02 | CN | CN (Thiết kế + Case Study) | [Design a Distributed Key-Value Store (Dynamo-style)](https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html) | design | Hard | 55m | Consistent Hashing + Quorums + LSM Storage + Gossip | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Bài báo Amazon Dynamo (2007) (~30 phút)

## Tuần 8: Xử lý bất đồng bộ & Messaging (2027-05-03 → 2027-05-09)

_Tách việc chậm bằng queue và Kafka log, transactional outbox/CDC và dead-letter queue._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-05-03 | T2 | Tối (T2–T6) | [Queue vs log/stream (SQS/RabbitMQ vs Kafka)](https://kafka.apache.org/intro) | drill | Easy | 25m | Work Queue vs Distributed Append-Only Log | Chưa làm |  |
| [ ] | 2027-05-04 | T3 | Tối (T2–T6) | [Delivery semantics & idempotent consumers](https://stripe.com/blog/idempotency) | drill | Medium | 25m | At-Least-Once + Deduplication / Idempotency Key | Chưa làm |  |
| [ ] | 2027-05-05 | T4 | Tối (T2–T6) | [Pub/sub, partitions, ordering & consumer groups](https://www.confluent.io/blog/using-logs-to-build-a-solid-data-infrastructure-or-why-dual-writes-are-a-bad-idea/) | drill | Medium | 30m | Keyed Partitions + Consumer Group Scaling | Chưa làm |  |
| [ ] | 2027-05-06 | T5 | Tối (T2–T6) | [Transactional outbox & CDC](https://microservices.io/patterns/data/transactional-outbox.html) | drill | Medium | 30m | Transactional Outbox + Debezium CDC | Chưa làm |  |
| [ ] | 2027-05-07 | T6 | Tối (T2–T6) | [Backpressure, retries & dead-letter queues](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) | drill | Medium | 25m | Non-Blocking Retry Topics + DLQ + Backpressure | Chưa làm |  |
| [ ] | 2027-05-08 | T7 | T7 (Ôn + Luyện) | [Design a Notification System](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | drill | Medium | 40m | Fan-out Queues + Channel Workers + Rate Limiting | Chưa làm |  |
| [ ] | 2027-05-09 | CN | CN (Thiết kế + Case Study) | [Design a Web Crawler](https://www.hellointerview.com/learn/system-design/problem-breakdowns/web-crawler) | design | Hard | 55m | Polite URL Frontier + Content Dedup + Distributed Workers | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: The Log tại LinkedIn (Apache Kafka) (~30 phút)

## Tuần 9: Nhất quán, Đồng thuận & Sinh ID (2027-05-10 → 2027-05-16)

_Áp dụng CAP/PACELC, đồng thuận Raft, sinh ID phân tán và xử lý xung đột._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-05-10 | T2 | Tối (T2–T6) | [CAP & PACELC](https://jepsen.io/consistency) | drill | Easy | 25m | CAP / PACELC Decision Matrix | Chưa làm |  |
| [ ] | 2027-05-11 | T3 | Tối (T2–T6) | [Consistency models: linearizable, causal, eventual](https://jepsen.io/consistency) | drill | Medium | 25m | Right-Sized Consistency Guarantees | Chưa làm |  |
| [ ] | 2027-05-12 | T4 | Tối (T2–T6) | [Leader election & Raft overview](https://raft.github.io/) | drill | Medium | 30m | Consensus Quorum (2F+1) + Term Fencing | Chưa làm |  |
| [ ] | 2027-05-13 | T5 | Tối (T2–T6) | [Unique IDs: UUID vs ticket server vs Snowflake](https://blog.x.com/engineering/en_us/a/2010/announcing-snowflake) | drill | Easy | 25m | Distributed ID Trade-off Comparison | Chưa làm |  |
| [ ] | 2027-05-14 | T6 | Tối (T2–T6) | [Clocks, vector clocks & conflict resolution (LWW, CRDT)](https://dataintensive.net/) | drill | Medium | 30m | Logical Clocks + Merge Semantics (LWW / Siblings / CRDT) | Chưa làm |  |
| [ ] | 2027-05-15 | T7 | T7 (Ôn + Luyện) | [Design a Unique ID Generator](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | drill | Medium | 35m | Snowflake 64-bit Service + ZooKeeper/etcd Worker IDs | Chưa làm |  |
| [ ] | 2027-05-16 | CN | CN (Thiết kế + Case Study) | [Design Google Docs (collaborative editing: OT vs CRDT)](https://www.hellointerview.com/learn/system-design/problem-breakdowns/google-docs) | design | Hard | 55m | WebSocket Collaboration + OT/CRDT + Snapshot Log | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Twitter Snowflake IDs (~30 phút)

## Tuần 10: Tranh chấp & Giao dịch phân tán (2027-05-17 → 2027-05-23)

_Chống đặt trùng và trừ tiền kép với lock, fencing token và mô hình Saga._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-05-17 | T2 | Tối (T2–T6) | [Optimistic vs pessimistic concurrency](https://www.postgresql.org/docs/current/transaction-iso.html) | drill | Medium | 30m | Version CAS vs Row Lock vs Atomic Conditional UPDATE | Chưa làm |  |
| [ ] | 2027-05-18 | T3 | Tối (T2–T6) | [Distributed locks, leases & fencing tokens](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html) | drill | Medium | 30m | Lease Lock + Monotonic Fencing Token | Chưa làm |  |
| [ ] | 2027-05-19 | T4 | Tối (T2–T6) | [2PC vs Saga (orchestration vs choreography)](https://microservices.io/patterns/data/saga.html) | drill | Medium | 30m | Saga Orchestration + Compensating Actions | Chưa làm |  |
| [ ] | 2027-05-20 | T5 | Tối (T2–T6) | [Idempotent, exactly-once-effect payments](https://stripe.com/blog/idempotency) | drill | Medium | 30m | Idempotency Key + Double-Entry Ledger | Chưa làm |  |
| [ ] | 2027-05-21 | T6 | Tối (T2–T6) | [Inventory holds with TTL](https://www.postgresql.org/docs/current/transaction-iso.html) | drill | Medium | 30m | Two-Phase Reservation (AVAILABLE → HELD → SOLD) + Lazy Expiry | Chưa làm |  |
| [ ] | 2027-05-22 | T7 | T7 (Ôn + Luyện) | [Design an Online Auction (bid contention)](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | drill | Hard | 45m | Partitioned Serial Bid Validation + Real-Time Fan-Out | Chưa làm |  |
| [ ] | 2027-05-23 | CN | CN (Thiết kế + Case Study) | [Design Ticketmaster](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | design | Hard | 60m | Virtual Waiting Room + Atomic Hold + Payment Saga | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Kleppmann về Distributed Locking (~30 phút)

## Tuần 11: Độ tin cậy, Rate Limiting & Quan sát hệ thống (2027-05-24 → 2027-05-30)

_Bảo vệ API bằng rate limiter, retry có jitter, SLO, metrics và bảo mật cơ bản._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-05-24 | T2 | Tối (T2–T6) | [Rate limiting algorithms (token/leaky bucket, sliding window)](https://stripe.com/blog/rate-limiters) | drill | Easy | 25m | Algorithm Trade-offs: Burst vs Accuracy vs Memory | Chưa làm |  |
| [ ] | 2027-05-25 | T3 | Tối (T2–T6) | [Timeouts, retries, backoff+jitter, circuit breakers](https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter) | drill | Medium | 30m | Bounded Retry Budget + Full Jitter + Circuit Breaker | Chưa làm |  |
| [ ] | 2027-05-26 | T4 | Tối (T2–T6) | [Redundancy, failover, multi-region, RPO/RTO](https://sre.google/sre-book/service-level-objectives/) | drill | Medium | 30m | Regional Failover + RPO/RTO Tiering | Chưa làm |  |
| [ ] | 2027-05-27 | T5 | Tối (T2–T6) | [Observability: logs, metrics, traces, SLOs & alerts](https://sre.google/sre-book/service-level-objectives/) | drill | Easy | 25m | Three Pillars (trace_id) + SLO Burn-Rate Alerting | Chưa làm |  |
| [ ] | 2027-05-28 | T6 | Tối (T2–T6) | [Security basics: authN/Z, OAuth/JWT, encryption, abuse](https://api-security.owasp.org/) | drill | Easy | 25m | Defense in Depth + Short-Lived JWT + Object-Level AuthZ | Chưa làm |  |
| [ ] | 2027-05-29 | T7 | T7 (Ôn + Luyện) | [Design a Rate Limiter](https://stripe.com/blog/rate-limiters) | drill | Medium | 45m | Distributed Token Bucket (L1 Local + L2 Redis Lua) | Chưa làm |  |
| [ ] | 2027-05-30 | CN | CN (Thiết kế + Case Study) | [Design a Metrics Monitoring & Alerting System](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | design | Hard | 60m | Sharded TSDB + Rollup Downsampling + Alert Evaluator | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Google SRE — SLO & Error Budget (~30 phút)

## Tuần 12: Thiết kế sản phẩm: Real-time, Media & Vị trí (2027-05-31 → 2027-06-06)

_Ghép toàn bộ building blocks qua bài chat, video, cloud sync, đặt xe, autocomplete và quảng cáo._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-05-31 | T2 | Tối (T2–T6) | [Design a Chat System (WhatsApp)](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | design | Hard | 60m | Stateful WebSocket Gateway + Session Map + Wide-Column DB | Chưa làm |  |
| [ ] | 2027-06-01 | T3 | Tối (T2–T6) | [Design YouTube (upload, transcode, adaptive streaming)](https://netflixtechblog.com/) | design | Hard | 60m | Presigned Resumable Upload + Chunked Transcode DAG + CDN | Chưa làm |  |
| [ ] | 2027-06-02 | T4 | Tối (T2–T6) | [Design Dropbox / Google Drive (chunking & sync)](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | design | Hard | 60m | Content-Defined Chunking + SHA-256 Dedup + Metadata Sync | Chưa làm |  |
| [ ] | 2027-06-03 | T5 | Tối (T2–T6) | [Design Uber ride matching](https://www.uber.com/blog/engineering/) | design | Hard | 60m | In-Memory Spatial Index (H3/Geohash) + Atomic Driver Offer Lease | Chưa làm |  |
| [ ] | 2027-06-04 | T6 | Tối (T2–T6) | [Design Search Autocomplete](https://github.com/donnemartin/system-design-primer) | design | Medium | 45m | In-Memory Sharded Prefix Trie + Precomputed Top-K | Chưa làm |  |
| [ ] | 2027-06-05 | T7 | T7 (Ôn + Luyện) | [Design a Distributed Job Scheduler](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | drill | Hard | 45m | Time-Bucketed Dispatch + Worker Lease + Idempotent Retry | Chưa làm |  |
| [ ] | 2027-06-06 | CN | CN (Thiết kế + Case Study) | [Design an Ad Click Aggregator](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | design | Hard | 60m | Kafka + Flink Event-Time Windowing + Batch Reconciliation | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Behavioral):** Behavioral: Giải thích trade-off & thể hiện level (~30 phút)

## Tuần 13: Tìm kiếm Toàn văn, Data Pipeline & Analytics Thời gian thực (2027-06-07 → 2027-06-13)

_Thiết kế Inverted Index & BM25, phân mảnh Elasticsearch, xử lý luồng event-time với Flink và xây hệ thống tìm kiếm / top-K / gợi ý thời gian thực._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-06-07 | T2 | Tối (T2–T6) | [Drill: Inverted Index Internals & BM25 Scoring](https://www.elastic.co/blog/practical-bm25-part-2-the-bm25-algorithm-and-its-variables) | drill | Medium | 30m | Inverted Index & BM25 | Chưa làm |  |
| [ ] | 2027-06-08 | T3 | Tối (T2–T6) | [Drill: Elasticsearch Sharding, Routing & Deep Pagination](https://www.elastic.co/docs) | drill | Medium | 30m | Scatter-Gather Search | Chưa làm |  |
| [ ] | 2027-06-09 | T4 | Tối (T2–T6) | [Drill: Batch vs Stream Architecture (Lambda vs Kappa + OLAP)](https://clickhouse.com/docs) | drill | Medium | 30m | Lambda / Kappa Streaming | Chưa làm |  |
| [ ] | 2027-06-10 | T5 | Tối (T2–T6) | [Drill: Event-Time, Watermarks & Exactly-Once Checkpointing](https://flink.apache.org/docs/) | drill | Hard | 35m | Event-Time & Watermarks | Chưa làm |  |
| [ ] | 2027-06-11 | T6 | Tối (T2–T6) | [Design a Full-Text Search & Autocomplete Service](https://www.elastic.co/docs) | design | Hard | 45m | Scatter-Gather Search | Chưa làm |  |
| [ ] | 2027-06-12 | T7 | T7 (Ôn + Luyện) | [Design a Real-Time Trending Hashtags / Top-K Service](https://flink.apache.org/docs/) | design | Hard | 45m | Event-Time & Watermarks | Chưa làm |  |
| [ ] | 2027-06-13 | CN | CN (Thiết kế + Case Study) | [Design a Feed Recommendation & Ranking Pipeline](https://www.anthropic.com/news/contextual-retrieval) | design | Hard | 45m | Multi-Stage Retrieval & Ranking | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Cách Big Tech mở rộng Tìm kiếm & Phân tích Thời gian thực (Elasticsearch, Flink & ClickHouse) (~30 phút)

## Tuần 14: Đa vùng (Multi-Region), Bảo mật & Hệ thống AI Hiện đại (2027-06-14 → 2027-06-20)

_Nắm vững OAuth 2.0/OIDC/JWT, failover Active-Active đa vùng, deploy zero-downtime, global checkout, feature flags và kiến trúc LLM/RAG._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-06-14 | T2 | Tối (T2–T6) | [Drill: OAuth 2.0 + OIDC + PKCE & Refresh Rotation](https://oauth.net/2/) | drill | Medium | 30m | OAuth 2.0 / OIDC | Chưa làm |  |
| [ ] | 2027-06-15 | T3 | Tối (T2–T6) | [Drill: Active-Active vs Active-Passive Multi-Region Failover](https://docs.aws.amazon.com/whitepapers/latest/aws-multi-region-fundamentals/aws-multi-region-fundamentals.html) | drill | Hard | 35m | Active-Active Failover | Chưa làm |  |
| [ ] | 2027-06-16 | T4 | Tối (T2–T6) | [Drill: Zero-Downtime Deploys, Canary Rollouts & Expand/Contract DB](https://sre.google/sre-book/service-level-objectives/) | drill | Medium | 30m | Blue-Green & Canary | Chưa làm |  |
| [ ] | 2027-06-17 | T5 | Tối (T2–T6) | [Design a Centralized Authentication & SSO Service](https://openid.net/developers/how-connect-works/) | design | Medium | 40m | OAuth 2.0 / OIDC | Chưa làm |  |
| [ ] | 2027-06-18 | T6 | Tối (T2–T6) | [Design a Global Multi-Region Checkout & Payment Flow](https://stripe.com/blog/idempotency) | design | Hard | 45m | Active-Active Failover | Chưa làm |  |
| [ ] | 2027-06-19 | T7 | T7 (Ôn + Luyện) | [Design a Global Feature Flag & Experimentation Service](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) | design | Medium | 40m | Blue-Green & Canary | Chưa làm |  |
| [ ] | 2027-06-20 | CN | CN (Thiết kế + Case Study) | [Design a Production Enterprise LLM & RAG Assistant](https://www.anthropic.com/news/contextual-retrieval) | design | Hard | 45m | Hybrid RAG Retrieval | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Case Study):** Case Study: Kiến trúc Netflix Multi-Region Active-Active & Chaos Engineering (~30 phút)

## Tuần 15: Mock phỏng vấn bấm giờ (2027-06-21 → 2027-06-27)

_7 buổi mock mù 45 phút hoàn chỉnh theo khung Hello Interview._

| Xong | Ngày | Thứ | Buổi | Bài thiết kế | Loại | Độ khó | Thời lượng | Pattern | Đánh giá | Dấu hiệu Pattern |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [ ] | 2027-06-21 | T2 | Tối (T2–T6) | [Design Twitter/X timeline](https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed) | mock | Hard | 45m | Hybrid Fan-Out (Push Normal / Pull Celebrity) | Chưa làm |  |
| [ ] | 2027-06-22 | T3 | Tối (T2–T6) | [Design a Hotel Reservation System](https://www.postgresql.org/docs/current/transaction-iso.html) | mock | Hard | 45m | Per-Day Inventory Counters + Atomic Conditional UPDATE | Chưa làm |  |
| [ ] | 2027-06-23 | T4 | Tối (T2–T6) | [Design a Payment System](https://stripe.com/blog/idempotency) | mock | Hard | 45m | Idempotent Pay-In/Out + Double-Entry Ledger + Reconciliation | Chưa làm |  |
| [ ] | 2027-06-24 | T5 | Tối (T2–T6) | [Design LeetCode (online judge)](https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns) | mock | Hard | 45m | Async Judge Queue + Hardened MicroVM Sandbox + Contest Leaderboard | Chưa làm |  |
| [ ] | 2027-06-25 | T6 | Tối (T2–T6) | [Design a Distributed Message Queue](https://kafka.apache.org/intro/) | mock | Hard | 45m | Partitioned Append-Only Log + ISR Replication + Consumer Groups | Chưa làm |  |
| [ ] | 2027-06-26 | T7 | T7 (Ôn + Luyện) | [Design a Food Delivery App (DoorDash)](https://www.uber.com/blog/engineering/) | mock | Hard | 45m | Geo Search + Order Saga + Dual-Leg Dasher Dispatch | Chưa làm |  |
| [ ] | 2027-06-27 | CN | CN (Thiết kế + Case Study) | [Design Object Storage (Amazon S3)](https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html) | mock | Hard | 45m | Metadata/Data Plane Split + Append-Only Chunks + Erasure Coding | Chưa làm |  |

**Chủ nhật Tình huống thực tế (Behavioral):** Checklist & Kịch bản ngày phỏng vấn (~30 phút)
