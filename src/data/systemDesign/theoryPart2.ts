import type { WeekTheoryModule } from '../types';

export const SD_THEORY_PART_2: WeekTheoryModule[] = [
  // =========================================================================
  // WEEK 5 — CACHING
  // =========================================================================
  {
    week: 5,
    phase: 2,
    prerequisites: [3, 4],
    readMinutes: 20,
    shortLabel: { vi: 'Caching & Đường nóng', en: 'Caching & Hot Paths' },
    mentalModel: {
      vi: 'Caching là nghệ thuật đánh đổi bộ nhớ nhanh (và độ tươi mới của dữ liệu) để rút ngắn độ trễ đọc từ hàng chục ms xuống dưới 1 ms, đồng thời giảm tải gấp 10–100× cho database. Câu hỏi quan trọng nhất không phải "có nên thêm Redis không?" mà là: "Dữ liệu được nạp, hết hạn, làm mất hiệu lực (invalidate) và tự bảo vệ trước stampede như thế nào khi node cache chết?"',
      en: 'Caching trades fast memory (and bounded staleness) to cut read latency from tens of milliseconds to sub-millisecond and shield databases from 10–100× load. The real interview question is never "should we add Redis?" — it is: "How is data populated, evicted, invalidated, and protected from stampedes when keys expire or cache nodes fail?"',
    },
    analogy: {
      vi: 'Giống chiếc bàn làm việc cạnh tủ hồ sơ: những tài liệu đang dùng liên tục được đặt ngay trên mặt bàn (RAM/Redis) để lấy trong 1 giây thay vì đi bộ xuống kho (DB/disk). Nhưng mặt bàn nhỏ (eviction LRU/LFU), bản sao có thể lỗi thời khi kho cập nhật (invalidation), và nếu cả phòng cùng đổ xuống kho khi một tờ giấy bị rơi thì kho sẽ tắc nghẽn (thundering herd).',
      en: 'Like a desk next to a file room: active folders sit on the desk (RAM/Redis) for instant pickup instead of walking down to the archive (DB/disk). Because the desk is small you need eviction (LRU/LFU), copies can go stale when the archive updates (invalidation), and if everyone rushes the archive at once when a sheet disappears, the doorway jams (thundering herd).',
    },
    diagramCaption: {
      vi: 'Luồng Cache-Aside chuẩn: đọc kiểm tra Redis trước, miss thì đọc DB rồi ghi lại kèm TTL có jitter; khi hot key hết hạn, singleflight/lease chỉ cho phép đúng 1 request xuống DB để tránh stampede.',
      en: 'Standard Cache-Aside flow: reads check Redis first, misses fall back to the DB and backfill with a jittered TTL; when a hot key expires, a singleflight/lease allows only one request to hit the DB to prevent a stampede.',
    },
    whenToUse: [
      {
        signal: { vi: 'Đọc >> Ghi (10:1 đến 1000:1), chịu được dữ liệu trễ vài giây', en: 'Read-heavy (10:1 to 1000:1) tolerating bounded staleness' },
        pattern: 'Cache-Aside + TTL Jitter',
        complexity: 'Hit ~0.5ms · Miss DB+fill',
        why: { vi: 'Dễ vận hành nhất, chịu lỗi tốt (cache sập chỉ chậm đi chứ không mất dữ liệu).', en: 'Simplest to operate and resilient (cache outage degrades latency without losing data).' },
      },
      {
        signal: { vi: 'Tần suất ghi cực lớn (counters, metrics, game position) có thể gộp lô', en: 'Very high write rate (counters, telemetry) safe to batch' },
        pattern: 'Write-Back (Write-Behind)',
        complexity: 'Write ~0.5ms · Risk: data loss',
        why: { vi: 'Gom nhiều lần cập nhật cùng key rồi flush định kỳ xuống DB, nhưng cần đánh đổi durability.', en: 'Coalesces repeated writes before flushing to the DB, trading durability for throughput.' },
      },
      {
        signal: { vi: 'Dữ liệu tĩnh hoặc công khai (ảnh, HTML, JSON catalog) phân bố toàn cầu', en: 'Static or public content (media, HTML, catalog JSON) served globally' },
        pattern: 'Multi-layer CDN + Browser Cache',
        complexity: 'Edge ~10–30ms · Offload 90%+',
        why: { vi: 'Đưa dữ liệu ra sát người dùng, giảm cả băng thông lẫn tải ứng dụng gốc.', en: 'Serves closer to users, slashing origin bandwidth and app CPU load.' },
      },
      {
        signal: { vi: 'Xếp hạng thời gian thực Top-K, bảng điểm, feed theo timestamp', en: 'Real-time Top-K leaderboards or timestamp-ordered feeds' },
        pattern: 'Redis Sorted Set (ZSET)',
        complexity: 'O(log N) update/rank',
        why: { vi: 'Skiplist + hashtable cho phép cộng điểm và cắt Top-K cực nhanh ngay trong RAM.', en: 'Skiplist + hash table supports atomic score updates and range slices in memory.' },
      },
      {
        signal: { vi: 'Hot key (bài đăng celebrity) nhận hàng chục nghìn QPS mỗi giây', en: 'Hot key (celebrity post) receiving tens of thousands of QPS' },
        pattern: 'Local L1 Cache + Singleflight Lease',
        complexity: 'L1 ~0.05ms · 1 DB query/window',
        why: { vi: 'Tránh làm bão hòa cả một shard Redis duy nhất lẫn database phía sau.', en: 'Protects both the single Redis shard owning the hot key and the backing database.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Cache-Aside an toàn với Singleflight Lock, Negative Caching & TTL Jitter', en: 'Safe Cache-Aside with Singleflight Lock, Negative Caching & TTL Jitter' },
      code: `import json, random, time

def get_profile(user_id: str, redis, db):
    key = f"user:profile:{user_id}"
    cached = redis.get(key)
    if cached is not None:
        return None if cached == "__NULL__" else json.loads(cached)

    # Acquire short-lived lease to prevent cache stampede on hot keys
    lock_key = f"lock:{key}"
    if redis.set(lock_key, "1", nx=True, ex=3):
        try:
            row = db.query("SELECT id, name, avatar FROM users WHERE id = %s", user_id)
            if row is None:
                # Negative cache stops repeated misses for non-existent IDs (cache penetration)
                redis.set(key, "__NULL__", ex=60 + random.randint(0, 15))
                return None
            # Jitter (+/- 10%) spreads expirations and prevents synchronized avalanches
            ttl = 300 + random.randint(-30, 30)
            redis.set(key, json.dumps(row), ex=ttl)
            return row
        finally:
            redis.delete(lock_key)

    # Waiting readers retry briefly instead of flooding the DB
    time.sleep(0.05)
    retry = redis.get(key)
    return None if retry in (None, "__NULL__") else json.loads(retry)`,
    },
    dryRun: {
      input: '1,000 concurrent GET /users/42 right after key user:profile:42 expires',
      steps: [
        { vi: 'Cả 1,000 request gọi GET user:profile:42 trên Redis và đều nhận cache miss (None).', en: 'All 1,000 requests call GET user:profile:42 on Redis and observe a cache miss (None).' },
        { vi: 'Mỗi request thử SET lock:user:profile:42 "1" NX EX 3; chỉ duy nhất 1 request (Req #1) nhận OK.', en: 'Each attempts SET lock:user:profile:42 "1" NX EX 3; only one request (Req #1) succeeds.' },
        { vi: '999 request còn lại thấy lock đã bị giữ nên sleep 50ms thay vì bắn truy vấn xuống DB.', en: 'The other 999 requests see the lock is held and sleep 50ms instead of querying the DB.' },
        { vi: 'Req #1 đọc DB trong ~8ms, ghi kết quả vào Redis kèm TTL = 300 ± 30s (ví dụ 317s), rồi xóa lock.', en: 'Req #1 reads the DB in ~8ms, writes Redis with TTL = 300 ± 30s (e.g. 317s), and releases the lock.' },
        { vi: '999 request tỉnh dậy, retry GET và đều trúng cache (hit ~0.5ms). DB chỉ nhận đúng 1 truy vấn thay vì 1,000.', en: 'The 999 waiters wake up, retry GET, and all hit cache (~0.5ms). DB sees 1 query instead of 1,000.' },
      ],
      output: 'DB QPS = 1 (down from 1,000); P99 read latency stays ~52ms during refill, ~0.5ms thereafter.',
    },
    pitfalls: [
      { vi: 'Đặt cùng một TTL cứng (ví dụ 3600s) cho hàng triệu key được nạp cùng lúc → hết giờ toàn bộ key đồng loạt hết hạn gây cache avalanche đánh sập DB.', en: 'Setting an identical fixed TTL (e.g. 3600s) on batch-warmed keys → synchronized expiration triggers a cache avalanche that knocks over the DB.' },
      { vi: 'Cập nhật DB rồi cập nhật (SET) cache thay vì xóa (DELETE) cache → hai request ghi song song hoàn tất ngược thứ tự sẽ để lại dữ liệu cũ vĩnh viễn trong cache.', en: 'Updating the cache (SET) instead of deleting (DELETE) on writes → two concurrent writes completing out of order leave stale data stuck in cache.' },
      { vi: 'Quên xử lý cache penetration (truy vấn ID không tồn tại liên tục lọt thẳng xuống DB); cần negative caching TTL ngắn hoặc Bloom filter đặt trước DB.', en: 'Ignoring cache penetration (repeated queries for non-existent IDs bypassing cache straight to the DB); add short-TTL negative caching or a Bloom filter.' },
      { vi: 'Thiết kế hệ thống phụ thuộc hoàn toàn vào hit ratio 99%: khi deploy hoặc failover làm cache lạnh (cold start), database không đủ dung lượng chịu tải đột ngột.', en: 'Assuming 99% cache hit rate forever: during a cold start or cluster failover, the DB collapses if you never sized fallback capacity or warm-up procedures.' },
      { vi: 'Nhầm lẫn giữa TTL dài và tốc độ thay đổi dữ liệu hoặc quên tính dung lượng RAM khi lưu cả payload JSON thừa khiến Redis bị eviction liên tục.', en: 'Storing bloated JSON payloads with long TTLs until Redis RAM fills up and churns via constant eviction, silently tanking hit ratio.' },
    ],
    deepDiveSections: [
      {
        id: 'sd-w5-patterns',
        title: {
          vi: 'Chiến lược đọc/ghi: Cache-Aside, Read/Write-Through & Write-Back',
          en: 'Read/Write Strategies: Cache-Aside, Read/Write-Through & Write-Back',
        },
        explanation: {
          vi: 'Bốn mẫu tương tác giữa ứng dụng, cache và database quyết định cả độ trễ đọc/ghi lẫn mức độ phức tạp khi có lỗi. Cache-Aside (lazy loading) để ứng dụng tự điều phối hai bước đọc/ghi, nên phổ biến nhất trong thực tế vì chịu lỗi tốt và chỉ cache dữ liệu thực sự được đọc. Ngược lại, Read-Through/Write-Through giao trách nhiệm đọc/ghi DB cho lớp cache, còn Write-Back ghi nhanh vào RAM rồi đẩy bất đồng bộ xuống DB để đạt thông lượng ghi cực cao nhưng chấp nhận rủi ro mất dữ liệu nếu cache sập trước khi flush.',
          en: 'Four interaction patterns between app, cache, and DB govern both latency and failure behavior. Cache-Aside (lazy loading) puts the app in charge of reading and populating cache, making it the production default because only requested keys consume RAM and cache outages remain recoverable. Read-Through/Write-Through delegate DB I/O to the cache layer itself, while Write-Back acknowledges writes in RAM and flushes asynchronously to the DB for extreme write throughput at the cost of potential data loss on crashes.',
        },
        bullets: [
          {
            vi: 'Cache-Aside: đọc miss → app đọc DB → app SET cache. Khi ghi: app cập nhật DB trước rồi DELETE cache (an toàn hơn SET đè).',
            en: 'Cache-Aside: on read miss, app queries DB and populates cache. On write, update DB first then DELETE cache key (safer than overwriting).',
          },
          {
            vi: 'Write-Through: mỗi lần ghi đi đồng bộ qua cả cache lẫn DB nên độ trễ ghi cộng dồn cả hai, đổi lại cache không bao giờ lạnh đối với dữ liệu vừa ghi.',
            en: 'Write-Through: every write synchronously updates cache and DB, adding write latency in exchange for keeping newly written keys warm and consistent.',
          },
          {
            vi: 'Write-Back (Write-Behind): cực hợp cho bộ đếm lượt xem, vị trí game hoặc batching ghi, nhưng bắt buộc có phương án phục hồi (WAL/AOF hoặc chấp nhận mất vài giây cuối).',
            en: 'Write-Back (Write-Behind): ideal for view counters, game state, or write coalescing, provided you either persist a WAL/AOF or accept losing the last few seconds.',
          },
          {
            vi: 'Cache Warming: với sự kiện biết trước (flash sale, trang chủ sau deploy), chủ động nạp trước hot key theo lô thay vì để người dùng đầu tiên gánh độ trễ lạnh.',
            en: 'Cache Warming: for predictable spikes (flash sales, post-deploy homepage), proactively preload hot keys in batches instead of letting early users suffer cold misses.',
          },
        ],
        keyInsight: {
          vi: 'Hãy chọn Cache-Aside + DELETE-on-write làm mặc định trong phỏng vấn, và chỉ chuyển sang Write-Back khi bạn nói rõ cơ chế gộp lô và kịch bản mất dữ liệu nếu node cache mất điện.',
          en: 'Default to Cache-Aside with DELETE-on-write in interviews, and only reach for Write-Back when you explicitly explain batching semantics and crash-loss trade-offs.',
        },
        complexityTable: [
          {
            operation: 'Cache-Aside',
            average: 'Read hit ~0.5ms',
            worst: 'Miss = Cache + DB + Set',
            note: { vi: 'Phổ biến nhất; cache lỗi vẫn fallback DB', en: 'Most common; gracefully falls back on cache failure' },
          },
          {
            operation: 'Read-Through',
            average: 'Read hit ~0.5ms',
            worst: 'Miss handled by cache',
            note: { vi: 'Code app gọn nhưng gắn chặt cache với DB', en: 'Simpler app code; couples cache layer to DB' },
          },
          {
            operation: 'Write-Through',
            average: 'Write = Cache + DB',
            worst: 'Slow writes, warm reads',
            note: { vi: 'Ít cache miss khi đọc dữ liệu vừa ghi', en: 'High read hit rate for freshly written data' },
          },
          {
            operation: 'Write-Back',
            average: 'Write ~0.5ms (async)',
            worst: 'Data loss on crash',
            note: { vi: 'Gộp ghi tốt nhất; cần durability rõ ràng', en: 'Best write coalescing; needs durability story' },
          },
        ],
      },
      {
        id: 'sd-w5-eviction-redis',
        title: {
          vi: 'Eviction (LRU / LFU) & Dung lượng bộ nhớ trong Redis',
          en: 'Eviction Policies (LRU / LFU) & Redis Memory Sizing',
        },
        explanation: {
          vi: 'RAM đắt hơn SSD khoảng 10–20× nên cache luôn có giới hạn dung lượng (thường giữ tập dữ liệu nóng — nguyên lý Pareto 80/20: ~20% dữ liệu phục vụ ~80% traffic). Khi bộ nhớ chạm `maxmemory`, Redis áp dụng chính sách eviction để chọn key hy sinh. LRU (Least Recently Used) loại key lâu chưa được truy cập, còn LFU (Least Frequently Used) giữ lại những key thực sự phổ biến dài hạn dù thỉnh thoảng bị quét một loạt key lạ.',
          en: 'RAM costs roughly 10–20× more than SSD, so caches are always bounded to hold the hot working set (the 80/20 rule: ~20% of keys serve ~80% of traffic). When usage hits `maxmemory`, Redis picks victims via an eviction policy. LRU evicts the least recently accessed key, while LFU defends long-term popular keys against one-off sequential scans that would otherwise pollute an LRU cache.',
        },
        bullets: [
          {
            vi: 'Redis triển khai *approximated LRU* bằng cách lấy mẫu ngẫu nhiên vài key (mặc định `maxmemory-samples 5`) rồi loại key cũ nhất trong mẫu — tiết kiệm RAM hơn danh sách liên kết kép toàn cục.',
            en: 'Redis uses *approximated LRU* by sampling a handful of keys (`maxmemory-samples 5` by default) and evicting the oldest — avoiding the memory overhead of a global doubly-linked list.',
          },
          {
            vi: 'Các chế độ phổ biến: `allkeys-lru` (cache thuần túy), `allkeys-lfu` (phân phối có hot key lệch mạnh), `volatile-ttl` (chỉ loại key có TTL sắp hết), `noeviction` (dùng khi Redis làm store/queue không được mất key).',
            en: 'Key modes: `allkeys-lru` (general cache), `allkeys-lfu` (skewed popularity), `volatile-ttl` (evict soonest-expiring keys only), `noeviction` (when Redis stores critical state or queues).',
          },
          {
            vi: 'Ước lượng RAM đừng quên overhead: mỗi key Redis kèm ~50–100 bytes metadata, và cần chừa headroom ~30–40% cho fragmentation, AOF/RDB fork (copy-on-write) và đỉnh traffic.',
            en: 'Memory sizing must include overhead: ~50–100 bytes per Redis key plus 30–40% headroom for fragmentation, snapshot copy-on-write forks, and traffic bursts.',
          },
        ],
        keyInsight: {
          vi: 'Nếu một job analytics quét toàn bộ catalog một lần vào ban đêm, `allkeys-lru` sẽ đẩy sạch hot key ra khỏi cache; `allkeys-lfu` hoặc cache riêng theo mục đích sẽ giải quyết triệt để.',
          en: 'A single overnight batch scan will thrash an `allkeys-lru` cache and evict your hot keys; `allkeys-lfu` or workload-isolated cache pools prevent scan pollution.',
        },
        codeExample: {
          title: { vi: 'Cấu hình Redis cache tối ưu & cấu trúc Sorted Set Leaderboard', en: 'Production Redis Cache Config & ZSET Leaderboard' },
          complexity: 'ZADD/ZRANK O(log N) · ZREVRANGE O(log N + K)',
          code: `# redis.conf — pure caching cluster
maxmemory 24gb
maxmemory-policy allkeys-lfu
maxmemory-samples 10
lazyfree-lazy-eviction yes  # avoid blocking main thread when dropping big values

# Real-time Leaderboard commands (O(log N))
ZINCRBY leaderboard:daily:2027-03-15 50 "user:901"
ZREVRANGE leaderboard:daily:2027-03-15 0 9 WITHSCORES
ZREVRANK leaderboard:daily:2027-03-15 "user:901"`,
        },
      },
      {
        id: 'sd-w5-invalidation',
        title: {
          vi: 'Cache Invalidation, Race Conditions & Cơ chế Lease',
          en: 'Cache Invalidation, Race Conditions & Leases',
        },
        explanation: {
          vi: 'Lỗi khó nhất trong caching là dữ liệu cũ (stale data) do thứ tự xen kẽ giữa luồng đọc miss và luồng ghi cập nhật. Ngay cả khi dùng DELETE-on-write, vẫn tồn tại cửa sổ race hiếm gặp: Reader A đọc miss và nhận giá trị cũ `v1` từ DB, Writer B cập nhật DB lên `v2` và xóa cache (lúc đó cache đang rỗng), rồi Reader A chậm trễ mới ghi `v1` vào cache. Facebook giải quyết lỗi này trong Memcache bằng **lease token** 64-bit: token bị vô hiệu ngay khi có `delete` chen vào giữa.',
          en: 'The hardest caching bug is persistent stale data caused by interleaved reads and writes. Even with DELETE-on-write, a narrow race exists: Reader A misses and loads old `v1` from the DB, Writer B updates the DB to `v2` and deletes the (empty) cache key, and delayed Reader A writes stale `v1` back into cache. Facebook solved this in Memcache with a 64-bit **lease token** invalidated whenever a `delete` arrives in between.',
        },
        bullets: [
          {
            vi: 'Đa vùng (multi-region): dữ liệu ghi ở region A có thể đến replica DB ở region B sau vài chục ms. Facebook dùng `mcrouter`/invalidation daemon phát từ binlog MySQL (hoặc Debezium CDC) để đảm bảo xóa cache xảy ra *sau khi* replica bắt kịp.',
            en: 'Multi-region invalidation: a write in Region A reaches Region B DB replicas tens of ms later. Tailing the DB binlog (CDC) triggers cache deletes reliably without coupling app services to every cache cluster.',
          },
          {
            vi: 'Key versioning / immutable keys: thay vì xóa key khó đồng bộ ở CDN, nhúng version hoặc hash nội dung vào URL/key (ví dụ `avatar:u42:v7` hoặc `app.a1b2c3.js`).',
            en: 'Key versioning (immutable keys): instead of purging CDN caches globally, embed a version or content hash into keys/URLs (e.g. `avatar:u42:v7` or `app.a1b2c3.js`).',
          },
          {
            vi: 'Stale-While-Revalidate (SWR): trả ngay bản cache hơi cũ cho người dùng trong khi một worker nền âm thầm làm mới — giữ P99 mượt tuyệt đối.',
            en: 'Stale-While-Revalidate (SWR): serve slightly stale bytes instantly while one background task refreshes asynchronously — keeping tail latency flat.',
          },
        ],
        keyInsight: {
          vi: 'Cache nhất quán tuyệt đối trong hệ phân tán vừa đắt vừa mong manh; hãy luôn đặt một TTL hữu hạn làm "lưới an toàn" để giới hạn thời gian tồn tại tối đa của dữ liệu lỗi thời nếu một lệnh DELETE bị rớt.',
          en: 'Perfect cache consistency across distributed writers is fragile and expensive; always attach a finite TTL as a safety net bounding staleness whenever a DELETE message is dropped.',
        },
      },
      {
        id: 'sd-w5-stampede-hotkeys',
        title: {
          vi: 'Stampede, Thundering Herd, Hot Keys & Đa tầng Cache',
          en: 'Stampede, Thundering Herd, Hot Keys & Multi-Layer Caching',
        },
        explanation: {
          vi: 'Khi cache lớn lên, ba sự cố kinh điển sẽ xuất hiện: **Stampede** (1 hot key hết hạn kéo 10,000 request đập xuống DB), **Hot Key** (1 key nằm trên 1 shard Redis nhận vượt quá băng thông/CPU một máy), và **Avalanche** (cả cụm cache khởi động lại hoặc nhiều key hết hạn cùng giây). Cách phòng thủ là xếp chồng đa tầng: Browser/CDN hấp thụ traffic công khai, L1 in-memory cache trong app gánh top-100 hot key (TTL 1–5s), L2 Redis cluster gánh working set lớn, và singleflight/lease chặn dòng miss trước khi chạm DB.',
          en: 'At scale, three classic failures hit caches: **Stampede** (one hot key expires and sends 10,000 misses to the DB), **Hot Key** (one key saturates the single Redis shard owning it), and **Avalanche** (a cluster restart or synchronized TTL expiration wipes many keys at once). Defense relies on layered caching: Browser/CDN absorb public reads, a tiny L1 in-process cache shields top-100 hot keys (1–5s TTL), L2 Redis serves the main working set, and singleflight/leases collapse concurrent misses before the DB.',
        },
        bullets: [
          {
            vi: 'Khắc phục Hot Key trên Redis: thêm L1 local cache ở app server, hoặc nhân bản key thành `hot:{id}:shard_0..k` và chọn ngẫu nhiên một bản sao khi đọc (đổi lại phải xóa `k` bản khi ghi).',
            en: 'Mitigating Redis hot keys: front them with a short-TTL local L1 cache, or replicate the key across `hot:{id}:shard_0..k` and pick one randomly on read (updating/deleting all `k` copies on write).',
          },
          {
            vi: 'Probabilistic Early Expiration (XFetch): trước khi TTL thật kết thúc, mỗi request tính xác suất làm mới sớm theo độ trễ đọc DB và tần suất truy cập — triệt tiêu stampede không cần distributed lock.',
            en: 'Probabilistic Early Expiration (XFetch): as expiry nears, requests probabilistically refresh early weighted by recompute cost — preventing stampedes without needing a distributed lock.',
          },
          {
            vi: 'Gutter pool (từ bài báo Memcache Facebook): dành riêng 1% fleet cache làm tầng dự phòng khi server cache chính hỏng, tránh đổ thẳng toàn bộ miss xuống MySQL.',
            en: 'Gutter pool (from Facebook’s Memcache paper): dedicate ~1% of cache servers as an overflow tier for failed hosts so traffic doesn’t slam MySQL.',
          },
        ],
        keyInsight: {
          vi: 'Phân biệt rõ ba tên gọi khi phỏng vấn: **Stampede** (1 key hết hạn), **Avalanche** (nhiều key hết hạn hoặc cluster sập), **Penetration** (key không tồn tại) — mỗi lỗi có một giải pháp đặc trưng.',
          en: 'Name the exact failure mode in interviews: **Stampede** (one hot key expires → lease/singleflight), **Avalanche** (many keys expire / cluster down → TTL jitter + fallback), **Penetration** (missing keys → negative cache / Bloom filter).',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w5-q1',
        quote: {
          vi: 'Trong hệ thống quy mô lớn của Facebook, cơ chế lease 64-bit giới hạn mỗi hot key tối đa một token mỗi 10 giây, kéo đỉnh truy vấn DB từ khoảng 17.000 QPS xuống chỉ còn ~1.300 QPS đồng thời chặn lỗi ghi đè dữ liệu cũ (stale set).',
          en: 'In Facebook’s Memcache paper (NSDI 2013), issuing at most one 64-bit lease token per key every 10 seconds cut peak DB query rates during thundering herds from ~17,000 QPS to ~1,300 QPS while blocking stale sets.',
        },
        takeaway: {
          vi: 'Diễn giải từ bài báo gốc: một cơ chế token nhỏ gắn với thao tác miss + delete giải quyết cùng lúc cả hai vấn đề lớn nhất của Cache-Aside.',
          en: 'Paraphrased from the NSDI 2013 paper: one lightweight token bound to miss + delete solves both stale sets and thundering herds in cache-aside.',
        },
        sourceName: 'USENIX NSDI 2013 (Meta)',
        articleTitle: 'Scaling Memcache at Facebook',
        url: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
        resourceId: 'sd-memcache-fb',
      },
      {
        id: 'sd-w5-q2',
        quote: {
          vi: 'AWS Builders’ Library nhấn mạnh rằng khi thêm cache, service dần phụ thuộc sống còn vào hit ratio; thêm random jitter vào TTL và dùng request coalescing là bắt buộc để tránh sự cố dây chuyền khi key hết hạn đồng loạt.',
          en: 'The AWS Builders’ Library warns that services quietly become dependent on cache hit ratios; adding jitter to TTLs and coalescing concurrent misses are essential defenses against cascading outages when keys expire.',
        },
        takeaway: {
          vi: 'Luôn kiểm tra "nếu cache lạnh 100% thì chuyện gì xảy ra?" trước khi đẩy cấu hình cache lên production.',
          en: 'Paraphrased guidance: always stress-test what happens to the backing DB when the cache is 0% warm.',
        },
        sourceName: 'AWS Builders’ Library',
        articleTitle: 'Caching Challenges and Strategies',
        url: 'https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies',
        resourceId: 'sd-aws-caching',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w5-quiz-1',
        question: {
          vi: 'Tại sao mô hình Cache-Aside thường chọn `UPDATE DB` rồi `DELETE cache`, thay vì `UPDATE DB` rồi `SET cache`?',
          en: 'Why does Cache-Aside prefer `UPDATE DB` then `DELETE cache` over `UPDATE DB` then `SET cache`?',
        },
        answer: {
          vi: 'Nếu dùng `SET cache`, hai writer đồng thời W1 (ghi giá trị cũ) và W2 (ghi giá trị mới) có thể cập nhật DB theo thứ tự W1→W2 nhưng mạng chậm làm lệnh `SET cache` đến theo thứ tự W2→W1, khiến cache kẹt ở giá trị cũ vĩnh viễn. `DELETE cache` có tính idempotent và buộc lần đọc tiếp theo lấy lại trạng thái mới nhất từ DB (kết hợp TTL làm lưới an toàn).',
          en: 'With `SET cache`, two concurrent writers W1 (older) and W2 (newer) can commit to the DB as W1→W2 while network delays deliver their cache writes as W2→W1, leaving the cache permanently stale. `DELETE` is idempotent and forces the next read to reload the latest committed value from the DB.',
        },
      },
      {
        id: 'sd-w5-quiz-2',
        question: {
          vi: 'Kẻ tấn công liên tục gọi `GET /users/99999999` (user không tồn tại) 5,000 lần/giây. TTL jitter và singleflight không ngăn được lưu lượng này về lâu dài — bạn thêm lớp bảo vệ nào?',
          en: 'An attacker sends 5,000 req/s for `GET /users/99999999` (non-existent IDs). TTL jitter alone won’t stop sustained misses — what do you add?',
        },
        answer: {
          vi: 'Kết hợp hai kỹ thuật: (1) **Negative caching** — lưu giá trị sentinel (`__NULL__`) trong Redis với TTL ngắn (30–60s) để chặn các ID giả lặp lại; (2) **Bloom filter** đặt trước DB (hoặc validate định dạng/rate limit ở API gateway) để từ chối tức thì hàng triệu ID ngẫu nhiên chưa từng tồn tại mà không tốn RAM cache.',
          en: 'Combine (1) **Negative caching** — store a sentinel (`__NULL__`) with a short TTL (30–60s) for repeated bogus IDs, and (2) a **Bloom filter** (plus request validation / rate limiting at the API gateway) to reject millions of random non-existent IDs without polluting cache RAM.',
        },
      },
      {
        id: 'sd-w5-quiz-3',
        question: {
          vi: 'Một bài đăng của người nổi tiếng (hot key) đạt 80,000 QPS, vượt quá khả năng xử lý của đúng một shard Redis chứa key đó. Bạn giải quyết như thế nào?',
          en: 'A celebrity post (hot key) hits 80,000 QPS, saturating the single Redis shard that owns it. How do you relieve that shard?',
        },
        answer: {
          vi: 'Có ba bước leo thang: (1) Đặt một **local L1 in-memory cache** ngắn hạn (TTL 1–5s) ngay trên mỗi app server để 99% read không rời khỏi process; (2) **Replicate hot key** ra `K` shard Redis khác nhau (`post:{id}#0..K-1`) và app chọn ngẫu nhiên khi đọc; (3) Với nội dung công khai/tĩnh, đẩy thẳng ra **CDN edge** kèm `s-maxage` + `stale-while-revalidate`.',
          en: 'Escalate in three steps: (1) Add a short-TTL **local L1 in-process cache** (1–5s) on each app server so most reads never cross the network; (2) **Replicate the hot key** across `K` Redis shards (`post:{id}#0..K-1`) and read one randomly; (3) For public content, push straight to **CDN edge** with `s-maxage` and `stale-while-revalidate`.',
        },
      },
    ],
    resourceIds: ['sd-aws-caching', 'sd-memcache-fb', 'sd-redis-docs', 'sd-hello-core-concepts', 'sd-ddia'],
  },

  // =========================================================================
  // WEEK 6 — PARTITIONING & REPLICATION
  // =========================================================================
  {
    week: 6,
    phase: 2,
    prerequisites: [3],
    readMinutes: 22,
    shortLabel: { vi: 'Phân mảnh & Nhân bản', en: 'Partitioning & Replication' },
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
        signal: { vi: 'Tải đọc cao (90%+), ghi tập trung vừa phải, cần SQL ACID', en: 'Read-heavy (90%+), moderate writes, need SQL ACID' },
        pattern: 'Leader-Follower + Read Replicas',
        complexity: 'Read scales O(R) · Write O(1)',
        why: { vi: 'Dễ triển khai và giữ mô hình transaction đơn giản ở leader.', en: 'Simple to operate while preserving clean single-node transactions on the leader.' },
      },
      {
        signal: { vi: 'Ghi phân tán nhiều lục địa, cần độ trễ ghi nội vùng thấp', en: 'Multi-region writes needing low local write latency' },
        pattern: 'Multi-Leader Replication',
        complexity: 'Low local latency · Conflict risk',
        why: { vi: 'Mỗi region nhận ghi cục bộ nhưng phải giải quyết xung đột (LWW/CRDT/merge).', en: 'Each region accepts local writes at the cost of handling concurrent write conflicts.' },
      },
      {
        signal: { vi: 'Ưu tiên luôn ghi được (always-on), chấp nhận nhất quán cuối cùng', en: 'Always-writable availability with tunable eventual consistency' },
        pattern: 'Leaderless + Quorum (N, R, W)',
        complexity: 'R + W > N overlap',
        why: { vi: 'Không có điểm lỗi leader duy nhất; dùng hinted handoff & anti-entropy để hội tụ.', en: 'No single leader bottleneck; hinted handoff and anti-entropy repair divergent replicas.' },
      },
      {
        signal: { vi: 'Cần thêm/bớt node storage mà không phải di chuyển lại toàn bộ key', en: 'Add/remove storage nodes without moving every key' },
        pattern: 'Consistent Hashing + Vnodes',
        complexity: 'Moves ~K/N keys · O(log V) lookup',
        why: { vi: 'Chỉ khoảng 1/N lượng key phải di dời khi thay đổi kích thước cụm.', en: 'Only ~1/N keys relocate during cluster scaling, and vnodes curb hot-spot skew.' },
      },
      {
        signal: { vi: 'Truy vấn theo khoảng thời gian/ID (range scan) rất phổ biến', en: 'Frequent range scans over timestamp or sequential IDs' },
        pattern: 'Range Partitioning (or Compound Key)',
        complexity: 'Fast range scan · Risk: write hot spot',
        why: { vi: 'Giữ key kề nhau trên cùng shard, nhưng cần salt/prefix nếu toàn bộ write đổ vào tail.', en: 'Keeps adjacent keys co-located, though hot-tail writes need salting or composite keys.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Vòng Consistent Hashing với Virtual Nodes (Python)', en: 'Consistent Hashing Ring with Virtual Nodes (Python)' },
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
        { vi: 'Coordinator tính hash("cart:u9") và tìm preference list gồm 3 node vật lý đầu tiên: [B, C, D].', en: 'Coordinator hashes "cart:u9" and derives the clockwise preference list: [B, C, D].' },
        { vi: 'Ghi v2 tới B (ACK OK), tới C (timeout — node C đang lỗi), và tới D (ACK OK).', en: 'Coordinator sends v2 to B (ACK OK), C (timeout — unreachable), and D (ACK OK).' },
        { vi: 'Sloppy quorum: node E kế tiếp tạm nhận bản ghi v2 kèm nhãn hint "cho node C" (hinted handoff), nên đủ W=2 (thậm chí 3) ACK → trả thành công cho client.', en: 'Sloppy quorum: backup node E accepts v2 tagged with a hint for C (hinted handoff), satisfying W=2 and returning success.' },
        { vi: 'Client tiếp theo gọi GET("cart:u9") với R=2: coordinator đọc từ B (v2) và D (v2) — vì R+W = 4 > 3 nên luôn giao nhau ít nhất 1 node có v2.', en: 'A subsequent GET("cart:u9") with R=2 reads from B (v2) and D (v2); R+W = 4 > 3 guarantees overlap with the latest write.' },
        { vi: 'Khi node C sống lại, node E chuyển trả bản ghi v2 về C; Merkle tree anti-entropy chạy nền rà soát và vá mọi sai lệch còn sót.', en: 'When C recovers, E replays the hinted write to C; background Merkle-tree anti-entropy reconciles any remaining drift.' },
      ],
      output: 'Write succeeds despite node C outage; strict read returns v2 (under non-sloppy quorum).',
    },
    pitfalls: [
      { vi: 'Dùng `hash(key) % N` cố định để shard: khi thêm 1 node từ N=10 lên 11, khoảng ~91% key đổi vị trí cùng lúc, gây bão di chuyển dữ liệu và cache miss toàn hệ thống.', en: 'Sharding via naive `hash(key) % N`: growing from 10 to 11 nodes remaps ~91% of keys, triggering a massive data migration and cache miss storm.' },
      { vi: 'Quên hiện tượng **replication lag** khi định tuyến read-after-write sang read replica bất đồng bộ → user vừa đăng bài xong F5 lại không thấy bài của chính mình.', en: 'Forgetting **replication lag** when routing immediate reads to async replicas → users refresh right after posting and briefly cannot see their own update.' },
      { vi: 'Chọn shard key không đều (ví dụ `country` hay `created_date` tăng dần): một shard chứa toàn bộ traffic của Mỹ hoặc ngày hôm nay thành hot partition trong khi các shard khác rảnh rỗi.', en: 'Picking a skewed shard key (like `country` or monotonically increasing `created_date`): one hot partition saturates while other shards sit idle.' },
      { vi: 'Tin rằng `R + W > N` LUÔN đảm bảo tính linearizable trong mọi trường hợp — thực tế, nếu có sloppy quorum, network partition hoặc đồng hồ lệch khi LWW ghi đè, vẫn có thể xảy ra stale read.', en: 'Assuming `R + W > N` always gives linearizability — sloppy quorums, concurrent writes, network partitions, and clock-skewed LWW can still return stale values.' },
      { vi: 'Split-brain trong leader-follower: khi failover vội mà leader cũ chưa thực sự chết, cả hai cùng nhận ghi và ghi đè dữ liệu của nhau nếu thiếu quorum/fencing.', en: 'Split-brain during failover: if an old leader stays alive after a new one is promoted without quorum/fencing, both accept diverging writes.' },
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
            note: { vi: 'Mặc định cho hầu hết app OLTP', en: 'Default choice for most OLTP systems' },
          },
          {
            operation: 'Single-Leader (Semi-Sync)',
            average: 'Write +1 RTT · RPO ≈ 0',
            worst: 'Failover promotes sync follower',
            note: { vi: 'An toàn hơn mà không khóa toàn cụm', en: 'Strong durability without blocking on all followers' },
          },
          {
            operation: 'Multi-Leader',
            average: 'Local DC write latency',
            worst: 'Write conflicts to resolve',
            note: { vi: 'Hợp đa vùng địa lý / offline-first', en: 'Best for multi-region or offline-first apps' },
          },
          {
            operation: 'Leaderless (Dynamo)',
            average: 'Always writable (W=1/2)',
            worst: 'Stale reads / sibling merge',
            note: { vi: 'Không có leader failover pause', en: 'No single leader failover interruption' },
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
    resourceIds: ['sd-dynamo-paper', 'sd-consistent-hashing', 'sd-ddia', 'sd-hello-core-concepts', 'sd-primer'],
  },

  // =========================================================================
  // WEEK 7 — ASYNC PROCESSING & MESSAGING
  // =========================================================================
  {
    week: 7,
    phase: 2,
    prerequisites: [4],
    readMinutes: 20,
    shortLabel: { vi: 'Xử lý bất đồng bộ & Messaging', en: 'Async Processing & Messaging' },
    mentalModel: {
      vi: 'Không phải công việc nào cũng cần hoàn tất trước khi trả HTTP `200 OK`. Message queue và event log cắt rời (decouple) producer nhanh khỏi consumer chậm, làm phẳng đỉnh tải (shock absorber), cô lập lỗi và cho phép nhiều dịch vụ hạ nguồn tiêu thụ cùng một sự kiện độc lập. Quy luật vàng của mạng: hãy thiết kế theo giả định **at-least-once delivery** và làm mọi consumer trở nên **idempotent**.',
      en: 'Not every side effect belongs inside the synchronous HTTP `200 OK` path. Message queues and event logs decouple fast producers from slower consumers, absorb traffic spikes, isolate downstream outages, and let multiple subscribers react independently. The golden rule of distributed messaging: assume **at-least-once delivery** and make every consumer **idempotent**.',
    },
    analogy: {
      vi: 'Message Queue (SQS/RabbitMQ) giống phiếu gọi món trong bếp: món nấu xong là xé phiếu bỏ đi. Event Log (Kafka) giống cuốn sổ cái ghi tuần tự không bao giờ xé trang: cả kế toán, kho lẫn thống kê đều có thể cầm dấu trang (offset) riêng đọc đi đọc lại cùng một cuốn sổ theo tốc độ của mình.',
      en: 'A Message Queue (SQS/RabbitMQ) is a kitchen order ticket: once cooked, the ticket is thrown away. An Event Log (Kafka) is an append-only ledger book: accounting, inventory, and analytics each hold their own bookmark (offset) and replay the same ledger independently at their own pace.',
    },
    diagramCaption: {
      vi: 'Transactional Outbox đảm bảo cập nhật DB và sự kiện cùng commit nguyên tử; CDC đẩy sự kiện vào Kafka partitions theo key; mỗi consumer group đọc song song và chuyển message lỗi lặp lại sang DLQ.',
      en: 'The Transactional Outbox commits domain state and event rows atomically; CDC publishes events into keyed Kafka partitions; consumer groups process in parallel and route poison messages to a DLQ.',
    },
    whenToUse: [
      {
        signal: { vi: 'Giao việc độc lập (gửi email, nén video, resize ảnh) và xóa sau khi xong', en: 'Point-to-point background tasks deleted once processed' },
        pattern: 'Work Queue (SQS / RabbitMQ)',
        complexity: 'Visibility timeout + DLQ',
        why: { vi: 'Không cần replay lịch sử; tự cân bằng tải giữa các worker và scale tự nhiên.', en: 'No replay needed; distributes work across competing workers cleanly.' },
      },
      {
        signal: { vi: 'Nhiều service cùng nghe 1 sự kiện, cần replay & giữ thứ tự theo key', en: 'Fan-out to many subscribers, replayable history, per-key order' },
        pattern: 'Partitioned Log (Kafka)',
        complexity: 'Ordered per partition',
        why: { vi: 'Append-only log cho thông lượng cực cao và lưu giữ dài ngày để replay.', en: 'Append-only disk log delivers high throughput and multi-day replayability.' },
      },
      {
        signal: { vi: 'Phải cập nhật DB VÀ bắn sự kiện không bao giờ bị lệch/mất (dual-write)', en: 'Update DB AND emit event reliably without dual-write bugs' },
        pattern: 'Transactional Outbox + CDC',
        complexity: 'Atomic local DB commit',
        why: { vi: 'Ghi cả bản ghi nghiệp vụ và dòng `outbox` trong cùng 1 ACID transaction.', en: 'Writes business state and event payload in a single atomic DB transaction.' },
      },
      {
        signal: { vi: 'Consumer bị nghẽn hoặc gặp dữ liệu lỗi (poison pill) chặn cả hàng đợi', en: 'Slow downstream or poison-pill message stalling a queue' },
        pattern: 'Retry w/ Backoff + Jitter + DLQ',
        complexity: 'Isolate after N attempts',
        why: { vi: 'Tách riêng message lỗi ra Dead-Letter Queue để luồng chính tiếp tục chạy bình thường.', en: 'Quarantines unprocessable messages in a DLQ so healthy traffic keeps flowing.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Transactional Outbox + Idempotent Consumer Skeleton', en: 'Transactional Outbox + Idempotent Consumer Skeleton' },
      code: `-- Step 1: Atomic DB write (NO dual-write to Kafka inside request!)
BEGIN;
  INSERT INTO orders (id, user_id, total_cents, status)
  VALUES ('ord_901', 'u_42', 4900, 'CREATED');

  INSERT INTO outbox_events (event_id, aggregate_id, topic, payload)
  VALUES ('evt_771', 'ord_901', 'orders.created', '{"orderId":"ord_901","userId":"u_42"}');
COMMIT;

# Step 2: Idempotent Kafka Consumer (safe under at-least-once replay)
def handle_order_created(event: dict, db, mailer):
    event_id = event["event_id"]
    # Claim event atomically before running side effect
    with db.transaction():
        inserted = db.execute(
            "INSERT INTO processed_events (event_id) VALUES (%s) ON CONFLICT DO NOTHING",
            event_id,
        )
        if inserted.rowcount == 0:
            return  # Duplicate delivery — skip cleanly
        db.execute("UPDATE user_stats SET orders = orders + 1 WHERE user_id = %s", event["userId"])
    mailer.send_receipt(event["orderId"], idempotency_key=event_id)`,
    },
    dryRun: {
      input: 'POST /orders creates ord_901; network drops right after consumer updates user_stats, before Kafka offset commit.',
      steps: [
        { vi: 'Order service commit đồng thời dòng `orders` và `outbox_events` (`evt_771`) trong cùng 1 transaction Postgres.', en: 'Order service commits both the `orders` row and `outbox_events` (`evt_771`) in one Postgres transaction.' },
        { vi: 'Debezium CDC đọc WAL của Postgres và phát `evt_771` vào topic `orders.created` với partition key = `ord_901`.', en: 'Debezium CDC tails Postgres WAL and publishes `evt_771` to `orders.created` keyed by `ord_901`.' },
        { vi: 'Consumer đọc `evt_771`, chèn vào `processed_events`, tăng `orders` count, gửi email kèm idempotency key — nhưng rớt mạng trước khi commit offset.', en: 'Consumer reads `evt_771`, inserts into `processed_events`, increments `orders`, sends receipt with idempotency key — then crashes before committing offset.' },
        { vi: 'Kafka rebalance và giao lại `evt_771` cho worker mới (at-least-once redelivery).', en: 'Kafka rebalances and redelivers `evt_771` to a healthy consumer (at-least-once).' },
        { vi: 'Worker mới chạy `INSERT INTO processed_events ... ON CONFLICT DO NOTHING` trả rowcount=0 → bỏ qua an toàn và commit offset.', en: 'The replacement consumer sees `rowcount == 0` from the unique constraint → safely skips duplicate side effects and commits the offset.' },
      ],
      output: 'Exactly-once business effect: 1 order row, user_stats incremented by 1, 1 email sent.',
    },
    pitfalls: [
      { vi: 'Dual-write kinh điển: `db.commit()` rồi mới gọi `kafka.publish()` trong code app → process chết giữa hai dòng làm DB có dữ liệu nhưng hạ nguồn không bao giờ nhận sự kiện.', en: 'Classic dual-write bug: committing to DB then calling `kafka.publish()` → a crash between the two silently drops the event forever.' },
      { vi: 'Tưởng Kafka đảm bảo thứ tự *toàn cục* trên cả topic: thực tế thứ tự chỉ được đảm bảo **trong phạm vi một partition** (phải đặt cùng partition key, vd `order_id` hoặc `user_id`).', en: 'Assuming Kafka guarantees global topic ordering: ordering holds **only inside a single partition** (you must key related events identically, e.g. by `order_id`).' },
      { vi: 'Tạo số lượng consumer vượt quá số partition trong 1 consumer group rồi thắc mắc tại sao worker thừa ngồi chơi không tải được traffic.', en: 'Spinning up more consumers in a group than partitions and wondering why extra pods sit completely idle.' },
      { vi: 'Retry tức thì vô hạn khi service hạ nguồn đang yếu → tạo cơn bão retry làm sập hẳn hệ thống thay vì cho nó thở để phục hồi.', en: 'Immediate infinite retries against a struggling downstream → creates a retry storm that turns a brief hiccup into a full outage.' },
      { vi: 'Để poison-pill message chặn cứng offset một partition mà không có timeout/DLQ, làm đứng toàn bộ dữ liệu phía sau nó hàng giờ.', en: 'Letting a single malformed poison-pill message block a partition offset forever because no retry cap or Dead-Letter Queue is configured.' },
    ],
    deepDiveSections: [
      {
        id: 'sd-w7-queue-vs-log',
        title: {
          vi: 'Work Queue (SQS/RabbitMQ) vs Event Log/Stream (Kafka)',
          en: 'Work Queue (SQS/RabbitMQ) vs Event Log/Stream (Kafka)',
        },
        explanation: {
          vi: 'Dù cả hai đều đặt giữa producer và consumer, bản chất dữ liệu hoàn toàn khác nhau. Work Queue đẩy/giao việc theo kiểu cạnh tranh: message được worker xử lý và xóa khỏi hàng đợi (`ack`). Event Log (Kafka) ghi nối tiếp vào đĩa theo thứ tự thời gian và giữ lại theo retention (vd 7 ngày hoặc vô hạn): nhiều consumer group đọc độc lập từ offset riêng, cho phép replay lại lịch sử để sửa bug hoặc dựng search index mới mà không phải chạy lại từ DB.',
          en: 'Both sit between producers and consumers, yet their underlying abstractions differ fundamentally. A Work Queue models competing task dispatch: once a worker ACKs a message, it is removed. An Event Log (Kafka) appends immutable records to disk retained for days or indefinitely: independent consumer groups track their own offsets, letting you replay history to fix bugs or rebuild search indexes without scanning OLTP databases.',
        },
        bullets: [
          {
            vi: 'Smart broker / dumb consumer (RabbitMQ): hỗ trợ routing phức tạp (exchange/binding), priority queue, nhưng throughput mỗi queue thường thấp hơn Kafka.',
            en: 'Smart broker / dumb consumer (RabbitMQ): rich routing exchanges and per-message priorities, generally lower raw throughput than log brokers.',
          },
          {
            vi: 'Dumb broker / smart consumer (Kafka): tận dụng sequential disk I/O + zero-copy `sendfile()`, dễ đạt hàng trăm nghìn đến triệu msg/s mỗi cụm nhỏ.',
            en: 'Dumb broker / smart consumer (Kafka): leverages sequential disk I/O and zero-copy `sendfile()` to sustain hundreds of thousands to millions of messages per second.',
          },
          {
            vi: 'Tái sử dụng song song: cùng một topic `orders.created` nuôi đồng thời Notification Service, Analytics Warehouse, Fraud Check và Search Indexer.',
            en: 'Effortless fan-out: one `orders.created` topic feeds Notifications, Data Warehouse, Fraud Detection, and Search Indexers independently.',
          },
        ],
        keyInsight: {
          vi: 'Khi phỏng vấn: chọn **SQS** cho job queue đơn giản (ít vận hành, tự scale, retry/DLQ có sẵn) và chọn **Kafka** khi có nhiều consumer, cần giữ thứ tự theo key, thông lượng cao hoặc cần replay.',
          en: 'Rule of thumb in interviews: pick **SQS** for straightforward background jobs (zero ops, built-in DLQ) and **Kafka** when you need multi-subscriber fan-out, per-key ordering, high throughput, or replay.',
        },
        complexityTable: [
          {
            operation: 'SQS / RabbitMQ',
            average: 'Delete on ACK',
            worst: 'Hard to replay past events',
            note: { vi: 'Rất tốt cho background tasks & delay queues', en: 'Ideal for background workers & delayed jobs' },
          },
          {
            operation: 'Kafka (Log)',
            average: 'Retained by time/size',
            worst: 'Ops heavier; no per-msg priority',
            note: { vi: 'Fan-out độc lập, replay, ordered per partition', en: 'Multi-group fan-out, replay, ordered per partition' },
          },
        ],
      },
      {
        id: 'sd-w7-delivery-idempotency',
        title: {
          vi: 'Delivery Semantics & Kỹ thuật Idempotent Consumer',
          en: 'Delivery Semantics & Building Idempotent Consumers',
        },
        explanation: {
          vi: 'Trên mạng không đáng tin cậy, hệ thống chỉ chọn được ba mức bảo đảm giao nhận: **at-most-once** (commit offset trước khi xử lý — mất việc nếu crash, chỉ hợp metrics/logs), **at-least-once** (xử lý xong rồi mới commit offset — chắc chắn không mất việc nhưng có thể lặp), và **exactly-once** (thực chất là *at-least-once + khử trùng* để hiệu ứng nghiệp vụ xảy ra đúng một lần). Vì vậy, thiết kế consumer idempotent là kỹ năng bắt buộc ở mọi bài thiết kế thanh toán, thông báo hay đồng bộ kho.',
          en: 'Across unreliable networks, messaging offers three delivery guarantees: **at-most-once** (commit offset before work — can drop events, fine for telemetry), **at-least-once** (process first, commit after — never drops, may duplicate), and **exactly-once** (practically *at-least-once + deduplication* so business effects execute once). Designing idempotent consumers is therefore mandatory for payments, notifications, and inventory pipelines.',
        },
        bullets: [
          {
            vi: 'Deduplication table: chèn `event_id` vào bảng có UNIQUE constraint trong cùng transaction DB với thay đổi nghiệp vụ.',
            en: 'Deduplication table: insert `event_id` under a UNIQUE constraint inside the same DB transaction as the state change.',
          },
          {
            vi: 'Natural idempotency: đặt trạng thái tuyệt đối (`SET status = "PAID"`) thay vì cộng dồn mù (`balance += 100`) bất cứ khi nào có thể.',
            en: 'Natural idempotency: prefer absolute state transitions (`SET status = "PAID"`) or version checks over blind relative increments (`balance += 100`).',
          },
          {
            vi: 'Downstream external APIs: truyền kèm `Idempotency-Key` (như Stripe) để lần gọi lại khi timeout không tạo hai hóa đơn.',
            en: 'External side effects: forward a deterministic `Idempotency-Key` (Stripe-style) so timeout retries never double-charge or double-send.',
          },
        ],
        keyInsight: {
          vi: 'Không có phép màu mạng nào tự tạo ra "exactly-once end-to-end" cho API bên ngoài; công thức thực tế duy nhất là `At-least-once delivery + Idempotent consumer`.',
          en: 'No broker magic makes external API calls truly exactly-once across network timeouts; the real production formula is always `At-least-once delivery + Idempotent consumer`.',
        },
      },
      {
        id: 'sd-w7-partitions-outbox',
        title: {
          vi: 'Partitioning, Consumer Groups, Transactional Outbox & CDC',
          en: 'Partitions, Consumer Groups, Transactional Outbox & CDC',
        },
        explanation: {
          vi: 'Trong Kafka, một topic được chia thành `P` partitions; mỗi partition chỉ do tối đa **một consumer trong cùng một consumer group** đọc tại một thời điểm để giữ đúng thứ tự. Khi cần nối cơ sở dữ liệu quan hệ với Kafka mà không dính lỗi dual-write, mẫu **Transactional Outbox + CDC (Debezium)** trở thành tiêu chuẩn công nghiệp: app ghi dữ liệu nghiệp vụ và dòng sự kiện vào bảng `outbox` trong cùng 1 transaction cục bộ, còn tiến trình CDC đọc transaction log (WAL/binlog) để phát tin cậy sang Kafka.',
          en: 'In Kafka, a topic splits into `P` partitions, and each partition is owned by at most **one consumer within a consumer group** at any moment to preserve strict ordering. To bridge relational databases and Kafka without dual-write inconsistency, **Transactional Outbox + CDC (Debezium)** is the standard pattern: the app commits domain data and an `outbox` row inside one local transaction, while CDC tails the DB write-ahead log (WAL/binlog) and publishes reliably to Kafka.',
        },
        bullets: [
          {
            vi: 'Chọn partition key cẩn thận: đặt `partition_key = user_id` hoặc `order_id` giúp mọi sự kiện của cùng 1 thực thể giữ đúng thứ tự (`CREATED → PAID → SHIPPED`).',
            en: 'Pick partition keys carefully: keying by `order_id` or `user_id` keeps related lifecycle events (`CREATED → PAID → SHIPPED`) strictly ordered.',
          },
          {
            vi: 'Dọn dẹp bảng outbox: khi CDC đã đọc WAL/binlog, có thể xóa ngay hoặc partition theo ngày rồi drop để bảng outbox luôn nhỏ và index cực nhanh.',
            en: 'Keep the outbox table lean: because CDC captures inserts from the WAL/binlog, rows can be pruned or dropped by daily partition.',
          },
          {
            vi: 'Tránh rebalance storm: dùng `CooperativeStickyAssignor` và giữ thời gian xử lý mỗi batch nhỏ hơn `max.poll.interval.ms`.',
            en: 'Avoid rebalance storms: tune batch sizes so processing always finishes well within `max.poll.interval.ms`.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi khi sơ đồ thiết kế của bạn vẽ một mũi tên từ service ghi sang CẢ Postgres LẪN Kafka, hãy chủ động tự hỏi và nêu ngay mẫu **Transactional Outbox + CDC**.',
          en: 'Whenever your whiteboard shows a service writing to BOTH a DB AND a message broker, proactively call out **Transactional Outbox + CDC** — senior interviewers look specifically for this.',
        },
      },
      {
        id: 'sd-w7-backpressure-dlq',
        title: {
          vi: 'Backpressure, Retries, Exponential Backoff & Dead-Letter Queues',
          en: 'Backpressure, Retries, Exponential Backoff & Dead-Letter Queues',
        },
        explanation: {
          vi: 'Hàng đợi chỉ trì hoãn chứ không tiêu biến tải: nếu producer ghi 10,000 msg/s trong khi consumer chỉ xử lý 3,000 msg/s, **consumer lag** sẽ tăng mãi đến khi đầy đĩa hoặc SLA trễ vượt ngưỡng. Hệ thống vững chắc cần kiểm soát **backpressure** (giới hạn prefetch, scale worker theo lag, rate-limit producer không ưu tiên), kết hợp retry có exponential backoff + jitter và **Dead-Letter Queue (DLQ)** để cách ly message lỗi độc hại khỏi đường chính.',
          en: 'Queues smooth bursts; they do not erase sustained overload. If producers emit 10,000 msg/s while consumers drain 3,000 msg/s, **consumer lag** grows without bound until disks fill or SLAs break. Resilient pipelines combine **backpressure** (bounded prefetch, lag-based autoscaling, shedding low-priority producers) with exponential-backoff retries plus jitter and a **Dead-Letter Queue (DLQ)** to quarantine poison pills.',
        },
        bullets: [
          {
            vi: 'Retry topic riêng (non-blocking retry): với Kafka, đừng `sleep()` trên luồng xử lý partition; đẩy message lỗi sang `retry-1m`, `retry-5m` rồi mới tới `DLQ`.',
            en: 'Non-blocking retry topics: in Kafka, avoid sleeping inside a partition consumer; route failed records to `retry-1m` / `retry-5m` topics and finally to `DLQ`.',
          },
          {
            vi: 'Phân loại lỗi: **transient** (503, network timeout → retry có giới hạn) khác hẳn **permanent** (JSON sai schema, 400 Bad Request → gửi thẳng DLQ, đừng tốn công retry).',
            en: 'Classify failures: **transient** errors (503, timeout → bounded retry) vs. **permanent** errors (schema mismatch, 400 → send straight to DLQ).',
          },
          {
            vi: 'Cảnh báo theo **consumer lag** và **DLQ depth > 0**, và luôn viết runbook/script để replay message từ DLQ sau khi vá bug.',
            en: 'Alert on **consumer lag** growth and **DLQ depth > 0**, and keep a one-command replay tool ready after shipping a bug fix.',
          },
        ],
        keyInsight: {
          vi: 'Một DLQ không có cảnh báo (alert) và quy trình replay thực chất chỉ là "thùng rác âm thầm" giấu mất dữ liệu khách hàng.',
          en: 'A DLQ without monitoring alerts and a tested replay workflow is just a silent trash can where customer events go to disappear.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'sd-w7-q1',
        quote: {
          vi: 'Phát triển từ khái niệm log của Jay Kreps (LinkedIn), bài viết của Confluent chỉ rõ rằng một event log append-only có thứ tự cho phép các hệ thống tất định hội tụ về đúng cùng trạng thái và tránh hẳn lỗi dual-write của mạng lưới kết nối điểm-điểm N×N.',
          en: 'Building on Jay Kreps’ distributed log abstraction, this Confluent essay explains how an ordered append-only log lets deterministic consumers converge to the same state while eliminating fragile dual-writes across point-to-point integrations.',
        },
        takeaway: {
          vi: 'Diễn giải từ bài viết Confluent: một central log biến hàng chục kết nối chằng chịt thành mô hình publish một lần, tiêu thụ nhiều nơi.',
          en: 'Paraphrased from Confluent’s post: one unified log turns brittle point-to-point integrations into publish-once, subscribe-many.',
        },
        sourceName: 'Confluent (Kleppmann / Kreps)',
        articleTitle: 'Using Logs to Build a Solid Data Infrastructure',
        url: 'https://www.confluent.io/blog/using-logs-to-build-a-solid-data-infrastructure-or-why-dual-writes-are-a-bad-idea/',
        resourceId: 'sd-kafka-log',
      },
      {
        id: 'sd-w7-q2',
        quote: {
          vi: 'Mẫu Transactional Outbox trên microservices.io chỉ rõ: thay vì ghi đồng thời DB và broker (rủi ro lệch trạng thái), hãy ghi bản ghi sự kiện vào bảng `OUTBOX` trong cùng database transaction cục bộ để một relay bất đồng bộ đảm bảo phát tối thiểu một lần.',
          en: 'The Transactional Outbox pattern on microservices.io recommends recording domain events inside an `OUTBOX` table within the same local DB transaction as business state changes, letting an async relay publish them reliably at least once.',
        },
        takeaway: {
          vi: 'Gọn nhẹ và chắc chắn hơn rất nhiều so với cố ép Two-Phase Commit (2PC) xuyên qua database và message broker.',
          en: 'Far simpler and more reliable than trying to coordinate Two-Phase Commit (2PC) across a database and a message broker.',
        },
        sourceName: 'Microservices.io',
        articleTitle: 'Pattern: Transactional outbox',
        url: 'https://microservices.io/patterns/data/transactional-outbox.html',
        resourceId: 'sd-outbox',
      },
    ],
    miniQuiz: [
      {
        id: 'sd-w7-quiz-1',
        question: {
          vi: 'Topic `payments` có 6 partitions. Một team triển khai consumer group gồm 10 pod giống hệt nhau để tăng tốc xử lý. Điều gì xảy ra?',
          en: 'A `payments` topic has 6 partitions, and a team scales its consumer group to 10 identical pods. What happens?',
        },
        answer: {
          vi: 'Chỉ **6 pod** được gán mỗi pod 1 partition và xử lý thực tế; **4 pod còn lại ngồi rảnh hoàn toàn** (chỉ làm hot standby khi 1 pod khác crash). Muốn tăng song song vượt 6, phải tăng số lượng partitions (hoặc tách worker pool bên trong mỗi consumer nhưng chấp nhận phức tạp hóa offset commit và thứ tự).',
          en: 'Only **6 pods** receive one partition each and do work; the remaining **4 pods sit completely idle** as standbys. To parallelize beyond 6, increase the topic’s partition count.',
        },
      },
      {
        id: 'sd-w7-quiz-2',
        question: {
          vi: 'Tại sao việc đặt `kafka.send()` ngay *bên trong* hàm `try { db.commit(); kafka.send(); }` vẫn có thể làm mất sự kiện vĩnh viễn?',
          en: 'Why can `db.commit(); kafka.send();` inside application code still silently lose events forever?',
        },
        answer: {
          vi: 'Nếu container bị OOM kill, mất điện hoặc network partition xảy ra đúng giữa `db.commit()` (đã lưu bền vững) và `kafka.send()` (chưa kịp gửi), đơn hàng tồn tại trong DB nhưng không service hạ nguồn nào được thông báo. Cách sửa triệt để là **Transactional Outbox + CDC**.',
          en: 'If the container is OOM-killed or loses network right between `db.commit()` and `kafka.send()`, the row is durable in the DB while downstream services never hear about it. Fix it with **Transactional Outbox + CDC**.',
        },
      },
      {
        id: 'sd-w7-quiz-3',
        question: {
          vi: 'Một message `order_created` bị lỗi JSON parsing vì schema mới. Bạn nên retry với exponential backoff 10 lần hay chuyển thẳng sang DLQ?',
          en: 'A consumer hits a JSON schema parsing error on an `order_created` message. Should it retry 10 times with backoff or route straight to the DLQ?',
        },
        answer: {
          vi: 'Chuyển thẳng sang **DLQ** ngay lập tức và bắn alert! Đây là **lỗi vĩnh viễn (permanent/poison-pill)** — retry 10 lần vẫn thất bại 10 lần, chỉ lãng phí CPU và làm kẹt partition.',
          en: 'Route straight to the **DLQ** and alert! Schema mismatch is a **permanent (poison-pill) error** — retrying 10 times always fails identically, wasting resources and stalling healthy messages.',
        },
      },
    ],
    resourceIds: ['sd-kafka-log', 'sd-kafka-intro', 'sd-outbox', 'sd-ddia', 'sd-hello-core-concepts'],
  },

  // =========================================================================
  // WEEK 8 — CONSISTENCY, CONSENSUS & IDS
  // =========================================================================
  {
    week: 8,
    phase: 3,
    prerequisites: [6],
    readMinutes: 22,
    shortLabel: { vi: 'Nhất quán, Đồng thuận & ID', en: 'Consistency, Consensus & IDs' },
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
        signal: { vi: 'Không thể để hai node cùng tưởng mình là leader, hoặc cần cấu hình/lock chuẩn xác', en: 'Need strict single-leader state, metadata registry, or service config' },
        pattern: 'Consensus (Raft / etcd / ZooKeeper)',
        complexity: 'Quorum ⌊N/2⌋+1 · 3 or 5 nodes',
        why: { vi: 'Chịu được tối đa `F` node lỗi trong cụm `2F+1` mà không bao giờ xảy ra split-brain.', en: 'Tolerates `F` node failures across `2F+1` voters with zero split-brain.' },
      },
      {
        signal: { vi: 'Thứ tự phản hồi quan trọng (comment reply sau bài gốc) nhưng vẫn muốn độ trễ thấp', en: 'Replies must follow parent posts while keeping low latency' },
        pattern: 'Causal Consistency',
        complexity: 'Partial order · Partition-tolerant',
        why: { vi: 'Mạnh hơn eventual nhưng không phải trả chi phí vòng lặp toàn cầu như linearizable.', en: 'Stronger than eventual without paying global coordination latency.' },
      },
      {
        signal: { vi: 'Cần ID 64-bit tăng gần theo thời gian (k-sorted), không cần DB trung tâm', en: 'Need 64-bit, k-sorted IDs without central DB coordination' },
        pattern: 'Snowflake ID Generator',
        complexity: '4,096 IDs/ms/node · Zero RTT',
        why: { vi: 'Vừa khít `BIGINT` và giữ B-tree index append-friendly thay vì chèn ngẫu nhiên như UUIDv4.', en: 'Fits in `BIGINT` and stays B-tree append-friendly unlike random UUIDv4.' },
      },
      {
        signal: { vi: 'Cộng tác offline/đa node không cần server khóa (bộ đếm, giỏ hàng, doc đơn giản)', en: 'Conflict-free multi-writer merges without central locks' },
        pattern: 'CRDT (State / Op-based)',
        complexity: 'Commutative · Eventual convergence',
        why: { vi: 'Mọi bản sao áp dụng thay đổi theo thứ tự nào cũng tự động hội tụ cùng kết quả.', en: 'Mathematical merge laws guarantee convergence regardless of message ordering.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Snowflake 64-bit ID Generator (kèm bảo vệ clock rollback)', en: 'Snowflake 64-bit ID Generator (with Clock Rollback Guard)' },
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
        { vi: 'Phe đa số [S2, S3, S4, S5] không nhận heartbeat từ S1 quá election timeout (ngẫu nhiên 150–300ms).', en: 'Majority side [S2..S5] stops receiving heartbeats from S1 past a randomized election timeout (150–300ms).' },
        { vi: 'S3 timeout trước tiên, tăng term từ 3→4, đổi thành Candidate, tự bỏ phiếu và gửi `RequestVote(term=4)` tới các node.', en: 'S3 times out first, increments term 3→4, becomes Candidate, votes for itself, and broadcasts `RequestVote(term=4)`.' },
        { vi: 'S2 và S4 thấy log của S3 mới nhất và chưa bầu ai ở term 4 → gửi ACK. S3 đạt 3/5 phiếu (majority) → thành Leader Term 4.', en: 'S2 and S4 confirm S3’s log is at least as up-to-date and haven’t voted in term 4 → grant votes. S3 reaches 3/5 majority and becomes Leader Term 4.' },
        { vi: 'Trong khi đó, client lỡ ghi vào S1 cũ (đang cô lập). S1 cố replicate nhưng không bao giờ gom đủ 3/5 ACK → ghi KHÔNG bao giờ commit.', en: 'Meanwhile, a client accidentally sends a write to isolated S1. S1 cannot gather 3/5 ACKs, so the entry is NEVER committed.' },
        { vi: 'Mạng hồi phục: S1 nhận `AppendEntries(term=4)` từ S3, thấy term 4 > term 3 → lập tức hạ cấp về Follower và xóa mục chưa commit để khớp log S3.', en: 'When the partition heals, S1 receives `AppendEntries(term=4)` from S3, sees 4 > 3, immediately steps down to Follower, and truncates its uncommitted entry to match S3.' },
      ],
      output: 'Zero split-brain; all committed entries in Term 3 and Term 4 are preserved safely.',
    },
    pitfalls: [
      { vi: 'Nói sai định nghĩa CAP: hiểu "C" là mọi thứ của ACID hoặc tưởng bình thường vẫn phải chọn giữa C và A. Thực tế CAP **chỉ phát sinh khi có network partition (P)**; còn lúc mạng khỏe mạnh, hãy dùng **PACELC** để giải thích đánh đổi Latency (L) vs Consistency (C).', en: 'Misstating CAP: conflating "C" with ACID or claiming you always lose A. CAP triggers **only during a network partition (P)**; during normal operation, **PACELC** captures the real Latency (L) vs. Consistency (C) trade-off.' },
      { vi: 'Dùng đồng hồ vật lý (`time.time()` giữa 2 máy khác nhau) làm trọng tài tuyệt đối cho Last-Write-Wins (LWW): NTP có thể nhảy lùi hoặc lệch hàng chục ms làm xóa mất bản ghi thực sự mới hơn.', en: 'Trusting wall-clock timestamps across servers for Last-Write-Wins (LWW): NTP jumps and drift silently let older writes overwrite newer ones.' },
      { vi: 'Dùng `UUIDv4` ngẫu nhiên làm primary key của bảng MySQL/InnoDB lớn: ghi ngẫu nhiên xé nhỏ các trang lá B-tree (page split), làm giảm thông lượng ghi và phình ổ đĩa gấp nhiều lần so với Snowflake hoặc UUIDv7.', en: 'Using random `UUIDv4` as clustered primary keys in InnoDB/MySQL: random inserts shatter B-tree leaf pages, spiking write amplification compared to Snowflake or UUIDv7.' },
      { vi: 'Triển khai cụm Raft với số node **chẵn** (ví dụ 4 node): chịu lỗi vẫn chỉ là 1 node giống cụm 3 node nhưng lại tăng nguy cơ chia đôi phiếu (2–2 split vote). Luôn dùng số lẻ (`3` hoặc `5`).', en: 'Deploying an **even-numbered** Raft cluster (e.g. 4 nodes): fault tolerance stays 1 (same as 3 nodes) while adding split-vote risk. Always deploy odd counts (`3` or `5`).' },
      { vi: 'Chạy cả data plane khổng lồ qua cụm Raft (như etcd): consensus yêu cầu ghi log fsync và chờ quorum RTT mỗi thao tác nên chỉ dành cho metadata/control plane (tối đa vài nghìn write/s), không dùng làm kho log nghiệp vụ hàng trăm nghìn QPS.', en: 'Pushing high-volume user data through a consensus cluster like etcd: Raft fsync + quorum RTT fits control-plane metadata (thousands of writes/s), not raw high-QPS data planes.' },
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
            note: { vi: 'etcd, ZooKeeper, bank ledger', en: 'etcd, ZooKeeper, bank ledger' },
          },
          {
            operation: 'Causal (AP/EL+)',
            average: 'Low local latency',
            worst: 'Tracks dependency vectors',
            note: { vi: 'Comment threads, social feeds', en: 'Comment threads, social interactions' },
          },
          {
            operation: 'Eventual (AP/EL)',
            average: 'Fastest local R/W',
            worst: 'Unbounded staleness window',
            note: { vi: 'DNS, view counters, shopping carts', en: 'DNS, view counters, shopping carts' },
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
            note: { vi: 'Đơn giản nhất nhưng không k-sorted', en: 'Simplest; not time-sortable' },
          },
          {
            operation: 'UUIDv7',
            average: '128-bit · 0 RTT',
            worst: '2× storage vs 64-bit',
            note: { vi: 'Chuẩn mới cho hệ thống không ép 64-bit', en: 'Great modern default when 128-bit is okay' },
          },
          {
            operation: 'DB Ticket Server',
            average: '64-bit · 1 DB RTT',
            worst: 'DB bottleneck / SPOF risk',
            note: { vi: 'Không phụ thuộc clock; cần sharded step', en: 'Clock-independent; central coordination cost' },
          },
          {
            operation: 'Snowflake',
            average: '64-bit · 0 RTT',
            worst: 'Clock rollback + worker IDs',
            note: { vi: '4,096 ID/ms/node · k-sorted', en: '4,096 IDs/ms/node · k-sorted' },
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
    resourceIds: ['sd-raft', 'sd-jepsen-consistency', 'sd-twitter-snowflake', 'sd-ddia', 'sd-hello-core-concepts'],
  },
];
