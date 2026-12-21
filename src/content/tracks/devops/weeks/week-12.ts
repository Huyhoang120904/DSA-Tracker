import { defineWeek, type LabLesson } from '@/content/schema';

export const week12 = defineWeek<LabLesson>({
  week: 12,
  phase: 4,
  title: {
    vi: 'Observability: Metrics, Logs & Distributed Tracing',
    en: 'Observability: Metrics, Logs & Tracing',
  },
  subtitle: {
    vi: 'Áp dụng 4 Golden Signals/RED/USE, truy vấn PromQL chuẩn, dashboard Grafana gọn sạch, structured JSON logs và distributed tracing với OpenTelemetry.',
    en: 'Instrument the Four Golden Signals, write accurate PromQL, enforce low-cardinality Grafana dashboards, emit correlated JSON logs, and trace requests end-to-end with OpenTelemetry.',
  },
  shortLabel: {
    vi: 'Observability & OTel',
    en: 'Observability & OTel',
  },
  topicKey: 'Observability & SRE',
  lessonTopic: 'Observability & OTel',
  focusPatterns: ['RED / USE & Golden Signals', 'PromQL & Cardinality Hygiene', 'Structured Logging & Correlation IDs', 'OpenTelemetry Tracing'],
  prerequisites: [6, 11],
  mindmap: { cx: 220, y: 856 },
  resourceIds: [
    'do-prometheus-docs',
    'do-grafana-docs',
    'do-otel-docs',
    'do-sre-book',
    'do-linux-perf',
  ],
  capsule: {
    title: {
      vi: 'Runbook: Dọn dẹp Alert Fatigue & Chuẩn hóa Cảnh báo Hành động Được',
      en: 'Runbook: Alert Fatigue Cleanup & Actionable Alert Hygiene',
    },
    category: 'Runbook',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Mọi cảnh báo paging (`severity: page`) phải gắn liền với tác động người dùng (latency/errors/SLO) và một runbook có bước hành động rõ ràng; alert theo CPU/RAM trần thường chỉ là nhiễu.',
        en: 'Every paging alert (`severity: page`) must signal user-visible impact and link an actionable runbook; raw CPU/RAM spikes belong in dashboards or tickets.',
      },
      {
        vi: 'Audit 30 ngày gần nhất: cảnh báo nào kêu > 5 lần/tuần mà kỹ sư bấm tắt ("ack & ignore") phải chuyển xuống ticket, chỉnh ngưỡng, hoặc xóa bỏ ngay.',
        en: 'Audit the trailing 30 days: alerts firing > 5×/week with no human remediation get tuned, demoted to tickets, or deleted outright.',
      },
      {
        vi: 'Gộp thông báo tại Alertmanager (`group_by: [alertname, service]`, `group_wait: 30s`, `repeat_interval: 4h`) và dùng `inhibit_rules` để chặn bão alert phụ thuộc khi cả cụm mất mạng.',
        en: 'Configure Alertmanager grouping (`group_by: [alertname, service]`, `group_wait: 30s`) and `inhibit_rules` so downstream warnings stay quiet during root outages.',
      },
      {
        vi: 'Mỗi sau ca trực on-call, dành 15 phút kiểm tra "alert noisy nhất tuần" để giữ số lần đánh thức đêm < 2 lần/tuần/kỹ sư.',
        en: 'Run a 15-minute post-rotation review targeting the noisiest alert each week to keep overnight pages under two per engineer.',
      },
    ],
    interviewPrompt: {
      vi: 'Đội bạn đang nhận 80 cảnh báo/ngày nên mọi người bỏ qua cả sự cố thật. Bạn áp dụng quy trình nào trong 2 tuần đầu để đưa cảnh báo về mức tin cậy cao?',
      en: 'Your team receives 80 alerts per day and now ignores real outages. What concrete two-week cleanup restores signal quality?',
    },
    resourceIds: ['do-sre-book', 'do-prometheus-docs', 'do-grafana-docs'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 'do-observability-otel',
    mentalModel: {
      vi: 'Ba trụ cột quan sát trả lời ba câu hỏi khác nhau trong lúc sự cố: **Metrics (Prometheus/PromQL)** cho biết *có vấn đề gì đang xảy ra và lớn cỡ nào* (đếm rẻ, lưu dài, alert nhanh); **Logs (Loki/JSON)** cho biết *chi tiết ngữ cảnh lỗi tại 1 dòng code*; **Traces (OpenTelemetry/Tempo)** cho biết *request chậm nằm chính xác ở hop mạng hay truy vấn DB nào*. Đừng dồn mọi dữ liệu vào 1 trụ cột — hãy kết nối chúng qua `trace_id` và `exemplars`.',
      en: 'The three observability pillars answer distinct outage questions: **Metrics (Prometheus/PromQL)** tell you *what is broken and how bad* (cheap, aggregated, alertable); **Logs (Loki/JSON)** reveal *rich event context*; **Traces (OpenTelemetry/Tempo)** pinpoint *which exact hop or SQL query stalled*. Connect all three via shared `trace_id` and exemplars instead of cramming unbounded IDs into metrics.',
    },
    analogy: {
      vi: 'Ví dụ như theo dõi sức khỏe tại bệnh viện: Metrics là bảng nhịp tim/huyết áp phát còi khi vượt ngưỡng, Logs là tờ bệnh án ghi chi tiết diễn biến từng phút, còn Distributed Trace là phim chụp X-quang xuyên suốt từ tim đến mạch máu để chỉ đúng chỗ nghẽn.',
      en: 'Picture hospital diagnostics: metrics are the bedside heart-rate monitor triggering alarms, structured logs are the timestamped nursing chart with full context, and distributed traces are the angiogram pinpointing the exact blocked vessel.',
    },
    diagramCaption: {
      vi: 'Ứng dụng gắn OpenTelemetry SDK xuất OTLP qua OTel Collector (batch/scrub/sample), phân luồng về Prometheus (metrics), Loki (JSON logs kèm `trace_id`) và Tempo (traces) để Grafana hiển thị đồng bộ.',
      en: 'Instrumented apps ship OTLP telemetry into an OpenTelemetry Collector (batching, redaction, sampling), fanning out to Prometheus (metrics), Loki (JSON logs with `trace_id`), and Tempo (traces) unified inside Grafana.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Cần theo dõi tổng quan sức khỏe API hướng người dùng',
          en: 'Monitoring overall health of user-facing request/RPC services',
        },
        pattern: 'RED & Four Golden Signals',
        complexity: 'Rate · Errors · Duration · Sat',
        why: {
          vi: 'Tập trung thẳng vào triệu chứng người dùng cảm nhận thay vì chìm trong hàng trăm metric máy chủ.',
          en: 'Targets user-perceived symptoms directly instead of drowning in low-level host counters.',
        },
      },
      {
        signal: {
          vi: 'Cần đánh giá độ nghẽn CPU, RAM, Disk I/O, connection pool',
          en: 'Diagnosing host, DB, or queue resource bottlenecks',
        },
        pattern: 'USE Method (Brendan Gregg)',
        complexity: 'Utilization · Saturation · Errors',
        why: {
          vi: 'Nhanh chóng tách bạch tài nguyên đang bận tối đa, hàng đợi đang ùn ứ hay lỗi phần cứng/quota.',
          en: 'Quickly separates busy resources, queued saturation, and hardware or quota errors.',
        },
      },
      {
        signal: {
          vi: 'Prometheus ăn RAM bất thường hoặc truy vấn Grafana timeout',
          en: 'Prometheus RAM spikes or Grafana queries stall and OOM',
        },
        pattern: 'Cardinality Hygiene + Recording Rules',
        complexity: 'Finite labels · precompute',
        why: {
          vi: 'Loại bỏ label vô hạn (`user_id`, `request_id`) và tính sẵn ratio nặng để TSDB sống khỏe.',
          en: 'Strips unbounded labels (`user_id`, `request_id`) and precomputes heavy ratios to protect TSDB memory.',
        },
      },
      {
        signal: {
          vi: 'Một request đi qua 5 microservices bị tăng p99 từ 80 ms lên 1.4 s',
          en: 'End-to-end p99 jumps from 80 ms to 1.4 s across five services',
        },
        pattern: 'W3C `traceparent` + OTel Spans + Log Correlation',
        complexity: 'Tail-based sampling',
        why: {
          vi: 'Nhảy thẳng từ điểm đỉnh p99 trên Grafana sang trace waterfall và log lỗi tương ứng trong 1 cú click.',
          en: 'Jump straight from a Grafana p99 spike into the exact trace waterfall and correlated error logs.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Các Mẫu PromQL & OTel Collector Cốt lõi',
        en: 'Core PromQL & OpenTelemetry Pipeline Patterns',
      },
      code: `# === GOLDEN SIGNALS PROMQL (5m window) ===
# Traffic (RPS)
sum(rate(http_server_requests_total[5m]))

# Error Ratio (5xx / total)
sum(rate(http_server_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_server_requests_total[5m]))

# Latency p99 (ALWAYS sum by (le) before histogram_quantile!)
histogram_quantile(
  0.99,
  sum by (le, route) (rate(http_server_request_duration_seconds_bucket[5m]))
)

# === LOG CORRELATION FORMAT (JSON to stdout) ===
# {"ts":"2027-09-14T10:02:11Z","level":"error","service":"checkout",
#  "trace_id":"4bf92f3577b34da6a3ce929d0e0e4736","span_id":"00f067aa0ba902b7",
#  "msg":"db query timeout","duration_ms":3012,"route":"/v1/orders"}

# === CARDINALITY RULE ===
# OK in metric labels : method, route_template (/orders/:id), status_class (2xx/5xx), env
# NEVER in labels     : user_id, email, raw_url (/orders/98234), request_id, pod_ip`,
    },
    dryRun: {
      input: 'Incident: "Checkout p99 jumps from 120 ms to 2.8 s while CPU stays at 35%"',
      steps: [
        {
          vi: 'Mở dashboard RED: thấy traffic bình thường, error rate nhích lên 4% (`504`), còn p99 vọt lên `2.8s` nhưng p50 vẫn ở `90 ms`.',
          en: 'Check the RED dashboard: flat RPS, error rate ticking to 4% (`504`), p99 at `2.8s` while p50 sits calmly at `90 ms`.',
        },
        {
          vi: 'Lọc `histogram_quantile(0.99, sum by (le, route) ...)` tách ra chỉ route `POST /v1/checkout` bị chậm.',
          en: 'Break p99 out by route template (`sum by (le, route)`), isolating the regression solely to `POST /v1/checkout`.',
        },
        {
          vi: 'Bấm exemplar từ Grafana sang Tempo trace: span `db.query SELECT FOR UPDATE` chiếm `2.65 s` do chờ khóa hàng khi flash sale.',
          en: 'Click an exemplar straight into Tempo traces: the `db.query SELECT FOR UPDATE` span absorbs `2.65 s` waiting on row locks.',
        },
        {
          vi: 'Soi log Loki lọc đúng `trace_id` để lấy payload order không chứa PII và xác nhận connection pool đạt saturation 100% (USE).',
          en: 'Pivot to Loki filtered by that exact `trace_id` to grab non-PII diagnostic context and confirm DB pool saturation at 100% (USE).',
        },
      ],
      output: 'Root cause isolated in < 3 minutes: row-lock contention saturating checkout DB pool',
    },
    pitfalls: [
      {
        vi: 'Lấy trung bình của các p99 (`avg(http_p99)`) thay vì cộng dồn bucket histogram rồi mới tính `histogram_quantile` — sai lệch hoàn toàn về toán học.',
        en: 'Averaging pre-computed p99 values (`avg(http_p99)`) instead of aggregating raw histogram buckets yields mathematically meaningless latency numbers.',
      },
      {
        vi: 'Gắn `user_id`, `order_id` hoặc raw URL path (`/users/12345`) vào metric label gây bùng nổ time series (cardinality explosion) làm OOM Prometheus.',
        en: 'Attaching `user_id`, `order_id`, or raw URL paths (`/users/12345`) to Prometheus labels explodes series count and OOM-kills TSDB.',
      },
      {
        vi: 'Ghi log dạng text tự do nhiều dòng hoặc lộ mật khẩu/Authorization header/PII vào stdout.',
        en: 'Writing unstructured multi-line logs or dumping secrets/Authorization headers/PII to stdout breaks parsing and leaks sensitive data.',
      },
      {
        vi: 'Bật sampling trace 100% ở hệ thống 50,000 RPS mà không qua OTel Collector tail-sampling khiến chi phí lưu trữ vượt cả chi phí app.',
        en: 'Sampling 100% of traces at high RPS without Collector head/tail sampling lets observability storage bills eclipse application compute.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w12-signals',
        title: {
          vi: 'Bốn Tín hiệu Vàng, RED & USE: Dùng cái nào ở đâu?',
          en: 'Four Golden Signals, RED & USE: Where Each Applies',
        },
        explanation: {
          vi: 'Google SRE đưa ra 4 Golden Signals (Latency, Traffic, Errors, Saturation) cho dịch vụ người dùng. RED (Rate, Errors, Duration) tinh gọn hóa chúng cho tầng API/microservice, còn USE (Utilization, Saturation, Errors) chuyên trị tầng tài nguyên phần cứng và middleware (CPU, RAM, disk, queue, DB pool).',
          en: 'Google SRE defines the Four Golden Signals (Latency, Traffic, Errors, Saturation) for user-facing systems. RED (Rate, Errors, Duration) tailors them to request-driven services, while USE (Utilization, Saturation, Errors) diagnoses physical and middleware resources like CPUs, disks, and connection pools.',
        },
        bullets: [
          {
            vi: 'Đặt **RED** ở đầu mỗi dashboard dịch vụ và dùng **USE** khi muốn đào sâu *tại sao* dịch vụ chậm.',
            en: 'Lead every service dashboard with **RED**, then pivot to **USE** rows to uncover *why* duration spiked.',
          },
          {
            vi: 'Với latency, luôn phân biệt độ trễ của request thành công và request lỗi (10 ms fail nhanh sẽ kéo tụt trung bình giả tạo).',
            en: 'Split latency histograms for successful versus error responses so fast 10 ms failures never artificially improve averages.',
          },
          {
            vi: 'Saturation là chỉ số báo động sớm nhất: CPU 95% còn chạy được, nhưng queue depth tăng thẳng đứng nghĩa là sắp timeout hàng loạt.',
            en: 'Saturation warns earliest: CPU at 95% may cope, whereas unbounded queue depth signals imminent cascading timeouts.',
          },
        ],
        keyInsight: {
          vi: 'Một dashboard tốt phải giúp kỹ sư on-call trả lời "hệ thống đang bị đau ở đâu?" trong đúng 10 giây đầu tiên.',
          en: 'A sharp dashboard lets an on-call engineer locate customer pain within the first ten seconds.',
        },
      },
      {
        id: 'do-w12-promql',
        title: {
          vi: 'Prometheus, Histogram Buckets & Quản trị Cardinality',
          en: 'Prometheus Metrics, Histograms & Cardinality Hygiene',
        },
        explanation: {
          vi: 'Mỗi tổ hợp duy nhất của metric name + bộ label tạo thành một **time series** riêng biệt trong bộ nhớ TSDB. Ví dụ 10 route × 5 status × 12 bucket = 600 series (an toàn), nhưng nhân thêm `user_id` với 100,000 khách hàng thành 60 triệu series sẽ đánh sập Prometheus ngay lập tức.',
          en: 'Every unique combination of metric name and label set spawns an independent in-memory **time series**. Ten routes × 5 statuses × 12 buckets yields 600 healthy series; adding `user_id` across 100,000 users explodes that to 60 million and crashes Prometheus.',
        },
        bullets: [
          {
            vi: 'Dùng `rate()` cho Counter (giá trị chỉ tăng) và `avg_over_time()`/`max_over_time()` cho Gauge (giá trị tăng giảm như RAM, queue).',
            en: 'Use `rate()` exclusively on monotonically increasing Counters and gauge aggregations for oscillating values like RAM or queue depth.',
          },
          {
            vi: 'Cửa sổ `[5m]` cho `rate()` nên >= 4× `scrape_interval` để tránh mất mẫu khi 1 scrape fail.',
            en: 'Keep `rate()` lookback windows at least 4× `scrape_interval` so a single dropped scrape never causes gaps.',
          },
          {
            vi: 'Dùng `topk(10, count by (__name__) ({__name__=~".+"}))` để nhanh chóng phát hiện metric có cardinality bùng nổ.',
            en: 'Inspect `topk(10, count by (__name__) ({__name__=~".+"}))` immediately when TSDB memory climbs.',
          },
        ],
        keyInsight: {
          vi: 'Tập giá trị càng hữu hạn thì thuộc về Prometheus label; giá trị định danh vô hạn luôn thuộc về structured logs và trace attributes.',
          en: 'Bounded low-cardinality dimensions belong in Prometheus labels; unbounded identifiers belong in structured logs and trace attributes.',
        },
      },
      {
        id: 'do-w12-logs',
        title: {
          vi: 'Structured JSON Logging & Tương quan với Loki',
          en: 'Structured JSON Logging & Correlation IDs in Loki',
        },
        explanation: {
          vi: 'Trong môi trường container động, ứng dụng ghi log JSON 1 dòng ra `stdout`/`stderr` để collector (Promtail/Fluent Bit/OTel) thu thập thay vì tự ghi file trên ổ đĩa local. Loki chỉ đánh index trên các label ít giá trị (`env`, `service`, `namespace`) và lọc full-text nhanh khi truy vấn.',
          en: 'In ephemeral container fleets, apps write single-line JSON logs to `stdout`/`stderr` for agents to ship off-host. Loki intentionally indexes only low-cardinality stream labels (`env`, `service`, `namespace`) and streams content filters on demand.',
        },
        bullets: [
          {
            vi: 'Mọi log nên chứa: `ts` (ISO-8601 UTC), `level`, `service`, `trace_id`, `span_id`, `route`, `status`, `duration_ms`, `msg`.',
            en: 'Standardize log fields: UTC ISO-8601 `ts`, `level`, `service`, `trace_id`, `span_id`, `route`, `status`, `duration_ms`, and `msg`.',
          },
          {
            vi: 'Cấm đưa `trace_id` hay `user_id` làm **stream label** của Loki — hãy để chúng bên trong JSON body rồi lọc bằng LogQL `| json | trace_id="..."`.',
            en: 'Never promote `trace_id` or `user_id` into Loki stream labels; keep them in the JSON body and filter via `| json | trace_id="..."`.',
          },
          {
            vi: 'Chặn log debug ồn ào ở production và dùng processor scrub tự động mật khẩu, cookie, token JWT, số thẻ trước khi gửi đi.',
            en: 'Silence verbose `debug` logs in production and redact passwords, cookies, bearer tokens, and PII in the collector pipeline.',
          },
        ],
        keyInsight: {
          vi: 'Một log line tốt là một sự kiện có cấu trúc trả lời được câu hỏi máy đọc được mà không cần regex mong manh.',
          en: 'Good logs are machine-readable structured events you filter cleanly without brittle regex gymnastics.',
        },
      },
      {
        id: 'do-w12-otel',
        title: {
          vi: 'OpenTelemetry Collector & Chiến lược Sampling',
          en: 'OpenTelemetry Collector & Tracing Sampling Strategy',
        },
        explanation: {
          vi: 'OpenTelemetry (OTel) giúp tách ứng dụng khỏi vendor giám sát cụ thể: app chỉ nói chuẩn OTLP tới OTel Collector, còn Collector đảm nhiệm batch, retry, xóa PII, lấy mẫu (sampling) và xuất song song về backend bạn chọn.',
          en: 'OpenTelemetry decouples application code from observability vendors: services emit vendor-neutral OTLP to an OTel Collector, which handles batching, retries, PII redaction, sampling, and fan-out exports.',
        },
        bullets: [
          {
            vi: 'Lan truyền W3C header `traceparent` xuyên suốt HTTP, gRPC và message queue để không đứt mạch trace.',
            en: 'Propagate W3C `traceparent` headers across HTTP, gRPC, and async queues so distributed traces stay connected.',
          },
          {
            vi: 'Kết hợp **head sampling** rẻ (vd giữ 5–10% request khỏe mạnh) hoặc **tail sampling** ở Collector (giữ 100% lỗi `5xx` và request > 1s).',
            en: 'Apply low head sampling (5–10%) or Collector **tail sampling** keeping 100% of `5xx` errors and slow requests above 1s.',
          },
          {
            vi: 'Bật `exemplars` trên histogram Prometheus để tạo liên kết bấm trực tiếp từ biểu đồ latency sang trace chi tiết trên Grafana.',
            en: 'Attach Prometheus histogram exemplars so engineers click straight from latency spikes into offending traces in Grafana.',
          },
        ],
        keyInsight: {
          vi: 'Gắn OTel SDK vào service một lần, bạn đổi backend (Jaeger → Tempo → SaaS) chỉ bằng 5 dòng YAML trên Collector mà không sửa code app.',
          en: 'Instrument once with OTel and swap backends (Jaeger → Tempo → SaaS) by editing Collector YAML instead of application code.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w12-q1',
        quote: {
          vi: 'Bốn tín hiệu vàng của giám sát là Latency, Traffic, Errors và Saturation — nếu bạn chỉ có thể đo bốn thứ cho dịch vụ người dùng, hãy chọn đúng bốn thứ này.',
          en: 'The four golden signals of monitoring are latency, traffic, errors, and saturation — measure them first for any user-facing system.',
        },
        takeaway: {
          vi: 'Từ Google SRE Book: giữ dashboard khởi đầu tối giản xoay quanh 4 tín hiệu vàng thay vì theo dõi hàng trăm metric nội bộ.',
          en: 'From the Google SRE Book: anchor dashboards and paging around the four golden signals before adding deeper diagnostics.',
        },
        sourceName: 'Google SRE Book',
        articleTitle: 'Monitoring Distributed Systems',
        url: 'https://sre.google/sre-book/monitoring-distributed-systems/',
        resourceId: 'do-sre-book',
      },
      {
        id: 'do-w12-q2',
        quote: {
          vi: 'Thu thập dữ liệu qua OpenTelemetry Collector giúp tách bạch code ứng dụng khỏi hạ tầng lưu trữ và kiểm soát chi phí telemetry ở một nơi tập trung.',
          en: 'Routing telemetry through an OpenTelemetry Collector decouples app instrumentation from backend vendors and centralizes batching, redaction, and sampling.',
        },
        takeaway: {
          vi: 'Chuẩn hóa OTLP ngay từ service đầu tiên giúp dễ dàng tương quan metrics, logs và traces mà không bị khóa vendor.',
          en: 'From OpenTelemetry Docs: adopt OTLP once and correlate metrics, logs, and traces without vendor lock-in.',
        },
        sourceName: 'OpenTelemetry',
        articleTitle: 'OpenTelemetry Collector Overview',
        url: 'https://opentelemetry.io/docs/',
        resourceId: 'do-otel-docs',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w12-mq1',
        question: {
          vi: 'Vì sao truy vấn `avg(http_request_duration_p99)` trên 10 pod lại cho kết quả sai lệch so với `histogram_quantile(0.99, sum by (le) (rate(..._bucket[5m])))`?',
          en: 'Why is `avg(http_request_duration_p99)` across 10 pods mathematically wrong compared to aggregating histogram buckets first?',
        },
        answer: {
          vi: 'Percentile không có tính cộng/trung bình: nếu 1 pod phục vụ 90% traffic bị chậm 2s còn 9 pod rảnh nhanh 20ms, trung bình p99 sẽ đánh giá thấp nghiêm trọng độ trễ thực tế của người dùng.',
          en: 'Percentiles do not average cleanly: if one busy pod carries 90% of traffic at 2s while nine quiet pods return 20ms, averaging pod p99s badly understates user pain.',
        },
      },
      {
        id: 'do-w12-mq2',
        question: {
          vi: 'Bạn muốn tra cứu lỗi theo `request_id` và `user_id`. Nên đặt chúng làm label trong Prometheus hay trường JSON trong Loki / span attribute trong Tempo?',
          en: 'You need to look up errors by `request_id` and `user_id`. Should they be Prometheus metric labels or fields in Loki JSON logs and OTel traces?',
        },
        answer: {
          vi: 'Bắt buộc để trong JSON body của Loki và span attribute của OTel trace — đặt chúng vào Prometheus label sẽ gây bùng nổ cardinality và làm sập RAM TSDB.',
          en: 'Keep them inside Loki JSON payloads and OTel trace attributes — putting unbounded IDs into Prometheus labels triggers cardinality explosions and OOMs.',
        },
      },
      {
        id: 'do-w12-mq3',
        question: {
          vi: 'Khi có bão traffic làm lỗi tăng đột ngột, vì sao tail-based sampling ở OTel Collector hữu ích hơn head-based 1% ngẫu nhiên?',
          en: 'Why does Collector tail-based sampling outperform 1% random head sampling during an outage?',
        },
        answer: {
          vi: 'Head sampling 1% bỏ sót tới 99% request lỗi hiếm; tail sampling đợi trace kết thúc rồi giữ lại 100% span có lỗi `5xx` hoặc latency cao trong khi vẫn drop phần lớn request khỏe mạnh.',
          en: 'Random 1% head sampling discards 99% of rare failures; tail sampling inspects completed traces and keeps 100% of errors and slow outliers while dropping noisy healthy traffic.',
        },
      },
    ],
    resourceIds: [
      'do-prometheus-docs',
      'do-grafana-docs',
      'do-otel-docs',
      'do-sre-book',
      'do-linux-perf',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w12-golden-signals-red-use',
      day: 0,
      title: 'Drill: Map Golden Signals, RED & USE for an E-Commerce Stack',
      difficulty: 'Easy',
      pattern: 'RED / USE & Golden Signals',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://sre.google/sre-book/monitoring-distributed-systems/',
      referenceSource: 'Google SRE Book',
      objective: {
        vi: 'Phân loại rõ chỉ số nào thuộc RED (dịch vụ API), chỉ số nào thuộc USE (node/DB/queue), và phân tách cảnh báo paging với biểu đồ chẩn đoán.',
        en: 'Classify concrete SLIs and resource telemetry into RED (service tier) vs USE (infrastructure tier), separating paging symptoms from diagnostic causes.',
      },
      environment: 'Markdown / YAML spec · Prometheus naming conventions',
      prerequisites: [
        { vi: 'Nắm định nghĩa 4 Golden Signals từ chương Monitoring của Google SRE Book.', en: 'Read the Four Golden Signals summary in the Google SRE Book.' },
        { vi: 'Hiểu quy tắc đặt tên metric chuẩn Prometheus (`_total`, `_seconds`, `_bytes`).', en: 'Know Prometheus unit suffix conventions (`_total`, `_seconds`, `_bytes`).' },
      ],
      steps: [
        { vi: 'Liệt kê 3 metric RED cho `checkout-api` (rate, error ratio tách `5xx`, latency histogram p50/p95/p99).', en: 'Define three RED metrics for `checkout-api` (request rate, `5xx` error ratio, latency histogram p50/p95/p99).' },
        { vi: 'Liệt kê bộ metric USE cho Postgres DB và worker queue (CPU utilization, connection pool saturation, disk queue depth, lỗi lock/timeout).', en: 'Define USE metrics for Postgres and background worker queues (CPU utilization, connection pool saturation, queue depth, errors).' },
        { vi: 'Gắn nhãn hành động: symptom-based (`severity: page` chỉ cho lỗi ảnh hưởng user) vs cause-based (`severity: ticket`/dashboard).', en: 'Tag each rule as symptom-based (`severity: page` strictly for user impact) or cause-based (`severity: ticket`/dashboard).' },
      ],
      configSkeleton: {
        filename: 'observability/signal-matrix.yaml',
        language: 'yaml',
        code: `service: checkout-api
red_signals:
  rate: "sum(rate(http_server_requests_total{service='checkout'}[5m]))"
  errors: "sum(rate(http_server_requests_total{service='checkout',status=~'5..'}[5m])) / sum(rate(http_server_requests_total{service='checkout'}[5m]))"
  duration_p99: "histogram_quantile(0.99, sum by (le) (rate(http_server_request_duration_seconds_bucket{service='checkout'}[5m])))"
use_signals:
  postgres_pool_saturation: "db_pool_in_use / db_pool_max"
  queue_backlog: "sqs_approximate_number_of_messages_visible{queue='orders'}"
  node_cpu_util: "1 - avg by (instance) (rate(node_cpu_seconds_total{mode='idle'}[5m]))"
alert_routing:
  page: ["errors > 1% for 5m", "duration_p99 > 0.8s for 5m"]
  ticket: ["postgres_pool_saturation > 0.80 for 15m", "queue_backlog > 5000 for 30m"]`,
      },
      verificationChecks: [
        {
          command: 'grep -E "_total|_seconds|db_pool_in_use" observability/signal-matrix.yaml',
          expected: { vi: 'Mọi metric counter/duration đều tuân theo hậu tố đơn vị chuẩn Prometheus.', en: 'Counters and durations follow standard Prometheus unit suffixes.' },
        },
        {
          command: 'grep -A2 "page:" observability/signal-matrix.yaml',
          expected: { vi: 'Kênh `page:` chỉ chứa symptom hướng người dùng, không chứa CPU/RAM thô.', en: 'The `page:` tier contains strictly user-facing symptoms, zero raw CPU alerts.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Có nên coi mã HTTP `400`/`404` là lỗi trong `error_ratio` của service?', en: 'Should HTTP `400`/`404` responses count as server errors in RED error ratios?' },
          answer: { vi: 'Không — lỗi `4xx` thường do dữ liệu đầu vào của client; chỉ tính `5xx` (và timeout) vào server availability, dù vẫn nên theo dõi `401/403/429` trên panel riêng để bắt tấn công hay cấu hình sai.', en: 'No — `4xx` usually indicates caller mistakes; count `5xx` and timeouts toward service error ratios while charting `401/403/429` separately for abuse or misconfig signals.' },
        },
        {
          question: { vi: 'Tại sao queue depth tăng lại là Saturation chứ không phải Errors?', en: 'Why is rising queue depth categorized as Saturation rather than Errors?' },
          answer: { vi: 'Hệ thống vẫn đang xử lý thành công từng item nhưng năng lực tiêu thụ không đuổi kịp tốc độ vào — đây là chỉ báo sớm nhất trước khi người dùng gặp timeout.', en: 'Items are still succeeding, yet work arrives faster than workers drain it — making saturation the earliest warning before user-facing timeouts.' },
        },
      ],
      tools: ['do-tool-otel-prom', 'do-tool-sre-slo'],
      hint: {
        vi: 'Kiểm tra mỗi alert trong nhóm `page`: nếu tỉnh dậy lúc 3 giờ sáng, người dùng có thực sự đang chịu ảnh hưởng không?',
        en: 'Test every `page` alert at 3 AM: is a real user actively hurt right now, or can this wait until morning?' ,
      },
      edgeCases: [
        { vi: 'Lưu lượng quá thấp ban đêm (2 req/phút) khiến 1 lỗi lẻ biến error ratio thành 50% và page giả.', en: 'Low overnight traffic (2 rpm) turns a single blip into a 50% error ratio unless paired with a minimum request floor.' },
        { vi: 'Không có saturation metric cho disk inode hoặc file descriptors dẫn đến crash đột ngột dù disk còn 40%.', en: 'Omitting inode and file-descriptor saturation hides impending outages even when disk block usage looks healthy.' },
        { vi: 'Metric dùng đơn vị milliseconds thay vì seconds gây lệch chuẩn với thư viện OTel/Prometheus mặc định.', en: 'Mixing milliseconds with standard Prometheus `_seconds` histograms breaks shared dashboards and queries.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w12-prometheus-promql',
      day: 1,
      title: 'Lab: Configure Prometheus Scraping, Recording Rules & PromQL',
      difficulty: 'Medium',
      pattern: 'PromQL & Cardinality Hygiene',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://prometheus.io/docs/introduction/overview/',
      referenceSource: 'Prometheus Docs',
      objective: {
        vi: 'Viết cấu hình `prometheus.yml`, `metric_relabel_configs` loại bỏ label nhạy cảm, recording rules tính sẵn tỷ lệ lỗi và kiểm định bằng `promtool`.',
        en: 'Author `prometheus.yml` with scrape relabeling to drop risky labels, precompute error ratios with recording rules, and verify everything via `promtool`.',
      },
      environment: 'Prometheus 2.54+ · promtool CLI · Docker',
      prerequisites: [
        { vi: 'Hiểu pull model scraping và endpoint `/metrics` dạng text exposition.', en: 'Understand Prometheus pull scraping and the `/metrics` exposition format.' },
        { vi: 'Biết dùng `rate()`, `sum by (...)` và `histogram_quantile()`.', en: 'Basic familiarity with `rate()`, `sum by (...)`, and `histogram_quantile()`.' },
      ],
      steps: [
        { vi: 'Cấu hình `scrape_interval: 15s`, `evaluation_interval: 15s` và thêm `rule_files: ["rules/recording.yml"]`.', en: 'Set `scrape_interval: 15s`, `evaluation_interval: 15s`, and reference `rule_files: ["rules/recording.yml"]`.' },
        { vi: 'Dùng `metric_relabel_configs` với `action: labeldrop` để chặn label nguy cơ cao (`user_id|request_id`) ngay lúc ingest.', en: 'Use `metric_relabel_configs` with `action: labeldrop` to drop unbounded labels (`user_id|request_id`) at scrape time.' },
        { vi: 'Tạo recording rules chuẩn tên `level:metric:operations` (`job:http_requests:rate5m`, `job:http_error_ratio:rate5m`).', en: 'Add recording rules following `level:metric:operations` naming (`job:http_requests:rate5m`, `job:http_error_ratio:rate5m`).' },
        { vi: 'Kiểm định cả file config lẫn rule file bằng `promtool check config` và `promtool check rules`.', en: 'Validate both config and rule YAML using `promtool check config` and `promtool check rules`.' },
      ],
      configSkeleton: {
        filename: 'observability/prometheus/prometheus.yml',
        language: 'yaml',
        code: `global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "rules/recording.yml"

scrape_configs:
  - job_name: "checkout-api"
    metrics_path: /metrics
    static_configs:
      - targets: ["checkout-api:8080"]
    metric_relabel_configs:
      - action: labeldrop
        regex: "(user_id|request_id|session_id)"
      - source_labels: [__name__]
        regex: "go_memstats_gc_.*"
        action: drop`,
      },
      verificationChecks: [
        {
          command: 'promtool check config observability/prometheus/prometheus.yml',
          expected: { vi: 'Xuất `SUCCESS: ... found` không có lỗi YAML hay regex.', en: 'Outputs `SUCCESS: ... found` with valid scrape and relabel config.' },
        },
        {
          command: 'promtool check rules observability/prometheus/rules/recording.yml',
          expected: { vi: 'Xuất `SUCCESS: <N> rules found` và không trùng tên metric.', en: 'Outputs `SUCCESS: <N> rules found` with valid PromQL expressions.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Sự khác nhau giữa `relabel_configs` và `metric_relabel_configs` là gì?', en: 'What is the difference between `relabel_configs` and `metric_relabel_configs`?' },
          answer: { vi: '`relabel_configs` chạy trước khi scrape (chọn target, thêm nhãn cluster/env từ K8s SD), còn `metric_relabel_configs` chạy sau khi scrape để lọc hoặc xóa label trên từng sample trước khi ghi vào TSDB.', en: '`relabel_configs` transforms target metadata before scraping, while `metric_relabel_configs` drops or rewrites scraped metrics and labels just before TSDB ingestion.' },
        },
        {
          question: { vi: 'Dùng `increase()` khác gì `rate()`?', en: 'When should you pick `increase()` over `rate()`?' },
          answer: { vi: '`rate()` trả tốc độ trên mỗi giây (thích hợp vẽ RPS và alert tỷ lệ), còn `increase()` trả tổng số tăng ước tính trong cả cửa sổ (tiện đếm số lần restart hoặc deploy trong 1 giờ).', en: '`rate()` returns per-second speed (best for RPS charts and error ratios), whereas `increase()` returns extrapolated total increments over the window (great for restart/deploy counts).' },
        },
      ],
      tools: ['do-tool-otel-prom'],
      hint: {
        vi: 'Kiểm tra `labeldrop` không vô tình làm trùng 2 series giống hệt nhau gây cộng đè metric (cần `sum` hoặc sửa ngay ở app).',
        en: 'Remember `labeldrop` is an emergency brake — fix unbounded labels at the app SDK so dropped labels do not collide identical series.',
      },
      edgeCases: [
        { vi: 'Dùng `irate()` trên biểu đồ dài 6 giờ làm nhiễu cực mạnh do chỉ lấy 2 mẫu cuối.', en: 'Using `irate()` over long 6-hour graphs hides spikes between scrape points by looking only at the last two samples.' },
        { vi: 'Quên `sum by (le)` trước `histogram_quantile()` khiến Prometheus trả một đường riêng cho từng pod.', en: 'Omitting `sum by (le)` inside `histogram_quantile()` outputs fragmented per-pod percentiles instead of a service-wide curve.' },
        { vi: 'Chia cho 0 trong `error_ratio` trả `NaN` — bọc mẫu số bằng `clamp_min(..., 1e-9)` hoặc giữ tỷ lệ an toàn.', en: 'Zero-traffic windows produce `NaN` in error ratios unless handled with `or vector(0)` or minimum request floors.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w12-grafana-cardinality',
      day: 2,
      title: 'Lab: Build a Low-Cardinality Grafana RED Dashboard JSON',
      difficulty: 'Medium',
      pattern: 'PromQL & Cardinality Hygiene',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://grafana.com/docs/grafana/latest/',
      referenceSource: 'Grafana Docs',
      objective: {
        vi: 'Thiết kế dashboard Grafana dạng code (provisioning YAML + JSON model) gồm 4 panel RED + saturation, dùng biến `$service` thay vì copy-paste thủ công.',
        en: 'Provision a reusable Grafana RED + saturation dashboard as code with a `$service` variable and bounded PromQL queries.',
      },
      environment: 'Grafana 11+ · Prometheus datasource · jq',
      prerequisites: [
        { vi: 'Có thể chạy truy vấn PromQL RED và USE từ bài trước.', en: 'Comfortable writing RED and USE PromQL queries from the previous lab.' },
        { vi: 'Hiểu lợi ích của GitOps dashboard-as-code so với chỉnh tay trên UI.', en: 'Understand why versioned dashboard provisioning beats ad-hoc UI edits.' },
      ],
      steps: [
        { vi: 'Tạo biến template `$service` lấy danh sách từ `label_values(http_server_requests_total, service)` để 1 dashboard dùng chung mọi microservice.', en: 'Define a `$service` template variable from `label_values(http_server_requests_total, service)` so one dashboard serves every service.' },
        { vi: 'Bố trí hàng 1 (tổng quan): RPS, Error Ratio (%), p50/p95/p99 latency, và Active Pods/DB Pool saturation.', en: 'Arrange row 1 around four core panels: RPS, Error Ratio (%), p50/p95/p99 latency, and active pod/DB pool saturation.' },
        { vi: 'Đặt ngưỡng màu (green/yellow/red) khớp SLO, tắt `legend` dài và dùng `$__rate_interval` thay vì hardcode `[5m]` khi zoom xa.', en: 'Use `$__rate_interval` so zoomed-out graphs avoid gaps, align color thresholds with SLOs, and keep legends compact.' },
        { vi: 'Khai báo provisioning YAML mount vào `/etc/grafana/provisioning/dashboards/` và kiểm tra JSON bằng `jq`.', en: 'Wire Grafana provisioning YAML pointing at the versioned JSON folder and verify validity with `jq`.' },
      ],
      configSkeleton: {
        filename: 'observability/grafana/provisioning/dashboards/red.yml',
        language: 'yaml',
        code: `apiVersion: 1

providers:
  - name: "platform-red"
    orgId: 1
    folder: "Platform"
    type: file
    disableDeletion: true
    updateIntervalSeconds: 30
    allowUiUpdates: false
    options:
      path: /var/lib/grafana/dashboards
      foldersFromFilesStructure: false`,
      },
      verificationChecks: [
        {
          command: 'jq -e \'.panels | length >= 4\' observability/grafana/dashboards/service-red.json',
          expected: { vi: 'JSON hợp lệ và có tối thiểu 4 panel RED + saturation.', en: 'Valid dashboard JSON containing at least four RED + saturation panels.' },
        },
        {
          command: 'grep -q "allowUiUpdates: false" observability/grafana/provisioning/dashboards/red.yml',
          expected: { vi: 'Khóa sửa trực tiếp trên UI để đảm bảo Git luôn là nguồn sự thật.', en: 'Confirms Git stays the source of truth by locking direct UI drift.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao khi zoom Grafana ra 7 ngày, biểu đồ `rate(...[15s])` lại trống rỗng hoặc đứt nét?', en: 'Why do `rate(...[15s])` panels turn blank or noisy when zooming out to 7 days?' },
          answer: { vi: 'Bước lấy mẫu của Grafana vượt quá 15s nên khoảng thời gian chỉ chứa 0–1 điểm dữ liệu. Luôn dùng biến động `$__rate_interval` do Grafana tự tính.', en: 'Grafana’s step interval widens beyond 15s, leaving zero or one sample per bucket. Use `$__rate_interval` so Grafana auto-sizes the lookback safely.' },
        },
        {
          question: { vi: 'Vì sao không nên nhồi 40 panel vào 1 dashboard duy nhất?', en: 'Why avoid stuffing 40 panels onto a single dashboard?' },
          answer: { vi: 'Mỗi lần mở dashboard sẽ bắn 40 truy vấn nặng đồng thời lên Prometheus (gây chậm lúc sự cố) và làm rối mắt kỹ sư đang trực.', en: 'Loading 40 panels simultaneously hammers Prometheus during incidents and slows human visual triage.' },
        },
      ],
      tools: ['do-tool-otel-prom'],
      hint: {
        vi: 'Thêm `annotation` lấy từ sự kiện deploy (CI tag) lên biểu đồ latency/error để nhìn phát biết ngay lỗi có khớp giờ release không.',
        en: 'Overlay CI deployment annotations on latency and error graphs to spot release-correlated regressions instantly.',
      },
      edgeCases: [
        { vi: 'Để `allowUiUpdates: true` làm bản sửa tay trên giao diện biến mất sau lần restart pod Grafana kế tiếp.', en: 'Leaving `allowUiUpdates: true` causes UI tweaks to vanish silently after the next container restart.' },
        { vi: 'Biến template kiểu regex `.*` chọn tất cả 200 service cùng lúc có thể gây quá tải Prometheus.', en: 'Multi-select `All` variables matching hundreds of services can issue expensive queries that spike Prometheus memory.' },
        { vi: 'Quên đặt timezone `utc` đồng nhất giữa Grafana, log Loki và báo cáo sự cố gây lệch giờ khi debug.', en: 'Mixing local browser timezones with UTC logs creates off-by-hours confusion during outage timelines.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w12-structured-logs-loki',
      day: 3,
      title: 'Lab: Emit Structured JSON Logs with Trace Correlation & Loki Filters',
      difficulty: 'Medium',
      pattern: 'Structured Logging & Correlation IDs',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://grafana.com/docs/grafana/latest/',
      referenceSource: 'Grafana Docs',
      objective: {
        vi: 'Viết helper structured JSON logger bằng Python xuất `stdout` kèm `trace_id`, che PII/token nhạy cảm và viết truy vấn LogQL lọc nhanh theo độ trễ và lỗi.',
        en: 'Implement a Python JSON stdout logger embedding `trace_id` and redacting sensitive headers, then query it cleanly with LogQL.',
      },
      environment: 'Python 3.12 · jq · Grafana Loki / LogQL',
      prerequisites: [
        { vi: 'Hiểu quy tắc 12-Factor app: ghi log ra `stdout`/`stderr`, không tự quản lý file log local.', en: 'Familiar with 12-Factor logging to `stdout`/`stderr`.' },
        { vi: 'Biết tránh đặt trường vô hạn vào stream label của Loki.', en: 'Understand why high-cardinality fields stay inside JSON bodies rather than Loki labels.' },
      ],
      steps: [
        { vi: 'Xây class `JsonFormatter` cho `logging` chuẩn Python xuất các khóa cố định: `ts`, `level`, `service`, `trace_id`, `msg`, `route`, `duration_ms`.', en: 'Build a stdlib `JsonFormatter` emitting fixed keys: `ts`, `level`, `service`, `trace_id`, `msg`, `route`, and `duration_ms`.' },
        { vi: 'Thêm filter regex/key tự động thay giá trị của `authorization`, `password`, `api_key` thành `[REDACTED]`.', en: 'Add a redaction helper replacing `authorization`, `password`, and `api_key` values with `[REDACTED]`.' },
        { vi: 'Kiểm chứng mỗi event in ra đúng 1 dòng JSON hợp lệ (kể cả exception traceback không làm vỡ parser).', en: 'Verify every emitted record, including exception tracebacks, serializes onto a single valid JSON line.' },
        { vi: 'Viết 2 truy vấn LogQL: tìm mọi lỗi theo `trace_id` và lọc request `duration_ms > 1000`.', en: 'Author two LogQL filters: lookup by `trace_id` and surface slow requests where `duration_ms > 1000`.' },
      ],
      configSkeleton: {
        filename: 'app/logging_config.py',
        language: 'python',
        code: `import json
import logging
from datetime import datetime, timezone

SENSITIVE_KEYS = {"authorization", "password", "api_key", "token", "secret"}

def redact(data: dict) -> dict:
    return {
        k: ("[REDACTED]" if k.lower() in SENSITIVE_KEYS else v)
        for k, v in data.items()
    }

class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload = {
            "ts": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname.lower(),
            "service": getattr(record, "service", "checkout-api"),
            "trace_id": getattr(record, "trace_id", ""),
            "msg": record.getMessage(),
        }
        extra = getattr(record, "fields", {})
        if isinstance(extra, dict):
            payload.update(redact(extra))
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload, ensure_ascii=False)`,
      },
      verificationChecks: [
        {
          command: 'python3 -c "import logging; from app.logging_config import JsonFormatter; r=logging.LogRecord(\'a\',40,\'x\',1,\'fail\',(),None); r.fields={\'authorization\':\'Bearer abc\',\'duration_ms\':1200}; print(JsonFormatter().format(r))" | jq -e \'.authorization == "[REDACTED]" and .duration_ms == 1200\'',
          expected: { vi: 'Xuất `true` — JSON 1 dòng hợp lệ và secret đã được che `[REDACTED]`.', en: 'Prints `true` — valid single-line JSON with bearer token redacted.' },
        },
        {
          command: 'python3 -m py_compile app/logging_config.py',
          expected: { vi: 'Biên dịch Python sạch với exit code `0`.', en: 'Compiles cleanly with exit code `0`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao traceback nhiều dòng kiểu text thường phá hỏng công cụ log?', en: 'Why do raw multi-line tracebacks break container log collectors?' },
          answer: { vi: 'Collector đọc theo từng dòng `stdout`; mỗi dòng traceback trở thành 1 log event mồ côi thiếu `service`/`level`/`trace_id`. Escape thành field `exception` bên trong 1 JSON object giữ nguyên ngữ cảnh.', en: 'Line-oriented collectors split raw tracebacks into dozens of orphaned events missing `service`/`trace_id`. Serializing `exception` inside one JSON object preserves full context.' },
        },
        {
          question: { vi: 'Truy vấn LogQL chuẩn để lọc log JSON lỗi chậm trông ra sao?', en: 'What does a clean LogQL query for slow errors look like?' },
          answer: { vi: '`{env="prod", service="checkout-api"} | json | level="error" | duration_ms > 1000` — đặt label ít giá trị trong `{}`, parse field ở pipeline sau `| json`.', en: '`{env="prod", service="checkout-api"} | json | level="error" | duration_ms > 1000` — keep selectors low-cardinality and filter attributes after `| json`.' },
        },
      ],
      tools: ['do-tool-otel-prom', 'do-tool-bash-python'],
      hint: {
        vi: 'Trả JSON ra `sys.stdout` (không đệm buffer `PYTHONUNBUFFERED=1`) để Kubernetes/Docker thu thập tức thì kể cả khi container crash.',
        en: 'Run Python with `PYTHONUNBUFFERED=1` so structured stdout logs flush immediately before a container OOMs or exits.',
      },
      edgeCases: [
        { vi: 'Dict lồng nhau (`headers: { authorization: ... }`) không bị hàm `redact` nông 1 tầng che hết — nên đệ quy ở môi trường thật.', en: 'Shallow `redact()` misses nested dicts (`headers.authorization`); recurse in production helpers.' },
        { vi: 'Payload chứa object không serialize được (`datetime`, `Decimal`, `bytes`) gây exception ngay trong formatter — dùng `default=str`.', en: 'Non-JSON types (`datetime`, `Decimal`) crash `json.dumps` unless guarded with `default=str`.' },
        { vi: 'Ghi log body request chứa thông tin thẻ thanh toán/CCCD vi phạm tuân thủ bảo mật (PCI/GDPR).', en: 'Logging raw request bodies risks capturing passwords, card numbers, or regulated PII.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w12-otel-collector-tracing',
      day: 4,
      title: 'Lab: Configure an OpenTelemetry Collector Pipeline & Tail Sampling',
      difficulty: 'Hard',
      pattern: 'OpenTelemetry Tracing',
      exerciseType: 'lab',
      timeboxMinutes: 40,
      referenceUrl: 'https://opentelemetry.io/docs/',
      referenceSource: 'OpenTelemetry Docs',
      objective: {
        vi: 'Cấu hình OpenTelemetry Collector nhận OTLP (gRPC/HTTP), giới hạn RAM (`memory_limiter`), gom lô (`batch`), lấy mẫu thông minh (`tail_sampling`) và xuất metrics/traces về backend.',
        en: 'Build an OpenTelemetry Collector pipeline receiving OTLP, applying `memory_limiter`, `batch`, and `tail_sampling`, and exporting traces and metrics cleanly.',
      },
      environment: 'otel/opentelemetry-collector-contrib · Docker · YAML',
      prerequisites: [
        { vi: 'Hiểu khái niệm Trace, Span, W3C `traceparent` và sự khác biệt head vs tail sampling.', en: 'Understand traces, spans, W3C `traceparent`, and head vs tail sampling.' },
        { vi: 'Biết dùng Docker Compose chạy service quan sát cục bộ.', en: 'Comfortable validating container configs locally.' },
      ],
      steps: [
        { vi: 'Khai báo `receivers.otlp` mở cả `grpc` (`4317`) và `http` (`4318`) để hỗ trợ đa ngôn ngữ SDK.', en: 'Enable `receivers.otlp` on both `grpc` (`4317`) and `http` (`4318`) for multi-language SDK compatibility.' },
        { vi: 'Đặt `memory_limiter` ĐẦU TIÊN trong mảng `processors` (để không OOM dưới spike), tiếp đến `tail_sampling` giữ 100% lỗi `ERROR`, 100% latency > 1s, và 10% request bình thường, rồi `batch`.', en: 'Order processors safely: `memory_limiter` first (prevents OOM), `tail_sampling` (100% errors, 100% >1s latency, 10% baseline), then `batch`.' },
        { vi: 'Nối `service.pipelines.traces` và `service.pipelines.metrics` về Prometheus remote-write / OTLP Tempo endpoint.', en: 'Wire `service.pipelines.traces` and `metrics` to Tempo OTLP and Prometheus exporters.' },
        { vi: 'Xác thực cấu hình bằng `otelcol-contrib validate --config=...` để bắt lỗi khóa YAML sai tên.', en: 'Validate YAML strictly with `otelcol-contrib validate --config=...`.' },
      ],
      configSkeleton: {
        filename: 'observability/otel/collector.yaml',
        language: 'yaml',
        code: `receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 512
    spike_limit_mib: 128
  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: keep-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: keep-slow
        type: latency
        latency: { threshold_ms: 1000 }
      - name: sample-healthy
        type: probabilistic
        probabilistic: { sampling_percentage: 10 }
  batch:
    send_batch_size: 1024
    timeout: 5s

exporters:
  otlp/tempo:
    endpoint: tempo:4317
    tls:
      insecure: true
  prometheus:
    endpoint: 0.0.0.0:8889

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, tail_sampling, batch]
      exporters: [otlp/tempo]
    metrics:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [prometheus]`,
      },
      verificationChecks: [
        {
          command: 'docker run --rm -v "$PWD/observability/otel/collector.yaml:/etc/otel/config.yaml:ro" otel/opentelemetry-collector-contrib:latest validate --config=/etc/otel/config.yaml',
          expected: { vi: 'Exit code `0` — pipeline receivers/processors/exporters hợp lệ.', en: 'Exit code `0` — receivers, processors, and exporters validate cleanly.' },
        },
        {
          command: 'grep -A2 "processors:" observability/otel/collector.yaml | head -n 6',
          expected: { vi: '`memory_limiter` đứng trước `tail_sampling` và `batch` trong traces pipeline.', en: '`memory_limiter` precedes `tail_sampling` and `batch` in the traces pipeline.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao tail sampling bị đứt gãy trace khi scale OTel Collector lên 3 replica?', en: 'Why do tail-sampled traces break randomly when scaling the Collector to three replicas behind a normal LB?' },
          answer: { vi: 'Span của cùng một `trace_id` rơi vào các replica khác nhau nên từng replica không thấy lỗi để giữ lại! Bắt buộc đặt lớp gateway chạy `loadbalancing` exporter hash theo `traceID` trước tầng tail-sampling.', en: 'Spans from one `trace_id` split across replicas, so no single collector sees the complete trace! Deploy a gateway layer with the `loadbalancing` exporter routing consistently by `traceID`.' },
        },
        {
          question: { vi: 'Vì sao `memory_limiter` phải đứng đầu danh sách `processors`?', en: 'Why must `memory_limiter` sit first in every processor list?' },
          answer: { vi: 'Nếu đặt sau `batch` hay `tail_sampling`, RAM đã bị ngậm hết trong buffer trước khi limiter kịp kích hoạt backpressure/drop.', en: 'If placed after `batch` or `tail_sampling`, buffered spans exhaust memory before backpressure triggers.' },
        },
      ],
      tools: ['do-tool-otel-prom', 'do-tool-docker'],
      hint: {
        vi: 'Ở production giữa các namespace, bật TLS cho `otlp/tempo` thay vì giữ `insecure: true`.',
        en: 'Enable mTLS/TLS on exporters outside local Docker Compose rather than leaving `insecure: true` in production.',
      },
      edgeCases: [
        { vi: 'Đặt `num_traces` quá lớn so với `limit_mib` khiến Collector drop dữ liệu liên tục do chạm trần RAM.', en: 'Sizing `num_traces` too high relative to `limit_mib` forces constant backpressure drops under traffic bursts.' },
        { vi: 'Dịch vụ trung gian không forward header `traceparent` làm mỗi hop bị tách thành 1 trace mới rời rạc.', en: 'Any proxy or queue consumer stripping `traceparent` breaks end-to-end distributed traces into disconnected islands.' },
        { vi: 'Collector không có `resource` processor gắn `service.version` khiến khó đối chiếu trace lỗi với bản release mới.', en: 'Missing `service.version` resource attributes prevent correlating trace regressions to deployments.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w12-prom-cardinality-oom',
      day: 5,
      title: 'Incident: Triage High-Cardinality OOM Storm in Prometheus',
      difficulty: 'Hard',
      pattern: 'PromQL & Cardinality Hygiene',
      exerciseType: 'incident',
      timeboxMinutes: 35,
      referenceUrl: 'https://prometheus.io/docs/introduction/overview/',
      referenceSource: 'Prometheus Docs',
      objective: {
        vi: 'Chẩn đoán Prometheus liên tục CrashLoopBackOff (exit 137 OOMKilled) sau đợt deploy mới, xác định đúng metric/label thủ phạm và chặn khẩn cấp bằng relabel rule.',
        en: 'Diagnose a Prometheus instance stuck in OOMKilled (`137`) loops after a service deploy, identify the exploding metric/label, and mitigate immediately via relabel rules.',
      },
      environment: 'Prometheus TSDB Status API · kubectl · promtool',
      prerequisites: [
        { vi: 'Hiểu `exit 137` trên Kubernetes và cách đọc TSDB cardinality stats.', en: 'Recognize exit code `137` (OOMKilled) and Prometheus TSDB status metrics.' },
        { vi: 'Đã viết `metric_relabel_configs` ở bài tập ngày thứ 2.', en: 'Practiced `metric_relabel_configs` earlier this week.' },
      ],
      steps: [
        { vi: 'Kiểm tra log/events pod Prometheus (`describe`, `logs --previous`) và tăng RAM tạm thời +25% để TSDB kịp replay WAL và lên API chẩn đoán.', en: 'Confirm OOMKilled (`137`) via `kubectl describe`, bump memory headroom temporarily so WAL replays cleanly, and restore API reachability.' },
        { vi: 'Gọi `/api/v1/status/tsdb` (hoặc truy vấn `topk(10, count by (__name__) ({__name__=~".+"}))`) để chỉ mặt metric tăng từ vài nghìn lên hàng triệu series.', en: 'Query `/api/v1/status/tsdb` to list the top series-count metric names and label keys that surged post-deploy.' },
        { vi: 'Áp dụng biện pháp chặn máu ngay: thêm `labeldrop` hoặc `drop` trong `metric_relabel_configs` và reload `POST /-/reload` (không cần restart mất cache).', en: 'Stop the bleeding with targeted `metric_relabel_configs` (`labeldrop` or `drop`) and trigger a hot reload.' },
        { vi: 'Xóa bỏ nhãn sai ở SDK ứng dụng (vd đổi raw path `/orders/91823` thành route template `/orders/:id`) và thêm alert theo dõi `prometheus_tsdb_head_series`.', en: 'Fix the emitting app to report route templates (`/orders/:id`) and add a growth alert on `prometheus_tsdb_head_series`.' },
      ],
      configSkeleton: {
        filename: 'scripts/prom-cardinality-audit.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

PROM_URL="\${1:-http://localhost:9090}"

echo "=== Top 10 Metric Names by Active Series ==="
curl -sS "$PROM_URL/api/v1/status/tsdb" | jq -r '
  .data.seriesCountByMetricName[:10][] | "\\(.value)\\t\\(.name)"
'

echo "=== Top 10 Label Names by Value Count ==="
curl -sS "$PROM_URL/api/v1/status/tsdb" | jq -r '
  .data.labelValueCountByLabelName[:10][] | "\\(.value)\\t\\(.name)"
'

echo "=== Active Head Series Total ==="
curl -sS "$PROM_URL/api/v1/query" --data-urlencode 'query=prometheus_tsdb_head_series' \\
  | jq -r '.data.result[0].value[1]'`,
      },
      verificationChecks: [
        {
          command: 'bash -n scripts/prom-cardinality-audit.sh && shellcheck scripts/prom-cardinality-audit.sh',
          expected: { vi: 'Script pass kiểm tra cú pháp và ShellCheck.', en: 'Script passes `bash -n` and `shellcheck` cleanly.' },
        },
        {
          command: 'grep -q "seriesCountByMetricName" scripts/prom-cardinality-audit.sh',
          expected: { vi: 'Gọi đúng endpoint TSDB status để chỉ mặt metric gây OOM thay vì đoán mò.', en: 'Queries the authoritative TSDB status API instead of guessing.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Đã thêm `metric_relabel_configs` để drop metric xấu rồi mà RAM Prometheus vẫn chưa tụt ngay — tại sao?', en: 'Why does Prometheus memory stay elevated immediately after dropping a high-cardinality metric?' },
          answer: { vi: 'Các series cũ vẫn nằm trong head block hiện tại cho tới chu kỳ compact tiếp theo (~2 giờ). Nếu gấp, chờ head compaction hoặc gọi admin API delete series & clean tombstones cẩn trọng.', en: 'Existing series remain in the current head block until the next compaction cycle (~2h). Memory drops sharply once compaction rotates them out (or via admin tombstone deletion).' },
        },
        {
          question: { vi: 'Nên đặt cảnh báo phòng ngừa cardinality thế nào?', en: 'What proactive alert prevents future Prometheus OOM surprises?' },
          answer: { vi: 'Đặt alert trên tốc độ tăng `deriv(prometheus_tsdb_head_series[1h])` và ngưỡng `process_resident_memory_bytes / container_spec_memory_limit_bytes > 0.75`.', en: 'Alert on sharp head-series growth (`deriv(prometheus_tsdb_head_series[1h])`) and memory usage exceeding 75% of the container limit.' },
        },
      ],
      tools: ['do-tool-otel-prom', 'do-tool-k8s-core'],
      hint: {
        vi: '90% sự cố OOM Prometheus đến từ 2 nguyên nhân: dùng raw URL path (chứa ID) hoặc đưa `user_id`/`trace_id` vào label metric.',
        en: 'Ninety percent of Prometheus OOMs stem from unnormalized URL paths containing IDs or `user_id`/`trace_id` slipped into labels.',
      },
      edgeCases: [
        { vi: 'Tăng RAM vô hạn mà không chặn `sample_limit` trên scrape job khiến 1 app lỗi kéo sập giám sát của cả cluster.', en: 'Omitting `sample_limit` per scrape job lets one noisy microservice take down cluster-wide monitoring.' },
        { vi: 'Pod restart quá nhiều lần làm mất WAL hoặc replay WAL cực chậm (cần đủ disk IOPS).', en: 'Repeated OOM loops delay recovery dramatically because Prometheus must replay huge WAL segments on every startup.' },
        { vi: 'Cảnh báo Prometheus chết vì chính nó OOM — phải cấu hình heartbeat dead-man’s switch ra hệ thống bên ngoài.', en: 'A dead Prometheus cannot fire its own alerts; wire an external watchdog / dead-man’s switch.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w12-otel-prom-grafana-stack',
      day: 6,
      title: 'Lab: End-to-End OTel + Prometheus + Grafana Stack & Alert Rules',
      difficulty: 'Hard',
      pattern: 'OpenTelemetry Tracing',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://opentelemetry.io/docs/',
      referenceSource: 'OpenTelemetry Docs',
      objective: {
        vi: 'Dựng trọn bộ stack quan sát cục bộ bằng Docker Compose (`otel-collector`, `prometheus`, `grafana`, `tempo`/`loki`), gắn alerting rules sạch và kiểm chứng luồng telemetry end-to-end.',
        en: 'Launch a complete local observability stack via Docker Compose (`otel-collector`, `prometheus`, `grafana`), add symptom-based alert rules, and verify metrics ingestion end-to-end.',
      },
      environment: 'Docker Compose v2 · promtool · curl · OTel Collector',
      prerequisites: [
        { vi: 'Đã viết cấu hình Prometheus, Grafana provisioning và OTel Collector trong Tuần 12.', en: 'Completed the Prometheus, Grafana provisioning, and OTel Collector configs from Week 12.' },
        { vi: 'Hiểu quy tắc cô lập port mạng nội bộ trong Docker Compose.', en: 'Familiar with Docker Compose internal DNS and service healthchecks.' },
      ],
      steps: [
        { vi: 'Khởi tạo `docker-compose.yml` nối `otel-collector` (4317/4318/8889), `prometheus` (9090), `grafana` (3000) cùng volume dữ liệu có giới hạn retention.', en: 'Create `docker-compose.yml` wiring `otel-collector`, `prometheus` (with explicit retention flags), and `grafana` on a shared network.' },
        { vi: 'Mount `collector.yaml`, `prometheus.yml`, recording/alerting rules và Grafana dashboard provisioning.', en: 'Bind-mount `collector.yaml`, `prometheus.yml`, recording/alerting rules, and Grafana provisioning configs read-only.' },
        { vi: 'Đặt `sample_limit: 5000` cho scrape job và giới hạn `mem_limit` + `logging.max-size: "10m"` cho mọi container.', en: 'Enforce `sample_limit: 5000` on scrapes plus `mem_limit` and bounded log rotation (`max-size: "10m"`) on every container.' },
        { vi: 'Kiểm chứng target `UP` qua Prometheus `/api/v1/targets`, `promtool check rules` và mở dashboard Grafana thấy số liệu live.', en: 'Verify `UP` targets via `/api/v1/targets`, validate rules with `promtool`, and confirm live panels in Grafana.' },
      ],
      configSkeleton: {
        filename: 'observability/docker-compose.yml',
        language: 'yaml',
        code: `services:
  otel-collector:
    image: otel/opentelemetry-collector-contrib:0.111.0
    command: ["--config=/etc/otel/collector.yaml"]
    volumes:
      - ./otel/collector.yaml:/etc/otel/collector.yaml:ro
    ports:
      - "4317:4317"
      - "4318:4318"
    mem_limit: 640m
    logging:
      driver: json-file
      options: { max-size: "10m", max-file: "3" }

  prometheus:
    image: prom/prometheus:v2.54.1
    command:
      - "--config.file=/etc/prometheus/prometheus.yml"
      - "--storage.tsdb.retention.time=15d"
      - "--storage.tsdb.retention.size=4GB"
    volumes:
      - ./prometheus/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - ./prometheus/rules:/etc/prometheus/rules:ro
      - prom_data:/prometheus
    ports:
      - "127.0.0.1:9090:9090"
    mem_limit: 1g

  grafana:
    image: grafana/grafana:11.2.2
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=\${GRAFANA_ADMIN_PASS:?set GRAFANA_ADMIN_PASS}
      - GF_USERS_ALLOW_SIGN_UP=false
    volumes:
      - ./grafana/provisioning:/etc/grafana/provisioning:ro
      - ./grafana/dashboards:/var/lib/grafana/dashboards:ro
    ports:
      - "127.0.0.1:3000:3000"
    depends_on: [prometheus]

volumes:
  prom_data:`,
      },
      verificationChecks: [
        {
          command: 'GRAFANA_ADMIN_PASS=devonly docker compose -f observability/docker-compose.yml config -q',
          expected: { vi: 'File Compose hợp lệ, bắt buộc biến `GRAFANA_ADMIN_PASS` (không hardcode `admin`).', en: 'Compose validates cleanly and enforces `GRAFANA_ADMIN_PASS` with zero hardcoded defaults.' },
        },
        {
          command: 'curl -sS http://127.0.0.1:9090/api/v1/targets | jq -e \'.data.activeTargets | all(.health == "up")\'',
          expected: { vi: 'Trả về `true` — toàn bộ scrape targets đều `up`.', en: 'Returns `true` — all configured scrape targets report `up`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao Prometheus báo `connection refused` tới `otel-collector:8889`?', en: 'Why does Prometheus report `connection refused` scraping `otel-collector:8889`?' },
          answer: { vi: 'Kiểm tra pipeline `metrics` trong `collector.yaml` đã bật exporter `prometheus` listen `0.0.0.0:8889` (không phải `127.0.0.1:8889`) và cả 2 container ở chung Docker network.', en: 'Confirm the Collector `metrics` pipeline includes the `prometheus` exporter bound to `0.0.0.0:8889` (not `127.0.0.1`) on the same Compose network.' },
        },
        {
          question: { vi: 'Vì sao bind port `127.0.0.1:9090:9090` thay vì `9090:9090`?', en: 'Why bind `127.0.0.1:9090:9090` instead of `9090:9090`?' },
          answer: { vi: 'Prometheus mặc định không có xác thực — bind vào loopback giúp ngăn máy khác trên mạng LAN/Wi-Fi công cộng truy cập tự do hoặc gọi reload/shutdown.', en: 'Prometheus lacks built-in authentication by default; binding to loopback prevents unauthorized LAN exposure.' },
        },
      ],
      tools: ['do-tool-otel-prom', 'do-tool-docker'],
      hint: {
        vi: 'Luôn ghim version tag cụ thể (vd `v2.54.1`) cho stack giám sát để cấu hình không bị vỡ ngầm khi pull `:latest`.',
        en: 'Pin exact image versions (`v2.54.1`, `11.2.2`) so upstream breaking changes never break your monitoring stack on restart.',
      },
      edgeCases: [
        { vi: 'Bỏ quên cờ `--storage.tsdb.retention.size` làm Prometheus lấp đầy ổ đĩa root khi scrape tăng.', en: 'Missing `--storage.tsdb.retention.size` lets TSDB growth fill the host root disk.' },
        { vi: 'Dùng `depends_on` mà không có healthcheck không đảm bảo Prometheus sẵn sàng nhận truy vấn khi Grafana boot.', en: 'Plain `depends_on` waits only for container start, not Prometheus readiness.' },
        { vi: 'Cần thêm Alertmanager route thật (Slack/PagerDuty test webhook) và kiểm thử bằng một alert synthetic.', en: 'Always verify alert routing end-to-end with a synthetic firing rule rather than assuming Alertmanager works.' },
      ],
    },
  ],
});
