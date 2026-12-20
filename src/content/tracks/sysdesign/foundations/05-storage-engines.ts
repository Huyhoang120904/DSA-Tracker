import type { FoundationTopic } from '@/content/schema';

export const storageEngines: FoundationTopic = {
  id: 'sd-f-storage-engines',
  order: 5,
  readMinutes: 30,
  shortTitle: {
    vi: 'Storage Engine',
    en: 'Storage Engines',
  },
  badge: {
    vi: 'Nền tảng 05 · Storage Internals',
    en: 'Foundation 05 · Storage Internals',
  },
  title: {
    vi: 'Storage Engines Bên Dưới: B+Tree vs LSM-Tree, WAL, MVCC, Bloom Filter & Indexes',
    en: 'Storage Engines Under the Hood: B+Tree vs LSM-Tree, WAL, MVCC, Bloom Filters & Indexes',
  },
  summary: {
    vi: 'Hiểu tại sao cơ sở dữ liệu ghi nhanh hay đọc nhanh từ cấu trúc đĩa: B+Tree page tại chỗ vs LSM-Tree tuần tự (WAL → MemTable → SSTable → Compaction), phỏng đoán RUM (Read/Update/Space amp), phục hồi WAL, cơ chế MVCC/`xmin`-`xmax`/`VACUUM` của Postgres, công thức sai số Bloom Filter (`9.6 bits/key` @ 1%) và composite leftmost-prefix / covering index.',
    en: 'Understand database performance from bytes on disk: B+Trees vs LSM-Trees (WAL → MemTable → SSTables → Compaction), Read/Write/Space amplification (RUM), WAL recovery, Postgres MVCC (`xmin`/`xmax` & `VACUUM` wraparound), Bloom filter FPR math (`9.6 bits/key` @ 1%), and leftmost-prefix/covering indexes.',
  },
  whyItMatters: {
    vi: 'Khi nói "chọn Postgres" hay "chọn Cassandra", interviewer sẽ hỏi ngay: **tại sao một bên tối ưu đọc/giao dịch còn bên kia tối ưu ghi tuần tự?** Nắm rõ cơ chế page, WAL, compaction, MVCC và Bloom filter giúp bạn đoán đúng hiệu năng chỉ mục và tránh bẫy tombstone hay table bloat trong production.',
    en: 'Saying "use Postgres" or "use Cassandra" earns zero depth points until you explain the disk layouts underneath. Knowing pages, WAL, compaction, MVCC, and Bloom filters lets you predict query plans, write stalls, and bloat before writing a line of SQL.',
  },
  concepts: [
    {
      heading: {
        vi: 'B+Tree vs LSM-Tree & Phỏng đoán RUM (Read / Write / Space Amplification)',
        en: 'B+Trees vs LSM-Trees & RUM Amplification Trade-Offs',
      },
      explanation: {
        vi: 'Không có storage engine nào thắng cả ba mặt **Read Amp, Write (Update) Amp, và Space Amp** cùng lúc (**RUM Conjecture**). **B+Tree** (Postgres/InnoDB) sửa trang cố định `4–16 KB` tại chỗ (mọi lá nối danh sách đôi cho range scan cực nhanh). **LSM-Tree** (RocksDB/Cassandra/Scylla) biến mọi lần ghi ngẫu nhiên thành append tuần tự vào WAL + RAM rồi flush thành **SSTable bất biến**.',
        en: 'By the **RUM Conjecture**, no engine simultaneously minimizes Read, Update/Write, and Space amplification. **B+Trees** mutate fixed `4–16 KB` pages in place (with linked leaves for crisp range scans). **LSM-Trees** absorb writes sequentially via WAL + MemTable, flushing sorted immutable **SSTables** to disk.',
      },
      bullets: [
        {
          vi: 'Đường ghi LSM-Tree: `append WAL` (bền vững khi mất điện) → chèn `MemTable` (SkipList/RB-Tree trên RAM) → đầy ngưỡng thì flush thành `SSTable L0` bất biến → tiến trình nền **Compaction** gộp dần các tầng.',
          en: 'LSM write path: append `WAL` for crash safety → insert into in-memory `MemTable` → flush sorted immutable `SSTable` at L0 → background **Compaction** merges levels.',
        },
        {
          vi: 'Leveled vs Size-Tiered Compaction: **Size-Tiered** (Cassandra mặc định) ghi ít amp hơn nhưng tốn tạm **2× đĩa** và đọc phải kiểm nhiều SSTable. **Leveled** (RocksDB/LevelDB) tốn write amp cao hơn nhưng giữ **space amp thấp (~1.1×)** và đọc ổn định hơn.',
          en: '**Size-Tiered** compaction minimizes write amp at up to ~2× temporary disk space and higher read amp. **Leveled** compaction (RocksDB) trades extra compaction writes for tight `~1.1×` space amp and bounded reads.',
        },
        {
          vi: 'Tombstone Trap: Trên LSM-Tree, `DELETE` không xóa ngay — nó ghi thêm một bản ghi **tombstone**. Xóa hàng triệu dòng (queue trên Cassandra!) tạo bãi tombstone khiến query đọc cực chậm cho đến khi compaction dọn sạch!',
          en: 'LSM Tombstone Trap: `DELETE` appends a tombstone marker instead of freeing bytes immediately — heavy delete workloads stall range scans until compaction purges dead keys.',
        },
      ],
    },
    {
      heading: {
        vi: 'WAL Crash Recovery, Postgres MVCC (`xmin`/`xmax`) & `VACUUM` Wraparound',
        en: 'WAL Recovery, Postgres MVCC (`xmin`/`xmax`) & `VACUUM` Wraparound',
      },
      explanation: {
        vi: 'Để chịu được mất điện giữa giao dịch mà không chậm như gọi `fsync` trên từng trang B+Tree ngẫu nhiên, DB ghi tuần tự ý định thay đổi vào **Write-Ahead Log (WAL)** trước khi ACK commit. Còn để đọc và ghi không khóa nhau, Postgres dùng **MVCC** (giữ nhiều phiên bản của cùng 1 dòng).',
        en: 'Rather than randomly `fsync`ing scattered B+Tree pages on commit, engines append sequential change records to a **Write-Ahead Log (WAL)** first. For non-blocking concurrent reads, Postgres uses **MVCC** to store versioned row tuples.',
      },
      bullets: [
        {
          vi: 'Nguyên tắc WAL: Log luôn chạm đĩa bền vững **trước** dirty data page. Khi crash, DB replay từ checkpoint gần nhất để phục hồi transaction đã commit (REDO) và bỏ dở transaction chưa commit.',
          en: 'Write-Ahead invariant: log entries hit durable disk **before** modified pages; after crashes, recovery replays from the latest checkpoint to restore committed state.',
        },
        {
          vi: 'MVCC trong Postgres: Mỗi dòng (tuple) mang `xmin` (ID giao dịch tạo ra) và `xmax` (ID giao dịch xóa/cập nhật). `UPDATE` thực chất tạo **tuple mới** và gắn `xmax` cho tuple cũ — reader chỉ thấy tuple hợp lệ theo snapshot của mình, **đọc không khóa ghi, ghi không khóa đọc**!',
          en: 'Postgres MVCC stamps every row tuple with `xmin` (creator TXID) and `xmax` (deleter/updater TXID). An `UPDATE` writes a fresh tuple version and marks the old `xmax` — readers never block writers!',
        },
        {
          vi: 'Chi phí `VACUUM` & Wraparound: Tuple cũ thành **dead tuples** gây phình bảng (**bloat**) và mọi index đều trỏ tới phiên bản mới (write amp!). Ngoài ra TXID 32-bit (~4 tỷ TX) đòi `autovacuum` **freeze** dòng cũ định kỳ để tránh **transaction ID wraparound** khiến DB tự khóa ghi khẩn cấp!',
          en: 'Dead tuples bloat tables until `VACUUM` reclaims slots and freezes aging 32-bit TXIDs (~2B horizon) — lagging `autovacuum` risks catastrophic **TXID wraparound** shutdown!',
        },
      ],
    },
    {
      heading: {
        vi: 'Bloom Filters: Toán học Chặn Đọc Thừa trên SSTable & Cache',
        en: 'Bloom Filters: Probabilistic Math Eliminating Wasted Disk I/O',
      },
      explanation: {
        vi: 'Điểm yếu lớn nhất của LSM-Tree khi đọc key **không tồn tại** là phải lục tìm mọi tầng SSTable trên đĩa. **Bloom Filter** (mảng `m` bit + `k` hàm băm độc lập) nằm gọn trên RAM trả lời ngay: *"Chắc chắn KHÔNG có"* (100% chính xác!) hoặc *"Có thể có"* (sai số dương giả nhỏ `p`).',
        en: 'Missing-key lookups would otherwise probe every SSTable level on disk. An in-RAM **Bloom Filter** (`m` bits, `k` hashes) guarantees **zero false negatives**: *"Definitely absent"* skips disk entirely, while *"Maybe present"* bounds false positives to rate `p`.',
      },
      bullets: [
        {
          vi: 'Công thức FPR chuẩn: `p ≈ (1 - e^(-kn / m))^k`, đạt cực tiểu tại `k ≈ (m/n) · ln(2)`. Để đạt tỷ lệ dương giả **`p = 1%`**, chỉ cần **`m/n ≈ 9.6 bits/key`** (tức ~**1.2 MB cho 1 triệu keys**!) với `k = 7` hash!',
          en: 'Exact FPR math: `p ≈ (1 - e^(-kn/m))^k`, optimal at `k = (m/n) ln 2`. Achieving **`1%` FPR** needs only **`9.6 bits/key`** (`~1.2 MB per 1M keys`!) with `k = 7` hashes!',
        },
        {
          vi: 'Không xóa trực tiếp được: Gỡ 1 bit `1 → 0` có thể làm hỏng key khác dùng chung bit đó (cần Counting Bloom Filter hoặc Cuckoo Filter nếu đòi hỗ trợ delete).',
          en: 'Standard Bloom filters forbid deletion (clearing shared bits creates false negatives); use Counting Bloom or Cuckoo filters when deletes are required.',
        },
        {
          vi: 'Ứng dụng rộng: Tối ưu đọc LSM-Tree (RocksDB/Cassandra), chặn Cache Penetration (bot quét ID giả), kiểm tra URL đã crawl và phát hiện mật khẩu bị lộ.',
          en: 'Used across RocksDB/Cassandra SSTables, cache-penetration shields against invalid ID scans, web crawlers, and duplicate filters.',
        },
      ],
    },
    {
      heading: {
        vi: 'Composite Indexes, Leftmost-Prefix Rule & Covering Indexes',
        en: 'Composite Indexes, Leftmost-Prefix Rule & Covering Indexes',
      },
      explanation: {
        vi: 'Mỗi B+Tree index thứ cấp giúp tăng tốc đọc từ `O(N)` xuống `O(log N)` (~3–4 tầng page cho hàng chục triệu dòng), nhưng **mọi câu `INSERT`/`UPDATE`/`DELETE` đều phải sửa thêm tất cả index**. Hiểu đúng thứ tự cột trong composite index tiết kiệm hàng chục lần RAM và IOPS.',
        en: 'Secondary B+Trees slash reads from `O(N)` scans to 3–4 page hops (`O(log N)`), at the cost of updating every index on each write. Column ordering and covering payloads turn slow lookups into pure index-only scans.',
      },
      bullets: [
        {
          vi: 'Leftmost-Prefix Rule: Index `(tenant_id, status, created_at)` phục vụ mượt truy vấn lọc `(tenant_id)`, `(tenant_id, status)` hoặc cả 3 — nhưng **KHÔNG dùng hiệu quả** nếu `WHERE` chỉ lọc mỗi `(created_at)`!',
          en: 'Leftmost-Prefix Rule: An index on `(tenant_id, status, created_at)` accelerates `(tenant_id)` and `(tenant_id, status)` queries, **yet cannot efficiently serve** `WHERE created_at > ...` alone!',
        },
        {
          vi: 'Quy tắc Equality trước, Range sau (**ESR**): Đặt cột `=` trước, cột `ORDER BY` hoặc range (`>`, `BETWEEN`) sau — vd `(tenant_id = ?, created_at DESC)` tránh bước filesort đắt đỏ.',
          en: 'Order columns **Equality → Sort → Range**: place `=` predicates first so the range/order slice stays contiguous inside B+Tree leaves.',
        },
        {
          vi: 'Covering Index (`INCLUDE`): `CREATE INDEX idx_ord ON orders (user_id, created_at DESC) INCLUDE (total_cents, status)` cho phép **Index-Only Scan** — không cần nhảy về bảng chính (heap lookup), cắt giảm gấp đôi I/O ngẫu nhiên!',
          en: 'Covering Indexes (`INCLUDE (...)`) satisfy queries entirely from index leaves (**Index-Only Scan**), skipping random heap fetches completely.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Cần **ACID đa dòng, join linh hoạt, đọc nhiều & range scan** → chọn **B+Tree (PostgreSQL/MySQL)**; cần **ghi liên tục cực lớn (`100k+ w/s`)** → chọn **LSM-Tree (ScyllaDB/Cassandra/RocksDB)**.',
      en: 'Pick **B+Tree (Postgres/MySQL)** for ACID joins and steady reads; pick **LSM-Tree (Cassandra/ScyllaDB/RocksDB)** for extreme sequential write ingestion.',
    },
    {
      vi: 'Ghi nhớ nhanh cỡ Bloom Filter: **`10 bits/key` → ~1% FPR**, **`15 bits/key` → ~0.1% FPR** (nhân đôi byte mỗi khi giảm sai số ~10×).',
      en: 'Bloom filter rule of thumb: **`~10 bits/key` ≈ 1% FPR**, **`~15 bits/key` ≈ 0.1% FPR** (~4.8 extra bits per 10× error reduction).',
    },
    {
      vi: 'Luôn kiểm chứng index bằng `EXPLAIN (ANALYZE, BUFFERS)` — đừng bao giờ thêm bừa index lên cột có độ phân biệt thấp (như `is_active bool` 50/50) vì chỉ làm chậm ghi.',
      en: 'Always verify plans with `EXPLAIN (ANALYZE, BUFFERS)` — partial indexes beat plain indexes on low-cardinality booleans.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Tiêu chí (RUM)', en: 'Metric (RUM)' },
      { vi: 'B+Tree (Postgres / InnoDB)', en: 'B+Tree (Postgres / InnoDB)' },
      { vi: 'LSM-Tree (RocksDB / Scylla)', en: 'LSM-Tree (RocksDB / Scylla)' },
    ],
    rows: [
      {
        label: 'Write Path',
        metric: 'WAL + random page update',
        note: {
          vi: 'Ghi tuần tự **WAL + MemTable → flush SSTable**; write amp đến từ compaction nền.',
          en: 'Sequential **WAL + MemTable → SSTable flush**; write amp occurs in background compaction.',
        },
      },
      {
        label: 'Read Path',
        metric: '1 tree walk O(log N)',
        note: {
          vi: 'Đọc nhiều tầng SSTable (MemTable + L0..Lk); **Bloom Filter** cắt bỏ I/O thừa khi miss.',
          en: 'Merges MemTable + SSTable levels; **Bloom Filters** skip absent-key disk probes.',
        },
      },
      {
        label: 'Space Usage',
        metric: '~1.3–2× fragmentation',
        note: {
          vi: 'Leveled nén chặt **`~1.1×`** đĩa; Size-Tiered tốn tạm tới **`~2×`** khi gộp major merge.',
          en: 'Leveled keeps **`~1.1×`** space amp; Size-Tiered needs up to **`~2×`** during major merges.',
        },
      },
      {
        label: 'Deletes',
        metric: 'Mark xmax / reclaim slot',
        note: {
          vi: 'LSM-Tree gắn **tombstone** — xóa hàng loạt làm chậm đọc trước compaction!',
          en: 'LSM-Trees append **tombstones** that penalize scans until compaction completes.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Tính toán Bloom Filter FPR & Ví dụ Covering Index Postgres',
        en: 'Bloom Filter FPR Sizing & Postgres Covering Index Example',
      },
      complexity: 'Lookup O(k) · ~1.2 MB / 1M keys',
      code: `import math

def bloom_params(n_keys: int, fpr: float = 0.01) -> tuple[float, int, float]:
    # m = -n * ln(p) / (ln 2)^2   |   k = (m/n) * ln 2
    bits_per_key = -math.log(fpr) / (math.log(2) ** 2)
    k = round(bits_per_key * math.log(2))
    total_mb = (n_keys * bits_per_key) / (8 * 1024 * 1024)
    return round(bits_per_key, 2), k, round(total_mb, 2)

print(bloom_params(10_000_000, 0.01))  # (9.58 bits/key, k=7 hashes, 11.43 MB!)

-- Postgres leftmost-prefix + covering index (Index-Only Scan!)
CREATE INDEX idx_orders_user_recent
  ON orders (user_id, created_at DESC)
  INCLUDE (status, total_cents)
  WHERE status <> 'CANCELLED';  -- partial index shrinks B+Tree further!`,
    },
  ],
  pitfalls: [
    {
      vi: 'Tạo index trên `(created_at, user_id)` thay vì `(user_id, created_at)` khi mọi query đều lọc `WHERE user_id = ? ORDER BY created_at DESC`.',
      en: 'Indexing `(created_at, user_id)` instead of `(user_id, created_at)` breaks prefix ordering for per-user timelines.',
    },
    {
      vi: 'Dùng Cassandra/LSM-Tree làm hàng đợi job (ghi rồi `DELETE` liên tục) — bãi **tombstone** sẽ đẩy đọc p99 lên hàng chục giây!',
      en: 'Modeling ephemeral queues on LSM-Tree stores floods partitions with tombstones and times out scans.',
    },
    {
      vi: 'Để 1 transaction mở `"idle in transaction"` suốt nhiều giờ trên Postgres khiến `VACUUM` không dọn được dead tuples và làm phình bảng hàng trăm GB.',
      en: 'Long-lived open transactions pin old MVCC snapshots, blocking `VACUUM` reclamation and ballooning Postgres tables.',
    },
    {
      vi: 'Tưởng thêm thật nhiều index là miễn phí — mỗi index nhân thêm write amp và làm giảm tỷ lệ hit buffer pool trên RAM.',
      en: 'Over-indexing every column multiplies write overhead and evicts hot pages from shared RAM buffers.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f5s-q1',
      question: {
        vi: 'Cần lưu Bloom Filter trong RAM cho **100 triệu keys** với sai số dương giả `1%` (`9.6 bits/key`). Tốn khoảng bao nhiêu MB?',
        en: 'How much RAM holds a Bloom filter for **100 million keys** at `1%` FPR (`9.6 bits/key`)?',
      },
      answer: {
        vi: '`100M × 9.6 bits = 960M bits = 120M bytes ≈ 114–120 MB RAM` — nhỏ hơn hàng chục lần so với `HashSet` chứa 100 triệu chuỗi (~5–10 GB)!',
        en: '`100M × 9.6 bits ≈ 120 MB` — nearly two orders of magnitude smaller than storing 100M strings in a hash set!',
      },
    },
    {
      id: 'sd-f5s-q2',
      question: {
        vi: 'Một composite index trên `(a, b, c)` có tăng tốc tốt cho truy vấn `WHERE b = 5 AND c = 10` không?',
        en: 'Can a B+Tree index on `(a, b, c)` efficiently serve `WHERE b = 5 AND c = 10`?',
      },
      answer: {
        vi: 'Không (vi phạm **leftmost-prefix rule** vì thiếu điều kiện trên `a`). Trong cây B+Tree, dữ liệu được sắp xếp theo `a` trước nên các dòng `b = 5` nằm rải rác khắp các nhánh của `a`.',
        en: 'No — skipping leading column `a` violates the **leftmost-prefix rule**, since `b = 5` entries scatter across every subtree of `a`.',
      },
    },
    {
      id: 'sd-f5s-q3',
      question: {
        vi: 'Vì sao trong Postgres, câu lệnh `UPDATE users SET name = "B" WHERE id = 1` không làm kẹt các transaction đang `SELECT` dòng đó?',
        en: 'Why does a Postgres `UPDATE` never block concurrent `SELECT`s on the same row?',
      },
      answer: {
        vi: 'Nhờ **MVCC**: `UPDATE` ghi thêm một tuple mới (`xmin = T2`) và đánh dấu tuple cũ (`xmax = T2`), trong khi transaction cũ vẫn đọc đúng bản cũ hợp lệ theo snapshot của nó.',
        en: 'Via **MVCC**: `UPDATE` appends a fresh row version (`xmin = T2`) and marks the prior tuple `xmax = T2`, so concurrent readers cleanly inspect their consistent snapshot.',
      },
    },
    {
      id: 'sd-f5s-q4',
      question: {
        vi: 'Giữa **Leveled Compaction** và **Size-Tiered Compaction**, loại nào an toàn hơn khi dung lượng SSD của máy chỉ còn trống `25%`?',
        en: 'With only `25%` free disk headroom, should an LSM-Tree use **Leveled** or **Size-Tiered** compaction?',
      },
      answer: {
        vi: '**Leveled Compaction** — nó chỉ tốn khoảng `~10–20%` dung lượng tạm thay vì tới `~50–100%` (gấp đôi!) như Size-Tiered.',
        en: '**Leveled Compaction** — it keeps space amplification low (`~1.1×`), whereas Size-Tiered can require up to `2×` temporary space during major merges.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Designing Data-Intensive Applications (DDIA)',
      authorOrSource: 'Martin Kleppmann',
      kind: 'book',
      url: 'https://dataintensive.net/',
      sectionHint: {
        vi: 'Chapter 3: Storage and Retrieval (Log-Structured / LSM-Tree, B-Tree, SSTables & Columnar OLAP)',
        en: 'Chapter 3: Storage and Retrieval (SSTables, LSM-Trees, B-Trees, and Columnar OLAP)',
      },
      whyRead: {
        vi: 'Chương sách hay nhất từng được viết về sự đánh đổi giữa B+Tree, LSM-Tree và các chỉ mục thực tế trong DB hiện đại.',
        en: 'The single clearest explanation of LSM-Trees, B-Trees, Bloom filters, and OLTP vs OLAP disk layouts.',
      },
      estimatedTime: '60 min',
      level: 'core',
    },
    {
      title: 'PostgreSQL Docs — Indexes',
      authorOrSource: 'PostgreSQL Global Development Group',
      kind: 'docs',
      url: 'https://www.postgresql.org/docs/current/indexes.html',
      sectionHint: {
        vi: 'Đọc Sec 11.2 (B-Tree/GIN/GiST/BRIN), 11.3 (Multicolumn) và 11.9 (Index-Only Scans)',
        en: 'Read Sec 11.2 (Index Types), 11.3 (Multicolumn), 11.8 (Partial), and 11.9 (Index-Only Scans)',
      },
      whyRead: {
        vi: 'Nắm chuẩn khả năng thật của Postgres (partial, GIN, BRIN, covering index) để không phải vội bỏ SQL sang NoSQL.',
        en: 'Exact official guide showing when partial, GIN, BRIN, or covering B+Tree indexes crush slow SQL queries.',
      },
      estimatedTime: '30 min',
      level: 'core',
    },
    {
      title: 'PostgreSQL Docs — Concurrency Control (MVCC)',
      authorOrSource: 'PostgreSQL Global Development Group',
      kind: 'docs',
      url: 'https://www.postgresql.org/docs/current/mvcc.html',
      sectionHint: {
        vi: 'Đọc Transaction Isolation levels và cách Snapshot Visibility hoạt động với `xmin`/`xmax`',
        en: 'Read MVCC Introduction, Read Committed vs Repeatable Read vs Serializable snapshots',
      },
      whyRead: {
        vi: 'Hiểu tận gốc write skew, non-repeatable reads và vì sao MVCC tránh khóa reader nhưng đòi hỏi `VACUUM`.',
        en: 'Essential primary source on snapshot visibility anomalies (write skew) and non-blocking MVCC semantics.',
      },
      estimatedTime: '25 min',
      level: 'deep',
    },
    {
      title: 'PostgreSQL Docs — Reliability & Write-Ahead Log (WAL)',
      authorOrSource: 'PostgreSQL Global Development Group',
      kind: 'docs',
      url: 'https://www.postgresql.org/docs/current/wal.html',
      sectionHint: {
        vi: 'Đọc WAL configuration, durability (`fsync`), checkpoints và `synchronous_commit`',
        en: 'Read WAL Internals, Checkpoints, and `fsync`/`synchronous_commit` durability knobs',
      },
      whyRead: {
        vi: 'Biết chính xác DB đánh đổi tốc độ commit với độ bền dữ liệu thế nào khi mất điện bất ngờ.',
        en: 'Shows how checkpoint frequency and WAL flushing physically balance commit latency against durability.',
      },
      estimatedTime: '20 min',
      level: 'reference',
    },
    {
      title: 'Use The Index, Luke! — SQL Indexing & Tuning',
      authorOrSource: 'Markus Winand',
      kind: 'blog',
      url: 'https://use-the-index-luke.com/',
      sectionHint: {
        vi: 'Đọc Ch. 1 (Anatomy of an Index) & Ch. 2 (The Where Clause — Leftmost Prefix)',
        en: 'Read Ch. 1 (Anatomy of an Index) and Ch. 2 (Where Clause & Composite Ordering)',
      },
      whyRead: {
        vi: 'Minh họa trực quan cực kỳ dễ nhớ vì sao leaf-node chain và composite ordering quyết định tốc độ SQL.',
        en: 'Visual walkthrough of B+Tree traversal, doubly-linked leaves, and why wrapping indexed columns in functions kills seeks.',
      },
      estimatedTime: '35 min',
      level: 'core',
    },
  ],
  resourceIds: ['sd-ddia', 'sd-postgres-indexes', 'sd-postgres-isolation', 'sd-use-the-index'],
};
