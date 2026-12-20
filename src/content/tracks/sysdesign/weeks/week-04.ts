import { defineWeek, type DesignLesson } from '@/content/schema';

export const week04 = defineWeek<DesignLesson>({
  week: 4,
  phase: 1,
  title: {
    vi: 'Cơ sở dữ liệu & Mô hình hóa dữ liệu',
    en: 'Databases & Data Modeling',
  },
  subtitle: {
    vi: 'Chọn SQL vs NoSQL, thiết kế index & schema, và truy vấn dữ liệu địa lý (geospatial).',
    en: 'Choose SQL vs NoSQL, design indexes & schemas, and model geospatial queries.',
  },
  shortLabel: {
    vi: 'Cơ sở dữ liệu & Mô hình hóa',
    en: 'Databases & Data Modeling',
  },
  topicKey: 'Databases',
  lessonTopic: 'Databases & Data Modeling',
  focusPatterns: ['B-Tree vs LSM', 'Isolation Levels', 'Access-Pattern Keys', 'Geospatial Indexing'],
  prerequisites: [2],
  mindmap: { cx: 540, y: 222 },
  resourceIds: [
    'sd-postgres-indexes',
    'sd-postgres-isolation',
    'sd-use-the-index',
    'sd-dynamodb-modeling',
    'sd-discord-messages',
    'sd-ddia',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Cách Discord lưu hàng nghìn tỷ tin nhắn',
      en: 'Case Study: How Discord Stores Trillions of Messages',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Tiến hóa theo bottleneck: MongoDB đơn → cụm Cassandra 177 node → ScyllaDB (C++, shard-per-core, không bị JVM GC pause).',
        en: 'Evolution driven by bottlenecks: single MongoDB → 177-node Cassandra → ScyllaDB (C++, shard-per-core, zero JVM GC pauses).',
      },
      {
        vi: 'Giới hạn kích thước partition bằng khóa phức hợp ((channel_id, bucket), message_id) để tránh kênh hot phình vô hạn.',
        en: 'Bounded partitions with composite key ((channel_id, bucket), message_id) prevent unbounded hot channel growth.',
      },
      {
        vi: 'Xóa tin nhắn tạo ra tombstone làm chậm thao tác đọc cho tới khi compaction dọn sạch; gộp request (coalescing) giúp giảm tải hot read.',
        en: 'Message deletes create tombstones that hurt read scans until compaction; data coalescing protects hot reads.',
      },
      {
        vi: 'Snowflake ID nhúng timestamp sẵn nên tự động sắp xếp theo thời gian và phân trang range rất gọn.',
        en: 'Snowflake message IDs embed timestamps, giving chronological clustering and clean range pagination for free.',
      },
    ],
    interviewPrompt: {
      vi: 'Vì sao Discord partition tin nhắn theo (channel_id, bucket) thay vì chỉ channel_id, và vì sao xóa dữ liệu lại làm chậm thao tác đọc?',
      en: 'Why did Discord partition messages by (channel_id, bucket) instead of channel_id alone, and why did deletes hurt reads?',
    },
    resourceIds: ['sd-discord-messages', 'sd-dynamodb-modeling'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 3,
    mentalModel: {
      vi: 'Cơ sở dữ liệu không phải là cái hộp "DB" chung chung — đó là cấu trúc dữ liệu sống trên ổ đĩa quyết định mọi giới hạn tốc độ và tính đúng đắn của hệ thống. Luôn mặc định chọn SQL quan hệ (Postgres/MySQL) khi cần ACID và truy vấn linh hoạt; chỉ chuyển sang KV, Wide-Column, Search hay Geo Index khi **mẫu truy cập cụ thể** và **khối lượng đọc/ghi** chứng minh được ưu thế vượt trội.',
      en: 'A database is not a generic "DB" cylinder — it is a disk-backed data structure that governs your latency, throughput, and correctness invariants. Default to relational SQL (Postgres/MySQL) for ACID and flexible queries; step out to KV, Wide-Column, Search, or Geo Indexes only when **specific access patterns** and **measured read/write scale** justify the trade-off.',
    },
    analogy: {
      vi: 'Giống sắp xếp thư viện: B-Tree là tủ thẻ mục lục xếp ngăn nắp theo vần để tra đúng một quyển cực nhanh; LSM-Tree là chồng nhật ký ghi nối đuôi liên tục vào sổ nháp (ghi siêu tốc) rồi ban đêm mới gộp sắp xếp lại; còn Geohash là chia bản đồ thế giới thành các ô lưới mã chữ để hỏi "quanh đây có gì?" bằng tiền tố chuỗi.',
      en: 'Like a library: a B-Tree is a neatly sorted card catalog built for instant point lookups; an LSM-Tree is a fast append-only notepad merged neatly overnight (compaction); and a Geohash folds a 2D map into 1D grid prefixes so ordinary indexes can answer "what’s nearby?".',
    },
    diagramCaption: {
      vi: 'So sánh đường đọc/ghi của SQL vs NoSQL và cấu trúc lưu trữ B-Tree (cập nhật tại chỗ theo page) vs LSM-Tree (WAL + MemTable + SSTable compaction).',
      en: 'SQL vs NoSQL workload fit alongside B-Tree (in-place page updates) vs LSM-Tree (WAL + MemTable + SSTable compaction) read/write paths.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Sổ cái ngân hàng, đặt vé, tồn kho, cần giao dịch ACID đa dòng',
          en: 'Financial ledgers, bookings, inventory needing ACID',
        },
        pattern: 'Relational SQL (Postgres / MySQL)',
        complexity: 'B-Tree + MVCC',
        why: {
          vi: 'Khóa ngoại, ràng buộc UNIQUE và transaction đảm bảo đúng đắn mà không phải tự viết khóa phân tán.',
          en: 'Constraints, foreign keys, and ACID transactions enforce invariants cleanly without brittle app-side locking.',
        },
      },
      {
        signal: {
          vi: 'Lưu tin nhắn chat, log, IoT time-series (>50k writes/s)',
          en: 'Chat history, logs, IoT time-series (>50k writes/s)',
        },
        pattern: 'Wide-Column (Cassandra / ScyllaDB)',
        complexity: 'LSM-Tree append-only',
        why: {
          vi: 'Ghi tuần tự vào WAL + MemTable cực nhanh, quét theo `(partition_key, time DESC)` rất hiệu quả.',
          en: 'Sequential WAL + MemTable writes absorb huge throughput with fast time-ordered partition scans.',
        },
      },
      {
        signal: {
          vi: 'Quy mô hàng trăm TB nhưng mẫu truy vấn cực rõ và ổn định',
          en: 'Massive scale with rigid, well-known access patterns',
        },
        pattern: 'DynamoDB / KV Partition + Sort Key',
        complexity: 'O(1) PK seek, no joins',
        why: {
          vi: 'Thiết kế ngược từ truy vấn với PK cardinality cao giúp phân tán tải đều và độ trễ ổn định.',
          en: 'Access-pattern-first key modeling with high-cardinality PKs yields predictable single-digit-ms latency.',
        },
      },
      {
        signal: {
          vi: 'Tìm quán ăn / tài xế trong bán kính R km quanh (lat, lng)',
          en: 'Nearby places or drivers within radius R of (lat, lng)',
        },
        pattern: 'Geohash / Quadtree / H3 + Haversine',
        complexity: '9-cell / 6-hex scan',
        why: {
          vi: 'Nén tọa độ 2D thành khóa 1D có thể đánh index, tránh quét toàn bảng trên cột `lat` và `lng` riêng lẻ.',
          en: 'Maps 2D coordinates to indexable 1D cells, avoiding expensive dual-range scans across millions of rows.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Mẫu Schema chuẩn + Composite Index (ESR) + Geohash 9 ô',
        en: 'Schema + Composite Index (ESR) + 9-Cell Geohash Template',
      },
      code: `-- 1. Relational Schema with bidirectional composite indexes & time-ordered BIGINT IDs
CREATE TABLE follows (
  follower_id BIGINT NOT NULL,
  followee_id BIGINT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followee_id)      -- "who do I follow?"
);
CREATE INDEX idx_follows_rev ON follows (followee_id, follower_id); -- "who follows me?"

-- 2. Composite Covering Index (Equality -> Sort/Range -> INCLUDE payload)
CREATE INDEX idx_orders_lookup
  ON orders (user_id, status, created_at DESC)
  INCLUDE (id, total_cents);  -- Index-Only Scan!

-- 3. DynamoDB Wide-Row / Item Collection Key Pattern
-- PK="CUST#u42"  SK="PROFILE"                     -> Profile
-- PK="CUST#u42"  SK="ORDER#2027-03-15T10:00#o99" -> Orders newest-first (ScanIndexForward=false)
-- GSI1PK="STATUS#PENDING#<0..9>"  GSI1SK="<ts>"  -> Write-sharded fulfillment queue

-- 4. Geohash nearby lookup (always query center + 8 adjacent neighbors!)
-- cells = [geohash(lat, lng, 6)] + neighbors(center)
-- SELECT id, name, lat, lng FROM businesses WHERE geohash_6 = ANY($1);`,
    },
    dryRun: {
      input: 'Query: Find top 20 coffee shops within 2 km of (10.7769, 106.7009) across 200M global places',
      steps: [
        {
          vi: 'Naive SQL `WHERE lat BETWEEN ... AND lng BETWEEN ...` quét giao của 2 index rất lớn → tốn hàng trăm ms đến vài giây dưới tải 25k QPS.',
          en: 'Naive SQL `WHERE lat BETWEEN ... AND lng BETWEEN ...` intersects huge index ranges → degrades to hundreds of ms under 25k QPS.',
        },
        {
          vi: 'Đổi `(lat, lng)` sang Geohash độ chính xác 6 (~1.2 × 0.6 km) và lấy thêm 8 ô lân cận để xử lý trọn vẹn các quán nằm sát đường biên ô.',
          en: 'Encode `(lat, lng)` to Geohash precision 6 (~1.2 × 0.6 km) and add its 8 adjacent neighbors to prevent border blind spots.',
        },
        {
          vi: 'Tra Redis cache `geohash_cell -> [business_ids]` cho cả 9 ô (đa số trúng cache vì hàng nghìn user ở trung tâm dùng chung đúng 9 khóa ô đó!).',
          en: 'Check Redis cache `geohash_cell -> [business_ids]` for all 9 cells (high hit rate because nearby users share the same discrete cell keys!).',
        },
        {
          vi: 'Với các ô miss, quét composite B-Tree index `(geohash_6, business_id)` trên Read Replica Postgres (chỉ vài chục ms hoặc <5 ms nhờ RAM warm).',
          en: 'On cell misses, query the compact `(geohash_6, business_id)` index on a Postgres Read Replica (~3.2 GB index fits easily in RAM).',
        },
        {
          vi: 'Gộp tập ứng viên, tính khoảng cách Haversine chính xác trong bộ nhớ app, lọc `<= 2 km`, sắp xếp và nạp chi tiết quán từ cache `businessId -> JSON`.',
          en: 'Merge candidates, compute exact Haversine distances in app memory, filter `<= 2 km`, sort, and hydrate details from `businessId -> JSON` cache.',
        },
      ],
      output: 'p99 < 25 ms nearby search across 200M businesses with >90% cache hit ratio',
    },
    pitfalls: [
      {
        vi: 'Chọn NoSQL ngay từ đầu cho bài toán tài chính/booking rồi tự viết lại giao dịch và khóa phân tán đầy lỗi ở tầng ứng dụng.',
        en: 'Picking NoSQL prematurely for ledgers or bookings and painfully re-implementing fragile transactions in application code.',
      },
      {
        vi: 'Đặt cột điều kiện khoảng (`created_at >= ?`) đứng TRƯỚC cột so sánh bằng (`status = ?`) trong composite index, làm mất khả năng quét liên tiếp.',
        en: 'Putting a range column (`created_at >= ?`) BEFORE an equality column (`status = ?`) in a composite index, shattering contiguous leaf scans.',
      },
      {
        vi: 'Tin rằng `REPEATABLE READ` (Snapshot Isolation) chặn được Write Skew — thực tế nó không chặn được nếu hai transaction sửa hai dòng khác nhau cùng vi phạm invariant.',
        en: 'Assuming Snapshot Isolation / Repeatable Read prevents Write Skew — concurrent transactions updating disjoint rows still break cross-row invariants.',
      },
      {
        vi: 'Dùng tọa độ số thực `(lat, lng)` làm key cache cho tìm kiếm lân cận (tỷ lệ cache hit gần bằng 0%) hoặc chỉ hỏi đúng 1 ô Geohash mà quên 8 ô viền.',
        en: 'Caching raw floating-point `(lat, lng)` (near-0% hit rate) or querying only a single Geohash cell without its 8 neighbors.',
      },
      {
        vi: 'Dùng UUIDv4 ngẫu nhiên làm Clustered PK trên bảng ghi liên tục, gây phân mảnh page B-Tree nặng và tụt IOPS (hãy dùng Snowflake 64-bit / UUIDv7).',
        en: 'Using random UUIDv4 as a clustered primary key on high-insert tables, triggering B-Tree page splits and write amplification (prefer Snowflake/UUIDv7).',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w3-btree-lsm',
        title: {
          vi: 'Bên trong Engine: B-Tree vs LSM-Tree & Composite Indexes',
          en: 'Under the Hood: B-Tree vs LSM-Tree & Composite Indexes',
        },
        explanation: {
          vi: 'Postgres và MySQL InnoDB lưu dữ liệu theo **B-Tree** gồm các trang cố định (4–16 KB) cập nhật tại chỗ: đọc/quét khoảng cực ổn định chỉ qua 3–4 bước nhảy page, nhưng ghi ngẫu nhiên tốn nhiều thao tác seek/page split. Ngược lại, Cassandra, ScyllaDB và RocksDB dùng **LSM-Tree**: mọi lệnh ghi nối đuôi tuần tự vào Write-Ahead Log và MemTable trên RAM (nhanh gấp hàng chục lần khi ghi ồ ạt), rồi flush thành các tệp SSTable bất biến được gộp nền (compaction). Hiểu hai cấu trúc này giải thích trực tiếp vì sao chat/time-series chuộng LSM còn OLTP chuộng B-Tree.',
          en: 'Postgres and MySQL InnoDB organize data in **B-Trees** of fixed 4–16 KB pages updated in place: reads and range scans hit a predictable 3–4 page hops, while random writes cause page splits and write amplification. By contrast, Cassandra, ScyllaDB, and RocksDB run **LSM-Trees**: writes append sequentially to a WAL and in-memory MemTable (huge write throughput), then flush into immutable SSTables merged by background compaction. This single distinction explains why chat/telemetry favors LSM while classic OLTP favors B-Trees.',
        },
        bullets: [
          {
            vi: 'B-Tree Composite Index tuân thủ **Leftmost Prefix**: index `(a, b, c)` phục vụ `a`, `(a, b)`, `(a, b, c)` nhưng vô dụng với query chỉ lọc `b` hoặc `c`.',
            en: 'Composite B-Trees follow **Leftmost Prefix**: `(a, b, c)` serves `a`, `(a, b)`, `(a, b, c)` but cannot seek efficiently on `b` or `c` alone.',
          },
          {
            vi: 'Quy tắc xếp cột tối ưu: Equality (`=`) trước → Sort/Range (`ORDER BY`, `>=`, `<`) sau → cột chỉ trả về đưa vào `INCLUDE` (Covering Index).',
            en: 'Column ordering rule: Equality (`=`) first → Sort/Range (`ORDER BY`, `>=`, `<`) next → extra projection columns in `INCLUDE` (Covering Index).',
          },
          {
            vi: 'Chi phí ẩn của LSM-Tree: compaction CPU/disk có thể gây spike tail latency, đọc miss quét nhiều SSTable (giảm nhờ Bloom filter), và tombstone từ thao tác DELETE làm chậm quét vùng.',
            en: 'LSM-Tree hidden taxes: background compaction I/O spikes, multi-SSTable read amplification (mitigated by Bloom filters), and DELETE tombstones slowing scans.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi index phụ tăng tốc đọc nhưng làm chậm MỌI lệnh ghi vì DB phải cập nhật tất cả các cây index — hãy chỉ đánh index khớp đúng truy vấn thật.',
          en: 'Every secondary index speeds up reads while slowing down EVERY write — index strictly for measured query paths.',
        },
        complexityTable: [
          {
            operation: 'B-Tree (Postgres/MySQL)',
            average: 'Read: 3–4 hops',
            worst: 'Random writes split pages',
            note: {
              vi: 'Đọc ổn định, update tại chỗ, OLTP',
              en: 'Predictable read p99, in-place updates, OLTP',
            },
          },
          {
            operation: 'LSM-Tree (Scylla/RocksDB)',
            average: 'Write: seq append',
            worst: 'Compaction + tombstones',
            note: {
              vi: 'Ghi cực nhanh, nén tốt, time-series/chat',
              en: 'Massive write throughput, great compression',
            },
          },
        ],
      },
      {
        id: 'sd-w3-isolation',
        title: {
          vi: 'Các mức cô lập Transaction (Isolation) & Bẫy Write Skew',
          en: 'Transaction Isolation Levels & the Write Skew Trap',
        },
        explanation: {
          vi: 'Hai transaction chạy song song có thể tạo ra 4 bất thường kinh điển: Dirty Read (đọc dữ liệu chưa commit), Non-Repeatable Read (đọc lại cùng dòng thấy giá trị mới), Phantom Read (truy vấn khoảng thấy dòng mới thêm/xóa), và Write Skew (hai transaction đọc chung điều kiện nhưng ghi hai dòng KHÁC nhau làm vỡ quy tắc toàn cục). Lưu ý rằng PostgreSQL mặc định là `READ COMMITTED`, còn MySQL InnoDB mặc định là `REPEATABLE READ` — không phải lúc nào cũng tự bảo vệ khỏi mất cập nhật hay Write Skew.',
          en: 'Concurrent transactions expose four classic anomalies: Dirty Reads (uncommitted data), Non-Repeatable Reads (a row changes mid-tx), Phantom Reads (new rows match a range query), and Write Skew (two transactions inspect the same premise and update DISJOINT rows, violating an invariant). Always remember defaults differ: PostgreSQL defaults to `READ COMMITTED`, while MySQL InnoDB defaults to `REPEATABLE READ` — and neither automatically guarantees zero anomalies under arbitrary logic.',
        },
        bullets: [
          {
            vi: 'Cập nhật số dư/tồn kho đơn giản: ưu tiên 1 câu SQL nguyên tử `UPDATE stock SET qty = qty - 1 WHERE sku = $1 AND qty >= 1` thay vì đọc lên app rồi ghi lại.',
            en: 'Simple balance/stock guards: prefer single atomic SQL `UPDATE stock SET qty = qty - 1 WHERE sku = $1 AND qty >= 1` over read-modify-write in app code.',
          },
          {
            vi: 'Chặn Write Skew / double-booking: dùng `UNIQUE`/exclusion constraint, khóa dòng cha (`SELECT ... FOR UPDATE`), hoặc bật `SERIALIZABLE` kèm vòng lặp retry khi gặp mã lỗi `40001`.',
            en: 'Prevent Write Skew / double-booking: enforce `UNIQUE`/exclusion constraints, lock a parent anchor row (`FOR UPDATE`), or run `SERIALIZABLE` with `40001` retries.',
          },
          {
            vi: 'Chặn deadlock khi khóa 2 tài khoản (`A -> B` vs `B -> A`): luôn khóa các ID theo thứ tự tăng dần (`min(A,B)` trước `max(A,B)`).',
            en: 'Eliminate pairwise deadlocks (`A -> B` vs `B -> A`): always acquire row locks in deterministic ascending ID order.',
          },
        ],
        keyInsight: {
          vi: 'MVCC giúp người đọc không chặn người ghi, nhưng hai người ghi đồng thời vẫn va chạm hoặc tạo Write Skew — luôn ép invariant ở tầng DB.',
          en: 'MVCC lets readers never block writers, yet concurrent writers still collide or trigger Write Skew — enforce critical invariants inside the DB.',
        },
      },
      {
        id: 'sd-w3-access-pattern',
        title: {
          vi: 'Mô hình hóa ngược từ mẫu truy cập (DynamoDB & Wide-Column)',
          en: 'Access-Pattern-First Key Design (DynamoDB & Wide-Column)',
        },
        explanation: {
          vi: 'Khác với SQL cho phép chuẩn hóa dữ liệu rồi thoải mái `JOIN` sau, cơ sở dữ liệu Key-Value và Wide-Column bắt bạn **liệt kê mọi câu truy vấn ngay từ đầu**. Khóa phân vùng (Partition Key `PK`) quyết định dữ liệu nằm trên máy chủ nào nên bắt buộc phải có độ phân tán cao (high cardinality); khóa sắp xếp (Sort Key `SK`) xếp dữ liệu liên tiếp bên trong cùng phân vùng để phục vụ quét tiền tố và thứ tự thời gian trong đúng 1 network hop.',
          en: 'Unlike SQL — where you normalize tables first and invent joins later — Key-Value and Wide-Column stores demand **listing every access pattern upfront**. The Partition Key (`PK`) decides which physical shard stores the row and must carry high cardinality to prevent hot partitions; the Sort Key (`SK`) orders rows contiguously inside that partition for single-hop prefix and chronological scans.',
        },
        bullets: [
          {
            vi: 'Tránh PK cardinality thấp như `status = PENDING` hoặc `country = US` vì 100% tải ghi sẽ đè nát đúng 1 shard (write sharding `<0..9>` giúp dàn đều tải).',
            en: 'Avoid low-cardinality PKs like `status = PENDING` that hammer a single shard; append random shard suffixes (`0..9`) to fan out hot writes.',
          },
          {
            vi: 'Bài học thực chiến từ Discord: thêm time `bucket` (vd 10 ngày) vào partition key `((channel_id, bucket), message_id)` để không một kênh chat nào tạo phân vùng phình vô hạn.',
            en: 'Discord’s production lesson: compound the partition key with a time bucket `((channel_id, bucket), message_id)` so active channels never grow unbounded partitions.',
          },
          {
            vi: 'Nhớ chi phí nhân bản dữ liệu & eventual consistency của GSI: mỗi thay đổi ở bảng gốc đồng bộ bất đồng bộ sang GSI.',
            en: 'Remember GSI trade-offs: extra write/storage amplification plus eventual consistency lag relative to the base table.',
          },
        ],
        keyInsight: {
          vi: 'Trong hệ thống NoSQL, "Partition Key chọn sai là phải migrate lại cả cụm" — hãy luôn kiểm tra độ phân tán (skew) trên cả kênh/user VIP.',
          en: 'In NoSQL, a bad Partition Key forces painful migrations — always stress-test your key design against viral/celebrity skew.',
        },
      },
      {
        id: 'sd-w3-geo',
        title: {
          vi: 'Chỉ mục không gian (Geospatial): Geohash vs Quadtree vs H3',
          en: 'Geospatial Indexing: Geohash vs Quadtree vs H3',
        },
        explanation: {
          vi: 'Các ứng dụng bản đồ và gọi xe (Yelp, Grab, Uber) đều cần tìm thực thể gần tọa độ `(lat, lng)`. Hai giải pháp kinh điển nhất là **Geohash** (nén 2D thành chuỗi Base32 dùng trực tiếp được trên SQL/Redis/DynamoDB) và **Quadtree** (cây bộ nhớ tự chia nhỏ các ô đông dân như quận trung tâm). Với bài toán có mật độ điểm thay đổi chậm (Yelp — 200M quán ăn), cả hai đều vừa gọn trên RAM; với tài xế di chuyển cập nhật mỗi 4 giây (Uber), Geohash/H3/Redis GEO vượt trội nhờ chi phí cập nhật O(1) không phải tái cân bằng cây.',
          en: 'Location apps (Yelp, Uber, DoorDash) need fast radius queries around `(lat, lng)`. The two classic foundations are **Geohash** (folds 2D into a Base32 string that works natively inside SQL/Redis/DynamoDB) and **Quadtree** (in-memory tree subdividing dense downtown cells automatically). For static places (Yelp — 200M POIs), both fit comfortably in RAM; for moving drivers pinging every 4 seconds (Uber), static-grid Geohash/H3/Redis GEO wins via O(1) cell updates without tree rebalancing locks.',
        },
        bullets: [
          {
            vi: 'Luôn truy vấn ô trung tâm + các ô lân cận (9 ô cho Geohash hình chữ nhật, 6 ô cho H3 lục giác) để không bỏ sót quán cách 20m bên kia vạch biên.',
            en: 'Always query center + neighbor cells (9 for rectangular Geohash, 6 for hexagonal H3) so points just across a grid edge are never missed.',
          },
          {
            vi: 'Chọn độ dài tiền tố Geohash động theo bán kính tìm kiếm: 500 m → len 6 (~1.2×0.6 km), 5 km → len 5 (~4.9×4.9 km), 20 km → len 4.',
            en: 'Pick Geohash precision dynamically from search radius: 500 m → len 6, 5 km → len 5, 20 km → len 4.',
          },
          {
            vi: 'Tách 2 tầng cache cho Yelp: `geohash_cell -> [business_ids]` và `business_id -> detail_json` để sửa giờ mở cửa 1 quán không xóa cache cả khu phố.',
            en: 'Split caches for Yelp: `geohash_cell -> [business_ids]` and `business_id -> detail_json` so editing one shop never invalidates the whole neighborhood.',
          },
        ],
        keyInsight: {
          vi: 'Static POIs (Yelp) → Read-replica Geohash / Quadtree + 2-tier cache. Moving objects (Uber) → H3 / Geohash in Redis / volatile in-memory shards.',
          en: 'Static POIs (Yelp) → Geohash/Quadtree on read replicas + 2-tier cache. Moving vehicles (Uber) → H3/Geohash in volatile in-memory shards.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w3-q1',
        quote: {
          vi: 'Discord kể lại hành trình mở rộng lên hàng nghìn tỷ tin nhắn: chuyển từ 177 node Cassandra sang 72 node ScyllaDB (C++, không còn JVM GC pauses) giảm p99 đọc từ 40–125 ms xuống ~15 ms, đồng thời đặt tầng Rust data services phía trước để gộp request trùng (request coalescing) trên các kênh chat quá nóng.',
          en: 'Discord’s engineering case study on storing trillions of messages highlights two lessons: migrating from 177 Cassandra nodes to 72 ScyllaDB nodes eliminated JVM GC pauses (dropping p99 reads from 40–125 ms to ~15 ms), while a Rust data-services layer coalesced concurrent reads to shield hot partitions upstream.',
        },
        takeaway: {
          vi: 'Khi kênh/partition quá nóng, đổi DB nhanh hơn thôi chưa đủ — bạn cần thêm tầng request coalescing / caching phía trước DB.',
          en: 'A faster database alone cannot stop hot partitions — pair it with upstream request coalescing and caching.',
        },
        sourceName: 'Discord Engineering',
        articleTitle: 'How Discord Stores Trillions of Messages',
        url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages',
        resourceId: 'sd-discord-messages',
      },
      {
        id: 'sd-w3-q2',
        quote: {
          vi: 'Use The Index, Luke giải thích vì sao thứ tự cột trong composite B-Tree index quyết định tốc độ: DB sắp xếp nút lá từ trái sang phải theo đúng thứ tự định nghĩa, nên bỏ qua cột đầu tiên (leftmost prefix) khiến cây mất khả năng seek trực tiếp.',
          en: 'Use The Index, Luke demonstrates that composite B-Tree leaf nodes are ordered lexicographically from the leftmost column onward — skipping the leading column disables contiguous tree seeks and forces broad scans.',
        },
        takeaway: {
          vi: 'Luôn kiểm tra mệnh đề `WHERE` và `ORDER BY` của truy vấn thật trước khi chốt thứ tự cột index.',
          en: 'Always verify the actual `WHERE` and `ORDER BY` clauses before picking composite index column order.',
        },
        sourceName: 'Use The Index, Luke',
        articleTitle: 'Concatenated / Composite Indexes Explained',
        url: 'https://use-the-index-luke.com/',
        resourceId: 'sd-use-the-index',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w3-mq1',
        question: {
          vi: 'Với composite index `(user_id, created_at, status)`, truy vấn `WHERE user_id = 5 AND status = "PAID"` có tận dụng tốt cả 3 cột không?',
          en: 'With composite index `(user_id, created_at, status)`, does `WHERE user_id = 5 AND status = "PAID"` seek cleanly across all three columns?',
        },
        answer: {
          vi: 'Không! Nó chỉ seek được bằng `user_id = 5`, sau đó phải quét lọc mọi `status` vì thiếu cột giữa `created_at`. Đổi thứ tự thành `(user_id, status, created_at)` để tận dụng trọn vẹn cột bằng trước.',
          en: 'No — it seeks only on `user_id = 5`, then scans/filters all timestamps because `created_at` sits in the middle. Reorder to `(user_id, status, created_at)` (equality before range).',
        },
      },
      {
        id: 'sd-w3-mq2',
        question: {
          vi: 'Tại sao Yelp không nên cache kết quả tìm kiếm bằng key `(lat, lng, radius)` nguyên bản?',
          en: 'Why should Yelp avoid caching nearby search results under raw `(lat, lng, radius)` keys?',
        },
        answer: {
          vi: 'Số thực GPS có độ chính xác vô hạn: hai người đứng cách nhau 5 mét vẫn ra 2 key khác nhau, khiến tỷ lệ cache hit gần 0%. Phải lượng tử hóa tọa độ về ô Geohash rồi cache theo cell ID.',
          en: 'Floating-point GPS coords differ for users standing 5 meters apart, driving cache hit rate near 0%. Quantize coordinates into discrete Geohash cells first.',
        },
      },
      {
        id: 'sd-w3-mq3',
        question: {
          vi: 'Cho 1 ví dụ ngắn về Write Skew mà Snapshot Isolation / Repeatable Read không tự chặn được.',
          en: 'Give a brief example of Write Skew that Snapshot Isolation / Repeatable Read fails to prevent.',
        },
        answer: {
          vi: 'Quy tắc "luôn còn ít nhất 1 bác sĩ trực". Hiện có Alice và Bob (tổng = 2). Cả hai transaction cùng đọc thấy `count = 2`, rồi T1 đặt Alice nghỉ và T2 đặt Bob nghỉ (2 dòng khác nhau) — cả hai cùng commit và còn 0 bác sĩ trực!',
          en: 'Rule: "at least 1 doctor stays on call." Both Alice and Bob are on call (count=2). Both transactions read count=2 simultaneously; T1 updates Alice off-call and T2 updates Bob off-call (disjoint rows) — both commit, leaving 0 doctors!',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w3-sql-vs-nosql',
      day: 0,
      title: 'SQL vs NoSQL selection',
      difficulty: 'Easy',
      pattern: 'Storage Engine Selection Matrix',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://dataintensive.net/',
      referenceSource: 'Designing Data-Intensive Applications (DDIA)',
      prompt: {
        vi: 'Chọn họ cơ sở dữ liệu chính phù hợp nhất (SQL quan hệ, Document, Key-Value, Wide-Column, Graph, hoặc Search Index) cho 6 bài toán: (1) sổ cái chuyển tiền ngân hàng, (2) giỏ hàng phiên làm việc, (3) ghi cảm biến IoT theo thời gian, (4) danh mục sản phẩm thuộc tính thay đổi, (5) tìm kiếm sản phẩm toàn văn, và (6) gợi ý bạn của bạn mạng xã hội.',
        en: 'Choose the right primary database family (Relational SQL, Document, Key-Value, Wide-Column, Graph, or Search Index) for six workloads: (1) bank ledger transfers, (2) shopping cart sessions, (3) IoT time-series sensor writes, (4) product catalog with varying attributes, (5) full-text product search, and (6) social friend-of-friend recommendations.',
      },
      functionalRequirements: [
        {
          vi: 'Ghép đúng từng tải công việc với họ lưu trữ khớp mẫu truy vấn chủ đạo, yêu cầu nhất quán và quy mô.',
          en: 'Match each workload to the storage family that fits its dominant query/access pattern, consistency requirement, and scale.',
        },
        {
          vi: 'Mặc định chọn SQL quan hệ (Postgres/MySQL) trừ khi có yêu cầu cụ thể buộc dùng kho chuyên biệt.',
          en: 'Default to Relational SQL (Postgres/MySQL) unless a concrete requirement forces a specialized store.',
        },
        {
          vi: 'Giải thích vì sao polyglot persistence kết hợp nhiều kho thay vì ép 1 DB gánh mọi thứ.',
          en: 'Explain why polyglot persistence combines stores rather than forcing one DB to do everything.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Bắt buộc giao dịch ACID mạnh cho sổ cái tài chính và cập nhật tồn kho.',
          en: 'Strong ACID transactions mandatory for financial ledgers and inventory updates.',
        },
        {
          vi: 'Thông lượng ghi lớn & đọc theo khóa phân vùng ổn định ưu tiên Wide-Column / LSM.',
          en: 'High write throughput & predictable partition-key reads favor Wide-Column / LSM engines.',
        },
        {
          vi: 'Tránh vội vàng chọn NoSQL vì "quy mô" khi 1 máy SQL đánh index tốt đã gánh được 5k+ QPS.',
          en: 'Avoid prematurely picking NoSQL for "scale" when a single well-indexed SQL instance handles 5k+ QPS.',
        },
      ],
      estimation: {
        vi: 'Mốc tham khảo: Postgres 1 node ≈ <5 TB & <10k OLTP QPS (cao hơn khi thêm read replica). Wide-column (Cassandra/ScyllaDB) ≈ hàng chục nghìn tới hàng triệu writes/s theo chiều ngang. Redis KV ≈ 100k+ ops/s dưới ms. Elasticsearch ≈ inverted index toàn văn qua hàng tỷ tài liệu.',
        en: 'Rule-of-thumb sweet spots: Postgres single node ≈ <5 TB & <10k OLTP QPS (or more with replicas). Wide-column (Cassandra/ScyllaDB) ≈ tens of thousands to millions writes/s horizontally. Redis KV ≈ 100k+ ops/s sub-ms. Elasticsearch ≈ full-text inverted index across billions of docs.',
      },
      coreEntities: [
        'Relational SQL (Postgres/MySQL): ACID, joins, ad-hoc queries, strict schema',
        'Key-Value / Document (DynamoDB/MongoDB): fast PK/prefix lookups, flexible schema',
        'Wide-Column (Cassandra/ScyllaDB): append-heavy time-ordered partition scans at massive write scale',
        'Search Index (Elasticsearch/OpenSearch): inverted index, fuzzy/faceted full-text search',
      ],
      apiSketch: `// Decision Matrix
Bank Ledger / Bookings   -> SQL (Postgres)         [ACID, constraints, exact joins]
Shopping Cart / Session  -> KV / Redis / DynamoDB  [O(1) lookup by userId, TTL]
Chat / IoT Time-Series   -> Wide-Column (ScyllaDB) [Huge write QPS, partition+time sort]
Flexible Product Catalog -> Document / Postgres JSONB [Evolving nested attributes]
Full-Text Faceted Search -> Search Index (OpenSearch) [Tokenized inverted index]
Deep Graph Traversals    -> Graph DB (Neo4j)       [Multi-hop friend-of-friend]`,
      highLevelDesign: [
        {
          vi: 'Bắt đầu từ mẫu truy cập và đảm bảo nhất quán — KHÔNG chọn theo trào lưu công nghệ.',
          en: 'Start with access patterns and consistency guarantees — NOT database hype.',
        },
        {
          vi: 'Tự hỏi: có cần ACID đa dòng hoặc join linh hoạt không? → Bắt đầu với SQL.',
          en: 'Ask: Do I need multi-row ACID transactions or complex ad-hoc joins? → Start with SQL.',
        },
        {
          vi: 'Tự hỏi: ghi cực lớn (>50k/s) hay tra khóa đơn giản hàng trăm TB có mẫu truy vấn cố định? → Cân nhắc KV / Wide-Column.',
          en: 'Ask: Do I have extreme write throughput (>50k/s) or multi-TB simple key lookups with known access patterns? → Consider KV / Wide-Column.',
        },
        {
          vi: 'Giữ 1 kho làm "nguồn sự thật duy nhất" (system of record) và đồng bộ các kho phụ (Search, Analytics, Cache) bất đồng bộ qua CDC/queue.',
          en: 'Keep one primary "system of record" and sync derived stores (Search Index, Analytics, Cache) asynchronously via CDC/queues.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Khi nào PostgreSQL kèm `JSONB` tốt hơn hẳn MongoDB?',
            en: 'When is PostgreSQL with `JSONB` a better choice than MongoDB?',
          },
          answer: {
            vi: 'Khi 80% dữ liệu mang tính quan hệ (users, orders, payments cần khóa ngoại và ACID) và chỉ 20% có thuộc tính biến thiên (như thông số sản phẩm hoặc metadata webhook). `JSONB` kèm GIN index của Postgres cho truy vấn nhanh mà không phát sinh thêm 1 hệ DB phải vận hành, sao lưu và đồng bộ. Chọn MongoDB/DynamoDB khi sharding ngang hàng trăm TB hoặc mở rộng độc lập từng document là động lực chính.',
            en: 'When 80% of your data is relational (users, orders, payments requiring foreign keys and ACID transactions) and only 20% has variable attributes (e.g., product specs or webhook metadata). Postgres `JSONB` with GIN indexes supports fast querying on flexible fields without introducing a second database to operate, back up, and keep consistent. Pick MongoDB/DynamoDB when horizontal sharding across hundreds of TB or independent document scaling is the primary driver.',
          },
        },
        {
          question: {
            vi: 'Tại sao không nên dùng Elasticsearch/OpenSearch làm cơ sở dữ liệu nguồn sự thật chính?',
            en: 'Why shouldn’t you use Elasticsearch/OpenSearch as your primary source-of-truth database?',
          },
          answer: {
            vi: 'Search engine ưu tiên inverted index đọc nhanh và làm mới gần thời gian thực (trễ ~1 s) hơn là tính bền vững ACID nghiêm ngặt và cô lập cập nhật. Hãy coi Elasticsearch là chỉ mục phụ có thể xây dựng lại từ Postgres/Kafka — nếu hỏng index hoặc đổi mapping, chỉ cần phát lại dữ liệu từ nguồn chính.',
            en: 'Search engines prioritize fast inverted-index reads and near-real-time refresh (~1 s visibility delay) over strict ACID durability and update isolation. Treat Elasticsearch as a rebuildable secondary index fed from Postgres/Kafka — if an index corrupts or mappings need changing, replay from the source of truth.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-nosql-kv', 'bb-wide-column', 'bb-search-index'],
      hint: {
        vi: 'Mặc định dùng SQL trước. Chỉ chạm tới KV, Wide-Column hay Search khi tải ghi lớn, tài liệu biến thiên hoặc truy vấn toàn văn đòi hỏi rõ ràng.',
        en: 'Default to SQL first. Only reach for KV, Wide-Column, or Search when concrete write scale, flexible docs, or inverted-index queries demand it.',
      },
      edgeCases: [
        {
          vi: 'Chọn NoSQL cho ứng dụng tài chính/booking rồi vô tình tự viết lại khóa phân tán và join mong manh ở app',
          en: 'Picking NoSQL for a financial/booking app and accidentally reinventing fragile distributed locks and joins in app code',
        },
        {
          vi: 'Dùng `LIKE "%keyword%"` quét toàn bảng trên SQL thay vì bổ sung Search Index',
          en: 'Using `LIKE "%keyword%"` full-table scans on SQL instead of adding a search index',
        },
        {
          vi: 'Ghi kép trực tiếp vào Postgres + Elasticsearch trong code app thiếu CDC/outbox gây lệch dữ liệu vĩnh viễn',
          en: 'Writing dual updates to Postgres + Elasticsearch directly in app code without CDC/outbox, causing permanent drift',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w3-instagram-schema',
      day: 1,
      title: 'Schema design: Instagram users/posts/follows',
      difficulty: 'Easy',
      pattern: 'Normalized Relational Schema + Denormalized Counters',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://www.postgresql.org/docs/current/indexes.html',
      referenceSource: 'PostgreSQL Official Docs',
      prompt: {
        vi: 'Thiết kế schema quan hệ chuẩn hóa (bảng, PK, FK, composite index) cho lõi Instagram: người dùng, bài đăng ảnh (carousel nhiều ảnh), quan hệ theo dõi, lượt thích và bình luận. Chỉ ra chỗ nên phi chuẩn hóa có kiểm soát (`like_count`, `follower_count`).',
        en: 'Design a normalized relational schema (tables, PKs, FKs, composite indexes) for Instagram’s core features: users, photo posts (multi-image carousel), follow relationships, likes, and comments. Show where controlled denormalization (`like_count`, `follower_count`) pays off.',
      },
      functionalRequirements: [
        {
          vi: 'Hỗ trợ trang cá nhân tra cứu nhanh theo cả `username` và `user_id`.',
          en: 'Support user profiles with fast lookup by `username` and `user_id`.',
        },
        {
          vi: 'Hỗ trợ bài đăng nhiều ảnh theo thứ tự carousel, lấy ngược thời gian theo từng user.',
          en: 'Support multi-photo posts ordered by carousel position, fetched chronologically per user.',
        },
        {
          vi: 'Hỗ trợ truy vấn đồ thị theo dõi cả hai chiều: "tôi đang theo dõi ai?" VÀ "ai đang theo dõi tôi?".',
          en: 'Support follow/unfollow graph queries: "who do I follow?" AND "who follows me?" quickly.',
        },
        {
          vi: 'Hỗ trợ thích bài (tối đa 1 like mỗi user/bài) và bình luận phân trang theo bài.',
          en: 'Support likes (at most one like per user per post) and paginated comments per post.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không trùng lượt thích hoặc cạnh theo dõi nhờ ràng buộc primary/unique tại DB.',
          en: 'Zero duplicate likes or duplicate follow edges enforced by database primary/unique constraints.',
        },
        {
          vi: 'Độ trễ mở profile < 20 ms mà không phải chạy `COUNT(*)` qua hàng triệu dòng follower.',
          en: 'Profile view latency < 20 ms without running `COUNT(*)` over millions of follower rows.',
        },
        {
          vi: 'Dùng Snowflake/BIGINT ID 64-bit (có thứ tự thời gian) thay UUIDv4 ngẫu nhiên để giữ cục bộ chèn B-tree.',
          en: 'Use 64-bit Snowflake/BIGINT IDs (time-sortable) instead of random UUIDv4 to preserve B-tree insert locality.',
        },
      ],
      estimation: {
        vi: '500M users, 50B posts, ~200B cạnh follow (~24 B/dòng có index ≈ 4.8 TB + index). Một người nổi tiếng có 100M followers sẽ làm `SELECT COUNT(*) FROM follows WHERE followee_id = ?` mất nhiều giây nếu không có cột đếm phi chuẩn hóa!',
        en: '500M users, 50B posts, ~200B follow edges (~24 B/row indexed ≈ 4.8 TB + indexes). A celebrity with 100M followers makes `SELECT COUNT(*) FROM follows WHERE followee_id = ?` take seconds without a denormalized counter column!',
      },
      coreEntities: [
        'users (id PK, username UNIQUE, bio, follower_count, following_count, created_at)',
        'posts (id PK, user_id FK, caption, like_count, comment_count, created_at)',
        'post_media (id PK, post_id FK, s3_url, position)',
        'follows (follower_id, followee_id, created_at) PK(follower_id, followee_id)',
        'likes (post_id, user_id, created_at) PK(post_id, user_id)',
      ],
      apiSketch: `CREATE TABLE follows (
  follower_id BIGINT NOT NULL REFERENCES users(id),
  followee_id BIGINT NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followee_id)   -- fast "who do I follow?"
);
-- Reverse lookup index for "who follows me?"
CREATE INDEX idx_follows_followee ON follows (followee_id, follower_id);

CREATE TABLE posts (
  id            BIGINT PRIMARY KEY,        -- time-ordered Snowflake ID
  user_id       BIGINT NOT NULL REFERENCES users(id),
  caption       TEXT,
  like_count    INT NOT NULL DEFAULT 0,    -- denormalized counter
  comment_count INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_posts_user_created ON posts (user_id, created_at DESC, id DESC);`,
      highLevelDesign: [
        {
          vi: 'Chuẩn hóa sạch các thực thể trước để thao tác sửa (vd đổi username hay avatar) chỉ chạm đúng 1 dòng.',
          en: 'Normalize entities cleanly first so updates (e.g., changing a username or avatar) happen in exactly one row.',
        },
        {
          vi: 'Dùng khóa chính tổng hợp `(follower_id, followee_id)` và `(post_id, user_id)` vừa đảm bảo duy nhất vừa đánh index chiều thuận.',
          en: 'Use composite primary keys `(follower_id, followee_id)` and `(post_id, user_id)` to both guarantee uniqueness and index the forward lookup.',
        },
        {
          vi: 'Thêm secondary index đảo chiều `(followee_id, follower_id)` để tra cứu đồ thị hai chiều tốc độ cao.',
          en: 'Add secondary covering/reverse index `(followee_id, follower_id)` to support bidirectional graph lookups efficiently.',
        },
        {
          vi: 'Phi chuẩn hóa các bộ đếm nóng (`like_count`, `follower_count`) lên bảng cha và cập nhật theo lô bất đồng bộ cho bài viral/người nổi tiếng.',
          en: 'Denormalize hot aggregate counts (`like_count`, `follower_count`) onto parent rows and update asynchronously/in batches for celebrity hotspots.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao tránh UUIDv4 ngẫu nhiên làm clustered PK trên bảng ghi lớn của PostgreSQL/MySQL?',
            en: 'Why avoid random UUIDv4 as a PostgreSQL/MySQL clustered primary key on high-insert tables?',
          },
          answer: {
            vi: 'UUIDv4 ngẫu nhiên chèn rải rác vào mọi leaf page của B-tree gây vỡ trang (page split), thrashing cache và khuếch đại ghi (MySQL InnoDB chịu nặng hơn vì mọi secondary index đều nhúng PK). Snowflake ID 64-bit có thứ tự thời gian (hoặc UUIDv7) hầu như chỉ nối vào trang lá bên phải cùng, giữ trang nóng trong RAM mà vẫn duy nhất toàn cục.',
            en: 'Random UUIDv4 keys insert into arbitrary leaf pages across the entire B-tree, causing massive page splits, cache thrashing, and write amplification (MySQL InnoDB suffers dramatically because secondary indexes also store the PK). Time-ordered 64-bit Snowflake IDs (or UUIDv7) append mostly at the rightmost leaf page, keeping working-set index pages hot in RAM while staying globally unique.',
          },
        },
        {
          question: {
            vi: 'Xử lý cập nhật `like_count` ra sao khi 1 bài của người nổi tiếng nhận 10,000 like/giây?',
            en: 'How do you handle `like_count` updates when a celebrity post gets 10,000 likes/sec?',
          },
          answer: {
            vi: 'Một câu `UPDATE posts SET like_count = like_count + 1 WHERE id = ?` khóa nối tiếp mọi transaction trên đúng 1 dòng — thông lượng tụt còn vài trăm/s. Cách sửa: ghi like thô `(post_id, user_id)` vào shard/queue, cộng dồn delta trong Redis hoặc stream processor, rồi xả `like_count = like_count + delta` về bảng `posts` mỗi 1–5 giây.',
            en: 'A single `UPDATE posts SET like_count = like_count + 1 WHERE id = ?` serializes every concurrent transaction on one row lock — throughput collapses to a few hundred/sec. Fix: write raw `(post_id, user_id)` likes to sharded storage/queue, aggregate deltas in Redis or a stream processor, and flush `like_count = like_count + delta` to the `posts` row every 1–5 seconds.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-object-storage', 'bb-cache-redis'],
      hint: {
        vi: 'Luôn tạo composite index khớp CẢ HAI chiều truy vấn (vd bảng `follows` cần cả `(follower_id, followee_id)` lẫn `(followee_id, follower_id)`).',
        en: 'Always match composite indexes to BOTH query directions (e.g. `follows` needs both `(follower_id, followee_id)` and `(followee_id, follower_id)`).',
      },
      edgeCases: [
        {
          vi: 'Lưu nhị phân ảnh thô trực tiếp trong bảng `posts` thay vì lưu URL trỏ sang Object Storage',
          en: 'Storing raw image binaries in the `posts` table instead of URLs pointing to Object Storage',
        },
        {
          vi: 'Quên index đảo chiều trên `follows` gây quét toàn bảng khi mở danh sách người theo dõi',
          en: 'Forgetting reverse index on `follows`, causing full-table scans when loading a user’s followers list',
        },
        {
          vi: 'Chạy `COUNT(*)` trực tiếp trên hồ sơ người nổi tiếng thay vì đọc cột đếm phi chuẩn hóa',
          en: 'Running live `COUNT(*)` queries on celebrity profiles instead of reading denormalized counters',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w3-indexes-btree-lsm',
      day: 2,
      title: 'Indexes: B-tree vs LSM, composite indexes',
      difficulty: 'Medium',
      pattern: 'Storage Engine & Index Access Path',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://use-the-index-luke.com/',
      referenceSource: 'Use The Index, Luke',
      prompt: {
        vi: 'So sánh cách B-Tree (Postgres/MySQL InnoDB) và LSM-Tree (RocksDB/Cassandra/ScyllaDB) xử lý ghi, đọc, quét khoảng và khuếch đại dung lượng. Sau đó thiết kế thứ tự cột composite index tối ưu cho truy vấn: `SELECT id, status FROM orders WHERE user_id = ? AND status = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 20`.',
        en: 'Compare how B-Trees (Postgres/MySQL InnoDB) and LSM-Trees (RocksDB/Cassandra/ScyllaDB) handle writes, reads, range scans, and space amplification. Then design the optimal composite index column order for: `SELECT id, status FROM orders WHERE user_id = ? AND status = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 20`.',
      },
      functionalRequirements: [
        {
          vi: 'Lần đường ghi và đường đọc điểm trong cả B-Tree (cập nhật page tại chỗ) và LSM-Tree (MemTable + WAL + SSTable compaction).',
          en: 'Trace a write and a point-read path in both a B-Tree (in-place page update) and an LSM-Tree (MemTable + WAL + SSTable compaction).',
        },
        {
          vi: 'Áp dụng quy tắc Equality-Sort-Range (ESR) / Leftmost Prefix để xếp cột trong composite index.',
          en: 'Apply the Equality-Sort-Range (ESR) / Leftmost Prefix rule to order columns in a composite index.',
        },
        {
          vi: 'Giải thích covering index (index-only scan) và thời điểm dư thừa index làm hại tốc độ ghi.',
          en: 'Explain covering indexes (index-only scans) and when extra indexes hurt write throughput.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Giảm tối đa disk seek và đọc page cho tải OLTP thiên đọc so với tải ghi nối đuôi.',
          en: 'Minimize disk seeks and page reads for OLTP read-heavy vs append-heavy write workloads.',
        },
        {
          vi: 'Tính tới gai I/O compaction của LSM và RAM cho Bloom filter khi định cỡ wide-column DB.',
          en: 'Account for LSM compaction I/O spikes and Bloom-filter memory cost when sizing wide-column databases.',
        },
        {
          vi: 'Cân bằng tăng tốc đọc với khuếch đại ghi (mỗi index phụ đều phải cập nhật ở mọi lệnh insert/update).',
          en: 'Balance read speedup against write amplification (every secondary index must be updated on every insert/update).',
        },
      ],
      estimation: {
        vi: 'Chiều cao B-Tree cho 100M dòng (fanout ~500 khóa/page): log_500(100M) ≈ 3–4 bước nhảy page (root/branch nằm trong RAM → ~1 lần đọc SSD). Ghi LSM-Tree: nối tuần tự vào WAL + RAM MemTable ≈ nhanh hơn ghi ngẫu nhiên B-Tree 10×–100×, nhưng đọc điểm miss phải kiểm tra nhiều tầng SSTable (Bloom filter bỏ qua ~99% miss).',
        en: 'B-Tree height for 100M rows (fanout ~500 keys/page): log_500(100M) ≈ 3–4 disk page hops (root/branch cached in RAM → ~1 SSD read). LSM-Tree write: sequential append to WAL + RAM MemTable ≈ 10×–100× faster write throughput than random B-Tree page updates, but point reads may check MemTable + several SSTable levels (Bloom filters skip ~99% of misses).',
      },
      coreEntities: [
        'B-Tree (4–16 KB fixed pages, balanced tree, in-place updates, fast predictable reads)',
        'LSM-Tree (append-only WAL + sorted RAM MemTable -> immutable SSTables -> background compaction)',
        'Composite Index `(colA, colB, colC)` sorted lexicographically (leftmost prefix rule)',
      ],
      apiSketch: `// Query to optimize:
SELECT id, status FROM orders
WHERE user_id = $1 AND status = $2 AND created_at >= $3
ORDER BY created_at DESC
LIMIT 20;

// Optimal Composite Covering Index (Equality first, then Range/Sort, INCLUDE payload):
CREATE INDEX idx_orders_user_status_created
  ON orders (user_id, status, created_at DESC)
  INCLUDE (id);   -- PostgreSQL covering index -> Index-Only Scan!

// Queries that USE this index (leftmost prefix):
//   WHERE user_id = ?
//   WHERE user_id = ? AND status = ?
//   WHERE user_id = ? AND status = ? AND created_at >= ?
// Query that FAILS to seek efficiently:
//   WHERE status = ? AND created_at >= ?  (skips leftmost column user_id!)`,
      highLevelDesign: [
        {
          vi: 'Chọn B-Tree cho OLTP thiên đọc, độ trễ đuôi dễ đoán và cập nhật tại chỗ thường xuyên (Postgres, MySQL).',
          en: 'Choose B-Tree for read-heavy OLTP, predictable tail latency, and frequent in-place updates (Postgres, MySQL).',
        },
        {
          vi: 'Chọn LSM-Tree cho nạp dữ liệu ghi tuần tự khổng lồ (log, lịch sử chat, metrics, IoT).',
          en: 'Choose LSM-Tree for massive sequential write ingestion (logs, chat history, metrics, IoT) where writes dominate reads.',
        },
        {
          vi: 'Xếp cột composite index với cột so sánh bằng (`user_id, status`) trước, rồi mới tới khoảng/sắp xếp (`created_at DESC`).',
          en: 'Order composite index columns with Equality columns first (`user_id, status`), then Range/Sort (`created_at DESC`).',
        },
        {
          vi: 'Dùng `INCLUDE` (covering index) trên truy vấn nóng nhất để DB trả thẳng từ nút lá mà không phải nhảy vào heap ngẫu nhiên.',
          en: 'Use `INCLUDE` (covering index) on hottest queries so Postgres/MySQL answer directly from leaf pages without random heap lookups.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao đặt cột khoảng (range) ĐỨNG TRƯỚC cột so sánh bằng (equality) lại phá hỏng hiệu quả composite index?',
            en: 'Why does placing a range column BEFORE an equality column break composite index efficiency?',
          },
          answer: {
            vi: 'Nút lá B-Tree sắp xếp theo từ điển `(user_id, created_at, status)`. Một khi `created_at >= $3` khớp dải thời gian rộng, các dòng `status = PAID` bị rải rác khắp mọi mốc thời gian — engine không còn nhảy liên tiếp được mà phải quét lọc toàn bộ dải. Xếp cột bằng (`user_id, status`) trước thu hẹp đúng 1 lát lá liên tiếp đã xếp sẵn theo `created_at DESC`.',
            en: 'B-Tree leaf nodes are sorted lexicographically `(user_id, created_at, status)`. Once `created_at >= $3` matches a wide range of timestamps, `status = PAID` entries are scattered across every matching timestamp bucket — the engine can no longer seek contiguously and must scan and filter every row in the time range. Putting equality columns (`user_id, status`) first narrows the scan to one contiguous leaf slice ordered by `created_at DESC`.',
          },
        },
        {
          question: {
            vi: 'Các chi phí ẩn của LSM-Tree trong vận hành production là gì?',
            en: 'What are the hidden costs of LSM-Trees in production?',
          },
          answer: {
            vi: 'Ba chi phí điển hình: (1) CPU/disk spike do compaction nền có thể làm nghẽn đọc/ghi tiền cảnh (gai tail latency), (2) khuếch đại đọc khi miss phải duyệt nhiều tầng SSTable (giảm nhờ Bloom filter mỗi SSTable), và (3) tombstone khi xóa dữ liệu — dòng đã xóa vẫn nằm lại làm mốc cho tới lúc compaction chạy, làm chậm quét khoảng.',
            en: 'Three classic costs: (1) Compaction CPU/disk spikes that can stall foreground reads/writes (tail latency), (2) Read amplification when a query misses across multiple SSTable levels (mitigated by per-SSTable Bloom filters), and (3) Tombstones on deletes — deleted rows linger as markers until compaction runs, slowing range scans over heavily deleted partitions.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-wide-column'],
      hint: {
        vi: 'Ghi nhớ: Equality → Sort → Range (leftmost prefix). B-Tree mạnh đọc ổn định; LSM-Tree mạnh ghi tuần tự khổng lồ.',
        en: 'Remember: Equality → Sort → Range (leftmost prefix). B-Tree excels at predictable reads; LSM-Tree excels at massive sequential writes.',
      },
      edgeCases: [
        {
          vi: 'Bọc cột có index trong hàm (`WHERE LOWER(email) = ...`) làm mất khả năng seek B-Tree nếu thiếu functional index',
          en: 'Wrapping an indexed column in a function (`WHERE LOWER(email) = ...`), silently disabling B-Tree seek without a functional index',
        },
        {
          vi: 'Thêm 15 secondary index vào bảng ghi dày khiến độ trễ insert tăng vọt do khuếch đại ghi',
          en: 'Adding 15 secondary indexes to a write-heavy table and watching insert latency explode from write amplification',
        },
        {
          vi: 'Xóa ồ ạt dòng trong Cassandra/ScyllaDB gây timeout vì quét quá nhiều tombstone',
          en: 'Over-deleting rows in Cassandra/ScyllaDB and triggering tombstone-scan timeouts',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w3-transactions-isolation',
      day: 3,
      title: 'Transactions & isolation anomalies',
      difficulty: 'Medium',
      pattern: 'ACID Isolation Levels & Anomaly Prevention',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      referenceSource: 'PostgreSQL — Transaction Isolation',
      prompt: {
        vi: 'Giải thích 4 bất thường đồng thời — Dirty Read, Non-Repeatable Read, Phantom Read và Write Skew — và ánh xạ với Read Committed (mặc định Postgres), Repeatable Read (mặc định MySQL InnoDB) và Serializable. Cho ví dụ lỗi Write Skew trong app xếp lịch bác sĩ trực và 2 cách khắc phục.',
        en: 'Explain the four concurrency anomalies — Dirty Read, Non-Repeatable Read, Phantom Read, and Write Skew — and map them against Read Committed (Postgres default), Repeatable Read (MySQL InnoDB default), and Serializable. Give a concrete bug example of Write Skew in an on-call doctor scheduling app and show two ways to fix it.',
      },
      functionalRequirements: [
        {
          vi: 'Xác định mức cô lập nào chặn được từng loại bất thường trong PostgreSQL/MySQL.',
          en: 'Identify which isolation level prevents each anomaly in PostgreSQL/MySQL.',
        },
        {
          vi: 'Vẽ chuỗi xen kẽ thời gian cụ thể thể hiện Write Skew dưới Snapshot Isolation / Repeatable Read.',
          en: 'Walk through a concrete interleaving timeline showing Write Skew under Snapshot Isolation / Repeatable Read.',
        },
        {
          vi: 'Khắc phục Write Skew bằng cả `SELECT ... FOR UPDATE` (khóa bi quan) và `SERIALIZABLE` (kèm vòng retry).',
          en: 'Fix Write Skew using both `SELECT ... FOR UPDATE` (pessimistic lock) and `SERIALIZABLE` (with retry loop).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tránh bật `SERIALIZABLE` mù quáng mọi endpoint — cân bằng đúng đắn với tranh chấp khóa và tỷ lệ abort retry.',
          en: 'Avoid using `SERIALIZABLE` blindly across every endpoint — balance correctness against lock contention and retry aborts.',
        },
        {
          vi: 'Luôn bọc transaction optimistic/serializable trong vòng lặp retry cho lỗi `SQLSTATE 40001`.',
          en: 'Always wrap optimistic/serializable transactions in a retry loop for serialization failure errors (`SQLSTATE 40001`).',
        },
        {
          vi: 'Nhớ MVCC giúp đọc không chặn ghi, nhưng hai người ghi đồng thời vẫn đụng độ cùng dòng.',
          en: 'Remember MVCC gives non-blocking reads, but concurrent writers still conflict on the same row.',
        },
      ],
      estimation: {
        vi: 'Transaction Read Committed điển hình giữ khóa ~1–3 ms. Tỷ lệ retry Serializable giữ thấp (<1%) khi ít tranh chấp, nhưng có thể vọt >20% trên dòng nóng dùng chung (vd 1 SKU flash sale), nơi câu SQL nguyên tử (`WHERE stock >= $qty`) thắng khóa Serializable rộng.',
        en: 'Typical Read Committed tx: ~1–3 ms lock hold. Serializable retry rate stays low (<1%) under sparse contention, but can spike >20% on hot shared rows (like a single flash-sale SKU), where explicit atomic SQL (`WHERE stock >= $qty`) beats broad Serializable locks.',
      },
      coreEntities: [
        'Dirty Read: reading uncommitted data that later rolls back',
        'Non-Repeatable Read: re-reading same row sees a newly committed update',
        'Phantom Read: re-running range query sees newly inserted/deleted matching rows',
        'Write Skew: two concurrent tx read overlapping premise, write DISJOINT rows, violating invariant',
      ],
      apiSketch: `// Write Skew Bug: invariant "at least 1 doctor stays on call"
// Initial: Alice=on_call, Bob=on_call (count = 2)
T1: BEGIN; SELECT count(*) FROM doctors WHERE on_call = true; -- sees 2
T2: BEGIN; SELECT count(*) FROM doctors WHERE on_call = true; -- sees 2
T1: UPDATE doctors SET on_call = false WHERE name = 'Alice'; COMMIT;
T2: UPDATE doctors SET on_call = false WHERE name = 'Bob';   COMMIT;
// BUG! Both committed under Snapshot Isolation -> 0 doctors on call!

// Fix 1: Materialize lock / Pessimistic FOR UPDATE
BEGIN;
SELECT id FROM doctors WHERE shift_id = 42 AND on_call = true FOR UPDATE;
-- verify len(rows) >= 2, then UPDATE one row; COMMIT;

// Fix 2: SET TRANSACTION ISOLATION LEVEL SERIALIZABLE (+ retry on 40001)`,
      highLevelDesign: [
        {
          vi: 'Thuộc lòng mặc định của DB mình dùng: PostgreSQL mặc định `READ COMMITTED`, MySQL InnoDB mặc định `REPEATABLE READ`.',
          en: 'Know your database’s default: PostgreSQL defaults to `READ COMMITTED`, MySQL InnoDB defaults to `REPEATABLE READ`.',
        },
        {
          vi: 'Dùng lệnh cập nhật điều kiện đơn nguyên tử (`UPDATE accounts SET bal = bal - 50 WHERE id = 1 AND bal >= 50`) cho bất biến số dư/tồn kho đơn giản.',
          en: 'Use atomic single-statement conditional updates (`UPDATE accounts SET bal = bal - 50 WHERE id = 1 AND bal >= 50`) for simple balance/stock invariants.',
        },
        {
          vi: 'Dùng `SELECT ... FOR UPDATE` trên dòng cha/neo khi khóa nhiều dòng để bảo vệ bất biến liên dòng.',
          en: 'Use `SELECT ... FOR UPDATE` on a parent/anchor row when locking multiple rows to enforce a cross-row invariant.',
        },
        {
          vi: 'Dùng `SERIALIZABLE` + vòng retry trên giao dịch tài chính/đặt lịch ít tranh chấp có điều kiện phức tạp.',
          en: 'Use `SERIALIZABLE` + retry loop on low-contention financial/scheduling transactions where invariants span complex queries.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao `SELECT ... FOR UPDATE` không chặn được phantom INSERT khi khóa truy vấn `COUNT(*)` trả 0 dòng?',
            en: 'Why doesn’t `SELECT ... FOR UPDATE` prevent a phantom INSERT when locking a `COUNT(*)` query with zero rows?',
          },
          answer: {
            vi: 'Bạn không thể khóa những dòng chưa hề tồn tại! Dưới Read Committed ở Postgres, hai transaction chạy `SELECT COUNT(*) FROM bookings WHERE room = 101 AND date = "2027-01-01" FOR UPDATE` đều thấy 0 dòng (chưa giữ khóa nào) rồi cùng INSERT đặt phòng trùng. Cách sửa: khóa dòng cha neo (`SELECT * FROM rooms WHERE id = 101 FOR UPDATE`), thêm ràng buộc `UNIQUE`/exclusion (`EXCLUDE USING gist`), hoặc dùng `SERIALIZABLE`.',
            en: 'You cannot place a row lock on rows that do not exist yet! Under Read Committed in Postgres, two transactions checking `SELECT COUNT(*) FROM bookings WHERE room = 101 AND date = "2027-01-01" FOR UPDATE` both get 0 rows (no locks held) and both insert a booking. Fix: lock a parent anchor row (e.g., `SELECT * FROM rooms WHERE id = 101 FOR UPDATE`), add a `UNIQUE`/exclusion constraint (`EXCLUDE USING gist`), or run `SERIALIZABLE`.',
          },
        },
        {
          question: {
            vi: 'Đánh đổi giữa Snapshot Isolation MVCC (Repeatable Read ở Postgres) và 2PL Serializable là gì?',
            en: 'What is the trade-off between Postgres Snapshot Isolation (MVCC Repeatable Read) and 2PL Serializable?',
          },
          answer: {
            vi: 'MVCC Snapshot Isolation giúp đọc không bao giờ chặn ghi và ghi không chặn đọc — throughput cao — nhưng bỏ lọt Write Skew trừ khi nâng lên Serializable Snapshot Isolation (SSI, cơ chế của `SERIALIZABLE` trên Postgres). Còn khóa hai pha truyền thống (2PL) chặn triệt để Write Skew nhưng dễ kẹt lock và sinh deadlock.',
            en: 'MVCC Snapshot Isolation ensures readers never block writers and writers never block readers — great throughput — but misses Write Skew unless augmented with Serializable Snapshot Isolation (SSI, which Postgres uses for `SERIALIZABLE`). Traditional Two-Phase Locking (2PL) prevents Write Skew but blocks reads/writes aggressively and risks deadlocks.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db'],
      hint: {
        vi: 'Snapshot Isolation / Repeatable Read KHÔNG chặn được Write Skew. Hãy chặn bằng ràng buộc `UNIQUE`/exclusion, khóa dòng neo `FOR UPDATE`, hoặc `SERIALIZABLE`.',
        en: 'Snapshot Isolation / Repeatable Read does NOT prevent Write Skew. Fix it with a `UNIQUE`/exclusion constraint, a parent-row `FOR UPDATE` lock, or `SERIALIZABLE`.',
      },
      edgeCases: [
        {
          vi: 'Tưởng `READ COMMITTED` chặn được mất cập nhật khi đọc → tính trên app → ghi lại (phải dùng `SET x = x + 1` nguyên tử hoặc version check)',
          en: 'Assuming `READ COMMITTED` prevents lost updates when doing read → compute in app → write back (use atomic `SET x = x + 1` or version check)',
        },
        {
          vi: 'Bật `SERIALIZABLE` nhưng quên bọc vòng lặp retry cho lỗi `40001`',
          en: 'Using `SERIALIZABLE` without a retry loop on `40001` serialization failure errors',
        },
        {
          vi: 'Deadlock khi hai transaction khóa ngược thứ tự `(A -> B)` và `(B -> A)` (sửa bằng luôn khóa theo ID tăng dần)',
          en: 'Deadlocking two transactions updating accounts `(A -> B)` and `(B -> A)` (fix by always locking rows in ascending ID order)',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w3-dynamodb-key-design',
      day: 4,
      title: 'Access-pattern-first key design (DynamoDB)',
      difficulty: 'Medium',
      pattern: 'Single-Table / Partition + Sort Key Design',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html',
      referenceSource: 'AWS DynamoDB Best Practices',
      prompt: {
        vi: 'Thiết kế schema khóa DynamoDB (`PK`, `SK` và `GSI`) cho cửa hàng thương mại điện tử phục vụ 4 mẫu truy cập: (1) lấy hồ sơ khách hàng, (2) liệt kê đơn của khách mới nhất trước, (3) lấy 1 đơn kèm mọi dòng sản phẩm trong đúng 1 query, và (4) liệt kê đơn theo trạng thái cho bộ phận giao hàng.',
        en: 'Design a DynamoDB key schema (Partition Key `PK`, Sort Key `SK`, and any Global Secondary Index `GSI`) for an e-commerce store serving four access patterns: (1) get customer profile, (2) list a customer’s orders newest-first, (3) get one order with all line items in 1 query, and (4) list orders by status for fulfillment staff.',
      },
      functionalRequirements: [
        {
          vi: 'Mô hình hóa dữ liệu bám sát mẫu truy cập biết trước — không join khi chạy.',
          en: 'Model data around known access patterns first — zero runtime joins.',
        },
        {
          vi: 'Lấy tiêu đề đơn + toàn bộ dòng hàng trong 1 lệnh `Query` (item collection).',
          en: 'Retrieve an order header + all its line items in a single `Query` call (item collection).',
        },
        {
          vi: 'Hỗ trợ phân trang mới nhất trước cho đơn hàng của khách bằng tiền tố `SK` có thể sắp xếp.',
          en: 'Support newest-first pagination on a customer’s orders using sortable `SK` prefixes.',
        },
        {
          vi: 'Cung cấp đường truy cập phụ (`GSI`) cho nhân viên giao hàng lọc theo trạng thái đơn.',
          en: 'Provide a secondary access pattern (`GSI`) for fulfillment queries by order status.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Partition Key `PK` có độ phân tán cao để dàn đều tải giữa các phân vùng (tránh nghẽn hot-key).',
          en: 'High-cardinality `PK` to distribute traffic evenly across storage partitions (avoid hot-key throttling).',
        },
        {
          vi: 'Tuân thủ trần 400 KB/item và trần năng lực phân vùng (~3,000 RCU / 1,000 WCU mỗi phân vùng).',
          en: 'Respect DynamoDB item limit (400 KB max) and partition burst capacity (~3,000 RCUs / 1,000 WCUs per partition).',
        },
        {
          vi: 'Hiểu độ trễ eventual consistency trên GSI (đồng bộ bất đồng bộ từ bảng gốc).',
          en: 'Understand GSI eventual consistency lag (changes replicate asynchronously from base table).',
        },
      ],
      estimation: {
        vi: 'Giới hạn phân vùng: 1,000 WCU/s (ghi 1 KB) hoặc 3,000 RCU/s (đọc 4 KB eventual). 1M đơn/ngày ≈ 12 WCU/s trung bình, dàn đều rất tốt qua `PK = CUST#<id>`. Riêng khóa nóng `GSI_PK = STATUS#PENDING` có thể nghẽn khi >1k writes/s — giảm tải bằng write sharding (`STATUS#PENDING#<0..9>`).',
        en: 'Partition limit: 1,000 WCU/s (1 KB writes) or 3,000 RCU/s (4 KB eventually consistent reads) per single partition. 1M orders/day ≈ 12 WCU/s avg, well spread across high-cardinality `PK = CUST#<id>`. Hot status key `GSI_PK = STATUS#PENDING` can bottleneck at >1k writes/s — mitigate with write sharding (`STATUS#PENDING#<0..9>`).',
      },
      coreEntities: [
        'Customer Profile: PK=`CUST#<custId>`, SK=`PROFILE`',
        'Order Header:     PK=`CUST#<custId>`, SK=`ORDER#<isoTs>#<orderId>`, GSI1PK=`STATUS#<status>#<shard>`, GSI1SK=`<isoTs>`',
        'Order Line Item:  PK=`ORDER#<orderId>`, SK=`ITEM#<sku>` (or under same CUST item collection if small)',
      ],
      apiSketch: `// Access Pattern 1: Get customer profile
GetItem(PK = "CUST#u42", SK = "PROFILE")

// Access Pattern 2: Customer's orders newest-first (prefix + descending)
Query(PK = "CUST#u42", SK begins_with "ORDER#", ScanIndexForward = false, Limit = 20)

// Access Pattern 3: Order + all line items in 1 Query
// (Order Header stored at PK="ORDER#o99", SK="META"; Items at SK="ITEM#<sku>")
Query(PK = "ORDER#o99")

// Access Pattern 4: Fulfillment staff queries PENDING orders (GSI1, sharded 0..9)
Query(Index = "GSI1", GSI1PK = "STATUS#PENDING#3", Sort by GSI1SK ASC)`,
      highLevelDesign: [
        {
          vi: 'Bước 1: Liệt kê HẾT mọi mẫu đọc/ghi ngay từ đầu — NoSQL không cho thêm join tùy ý về sau như SQL.',
          en: 'Step 1: List EVERY read/write access pattern upfront — you cannot casually add ad-hoc joins later like SQL.',
        },
        {
          vi: 'Bước 2: Chọn Partition Key có cardinality cao (`CUST#<id>`, `ORDER#<id>`) để băm đều qua các shard.',
          en: 'Step 2: Pick a high-cardinality Partition Key (`CUST#<id>`, `ORDER#<id>`) so reads and writes hash evenly across shards.',
        },
        {
          vi: 'Bước 3: Quá tải tiền tố `SK` (`PROFILE`, `ORDER#<ts>`, `ITEM#<sku>`) để gom thực thể liên quan vào chung item collection.',
          en: 'Step 3: Overload `SK` prefixes (`PROFILE`, `ORDER#<ts>`, `ITEM#<sku>`) to group related records into co-located item collections.',
        },
        {
          vi: 'Bước 4: Chỉ thêm GSI thưa hoặc có write-shard cho truy vấn xuyên phân vùng (như hàng đợi vận hành) và chấp nhận eventual consistency.',
          en: 'Step 4: Add sparse or sharded GSIs only for cross-partition queries (like admin fulfillment queues) accepting eventual consistency.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao dùng trực tiếp `status` (`PENDING`, `SHIPPED`, `DELIVERED`) làm Partition Key lại gây throttling?',
            en: 'Why does using `status` (`PENDING`, `SHIPPED`, `DELIVERED`) as a raw Partition Key cause throttling?',
          },
          answer: {
            vi: 'Vì nó chỉ có ~3 giá trị khác nhau (low cardinality). Mọi đơn mới đều rơi vào `PENDING`, dồn 100% lưu lượng ghi lên ĐÚNG 1 phân vùng DynamoDB (trần ~1,000 WCU/s) trong khi các phân vùng khác nằm chơi. Cách sửa: gắn thêm hậu tố shard ngẫu nhiên `STATUS#PENDING#<0..N-1>` (write sharding) và fan-out truy vấn đọc trên N shard đó.',
            en: 'There are only ~3 distinct values (`low cardinality`). Every new order enters `PENDING`, funnelling 100% of write throughput onto ONE DynamoDB storage partition (hard ceiling ~1,000 WCU/s) while all other partitions sit idle. Fix: append a random shard suffix `STATUS#PENDING#<0..N-1>` (write sharding) and fan out fulfillment queries across those N shards.',
          },
        },
        {
          question: {
            vi: 'Thiết kế 1 bảng (single-table) vs nhiều bảng (multi-table) trong DynamoDB — đánh đổi thật là gì?',
            en: 'Single-table design vs multi-table design in DynamoDB — what is the real trade-off?',
          },
          answer: {
            vi: 'Single-table giúp kéo nhiều loại thực thể (đơn + items + vận đơn) trong đúng 1 vòng mạng và tiết kiệm chi phí GSI nhờ nạp chồng khóa. Đánh đổi: đường cong học tập dốc, khó debug trên console, khó xuất analytics ad-hoc và cứng nhắc khi yêu cầu đổi. Chỉ dùng single-table cho đường nóng ổn định cực nhạy độ trễ; dùng nhiều bảng hoặc Postgres khi cần linh hoạt.',
            en: 'Single-table design lets you fetch heterogeneous entities (e.g., order header + items + shipment) in ONE network round-trip and saves GSI costs by overloading keys. Trade-off: steep learning curve, opaque debugging in console, awkward ad-hoc analytics exports, and tighter coupling when requirements evolve. Use single-table strictly for stable, ultra-low-latency hot paths; keep separate tables or Postgres when query flexibility matters.',
          },
        },
      ],
      buildingBlocks: ['bb-nosql-kv', 'bb-wide-column'],
      hint: {
        vi: 'Thiết kế bảng DynamoDB ngược từ đúng câu truy vấn: `PK` phân tán cao để chia tải; `SK` có cấu trúc tiền tố để quét khoảng/sắp xếp.',
        en: 'Design DynamoDB tables backwards from your exact queries: high-cardinality `PK` distributes load; structured `SK` enables range/prefix queries.',
      },
      edgeCases: [
        {
          vi: 'Dùng lệnh `Scan` trên endpoint production thay vì `Query` (quét toàn bảng làm bùng nổ chi phí & độ trễ)',
          en: 'Using `Scan` in production API endpoints instead of `Query` (reads the entire table and explodes cost/latency)',
        },
        {
          vi: 'Item collection phình không giới hạn vượt trần 10 GB mỗi LSI partition',
          en: 'Unbounded item collections exceeding DynamoDB’s 10 GB LSI partition limit',
        },
        {
          vi: 'Tưởng GSI luôn nhất quán mạnh trong khi đọc ngay sau khi ghi có thể bị trễ nhẹ',
          en: 'Assuming a GSI is strongly consistent when reads right after writes can lag slightly',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w3-geospatial-indexing',
      day: 5,
      title: 'Geospatial indexing: geohash vs quadtree',
      difficulty: 'Medium',
      pattern: 'Spatial Index (Geohash / Quadtree / S2)',
      exerciseType: 'drill',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.uber.com/blog/engineering/',
      referenceSource: 'Uber Engineering Blog',
      prompt: {
        vi: 'Giải thích vì sao truy vấn SQL ngây thơ `WHERE lat BETWEEN ... AND lng BETWEEN ...` sụp đổ ở quy mô lớn với bài "tìm quán trong 5 km". So sánh Geohash, Quadtree, PostGIS R-Tree và Redis GEO / H3 về độ lệch mật độ, lỗi vạch biên và chi phí cập nhật (POI tĩnh vs tài xế Uber đang di chuyển).',
        en: 'Explain why naive SQL `WHERE lat BETWEEN ... AND lng BETWEEN ...` breaks at scale for "find businesses within 5 km". Compare Geohash, Quadtree, PostGIS R-Tree, and Redis GEO / H3 across density skew, boundary edge cases, and update cost (static POIs vs moving Uber drivers).',
      },
      functionalRequirements: [
        {
          vi: 'Tìm mọi điểm trong bán kính `R` (500 m, 2 km, 5 km, 20 km) quanh `(lat, lng)`.',
          en: 'Find all nearby points within radius `R` (e.g., 500 m, 2 km, 5 km, 20 km) around `(lat, lng)`.',
        },
        {
          vi: 'Xử lý chuẩn lỗi biên khi điểm gần nhất nằm ngay bên kia đường vạch chia ô lưới.',
          en: 'Handle boundary edge cases where a nearby point sits just across a grid line in an adjacent cell.',
        },
        {
          vi: 'Chịu được mật độ lệch cực đoan (khu trung tâm dày đặc so với đường cao tốc thưa thớt).',
          en: 'Handle extreme density skew (dense downtown Manhattan vs sparse rural highway).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ truy vấn < 50 ms trên 200M địa điểm toàn cầu (tĩnh) hoặc 1M tài xế cập nhật mỗi 4 giây.',
          en: 'Query latency < 50 ms across 200M global places (static) or 1M moving drivers updating every 4 s.',
        },
        {
          vi: 'Tránh chi phí tái cân bằng index đắt đỏ khi tọa độ cập nhật liên tục (xe di chuyển).',
          en: 'Avoid expensive index rebuilds on high-frequency coordinate updates (moving drivers).',
        },
        {
          vi: 'Chỉ tính khoảng cách chính xác Haversine trên tập ứng viên nhỏ mà spatial index trả về.',
          en: 'Keep exact distance sorting (Haversine) only on the tiny candidate set returned by the spatial index.',
        },
      ],
      estimation: {
        vi: '200M địa điểm × ~64 B (id, lat, lng, geohash) ≈ 12.8 GB — cả chỉ mục nằm gọn trên RAM của 1–2 máy! Tài xế di chuyển: 1M tài xế cập nhật mỗi 4 s = 250,000 lệnh ghi tọa độ/s! Độ dài Geohash: len 6 ≈ ô 1.2×0.6 km; len 5 ≈ ô 4.9×4.9 km; len 4 ≈ ô 39×20 km.',
        en: '200M businesses × ~64 B (id, lat, lng, geohash) ≈ 12.8 GB — the entire spatial index fits in RAM on 1–2 machines! Moving drivers: 1M active drivers updating every 4 s = 250,000 location writes/s! Geohash precision: len 6 ≈ 1.2×0.6 km cell; len 5 ≈ 4.9×4.9 km cell; len 4 ≈ 39×20 km cell.',
      },
      coreEntities: [
        'Geohash: interleaved lat/lng bits -> Base32 string prefix (works directly in any B-Tree / Redis / SQL)',
        'Quadtree: in-memory adaptive tree splitting dense nodes when count > threshold (e.g., 500 places)',
        'R-Tree / H3: PostGIS bounding-box tree / Uber hexagonal grid (uniform neighbor distances)',
      ],
      apiSketch: `// Geohash Lookup (query target cell + 8 surrounding neighbors to avoid edge bug!)
center_hash = geohash.encode(lat=10.7769, lng=106.7009, precision=6) // e.g. "w3gvkj"
cells = [center_hash] + geohash.neighbors(center_hash)               // 9 cells total

SELECT id, name, lat, lng
FROM businesses
WHERE geohash_6 = ANY($cells);   -- fast B-Tree index scan!
-- Then compute exact Haversine distance in app & filter <= radius_km

// Redis GEO (built on Sorted Set with 52-bit geohash score)
GEOADD drivers 106.7009 10.7769 "drv_101"
GEOSEARCH drivers FROMLONLAT 106.7009 10.7769 BYRADIUS 5 km WITHDIST COUNT 20 ASC`,
      highLevelDesign: [
        {
          vi: 'Chuyển tọa độ 2D `(lat, lng)` sang khóa 1D có thể đánh index (Geohash/S2/H3) để B-Tree/KV/Redis tìm kiếm không gian được.',
          en: 'Convert 2D `(lat, lng)` coordinates into a 1D indexable key (Geohash/S2/H3) so standard B-Tree/KV/Redis engines search spatially.',
        },
        {
          vi: 'Luôn lấy ô trung tâm CỘNG các ô lân cận (8 ô quanh với Geohash vuông, 6 ô với lục giác H3) để triệt tiêu điểm mù ở vạch biên.',
          en: 'Always fetch the target cell PLUS its neighboring cells (8 neighbors for Geohash squares, 6 for H3 hexagons) to eliminate border blind spots.',
        },
        {
          vi: 'Tính khoảng cách Haversine chính xác trong RAM trên tập ứng viên nhỏ trả về để lọc và sắp xếp.',
          en: 'Apply exact Haversine distance filtering and sorting on the small candidate set returned by the cell query.',
        },
        {
          vi: 'Chọn cấu trúc khớp tần suất cập nhật: Quadtree tốt cho POI tĩnh thiên đọc (Yelp); Geohash/H3/Redis GEO tốt cho vật thể di chuyển ghi dày (Uber).',
          en: 'Match structure to mutability: Quadtree excels for read-heavy static places (Yelp); Geohash/H3/Redis GEO excels for fast-updating moving objects (Uber drivers).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao tra cứu Geohash ngây thơ lại bỏ sót quán ăn nằm cách chỉ 20 mét bên kia vạch biên ô?',
            en: 'Why does naive Geohash lookup miss a restaurant located just 20 meters away across a cell boundary?',
          },
          answer: {
            vi: 'Geohash ánh xạ không gian 2D lên đường cong Z-order. Hai điểm cách nhau 20 mét nằm hai bên đường kinh/vĩ tuyến chính có thể có tiền tố chuỗi khác hẳn nhau (vd `7zzzzz` vs `u00000`). Chỉ hỏi `LIKE "7zzzzz%"` sẽ đánh rơi quán gần nhất! Luôn tính 8 ô kề và truy vấn song song cả 9 ô.',
            en: 'Geohash maps 2D space onto a Z-order space-filling curve. Two points 20 meters apart sitting on opposite sides of a major meridian/equator split can have completely different string prefixes (e.g., `7zzzzz` vs `u00000`). Querying only `LIKE "7zzzzz%"` misses the closest neighbor! Always compute the 8 adjacent neighbor cells and query all 9 cells in parallel.',
          },
        },
        {
          question: {
            vi: 'Quadtree vs Geohash: cấu trúc nào giỏi mật độ lệch (Manhattan + sa mạc), cái nào giỏi ghi liên tục?',
            en: 'Quadtree vs Geohash: which handles Manhattan + desert better, and which handles updates better?',
          },
          answer: {
            vi: 'Quadtree tự thích nghi mật độ: khu đông như Manhattan tự chia nhỏ tới cấp dãy phố (tối đa ~500 điểm/nút) còn sa mạc giữ nguyên 1 lá lớn — khống chế tập ứng viên rất chặt. Đánh đổi: sống trong cấu trúc RAM tùy chỉnh nên tái cân bằng dưới 250k writes/s của tài xế rất tốn khóa/phức tạp. Geohash/H3 dùng toán ô cố định không trạng thái nên sharding và ghi tốc độ cao cực dễ trên Redis/SQL/Cassandra.',
            en: 'Quadtrees adapt automatically to density skew: Manhattan splits down to tiny city-block leaves (max ~500 places/node) while a desert stays one giant leaf — bounding candidate count tightly. Trade-off: Quadtree lives in custom memory structures and rebalancing nodes under 250k writes/s of moving drivers requires locking/sharding complexity. Geohash/H3 uses static stateless cell math, making distributed sharding and high-write updates trivial in Redis/SQL/Cassandra.',
          },
        },
      ],
      buildingBlocks: ['bb-geo-index', 'bb-sql-db', 'bb-cache-redis'],
      hint: {
        vi: 'Luôn truy vấn ô trung tâm + các ô lân cận (9 cho Geohash, 6 cho H3) rồi lọc bán kính chính xác bằng Haversine trên RAM.',
        en: 'Always query center cell + neighbors (9 for Geohash, 6 for H3) and filter exact radius with Haversine in memory.',
      },
      edgeCases: [
        {
          vi: 'Chỉ hỏi đúng 1 ô Geohash khiến mất các quán ngay bên kia đường',
          en: 'Querying only 1 Geohash cell and missing businesses right across the street',
        },
        {
          vi: 'Tìm gần kinh tuyến đổi ngày ±180° hoặc vùng cực nơi ô Geohash chữ nhật bị biến dạng mạnh (H3/S2 giải quyết tốt)',
          en: 'Searching across the ±180° antimeridian or near the poles where rectangular Geohash cells distort heavily (H3/S2 solve this)',
        },
        {
          vi: 'Đánh 2 index đơn lẻ riêng biệt (`lat` và `lng`) khiến SQL vẫn quét giao rất lớn và chậm',
          en: 'Using two separate single-column SQL indexes (`lat` and `lng`) which degrades badly inside huge intersection scans',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w3-yelp-proximity',
      day: 6,
      title: 'Design Yelp / Proximity Service',
      difficulty: 'Medium',
      pattern: 'Geospatial Read/Write Split + Replica Scaling',
      exerciseType: 'design',
      timeboxMinutes: 50,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế dịch vụ tìm kiếm địa điểm lân cận (Proximity Service kiểu Yelp / Google Maps Nearby) cho 100M DAU tìm quán ăn trong bán kính tùy chọn (0.5–20 km), xem chi tiết/ảnh và cho chủ quán tạo/sửa/xóa địa điểm.',
        en: 'Design a Proximity Service (Yelp / Google Maps Nearby) that lets 100M DAU search for businesses within a configurable radius (0.5–20 km), view business details/photos, and lets owners create/update/delete business listings.',
      },
      functionalRequirements: [
        {
          vi: 'Tìm địa điểm gần `(lat, lng)` trong bán kính `r` (mặc định 5 km), lọc thêm theo danh mục/đánh giá.',
          en: 'Search businesses near `(lat, lng)` within radius `r` (default 5 km), optionally filtered by category/rating.',
        },
        {
          vi: 'Lấy chi tiết địa điểm (địa chỉ, giờ mở cửa, điểm đánh giá, ảnh) theo `businessId`.',
          en: 'Fetch detailed business info (address, hours, rating, photos) by `businessId`.',
        },
        {
          vi: 'Chủ quán có thể thêm, sửa hoặc xóa địa điểm (cập nhật hiển thị trong vòng vài phút đến 1 ngày).',
          en: 'Business owners can create, update, or delete a business listing (changes visible within ~1 day or minutes).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Bất đối xứng đọc/ghi cực lớn: ~5,000 QPS tìm kiếm trung bình (~25,000 đỉnh) so với <100 QPS ghi.',
          en: 'Read-heavy extreme asymmetry: ~5,000 search QPS avg (~25,000 peak) vs <100 business write QPS.',
        },
        {
          vi: 'Độ trễ tìm kiếm thấp: p99 < 150 ms đầu-cuối.',
          en: 'Low search latency: p99 < 150 ms end-to-end.',
        },
        {
          vi: 'Độ sẵn sàng cao (99.95%+); eventual consistency (vài giây–phút) chấp nhận tốt cho địa điểm mới/sửa.',
          en: 'High availability (99.95%+); eventual consistency (seconds–minutes) completely acceptable for new/edited listings.',
        },
        {
          vi: 'Hỗ trợ 200M địa điểm toàn cầu với chi phí RAM tối thiểu.',
          en: 'Support 200M global businesses with minimal memory footprint.',
        },
      ],
      estimation: {
        vi: 'QPS tìm kiếm: 100M DAU × 5 lượt/ngày ÷ 10^5 ≈ 5,000 QPS avg (đỉnh ≈ 15k–25k QPS). Business DB: 200M × 1 KB = 200 GB thô — nằm gọn trên 1 máy Postgres primary kèm read replicas! Bảng index Geohash `(geohash, business_id)` (200M × ~16 B ≈ 3.2 GB) nằm trọn trong RAM/Redis trên mọi replica!',
        en: 'Search QPS: 100M DAU × 5 searches/day ÷ 10^5 ≈ 5,000 QPS avg (peak ≈ 15,000–25,000 QPS). Business DB: 200M × 1 KB = 200 GB raw — easily fits on one primary Postgres instance with read replicas! Geohash index table `(geohash, business_id)` (200M × ~16 B ≈ 3.2 GB) fits entirely in RAM/Redis on every read replica!',
      },
      coreEntities: [
        'Business (businessId: PK, ownerId, name, address, lat, lng, category, avgRating, hoursJson, updatedAt)',
        'GeohashIndex (geohash: PK-part, businessId: PK-part) — compact spatial mapping table (or Quadtree in RAM)',
      ],
      apiSketch: `// 1. Nearby Search (Location-Based Service — read path)
GET /v1/search/nearby?lat=10.7769&lng=106.7009&radiusMeters=2000&category=coffee&limit=20
200 OK -> {
  "total": 42,
  "businesses": [{ "id": "b_101", "name": "...", "distanceMeters": 240, "rating": 4.7 }]
}

// 2. Business Details (cached aggressively)
GET /v1/businesses/{businessId}
200 OK -> { "id": "b_101", "address": "...", "hours": {...}, "photos": ["https://cdn..."] }

// 3. Owner CRUD (Business Service — write path)
POST   /v1/businesses
PUT    /v1/businesses/{businessId}
DELETE /v1/businesses/{businessId}`,
      highLevelDesign: [
        {
          vi: 'Tách làm 2 microservice stateless sau Load Balancer: **Location-Based Service (LBS)** (chỉ đọc tìm kiếm lân cận) và **Business Service** (CRUD QPS thấp + chi tiết).',
          en: 'Split into two stateless microservices behind Load Balancer: **Location-Based Service (LBS)** (read-only nearby search) and **Business Service** (low-QPS CRUD + details).',
        },
        {
          vi: 'Database: Postgres Primary (200 GB) nhận lệnh ghi; nhiều Read Replicas phục vụ cả truy vấn không gian LBS lẫn đọc chi tiết.',
          en: 'Database: Primary Postgres (200 GB) handles writes; multiple Read Replicas serve both LBS spatial queries and Business detail reads.',
        },
        {
          vi: 'Spatial Index: bảng Geohash (`(geohash_6, business_id)` kèm precision 4/5 hoặc Quadtree trên RAM) nhân bản trên tầng đọc. Bán kính nhỏ gọi 9 ô precision-6; bán kính rộng 20 km nâng lên ô precision-4.',
          en: 'Spatial Index: store Geohash table (`(geohash_6, business_id)` — plus precision 4/5 or PostGIS/in-memory Quadtree) replicated on LBS/read tier. For dense queries (small radius), fetch 9 precision-6 cells; for wide radius (20 km), step up to precision-4 cells.',
        },
        {
          vi: 'Cache Redis 2 tầng: (1) `geohash_cell -> list<businessId>` (nhỏ, hit rate cực cao giữa những user đứng gần nhau!), và (2) `businessId -> JSON details` (giảm tải DB sau khi có ID).',
          en: 'Two-layer Redis Cache: (1) `geohash_cell -> list<businessId>` (tiny, high hit rate across nearby users!), and (2) `businessId -> JSON details` (reduces DB hits after spatial lookup).',
        },
        {
          vi: 'Ảnh lưu thẳng Object Storage + CDN; DB chỉ giữ URL ảnh.',
          en: 'Photos go directly to Object Storage + CDN; DB only stores photo URLs.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh bảng Geohash trên Postgres vs Quadtree RAM vs Redis GEO cho 200M địa điểm tĩnh của Yelp.',
            en: 'Compare Geohash table in Postgres vs in-memory Quadtree vs Redis Geo for Yelp’s 200M static businesses.',
          },
          answer: {
            vi: 'Với 200M địa điểm, cả index `(businessId, lat, lng)` chỉ nặng ~6–12 GB. **Quadtree** trên RAM (tái tạo định kỳ) cho truy vấn khoảng tự thích nghi rất nhanh ở khu trung tâm đông đúc nhưng tốn công vận hành cụm riêng và trễ cập nhật vài phút. Bảng **Geohash** trong Postgres (index `(geohash, business_id)`) hoặc **Redis GEO** tái sử dụng hạ tầng managed sẵn có, cập nhật tức thời, nằm gọn RAM với p99 ~15–20 ms. Đa số team ưu tiên Geohash/PostGIS/Redis GEO trừ khi lọc đa chiều buộc dùng Elasticsearch.',
            en: 'At 200M businesses, the entire `(businessId, lat, lng)` index is only ~6–12 GB. An in-memory **Quadtree** (rebuilt nightly or updated periodically) serves ultra-fast adaptive range queries even in dense downtowns, at the cost of custom cluster ops and ~minutes of update lag. A **Geohash** table in Postgres (with composite index `(geohash, business_id)`) or **Redis GEO** reuses battle-tested managed infrastructure, handles updates in real time, and fits cleanly in RAM with ~15–20 ms p99 latency. Most teams prefer Geohash/PostGIS/Redis GEO unless custom multi-dimensional filtering forces Elasticsearch geo-points.',
          },
        },
        {
          question: {
            vi: 'Tại sao cache tách `geohash -> [business_ids]` và `business_id -> detail` thay vì cache `(lat, lng, radius) -> results`?',
            en: 'Why cache `geohash -> [business_ids]` AND `business_id -> detail` separately instead of caching `(lat, lng, radius) -> results`?',
          },
          answer: {
            vi: 'Tọa độ GPS số thực có độ chính xác vô hạn (`10.776912, 106.700934` vs `10.776918, 106.700929`) — hai người đứng cách nhau 5 mét cho tỷ lệ hit 0%! Gom tọa độ về ô Geohash biến hàng triệu điểm thô thành ít key dùng chung đạt hit >90%. Tách chi tiết quán ra giúp sửa số điện thoại 1 quán không phải xóa cache hàng chục ô bản đồ.',
            en: 'Raw GPS coordinates have infinite float precision (`10.776912, 106.700934` vs `10.776918, 106.700929`) — two users standing 5 meters apart yield a 0% cache hit rate! Snapping coordinates to a coarse Geohash cell turns millions of raw points into shared cache keys with >90% hit rate. Splitting business details out prevents updating one shop’s phone number from invalidating dozens of spatial cell caches.',
          },
        },
        {
          question: {
            vi: 'Làm sao tránh quét 200,000 dòng khi người dùng chọn bán kính lớn 20 km giữa trung tâm thành phố?',
            en: 'How do you handle a user searching with a huge 20 km radius in a dense city without scanning 200,000 rows?',
          },
          answer: {
            vi: 'Chọn độ dài Geohash động theo bán kính (500 m → len 6, 5 km → len 5, 20 km → len 4) VÀ giới hạn ứng viên hoặc xếp sẵn theo đánh giá/độ phổ biến (`(geohash, rating DESC)`) để ưu tiên lấy quán tốt trước. Khi cần lọc tự do (từ khóa + danh mục + mở cửa + geo), đồng bộ qua CDC sang Elasticsearch/OpenSearch.',
            en: 'Choose Geohash precision dynamically from `radius` (e.g., 500 m → len 6, 5 km → len 5, 20 km → len 4) AND cap candidate fetch or pre-sort/bucket by rating/popularity (`(geohash, rating DESC)`) so wide-radius searches pull only top-rated businesses first. For arbitrary keyword + category + geo filters ("open-now vegan ramen"), sync business records to Elasticsearch/OpenSearch via CDC.',
          },
        },
      ],
      buildingBlocks: [
        'bb-load-balancer',
        'bb-geo-index',
        'bb-cache-redis',
        'bb-sql-db',
        'bb-object-storage',
        'bb-cdn',
      ],
      hint: {
        vi: 'Tách đường đọc tìm kiếm LBS khỏi CRUD thấp QPS, lượng tử hóa GPS về ô Geohash trước khi cache, và luôn truy vấn thêm các ô lân cận.',
        en: 'Separate the read-heavy LBS search path from low-QPS CRUD, snap raw GPS to Geohash cells before caching, and always query neighboring cells.',
      },
      edgeCases: [
        {
          vi: 'Cache trực tiếp theo số thực `(lat, lng)` khiến tỷ lệ cache hit gần bằng 0%',
          en: 'Caching by exact floating-point `(lat, lng)` coordinates resulting in near-0% cache hit rate',
        },
        {
          vi: 'Bỏ sót quán dọc biên ô Geohash vì chỉ truy vấn đúng 1 ô trung tâm',
          en: 'Missing businesses along Geohash cell borders because only the center cell was queried',
        },
        {
          vi: 'Sửa địa chỉ quán mà quên xóa dòng Geohash cũ, để lại ghim ma trên bản đồ',
          en: 'Updating a business’s address without removing its OLD geohash row, leaving a ghost pin on the map',
        },
      ],
    },
  ],
});
