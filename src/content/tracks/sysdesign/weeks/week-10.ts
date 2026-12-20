import { defineWeek, type DesignLesson } from '@/content/schema';

export const week10 = defineWeek<DesignLesson>({
  week: 10,
  phase: 3,
  title: {
    vi: 'Tranh chấp & Giao dịch phân tán',
    en: 'Contention & Distributed Transactions',
  },
  subtitle: {
    vi: 'Chống đặt trùng và trừ tiền kép với lock, fencing token và mô hình Saga.',
    en: 'Eliminate double-bookings and double-charges with locks, fencing tokens, and Sagas.',
  },
  shortLabel: {
    vi: 'Tranh chấp & Giao dịch phân tán',
    en: 'Contention & Distributed Tx',
  },
  topicKey: 'Contention & Transactions',
  lessonTopic: 'Contention & Distributed Transactions',
  focusPatterns: ['Optimistic vs Pessimistic', 'Fencing Tokens', 'Saga Compensation', 'TTL Inventory Holds'],
  prerequisites: [8, 9],
  mindmap: { cx: 380, y: 658 },
  resourceIds: [
    'sd-kleppmann-locking',
    'sd-saga',
    'sd-outbox',
    'sd-postgres-isolation',
    'sd-stripe-idempotency',
    'sd-ddia',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Kleppmann về Distributed Locking',
      en: 'Case Study: Kleppmann on Distributed Locking',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Phân biệt lock dùng cho hiệu năng (tránh làm trùng việc) với lock dùng cho tính đúng đắn (tránh hỏng dữ liệu).',
        en: 'Distinguish locks used for efficiency (avoid duplicate work) from locks used for correctness (prevent corrupting state).',
      },
      {
        vi: 'GC pause hoặc trễ mạng có thể kéo dài hơn TTL của lock, khiến 2 client tưởng mình đều đang giữ lock.',
        en: 'GC pauses or network delays can outlive a lock TTL, letting two clients believe they both hold the lock simultaneously.',
      },
      {
        vi: 'Bảo vệ tính đúng đắn tại tầng storage bằng fencing token tăng đơn điệu, từ chối mọi thao tác mang token cũ.',
        en: 'Protect correctness at the storage layer with monotonically increasing fencing tokens rejected if stale.',
      },
      {
        vi: 'Với luồng liên service như thanh toán + giữ kho, ưu tiên Saga kèm thao tác idempotent và compensating action thay vì 2PC.',
        en: 'For cross-service workflows like payments + inventory, prefer Sagas with idempotent steps and compensating actions over 2PC.',
      },
    ],
    interviewPrompt: {
      vi: 'Worker lấy lock Redis TTL 10s, bị dừng GC 15s rồi mới ghi vào Postgres. Làm sao ngăn hỏng dữ liệu?',
      en: 'A worker acquires a Redis lock with a 10s TTL, pauses 15s for GC, and then writes to Postgres. How do you prevent corruption?',
    },
    resourceIds: ['sd-kleppmann-locking', 'sd-saga', 'sd-postgres-isolation'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 9,
    mentalModel: {
      vi: 'Trong hệ phân tán thực tế, câu hỏi khó nhất không phải "khi mạng mượt thì chạy sao" mà là "khi 10.000 người cùng bấm mua chiếc vé cuối cùng hoặc một payment request bị timeout giữa chừng thì làm sao không bán lố (oversell) và không trừ tiền hai lần?" Hãy phân tách rõ: tranh chấp cục bộ trong một DB dùng optimistic/pessimistic locking + conditional UPDATE; tranh chấp liên service bỏ 2PC chặn cứng để dùng Saga + idempotency + compensating actions.',
      en: 'The hardest question in distributed systems is never the happy path—it is "what happens when 10,000 users click the last ticket at once, or a payment call times out mid-flight?" Separate the two problems: single-DB contention uses optimistic/pessimistic locking and conditional UPDATEs; cross-service workflows trade blocking 2PC for Sagas, idempotency keys, and compensating actions.',
    },
    analogy: {
      vi: 'Giống đặt vé máy bay và thanh toán khách sạn trong một chuyến đi: hãng bay không khóa cứng ngân hàng và khách sạn cho đến khi cả ba đồng ý (2PC). Thay vào đó, mỗi bên giữ chỗ tạm thời bằng đồng hồ đếm ngược (lease/TTL), và nếu thanh toán thất bại, hệ thống gửi yêu cầu hủy vé tự động (compensating transaction) để trả chỗ lại.',
      en: 'Like booking a flight and hotel together: the airline does not freeze the bank and hotel until everyone finishes (2PC). Each side creates a temporary hold with a countdown timer (lease/TTL), and if payment fails later, an explicit cancellation step (compensating transaction) restores the seat.',
    },
    diagramCaption: {
      vi: 'Luồng Saga điều phối (Orchestration) với bước bù trừ (compensating actions) kết hợp distributed lock có fencing token đơn điệu để chặn client cũ ghi đè.',
      en: 'Orchestrated Saga flow with compensating actions paired with a distributed lock issuing monotonic fencing tokens to reject stale writers.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Tranh chấp thấp–trung bình trên cùng một bản ghi (sửa profile, cập nhật đấu giá ít người)',
          en: 'Low-to-medium contention on the same row (profile edit, quiet auction)',
        },
        pattern: 'Optimistic Concurrency (version / CAS)',
        complexity: '1 round-trip · Retry on conflict',
        why: {
          vi: 'Không giữ DB lock qua mạng; kiểm tra `WHERE version = v` khi commit, tránh tắc nghẽn khi phần lớn transaction không đụng nhau.',
          en: 'Avoids holding DB locks across think time; validates `WHERE version = v` on commit so non-conflicting writes stay fast.',
        },
      },
      {
        signal: {
          vi: 'Tranh chấp cực cao trên cùng một hàng (flash sale, vé cuối cùng, ví tiền nóng)',
          en: 'High contention on a hot row (flash sale, last seat, hot wallet)',
        },
        pattern: 'Pessimistic Lock / Atomic Conditional UPDATE',
        complexity: 'Lock wait · Zero wasted retries',
        why: {
          vi: 'Với OCC quá nhiều request sẽ retry bão hòa. Dùng `SELECT ... FOR UPDATE` hoặc `UPDATE ... WHERE qty >= 1` trực tiếp trong DB giúp serialize gọn.',
          en: 'OCC collapses under retry storms on hot keys. `SELECT ... FOR UPDATE` or atomic `UPDATE ... WHERE qty >= 1` serializes cleanly inside the DB.',
        },
      },
      {
        signal: {
          vi: 'Cần phối hợp loại trừ lẫn nhau giữa nhiều worker (cron leader, chạy tác vụ độc quyền)',
          en: 'Mutual exclusion across worker nodes (cron leader, exclusive job)',
        },
        pattern: 'Lease Lock + Fencing Token',
        complexity: 'Strong coordination (etcd/ZK)',
        why: {
          vi: 'TTL/lease tránh deadlock khi client chết, còn fencing token tăng đơn điệu giúp storage từ chối write từ client cũ bị GC pause.',
          en: 'TTL leases prevent deadlock after crashes, while monotonic fencing tokens let storage reject writes from GC-paused zombie clients.',
        },
      },
      {
        signal: {
          vi: 'Giao dịch nghiệp vụ đi qua nhiều microservice có DB riêng (đặt vé + trừ tiền + gửi email)',
          en: 'Business workflow spanning multiple service-owned DBs (reserve + charge + notify)',
        },
        pattern: 'Saga (Orchestration / Choreography)',
        complexity: 'Eventual consistency · Async',
        why: {
          vi: '2PC giữ lock qua RPC rất dễ nghẽn và phụ thuộc coordinator. Saga tách thành local transactions kèm bước bù trừ (compensating action).',
          en: '2PC holds locks across RPCs and blocks on coordinator failure. Sagas chain local transactions with explicit compensating steps.',
        },
      },
      {
        signal: {
          vi: 'API ghi có thể bị client hoặc load balancer retry sau timeout (thanh toán, hoàn tiền)',
          en: 'Write API vulnerable to network timeouts and retries (charge, refund)',
        },
        pattern: 'Idempotency Key + Unique Constraint',
        complexity: 'Extra lookup + state table',
        why: {
          vi: 'Chuyển bài toán bất định mạng "đã chạy chưa?" thành an toàn tuyệt đối khi gửi lại: cùng key trả lại đúng kết quả cũ.',
          en: 'Turns ambiguous timeouts into safe retries: replaying the same key returns the stored response without executing twice.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Giữ chỗ có TTL + Fencing Token + Idempotency (SQL & Pseudo-code)',
        en: 'TTL Hold + Fencing Token + Idempotent Charge Skeleton',
      },
      code: `-- 1) Atomic conditional seat hold (no oversell, zero stale locks)
UPDATE seats
SET status = 'HELD',
    held_by = :user_id,
    hold_token = :fencing_token,          -- monotonic from lock/sequence service
    hold_expires_at = NOW() + INTERVAL '10 minutes',
    version = version + 1
WHERE seat_id = :seat_id
  AND (status = 'AVAILABLE'
       OR (status = 'HELD' AND hold_expires_at < NOW()));

-- 2) Fencing check at final booking confirmation
UPDATE bookings
SET status = 'CONFIRMED', last_fence_token = :fencing_token
WHERE booking_id = :booking_id
  AND :fencing_token > last_fence_token;  -- reject zombie writer!

# 3) Idempotent Saga orchestration skeleton
def confirm_order(req, idempotency_key):
    saved = idempotency_store.try_lock(idempotency_key, req.hash)
    if saved.is_completed:
        return saved.response             # safe replay on retry
    if saved.is_in_progress:
        raise ConflictError("409 retry later")

    hold = inventory_svc.hold(req.seat_id, ttl=600, key=f"{idempotency_key}:hold")
    try:
        charge = payment_svc.charge(req.amount, key=f"{idempotency_key}:pay")
    except PaymentDeclinedError:
        inventory_svc.release(hold.id, key=f"{idempotency_key}:rel")  # compensate!
        return idempotency_store.save(idempotency_key, DECLINED_RESPONSE)

    inventory_svc.confirm(hold.id, key=f"{idempotency_key}:conf")
    return idempotency_store.save(idempotency_key, OK_RESPONSE(hold, charge))`,
    },
    dryRun: {
      input: 'User A & User B đồng thời đặt Seat #42 (AVAILABLE); payment của User A bị timeout mạng rồi retry.',
      steps: [
        {
          vi: 'Bước 1 — Race giữ ghế: Cả A và B gửi `UPDATE seats SET status=\'HELD\' ... WHERE seat_id=42 AND status=\'AVAILABLE\'`. DB chỉ cấp row lock cho 1 transaction trước; A thắng (rows_affected = 1), B nhận rows_affected = 0 → trả 409 "Ghế đang được giữ".',
          en: 'Step 1 — Hold race: A and B both execute the atomic conditional UPDATE for seat 42. Postgres serializes the row lock: A wins (1 row updated), B gets 0 rows updated and receives 409 Seat Held.',
        },
        {
          vi: 'Bước 2 — Idempotency trước khi gọi PSP: A gửi `POST /payments` kèm header `Idempotency-Key: idem-a1`. Server tạo bản ghi `IN_PROGRESS` bằng unique index trước khi gọi cổng thanh toán.',
          en: 'Step 2 — Idempotent charge start: A sends `POST /payments` with `Idempotency-Key: idem-a1`. The server inserts an `IN_PROGRESS` record under a unique constraint before calling the PSP.',
        },
        {
          vi: 'Bước 3 — Timeout & Retry: PSP đã trừ tiền xong nhưng gói tin trả về bị rớt. Client A retry cùng `idem-a1`. Server tra thấy key đã tồn tại và kiểm tra trạng thái thực tế với PSP (hoặc chờ bản ghi hoàn tất), KHÔNG gửi giao dịch trừ tiền thứ hai.',
          en: 'Step 3 — Timeout & retry: The PSP charges A, but the HTTP response drops. A retries with `idem-a1`. The server hits the existing key record and reconciles/returns the stored result instead of creating a second charge.',
        },
        {
          vi: 'Bước 4 — Confirm với Fencing: Nếu A bị lag quá 10 phút khiến lease hết hạn và worker dọn rác đang giải phóng ghế, chỉ write nào mang `fencing_token` lớn hơn `last_fence_token` mới được phép đổi trạng thái cuối — tránh vừa trừ tiền vừa nhả ghế.',
          en: 'Step 4 — Fenced confirmation: If A pauses past the 10-minute TTL while an expiry sweeper runs, the DB enforces `token > last_fence_token`, preventing a split state where A is charged for a released seat.',
        },
      ],
      output: 'Seat #42 CONFIRMED cho đúng User A, trừ tiền đúng 1 lần; User B nhận lỗi 409 rõ ràng.',
    },
    pitfalls: [
      {
        vi: 'Kiểm tra "đọc trước ghi sau" ở tầng ứng dụng (`SELECT qty` → `if qty > 0` → `UPDATE qty = qty - 1`) không có transaction/conditional WHERE: gây bán lố (TOCTOU race condition) ngay khi có 2 request song song.',
        en: 'Application-level check-then-act (`SELECT qty` → `if qty > 0` → `UPDATE qty = qty - 1`) without a conditional WHERE or lock causes immediate overselling under concurrency (TOCTOU).',
      },
      {
        vi: 'Tin tưởng tuyệt đối vào Redis TTL lock (kể cả Redlock) để bảo vệ tính đúng đắn dữ liệu mà không có fencing token ở tầng storage: một GC pause dài hơn TTL sẽ để hai client ghi đè lên nhau.',
        en: 'Relying purely on TTL-based Redis locks (even Redlock) for data correctness without storage-enforced fencing tokens lets a GC-paused client corrupt writes from the new lock holder.',
      },
      {
        vi: 'Quên rằng Saga KHÔNG có tính cô lập (Isolation): hai saga chạy song song có thể thấy trạng thái "nửa vời" của nhau (dirty read) nếu thiếu trạng thái trung gian như `PENDING` / `HELD`.',
        en: 'Forgetting that Sagas lack Isolation: concurrent sagas can observe intermediate uncommitted business states unless you explicitly model semantic states like `PENDING` or `HELD`.',
      },
      {
        vi: 'Tạo Idempotency Key ở server thay vì để client sinh (UUID trước khi gửi request): khi request retry sau timeout, server tạo 2 key khác nhau và trừ tiền hai lần.',
        en: 'Generating idempotency keys on the server instead of the client: a timed-out request retried by the client receives a brand-new key and executes twice.',
      },
      {
        vi: 'Thiết kế compensating action không idempotent hoặc giả định nó luôn thành công ngay lần đầu: mọi bước bù trừ phải retry được vô hạn qua queue/DLQ và có đối soát (reconciliation) định kỳ.',
        en: 'Assuming compensating actions always succeed once and skipping idempotency: compensations must be idempotent, retried via durable queues/DLQ, and backed by reconciliation jobs.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w9-occ-vs-pcc',
        title: {
          vi: 'Optimistic vs Pessimistic Concurrency: chọn đúng theo mức độ tranh chấp',
          en: 'Optimistic vs Pessimistic Concurrency Under Contention',
        },
        explanation: {
          vi: 'Mọi bài toán tranh chấp trên DB đều xoay quanh việc ta kỳ vọng đụng độ hiếm hay thường xuyên. Optimistic Concurrency Control (OCC) không khóa dòng khi đọc mà kiểm tra số `version` (hoặc `updated_at`) lúc ghi: nếu ai đó đã sửa trước, `0 rows affected` và app phải retry. Pessimistic Concurrency Control (PCC) khóa ngay từ lúc đọc bằng `SELECT ... FOR UPDATE`, buộc transaction sau xếp hàng chờ. Thực tế trong hệ thống bán vé hay đấu giá nóng, còn một mẫu cực mạnh thứ ba là Atomic Conditional UPDATE — đẩy thẳng điều kiện nghiệp vụ vào câu SQL UPDATE để giữ khóa cực ngắn.',
          en: 'Choosing a concurrency strategy depends on expected conflict probability. Optimistic Concurrency Control (OCC) skips read locks and checks a `version` column at commit time, retrying on zero updated rows. Pessimistic Concurrency Control (PCC) acquires a row lock upfront with `SELECT ... FOR UPDATE`, queuing rivals. In flash sales and auctions, a third pattern shines: an atomic conditional `UPDATE` that folds the invariant into the WHERE clause so the DB holds the lock for microseconds only.',
        },
        bullets: [
          {
            vi: 'OCC thắng khi xác suất conflict < 5%: throughput cao, không tốn chi phí quản lý lock, không gặp deadlock giữa các hàng.',
            en: 'OCC wins when conflicts are rare (<5%): no lock overhead, zero deadlocks, and safe across long user think-time.',
          },
          {
            vi: 'PCC thắng khi conflict cao (> 20%) hoặc chi phí làm lại bước trước quá đắt: nếu 100 request cùng bắn vào 1 ghế với OCC, 99 request bị fail và retry đồng loạt tạo cơn bão CPU (livelock).',
            en: 'PCC wins on hot rows (>20% conflict) or expensive computations: 100 concurrent OCC bids on one item cause 99 retries and CPU thrashing.',
          },
          {
            vi: 'Tránh giữ `SELECT ... FOR UPDATE` trong khi đang gọi API ngoài (Stripe, email): độ trễ 500 ms của mạng ngoài sẽ chiếm giữ DB connection pool và kéo sập cả dịch vụ.',
            en: 'Never hold `SELECT ... FOR UPDATE` across external RPCs (Stripe, email): a 500 ms network stall exhausts DB connections and cascades.',
          },
          {
            vi: 'Để chống deadlock khi phải lock nhiều dòng (ví dụ chuyển tiền A → B và B → A), luôn sort ID và lock theo thứ tự tăng dần (`min(A,B)` trước `max(A,B)`).',
            en: 'To prevent deadlocks on multi-row locks (transfers A→B and B→A), always acquire locks in deterministic sorted ID order.',
          },
        ],
        keyInsight: {
          vi: 'Đừng chọn OCC hay PCC theo thói quen — hãy đo "tỉ lệ đụng độ trên cùng một key nóng": nếu hàng nghìn người tranh 1 ghế, đẩy logic vào DB lock/queue hoặc atomic UPDATE; không bao giờ để OCC retry vô hạn.',
          en: 'Let hot-key contention dictate your lock strategy: OCC shines on wide keyspaces, while hot rows demand atomic conditional updates, pessimistic locking, or serialized queues.',
        },
        complexityTable: [
          {
            operation: 'Optimistic (version CAS)',
            average: '1 RTT (no wait)',
            worst: 'Retry storm on hot key',
            note: {
              vi: 'Hợp profile, giỏ hàng cá nhân, đấu giá thưa',
              en: 'Best for low-contention edits & user-scoped rows',
            },
          },
          {
            operation: 'Pessimistic (FOR UPDATE)',
            average: 'Lock wait queue',
            worst: 'Deadlock / pool exhaustion',
            note: {
              vi: 'Hợp chuyển tiền, multi-step check trong 1 DB',
              en: 'Best for high-contention multi-statement DB tx',
            },
          },
          {
            operation: 'Atomic Conditional UPDATE',
            average: 'Microsecond lock',
            worst: 'Hot-row serialization',
            note: {
              vi: 'Đẹp nhất cho trừ tồn kho / giữ ghế 1 bước',
              en: 'Cleanest single-statement inventory decrement',
            },
          },
          {
            operation: 'Serialized Queue (single partition)',
            average: 'Deterministic order',
            worst: 'Added queueing latency',
            note: {
              vi: 'Xử lý spike cực đại kiểu Ticketmaster/Flash sale',
              en: 'Absorbs extreme spikes via partitioned admission',
            },
          },
        ],
      },
      {
        id: 'w9-locks-fencing',
        title: {
          vi: 'Distributed Locks, Leases & Fencing Tokens (Góc nhìn Kleppmann)',
          en: 'Distributed Locks, Leases & Fencing Tokens',
        },
        explanation: {
          vi: 'Trong phân tích kinh điển về distributed locking, Martin Kleppmann tách hai mục đích hoàn toàn khác nhau của khóa phân tán: Efficiency (tối ưu hiệu suất — tránh hai worker chạy trùng công việc vô hại) và Correctness (đúng đắn — nếu hai worker cùng ghi thì dữ liệu hỏng hoặc bị tính tiền hai lần). Để tránh deadlock khi client crash, lock phải có lease (TTL). Tuy nhiên, chính lease lại tạo lỗ hổng an toàn vì stop-the-world GC pause, page fault hoặc network delay có thể khiến client ngủ lâu hơn TTL rồi tỉnh dậy ghi đè lên client mới.',
          en: 'In his classic analysis of distributed locking, Martin Kleppmann separates two reasons to take a lock: efficiency (avoiding duplicate harmless work) and correctness (preventing corruption or double-billing). Every practical distributed lock needs a lease (TTL) so a crashed holder does not freeze the resource forever. Yet TTL introduces a subtle safety bug: a stop-the-world GC pause, VM freeze, or packet delay can outlast the lease, waking a stale client that overwrites the new lock holder.',
        },
        bullets: [
          {
            vi: 'Efficiency lock có thể dùng Redis single-instance/SET NX PX đơn giản vì nếu vô tình 2 node cùng làm thì chỉ tốn thêm chút CPU.',
            en: 'Efficiency locks can safely use lightweight Redis `SET key val NX PX ttl` because occasional duplicate execution only wastes compute.',
          },
          {
            vi: 'Correctness lock bắt buộc có **fencing token** — số nguyên tăng đơn điệu do consensus service (ZooKeeper zxid, etcd revision, DB sequence) cấp mỗi lần trao lock.',
            en: 'Correctness locks require a **fencing token** — a monotonically increasing number issued by a consensus-backed lock service (ZooKeeper/etcd/DB sequence).',
          },
          {
            vi: 'Storage server phải tự lưu token lớn nhất từng thấy và từ chối mọi write mang token nhỏ hơn — nếu storage không kiểm tra, token hoàn toàn vô dụng.',
            en: 'The storage engine itself must track the highest seen token and reject smaller tokens; otherwise the lock cannot prevent stale writes.',
          },
          {
            vi: 'Đừng quên độ trôi đồng hồ (clock drift / NTP jump): dùng monotonic clock cục bộ và tránh giả định đồng hồ giữa các máy chủ khớp nhau tuyệt đối.',
            en: 'Never trust wall-clock synchronization across machines (NTP jumps can happen); use monotonic clocks and logical ordering where safety matters.',
          },
        ],
        keyInsight: {
          vi: 'Lock service chỉ tạo ra token — chính tầng storage từ chối token cũ mới là thứ thực sự bảo đảm mutual exclusion.',
          en: 'A lock manager only issues the ticket; the storage server rejecting stale tokens is what actually enforces safety.',
        },
      },
      {
        id: 'w9-2pc-vs-saga',
        title: {
          vi: '2PC vs Saga (Orchestration vs Choreography)',
          en: '2PC vs Saga (Orchestration vs Choreography)',
        },
        explanation: {
          vi: 'Two-Phase Commit (2PC) cố gắng giữ nguyên ACID atomic trên nhiều database bằng hai pha: Prepare (mọi node lock tài nguyên và hứa sẽ commit) và Commit/Abort. Vấn đề là 2PC là giao thức blocking: nếu coordinator sập đúng giữa pha 1 và pha 2, mọi participant kẹt khóa vô thời hạn cho đến khi coordinator hồi sinh — điều không thể chấp nhận ở quy mô microservices hiện đại. Saga giải quyết bằng cách chia giao dịch dài thành chuỗi local transactions, chấp nhận eventual consistency và dùng compensating actions để hoàn tác về mặt nghiệp vụ khi có bước thất bại.',
          en: 'Two-Phase Commit (2PC) extends atomic commits across multiple databases via Prepare (lock and vote) and Commit/Abort. Its fatal flaw in microservice architectures is blocking: if the coordinator crashes between Prepare and Commit, participants hold locks indefinitely until recovery. The Saga pattern breaks the workflow into local transactions, trading strict isolation for availability and explicitly undoing earlier steps with compensating actions when a downstream rule fails.',
        },
        bullets: [
          {
            vi: 'Orchestration Saga: một dịch vụ điều phối trung tâm (hoặc durable workflow engine như Temporal) phát lệnh và lưu state machine. Dễ debug, theo dõi tiến độ và quản lý retry/compensation tập trung.',
            en: 'Orchestration Saga: a central orchestrator (or workflow engine like Temporal) drives the state machine and issues commands. Easy to observe, debug, and test.',
          },
          {
            vi: 'Choreography Saga: không có nhạc trưởng — mỗi service phát domain event qua Kafka và service sau tự lắng nghe. Decoupling tốt với luồng ngắn (2–3 bước) nhưng nhanh chóng thành "mạng nhện" khó lần dấu khi >4 service.',
            en: 'Choreography Saga: services emit and react to domain events with no central brain. Clean for 2–3 steps, but becomes hard to trace and evolve past 4+ participants.',
          },
          {
            vi: 'Phân loại bước trong Saga: **Compensatable** (có thể hoàn tác như giữ ghế), **Pivot** (điểm không quay đầu như trừ tiền thành công), và **Retryable** (luôn phải chạy tới khi xong như gửi biên lai).',
            en: 'Classify Saga steps into **Compensatable** (undoable, e.g. hold seat), **Pivot** (point of no return, e.g. capture payment), and **Retryable** (guaranteed completion, e.g. send receipt).',
          },
          {
            vi: 'Semantic Countermeasures chống thiếu Isolation: thêm trạng thái `PENDING`, khóa lạc quan theo version, hoặc đặt giá trị bảo lưu trước (reservation) để các saga khác không đọc nhầm dữ liệu chưa ổn định.',
            en: 'Mitigate missing Isolation with semantic locks (`PENDING` / `HELD` states), commutative updates, and version checks.',
          },
        ],
        keyInsight: {
          vi: 'Khi có từ 4 bước trở lên hoặc dính tới tiền bạc (thanh toán/hoàn vé), Orchestration Saga luôn dễ vận hành và kiểm toán hơn Choreography.',
          en: 'Once a workflow exceeds 3–4 steps or moves money, prefer an orchestrated Saga for explicit state visibility and safer failure recovery.',
        },
      },
      {
        id: 'w9-idempotency-inventory-ttl',
        title: {
          vi: 'Thanh toán Idempotent & Giữ tồn kho bằng TTL',
          en: 'Idempotent Payments & Inventory Holds with TTL',
        },
        explanation: {
          vi: 'Trong hệ thống phân tán không tồn tại "exactly-once delivery" trên mạng TCP — mạng chỉ cung cấp at-least-once (nếu retry) hoặc at-most-once (nếu bỏ qua). Mục tiêu thực tế của kỹ sư là **exactly-once effect**: chạy 1 lần hay 5 lần đều chỉ đổi trạng thái ví/sổ cái đúng 1 lần. Đối với giữ chỗ/tồn kho như Ticketmaster hay khách sạn, mô hình 2 pha (`AVAILABLE → HELD (expires_at) → SOLD`) tách rời giai đoạn duyệt giỏ hàng chậm khỏi khóa DB nóng và tự giải phóng hàng nếu người dùng bỏ dở.',
          en: 'Networks cannot provide true exactly-once delivery—only at-least-once with retries or at-most-once with drops. What payment systems engineer instead is **exactly-once effect**: retrying a call five times mutates the ledger exactly once. For ticketing or hotels, a two-phase hold (`AVAILABLE → HELD (expires_at) → SOLD`) separates slow human checkout from hot contention and automatically reclaims abandoned carts.',
        },
        bullets: [
          {
            vi: 'Atomic State Machine + Idempotency Key: lưu hash payload kèm `Idempotency-Key`; nếu client gửi cùng key nhưng khác số tiền/payload → trả ngay `422 Unprocessable Entity` để chặn bug hoặc tấn công.',
            en: 'Store request payload hash alongside `Idempotency-Key`: if a retry reuses a key with a different amount or body, return `422` immediately.',
          },
          {
            vi: 'Double-Entry Ledger (sổ cái kép): không bao giờ chỉ chạy `UPDATE accounts SET balance = balance - 100`. Ghi 2 bút toán bất biến (DEBIT người gửi, CREDIT người nhận) có tổng bằng 0 để dễ audit và sửa sai bằng bút toán đảo.',
            en: 'Use an append-only double-entry ledger instead of blindly overwriting a balance column: paired debit/credit entries guarantee auditability and safe reversal.',
          },
          {
            vi: "Inventory Hold cleanup: đừng phụ thuộc duy nhất vào cron job quét DB mỗi phút. Hãy kiểm tra lazy `(status='HELD' AND hold_expires_at < NOW())` ngay trong câu UPDATE/SELECT để ghế vừa hết hạn có thể đặt lại ngay lập tức.",
            en: 'Combine background TTL sweepers with lazy expiry checks (`hold_expires_at < NOW()`) inside the query so expired seats become bookable immediately.',
          },
          {
            vi: 'Lưu ý chênh lệch đồng hồ giữ chỗ: khi UI đếm ngược 10:00, hãy giữ `expires_at` ở server (và gia hạn ân hạn 15–30s trước khi thực sự hủy để tránh user bấm Pay ở giây cuối bị hụt ghế).',
            en: 'Add a small server-side grace window (e.g., 15–30s) past the UI countdown so a user submitting payment at 0:01 is not evicted mid-flight.',
          },
        ],
        keyInsight: {
          vi: 'Exactly-once effect = At-least-once delivery + Idempotent receiver + Double-entry ledger + Batch reconciliation.',
          en: 'Exactly-once effect = at-least-once delivery + idempotent receiver + append-only double-entry ledger + reconciliation.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w9-q1',
        quote: {
          vi: 'Một khóa dựa trên thời gian (lease/TTL) giúp tránh deadlock nhưng không tự bảo vệ được tính đúng đắn khi client bị GC pause hoặc trễ mạng — hãy ghép nó với fencing token đơn điệu được tầng storage kiểm tra.',
          en: 'A time-based lease prevents deadlocks, yet cannot by itself guarantee correctness across GC pauses or network delays—pair it with a monotonically increasing fencing token checked by storage.',
        },
        takeaway: {
          vi: 'Tóm lược từ phân tích của Martin Kleppmann: mỗi khi phỏng vấn hỏi về distributed lock cho dữ liệu quan trọng, luôn chỉ ra fencing token ở DB/storage.',
          en: 'Paraphrased from Martin Kleppmann: whenever using a distributed lock for correctness, explicitly describe storage-side fencing token validation.',
        },
        sourceName: 'Martin Kleppmann',
        articleTitle: 'How to do distributed locking',
        url: 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html',
        resourceId: 'sd-kleppmann-locking',
      },
      {
        id: 'w9-q2',
        quote: {
          vi: 'Khi áp dụng Database per Service, bạn không dùng được ACID truyền thống hay 2PC xuyên suốt dịch vụ; hãy dùng Saga — chuỗi local transactions phối hợp qua Choreography hoặc Orchestration với bước bù trừ rõ ràng khi lỗi.',
          en: 'With Database per Service, traditional cross-service ACID transactions and 2PC break down; use a Saga—local transactions coordinated via Choreography or Orchestration with explicit compensating transactions on failure.',
        },
        takeaway: {
          vi: 'Tóm lược từ Microservices.io: nêu rõ bước nào cần compensate và chọn Orchestration khi luồng nghiệp vụ phức tạp.',
          en: 'Paraphrased from Microservices.io: call out compensating transactions explicitly and default to Orchestration once workflows grow beyond a few steps.',
        },
        sourceName: 'Microservices.io',
        articleTitle: 'Pattern: Saga',
        url: 'https://microservices.io/patterns/data/saga.html',
        resourceId: 'sd-saga',
      },
      {
        id: 'w9-q3',
        quote: {
          vi: 'Khi mạng chập chờn gây timeout, client không thể biết request đã chạy chưa. Idempotency key cho phép client retry an toàn mà server vẫn đảm bảo kết quả đúng như chạy một lần duy nhất.',
          en: 'When intermittent network failures cause timeouts, clients cannot tell whether a request executed. Idempotency keys make retries safe while guaranteeing the server produces the same outcome as a single execution.',
        },
        takeaway: {
          vi: 'Tóm lược từ Stripe Engineering: mọi endpoint POST thanh toán/tạo đơn hàng phải hỗ trợ header `Idempotency-Key` và lưu kết quả nguyên tử.',
          en: 'Paraphrased from Stripe Engineering: every mutating payment or order API should require a client-generated `Idempotency-Key` stored atomically with the operation outcome.',
        },
        sourceName: 'Stripe Engineering',
        articleTitle: 'Designing robust and predictable APIs with idempotency',
        url: 'https://stripe.com/blog/idempotency',
        resourceId: 'sd-stripe-idempotency',
      },
    ],
    miniQuiz: [
      {
        id: 'w9-quiz-1',
        question: {
          vi: 'Tại sao Redis lock có TTL 30 giây vẫn có thể khiến hai worker cùng ghi đè dữ liệu quan trọng?',
          en: 'Why can a Redis lock with a 30-second TTL still allow two workers to overwrite critical data?',
        },
        answer: {
          vi: 'Vì Worker 1 có thể bị GC pause hoặc nghẽn mạng hơn 30 giây sau khi lấy lock. Lock hết hạn, Worker 2 lấy được lock và ghi dữ liệu mới. Sau đó Worker 1 tỉnh dậy, tưởng mình vẫn giữ lock và ghi đè dữ liệu cũ lên Worker 2. Giải pháp đúng là cấp **fencing token** tăng đơn điệu và để DB từ chối write có token cũ.',
          en: 'Worker 1 can experience a GC pause or network stall longer than 30 seconds. Its lease expires, Worker 2 acquires the lock and writes, then Worker 1 wakes up unaware and overwrites Worker 2. Only a monotonic fencing token validated by the storage layer blocks the stale write.',
        },
      },
      {
        id: 'w9-quiz-2',
        question: {
          vi: 'Trong thiết kế Ticketmaster, khi 50.000 người cùng mở bán vé 1 đêm diễn (hotspot), tại sao chỉ dùng Optimistic Locking (version check) trên PostgreSQL sẽ gây thảm họa?',
          en: 'In Ticketmaster with 50,000 fans rushing one concert, why does pure Optimistic Locking on PostgreSQL struggle?',
        },
        answer: {
          vi: 'Gần như mọi request đều đọc cùng một `version`, cố gắng update rồi 49.999 request thất bại và retry đồng loạt (retry storm), làm nghẽn CPU/IOPS và connection pool. Thay vào đó nên dùng virtual waiting room để làm mượt lưu lượng, Redis/in-memory atomic hold ngắn hoặc atomic conditional UPDATE kết hợp TTL 10 phút.',
          en: 'Almost every request reads the same version and fails on commit, triggering massive retry storms that saturate DB CPU and connections. Pair a virtual waiting room for admission control with atomic holds (Redis/DB conditional UPDATE) and a 10-minute TTL.',
        },
      },
      {
        id: 'w9-quiz-3',
        question: {
          vi: 'Sự khác biệt lớn nhất giữa 2PC rollback và Saga compensating transaction là gì?',
          en: 'What is the fundamental difference between a 2PC rollback and a Saga compensating transaction?',
        },
        answer: {
          vi: 'Trong 2PC rollback, transaction chưa từng commit nên các bên khác KHÔNG bao giờ nhìn thấy thay đổi trung gian (đảm bảo Isolation). Trong Saga, mỗi local transaction ĐÃ commit thật và visible với các request khác; compensating transaction là một transaction MỚI nhằm đảo ngược tác động nghiệp vụ (ví dụ hoàn tiền, mở lại ghế) nên hệ thống phải xử lý các trạng thái trung gian như `HELD`/`PENDING`.',
          en: '2PC rolls back uncommitted work so no one ever sees intermediate state (full isolation). In a Saga, earlier local transactions have already committed and are visible; a compensating transaction is a brand-new forward transaction that semantically undoes the effect (refund, release seat).',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w9-optimistic-pessimistic',
      day: 0,
      title: 'Optimistic vs pessimistic concurrency',
      difficulty: 'Medium',
      pattern: 'Version CAS vs Row Lock vs Atomic Conditional UPDATE',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      referenceSource: 'PostgreSQL Docs — Transaction Isolation',
      prompt: {
        vi: 'So sánh và thiết kế cơ chế kiểm soát tranh chấp (concurrency control) cho hai endpoint trái ngược trong cùng một hệ thống thương mại điện tử: (A) chỉnh sửa danh mục sản phẩm (hiếm khi sửa trùng nhau) và (B) trừ tồn kho trong đợt flash sale (tranh chấp cực cao trên cùng một SKU).',
        en: 'Compare and design concurrency control for two contrasting endpoints in one e-commerce backend: (A) collaborative product catalog editing (rare simultaneous edits) and (B) deducting inventory during a flash sale (extreme contention on one SKU).',
      },
      functionalRequirements: [
        {
          vi: 'Ngăn mất dữ liệu (lost update) khi hai admin cùng sửa mô tả một sản phẩm.',
          en: 'Prevent lost updates when two admins concurrently edit the same product description.',
        },
        {
          vi: 'Đảm bảo số lượng tồn kho không bao giờ âm khi hàng nghìn người cùng tranh mua 10 sản phẩm cuối.',
          en: 'Guarantee stock count never drops below zero when thousands of buyers race for the last 10 units.',
        },
        {
          vi: 'Trả về lỗi xung đột rõ ràng (409 Conflict) để client refresh hoặc retry có kiểm soát.',
          en: 'Return clear conflict errors (409 Conflict) so clients can refresh or retry deterministically.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tuyệt đối không bán lố (bất biến chặt chẽ: stock >= 0) dưới tải đồng thời.',
          en: 'Zero overselling (strict invariant: stock >= 0) under concurrent load.',
        },
        {
          vi: 'Chỉnh sửa danh mục đạt p99 < 150 ms và không giữ DB lock trong lúc người dùng suy nghĩ.',
          en: 'Catalog edits achieve p99 < 150 ms without holding DB locks across human think time.',
        },
        {
          vi: 'Checkout flash sale xuống cấp mềm dẻo (graceful degradation), không làm cạn DB connection pool.',
          en: 'Flash-sale checkout degrades gracefully without exhausting DB connection pools.',
        },
      ],
      estimation: {
        vi: 'Sửa danh mục: ~50k lượt/ngày (~0,6 QPS TB, ~5 QPS đỉnh) trên 2M SKU → xác suất đụng độ < 0,01%. Flash sale: 10.000 lượt bấm mua trong 2 giây (~5.000 QPS đỉnh) dồn vào 1 dòng SKU nóng. Với ~0,5 ms/atomic update, một hàng Postgres chạm trần khoảng ~2.000 updates/s trước khi hàng chờ phình to → cần admission control hoặc chia bucket tồn kho.',
        en: 'Catalog edits: ~50k edits/day (~0.6 QPS avg, ~5 QPS peak) across 2M SKUs -> collision probability < 0.01%. Flash sale: 10,000 checkout attempts in 2 s (~5,000 QPS peak) hitting 1 hot SKU row. At 0.5 ms per atomic row update, a single Postgres row caps near ~2,000 updates/s before queueing dominates -> requires admission control or sharded inventory buckets.',
      },
      coreEntities: [
        'products(id, title, price, version, updated_at)',
        'inventory(sku_id, available_qty, reserved_qty, updated_at)',
        'inventory_buckets(sku_id, bucket_id, available_qty) for extreme hot SKUs',
      ],
      apiSketch: `PATCH /v1/products/{id}
If-Match: "v7"
{ "price": 4990, "title": "Wireless Mouse" }
-> 200 OK (ETag: "v8") | 409 Conflict / 412 Precondition Failed

-- SQL (A) Optimistic update for catalog
UPDATE products SET price = $1, version = version + 1
WHERE id = $2 AND version = $3;

-- SQL (B) Atomic conditional decrement for inventory
UPDATE inventory SET available_qty = available_qty - $1
WHERE sku_id = $2 AND available_qty >= $1
RETURNING available_qty;`,
      highLevelDesign: [
        {
          vi: 'Trả kèm ETag/version ở API GET danh mục và bắt buộc gửi `If-Match` / `version` khi PATCH (Optimistic Concurrency Control).',
          en: 'Expose ETag/version numbers on catalog GET responses and require `If-Match` / `version` on PATCH writes (Optimistic Concurrency Control).',
        },
        {
          vi: 'Đưa các cập nhật ít đụng độ qua câu UPDATE kiểm tra version — chỉ tốn 1 round-trip DB, không giữ lock trước.',
          en: 'Route low-contention edits through version-checked UPDATE statements that execute in one DB round-trip without upfront locks.',
        },
        {
          vi: 'Với checkout đơn SKU nóng, thay kiểu kiểm tra đọc-rồi-ghi bằng atomic conditional UPDATE hoặc `SELECT ... FOR UPDATE` thật ngắn trong 1 transaction DB.',
          en: 'For single-SKU checkout, replace read-then-write checks with an atomic conditional UPDATE or short `SELECT ... FOR UPDATE` inside a single DB transaction.',
        },
        {
          vi: 'Khi tranh chấp trên 1 hàng vượt ~1.000 updates/s, tách tồn kho thành N bucket (vd 16 hàng) hoặc điều tiết vào hàng đợi/Redis trước khi chạm SQL.',
          en: 'When hot-row contention exceeds ~1,000 updates/s, split the SKU stock across N buckets (e.g., 16 rows) or serialize admission via Redis/queue before hitting SQL.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Optimistic Locking thuần lại sụp đổ trong đợt flash sale?',
            en: 'Why does pure Optimistic Locking collapse during a flash sale?',
          },
          answer: {
            vi: 'Nếu 500 request đồng thời đọc cùng `version = 10` của một SKU, cả 500 cùng gửi UPDATE và 499 request nhận `0 rows affected`. Retry ngây thơ tạo cơn bão phản hồi đốt sạch CPU và connection DB mà gần như không tiến triển. Pessimistic lock, atomic conditional UPDATE hoặc hàng đợi điều tiết sẽ tuần tự hóa gọn gàng hơn.',
            en: 'If 500 concurrent requests read `version = 10` on the same SKU, all 500 submit UPDATEs and 499 receive `0 rows affected`. Naive retries trigger a feedback storm that burns DB CPU and connection slots while making almost zero forward progress. Pessimistic locking, atomic conditional UPDATEs, or Redis-backed admission queues serialize work cleanly.',
          },
        },
        {
          question: {
            vi: 'Chia bucket tồn kho (bucketed inventory) đánh đổi độ chính xác lấy throughput như thế nào?',
            en: 'How does bucketed inventory trade accuracy for throughput?',
          },
          answer: {
            vi: 'Tách 1.600 sản phẩm thành 16 hàng × 100 giúp tăng song song ghi gấp ~16× vì người mua đánh vào bucket ngẫu nhiên. Nhược điểm là nguy cơ báo "hết hàng giả" khi một bucket về 0 dù bucket khác còn hàng — khắc phục bằng cách thử bucket kế tiếp hoặc gộp lại khi tổng tồn kho xuống thấp.',
            en: 'Splitting 1,600 units into 16 rows of 100 units boosts write parallelism by ~16x because buyers hit random buckets. The trade-off is a false "sold out" risk near the end when one bucket hits 0 while others still hold stock—mitigate by probing another bucket on zero rows or merging buckets once total remaining drops below a threshold.',
          },
        },
        {
          question: {
            vi: 'Khi nào `SELECT ... FOR UPDATE` thực sự tốt hơn atomic conditional UPDATE?',
            en: 'When is `SELECT ... FOR UPDATE` actually better than an atomic conditional UPDATE?',
          },
          answer: {
            vi: 'Dùng `SELECT ... FOR UPDATE` khi luật nghiệp vụ cần kiểm tra nhiều hàng liên quan trước khi ghi (vd số dư ví, mã giảm giá và tồn kho cùng lúc). Với bất biến trên đúng 1 hàng (`qty >= 1`), atomic conditional UPDATE giữ lock chỉ vài micro-giây và bớt hẳn 1 round-trip.',
            en: 'Use `SELECT ... FOR UPDATE` when business rules require inspecting multiple related rows before writing (e.g., checking user balance, coupon eligibility, and stock together). For single-row invariant enforcement (`qty >= 1`), an atomic conditional UPDATE holds the lock for microseconds and skips an extra round-trip.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-cache-redis', 'bb-api-gateway'],
      hint: {
        vi: 'Luôn hỏi trước: "Xác suất đụng độ trên cùng một hàng là bao nhiêu?" Đụng độ hiếm dùng OCC (version/ETag); hàng nóng dùng atomic conditional UPDATE, FOR UPDATE hoặc chia bucket.',
        en: 'Always ask: "What is the collision probability on one row?" Rare collisions favor OCC (version/ETag); hot rows favor atomic conditional UPDATE, FOR UPDATE, or sharded buckets.',
      },
      edgeCases: [
        {
          vi: 'Deadlock khi lock nhiều SKU theo thứ tự ngược nhau giữa các giỏ hàng (luôn sort SKU ID trước khi lock).',
          en: 'Deadlocks when locking multiple SKUs in different orders across carts (always sort SKU IDs before locking).',
        },
        {
          vi: 'Giữ `SELECT ... FOR UPDATE` trong lúc gọi HTTP sang cổng thanh toán ngoài (gây cạn connection pool).',
          en: 'Holding `SELECT ... FOR UPDATE` while making an external HTTP call to a payment provider (pool exhaustion).',
        },
        {
          vi: 'Lỗi serialization giữa READ COMMITTED và REPEATABLE READ trong PostgreSQL cần retry có giới hạn.',
          en: 'PostgreSQL READ COMMITTED vs REPEATABLE READ serialization failures requiring bounded retry logic.',
        },
        {
          vi: 'ETag cũ bị CDN hoặc reverse proxy cache sai làm chặn các chỉnh sửa hợp lệ.',
          en: 'Stale ETag values cached at a CDN or reverse proxy blocking legitimate edits.',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w9-distributed-locks',
      day: 1,
      title: 'Distributed locks, leases & fencing tokens',
      difficulty: 'Medium',
      pattern: 'Lease Lock + Monotonic Fencing Token',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html',
      referenceSource: 'Martin Kleppmann — How to do distributed locking',
      prompt: {
        vi: 'Thiết kế cơ chế khóa phân tán (distributed lock) cho cụm billing worker để đảm bảo tại một thời điểm tối đa một worker chạy tác vụ xuất hóa đơn cho mỗi tenant, ngay cả khi worker bị crash, treo GC pause hoặc gặp phân vùng mạng.',
        en: 'Design a distributed lock mechanism used by billing workers so that at most one worker runs an invoice-generation job per tenant, even if a worker crashes, hangs in a GC pause, or experiences a network partition.',
      },
      functionalRequirements: [
        {
          vi: 'Xin cấp khóa độc quyền theo tên kèm TTL (lease) cấu hình được.',
          en: 'Acquire a named exclusive lock with a configurable lease TTL.',
        },
        {
          vi: 'Chỉ cho phép giải phóng hoặc gia hạn (heartbeat) khóa nếu caller vẫn là chủ sở hữu hiện tại.',
          en: 'Safely release or renew (heartbeat) a lock only if the caller still owns it.',
        },
        {
          vi: 'Ngăn worker cũ bị treo tỉnh dậy ghi đè hỏng dữ liệu hóa đơn sau khi lease đã hết hạn.',
          en: 'Prevent a paused/stale lock holder from corrupting invoice storage after its lease expires.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Safety (tính đúng đắn): tuyệt đối không có ghi hóa đơn trùng do zombie worker.',
          en: 'Safety (correctness): zero duplicate invoice writes caused by zombie workers.',
        },
        {
          vi: 'Liveness: worker chết phải tự giải phóng khóa trong thời gian lease (vd 30 giây).',
          en: 'Liveness: dead workers release locks automatically within the lease window (e.g., 30 s).',
        },
        {
          vi: 'Độ trễ xin/trả khóa p99 < 20 ms trong cùng một region.',
          en: 'Lock acquire/release latency p99 < 20 ms inside the same region.',
        },
      ],
      estimation: {
        vi: '500k tenant hoạt động tạo hóa đơn ngày/tháng → đỉnh ~2.000 acquire/s và ~2.000 renew/s (~4.000 ops/s). Cụm 3 node etcd/Raft xử lý thoải mái ~10k–20k linearizable writes/s với độ trễ commit nội AZ < 5 ms. Metadata khóa: 500k × 200 B = 100 MB RAM.',
        en: '500k active tenants generating daily/monthly invoices -> peak ~2,000 lock acquire/sec and ~2,000 renewals/sec (~4,000 ops/sec). A 3-node etcd or Raft-backed coordination cluster comfortably handles ~10k–20k linearizable writes/sec with < 5 ms intra-AZ commit latency. Lock metadata: 500k * 200 B = 100 MB RAM.',
      },
      coreEntities: [
        'lock_leases(lock_key, owner_id, fencing_token, expires_at)',
        'invoices(tenant_id, period, amount_cents, last_fencing_token)',
      ],
      apiSketch: `-- Acquire lock via coordination service (etcd / Postgres)
POST /v1/locks/acquire
{ "key": "invoice:tenant-42:2027-03", "owner": "worker-7", "ttlMs": 30000 }
-> 200 { "acquired": true, "fencingToken": 34, "leaseExpiresAt": "..." }

-- Storage enforces fencing token on write (CRITICAL!)
INSERT INTO invoices (tenant_id, period, amount_cents, last_fencing_token)
VALUES ('tenant-42', '2027-03', 19900, 34)
ON CONFLICT (tenant_id, period) DO UPDATE
SET amount_cents = EXCLUDED.amount_cents,
    last_fencing_token = EXCLUDED.last_fencing_token
WHERE invoices.last_fencing_token < EXCLUDED.last_fencing_token;`,
      highLevelDesign: [
        {
          vi: 'Worker xin lease độc quyền theo khóa `(tenant_id, billing_period)` từ kho điều phối tuyến tính (etcd/ZooKeeper/Postgres row).',
          en: 'Workers request an exclusive lease keyed by `(tenant_id, billing_period)` from a linearizable coordination store (etcd/ZooKeeper/Postgres row).',
        },
        {
          vi: 'Kho điều phối cấp lease TTL (vd 30 s) và trả về `fencing_token` tăng đơn điệu (revision etcd hoặc sequence DB).',
          en: 'The coordination store grants a lease TTL (e.g., 30 s) and returns a monotonically increasing `fencing_token` (e.g., etcd revision or DB sequence).',
        },
        {
          vi: 'Worker chạy vòng lặp gia hạn lease nền (mỗi TTL/3 = 10 s) và tự hủy xử lý nếu gia hạn thất bại.',
          en: 'Workers run a background lease-renewal loop (every TTL/3 = 10 s) and abort locally if renewal fails.',
        },
        {
          vi: 'Mọi thao tác ghi vào DB hóa đơn đều đính kèm `fencing_token`; DB tự động từ chối bất kỳ write nào mang token nhỏ hơn hoặc bằng token cao nhất đã áp dụng.',
          en: 'Every write to the invoice database carries `fencing_token`; the database atomically rejects any write with a token less than or equal to the highest token already applied.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Redis `SET key owner NX PX 30000` không đủ an toàn cho khóa đúng đắn (correctness lock)?',
            en: 'Why does Redis `SET key owner NX PX 30000` fall short for correctness locks?',
          },
          answer: {
            vi: 'Thứ nhất, nhân bản bất đồng bộ leader-follower của Redis có thể làm mất khóa vừa cấp khi failover, khiến hai client cùng tưởng mình giữ khóa. Thứ hai, ngay cả với Redlock, một đợt GC pause trên Client 1 dài hơn 30 s khiến Client 2 lấy khóa mới trong khi Client 1 tỉnh dậy ghi đè dữ liệu. Chỉ có fencing token tăng đơn điệu được storage kiểm tra mới chặn được ghi sai.',
            en: 'First, asynchronous leader-follower replication in Redis can lose a freshly acquired lock on failover, granting two clients the same lock simultaneously. Second, even with Redlock, a stop-the-world GC pause on Client 1 longer than 30 s lets Client 2 acquire the lock while Client 1 wakes up believing it still holds ownership. Only a monotonic fencing token validated by the target storage prevents silent corruption.',
          },
        },
        {
          question: {
            vi: 'Efficiency lock vs correctness lock — khi nào dùng Redis thuần vẫn ổn?',
            en: 'Efficiency locks vs correctness locks — when is plain Redis actually fine?',
          },
          answer: {
            vi: 'Nếu khóa chỉ nhằm tránh chạy trùng công việc vô hại để tiết kiệm CPU (vd làm ấm cache hoặc gửi digest đã có dedup ở downstream), Redis `SET NX PX` kèm Lua compare-and-delete là rất nhanh và hợp lý. Dành etcd/ZooKeeper + fencing token cho thao tác nhạy cảm về dữ liệu/tiền bạc.',
            en: 'If a lock only prevents wasting compute (e.g., avoiding two workers generating the same harmless cache warm-up or email digest that is already deduplicated downstream), Redis `SET NX PX` + Lua compare-and-delete is fast, simple, and completely appropriate. Reserve etcd/ZooKeeper + fencing tokens for safety-critical mutations.',
          },
        },
      ],
      buildingBlocks: ['bb-coordination', 'bb-sql-db', 'bb-cache-redis'],
      hint: {
        vi: 'Tách bạch hai nhiệm vụ: lease TTL đảm bảo liveness (worker chết không treo mãi); fencing token ở tầng storage đảm bảo safety (worker ngủ đông không ghi đè được dữ liệu mới).',
        en: 'Separate the two jobs: TTL leases guarantee liveness (dead workers do not hang forever); storage-validated fencing tokens guarantee safety (paused workers cannot overwrite new ones).',
      },
      edgeCases: [
        {
          vi: 'Client 1 vô tình xóa nhầm khóa của Client 2 sau khi lease hết hạn (luôn compare-and-delete bằng `owner_id`).',
          en: 'Client 1 releasing Client 2’s lock after expiry (always compare-and-delete by `owner_id` token).',
        },
        {
          vi: 'Đồng hồ tường (NTP) nhảy bất ngờ gây hết hạn lease sớm (dùng monotonic clock khi kiểm tra thời lượng lease).',
          en: 'NTP wall-clock jumps causing premature lease expiry (use monotonic clocks on lease checks).',
        },
        {
          vi: 'Split-brain khiến worker mất kết nối tới lock service nhưng vẫn ghi được vào DB.',
          en: 'Split-brain network partition isolating a worker from the coordination store while still able to reach the DB.',
        },
        {
          vi: 'Job chạy quá lâu vượt TTL trong khi luồng gia hạn cũng bị kẹt cùng GC pause.',
          en: 'Long job execution exceeding TTL when renewal thread is blocked by the same GC pause.',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w9-2pc-vs-saga',
      day: 2,
      title: '2PC vs Saga (orchestration vs choreography)',
      difficulty: 'Medium',
      pattern: 'Saga Orchestration + Compensating Actions',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://microservices.io/patterns/data/saga.html',
      referenceSource: 'Microservices.io — Saga Pattern',
      prompt: {
        vi: 'Thiết kế giao dịch đặt vé đi qua ba microservice có database riêng (Order, Flight Inventory và Payment); giải thích vì sao loại bỏ 2PC để chọn Saga, và cân nhắc giữa orchestration với choreography.',
        en: 'Design a cross-service booking transaction spanning three microservice-owned databases (Order, Flight Inventory, and Payment) and justify why you reject 2PC in favor of a Saga, choosing between orchestration and choreography.',
      },
      functionalRequirements: [
        {
          vi: 'Điều phối chuỗi Reserve Seat → Charge Payment → Confirm Order xuyên suốt các database độc lập.',
          en: 'Coordinate Reserve Seat -> Charge Payment -> Confirm Order across independent databases.',
        },
        {
          vi: 'Tự động nhả ghế đã giữ và đánh dấu đơn FAILED nếu thanh toán bị từ chối.',
          en: 'Automatically release the reserved seat and mark the order FAILED if payment is declined.',
        },
        {
          vi: 'Cho phép đội vận hành tra cứu chính xác bước hiện tại và trạng thái khôi phục của đơn bị kẹt.',
          en: 'Allow operators to inspect the exact step and recovery status of any stuck booking.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không giữ DB lock liên service trong lúc chờ API thanh toán ngoài.',
          en: 'No cross-service DB locks held during external payment provider calls.',
        },
        {
          vi: 'Đạt eventual consistency trong < 5 s ở luồng chuẩn và tự retry bước bù trừ (compensation).',
          en: 'Eventual consistency within < 5 s for normal bookings and automatic compensation retries.',
        },
        {
          vi: 'Mọi bước thực thi và bước bù trừ đều idempotent khi message bị giao lặp.',
          en: 'Every step and compensating action is idempotent across message redeliveries.',
        },
      ],
      estimation: {
        vi: '1M lượt đặt vé/ngày (~12/s TB, ~120/s đỉnh). Mỗi đơn phát sinh ~4–6 command/event nội bộ → ~720 msg/s đỉnh qua Kafka/queue. Bảng trạng thái Saga: 1M dòng/ngày × 500 B ≈ 500 MB/ngày (~180 GB/năm chưa nén, dễ archive sau 90 ngày).',
        en: '1M bookings/day (~12 bookings/s avg, ~120 bookings/s peak). Each booking emits ~4–6 internal commands/events -> ~720 msg/s peak through Kafka/queues. Saga state table: 1M rows/day * 500 B ≈ 500 MB/day (~180 GB/year uncompressed, easily managed with archival after 90 days).',
      },
      coreEntities: [
        'saga_instances(saga_id, booking_id, current_step, status, payload, updated_at)',
        'saga_step_logs(saga_id, step_name, idempotency_key, outcome, error_code)',
        'bookings(booking_id, status: PENDING | CONFIRMED | CANCELLED)',
      ],
      apiSketch: `-- Orchestrator state machine transitions
PENDING -> SEAT_RESERVED -> PAYMENT_CHARGED -> CONFIRMED (retryable: send_ticket)
                         \\-> PAYMENT_FAILED -> RELEASING_SEAT -> CANCELLED

// Command event published via transactional outbox
{
  "sagaId": "sg-901",
  "step": "RELEASE_SEAT",
  "idempotencyKey": "sg-901:release-seat",
  "flightId": "VN210",
  "seatNo": "14A"
}`,
      highLevelDesign: [
        {
          vi: 'Chọn **Orchestration Saga** lưu state machine bền vững trong DB (hoặc workflow engine như Temporal) để toàn bộ luồng chuyển trạng thái nằm tại một nơi dễ quan sát.',
          en: 'Choose an **Orchestration Saga** backed by a persistent state table (or workflow engine like Temporal) so all transitions live in one inspectable state machine.',
        },
        {
          vi: 'Ghi thay đổi DB cục bộ và command bước tiếp theo nguyên tử bằng **Transactional Outbox** để tránh lỗi dual-write.',
          en: 'Write each local DB change and outgoing step command atomically using the Transactional Outbox pattern to avoid dual-write bugs.',
        },
        {
          vi: 'Phân loại các bước: `ReserveSeat` (compensatable — hoàn tác được), `ChargePayment` (pivot — điểm không quay đầu) và `SendTicketEmail` (retryable — luôn phải xong).',
          en: 'Classify steps: `ReserveSeat` (compensatable), `ChargePayment` (pivot step — point of no return), and `SendTicketEmail` (retryable until done).',
        },
        {
          vi: 'Khi thanh toán thất bại, orchestrator gửi lệnh `ReleaseSeat` (compensating action) kèm retry + DLQ cho đến khi ghế về lại `AVAILABLE`.',
          en: 'On payment decline, the orchestrator dispatches `ReleaseSeat` (compensating action) with retries + DLQ until the seat returns to `AVAILABLE`.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Two-Phase Commit (2PC) kém phù hợp với kiến trúc microservices?',
            en: 'Why is Two-Phase Commit (2PC) a poor fit across microservices?',
          },
          answer: {
            vi: '2PC là giao thức blocking: trong pha Prepare, mọi database giữ lock dòng và chờ lệnh Commit/Abort từ coordinator. Nếu coordinator sập hoặc mạng lag (nhất là dính PSP bên ngoài), các participant bị kẹt khóa vô thời hạn, phá vỡ availability và tạo ràng buộc cứng giữa các service. 2PC chỉ thực sự hợp trong 1 cụm NewSQL nội bộ (như Spanner).',
            en: '2PC is a blocking protocol: during the Prepare phase every database holds row locks and waits for the coordinator’s Commit/Abort decision. If the coordinator crashes or network latency spikes (especially with an external PSP), participants stay locked indefinitely, killing availability and creating tight coupling across service boundaries. It remains useful inside a single sharded NewSQL DB (like Spanner), rarely across HTTP microservices.',
          },
        },
        {
          question: {
            vi: 'Orchestration vs Choreography — điều gì xảy ra nếu bổ sung thêm Hotel và Car Rental?',
            en: 'Orchestration vs Choreography — what changes if you add Hotel and Car Rental?',
          },
          answer: {
            vi: 'Với 2–3 bước, Choreography (tự phát event lắng nghe nhau) giúp decoupling gọn gàng. Lên 5+ service có rẽ nhánh bù trừ phức tạp, Choreography dễ biến thành mạng nhện event ngầm khó lần dấu. Orchestration gom đồ thị quy trình về một chỗ, lộ rõ trạng thái chết và tránh vòng lặp phụ thuộc.',
            en: 'With 2–3 steps, Choreography (services emitting events directly) keeps services decoupled. At 5+ services with branching compensation rules, Choreography turns into implicit spaghetti where nobody can trace which event triggers what without reading every repo. Orchestration centralizes the workflow graph, makes dead-end states obvious, and prevents cyclic event dependencies.',
          },
        },
        {
          question: {
            vi: 'Làm sao xử lý việc Saga thiếu tính Isolation (đọc nhầm trạng thái trung gian)?',
            en: 'How do you handle the lack of Isolation (dirty reads) in a Saga?',
          },
          answer: {
            vi: 'Dùng các biện pháp ngữ nghĩa (semantic countermeasures): luôn có trạng thái trung gian `PENDING` / `RESERVED` thay vì nhảy thẳng `CONFIRMED`, gắn version/lock flag để saga khác không đặt trùng ghế, và chạy job đối soát định kỳ cho các saga kẹt quá ngưỡng thời gian.',
            en: 'Use semantic countermeasures: expose explicit intermediate states (`PENDING` / `RESERVED`) instead of flipping directly to `CONFIRMED`, attach a version/lock flag so concurrent sagas cannot double-book the same seat, and run periodic reconciliation sweeps for sagas stuck in `PENDING` beyond a threshold.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-message-queue', 'bb-event-stream'],
      hint: {
        vi: 'Luôn phân loại rõ 3 nhóm bước trong Saga (Compensatable, Pivot, Retryable) và ghép mỗi bước với Transactional Outbox + Idempotency Key.',
        en: 'Always classify Saga steps as Compensatable, Pivot, or Retryable, and pair every step with a transactional outbox + idempotency key.',
      },
      edgeCases: [
        {
          vi: 'Bước bù trừ (`ReleaseSeat`) bị lỗi mạng tạm thời và phải retry an toàn qua DLQ.',
          en: 'Compensating action (`ReleaseSeat`) fails transiently and must be retried safely via DLQ.',
        },
        {
          vi: 'Phản hồi đến trễ (out-of-order) sau khi bước đó đã timeout và bị hoàn tác.',
          en: 'Out-of-order reply arriving after a step already timed out and compensated.',
        },
        {
          vi: 'Orchestrator crash ngay giữa lúc commit state cục bộ và gửi command kế tiếp (giải quyết bằng outbox).',
          en: 'Crash of the orchestrator right between committing local state and publishing the next command (solved via outbox).',
        },
        {
          vi: 'Hai saga đồng thời cố giữ cùng một ghế khi cả hai cùng thấy trạng thái `PENDING`.',
          en: 'Two concurrent sagas trying to reserve the same seat while both observe `PENDING`.',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w9-idempotent-payments',
      day: 3,
      title: 'Idempotent, exactly-once-effect payments',
      difficulty: 'Medium',
      pattern: 'Idempotency Key + Double-Entry Ledger',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://stripe.com/blog/idempotency',
      referenceSource: 'Stripe Engineering — Designing robust APIs with idempotency',
      prompt: {
        vi: 'Thiết kế endpoint thu tiền (`POST /v1/charges`) đảm bảo khách hàng chỉ bị trừ tiền đúng một lần ngay cả khi client retry, load balancer failover, webhook lặp hoặc cổng thanh toán (PSP) bị timeout.',
        en: 'Design a charge API endpoint (`POST /v1/charges`) that guarantees a customer is charged exactly once even under client retries, load-balancer failovers, duplicate webhooks, and PSP timeouts.',
      },
      functionalRequirements: [
        {
          vi: 'Chấp nhận header `Idempotency-Key` do client sinh ra trên mọi request tạo giao dịch.',
          en: 'Accept client-supplied `Idempotency-Key` headers on every mutating charge request.',
        },
        {
          vi: 'Trả về y hệt response gốc (status code + body) khi gửi lại một key đã hoàn tất.',
          en: 'Return the identical original response (status + body) when a completed key is replayed.',
        },
        {
          vi: 'Từ chối (422) nếu client tái sử dụng key cũ nhưng lại đổi nội dung payload (vd đổi số tiền).',
          en: 'Reject key reuse with a mismatched request body (e.g., different amount or currency) with 422.',
        },
        {
          vi: 'Ghi bút toán sổ cái kép (double-entry ledger) bất biến cho mọi khoản thu và hoàn tiền đã chốt.',
          en: 'Record immutable double-entry ledger entries for every settled charge and refund.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tuyệt đối không trừ tiền hai lần (exactly-once financial effect).',
          en: 'Zero double-charges (strict exactly-once financial effect).',
        },
        {
          vi: 'Lưu giữ idempotency key tối thiểu 24–72 giờ để phục vụ retry an toàn.',
          en: 'Idempotency keys retained for at least 24–72 hours for safe retries.',
        },
        {
          vi: 'Đảm bảo strong ACID consistency bên trong database sổ cái nội bộ.',
          en: 'Strong ACID consistency inside the internal ledger database.',
        },
      ],
      estimation: {
        vi: '5M giao dịch/ngày (~58 QPS TB, ~600 QPS đỉnh). Bản ghi idempotency ~1 KB → 5M × 1 KB = 5 GB/ngày (~15 GB cửa sổ TTL 72 giờ trong Postgres partition hoặc KV nhanh). Sổ cái kép ghi 2 dòng/giao dịch = 10M dòng/ngày (~200 B/dòng = 2 GB/ngày, ~730 GB/năm).',
        en: '5M charges/day (~58 QPS avg, ~600 QPS peak). Idempotency record ≈ 1 KB -> 5M * 1 KB = 5 GB/day (~15 GB rolling 72h TTL window in Postgres partition or fast KV). Double-entry ledger inserts 2 rows/charge = 10M rows/day (~200 B/row = 2 GB/day, ~730 GB/year).',
      },
      coreEntities: [
        'idempotency_keys(key, merchant_id, request_hash, status, response_code, response_body, created_at)',
        'payments(id, merchant_id, amount_cents, currency, status, psp_ref)',
        'ledger_entries(entry_id, tx_id, account_id, debit_cents, credit_cents, created_at)',
      ],
      apiSketch: `POST /v1/charges
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
{ "amountCents": 4500, "currency": "USD", "customerId": "cus_123" }

-> First call : inserts key(status='STARTED', hash=sha256(body)), charges PSP, saves 200
-> Retry same : sees key(status='SUCCEEDED', hash matches) -> returns cached 200
-> Retry diff : sees key(hash mismatch) -> returns 422 Unprocessable Entity
-> Concurrent : sees key(status='STARTED') -> returns 409 Conflict (retry shortly)`,
      highLevelDesign: [
        {
          vi: 'Trong một transaction DB, chèn nguyên tử `(merchant_id, idempotency_key)` với `status = STARTED` và `sha256(body)` trước khi thực hiện bất kỳ tác động ngoài nào.',
          en: 'Inside a DB transaction, atomically insert `(merchant_id, idempotency_key)` with `status = STARTED` and `sha256(body)` before doing any external side effects.',
        },
        {
          vi: 'Chuyển tiếp chính token idempotency đó xuống PSP bên ngoài để nếu timeout mạng phải retry thì PSP cũng không trừ thẻ lần hai.',
          en: 'Forward the same deterministic idempotency token downstream to the external PSP so a network timeout retry never charges the card twice on the PSP side.',
        },
        {
          vi: 'Khi PSP phản hồi (hoặc xác nhận qua webhook), cập nhật trạng thái thanh toán, chèn cặp bút toán debit/credit vào sổ cái kép và lưu response cuối cùng vào bản ghi idempotency trong cùng một transaction.',
          en: 'When the PSP responds (or confirms via webhook), atomically update payment status, append paired debit/credit rows to the double-entry ledger, and persist the final HTTP response on the idempotency row.',
        },
        {
          vi: 'Chạy job đối soát (reconciliation) hằng đêm so khớp sổ cái nội bộ với file quyết toán của PSP để bắt mọi sai lệch âm thầm.',
          en: 'Run a nightly reconciliation job comparing internal ledger totals against PSP settlement files to catch any silent drift.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Chuyện gì xảy ra nếu app server crash ngay sau khi PSP đã trừ tiền nhưng trước khi DB nội bộ kịp commit?',
            en: 'What happens if the app server crashes right after the PSP charges the card but before our DB commits?',
          },
          answer: {
            vi: 'Vì bản ghi idempotency vẫn kẹt ở `STARTED` (hoặc `UNKNOWN`) và ta đã lưu `psp_idempotency_key` gửi đi, lần retry sau hoặc worker nền sẽ gọi API GET kiểm tra trạng thái thực tế phía PSP (tuyệt đối không gửi lệnh trừ mới mù quáng) rồi chốt payment + ledger gọn gàng.',
            en: 'Because the idempotency row remains in `STARTED` (or `UNKNOWN`) and we persisted the outbound `psp_idempotency_key`, either the client’s retry or a background sweeper queries the PSP’s GET status endpoint (never re-submitting blindly) and finalizes the local payment + ledger rows cleanly.',
          },
        },
        {
          question: {
            vi: 'Tại sao dùng sổ cái kép append-only thay vì `UPDATE wallets SET balance = balance + X`?',
            en: 'Why use an append-only double-entry ledger instead of `UPDATE wallets SET balance = balance + X`?',
          },
          answer: {
            vi: 'Ghi đè trực tiếp cột số dư sẽ xóa sạch dấu vết lịch sử và rất khó truy tìm bug. Sổ cái kép ghi các bút toán bất biến có tổng bằng 0 (`SUM(debits) == SUM(credits)`), giúp kiểm toán từng xu và sửa sai bằng bút toán đảo (reversal) thay vì sửa dữ liệu quá khứ.',
            en: 'In-place balance overwrites destroy audit history and hide bugs. A double-entry ledger appends paired immutable entries whose sum equals zero (`SUM(debits) == SUM(credits)`), letting auditors trace every cent and fix errors via reversing entries instead of mutating history.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-api-gateway', 'bb-message-queue'],
      hint: {
        vi: 'Nhớ quy tắc vàng của thanh toán: client tự sinh Idempotency-Key TRƯỚC khi gửi, server khóa key bằng unique constraint TRƯỚC khi gọi PSP, và batch reconciliation chốt sổ sự thật cuối ngày.',
        en: 'Remember the golden rule of payments: client generates the Idempotency-Key BEFORE sending, server claims it with a unique DB constraint BEFORE calling the PSP, and a reconciliation batch verifies the truth.',
      },
      edgeCases: [
        {
          vi: 'Hai request giống hệt nhau chạm hai server stateless cùng một mili-giây (unique index DB chọn người thắng).',
          en: 'Concurrent identical requests arriving at two stateless servers at the exact same millisecond (unique DB index resolves winner).',
        },
        {
          vi: 'Client vô tình tái sử dụng cùng key nhưng thay đổi số tiền (trả ngay 422).',
          en: 'Client accidentally reusing the same key with a different charge amount (return 422).',
        },
        {
          vi: 'Webhook PSP đến lặp hoặc sai thứ tự (dedup theo `event_id` và chỉ cho chuyển trạng thái tiến một chiều).',
          en: 'Duplicate or out-of-order PSP webhooks (deduplicate by `event_id` and guard state transitions monotonically).',
        },
        {
          vi: 'Lỗi thiết kế tự sinh idempotency key ở server (mỗi lần client retry lại tạo key mới!).',
          en: 'Server-side generated idempotency keys (bug: creates a new key on every client retry).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w9-inventory-holds-ttl',
      day: 4,
      title: 'Inventory holds with TTL',
      difficulty: 'Medium',
      pattern: 'Two-Phase Reservation (AVAILABLE → HELD → SOLD) + Lazy Expiry',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      referenceSource: 'PostgreSQL Docs — Locking & Concurrency',
      prompt: {
        vi: 'Thiết kế phân hệ giữ chỗ tồn kho (reservation hold) cho nền tảng hàng không hoặc bán vé, nơi khách giữ ghế trong 10 phút lúc checkout và các lượt giữ bị bỏ dở tự động quay về kho trống.',
        en: 'Design a reservation hold subsystem for an airline or event platform where customers hold a seat/item for 10 minutes during checkout and abandoned holds automatically return to available stock.',
      },
      functionalRequirements: [
        {
          vi: 'Giữ tạm thời một hoặc nhiều ghế/sản phẩm trong 10 phút một cách nguyên tử.',
          en: 'Create a temporary 10-minute hold on one or more seats/items atomically.',
        },
        {
          vi: 'Chuyển lượt giữ đang còn hiệu lực sang đã bán (confirmed) khi thanh toán thành công.',
          en: 'Convert an active hold to a confirmed sale when payment succeeds.',
        },
        {
          vi: 'Nhả ghế ngay lập tức khi người dùng hủy hoặc tự động giải phóng sau khi hết hạn TTL.',
          en: 'Release holds immediately on user cancellation or automatically after TTL expiry.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không cấp trùng cùng một ghế kể cả ngay tại ranh giới hết hạn.',
          en: 'Zero double-allocation of the same seat even right at the expiration boundary.',
        },
        {
          vi: 'Ghế hết hạn phải hiển thị và đặt lại được trong vòng vài giây.',
          en: 'Expired seats become visible and bookable again within seconds.',
        },
        {
          vi: 'Đọc sơ đồ ghế khả dụng cao, không bị kẹt bởi thao tác ghi checkout.',
          en: 'High availability on browsing read path without stalling on checkout writes.',
        },
      ],
      estimation: {
        vi: 'Đợt mở bán lớn: 20.000 ghế, 100k người xem đồng thời tạo ~5.000 lượt giữ/s đỉnh và ~50k lượt đọc sơ đồ/s. Tập dữ liệu nóng 20k ghế × 256 B ≈ 5 MB — nằm gọn trong RAM trong khi Postgres giữ vai trò nguồn sự thật (source of truth).',
        en: 'Major drop: 20,000 seats, 100k concurrent shoppers generating ~5,000 hold attempts/sec peak and ~50k availability reads/sec. Storing hold records in Postgres/Redis: 20k seats * 256 B ≈ 5 MB hot working set — easily fits in RAM while Postgres remains source of truth.',
      },
      coreEntities: [
        'seats(seat_id, event_id, status: AVAILABLE | HELD | SOLD, hold_id, hold_expires_at, version)',
        'holds(hold_id, user_id, seat_ids, expires_at, status: ACTIVE | RELEASED | CONVERTED)',
      ],
      apiSketch: `POST /v1/holds
{ "eventId": "ev-77", "seatIds": ["A12", "A13"], "userId": "u-9" }
-> 201 { "holdId": "h-42", "expiresAt": "2027-03-15T10:10:00Z" }

-- Atomic multi-seat hold SQL (all-or-nothing)
UPDATE seats
SET status = 'HELD', hold_id = $1, hold_expires_at = NOW() + INTERVAL '10 minutes'
WHERE event_id = $2 AND seat_id = ANY($3::text[])
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND hold_expires_at < NOW()));
-- Verify updated row count == len(seatIds); else ROLLBACK!`,
      highLevelDesign: [
        {
          vi: 'Mô hình hóa ghế thành state machine 3 trạng thái chặt chẽ (`AVAILABLE → HELD → SOLD`) với `hold_expires_at` tính bằng đồng hồ server.',
          en: 'Model seat inventory as a strict 3-state machine (`AVAILABLE → HELD → SOLD`) with `hold_expires_at` enforced on the server clock.',
        },
        {
          vi: 'Thực hiện giữ nhiều ghế trong 1 transaction bằng atomic conditional UPDATE (sort theo `seat_id`) để tránh giữ nửa vời và deadlock.',
          en: 'Execute multi-seat holds inside one transaction using atomic conditional UPDATE sorted by `seat_id` to prevent partial holds and deadlocks.',
        },
        {
          vi: 'Kết hợp **lazy expiry** (coi `status = HELD AND hold_expires_at < NOW()` là còn trống ngay trong câu SQL) với worker dọn rác nền để mở lại ghế và đồng bộ cache.',
          en: 'Combine **lazy expiry** (treating `status = HELD AND hold_expires_at < NOW()` as available in queries) with an async background sweeper (or Redis keyspace/delay queue) that resets stale rows and updates read caches.',
        },
        {
          vi: 'Cộng thêm khoảng ân hạn 30 giây phía server trước khi hủy cứng để thanh toán bấm ở giây `0:01` vẫn kịp hoàn tất.',
          en: 'Add a 30-second server grace window before hard-releasing holds so a payment submitted at countdown `0:01` can finish safely.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Redis TTL vs PostgreSQL `hold_expires_at` — nên đặt nguồn sự thật ở đâu?',
            en: 'Redis TTL vs PostgreSQL `hold_expires_at` — where should the source of truth live?',
          },
          answer: {
            vi: 'Redis `SET NX EX 600` cực nhanh để hấp thụ spike flash sale và chặn click trùng ngay ở biên. Tuy nhiên keyspace notification của Redis chỉ là best-effort và failover bất đồng bộ có thể làm rơi lock. Hãy giữ unique constraint / conditional `hold_expires_at` ở PostgreSQL làm nguồn sự thật cuối cùng khi xác nhận mua.',
            en: 'Redis `SET NX EX 600` is blazing fast for absorbing huge flash-sale bursts and rejecting duplicate clicks at the edge. However, Redis keyspace notifications are best-effort (at-most-once) and async failover can drop locks. Keep PostgreSQL’s unique constraint / conditional `hold_expires_at` as the authoritative source of truth on final checkout conversion.',
          },
        },
        {
          question: {
            vi: 'Nếu người dùng bấm thanh toán lúc 9:59 nhưng webhook báo thành công lúc 10:05 (sau khi hold đã hết hạn) thì sao?',
            en: 'What happens if a user pays at 9:59 and the payment webhook arrives at 10:05 after the hold expired?',
          },
          answer: {
            vi: 'Kiểm tra trạng thái ghế trong transaction xác nhận: nếu ghế vẫn `AVAILABLE` (chưa ai mua), giữ lại và chuyển `SOLD`. Nếu người khác đã mua mất, tự động kích hoạt bước Saga hoàn tiền và thông báo ngay cho khách thay vì bán lố.',
            en: 'Check seat state inside the confirmation transaction: if the seat is still `AVAILABLE` (nobody grabbed it), re-acquire and mark `SOLD`. If another buyer already bought it, trigger an automatic refund Saga step and notify the customer immediately rather than overselling.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-cache-redis', 'bb-message-queue'],
      hint: {
        vi: 'Đừng chỉ phụ thuộc vào cron job quét dọn để hết hạn hold — hãy thêm điều kiện lazy expiry thẳng vào WHERE của câu SELECT/UPDATE để ghế hết hạn mở lại tức thì.',
        en: 'Never rely solely on a cron sweeper to expire holds — add lazy expiry checks directly into your SELECT/UPDATE WHERE clause so expired items unlock instantaneously.',
      },
      edgeCases: [
        {
          vi: 'Giữ nhiều ghế thất bại một phần (chọn A12 & A13 nhưng A13 đã mất → bắt buộc rollback cả A12).',
          en: 'Partial multi-seat hold (user requests A12 & A13, A13 taken -> must roll back A12 atomically).',
        },
        {
          vi: 'Bot liên tục tạo và bỏ dở hold để ghim hàng (giới hạn số hold/user + xác thực tài khoản/CAPTCHA).',
          en: 'Bot hoarding inventory by endlessly creating and abandoning holds (cap holds per user + require auth/CAPTCHA).',
        },
        {
          vi: 'Lệch đồng hồ giữa app server và DB (luôn tính `hold_expires_at` bằng `NOW()` của DB).',
          en: 'Clock skew between app servers and DB (always compute `hold_expires_at` using DB `NOW()`).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w9-online-auction',
      day: 5,
      title: 'Design an Online Auction (bid contention)',
      difficulty: 'Hard',
      pattern: 'Partitioned Serial Bid Validation + Real-Time Fan-Out',
      exerciseType: 'drill',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview — System Design Breakdowns',
      prompt: {
        vi: 'Thiết kế nền tảng đấu giá trực tuyến thời gian thực (kiểu eBay/StockX) chịu được bão đặt giá (sniping burst) ở 10 giây cuối, đảm bảo thứ tự bid chặt chẽ, gia hạn chống sniping và cập nhật giá bị vượt (outbid) trực tiếp.',
        en: 'Design a real-time online auction platform (eBay/StockX-style) handling sniping bursts in the final 10 seconds of popular auctions with strict bid ordering, anti-sniping extensions, and live outbid updates.',
      },
      functionalRequirements: [
        {
          vi: 'Đặt giá trên phiên đấu giá đang mở; từ chối bid không lớn hơn hẳn `current_price + min_increment`.',
          en: 'Place a bid on an active auction; reject bids that are not strictly higher than `current_price + min_increment`.',
        },
        {
          vi: 'Hỗ trợ đặt giá tự động (proxy bid) tới mức trần bí mật của người dùng.',
          en: 'Support proxy (auto) bidding up to a user’s hidden maximum bid.',
        },
        {
          vi: 'Đẩy giá cao nhất mới theo thời gian thực tới hàng nghìn người đang xem.',
          en: 'Push live highest-bid updates to thousands of viewers watching an auction.',
        },
        {
          vi: 'Đóng phiên chính xác tại `end_time` (có tùy chọn gia hạn mềm nếu có bid giây cuối) và báo người thắng.',
          en: 'Close auctions deterministically at `end_time` (with optional soft-close extension for last-second bids) and notify the winner.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Strong consistency và thứ tự toàn phần chặt chẽ cho mọi bid được chấp nhận trên từng `auction_id`.',
          en: 'Strong consistency and strict total ordering of accepted bids per `auction_id`.',
        },
        {
          vi: 'Độ trễ đặt giá p99 < 200 ms ngay cả trong 10 giây cuối.',
          en: 'Low latency bid placement p99 < 200 ms even during final-second sniping spikes.',
        },
        {
          vi: 'Mở rộng đọc/phát sóng cho 50k người xem đồng thời trên một phiên viral.',
          en: 'Read/broadcast scalability for 50k concurrent watchers on a single viral auction.',
        },
      ],
      estimation: {
        vi: '10M phiên đang mở; phiên viral thu hút 50.000 người xem và 2.000 bid/s trong 10 giây cuối. Toàn hệ thống: ~5.000 bid writes/s đỉnh, ~200k view reads/s. Phát sóng 2 bản tin giá/s × 50k người xem = 100k WebSocket frames/s (~10 WS gateway pod tải thoải mái).',
        en: '10M active auctions; peak viral auction attracts 50,000 watchers and 2,000 bid attempts/sec in its final 10 seconds. Total platform: ~5,000 bid writes/s peak, ~200k view reads/s. Broadcasting 2 bid updates/s * 50k watchers = 100k outbound WebSocket frames/s (easily served by ~10 WS gateway pods).',
      },
      coreEntities: [
        'auctions(auction_id, seller_id, current_price, winner_id, end_time, version, status)',
        'bids(bid_id, auction_id, bidder_id, amount_cents, accepted, created_at)',
        'proxy_bids(auction_id, bidder_id, max_amount_cents)',
      ],
      apiSketch: `POST /v1/auctions/{auctionId}/bids
Idempotency-Key: uuid
{ "maxAmountCents": 150000 }
-> 200 { "accepted": true, "currentPriceCents": 125000, "isWinning": true, "endTime": "..." }
-> 409 { "accepted": false, "reason": "OUTBID", "currentPriceCents": 155000 }

WSS /v1/auctions/{auctionId}/stream
<- { "type": "BID_UPDATED", "currentPriceCents": 125000, "endTime": "...", "seq": 842 }`,
      highLevelDesign: [
        {
          vi: 'Phân vùng (partition) các bid đi vào theo `auction_id` (qua key Kafka hoặc shard DB lock nóng) để mọi bid của một món đồ được kiểm tra tuần tự hoàn toàn, không bị bão retry OCC.',
          en: 'Partition incoming bids by `auction_id` (via Kafka single-partition key or DB row-locked hot shard) so every bid for one item is validated strictly in sequence without OCC retry storms.',
        },
        {
          vi: 'Trong bộ kiểm tra bid, thực thi nguyên tử kiểm tra `status = ACTIVE`, `server_now < end_time` và tính giá mới dựa trên các proxy bid đang lưu.',
          en: 'Inside the bid validator, atomically enforce `status = ACTIVE`, `server_now < end_time`, and compute the new clearing price considering stored proxy max bids.',
        },
        {
          vi: 'Ghi nối tiếp bất biến mọi bid hợp lệ vào bảng `bids` và phát event `BID_UPDATED` (kèm `seq` tăng đơn điệu) sang Redis Pub/Sub / event bus.',
          en: 'Append every accepted bid immutably to the `bids` table and publish a `BID_UPDATED` event (with monotonic `seq`) to Redis Pub/Sub / event bus.',
        },
        {
          vi: 'Fan-out cập nhật tới các WebSocket gateway đang theo dõi `auction_id`, có throttle (vd tối đa 2–5 lần đẩy UI/s) trên phiên quá nóng.',
          en: 'Fan out updates to connected WebSocket gateways watching that `auction_id`, throttling bursts (e.g., max 2–5 UI pushes/sec) on viral items.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Làm sao chịu nổi bão sniping 2.000 bids/s trên duy nhất một phiên đấu giá mà không giết Postgres?',
            en: 'How do you handle a 2,000 bids/sec sniping storm on a single auction without killing Postgres?',
          },
          answer: {
            vi: 'Phương án A: Đưa actor/consumer Kafka được phân vùng theo `auction_id` đứng trước Postgres để xử lý tuần tự trong RAM rồi batch ghi không tốn lock contention. Phương án B: Dùng Redis Lua script làm chốt gác nguyên tử loại ngay các bid thấp hơn `current_price` trước khi chạm tới Postgres.',
            en: 'Option A: Put an auction-partitioned actor/Kafka consumer in front of Postgres so a single worker processes bids sequentially in memory/batch with zero lock contention. Option B: Use Redis Lua script as a fast atomic gatekeeper to reject bids clearly below `current_price` immediately before writing winners to Postgres.',
          },
        },
        {
          question: {
            vi: 'Làm sao chốt phiên công bằng đúng `end_time` mà không bị race condition?',
            en: 'How do you settle an auction fairly at `end_time` with zero race conditions?',
          },
          answer: {
            vi: 'Không bao giờ tin timestamp từ client. Bộ xử lý bid dùng duy nhất giờ server (hoặc Kafka offset). Scheduler đóng phiên gửi lệnh `CLOSE_AUCTION` vào ĐÚNG cùng partition/lock của `auction_id`; khi xử lý xong sẽ chuyển sang `ENDED` và phát event kích hoạt Payment Saga cho người thắng.',
            en: 'Never trust client timestamps. The bid processor uses a single authoritative server timestamp (or Kafka offset). A closing scheduler sends a `CLOSE_AUCTION` marker into the exact same `auction_id` partition/lock; once processed, the auction transitions to `ENDED` and emits the winner event to start a Payment Saga.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-event-stream', 'bb-realtime-gateway', 'bb-cache-redis'],
      hint: {
        vi: 'Phân vùng chặt theo `auction_id` — không cần thứ tự toàn cục giữa hai món đồ khác nhau, còn xử lý tuần tự theo từng phiên sẽ triệt tiêu deadlock và bão retry.',
        en: 'Partition strictly by `auction_id` — global ordering across different auctions is unnecessary, while per-auction serial validation eliminates deadlocks and retry storms.',
      },
      edgeCases: [
        {
          vi: 'Hai người đặt cùng mức trần proxy bid (phân xử theo timestamp chấp nhận sớm hơn).',
          en: 'Two users submit identical proxy maximum bids (tie breaks in favor of the earlier accepted timestamp).',
        },
        {
          vi: 'Người đang dẫn đầu tự nâng giá (không được tự đẩy giá chốt của chính mình lên cao vô lý).',
          en: 'User bidding against themselves (must not raise clearing price unnecessarily).',
        },
        {
          vi: 'Gia hạn mềm (soft-close): bid trong 60 s cuối kéo dài `end_time` thêm 60 s nhưng có trần số lần tối đa.',
          en: 'Soft-close extension: bid in final 60 s extends `end_time` by 60 s while capping total extensions.',
        },
        {
          vi: 'Mạng trễ làm UI nhận nhầm frame `current_price` cũ (dùng `seq` đơn điệu để bỏ qua bản tin cũ).',
          en: 'Network lag causing a viewer to display a stale `current_price` (use monotonic `seq` to ignore old WS frames).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w9-ticketmaster',
      day: 6,
      title: 'Design Ticketmaster',
      difficulty: 'Hard',
      pattern: 'Virtual Waiting Room + Atomic Hold + Payment Saga',
      exerciseType: 'design',
      timeboxMinutes: 60,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview — System Design Breakdowns',
      prompt: {
        vi: 'Thiết kế nền tảng bán vé sự kiện như Ticketmaster hỗ trợ tìm sự kiện, chọn ghế trên sơ đồ tương tác, giữ ghế tạm thời và chịu được đợt flash sale khi 1.000.000 fan cùng tranh 20.000 ghế sân vận động.',
        en: 'Design an online event ticketing platform like Ticketmaster that supports browsing events, interactive seat selection, temporary seat holds, and flash-sale drops where 1,000,000 fans compete for 20,000 stadium seats.',
      },
      functionalRequirements: [
        {
          vi: 'Tìm kiếm, xem sự kiện, địa điểm và sơ đồ ghế trống gần thời gian thực.',
          en: 'Search and view events, venues, and live seat availability maps.',
        },
        {
          vi: 'Chọn và giữ tạm các ghế cụ thể trong 10 phút lúc thanh toán.',
          en: 'Select and temporarily reserve specific seats for 10 minutes while paying.',
        },
        {
          vi: 'Hoàn tất mua vé nguyên tử và phát hành vé QR có chữ ký xác thực.',
          en: 'Complete ticket purchase atomically and issue a verifiable QR ticket.',
        },
        {
          vi: 'Điều tiết công bằng lưu lượng flash sale tăng vọt bằng phòng chờ ảo (virtual waiting room).',
          en: 'Control extreme flash-sale traffic surges fairly with a virtual waiting room.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Tuyệt đối không bán trùng ghế (strong consistency khi giữ và chốt vé).',
          en: 'Zero double-booking (strong consistency on seat reservation and sale).',
        },
        {
          vi: 'Availability cao & đọc nhanh sơ đồ ghế (chấp nhận eventual consistency ~1–2 s khi duyệt).',
          en: 'High availability & fast reads for browsing/seat-map viewing (eventual consistency of ~1–2 s allowed).',
        },
        {
          vi: 'Hấp thụ 100k+ người dùng đồng loạt bấm mua lúc mở bán mà không gây sập dây chuyền.',
          en: 'Absorb 100k+ concurrent users hitting the buy button at drop time without cascading outages.',
        },
      ],
      estimation: {
        vi: 'Siêu concert: 20.000 ghế, 1.000.000 fan trực chờ tại T=0. Nếu không điều tiết, 1M người refresh mỗi 2 s = 500k QPS. Với Virtual Waiting Room cho vào 500 người/s (mỗi người mua mất ~2–5 phút), số người xem sơ đồ đỉnh giảm còn ~150k và tốc độ ghi giữ ghế ổn định ở ~1.000–2.000 QPS — một Postgres primary gánh gọn.',
        en: 'Mega concert drop: 20,000 seats, 1,000,000 fans waiting at T=0. Without admission control, 1M users refreshing every 2 s = 500k QPS. With a Virtual Waiting Room admitting 500 users/sec (each taking ~2–5 min), active seat-map peak drops to ~150k users, and hold writes stay near ~1,000–2,000 QPS — well within a single Postgres primary for that event.',
      },
      coreEntities: [
        'events(event_id, venue_id, title, on_sale_at, status)',
        'event_seats(event_id, seat_id, section, price_cents, status, hold_id, hold_expires_at)',
        'bookings(booking_id, user_id, event_id, total_cents, status, idempotency_key)',
        'tickets(ticket_id, booking_id, seat_id, qr_signature)',
      ],
      apiSketch: `GET /v1/events/{eventId}/seats?section=A
-> 200 (CDN/Redis cached 1-2s) { "seats": [{ "id": "A-12", "status": "AVAILABLE" }, ...] }

POST /v1/events/{eventId}/holds
Authorization: Bearer <queue-admission-jwt>
Idempotency-Key: uuid
{ "seatIds": ["A-12", "A-13"] }
-> 201 { "holdId": "h-881", "expiresAt": "..." } | 409 SEAT_UNAVAILABLE

POST /v1/bookings/confirm
Idempotency-Key: uuid
{ "holdId": "h-881", "paymentMethodToken": "tok_..." }`,
      highLevelDesign: [
        {
          vi: 'Phục vụ thông tin tĩnh và bố cục sân khấu qua CDN; phục vụ trạng thái ghế khả dụng nhanh từ Redis cache (chấp nhận trễ 1–2 s lúc duyệt xem).',
          en: 'Serve static event details and venue layouts via CDN; serve fast seat-map availability from Redis caches (1–2 s staleness tolerated while browsing).',
        },
        {
          vi: 'Đặt **Virtual Waiting Room** (Redis Sorted Set / hàng đợi FIFO) ở biên cho sự kiện nóng: cấp admission JWT ngắn hạn theo tốc độ DB chịu được.',
          en: 'Place a **Virtual Waiting Room** (Redis sorted set / FIFO token queue) at the edge for popular drops: issue signed short-lived admission JWTs at a controlled rate matching DB capacity.',
        },
        {
          vi: 'Gửi request giữ ghế tới Booking Service trên PostgreSQL dùng atomic conditional UPDATE (`AVAILABLE` hoặc `HELD` đã hết hạn) kèm TTL 10 phút theo giờ server.',
          en: 'Route seat holds to a Booking Service backed by PostgreSQL using atomic conditional UPDATEs (`AVAILABLE` or expired `HELD`) with 10-minute server-side TTLs.',
        },
        {
          vi: 'Thực hiện chốt vé theo **Orchestrated Payment Saga**: kiểm tra hold còn hạn → trừ tiền PSP với idempotency key → đánh dấu `SOLD`, sinh vé QR ký số và phát event gửi email qua outbox.',
          en: 'Run confirmation as an orchestrated **Payment Saga**: verify hold still active -> charge PSP with idempotency key -> atomically mark seats `SOLD`, generate signed QR tickets, and emit email/notification event via outbox.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Virtual Waiting Room quan trọng hơn hẳn việc chỉ thêm Postgres read replica?',
            en: 'Why does the Virtual Waiting Room matter more than just adding more Postgres replicas?',
          },
          answer: {
            vi: 'Read replica chỉ giúp phần đọc duyệt xem, còn giữ ghế là thao tác *ghi* dồn vào cùng 20.000 hàng của một sự kiện. Thêm app server chỉ đổ gấp 100× tranh chấp khóa xuống đúng một primary DB. Admission control biến vách đá thẳng đứng 1M user thành dòng chảy đều đặn để DB xử lý an toàn.',
            en: 'Read replicas help browsing, but seat holds are strictly *writes* against the same 20,000 rows inside one event. Scaling app servers just funnels 100× more concurrent lock contention onto the single primary DB. Admission control turns a 1M-user vertical cliff into a smooth stream that the DB handles reliably.',
          },
        },
        {
          question: {
            vi: 'Làm sao giữ sơ đồ ghế luôn tươi mới mà không giã trực tiếp xuống Postgres?',
            en: 'How do you keep the live seat map fresh without hammering Postgres on every refresh?',
          },
          answer: {
            vi: 'Giữ Redis hash `event:{id}:seats` cập nhật qua CDC/outbox mỗi khi ghế đổi trạng thái và phục vụ `GET /seats` từ Redis hoặc edge cache ngắn (1 s) kèm SSE delta tùy chọn. Coi Postgres duy nhất là người gác cổng khi user thực sự bấm Reserve.',
            en: 'Maintain a per-event Redis hash (`event:{id}:seats`) updated via CDC/outbox events whenever a seat changes state, and serve `GET /seats` from Redis or short-TTL edge cache (1 s) plus optional SSE deltas. Treat Postgres strictly as the gatekeeper when a user actually clicks Reserve.',
          },
        },
        {
          question: {
            vi: 'Làm sao chặn bot phe vé giữ sạch ghế qua các request hold?',
            en: 'How do you stop scalper bots from locking all seats via holds?',
          },
          answer: {
            vi: 'Phòng vệ nhiều lớp: yêu cầu tài khoản/SĐT xác thực mới được xếp hàng, giới hạn số hold và số vé/user/thẻ thanh toán, áp token-bucket rate limit theo IP và account ở API gateway, và bật bot challenge trước khi cấp admission JWT.',
            en: 'Layer protections: require authenticated phone/account verification to join the queue, cap active holds and purchased tickets per user/payment fingerprint, apply per-IP and per-account token-bucket rate limits at the API gateway, and trigger bot challenges before issuing admission tokens.',
          },
        },
      ],
      buildingBlocks: ['bb-cdn', 'bb-api-gateway', 'bb-cache-redis', 'bb-sql-db', 'bb-message-queue'],
      hint: {
        vi: 'Điểm ăn tiền nhất của Ticketmaster là **tách quy mô đọc duyệt xem (CDN/Redis) khỏi điểm nóng ghi (Waiting Room + atomic DB hold TTL)** — đừng bao giờ để 1M người mua đánh thẳng xuống Postgres.',
        en: 'The winning insight for Ticketmaster is **separating browse scale (CDN/Redis) from write contention (Waiting Room + atomic DB hold TTL)** — never expose raw Postgres straight to 1M simultaneous buyers.',
      },
      edgeCases: [
        {
          vi: 'Thanh toán thành công ngay sau khi hold vừa hết hạn (tự hoàn tiền hoặc giữ lại nếu ghế vẫn trống).',
          en: 'Payment succeeds after hold TTL just expired (auto-refund or re-reserve if still available).',
        },
        {
          vi: 'Người dùng lỡ F5 mất tab làm rớt vị trí hàng chờ (gắn vị trí queue theo session cookie + Redis TTL).',
          en: 'User loses queue token tab refresh (store queue position against session cookie + Redis TTL).',
        },
        {
          vi: 'Bot bỏ qua UI gọi thẳng `POST /holds` (bắt buộc kiểm tra chữ ký admission JWT tại API Gateway).',
          en: 'Bot scripts bypassing the UI to call `POST /holds` directly (enforce signed admission JWT at API Gateway).',
        },
        {
          vi: 'Shard DB chứa mega-concert quá nóng (shard theo `event_id`; tách sự kiện siêu lớn sang DB riêng).',
          en: 'Single DB shard for a mega-concert becoming hot (shard events by `event_id`; isolate mega-events on dedicated DB nodes).',
        },
      ],
    },
  ],
});
