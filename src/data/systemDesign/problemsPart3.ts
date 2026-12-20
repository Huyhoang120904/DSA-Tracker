import { DesignProblem } from '../types';

export const SD_PROBLEMS_PART_3: DesignProblem[] = [
  // =========================================================================
  // WEEK 9 — CONTENTION & DISTRIBUTED TRANSACTIONS (dayIndex 56..62)
  // =========================================================================
  {
    kind: 'design',
    id: 'sd-w9-optimistic-pessimistic',
    week: 9,
    dayIndex: 56,
    slotType: 'weekday',
    title: 'Optimistic vs pessimistic concurrency',
    difficulty: 'Medium',
    topic: 'Contention & Distributed Transactions',
    pattern: 'Version CAS vs Row Lock vs Atomic Conditional UPDATE',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
    referenceSource: 'PostgreSQL Docs — Transaction Isolation',
    prompt:
      'Compare and design concurrency control for two contrasting endpoints in one e-commerce backend: (A) collaborative product catalog editing (rare simultaneous edits) and (B) deducting inventory during a flash sale (extreme contention on one SKU).',
    functionalRequirements: [
      'Prevent lost updates when two admins concurrently edit the same product description.',
      'Guarantee stock count never drops below zero when thousands of buyers race for the last 10 units.',
      'Return clear conflict errors (409 Conflict) so clients can refresh or retry deterministically.',
    ],
    nonFunctionalRequirements: [
      'Zero overselling (strict invariant: stock >= 0) under concurrent load.',
      'Catalog edits achieve p99 < 150 ms without holding DB locks across human think time.',
      'Flash-sale checkout degrades gracefully without exhausting DB connection pools.',
    ],
    estimation:
      'Catalog edits: ~50k edits/day (~0.6 QPS avg, ~5 QPS peak) across 2M SKUs -> collision probability < 0.01%. Flash sale: 10,000 checkout attempts in 2 s (~5,000 QPS peak) hitting 1 hot SKU row. At 0.5 ms per atomic row update, a single Postgres row caps near ~2,000 updates/s before queueing dominates -> requires admission control or sharded inventory buckets.',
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
      'Expose ETag/version numbers on catalog GET responses and require `If-Match` / `version` on PATCH writes (Optimistic Concurrency Control).',
      'Route low-contention edits through version-checked UPDATE statements that execute in one DB round-trip without upfront locks.',
      'For single-SKU checkout, replace read-then-write checks with an atomic conditional UPDATE or short `SELECT ... FOR UPDATE` inside a single DB transaction.',
      'When hot-row contention exceeds ~1,000 updates/s, split the SKU stock across N buckets (e.g., 16 rows) or serialize admission via Redis/queue before hitting SQL.',
    ],
    deepDives: [
      {
        question: 'Why does pure Optimistic Locking collapse during a flash sale?',
        answer:
          'If 500 concurrent requests read `version = 10` on the same SKU, all 500 submit UPDATEs and 499 receive `0 rows affected`. Naive retries trigger a feedback storm that burns DB CPU and connection slots while making almost zero forward progress. Pessimistic locking, atomic conditional UPDATEs, or Redis-backed admission queues serialize work cleanly.',
      },
      {
        question: 'How does bucketed inventory trade accuracy for throughput?',
        answer:
          'Splitting 1,600 units into 16 rows of 100 units boosts write parallelism by ~16x because buyers hit random buckets. The trade-off is a false "sold out" risk near the end when one bucket hits 0 while others still hold stock—mitigate by probing another bucket on zero rows or merging buckets once total remaining drops below a threshold.',
      },
      {
        question: 'When is `SELECT ... FOR UPDATE` actually better than an atomic conditional UPDATE?',
        answer:
          'Use `SELECT ... FOR UPDATE` when business rules require inspecting multiple related rows before writing (e.g., checking user balance, coupon eligibility, and stock together). For single-row invariant enforcement (`qty >= 1`), an atomic conditional UPDATE holds the lock for microseconds and skips an extra round-trip.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-cache-redis', 'bb-api-gateway'],
    hint: 'Always ask: "What is the collision probability on one row?" Rare collisions favor OCC (version/ETag); hot rows favor atomic conditional UPDATE, FOR UPDATE, or sharded buckets.',
    edgeCases: [
      'Deadlocks when locking multiple SKUs in different orders across carts (always sort SKU IDs before locking).',
      'Holding `SELECT ... FOR UPDATE` while making an external HTTP call to a payment provider (pool exhaustion).',
      'PostgreSQL READ COMMITTED vs REPEATABLE READ serialization failures requiring bounded retry logic.',
      'Stale ETag values cached at a CDN or reverse proxy blocking legitimate edits.',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w9-distributed-locks',
    week: 9,
    dayIndex: 57,
    slotType: 'weekday',
    title: 'Distributed locks, leases & fencing tokens',
    difficulty: 'Medium',
    topic: 'Contention & Distributed Transactions',
    pattern: 'Lease Lock + Monotonic Fencing Token',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html',
    referenceSource: 'Martin Kleppmann — How to do distributed locking',
    prompt:
      'Design a distributed lock mechanism used by billing workers so that at most one worker runs an invoice-generation job per tenant, even if a worker crashes, hangs in a GC pause, or experiences a network partition.',
    functionalRequirements: [
      'Acquire a named exclusive lock with a configurable lease TTL.',
      'Safely release or renew (heartbeat) a lock only if the caller still owns it.',
      'Prevent a paused/stale lock holder from corrupting invoice storage after its lease expires.',
    ],
    nonFunctionalRequirements: [
      'Safety (correctness): zero duplicate invoice writes caused by zombie workers.',
      'Liveness: dead workers release locks automatically within the lease window (e.g., 30 s).',
      'Lock acquire/release latency p99 < 20 ms inside the same region.',
    ],
    estimation:
      '500k active tenants generating daily/monthly invoices -> peak ~2,000 lock acquire/sec and ~2,000 renewals/sec (~4,000 ops/sec). A 3-node etcd or Raft-backed coordination cluster comfortably handles ~10k–20k linearizable writes/sec with < 5 ms intra-AZ commit latency. Lock metadata: 500k * 200 B = 100 MB RAM.',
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
      'Workers request an exclusive lease keyed by `(tenant_id, billing_period)` from a linearizable coordination store (etcd/ZooKeeper/Postgres row).',
      'The coordination store grants a lease TTL (e.g., 30 s) and returns a monotonically increasing `fencing_token` (e.g., etcd revision or DB sequence).',
      'Workers run a background lease-renewal loop (every TTL/3 = 10 s) and abort locally if renewal fails.',
      'Every write to the invoice database carries `fencing_token`; the database atomically rejects any write with a token less than or equal to the highest token already applied.',
    ],
    deepDives: [
      {
        question: 'Why does Redis `SET key owner NX PX 30000` fall short for correctness locks?',
        answer:
          'First, asynchronous leader-follower replication in Redis can lose a freshly acquired lock on failover, granting two clients the same lock simultaneously. Second, even with Redlock, a stop-the-world GC pause on Client 1 longer than 30 s lets Client 2 acquire the lock while Client 1 wakes up believing it still holds ownership. Only a monotonic fencing token validated by the target storage prevents silent corruption.',
      },
      {
        question: 'Efficiency locks vs correctness locks — when is plain Redis actually fine?',
        answer:
          'If a lock only prevents wasting compute (e.g., avoiding two workers generating the same harmless cache warm-up or email digest that is already deduplicated downstream), Redis `SET NX PX` + Lua compare-and-delete is fast, simple, and completely appropriate. Reserve etcd/ZooKeeper + fencing tokens for safety-critical mutations.',
      },
    ],
    buildingBlocks: ['bb-coordination', 'bb-sql-db', 'bb-cache-redis'],
    hint: 'Separate the two jobs: TTL leases guarantee liveness (dead workers do not hang forever); storage-validated fencing tokens guarantee safety (paused workers cannot overwrite new ones).',
    edgeCases: [
      'Client 1 releasing Client 2’s lock after expiry (always compare-and-delete by `owner_id` token).',
      'NTP wall-clock jumps causing premature lease expiry (use monotonic clocks on lease checks).',
      'Split-brain network partition isolating a worker from the coordination store while still able to reach the DB.',
      'Long job execution exceeding TTL when renewal thread is blocked by the same GC pause.',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w9-2pc-vs-saga',
    week: 9,
    dayIndex: 58,
    slotType: 'weekday',
    title: '2PC vs Saga (orchestration vs choreography)',
    difficulty: 'Medium',
    topic: 'Contention & Distributed Transactions',
    pattern: 'Saga Orchestration + Compensating Actions',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://microservices.io/patterns/data/saga.html',
    referenceSource: 'Microservices.io — Saga Pattern',
    prompt:
      'Design a cross-service booking transaction spanning three microservice-owned databases (Order, Flight Inventory, and Payment) and justify why you reject 2PC in favor of a Saga, choosing between orchestration and choreography.',
    functionalRequirements: [
      'Coordinate Reserve Seat -> Charge Payment -> Confirm Order across independent databases.',
      'Automatically release the reserved seat and mark the order FAILED if payment is declined.',
      'Allow operators to inspect the exact step and recovery status of any stuck booking.',
    ],
    nonFunctionalRequirements: [
      'No cross-service DB locks held during external payment provider calls.',
      'Eventual consistency within < 5 s for normal bookings and automatic compensation retries.',
      'Every step and compensating action is idempotent across message redeliveries.',
    ],
    estimation:
      '1M bookings/day (~12 bookings/s avg, ~120 bookings/s peak). Each booking emits ~4–6 internal commands/events -> ~720 msg/s peak through Kafka/queues. Saga state table: 1M rows/day * 500 B ≈ 500 MB/day (~180 GB/year uncompressed, easily managed with archival after 90 days).',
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
      'Choose an **Orchestration Saga** backed by a persistent state table (or workflow engine like Temporal) so all transitions live in one inspectable state machine.',
      'Write each local DB change and outgoing step command atomically using the Transactional Outbox pattern to avoid dual-write bugs.',
      'Classify steps: `ReserveSeat` (compensatable), `ChargePayment` (pivot step — point of no return), and `SendTicketEmail` (retryable until done).',
      'On payment decline, the orchestrator dispatches `ReleaseSeat` (compensating action) with retries + DLQ until the seat returns to `AVAILABLE`.',
    ],
    deepDives: [
      {
        question: 'Why is Two-Phase Commit (2PC) a poor fit across microservices?',
        answer:
          '2PC is a blocking protocol: during the Prepare phase every database holds row locks and waits for the coordinator’s Commit/Abort decision. If the coordinator crashes or network latency spikes (especially with an external PSP), participants stay locked indefinitely, killing availability and creating tight coupling across service boundaries. It remains useful inside a single sharded NewSQL DB (like Spanner), rarely across HTTP microservices.',
      },
      {
        question: 'Orchestration vs Choreography — what changes if you add Hotel and Car Rental?',
        answer:
          'With 2–3 steps, Choreography (services emitting events directly) keeps services decoupled. At 5+ services with branching compensation rules, Choreography turns into implicit spaghetti where nobody can trace which event triggers what without reading every repo. Orchestration centralizes the workflow graph, makes dead-end states obvious, and prevents cyclic event dependencies.',
      },
      {
        question: 'How do you handle the lack of Isolation (dirty reads) in a Saga?',
        answer:
          'Use semantic countermeasures: expose explicit intermediate states (`PENDING` / `RESERVED`) instead of flipping directly to `CONFIRMED`, attach a version/lock flag so concurrent sagas cannot double-book the same seat, and run periodic reconciliation sweeps for sagas stuck in `PENDING` beyond a threshold.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-message-queue', 'bb-event-stream'],
    hint: 'Always classify Saga steps as Compensatable, Pivot, or Retryable, and pair every step with a transactional outbox + idempotency key.',
    edgeCases: [
      'Compensating action (`ReleaseSeat`) fails transiently and must be retried safely via DLQ.',
      'Out-of-order reply arriving after a step already timed out and compensated.',
      'Crash of the orchestrator right between committing local state and publishing the next command (solved via outbox).',
      'Two concurrent sagas trying to reserve the same seat while both observe `PENDING`.',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w9-idempotent-payments',
    week: 9,
    dayIndex: 59,
    slotType: 'weekday',
    title: 'Idempotent, exactly-once-effect payments',
    difficulty: 'Medium',
    topic: 'Contention & Distributed Transactions',
    pattern: 'Idempotency Key + Double-Entry Ledger',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://stripe.com/blog/idempotency',
    referenceSource: 'Stripe Engineering — Designing robust APIs with idempotency',
    prompt:
      'Design a charge API endpoint (`POST /v1/charges`) that guarantees a customer is charged exactly once even under client retries, load-balancer failovers, duplicate webhooks, and PSP timeouts.',
    functionalRequirements: [
      'Accept client-supplied `Idempotency-Key` headers on every mutating charge request.',
      'Return the identical original response (status + body) when a completed key is replayed.',
      'Reject key reuse with a mismatched request body (e.g., different amount or currency) with 422.',
      'Record immutable double-entry ledger entries for every settled charge and refund.',
    ],
    nonFunctionalRequirements: [
      'Zero double-charges (strict exactly-once financial effect).',
      'Idempotency keys retained for at least 24–72 hours for safe retries.',
      'Strong ACID consistency inside the internal ledger database.',
    ],
    estimation:
      '5M charges/day (~58 QPS avg, ~600 QPS peak). Idempotency record ≈ 1 KB -> 5M * 1 KB = 5 GB/day (~15 GB rolling 72h TTL window in Postgres partition or fast KV). Double-entry ledger inserts 2 rows/charge = 10M rows/day (~200 B/row = 2 GB/day, ~730 GB/year).',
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
      'Inside a DB transaction, atomically insert `(merchant_id, idempotency_key)` with `status = STARTED` and `sha256(body)` before doing any external side effects.',
      'Forward the same deterministic idempotency token downstream to the external PSP so a network timeout retry never charges the card twice on the PSP side.',
      'When the PSP responds (or confirms via webhook), atomically update payment status, append paired debit/credit rows to the double-entry ledger, and persist the final HTTP response on the idempotency row.',
      'Run a nightly reconciliation job comparing internal ledger totals against PSP settlement files to catch any silent drift.',
    ],
    deepDives: [
      {
        question: 'What happens if the app server crashes right after the PSP charges the card but before our DB commits?',
        answer:
          'Because the idempotency row remains in `STARTED` (or `UNKNOWN`) and we persisted the outbound `psp_idempotency_key`, either the client’s retry or a background sweeper queries the PSP’s GET status endpoint (never re-submitting blindly) and finalizes the local payment + ledger rows cleanly.',
      },
      {
        question: 'Why use an append-only double-entry ledger instead of `UPDATE wallets SET balance = balance + X`?',
        answer:
          'In-place balance overwrites destroy audit history and hide bugs. A double-entry ledger appends paired immutable entries whose sum equals zero (`SUM(debits) == SUM(credits)`), letting auditors trace every cent and fix errors via reversing entries instead of mutating history.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-api-gateway', 'bb-message-queue'],
    hint: 'Remember the golden rule of payments: client generates the Idempotency-Key BEFORE sending, server claims it with a unique DB constraint BEFORE calling the PSP, and a reconciliation batch verifies the truth.',
    edgeCases: [
      'Concurrent identical requests arriving at two stateless servers at the exact same millisecond (unique DB index resolves winner).',
      'Client accidentally reusing the same key with a different charge amount (return 422).',
      'Duplicate or out-of-order PSP webhooks (deduplicate by `event_id` and guard state transitions monotonically).',
      'Server-side generated idempotency keys (bug: creates a new key on every client retry).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w9-inventory-holds-ttl',
    week: 9,
    dayIndex: 60,
    slotType: 'weekday',
    title: 'Inventory holds with TTL',
    difficulty: 'Medium',
    topic: 'Contention & Distributed Transactions',
    pattern: 'Two-Phase Reservation (AVAILABLE → HELD → SOLD) + Lazy Expiry',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
    referenceSource: 'PostgreSQL Docs — Locking & Concurrency',
    prompt:
      'Design a reservation hold subsystem for an airline or event platform where customers hold a seat/item for 10 minutes during checkout and abandoned holds automatically return to available stock.',
    functionalRequirements: [
      'Create a temporary 10-minute hold on one or more seats/items atomically.',
      'Convert an active hold to a confirmed sale when payment succeeds.',
      'Release holds immediately on user cancellation or automatically after TTL expiry.',
    ],
    nonFunctionalRequirements: [
      'Zero double-allocation of the same seat even right at the expiration boundary.',
      'Expired seats become visible and bookable again within seconds.',
      'High availability on browsing read path without stalling on checkout writes.',
    ],
    estimation:
      'Major drop: 20,000 seats, 100k concurrent shoppers generating ~5,000 hold attempts/sec peak and ~50k availability reads/sec. Storing hold records in Postgres/Redis: 20k seats * 256 B ≈ 5 MB hot working set — easily fits in RAM while Postgres remains source of truth.',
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
      'Model seat inventory as a strict 3-state machine (`AVAILABLE → HELD → SOLD`) with `hold_expires_at` enforced on the server clock.',
      'Execute multi-seat holds inside one transaction using atomic conditional UPDATE sorted by `seat_id` to prevent partial holds and deadlocks.',
      'Combine **lazy expiry** (treating `status = HELD AND hold_expires_at < NOW()` as available in queries) with an async background sweeper (or Redis keyspace/delay queue) that resets stale rows and updates read caches.',
      'Add a 30-second server grace window before hard-releasing holds so a payment submitted at countdown `0:01` can finish safely.',
    ],
    deepDives: [
      {
        question: 'Redis TTL vs PostgreSQL `hold_expires_at` — where should the source of truth live?',
        answer:
          'Redis `SET NX EX 600` is blazing fast for absorbing huge flash-sale bursts and rejecting duplicate clicks at the edge. However, Redis keyspace notifications are best-effort (at-most-once) and async failover can drop locks. Keep PostgreSQL’s unique constraint / conditional `hold_expires_at` as the authoritative source of truth on final checkout conversion.',
      },
      {
        question: 'What happens if a user pays at 9:59 and the payment webhook arrives at 10:05 after the hold expired?',
        answer:
          'Check seat state inside the confirmation transaction: if the seat is still `AVAILABLE` (nobody grabbed it), re-acquire and mark `SOLD`. If another buyer already bought it, trigger an automatic refund Saga step and notify the customer immediately rather than overselling.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-cache-redis', 'bb-message-queue'],
    hint: 'Never rely solely on a cron sweeper to expire holds — add lazy expiry checks directly into your SELECT/UPDATE WHERE clause so expired items unlock instantaneously.',
    edgeCases: [
      'Partial multi-seat hold (user requests A12 & A13, A13 taken -> must roll back A12 atomically).',
      'Bot hoarding inventory by endlessly creating and abandoning holds (cap holds per user + require auth/CAPTCHA).',
      'Clock skew between app servers and DB (always compute `hold_expires_at` using DB `NOW()`).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w9-online-auction',
    week: 9,
    dayIndex: 61,
    slotType: 'saturday',
    title: 'Design an Online Auction (bid contention)',
    difficulty: 'Hard',
    topic: 'Contention & Distributed Transactions',
    pattern: 'Partitioned Serial Bid Validation + Real-Time Fan-Out',
    exerciseType: 'drill',
    timeboxMinutes: 45,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview — System Design Breakdowns',
    prompt:
      'Design a real-time online auction platform (eBay/StockX-style) handling sniping bursts in the final 10 seconds of popular auctions with strict bid ordering, anti-sniping extensions, and live outbid updates.',
    functionalRequirements: [
      'Place a bid on an active auction; reject bids that are not strictly higher than `current_price + min_increment`.',
      'Support proxy (auto) bidding up to a user’s hidden maximum bid.',
      'Push live highest-bid updates to thousands of viewers watching an auction.',
      'Close auctions deterministically at `end_time` (with optional soft-close extension for last-second bids) and notify the winner.',
    ],
    nonFunctionalRequirements: [
      'Strong consistency and strict total ordering of accepted bids per `auction_id`.',
      'Low latency bid placement p99 < 200 ms even during final-second sniping spikes.',
      'Read/broadcast scalability for 50k concurrent watchers on a single viral auction.',
    ],
    estimation:
      '10M active auctions; peak viral auction attracts 50,000 watchers and 2,000 bid attempts/sec in its final 10 seconds. Total platform: ~5,000 bid writes/s peak, ~200k view reads/s. Broadcasting 2 bid updates/s * 50k watchers = 100k outbound WebSocket frames/s (easily served by ~10 WS gateway pods).',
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
      'Partition incoming bids by `auction_id` (via Kafka single-partition key or DB row-locked hot shard) so every bid for one item is validated strictly in sequence without OCC retry storms.',
      'Inside the bid validator, atomically enforce `status = ACTIVE`, `server_now < end_time`, and compute the new clearing price considering stored proxy max bids.',
      'Append every accepted bid immutably to the `bids` table and publish a `BID_UPDATED` event (with monotonic `seq`) to Redis Pub/Sub / event bus.',
      'Fan out updates to connected WebSocket gateways watching that `auction_id`, throttling bursts (e.g., max 2–5 UI pushes/sec) on viral items.',
    ],
    deepDives: [
      {
        question: 'How do you handle a 2,000 bids/sec sniping storm on a single auction without killing Postgres?',
        answer:
          'Option A: Put an auction-partitioned actor/Kafka consumer in front of Postgres so a single worker processes bids sequentially in memory/batch with zero lock contention. Option B: Use Redis Lua script as a fast atomic gatekeeper to reject bids clearly below `current_price` immediately before writing winners to Postgres.',
      },
      {
        question: 'How do you settle an auction fairly at `end_time` with zero race conditions?',
        answer:
          'Never trust client timestamps. The bid processor uses a single authoritative server timestamp (or Kafka offset). A closing scheduler sends a `CLOSE_AUCTION` marker into the exact same `auction_id` partition/lock; once processed, the auction transitions to `ENDED` and emits the winner event to start a Payment Saga.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-event-stream', 'bb-realtime-gateway', 'bb-cache-redis'],
    hint: 'Partition strictly by `auction_id` — global ordering across different auctions is unnecessary, while per-auction serial validation eliminates deadlocks and retry storms.',
    edgeCases: [
      'Two users submit identical proxy maximum bids (tie breaks in favor of the earlier accepted timestamp).',
      'User bidding against themselves (must not raise clearing price unnecessarily).',
      'Soft-close extension: bid in final 60 s extends `end_time` by 60 s while capping total extensions.',
      'Network lag causing a viewer to display a stale `current_price` (use monotonic `seq` to ignore old WS frames).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w9-ticketmaster',
    week: 9,
    dayIndex: 62,
    slotType: 'sunday',
    title: 'Design Ticketmaster',
    difficulty: 'Hard',
    topic: 'Contention & Distributed Transactions',
    pattern: 'Virtual Waiting Room + Atomic Hold + Payment Saga',
    exerciseType: 'design',
    timeboxMinutes: 60,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview — System Design Breakdowns',
    prompt:
      'Design an online event ticketing platform like Ticketmaster that supports browsing events, interactive seat selection, temporary seat holds, and flash-sale drops where 1,000,000 fans compete for 20,000 stadium seats.',
    functionalRequirements: [
      'Search and view events, venues, and live seat availability maps.',
      'Select and temporarily reserve specific seats for 10 minutes while paying.',
      'Complete ticket purchase atomically and issue a verifiable QR ticket.',
      'Control extreme flash-sale traffic surges fairly with a virtual waiting room.',
    ],
    nonFunctionalRequirements: [
      'Zero double-booking (strong consistency on seat reservation and sale).',
      'High availability & fast reads for browsing/seat-map viewing (eventual consistency of ~1–2 s allowed).',
      'Absorb 100k+ concurrent users hitting the buy button at drop time without cascading outages.',
    ],
    estimation:
      'Mega concert drop: 20,000 seats, 1,000,000 fans waiting at T=0. Without admission control, 1M users refreshing every 2 s = 500k QPS. With a Virtual Waiting Room admitting 500 users/sec (each taking ~2–5 min), active seat-map peak drops to ~150k users, and hold writes stay near ~1,000–2,000 QPS — well within a single Postgres primary for that event.',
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
      'Serve static event details and venue layouts via CDN; serve fast seat-map availability from Redis caches (1–2 s staleness tolerated while browsing).',
      'Place a **Virtual Waiting Room** (Redis sorted set / FIFO token queue) at the edge for popular drops: issue signed short-lived admission JWTs at a controlled rate matching DB capacity.',
      'Route seat holds to a Booking Service backed by PostgreSQL using atomic conditional UPDATEs (`AVAILABLE` or expired `HELD`) with 10-minute server-side TTLs.',
      'Run confirmation as an orchestrated **Payment Saga**: verify hold still active -> charge PSP with idempotency key -> atomically mark seats `SOLD`, generate signed QR tickets, and emit email/notification event via outbox.',
    ],
    deepDives: [
      {
        question: 'Why does the Virtual Waiting Room matter more than just adding more Postgres replicas?',
        answer:
          'Read replicas help browsing, but seat holds are strictly *writes* against the same 20,000 rows inside one event. Scaling app servers just funnels 100× more concurrent lock contention onto the single primary DB. Admission control turns a 1M-user vertical cliff into a smooth stream that the DB handles reliably.',
      },
      {
        question: 'How do you keep the live seat map fresh without hammering Postgres on every refresh?',
        answer:
          'Maintain a per-event Redis hash (`event:{id}:seats`) updated via CDC/outbox events whenever a seat changes state, and serve `GET /seats` from Redis or short-TTL edge cache (1 s) plus optional SSE deltas. Treat Postgres strictly as the gatekeeper when a user actually clicks Reserve.',
      },
      {
        question: 'How do you stop scalper bots from locking all seats via holds?',
        answer:
          'Layer protections: require authenticated phone/account verification to join the queue, cap active holds and purchased tickets per user/payment fingerprint, apply per-IP and per-account token-bucket rate limits at the API gateway, and trigger bot challenges before issuing admission tokens.',
      },
    ],
    buildingBlocks: ['bb-cdn', 'bb-api-gateway', 'bb-cache-redis', 'bb-sql-db', 'bb-message-queue'],
    hint: 'The winning insight for Ticketmaster is **separating browse scale (CDN/Redis) from write contention (Waiting Room + atomic DB hold TTL)** — never expose raw Postgres straight to 1M simultaneous buyers.',
    edgeCases: [
      'Payment succeeds after hold TTL just expired (auto-refund or re-reserve if still available).',
      'User loses queue token tab refresh (store queue position against session cookie + Redis TTL).',
      'Bot scripts bypassing the UI to call `POST /holds` directly (enforce signed admission JWT at API Gateway).',
      'Single DB shard for a mega-concert becoming hot (shard events by `event_id`; isolate mega-events on dedicated DB nodes).',
    ],
  },

  // =========================================================================
  // WEEK 10 — RELIABILITY, RATE LIMITING & OBSERVABILITY (dayIndex 63..69)
  // =========================================================================
  {
    kind: 'design',
    id: 'sd-w10-rate-limiting-algos',
    week: 10,
    dayIndex: 63,
    slotType: 'weekday',
    title: 'Rate limiting algorithms (token/leaky bucket, sliding window)',
    difficulty: 'Easy',
    topic: 'Reliability, Rate Limiting & Observability',
    pattern: 'Algorithm Trade-offs: Burst vs Accuracy vs Memory',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://stripe.com/blog/rate-limiters',
    referenceSource: 'Stripe Engineering — Scaling your API with rate limiters',
    prompt:
      'Compare Token Bucket, Leaky Bucket, Fixed Window Counter, Sliding Window Log, and Sliding Window Counter for three APIs: (1) public REST API allowing short bursts, (2) outbound webhook sender to fragile partner servers, and (3) strict login OTP endpoint (max 5/min).',
    functionalRequirements: [
      'Classify requests as allowed or rejected (`429 Too Many Requests`) based on configured per-key quotas.',
      'Return `Retry-After` and remaining quota headers to compliant clients.',
      'Select the optimal algorithm per workload constraint (burstiness, strictness, memory).',
    ],
    nonFunctionalRequirements: [
      'Memory footprint < 100 B per active user key for general API endpoints.',
      'Decision latency < 2 ms overhead at p99.',
      'Zero race conditions when multiple requests arrive concurrently for the same key.',
    ],
    estimation:
      '10M active API users, 100k QPS total. Sliding Window Log storing 100 timestamps * 8 B = 800 B/user -> ~8 GB RAM (grows linearly with limit!). Token Bucket / Sliding Window Counter stores ~2 numbers (16 B + Redis key overhead ~64 B) ≈ 800 MB RAM — 10x smaller and independent of QPS limit.',
    coreEntities: [
      'rate_limit_rule(route_pattern, key_type, algorithm, capacity, window_sec)',
      'bucket_state(key, tokens, last_refill_ms) in Redis',
    ],
    apiSketch: `-- Redis Sliding Window Counter formula
prev_count = GET(key + ":" + prev_window)
curr_count = INCR(key + ":" + curr_window)
overlap_ratio = 1.0 - (now_in_curr_window / window_sec)
estimated = prev_count * overlap_ratio + curr_count
if estimated > limit: return 429 Too Many Requests

-- Standard response headers
HTTP/1.1 429 Too Many Requests
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 0
Retry-After: 12`,
    highLevelDesign: [
      'Match public REST APIs to **Token Bucket**: allows legitimate short bursts (e.g., page load firing 15 calls) while enforcing steady average rate in O(1) memory.',
      'Match fragile outbound webhook senders to **Leaky Bucket** (FIFO queue drained at a constant rate) to guarantee downstream partners never see spikes.',
      'Match strict low-quota security endpoints (5 OTP/min) to **Sliding Window Log** (exact per-timestamp enforcement with tiny k=5 cost) or Redis Lua Token Bucket.',
      'Execute all checks atomically inside Redis Lua scripts to avoid check-then-increment races.',
    ],
    deepDives: [
      {
        question: 'Why does Fixed Window Counter fail against a savvy abuser?',
        answer:
          'With a limit of 100 req/min, a client can send 100 requests at `00:59` and another 100 requests at `01:01` — passing 200 requests (2x the limit) within a 2-second span across the reset boundary. Sliding Window Counter fixes this cheaply with weighted overlap.',
      },
      {
        question: 'Why add a concurrent-request limiter alongside a QPS rate limiter?',
        answer:
          'As Stripe notes, a client sending just 5 req/sec can still exhaust worker threads if each request triggers an expensive 10-second query (50 concurrent threads consumed!). A concurrency limiter caps in-flight requests per tenant regardless of arrival rate.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-cache-redis'],
    hint: 'Always tie your algorithm pick to memory cost per user AND whether the downstream wants burst smoothing (Leaky) or UX burst tolerance (Token).',
    edgeCases: [
      'Clock skew between gateways passing `now` into Redis (use Redis `TIME` inside Lua instead).',
      'Thundering retry storm when thousands of clients retry at exact `X-RateLimit-Reset` second.',
      'Missing key TTL causing Redis OOM from millions of one-time anonymous IP addresses.',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w10-timeouts-retries-cb',
    week: 10,
    dayIndex: 64,
    slotType: 'weekday',
    title: 'Timeouts, retries, backoff+jitter, circuit breakers',
    difficulty: 'Medium',
    topic: 'Reliability, Rate Limiting & Observability',
    pattern: 'Bounded Retry Budget + Full Jitter + Circuit Breaker',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
    referenceSource: 'AWS Builders’ Library — Timeouts, retries, and backoff with jitter',
    prompt:
      'An API service calls three downstream services (Catalog, Pricing, Recommendations). Recently a 3-second slowdown in Recommendations cascaded into a total checkout outage. Redesign the outbound client resilience layer.',
    functionalRequirements: [
      'Enforce explicit connection and read timeouts on every downstream RPC.',
      'Retry transient failures safely with capped exponential backoff and jitter.',
      'Trip a circuit breaker and serve degraded fallback data when Recommendations stays unhealthy.',
    ],
    nonFunctionalRequirements: [
      'A complete Recommendations outage must NOT impact Catalog/Pricing/Checkout availability.',
      'Retry overhead capped below 10% of normal traffic (retry budget) to stop storms.',
      'Automatic self-recovery probe once the failing dependency stabilizes.',
    ],
    estimation:
      'Checkout chain handles 5,000 QPS. Without timeouts, a 3 s hang ties up `5,000 * 3 = 15,000` concurrent sockets/threads -> instant OOM. With a 200 ms timeout (`p99.9` budget) and bulkhead cap of 100 max concurrent calls to Recommendations, blast radius stays bounded under ~2% of worker capacity.',
    coreEntities: [
      'client_policy(service, connect_timeout_ms, read_timeout_ms, max_retries, retry_budget_pct)',
      'circuit_breaker_state(CLOSED | OPEN | HALF_OPEN, failure_rate, open_until_ts)',
    ],
    apiSketch: `// Resilience policy per dependency (single retry layer!)
recommendationsClient:
  connectTimeoutMs: 50
  readTimeoutMs: 200          # matched near downstream p99.9
  maxAttempts: 2              # only for idempotent GET
  backoff: fullJitter(base=50ms, cap=500ms)
  retryBudget: 10%            # drop retries if healthy ratio drops
  bulkheadMaxConcurrent: 100  # isolate thread/conn pool
  circuitBreaker:
    windowSec: 10
    minRequests: 50
    errorThresholdPct: 40
    openDurationSec: 30
    halfOpenProbes: 5
  fallback: () => staticPopularItems()`,
    highLevelDesign: [
      'Assign separate connection/thread pools (**Bulkhead**) for Recommendations vs critical checkout calls so slowness cannot starve core traffic.',
      'Set explicit connect/read timeouts tuned to downstream p99.9 latency (propagating a shrinking **request deadline** across hops).',
      'Retry ONLY idempotent transient errors (`503`, connection reset) at ONE layer using capped exponential backoff + **Full Jitter** (`rand(0, min(cap, base * 2^attempt))`) constrained by a 10% retry budget.',
      'Wrap non-critical calls in a **Circuit Breaker** (`CLOSED → OPEN → HALF-OPEN`) that fails fast to a cached/empty fallback when error rates breach threshold.',
    ],
    deepDives: [
      {
        question: 'Why does layered retrying (Client + Gateway + Service A + Service B) cause outages?',
        answer:
          'If each of 4 layers retries 3 times on failure, a single failing request turns into `4^3 = 64x` or `3^4 = 81x` amplification on the struggling backend! Restrict retries to one clear layer and pass a header (`X-Retry-Attempt`) or deadline budget so upstream and downstream do not multiply storms.',
      },
      {
        question: 'Full Jitter vs Equal Jitter vs No Jitter — what actually changes on traffic graphs?',
        answer:
          'No jitter produces tall synchronized spikes at exact `1 s, 2 s, 4 s` marks as clients fail together. Equal jitter spreads half the window; Full Jitter (`random(0, sleep)`) achieves the lowest total server work and smoothest recovery curve in AWS simulations.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-load-balancer', 'bb-cache-redis'],
    hint: 'Think in five defense primitives together: Bulkhead + Timeout/Deadline + Single-layer Full-Jitter Retry Budget + Circuit Breaker + Graceful Fallback.',
    edgeCases: [
      'Retrying `POST /payments` without an idempotency key (double billing).',
      'Retrying `400`/`401`/`403` errors (wasted load on permanent client bugs).',
      'Circuit breaker tripping unnecessarily on low-traffic services (require `minRequests` threshold).',
      'HALF-OPEN probe sending 100% of traffic back at once and knocking the recovering service down again.',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w10-multi-region-rpo-rto',
    week: 10,
    dayIndex: 65,
    slotType: 'weekday',
    title: 'Redundancy, failover, multi-region, RPO/RTO',
    difficulty: 'Medium',
    topic: 'Reliability, Rate Limiting & Observability',
    pattern: 'Regional Failover + RPO/RTO Tiering',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://sre.google/sre-book/service-level-objectives/',
    referenceSource: 'Google SRE Book — Reliability & SLOs',
    prompt:
      'Design a multi-region disaster recovery architecture for a global SaaS workspace app currently running in a single AWS region (`us-east-1`), comparing Pilot Light, Warm Standby, and Active-Active against RPO/RTO targets and cost.',
    functionalRequirements: [
      'Serve users from their nearest healthy region with automated DNS/global LB failover.',
      'Protect customer workspace data against single-AZ and full-region outages.',
      'Fail back cleanly to the primary region after recovery without losing newer writes.',
    ],
    nonFunctionalRequirements: [
      'Target availability 99.99% (<= 4.3 min downtime/month) for core workspace reads.',
      'RPO <= 60 s and RTO <= 5 min for regional disaster recovery.',
      'Avoid multi-master write conflicts for collaborative workspace metadata.',
    ],
    estimation:
      '2M DAU (~40% EU, ~40% US, ~20% APAC), 10 TB primary relational DB growing 100 GB/day (~1.2 MB/s average WAL write stream). Cross-region async WAL shipping US-East → EU-West adds ~70–85 ms RTT (well within 60 s RPO). Synchronous cross-region quorum would add +80 ms to EVERY write — unacceptable for interactive editing.',
    coreEntities: [
      'tenant_routing(tenant_id, home_region, failover_region, routing_epoch)',
      'dr_health_checks(region, db_lag_sec, api_ok, last_verified_ts)',
    ],
    apiSketch: `-- Global Route53 / Anycast failover policy
Region us-east-1 (primary for US tenants): healthcheck /healthz/ready (every 10s)
Region eu-central-1 (standby for US, primary for EU):
  - Async cross-region DB replica + warm stateless app fleet
  - On primary loss (3 consecutive failures = 30s):
      1. Fence old primary writes (avoid split-brain)
      2. Promote replica in target region
      3. Shift global DNS / LB weight -> 100% healthy region`,
    highLevelDesign: [
      'Pin every tenant to a **home region** (US or EU) so normal writes stay single-region, strongly consistent, and low latency (no cross-ocean consensus wait).',
      'Replicate writes asynchronously to a paired failover region (Warm Standby) keeping replica lag monitored continuously (< 5 s typical, < 60 s RPO ceiling).',
      'Deploy redundant multi-AZ stateless pools, load balancers, and backups in both regions with low-TTL DNS health checks.',
      'Use an explicit **fencing / epoch** step during failover promotion and run quarterly automated GameDay drills to verify actual RTO.',
    ],
    deepDives: [
      {
        question: 'Warm Standby vs Active-Active vs Pilot Light — which fits RPO < 60 s, RTO < 5 min?',
        answer:
          'Backup/Restore gives hours of RTO (too slow). Pilot Light keeps DB replicas live but cold app fleets (10–30 min scale-up, risky under spike). **Warm Standby** runs DB replicas + scaled-down live app pods so failover finishes in 2–5 min at moderate cost. Full Active-Active (0 RTO) adds huge cross-region conflict/consistency complexity only justified for global giants.',
      },
      {
        question: 'How do you prevent split-brain when `us-east-1` looks dead to health checks but is only partitioned?',
        answer:
          'Use an out-of-band witness/quorum or require explicit operator/automated control-plane fencing (revoking IAM/network write credentials to the old primary) before promoting the replica. Never let DNS TTL alone decide write leadership.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-cdn', 'bb-sql-db', 'bb-object-storage'],
    hint: 'Always lead DR answers with RPO (data loss tolerance) and RTO (downtime tolerance) numbers — then let those two constraints pick the tier.',
    edgeCases: [
      'DNS caching by misbehaving clients ignoring low TTLs (mitigate with Anycast / global proxy like Cloudflare).',
      'Cold caches in the failover region crashing the freshly promoted DB (thundering herd on failover -> pre-warm or shed load).',
      'Unnoticed schema migrations or missing IAM secrets in the standby region (caught only by regular GameDays).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w10-observability-slo',
    week: 10,
    dayIndex: 66,
    slotType: 'weekday',
    title: 'Observability: logs, metrics, traces, SLOs & alerts',
    difficulty: 'Easy',
    topic: 'Reliability, Rate Limiting & Observability',
    pattern: 'Three Pillars (trace_id) + SLO Burn-Rate Alerting',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://sre.google/sre-book/service-level-objectives/',
    referenceSource: 'Google SRE Book — Service Level Objectives',
    prompt:
      'Design the observability strategy, SLI/SLO definitions, and alerting rules for a multi-service checkout API suffering from noisy false-positive pages and slow incident root-cause analysis.',
    functionalRequirements: [
      'Define user-centric SLIs and SLOs for checkout availability and latency.',
      'Correlate metrics, structured logs, and distributed traces via a single `trace_id`.',
      'Alert on-call engineers via multi-window error-budget burn rates instead of raw CPU spikes.',
    ],
    nonFunctionalRequirements: [
      'Telemetry overhead < 2% CPU/latency impact on checkout hot path.',
      'Low alert noise: page only when user experience or error budget is genuinely threatened.',
      'Controlled storage cost despite high QPS (tail-based sampling + bounded metric labels).',
    ],
    estimation:
      '10,000 QPS checkout API: structured JSON logs at 1 KB/req = 10 MB/s (~864 GB/day raw -> ~170 GB/day compressed). Tracing every span at 100% would cost ~2–5 TB/day -> sample 1% normal requests + 100% error/slow requests (>500 ms) to cut volume by ~95% while keeping every bug diagnosable.',
    coreEntities: [
      'metric_series(name, labels_bounded, timestamp, value)',
      'trace_span(trace_id, span_id, parent_id, service, duration_ms, status)',
      'structured_log(ts, level, trace_id, service, error_code, msg)',
    ],
    apiSketch: `-- Checkout Availability & Latency SLOs (30-day rolling)
SLI_avail   = count(http_status < 500) / count(total_requests)
SLO_avail   = 99.95%   # error budget = 0.05% = 21.6 min/month
SLI_latency = count(duration_ms <= 300) / count(valid_requests)
SLO_latency = 99.0%

-- Fast-burn page alert (consumes 2% budget in 1 hour = 14.4x burn rate)
ALERT CheckoutFastBurn
  IF (error_rate_1h > 14.4 * 0.0005) AND (error_rate_5m > 14.4 * 0.0005)
  SEVERITY page -> runbook link + exemplar trace_id`,
    highLevelDesign: [
      'Instrument services once with OpenTelemetry SDK emitting W3C `traceparent` headers so every downstream span and JSON log carries the same `trace_id`.',
      'Export low-cardinality RED metrics (Rate, Errors, Duration histograms) to TSDB (Prometheus/Mimir) for fast dashboards and SLO alerts.',
      'Route traces through an OTel Collector with **tail-based sampling** (keep 100% errors & slow traces, 1% normal) to capture real bugs cheaply.',
      'Replace infrastructure-threshold paging with **multi-window SLO burn-rate alerts** (fast burn = page now; slow burn = ticket next morning).',
    ],
    deepDives: [
      {
        question: 'Why must you NEVER attach `user_id` or `order_id` as a Prometheus metric label?',
        answer:
          'Every unique label combination creates a brand-new time series in RAM and the inverted index. Millions of `user_id` values explode cardinality and OOM the TSDB. Keep metric labels strictly bounded (`service`, `route`, `status_class`, `region`) and place high-cardinality IDs in traces and structured logs.',
      },
      {
        question: 'Head-based vs tail-based trace sampling — what is the trade-off?',
        answer:
          'Head-based decides at the edge before knowing if the request fails (cheap, stateless, but drops 99% of rare errors). Tail-based buffers spans briefly in the collector so it keeps 100% of errors/high-latency traces at the cost of extra collector RAM and routing by `trace_id`.',
      },
    ],
    buildingBlocks: ['bb-stream-processor', 'bb-object-storage', 'bb-search-index'],
    hint: 'Frame answers around **SLI -> SLO -> Error Budget -> Burn-rate alert** and explain how metrics tell you *what*, traces tell you *where*, and logs tell you *why*.',
    edgeCases: [
      'Logging PII/card tokens inside structured JSON error payloads (scrub at SDK/collector).',
      'Observability pipeline down during the exact production outage you need to debug (isolate on separate infra/region).',
      'Computing p99 accurately across pods (aggregate raw histogram buckets, NEVER average precomputed p99s!).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w10-security-basics',
    week: 10,
    dayIndex: 67,
    slotType: 'weekday',
    title: 'Security basics: authN/Z, OAuth/JWT, encryption, abuse',
    difficulty: 'Easy',
    topic: 'Reliability, Rate Limiting & Observability',
    pattern: 'Defense in Depth + Short-Lived JWT + Object-Level AuthZ',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://api-security.owasp.org/',
    referenceSource: 'OWASP API Security Top 10',
    prompt:
      'Perform a quick security design review for a multi-tenant B2B REST API (`GET /v1/orgs/{orgId}/invoices/{invoiceId}`), addressing authentication, authorization, token revocation, encryption, and abuse protection.',
    functionalRequirements: [
      'Authenticate users and third-party apps via OAuth 2.0 / OIDC.',
      'Enforce strict tenant and object-level authorization on every API call.',
      'Revoke compromised sessions quickly and protect sensitive data in transit and at rest.',
    ],
    nonFunctionalRequirements: [
      'Stateless JWT validation latency < 1 ms at the API gateway.',
      'Prevent OWASP API1 (BOLA/IDOR), API2 (broken auth), and API4 (resource abuse).',
      'Full audit trail of privilege changes and sensitive reads.',
    ],
    estimation:
      '50k active seats generating 10k QPS. Stateless EdDSA/RS256 JWT verification consumes ~0.05 ms CPU per call using cached JWKS public keys (refresh hourly), avoiding 10k auth-DB lookups/s. Revocation list (only logged-out/banned `jti` within 15-min TTL) holds < 5k entries (~500 KB in Redis).',
    coreEntities: [
      'users(id, email, password_hash_argon2, mfa_enabled)',
      'memberships(user_id, org_id, role: ADMIN | MEMBER | VIEWER)',
      'refresh_tokens(token_hash, user_id, family_id, expires_at, revoked_at)',
    ],
    apiSketch: `-- JWT access token (15-min TTL, signed RS256/Ed25519)
{ "sub": "u-42", "org_id": "org-7", "role": "MEMBER", "jti": "t-99", "exp": 1742034000 }

-- Backend object-level authZ check (ALWAYS verify ownership!)
SELECT * FROM invoices
WHERE id = $1 AND org_id = $2;   -- org_id comes from verified JWT, NEVER query param alone!`,
    highLevelDesign: [
      'Authenticate via OAuth 2.0 Authorization Code + PKCE (OIDC) issuing short-lived JWT access tokens (15 min) paired with opaque, rotating HttpOnly refresh tokens.',
      'Validate JWT signatures and expiry at the API Gateway using cached JWKS keys; propagate verified identity headers internally over mTLS.',
      'Enforce **Object-Level Authorization (BOLA protection)** inside the backend service/DB query (`WHERE org_id = jwt.org_id`) rather than trusting URL IDs.',
      'Encrypt in transit with TLS 1.3 and at rest with AES-256 + KMS-managed envelope encryption; hash passwords with Argon2id; protect auth/OTP endpoints with strict rate limits.',
    ],
    deepDives: [
      {
        question: 'Stateless JWT vs opaque server-side session token — what is the core trade-off?',
        answer:
          'Stateless JWTs avoid a Redis lookup on every request and scale cleanly across regions, but cannot be revoked instantaneously before expiry. Mitigate by keeping access tokens short-lived (5–15 min) with rotating refresh tokens stored in Redis/SQL, plus a tiny emergency denylist for banned accounts.',
      },
      {
        question: 'Why does refresh-token rotation detect theft automatically?',
        answer:
          'Each refresh exchanges token R1 for R2 within the same `family_id`. If an attacker steals R1 and replays it after the legitimate user already got R2, the server sees a reused old token and immediately revokes the entire `family_id`, forcing re-authentication.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-cache-redis', 'bb-sql-db'],
    hint: 'Hit the four security pillars in order: AuthN (OAuth/short JWT), AuthZ (object-level BOLA check), Crypto (TLS 1.3 + KMS + Argon2id), Abuse (rate limits + audit log).',
    edgeCases: [
      'JWT `alg: "none"` or key confusion attacks (strictly pin accepted signing algorithm).',
      'BOLA bug where changing `invoiceId` in the URL returns another tenant’s invoice.',
      'SSRF when an API fetches user-supplied webhook/avatar URLs (block internal IP ranges `169.254.169.254`, `10.0.0.0/8`).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w10-rate-limiter',
    week: 10,
    dayIndex: 68,
    slotType: 'saturday',
    title: 'Design a Rate Limiter',
    difficulty: 'Medium',
    topic: 'Reliability, Rate Limiting & Observability',
    pattern: 'Distributed Token Bucket (L1 Local + L2 Redis Lua)',
    exerciseType: 'drill',
    timeboxMinutes: 45,
    referenceUrl: 'https://stripe.com/blog/rate-limiters',
    referenceSource: 'Stripe Engineering — Scaling your API with rate limiters',
    prompt:
      'Design a distributed API rate limiter service/middleware for a multi-tenant platform serving 100,000 requests/second across multiple stateless API gateways.',
    functionalRequirements: [
      'Limit requests by configurable rules (per `api_key`, `user_id`, `ip`, or `route` tier).',
      'Support dynamic rule updates without redeploying gateways.',
      'Return HTTP `429 Too Many Requests` with `Retry-After` and quota headers when throttled.',
    ],
    nonFunctionalRequirements: [
      'Low added latency: p99 overhead < 2–5 ms per request.',
      'High availability: define explicit fail-open vs fail-closed policy when Redis is unreachable.',
      'Horizontal scalability to 100k+ QPS with bounded memory per key.',
    ],
    estimation:
      '100,000 QPS peak across 20M unique keys/day (5M active/hour). Token bucket state per key ≈ 100 B (Redis overhead included) -> 5M * 100 B = 500 MB RAM total! A sharded 3-primary Redis Cluster easily sustains ~300k ops/sec (~100k/shard) at < 1 ms intra-AZ latency.',
    coreEntities: [
      'rules_config(rule_id, match_route, key_type, capacity, refill_per_sec, fail_mode)',
      'redis_bucket(key -> {tokens, last_ts}, TTL=2*full_refill_sec)',
    ],
    apiSketch: `-- Internal Gateway Check (or embedded middleware library)
checkLimit(key="apikey:pro-88:/v1/search", cost=1)
-> ALLOW { remaining: 84, resetAfterSec: 4 }
-> DENY  { status: 429, retryAfterSec: 1, limit: 100 }

-- Hot config push (control plane -> gateways)
Config stored in SQL/etcd -> pushed via pub/sub or polled every 30s into local gateway cache.`,
    highLevelDesign: [
      'Run rate limiting as lightweight **API Gateway middleware** (saves an extra network hop vs a separate RPC microservice) using a two-tier design: L1 local rules cache + L2 Redis Cluster.',
      'Implement **Token Bucket** via an atomic Redis Lua script using Redis server `TIME` to eliminate race conditions and clock skew.',
      'Hash-shard keys across Redis nodes (`user_id`/`api_key`) with automatic key TTL so inactive buckets evict cleanly.',
      'When Redis degrades or times out (> 5 ms), trip a circuit breaker to **fail-open** (with a coarse local per-pod bucket fallback) for public reads, and **fail-closed** for sensitive login/payment abuse guards.',
    ],
    deepDives: [
      {
        question: 'How do you cut the Redis round-trip cost for ultra-hot endpoints?',
        answer:
          'Option A: Batch-reserve a local token lease (e.g., gateway pod pulls 50 tokens at once from Redis for a heavy tenant and serves locally until depleted). Trade-off: slight inaccuracy/burst across pods, huge reduction in Redis QPS and p99 latency. Option B: Asynchronous sliding sync every 100 ms.',
      },
      {
        question: 'What happens if one enterprise key sends 50,000 QPS and creates a Redis hot shard?',
        answer:
          'Put an L1 in-memory limiter inside each gateway pod (e.g., `global_limit / active_pods * 1.1`) to shed obvious abusive excess locally before hitting Redis at all, and split ultra-hot tenant buckets across multiple sub-keys (`tenant:shard_0..7`).',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-cache-redis', 'bb-load-balancer'],
    hint: 'Don’t forget the classic senior follow-ups: atomic Lua script, race condition safety, fail-open vs fail-closed policy, and cutting Redis latency via local batching.',
    edgeCases: [
      'Using local app memory alone across 20 pods silently multiplies the user’s limit by 20x.',
      'Clients behind a corporate NAT sharing one public IP (prefer `user_id`/`api_key` over IP whenever authenticated).',
      'Synchronized retry floods right at window reset (jitter `Retry-After` slightly).',
      'Redis cluster node failover temporarily returning timeout errors (bounded timeout + circuit breaker fallback).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w10-metrics-monitoring',
    week: 10,
    dayIndex: 69,
    slotType: 'sunday',
    title: 'Design a Metrics Monitoring & Alerting System',
    difficulty: 'Hard',
    topic: 'Reliability, Rate Limiting & Observability',
    pattern: 'Sharded TSDB + Rollup Downsampling + Alert Evaluator',
    exerciseType: 'design',
    timeboxMinutes: 60,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview — System Design Breakdowns',
    prompt:
      'Design a metrics monitoring and alerting platform (Datadog/Prometheus-scale) that ingests time-series metrics from 100,000 hosts, supports fast dashboard range queries, retains 1 year of history, and fires alerts within 1 minute.',
    functionalRequirements: [
      'Ingest numeric time-series metrics tagged with key-value labels (`host`, `service`, `region`).',
      'Query aggregated series (`avg`, `p99`, `rate`) over arbitrary time ranges (15m to 1y).',
      'Evaluate alert rules continuously and route notifications (PagerDuty, Slack) with deduplication.',
    ],
    nonFunctionalRequirements: [
      'High write throughput (~100k hosts, millions of samples/sec) with zero ingestion backpressure crashing monitored apps.',
      'Dashboard queries over recent data return in < 1–2 s p95.',
      'High availability of the alerting pipeline even if long-term query nodes restart.',
    ],
    estimation:
      '100,000 hosts * 100 metrics each = 10M active time series. Emitted every 10 s -> 1,000,000 data points/sec (1M WPS!). Uncompressed: 16 B/sample = 16 MB/s -> ~1.4 TB/day (~500 TB/year). With Gorilla/delta-of-delta compression (~1.5–2 B/sample) + downsampling (10s raw for 7d -> 1m avg for 30d -> 1h avg for 1y), storage shrinks ~15–20x to ~25–35 TB/year!',
    coreEntities: [
      'metric_series(series_hash, metric_name, sorted_labels)',
      'tsdb_block(series_hash, start_ts, end_ts, gorilla_compressed_samples)',
      'alert_rules(rule_id, expr, window_sec, for_duration, severity, route)',
    ],
    apiSketch: `POST /v1/metrics/ingest   (batched protobuf/OTLP, gzipped)
{ "samples": [{ "name": "http_req_duration_ms", "labels": { "svc": "pay", "env": "prod" }, "ts": 1742034000, "val": 42.3 }] }

GET /v1/metrics/query?expr=rate(http_errors_total{svc="pay"}[5m])&from=...&to=...&step=60s
-> 200 { "series": [{ "labels": {...}, "points": [[ts, val], ...] }] }`,
    highLevelDesign: [
      'Agents batch and compress metric samples every 10 s (push via collectors or regional pull scrapers) into a stateless **Ingestion Gateway** backed by **Kafka** to absorb spikes.',
      'Stream writers consume Kafka partitioned by `series_hash`, buffer recent points in memory with a WAL, compress closed 2-hour chunks using **Gorilla/delta-of-delta**, and flush immutable blocks to **Object Storage (S3)**.',
      'Run background **downsampling workers** converting 10 s raw data -> 1 m rollups (30 d) -> 1 h rollups (1 y) so 1-year dashboards stay fast and cheap.',
      'A dedicated **Alert Evaluator** periodically queries recent hot data, tracks `PENDING → FIRING` state (`for: 2m`), and pushes to an **Alertmanager** that deduplicates, groups, silences, and notifies PagerDuty/Slack.',
    ],
    deepDives: [
      {
        question: 'Pull (Prometheus) vs Push (StatsD/Datadog agent) — which should you pick?',
        answer:
          'Pull gives automatic dead-host detection (`up == 0`), centralized scrape rate control, and easy local debugging, but struggles with short-lived batch jobs and servers behind NAT. Push works cleanly across firewalls, serverless functions, and autoscaling fleets when paired with Kafka buffering and heartbeats. Many modern systems support push-to-collector at the edge with Prometheus-style pull inside clusters.',
      },
      {
        question: 'Why does Gorilla delta-of-delta compression cut TSDB disk cost by ~8–10x?',
        answer:
          'Metrics arrive at regular intervals (e.g., `1000, 1010, 1020`), so the difference of consecutive timestamp differences is usually `0` (encoded in 1 single bit!). Floating-point values also change smoothly, allowing XOR bit-compression down to ~1.3–2 bytes per sample instead of 16 bytes.',
      },
      {
        question: 'How do you handle a metric cardinality bomb from a bad developer deploy?',
        answer:
          'Enforce per-tenant/per-metric active-series quotas at the ingestion gateway, reject disallowed high-cardinality labels (like `user_id`/`request_id`) before writing to the inverted index, and alert the owning team when their series count spikes suddenly.',
      },
    ],
    buildingBlocks: ['bb-event-stream', 'bb-stream-processor', 'bb-object-storage', 'bb-cache-redis', 'bb-message-queue'],
    hint: 'Hit the four classic TSDB wins: Kafka ingestion buffer, Gorilla compression (~1.5–2 B/sample), tiered downsampling (10s → 1m → 1h), and strict cardinality guards.',
    edgeCases: [
      'A monitored outage causing 10x metric spike while apps fail (use dedicated monitoring cluster + drop low-priority debug metrics).',
      'Duplicate alert storm when 500 hosts go down in one rack (group alerts by `rack`/`service` in Alertmanager).',
      'Clock drift on agents stamping timestamps slightly in the future (normalize or clamp out-of-range timestamps).',
      'Averaging precomputed p99 values during downsampling (statistically wrong — store HDR/histogram buckets!).',
    ],
  },

  // =========================================================================
  // WEEK 11 — PRODUCT DESIGNS: REAL-TIME, MEDIA & LOCATION (dayIndex 70..76)
  // =========================================================================
  {
    kind: 'design',
    id: 'sd-w11-chat-whatsapp',
    week: 11,
    dayIndex: 70,
    slotType: 'weekday',
    title: 'Design a Chat System (WhatsApp)',
    difficulty: 'Hard',
    topic: 'Product Designs: Real-time, Media & Location',
    pattern: 'Stateful WebSocket Gateway + Session Map + Wide-Column DB',
    exerciseType: 'design',
    timeboxMinutes: 60,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview — System Design Breakdowns',
    prompt:
      'Design a real-time 1-on-1 and group chat system like WhatsApp supporting instant messaging, delivery/read receipts, online presence, offline push notifications, and media attachments for 500M DAU.',
    functionalRequirements: [
      'Send/receive 1-on-1 and group messages (up to ~1,000 members) in real time with persisted history.',
      'Display sent/delivered/read ticks and online/last-seen presence indicators.',
      'Sync missed messages seamlessly when a user reconnects from offline or switches devices.',
      'Support image/video attachments via out-of-band upload.',
    ],
    nonFunctionalRequirements: [
      'Message delivery latency < 150 ms p99 within the same region.',
      'Strict per-conversation ordering and zero lost or duplicated messages.',
      'Support 50M+ concurrent persistent connections globally.',
    ],
    estimation:
      '500M DAU, 100 messages/day/user = 50B messages/day (~580k msgs/s avg, ~1.5M msgs/s peak). Avg text payload 100 B -> 5 TB/day (~1.8 PB/year before replication/media). 50M concurrent sockets / 50k conns per tuned WebSocket gateway pod ≈ 1,000 gateway nodes globally (RAM ~10 KB/conn ≈ 500 MB/pod socket overhead).',
    coreEntities: [
      'messages(conversation_id, msg_id_snowflake, sender_id, content, media_id, created_at)',
      'conversations(conversation_id, type, member_count, last_msg_id)',
      'user_sessions(user_id, device_id -> ws_gateway_node) in Redis',
      'user_inbox_cursor(user_id, conversation_id, last_delivered_id, last_read_id)',
    ],
    apiSketch: `WSS /v1/ws  (persistent TLS socket)
-> { "type": "SEND_MSG", "clientMsgId": "c-99", "conversationId": "conv-7", "text": "Hey!" }
<- { "type": "ACK", "clientMsgId": "c-99", "msgId": 7291042188 }
<- { "type": "DELIVER_MSG", "conversationId": "conv-7", "msgId": 7291042188, "from": "u-1" }

GET /v1/conversations/{id}/messages?after=7291042100&limit=50  (offline delta sync)`,
    highLevelDesign: [
      'Terminate persistent client connections on stateful **WebSocket Gateways** (~50k–100k idle conns/node); record `user_id → gateway_node` in Redis with heartbeat TTLs.',
      'Route incoming frames to stateless **Chat Services** that deduplicate via `clientMsgId`, assign monotonic time-ordered `msg_id` (Snowflake/per-chat sequence), and write durably to **Wide-Column DB (Cassandra/ScyllaDB)** partitioned by `conversation_id`.',
      'Look up recipients’ active gateway nodes in Redis and push live frames over internal gRPC/Redis Pub/Sub; trigger Kafka -> APNs/FCM push notifications for offline recipients.',
      'Handle media uploads via presigned Object Storage URLs + CDN so binary bytes never touch chat gateways.',
    ],
    deepDives: [
      {
        question: 'How do you handle ordering and deduplication when mobile networks flake out?',
        answer:
          'Never order by client clock. Clients attach a UUID `clientMsgId` for idempotency on retries; the backend assigns a monotonic per-conversation sequence (or Snowflake ID) on write and persists once. Returning an `ACK` transitions the client UI from clock -> single check; recipient ACK triggers double check.',
      },
      {
        question: 'How do you avoid presence fan-out storms when a user with 500 friends flaps online/offline?',
        answer:
          'Heartbeat pings update Redis presence keys every 30 s with a 60 s TTL (debounce disconnect flaps by waiting 10 s before broadcasting offline). Only fetch/subscribe to presence for friends currently visible on screen (pull-on-view / active-chat subscription) rather than broadcasting to all 500 contacts globally.',
      },
      {
        question: 'Per-conversation storage vs per-user inbox storage for large groups?',
        answer:
          'Storing one copy per `(conversation_id, msg_id)` keeps write amplification at 1x even in a 1,000-person group (and pairs with small per-user `last_read_id` cursors). Per-user inbox tables explode writes on large groups, though WhatsApp-style E2EE keeps transient undelivered queues per device until ACK then deletes them from servers.',
      },
    ],
    buildingBlocks: ['bb-realtime-gateway', 'bb-cache-redis', 'bb-wide-column', 'bb-event-stream', 'bb-object-storage'],
    hint: 'Keep WebSocket gateways strictly thin (connection management only) and push persistence, ID assignment, and fan-out routing to stateless backend services + Wide-Column DB.',
    edgeCases: [
      'WS gateway node crash drops 50k clients at once (reconnect with exponential backoff + full jitter!).',
      'Multi-device sync for one user (map `user_id` to a list of `(device_id, gateway_node)` entries).',
      'Hot celebrity/broadcast channels (switch to pull-based delivery or shard fan-out workers).',
      'Wide-column partition growing huge over years (bucket partition key by `(conversation_id, month)`).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w11-youtube',
    week: 11,
    dayIndex: 71,
    slotType: 'weekday',
    title: 'Design YouTube (upload, transcode, adaptive streaming)',
    difficulty: 'Hard',
    topic: 'Product Designs: Real-time, Media & Location',
    pattern: 'Presigned Resumable Upload + Chunked Transcode DAG + CDN',
    exerciseType: 'design',
    timeboxMinutes: 60,
    referenceUrl: 'https://netflixtechblog.com/',
    referenceSource: 'Netflix Tech Blog — Media & Streaming Architecture',
    prompt:
      'Design a video sharing and streaming platform like YouTube supporting resumable multi-GB uploads, multi-resolution adaptive bitrate transcoding (HLS/DASH), and low-rebuffering global playback for 1B viewers.',
    functionalRequirements: [
      'Upload large videos (up to several GB) with pause/resume support.',
      'Transcode uploaded videos asynchronously into multiple resolutions (360p–4K) and codecs with thumbnails.',
      'Stream videos smoothly via adaptive bitrate switching (HLS/DASH) adapting to user bandwidth.',
      'Serve video metadata, view counts, and basic watch history.',
    ],
    nonFunctionalRequirements: [
      'Playback start latency < 1–2 s globally via edge CDN caching.',
      'Upload pipeline must survive mobile disconnects without restarting from byte 0.',
      'Extreme read/write skew (~100:1 to 1000:1 views vs uploads).',
    ],
    estimation:
      '500k new videos/day (avg 100 MB raw = 50 TB/day raw; ~5x transcoded variants = ~250 TB/day stored -> ~90 PB/year!). Streaming: 500M DAU * 30 min/day avg ≈ 250M hours/day. At 3 Mbps avg (~1.35 GB/hr), total egress ≈ 337 PB/day (~31 Tbps average, ~70+ Tbps peak!) — impossible without CDN edge offloading (>95% cache hit for popular videos).',
    coreEntities: [
      'videos(video_id, owner_id, title, status: UPLOADING | PROCESSING | READY, duration_s, manifest_url)',
      'video_chunks(video_id, chunk_idx, resolution, codec, s3_path)',
      'upload_sessions(upload_id, video_id, uploaded_parts_json, expires_at)',
    ],
    apiSketch: `POST /v1/videos/uploads
{ "title": "System Design 101", "sizeBytes": 524288000, "contentType": "video/mp4" }
-> 201 { "videoId": "v-99", "uploadId": "up-1", "presignedPartUrls": ["https://s3.../part=1", ...] }

POST /v1/videos/v-99/complete   { "parts": [{ "partNum": 1, "etag": "..." }] }

GET /v1/videos/v-99/playback
-> 200 { "hlsManifestUrl": "https://cdn.../v-99/master.m3u8", "thumbnails": [...] }`,
    highLevelDesign: [
      'Keep video bytes off app servers: issue **presigned multipart upload URLs** so clients upload 5–10 MB chunks directly to raw **Object Storage (S3)** with client-side resume.',
      'On upload completion, S3 emits an event into **Kafka**, triggering a **Transcode DAG Orchestrator** that splits the video into 5–10 s GOP-aligned chunks and transcodes them in parallel across worker pools (H.264/HEVC/AV1 across 360p–4K).',
      'Generate HLS/DASH `.m3u8`/`.mpd` adaptive manifests, upload encoded segments to processed Object Storage, and mark video `READY` in the metadata SQL DB.',
      'Serve manifest + 5 s video segments through a global **CDN** (multi-tier edge cache + origin shield) while caching hot metadata in Redis.',
    ],
    deepDives: [
      {
        question: 'Why split videos into 5–10 second chunks BEFORE transcoding?',
        answer:
          'Serial transcoding of a 2-hour 4K video on one machine takes hours. Splitting at keyframes into independent 5–10 s segments lets 100 workers transcode in parallel, cutting turnaround time to minutes — AND produces exact HLS/DASH segments needed for instant seek and adaptive bitrate switching.',
      },
      {
        question: 'How do you control massive CDN egress costs for long-tail vs viral videos?',
        answer:
          'Cache top 10–20% hot videos (driving >80% of views) aggressively at edge PoPs and ISP Open Connect–style caches; store cold long-tail videos in cheaper S3 storage tiers with origin-shielded pull on demand. Transcode exotic high-res codecs (4K/AV1) lazily only after a video crosses a view threshold.',
      },
    ],
    buildingBlocks: ['bb-object-storage', 'bb-cdn', 'bb-event-stream', 'bb-sql-db', 'bb-cache-redis'],
    hint: 'Clearly separate the **upload/transcode async pipeline** (control plane + S3 multipart + Kafka + DAG workers) from the **playback read path** (adaptive HLS/DASH segments via CDN).',
    edgeCases: [
      'Network drop halfway through a 2 GB upload (resumable multipart tracks completed part ETags).',
      'Poison/corrupt video crashing a transcoder pod (isolate workers + retry limit + DLQ + clear user error).',
      'Live copyright/safety moderation gate before flipping status to `PUBLIC`.',
      'Hot viral video causing cache miss stampede across CDN PoPs (request coalescing / origin shield).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w11-dropbox-drive',
    week: 11,
    dayIndex: 72,
    slotType: 'weekday',
    title: 'Design Dropbox / Google Drive (chunking & sync)',
    difficulty: 'Hard',
    topic: 'Product Designs: Real-time, Media & Location',
    pattern: 'Content-Defined Chunking + SHA-256 Dedup + Metadata Sync',
    exerciseType: 'design',
    timeboxMinutes: 60,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview — System Design Breakdowns',
    prompt:
      'Design a cloud file storage and multi-device sync service like Dropbox / Google Drive supporting large files, bandwidth-efficient delta updates, offline edits, file versioning, and sharing across devices.',
    functionalRequirements: [
      'Upload, download, rename, and delete files/folders across desktop, web, and mobile clients.',
      'Sync only modified portions (delta sync) when a user edits a large file.',
      'Notify all online devices of the same user/shared folder quickly when changes occur.',
      'Preserve file revision history and handle concurrent offline edits cleanly without data loss.',
    ],
    nonFunctionalRequirements: [
      'Strong metadata consistency and zero silent file loss (11 nines blob durability).',
      'Deduplicate identical blocks across users/versions to reduce storage and bandwidth.',
      'Fast sync notification propagation (< 2–5 s) when devices are online.',
    ],
    estimation:
      '100M registered users, 20M DAU, 100M file edits/day (~1,160 sync commits/s avg, ~5k/s peak). Avg modified chunk upload ~200 KB -> 20 TB/day new unique blocks (~7 PB/year before dedup; often 30–50% savings with SHA-256 block dedup). Metadata: 1B files * 1 KB ≈ 1 TB (sharded Postgres/MySQL).',
    coreEntities: [
      'files(file_id, namespace_id, path, latest_version_id, is_deleted)',
      'file_versions(version_id, file_id, parent_version_id, block_hash_list, size_bytes, author_id)',
      'blocks(sha256_hash, s3_key, size_bytes, ref_count)',
      'sync_cursors(device_id, namespace_id, last_applied_seq)',
    ],
    apiSketch: `POST /v1/sync/preflight
{ "fileId": "f-12", "baseVersion": 4, "blockHashes": ["h1", "h2", "h3_new"] }
-> 200 { "missingHashes": ["h3_new"], "presignedUploadUrls": { "h3_new": "https://s3..." } }

POST /v1/sync/commit
{ "fileId": "f-12", "baseVersion": 4, "blockHashes": ["h1", "h2", "h3_new"] }
-> 200 { "newVersion": 5 } | 409 CONFLICT { "serverVersion": 5 }

GET /v1/sync/delta?cursor=88412  (long-poll or triggered via WebSocket ping)`,
    highLevelDesign: [
      'Desktop client watcher detects local changes, splits files into **4 MB content-defined chunks** (rolling hash), compresses & hashes each with **SHA-256**, and calls `preflight` so only missing blocks upload directly to **Object Storage (S3)**.',
      'Once chunks finish uploading, client calls `commit` with `baseVersion` against the **Metadata Service** (sharded SQL DB), appending an immutable `file_version` record only if `baseVersion == latest_version`.',
      'On commit, write an event with a monotonic `namespace_seq` to **Kafka / Notification Service**, pushing lightweight invalidation pings over long-poll/WebSocket to linked devices.',
      'Notified devices call `GET /sync/delta?cursor=...`, download only missing chunks from S3/CDN, and reconstruct the updated file atomically on disk.',
    ],
    deepDives: [
      {
        question: 'Fixed-size 4 MB chunking vs Content-Defined Chunking (rolling hash / Rabin)?',
        answer:
          'Inserting 10 bytes at the start of a 100 MB file shifts every byte offset, invalidating ALL 25 fixed-size chunks and forcing a full re-upload! Content-defined chunking places split boundaries based on content hashes, isolating the shift to just 1 local chunk while reusing the other 24.',
      },
      {
        question: 'How do you handle two laptops editing the same file offline and reconnecting?',
        answer:
          'Never silently overwrite! Optimistic concurrency (`baseVersion` check) lets the first device commit version 5; the second receives `409 Conflict`, keeping its edits in a renamed **conflicted copy** (`report (conflicted copy).docx`) so zero user work is ever lost.',
      },
      {
        question: 'What is the subtle security risk of cross-user block deduplication?',
        answer:
          'An attacker knowing a secret file’s SHA-256 hash can probe `preflight` to learn whether another user already uploaded it (existence oracle). Mitigate by scoping dedup per tenant/user or using convergent encryption + server-side HMAC salts.',
      },
    ],
    buildingBlocks: ['bb-object-storage', 'bb-sql-db', 'bb-realtime-gateway', 'bb-event-stream', 'bb-cdn'],
    hint: 'Anchor the design on three Dropbox signatures: **Block Storage vs Metadata DB split**, **Content-Defined Chunking + SHA-256 delta sync**, and **conflicted-copy preservation**.',
    edgeCases: [
      'Chunk uploaded to S3 successfully but `commit` never arrives (garbage-collect unreferenced orphan blocks after TTL).',
      'Deleting a shared file while another device holds stale references (soft delete + ref-counting GC).',
      'Huge folder with 100k tiny files syncing on startup (batch metadata manifest + rate-limit small chunk RPCs).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w11-uber-ride-matching',
    week: 11,
    dayIndex: 73,
    slotType: 'weekday',
    title: 'Design Uber ride matching',
    difficulty: 'Hard',
    topic: 'Product Designs: Real-time, Media & Location',
    pattern: 'In-Memory Spatial Index (H3/Geohash) + Atomic Driver Offer Lease',
    exerciseType: 'design',
    timeboxMinutes: 60,
    referenceUrl: 'https://www.uber.com/blog/engineering/',
    referenceSource: 'Uber Engineering Blog',
    prompt:
      'Design a real-time ride-hailing matching backend like Uber that tracks live driver locations, shows nearby cars to riders, dispatches ride requests with low latency, and prevents assigning the same driver to two riders.',
    functionalRequirements: [
      'Ingest continuous GPS location updates from active drivers every ~4 seconds.',
      'Return nearby available drivers for a rider’s pickup point and ETA estimate.',
      'Dispatch a ride request to the best candidate driver, cascading to the next if declined or timed out.',
      'Track trip state transitions (`REQUESTED → MATCHED → IN_PROGRESS → COMPLETED`).',
    ],
    nonFunctionalRequirements: [
      'High ephemeral write throughput (~250k+ GPS pings/sec globally).',
      'Matching and dispatch p99 < 500 ms (nearby lookup < 50 ms).',
      'Strong guarantee against double-dispatching a single driver.',
    ],
    estimation:
      '1,000,000 active drivers pinging every 4 s = 250,000 GPS writes/sec! Each live record (`driver_id, lat, lng, status, h3_cell, ts`) ≈ 100 B -> 1M * 100 B = 100 MB hot working set total (fits trivially in sharded RAM/Redis!). Ride requests: ~100k rides/hr peak (~30 QPS match requests globally, concentrated in metro hubs).',
    coreEntities: [
      'driver_live_location(driver_id, lat, lng, h3_cell, status, updated_at) in Redis/in-memory',
      'rides(ride_id, rider_id, driver_id, pickup_h3, status, fare_cents)',
      'driver_offers(offer_id, ride_id, driver_id, expires_at, status)',
    ],
    apiSketch: `POST /v1/drivers/location  (every 4s over WS/HTTP)
{ "driverId": "d-77", "lat": 10.7769, "lng": 106.7009, "status": "AVAILABLE" }

POST /v1/rides/request
Idempotency-Key: uuid
{ "pickupLat": 10.775, "pickupLng": 106.701, "dropoffLat": 10.80, "dropoffLng": 106.66 }
-> 202 { "rideId": "r-901", "status": "MATCHING" }

POST /v1/drivers/offers/{offerId}/accept  -> atomic lease lock check`,
    highLevelDesign: [
      'Route high-frequency driver GPS pings to a **Location Service** that maps `(lat, lng)` to an **H3 hexagonal cell** and updates sharded in-memory / Redis Geo stores (with 30 s TTL for silent disconnects), NOT disk-bound RDBMS.',
      'Async stream GPS breadcrumbs to Kafka -> cold storage for ML ETA/surge pricing and trip replay.',
      'On ride request, the **Matching Service** queries the pickup cell plus its 6 surrounding H3 rings (k-ring expansion if empty), ranks top ~10 drivers via real road-network ETA service (not straight-line distance!), and dispatches sequentially.',
      'Protect against double-dispatch by taking an atomic **15-second driver offer lock** in Redis/SQL (`AVAILABLE → OFFERED`) before pushing the prompt to the driver’s app.',
    ],
    deepDives: [
      {
        question: 'H3 hexagonal grid vs Geohash vs Quadtree for live drivers?',
        answer:
          'Quadtrees rebalance poorly under 250k writes/sec of moving points. Geohash rectangular cells have uneven corner neighbor distances and edge artifacts. **Uber H3** uses uniform hexagonal cells where all 6 neighbors sit at equal center-to-center distance, and resolution levels cleanly match city density without mutating tree pointers.',
      },
      {
        question: 'Why batch/filter before calling the Routing/ETA service?',
        answer:
          'Computing exact road-network ETAs across 1,000 nearby drivers per ride is too slow. Use H3 k-ring in memory to narrow down to the 10–20 closest straight-line candidates in < 5 ms, then call the graph-based routing/ETA service only on those candidates (taking rivers, one-way streets, and traffic into account).',
      },
    ],
    buildingBlocks: ['bb-geo-index', 'bb-cache-redis', 'bb-realtime-gateway', 'bb-sql-db', 'bb-event-stream'],
    hint: 'Separate **hot ephemeral location writes (in-memory H3/Redis)** from **durable trip state transitions (SQL + atomic driver offer lock)**.',
    edgeCases: [
      'Driver enters tunnel and stops sending GPS pings (30 s TTL marks offline so riders aren’t matched to ghosts).',
      'Two riders simultaneously dispatch the exact same nearest driver (atomic `driver_lock` TTL 15 s resolves race).',
      'Driver accepts offer at second 14.9 just as timeout fires (verify offer state atomically inside SQL/Redis).',
      'City-wide demand spike (airport/rain) requiring hot-cell load shedding and surge pricing.',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w11-search-autocomplete',
    week: 11,
    dayIndex: 74,
    slotType: 'weekday',
    title: 'Design Search Autocomplete',
    difficulty: 'Medium',
    topic: 'Product Designs: Real-time, Media & Location',
    pattern: 'In-Memory Sharded Prefix Trie + Precomputed Top-K',
    exerciseType: 'design',
    timeboxMinutes: 45,
    referenceUrl: 'https://github.com/donnemartin/system-design-primer',
    referenceSource: 'System Design Primer — Typeahead / Autocomplete',
    prompt:
      'Design a global search autocomplete (typeahead) service returning the top 5 query suggestions per keystroke in under 100 ms for 10M DAU without stressing primary search databases.',
    functionalRequirements: [
      'Return top 5 most popular query suggestions matching a user-typed prefix.',
      'Update suggestion rankings periodically to reflect trending searches while filtering profanity/sensitive terms.',
      'Support debounced client requests and prefix caching at the edge.',
    ],
    nonFunctionalRequirements: [
      'End-to-end latency < 100 ms p99 (server-side lookup < 15 ms).',
      'High availability (graceful empty list if down — never block main search submission).',
      'Support 50k+ QPS during peak browsing hours.',
    ],
    estimation:
      '10M DAU * 10 searches/day * 4 keystrokes/search = 400M typeahead queries/day (~4,600 QPS avg, ~20k–50k QPS peak with client debounce). Unique cleaned queries: 100M * 20 B = 2 GB raw strings; Trie storing top-5 pointers per prefix node expands to ~20–40 GB RAM — fits comfortably in a small replicated cluster (sharded by 2-char prefix if needed).',
    coreEntities: [
      'trie_node(prefix_char, children_map, top_k_queries[{query, score}])',
      'query_frequency_rollup(window_date, normalized_query, weighted_count)',
    ],
    apiSketch: `GET /v1/autocomplete?q=sys&limit=5&locale=en
Cache-Control: public, max-age=300
-> 200 {
  "prefix": "sys",
  "suggestions": ["system design", "system design primer", "system monitor", "systemd", "sysctl"]
}`,
    highLevelDesign: [
      'Reduce QPS at the client with 100–200 ms debounce, minimum 2-character threshold, and browser caching; put popular 1–3 char prefixes behind **CDN / Redis** (huge hit rate).',
      'Serve misses from an **in-memory Prefix Trie** where **every node precomputes its Top-K suggestions** so lookup takes `O(len(prefix))` (~1–2 ms) with zero subtree traversal.',
      'Log raw searches asynchronously via **Kafka** -> offline **batch aggregation (Spark)** applying recency decay + profanity filtering.',
      'Build fresh Trie snapshots offline every hour/day, push to object storage, and **atomically hot-swap** pointers in serving pods (blue/green reload) to avoid lock contention during updates.',
    ],
    deepDives: [
      {
        question: 'Why rebuild the Trie offline instead of updating node counts live on every keystroke?',
        answer:
          'Writing to shared Trie nodes on 50k QPS introduces lock contention and lets bots poison autocomplete within seconds. Offline hourly aggregation applies exponential decay, spam filtering, and produces immutable memory-mapped snapshots with zero read lock overhead.',
      },
      {
        question: 'How do you handle a sudden breaking-news trending query if offline builds run hourly?',
        answer:
          'Layer a tiny fast-moving **trending hot-prefix cache** (updated every 1–2 minutes by Flink/stream counting) merged in memory with the base hourly Trie results at query time.',
      },
    ],
    buildingBlocks: ['bb-search-index', 'bb-cache-redis', 'bb-cdn', 'bb-event-stream', 'bb-object-storage'],
    hint: 'Memorize the core optimization: store **precomputed Top-K results directly on every Trie node** and rebuild snapshots offline rather than mutating live RAM.',
    edgeCases: [
      'Hot prefix shard skew (e.g., `"a"`, `"s"` far hotter than `"z"` -> replicate hot prefix shards instead of naive single-char sharding).',
      'Unicode, accents, and Vietnamese diacritics normalization on prefix keys.',
      'Query length truncation (cap Trie depth at ~30–50 chars to bound RAM).',
      'Toxic/PII queries accidentally climbing into Top-K (blocklist filter before snapshot build).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w11-job-scheduler',
    week: 11,
    dayIndex: 75,
    slotType: 'saturday',
    title: 'Design a Distributed Job Scheduler',
    difficulty: 'Hard',
    topic: 'Product Designs: Real-time, Media & Location',
    pattern: 'Time-Bucketed Dispatch + Worker Lease + Idempotent Retry',
    exerciseType: 'drill',
    timeboxMinutes: 45,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview — System Design Breakdowns',
    prompt:
      'Design a distributed job scheduler supporting both one-off delayed tasks ("send reminder in 30 min") and recurring cron schedules across millions of jobs with at-least-once execution and crash recovery.',
    functionalRequirements: [
      'Create, pause, update, and cancel delayed or recurring cron jobs.',
      'Dispatch due jobs to worker pools within a few seconds of scheduled `run_at`.',
      'Retry failed executions with exponential backoff and route exhausted jobs to a Dead-Letter Queue (DLQ).',
    ],
    nonFunctionalRequirements: [
      'At-least-once execution guarantee (zero silently dropped jobs when a scheduler/worker crashes).',
      'Handle top-of-the-hour `:00:00` cron bursts smoothly without crashing workers.',
      'Horizontal scalability to 10M+ active schedules.',
    ],
    estimation:
      '10M scheduled jobs/day (~115 jobs/s avg), with heavy top-of-the-hour cron spike where 20% fire at `00:00` -> burst ~50,000 jobs within 1 minute (~850 jobs/s peak). Each job row ≈ 512 B -> 10M rows ≈ 5 GB DB footprint; easily queried via composite index `(status, shard_id, next_run_at)`.',
    coreEntities: [
      'jobs(job_id, shard_id, schedule_expr, payload, status, next_run_at, max_retries)',
      'job_executions(exec_id, job_id, scheduled_for, attempt, status, lease_until, worker_id)',
    ],
    apiSketch: `POST /v1/jobs
Idempotency-Key: uuid
{ "type": "SEND_DIGEST", "cron": "0 9 * * *", "payload": { "tenantId": 42 }, "maxRetries": 3 }
-> 201 { "jobId": "job-55", "nextRunAt": "2027-03-16T09:00:00Z" }

-- Scheduler poll query (no duplicate pickup across dispatchers!)
SELECT exec_id, payload FROM job_executions
WHERE shard_id = $1 AND status = 'SCHEDULED' AND scheduled_for <= NOW()
ORDER BY scheduled_for LIMIT 500
FOR UPDATE SKIP LOCKED;`,
    highLevelDesign: [
      'Persist jobs and concrete upcoming executions in a **sharded SQL DB** indexed on `(shard_id, status, scheduled_for)`.',
      'Stateless **Dispatcher nodes** claim shards via coordination leases (etcd) and run short queries with `FOR UPDATE SKIP LOCKED` to move due jobs cleanly into **Kafka / SQS** task queues.',
      'Stateless **Worker pools** consume queued tasks (with visibility timeout / lease), execute idempotent job handlers, and commit `SUCCEEDED` or schedule backoff retries.',
      'A lightweight **Reaper** scans stuck `RUNNING` rows whose `lease_until < NOW()` (crashed worker) and re-enqueues them safely; exhausted tasks land in a **DLQ** with alert hooks.',
    ],
    deepDives: [
      {
        question: 'How do you handle a massive `:00:00` cron thundering herd?',
        answer:
          'Add optional small random jitter (`+0..60 s`) to non-strict cron jobs, separate high-priority SLA queues from bulk batch queues, and let Kafka buffer the dispatch spike while workers pull at their own sustainable concurrency (backpressure).',
      },
      {
        question: 'How do you prevent double-execution when a worker hangs past its visibility timeout?',
        answer:
          'Distributed schedulers fundamentally offer *at-least-once* dispatch. Combine unique `(job_id, scheduled_for)` execution keys with idempotent handlers (e.g., check if digest already sent before mailing) and fencing tokens on execution writes to achieve *effectively-once* outcomes.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-message-queue', 'bb-coordination', 'bb-event-stream'],
    hint: 'Separate the **timing/scheduling plane** (SQL `FOR UPDATE SKIP LOCKED` / sharded time buckets) from the **execution plane** (queue + idempotent workers + visibility lease).',
    edgeCases: [
      'Recurring cron job taking longer than its interval (enforce overlap policy: `SKIP` vs `ALLOW`).',
      'Daylight Saving Time transitions causing ambiguous/skipped cron hours (store UTC or explicit IANA TZ rules).',
      'Deleting/cancelling a job already pushed into Kafka (workers check DB `status != CANCELLED` before running).',
      'Poison job crashing every worker pod it touches (track attempt count -> DLQ + alert).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w11-ad-click-aggregator',
    week: 11,
    dayIndex: 76,
    slotType: 'sunday',
    title: 'Design an Ad Click Aggregator',
    difficulty: 'Hard',
    topic: 'Product Designs: Real-time, Media & Location',
    pattern: 'Kafka + Flink Event-Time Windowing + Batch Reconciliation',
    exerciseType: 'design',
    timeboxMinutes: 60,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview — System Design Breakdowns',
    prompt:
      'Design a real-time Ad Click Aggregator tracking clicks across millions of ads, serving near-real-time advertiser dashboards (1-minute granularity), deduplicating invalid clicks, and producing auditable billing numbers.',
    functionalRequirements: [
      'Ingest ad click events continuously with low impact on redirect latency.',
      'Return click counts per `ad_id` over recent 1-minute windows for advertiser dashboards.',
      'Deduplicate retried/bot duplicate clicks and handle delayed mobile events accurately.',
      'Produce reconciled exact daily totals suitable for advertiser invoicing.',
    ],
    nonFunctionalRequirements: [
      'Ingest peak 100,000 clicks/sec without losing events.',
      'Dashboard freshness < 1–2 minutes behind real time.',
      'Query latency p95 < 500 ms for advertiser campaign reports.',
    ],
    estimation:
      '100,000 clicks/sec * 86,400 s = ~8.6B clicks/day! Raw event ≈ 200 B -> ~1.7 TB/day raw compressed down to ~400 GB/day in Parquet/S3. Aggregated to 1-minute buckets across 1M active ads (~100k active/min * 100 B = 10 MB/min) -> ~14.4 GB/day in OLAP (ClickHouse/Pinot) — ~100x smaller for fast queries!',
    coreEntities: [
      'click_event(click_id, ad_id, campaign_id, user_id, event_time, ip, device_fp)',
      'ad_click_agg_1m(ad_id, window_start_utc, click_count, unique_users)',
      'daily_billing_rollup(ad_id, date_utc, reconciled_clicks, amount_cents)',
    ],
    apiSketch: `GET /v1/click?adId=a-42&impId=imp-991&sig=hmac  -> 302 Redirect to landing page + async emit

GET /v1/ads/{adId}/stats?from=2027-03-15T10:00Z&to=2027-03-15T11:00Z&granularity=1m
-> 200 { "adId": "a-42", "buckets": [{ "ts": "...", "clicks": 1842 }] }`,
    highLevelDesign: [
      'Redirect Service immediately returns `302 Found` to the advertiser landing page while asynchronously producing signed click events (keyed by `ad_id`) into **Kafka**.',
      '**Apache Flink** consumes Kafka, filters fraud/duplicates using `click_id` / `(impression_id, ad_id)` dedup state (TTL window), and aggregates 1-minute **event-time tumbling windows** with watermarks.',
      'Sink finalized window counts idempotently into a fast **OLAP / Time-Series store (ClickHouse / Pinot / DynamoDB)** powering advertiser dashboards.',
      'Simultaneously dump raw Kafka events to **Object Storage (S3/Parquet)** for an overnight **batch reconciliation job** that processes ultra-late events and generates final billing invoices.',
    ],
    deepDives: [
      {
        question: 'Processing time vs Event time + Watermarks — why is this the make-or-break detail?',
        answer:
          'A click made at `10:00:58` on a flaky 3G train arrives at `10:02:15`. Processing-time aggregation wrongly bills it to the `10:02` bucket. Using **event time** with a 2-minute **watermark** lets Flink hold the `10:00` window open briefly for late arrivals while emitting dashboards promptly, routing anything even later to the batch side-output.',
      },
      {
        question: 'How do you handle a viral Super Bowl ad sending 30,000 clicks/sec to one `ad_id` partition?',
        answer:
          'A single `ad_id` key skews one Kafka partition and one Flink task slot. Use **salted pre-aggregation** (`ad_id + "_" + rand(0..9)`) in stage 1 to split clicks across 10 workers, then sum the 10 partial counts in stage 2.',
      },
      {
        question: 'How do you make billing exact when streaming systems run at-least-once?',
        answer:
          'Pair Flink RocksDB checkpoints + deterministic `click_id` deduplication (signed token issued on ad impression so bots cannot invent fresh IDs) + idempotent OLAP upserts `(ad_id, window_start)`. Reconcile nightly against immutable raw Parquet logs in S3.',
      },
    ],
    buildingBlocks: ['bb-event-stream', 'bb-stream-processor', 'bb-object-storage', 'bb-wide-column'],
    hint: 'Always combine the **Speed Layer** (Flink event-time windows + watermark + dedup) with the **Batch Reconciliation Layer** (S3 Parquet -> exact billing) and call out salted keys for viral ads.',
    edgeCases: [
      'Click fraud bots replaying the same redirect URL (verify server-signed `impression_id` with expiry).',
      'Flink worker crash mid-window (recover exact state from distributed checkpoints stored in S3).',
      'Hot celebrity ad saturating one Kafka partition (salted keys / two-stage aggregation).',
      'Events arriving hours late past the watermark cutoff (side-output -> batch reconciliation).',
    ],
  },

  // =========================================================================
  // WEEK 12 — TIMED MOCKS (dayIndex 77..83; ALL mock, isMockSession: true, 45m)
  // =========================================================================
  {
    kind: 'design',
    id: 'sd-w12-twitter-timeline',
    week: 12,
    dayIndex: 77,
    slotType: 'weekday',
    title: 'Design Twitter/X timeline',
    difficulty: 'Hard',
    topic: 'Timed Mocks',
    pattern: 'Hybrid Fan-Out (Push Normal / Pull Celebrity)',
    exerciseType: 'mock',
    timeboxMinutes: 45,
    isMockSession: true,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed',
    referenceSource: 'Hello Interview — News Feed Breakdown',
    prompt:
      '45-minute mock: Design Twitter/X’s core post & home timeline system serving 300M DAU, supporting creating posts (text + media), following users, and reading a chronological/ranked home timeline in < 200 ms.',
    functionalRequirements: [
      'Create posts (<= 280 chars + optional media attachment).',
      'Follow and unfollow users.',
      'View a user’s Home Timeline (posts from followed accounts) with cursor pagination.',
      'View a user’s Profile Timeline (their own posts).',
    ],
    nonFunctionalRequirements: [
      'Read-heavy ratio (~100:1): home timeline read p99 < 200 ms.',
      'High availability (eventual consistency of a few seconds for post visibility is acceptable).',
      'Graceful handling of celebrity accounts with 50M+ followers (no fan-out write freeze).',
    ],
    estimation:
      '300M DAU, 500M tweets/day (~5.8k write QPS avg, ~20k peak). Timeline reads: 300M * 10 refreshes/day = 3B reads/day (~35k QPS avg, ~100k QPS peak). Precomputed timeline cache: 300M * 500 tweet IDs * 8 B = 1.2 TB RAM across Redis cluster (only keep active users in RAM -> ~400 GB hot).',
    coreEntities: [
      'users(user_id, handle, follower_count, is_celebrity)',
      'tweets(tweet_id_snowflake, author_id, text, media_urls, created_at)',
      'follows(follower_id, followee_id, created_at)',
      'home_timeline_cache(user_id -> Redis list of tweet_ids)',
    ],
    apiSketch: `POST /v1/tweets
{ "text": "Hello distributed systems!", "mediaIds": ["m-1"] }
-> 201 { "tweetId": "1902348819201" }

GET /v1/timeline/home?cursor=1902348819201&limit=20
-> 200 { "tweets": [...], "nextCursor": "1902348810042" }`,
    highLevelDesign: [
      'Store tweets durably in a sharded DB / Wide-Column store keyed by Snowflake `tweet_id` (naturally time-sortable for cursor pagination).',
      'On write from a **normal user** (< 50k–100k followers), emit to Kafka -> fan-out workers **push** `tweet_id` into followers’ Redis home-timeline lists.',
      'On write from a **celebrity** (> 100k followers), **skip fan-out-on-write**; store only in their author timeline cache.',
      'On `GET /timeline/home`, read cached `tweet_id`s from the user’s Redis inbox, **pull & merge** recent posts from followed celebrities on read, then hydrate tweet bodies from a batched Redis/DB cache.',
    ],
    deepDives: [
      {
        question: 'Why does pure fan-out-on-write fail for a 50M-follower celebrity?',
        answer:
          'One tweet triggers 50M Redis pushes — taking minutes and stalling normal users’ tweets behind a massive queue backlog. Switching celebrities to fan-out-on-read keeps writes O(1) while adding only a tiny merge step on read.',
      },
      {
        question: 'How do you handle inactive users and deleted/edited tweets?',
        answer:
          'Do not waste RAM fanning out to users inactive for > 7–14 days; rebuild their timeline lazily on next login via fan-out-on-read. Keep timeline lists storing only `tweet_id`s (not full text), so deleting a tweet in the source table/cache automatically prevents stale content from hydrating.',
      },
    ],
    buildingBlocks: ['bb-cache-redis', 'bb-event-stream', 'bb-wide-column', 'bb-sql-db', 'bb-cdn'],
    hint: 'Clock check: hit Requirements by 05:00, HLD by 25:00, then proactively lead Deep Dives with **Hybrid Fan-out** and **Snowflake cursor hydration**.',
    edgeCases: [
      'Follow/unfollow race condition leaving stale tweets in cache (filter/rebuild on unfollow).',
      'Hot tweet body hydration creating a Redis hot key (add local L1 cache on app pods for viral tweets).',
      'Offset pagination breaking when new tweets arrive at the top (always use Snowflake cursor pagination).',
      'Empty timeline for brand-new user with 0 follows (fallback to trending/recommended feed).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w12-hotel-reservation',
    week: 12,
    dayIndex: 78,
    slotType: 'weekday',
    title: 'Design a Hotel Reservation System',
    difficulty: 'Hard',
    topic: 'Timed Mocks',
    pattern: 'Per-Day Inventory Counters + Atomic Conditional UPDATE',
    exerciseType: 'mock',
    timeboxMinutes: 45,
    isMockSession: true,
    referenceUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
    referenceSource: 'PostgreSQL Docs — Transactions & Concurrency',
    prompt:
      '45-minute mock: Design a hotel booking platform like Booking.com / Airbnb Hotels supporting city/date availability search, room-type pricing, safe multi-night reservations, and cancellations without overbooking.',
    functionalRequirements: [
      'Search hotels by city, check-in/check-out dates, and guest count with live prices.',
      'View hotel details and room-type availability.',
      'Book one or more rooms for a multi-night stay with idempotency and temporary hold.',
      'Cancel reservations and restore room inventory cleanly.',
    ],
    nonFunctionalRequirements: [
      'Zero unintended overbooking (strong consistency on final booking transaction).',
      'Read/write ratio ~100:1; search p99 < 300 ms.',
      'Prevent duplicate bookings or charges when users double-click or retry.',
    ],
    estimation:
      '1M hotels, avg 5 room types = 5M room types. Pre-materializing 365 days of per-day inventory = `5M * 365 ≈ 1.8B` rows (~100 B/row = 180 GB uncompressed) — manageable in a sharded PostgreSQL cluster partitioned by `hotel_id` or `region`. Bookings: 2M/day (~23 QPS avg, ~200 QPS peak); searches: ~20k QPS peak.',
    coreEntities: [
      'hotels(hotel_id, city_id, name, rating, lat, lng)',
      'room_type_inventory(hotel_id, room_type_id, stay_date, total_count, total_reserved, price_cents)',
      'reservations(res_id, hotel_id, room_type_id, check_in, check_out, status, idempotency_key)',
    ],
    apiSketch: `GET /v1/hotels/search?city=DAD&checkIn=2027-04-10&checkOut=2027-04-13&guests=2

POST /v1/reservations
Idempotency-Key: uuid
{ "hotelId": "h-12", "roomTypeId": "deluxe", "checkIn": "2027-04-10", "checkOut": "2027-04-13", "qty": 1 }

-- Atomic multi-night reservation check
UPDATE room_type_inventory
SET total_reserved = total_reserved + $qty
WHERE hotel_id = $h AND room_type_id = $rt
  AND stay_date >= $check_in AND stay_date < $check_out
  AND (total_reserved + $qty) <= total_count;
-- Assert updated_rows == (check_out - check_in) days; else ROLLBACK!`,
    highLevelDesign: [
      'Serve hotel search from a read-optimized **Search Index (Elasticsearch)** + Redis cache updated asynchronously from inventory changes (tolerates 1–2 s staleness while browsing).',
      'Model room inventory as **one row per `(hotel_id, room_type_id, stay_date)`** in sharded **PostgreSQL** (`hotel_id` shard key keeps all nights of one hotel in a single ACID shard).',
      'On booking, check `Idempotency-Key`, execute the single multi-night atomic conditional UPDATE inside a DB transaction (verifying `updated_rows == num_nights`), and create a `PENDING` reservation with payment hold.',
      'Complete payment via idempotent PSP call/Saga; cancel/expire safely decrements `total_reserved` on failure.',
    ],
    deepDives: [
      {
        question: 'Why model inventory as per-day counters instead of querying overlapping reservation date ranges?',
        answer:
          'Checking `total_count - COUNT(overlapping reservations)` forces range locks across rows and complicates concurrent inserts (phantom reads). Pre-materialized `(hotel_id, room_type_id, stay_date)` counter rows let a single atomic conditional UPDATE reserve multi-night stays fast and deadlock-free.',
      },
      {
        question: 'How would you support intentional 5–10% hotel overbooking safely?',
        answer:
          'Replace the SQL guard `<= total_count` with `<= FLOOR(total_count * overbooking_factor)` configured per hotel/season, while keeping audit logs so operations can monitor real cancellation curves.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-search-index', 'bb-cache-redis', 'bb-message-queue'],
    hint: 'Sharding Postgres by `hotel_id` guarantees multi-night bookings stay inside ONE shard transaction — no 2PC needed!',
    edgeCases: [
      'Multi-night booking where night 1 & 3 are free but night 2 is sold out (assert `rows_affected == num_nights` or rollback).',
      'Double-click on Book button (enforced by unique `Idempotency-Key`).',
      'User searches stale cached room availability then gets 409 on final checkout (clear UX message + refresh prices).',
      'Check-in/check-out timezone differences (store `stay_date` as hotel-local `DATE`, never raw UTC timestamp).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w12-payment-system',
    week: 12,
    dayIndex: 79,
    slotType: 'weekday',
    title: 'Design a Payment System',
    difficulty: 'Hard',
    topic: 'Timed Mocks',
    pattern: 'Idempotent Pay-In/Out + Double-Entry Ledger + Reconciliation',
    exerciseType: 'mock',
    timeboxMinutes: 45,
    isMockSession: true,
    referenceUrl: 'https://stripe.com/blog/idempotency',
    referenceSource: 'Stripe Engineering — Idempotency & Robust Payment APIs',
    prompt:
      '45-minute mock: Design an end-to-end payment platform (like Stripe/Shopify Pay) processing customer card charges (pay-in) and merchant payouts (pay-out) with strict correctness, auditability, and PSP failure resilience.',
    functionalRequirements: [
      'Accept payment intents/orders from merchants and charge customers via external PSPs (Stripe/Adyen/card networks).',
      'Track accurate merchant balances via a double-entry ledger.',
      'Execute batched daily/weekly merchant payouts.',
      'Handle asynchronous PSP webhooks and reconcile daily settlement files.',
    ],
    nonFunctionalRequirements: [
      'Zero double-charges and zero lost money (exactly-once financial effect).',
      'Strong consistency and full immutable audit trail for compliance.',
      'PCI-DSS scope minimization (never store raw card PANs on internal servers).',
    ],
    estimation:
      '10M payment transactions/day (~116 QPS avg, ~1,000 QPS peak). Each payment creates 1 payment row + 2–4 ledger entries (~1 KB total) -> ~10 GB/day (~3.6 TB/year). A single well-indexed PostgreSQL primary handles ~1,000 OLTP writes/s comfortably with read replicas and time-based archival.',
    coreEntities: [
      'payment_events(id, idempotency_key, merchant_id, amount_cents, currency, status, psp_tx_id)',
      'payment_orders(order_id, payment_event_id, seller_id, amount_cents, status)',
      'ledger_entries(entry_id, tx_id, account_id, debit_cents, credit_cents, currency, created_at)',
      'wallet_balances(account_id, currency, available_cents, pending_cents, version)',
    ],
    apiSketch: `POST /v1/payments
Idempotency-Key: uuid
{ "checkoutId": "co-99", "buyerId": "u-1", "amountCents": 12900, "currency": "USD", "cardToken": "pm_tok" }

-- Asynchronous PSP webhook callback (verify HMAC signature!)
POST /v1/webhooks/psp  (event_id deduped in DB)
{ "eventId": "evt_77", "pspTxId": "ch_12", "status": "SUCCEEDED" }`,
    highLevelDesign: [
      'Tokenize raw card data directly on the client SDK with the PSP so internal APIs only see safe tokens (minimizing PCI-DSS scope).',
      'Payment Service records `payment_event` (`NOT_STARTED`) with unique `Idempotency-Key`, forwards payment asynchronously (or sync with bounded timeout + retry) to the PSP via a **PSP Adapter**, and tracks strict state machine transitions.',
      'On success (response or verified HMAC webhook), atomically append paired entries into the **immutable Double-Entry Ledger** (`DEBIT buyer/clearing, CREDIT merchant_pending`) and emit payout/receipt events via transactional outbox.',
      'Run automated **daily Reconciliation** matching internal ledger rows against external PSP settlement CSVs/APIs; route mismatches to an operations review queue.',
    ],
    deepDives: [
      {
        question: 'Why are internal Wallet + Ledger + Reconciliation ALL needed even when using a reliable PSP?',
        answer:
          'Third-party PSP APIs time out, drop webhooks, settle currency fees differently, or report delayed chargebacks. The **idempotency key** prevents duplicate charges at request time, the **double-entry ledger** proves every internal balance mathematically, and **reconciliation** acts as the final safety net catching silent external discrepancies.',
      },
      {
        question: 'How do you handle PSP outages without losing checkout revenue?',
        answer:
          'Wrap PSP adapters with circuit breakers and multi-PSP routing (e.g., failover to backup acquirer Adyen when Stripe error rate crosses threshold). Never auto-switch mid-flight for an ambiguous timeout without verifying the first PSP’s status, or you risk charging the card twice.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-message-queue', 'bb-api-gateway', 'bb-object-storage'],
    hint: 'Mention all four golden words in the first 15 minutes: **PSP tokenization (PCI)**, **Idempotency-Key**, **Double-Entry Ledger**, and **Reconciliation**.',
    edgeCases: [
      'Forged PSP webhook callbacks (always validate HMAC signature + timestamp replay window).',
      'Ambiguous timeout switching to backup PSP (double-charge hazard!).',
      'Currency rounding/floating-point bugs (ALWAYS store integers in minor units like cents!).',
      'Partial refunds and chargebacks (append reversing ledger entries; never delete old ones).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w12-leetcode-judge',
    week: 12,
    dayIndex: 80,
    slotType: 'weekday',
    title: 'Design LeetCode (online judge)',
    difficulty: 'Hard',
    topic: 'Timed Mocks',
    pattern: 'Async Judge Queue + Hardened MicroVM Sandbox + Contest Leaderboard',
    exerciseType: 'mock',
    timeboxMinutes: 45,
    isMockSession: true,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview — System Design Breakdowns',
    prompt:
      '45-minute mock: Design an online coding judge like LeetCode supporting browsing problems, submitting untrusted user code in multiple languages, returning verdicts safely, and running live weekly contests with real-time leaderboards.',
    functionalRequirements: [
      'Browse problem statements and run code against sample or full hidden test suites.',
      'Return structured verdicts (`AC`, `WA`, `TLE`, `MLE`, `RE`, `CE`) plus runtime/memory percentiles.',
      'Host weekly contests (50k+ concurrent users) with a live ranked leaderboard.',
    ],
    nonFunctionalRequirements: [
      'Strong security isolation: untrusted user code must never escape, read secrets, or access the network.',
      'Interactive `run` feedback < 3 s; contest submission spikes absorbed cleanly.',
      'Zero impact on core problem browsing if judge workers saturate.',
    ],
    estimation:
      '5M submissions/day (~58/s avg); during a weekly contest peak: 50k participants * 2 submits in 10 min -> ~200–500 submit/s burst. Each execution averages ~1–2 s CPU -> peak needs ~500–1,000 concurrent sandbox slots (pre-warmed worker pool). Test case blobs: 3k problems * 10 MB = 30 GB in S3 cached locally on workers.',
    coreEntities: [
      'problems(problem_id, title, time_limit_ms, mem_limit_mb, test_suite_s3_key)',
      'submissions(sub_id, user_id, problem_id, lang, code, status, verdict, runtime_ms)',
      'contest_leaderboard(contest_id -> Redis Sorted Set ZSET of user_id scored by solved+penalty)',
    ],
    apiSketch: `POST /v1/problems/{id}/submit
{ "language": "python3", "code": "def solve(): ..." }
-> 202 { "submissionId": "sub-881", "status": "QUEUED" }

GET /v1/submissions/sub-881  (or WebSocket / SSE push)
-> 200 { "verdict": "AC", "runtimeMs": 48, "memoryMb": 16.4, "passedTests": "52/52" }`,
    highLevelDesign: [
      'Submission API persists the submission row (`QUEUED`), rate-limits per user, and pushes a job to **separate priority queues** (`run-fast` vs `submit-full` vs `contest`).',
      'Stateless **Judge Workers** pull jobs, fetch cached test cases from **Object Storage (S3)**, and run code inside hardened **Firecracker microVMs / gVisor** (read-only rootfs, zero outbound network, strict `cgroups` CPU/RAM/disk limits, `seccomp`, hard kill timeout).',
      'Workers write final verdict + runtime back to SQL, push updates to waiting clients via SSE/WebSocket (or short polling), and update the contest **Redis Sorted Set (`ZSET`)**.',
    ],
    deepDives: [
      {
        question: 'Why are bare Docker containers unsafe for running arbitrary untrusted code?',
        answer:
          'Standard Docker containers share the host Linux kernel — a single kernel privilege-escalation exploit or fork bomb can escape or crash sibling submissions. MicroVMs (**Firecracker**) or user-space kernels (**gVisor**) provide strong hardware/syscall isolation with ~100 ms cold-start (or near-instant from warm pools).',
      },
      {
        question: 'How do you absorb a 50k-user contest final-minute submission rush without timeouts?',
        answer:
          'Pre-warm sandbox pools 10 minutes before contest start, isolate contest workers from normal traffic, apply a per-user cooldown (1 submit / 5–10 s), and return `202 Accepted` immediately so clients poll/stream verdicts asynchronously while queues drain steadily.',
      },
    ],
    buildingBlocks: ['bb-message-queue', 'bb-object-storage', 'bb-sql-db', 'bb-cache-redis', 'bb-realtime-gateway'],
    hint: 'Spend serious Deep Dive time on the **Sandbox Threat Model** (Firecracker/gVisor, cgroups, no network egress, seccomp, fork-bomb PID cap) — that is the heart of LeetCode!',
    edgeCases: [
      'Infinite loop / fork bomb (`:(){ :|:& };:`) -> enforce PID limit, CPU time cap, and hard wall-clock kill.',
      'Code trying to print 10 GB to stdout or fill `/tmp` (cap stdout buffer & tmpfs size).',
      'Hidden test case leakage via timing or error messages (sanitize stderr/output diff for hidden cases).',
      'Contest tie-breaker encoding in Redis ZSET score (`solved_count * 10^10 - penalty_seconds`).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w12-message-queue',
    week: 12,
    dayIndex: 81,
    slotType: 'weekday',
    title: 'Design a Distributed Message Queue',
    difficulty: 'Hard',
    topic: 'Timed Mocks',
    pattern: 'Partitioned Append-Only Log + ISR Replication + Consumer Groups',
    exerciseType: 'mock',
    timeboxMinutes: 45,
    isMockSession: true,
    referenceUrl: 'https://kafka.apache.org/intro/',
    referenceSource: 'Apache Kafka — Introduction & Architecture',
    prompt:
      '45-minute mock: Design a high-throughput distributed message queue / event log like Apache Kafka supporting pub/sub consumer groups, strict per-partition ordering, durable retention, and horizontal scaling.',
    functionalRequirements: [
      'Producers publish messages to named topics (optionally keyed for ordering).',
      'Consumer groups read messages cooperatively; each partition is owned by at most one consumer per group.',
      'Support durable retention (e.g., 7 days) and replay from historical offsets.',
    ],
    nonFunctionalRequirements: [
      'High throughput: millions of messages/sec across brokers via sequential disk I/O.',
      'Low publish/consume latency (< 10–50 ms p99).',
      'Zero data loss for acknowledged writes (`acks=all`) across single-broker failure.',
    ],
    estimation:
      '1M messages/sec across cluster, avg payload 1 KB -> 1 GB/s ingress (~86 TB/day raw, ~30 TB/day compressed with zstd/lz4). With 7-day retention and 3x replication factor: `30 TB * 7 * 3 ≈ 630 TB` disk across e.g. 60–80 storage brokers (~8–10 TB NVMe/SSD each).',
    coreEntities: [
      'topic_metadata(topic, partition_id, leader_broker, replica_brokers, isr_set)',
      'segment_file(000000.log, 000000.index, base_offset) on disk',
      'consumer_offsets(group_id, topic, partition_id, committed_offset)',
    ],
    apiSketch: `produce(topic="orders", key="user-42", payload=bytes, acks="all")
-> { partition: 7, offset: 9182734, timestamp: ... }

fetch(topic="orders", partition=7, fromOffset=9182734, maxBytes=1048576)
-> { records: [...], highWatermark: 9182799 }

commitOffset(groupId="billing", topic="orders", partition=7, offset=9182799)`,
    highLevelDesign: [
      'Split each topic into **N partitions** distributed across stateless-routing **Brokers**; hash `key` to pick a partition so related messages maintain strict total ordering.',
      'Persist each partition as an immutable **append-only segmented log** on disk (with sparse offset index), rolling files at 1 GB for fast retention deletion.',
      'Use **Leader–Follower replication** with an **In-Sync Replica (ISR)** set managed by a Raft controller (KRaft); expose messages only up to the **High Watermark** (replicated across all ISR nodes) for zero-loss reads.',
      'Coordinate **Consumer Groups** via a Group Coordinator handling heartbeat membership, partition rebalancing, and offset commits stored in an internal compacted topic.',
    ],
    deepDives: [
      {
        question: 'How does Kafka read/write at GB/s even when storing logs on disk instead of RAM?',
        answer:
          'Three OS-level wins: (1) **Sequential disk appends** avoid slow random seeks; (2) **OS Page Cache** serves hot consumers straight out of kernel RAM with zero JVM heap/GC bloat; (3) **Zero-copy (`sendfile`)** streams bytes directly from page cache to the network socket without copying into user space.',
      },
      {
        question: 'Why pull-based consumers instead of pushing messages straight from brokers?',
        answer:
          'Pull lets slow consumers read at their own pace (natural backpressure) and batch multiple records in one network trip for huge throughput. Push risks overwhelming struggling consumers and requires complex broker-side flow control.',
      },
    ],
    buildingBlocks: ['bb-event-stream', 'bb-coordination', 'bb-message-queue'],
    hint: 'Open the black box: explain **partitioned append-only segment files**, **page cache + `sendfile`**, **ISR + High Watermark**, and **consumer group rebalancing**.',
    edgeCases: [
      'Producer retries after dropped ack causing duplicate records (idempotent producer sequence numbers).',
      'Hot key skewing all traffic to one partition (add salting or sub-key when strict ordering isn’t required).',
      'Slow consumer blocking a rebalance storm ("stop-the-world" -> use incremental cooperative rebalancing).',
      'Deleting old data efficiently (drop whole expired segment files rather than row-by-row deletes).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w12-doordash',
    week: 12,
    dayIndex: 82,
    slotType: 'saturday',
    title: 'Design a Food Delivery App (DoorDash)',
    difficulty: 'Hard',
    topic: 'Timed Mocks',
    pattern: 'Geo Search + Order Saga + Dual-Leg Dasher Dispatch',
    exerciseType: 'mock',
    timeboxMinutes: 45,
    isMockSession: true,
    referenceUrl: 'https://www.uber.com/blog/engineering/',
    referenceSource: 'Uber / Real-Time Dispatch Engineering',
    prompt:
      '45-minute mock: Design a food delivery platform like DoorDash / GrabFood connecting customers, restaurants, and couriers (dashers) with menu browsing, reliable checkout, live order tracking, and ETA-aware courier dispatch.',
    functionalRequirements: [
      'Browse nearby open restaurants, menus, and estimated delivery times.',
      'Place food orders, notify restaurants to confirm/prep, and process payment safely.',
      'Match an available dasher near the restaurant at the right prep time.',
      'Stream live order status and courier GPS location to the customer app.',
    ],
    nonFunctionalRequirements: [
      'Zero lost or double-charged orders across customer/restaurant/dasher coordination.',
      'Low latency restaurant search (< 200 ms p99) during lunch/dinner peaks.',
      'High ingestion throughput for live dasher GPS pings.',
    ],
    estimation:
      '10M DAU, 3M orders/day (~35 orders/s avg), heavily skewed to lunch/dinner peaks (~300 orders/s). 500k active dashers pinging every 5 s -> 100k GPS writes/sec (~50 MB hot RAM in Redis/H3 index). Live tracking pushes 300k active deliveries * 1 update/5 s = 60k outbound WebSocket/SSE events/s.',
    coreEntities: [
      'restaurants(id, h3_cell, menu_version, is_open, avg_prep_min)',
      'orders(order_id, customer_id, restaurant_id, dasher_id, status, total_cents, idempotency_key)',
      'dasher_locations(dasher_id, lat, lng, h3_cell, status) in Redis/in-memory',
      'dispatch_offers(offer_id, order_id, dasher_id, expires_at, status)',
    ],
    apiSketch: `GET /v1/restaurants?lat=10.77&lng=106.70&openNow=true

POST /v1/orders
Idempotency-Key: uuid
{ "restaurantId": "res-42", "items": [{ "itemId": "pho-1", "qty": 2 }], "paymentToken": "..." }

WSS /v1/orders/{orderId}/track
<- { "status": "PICKED_UP", "dasherLat": 10.779, "dasherLng": 106.698, "etaMin": 11 }`,
    highLevelDesign: [
      'Serve restaurant discovery from **Search Index + H3 geo filter + Redis cache**; keep menu images on CDN.',
      'Drive checkout with an **Orchestrated Order Saga**: validate cart & store open -> authorize payment (hold funds) -> notify restaurant (`PENDING_CONFIRM`) -> capture payment on acceptance (compensate/void on reject).',
      'Ingest dasher GPS pings into **in-memory H3/Redis Geo index** (same ephemeral pattern as Uber).',
      'Schedule **Just-in-Time Dasher Dispatch** timed to `prep_time - travel_to_store` using atomic 20 s offer leases so food stays hot and couriers don’t wait idle.',
    ],
    deepDives: [
      {
        question: 'How does DoorDash dispatch differ from Uber ride matching?',
        answer:
          'Uber matches a moving rider to the nearest driver *immediately* (pickup ETA is everything). Food delivery is a **two-leg problem with prep time**: dispatching a dasher right at order creation wastes 20 minutes standing in the kitchen. Dispatch must estimate `(restaurant_prep_time + pickup_travel_time)` and time the offer (or batch two nearby orders going the same direction).',
      },
      {
        question: 'How do you handle a restaurant silently ignoring a new order tablet?',
        answer:
          'Model a strict timeout step inside the Order Saga (e.g., 3 minutes): send escalating push/SMS alerts at 60 s and 120 s; if unacknowledged at 180 s, auto-cancel the order, void the payment authorization, and notify the customer promptly.',
      },
    ],
    buildingBlocks: ['bb-geo-index', 'bb-sql-db', 'bb-cache-redis', 'bb-realtime-gateway', 'bb-event-stream'],
    hint: 'Stand out from generic Uber answers by highlighting the **3-party Order Saga (customer + restaurant + dasher)** and **prep-time-aware dispatch**!',
    edgeCases: [
      'Item goes out of stock right as customer clicks Pay (restaurant adjusts/rejects -> partial refund or void auth).',
      'Menu price changes while cart sits open (snapshot item prices on order creation).',
      'Sudden rainstorm slashing dasher supply in one zone (throttling store radii / dynamic fees).',
      'Customer backgrounding the app (seamlessly fall back from WebSocket to APNs/FCM milestone pushes).',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w12-object-storage-s3',
    week: 12,
    dayIndex: 83,
    slotType: 'sunday',
    title: 'Design Object Storage (Amazon S3)',
    difficulty: 'Hard',
    topic: 'Timed Mocks',
    pattern: 'Metadata/Data Plane Split + Append-Only Chunks + Erasure Coding',
    exerciseType: 'mock',
    timeboxMinutes: 45,
    isMockSession: true,
    referenceUrl: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
    referenceSource: 'Amazon Dynamo / Distributed Storage Principles',
    prompt:
      '45-minute mock: Design a scalable, highly durable distributed Object Storage service like Amazon S3 supporting arbitrary-sized immutable objects (`PUT`/`GET`/`DELETE`), multipart uploads, versioning, and extreme durability.',
    functionalRequirements: [
      'Create buckets and store, retrieve, delete, and list immutable objects by `(bucket, key)`.',
      'Support multipart uploads for large objects (> 100 MB) and optional object versioning.',
      'List objects cleanly by prefix (`GET /bucket?prefix=logs/2027/`).',
    ],
    nonFunctionalRequirements: [
      'Durability: 11 nines (99.999999999% annual durability across disk/rack failures).',
      'Availability: 99.99% with strong read-after-write consistency.',
      'Scale to exabytes of data across millions of objects of mixed sizes (KB to TB).',
    ],
    estimation:
      '100 PB total data, average object 1 MB -> 100B objects! Metadata per object ≈ 1 KB -> `100B * 1 KB = 100 TB` metadata (must be sharded horizontally!). With **3x replication**, 100 PB raw costs 300 PB disk; with **8+4 Erasure Coding**, it costs only 150 PB disk — saving **150 PB** of hardware!',
    coreEntities: [
      'buckets(bucket_id, owner_id, region, versioning_enabled)',
      'object_metadata(bucket_id, object_key, version_id, size, etag, chunk_manifest_id, status)',
      'data_chunks(chunk_id, data_node_ids, ec_shard_info, checksum_crc32)',
    ],
    apiSketch: `PUT /{bucket}/{objectKey}  (or multipart: init -> uploadPart -> complete)
-> 200 OK { ETag: "\"md5...\"", VersionId: "v92" }

GET /{bucket}/{objectKey}   (supports HTTP Range: bytes=0-1023)
-> 200 OK  <byte stream>

GET /{bucket}?prefix=images/2027/&continuation-token=...
-> 200 { "objects": [...], "nextToken": "..." }`,
    highLevelDesign: [
      'Strictly separate the **Metadata Service** (sharded KV/SQL mapping `(bucket, key)` -> object version & chunk locations) from the **Data Plane** (Storage Nodes holding immutable raw byte blobs).',
      'Stream incoming `PUT` bytes through **Data Nodes** that pack many small objects into large **append-only volume files** (avoiding ext4 inode exhaustion), computing checksums per block.',
      'Protect durability across failure domains (racks/AZs) using **3x replication** for hot small objects and **Reed-Solomon Erasure Coding (e.g., 8+4)** for warm/large immutable volumes.',
      'Commit metadata pointing to the durably written volume/offset ONLY after storage acknowledges success (guaranteeing strong read-after-write consistency); run background **scrubbers** verifying checksums and repairing degraded shards.',
    ],
    deepDives: [
      {
        question: 'Why pack millions of small 50 KB objects into large append-only volume files (Haystack pattern)?',
        answer:
          'Storing 100B tiny files as individual POSIX files wastes inodes and forces multiple disk seeks per GET (directory lookup -> inode -> data). Packing them sequentially into 10–64 GB append-only volumes lets a single RAM offset lookup serve the object in **one disk read**.',
      },
      {
        question: 'Erasure Coding (8+4) vs 3x Replication — what are the exact trade-offs?',
        answer:
          '3x replication adds 200% storage overhead (300% total) but offers instant low-CPU reads and simple recovery. Erasure Coding (8 data + 4 parity shards) survives up to 4 simultaneous node/rack failures at only **50% overhead** (150% total), trading extra CPU/network bandwidth during writes and degraded shard rebuilds.',
      },
      {
        question: 'How do you handle object `DELETE` and orphan garbage collection safely?',
        answer:
          'Never rewrite multi-GB volume files synchronously on DELETE. Write a lightweight tombstone in Metadata DB (so `GET` immediately returns 404), then let background compaction rewrite volumes once dead space crosses a threshold (e.g., >30%).',
      },
    ],
    buildingBlocks: ['bb-object-storage', 'bb-nosql-kv', 'bb-wide-column', 'bb-coordination', 'bb-load-balancer'],
    hint: 'Don’t treat S3 as a magic box — open it up: **Metadata vs Data plane**, **Haystack append-only volumes for small files**, **8+4 Erasure Coding math**, and **checksum scrubbing** for 11 nines!',
    edgeCases: [
      'Silent bit rot on idle disks (continuous background checksum scrubbing + auto-repair from parity shards).',
      'Client crashes midway through multipart upload (lifecycle policy aborts & reclaims uncommitted parts after 7 days).',
      'Hot prefix listing/write hotspot (hash bucket+prefix metadata partitions cleanly).',
      'Concurrent `PUT` overwriting the same key (atomic metadata version swap guarantees linearizable last-writer-wins with zero half-written reads).',
    ],
  },
];
