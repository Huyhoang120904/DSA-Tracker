import { defineWeek, type DesignLesson } from '@/content/schema';

export const week06 = defineWeek<DesignLesson>({
  week: 6,
  phase: 2,
  title: {
    vi: 'Caching',
    en: 'Caching',
  },
  subtitle: {
    vi: 'Làm chủ các mẫu Redis, eviction, invalidation, chống stampede và fan-out news feed.',
    en: 'Master Redis patterns, eviction, invalidation, stampede protection, and feed fan-out.',
  },
  shortLabel: {
    vi: 'Caching & Đường nóng',
    en: 'Caching & Hot Paths',
  },
  topicKey: 'Caching',
  focusPatterns: [
    'Cache-Aside & Write-Through',
    'Stampede / Hot-Key Guard',
    'Multi-Layer Caching',
    'Hybrid Fan-Out',
  ],
  prerequisites: [4, 5],
  mindmap: { cx: 380, y: 440 },
  resourceIds: [
    'sd-aws-caching',
    'sd-redis-docs',
    'sd-memcache-fb',
    'sd-hello-key-tech',
    'sd-hello-core-concepts',
    'sd-ddia',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Mở rộng Memcache tại Facebook',
      en: 'Case Study: Scaling Memcache at Facebook',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Lease token giải quyết cả stale set (ghi đè dữ liệu cũ) lẫn thundering herd (chỉ 1 client nạp lại cache khi miss).',
        en: 'Lease tokens solve both stale sets (out-of-order fill) and thundering herds (only one client refills per miss window).',
      },
      {
        vi: 'Dùng regional pool + McRouter xử lý hot key; invalidation liên vùng đi bất đồng bộ qua log của DB.',
        en: 'In-cluster regional pools handle hot keys via replication/McRouter; cross-region invalidation goes asynchronously via DB log.',
      },
      {
        vi: 'Gutter pool hứng tải khi cụm cache lạnh hoặc node sập, ngăn database bị sập dây chuyền.',
        en: 'Handling cold cluster warm-up (gutter pools) prevents cascading DB overload during cache node failures.',
      },
      {
        vi: 'Không bao giờ coi cache phân tán là nguồn dữ liệu bền duy nhất nếu chưa thiết kế cơ chế persistence và rebuild.',
        en: 'Never treat a distributed cache as the sole durable source of truth unless you explicitly design persistence and rebuild.',
      },
    ],
    interviewPrompt: {
      vi: 'Một key viral vừa hết hạn trên Redis trong khi có 50.000 req/s ập tới. Nêu 3 cách bảo vệ DB không bị sập.',
      en: 'A viral key expires in Redis while 50,000 req/s hit it. Walk through three ways to stop your DB from collapsing.',
    },
    resourceIds: ['sd-memcache-fb', 'sd-aws-caching', 'sd-redis-docs'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 5,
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
        signal: {
          vi: 'Đọc >> Ghi (10:1 đến 1000:1), chịu được dữ liệu trễ vài giây',
          en: 'Read-heavy (10:1 to 1000:1) tolerating bounded staleness',
        },
        pattern: 'Cache-Aside + TTL Jitter',
        complexity: 'Hit ~0.5ms · Miss DB+fill',
        why: {
          vi: 'Dễ vận hành nhất, chịu lỗi tốt (cache sập chỉ chậm đi chứ không mất dữ liệu).',
          en: 'Simplest to operate and resilient (cache outage degrades latency without losing data).',
        },
      },
      {
        signal: {
          vi: 'Tần suất ghi cực lớn (counters, metrics, game position) có thể gộp lô',
          en: 'Very high write rate (counters, telemetry) safe to batch',
        },
        pattern: 'Write-Back (Write-Behind)',
        complexity: 'Write ~0.5ms · Risk: data loss',
        why: {
          vi: 'Gom nhiều lần cập nhật cùng key rồi flush định kỳ xuống DB, nhưng cần đánh đổi durability.',
          en: 'Coalesces repeated writes before flushing to the DB, trading durability for throughput.',
        },
      },
      {
        signal: {
          vi: 'Dữ liệu tĩnh hoặc công khai (ảnh, HTML, JSON catalog) phân bố toàn cầu',
          en: 'Static or public content (media, HTML, catalog JSON) served globally',
        },
        pattern: 'Multi-layer CDN + Browser Cache',
        complexity: 'Edge ~10–30ms · Offload 90%+',
        why: {
          vi: 'Đưa dữ liệu ra sát người dùng, giảm cả băng thông lẫn tải ứng dụng gốc.',
          en: 'Serves closer to users, slashing origin bandwidth and app CPU load.',
        },
      },
      {
        signal: {
          vi: 'Xếp hạng thời gian thực Top-K, bảng điểm, feed theo timestamp',
          en: 'Real-time Top-K leaderboards or timestamp-ordered feeds',
        },
        pattern: 'Redis Sorted Set (ZSET)',
        complexity: 'O(log N) update/rank',
        why: {
          vi: 'Skiplist + hashtable cho phép cộng điểm và cắt Top-K cực nhanh ngay trong RAM.',
          en: 'Skiplist + hash table supports atomic score updates and range slices in memory.',
        },
      },
      {
        signal: {
          vi: 'Hot key (bài đăng celebrity) nhận hàng chục nghìn QPS mỗi giây',
          en: 'Hot key (celebrity post) receiving tens of thousands of QPS',
        },
        pattern: 'Local L1 Cache + Singleflight Lease',
        complexity: 'L1 ~0.05ms · 1 DB query/window',
        why: {
          vi: 'Tránh làm bão hòa cả một shard Redis duy nhất lẫn database phía sau.',
          en: 'Protects both the single Redis shard owning the hot key and the backing database.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Cache-Aside an toàn với Singleflight Lock, Negative Caching & TTL Jitter',
        en: 'Safe Cache-Aside with Singleflight Lock, Negative Caching & TTL Jitter',
      },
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
        {
          vi: 'Cả 1,000 request gọi GET user:profile:42 trên Redis và đều nhận cache miss (None).',
          en: 'All 1,000 requests call GET user:profile:42 on Redis and observe a cache miss (None).',
        },
        {
          vi: 'Mỗi request thử SET lock:user:profile:42 "1" NX EX 3; chỉ duy nhất 1 request (Req #1) nhận OK.',
          en: 'Each attempts SET lock:user:profile:42 "1" NX EX 3; only one request (Req #1) succeeds.',
        },
        {
          vi: '999 request còn lại thấy lock đã bị giữ nên sleep 50ms thay vì bắn truy vấn xuống DB.',
          en: 'The other 999 requests see the lock is held and sleep 50ms instead of querying the DB.',
        },
        {
          vi: 'Req #1 đọc DB trong ~8ms, ghi kết quả vào Redis kèm TTL = 300 ± 30s (ví dụ 317s), rồi xóa lock.',
          en: 'Req #1 reads the DB in ~8ms, writes Redis with TTL = 300 ± 30s (e.g. 317s), and releases the lock.',
        },
        {
          vi: '999 request tỉnh dậy, retry GET và đều trúng cache (hit ~0.5ms). DB chỉ nhận đúng 1 truy vấn thay vì 1,000.',
          en: 'The 999 waiters wake up, retry GET, and all hit cache (~0.5ms). DB sees 1 query instead of 1,000.',
        },
      ],
      output: 'DB QPS = 1 (down from 1,000); P99 read latency stays ~52ms during refill, ~0.5ms thereafter.',
    },
    pitfalls: [
      {
        vi: 'Đặt cùng một TTL cứng (ví dụ 3600s) cho hàng triệu key được nạp cùng lúc → hết giờ toàn bộ key đồng loạt hết hạn gây cache avalanche đánh sập DB.',
        en: 'Setting an identical fixed TTL (e.g. 3600s) on batch-warmed keys → synchronized expiration triggers a cache avalanche that knocks over the DB.',
      },
      {
        vi: 'Cập nhật DB rồi cập nhật (SET) cache thay vì xóa (DELETE) cache → hai request ghi song song hoàn tất ngược thứ tự sẽ để lại dữ liệu cũ vĩnh viễn trong cache.',
        en: 'Updating the cache (SET) instead of deleting (DELETE) on writes → two concurrent writes completing out of order leave stale data stuck in cache.',
      },
      {
        vi: 'Quên xử lý cache penetration (truy vấn ID không tồn tại liên tục lọt thẳng xuống DB); cần negative caching TTL ngắn hoặc Bloom filter đặt trước DB.',
        en: 'Ignoring cache penetration (repeated queries for non-existent IDs bypassing cache straight to the DB); add short-TTL negative caching or a Bloom filter.',
      },
      {
        vi: 'Thiết kế hệ thống phụ thuộc hoàn toàn vào hit ratio 99%: khi deploy hoặc failover làm cache lạnh (cold start), database không đủ dung lượng chịu tải đột ngột.',
        en: 'Assuming 99% cache hit rate forever: during a cold start or cluster failover, the DB collapses if you never sized fallback capacity or warm-up procedures.',
      },
      {
        vi: 'Nhầm lẫn giữa TTL dài và tốc độ thay đổi dữ liệu hoặc quên tính dung lượng RAM khi lưu cả payload JSON thừa khiến Redis bị eviction liên tục.',
        en: 'Storing bloated JSON payloads with long TTLs until Redis RAM fills up and churns via constant eviction, silently tanking hit ratio.',
      },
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
            note: {
              vi: 'Phổ biến nhất; cache lỗi vẫn fallback DB',
              en: 'Most common; gracefully falls back on cache failure',
            },
          },
          {
            operation: 'Read-Through',
            average: 'Read hit ~0.5ms',
            worst: 'Miss handled by cache',
            note: {
              vi: 'Code app gọn nhưng gắn chặt cache với DB',
              en: 'Simpler app code; couples cache layer to DB',
            },
          },
          {
            operation: 'Write-Through',
            average: 'Write = Cache + DB',
            worst: 'Slow writes, warm reads',
            note: {
              vi: 'Ít cache miss khi đọc dữ liệu vừa ghi',
              en: 'High read hit rate for freshly written data',
            },
          },
          {
            operation: 'Write-Back',
            average: 'Write ~0.5ms (async)',
            worst: 'Data loss on crash',
            note: {
              vi: 'Gộp ghi tốt nhất; cần durability rõ ràng',
              en: 'Best write coalescing; needs durability story',
            },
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
          title: {
            vi: 'Cấu hình Redis cache tối ưu & cấu trúc Sorted Set Leaderboard',
            en: 'Production Redis Cache Config & ZSET Leaderboard',
          },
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
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w5-cache-patterns',
      day: 0,
      title: 'Cache-aside vs read/write-through vs write-back',
      difficulty: 'Easy',
      pattern: 'Cache Read/Write Strategy Selection',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies',
      referenceSource: 'AWS Builders’ Library',
      prompt: {
        vi: 'Chọn và thiết kế chiến lược đọc/ghi cache cho ba bài toán trong một nền tảng thương mại điện tử: (1) trang chi tiết sản phẩm, (2) giỏ hàng người dùng, và (3) bộ đếm lượt xem video thời gian thực.',
        en: 'Select and design caching read/write strategies for three workloads inside an e-commerce platform: (1) product detail pages, (2) shopping cart sessions, and (3) real-time video view counters.',
      },
      functionalRequirements: [
        {
          vi: 'Phục vụ đọc thông tin sản phẩm với độ trễ thấp và chấp nhận dữ liệu trễ ngắn sau khi người bán chỉnh sửa.',
          en: 'Serve product metadata reads with low latency and tolerate brief staleness after merchant edits.',
        },
        {
          vi: 'Lưu cập nhật giỏ hàng tin cậy, không làm mất sản phẩm khi node cache khởi động lại.',
          en: 'Persist user cart updates reliably without losing items on cache node restarts.',
        },
        {
          vi: 'Hấp thụ lượng tăng lượt xem cực lớn mà không làm quá tải database chính.',
          en: 'Absorb high-frequency view-count increments without saturating the primary database.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ đọc P99 < 10 ms đối với tra cứu sản phẩm và giỏ hàng có cache.',
          en: 'P99 read latency < 10 ms on cached product and cart lookups.',
        },
        {
          vi: 'Không mất dữ liệu âm thầm đối với thao tác giỏ hàng khi một node gặp sự cố.',
          en: 'Zero silent data loss for shopping cart mutations during single-node failures.',
        },
        {
          vi: 'Giảm ít nhất 95% tải ghi lên database chính từ bộ đếm lượt xem.',
          en: 'Reduce primary DB write load for view counters by at least 95%.',
        },
      ],
      estimation: {
        vi: 'Đọc sản phẩm: 50.000 QPS đỉnh (500K SKU nóng × 2 KB ≈ 1 GB RAM; tỉ lệ hit 95% kéo tải đọc DB xuống còn 2.500 QPS). Tăng lượt xem: 100.000 write/giây; gộp lô flush mỗi 10s giảm tải ghi DB còn ~5.000 dòng/giây.',
        en: 'Product reads: 50,000 QPS peak (500K hot SKUs × 2 KB ≈ 1 GB RAM; 95% hit rate cuts DB reads to 2,500 QPS). View increments: 100,000 writes/sec; flushing batched 10s deltas cuts DB writes to ~5,000 rows/sec.',
      },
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
        {
          vi: 'Định tuyến đọc sản phẩm qua Cache-Aside dùng Redis Cluster; khi miss thì đọc SQL DB và nạp lại Redis kèm TTL có jitter.',
          en: 'Route product reads through Cache-Aside backed by Redis Cluster; on miss, fetch from SQL DB and populate Redis with jittered TTL.',
        },
        {
          vi: 'Khi người bán sửa sản phẩm, commit transaction SQL trước rồi phát lệnh DELETE cache (không dùng SET) để tránh ghi đè ngược thứ tự.',
          en: 'On merchant product edits, commit SQL transaction first and issue cache DELETE (not SET) to prevent out-of-order stale overwrites.',
        },
        {
          vi: 'Xử lý ghi giỏ hàng qua Write-Through (hoặc ghi DB trước rồi cập nhật cache đồng bộ) để mọi thay đổi đã xác nhận đều bền vững trong SQL.',
          en: 'Handle cart writes via Write-Through (or DB-first + synchronous cache update) so confirmed mutations are durable in SQL.',
        },
        {
          vi: 'Đệm các lần tăng lượt xem trong Redis theo mô hình Write-Back: worker định kỳ xả delta mỗi 10s và chạy UPSERT theo lô xuống SQL.',
          en: 'Buffer view-count increments in Redis using Write-Back: a scheduled worker drains deltas every 10s and executes batched UPSERTs into SQL.',
        },
        {
          vi: 'Theo dõi tỉ lệ cache hit cho từng workload để chủ động cắt tải khi cache lạnh đột ngột thay vì đánh sập DB.',
          en: 'Monitor cache hit ratio per workload so a sudden cold-cache spike triggers rate shedding rather than crushing the DB.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao không dùng luôn Write-Back cho cập nhật giỏ hàng?',
            en: 'Why not use Write-Back for shopping cart updates too?',
          },
          answer: {
            vi: 'Write-Back trả thành công ngay khi ghi vào RAM trước khi chạm ổ đĩa bền vững, nên có nguy cơ mất món hàng nếu node Redis primary sập trước khi flush. Với giỏ hàng, niềm tin khách hàng quan trọng hơn việc tiết kiệm ~3–5 ms, vì vậy Write-Through hoặc Cache-Aside an toàn hơn; chỉ dành Write-Back cho bộ đếm chấp nhận mất mát nhỏ hoặc bật AOF + replay.',
            en: 'Write-Back acknowledges writes in RAM before they hit durable storage, risking lost cart items if a Redis primary crashes before flushing. For carts, user trust outweighs saving ~3–5 ms per mutation, so DB-first Write-Through or Cache-Aside is safer; reserve Write-Back for loss-tolerant counters or enable durable AOF + replay.',
          },
        },
        {
          question: {
            vi: 'Chuyện gì xảy ra nếu Redis sập hoàn toàn khi đang dùng Cache-Aside?',
            en: 'What happens if Redis fails completely while running Cache-Aside?',
          },
          answer: {
            vi: 'Khác với Write-Through/Read-Through nơi cache nằm trên đường găng bắt buộc, ứng dụng dùng Cache-Aside có thể bật circuit breaker vượt qua Redis timeout và fallback đọc trực tiếp DB (có read replica và load shedding bảo vệ). Luôn định cỡ giới hạn DB ở chế độ suy giảm thay vì mặc định hit ratio 99% mãi mãi.',
            en: 'Unlike Write-Through/Read-Through where the cache sits in the critical path, Cache-Aside apps can circuit-break around Redis timeouts and fall back to DB reads (protected by read replicas and load shedding). Always size degraded-mode DB limits explicitly instead of assuming 99% hit ratio forever.',
          },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-api-gateway'],
      hint: {
        vi: 'Khớp độ bền dữ liệu và tỉ lệ đọc/ghi với từng workload thay vì áp dụng một mẫu cache duy nhất cho mọi nơi.',
        en: 'Match durability and read/write ratio to each workload instead of applying one caching pattern everywhere.',
      },
      edgeCases: [
        {
          vi: 'Sự cố Redis kéo hit ratio từ 98% tụt xuống 0% cùng một lúc',
          en: 'Redis outage drops hit ratio from 98% to 0% simultaneously',
        },
        {
          vi: 'Hai lượt ghi đồng thời cập nhật DB xong trước khi lệnh DELETE cache hoàn tất',
          en: 'Concurrent write completes DB update before cache DELETE finishes',
        },
        {
          vi: 'Worker flush theo lô bị crash giữa chừng làm cộng đúp hoặc làm rơi delta lượt xem',
          en: 'Batch flusher crashes mid-drain and double-counts or drops view deltas',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w5-eviction-ttl-redis',
      day: 1,
      title: 'Eviction (LRU/LFU) & TTL design with Redis',
      difficulty: 'Easy',
      pattern: 'Memory Sizing + Eviction Policy + Jittered TTL',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://redis.io/docs/latest/develop/reference/eviction/',
      referenceSource: 'Redis Docs',
      prompt: {
        vi: 'Thiết kế dung lượng RAM, chính sách eviction và chiến lược TTL cho cụm Redis đa nhiệm lưu hồ sơ người dùng, catalog sản phẩm và mã OTP ngắn hạn.',
        en: 'Design Redis memory sizing, eviction policy, and TTL strategy for a multi-tenant API cache storing user profiles, product catalogs, and short-lived OTP codes on the same platform.',
      },
      functionalRequirements: [
        {
          vi: 'Cache 20 triệu hồ sơ người dùng với độ cũ tối đa dưới 10 phút.',
          en: 'Cache 20M user profiles with bounded staleness under 10 minutes.',
        },
        {
          vi: 'Phục vụ catalog sản phẩm lệch mạnh (5% SKU chiếm 80% traffic) ngay cả khi có job analytics quét toàn bộ mỗi đêm.',
          en: 'Serve a skewed product catalog where 5% of SKUs generate 80% of traffic despite nightly analytics scans.',
        },
        {
          vi: 'Lưu mã OTP 6 chữ số bắt buộc hết hạn đúng 5 phút và tuyệt đối không bị evict sớm.',
          en: 'Store 6-digit OTP verification codes that must strictly expire in 5 minutes and never be evicted early.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Duy trì cache hit ratio >= 92% trong suốt thời gian chạy quét catalog ban đêm.',
          en: 'Maintain >= 92% cache hit ratio during nightly catalog crawls.',
        },
        {
          vi: 'Ngăn lỗi xác thực OTP do áp lực RAM từ cache hồ sơ người dùng.',
          en: 'Prevent OTP delivery/verification failures caused by RAM pressure from profile caching.',
        },
        {
          vi: 'Tránh đột biến hết hạn TTL đồng loạt sau các job nạp ấm cache theo lô.',
          en: 'Avoid synchronized TTL expiration spikes after batch cache-warming jobs.',
        },
      ],
      estimation: {
        vi: 'Tập nóng (20% của 20M hồ sơ = 4M) × 1,5 KB (payload + ~80B metadata Redis) ≈ 6 GB. Cộng thêm 40% headroom (phân mảnh + fork RDB/AOF copy-on-write + đỉnh tải) ≈ 10 GB RAM khả dụng. OTP: 50K mã đang hoạt động × 200B ≈ 10 MB.',
        en: 'Hot working set (20% of 20M profiles = 4M) × 1.5 KB (payload + ~80B Redis overhead) ≈ 6 GB. Add 40% headroom (fragmentation + RDB/AOF fork CoW + bursts) ≈ 10 GB Redis usable RAM per shard/pool. OTPs: 50K active × 200B ≈ 10 MB.',
      },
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
        {
          vi: 'Tách Redis thành hai cụm cô lập: Pool A cho dữ liệu cache có thể evict và Pool B cho trạng thái tạm thời quan trọng (OTP, rate-limit, lock).',
          en: 'Split Redis into two isolated clusters: Pool A for evictable read caches and Pool B for critical ephemeral state (OTPs, rate-limit counters, locks).',
        },
        {
          vi: 'Cấu hình Pool A với `allkeys-lfu` để job quét catalog ban đêm không đẩy sạch sản phẩm nóng khỏi RAM.',
          en: 'Configure Pool A with `allkeys-lfu` so one-off nightly catalog scans do not flush long-term hot products out of memory.',
        },
        {
          vi: 'Cấu hình Pool B với `noeviction` kèm cảnh báo ở ngưỡng 70% RAM để mã OTP không bao giờ bị xóa âm thầm.',
          en: 'Configure Pool B with `noeviction` plus alerting at 70% memory so OTP codes are never silently dropped under cache pressure.',
        },
        {
          vi: 'Gắn random TTL jitter (±10%) cho mọi key hồ sơ và sản phẩm nhằm dàn đều thời điểm hết hạn.',
          en: 'Attach random TTL jitter (±10%) to every cached profile and product entry to smear expirations smoothly over time.',
        },
        {
          vi: 'Bật `lazyfree-lazy-eviction yes` để việc giải phóng value lớn không khóa cứng vòng lặp đơn luồng của Redis.',
          en: 'Enable `lazyfree-lazy-eviction yes` so freeing large values never stalls Redis’s single-threaded event loop.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao `allkeys-lfu` vượt trội hơn `allkeys-lru` khi có job quét dữ liệu ban đêm?',
            en: 'Why does `allkeys-lfu` beat `allkeys-lru` when nightly batch scans happen?',
          },
          answer: {
            vi: 'LRU đẩy bất kỳ key nào vừa chạm vào lên đầu danh sách nóng, nên một lượt quét tuần tự qua 10M SKU lạnh sẽ quét bay toàn bộ tập nóng khỏi RAM (scan pollution). LFU theo dõi tần suất truy cập bằng bộ đếm Morris có suy giảm, giúp giữ chặt key thực sự phổ biến và loại nhanh các key chỉ đọc một lần.',
            en: 'LRU promotes any item touched once to the hottest end, so a single sequential scan over 10M cold SKUs sweeps the entire hot working set out of RAM (scan pollution). LFU tracks access frequency using a Morris logarithmic counter with decay, keeping genuinely popular items pinned while quickly evicting one-hit scans.',
          },
        },
        {
          question: {
            vi: 'Redis xấp xỉ LRU/LFU thế nào thay vì giữ một danh sách liên kết kép chính xác?',
            en: 'How does Redis approximate LRU/LFU instead of maintaining an exact linked list?',
          },
          answer: {
            vi: 'LRU chính xác toàn cục tốn thêm con trỏ doubly-linked list cho từng key. Redis lấy mẫu ngẫu nhiên `maxmemory-samples` (mặc định 5, chỉnh lên 10) key mỗi chu kỳ eviction rồi loại key cũ nhất/ít dùng nhất — đạt tỉ lệ hit gần như tương đương nhưng tiết kiệm đáng kể RAM.',
            en: 'Exact global LRU adds doubly-linked-list pointer overhead per key. Redis samples `maxmemory-samples` (default 5, tuned to 10) random keys per eviction cycle and drops the oldest/least-frequent one — nearly indistinguishable hit ratio at far lower RAM cost.',
          },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-sql-db'],
      hint: {
        vi: 'Tách riêng dữ liệu cache có thể evict khỏi dữ liệu đúng đắn tạm thời (OTP, lock) trước khi chọn chính sách eviction.',
        en: 'Separate evictable cache data from non-evictable correctness state (OTPs, locks) before picking an eviction policy.',
      },
      edgeCases: [
        {
          vi: 'Xóa hoặc evict big-key (>1 MB JSON) làm giật độ trễ vòng lặp chính của Redis',
          en: 'Big-key deletion/eviction (>1 MB JSON) blocks Redis main thread latency',
        },
        {
          vi: 'Cơ chế hết hạn chủ động vs lười khiến key hết hạn tạm chiếm RAM cho tới khi bị lấy mẫu',
          en: 'Active vs lazy expiration lets expired keys consume RAM temporarily until sampled',
        },
        {
          vi: 'Fork snapshot RDB làm mức RAM đỉnh tăng gần gấp đôi khi tải ghi nặng (copy-on-write)',
          en: 'RDB snapshot fork doubles peak RAM briefly under heavy writes (copy-on-write)',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w5-cache-invalidation',
      day: 2,
      title: 'Cache invalidation & consistency',
      difficulty: 'Medium',
      pattern: 'Delete-on-Write + CDC Invalidation + Lease Tokens',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
      referenceSource: 'USENIX NSDI 2013 (Meta)',
      prompt: {
        vi: 'Triệt tiêu lỗi dữ liệu cũ (stale reads) kéo dài trong dịch vụ hồ sơ mạng xã hội dùng MySQL (primary + read replicas) và cụm Redis/Memcache chạy qua hai AZ.',
        en: 'Eliminate persistent stale reads in a social profile service backed by MySQL (primary + read replicas) and a distributed Redis/Memcache cluster across two availability zones.',
      },
      functionalRequirements: [
        {
          vi: 'Đảm bảo các cập nhật hồ sơ (tên hiển thị, cờ riêng tư) xuất hiện khi đọc chỉ sau vài giây.',
          en: 'Ensure profile updates (display name, privacy flag) become visible to reads within seconds.',
        },
        {
          vi: 'Ngăn race condition giữa đọc miss và ghi cập nhật làm kẹt phiên bản cũ trong cache đến khi hết TTL.',
          en: 'Prevent concurrent read misses and writes from pinning an old profile version inside cache until TTL expiry.',
        },
        {
          vi: 'Giữ cache đồng bộ ngay cả khi app server crash ngay sau khi commit MySQL.',
          en: 'Keep caches synchronized even if the app crashes immediately after committing a MySQL write.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Giới hạn độ cũ tối đa <= 5 phút ngay cả khi mất một message invalidation.',
          en: 'Bound maximum staleness window to <= 5 minutes even if an invalidation message is dropped.',
        },
        {
          vi: 'Độ trễ lan truyền invalidation P99 < 500 ms trên cả hai AZ.',
          en: 'P99 cache invalidation propagation < 500 ms across both AZs.',
        },
        {
          vi: 'Xử lý tối thiểu 5.000 lượt cập nhật hồ sơ/giây mà không chặn API ghi.',
          en: 'Handle at least 5,000 profile updates/sec without blocking the write API.',
        },
      ],
      estimation: {
        vi: '5.000 cập nhật/giây × 2 lần invalidate ở 2 AZ = 10.000 lệnh Redis DEL/giây (rất nhẹ với cụm Redis 3 shard chịu 100K+ ops/giây). Đọc CDC binlog chỉ thêm < 100 ms độ trễ.',
        en: '5,000 updates/sec × 2 AZ invalidations = 10,000 Redis DEL commands/sec (trivial for a 3-shard Redis cluster handling 100K+ ops/sec). CDC binlog tail adds < 100 ms propagation lag.',
      },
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
        {
          vi: 'Đổi luồng ghi từ `SET cache` sang `UPDATE DB -> DELETE cache` để tránh hai writer đồng thời ghi đè ngược thứ tự.',
          en: 'Switch writes from `SET cache` to `UPDATE DB -> DELETE cache` so concurrent writers cannot overwrite newer values in reverse order.',
        },
        {
          vi: 'Gắn lease token ngắn hạn (hoặc kiểm tra version bằng Lua compare-and-set) cho mỗi lần miss nhằm từ chối backfill chậm nếu đã có DELETE chen ngang.',
          en: 'Attach a short-lived lease token (or version check via Lua compare-and-set) to every cache miss so delayed fills are rejected if a DELETE occurred mid-flight.',
        },
        {
          vi: 'Phát lệnh xóa cache từ consumer CDC/binlog (Debezium hoặc mcrouter) để app crash sau DB commit vẫn không bao giờ sót invalidation.',
          en: 'Drive cache invalidations from a CDC/binlog consumer (e.g., Debezium or mcrouter) so crashes after DB commit never skip deletion.',
        },
        {
          vi: 'Với phiên của chính người vừa sửa, ghim lượt đọc về DB primary hoặc cookie `user_version` trong 3–5 giây (read-your-writes).',
          en: 'For the editing user’s own session, pin reads to the DB primary or bump a `user_version` cookie for 3–5 seconds (read-your-writes).',
        },
        {
          vi: 'Luôn giữ một TTL hữu hạn có jitter (vd 5 phút) như lưới an toàn tự lành nếu có sự kiện xóa bị thất lạc.',
          en: 'Retain a finite jittered TTL (e.g., 5 min) on every key as a self-healing safety net against dropped invalidations.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Mô tả chính xác race condition khiến ngay cả `UPDATE DB -> DELETE cache` vẫn lưu dữ liệu cũ.',
            en: 'Walk through the exact race where even `UPDATE DB -> DELETE cache` stores stale data.',
          },
          answer: {
            vi: 'Reader A bị cache miss (key đang trống) và đọc bản cũ `v1` từ DB. Writer B commit `v2` và chạy `DELETE` lên key vốn đã rỗng. Sau đó Reader A chậm trễ mới chạy `SET v1`. Dùng lease token (bị vô hiệu khi có DELETE) hoặc nhúng `version` DB vào Lua script (`SET` chỉ khi `incoming.version > cached.version`) sẽ đóng kín cửa sổ này.',
            en: 'Reader A misses cache (key empty) and reads old `v1` from DB. Writer B commits `v2` and runs `DELETE` on the already-empty cache. Finally Reader A resumes and runs `SET v1`. A lease token (invalidated on DELETE) or embedding DB `version` inside a Lua script (`SET` only if `incoming.version > cached.version`) closes this window cleanly.',
          },
        },
        {
          question: {
            vi: 'Vì sao nên dùng CDC binlog để invalidate thay vì xóa cache trực tiếp trong code ứng dụng?',
            en: 'Why prefer CDC binlog invalidation over deleting directly inside the application service?',
          },
          answer: {
            vi: 'Xóa cache trong app vướng lỗi dual-write: nếu pod sập giữa `db.commit()` và `redis.del()`, dữ liệu cũ nằm yên đến hết TTL. Bắt sự kiện từ commit log DB tách rời invalidation khỏi caller, gom chung mọi service ghi, và chờ được tới khi read replica đuổi kịp vị trí binlog.',
            en: 'App-side deletes suffer dual-write failures: if the pod crashes between `db.commit()` and `redis.del()`, stale data lingers until TTL. Tailing the DB commit log decouples invalidation from callers, handles multiple writer services uniformly, and can wait until async read replicas reach the same binlog position before purging.',
          },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-event-stream'],
      hint: {
        vi: 'Hãy vẽ dòng thời gian xen kẽ: Reader A miss trước khi Writer B delete, nhưng lại ghi trả vào cache sau.',
        en: 'Think through interleaved timelines: Reader A misses before Writer B deletes, then writes back after.',
      },
      edgeCases: [
        {
          vi: 'Lệnh DELETE cache chạy trước khi async read replica kịp đồng bộ (lần miss sau lại nạp bản cũ)',
          en: 'Cache DELETE fires before async read replica catches up (next miss reloads old value)',
        },
        {
          vi: 'CDC relay bị trễ khi chạy migration cập nhật hàng loạt bản ghi',
          en: 'CDC relay lags during large schema migration batch updates',
        },
        {
          vi: 'Trễ invalidate cờ riêng tư khiến tài khoản vừa khóa vẫn lộ nội dung trong giây lát',
          en: 'Missing privacy-flag invalidation exposes a newly private account briefly',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w5-stampede-hot-keys',
      day: 3,
      title: 'Stampede, thundering herd & hot keys',
      difficulty: 'Medium',
      pattern: 'Singleflight + L1 Local Cache + Key Replication',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies',
      referenceSource: 'AWS Builders’ Library',
      prompt: {
        vi: 'Bảo vệ API tin nóng cùng tầng Redis/Postgres khi một bài báo viral hút 120.000 QPS và gây hàng loạt cache miss đồng thời lúc hết hạn hoặc biên tập lại.',
        en: 'Protect a breaking-news API and its Redis/Postgres tier when a single viral article attracts 120,000 QPS and triggers simultaneous cache misses upon expiration or editing.',
      },
      functionalRequirements: [
        {
          vi: 'Phục vụ đọc bài báo thịnh hành với P95 < 10 ms ngay cả khi traffic tăng đột biến 100×.',
          en: 'Serve trending article reads with sub-10 ms P95 latency even during 100× viral traffic spikes.',
        },
        {
          vi: 'Đảm bảo tối đa chỉ 1 truy vấn DB gốc làm mới một hot article trong mỗi cửa sổ refresh.',
          en: 'Ensure at most one origin DB query refreshes an expired hot article per refresh window.',
        },
        {
          vi: 'Ngăn một shard Redis duy nhất bị bão hòa CPU hoặc băng thông mạng bởi một key bài báo.',
          en: 'Prevent a single Redis shard from becoming CPU- or network-saturated by one article key.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Chịu đỉnh đọc 120.000 QPS trong khi giữ tải DB gốc < 500 QPS.',
          en: 'Handle 120,000 QPS read peak while keeping origin DB load < 500 QPS.',
        },
        {
          vi: 'Sống sót khi mất trọn một shard Redis mà không kéo sập dây chuyền DB.',
          en: 'Survive complete loss of one Redis shard without cascading DB collapse.',
        },
        {
          vi: 'Chấp nhận trả nội dung hơi cũ (< 30s) thay vì trả lỗi HTTP 500.',
          en: 'Gracefully serve slightly stale content (< 30s) rather than returning HTTP 500s.',
        },
      ],
      estimation: {
        vi: '120.000 QPS × 10 KB JSON bài báo = 1,2 GB/giây (9,6 Gbps) băng thông ra! Một shard Redis đơn lẻ không thể đẩy 9,6 Gbps trực tiếp; gánh 95% ở CDN/L1 giúp Redis chỉ còn 6.000 QPS (~60 MB/giây).',
        en: '120,000 QPS × 10 KB article JSON = 1.2 GB/s (9.6 Gbps) network egress! A single Redis shard cannot push 9.6 Gbps directly; offloading 95% to CDN/L1 cuts Redis to 6,000 QPS (~60 MB/s).',
      },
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
        {
          vi: 'Chặn phía trước bằng CDN caching với `s-maxage=30` + `stale-while-revalidate=60` để hấp thụ trên 90% đợt bùng nổ viral tại edge.',
          en: 'Front public articles with CDN caching using `s-maxage=30` + `stale-while-revalidate=60` to absorb 90%+ of viral bursts at the edge.',
        },
        {
          vi: 'Thêm L1 in-process cache nhỏ (TTL 2–5s, LRU giới hạn) ngay trong mỗi app server để top-100 hot key không phải đi qua mạng tới Redis.',
          en: 'Add a tiny L1 in-process cache (TTL 2–5s, bounded LRU) inside every app server so repeated hits for the top-100 hot keys never hit Redis over the network.',
        },
        {
          vi: 'Trên Redis L2, nhân bản các hot key ra `K=8` shard (`art:{id}:r0..r7`) và chọn ngẫu nhiên 1 bản khi đọc, biến 1 shard nóng thành 8.',
          en: 'On Redis L2, replicate detected hot keys across `K=8` shards (`art:{id}:r0..r7`) and pick a random copy per read, turning one hot shard into 8.',
        },
        {
          vi: 'Bảo vệ bước nạp lại từ DB bằng request coalescing theo key (singleflight nội bộ + Redis lease phân tán) để gom hàng nghìn miss thành 1 truy vấn DB.',
          en: 'Guard DB refills with per-key request coalescing (in-process singleflight + distributed Redis lease) so concurrent misses collapse into 1 DB query.',
        },
        {
          vi: 'Áp dụng Probabilistic Early Expiration (XFetch) hoặc làm mới nền để hot key được gia hạn *trước khi* chạm TTL cứng.',
          en: 'Apply Probabilistic Early Expiration (XFetch) or background pre-refresh so hot keys renew *before* their hard TTL hits zero.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh Singleflight Lock và Probabilistic Early Expiration (XFetch) khi chống stampede.',
            en: 'Compare Singleflight Lock vs Probabilistic Early Expiration (XFetch) for stampedes.',
          },
          answer: {
            vi: 'Singleflight/lease lock ép chặt chỉ đúng 1 request xuống DB mỗi cửa sổ, nhưng các request chờ bị tăng nhẹ tail latency (~50 ms sleep) và phải đặt TTL ngắn cho lock phòng chủ lock crash. XFetch không cần lock mà để các request xác suất hóa việc làm mới sớm trước khi hết hạn — không có lỗi lock, đổi lại có thể vài request cùng làm mới.',
            en: 'Singleflight/lease locks strictly limit origin refreshes to 1 request per window, though waiters suffer slight tail latency (~50 ms sleep) and lock contention must handle dead owners (short EX TTL). XFetch avoids locks entirely by letting requests probabilistically recompute slightly before expiry — zero lock failure modes, though a few concurrent requests may still refresh together.',
          },
        },
        {
          question: {
            vi: 'Làm sao tự động phát hiện hot key trước khi nó làm ngập một shard Redis?',
            en: 'How do you automatically detect hot keys before they saturate a Redis shard?',
          },
          answer: {
            vi: 'Theo dõi tần suất xấp xỉ qua thống kê LFU/`HOTKEYS` của Redis, một Count-Min Sketch nhẹ trong app/proxy, hoặc telemetry của Envoy/Twemproxy. Khi key vượt ngưỡng (vd 2.000 QPS), tự động đẩy lên L1 cache và bật chế độ nhân bản `K` shard trên Redis.',
            en: 'Track approximate frequencies using Redis `HOTKEYS`/LFU stats, a lightweight Count-Min Sketch in the app/proxy layer, or Envoy/Twemproxy telemetry. Once a key crosses e.g. 2,000 QPS, dynamically promote it into the app L1 cache and flip its Redis read mode to replicated copies.',
          },
        },
      ],
      buildingBlocks: ['bb-cdn', 'bb-cache-redis', 'bb-sql-db', 'bb-load-balancer'],
      hint: {
        vi: 'Đừng chỉ bảo vệ DB — hãy tính luôn băng thông mạng của một shard Redis ở mức 120K QPS × 10 KB.',
        en: 'Don’t stop at protecting the DB — check the network bandwidth of a single Redis shard at 120K QPS × 10 KB.',
      },
      edgeCases: [
        {
          vi: 'Chủ giữ lease bị crash trước khi kịp nạp cache (được giảm thiểu bằng TTL lock ngắn 3s)',
          en: 'Lease holder crashes before filling cache (mitigated by short 3s lock expiry)',
        },
        {
          vi: 'Đính chính tin nóng khẩn cấp phải purge đồng thời CDN + K shard Redis + chờ biên L1 TTL',
          en: 'Breaking correction edit must purge CDN + K Redis shards + L1 TTL bounds',
        },
        {
          vi: 'Lũ truy vấn link 404/đã xóa (cần negative cache + Bloom filter)',
          en: 'Negative lookup flood on deleted/404 viral link (requires negative cache + Bloom filter)',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w5-multi-layer-caching',
      day: 4,
      title: 'Multi-layer caching: browser, CDN, app, DB',
      difficulty: 'Medium',
      pattern: 'Defense-in-Depth Layered Cache Hierarchy',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.cloudflare.com/learning/cdn/what-is-a-cdn/',
      referenceSource: 'Cloudflare Learning',
      prompt: {
        vi: 'Thiết kế hệ thống cache 4 tầng (Browser → CDN → Application/Redis → Database buffer pool) cho trang bán lẻ quốc tế gồm tài nguyên tĩnh, trang sản phẩm bán động và giá cá nhân hóa.',
        en: 'Architect a 4-layer caching hierarchy (Browser → CDN → Application/Redis → Database buffer pool) for an international retail storefront with static assets, semi-dynamic product pages, and personalized pricing.',
      },
      functionalRequirements: [
        {
          vi: 'Phục vụ JS/CSS bundle và ảnh sản phẩm gần như tức thì cho lượt quay lại toàn cầu.',
          en: 'Serve JS/CSS bundles and product images instantaneously on repeat visits worldwide.',
        },
        {
          vi: 'Phục vụ trang catalog công khai từ POP edge gần nhất và xóa nhanh khi có flash sale.',
          en: 'Serve shared catalog pages from regional edge POPs with fast purge on flash-sale changes.',
        },
        {
          vi: 'Hiển thị giá/ưu đãi cá nhân hóa chính xác tuyệt đối, không rò rỉ dữ liệu người dùng này sang người dùng khác.',
          en: 'Render personalized user pricing/discounts accurately without leaking one user’s data to another.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Gánh >= 90% tổng request HTTP trước khi chạm tới origin app server.',
          en: 'Offload >= 90% of total HTTP requests before they reach origin app servers.',
        },
        {
          vi: 'Tuyệt đối không lộ PII hoặc giá cá nhân hóa trên cache CDN dùng chung.',
          en: 'Zero cross-user PII or personalized price leaks from shared CDN caches.',
        },
        {
          vi: 'Giữ CPU database catalog < 40% trong giờ mở bán flash sale.',
          en: 'Keep catalog DB CPU utilization < 40% during flash-sale launches.',
        },
      ],
      estimation: {
        vi: '100.000 QPS tổng: Browser cache hấp thụ ~40% (asset immutable) → 60K tới CDN; CDN hấp thụ ~75% (HTML/ảnh/JSON công khai) → 15K tới origin app; Redis L2 hấp thụ ~85% → ~2.250 QPS tới DB (tổng offload 97,7%).',
        en: '100,000 total QPS: Browser cache absorbs ~40% (immutable assets) → 60K hit CDN; CDN absorbs ~75% (public HTML/images/catalog JSON) → 15K hit origin apps; Redis L2 absorbs ~85% → ~2,250 QPS hit DB (97.7% total offload).',
      },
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
        {
          vi: 'Tầng 1 (Browser): gắn hash nội dung vào tên file tĩnh và trả `max-age=31536000, immutable` để không bao giờ phải invalidate thủ công ở trình duyệt.',
          en: 'Layer 1 (Browser): Fingerprint all static assets with content hashes and serve `max-age=31536000, immutable` so deploys never need manual browser invalidation.',
        },
        {
          vi: 'Tầng 2 (CDN Edge): cache HTML/JSON/ảnh công khai bằng `s-maxage`, `ETag` và `Surrogate-Key` để purge tức thì theo tag khi đổi flash sale.',
          en: 'Layer 2 (CDN Edge): Cache public catalog HTML/JSON/images with `s-maxage`, `ETag`, and `Surrogate-Key` tags for instant tag-based purge during flash sales.',
        },
        {
          vi: 'Tầng 3 (App L1 + Redis L2): tách hẳn dữ liệu cá nhân hóa khỏi fragment công khai; cache giá theo hạng thành viên trong Redis và gắn `Cache-Control: private` chặn CDN.',
          en: 'Layer 3 (App L1 + Redis L2): Split personalized responses from public catalog fragments; cache shared tier prices in Redis and prevent CDN caching via `Cache-Control: private`.',
        },
        {
          vi: 'Tầng 4 (Database): cấu hình `shared_buffers` / InnoDB buffer pool đủ ôm các trang B-tree index và dữ liệu nóng kèm read replicas.',
          en: 'Layer 4 (Database): Right-size Postgres `shared_buffers` / InnoDB buffer pool to hold hot B-tree index pages and active rows in RAM with read replicas.',
        },
        {
          vi: 'Chuẩn hóa query string và loại bỏ cookie không liên quan trên route công khai để tránh phân mảnh cache key ở CDN.',
          en: 'Prevent CDN cache-key fragmentation by normalizing query parameters and omitting irrelevant cookies from public catalog routes.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao TUYỆT ĐỐI không đặt `Vary: Cookie` lên một route CDN lưu lượng cao?',
            en: 'Why must you NEVER put `Vary: Cookie` on a high-traffic CDN route?',
          },
          answer: {
            vi: 'Mỗi người dùng mang cookie phiên/analytics riêng biệt, nên `Vary: Cookie` làm cache CDN vỡ thành hàng triệu bản sao không dùng chung được và kéo hit ratio về gần 0%. Hãy giữ route công khai không cookie và gọi endpoint `private` riêng cho dữ liệu cá nhân hóa.',
            en: 'Every user carries unique session/analytics cookies, so `Vary: Cookie` explodes the CDN cache into millions of unshareable entries and plunges edge hit ratio near 0%. Instead, keep public routes cookie-free on a separate endpoint and fetch personalized fragments via a `private` call.',
          },
        },
        {
          question: {
            vi: 'Vì sao version hóa bằng content-hash ưu việt hơn gọi CDN purge?',
            en: 'How does content-hash versioning solve invalidation better than CDN purges?',
          },
          answer: {
            vi: 'Purge CDN toàn cầu lan truyền bất đồng bộ (vài giây tới vài phút) và dễ khiến file JS cũ chạy lệch với API mới. Tên file gắn hash (`main.a83f1c.js`) biến asset thành bất biến: deploy chỉ cần trả HTML mới trỏ sang hash mới, triệt tiêu race invalidation.',
            en: 'Global CDN purges propagate eventually (seconds to minutes) and risk stale JS loading against new APIs. Content-hashed filenames (`main.a83f1c.js`) make assets immutable: deploys simply serve a new HTML document pointing at new hashes, eliminating invalidation races entirely.',
          },
        },
      ],
      buildingBlocks: ['bb-cdn', 'bb-api-gateway', 'bb-cache-redis', 'bb-sql-db'],
      hint: {
        vi: 'Tách rõ dữ liệu công khai có thể cache khỏi mảnh dữ liệu cá nhân hóa ngay tại ranh giới API.',
        en: 'Separate public cacheable data from private personalized fragments at the API boundary.',
      },
      edgeCases: [
        {
          vi: 'Cấu hình nhầm CDN cache luôn header `Set-Cookie` hoặc giá giảm riêng giữa các user',
          en: 'Misconfigured CDN caches `Set-Cookie` or personalized discount across users',
        },
        {
          vi: 'Tham số tracking (`?utm_source=...`) làm tụt thảm hại tỉ lệ hit của CDN',
          en: 'Query-string cache busting (`?utm_source=...`) tanks CDN hit ratio',
        },
        {
          vi: 'Truy vấn báo cáo quét toàn bảng làm loãng (thrash) buffer pool của database',
          en: 'DB buffer pool thrashing caused by unindexed sequential reporting scans',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w5-redis-leaderboard',
      day: 5,
      title: 'Real-time leaderboard with Redis sorted sets',
      difficulty: 'Medium',
      pattern: 'Redis ZSET (Skiplist) + Sharded Top-K Merge',
      exerciseType: 'drill',
      timeboxMinutes: 35,
      referenceUrl: 'https://redis.io/docs/latest/develop/data-types/sorted-sets/',
      referenceSource: 'Redis Docs',
      prompt: {
        vi: 'Thiết kế bảng xếp hạng game thời gian thực hỗ trợ 5 triệu người chơi/ngày, cộng điểm tức thì, xem Top-100 toàn cầu và "±5 người quanh tôi" kèm reset hàng ngày/tháng.',
        en: 'Design a real-time gaming leaderboard supporting 5M daily active players, instant score updates, Top-100 global rankings, and "±5 players around me" queries with daily/monthly resets.',
      },
      functionalRequirements: [
        {
          vi: 'Cộng hoặc cập nhật điểm người chơi nguyên tử sau mỗi trận đấu.',
          en: 'Increment or update a player’s score atomically after each match.',
        },
        {
          vi: 'Trả về Top-100 toàn cầu kèm điểm và thứ hạng theo thời gian thực.',
          en: 'Return the Top-100 global players with scores and ranks in real time.',
        },
        {
          vi: 'Trả về thứ hạng chính xác của bất kỳ người chơi nào cùng 5 người ngay trên và dưới.',
          en: 'Return any player’s exact rank plus the 5 players immediately above and below them.',
        },
        {
          vi: 'Lưu trữ bảng ngày/tháng gọn gàng mà không xóa dữ liệu trận đấu gốc.',
          en: 'Archive daily/monthly leaderboards cleanly without wiping live game state.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ đọc P99 < 15 ms cho cả Top-100 lẫn quanh tôi.',
          en: 'P99 read latency < 15 ms for Top-100 and around-me queries.',
        },
        {
          vi: 'Chịu đỉnh 20.000 lượt cập nhật điểm/giây mà không khóa đường đọc.',
          en: 'Sustain 20,000 score updates/sec peak without blocking reads.',
        },
        {
          vi: 'Phục hồi được bảng xếp hạng sau khi Redis sập (có nguồn sự thật bền vững trong DB).',
          en: 'Recover leaderboard state after a Redis crash (durable source of truth in DB).',
        },
      ],
      estimation: {
        vi: '5M DAU × ~48B/thành viên (cộng overhead skiplist ~96B tổng) ≈ 500 MB–1 GB RAM cho 1 bảng tháng! 20K ZINCRBY/giây chạy thoải mái trên 1 primary Redis (~100K ops/s), hoặc shard 8 cụm nếu lên tới 100M user.',
        en: '5M DAU × ~48 bytes/member (user_id + 8B float score + skiplist overhead ~96B total) ≈ 500 MB–1 GB RAM for one monthly board! 20K ZINCRBY/sec fits easily on a single Redis primary (~100K ops/s), or shard across 8 buckets if growth hits 100M players.',
      },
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
        {
          vi: 'Lưu thứ hạng nóng trong Redis Sorted Set (`ZSET`), kết hợp bảng băm (tra điểm O(1)) và skiplist (lấy rank/range O(log N)).',
          en: 'Store live rankings in Redis Sorted Set (`ZSET`), which pairs a hash table (O(1) score lookup) with a skiplist (O(log N) rank/range operations).',
        },
        {
          vi: 'Ghi nhận sự kiện điểm trận đấu bất biến vào Postgres/Kafka trước để luôn tái tạo được Redis sau sự cố mất điện.',
          en: 'Persist immutable match score records in Postgres/append-only log first (or asynchronously via Kafka) so the Redis leaderboard can always be rebuilt after a total outage.',
        },
        {
          vi: 'Tách điểm số khỏi thông tin hồ sơ: chỉ lưu `(user_id, score)` trong ZSET và batch-hydrate tên/avatar qua Redis `MGET`.',
          en: 'Separate score rankings from user metadata: store only `(user_id, score)` in ZSET and batch-hydrate names/avatars via Redis `MGET` (cached separately).',
        },
        {
          vi: 'Xử lý đồng điểm (tie-breaking) công bằng bằng cách nhúng phần thập phân timestamp vào điểm hoặc bảng phụ sắp xếp Top-1000.',
          en: 'Handle exact tie-breaking deterministically by encoding a fractional timestamp in the score or using composite lexicographical keys.',
        },
        {
          vi: 'Đặt hậu tố chu kỳ vào key (`lb:daily:2027-03-15`) để reset chỉ là chuyển key mới không downtime và giữ bảng cũ đến hết TTL.',
          en: 'Use period-suffixed keys (`lb:daily:2027-03-15`) so resets are zero-downtime key switches and past boards remain queryable until TTL expires.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Làm sao xử lý đồng điểm công bằng (ai đạt trước xếp trên)?',
            en: 'How do you handle tie-breaking fairly (earlier achiever ranks higher)?',
          },
          answer: {
            vi: 'Redis ZSET phá vỡ hòa điểm theo thứ tự từ điển ID thành viên, gây bất công cho ID nhỏ. Có thể mã hóa `composite_score = score + (1 - ts_fraction)` trong độ chính xác 53-bit của IEEE-754 double (đủ cho ~10⁷ điểm + timestamp ms), hoặc lưu bảng timestamp thứ cấp cho nhóm Top-1000.',
            en: 'Redis ZSET breaks identical scores lexicographically by member ID, which unfairly favors alphabetically larger IDs. Encode `composite_score = actual_score + (1 - ts_fraction)` within IEEE-754 double precision (53 bits of significand — enough for ~10⁷ points + ms timestamp), or use a dedicated second-order timestamp table for the Top-1000 display.',
          },
        },
        {
          question: {
            vi: 'Nếu bảng xếp hạng tăng lên 200M người dùng vượt quá 1 shard Redis thì làm sao?',
            en: 'What if the leaderboard grows to 200M users and exceeds one Redis shard?',
          },
          answer: {
            vi: 'Với Top-K toàn cầu: shard user theo `hash(user_id) % S` thành `S` ZSET, lấy Top-K mỗi shard rồi k-way merge trên app (rất nhanh!). Với thứ hạng chính xác toàn cầu: duy trì thêm các bucket khoảng điểm (vd mỗi 100 điểm kèm bộ đếm prefix) để ước lượng/tìm rank O(1)/O(log N) không cần quét mọi shard.',
            en: 'For Top-K global: shard users by `hash(user_id) % S` into `S` ZSETs, fetch Top-K from each shard, and k-way merge in the app (fast!). For exact global rank of arbitrary users: maintain coarse score-range buckets (e.g., 100-point buckets with cached prefix counts) so rank estimation stays O(1)/O(log N) without scanning every shard.',
          },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-sql-db', 'bb-event-stream'],
      hint: {
        vi: 'Một ZSET duy nhất dư sức ôm 5M người chơi (~1 GB); nhớ giữ JSON hồ sơ user nằm ngoài sorted set.',
        en: 'A single Redis ZSET easily holds 5M players (~1 GB); remember to keep user profile JSON out of the sorted set.',
      },
      edgeCases: [
        {
          vi: 'Webhook trận đấu gửi lặp làm cộng đúp điểm cho người chơi',
          en: 'Duplicate match webhook retries double-increment a player’s score',
        },
        {
          vi: 'Số thực IEEE-754 float64 mất chính xác nếu điểm vượt quá `2^53` (~9×10^15)',
          en: 'IEEE-754 float64 loses precision if score exceeds 2^53 (~9×10^15)',
        },
        {
          vi: 'Người chơi mới chưa có trận nào khiến `ZREVRANK` trả về `nil`',
          en: 'Querying Top-100 for unranked new player returns `r = nil` on ZREVRANK',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w5-news-feed',
      day: 6,
      title: 'Design a News Feed (fan-out on write vs read)',
      difficulty: 'Hard',
      pattern: 'Hybrid Fan-Out + Precomputed Redis Feed Cache',
      exerciseType: 'design',
      timeboxMinutes: 55,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed',
      referenceSource: 'Hello Interview',
      prompt: {
        vi: 'Thiết kế News Feed mạng xã hội (kiểu Instagram/Twitter) cho phép đăng bài, theo dõi tài khoản (kể cả người nổi tiếng có 50M follower) và tải timeline phân trang cực nhanh.',
        en: 'Design a social News Feed (Instagram/Twitter-style) where users publish posts, follow accounts (including celebrities with 50M followers), and load a fast, paginated home timeline.',
      },
      functionalRequirements: [
        {
          vi: 'Đăng bài viết kèm văn bản và tham chiếu ảnh/video tùy chọn.',
          en: 'Create a post containing text and optional media reference.',
        },
        {
          vi: 'Follow và unfollow tài khoản; cập nhật ảnh hưởng lên các lần tải feed sau.',
          en: 'Follow and unfollow users; reflect graph changes on future feed fetches.',
        },
        {
          vi: 'Lấy home feed phân trang bằng cursor theo thứ tự thời gian (hoặc xếp hạng).',
          en: 'Fetch paginated home feed sorted chronologically (or ranked) with cursor pagination.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ đọc home feed P99 < 200 ms trên quy mô 500M DAU.',
          en: 'P99 home feed read latency < 200 ms across 500M DAU.',
        },
        {
          vi: 'Độ sẵn sàng cao (99,99%), chấp nhận nhất quán cuối cùng khi lan truyền bài (< 5s).',
          en: 'High availability (99.99%) favoring eventual consistency on feed propagation (< 5s delay).',
        },
        {
          vi: 'Ngăn bài đăng của người nổi tiếng (50M follower) làm tắc nghẽn hàng đợi fan-out của user thường.',
          en: 'Prevent celebrity posts (50M followers) from stalling normal user fan-out queues.',
        },
      ],
      estimation: {
        vi: '500M DAU × 5 lần tải feed/ngày = 2,5B reads/ngày (~30K TB, ~100K đỉnh QPS). Bài đăng: 100M/ngày (~1,2K TB, ~5K đỉnh QPS). RAM cache feed: 500M user × 200 post ID × 8B ≈ 800 GB RAM (chỉ cache ~20% user hoạt động nóng ≈ 160 GB trên Redis cluster, hydrate riêng).',
        en: '500M DAU × 5 feed loads/day = 2.5B reads/day (~30K avg, ~100K peak QPS). Posts: 500M × 0.2 = 100M posts/day (~1.2K avg, ~5K peak QPS). Feed cache RAM: 500M active users × 200 post IDs × 8 bytes ≈ 800 GB RAM (keep only 20% active/daily hot ≈ 160 GB across a Redis cluster, hydrated separately).',
      },
      coreEntities: [
        'Post {post_id (Snowflake), author_id, body, media_url, created_at}',
        'FollowEdge {follower_id, followee_id, created_at}',
        'UserFeedCache (Redis ZSET/List): key="feed:{user_id}" -> [(post_id, ts)] capped at 500',
      ],
      apiSketch: `POST /v1/posts               {body, media_id} -> 201 {post_id}
POST /v1/users/{id}/follow                    -> 204
GET  /v1/feed?cursor={last_post_id}&limit=20  -> 200 {items[], next_cursor}`,
      highLevelDesign: [
        {
          vi: 'Đường ghi: lưu metadata bài viết vào Post DB sharded (media tải thẳng lên Object Storage/CDN qua presigned URL), sau đó phát `post.created` lên Kafka.',
          en: 'Write path: persist post metadata in sharded Post DB (media uploaded directly to Object Storage/CDN via presigned URL), then emit `post.created` to Kafka.',
        },
        {
          vi: 'Hybrid fan-out worker: với tác giả thường (< 10K follower), fan-out-on-write đẩy `post_id` vào danh sách Redis feed của từng follower đang hoạt động (bỏ qua user không mở app > 30 ngày).',
          en: 'Hybrid fan-out workers: for normal authors (< 10K followers), fan-out-on-write pushes `post_id` into each active follower’s precomputed Redis feed list (skipping dormant users inactive > 30 days).',
        },
        {
          vi: 'Tác giả nổi tiếng (>= 10K follower) KHÔNG đẩy vào hàng triệu Redis list; các bài mới của họ nằm trong cache riêng (`author:{id}:posts`).',
          en: 'Celebrity authors (>= 10K followers) are NOT pushed to millions of Redis lists; their recent post IDs sit in a dedicated author-timeline cache (`author:{id}:posts`).',
        },
        {
          vi: 'Đường đọc (kết hợp fan-out-on-read): đọc `feed:{user_id}`, kéo thêm bài mới từ các celebrity đang follow, rồi k-way merge lấy top 20 `post_id` theo Snowflake/điểm rank.',
          en: 'Read path (Fan-out-on-read merge): load cached `feed:{user_id}`, pull recent posts from any followed celebrities, k-way merge top 20 post IDs by Snowflake/rank score.',
        },
        {
          vi: 'Hydrate theo lô nội dung bài, hồ sơ tác giả và số like qua Redis MGET (ảnh/video tải qua URL CDN) để cache feed luôn siêu gọn.',
          en: 'Batch-hydrate post payloads, author profiles, and like counts via Redis MGET (and CDN URLs for media) to keep feed cache compact.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'So sánh Fan-Out-on-Write thuần, Fan-Out-on-Read thuần và mô hình Hybrid.',
            en: 'Compare pure Fan-Out-on-Write vs Fan-Out-on-Read vs Hybrid.',
          },
          answer: {
            vi: 'Fan-out-on-write thuần đọc O(1) (~1 ms Redis) nhưng dính "bài toán celebrity" (1 bài × 50M follower = 50M lượt ghi Redis → trễ nhiều phút và tốn RAM cho user ngủ đông). Fan-out-on-read ghi rẻ nhưng buộc mỗi lượt tải feed phải truy vấn hàng trăm tác giả và merge. Hybrid giữ đọc O(1) cho đồ thị thường đồng thời triệt tiêu hẳn bão ghi của celebrity.',
            en: 'Pure fan-out-on-write delivers O(1) reads (~1 ms Redis fetch) but suffers the "celebrity problem" (1 post × 50M followers = 50M Redis writes → minutes of lag and wasted RAM for inactive users). Pure fan-out-on-read makes writes cheap but forces reads to query hundreds of followed authors and merge on every load. Hybrid gives O(1) fast reads for normal graphs while completely eliminating celebrity write amplification.',
          },
        },
        {
          question: {
            vi: 'Làm sao giữ bộ nhớ feed cache có giới hạn và xử lý bài đã xóa/unfollow?',
            en: 'How do you keep feed cache memory bounded and avoid stale deleted/unfollowed posts?',
          },
          answer: {
            vi: 'Chỉ lưu `post_id` Snowflake 8 byte (không lưu JSON/ảnh), cắt mỗi list tối đa 200–500 mục, và evict feed của user vắng mặt > 30 ngày (tái tạo lười từ DB khi quay lại). Lúc hydrate, các bài đã xóa hoặc tác giả bị mute được lọc bỏ sạch mà không phải sửa hàng triệu list fan-out.',
            en: 'Store only 8-byte Snowflake `post_id`s (never full post JSON or images), cap each list to the latest 200–500 entries, and drop caches for users inactive > 30 days (rebuilding lazily from DB on return). On hydration, missing/deleted post IDs or muted authors are filtered cleanly without rewriting millions of fan-out lists.',
          },
        },
      ],
      buildingBlocks: [
        'bb-load-balancer',
        'bb-api-gateway',
        'bb-cache-redis',
        'bb-event-stream',
        'bb-nosql-kv',
        'bb-object-storage',
        'bb-cdn',
      ],
      hint: {
        vi: 'Chỉ lưu post ID siêu nhỏ trong Redis feed, hydrate riêng, và chuyển celebrity sang kéo khi đọc (pull-on-read).',
        en: 'Store tiny post IDs in Redis feeds, hydrate separately, and switch celebrities to pull-on-read.',
      },
      edgeCases: [
        {
          vi: 'Người dùng ngủ đông 6 tháng quay lại với cache Redis trống rỗng',
          en: 'Inactive user returns after 6 months with an evicted/empty Redis feed cache',
        },
        {
          vi: 'Vừa follow tài khoản mới nhưng kỳ vọng thấy bài cũ của họ ngay (backfill hoặc đọc hợp nhất)',
          en: 'Newly followed account expects historical posts immediately (backfill or union read)',
        },
        {
          vi: 'Bài viết đã xóa hoặc bị chặn vẫn nằm trong feed list cho tới khi bước hydrate lọc bỏ',
          en: 'Deleted or blocked post lingers inside follower feed lists until hydration filters it',
        },
      ],
    },
  ],
});
