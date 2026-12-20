import { defineWeek, type DesignLesson } from '@/content/schema';

export const week11 = defineWeek<DesignLesson>({
  week: 11,
  phase: 3,
  title: {
    vi: 'Độ tin cậy, Rate Limiting & Quan sát hệ thống',
    en: 'Reliability, Rate Limiting & Observability',
  },
  subtitle: {
    vi: 'Bảo vệ API bằng rate limiter, retry có jitter, SLO, metrics và bảo mật cơ bản.',
    en: 'Protect APIs with rate limiters, retries with jitter, SLOs, metrics, and security basics.',
  },
  shortLabel: {
    vi: 'Độ tin cậy, Rate Limit & Giám sát',
    en: 'Reliability, Limiting & SRE',
  },
  topicKey: 'Reliability & Ops',
  lessonTopic: 'Reliability, Rate Limiting & Observability',
  focusPatterns: ['Rate Limit Algorithms', 'Backoff + Jitter', 'Circuit Breakers', 'SLOs & Error Budgets'],
  prerequisites: [5, 8],
  mindmap: { cx: 136, y: 566 },
  resourceIds: [
    'sd-stripe-rate-limiters',
    'sd-aws-backoff',
    'sd-sre-slo',
    'sd-owasp-api',
    'sd-redis-docs',
    'sd-hello-core-concepts',
  ],
  capsule: {
    title: {
      vi: 'Case Study: Google SRE — SLO & Error Budget',
      en: 'Case Study: Google SRE — SLOs & Error Budgets',
    },
    category: 'Case Study',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'SLI đo trải nghiệm thật của user (p99 latency, tỷ lệ thành công); SLO đặt mục tiêu; SLA gắn điều khoản phạt hợp đồng.',
        en: 'SLI measures user-facing behavior (e.g., p99 latency, success ratio); SLO sets the target; SLA adds contractual penalties.',
      },
      {
        vi: '100% uptime là mục tiêu sai — error budget biến mâu thuẫn giữa độ ổn định và tốc độ ra tính năng thành con số rõ ràng.',
        en: '100% uptime is the wrong goal — error budgets turn reliability vs feature velocity into a shared quantitative trade-off.',
      },
      {
        vi: 'Cảnh báo theo triệu chứng (burn rate / vi phạm SLO) thay vì báo ồn do CPU tăng ngắn hạn.',
        en: 'Alert on symptoms (burn rate / SLO violation) rather than noisy low-level CPU spikes.',
      },
      {
        vi: 'Kết hợp timeout, retry giới hạn kèm exponential backoff + full jitter và circuit breaker để chặn sập dây chuyền.',
        en: 'Combine client timeouts, capped retries with exponential backoff + full jitter, and circuit breakers to stop cascading failures.',
      },
    ],
    interviewPrompt: {
      vi: 'Bạn chọn SLI/SLO thế nào cho API thanh toán và chặn bão retry từ mobile app đánh sập backend ra sao?',
      en: 'How would you pick SLIs/SLOs for a checkout API and stop a retrying mobile client fleet from DDoSing your backend?',
    },
    resourceIds: ['sd-sre-slo', 'sd-aws-backoff', 'sd-stripe-rate-limiters'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 10,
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
            note: {
              vi: 'Cho phép burst tốt, dễ triển khai bằng Lua',
              en: 'Burst-friendly; compact Redis Lua implementation',
            },
          },
          {
            operation: 'Leaky Bucket',
            average: 'O(1) outflow rate',
            worst: 'Queue buildup / tail latency',
            note: {
              vi: 'Làm phẳng lưu lượng tuyệt đối cho downstream yếu',
              en: 'Smooths egress rate; can stall bursty callers',
            },
          },
          {
            operation: 'Fixed Window Counter',
            average: 'O(1) time · 1 int',
            worst: '2× spike at boundary',
            note: {
              vi: 'Đơn giản nhất nhưng dễ bị burst ở mép cửa sổ',
              en: 'Cheapest state, vulnerable to boundary bursts',
            },
          },
          {
            operation: 'Sliding Window Log',
            average: 'O(k) timestamps/user',
            worst: 'High RAM at scale',
            note: {
              vi: 'Chính xác tuyệt đối nhưng tốn bộ nhớ khi limit lớn',
              en: 'Exact enforcement, expensive memory (Sorted Set)',
            },
          },
          {
            operation: 'Sliding Window Counter',
            average: 'O(1) time · 2 ints',
            worst: 'Minor approximation error',
            note: {
              vi: 'Cân bằng xuất sắc giữa chính xác và RAM nhỏ',
              en: 'Near-exact hybrid at O(1) memory cost',
            },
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
          en: "As AWS Builders' Library highlights, retries are inherently selfish—they boost one caller’s odds by adding load to an already struggling service. Prevent cascading failure by sizing timeouts to downstream tail latency (e.g., p99.9), retrying at one layer only, enforcing a retry budget (e.g., max 10% overhead), applying capped exponential backoff with full jitter, and short-circuiting dead dependencies via circuit breakers.",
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
        sourceName: "AWS Builders' Library",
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
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w10-rate-limiting-algos',
      day: 0,
      title: 'Rate limiting algorithms (token/leaky bucket, sliding window)',
      difficulty: 'Easy',
      pattern: 'Algorithm Trade-offs: Burst vs Accuracy vs Memory',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://stripe.com/blog/rate-limiters',
      referenceSource: 'Stripe Engineering — Scaling your API with rate limiters',
      prompt: {
        vi: 'So sánh Token Bucket, Leaky Bucket, Fixed Window Counter, Sliding Window Log và Sliding Window Counter cho 3 API: (1) public REST API cho phép burst ngắn, (2) bộ gửi webhook tới server đối tác yếu, và (3) endpoint gửi OTP đăng nhập nghiêm ngặt (tối đa 5 lần/phút).',
        en: 'Compare Token Bucket, Leaky Bucket, Fixed Window Counter, Sliding Window Log, and Sliding Window Counter for three APIs: (1) public REST API allowing short bursts, (2) outbound webhook sender to fragile partner servers, and (3) strict login OTP endpoint (max 5/min).',
      },
      functionalRequirements: [
        {
          vi: 'Phân loại request cho phép hoặc từ chối (`429 Too Many Requests`) theo quota cấu hình cho từng key.',
          en: 'Classify requests as allowed or rejected (`429 Too Many Requests`) based on configured per-key quotas.',
        },
        {
          vi: 'Trả kèm header `Retry-After` và số lượt còn lại để client tuân thủ.',
          en: 'Return `Retry-After` and remaining quota headers to compliant clients.',
        },
        {
          vi: 'Chọn đúng thuật toán theo ràng buộc workload (khả năng burst, độ chặt chẽ, bộ nhớ).',
          en: 'Select the optimal algorithm per workload constraint (burstiness, strictness, memory).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Dung lượng bộ nhớ < 100 B/user đang hoạt động với API thông thường.',
          en: 'Memory footprint < 100 B per active user key for general API endpoints.',
        },
        {
          vi: 'Độ trễ kiểm tra p99 < 2 ms.',
          en: 'Decision latency < 2 ms overhead at p99.',
        },
        {
          vi: 'Không bị race condition khi nhiều request cùng ập tới cho một key.',
          en: 'Zero race conditions when multiple requests arrive concurrently for the same key.',
        },
      ],
      estimation: {
        vi: '10M user API, 100k QPS tổng. Sliding Window Log lưu 100 timestamp × 8 B = 800 B/user → ~8 GB RAM (phình tuyến tính theo limit!). Token Bucket / Sliding Window Counter chỉ lưu ~2 con số (~64–80 B kể cả overhead Redis) ≈ 800 MB RAM — tiết kiệm gấp 10× và không phụ thuộc độ lớn limit.',
        en: '10M active API users, 100k QPS total. Sliding Window Log storing 100 timestamps * 8 B = 800 B/user -> ~8 GB RAM (grows linearly with limit!). Token Bucket / Sliding Window Counter stores ~2 numbers (16 B + Redis key overhead ~64 B) ≈ 800 MB RAM — 10x smaller and independent of QPS limit.',
      },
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
        {
          vi: 'Dùng **Token Bucket** cho public REST API: cho phép burst hợp lệ ngắn hạn (vd tải trang bắn 15 API cùng lúc) mà vẫn giữ tốc độ trung bình trong O(1) RAM.',
          en: 'Match public REST APIs to **Token Bucket**: allows legitimate short bursts (e.g., page load firing 15 calls) while enforcing steady average rate in O(1) memory.',
        },
        {
          vi: 'Dùng **Leaky Bucket** (hàng đợi FIFO xả đều) cho outbound webhook để đảm bảo server đối tác yếu không bao giờ bị sốc đỉnh tải.',
          en: 'Match fragile outbound webhook senders to **Leaky Bucket** (FIFO queue drained at a constant rate) to guarantee downstream partners never see spikes.',
        },
        {
          vi: 'Dùng **Sliding Window Log** (đếm chính xác từng timestamp với k=5 rất nhỏ) hoặc Redis Lua Token Bucket cho endpoint bảo mật nghiêm ngặt như OTP.',
          en: 'Match strict low-quota security endpoints (5 OTP/min) to **Sliding Window Log** (exact per-timestamp enforcement with tiny k=5 cost) or Redis Lua Token Bucket.',
        },
        {
          vi: 'Thực thi toàn bộ logic kiểm tra trong Redis Lua script nguyên tử để chặn race condition đọc-rồi-cộng.',
          en: 'Execute all checks atomically inside Redis Lua scripts to avoid check-then-increment races.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Fixed Window Counter dễ bị kẻ gian vượt mặt?',
            en: 'Why does Fixed Window Counter fail against a savvy abuser?',
          },
          answer: {
            vi: 'Với giới hạn 100 req/phút, client có thể bắn 100 request lúc `00:59` và tiếp 100 request lúc `01:01` — lọt 200 request (gấp đôi limit) chỉ trong 2 giây ngay mép đổi cửa sổ. Sliding Window Counter sửa lỗi này rất rẻ bằng trọng số phần chồng lấn.',
            en: 'With a limit of 100 req/min, a client can send 100 requests at `00:59` and another 100 requests at `01:01` — passing 200 requests (2x the limit) within a 2-second span across the reset boundary. Sliding Window Counter fixes this cheaply with weighted overlap.',
          },
        },
        {
          question: {
            vi: 'Vì sao nên ghép Concurrent-request Limiter bên cạnh QPS Rate Limiter?',
            en: 'Why add a concurrent-request limiter alongside a QPS rate limiter?',
          },
          answer: {
            vi: 'Như Stripe từng chia sẻ, một client chỉ gửi 5 req/s vẫn có thể làm cạn worker thread nếu mỗi request chạy truy vấn nặng 10 giây (chiếm 50 thread song song!). Concurrency limiter giới hạn số request đang xử lý đồng thời của từng tenant bất kể tốc độ gửi.',
            en: 'As Stripe notes, a client sending just 5 req/sec can still exhaust worker threads if each request triggers an expensive 10-second query (50 concurrent threads consumed!). A concurrency limiter caps in-flight requests per tenant regardless of arrival rate.',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-cache-redis'],
      hint: {
        vi: 'Luôn gắn lựa chọn thuật toán với chi phí RAM/user VÀ nhu cầu của hệ thống đích (cần làm phẳng tuyệt đối → Leaky; thân thiện burst UX → Token).',
        en: 'Always tie your algorithm pick to memory cost per user AND whether the downstream wants burst smoothing (Leaky) or UX burst tolerance (Token).',
      },
      edgeCases: [
        {
          vi: 'Lệch đồng hồ giữa các gateway khi tự truyền `now` vào Redis (hãy dùng `TIME` của Redis trong Lua).',
          en: 'Clock skew between gateways passing `now` into Redis (use Redis `TIME` inside Lua instead).',
        },
        {
          vi: 'Bão retry đồng bộ khi hàng nghìn client thử lại đúng giây `X-RateLimit-Reset`.',
          en: 'Thundering retry storm when thousands of clients retry at exact `X-RateLimit-Reset` second.',
        },
        {
          vi: 'Quên gắn TTL cho key làm Redis OOM vì hàng triệu IP vãng lai chỉ gọi 1 lần.',
          en: 'Missing key TTL causing Redis OOM from millions of one-time anonymous IP addresses.',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w10-timeouts-retries-cb',
      day: 1,
      title: 'Timeouts, retries, backoff+jitter, circuit breakers',
      difficulty: 'Medium',
      pattern: 'Bounded Retry Budget + Full Jitter + Circuit Breaker',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
      referenceSource: 'AWS Builders’ Library — Timeouts, retries, and backoff with jitter',
      prompt: {
        vi: 'Một API service gọi 3 service phía sau (Catalog, Pricing, Recommendations). Gần đây việc Recommendations chậm 3 giây đã lan thành sập toàn bộ luồng checkout. Hãy thiết kế lại tầng chịu lỗi outbound client.',
        en: 'An API service calls three downstream services (Catalog, Pricing, Recommendations). Recently a 3-second slowdown in Recommendations cascaded into a total checkout outage. Redesign the outbound client resilience layer.',
      },
      functionalRequirements: [
        {
          vi: 'Áp đặt connect timeout và read timeout rõ ràng cho mọi lời gọi RPC downstream.',
          en: 'Enforce explicit connection and read timeouts on every downstream RPC.',
        },
        {
          vi: 'Retry an toàn các lỗi thoáng qua bằng exponential backoff có trần và jitter.',
          en: 'Retry transient failures safely with capped exponential backoff and jitter.',
        },
        {
          vi: 'Ngắt mạch (circuit breaker) và trả dữ liệu fallback khi Recommendations tiếp tục lỗi.',
          en: 'Trip a circuit breaker and serve degraded fallback data when Recommendations stays unhealthy.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Recommendations sập hoàn toàn KHÔNG được ảnh hưởng Catalog/Pricing/Checkout.',
          en: 'A complete Recommendations outage must NOT impact Catalog/Pricing/Checkout availability.',
        },
        {
          vi: 'Tải retry bị khóa dưới 10% lưu lượng bình thường (retry budget) để tránh retry storm.',
          en: 'Retry overhead capped below 10% of normal traffic (retry budget) to stop storms.',
        },
        {
          vi: 'Tự động thăm dò phục hồi khi dependency ổn định trở lại.',
          en: 'Automatic self-recovery probe once the failing dependency stabilizes.',
        },
      ],
      estimation: {
        vi: 'Chuỗi checkout xử lý 5.000 QPS. Không có timeout, treo 3 s chiếm `5.000 × 3 = 15.000` socket/thread đồng thời → OOM tức thì. Với timeout 200 ms (bám p99.9) và bulkhead giới hạn tối đa 100 call song song tới Recommendations, bán kính ảnh hưởng bị khóa dưới ~2% công suất worker.',
        en: 'Checkout chain handles 5,000 QPS. Without timeouts, a 3 s hang ties up `5,000 * 3 = 15,000` concurrent sockets/threads -> instant OOM. With a 200 ms timeout (`p99.9` budget) and bulkhead cap of 100 max concurrent calls to Recommendations, blast radius stays bounded under ~2% of worker capacity.',
      },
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
        {
          vi: 'Cấp connection/thread pool riêng (**Bulkhead**) cho Recommendations tách khỏi luồng checkout cốt lõi để độ trễ không lan chéo.',
          en: 'Assign separate connection/thread pools (**Bulkhead**) for Recommendations vs critical checkout calls so slowness cannot starve core traffic.',
        },
        {
          vi: 'Đặt connect/read timeout bám sát p99.9 của downstream (truyền kèm **deadline** giảm dần qua từng hop).',
          en: 'Set explicit connect/read timeouts tuned to downstream p99.9 latency (propagating a shrinking **request deadline** across hops).',
        },
        {
          vi: 'Chỉ retry lỗi tạm thời của request idempotent (`503`, reset kết nối) ở DUY NHẤT một tầng bằng capped exponential backoff + **Full Jitter** (`rand(0, min(cap, base * 2^attempt))`) dưới trần retry budget 10%.',
          en: 'Retry ONLY idempotent transient errors (`503`, connection reset) at ONE layer using capped exponential backoff + **Full Jitter** (`rand(0, min(cap, base * 2^attempt))`) constrained by a 10% retry budget.',
        },
        {
          vi: 'Bọc service phụ bằng **Circuit Breaker** (`CLOSED → OPEN → HALF-OPEN`) để fail-fast sang fallback cache/mặc định khi tỉ lệ lỗi vượt ngưỡng.',
          en: 'Wrap non-critical calls in a **Circuit Breaker** (`CLOSED → OPEN → HALF-OPEN`) that fails fast to a cached/empty fallback when error rates breach threshold.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao retry lồng nhiều tầng (Client + Gateway + Service A + Service B) lại gây sập hệ thống?',
            en: 'Why does layered retrying (Client + Gateway + Service A + Service B) cause outages?',
          },
          answer: {
            vi: 'Nếu cả 4 tầng đều retry 3 lần khi lỗi, một request lỗi đơn lẻ nhân thành `4^3 = 64×` hoặc `3^4 = 81×` tải dội xuống backend đang hấp hối! Chỉ retry tại đúng một tầng rõ ràng và truyền header/deadline budget để tránh nhân bão.',
            en: 'If each of 4 layers retries 3 times on failure, a single failing request turns into `4^3 = 64x` or `3^4 = 81x` amplification on the struggling backend! Restrict retries to one clear layer and pass a header (`X-Retry-Attempt`) or deadline budget so upstream and downstream do not multiply storms.',
          },
        },
        {
          question: {
            vi: 'Full Jitter vs Equal Jitter vs không có Jitter khác nhau thế nào trên biểu đồ tải?',
            en: 'Full Jitter vs Equal Jitter vs No Jitter — what actually changes on traffic graphs?',
          },
          answer: {
            vi: 'Không jitter tạo các đỉnh sóng cộng hưởng đúng mốc `1s, 2s, 4s` khi client lỗi cùng lúc. Equal jitter rải nửa cửa sổ; Full Jitter (`random(0, sleep)`) cho tổng công việc phía server thấp nhất và đường hồi phục phẳng nhất trong mô phỏng của AWS.',
            en: 'No jitter produces tall synchronized spikes at exact `1 s, 2 s, 4 s` marks as clients fail together. Equal jitter spreads half the window; Full Jitter (`random(0, sleep)`) achieves the lowest total server work and smoothest recovery curve in AWS simulations.',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-load-balancer', 'bb-cache-redis'],
      hint: {
        vi: 'Nghĩ theo bộ 5 phòng thủ đồng thời: Bulkhead + Timeout/Deadline + Single-layer Full-Jitter Retry Budget + Circuit Breaker + Graceful Fallback.',
        en: 'Think in five defense primitives together: Bulkhead + Timeout/Deadline + Single-layer Full-Jitter Retry Budget + Circuit Breaker + Graceful Fallback.',
      },
      edgeCases: [
        {
          vi: 'Retry `POST /payments` thiếu idempotency key (gây trừ tiền hai lần).',
          en: 'Retrying `POST /payments` without an idempotency key (double billing).',
        },
        {
          vi: 'Retry các mã lỗi `400`/`401`/`403` (lãng phí tải cho lỗi vĩnh viễn phía client).',
          en: 'Retrying `400`/`401`/`403` errors (wasted load on permanent client bugs).',
        },
        {
          vi: 'Circuit breaker mở nhầm trên service tải thấp (bắt buộc có ngưỡng `minRequests`).',
          en: 'Circuit breaker tripping unnecessarily on low-traffic services (require `minRequests` threshold).',
        },
        {
          vi: 'Trạng thái HALF-OPEN đẩy dồn 100% tải lại một lúc khiến service vừa sống dậy lại ngã quỵ.',
          en: 'HALF-OPEN probe sending 100% of traffic back at once and knocking the recovering service down again.',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w10-multi-region-rpo-rto',
      day: 2,
      title: 'Redundancy, failover, multi-region, RPO/RTO',
      difficulty: 'Medium',
      pattern: 'Regional Failover + RPO/RTO Tiering',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://sre.google/sre-book/service-level-objectives/',
      referenceSource: 'Google SRE Book — Reliability & SLOs',
      prompt: {
        vi: 'Thiết kế kiến trúc dự phòng thảm họa đa vùng (multi-region DR) cho một ứng dụng SaaS toàn cầu đang chạy duy nhất tại `us-east-1`, so sánh Pilot Light, Warm Standby và Active-Active theo mục tiêu RPO/RTO và chi phí.',
        en: 'Design a multi-region disaster recovery architecture for a global SaaS workspace app currently running in a single AWS region (`us-east-1`), comparing Pilot Light, Warm Standby, and Active-Active against RPO/RTO targets and cost.',
      },
      functionalRequirements: [
        {
          vi: 'Phục vụ người dùng từ region gần nhất còn khỏe mạnh kèm tự động failover bằng DNS/global LB.',
          en: 'Serve users from their nearest healthy region with automated DNS/global LB failover.',
        },
        {
          vi: 'Bảo vệ dữ liệu workspace khách hàng trước lỗi mất 1 AZ hoặc mất cả 1 region.',
          en: 'Protect customer workspace data against single-AZ and full-region outages.',
        },
        {
          vi: 'Chuyển ngược (fail back) sạch sẽ về region chính sau khi phục hồi mà không làm mất ghi mới.',
          en: 'Fail back cleanly to the primary region after recovery without losing newer writes.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Mục tiêu availability 99,99% (<= 4,3 phút downtime/tháng) cho luồng đọc workspace cốt lõi.',
          en: 'Target availability 99.99% (<= 4.3 min downtime/month) for core workspace reads.',
        },
        {
          vi: 'RPO <= 60 s và RTO <= 5 phút cho kịch bản sập cả region.',
          en: 'RPO <= 60 s and RTO <= 5 min for regional disaster recovery.',
        },
        {
          vi: 'Tránh xung đột ghi multi-master đối với metadata cộng tác.',
          en: 'Avoid multi-master write conflicts for collaborative workspace metadata.',
        },
      ],
      estimation: {
        vi: '2M DAU (~40% EU, ~40% US, ~20% APAC), DB chính 10 TB tăng 100 GB/ngày (~1,2 MB/s luồng WAL). Nhân bản WAL bất đồng bộ US-East → EU-West thêm ~70–85 ms RTT (đạt dư mục tiêu RPO 60 s). Quorum đồng bộ xuyên đại dương sẽ cộng +80 ms vào MỌI lệnh ghi — quá chậm cho thao tác tương tác.',
        en: '2M DAU (~40% EU, ~40% US, ~20% APAC), 10 TB primary relational DB growing 100 GB/day (~1.2 MB/s average WAL write stream). Cross-region async WAL shipping US-East → EU-West adds ~70–85 ms RTT (well within 60 s RPO). Synchronous cross-region quorum would add +80 ms to EVERY write — unacceptable for interactive editing.',
      },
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
        {
          vi: 'Ghim mỗi tenant vào một **home region** (US hoặc EU) để lệnh ghi thường ngày đi gọn trong 1 region với strong consistency và độ trễ thấp.',
          en: 'Pin every tenant to a **home region** (US or EU) so normal writes stay single-region, strongly consistent, and low latency (no cross-ocean consensus wait).',
        },
        {
          vi: 'Nhân bản ghi bất đồng bộ sang region dự phòng (**Warm Standby**) kèm giám sát replica lag liên tục (< 5 s thường, trần RPO 60 s).',
          en: 'Replicate writes asynchronously to a paired failover region (Warm Standby) keeping replica lag monitored continuously (< 5 s typical, < 60 s RPO ceiling).',
        },
        {
          vi: 'Triển khai app fleet stateless, load balancer và backup đa AZ ở cả hai region kèm health check DNS TTL thấp.',
          en: 'Deploy redundant multi-AZ stateless pools, load balancers, and backups in both regions with low-TTL DNS health checks.',
        },
        {
          vi: 'Thực hiện bước **fencing / tăng epoch** khi promote replica và diễn tập GameDay tự động hằng quý để kiểm chứng RTO thực tế.',
          en: 'Use an explicit **fencing / epoch** step during failover promotion and run quarterly automated GameDay drills to verify actual RTO.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Warm Standby vs Active-Active vs Pilot Light — hướng nào khớp RPO < 60 s, RTO < 5 phút?',
            en: 'Warm Standby vs Active-Active vs Pilot Light — which fits RPO < 60 s, RTO < 5 min?',
          },
          answer: {
            vi: 'Backup/Restore có RTO tính bằng giờ (quá chậm). Pilot Light chỉ chạy DB replica nhưng tắt app fleet (scale lên tốn 10–30 phút, rủi ro cao). **Warm Standby** giữ sẵn DB replica + cụm app pod nhỏ đang chạy nên failover xong trong 2–5 phút với chi phí hợp lý. Full Active-Active (RTO ~0) kéo theo bài toán xung đột liên vùng cực phức tạp.',
            en: 'Backup/Restore gives hours of RTO (too slow). Pilot Light keeps DB replicas live but cold app fleets (10–30 min scale-up, risky under spike). **Warm Standby** runs DB replicas + scaled-down live app pods so failover finishes in 2–5 min at moderate cost. Full Active-Active (0 RTO) adds huge cross-region conflict/consistency complexity only justified for global giants.',
          },
        },
        {
          question: {
            vi: 'Làm sao chặn split-brain khi `us-east-1` mất kết nối tới health check nhưng thực ra vẫn đang chạy?',
            en: 'How do you prevent split-brain when `us-east-1` looks dead to health checks but is only partitioned?',
          },
          answer: {
            vi: 'Dùng witness/quorum ngoài băng hoặc control-plane fencing (thu hồi quyền ghi IAM/network của primary cũ) trước khi promote replica. Đừng bao giờ dựa duy nhất vào DNS TTL để quyết định ai là leader ghi.',
            en: 'Use an out-of-band witness/quorum or require explicit operator/automated control-plane fencing (revoking IAM/network write credentials to the old primary) before promoting the replica. Never let DNS TTL alone decide write leadership.',
          },
        },
      ],
      buildingBlocks: ['bb-load-balancer', 'bb-cdn', 'bb-sql-db', 'bb-object-storage'],
      hint: {
        vi: 'Luôn mở đầu câu trả lời DR bằng 2 con số RPO (mức mất dữ liệu chịu được) và RTO (thời gian downtime chịu được) — để chính chúng dẫn ra kiến trúc.',
        en: 'Always lead DR answers with RPO (data loss tolerance) and RTO (downtime tolerance) numbers — then let those two constraints pick the tier.',
      },
      edgeCases: [
        {
          vi: 'Client cache DNS bất chấp TTL thấp (giảm thiểu bằng Anycast / global proxy kiểu Cloudflare).',
          en: 'DNS caching by misbehaving clients ignoring low TTLs (mitigate with Anycast / global proxy like Cloudflare).',
        },
        {
          vi: 'Cache lạnh ở region failover làm sập luôn DB vừa promote (pre-warm hoặc load shedding).',
          en: 'Cold caches in the failover region crashing the freshly promoted DB (thundering herd on failover -> pre-warm or shed load).',
        },
        {
          vi: 'Lệch schema migration hoặc thiếu secret IAM ở region dự phòng (chỉ lộ ra khi chạy GameDay định kỳ).',
          en: 'Unnoticed schema migrations or missing IAM secrets in the standby region (caught only by regular GameDays).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w10-observability-slo',
      day: 3,
      title: 'Observability: logs, metrics, traces, SLOs & alerts',
      difficulty: 'Easy',
      pattern: 'Three Pillars (trace_id) + SLO Burn-Rate Alerting',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://sre.google/sre-book/service-level-objectives/',
      referenceSource: 'Google SRE Book — Service Level Objectives',
      prompt: {
        vi: 'Thiết kế chiến lược observability, định nghĩa SLI/SLO và luật cảnh báo cho một API checkout nhiều microservice đang bị báo động giả (false positive) ồn ào và truy tìm nguyên nhân sự cố chậm chạp.',
        en: 'Design the observability strategy, SLI/SLO definitions, and alerting rules for a multi-service checkout API suffering from noisy false-positive pages and slow incident root-cause analysis.',
      },
      functionalRequirements: [
        {
          vi: 'Định nghĩa SLI và SLO lấy trải nghiệm người dùng làm trung tâm cho độ sẵn sàng và độ trễ checkout.',
          en: 'Define user-centric SLIs and SLOs for checkout availability and latency.',
        },
        {
          vi: 'Liên kết metrics, structured logs và distributed traces thông qua một `trace_id` duy nhất.',
          en: 'Correlate metrics, structured logs, and distributed traces via a single `trace_id`.',
        },
        {
          vi: 'Cảnh báo on-call bằng tốc độ đốt error budget (multi-window burn rate) thay vì ngưỡng CPU thô.',
          en: 'Alert on-call engineers via multi-window error-budget burn rates instead of raw CPU spikes.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Overhead telemetry < 2% CPU/latency trên đường nóng checkout.',
          en: 'Telemetry overhead < 2% CPU/latency impact on checkout hot path.',
        },
        {
          vi: 'Ít nhiễu cảnh báo: chỉ gọi on-call khi trải nghiệm người dùng hoặc error budget thực sự bị đe dọa.',
          en: 'Low alert noise: page only when user experience or error budget is genuinely threatened.',
        },
        {
          vi: 'Kiểm soát chi phí lưu trữ dù QPS cao (tail-based sampling + giới hạn cardinality label).',
          en: 'Controlled storage cost despite high QPS (tail-based sampling + bounded metric labels).',
        },
      ],
      estimation: {
        vi: 'Checkout API 10.000 QPS: structured JSON logs 1 KB/req = 10 MB/s (~864 GB/ngày thô → ~170 GB/ngày nén). Trace 100% mọi span tốn ~2–5 TB/ngày → sample 1% request thường + 100% lỗi/chậm (>500 ms) để giảm ~95% dung lượng mà vẫn bắt trọn mọi bug.',
        en: '10,000 QPS checkout API: structured JSON logs at 1 KB/req = 10 MB/s (~864 GB/day raw -> ~170 GB/day compressed). Tracing every span at 100% would cost ~2–5 TB/day -> sample 1% normal requests + 100% error/slow requests (>500 ms) to cut volume by ~95% while keeping every bug diagnosable.',
      },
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
        {
          vi: 'Gắn OpenTelemetry SDK phát header W3C `traceparent` để mọi span downstream và JSON log đều mang cùng `trace_id`.',
          en: 'Instrument services once with OpenTelemetry SDK emitting W3C `traceparent` headers so every downstream span and JSON log carries the same `trace_id`.',
        },
        {
          vi: 'Đẩy RED metrics ít label (Rate, Errors, Duration histogram) về TSDB (Prometheus/Mimir) cho dashboard và cảnh báo SLO nhanh.',
          en: 'Export low-cardinality RED metrics (Rate, Errors, Duration histograms) to TSDB (Prometheus/Mimir) for fast dashboards and SLO alerts.',
        },
        {
          vi: 'Đi qua OTel Collector dùng **tail-based sampling** (giữ 100% trace lỗi/chậm, 1% trace bình thường) để tiết kiệm chi phí.',
          en: 'Route traces through an OTel Collector with **tail-based sampling** (keep 100% errors & slow traces, 1% normal) to capture real bugs cheaply.',
        },
        {
          vi: 'Thay alert hạ tầng bằng **multi-window SLO burn-rate alerts** (đốt nhanh → page ngay; đốt chậm → tạo ticket sáng hôm sau).',
          en: 'Replace infrastructure-threshold paging with **multi-window SLO burn-rate alerts** (fast burn = page now; slow burn = ticket next morning).',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao TUYỆT ĐỐI không gắn `user_id` hoặc `order_id` làm label trong Prometheus metric?',
            en: 'Why must you NEVER attach `user_id` or `order_id` as a Prometheus metric label?',
          },
          answer: {
            vi: 'Mỗi tổ hợp label duy nhất sinh thêm một time series mới trong RAM và inverted index. Hàng triệu `user_id` gây cardinality explosion làm OOM TSDB. Giữ metric label thật gọn (`service`, `route`, `status_class`, `region`) và đẩy ID chi tiết sang trace/structured log.',
            en: 'Every unique label combination creates a brand-new time series in RAM and the inverted index. Millions of `user_id` values explode cardinality and OOM the TSDB. Keep metric labels strictly bounded (`service`, `route`, `status_class`, `region`) and place high-cardinality IDs in traces and structured logs.',
          },
        },
        {
          question: {
            vi: 'Head-based vs tail-based trace sampling — đánh đổi là gì?',
            en: 'Head-based vs tail-based trace sampling — what is the trade-off?',
          },
          answer: {
            vi: 'Head-based chọn ngẫu nhiên ngay từ đầu khi chưa biết request có lỗi không (rẻ, stateless, nhưng rớt mất 99% lỗi hiếm). Tail-based giữ tạm span ở collector để lưu 100% request lỗi/chậm, đổi lại tốn thêm RAM collector và cần route theo `trace_id`.',
            en: 'Head-based decides at the edge before knowing if the request fails (cheap, stateless, but drops 99% of rare errors). Tail-based buffers spans briefly in the collector so it keeps 100% of errors/high-latency traces at the cost of extra collector RAM and routing by `trace_id`.',
          },
        },
      ],
      buildingBlocks: ['bb-stream-processor', 'bb-object-storage', 'bb-search-index'],
      hint: {
        vi: 'Trình bày theo trục **SLI → SLO → Error Budget → Burn-rate alert** và nêu rõ: metrics báo *có lỗi gì*, traces chỉ *chậm ở đâu*, logs giải thích *tại sao lỗi*.',
        en: 'Frame answers around **SLI -> SLO -> Error Budget -> Burn-rate alert** and explain how metrics tell you *what*, traces tell you *where*, and logs tell you *why*.',
      },
      edgeCases: [
        {
          vi: 'Vô tình ghi PII/token thẻ vào JSON error log (lọc bỏ ở SDK/collector).',
          en: 'Logging PII/card tokens inside structured JSON error payloads (scrub at SDK/collector).',
        },
        {
          vi: 'Hạ tầng monitoring sập đúng lúc sự cố production (chạy tách cụm/region riêng).',
          en: 'Observability pipeline down during the exact production outage you need to debug (isolate on separate infra/region).',
        },
        {
          vi: 'Tính p99 toàn cụm sai bằng cách lấy trung bình p99 từng pod (phải gộp raw histogram buckets!).',
          en: 'Computing p99 accurately across pods (aggregate raw histogram buckets, NEVER average precomputed p99s!).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w10-security-basics',
      day: 4,
      title: 'Security basics: authN/Z, OAuth/JWT, encryption, abuse',
      difficulty: 'Easy',
      pattern: 'Defense in Depth + Short-Lived JWT + Object-Level AuthZ',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://api-security.owasp.org/',
      referenceSource: 'OWASP API Security Top 10',
      prompt: {
        vi: 'Thực hiện security design review nhanh cho một B2B REST API multi-tenant (`GET /v1/orgs/{orgId}/invoices/{invoiceId}`), bao quát xác thực, phân quyền, thu hồi token, mã hóa và chống lạm dụng.',
        en: 'Perform a quick security design review for a multi-tenant B2B REST API (`GET /v1/orgs/{orgId}/invoices/{invoiceId}`), addressing authentication, authorization, token revocation, encryption, and abuse protection.',
      },
      functionalRequirements: [
        {
          vi: 'Xác thực người dùng và ứng dụng bên thứ ba qua OAuth 2.0 / OIDC.',
          en: 'Authenticate users and third-party apps via OAuth 2.0 / OIDC.',
        },
        {
          vi: 'Thực thi phân quyền nghiêm ngặt cấp tenant và cấp object trên mọi API call.',
          en: 'Enforce strict tenant and object-level authorization on every API call.',
        },
        {
          vi: 'Thu hồi nhanh phiên bị lộ và bảo vệ dữ liệu nhạy cảm khi truyền (in-transit) lẫn khi lưu (at-rest).',
          en: 'Revoke compromised sessions quickly and protect sensitive data in transit and at rest.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ kiểm tra JWT stateless < 1 ms ở API gateway.',
          en: 'Stateless JWT validation latency < 1 ms at the API gateway.',
        },
        {
          vi: 'Ngăn chặn OWASP API1 (BOLA/IDOR), API2 (broken auth) và API4 (lạm dụng tài nguyên).',
          en: 'Prevent OWASP API1 (BOLA/IDOR), API2 (broken auth), and API4 (resource abuse).',
        },
        {
          vi: 'Lưu đầy đủ audit trail cho thay đổi quyền và các thao tác đọc nhạy cảm.',
          en: 'Full audit trail of privilege changes and sensitive reads.',
        },
      ],
      estimation: {
        vi: '50k seat hoạt động phát sinh 10k QPS. Kiểm tra JWT EdDSA/RS256 stateless chỉ tốn ~0,05 ms CPU/call nhờ cache public key JWKS (refresh mỗi giờ), tránh được 10k query DB xác thực/s. Danh sách thu hồi (chỉ chứa `jti` bị khóa trong TTL 15 phút) nhỏ hơn 5k phần tử (~500 KB trong Redis).',
        en: '50k active seats generating 10k QPS. Stateless EdDSA/RS256 JWT verification consumes ~0.05 ms CPU per call using cached JWKS public keys (refresh hourly), avoiding 10k auth-DB lookups/s. Revocation list (only logged-out/banned `jti` within 15-min TTL) holds < 5k entries (~500 KB in Redis).',
      },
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
        {
          vi: 'Xác thực bằng OAuth 2.0 Authorization Code + PKCE (OIDC), cấp access JWT ngắn hạn (15 phút) kèm refresh token HttpOnly có xoay vòng (rotation).',
          en: 'Authenticate via OAuth 2.0 Authorization Code + PKCE (OIDC) issuing short-lived JWT access tokens (15 min) paired with opaque, rotating HttpOnly refresh tokens.',
        },
        {
          vi: 'Kiểm tra chữ ký và hạn JWT tại API Gateway bằng JWKS đã cache; truyền danh tính đã xác minh vào nội bộ qua mTLS.',
          en: 'Validate JWT signatures and expiry at the API Gateway using cached JWKS keys; propagate verified identity headers internally over mTLS.',
        },
        {
          vi: 'Thực thi **Object-Level Authorization (chống BOLA)** ngay trong câu truy vấn backend/DB (`WHERE org_id = jwt.org_id`), không bao giờ tin ID trên URL.',
          en: 'Enforce **Object-Level Authorization (BOLA protection)** inside the backend service/DB query (`WHERE org_id = jwt.org_id`) rather than trusting URL IDs.',
        },
        {
          vi: 'Mã hóa truyền tải TLS 1.3 và lưu trữ AES-256 + KMS envelope encryption; băm mật khẩu bằng Argon2id; rate limit gắt endpoint auth/OTP.',
          en: 'Encrypt in transit with TLS 1.3 and at rest with AES-256 + KMS-managed envelope encryption; hash passwords with Argon2id; protect auth/OTP endpoints with strict rate limits.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Stateless JWT vs opaque server-side session token — đánh đổi cốt lõi là gì?',
            en: 'Stateless JWT vs opaque server-side session token — what is the core trade-off?',
          },
          answer: {
            vi: 'Stateless JWT tránh được 1 lần gọi Redis mỗi request và scale đa vùng rất gọn, nhưng không thu hồi tức thì trước lúc hết hạn. Giảm thiểu bằng cách giữ access token thật ngắn (5–15 phút), xoay vòng refresh token trong Redis/SQL, cộng thêm một denylist rất nhỏ cho tài khoản bị khóa khẩn cấp.',
            en: 'Stateless JWTs avoid a Redis lookup on every request and scale cleanly across regions, but cannot be revoked instantaneously before expiry. Mitigate by keeping access tokens short-lived (5–15 min) with rotating refresh tokens stored in Redis/SQL, plus a tiny emergency denylist for banned accounts.',
          },
        },
        {
          question: {
            vi: 'Vì sao xoay vòng refresh token (rotation) tự động phát hiện được đánh cắp?',
            en: 'Why does refresh-token rotation detect theft automatically?',
          },
          answer: {
            vi: 'Mỗi lần refresh đổi R1 lấy R2 trong cùng một `family_id`. Nếu kẻ tấn công lấy trộm R1 và dùng lại sau khi người dùng thật đã đổi sang R2, server phát hiện token cũ bị replay và lập tức thu hồi toàn bộ `family_id`, ép đăng nhập lại.',
            en: 'Each refresh exchanges token R1 for R2 within the same `family_id`. If an attacker steals R1 and replays it after the legitimate user already got R2, the server sees a reused old token and immediately revokes the entire `family_id`, forcing re-authentication.',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-cache-redis', 'bb-sql-db'],
      hint: {
        vi: 'Đi lần lượt 4 trụ cột bảo mật: AuthN (OAuth/short JWT), AuthZ (object-level BOLA check), Crypto (TLS 1.3 + KMS + Argon2id), Abuse (rate limit + audit log).',
        en: 'Hit the four security pillars in order: AuthN (OAuth/short JWT), AuthZ (object-level BOLA check), Crypto (TLS 1.3 + KMS + Argon2id), Abuse (rate limits + audit log).',
      },
      edgeCases: [
        {
          vi: 'Tấn công JWT `alg: "none"` hoặc key confusion (chốt cứng danh sách thuật toán ký hợp lệ).',
          en: 'JWT `alg: "none"` or key confusion attacks (strictly pin accepted signing algorithm).',
        },
        {
          vi: 'Lỗi BOLA khi kẻ xấu sửa `invoiceId` trên URL để đọc hóa đơn tenant khác.',
          en: 'BOLA bug where changing `invoiceId` in the URL returns another tenant’s invoice.',
        },
        {
          vi: 'SSRF khi API tải URL webhook/avatar do người dùng cung cấp (chặn dải IP nội bộ `169.254.169.254`, `10.0.0.0/8`).',
          en: 'SSRF when an API fetches user-supplied webhook/avatar URLs (block internal IP ranges `169.254.169.254`, `10.0.0.0/8`).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w10-rate-limiter',
      day: 5,
      title: 'Design a Rate Limiter',
      difficulty: 'Medium',
      pattern: 'Distributed Token Bucket (L1 Local + L2 Redis Lua)',
      exerciseType: 'drill',
      timeboxMinutes: 45,
      referenceUrl: 'https://stripe.com/blog/rate-limiters',
      referenceSource: 'Stripe Engineering — Scaling your API with rate limiters',
      prompt: {
        vi: 'Thiết kế hệ thống giới hạn lưu lượng API phân tán (distributed rate limiter) cho nền tảng multi-tenant phục vụ 100.000 requests/giây qua nhiều API gateway stateless.',
        en: 'Design a distributed API rate limiter service/middleware for a multi-tenant platform serving 100,000 requests/second across multiple stateless API gateways.',
      },
      functionalRequirements: [
        {
          vi: 'Giới hạn request theo luật cấu hình động (theo `api_key`, `user_id`, `ip` hoặc tier của `route`).',
          en: 'Limit requests by configurable rules (per `api_key`, `user_id`, `ip`, or `route` tier).',
        },
        {
          vi: 'Cập nhật quota linh hoạt mà không cần redeploy gateway.',
          en: 'Support dynamic rule updates without redeploying gateways.',
        },
        {
          vi: 'Trả HTTP `429 Too Many Requests` kèm `Retry-After` và header quota khi bị chặn.',
          en: 'Return HTTP `429 Too Many Requests` with `Retry-After` and quota headers when throttled.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ trễ cộng thêm thấp: p99 overhead < 2–5 ms/request.',
          en: 'Low added latency: p99 overhead < 2–5 ms per request.',
        },
        {
          vi: 'Độ sẵn sàng cao: định rõ chính sách fail-open vs fail-closed khi Redis mất kết nối.',
          en: 'High availability: define explicit fail-open vs fail-closed policy when Redis is unreachable.',
        },
        {
          vi: 'Mở rộng ngang tới 100k+ QPS với bộ nhớ giới hạn theo key.',
          en: 'Horizontal scalability to 100k+ QPS with bounded memory per key.',
        },
      ],
      estimation: {
        vi: '100.000 QPS đỉnh trên 20M key duy nhất/ngày (5M key hoạt động/giờ). Trạng thái token bucket ~100 B/key (gồm overhead Redis) → 5M × 100 B = 500 MB RAM tổng! Cụm Redis 3 shard chính dễ dàng gánh ~300k ops/s (~100k/shard) với độ trễ nội AZ < 1 ms.',
        en: '100,000 QPS peak across 20M unique keys/day (5M active/hour). Token bucket state per key ≈ 100 B (Redis overhead included) -> 5M * 100 B = 500 MB RAM total! A sharded 3-primary Redis Cluster easily sustains ~300k ops/sec (~100k/shard) at < 1 ms intra-AZ latency.',
      },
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
        {
          vi: 'Triển khai như **middleware nhẹ ngay trên API Gateway** (bớt 1 network hop so với microservice riêng) với kiến trúc 2 tầng: cache rule cục bộ L1 + Redis Cluster L2.',
          en: 'Run rate limiting as lightweight **API Gateway middleware** (saves an extra network hop vs a separate RPC microservice) using a two-tier design: L1 local rules cache + L2 Redis Cluster.',
        },
        {
          vi: 'Dùng **Token Bucket** chạy trong Redis Lua script nguyên tử bằng hàm `TIME` nội bộ Redis để triệt tiêu race condition và lệch đồng hồ.',
          en: 'Implement **Token Bucket** via an atomic Redis Lua script using Redis server `TIME` to eliminate race conditions and clock skew.',
        },
        {
          vi: 'Phân mảnh key theo hash (`user_id`/`api_key`) trên cụm Redis kèm TTL tự xóa key không hoạt động.',
          en: 'Hash-shard keys across Redis nodes (`user_id`/`api_key`) with automatic key TTL so inactive buckets evict cleanly.',
        },
        {
          vi: 'Khi Redis lag hoặc timeout (> 5 ms), bật circuit breaker: **fail-open** (kèm local bucket thô từng pod) cho API đọc công cộng, và **fail-closed** cho endpoint nhạy cảm (login/payment).',
          en: 'When Redis degrades or times out (> 5 ms), trip a circuit breaker to **fail-open** (with a coarse local per-pod bucket fallback) for public reads, and **fail-closed** for sensitive login/payment abuse guards.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Làm sao cắt giảm chi phí round-trip Redis cho các endpoint cực nóng?',
            en: 'How do you cut the Redis round-trip cost for ultra-hot endpoints?',
          },
          answer: {
            vi: 'Phương án A: Xin cấp theo lô (local token lease — vd pod gateway lấy sẵn 50 token từ Redis cho tenant lớn và trừ cục bộ đến khi cạn). Đánh đổi: hơi kém chính xác xuyên pod một chút nhưng giảm vọt QPS Redis và p99. Phương án B: Đồng bộ trượt bất đồng bộ mỗi 100 ms.',
            en: 'Option A: Batch-reserve a local token lease (e.g., gateway pod pulls 50 tokens at once from Redis for a heavy tenant and serves locally until depleted). Trade-off: slight inaccuracy/burst across pods, huge reduction in Redis QPS and p99 latency. Option B: Asynchronous sliding sync every 100 ms.',
          },
        },
        {
          question: {
            vi: 'Nếu một enterprise key bắn 50.000 QPS tạo hot shard Redis thì xử lý sao?',
            en: 'What happens if one enterprise key sends 50,000 QPS and creates a Redis hot shard?',
          },
          answer: {
            vi: 'Đặt bộ đếm L1 trong RAM mỗi gateway pod (vd `global_limit / active_pods * 1.1`) để cắt ngay lưu lượng lạm dụng rõ rệt trước khi chạm Redis, và tách bucket siêu nóng thành nhiều sub-key (`tenant:shard_0..7`).',
            en: 'Put an L1 in-memory limiter inside each gateway pod (e.g., `global_limit / active_pods * 1.1`) to shed obvious abusive excess locally before hitting Redis at all, and split ultra-hot tenant buckets across multiple sub-keys (`tenant:shard_0..7`).',
          },
        },
      ],
      buildingBlocks: ['bb-api-gateway', 'bb-cache-redis', 'bb-load-balancer'],
      hint: {
        vi: 'Đừng quên các câu hỏi follow-up ăn điểm: Lua script nguyên tử, chống race condition, chính sách fail-open vs fail-closed, và batching cục bộ giảm độ trễ Redis.',
        en: 'Don’t forget the classic senior follow-ups: atomic Lua script, race condition safety, fail-open vs fail-closed policy, and cutting Redis latency via local batching.',
      },
      edgeCases: [
        {
          vi: 'Chỉ đếm trong RAM cục bộ của 20 pod khiến quota người dùng bị nhân âm thầm lên 20 lần.',
          en: 'Using local app memory alone across 20 pods silently multiplies the user’s limit by 20x.',
        },
        {
          vi: 'Nhiều người dùng chung IP sau NAT công ty (ưu tiên khóa theo `user_id`/`api_key` khi đã đăng nhập).',
          en: 'Clients behind a corporate NAT sharing one public IP (prefer `user_id`/`api_key` over IP whenever authenticated).',
        },
        {
          vi: 'Bão retry đồng bộ ngay giây reset cửa sổ (thêm jitter nhẹ vào `Retry-After`).',
          en: 'Synchronized retry floods right at window reset (jitter `Retry-After` slightly).',
        },
        {
          vi: 'Node Redis failover gây timeout thoáng qua (timeout chặt + circuit breaker fallback).',
          en: 'Redis cluster node failover temporarily returning timeout errors (bounded timeout + circuit breaker fallback).',
        },
      ],
    },
    {
      kind: 'design',
      id: 'sd-w10-metrics-monitoring',
      day: 6,
      title: 'Design a Metrics Monitoring & Alerting System',
      difficulty: 'Hard',
      pattern: 'Sharded TSDB + Rollup Downsampling + Alert Evaluator',
      exerciseType: 'design',
      timeboxMinutes: 60,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview — System Design Breakdowns',
      prompt: {
        vi: 'Thiết kế hệ thống giám sát metrics và cảnh báo (quy mô Datadog/Prometheus) thu thập time-series metrics từ 100.000 host, hỗ trợ truy vấn dashboard nhanh, lưu lịch sử 1 năm và bắn cảnh báo trong vòng 1 phút.',
        en: 'Design a metrics monitoring and alerting platform (Datadog/Prometheus-scale) that ingests time-series metrics from 100,000 hosts, supports fast dashboard range queries, retains 1 year of history, and fires alerts within 1 minute.',
      },
      functionalRequirements: [
        {
          vi: 'Thu thập time-series metrics dạng số gắn label key-value (`host`, `service`, `region`).',
          en: 'Ingest numeric time-series metrics tagged with key-value labels (`host`, `service`, `region`).',
        },
        {
          vi: 'Truy vấn tổng hợp (`avg`, `p99`, `rate`) trên khoảng thời gian bất kỳ (15 phút tới 1 năm).',
          en: 'Query aggregated series (`avg`, `p99`, `rate`) over arbitrary time ranges (15m to 1y).',
        },
        {
          vi: 'Đánh giá rule cảnh báo liên tục và điều hướng thông báo (PagerDuty, Slack) có gộp trùng.',
          en: 'Evaluate alert rules continuously and route notifications (PagerDuty, Slack) with deduplication.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Throughput ghi rất cao (~100k host, hàng triệu mẫu/giây) và không gây nghẽn ngược làm chậm app được theo dõi.',
          en: 'High write throughput (~100k hosts, millions of samples/sec) with zero ingestion backpressure crashing monitored apps.',
        },
        {
          vi: 'Truy vấn dashboard dữ liệu gần đây trả về trong < 1–2 s p95.',
          en: 'Dashboard queries over recent data return in < 1–2 s p95.',
        },
        {
          vi: 'Pipeline cảnh báo vẫn sống ổn định ngay cả khi node truy vấn lịch sử dài bị restart.',
          en: 'High availability of the alerting pipeline even if long-term query nodes restart.',
        },
      ],
      estimation: {
        vi: '100.000 host × 100 metrics = 10M active time series. Gửi mỗi 10 s → 1.000.000 mẫu/giây (1M WPS!). Chưa nén: 16 B/mẫu = 16 MB/s → ~1,4 TB/ngày (~500 TB/năm). Nhờ nén Gorilla/delta-of-delta (~1,5–2 B/mẫu) + downsampling (10s giữ 7 ngày → 1m giữ 30 ngày → 1h giữ 1 năm), dung lượng giảm ~15–20× xuống còn ~25–35 TB/năm!',
        en: '100,000 hosts * 100 metrics each = 10M active time series. Emitted every 10 s -> 1,000,000 data points/sec (1M WPS!). Uncompressed: 16 B/sample = 16 MB/s -> ~1.4 TB/day (~500 TB/year). With Gorilla/delta-of-delta compression (~1.5–2 B/sample) + downsampling (10s raw for 7d -> 1m avg for 30d -> 1h avg for 1y), storage shrinks ~15–20x to ~25–35 TB/year!',
      },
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
        {
          vi: 'Agent gom lô và nén metric mỗi 10 s (push qua collector hoặc pull scraper theo vùng) gửi vào **Ingestion Gateway** stateless có **Kafka** đệm spike.',
          en: 'Agents batch and compress metric samples every 10 s (push via collectors or regional pull scrapers) into a stateless **Ingestion Gateway** backed by **Kafka** to absorb spikes.',
        },
        {
          vi: 'Consumer đọc Kafka phân vùng theo `series_hash`, gom mẫu nóng trên RAM kèm WAL, nén block 2 giờ bằng **Gorilla/delta-of-delta** rồi flush bất biến lên **Object Storage (S3)**.',
          en: 'Stream writers consume Kafka partitioned by `series_hash`, buffer recent points in memory with a WAL, compress closed 2-hour chunks using **Gorilla/delta-of-delta**, and flush immutable blocks to **Object Storage (S3)**.',
        },
        {
          vi: 'Worker nền thực hiện **downsampling** từ 10 s thô → 1 m (30 ngày) → 1 h (1 năm) để biểu đồ 1 năm vẫn tải nhanh và rẻ.',
          en: 'Run background **downsampling workers** converting 10 s raw data -> 1 m rollups (30 d) -> 1 h rollups (1 y) so 1-year dashboards stay fast and cheap.',
        },
        {
          vi: 'Cụm **Alert Evaluator** riêng liên tục kiểm tra dữ liệu nóng, theo dõi trạng thái `PENDING → FIRING` (`for: 2m`) rồi đẩy qua **Alertmanager** để dedup, gộp nhóm, silence và gửi PagerDuty/Slack.',
          en: 'A dedicated **Alert Evaluator** periodically queries recent hot data, tracks `PENDING → FIRING` state (`for: 2m`), and pushes to an **Alertmanager** that deduplicates, groups, silences, and notifies PagerDuty/Slack.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Pull (Prometheus) vs Push (StatsD/Datadog agent) — nên chọn kiểu nào?',
            en: 'Pull (Prometheus) vs Push (StatsD/Datadog agent) — which should you pick?',
          },
          answer: {
            vi: 'Pull tự phát hiện được host chết (`up == 0`), dễ kiểm soát nhịp scrape nhưng khó xử lý batch job sống ngắn và máy sau NAT. Push hợp với firewall, serverless và đội máy autoscale khi ghép với Kafka buffer và heartbeat. Thực tế hay kết hợp push tới collector ở biên và pull trong cụm.',
            en: 'Pull gives automatic dead-host detection (`up == 0`), centralized scrape rate control, and easy local debugging, but struggles with short-lived batch jobs and servers behind NAT. Push works cleanly across firewalls, serverless functions, and autoscaling fleets when paired with Kafka buffering and heartbeats. Many modern systems support push-to-collector at the edge with Prometheus-style pull inside clusters.',
          },
        },
        {
          question: {
            vi: 'Tại sao nén Gorilla delta-of-delta lại cắt dung lượng TSDB xuống ~8–10×?',
            en: 'Why does Gorilla delta-of-delta compression cut TSDB disk cost by ~8–10x?',
          },
          answer: {
            vi: 'Metric thường gửi theo chu kỳ đều (`1000, 1010, 1020`), nên hiệu của hiệu timestamp gần như luôn bằng `0` (nén gọn trong đúng 1 bit!). Giá trị float cũng biến thiên mượt nên XOR bit-compression chỉ tốn ~1,3–2 byte/mẫu thay vì 16 byte.',
            en: 'Metrics arrive at regular intervals (e.g., `1000, 1010, 1020`), so the difference of consecutive timestamp differences is usually `0` (encoded in 1 single bit!). Floating-point values also change smoothly, allowing XOR bit-compression down to ~1.3–2 bytes per sample instead of 16 bytes.',
          },
        },
        {
          question: {
            vi: 'Làm sao chặn quả bom cardinality do dev deploy nhầm label?',
            en: 'How do you handle a metric cardinality bomb from a bad developer deploy?',
          },
          answer: {
            vi: 'Áp quota số active series tối đa theo từng tenant/metric ở Ingestion Gateway, từ chối sớm label cardinality cao (`user_id`/`request_id`) trước khi vào inverted index và cảnh báo team sở hữu khi số series tăng vọt bất thường.',
            en: 'Enforce per-tenant/per-metric active-series quotas at the ingestion gateway, reject disallowed high-cardinality labels (like `user_id`/`request_id`) before writing to the inverted index, and alert the owning team when their series count spikes suddenly.',
          },
        },
      ],
      buildingBlocks: [
        'bb-event-stream',
        'bb-stream-processor',
        'bb-object-storage',
        'bb-cache-redis',
        'bb-message-queue',
      ],
      hint: {
        vi: 'Nêu đủ 4 đòn bẩy kinh điển của TSDB: Kafka buffer đầu vào, nén Gorilla (~1,5–2 B/mẫu), downsampling phân tầng (10s → 1m → 1h) và chặn nổ cardinality.',
        en: 'Hit the four classic TSDB wins: Kafka ingestion buffer, Gorilla compression (~1.5–2 B/sample), tiered downsampling (10s → 1m → 1h), and strict cardinality guards.',
      },
      edgeCases: [
        {
          vi: 'Sự cố hệ thống làm metric phình gấp 10× đúng lúc cần giám sát nhất (chạy cụm monitoring độc lập + drop metric debug ưu tiên thấp).',
          en: 'A monitored outage causing 10x metric spike while apps fail (use dedicated monitoring cluster + drop low-priority debug metrics).',
        },
        {
          vi: 'Bão cảnh báo trùng khi 500 host cùng sập trong 1 rack (gom nhóm alert theo `rack`/`service` ở Alertmanager).',
          en: 'Duplicate alert storm when 500 hosts go down in one rack (group alerts by `rack`/`service` in Alertmanager).',
        },
        {
          vi: 'Đồng hồ agent lệch về tương lai (chuẩn hóa hoặc kẹp mốc timestamp bất hợp lệ).',
          en: 'Clock drift on agents stamping timestamps slightly in the future (normalize or clamp out-of-range timestamps).',
        },
        {
          vi: 'Lấy trung bình các giá trị p99 khi downsample (sai thống kê — phải lưu HDR/histogram buckets!).',
          en: 'Averaging precomputed p99 values during downsampling (statistically wrong — store HDR/histogram buckets!).',
        },
      ],
    },
  ],
});
