import { defineWeek, type DesignLesson } from '@/content/schema';

export const week09 = defineWeek<DesignLesson>({
  week: 9,
  phase: 3,
  title: {
    vi: 'Nhất quán, Đồng thuận & Sinh ID',
    en: 'Consistency, Consensus & IDs',
  },
  subtitle: {
    vi: 'Áp dụng CAP/PACELC, đồng thuận Raft, sinh ID phân tán và xử lý xung đột.',
    en: 'Apply CAP/PACELC, Raft consensus, distributed ID generation, and conflict resolution.',
  },
  shortLabel: {
    vi: 'Nhất quán, Đồng thuận & ID',
    en: 'Consistency, Consensus & IDs',
  },
  topicKey: 'Distributed Correctness',
  lessonTopic: 'Consistency, Consensus & IDs',
  focusPatterns: ['CAP & PACELC', 'Raft Leader Election', 'Snowflake 64-bit IDs', 'OT vs CRDT'],
  prerequisites: [7],
  mindmap: { cx: 624, y: 566 },
  resourceIds: [
    'sd-jepsen-consistency',
    'sd-raft',
    'sd-twitter-snowflake',
    'sd-ddia',
    'sd-hello-core-concepts',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Twitter Snowflake IDs',
      en: 'Case Study: Twitter Snowflake IDs',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Gói 64 bit gồm: 1 bit dấu + 41 bit timestamp theo ms (~69 năm) + 10 bit worker ID + 12 bit sequence (4.096 ID/ms/node).',
        en: 'Packs 64 bits into 1 sign bit + 41-bit ms timestamp (~69 yrs) + 10-bit worker ID + 12-bit sequence (4,096 IDs/ms/node).',
      },
      {
        vi: 'Sinh ID phi tập trung xóa bỏ nghẽn auto-increment của DB nhưng vẫn giữ thứ tự gần đúng theo thời gian tốt cho B-Tree.',
        en: 'Decentralized generation removes DB auto-increment bottlenecks while preserving roughly time-ordered B-Tree inserts.',
      },
      {
        vi: 'Xử lý lệch đồng hồ phòng thủ: khi NTP lùi giờ phải tạm dừng sinh ID hoặc cảnh báo thay vì phát sinh ID trùng.',
        en: 'Handles clock skew defensively: NTP regression must pause generation or trigger alerting rather than emitting duplicates.',
      },
      {
        vi: 'So sánh rõ phương án: UUIDv4 (ngẫu nhiên, phình B-Tree), ticket server (SPOF ở DB), Snowflake (nhanh, có thứ tự, cần canh clock).',
        en: 'Compare alternatives cleanly: UUIDv4 (random B-Tree bloat), Flickr ticket servers (DB SPOF), Snowflake (ordered, fast, needs clock care).',
      },
    ],
    interviewPrompt: {
      vi: 'Phân tích cấu trúc 64 bit của Snowflake ID và xử lý thế nào nếu đồng hồ trên worker bị lùi 200 ms?',
      en: 'Walk through the 64-bit layout of a Snowflake ID and explain what happens if a worker clock jumps backward by 200 ms.',
    },
    resourceIds: ['sd-twitter-snowflake', 'sd-raft', 'sd-jepsen-consistency'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 8,
    mentalModel: {
      vi: 'Ở hệ phân tán, mạng chắc chắn sẽ bị chia cắt (partition) và đồng hồ vật lý trên các máy chắc chắn sẽ trôi lệch (clock skew). Tuần này trang bị bộ ngôn ngữ chính xác để ra quyết định: đánh đổi độ trễ/độ sẵn sàng theo **CAP & PACELC**, chọn mức nhất quán đúng nhu cầu (linearizable / causal / eventual), dùng **Raft** khi cần một sự thật duy nhất (single truth), và sinh **ID duy nhất phân tán** không cần khóa toàn cục.',
      en: 'In distributed systems, networks *will* partition and physical clocks *will* drift. This week gives you crisp vocabulary for hard guarantees: framing trade-offs with **CAP & PACELC**, picking the right consistency model (linearizable, causal, eventual), leaning on **Raft** when you need one agreed truth, and generating **globally unique IDs** without a central lock bottleneck.',
    },
    analogy: {
      vi: 'Raft giống hội đồng gồm 5 thẩm phán bỏ phiếu: bất kỳ quyết định nào cũng cần ít nhất 3 chữ ký (đa số/quorum) và mang số nhiệm kỳ (term) tăng dần; kể cả khi 2 thẩm phán mất liên lạc, 3 người còn lại vẫn làm việc nhất quán, còn phe thiểu số 2 người buộc phải tạm dừng chứ không được tự ra phán quyết mâu thuẫn.',
      en: 'Raft is like a 5-judge council: every decision requires at least 3 votes (a majority quorum) tagged with an ever-increasing term number. If 2 judges lose phone service, the 3-judge majority keeps ruling consistently while the isolated minority pauses instead of issuing contradictory verdicts.',
    },
    diagramCaption: {
      vi: 'Bên trái: chu trình Raft Leader Election & AppendEntries heartbeat với majority quorum. Bên phải: cấu trúc Snowflake 64-bit ID (1 sign · 41 timestamp · 10 worker · 12 sequence) cho phép mỗi node tự sinh 4,096 ID/ms.',
      en: 'Left: Raft leader election and AppendEntries heartbeats guarded by majority quorums. Right: 64-bit Snowflake ID layout (1 sign · 41 timestamp · 10 worker · 12 sequence) yielding 4,096 IDs/ms per worker.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Không thể để hai node cùng tưởng mình là leader, hoặc cần cấu hình/lock chuẩn xác',
          en: 'Need strict single-leader state, metadata registry, or service config',
        },
        pattern: 'Consensus (Raft / etcd / ZooKeeper)',
        complexity: 'Quorum ⌊N/2⌋+1 · 3 or 5 nodes',
        why: {
          vi: 'Chịu được tối đa `F` node lỗi trong cụm `2F+1` mà không bao giờ xảy ra split-brain.',
          en: 'Tolerates `F` node failures across `2F+1` voters with zero split-brain.',
        },
      },
      {
        signal: {
          vi: 'Thứ tự phản hồi quan trọng (comment reply sau bài gốc) nhưng vẫn muốn độ trễ thấp',
          en: 'Replies must follow parent posts while keeping low latency',
        },
        pattern: 'Causal Consistency',
        complexity: 'Partial order · Partition-tolerant',
        why: {
          vi: 'Mạnh hơn eventual nhưng không phải trả chi phí vòng lặp toàn cầu như linearizable.',
          en: 'Stronger than eventual without paying global coordination latency.',
        },
      },
      {
        signal: {
          vi: 'Cần ID 64-bit tăng gần theo thời gian (k-sorted), không cần DB trung tâm',
          en: 'Need 64-bit, k-sorted IDs without central DB coordination',
        },
        pattern: 'Snowflake ID Generator',
        complexity: '4,096 IDs/ms/node · Zero RTT',
        why: {
          vi: 'Vừa khít `BIGINT` và giữ B-tree index append-friendly thay vì chèn ngẫu nhiên như UUIDv4.',
          en: 'Fits in `BIGINT` and stays B-tree append-friendly unlike random UUIDv4.',
        },
      },
      {
        signal: {
          vi: 'Cộng tác offline/đa node không cần server khóa (bộ đếm, giỏ hàng, doc đơn giản)',
          en: 'Conflict-free multi-writer merges without central locks',
        },
        pattern: 'CRDT (State / Op-based)',
        complexity: 'Commutative · Eventual convergence',
        why: {
          vi: 'Mọi bản sao áp dụng thay đổi theo thứ tự nào cũng tự động hội tụ cùng kết quả.',
          en: 'Mathematical merge laws guarantee convergence regardless of message ordering.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Snowflake 64-bit ID Generator (kèm bảo vệ clock rollback)',
        en: 'Snowflake 64-bit ID Generator (with Clock Rollback Guard)',
      },
      code: `import time, threading

CUSTOM_EPOCH_MS = 1704067200000  # 2024-01-01T00:00:00Z

class SnowflakeGenerator:
    def __init__(self, worker_id: int):
        assert 0 <= worker_id < (1 << 10)  # 10 bits -> 1,024 workers
        self.worker_id = worker_id
        self.last_ts = -1
        self.seq = 0
        self.lock = threading.Lock()

    def next_id(self) -> int:
        with self.lock:
            now = int(time.time() * 1000)
            if now < self.last_ts:
                drift = self.last_ts - now
                if drift > 5:
                    raise RuntimeError(f"Clock moved backwards by {drift}ms")
                while now < self.last_ts:
                    now = int(time.time() * 1000)

            if now == self.last_ts:
                self.seq = (self.seq + 1) & 0xFFF  # 12 bits -> 4,096 IDs/ms
                if self.seq == 0:  # sequence exhausted, wait next millisecond
                    while now <= self.last_ts:
                        now = int(time.time() * 1000)
            else:
                self.seq = 0

            self.last_ts = now
            return ((now - CUSTOM_EPOCH_MS) << 22) | (self.worker_id << 12) | self.seq`,
    },
    dryRun: {
      input: 'Raft 5-node cluster [S1..S5]. Current leader S1 (Term 3) loses network and is partitioned alone from [S2, S3, S4, S5].',
      steps: [
        {
          vi: 'Phe đa số [S2, S3, S4, S5] không nhận heartbeat từ S1 quá election timeout (ngẫu nhiên 150–300ms).',
          en: 'Majority side [S2..S5] stops receiving heartbeats from S1 past a randomized election timeout (150–300ms).',
        },
        {
          vi: 'S3 timeout trước tiên, tăng term từ 3→4, đổi thành Candidate, tự bỏ phiếu và gửi `RequestVote(term=4)` tới các node.',
          en: 'S3 times out first, increments term 3→4, becomes Candidate, votes for itself, and broadcasts `RequestVote(term=4)`.',
        },
        {
          vi: 'S2 và S4 thấy log của S3 mới nhất và chưa bầu ai ở term 4 → gửi ACK. S3 đạt 3/5 phiếu (majority) → thành Leader Term 4.',
          en: 'S2 and S4 confirm S3’s log is at least as up-to-date and haven’t voted in term 4 → grant votes. S3 reaches 3/5 majority and becomes Leader Term 4.',
        },
        {
          vi: 'Trong khi đó, client lỡ ghi vào S1 cũ (đang cô lập). S1 cố replicate nhưng không bao giờ gom đủ 3/5 ACK → ghi KHÔNG bao giờ commit.',
          en: 'Meanwhile, a client accidentally sends a write to isolated S1. S1 cannot gather 3/5 ACKs, so the entry is NEVER committed.',
        },
        {
          vi: 'Mạng hồi phục: S1 nhận `AppendEntries(term=4)` từ S3, thấy term 4 > term 3 → lập tức hạ cấp về Follower và xóa mục chưa commit để khớp log S3.',
          en: 'When the partition heals, S1 receives `AppendEntries(term=4)` from S3, sees 4 > 3, immediately steps down to Follower, and truncates its uncommitted entry to match S3.',
        },
      ],
      output: 'Zero split-brain; all committed entries in Term 3 and Term 4 are preserved safely.',
    },
    pitfalls: [
      {
        vi: 'Nói sai định nghĩa CAP: hiểu "C" là mọi thứ của ACID hoặc tưởng bình thường vẫn phải chọn giữa C và A. Thực tế CAP **chỉ phát sinh khi có network partition (P)**; còn lúc mạng khỏe mạnh, hãy dùng **PACELC** để giải thích đánh đổi Latency (L) vs Consistency (C).',
        en: 'Misstating CAP: conflating "C" with ACID or claiming you always lose A. CAP triggers **only during a network partition (P)**; during normal operation, **PACELC** captures the real Latency (L) vs. Consistency (C) trade-off.',
      },
      {
        vi: 'Dùng đồng hồ vật lý (`time.time()` giữa 2 máy khác nhau) làm trọng tài tuyệt đối cho Last-Write-Wins (LWW): NTP có thể nhảy lùi hoặc lệch hàng chục ms làm xóa mất bản ghi thực sự mới hơn.',
        en: 'Trusting wall-clock timestamps across servers for Last-Write-Wins (LWW): NTP jumps and drift silently let older writes overwrite newer ones.',
      },
      {
        vi: 'Dùng `UUIDv4` ngẫu nhiên làm primary key của bảng MySQL/InnoDB lớn: ghi ngẫu nhiên xé nhỏ các trang lá B-tree (page split), làm giảm thông lượng ghi và phình ổ đĩa gấp nhiều lần so với Snowflake hoặc UUIDv7.',
        en: 'Using random `UUIDv4` as clustered primary keys in InnoDB/MySQL: random inserts shatter B-tree leaf pages, spiking write amplification compared to Snowflake or UUIDv7.',
      },
      {
        vi: 'Triển khai cụm Raft với số node **chẵn** (ví dụ 4 node): chịu lỗi vẫn chỉ là 1 node giống cụm 3 node nhưng lại tăng nguy cơ chia đôi phiếu (2–2 split vote). Luôn dùng số lẻ (`3` hoặc `5`).',
        en: 'Deploying an **even-numbered** Raft cluster (e.g. 4 nodes): fault tolerance stays 1 (same as 3 nodes) while adding split-vote risk. Always deploy odd counts (`3` or `5`).',
      },
      {
        vi: 'Chạy cả data plane khổng lồ qua cụm Raft (như etcd): consensus yêu cầu ghi log fsync và chờ quorum RTT mỗi thao tác nên chỉ dành cho metadata/control plane (tối đa vài nghìn write/s), không dùng làm kho log nghiệp vụ hàng trăm nghìn QPS.',
        en: 'Pushing high-volume user data through a consensus cluster like etcd: Raft fsync + quorum RTT fits control-plane metadata (thousands of writes/s), not raw high-QPS data planes.',
      },
    ],
    deepDiveSections: [
      {
        id: 'sd-w8-cap-pacelc',
        title: {
          vi: 'CAP & PACELC + Thứ bậc các mô hình Consistency',
          en: 'CAP & PACELC + The Consistency Model Hierarchy',
        },
        explanation: {
          vi: 'Mạng diện rộng không bao giờ tin cậy 100%, nên **P (Partition Tolerance)** là bắt buộc chứ không phải lựa chọn. Khi partition xảy ra, hệ thống chọn **CP** (từ chối ghi/đọc ở phía thiểu số để bảo vệ nhất quán, ví dụ Raft/Spanner/ngân hàng) hoặc **AP** (vẫn nhận ghi mọi nơi và đồng bộ sau, ví dụ Dynamo/Cassandra/giỏ hàng). Daniel Abadi bổ sung **PACELC**: ngay cả **E**lse (khi mạng KHÔNG lỗi), bạn vẫn phải chọn giữa **L**atency (đọc replica nhanh hơn nhưng có thể hơi cũ) và **C**onsistency (đợi đồng bộ qua quorum/vùng để dữ liệu luôn mới nhất).',
          en: 'Wide-area networks always drop packets eventually, making **P (Partition Tolerance)** mandatory. During a partition, a system picks **CP** (reject minority-side traffic to preserve safety, e.g. Raft/etcd/ledgers) or **AP** (stay available everywhere and reconcile later, e.g. Dynamo/Cassandra/carts). **PACELC** finishes the picture: **E**lse (when there is NO partition), you still choose between **L**atency (fast local/stale reads) and **C**onsistency (waiting for synchronous quorum agreement).',
        },
        bullets: [
          {
            vi: 'Linearizability (Strong Consistency): giống như chỉ tồn tại đúng 1 bản sao duy nhất; một khi thao tác ghi A hoàn tất thì mọi thao tác đọc B bắt đầu sau đó bắt buộc nhìn thấy A.',
            en: 'Linearizability: behaves as if only a single copy exists; once write A finishes, every read B starting afterward must observe A.',
          },
          {
            vi: 'Causal Consistency: giữ nguyên thứ tự các sự kiện có quan hệ nhân quả (A→B, như bài gốc→comment), trong khi các sự kiện độc lập có thể hiển thị khác thứ tự.',
            en: 'Causal Consistency: preserves ordering for causally linked operations (post→reply) while allowing concurrent unrelated events to arrive in any order.',
          },
          {
            vi: 'Eventual Consistency: chỉ đảm bảo nếu ngừng cập nhật, mọi bản sao *sẽ hội tụ* về cùng giá trị (không cam kết mất bao lâu).',
            en: 'Eventual Consistency: guarantees only that if writes stop, all replicas *eventually* converge — with no upper time bound.',
          },
        ],
        keyInsight: {
          vi: 'Đừng gắn nhãn "CP" hay "AP" cho cả công ty: trong cùng một app thương mại điện tử, **giỏ hàng/sản phẩm** nên là AP/EL (ưu tiên tốc độ & sẵn sàng), còn **tồn kho/thanh toán** bắt buộc là CP/EC.',
          en: 'Never label an entire product "CP" or "AP": inside one e-commerce app, the **cart and catalog** favor AP/EL while **inventory and payments** strictly require CP/EC.',
        },
        complexityTable: [
          {
            operation: 'Linearizable (CP/EC)',
            average: '1+ quorum RTT',
            worst: 'Unavailable on minority',
            note: {
              vi: 'etcd, ZooKeeper, bank ledger',
              en: 'etcd, ZooKeeper, bank ledger',
            },
          },
          {
            operation: 'Causal (AP/EL+)',
            average: 'Low local latency',
            worst: 'Tracks dependency vectors',
            note: {
              vi: 'Comment threads, social feeds',
              en: 'Comment threads, social interactions',
            },
          },
          {
            operation: 'Eventual (AP/EL)',
            average: 'Fastest local R/W',
            worst: 'Unbounded staleness window',
            note: {
              vi: 'DNS, view counters, shopping carts',
              en: 'DNS, view counters, shopping carts',
            },
          },
        ],
      },
      {
        id: 'sd-w8-raft',
        title: {
          vi: 'Leader Election & Giao thức đồng thuận Raft',
          en: 'Leader Election & the Raft Consensus Protocol',
        },
        explanation: {
          vi: 'Raft giải quyết bài toán đồng thuận bằng cách chia thành hai cơ chế dễ hiểu: **Leader Election** (bầu đúng 1 leader mỗi `term`) và **Log Replication** (leader nối lệnh vào log rồi gửi `AppendEntries` đến các follower; khi đạt majority `⌊N/2⌋ + 1`, lệnh được commit và áp dụng vào state machine). Mọi RPC đều đính kèm số `term` để node lạc hậu phát hiện và tự hạ cấp tức thì.',
          en: 'Raft makes consensus understandable by splitting it into **Leader Election** (at most one leader per numbered `term`) and **Log Replication** (the leader appends commands and sends `AppendEntries`; once a majority `⌊N/2⌋ + 1` persists the entry, it commits and applies to the state machine). Every RPC carries a `term` number so stale leaders immediately discover higher terms and step down.',
        },
        bullets: [
          {
            vi: 'Randomized election timeout (vd 150–300ms): ngăn các follower cùng timeout một lúc và chia phiếu (split vote) kéo dài.',
            en: 'Randomized election timeouts (e.g. 150–300ms) stop followers from waking up simultaneously and repeating split votes.',
          },
          {
            vi: 'Quy tắc bầu an toàn (log completeness): follower từ chối bỏ phiếu cho candidate nếu log của candidate cũ hơn log của chính mình (so `(lastLogTerm, lastLogIndex)`).',
            en: 'Log completeness restriction: a voter rejects candidates whose log is older than its own (comparing `(lastLogTerm, lastLogIndex)`).',
          },
          {
            vi: 'Ứng dụng thực tế trong System Design: bầu leader (lease), lưu metadata shard, Kubernetes control plane (`etcd`), Kafka controller (KRaft thay ZooKeeper).',
            en: 'Real-world uses: shard metadata, leader leases, Kubernetes control plane (`etcd`), and Kafka’s KRaft metadata quorum.',
          },
        ],
        keyInsight: {
          vi: 'Bạn không bao giờ cần tự code Raft trong phỏng vấn, nhưng phải giải thích mạch lạc: cụm **3 node chịu 1 lỗi, 5 node chịu 2 lỗi**, và tại sao minority không được phép commit.',
          en: 'You will never implement Raft on a whiteboard, but you must explain why **3 nodes survive 1 failure, 5 survive 2**, and why the minority side must stall rather than commit.',
        },
      },
      {
        id: 'sd-w8-unique-ids',
        title: {
          vi: 'So sánh thiết kế Unique ID: UUID vs Ticket Server vs Snowflake',
          en: 'Unique ID Generation: UUID vs Ticket Server vs Snowflake',
        },
        explanation: {
          vi: 'Khi một hệ thống vượt khỏi một database duy nhất, `AUTO_INCREMENT` không còn dùng chung được nữa. Bốn phương án tiêu biểu là: **UUIDv4** (128-bit ngẫu nhiên, không cần phối hợp nhưng phá index B-tree), **UUIDv7** (128-bit có 48-bit timestamp ở đầu, B-tree thân thiện), **DB Ticket Server** (Flickr dùng 2 máy MySQL sinh số lẻ/chẵn với bước nhảy +2), và **Snowflake** (64-bit gọn nhẹ gồm timestamp + worker ID + sequence cục bộ, sắp xếp gần đúng theo thời gian — k-sorted).',
          en: 'Once data spans multiple databases, single-node `AUTO_INCREMENT` breaks down. The four classic replacements are **UUIDv4** (128-bit random, zero coordination, hurts B-tree locality), **UUIDv7** (128-bit with leading 48-bit timestamp for B-tree friendliness), **DB Ticket Server** (Flickr’s two MySQL servers stepping by +2 from odd/even offsets), and **Snowflake** (compact 64-bit integer packing timestamp + worker ID + sequence for k-sorted order).',
        },
        bullets: [
          {
            vi: 'So sánh tốc độ & index: Snowflake / UUIDv7 giữ các ID mới chèn vào cuối trang B-tree nên write nhanh hơn hẳn UUIDv4.',
            en: 'Index locality: Snowflake and UUIDv7 append monotonically near the B-tree tail, vastly outperforming random UUIDv4 inserts.',
          },
          {
            vi: 'Giới hạn của Snowflake: cần cơ chế cấp phát `worker_id` không trùng (etcd/ZooKeeper hoặc StatefulSet index) và phải phòng ngừa NTP kéo ngược đồng hồ (`clock rollback`).',
            en: 'Snowflake trade-offs: requires unique `worker_id` assignment (via etcd/ZooKeeper or pod ordinal) and explicit guards against NTP clock rollbacks.',
          },
          {
            vi: 'Khía cạnh bảo mật: ID tăng tuần tự tiết lộ số lượng đơn hàng/tài khoản (enumeration attack); nếu cần che giấu với API công khai, hãy mã hóa/hashid hoặc dùng UUIDv7/opaque slug ở tầng ngoại vi.',
            en: 'Security note: sequential or Snowflake IDs leak volume and creation time; obfuscate external URLs or pair internal BIGINT keys with public opaque slugs.',
          },
        ],
        keyInsight: {
          vi: 'Hãy kiểm tra ngay từ bước Requirements: "Cần 64-bit integer hay 128-bit string được? Có bắt buộc sắp xếp theo thời gian không? Quy mô bao nhiêu ID/giây?" — ba câu hỏi này tự động chốt đáp án.',
          en: 'Three quick requirement questions settle any ID-generator prompt: "Must it fit in 64 bits? Does it need time ordering? What is peak IDs/sec?"',
        },
        complexityTable: [
          {
            operation: 'UUIDv4',
            average: '128-bit · 0 RTT',
            worst: 'Random B-tree fragmentation',
            note: {
              vi: 'Đơn giản nhất nhưng không k-sorted',
              en: 'Simplest; not time-sortable',
            },
          },
          {
            operation: 'UUIDv7',
            average: '128-bit · 0 RTT',
            worst: '2× storage vs 64-bit',
            note: {
              vi: 'Chuẩn mới cho hệ thống không ép 64-bit',
              en: 'Great modern default when 128-bit is okay',
            },
          },
          {
            operation: 'DB Ticket Server',
            average: '64-bit · 1 DB RTT',
            worst: 'DB bottleneck / SPOF risk',
            note: {
              vi: 'Không phụ thuộc clock; cần sharded step',
              en: 'Clock-independent; central coordination cost',
            },
          },
          {
            operation: 'Snowflake',
            average: '64-bit · 0 RTT',
            worst: 'Clock rollback + worker IDs',
            note: {
              vi: '4,096 ID/ms/node · k-sorted',
              en: '4,096 IDs/ms/node · k-sorted',
            },
          },
        ],
      },
      {
        id: 'sd-w8-clocks-conflicts',
        title: {
          vi: 'Clocks, Vector Clocks & Giải quyết xung đột (LWW vs CRDT vs OT)',
          en: 'Clocks, Vector Clocks & Conflict Resolution (LWW vs CRDT vs OT)',
        },
        explanation: {
          vi: 'Vì không có chiếc đồng hồ toàn cục chính xác tuyệt đối, hệ phân tán dùng **logical clocks** (Lamport timestamps, Vector clocks) để nắm bắt quan hệ *happens-before* (A xảy ra trước B) và phát hiện hai bản ghi thực sự **concurrent** (xung đột). Khi phát hiện xung đột, hệ thống có ba hướng giải quyết: **Last-Write-Wins (LWW)** (đơn giản nhưng âm thầm làm mất dữ liệu), **ứng dụng tự merge** (Dynamo trả cả 2 phiên bản giỏ hàng để gộp hợp), hoặc cấu trúc **CRDT / OT** (dùng trong Google Docs/Figma để nhiều người gõ cùng lúc vẫn hội tụ chính xác).',
          en: 'Because no perfectly synchronized global clock exists, distributed systems rely on **logical clocks** (Lamport timestamps, Vector clocks) to capture *happens-before* causality and detect genuinely **concurrent** writes. Once a conflict is detected, three strategies apply: **Last-Write-Wins (LWW)** (simple, silently drops concurrent updates), **application-level merge** (like Dynamo unioning shopping cart siblings), or **CRDT / OT** (powering collaborative editors like Google Docs and Figma).',
        },
        bullets: [
          {
            vi: 'Vector clock `[A:2, B:1]` vs `[A:1, B:2]`: không vector nào lớn hơn hoàn toàn vector kia → phát hiện chắc chắn đây là **xung đột đồng thời**, không phải ghi đè nhân quả.',
            en: 'Vector clocks `[A:2, B:1]` vs `[A:1, B:2]`: neither dominates the other → unambiguously detects a **concurrent conflict** rather than causal overwrite.',
          },
          {
            vi: 'OT (Operational Transformation): biến đổi tọa độ insert/delete thông qua máy chủ trung tâm (Google Docs); ít bộ nhớ metadata nhưng thuật toán phức tạp khi mất kết nối lâu.',
            en: 'OT (Operational Transformation): transforms character offsets via a central authority (Google Docs); compact metadata, complex to get right across offline branches.',
          },
          {
            vi: 'CRDT (Conflict-free Replicated Data Type): gán ID duy nhất bất biến cho từng ký tự để mọi replica tự hội tụ mà không cần server trung tâm (rất hợp offline/P2P, tốn thêm RAM metadata).',
            en: 'CRDT (Conflict-free Replicated Data Type): assigns unique immutable character IDs so peers converge without a central coordinator (great offline/local-first, higher memory overhead).',
          },
        ],
        keyInsight: {
          vi: 'Chỉ dùng **LWW** khi "thua cuộc mất dữ liệu" là chấp nhận được (như trạng thái online cuối cùng); với dữ liệu người dùng tạo ra (giỏ hàng, tài liệu, hóa đơn), hãy giữ lịch sử hoặc dùng CRDT/merge.',
          en: 'Use **LWW** only where silent drop of a concurrent write is harmless (e.g. last-seen presence); for user-authored state (carts, docs, balances), merge siblings or use CRDTs/OT.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w8-q1',
        quote: {
          vi: 'Trong bài viết công bố Snowflake năm 2010, Twitter chọn giải pháp 64-bit phi tập trung gồm timestamp, worker ID và sequence number để tạo ra hàng chục nghìn ID/giây được sắp xếp gần theo thời gian (k-sorted) mà không cần một database khóa trung tâm.',
          en: 'In its 2010 Snowflake announcement, Twitter chose a decentralized 64-bit layout combining timestamp, worker ID, and local sequence to produce tens of thousands of roughly time-ordered (k-sorted) IDs per second with no central coordination lock.',
        },
        takeaway: {
          vi: 'Diễn giải từ blog kỹ thuật Twitter: giữ nguyên định dạng 64-bit giúp tương thích ngược hệ thống cũ đồng thời cải thiện hiệu năng B-tree.',
          en: 'Paraphrased from the 2010 post: keeping IDs at 64 bits preserved compatibility with existing systems while keeping indexes append-friendly.',
        },
        sourceName: 'X (Twitter) Engineering',
        articleTitle: 'Announcing Snowflake',
        url: 'https://blog.x.com/engineering/en_us/a/2010/announcing-snowflake',
        resourceId: 'sd-twitter-snowflake',
      },
      {
        id: 'sd-w8-q2',
        quote: {
          vi: 'Trang tham khảo của Jepsen xếp hạng các mô hình nhất quán từ mạnh nhất (Strict Serializability / Linearizability) đến yếu nhất (Eventual) và chỉ rõ: linearizability bảo đảm thứ tự thời gian thực trên một đối tượng, còn causal consistency chỉ giữ thứ tự giữa các thao tác có quan hệ nhân quả.',
          en: 'Jepsen’s consistency map orders guarantees from strongest (Strict Serializability / Linearizability) down to Eventual, clarifying that linearizability enforces real-time order per object while causal consistency preserves only causally dependent operation chains.',
        },
        takeaway: {
          vi: 'Dùng chính xác thuật ngữ Jepsen (thay vì nói mơ hồ "strong vs weak") sẽ nâng rõ rệt điểm System Design của bạn.',
          en: 'Using precise Jepsen terms instead of vague "strong vs. weak" labels immediately sharpens senior-level design discussions.',
        },
        sourceName: 'Jepsen',
        articleTitle: 'Consistency Models',
        url: 'https://jepsen.io/consistency',
        resourceId: 'sd-jepsen-consistency',
      },
      {
        id: 'sd-w8-q3',
        quote: {
          vi: 'Tài liệu Raft thiết kế thuật toán đồng thuận xoay quanh tính dễ hiểu bằng cách tách rõ bầu chọn leader (leader election), nhân bản log (log replication) và an toàn (safety) dựa trên số nhiệm kỳ tăng dần.',
          en: 'Raft structures consensus around understandability by cleanly separating leader election, log replication, and safety guarantees under monotonically increasing terms.',
        },
        takeaway: {
          vi: 'Xem trực quan hóa tại raft.github.io giúp bạn hiểu sâu chỉ trong 10 phút cơ chế Split Vote và Log Catch-up.',
          en: 'Walking through the interactive visualizer on raft.github.io clarifies split votes and log catch-up faster than pages of equations.',
        },
        sourceName: 'Raft Consensus',
        articleTitle: 'The Raft Consensus Algorithm',
        url: 'https://raft.github.io/',
        resourceId: 'sd-raft',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w8-quiz-1',
        question: {
          vi: 'Khi mạng hoàn toàn bình thường (KHÔNG có partition), hai hệ thống Dynamo (chọn `W=1, R=1`) và etcd (Raft quorum) khác nhau ở chữ cái nào trong mô hình **PACELC**?',
          en: 'When the network is healthy (NO partition), which letters of **PACELC** differentiate a Dynamo (`W=1, R=1`) setup from etcd (Raft quorum)?',
        },
        answer: {
          vi: 'Trong phần **EL/EC** (Else — khi không có partition): Dynamo `W=1, R=1` là **PA/EL** (ưu tiên Latency cực thấp khi mạng khỏe), còn etcd/Raft là **PC/EC** (luôn trả độ trễ quorum để bảo đảm Consistency tuyến tính ngay cả lúc mạng khỏe).',
          en: 'The **EL/EC** half (Else — no partition): Dynamo `W=1, R=1` is **PA/EL** (optimizing for low Latency), while etcd/Raft is **PC/EC** (always paying quorum RTT to enforce linearizable Consistency).',
        },
      },
      {
        id: 'sd-w8-quiz-2',
        question: {
          vi: 'Một node sinh Snowflake ID vừa bị NTP đồng bộ lùi đồng hồ 20ms. Nếu cứ tiếp tục sinh ID bằng timestamp mới, rủi ro gì xảy ra và bạn xử lý ra sao?',
          en: 'An NTP sync nudges a Snowflake worker’s clock backward by 20ms. What breaks if you keep minting IDs, and how do you handle it?',
        },
        answer: {
          vi: 'Rủi ro nghiêm trọng là **sinh trùng ID** (đụng chính timestamp + worker_id + sequence đã phát 20ms trước đó). Xử lý theo mức độ: (1) Trôi nhẹ (< 5ms) → tạm pause chờ đồng hồ bắt kịp `last_ts`; (2) Trôi sâu → trả lỗi / xoay sang node khỏe hoặc bật logical sequence backup + dùng **monotonic clock** (`time.monotonic_ns`) để đo chênh lệch nội bộ trong phiên.',
          en: 'You risk **ID collisions** (reusing a previously emitted timestamp + worker_id + sequence). Mitigations: (1) For tiny drift (<5ms), busy-wait until time catches up to `last_ts`; (2) For larger drift, refuse/fail over to a healthy worker, and rely on a monotonic clock offset within each process lifetime.',
        },
      },
      {
        id: 'sd-w8-quiz-3',
        question: {
          vi: 'Vì sao Google Docs theo truyền thống chọn **OT** thay vì **CRDT**, trong khi ứng dụng local-first/offline như Figma/Excalidraw lại chuộng **CRDT**?',
          en: 'Why did classic Google Docs pick **OT** while local-first collaborative apps often favor **CRDTs**?',
        },
        answer: {
          vi: 'Google Docs luôn dựa vào server trung tâm làm nguồn thứ tự duy nhất nên **OT** chạy ổn định với metadata rất gọn (chỉ gửi operation delta). Ngược lại, ứng dụng cần làm việc offline lâu hoặc peer-to-peer không thể đợi server xác nhận thứ tự; **CRDT** cho phép mọi client tự hội tụ toán học khi sync lại mà không cần bộ biến đổi trung tâm phức tạp (đổi lại tốn thêm bộ nhớ tombstone/ID).',
          en: 'Google Docs assumes a central server to serialize edits, letting **OT** operate with compact metadata. Offline-first or peer-to-peer tools cannot rely on a central serializer; **CRDTs** mathematically guarantee convergence upon reconnect without central transformation logic, trading higher metadata/tombstone memory.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w8-cap-pacelc',
      day: 0,
      title: 'CAP & PACELC',
      difficulty: 'Easy',
      pattern: 'CAP / PACELC Decision Matrix',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://jepsen.io/consistency',
      referenceSource: 'Jepsen',
      prompt: {
        vi: 'Phân loại bốn phân hệ của nền tảng đặt vé máy bay theo cả CAP (khi mạng bị chia cắt) lẫn PACELC (khi mạng khỏe): (1) cache tìm kiếm chuyến bay, (2) sơ đồ chọn ghế, (3) số dặm thưởng loyalty, và (4) sổ cái thanh toán vé.',
        en: 'Classify four subsystems of an airline booking platform under both CAP (during a network partition) and PACELC (normal operation): (1) flight search cache, (2) seat assignment map, (3) loyalty miles balance, and (4) ticket payment ledger.',
      },
      functionalRequirements: [
        {
          vi: 'Chặn tuyệt đối việc xếp trùng một ghế (12A) hoặc trừ tiền đúp khi mạng chia cắt.',
          en: 'Prevent assigning the exact same seat (12A) or double-charging a passenger during partitions.',
        },
        {
          vi: 'Giữ tính năng tìm chuyến bay nhanh và sẵn sàng toàn cầu ngay cả khi suy giảm đường truyền vùng.',
          en: 'Keep flight search fast and available globally even when a regional link degrades.',
        },
        {
          vi: 'Giải thích rõ đánh đổi độ trễ vs độ nhất quán khi mạng hoạt động bình thường.',
          en: 'Clearly justify latency vs consistency choices during healthy network operation.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không có đặt trùng (an toàn tuyệt đối) cho kho ghế và thanh toán.',
          en: 'Zero double-bookings (strict safety) for seat inventory and payments.',
        },
        {
          vi: 'Độ trễ tìm chuyến bay P95 < 50 ms trên toàn cầu.',
          en: 'Flight search P95 latency < 50 ms globally.',
        },
        {
          vi: 'Giảm thiểu RTT liên vùng không cần thiết trên các phân hệ phụ.',
          en: 'Minimize unnecessary cross-region RTTs on non-critical subsystems.',
        },
      ],
      estimation: {
        vi: 'Ghi quorum liên vùng (US↔EU↔APAC) cộng thêm ~100–180 ms RTT mỗi commit; đọc cục bộ từ cache PA/EL chỉ mất ~1–5 ms (nhanh hơn 30×).',
        en: 'Cross-region quorum write (US↔EU↔APAC) adds ~100–180 ms RTT every commit; local read from an AP/EL cache responds in ~1–5 ms (30× faster).',
      },
      coreEntities: [
        'SeatInventory {flight_id, seat_no, status, booking_id} (PC/EC)',
        'FlightSearchDoc {route, date, min_price_hint, ttl} (PA/EL)',
        'PaymentLedger {tx_id, amount_cents, status} (PC/EC)',
      ],
      apiSketch: `Flight search:    PA/EL  (Dynamo/Redis edge replicas, eventual price hint)
Seat selection:   PC/EC  (Raft/Postgres primary quorum, reject minority writes)
Loyalty miles:    PA/EL or PC/EC (idempotent ledger, eventual display balance)
Payment ledger:   PC/EC  (strict serializability / synchronous quorum)`,
      highLevelDesign: [
        {
          vi: 'Phân loại độc lập từng phân hệ thay vì gắn một nhãn CAP duy nhất cho toàn bộ ứng dụng.',
          en: 'Map each subsystem independently instead of assigning one global CAP label to the entire platform.',
        },
        {
          vi: 'Gán **PC/EC** cho chọn ghế và thanh toán: từ chối ghi ở phía thiểu số khi partition để không bao giờ bán đúp ghế 12A, và chấp nhận RTT quorum cả khi mạng khỏe.',
          en: 'Assign **PC/EC** to seat inventory and payments: reject writes on a partitioned minority rather than double-booking seat 12A, and pay quorum RTT even when healthy.',
        },
        {
          vi: 'Gán **PA/EL** cho tìm chuyến bay: trả giá gợi ý từ cache/replica trong vài ms ở mọi trạng thái, chỉ xác thực giá thật lúc checkout.',
          en: 'Assign **PA/EL** to flight search: serve cached/replica fares in milliseconds during both healthy and partitioned states, re-validating exact price only at checkout.',
        },
        {
          vi: 'Xử lý **dặm thưởng loyalty** bằng sổ cái sự kiện idempotent append-only để đồng bộ sạch mà không khóa luồng tìm kiếm/đặt vé.',
          en: 'Treat **loyalty miles** with an append-only idempotent event ledger so updates reconcile cleanly without blocking search/booking UX.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao người phỏng vấn kỳ cựu luôn phản biện khi ứng viên nói "chúng em chọn CA"?',
            en: 'Why do experienced interviewers push back when a candidate says "we pick CA"?',
          },
          answer: {
            vi: 'Trong mọi hệ phân tán chạy qua mạng thật, mất gói và chia cắt mạng (P) *chắc chắn xảy ra* — bạn không thể từ chối P. Lựa chọn thực tế là CP hay AP *khi có partition*, và Latency hay Consistency (EL hay EC) *khi mạng bình thường*.',
            en: 'In any multi-node distributed system over real networks, packet loss and partitions (P) *will* happen regardless of choice — you cannot opt out of P. The real choice is CP vs AP *during* a partition, and Latency vs Consistency (EL vs EC) *elsewhere*.',
          },
        },
        {
          question: {
            vi: 'Bước chuyển từ tìm kiếm (PA/EL) sang thanh toán (PC/EC) nối với nhau mượt mà thế nào?',
            en: 'How does the flight-search-to-checkout handoff bridge PA/EL and PC/EC cleanly?',
          },
          answer: {
            vi: 'Tìm kiếm dùng đọc PA/EL rẻ tiền để 99% lưu lượng duyệt web nhanh và bền bỉ. 1% bấm "Đặt ghế" mới bước vào transaction PC/EC khóa và xác thực giá/ghế sống ngay trước khi thu tiền.',
            en: 'Search uses cheap PA/EL reads so 99% of browsing traffic stays fast and resilient. The 1% who click "Book Seat" enter a PC/EC transaction that locks/verifies the live fare and seat status right before charging.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-nosql-kv', 'bb-cache-redis', 'bb-coordination'],
      hint: {
        vi: 'Luôn tách đề bài theo mức độ sống còn của từng thao tác — đừng gắn 1 nhãn CAP chung cho cả công ty.',
        en: 'Always split the prompt by read/write criticalness — never assign one CAP label to a whole company.',
      },
      edgeCases: [
        {
          vi: 'Giá cache PA/EL lệch với giá thật PC/EC ở checkout (hiển thị thông báo rõ cho khách)',
          en: 'Cached PA/EL price differs from live PC/EC checkout price (show clear fare-updated prompt)',
        },
        {
          vi: 'Partition bất đối xứng cho phép client chạm replica thiểu số trong khi leader trông như đã chết',
          en: 'Asymmetric partition allows client to reach minority replica while leader looks dead',
        },
        {
          vi: 'Định tuyến nhầm vào read replica vô tình biến bước kiểm tra ghế PC/EC thành đọc cũ EL',
          en: 'Read-replica routing accidentally turns a PC/EC seat check into an EL stale read',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w8-consistency-models',
      day: 1,
      title: 'Consistency models: linearizable, causal, eventual',
      difficulty: 'Medium',
      pattern: 'Right-Sized Consistency Guarantees',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://jepsen.io/consistency',
      referenceSource: 'Jepsen',
      prompt: {
        vi: 'Phân tích các lỗi hiển thị thực tế cho ba bài toán — (1) distributed lock/lease, (2) luồng bình luận trả lời theo cây, và (3) bộ đếm lượt xem video — rồi chọn mô hình nhất quán yếu nhất vẫn bảo đảm đúng.',
        en: 'Analyze concrete user-visible anomalies for three workloads — (1) distributed lock/leader lease, (2) threaded comment replies, and (3) video view counter — and pick the weakest consistency model that stays correct.',
      },
      functionalRequirements: [
        {
          vi: 'Distributed lock: không bao giờ cấp cùng một lock độc quyền cho hai worker đang chạy.',
          en: 'Distributed lock: never grant the same exclusive lock to two active workers simultaneously.',
        },
        {
          vi: 'Chuỗi bình luận: không bao giờ hiện reply trước bình luận cha mà nó trả lời.',
          en: 'Comment threads: never display a reply before the parent comment it responds to.',
        },
        {
          vi: 'Bộ đếm lượt xem: chịu được lượng tăng đồng thời khổng lồ với tổng số xấp xỉ thời gian thực.',
          en: 'View counter: absorb massive concurrent increments with approximate real-time totals.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tối thiểu hóa độ trễ phối hợp ở nơi không cần thứ tự toàn cục nghiêm ngặt.',
          en: 'Minimize coordination latency wherever strict global ordering is unnecessary.',
        },
        {
          vi: 'Giải thích rõ vì sao mô hình yếu hơn sẽ gây sai cho từng bài toán.',
          en: 'Explain clearly why weaker models break correctness for each chosen requirement.',
        },
        {
          vi: 'Nêu rõ biên độ cũ chấp nhận được khi nới lỏng độ nhất quán.',
          en: 'Quantify real-time staleness bounds where relaxed models are used.',
        },
      ],
      estimation: {
        vi: 'Commit quorum linearizable 3 AZ: ~5–15 ms (nội vùng) hoặc ~80–150 ms (liên vùng). Metadata nhân quả thêm < 100B vector. Bộ đếm eventual cục bộ tốn < 1 ms (~100K/giây).',
        en: 'Linearizable quorum commit across 3 AZs: ~5–15 ms (same region) or ~80–150 ms (cross-region). Causal tracking adds tiny version-vector bytes (< 100B). Eventual local counter increments run in < 1 ms (~100K/s).',
      },
      coreEntities: [
        'LeaseLock {resource, owner_id, fencing_token, expires_at} (Linearizable)',
        'Comment {id, parent_id, depends_on_clock, body} (Causal)',
        'ViewCount {video_id, shard_id, count} (Eventual / G-Counter CRDT)',
      ],
      apiSketch: `Lock:     Linearizable (etcd CAS + fencing token)  -> single global real-time order
Comments: Causal (depends_on parent_id / vector clock) -> partial order preserves reply->parent
Views:    Eventual (sharded G-Counter, merge = max per shard) -> convergent, zero locks`,
      highLevelDesign: [
        {
          vi: 'Chỉ dùng **Linearizability** cho dịch vụ lock/lease (chạy trên Raft/etcd) để sau khi nhả lock hoàn tất, mọi lượt xin sau chắc chắn thấy trạng thái mới.',
          en: 'Use **Linearizability** strictly for the lock/lease service (backed by Raft/etcd) so once a lock release completes, any subsequent acquisition observes the new state.',
        },
        {
          vi: 'Dùng **Causal Consistency** cho bình luận: gắn metadata nhân quả (parent ID / vector clock) để replica chờ/tải bình luận cha trước khi hiển thị reply.',
          en: 'Use **Causal Consistency** for comment threads: tag replies with causal metadata (parent ID / vector clock) so replicas buffer/fetch missing parents before rendering replies.',
        },
        {
          vi: 'Dùng **Eventual Consistency** (sharded counter / PN-Counter CRDT) cho lượt xem: tăng cục bộ trên từng replica và gộp nền không cần khóa xuyên node.',
          en: 'Use **Eventual Consistency** (sharded counters / PN-Counter CRDT) for view counts: replicas increment locally and merge asynchronously with zero cross-node blocking.',
        },
        {
          vi: 'Ghi rõ các bất thường cho phép (stale read, lệch tạm thời) để đội sản phẩm thống nhất SLA.',
          en: 'Document anomalies explicitly (stale reads, out-of-order causality, temporary divergence) so product stakeholders agree on exact SLA behavior.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Giải thích chính xác sự khác biệt giữa Linearizability và Sequential Consistency.',
            en: 'Explain the exact difference between Linearizability and Sequential Consistency.',
          },
          answer: {
            vi: 'Sequential consistency chỉ cần mọi node đồng ý *một* thứ tự toàn cục tôn trọng thứ tự chương trình của từng client, dù có thể trễ so với đồng hồ thật. Linearizability thêm ràng buộc **thời gian thực**: nếu ghi A kết thúc trước khi đọc B bắt đầu theo thời gian thực, B BẮT BUỘC thấy A (hoặc mới hơn).',
            en: 'Sequential consistency requires all nodes to agree on *some* global order of operations that respects each individual client’s program order, even if delayed relative to wall-clock time. Linearizability adds the **real-time recency constraint**: if write A finishes before read B starts in real time, B MUST see A (or something newer).',
          },
        },
        {
          question: {
            vi: 'Vì sao Causal Consistency thường được gọi là điểm ngọt cho mạng xã hội?',
            en: 'Why is Causal Consistency often called the sweet spot for social apps?',
          },
          answer: {
            vi: 'Linearizability ép phối hợp xuyên lục địa ngay cả cho hai người dùng chẳng liên quan gì nhau. Causal consistency vẫn sẵn sàng khi partition và phản hồi tại vùng, đồng thời triệt tiêu lỗi khó chịu nhất với mắt người (thấy câu trả lời trước câu hỏi).',
            en: 'Linearizability forces cross-region coordination even for unrelated users posting simultaneously. Causal consistency stays available during partitions and responds locally, while eliminating the most jarring human-visible bug (seeing an answer before the question).',
          },
        },
      ],
      buildingBlocks: ['bb-coordination', 'bb-nosql-kv', 'bb-cache-redis'],
      hint: {
        vi: 'Chọn mô hình *yếu nhất* đủ loại bỏ lỗi thật — trả giá linearizability ở mọi nơi sẽ bóp chết khả năng mở rộng.',
        en: 'Pick the *weakest* model that eliminates real anomalies — paying for linearizability everywhere kills scale.',
      },
      edgeCases: [
        {
          vi: 'Reply tới Region B trước khi bài cha kịp nhân bản từ Region A (comment mồ côi)',
          en: 'Orphan reply arrives at Region B before parent post replicates from Region A',
        },
        {
          vi: 'Client cache kết quả đọc lock cũ và tưởng mình vẫn đang giữ quyền (cần fencing token)',
          en: 'Client caches stale lock read and believes it still holds ownership (needs fencing token)',
        },
        {
          vi: 'Kênh liên lạc ngoài luồng ("Mình vừa đăng xong, F5 đi!") làm lộ độ trễ replica không linearizable',
          en: 'Cross-user communication out-of-band ("I just uploaded it — check now!") exposes non-linearizable replica lag',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w8-leader-election-raft',
      day: 2,
      title: 'Leader election & Raft overview',
      difficulty: 'Medium',
      pattern: 'Consensus Quorum (2F+1) + Term Fencing',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://raft.github.io/',
      referenceSource: 'Raft Consensus',
      prompt: {
        vi: 'Thiết kế bộ điều phối cấu hình và shard metadata chịu lỗi bằng cụm Raft 5 node (kiểu etcd/KRaft), nêu rõ leader election, log replication, chống split vote và an toàn đường đọc.',
        en: 'Design a fault-tolerant configuration & shard-metadata coordinator using a 5-node Raft cluster (like etcd/KRaft), detailing leader election, log replication, split-vote prevention, and read safety.',
      },
      functionalRequirements: [
        {
          vi: 'Lưu metadata tối quan trọng của cụm (shard map, feature flag, lease leader) một cách nhất quán.',
          en: 'Store critical cluster metadata (shard maps, feature flags, service leader leases) consistently.',
        },
        {
          vi: 'Tự động bầu leader mới nếu leader hiện tại sập hoặc bị cô lập mạng.',
          en: 'Elect a new leader automatically if the current leader crashes or becomes partitioned.',
        },
        {
          vi: 'Đảm bảo mọi cập nhật cấu hình đã commit không bao giờ mất dù hỏng tới 2 node.',
          en: 'Guarantee committed configuration updates are never lost across up to 2 node failures.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không split-brain (không bao giờ có 2 leader commit cùng một term).',
          en: 'Zero split-brain (never two committed leaders within the same term).',
        },
        {
          vi: 'Thời gian bầu lại leader hoàn tất < 1 giây trong mạng LAN bình thường.',
          en: 'Leader failover election completes within < 1 second under normal LAN latency.',
        },
        {
          vi: 'Hỗ trợ đọc linearizable an toàn mà không trả dữ liệu cũ từ follower.',
          en: 'Support linearizable reads without corrupting stale follower responses.',
        },
      ],
      estimation: {
        vi: 'Cụm 5 node rải qua 3 AZ (vd 2+2+1) chịu được 2 lỗi (`2F+1 = 5 → F=2`). Majority quorum = 3 ACK. LAN fsync + RPC ≈ 3–8 ms/write → ~1.000–5.000 write metadata/giây (chỉ dùng cho control plane!).',
        en: '5-node cluster across 3 AZs (e.g. 2+2+1) survives 2 failures (`2F+1 = 5 → F=2`). Majority quorum = 3 ACKs. LAN fsync + RPC round-trip ≈ 3–8 ms/write → ~1,000–5,000 metadata writes/sec (metadata plane only!).',
      },
      coreEntities: [
        'RaftState {current_term, voted_for, log: [(term, index, cmd)], commit_index}',
        'RequestVoteRPC {term, candidate_id, last_log_index, last_log_term}',
        'AppendEntriesRPC {term, leader_id, prev_log_idx, prev_log_term, entries[], leader_commit}',
      ],
      apiSketch: `Cluster: 5 Raft voters [S1..S5] (quorum = 3)
Election:  heartbeat_interval = 50ms, election_timeout = random(150ms..300ms)
Write:     Leader appends (term, idx, cmd) -> fsync + AppendEntries to peers
           -> commit once >= 3 nodes persist -> apply FSM -> respond OK
LinearRead: Leader ReadIndex check (heartbeat quorum) before serving state`,
      highLevelDesign: [
        {
          vi: 'Triển khai số node Raft **lẻ** (5 voter) rải qua 3 AZ để mất trọn 1 AZ (2 node) vẫn còn đa số 3 node hoạt động.',
          en: 'Deploy an odd number of Raft nodes (5 voters) spread across 3 AZs so losing any 1 full AZ (2 nodes) leaves a 3-node majority quorum intact.',
        },
        {
          vi: 'Leader gửi heartbeat `AppendEntries` định kỳ (50 ms); follower dùng election timeout ngẫu nhiên (150–300 ms) để phá split vote kéo dài.',
          en: 'Leaders send periodic `AppendEntries` heartbeats (50 ms); followers use randomized election timeouts (150–300 ms) to prevent persistent split votes.',
        },
        {
          vi: 'Áp **quy tắc log completeness**: voter từ chối bầu cho candidate có log cũ hơn mình `(lastLogTerm, lastLogIndex)`, bảo đảm entry đã commit luôn sống qua bầu cử.',
          en: 'Enforce Raft’s **log completeness rule**: voters reject any candidate whose log `(lastLogTerm, lastLogIndex)` is older than theirs, ensuring committed entries survive elections.',
        },
        {
          vi: 'Không áp dụng entry chưa commit vào state machine; leader cũ bị cô lập phía thiểu số không bao giờ gom đủ đa số để commit.',
          en: 'Keep **non-committed writes unapplied** until replicated on a majority quorum; minority isolated leaders cannot commit anything.',
        },
        {
          vi: 'Phục vụ đọc linearizable bằng **ReadIndex** (leader xác nhận lại vẫn giữ đa số trước khi trả) thay vì đọc ngây thơ trên follower.',
          en: 'Serve linearizable reads via **ReadIndex** (leader confirms it still holds majority before replying) rather than naively reading from followers or an unverified leader.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao không bao giờ triển khai cụm Raft 4 node hay 2 node?',
            en: 'Why never deploy a 4-node or 2-node Raft cluster?',
          },
          answer: {
            vi: 'Cụm 4 node vẫn cần đa số = 3 nên chỉ chịu lỗi `4 - 3 = 1` node — bằng đúng cụm 3 node (`3 - 2 = 1`), nhưng lại tốn thêm máy và tăng nguy cơ chia đôi phiếu (2–2). Luôn chọn số lẻ (`3`, `5`, hiếm khi `7`).',
            en: 'A 4-node cluster needs majority = 3, tolerating only `4 - 3 = 1` failure — exact same fault tolerance as a 3-node cluster (`3 - 2 = 1`), yet costs more hardware and increases split-vote likelihood (2 vs 2). Always use odd sizes (`3`, `5`, rarely `7`).',
          },
        },
        {
          question: {
            vi: 'Raft giữ file log trên đĩa không phình vô hạn bằng cách nào?',
            en: 'How does Raft keep its log from growing to infinity on disk?',
          },
          answer: {
            vi: 'Các node định kỳ **log compaction (snapshotting)**: ghi trạng thái state machine hiện tại (kèm `lastIncludedIndex/Term`) nguyên tử ra đĩa rồi xóa log cũ hơn. Follower tụt lại quá xa nhận RPC `InstallSnapshot` thay vì chạy lại hàng triệu lệnh.',
            en: 'Nodes periodically perform **log compaction (snapshotting)**: serialize the current deterministic state machine (plus `lastIncludedIndex/Term`) atomically to disk and discard earlier log entries. Lagging followers far behind receive `InstallSnapshot` RPC instead of replaying millions of commands.',
          },
        },
      ],
      buildingBlocks: ['bb-coordination'],
      hint: {
        vi: 'Nhớ ba mỏ neo: cỡ cụm lẻ `2F+1`, election timeout ngẫu nhiên, và `ReadIndex` cho đọc an toàn.',
        en: 'Memorize three anchors: odd cluster size `2F+1`, randomized election timeouts, and `ReadIndex` for safe reads.',
      },
      edgeCases: [
        {
          vi: 'Leader cũ bị cô lập trả dữ liệu cũ nếu bỏ qua bước kiểm tra heartbeat ReadIndex',
          en: 'Isolated old leader serves stale linearizable read if skipping ReadIndex heartbeat check',
        },
        {
          vi: 'Đĩa leader bị chậm bất thường gây bầu cử nhiễu liên tục (mở rộng Pre-Vote giúp khắc phục)',
          en: 'Asymmetric disk slowdown on leader causes frequent spurious elections (Pre-Vote extension helps)',
        },
        {
          vi: 'Đặt cụm Raft xuyên lục địa đẩy độ trễ ghi quorum vượt quá 100 ms',
          en: 'Cross-region placement pushes fsync+quorum latency past 100 ms/write',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w8-unique-id-approaches',
      day: 3,
      title: 'Unique IDs: UUID vs ticket server vs Snowflake',
      difficulty: 'Easy',
      pattern: 'Distributed ID Trade-off Comparison',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://blog.x.com/engineering/en_us/a/2010/announcing-snowflake',
      referenceSource: 'X (Twitter) Engineering',
      prompt: {
        vi: 'So sánh bốn giải pháp sinh ID phân tán — UUIDv4, UUIDv7, DB Ticket Server (kiểu Flickr) và Twitter Snowflake — rồi đề xuất lựa chọn cho khóa chính SQL sharded nội bộ và slug URL công khai.',
        en: 'Compare four distributed ID schemes — UUIDv4, UUIDv7, DB Ticket Server (Flickr-style), and Twitter Snowflake — and recommend the right choice for internal sharded SQL primary keys vs public URL slugs.',
      },
      functionalRequirements: [
        {
          vi: 'Sinh ID duy nhất toàn cầu qua hàng chục app server stateless.',
          en: 'Generate globally unique IDs across dozens of stateless app servers.',
        },
        {
          vi: 'Giữ thông lượng insert cao trên B-tree clustered index (MySQL InnoDB / Postgres).',
          en: 'Maintain high insert throughput in clustered B-tree indexes (MySQL InnoDB / Postgres).',
        },
        {
          vi: 'Ngăn đối thủ hoặc kẻ tấn công đoán tổng lượng dữ liệu hoặc dò quét tài nguyên.',
          en: 'Prevent competitors or attackers from guessing total row volume or enumerating resources.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không có điểm lỗi đơn (SPOF) và độ trễ sinh ID dưới 1 ms.',
          en: 'Zero single points of failure and sub-millisecond ID generation latency.',
        },
        {
          vi: 'Khóa nội bộ gọn trong `BIGINT` 64-bit ở những hệ thống cần.',
          en: 'Internal keys fit compactly in 64-bit `BIGINT` where legacy schemas require it.',
        },
        {
          vi: 'Không trùng ID trên môi trường triển khai đa vùng.',
          en: 'Zero ID collisions across multi-region deployments.',
        },
      ],
      estimation: {
        vi: 'Chênh lệch ở 10 tỷ dòng: Snowflake 64-bit tốn 80 GB raw PK index vs UUID 128-bit tốn 160 GB (gấp đôi cả PK LẪN mọi secondary index!). UUIDv4 ngẫu nhiên còn gây tách trang B-tree InnoDB (write amplification 3–5×).',
        en: 'Storage gap at 10B rows: 64-bit Snowflake = 80 GB raw PK index vs 128-bit UUID = 160 GB (2× PK size AND duplicated inside every secondary index!). Random UUIDv4 also triggers heavy InnoDB B-tree page splits (up to 3–5× write amplification).',
      },
      coreEntities: [
        'Snowflake64 {sign: 1b, timestamp_ms: 41b, worker_id: 10b, seq: 12b}',
        'TicketServer {stub: "a", auto_increment_offset: 1|2, step: 2}',
        'PublicSlug {opaque_base62_or_encrypted_id}',
      ],
      apiSketch: `Internal DB PK (64-bit required):  Snowflake (41b ts | 10b worker | 12b seq)
Internal DB PK (128-bit ok):       UUIDv7 (48b ts | rand — zero worker coordination!)
Simple small-scale SQL:            Flickr Ticket Server (2 MySQLs, step=+2)
External API URL / resource ID:    Opaque random UUIDv4 / Hashids / Feistel-ciphered Snowflake`,
      highLevelDesign: [
        {
          vi: 'Chọn **Snowflake** khi DB nội bộ cần `BIGINT` 64-bit, sắp xếp theo thời gian (`k-sorted`) và không tốn RTT gọi DB.',
          en: 'Use **Snowflake** when internal databases mandate 64-bit `BIGINT`, time-sorted queries (`k-sorted`), and zero runtime DB RTT.',
        },
        {
          vi: 'Cân nhắc **UUIDv7** cho hệ thống mới chấp nhận khóa 128-bit: vẫn thân thiện với B-tree mà khỏi lo phối hợp `worker_id` hay clock rollback.',
          en: 'Consider **UUIDv7** for greenfield systems that tolerate 128-bit keys: keeps B-tree append locality without needing `worker_id` coordination or clock rollback panic.',
        },
        {
          vi: 'Chỉ dùng **DB Ticket Server** (2+ máy MySQL bước `+N`) khi tính độc lập khỏi đồng hồ quan trọng hơn tốc độ siêu cao.',
          en: 'Use **DB Ticket Servers** (2+ DB nodes stepping by `+N`) only when clock independence matters more than sub-ms latency or extreme QPS.',
        },
        {
          vi: 'Không bao giờ phơi ID tuần tự/Snowflake thô lên URL công khai nếu cần giấu quy mô — ghép thêm slug ngẫu nhiên mờ hoặc mã hóa ở biên API.',
          en: 'Never expose sequential/Snowflake IDs directly on public URLs if business volume or user enumeration is sensitive — pair them with an opaque random slug or encrypted token.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao UUIDv4 làm tụt thảm hại tốc độ ghi của MySQL InnoDB ở quy mô lớn?',
            en: 'Why does UUIDv4 degrade MySQL InnoDB write performance so severely at scale?',
          },
          answer: {
            vi: 'InnoDB sắp xếp dòng vật lý theo clustered primary key trên các trang lá B-tree. Insert UUIDv4 ngẫu nhiên chèn rải rác khắp cây, gây miss trang trên đĩa, tách trang liên tục và làm phình index — ngược lại Snowflake và UUIDv7 nối đuôi gọn ở trang lá cuối cùng.',
            en: 'InnoDB physically orders rows by the clustered primary key inside B-tree leaf pages. Random UUIDv4 inserts scatter across the entire tree, forcing page misses from disk, splitting half-full pages, and inflating index size — whereas Snowflake and UUIDv7 append monotonically at the rightmost hot leaf page.',
          },
        },
        {
          question: {
            vi: 'Sự đánh đổi giữa UUIDv7 và Snowflake là gì?',
            en: 'What is the trade-off between UUIDv7 and Snowflake?',
          },
          answer: {
            vi: 'Snowflake tiết kiệm 8 byte mỗi dòng và mỗi mục secondary index (rất lớn ở mốc 10B+ dòng) và chịu 4.096 ID/ms/node tất định. UUIDv7 xóa bỏ hoàn toàn gánh nặng cấp phát `worker_id` và vận hành etcd/ZooKeeper, đổi lại tốn gấp đôi byte khóa.',
            en: 'Snowflake saves 8 bytes per row and per secondary-index entry (huge savings at 10B+ rows) and handles 4,096 IDs/ms per worker deterministically. UUIDv7 removes the entire operational burden of assigning unique `worker_id`s and managing coordination services (etcd/ZooKeeper), at the cost of 2× key bytes.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-coordination'],
      hint: {
        vi: 'Tách rõ yêu cầu khóa lưu trữ nội bộ (gọn, hợp B-tree) khỏi yêu cầu API bên ngoài (không đoán được thứ tự).',
        en: 'Separate internal storage PK requirements (compact, B-tree friendly) from external API requirements (non-enumerable).',
      },
      edgeCases: [
        {
          vi: '41-bit timestamp của Snowflake sẽ tràn sau ~69 năm nếu không chọn custom epoch hợp lý',
          en: 'Snowflake 41-bit timestamp wraps after ~69 years without epoch planning',
        },
        {
          vi: 'Hai VM nhân bản vô tình cấu hình trùng một `worker_id` tĩnh',
          en: 'Two cloned VMs accidentally share the same static `worker_id` config',
        },
        {
          vi: 'NTP kéo lùi đồng hồ làm phát sinh rủi ro trùng ID Snowflake',
          en: 'NTP backward clock jump causes Snowflake duplicate ID risk',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w8-clocks-conflict-resolution',
      day: 4,
      title: 'Clocks, vector clocks & conflict resolution (LWW, CRDT)',
      difficulty: 'Medium',
      pattern: 'Logical Clocks + Merge Semantics (LWW / Siblings / CRDT)',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://dataintensive.net/',
      referenceSource: 'DDIA (Kleppmann)',
      prompt: {
        vi: 'Hai thiết bị di động offline đồng thời chỉnh sửa (a) thời điểm "last seen", (b) giỏ hàng, và (c) danh sách kiểm tra/bộ đếm dùng chung. Thiết kế đồng hồ logic và giải quyết xung đột cho từng trường hợp.',
        en: 'Two offline mobile devices concurrently edit (a) a user’s "last seen" timestamp, (b) a shopping cart, and (c) a shared checklist/counter. Design logical clock tracking and conflict resolution for each.',
      },
      functionalRequirements: [
        {
          vi: 'Phát hiện chính xác ghi đồng thời vs ghi đè nhân quả mà không tin đồng hồ điện thoại.',
          en: 'Detect genuinely concurrent edits vs causal overwrites without relying on synced phone clocks.',
        },
        {
          vi: 'Không bao giờ âm thầm làm mất món hàng user thêm vào giỏ khi đang offline.',
          en: 'Never silently delete an item a user added to a shopping cart while offline.',
        },
        {
          vi: 'Đảm bảo mọi bản sao hội tụ về đúng cùng trạng thái khi kết nối lại bất kể thứ tự nhận tin.',
          en: 'Guarantee all replicas converge to the exact same state after reconnecting in any message order.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không cần phối hợp server trung tâm khi client đang offline.',
          en: 'Zero central coordination needed while clients are offline.',
        },
        {
          vi: 'Giữ metadata clock/CRDT có giới hạn để payload không phình vô tận.',
          en: 'Keep clock/CRDT metadata bounded so payloads do not grow endlessly.',
        },
        {
          vi: 'Giữ ngữ nghĩa rõ ràng cho thao tác xóa (add-wins vs remove-wins).',
          en: 'Preserve clear semantics for deletes (add-wins vs remove-wins).',
        },
      ],
      estimation: {
        vi: 'Kích thước vector clock tỉ lệ với số writer. Nếu 3 server cập nhật giỏ hàng thì metadata chỉ ~24B. Nếu 100K client ghi thẳng vào 1 key, vector theo client sẽ phình hàng MB — phải đánh chỉ mục theo *server/session* hoặc dùng CRDT nén.',
        en: 'Vector clock size scales O(writers). If 3 servers update a cart, metadata ≈ 3 × 8B = 24B. If 100K mobile clients write directly to one key, client-indexed vectors explode to MBs — track versions by *server/device-session* or switch to compacted CRDTs.',
      },
      coreEntities: [
        'VectorClock: map<actor_id, counter> (detects concurrency)',
        'ShoppingCartORSet {adds: {(item, unique_tag)}, removes: {unique_tag}}',
        'CounterPNCounter {P: map<node, int>, N: map<node, int>}',
      ],
      apiSketch: `Compare Vector Clocks A vs B:
  if all A[i] <= B[i] (some <):  A happened-before B  -> keep B (causal overwrite)
  if all B[i] <= A[i] (some <):  B happened-before A  -> keep A
  else:                          CONCURRENT CONFLICT  -> merge via CRDT / app logic

Checklist (OR-Set CRDT): add-wins merge = union of surviving tagged items
Last-seen presence:      LWW (max(ts)) — dropping stale ping is harmless`,
      highLevelDesign: [
        {
          vi: 'Chỉ dùng **Last-Write-Wins (LWW)** cho trạng thái "last seen" nơi bỏ rơi 1 cập nhật đồng thời không gây hại (dùng giờ server nhận, không tin giờ thiết bị).',
          en: 'Use **Last-Write-Wins (LWW)** strictly for "last seen" presence where silently discarding one concurrent update is harmless (use server receipt time, not untrusted device clocks).',
        },
        {
          vi: 'Dùng **Vector Clocks / Dotted Version Vectors** cho giỏ hàng để tách ghi đè nhân quả khỏi xung đột đồng thời; khi xung đột thì gộp hợp các món hàng (giữ tombstone cho thao tác xóa).',
          en: 'Use **Vector Clocks / Dotted Version Vectors** on the shopping cart to separate causal overwrites from concurrent conflicts; on conflict, expose siblings and merge by unioning items (keeping tombstones for explicit removals).',
        },
        {
          vi: 'Mô hình hóa checklist/bộ đếm bằng **CRDT**: `OR-Set` (gắn tag duy nhất cho từng phần tử thêm vào) chặn hồi sinh mục đã xóa, và `PN-Counter` cộng tổng tăng trừ theo node.',
          en: 'Model the shared checklist/counter with **CRDTs**: `OR-Set` (Observed-Remove Set with unique element tags) prevents resurrecting deleted items, and `PN-Counter` sums per-node increments minus decrements.',
        },
        {
          vi: 'Dùng actor ID phía server và dọn tỉa định kỳ để giữ metadata vector clock luôn gọn.',
          en: 'Use server-side actor IDs (not millions of client IDs) and periodic pruning to keep vector clocks bounded.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Lamport timestamp đơn lẻ không đủ để phát hiện xung đột đồng thời?',
            en: 'Why does Lamport timestamp alone fail to detect concurrent writes?',
          },
          answer: {
            vi: 'Lamport timestamp chỉ trả 1 số vô hướng `t`: nếu `A → B` thì `t(A) < t(B)`, **nhưng chiều ngược lại sai!** Thấy `t(A)=3` và `t(B)=5` không phân biệt được B phụ thuộc A hay chạy song song với A. Vector clock khắc phục bằng cách giữ riêng 1 bộ đếm cho từng actor.',
            en: 'Lamport timestamps give a scalar `t`: if `A → B` then `t(A) < t(B)`, **but the converse is false!** Seeing `t(A) = 3` and `t(B) = 5` cannot tell whether B depended on A or happened concurrently. Vector clocks fix this by maintaining one counter per actor.',
          },
        },
        {
          question: {
            vi: 'Sự khác biệt giữa phép hợp G-Set ngây thơ và OR-Set CRDT cho giỏ hàng là gì?',
            en: 'What is the difference between a G-Set union and an OR-Set CRDT for a shopping cart?',
          },
          answer: {
            vi: 'Hợp tập ngây thơ khiến việc xóa món hàng bất khả thi (replica cũ chưa thấy delete sẽ hồi sinh món hàng!). **OR-Set** gắn một tag duy nhất cho mỗi lần `add(item)` và lưu danh sách tag đã xóa, nên lệnh xóa chỉ xóa các tag user đã nhìn thấy — bảo toàn mọi lần thêm lại đồng thời.',
            en: 'Naive set union makes removing an item impossible (an older replica missing the delete resurrects the item!). An **OR-Set** attaches a unique tag to every `add(item)` and records removed tags, so deleting an item removes only the tags the user actually saw — preserving concurrent re-adds cleanly.',
          },
        },
      ],
      buildingBlocks: ['bb-nosql-kv', 'bb-coordination'],
      hint: {
        vi: 'Đừng tin đồng hồ thiết bị — chọn LWW, merge anh em (siblings) hay CRDT tùy vào việc mất 1 edit có chấp nhận được không.',
        en: 'Don’t trust device wall clocks — choose LWW, sibling merge, or CRDT based on whether losing an edit is acceptable.',
      },
      edgeCases: [
        {
          vi: 'Đồng hồ điện thoại user chỉnh sớm 2 ngày khiến LWW bỏ qua mọi cập nhật thật suốt 48 giờ',
          en: 'User’s phone clock is set 2 days ahead, causing LWW to ignore all real updates for 48h',
        },
        {
          vi: 'Vector clock theo client không giới hạn làm phình dung lượng tài liệu qua nhiều tháng',
          en: 'Unbounded client-keyed vector clocks bloat document size over months',
        },
        {
          vi: 'Xóa tombstone quá sớm làm món hàng sống lại khi máy tính bảng offline lâu ngày quay về',
          en: 'Tombstone pruning removes a delete marker too soon, resurrecting an item from a returning offline tablet',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w8-unique-id-generator',
      day: 5,
      title: 'Design a Unique ID Generator',
      difficulty: 'Medium',
      pattern: 'Snowflake 64-bit Service + ZooKeeper/etcd Worker IDs',
      exerciseType: 'drill',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế dịch vụ sinh ID duy nhất phân tán đạt 100.000+ ID/giây trên nhiều datacenter, trả số nguyên 64-bit được sắp xếp gần theo thời gian tạo.',
        en: 'Design a distributed Unique ID Generator service capable of minting 100,000+ IDs/sec globally across multiple datacenters, returning 64-bit integers sorted roughly by creation time.',
      },
      functionalRequirements: [
        {
          vi: 'Sinh số nguyên dương có dấu 64-bit (`BIGINT`) duy nhất toàn cầu.',
          en: 'Generate globally unique 64-bit positive signed integers (`BIGINT`).',
        },
        {
          vi: 'Đảm bảo ID được sắp xếp gần đúng theo thời gian (`k-sorted` trong phạm vi ms).',
          en: 'Ensure IDs are roughly ordered by creation time (`k-sorted` within milliseconds).',
        },
        {
          vi: 'Cung cấp qua dịch vụ gRPC/HTTP stateless hoặc thư viện nhúng trực tiếp.',
          en: 'Support stateless gRPC/HTTP ID minting or an embedded client library.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Chịu tải đỉnh >= 100.000 ID/giây (mở rộng tốt vượt 1M/giây).',
          en: 'Sustain >= 100,000 IDs/sec peak (expandable past 1M/s).',
        },
        {
          vi: 'Độ trễ sinh ID P99 < 1 ms (không gọi DB mỗi ID).',
          en: 'P99 generation latency < 1 ms (zero database round-trips per ID).',
        },
        {
          vi: 'Độ sẵn sàng 99,999% và không trùng ID qua restart hay lệch NTP.',
          en: '99.999% availability with zero ID collisions across restarts and NTP drift.',
        },
      ],
      estimation: {
        vi: 'Công suất Snowflake: 41-bit ms timestamp (custom epoch) = `2^41 / (1000×86400×365,25)` ≈ **69,7 năm**. 10-bit worker/DC = `1.024` worker (vd 5-bit DC = 32 DC × 5-bit worker = 32/DC). 12-bit sequence = `4.096` ID/ms/worker = **4,096M ID/s mỗi worker** (32 worker/DC ≈ 131M ID/s mỗi DC — dư rất xa yêu cầu!).',
        en: 'Snowflake capacity: 41-bit ms timestamp (custom epoch) = `2^41 / (1000×86400×365.25)` ≈ **69.7 years**. 10-bit worker/DC ID = `1,024` workers (e.g. 5-bit DC = 32 DCs × 5-bit worker = 32/DC). 12-bit sequence = `4,096` IDs/ms/worker = **4.096M IDs/sec per worker** (32 workers/DC ≈ 131M IDs/sec per DC — well over requirement!).',
      },
      coreEntities: [
        'SnowflakeID (64-bit): [0:1b][timestamp_ms:41b][dc_id:5b][worker_id:5b][seq:12b]',
        'WorkerLease (etcd/ZK): /snowflake/dc-{d}/worker-{w} -> {host, last_ts_persisted, lease_ttl}',
      ],
      apiSketch: `Bit layout:
  [1b sign=0] [41b ms since 2024-01-01] [5b DC] [5b Worker] [12b Seq]

gRPC:  rpc GenerateId(CountReq) returns (IdBatchResp);  // batch=1..1000
Or embedded library inside app pods (0 network RTT) leasing worker_id from etcd on startup.`,
      highLevelDesign: [
        {
          vi: 'Áp dụng bố cục **Snowflake 64-bit** (1 sign · 41 ms timestamp · 5 DC · 5 worker · 12 sequence) dùng custom epoch từ năm ra mắt (vd 2024-01-01) để dư ~69 năm.',
          en: 'Adopt the **64-bit Snowflake** bit layout (1 sign · 41 ms timestamp · 5 DC · 5 worker · 12 sequence) using a custom epoch starting at launch year (e.g., 2024-01-01) for ~69 years of headroom.',
        },
        {
          vi: 'Cấp phát cặp `(dc_id, worker_id)` động lúc khởi động bằng **ephemeral lease trên etcd/ZooKeeper** (hoặc ordinal của StatefulSet) — không bao giờ hardcode config.',
          en: 'Assign unique `(dc_id, worker_id)` pairs dynamically at startup using **ephemeral leases in etcd/ZooKeeper** (or StatefulSet ordinals) — never hard-code IDs in duplicated configs.',
        },
        {
          vi: 'Sinh ID ngay trong bộ nhớ tiến trình bảo vệ bởi mutex (hoặc atomic CAS lock-free) không cần gọi mạng runtime.',
          en: 'Generate IDs in-process inside a mutex-protected critical section (or lock-free atomic CAS) with zero runtime network coordination.',
        },
        {
          vi: 'Bảo vệ trước **NTP clock rollback**: cấu hình NTP chế độ slew (không nhảy lùi đột ngột), theo dõi `last_ts`, chờ ngắn nếu trôi < 5 ms, và failover/alert nếu nhảy sâu.',
          en: 'Protect against **NTP clock rollbacks**: sync servers with NTP + slew mode (no backward step jumps), track `last_ts` locally, pause briefly for small drifts (< 5 ms), and fail over / raise alert for large jumps.',
        },
        {
          vi: 'Khi dùng hết 4.096 sequence trong 1 ms, spin-wait chờ ms tiếp theo (hoặc cấp theo batch để làm phẳng đỉnh).',
          en: 'When all 4,096 sequences exhaust within one millisecond, spin-wait for the next millisecond tick (or offer batched RPCs to smooth bursts).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Xử lý thế nào nếu VM crash và khởi động lại ngay khi `last_ts` chưa kịp tiến?',
            en: 'How do you handle a VM crash and immediate restart before `last_ts` has advanced?',
          },
          answer: {
            vi: 'Nếu worker #7 bật lại sau 100 ms với đồng hồ hơi chậm, nó có thể phát lại timestamp cũ. Cách xử lý: (1) cấp một `worker_id` tạm thời mới từ vòng quay hoặc chờ qua ngưỡng lệch tối đa lúc startup; (2) ghi lại mốc `last_ts` cao nhất mỗi giây và chờ `now > last_ts + margin` trước khi nhận tải; (3) tách riêng bit epoch restart nếu cần.',
            en: 'If worker #7 restarts 100 ms later with a slightly lagging clock, it could re-emit old timestamps. Solutions: (1) assign a *fresh* ephemeral worker ID from a rotating ring / wait briefly on startup past max skew; (2) persist a high-watermark `last_ts` every second and wait until `now > last_ts + margin` before accepting traffic; (3) reserve 1–2 sequence bits as a "restart epoch" or borrow future ms carefully.',
          },
        },
        {
          question: {
            vi: 'Nếu một node vượt trần 4.096 ID/ms thì mở rộng ra sao?',
            en: 'What if traffic grows beyond 4,096 IDs/ms on a single node?',
          },
          answer: {
            vi: 'Chạy nhiều `worker_id` trên node bận, bớt 1 bit DC để tăng +1 bit sequence (= 8.192 ID/ms), hoặc mượn có kiểm soát sequence của ms kế tiếp nếu có giám sát chặt.',
            en: 'Run multiple worker IDs per busy node, switch timestamp granularity (e.g., allocate 1 fewer DC bit for +1 sequence bit = 8,192/ms), or use **sequence borrowing** from the next millisecond only if bounded and monitored.',
          },
        },
      ],
      buildingBlocks: ['bb-coordination', 'bb-load-balancer', 'bb-api-gateway'],
      hint: {
        vi: 'Luôn viết rõ phép tính bit (41 + 10 + 12 + 1 = 64) và giải thích đủ cả cấp phát worker ID lẫn clock rollback!',
        en: 'Always write out the exact bit math (41 + 10 + 12 + 1 = 64) and explain both worker-ID leasing and clock rollback!',
      },
      edgeCases: [
        {
          vi: 'NTP kéo lùi đồng hồ 50 ms giữa giờ cao điểm gây rủi ro trùng ID',
          en: 'NTP steps clock backward by 50 ms mid-traffic causing duplicate ID risk',
        },
        {
          vi: 'Kubernetes autoscale liên tục làm cạn 32 slot worker/DC (mở rộng bit hoặc tách pool generator riêng)',
          en: 'Kubernetes ephemeral pod autoscaling exhausts 32 worker slots per DC (expand worker bits or deploy dedicated generator pool)',
        },
        {
          vi: 'Client JavaScript qua JSON mất độ chính xác với số nguyên 64-bit > `2^53 - 1` (phải serialize dạng string!)',
          en: 'JavaScript JSON clients lose precision on 64-bit ints > `2^53 - 1` (serialize as string!)',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w8-google-docs',
      day: 6,
      title: 'Design Google Docs (collaborative editing: OT vs CRDT)',
      difficulty: 'Hard',
      pattern: 'WebSocket Collaboration + OT/CRDT + Snapshot Log',
      exerciseType: 'design',
      timeboxMinutes: 55,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/google-docs',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế trình soạn thảo cộng tác thời gian thực (kiểu Google Docs / Notion) hỗ trợ 100+ người sửa đồng thời trên 1 tài liệu, hiển thị con trỏ sống, sửa offline, bình luận và lịch sử phiên bản.',
        en: 'Design a real-time collaborative document editor (Google Docs / Notion-style) supporting 100+ simultaneous editors per doc, live cursors, offline reconnects, comments, and full version history.',
      },
      functionalRequirements: [
        {
          vi: 'Tạo, chia sẻ (phân quyền xem/comment/sửa) và cùng chỉnh sửa văn bản rich-text.',
          en: 'Create, share (view/comment/edit ACL), and concurrently edit rich-text documents.',
        },
        {
          vi: 'Đồng bộ ký tự đang gõ và vị trí con trỏ của mọi cộng tác viên theo thời gian thực (< 200 ms).',
          en: 'Reflect concurrent character edits and live collaborator cursors in real time (< 200 ms).',
        },
        {
          vi: 'Hỗ trợ sửa offline rồi gộp sạch khi có mạng lại, kèm xem/khôi phục lịch sử phiên bản.',
          en: 'Support offline edits that merge cleanly upon reconnect, plus view/restore document history.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Hội tụ nhất quán cuối cùng mạnh: mọi người cộng tác đều thấy đúng cùng một văn bản cuối.',
          en: 'Convergent strong eventual consistency: every collaborator sees identical final text.',
        },
        {
          vi: 'Độ trễ lan truyền thao tác P99 < 200 ms nội vùng trên quy mô 100M DAU.',
          en: 'P99 edit propagation latency < 200 ms within region across 100M DAU.',
        },
        {
          vi: 'Không mất nét gõ khi server sập hoặc WebSocket rớt chớp nhoáng.',
          en: 'Zero lost keystrokes across server crashes or transient WebSocket disconnects.',
        },
      ],
      estimation: {
        vi: '100M DAU × 10% sửa trực tiếp = 10M phiên/ngày. Đỉnh mở đồng thời: ~2M doc (~100K kết nối/WS server → ~20–50 gateway). Thao tác gõ: 50K ops/s × 100B = 5 MB/s. Lưu trữ: 1B doc × 100 KB snapshot+lịch sử TB ≈ 100 TB (Object Storage + ops log nén).',
        en: '100M DAU × 10% active editors = 10M editing sessions/day. Peak concurrent open docs: ~2M docs (~100K active connections/WS server → ~20–50 WS gateway servers). Edits: 50K ops/sec × 100B = 5 MB/s. Storage: 1B docs × 100 KB avg snapshot+history ≈ 100 TB (Object Storage + compressed DB ops log).',
      },
      coreEntities: [
        'Document {doc_id, owner_id, title, current_rev, snapshot_s3_uri}',
        'DocACL {doc_id, user_id, role: owner|editor|commenter|viewer}',
        'Operation {doc_id, rev, client_id, op: insert|delete|format, pos/char_id, ts}',
        'PresenceState {doc_id, user_id, cursor_pos, color} (ephemeral Redis/RAM)',
      ],
      apiSketch: `REST (metadata & cold load):
  POST /v1/docs                       -> 201 {doc_id}
  GET  /v1/docs/{id}?since_rev=42     -> 200 {snapshot_uri, ops[]}
  GET  /v1/docs/{id}/history          -> 200 {revisions[]}

WebSocket (hot collaboration lane):
  wss://collab.docs/ws/{doc_id}?token=jwt
  client->server: {type:"op", base_rev:42, client_op_id:"c9", delta:{...}}
  server->all:    {type:"ack"|"remote_op", server_rev:43, delta:{...}}
  server->others: {type:"cursor", user_id:"u7", pos:128}  (volatile, not persisted)`,
      highLevelDesign: [
        {
          vi: 'Chấm dứt kết nối **WebSocket** bền bỉ trên cụm **Collaboration Gateway** sticky theo `doc_id` (consistent hashing / directory) để mọi người đang sửa 1 tài liệu gặp nhau trên cùng 1 coordinator RAM.',
          en: 'Terminate persistent **WebSocket connections** on sticky **Collaboration Gateway** servers routed by `doc_id` (consistent hashing / directory) so all active editors of one document meet the same coordinator in memory.',
        },
        {
          vi: 'Dùng **Operational Transformation (OT)** (mô hình server trung tâm kiểu Google Docs) để đánh số thứ tự `server_rev` đơn điệu mỗi tài liệu, biến đổi các sửa đổi đồng thời và broadcast (hoặc **CRDT** kiểu Yjs cho app offline-first/P2P).',
          en: 'Use **Operational Transformation (OT)** (central-server model like Google Docs) to order operations monotonically per `doc_id`, transform concurrent edits against missed revisions, and broadcast committed ops with `server_rev` (or **CRDT** like Yjs/Automerge for peer/offline-first apps).',
        },
        {
          vi: 'Lưu bền vững mọi thao tác đã commit vào **append-only operation log** (KV sharded/Postgres/Kafka) trước khi trả ACK `server_rev`.',
          en: 'Persist every committed operation durably into an **append-only operation log** (sharded KV/Postgres/Kafka) before ACKing `server_rev`.',
        },
        {
          vi: 'Định kỳ nén mỗi `K` thao tác (vd 100–500 edit) thành **snapshot bất biến** lưu trên Object Storage (S3) giúp mở tài liệu hay khôi phục lịch sử cực nhanh.',
          en: 'Periodically compact every `K` ops (e.g., 100–500 edits) into an immutable **document snapshot** stored in Object Storage (S3) so opening old docs or restoring history is fast (`load snapshot + replay tail ops`).',
        },
        {
          vi: 'Giữ phát tán **con trỏ sống/presence** hoàn toàn tạm thời trong RAM/Redis pub/sub — throttle và không ghi xuống ops log.',
          en: 'Keep live **cursor/presence** broadcasts completely ephemeral (in-memory pub/sub / Redis) — throttled and never written to the ops log.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh thẳng OT và CRDT — khi nào chọn bên nào?',
            en: 'Compare OT vs CRDT explicitly — when would you pick each?',
          },
          answer: {
            vi: '**OT** biến đổi vị trí ký tự (`insert(pos=5,"x")`) qua một server trung tâm uy quyền: payload nhỏ, tốn ít bộ nhớ và dễ làm undo/history, nhưng rất khó chứng minh đúng cho đồng bộ offline/P2P phức tạp. **CRDT** (RGA/Yjs) gắn ID bất biến toàn cục cho từng ký tự (`(lamport, client_id)`): đảm bảo hội tụ toán học kể cả offline/P2P không server trung tâm, đổi lại tốn thêm RAM metadata và tombstone.',
            en: 'Classic **OT** transforms positional indices (`insert(pos=5,"x")`) through a single authoritative server per doc: compact payload and tiny storage, easy undo/history, but notoriously tricky to prove correct for decentralized/offline peer merges. **CRDT** (e.g., RGA/Yjs) gives every character a globally unique immutable ID (`(lamport, client_id)`): mathematically guarantees convergence even P2P/offline without a central server, at the cost of higher metadata RAM and tombstones for deleted chars.',
          },
        },
        {
          question: {
            vi: 'Làm sao xử lý server phòng tài liệu bị sập mà không mất edit hay chia đôi phòng?',
            en: 'How do you handle a document server crash without losing edits or splitting rooms?',
          },
          answer: {
            vi: 'Cấp quyền sở hữu mỗi `doc_id` bằng lease phân tán (etcd/Redis + fencing token) để tại mỗi thời điểm chỉ có duy nhất 1 host xếp thứ tự op. Flush op bền vững xuống store trước khi ACK. Khi host chết, client kết nối lại sang host mới (dựng lại từ snapshot + tail ops) và gửi lại op chưa ACK idempotent bằng `client_op_id`.',
            en: 'Assign each active `doc_id` via a coordination lease (etcd/Redis) so only one room host sequences ops at a time (fencing token). Flush every committed op durably to the append-only ops store before ACKing clients. On crash, clients auto-reconnect, route to a newly leased host that rebuilds state from latest snapshot + tail ops, and replay un-ACKed local ops idempotently via `client_op_id`.',
          },
        },
        {
          question: {
            vi: 'Làm sao tránh một tài liệu viral (10.000 người xem) làm sập server phòng cộng tác?',
            en: 'How do you prevent one hot viral doc (e.g., 10,000 viewers) from melting the collaboration room server?',
          },
          answer: {
            vi: 'Tách hẳn **người chỉ xem (viewers)** khỏi **người sửa (editors)**! Chỉ editors giữ kết nối vào server OT stateful; phát các revision đã commit lên tầng pub/sub fan-out nhẹ (Redis / edge WS) để mở rộng ngang hàng chục nghìn người xem.',
            en: 'Separate **read-only viewers** from active **editors**! Only editors connect to the stateful OT room server; broadcast committed revisions onto a lightweight fan-out pub/sub layer (Redis/edge WS nodes) that scales read-only viewers horizontally to tens of thousands.',
          },
        },
      ],
      buildingBlocks: [
        'bb-realtime-gateway',
        'bb-coordination',
        'bb-object-storage',
        'bb-nosql-kv',
        'bb-sql-db',
        'bb-cache-redis',
        'bb-load-balancer',
      ],
      hint: {
        vi: 'Định tuyến mọi editor cùng `doc_id` về một room server uy quyền, lưu bền vững ops log, chụp snapshot định kỳ và giữ cursor hoàn toàn ephemeral.',
        en: 'Route all editors of the same `doc_id` to one authoritative room server, persist ops durably, snapshot periodically, and keep cursors ephemeral.',
      },
      edgeCases: [
        {
          vi: 'Client mất mạng 2 tiếng, sửa 500 ký tự rồi nối lại khi tài liệu đã tiến thêm 1.000 revision',
          en: 'Client goes offline for 2 hours, edits 500 chars, reconnects while doc moved 1,000 revisions ahead',
        },
        {
          vi: 'Thu hồi quyền editor giữa phiên (phải ngắt kết nối WebSocket đang mở ngay lập tức)',
          en: 'User’s editor ACL is revoked mid-session (must evict active WebSocket connection promptly)',
        },
        {
          vi: 'Gửi trùng op khi Wi-Fi chập chờn (khử trùng bằng `client_op_id`)',
          en: 'Duplicate op sent during flaky Wi-Fi reconnect (deduplicate by `client_op_id`)',
        },
      ],
    },
  ],
});
