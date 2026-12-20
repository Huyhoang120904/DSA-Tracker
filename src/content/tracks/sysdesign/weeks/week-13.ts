import { defineWeek, type DesignLesson } from '@/content/schema';

export const week13 = defineWeek<DesignLesson>({
  week: 13,
  phase: 4,
  title: {
    vi: 'Tìm kiếm Toàn văn, Data Pipeline & Analytics Thời gian thực',
    en: 'Search, Data Pipelines & Real-Time Analytics',
  },
  subtitle: {
    vi: 'Thiết kế Inverted Index & BM25, phân mảnh Elasticsearch, xử lý luồng event-time với Flink và xây hệ thống tìm kiếm / top-K / gợi ý thời gian thực.',
    en: 'Master inverted indexes & BM25 ranking, Elasticsearch sharding, event-time stream processing with watermarks, and real-time search, trending, and recommendation pipelines.',
  },
  shortLabel: {
    vi: 'Search & Analytics Thực tế',
    en: 'Search & RT Analytics',
  },
  topicKey: 'Search & Analytics',
  lessonTopic: 'Search & Analytics',
  focusPatterns: ['Inverted Index & BM25', 'Scatter-Gather Search', 'Event-Time & Watermarks', 'Lambda / Kappa Streaming'],
  prerequisites: [7, 8, 12],
  mindmap: { cx: 540, y: 876 },
  resourceIds: [
    'sd-elastic-docs',
    'sd-elastic-bm25',
    'sd-flink-docs',
    'sd-clickhouse-docs',
    'sd-kafka-intro',
    'sd-hello-key-tech',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Cách Big Tech mở rộng Tìm kiếm & Phân tích Thời gian thực (Elasticsearch, Flink & ClickHouse)',
      en: 'How Modern Tech Scales Search & Real-Time Analytics (Elasticsearch, Flink & ClickHouse)',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Không bao giờ dùng DB tìm kiếm (Elasticsearch) làm nguồn sự thật duy nhất (system of record) — luôn giữ Postgres/MySQL làm gốc và đồng bộ bất đồng bộ qua CDC/Kafka.',
        en: 'Never treat Elasticsearch as a primary system of record — keep OLTP DB authoritative and sync search indexes asynchronously via CDC/Kafka.',
      },
      {
        vi: 'Kiến trúc Kappa hợp nhất batch & stream bằng một trục Kafka giữ retention dài + Flink xử lý lại khi đổi logic nghiệp vụ.',
        en: 'Kappa pipelines unify batch and real-time compute around a replayable Kafka log plus Flink stateful processors.',
      },
      {
        vi: 'ClickHouse / OLAP lưu trữ theo cột (columnar) nén gấp 5–10× và quét hàng tỷ dòng thống kê trong vài trăm ms thay vì nghẽn Postgres OLTP.',
        en: 'Columnar OLAP engines (ClickHouse/Druid) achieve 5–10× compression and sub-second slice-and-dice scans without taxing OLTP databases.',
      },
      {
        vi: 'Đề xuất nội dung (recommendations) luôn đi qua phễu 2–3 tầng: Candidate Retrieval (nhanh, hàng triệu → 500) → Ranking Model (chính xác) → Re-ranking/Filter.',
        en: 'Production recommendations use a multi-stage funnel: fast Candidate Retrieval (M → 500) → heavy Ranking → lightweight Diversity/Policy Re-ranking.',
      },
    ],
    interviewPrompt: {
      vi: 'Một sàn TMĐT chạy `LIKE %keyword%` và `GROUP BY` doanh thu trực tiếp trên Postgres khiến toàn trang checkout chậm theo. Bạn tách Search và Analytics ra thế nào mà không làm lệch dữ liệu?',
      en: 'An e-commerce Postgres database slows down checkout because of `LIKE %keyword%` and dashboard `GROUP BY` queries. How do you offload Search and Analytics cleanly without dual-write drift?',
    },
    resourceIds: ['sd-elastic-docs', 'sd-flink-docs', 'sd-clickhouse-docs'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 'sd-search-analytics',
    mentalModel: {
      vi: 'Cơ sở dữ liệu OLTP (Postgres) tối ưu cho truy cập từng dòng theo khóa chính — nó cực tệ với 2 dạng câu hỏi: (1) **"Tìm mọi tài liệu chứa từ khóa mờ và xếp hạng liên quan"** (cần **Inverted Index + BM25** trên shard scatter-gather), và (2) **"Tổng hợp hàng trăm triệu sự kiện theo cửa sổ thời gian thực"** (cần **Kafka → Flink Stateful Windows → ClickHouse OLAP**). Bí quyết cốt lõi là **tách đường ghi gốc khỏi chỉ mục phái sinh** qua CDC/Outbox.',
      en: 'OLTP databases excel at point lookups by primary key, yet struggle with two workloads: (1) **ranked fuzzy keyword discovery** (solved by **sharded Inverted Indexes + BM25 scatter-gather**) and (2) **continuous aggregation over huge event streams** (solved by **Kafka → Flink event-time windows → ClickHouse OLAP**). Keep OLTP authoritative and feed every derived store asynchronously via CDC/Outbox.',
    },
    analogy: {
      vi: 'Inverted index giống mục lục từ khóa ở cuối sách giáo khoa: thay vì lật từng trang từ 1 đến 800 (`LIKE`), bạn tra ngay từ "quorum" và thấy danh sách trang `[142, 318, 509]`. Còn Flink giống dây chuyền phân loại bưu kiện có đồng hồ hẹn giờ (watermark): biết chính xác lúc nào nên đóng thùng phút `10:05` dù vẫn có vài gói hàng giao trễ.',
      en: 'An inverted index is the back-of-book index: jump straight to "quorum → [142, 318, 509]" instead of scanning every page (`LIKE`). Flink is a sorting belt with a grace clock (watermark): it knows when to seal the `10:05` shipping crate even while a few delayed parcels still trickle in.',
    },
    diagramCaption: {
      vi: 'Trên: Truy vấn tìm kiếm scatter-gather từ Coordinator qua các shard Inverted Index (Lucene/BM25). Dưới: Đường ống phân tích thời gian thực Kafka → Flink (event-time + watermark) → ClickHouse OLAP.',
      en: 'Top: Scatter-gather search query fanning out from a Coordinator node across sharded Inverted Index segments (BM25). Bottom: Real-time streaming analytics pipeline Kafka → Flink (watermarks) → ClickHouse OLAP.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Tìm kiếm toàn văn, gợi ý lỗi chính tả, lọc faceted (`màu`, `giá`)',
          en: 'Full-text keyword search, fuzzy matching, or multi-facet filters',
        },
        pattern: 'Inverted Index + BM25 (Elasticsearch)',
        complexity: '10–50 ms p95',
        why: {
          vi: 'Biến quét toàn bảng O(N) thành giao cắt posting list nén cực nhanh kèm điểm liên quan.',
          en: 'Replaces O(N) full-table scans with fast compressed posting-list intersections and relevance scoring.',
        },
      },
      {
        signal: {
          vi: 'Đếm top-K trending, phát hiện gian lận hoặc metrics trong cửa sổ 1–5 phút',
          en: 'Real-time top-K trending, fraud alerts, or 1–5 min rolling metrics',
        },
        pattern: 'Event-Time Stream Processing (Flink)',
        complexity: 'Sub-sec to few sec lag',
        why: {
          vi: 'Tính toán tăng dần trong RocksDB state có checkpoint thay vì quét lại hàng tỷ dòng mỗi phút.',
          en: 'Incremental checkpointed state avoids rescanning billions of raw events on every refresh.',
        },
      },
      {
        signal: {
          vi: 'Dashboard BI / log analytics cắt lát theo hàng chục chiều trên dữ liệu PB',
          en: 'Ad-hoc BI / log analytics slicing billions of rows by arbitrary columns',
        },
        pattern: 'Columnar OLAP (ClickHouse / Druid)',
        complexity: '100 ms – 2 s scan',
        why: {
          vi: 'Chỉ đọc đúng các cột cần tính toán (`SUM`, `COUNT DISTINCT`) với tỷ lệ nén SIMD rất cao.',
          en: 'Reads only queried columns with vectorized SIMD execution and 5–10× compression.',
        },
      },
      {
        signal: {
          vi: 'Cần vừa phục vụ tìm kiếm mới vừa không làm lệch dữ liệu Postgres gốc',
          en: 'Syncing search/OLAP indexes reliably from an OLTP primary database',
        },
        pattern: 'CDC (Debezium) + Kafka Replay',
        complexity: 'Near-RT (~1 s lag)',
        why: {
          vi: 'Tránh lỗi ghi kép (dual-write); có thể dựng lại toàn bộ chỉ mục mới từ log gốc bất kỳ lúc nào.',
          en: 'Eliminates dual-write inconsistency and allows zero-downtime index rebuilds via replay.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Luồng chấm điểm BM25 & Window Aggregation (Event-Time)',
        en: 'BM25 Scoring Formula & Flink Event-Time Window SQL',
      },
      code: `# === 1. BM25 SCORE (simplified intuition) ===
# score(D, Q) = sum_t IDF(t) * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * |D|/avgdl))
#   k1 ~= 1.2..2.0  -> saturates repeated terms (spamming keyword 50x != 50x score)
#   b  ~= 0.75      -> penalizes bloated docs relative to avg doc length (avgdl)
#   IDF(t)          -> rare terms ("bioluminescent") outweigh common ones ("the")

# === 2. EVENT-TIME TUMBLING WINDOW WITH WATERMARK ===
SELECT
  hashtag,
  TUMBLE_START(event_time, INTERVAL '5' MINUTE) AS window_start,
  COUNT(DISTINCT user_id) AS unique_authors
FROM social_posts /* WATERMARK FOR event_time AS event_time - INTERVAL '30' SECOND */
GROUP BY hashtag, TUMBLE(event_time, INTERVAL '5' MINUTE);

# Late events (>30s behind watermark) route to a side output / backfill correction.`,
    },
    dryRun: {
      input: 'Query: "noise cancelling headphones" across 100M products (10 shards, top 20)',
      steps: [
        {
          vi: 'Bước 1 (Analyze): Bộ analyzer tách chữ thường, bỏ stop-word và stem thành `["nois", "cancel", "headphon"]`.',
          en: 'Step 1 (Analyze): Tokenizer lowercases, removes stop-words, and stems into `["nois", "cancel", "headphon"]`.',
        },
        {
          vi: 'Bước 2 (Scatter): Coordinator node gửi truy vấn đồng thời tới 10 primary/replica shard sở hữu 10M sản phẩm mỗi shard.',
          en: 'Step 2 (Scatter): Coordinator fans out the query in parallel to 10 shards holding ~10M products each.',
        },
        {
          vi: 'Bước 3 (Local Posting-List Intersect & BM25): Mỗi shard giao cắt posting list, tính điểm BM25 cục bộ (cộng filter giá/tồn kho từ Roaring Bitset) và trả top 20 `(doc_id, score)`.',
          en: 'Step 3 (Local Score): Each shard intersects posting lists, filters facets via cached bitsets, ranks by BM25, and returns its local top 20 `(doc_id, score)`.',
        },
        {
          vi: 'Bước 4 (Gather & Hydrate): Coordinator gộp 200 ứng viên bằng min-heap lấy top 20 cuối cùng rồi hydrate giá/tồn kho mới nhất từ Postgres/Redis trước khi trả client.',
          en: 'Step 4 (Gather & Hydrate): Coordinator merges 200 candidates into the global top 20 and hydrates authoritative price/stock from Redis/Postgres.',
        },
      ],
      output: 'Top 20 ranked products returned in ~32 ms p95 with fresh inventory',
    },
    pitfalls: [
      {
        vi: 'Phân trang sâu (`FROM 10000 SIZE 20`) trên 20 shard khiến mỗi shard phải sắp xếp và trả 10,020 kết quả (200,400 bản ghi!) — phải dùng cursor `search_after`.',
        en: 'Deep pagination (`from=10000, size=20`) forces 20 shards to sort and return 200k+ docs — switch to `search_after` keyset cursors.',
      },
      {
        vi: 'Dùng `processing time` thay vì `event time` khi đếm doanh thu/click làm số liệu sai lệch mỗi khi Kafka lag hoặc app mobile gửi bù sau khi có mạng.',
        en: 'Windowing by `processing time` instead of `event time` corrupts metrics whenever Kafka lags or offline mobile clients flush late batches.',
      },
      {
        vi: 'Tạo quá nhiều shard nhỏ (vd 1,000 shard cho 5 GB dữ liệu) làm nổ bộ nhớ heap coordinator và chậm scatter-gather.',
        en: 'Oversharding small indices (1,000 tiny shards) wastes JVM heap and blows up coordinator fan-out tail latency.',
      },
      {
        vi: 'Ghi trực tiếp đồng thời cả Postgres lẫn Elasticsearch từ app handler (dual-write) dẫn tới index chứa sản phẩm đã xóa hoặc giá cũ.',
        en: 'Dual-writing Postgres and Elasticsearch directly from request handlers silently leaves deleted or stale items in search results.',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w13-inverted',
        title: {
          vi: 'Cấu trúc Inverted Index, Lucene Segments & BM25',
          en: 'Inverted Index Internals, Immutable Segments & BM25',
        },
        explanation: {
          vi: 'Khác với B-Tree lưu `doc_id → nội dung`, Inverted Index lưu `term → [danh sách doc_id, vị trí, tần suất]`. Bên trong Elasticsearch, mỗi shard thực chất là một cụm các Lucene segment bất biến (immutable) định kỳ merge nền — nhờ bất biến nên không cần lock khi đọc và tận dụng tối đa OS page cache.',
          en: 'Unlike B-Trees mapping `doc_id → row`, an inverted index maps `term → sorted posting list of (doc_id, positions, tf)`. Each Elasticsearch shard comprises immutable Lucene segments merged in the background, giving lock-free reads and strong OS page-cache locality.',
        },
        bullets: [
          {
            vi: 'Near-Real-Time (NRT): Ghi đi vào in-memory buffer + translog; mỗi `refresh_interval` (~1 s) tạo segment mới để tìm được.',
            en: 'Near-Real-Time (NRT): Writes land in an in-memory buffer + translog and become searchable after the ~1 s `refresh_interval`.',
          },
          {
            vi: 'Cập nhật & Xóa: Lucene không sửa tại chỗ — xóa ghi tombstone vào bitmap, merge nền mới thu hồi đĩa thật.',
            en: 'Updates/Deletes: Immutable segments mark deleted doc IDs in a bitset until background segment merging reclaims space.',
          },
          {
            vi: 'BM25 vượt trội TF-IDF: Bão hòa tần suất từ khóa (`k1`) để chống spam lặp từ và chuẩn hóa độ dài văn bản (`b`).',
            en: 'BM25 beats raw TF-IDF via term-frequency saturation (`k1`) and document-length normalization (`b`).',
          },
        ],
        keyInsight: {
          vi: 'Mỗi lần thiết kế Search, luôn nói rõ `refresh_interval` (~1 s lag) và nhấn mạnh giá/tồn kho chốt phải đọc lại từ OLTP DB.',
          en: 'Always call out near-real-time ~1 s index lag and hydrate authoritative prices/inventory from OLTP before checkout.',
        },
      },
      {
        id: 'sd-w13-sharding',
        title: {
          vi: 'Phân mảnh Shard, Routing & Chiến lược Re-index Không Downtime',
          en: 'Elasticsearch Sharding, Routing & Zero-Downtime Re-Indexing',
        },
        explanation: {
          vi: 'Mỗi shard Lucene lý tưởng nặng khoảng `10–50 GB`. Chọn sai số lượng shard từ đầu gây khó khăn lớn vì thuật toán hash `_routing` phụ thuộc vào số shard chính — nên luôn dùng **Index Alias** để chuyển đổi không gián đoạn.',
          en: 'Healthy Lucene shards typically sit around `10–50 GB`. Because document routing hashes onto primary shard counts, immutable indices must sit behind **Index Aliases** for seamless schema or shard-count migrations.',
        },
        bullets: [
          {
            vi: 'Custom routing (`?routing=tenant_id`): Truy vấn đa khách hàng chỉ bắn vào 1 shard duy nhất thay vì scatter-gather cả cụm!',
            en: 'Custom routing (`?routing=tenant_id`): Multi-tenant queries hit 1 shard instead of fanning out to the entire cluster.',
          },
          {
            vi: 'Cảnh giác hot tenant: Khách hàng lớn có thể làm quá tải 1 shard; với tenant khổng lồ cần index riêng (dedicated index).',
            en: 'Watch hot tenants: whale customers skew a single routed shard — graduate them to dedicated indices.',
          },
          {
            vi: 'Zero-downtime reindex: Tạo `products_v2` → replay Kafka/DB backfill → catch-up CDC → đổi alias `products` nguyên tử.',
            en: 'Zero-downtime reindex: build `products_v2`, backfill + catch up CDC, then atomically swap the `products` alias.',
          },
        ],
        keyInsight: {
          vi: 'Chỉ mục tìm kiếm là dữ liệu có thể vứt đi và dựng lại; Index Alias + Kafka replay biến migration nguy hiểm thành thao tác an toàn 1 bước.',
          en: 'Treat search indices as rebuildable projections — aliases plus Kafka replay turn scary migrations into atomic flips.',
        },
      },
      {
        id: 'sd-w13-streaming',
        title: {
          vi: 'Batch vs Stream (Lambda vs Kappa) & Event-Time Watermarks',
          en: 'Batch vs Stream (Lambda vs Kappa) & Event-Time Watermarks',
        },
        explanation: {
          vi: 'Xử lý lô (Spark/SQL đêm) cho kết quả chính xác nhưng trễ hàng giờ; xử lý luồng (Flink) trả số liệu sau vài trăm ms nhưng phải giải bài toán sự kiện đến trễ, trùng lặp và node sập giữa chừng.',
          en: 'Batch jobs deliver high accuracy hours later, while streaming engines (Flink) yield sub-second insights — at the price of handling out-of-order arrivals, duplicates, and mid-window node crashes.',
        },
        bullets: [
          {
            vi: 'Lambda (2 codebase: Batch + Speed) dễ lệch logic; Kappa (1 pipeline Flink + Kafka retention dài) đơn giản bảo trì hơn nhiều.',
            en: 'Lambda maintains separate batch/speed codebases prone to drift; Kappa keeps one Flink pipeline over replayable Kafka logs.',
          },
          {
            vi: 'Event-time vs Processing-time: Dùng `event_time` gắn ở client/server phát sinh + **Watermark** (`max_seen - allowed_lateness`) để chốt cửa sổ công bằng.',
            en: 'Use `event_time` with **watermarks** (`max_seen - allowed_lateness`) so late packets still land in the right historical window.',
          },
          {
            vi: 'Chịu lỗi (Chandy-Lamport checkpointing): Flink chèn barrier vào stream để snapshot đồng bộ offset Kafka + state RocksDB lên S3 định kỳ.',
            en: 'Chandy-Lamport checkpoints align Kafka offsets with RocksDB local state snapshots in S3 for deterministic recovery.',
          },
        ],
        keyInsight: {
          vi: 'Watermark là sự đánh đổi trực tiếp giữa **Độ trễ (Latency)** và **Độ đầy đủ (Completeness)**: chờ trễ càng lâu số càng chuẩn nhưng dashboard cập nhật càng chậm.',
          en: 'Watermarks directly trade **latency** against **completeness**: larger slack catches late arrivals at the cost of slower window closure.',
        },
      },
      {
        id: 'sd-w13-recs',
        title: {
          vi: 'Phễu Xếp hạng & Gợi ý (Retrieval → Ranking → Re-ranking)',
          en: 'Multi-Stage Retrieval & Recommendation Ranking Funnels',
        },
        explanation: {
          vi: 'Không thể chạy một mô hình ML nặng 5 ms/item trên 10 triệu sản phẩm trong 100 ms. Mọi hệ thống gợi ý và tìm kiếm lớn (YouTube, TikTok, Shopee) đều dùng kiến trúc phễu thu hẹp ứng viên qua 3 chặng.',
          en: 'You cannot score 10M items with a 5 ms neural ranker inside a 100 ms budget. Modern discovery feeds (YouTube, TikTok, Amazon) filter candidates down through a multi-stage funnel.',
        },
        bullets: [
          {
            vi: 'Stage 1 — Candidate Retrieval (10M → 500): Rất nhanh (`<20 ms`), kết hợp BM25, collaborative filtering hoặc vector ANN (HNSW).',
            en: 'Stage 1 — Retrieval (10M → 500): Ultra-fast (`<20 ms`) union of BM25, two-tower vector ANN (HNSW), and trending pools.',
          },
          {
            vi: 'Stage 2 — Ranking (500 → 50): Ghép feature real-time (Redis Feature Store) chạy GBDT/DNN ước lượng xác suất click/mua.',
            en: 'Stage 2 — Ranking (500 → 50): Hydrate fresh features from Redis and score pCTR/pCVR with GBDT or neural rankers.',
          },
          {
            vi: 'Stage 3 — Re-ranking (50 → 20): Áp luật kinh doanh, lọc item đã xem/hết hàng, chèn đa dạng (diversity) chống lặp tác giả.',
            en: 'Stage 3 — Re-ranking (50 → 20): Enforce freshness, diversity, deduplication, and safety/compliance filters.',
          },
        ],
        keyInsight: {
          vi: 'Tách biệt tốc độ của Retrieval khỏi độ chính xác của Ranking giúp vừa đạt p99 < 100 ms vừa tối ưu tỷ lệ chuyển đổi.',
          en: 'Decoupling cheap broad Retrieval from expensive precise Ranking achieves both sub-100 ms p99 and high relevance.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w13-q1',
        quote: {
          vi: 'BM25 ngăn chặn việc lặp đi lặp lại một từ khóa làm méo mó bảng xếp hạng nhờ đường cong bão hòa tần suất.',
          en: 'BM25 prevents keyword stuffing from hijacking rankings by introducing nonlinear term-frequency saturation and field-length normalization.',
        },
        takeaway: {
          vi: 'Từ Elastic Blog: hiểu ý nghĩa tham số `k1` và `b` giúp bạn giải thích mạch lạc cơ chế xếp hạng tìm kiếm toàn văn.',
          en: 'Takeaway from Elastic: explaining `k1` saturation and `b` length normalization anchors full-text ranking discussions cleanly.',
        },
        sourceName: 'Elasticsearch Blog',
        articleTitle: 'Practical BM25 Part 2',
        url: 'https://www.elastic.co/blog/practical-bm25-part-2-the-bm25-algorithm-and-its-variables',
        resourceId: 'sd-elastic-bm25',
      },
      {
        id: 'sd-w13-q2',
        quote: {
          vi: 'Sự tách biệt giữa event time và processing time là điều kiện tiên quyết để số liệu streaming chính xác ngay cả khi dữ liệu đến trễ.',
          en: 'Distinguishing event time from processing time is essential for deterministic streaming analytics in the face of late or out-of-order events.',
        },
        takeaway: {
          vi: 'Từ Apache Flink Docs: luôn thiết kế watermark + allowed lateness thay vì dựa vào đồng hồ máy worker.',
          en: 'Takeaway from Apache Flink docs: pair event-time watermarks with allowed lateness and checkpoints for trustworthy aggregates.',
        },
        sourceName: 'Apache Flink',
        articleTitle: 'Event Time & Watermarks Documentation',
        url: 'https://flink.apache.org/docs/',
        resourceId: 'sd-flink-docs',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w13-mq1',
        question: {
          vi: 'Vì sao các chỉ số thống kê `COUNT(DISTINCT user_id)` trên ClickHouse lại nhanh hơn nhiều so với Postgres trên 1 tỷ dòng?',
          en: 'Why does `COUNT(DISTINCT user_id)` over 1B rows crush Postgres when run on ClickHouse?',
        },
        answer: {
          vi: 'ClickHouse lưu dữ liệu theo từng cột nén chặt (`user_id` nằm liền kề trên đĩa), chỉ đọc đúng 1 cột đó bằng xử lý vector SIMD (và có sẵn HyperLogLog `uniq()` xấp xỉ siêu nhanh).',
          en: 'Columnar storage reads only the compressed `user_id` column sequentially with vectorized SIMD execution (plus approximate `uniq()` HyperLogLog sketches).',
        },
      },
      {
        id: 'sd-w13-mq2',
        question: {
          vi: 'Nếu một người dùng điện thoại mất sóng 2 phút rồi gửi lại sự kiện click, sự kiện đó đi vào cửa sổ nào trong Flink?',
          en: 'A mobile client goes offline for 2 minutes and uploads clicks later. Which window receives them in Flink?',
        },
        answer: {
          vi: 'Nếu watermark slack / `allowedLateness` >= 2 phút, sự kiện vẫn rơi đúng cửa sổ cũ theo `event_time` và cập nhật kết quả; nếu trễ hơn nữa, nó rẽ sang side output để backfill/correction.',
          en: 'If watermark + `allowedLateness` spans >= 2 minutes, they update the exact original `event_time` window; otherwise they divert to a late-event side output for correction.',
        },
      },
      {
        id: 'sd-w13-mq3',
        question: {
          vi: 'Tại sao Elasticsearch không phù hợp làm cơ sở dữ liệu giao dịch cho số dư tài khoản hay tồn kho?',
          en: 'Why should Elasticsearch never be the primary transactional store for balances or inventory?',
        },
        answer: {
          vi: 'Nó thiếu giao dịch ACID đa tài liệu, có độ trễ refresh NRT (~1 giây), không đảm bảo linearizability mạnh khi shard phân mảnh và rất đắt khi cập nhật trường nhỏ liên tục.',
          en: 'It lacks multi-document ACID transactions, exposes ~1 s NRT visibility lag, risks split-brain staleness, and pays high segment-merge cost on frequent row updates.',
        },
      },
    ],
    resourceIds: ['sd-elastic-docs', 'sd-elastic-bm25', 'sd-flink-docs', 'sd-clickhouse-docs'],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w13-inverted-index-bm25',
      day: 0,
      title: 'Drill: Inverted Index Internals & BM25 Scoring',
      difficulty: 'Medium',
      pattern: 'Inverted Index & BM25',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.elastic.co/blog/practical-bm25-part-2-the-bm25-algorithm-and-its-variables',
      referenceSource: 'Elasticsearch Blog',
      prompt: {
        vi: 'Thiết kế bộ chỉ mục đảo thu nhỏ và công thức xếp hạng BM25 cho kho 10 triệu bài blog kỹ thuật. Minh họa pipeline tokenize, cấu trúc posting list nén (delta encoding), xử lý truy vấn cụm từ (phrase query) và lý do BM25 chống spam từ khóa.',
        en: 'Design a minimal inverted index and BM25 ranker over 10M engineering blog posts. Walk through tokenization, compressed posting lists (delta/varint), phrase queries via term positions, and why BM25 suppresses keyword stuffing.',
      },
      functionalRequirements: [
        { vi: 'Phân tách văn bản đa ngôn ngữ thành token chuẩn (lowercase, stemming, stop-words).', en: 'Normalize documents into tokens (lowercasing, stemming, stop-word removal).' },
        { vi: 'Hỗ trợ tìm kiếm AND/OR và cụm từ chính xác (`"distributed lock"`).', en: 'Support boolean AND/OR queries plus exact phrase queries (`"distributed lock"`).' },
        { vi: 'Xếp hạng top 20 tài liệu liên quan nhất bằng điểm BM25.', en: 'Rank top 20 matching documents using BM25 scoring.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Truy vấn 2–3 từ khóa p95 < 40 ms trên 10M tài liệu.', en: '2–3 term query p95 < 40 ms across 10M documents.' },
        { vi: 'Chiếm bộ nhớ RAM/SSD nhỏ nhờ nén posting list.', en: 'Compact disk/RAM footprint via delta-encoded posting lists.' },
        { vi: 'Đọc không khóa (lock-free) khi segment đang được build nền.', en: 'Lock-free concurrent reads while background merges build new segments.' },
      ],
      estimation: {
        vi: '10M bài × ~800 từ ≈ 8B tokens. Sau nén delta + Roaring/VByte, inverted index ~**15–25 GB** (vừa khít 1 shard/node 64 GB RAM OS page cache). Lưu thêm `positions` làm dung lượng tăng ~2×–3×.',
        en: '10M docs × ~800 words ≈ 8B tokens. Delta + VByte compression packs the inverted index into **~15–25 GB** (fits comfortably inside OS page cache). Adding term positions grows footprint ~2×–3×.',
      },
      coreEntities: ['Document', 'InvertedPostingList', 'TermDictionary', 'Bm25Stats'],
      apiSketch: `TermDict["quorum"] -> PostingList:
  doc_ids:   [104, +12 (116), +5 (121), ...]   # delta-encoded sorted ints
  tf:        [3, 1, 5, ...]
  positions: [[14, 88, 201], [9], [4, 22, 41, 79, 90]]

BM25(t, d) = IDF(t) * (tf*(k1+1)) / (tf + k1*(1 - b + b*(|d|/avgdl)))`,
      highLevelDesign: [
        { vi: 'Analyzer Pipeline biến title/body thành luồng `(term, pos)`; lưu `title` ở trường boost cao hơn (vd `×3`).', en: 'Analyzer converts title/body into `(term, pos)` tuples; store titles as a separate boosted field (`×3`).' },
        { vi: 'Giao cắt posting list bắt đầu từ từ hiếm nhất (list ngắn nhất) kết hợp skip-pointer để nhảy nhanh.', en: 'Intersect posting lists starting from the rarest term (shortest list) using skip-pointers to leap non-matches.' },
        { vi: 'Với phrase query, kiểm tra `pos(term2) == pos(term1) + 1` trên các `doc_id` đã giao cắt.', en: 'For phrase queries, verify `pos(term2) == pos(term1) + 1` strictly on candidate docs surviving intersection.' },
      ],
      deepDives: [
        {
          question: { vi: 'Nếu 1 bài blog cố tình nhét chữ "Redis" 500 lần so với 1 bài viết tự nhiên lặp 10 lần, BM25 chấm điểm ra sao?', en: 'How does BM25 treat a spam doc repeating "Redis" 500 times versus a clean article mentioning it 10 times?' },
          answer: { vi: 'Với `k1 = 1.2`, thừa số `tf*(k1+1)/(tf+k1)` tiệm cận trần `2.2` nhanh chóng: `tf=10` đã đạt `~1.96`, còn `tf=500` chỉ đạt `~2.19` — cộng thêm `b=0.75` phạt bài quá dài nên spam thua chắc.', en: 'With `k1 = 1.2`, term score saturates below `2.2`: `tf=10` scores `~1.96` while `tf=500` barely climbs to `~2.19`, and length penalty `b=0.75` pushes bloated spam further down.' },
        },
        {
          question: { vi: 'Vì sao FST (Finite State Transducer) lưu term dictionary trên RAM lại hiệu quả hơn hash map thông thường?', en: 'Why does Lucene use a Finite State Transducer (FST) instead of a plain hash table for term dictionaries?' },
          answer: { vi: 'FST chia sẻ tiền tố/hậu tố chung giữa các từ nên tốn RAM cực ít và hỗ trợ truy vấn prefix/wildcard/fuzzy ngay trên RAM.', en: 'FSTs compress shared prefixes/suffixes into minimal RAM and natively accelerate prefix, fuzzy, and edit-distance automaton lookups.' },
        },
      ],
      buildingBlocks: ['bb-search-index'],
      hint: {
        vi: 'Nhớ vẽ bộ ba `(doc_id, term_freq, positions[])` và giải thích chiến lược giao cắt từ list NGẮN NHẤT trước.',
        en: 'Include `(doc_id, tf, positions[])` and highlight shortest-posting-list-first intersection.',
      },
      edgeCases: [
        { vi: 'Từ siêu phổ biến ("the", "và") có posting list dài hàng triệu phần tử làm chậm giao cắt.', en: 'Stop-words and ultra-common terms produce massive posting lists — filter or skip via WAND scoring.' },
        { vi: 'Từ ghép tiếng Việt / CJK không tách bằng dấu cách (cần tokenizer/bigram chuyên biệt).', en: 'Vietnamese compound words and CJK lack whitespace boundaries — require language-specific analyzers.' },
        { vi: 'Tìm kiếm lỗi chính tả (fuzzy edit distance = 2) trên từ ngắn gây nổ số lượng ứng viên.', en: 'Fuzzy edit-distance 2 queries on short strings trigger explosive dictionary branching.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w13-elasticsearch-sharding',
      day: 1,
      title: 'Drill: Elasticsearch Sharding, Routing & Deep Pagination',
      difficulty: 'Medium',
      pattern: 'Scatter-Gather Search',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.elastic.co/docs',
      referenceSource: 'Elasticsearch Docs',
      prompt: {
        vi: 'Bạn vận hành cụm tìm kiếm log & sản phẩm nặng **600 GB** (tăng 10 GB/ngày), có 5,000 khách hàng SaaS (trong đó 3 khách chiếm 40% dữ liệu). Thiết kế số shard, custom routing, chiến lược lưu trữ nóng/ấm/lạnh (ILM), phân trang an toàn và quy trình re-index không downtime.',
        en: 'You run a **600 GB** multi-tenant search cluster (growing 10 GB/day) serving 5,000 SaaS tenants where 3 whales own 40% of documents. Design shard sizing, tenant routing, hot/warm/cold tiers, safe pagination, and zero-downtime re-indexing.',
      },
      functionalRequirements: [
        { vi: 'Định tuyến truy vấn của khách nhỏ chạm đúng 1 shard thay vì quét toàn cụm.', en: 'Route standard tenant searches directly to 1 owning shard.' },
        { vi: 'Cô lập 3 khách hàng lớn (whales) không làm nóng shard của khách khác.', en: 'Isolate the 3 whale tenants so they cannot cause noisy-neighbor stalls.' },
        { vi: 'Hỗ trợ phân trang sâu và đổi analyzer/mapping mà không dừng dịch vụ.', en: 'Support deep result scrolling and zero-downtime analyzer/mapping migrations.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Kích thước mỗi shard tối ưu `20–40 GB`; truy vấn p95 < 60 ms.', en: 'Target shard size `20–40 GB`; search p95 < 60 ms.' },
        { vi: 'Chịu được sập 1 data node mà không mất dữ liệu (replication factor = 1).', en: 'Survive 1 data-node failure with zero data loss (`number_of_replicas: 1`).' },
        { vi: 'Tiết kiệm chi phí cho log cũ > 30 ngày (tiered storage).', en: 'Reduce storage cost dramatically for indices older than 30 days.' },
      ],
      estimation: {
        vi: '600 GB ÷ ~30 GB/shard = **20 primary shards** (+20 replicas = 40 shards, tổng ~1.2 TB). Dữ liệu tăng 300 GB/tháng → tách **index theo tháng/ngày** (rollover) hoặc tiering: Hot (NVMe 7d) → Warm (HDD/SSD 30d) → Cold/S3 Snapshot.',
        en: '600 GB ÷ ~30 GB/shard = **20 primary shards** (+20 replicas = 1.2 TB total). At 300 GB/mo growth, use time-based rollover indices: Hot NVMe (7d) → Warm (30d) → Cold searchable snapshots on S3.',
      },
      coreEntities: ['IndexAlias', 'ShardAllocation', 'TenantRoutingKey', 'SearchAfterCursor'],
      apiSketch: `GET /events_read/_search?routing=tenant_88
{
  "query": { "term": { "tenant_id": "tenant_88" } },
  "sort": [{ "created_at": "desc" }, { "id": "asc" }],
  "size": 25,
  "search_after": [1760000123, "evt_9912"]
}`,
      highLevelDesign: [
        { vi: 'Dùng **shared index + `?routing=tenant_id`** cho 4,997 khách vừa và nhỏ (1 shard/request); cấp **dedicated index** cho 3 whale tenants.', en: 'Place 4,997 standard tenants in a shared alias with `?routing=tenant_id`; isolate 3 whales in dedicated indices.' },
        { vi: 'Áp **Index Lifecycle Management (ILM)** rollover khi shard chạm 30 GB hoặc 7 ngày, tự động nén (`forcemerge`) và chuyển xuống warm/cold.', en: 'Apply ILM rollover at 30 GB or 7 days, force-merging immutable old segments before demoting to warm/cold tiers.' },
        { vi: 'Thay `from/size` sâu bằng **`search_after` + tie-breaker unique `id` + Point-In-Time (PIT)** để giữ ổn định giữa các lần refresh.', en: 'Replace deep `from/size` with **`search_after` + unique tie-breaker + PIT** for consistent paging across refreshes.' },
      ],
      deepDives: [
        {
          question: { vi: 'Làm sao tránh lệch điểm IDF/BM25 khi mỗi shard chỉ chứa 1/20 dữ liệu (global vs local stats)?', en: 'How do skewed per-shard term statistics distort BM25 rankings in scatter-gather search?' },
          answer: { vi: 'Khi mỗi shard chứa hàng triệu tài liệu ngẫu nhiên thì IDF gần như bằng nhau. Nếu bị lệch ở index nhỏ, bật `search_type=dfs_query_then_fetch` (thêm 1 RTT lấy thống kê toàn cục).', en: 'Large balanced shards converge naturally; for small or custom-routed indices, `dfs_query_then_fetch` adds a quick pre-round to collect global term frequencies.' },
        },
        {
          question: { vi: 'Quy trình đổi số primary shard từ 20 lên 40 mà không có 1 giây downtime nào?', en: 'How do you expand from 20 to 40 primary shards with zero search downtime?' },
          answer: { vi: 'Tạo `events_v2` (40 shards), bật dual-consume từ Kafka vào `v2`, backfill dữ liệu lịch sử qua Reindex API/Spark, chờ lag = 0, rồi đổi alias `events_read` sang `v2` nguyên tử.', en: 'Create `events_v2` (40 shards), stream live Kafka events to both, backfill historical data, verify parity, then swap the read alias atomically.' },
        },
      ],
      buildingBlocks: ['bb-search-index', 'bb-event-stream', 'bb-object-storage'],
      hint: {
        vi: 'Nêu rõ 4 con số vàng: `20–40 GB/shard`, `routing=tenant_id`, `dedicated index cho whales`, và `search_after + PIT`.',
        en: 'Hit all 4 staples: `20–40 GB/shard`, tenant routing, whale isolation, and `search_after + PIT` pagination.',
      },
      edgeCases: [
        { vi: 'Đổi `?routing=` ở request đọc mà quên truyền đúng routing ở request ghi làm tìm không thấy document!', en: 'Omitting matching routing keys on writes or deletes hides or duplicates docs across shards.' },
        { vi: 'Tấn công phân trang `from=500000` gây OOM trên coordinator node.', en: 'Capping `index.max_result_window` (default 10,000) prevents coordinator OOM from abusive deep paging.' },
        { vi: 'Mất đồng bộ mapping (dynamic mapping explosion khi user gửi JSON key ngẫu nhiên).', en: 'Unbounded JSON keys explode cluster mapping metadata — disable dynamic mapping on free-form fields.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w13-batch-vs-stream',
      day: 2,
      title: 'Drill: Batch vs Stream Architecture (Lambda vs Kappa + OLAP)',
      difficulty: 'Medium',
      pattern: 'Lambda / Kappa Streaming',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://clickhouse.com/docs',
      referenceSource: 'ClickHouse Docs',
      prompt: {
        vi: 'Một nền tảng fintech phát sinh 100k giao dịch/giây cần đồng thời: (1) phát hiện gian lận < 500 ms, (2) dashboard merchant cập nhật sau < 5 giây, và (3) đối soát kế toán chính xác tuyệt đối cuối ngày. So sánh Lambda vs Kappa và đề xuất kiến trúc thống nhất.',
        en: 'A fintech generates 100k events/sec requiring: (1) fraud alerts in < 500 ms, (2) merchant dashboards fresh within < 5 s, and (3) exact end-of-day accounting reconciliation. Contrast Lambda vs Kappa and design the unified pipeline.',
      },
      functionalRequirements: [
        { vi: 'Chặn giao dịch nghi ngờ gian lận trong dưới 500 ms.', en: 'Evaluate real-time fraud rules and emit alerts in under 500 ms.' },
        { vi: 'Cho merchant lọc doanh thu theo giờ/ngày/kênh với độ trễ < 5 giây.', en: 'Serve live merchant revenue dashboards sliced by hour, day, and channel (< 5 s lag).' },
        { vi: 'Xuất báo cáo đối soát kế toán chính xác từng xu, chạy lại được khi sửa bug logic.', en: 'Produce exact auditable end-of-day reconciliation that can replay cleanly after bug fixes.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Thông lượng bền bỉ `100k events/s` (~50 MB/s), đỉnh `300k/s` (~150 MB/s).', en: 'Sustained `100k events/s` (~50 MB/s) and `300k/s` peak (~150 MB/s).' },
        { vi: 'Zero lost events (Kafka `acks=all`, min-ISR >= 2); replay được 30–90 ngày từ S3 Iceberg/Parquet.', en: 'Zero data loss (`acks=all`, replication 3) plus cold S3 Parquet/Iceberg lake for long-term replay.' },
        { vi: 'Hạn chế trùng lặp code logic giữa đường streaming và đường tính lại lịch sử.', en: 'Avoid duplicating business-metric logic across two separate compute frameworks.' },
      ],
      estimation: {
        vi: '100k × 500 B = `50 MB/s` = **4.3 TB/ngày** thô! Lưu nén cột (Parquet/ClickHouse ~7×) còn **~600 GB/ngày** (~220 TB/năm). Chia Kafka thành `64–128` partitions để song song hóa consumer Flink.',
        en: '100k events/s × 500 B = `50 MB/s` ≈ **4.3 TB/day** raw. Columnar compression (~7×) shrinks ClickHouse/Parquet to **~600 GB/day** (~220 TB/yr). Use `64–128` Kafka partitions for Flink parallelism.',
      },
      coreEntities: ['PaymentEvent', 'FraudRuleState', 'MerchantRollup', 'IcebergSnapshot'],
      apiSketch: `Kafka ("tx.events", 64 partitions, key=merchant_id)
  -> Consumer A: Flink Fraud Job (RocksDB state, <300 ms) -> Alert / Block
  -> Consumer B: ClickHouse Kafka Engine -> AggregatingMergeTree MV (merchant KPI)
  -> Consumer C: S3 Iceberg / Parquet Sink (immutable raw archive + EOD SQL audit)`,
      highLevelDesign: [
        { vi: 'Dùng **Kafka làm trục trung tâm (Kappa)** thay vì giữ 2 codebase riêng biệt; song song đổ raw event sang S3 Iceberg để lưu trữ dài hạn & audit.', en: 'Use **Kafka as the single Kappa spine**, branching raw immutable events to S3 Iceberg for cheap long-term audit.' },
        { vi: 'Flink đọc `tx.events` chạy kiểm tra vận tốc (vd >5 thẻ/phút) trong `<300 ms` và ghi alert ngược ra topic riêng.', en: 'Flink processes velocity checks in RocksDB state (<300 ms) emitting fraud signals downstream.' },
        { vi: 'ClickHouse `AggregatingMergeTree` cập nhật materialized view từng phút theo `(merchant_id, hour)` phục vụ dashboard `<100 ms`.', en: 'ClickHouse materialized views maintain pre-aggregated `(merchant_id, hour)` rollups for `<100 ms` dashboards.' },
      ],
      deepDives: [
        {
          question: { vi: 'Khi phát hiện công thức phí merchant sai trong 10 ngày qua, Kappa tính lại như thế nào?', en: 'If a merchant-fee bug ran for 10 days, how does Kappa recompute historical dashboards cleanly?' },
          answer: { vi: 'Deploy job Flink mới `v2` đọc lại từ offset 10 ngày trước (hoặc Iceberg S3), ghi sang bảng ClickHouse `rollups_v2`, đối chiếu tổng khớp rồi đổi view alias sang `v2`.', en: 'Launch Flink `v2` replaying from day -10 (Kafka or S3 Iceberg) into `rollups_v2`, verify checksums against the ledger, then atomically swap the serving view.' },
        },
        {
          question: { vi: 'Tại sao báo cáo kế toán cuối ngày vẫn nên kiểm chéo bằng ledger ACID thay vì tin 100% stream analytics?', en: 'Why should end-of-day accounting still reconcile against the OLTP ledger instead of trusting ClickHouse alone?' },
          answer: { vi: 'Stream analytics tối ưu tốc độ & dễ dính event trễ/duplicate sau failover; sổ cái Postgres là nguồn chuẩn pháp lý (double-entry check tổng phát sinh = 0).', en: 'Analytics pipelines prioritize fast slices and can drift slightly from late retries; the double-entry ACID ledger remains the legal source of truth.' },
        },
      ],
      buildingBlocks: ['bb-event-stream', 'bb-stream-processor', 'bb-object-storage', 'bb-sql-db'],
      hint: {
        vi: 'Giải thích gọn vì sao Kappa + S3 cold lake giải quyết 90% nhược điểm bảo trì song song của kiến trúc Lambda cũ.',
        en: 'Contrast Lambda’s dual-codebase drift against Kappa + cold S3 Iceberg replay.',
      },
      edgeCases: [
        { vi: 'Backpressure khi ClickHouse bảo trì làm lag Kafka tăng vọt (dùng `retention.bytes` rộng rãi).', en: 'OLAP maintenance pauses cause Kafka consumer lag spikes — size topic retention for multi-day bursts.' },
        { vi: 'Duplicate event khi producer retry (ClickHouse `ReplacingMergeTree` hoặc Flink dedup by `event_id`).', en: 'At-least-once retries double-count revenue unless deduplicated by `event_id`.' },
        { vi: 'Hot merchant lớn dồn vào 1 partition Kafka nếu chọn key là `merchant_id` (thêm salt suffix cho rolling windows).', en: 'A mega-merchant skews one Kafka partition — use two-stage salted pre-aggregation.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w13-watermarks-windowing',
      day: 3,
      title: 'Drill: Event-Time, Watermarks & Exactly-Once Checkpointing',
      difficulty: 'Hard',
      pattern: 'Event-Time & Watermarks',
      exerciseType: 'drill',
      timeboxMinutes: 35,
      referenceUrl: 'https://flink.apache.org/docs/',
      referenceSource: 'Apache Flink',
      prompt: {
        vi: 'Thiết kế bộ tính tổng doanh thu mỗi cửa sổ 1 phút cho 50k giao dịch/giây từ cả web và mobile app (mobile thường gửi bù muộn 5–90 giây). Trình bày loại cửa sổ (tumbling/sliding/session), cơ chế watermark, xử lý sự kiện đến quá trễ và phục hồi khi 1 worker Flink crash.',
        en: 'Design a 1-minute revenue aggregator for 50k events/s coming from web and mobile clients (mobile packets regularly arrive 5–90 s late). Detail window type, watermark generation, late-event handling, and exactly-once crash recovery.',
      },
      functionalRequirements: [
        { vi: 'Nhóm sự kiện theo `event_time` vào cửa sổ 1 phút không chồng lấn (tumbling window).', en: 'Aggregate events into non-overlapping 1-minute tumbling windows by `event_time`.' },
        { vi: 'Hỗ trợ phát kết quả sớm (early firing mỗi 10s) để dashboard sống động và cập nhật lại khi có dữ liệu muộn.', en: 'Emit provisional early updates every 10s and refine totals as late packets arrive.' },
        { vi: 'Khôi phục chính xác không tính đúp khi worker node chết giữa cửa sổ.', en: 'Recover without double-counting when a stateful stream worker crashes mid-window.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Xử lý `50k events/s`, độ trễ kết quả tạm `<= 10 s`, chốt cửa sổ `<= 60 s`.', en: 'Sustain `50k events/s` with `<= 10 s` provisional updates and bounded `<= 60 s` close.' },
        { vi: 'Độ lệch đồng hồ client không làm hỏng watermark toàn hệ thống (dùng bounded out-of-orderness).', en: 'Skewed/malicious client clocks cannot stall global watermark advancement.' },
        { vi: 'Checkpoint hoàn tất trong `< 5 s` (incremental RocksDB snapshot lên S3).', en: 'Incremental RocksDB checkpoints complete in `< 5 s` to S3.' },
      ],
      estimation: {
        vi: '50k events/s × 60 s = 3M events/window. Chỉ lưu accumulator `(sum, count)` trên mỗi key (vd 100k merchant × 64 B = **~6.4 MB RAM/RocksDB**)! Với dedup ID giữ 24h (4B × 40 B) ≈ 160 GB RocksDB SSD chia trên 8 workers (~20 GB/worker).',
        en: '50k/s × 60 s = 3M events/window. Aggregators hold tiny state (100k merchants × 64 B ≈ **6.4 MB**), whereas 24h `event_id` dedup sets (4B × 40 B ≈ 160 GB) live in RocksDB on SSD (~20 GB across 8 workers).',
      },
      coreEntities: ['WindowAccumulator', 'WatermarkBarrier', 'CheckpointSnapshot', 'LateEventSideOutput'],
      apiSketch: `Stream: tx_events (Kafka)
  .assignTimestampsAndWatermarks(
      BoundedOutOfOrderness(maxLag = 30s).withIdleness(15s)
  )
  .keyBy(merchant_id)
  .window(TumblingEventTime(1 min))
  .allowedLateness(60s)
  .sideOutputLateData("tx.late_corrections")
  .aggregate(SumRevenue, UpsertToOLAP)`,
      highLevelDesign: [
        { vi: 'Watermark tiến theo `max(event_time_seen) - 30s` trên từng partition; lấy **min** qua mọi input channel (bỏ qua partition idle > 15s!).', en: 'Track per-partition watermarks (`max_seen - 30s`) and propagate the **minimum** across active channels (with idle timeout!).' },
        { vi: 'Đặt `allowedLateness(60s)` để sự kiện trễ 30–90s vẫn cập nhật `UPSERT` vào bản ghi cửa sổ trong ClickHouse/Postgres.', en: 'Keep state alive for `allowedLateness(60s)` so late arrivals emit updated totals via idempotent `UPSERT`.' },
        { vi: 'Bật Chandy-Lamport checkpoints mỗi 30s + transactional/idempotent sink (khóa `(merchant_id, window_start)`) để đạt exactly-once end-to-end.', en: 'Pair 30s Chandy-Lamport checkpoints with idempotent upserts keyed by `(merchant_id, window_start)` for end-to-end exactly-once semantics.' },
      ],
      deepDives: [
        {
          question: { vi: 'Tại sao 1 partition Kafka rỗng (không có event mới) có thể làm ĐÓNG BĂNG toàn bộ cửa sổ Flink?', en: 'How can a single idle Kafka partition freeze every window across an entire Flink job?' },
          answer: { vi: 'Watermark của operator bằng **MIN** của mọi input channel. Một channel đứng im ở timestamp cũ sẽ kéo tụt MIN mãi mãi, làm state tích tụ tràn RAM (OOM)! Giải pháp: bật `.withIdleness(15s)`.', en: 'Operators advance to the **MIN** watermark across all inputs. One quiet partition pins MIN forever until state OOMs — fix it with `.withIdleness(15s)`.' },
        },
        {
          question: { vi: 'Dùng `event_time` của đồng hồ điện thoại user hay timestamp server nhận request?', en: 'Should you trust raw mobile device timestamps as `event_time`?' },
          answer: { vi: 'Không! Điện thoại user hay lệch giờ cả ngày/năm. Kẹp (clamp) độ lệch hợp lý (hoặc tính bằng `server_ingest_ts - client_elapsed_ms`) để tránh poison watermark nhảy tới năm 2099.', en: 'Never blindly — devices drift wildly. Clamp extreme offsets or adjust via `server_ingest_ts - client_elapsed_ms` so one clock cannot jump watermarks to year 2099.' },
        },
      ],
      buildingBlocks: ['bb-event-stream', 'bb-stream-processor', 'bb-object-storage'],
      hint: {
        vi: 'Phân biệt rõ 3 lớp thời gian: `watermark (30s)` chốt lần đầu, `allowedLateness (60s)` cập nhật lại, và `sideOutput` cho event quá trễ.',
        en: 'Layer the 3 lateness tiers clearly: watermark slack (30s), `allowedLateness` (60s), and a late-data side output.',
      },
      edgeCases: [
        { vi: 'Worker sập trước khi commit offset nhưng đã ghi xuống DB sink → sink phải hỗ trợ `UPSERT` idempotent theo `(key, window_start)`.', en: 'Crash between sink write and checkpoint ack replays rows — sink must be idempotent/upsertable.' },
        { vi: 'Tăng kích thước checkpoint đột ngột khi mở `allowedLateness` quá dài (vd 7 ngày).', en: 'Huge `allowedLateness` pins millions of windows in RocksDB state, blowing checkpoint times.' },
        { vi: 'Client gửi sự kiện năm 1970 hoặc năm 2099 phá vỡ logic đóng cửa sổ.', en: 'Corrupt timestamps (1970 or 2099) stall or drop entire windows unless clamped at ingestion.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w13-full-text-search',
      day: 4,
      title: 'Design a Full-Text Search & Autocomplete Service',
      difficulty: 'Hard',
      pattern: 'Scatter-Gather Search',
      exerciseType: 'design',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.elastic.co/docs',
      referenceSource: 'Elasticsearch Docs',
      prompt: {
        vi: 'Thiết kế hệ thống tìm kiếm toàn văn + gợi ý autocomplete (như Shopee/Amazon Search) cho **50 triệu sản phẩm**, **10k search QPS** đỉnh và **50k autocomplete QPS** đỉnh. Đảm bảo độ trễ thấp, cập nhật sản phẩm < 2 giây, hỗ trợ lọc faceted (danh mục, khoảng giá, còn hàng) và lỗi chính tả nhẹ.',
        en: 'Design a full-text product search and autocomplete engine (Amazon/Shopee scale) over **50M products**, **10k peak search QPS**, and **50k peak typeahead QPS**. Support sub-2s index updates, faceted filtering (category, price, in-stock), and typo tolerance.',
      },
      functionalRequirements: [
        { vi: 'Tìm kiếm từ khóa có xếp hạng liên quan (BM25 + tín hiệu doanh số/rating).', en: 'Ranked keyword search blending BM25 relevance with popularity/conversion signals.' },
        { vi: 'Gợi ý 8–10 cụm từ autocomplete ngay khi user gõ từng ký tự.', en: 'Return top 8–10 typeahead suggestions as the user types each prefix.' },
        { vi: 'Lọc đồng thời theo danh mục, thương hiệu, khoảng giá và trạng thái còn hàng.', en: 'Multi-facet filtering by category, brand, price range, and availability.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Autocomplete p99 < 40 ms; Full search p99 < 150 ms.', en: 'Autocomplete p99 < 40 ms; full search p99 < 150 ms.' },
        { vi: 'Thay đổi giá/tồn kho phản ánh trên trang tìm kiếm <= 2 giây (giá cuối luôn đọc DB lúc checkout).', en: 'Catalog updates reflect within <= 2 s (checkout still verifies authoritative DB price).' },
        { vi: 'Availability 99.99% cho đường đọc (chịu được mất 1 AZ).', en: '99.99% read availability across multi-AZ replicas.' },
      ],
      estimation: {
        vi: '50M products × 2 KB indexed doc = **~100 GB** raw (×2–3 index overhead ≈ **250 GB** → ~8–10 primary shards × 30 GB, ×2 replicas = 30 shard). Autocomplete top 10M prefixes × 200 B = **~2 GB RAM** → nhúng gọn trong **Trie/Redis/CDN** mà không chạm cụm Elasticsearch!',
        en: '50M products × 2 KB ≈ 100 GB raw (~250 GB indexed → ~8–10 primary shards × 30 GB, replicated across AZs). Top 10M autocomplete prefixes × 200 B = **~2 GB RAM** — served straight from CDN/Redis/Trie!',
      },
      coreEntities: ['ProductDoc', 'CategoryFacet', 'TypeaheadPrefix', 'IndexChangeEvent'],
      apiSketch: `GET /v1/search?q=wireless+mouse&cat=tech&price_max=50&sort=rel&cursor=...
  -> 200 OK { hits: [{ id, title, price, rating }], facets: { brand: [...] }, nextCursor }

GET /v1/suggest?prefix=wirel&limit=8
  -> 200 OK | Cache-Control: public, s-maxage=60
  -> { suggestions: ["wireless mouse", "wireless earbuds", ...] }`,
      highLevelDesign: [
        { vi: 'Đường ghi (Indexing): Seller sửa Postgres → Outbox/CDC (Debezium) → Kafka → Indexer Service gom batch bulk-index vào Elasticsearch (zero dual-write).', en: 'Write path: Postgres → Debezium CDC → Kafka → batched Indexer workers updating Elasticsearch (zero dual-write).' },
        { vi: 'Đường Autocomplete (50k QPS): Flink tổng hợp query log thành điểm phổ biến mỗi giờ → dựng Prefix Trie/Edge-ngram snapshot trên Redis/Memory + cache CDN 60s cho prefix ngắn (1–3 ký tự).', en: 'Typeahead path (50k QPS): Flink scores hourly query logs → rebuilds in-memory Prefix Trie / Redis top-K + 60s CDN cache for short prefixes.' },
        { vi: 'Đường Search (10k QPS): Search Service cache kết quả nóng (query chuẩn hóa) trong Redis → miss thì scatter-gather Elasticsearch (lọc bằng `filter` context được cache bitset) → hydrate giá/stock mới nhất nếu cần.', en: 'Search path (10k QPS): normalize query → check Redis hot cache → scatter-gather Elasticsearch (bitset-cached `filter` clauses) → return ranked IDs + hydrated fields.' },
      ],
      deepDives: [
        {
          question: { vi: 'Tại sao tách Autocomplete ra khỏi cụm Elasticsearch chính lại sống còn ở đỉnh 50k QPS?', en: 'Why is splitting typeahead off the main Elasticsearch cluster critical at 50k QPS?' },
          answer: { vi: 'Mỗi phím gõ sinh 1 request (5× tải full search!). Nếu đánh vào Elasticsearch full-text, prefix wildcard làm nghẽn JVM và đánh sập luôn trang kết quả mua hàng. Phục vụ prefix từ CDN + Redis/Trie in-memory chỉ tốn ~2 GB RAM và <15 ms.', en: 'Every keystroke fires a call (5× search QPS). Running wildcards against the primary search cluster starves paid search queries; a ~2 GB Trie + CDN handles 50k QPS at <15 ms.' },
        },
        {
          question: { vi: 'Làm sao xử lý tìm kiếm khi user gõ sai chính tả ("iphnoe 15") mà không làm chậm truy vấn thường?', en: 'How do you handle typos ("iphnoe 15") without slowing down exact hits?' },
          answer: { vi: 'Chỉ kích hoạt fuzzy (`fuzziness: AUTO` / edit distance <= 2 trong FST) hoặc từ điển đồng nghĩa/spell-check **khi số kết quả chính xác quá ít** (fallback), giữ đường nóng 90% truy vấn đúng siêu nhanh.', en: 'Trigger fuzzy matching / phonetic rewrite only as a fallback when exact hits drop below a threshold, keeping 90% of well-spelled queries fast.' },
        },
      ],
      buildingBlocks: ['bb-search-index', 'bb-cache-redis', 'bb-cdn', 'bb-event-stream', 'bb-stream-processor', 'bb-sql-db'],
      hint: {
        vi: 'Vẽ rõ **3 đường độc lập**: CDC Indexer (ghi), Trie + CDN (autocomplete 50k QPS), và Redis + ES scatter-gather (search 10k QPS).',
        en: 'Separate 3 pipelines cleanly: CDC Indexing, CDN/Trie Typeahead (50k QPS), and Redis + ES Search (10k QPS).',
      },
      edgeCases: [
        { vi: 'Bão cập nhật tồn kho (flash sale 10k thay đổi/s) khiến Lucene merge quá tải — tách `stock_count` khỏi index hoặc chỉ index cờ `in_stock: bool`!', en: 'Volatile stock-count churn starves segment merges — index only boolean `in_stock` and read live counts from Redis/DB.' },
        { vi: 'Từ khóa độc hại / spam query làm bẩn gợi ý autocomplete (cần bộ lọc moderation + ngưỡng minimum unique users).', en: 'Abusive query bursts poison typeahead unless filtered by unique-user thresholds and safety blocklists.' },
        { vi: 'Phân trang sâu hoặc sort theo trường text không bật `doc_values` làm tràn bộ nhớ.', en: 'Sorting on high-cardinality non-doc-value fields triggers fielddata OOMs.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w13-realtime-trending',
      day: 5,
      title: 'Design a Real-Time Trending Hashtags / Top-K Service',
      difficulty: 'Hard',
      pattern: 'Event-Time & Watermarks',
      exerciseType: 'design',
      timeboxMinutes: 45,
      referenceUrl: 'https://flink.apache.org/docs/',
      referenceSource: 'Apache Flink',
      prompt: {
        vi: 'Thiết kế tính năng Trending Hashtags / Top-100 Chủ đề nóng toàn cầu và theo quốc gia (kiểu X / TikTok) trên dòng **200k bài đăng/giây**, hỗ trợ phát hiện đột biến (spike so với baseline lịch sử chứ không chỉ đếm thô) và cập nhật bảng xếp hạng mỗi 5 giây.',
        en: 'Design a Real-Time Trending Hashtags / Top-100 Topics system (X / TikTok style) over **200k posts/sec**, surfacing sudden **velocity spikes** relative to baseline (not raw lifetime counts), segmented globally and per country, refreshed every 5 s.',
      },
      functionalRequirements: [
        { vi: 'Trích xuất hashtag/entity từ mỗi bài đăng mới và lọc spam/bot lặp lại.', en: 'Extract hashtags from live posts and deduplicate repetitive bot spam per user.' },
        { vi: 'Xếp hạng Top-100 theo điểm đột biến (velocity score vs baseline 7 ngày) theo cửa sổ trượt 15p/1h.', en: 'Rank Top-100 by burst score (current window vs 7-day baseline) over 15m/1h sliding windows.' },
        { vi: 'Phục vụ bảng xếp hạng toàn cầu và theo từng vùng/quốc gia (`country=VN/US`).', en: 'Serve global and per-country trending lists (`country=VN/US`).' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Độ trễ phát hiện trend mới <= 10 giây; API đọc Top-100 p99 < 20 ms ở 50k QPS.', en: 'Trend freshness <= 10 s; read API p99 < 20 ms at 50k QPS.' },
        { vi: 'Bộ nhớ giới hạn (sub-linear) ngay cả khi có hàng chục triệu hashtag hiếm (long tail).', en: 'Bounded memory even with tens of millions of unique long-tail hashtags.' },
        { vi: 'Chịu được hashtag nóng đột ngột (vd World Cup chiếm 20% traffic) không sập 1 node Flink.', en: 'Survive mega-viral hot keys (20% of traffic on one tag) without crashing a worker.' },
      ],
      estimation: {
        vi: '200k posts/s × ~2 hashtags = **400k tag events/s**. Đếm chính xác 50M unique tags trong RAM tốn GBs; dùng **Count-Min Sketch (CMS)** hoặc **Space-Saving / Heavy Hitters** giới hạn mỗi worker < **50 MB RAM**. Top-100 mỗi quốc gia × 200 nước = ~2 MB → phục vụ thẳng từ CDN + Redis!',
        en: '200k posts/s × ~2 tags = **400k tag events/s**. Exact maps over 50M long-tail tags bloat state; **Count-Min Sketch / Space-Saving** caps worker memory under **50 MB**. Top-100 × 200 countries ≈ 2 MB total — trivial for Redis + CDN!',
      },
      coreEntities: ['TagEvent', 'SlidingCountBucket', 'BaselineStat', 'TrendingSnapshot'],
      apiSketch: `GET /v1/trending?country=VN&window=1h&limit=20
  -> 200 OK | Cache-Control: public, s-maxage=5
  -> { asOf: "2027-06-05T12:00:05Z", items: [{ tag: "#...", score: 9.4, posts: 42100 }] }`,
      highLevelDesign: [
        { vi: 'Ingestion: Posts → Kafka (`post.events`, 64+ partitions) → Flink tách hashtag, chuẩn hóa chữ, loại bot bằng HyperLogLog/unique-user cap.', en: 'Ingest: Posts → Kafka → Flink extracts normalized tags and caps spam (1 count/user/window).' },
        { vi: 'Two-stage Salted Aggregation (chống hot key): Stage 1 cộng cục bộ theo `(tag, salt_0..15, 1m_bucket)` → Stage 2 gộp toàn phần theo `(tag, 1m_bucket)` và cập nhật **Top-K Heavy Hitters**.', en: 'Salted 2-stage Flink agg: Stage 1 pre-sums `(tag, salt 0..15, 1m)` to eliminate hot-key skew; Stage 2 merges across salts and maintains Top-K heavy hitters.' },
        { vi: 'Scoring & Serving: So sánh count trượt 1h với baseline (z-score / TF-IDF decay theo thời gian), đẩy Top-100 snapshot vào Redis + cache CDN 5s (50k QPS không chạm Flink).', en: 'Score vs 7-day baseline (z-score / exponential decay), publish Top-100 snapshots to Redis, and front with 5 s CDN caching.' },
      ],
      deepDives: [
        {
          question: { vi: 'Tại sao đếm số bài thô (raw count) luôn tạo bảng Trending tệ hơn z-score/anomaly score?', en: 'Why does raw count ranking produce awful trending feeds compared to z-score burst detection?' },
          answer: { vi: 'Vì các tag evergreen (`#love`, `#news`, `#music`) lúc nào cũng đứng đầu mãi mãi! Công thức `(current - baseline_mean) / (baseline_std + eps)` đẩy các sự kiện mới bùng nổ thực sự lên top 1.', en: 'Evergreen tags (`#music`, `#news`) dominate raw counts forever. Scoring `(current - mean) / (std + eps)` highlights sudden genuine breakouts.' },
        },
        {
          question: { vi: 'Count-Min Sketch đánh đổi điều gì để tiết kiệm 99% RAM so với hash map chính xác?', en: 'What exact guarantee does Count-Min Sketch give when trading memory for accuracy?' },
          answer: { vi: 'CMS chỉ **đếm dư nhẹ (never undercounts)** do đụng độ hash trong các hàng đếm — cực kỳ hợp với Heavy Hitters/Top-K vì các tag thật sự nóng không bao giờ bị bỏ sót, và sau đó ta có thể kiểm tra lại ứng viên Top-500.', en: 'CMS never undercounts (one-sided hash-collision overestimation), making it ideal for heavy-hitter candidate discovery — refine only the top ~500 candidates downstream.' },
        },
      ],
      buildingBlocks: ['bb-event-stream', 'bb-stream-processor', 'bb-cache-redis', 'bb-cdn'],
      hint: {
        vi: 'Ba điểm ăn điểm nhất: (1) Two-stage salting chống viral hot key, (2) Heavy-Hitters/CMS tiết kiệm RAM, (3) Score đột biến vs baseline + CDN 5s.',
        en: 'Hit the 3 senior signals: salted 2-stage aggregation, CMS/Space-Saving bounded state, and baseline burst scoring behind a 5s CDN.',
      },
      edgeCases: [
        { vi: '1 mạng lưới bot tạo 100k tweet chứa 1 tag quảng cáo (đếm `unique users` bằng HLL thay vì raw posts).', en: 'Coordinated botnets spam identical tags — score unique authors via HyperLogLog rather than raw posts.' },
        { vi: 'Tag mới chưa có baseline 7 ngày (thêm hằng số làm mượt `eps` để tránh chia 0 / score vô cực).', en: 'Brand-new tags have zero baseline variance — smooth the denominator with a floor `eps`.' },
        { vi: 'Hash collision trên CMS khiến 1 tag rác hiếm bị đẩy nhẹ điểm (xác nhận lại Top-500 ứng viên bằng bảng đếm chính xác/exact map).', en: 'CMS collisions over-count rare tags — verify final Top-500 candidates against an exact counter map.' },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w13-recommendation-ranking',
      day: 6,
      title: 'Design a Feed Recommendation & Ranking Pipeline',
      difficulty: 'Hard',
      pattern: 'Multi-Stage Retrieval & Ranking',
      exerciseType: 'design',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.anthropic.com/news/contextual-retrieval',
      referenceSource: 'Engineering Reference',
      prompt: {
        vi: 'Thiết kế hệ thống gợi ý video ngắn / bài viết kiểu TikTok & YouTube Home cho **100M DAU**, kho **50M video**, **30k feed QPS** đỉnh. Sử dụng kiến trúc phễu đa tầng (Retrieval → Ranking → Re-ranking), Feature Store real-time cập nhật sở thích trong < 5 giây, xử lý cold-start và vòng lặp thu thập feedback.',
        en: 'Design a short-video recommendation pipeline (TikTok/YouTube scale) for **100M DAU**, **50M videos**, and **30k peak feed QPS**. Architect Retrieval → Ranking → Re-ranking, a sub-5s real-time Feature Store, cold-start exploration, and the training feedback loop.',
      },
      functionalRequirements: [
        { vi: 'Trả về trang 20 video cá nhân hóa dựa trên lịch sử xem, bỏ qua (skip), like và ngữ cảnh thiết bị.', en: 'Return 20 personalized items using watch history, skips, likes, and session context.' },
        { vi: 'Phản ánh thay đổi sở thích ngay trong phiên (vd xem liền 3 video nấu ăn → feed đổi chủ đề ngay).', en: 'Adapt in-session within seconds (e.g. 3 cooking watches immediately steer the next page).' },
        { vi: 'Đẩy thử nghiệm video mới (cold-start) và tránh lặp video đã xem.', en: 'Explore brand-new cold-start videos safely while suppressing already-seen items.' },
      ],
      nonFunctionalRequirements: [
        { vi: 'Độ trễ end-to-end p99 < 150 ms ở 30k feed QPS.', en: 'End-to-end recommendation latency p99 < 150 ms at 30k feed QPS.' },
        { vi: 'Không bao giờ trả trang trắng khi Ranking ML service chậm (fallback sang trending pool).', en: 'Zero empty feeds if ML ranking stalls (graceful fallback to cached trending pool).' },
        { vi: 'Cập nhật tương tác người dùng vào feature online trong <= 5 giây.', en: 'User interactions update online features within <= 5 s.' },
      ],
      estimation: {
        vi: '30k QPS × 500 ứng viên = **15M cặp (user, video) cần chấm điểm/giây** ở Ranking! Chia thành ~30–50 GPU/CPU model-serving replicas (batching). Online Feature Store: 100M DAU × 2 KB hồ sơ nén = **~200 GB RAM** (Redis Cluster 4–8 shard). Seen-filter dùng Bloom filter ~1 KB/user = **~100 GB**.',
        en: '30k QPS × 500 candidates = **15M (user, item) scorings/sec** at Ranking — split across batched model-serving workers. Online Feature Store: 100M DAU × 2 KB ≈ **200 GB RAM** (Redis cluster). Seen-item Bloom filters: ~1 KB/user ≈ **100 GB**.',
      },
      coreEntities: ['UserFeatureVec', 'VideoEmbedding', 'CandidatePool', 'InteractionEvent'],
      apiSketch: `GET /v1/feed/recommended?cursor=abc&size=20
  -> 200 OK { items: [{ videoId, score, reason }], nextCursor }

POST /v1/events/batch  [{ userId, videoId, watchMs, completed, action, ts }]
  -> 202 Accepted -> Kafka("recs.interactions") -> Flink Feature Store + S3 Training Log`,
      highLevelDesign: [
        { vi: 'Stage 1 — Retrieval (50M → ~500, <20 ms): Gộp song song 3 nguồn: Vector ANN (Two-Tower HNSW), Collaborative Filtering / Hashtag interest, và Trending + Exploration pool (cold-start).', en: 'Stage 1 — Retrieval (50M → ~500, <20 ms): Parallel union of Two-Tower Vector ANN (HNSW), interest/hashtag pools, and Trending + cold-start exploration.' },
        { vi: 'Stage 2 — Ranking (500 → 50, <60 ms): Đọc user/item feature thời gian thực từ Redis Feature Store (được Flink cập nhật từ Kafka <5s) → chấm `pWatch`, `pLike`, `pShare` qua model server batching.', en: 'Stage 2 — Ranking (500 → 50, <60 ms): Fetch fresh features from Redis (updated by Flink) and predict multi-task engagement (`pWatch`, `pLike`, `pShare`) in batched RPCs.' },
        { vi: 'Stage 3 — Re-ranking (50 → 20, <10 ms): Lọc seen Bloom filter, áp diversity (tối đa 2 video/creator), chèn Safety/Ads, lưu phần dư vào cache trang kế tiếp.', en: 'Stage 3 — Re-ranking (50 → 20, <10 ms): Apply seen-item Bloom filter, creator diversity caps, safety/moderation, and buffer next-page candidates.' },
      ],
      deepDives: [
        {
          question: { vi: 'Làm sao xử lý bài toán Cold-Start cho video mới vừa đăng chưa có lượt xem nào?', en: 'How do you solve cold-start for a newly uploaded video with zero historical interactions?' },
          answer: { vi: 'Dùng **multi-armed bandit / epsilon-greedy** bơm vào khe khám phá (vd 10% feed) của đúng tệp user có embedding tương đồng nội dung (audio/title/frame) — nếu completion rate tốt ở 200 lượt đầu thì mở rộng vòng phân phối kế tiếp.', en: 'Seed new uploads using content embeddings into an exploration slot (e.g. 10% epsilon/bandit traffic) across ~200 matched viewers; promote wider tiers based on early watch completion.' },
        },
        {
          question: { vi: 'Tại sao hiện tượng Training-Serving Skew phá hủy chất lượng model và cách tránh?', en: 'What causes training-serving skew in recommenders, and how does a unified Feature Store prevent it?' },
          answer: { vi: 'Code tính feature offline (Spark/SQL) lệch công thức hoặc lộ dữ liệu tương lai (data leakage) so với online (Flink/Redis). Ghi snapshot đúng feature online lúc serve (`logged features`) vào S3 để train lại chính xác.', en: 'Mismatched transformations between offline training and online serving (or future leakage) tank AUC. Log exact served online features at impression time straight into S3 for point-in-time training.' },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-event-stream', 'bb-stream-processor', 'bb-object-storage', 'bb-search-index'],
      hint: {
        vi: 'Trình bày phễu `50M → 500 → 50 → 20` kèm ngân sách độ trễ từng tầng (`20ms + 60ms + 10ms`) và vòng lặp Kafka → Flink → Feature Store.',
        en: 'Draw the `50M → 500 → 50 → 20` funnel with per-stage latency budgets and the closed Kafka → Flink → Feature Store feedback loop.',
      },
      edgeCases: [
        { vi: 'Model serving timeout làm treo feed — đặt circuit breaker 80 ms tự động rơi về top cached pool theo sở thích chung.', en: 'Ranker latency spikes trip an 80 ms circuit breaker falling back to precomputed category/trending pools.' },
        { vi: 'Feedback loop filter bubble (user bị kẹt trong 1 chủ đề duy nhất vì model chỉ khai thác) — chèn slot diversity/explore.', en: 'Over-exploitation traps users in echo chambers — reserve exploration and creator-diversity constraints.' },
        { vi: 'Clickbait tối ưu `pCTR` nhưng gây thoát sớm — cân bằng trọng số mục tiêu với `watch_completion` và negative feedback.', en: 'Optimizing raw clicks rewards clickbait — blend multi-task scores with watch completion and skips.' },
      ],
    },
  ],
});
