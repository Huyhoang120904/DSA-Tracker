import type { FoundationTopic } from '@/content/schema';

export const replicationShardingNosql: FoundationTopic = {
  id: 'sd-f-replication-sharding',
  order: 6,
  readMinutes: 28,
  shortTitle: {
    vi: 'Replication & Shard',
    en: 'Scale Databases',
  },
  badge: {
    vi: 'Nền tảng 06 · Scaling Data',
    en: 'Foundation 06 · Scaling Data',
  },
  title: {
    vi: 'Mở rộng Database: Replication, Quorums, Consistent Hashing, Sharding & NoSQL',
    en: 'Database Scaling: Replication, Quorums, Sharding, Consistent Hashing & NoSQL',
  },
  summary: {
    vi: 'Chọn đúng giữa SQL ACID và 4 họ NoSQL theo access pattern, nắm dị thường do replication lag (Read-Your-Writes, Monotonic Reads, Consistent Prefix), phân tích **Quorum `W+R>N`** (và lý do nó chưa chắc là linearizable!), Consistent Hashing + Virtual Nodes (`K/N`), hot partition salting và rủi ro cross-shard scatter-gather.',
    en: 'Select cleanly between ACID SQL and the 4 NoSQL families, handle replication-lag anomalies (RYOW, monotonic reads, consistent prefix), dissect **Dynamo Quorums (`W+R>N`)** and their caveats, master Consistent Hashing with virtual nodes (`K/N`), salt hot keys, and navigate online resharding.',
  },
  whyItMatters: {
    vi: 'Thêm node app stateless chỉ mất 30 giây, nhưng nhân bản và chia mảnh (shard) hàng chục TB dữ liệu đang nhận ghi thật là bài toán khó nhất trong System Design. Hiểu rõ lag, quorum caveats và hot partitions là thứ phân biệt một Senior Backend thực thụ với câu trả lời thuộc lòng.',
    en: 'Scaling stateless compute takes seconds; replicating and sharding terabytes of live mutable state is where real engineering begins. Knowing replication anomalies, quorum pitfalls, and hot-key skew separates lived experience from memorized buzzwords.',
  },
  concepts: [
    {
      heading: {
        vi: 'SQL (ACID) vs 4 họ NoSQL (Thiết kế theo Access Pattern)',
        en: 'SQL (ACID) vs the 4 NoSQL Families (Access-Pattern-First)',
      },
      explanation: {
        vi: 'Mặc định luôn bắt đầu với **PostgreSQL** — một node lớn xử lý mượt hàng chục nghìn read QPS và vài TB. Chỉ rẽ sang NoSQL khi mô hình truy vấn hoặc thông lượng ghi/phân bố toàn cầu thật sự đòi hỏi.',
        en: 'Default to **PostgreSQL** until measured constraints break single-primary ceilings. Choose a specialized NoSQL family only when access patterns, write scale, or multi-region availability justify losing relational joins.',
      },
      bullets: [
        {
          vi: 'Key-Value / Document (DynamoDB, MongoDB): Modeling **access-pattern-first** (`PK = USER#u1`, `SK = ORDER#ts#id`), tránh join runtime; hoàn hảo cho giỏ hàng, hồ sơ, đơn hàng theo khóa biết trước.',
          en: 'Key-Value / Document (DynamoDB/MongoDB): Design schemas **access-pattern-first** (`PK`/`SK` composites), trading ad-hoc joins for predictable ms keyed lookups.',
        },
        {
          vi: 'Wide-Column (Cassandra, ScyllaDB): LSM-tree không leader, ghi tuyến tính cực lớn, chia bucket theo thời gian `(channel_id, 10d_bucket)` để không phình partition vô hạn (Discord case study!).',
          en: 'Wide-Column (Cassandra/ScyllaDB): Leaderless LSM-tree built for massive writes and multi-region uptime — time-bucket partition keys (`(channel_id, bucket)`) to bound sizes.',
        },
        {
          vi: 'Search / Graph / Object: Elasticsearch (inverted index), Neo4j (nhiều bước traverse cạnh), S3 (blob rẻ độ bền 11 số 9). Đừng nhét ảnh 5 MB vào Postgres!',
          en: 'Search (ES), Graph (Neo4j), and Blob (S3) cover full-text, deep traversals, and massive unstructured media far better than OLTP rows.',
        },
      ],
    },
    {
      heading: {
        vi: 'Leader-Follower Replication & 3 Dị thường do Replication Lag',
        en: 'Leader-Follower Replication & Lag Anomalies',
      },
      explanation: {
        vi: 'Đa số hệ thống mở rộng đọc bằng **1 Leader (ghi) + N Read Replicas (đọc)**. Synchronous giữ RPO=0 nhưng chậm/chết nếu follower sập; Asynchronous nhanh nhất nhưng gây lag vài ms–giây, sinh ra 3 lỗi UX kinh điển.',
        en: 'Most web apps scale reads with **1 Leader + N Async Read Replicas**. Sync guarantees zero data loss at latency/availability cost; async stays fast yet introduces 3 classic stale-read anomalies.',
      },
      bullets: [
        {
          vi: '**Read-Your-Own-Writes (RYOW)**: User sửa tiểu sử rồi F5 bị đọc phải bản cũ từ replica lag → gắn mốc `ryow_until` (vài giây) để riêng author đọc từ leader.',
          en: '**Read-Your-Own-Writes**: Route a user’s own reads briefly to the leader (or replica caught up past `last_write_lsn`) right after they mutate data.',
        },
        {
          vi: '**Monotonic Reads**: F5 lần 1 trúng replica mới (`ts=10`), F5 lần 2 trúng replica lag (`ts=8`) → dữ liệu như **quay ngược thời gian**! Khắc phục bằng ghim user đọc cố định 1 replica (`hash(user_id)`).',
          en: '**Monotonic Reads**: Prevent "time moving backward" across lagging replicas by hashing each user consistently to the same read replica.',
        },
        {
          vi: '**Consistent Prefix Reads**: Câu trả lời của Bob đến replica trước câu hỏi của Alice (trong DB phân mảnh) — khắc phục bằng causal metadata / giữ chung partition hội thoại.',
          en: '**Consistent Prefix Reads**: In sharded setups, ensure replies never appear before their questions by keeping causal writes ordered together.',
        },
      ],
    },
    {
      heading: {
        vi: 'Leaderless Dynamo: Quorum `W + R > N`, Sloppy Quorums & Caveats',
        en: 'Leaderless Quorums (`W + R > N`), Anti-Entropy & Linearizability Caveats',
      },
      explanation: {
        vi: 'Hệ thống kiểu Dynamo/Cassandra không có leader duy nhất: client ghi thẳng tới `N` bản sao và chờ `W` xác nhận, đọc từ `R` bản sao và chọn bản có version mới nhất (**read repair**). Khi `W + R > N`, tập đọc và tập ghi **bắt buộc giao nhau** ít nhất 1 node.',
        en: 'Leaderless stores write to `N` replicas requiring `W` acks and read from `R` replicas, trusting `W + R > N` to guarantee overlap with at least one fresh copy (repaired via **read repair** + **Merkle-tree anti-entropy**).',
      },
      bullets: [
        {
          vi: 'Cân bằng điển hình (`N=3`): `W=2, R=2` (cân bằng chịu mất 1 node); `W=1, R=3` (ghi siêu nhanh, đọc chậm); `W=3, R=1` (đọc cực nhanh nhưng mất 1 node là ngừng ghi!).',
          en: 'Common `N=3` tunings: `(W=2, R=2)` survives 1 outage symmetrically; `(W=3, R=1)` accelerates reads but halts writes on any single node loss.',
        },
        {
          vi: '**CAVEAT QUAN TRỌNG (`W+R>N` ≠ Linearizable!)**: Ngay cả khi `W+R>N`, kết quả vẫn có thể bị stale khi: (1) có **Sloppy Quorum + Hinted Handoff** (ghi tạm sang node ngoài nhóm `N`), (2) ghi đồng thời xung đột dựa vào **LWW timestamp lệch đồng hồ**, (3) đọc thấy 1 bản mới giữa chừng khi chưa đủ `W` commit (node crash/rollback)!',
          en: '**Critical Caveat (`W+R>N` ≠ Linearizable!)**: Staleness still happens under **sloppy quorums / hinted handoff**, **concurrent writes resolved by skewed LWW timestamps**, or mid-flight failed writes without read-repair-before-return!',
        },
        {
          vi: 'Anti-Entropy bằng **Merkle Tree**: Các replica so sánh cây hash phân cấp để phát hiện và chỉ truyền đúng khối key bị lệch sau khi node chết sống lại.',
          en: '**Merkle-Tree Anti-Entropy**: Replicas compare compact hash trees in the background, streaming only mismatched key ranges during recovery.',
        },
      ],
    },
    {
      heading: {
        vi: 'Partitioning/Sharding, Consistent Hashing (VNodes) & Hot Partitions',
        en: 'Sharding, Consistent Hashing (VNodes) & Hot-Partition Mitigation',
      },
      explanation: {
        vi: 'Khi ghi vượt trần 1 leader hoặc dữ liệu vượt ổ đĩa 1 máy, ta chia mảnh (shard). Băm naive `hash(k) % N` di chuyển gần **100% keys** khi thêm/bớt 1 máy (`N → N+1`); **Consistent Hashing** trên vòng `0..2^32 - 1` chỉ di chuyển trung bình **`~K/N` keys**!',
        en: 'When single-primary writes or disk saturate, shard horizontally. Naive `hash(k) % N` reshuffles nearly **all keys** on resize; **Consistent Hashing** over a ring moves only **`~K/N` keys** when adding or dropping a node.',
      },
      bullets: [
        {
          vi: 'Virtual Nodes (VNodes): Gán mỗi máy vật lý `100–200` điểm ảo rải đều trên vòng hash → triệt tiêu lệch tải do phân bố ngẫu nhiên và tự chia gánh đều khi 1 node sập (thay vì dồn 100% vào node kế bên!).',
          en: 'Virtual Nodes (100–200 tokens/host) flatten ring variance and spread a dead node’s load across the entire cluster instead of overloading one neighbor.',
        },
        {
          vi: 'Range vs Hash Sharding: **Range** hỗ trợ range scan (`user_id 1..1M`) nhưng dính hot shard khi ID tăng đơn điệu (mọi ghi mới dồn vào shard cuối!). **Hash** trải đều ghi nhưng biến range query thành scatter-gather đắt đỏ.',
          en: '**Range sharding** supports fast scans yet suffers monotonic-key write hotspots; **hash sharding** balances writes evenly at the cost of cross-shard scatter-gather range queries.',
        },
        {
          vi: 'Xử lý **Hot Key / Celebrity Partition**: Thêm hậu tố ngẫu nhiên **salt** (`post_99#0..9`) để rải ghi ra 10 shard (khi đọc thì scatter đọc đủ 10 mảnh rồi gộp), hoặc tách **dedicated shard** cho tenant khổng lồ.',
          en: 'Mitigate viral/celebrity hotspots by **salting keys** (`key#0..9`) across shards (scatter-merge on read) or isolating whale tenants on dedicated partitions.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Trình tự trước khi đề xuất Sharding: (1) tối ưu index & query → (2) cache Redis → (3) read replicas → (4) scale up → (5) tách bảng/archive → **cuối cùng mới sharding**!',
      en: 'Climb the ladder before sharding: tune indexes → add Redis → read replicas → vertical scale → archive cold rows → **shard last**!',
    },
    {
      vi: 'Luôn kiểm tra `cardinality` và tính **đều** của Shard Key — tránh tuyệt đối `created_at` hoặc `country` (80% traffic dồn 1 nước) làm shard key.',
      en: 'Pick high-cardinality shard keys matching your dominant query path — never shard write-heavy tables on monotonic timestamps or skewed `country` codes.',
    },
    {
      vi: 'Khi phỏng vấn dùng `W+R>N`, hãy chủ động nói thêm câu: *"Quorum giao nhau không tự động cho linearizability nếu dùng sloppy quorum hoặc LWW timestamp!"*',
      en: 'Explicitly note in interviews that `W+R>N` overlap still violates linearizability under sloppy quorums or clock-skewed LWW.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Chiến lược chia / nhân bản', en: 'Replication / Sharding Strategy' },
      { vi: 'Tác động khi mở rộng / lỗi', en: 'Scaling & Failure Behavior' },
      { vi: 'Trade-off chính', en: 'Key Trade-Off' },
    ],
    rows: [
      {
        label: 'Sync Leader-Follower',
        metric: 'RPO = 0 · +1 RTT write',
        note: {
          vi: 'An toàn tiền tệ; follower treo làm chậm/chặn write leader.',
          en: 'Zero data loss; a stalled sync standby slows or blocks leader commits.',
        },
      },
      {
        label: 'Async Leader-Follower',
        metric: 'Fast write · lag ms–s',
        note: {
          vi: 'Tối ưu đọc; có rủi ro mất dữ liệu cuối & anomaly RYOW/Monotonic.',
          en: 'Fast writes and huge read scale; risks recent-write loss and stale reads.',
        },
      },
      {
        label: 'Leaderless Quorum (N=3)',
        metric: 'W=2, R=2 (survives 1 down)',
        note: {
          vi: 'Sẵn sàng cao đa vùng; giải quyết xung đột phức tạp (LWW/CRDT/Vector Clock).',
          en: 'High multi-region write uptime; requires conflict handling (not ACID joins).',
        },
      },
      {
        label: 'Consistent Hashing + VNodes',
        metric: '~K/N keys moved on resize',
        note: {
          vi: 'Mở rộng ngang mượt mà; cần router/metadata ring và tránh hot keys.',
          en: 'Smooth cluster resizing; loses cross-shard range scans and SQL joins.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Consistent Hashing Ring với Virtual Nodes (Python tối giản)',
        en: 'Consistent Hashing Ring with Virtual Nodes (Minimal Python)',
      },
      complexity: 'O(log(N·V)) lookup',
      code: `import bisect, hashlib

class ConsistentHashRing:
    def __init__(self, vnodes: int = 128):
        self.vnodes = vnodes
        self.keys: list[int] = []
        self.nodes: dict[int, str] = {}

    def _hash(self, s: str) -> int:
        return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)

    def add_node(self, node: str) -> None:
        for i in range(self.vnodes):
            h = self._hash(f"{node}#v{i}")
            self.nodes[h] = node
            bisect.insort(self.keys, h)

    def get_node(self, item_key: str) -> str:
        idx = bisect.bisect(self.keys, self._hash(item_key)) % len(self.keys)
        return self.nodes[self.keys[idx]]

# Key remapping: modulo N moves ~(N-1)/N keys; ring moves only ~1/N keys!`,
    },
  ],
  pitfalls: [
    {
      vi: 'Shard sớm khi DB chỉ 150 GB và 2k QPS — phải trả giá đắt bằng mất JOIN, mất foreign key và transaction 2PC/Saga phức tạp.',
      en: 'Premature sharding forfeits SQL joins, unique constraints, and ACID transactions before vertical scaling is remotely exhausted.',
    },
    {
      vi: 'Quên giới hạn kích thước partition trong Cassandra/DynamoDB (ví dụ gom 100 triệu tin nhắn của 1 channel chung 1 partition key không time-bucket).',
      en: 'Unbounded partition keys (e.g., all lifetime messages for one channel) create giant hot shards that crash nodes during compactions.',
    },
    {
      vi: 'Tin rằng `hash(k) % N` dễ làm nên dùng cho cụm cache phân tán — mỗi lần autoscale làm cache miss đồng loạt **`~90%`**, đánh sập DB!',
      en: 'Using `hash(k) % N` on distributed caches triggers a **`~(N-1)/N` cold-miss storm** every time one node restarts or autoscales.',
    },
    {
      vi: 'Đổi shard key giữa chừng bằng cách ngắt kết nối ghi (cần dual-write + backfill + checksum verify + atomic cutover).',
      en: 'Offline resharding causes hours of downtime; real migrations use dual-writes, throttled backfills, shadow checks, and gradual cutover.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f6r-q1',
      question: {
        vi: 'Trong cụm cache 10 node dùng `hash(k) % 10`, nếu thêm node thứ 11, xấp xỉ bao nhiêu % keys bị đổi chỗ? Còn với Consistent Hashing?',
        en: 'Adding an 11th node to a 10-node cluster reshuffles roughly what % of keys under `hash % N` vs Consistent Hashing?',
      },
      answer: {
        vi: '`hash % N` di chuyển xấp xỉ **`~91%`** (`10/11` keys!), gây bão cache miss; Consistent Hashing chỉ di chuyển **`~9%`** (`1/11` keys)!',
        en: 'Naive modulo remaps **`~91%`** (`10/11`) of keys causing a miss storm; Consistent Hashing moves only **`~9%`** (`1/11`)!',
      },
    },
    {
      id: 'sd-f6r-q2',
      question: {
        vi: 'Tại sao cấu hình `N=3, W=2, R=2` trên hệ thống leaderless vẫn CÓ THỂ trả về dữ liệu cũ (stale)?',
        en: 'Why can a leaderless `N=3, W=2, R=2` quorum still return stale values despite `W + R > N`?',
      },
      answer: {
        vi: 'Do (1) **sloppy quorum** ghi vào node dự phòng ngoài nhóm gốc, (2) đồng hồ lệch làm LWW chọn sai bản mới nhất trong các lệnh ghi đồng thời, hoặc (3) lỗi giữa chừng khiến 1 bản ghi dở vẫn được đọc trước khi sync xong.',
        en: 'Sloppy quorums writing to fallback hosts, skewed LWW timestamps picking older concurrent writes, or partial-write visibility anomalies all break strict linearizability.',
      },
    },
    {
      id: 'sd-f6r-q3',
      question: {
        vi: 'Cách thiết kế khóa `messages` kiểu Discord để không bao giờ bị partition quá lớn?',
        en: 'How did Discord bound Cassandra/ScyllaDB partition sizes for giant active chat channels?',
      },
      answer: {
        vi: 'Dùng composite partition key **`((channel_id, bucket), message_id)`**, trong đó `bucket` là cửa sổ thời gian (vd 10 ngày suy ra từ timestamp của Snowflake ID) — mọi partition đều nhỏ gọn, cố định kích thước.',
        en: 'Composite partition key **`((channel_id, bucket), message_id)`** where `bucket` derives a fixed 10-day window from the Snowflake ID, capping every partition cleanly.',
      },
    },
    {
      id: 'sd-f6r-q4',
      question: {
        vi: 'Sự khác biệt giữa **Read-Your-Own-Writes** và **Monotonic Reads** là gì?',
        en: 'What distinguishes **Read-Your-Own-Writes** from **Monotonic Reads**?',
      },
      answer: {
        vi: 'RYOW đảm bảo chính **bạn** luôn thấy thay đổi **bạn** vừa ghi. Monotonic Reads đảm bảo mọi lượt đọc liên tiếp của bạn (kể cả bài do **người khác** đăng) không bao giờ nhảy ngược về quá khứ khi hit replica lag.',
        en: 'RYOW guarantees you see your **own** updates immediately; Monotonic Reads guarantee **subsequent reads never go backward in time** across differently lagging replicas.',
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
        vi: 'Chapter 5 (Replication: Lag Anomalies & Quorums) & Chapter 6 (Partitioning & Rebalancing)',
        en: 'Chapter 5 (Replication: Lag Anomalies, Quorums) and Chapter 6 (Partitioning & Rebalancing)',
      },
      whyRead: {
        vi: 'Phân tích cực kỳ sắc bén lý do `W+R>N` chưa đảm bảo linearizability và các cạm bẫy khi chọn shard key / secondary index phân tán.',
        en: 'Definitive walkthrough of replication anomalies, quorum pitfalls, leaderless anti-entropy, and global vs local secondary indexes.',
      },
      estimatedTime: '90 min',
      level: 'core',
    },
    {
      title: 'Amazon’s Dynamo: Highly Available Key-Value Store (2007)',
      authorOrSource: 'Werner Vogels (Amazon)',
      kind: 'paper',
      url: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      sectionHint: {
        vi: 'Đọc phần Consistent Hashing, Sloppy Quorum, Hinted Handoff và Merkle Trees',
        en: 'Focus on Consistent Hashing, Sloppy Quorums, Hinted Handoff, and Merkle Anti-Entropy',
      },
      whyRead: {
        vi: 'Bài gốc sinh ra cả hệ sinh thái Cassandra / Riak / Dynamo — hiểu rõ nguồn gốc trade-off AP để luôn có lời giải sắc bén.',
        en: 'The seminal AP database blueprint explaining every mechanism powering Cassandra, ScyllaDB, and Riak.',
      },
      estimatedTime: '20 min',
      level: 'deep',
    },
    {
      title: 'A Guide to Consistent Hashing',
      authorOrSource: 'Toptal Engineering',
      kind: 'blog',
      url: 'https://www.toptal.com/big-data/consistent-hashing',
      sectionHint: {
        vi: 'Xem phần hình minh họa vòng hash và vai trò virtual nodes (replicas trên ring)',
        en: 'Read ring traversal visuals and virtual-node balancing distribution',
      },
      whyRead: {
        vi: 'Củng cố trực quan tại sao virtual nodes triệt tiêu điểm nóng khi số máy vật lý còn nhỏ.',
        en: 'Visual intuition explaining why vnodes eliminate ring skew and spread dead-node traffic evenly.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'AWS DynamoDB — Best Practices for Designing NoSQL',
      authorOrSource: 'AWS Documentation',
      kind: 'docs',
      url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html',
      sectionHint: {
        vi: 'Đọc tư duy "NoSQL != relational without joins" và composite sort keys',
        en: 'Read Access-Pattern modeling, uniform partition keys, and composite sort-key design',
      },
      whyRead: {
        vi: 'Dạy cách thiết kế bảng NoSQL thật theo access pattern thay vì bê nguyên tư duy 3NF sang DynamoDB.',
        en: 'Concrete mental shift from normalized SQL modeling to hot-partition-free NoSQL single-table schemas.',
      },
      estimatedTime: '20 min',
      level: 'reference',
    },
    {
      title: 'How Discord Stores Trillions of Messages',
      authorOrSource: 'Discord Engineering',
      kind: 'blog',
      url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages',
      sectionHint: {
        vi: 'Đọc hành trình MongoDB → Cassandra → ScyllaDB, Request Coalescing và bucket key',
        en: 'Focus on the MongoDB → Cassandra → ScyllaDB migration, tombstones, and hot-partition fixes',
      },
      whyRead: {
        vi: 'Case study production bậc nhất kết hợp đầy đủ storage engine LSM, time-bucketing, hot keys và GC pauses.',
        en: 'Unmatched real-world war story uniting LSM compaction, tombstones, GC pauses, and request coalescing.',
      },
      estimatedTime: '20 min',
      level: 'deep',
    },
  ],
  resourceIds: ['sd-ddia', 'sd-dynamo-paper', 'sd-consistent-hashing', 'sd-dynamodb-modeling', 'sd-discord-messages'],
};
