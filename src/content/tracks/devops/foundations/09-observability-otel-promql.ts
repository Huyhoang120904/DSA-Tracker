import type { FoundationTopic } from '@/content/schema';

export const observabilityOtelPromql: FoundationTopic = {
  id: 'devops-f-observability-telemetry',
  order: 9,
  readMinutes: 25,
  shortTitle: {
    vi: 'Obs, OTel & PromQL',
    en: 'Obs, OTel & PromQL',
  },
  badge: {
    vi: 'Nền tảng 09 · Observability',
    en: 'Foundation 09 · Observability',
  },
  title: {
    vi: 'Observability Thực chiến: Golden Signals, RED/USE, PromQL, Loki & OpenTelemetry',
    en: 'Observability Engineering: Golden Signals, RED/USE, PromQL, Loki & OpenTelemetry',
  },
  summary: {
    vi: 'Hợp nhất ba trụ cột Metrics, Structured Logs và Distributed Traces qua chuẩn vendor-neutral OpenTelemetry. Nắm vững kỹ thuật viết PromQL chuẩn (`rate`/`histogram_quantile`), kiềm chế bùng nổ cardinality làm OOM Prometheus, và xây cảnh báo ít nhiễu hướng tới triệu chứng người dùng.',
    en: 'Unify metrics, structured JSON logs, and distributed traces on vendor-neutral OpenTelemetry. Master accurate PromQL (`rate`, `histogram_quantile`), defend Prometheus from cardinality OOM bombs, and design symptom-based alerts that eliminate pager fatigue.',
  },
  whyItMatters: {
    vi: 'Monitoring chỉ trả lời "hệ thống có đang sống không"; **Observability** cho phép bạn hỏi các câu chưa từng dự đoán khi sự cố 3 giờ sáng xảy ra. Một nhãn label sai (`user_id` trong Prometheus) hoặc dashboard chỉ toàn CPU mà thiếu p95 latency/trace_id sẽ làm bạn mù thông tin đúng lúc đắt giá nhất.',
    en: 'Classic monitoring checks known failure signatures; **observability** lets you interrogate novel outages at 3 AM. One unbounded label (`user_id`) can OOM Prometheus right during an incident, while CPU-only alerts bury engineers in noise without revealing customer-facing latency or failing spans.',
  },
  concepts: [
    {
      heading: {
        vi: 'Bốn Tín hiệu Vàng, RED (Services) & USE (Resources)',
        en: 'Four Golden Signals, RED (Services) & USE (Infrastructure)',
      },
      explanation: {
        vi: 'Thay vì vẽ hàng trăm biểu đồ ngẫu nhiên, hãy tổ chức dashboard theo hai góc nhìn: **RED** cho dịch vụ hướng người dùng (**R**ate, **E**rrors, **D**uration) và **USE** cho hạ tầng phần cứng/OS (**U**tilization, **S**aturation, **E**rrors). Bốn Golden Signals của Google SRE (Latency, Traffic, Errors, Saturation) gộp cả hai thành thước đo đầu tiên khi triage.',
        en: 'Replace random chart sprawl with two disciplined lenses: **RED** for user-facing services (**R**ate, **E**rrors, **D**uration) and **USE** for host/hardware resources (**U**tilization, **S**aturation, **E**rrors). Google’s **Four Golden Signals** (Latency, Traffic, Errors, Saturation) anchor your top-level triage view.',
      },
      bullets: [
        {
          vi: 'Phân biệt rõ **Latency lỗi vs thành công**: Một trang 500 trả về trong 3 ms làm đẹp giả tạo số trung bình latency nếu không tách series `status`!',
          en: 'Separate error latency from success latency: fast `500` failures returning in 3 ms artificially pull down blended average latency charts.',
        },
        {
          vi: 'Luôn xem phân vị (`p50`, `p95`, `p99`), không xem trung bình: Với traffic có đuôi dài, `avg = 80 ms` dễ che giấu 5% khách hàng đang chờ `3.5 giây`.',
          en: 'Track percentiles (`p50`, `p95`, `p99`) rather than averages: a `80 ms` mean routinely masks 5% of users suffering `3.5 s` tail timeouts.',
        },
        {
          vi: 'Saturation báo động trước khi sập: Độ dài hàng đợi CPU run-queue, pool kết nối DB chạm 95% hoặc disk queue tăng cao thường báo trước lỗi 5xx nhiều phút.',
          en: 'Saturation metrics (DB pool exhaustion, CPU run queue, disk I/O wait) act as leading indicators minutes before errors surface to customers.',
        },
      ],
    },
    {
      heading: {
        vi: 'Prometheus, Kiểu Dữ liệu & Quản trị Cardinality',
        en: 'Prometheus Internals, Metric Types & Cardinality Hygiene',
      },
      explanation: {
        vi: 'Prometheus lưu mỗi tổ hợp duy nhất `{metric_name, label_key=value}` thành một **time series riêng** trong TSDB và giữ toàn bộ index nóng trên RAM. Vì thế sức khỏe Prometheus phụ thuộc trực tiếp vào kỷ luật chọn label có số lượng giá trị hữu hạn (low cardinality).',
        en: 'Prometheus stores every unique `{metric_name, label_key=value}` combination as an independent **time series** indexed in memory. Prometheus stability lives or dies on keeping label value sets strictly bounded (**low cardinality**).',
      },
      bullets: [
        {
          vi: '4 kiểu metric chuẩn: **Counter** (chỉ tăng, luôn dùng `rate()`/`increase()`), **Gauge** (lên/xuống như RAM đang dùng), **Histogram** (xếp vào buckets để tính `histogram_quantile()` gộp an toàn giữa nhiều pod!), và Summary (không cộng gộp phân vị được giữa pod).',
          en: 'Core types: **Counter** (monotonic; query with `rate()`), **Gauge** (point-in-time value), **Histogram** (bucketed; aggregatable across pods via `histogram_quantile()`), and Summary (non-aggregatable quantiles).',
        },
        {
          vi: 'Bom cardinality (OOMKilled): Đặt `user_id`, `order_id`, `request_id`, `email`, hoặc raw URL path chưa chuẩn hóa (`/users/12345`) vào label sẽ sinh **hàng triệu time series**, đánh sập RAM Prometheus. Đưa các trường ID đó vào **logs / traces**!',
          en: 'Cardinality bomb: attaching `user_id`, `order_id`, `request_id`, or unnormalized URLs (`/orders/9876`) creates millions of time series and OOMs Prometheus. High-cardinality fields belong exclusively in **logs and traces**.',
        },
        {
          vi: 'Thứ tự hàm PromQL sống còn: Luôn gọi `sum(rate(http_requests_total[5m])) by (route)`, **không** gọi `rate(sum(...))` vì `sum` trước sẽ phá hỏng cơ chế xử lý reset của counter khi pod restart!',
          en: 'Apply `rate()` **before** `sum()`: `sum by (route) (rate(metric[5m]))`. Reversing them (`rate(sum(...))`) corrupts counter-reset handling whenever pods restart.',
        },
      ],
    },
    {
      heading: {
        vi: 'Structured JSON Logs (Loki) & Distributed Tracing (OpenTelemetry)',
        en: 'Structured JSON Logs (Loki) & Distributed Traces (OpenTelemetry)',
      },
      explanation: {
        vi: 'Log dạng văn bản tự do rất khó truy vấn và cắt ghép khi microservices nhân rộng. Chuẩn hóa mọi log sang **JSON một dòng** có sẵn `timestamp`, `level`, `service`, `trace_id`, `span_id`, rồi kết nối cả 3 tín hiệu qua **OpenTelemetry SDK + Collector** (giao thức OTLP vendor-neutral).',
        en: 'Unstructured log strings break down across dozens of services. Emit **single-line structured JSON logs** stamped with `timestamp`, `level`, `service`, `trace_id`, and `span_id`, exported alongside metrics and traces through the vendor-neutral **OpenTelemetry Collector** (OTLP).',
      },
      bullets: [
        {
          vi: 'Tương quan một cú click (Exemplars & `trace_id`): Từ đỉnh nhọn p99 trên Grafana Prometheus → click exemplar nhảy sang waterfall trace trên Tempo/Jaeger → mở đúng các dòng log Loki cùng `trace_id` đó để thấy nguyên nhân gốc.',
          en: 'One-click correlation: jump from a Prometheus p99 spike (via Exemplars) directly into the slow Tempo/Jaeger trace waterfall, then pivot straight to matching Loki logs filtered by `trace_id`.',
        },
        {
          vi: 'Loki cũng chịu giới hạn label stream: Chỉ đánh index label thô (`env`, `service`, `cluster`); để `user_id` hoặc `err_msg` trong thân JSON và lọc bằng LogQL `| json | user_id="..."`.',
          en: 'Keep Loki stream labels coarse (`env`, `service`, `cluster`) too; parse high-cardinality attributes like `user_id` from the JSON payload at query time (`| json`).',
        },
        {
          vi: 'Truyền ngữ cảnh W3C `traceparent` & tail sampling: Ở traffic lớn, thu 100% span lỗi/chậm (`status=ERROR` hoặc `> 500 ms`) và chỉ lấy mẫu 1–5% request thành công nhanh để tiết kiệm chi phí lưu trữ.',
          en: 'Propagate W3C `traceparent` headers across HTTP/gRPC/queues; use **tail-based sampling** in the OTel Collector to retain 100% of errors and slow outliers while sampling 1–5% of fast `200 OK` traffic.',
        },
      ],
    },
    {
      heading: {
        vi: 'Thiết kế Cảnh báo Hướng Triệu chứng (Giảm Alert Fatigue)',
        en: 'Symptom-Based Alerting & Fighting Pager Fatigue',
      },
      explanation: {
        vi: 'Cảnh báo tốt phải **đánh thức con người đúng lúc khách hàng bị ảnh hưởng và có hành động xử lý rõ ràng**. Báo động theo nguyên nhân thô (ví dụ "CPU > 80% trong 2 phút") gây nhiễu hàng đêm vì autoscale hoặc batch job vốn bình thường.',
        en: 'Great alerts page humans **strictly on urgent, actionable user impact**. Raw cause-based paging (like `CPU > 80% for 2m`) desensitizes teams when autoscaling or cron bursts trigger harmless false alarms at night.',
      },
      bullets: [
        {
          vi: 'Page vs Ticket: **Page** (gọi điện/PagerDuty) dành cho triệu chứng tác động SLO hiện tại (tốc độ lỗi 5xx tăng, queue chết đứng); **Ticket** (Slack/Jira) cho rủi ro dài hạn (disk còn 20% dự báo đầy sau 5 ngày).',
          en: 'Split **Page** (active SLO burn, dead checkout) from **Ticket** (disk projected full in 5 days, approaching cert expiry in 14 days).',
        },
        {
          vi: 'Mọi alert rule phải kèm `runbook_url` & `summary` rõ ràng: Ghi thẳng bước kiểm tra đầu tiên và dashboard liên kết để kỹ sư trực on-call không hoảng loạn tìm tài liệu.',
          en: 'Require `runbook_url`, impact `summary`, and dashboard links on every paging rule so the woken responder jumps straight into triage.',
        },
        {
          vi: 'Dọn alert rác định kỳ mỗi tháng: Alert nào nổ 5 lần mà không ai phải làm gì thì **hạ thành ticket hoặc xóa bỏ** ngay — giữ tỷ lệ false-positive thấp bảo vệ sức khỏe đội ngũ.',
          en: 'Audit noisy alerts monthly: if a page fires repeatedly with zero human intervention needed, tune its window, downgrade it to a ticket, or delete it.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Không bao giờ đặt trường unbounded (`user_id`, `email`, `ip`, `raw_path`, `pod_ip`) làm label Prometheus — chỉ lưu tối đa vài nghìn tổ hợp series trên mỗi metric.',
      en: 'Never attach unbounded values (`user_id`, `email`, `client_ip`, unnormalized URL paths) as Prometheus metric labels — keep cardinality strictly bounded.',
    },
    {
      vi: 'Luôn gắn **OTel Collector** đứng giữa ứng dụng và backend (Prometheus/Loki/Tempo) để dễ thêm scrubbing PII, batching, retry và đổi vendor mà không sửa code app.',
      en: 'Deploy an **OTel Collector** between services and storage backends so PII redaction, sampling, batching, and vendor swaps never require app rewrites.',
    },
    {
      vi: 'Trong PromQL luôn viết `rate(metric[5m])` với khoảng thời gian `>= 4 × scrape_interval` (ví dụ scrape 15s → window tối thiểu `1m`, khuyến nghị `5m`) để mượt nhiễu và tránh thiếu mẫu.',
      en: 'Set PromQL `rate()` windows to at least `4 × scrape_interval` (commonly `[5m]` on 15–30s scrapes) so single missed scrapes never flatten rates to zero.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Trụ cột Telemetry', en: 'Telemetry Pillar' },
      { vi: 'Backend & Chi phí Index', en: 'Storage & Cardinality Profile' },
      { vi: 'Câu hỏi trả lời tốt nhất', en: 'Best Question Answered' },
    ],
    rows: [
      {
        label: 'Metrics (Prometheus)',
        metric: 'Numeric TSDB · Low card.',
        note: {
          vi: 'Theo dõi xu hướng p95/5xx/CPU rẻ và nhanh; phù hợp làm nguồn kích hoạt alert.',
          en: 'Cheap fast time-series math for p95/errors/saturation and low-latency alerting.',
        },
      },
      {
        label: 'Logs (Loki / JSON)',
        metric: 'Append text · High card.',
        note: {
          vi: 'Ghi chi tiết sự kiện cụ thể, lỗi stack trace, `user_id`, `order_id` để debug sâu.',
          en: 'Rich event context, stack traces, and unbounded identifiers (`user_id`, `order_id`).',
        },
      },
      {
        label: 'Traces (Tempo / Jaeger)',
        metric: 'Span DAG · Sampled',
        note: {
          vi: 'Định vị chính xác service hoặc câu SQL nào chiếm 90% thời gian của một request chậm.',
          en: 'Pinpoints which downstream RPC or SQL span consumed 90% of a slow request.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Ba truy vấn PromQL xương sống (p95 Latency, Tỷ lệ lỗi 5xx, Chống reset counter)',
        en: 'Three Essential Production PromQL Queries (p95, Error Ratio, Safe Rate)',
      },
      complexity: 'RED Signals',
      code: `# 1. p95 latency across all pods (must sum buckets BEFORE histogram_quantile!)
histogram_quantile(
  0.95,
  sum by (le, route) (rate(http_request_duration_seconds_bucket[5m]))
)

# 2. HTTP 5xx error ratio (safe against divide-by-zero via 'or vector(0)')
(
  sum(rate(http_requests_total{status=~"5.."}[5m]))
  /
  clamp_min(sum(rate(http_requests_total[5m])), 1)
) * 100

# 3. Alert rule checking cardinality growth in Prometheus itself
topk(10, count by (__name__) ({__name__=~".+"}))`,
      explanation: {
        vi: 'Trong câu 1, giữ nguyên label `le` khi `sum by (le, route)` để gộp histogram đúng toán học. Câu 3 giúp tìm thủ phạm metric nào đang nuốt RAM Prometheus nhanh nhất.',
        en: 'Query 1 preserves the `le` bucket label inside `sum by (le, route)` so quantiles aggregate accurately across replicas. Query 3 immediately spots runaway cardinality offenders.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Tính trung bình của các phân vị (`avg(p95_per_pod)`) thay vì tính `histogram_quantile` trên tổng buckets — kết quả sai lệch thống kê nặng khi tải chia không đều.',
      en: 'Averaging pre-computed pod quantiles (`avg(p95)`) is mathematically invalid — always aggregate histogram buckets before calling `histogram_quantile()`.',
    },
    {
      vi: 'Dùng `rate(sum(counter[5m]))` thay vì `sum(rate(counter[5m]))`, khiến mỗi lần pod scale hoặc restart bị vẽ thành đỉnh tăng giả khổng lồ.',
      en: 'Applying `sum()` before `rate()` destroys per-series counter-reset detection, producing phantom traffic spikes on every pod restart.',
    },
    {
      vi: 'Log plaintext chứa secret/token/PII (Authorization header, email, số thẻ) đẩy thẳng sang Loki không qua bước redact tại OTel Collector.',
      en: 'Emitting raw Authorization headers, tokens, or PII into structured logs without redaction processors turns observability stores into security leak targets.',
    },
    {
      vi: 'Gọi điện on-call cho `CPU > 75%` ban đêm dù p95 latency vẫn bình thường và không có lỗi 5xx nào — gây kiệt sức và bỏ lỡ sự cố thật.',
      en: 'Paging engineers on `CPU > 75%` while SLOs stay green trains responders to snooze alerts and miss real customer outages.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f9-q1',
      question: {
        vi: 'Một lập trình viên vừa thêm label `user_id` vào counter `http_requests_total` và 20 phút sau Prometheus bắt đầu `OOMKilled`. Giải thích cơ chế và cách sửa?',
        en: 'A developer adds `user_id` as a label on `http_requests_total`, and Prometheus starts `OOMKilled` 20 minutes later. Why, and how do you fix it?',
      },
      answer: {
        vi: 'Mỗi `user_id` tạo ra một time series mới vĩnh viễn trong RAM index (**cardinality explosion**). Sửa bằng cách **gỡ ngay `user_id` khỏi metric label**, rồi ghi `user_id` vào **structured JSON logs** hoặc **trace span attributes** để truy vấn khi debug.',
        en: 'Each unique `user_id` allocates an independent in-memory time series (**cardinality explosion**). Remove `user_id` from Prometheus labels immediately and record it in **structured JSON logs** or **trace attributes** instead.',
      },
    },
    {
      id: 'do-f9-q2',
      question: {
        vi: 'Tại sao phải viết `sum(rate(x[5m]))` thay vì `rate(sum(x)[5m:])` cho Counter trong Prometheus?',
        en: 'Why must Prometheus counter queries take `sum(rate(x[5m]))` rather than `rate(sum(x)[5m:])`?',
      },
      answer: {
        vi: '`rate()` cần nhìn từng time series riêng biệt để phát hiện khi bộ đếm về 0 do pod restart và cộng bù đúng. Nếu `sum()` trước, một pod restart bị hòa lẫn vào tổng nên `rate()` tính sai lệch đột ngột.',
        en: '`rate()` detects counter resets individually per time series (e.g., pod restarts). Summing first masks individual resets inside the aggregate, causing inaccurate spikes or negative drops.',
      },
    },
    {
      id: 'do-f9-q3',
      question: {
        vi: 'Kỹ sư nhận alert `p99 checkout latency > 2s`. Làm thế nào phối hợp Metrics + Traces + Logs để khoanh vùng nguyên nhân trong 5 phút?',
        en: 'You are paged for `p99 checkout latency > 2s`. How do metrics, traces, and logs work together to isolate root cause in 5 minutes?',
      },
      answer: {
        vi: 'Xem **Metrics** (Grafana RED) để biết ảnh hưởng xảy ra từ lúc nào và chỉ ở route nào/version nào → bấm vào **Trace** exemplar chậm để xem span nào chiếm thời gian (VD: câu query DB hay payment API) → nhảy sang **Logs** theo `trace_id` đó để đọc mã lỗi/SQL chi tiết.',
        en: 'Use **Metrics** to pinpoint onset time and affected route/deploy → jump via Exemplar into a slow **Trace** waterfall to isolate the stalling span (e.g., DB lock or gateway timeout) → pivot to **Logs** by `trace_id` for the exact error detail.',
      },
    },
    {
      id: 'do-f9-q4',
      question: {
        vi: 'Tại sao **tail-based sampling** trong OTel Collector tốt hơn **head-based sampling** ngẫu nhiên 5% cho dịch vụ thanh toán?',
        en: 'Why does **tail-based sampling** in an OTel Collector beat random 5% **head-based sampling** for a payments API?',
      },
      answer: {
        vi: 'Head sampling quyết định bỏ hay giữ ngay lúc request mới bắt đầu nên có thể vứt mất 95% các giao dịch lỗi/chậm hiếm gặp. Tail sampling đợi request hoàn tất rồi mới quyết định: **giữ 100% trace lỗi/chậm** và chỉ sample nhỏ trace nhanh thành công.',
        en: 'Head sampling discards 95% of traces before knowing the outcome, dropping rare failures. Tail sampling waits for span completion to retain **100% of error and slow traces** while sampling down healthy fast requests.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Prometheus Docs — Overview, Metric Types & PromQL',
      authorOrSource: 'Prometheus / CNCF',
      kind: 'docs',
      url: 'https://prometheus.io/docs/introduction/overview/',
      sectionHint: {
        vi: 'Đọc kỹ mục Metric Types (Histogram vs Summary) và PromQL Functions (`rate`, `histogram_quantile`)',
        en: 'Review Metric Types (Histogram vs Summary) and PromQL rate/quantile rules',
      },
      whyRead: {
        vi: 'Tài liệu gốc giúp nắm chính xác ngữ nghĩa TSDB, scrape interval và tránh lỗi cardinality.',
        en: 'Canonical guide to Prometheus scraping, TSDB memory behavior, and safe PromQL aggregation.',
      },
      estimatedTime: '22 min',
      level: 'core',
    },
    {
      title: 'OpenTelemetry Documentation — Concepts & Collector',
      authorOrSource: 'OpenTelemetry / CNCF',
      kind: 'docs',
      url: 'https://opentelemetry.io/docs/',
      sectionHint: {
        vi: 'Tập trung Context Propagation (`traceparent`), SDK vs Collector và Sampling',
        en: 'Focus on W3C Context Propagation, Collector pipelines, and tail sampling',
      },
      whyRead: {
        vi: 'Chuẩn mở tương lai thay thế các agent độc quyền, thống nhất metrics/logs/traces trên một pipeline.',
        en: 'The industry standard unifying telemetry instrumentation cleanly across clouds and observability vendors.',
      },
      estimatedTime: '25 min',
      level: 'core',
    },
    {
      title: 'Grafana Documentation — Dashboards & Alerting',
      authorOrSource: 'Grafana Labs',
      kind: 'docs',
      url: 'https://grafana.com/docs/grafana/latest/',
      sectionHint: {
        vi: 'Đọc phần Exemplars, Correlating Data Sources (Prom → Tempo → Loki) và Alert Routing',
        en: 'Check Exemplars, cross-source linking (Prom → Tempo → Loki), and notification policies',
      },
      whyRead: {
        vi: 'Cách ghép ba nguồn dữ liệu rời rạc thành trải nghiệm điều tra sự cố liền mạch trên một màn hình.',
        en: 'Practical blueprint for turning separate telemetry stores into one fast incident-triage console.',
      },
      estimatedTime: '20 min',
      level: 'reference',
    },
    {
      title: 'Brendan Gregg — The USE Method & Linux Perf',
      authorOrSource: 'brendangregg.com',
      kind: 'blog',
      url: 'https://www.brendangregg.com/linuxperf.html',
      sectionHint: {
        vi: 'Xem bảng checklist 60-Second Linux Performance Analysis',
        en: 'Review the USE method checklist and 60-Second Linux triage sequence',
      },
      whyRead: {
        vi: 'Phương pháp chẩn đoán hạ tầng hệ thống theo trình tự giúp không bỏ sót nút thắt CPU/RAM/I/O/net.',
        en: 'Timeless checklist for isolating host resource saturation systematically during production incidents.',
      },
      estimatedTime: '18 min',
      level: 'deep',
    },
  ],
  resourceIds: ['do-prometheus-docs', 'do-grafana-docs', 'do-otel-docs', 'do-linux-perf'],
};
