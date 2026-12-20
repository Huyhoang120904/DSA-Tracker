import type { FoundationTopic } from '@/content/schema';

export const distributedCorrectness: FoundationTopic = {
  id: 'sd-f-distributed-correctness',
  order: 9,
  readMinutes: 32,
  shortTitle: {
    vi: 'Nhất quán & Raft',
    en: 'Consistency & Raft',
  },
  badge: {
    vi: 'Nền tảng 09 · Distributed Correctness',
    en: 'Foundation 09 · Distributed Correctness',
  },
  title: {
    vi: 'Hệ phân tán Đúng đắn: Clocks, Consistency, CAP/PACELC, Raft, Locks & Saga',
    en: 'Distributed Correctness: Clocks, Consistency Models, CAP/PACELC, Raft, Locks & Saga',
  },
  summary: {
    vi: 'Hiểu vì sao NTP skew làm hỏng thứ tự sự kiện, dùng **Lamport / Vector Clocks** và **Snowflake 64-bit ID**, phân biệt rạch ròi **Linearizability vs Serializability vs Strict Serializability**, đặt đúng **CAP & PACELC**, nắm **Raft Consensus** (`⌊N/2⌋+1`), lỗi **GC pause & Fencing Token** của Kleppmann khi khóa phân tán, và chọn **2PC vs Saga**.',
    en: 'Learn why NTP clock skew breaks ordering, wield **Lamport/Vector clocks** and **Snowflake 64-bit IDs**, separate **Linearizability vs Serializability vs Strict Serializability**, apply **CAP/PACELC**, grasp **Raft consensus**, trace Kleppmann’s **GC-pause + fencing token** critique, and trade off **2PC vs Saga**.',
  },
  whyItMatters: {
    vi: 'Đây là đỉnh cao kỹ thuật của System Design — nơi 80% thí sinh nói lẫn lộn Linearizability với Serializability, tin tưởng `datetime.now()` giữa 2 datacenter, hay đề xuất Redlock cho giao dịch ngân hàng. Nắm chắc nền tảng này giúp bạn tự tin bảo vệ tính đúng đắn trong mọi câu hỏi Senior/Staff.',
    en: 'Correctness under partial failure is where Staff interviews are won. Candidates routinely confuse linearizability with serializability, order writes by NTP wall clocks, or rely on unsafe lock leases for money. Mastering these models gives unshakable clarity.',
  },
  concepts: [
    {
      heading: {
        vi: 'Thời gian & Thứ tự: NTP Clock Skew, Lamport/Vector Clocks & Snowflake',
        en: 'Time & Ordering: NTP Skew, Lamport/Vector Clocks & Snowflake IDs',
      },
      explanation: {
        vi: 'Hai máy chủ không bao giờ có chung một "bây giờ" chính xác tuyệt đối. **NTP** đồng bộ đồng hồ thực (wall-clock) nhưng vẫn lệch vài ms đến hàng trăm ms (và thậm chí **nhảy lùi** khi đồng bộ step!). Vì vậy **timestamp thực không an toàn để quyết định quan hệ nhân-quả** — ta dùng monotonic clock để đo duration và logical clock cho thứ tự.',
        en: 'Machines share no perfectly synchronized physical clock. **NTP** drifts milliseconds to seconds and can even **jump backward** — never trust wall-clock `now()` for distributed ordering. Measure durations with monotonic clocks and causality with logical clocks.',
      },
      bullets: [
        {
          vi: '**Lamport Clock** (`C = max(C_local, C_msg) + 1`): Đảm bảo nếu `a → b` (nhân-quả) thì `C(a) < C(b)`. Lưu ý chiều ngược lại **không đúng**: `C(a) < C(b)` chưa chắc `a` gây ra `b` (có thể là 2 sự kiện đồng thời!).',
          en: '**Lamport Clock**: Guarantees `a → b ⇒ C(a) < C(b)`, yet cannot distinguish causal order from concurrent writes on its own.',
        },
        {
          vi: '**Vector Clock**: Mỗi node giữ vector `V[0..N-1]` — so sánh `V(a)` và `V(b)` phát hiện chính xác **concurrent conflict** (những bản cần merge/CRDT thay vì ghi đè âm thầm!).',
          en: '**Vector Clock**: Comparing per-node counters distinguishes exact causal ancestry from **concurrent conflicts** requiring merge/resolution.',
        },
        {
          vi: '**Snowflake 64-bit ID**: `[1b sign 0 | 41b ts ms (~69 yrs) | 5b DC | 5b worker | 12b seq (4096/ms)]` — sinh ~4M ID/s/node có thứ tự thời gian (thân thiện B+Tree!). Nếu **NTP lùi giờ**: chờ ngắn (<5 ms) rồi tiếp tục, lùi sâu hơn thì **từ chối sinh ID / xoay worker ID**!',
          en: '**Snowflake 64-bit ID**: Time-sortable K-ordered IDs friendly to B+Tree indexes (~4M IDs/s/node). On **backward clock jumps**, spin-wait small skews (<5 ms) or refuse/failover on larger rollbacks.',
        },
      ],
    },
    {
      heading: {
        vi: 'Consistency Spectrum: Linearizability vs Serializability vs Strict Serializability',
        en: 'Consistency Hierarchy: Linearizability vs Serializability vs Strict Serializability',
      },
      explanation: {
        vi: 'Đây là cặp khái niệm hay bị đánh đồng nhất trong phỏng vấn. **Linearizability** (hệ phân tán) nói về **1 thao tác trên 1 đối tượng** tuân theo thời gian thực; **Serializability** (CSDL ACID) nói về **nhiều thao tác trong transaction trên nhiều đối tượng** tương đương 1 thứ tự nối tiếp bất kỳ.',
        en: 'Two distinct guarantees sound alike yet solve different problems: **Linearizability** enforces real-time recency on **single-object operations**, while **Serializability** isolates **multi-object transactions** into *some* serial order.',
      },
      bullets: [
        {
          vi: '**Linearizability** (recency): Sau khi ghi `X = 2` hoàn tất ở `t1`, MỌI đọc ở `t2 > t1` trên mọi replica phải thấy `2` (không bao giờ thấy `1`) — bắt buộc cho leader lock, unique username.',
          en: '**Linearizability**: Once write `X=2` completes, every subsequent real-time read sees `2` (single-key recency; essential for locks & uniqueness).',
        },
        {
          vi: '**Serializability** (isolation): Kết quả chạy song song các multi-row TX giống hệt chạy lần lượt — **không đòi** đúng thứ tự thời gian thực (cho phép TX cũ thấy snapshot nhất quán trước đó!).',
          en: '**Serializability**: Multi-object transactions produce the same outcome as *some* serial order, with **no** real-time recency requirement.',
        },
        {
          vi: '**Strict Serializability** (External Consistency — Spanner/CockroachDB): Hội tụ cả hai (`Linearizability + Serializability`) — chuẩn vàng nhưng phải trả giá RTT đồng bộ + TrueTime/HLC. Yếu hơn nữa: **Causal Consistency** (bảo toàn nhân quả) → **Eventual** (chỉ hứa hội tụ khi ngừng ghi).',
          en: '**Strict Serializability** (Spanner/CockroachDB) unites both guarantees at higher RTT/clock cost. Weaker rungs: **Causal** (preserves happens-before) → **Eventual** (converges eventually).',
        },
      ],
    },
    {
      heading: {
        vi: 'CAP, PACELC & Raft Consensus (`⌊N/2⌋ + 1`)',
        en: 'Practical CAP, PACELC & Raft Consensus (`⌊N/2⌋ + 1`)',
      },
      explanation: {
        vi: '**CAP** chỉ phát biểu khi xảy ra **đứt mạng (Partition `P`)**: bạn buộc phải chọn **CP** (từ chối ghi ở thiểu số để giữ đúng) hoặc **AP** (cho ghi tiếp ở mọi phía, chấp nhận lệch). **PACELC** nói trọn vẹn hơn: ngay cả lúc mạng khỏe (`E` — Else), ta vẫn phải chọn giữa **Độ trễ thấp (`L`)** và **Nhất quán mạnh (`C`)**.',
        en: 'CAP governs rare **network partitions (`P`)**: pick **CP** (fail closed in minority) or **AP** (serve divergent writes). **PACELC** captures everyday ops (`E`): trading **Latency (`L`)** vs **Consistency (`C`)**.',
      },
      bullets: [
        {
          vi: 'Vì sao **KHÔNG có hệ phân tán "CA"**: Mạng vật lý luôn có xác suất đứt — chỉ 1 node đơn lẻ mới tránh được P. Nói rõ *"khi P chọn CP/AP, khi E chọn EC/EL"*.',
          en: 'Skip claiming "CA" for distributed deployments — partitions are physical reality; always state both `P` and `E` postures.',
        },
        {
          vi: '**Raft Consensus** (etcd / ZooKeeper / CockroachDB): Cluster lẻ `N = 2f + 1` (vd `3` chịu mất `1`, `5` chịu mất `2`). Mỗi vòng bầu có **`term`** tăng đơn điệu; Leader gửi heartbeat; **Log Entry chỉ `commit` khi đa số `⌊N/2⌋ + 1` replica đã ghi bền vững!**',
          en: '**Raft** (`N = 2f + 1`, quorum `⌊N/2⌋ + 1`): Monotonic `term` numbers prevent split-brain elections; logs commit strictly after majority durable ack.',
        },
        {
          vi: 'Chỉ lưu **metadata nhỏ (MBs)** trong etcd/Raft (leader lease, shard map, config) — tuyệt đối không dùng etcd làm DB chứa ảnh hay dòng đơn hàng!',
          en: 'Keep consensus stores small (MBs of leases, shard maps, configs) — never store bulky app rows or blobs inside etcd.',
        },
      ],
    },
    {
      heading: {
        vi: 'Distributed Locks (GC Pause + Fencing Token) & 2PC vs Saga',
        en: 'Distributed Locks (GC Pause + Fencing Token) & 2PC vs Saga',
      },
      explanation: {
        vi: 'Khóa phân tán bằng **TTL/lease** (vd Redis `SET NX PX` / Redlock) **chưa bao giờ tự bảo đảm đúng đắn (correctness)** vì tiến trình giữ khóa có thể bị **stop-the-world GC pause** hoặc kẹt mạng đúng lúc lease hết hạn!',
        en: 'Lease-based locks alone **cannot guarantee correctness**: a client holding an expired lease may wake from a **GC pause** and overwrite the newer lock holder’s data.',
      },
      bullets: [
        {
          vi: '**Kleppmann’s Fencing Token**: Lock Service CP (`etcd`/ZooKeeper) cấp kèm **token tăng đơn điệu** (`tok = 33, 34, …`). **Storage bên dưới bắt buộc tự kiểm tra**: từ chối mọi lệnh ghi có `token < last_seen_token` (`33 < 34 → REJECT!`)!',
          en: '**Fencing Tokens**: CP lock services return monotonic revision tokens (`33, 34, ...`). The **storage layer itself** rejects stale writes where `token < max_seen_token`!',
        },
        {
          vi: '**2PC (Two-Phase Commit)**: Phase 1 `PREPARE` khóa dòng trên mọi shard; Phase 2 `COMMIT`. Đảm bảo atomicity nhưng **chặn cứng (blocking)** nếu Coordinator crash đúng sau `PREPARE` — hiếm dùng giữa microservices khác nhau!',
          en: '**2PC** guarantees atomic multi-node commits yet holds locks indefinitely if the coordinator dies post-`PREPARE` — poorly suited across independent microservices.',
        },
        {
          vi: '**Saga Pattern** (Orchestration / Choreography): Chia giao dịch dài thành chuỗi TX cục bộ `T1 → T2 → T3`. Xác định rõ **Pivot Transaction** (điểm không quay đầu, vd trừ tiền): các bước **trước pivot** có bước **bù trừ (compensation `C2 → C1`)** idempotent; các bước sau pivot luôn **retry tới thành công**!',
          en: '**Saga**: Execute local TXs `T1 → T2 → T3` with a **Pivot TX** boundary — failures before pivot run idempotent **compensations (`C2 → C1`)**; steps after pivot are **retriable to completion**!',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Cần **khóa phân tán cho tính đúng đắn (tiền/storage)** → dùng **etcd/ZooKeeper + Fencing Token kiểm ở tầng DB**; Redis lock chỉ nên dùng cho **hiệu năng** (chống chạy trùng job vô hại)!',
      en: 'Use **etcd/ZK leases + DB-enforced fencing tokens** for correctness locks; reserve Redis `SET NX` locks strictly for efficiency (best-effort dedup).',
    },
    {
      vi: 'Chọn số node consensus **lẻ** (`3` hoặc `5`): cụm `4` node tốn tiền hơn `3` node nhưng khả năng chịu lỗi vẫn chỉ `1` node!',
      en: 'Always deploy **odd** consensus quorum sizes (`3` or `5`) — `4` nodes cost more than `3` yet still tolerate only `1` outage.',
    },
    {
      vi: 'Trong Saga, thiết kế mọi thao tác bù trừ (hoàn kho, hủy đơn) **idempotent và giao hoán nếu có thể**, không bao giờ giả định `C1` chạy đúng 1 lần duy nhất.',
      en: 'Design every Saga compensation to be idempotent and retriable, because networks routinely redeliver rollback commands.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Mô hình / Giao thức', en: 'Model / Protocol' },
      { vi: 'Phạm vi đảm bảo', en: 'Guarantee Scope' },
      { vi: 'Chi phí & Ví dụ điển hình', en: 'Cost & Canonical Example' },
    ],
    rows: [
      {
        label: 'Linearizability',
        metric: '1 object · real-time',
        note: {
          vi: 'Quorum RTT; leader election, etcd leases, unique keys.',
          en: 'Quorum RTT; etcd leases, lock ownership, unique constraints.',
        },
      },
      {
        label: 'Serializability',
        metric: 'Multi-row TX · no wall-clock',
        note: {
          vi: 'Conflict/SSI locking; Postgres `SERIALIZABLE` (không bắt buộc real-time global).',
          en: 'SSI / 2PL overhead; Postgres `SERIALIZABLE` multi-row isolation.',
        },
      },
      {
        label: 'Strict Serializability',
        metric: 'Both (external consistency)',
        note: {
          vi: 'Đắt nhất; Google Spanner (TrueTime), CockroachDB.',
          en: 'Highest latency cost; Google Spanner, CockroachDB.',
        },
      },
      {
        label: 'Causal / Eventual',
        metric: 'No quorum lock · fast local',
        note: {
          vi: 'Trả ngay cục bộ; bình luận nhân quả (Causal), like/view counter (Eventual).',
          en: 'Low latency `EL`; threaded comments (Causal), likes/views (Eventual).',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Trace GC Pause + Fencing Token & Bố cục Snowflake 64-bit ID',
        en: 'Kleppmann Fencing-Token GC Pause Trace & Snowflake Bit Layout',
      },
      complexity: 'Token check: O(1) per write',
      code: `# === KLEPPMANN GC-PAUSE TRACE (WHY TTL LOCKS ALONE CORRUPT DATA) ===
# t=0  Client A gets lease lock (TTL=10s, fencing_token=33)
# t=2  Client A hits a 15-second stop-the-world GC pause!
# t=10 Lease expires on lock service (A does NOT know yet!)
# t=11 Client B gets lease lock (fencing_token=34) -> writes Storage (max_tok=34)
# t=17 Client A wakes up, thinks it still holds lock -> writes Storage w/ tok=33
#      --> Storage checks: 33 < 34  ==>  REJECTED! (Data corruption prevented!)

# === SNOWFLAKE 64-BIT ID LAYOUT ===
# | 1b (0) | 41b timestamp_ms (~69 yrs) | 5b DC | 5b worker | 12b seq (4096/ms) |
# If system clock moves backward:
#   delta <= 5ms  -> spin-wait until clock catches up
#   delta >  5ms  -> alert + fail over to standby worker ID (NEVER emit duplicates!)`,
    },
  ],
  pitfalls: [
    {
      vi: 'Dùng `Redlock` trên Redis để bảo vệ việc ghi file/trừ tiền mà **không có fencing token** kiểm tra lại ở tầng Storage.',
      en: 'Trusting lease locks (like Redlock) without monotonic fencing tokens enforced by the downstream storage engine.',
    },
    {
      vi: 'Nói "Linearizability và Serializability giống nhau" — dấu hiệu rõ nhất cho thấy thiếu nền tảng hệ phân tán.',
      en: 'Conflating Linearizability (single-object recency) with Serializability (multi-object TX isolation).',
    },
    {
      vi: 'Dùng `datetime.now()` giữa 2 server khác nhau để chọn bản ghi mới nhất (**Last-Write-Wins**) làm mất ngầm dữ liệu khi đồng hồ lệch 200 ms.',
      en: 'Resolving multi-master conflicts via LWW wall-clock timestamps silently discards newer writes whenever NTP skews.',
    },
    {
      vi: 'Triển khai **2PC** gọi qua REST/service bên thứ 3 — khóa database bị treo vô hạn ngay khi đối tác mất kết nối sau `PREPARE`.',
      en: 'Attempting blocking 2PC across independent external services pins locks indefinitely during network partitions.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f9d-q1',
      question: {
        vi: 'Vì sao cụm Raft `4` node lại không chịu được nhiều lỗi hơn cụm `3` node?',
        en: 'Why does a `4`-node Raft cluster offer zero extra fault tolerance over a `3`-node cluster?',
      },
      answer: {
        vi: 'Cả hai đều chỉ chịu được **tối đa `f = 1` node sập**! Cụm `3` cần quorum `2` (rớt `1` còn `2` chạy); cụm `4` cần quorum `3` (rớt `2` chỉ còn `2` → mất quorum!). Lên `5` node mới chịu được `2` lỗi.',
        en: 'Majority of `3` is `2` (tolerates `1` loss); majority of `4` is `3` (losing `2` kills quorum!). Odd sizes (`3, 5, 7`) maximize fault tolerance per dollar.',
      },
    },
    {
      id: 'sd-f9d-q2',
      question: {
        vi: 'Khác biệt thực tế giữa **Linearizability** và **Serializability** là gì?',
        en: 'What concrete example separates **Linearizability** from **Serializability**?',
      },
      answer: {
        vi: 'Linearizability cấm đọc lại giá trị cũ của 1 key sau khi ghi xong (recency theo đồng hồ thực); Serializability ngăn hiện tượng *write skew* giữa 2 dòng (vd 2 bác sĩ cùng rút ca trực cuối cùng), dù nó có thể sắp thứ tự transaction không khớp tuyệt đối thời gian thực.',
        en: 'Linearizability prevents stale single-key reads after completion; Serializability prevents multi-row anomalies like write skew (two doctors both dropping the last on-call shift) even without real-time ordering.',
      },
    },
    {
      id: 'sd-f9d-q3',
      question: {
        vi: 'Trong **Saga đặt chuyến bay + khách sạn + trừ tiền**, vì sao bước trừ tiền thường đặt làm **Pivot Transaction** và nếu bước xuất vé sau đó lỗi thì làm gì?',
        en: 'In a booking Saga (reserve seat → charge card → issue ticket), what happens if issuing the ticket fails *after* the Pivot charge succeeds?',
      },
      answer: {
        vi: 'Các bước sau Pivot không được rollback lặng lẽ nữa — hệ thống đưa bước xuất vé vào queue bền vững để **retry mãi tới khi thành công** (hoặc escalate CSKH/refund thủ công nếu hãng bay hủy).',
        en: 'Post-pivot steps are **retriable to completion** via durable queues (never silently dropped); compensating actions only undo pre-pivot reservations before the irreversible charge.',
      },
    },
    {
      id: 'sd-f9d-q4',
      question: {
        vi: 'Trong **Fencing Token**, ai là người thực sự chặn đứng lệnh ghi muộn của Client A vừa tỉnh khỏi GC pause?',
        en: 'In Kleppmann’s fencing-token design, which component actually rejects Client A’s stale post-GC write?',
      },
      answer: {
        vi: '**Chính tầng Storage/Database!** (nơi giữ `max_seen_token` và từ chối mọi lệnh có `tok < max_seen_token`) — không phải Lock Service!',
        en: '**The Storage/Database layer itself!** It checks `incoming_token >= last_seen_token` atomically and rejects stale writes even if Client A bypasses the lock service.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Time, Clocks, and the Ordering of Events in a Distributed System',
      authorOrSource: 'Leslie Lamport (CACM 1978)',
      kind: 'paper',
      url: 'https://lamport.azurewebsites.net/pubs/time-clocks.pdf',
      sectionHint: {
        vi: 'Đọc mục Happens-Before (`→`), Logical Clocks và State Machine Replication',
        en: 'Read the Happens-Before relation (`→`), Logical Clocks, and Total Ordering',
      },
      whyRead: {
        vi: 'Bài báo đặt nền móng toàn bộ ngành hệ phân tán — đọc trực tiếp để hiểu tận gốc vì sao thứ tự nhân-quả độc lập với đồng hồ vật lý.',
        en: 'The foundational paper behind logical clocks, causality, and replicated state machines.',
      },
      estimatedTime: '35 min',
      level: 'deep',
    },
    {
      title: 'Jepsen — Consistency Models Map',
      authorOrSource: 'Kyle Kingsbury (Jepsen)',
      kind: 'visualizer',
      url: 'https://jepsen.io/consistency',
      sectionHint: {
        vi: 'Xem trực tiếp mối liên hệ giữa Strict Serializability, Linearizability, Serializability & Causal',
        en: 'Click through Strict Serializability, Linearizability, Serializability, Snapshot Isolation & Causal',
      },
      whyRead: {
        vi: 'Bản đồ phân cấp chính xác nhất giúp chấm dứt hoàn toàn sự nhầm lẫn giữa các cấp độ nhất quán và cô lập.',
        en: 'Interactive hierarchy clarifying every consistency and isolation guarantee used by modern databases.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'In Search of an Understandable Consensus Algorithm (Raft)',
      authorOrSource: 'Diego Ongaro & John Ousterhout',
      kind: 'paper',
      url: 'https://raft.github.io/raft.pdf',
      sectionHint: {
        vi: 'Đọc Sec 5 (Leader Election, Log Replication & Safety — bỏ qua Sec 6–7 nếu đọc lượt đầu)',
        en: 'Read Sec. 5 (Leader Election, Log Replication, and Safety invariants)',
      },
      whyRead: {
        vi: 'Thuật toán đồng thuận dễ hiểu nhất đang chạy bên trong etcd, TiKV, CockroachDB và Kubernetes control plane.',
        en: 'Clear, readable consensus paper powering etcd, CockroachDB, TiKV, and Kubernetes metadata.',
      },
      estimatedTime: '45 min',
      level: 'deep',
    },
    {
      title: 'How to Do Distributed Locking',
      authorOrSource: 'Martin Kleppmann',
      kind: 'blog',
      url: 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html',
      sectionHint: {
        vi: 'Xem kỹ sơ đồ GC pause và ví dụ Fencing Token từ chối lệnh ghi muộn',
        en: 'Study the GC-pause interleaving diagram and monotonic fencing-token defense',
      },
      whyRead: {
        vi: 'Phá vỡ ảo tưởng an toàn của TTL lock/Redlock và dạy cách dùng fencing token đúng chuẩn production.',
        en: 'Classic critique exposing why naive TTL locks fail under GC pauses and clock jumps.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'Saga Pattern — Distributed Transactions',
      authorOrSource: 'Chris Richardson (microservices.io)',
      kind: 'blog',
      url: 'https://microservices.io/patterns/data/saga.html',
      sectionHint: {
        vi: 'So sánh Choreography vs Orchestration và cách thiết kế compensating transactions',
        en: 'Contrast Choreography vs Orchestration and compensating rollback semantics',
      },
      whyRead: {
        vi: 'Nắm trọn cách điều phối đặt vé/thanh toán qua nhiều microservices khi không có 2PC toàn cục.',
        en: 'Practical blueprint for cross-service workflows replacing brittle blocking 2PC.',
      },
      estimatedTime: '12 min',
      level: 'core',
    },
    {
      title: 'Snowflake ID — 64-bit Time-Sortable Distributed IDs',
      authorOrSource: 'Wikipedia (reference overview)',
      kind: 'docs',
      url: 'https://en.wikipedia.org/wiki/Snowflake_ID',
      sectionHint: {
        vi: 'Kiểm tra bảng phân bổ bit (41/5/5/12) và giới hạn throughput `4096 IDs/ms/node`',
        en: 'Check bit-field allocation (41/5/5/12) and epoch/sequence overflow limits',
      },
      whyRead: {
        vi: 'Tóm tắt gọn nhẹ định dạng ID phân tán kinh điển của Twitter/Discord thay thế MySQL auto-increment.',
        en: 'Concise bit-level reference for K-sorted distributed IDs powering Twitter and Discord timelines.',
      },
      estimatedTime: '8 min',
      level: 'reference',
    },
  ],
  resourceIds: ['sd-jepsen-consistency', 'sd-raft', 'sd-kleppmann-locking', 'sd-saga', 'sd-twitter-snowflake'],
};
