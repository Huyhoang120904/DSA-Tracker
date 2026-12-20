import type { DesignProblem } from '../types';

export const SD_PROBLEMS_PART_2: DesignProblem[] = [
  // ================= WEEK 5: Caching (D28..D34) =================
  {
    kind: 'design',
    id: 'sd-w5-cache-patterns',
    week: 5,
    dayIndex: 28,
    slotType: 'weekday',
    title: 'Cache-aside vs read/write-through vs write-back',
    difficulty: 'Easy',
    topic: 'Caching',
    pattern: 'Cache Read/Write Strategy Selection',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies',
    referenceSource: 'AWS Builders’ Library',
    prompt: 'Select and design caching read/write strategies for three workloads inside an e-commerce platform: (1) product detail pages, (2) shopping cart sessions, and (3) real-time video view counters.',
    functionalRequirements: [
      'Serve product metadata reads with low latency and tolerate brief staleness after merchant edits.',
      'Persist user cart updates reliably without losing items on cache node restarts.',
      'Absorb high-frequency view-count increments without saturating the primary database.',
    ],
    nonFunctionalRequirements: [
      'P99 read latency < 10 ms on cached product and cart lookups.',
      'Zero silent data loss for shopping cart mutations during single-node failures.',
      'Reduce primary DB write load for view counters by at least 95%.',
    ],
    estimation: 'Product reads: 50,000 QPS peak (500K hot SKUs × 2 KB ≈ 1 GB RAM; 95% hit rate cuts DB reads to 2,500 QPS). View increments: 100,000 writes/sec; flushing batched 10s deltas cuts DB writes to ~5,000 rows/sec.',
    coreEntities: [
      'Product {product_id, title, price_cents, stock_hint, updated_at}',
      'Cart {user_id, items[], version, updated_at}',
      'ViewCounterBucket {video_id, window_start, delta}',
    ],
    apiSketch: `GET  /v1/products/{id}         -> Cache-aside (Redis TTL 300s + jitter)
PATCH /v1/products/{id}        -> DB update -> DELETE cache key
PUT  /v1/cart/items            -> Write-through (sync DB + Redis)
POST /v1/videos/{id}/view      -> INCR Redis -> async batch flush to DB every 10s`,
    highLevelDesign: [
      'Route product reads through Cache-Aside backed by Redis Cluster; on miss, fetch from SQL DB and populate Redis with jittered TTL.',
      'On merchant product edits, commit SQL transaction first and issue cache DELETE (not SET) to prevent out-of-order stale overwrites.',
      'Handle cart writes via Write-Through (or DB-first + synchronous cache update) so confirmed mutations are durable in SQL.',
      'Buffer view-count increments in Redis using Write-Back: a scheduled worker drains deltas every 10s and executes batched UPSERTs into SQL.',
      'Monitor cache hit ratio per workload so a sudden cold-cache spike triggers rate shedding rather than crushing the DB.',
    ],
    deepDives: [
      {
        question: 'Why not use Write-Back for shopping cart updates too?',
        answer: 'Write-Back acknowledges writes in RAM before they hit durable storage, risking lost cart items if a Redis primary crashes before flushing. For carts, user trust outweighs saving ~3–5 ms per mutation, so DB-first Write-Through or Cache-Aside is safer; reserve Write-Back for loss-tolerant counters or enable durable AOF + replay.',
      },
      {
        question: 'What happens if Redis fails completely while running Cache-Aside?',
        answer: 'Unlike Write-Through/Read-Through where the cache sits in the critical path, Cache-Aside apps can circuit-break around Redis timeouts and fall back to DB reads (protected by read replicas and load shedding). Always size degraded-mode DB limits explicitly instead of assuming 99% hit ratio forever.',
      },
    ],
    buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-api-gateway'],
    hint: 'Match durability and read/write ratio to each workload instead of applying one caching pattern everywhere.',
    edgeCases: [
      'Redis outage drops hit ratio from 98% to 0% simultaneously',
      'Concurrent write completes DB update before cache DELETE finishes',
      'Batch flusher crashes mid-drain and double-counts or drops view deltas',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w5-eviction-ttl-redis',
    week: 5,
    dayIndex: 29,
    slotType: 'weekday',
    title: 'Eviction (LRU/LFU) & TTL design with Redis',
    difficulty: 'Easy',
    topic: 'Caching',
    pattern: 'Memory Sizing + Eviction Policy + Jittered TTL',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://redis.io/docs/latest/develop/reference/eviction/',
    referenceSource: 'Redis Docs',
    prompt: 'Design Redis memory sizing, eviction policy, and TTL strategy for a multi-tenant API cache storing user profiles, product catalogs, and short-lived OTP codes on the same platform.',
    functionalRequirements: [
      'Cache 20M user profiles with bounded staleness under 10 minutes.',
      'Serve a skewed product catalog where 5% of SKUs generate 80% of traffic despite nightly analytics scans.',
      'Store 6-digit OTP verification codes that must strictly expire in 5 minutes and never be evicted early.',
    ],
    nonFunctionalRequirements: [
      'Maintain >= 92% cache hit ratio during nightly catalog crawls.',
      'Prevent OTP delivery/verification failures caused by RAM pressure from profile caching.',
      'Avoid synchronized TTL expiration spikes after batch cache-warming jobs.',
    ],
    estimation: 'Hot working set (20% of 20M profiles = 4M) × 1.5 KB (payload + ~80B Redis overhead) ≈ 6 GB. Add 40% headroom (fragmentation + RDB/AOF fork CoW + bursts) ≈ 10 GB Redis usable RAM per shard/pool. OTPs: 50K active × 200B ≈ 10 MB.',
    coreEntities: [
      'CacheProfile {key: "prof:{id}", value: JSON, ttl: 600±60s}',
      'CacheProduct {key: "sku:{id}", value: JSON, ttl: 1800±180s}',
      'OtpRecord {key: "otp:{phone}", value: hash, ttl: 300s (isolated pool)}',
    ],
    apiSketch: `# Pool A: Pure cache cluster (evictable)
maxmemory 12gb
maxmemory-policy allkeys-lfu
maxmemory-samples 10
SET sku:4412 "{...}" EX 1843   # 1800s + random(-180, +180)

# Pool B: Ephemeral security state (non-evictable)
maxmemory 2gb
maxmemory-policy noeviction
SET otp:+84901234567 "sha256:..." EX 300`,
    highLevelDesign: [
      'Split Redis into two isolated clusters: Pool A for evictable read caches and Pool B for critical ephemeral state (OTPs, rate-limit counters, locks).',
      'Configure Pool A with `allkeys-lfu` so one-off nightly catalog scans do not flush long-term hot products out of memory.',
      'Configure Pool B with `noeviction` plus alerting at 70% memory so OTP codes are never silently dropped under cache pressure.',
      'Attach random TTL jitter (±10%) to every cached profile and product entry to smear expirations smoothly over time.',
      'Enable `lazyfree-lazy-eviction yes` so freeing large values never stalls Redis’s single-threaded event loop.',
    ],
    deepDives: [
      {
        question: 'Why does `allkeys-lfu` beat `allkeys-lru` when nightly batch scans happen?',
        answer: 'LRU promotes any item touched once to the hottest end, so a single sequential scan over 10M cold SKUs sweeps the entire hot working set out of RAM (scan pollution). LFU tracks access frequency using a Morris logarithmic counter with decay, keeping genuinely popular items pinned while quickly evicting one-hit scans.',
      },
      {
        question: 'How does Redis approximate LRU/LFU instead of maintaining an exact linked list?',
        answer: 'Exact global LRU adds doubly-linked-list pointer overhead per key. Redis samples `maxmemory-samples` (default 5, tuned to 10) random keys per eviction cycle and drops the oldest/least-frequent one — nearly indistinguishable hit ratio at far lower RAM cost.',
      },
    ],
    buildingBlocks: ['bb-cache-redis', 'bb-sql-db'],
    hint: 'Separate evictable cache data from non-evictable correctness state (OTPs, locks) before picking an eviction policy.',
    edgeCases: [
      'Big-key deletion/eviction (>1 MB JSON) blocks Redis main thread latency',
      'Active vs lazy expiration lets expired keys consume RAM temporarily until sampled',
      'RDB snapshot fork doubles peak RAM briefly under heavy writes (copy-on-write)',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w5-cache-invalidation',
    week: 5,
    dayIndex: 30,
    slotType: 'weekday',
    title: 'Cache invalidation & consistency',
    difficulty: 'Medium',
    topic: 'Caching',
    pattern: 'Delete-on-Write + CDC Invalidation + Lease Tokens',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
    referenceSource: 'USENIX NSDI 2013 (Meta)',
    prompt: 'Eliminate persistent stale reads in a social profile service backed by MySQL (primary + read replicas) and a distributed Redis/Memcache cluster across two availability zones.',
    functionalRequirements: [
      'Ensure profile updates (display name, privacy flag) become visible to reads within seconds.',
      'Prevent concurrent read misses and writes from pinning an old profile version inside cache until TTL expiry.',
      'Keep caches synchronized even if the app crashes immediately after committing a MySQL write.',
    ],
    nonFunctionalRequirements: [
      'Bound maximum staleness window to <= 5 minutes even if an invalidation message is dropped.',
      'P99 cache invalidation propagation < 500 ms across both AZs.',
      'Handle at least 5,000 profile updates/sec without blocking the write API.',
    ],
    estimation: '5,000 updates/sec × 2 AZ invalidations = 10,000 Redis DEL commands/sec (trivial for a 3-shard Redis cluster handling 100K+ ops/sec). CDC binlog tail adds < 100 ms propagation lag.',
    coreEntities: [
      'UserProfile {user_id, display_name, is_private, version, updated_at}',
      'CacheLease {key, token_64bit, issued_at}',
      'BinlogInvalidationEvent {table, pk, version, ts}',
    ],
    apiSketch: `1. Read miss:  token, val = CACHE.lease_get("u:42")
2. DB fetch:   row = SELECT * FROM users WHERE id=42
3. Backfill:   CACHE.lease_set("u:42", row, token, ttl=300+jitter)
4. Write path: UPDATE users SET ... WHERE id=42  (commit)
5. Async CDC:  binlog -> invalidator -> CACHE.del("u:42") [both AZs]`,
    highLevelDesign: [
      'Switch writes from `SET cache` to `UPDATE DB -> DELETE cache` so concurrent writers cannot overwrite newer values in reverse order.',
      'Attach a short-lived lease token (or version check via Lua compare-and-set) to every cache miss so delayed fills are rejected if a DELETE occurred mid-flight.',
      'Drive cache invalidations from a CDC/binlog consumer (e.g., Debezium or mcrouter) so crashes after DB commit never skip deletion.',
      'For the editing user’s own session, pin reads to the DB primary or bump a `user_version` cookie for 3–5 seconds (read-your-writes).',
      'Retain a finite jittered TTL (e.g., 5 min) on every key as a self-healing safety net against dropped invalidations.',
    ],
    deepDives: [
      {
        question: 'Walk through the exact race where even `UPDATE DB -> DELETE cache` stores stale data.',
        answer: 'Reader A misses cache (key empty) and reads old `v1` from DB. Writer B commits `v2` and runs `DELETE` on the already-empty cache. Finally Reader A resumes and runs `SET v1`. A lease token (invalidated on DELETE) or embedding DB `version` inside a Lua script (`SET` only if `incoming.version > cached.version`) closes this window cleanly.',
      },
      {
        question: 'Why prefer CDC binlog invalidation over deleting directly inside the application service?',
        answer: 'App-side deletes suffer dual-write failures: if the pod crashes between `db.commit()` and `redis.del()`, stale data lingers until TTL. Tailing the DB commit log decouples invalidation from callers, handles multiple writer services uniformly, and can wait until async read replicas reach the same binlog position before purging.',
      },
    ],
    buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-event-stream'],
    hint: 'Think through interleaved timelines: Reader A misses before Writer B deletes, then writes back after.',
    edgeCases: [
      'Cache DELETE fires before async read replica catches up (next miss reloads old value)',
      'CDC relay lags during large schema migration batch updates',
      'Missing privacy-flag invalidation exposes a newly private account briefly',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w5-stampede-hot-keys',
    week: 5,
    dayIndex: 31,
    slotType: 'weekday',
    title: 'Stampede, thundering herd & hot keys',
    difficulty: 'Medium',
    topic: 'Caching',
    pattern: 'Singleflight + L1 Local Cache + Key Replication',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies',
    referenceSource: 'AWS Builders’ Library',
    prompt: 'Protect a breaking-news API and its Redis/Postgres tier when a single viral article attracts 120,000 QPS and triggers simultaneous cache misses upon expiration or editing.',
    functionalRequirements: [
      'Serve trending article reads with sub-10 ms P95 latency even during 100× viral traffic spikes.',
      'Ensure at most one origin DB query refreshes an expired hot article per refresh window.',
      'Prevent a single Redis shard from becoming CPU- or network-saturated by one article key.',
    ],
    nonFunctionalRequirements: [
      'Handle 120,000 QPS read peak while keeping origin DB load < 500 QPS.',
      'Survive complete loss of one Redis shard without cascading DB collapse.',
      'Gracefully serve slightly stale content (< 30s) rather than returning HTTP 500s.',
    ],
    estimation: '120,000 QPS × 10 KB article JSON = 1.2 GB/s (9.6 Gbps) network egress! A single Redis shard cannot push 9.6 Gbps directly; offloading 95% to CDN/L1 cuts Redis to 6,000 QPS (~60 MB/s).',
    coreEntities: [
      'Article {article_id, slug, body_html, version, published_at}',
      'ReplicatedKey {key: "art:{id}:r{0..7}", ttl: 120±15s}',
      'RefreshLease {key: "lease:art:{id}", owner_id, exp_ms}',
    ],
    apiSketch: `1. Edge CDN:   Cache-Control: public, s-maxage=30, stale-while-revalidate=60
2. App L1 RAM: in-process LRU (max 500 hot keys, TTL 3s)
3. Redis L2:   pick random replica r in [0..7] -> GET art:901:r{r}
4. On L2 miss: acquire singleflight lock (or XFetch early refresh)
   -> only winner queries DB & fans out SET to all 8 shards`,
    highLevelDesign: [
      'Front public articles with CDN caching using `s-maxage=30` + `stale-while-revalidate=60` to absorb 90%+ of viral bursts at the edge.',
      'Add a tiny L1 in-process cache (TTL 2–5s, bounded LRU) inside every app server so repeated hits for the top-100 hot keys never hit Redis over the network.',
      'On Redis L2, replicate detected hot keys across `K=8` shards (`art:{id}:r0..r7`) and pick a random copy per read, turning one hot shard into 8.',
      'Guard DB refills with per-key request coalescing (in-process singleflight + distributed Redis lease) so concurrent misses collapse into 1 DB query.',
      'Apply Probabilistic Early Expiration (XFetch) or background pre-refresh so hot keys renew *before* their hard TTL hits zero.',
    ],
    deepDives: [
      {
        question: 'Compare Singleflight Lock vs Probabilistic Early Expiration (XFetch) for stampedes.',
        answer: 'Singleflight/lease locks strictly limit origin refreshes to 1 request per window, though waiters suffer slight tail latency (~50 ms sleep) and lock contention must handle dead owners (short EX TTL). XFetch avoids locks entirely by letting requests probabilistically recompute slightly before expiry — zero lock failure modes, though a few concurrent requests may still refresh together.',
      },
      {
        question: 'How do you automatically detect hot keys before they saturate a Redis shard?',
        answer: 'Track approximate frequencies using Redis `HOTKEYS`/LFU stats, a lightweight Count-Min Sketch in the app/proxy layer, or Envoy/Twemproxy telemetry. Once a key crosses e.g. 2,000 QPS, dynamically promote it into the app L1 cache and flip its Redis read mode to replicated copies.',
      },
    ],
    buildingBlocks: ['bb-cdn', 'bb-cache-redis', 'bb-sql-db', 'bb-load-balancer'],
    hint: 'Don’t stop at protecting the DB — check the network bandwidth of a single Redis shard at 120K QPS × 10 KB.',
    edgeCases: [
      'Lease holder crashes before filling cache (mitigated by short 3s lock expiry)',
      'Breaking correction edit must purge CDN + K Redis shards + L1 TTL bounds',
      'Negative lookup flood on deleted/404 viral link (requires negative cache + Bloom filter)',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w5-multi-layer-caching',
    week: 5,
    dayIndex: 32,
    slotType: 'weekday',
    title: 'Multi-layer caching: browser, CDN, app, DB',
    difficulty: 'Medium',
    topic: 'Caching',
    pattern: 'Defense-in-Depth Layered Cache Hierarchy',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://www.cloudflare.com/learning/cdn/what-is-a-cdn/',
    referenceSource: 'Cloudflare Learning',
    prompt: 'Architect a 4-layer caching hierarchy (Browser → CDN → Application/Redis → Database buffer pool) for an international retail storefront with static assets, semi-dynamic product pages, and personalized pricing.',
    functionalRequirements: [
      'Serve JS/CSS bundles and product images instantaneously on repeat visits worldwide.',
      'Serve shared catalog pages from regional edge POPs with fast purge on flash-sale changes.',
      'Render personalized user pricing/discounts accurately without leaking one user’s data to another.',
    ],
    nonFunctionalRequirements: [
      'Offload >= 90% of total HTTP requests before they reach origin app servers.',
      'Zero cross-user PII or personalized price leaks from shared CDN caches.',
      'Keep catalog DB CPU utilization < 40% during flash-sale launches.',
    ],
    estimation: '100,000 total QPS: Browser cache absorbs ~40% (immutable assets) → 60K hit CDN; CDN absorbs ~75% (public HTML/images/catalog JSON) → 15K hit origin apps; Redis L2 absorbs ~85% → ~2,250 QPS hit DB (97.7% total offload).',
    coreEntities: [
      'StaticAsset {path: "/app.{sha256}.js", cache: "immutable, 1y"}',
      'CatalogFragment {sku_id, public_json, surrogate_key, max_age: 60s}',
      'PersonalizedPrice {user_tier, sku_id, discount_cents}',
    ],
    apiSketch: `# Layer 1+2: Static immutable assets
Cache-Control: public, max-age=31536000, immutable

# Layer 2: Public catalog API with safe revalidation
Cache-Control: public, s-maxage=60, stale-while-revalidate=300
ETag: "v8-9f2a1"
Surrogate-Key: sku-4412 category-shoes

# Layer 3: Personalized price overlay (never CDN-cached!)
Cache-Control: private, no-store   # assembled via Redis L2 (tier:gold:sku:4412)`,
    highLevelDesign: [
      'Layer 1 (Browser): Fingerprint all static assets with content hashes and serve `max-age=31536000, immutable` so deploys never need manual browser invalidation.',
      'Layer 2 (CDN Edge): Cache public catalog HTML/JSON/images with `s-maxage`, `ETag`, and `Surrogate-Key` tags for instant tag-based purge during flash sales.',
      'Layer 3 (App L1 + Redis L2): Split personalized responses from public catalog fragments; cache shared tier prices in Redis and prevent CDN caching via `Cache-Control: private`.',
      'Layer 4 (Database): Right-size Postgres `shared_buffers` / InnoDB buffer pool to hold hot B-tree index pages and active rows in RAM with read replicas.',
      'Prevent CDN cache-key fragmentation by normalizing query parameters and omitting irrelevant cookies from public catalog routes.',
    ],
    deepDives: [
      {
        question: 'Why must you NEVER put `Vary: Cookie` on a high-traffic CDN route?',
        answer: 'Every user carries unique session/analytics cookies, so `Vary: Cookie` explodes the CDN cache into millions of unshareable entries and plunges edge hit ratio near 0%. Instead, keep public routes cookie-free on a separate endpoint and fetch personalized fragments via a `private` call.',
      },
      {
        question: 'How does content-hash versioning solve invalidation better than CDN purges?',
        answer: 'Global CDN purges propagate eventually (seconds to minutes) and risk stale JS loading against new APIs. Content-hashed filenames (`main.a83f1c.js`) make assets immutable: deploys simply serve a new HTML document pointing at new hashes, eliminating invalidation races entirely.',
      },
    ],
    buildingBlocks: ['bb-cdn', 'bb-api-gateway', 'bb-cache-redis', 'bb-sql-db'],
    hint: 'Separate public cacheable data from private personalized fragments at the API boundary.',
    edgeCases: [
      'Misconfigured CDN caches `Set-Cookie` or personalized discount across users',
      'Query-string cache busting (`?utm_source=...`) tanks CDN hit ratio',
      'DB buffer pool thrashing caused by unindexed sequential reporting scans',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w5-redis-leaderboard',
    week: 5,
    dayIndex: 33,
    slotType: 'saturday',
    title: 'Real-time leaderboard with Redis sorted sets',
    difficulty: 'Medium',
    topic: 'Caching',
    pattern: 'Redis ZSET (Skiplist) + Sharded Top-K Merge',
    exerciseType: 'drill',
    timeboxMinutes: 35,
    referenceUrl: 'https://redis.io/docs/latest/develop/data-types/sorted-sets/',
    referenceSource: 'Redis Docs',
    prompt: 'Design a real-time gaming leaderboard supporting 5M daily active players, instant score updates, Top-100 global rankings, and "±5 players around me" queries with daily/monthly resets.',
    functionalRequirements: [
      'Increment or update a player’s score atomically after each match.',
      'Return the Top-100 global players with scores and ranks in real time.',
      'Return any player’s exact rank plus the 5 players immediately above and below them.',
      'Archive daily/monthly leaderboards cleanly without wiping live game state.',
    ],
    nonFunctionalRequirements: [
      'P99 read latency < 15 ms for Top-100 and around-me queries.',
      'Sustain 20,000 score updates/sec peak without blocking reads.',
      'Recover leaderboard state after a Redis crash (durable source of truth in DB).',
    ],
    estimation: '5M DAU × ~48 bytes/member (user_id + 8B float score + skiplist overhead ~96B total) ≈ 500 MB–1 GB RAM for one monthly board! 20K ZINCRBY/sec fits easily on a single Redis primary (~100K ops/s), or shard across 8 buckets if growth hits 100M players.',
    coreEntities: [
      'LeaderboardKey: "lb:monthly:2027-03" (Redis Sorted Set)',
      'MatchScoreEvent {match_id, user_id, delta_points, ts}',
      'UserProfileCache {user_id, display_name, avatar_url} (MGET hydration)',
    ],
    apiSketch: `POST /v1/scores        {user_id, match_id, delta}  (idempotent via match_id)
  -> ZINCRBY lb:2027-03 {delta} {user_id}
GET  /v1/leaderboard/top?limit=100
  -> ZREVRANGE lb:2027-03 0 99 WITHSCORES  +  MGET profiles
GET  /v1/leaderboard/me?user_id=u_42&window=5
  -> r = ZREVRANK lb:2027-03 u_42
  -> ZREVRANGE lb:2027-03 (r-5) (r+5) WITHSCORES`,
    highLevelDesign: [
      'Store live rankings in Redis Sorted Set (`ZSET`), which pairs a hash table (O(1) score lookup) with a skiplist (O(log N) rank/range operations).',
      'Persist immutable match score records in Postgres/append-only log first (or asynchronously via Kafka) so the Redis leaderboard can always be rebuilt after a total outage.',
      'Separate score rankings from user metadata: store only `(user_id, score)` in ZSET and batch-hydrate names/avatars via Redis `MGET` (cached separately).',
      'Handle exact tie-breaking deterministically by encoding a fractional timestamp in the score or using composite lexicographical keys.',
      'Use period-suffixed keys (`lb:daily:2027-03-15`) so resets are zero-downtime key switches and past boards remain queryable until TTL expires.',
    ],
    deepDives: [
      {
        question: 'How do you handle tie-breaking fairly (earlier achiever ranks higher)?',
        answer: 'Redis ZSET breaks identical scores lexicographically by member ID, which unfairly favors alphabetically larger IDs. Encode `composite_score = actual_score + (1 - ts_fraction)` within IEEE-754 double precision (53 bits of significand — enough for ~10⁷ points + ms timestamp), or use a dedicated second-order timestamp table for the Top-1000 display.',
      },
      {
        question: 'What if the leaderboard grows to 200M users and exceeds one Redis shard?',
        answer: 'For Top-K global: shard users by `hash(user_id) % S` into `S` ZSETs, fetch Top-K from each shard, and k-way merge in the app (fast!). For exact global rank of arbitrary users: maintain coarse score-range buckets (e.g., 100-point buckets with cached prefix counts) so rank estimation stays O(1)/O(log N) without scanning every shard.',
      },
    ],
    buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-event-stream'],
    hint: 'A single Redis ZSET easily holds 5M players (~1 GB); remember to keep user profile JSON out of the sorted set.',
    edgeCases: [
      'Duplicate match webhook retries double-increment a player’s score',
      'IEEE-754 float64 loses precision if score exceeds 2^53 (~9×10^15)',
      'Querying Top-100 for unranked new player returns `r = nil` on ZREVRANK',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w5-news-feed',
    week: 5,
    dayIndex: 34,
    slotType: 'sunday',
    title: 'Design a News Feed (fan-out on write vs read)',
    difficulty: 'Hard',
    topic: 'Caching',
    pattern: 'Hybrid Fan-Out + Precomputed Redis Feed Cache',
    exerciseType: 'design',
    timeboxMinutes: 55,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed',
    referenceSource: 'Hello Interview',
    prompt: 'Design a social News Feed (Instagram/Twitter-style) where users publish posts, follow accounts (including celebrities with 50M followers), and load a fast, paginated home timeline.',
    functionalRequirements: [
      'Create a post containing text and optional media reference.',
      'Follow and unfollow users; reflect graph changes on future feed fetches.',
      'Fetch paginated home feed sorted chronologically (or ranked) with cursor pagination.',
    ],
    nonFunctionalRequirements: [
      'P99 home feed read latency < 200 ms across 500M DAU.',
      'High availability (99.99%) favoring eventual consistency on feed propagation (< 5s delay).',
      'Prevent celebrity posts (50M followers) from stalling normal user fan-out queues.',
    ],
    estimation: '500M DAU × 5 feed loads/day = 2.5B reads/day (~30K avg, ~100K peak QPS). Posts: 500M × 0.2 = 100M posts/day (~1.2K avg, ~5K peak QPS). Feed cache RAM: 500M active users × 200 post IDs × 8 bytes ≈ 800 GB RAM (keep only 20% active/daily hot ≈ 160 GB across a Redis cluster, hydrated separately).',
    coreEntities: [
      'Post {post_id (Snowflake), author_id, body, media_url, created_at}',
      'FollowEdge {follower_id, followee_id, created_at}',
      'UserFeedCache (Redis ZSET/List): key="feed:{user_id}" -> [(post_id, ts)] capped at 500',
    ],
    apiSketch: `POST /v1/posts               {body, media_id} -> 201 {post_id}
POST /v1/users/{id}/follow                    -> 204
GET  /v1/feed?cursor={last_post_id}&limit=20  -> 200 {items[], next_cursor}`,
    highLevelDesign: [
      'Write path: persist post metadata in sharded Post DB (media uploaded directly to Object Storage/CDN via presigned URL), then emit `post.created` to Kafka.',
      'Hybrid fan-out workers: for normal authors (< 10K followers), fan-out-on-write pushes `post_id` into each active follower’s precomputed Redis feed list (skipping dormant users inactive > 30 days).',
      'Celebrity authors (>= 10K followers) are NOT pushed to millions of Redis lists; their recent post IDs sit in a dedicated author-timeline cache (`author:{id}:posts`).',
      'Read path (Fan-out-on-read merge): load cached `feed:{user_id}`, pull recent posts from any followed celebrities, k-way merge top 20 post IDs by Snowflake/rank score.',
      'Batch-hydrate post payloads, author profiles, and like counts via Redis MGET (and CDN URLs for media) to keep feed cache compact.',
    ],
    deepDives: [
      {
        question: 'Compare pure Fan-Out-on-Write vs Fan-Out-on-Read vs Hybrid.',
        answer: 'Pure fan-out-on-write delivers O(1) reads (~1 ms Redis fetch) but suffers the "celebrity problem" (1 post × 50M followers = 50M Redis writes → minutes of lag and wasted RAM for inactive users). Pure fan-out-on-read makes writes cheap but forces reads to query hundreds of followed authors and merge on every load. Hybrid gives O(1) fast reads for normal graphs while completely eliminating celebrity write amplification.',
      },
      {
        question: 'How do you keep feed cache memory bounded and avoid stale deleted/unfollowed posts?',
        answer: 'Store only 8-byte Snowflake `post_id`s (never full post JSON or images), cap each list to the latest 200–500 entries, and drop caches for users inactive > 30 days (rebuilding lazily from DB on return). On hydration, missing/deleted post IDs or muted authors are filtered cleanly without rewriting millions of fan-out lists.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-api-gateway', 'bb-cache-redis', 'bb-event-stream', 'bb-nosql-kv', 'bb-object-storage', 'bb-cdn'],
    hint: 'Store tiny post IDs in Redis feeds, hydrate separately, and switch celebrities to pull-on-read.',
    edgeCases: [
      'Inactive user returns after 6 months with an evicted/empty Redis feed cache',
      'Newly followed account expects historical posts immediately (backfill or union read)',
      'Deleted or blocked post lingers inside follower feed lists until hydration filters it',
    ],
  },

  // ================= WEEK 6: Partitioning & Replication (D35..D41) =================
  {
    kind: 'design',
    id: 'sd-w6-replication-topologies',
    week: 6,
    dayIndex: 35,
    slotType: 'weekday',
    title: 'Leader-follower, multi-leader, leaderless',
    difficulty: 'Easy',
    topic: 'Partitioning & Replication',
    pattern: 'Replication Topology Trade-offs',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://dataintensive.net/',
    referenceSource: 'DDIA (Kleppmann)',
    prompt: 'Select the best replication topology (Single-Leader, Multi-Leader, or Leaderless) for: (1) a banking ledger, (2) a globally collaborative notes app with offline editing, and (3) a high-availability shopping cart store.',
    functionalRequirements: [
      'Ledger: prevent double-spending and preserve strict serial order of account debits.',
      'Notes app: accept edits locally in EU/US/APAC and while offline without blocking.',
      'Shopping cart: stay always writable even if one or two storage nodes crash.',
    ],
    nonFunctionalRequirements: [
      'Ledger RPO = 0 on single-host failure with strong consistency.',
      'Notes app local write latency < 50 ms across continents.',
      'Shopping cart availability >= 99.99% with configurable quorum durability.',
    ],
    estimation: 'Cross-region RTT (US↔EU) ≈ 80–120 ms. A single-leader write from EU to US pays +100 ms RTT per commit; a regional multi-leader or local quorum responds in < 10 ms locally and replicates asynchronously.',
    coreEntities: [
      'LedgerAccount {account_id, balance_cents, version}',
      'NoteDoc {doc_id, region_id, content, lamport_ts}',
      'CartState {user_id, items_map, vector_clock}',
    ],
    apiSketch: `Ledger (Single-Leader semi-sync):  Leader(US) --sync--> Replica1(US), --async--> DR
Notes  (Multi-Leader):              Leader(US) <==async==> Leader(EU)  (+ merge/CRDT)
Cart   (Leaderless Dynamo):         Coordinator -> N=3 replicas (W=2, R=2, sloppy quorum)`,
    highLevelDesign: [
      'Deploy Single-Leader (semi-synchronous: 1 sync standby + async replicas) for the ledger so one primary serializes every transaction with RPO ≈ 0.',
      'Deploy Multi-Leader (one leader per region) for the notes app, allowing instant regional/offline writes and shipping async conflict-resolved deltas across regions.',
      'Deploy Leaderless quorum replication (`N=3, W=2, R=2`) for the shopping cart so any reachable node accepts reads/writes with zero leader-failover pause.',
      'Add explicit conflict resolution rules wherever multiple nodes accept writes (CRDT/OT for notes; union-merge by item ID for carts).',
    ],
    deepDives: [
      {
        question: 'What is the single biggest danger of synchronous replication to *all* followers?',
        answer: 'Write availability collapses to the weakest node: if just one follower stalls due to GC pause, disk failure, or network blip, every write globally blocks until it recovers. Semi-synchronous replication (wait for 1 of N standbys) captures durability without losing availability.',
      },
      {
        question: 'Why does Multi-Leader complicate `AUTO_INCREMENT` IDs and unique constraints?',
        answer: 'Two regional leaders can concurrently accept `email="a@b.com"` or mint the same auto-increment ID before replication catches up. Mitigate with region-scoped ID steps/Snowflake bits and avoid cross-region unique constraints unless you coordinate synchronously.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-nosql-kv'],
    hint: 'Tie each topology directly to its write-conflict story and cross-region RTT.',
    edgeCases: [
      'Split-brain after premature leader failover without fencing',
      'Concurrent delete vs update in multi-leader replication (requires tombstones)',
      'Asymmetric network partition isolates one replica in leaderless cluster',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w6-read-replicas-lag',
    week: 6,
    dayIndex: 36,
    slotType: 'weekday',
    title: 'Read replicas & replication lag (read-your-writes)',
    difficulty: 'Easy',
    topic: 'Partitioning & Replication',
    pattern: 'Replication Lag Consistency Guards',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://dataintensive.net/',
    referenceSource: 'DDIA (Kleppmann)',
    prompt: 'A Postgres-backed social app added 4 async read replicas to offload reads, and users now complain that newly edited bios disappear on refresh and comment replies appear before parent comments.',
    functionalRequirements: [
      'Guarantee users always see their own profile edits immediately after saving (read-your-writes).',
      'Prevent a user’s page refreshes from jumping backward from newer to older data (monotonic reads).',
      'Keep causal ordering so replies never render without their parent comment (consistent prefix reads).',
    ],
    nonFunctionalRequirements: [
      'Keep >= 85% of total read traffic offloaded to read replicas.',
      'Handle replica lag spikes (up to 5–10s during batch writes) without user-visible regressions.',
      'Add < 2 ms overhead for replica-routing metadata checks.',
    ],
    estimation: 'Total reads: 40,000 QPS; writes: 2,000 QPS. Routing only a user’s own post-write window (~5s) to primary sends roughly 2,000 × 0.5 ≈ 1,000 extra QPS to primary (2.5% of reads), leaving 97.5% on replicas.',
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
      'Implement **Read-your-writes** by routing reads of the author’s own mutable data to the primary when `now - last_write_ts < 10s`, or strictly when `replica.replay_lsn < user.write_lsn`.',
      'Implement **Monotonic reads** via sticky replica routing (`hash(user_id) % replicas`) so subsequent refreshes never bounce from a fresh replica to a lagging one.',
      'Fix **Consistent prefix reads** by keeping parent posts and replies co-located in the same sharded database (causal partition) rather than scattering across independent primaries.',
      'Expose replica lag metrics (`pg_wal_lsn_diff`) at the proxy layer to automatically drain replicas whose lag exceeds an SLO threshold (e.g. 5s).',
    ],
    deepDives: [
      {
        question: 'Compare timestamp-window routing vs LSN-watermark routing.',
        answer: 'A fixed timestamp window ("route to primary for 5s after write") is trivial to ship in Redis/cookie, but fails silently if a replica falls 15s behind. Comparing actual Postgres WAL LSNs (`replay_lsn >= client.write_lsn`) stays exact regardless of lag spikes — you only hit the primary until a replica truly catches up.',
      },
      {
        question: 'Why does sticky routing break when a replica crashes?',
        answer: 'If replica #2 dies and users remap to replica #3 which lags slightly behind #2, a user could briefly see older state once during failover. Using consistent hashing limits remapping blast radius, and combining it with client-side minimum LSN prevents backward jumps.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-load-balancer', 'bb-cache-redis'],
    hint: 'Name all three classic DDIA lag anomalies: read-your-writes, monotonic reads, and consistent prefix reads.',
    edgeCases: [
      'User edits bio on mobile, then refreshes immediately on desktop (cross-device read-your-writes)',
      'Heavy bulk migration pushes replica lag from 20 ms to 30 seconds',
      'Replica falls completely behind and gets drained, overloading remaining replicas',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w6-sharding-strategies',
    week: 6,
    dayIndex: 37,
    slotType: 'weekday',
    title: 'Sharding: range vs hash vs directory, hot partitions',
    difficulty: 'Medium',
    topic: 'Partitioning & Replication',
    pattern: 'Shard Key Selection & Hot-Spot Mitigation',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://dataintensive.net/',
    referenceSource: 'DDIA (Kleppmann)',
    prompt: 'Design the sharding strategy for a B2B SaaS event-logging and orders database holding 100 TB across 50,000 tenants — including 3 giant enterprise tenants driving 45% of all writes.',
    functionalRequirements: [
      'Ingest events continuously and support fast queries for "all events of tenant X in the last 7 days".',
      'Avoid cross-shard transactions for single-tenant order operations.',
      'Prevent giant enterprise tenants from degrading latency for small tenants.',
    ],
    nonFunctionalRequirements: [
      'Keep every shard below 2 TB storage and 65% CPU utilization.',
      'P99 single-tenant time-range query < 80 ms.',
      'Support adding new enterprise tenants onto isolated shards without downtime.',
    ],
    estimation: '100 TB ÷ 2 TB/shard = 50 logical shards (or 64 shards for power-of-2 headroom). At 100K writes/s total, 3 whale tenants produce 45K writes/s (15K each) — overwhelming a single normal shard (~2K write/s budget) by 7×.',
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
      'Reject pure range sharding on `created_at` (all writes pile onto the newest shard) and pure hash sharding on `order_id` (tenant queries scatter-gather all 64 shards).',
      'Adopt **directory-routed + composite sharding**: route small tenants via `hash(tenant_id) % 64` onto shared shards while keeping each tenant’s data co-located.',
      'Isolate the 3 whale tenants onto dedicated shard clusters via the cached directory lookup (noisy-neighbor isolation).',
      'Within whale clusters, salt the partition key (`tenant_id#0..7`) to spread writes across 8 sub-shards; fan out 8 parallel reads on time-range queries.',
      'Use local secondary indexes for tenant-scoped queries and avoid cross-shard joins by denormalizing key read attributes.',
    ],
    deepDives: [
      {
        question: 'Compare Local vs Global Secondary Indexes on a sharded table.',
        answer: 'A local (document-partitioned) index lives inside each shard — writes stay fast and single-shard, but lookups by non-shard key (e.g. `customer_email`) scatter-gather all 64 shards. A global (term-partitioned) index routes reads to 1 shard, at the cost of async cross-shard index maintenance (eventual consistency) or expensive distributed writes.',
      },
      {
        question: 'Why does adding a directory lookup table introduce a new reliability requirement?',
        answer: 'Every request needs the tenant-to-shard mapping, making the directory a critical-path dependency. Replicate it aggressively, keep the mapping tiny (50K rows ≈ 4 MB — fits easily in every app/router process memory!), and refresh via push/watch from etcd.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-wide-column', 'bb-coordination', 'bb-cache-redis'],
    hint: 'One shard key rarely handles whale tenants alone — pair directory isolation with key salting.',
    edgeCases: [
      'Small tenant suddenly goes viral and must migrate from shared pool to dedicated shard',
      'Range query spans multiple salted buckets requiring k-way merge sorting',
      'Deleting a tenant (GDPR) must touch both dedicated and backup shards cleanly',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w6-consistent-hashing',
    week: 6,
    dayIndex: 38,
    slotType: 'weekday',
    title: 'Consistent hashing with virtual nodes',
    difficulty: 'Medium',
    topic: 'Partitioning & Replication',
    pattern: 'Hash Ring + Virtual Nodes (Vnodes)',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://www.toptal.com/big-data/consistent-hashing',
    referenceSource: 'Toptal Engineering',
    prompt: 'Replace a naive `hash(key) % N` cache router serving 10M keys across 12 Redis nodes with a Consistent Hashing router that handles node additions, removals, and heterogeneous hardware smoothly.',
    functionalRequirements: [
      'Map any cache key deterministically to an owner node (and N-1 backup nodes for replication).',
      'Support adding or removing a cache node while migrating only ~1/N keys.',
      'Support servers with 2× RAM receiving proportionally 2× key ownership.',
    ],
    nonFunctionalRequirements: [
      'Standard deviation of key distribution across equal nodes < 10%.',
      'Routing lookup latency < 50 microseconds (O(log V) binary search in memory).',
      'When 1 node dies, spread its traffic across all surviving nodes instead of 1 neighbor.',
    ],
    estimation: '12 nodes × 150 vnodes = 1,800 sorted ring entries (~30 KB in memory). Binary search takes ≤ 11 comparisons (< 1 µs). Adding node #13 moves only ~1/13 ≈ 7.7% of keys (~770K keys) instead of 12/13 ≈ 92.3% under modulo hashing.',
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
      'Use a fast, uniform non-cryptographic hash function (MurmurHash3 or xxHash32) mapping both keys and `nodeId#vnodeIdx` onto `[0, 2^32 - 1]`.',
      'Assign 100–200 virtual nodes per physical server (scale linearly by weight: 2× RAM server gets 300 vnodes).',
      'Store the ring as a sorted parallel array in every router/client and look up owners via binary search (`O(log V)`).',
      'For replication factor `N=3`, walk clockwise collecting 3 **distinct physical nodes** (never place two replicas on different vnodes of the same host).',
      'Distribute ring topology updates via a gossip protocol or etcd watch with monotonic version numbers.',
    ],
    deepDives: [
      {
        question: 'Compare Consistent Hashing with Vnodes vs Rendezvous Hashing (HRW) vs Jump Hash.',
        answer: 'Vnode ring supports arbitrary node additions/removals, weights, and O(log V) lookups, with ~30 KB ring state. Rendezvous hashing scores every `(key, node)` pair (O(N), zero ring state, effortless weighting) — great for small N (< 50). Jump Consistent Hash uses zero memory and O(ln N) speed with perfect balance, but only supports appending/removing the *last* numbered node.',
      },
      {
        question: 'How does placing multiple vnodes prevent cascading failure when one host crashes?',
        answer: 'Without vnodes, dead node B dumps 100% of its traffic onto a single clockwise neighbor C, potentially overloading C into crashing next (domino effect). With 150 vnodes scattered around the ring, node B’s 150 tiny slices fail over evenly across all 11 survivors (~9% extra load each).',
      },
    ],
    buildingBlocks: ['bb-cache-redis', 'bb-nosql-kv', 'bb-coordination'],
    hint: 'Always walk past duplicate physical hosts when picking replica owners on a vnode ring.',
    edgeCases: [
      'Two vnodes on the same host are adjacent clockwise — naive replica pick loses fault isolation',
      'Different rack/AZ placement (must skip hosts in same failure domain for replication)',
      'Transient GC pause causes router flap (thrashing keys back and forth) without hysteresis',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w6-quorums-hinted-handoff',
    week: 6,
    dayIndex: 39,
    slotType: 'weekday',
    title: 'Quorums (N, R, W) & hinted handoff',
    difficulty: 'Medium',
    topic: 'Partitioning & Replication',
    pattern: 'Tunable Quorums + Sloppy Quorum + Anti-Entropy',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
    referenceSource: 'Amazon Dynamo Paper',
    prompt: 'Configure and trace read/write quorums `(N, R, W)`, sloppy quorum, hinted handoff, read repair, and Merkle-tree anti-entropy for a 3-replica distributed session & cart store.',
    functionalRequirements: [
      'Allow clients to tune read latency vs staleness per keyspace using `(N, R, W)`.',
      'Accept cart writes even when 2 out of 3 primary replica nodes are unreachable.',
      'Reconcile replicas automatically once failed nodes recover.',
    ],
    nonFunctionalRequirements: [
      'Target strict quorum overlap (`R + W > N`) for order-checkout reads.',
      'Write availability >= 99.99% during single-AZ disruption.',
      'Minimize background network bandwidth during replica synchronization.',
    ],
    estimation: '10M keys × 1 KB = 10 GB per shard. Comparing raw 10 GB snapshots across 3 replicas wastes 20 GB network I/O; a depth-10 Merkle tree (1,024 leaves × 32B hash ≈ 64 KB) locates the few diverged ranges in milliseconds.',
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
      'Replicate each key across the first `N=3` healthy physical nodes in the clockwise preference list spanning separate failure domains.',
      'Coordinator fans out writes in parallel and succeeds once `W` ACKs return; reads fan out to `R` replicas and return the newest version (or conflicting siblings).',
      'Enable **sloppy quorum + hinted handoff** for always-writable carts: if primary replica B is down, backup D accepts the write labeled `hint=B` and replays it when B recovers.',
      'Run **read repair** inline/async when a read detects one replica holds an older version than its peers.',
      'Schedule periodic **Merkle-tree anti-entropy** to catch silent bit-rot or dropped hints after extended outages.',
    ],
    deepDives: [
      {
        question: 'Why does `R + W > N` still NOT guarantee strict linearizability?',
        answer: 'Four gaps: (1) sloppy quorum writes to non-primary backup nodes that readers might skip; (2) concurrent writes on different coordinators can interleave while replicas hold partial updates; (3) failed writes leaving durable state on only 1 node (< W) remain visible to subsequent reads unless rolled back; (4) wall-clock LWW tie-breaks can drop newer writes under NTP drift.',
      },
      {
        question: 'What happens if a hinted-handoff node fills its disk during a multi-day outage?',
        answer: 'Hint queues must be capped by max TTL (e.g. 3–24 hours) and max disk bytes; once a node stays dead longer than the hint window, drop stale hints and let full streaming/Merkle-tree anti-entropy rebuild the returning node cleanly.',
      },
    ],
    buildingBlocks: ['bb-nosql-kv', 'bb-coordination'],
    hint: 'Separate hot-path recovery (read repair, hinted handoff) from cold-path completeness (Merkle trees).',
    edgeCases: [
      'Deleted key resurrects ("zombie delete") if tombstone expires before an offline node heals',
      'Coordinator fails after writing 1 of 3 replicas (below W=2) — partial write remains',
      'Network partition splits 3 replicas into 1 vs 2 with sloppy quorums on both sides',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w6-resharding-rebalancing',
    week: 6,
    dayIndex: 40,
    slotType: 'saturday',
    title: 'Resharding & rebalancing',
    difficulty: 'Medium',
    topic: 'Partitioning & Replication',
    pattern: 'Expand-Migrate-Verify-Cutover (Zero Downtime)',
    exerciseType: 'drill',
    timeboxMinutes: 35,
    referenceUrl: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
    referenceSource: 'Amazon Dynamo Paper',
    prompt: 'Plan a zero-downtime migration expanding a live 4-shard MySQL cluster (8 TB total, 12,000 QPS) to 8 shards without dropping orders or causing read inconsistency.',
    functionalRequirements: [
      'Split each overloaded 2 TB shard into two 1 TB shards while live traffic continues.',
      'Guarantee zero lost writes and zero duplicate order records across the cutover.',
      'Provide an instant rollback switch if latency or error rate regresses after cutover.',
    ],
    nonFunctionalRequirements: [
      'Zero planned write downtime (or < 1s read-only flip if strictly necessary).',
      'Keep backfill I/O throttled so P99 production query latency increases by < 10%.',
      'Verify 100% row parity between old and new shards before switching traffic.',
    ],
    estimation: '8 TB backfill at throttled 100 MB/s per old shard (4 × 100 = 400 MB/s aggregate) completes in 8,000,000 MB ÷ 400 MB/s ≈ 5.5 hours — safely inside an off-peak maintenance window without saturating disks.',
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
      'Map data to **fixed logical slots** (e.g., 1,024 slots or Vitess keyspaces) decoupled from physical hosts so scaling re-assigns slots cleanly without re-hashing every key.',
      'Enable **CDC-based replication** (streaming binlog from old shard into the two target shards) before starting the historical backfill so live writes never slip through.',
      'Run a **throttled backfill worker** copying rows in primary-key chunks with idempotent UPSERTs, pausing automatically if source replica lag > 1s.',
      'Execute **shadow reads & row checksums** comparing old vs new shards continuously until zero diffs persist over 24 hours.',
      'Cut over reads gradually (1% → 100%), fence writes briefly (< 1s via read-only flag or proxy drain) to swap the primary shard map, and maintain reverse CDC for instant rollback.',
    ],
    deepDives: [
      {
        question: 'Why prefer CDC/binlog streaming over application-level dual-writes during migration?',
        answer: 'App-level dual-writes hit partial-failure bugs (commit succeeds on old shard, times out on new shard), require shipping changes to every service, and mix up concurrent update ordering. Binlog/CDC preserves exact primary commit order automatically and keeps one single source of truth until cutover.',
      },
      {
        question: 'Compare Fixed Partitions (Redis Cluster 16,384 slots) vs Dynamic Range Splitting (CockroachDB/HBase).',
        answer: 'Fixed partitions pre-allocate many small virtual shards up front — operational simplicity and predictable moves, provided initial slot count fits future growth (too few limits scaling, too many wastes metadata). Dynamic splitting adjusts boundaries automatically to size/traffic thresholds — hands-off elasticity, at higher coordination and split-storm complexity.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-event-stream', 'bb-coordination', 'bb-api-gateway'],
    hint: 'Think in 5 safe phases: capture live stream → backfill → verify parity → ramp reads → atomic write cutover.',
    edgeCases: [
      'Delete occurring before backfill reaches an old row resurrects deleted data if naive UPSERT runs',
      'Backfill saturates SSD IOPS and spikes production tail latency',
      'Rollback after cutover requires reverse CDC so post-flip writes are not lost',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w6-distributed-kv-store',
    week: 6,
    dayIndex: 41,
    slotType: 'sunday',
    title: 'Design a Distributed Key-Value Store (Dynamo-style)',
    difficulty: 'Hard',
    topic: 'Partitioning & Replication',
    pattern: 'Consistent Hashing + Quorums + LSM Storage + Gossip',
    exerciseType: 'design',
    timeboxMinutes: 55,
    referenceUrl: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
    referenceSource: 'Amazon Dynamo Paper',
    prompt: 'Design a highly available, horizontally scalable distributed Key-Value Store (`put(key, value)` / `get(key)`) inspired by Amazon Dynamo and Cassandra, storing terabytes of small-to-medium values.',
    functionalRequirements: [
      'Support `put(key, value, context)` and `get(key)` with arbitrary binary/JSON values up to 1 MB.',
      'Support tunable consistency per request or namespace (`N`, `R`, `W`).',
      'Detect and expose conflicting concurrent writes so clients or policies can resolve them.',
    ],
    nonFunctionalRequirements: [
      'High availability (always writable during node/rack failures) via AP / sloppy quorums.',
      'P99 read/write latency < 20 ms within a region at 100K ops/sec.',
      'Linear horizontal scalability to petabytes simply by adding commodity nodes.',
    ],
    estimation: '100 TB dataset × replication factor N=3 = 300 TB raw storage. Using 4 TB NVMe nodes (~70% safe fill = 2.8 TB usable) → ~108 nodes. At 100K ops/sec × 4 KB avg = 400 MB/s cluster throughput (~4 MB/s per node, easily handled).',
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
      'Partition keys across a **Consistent Hash Ring with vnodes** (e.g., 150 vnodes/host) and replicate each key onto `N=3` distinct physical hosts across different racks/AZs.',
      'Maintain decentralized cluster membership and failure detection via a **Gossip protocol** (nodes exchange heartbeat counters every second; no single coordinator SPOF).',
      'Handle `put`/`get` through any stateless coordinator node using tunable `(N, R, W)` quorums, **sloppy quorum**, and **hinted handoff** when a primary replica is unreachable.',
      'Track write causality with **vector clocks** (or dotted version vectors): return sibling versions on concurrent conflicts so apps merge, or offer LWW mode.',
      'On each storage node, persist writes using an **LSM-tree engine** (append-only Commit Log/WAL → in-memory MemTable → sorted SSTables + Bloom filters + background compaction).',
      'Heal divergence continuously via **read repair** on the hot path and **Merkle-tree anti-entropy** in the background.',
    ],
    deepDives: [
      {
        question: 'Why do Dynamo/Cassandra storage nodes use an LSM-Tree instead of a B-Tree?',
        answer: 'Write-heavy KV stores benefit hugely from LSM-Trees: every `put` appends sequentially to a Commit Log and inserts into an in-memory MemTable (zero random disk seeks). Immutable SSTables flush sequentially and compact asynchronously. Reads stay fast using per-SSTable Bloom filters to skip files missing the key.',
      },
      {
        question: 'How do you handle deletes safely when replicas can go offline for hours?',
        answer: 'Never erase data in place immediately: write a **tombstone** marker replicated with a version clock. Otherwise an offline node recovering later sees the key missing locally and resurrects the old copy during anti-entropy. Keep tombstones past the max offline outage grace period (`gc_grace_seconds`, e.g. 10 days) before compaction purges them.',
      },
    ],
    buildingBlocks: ['bb-nosql-kv', 'bb-wide-column', 'bb-load-balancer', 'bb-coordination'],
    hint: 'Walk bottom-up: partitioning → replication → quorums → conflict detection → failure healing → single-node storage engine.',
    edgeCases: [
      'Unbounded vector clock growth if many client IDs update one key (prune/cap or server-side actor IDs)',
      'Tombstone pileup slows range/point scans until compaction runs',
      'Slow returning node floods network if Merkle sync isn’t bandwidth-throttled',
    ],
  },

  // ================= WEEK 7: Async Processing & Messaging (D42..D48) =================
  {
    kind: 'design',
    id: 'sd-w7-queue-vs-log',
    week: 7,
    dayIndex: 42,
    slotType: 'weekday',
    title: 'Queue vs log/stream (SQS/RabbitMQ vs Kafka)',
    difficulty: 'Easy',
    topic: 'Async Processing & Messaging',
    pattern: 'Work Queue vs Distributed Append-Only Log',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://kafka.apache.org/intro',
    referenceSource: 'Apache Kafka Docs',
    prompt: 'Choose between a Work Queue (SQS/RabbitMQ) and a Partitioned Log (Kafka) for: (1) async PDF invoice generation, (2) clickstream ingestion feeding analytics + ML + fraud, and (3) delayed 30-minute abandoned-cart reminders.',
    functionalRequirements: [
      'PDF invoices: execute each job once on auto-scaled workers and discard after completion.',
      'Clickstream: broadcast identical events to 4 independent teams with 14-day replay capability.',
      'Reminders: schedule future messages with automatic per-message delay timers.',
    ],
    nonFunctionalRequirements: [
      'Clickstream sustains 200,000 events/sec with per-user ordering.',
      'PDF workers scale dynamically from 2 to 50 based on queue depth.',
      'Operational overhead stays minimal where complex streaming isn’t needed.',
    ],
    estimation: 'Clickstream: 200K events/s × 500B = 100 MB/s × 86,400s ≈ 8.6 TB/day. 14-day retention × RF=3 ≈ 360 TB disk (tier older segments to object storage!). PDF jobs: 50K/day (~0.6/s) — completely trivial for SQS.',
    coreEntities: [
      'InvoiceJob {job_id, order_id, attempt_count, visibility_timeout}',
      'ClickEvent {user_id (key), session_id, action, ts, offset}',
      'DelayedReminder {cart_id, fire_at_epoch}',
    ],
    apiSketch: `Invoice   -> SQS Standard + DLQ (competing consumers, delete on ACK)
Clickstream -> Kafka topic "clicks.v1" (32 partitions, key=user_id, 14d retention)
              ├── Group A: Warehouse Sink   (offset 98120)
              ├── Group B: Fraud Detector   (offset 99402)
              └── Group C: ML Feature Pipe  (offset 99380)
Reminders -> SQS Delay / Redis ZSET scheduler -> dispatch email worker`,
    highLevelDesign: [
      'Use SQS (with visibility timeout + DLQ) for PDF invoice jobs because tasks are independent, disposable, and need zero replay or ops.',
      'Use Kafka for clickstream so producers emit once while 4 independent consumer groups maintain separate offsets and replay 14 days of history freely.',
      'Use per-message delay queues (SQS delay/Step Functions or a DB/Redis ZSET scheduler) for abandoned-cart reminders because Kafka logs lack native arbitrary per-message delay.',
      'Keep Kafka partition count (`32`) above peak consumer parallelism needed per group, keying click events by `user_id` for session order.',
    ],
    deepDives: [
      {
        question: 'Why does Kafka achieve much higher throughput than traditional message queues?',
        answer: 'Kafka treats storage as an append-only sequential disk log, uses OS page cache + zero-copy `sendfile()` straight to network sockets, batches messages, and delegates offset tracking to consumers instead of maintaining per-message ACK state and random disk deletions.',
      },
      {
        question: 'Can you use SQS FIFO instead of Kafka if you need ordering?',
        answer: 'SQS FIFO preserves per-message-group ordering and is zero-ops, making it great up to moderate throughput (thousands/sec with high-throughput mode). Once you need multi-subscriber independent fan-out, log compaction, or 7–30 day event replay, Kafka wins decisively.',
      },
    ],
    buildingBlocks: ['bb-message-queue', 'bb-event-stream', 'bb-stream-processor'],
    hint: 'Ask two diagnostic questions: "Do multiple teams need to read/replay the same event?" and "Do I need per-message delay/priority?"',
    edgeCases: [
      'One slow PDF render exceeds SQS visibility timeout and gets picked up twice',
      'New ML consumer team requests replaying 10 days of clickstream history',
      'Hot celebrity/bot `user_id` skews one Kafka partition while 31 stay idle',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w7-delivery-idempotency',
    week: 7,
    dayIndex: 43,
    slotType: 'weekday',
    title: 'Delivery semantics & idempotent consumers',
    difficulty: 'Medium',
    topic: 'Async Processing & Messaging',
    pattern: 'At-Least-Once + Deduplication / Idempotency Key',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://stripe.com/blog/idempotency',
    referenceSource: 'Stripe Engineering',
    prompt: 'Fix a loyalty-points microservice consuming Kafka `order.completed` events where pod restarts and network timeouts periodically award users double points or skip rewards entirely.',
    functionalRequirements: [
      'Credit every completed order’s loyalty points exactly once in the business ledger.',
      'Handle Kafka rebalances, duplicate producer retries, and consumer crashes mid-execution.',
      'Keep full auditability linking every point award to its originating `event_id`.',
    ],
    nonFunctionalRequirements: [
      'Zero lost reward credits under broker/consumer restarts.',
      'Zero duplicate point grants under redelivery or concurrent workers.',
      'P99 processing latency < 100 ms per event.',
    ],
    estimation: '1,000 completed orders/sec × 86,400s = 86.4M events/day. Storing `(event_id UUID 16B + ts 8B)` for 30 days ≈ 2.6B rows (~100 GB indexed) — partition `processed_events` daily so old days drop cheaply.',
    coreEntities: [
      'OrderCompletedEvent {event_id, order_id, user_id, points}',
      'ProcessedEvent {event_id (PK), processed_at}',
      'PointsLedger {entry_id, user_id, event_id (UNIQUE), delta_points}',
    ],
    apiSketch: `BEGIN;
  -- Atomic unique guard: duplicate delivery fails cleanly without side effect
  INSERT INTO points_ledger (entry_id, user_id, event_id, delta_points)
  VALUES ($1, $2, $3, $4)
  ON CONFLICT (event_id) DO NOTHING;

  -- Only update cached balance if the ledger row was newly inserted
  UPDATE user_balances SET points = points + $4
  WHERE user_id = $2 AND FOUND;
COMMIT;
-- Commit Kafka offset ONLY AFTER DB COMMIT succeeds!`,
    highLevelDesign: [
      'Disable broker auto-commit (`enable.auto.commit=false`) so offsets never advance before work commits (fixes skipped rewards / at-most-once bug).',
      'Enforce a `UNIQUE(event_id)` constraint directly on `points_ledger` inside the same ACID transaction that updates `user_balances`.',
      'Commit Kafka offset only **after** the DB transaction succeeds (at-least-once delivery + idempotent DB write = exactly-once business effect).',
      'Partition `points_ledger`/`processed_events` by day so retention cleanup drops whole partitions instead of hammering vacuum/deletes.',
    ],
    deepDives: [
      {
        question: 'Why not just store `event_id` in Redis `SETNX` before updating Postgres?',
        answer: 'Redis + Postgres creates a dual-write window! If the pod crashes after `SETNX` in Redis succeeds but before Postgres commits, the retry sees the key already in Redis and skips awarding points forever. Putting the dedup key inside the **same Postgres transaction** guarantees atomicity.',
      },
      {
        question: 'When is `at-most-once` actually the right choice?',
        answer: 'Non-critical high-volume telemetry (UI hover metrics, debug logs, sampled CPU gauges) where dropping 0.01% of events during a restart is far cheaper than paying transactional dedup overhead.',
      },
    ],
    buildingBlocks: ['bb-event-stream', 'bb-sql-db', 'bb-cache-redis'],
    hint: 'Never split the deduplication check and the state mutation across two different databases.',
    edgeCases: [
      'Producer retries before broker ACK and emits two different `event_id`s for the same `order_id` (key uniqueness on `order_id` + action instead!)',
      'Auto-commit timer fires while a slow batch is still executing, losing events on crash',
      'Downstream third-party webhook lacks transaction — pass deterministic `Idempotency-Key`',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w7-partitions-consumer-groups',
    week: 7,
    dayIndex: 44,
    slotType: 'weekday',
    title: 'Pub/sub, partitions, ordering & consumer groups',
    difficulty: 'Medium',
    topic: 'Async Processing & Messaging',
    pattern: 'Keyed Partitions + Consumer Group Scaling',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://www.confluent.io/blog/using-logs-to-build-a-solid-data-infrastructure-or-why-dual-writes-are-a-bad-idea/',
    referenceSource: 'Confluent Engineering',
    prompt: 'Design the Kafka topic partitioning, key selection, and consumer-group topology for an order lifecycle platform where `CREATED → PAID → SHIPPED → DELIVERED` must never arrive out of order per order.',
    functionalRequirements: [
      'Guarantee strict state-transition order for every individual `order_id`.',
      'Deliver events independently to Inventory, Billing, Notifications, and Analytics services.',
      'Scale consumers horizontally as peak checkout traffic grows 5× during holiday sales.',
    ],
    nonFunctionalRequirements: [
      'Peak ingestion: 50,000 events/sec (~50 MB/s).',
      'End-to-end processing lag < 2 seconds at peak.',
      'Zero stop-the-world stalls when one consumer pod deploys or restarts.',
    ],
    estimation: 'If each single consumer processes 2,000 msg/s (I/O bound ~5 ms batched), 50,000 msg/s requires at least 25 consumers. Over-provision partitions to **64** (allowing ~2.5× headroom up to 128K msg/s without later reparti­tioning).',
    coreEntities: [
      'OrderEvent {key: order_id, type, version, payload, ts}',
      'ConsumerGroup {group_id, assigned_partitions[], committed_offsets{}}',
    ],
    apiSketch: `Topic: orders.lifecycle (partitions=64, RF=3, min.insync.replicas=2)
Producer:
  key = order_id   # hash(order_id) % 64 -> same partition preserves strict order
  acks = all       # durable across broker failure

Consumer Groups (independent offsets):
  cg-inventory     (32 pods -> 2 partitions each)
  cg-notifications (16 pods -> 4 partitions each)
  cg-analytics     (batch S3 sink, tolerates higher lag)`,
    highLevelDesign: [
      'Pick `order_id` as the Kafka partition key so every state transition for an order lands sequentially in the exact same partition.',
      'Provision 64 partitions (sized for 2.5× peak) so each independent consumer group can scale out to 64 parallel pods cleanly.',
      'Use `acks=all` + `min.insync.replicas=2` on producers to prevent acknowledged order events from disappearing on broker crash.',
      'Switch group assignment to `CooperativeStickyAssignor` so rolling deploys only reassign moved partitions instead of pausing all 64.',
      'Isolate slow Analytics sinks into their own consumer group so batch backfills never slow down Inventory or Notifications.',
    ],
    deepDives: [
      {
        question: 'Why does changing a topic’s partition count later break ordering guarantees?',
        answer: 'Kafka’s default partitioner computes `hash(key) % num_partitions`. Changing from 16 to 32 immediately routes future events for an existing `order_id` to a different partition while older events are still sitting in the old partition — breaking per-order sequencing until the old backlog drains. Size partitions thoughtfully up front.',
      },
      {
        question: 'What if your consumer uses an internal thread pool to process faster?',
        answer: 'Naively dispatching messages from one partition across threads destroys ordering AND makes offset commits unsafe (committing offset 105 while offset 102 fails drops 102). Either keep single-threaded processing per partition, or key internal worker queues by `order_id` and track lowest contiguous completed offset.',
      },
    ],
    buildingBlocks: ['bb-event-stream', 'bb-stream-processor'],
    hint: 'Choose partitions from future peak throughput ÷ single-consumer speed, and remember `max pods == partition count`.',
    edgeCases: [
      'Team spins up 80 pods on a 64-partition topic → 16 pods remain completely idle',
      'Slow DB call inside poll loop exceeds `max.poll.interval.ms` triggering rebalance storm',
      'One bulk corporate order emits 100K items under one key causing single-partition skew',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w7-transactional-outbox-cdc',
    week: 7,
    dayIndex: 45,
    slotType: 'weekday',
    title: 'Transactional outbox & CDC',
    difficulty: 'Medium',
    topic: 'Async Processing & Messaging',
    pattern: 'Transactional Outbox + Debezium CDC',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://microservices.io/patterns/data/transactional-outbox.html',
    referenceSource: 'Microservices.io',
    prompt: 'Eliminate dual-write bugs in an e-commerce Order Service that currently saves orders to PostgreSQL and then calls `kafka.produce("order.created")` from application code.',
    functionalRequirements: [
      'Guarantee every committed order row produces a corresponding `order.created` event.',
      'Guarantee rolled-back order transactions NEVER emit phantom `order.created` events.',
      'Preserve exact commit order per `order_id` on the published Kafka topic.',
    ],
    nonFunctionalRequirements: [
      'Event publication latency (DB commit → Kafka visible) < 500 ms P99.',
      'Minimal write amplification and zero unbounded table growth on Postgres.',
      'Survive Order Service crashes and Kafka broker downtime without losing events.',
    ],
    estimation: '2,000 orders/sec × 1 KB outbox row = 2 MB/s WAL traffic (~173 GB/day). Partitioning `outbox_events` by day allows instant `DROP TABLE` cleanup every midnight with zero VACUUM bloat.',
    coreEntities: [
      'Order {id, user_id, status, total_cents, created_at}',
      'OutboxEvent {event_id, aggregate_type, aggregate_id, event_type, payload, created_at}',
    ],
    apiSketch: `BEGIN;
  INSERT INTO orders (id, user_id, total_cents, status) VALUES ('ord_1', 'u_9', 5900, 'CREATED');
  INSERT INTO outbox_events (event_id, aggregate_id, event_type, payload)
  VALUES ('evt_1', 'ord_1', 'order.created', '{"orderId":"ord_1","total":5900}');
COMMIT;
-- Debezium CDC reads Postgres logical replication slot -> Kafka topic keyed by aggregate_id`,
    highLevelDesign: [
      'Add an `outbox_events` table inside the exact same PostgreSQL database as `orders`.',
      'Remove the direct `kafka.produce()` call from request handlers; insert both domain row and outbox row inside one ACID transaction.',
      'Deploy Debezium (Kafka Connect) reading Postgres’s logical replication slot (WAL) to stream newly committed outbox rows into Kafka keyed by `aggregate_id`.',
      'Because Kafka publishing is at-least-once (Debezium restarts may replay the last WAL LSN), require consumers to deduplicate on `event_id`.',
      'Partition `outbox_events` by day (or delete immediately in-transaction via WAL-only capture) to keep table size tiny.',
    ],
    deepDives: [
      {
        question: 'Compare Polling Publisher vs WAL-based CDC (Debezium) for relaying outbox rows.',
        answer: 'A polling publisher (`SELECT ... WHERE sent=false LIMIT 500`) is easy to run with zero extra infra, but hammers the DB with repeated polling queries and adds higher latency + concurrent-poller lock contention. Log-based CDC (Debezium) streams directly from Postgres’s existing WAL with sub-second latency, near-zero read load on business tables, and guaranteed commit order — at higher operational setup (Kafka Connect).',
      },
      {
        question: 'What happens if Kafka goes down for 2 hours while Debezium keeps a Postgres replication slot open?',
        answer: 'Postgres retains every unconsumed WAL segment on disk until Debezium acknowledges it! Without disk alerts and a slot-size cap (`max_slot_wal_keep_size`), Postgres’s disk can fill up completely and crash the primary DB. Monitor replication-slot lag aggressively and alert well before disk thresholds.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-event-stream'],
    hint: 'One local DB commit + WAL tailing replaces brittle distributed 2PC completely.',
    edgeCases: [
      'Unmonitored Postgres replication slot fills disk during prolonged Kafka outage',
      'Debezium crash replays last few committed LSNs (consumers must be idempotent)',
      'Schema changes to `payload` break downstream consumers without Schema Registry / versioning',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w7-backpressure-dlq',
    week: 7,
    dayIndex: 46,
    slotType: 'weekday',
    title: 'Backpressure, retries & dead-letter queues',
    difficulty: 'Medium',
    topic: 'Async Processing & Messaging',
    pattern: 'Non-Blocking Retry Topics + DLQ + Backpressure',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
    referenceSource: 'AWS Builders’ Library',
    prompt: 'Design resilient failure handling, backpressure, and dead-letter workflows for a Kafka-driven webhook dispatcher sending merchant notifications to unpredictable third-party endpoints.',
    functionalRequirements: [
      'Deliver webhooks reliably even when a merchant endpoint returns 503 for 15 minutes.',
      'Prevent one slow or dead merchant endpoint from stalling deliveries to healthy merchants.',
      'Quarantine permanently failing webhooks (400/410) for inspection and manual replay.',
    ],
    nonFunctionalRequirements: [
      'Healthy merchants maintain P99 webhook delivery < 2 seconds.',
      'Zero memory exhaustion inside dispatcher pods during traffic spikes.',
      'Alert on-call within 5 minutes if global DLQ inflow spikes abnormally.',
    ],
    estimation: '10,000 webhooks/sec; if 5% target degraded merchants taking 5s timeout each, blocking the main thread ties up 500 × 5s = 2,500 worker slots instantly! Non-blocking retry topics keep main dispatchers under 200 ms latency.',
    coreEntities: [
      'WebhookEvent {event_id, merchant_id, url, payload, attempt, next_retry_at}',
      'MerchantCircuit {merchant_id, state: CLOSED|OPEN|HALF_OPEN, failure_rate}',
    ],
    apiSketch: `Main Topic (webhooks.fast)
  ├─ 2xx OK            -> commit offset
  ├─ 4xx Permanent     -> publish immediately to webhooks.dlq (no retry!)
  └─ 5xx / Timeout     -> publish to delayed retry topics:
       retry-30s -> retry-2m -> retry-10m -> retry-1h -> webhooks.dlq`,
    highLevelDesign: [
      'Enforce strict HTTP connect/read timeouts (e.g., 2s connect, 5s read) and bounded worker concurrency so slow endpoints never pile up memory.',
      'Classify errors cleanly: **permanent** (400, 404, 410, invalid JSON) jump straight to the **DLQ**; **transient** (429, 502/503/504, timeout) enter retry stages.',
      'Use **non-blocking retry topics** (`retry-30s`, `retry-2m`, `retry-10m`, `retry-1h`) with exponential backoff + full jitter instead of calling `sleep()` inside main consumers.',
      'Apply **per-merchant circuit breakers** and concurrency caps (backpressure) so one flapping merchant cannot exhaust the shared HTTP pool.',
      'Provide a DLQ dashboard + replay CLI and auto-scale consumers on **consumer lag** (and shed low-priority batch webhooks when lag crosses critical thresholds).',
    ],
    deepDives: [
      {
        question: 'Why must retries include random **jitter** alongside exponential backoff?',
        answer: 'Without jitter, 10,000 webhooks failing simultaneously at t=0 all retry synchronously at t=30s, t=120s, t=600s — slamming a recovering merchant server with synchronized waves (retry storm). Full jitter spreads retries uniformly across the backoff window.',
      },
      {
        question: 'What trade-off do non-blocking retry topics introduce?',
        answer: 'Events moved to `retry-30s` can finish *after* a newer event on the main topic, relaxing strict per-key ordering. If ordering matters (e.g. `order.paid` before `order.refunded`), include a `version` timestamp on the webhook payload so merchants ignore stale updates, or gate per-entity ordering intentionally.',
      },
    ],
    buildingBlocks: ['bb-event-stream', 'bb-message-queue', 'bb-api-gateway'],
    hint: 'Never `sleep()` inside a Kafka partition consumer — push failures off the fast lane immediately.',
    edgeCases: [
      'Merchant returns 429 with `Retry-After` header longer than default tier',
      'Out-of-order webhook delivery after retry (`shipped` arrives before `paid`)',
      'DLQ replay accidentally fires stale webhooks twice to recovered merchants',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w7-notification-system',
    week: 7,
    dayIndex: 47,
    slotType: 'saturday',
    title: 'Design a Notification System',
    difficulty: 'Medium',
    topic: 'Async Processing & Messaging',
    pattern: 'Fan-out Queues + Channel Workers + Rate Limiting',
    exerciseType: 'drill',
    timeboxMinutes: 40,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview',
    prompt: 'Design a multi-channel Notification System delivering transactional and promotional Push (iOS/Android), SMS, and Email messages with user preferences, deduplication, and retries.',
    functionalRequirements: [
      'Accept notification requests from internal services across Push, SMS, and Email channels.',
      'Respect per-user channel opt-in settings, quiet hours, and promotional frequency caps.',
      'Support template rendering, delivery status tracking, and scheduled/bulk sends.',
    ],
    nonFunctionalRequirements: [
      'Transactional alerts (OTP, fraud) delivered < 5s P99 without getting stuck behind marketing blasts.',
      'Scale to 10M push, 5M emails, and 1M SMS/day (with 10× burst capability).',
      'Prevent duplicate notifications when upstream callers retry on timeouts.',
    ],
    estimation: '16M notifications/day ≈ 185 avg/sec; 10× marketing blast bursts ≈ 2,000–5,000/sec. Notification log storage: 16M × 500B = 8 GB/day (~2.9 TB/year; hot DB keeps 30 days ≈ 240 GB, archive older to S3).',
    coreEntities: [
      'NotificationRequest {idempotency_key, user_id, template_id, priority, channels[], payload}',
      'UserPreference {user_id, email_opt_in, push_opt_in, sms_opt_in, quiet_hours, tz}',
      'DeviceToken {user_id, platform: ios|android, token, last_active_at}',
    ],
    apiSketch: `POST /v1/notifications   (Idempotency-Key header) -> 202 {notification_id}
PUT  /v1/users/{id}/preferences                    -> 200
POST /v1/devices/register  {platform, token}       -> 204
POST /v1/webhooks/provider/{ses|twilio|apns}       -> 200 (bounce / delivered status)`,
    highLevelDesign: [
      'Validate request + deduplicate via `idempotency_key`, check Redis-cached user preferences/rate caps, and immediately return `202 Accepted`.',
      'Publish onto **priority-isolated queues/topics** per channel (`push.critical`, `push.bulk`, `sms.critical`, `email.bulk`) so 1M marketing emails never delay a single OTP SMS.',
      'Dedicated channel workers pull messages, render localized templates, fetch active device tokens, and invoke third-party providers (APNs, FCM, SES, Twilio).',
      'Failed transient sends bounce to exponential-backoff retry queues (or fail over SMS vendor Twilio→Vonage); permanent bounces (invalid token/hard email bounce) move to DLQ and deactivate stale addresses.',
      'Record every delivery state transition (`QUEUED → SENT → DELIVERED → FAILED`) in a time-partitioned notification log for analytics and support debugging.',
    ],
    deepDives: [
      {
        question: 'How do you enforce "at most 3 promotional pushes per user per day" at high concurrency?',
        answer: 'Use a Redis atomic counter (`INCR promo_cap:{user_id}:{date}` with 24h TTL via Lua script) before enqueueing bulk sends. If count > 3, suppress cleanly and log `RATE_LIMITED`. Transactional OTP/security messages bypass this cap completely.',
      },
      {
        question: 'Why isolate provider queues instead of using one single `notifications` queue?',
        answer: 'Each vendor has wildly different latency, quotas, and outage profiles (APNs vs slow SMTP vs strict SMS carrier rate limits). Separate queues isolate blast radius, let each worker pool tune concurrency/rate-limit independently, and protect OTP latency with dedicated high-priority lanes.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-message-queue', 'bb-event-stream', 'bb-cache-redis', 'bb-sql-db', 'bb-nosql-kv'],
    hint: 'Priority lanes (transactional vs marketing) + per-channel queue isolation are the heart of this design.',
    edgeCases: [
      'Stale APNs/FCM tokens degrade sender reputation if not cleaned on feedback webhooks',
      'SMS provider outage causes OTP failure — route to secondary vendor automatically',
      'User switches time zone while scheduled quiet-hours digest is queued',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w7-web-crawler',
    week: 7,
    dayIndex: 48,
    slotType: 'sunday',
    title: 'Design a Web Crawler',
    difficulty: 'Hard',
    topic: 'Async Processing & Messaging',
    pattern: 'Polite URL Frontier + Content Dedup + Distributed Workers',
    exerciseType: 'design',
    timeboxMinutes: 55,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/web-crawler',
    referenceSource: 'Hello Interview',
    prompt: 'Design a distributed Web Crawler that fetches, parses, and stores 1 billion web pages per month for a search engine, respecting politeness rules (`robots.txt`) and avoiding traps and duplicates.',
    functionalRequirements: [
      'Start from seed URLs and continuously discover, fetch, parse, and archive HTML pages.',
      'Respect per-domain `robots.txt` policies and rate limits (politeness).',
      'Skip duplicate URLs and near-duplicate page contents, and periodically recrawl changing pages.',
    ],
    nonFunctionalRequirements: [
      'Crawl 1B pages/month continuously (~400 pages/sec avg, ~1,500 pages/sec peak).',
      'Never hammer a single host with parallel bursts (e.g. max 1 req/s/domain).',
      'Isolate spider traps (infinite calendars/query permutations) and malicious payloads.',
    ],
    estimation: '1B pages/month ÷ 2.59M sec ≈ 386 pages/sec avg (design for 1,500/s peak). Storage: 1B × 500 KB avg raw HTML = 500 TB/month (gzip ~5× → ~100 TB/month in Object Storage). URL metadata: 1B × 200B ≈ 200 GB (10B frontier URLs ≈ 2 TB).',
    coreEntities: [
      'FrontierURL {url_hash, url, domain, priority, next_fetch_at}',
      'RobotsRule {domain, disallowed_paths[], crawl_delay_s, expires_at}',
      'PageArtifact {url_hash, content_simhash, s3_uri, fetched_at, http_status}',
    ],
    apiSketch: `# Internal pipeline interfaces (worker pool, no public user API)
Frontier.dequeue(worker_id)     -> {url, domain, priority}  # enforces per-host delay
Fetcher.fetch(url, timeout=5s)  -> {status, headers, body_bytes}
Parser.extract(body)            -> {text, canonical_url, out_links[]}
Dedup.seen(simhash, url_hash)   -> bool  # Bloom filter + KV verification`,
    highLevelDesign: [
      'Seed **URL Frontier** split into two sub-stages: **Priority queues** (PageRank/freshness/update rate) feeding **Politeness queues** (one FIFO per host domain mapped via consistent hashing, drained via min-heap on `next_fetch_at`).',
      'Distributed **HTML Fetchers** pull from assigned host queues (1 worker fetches a given domain sequentially), use local caching **DNS resolvers** to avoid public DNS bottlenecks, and enforce strict timeouts/size caps (e.g. 2 MB).',
      'Cache parsed `robots.txt` rules in Redis/KV with TTL (e.g., 24h) per domain before requesting any path.',
      'Run **Content Seen? dedup** using SHA-256 (exact match) and **SimHash** (near-duplicate detection) before saving compressed HTML to Object Storage (S3).',
      'Extract links, normalize URLs (lowercase host, strip fragments/tracking params), filter spider traps (max depth/length, blacklist), check **URL Seen?** (Bloom filter + disk-backed KV), and enqueue fresh URLs back into the Frontier.',
    ],
    deepDives: [
      {
        question: 'How does the two-tier URL Frontier achieve both priority AND politeness simultaneously?',
        answer: 'A single priority queue risks pulling 50 high-PageRank URLs from `nytimes.com` at the exact same second and DDoS-ing it. Front queues rank URLs by importance and route them into per-domain back queues; a scheduler heap pops whichever domain’s `next_fetch_at` cooldown has elapsed, guaranteeing ≤ 1 concurrent request per domain while prioritizing important hosts.',
      },
      {
        question: 'Why does a crawler need its own caching DNS resolver instead of calling OS DNS?',
        answer: 'Standard DNS calls are often synchronous blocking calls with high external latency (10–100 ms) and strict rate limits. At 1,500 pages/sec, DNS quickly becomes the #1 bottleneck. A dedicated local caching DNS service (UDP async + negative caching) keeps resolution under 1 ms.',
      },
    ],
    buildingBlocks: ['bb-message-queue', 'bb-object-storage', 'bb-nosql-kv', 'bb-cache-redis', 'bb-search-index'],
    hint: 'A polite crawler is defined by its URL Frontier (front priority + back per-host delay) and its trap/dedup defenses.',
    edgeCases: [
      'Infinite calendar / session-ID URL spider trap generates billions of fake URLs',
      'Huge 1 GB gzip bomb or binary file wastes fetcher RAM/bandwidth (enforce content-type & max byte cap)',
      'Server serves dynamic JS SPA pages requiring selective headless browser rendering queue',
    ],
  },

  // ================= WEEK 8: Consistency, Consensus & IDs (D49..D55) =================
  {
    kind: 'design',
    id: 'sd-w8-cap-pacelc',
    week: 8,
    dayIndex: 49,
    slotType: 'weekday',
    title: 'CAP & PACELC',
    difficulty: 'Easy',
    topic: 'Consistency, Consensus & IDs',
    pattern: 'CAP / PACELC Decision Matrix',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://jepsen.io/consistency',
    referenceSource: 'Jepsen',
    prompt: 'Classify four subsystems of an airline booking platform under both CAP (during a network partition) and PACELC (normal operation): (1) flight search cache, (2) seat assignment map, (3) loyalty miles balance, and (4) ticket payment ledger.',
    functionalRequirements: [
      'Prevent assigning the exact same seat (12A) or double-charging a passenger during partitions.',
      'Keep flight search fast and available globally even when a regional link degrades.',
      'Clearly justify latency vs consistency choices during healthy network operation.',
    ],
    nonFunctionalRequirements: [
      'Zero double-bookings (strict safety) for seat inventory and payments.',
      'Flight search P95 latency < 50 ms globally.',
      'Minimize unnecessary cross-region RTTs on non-critical subsystems.',
    ],
    estimation: 'Cross-region quorum write (US↔EU↔APAC) adds ~100–180 ms RTT every commit; local read from an AP/EL cache responds in ~1–5 ms (30× faster).',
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
      'Map each subsystem independently instead of assigning one global CAP label to the entire platform.',
      'Assign **PC/EC** to seat inventory and payments: reject writes on a partitioned minority rather than double-booking seat 12A, and pay quorum RTT even when healthy.',
      'Assign **PA/EL** to flight search: serve cached/replica fares in milliseconds during both healthy and partitioned states, re-validating exact price only at checkout.',
      'Treat **loyalty miles** with an append-only idempotent event ledger so updates reconcile cleanly without blocking search/booking UX.',
    ],
    deepDives: [
      {
        question: 'Why do experienced interviewers push back when a candidate says "we pick CA"?',
        answer: 'In any multi-node distributed system over real networks, packet loss and partitions (P) *will* happen regardless of choice — you cannot opt out of P. The real choice is CP vs AP *during* a partition, and Latency vs Consistency (EL vs EC) *elsewhere*.',
      },
      {
        question: 'How does the flight-search-to-checkout handoff bridge PA/EL and PC/EC cleanly?',
        answer: 'Search uses cheap PA/EL reads so 99% of browsing traffic stays fast and resilient. The 1% who click "Book Seat" enter a PC/EC transaction that locks/verifies the live fare and seat status right before charging.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-nosql-kv', 'bb-cache-redis', 'bb-coordination'],
    hint: 'Always split the prompt by read/write criticalness — never assign one CAP label to a whole company.',
    edgeCases: [
      'Cached PA/EL price differs from live PC/EC checkout price (show clear fare-updated prompt)',
      'Asymmetric partition allows client to reach minority replica while leader looks dead',
      'Read-replica routing accidentally turns a PC/EC seat check into an EL stale read',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w8-consistency-models',
    week: 8,
    dayIndex: 50,
    slotType: 'weekday',
    title: 'Consistency models: linearizable, causal, eventual',
    difficulty: 'Medium',
    topic: 'Consistency, Consensus & IDs',
    pattern: 'Right-Sized Consistency Guarantees',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://jepsen.io/consistency',
    referenceSource: 'Jepsen',
    prompt: 'Analyze concrete user-visible anomalies for three workloads — (1) distributed lock/leader lease, (2) threaded comment replies, and (3) video view counter — and pick the weakest consistency model that stays correct.',
    functionalRequirements: [
      'Distributed lock: never grant the same exclusive lock to two active workers simultaneously.',
      'Comment threads: never display a reply before the parent comment it responds to.',
      'View counter: absorb massive concurrent increments with approximate real-time totals.',
    ],
    nonFunctionalRequirements: [
      'Minimize coordination latency wherever strict global ordering is unnecessary.',
      'Explain clearly why weaker models break correctness for each chosen requirement.',
      'Quantify real-time staleness bounds where relaxed models are used.',
    ],
    estimation: 'Linearizable quorum commit across 3 AZs: ~5–15 ms (same region) or ~80–150 ms (cross-region). Causal tracking adds tiny version-vector bytes (< 100B). Eventual local counter increments run in < 1 ms (~100K/s).',
    coreEntities: [
      'LeaseLock {resource, owner_id, fencing_token, expires_at} (Linearizable)',
      'Comment {id, parent_id, depends_on_clock, body} (Causal)',
      'ViewCount {video_id, shard_id, count} (Eventual / G-Counter CRDT)',
    ],
    apiSketch: `Lock:     Linearizable (etcd CAS + fencing token)  -> single global real-time order
Comments: Causal (depends_on parent_id / vector clock) -> partial order preserves reply->parent
Views:    Eventual (sharded G-Counter, merge = max per shard) -> convergent, zero locks`,
    highLevelDesign: [
      'Use **Linearizability** strictly for the lock/lease service (backed by Raft/etcd) so once a lock release completes, any subsequent acquisition observes the new state.',
      'Use **Causal Consistency** for comment threads: tag replies with causal metadata (parent ID / vector clock) so replicas buffer/fetch missing parents before rendering replies.',
      'Use **Eventual Consistency** (sharded counters / PN-Counter CRDT) for view counts: replicas increment locally and merge asynchronously with zero cross-node blocking.',
      'Document anomalies explicitly (stale reads, out-of-order causality, temporary divergence) so product stakeholders agree on exact SLA behavior.',
    ],
    deepDives: [
      {
        question: 'Explain the exact difference between Linearizability and Sequential Consistency.',
        answer: 'Sequential consistency requires all nodes to agree on *some* global order of operations that respects each individual client’s program order, even if delayed relative to wall-clock time. Linearizability adds the **real-time recency constraint**: if write A finishes before read B starts in real time, B MUST see A (or something newer).',
      },
      {
        question: 'Why is Causal Consistency often called the sweet spot for social apps?',
        answer: 'Linearizability forces cross-region coordination even for unrelated users posting simultaneously. Causal consistency stays available during partitions and responds locally, while eliminating the most jarring human-visible bug (seeing an answer before the question).',
      },
    ],
    buildingBlocks: ['bb-coordination', 'bb-nosql-kv', 'bb-cache-redis'],
    hint: 'Pick the *weakest* model that eliminates real anomalies — paying for linearizability everywhere kills scale.',
    edgeCases: [
      'Orphan reply arrives at Region B before parent post replicates from Region A',
      'Client caches stale lock read and believes it still holds ownership (needs fencing token)',
      'Cross-user communication out-of-band ("I just uploaded it — check now!") exposes non-linearizable replica lag',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w8-leader-election-raft',
    week: 8,
    dayIndex: 51,
    slotType: 'weekday',
    title: 'Leader election & Raft overview',
    difficulty: 'Medium',
    topic: 'Consistency, Consensus & IDs',
    pattern: 'Consensus Quorum (2F+1) + Term Fencing',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://raft.github.io/',
    referenceSource: 'Raft Consensus',
    prompt: 'Design a fault-tolerant configuration & shard-metadata coordinator using a 5-node Raft cluster (like etcd/KRaft), detailing leader election, log replication, split-vote prevention, and read safety.',
    functionalRequirements: [
      'Store critical cluster metadata (shard maps, feature flags, service leader leases) consistently.',
      'Elect a new leader automatically if the current leader crashes or becomes partitioned.',
      'Guarantee committed configuration updates are never lost across up to 2 node failures.',
    ],
    nonFunctionalRequirements: [
      'Zero split-brain (never two committed leaders within the same term).',
      'Leader failover election completes within < 1 second under normal LAN latency.',
      'Support linearizable reads without corrupting stale follower responses.',
    ],
    estimation: '5-node cluster across 3 AZs (e.g. 2+2+1) survives 2 failures (`2F+1 = 5 → F=2`). Majority quorum = 3 ACKs. LAN fsync + RPC round-trip ≈ 3–8 ms/write → ~1,000–5,000 metadata writes/sec (metadata plane only!).',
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
      'Deploy an odd number of Raft nodes (5 voters) spread across 3 AZs so losing any 1 full AZ (2 nodes) leaves a 3-node majority quorum intact.',
      'Leaders send periodic `AppendEntries` heartbeats (50 ms); followers use randomized election timeouts (150–300 ms) to prevent persistent split votes.',
      'Enforce Raft’s **log completeness rule**: voters reject any candidate whose log `(lastLogTerm, lastLogIndex)` is older than theirs, ensuring committed entries survive elections.',
      'Keep **non-committed writes unapplied** until replicated on a majority quorum; minority isolated leaders cannot commit anything.',
      'Serve linearizable reads via **ReadIndex** (leader confirms it still holds majority before replying) rather than naively reading from followers or an unverified leader.',
    ],
    deepDives: [
      {
        question: 'Why never deploy a 4-node or 2-node Raft cluster?',
        answer: 'A 4-node cluster needs majority = 3, tolerating only `4 - 3 = 1` failure — exact same fault tolerance as a 3-node cluster (`3 - 2 = 1`), yet costs more hardware and increases split-vote likelihood (2 vs 2). Always use odd sizes (`3`, `5`, rarely `7`).',
      },
      {
        question: 'How does Raft keep its log from growing to infinity on disk?',
        answer: 'Nodes periodically perform **log compaction (snapshotting)**: serialize the current deterministic state machine (plus `lastIncludedIndex/Term`) atomically to disk and discard earlier log entries. Lagging followers far behind receive `InstallSnapshot` RPC instead of replaying millions of commands.',
      },
    ],
    buildingBlocks: ['bb-coordination'],
    hint: 'Memorize three anchors: odd cluster size `2F+1`, randomized election timeouts, and `ReadIndex` for safe reads.',
    edgeCases: [
      'Isolated old leader serves stale linearizable read if skipping ReadIndex heartbeat check',
      'Asymmetric disk slowdown on leader causes frequent spurious elections (Pre-Vote extension helps)',
      'Cross-region placement pushes fsync+quorum latency past 100 ms/write',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w8-unique-id-approaches',
    week: 8,
    dayIndex: 52,
    slotType: 'weekday',
    title: 'Unique IDs: UUID vs ticket server vs Snowflake',
    difficulty: 'Easy',
    topic: 'Consistency, Consensus & IDs',
    pattern: 'Distributed ID Trade-off Comparison',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://blog.x.com/engineering/en_us/a/2010/announcing-snowflake',
    referenceSource: 'X (Twitter) Engineering',
    prompt: 'Compare four distributed ID schemes — UUIDv4, UUIDv7, DB Ticket Server (Flickr-style), and Twitter Snowflake — and recommend the right choice for internal sharded SQL primary keys vs public URL slugs.',
    functionalRequirements: [
      'Generate globally unique IDs across dozens of stateless app servers.',
      'Maintain high insert throughput in clustered B-tree indexes (MySQL InnoDB / Postgres).',
      'Prevent competitors or attackers from guessing total row volume or enumerating resources.',
    ],
    nonFunctionalRequirements: [
      'Zero single points of failure and sub-millisecond ID generation latency.',
      'Internal keys fit compactly in 64-bit `BIGINT` where legacy schemas require it.',
      'Zero ID collisions across multi-region deployments.',
    ],
    estimation: 'Storage gap at 10B rows: 64-bit Snowflake = 80 GB raw PK index vs 128-bit UUID = 160 GB (2× PK size AND duplicated inside every secondary index!). Random UUIDv4 also triggers heavy InnoDB B-tree page splits (up to 3–5× write amplification).',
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
      'Use **Snowflake** when internal databases mandate 64-bit `BIGINT`, time-sorted queries (`k-sorted`), and zero runtime DB RTT.',
      'Consider **UUIDv7** for greenfield systems that tolerate 128-bit keys: keeps B-tree append locality without needing `worker_id` coordination or clock rollback panic.',
      'Use **DB Ticket Servers** (2+ DB nodes stepping by `+N`) only when clock independence matters more than sub-ms latency or extreme QPS.',
      'Never expose sequential/Snowflake IDs directly on public URLs if business volume or user enumeration is sensitive — pair them with an opaque random slug or encrypted token.',
    ],
    deepDives: [
      {
        question: 'Why does UUIDv4 degrade MySQL InnoDB write performance so severely at scale?',
        answer: 'InnoDB physically orders rows by the clustered primary key inside B-tree leaf pages. Random UUIDv4 inserts scatter across the entire tree, forcing page misses from disk, splitting half-full pages, and inflating index size — whereas Snowflake and UUIDv7 append monotonically at the rightmost hot leaf page.',
      },
      {
        question: 'What is the trade-off between UUIDv7 and Snowflake?',
        answer: 'Snowflake saves 8 bytes per row and per secondary-index entry (huge savings at 10B+ rows) and handles 4,096 IDs/ms per worker deterministically. UUIDv7 removes the entire operational burden of assigning unique `worker_id`s and managing coordination services (etcd/ZooKeeper), at the cost of 2× key bytes.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-coordination'],
    hint: 'Separate internal storage PK requirements (compact, B-tree friendly) from external API requirements (non-enumerable).',
    edgeCases: [
      'Snowflake 41-bit timestamp wraps after ~69 years without epoch planning',
      'Two cloned VMs accidentally share the same static `worker_id` config',
      'NTP backward clock jump causes Snowflake duplicate ID risk',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w8-clocks-conflict-resolution',
    week: 8,
    dayIndex: 53,
    slotType: 'weekday',
    title: 'Clocks, vector clocks & conflict resolution (LWW, CRDT)',
    difficulty: 'Medium',
    topic: 'Consistency, Consensus & IDs',
    pattern: 'Logical Clocks + Merge Semantics (LWW / Siblings / CRDT)',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://dataintensive.net/',
    referenceSource: 'DDIA (Kleppmann)',
    prompt: 'Two offline mobile devices concurrently edit (a) a user’s "last seen" timestamp, (b) a shopping cart, and (c) a shared checklist/counter. Design logical clock tracking and conflict resolution for each.',
    functionalRequirements: [
      'Detect genuinely concurrent edits vs causal overwrites without relying on synced phone clocks.',
      'Never silently delete an item a user added to a shopping cart while offline.',
      'Guarantee all replicas converge to the exact same state after reconnecting in any message order.',
    ],
    nonFunctionalRequirements: [
      'Zero central coordination needed while clients are offline.',
      'Keep clock/CRDT metadata bounded so payloads do not grow endlessly.',
      'Preserve clear semantics for deletes (add-wins vs remove-wins).',
    ],
    estimation: 'Vector clock size scales O(writers). If 3 servers update a cart, metadata ≈ 3 × 8B = 24B. If 100K mobile clients write directly to one key, client-indexed vectors explode to MBs — track versions by *server/device-session* or switch to compacted CRDTs.',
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
      'Use **Last-Write-Wins (LWW)** strictly for "last seen" presence where silently discarding one concurrent update is harmless (use server receipt time, not untrusted device clocks).',
      'Use **Vector Clocks / Dotted Version Vectors** on the shopping cart to separate causal overwrites from concurrent conflicts; on conflict, expose siblings and merge by unioning items (keeping tombstones for explicit removals).',
      'Model the shared checklist/counter with **CRDTs**: `OR-Set` (Observed-Remove Set with unique element tags) prevents resurrecting deleted items, and `PN-Counter` sums per-node increments minus decrements.',
      'Use server-side actor IDs (not millions of client IDs) and periodic pruning to keep vector clocks bounded.',
    ],
    deepDives: [
      {
        question: 'Why does Lamport timestamp alone fail to detect concurrent writes?',
        answer: 'Lamport timestamps give a scalar `t`: if `A → B` then `t(A) < t(B)`, **but the converse is false!** Seeing `t(A) = 3` and `t(B) = 5` cannot tell whether B depended on A or happened concurrently. Vector clocks fix this by maintaining one counter per actor.',
      },
      {
        question: 'What is the difference between a G-Set union and an OR-Set CRDT for a shopping cart?',
        answer: 'Naive set union makes removing an item impossible (an older replica missing the delete resurrects the item!). An **OR-Set** attaches a unique tag to every `add(item)` and records removed tags, so deleting an item removes only the tags the user actually saw — preserving concurrent re-adds cleanly.',
      },
    ],
    buildingBlocks: ['bb-nosql-kv', 'bb-coordination'],
    hint: 'Don’t trust device wall clocks — choose LWW, sibling merge, or CRDT based on whether losing an edit is acceptable.',
    edgeCases: [
      'User’s phone clock is set 2 days ahead, causing LWW to ignore all real updates for 48h',
      'Unbounded client-keyed vector clocks bloat document size over months',
      'Tombstone pruning removes a delete marker too soon, resurrecting an item from a returning offline tablet',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w8-unique-id-generator',
    week: 8,
    dayIndex: 54,
    slotType: 'saturday',
    title: 'Design a Unique ID Generator',
    difficulty: 'Medium',
    topic: 'Consistency, Consensus & IDs',
    pattern: 'Snowflake 64-bit Service + ZooKeeper/etcd Worker IDs',
    exerciseType: 'drill',
    timeboxMinutes: 35,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview',
    prompt: 'Design a distributed Unique ID Generator service capable of minting 100,000+ IDs/sec globally across multiple datacenters, returning 64-bit integers sorted roughly by creation time.',
    functionalRequirements: [
      'Generate globally unique 64-bit positive signed integers (`BIGINT`).',
      'Ensure IDs are roughly ordered by creation time (`k-sorted` within milliseconds).',
      'Support stateless gRPC/HTTP ID minting or an embedded client library.',
    ],
    nonFunctionalRequirements: [
      'Sustain >= 100,000 IDs/sec peak (expandable past 1M/s).',
      'P99 generation latency < 1 ms (zero database round-trips per ID).',
      '99.999% availability with zero ID collisions across restarts and NTP drift.',
    ],
    estimation: 'Snowflake capacity: 41-bit ms timestamp (custom epoch) = `2^41 / (1000×86400×365.25)` ≈ **69.7 years**. 10-bit worker/DC ID = `1,024` workers (e.g. 5-bit DC = 32 DCs × 5-bit worker = 32/DC). 12-bit sequence = `4,096` IDs/ms/worker = **4.096M IDs/sec per worker** (32 workers/DC ≈ 131M IDs/sec per DC — well over requirement!).',
    coreEntities: [
      'SnowflakeID (64-bit): [0:1b][timestamp_ms:41b][dc_id:5b][worker_id:5b][seq:12b]',
      'WorkerLease (etcd/ZK): /snowflake/dc-{d}/worker-{w} -> {host, last_ts_persisted, lease_ttl}',
    ],
    apiSketch: `Bit layout:
  [1b sign=0] [41b ms since 2024-01-01] [5b DC] [5b Worker] [12b Seq]

gRPC:  rpc GenerateId(CountReq) returns (IdBatchResp);  // batch=1..1000
Or embedded library inside app pods (0 network RTT) leasing worker_id from etcd on startup.`,
    highLevelDesign: [
      'Adopt the **64-bit Snowflake** bit layout (1 sign · 41 ms timestamp · 5 DC · 5 worker · 12 sequence) using a custom epoch starting at launch year (e.g., 2024-01-01) for ~69 years of headroom.',
      'Assign unique `(dc_id, worker_id)` pairs dynamically at startup using **ephemeral leases in etcd/ZooKeeper** (or StatefulSet ordinals) — never hard-code IDs in duplicated configs.',
      'Generate IDs in-process inside a mutex-protected critical section (or lock-free atomic CAS) with zero runtime network coordination.',
      'Protect against **NTP clock rollbacks**: sync servers with NTP + slew mode (no backward step jumps), track `last_ts` locally, pause briefly for small drifts (< 5 ms), and fail over / raise alert for large jumps.',
      'When all 4,096 sequences exhaust within one millisecond, spin-wait for the next millisecond tick (or offer batched RPCs to smooth bursts).',
    ],
    deepDives: [
      {
        question: 'How do you handle a VM crash and immediate restart before `last_ts` has advanced?',
        answer: 'If worker #7 restarts 100 ms later with a slightly lagging clock, it could re-emit old timestamps. Solutions: (1) assign a *fresh* ephemeral worker ID from a rotating ring / wait briefly on startup past max skew; (2) persist a high-watermark `last_ts` every second and wait until `now > last_ts + margin` before accepting traffic; (3) reserve 1–2 sequence bits as a "restart epoch" or borrow future ms carefully.',
      },
      {
        question: 'What if traffic grows beyond 4,096 IDs/ms on a single node?',
        answer: 'Run multiple worker IDs per busy node, switch timestamp granularity (e.g., allocate 1 fewer DC bit for +1 sequence bit = 8,192/ms), or use **sequence borrowing** from the next millisecond only if bounded and monitored.',
      },
    ],
    buildingBlocks: ['bb-coordination', 'bb-load-balancer', 'bb-api-gateway'],
    hint: 'Always write out the exact bit math (41 + 10 + 12 + 1 = 64) and explain both worker-ID leasing and clock rollback!',
    edgeCases: [
      'NTP steps clock backward by 50 ms mid-traffic causing duplicate ID risk',
      'Kubernetes ephemeral pod autoscaling exhausts 32 worker slots per DC (expand worker bits or deploy dedicated generator pool)',
      'JavaScript JSON clients lose precision on 64-bit ints > `2^53 - 1` (serialize as string!)',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w8-google-docs',
    week: 8,
    dayIndex: 55,
    slotType: 'sunday',
    title: 'Design Google Docs (collaborative editing: OT vs CRDT)',
    difficulty: 'Hard',
    topic: 'Consistency, Consensus & IDs',
    pattern: 'WebSocket Collaboration + OT/CRDT + Snapshot Log',
    exerciseType: 'design',
    timeboxMinutes: 55,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/google-docs',
    referenceSource: 'Hello Interview',
    prompt: 'Design a real-time collaborative document editor (Google Docs / Notion-style) supporting 100+ simultaneous editors per doc, live cursors, offline reconnects, comments, and full version history.',
    functionalRequirements: [
      'Create, share (view/comment/edit ACL), and concurrently edit rich-text documents.',
      'Reflect concurrent character edits and live collaborator cursors in real time (< 200 ms).',
      'Support offline edits that merge cleanly upon reconnect, plus view/restore document history.',
    ],
    nonFunctionalRequirements: [
      'Convergent strong eventual consistency: every collaborator sees identical final text.',
      'P99 edit propagation latency < 200 ms within region across 100M DAU.',
      'Zero lost keystrokes across server crashes or transient WebSocket disconnects.',
    ],
    estimation: '100M DAU × 10% active editors = 10M editing sessions/day. Peak concurrent open docs: ~2M docs (~100K active connections/WS server → ~20–50 WS gateway servers). Edits: 50K ops/sec × 100B = 5 MB/s. Storage: 1B docs × 100 KB avg snapshot+history ≈ 100 TB (Object Storage + compressed DB ops log).',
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
      'Terminate persistent **WebSocket connections** on sticky **Collaboration Gateway** servers routed by `doc_id` (consistent hashing / directory) so all active editors of one document meet the same coordinator in memory.',
      'Use **Operational Transformation (OT)** (central-server model like Google Docs) to order operations monotonically per `doc_id`, transform concurrent edits against missed revisions, and broadcast committed ops with `server_rev` (or **CRDT** like Yjs/Automerge for peer/offline-first apps).',
      'Persist every committed operation durably into an **append-only operation log** (sharded KV/Postgres/Kafka) before ACKing `server_rev`.',
      'Periodically compact every `K` ops (e.g., 100–500 edits) into an immutable **document snapshot** stored in Object Storage (S3) so opening old docs or restoring history is fast (`load snapshot + replay tail ops`).',
      'Keep live **cursor/presence** broadcasts completely ephemeral (in-memory pub/sub / Redis) — throttled and never written to the ops log.',
    ],
    deepDives: [
      {
        question: 'Compare OT vs CRDT explicitly — when would you pick each?',
        answer: 'Classic **OT** transforms positional indices (`insert(pos=5,"x")`) through a single authoritative server per doc: compact payload and tiny storage, easy undo/history, but notoriously tricky to prove correct for decentralized/offline peer merges. **CRDT** (e.g., RGA/Yjs) gives every character a globally unique immutable ID (`(lamport, client_id)`): mathematically guarantees convergence even P2P/offline without a central server, at the cost of higher metadata RAM and tombstones for deleted chars.',
      },
      {
        question: 'How do you handle a document server crash without losing edits or splitting rooms?',
        answer: 'Assign each active `doc_id` via a coordination lease (etcd/Redis) so only one room host sequences ops at a time (fencing token). Flush every committed op durably to the append-only ops store before ACKing clients. On crash, clients auto-reconnect, route to a newly leased host that rebuilds state from latest snapshot + tail ops, and replay un-ACKed local ops idempotently via `client_op_id`.',
      },
      {
        question: 'How do you prevent one hot viral doc (e.g., 10,000 viewers) from melting the collaboration room server?',
        answer: 'Separate **read-only viewers** from active **editors**! Only editors connect to the stateful OT room server; broadcast committed revisions onto a lightweight fan-out pub/sub layer (Redis/edge WS nodes) that scales read-only viewers horizontally to tens of thousands.',
      },
    ],
    buildingBlocks: ['bb-realtime-gateway', 'bb-coordination', 'bb-object-storage', 'bb-nosql-kv', 'bb-sql-db', 'bb-cache-redis', 'bb-load-balancer'],
    hint: 'Route all editors of the same `doc_id` to one authoritative room server, persist ops durably, snapshot periodically, and keep cursors ephemeral.',
    edgeCases: [
      'Client goes offline for 2 hours, edits 500 chars, reconnects while doc moved 1,000 revisions ahead',
      'User’s editor ACL is revoked mid-session (must evict active WebSocket connection promptly)',
      'Duplicate op sent during flaky Wi-Fi reconnect (deduplicate by `client_op_id`)',
    ],
  },
];
