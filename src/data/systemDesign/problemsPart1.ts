import type { DesignProblem } from '../types';

export const SD_PROBLEMS_PART_1: DesignProblem[] = [
  // =========================================================================
  // WEEK 1 — Framework & Back-of-the-Envelope (Days 0..6)
  // =========================================================================
  {
    kind: 'design',
    id: 'sd-w1-url-shortener-reqs',
    week: 1,
    dayIndex: 0,
    slotType: 'weekday',
    title: 'Requirements drill: URL shortener FR/NFR',
    difficulty: 'Easy',
    topic: 'Framework & Estimation',
    pattern: 'Requirements Scoping (FR vs NFR)',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
    referenceSource: 'Hello Interview',
    prompt:
      'You have 5 minutes at the start of an interview to scope a Bitly-style URL shortener. Separate core functional requirements (user-visible features) from non-functional requirements (scale, latency, availability, consistency), and explicitly list out-of-scope features.',
    functionalRequirements: [
      'Users submit a long URL and receive a unique short URL alias (e.g. `sho.rt/aB3x9K2`).',
      'Visiting a short URL redirects the client to the original long URL via HTTP 301 or 302.',
      'Users may optionally supply a custom alias and an expiration timestamp.',
      'Out of scope (for v1): click analytics dashboards, user billing, and link preview scraping.',
    ],
    nonFunctionalRequirements: [
      'Read-heavy workload: ~100:1 read-to-write ratio (~100M new links/month, ~10B redirects/month).',
      'Low redirect latency: p99 < 50 ms at the edge/app tier so links feel instantaneous.',
      'High availability: 99.99% on the redirect path; prioritize availability over strong read consistency (eventual consistency acceptable for edits/analytics).',
      'Short codes must be unique (no collisions), non-guessable if private, and durable for 5+ years.',
    ],
    estimation:
      'Writes: 100M/mo ÷ (2.5 × 10^6 s) ≈ 40 writes/s avg, ~200 writes/s peak (5×). Reads: 10B/mo ÷ (2.5 × 10^6 s) ≈ 4,000 reads/s avg, ~20,000 reads/s peak. Total 5-year links = 100M × 60 = 6B links.',
    coreEntities: [
      'ShortLink (shortCode, longUrl, userId, customAlias, expiresAt, createdAt)',
      'User (userId, email, tier) — optional if anonymous creation is allowed',
    ],
    apiSketch: `// Scope Checklist (not yet full endpoint specs)
// IN SCOPE (FR):
POST /v1/urls            -> create short alias (optional alias, expiresAt)
GET  /{shortCode}        -> 302/301 redirect to longUrl

// NON-FUNCTIONAL TARGETS (NFR):
Read QPS:    4,000 avg / 20,000 peak
Latency:     p99 < 50 ms (redirect)
Availability: 99.99% (reads), 99.9% (writes)
Retention:   5 years (~6B active mappings)`,
    highLevelDesign: [
      'Ask 2–3 clarifying questions first: anonymous vs authenticated, custom aliases, expiration, and analytics scope.',
      'List 3 core FRs from the user perspective and explicitly defer nice-to-haves (analytics, QR codes, spam scanning) as out of scope.',
      'Quantify every NFR with a number: read/write ratio, target p99 latency, availability nines, and CAP trade-off (AP vs CP).',
      'Confirm scope with the interviewer before moving to Core Entities so both sides agree on what Deep Dives will matter.',
    ],
    deepDives: [
      {
        question: 'Why specify 302 Found instead of 301 Moved Permanently in requirements?',
        answer:
          '301 tells browsers and CDNs to cache the redirect permanently, which slashes origin traffic and latency but prevents the server from counting repeat clicks or revoking/updating links later. 302 routes every visit through your server so analytics and expiration enforcement stay accurate. Trade-off: 301 maximizes cache offload and speed; 302 maximizes control and observability. Default to 302 when analytics or mutable targets matter, or make it configurable per link.',
      },
      {
        question: 'How do you decide which NFRs actually drive architecture changes?',
        answer:
          'Only list NFRs that force a design decision. "System should be scalable and secure" is fluff. Saying "20k peak redirect RPS with p99 < 50 ms" directly justifies a Redis cache and read replicas/CDN; saying "no duplicate short codes under concurrent writes" justifies a unique key generator or atomic DB unique constraint; saying "99.99% read availability" justifies multi-AZ redundancy and decoupling async analytics from the redirect path.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-cache-redis', 'bb-sql-db'],
    hint: 'Every NFR should contain a concrete number or a clear trade-off (AP vs CP, latency vs consistency, durability vs cost).',
    edgeCases: [
      'Confusing FRs (what users do) with implementation choices (e.g., writing "use Redis" inside NFRs)',
      'Forgetting to state out-of-scope features and losing 15 minutes on analytics instead of core redirection',
      'Omitting read-to-write ratio, which hides that caching dominates the architecture',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w1-twitter-estimation',
    week: 1,
    dayIndex: 1,
    slotType: 'weekday',
    title: 'Estimation: Twitter-scale QPS & storage',
    difficulty: 'Easy',
    topic: 'Framework & Estimation',
    pattern: 'Back-of-the-Envelope Capacity Math',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://github.com/donnemartin/system-design-primer',
    referenceSource: 'System Design Primer',
    prompt:
      'Estimate average and peak QPS, 5-year storage (text + media), egress bandwidth, and hot-cache RAM for a microblogging platform with 300M monthly active users (MAU), 150M daily active users (DAU), 2 tweets posted/user/day, and 20% of tweets containing media.',
    functionalRequirements: [
      'Compute daily and per-second write QPS (average and peak) for tweet creation.',
      'Compute timeline read QPS assuming each DAU refreshes their home timeline 10 times/day (20 tweets/page).',
      'Estimate 5-year raw storage for text metadata vs images/videos including replication factor.',
      'Estimate daily ingress/egress bandwidth and memory needed to cache 20% of daily reads (80/20 rule).',
    ],
    nonFunctionalRequirements: [
      'Use clean powers-of-10 rounding (1 day ≈ 86,400 s ≈ 10^5 s for fast mental division).',
      'Keep every calculation within one order of magnitude — never waste time multiplying exact decimals.',
      'Account for peak traffic bursts (typically 2×–5× average) when sizing compute and DB pools.',
      'Include replication factor (e.g. 3×) and disk headroom (~30%) when converting raw data to provisioned storage.',
    ],
    estimation:
      'Writes: 150M DAU × 2 = 300M tweets/day ÷ 10^5 s = 3,000 QPS avg (peak 3× ≈ 9,000 QPS). Reads: 150M × 10 = 1.5B timeline loads/day ÷ 10^5 s = 15,000 QPS avg (peak ≈ 45,000 QPS). Text storage: 300M × 500 B (text+meta) = 150 GB/day → 5 yrs ≈ 274 TB (×3 replicas ≈ 822 TB). Media: 300M × 20% × 1 MB avg = 60 TB/day → 5 yrs ≈ 110 PB. Cache (20% of daily tweet objects read): 300M × 0.2 × 500 B ≈ 30 GB (or ~300 GB incl. index/JSON overhead).',
    coreEntities: [
      'Tweet (tweetId, authorId, text, mediaUrls[], createdAt) — ~500 B metadata',
      'MediaBlob (objectKey, mimeType, sizeBytes) — avg ~1 MB compressed image/short video',
    ],
    apiSketch: `// Mental Shortcuts Cheatsheet
1 day         = 86,400 s  ≈ 10^5 s  (error ~15%, conservative for QPS)
1 month       = 2.6M s    ≈ 2.5 × 10^6 s
1 year        = 31.5M s   ≈ 3 × 10^7 s
1M req/day    ≈ 12 QPS    (avg)  |  ~36–60 QPS (peak)
100M req/day  ≈ 1,200 QPS (avg)  |  ~3,600–6,000 QPS (peak)

// Storage Rule
1 KB × 1M = 1 GB  |  1 MB × 1M = 1 TB  |  1 GB × 1M = 1 PB`,
    highLevelDesign: [
      'Anchor on DAU (active daily users), not total registered users or MAU, to avoid 2×–10× overestimation.',
      'Derive Write QPS and Read QPS separately using `events_per_day / 100,000` (round up ~15% for safety margin).',
      'Separate structured row storage (SQL/NoSQL, hundreds of TB) from blob storage (S3/CDN, tens of PB).',
      'Size cache memory using Pareto (80/20): 20% of hot daily records fit comfortably in a small Redis cluster.',
    ],
    deepDives: [
      {
        question: 'Why does separating metadata storage (274 TB) from media storage (110 PB) change the architecture?',
        answer:
          '274 TB of JSON/row metadata fits in a sharded database cluster with predictable SSD IOPS and low-latency indexing. 110 PB of images/videos would be catastrophically expensive and slow inside a relational DB. Separating them routes binary blobs straight to object storage (S3) behind a CDN, leaving the database slim, fast to back up, and easy to shard. Ratio: media dominates bytes by ~400×.',
      },
      {
        question: 'When should you skip back-of-the-envelope math vs do it in depth?',
        answer:
          'Keep estimation to 2–3 minutes during the Requirements phase unless the prompt is bottleneck-sensitive (like storage sizing, fan-out write amplification, or cache sizing). Doing precision arithmetic on "5-year metadata" adds little signal compared to proving whether a single Postgres node works (100 QPS, 50 GB) vs requiring sharding and CDN offload (50k QPS, 100 PB).',
      },
    ],
    buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-object-storage', 'bb-cdn'],
    hint: 'Divide daily counts by 10^5 (86,400 rounded up), then multiply by 3× for peak QPS and 3× for storage replication.',
    edgeCases: [
      'Using 10^5 vs 86,400 without remembering 1M/day ≈ 12 QPS (slightly higher than 10 QPS)',
      'Forgetting object overhead (indexes, UTF-8 multibyte, JSON keys) which inflates a 140-byte tweet to ~500 B–1 KB on disk',
      'Assuming video averages 1 MB when raw uploads can be 50–500 MB before transcoding',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w1-latency-numbers',
    week: 1,
    dayIndex: 2,
    slotType: 'weekday',
    title: 'Latency numbers & single-server capacity',
    difficulty: 'Easy',
    topic: 'Framework & Estimation',
    pattern: 'Hardware Latency Hierarchy',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://gist.github.com/jboner/2841832',
    referenceSource: 'Latency Numbers Every Programmer Should Know',
    prompt:
      'Compare the latency cost of reading 1 MB sequentially from RAM, NVMe SSD, intra-DC network, and spinning disk (HDD), plus a cross-continent round trip. Use those numbers to judge how much a single modern server (16 vCPU, 64 GB RAM, NVMe) can handle before you even consider sharding.',
    functionalRequirements: [
      'Order key latencies from fastest to slowest: L1/L2 cache, RAM, SSD random read, same-DC RTT, HDD seek, cross-region RTT.',
      'Calculate the latency of a web request making 1 Redis lookup + 3 sequential DB queries vs 3 parallel DB queries.',
      'Estimate single-server throughput ceilings for stateless API handling, Redis ops/s, and Postgres OLTP queries/s.',
    ],
    nonFunctionalRequirements: [
      'Distinguish latency (time per request) from throughput (requests per second via concurrency).',
      'Remember that network round-trips dominate intra-DC microservice fan-out chains (N+1 queries).',
      'Prefer vertical scaling and caching on one strong node before paying the operational tax of distributed sharding.',
    ],
    estimation:
      'RAM read (1 MB seq): ~0.1–0.25 ms. SSD read (4 KB random): ~0.05–0.15 ms; 1 MB seq: ~0.5–1 ms. Same-DC RTT: ~0.5 ms. HDD seek: ~5–10 ms; 1 MB seq: ~20 ms. Cross-region (US East ↔ EU): ~70–150 ms. Single server ceiling: Nginx/Go API ≈ 50k–100k RPS; Redis (single core) ≈ 100k ops/s; Postgres OLTP (NVMe, indexed) ≈ 5k–15k reads/s, 2k–5k writes/s.',
    coreEntities: [
      'MemoryTier (L1/L2/RAM) — nanoseconds to microseconds',
      'StorageTier (NVMe SSD / HDD) — microseconds to milliseconds',
      'NetworkTier (same-DC / cross-AZ / cross-region) — 0.5 ms to 150 ms',
    ],
    apiSketch: `// Latency Budget Example (p99 target: 100 ms)
TLS + DNS (cached/keep-alive):   ~2 ms (same region) / ~150 ms (cold cross-region)
API Gateway + Auth JWT check:    ~1 ms (CPU verify, no DB hop)
Redis cache hit (intra-DC):      ~0.5 - 1 ms
Postgres indexed SELECT (NVMe):  ~1 - 5 ms
10 sequential DB queries (N+1!): ~30 - 50 ms  <-- latency killer!
10 parallel DB queries (async):  ~5 - 8 ms    (bounded by slowest)
HDD random seek × 5:             ~40 - 50 ms  (100x slower than RAM!)`,
    highLevelDesign: [
      'Memorize order-of-magnitude anchors (human scale: 1 ns = 1 second → RAM is ~2 min, SSD is ~2 days, cross-continent RTT is ~5 years).',
      'Identify the dominant bottleneck in any request path: usually cross-region RTT, unindexed disk scans, or sequential N+1 RPCs.',
      'Check single-node limits before adding complexity: 64 GB RAM holds ~60M 1 KB hot records; one NVMe Postgres node serves most startups to millions of users.',
      'Design latency budgets top-down: allocate ms across edge, auth, cache, DB, and serialization.',
    ],
    deepDives: [
      {
        question: 'Why does a sequential N+1 query pattern ruin p99 latency even when every query takes only 2 ms?',
        answer:
          '20 sequential indexed queries take 20 × 2 ms = 40 ms minimum just waiting on round trips, plus tail-latency amplification: if each query has p99 = 5 ms, chaining 20 sequentially pushes overall latency past 60–100 ms. Batching into one `WHERE id IN (...)` query or running independent calls in parallel with bounded concurrency cuts latency back to ~3–6 ms and saves DB connection slots.',
      },
      {
        question: 'If Redis is ~100k ops/s on one thread, why can network bandwidth still saturate first?',
        answer:
          '100k ops/s of 100-byte values is only 10 MB/s (80 Mbps). But 100k ops/s of 100 KB blobs is 10 GB/s (80 Gbps), saturating a 10 Gbps or 25 Gbps NIC far before CPU hits 100%. Always check BOTH ops/s and `ops/s × payload_size` against NIC throughput (10 Gbps ≈ 1.25 GB/s max).',
      },
    ],
    buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-load-balancer'],
    hint: 'RAM is ~100× faster than random SSD and ~100,000× faster than HDD seek; intra-DC RTT (~0.5 ms) is ~200× faster than cross-continent RTT (~100 ms).',
    edgeCases: [
      'Confusing sequential HDD bandwidth (~150 MB/s) with random seek IOPS (~100–200 IOPS)',
      'Ignoring NIC saturation when estimating high-QPS endpoints with large JSON payloads (>50 KB)',
      'Optimizing CPU microseconds while overlooking a 150 ms cross-region database round trip',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w1-url-shortener-api',
    week: 1,
    dayIndex: 3,
    slotType: 'weekday',
    title: 'Core entities & API for a URL shortener',
    difficulty: 'Easy',
    topic: 'Framework & Estimation',
    pattern: 'Entity Modeling & Contract-First API',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://docs.cloud.google.com/apis/design',
    referenceSource: 'Google Cloud API Design Guide',
    prompt:
      'Design the minimal core entities and HTTP API contract for the URL shortener scoped on Day 0. Include creation (with optional custom alias and expiry), redirection, deletion, request/response schemas, and exact HTTP status codes.',
    functionalRequirements: [
      'Create a short URL from a validated long URL, optionally specifying `customAlias` and `expiresAt`.',
      'Resolve `/{shortCode}` with the right redirect status code and `Location` header.',
      'Retrieve link metadata (for owners) and delete/disable a short link.',
      'Return clear, machine-readable errors for invalid URLs, duplicate custom aliases, and expired/missing links.',
    ],
    nonFunctionalRequirements: [
      'Consistent RESTful naming, strict input validation (reject `javascript:` or internal SSRF targets).',
      'Idempotent safe deletion and rate-limited creation endpoint to curb spam/abuse.',
      'API contract decoupled from storage internals so we can swap SQL/NoSQL without breaking clients.',
      'Minimal payload size on hot redirect path (`302` with `Location`, empty body).',
    ],
    estimation:
      'Short code length: Base62 alphabet (`[0-9a-zA-Z]`, 62 chars). 6 chars = 62^6 ≈ 56.8B codes; 7 chars = 62^7 ≈ 3.52T codes (enough for >900 years at 100M links/mo). Average POST payload ≈ 250 B; redirect response ≈ 180 B headers.',
    coreEntities: [
      'ShortLink { shortCode: PK, longUrl: string, userId?: string, expiresAt?: timestamp, isCustom: bool, createdAt: timestamp, deletedAt?: timestamp }',
      'User { userId: PK, apiKeyHash: string, tier: enum, createdAt: timestamp }',
    ],
    apiSketch: `// 1. Create short link (authenticated or rate-limited anon)
POST /v1/urls
Req:  { "longUrl": "https://example.com/a/b", "customAlias": "my-sale", "expiresAt": "2028-01-01T00:00:00Z" }
Res:  201 Created
      { "shortCode": "my-sale", "shortUrl": "https://sho.rt/my-sale", "expiresAt": "2028-01-01T00:00:00Z" }
Err:  400 Bad Request (invalid URL) | 409 Conflict (alias taken) | 429 Too Many Requests

// 2. Redirect (hot path)
GET /{shortCode}
Res:  302 Found  |  Location: https://example.com/a/b
Err:  404 Not Found (unknown) | 410 Gone (expired or deleted)

// 3. Delete link
DELETE /v1/urls/{shortCode}
Auth: Bearer <token> (must own link)
Res:  204 No Content | 403 Forbidden | 404 Not Found`,
    highLevelDesign: [
      'List only the nouns that directly back FRs — do not pollute Core Entities with caches, LBs, or queues.',
      'Mark primary key (`shortCode`) and optional/nullable fields clearly so schema constraints reflect requirements.',
      'Pick exact HTTP verbs and status codes (`201`, `302`, `400`, `404`, `409`, `410`, `429`) instead of returning `200 { error }`.',
      'Guard public POST endpoints against malformed URLs, reserved paths (`/v1`, `/health`), and open-redirect abuse.',
    ],
    deepDives: [
      {
        question: 'Should `shortCode` be case-sensitive? What happens if you make it case-insensitive?',
        answer:
          'Base62 (`0-9a-zA-Z`) is case-sensitive and gives 62^7 ≈ 3.52T codes in 7 characters. Case-insensitive Base36 (`0-9a-z`) drops capacity to 36^7 ≈ 78B codes (45× smaller), forcing 8 chars to stay comfortable (2.8T). Trade-off: Base62 saves 1 byte and yields shorter links, while Base36 prevents human typo confusion when links are read aloud or printed. Most modern shorteners use case-sensitive Base62.',
      },
      {
        question: 'How do you prevent a custom alias from colliding with API routes or reserved words?',
        answer:
          'Validate custom aliases against a strict regex (`^[a-zA-Z0-9_-]{4,32}$`), maintain a denylist of reserved prefixes (`api`, `v1`, `admin`, `health`, `static`), or serve API routes on a separate subdomain (`api.sho.rt` vs `sho.rt/{code}`). Separate subdomains cleanly eliminate namespace collisions forever and let CDN rules tune redirect caching independently.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-sql-db'],
    hint: 'Separate `api.sho.rt/v1/urls` from `sho.rt/{shortCode}` if you want zero route collision risk and clean CDN rules.',
    edgeCases: [
      'Returning 200 OK instead of 301/302 redirect on `GET /{shortCode}`',
      'Forgetting 409 Conflict for duplicate `customAlias` and 410 Gone for expired links',
      'Allowing unsafe URL schemes (`javascript:`, `data:`) or self-referential redirect loops (`sho.rt/a -> sho.rt/a`)',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w1-availability-math',
    week: 1,
    dayIndex: 4,
    slotType: 'weekday',
    title: 'Availability math: nines, SLA/SLO/SLI',
    difficulty: 'Medium',
    topic: 'Framework & Estimation',
    pattern: 'Reliability Math & Error Budgets',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://sre.google/sre-book/service-level-objectives/',
    referenceSource: 'Google SRE Book — SLOs',
    prompt:
      'Compute monthly and yearly downtime budgets for 99%, 99.9%, 99.95%, 99.99%, and 99.999%. Then compute combined availability for a serial dependency chain of three 99.9% services vs two parallel redundant 99.9% services, and define an SLI, SLO, SLA, and Error Budget for a checkout API.',
    functionalRequirements: [
      'Convert "nines" targets into concrete allowable downtime per day, month (30 days), and year (365 days).',
      'Calculate composite availability for serial chains (`A × B × C`) and parallel failovers (`1 - (1-A)(1-B)`).',
      'Distinguish SLI (measured ratio), SLO (internal target), Error Budget (`1 - SLO`), and SLA (external contract).',
    ],
    nonFunctionalRequirements: [
      'Never promise 100% availability — marginal cost grows exponentially per extra nine.',
      'Keep internal SLOs stricter than external SLAs so teams react before contract penalties trigger.',
      'Measure SLIs from the user/edge perspective (good requests / total valid requests), not just server CPU.',
    ],
    estimation:
      '99% = 3.65 d/yr (7.2 h/mo). 99.9% = 8.76 h/yr (43.8 min/mo). 99.95% = 4.38 h/yr (21.9 min/mo). 99.99% = 52.6 min/yr (4.38 min/mo). 99.999% = 5.26 min/yr (26.3 s/mo). Serial (3 × 99.9%): 0.999^3 ≈ 99.7% (2.16 h/mo down!). Parallel (2 × 99.9%): 1 - 0.001^2 = 99.9999% theoretical (ignores shared failure domains!).',
    coreEntities: [
      'SLI: fraction of valid HTTP requests returning non-5xx within 300 ms over a 30-day rolling window',
      'SLO: SLI >= 99.9% (allows 0.1% error budget ≈ 43 min/mo)',
      'SLA: contract >= 99.5% with service credits if breached',
    ],
    apiSketch: `// Serial vs Parallel Availability Rules
Serial (AND — all must succeed):
  A_total = A_1 × A_2 × A_3
  Example: Auth(99.9%) -> Order(99.9%) -> DB(99.9%)
  Result : 0.999^3 = 0.997003 (~99.7%, >3x downtime!)

Parallel (OR — independent failover):
  A_total = 1 - (1 - A_1) × (1 - A_2)
  Example: Active-Active LB in Zone A (99.9%) & Zone B (99.9%)
  Result : 1 - (0.001)^2 = 0.999999 (if truly independent!)

Error Budget:
  Budget = (1 - SLO) × Total_Requests
  At 99.9% SLO and 10M req/mo -> 10,000 failed req allowed`,
    highLevelDesign: [
      'Define user-centric SLIs (availability ratio + latency percentile) at the load balancer / synthetic probe boundary.',
      'Set SLO based on business need (internal tool: 99.5%, SaaS API: 99.9%, payments core: 99.99%), NOT vanity nines.',
      'Expose the Error Budget to balance velocity vs reliability: ship fast while budget remains; freeze releases to fix reliability when exhausted.',
      'Eliminate serial single points of failure on the critical path; use async queues or graceful fallbacks for non-critical dependencies.',
    ],
    deepDives: [
      {
        question: 'Why does parallel math `1 - 0.001^2 = 99.9999%` lie in real-world distributed systems?',
        answer:
          'That formula assumes failure events are statistically independent. In reality, correlated failures dominate: a bad config push, a DNS outage, a schema migration, a shared control-plane bug, or a single region power event knocks out both replicas simultaneously. Real-world redundancy across AZs typically buys ~1 extra nine (99.9% → 99.99%), not 3 nines.',
      },
      {
        question: 'How does moving a dependency from synchronous to asynchronous improve availability?',
        answer:
          'Suppose Checkout synchronously calls EmailService (99.9%) and FraudLog (99.9%). Combined with Payment (99.9%), availability drops to 99.7%. By pushing Email/FraudLog events to a durable queue (like SQS/Kafka) instead of blocking the response, Checkout only depends synchronously on Payment (99.9%), cutting customer-facing failures by 3× while retrying downstream work later.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-message-queue', 'bb-coordination'],
    hint: 'Serial dependencies multiply (`0.999^k`, getting worse); independent parallel failover multiplies failure rates (`1 - 0.001^k`, getting better).',
    edgeCases: [
      'Confusing SLO (internal target) with SLA (legal contract with financial penalties)',
      'Setting the exact same target for SLA and SLO, leaving zero buffer to react before breaching contracts',
      'Counting client 4xx errors against server availability SLI, masking real 5xx incidents',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w1-pastebin-walkthrough',
    week: 1,
    dayIndex: 5,
    slotType: 'saturday',
    title: 'Timed framework walkthrough: Pastebin',
    difficulty: 'Medium',
    topic: 'Framework & Estimation',
    pattern: 'Hello Interview Delivery Framework',
    exerciseType: 'drill',
    timeboxMinutes: 35,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview',
    prompt:
      'Run the full 5-step Hello Interview Delivery Framework on Pastebin under a 35-minute timer: Requirements (5m) → Core Entities (2m) → API (5m) → High-Level Design (13m) → Deep Dives (10m). Users upload text snippets (up to 10 MB) and share a short read-only link with optional expiration.',
    functionalRequirements: [
      'Users paste text (up to 10 MB) and receive a unique short URL.',
      'Anyone with the URL can view the raw or syntax-highlighted paste until it expires.',
      'Users may optionally set an expiration TTL (10 min, 1 day, 1 year, or never) and a custom slug.',
      'Expired pastes return 410 Gone/404 and are eventually purged from storage.',
    ],
    nonFunctionalRequirements: [
      'Read-heavy: ~10:1 read-to-write ratio (1M new pastes/day, 10M reads/day).',
      'Low read latency: p99 < 100 ms for small text pastes (<100 KB).',
      'High availability (99.9%) for reads; eventual consistency acceptable for analytics/deletion cleanup.',
      'Durability: accepted pastes must not be lost (99.999%+); max paste size enforced at 10 MB.',
    ],
    estimation:
      'Writes: 1M/day ÷ 10^5 ≈ 10 writes/s avg (~50 peak). Reads: 10M/day ÷ 10^5 ≈ 100 reads/s avg (~500 peak). Avg paste size ≈ 10 KB (long tail up to 10 MB). Daily storage: 1M × 10 KB = 10 GB/day → 5 yrs ≈ 18.25 TB (×3 replicas ≈ 55 TB). Metadata (200 B/row): 1M × 365 × 5 = 1.825B rows × 200 B ≈ 365 GB — fits easily on one sharded SQL DB!',
    coreEntities: [
      'PasteMetadata (pasteKey: PK, objectUrl, sizeBytes, contentType, expiresAt, createdAt, userId?)',
      'PasteContent (binary/text blob stored in Object Storage, keyed by pasteKey)',
    ],
    apiSketch: `POST /v1/pastes
Req: { "content": "print('hi')", "syntax": "python", "ttlSeconds": 86400, "customKey": null }
Res: 201 Created { "pasteKey": "k9Lp2Qx", "url": "https://paste.dev/k9Lp2Qx", "expiresAt": "..." }

GET /v1/pastes/{pasteKey}
Res: 200 OK { "content": "...", "syntax": "python", "createdAt": "...", "expiresAt": "..." }
Err: 404 Not Found | 410 Gone (expired)

GET /raw/{pasteKey}
Res: 200 OK (Content-Type: text/plain; charset=utf-8; X-Content-Type-Options: nosniff)`,
    highLevelDesign: [
      'Client sends POST/GET through an API Gateway / Load Balancer with per-IP rate limiting and 10 MB body limit.',
      'Write path: Paste Service validates payload, gets a unique Base62 key, uploads the text blob to Object Storage (S3), and commits metadata (key, s3Path, expiresAt) to the Metadata DB.',
      'Read path: Paste Service checks Redis cache (hot pastes), falls back to Metadata DB for `expiresAt` check and `s3Path`, fetches blob from S3 (or serves CDN signed URL for large pastes), and populates cache.',
      'Cleanup worker: periodic job scans expired keys via an index on `expiresAt` (or S3 lifecycle rules) to delete stale metadata and blobs asynchronously.',
    ],
    deepDives: [
      {
        question: 'Why store paste bodies in Object Storage (S3) instead of a TEXT column in Postgres?',
        answer:
          'Metadata rows are tiny (~200 B), totaling ~365 GB over 5 years — fast to index, cache, and back up in Postgres. Paste bodies can reach 10 MB and total 18+ TB raw. Storing multi-MB blobs in Postgres bloats buffer caches, slows backups/vacuums, and hurts OLTP IOPS. Trade-off: adding S3 adds one extra network hop on cache miss (~10–20 ms), which we hide with Redis/CDN for popular pastes.',
      },
      {
        question: 'How do you handle partial failures when writing to both S3 and Postgres?',
        answer:
          'Write to S3 FIRST, then insert metadata into Postgres. If S3 fails, nothing is committed in DB and the client retries cleanly. If Postgres fails after S3 succeeds, the client gets an error and an orphan blob sits in S3 (invisible to users, swept later by an S3 lifecycle/GC job comparing metadata). Reversing the order risks "dangling metadata" pointing to a nonexistent blob, which causes 500s on user reads.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-api-gateway', 'bb-sql-db', 'bb-object-storage', 'bb-cache-redis', 'bb-cdn'],
    hint: 'Timebox strictly: stop refining Requirements at minute 5, keep Entities tiny, and spend the last 10 minutes on blob vs metadata split and orphan cleanup.',
    edgeCases: [
      'Serving raw user HTML/JS with `text/html`, creating a stored XSS vulnerability (always use `text/plain` + `nosniff` or sandboxed domain)',
      'Deleting expired rows with one giant `DELETE` statement that locks the table instead of batched async cleanup',
      'Missing uniqueness enforcement if two concurrent writers request the same custom key',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w1-url-shortener-design',
    week: 1,
    dayIndex: 6,
    slotType: 'sunday',
    title: 'Design a URL Shortener (Bitly)',
    difficulty: 'Medium',
    topic: 'Framework & Estimation',
    pattern: 'Base62 + Key Generation / Counter Range',
    exerciseType: 'design',
    timeboxMinutes: 50,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
    referenceSource: 'Hello Interview',
    prompt:
      'Design a production-grade URL shortener (Bitly) supporting 100M new short URLs/month and 10B redirects/month. Cover collision-free key generation, caching, custom aliases, expiration, redirect semantics, and asynchronous click counting.',
    functionalRequirements: [
      'Generate a unique short URL (`https://sho.rt/{code}`) from any valid long URL.',
      'Redirect visitors from `/{code}` to the original URL with low latency.',
      'Support optional custom alias (unique) and optional expiration TTL.',
      'Track aggregate click counts asynchronously without slowing down the redirect path.',
    ],
    nonFunctionalRequirements: [
      '100:1 read-to-write ratio: ~40 writes/s avg (200 peak), ~4,000 reads/s avg (20,000 peak).',
      'Redirect latency p99 < 50 ms globally (target < 10 ms on cache hit).',
      'High availability (99.99% reads); short codes guaranteed unique and durable for 5+ years.',
      'Unpredictable/non-sequential codes desirable so competitors cannot enumerate creation volume.',
    ],
    estimation:
      '5-year links = 100M × 60 = 6B links. Row size ≈ 500 B (code + longUrl + userId + timestamps) → 6B × 500 B = 3 TB raw (×3 replicas ≈ 9 TB). Cache (20% of daily redirects ≈ 66M distinct codes/day × 500 B ≈ 33 GB RAM — fits in 1–2 Redis shards with replication). Base62 7-char space = 62^7 ≈ 3.52 trillion codes (>500× our 5-year need).',
    coreEntities: [
      'ShortLink (shortCode: PK, longUrl, userId?, expiresAt?, createdAt, clickCount?)',
      'KeyRange (rangeId: PK, startId, endId, assignedWorkerId, allocatedAt) — for distributed counter leasing',
    ],
    apiSketch: `// Create short URL
POST /v1/urls
Headers: Authorization: Bearer <jwt> (optional), Idempotency-Key: <uuid>
Body: { "longUrl": "https://docs.example.com/guide", "customAlias": "guide27", "expiresAt": "2028-06-01T00:00:00Z" }
201 Created -> { "shortCode": "guide27", "shortUrl": "https://sho.rt/guide27" }

// Redirect (CDN/Edge or L7 LB -> Redirect Service)
GET /{shortCode}
302 Found
Location: https://docs.example.com/guide
Cache-Control: private, max-age=0, no-store   // or public, max-age=300 if analytics tolerance allows

// Async click event (emitted to queue/stream after redirect)
{ "shortCode": "guide27", "ts": 1790000000, "country": "VN", "referrer": "x.com" }`,
    highLevelDesign: [
      'Clients hit DNS → CDN/L7 Load Balancer → stateless Write Service (POST) and Read/Redirect Service (GET), scaled independently.',
      'Write path: allocate a unique 64-bit integer from a ZooKeeper/etcd-coordinated counter range (e.g., 1M IDs leased in memory per app node), obfuscate via Feistel cipher or Hashids to prevent sequential guessing, Base62-encode to 7 chars, and persist in the DB.',
      'Read path: check in-memory/Redis cache (`code -> {longUrl, expiresAt}`). On miss, query sharded DB (or read replica) by `shortCode`, validate expiration, populate Redis with TTL, and return `302 Found`.',
      'Negative caching: cache unknown/deleted codes briefly (e.g. `NULL` sentinel with 60s TTL) so bot scans for nonexistent codes do not hammer the DB.',
      'Analytics path: push click events asynchronously to a Message Queue / Event Stream; stream consumer batches counters every few seconds into an analytics DB so redirects never wait on click writes.',
    ],
    deepDives: [
      {
        question: 'Compare three key-generation strategies: Hash+Truncate (MD5/SHA256), Central DB Auto-Increment, and Range-Leased Counter + Base62.',
        answer:
          'Hash+Truncate (first 7 chars of MD5/Base62) is stateless and unpredictable, but birthday collisions force a DB existence check and retry loop (plus same URL hashes identically unless salted). Central DB Auto-Increment guarantees uniqueness, but becomes a single write bottleneck and exposes business volume via sequential IDs (`a`, `b`, `c`). Range-Leased Counter (via ZooKeeper/etcd/Postgres sequence blocks of 1M IDs) gives zero DB round-trips per write, zero collisions, horizontal write scaling, and when paired with a reversible permutation (Feistel/bit-shuffle) produces non-guessable 7-char codes. Trade-off: small gap of unused IDs if a server crashes — completely harmless.',
      },
      {
        question: 'How do you protect against viral hot keys and cache stampedes (e.g. a celebrity link getting 50k RPS)?',
        answer:
          'First, size Redis cluster replication with read replicas or local in-process LRU cache (e.g. 60s TTL inside Redirect Service) to absorb 50k RPS locally without touching Redis at all. Second, use singleflight / request coalescing on cache miss so only 1 request hits the DB per cold key while concurrent waiters reuse the result. Third, for 301/immutable links, allow CDN edge caching (`s-maxage=3600`) so traffic never leaves the PoP.',
      },
      {
        question: 'How do custom aliases coexist cleanly with generated Base62 codes?',
        answer:
          'Use a dedicated `customAlias` write path guarded by a `UNIQUE` index on `shortCode` (DB enforces atomicity against race conditions, returning `409 Conflict` if taken). Either enforce a reserved length rule (e.g. generated codes are always 7 chars, custom aliases >= 8 or contain `-`) OR simply let the unique constraint protect both namespaces — checking uniqueness only on custom aliases keeps generated writes wait-free.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-cdn', 'bb-cache-redis', 'bb-sql-db', 'bb-coordination', 'bb-event-stream'],
    hint: 'Separate the read-heavy redirect path from writes and analytics. Lease counter blocks in memory so writes require zero coordination per request.',
    edgeCases: [
      'Two concurrent requests claim the same custom alias (must rely on DB UNIQUE constraint, not read-then-write)',
      'Bot scanning random 7-char codes causing 100% cache misses and DB overload (solve with Bloom filter or short negative-cache TTL)',
      'Range-leasing coordinator goes down briefly (app servers keep serving from their already-leased in-memory block until exhausted)',
    ],
  },

  // =========================================================================
  // WEEK 2 — Networking & API Design (Days 7..13)
  // =========================================================================
  {
    kind: 'design',
    id: 'sd-w2-request-lifecycle',
    week: 2,
    dayIndex: 7,
    slotType: 'weekday',
    title: 'Request lifecycle: DNS→TCP→TLS→HTTP',
    difficulty: 'Easy',
    topic: 'Networking & API Design',
    pattern: 'Layered Network Request Path',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
    referenceSource: 'MDN Web Docs — HTTP',
    prompt:
      'Trace what happens from the moment a user presses Enter on `https://api.example.com/v1/feed` until the JSON renders. Quantify round-trip times (RTTs) for cold DNS+TCP+TLS 1.3+HTTP/2 vs warm keep-alive connections, and explain where HTTP/3 (QUIC) eliminates head-of-line blocking.',
    functionalRequirements: [
      'Walk step-by-step through Browser cache → DNS resolution → TCP 3-way handshake → TLS 1.3 handshake → HTTP request/response.',
      'Calculate RTT overhead for a cold HTTPS connection vs a reused HTTP/2 or HTTP/3 connection.',
      'Explain where DNS caching, CDN Anycast, TLS termination, and connection pooling cut latency.',
    ],
    nonFunctionalRequirements: [
      'Cold connection setup adds 2–3+ RTTs before the first byte of application data travels.',
      'With TLS 1.3 + TCP Fast Open or keep-alive, steady-state API latency approaches 1 RTT + server processing.',
      'Long DNS TTL speeds lookups but slows emergency IP failover (typically 60–300 s for APIs).',
    ],
    estimation:
      'Assume single RTT = 40 ms (client ↔ nearby edge). DNS cold lookup (uncached recursive): ~20–100 ms. TCP handshake (SYN, SYN-ACK, ACK): 1 RTT (40 ms). TLS 1.3 handshake: 1 RTT (40 ms; vs TLS 1.2 = 2 RTT / 80 ms). HTTP GET: 1 RTT (40 ms). Cold total ≈ 140–220 ms. Warm keep-alive total ≈ 40 ms + server time (5 ms) = ~45 ms!',
    coreEntities: [
      'DNS Record (A / AAAA / CNAME) with TTL governing cache freshness',
      'TCP Socket / TLS Session (resumption ticket, cipher suite, SNI, ALPN)',
      'HTTP Stream (multiplexed over HTTP/2 TCP or HTTP/3 QUIC/UDP)',
    ],
    apiSketch: `// Cold HTTPS Connect (TLS 1.3 over TCP) — RTT Timeline
t=0   : DNS lookup -> api.example.com -> 203.0.113.10 (cached? 0 ms; cold? 20-100 ms)
t=1RTT: TCP SYN -> SYN-ACK -> ACK (connection established)
t=2RTT: TLS 1.3 ClientHello (+key_share) -> ServerHello + Cert + Finished (encrypted!)
t=3RTT: HTTP/2 GET /v1/feed -> 200 OK (response bytes arrive)

// HTTP/1.1 vs HTTP/2 vs HTTP/3
HTTP/1.1: 1 req/conn (browsers open ~6 parallel TCP conns), text headers, HOL blocking
HTTP/2  : multiplexed streams on 1 TCP conn, HPACK header compression, STILL TCP HOL blocking
HTTP/3  : QUIC over UDP, TLS 1.3 built-in (1-RTT/0-RTT), NO cross-stream HOL blocking`,
    highLevelDesign: [
      'Browser checks local/OS DNS cache, then asks ISP/recursive resolver (Root → TLD → Authoritative nameserver) respecting TTL.',
      'TCP 3-way handshake establishes reliable ordered byte delivery; TLS 1.3 negotiates encryption in 1 RTT (0-RTT with session resumption).',
      'Request reaches CDN/Edge (often via Anycast IP) which terminates TLS close to the user, reducing handshake RTT from 150 ms to ~15 ms.',
      'Edge forwards over a warm pooled backend connection (HTTP/2 or internal mTLS) to the API gateway/load balancer and app servers.',
    ],
    deepDives: [
      {
        question: 'Why does HTTP/2 still suffer from Head-of-Line (HOL) blocking while HTTP/3 fixes it?',
        answer:
          'HTTP/2 solves application-level HOL blocking by multiplexing many logical streams over one TCP connection. However, TCP guarantees strict in-order byte delivery across the whole socket. If a single packet from Stream A is dropped on lossy mobile Wi-Fi, the OS kernel stalls ALL streams (B, C, D) until A is retransmitted. HTTP/3 replaces TCP with QUIC over UDP, making each stream independently ordered so packet loss only pauses the affected stream.',
      },
      {
        question: 'What is the trade-off between long vs short DNS TTLs?',
        answer:
          'Long TTLs (1–24 hours) lower DNS query load and avoid DNS lookup latency for repeat clients. Short TTLs (30–60 s) let operators reroute traffic quickly during a regional outage or migration. Trade-off: many APIs use short TTL (60 s) at the DNS layer while relying on Anycast/L4 BGP failover for instant (<5 s) recovery.',
      },
    ],
    buildingBlocks: ['bb-cdn', 'bb-load-balancer', 'bb-api-gateway'],
    hint: 'Count RTTs from the user to the TLS terminator: moving TLS termination to a nearby CDN edge cuts handshake latency dramatically.',
    edgeCases: [
      'Client/ISP DNS resolvers ignoring very short TTLs (<30 s), delaying DNS-based failover',
      'Internal microservices opening a brand-new TCP+TLS connection per request instead of reusing connection pools',
      'Corporate firewalls blocking UDP/443, forcing HTTP/3 clients to silently fall back to HTTP/2 over TCP',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w2-rest-modeling',
    week: 2,
    dayIndex: 8,
    slotType: 'weekday',
    title: 'REST resource modeling & status codes',
    difficulty: 'Easy',
    topic: 'Networking & API Design',
    pattern: 'Resource-Oriented REST Design',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://docs.cloud.google.com/apis/design',
    referenceSource: 'Google Cloud API Design Guide',
    prompt:
      'Design clean, resource-oriented REST endpoints for an e-commerce Order & Refund service (creating orders, listing a user’s orders, fetching one order, canceling an order, issuing a refund). Assign proper HTTP methods, idempotency expectations, versioning, and precise status codes.',
    functionalRequirements: [
      'Model plural nouns (`/orders`, `/refunds`) rather than RPC verbs (`/createOrder`, `/getOrderById`).',
      'Map safe/idempotent semantics accurately across `GET`, `POST`, `PUT`, `PATCH`, and `DELETE`.',
      'Return consistent error envelopes (`code`, `message`, `requestId`, `details`) with exact 4xx/5xx status codes.',
    ],
    nonFunctionalRequirements: [
      'Backward-compatible API versioning strategy (e.g., `/v1/` URI prefix or additive schema evolution).',
      'Consistent JSON naming convention (`camelCase` or `snake_case`, ISO-8601 UTC timestamps, integer minor units for money like `amountCents`).',
      'Clear separation between client mistakes (`4xx`, do not retry unchanged) and transient server errors (`5xx`, safe to retry with backoff).',
    ],
    estimation:
      'Typical JSON REST response ≈ 1–5 KB (compressed gzip/br ≈ 0.3–1.2 KB). At 10k RPS, egress ≈ 12 MB/s (~100 Mbps) compressed — well within a single L7 proxy tier.',
    coreEntities: [
      'Order (orderId, userId, status: PENDING|PAID|CANCELLED, totalCents, currency, items[], createdAt)',
      'Refund (refundId, orderId, amountCents, status: REQUESTED|SUCCEEDED|FAILED, reason)',
    ],
    apiSketch: `// Collection & Resource CRUD
POST   /v1/orders                  -> 201 Created (+ Location: /v1/orders/{id})
GET    /v1/orders?status=PAID      -> 200 OK ({ data: [...], nextCursor: "..." })
GET    /v1/orders/{orderId}        -> 200 OK | 404 Not Found | 403 Forbidden
PATCH  /v1/orders/{orderId}        -> 200 OK (partial update, e.g. shippingAddress)

// State transition custom actions (Google AIP-136 style)
POST   /v1/orders/{orderId}:cancel -> 200 OK | 409 Conflict (already shipped)
POST   /v1/orders/{orderId}/refunds -> 202 Accepted (async processing) | 422 Unprocessable Entity

// Standard Error Envelope
{ "error": { "code": "ORDER_ALREADY_SHIPPED", "message": "...", "requestId": "req_9f2a" } }`,
    highLevelDesign: [
      'Identify core nouns and relationships: keep nesting shallow (max 1–2 levels, e.g. `/orders/{id}/refunds`).',
      'Pick exact HTTP verbs: `GET` (safe+idempotent), `PUT`/`DELETE` (idempotent), `POST` (non-idempotent unless guarded by Idempotency-Key).',
      'Use custom action suffixes (`:cancel`) or sub-resources (`/refunds`) when domain transitions do not fit naive CRUD.',
      'Return `202 Accepted` + status polling URL for slow async workflows (like bank refunds) instead of holding sockets open.',
    ],
    deepDives: [
      {
        question: 'When should you return `409 Conflict` vs `422 Unprocessable Entity` vs `400 Bad Request`?',
        answer:
          '`400 Bad Request` means malformed syntax or missing required fields (`totalCents: "abc"`). `422 Unprocessable Entity` means syntactically valid JSON that violates a domain validation rule (`amountCents <= 0` or negative quantity). `409 Conflict` means the request clashes with current server state (e.g., canceling an already-shipped order or duplicate `Idempotency-Key` with a different body). Returning accurate codes tells clients whether to fix input, refresh state, or abort.',
      },
      {
        question: 'Why avoid floating-point numbers for currency in JSON APIs?',
        answer:
          'IEEE-754 floats cannot represent values like `0.1` or `0.2` exactly (`0.1 + 0.2 = 0.30000000000000004`), causing subtle rounding drift in totals and refunds. Always transmit money as integer minor units (`"amountCents": 1999`) paired with an explicit ISO-4217 currency code (`"currency": "USD"`).',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-sql-db'],
    hint: 'Keep URL paths noun-based, nest at most two levels, and use `202 Accepted` for slow async side effects like refunds.',
    edgeCases: [
      'Using `GET` for state-changing actions (prefetchers or crawlers will trigger mutations)',
      'Returning `200 OK` with `{ "ok": false }`, which breaks HTTP metrics, retries, caches, and API gateways',
      'Exposing sequential DB integer IDs (`GET /orders/42`) allowing attackers to scrape competitor order volume or hit IDOR bugs',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w2-pagination-idempotency',
    week: 2,
    dayIndex: 9,
    slotType: 'weekday',
    title: 'Pagination (offset vs cursor) & idempotency keys',
    difficulty: 'Medium',
    topic: 'Networking & API Design',
    pattern: 'Keyset Pagination + Idempotency Keys',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://stripe.com/blog/idempotency',
    referenceSource: 'Stripe Engineering Blog',
    prompt:
      'Compare offset pagination (`LIMIT/OFFSET`) vs cursor/keyset pagination (`WHERE (created_at, id) < (?, ?)`) on a 10M-row activity feed. Then design Stripe-style `Idempotency-Key` handling so retrying `POST /v1/payments` after a network timeout never double-charges a user.',
    functionalRequirements: [
      'Paginate chronologically backward across 10M feed events without skipping or duplicating items under live inserts.',
      'Accept an `Idempotency-Key` header (UUID) on mutating `POST` requests.',
      'Replay the exact original HTTP response on duplicate keys and reject mismatched request bodies.',
    ],
    nonFunctionalRequirements: [
      'Page fetch latency must stay O(limit) even at page 10,000 — never scan discarded rows.',
      'Idempotency check + side effect must execute atomically with concurrent duplicate retries.',
      'Retain idempotency records for a bounded TTL (e.g., 24 hours) to keep storage cost bounded.',
    ],
    estimation:
      'Offset on page 5,000 (`OFFSET 100000 LIMIT 20`) scans & discards 100,000 rows (~50–200 ms+). Cursor (`WHERE (created_at, id) < cursor LIMIT 20`) seeks straight into a composite B-tree index in ~1 ms! Idempotency table: 1M writes/day × 24h TTL × 1 KB saved response = ~1 GB active data.',
    coreEntities: [
      'FeedEvent (id, userId, createdAt, payload) with composite index `(user_id, created_at DESC, id DESC)`',
      'IdempotencyRecord (key: PK, userId, requestHash, state: IN_PROGRESS|COMPLETED, statusCode, responseBody, expiresAt)',
    ],
    apiSketch: `// Cursor Pagination (opaque base64 token encoding last (created_at, id))
GET /v1/events?limit=20&cursor=eyJ0cyI6IjIwMjctMDEtMDFUMDA6MDAiLCJpZCI6OTg3Nn0=
SQL:
  SELECT * FROM events
  WHERE user_id = $1 AND (created_at, id) < ($2, $3)
  ORDER BY created_at DESC, id DESC
  LIMIT 21;  -- fetch limit+1 to compute hasMore accurately

// Stripe-style Idempotency Key Flow
POST /v1/payments
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
1. INSERT INTO idempotency_keys (key, user_id, req_hash, state) VALUES (..., 'IN_PROGRESS') ON CONFLICT DO NOTHING;
2. If already IN_PROGRESS -> return 409 Conflict (retry shortly)
3. If COMPLETED & req_hash matches -> replay saved (status_code, response_body)
4. If COMPLETED & req_hash differs -> return 422 Unprocessable Entity (key reused with different payload!)`,
    highLevelDesign: [
      'Replace `OFFSET` with a composite tie-breaker cursor `(sort_col, unique_id)` encoded as an opaque base64 string so clients cannot depend on internal schema.',
      'Fetch `limit + 1` rows instead of running an expensive `SELECT COUNT(*)` to compute `hasMore`.',
      'Client generates the `Idempotency-Key` UUID ONCE per logical action (before the retry loop) and reuses it across retries.',
      'Server stores `(key, req_hash, response)` in the same ACID DB transaction as the mutation (or coordinates locking around external payment gateway calls).',
    ],
    deepDives: [
      {
        question: 'Why must a cursor include a unique tie-breaker like `id` alongside `created_at`?',
        answer:
          'Multiple events often share the exact same millisecond timestamp. Filtering strictly with `created_at < last_ts` silently drops every remaining event from that same millisecond; using `<=` duplicates events on the next page. A composite tuple `(created_at, id) < (last_ts, last_id)` defines a strict total order with zero gaps or duplicates — and maps directly to a composite B-tree index scan.',
      },
      {
        question: 'What happens if the same `Idempotency-Key` is reused after a 5xx server failure?',
        answer:
          'Distinguish pre-execution/transient failures (connection refused, DB timeout before commit) from committed results. As Stripe notes in its idempotency model, once execution commits a deterministic 2xx/4xx result (or a recorded recovery point), replay the saved response. If a crash leaves a key stuck in `IN_PROGRESS`, use a lease timeout or atomic DB rollback so retries never wedge forever.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-api-gateway', 'bb-cache-redis'],
    hint: 'Use `(created_at, id)` tuples for gap-free cursor pagination, and generate `Idempotency-Key` once per user click — never inside the retry loop.',
    edgeCases: [
      'Generating a fresh UUID inside the retry loop, which completely defeats idempotency protection',
      'Skipping items during offset pagination when a new row is inserted while the user reads page 1',
      'Scoping idempotency keys globally instead of per `(user_id, key)`, allowing one tenant to collide with or leak another tenant’s response',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w2-rest-grpc-graphql',
    week: 2,
    dayIndex: 10,
    slotType: 'weekday',
    title: 'REST vs gRPC vs GraphQL',
    difficulty: 'Medium',
    topic: 'Networking & API Design',
    pattern: 'Protocol Selection Trade-offs',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://grpc.io/docs/what-is-grpc/introduction/',
    referenceSource: 'gRPC Official Docs',
    prompt:
      'For three distinct API boundaries inside a ride-sharing platform — (1) public partner REST API, (2) mobile app home screen aggregating driver/trip/promo data, and (3) internal low-latency Dispatch ↔ Pricing microservice RPC — choose between REST, GraphQL, and gRPC and justify each trade-off.',
    functionalRequirements: [
      'Compare payload format, transport protocol, caching, schema evolution, and browser support for REST, gRPC, and GraphQL.',
      'Assign the best-fit protocol to external partners, mobile BFF (Backend-for-Frontend), and internal service-to-service mesh.',
      'Identify operational risks of each choice (e.g., GraphQL N+1 queries, gRPC load balancing on HTTP/2).',
    ],
    nonFunctionalRequirements: [
      'Minimize mobile round-trips and payload bloat over slow 3G/4G cellular links.',
      'Keep internal microservice latency low (<5 ms serialization + transport overhead) with strict typed contracts.',
      'Maximize HTTP/CDN cacheability and developer familiarity on public third-party APIs.',
    ],
    estimation:
      'JSON vs Protobuf: a typical Dispatch quote object is ~480 B in JSON (~220 B gzipped) vs ~75 B in binary Protobuf (6× smaller, ~5–10× faster CPU parse). At 50k internal RPC/s, Protobuf saves ~20 MB/s raw bandwidth and significant GC/CPU overhead.',
    coreEntities: [
      'External Partner API -> REST + OpenAPI + HTTP/JSON',
      'Mobile BFF Aggregation -> GraphQL (single query over multiple services)',
      'Internal Microservice Mesh -> gRPC + Protobuf over HTTP/2',
    ],
    apiSketch: `// 1. gRPC (.proto contract — internal Dispatch <-> Pricing)
service PricingService {
  rpc GetFareEstimate (FareRequest) returns (FareResponse);
  rpc StreamSurgeZones (Region) returns (stream SurgeUpdate);
}

// 2. GraphQL (mobile client fetching exact fields in 1 round-trip)
query HomeScreen($tripId: ID!) {
  trip(id: $tripId) { status etaMinutes driver { name rating } }
  activePromo { code discountCents }
}

// 3. REST (public partner API — CDN cacheable, universal tooling)
GET /v1/partners/trips/trp_123  -> 200 OK (ETag, Cache-Control)`,
    highLevelDesign: [
      'Use REST for public APIs: universal curl/browser support, effortless HTTP/CDN caching, simple rate limiting, and OpenAPI docs.',
      'Use GraphQL (or a tailored BFF) for diverse UI clients needing flexible aggregation without over-fetching or waterfall calls.',
      'Use gRPC for internal microservice-to-microservice calls and streaming: compact binary Protobuf, strict codegen schemas, HTTP/2 multiplexing.',
      'Place an API Gateway / BFF at the edge to translate external REST/GraphQL calls into internal gRPC RPCs.',
    ],
    deepDives: [
      {
        question: 'Why does naive L4 load balancing break gRPC scaling?',
        answer:
          'gRPC multiplexes thousands of RPCs over a single persistent HTTP/2 TCP connection. An L4 load balancer sees only one TCP connection and pins ALL RPC traffic to whichever backend pod opened it first — even when you autoscale from 2 pods to 20! Fix: use L7 gRPC-aware load balancing (Envoy/ALB) that balances per RPC request, or client-side load balancing with periodic connection cycling.',
      },
      {
        question: 'What are the biggest production pitfalls when adopting GraphQL?',
        answer:
          'Three classic traps: (1) N+1 resolver queries hitting the DB per nested item (solve with DataLoader batching), (2) unbounded query depth/complexity allowing malicious clients to trigger giant joins (solve with persisted queries, depth limits, and cost budgets), and (3) losing out-of-the-box HTTP GET/CDN caching because queries travel as `POST /graphql`.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-load-balancer', 'bb-cdn'],
    hint: 'REST for public & cached, GraphQL for flexible multi-source UI reads, gRPC for high-throughput internal RPC & bi-directional streaming.',
    edgeCases: [
      'Using gRPC directly from browsers without gRPC-Web proxy (standard browsers cannot expose raw HTTP/2 trailers)',
      'Leaving GraphQL introspection and unlimited nesting open in production (trivial DoS vector)',
      'Using breaking Protobuf field number changes instead of appending new tags and marking old fields `reserved`',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w2-realtime-transport',
    week: 2,
    dayIndex: 11,
    slotType: 'weekday',
    title: 'Real-time transport: polling vs long polling vs SSE vs WebSockets',
    difficulty: 'Medium',
    topic: 'Networking & API Design',
    pattern: 'Push Transport Selection',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events',
    referenceSource: 'MDN — Server-Sent Events',
    prompt:
      'Compare Short Polling, Long Polling, Server-Sent Events (SSE), and WebSockets across directionality, protocol, firewall friendliness, reconnection, and server memory cost. Pick the right transport for: (a) batch export job status, (b) live stock ticker / LLM token stream, and (c) 1-on-1 chat with typing indicators.',
    functionalRequirements: [
      'Contrast all four real-time patterns across latency, overhead, duplex directionality, and horizontal scaling.',
      'Select the simplest transport that satisfies each use case without over-engineering stateful WebSockets.',
      'Describe reconnection semantics (`Last-Event-ID` for SSE, heartbeat/ping + exponential backoff for WebSockets).',
    ],
    nonFunctionalRequirements: [
      'Avoid unnecessary idle polling traffic that wastes DB read capacity and mobile battery.',
      'Support stateless L7 proxies/CDNs cleanly wherever one-way streaming suffices.',
      'Plan connection state management (sticky sessions or pub/sub routing) whenever scaling WebSockets past 1 server.',
    ],
    estimation:
      'Short polling (1M users polling every 2 s): 500,000 req/s even when nothing changed! Assuming ~1 KB headers, ~500 MB/s pure waste. Persistent SSE/WS: 1M idle connections × ~4–10 KB kernel+app buffer ≈ 4–10 GB RAM across ~20–50 servers (20k–50k conns/node) with near-zero idle CPU.',
    coreEntities: [
      'Short Polling: timer-driven HTTP GET (simple, stateless, wasteful)',
      'Long Polling: held HTTP GET returning on event or timeout (better latency, high churn)',
      'SSE: persistent HTTP response `text/event-stream` (1-way server->client, auto-reconnect)',
      'WebSocket: upgraded full-duplex TCP socket (2-way binary/text, lowest framing overhead)',
    ],
    apiSketch: `// Server-Sent Events (SSE) — ideal for live feeds, scores, LLM token streams
GET /v1/streams/prices?symbols=BTC,ETH
Accept: text/event-stream
Last-Event-ID: 1042

HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache

id: 1043
event: price
data: {"symbol":"BTC","usd":98420}

// WebSocket Upgrade — ideal for chat, multiplayer games, collaborative cursors
GET /v1/ws HTTP/1.1
Upgrade: websocket
Connection: Upgrade`,
    highLevelDesign: [
      'Use Short Polling when updates are infrequent (>30 s) or temporary (export job status check for 2 minutes).',
      'Use SSE when data flows strictly Server → Client (live comments, notifications, stock tickers, LLM streaming): plain HTTP, auto-reconnects, `Last-Event-ID` catch-up.',
      'Use WebSockets only when you need low-latency bidirectional messaging (chat, games, live collaboration) or binary framing.',
      'Keep Long Polling as a fallback for restricted proxies that block WebSocket upgrades or SSE buffering.',
    ],
    deepDives: [
      {
        question: 'Why does SSE often beat WebSockets for read-only live updates like Facebook Live Comments or LLM streaming?',
        answer:
          'SSE runs over standard HTTP/2 (multiplexed cleanly alongside normal API calls without burning an extra TCP connection per tab), works seamlessly through corporate proxies/CDNs, supports built-in browser auto-reconnect with `Last-Event-ID`, and uses standard HTTP auth headers. WebSockets require custom upgrade handling, ping/pong keep-alives, manual reconnect logic, and custom auth flows. Only pay WebSocket complexity when clients must stream high-frequency messages upstream too.',
      },
      {
        question: 'How do you handle the "disconnect storm" when a WebSocket/SSE gateway server restarts?',
        answer:
          'If 50,000 clients disconnect simultaneously and reconnect immediately, the retry wave can knock over healthy nodes (thundering herd). Clients must apply exponential backoff with randomized jitter (e.g., `1s + rand(0..5s)`), and servers should send a graceful close/drain signal in staggered batches during deploys.',
      },
    ],
    buildingBlocks: ['bb-realtime-gateway', 'bb-load-balancer', 'bb-event-stream'],
    hint: 'Always climb the complexity ladder from bottom up: Short Polling → SSE → WebSockets. Do not use WebSockets for one-way feeds unless you need binary or extreme duplex frequency.',
    edgeCases: [
      'Reverse proxies (Nginx/ALB) buffering SSE chunks unless `X-Accel-Buffering: no` / flush is configured',
      'Losing messages during brief disconnects when SSE omits `id:` / `Last-Event-ID` replay window',
      'Hitting OS file-descriptor (`ulimit -n`) or ephemeral port limits before CPU maxes out on stateful gateways',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w2-pastebin-api-ratelimit',
    week: 2,
    dayIndex: 12,
    slotType: 'saturday',
    title: 'API design + rate-limit headers for Pastebin',
    difficulty: 'Medium',
    topic: 'Networking & API Design',
    pattern: 'Hardened REST API + Quota Headers',
    exerciseType: 'drill',
    timeboxMinutes: 35,
    referenceUrl: 'https://stripe.com/blog/rate-limiters',
    referenceSource: 'Stripe Engineering Blog',
    prompt:
      'Take the Pastebin API from Week 1 and make it production-ready: full endpoint contract (create, read, raw, delete, update TTL), pagination for "my pastes", idempotency for writes, cursor tokens, standardized error responses, and HTTP rate-limit headers (`429 Too Many Requests`).',
    functionalRequirements: [
      'CRUD endpoints for Pastes plus `GET /v1/users/me/pastes` with cursor pagination.',
      'Enforce per-tier rate limits (e.g., anonymous: 10 writes/min, free user: 60 writes/min, pro: 600 writes/min) and payload size limits (10 MB).',
      'Return clear `RateLimit-*` / `Retry-After` headers on both allowed and throttled (`429`) responses.',
      'Support safe retries on paste creation via `Idempotency-Key`.',
    ],
    nonFunctionalRequirements: [
      'Rate-limit decisions execute in < 2 ms at the API Gateway using Redis atomic Lua script or in-memory local counter.',
      'Fail-open vs fail-closed policy defined explicitly (e.g., read path fails open if Redis blips; write path falls back to local per-node limiter).',
      'Protect raw paste endpoint from XSS and MIME-sniffing attacks.',
    ],
    estimation:
      'Anonymous traffic: 10k active IPs/min × 100 B Redis key = ~1 MB memory. Gateway check: 500 peak RPS → trivial (<1% of one Redis node). Large pastes: 10 MB cap enforced at L7 proxy (`client_max_body_size`) before buffering in app memory.',
    coreEntities: [
      'Paste (pasteKey, ownerId?, title, syntax, sizeBytes, visibility: PUBLIC|UNLISTED, expiresAt, createdAt)',
      'RateLimitBucket (tier, key: ip|userId, remaining, resetAt)',
    ],
    apiSketch: `// Rate-limited Create
POST /v1/pastes
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
-> 429 Too Many Requests
Retry-After: 18
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1790000060
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Write quota exceeded. Retry after 18 seconds.",
    "requestId": "req_8c11"
  }
}

// List My Pastes (cursor paginated)
GET /v1/users/me/pastes?limit=20&cursor=eyJ0cyI6...
-> 200 OK { "data": [...], "nextCursor": "eyJ0cyI6...", "hasMore": true }

// Safe Raw Download
GET /raw/{pasteKey}
-> 200 OK
Content-Type: text/plain; charset=utf-8
X-Content-Type-Options: nosniff
Content-Security-Policy: sandbox`,
    highLevelDesign: [
      'Terminate TLS and reject oversized bodies (>10 MB) and malformed headers at the API Gateway before reaching app servers.',
      'Apply tiered rate limits keyed by `userId` (authenticated) or IP/subnet (anonymous) with separate read vs write quotas.',
      'Include standard rate-limit headers (`X-RateLimit-Limit`, `Remaining`, `Reset`, `Retry-After`) so well-behaved SDKs back off smoothly.',
      'Use `ETag` + `If-None-Match` on immutable paste reads so repeat fetches return `304 Not Modified` with zero body bytes.',
    ],
    deepDives: [
      {
        question: 'Why key anonymous rate limits carefully when users sit behind corporate NAT or IPv6 subnets?',
        answer:
          'Keying purely by IPv4 penalizes an entire university or office sharing one NAT address. Keying purely by full 128-bit IPv6 allows an attacker to rotate through trillions of addresses inside one `/64` block trivially. Best practice: key authenticated users by `userId`/API key, key anonymous IPv4 by IP with a slightly looser burst limit, and key IPv6 by `/64` prefix (plus optional bot/CAPTCHA challenge on spikes).',
      },
      {
        question: 'Should the gateway fail-open or fail-closed if the Redis rate-limiter cluster goes down?',
        answer:
          'Fail-open for normal read traffic (letting users read pastes rather than triggering a 100% outage due to an auxiliary counter). For expensive write paths (paste creation / S3 uploads), use a local in-memory per-gateway fallback token bucket so a single Redis blip neither kills legitimate writes nor leaves S3 completely unprotected from abuse.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-cache-redis', 'bb-sql-db', 'bb-object-storage'],
    hint: 'Separate read and write quotas, return `Retry-After` on 429s, and enforce payload limits and `nosniff` headers right at the edge.',
    edgeCases: [
      'Trusting raw client-supplied `X-Forwarded-For` header without stripping spoofed upstream values at the edge LB',
      'Counting `GET /raw` cache hits against the same strict bucket as `POST /v1/pastes`',
      'Omitting `Idempotency-Key` scoping by `ownerId`, allowing unintended collisions between users',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w2-fb-live-comments',
    week: 2,
    dayIndex: 13,
    slotType: 'sunday',
    title: 'Design Facebook Live Comments',
    difficulty: 'Medium',
    topic: 'Networking & API Design',
    pattern: 'SSE Fan-Out + Hierarchical Pub/Sub',
    exerciseType: 'design',
    timeboxMinutes: 50,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview',
    prompt:
      'Design a live comments system for live-streaming videos (like Facebook Live / YouTube Live). Millions of concurrent viewers watch a popular broadcast and see comments appear within ~2 seconds while scrolling back through history.',
    functionalRequirements: [
      'Viewers can post a text comment on an active live video stream.',
      'Viewers watching that live video receive new comments in near real-time (1–2 s).',
      'Late joiners or scrolling users can paginate backward through historical comments (cursor-based).',
      'Support thousands of concurrent live streams, including mega-streams with 1M+ viewers.',
    ],
    nonFunctionalRequirements: [
      'End-to-end comment delivery latency < 2 s (no need for <50 ms gaming latency).',
      'Massive read fan-out asymmetry: 1 comment posted → delivered to up to 1M+ viewers watching the same video.',
      'High availability (99.9%+): dropping an occasional comment on a viral flood is acceptable; crashing the video stream is NOT.',
      'Chronological ordering per video (approximate time order acceptable under extreme spikes).',
    ],
    estimation:
      'Peak mega-stream: 1M concurrent viewers watching 1 video. Suppose 0.1% comment/sec = 1,000 comments/s written to that single video! Fan-out = 1,000 comments/s × 1M viewers = 1 BILLION comment deliveries/s if pushed unbatched! Batching into 1 SSE frame/s containing 10–50 top/recent comments cuts frames to 1M/s across gateway servers (1M conns ÷ 25k conns/node ≈ 40–50 edge gateway nodes).',
    coreEntities: [
      'LiveVideo (videoId, creatorId, status: LIVE|ENDED, startedAt)',
      'Comment (commentId, videoId, authorId, text, createdAt)',
    ],
    apiSketch: `// 1. Post a comment (standard REST POST)
POST /v1/videos/{videoId}/comments
Headers: Authorization: Bearer <jwt>, Idempotency-Key: <uuid>
Body: { "text": "Great demo!" }
201 Created -> { "commentId": "cmt_9182", "createdAt": "..." }

// 2. Subscribe to live comments (SSE — 1-way Server -> Client)
GET /v1/videos/{videoId}/comments/stream
Accept: text/event-stream
Last-Event-ID: cmt_9180
-> event: comment_batch
-> data: [{"commentId":"cmt_9181",...},{"commentId":"cmt_9182",...}]

// 3. History / Scroll-back pagination
GET /v1/videos/{videoId}/comments?limit=25&cursor=<opaque_ts_id>
200 OK -> { "data": [...], "nextCursor": "..." }`,
    highLevelDesign: [
      'Split write path (POST REST) from read-push path (SSE stream) and history path (paginated GET). WebSockets are unnecessary because comments are posted rarely relative to continuous read streaming.',
      'Write path: Comment Service validates, rate-limits per user/video, writes comment to sharded DB (partitioned by `videoId`, sorted by `commentId`/`createdAt`), and publishes event to a partitioned Pub/Sub / Event Stream keyed by `videoId`.',
      'Realtime Gateway Pool: thousands of viewers open persistent SSE connections to edge Realtime Gateways (20k–50k conns/node). Each gateway maintains an in-memory map `videoId -> Set<ClientStream>`.',
      'Fan-out optimization: instead of every gateway subscribing directly to millions of individual streams or a central Redis pub/sub node, introduce an intermediate Regional Dispatcher / Aggregator layer (tree fan-out) OR have gateways batch comments every 500–1,000 ms per `videoId`.',
      'Degrade gracefully on mega-streams: sample/throttle display rate (e.g., max 10–20 comments/sec rendered per client) so UIs remain readable and bandwidth stays bounded.',
    ],
    deepDives: [
      {
        question: 'Why choose SSE over WebSockets and Short Polling for Live Comments?',
        answer:
          'Short polling at 1M viewers × 0.5 req/s = 500k HTTP req/s even for quiet streams, with constant header overhead. WebSockets work, but add stateful upgrade complexity, ping/pong framing, and non-trivial auth when clients mostly just READ. Because posting a comment happens infrequently (~1 per few minutes per user) and viewing is strictly 1-way Server → Client, pairing standard REST `POST` with `SSE` delivers HTTP/2 multiplexing, proxy friendliness, and built-in `Last-Event-ID` reconnect.',
      },
      {
        question: 'A single mega-stream has 1M viewers and 1,000 comments/s. How do you stop one hot `videoId` from melting Redis Pub/Sub or your database?',
        answer:
          'First, on the write side, batch comment DB inserts or shard hot partitions using composite key `(videoId, shardBucket)` (e.g., random `0..9` bucket for hot streams, merged on read). Second, on the push side, NEVER send 1,000 individual pub/sub frames/sec to 1M sockets: aggregate and sample comments inside a per-video Dispatcher into 1-second micro-batches (`max 20 comments/batch`). Third, use a 2-tier fan-out tree (Kafka partition → ~10 Regional Dispatchers → ~50 Edge SSE Gateways) so upstream sends only 10 copies, not 1M copies.',
      },
      {
        question: 'How do late joiners and reconnecting clients stay consistent without missing comments?',
        answer:
          'Each SSE frame carries a monotonic cursor/timestamp `id:`. On reconnect, the browser automatically sends `Last-Event-ID`; the gateway checks a tiny in-memory ring buffer (last ~60 s of comments per active video) and replays missed events instantly, falling back to the DB history endpoint only if the gap exceeds 60 s.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-api-gateway', 'bb-realtime-gateway', 'bb-event-stream', 'bb-wide-column', 'bb-cache-redis'],
    hint: 'Choose REST POST + SSE for asymmetric 1-way live comments, then solve the mega-stream fan-out with batching + regional dispatcher tree.',
    edgeCases: [
      'Unthrottled UI rendering 1,000 DOM nodes/sec crashing mobile browsers during viral streams',
      'One hot `videoId` saturating a single DB partition key (mitigate with write bucketing + async batching)',
      'Reverse proxy buffering SSE responses so comments arrive in awkward 30-second bursts instead of every 1 second',
    ],
  },

  // =========================================================================
  // WEEK 3 — Databases & Data Modeling (Days 14..20)
  // =========================================================================
  {
    kind: 'design',
    id: 'sd-w3-sql-vs-nosql',
    week: 3,
    dayIndex: 14,
    slotType: 'weekday',
    title: 'SQL vs NoSQL selection',
    difficulty: 'Easy',
    topic: 'Databases & Data Modeling',
    pattern: 'Storage Engine Selection Matrix',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://dataintensive.net/',
    referenceSource: 'Designing Data-Intensive Applications (DDIA)',
    prompt:
      'Choose the right primary database family (Relational SQL, Document, Key-Value, Wide-Column, Graph, or Search Index) for six workloads: (1) bank ledger transfers, (2) shopping cart sessions, (3) IoT time-series sensor writes, (4) product catalog with varying attributes, (5) full-text product search, and (6) social friend-of-friend recommendations.',
    functionalRequirements: [
      'Match each workload to the storage family that fits its dominant query/access pattern, consistency requirement, and scale.',
      'Default to Relational SQL (Postgres/MySQL) unless a concrete requirement forces a specialized store.',
      'Explain why polyglot persistence combines stores rather than forcing one DB to do everything.',
    ],
    nonFunctionalRequirements: [
      'Strong ACID transactions mandatory for financial ledgers and inventory updates.',
      'High write throughput & predictable partition-key reads favor Wide-Column / LSM engines.',
      'Avoid prematurely picking NoSQL for "scale" when a single well-indexed SQL instance handles 5k+ QPS.',
    ],
    estimation:
      'Rule-of-thumb sweet spots: Postgres single node ≈ <5 TB & <10k OLTP QPS (or more with replicas). Wide-column (Cassandra/ScyllaDB) ≈ tens of thousands to millions writes/s horizontally. Redis KV ≈ 100k+ ops/s sub-ms. Elasticsearch ≈ full-text inverted index across billions of docs.',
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
      'Start with access patterns and consistency guarantees — NOT database hype.',
      'Ask: Do I need multi-row ACID transactions or complex ad-hoc joins? → Start with SQL.',
      'Ask: Do I have extreme write throughput (>50k/s) or multi-TB simple key lookups with known access patterns? → Consider KV / Wide-Column.',
      'Keep one primary "system of record" and sync derived stores (Search Index, Analytics, Cache) asynchronously via CDC/queues.',
    ],
    deepDives: [
      {
        question: 'When is PostgreSQL with `JSONB` a better choice than MongoDB?',
        answer:
          'When 80% of your data is relational (users, orders, payments requiring foreign keys and ACID transactions) and only 20% has variable attributes (e.g., product specs or webhook metadata). Postgres `JSONB` with GIN indexes supports fast querying on flexible fields without introducing a second database to operate, back up, and keep consistent. Pick MongoDB/DynamoDB when horizontal sharding across hundreds of TB or independent document scaling is the primary driver.',
      },
      {
        question: 'Why shouldn’t you use Elasticsearch/OpenSearch as your primary source-of-truth database?',
        answer:
          'Search engines prioritize fast inverted-index reads and near-real-time refresh (~1 s visibility delay) over strict ACID durability and update isolation. Treat Elasticsearch as a rebuildable secondary index fed from Postgres/Kafka — if an index corrupts or mappings need changing, replay from the source of truth.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-nosql-kv', 'bb-wide-column', 'bb-search-index'],
    hint: 'Default to SQL first. Only reach for KV, Wide-Column, or Search when concrete write scale, flexible docs, or inverted-index queries demand it.',
    edgeCases: [
      'Picking NoSQL for a financial/booking app and accidentally reinventing fragile distributed locks and joins in app code',
      'Using `LIKE "%keyword%"` full-table scans on SQL instead of adding a search index',
      'Writing dual updates to Postgres + Elasticsearch directly in app code without CDC/outbox, causing permanent drift',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w3-instagram-schema',
    week: 3,
    dayIndex: 15,
    slotType: 'weekday',
    title: 'Schema design: Instagram users/posts/follows',
    difficulty: 'Easy',
    topic: 'Databases & Data Modeling',
    pattern: 'Normalized Relational Schema + Denormalized Counters',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://www.postgresql.org/docs/current/indexes.html',
    referenceSource: 'PostgreSQL Official Docs',
    prompt:
      'Design a normalized relational schema (tables, PKs, FKs, composite indexes) for Instagram’s core features: users, photo posts (multi-image carousel), follow relationships, likes, and comments. Show where controlled denormalization (`like_count`, `follower_count`) pays off.',
    functionalRequirements: [
      'Support user profiles with fast lookup by `username` and `user_id`.',
      'Support multi-photo posts ordered by carousel position, fetched chronologically per user.',
      'Support follow/unfollow graph queries: "who do I follow?" AND "who follows me?" quickly.',
      'Support likes (at most one like per user per post) and paginated comments per post.',
    ],
    nonFunctionalRequirements: [
      'Zero duplicate likes or duplicate follow edges enforced by database primary/unique constraints.',
      'Profile view latency < 20 ms without running `COUNT(*)` over millions of follower rows.',
      'Use 64-bit Snowflake/BIGINT IDs (time-sortable) instead of random UUIDv4 to preserve B-tree insert locality.',
    ],
    estimation:
      '500M users, 50B posts, ~200B follow edges (~24 B/row indexed ≈ 4.8 TB + indexes). A celebrity with 100M followers makes `SELECT COUNT(*) FROM follows WHERE followee_id = ?` take seconds without a denormalized counter column!',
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
      'Normalize entities cleanly first so updates (e.g., changing a username or avatar) happen in exactly one row.',
      'Use composite primary keys `(follower_id, followee_id)` and `(post_id, user_id)` to both guarantee uniqueness and index the forward lookup.',
      'Add secondary covering/reverse index `(followee_id, follower_id)` to support bidirectional graph lookups efficiently.',
      'Denormalize hot aggregate counts (`like_count`, `follower_count`) onto parent rows and update asynchronously/in batches for celebrity hotspots.',
    ],
    deepDives: [
      {
        question: 'Why avoid random UUIDv4 as a PostgreSQL/MySQL clustered primary key on high-insert tables?',
        answer:
          'Random UUIDv4 keys insert into arbitrary leaf pages across the entire B-tree, causing massive page splits, cache thrashing, and write amplification (MySQL InnoDB suffers dramatically because secondary indexes also store the PK). Time-ordered 64-bit Snowflake IDs (or UUIDv7) append mostly at the rightmost leaf page, keeping working-set index pages hot in RAM while staying globally unique.',
      },
      {
        question: 'How do you handle `like_count` updates when a celebrity post gets 10,000 likes/sec?',
        answer:
          'A single `UPDATE posts SET like_count = like_count + 1 WHERE id = ?` serializes every concurrent transaction on one row lock — throughput collapses to a few hundred/sec. Fix: write raw `(post_id, user_id)` likes to sharded storage/queue, aggregate deltas in Redis or a stream processor, and flush `like_count = like_count + delta` to the `posts` row every 1–5 seconds.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-object-storage', 'bb-cache-redis'],
    hint: 'Always match composite indexes to BOTH query directions (e.g. `follows` needs both `(follower_id, followee_id)` and `(followee_id, follower_id)`).',
    edgeCases: [
      'Storing raw image binaries in the `posts` table instead of URLs pointing to Object Storage',
      'Forgetting reverse index on `follows`, causing full-table scans when loading a user’s followers list',
      'Running live `COUNT(*)` queries on celebrity profiles instead of reading denormalized counters',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w3-indexes-btree-lsm',
    week: 3,
    dayIndex: 16,
    slotType: 'weekday',
    title: 'Indexes: B-tree vs LSM, composite indexes',
    difficulty: 'Medium',
    topic: 'Databases & Data Modeling',
    pattern: 'Storage Engine & Index Access Path',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://use-the-index-luke.com/',
    referenceSource: 'Use The Index, Luke',
    prompt:
      'Compare how B-Trees (Postgres/MySQL InnoDB) and LSM-Trees (RocksDB/Cassandra/ScyllaDB) handle writes, reads, range scans, and space amplification. Then design the optimal composite index column order for: `SELECT id, status FROM orders WHERE user_id = ? AND status = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 20`.',
    functionalRequirements: [
      'Trace a write and a point-read path in both a B-Tree (in-place page update) and an LSM-Tree (MemTable + WAL + SSTable compaction).',
      'Apply the Equality-Sort-Range (ESR) / Leftmost Prefix rule to order columns in a composite index.',
      'Explain covering indexes (index-only scans) and when extra indexes hurt write throughput.',
    ],
    nonFunctionalRequirements: [
      'Minimize disk seeks and page reads for OLTP read-heavy vs append-heavy write workloads.',
      'Account for LSM compaction I/O spikes and Bloom-filter memory cost when sizing wide-column databases.',
      'Balance read speedup against write amplification (every secondary index must be updated on every insert/update).',
    ],
    estimation:
      'B-Tree height for 100M rows (fanout ~500 keys/page): log_500(100M) ≈ 3–4 disk page hops (root/branch cached in RAM → ~1 SSD read). LSM-Tree write: sequential append to WAL + RAM MemTable ≈ 10×–100× faster write throughput than random B-Tree page updates, but point reads may check MemTable + several SSTable levels (Bloom filters skip ~99% of misses).',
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
      'Choose B-Tree for read-heavy OLTP, predictable tail latency, and frequent in-place updates (Postgres, MySQL).',
      'Choose LSM-Tree for massive sequential write ingestion (logs, chat history, metrics, IoT) where writes dominate reads.',
      'Order composite index columns with Equality columns first (`user_id, status`), then Range/Sort (`created_at DESC`).',
      'Use `INCLUDE` (covering index) on hottest queries so Postgres/MySQL answer directly from leaf pages without random heap lookups.',
    ],
    deepDives: [
      {
        question: 'Why does placing a range column BEFORE an equality column break composite index efficiency?',
        answer:
          'B-Tree leaf nodes are sorted lexicographically `(user_id, created_at, status)`. Once `created_at >= $3` matches a wide range of timestamps, `status = PAID` entries are scattered across every matching timestamp bucket — the engine can no longer seek contiguously and must scan and filter every row in the time range. Putting equality columns (`user_id, status`) first narrows the scan to one contiguous leaf slice ordered by `created_at DESC`.',
      },
      {
        question: 'What are the hidden costs of LSM-Trees in production?',
        answer:
          'Three classic costs: (1) Compaction CPU/disk spikes that can stall foreground reads/writes (tail latency), (2) Read amplification when a query misses across multiple SSTable levels (mitigated by per-SSTable Bloom filters), and (3) Tombstones on deletes — deleted rows linger as markers until compaction runs, slowing range scans over heavily deleted partitions.',
      },
    ],
    buildingBlocks: ['bb-sql-db', 'bb-wide-column'],
    hint: 'Remember: Equality → Sort → Range (leftmost prefix). B-Tree excels at predictable reads; LSM-Tree excels at massive sequential writes.',
    edgeCases: [
      'Wrapping an indexed column in a function (`WHERE LOWER(email) = ...`), silently disabling B-Tree seek without a functional index',
      'Adding 15 secondary indexes to a write-heavy table and watching insert latency explode from write amplification',
      'Over-deleting rows in Cassandra/ScyllaDB and triggering tombstone-scan timeouts',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w3-transactions-isolation',
    week: 3,
    dayIndex: 17,
    slotType: 'weekday',
    title: 'Transactions & isolation anomalies',
    difficulty: 'Medium',
    topic: 'Databases & Data Modeling',
    pattern: 'ACID Isolation Levels & Anomaly Prevention',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
    referenceSource: 'PostgreSQL — Transaction Isolation',
    prompt:
      'Explain the four concurrency anomalies — Dirty Read, Non-Repeatable Read, Phantom Read, and Write Skew — and map them against Read Committed (Postgres default), Repeatable Read (MySQL InnoDB default), and Serializable. Give a concrete bug example of Write Skew in an on-call doctor scheduling app and show two ways to fix it.',
    functionalRequirements: [
      'Identify which isolation level prevents each anomaly in PostgreSQL/MySQL.',
      'Walk through a concrete interleaving timeline showing Write Skew under Snapshot Isolation / Repeatable Read.',
      'Fix Write Skew using both `SELECT ... FOR UPDATE` (pessimistic lock) and `SERIALIZABLE` (with retry loop).',
    ],
    nonFunctionalRequirements: [
      'Avoid using `SERIALIZABLE` blindly across every endpoint — balance correctness against lock contention and retry aborts.',
      'Always wrap optimistic/serializable transactions in a retry loop for serialization failure errors (`SQLSTATE 40001`).',
      'Remember MVCC gives non-blocking reads, but concurrent writers still conflict on the same row.',
    ],
    estimation:
      'Typical Read Committed tx: ~1–3 ms lock hold. Serializable retry rate stays low (<1%) under sparse contention, but can spike >20% on hot shared rows (like a single flash-sale SKU), where explicit atomic SQL (`WHERE stock >= $qty`) beats broad Serializable locks.',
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
      'Know your database’s default: PostgreSQL defaults to `READ COMMITTED`, MySQL InnoDB defaults to `REPEATABLE READ`.',
      'Use atomic single-statement conditional updates (`UPDATE accounts SET bal = bal - 50 WHERE id = 1 AND bal >= 50`) for simple balance/stock invariants.',
      'Use `SELECT ... FOR UPDATE` on a parent/anchor row when locking multiple rows to enforce a cross-row invariant.',
      'Use `SERIALIZABLE` + retry loop on low-contention financial/scheduling transactions where invariants span complex queries.',
    ],
    deepDives: [
      {
        question: 'Why doesn’t `SELECT ... FOR UPDATE` prevent a phantom INSERT when locking a `COUNT(*)` query with zero rows?',
        answer:
          'You cannot place a row lock on rows that do not exist yet! Under Read Committed in Postgres, two transactions checking `SELECT COUNT(*) FROM bookings WHERE room = 101 AND date = "2027-01-01" FOR UPDATE` both get 0 rows (no locks held) and both insert a booking. Fix: lock a parent anchor row (e.g., `SELECT * FROM rooms WHERE id = 101 FOR UPDATE`), add a `UNIQUE`/exclusion constraint (`EXCLUDE USING gist`), or run `SERIALIZABLE`.',
      },
      {
        question: 'What is the trade-off between Postgres Snapshot Isolation (MVCC Repeatable Read) and 2PL Serializable?',
        answer:
          'MVCC Snapshot Isolation ensures readers never block writers and writers never block readers — great throughput — but misses Write Skew unless augmented with Serializable Snapshot Isolation (SSI, which Postgres uses for `SERIALIZABLE`). Traditional Two-Phase Locking (2PL) prevents Write Skew but blocks reads/writes aggressively and risks deadlocks.',
      },
    ],
    buildingBlocks: ['bb-sql-db'],
    hint: 'Snapshot Isolation / Repeatable Read does NOT prevent Write Skew. Fix it with a `UNIQUE`/exclusion constraint, a parent-row `FOR UPDATE` lock, or `SERIALIZABLE`.',
    edgeCases: [
      'Assuming `READ COMMITTED` prevents lost updates when doing read → compute in app → write back (use atomic `SET x = x + 1` or version check)',
      'Using `SERIALIZABLE` without a retry loop on `40001` serialization failure errors',
      'Deadlocking two transactions updating accounts `(A -> B)` and `(B -> A)` (fix by always locking rows in ascending ID order)',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w3-dynamodb-key-design',
    week: 3,
    dayIndex: 18,
    slotType: 'weekday',
    title: 'Access-pattern-first key design (DynamoDB)',
    difficulty: 'Medium',
    topic: 'Databases & Data Modeling',
    pattern: 'Single-Table / Partition + Sort Key Design',
    exerciseType: 'drill',
    timeboxMinutes: 30,
    referenceUrl: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html',
    referenceSource: 'AWS DynamoDB Best Practices',
    prompt:
      'Design a DynamoDB key schema (Partition Key `PK`, Sort Key `SK`, and any Global Secondary Index `GSI`) for an e-commerce store serving four access patterns: (1) get customer profile, (2) list a customer’s orders newest-first, (3) get one order with all line items in 1 query, and (4) list orders by status for fulfillment staff.',
    functionalRequirements: [
      'Model data around known access patterns first — zero runtime joins.',
      'Retrieve an order header + all its line items in a single `Query` call (item collection).',
      'Support newest-first pagination on a customer’s orders using sortable `SK` prefixes.',
      'Provide a secondary access pattern (`GSI`) for fulfillment queries by order status.',
    ],
    nonFunctionalRequirements: [
      'High-cardinality `PK` to distribute traffic evenly across storage partitions (avoid hot-key throttling).',
      'Respect DynamoDB item limit (400 KB max) and partition burst capacity (~3,000 RCUs / 1,000 WCUs per partition).',
      'Understand GSI eventual consistency lag (changes replicate asynchronously from base table).',
    ],
    estimation:
      'Partition limit: 1,000 WCU/s (1 KB writes) or 3,000 RCU/s (4 KB eventually consistent reads) per single partition. 1M orders/day ≈ 12 WCU/s avg, well spread across high-cardinality `PK = CUST#<id>`. Hot status key `GSI_PK = STATUS#PENDING` can bottleneck at >1k writes/s — mitigate with write sharding (`STATUS#PENDING#<0..9>`).',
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
      'Step 1: List EVERY read/write access pattern upfront — you cannot casually add ad-hoc joins later like SQL.',
      'Step 2: Pick a high-cardinality Partition Key (`CUST#<id>`, `ORDER#<id>`) so reads and writes hash evenly across shards.',
      'Step 3: Overload `SK` prefixes (`PROFILE`, `ORDER#<ts>`, `ITEM#<sku>`) to group related records into co-located item collections.',
      'Step 4: Add sparse or sharded GSIs only for cross-partition queries (like admin fulfillment queues) accepting eventual consistency.',
    ],
    deepDives: [
      {
        question: 'Why does using `status` (`PENDING`, `SHIPPED`, `DELIVERED`) as a raw Partition Key cause throttling?',
        answer:
          'There are only ~3 distinct values (`low cardinality`). Every new order enters `PENDING`, funnelling 100% of write throughput onto ONE DynamoDB storage partition (hard ceiling ~1,000 WCU/s) while all other partitions sit idle. Fix: append a random shard suffix `STATUS#PENDING#<0..N-1>` (write sharding) and fan out fulfillment queries across those N shards.',
      },
      {
        question: 'Single-table design vs multi-table design in DynamoDB — what is the real trade-off?',
        answer:
          'Single-table design lets you fetch heterogeneous entities (e.g., order header + items + shipment) in ONE network round-trip and saves GSI costs by overloading keys. Trade-off: steep learning curve, opaque debugging in console, awkward ad-hoc analytics exports, and tighter coupling when requirements evolve. Use single-table strictly for stable, ultra-low-latency hot paths; keep separate tables or Postgres when query flexibility matters.',
      },
    ],
    buildingBlocks: ['bb-nosql-kv', 'bb-wide-column'],
    hint: 'Design DynamoDB tables backwards from your exact queries: high-cardinality `PK` distributes load; structured `SK` enables range/prefix queries.',
    edgeCases: [
      'Using `Scan` in production API endpoints instead of `Query` (reads the entire table and explodes cost/latency)',
      'Unbounded item collections exceeding DynamoDB’s 10 GB LSI partition limit',
      'Assuming a GSI is strongly consistent when reads right after writes can lag slightly',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w3-geospatial-indexing',
    week: 3,
    dayIndex: 19,
    slotType: 'saturday',
    title: 'Geospatial indexing: geohash vs quadtree',
    difficulty: 'Medium',
    topic: 'Databases & Data Modeling',
    pattern: 'Spatial Index (Geohash / Quadtree / S2)',
    exerciseType: 'drill',
    timeboxMinutes: 35,
    referenceUrl: 'https://www.uber.com/blog/engineering/',
    referenceSource: 'Uber Engineering Blog',
    prompt:
      'Explain why naive SQL `WHERE lat BETWEEN ... AND lng BETWEEN ...` breaks at scale for "find businesses within 5 km". Compare Geohash, Quadtree, PostGIS R-Tree, and Redis GEO / H3 across density skew, boundary edge cases, and update cost (static POIs vs moving Uber drivers).',
    functionalRequirements: [
      'Find all nearby points within radius `R` (e.g., 500 m, 2 km, 5 km, 20 km) around `(lat, lng)`.',
      'Handle boundary edge cases where a nearby point sits just across a grid line in an adjacent cell.',
      'Handle extreme density skew (dense downtown Manhattan vs sparse rural highway).',
    ],
    nonFunctionalRequirements: [
      'Query latency < 50 ms across 200M global places (static) or 1M moving drivers updating every 4 s.',
      'Avoid expensive index rebuilds on high-frequency coordinate updates (moving drivers).',
      'Keep exact distance sorting (Haversine) only on the tiny candidate set returned by the spatial index.',
    ],
    estimation:
      '200M businesses × ~64 B (id, lat, lng, geohash) ≈ 12.8 GB — the entire spatial index fits in RAM on 1–2 machines! Moving drivers: 1M active drivers updating every 4 s = 250,000 location writes/s! Geohash precision: len 6 ≈ 1.2×0.6 km cell; len 5 ≈ 4.9×4.9 km cell; len 4 ≈ 39×20 km cell.',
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
      'Convert 2D `(lat, lng)` coordinates into a 1D indexable key (Geohash/S2/H3) so standard B-Tree/KV/Redis engines search spatially.',
      'Always fetch the target cell PLUS its neighboring cells (8 neighbors for Geohash squares, 6 for H3 hexagons) to eliminate border blind spots.',
      'Apply exact Haversine distance filtering and sorting on the small candidate set returned by the cell query.',
      'Match structure to mutability: Quadtree excels for read-heavy static places (Yelp); Geohash/H3/Redis GEO excels for fast-updating moving objects (Uber drivers).',
    ],
    deepDives: [
      {
        question: 'Why does naive Geohash lookup miss a restaurant located just 20 meters away across a cell boundary?',
        answer:
          'Geohash maps 2D space onto a Z-order space-filling curve. Two points 20 meters apart sitting on opposite sides of a major meridian/equator split can have completely different string prefixes (e.g., `7zzzzz` vs `u00000`). Querying only `LIKE "7zzzzz%"` misses the closest neighbor! Always compute the 8 adjacent neighbor cells and query all 9 cells in parallel.',
      },
      {
        question: 'Quadtree vs Geohash: which handles Manhattan + desert better, and which handles updates better?',
        answer:
          'Quadtrees adapt automatically to density skew: Manhattan splits down to tiny city-block leaves (max ~500 places/node) while a desert stays one giant leaf — bounding candidate count tightly. Trade-off: Quadtree lives in custom memory structures and rebalancing nodes under 250k writes/s of moving drivers requires locking/sharding complexity. Geohash/H3 uses static stateless cell math, making distributed sharding and high-write updates trivial in Redis/SQL/Cassandra.',
      },
    ],
    buildingBlocks: ['bb-geo-index', 'bb-sql-db', 'bb-cache-redis'],
    hint: 'Always query center cell + neighbors (9 for Geohash, 6 for H3) and filter exact radius with Haversine in memory.',
    edgeCases: [
      'Querying only 1 Geohash cell and missing businesses right across the street',
      'Searching across the ±180° antimeridian or near the poles where rectangular Geohash cells distort heavily (H3/S2 solve this)',
      'Using two separate single-column SQL indexes (`lat` and `lng`) which degrades badly inside huge intersection scans',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w3-yelp-proximity',
    week: 3,
    dayIndex: 20,
    slotType: 'sunday',
    title: 'Design Yelp / Proximity Service',
    difficulty: 'Medium',
    topic: 'Databases & Data Modeling',
    pattern: 'Geospatial Read/Write Split + Replica Scaling',
    exerciseType: 'design',
    timeboxMinutes: 50,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview',
    prompt:
      'Design a Proximity Service (Yelp / Google Maps Nearby) that lets 100M DAU search for businesses within a configurable radius (0.5–20 km), view business details/photos, and lets owners create/update/delete business listings.',
    functionalRequirements: [
      'Search businesses near `(lat, lng)` within radius `r` (default 5 km), optionally filtered by category/rating.',
      'Fetch detailed business info (address, hours, rating, photos) by `businessId`.',
      'Business owners can create, update, or delete a business listing (changes visible within ~1 day or minutes).',
    ],
    nonFunctionalRequirements: [
      'Read-heavy extreme asymmetry: ~5,000 search QPS avg (~25,000 peak) vs <100 business write QPS.',
      'Low search latency: p99 < 150 ms end-to-end.',
      'High availability (99.95%+); eventual consistency (seconds–minutes) completely acceptable for new/edited listings.',
      'Support 200M global businesses with minimal memory footprint.',
    ],
    estimation:
      'Search QPS: 100M DAU × 5 searches/day ÷ 10^5 ≈ 5,000 QPS avg (peak ≈ 15,000–25,000 QPS). Business DB: 200M × 1 KB = 200 GB raw — easily fits on one primary Postgres instance with read replicas! Geohash index table `(geohash, business_id)` (200M × ~16 B ≈ 3.2 GB) fits entirely in RAM/Redis on every read replica!',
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
      'Split into two stateless microservices behind Load Balancer: **Location-Based Service (LBS)** (read-only nearby search) and **Business Service** (low-QPS CRUD + details).',
      'Database: Primary Postgres (200 GB) handles writes; multiple Read Replicas serve both LBS spatial queries and Business detail reads.',
      'Spatial Index: store Geohash table (`(geohash_6, business_id)` — plus precision 4/5 or PostGIS/in-memory Quadtree) replicated on LBS/read tier. For dense queries (small radius), fetch 9 precision-6 cells; for wide radius (20 km), step up to precision-4 cells.',
      'Two-layer Redis Cache: (1) `geohash_cell -> list<businessId>` (tiny, high hit rate across nearby users!), and (2) `businessId -> JSON details` (reduces DB hits after spatial lookup).',
      'Photos go directly to Object Storage + CDN; DB only stores photo URLs.',
    ],
    deepDives: [
      {
        question: 'Compare Geohash table in Postgres vs in-memory Quadtree vs Redis Geo for Yelp’s 200M static businesses.',
        answer:
          'At 200M businesses, the entire `(businessId, lat, lng)` index is only ~6–12 GB. An in-memory **Quadtree** (rebuilt nightly or updated periodically) serves ultra-fast adaptive range queries even in dense downtowns, at the cost of custom cluster ops and ~minutes of update lag. A **Geohash** table in Postgres (with composite index `(geohash, business_id)`) or **Redis GEO** reuses battle-tested managed infrastructure, handles updates in real time, and fits cleanly in RAM with ~15–20 ms p99 latency. Most teams prefer Geohash/PostGIS/Redis GEO unless custom multi-dimensional filtering forces Elasticsearch geo-points.',
      },
      {
        question: 'Why cache `geohash -> [business_ids]` AND `business_id -> detail` separately instead of caching `(lat, lng, radius) -> results`?',
        answer:
          'Raw GPS coordinates have infinite float precision (`10.776912, 106.700934` vs `10.776918, 106.700929`) — two users standing 5 meters apart yield a 0% cache hit rate! Snapping coordinates to a coarse Geohash cell turns millions of raw points into shared cache keys with >90% hit rate. Splitting business details out prevents updating one shop’s phone number from invalidating dozens of spatial cell caches.',
      },
      {
        question: 'How do you handle a user searching with a huge 20 km radius in a dense city without scanning 200,000 rows?',
        answer:
          'Choose Geohash precision dynamically from `radius` (e.g., 500 m → len 6, 5 km → len 5, 20 km → len 4) AND cap candidate fetch or pre-sort/bucket by rating/popularity (`(geohash, rating DESC)`) so wide-radius searches pull only top-rated businesses first. For arbitrary keyword + category + geo filters ("open-now vegan ramen"), sync business records to Elasticsearch/OpenSearch via CDC.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-geo-index', 'bb-cache-redis', 'bb-sql-db', 'bb-object-storage', 'bb-cdn'],
    hint: 'Separate the read-heavy LBS search path from low-QPS CRUD, snap raw GPS to Geohash cells before caching, and always query neighboring cells.',
    edgeCases: [
      'Caching by exact floating-point `(lat, lng)` coordinates resulting in near-0% cache hit rate',
      'Missing businesses along Geohash cell borders because only the center cell was queried',
      'Updating a business’s address without removing its OLD geohash row, leaving a ghost pin on the map',
    ],
  },

  // =========================================================================
  // WEEK 4 — Scaling the Stateless Tier (Days 21..27)
  // =========================================================================
  {
    kind: 'design',
    id: 'sd-w4-vertical-horizontal-sessions',
    week: 4,
    dayIndex: 21,
    slotType: 'weekday',
    title: 'Vertical vs horizontal scaling & stateless sessions',
    difficulty: 'Easy',
    topic: 'Scaling the Stateless Tier',
    pattern: 'Stateless App Tier + Externalized State',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://github.com/donnemartin/system-design-primer',
    referenceSource: 'System Design Primer',
    prompt:
      'A growing SaaS app runs on one server storing login sessions in local RAM and uploaded avatars on local disk. Explain why adding a second server breaks logins and avatars immediately, compare vertical vs horizontal scaling, and refactor the app tier to be strictly stateless.',
    functionalRequirements: [
      'Compare vertical scaling (scale-up) vs horizontal scaling (scale-out) across limits, failover, cost, and complexity.',
      'Externalize ALL server-local state: session data, local uploaded files, cron locks, and local rate counters.',
      'Compare stateful sticky sessions vs shared Redis sessions vs stateless signed JWTs.',
    ],
    nonFunctionalRequirements: [
      'Any app instance must be able to serve ANY user request identically (interchangeable cattle, not pets).',
      'Zero user logouts during rolling deploys or sudden instance crashes.',
      'Session validation latency < 2 ms per request.',
    ],
    estimation:
      'Single vertical box tops out around ~128–192 vCPU / 1–4 TB RAM (still a single point of failure!). Redis session store: 10M active sessions × 500 B = 5 GB RAM — handles 100k lookups/s easily. JWT (HS256/RS256): ~0.05 ms CPU verify, 0 network hops, ~300–600 B cookie/header.',
    coreEntities: [
      'Session (sessionId -> {userId, role, expiresAt}) in Redis with TTL',
      'JWT (header.payload.signature) — signed, stateless, self-contained token',
      'Media Objects stored in S3/Object Storage (never local `/uploads` disk)',
    ],
    apiSketch: `// BAD (Stateful — breaks on horizontal scale or deploy):
app.sessions[cookieId] = user       // trapped in Server A's RAM!
fs.writeFile("/var/uploads/a.png")  // invisible to Server B!

// GOOD (Stateless Tier):
// 1. Shared Session Store (Redis) — instant server-side revocation
const user = await redis.get("sess:" + sessionId);  // O(1), ~0.5 ms

// 2. OR Signed JWT + short TTL (15m) + Redis-backed Refresh Token
//    Verify signature locally with public key; revoke refresh token on logout.

// 3. Shared Object Storage (S3) + CDN
s3.putObject({ Bucket: "media", Key: "avatars/u42.png" });`,
    highLevelDesign: [
      'Move user sessions out of process memory into a shared Redis cluster (or adopt short-lived JWT + revocable refresh tokens).',
      'Move local file uploads, caches, and temp artifacts to Object Storage (S3) and shared Redis.',
      'Move in-process cron jobs to an external job runner or leader-elected worker so 10 web pods do not send 10 duplicate emails.',
      'Once stateless, place a Load Balancer in front and scale pods horizontally from 2 to 200 safely.',
    ],
    deepDives: [
      {
        question: 'Sticky sessions vs shared Redis session store vs JWT — which should you pick?',
        answer:
          'Sticky sessions (LB routes user X always to Server A) create uneven load, break whenever Server A crashes (instant logout), and complicate rolling deploys — avoid except for rare legacy apps or stateful WebSockets. Shared Redis sessions allow instant server-side logout/revocation and keep cookies tiny, at the cost of 1 fast network hop (~0.5 ms). Short-lived JWTs (15 min) + stored refresh tokens avoid the per-request Redis lookup for reads, but cannot instantly revoke a stolen access token until it expires (unless you add a blacklist — bringing Redis back!).',
      },
      {
        question: 'Why should teams STILL scale vertically a little before rushing to microservices/horizontal complexity?',
        answer:
          'Upgrading a DB or monolith from 2 vCPU to 16 vCPU takes 5 minutes with zero distributed-systems bugs. Horizontal scaling is mandatory for high availability (minimum 2+ stateless app nodes across AZs!), zero-downtime deploys, and exceeding single-box ceilings — not as a premature excuse to split a clean app into 20 services.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-cache-redis', 'bb-object-storage'],
    hint: 'Rule of thumb: stateless web tier scales horizontally effortlessly; push ALL state down to Redis, DB, and S3.',
    edgeCases: [
      'Running an in-process cron job inside every web pod, causing duplicate billing charges or emails when scaled to N replicas',
      'Putting sensitive PII inside unencrypted base64 JWT payloads (JWTs are signed, NOT encrypted!)',
      'Using sticky sessions as a shortcut and watching all users on a crashed pod lose their shopping carts',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w4-load-balancers',
    week: 4,
    dayIndex: 22,
    slotType: 'weekday',
    title: 'Load balancers L4 vs L7, algorithms, health checks',
    difficulty: 'Easy',
    topic: 'Scaling the Stateless Tier',
    pattern: 'Traffic Distribution & Health Probing',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://www.cloudflare.com/learning/performance/what-is-load-balancing/',
    referenceSource: 'Cloudflare Learning Center',
    prompt:
      'Compare Layer 4 (Transport) vs Layer 7 (Application) load balancers, evaluate 5 routing algorithms (Round Robin, Weighted RR, Least Connections, IP Hash, Random/P2C), and design proper `/healthz` (liveness) vs `/readyz` (readiness) checks so rolling deploys drop zero requests.',
    functionalRequirements: [
      'Distinguish what L4 vs L7 can inspect, terminate, route, and cache.',
      'Select the right routing algorithm for homogeneous APIs, heterogeneous instances, long-lived WebSockets, and gRPC.',
      'Separate liveness checks (restart container?) from readiness checks (send traffic?) and connection draining.',
    ],
    nonFunctionalRequirements: [
      'Load balancer itself must NOT be a single point of failure (active-passive / active-active across AZs).',
      'Detect and eject dead backends within seconds without causing false-positive cascading restarts.',
      'Handle graceful shutdown (`SIGTERM`): drain in-flight requests before terminating pods.',
    ],
    estimation:
      'L4 LB (e.g., AWS NLB / Maglev): millions of packets/s per node, sub-ms overhead, preserves client IP. L7 LB (e.g., ALB / Nginx / Envoy): tens–hundreds of thousands HTTP RPS per node depending on TLS & body inspection. Typical health check: interval 5–10 s, unhealthy threshold 2–3 failures -> bad node ejected in 15–30 s.',
    coreEntities: [
      'L4 Load Balancer (TCP/UDP IP:port forwarding, ultra-fast, blind to URLs/headers)',
      'L7 Load Balancer (TLS termination, HTTP path/header routing, retries, gRPC-aware)',
      'Health Check (Active probe `/readyz` vs Passive outlier detection on 5xx spikes)',
    ],
    apiSketch: `// Classic Two-Tier Cloud LB Setup
Internet -> Anycast DNS -> L4 LB (ECMP / NLB, absorbs DDoS & huge TCP scale)
                        -> L7 LB (Envoy / Nginx / ALB: TLS term, /api vs /ws routing)
                        -> Stateless App Pool

// Kubernetes / LB Probe Separation
GET /healthz  (Liveness)  -> 200 if process event loop is alive (DO NOT check DB!)
GET /readyz   (Readiness) -> 200 if DB/cache pool ready & NOT shutting down

// Nginx upstream example
upstream api_pool {
  least_conn;
  server 10.0.1.10:8080 weight=3 max_fails=3 fail_timeout=15s;
  server 10.0.1.11:8080 weight=1 max_fails=3 fail_timeout=15s;
}`,
    highLevelDesign: [
      'Use L4 LB in front of L7 proxies (or directly for raw TCP/UDP workloads, games, databases) for massive packet throughput.',
      'Use L7 LB to terminate TLS, route by path/host (`/v1/upload` → upload pool, `/ws` → socket pool), inject trace headers, and balance gRPC per-request.',
      'Pick `Least Connections` (or Power-of-Two-Choices) over Round Robin whenever request durations vary widely or connections live long.',
      'Pair active `/readyz` checks with graceful SIGTERM draining (mark unready, wait 5 s for LB sync, finish in-flight requests, exit).',
    ],
    deepDives: [
      {
        question: 'Why is checking the database inside a Liveness (`/healthz`) probe a notorious production outage trigger?',
        answer:
          'If Postgres suffers a 5-second blip and `/healthz` fails on every app pod, the orchestrator restarts ALL 50 healthy app pods simultaneously! When Postgres recovers, 50 cold-starting pods hammer it with fresh connection storms and cache misses, turning a 5-second glitch into a 20-minute cascading outage. Check dependencies in `/readyz` (stop routing) — keep `/healthz` strictly local to the process.',
      },
      {
        question: 'Why does "Power of Two Choices" (P2C) outperform strict Least Connections in distributed L7 proxies?',
        answer:
          'When multiple independent LB nodes route simultaneously, strict global Least Connections requires shared state (or risks every LB piling onto the same single "least loaded" pod simultaneously — herd effect). P2C picks 2 healthy backends at random and sends traffic to the less busy one, achieving near-optimal balance with zero cross-LB coordination.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-api-gateway'],
    hint: 'Never check shared DBs inside Liveness probes, and remember to switch from Round Robin to Least Connections for long/variable requests.',
    edgeCases: [
      'Killing a pod immediately on `SIGTERM` before the LB finishes propagating its removal, causing 502 Bad Gateway bursts',
      'Misconfiguring `Round Robin` for heterogeneous instance sizes (small pod gets crushed while large pod idles)',
      'Losing client source IP behind L7 proxy (must read `X-Forwarded-For` safely from trusted proxy hops only)',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w4-cdn-http-caching',
    week: 4,
    dayIndex: 23,
    slotType: 'weekday',
    title: 'CDN & HTTP caching headers',
    difficulty: 'Easy',
    topic: 'Scaling the Stateless Tier',
    pattern: 'Edge Caching & Cache-Control Strategy',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://www.cloudflare.com/learning/cdn/what-is-a-cdn/',
    referenceSource: 'Cloudflare — What is a CDN?',
    prompt:
      'Design HTTP caching headers and CDN behavior for four asset types: (1) versioned JS/CSS bundles (`app.9f3a1c.js`), (2) user avatar updated occasionally, (3) public product catalog JSON, and (4) authenticated banking balance response. Compare Push vs Pull CDNs and cache invalidation strategies.',
    functionalRequirements: [
      'Select exact `Cache-Control`, `ETag`, and `Vary` headers for static, semi-static, public API, and private responses.',
      'Explain Pull CDN (origin fetch on miss) vs Push CDN (pre-upload) trade-offs.',
      'Prevent stale-asset broken deploys via content-hashed filenames (cache busting) and targeted purges.',
    ],
    nonFunctionalRequirements: [
      'Offload 90%+ of static/media egress from origin servers and cut global TTFB from ~150 ms to < 30 ms.',
      'Zero risk of caching private/authenticated user responses in a shared CDN edge (catastrophic data leak).',
      'Avoid origin thundering herd when a popular CDN entry expires (`stale-while-revalidate` / origin shielding).',
    ],
    estimation:
      'Serving 100 GB/hr of images directly from S3/origin in 1 region: high egress cost + ~150 ms global TTFB. With 95% CDN hit ratio: origin only serves 5 GB/hr (20× reduction!) and global users hit an edge PoP < 20–30 ms away.',
    coreEntities: [
      'Browser Cache (private single-user store)',
      'CDN Edge PoP (shared multi-user cache close to end users)',
      'Origin Shield (regional mid-tier cache consolidating misses before hitting S3/API)',
    ],
    apiSketch: `// 1. Immutable content-hashed JS/CSS bundle (never changes at that URL)
Cache-Control: public, max-age=31536000, immutable

// 2. Public product catalog JSON (fast edge hit + graceful background refresh)
Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600
Vary: Accept-Encoding, Accept-Language

// 3. Revalidated user avatar / semi-static file
Cache-Control: public, max-age=3600
ETag: "v4-89ab2c"   // repeat check returns 304 Not Modified (0 body bytes!)

// 4. Private banking balance (NEVER cache on CDN!)
Cache-Control: private, no-store`,
    highLevelDesign: [
      'Use Pull CDN by default: edge PoP fetches from Origin/S3 on first miss and caches according to `s-maxage`; zero extra upload pipeline.',
      'Use Push CDN only for massive, rare, predictable launches (e.g., OS updates, game patches, Netflix Open Connect pre-positioning).',
      'Content-hash immutable static URLs (`main.a8c2e1.js`) so you can cache for 1 year with zero manual invalidation.',
      'Enable Origin Shield / request collapsing on the CDN so 100 global PoPs expiring simultaneously trigger 1 origin fetch, not 100.',
    ],
    deepDives: [
      {
        question: 'What is the difference between `no-cache` and `no-store` — and why does mixing them up cause security bugs?',
        answer:
          '`no-cache` DOES allow storing the response in browser/CDN caches, but forces revalidation (`If-None-Match` / `ETag`) with origin before reuse. `no-store` forbids writing the response to ANY cache or disk whatsoever. Always use `private, no-store` for sensitive auth tokens, PII, and financial data so shared proxies and browsers never persist them.',
      },
      {
        question: 'Why does adding `Vary: User-Agent` or `Vary: Cookie` destroy CDN hit ratios?',
        answer:
          'Every distinct value of a `Vary` header fragments the cache key into a separate copy. With thousands of browser `User-Agent` strings or unique session `Cookie` values, hit ratio plunges from 95% to ~0%, turning the CDN into an expensive pass-through proxy. Vary only on low-cardinality headers like `Accept-Encoding` (gzip/br) or `Accept-Language`.',
      },
    ],
    buildingBlocks: ['bb-cdn', 'bb-object-storage', 'bb-load-balancer'],
    hint: 'Content-hash static files for 1-year `immutable` caching, use `s-maxage` + `stale-while-revalidate` for public APIs, and `private, no-store` for user secrets.',
    edgeCases: [
      'Caching `index.html` for 1 year so users stay stuck on old JS chunk hashes after a deploy (always `no-cache` on HTML entrypoints)',
      'Accidentally stripping `Cache-Control: private` on authenticated API responses cached by a misconfigured CDN rule',
      'Missing Origin Shield causing 200+ edge PoPs to slam the origin database simultaneously on cache expiry',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w4-reverse-proxy-gateway',
    week: 4,
    dayIndex: 24,
    slotType: 'weekday',
    title: 'Reverse proxy & API gateway responsibilities',
    difficulty: 'Easy',
    topic: 'Scaling the Stateless Tier',
    pattern: 'Edge Cross-Cutting Concerns',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://nginx.org/en/docs/http/load_balancing.html',
    referenceSource: 'Nginx Load Balancing Docs',
    prompt:
      'Clarify what belongs in a Reverse Proxy (Nginx/HAProxy/Envoy), an API Gateway (Kong/AWS API GW), and inside application microservices. Design the request pipeline for an edge gateway fronting 15 internal services without letting the gateway turn into a bloated monolith.',
    functionalRequirements: [
      'Separate concerns across Reverse Proxy (TLS, compression, buffering, routing) vs API Gateway (authN, rate limiting, API versioning, observability).',
      'Keep domain business logic and heavy DB queries strictly OUT of the gateway layer.',
      'Propagate distributed trace IDs (`traceparent`) and verified identity claims (`X-User-Id`) safely downstream.',
    ],
    nonFunctionalRequirements: [
      'Gateway overhead budget < 2–5 ms per request at p99.',
      'Strip spoofed external `X-User-Id` / `X-Internal-*` headers at the edge boundary before injecting verified claims.',
      'Gateway must be stateless, horizontally auto-scaled, and avoid single-point bottlenecks.',
    ],
    estimation:
      'TLS termination + JWT RS256 verify + Redis rate limit check + header routing adds ~1–3 ms total p99 latency. One 4-vCPU Envoy/Nginx node handles ~20k–50k RPS for lightweight JSON proxying.',
    coreEntities: [
      'Reverse Proxy (edge buffering, TLS termination, gzip/brotli, IP allow/deny, static serving)',
      'API Gateway (routing, authN/JWT verification, rate limiting, quota metering, schema check, CORS)',
      'Internal Microservice (business logic, authZ fine-grained permissions, DB transactions)',
    ],
    apiSketch: `// Request Pipeline inside API Gateway (strictly cross-cutting, < 3 ms)
1. Terminate TLS, enforce body size limit & HTTP timeouts
2. Strip untrusted client headers (X-User-Id, X-Admin, X-Internal-*)
3. Generate/propagate W3C traceparent ID for distributed tracing
4. Rate-limit check (tier quota via Redis/local token bucket) -> 429
5. Verify JWT signature (authN — cached JWKS public keys) -> 401
6. Route to upstream service (/v1/orders -> orders-svc:8080, /v1/users -> users-svc:8080)
7. Upstream performs fine-grained authZ ("does user 42 own order 99?") & business logic`,
    highLevelDesign: [
      'Terminate TLS and protect upstream servers from slow-loris clients via reverse-proxy buffering.',
      'Centralize authN (JWT verification via cached JWKS), rate limiting, CORS, and structured access logs once at the API Gateway.',
      'Enforce explicit upstream timeouts and circuit breakers at the gateway so one slow microservice does not exhaust all proxy threads.',
      'Avoid "smart gateway" anti-pattern: do NOT put cross-service orchestration, SQL queries, or complex response transformations inside gateway config.',
    ],
    deepDives: [
      {
        question: 'Why does the API Gateway handle Authentication (authN), while microservices still handle Authorization (authZ)?',
        answer:
          'AuthN ("who is this user?") only needs the JWT signature and cached JWKS public keys — stateless, uniform, and cheap to enforce once at the edge. Fine-grained AuthZ ("can user 42 edit document 99 in org 7?") depends on domain entities, roles, and ownership rules owned by each microservice. Pushing fine-grained authZ into the gateway forces it to read every service’s database and redeploy on every feature change.',
      },
      {
        question: 'How does request buffering in a reverse proxy protect backend app servers?',
        answer:
          'A mobile client on shaky 3G might take 10 seconds to upload a 50 KB request body or download a 1 MB response. Without a buffering reverse proxy, an expensive Node/Python/Java worker thread sits blocked for 10 full seconds. Nginx/Envoy buffers the slow I/O cheaply using epoll async sockets, delivers the completed request to the app over LAN in 1 ms, frees the app worker immediately, and trickles the response back to the slow client.',
      },
    ],
    buildingBlocks: ['bb-api-gateway', 'bb-load-balancer', 'bb-cache-redis'],
    hint: 'Gateway = authN, rate limits, TLS, routing, trace IDs. Microservices = authZ, business rules, data. Never put SQL in the gateway.',
    edgeCases: [
      'Trusting client-supplied `X-User-Id` when a request bypasses or isn’t stripped by the gateway (privilege escalation)',
      'Setting gateway upstream timeout LONGER than client timeout, causing pointless work on abandoned requests',
      'Turning the gateway into a monolithic BFF where every team deploys weekly Lua/JS plugins and risks a global outage',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w4-autoscaling-degradation',
    week: 4,
    dayIndex: 25,
    slotType: 'weekday',
    title: 'Autoscaling & graceful degradation',
    difficulty: 'Medium',
    topic: 'Scaling the Stateless Tier',
    pattern: 'Reactive/Predictive Scaling + Load Shedding',
    exerciseType: 'drill',
    timeboxMinutes: 25,
    referenceUrl: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
    referenceSource: 'AWS Builders’ Library',
    prompt:
      'Your e-commerce stateless web tier faces a sudden 8× traffic spike during a flash sale announcement. Design autoscaling policies (metrics, cooldowns, warm pools) AND graceful degradation / load-shedding rules to keep checkout alive while shedding non-essential work.',
    functionalRequirements: [
      'Pick appropriate autoscaling signals (CPU, RPS/concurrency, queue depth, p95 latency) and safe scale-up vs scale-down policies.',
      'Handle cold-start delay (2–5 min VM/pod boot) using over-provisioning headroom, pre-warming, and scheduled scaling.',
      'Prioritize critical endpoints (checkout, auth) over low-value work (recommendations, analytics) via load shedding.',
    ],
    nonFunctionalRequirements: [
      'Never scale down aggressively during spiky traffic (avoid flapping / thrashing loops).',
      'Cap downstream concurrency so a 10× web-tier surge does NOT immediately DDoS your relational database.',
      'Respond fast with `503 Service Unavailable` or cached fallback when saturated, instead of letting latency climb to 30 s timeouts.',
    ],
    estimation:
      'Normal load: 2,000 RPS across 10 pods (200 RPS/pod, 40% CPU). 8× spike = 16,000 RPS -> needs ~80 pods. If container boot + warm-up takes 90 s, 10 pods receive 1,600 RPS each during minute 1 — without load shedding or pre-warmed headroom, all 10 pods OOM/crash before new pods become ready!',
    coreEntities: [
      'HPA / Auto Scaling Group (target metric, min/max replicas, scale-up/down cooldown)',
      'Load Shedder (concurrency limit / priority queue dropping low-priority traffic first)',
      'Feature Flag / Degradation Switch (static fallback, disable personalized recs)',
    ],
    apiSketch: `// Priority Tiers under Flash-Sale Overload
P0 (PROTECT):  POST /v1/checkout, POST /v1/payments, GET /healthz
P1 (DEGRADE):  GET /v1/products/{id} -> serve stale CDN/Redis cache (skip live stock count)
P2 (SHED):     GET /v1/recommendations, POST /v1/analytics -> return cached/empty 200 or 503

// Asymmetric Scaling Policy (fast up, slow down)
scaleUp:   target CPU 60% | step +50% or +10 pods | cooldown 60s
scaleDown: target CPU 35% | step -10%             | stabilizationWindow 300s-600s
minReplicas: scheduled bump BEFORE known sale event!`,
    highLevelDesign: [
      'Scale up fast (large step, short cooldown) and scale down slowly (5–10 min stabilization window) to prevent oscillation.',
      'For predictable spikes (flash sales, TV ads, payroll), trigger scheduled pre-warming 15–30 min beforehand — reactive autoscaling is always too slow for instant cliffs.',
      'Pair autoscaling with concurrency limits and DB connection pooling (PgBouncer) so extra web pods cannot crush the database.',
      'Implement graceful degradation switches: disable expensive personalization/ML calls and return static/cached defaults automatically when p99 crosses threshold.',
    ],
    deepDives: [
      {
        question: 'Why does autoscaling on CPU alone fail for I/O-bound web APIs or queue workers?',
        answer:
          'An API blocked waiting on slow downstream DB queries or external APIs can sit at 15% CPU while all 200 worker threads are saturated and p99 latency spikes to 10 seconds — CPU autoscaling never fires! Similarly, Kafka/SQS consumers should scale on queue depth / consumer lag (time-to-drain), not CPU.',
      },
      {
        question: 'Why is returning `503` fast (load shedding) better than queuing requests indefinitely?',
        answer:
          'When requests pile up in unbounded queues, queue wait time exceeds the client timeout (say 5 s). The server ends up burning CPU completing requests for users who already gave up and hit Refresh (creating a retry death spiral!). Shedding excess low-priority requests immediately with `503` (or `Retry-After`) keeps queue depth shallow and preserves fast latency for the accepted requests.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-api-gateway', 'bb-cache-redis', 'bb-message-queue'],
    hint: 'Scale up fast, scale down slow, pre-warm for known events, and shed low-priority traffic before queue delays cause a retry storm.',
    edgeCases: [
      'Setting `maxReplicas: 200` on stateless pods when each pod opens 20 Postgres connections (4,000 connections crash Postgres!)',
      'Cold-start JVM/Node apps getting full traffic instantly before JIT/connection pools warm up',
      'Retrying `503` responses aggressively without jitter, amplifying a brief spike into a sustained outage',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w4-zero-to-millions',
    week: 4,
    dayIndex: 26,
    slotType: 'saturday',
    title: 'Zero-to-millions architecture evolution',
    difficulty: 'Medium',
    topic: 'Scaling the Stateless Tier',
    pattern: 'Incremental Bottleneck-Driven Evolution',
    exerciseType: 'drill',
    timeboxMinutes: 35,
    referenceUrl: 'https://github.com/donnemartin/system-design-primer',
    referenceSource: 'System Design Primer',
    prompt:
      'Evolve a simple single-server web app step by step across five growth stages: 1 user → 1,000 → 100,000 → 1,000,000 → 10,000,000 users. At EACH stage, name the exact bottleneck that just broke, the minimal component you add to fix it, and why you did NOT add it earlier.',
    functionalRequirements: [
      'Trace each architecture milestone from single box to multi-AZ stateless pool + cache + read replicas + CDN + async queues + sharded/multi-region.',
      'Tie every added building block to a measurable symptom (CPU/RAM saturation, read IOPS, static egress, single-AZ outage).',
      'Keep every step minimal — prove you avoid premature over-engineering.',
    ],
    nonFunctionalRequirements: [
      'Zero single points of failure once business reaches revenue/production scale (100k+ users).',
      'Decouple slow background work early enough that web p99 stays crisp under bursts.',
      'Use metrics (QPS, p99, CPU, replication lag, cache hit %) to trigger each upgrade.',
    ],
    estimation:
      '1k users: ~1 QPS (1 small VM, $20/mo). 100k users: ~50–100 QPS (separate DB + LB + 2 app nodes). 1M users: ~500–2k QPS (Redis cache + 2–3 read replicas + CDN + S3). 10M users: ~5k–20k QPS (multi-AZ, async queues, DB sharding or specialized stores, multi-region edge/read replicas).',
    coreEntities: [
      'Stage 1 (Single Box): DNS -> App + DB on 1 VM',
      'Stage 2 (Separate Tiers): App VM + Managed DB + Backups',
      'Stage 3 (Horizontal Stateless + HA): LB -> 2+ App Nodes + Shared Redis Sessions + S3/CDN',
      'Stage 4 (Scale Reads & Async): Read Replicas + Cache-Aside + Message Queue Workers',
      'Stage 5 (Scale Writes & Global): DB Sharding + Multi-AZ/Region + Observability',
    ],
    apiSketch: `// Evolution Cheat-Map (Symptom -> Minimal Fix)
Single box OOM / CPU contention  -> Separate Web Server & DB Server
Single web node outage / deploy  -> Load Balancer + 2+ Stateless Web Nodes
Session/file loss across nodes   -> Shared Redis Sessions + S3 Object Storage
Static bandwidth / global TTFB   -> CDN in front of S3 & static assets
DB reads > 70% CPU (read-heavy)  -> Cache-Aside (Redis) + SQL Read Replicas
Slow API waiting on emails/jobs  -> Message Queue (SQS) + Async Workers
DB write CPU/disk hits ceiling   -> Vertical upgrade first -> Partition/Shard DB`,
    highLevelDesign: [
      'Start simple: one app + one managed DB with automated backups. Do not invent Kafka and Kubernetes on Day 1.',
      'Add Load Balancer + 2nd stateless node across AZs as soon as downtime or deploys matter (externalize sessions to Redis, files to S3).',
      'Offload static/media to CDN and hot DB reads to Redis + read replicas when read IOPS/latency climb.',
      'Move slow non-blocking side effects to queues, then add DB sharding and multi-region only when a single primary genuinely hits physical write limits.',
    ],
    deepDives: [
      {
        question: 'In a system design interview, should you draw Stage 1 or jump straight to Stage 5?',
        answer:
          'Never jump straight to a giant box-soup with Kafka, shards, and 3 regions before checking the numbers — interviewers flag that as cargo-culting. Start with the clean high-level flow that satisfies FRs (Client → LB → App → DB + S3), then use your capacity estimation to prove WHICH bottlenecks actually appear at target scale and add caching, replicas, queues, or sharding purposefully in Deep Dives.',
      },
      {
        question: 'Why does adding a CDN + Redis usually buy 10× more headroom for 1/10th the complexity of DB sharding?',
        answer:
          'Most apps are 10:1 to 100:1 read-heavy. Sharding a relational database breaks cross-shard joins/transactions and introduces painful rebalancing. Absorbing 80–95% of reads in CDN + Redis (and scaling remaining reads with replicas) delays write-sharding by years while keeping ACID SQL intact.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-cdn', 'bb-cache-redis', 'bb-sql-db', 'bb-object-storage', 'bb-message-queue'],
    hint: 'Never add a box unless you can name the exact metric or failure mode that broke without it.',
    edgeCases: [
      'Adding read replicas and forgetting replication lag breaks "user updates profile and refreshes page, sees old name"',
      'Scaling stateless web servers to 50 nodes without monitoring the single primary DB connection limit',
      'Sharding the database prematurely before trying proper indexes, query tuning, caching, and vertical upgrade',
    ],
  },
  {
    kind: 'design',
    id: 'sd-w4-photo-sharing-design',
    week: 4,
    dayIndex: 27,
    slotType: 'sunday',
    title: 'Design a Photo Sharing Service (upload & view path, presigned URLs)',
    difficulty: 'Medium',
    topic: 'Scaling the Stateless Tier',
    pattern: 'Presigned Direct Upload + Async Processing + CDN View Path',
    exerciseType: 'design',
    timeboxMinutes: 50,
    referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
    referenceSource: 'Hello Interview',
    prompt:
      'Design a scalable Photo Sharing Service (like Imgur / core Instagram media pipeline) where users upload photos up to 20 MB, generate responsive thumbnails (small/medium/original), and view photos globally with low latency. Focus heavily on keeping binary bytes OUT of your stateless app tier using presigned URLs.',
    functionalRequirements: [
      'Users upload photos (JPEG/PNG/WebP up to 20 MB) with optional caption and visibility (`public` / `unlisted`).',
      'System automatically validates, strips EXIF GPS privacy data, and generates multiple thumbnail sizes asynchronously.',
      'Users view photos globally by short ID or album URL with fast progressive loading.',
      'Users can delete photos they own (removing metadata + CDN/object access).',
    ],
    nonFunctionalRequirements: [
      'Read-heavy: ~50:1 view-to-upload ratio (10M uploads/day, 500M photo views/day).',
      'View latency: p99 < 150 ms globally via CDN edge caching.',
      'Upload reliability: 99.9%+ durability (99.999999999% object durability via S3) and resumable/retry-safe uploads.',
      'Zero binary upload traffic proxied through stateless API servers (protect app RAM, CPU, and NIC).',
    ],
    estimation:
      'Uploads: 10M/day ÷ 10^5 = 100 uploads/s avg (~300 peak). Avg compressed original ≈ 2 MB (+ ~500 KB thumbnails = 2.5 MB total). Daily storage: 10M × 2.5 MB = 25 TB/day → 5 yrs ≈ 45.6 PB in S3! Views: 500M/day ÷ 10^5 = 5,000 views/s avg (~15,000 peak). Bandwidth if uncached: 5,000 × 500 KB (avg viewed size) = 2.5 GB/s (20 Gbps) — with 95% CDN hit rate, origin egress drops to 125 MB/s (1 Gbps)!',
    coreEntities: [
      'Photo (photoId: PK, ownerId, caption, status: PENDING|PROCESSING|READY|FAILED, visibility, originalKey, variantsJson, createdAt)',
      'UploadIntent (objectKey, contentType, maxBytes, expiresAt) — enforced inside presigned policy',
    ],
    apiSketch: `// Step 1: Request Presigned Upload URL (tiny JSON request to API tier)
POST /v1/photos/upload-url
Body: { "filename": "sunset.jpg", "contentType": "image/jpeg", "sizeBytes": 2400000 }
201 Created -> {
  "photoId": "ph_7k2Qx",
  "uploadUrl": "https://s3.amazonaws.com/uploads/ph_7k2Qx?X-Amz-Signature=...",
  "expiresInSeconds": 300
}

// Step 2: Client uploads binary DIRECTLY to S3 (bypasses app servers!)
PUT <uploadUrl>  (Content-Type: image/jpeg, Content-Length: 2400000)
200 OK

// Step 3: S3 Event Notification -> Queue -> Resize Worker -> DB status = READY
// Step 4: View Path (returns CDN URLs, NEVER raw S3 private URLs)
GET /v1/photos/{photoId}
200 OK -> {
  "status": "READY",
  "urls": { "thumb": "https://cdn.app.io/ph/7k2Qx_sm.webp", "full": "https://cdn.app.io/ph/7k2Qx_lg.webp" }
}`,
    highLevelDesign: [
      'Upload Path (Control Plane vs Data Plane split): Client calls stateless Photo API for a short-lived S3 **presigned URL** (validates auth, quota, MIME type, max byte size) and creates a `PENDING` DB row.',
      'Direct Binary Upload: Client streams the 2–20 MB file straight to S3 staging bucket — stateless API servers NEVER buffer megabytes of image bytes, keeping RAM/NIC lean and cheap.',
      'Async Processing Pipeline: S3 emits an `ObjectCreated` event into a Message Queue (SQS/Kafka). Stateless Image Workers pull jobs idempotently, validate magic bytes, strip EXIF GPS metadata, transcode WebP/JPEG variants (150px, 720px, 1920px), upload variants to public S3 bucket, and mark DB row `READY`.',
      'View Path: Client requests photo metadata (cached in Redis); API returns immutable **CDN URLs** (`cdn.app.io/ph/{id}_lg.webp`) with `Cache-Control: public, max-age=31536000, immutable`. Browser downloads bytes from the nearest CDN edge PoP (<30 ms).',
      'Private/Deleted Photos: for private albums use short-lived CDN Signed URLs/Cookies; for deletes remove DB row, enqueue S3 delete, and trigger CDN purge (or rely on short signed-URL TTL).',
    ],
    deepDives: [
      {
        question: 'Why are presigned URLs so much better than uploading 20 MB photos through your stateless Node/Go/Python API servers?',
        answer:
          'Proxying uploads through API servers doubles network bandwidth (client → API → S3), ties up worker threads/memory for seconds per slow mobile upload, requires giant autoscaling fleets during spikes, and exposes your API tier to slow-loris attacks. Presigned URLs push the entire data plane onto S3’s globally scaled ingress while your API handles only tiny ~500 B control-plane JSON calls. Trade-off: you must validate file integrity (real magic bytes, malware, size) asynchronously after S3 receives the object before publishing it.',
      },
      {
        question: 'What happens if a client requests a presigned URL, uploads to S3, and then crashes before calling "confirm"?',
        answer:
          'Never trust the client solely for the completion callback! Drive processing directly from **S3 ObjectCreated event notifications** sent straight to the queue — even if the user closes their phone the instant the last byte hits S3, thumbnails still generate and the photo transitions to `READY`. Conversely, if the client never finishes uploading, an S3 lifecycle rule automatically purges abandoned `PENDING` staging uploads after 24 hours.',
      },
      {
        question: 'Compare eager thumbnail generation (at upload) vs lazy on-demand resizing (first view via CDN).',
        answer:
          'Eager generation predicts the 3 standard sizes (`thumb`, `medium`, `large`) once in background workers so EVERY viewer gets instant CDN hits, at the cost of extra storage (~25% more) for photos that are never viewed. Lazy resizing (e.g., Cloudflare Images / imgproxy) saves storage for rare sizes, but risks slow cold-start latency and CPU stampedes on viral uploads unless cached aggressively. Eager for the 2–3 core sizes + lazy for exotic aspect ratios is the sweet spot.',
      },
    ],
    buildingBlocks: ['bb-load-balancer', 'bb-api-gateway', 'bb-object-storage', 'bb-cdn', 'bb-message-queue', 'bb-sql-db', 'bb-cache-redis'],
    hint: 'Separate control plane (tiny JSON presigned URL + metadata) from data plane (direct client → S3 upload, CDN → client download), and trigger resizing from S3 events.',
    edgeCases: [
      'Trusting the file extension `.jpg` in the presigned request without inspecting real magic bytes in the async worker (polyglot/malware upload risk)',
      'Forgetting to strip EXIF GPS tags from public photos, accidentally leaking users’ home addresses',
      'Leaving deleted private photos cached indefinitely at CDN edge nodes (issue short-TTL signed URLs or explicit invalidation)',
    ],
  },
];
