import { WeekTheoryModule } from '../types';

export const SD_THEORY_PART_3: WeekTheoryModule[] = [
  // =========================================================================
  // WEEK 9 — CONTENTION & DISTRIBUTED TRANSACTIONS
  // =========================================================================
  {
    week: 9,
    phase: 3,
    prerequisites: [7, 8],
    readMinutes: 22,
    shortLabel: {
      vi: 'Tranh chấp & Giao dịch phân tán',
      en: 'Contention & Distributed Tx',
    },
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
            note: { vi: 'Hợp profile, giỏ hàng cá nhân, đấu giá thưa', en: 'Best for low-contention edits & user-scoped rows' },
          },
          {
            operation: 'Pessimistic (FOR UPDATE)',
            average: 'Lock wait queue',
            worst: 'Deadlock / pool exhaustion',
            note: { vi: 'Hợp chuyển tiền, multi-step check trong 1 DB', en: 'Best for high-contention multi-statement DB tx' },
          },
          {
            operation: 'Atomic Conditional UPDATE',
            average: 'Microsecond lock',
            worst: 'Hot-row serialization',
            note: { vi: 'Đẹp nhất cho trừ tồn kho / giữ ghế 1 bước', en: 'Cleanest single-statement inventory decrement' },
          },
          {
            operation: 'Serialized Queue (single partition)',
            average: 'Deterministic order',
            worst: 'Added queueing latency',
            note: { vi: 'Xử lý spike cực đại kiểu Ticketmaster/Flash sale', en: 'Absorbs extreme spikes via partitioned admission' },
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
            vi: 'Inventory Hold cleanup: đừng phụ thuộc duy nhất vào cron job quét DB mỗi phút. Hãy kiểm tra lazy `(status=\'HELD\' AND hold_expires_at < NOW())` ngay trong câu UPDATE/SELECT để ghế vừa hết hạn có thể đặt lại ngay lập tức.',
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
    resourceIds: [
      'sd-kleppmann-locking',
      'sd-saga',
      'sd-stripe-idempotency',
      'sd-postgres-isolation',
      'sd-outbox',
      'sd-ddia',
    ],
  },

  // =========================================================================
  // WEEK 10 — RELIABILITY, RATE LIMITING & OBSERVABILITY
  // =========================================================================
  {
    week: 10,
    phase: 3,
    prerequisites: [4, 7],
    readMinutes: 22,
    shortLabel: {
      vi: 'Độ tin cậy, Rate Limit & Giám sát',
      en: 'Reliability, Limiting & SRE',
    },
    mentalModel: {
      vi: 'Mọi dependency đều sẽ chậm hoặc sập vào đúng lúc tải cao nhất. Một hệ thống bền bỉ được xây bằng ba lớp phòng vệ: (1) Bảo vệ biên bằng Rate Limiting & AuthN/Z để chặn traffic xấu hoặc quá tải; (2) Cô lập lỗi bằng Timeout → Bounded Retry có Backoff+Jitter → Circuit Breaker → Multi-region Failover để lỗi cục bộ không lan thành cascade outage; (3) Nhìn thấy sự thật bằng Metrics, Logs, Traces và quản trị rủi ro bằng SLI/SLO + Error Budget.',
      en: 'Every dependency will eventually slow down or fail during peak traffic. Resilient systems rely on three defense layers: (1) Protect the edge with rate limiting and AuthN/Z; (2) Contain failures using timeouts, bounded retries with backoff+jitter, circuit breakers, and multi-region failover so local faults never cascade; (3) Make behavior visible via logs, metrics, traces, and SLI/SLO error budgets.',
    },
    analogy: {
      vi: 'Giống hệ thống điện và van nước trong tòa nhà cao tầng: Rate Limiter là van giảm áp đầu vào; Circuit Breaker là cầu dao tự ngắt khi chập mạch để cháy không lan toàn tầng; SLO là đồng hồ đo an toàn cho biết khi nào cần dừng nâng cấp để bảo trì trước khi cúp điện.',
      en: 'Like a skyscraper’s plumbing and electrical grid: the rate limiter is the intake pressure valve, the circuit breaker trips a shorted floor so the whole building does not go dark, and the SLO error budget tells engineers when to pause new launches and stabilize.',
    },
    diagramCaption: {
      vi: 'Luồng bảo vệ từ Token Bucket ở API Gateway qua Circuit Breaker (Closed → Open → Half-Open) cùng Retry/Exponential Backoff có Full Jitter.',
      en: 'Defense flow from API Gateway Token Bucket through the Circuit Breaker state machine (Closed → Open → Half-Open) with capped exponential backoff and full jitter.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Cần cho phép traffic burst ngắn nhưng vẫn giữ tốc độ trung bình (public REST API)',
          en: 'Need to allow short bursts while capping average rate (public REST API)',
        },
        pattern: 'Token Bucket (Redis + Lua)',
        complexity: 'O(1) memory/user · Allows burst',
        why: {
          vi: 'Rẻ bộ nhớ (2 số: tokens, last_refill), dễ chạy nguyên tử bằng Redis Lua script và thân thiện với UX hơn fixed window.',
          en: 'Tiny state (2 numbers per key), atomic via Redis Lua, and handles natural traffic bursts better than rigid fixed windows.',
        },
      },
      {
        signal: {
          vi: 'Cần làm phẳng tốc độ đầu ra tuyệt đối (webhook dispatcher, thanh toán đối tác)',
          en: 'Must smooth outgoing traffic at a constant rate (webhooks, partner APIs)',
        },
        pattern: 'Leaky Bucket (Queue)',
        complexity: 'Fixed outflow · Queue latency',
        why: {
          vi: 'Xử lý request đều đặn như giọt nước, không bắn burst sang hệ thống đích yếu.',
          en: 'Drains queued requests at a steady pace so fragile downstream partners never see spikes.',
        },
      },
      {
        signal: {
          vi: 'Dependency thỉnh thoảng rớt gói thoáng qua nhưng cũng có thể sập hẳn',
          en: 'Dependency hits both transient blips and prolonged outages',
        },
        pattern: 'Timeout + Retry (Backoff+Jitter) + CB',
        complexity: 'Avoids retry storms',
        why: {
          vi: 'Timeout giải phóng thread; jitter phá vỡ đồng bộ hóa retry; circuit breaker fail-fast khi tỉ lệ lỗi vượt ngưỡng.',
          en: 'Timeouts free threads; jitter decorrelates retries; circuit breakers fail fast when error rate stays elevated.',
        },
      },
      {
        signal: {
          vi: 'Giám sát chất lượng sản phẩm & quyết định khi nào cần dừng ship feature',
          en: 'Measuring user reliability & governing release velocity',
        },
        pattern: 'SLI / SLO + Error Budget',
        complexity: 'Symptom-based alerting',
        why: {
          vi: 'Cảnh báo dựa trên tốc độ đốt error budget (burn rate) giảm cảnh báo giả (alert fatigue) và gắn chặt với trải nghiệm người dùng.',
          en: 'Alerting on error-budget burn rate eliminates noisy infrastructure pages and aligns alerts directly with user pain.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Redis Lua Token Bucket + Retry Backoff with Full Jitter + Circuit Breaker',
        en: 'Atomic Redis Token Bucket + Full-Jitter Retry Skeleton',
      },
      code: `-- 1) Atomic Token Bucket in Redis Lua (eliminates race condition)
local key = KEYS[1]
local capacity, refill_rate = tonumber(ARGV[1]), tonumber(ARGV[2])
local now, cost = tonumber(ARGV[3]), tonumber(ARGV[4])
local data = redis.call('HMGET', key, 'tokens', 'ts')
local tokens = tonumber(data[1]) or capacity
local last_ts = tonumber(data[2]) or now
tokens = math.min(capacity, tokens + (now - last_ts) * refill_rate)
if tokens < cost then
    redis.call('HMSET', key, 'tokens', tokens, 'ts', now)
    redis.call('EXPIRE', key, math.ceil(capacity / refill_rate) * 2)
    return 0  -- HTTP 429 Too Many Requests
end
tokens = tokens - cost
redis.call('HMSET', key, 'tokens', tokens, 'ts', now)
redis.call('EXPIRE', key, math.ceil(capacity / refill_rate) * 2)
return 1      -- Allowed

# 2) Bounded retry with capped exponential backoff + FULL JITTER
import random, time

def call_with_resilience(fn, breaker, max_attempts=3, base=0.1, cap=2.0):
    if not breaker.allow_request():
        raise FastFailError("circuit open")
    for attempt in range(max_attempts):
        try:
            res = fn(timeout=0.5)   # ALWAYS set explicit timeout!
            breaker.record_success()
            return res
        except TransientError:
            breaker.record_failure()
            if attempt == max_attempts - 1:
                raise
            sleep_s = random.uniform(0, min(cap, base * (2 ** attempt)))
            time.sleep(sleep_s)`,
    },
    dryRun: {
      input: 'Downstream Payment DB bất ngờ lag lên 5s (bình thường 20ms) trong khi 2.000 QPS ập vào API Gateway.',
      steps: [
        {
          vi: 'Bước 1 — Rate Limiter chặn đỉnh: API Gateway chạy Lua token bucket tại Redis shard; user vượt quota nhận ngay `429 Too Many Requests` + header `Retry-After` mà không chạm tới app server.',
          en: 'Step 1 — Edge throttling: The gateway runs atomic Redis token bucket scripts; abusive or bursty callers immediately get `429 Too Many Requests` with `Retry-After` before touching app pods.',
        },
        {
          vi: 'Bước 2 — Timeout giải phóng worker: Request hợp lệ gọi sang Payment service với `timeout=500ms`. Thay vì treo thread 60s làm cạn pool, request fail nhanh sau 500ms.',
          en: 'Step 2 — Bounded timeout: Valid calls invoke the payment dependency with a 500 ms timeout, freeing worker threads rather than piling up until OOM.',
        },
        {
          vi: 'Bước 3 — Backoff + Full Jitter chống retry storm: Lần thử lại được random trong `[0, min(cap, base * 2^attempt)]` để 2.000 client không đồng thanh đánh sập DB đúng cùng một mili-giây.',
          en: 'Step 3 — Full jitter backoff: Retries sleep randomly within `[0, min(cap, base * 2^attempt)]`, scattering load across time instead of creating synchronized waves.',
        },
        {
          vi: 'Bước 4 — Circuit Breaker ngắt mạch & Burn-Rate Alert: Khi tỉ lệ lỗi vượt 50% trong 10s, breaker chuyển sang `OPEN` (fail-fast ngay lập tức, trả fallback nhẹ). Khi error budget SLO 99.9% bị đốt quá nhanh (burn rate > 14× trong 1h), Prometheus Alertmanager gửi trang trực on-call kèm trace ID.',
          en: 'Step 4 — Circuit open & SLO burn alert: Once error rate crosses 50% over 10 s, the breaker trips `OPEN` to fail fast and let the DB recover. When the 99.9% SLO error budget burns >14× normal rate, Alertmanager pages on-call with correlated trace links.',
        },
      ],
      output: 'Core read API vẫn sống, Payment DB có thời gian tự hồi phục nhờ Half-Open probe, on-call nhận đúng 1 alert có ngữ cảnh.',
    },
    pitfalls: [
      {
        vi: 'Không đặt giới hạn cho retry (hoặc retry lồng nhau ở cả Client → Gateway → Service A → Service B): tạo hiệu ứng nhân cấp số nhân (`3^3 = 27×` tải) giết chết service đang yếu.',
        en: 'Layering retries across every hop (Client → Gateway → Service A → Service B) multiplies load exponentially (`3^3 = 27×`), turning a blip into a self-inflicted DDoS.',
      },
      {
        vi: 'Dùng Fixed Window counter thuần trong rate limiting: attacker gửi 100 request ở giây 0:59 và 100 request ở giây 1:01 — lọt 200 request chỉ trong 2 giây (gấp đôi giới hạn).',
        en: 'Naive Fixed Window counters permit 2× limit spikes across window boundaries (e.g., max hits at 0:59 and again at 1:01).',
      },
      {
        vi: 'Retry các request không idempotent (như POST trừ tiền không kèm Idempotency-Key) hoặc retry lỗi `4xx` (lỗi input/auth của client).',
        en: 'Retrying non-idempotent POST requests without keys or retrying `4xx` client errors that can never succeed on replay.',
      },
      {
        vi: 'Quên câu hỏi fail-open vs fail-closed khi cụm Redis rate limiter chết: với API công cộng thông thường nên fail-open để giữ uptime; với login/payment chống gian lận cần fail-closed hoặc fallback local bucket.',
        en: 'Forgetting the fail-open vs fail-closed trade-off when Redis fails: general APIs typically fail-open (with local fallback), whereas auth/anti-abuse endpoints fail-closed.',
      },
      {
        vi: 'Alert theo CPU > 80% thay vì triệu chứng người dùng (SLI latency/error rate): gây mệt mỏi cảnh báo (alert fatigue) lúc 3 giờ sáng dù user vẫn dùng bình thường.',
        en: 'Paging on cause-based noise (CPU > 80%) rather than user-facing SLI burn rates trains engineers to ignore real outages.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w10-rate-limiting-algos',
        title: {
          vi: 'So sánh 5 thuật toán Rate Limiting & Distributed State',
          en: 'Rate Limiting Algorithms & Distributed Coordination',
        },
        explanation: {
          vi: 'Chọn thuật toán rate limiting là bài toán cân bằng giữa độ chính xác biên cửa sổ, bộ nhớ trên mỗi user key và việc có cho phép burst tự nhiên hay không. Ở quy mô distributed (nhiều API Gateway node), giữ counter trong RAM từng node sẽ nhân giới hạn lên N lần; ta thường dùng Redis cụm với Lua script để đảm bảo read-modify-write nguyên tử, hoặc chấp nhận đồng bộ bất đồng bộ (eventual sync) để cắt round-trip 1–2 ms khi cần tốc độ tối đa.',
          en: 'Rate-limiting algorithms trade boundary accuracy, per-key memory, and burst friendliness. Across multiple stateless gateways, local counters multiply limits by the instance count. Production architectures centralize state in Redis using atomic Lua scripts—or batch/sync counts asynchronously between gateways and Redis when sub-millisecond overhead matters more than strict precision.',
        },
        bullets: [
          {
            vi: 'Token Bucket: chuẩn vàng cho public API (Stripe, AWS). Cho phép burst ngắn miễn còn token, bộ nhớ siêu nhỏ (2 field/key).',
            en: 'Token Bucket: industry default (Stripe, AWS). Permits short bursts within bucket capacity using just two fields per key.',
          },
          {
            vi: 'Sliding Window Counter: xấp xỉ cực sát Sliding Window Log bằng công thức có trọng số giữa cửa sổ cũ và mới (`prev * overlap + curr`), chỉ tốn O(1) bộ nhớ.',
            en: 'Sliding Window Counter: approximates Sliding Window Log with weighted overlap (`prev * overlap + curr`) in O(1) memory.',
          },
          {
            vi: 'Hot-key mitigation trên Redis: shard theo `user_id`/`api_key`; nếu Redis lag, kết hợp local in-memory bucket (L1) để chặn spike rõ rệt trước khi chạm Redis (L2).',
            en: 'Combine local L1 in-memory limits with Redis L2 global checks so abusive traffic is shed locally before saturating Redis.',
          },
          {
            vi: 'Luôn trả đầy đủ header tiêu chuẩn: `429 Too Many Requests`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` và `Retry-After`.',
            en: 'Expose standard `429 Too Many Requests` responses with `Retry-After`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`.',
          },
        ],
        keyInsight: {
          vi: 'Thực tế kết hợp **Token Bucket + Redis Lua + local fallback** là câu trả lời cân bằng nhất về hiệu năng, bộ nhớ và tính đúng đắn.',
          en: 'In interviews, Token Bucket (or Sliding Window Counter) backed by Redis Lua plus a local fallback balances accuracy, cost, and resilience.',
        },
        complexityTable: [
          {
            operation: 'Token Bucket',
            average: 'O(1) time · 2 fields',
            worst: 'Sync cost in cluster',
            note: { vi: 'Cho phép burst tốt, dễ triển khai bằng Lua', en: 'Burst-friendly; compact Redis Lua implementation' },
          },
          {
            operation: 'Leaky Bucket',
            average: 'O(1) outflow rate',
            worst: 'Queue buildup / tail latency',
            note: { vi: 'Làm phẳng lưu lượng tuyệt đối cho downstream yếu', en: 'Smooths egress rate; can stall bursty callers' },
          },
          {
            operation: 'Fixed Window Counter',
            average: 'O(1) time · 1 int',
            worst: '2× spike at boundary',
            note: { vi: 'Đơn giản nhất nhưng dễ bị burst ở mép cửa sổ', en: 'Cheapest state, vulnerable to boundary bursts' },
          },
          {
            operation: 'Sliding Window Log',
            average: 'O(k) timestamps/user',
            worst: 'High RAM at scale',
            note: { vi: 'Chính xác tuyệt đối nhưng tốn bộ nhớ khi limit lớn', en: 'Exact enforcement, expensive memory (Sorted Set)' },
          },
          {
            operation: 'Sliding Window Counter',
            average: 'O(1) time · 2 ints',
            worst: 'Minor approximation error',
            note: { vi: 'Cân bằng xuất sắc giữa chính xác và RAM nhỏ', en: 'Near-exact hybrid at O(1) memory cost' },
          },
        ],
      },
      {
        id: 'w10-retries-breakers',
        title: {
          vi: 'Timeouts, Retries, Backoff+Jitter & Circuit Breakers',
          en: 'Timeouts, Backoff+Jitter & Circuit Breakers',
        },
        explanation: {
          vi: 'Marc Brooker (AWS Builders\' Library) nhấn mạnh một sự thật thường bị quên: retry là hành vi "ích kỷ" — nó giúp tỉ lệ thành công của client tăng nhẹ nhưng lại đổ thêm tải lên service đang hấp hối. Muốn hệ thống không tự sát khi gặp sự cố, phải đặt timeout theo percentile mục tiêu (ví dụ p99.9 của downstream), chỉ retry ở MỘT tầng (thường là edge hoặc client library), áp dụng **retry budget** (ví dụ tối đa 10% tổng request là retry), dùng exponential backoff kèm Full Jitter và ngắt mạch bằng Circuit Breaker.',
          en: 'As AWS Builders\' Library highlights, retries are inherently selfish—they boost one caller’s odds by adding load to an already struggling service. Prevent cascading failure by sizing timeouts to downstream tail latency (e.g., p99.9), retrying at one layer only, enforcing a retry budget (e.g., max 10% overhead), applying capped exponential backoff with full jitter, and short-circuiting dead dependencies via circuit breakers.',
        },
        bullets: [
          {
            vi: '3 trạng thái Circuit Breaker: `CLOSED` (cho qua bình thường, đếm lỗi trong cửa sổ trượt) → `OPEN` (fail-fast ngay khi vượt ngưỡng lỗi) → `HALF-OPEN` (cho vài request thăm dò; thành công thì đóng lại, lỗi thì mở tiếp).',
            en: 'Circuit Breaker states: `CLOSED` (normal traffic, track errors) → `OPEN` (fail fast once threshold trips) → `HALF-OPEN` (allow probe requests to test recovery).',
          },
          {
            vi: 'Bulkhead Pattern (ngăn khoang tàu): tách thread pool/connection pool riêng cho từng dependency để một dịch vụ phụ bị chậm không ăn hết pool của tính năng chính.',
            en: 'Bulkhead isolation: dedicate separate thread or connection pools per dependency so a slow non-critical service cannot starve the core checkout path.',
          },
          {
            vi: 'Load Shedding: khi CPU hoặc queue nội bộ quá tải, chủ động vứt bỏ request ưu tiên thấp (analytics, recommendations) để cứu request sống còn (checkout, auth).',
            en: 'Graceful load shedding drops low-priority traffic (recommendations, analytics) first so critical user flows stay fast under extreme spikes.',
          },
        ],
        keyInsight: {
          vi: 'Timeout + Retry budget + Full Jitter + Circuit Breaker + Bulkhead là bộ 5 bất khả xâm phạm khi thiết kế service chịu lỗi.',
          en: 'Pair timeouts, single-layer retry budgets, full jitter, circuit breakers, and bulkheads to stop local slowdowns from becoming global outages.',
        },
      },
      {
        id: 'w10-multi-region-dr',
        title: {
          vi: 'Redundancy, Failover, Multi-region & RPO / RTO',
          en: 'Multi-Region Failover, RPO & RTO Trade-offs',
        },
        explanation: {
          vi: 'Dự phòng cao (High Availability) đòi hỏi xác định hai chỉ số sống còn trước khi vẽ kiến trúc: **RPO** (Recovery Point Objective — chấp nhận mất tối đa bao nhiêu phút dữ liệu?) và **RTO** (Recovery Time Objective — chấp nhận hệ thống chết tối đa bao lâu?). Càng kéo RPO/RTO về gần 0, chi phí nhân bản đồng bộ, độ trễ liên lục địa và độ phức tạp giải quyết xung đột (split-brain) càng tăng vọt.',
          en: 'High availability starts with two business numbers before drawing a single box: **RPO** (how much recent data loss is acceptable) and **RTO** (how long downtime is tolerable). Pushing RPO and RTO toward zero exponentially increases replication cost, cross-region write latency, and split-brain complexity.',
        },
        bullets: [
          {
            vi: 'Backup & Restore: RPO/RTO tính bằng giờ → rẻ nhất, hợp hệ thống nội bộ không khẩn cấp.',
            en: 'Backup & Restore: hours of RPO/RTO; lowest cost for non-critical internal tools.',
          },
          {
            vi: 'Pilot Light / Warm Standby: region phụ luôn giữ DB replica chạy sẵn và lượng app server tối thiểu; khi failover tự scale lên (RTO vài phút, RPO vài giây).',
            en: 'Pilot Light / Warm Standby: standby region runs DB replicas and minimal compute, scaling up on failover (minutes RTO, seconds RPO).',
          },
          {
            vi: 'Active-Active Multi-Region: nhiều region cùng phục vụ đọc/ghi gần user. RTO gần 0 nhưng phải đối mặt latency đồng bộ hoặc conflict resolution (multi-leader / CRDT / pin user về home region).',
            en: 'Active-Active Multi-Region: near-zero RTO and low regional latency, at the price of cross-region replication lag or home-region pinning.',
          },
          {
            vi: 'Kiểm thử failover định kỳ (GameDays / chaos testing): một cơ chế failover chưa từng diễn tập gần như chắc chắn sẽ hỏng đúng lúc thật.',
            en: 'Test failover regularly (GameDays): an untested disaster-recovery plan usually fails when a real region goes dark.',
          },
        ],
        keyInsight: {
          vi: 'Trong hầu hết bài phỏng vấn, mô hình **user home-region pinning + async backup** đạt cân bằng tốt hơn Active-Active toàn cầu với xung đột ghi phức tạp.',
          en: 'For many global apps, home-region pinning (active-active for reads, single primary region per user for writes) avoids messy multi-master conflicts.',
        },
      },
      {
        id: 'w10-observability-security',
        title: {
          vi: 'Observability (Logs/Metrics/Traces/SLOs) & API Security',
          en: 'Observability Stack & API Security Basics',
        },
        explanation: {
          vi: 'Observability không chỉ là vẽ biểu đồ CPU — nó gồm 3 trụ cột liên kết bằng `trace_id`: **Metrics** (số học rẻ tiền để phát hiện "CÓ chuyện gì bất thường"), **Traces** (xem request tốn thời gian ở hop nào qua các microservices) và **Logs** (chi tiết cấu trúc để giải thích "TẠI SAO lỗi"). Song song đó, theo OWASP API Security Top 10 (2023), phần lớn sự cố bảo mật API thực tế đến từ thiếu kiểm tra quyền ở cấp object (BOLA), xác thực yếu và lạm dụng luồng nghiệp vụ/tài nguyên không giới hạn.',
          en: 'Observability connects three pillars via a shared `trace_id`: **Metrics** (cheap numeric aggregates telling you *something* is wrong), **Traces** (distributed waterfall spans showing *where* time went), and **Structured Logs** (rich context explaining *why*). On the security side, OWASP API Security Top 10 (2023) highlights that real breaches overwhelmingly stem from Broken Object Level Authorization (BOLA), weak authentication, and unrestricted resource consumption.',
        },
        bullets: [
          {
            vi: 'Metrics pipeline tại scale: tách high-cardinality label (không nhét `user_id` vào Prometheus label để tránh nổ bộ nhớ time-series DB — TSDB), đẩy chi tiết cao vào log/trace có sampling.',
            en: 'Avoid high-cardinality labels (like `user_id` or `request_id`) in TSDB metrics; keep raw cardinality inside sampled traces and structured logs.',
          },
          {
            vi: 'Pull (Prometheus scrape) vs Push (StatsD/OTLP push): pull dễ kiểm soát backpressure và biết ngay target chết (`up == 0`); push hợp batch job sống ngắn và thiết bị sau NAT/firewall.',
            en: 'Pull (Prometheus) detects dead targets cleanly and handles backpressure; push (StatsD/OTLP) suits ephemeral jobs and firewalled clients.',
          },
          {
            vi: 'Security checklist nhanh: TLS 1.3 in-transit + AES-256 at-rest (KMS), OAuth 2.0/OIDC với short-lived JWT + rotating refresh token, kiểm tra ownership ở TỪNG query (chống BOLA/IDOR), và rate limit riêng cho endpoint nhạy cảm (OTP, login, checkout).',
            en: 'Core security baseline: TLS in transit + KMS-backed encryption at rest, OAuth 2.0/OIDC with short-lived JWTs and rotated refresh tokens, per-object authZ checks (preventing BOLA), and strict limits on sensitive flows (OTP, login).',
          },
        ],
        keyInsight: {
          vi: 'Cảnh báo nhanh bằng Metrics (SLO burn rate), định vị service chậm bằng Trace, tìm root cause bằng Structured Logs — và luôn chặn BOLA ở tầng backend, không tin ID client gửi.',
          en: 'Alert on SLO metrics, localize bottlenecks with traces, debug details in logs—and enforce object-level authorization server-side on every request.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w10-q1',
        quote: {
          vi: 'Retry giúp che giấu lỗi thoáng qua nhưng lại đổ thêm tải lên dependency đang khó thở. Luôn kết hợp timeout rõ ràng, exponential backoff có trần và random jitter để tránh các đợt sóng thundering herd đồng bộ.',
          en: 'Retries mask transient glitches but add load to struggling dependencies. Always pair explicit timeouts with capped exponential backoff and random jitter to break up synchronized thundering-herd retry waves.',
        },
        takeaway: {
          vi: 'Tóm lược từ AWS Builders\' Library (Marc Brooker): trong hệ phân tán hãy đề cập rõ timeout + Full Jitter + retry budget thay vì nói chung chung "em sẽ retry 3 lần".',
          en: 'Paraphrased from AWS Builders\' Library (Marc Brooker): always specify bounded timeouts, Full Jitter, and retry budgets instead of simply saying "we retry 3 times".',
        },
        sourceName: 'AWS Builders\' Library',
        articleTitle: 'Timeouts, retries, and backoff with jitter',
        url: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
        resourceId: 'sd-aws-backoff',
      },
      {
        id: 'w10-q2',
        quote: {
          vi: 'SLO đo mục tiêu độ tin cậy dựa trên chỉ số SLI gắn với trải nghiệm người dùng; phần bù (100% − SLO) chính là Error Budget — thước đo khách quan quyết định đội ngũ ưu tiên ship tính năng mới hay gia cố ổn định.',
          en: 'An SLO sets a target over user-facing SLIs; the remainder (100% − SLO) is the Error Budget—an objective signal governing when teams can ship fast versus pause to harden reliability.',
        },
        takeaway: {
          vi: 'Tóm lược từ Google SRE Book: phân biệt rạch ròi SLI (đo được), SLO (mục tiêu nội bộ), SLA (cam kết hợp đồng có phạt tiền).',
          en: 'Paraphrased from the Google SRE Book: distinguish SLIs (measured signal), SLOs (internal targets), and SLAs (contractual obligations with consequences).',
        },
        sourceName: 'Google SRE Book',
        articleTitle: 'Service Level Objectives',
        url: 'https://sre.google/sre-book/service-level-objectives/',
        resourceId: 'sd-sre-slo',
      },
      {
        id: 'w10-q3',
        quote: {
          vi: 'Kết hợp request rate limiter và concurrent request limiter với thuật toán token bucket trên Redis giúp chặn cả lưu lượng tăng vọt lẫn các script chạy chậm ngốn hết worker pool.',
          en: 'Combining request rate limiters with concurrent request limiters backed by Redis token buckets protects availability against both sudden spikes and slow scripts hogging server workers.',
        },
        takeaway: {
          vi: 'Tóm lược từ Stripe Engineering: ngoài giới hạn QPS, hãy thêm concurrency limiter và load shedding cho request ưu tiên thấp.',
          en: 'Paraphrased from Stripe Engineering: pair QPS rate limiters with concurrency limits and priority-based load shedding.',
        },
        sourceName: 'Stripe Engineering',
        articleTitle: 'Scaling your API with rate limiters',
        url: 'https://stripe.com/blog/rate-limiters',
        resourceId: 'sd-stripe-rate-limiters',
      },
    ],
    miniQuiz: [
      {
        id: 'w10-quiz-1',
        question: {
          vi: 'Tại sao "Exponential Backoff" KHÔNG có "Jitter" vẫn có thể đánh sập downstream server khi nó vừa phục hồi?',
          en: 'Why can exponential backoff WITHOUT jitter still knock down a recovering downstream server?',
        },
        answer: {
          vi: 'Vì khi server lỗi trong 1 giây, hàng nghìn client thất bại gần như cùng lúc sẽ đều tính ra đúng 1s, 2s, 4s và đồng loạt gửi lại đúng cùng một thời điểm — tạo các đỉnh sóng cộng hưởng (thundering herd). Jitter thêm độ ngẫu nhiên để trải đều request theo thời gian.',
          en: 'Thousands of clients failing together compute identical delays (1 s, 2 s, 4 s) and slam the server in synchronized waves. Adding jitter randomizes delays, flattening traffic spikes so the server can recover.',
        },
      },
      {
        id: 'w10-quiz-2',
        question: {
          vi: 'SLO 99.9% trong 30 ngày cho phép bao nhiêu phút downtime (Error Budget)?',
          en: 'How many minutes of downtime (error budget) does a 99.9% SLO allow over a 30-day window?',
        },
        answer: {
          vi: '30 ngày = `30 × 24 × 60 = 43.200` phút. Error budget là `0.1% = 0.001 × 43.200 ≈ 43.2` phút (trong khi 99.99% chỉ còn `4.32` phút!).',
          en: '30 days = `43,200` minutes. A 0.1% error budget equals `43.2` minutes (whereas 99.99% leaves only `4.32` minutes!).',
        },
      },
      {
        id: 'w10-quiz-3',
        question: {
          vi: 'Tại sao KHÔNG nên đưa `user_id` hoặc `request_id` làm label trong Prometheus time-series metric?',
          en: 'Why must you avoid putting `user_id` or `request_id` into Prometheus metric labels?',
        },
        answer: {
          vi: 'Mỗi tổ hợp giá trị label duy nhất tạo ra một time series mới (cardinality explosion) chiếm RAM/index cực lớn và làm sập TSDB. Hãy giữ metrics ít label (endpoint, status_code, region) và đưa `user_id`/`request_id` vào structured logs hoặc distributed traces.',
          en: 'Every unique label combination spawns a new time series, causing cardinality explosion that exhausts TSDB RAM and indexes. Keep metric labels bounded and store high-cardinality IDs in logs and traces.',
        },
      },
    ],
    resourceIds: [
      'sd-stripe-rate-limiters',
      'sd-aws-backoff',
      'sd-sre-slo',
      'sd-owasp-api',
      'sd-redis-docs',
      'sd-hello-core-concepts',
    ],
  },

  // =========================================================================
  // WEEK 11 — PRODUCT DESIGNS: REAL-TIME, MEDIA & LOCATION
  // =========================================================================
  {
    week: 11,
    phase: 4,
    prerequisites: [5, 6, 7],
    readMinutes: 20,
    shortLabel: {
      vi: 'Thiết kế sản phẩm kinh điển',
      en: 'Classic Product Designs',
    },
    mentalModel: {
      vi: 'Khi bước vào các bài thiết kế sản phẩm trọn vẹn (Chat, YouTube, Dropbox, Uber, Autocomplete, Job Scheduler, Ad Click Aggregator), đừng cố phát minh mọi thứ từ đầu. Mỗi sản phẩm là một phép ghép của 3–4 pattern cốt lõi bạn đã học: **Stateful Connection Routing** (Chat), **Blob Pipeline + CDN** (YouTube/Dropbox), **Geospatial + Low-latency Matching** (Uber), **In-memory Prefix Trie** (Autocomplete), hoặc **Event Stream + Windowed Aggregation** (Ad Clicks).',
      en: 'Full product designs (Chat, YouTube, Dropbox, Uber, Autocomplete, Job Scheduler, Ad Click Aggregator) rarely require exotic new inventions. Each combines 3–4 recurring building blocks: **Stateful Connection Routing** (Chat), **Blob Pipeline + CDN** (YouTube/Dropbox), **Geospatial Indexing** (Uber), **In-Memory Prefix Trie** (Autocomplete), or **Stream Windowed Aggregation** (Ad Clicks).',
    },
    analogy: {
      vi: 'Giống nấu một bữa tiệc lớn từ những kỹ thuật bếp cơ bản: một khi bạn thuần thục áp chảo, hầm, lên men và căn lửa, mỗi món phức tạp chỉ là biết chọn đúng tổ hợp kỹ thuật nào và điều phối thứ tự phục vụ cho đúng giờ.',
      en: 'Like running a restaurant kitchen from core culinary techniques: once you know searing, braising, emulsifying, and timing, every signature dish is just recognizing which techniques to combine and where bottlenecks live.',
    },
    diagramCaption: {
      vi: 'Kiến trúc tổng hợp WhatsApp-style Chat: Clients ↔ WebSocket Gateway (stateful) ↔ Session Registry (Redis) ↔ Message Service ↔ Wide-Column DB + Push Fan-out.',
      en: 'Composite WhatsApp-style chat architecture: Clients ↔ stateful WebSocket Gateway ↔ Redis session registry ↔ Message Service ↔ Wide-Column store + offline Push fan-out.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Tin nhắn 2 chiều độ trễ thấp, typing indicator, presence online/offline (WhatsApp/Slack)',
          en: 'Low-latency bidirectional messaging, typing indicators, presence (WhatsApp/Slack)',
        },
        pattern: 'Stateful WS Gateway + Wide-Column DB',
        complexity: 'RAM per conn · Pub/Sub routing',
        why: {
          vi: 'Giữ hàng triệu kết nối TCP lâu dài tại gateway; ánh xạ `user_id → gateway_node` trong Redis; lưu tin nhắn theo `(conversation_id, msg_id)`.',
          en: 'Hold millions of long-lived connections at edge gateways; track `user_id → node` in Redis; partition message history by `(conversation_id, msg_id)`.',
        },
      },
      {
        signal: {
          vi: 'Tải lên & phân phối file nhị phân cực lớn (YouTube video, Dropbox sync)',
          en: 'Uploading & distributing large binary media (YouTube, Dropbox)',
        },
        pattern: 'Presigned URL + Chunking + Async DAG + CDN',
        complexity: 'Decoupled bandwidth & compute',
        why: {
          vi: 'Cho client upload trực tiếp lên Object Storage bằng multipart/chunked URL để tránh nghẽn app server; transcode HLS/DASH chạy nền.',
          en: 'Keep multi-GB bytes off app servers via presigned chunked uploads to Object Storage; transcode adaptive bitrates asynchronously and serve via CDN.',
        },
      },
      {
        signal: {
          vi: 'Ghi vị trí di động tần suất cao và tìm tài xế gần nhất (Uber/Grab)',
          en: 'High-frequency GPS pings & nearest-driver matching (Uber)',
        },
        pattern: 'In-memory Geo Index (H3/Geohash) + Redis',
        complexity: 'High write QPS · Ephemeral state',
        why: {
          vi: 'Tọa độ tài xế thay đổi mỗi 4s nên không ghi thẳng xuống disk RDBMS; cập nhật vào Redis/in-memory shard theo ô H3/geohash.',
          en: 'Driver coordinates expire in seconds—avoid RDBMS write amplification by updating ephemeral H3/geohash cell indexes in memory.',
        },
      },
      {
        signal: {
          vi: 'Đếm sự kiện khổng lồ gần real-time & chống tính trùng (Ad Click Aggregator)',
          en: 'High-volume real-time event counting with dedup (Ad Click Aggregator)',
        },
        pattern: 'Kafka + Flink Windowing + OLAP DB',
        complexity: 'Event-time watermarks · At-least-once',
        why: {
          vi: 'Xử lý sự kiện đến trễ/lặp bằng event-time window + watermark + dedup key; flush rollup theo phút vào OLAP/ClickHouse.',
          en: 'Handle late and duplicate clicks with event-time watermarks and idempotent window aggregation before sinking minute rollups to OLAP.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Bảng ánh xạ nhanh Product Prompt → Pattern cốt lõi & Key Bottleneck',
        en: 'Product Prompt → Core Pattern & Bottleneck Blueprint',
      },
      code: `Chat (WhatsApp)      : WS Gateways (stateful) + Redis user->gw + Cassandra (chat_id, msg_id)
                       Bottleneck: hot group fan-out, offline sync, ordering per chat.
Video (YouTube)      : Presigned multipart upload -> S3 raw -> Kafka -> Transcode DAG (HLS/DASH) -> CDN
                       Bottleneck: egress bandwidth cost, multi-bitrate transcode tail latency.
File Sync (Dropbox)  : Content-defined chunks (4MB SHA-256 dedup) -> S3 blocks + Metadata SQL + WS notify
                       Bottleneck: concurrent edit conflicts, delta sync bandwidth.
Ride Match (Uber)    : Driver WS/HTTP 4s ping -> H3 cell index (Redis) -> Offer Lock (15s TTL)
                       Bottleneck: write QPS of live GPS, double-dispatching one driver.
Autocomplete         : In-memory Prefix Trie (top-k precomputed per node) <- Offline Spark/Stream rollup
                       Bottleneck: p99 < 100ms, safe hot updates without rebuilding live Trie.
Job Scheduler        : DB/Cron schedule + Time-wheel/Delay Queue -> Kafka -> Idempotent Workers + Lease
                       Bottleneck: thundering herd at :00:00, zombie worker recovery.
Ad Click Aggregator  : Click API -> Kafka -> Flink (watermark + dedup + 1-min tumbling window) -> OLAP
                       Bottleneck: late/out-of-order events, click fraud, reconcilable billing.`,
    },
    dryRun: {
      input: 'User A gửi tin nhắn có kèm video ngắn cho nhóm 50 người trong WhatsApp; 10 người đang offline.',
      steps: [
        {
          vi: 'Bước 1 — Upload media song song: App của A xin presigned URL, tải video trực tiếp lên Object Storage (S3), nhận `media_id` và thumbnail nén qua async transcode.',
          en: 'Step 1 — Out-of-band media upload: A requests a presigned URL, uploads video chunks straight to Object Storage, and receives a `media_id` while background workers create compressed previews.',
        },
        {
          vi: 'Bước 2 — Persist & Assign ID: A gửi payload văn bản + `media_id` qua WebSocket Gateway. Message Service cấp `msg_id` (Snowflake/Lamport tăng dần theo chat) và ghi bền vững vào Wide-Column DB theo partition `conversation_id`.',
          en: 'Step 2 — Persist with monotonic ID: A sends text + `media_id` over WebSocket. The Message Service assigns a time-ordered `msg_id` and persists it to Wide-Column storage partitioned by `conversation_id`.',
        },
        {
          vi: 'Bước 3 — Online Fan-out: Gateway tra danh sách 50 thành viên, tìm Redis mapping `user_id → ws_gateway_node` của 40 người đang online và đẩy tin nhắn trực tiếp qua internal gRPC/Redis Pub/Sub (nhóm lớn >1.000 người dùng pull inbox để tránh storm).',
          en: 'Step 3 — Online delivery: The service resolves the 50 group members, checks Redis for active `user_id → gateway_node` sessions for the 40 online users, and pushes via internal routing.',
        },
        {
          vi: 'Bước 4 — Offline Push & Ack: Với 10 người offline, event đẩy vào Kafka → Push Notification Worker gọi APNs/FCM. Khi họ mở app, client gửi `last_seen_msg_id` để kéo đúng phần tin nhắn còn thiếu.',
          en: 'Step 4 — Offline sync & push: Offline members receive APNs/FCM wakeups via Kafka workers. Upon reconnect, clients send `last_seen_msg_id` to pull exact missed deltas.',
        },
      ],
      output: 'Người online nhận <150 ms, người offline nhận push và đồng bộ đầy đủ không mất/lặp tin nhắn.',
    },
    pitfalls: [
      {
        vi: 'Cho video/file nhiều GB chảy xuyên qua application server (chế độ proxy): làm đầy băng thông NIC, tốn RAM và gây sập API thông thường.',
        en: 'Streaming multi-GB uploads or downloads through application servers saturates NIC bandwidth and starves lightweight API requests.',
      },
      {
        vi: 'Trong Chat/Group lớn (10.000+ thành viên), lưu 1 bảng inbox cho từng user và fan-out ghi 10.000 lần cho 1 tin nhắn (write amplification khổng lồ).',
        en: 'Fanning out a single message in a 10,000-member group to 10,000 per-user inbox rows explodes write amplification—switch large channels to pull-on-read by `group_id`.',
      },
      {
        vi: 'Trong Ad Click Aggregator, dùng `processing time` thay vì `event time` khi gom nhóm theo phút: sự kiện bị nghẽn mạng đến trễ sẽ bị đếm sai sang phút tiếp theo.',
        en: 'Aggregating ad clicks by processing time rather than event time misattributes delayed clicks to the wrong minute bucket—always explain watermarks.',
      },
      {
        vi: 'Trong Autocomplete, chọc thẳng SQL `LIKE \'abc%\'` xuống DB mỗi lần gõ phím thay vì giữ Trie phân mảnh trên RAM có sẵn Top-K ở mỗi node.',
        en: 'Hitting SQL `LIKE \'prefix%\'` on every keystroke instead of serving precomputed top-k results from a memory-resident Trie fails the 100 ms latency target.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w11-realtime-media',
        title: {
          vi: 'Chat Real-time & Media Pipeline: Stateful Edge vs Stateless Compute',
          en: 'Stateful Chat Edges vs Asynchronous Media Pipelines',
        },
        explanation: {
          vi: 'Điểm chung của WhatsApp và YouTube là cả hai phải tránh nghẽn ở tầng ứng dụng trung tâm nhưng theo hai cách ngược nhau. Chat giữ trạng thái TCP lâu dài ở rìa (WebSocket Gateway) và chuyển logic nghiệp vụ ra Message Service stateless phía sau; mỗi gateway node có thể gánh ~50k–100k kết nối nhàn rỗi nếu tuning OS file descriptor (`ulimit`, `epoll`). Ngược lại, YouTube giữ upload hoàn toàn đi thẳng tới Object Storage rồi chạy một DAG worker chuyển mã song song theo từng chunk để xuất nhiều độ phân giải (360p → 4K) theo chuẩn HLS/DASH.',
          en: 'WhatsApp and YouTube both protect the stateless middle tier, via opposite patterns. Chat terminates persistent sockets on stateful WebSocket gateways (50k–100k idle conns per node via `epoll` tuning) backed by stateless services. YouTube routes heavy bytes directly to Object Storage via presigned URLs, then fans video chunks across a transcoding DAG to generate adaptive bitrate manifests (HLS/DASH) served from CDN edges.',
        },
        bullets: [
          {
            vi: 'Chat message ordering: không dựa vào đồng hồ máy client. Dùng Snowflake/sequence per conversation và client deduplicate theo `client_msg_id`.',
            en: 'Never order chat messages by client wall clocks; assign per-conversation sequences or time-sorted IDs and deduplicate retries via `client_msg_id`.',
          },
          {
            vi: 'YouTube chunked transcode: cắt video 2h thành đoạn 5–10s chạy song song để rút thời gian xử lý từ vài giờ xuống vài phút.',
            en: 'Split long uploads into 5–10 s chunks transcoded in parallel so 2-hour videos become playable in minutes instead of hours.',
          },
          {
            vi: 'Dropbox content-defined chunking (4 MB) + SHA-256 hash: chỉ upload lại phần byte thay đổi (delta sync) và tự deduplicate các file giống nhau.',
            en: 'Dropbox-style fixed/content-defined chunking with SHA-256 hashes enables delta sync and cross-file deduplication.',
          },
        ],
        keyInsight: {
          vi: 'Tách biệt rõ **Control Plane** (metadata, auth, routing — nhẹ, cần latency thấp) khỏi **Data Plane** (video bytes, file chunks — nặng, tối ưu throughput & CDN egress).',
          en: 'Always draw a clean boundary between the **Control Plane** (metadata, auth, routing) and the **Data Plane** (media bytes, chunk transfers, CDN).',
        },
      },
      {
        id: 'w11-geo-autocomplete',
        title: {
          vi: 'Uber Geo-matching & Search Autocomplete: Precompute để đạt p99 thấp',
          en: 'Low-Latency Geo-Matching & Prefix Autocomplete',
        },
        explanation: {
          vi: 'Cả Uber lẫn Search Autocomplete đều không thể quét toàn bộ dữ liệu lúc user hỏi. Uber chia bản đồ thành lưới ô (H3 hexagonal hoặc Geohash) và chỉ quét 1 ô hiện tại cùng các ô kề cận (~7 ô H3) trong RAM để tìm tài xế trống trong vài mili-giây. Autocomplete lưu sẵn danh sách Top-5/Top-10 từ khóa phổ biến ngay tại TỪNG node của cây Trie — nhờ đó tra cứu prefix độ dài `p` chỉ tốn đúng `O(p)` thao tác mà không phải duyệt cả cây con phía dưới.',
          en: 'Neither Uber nor Search Autocomplete can afford full scans on the read path. Uber indexes live drivers into spatial cells (H3 hexagons or Geohash) and probes only the rider’s cell plus immediate neighbors (~7 cells) in memory. Autocomplete precomputes the top-K suggestions at every Trie node so lookups run in `O(prefix_len)` without traversing subtrees.',
        },
        bullets: [
          {
            vi: 'Uber dispatch race: 2 rider gần nhau có thể được ghép với cùng 1 tài xế. Giải quyết bằng atomic driver offer lock với TTL 15s (từ chối/hết giờ tự chuyển tài xế kế tiếp).',
            en: 'Prevent double-dispatching a driver via an atomic 15-second offer lease; timeouts or declines cascade automatically to the next candidate.',
          },
          {
            vi: 'H3 (lục giác) ưu điểm hơn Geohash (chữ nhật): mọi ô kề cạnh đều cách tâm một khoảng xấp xỉ nhau, giảm sai lệch góc.',
            en: 'Uber H3 hexagons beat rectangular Geohash cells because all 6 neighbors share uniform center-to-center distance.',
          },
          {
            vi: 'Autocomplete cập nhật offline (build Trie mới mỗi giờ/ngày rồi swap atomic trên RAM) thay vì ghi trực tiếp vào live Trie khi người dùng đang gõ.',
            en: 'Rebuild Trie snapshots offline from aggregated query logs and hot-swap atomically in memory to avoid lock contention on hot prefixes.',
          },
        ],
        keyInsight: {
          vi: 'Khi đề bài yêu cầu p99 < 100 ms trên dữ liệu động, câu trả lời gần như luôn là **phân vùng không gian/tiền tố + tính sẵn kết quả (precompute) ở RAM**.',
          en: 'When a product demands sub-100 ms p99 over dynamic datasets, combine spatial/prefix partitioning with precomputed in-memory views.',
        },
      },
      {
        id: 'w11-scheduler-adclick',
        title: {
          vi: 'Distributed Job Scheduler & Ad Click Aggregator',
          en: 'Distributed Job Scheduler & Stream Ad Aggregation',
        },
        explanation: {
          vi: 'Hai bài này đại diện cho nửa "hệ thống nền" của product design. Job Scheduler giải quyết độ tin cậy thực thi: đảm bảo hàng triệu tác vụ cron hoặc trễ (delayed jobs) chạy đúng giờ, không mất việc khi worker chết và không chạy chồng nhau (at-least-once + idempotent handler). Ad Click Aggregator lại tập trung vào độ chính xác của luồng thống kê khổng lồ: nhận hàng trăm nghìn click/giây, loại bỏ trùng lặp/gian lận, đếm theo cửa sổ event-time và đối soát lại (reconciliation) bằng batch job để hóa đơn quảng cáo không sai một xu.',
          en: 'These two problems represent backend infrastructure depth. A Job Scheduler guarantees reliable delayed or cron execution across crashing workers via durable leases and idempotent tasks. An Ad Click Aggregator processes massive clickstreams with deduplication, event-time windowing, and lambda/kappa batch reconciliation so advertiser invoices remain exact.',
        },
        bullets: [
          {
            vi: 'Job Scheduler chống thundering herd giờ chẵn (`:00`): thêm jitter giây ngẫu nhiên hoặc sharded timer wheel + phân tầng ưu tiên hàng đợi.',
            en: 'Smooth `:00` cron spikes using slight schedule jitter, sharded time buckets, and priority queues separating SLA-critical tasks from bulk jobs.',
          },
          {
            vi: 'Ad Click watermarking: giữ cửa sổ mở thêm ví dụ 2 phút sau khi qua mốc để đón event trễ; click trễ hơn nữa ghi vào side-output cho batch job cuối ngày cộng bù.',
            en: 'Configure watermarks (e.g., 2-minute late-event tolerance) for real-time dashboards and route ultra-late events to batch reconciliation.',
          },
          {
            vi: 'Chống double-counting trên Kafka/Flink: gắn `impression_id`/`click_id` duy nhất và dùng checkpoint + idempotent upsert vào OLAP.',
            en: 'Attach unique `click_id` tokens to every ad URL and combine Flink checkpoints with idempotent OLAP upserts.',
          },
        ],
        keyInsight: {
          vi: 'Mọi đường ống tính tiền/hóa đơn đều nên có **Speed Layer** (phản hồi nhanh để advertiser theo dõi) + **Reconciliation Batch Layer** (chính xác tuyệt đối để chốt sổ).',
          en: 'Billing-sensitive analytics pair a fast streaming path for live dashboards with a deterministic batch reconciliation pass for invoicing.',
        },
      },
      {
        id: 'w11-behavioral-leveling',
        title: {
          vi: 'Kỹ năng Behavioral: Giải thích Trade-off & Tín hiệu phân cấp (Leveling)',
          en: 'Behavioral Craft: Explaining Trade-offs & Leveling Signals',
        },
        explanation: {
          vi: 'Rất nhiều kỹ sư giỏi kỹ thuật vẫn rớt vòng Senior/Staff vì trả lời theo kiểu kể lể "em code xong rồi nó chạy". Khi dùng khung STAR (Situation → Task → Action → Result), hội đồng chấm điểm dựa vào chất lượng **trade-off** bạn đã cân nhắc và phạm vi ảnh hưởng: Mid-level nói về tối ưu cục bộ (latency/RAM của hàm); Senior nói về phạm vi MVP, nợ kỹ thuật vs deadline, rủi ro vận hành; Staff+ nói về chiến lược đa team, chi phí cơ hội và bài học hệ thống lâu dài.',
          en: 'Strong engineers still miss Senior/Staff bars when behavioral answers merely list tasks completed. Hiring committees evaluate STAR stories (Situation, Task, Action, Result) by the caliber of **trade-offs** articulated and scope owned: Mid-level covers local technical constraints; Senior weighs scope, tech debt, and delivery risk; Staff+ frames cross-team alignment, opportunity cost, and durable organizational leverage.',
        },
        bullets: [
          {
            vi: 'Luôn chuẩn bị 5–6 câu chuyện cốt lõi xoay quanh: sự cố production lớn, bất đồng kỹ thuật với đồng nghiệp/PM, dự án mơ hồ phải tự đóng khung, quyết định cắt scope để kịp tiến độ, và mentoring người khác.',
            en: 'Prepare 5–6 versatile stories: a tough production incident, technical disagreement, ambiguous project scoping, pragmatic trade-off under a deadline, and mentoring.',
          },
          {
            vi: 'Dùng đại từ "tôi" (I) rõ ràng cho hành động và quyết định của chính mình — tránh ẩn toàn bộ sau "chúng tôi" (we).',
            en: 'Use "I" for your specific judgment calls and execution rather than hiding behind vague "we" statements.',
          },
          {
            vi: 'Chốt Result bằng con số cụ thể (p99 giảm từ 800 ms xuống 120 ms, tiết kiệm $4k/tháng) + 1 câu rút kinh nghiệm (Reflection).',
            en: 'Quantify outcomes (p99 cut from 800 ms to 120 ms, $4k/mo saved) and close with one concise reflection on what you would change today.',
          },
        ],
        keyInsight: {
          vi: 'Người phỏng vấn không tìm giải pháp hoàn hảo không tì vết — họ tìm người hiểu rõ mình đã *đánh đổi cái gì* và *tại sao chọn hướng đó*.',
          en: 'Interviewers rarely look for flawless choices—they look for engineers who explicitly articulate what they gave up and why the trade-off fit the context.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w11-q1',
        quote: {
          vi: 'Ở các vòng phỏng vấn Senior và Staff, điều tạo nên khác biệt không phải kể lại đúng mọi chi tiết code mà là cách bạn chủ động nêu phương án thay thế, giải thích trade-off rõ ràng và sở hữu kết quả đo được bằng số.',
          en: 'In Senior and Staff interviews, differentiation comes from weighing alternatives openly, articulating clear trade-offs, and anchoring results to concrete, measurable impact.',
        },
        takeaway: {
          vi: 'Tóm lược từ Tech Interview Handbook: với mỗi câu chuyện STAR, hãy dành ít nhất 1/3 thời lượng để nói về các lựa chọn đã loại bỏ và lý do.',
          en: 'Paraphrased from Tech Interview Handbook: spend a meaningful slice of every STAR story explaining the options you rejected and why.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Behavioral Interviews for Software Engineers',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
        resourceId: 'sd-tih-behavioral',
      },
      {
        id: 'w11-q2',
        quote: {
          vi: 'Mọi bài thiết kế sản phẩm phức tạp trên Hello Interview đều bám chung một xương sống 5 bước: Requirements → Core Entities → API → High-Level Design → Deep Dives — đi đúng nhịp giúp bạn không lạc đề và để dành đủ thời gian ghi điểm ở phần khó nhất.',
          en: 'Strong system design walkthroughs follow a repeatable five-step spine—Requirements, Core Entities, API, High-Level Design, and Deep Dives—preserving time for the hardest scaling bottlenecks.',
        },
        takeaway: {
          vi: 'Tóm lược từ Hello Interview Delivery Framework: giữ tốc độ HLD xong trước phút 25–27 để có trọn 15 phút đào sâu trade-off.',
          en: 'Paraphrased from Hello Interview: aim to finish HLD around minute 25–27 so you protect 15 minutes for deep dives.',
        },
        sourceName: 'Hello Interview',
        articleTitle: 'System Design in a Hurry — Delivery Framework',
        url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
        resourceId: 'sd-hello-delivery',
      },
    ],
    miniQuiz: [
      {
        id: 'w11-quiz-1',
        question: {
          vi: 'Trong thiết kế YouTube, tại sao ta dùng presigned URL để client upload trực tiếp lên S3 thay vì gửi multipart file qua backend API server?',
          en: 'In YouTube design, why use presigned URLs so clients upload directly to Object Storage instead of proxying through app servers?',
        },
        answer: {
          vi: 'File video rất lớn (hàng trăm MB tới nhiều GB). Đẩy qua app server sẽ chiếm hết băng thông mạng, thread worker và RAM, làm nghẽn cả các API nhẹ (like/comment/search). Presigned URL ủy quyền ghi tạm thời, giúp scale trực tiếp bằng hạ tầng S3.',
          en: 'Large video payloads saturate app server NIC bandwidth, threads, and memory, starving lightweight APIs. Presigned URLs grant scoped upload access straight into infinitely scalable Object Storage.',
        },
      },
      {
        id: 'w11-quiz-2',
        question: {
          vi: 'Trong Uber, tại sao không ghi tọa độ tài xế mỗi 4 giây thẳng xuống PostgreSQL với index B-Tree truyền thống?',
          en: 'In Uber, why avoid writing every driver GPS ping every 4 seconds directly into a B-Tree indexed PostgreSQL table?',
        },
        answer: {
          vi: 'Với 1 triệu tài xế đang hoạt động, tải ghi lên tới 250.000 writes/giây. Dữ liệu vị trí cũ nhanh chóng lỗi thời chỉ sau vài giây; ghi liên tục xuống disk B-Tree gây write amplification khổng lồ và thrashing index. Dùng in-memory/Redis Geo/H3 index cho live location và batch xuống storage lạnh cho analytics.',
          en: 'One million active drivers produce ~250k writes/sec of ephemeral coordinates. Continuous random disk updates thrash B-Tree indexes. Keep live positions in sharded Redis/in-memory H3 indexes and stream historical breadcrumbs asynchronously to analytics storage.',
        },
      },
      {
        id: 'w11-quiz-3',
        question: {
          vi: 'Trong Ad Click Aggregator, khái niệm "watermark" dùng để giải quyết vấn đề gì?',
          en: 'In an Ad Click Aggregator, what problem does a stream watermark solve?',
        },
        answer: {
          vi: 'Click từ điện thoại hoặc mạng di động thường đến trễ hoặc sai thứ tự so với thời điểm bấm thật (`event_time`). Watermark cho stream processor (Flink) biết nên chờ thêm bao lâu trước khi coi một cửa sổ thời gian là "đã hoàn tất" và chốt kết quả, đồng thời tách click quá trễ sang luồng đối soát batch.',
          en: 'Mobile clicks often arrive late or out of order relative to `event_time`. A watermark tells Flink how long to wait before closing a time window and emitting totals, routing ultra-late events to batch reconciliation.',
        },
      },
    ],
    resourceIds: [
      'sd-hello-breakdowns',
      'sd-hello-delivery',
      'sd-tih-behavioral',
      'sd-uber-blog',
      'sd-netflix-blog',
      'sd-kafka-intro',
    ],
  },

  // =========================================================================
  // WEEK 12 — TIMED MOCKS (CAPSTONE)
  // =========================================================================
  {
    week: 12,
    phase: 4,
    prerequisites: [9, 10, 11],
    readMinutes: 15,
    shortLabel: {
      vi: 'Mock 45 phút & Ngày phỏng vấn',
      en: '45-Min Mocks & Playbook',
    },
    mentalModel: {
      vi: 'Tuần cuối không còn là học lý thuyết mới — đây là giai đoạn rèn nhịp thời gian, sự bình tĩnh và khả năng điều phối cuộc hội thoại 45 phút. Coi interviewer như đồng đội đang cùng vẽ bảng trắng: đi nhanh phần cơ bản (Req 5p · Entities 2p · API 5p), dựng xong HLD chạy được trước phút 27, rồi chủ động đề xuất 2–3 điểm nghẽn thú vị nhất để cùng đào sâu trong 15 phút cuối.',
      en: 'Week 12 is not for cramming new theory—it trains pacing, composure, and collaborative whiteboarding inside a strict 45-minute clock. Treat the interviewer as a teammate: clear the basics swiftly (Req 5m · Entities 2m · API 5m), land a working HLD by minute 27, then proactively steer the final 15 minutes into the 2–3 hardest bottlenecks.',
    },
    analogy: {
      vi: 'Giống phi công bay mô phỏng trước ngày thi sát hạch: không có tình huống bất ngờ nào trong bài thật khiến bạn hoảng loạn vì bạn đã tự tay xử lý hết dưới áp lực đồng hồ đếm ngược.',
      en: 'Like a pilot running full-motion simulator drills before a checkride: clock pressure stops feeling scary once you have practiced navigating unexpected follow-ups end to end.',
    },
    diagramCaption: {
      vi: 'Đồng hồ phân bổ 45 phút theo Hello Interview Delivery Framework: 0–5 Req · 5–7 Entities · 7–12 API · 12–27 HLD · 27–42 Deep Dives · 42–45 Wrap-up.',
      en: '45-minute mock interview clock mapped to the Hello Interview framework: 0–5 Req · 5–7 Entities · 7–12 API · 12–27 HLD · 27–42 Deep Dives · 42–45 Wrap-up.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Phút 0–5: Đề bài rộng, mơ hồ ("Design Twitter" / "Design S3")',
          en: 'Min 0–5: Broad, ambiguous prompt ("Design Twitter" / "Design S3")',
        },
        pattern: 'Scope 3–4 FR + 3–4 NFR + Numbers',
        complexity: 'High leverage · Sets grading rubric',
        why: {
          vi: 'Chốt phạm vi sớm giúp tránh vẽ thừa những tính năng interviewer không quan tâm (vd quảng cáo, đăng ký tài khoản).',
          en: 'Tight scoping prevents burning 20 minutes on features the interviewer does not care about (auth, ads, settings).',
        },
      },
      {
        signal: {
          vi: 'Phút 12–27: Cần một sơ đồ chạy xuyên suốt trước khi tối ưu',
          en: 'Min 12–27: Need an end-to-end working diagram before optimizing',
        },
        pattern: 'MVP HLD First, Scale Second',
        complexity: 'Prevents half-finished boxes',
        why: {
          vi: 'Một hệ thống đơn giản chạy được 100% luồng ăn điểm cao hơn hẳn 10 mảnh Redis/Kafka rời rạc chưa nối dây.',
          en: 'A clean, complete end-to-end flow always scores higher than half-wired Kafka/Redis boxes left dangling at minute 40.',
        },
      },
      {
        signal: {
          vi: 'Phút 27–42: Đánh giá Senior/Staff qua điểm nghẽn thật',
          en: 'Min 27–42: Senior/Staff differentiation via hard bottlenecks',
        },
        pattern: '2–3 Targeted Deep Dives with Trade-offs',
        complexity: 'Shows depth & judgment',
        why: {
          vi: 'Thay vì đợi interviewer hỏi, hãy chỉ vào điểm yếu nhất trên hình (hot celebrity, double booking, metadata hotspot) và so sánh 2 phương án.',
          en: 'Call out the weakest link in your own diagram first, compare two concrete alternatives, and defend your pick with numbers.',
        },
      },
      {
        signal: {
          vi: 'Bị kẹt giữa chừng hoặc nhận câu hỏi phản biện bất ngờ',
          en: 'Stuck mid-interview or hit with a challenging pushback',
        },
        pattern: 'Restate Constraint → Think Aloud → Pivot',
        complexity: 'Keeps collaboration strong',
        why: {
          vi: 'Interviewer gợi ý không phải vì bạn trượt — họ đang kiểm tra khả năng tiếp thu và hiệu chỉnh thiết kế theo ràng buộc mới.',
          en: 'Pushback is a feature, not a fail signal—it tests whether you adapt calmly when real-world constraints shift.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Kịch bản tự kiểm tra 45 phút cho cả 7 bài Mock tuần 12',
        en: '45-Minute Timed Mock Runbook (Week 12 Capstone)',
      },
      code: `00:00 - 05:00 | Requirements & Scale
  - Confirm top 3-4 FRs (out-of-scope explicitly listed!)
  - State NFRs: Read/Write ratio, consistency model, p99 latency, durability, QPS.
  - Back-of-envelope: only compute numbers that CHANGE an architecture decision.

05:00 - 07:00 | Core Entities
  - List 3-5 core tables/objects & primary keys / partition keys.

07:00 - 12:00 | API Contract
  - Sketch 3-5 REST/gRPC endpoints with key params, pagination, Idempotency-Key.

12:00 - 27:00 | High-Level Design (Working End-to-End)
  - Draw minimal boxes fulfilling every FR first. Trace 1 write path + 1 read path out loud.

27:00 - 42:00 | Deep Dives (Proactive!)
  - Twitter/X : Celebrity fan-out hybrid, timeline pagination & cache warming.
  - Hotel     : Overbooking lock, dynamic pricing read path, search availability index.
  - Payment   : Double-entry ledger, PSP timeout/idempotency, reconciliation job.
  - LeetCode  : Untrusted code sandbox (gVisor/Firecracker), async judge queue, rate limit.
  - Msg Queue : Partitioned append-only log, consumer group rebalance, ISR/acks=all.
  - DoorDash  : Dual geo-matching (dasher+store), ETA prediction, order state Saga.
  - S3        : Metadata vs Data node split, Erasure Coding vs 3x rep, multipart upload.

42:00 - 45:00 | Wrap-up & Self-Review
  - Highlight monitoring SLIs, single points of failure removed, and next scaling step.`,
    },
    dryRun: {
      input: 'Mock 45 phút: "Design a Hotel Reservation System" — còn 18 phút nhưng mới vẽ xong HLD cơ bản.',
      steps: [
        {
          vi: 'Bước 1 — Check đồng hồ (Phút 27): Dừng vẽ thêm chi tiết phụ (như review ảnh, loyalty points). Nói rõ: "HLD đã chạy đủ luồng tìm kiếm và đặt phòng; giờ em muốn đào sâu 2 rủi ro lớn nhất: chống overbooking và tìm phòng trống nhanh."',
          en: 'Step 1 — Clock check (Min 27): Stop decorating secondary features (reviews, loyalty). Signpost clearly: "Core flows are complete; let’s dive into the two hardest risks: preventing overbooking and fast availability search."',
        },
        {
          vi: 'Bước 2 — Deep Dive 1 (Phút 27–34): Chỉ ra tại sao chỉ kiểm tra `available_rooms > 0` ở code sẽ overbook. Đưa ra 2 lựa chọn: (a) DB Transaction + Conditional UPDATE theo ngày `(hotel_id, room_type_id, date)` hoặc (b) Pessimistic lock `FOR UPDATE`, kèm lý do chọn (a) + Idempotency-Key + giữ phòng TTL 10 phút.',
          en: 'Step 2 — Deep Dive 1 (Min 27–34): Explain why read-then-write oversells. Compare conditional UPDATE per `(hotel_id, room_type_id, date)` against pessimistic `FOR UPDATE`, justifying conditional UPDATE + idempotency key + 10-min hold.',
        },
        {
          vi: 'Bước 3 — Deep Dive 2 (Phút 34–41): Giải thích Read/Write asymmetry (tìm phòng gấp ~100× đặt phòng). Phân tích cache availability ở Redis/Search index với chấp nhận hơi cũ (eventual consistency vài giây khi tìm), còn bước bấm Book mới kiểm tra strong consistency tại SQL.',
          en: 'Step 3 — Deep Dive 2 (Min 34–41): Contrast 100:1 read/write ratio. Cache slightly stale availability in Redis/search for fast browsing while enforcing strong consistency only on the final SQL reservation write.',
        },
        {
          vi: 'Bước 4 — Chốt (Phút 42–45): Tóm tắt 1 dòng về SLO, cảnh báo lỗi overbooking = 0 (critical invariant) và cảm ơn người phỏng vấn.',
          en: 'Step 4 — Wrap (Min 42–45): Recap key SLIs, highlight the zero-overbooking invariant, and note the next scaling bottleneck if QPS grows 10×.',
        },
      ],
      output: 'Bài mock giữ trọn nhịp 45 phút, có đủ luồng end-to-end, so sánh phương án rõ ràng và đạt tín hiệu Senior/Staff.',
    },
    pitfalls: [
      {
        vi: 'Dành 12 phút để nhân chia dung lượng đĩa vô nghĩa (số byte của cột `created_at`) trong khi vẫn chưa trả lời câu hỏi chính về bottleneck.',
        en: 'Burning 12 minutes calculating exact byte sizes of timestamp columns that never influence a single architectural decision.',
      },
      {
        vi: 'Im lặng vẽ suốt 10 phút không giải thích đang nghĩ gì: interviewer không thể cứu bạn khi đi chệch hướng nếu họ không nghe thấy dòng suy nghĩ của bạn.',
        en: 'Drawing silently for 10 minutes: interviewers cannot nudge you away from rabbit holes if they cannot hear your reasoning.',
      },
      {
        vi: 'Quá sa đà vào tên thương hiệu công nghệ ("em dùng Kubernetes + Kafka + Flink + Cassandra") mà không giải thích *tại sao* dữ liệu/tải này cần đúng thứ đó.',
        en: 'Name-dropping buzzwords ("Kafka + Flink + Cassandra") without connecting each component to an explicit requirement or bottleneck.',
      },
      {
        vi: 'Ôm đồm cố sửa hết mọi góp ý nhỏ rồi bỏ trống phần deep dives quan trọng nhất. Hãy học cách "park" các ý phụ một cách lịch sự và quay lại trục chính.',
        en: 'Letting minor side-questions hijack the clock and starve Deep Dives—politely park non-core details and protect your timeline.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w12-pacing-rubric',
        title: {
          vi: 'Rubric chấm điểm ngầm & Cách phân bổ năng lượng trong 45 phút',
          en: 'What Interviewers Actually Grade in 45 Minutes',
        },
        explanation: {
          vi: 'Phỏng vấn System Design không có một "đáp án duy nhất đúng" như LeetCode. Người phỏng vấn chấm theo 4 trục: (1) Problem Navigation (có chốt đúng FR/NFR và scope không?); (2) High-Level Design (các khối nối với nhau có logic và phủ hết luồng không?); (3) Technical Depth (có nhìn thấy bottleneck thật và đề xuất giải pháp thực tế không?); (4) Communication & Collaboration (có nói chuyện rành mạch, chịu lắng nghe và nêu rõ trade-off không?).',
          en: 'System design lacks a single passing test suite. Rubrics grade four axes: (1) Problem Navigation (did you scope FR/NFR clearly?); (2) Solution Design (do boxes connect cleanly end to end?); (3) Technical Depth (did you uncover real bottlenecks with realistic solutions?); (4) Communication (did you collaborate, listen, and justify trade-offs?).',
        },
        bullets: [
          {
            vi: 'Signposting: luôn báo trước bước tiếp theo ("Em sẽ mất 3 phút liệt kê API trước khi vẽ HLD") để người phỏng vấn dễ theo dõi.',
            en: 'Signpost transitions ("I’ll spend 3 minutes on APIs before moving to the HLD") so the interviewer tracks your pace effortlessly.',
          },
          {
            vi: 'Số liệu phải dẫn tới quyết định: "100k QPS ghi → 1 instance Postgres không đủ → cần shard hoặc queue đệm ghi."',
            en: 'Tie every number to a decision: "100k write QPS exceeds a single Postgres primary → shard by user_id or buffer writes asynchronously."',
          },
          {
            vi: 'Nói trước điểm yếu của giải pháp mình chọn: chủ động nêu nhược điểm luôn gây ấn tượng mạnh hơn để interviewer vặn ra.',
            en: 'Name the flaws of your own choice first—proactive trade-off honesty beats getting cornered by follow-up questions.',
          },
        ],
        keyInsight: {
          vi: 'Điểm cao nhất không thuộc về kiến trúc phức tạp nhất — mà thuộc về kiến trúc *đơn giản nhất đáp ứng đủ NFR* kèm sự hiểu biết sắc bén về điểm gãy kế tiếp.',
          en: 'The highest scores go to the *simplest design meeting all NFRs*, paired with sharp awareness of where it breaks next at 10× scale.',
        },
      },
      {
        id: 'w12-cluster-a-product',
        title: {
          vi: 'Cụm Mock A: Twitter/X, Hotel Reservation, Payment & DoorDash',
          en: 'Mock Cluster A: Twitter/X, Hotel, Payment & DoorDash',
        },
        explanation: {
          vi: 'Bốn bài này kiểm tra khả năng xử lý bất đối xứng tải đọc/ghi, tranh chấp dữ liệu và tính toàn vẹn nghiệp vụ. Trong Twitter/X, chìa khóa là hybrid fan-out (push cho user thường, pull cho celebrity >100k follower). Trong Hotel và DoorDash, trọng tâm là đồng bộ trạng thái xuyên suốt (inventory hold / Saga state machine) và tốc độ tìm kiếm. Trong Payment, tuyệt đối nhấn mạnh idempotency, double-entry ledger, PSP webhooks bất đồng bộ và reconciliation.',
          en: 'These four mocks test read/write asymmetry, contention, and business integrity. Twitter/X hinges on hybrid fan-out (push for regular accounts, pull for celebrities). Hotel and DoorDash emphasize availability/geo queries plus strict state transitions (holds and Saga steps). Payment tests idempotency keys, append-only double-entry ledgers, async PSP webhooks, and reconciliation.',
        },
        bullets: [
          {
            vi: 'Twitter/X: nhớ phân biệt celebrity follower graph, cold user cache warming và cursor pagination theo Snowflake ID.',
            en: 'Twitter/X: highlight celebrity hybrid fan-out, cache warming for inactive users, and Snowflake cursor pagination.',
          },
          {
            vi: 'Hotel: chú ý khái niệm "overbooking buffer" (khách sạn thường đặt 105% chủ ý) và cách đặt bảng `(hotel_id, room_type_id, date)`.',
            en: 'Hotel: model per-day room inventory cleanly and note optional intentional overbooking ratios at the business layer.',
          },
          {
            vi: 'Payment: không bao giờ lưu thẳng số thẻ thô (PAN) — token hóa qua PSP để giảm phạm vi PCI-DSS.',
            en: 'Payment: tokenize card details via the PSP rather than storing raw PANs to minimize PCI-DSS scope.',
          },
        ],
        keyInsight: {
          vi: 'Khi thấy bất kỳ bài nào có yếu tố "tiền", "đặt chỗ" hoặc "ghép đơn", hãy mặc định mở Deep Dive bằng **idempotency + state machine + race condition**.',
          en: 'Whenever money, reservations, or dispatch appear, anchor your deep dives in **idempotency, state machines, and race-condition safety**.',
        },
      },
      {
        id: 'w12-cluster-b-infra',
        title: {
          vi: 'Cụm Mock B: LeetCode, Distributed Message Queue & Object Storage (S3)',
          en: 'Mock Cluster B: LeetCode, Message Queue & Object Storage',
        },
        explanation: {
          vi: 'Ba bài hạ tầng này thử thách kiến thức hệ điều hành, lưu trữ bền vững và bảo mật cô lập. LeetCode buộc bạn giải bài toán thực thi mã độc không tin cậy bằng container/microVM (Firecracker/gVisor, cgroups, chặn mạng, timeout cứng). Message Queue xoay quanh thiết kế append-only log chia partition trên disk tuần tự (như Kafka), replication ISR và consumer group rebalance. S3 tách bạch Data Node (lưu khối dữ liệu lớn + Erasure Coding) với Metadata Service (ánh xạ bucket/key → chunks).',
          en: 'These three infrastructure mocks probe OS isolation, sequential storage, and durability. LeetCode centers on sandboxing untrusted code (Firecracker/gVisor, cgroups, seccomp, disabled egress). Message Queue examines partitioned append-only logs, sequential disk I/O, ISR replication, and consumer-group rebalancing. Object Storage (S3) splits the metadata lookup plane from durable chunked data nodes protected by Erasure Coding.',
        },
        bullets: [
          {
            vi: 'LeetCode: hàng đợi tách riêng `run` (interactive nhanh) vs `submit` (chấm đầy đủ) và `contest` spike (autoscale warm pool container).',
            en: 'LeetCode: separate fast interactive `run` queues from heavy `submit` pools and pre-warmed contest sandboxes.',
          },
          {
            vi: 'Message Queue: page cache + zero-copy (`sendfile`) giải thích tại sao đọc từ disk tuần tự vẫn đạt GB/s.',
            en: 'Message Queue: OS page cache + `sendfile` zero-copy explains how sequential disk logs achieve multi-GB/s throughput.',
          },
          {
            vi: 'S3 Durability (11 nines = 99.999999999%): so sánh 3× replication (200% overhead, đọc nhanh) vs Erasure Coding (vd 8+4 chỉ 50% overhead, tiết kiệm chi phí lưu trữ lạnh).',
            en: 'S3 durability (11 nines): compare 3× replication (200% overhead, simple recovery) vs Reed-Solomon Erasure Coding (e.g., 8+4 = 50% overhead).',
          },
        ],
        keyInsight: {
          vi: 'Đừng vẽ Kafka hay S3 như hộp đen — trong bài infra, chính *cấu trúc file trên đĩa, cô lập bảo mật và chi phí replication/erasure coding* là thứ ghi điểm tuyệt đối.',
          en: 'In infrastructure prompts, never treat queues or object stores as black boxes—open the hood to disk layout, isolation boundaries, and durability math.',
        },
      },
      {
        id: 'w12-interview-day-playbook',
        title: {
          vi: 'Interview-Day Playbook: Tự tin vào phòng thi',
          en: 'Interview-Day Playbook & Post-Mock Retrospective',
        },
        explanation: {
          vi: 'Ngày thi thật, sự gọn gàng của tư duy thắng áp lực tâm lý. Chuẩn bị sẵn Excalidraw (hoặc công cụ whiteboard công ty yêu cầu), chuột và màn hình rộng; giữ một tờ giấy ghi khung 5 bước bên cạnh để không quên checkpoint. Ngay sau mỗi bài mock trong tuần 12, viết đúng 3 gạch đầu dòng retrospective: chỗ nào bị chậm giờ, chỗ nào mình nói mơ hồ, và lần sau sẽ cải thiện đúng 1 hành động cụ thể gì.',
          en: 'On interview day, calm structure beats last-minute cramming. Pre-test Excalidraw/whiteboard tooling, keep a crisp 5-step timing card beside your monitor, and rehearse out loud. After each Week 12 mock, write a 3-bullet retro: where pacing slipped, which trade-off sounded vague, and one concrete habit to tighten before the next session.',
        },
        bullets: [
          {
            vi: '24h trước buổi phỏng vấn: nghỉ ngơi, xem lại 1 lượt bảng Latency Numbers & cheat-sheet trade-off thay vì cày đề mới đến khuya.',
            en: 'In the final 24 hours, skim latency/capacity rules of thumb and past retros—skip late-night cramming.',
          },
          {
            vi: 'Nếu bị đứt mạch hoặc nhớ nhầm số liệu, đừng hoảng: ước lượng lại công khai theo bậc độ lớn (orders of magnitude) là hoàn toàn ổn.',
            en: 'If you blank on a number, openly re-derive it by orders of magnitude—interviewers reward clear sanity checks over memorized digits.',
          },
          {
            vi: 'Dành 5 phút cuối đặt câu hỏi thông minh về kiến trúc thực tế của team (scaling pain hiện tại, văn hóa on-call/SLO).',
            en: 'Save 5 minutes for thoughtful architecture questions about the team’s real bottlenecks, incident reviews, or SLO culture.',
          },
        ],
        keyInsight: {
          vi: 'Kỹ năng phỏng vấn là kỹ năng biểu diễn có kỷ luật: tập luyện đúng nhịp 45 phút với đồng hồ chạy sẽ biến kiến thức của 12 tuần thành phản xạ tự nhiên.',
          en: 'Interviewing is a paced performance skill: rehearsing under a live 45-minute clock turns 12 weeks of study into calm muscle memory.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w12-q1',
        quote: {
          vi: 'Tập trung giải quyết các câu hỏi khó nhất thay vì vẽ đẹp mọi chi tiết ngoại vi; hầu hết ứng viên trượt vì hết giờ trước khi chạm tới phần Deep Dives.',
          en: 'Optimize your clock for the hardest architectural challenges rather than polishing peripheral boxes; most candidates run short on time before reaching Deep Dives.',
        },
        takeaway: {
          vi: 'Tóm lược từ Hello Interview Delivery Framework: bấm giờ thật nghiêm ở mốc phút 27 trong cả 7 buổi mock tuần này.',
          en: 'Paraphrased from Hello Interview: enforce a strict minute-27 HLD checkpoint during all seven Week 12 mocks.',
        },
        sourceName: 'Hello Interview',
        articleTitle: 'Delivery Framework — Pacing Your 45-Minute Interview',
        url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
        resourceId: 'sd-hello-delivery',
      },
      {
        id: 'w12-q2',
        quote: {
          vi: 'Chuẩn bị kỹ câu chuyện STAR gắn với số liệu và phản tư (reflection) giúp bạn trả lời nhất quán dù bị hỏi xoáy vào áp lực hay mâu thuẫn nhóm.',
          en: 'Preparing concrete STAR stories anchored by metrics and reflection keeps behavioral answers crisp even under follow-up probing on conflict or failure.',
        },
        takeaway: {
          vi: 'Tóm lược từ Tech Interview Handbook: luyện nói to mỗi mock + 1 câu chuyện behavioral để sẵn sàng trọn gói vòng phỏng vấn.',
          en: 'Paraphrased from Tech Interview Handbook: practice out loud so both technical trade-offs and behavioral stories land effortlessly.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Behavioral Interview Preparation Guide',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
        resourceId: 'sd-tih-behavioral',
      },
    ],
    miniQuiz: [
      {
        id: 'w12-quiz-1',
        question: {
          vi: 'Nếu đến phút 28 của buổi mock 45 phút mà bạn vẫn còn chưa vẽ xong API và HLD, bạn nên xử lý thế nào?',
          en: 'If you hit minute 28 of a 45-minute mock and still haven’t finished the API and HLD, how should you recover?',
        },
        answer: {
          vi: 'Chủ động rút gọn ngay: tóm tắt API chỉ với 2 endpoint cốt lõi trong 60 giây, vẽ ngay xương sống HLD tối thiểu để hoàn tất write/read path rồi chuyển thẳng sang 1 Deep Dive quan trọng nhất để vẫn có tín hiệu chiều sâu trước khi hết giờ.',
          en: 'Pivot decisively: summarize just two core endpoints in 60 seconds, finish a minimal working HLD covering one read and one write path, and immediately open the single highest-value Deep Dive.',
        },
      },
      {
        id: 'w12-quiz-2',
        question: {
          vi: 'Trong bài Design Object Storage (S3), tại sao Erasure Coding (8+4) thường được ưu tiên hơn 3× replication cho dữ liệu lạnh quy mô lớn?',
          en: 'In designing Object Storage (S3), why is Erasure Coding (e.g., 8+4) often favored over 3× replication for large-scale cold storage?',
        },
        answer: {
          vi: '3× replication tốn 200% dung lượng phụ (tổng 300%). Erasure Coding 8+4 chia object thành 8 khối dữ liệu + 4 khối parity, chịu hỏng tối đa 4 node bất kỳ mà chỉ tốn 50% dung lượng phụ (tổng 150%), tiết kiệm hàng triệu USD ổ cứng dù CPU giải mã và độ trễ tái tạo cao hơn.',
          en: '3× replication imposes 200% storage overhead (300% total). An 8+4 Erasure Coding scheme tolerates up to 4 simultaneous failures at only 50% overhead (150% total), slashing disk cost at the trade-off of higher CPU and rebuild latency.',
        },
      },
      {
        id: 'w12-quiz-3',
        question: {
          vi: 'Trong bài Design LeetCode, nêu 3 lớp cô lập tối thiểu khi chạy code không tin cậy từ người dùng.',
          en: 'In designing LeetCode, name three mandatory isolation layers for executing untrusted user code.',
        },
        answer: {
          vi: '(1) Sandbox mạnh (microVM Firecracker hoặc gVisor thay vì container Docker trần chia sẻ kernel); (2) Giới hạn tài nguyên cứng (cgroups cho CPU/RAM, disk quota, timeout kill); (3) Chặn hoàn toàn mạng ra ngoài (no outbound egress), read-only filesystem và syscall filter (seccomp).',
          en: '(1) Strong sandbox (Firecracker microVM or gVisor instead of bare Docker sharing the host kernel); (2) Strict resource limits (cgroups CPU/RAM, disk quota, wall-clock timeout); (3) Zero outbound network access, read-only rootfs, and seccomp syscall filtering.',
        },
      },
    ],
    resourceIds: [
      'sd-hello-delivery',
      'sd-hello-breakdowns',
      'sd-primer',
      'sd-tih-behavioral',
      'sd-excalidraw',
      'sd-sre-slo',
    ],
  },
];
