import { defineWeek, type LabLesson } from '@/content/schema';

export const week13 = defineWeek<LabLesson>({
  week: 13,
  phase: 4,
  title: {
    vi: 'SRE, SLOs, Ứng phó Sự cố & Diễn tập DR',
    en: 'SRE, SLOs, Incident Response & DR',
  },
  subtitle: {
    vi: 'Biến độ tin cậy thành con số đo được bằng SLI/SLO/Error Budget, cảnh báo multi-window burn rate, điều phối IC/Comms/Scribe, postmortem không đổ lỗi và diễn tập backup/restore.',
    en: 'Quantify reliability with SLIs, SLOs, and error budgets, fire multi-window burn-rate alerts, run calm IC/Comms/Scribe incidents, write blameless postmortems, and prove backups via restore drills.',
  },
  shortLabel: {
    vi: 'SRE, SLO & DR',
    en: 'SRE, SLO & DR',
  },
  topicKey: 'Incidents & DR',
  lessonTopic: 'SRE, SLO & DR',
  focusPatterns: ['SLI / SLO & Error Budgets', 'Multi-Window Burn-Rate Alerts', 'Incident Command (IC/Comms/Scribe)', 'Blameless Postmortem & DR'],
  prerequisites: [7, 12],
  mindmap: { cx: 380, y: 948 },
  resourceIds: [
    'do-sre-book',
    'do-sre-workbook',
    'do-pagerduty-ir',
    'do-postmortems-gh',
    'do-prometheus-docs',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: Backup Postgres chạy xanh suốt 8 tháng nhưng file dump trống rỗng lúc khôi phục sự cố',
      en: 'Postmortem: Silent Backup Corruption Discovered During a Production Restore',
    },
    category: 'Postmortem',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Cron job ghi `pg_dump | gzip > backup.sql.gz` mà quên `set -o pipefail`: khi `pg_dump` trượt xác thực, `gzip` vẫn tạo file 20-byte hợp lệ và trả exit code `0` suốt 8 tháng.',
        en: 'A cron job piped `pg_dump | gzip > backup.sql.gz` without `set -o pipefail`: when `pg_dump` failed auth, `gzip` emitted a valid 20-byte archive returning exit code `0` for eight months.',
      },
      {
        vi: 'Không hề có bài test restore định kỳ: tới khi migration xóa nhầm bảng, team mất 4 giờ lục tìm WAL và khôi phục từ replica dự phòng.',
        en: 'Zero automated restore drills ran; when a migration dropped a table, engineers spent four frantic hours recovering from a delayed replica.',
      },
      {
        vi: 'Bài học cốt lõi: "Một bản backup chưa từng được restore thử nghiệm thì chưa phải backup" — bắt buộc bật `pipefail`, kiểm tra kích thước tối thiểu + checksum, và chạy restore tự động hàng tuần vào DB tạm.',
        en: 'Core SRE law: an untested backup does not exist. Enforce `pipefail`, assert non-trivial dump size/checksums, and run weekly automated restores into an ephemeral DB.',
      },
      {
        vi: 'Phân tách rõ RPO (dữ liệu tối đa chấp nhận mất) và RTO (thời gian tối đa khôi phục dịch vụ) và đo thời gian restore thật mỗi quý.',
        en: 'Define explicit RPO and RTO targets and benchmark actual end-to-end restore durations quarterly.',
      },
    ],
    interviewPrompt: {
      vi: 'Nếu được giao thiết kế hệ thống backup cho một DB PostgreSQL 400 GB yêu cầu RPO <= 5 phút và RTO <= 30 phút, bạn thiết kế và kiểm chứng nó ra sao?',
      en: 'How would you architect and continuously verify backups for a 400 GB PostgreSQL database requiring RPO <= 5 min and RTO <= 30 min?',
    },
    resourceIds: ['do-sre-book', 'do-postmortems-gh', 'do-pagerduty-ir'],
  },
  theory: {
    readMinutes: 23,
    diagramKey: 'do-sre-slo-incident',
    mentalModel: {
      vi: 'SRE giải quyết xung đột kinh điển giữa **tốc độ ship tính năng (Dev)** và **sự ổn định (Ops)** bằng một hợp đồng số học gọi là **Error Budget**. Nếu SLO là `99.9%` trong 30 ngày, bạn có `43.2 phút` (hoặc `0.1%` request lỗi) để chi tiêu cho release/thử nghiệm. Hệ thống **multi-window burn-rate alerting** (`14.4×` page ngay, `6×` page chậm, `3×` ticket) gọi kỹ sư đúng lúc ngân sách cháy nhanh, còn quy trình **IC/Comms/Scribe + Blameless Postmortem** biến mỗi sự cố thành cải tiến hệ thống bền vững.',
      en: 'SRE resolves the classic tension between **shipping speed** and **stability** with a shared numerical contract: the **Error Budget**. At a `99.9%` 30-day SLO, teams get `43.2 minutes` (or `0.1%` bad events) to spend on releases and experiments. **Multi-window burn-rate alerts** (`14.4×` fast page, `6×` slow page, `3×` ticket) wake humans only when budget burns unsustainably, while **IC/Comms/Scribe + blameless postmortems** convert every outage into durable guardrails.',
    },
    analogy: {
      vi: 'Error Budget giống như quỹ nhiên liệu an toàn của một chuyến tàu: đi bình thường vẫn còn dư xăng để chạy nhanh (ship feature); nếu đột nhiên bình xăng tụt gấp 14 lần tốc độ bình thường (fast burn), chuông báo động réo để cơ trưởng (IC) giảm tốc và bịt lỗ rò trước khi tàu đứng giữa đường.',
      en: 'An error budget works like a reserve fuel gauge: burning within limits lets you cruise fast (ship features); burning at 14× normal rate triggers alarms so the Incident Commander slows releases and seals the leak before stalling.',
    },
    diagramCaption: {
      vi: 'SLI tỷ lệ request tốt nuôi Error Budget 30 ngày; hai tầng cảnh báo multi-window (`14.4×` 1h/5m và `6×` 6h/30m) kích hoạt ứng phó IC/Comms/Scribe, khép vòng bằng Blameless Postmortem và hành động tự động hóa.',
      en: 'Request-based SLIs feed a 30-day error budget; paired multi-window burn-rate alerts (`14.4×` 1h/5m and `6×` 6h/30m) trigger IC/Comms/Scribe response, closing the loop through blameless postmortems and engineering action items.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Team product và team infra liên tục cãi nhau "có nên freeze deploy không?"',
          en: 'Product and ops argue endlessly over release freezes after incidents',
        },
        pattern: 'SLI / SLO & Error Budget Policy',
        complexity: '99.9% = 43.2m/30d',
        why: {
          vi: 'Chuyển tranh cãi cảm tính thành quyết định tự động theo ngân sách lỗi còn lại.',
          en: 'Replaces emotional debates with an agreed data-driven trigger tied to remaining budget.',
        },
      },
      {
        signal: {
          vi: 'Alert tỷ lệ lỗi đơn giản quá ồn lúc thấp tải hoặc kêu trễ lúc outage lớn',
          en: 'Static error-ratio alerts flap overnight or wake humans too slowly',
        },
        pattern: 'Multi-Window Burn-Rate Alerts',
        complexity: '14.4× (1h&5m) · 6× (6h&30m)',
        why: {
          vi: 'Cửa sổ dài đảm bảo đủ ý nghĩa thống kê, cửa sổ ngắn giúp alert tắt nhanh sau khi khắc phục.',
          en: 'Long windows verify sustained budget burn; short windows guarantee rapid reset once mitigated.',
        },
      },
      {
        signal: {
          vi: 'Sự cố SEV1/SEV2 hỗn loạn, 10 người cùng sửa chung 1 cluster và không ai cập nhật khách hàng',
          en: 'SEV1 outages devolve into crowded Slack threads with zero customer updates',
        },
        pattern: 'Incident Command (IC / Comms / Scribe)',
        complexity: 'Clear roles · SEV1–SEV4',
        why: {
          vi: 'IC điều phối không trực tiếp gõ phím sửa, Comms cập nhật đều mỗi 15 phút, Scribe ghi timeline chuẩn.',
          en: 'The IC coordinates without keyboard tunnel vision, Comms updates stakeholders on cadence, and Scribe captures facts.',
        },
      },
      {
        signal: {
          vi: 'Backup tồn tại trên S3 nhưng chưa ai từng đo thời gian restore thật',
          en: 'Scheduled backups exist yet nobody has timed a full restore',
        },
        pattern: 'Automated Restore Drill & RPO/RTO Verification',
        complexity: 'Scheduled · checksum + test query',
        why: {
          vi: 'Biến niềm tin mù quáng thành bằng chứng đo được trước ngày sự cố thật xảy ra.',
          en: 'Turns optimistic assumptions into measured recovery proof before real disaster strikes.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Công thức Error Budget & Google SRE Multi-Window Burn Rate',
        en: 'Error Budget Math & Multi-Window Burn-Rate Rules',
      },
      code: `# === ERROR BUDGET QUICK MATH (30-day window = 43,200 min) ===
# SLO 99.9%   -> budget = 0.001  (43.2 min  | 1,000 bad per 1M reqs)
# SLO 99.95%  -> budget = 0.0005 (21.6 min  |   500 bad per 1M reqs)
# SLO 99.99%  -> budget = 0.0001 ( 4.32 min |   100 bad per 1M reqs)
#
# === MULTI-WINDOW BURN RATE (for 99.9% SLO -> error_budget = 0.001) ===
# Fast burn (PAGE)   : 14.4x -> burns 2% budget in 1h   (long=1h,  short=5m)
#   threshold = 14.4 * 0.001 = 1.44% error ratio in BOTH 1h AND 5m
# Slow burn (PAGE)   :  6.0x -> burns 5% budget in 6h   (long=6h,  short=30m)
#   threshold =  6.0 * 0.001 = 0.60% error ratio in BOTH 6h AND 30m
# Gradual (TICKET)   :  3.0x -> burns 10% budget in 3d  (long=3d,  short=6h)
#   threshold =  3.0 * 0.001 = 0.30% error ratio in BOTH 3d AND 6h
#
# === INCIDENT SEVERITY CONTRACT ===
# SEV1: Total outage / checkout down / data loss -> IC immediately, update q15m
# SEV2: Major feature degraded / fast burn page  -> IC assigned, update q30m
# SEV3: Minor degradation / single AZ failover   -> On-call handles, ticket follow-up`,
    },
    dryRun: {
      input: 'Scenario: "Checkout API (SLO 99.9%, 100 RPS) starts returning 2.5% 5xx after release v4.12"',
      steps: [
        {
          vi: 'Tính burn rate hiện tại: `2.5% / 0.1% = 25×` — vượt xa ngưỡng fast burn `14.4×`. Nếu kéo dài, toàn bộ budget 30 ngày bay sạch chỉ trong `1.2 giờ`.',
          en: 'Compute burn rate: `2.5% / 0.1% = 25×`, well past the `14.4×` fast-burn ceiling. Left unfixed, the 30-day budget empties in `1.2 hours`.',
        },
        {
          vi: 'Cả cửa sổ `5m` và `1h` vượt `1.44%` → PagerDuty gọi on-call (SEV2), mở kênh incident, chỉ định IC / Comms / Scribe.',
          en: 'Both `5m` and `1h` windows exceed `1.44%` → PagerDuty pages on-call (SEV2), declares an incident channel, and assigns IC / Comms / Scribe.',
        },
        {
          vi: 'IC ưu tiên **mitigation trước root cause**: rollback về `v4.11` trong 90 giây; `5m` error ratio rơi về `0.02%` và alert tự tắt nhanh nhờ cửa sổ ngắn.',
          en: 'IC prioritizes **mitigation over root cause**: roll back to `v4.11` in 90s; the `5m` ratio drops to `0.02%`, rapidly clearing the paired alert.',
        },
        {
          vi: 'Trong 48 giờ, viết Blameless Postmortem kèm timeline UTC, tổng % budget đã tiêu (`~4.8%`) và 2 action items có owner/deadline (canary gate + migration test).',
          en: 'Within 48h, publish a blameless postmortem recording the UTC timeline, budget burned (`~4.8%`), and two owned action items (canary gate + migration check).',
        },
      ],
      output: 'Mitigated in 90s · ~4.8% error budget consumed · Structural canary guardrail scheduled',
    },
    pitfalls: [
      {
        vi: 'Đặt SLO `99.99%` hoặc `99.999%` cho dịch vụ nội bộ không có kiến trúc multi-region, tạo stress giả tạo và chặn mọi lần release.',
        en: 'Arbitrarily demanding `99.99%`–`99.999%` without matching multi-region investment causes alert fatigue and needless release paralysis.',
      },
      {
        vi: 'Chỉ dùng **một cửa sổ dài** (`1h`): khi sự cố hết lúc phút thứ 10, alert vẫn kêu tiếp 50 phút vô nghĩa.',
        en: 'Using a single long window (`1h`) keeps paging for 50 stale minutes after an outage is already mitigated.',
      },
      {
        vi: 'Biến postmortem thành buổi "truy tìm ai gõ sai lệnh" khiến kỹ sư che giấu lỗi thay vì gia cố rào cản kỹ thuật.',
        en: 'Turning postmortems into blame sessions teaches engineers to hide mistakes instead of surfacing fragile systems.',
      },
      {
        vi: 'Liệt kê 10 action items chung chung ("cẩn thận hơn") không có owner, không gắn ticket sprint và không có hạn hoàn thành.',
        en: 'Listing vague action items ("be more careful") without owners, priority, or sprint deadlines guarantees repeat outages.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w13-sli-slo',
        title: {
          vi: 'SLI, SLO, SLA & Chính sách Error Budget',
          en: 'SLIs, SLOs, SLAs & Error Budget Policy',
        },
        explanation: {
          vi: 'Ba khái niệm hay bị dùng lẫn lộn: **SLI** là chỉ số đo lường thực tế (`good events / total events`), **SLO** là mục tiêu nội bộ khắt khe hơn (vd `99.95%`), và **SLA** là cam kết pháp lý/đền bù với khách hàng (thường lỏng hơn SLO, vd `99.9%`) để team có vùng đệm xử lý trước khi phải hoàn tiền.',
          en: 'Keep the three layers distinct: an **SLI** measures real behavior (`good events / total events`), an **SLO** sets the tighter internal reliability bar (e.g. `99.95%`), and an **SLA** defines the looser customer contract (e.g. `99.9%`) leaving buffer before financial penalties trigger.',
        },
        bullets: [
          {
            vi: 'Đo SLI ở phía càng gần người dùng càng tốt (edge/ALB/synthetic probe) thay vì chỉ nhìn metric nội bộ pod.',
            en: 'Measure SLIs as close to users as possible (edge/ALB/synthetic probes) rather than deep internal pod counters.',
          },
          {
            vi: 'Tách rõ **availability SLI** (% request không bị `5xx`) và **latency SLI** (% request nhanh hơn ngưỡng `300 ms`).',
            en: 'Track **availability SLIs** (`!5xx`) separately from **latency SLIs** (fraction faster than e.g. `300 ms`).',
          },
          {
            vi: 'Gắn hành động khi Error Budget cạn (`< 0%`): tạm dừng feature mới, tập trung trả nợ reliability, tự động hóa canary/rollback.',
            en: 'Tie exhausted budgets (`< 0%`) to concrete policy: pause risky feature launches and invest in reliability debt.',
          },
        ],
        keyInsight: {
          vi: '100% reliability không phải mục tiêu tối ưu — chi phí tăng vô hạn và chặn đứng tốc độ đổi mới sản phẩm.',
          en: '100% is the wrong target for almost every service; spending infinity chasing perfection kills product velocity.',
        },
      },
      {
        id: 'do-w13-burnrate',
        title: {
          vi: 'Toán Multi-Window Burn-Rate Alerting',
          en: 'Multi-Window Burn-Rate Alerting Math',
        },
        explanation: {
          vi: 'Burn rate = `tỷ lệ lỗi quan sát / (1 - SLO)`. Burn rate `1×` nghĩa là đốt đúng 100% ngân sách sau đúng 30 ngày; `14.4×` nghĩa là đốt 2% ngân sách mỗi giờ (cạn sạch sau 50 giờ). Ghép thêm điều kiện cửa sổ ngắn (`short = long / 12`) giữ độ trễ phát hiện cực thấp và reset nhanh.',
          en: 'Burn rate equals `observed error ratio / (1 - SLO)`. A `1×` rate exhausts budget cleanly across 30 days; `14.4×` consumes 2% per hour (emptying budget in 50 hours). Pairing a long window with a short window (`long / 12`) yields fast detection and crisp reset time.',
        },
        bullets: [
          {
            vi: 'Fast burn (`14.4×`, `1h` & `5m`): page khẩn cấp — phát hiện sự cố lớn trong ~2 phút nếu lỗi 100%.',
            en: 'Fast burn (`14.4×`, `1h` & `5m`): urgent page — detects total outages in ~2 minutes.',
          },
          {
            vi: 'Slow burn (`6×`, `6h` & `30m`): page — bắt rò rỉ ổn định đốt 5% ngân sách mỗi 6 giờ.',
            en: 'Slow burn (`6×`, `6h` & `30m`): page — catches persistent leaks burning 5% of budget per 6 hours.',
          },
          {
            vi: 'Low burn (`3×`, `3d` & `6h`): ticket giờ hành chính — xử lý suy giảm chậm trước khi cạn ngân sách.',
            en: 'Low burn (`3×`, `3d` & `6h`): business-hours ticket — catches gentle regressions before budget runs dry.',
          },
        ],
        keyInsight: {
          vi: 'Alert chuẩn không hỏi "lỗi đang > 1% không?" mà hỏi "chúng ta có đang đốt error budget nhanh đến mức cần đánh thức người ngủ không?".',
          en: 'Great alerts ask whether budget is burning fast enough to wake a human, not whether an arbitrary static spike flickered.',
        },
      },
      {
        id: 'do-w13-ic',
        title: {
          vi: 'Điều phối Sự cố theo Mô hình Incident Command',
          en: 'Calm Incident Command (IC / Comms / Scribe)',
        },
        explanation: {
          vi: 'Mỗi sự cố lớn đều đối mặt 2 khủng hoảng: lỗi kỹ thuật và hỗn loạn thông tin. Chia rõ 3 vai trò giúp tránh dẫm chân lên nhau: **IC** nắm quyền quyết định và điều phối; **Operations/Responders** trực tiếp kiểm tra/rollback; **Comms & Scribe** giữ stakeholder yên tâm và ghi dòng thời gian sạch cho postmortem.',
          en: 'Major outages create two simultaneous crises: the technical failure and communication chaos. Separating **IC** (decision authority & coordination), **Responders** (mitigation keyboards), and **Comms/Scribe** (stakeholder cadence & clean UTC timeline) eliminates stepping on toes.',
        },
        bullets: [
          {
            vi: 'Nguyên tắc vàng: **IC không gõ terminal** — nếu IC bị hút vào debug log, không ai nhìn bức tranh tổng thể hay gọi thêm chuyên gia.',
            en: 'Golden rule: the **IC stays off the keyboard** so someone always holds the big picture, timeboxes hypotheses, and calls specialists.',
          },
          {
            vi: 'Đặt nhịp cập nhật status page định kỳ (vd mỗi 15 phút với SEV1) dù thông điệp là "đang kiểm chứng rollback".',
            en: 'Send status updates on a fixed cadence (e.g. every 15m for SEV1), even when reporting "mitigation in progress".',
          },
          {
            vi: 'Bàn giao ca trực rõ ràng (handoff summary) sau mỗi 2–4 giờ để tránh mệt mỏi gây quyết định sai.',
            en: 'Rotate tired responders every 2–4 hours with a crisp written handoff summary.',
          },
        ],
        keyInsight: {
          vi: 'Mục tiêu số 1 khi đang xảy ra sự cố là **khôi phục dịch vụ (mitigate)** — tìm nguyên nhân gốc (root cause) để sau khi máu đã ngừng chảy.',
          en: 'During active incidents, mitigate first and investigate deep root causes after service health stabilizes.',
        },
      },
      {
        id: 'do-w13-postmortem-dr',
        title: {
          vi: 'Blameless Postmortem, Backup/Restore & Chaos Testing',
          en: 'Blameless Postmortems, RPO/RTO & Restore Drills',
        },
        explanation: {
          vi: 'Con người luôn mắc sai lầm; hệ thống bền vững là hệ thống chặn lỗi người dùng tự nhiên mà không phụ thuộc trí nhớ siêu nhân. Tương tự, kế hoạch DR chỉ đáng tin khi đã kiểm chứng tốc độ phục hồi bằng đồng hồ thật dưới điều kiện tải sát thực tế.',
          en: 'Humans inevitably slip; resilient engineering wraps sharp edges in guardrails instead of relying on heroics. Likewise, disaster-recovery plans earn trust only after timed restore drills against production-sized backups.',
        },
        bullets: [
          {
            vi: 'Postmortem chuẩn gồm: Tóm tắt tác động, Timeline (UTC), Root cause + Contributing factors, "What went well", "What got lucky", và Action items có owner.',
            en: 'Include impact summary, UTC timeline, contributing factors, what went well, where luck helped, and owned priority-ranked action items.',
          },
          {
            vi: 'Phân biệt **RPO** (tần suất snapshot/WAL archiving quyết định mất tối đa bao nhiêu dữ liệu) và **RTO** (thời gian tải/restore/DNS quyết định downtime tối đa).',
            en: 'Separate **RPO** (snapshot/WAL cadence capping data loss) from **RTO** (download/restore/cutover speed capping outage length).',
          },
          {
            vi: 'Lưu bản backup bất biến tách tài khoản/region (cross-account + Object Lock) để sống sót qua ransomware hoặc xóa nhầm IAM admin.',
            en: 'Keep immutable backups in a separate account/region (Object Lock) to survive ransomware or mistaken admin deletions.',
          },
        ],
        keyInsight: {
          vi: 'Một bài postmortem xuất sắc không kết thúc bằng tên người phạm lỗi — nó kết thúc bằng một guard rail khiến lỗi tương tự trở nên không thể tái diễn.',
          en: 'An effective postmortem never names a culprit; it installs a structural guardrail making that failure class impossible or harmless.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w13-q1',
        quote: {
          vi: 'Cảnh báo đa cửa sổ theo tốc độ đốt error budget mang lại sự cân bằng tối ưu giữa phát hiện sớm, giảm báo động giả và tự tắt nhanh khi đã khắc phục.',
          en: 'Multi-window multi-burn-rate alerting achieves the strongest balance of fast detection, low false positives, and rapid reset times.',
        },
        takeaway: {
          vi: 'Áp dụng trực tiếp từ Google SRE Workbook: dùng cặp `14.4× (1h/5m)` và `6× (6h/30m)` thay cho alert error-rate một ngưỡng.',
          en: 'Directly from the Google SRE Workbook: replace naive static error thresholds with paired `14.4× (1h/5m)` and `6× (6h/30m)` burn-rate alerts.',
        },
        sourceName: 'Google SRE Workbook',
        articleTitle: 'Alerting on SLOs',
        url: 'https://sre.google/workbook/alerting-on-slos/',
        resourceId: 'do-sre-workbook',
      },
      {
        id: 'do-w13-q2',
        quote: {
          vi: 'Điều phối sự cố bình tĩnh đòi hỏi phân rõ quyền ra quyết định của Incident Commander và nhịp thông tin nhất quán tới toàn công ty.',
          en: 'Calm incident response separates Incident Commander decision authority from hands-on debugging and keeps stakeholder comms predictable.',
        },
        takeaway: {
          vi: 'Từ PagerDuty Incident Response Guide: chuẩn bị sẵn template tuyên bố SEV và handoff trước khi sự cố xảy ra.',
          en: 'From PagerDuty’s Incident Response Guide: pre-agree on severity definitions and role handoffs long before a SEV1 hits.',
        },
        sourceName: 'PagerDuty',
        articleTitle: 'Incident Response Documentation',
        url: 'https://response.pagerduty.com/',
        resourceId: 'do-pagerduty-ir',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w13-mq1',
        question: {
          vi: 'Dịch vụ có SLO `99.95%` trên cửa sổ 30 ngày (`43,200` phút). Error Budget còn lại nếu vừa xảy ra sự cố sập hoàn toàn `10 phút` là bao nhiêu?',
          en: 'A service runs a `99.95%` 30-day SLO (`43,200` min). After a `10-minute` total outage, how much error budget remains?',
        },
        answer: {
          vi: 'Tổng budget là `0.0005 × 43,200 = 21.6 phút`. Sau `10 phút` sập, còn lại `11.6 phút` (~53.7% ngân sách tháng).',
          en: 'Total budget is `0.0005 × 43,200 = 21.6 min`. Subtracting `10 min` leaves `11.6 min` (~53.7% of monthly budget).',
        },
      },
      {
        id: 'do-w13-mq2',
        question: {
          vi: 'Vì sao khi đang ứng phó SEV1, Incident Commander tuyệt đối không nên tự SSH vào server debug?',
          en: 'Why must the Incident Commander stay off SSH terminals during a SEV1 outage?',
        },
        answer: {
          vi: 'Debugging tạo hiệu ứng tầm nhìn đường hầm (tunnel vision), khiến không còn ai theo dõi thời gian, gọi thêm hỗ trợ, điều phối comms và ra quyết định rollback kịp lúc.',
          en: 'Hands-on debugging causes tunnel vision, leaving nobody tracking elapsed time, coordinating responders, running comms, or calling rollback decisions.',
        },
      },
      {
        id: 'do-w13-mq3',
        question: {
          vi: 'Vì sao câu lệnh `pg_dump db | gzip > backup.sql.gz` trong Bash mặc định có thể gây ra "silent backup corruption"?',
          en: 'Why can `pg_dump db | gzip > backup.sql.gz` in default Bash silently produce corrupt empty backups?',
        },
        answer: {
          vi: 'Không có `set -o pipefail`, Bash chỉ lấy exit code của lệnh cuối (`gzip`, luôn trả `0` kể cả khi input rỗng do `pg_dump` thất bại).',
          en: 'Without `set -o pipefail`, Bash returns only the exit status of the rightmost command (`gzip`), which happily succeeds (`0`) on zero-byte input after `pg_dump` fails.',
        },
      },
    ],
    resourceIds: [
      'do-sre-book',
      'do-sre-workbook',
      'do-pagerduty-ir',
      'do-postmortems-gh',
      'do-prometheus-docs',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w13-slo-error-budget-math',
      day: 0,
      title: 'Drill: Calculate SLIs, SLOs & Error Budgets for Two Services',
      difficulty: 'Easy',
      pattern: 'SLI / SLO & Error Budgets',
      exerciseType: 'drill',
      timeboxMinutes: 25,
      referenceUrl: 'https://sre.google/sre-book/table-of-contents/',
      referenceSource: 'Google SRE Book',
      objective: {
        vi: 'Viết đặc tả SLO dạng YAML (OpenSLO/internal format) cho dịch vụ Checkout (ưu tiên độ chính xác) và Analytics Batch (nới lỏng hơn) kèm chính sách xử lý khi cạn budget.',
        en: 'Write an SLO specification covering both a critical Checkout API (`99.95%`) and an async Analytics worker (`99.0%`) with concrete error-budget policies.',
      },
      environment: 'YAML · Python/bc for quick math',
      prerequisites: [
        { vi: 'Phân biệt được SLI, SLO và SLA.', en: 'Understand the distinction among SLIs, SLOs, and SLAs.' },
        { vi: 'Nắm công thức tính `good / total` cho availability và latency.', en: 'Know ratio-based `good / total` SLI formulations.' },
      ],
      steps: [
        { vi: 'Định nghĩa availability SLI (`status != 5xx`) và latency SLI (`duration <= 300ms`) cho Checkout trên cửa sổ 30 ngày.', en: 'Define availability (`!5xx`) and latency (`<= 300ms`) SLIs for Checkout over a rolling 30-day window.' },
        { vi: 'Quy đổi `99.95%` (21.6 phút/30 ngày) và `99.0%` (432 phút/30 ngày) ra số request lỗi tối đa cho phép ở mức 200 RPS.', en: 'Convert `99.95%` (21.6 min) and `99.0%` (432 min) into allowed bad events at 200 RPS.' },
        { vi: 'Ghi rõ chính sách hành động khi budget còn `< 25%` (cảnh báo) và `< 0%` (tạm dừng release rủi ro, ưu tiên reliability).', en: 'Attach concrete policies triggered below `25%` remaining budget (warn) and `< 0%` (freeze risky deploys, pay reliability debt).' },
      ],
      configSkeleton: {
        filename: 'sre/slos/checkout.yaml',
        language: 'yaml',
        code: `apiVersion: cadence.internal/v1
kind: ServiceSLO
metadata:
  name: checkout-api
  owner: team-payments
spec:
  window: 30d
  slos:
    - name: availability
      target: 0.9995 # 21.6 min/30d budget
      sli:
        good_events: 'sum(rate(http_server_requests_total{service="checkout",status!~"5.."}[5m]))'
        total_events: 'sum(rate(http_server_requests_total{service="checkout"}[5m]))'
    - name: latency_p95_300ms
      target: 0.99
      sli:
        good_events: 'sum(rate(http_server_request_duration_seconds_bucket{service="checkout",le="0.3"}[5m]))'
        total_events: 'sum(rate(http_server_request_duration_seconds_count{service="checkout"}[5m]))'
  budget_policy:
    remaining_below_25pct: "Require canary approval + reliability review on PRs"
    remaining_below_0pct: "Freeze non-security feature deploys until budget recovers"`,
      },
      verificationChecks: [
        {
          command: 'python3 -c "print(round((1-0.9995)*30*24*60, 2), round((1-0.9995)*200*30*86400))"',
          expected: { vi: 'In ra `21.6 259200` (21.6 phút / 259,200 request lỗi trên 518.4M request).', en: 'Outputs `21.6 259200` (21.6 min / 259,200 allowed bad events).' },
        },
        {
          command: 'grep -q "remaining_below_0pct" sre/slos/checkout.yaml',
          expected: { vi: 'Có chính sách khóa release gắn với error budget rõ ràng.', en: 'Defines an explicit budget-exhaustion policy.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Có nên loại trừ lỗi bảo trì có kế hoạch (planned downtime) khỏi SLI không?', en: 'Should planned maintenance windows be excluded from internal SLO math?' },
          answer: { vi: 'Không — khách hàng vẫn cảm nhận downtime dù nó có kế hoạch. Hãy tính tất cả vào SLO để khuyến khích team đầu tư zero-downtime deploy và migration.', en: 'No — users experience planned outages as downtime too. Counting all downtime incentivizes zero-downtime deploys and online migrations.' },
        },
        {
          question: { vi: 'Nên đặt `target` của latency SLO bằng p99 trực tiếp hay % request nhanh hơn ngưỡng `le="0.3"`?', en: 'Why define latency SLOs as fraction faster than `le="0.3"` instead of raw p99 thresholds?' },
          answer: { vi: 'Dạng tỷ lệ `good / total` cộng dồn chính xác xuyên suốt nhiều cụm/vùng và tương thích hoàn toàn với công thức error budget & multi-window burn rate.', en: 'Event-ratio SLIs (`good / total`) aggregate cleanly across clusters and plug directly into error-budget and burn-rate math.' },
        },
      ],
      tools: ['do-tool-sre-slo', 'do-tool-otel-prom'],
      hint: {
        vi: 'Tránh đo `le="0.3"` nếu bucket histogram của ứng dụng không chứa chính xác mốc `0.3` giây.',
        en: 'Verify `0.3` exists as an explicit bucket boundary in your Prometheus histogram before querying `le="0.3"`.',
      },
      edgeCases: [
        { vi: 'Không lọc healthcheck `/healthz` khỏi `total_events` làm thổi phồng giả tạo tỷ lệ thành công.', en: 'Leaving `/healthz` probes inside `total_events` artificially inflates availability ratios.' },
        { vi: 'SLI của client thất bại ngay tại DNS/LB trước khi chạm app pod sẽ bị bỏ sót nếu chỉ đo metric server.', en: 'Edge DNS/LB failures never reach app pods; supplement with external synthetic probes.' },
        { vi: 'Dịch vụ quá ít traffic (< 10 rpm) không hợp burn-rate toán thuần mà cần synthetic probing.', en: 'Very low-traffic endpoints need synthetic probes alongside request-based SLIs.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w13-burn-rate-alerts',
      day: 1,
      title: 'Lab: Author Multi-Window Burn-Rate Alert Rules in Prometheus',
      difficulty: 'Medium',
      pattern: 'Multi-Window Burn-Rate Alerts',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://sre.google/workbook/alerting-on-slos/',
      referenceSource: 'Google SRE Workbook',
      objective: {
        vi: 'Viết recording rules `job:slo_error_ratio:rate*` và bộ cảnh báo multi-window fast-burn (`14.4×`), slow-burn (`6×`), ticket (`3×`) cho SLO `99.9%`, kiểm tra bằng `promtool`.',
        en: 'Implement Prometheus recording rules and paired multi-window burn-rate alerts (`14.4×`, `6×`, `3×`) for a `99.9%` SLO, validated with `promtool`.',
      },
      environment: 'Prometheus 2.54+ · promtool CLI · Alertmanager',
      prerequisites: [
        { vi: 'Đã nắm công thức burn rate ở phần lý thuyết Tuần 13.', en: 'Reviewed burn-rate multipliers (`14.4×`, `6×`, `3×`) in Week 13 theory.' },
        { vi: 'Biết chạy `promtool check rules` và viết test synthetic đơn giản.', en: 'Familiar with `promtool check rules` validation.' },
      ],
      steps: [
        { vi: 'Khai báo recording rules cho tỷ lệ lỗi ở 4 cửa sổ: `5m`, `30m`, `1h`, `6h`.', en: 'Create recording rules capturing error ratios over `5m`, `30m`, `1h`, and `6h` windows.' },
        { vi: 'Viết rule `CheckoutFastBurn` (`14.4 * 0.001` trên cả `1h` AND `5m`, `for: 2m`, `severity: page`).', en: 'Write `CheckoutFastBurn` firing when both `1h` AND `5m` exceed `14.4 * 0.001` (`for: 2m`, `severity: page`).' },
        { vi: 'Viết rule `CheckoutSlowBurn` (`6 * 0.001` trên cả `6h` AND `30m`, `for: 15m`, `severity: page`) và gắn `runbook_url` vào annotations.', en: 'Write `CheckoutSlowBurn` (`6 * 0.001` on `6h` AND `30m`, `for: 15m`, `severity: page`) with an explicit `runbook_url` annotation.' },
        { vi: 'Chạy `promtool check rules` và `promtool test rules` kiểm chứng rule nổ khi lỗi 2% và tự tắt sau 5 phút khắc phục.', en: 'Validate syntax with `promtool check rules` and confirm both firing and reset timing.' },
      ],
      configSkeleton: {
        filename: 'sre/alerts/slo-burn-rate.yml',
        language: 'yaml',
        code: `groups:
  - name: checkout-slo-alerts
    rules:
      - alert: CheckoutErrorBudgetFastBurn
        expr: |
          (
            job:http_error_ratio:rate1h{job="checkout"} > (14.4 * 0.001)
            and
            job:http_error_ratio:rate5m{job="checkout"} > (14.4 * 0.001)
          )
        for: 2m
        labels:
          severity: page
          service: checkout
        annotations:
          summary: "Checkout fast burn >14.4x (2% error budget/hour)"
          runbook_url: "https://runbooks.internal/checkout/slo-burn"

      - alert: CheckoutErrorBudgetSlowBurn
        expr: |
          (
            job:http_error_ratio:rate6h{job="checkout"} > (6 * 0.001)
            and
            job:http_error_ratio:rate30m{job="checkout"} > (6 * 0.001)
          )
        for: 15m
        labels:
          severity: page
          service: checkout
        annotations:
          summary: "Checkout slow burn >6x (5% error budget/6h)"
          runbook_url: "https://runbooks.internal/checkout/slo-burn"`,
      },
      verificationChecks: [
        {
          command: 'promtool check rules sre/alerts/slo-burn-rate.yml',
          expected: { vi: 'Xuất `SUCCESS: 2 rules found` không lỗi cú pháp.', en: 'Outputs `SUCCESS: 2 rules found` with zero syntax errors.' },
        },
        {
          command: 'grep -c "runbook_url:" sre/alerts/slo-burn-rate.yml',
          expected: { vi: 'In `2` — 100% alert paging đều gắn link runbook xử lý.', en: 'Outputs `2` — every paging alert links directly to a runbook.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Nếu alert `FastBurn` và `SlowBurn` cùng nổ một lúc khi sập nặng, làm sao tránh đánh thức on-call 2 lần?', en: 'How do you stop both `FastBurn` and `SlowBurn` from paging simultaneously during a major outage?' },
          answer: { vi: 'Thêm `inhibit_rules` trong Alertmanager: khi alert `FastBurn` đang nổ cho cùng `service`, tự động suppress `SlowBurn` và ticket `LowBurn`.', en: 'Configure Alertmanager `inhibit_rules` so an active `FastBurn` alert suppresses `SlowBurn` and ticket alerts for the same `service`.' },
        },
        {
          question: { vi: 'Chuyện gì xảy ra nếu đổi SLO từ `99.9%` lên `99.95%` mà quên sửa `0.001`?', en: 'What breaks if you tighten SLO from `99.9%` to `99.95%` without updating `0.001`?' },
          answer: { vi: 'Ngưỡng cảnh báo vẫn lỏng gấp đôi (`0.001` thay vì `0.0005`), khiến hệ thống đốt hết sạch budget trước khi kịp page. Sinh rule tự động từ file YAML SLO là cách an toàn nhất.', en: 'Thresholds remain twice as loose (`0.001` instead of `0.0005`), letting error budget drain silently before paging. Generate alert rules directly from the SLO spec.' },
        },
      ],
      tools: ['do-tool-sre-slo', 'do-tool-otel-prom'],
      hint: {
        vi: 'Gắn thêm điều kiện `and sum(rate(http_requests_total[5m])) > 1` để chặn page giả khi service chỉ nhận vài request kiểm tra ban đêm.',
        en: 'Guard error-ratio rules with a minimum traffic floor (e.g. `> 1 rps`) so tiny overnight blips cannot wake engineers.',
      },
      edgeCases: [
        { vi: 'Dùng `for: 0m` dễ nổ giả do 1 lần scrape lỗi thoáng qua.', en: 'Zero `for:` duration lets fleeting single-scrape hiccups trigger spurious pages.' },
        { vi: 'Tên label khác nhau giữa `rate1h` và `rate5m` khiến phép toán `and` trong PromQL luôn trả rỗng.', en: 'Mismatched label sets between long and short recording rules silently make PromQL `and` return empty.' },
        { vi: 'Quên kiểm tra rule Alertmanager fallback khi Slack/PagerDuty token hết hạn.', en: 'Test notification routing regularly so expired webhook tokens never hide real paging alerts.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w13-incident-command-drill',
      day: 2,
      title: 'Drill: Run a Timed SEV1 Incident Command & Comms Simulation',
      difficulty: 'Medium',
      pattern: 'Incident Command (IC/Comms/Scribe)',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://response.pagerduty.com/',
      referenceSource: 'PagerDuty IR Guide',
      objective: {
        vi: 'Thực hành khởi tạo incident channel, phân vai IC/Comms/Scribe, viết bản tin status page đầu tiên (5 phút đầu) và mẫu bàn giao ca trực súc tích.',
        en: 'Practice declaring a SEV1 incident, assigning IC/Comms/Scribe roles, drafting the first 5-minute status update, and authoring a crisp shift-handoff brief.',
      },
      environment: 'Incident runbook template · Markdown',
      prerequisites: [
        { vi: 'Hiểu phân cấp mức độ nghiêm trọng SEV1–SEV4.', en: 'Know your organization’s SEV1–SEV4 severity definitions.' },
        { vi: 'Đọc phần IC / Comms / Scribe trong hướng dẫn PagerDuty.', en: 'Reviewed the IC / Comms / Scribe roles from PagerDuty’s IR guide.' },
      ],
      steps: [
        { vi: 'Viết mẫu khai báo SEV1 chứa: Tác động người dùng, Giờ bắt đầu (UTC), IC, Comms Lead, Scribe và link war-room.', en: 'Complete the SEV1 declaration header: customer impact, UTC start, IC, Comms Lead, Scribe, and bridge link.' },
        { vi: 'Soạn bản tin status page không jargon kỹ thuật dài dòng: cái gì hỏng, ai bị ảnh hưởng, hành động đang làm, giờ cập nhật tiếp theo (+15m).', en: 'Draft a plain-English external status update: symptom, affected users, active mitigation, and next update timestamp (+15m).' },
        { vi: 'Ghi log 4 giả thuyết song song (each assigned to one responder, 5m timebox) để loại trừ tranh cãi tự phát.', en: 'Assign three non-overlapping hypotheses to named responders with explicit 5-minute timeboxes.' },
        { vi: 'Viết mẫu handoff 5 dòng khi đổi ca trực sau 2 giờ.', en: 'Draft a concise five-line handoff summary for an incoming IC.' },
      ],
      configSkeleton: {
        filename: 'sre/incidents/sev1-template.md',
        language: 'markdown',
        code: `# SEV1 Incident — Checkout 5xx Outage
- **Start (UTC):** 2027-09-22T09:12Z | **Status:** Mitigating
- **Impact:** ~38% of checkout POST requests returning HTTP 502/504
- **IC:** @alice (no keyboard) | **Comms:** @bob | **Scribe:** @carol

## External Status Update (Posted 09:17Z)
We are investigating elevated checkout errors affecting some users.
Our team is executing a rollback now. Next update by **09:32Z**.

## Active Hypotheses (5m timebox)
1. [@dave] Recent deploy v4.12 connection pool regression -> check rollback
2. [@eve] Primary RDS CPU/lock saturation -> check CloudWatch/pg_stat_activity
3. [@frank] Upstream payment gateway timeout -> check outbound span latency

## Handoff Summary
- Confirmed: Rollback v4.11 started 09:18Z; error rate dropped 38% -> 4%.
- Open Risk: Verify no duplicate charges for queued webhooks.
- Next Check: Confirm 5m error ratio < 0.1% for 15m before lowering SEV.`,
      },
      verificationChecks: [
        {
          command: 'grep -E "IC:|Comms:|Scribe:|Next update" sre/incidents/sev1-template.md',
          expected: { vi: 'Đầy đủ 3 vai trò Incident Command và cam kết giờ cập nhật tiếp theo.', en: 'All three IC roles and explicit next-update timestamp are present.' },
        },
        {
          command: 'grep -q "Mitigating" sre/incidents/sev1-template.md && grep -q "timebox" sre/incidents/sev1-template.md',
          expected: { vi: 'Trạng thái rõ ràng và các giả thuyết được đóng khung thời gian.', en: 'Includes clear state tracking and timeboxed investigation tracks.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Làm gì khi lãnh đạo/PM vào thẳng war-room hỏi dồn "bao giờ xong?" gây phân tâm kỹ sư sửa lỗi?', en: 'How should the IC handle executives asking "ETA?" repeatedly inside the debugging channel?' },
          answer: { vi: 'Chuyển hướng mọi câu hỏi stakeholder sang **Comms Lead** trên một kênh riêng (vd `#inc-comms`) với lịch báo cáo đều mỗi 15 phút để kỹ sư tập trung 100% khôi phục.', en: 'Politely route stakeholder questions to the **Comms Lead** in a dedicated update channel on a 15-minute cadence, shielding responders from interruption.' },
        },
        {
          question: { vi: 'Khi nào được phép hạ cấp (resolve) sự cố?', en: 'When is it safe to declare a SEV1 resolved?' },
          answer: { vi: 'Chỉ khi SLI quay về bình thường và giữ ổn định ít nhất 15–30 phút (không chỉ là bấm nút rollback), kèm ghi nhận backlog/queue đã xả hết.', en: 'Only after user-facing SLIs stay healthy for 15–30 sustained minutes and retry queues/backlogs drain back to baseline.' },
        },
      ],
      tools: ['do-tool-sre-slo'],
      hint: {
        vi: 'Tránh cam kết ETA chính xác khi chưa xác định được nguyên nhân — luôn hẹn giờ **cập nhật thông tin tiếp theo**.',
        en: 'Never promise a speculative fix ETA; promise the exact timestamp of your **next status update**.',
      },
      edgeCases: [
        { vi: 'Hai kỹ sư cùng chạy `rollback` hoặc `terraform apply` đè lên nhau do thiếu lệnh tập trung qua IC.', en: 'Duplicate uncoordinated mitigations worsen outages when responders bypass IC sign-off.' },
        { vi: 'Dùng giờ địa phương khác nhau (ICT vs PST vs UTC) khiến timeline postmortem lệch 7–14 tiếng.', en: 'Mixing local timezones scrambles incident timelines; mandate ISO-8601 UTC everywhere.' },
        { vi: 'Quên lưu lại bằng chứng (dump log, screenshot graph) trước khi restart pod xóa sạch dấu vết root cause.', en: 'Capture diagnostic snapshots and logs before destructive restarts wipe forensic evidence.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w13-blameless-postmortem',
      day: 3,
      title: 'Drill: Convert a Raw Outage Timeline into a Blameless Postmortem',
      difficulty: 'Easy',
      pattern: 'Blameless Postmortem & DR',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://github.com/danluu/post-mortems',
      referenceSource: 'danluu/post-mortems',
      objective: {
        vi: 'Biến một ghi chú sự cố đầy ngôn từ đổ lỗi ("dev A quên test") thành tài liệu Blameless Postmortem tập trung vào yếu tố hệ thống và action items có owner rõ ràng.',
        en: 'Rewrite a blame-heavy outage summary into a structured blameless postmortem centered on systemic contributing factors and owned action items.',
      },
      environment: 'Markdown template · Git PR review workflow',
      prerequisites: [
        { vi: 'Đọc qua 1–2 báo cáo sự cố thật trong kho `danluu/post-mortems`.', en: 'Skimmed one or two real outage reports from `danluu/post-mortems`.' },
        { vi: 'Hiểu nguyên lý "human error is a symptom, not a root cause".', en: 'Understand why "human error" is a starting point rather than a root cause.' },
      ],
      steps: [
        { vi: 'Mở đầu bằng Summary: khoảng thời gian UTC, % người dùng bị ảnh hưởng, % error budget tiêu hao.', en: 'Write an executive summary capturing UTC duration, impacted users, and % error budget consumed.' },
        { vi: 'Thay mọi câu "X quên làm Y" bằng câu hỏi hệ thống "Cơ chế tự động nào đã thiếu khiến một thao tác đơn lẻ có thể làm sập prod?".', en: 'Replace every "engineer forgot X" sentence with the missing automated safeguard that allowed a single slip to hit production.' },
        { vi: 'Thêm mục "Where we got lucky" (những điểm may mắn cần biến thành thiết kế chuẩn) và "What went well".', en: 'Include "What went well" and "Where we got lucky" sections to expose fragile near-misses.' },
        { vi: 'Chốt tối đa 4 Action Items cụ thể (Prevent / Detect / Mitigate) có `owner`, `priority` (P0/P1) và `due_date`.', en: 'List up to four concrete action items (Prevent / Detect / Mitigate) each with an owner, priority, and target date.' },
      ],
      configSkeleton: {
        filename: 'sre/postmortems/2027-09-22-checkout-pool.md',
        language: 'markdown',
        code: `# Postmortem: Checkout 504 Outage (2027-09-22)
- **Severity:** SEV1 | **Duration:** 14 min (09:12Z–09:26Z)
- **Error Budget Burn:** 64.8% of 30-day budget (99.95% SLO)

## Contributing Factors (Systemic)
1. **No canary gate:** Release v4.12 scaled to 100% traffic immediately, skipping progressive health checks.
2. **Missing pool cap validation:** Default ORM pool size (100/pod × 12 pods = 1,200) exceeded RDS \`max_connections\` (400).
3. **Slow rollback trigger:** On-call waited for manual confirmation instead of automated Argo/ECS circuit breaker.

## Action Items
| ID | Type | Action | Owner | Priority | Due |
| --- | --- | --- | --- | --- | --- |
| AI-1 | Prevent | Add CI check capping \`pool * max_replicas <= 0.8 * max_conn\` | @dave | P0 | 2027-09-29 |
| AI-2 | Mitigate | Enable 10% canary + auto-rollback on >1% 5xx | @alice | P0 | 2027-10-03 |
| AI-3 | Detect | Add \`db_pool_saturation > 80%\` ticket alert | @eve | P1 | 2027-10-06 |`,
      },
      verificationChecks: [
        {
          command: 'grep -E "AI-1|AI-2|P0|Prevent|Mitigate" sre/postmortems/2027-09-22-checkout-pool.md',
          expected: { vi: 'Action items phân nhóm Prevent/Detect/Mitigate kèm P0/P1 rõ ràng.', en: 'Action items categorize Prevent/Detect/Mitigate with explicit priority levels.' },
        },
        {
          command: '! grep -iqE "careless|stupid|his fault|her fault|forgot to" sre/postmortems/2027-09-22-checkout-pool.md',
          expected: { vi: 'Exit code `0` — ngôn từ hoàn toàn khách quan, không đổ lỗi cá nhân.', en: 'Exit code `0` — zero blameful phrasing anywhere in the write-up.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Nên gửi link postmortem trong vòng bao lâu sau khi khắc phục sự cố?', en: 'How quickly should the postmortem draft circulate after resolution?' },
          answer: { vi: 'Bản nháp trong **24–48 giờ** khi trí nhớ và log còn mới nguyên; buổi review toàn team diễn ra trong vòng 5 ngày làm việc.', en: 'Draft within **24–48 hours** while logs and memories are fresh, and run the group review within five business days.' },
        },
        {
          question: { vi: 'Làm sao đảm bảo action items P0 không bị chìm vào backlog?', en: 'How do teams keep P0 postmortem action items from rotting in the backlog?' },
          answer: { vi: 'Đưa thẳng vào sprint hiện tại, review tiến độ hàng tuần tại buổi họp SRE/Engineering và khóa tạm feature mới nếu P0 quá hạn khi budget thấp.', en: 'Schedule P0 items straight into the active sprint, review status weekly, and tie overdue P0s to error-budget release reviews.' },
        },
      ],
      tools: ['do-tool-sre-slo'],
      hint: {
        vi: 'Tránh các mục action item quá chung chung kiểu "viết thêm test" — hãy nêu chính xác test nào sẽ chặn đúng lỗi đã xảy ra.',
        en: 'Avoid vague actions like "write more tests" — specify the exact automated check that blocks this failure class.',
      },
      edgeCases: [
        { vi: 'Để lọt thông tin nhạy cảm (stack trace chứa secret hoặc tên khách hàng) vào postmortem chia sẻ toàn công ty.', en: 'Scrub credentials, customer PII, and raw tokens before sharing postmortems widely.' },
        { vi: 'Chỉ đổ lỗi cho nhà cung cấp bên thứ ba (vd "AWS chậm") mà bỏ qua việc hệ thống thiếu timeout/retry/multi-AZ.', en: 'Blaming a third-party vendor ignores missing timeouts, fallbacks, or multi-AZ isolation under your control.' },
        { vi: 'Không theo dõi xu hướng lặp lại giữa các postmortem trong quý để thấy lỗ hổng mang tính hệ thống.', en: 'Review postmortems quarterly to uncover recurring architectural themes rather than treating each outage in isolation.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w13-backup-restore-rpo-rto',
      day: 4,
      title: 'Lab: Automate Verified Postgres Backup & Timed Restore Drill',
      difficulty: 'Hard',
      pattern: 'Blameless Postmortem & DR',
      exerciseType: 'lab',
      timeboxMinutes: 40,
      referenceUrl: 'https://sre.google/sre-book/table-of-contents/',
      referenceSource: 'Google SRE Book',
      objective: {
        vi: 'Viết script backup Postgres an toàn (`set -Eeuo pipefail`, checksum SHA-256, kiểm tra kích thước tối thiểu) và script restore tự động vào container DB tạm để đo RTO thật.',
        en: 'Write a fail-fast PostgreSQL backup script (`set -Eeuo pipefail`, SHA-256 checksum, min-size guard) plus an automated ephemeral restore verifier that benchmarks real RTO.',
      },
      environment: 'PostgreSQL 16 (`pg_dump`/`pg_restore`) · Docker · Bash + ShellCheck',
      prerequisites: [
        { vi: 'Hiểu `set -Eeuo pipefail` và xử lý file tạm bằng `trap` từ Tuần 4.', en: 'Comfortable with strict Bash (`set -Eeuo pipefail` and `trap`) from Week 4.' },
        { vi: 'Phân biệt định dạng custom `pg_dump -Fc` với plain SQL dump.', en: 'Know why custom-format `pg_dump -Fc` supports parallel, selective `pg_restore`.' },
      ],
      steps: [
        { vi: 'Dùng `pg_dump --format=custom` ghi vào file tạm (chỉ đổi tên/upload sau khi thành công), kiểm tra file > `MIN_BYTES` và tạo file `.sha256`.', en: 'Dump with `pg_dump --format=custom` into a temp path, assert file size exceeds `MIN_BYTES`, and emit a `.sha256` checksum.' },
        { vi: 'Tạo script restore kiểm tra `sha256sum -c` trước khi nạp vào DB sạch (`createdb`), ghi lại thời gian `SECONDS` làm RTO thực tế.', en: 'Verify `sha256sum -c`, restore into a fresh test database, and log elapsed `SECONDS` as measured RTO.' },
        { vi: 'Chạy truy vấn xác nhận dữ liệu (vd `SELECT count(*) FROM orders`) thay vì chỉ tin exit code của `pg_restore`.', en: 'Run a sanity SQL assertion (e.g., row count + latest timestamp) rather than trusting `pg_restore` exit code alone.' },
        { vi: 'Quét tĩnh cả 2 script bằng `bash -n` và `shellcheck`.', en: 'Validate both scripts with `bash -n` and `shellcheck`.' },
      ],
      configSkeleton: {
        filename: 'scripts/verify-pg-restore.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -Eeuo pipefail

DUMP_FILE="\${1:?usage: $0 <backup.dump> <sha256-file>}"
SHA_FILE="\${2:?missing sha256 file}"
VERIFY_DB="restore_drill_\${RANDOM}"
PG_HOST="\${PGHOST:-127.0.0.1}"

cleanup() {
  dropdb --if-exists -h "$PG_HOST" "$VERIFY_DB" >/dev/null 2>&1 || true
}
trap cleanup EXIT

SECONDS=0
sha256sum -c "$SHA_FILE"
[[ "$(stat -c%s "$DUMP_FILE")" -gt 1024 ]] || { echo "dump unexpectedly tiny" >&2; exit 1; }

createdb -h "$PG_HOST" "$VERIFY_DB"
pg_restore --no-owner --exit-on-error -h "$PG_HOST" -d "$VERIFY_DB" "$DUMP_FILE"

ROW_COUNT="$(psql -h "$PG_HOST" -d "$VERIFY_DB" -tAc "SELECT count(*) FROM orders;")"
echo "RESTORE_OK rows=\${ROW_COUNT} rto_seconds=\${SECONDS}"`,
      },
      verificationChecks: [
        {
          command: 'bash -n scripts/verify-pg-restore.sh && shellcheck scripts/verify-pg-restore.sh',
          expected: { vi: 'Không lỗi cú pháp hay cảnh báo ShellCheck.', en: 'Zero syntax errors or ShellCheck warnings.' },
        },
        {
          command: 'grep -E "set -Eeuo pipefail|sha256sum -c|--exit-on-error" scripts/verify-pg-restore.sh',
          expected: { vi: 'Bắt buộc cả 3 lớp bảo vệ: fail-fast pipe, kiểm tra checksum và dừng khi lỗi SQL.', en: 'Confirms all three integrity guards: `pipefail`, checksum check, and `--exit-on-error`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao phải truyền cờ `--exit-on-error` cho `pg_restore`?', en: 'Why pass `--exit-on-error` to `pg_restore`?' },
          answer: { vi: 'Mặc định `pg_restore` vẫn cố chạy tiếp khi gặp lỗi bảng/quyền và đôi lúc chỉ log cảnh báo — `--exit-on-error` đảm bảo bản drill báo fail ngay nếu 1 bảng hỏng.', en: 'By default `pg_restore` continues past SQL errors; `--exit-on-error` forces immediate failure the moment any object fails to restore.' },
        },
        {
          question: { vi: 'Cơ chế nào đáp ứng `RPO <= 5 phút` khi DB lớn 400 GB (không thể `pg_dump` mỗi 5 phút)?', en: 'How do you hit `RPO <= 5 min` on a 400 GB database where `pg_dump` takes 30 minutes?' },
          answer: { vi: 'Dùng **continuous WAL archiving / PITR** (như pgBackRest, Barman hoặc RDS automated backups) kết hợp base backup hàng ngày và đẩy WAL liên tục sang S3.', en: 'Switch to **continuous WAL archiving / PITR** (RDS PITR, pgBackRest, or Barman) pairing daily base backups with continuous S3 WAL shipping.' },
        },
      ],
      tools: ['do-tool-bash-python', 'do-tool-sre-slo'],
      hint: {
        vi: 'Trên macOS BSD dùng `stat -f%z` thay cho `stat -c%s` của GNU Linux — nhớ ghi rõ OS target trong environment.',
        en: 'GNU Linux uses `stat -c%s` whereas macOS BSD uses `stat -f%z` — verify target runner OS in CI.',
      },
      edgeCases: [
        { vi: 'Không có `trap cleanup EXIT` khiến mỗi lần drill để sót 1 database test hàng chục GB làm đầy ổ đĩa.', en: 'Missing `trap cleanup EXIT` leaves multi-GB test databases piling up after failed drills.' },
        { vi: 'Chỉ khôi phục dữ liệu bảng mà quên verify extension/role/trigger khiến app vẫn lỗi khi trỏ sang DB mới.', en: 'Missing extensions, sequences, or grants break apps after restore even when table rows match.' },
        { vi: 'Lưu key giải mã KMS cùng account với bucket backup khiến mất cả đôi khi account bị xâm nhập.', en: 'Keeping backup buckets and KMS keys solely inside one account risks losing both together.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w13-db-failover-simulation',
      day: 5,
      title: 'Incident: On-Call Primary Database Failover Simulation',
      difficulty: 'Hard',
      pattern: 'Incident Command (IC/Comms/Scribe)',
      exerciseType: 'incident',
      timeboxMinutes: 35,
      referenceUrl: 'https://sre.google/workbook/table-of-contents/',
      referenceSource: 'Google SRE Workbook',
      objective: {
        vi: 'Mô phỏng sự cố primary DB mất phản hồi: đo thời gian phát hiện (MTTD), kích hoạt failover có kiểm soát, làm sạch stale DNS/connection pool và xác minh ghi/đọc sau chuyển đổi.',
        en: 'Simulate primary database loss: measure detection time (MTTD), execute controlled failover, clear stale DNS/pool connections, and validate read/write health post-promotion.',
      },
      environment: 'PostgreSQL / AWS RDS Multi-AZ CLI · curl · Bash',
      prerequisites: [
        { vi: 'Hiểu cơ chế DNS TTL khi RDS/Patroni promote standby lên làm primary.', en: 'Understand DNS TTL and read-only guard behavior during primary promotion.' },
        { vi: 'Nắm quy trình kiểm tra `pg_is_in_recovery()` trên PostgreSQL.', en: 'Know how `pg_is_in_recovery()` identifies read-only standbys vs writable primaries.' },
      ],
      steps: [
        { vi: 'Ghi mốc thời gian `T0`, theo dõi script probe ghi/đọc định kỳ 1s/lần để đo chính xác downtime của app khi failover diễn ra.', en: 'Record `T0` and run a 1s read/write synthetic probe to measure exact observed failover outage duration.' },
        { vi: 'Xác minh endpoint hiện tại đã thoát chế độ read-only (`SELECT pg_is_in_recovery();` trả về `f`).', en: 'Confirm the promoted endpoint exited recovery mode (`SELECT pg_is_in_recovery();` returns `f`).' },
        { vi: 'Kiểm tra app pod có tự mở lại connection pool sau lỗi `read-only transaction` hay bị kẹt IP cũ (cần rolling restart nếu cache DNS vô hạn).', en: 'Verify apps shed stale TCP sockets to the old primary IP (trigger rolling restart only if DNS caching pinned stale entries).' },
        { vi: 'Ghi lại MTTD, MTTR, mất gói dữ liệu (RPO thực tế) và các điểm ma sát vào báo cáo game-day.', en: 'Log actual MTTD, MTTR, observed data loss, and reconnection friction into the game-day report.' },
      ],
      configSkeleton: {
        filename: 'scripts/db-failover-probe.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

DB_URL="\${1:?usage: $0 postgres://user:pass@host:5432/app}"
INTERVAL="\${2:-1}"

echo "ts_utc,in_recovery,status"
while true; do
  TS="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  if RESULT="$(psql "$DB_URL" -v ON_ERROR_STOP=1 -tAc "SELECT pg_is_in_recovery();" 2>/dev/null)"; then
    STATE="OK"
    [[ "$RESULT" == "t" ]] && STATE="READ_ONLY_STANDBY"
    echo "\${TS},\${RESULT},\${STATE}"
  else
    echo "\${TS},err,UNREACHABLE"
  fi
  sleep "$INTERVAL"
done`,
      },
      verificationChecks: [
        {
          command: 'bash -n scripts/db-failover-probe.sh && shellcheck scripts/db-failover-probe.sh',
          expected: { vi: 'Pass cú pháp và ShellCheck sạch lỗi.', en: 'Passes `bash -n` and `shellcheck` cleanly.' },
        },
        {
          command: 'grep -q "pg_is_in_recovery" scripts/db-failover-probe.sh',
          expected: { vi: 'Phát hiện rõ trạng thái standby read-only so với primary writable.', en: 'Explicitly differentiates read-only standbys from writable primaries.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao sau khi RDS failover xong 5 phút mà 2/10 pod vẫn báo lỗi `cannot execute INSERT in a read-only transaction`?', en: 'Why do 2 out of 10 app pods still throw `read-only transaction` five minutes after failover?' },
          answer: { vi: 'Connection pool giữ TCP socket cũ (hoặc JVM/Node cache DNS quá lâu) vẫn trỏ vào primary cũ đã bị hạ xuống standby. Cấu hình `maxLifetime` ngắn (vd 5 phút), `connect_timeout` chặt và kiểm tra DNS TTL.', en: 'Long-lived pool sockets or aggressive DNS caching pinned those pods to the demoted node. Shorten pool `maxLifetime`, set tight timeouts, and disable infinite DNS caching.' },
        },
        {
          question: { vi: 'Đâu là rủi ro nguy hiểm nhất nếu tự dựng primary/standby mà thiếu fencing (STONITH)?', en: 'What is the biggest danger in self-managed DB failover lacking proper fencing?' },
          answer: { vi: '**Split-brain**: cả 2 node cùng tưởng mình là primary và nhận ghi dữ liệu song song gây xung đột dữ liệu không thể gộp sạch.', en: '**Split-brain**: both nodes believe they are primary and accept divergent writes that cannot be merged cleanly.' },
        },
      ],
      tools: ['do-tool-sre-slo', 'do-tool-bash-python'],
      hint: {
        vi: 'Luôn thực hiện failover game-day đầu tiên trên môi trường staging có tải tương tự trước khi hẹn lịch chạy giờ thấp điểm trên prod.',
        en: 'Rehearse failover game-days in staging under synthetic load before scheduling off-peak production windows.',
      },
      edgeCases: [
        { vi: 'Bỏ quên kiểm tra replication lag trước khi promote có kiểm soát dẫn đến mất các giao dịch cuối.', en: 'Promoting without checking replication lag risks dropping recent committed writes.' },
        { vi: 'Thư viện kết nối không set `connect_timeout` khiến thread treo vĩnh viễn khi IP cũ chết đen.', en: 'Missing `connect_timeout` values stall worker threads indefinitely during hard primary outages.' },
        { vi: 'Chú ý không in mật khẩu `DB_URL` ra log stdout hay commit vào lịch sử shell.', en: 'Pass DB credentials via `.pgpass` or `PGPASSWORD` from secrets rather than logging raw URLs.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w13-slo-burnrate-dr-capstone',
      day: 6,
      title: 'Lab: Complete SLO + Burn-Rate Alerting + DR Restore Drill',
      difficulty: 'Hard',
      pattern: 'Blameless Postmortem & DR',
      exerciseType: 'lab',
      timeboxMinutes: 60,
      referenceUrl: 'https://sre.google/workbook/alerting-on-slos/',
      referenceSource: 'Google SRE Workbook',
      objective: {
        vi: 'Kết nối trọn vòng SRE: file đặc tả SLO, rule Alertmanager multi-window kèm test `promtool test rules`, kịch bản backup/restore tự động đo RTO và runbook ngắn.',
        en: 'Ship a complete SRE reliability loop: SLO spec, multi-window alerts verified by `promtool test rules`, automated backup/restore drill measuring RTO, and a linked runbook.',
      },
      environment: 'Prometheus (`promtool`) · PostgreSQL / Docker · Bash',
      prerequisites: [
        { vi: 'Hoàn thành các bài tập SLO, burn-rate, IC, postmortem và restore trong Tuần 13.', en: 'Completed Week 13’s SLO, burn-rate, IC, postmortem, and backup-verification labs.' },
        { vi: 'Biết viết unit test YAML cho `promtool test rules`.', en: 'Understand synthetic time-series tests under `promtool test rules`.' },
      ],
      steps: [
        { vi: 'Viết file test `slo-burn-rate_test.yml` bơm dữ liệu lỗi `2.0%` liên tục 65 phút để khẳng định `CheckoutErrorBudgetFastBurn` nổ đúng lúc.', en: 'Create `slo-burn-rate_test.yml` injecting a `2.0%` error ratio across 65 minutes and assert `CheckoutErrorBudgetFastBurn` fires.' },
        { vi: 'Thêm test case thứ hai giả lập lỗi tụt về `0.0%` trong 10 phút sau đó để khẳng định alert tự động clear (không kêu treo).', en: 'Add a recovery series dropping errors back to `0.0%` for 10 minutes and assert the fast-burn alert clears cleanly.' },
        { vi: 'Ghép bước chạy backup + `verify-pg-restore.sh` vào lịch weekly CI/CronJob và ghi metrics `backup_last_restore_timestamp_seconds` + `backup_restore_duration_seconds`.', en: 'Schedule weekly backup + `verify-pg-restore.sh` publishing `backup_last_restore_timestamp_seconds` and `backup_restore_duration_seconds` metrics.' },
        { vi: 'Chạy toàn bộ `promtool test rules` + `shellcheck` và ghi kết quả RTO thực tế đối chiếu với mục tiêu.', en: 'Run `promtool test rules` and `shellcheck`, then record benchmarked RTO against your target SLA.' },
      ],
      configSkeleton: {
        filename: 'sre/alerts/slo-burn-rate_test.yml',
        language: 'yaml',
        code: `rule_files:
  - slo-burn-rate.yml
evaluation_interval: 1m

tests:
  - interval: 1m
    input_series:
      - series: 'job:http_error_ratio:rate1h{job="checkout"}'
        values: '0.02x65 0.01x5 0.00x10'
      - series: 'job:http_error_ratio:rate5m{job="checkout"}'
        values: '0.02x65 0.00x15'
    alert_rule_test:
      - eval_time: 60m
        alertname: CheckoutErrorBudgetFastBurn
        exp_alerts:
          - exp_labels:
              severity: page
              service: checkout
            exp_annotations:
              summary: "Checkout fast burn >14.4x (2% error budget/hour)"
              runbook_url: "https://runbooks.internal/checkout/slo-burn"
      - eval_time: 75m
        alertname: CheckoutErrorBudgetFastBurn
        exp_alerts: []`,
      },
      verificationChecks: [
        {
          command: 'promtool test rules sre/alerts/slo-burn-rate_test.yml',
          expected: { vi: 'Xuất `SUCCESS` — alert nổ tại `60m` và tự clear sạch tại `75m`.', en: 'Outputs `SUCCESS` — fast-burn alert fires at `60m` and clears cleanly at `75m`.' },
        },
        {
          command: 'shellcheck scripts/verify-pg-restore.sh scripts/db-failover-probe.sh',
          expected: { vi: 'Exit code `0` — toàn bộ script DR sạch lỗi tĩnh.', en: 'Exit code `0` — all DR scripts pass static analysis.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao test tại `eval_time: 75m` cần xác nhận `exp_alerts: []`?', en: 'Why explicitly test `exp_alerts: []` at `eval_time: 75m`?' },
          answer: { vi: 'Để chứng minh lợi thế thật của cặp cửa sổ dài + ngắn: lỗi hết là cảnh báo tắt ngay chứ không giam on-call suốt cả giờ.', en: 'It proves paired long/short windows actually recover fast instead of keeping on-call paged for an extra hour.' },
        },
        {
          question: { vi: 'Nên đặt alert thế nào cho chính job diễn tập restore?', en: 'How should you alert on the weekly restore-drill job itself?' },
          answer: { vi: 'Dùng dead-man’s switch: cảnh báo `time() - backup_last_restore_timestamp_seconds > 8 * 86400` để phát hiện ngay nếu job lặng lẽ không chạy.', en: 'Alert on staleness (`time() - backup_last_restore_timestamp_seconds > 8 * 86400`) so silent scheduler skips always page.' },
        },
      ],
      tools: ['do-tool-sre-slo', 'do-tool-otel-prom', 'do-tool-bash-python'],
      hint: {
        vi: 'Nếu `exp_annotations` không khớp 1 dấu cách hay ký tự, `promtool test rules` sẽ báo diff chi tiết — giữ chuỗi annotation ngắn và khớp tuyệt đối.',
        en: '`promtool test rules` diffs annotation strings byte-for-byte — copy exact `summary` and `runbook_url` text from the rule file.',
      },
      edgeCases: [
        { vi: 'Chạy `promtool test rules` ở CI giúp chặn PR vô tình gõ sai `0.001` thành `0.01` làm alert điếc suốt tháng.', en: 'Running `promtool test rules` in CI catches typos like `0.01` vs `0.001` before silent alert regressions ship.' },
        { vi: 'Restore drill chỉ test DB rỗng 5 MB sẽ cho RTO ảo — test trên snapshot ẩn danh hóa sát kích thước thật.', en: 'Testing restores against tiny 5 MB fixtures hides multi-hour RTO reality; benchmark anonymized production-sized dumps.' },
        { vi: 'Gắn runbook trong repo gần code để kỹ sư sửa service luôn cập nhật bước xử lý sự cố đồng thời.', en: 'Co-locate runbooks in Git beside service manifests so operational steps evolve alongside code.' },
      ],
    },
  ],
});
