import type { FoundationTopic } from '@/content/schema';

export const cachingInvalidation: FoundationTopic = {
  id: 'sd-f-caching-architecture',
  order: 7,
  readMinutes: 24,
  shortTitle: {
    vi: 'Cache & Invalidation',
    en: 'Caching Deep Dive',
  },
  badge: {
    vi: 'Nền tảng 07 · Caching',
    en: 'Foundation 07 · Caching',
  },
  title: {
    vi: 'Kiến trúc Caching, Eviction (LRU/LFU/W-TinyLFU) & Mẫu Invalidation',
    en: 'Caching Architecture, Eviction (LRU/LFU/W-TinyLFU) & Invalidation Patterns',
  },
  summary: {
    vi: 'So sánh Cache-Aside / Read-Through / Write-Through / Write-Back, toán khuếch đại Hit Ratio (`1 - H`), thuật toán eviction **LRU vs LFU vs W-TinyLFU**, race condition `DB → SET` vs `DB → DEL`, chống **Stampede** (Singleflight, XFetch, FB Memcache Leases), **Penetration** (Bloom/Negative Cache), **Avalanche** (Jitter TTL/Gutter Pool), **Hot Keys** và rủi ro "nghiện cache".',
    en: 'Master Cache-Aside vs Read/Write-Through vs Write-Back, hit-ratio DB leverage (`1 - H`), **LRU vs LFU vs W-TinyLFU**, the `DB→SET` stale race vs `DB→DEL`, **Stampede** guards (Singleflight, XFetch, FB Leases), **Penetration**, **Avalanche**, **Hot Keys**, and avoiding cache-addiction outages.',
  },
  whyItMatters: {
    vi: 'Bộ nhớ đệm Redis/Memcached là đòn bẩy rẻ nhất để cắt tải DB 10×–100×, nhưng cũng là nguồn sinh lỗi âm thầm nguy hiểm nhất: dữ liệu cũ kẹt vô hạn, cache hết hạn đồng loạt làm sập DB gốc, hay hệ thống "nghiện cache" đến mức không còn khởi động nổi khi cache lạnh.',
    en: 'Caching delivers the cheapest 10×–100× read speedup in backend engineering — yet also causes the nastiest outages: pinned stale reads, synchronized stampedes melting primary databases, and fleets too "addicted to cache" to survive a cold restart.',
  },
  concepts: [
    {
      heading: {
        vi: '4 Chiến lược Đọc/Ghi Cache & Đòn bẩy Hit Ratio (`1 - H`)',
        en: '4 Caching Topologies & Hit-Ratio DB Leverage (`1 - H`)',
      },
      explanation: {
        vi: 'Ở tải `100,000 read QPS`, mỗi phần trăm miss đi thẳng xuống DB. Nâng hit ratio `H` từ **`90%` → `99%`** cắt tải xuống DB **10 lần** (từ `10,000` xuống `1,000 QPS`). Chọn topology tùy mức chấp nhận độ trễ ghi và rủi ro mất dữ liệu.',
        en: 'Database load scales linearly with the **miss ratio (`1 - H`)**. Raising hit rate from **`90%` → `99%`** at `100k QPS` slashes DB traffic **10×** (`10,000 → 1,000 QPS`). Pick the write strategy matching your durability budget.',
      },
      bullets: [
        {
          vi: '**Cache-Aside (Lazy Loading — phổ biến nhất)**: App kiểm Redis → miss thì đọc DB → `SETEX` + jitter TTL; khi ghi thì ghi DB trước rồi `DEL key` (chịu lỗi Redis tốt, chỉ cache dữ liệu thực sự nóng).',
          en: '**Cache-Aside (Lazy Loading)**: App manages Redis directly; misses load DB and fill cache, writes commit DB then `DEL` keys. Resilient and keeps RAM focused on hot items.',
        },
        {
          vi: '**Read-Through / Write-Through**: Cache đứng trước DB tự nạp/ghi đồng bộ cả cache lẫn DB — đơn giản code app và ít stale hơn, nhưng mọi lần ghi đều tốn độ trễ 2 bước và dễ đầy cache bằng dữ liệu ghi rồi không ai đọc.',
          en: '**Read-/Write-Through**: Cache sits inline, syncing DB writes synchronously — cleaner app code at higher write latency and RAM churn from write-once cold items.',
        },
        {
          vi: '**Write-Back (Write-Behind)**: Ghi ngay vào cache rồi trả `200 OK`, gom batch xả xuống DB nền. Cực nhanh cho counter/analytics nhưng **mất dữ liệu nếu node cache crash trước khi flush!**',
          en: '**Write-Back (Write-Behind)**: Acks writes in RAM and flushes batched updates asynchronously — extreme write throughput at real crash-loss risk (suited for non-critical counters, never money).',
        },
      ],
    },
    {
      heading: {
        vi: 'Eviction Policies: LRU vs LFU vs Window-TinyLFU (W-TinyLFU)',
        en: 'Eviction Internals: LRU vs LFU vs Window-TinyLFU (W-TinyLFU)',
      },
      explanation: {
        vi: 'RAM luôn hữu hạn nên khi đầy, cache phải đẩy key cũ ra. **LRU** (ít dùng gần đây nhất) bị phá bởi quét tuần tự 1 lần (scan pollution); **LFU** (ít tần suất nhất) giữ mãi item từng hot tháng trước; **W-TinyLFU** (Caffeine/modern L1 caches) kết hợp ưu điểm cả hai bằng bộ lọc tần suất siêu gọn!',
        en: 'Memory is finite. Pure **LRU** gets wiped out by one-time sequential scans; pure **LFU** clings to yesterday’s viral hits. **W-TinyLFU** (Caffeine) beats both using a tiny sketch-based admission filter.',
      },
      bullets: [
        {
          vi: 'LRU (`HashMap + Doubly Linked List`): `O(1)` truy cập nhưng 1 job export quét toàn bộ 1 triệu user lạnh sẽ đẩy sạch top 100k user nóng ra khỏi cache!',
          en: 'LRU (`HashMap + DLL`): `O(1)` ops, yet a single batch scan of cold rows evicts genuinely hot working sets completely.',
        },
        {
          vi: 'LFU & Frequency Decay: Đếm số lần hit — kháng scan tốt nhưng **stale hot items** tồn tại dai dẳng trừ khi định kỳ giảm đôi bộ đếm (aging/decay).',
          en: 'LFU resists scans cleanly but suffers stale frequency accumulation unless counters periodically halve/decay.',
        },
        {
          vi: '**W-TinyLFU** (intuitively): Dành ~1% **Window LRU** đón burst mới → trước khi nhập vào 99% **Main SLRU** (Probation + Protected), item mới đấu tần suất ước lượng với nạn nhân qua **Count-Min Sketch (4-bit counters)** định kỳ chia đôi (`reset`) để quên quá khứ cũ → hit ratio tiệm cận tối ưu lý thuyết!',
          en: '**W-TinyLFU**: A tiny `~1%` Window LRU absorbs fresh bursts, then gates promotion into the `99%` Main Segmented-LRU via a compact **Count-Min Sketch** admission duel (periodically halved to age out old spikes)!',
        },
      ],
    },
    {
      heading: {
        vi: '3 Thảm họa Cache: Stampede, Penetration & Avalanche + Hot Keys',
        en: 'Cache Failure Modes: Stampede, Penetration, Avalanche & Hot Keys',
      },
      explanation: {
        vi: 'Đa phần sự cố sập DB có cache không đến từ tải bình thường, mà từ một đợt đánh trượt cache đồng bộ khi key hết hạn, key giả, hoặc một ngôi sao viral.',
        en: 'Database meltdowns behind caches usually strike through synchronized misses: expired hot keys, non-existent lookups, or single viral hot keys overwhelming one shard.',
      },
      bullets: [
        {
          vi: '**Cache Stampede / Thundering Herd** (1 hot key hết hạn): 10,000 request cùng miss và đập DB cùng lúc. Chặn bằng: (1) **Singleflight** (gộp các miss cùng key trong 1 process thành 1 DB query), (2) Distributed Lock (`SET NX PX`), (3) **XFetch** (tái tạo sớm xác suất trước TTL dựa trên `delta * beta * log(rand())`), hoặc (4) **FB Memcache Leases** (cấp 1 token nạp độc quyền cho miss đầu!).',
          en: '**Stampede / Herd**: One expiring viral key unleashes 10k simultaneous DB reads. Stop it via **Singleflight**, mutex locks, **XFetch** probabilistic early refresh, or **FB Memcache Leases**.',
        },
        {
          vi: '**Penetration** (key không tồn tại): Hacker/bot quét `user_id = -999999` xuyên thẳng xuống DB mãi mãi → cache giá trị rỗng ngắn hạn (**Negative Cache** TTL `30–60s`) hoặc đặt **Bloom Filter** phía trước.',
          en: '**Penetration**: Non-existent IDs bypass Redis perpetually — defend with short-TTL **negative caching** (`__NULL__`) or an upstream **Bloom filter**.',
        },
        {
          vi: '**Avalanche & Hot Keys**: Ngàn key hết hạn cùng giây (Avalanche) → **Jitter TTL (`±10–20%`)** + **Gutter Pool** dự phòng khi node Redis chết. Một **Hot Key** duy nhất đốt cháy 1 shard Redis (trần `~100k ops/s`) → đặt **L1 local in-process LRU** (TTL 2–5s) ngay trên app pods hoặc nhân bản key (`hot#0..7`)!',
          en: '**Avalanche & Hot Keys**: Add **TTL jitter** to break mass expirations and **Gutter Pools** for node loss. Protect single-shard **Hot Keys** with tiny in-process **L1 caches** (2–5s TTL) or salted replicated keys (`key#0..7`).',
        },
      ],
    },
    {
      heading: {
        vi: 'Write Invalidation Race (`DB → SET` vs `DB → DEL`) & "Addicted to Cache"',
        en: 'Invalidation Race (`DB → SET` vs `DB → DEL`) & Cache Addiction',
      },
      explanation: {
        vi: 'Dù có 1 câu nói nổi tiếng về độ khó của cache invalidation, lỗi thực tế thường lặp lại đúng 1 kịch bản race condition giữa 2 writer hoặc 1 reader và 1 writer chồng lấn.',
        en: 'Most stale-cache bugs stem from one concrete interleaving between concurrent writers and readers — plus the hidden risk of designing fleets that collapse whenever cache empties.',
      },
      bullets: [
        {
          vi: 'Vì sao **`DB → SET` lỗi nặng hơn `DB → DEL`**: Writer A ghi DB `v1`, chậm GC, Writer B ghi DB `v2` và `SET v2` vào Redis, rồi A tỉnh dậy `SET v1` đè lên → Redis kẹt `v1` tới hết TTL! Với **`DB → DEL`**, cả A và B chỉ xóa key nên reader sau cùng nạp đúng `v2` (hoặc dùng delayed double-delete / CDC outbox invalidation!).',
          en: 'Why **`DB → DEL`** beats **`DB → SET`**: Slow Writer A (`v1`) waking up after Writer B (`v2`) overwrites Redis with stale `v1`! Invalidating (`DEL`) forces the next miss to reload authoritative `v2`.',
        },
        {
          vi: 'Edge-case của `DB → DEL`: Reader đọc `v1` khi miss → Writer B ghi `v2` & `DEL` → Reader mới `SET v1`! Xử lý bằng **FB Memcache Lease token** (server từ chối `SET` nếu token bị vô hiệu hóa do `DEL` chen giữa!) hoặc **TTL ngắn + version check (CAS)**.',
          en: 'Remaining `DB → DEL` race: slow Reader holding `v1` writes after `DEL`! **FB Leases** reject stale `SET`s whose lease was invalidated, or use short TTLs + monotonic version tags.',
        },
        {
          vi: '**"Addicted to Cache"** (AWS Builders’ Library): Nếu cache giảm 98% tải DB (50×), 1 lần flush/restart toàn cụm Redis sẽ dội bão **50×** làm DB chết đứng mãi mãi (không thể tự ấm lại!). Giữ DB đủ capacity tối thiểu, ấm cache dần (canary warm-up) và giới hạn request miss đồng thời.',
          en: '**Addicted to Cache**: If Redis absorbs 98% of reads (`50×`), a full cache flush smashes the DB with `50×` traffic so it can never recover. Pre-warm caches, rate-limit DB refills, and avoid single global flushes.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Luôn dùng **Cache-Aside + `DB → DEL` + Jitter TTL (`±15%`)** làm mặc định an toàn — tránh `DB → SET` trên dữ liệu có nhiều luồng ghi.',
      en: 'Default to **Cache-Aside + `DB → DEL` + jittered TTL (`±15%`)**; avoid concurrent `DB → SET` overwrites.',
    },
    {
      vi: 'Đặt **Singleflight** trong app tier + **L1 local TTL 2–5s** cho 1% key nóng nhất để chặn đứng stampede lẫn bottleneck 1 shard Redis.',
      en: 'Pair in-process **Singleflight** with a tiny **2–5s L1 cache** for the top 1% viral keys to shield both Redis shards and the DB.',
    },
    {
      vi: 'Không bao giờ coi Redis là nguồn dữ liệu gốc (source of truth) nếu mất nó làm hỏng nghiệp vụ không thể phục hồi lại từ DB.',
      en: 'Never store irrecoverable business truth solely in volatile cache tiers unless an explicit durable store backs it.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Sự cố / Mẫu', en: 'Pattern / Failure' },
      { vi: 'Triệu chứng chính', en: 'Root Symptom' },
      { vi: 'Vũ khí khắc chế', en: 'Primary Mitigation' },
    ],
    rows: [
      {
        label: 'Stampede / Herd',
        metric: '1 hot key expires',
        note: {
          vi: '10k miss đập DB trong 1 ms → **Singleflight**, **Mutex**, **XFetch**, **Lease**.',
          en: '10k concurrent misses hit DB → **Singleflight**, **Mutex**, **XFetch**, or **Leases**.',
        },
      },
      {
        label: 'Penetration',
        metric: 'Repeated invalid keys',
        note: {
          vi: 'Key không tồn tại xuyên cache mãi mãi → **Negative Cache** / **Bloom Filter**.',
          en: 'Missing keys bypass cache continuously → **Negative Cache** / **Bloom Filter**.',
        },
      },
      {
        label: 'Avalanche',
        metric: 'Mass TTL expiration',
        note: {
          vi: 'Nạp cache cùng giờ hết hạn cùng giây → **Jitter TTL** + **Gutter Pool**.',
          en: 'Coincident TTL expirations → **Jittered TTLs** + **Gutter Pools**.',
        },
      },
      {
        label: 'Hot Key Shard Skew',
        metric: '>100k ops/s on 1 key',
        note: {
          vi: '1 shard Redis cháy CPU dù cụm rảnh → **L1 local LRU** + **salted key copies**.',
          en: 'One shard saturates while fleet sits idle → **L1 local cache** + **replicated keys**.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Timeline Stale Race (`DB→SET` vs `DB→DEL`) & XFetch Probabilistic Early Refresh',
        en: 'Stale Write Race Timeline & XFetch Early Refresh (Python)',
      },
      complexity: 'O(1) per lookup',
      code: `# === RACE CONDITION: WHY DB->SET FAILS ===
# T1: Writer A commits DB = v1   (paused by GC before cache write)
# T2: Writer B commits DB = v2   -> Redis SET key = v2
# T3: Writer A resumes           -> Redis SET key = v1  <-- PINNED STALE v1!
#
# With DB->DEL: both A and B issue DEL(key); next reader fetches v2 cleanly.

# === XFETCH (Optimal Probabilistic Stampede Guard) ===
import math, random, time

def should_refresh_early(ttl_expiry_ts: float, compute_sec: float, beta: float = 1.0) -> bool:
    # As expiry approaches, -compute_sec * beta * ln(rand) widens early-refresh window
    delta_bias = -compute_sec * beta * math.log(max(random.random(), 1e-9))
    return (time.time() + delta_bias) >= ttl_expiry_ts
# Only ~1 lucky reader refreshes BEFORE TTL=0; everyone else keeps hitting warm RAM!`,
    },
  ],
  pitfalls: [
    {
      vi: 'Quên serialize null (negative cache) khi người dùng/bot dò ID ngẫu nhiên không tồn tại.',
      en: 'Skipping negative caching leaves non-existent ID lookups hammering DB primary indexes forever.',
    },
    {
      vi: 'Lưu object JSON khổng lồ (`>1 MB` "big key") trong Redis đơn luồng làm đứng toàn bộ lệnh `GET/SET` của hàng nghìn user khác!',
      en: 'Storing multi-MB JSON blobs inside single-threaded Redis stalls every unrelated command behind serialization spikes.',
    },
    {
      vi: 'Cứ chạy `KEYS *` trên production Redis (`O(N)` blocking) thay vì `SCAN` cursor.',
      en: 'Executing `KEYS *` on production Redis blocks the single-threaded event loop — always use `SCAN`.',
    },
    {
      vi: 'Chưa từng diễn tập kịch bản **Cold Cache Start** trước sự kiện bán hàng lớn khiến toàn hệ thống chết đứng ở giây đầu tiên.',
      en: 'Failing to test cold-cache restarts or rate-limit DB refills turns minor Redis failovers into prolonged DB outages.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f7c-q1',
      question: {
        vi: 'Ở tải `200,000 QPS`, nếu hit ratio của Redis tụt nhẹ từ `99%` xuống `95%` sau 1 lần đổi cấu hình TTL, tải đập xuống Postgres tăng mấy lần?',
        en: 'At `200,000 QPS`, if Redis hit ratio slips from `99%` to `95%`, how much harder does Postgres get hit?',
      },
      answer: {
        vi: 'Miss ratio tăng từ `1%` (`2,000 QPS`) lên `5%` (`10,000 QPS`) — tức tải DB **tăng gấp 5 lần** chỉ vì mất 4% hit ratio!',
        en: 'Misses climb from `1%` (`2,000 QPS`) to `5%` (`10,000 QPS`) — a **5× DB traffic surge** from just a 4-point drop!',
      },
    },
    {
      id: 'sd-f7c-q2',
      question: {
        vi: 'Tại sao **W-TinyLFU** đánh bại cả LRU lẫn LFU trên workload thực tế?',
        en: 'Why does **W-TinyLFU** consistently outperform plain LRU and plain LFU in real caches?',
      },
      answer: {
        vi: 'LRU mất hết dữ liệu nóng khi có 1 lượt quét lớn; LFU ôm khư khư key cũ từ tuần trước. W-TinyLFU dùng 1% cửa sổ đón burst + bộ lọc Count-Min Sketch định kỳ chia đôi (`aging`) để chỉ thăng cấp key thật sự nóng **ở thời điểm hiện tại**.',
        en: 'It absorbs fresh bursts in a tiny window LRU, guards main cache admission via a compact Count-Min Sketch duel, and periodically halves counters to forget yesterday’s viral items.',
      },
    },
    {
      id: 'sd-f7c-q3',
      question: {
        vi: 'Cơ chế **Lease** trong bài báo Scaling Memcache at Facebook (NSDI’13) giải quyết cùng lúc 2 vấn đề nào?',
        en: 'Which TWO caching problems do **Leases** solve simultaneously in Facebook’s Memcache paper?',
      },
      answer: {
        vi: '(1) **Thundering Herd / Stampede** (chỉ 1 miss đầu tiên nhận lease token nạp DB, các miss khác nhận retry/cũ), và (2) **Stale `SET` race** (nếu có `DEL` chen giữa lúc miss đang đọc DB, token cũ bị vô hiệu nên lệnh `SET` cũ bị từ chối!).',
        en: '(1) **Thundering herds** (only the first miss wins the DB-fill lease) and (2) **stale sets** (an intervening delete invalidates the lease token so the slow reader cannot poison cache).',
      },
    },
    {
      id: 'sd-f7c-q4',
      question: {
        vi: 'Một Redis shard chịu tối đa `100k ops/s`, nhưng 1 bài đăng người nổi tiếng đột ngột nhận `500k reads/s`. Sửa thế nào?',
        en: 'One viral post draws `500k reads/s` against a Redis shard capped at `100k ops/s`. How do you fix it?',
      },
      answer: {
        vi: 'Thêm **L1 local in-process cache** (TTL 1–5s ngay trên RAM app servers — biến 500k req thành vài chục req/s xuống Redis!) hoặc CDN edge caching / nhân bản key sang nhiều shard (`post:99#0..9`).',
        en: 'Layer a tiny **in-process L1 cache** (1–5s TTL across app pods), front public reads with a CDN, or replicate the hot key across shards (`key#0..9`).',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Caching Challenges and Strategies',
      authorOrSource: 'Marc Brooker (AWS Builders’ Library)',
      kind: 'blog',
      url: 'https://builder.aws.com/content/3K9TeXp6strMiJ4vhakpRD7BQWO/caching-challenges-and-strategies',
      sectionHint: {
        vi: 'Đọc kỹ mục Cache Churn, Cold Starts và "Systems Addicted to Caching"',
        en: 'Focus on Metastable Cold Starts, TTL jitter, and avoiding cache addiction',
      },
      whyRead: {
        vi: 'Bài học thực chiến về những cách cache âm thầm phá sập production khi restart hoặc thay đổi lưu lượng.',
        en: 'Battle-tested AWS insight into metastable cold-cache failures and designing safe degradation.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'Scaling Memcache at Facebook (NSDI’13)',
      authorOrSource: 'Nishtala et al. (Meta / USENIX)',
      kind: 'paper',
      url: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
      sectionHint: {
        vi: 'Đọc mục 3 (Leases, Stale Sets, Gutter Pool) và mục 4 (Regional Replication)',
        en: 'Focus on Sec. 3 (Leases, Gutter Pool) and Sec. 4 (Cross-Region Invalidation)',
      },
      whyRead: {
        vi: 'Bài báo nền tảng khai sinh lease token, gutter pool chống sập node và cách invalidate cache liên lục địa.',
        en: 'Seminal distributed-caching paper introducing leases, gutter pools, and multi-region invalidation at billion-user scale.',
      },
      estimatedTime: '30 min',
      level: 'deep',
    },
    {
      title: 'Caffeine Wiki — W-TinyLFU Efficiency & Benchmarks',
      authorOrSource: 'Ben Manes (Caffeine)',
      kind: 'docs',
      url: 'https://github.com/ben-manes/caffeine/wiki/Efficiency',
      sectionHint: {
        vi: 'Xem biểu đồ so sánh hit ratio giữa LRU, LFU và W-TinyLFU trên search/database traces',
        en: 'Inspect hit-rate charts comparing LRU, LFU, ARC, and W-TinyLFU on real production traces',
      },
      whyRead: {
        vi: 'Chứng minh bằng số liệu thật lý do các thư viện cache hiện đại bỏ LRU thuần sang W-TinyLFU.',
        en: 'Empirical proof showing why sketch-based W-TinyLFU replaces textbook LRU in modern L1 caches.',
      },
      estimatedTime: '15 min',
      level: 'deep',
    },
    {
      title: 'Redis Documentation',
      authorOrSource: 'Redis',
      kind: 'docs',
      url: 'https://redis.io/docs/latest/',
      sectionHint: {
        vi: 'Đọc phần Eviction Policies (`allkeys-lru` vs `allkeys-lfu`), Persistence (RDB/AOF) & Data Types',
        en: 'Read Key Eviction Policies, Persistence (RDB vs AOF), and Sorted Sets / Streams',
      },
      whyRead: {
        vi: 'Nắm đúng hành vi đơn luồng, cách cấu hình eviction khi OOM và chọn đúng kiểu dữ liệu (`ZSET`, `HLL`, `Lua`).',
        en: 'Grounds interview designs in Redis’s actual single-threaded execution, eviction modes, and specialized structures.',
      },
      estimatedTime: '20 min',
      level: 'reference',
    },
  ],
  resourceIds: ['sd-aws-caching', 'sd-memcache-fb', 'sd-redis-docs'],
};
