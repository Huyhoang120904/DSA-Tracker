import type { FoundationTopic } from '@/content/schema';

export const availabilityFailureModes: FoundationTopic = {
  id: 'sd-f-availability-nines',
  order: 4,
  readMinutes: 28,
  shortTitle: {
    vi: 'Availability & Lỗi',
    en: 'Reliability & Faults',
  },
  badge: {
    vi: 'Nền tảng 04 · Reliability & Faults',
    en: 'Foundation 04 · Reliability & Faults',
  },
  title: {
    vi: 'Availability ("The Nines"), Độ tin cậy, Failure Modes & Static Stability',
    en: 'Availability ("The Nines"), Reliability, Failure Modes & Static Stability',
  },
  summary: {
    vi: 'Quy đổi 99%→99.999% thành phút chết, tính toán chuỗi nối tiếp/song song & lỗi tương quan, thiết kế SLI/SLO/SLA + Burn-Rate Error Budget, phân biệt RPO/RTO, nhận diện Split-Brain / Gray Failure / Retry Amplification (`r^k`), và áp dụng Full Jitter, Circuit Breaker, Bulkhead & Static Stability.',
    en: 'Convert 99%→99.999% into concrete downtime budgets, compute serial vs parallel math with correlated failures, define SLI/SLO/SLA burn-rate alerts, distinguish RPO vs RTO, diagnose split-brain/gray failures/retry storms (`r^k`), and engineer resilience with Full Jitter, circuit breakers, bulkheads, and static stability.',
  },
  whyItMatters: {
    vi: 'Hạ tầng phân tán không bao giờ "không lỗi" — đĩa luôn hỏng, AZ luôn giật mạng, đối tác luôn chậm. Sự khác biệt giữa Junior và Senior là Junior giả định đường happy-path, còn Senior thiết kế rõ ràng **chuyện gì xảy ra khi 1 mắt xích chết** để sự cố cục bộ không biến thành sập dây chuyền toàn hệ thống.',
    en: 'At scale, disks fail, AZs brown out, and dependencies stall routinely. Juniors draw happy paths; Seniors explicitly bound failure blast radius so one sick dependency never triggers a company-wide cascading meltdown.',
  },
  concepts: [
    {
      heading: {
        vi: 'Availability vs Reliability vs Durability & Toán Số 9',
        en: 'Availability vs Reliability vs Durability & Nines Math',
      },
      explanation: {
        vi: '**Availability** là tỷ lệ thời gian hệ thống phản hồi đúng lúc bạn gọi (`uptime / (uptime + downtime)`). **Reliability** là xác suất vận hành chính xác xuyên suốt một khoảng thời gian (không trả dữ liệu sai/âm thầm hỏng). **Durability** là xác suất dữ liệu đã commit không bị mất vĩnh viễn (vd S3: 11 số 9 qua erasure coding đa AZ).',
        en: '**Availability** measures responsiveness right now (`uptime / (uptime + downtime)`). **Reliability** measures correct execution over time without silent corruption. **Durability** measures survival of committed bytes against permanent loss (e.g., S3’s 11 nines via multi-AZ erasure coding).',
      },
      bullets: [
        {
          vi: 'Chuỗi nối tiếp (`A_total = ∏ A_i`): 3 service đồng bộ đều đạt `99.9%` → `0.999^3 ≈ 99.7%` (gần gấp **3 lần** downtime!). Thêm 1 dịch vụ phụ `99%` kéo cả luồng xuống `<= 99%`!',
          en: 'Serial chain (`A_total = ∏ A_i`): 3 synchronous `99.9%` calls drop combined availability to `0.999^3 ≈ 99.7%` (nearly **3×** the downtime!).',
        },
        {
          vi: 'Dự phòng song song (`A_total = 1 - ∏ (1 - A_i)`): 2 node `99%` **độc lập** đạt `1 - 0.01^2 = 99.99%`. Cảnh báo: phép toán này **sụp đổ khi có lỗi tương quan** (bug deploy, bad DB migration, chung nguồn điện/AZ, DNS misconfig)!',
          en: 'Parallel redundancy (`1 - ∏ (1 - A_i)`): two independent `99%` hosts hit `99.99%`, **only if failures are uncorrelated** (never true for shared bugs, schema drops, or single-AZ power!).',
        },
        {
          vi: 'RPO vs RTO: **RPO** (Recovery Point Objective) = lượng dữ liệu tối đa chấp nhận mất (`0` → bắt buộc sync replication). **RTO** (Recovery Time Objective) = thời gian tối đa được phép chết trước khi phục hồi (Backup: giờ · Pilot Light: chục phút · Warm Standby: phút · Active-Active: giây).',
          en: 'RPO vs RTO: **RPO** bounds acceptable data loss (`0` demands synchronous replication). **RTO** bounds downtime duration (Backup: hrs · Pilot Light: tens of min · Warm Standby: min · Active-Active: seconds).',
        },
      ],
    },
    {
      heading: {
        vi: 'SLI / SLO / SLA, Error Budget & Burn-Rate Alerting',
        en: 'SLI / SLO / SLA, Error Budgets & Burn-Rate Alerting',
      },
      explanation: {
        vi: '**SLI** đo lường sự thật (vd tỷ lệ non-5xx trên `/checkout`). **SLO** là mục tiêu nội bộ (`99.95%` ≈ 21.9 phút/tháng). **SLA** là hợp đồng bồi thường lỏng hơn (`99.9%`). Phần chênh lệch chính là **Error Budget** — ngân sách lỗi cho phép team ship tính năng nhanh khi xanh và đóng băng release để vá độ tin cậy khi cạn.',
        en: '**SLIs** measure user reality (e.g., % non-5xx on `/checkout`). **SLOs** set tighter internal targets (`99.95%`). **SLAs** sign looser external penalties (`99.9%`). The gap creates an **Error Budget** uniting product velocity with engineering reliability.',
      },
      bullets: [
        {
          vi: 'Multi-Window Burn-Rate Alert (Google SRE): Thay vì báo động ầm ĩ khi 1 phút rớt 0.5%, hãy đo **tốc độ đốt ngân sách**: `burn_rate = error_rate / (1 - SLO)`. Ở SLO `99.9%` (`0.1%` lỗi): `14.4×` burn rate kéo dài `1 giờ` = đốt sạch **2% error budget tháng** → đánh thức on-call ngay!',
          en: 'Burn-Rate Alerting: `burn = error_rate / (1 - SLO)`. For a `99.9%` SLO, `14.4×` burn over `1 hour` (`1.44%` error rate) consumes **2% of the monthly error budget** — page immediately, while `3×` over `6h` pages gently.',
        },
        {
          vi: 'Chọn SLI sát trải nghiệm người dùng: Đừng dùng CPU > 80% làm SLI — đo request latency p99, success rate và freshness của dữ liệu pipeline.',
          en: 'Base SLIs on user symptoms (availability, latency percentiles, data freshness), never noisy internal metrics like host CPU.',
        },
        {
          vi: 'Loại trừ lỗi client hợp lệ (`400`, `401`, `404`) khỏi tử số lỗi Availability để người dùng gõ sai mật khẩu không làm đóng băng deploy.',
          en: 'Exclude legitimate client `4xx` responses from server-availability error budgets so typos never trigger false incident freezes.',
        },
      ],
    },
    {
      heading: {
        vi: 'Phân loại Failure Modes: Split-Brain, Cascading, Gray Failure & Retry Storms',
        en: 'Failure Taxonomy: Split-Brain, Cascading, Gray Failures & Retry Storms',
      },
      explanation: {
        vi: 'Lỗi tồi tệ nhất hiếm khi là "server tắt điện sạch sẽ". Chúng thường đến từ mạng nửa sống nửa chết (**Gray Failure**), hai node cùng tự xưng làm chủ (**Split-Brain**), hoặc chính cơ chế retry ngây thơ tự khuếch đại lưu lượng đánh sập hệ thống (**Retry Amplification**).',
        en: 'Worst outages rarely look like clean power-offs. They emerge from degraded hosts (**Gray Failures**), dual competing leaders (**Split-Brain**), and naive retry loops amplifying outages (**Retry Storms**).',
      },
      bullets: [
        {
          vi: '**Retry Amplification (`r^k`)**: Giả sử 4 tầng microservice `A → B → C → D`, mỗi tầng retry `3` lần khi timeout (`4` attempts total). Một sự cố ở `D` lập tức biến `1` request thành **`4^3 = 64` request** đập vào `D` — làm `D` chết hẳn không gượng dậy nổi!',
          en: '**Retry Amplification (`r^k`)**: Across 4 chained services (`A → B → C → D`) each retrying 3× (4 attempts), one stall at `D` turns 1 user click into **`4^3 = 64` requests** hammering `D`!',
        },
        {
          vi: '**Gray Failure**: Node vẫn trả `200 OK` cho `/healthz` tĩnh nhưng ổ đĩa chậm 100× hoặc drop 20% gói tin TCP — khó phát hiện hơn crash hoàn toàn; cần **passive health checks** (outlier detection theo error rate/p99 thực tế).',
          en: '**Gray Failures**: Hosts still pass trivial `/healthz` pings while stalling on disk I/O or dropping 20% of packets — detect via passive outlier ejection on real RPC error/latency rates.',
        },
        {
          vi: '**Split-Brain**: Khi đứt mạng chia cụm thành 2 nửa, cả hai đều tưởng đối phương chết và nhận ghi đồng thời → dữ liệu phân nhánh không thể hòa giải. Phòng thủ: quorum lẻ (`2f + 1`), fencing token, và STONITH.',
          en: '**Split-Brain**: Network partitions trick both halves into acting as leader and accepting conflicting writes. Prevent with odd majority quorums (`2f + 1`) and monotonic fencing tokens.',
        },
      ],
    },
    {
      heading: {
        vi: 'Phòng thủ Đàn hồi: Backoff + Full Jitter, Circuit Breaker, Bulkhead & Static Stability',
        en: 'Resilience Primitives: Full Jitter, Circuit Breakers, Bulkheads & Static Stability',
      },
      explanation: {
        vi: 'Nguyên lý cao nhất của AWS là **Static Stability**: hệ thống phải tiếp tục chạy bình thường khi 1 thành phần/AZ hỏng **mà không phải đổi chế độ vận hành hoặc gọi control plane** (như chờ auto-scaling khởi động giữa khủng hoảng).',
        en: 'AWS’s cornerstone principle is **Static Stability**: surviving dependency or AZ loss **without changing operational mode or invoking fragile recovery control planes** mid-incident.',
      },
      bullets: [
        {
          vi: 'Exponential Backoff + **Full Jitter**: `sleep = random(0, min(cap, base * 2^attempt))`. Ngẫu nhiên hóa làm tan rã các đợt sóng retry đồng bộ; giới hạn **retry budget <= 10%** tổng traffic (chỉ retry ở **1 tầng duy nhất** sát client/edge, KHÔNG retry lồng nhiều tầng!).',
          en: 'Exponential Backoff + **Full Jitter**: `sleep = uniform(0, min(cap, base * 2^attempt))` desynchronizes retry waves; cap retries via a **10% retry budget** and retry at **one layer only**.',
        },
        {
          vi: '**Circuit Breaker** (Closed → Open → Half-Open) & **Bulkhead**: Fail-fast sau ngưỡng lỗi để không giữ thread chết; cô lập connection pool theo từng downstream (1 pool chậm không rút cạn thread của pool thanh toán!).',
          en: '**Circuit Breakers** fail fast when dependencies stay broken; **Bulkheads** partition thread/connection pools so a sick recommendations service never starves checkout.',
        },
        {
          vi: '**Avoiding Untested Fallbacks**: Code fallback hiếm khi chạy lúc bình thường nên thường mang bug ẩn hoặc đẩy tải nặng hơn sang đường phụ khi khủng hoảng — ưu tiên **static pre-pushed data** (vd cache sẵn config/JWKS cục bộ) và dư địa đa AZ.',
          en: '**Avoid Untested Fallbacks**: Cold fallback paths harbor latent bugs and dump sudden load onto weak backup paths — prefer **static stability** (local pre-pushed config/data + pre-provisioned multi-AZ headroom).',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Mỗi thêm 1 "số 9" đắt gấp `3–10×` về hạ tầng và vận hành — luôn tách rõ `SLA < SLO` để dành **Error Budget** cho an toàn.',
      en: 'Each extra nine multiplies cost `3–10×` — always enforce `SLA < SLO` to reserve an operational Error Budget.',
    },
    {
      vi: 'Chỉ retry **lỗi tạm thời trên thao tác idempotent**, dùng **Full Jitter**, và đặt **retry budget <= 10%** ở duy nhất 1 tầng.',
      en: 'Retry **transient failures on idempotent operations only**, with **Full Jitter** and a **<= 10% budget** at a single layer.',
    },
    {
      vi: 'Trong hệ thống `2` AZ/Region Active-Active, luôn giữ utilization steady-state `<50%` để có **Static Stability** ngay khi mất 1 vùng mà không cần chờ auto-scale.',
      en: 'Provision `<50%` utilization per region (2-region Active-Active) for **static stability** without relying on emergency autoscaling.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Bậc Availability', en: 'Availability Tier' },
      { vi: 'Downtime / năm & / tháng', en: 'Downtime / yr & / mo' },
      { vi: 'Chiến lược kiến trúc tối thiểu', en: 'Typical Architecture Required' },
    ],
    rows: [
      {
        label: '99% (2 nines)',
        metric: '3.65 d/yr · 7.3 hr/mo',
        note: {
          vi: 'Công cụ nội bộ / MVP — 1 node + backup đêm chấp nhận được.',
          en: 'Internal tools / MVPs — single host with nightly backups often suffices.',
        },
      },
      {
        label: '99.9% (3 nines)',
        metric: '8.76 hr/yr · 43.8 min/mo',
        note: {
          vi: 'API B2B / consumer web tiêu chuẩn — LB + multi-node + DB standby.',
          en: 'Standard web/B2B API — LB + stateless pool + DB standby.',
        },
      },
      {
        label: '99.95% (3.5 nines)',
        metric: '4.38 hr/yr · 21.9 min/mo',
        note: {
          vi: 'E-commerce / SaaS lõi — multi-AZ tự động failover + canary rollback.',
          en: 'Core SaaS / commerce — multi-AZ auto failover + canary rollback.',
        },
      },
      {
        label: '99.99% (4 nines)',
        metric: '52.6 min/yr · 4.38 min/mo',
        note: {
          vi: 'Thanh toán / Tier-0 — Static Stability multi-AZ, zero-downtime DB ops.',
          en: 'Payments / Tier-0 — statically stable multi-AZ + automated drills.',
        },
      },
      {
        label: '99.999% (5 nines)',
        metric: '5.26 min/yr · 26 s/mo',
        note: {
          vi: 'DNS / Auth toàn cầu — multi-region Active-Active + Chaos testing.',
          en: 'Global DNS / Identity — multi-region Active-Active + Chaos drills.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Full Jitter Backoff, Retry Amplification & Burn-Rate Math (Python)',
        en: 'Full Jitter Backoff, Retry Amplification & Burn-Rate Calculator',
      },
      complexity: 'O(1)',
      code: `import random

# 1. Exponential Backoff with Full Jitter (AWS Builders' Library recommended)
def backoff_full_jitter(attempt: int, base: float = 0.1, cap: float = 10.0) -> float:
    exp_ceiling = min(cap, base * (2 ** attempt))
    return random.uniform(0.0, exp_ceiling)  # breaks synchronized retry waves!

# 2. Retry amplification across k chained synchronous hops (3 retries = 4 tries each)
def retry_storm_factor(hops: int, attempts_per_hop: int = 4) -> int:
    return attempts_per_hop ** hops
# hops=1 -> 4x | hops=2 -> 16x | hops=3 -> 64x | hops=4 -> 256x!

# 3. SRE Burn-Rate (SLO = 99.9% => allowed_error = 0.001)
def monthly_budget_pct_burned(error_rate: float, slo: float, hours: float) -> float:
    burn_rate = error_rate / (1.0 - slo)
    return (burn_rate * hours / 720.0) * 100.0
# 1.44% errors for 1h at 99.9% SLO -> burn_rate=14.4x -> 2.0% monthly budget gone!`,
    },
  ],
  pitfalls: [
    {
      vi: 'Bật retry mặc định `3×` trên mọi SDK ở từng lớp microservices (Nginx → Service A → B → C) tạo ra bão **`4^3 = 64×`** ngay khi DB hơi lag.',
      en: 'Defaulting to 3 retries inside every microservice SDK multiplies minor brownouts into **`64×`–`256×` retry storms**.',
    },
    {
      vi: 'Dùng Exponential Backoff **KHÔNG có jitter**: 10,000 client lỗi cùng lúc `t=0` sẽ retry đồng loạt tại `t=1s, 2s, 4s, 8s` như sóng thần.',
      en: 'Plain exponential backoff without jitter synchronizes disconnected clients into thundering spikes at `1s, 2s, 4s, 8s`.',
    },
    {
      vi: 'Tin tưởng mù quáng vào đường `fallback` hiếm khi chạy ("nếu Redis sập thì gọi thẳng Postgres") — tải 50× bất ngờ giết chết ngay Postgres!',
      en: 'Falling back from cache failure straight to Postgres unleashes 50× uncached traffic, turning a partial blip into a total outage.',
    },
    {
      vi: 'Giả định lỗi xảy ra độc lập khi tính toán `1 - (1 - A)^2` mà quên kiểm tra cùng version code, cùng IAM/DNS control plane hoặc cùng AZ.',
      en: 'Multiplying parallel availability blindly while ignoring shared deployments, DNS planes, or single-AZ blast radius.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f4a-q1',
      question: {
        vi: 'Chuỗi đồng bộ gồm 3 microservices (`A → B → C`), mỗi service retry `2` lần (tổng 3 attempts/service). Khi `C` chậm, tối đa bao nhiêu lần gọi đập vào `C` từ 1 request vào `A`?',
        en: 'In a 3-hop sync chain (`A → B → C`), if `A` and `B` each retry twice (3 attempts each), how many calls hit `C` per user request?',
      },
      answer: {
        vi: '`3 × 3 = 9` lần (nếu thêm cả LB retry 3× nữa sẽ thành `27` lần!). Luôn chỉ retry ở 1 tầng duy nhất kèm retry budget <= 10%.',
        en: '`3 × 3 = 9×` (or `27×` with LB retries on top!). Retry at a single layer with strict retry budgets.',
      },
    },
    {
      id: 'sd-f4a-q2',
      question: {
        vi: 'Vì sao **Static Stability** lại coi việc "tự động scale-up vùng còn sống khi 1 AZ sập" là nguy hiểm?',
        en: 'Why does AWS’s **Static Stability** avoid relying on autoscaling during an AZ outage?',
      },
      answer: {
        vi: 'Vì lúc AZ sập, chính **control plane** cấp phát máy mới cũng có thể bị quá tải/lỗi (bimodal recovery). Giữ sẵn đủ dung lượng ở các AZ còn sống đảm bảo hệ thống tự gánh tải mà **không thay đổi trạng thái**.',
        en: 'Control planes themselves often stall or get hammered during regional events. Pre-provisioned headroom lets healthy AZs absorb load cleanly without triggering bimodal recovery logic.',
      },
    },
    {
      id: 'sd-f4a-q3',
      question: {
        vi: 'Ở SLO `99.95%`, nếu error rate thực tế nhảy lên `0.5%` trong 1 giờ, burn rate bằng bao nhiêu và đốt hết bao nhiêu % error budget tháng (720 giờ)?',
        en: 'With a `99.95%` SLO, a `0.5%` error rate for 1 hour equals what burn rate and share of the monthly (720h) budget?',
      },
      answer: {
        vi: 'Allowed error = `0.0005`. `burn_rate = 0.005 / 0.0005 = 10×`. Trong 1 giờ đã đốt `10 / 720 ≈ 1.39%` ngân sách cả tháng — tốc độ này sẽ hết sạch budget sau đúng `72 giờ` (3 ngày)!',
        en: 'Allowed error = `0.0005`, so `burn = 10×`. One hour burns `10/720 ≈ 1.39%` of the monthly budget — exhausting the full month in just 72 hours.',
      },
    },
    {
      id: 'sd-f4a-q4',
      question: {
        vi: 'Làm thế nào để phát hiện một node bị **Gray Failure** (vẫn trả `200 OK` cho `/healthz` nhưng đọc DB chậm 100×)?',
        en: 'How do you detect and isolate a **Gray Failure** host that keeps passing `/healthz`?',
      },
      answer: {
        vi: 'Dùng **passive outlier detection** tại proxy/LB (theo dõi tỉ lệ lỗi 5xx và phân vị latency của traffic thật theo từng backend); khi 1 host lệch xa trung vị cụm thì tạm cách ly khỏi pool để điều tra.',
        en: 'Use **passive outlier ejection** at the LB/mesh comparing real per-host 5xx rates and latencies against peers, temporarily ejecting anomalous nodes.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Google SRE Book — Chapter 4: Service Level Objectives',
      authorOrSource: 'Google SRE',
      kind: 'book',
      url: 'https://sre.google/sre-book/service-level-objectives/',
      sectionHint: {
        vi: 'Đọc mục SLIs/SLOs/SLAs, Error Budgets và cách tránh chọn chỉ số mơ hồ',
        en: 'Read Indicators, Objectives, Agreements, and Error Budget governance',
      },
      whyRead: {
        vi: 'Định nghĩa chuẩn toàn ngành để biến các con số "bốn số 9" thành cam kết đo lường và quy tắc vận hành cụ thể.',
        en: 'Industry-standard blueprint turning vague uptime targets into enforceable SLIs, SLOs, and error budgets.',
      },
      estimatedTime: '25 min',
      level: 'core',
    },
    {
      title: 'Google SRE Book — Chapter 22: Addressing Cascading Failures',
      authorOrSource: 'Google SRE',
      kind: 'book',
      url: 'https://sre.google/sre-book/addressing-cascading-failures/',
      sectionHint: {
        vi: 'Đọc phần Death Spirals, Retry Budgets, Deadline Propagation và Server Overload',
        en: 'Focus on Death Spirals, Retry Budgets, Deadline Propagation, and Startup Surge',
      },
      whyRead: {
        vi: 'Bóc trần chính xác chuỗi phản ứng dây chuyền biến một trục trặc nhỏ thành sập toàn cụm — kèm cách chặn đứng.',
        en: 'Concrete postmortem anatomy of cascading death spirals and the guardrails that break feedback loops.',
      },
      estimatedTime: '25 min',
      level: 'deep',
    },
    {
      title: 'Timeouts, Retries, and Backoff with Jitter',
      authorOrSource: 'Marc Brooker (AWS Builders’ Library)',
      kind: 'blog',
      url: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
      sectionHint: {
        vi: 'So sánh Full Jitter, Equal Jitter, Decorrelated Jitter và quy tắc single-layer retry',
        en: 'Compare Full/Equal/Decorrelated Jitter math and token-bucket retry limits',
      },
      whyRead: {
        vi: 'Bài viết gốc giải thích định lượng vì sao retry ngây thơ phá hỏng hệ thống và cách Full Jitter làm phẳng bão tải.',
        en: 'Canonical quantitative analysis of retry storms, backoff shaping, and bounded client retries.',
      },
      estimatedTime: '18 min',
      level: 'core',
    },
    {
      title: 'Static Stability Using Availability Zones',
      authorOrSource: 'Becky Weiss & Mike Furr (AWS)',
      kind: 'blog',
      url: 'https://aws.amazon.com/builders-library/static-stability-using-availability-zones/',
      sectionHint: {
        vi: 'Đọc phần tránh bimodal behavior và tách control plane khỏi data plane',
        en: 'Focus on eliminating bimodal recovery and isolating control vs data planes',
      },
      whyRead: {
        vi: 'Hiểu sâu triết lý thiết kế chịu lỗi cốt lõi của AWS để giải thích multi-AZ failover ở tầm Staff Engineer.',
        en: 'Teaches why pre-provisioned static stability beats reactive scaling during real Availability Zone failures.',
      },
      estimatedTime: '18 min',
      level: 'deep',
    },
    {
      title: 'Avoiding Fallback in Distributed Systems',
      authorOrSource: 'Jacob Gabrielson (AWS)',
      kind: 'blog',
      url: 'https://aws.amazon.com/builders-library/avoiding-fallback-in-distributed-systems/',
      sectionHint: {
        vi: 'Đọc 4 lý do fallback thất bại khi sự cố thật và mẫu proactive push thay thế',
        en: 'Read why cold fallbacks fail under crisis and proactive data-push alternatives',
      },
      whyRead: {
        vi: 'Thay đổi hoàn toàn tư duy thiết kế "try/catch sang DB phụ" — hiểu tại sao đường đơn giản ổn định luôn thắng.',
        en: 'Reframes resilience away from brittle untested fallback branches toward rock-solid primary paths.',
      },
      estimatedTime: '15 min',
      level: 'deep',
    },
  ],
  resourceIds: ['sd-sre-slo', 'sd-aws-backoff', 'sd-aws-multiregion'],
};
