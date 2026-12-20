import { defineWeek, type DesignLesson } from '@/content/schema';

export const week07 = defineWeek<DesignLesson>({
  week: 7,
  phase: 2,
  title: {
    vi: 'Phân mảnh & Nhân bản (Partitioning & Replication)',
    en: 'Partitioning & Replication',
  },
  subtitle: {
    vi: 'Nhân bản tăng độ sẵn sàng, shard bằng consistent hashing và tinh chỉnh quorum.',
    en: 'Replicate for availability, shard with consistent hashing, and tune quorums.',
  },
  shortLabel: {
    vi: 'Phân mảnh & Nhân bản',
    en: 'Partitioning & Replication',
  },
  topicKey: 'Partitioning & Replication',
  focusPatterns: ['Consistent Hashing', 'Leader-Follower Lag', 'Quorum (N, R, W)', 'Online Resharding'],
  prerequisites: [4],
  mindmap: { cx: 624, y: 440 },
  resourceIds: [
    'sd-consistent-hashing',
    'sd-dynamo-paper',
    'sd-ddia',
    'sd-hello-core-concepts',
    'sd-primer',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Bài báo Amazon Dynamo (2007)',
      en: 'Case Study: Amazon Dynamo Paper (2007)',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Consistent hashing kèm virtual nodes chia đều tải giữa phần cứng khác nhau và giảm tối đa lượng key phải di chuyển.',
        en: 'Consistent hashing with virtual nodes distributes load evenly across heterogeneous hardware and minimizes key movement.',
      },
      {
        vi: 'Quorum không leader (leaderless): W + R > N tạo vùng giao nhau; sloppy quorum + hinted handoff giữ hệ thống luôn ghi được khi đứt mạng.',
        en: 'Leaderless quorum tuning: W + R > N achieves overlap; sloppy quorums + hinted handoff preserve availability during partitions.',
      },
      {
        vi: 'Vector clock phát hiện ghi đồng thời; Dynamo ưu tiên giỏ hàng "luôn ghi được" và xử lý xung đột khi đọc.',
        en: 'Vector clocks detect concurrent writes; Dynamo prioritizes "always writable" shopping carts and resolves conflicts on read.',
      },
      {
        vi: 'Anti-entropy dùng Merkle tree âm thầm sửa sai lệch giữa các replica ở background.',
        en: 'Anti-entropy via Merkle trees repairs silently diverged replicas in the background.',
      },
    ],
    interviewPrompt: {
      vi: 'Giải thích cơ chế N=3, W=2, R=2 khi 1 node sập, và vì sao sloppy quorum có thể tạm thời trả dữ liệu cũ.',
      en: 'Explain how N=3, W=2, R=2 behaves during a node outage, and why sloppy quorum can temporarily return stale data.',
    },
    resourceIds: ['sd-dynamo-paper', 'sd-consistent-hashing', 'sd-ddia'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 6,
    mentalModel: {
      vi: 'Một máy database duy nhất rồi sẽ chạm hai trần: trần **đọc/độ sẵn sàng** (giải quyết bằng Replication — nhiều bản sao của cùng dữ liệu) và trần **ghi/dung lượng ổ đĩa** (giải quyết bằng Partitioning/Sharding — chia dữ liệu thành nhiều mảnh khác nhau). Hầu hết hệ thống lớn dùng đồng thời cả hai: mỗi shard là một nhóm replica.',
      en: 'A single database node eventually hits two walls: a **read/availability ceiling** (solved by Replication — multiple copies of the same data) and a **write/storage ceiling** (solved by Partitioning/Sharding — splitting data into disjoint slices). Real large-scale systems combine both: every shard is itself a replicated group.',
    },
    analogy: {
      vi: 'Replication giống việc in nhiều bản sao của cùng một cuốn sách đặt ở nhiều chi nhánh thư viện (đọc nhanh hơn và không mất khi cháy 1 chi nhánh, nhưng mỗi khi sửa trang nào phải đồng bộ mọi bản). Sharding giống việc chia bộ bách khoa toàn thư A–Z vào 26 ngăn khác nhau (tăng dung lượng và nhiều người cùng ghi được, nhưng tìm chéo ngăn sẽ tốn công).',
      en: 'Replication is printing multiple copies of the same book across branch libraries (faster reads and survival if one burns, but edits must propagate to all copies). Sharding is splitting an A–Z encyclopedia across 26 separate shelves (more storage and parallel writes, but cross-shelf queries get harder).',
    },
    diagramCaption: {
      vi: 'Vòng băm nhất quán (Consistent Hash Ring) với virtual nodes phân phối đều shard trên các node vật lý; mỗi key được nhân bản sang N node kế tiếp theo chiều kim đồng hồ và điều phối qua quorum (R + W > N).',
      en: 'A Consistent Hash Ring with virtual nodes spreads partitions evenly across physical nodes; each key replicates to the next N clockwise nodes and coordinates reads/writes via quorums (R + W > N).',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Tải đọc cao (90%+), ghi tập trung vừa phải, cần SQL ACID',
          en: 'Read-heavy (90%+), moderate writes, need SQL ACID',
        },
        pattern: 'Leader-Follower + Read Replicas',
        complexity: 'Read scales O(R) · Write O(1)',
        why: {
          vi: 'Dễ triển khai và giữ mô hình transaction đơn giản ở leader.',
          en: 'Simple to operate while preserving clean single-node transactions on the leader.',
        },
      },
      {
        signal: {
          vi: 'Ghi phân tán nhiều lục địa, cần độ trễ ghi nội vùng thấp',
          en: 'Multi-region writes needing low local write latency',
        },
        pattern: 'Multi-Leader Replication',
        complexity: 'Low local latency · Conflict risk',
        why: {
          vi: 'Mỗi region nhận ghi cục bộ nhưng phải giải quyết xung đột (LWW/CRDT/merge).',
          en: 'Each region accepts local writes at the cost of handling concurrent write conflicts.',
        },
      },
      {
        signal: {
          vi: 'Ưu tiên luôn ghi được (always-on), chấp nhận nhất quán cuối cùng',
          en: 'Always-writable availability with tunable eventual consistency',
        },
        pattern: 'Leaderless + Quorum (N, R, W)',
        complexity: 'R + W > N overlap',
        why: {
          vi: 'Không có điểm lỗi leader duy nhất; dùng hinted handoff & anti-entropy để hội tụ.',
          en: 'No single leader bottleneck; hinted handoff and anti-entropy repair divergent replicas.',
        },
      },
      {
        signal: {
          vi: 'Cần thêm/bớt node storage mà không phải di chuyển lại toàn bộ key',
          en: 'Add/remove storage nodes without moving every key',
        },
        pattern: 'Consistent Hashing + Vnodes',
        complexity: 'Moves ~K/N keys · O(log V) lookup',
        why: {
          vi: 'Chỉ khoảng 1/N lượng key phải di dời khi thay đổi kích thước cụm.',
          en: 'Only ~1/N keys relocate during cluster scaling, and vnodes curb hot-spot skew.',
        },
      },
      {
        signal: {
          vi: 'Truy vấn theo khoảng thời gian/ID (range scan) rất phổ biến',
          en: 'Frequent range scans over timestamp or sequential IDs',
        },
        pattern: 'Range Partitioning (or Compound Key)',
        complexity: 'Fast range scan · Risk: write hot spot',
        why: {
          vi: 'Giữ key kề nhau trên cùng shard, nhưng cần salt/prefix nếu toàn bộ write đổ vào tail.',
          en: 'Keeps adjacent keys co-located, though hot-tail writes need salting or composite keys.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Vòng Consistent Hashing với Virtual Nodes (Python)',
        en: 'Consistent Hashing Ring with Virtual Nodes (Python)',
      },
      code: `import bisect, hashlib

class ConsistentHashRing:
    def __init__(self, nodes: list[str], vnodes: int = 150):
        self.vnodes = vnodes
        self.ring: list[int] = []
        self.owners: dict[int, str] = {}
        for node in nodes:
            self.add_node(node)

    def _hash(self, key: str) -> int:
        return int(hashlib.md5(key.encode()).hexdigest()[:8], 16)

    def add_node(self, node: str) -> None:
        for i in range(self.vnodes):
            h = self._hash(f"{node}#vn{i}")
            bisect.insort(self.ring, h)
            self.owners[h] = node

    def get_preference_list(self, key: str, n: int = 3) -> list[str]:
        """Return N distinct physical nodes clockwise from hash(key)."""
        idx = bisect.bisect_left(self.ring, self._hash(key))
        replicas: list[str] = []
        seen: set[str] = set()
        for step in range(len(self.ring)):
            node = self.owners[self.ring[(idx + step) % len(self.ring)]]
            if node not in seen:
                seen.add(node)
                replicas.append(node)
                if len(replicas) == n:
                    break
        return replicas`,
    },
    dryRun: {
      input: 'Cluster = [A, B, C, D], N=3, W=2, R=2. Put("cart:u9", v2) while node C is temporarily down.',
      steps: [
        {
          vi: 'Coordinator tính hash("cart:u9") và tìm preference list gồm 3 node vật lý đầu tiên: [B, C, D].',
          en: 'Coordinator hashes "cart:u9" and derives the clockwise preference list: [B, C, D].',
        },
        {
          vi: 'Ghi v2 tới B (ACK OK), tới C (timeout — node C đang lỗi), và tới D (ACK OK).',
          en: 'Coordinator sends v2 to B (ACK OK), C (timeout — unreachable), and D (ACK OK).',
        },
        {
          vi: 'Sloppy quorum: node E kế tiếp tạm nhận bản ghi v2 kèm nhãn hint "cho node C" (hinted handoff), nên đủ W=2 (thậm chí 3) ACK → trả thành công cho client.',
          en: 'Sloppy quorum: backup node E accepts v2 tagged with a hint for C (hinted handoff), satisfying W=2 and returning success.',
        },
        {
          vi: 'Client tiếp theo gọi GET("cart:u9") với R=2: coordinator đọc từ B (v2) và D (v2) — vì R+W = 4 > 3 nên luôn giao nhau ít nhất 1 node có v2.',
          en: 'A subsequent GET("cart:u9") with R=2 reads from B (v2) and D (v2); R+W = 4 > 3 guarantees overlap with the latest write.',
        },
        {
          vi: 'Khi node C sống lại, node E chuyển trả bản ghi v2 về C; Merkle tree anti-entropy chạy nền rà soát và vá mọi sai lệch còn sót.',
          en: 'When C recovers, E replays the hinted write to C; background Merkle-tree anti-entropy reconciles any remaining drift.',
        },
      ],
      output: 'Write succeeds despite node C outage; strict read returns v2 (under non-sloppy quorum).',
    },
    pitfalls: [
      {
        vi: 'Dùng `hash(key) % N` cố định để shard: khi thêm 1 node từ N=10 lên 11, khoảng ~91% key đổi vị trí cùng lúc, gây bão di chuyển dữ liệu và cache miss toàn hệ thống.',
        en: 'Sharding via naive `hash(key) % N`: growing from 10 to 11 nodes remaps ~91% of keys, triggering a massive data migration and cache miss storm.',
      },
      {
        vi: 'Quên hiện tượng **replication lag** khi định tuyến read-after-write sang read replica bất đồng bộ → user vừa đăng bài xong F5 lại không thấy bài của chính mình.',
        en: 'Forgetting **replication lag** when routing immediate reads to async replicas → users refresh right after posting and briefly cannot see their own update.',
      },
      {
        vi: 'Chọn shard key không đều (ví dụ `country` hay `created_date` tăng dần): một shard chứa toàn bộ traffic của Mỹ hoặc ngày hôm nay thành hot partition trong khi các shard khác rảnh rỗi.',
        en: 'Picking a skewed shard key (like `country` or monotonically increasing `created_date`): one hot partition saturates while other shards sit idle.',
      },
      {
        vi: 'Tin rằng `R + W > N` LUÔN đảm bảo tính linearizable trong mọi trường hợp — thực tế, nếu có sloppy quorum, network partition hoặc đồng hồ lệch khi LWW ghi đè, vẫn có thể xảy ra stale read.',
        en: 'Assuming `R + W > N` always gives linearizability — sloppy quorums, concurrent writes, network partitions, and clock-skewed LWW can still return stale values.',
      },
      {
        vi: 'Split-brain trong leader-follower: khi failover vội mà leader cũ chưa thực sự chết, cả hai cùng nhận ghi và ghi đè dữ liệu của nhau nếu thiếu quorum/fencing.',
        en: 'Split-brain during failover: if an old leader stays alive after a new one is promoted without quorum/fencing, both accept diverging writes.',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w6-replication-models',
        title: {
          vi: 'Ba mô hình Replication & Cách xử lý Replication Lag',
          en: 'Three Replication Topologies & Handling Replication Lag',
        },
        explanation: {
          vi: 'Theo *Designing Data-Intensive Applications* (DDIA), gần như mọi hệ cơ sở dữ liệu phân tán đều chọn một trong ba kiểu nhân bản: **Single-Leader** (mọi write đi qua 1 leader duy nhất), **Multi-Leader** (nhiều node cùng nhận write, thường mỗi datacenter 1 leader), và **Leaderless** (client/coordinator ghi thẳng đến nhiều replica cùng lúc theo quorum). Lựa chọn mô hình đồng bộ (synchronous) hay bất đồng bộ (asynchronous) quyết định độ bền dữ liệu so với độ trễ ghi.',
          en: 'As *Designing Data-Intensive Applications* (DDIA) frames it, almost every distributed database uses one of three replication topologies: **Single-Leader** (all writes hit one primary), **Multi-Leader** (multiple writable nodes, typically one per datacenter), or **Leaderless** (clients/coordinators write directly to multiple replicas via quorums). Synchronous vs. asynchronous replication then trades write durability against tail latency.',
        },
        bullets: [
          {
            vi: 'Read-your-writes consistency: đọc dữ liệu mà chính user có thể vừa sửa (hồ sơ, bài mới) từ leader trong vài giây đầu sau write, hoặc lưu `last_write_lsn` ở client/session.',
            en: 'Read-your-writes consistency: route a user’s reads of their own recently edited objects to the leader (or check a replication watermark/`last_write_lsn`).',
          },
          {
            vi: 'Monotonic reads: tránh việc F5 lần 1 đọc replica A (mới) rồi F5 lần 2 đọc replica B (cũ hơn) làm dữ liệu "đi ngược thời gian" — ghim mỗi user vào cùng 1 replica theo `hash(user_id)`.',
            en: 'Monotonic reads: prevent data from "moving backward in time" across refreshes by pinning each user to a consistent replica via `hash(user_id)`.',
          },
          {
            vi: 'Failover an toàn: dùng bán đồng bộ (semi-sync: 1 replica sync + các replica khác async) để tránh vừa chậm vô hạn khi 1 replica chết, vừa giảm RPO về ~0.',
            en: 'Safe durability: semi-synchronous replication (1 sync replica, rest async) balances RPO≈0 against avoiding total write stalls when any single follower lags.',
          },
        ],
        keyInsight: {
          vi: 'Đừng bao giờ bật synchronous replication cho *tất cả* follower: chỉ cần một ổ đĩa chậm ở một AZ là toàn bộ hệ thống ngừng nhận write.',
          en: 'Never replicate synchronously to *every* follower: one degraded disk or AZ would halt writes for the entire cluster.',
        },
        complexityTable: [
          {
            operation: 'Single-Leader (Async)',
            average: 'Write fast · RPO > 0',
            worst: 'Lag / failover data loss',
            note: {
              vi: 'Mặc định cho hầu hết app OLTP',
              en: 'Default choice for most OLTP systems',
            },
          },
          {
            operation: 'Single-Leader (Semi-Sync)',
            average: 'Write +1 RTT · RPO ≈ 0',
            worst: 'Failover promotes sync follower',
            note: {
              vi: 'An toàn hơn mà không khóa toàn cụm',
              en: 'Strong durability without blocking on all followers',
            },
          },
          {
            operation: 'Multi-Leader',
            average: 'Local DC write latency',
            worst: 'Write conflicts to resolve',
            note: {
              vi: 'Hợp đa vùng địa lý / offline-first',
              en: 'Best for multi-region or offline-first apps',
            },
          },
          {
            operation: 'Leaderless (Dynamo)',
            average: 'Always writable (W=1/2)',
            worst: 'Stale reads / sibling merge',
            note: {
              vi: 'Không có leader failover pause',
              en: 'No single leader failover interruption',
            },
          },
        ],
      },
      {
        id: 'sd-w6-sharding-strategies',
        title: {
          vi: 'Sharding: Range vs Hash vs Directory & Khắc phục Hot Partition',
          en: 'Sharding Strategies: Range vs Hash vs Directory & Hot Partitions',
        },
        explanation: {
          vi: 'Partitioning chia một bảng/collection khổng lồ thành các shard nhỏ vừa một máy. **Range sharding** gom các key kề nhau (ví dụ `A–F`, `G–M`, hoặc theo ngày) nên cực tốt cho range query, nhưng dễ dồn toàn bộ write mới vào shard cuối. **Hash sharding** băm key để rải đều traffic nhưng đánh mất thứ tự tự nhiên (phải scatter-gather nếu truy vấn theo khoảng). **Directory sharding** giữ một bảng ánh xạ tra cứu riêng (như Vitess/metadata service), linh hoạt nhất nhưng thêm 1 hop và cần bảng ánh xạ có độ sẵn sàng cao.',
          en: 'Partitioning splits a massive dataset into shards that fit on individual machines. **Range sharding** keeps adjacent keys together (ideal for range scans) but invites hot spots on monotonically increasing keys. **Hash sharding** flattens write skew at the expense of losing range ordering (range queries must scatter-gather). **Directory sharding** keeps an explicit lookup table for maximum placement flexibility, adding one routing hop and requiring a highly available metadata tier.',
        },
        bullets: [
          {
            vi: 'Compound key (`tenant_id` hash + `timestamp` range): mô hình vàng trong DynamoDB/Cassandra — vừa phân bố đều theo tenant, vừa range-scan cực nhanh bên trong từng tenant.',
            en: 'Composite key (hashed `partition_key` + sorted `clustering_key`): the DynamoDB/Cassandra sweet spot — balanced across shards with fast time-range scans inside each partition.',
          },
          {
            vi: 'Salting (write sharding): khi 1 celebrity user tạo hot partition, gắn hậu tố ngẫu nhiên `0..K-1` vào key khi ghi và đọc gộp cả `K` shard khi cần.',
            en: 'Key salting (write sharding): when one celebrity key saturates a shard, append a random suffix `0..K-1` on write and fan-out/aggregate across `K` partitions on read.',
          },
          {
            vi: 'Secondary indexes trên hệ sharded: **local index** (ghi nhanh, đọc phải scatter-gather mọi shard) đối lập **global index** (đọc 1 shard, ghi phân tán phức tạp và có thể trễ).',
            en: 'Sharded secondary indexes: **local** (fast writes, scatter-gather reads) vs. **global** (single-shard reads, distributed async index updates).',
          },
        ],
        keyInsight: {
          vi: 'Chọn shard key luôn bắt đầu từ **truy vấn quan trọng nhất (access pattern)** và **mức độ phân bố ghi**, chứ không phải vì trường đó nhìn đẹp trong lược đồ ER.',
          en: 'Always pick your shard key from your dominant **access pattern** and **write cardinality**, never because it looks tidy on an ER diagram.',
        },
      },
      {
        id: 'sd-w6-consistent-hashing',
        title: {
          vi: 'Consistent Hashing, Virtual Nodes & Resharding không downtime',
          en: 'Consistent Hashing, Virtual Nodes & Zero-Downtime Resharding',
        },
        explanation: {
          vi: 'Trong Consistent Hashing, cả key lẫn storage node được băm lên cùng một vòng số nguyên `[0, 2³² - 1]`. Mỗi key thuộc về node đầu tiên gặp phải khi đi theo chiều kim đồng hồ. Khi chỉ đặt mỗi node vật lý tại 1 điểm trên vòng, tải thường bị lệch nặng (một node có thể ôm gấp 3× dữ liệu node kia) và khi 1 node sập, toàn bộ tải dồn sang đúng 1 hàng xóm kế tiếp. **Virtual nodes (vnodes)** chia mỗi máy thành 100–200 điểm trải khắp vòng, làm sai số tải giảm xuống chỉ còn vài phần trăm và chia đều tải cứu hộ khi có máy chết.',
          en: 'Consistent hashing maps both keys and storage nodes onto the same ring `[0, 2³² - 1]`; each key belongs to the first clockwise node. Placing one token per physical host causes severe skew (one node may hold 3× another’s load) and dumps an entire dead host’s traffic onto a single neighbor. **Virtual nodes (vnodes)** assign 100–200 ring tokens per host, flattening skew to a few percent and spreading recovery load evenly across the cluster.',
        },
        bullets: [
          {
            vi: 'Heterogeneous hardware: máy có RAM/SSD gấp đôi chỉ cần được cấp gấp đôi số lượng vnodes.',
            en: 'Heterogeneous hardware: a server with 2× RAM/SSD simply receives 2× as many vnodes.',
          },
          {
            vi: 'Fixed-partition rebalancing (Dynamo chiến lược 3 / Kafka / Redis Cluster 16,384 hash slots): tạo sẵn số slot cố định (ví dụ 4,096 hoặc 16,384) ngay từ ngày đầu; khi scale chỉ chuyển quyền sở hữu cả slot thay vì băm lại từng key.',
            en: 'Fixed hash slots (Redis Cluster’s 16,384 slots, Dynamo strategy 3): pre-create a fixed set of logical partitions up front so scaling moves whole slots cleanly instead of re-scanning key ranges.',
          },
          {
            vi: 'Double-write migration (resharding SQL không downtime): bật dual-write vào cả shard cũ & mới → backfill lịch sử theo lô → chạy shadow compare đối chiếu → chuyển read dần sang shard mới → tắt dual-write.',
            en: 'Zero-downtime SQL resharding: enable dual-writes to old & new shards → backfill historical rows in batches → shadow-verify parity → ramp reads to new shard → cut over.',
          },
        ],
        keyInsight: {
          vi: 'Ở production, đừng chọn "tự động split bất ngờ giữa giờ cao điểm" — đa số hệ thống lớn (Redis Cluster, Cassandra, Vitess) tách riêng khái niệm **logical partition** (cố định/ổn định) khỏi **physical node** (thêm/bớt linh hoạt).',
          en: 'Decouple **logical partitions** (stable count like 16,384 slots) from **physical nodes** (scaled dynamically) so rebalancing is predictable and operational.',
        },
      },
      {
        id: 'sd-w6-quorums-anti-entropy',
        title: {
          vi: 'Quorums (N, R, W), Sloppy Quorum, Hinted Handoff & Merkle Trees',
          en: 'Quorums (N, R, W), Sloppy Quorum, Hinted Handoff & Merkle Trees',
        },
        explanation: {
          vi: 'Trong kho key-value kiểu Dynamo, hệ thống không cần bầu leader mà dùng bộ ba thông số `(N, R, W)`. `N` là hệ số nhân bản (thường là 3), `W` là số replica phải ACK trước khi ghi thành công, và `R` là số replica phải trả lời khi đọc. Nếu đặt `R + W > N` (ví dụ `N=3, W=2, R=2`), tập đọc và tập ghi bắt buộc giao nhau ít nhất 1 node có phiên bản mới. Nếu một vài node chết, **sloppy quorum + hinted handoff** vẫn giữ hệ thống ghi được, còn **read repair** và **Merkle trees** lo việc đồng bộ ngược về sau.',
          en: 'Dynamo-style key-value stores drop leaders in favor of tunable `(N, R, W)` quorums. `N` is the replication factor (commonly 3), `W` is the write acknowledgements required, and `R` is the read responses gathered. Choosing `R + W > N` (e.g. `N=3, W=2, R=2`) forces read and write sets to overlap on at least one up-to-date replica. When replicas go down, **sloppy quorums + hinted handoff** keep writes alive while **read repair** and **Merkle trees** heal divergence.',
        },
        bullets: [
          {
            vi: 'Đánh đổi cấu hình: `W=1, R=N` tối ưu ghi cực nhanh (analytics/log); `W=N, R=1` tối ưu đọc cực nhanh nhưng 1 node chết là kẹt ghi; `W=2, R=2, N=3` là điểm cân bằng chuẩn.',
            en: 'Tuning trade-offs: `W=1, R=N` gives ultra-fast writes; `W=N, R=1` gives fast single-node reads (but any dead node blocks writes); `W=2, R=2, N=3` is the balanced default.',
          },
          {
            vi: 'Read repair: khi đọc từ `R` replica và phát hiện node B có version cũ hơn node A, coordinator trả bản mới cho client đồng thời gửi bất đồng bộ bản mới ghi đè lên node B.',
            en: 'Read repair: when a read observes one replica holding an older version, the coordinator returns the fresh value to the client and asynchronously updates the stale replica.',
          },
          {
            vi: 'Merkle tree anti-entropy: mỗi node băm phân cấp dữ liệu của một khoảng key thành cây hash; so sánh hai node chỉ cần đi từ root xuống nhánh khác nhau, tốn ít băng thông thay vì truyền toàn bộ database.',
            en: 'Merkle-tree anti-entropy: replicas compare hierarchical hash trees of key ranges, transferring only the specific subtrees that diverged instead of scanning entire datasets.',
          },
        ],
        keyInsight: {
          vi: 'Quorum `N=3, W=2, R=2` giải quyết tính chịu lỗi đọc/ghi hàng ngày, nhưng **chưa bao giờ** thay thế hoàn toàn giao thức đồng thuận (như Raft) nếu bạn cần ràng buộc giao dịch kiểu "chỉ 1 người được mua vé cuối".',
          en: 'Strict-looking quorums (`N=3, W=2, R=2`) boost availability and reduce staleness, but never replace consensus protocols (like Raft) for strict single-writer invariants such as seat booking.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w6-q1',
        quote: {
          vi: 'Bài báo Dynamo (2007) nêu triết lý cốt lõi của Amazon: hệ thống giỏ hàng phải luôn chấp nhận ghi ngay cả khi có lỗi mạng/máy chủ, vì không ghi được đơn hàng đồng nghĩa mất doanh thu trực tiếp — do đó Dynamo chọn eventual consistency, sloppy quorum và đẩy bước gộp xung đột lên tầng ứng dụng.',
          en: 'The 2007 Dynamo paper states Amazon’s pragmatic trade-off: a shopping cart must stay always-writable even during failures because rejected writes directly lose revenue — so Dynamo favors eventual consistency, sloppy quorums, and application-level conflict resolution.',
        },
        takeaway: {
          vi: 'Diễn giải từ bài báo gốc: mọi lựa chọn kỹ thuật (vnodes, quorum, Merkle tree) đều phục vụ trực tiếp một KPI kinh doanh rõ ràng.',
          en: 'Paraphrased from the SOSP 2007 paper: every distributed primitive in Dynamo (vnodes, quorums, Merkle trees) exists to satisfy a concrete business SLA.',
        },
        sourceName: 'Amazon (SOSP 2007)',
        articleTitle: 'Dynamo: Amazon’s Highly Available Key-value Store',
        url: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
        resourceId: 'sd-dynamo-paper',
      },
      {
        id: 'sd-w6-q2',
        quote: {
          vi: 'Consistent hashing giải quyết vấn đề kinh điển của phép chia lấy dư: khi kích thước cụm thay đổi từ N sang N±1, trung bình chỉ khoảng K/N khóa cần được di chuyển sang máy khác, và virtual nodes giúp phân bố tải đều hơn nhiều giữa các server.',
          en: 'Consistent hashing fixes naive modulo sharding: when cluster size shifts between N and N±1, only roughly K/N keys move on average, and adding virtual nodes smooths out uneven key distributions across servers.',
        },
        takeaway: {
          vi: 'Khi trình bày thiết kế distributed cache hoặc KV store, luôn vẽ thêm vòng vnodes thay vì chỉ 3–4 điểm vật lý đơn lẻ.',
          en: 'When sketching distributed caches or KV stores, always include virtual nodes on the ring rather than a single token per server.',
        },
        sourceName: 'Toptal Engineering',
        articleTitle: 'A Guide to Consistent Hashing',
        url: 'https://www.toptal.com/big-data/consistent-hashing',
        resourceId: 'sd-consistent-hashing',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w6-quiz-1',
        question: {
          vi: 'Bạn có hệ thống 10 shard dùng `hash(key) % 10`. Khi thêm 1 máy thành 11 shard, ước lượng khoảng bao nhiêu phần trăm key bị đổi shard?',
          en: 'A 10-shard cluster uses `hash(key) % 10`. When you add 1 node to reach 11 shards, roughly what percentage of keys change owners?',
        },
        answer: {
          vi: 'Khoảng **~91%** (`1 - 1/11` ≈ 90.9%) số key bị đổi vị trí! Với Consistent Hashing, chỉ còn khoảng `1/11` ≈ **9.1%** key phải di chuyển.',
          en: 'Roughly **~91%** (`1 - 1/11`) of keys remap under modulo hashing. With consistent hashing, only ~`1/11` (**9.1%**) of keys relocate.',
        },
      },
      {
        id: 'sd-w6-quiz-2',
        question: {
          vi: 'Trong cụm Dynamo `N=3, W=2, R=2`, tại sao người ta vẫn nói có thể đọc ra dữ liệu cũ (stale read) dù `R + W > N`?',
          en: 'In a Dynamo cluster with `N=3, W=2, R=2`, how can a stale read still happen even though `R + W > N`?',
        },
        answer: {
          vi: 'Ba nguyên nhân chính: (1) **Sloppy quorum** ghi sang node dự phòng ngoài preference list gốc khi node chính tạm mất kết nối nên tập đọc/ghi có thể không giao nhau; (2) **Ghi đồng thời (concurrent writes)** tạo xung đột giải quyết bằng LWW có thể làm mất bản cập nhật nếu đồng hồ lệch; (3) Node gặp sự cố mạng hoặc đang khôi phục bản cũ hơn trước khi read repair kịp chạy.',
          en: 'Three reasons: (1) **Sloppy quorums** may place writes on fallback nodes outside the original preference list so read/write sets miss each other; (2) **Concurrent writes** resolved via clock-skewed LWW can drop an update; (3) Partial failures or timing overlaps during concurrent write propagation before all replicas settle.',
        },
      },
      {
        id: 'sd-w6-quiz-3',
        question: {
          vi: 'Hệ thống multi-tenant SaaS của bạn có 100,000 công ty nhỏ và 2 khách hàng enterprise khổng lồ chiếm 60% traffic. Nếu shard theo `company_id`, vấn đề gì xảy ra và bạn sửa thế nào?',
          en: 'A multi-tenant SaaS has 100,000 small tenants and 2 giant enterprise tenants generating 60% of traffic. What fails if you shard solely by `company_id`, and how do you fix it?',
        },
        answer: {
          vi: 'Hai enterprise đó sẽ biến 2 shard chứa chúng thành **hot partitions** (CPU/IOPS chạm trần trong khi các shard khác rảnh). Giải pháp: (1) **Dedicated shards** — tách riêng enterprise lên cụm shard độc lập (directory routing); hoặc (2) **Compound/salted shard key** (`company_id + bucket`) cho bảng log/sự kiện khối lượng lớn.',
          en: 'Those two tenants turn their shards into **hot partitions** while other shards stay idle. Fixes: (1) **Dedicated shards** routed via a directory lookup for whale tenants; and/or (2) **Salted/compound keys** (`company_id + bucket`) on high-write event tables.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w6-replication-topologies',
      day: 0,
      title: 'Leader-follower, multi-leader, leaderless',
      difficulty: 'Easy',
      pattern: 'Replication Topology Trade-offs',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://dataintensive.net/',
      referenceSource: 'DDIA (Kleppmann)',
      prompt: {
        vi: 'Chọn mô hình nhân bản phù hợp nhất (Single-Leader, Multi-Leader hay Leaderless) cho: (1) sổ cái ngân hàng, (2) ứng dụng ghi chú cộng tác toàn cầu có chế độ offline, và (3) kho giỏ hàng độ sẵn sàng cực cao.',
        en: 'Select the best replication topology (Single-Leader, Multi-Leader, or Leaderless) for: (1) a banking ledger, (2) a globally collaborative notes app with offline editing, and (3) a high-availability shopping cart store.',
      },
      functionalRequirements: [
        {
          vi: 'Sổ cái: chống chi tiêu đúp và giữ thứ tự tuần tự nghiêm ngặt cho mọi giao dịch ghi nợ.',
          en: 'Ledger: prevent double-spending and preserve strict serial order of account debits.',
        },
        {
          vi: 'Ứng dụng ghi chú: chấp nhận chỉnh sửa cục bộ ở EU/US/APAC và khi offline không bị chặn.',
          en: 'Notes app: accept edits locally in EU/US/APAC and while offline without blocking.',
        },
        {
          vi: 'Giỏ hàng: luôn ghi được ngay cả khi 1 hoặc 2 node lưu trữ bị sập.',
          en: 'Shopping cart: stay always writable even if one or two storage nodes crash.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Sổ cái có RPO = 0 khi mất một máy đơn lẻ với nhất quán mạnh.',
          en: 'Ledger RPO = 0 on single-host failure with strong consistency.',
        },
        {
          vi: 'Độ trễ ghi cục bộ của ứng dụng ghi chú < 50 ms giữa các châu lục.',
          en: 'Notes app local write latency < 50 ms across continents.',
        },
        {
          vi: 'Độ sẵn sàng giỏ hàng >= 99,99% với độ bền quorum cấu hình được.',
          en: 'Shopping cart availability >= 99.99% with configurable quorum durability.',
        },
      ],
      estimation: {
        vi: 'RTT liên lục địa (US↔EU) ≈ 80–120 ms. Lệnh ghi Single-Leader từ EU về US tốn +100 ms RTT mỗi commit; mô hình Multi-Leader hoặc quorum cục bộ phản hồi < 10 ms tại vùng rồi đồng bộ nền.',
        en: 'Cross-region RTT (US↔EU) ≈ 80–120 ms. A single-leader write from EU to US pays +100 ms RTT per commit; a regional multi-leader or local quorum responds in < 10 ms locally and replicates asynchronously.',
      },
      coreEntities: [
        'LedgerAccount {account_id, balance_cents, version}',
        'NoteDoc {doc_id, region_id, content, lamport_ts}',
        'CartState {user_id, items_map, vector_clock}',
      ],
      apiSketch: `Ledger (Single-Leader semi-sync):  Leader(US) --sync--> Replica1(US), --async--> DR
Notes  (Multi-Leader):              Leader(US) <==async==> Leader(EU)  (+ merge/CRDT)
Cart   (Leaderless Dynamo):         Coordinator -> N=3 replicas (W=2, R=2, sloppy quorum)`,
      highLevelDesign: [
        {
          vi: 'Triển khai Single-Leader (bán đồng bộ: 1 standby sync + các replica async) cho sổ cái để một primary tuần tự hóa mọi transaction với RPO ≈ 0.',
          en: 'Deploy Single-Leader (semi-synchronous: 1 sync standby + async replicas) for the ledger so one primary serializes every transaction with RPO ≈ 0.',
        },
        {
          vi: 'Triển khai Multi-Leader (mỗi region một leader) cho ứng dụng ghi chú để ghi cục bộ/offline tức thì và đồng bộ delta kèm xử lý xung đột bất đồng bộ.',
          en: 'Deploy Multi-Leader (one leader per region) for the notes app, allowing instant regional/offline writes and shipping async conflict-resolved deltas across regions.',
        },
        {
          vi: 'Triển khai Leaderless quorum (`N=3, W=2, R=2`) cho giỏ hàng để bất kỳ node khỏe nào cũng nhận đọc/ghi mà không dừng chờ failover leader.',
          en: 'Deploy Leaderless quorum replication (`N=3, W=2, R=2`) for the shopping cart so any reachable node accepts reads/writes with zero leader-failover pause.',
        },
        {
          vi: 'Thiết kế rõ quy tắc giải quyết xung đột tại mọi nơi có nhiều node cùng nhận ghi (CRDT/OT cho ghi chú; union merge theo item ID cho giỏ hàng).',
          en: 'Add explicit conflict resolution rules wherever multiple nodes accept writes (CRDT/OT for notes; union-merge by item ID for carts).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Nguy hiểm lớn nhất của nhân bản đồng bộ (synchronous) tới *tất cả* follower là gì?',
            en: 'What is the single biggest danger of synchronous replication to *all* followers?',
          },
          answer: {
            vi: 'Độ sẵn sàng ghi bị kéo tụt bằng node yếu nhất: chỉ cần 1 follower bị khựng vì GC pause, lỗi đĩa hay đứt mạng là mọi lượt ghi toàn hệ thống đứng hình. Bán đồng bộ (semi-sync: đợi đúng 1 trong N standby) vừa bảo đảm độ bền vừa không mất độ sẵn sàng.',
            en: 'Write availability collapses to the weakest node: if just one follower stalls due to GC pause, disk failure, or network blip, every write globally blocks until it recovers. Semi-synchronous replication (wait for 1 of N standbys) captures durability without losing availability.',
          },
        },
        {
          question: {
            vi: 'Vì sao Multi-Leader làm phức tạp `AUTO_INCREMENT` và ràng buộc UNIQUE?',
            en: 'Why does Multi-Leader complicate `AUTO_INCREMENT` IDs and unique constraints?',
          },
          answer: {
            vi: 'Hai leader ở hai region có thể cùng chấp nhận `email="a@b.com"` hoặc cấp trùng ID tự tăng trước khi kịp đồng bộ. Khắc phục bằng step/Snowflake chia theo region và tránh ràng buộc unique xuyên vùng nếu không đồng bộ hóa.',
            en: 'Two regional leaders can concurrently accept `email="a@b.com"` or mint the same auto-increment ID before replication catches up. Mitigate with region-scoped ID steps/Snowflake bits and avoid cross-region unique constraints unless you coordinate synchronously.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-nosql-kv'],
      hint: {
        vi: 'Gắn chặt từng mô hình nhân bản với cách xử lý xung đột ghi và RTT xuyên lục địa.',
        en: 'Tie each topology directly to its write-conflict story and cross-region RTT.',
      },
      edgeCases: [
        {
          vi: 'Split-brain sau khi failover leader vội vàng thiếu cơ chế fencing',
          en: 'Split-brain after premature leader failover without fencing',
        },
        {
          vi: 'Xung đột xóa vs sửa đồng thời trong multi-leader (cần tombstone)',
          en: 'Concurrent delete vs update in multi-leader replication (requires tombstones)',
        },
        {
          vi: 'Network partition bất đối xứng cô lập một replica trong cụm leaderless',
          en: 'Asymmetric network partition isolates one replica in leaderless cluster',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w6-read-replicas-lag',
      day: 1,
      title: 'Read replicas & replication lag (read-your-writes)',
      difficulty: 'Easy',
      pattern: 'Replication Lag Consistency Guards',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://dataintensive.net/',
      referenceSource: 'DDIA (Kleppmann)',
      prompt: {
        vi: 'Một ứng dụng mạng xã hội chạy Postgres thêm 4 async read replica để giảm tải đọc, khiến người dùng phàn nàn vừa sửa bio F5 lại biến mất và comment trả lời hiện trước comment cha.',
        en: 'A Postgres-backed social app added 4 async read replicas to offload reads, and users now complain that newly edited bios disappear on refresh and comment replies appear before parent comments.',
      },
      functionalRequirements: [
        {
          vi: 'Đảm bảo người dùng luôn thấy chỉnh sửa hồ sơ của chính mình ngay sau khi lưu (read-your-writes).',
          en: 'Guarantee users always see their own profile edits immediately after saving (read-your-writes).',
        },
        {
          vi: 'Ngăn người dùng F5 bị nhảy ngược từ dữ liệu mới về dữ liệu cũ (monotonic reads).',
          en: 'Prevent a user’s page refreshes from jumping backward from newer to older data (monotonic reads).',
        },
        {
          vi: 'Giữ thứ tự nhân quả để reply không bao giờ hiển thị thiếu comment cha (consistent prefix reads).',
          en: 'Keep causal ordering so replies never render without their parent comment (consistent prefix reads).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Giữ >= 85% tổng lưu lượng đọc được phục vụ bởi read replicas.',
          en: 'Keep >= 85% of total read traffic offloaded to read replicas.',
        },
        {
          vi: 'Chịu được đỉnh replica lag (5–10s khi chạy ghi theo lô) mà không gây lỗi hiển thị.',
          en: 'Handle replica lag spikes (up to 5–10s during batch writes) without user-visible regressions.',
        },
        {
          vi: 'Chi phí kiểm tra metadata định tuyến replica < 2 ms.',
          en: 'Add < 2 ms overhead for replica-routing metadata checks.',
        },
      ],
      estimation: {
        vi: 'Tổng đọc: 40.000 QPS; ghi: 2.000 QPS. Chỉ định tuyến cửa sổ sau ghi (~5s) của chính user đó về primary chiếm khoảng ~1.000 QPS phụ thêm (2,5% lượt đọc), vẫn giữ 97,5% trên replicas.',
        en: 'Total reads: 40,000 QPS; writes: 2,000 QPS. Routing only a user’s own post-write window (~5s) to primary sends roughly 2,000 × 0.5 ≈ 1,000 extra QPS to primary (2.5% of reads), leaving 97.5% on replicas.',
      },
      coreEntities: [
        'SessionWatermark {user_id, last_write_lsn, last_write_ts}',
        'ReplicaHealth {replica_id, current_lsn, lag_ms}',
      ],
      apiSketch: `1. Write:   COMMIT -> returns Postgres pg_current_wal_lsn() = 0/4A10F200
2. Cookie:  Set write_lsn=0/4A10F200 (or Redis key last_write:{user_id})
3. Read:    if req.user == target_owner and replica.replay_lsn < write_lsn:
                route to PRIMARY (or wait briefly)
            else:
                route to pinned replica hash(user_id) % healthy_replicas`,
      highLevelDesign: [
        {
          vi: 'Thực thi **Read-your-writes** bằng cách hướng lượt đọc dữ liệu của chính tác giả về primary khi `now - last_write_ts < 10s`, hoặc chuẩn xác hơn là khi `replica.replay_lsn < user.write_lsn`.',
          en: 'Implement **Read-your-writes** by routing reads of the author’s own mutable data to the primary when `now - last_write_ts < 10s`, or strictly when `replica.replay_lsn < user.write_lsn`.',
        },
        {
          vi: 'Thực thi **Monotonic reads** bằng sticky routing (`hash(user_id) % replicas`) để các lần F5 liên tiếp không nhảy từ replica mới sang replica trễ.',
          en: 'Implement **Monotonic reads** via sticky replica routing (`hash(user_id) % replicas`) so subsequent refreshes never bounce from a fresh replica to a lagging one.',
        },
        {
          vi: 'Sửa **Consistent prefix reads** bằng cách giữ bài cha và reply nằm chung trên cùng một shard database (nhóm nhân quả) thay vì tản ra nhiều primary độc lập.',
          en: 'Fix **Consistent prefix reads** by keeping parent posts and replies co-located in the same sharded database (causal partition) rather than scattering across independent primaries.',
        },
        {
          vi: 'Đưa chỉ số lag (`pg_wal_lsn_diff`) lên tầng proxy để tự động rút các replica bị trễ vượt ngưỡng SLO (vd 5s).',
          en: 'Expose replica lag metrics (`pg_wal_lsn_diff`) at the proxy layer to automatically drain replicas whose lag exceeds an SLO threshold (e.g. 5s).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh định tuyến theo cửa sổ thời gian với định tuyến theo watermark LSN.',
            en: 'Compare timestamp-window routing vs LSN-watermark routing.',
          },
          answer: {
            vi: 'Cửa sổ thời gian cứng ("đọc primary trong 5s sau khi ghi") dễ làm nhưng gãy âm thầm nếu replica lag lên 15s. So sánh thực tế WAL LSN (`replay_lsn >= client.write_lsn`) luôn chính xác bất kể độ trễ tăng đột ngột — chỉ đọc primary cho tới khi replica thực sự bắt kịp.',
            en: 'A fixed timestamp window ("route to primary for 5s after write") is trivial to ship in Redis/cookie, but fails silently if a replica falls 15s behind. Comparing actual Postgres WAL LSNs (`replay_lsn >= client.write_lsn`) stays exact regardless of lag spikes — you only hit the primary until a replica truly catches up.',
          },
        },
        {
          question: {
            vi: 'Tại sao sticky routing vẫn có thể vỡ khi một replica bị sập?',
            en: 'Why does sticky routing break when a replica crashes?',
          },
          answer: {
            vi: 'Nếu replica #2 chết và user bị chuyển sang replica #3 đang trễ nhẹ hơn #2, user có thể thấy dữ liệu cũ đi một nhịp trong lúc failover. Consistent hashing thu hẹp phạm vi bị ảnh hưởng, kết hợp LSN tối thiểu phía client sẽ chặn hoàn toàn bước nhảy lùi.',
            en: 'If replica #2 dies and users remap to replica #3 which lags slightly behind #2, a user could briefly see older state once during failover. Using consistent hashing limits remapping blast radius, and combining it with client-side minimum LSN prevents backward jumps.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-load-balancer', 'bb-cache-redis'],
      hint: {
        vi: 'Gọi đúng tên cả ba bất thường lag kinh điển trong DDIA: read-your-writes, monotonic reads và consistent prefix reads.',
        en: 'Name all three classic DDIA lag anomalies: read-your-writes, monotonic reads, and consistent prefix reads.',
      },
      edgeCases: [
        {
          vi: 'User sửa bio trên điện thoại rồi mở laptop F5 ngay (read-your-writes đa thiết bị)',
          en: 'User edits bio on mobile, then refreshes immediately on desktop (cross-device read-your-writes)',
        },
        {
          vi: 'Migration cập nhật hàng loạt đẩy replica lag từ 20 ms vọt lên 30 giây',
          en: 'Heavy bulk migration pushes replica lag from 20 ms to 30 seconds',
        },
        {
          vi: 'Một replica quá trễ bị rút ra khiến tải đổ dồn làm quá tải các replica còn lại',
          en: 'Replica falls completely behind and gets drained, overloading remaining replicas',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w6-sharding-strategies',
      day: 2,
      title: 'Sharding: range vs hash vs directory, hot partitions',
      difficulty: 'Medium',
      pattern: 'Shard Key Selection & Hot-Spot Mitigation',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://dataintensive.net/',
      referenceSource: 'DDIA (Kleppmann)',
      prompt: {
        vi: 'Thiết kế chiến lược sharding cho database B2B SaaS chứa log sự kiện và đơn hàng quy mô 100 TB qua 50.000 tenant — trong đó 3 khách hàng enterprise khổng lồ chiếm tới 45% lượng ghi.',
        en: 'Design the sharding strategy for a B2B SaaS event-logging and orders database holding 100 TB across 50,000 tenants — including 3 giant enterprise tenants driving 45% of all writes.',
      },
      functionalRequirements: [
        {
          vi: 'Nhận sự kiện liên tục và truy vấn nhanh "mọi sự kiện của tenant X trong 7 ngày qua".',
          en: 'Ingest events continuously and support fast queries for "all events of tenant X in the last 7 days".',
        },
        {
          vi: 'Tránh transaction xuyên shard cho thao tác đơn hàng trong phạm vi một tenant.',
          en: 'Avoid cross-shard transactions for single-tenant order operations.',
        },
        {
          vi: 'Ngăn khách hàng enterprise khổng lồ làm chậm các tenant nhỏ (noisy neighbor).',
          en: 'Prevent giant enterprise tenants from degrading latency for small tenants.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Giữ mỗi shard dưới 2 TB dung lượng và dưới 65% CPU.',
          en: 'Keep every shard below 2 TB storage and 65% CPU utilization.',
        },
        {
          vi: 'Độ trễ truy vấn khoảng thời gian của 1 tenant P99 < 80 ms.',
          en: 'P99 single-tenant time-range query < 80 ms.',
        },
        {
          vi: 'Hỗ trợ chuyển tenant enterprise mới lên cụm riêng mà không downtime.',
          en: 'Support adding new enterprise tenants onto isolated shards without downtime.',
        },
      ],
      estimation: {
        vi: '100 TB ÷ 2 TB/shard = 50 logical shard (chọn 64 shard để dễ chia lũy thừa 2). Ở 100K writes/giây, 3 tenant khổng lồ tạo 45K writes/s (15K/tenant) — vượt ngân sách 1 shard thường (~2K write/s) tới 7×.',
        en: '100 TB ÷ 2 TB/shard = 50 logical shards (or 64 shards for power-of-2 headroom). At 100K writes/s total, 3 whale tenants produce 45K writes/s (15K each) — overwhelming a single normal shard (~2K write/s budget) by 7×.',
      },
      coreEntities: [
        'Order {tenant_id, order_id, created_at, amount_cents}',
        'Event {tenant_id, bucket_id, ts, event_type, payload}',
        'ShardDirectory {tenant_id -> physical_shard_id, mode: shared|dedicated}',
      ],
      apiSketch: `Directory Lookup (cached in API/Vitess):
  whale_acme   -> dedicated_cluster_A (8 sub-shards via event_bucket 0..7)
  small_tenant -> hash(tenant_id) % 64 -> shared_pool

Composite Key inside Shard:
  PRIMARY KEY ((tenant_id, bucket_0_to_7), ts DESC, event_id)`,
      highLevelDesign: [
        {
          vi: 'Loại bỏ pure range sharding theo `created_at` (mọi write dồn vào shard cuối) và pure hash theo `order_id` (truy vấn tenant phải scatter-gather 64 shard).',
          en: 'Reject pure range sharding on `created_at` (all writes pile onto the newest shard) and pure hash sharding on `order_id` (tenant queries scatter-gather all 64 shards).',
        },
        {
          vi: 'Áp dụng **directory-routed + composite sharding**: tenant nhỏ băm `hash(tenant_id) % 64` vào cụm dùng chung nhưng vẫn gom cùng tenant trên 1 shard.',
          en: 'Adopt **directory-routed + composite sharding**: route small tenants via `hash(tenant_id) % 64` onto shared shards while keeping each tenant’s data co-located.',
        },
        {
          vi: 'Cô lập 3 tenant enterprise lên cụm shard riêng thông qua bảng ánh xạ directory được cache.',
          en: 'Isolate the 3 whale tenants onto dedicated shard clusters via the cached directory lookup (noisy-neighbor isolation).',
        },
        {
          vi: 'Bên trong cụm enterprise, gắn salt vào partition key (`tenant_id#0..7`) để chia ghi ra 8 sub-shard; khi đọc khoảng thời gian thì fan-out song song 8 shard.',
          en: 'Within whale clusters, salt the partition key (`tenant_id#0..7`) to spread writes across 8 sub-shards; fan out 8 parallel reads on time-range queries.',
        },
        {
          vi: 'Dùng local secondary index cho truy vấn theo tenant và phi chuẩn hóa (denormalize) để tránh join xuyên shard.',
          en: 'Use local secondary indexes for tenant-scoped queries and avoid cross-shard joins by denormalizing key read attributes.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh Local vs Global Secondary Index trên bảng đã sharding.',
            en: 'Compare Local vs Global Secondary Indexes on a sharded table.',
          },
          answer: {
            vi: 'Local index (document-partitioned) nằm ngay trong từng shard — ghi nhanh và đơn giản, nhưng tra cứu không theo shard key (vd `customer_email`) phải scatter-gather đủ 64 shard. Global index (term-partitioned) chỉ đọc 1 shard, đổi lại việc cập nhật bất đồng bộ xuyên shard phức tạp hơn.',
            en: 'A local (document-partitioned) index lives inside each shard — writes stay fast and single-shard, but lookups by non-shard key (e.g. `customer_email`) scatter-gather all 64 shards. A global (term-partitioned) index routes reads to 1 shard, at the cost of async cross-shard index maintenance (eventual consistency) or expensive distributed writes.',
          },
        },
        {
          question: {
            vi: 'Tại sao bảng directory lookup tạo thêm một yêu cầu độ sẵn sàng mới?',
            en: 'Why does adding a directory lookup table introduce a new reliability requirement?',
          },
          answer: {
            vi: 'Mọi request đều cần tra tenant thuộc shard nào nên directory nằm trên đường găng. Cần nhân bản mạnh, giữ dữ liệu siêu nhỏ (50K dòng ≈ 4 MB — ôm trọn trong RAM của mỗi router/app!), và đẩy cập nhật qua watch từ etcd.',
            en: 'Every request needs the tenant-to-shard mapping, making the directory a critical-path dependency. Replicate it aggressively, keep the mapping tiny (50K rows ≈ 4 MB — fits easily in every app/router process memory!), and refresh via push/watch from etcd.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-wide-column', 'bb-coordination', 'bb-cache-redis'],
      hint: {
        vi: 'Một shard key hiếm khi tự cân nổi whale tenant — hãy ghép cô lập bằng directory với key salting.',
        en: 'One shard key rarely handles whale tenants alone — pair directory isolation with key salting.',
      },
      edgeCases: [
        {
          vi: 'Tenant nhỏ bất ngờ tăng trưởng nóng và cần tách khỏi cụm chung sang cụm riêng',
          en: 'Small tenant suddenly goes viral and must migrate from shared pool to dedicated shard',
        },
        {
          vi: 'Truy vấn khoảng thời gian xuyên nhiều bucket đã salt cần k-way merge sort',
          en: 'Range query spans multiple salted buckets requiring k-way merge sorting',
        },
        {
          vi: 'Yêu cầu xóa tenant (GDPR) phải quét sạch cả shard riêng lẫn bản backup',
          en: 'Deleting a tenant (GDPR) must touch both dedicated and backup shards cleanly',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w6-consistent-hashing',
      day: 3,
      title: 'Consistent hashing with virtual nodes',
      difficulty: 'Medium',
      pattern: 'Hash Ring + Virtual Nodes (Vnodes)',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.toptal.com/big-data/consistent-hashing',
      referenceSource: 'Toptal Engineering',
      prompt: {
        vi: 'Thay thế router cache dùng `hash(key) % N` phục vụ 10M key trên 12 node Redis bằng Consistent Hashing để thêm/bớt node và hỗ trợ máy có dung lượng RAM khác nhau mượt mà.',
        en: 'Replace a naive `hash(key) % N` cache router serving 10M keys across 12 Redis nodes with a Consistent Hashing router that handles node additions, removals, and heterogeneous hardware smoothly.',
      },
      functionalRequirements: [
        {
          vi: 'Ánh xạ bất kỳ key cache nào một cách tất định tới node chủ (và N-1 node sao lưu).',
          en: 'Map any cache key deterministically to an owner node (and N-1 backup nodes for replication).',
        },
        {
          vi: 'Hỗ trợ thêm/bớt một node cache mà chỉ phải di chuyển ~1/N lượng key.',
          en: 'Support adding or removing a cache node while migrating only ~1/N keys.',
        },
        {
          vi: 'Cho phép máy chủ có RAM gấp đôi tự động nhận lượng key gấp đôi.',
          en: 'Support servers with 2× RAM receiving proportionally 2× key ownership.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ lệch chuẩn phân bố key giữa các node đồng cấu hình < 10%.',
          en: 'Standard deviation of key distribution across equal nodes < 10%.',
        },
        {
          vi: 'Thời gian tra cứu routing < 50 micro-giây (tìm kiếm nhị phân O(log V) trên RAM).',
          en: 'Routing lookup latency < 50 microseconds (O(log V) binary search in memory).',
        },
        {
          vi: 'Khi 1 node sập, rải đều traffic cứu hộ ra toàn bộ các node sống còn lại thay vì 1 hàng xóm.',
          en: 'When 1 node dies, spread its traffic across all surviving nodes instead of 1 neighbor.',
        },
      ],
      estimation: {
        vi: '12 node × 150 vnodes = 1.800 mục đã sắp xếp trên vòng (~30 KB RAM). Binary search chỉ tốn <= 11 phép so sánh (< 1 µs). Thêm node #13 chỉ chuyển ~1/13 ≈ 7,7% key (~770K key) thay vì 92,3% như chia dư.',
        en: '12 nodes × 150 vnodes = 1,800 sorted ring entries (~30 KB in memory). Binary search takes ≤ 11 comparisons (< 1 µs). Adding node #13 moves only ~1/13 ≈ 7.7% of keys (~770K keys) instead of 12/13 ≈ 92.3% under modulo hashing.',
      },
      coreEntities: [
        'RingEntry {hash_uint32: 0..2^32-1, physical_node_id, vnode_idx}',
        'ClusterMembership {version, nodes: [{id, weight, host, status}]}',
      ],
      apiSketch: `Route(key):
  h = murmur3_32(key)
  idx = bisect_left(ring_hashes, h) % len(ring_hashes)
  return ring_nodes[idx]

PreferenceList(key, N=3):
  walk clockwise from idx, skipping duplicate physical_node_id until 3 unique nodes`,
      highLevelDesign: [
        {
          vi: 'Dùng hàm băm nhanh và phân bố đều không mật mã (MurmurHash3 hoặc xxHash32) ánh xạ cả key lẫn `nodeId#vnodeIdx` lên vòng `[0, 2^32 - 1]`.',
          en: 'Use a fast, uniform non-cryptographic hash function (MurmurHash3 or xxHash32) mapping both keys and `nodeId#vnodeIdx` onto `[0, 2^32 - 1]`.',
        },
        {
          vi: 'Gán 100–200 virtual node cho mỗi máy vật lý (tỉ lệ thuận với trọng số RAM: máy mạnh gấp đôi nhận 300 vnodes).',
          en: 'Assign 100–200 virtual nodes per physical server (scale linearly by weight: 2× RAM server gets 300 vnodes).',
        },
        {
          vi: 'Lưu vòng dưới dạng mảng song song đã sort trên mọi router/client và tra bằng binary search (`O(log V)`).',
          en: 'Store the ring as a sorted parallel array in every router/client and look up owners via binary search (`O(log V)`).',
        },
        {
          vi: 'Khi nhân bản `N=3`, đi theo chiều kim đồng hồ và chọn 3 **máy vật lý khác nhau** (bỏ qua vnode trùng chủ).',
          en: 'For replication factor `N=3`, walk clockwise collecting 3 **distinct physical nodes** (never place two replicas on different vnodes of the same host).',
        },
        {
          vi: 'Đồng bộ thay đổi topology của vòng bằng gossip protocol hoặc etcd watch kèm version tăng dần.',
          en: 'Distribute ring topology updates via a gossip protocol or etcd watch with monotonic version numbers.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh Consistent Hashing có Vnodes với Rendezvous Hashing (HRW) và Jump Hash.',
            en: 'Compare Consistent Hashing with Vnodes vs Rendezvous Hashing (HRW) vs Jump Hash.',
          },
          answer: {
            vi: 'Vnode ring hỗ trợ thêm/bớt bất kỳ node nào, gán trọng số linh hoạt và tra cứu O(log V) với ~30 KB bộ nhớ. Rendezvous hashing chấm điểm mọi cặp `(key, node)` (O(N), không cần lưu ring, chia trọng số cực gọn) — rất hợp khi N nhỏ (< 50). Jump Hash tốn 0 RAM và cực cân bằng nhưng chỉ thêm/bớt được node đánh số *cuối cùng*.',
            en: 'Vnode ring supports arbitrary node additions/removals, weights, and O(log V) lookups, with ~30 KB ring state. Rendezvous hashing scores every `(key, node)` pair (O(N), zero ring state, effortless weighting) — great for small N (< 50). Jump Consistent Hash uses zero memory and O(ln N) speed with perfect balance, but only supports appending/removing the *last* numbered node.',
          },
        },
        {
          question: {
            vi: 'Vì sao virtual nodes ngăn được hiệu ứng sụp đổ dây chuyền (domino) khi một host chết?',
            en: 'How does placing multiple vnodes prevent cascading failure when one host crashes?',
          },
          answer: {
            vi: 'Không có vnodes, node B chết sẽ dồn 100% tải sang đúng 1 hàng xóm C khiến C sập theo. Với 150 vnodes rải khắp vòng, tải của node B được chia nhỏ thành 150 lát mỏng san đều lên cả 11 máy còn lại (~9% tải tăng thêm mỗi máy).',
            en: 'Without vnodes, dead node B dumps 100% of its traffic onto a single clockwise neighbor C, potentially overloading C into crashing next (domino effect). With 150 vnodes scattered around the ring, node B’s 150 tiny slices fail over evenly across all 11 survivors (~9% extra load each).',
          },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-nosql-kv', 'bb-coordination'],
      hint: {
        vi: 'Luôn bỏ qua các vnode trùng máy vật lý khi chọn tập replica owner trên vòng băm.',
        en: 'Always walk past duplicate physical hosts when picking replica owners on a vnode ring.',
      },
      edgeCases: [
        {
          vi: 'Hai vnode của cùng 1 máy nằm sát nhau theo chiều kim đồng hồ làm mất cách ly lỗi nếu chọn ngây thơ',
          en: 'Two vnodes on the same host are adjacent clockwise — naive replica pick loses fault isolation',
        },
        {
          vi: 'Cần nhảy qua các máy chung rack/AZ để bảo đảm chịu lỗi vùng',
          en: 'Different rack/AZ placement (must skip hosts in same failure domain for replication)',
        },
        {
          vi: 'GC pause chớp nhoáng làm router chao đảo chuyển key qua lại liên tục nếu thiếu ngưỡng chờ (hysteresis)',
          en: 'Transient GC pause causes router flap (thrashing keys back and forth) without hysteresis',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w6-quorums-hinted-handoff',
      day: 4,
      title: 'Quorums (N, R, W) & hinted handoff',
      difficulty: 'Medium',
      pattern: 'Tunable Quorums + Sloppy Quorum + Anti-Entropy',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      referenceSource: 'Amazon Dynamo Paper',
      prompt: {
        vi: 'Cấu hình và truy vết quorum đọc/ghi `(N, R, W)`, sloppy quorum, hinted handoff, read repair và Merkle-tree anti-entropy cho kho session & giỏ hàng phân tán 3 replica.',
        en: 'Configure and trace read/write quorums `(N, R, W)`, sloppy quorum, hinted handoff, read repair, and Merkle-tree anti-entropy for a 3-replica distributed session & cart store.',
      },
      functionalRequirements: [
        {
          vi: 'Cho phép client điều chỉnh độ trễ đọc so với độ tươi dữ liệu theo từng keyspace qua `(N, R, W)`.',
          en: 'Allow clients to tune read latency vs staleness per keyspace using `(N, R, W)`.',
        },
        {
          vi: 'Vẫn chấp nhận ghi giỏ hàng ngay cả khi 2 trong 3 replica chính mất kết nối.',
          en: 'Accept cart writes even when 2 out of 3 primary replica nodes are unreachable.',
        },
        {
          vi: 'Tự động đồng bộ và chữa lành các bản sao khi node lỗi khôi phục.',
          en: 'Reconcile replicas automatically once failed nodes recover.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Đặt quorum giao nhau chặt (`R + W > N`) cho lượt đọc bước thanh toán.',
          en: 'Target strict quorum overlap (`R + W > N`) for order-checkout reads.',
        },
        {
          vi: 'Độ sẵn sàng ghi >= 99,99% ngay cả khi gián đoạn một AZ.',
          en: 'Write availability >= 99.99% during single-AZ disruption.',
        },
        {
          vi: 'Tối thiểu hóa băng thông mạng nền khi đối chiếu đồng bộ replica.',
          en: 'Minimize background network bandwidth during replica synchronization.',
        },
      ],
      estimation: {
        vi: '10M key × 1 KB = 10 GB mỗi shard. So sánh thô 10 GB giữa 3 replica ngốn 20 GB mạng; một cây Merkle sâu 10 mức (1.024 lá × 32B hash ≈ 64 KB) phát hiện đúng các dải key lệch chỉ trong vài mili-giây.',
        en: '10M keys × 1 KB = 10 GB per shard. Comparing raw 10 GB snapshots across 3 replicas wastes 20 GB network I/O; a depth-10 Merkle tree (1,024 leaves × 32B hash ≈ 64 KB) locates the few diverged ranges in milliseconds.',
      },
      coreEntities: [
        'VersionedValue {key, value, version_clock, updated_at}',
        'HintRecord {target_node_id, key, versioned_value, created_at}',
        'MerkleTree {key_range, root_hash, level_hashes[]}',
      ],
      apiSketch: `Strict Quorum (checkout):   N=3, W=2, R=2  (R+W = 4 > 3)
Fast Reads (catalog):       N=3, W=3, R=1  (1 slow outage blocks writes!)
Fast Writes (telemetry):    N=3, W=1, R=3  (low write RTT, heavier reads)
Sloppy Write w/ B down:     Write to [A, C, D(hint=B)] -> replay to B on recovery`,
      highLevelDesign: [
        {
          vi: 'Nhân bản mỗi key lên `N=3` máy vật lý đầu tiên theo chiều kim đồng hồ nằm ở các vùng lỗi khác nhau.',
          en: 'Replicate each key across the first `N=3` healthy physical nodes in the clockwise preference list spanning separate failure domains.',
        },
        {
          vi: 'Coordinator fan-out ghi song song và trả OK khi đủ `W` ACK; đọc fan-out tới `R` replica và trả version mới nhất (hoặc các phiên bản xung đột).',
          en: 'Coordinator fans out writes in parallel and succeeds once `W` ACKs return; reads fan out to `R` replicas and return the newest version (or conflicting siblings).',
        },
        {
          vi: 'Bật **sloppy quorum + hinted handoff** cho giỏ hàng always-on: nếu replica chính B chết, node dự phòng D tạm nhận ghi gắn nhãn `hint=B` và trả lại khi B sống lại.',
          en: 'Enable **sloppy quorum + hinted handoff** for always-writable carts: if primary replica B is down, backup D accepts the write labeled `hint=B` and replays it when B recovers.',
        },
        {
          vi: 'Chạy **read repair** khi thao tác đọc phát hiện một replica giữ version cũ hơn các node còn lại.',
          en: 'Run **read repair** inline/async when a read detects one replica holds an older version than its peers.',
        },
        {
          vi: 'Lập lịch **Merkle-tree anti-entropy** định kỳ để vá các sai lệch âm thầm hoặc hint bị rơi sau sự cố kéo dài.',
          en: 'Schedule periodic **Merkle-tree anti-entropy** to catch silent bit-rot or dropped hints after extended outages.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao `R + W > N` vẫn KHÔNG đảm bảo tính linearizable tuyệt đối?',
            en: 'Why does `R + W > N` still NOT guarantee strict linearizability?',
          },
          answer: {
            vi: 'Bốn khe hở: (1) sloppy quorum ghi sang node dự phòng ngoài tập gốc; (2) ghi đồng thời từ hai coordinator xen kẽ khi replica chưa đồng nhất; (3) lượt ghi thất bại (chỉ kịp ghi 1 < W node) vẫn tồn tại và có thể lộ ra ở lần đọc sau; (4) đồng hồ vật lý lệch khi dùng LWW khiến bản ghi mới hơn bị ghi đè.',
            en: 'Four gaps: (1) sloppy quorum writes to non-primary backup nodes that readers might skip; (2) concurrent writes on different coordinators can interleave while replicas hold partial updates; (3) failed writes leaving durable state on only 1 node (< W) remain visible to subsequent reads unless rolled back; (4) wall-clock LWW tie-breaks can drop newer writes under NTP drift.',
          },
        },
        {
          question: {
            vi: 'Điều gì xảy ra nếu node giữ hinted handoff bị đầy ổ đĩa trong đợt outage kéo dài nhiều ngày?',
            en: 'What happens if a hinted-handoff node fills its disk during a multi-day outage?',
          },
          answer: {
            vi: 'Phải đặt trần TTL (vd 3–24 giờ) và giới hạn dung lượng đĩa cho hàng đợi hint; nếu node chết lâu hơn cửa sổ hint, bỏ hint cũ và để luồng Merkle-tree anti-entropy đồng bộ lại toàn diện khi node quay về.',
            en: 'Hint queues must be capped by max TTL (e.g. 3–24 hours) and max disk bytes; once a node stays dead longer than the hint window, drop stale hints and let full streaming/Merkle-tree anti-entropy rebuild the returning node cleanly.',
          },
        },
      ],
      buildingBlocks: ['bb-nosql-kv', 'bb-coordination'],
      hint: {
        vi: 'Tách bạch cơ chế tự lành đường nóng (read repair, hinted handoff) với đối chiếu toàn vẹn nền (Merkle tree).',
        en: 'Separate hot-path recovery (read repair, hinted handoff) from cold-path completeness (Merkle trees).',
      },
      edgeCases: [
        {
          vi: 'Key đã xóa sống lại ("zombie delete") nếu tombstone hết hạn trước khi node offline hồi phục',
          en: 'Deleted key resurrects ("zombie delete") if tombstone expires before an offline node heals',
        },
        {
          vi: 'Coordinator sập sau khi mới ghi 1/3 replica (chưa đạt W=2) để lại bản ghi dở dang',
          en: 'Coordinator fails after writing 1 of 3 replicas (below W=2) — partial write remains',
        },
        {
          vi: 'Network partition chia 3 replica thành 1 vs 2 và cả hai bên đều bật sloppy quorum',
          en: 'Network partition splits 3 replicas into 1 vs 2 with sloppy quorums on both sides',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w6-resharding-rebalancing',
      day: 5,
      title: 'Resharding & rebalancing',
      difficulty: 'Medium',
      pattern: 'Expand-Migrate-Verify-Cutover (Zero Downtime)',
      exerciseType: 'drill',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      referenceSource: 'Amazon Dynamo Paper',
      prompt: {
        vi: 'Lên kế hoạch migration không downtime mở rộng cụm MySQL 4 shard đang chạy thật (8 TB tổng, 12.000 QPS) lên 8 shard mà không làm rơi đơn hàng hay lệch dữ liệu đọc.',
        en: 'Plan a zero-downtime migration expanding a live 4-shard MySQL cluster (8 TB total, 12,000 QPS) to 8 shards without dropping orders or causing read inconsistency.',
      },
      functionalRequirements: [
        {
          vi: 'Tách đôi mỗi shard 2 TB đang quá tải thành hai shard 1 TB trong khi traffic thật vẫn chạy.',
          en: 'Split each overloaded 2 TB shard into two 1 TB shards while live traffic continues.',
        },
        {
          vi: 'Bảo đảm không mất lượt ghi và không trùng bản ghi đơn hàng khi chuyển đổi.',
          en: 'Guarantee zero lost writes and zero duplicate order records across the cutover.',
        },
        {
          vi: 'Có công tắc rollback tức thì nếu độ trễ hoặc tỉ lệ lỗi xấu đi sau cutover.',
          en: 'Provide an instant rollback switch if latency or error rate regresses after cutover.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không có thời gian ngừng ghi theo kế hoạch (hoặc chặn ghi < 1s nếu thật sự cần).',
          en: 'Zero planned write downtime (or < 1s read-only flip if strictly necessary).',
        },
        {
          vi: 'Tiết lưu I/O backfill để độ trễ truy vấn P99 production chỉ tăng < 10%.',
          en: 'Keep backfill I/O throttled so P99 production query latency increases by < 10%.',
        },
        {
          vi: 'Xác thực khớp 100% dữ liệu giữa shard cũ và mới trước khi đổi traffic.',
          en: 'Verify 100% row parity between old and new shards before switching traffic.',
        },
      ],
      estimation: {
        vi: 'Backfill 8 TB ở mức tiết lưu 100 MB/giây mỗi shard cũ (4 × 100 = 400 MB/s tổng) mất 8.000.000 ÷ 400 ≈ 5,5 giờ — gọn gàng trong cửa sổ tải thấp mà không làm nghẽn ổ đĩa.',
        en: '8 TB backfill at throttled 100 MB/s per old shard (4 × 100 = 400 MB/s aggregate) completes in 8,000,000 MB ÷ 400 MB/s ≈ 5.5 hours — safely inside an off-peak maintenance window without saturating disks.',
      },
      coreEntities: [
        'ShardMap {logical_slot: 0..1023 -> physical_shard, version}',
        'MigrationCursor {source_shard, last_pk, rows_copied, checksum}',
        'DiffLog {pk, old_hash, new_hash, detected_at}',
      ],
      apiSketch: `Phase 1: Provision 4 new shards + dual-write (CDC/binlog or proxy)
Phase 2: Throttled backfill historical rows (idempotent INSERT IGNORE / UPSERT)
Phase 3: Shadow-read comparison + checksum diff verifier -> 0 mismatches
Phase 4: Canary read cutover (1% -> 10% -> 50% -> 100%)
Phase 5: Flip primary writer (brief fence) -> reverse sync for rollback -> decommission`,
      highLevelDesign: [
        {
          vi: 'Ánh xạ dữ liệu vào **logical slots cố định** (vd 1.024 slot hoặc Vitess keyspace) tách rời khỏi máy vật lý để chuyển quyền sở hữu gọn mà không băm lại từng key.',
          en: 'Map data to **fixed logical slots** (e.g., 1,024 slots or Vitess keyspaces) decoupled from physical hosts so scaling re-assigns slots cleanly without re-hashing every key.',
        },
        {
          vi: 'Bật **CDC/binlog streaming** từ shard cũ sang hai shard đích trước khi bắt đầu backfill lịch sử để không sót bất kỳ write sống nào.',
          en: 'Enable **CDC-based replication** (streaming binlog from old shard into the two target shards) before starting the historical backfill so live writes never slip through.',
        },
        {
          vi: 'Chạy **worker backfill có tiết lưu** theo từng dải primary key bằng UPSERT idempotent, tự động tạm dừng nếu replica lag nguồn > 1s.',
          en: 'Run a **throttled backfill worker** copying rows in primary-key chunks with idempotent UPSERTs, pausing automatically if source replica lag > 1s.',
        },
        {
          vi: 'Chạy **shadow read & đối chiếu checksum** liên tục giữa shard cũ và mới cho tới khi đạt 0 sai lệch trong 24 giờ.',
          en: 'Execute **shadow reads & row checksums** comparing old vs new shards continuously until zero diffs persist over 24 hours.',
        },
        {
          vi: 'Đổ traffic đọc dần (1% → 100%), fence ghi chớp nhoáng (< 1s) để lật primary shard map, và giữ reverse CDC sẵn sàng rollback.',
          en: 'Cut over reads gradually (1% → 100%), fence writes briefly (< 1s via read-only flag or proxy drain) to swap the primary shard map, and maintain reverse CDC for instant rollback.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao nên ưu tiên CDC/binlog streaming thay vì dual-write ở code ứng dụng?',
            en: 'Why prefer CDC/binlog streaming over application-level dual-writes during migration?',
          },
          answer: {
            vi: 'Dual-write ở app dễ dính lỗi ghi nửa vời (ghi thành công shard cũ nhưng timeout shard mới), bắt sửa mọi service, và làm rối thứ tự các cập nhật đồng thời. Binlog/CDC giữ nguyên thứ tự commit thật của primary và duy trì một nguồn sự thật duy nhất tới phút cutover.',
            en: 'App-level dual-writes hit partial-failure bugs (commit succeeds on old shard, times out on new shard), require shipping changes to every service, and mix up concurrent update ordering. Binlog/CDC preserves exact primary commit order automatically and keeps one single source of truth until cutover.',
          },
        },
        {
          question: {
            vi: 'So sánh Fixed Partitions (16.384 slot kiểu Redis Cluster) với Dynamic Range Splitting.',
            en: 'Compare Fixed Partitions (Redis Cluster 16,384 slots) vs Dynamic Range Splitting (CockroachDB/HBase).',
          },
          answer: {
            vi: 'Fixed partitions cấp sẵn nhiều mảnh ảo ngay từ đầu — vận hành dễ hiểu, dễ dự đoán khi scale (miễn số slot chọn ban đầu đủ rộng). Dynamic splitting tự bẻ ranh giới theo dung lượng/tải — linh hoạt không cần tính trước nhưng phối hợp và chống split-storm phức tạp hơn.',
            en: 'Fixed partitions pre-allocate many small virtual shards up front — operational simplicity and predictable moves, provided initial slot count fits future growth (too few limits scaling, too many wastes metadata). Dynamic splitting adjusts boundaries automatically to size/traffic thresholds — hands-off elasticity, at higher coordination and split-storm complexity.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-event-stream', 'bb-coordination', 'bb-api-gateway'],
      hint: {
        vi: 'Nhớ đúng 5 bước an toàn: bắt luồng live → backfill → đối chiếu khớp → tăng dần đọc → lật quyền ghi nguyên tử.',
        en: 'Think in 5 safe phases: capture live stream → backfill → verify parity → ramp reads → atomic write cutover.',
      },
      edgeCases: [
        {
          vi: 'Lệnh DELETE xảy ra trước khi backfill tới dòng cũ có thể làm sống lại dòng đã xóa nếu UPSERT ngây thơ',
          en: 'Delete occurring before backfill reaches an old row resurrects deleted data if naive UPSERT runs',
        },
        {
          vi: 'Backfill vắt kiệt IOPS SSD làm vọt tail latency production',
          en: 'Backfill saturates SSD IOPS and spikes production tail latency',
        },
        {
          vi: 'Rollback sau khi đã lật write bắt buộc phải có reverse CDC để không mất đơn vừa ghi',
          en: 'Rollback after cutover requires reverse CDC so post-flip writes are not lost',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w6-distributed-kv-store',
      day: 6,
      title: 'Design a Distributed Key-Value Store (Dynamo-style)',
      difficulty: 'Hard',
      pattern: 'Consistent Hashing + Quorums + LSM Storage + Gossip',
      exerciseType: 'design',
      timeboxMinutes: 55,
      referenceUrl: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      referenceSource: 'Amazon Dynamo Paper',
      prompt: {
        vi: 'Thiết kế kho Key-Value phân tán độ sẵn sàng cao, mở rộng ngang (`put(key, value)` / `get(key)`) theo phong cách Amazon Dynamo và Cassandra, lưu hàng terabyte dữ liệu.',
        en: 'Design a highly available, horizontally scalable distributed Key-Value Store (`put(key, value)` / `get(key)`) inspired by Amazon Dynamo and Cassandra, storing terabytes of small-to-medium values.',
      },
      functionalRequirements: [
        {
          vi: 'Hỗ trợ `put(key, value, context)` và `get(key)` với giá trị nhị phân/JSON tới 1 MB.',
          en: 'Support `put(key, value, context)` and `get(key)` with arbitrary binary/JSON values up to 1 MB.',
        },
        {
          vi: 'Hỗ trợ điều chỉnh mức nhất quán linh hoạt theo từng request hoặc namespace (`N`, `R`, `W`).',
          en: 'Support tunable consistency per request or namespace (`N`, `R`, `W`).',
        },
        {
          vi: 'Phát hiện và trả về các phiên bản ghi đồng thời xung đột để ứng dụng hoặc chính sách tự gộp.',
          en: 'Detect and expose conflicting concurrent writes so clients or policies can resolve them.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ sẵn sàng cao (luôn ghi được khi hỏng node/rack) theo hướng AP / sloppy quorum.',
          en: 'High availability (always writable during node/rack failures) via AP / sloppy quorums.',
        },
        {
          vi: 'Độ trễ đọc/ghi P99 < 20 ms nội vùng ở 100K ops/giây.',
          en: 'P99 read/write latency < 20 ms within a region at 100K ops/sec.',
        },
        {
          vi: 'Mở rộng tuyến tính lên quy mô petabyte chỉ bằng cách thêm máy commodity.',
          en: 'Linear horizontal scalability to petabytes simply by adding commodity nodes.',
        },
      ],
      estimation: {
        vi: '100 TB dữ liệu × hệ số nhân bản N=3 = 300 TB thô. Dùng ổ NVMe 4 TB (chạy an toàn 70% = 2,8 TB khả dụng) → ~108 node. Ở 100K ops/s × 4 KB TB = 400 MB/s toàn cụm (~4 MB/s mỗi node).',
        en: '100 TB dataset × replication factor N=3 = 300 TB raw storage. Using 4 TB NVMe nodes (~70% safe fill = 2.8 TB usable) → ~108 nodes. At 100K ops/sec × 4 KB avg = 400 MB/s cluster throughput (~4 MB/s per node, easily handled).',
      },
      coreEntities: [
        'KVEntry {key, value_bytes, vector_clock, tombstone, ttl}',
        'RingTopology {vnode_tokens[], node_addr, rack_id, gossip_version}',
        'HintQueue {target_node, key, entry, created_at}',
      ],
      apiSketch: `PUT /v1/kv/{key}?w=2        body: {value, context: vector_clock} -> 200 {context}
GET /v1/kv/{key}?r=2                                               -> 200 {values[], context}
DELETE /v1/kv/{key}?w=2                                            -> 204 (writes tombstone)
# Internal peer RPC (gRPC): PutReplica / GetReplica / TransferHint / SyncMerkle`,
      highLevelDesign: [
        {
          vi: 'Phân mảnh key bằng **Consistent Hash Ring + vnodes** (vd 150 vnodes/máy) và nhân bản sang `N=3` máy vật lý khác rack/AZ.',
          en: 'Partition keys across a **Consistent Hash Ring with vnodes** (e.g., 150 vnodes/host) and replicate each key onto `N=3` distinct physical hosts across different racks/AZs.',
        },
        {
          vi: 'Quản lý thành viên cụm và phát hiện lỗi phi tập trung bằng **Gossip protocol** (trao đổi heartbeat mỗi giây, không có SPOF).',
          en: 'Maintain decentralized cluster membership and failure detection via a **Gossip protocol** (nodes exchange heartbeat counters every second; no single coordinator SPOF).',
        },
        {
          vi: 'Xử lý `put`/`get` qua bất kỳ node coordinator stateless nào bằng quorum `(N, R, W)`, **sloppy quorum** và **hinted handoff** khi node chính chết.',
          en: 'Handle `put`/`get` through any stateless coordinator node using tunable `(N, R, W)` quorums, **sloppy quorum**, and **hinted handoff** when a primary replica is unreachable.',
        },
        {
          vi: 'Theo dõi nhân quả bằng **vector clocks** (hoặc dotted version vectors): trả sibling versions khi xung đột để app merge, hoặc bật chế độ LWW.',
          en: 'Track write causality with **vector clocks** (or dotted version vectors): return sibling versions on concurrent conflicts so apps merge, or offer LWW mode.',
        },
        {
          vi: 'Trên mỗi node lưu trữ, dùng động cơ **LSM-tree** (Commit Log/WAL → MemTable RAM → SSTables đã sort + Bloom filter + compaction nền).',
          en: 'On each storage node, persist writes using an **LSM-tree engine** (append-only Commit Log/WAL → in-memory MemTable → sorted SSTables + Bloom filters + background compaction).',
        },
        {
          vi: 'Chữa lành sai lệch liên tục bằng **read repair** trên đường nóng và **Merkle-tree anti-entropy** ở nền.',
          en: 'Heal divergence continuously via **read repair** on the hot path and **Merkle-tree anti-entropy** in the background.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao storage node kiểu Dynamo/Cassandra chuộng LSM-Tree hơn B-Tree?',
            en: 'Why do Dynamo/Cassandra storage nodes use an LSM-Tree instead of a B-Tree?',
          },
          answer: {
            vi: 'Hệ KV tải ghi nặng tận dụng tối đa LSM-Tree: mọi `put` đều ghi nối tiếp vào Commit Log và chèn vào MemTable trên RAM (không tốn random disk seek). SSTable bất biến được xả tuần tự và gộp nền. Đường đọc vẫn nhanh nhờ Bloom filter bỏ qua nhanh các SSTable không chứa key.',
            en: 'Write-heavy KV stores benefit hugely from LSM-Trees: every `put` appends sequentially to a Commit Log and inserts into an in-memory MemTable (zero random disk seeks). Immutable SSTables flush sequentially and compact asynchronously. Reads stay fast using per-SSTable Bloom filters to skip files missing the key.',
          },
        },
        {
          question: {
            vi: 'Làm sao xóa key an toàn khi replica có thể mất mạng nhiều giờ?',
            en: 'How do you handle deletes safely when replicas can go offline for hours?',
          },
          answer: {
            vi: 'Không xóa vật lý ngay: ghi một dấu **tombstone** được nhân bản kèm version clock. Nếu xóa ngay, node offline quay lại thấy thiếu key sẽ làm sống lại bản cũ trong lúc anti-entropy. Phải giữ tombstone qua thời gian chờ outage tối đa (`gc_grace_seconds`, vd 10 ngày) rồi compaction mới dọn sạch.',
            en: 'Never erase data in place immediately: write a **tombstone** marker replicated with a version clock. Otherwise an offline node recovering later sees the key missing locally and resurrects the old copy during anti-entropy. Keep tombstones past the max offline outage grace period (`gc_grace_seconds`, e.g. 10 days) before compaction purges them.',
          },
        },
      ],
      buildingBlocks: ['bb-nosql-kv', 'bb-wide-column', 'bb-load-balancer', 'bb-coordination'],
      hint: {
        vi: 'Trình bày từ dưới lên hoặc theo trục: phân mảnh → nhân bản → quorum → phát hiện xung đột → tự lành → LSM engine.',
        en: 'Walk bottom-up: partitioning → replication → quorums → conflict detection → failure healing → single-node storage engine.',
      },
      edgeCases: [
        {
          vi: 'Vector clock phình to không giới hạn nếu hàng nghìn client ID sửa chung 1 key (dùng actor ID cấp server / cắt tỉa)',
          en: 'Unbounded vector clock growth if many client IDs update one key (prune/cap or server-side actor IDs)',
        },
        {
          vi: 'Tombstone chất đống làm chậm scan cho tới khi compaction hoàn tất',
          en: 'Tombstone pileup slows range/point scans until compaction runs',
        },
        {
          vi: 'Node vừa sống lại đồng bộ Merkle quá gắt làm nghẽn băng thông cụm nếu không throttle',
          en: 'Slow returning node floods network if Merkle sync isn’t bandwidth-throttled',
        },
      ],
    },
  ],
});
