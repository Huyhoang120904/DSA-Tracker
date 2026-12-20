import { defineWeek, type DesignLesson } from '@/content/schema';

export const week15 = defineWeek<DesignLesson>({
  week: 15,
  phase: 5,
  title: {
    vi: 'Mock phỏng vấn bấm giờ',
    en: 'Timed Mocks',
  },
  subtitle: {
    vi: '7 buổi mock mù 45 phút hoàn chỉnh theo khung Hello Interview.',
    en: 'Seven blind 45-minute end-to-end mock interviews following the Hello Interview framework.',
  },
  shortLabel: {
    vi: 'Mock 45 phút & Ngày phỏng vấn',
    en: '45-Min Mocks & Playbook',
  },
  topicKey: 'Timed Mocks',
  focusPatterns: ['45-Min Pacing', 'Requirements First', 'Proactive Deep Dives', 'Failure-Mode Wrap-up'],
  prerequisites: [10, 13, 14],
  mindmap: { cx: 380, y: 1002 },
  resourceIds: [
    'sd-hello-delivery',
    'sd-hello-breakdowns',
    'sd-roadmap-sh',
    'sd-excalidraw',
    'sd-tih-behavioral',
    'sd-primer',
    'sd-sre-slo',
  ],
  capsule: {
    title: {
      vi: 'Checklist & Kịch bản ngày phỏng vấn',
      en: 'Interview-Day Playbook & Pacing Checklist',
    },
    category: 'Behavioral',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Canh giờ chặt chẽ: Req 5p · Entities 2p · API 5p · High-Level Design 15p · Deep Dives 15p · Wrap-up 3p.',
        en: 'Timebox strictly: Req 5m · Core Entities 2m · API 5m · High-Level Design 15m · Deep Dives 15m · Wrap-up 3m.',
      },
      {
        vi: 'Vẽ sớm các khối có nhãn rõ ràng (client, LB/gateway, service, DB, cache, queue) và thuyết minh luồng dữ liệu trái → phải.',
        en: 'Draw clean labeled boxes early (client, LB/gateway, services, DB, cache, queue) and narrate data flow left-to-right.',
      },
      {
        vi: 'Hỏi xác nhận với interviewer trước khi đào sâu: "Em thấy 2 bottleneck lớn là X và Y. Mình đi sâu X trước nhé?"',
        en: 'Check in with the interviewer before diving deep: "I see two hard bottlenecks — X and Y. Should we tackle X first?"',
      },
      {
        vi: 'Giữ lại 3 phút cuối để nói về observability, failure modes và phần nào ship trước ở v1 so với v2.',
        en: 'Reserve the last 3 minutes to mention observability, failure modes, and what you would ship first in v1 vs v2.',
      },
    ],
    interviewPrompt: {
      vi: 'Thực hành mở đầu 60 giây cho mọi đề bài: chốt FR/NFR, nêu giả định tải và phác kế hoạch vẽ sơ đồ.',
      en: 'Run a 60-second opening for any prompt: confirm FR/NFR, state scale assumptions, and preview your diagram plan.',
    },
    resourceIds: ['sd-hello-delivery', 'sd-tih-behavioral', 'sd-excalidraw'],
  },
  theory: {
    readMinutes: 15,
    diagramKey: 12,
    mentalModel: {
      vi: 'Tuần cuối không còn là học lý thuyết mới — đây là giai đoạn rèn nhịp thời gian, sự bình tĩnh và khả năng điều phối cuộc hội thoại 45 phút. Coi interviewer như đồng đội đang cùng vẽ bảng trắng: đi nhanh phần cơ bản (Req 5p · Entities 2p · API 5p), dựng xong HLD chạy được trước phút 27, rồi chủ động đề xuất 2–3 điểm nghẽn thú vị nhất để cùng đào sâu trong 15 phút cuối.',
      en: 'Week 15 is not for cramming new theory—it trains pacing, composure, and collaborative whiteboarding inside a strict 45-minute clock. Treat the interviewer as a teammate: clear the basics swiftly (Req 5m · Entities 2m · API 5m), land a working HLD by minute 27, then proactively steer the final 15 minutes into the 2–3 hardest bottlenecks.',
    },
    analogy: {
      vi: 'Giống phi công bay mô phỏng trước ngày thi sát hạch: không có tình huống bất ngờ nào trong bài thật khiến bạn hoảng loạn vì bạn đã tự tay xử lý hết dưới áp lực đồng hồ đếm ngược.',
      en: 'Like a pilot running full-motion simulator drills before a checkride: clock pressure stops feeling scary once you have practiced navigating unexpected follow-ups end to end.',
    },
    diagramCaption: {
      vi: 'Đồng hồ phân bổ 45 phút theo Hello Interview Delivery Framework: 0–5 Req · 5–7 Entities · 7–12 API · 12–27 HLD · 27–42 Deep Dives · 42–45 Wrap-up.',
      en: '45-minute mock interview clock mapped to the Hello Interview framework: 0–5 Req · 5–7 Entities · 7–12 API · 12–27 HLD · 27–42 Deep Dives · 42–45 Wrap-up.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Phút 0–5: Đề bài rộng, mơ hồ ("Design Twitter" / "Design S3")',
          en: 'Min 0–5: Broad, ambiguous prompt ("Design Twitter" / "Design S3")',
        },
        pattern: 'Scope 3–4 FR + 3–4 NFR + Numbers',
        complexity: 'High leverage · Sets grading rubric',
        why: {
          vi: 'Chốt phạm vi sớm giúp tránh vẽ thừa những tính năng interviewer không quan tâm (vd quảng cáo, đăng ký tài khoản).',
          en: 'Tight scoping prevents burning 20 minutes on features the interviewer does not care about (auth, ads, settings).',
        },
      },
      {
        signal: {
          vi: 'Phút 12–27: Cần một sơ đồ chạy xuyên suốt trước khi tối ưu',
          en: 'Min 12–27: Need an end-to-end working diagram before optimizing',
        },
        pattern: 'MVP HLD First, Scale Second',
        complexity: 'Prevents half-finished boxes',
        why: {
          vi: 'Một hệ thống đơn giản chạy được 100% luồng ăn điểm cao hơn hẳn 10 mảnh Redis/Kafka rời rạc chưa nối dây.',
          en: 'A clean, complete end-to-end flow always scores higher than half-wired Kafka/Redis boxes left dangling at minute 40.',
        },
      },
      {
        signal: {
          vi: 'Phút 27–42: Đánh giá Senior/Staff qua điểm nghẽn thật',
          en: 'Min 27–42: Senior/Staff differentiation via hard bottlenecks',
        },
        pattern: '2–3 Targeted Deep Dives with Trade-offs',
        complexity: 'Shows depth & judgment',
        why: {
          vi: 'Thay vì đợi interviewer hỏi, hãy chỉ vào điểm yếu nhất trên hình (hot celebrity, double booking, metadata hotspot) và so sánh 2 phương án.',
          en: 'Call out the weakest link in your own diagram first, compare two concrete alternatives, and defend your pick with numbers.',
        },
      },
      {
        signal: {
          vi: 'Bị kẹt giữa chừng hoặc nhận câu hỏi phản biện bất ngờ',
          en: 'Stuck mid-interview or hit with a challenging pushback',
        },
        pattern: 'Restate Constraint → Think Aloud → Pivot',
        complexity: 'Keeps collaboration strong',
        why: {
          vi: 'Interviewer gợi ý không phải vì bạn trượt — họ đang kiểm tra khả năng tiếp thu và hiệu chỉnh thiết kế theo ràng buộc mới.',
          en: 'Pushback is a feature, not a fail signal—it tests whether you adapt calmly when real-world constraints shift.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Kịch bản tự kiểm tra 45 phút cho cả 7 bài Mock tuần 15',
        en: '45-Minute Timed Mock Runbook (Week 15 Capstone)',
      },
      code: `00:00 - 05:00 | Requirements & Scale
  - Confirm top 3-4 FRs (out-of-scope explicitly listed!)
  - State NFRs: Read/Write ratio, consistency model, p99 latency, durability, QPS.
  - Back-of-envelope: only compute numbers that CHANGE an architecture decision.

05:00 - 07:00 | Core Entities
  - List 3-5 core tables/objects & primary keys / partition keys.

07:00 - 12:00 | API Contract
  - Sketch 3-5 REST/gRPC endpoints with key params, pagination, Idempotency-Key.

12:00 - 27:00 | High-Level Design (Working End-to-End)
  - Draw minimal boxes fulfilling every FR first. Trace 1 write path + 1 read path out loud.

27:00 - 42:00 | Deep Dives (Proactive!)
  - Twitter/X : Celebrity fan-out hybrid, timeline pagination & cache warming.
  - Hotel     : Overbooking lock, dynamic pricing read path, search availability index.
  - Payment   : Double-entry ledger, PSP timeout/idempotency, reconciliation job.
  - LeetCode  : Untrusted code sandbox (gVisor/Firecracker), async judge queue, rate limit.
  - Msg Queue : Partitioned append-only log, consumer group rebalance, ISR/acks=all.
  - DoorDash  : Dual geo-matching (dasher+store), ETA prediction, order state Saga.
  - S3        : Metadata vs Data node split, Erasure Coding vs 3x rep, multipart upload.

42:00 - 45:00 | Wrap-up & Self-Review
  - Highlight monitoring SLIs, single points of failure removed, and next scaling step.`,
    },
    dryRun: {
      input: 'Mock 45 phút: "Design a Hotel Reservation System" — còn 18 phút nhưng mới vẽ xong HLD cơ bản.',
      steps: [
        {
          vi: 'Bước 1 — Check đồng hồ (Phút 27): Dừng vẽ thêm chi tiết phụ (như review ảnh, loyalty points). Nói rõ: "HLD đã chạy đủ luồng tìm kiếm và đặt phòng; giờ em muốn đào sâu 2 rủi ro lớn nhất: chống overbooking và tìm phòng trống nhanh."',
          en: 'Step 1 — Clock check (Min 27): Stop decorating secondary features (reviews, loyalty). Signpost clearly: "Core flows are complete; let’s dive into the two hardest risks: preventing overbooking and fast availability search."',
        },
        {
          vi: 'Bước 2 — Deep Dive 1 (Phút 27–34): Chỉ ra tại sao chỉ kiểm tra `available_rooms > 0` ở code sẽ overbook. Đưa ra 2 lựa chọn: (a) DB Transaction + Conditional UPDATE theo ngày `(hotel_id, room_type_id, date)` hoặc (b) Pessimistic lock `FOR UPDATE`, kèm lý do chọn (a) + Idempotency-Key + giữ phòng TTL 10 phút.',
          en: 'Step 2 — Deep Dive 1 (Min 27–34): Explain why read-then-write oversells. Compare conditional UPDATE per `(hotel_id, room_type_id, date)` against pessimistic `FOR UPDATE`, justifying conditional UPDATE + idempotency key + 10-min hold.',
        },
        {
          vi: 'Bước 3 — Deep Dive 2 (Phút 34–41): Giải thích Read/Write asymmetry (tìm phòng gấp ~100× đặt phòng). Phân tích cache availability ở Redis/Search index với chấp nhận hơi cũ (eventual consistency vài giây khi tìm), còn bước bấm Book mới kiểm tra strong consistency tại SQL.',
          en: 'Step 3 — Deep Dive 2 (Min 34–41): Contrast 100:1 read/write ratio. Cache slightly stale availability in Redis/search for fast browsing while enforcing strong consistency only on the final SQL reservation write.',
        },
        {
          vi: 'Bước 4 — Chốt (Phút 42–45): Tóm tắt 1 dòng về SLO, cảnh báo lỗi overbooking = 0 (critical invariant) và cảm ơn người phỏng vấn.',
          en: 'Step 4 — Wrap (Min 42–45): Recap key SLIs, highlight the zero-overbooking invariant, and note the next scaling bottleneck if QPS grows 10×.',
        },
      ],
      output: 'Bài mock giữ trọn nhịp 45 phút, có đủ luồng end-to-end, so sánh phương án rõ ràng và đạt tín hiệu Senior/Staff.',
    },
    pitfalls: [
      {
        vi: 'Dành 12 phút để nhân chia dung lượng đĩa vô nghĩa (số byte của cột `created_at`) trong khi vẫn chưa trả lời câu hỏi chính về bottleneck.',
        en: 'Burning 12 minutes calculating exact byte sizes of timestamp columns that never influence a single architectural decision.',
      },
      {
        vi: 'Im lặng vẽ suốt 10 phút không giải thích đang nghĩ gì: interviewer không thể cứu bạn khi đi chệch hướng nếu họ không nghe thấy dòng suy nghĩ của bạn.',
        en: 'Drawing silently for 10 minutes: interviewers cannot nudge you away from rabbit holes if they cannot hear your reasoning.',
      },
      {
        vi: 'Quá sa đà vào tên thương hiệu công nghệ ("em dùng Kubernetes + Kafka + Flink + Cassandra") mà không giải thích *tại sao* dữ liệu/tải này cần đúng thứ đó.',
        en: 'Name-dropping buzzwords ("Kafka + Flink + Cassandra") without connecting each component to an explicit requirement or bottleneck.',
      },
      {
        vi: 'Ôm đồm cố sửa hết mọi góp ý nhỏ rồi bỏ trống phần deep dives quan trọng nhất. Hãy học cách "park" các ý phụ một cách lịch sự và quay lại trục chính.',
        en: 'Letting minor side-questions hijack the clock and starve Deep Dives—politely park non-core details and protect your timeline.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w12-pacing-rubric',
        title: {
          vi: 'Rubric chấm điểm ngầm & Cách phân bổ năng lượng trong 45 phút',
          en: 'What Interviewers Actually Grade in 45 Minutes',
        },
        explanation: {
          vi: 'Phỏng vấn System Design không có một "đáp án duy nhất đúng" như LeetCode. Người phỏng vấn chấm theo 4 trục: (1) Problem Navigation (có chốt đúng FR/NFR và scope không?); (2) High-Level Design (các khối nối với nhau có logic và phủ hết luồng không?); (3) Technical Depth (có nhìn thấy bottleneck thật và đề xuất giải pháp thực tế không?); (4) Communication & Collaboration (có nói chuyện rành mạch, chịu lắng nghe và nêu rõ trade-off không?).',
          en: 'System design lacks a single passing test suite. Rubrics grade four axes: (1) Problem Navigation (did you scope FR/NFR clearly?); (2) Solution Design (do boxes connect cleanly end to end?); (3) Technical Depth (did you uncover real bottlenecks with realistic solutions?); (4) Communication (did you collaborate, listen, and justify trade-offs?).',
        },
        bullets: [
          {
            vi: 'Signposting: luôn báo trước bước tiếp theo ("Em sẽ mất 3 phút liệt kê API trước khi vẽ HLD") để người phỏng vấn dễ theo dõi.',
            en: 'Signpost transitions ("I’ll spend 3 minutes on APIs before moving to the HLD") so the interviewer tracks your pace effortlessly.',
          },
          {
            vi: 'Số liệu phải dẫn tới quyết định: "100k QPS ghi → 1 instance Postgres không đủ → cần shard hoặc queue đệm ghi."',
            en: 'Tie every number to a decision: "100k write QPS exceeds a single Postgres primary → shard by user_id or buffer writes asynchronously."',
          },
          {
            vi: 'Nói trước điểm yếu của giải pháp mình chọn: chủ động nêu nhược điểm luôn gây ấn tượng mạnh hơn để interviewer vặn ra.',
            en: 'Name the flaws of your own choice first—proactive trade-off honesty beats getting cornered by follow-up questions.',
          },
        ],
        keyInsight: {
          vi: 'Điểm cao nhất không thuộc về kiến trúc phức tạp nhất — mà thuộc về kiến trúc *đơn giản nhất đáp ứng đủ NFR* kèm sự hiểu biết sắc bén về điểm gãy kế tiếp.',
          en: 'The highest scores go to the *simplest design meeting all NFRs*, paired with sharp awareness of where it breaks next at 10× scale.',
        },
      },
      {
        id: 'w12-cluster-a-product',
        title: {
          vi: 'Cụm Mock A: Twitter/X, Hotel Reservation, Payment & DoorDash',
          en: 'Mock Cluster A: Twitter/X, Hotel, Payment & DoorDash',
        },
        explanation: {
          vi: 'Bốn bài này kiểm tra khả năng xử lý bất đối xứng tải đọc/ghi, tranh chấp dữ liệu và tính toàn vẹn nghiệp vụ. Trong Twitter/X, chìa khóa là hybrid fan-out (push cho user thường, pull cho celebrity >100k follower). Trong Hotel và DoorDash, trọng tâm là đồng bộ trạng thái xuyên suốt (inventory hold / Saga state machine) và tốc độ tìm kiếm. Trong Payment, tuyệt đối nhấn mạnh idempotency, double-entry ledger, PSP webhooks bất đồng bộ và reconciliation.',
          en: 'These four mocks test read/write asymmetry, contention, and business integrity. Twitter/X hinges on hybrid fan-out (push for regular accounts, pull for celebrities). Hotel and DoorDash emphasize availability/geo queries plus strict state transitions (holds and Saga steps). Payment tests idempotency keys, append-only double-entry ledgers, async PSP webhooks, and reconciliation.',
        },
        bullets: [
          {
            vi: 'Twitter/X: nhớ phân biệt celebrity follower graph, cold user cache warming và cursor pagination theo Snowflake ID.',
            en: 'Twitter/X: highlight celebrity hybrid fan-out, cache warming for inactive users, and Snowflake cursor pagination.',
          },
          {
            vi: 'Hotel: chú ý khái niệm "overbooking buffer" (khách sạn thường đặt 105% chủ ý) và cách đặt bảng `(hotel_id, room_type_id, date)`.',
            en: 'Hotel: model per-day room inventory cleanly and note optional intentional overbooking ratios at the business layer.',
          },
          {
            vi: 'Payment: không bao giờ lưu thẳng số thẻ thô (PAN) — token hóa qua PSP để giảm phạm vi PCI-DSS.',
            en: 'Payment: tokenize card details via the PSP rather than storing raw PANs to minimize PCI-DSS scope.',
          },
        ],
        keyInsight: {
          vi: 'Khi thấy bất kỳ bài nào có yếu tố "tiền", "đặt chỗ" hoặc "ghép đơn", hãy mặc định mở Deep Dive bằng **idempotency + state machine + race condition**.',
          en: 'Whenever money, reservations, or dispatch appear, anchor your deep dives in **idempotency, state machines, and race-condition safety**.',
        },
      },
      {
        id: 'w12-cluster-b-infra',
        title: {
          vi: 'Cụm Mock B: LeetCode, Distributed Message Queue & Object Storage (S3)',
          en: 'Mock Cluster B: LeetCode, Message Queue & Object Storage',
        },
        explanation: {
          vi: 'Ba bài hạ tầng này thử thách kiến thức hệ điều hành, lưu trữ bền vững và bảo mật cô lập. LeetCode buộc bạn giải bài toán thực thi mã độc không tin cậy bằng container/microVM (Firecracker/gVisor, cgroups, chặn mạng, timeout cứng). Message Queue xoay quanh thiết kế append-only log chia partition trên disk tuần tự (như Kafka), replication ISR và consumer group rebalance. S3 tách bạch Data Node (lưu khối dữ liệu lớn + Erasure Coding) với Metadata Service (ánh xạ bucket/key → chunks).',
          en: 'These three infrastructure mocks probe OS isolation, sequential storage, and durability. LeetCode centers on sandboxing untrusted code (Firecracker/gVisor, cgroups, seccomp, disabled egress). Message Queue examines partitioned append-only logs, sequential disk I/O, ISR replication, and consumer-group rebalancing. Object Storage (S3) splits the metadata lookup plane from durable chunked data nodes protected by Erasure Coding.',
        },
        bullets: [
          {
            vi: 'LeetCode: hàng đợi tách riêng `run` (interactive nhanh) vs `submit` (chấm đầy đủ) và `contest` spike (autoscale warm pool container).',
            en: 'LeetCode: separate fast interactive `run` queues from heavy `submit` pools and pre-warmed contest sandboxes.',
          },
          {
            vi: 'Message Queue: page cache + zero-copy (`sendfile`) giải thích tại sao đọc từ disk tuần tự vẫn đạt GB/s.',
            en: 'Message Queue: OS page cache + `sendfile` zero-copy explains how sequential disk logs achieve multi-GB/s throughput.',
          },
          {
            vi: 'S3 Durability (11 nines = 99.999999999%): so sánh 3× replication (200% overhead, đọc nhanh) vs Erasure Coding (vd 8+4 chỉ 50% overhead, tiết kiệm chi phí lưu trữ lạnh).',
            en: 'S3 durability (11 nines): compare 3× replication (200% overhead, simple recovery) vs Reed-Solomon Erasure Coding (e.g., 8+4 = 50% overhead).',
          },
        ],
        keyInsight: {
          vi: 'Đừng vẽ Kafka hay S3 như hộp đen — trong bài infra, chính *cấu trúc file trên đĩa, cô lập bảo mật và chi phí replication/erasure coding* là thứ ghi điểm tuyệt đối.',
          en: 'In infrastructure prompts, never treat queues or object stores as black boxes—open the hood to disk layout, isolation boundaries, and durability math.',
        },
      },
      {
        id: 'w12-interview-day-playbook',
        title: {
          vi: 'Interview-Day Playbook: Tự tin vào phòng thi',
          en: 'Interview-Day Playbook & Post-Mock Retrospective',
        },
        explanation: {
          vi: 'Ngày thi thật, sự gọn gàng của tư duy thắng áp lực tâm lý. Chuẩn bị sẵn Excalidraw (hoặc công cụ whiteboard công ty yêu cầu), chuột và màn hình rộng; giữ một tờ giấy ghi khung 5 bước bên cạnh để không quên checkpoint. Ngay sau mỗi bài mock trong tuần 15, viết đúng 3 gạch đầu dòng retrospective: chỗ nào bị chậm giờ, chỗ nào mình nói mơ hồ, và lần sau sẽ cải thiện đúng 1 hành động cụ thể gì.',
          en: 'On interview day, calm structure beats last-minute cramming. Pre-test Excalidraw/whiteboard tooling, keep a crisp 5-step timing card beside your monitor, and rehearse out loud. After each Week 15 mock, write a 3-bullet retro: where pacing slipped, which trade-off sounded vague, and one concrete habit to tighten before the next session.',
        },
        bullets: [
          {
            vi: '24h trước buổi phỏng vấn: nghỉ ngơi, xem lại 1 lượt bảng Latency Numbers & cheat-sheet trade-off thay vì cày đề mới đến khuya.',
            en: 'In the final 24 hours, skim latency/capacity rules of thumb and past retros—skip late-night cramming.',
          },
          {
            vi: 'Nếu bị đứt mạch hoặc nhớ nhầm số liệu, đừng hoảng: ước lượng lại công khai theo bậc độ lớn (orders of magnitude) là hoàn toàn ổn.',
            en: 'If you blank on a number, openly re-derive it by orders of magnitude—interviewers reward clear sanity checks over memorized digits.',
          },
          {
            vi: 'Dành 5 phút cuối đặt câu hỏi thông minh về kiến trúc thực tế của team (scaling pain hiện tại, văn hóa on-call/SLO).',
            en: 'Save 5 minutes for thoughtful architecture questions about the team’s real bottlenecks, incident reviews, or SLO culture.',
          },
        ],
        keyInsight: {
          vi: 'Kỹ năng phỏng vấn là kỹ năng biểu diễn có kỷ luật: tập luyện đúng nhịp 45 phút với đồng hồ chạy sẽ biến kiến thức của 12 tuần thành phản xạ tự nhiên.',
          en: 'Interviewing is a paced performance skill: rehearsing under a live 45-minute clock turns 12 weeks of study into calm muscle memory.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w12-q1',
        quote: {
          vi: 'Tập trung giải quyết các câu hỏi khó nhất thay vì vẽ đẹp mọi chi tiết ngoại vi; hầu hết ứng viên trượt vì hết giờ trước khi chạm tới phần Deep Dives.',
          en: 'Optimize your clock for the hardest architectural challenges rather than polishing peripheral boxes; most candidates run short on time before reaching Deep Dives.',
        },
        takeaway: {
          vi: 'Tóm lược từ Hello Interview Delivery Framework: bấm giờ thật nghiêm ở mốc phút 27 trong cả 7 buổi mock tuần này.',
          en: 'Paraphrased from Hello Interview: enforce a strict minute-27 HLD checkpoint during all seven Week 15 mocks.',
        },
        sourceName: 'Hello Interview',
        articleTitle: 'Delivery Framework — Pacing Your 45-Minute Interview',
        url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery',
        resourceId: 'sd-hello-delivery',
      },
      {
        id: 'w12-q2',
        quote: {
          vi: 'Chuẩn bị kỹ câu chuyện STAR gắn với số liệu và phản tư (reflection) giúp bạn trả lời nhất quán dù bị hỏi xoáy vào áp lực hay mâu thuẫn nhóm.',
          en: 'Preparing concrete STAR stories anchored by metrics and reflection keeps behavioral answers crisp even under follow-up probing on conflict or failure.',
        },
        takeaway: {
          vi: 'Tóm lược từ Tech Interview Handbook: luyện nói to mỗi mock + 1 câu chuyện behavioral để sẵn sàng trọn gói vòng phỏng vấn.',
          en: 'Paraphrased from Tech Interview Handbook: practice out loud so both technical trade-offs and behavioral stories land effortlessly.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Behavioral Interview Preparation Guide',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
        resourceId: 'sd-tih-behavioral',
      },
    ],
    miniQuiz: [
      {
        id: 'w12-quiz-1',
        question: {
          vi: 'Nếu đến phút 28 của buổi mock 45 phút mà bạn vẫn còn chưa vẽ xong API và HLD, bạn nên xử lý thế nào?',
          en: 'If you hit minute 28 of a 45-minute mock and still haven’t finished the API and HLD, how should you recover?',
        },
        answer: {
          vi: 'Chủ động rút gọn ngay: tóm tắt API chỉ với 2 endpoint cốt lõi trong 60 giây, vẽ ngay xương sống HLD tối thiểu để hoàn tất write/read path rồi chuyển thẳng sang 1 Deep Dive quan trọng nhất để vẫn có tín hiệu chiều sâu trước khi hết giờ.',
          en: 'Pivot decisively: summarize just two core endpoints in 60 seconds, finish a minimal working HLD covering one read and one write path, and immediately open the single highest-value Deep Dive.',
        },
      },
      {
        id: 'w12-quiz-2',
        question: {
          vi: 'Trong bài Design Object Storage (S3), tại sao Erasure Coding (8+4) thường được ưu tiên hơn 3× replication cho dữ liệu lạnh quy mô lớn?',
          en: 'In designing Object Storage (S3), why is Erasure Coding (e.g., 8+4) often favored over 3× replication for large-scale cold storage?',
        },
        answer: {
          vi: '3× replication tốn 200% dung lượng phụ (tổng 300%). Erasure Coding 8+4 chia object thành 8 khối dữ liệu + 4 khối parity, chịu hỏng tối đa 4 node bất kỳ mà chỉ tốn 50% dung lượng phụ (tổng 150%), tiết kiệm hàng triệu USD ổ cứng dù CPU giải mã và độ trễ tái tạo cao hơn.',
          en: '3× replication imposes 200% storage overhead (300% total). An 8+4 Erasure Coding scheme tolerates up to 4 simultaneous failures at only 50% overhead (150% total), slashing disk cost at the trade-off of higher CPU and rebuild latency.',
        },
      },
      {
        id: 'w12-quiz-3',
        question: {
          vi: 'Trong bài Design LeetCode, nêu 3 lớp cô lập tối thiểu khi chạy code không tin cậy từ người dùng.',
          en: 'In designing LeetCode, name three mandatory isolation layers for executing untrusted user code.',
        },
        answer: {
          vi: '(1) Sandbox mạnh (microVM Firecracker hoặc gVisor thay vì container Docker trần chia sẻ kernel); (2) Giới hạn tài nguyên cứng (cgroups cho CPU/RAM, disk quota, timeout kill); (3) Chặn hoàn toàn mạng ra ngoài (no outbound egress), read-only filesystem và syscall filter (seccomp).',
          en: '(1) Strong sandbox (Firecracker microVM or gVisor instead of bare Docker sharing the host kernel); (2) Strict resource limits (cgroups CPU/RAM, disk quota, wall-clock timeout); (3) Zero outbound network access, read-only rootfs, and seccomp syscall filtering.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'design',
      id: 'sd-w12-twitter-timeline',
      day: 0,
      title: 'Design Twitter/X timeline',
      difficulty: 'Hard',
      pattern: 'Hybrid Fan-Out (Push Normal / Pull Celebrity)',
      exerciseType: 'mock',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/fb-news-feed',
      referenceSource: 'Hello Interview — News Feed Breakdown',
      prompt: {
        vi: 'Mock 45 phút: Thiết kế hệ thống đăng bài & home timeline của Twitter/X phục vụ 300M DAU, hỗ trợ đăng bài (chữ + media), follow người dùng và tải home timeline theo thời gian/xếp hạng trong < 200 ms.',
        en: '45-minute mock: Design Twitter/X’s core post & home timeline system serving 300M DAU, supporting creating posts (text + media), following users, and reading a chronological/ranked home timeline in < 200 ms.',
      },
      functionalRequirements: [
        {
          vi: 'Đăng bài viết (<= 280 ký tự + đính kèm media tùy chọn).',
          en: 'Create posts (<= 280 chars + optional media attachment).',
        },
        {
          vi: 'Follow và unfollow người dùng.',
          en: 'Follow and unfollow users.',
        },
        {
          vi: 'Xem Home Timeline (bài từ người đang follow) với cursor pagination.',
          en: 'View a user’s Home Timeline (posts from followed accounts) with cursor pagination.',
        },
        {
          vi: 'Xem Profile Timeline (bài của chính người đó).',
          en: 'View a user’s Profile Timeline (their own posts).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Thiên nặng về đọc (~100:1): đọc home timeline p99 < 200 ms.',
          en: 'Read-heavy ratio (~100:1): home timeline read p99 < 200 ms.',
        },
        {
          vi: 'Availability cao (chấp nhận eventual consistency vài giây cho việc hiển thị bài mới).',
          en: 'High availability (eventual consistency of a few seconds for post visibility is acceptable).',
        },
        {
          vi: 'Xử lý mượt tài khoản celebrity 50M+ follower (không đóng băng hàng đợi ghi).',
          en: 'Graceful handling of celebrity accounts with 50M+ followers (no fan-out write freeze).',
        },
      ],
      estimation: {
        vi: '300M DAU, 500M tweets/ngày (~5,8k write QPS TB, ~20k đỉnh). Đọc timeline: 300M × 10 lần/ngày = 3B reads/ngày (~35k QPS TB, ~100k đỉnh). Cache timeline tính sẵn: 300M × 500 tweet ID × 8 B = 1,2 TB RAM trên cụm Redis (chỉ giữ user đang hoạt động → ~400 GB nóng).',
        en: '300M DAU, 500M tweets/day (~5.8k write QPS avg, ~20k peak). Timeline reads: 300M * 10 refreshes/day = 3B reads/day (~35k QPS avg, ~100k QPS peak). Precomputed timeline cache: 300M * 500 tweet IDs * 8 B = 1.2 TB RAM across Redis cluster (only keep active users in RAM -> ~400 GB hot).',
      },
      coreEntities: [
        'users(user_id, handle, follower_count, is_celebrity)',
        'tweets(tweet_id_snowflake, author_id, text, media_urls, created_at)',
        'follows(follower_id, followee_id, created_at)',
        'home_timeline_cache(user_id -> Redis list of tweet_ids)',
      ],
      apiSketch: `POST /v1/tweets
{ "text": "Hello distributed systems!", "mediaIds": ["m-1"] }
-> 201 { "tweetId": "1902348819201" }

GET /v1/timeline/home?cursor=1902348819201&limit=20
-> 200 { "tweets": [...], "nextCursor": "1902348810042" }`,
      highLevelDesign: [
        {
          vi: 'Lưu bền vững tweet trong DB/Wide-Column chia shard theo Snowflake `tweet_id` (tự động sắp xếp theo thời gian cho cursor pagination).',
          en: 'Store tweets durably in a sharded DB / Wide-Column store keyed by Snowflake `tweet_id` (naturally time-sortable for cursor pagination).',
        },
        {
          vi: 'Khi **người dùng thường** (< 50k–100k follower) đăng bài, phát vào Kafka → fan-out worker **push** `tweet_id` vào Redis home timeline của các follower.',
          en: 'On write from a **normal user** (< 50k–100k followers), emit to Kafka -> fan-out workers **push** `tweet_id` into followers’ Redis home-timeline lists.',
        },
        {
          vi: 'Khi **celebrity** (> 100k follower) đăng bài, **bỏ qua fan-out-on-write**; chỉ lưu vào author timeline cache của chính họ.',
          en: 'On write from a **celebrity** (> 100k followers), **skip fan-out-on-write**; store only in their author timeline cache.',
        },
        {
          vi: 'Khi gọi `GET /timeline/home`, đọc list `tweet_id` đã cache, **pull & trộn** thêm bài mới từ các celebrity đang follow rồi hydrate nội dung tweet theo lô từ Redis/DB.',
          en: 'On `GET /timeline/home`, read cached `tweet_id`s from the user’s Redis inbox, **pull & merge** recent posts from followed celebrities on read, then hydrate tweet bodies from a batched Redis/DB cache.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Vì sao fan-out-on-write thuần lại sụp đổ với celebrity 50M follower?',
            en: 'Why does pure fan-out-on-write fail for a 50M-follower celebrity?',
          },
          answer: {
            vi: 'Một bài đăng kéo theo 50M lệnh đẩy Redis — tốn nhiều phút và làm nghẽn luôn bài đăng của người dùng thường phía sau. Chuyển celebrity sang fan-out-on-read giữ chi phí ghi ở O(1) và chỉ tốn một bước trộn rất nhẹ lúc đọc.',
            en: 'One tweet triggers 50M Redis pushes — taking minutes and stalling normal users’ tweets behind a massive queue backlog. Switching celebrities to fan-out-on-read keeps writes O(1) while adding only a tiny merge step on read.',
          },
        },
        {
          question: {
            vi: 'Xử lý thế nào với user lâu không online và bài viết bị xóa/sửa?',
            en: 'How do you handle inactive users and deleted/edited tweets?',
          },
          answer: {
            vi: 'Không tốn RAM fan-out cho tài khoản không online > 7–14 ngày; tạo lại timeline lười (lazy) khi họ quay lại. Trong timeline cache chỉ lưu `tweet_id` (không chép toàn bộ nội dung), nên khi xóa tweet ở bảng gốc/cache nội dung thì bài tự động biến mất khi hydrate.',
            en: 'Do not waste RAM fanning out to users inactive for > 7–14 days; rebuild their timeline lazily on next login via fan-out-on-read. Keep timeline lists storing only `tweet_id`s (not full text), so deleting a tweet in the source table/cache automatically prevents stale content from hydrating.',
          },
        },
      ],
      buildingBlocks: ['bb-cache-redis', 'bb-event-stream', 'bb-wide-column', 'bb-sql-db', 'bb-cdn'],
      hint: {
        vi: 'Kiểm tra đồng hồ: chốt Requirements trước 05:00, HLD trước 25:00, rồi chủ động dẫn Deep Dives vào **Hybrid Fan-out** và **Snowflake cursor hydration**.',
        en: 'Clock check: hit Requirements by 05:00, HLD by 25:00, then proactively lead Deep Dives with **Hybrid Fan-out** and **Snowflake cursor hydration**.',
      },
      edgeCases: [
        {
          vi: 'Race condition khi follow/unfollow để lại tweet cũ trong cache (lọc hoặc rebuild khi unfollow).',
          en: 'Follow/unfollow race condition leaving stale tweets in cache (filter/rebuild on unfollow).',
        },
        {
          vi: 'Hydrate nội dung một tweet viral tạo hot key Redis (thêm L1 local cache trên app pod).',
          en: 'Hot tweet body hydration creating a Redis hot key (add local L1 cache on app pods for viral tweets).',
        },
        {
          vi: 'Offset pagination bị nhảy bài khi có tweet mới ở đầu (luôn dùng Snowflake cursor pagination).',
          en: 'Offset pagination breaking when new tweets arrive at the top (always use Snowflake cursor pagination).',
        },
        {
          vi: 'Timeline trống cho người dùng mới chưa follow ai (fallback về trending/gợi ý).',
          en: 'Empty timeline for brand-new user with 0 follows (fallback to trending/recommended feed).',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'design',
      id: 'sd-w12-hotel-reservation',
      day: 1,
      title: 'Design a Hotel Reservation System',
      difficulty: 'Hard',
      pattern: 'Per-Day Inventory Counters + Atomic Conditional UPDATE',
      exerciseType: 'mock',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      referenceSource: 'PostgreSQL Docs — Transactions & Concurrency',
      prompt: {
        vi: 'Mock 45 phút: Thiết kế nền tảng đặt phòng khách sạn như Booking.com / Airbnb Hotels hỗ trợ tìm phòng trống theo thành phố/ngày, xem giá từng hạng phòng, đặt nhiều đêm an toàn và hủy phòng không bị overbooking.',
        en: '45-minute mock: Design a hotel booking platform like Booking.com / Airbnb Hotels supporting city/date availability search, room-type pricing, safe multi-night reservations, and cancellations without overbooking.',
      },
      functionalRequirements: [
        {
          vi: 'Tìm khách sạn theo thành phố, ngày nhận/trả phòng và số khách kèm giá thực tế.',
          en: 'Search hotels by city, check-in/check-out dates, and guest count with live prices.',
        },
        {
          vi: 'Xem chi tiết khách sạn và tình trạng còn trống của từng hạng phòng.',
          en: 'View hotel details and room-type availability.',
        },
        {
          vi: 'Đặt một hoặc nhiều phòng cho nhiều đêm có idempotency và giữ phòng tạm.',
          en: 'Book one or more rooms for a multi-night stay with idempotency and temporary hold.',
        },
        {
          vi: 'Hủy đặt phòng và hoàn trả tồn kho phòng sạch sẽ.',
          en: 'Cancel reservations and restore room inventory cleanly.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không overbooking ngoài ý muốn (strong consistency tại transaction đặt phòng cuối).',
          en: 'Zero unintended overbooking (strong consistency on final booking transaction).',
        },
        {
          vi: 'Tỉ lệ đọc/ghi ~100:1; tìm kiếm p99 < 300 ms.',
          en: 'Read/write ratio ~100:1; search p99 < 300 ms.',
        },
        {
          vi: 'Ngăn đặt trùng hoặc trừ tiền lặp khi khách bấm đúp hoặc retry.',
          en: 'Prevent duplicate bookings or charges when users double-click or retry.',
        },
      ],
      estimation: {
        vi: '1M khách sạn × 5 hạng phòng = 5M loại phòng. Tạo sẵn 365 ngày tồn kho theo từng ngày = `5M × 365 ≈ 1,8B` hàng (~100 B/hàng = 180 GB chưa nén) — quản lý gọn trong cụm PostgreSQL chia shard theo `hotel_id`/`region`. Đặt phòng: 2M/ngày (~23 QPS TB, ~200 QPS đỉnh); tìm kiếm: ~20k QPS đỉnh.',
        en: '1M hotels, avg 5 room types = 5M room types. Pre-materializing 365 days of per-day inventory = `5M * 365 ≈ 1.8B` rows (~100 B/row = 180 GB uncompressed) — manageable in a sharded PostgreSQL cluster partitioned by `hotel_id` or `region`. Bookings: 2M/day (~23 QPS avg, ~200 QPS peak); searches: ~20k QPS peak.',
      },
      coreEntities: [
        'hotels(hotel_id, city_id, name, rating, lat, lng)',
        'room_type_inventory(hotel_id, room_type_id, stay_date, total_count, total_reserved, price_cents)',
        'reservations(res_id, hotel_id, room_type_id, check_in, check_out, status, idempotency_key)',
      ],
      apiSketch: `GET /v1/hotels/search?city=DAD&checkIn=2027-04-10&checkOut=2027-04-13&guests=2

POST /v1/reservations
Idempotency-Key: uuid
{ "hotelId": "h-12", "roomTypeId": "deluxe", "checkIn": "2027-04-10", "checkOut": "2027-04-13", "qty": 1 }

-- Atomic multi-night reservation check
UPDATE room_type_inventory
SET total_reserved = total_reserved + $qty
WHERE hotel_id = $h AND room_type_id = $rt
  AND stay_date >= $check_in AND stay_date < $check_out
  AND (total_reserved + $qty) <= total_count;
-- Assert updated_rows == (check_out - check_in) days; else ROLLBACK!`,
      highLevelDesign: [
        {
          vi: 'Phục vụ tìm kiếm từ **Search Index (Elasticsearch)** + Redis cache cập nhật bất đồng bộ (chấp nhận trễ 1–2 s lúc duyệt xem).',
          en: 'Serve hotel search from a read-optimized **Search Index (Elasticsearch)** + Redis cache updated asynchronously from inventory changes (tolerates 1–2 s staleness while browsing).',
        },
        {
          vi: 'Mô hình hóa tồn kho phòng thành **mỗi hàng là `(hotel_id, room_type_id, stay_date)`** trong **PostgreSQL chia shard theo `hotel_id`** (giữ trọn mọi đêm của cùng một khách sạn trong đúng 1 ACID shard).',
          en: 'Model room inventory as **one row per `(hotel_id, room_type_id, stay_date)`** in sharded **PostgreSQL** (`hotel_id` shard key keeps all nights of one hotel in a single ACID shard).',
        },
        {
          vi: 'Khi đặt phòng, kiểm tra `Idempotency-Key`, chạy câu atomic conditional UPDATE cho tất cả các đêm trong 1 transaction (bắt buộc `updated_rows == num_nights`) rồi tạo bản ghi `PENDING`.',
          en: 'On booking, check `Idempotency-Key`, execute the single multi-night atomic conditional UPDATE inside a DB transaction (verifying `updated_rows == num_nights`), and create a `PENDING` reservation with payment hold.',
        },
        {
          vi: 'Hoàn tất thanh toán qua PSP idempotent/Saga; nếu hủy hoặc hết hạn thì giảm `total_reserved` an toàn.',
          en: 'Complete payment via idempotent PSP call/Saga; cancel/expire safely decrements `total_reserved` on failure.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao đếm tồn kho theo từng ngày tốt hơn việc truy vấn chồng lấn khoảng ngày đặt phòng?',
            en: 'Why model inventory as per-day counters instead of querying overlapping reservation date ranges?',
          },
          answer: {
            vi: 'Dùng `total_count - COUNT(overlapping reservations)` đòi hỏi range lock và dễ gặp phantom read khi chèn đồng thời. Tạo sẵn dòng đếm `(hotel_id, room_type_id, stay_date)` giúp một câu atomic conditional UPDATE giữ trọn nhiều đêm vừa nhanh vừa không deadlock.',
            en: 'Checking `total_count - COUNT(overlapping reservations)` forces range locks across rows and complicates concurrent inserts (phantom reads). Pre-materialized `(hotel_id, room_type_id, stay_date)` counter rows let a single atomic conditional UPDATE reserve multi-night stays fast and deadlock-free.',
          },
        },
        {
          question: {
            vi: 'Hỗ trợ chính sách cố ý overbooking 5–10% của khách sạn thế nào?',
            en: 'How would you support intentional 5–10% hotel overbooking safely?',
          },
          answer: {
            vi: 'Thay điều kiện SQL `<= total_count` bằng `<= FLOOR(total_count * overbooking_factor)` cấu hình theo khách sạn/mùa, kèm audit log để bộ phận vận hành theo dõi tỉ lệ hủy thực tế.',
            en: 'Replace the SQL guard `<= total_count` with `<= FLOOR(total_count * overbooking_factor)` configured per hotel/season, while keeping audit logs so operations can monitor real cancellation curves.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-search-index', 'bb-cache-redis', 'bb-message-queue'],
      hint: {
        vi: 'Shard Postgres theo `hotel_id` đảm bảo một lượt đặt nhiều đêm luôn nằm gọn trong MỘT shard transaction — hoàn toàn không cần 2PC!',
        en: 'Sharding Postgres by `hotel_id` guarantees multi-night bookings stay inside ONE shard transaction — no 2PC needed!',
      },
      edgeCases: [
        {
          vi: 'Đặt 3 đêm nhưng đêm 1 & 3 còn phòng, đêm 2 hết (bắt buộc assert `rows_affected == num_nights` hoặc rollback).',
          en: 'Multi-night booking where night 1 & 3 are free but night 2 is sold out (assert `rows_affected == num_nights` or rollback).',
        },
        {
          vi: 'Khách bấm đúp nút Book (chặn bằng unique `Idempotency-Key`).',
          en: 'Double-click on Book button (enforced by unique `Idempotency-Key`).',
        },
        {
          vi: 'Khách thấy phòng còn ở kết quả search cache nhưng bấm Book bị 409 (thông báo UX rõ + refresh giá).',
          en: 'User searches stale cached room availability then gets 409 on final checkout (clear UX message + refresh prices).',
        },
        {
          vi: 'Lệch múi giờ check-in/check-out (lưu `stay_date` kiểu `DATE` theo giờ địa phương khách sạn).',
          en: 'Check-in/check-out timezone differences (store `stay_date` as hotel-local `DATE`, never raw UTC timestamp).',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'design',
      id: 'sd-w12-payment-system',
      day: 2,
      title: 'Design a Payment System',
      difficulty: 'Hard',
      pattern: 'Idempotent Pay-In/Out + Double-Entry Ledger + Reconciliation',
      exerciseType: 'mock',
      timeboxMinutes: 45,
      referenceUrl: 'https://stripe.com/blog/idempotency',
      referenceSource: 'Stripe Engineering — Idempotency & Robust Payment APIs',
      prompt: {
        vi: 'Mock 45 phút: Thiết kế hệ thống thanh toán đầu-cuối (giống Stripe/Shopify Pay) xử lý thu tiền thẻ (pay-in) và chi trả cho người bán (pay-out) đảm bảo chính xác tuyệt đối, kiểm toán được và chịu lỗi từ PSP ngoài.',
        en: '45-minute mock: Design an end-to-end payment platform (like Stripe/Shopify Pay) processing customer card charges (pay-in) and merchant payouts (pay-out) with strict correctness, auditability, and PSP failure resilience.',
      },
      functionalRequirements: [
        {
          vi: 'Nhận lệnh thanh toán từ merchant và trừ tiền qua PSP ngoài (Stripe/Adyen/tổ chức thẻ).',
          en: 'Accept payment intents/orders from merchants and charge customers via external PSPs (Stripe/Adyen/card networks).',
        },
        {
          vi: 'Theo dõi chính xác số dư merchant qua sổ cái kép (double-entry ledger).',
          en: 'Track accurate merchant balances via a double-entry ledger.',
        },
        {
          vi: 'Thực hiện chi trả payout định kỳ hằng ngày/tuần cho người bán.',
          en: 'Execute batched daily/weekly merchant payouts.',
        },
        {
          vi: 'Xử lý webhook bất đồng bộ từ PSP và đối soát file quyết toán mỗi ngày.',
          en: 'Handle asynchronous PSP webhooks and reconcile daily settlement files.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không trừ tiền hai lần và không thất thoát tiền (exactly-once financial effect).',
          en: 'Zero double-charges and zero lost money (exactly-once financial effect).',
        },
        {
          vi: 'Strong consistency và lịch sử kiểm toán bất biến đáp ứng tuân thủ.',
          en: 'Strong consistency and full immutable audit trail for compliance.',
        },
        {
          vi: 'Giảm tối đa phạm vi PCI-DSS (không bao giờ lưu số thẻ thô PAN trên server nội bộ).',
          en: 'PCI-DSS scope minimization (never store raw card PANs on internal servers).',
        },
      ],
      estimation: {
        vi: '10M giao dịch/ngày (~116 QPS TB, ~1.000 QPS đỉnh). Mỗi giao dịch tạo 1 dòng payment + 2–4 dòng ledger (~1 KB tổng) → ~10 GB/ngày (~3,6 TB/năm). Một PostgreSQL primary đánh index chuẩn gánh gọn ~1.000 OLTP writes/s kèm read replica và archive theo thời gian.',
        en: '10M payment transactions/day (~116 QPS avg, ~1,000 QPS peak). Each payment creates 1 payment row + 2–4 ledger entries (~1 KB total) -> ~10 GB/day (~3.6 TB/year). A single well-indexed PostgreSQL primary handles ~1,000 OLTP writes/s comfortably with read replicas and time-based archival.',
      },
      coreEntities: [
        'payment_events(id, idempotency_key, merchant_id, amount_cents, currency, status, psp_tx_id)',
        'payment_orders(order_id, payment_event_id, seller_id, amount_cents, status)',
        'ledger_entries(entry_id, tx_id, account_id, debit_cents, credit_cents, currency, created_at)',
        'wallet_balances(account_id, currency, available_cents, pending_cents, version)',
      ],
      apiSketch: `POST /v1/payments
Idempotency-Key: uuid
{ "checkoutId": "co-99", "buyerId": "u-1", "amountCents": 12900, "currency": "USD", "cardToken": "pm_tok" }

-- Asynchronous PSP webhook callback (verify HMAC signature!)
POST /v1/webhooks/psp  (event_id deduped in DB)
{ "eventId": "evt_77", "pspTxId": "ch_12", "status": "SUCCEEDED" }`,
      highLevelDesign: [
        {
          vi: 'Tokenize thông tin thẻ ngay từ client SDK với PSP để API nội bộ chỉ cầm token an toàn (giảm phạm vi PCI-DSS).',
          en: 'Tokenize raw card data directly on the client SDK with the PSP so internal APIs only see safe tokens (minimizing PCI-DSS scope).',
        },
        {
          vi: 'Payment Service lưu `payment_event` (`NOT_STARTED`) kèm unique `Idempotency-Key`, chuyển tiếp qua **PSP Adapter** (timeout chặt + retry an toàn) và quản lý chặt state machine.',
          en: 'Payment Service records `payment_event` (`NOT_STARTED`) with unique `Idempotency-Key`, forwards payment asynchronously (or sync with bounded timeout + retry) to the PSP via a **PSP Adapter**, and tracks strict state machine transitions.',
        },
        {
          vi: 'Khi thành công (từ response hoặc webhook đã kiểm chữ ký HMAC), chèn nguyên tử cặp bút toán vào **sổ cái kép bất biến** (`DEBIT buyer/clearing, CREDIT merchant_pending`) và phát event payout/biên lai qua outbox.',
          en: 'On success (response or verified HMAC webhook), atomically append paired entries into the **immutable Double-Entry Ledger** (`DEBIT buyer/clearing, CREDIT merchant_pending`) and emit payout/receipt events via transactional outbox.',
        },
        {
          vi: 'Chạy **đối soát tự động (Reconciliation)** hằng ngày so khớp sổ cái nội bộ với file quyết toán PSP; đẩy mọi sai lệch vào hàng đợi kiểm tra thủ công.',
          en: 'Run automated **daily Reconciliation** matching internal ledger rows against external PSP settlement CSVs/APIs; route mismatches to an operations review queue.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao đã dùng PSP uy tín vẫn phải có đủ Wallet + Double-Entry Ledger + Reconciliation?',
            en: 'Why are internal Wallet + Ledger + Reconciliation ALL needed even when using a reliable PSP?',
          },
          answer: {
            vi: 'API PSP vẫn có lúc timeout, rớt webhook, trừ phí chênh lệch tỉ giá hoặc báo chargeback trễ. **Idempotency key** chống trừ tiền lặp lúc gọi, **sổ cái kép** chứng minh toán học từng đồng số dư nội bộ, và **reconciliation** là lưới an toàn cuối cùng phát hiện sai lệch bên ngoài.',
            en: 'Third-party PSP APIs time out, drop webhooks, settle currency fees differently, or report delayed chargebacks. The **idempotency key** prevents duplicate charges at request time, the **double-entry ledger** proves every internal balance mathematically, and **reconciliation** acts as the final safety net catching silent external discrepancies.',
          },
        },
        {
          question: {
            vi: 'Xử lý thế nào khi một PSP sập để không mất doanh thu checkout?',
            en: 'How do you handle PSP outages without losing checkout revenue?',
          },
          answer: {
            vi: 'Bọc PSP adapter bằng circuit breaker và định tuyến đa PSP (chuyển sang acquirer dự phòng khi tỉ lệ lỗi vượt ngưỡng). Tuyệt đối KHÔNG tự đổi PSP giữa chừng với request bị timeout mập mờ trước khi kiểm tra trạng thái bên PSP đầu, kẻo trừ thẻ hai lần.',
            en: 'Wrap PSP adapters with circuit breakers and multi-PSP routing (e.g., failover to backup acquirer Adyen when Stripe error rate crosses threshold). Never auto-switch mid-flight for an ambiguous timeout without verifying the first PSP’s status, or you risk charging the card twice.',
          },
        },
      ],
      buildingBlocks: ['bb-sql-db', 'bb-message-queue', 'bb-api-gateway', 'bb-object-storage'],
      hint: {
        vi: 'Nhắc đủ 4 từ khóa vàng ngay trong 15 phút đầu: **PSP tokenization (PCI)**, **Idempotency-Key**, **Double-Entry Ledger** và **Reconciliation**.',
        en: 'Mention all four golden words in the first 15 minutes: **PSP tokenization (PCI)**, **Idempotency-Key**, **Double-Entry Ledger**, and **Reconciliation**.',
      },
      edgeCases: [
        {
          vi: 'Webhook PSP giả mạo (luôn xác thực chữ ký HMAC + kiểm tra cửa sổ timestamp chống replay).',
          en: 'Forged PSP webhook callbacks (always validate HMAC signature + timestamp replay window).',
        },
        {
          vi: 'Tự failover sang PSP phụ khi timeout chưa rõ kết quả (nguy cơ trừ tiền 2 lần!).',
          en: 'Ambiguous timeout switching to backup PSP (double-charge hazard!).',
        },
        {
          vi: 'Lỗi làm tròn số thực float với tiền tệ (LUÔN lưu số nguyên theo đơn vị nhỏ nhất như cent/đồng!).',
          en: 'Currency rounding/floating-point bugs (ALWAYS store integers in minor units like cents!).',
        },
        {
          vi: 'Hoàn tiền một phần và chargeback (ghi bút toán đảo mới; không bao giờ xóa bút toán cũ).',
          en: 'Partial refunds and chargebacks (append reversing ledger entries; never delete old ones).',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'design',
      id: 'sd-w12-leetcode-judge',
      day: 3,
      title: 'Design LeetCode (online judge)',
      difficulty: 'Hard',
      pattern: 'Async Judge Queue + Hardened MicroVM Sandbox + Contest Leaderboard',
      exerciseType: 'mock',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns',
      referenceSource: 'Hello Interview — System Design Breakdowns',
      prompt: {
        vi: 'Mock 45 phút: Thiết kế hệ thống chấm bài code trực tuyến như LeetCode hỗ trợ xem đề, nộp code không tin cậy ở nhiều ngôn ngữ, trả verdict an toàn và tổ chức contest hằng tuần với bảng xếp hạng trực tiếp.',
        en: '45-minute mock: Design an online coding judge like LeetCode supporting browsing problems, submitting untrusted user code in multiple languages, returning verdicts safely, and running live weekly contests with real-time leaderboards.',
      },
      functionalRequirements: [
        {
          vi: 'Xem đề bài, chạy thử với sample test và nộp chấm toàn bộ hidden test suite.',
          en: 'Browse problem statements and run code against sample or full hidden test suites.',
        },
        {
          vi: 'Trả verdict chuẩn (`AC`, `WA`, `TLE`, `MLE`, `RE`, `CE`) kèm percentile runtime/memory.',
          en: 'Return structured verdicts (`AC`, `WA`, `TLE`, `MLE`, `RE`, `CE`) plus runtime/memory percentiles.',
        },
        {
          vi: 'Tổ chức contest hằng tuần (50k+ người tham gia đồng thời) có leaderboard thời gian thực.',
          en: 'Host weekly contests (50k+ concurrent users) with a live ranked leaderboard.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Cô lập bảo mật chặt: code người dùng không thể thoát sandbox, đọc secret hay truy cập mạng.',
          en: 'Strong security isolation: untrusted user code must never escape, read secrets, or access the network.',
        },
        {
          vi: 'Phản hồi nút `Run` tương tác < 3 s; hấp thụ mượt đợt bão nộp bài contest.',
          en: 'Interactive `run` feedback < 3 s; contest submission spikes absorbed cleanly.',
        },
        {
          vi: 'Chậm/quá tải ở worker chấm bài KHÔNG ảnh hưởng luồng xem đề.',
          en: 'Zero impact on core problem browsing if judge workers saturate.',
        },
      ],
      estimation: {
        vi: '5M lượt submit/ngày (~58/s TB); đỉnh contest tuần: 50k người × 2 submit trong 10 phút → burst ~200–500 submit/s. Mỗi lượt chạy tốn TB ~1–2 s CPU → đỉnh cần ~500–1.000 sandbox slot đồng thời (pool pre-warm sẵn). Test case: 3k bài × 10 MB = 30 GB trên S3 cache cục bộ tại worker.',
        en: '5M submissions/day (~58/s avg); during a weekly contest peak: 50k participants * 2 submits in 10 min -> ~200–500 submit/s burst. Each execution averages ~1–2 s CPU -> peak needs ~500–1,000 concurrent sandbox slots (pre-warmed worker pool). Test case blobs: 3k problems * 10 MB = 30 GB in S3 cached locally on workers.',
      },
      coreEntities: [
        'problems(problem_id, title, time_limit_ms, mem_limit_mb, test_suite_s3_key)',
        'submissions(sub_id, user_id, problem_id, lang, code, status, verdict, runtime_ms)',
        'contest_leaderboard(contest_id -> Redis Sorted Set ZSET of user_id scored by solved+penalty)',
      ],
      apiSketch: `POST /v1/problems/{id}/submit
{ "language": "python3", "code": "def solve(): ..." }
-> 202 { "submissionId": "sub-881", "status": "QUEUED" }

GET /v1/submissions/sub-881  (or WebSocket / SSE push)
-> 200 { "verdict": "AC", "runtimeMs": 48, "memoryMb": 16.4, "passedTests": "52/52" }`,
      highLevelDesign: [
        {
          vi: 'API nộp bài lưu dòng submission (`QUEUED`), rate-limit theo user và đẩy job vào **các hàng đợi ưu tiên tách biệt** (`run-fast` vs `submit-full` vs `contest`).',
          en: 'Submission API persists the submission row (`QUEUED`), rate-limits per user, and pushes a job to **separate priority queues** (`run-fast` vs `submit-full` vs `contest`).',
        },
        {
          vi: '**Judge Worker** lấy job, đọc test case đã cache từ **Object Storage (S3)** và thực thi code trong **Firecracker microVM / gVisor** gia cố chặt (rootfs read-only, chặn mạng ra ngoài, giới hạn `cgroups` CPU/RAM/disk, `seccomp`, timeout cứng).',
          en: 'Stateless **Judge Workers** pull jobs, fetch cached test cases from **Object Storage (S3)**, and run code inside hardened **Firecracker microVMs / gVisor** (read-only rootfs, zero outbound network, strict `cgroups` CPU/RAM/disk limits, `seccomp`, hard kill timeout).',
        },
        {
          vi: 'Worker ghi verdict + runtime về SQL, đẩy kết quả tới client qua SSE/WebSocket (hoặc polling ngắn) và cập nhật **Redis Sorted Set (`ZSET`)** bảng xếp hạng contest.',
          en: 'Workers write final verdict + runtime back to SQL, push updates to waiting clients via SSE/WebSocket (or short polling), and update the contest **Redis Sorted Set (`ZSET`)**.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Docker container trần không an toàn để chạy code tùy ý từ người dùng?',
            en: 'Why are bare Docker containers unsafe for running arbitrary untrusted code?',
          },
          answer: {
            vi: 'Docker tiêu chuẩn dùng chung nhân Linux với máy chủ — một lỗi leo thang đặc quyền kernel hoặc fork bomb có thể thoát ra hoặc đánh sập bài nộp bên cạnh. MicroVM (**Firecracker**) hoặc user-space kernel (**gVisor**) cung cấp ranh giới cô lập cứng với thời gian khởi động rất nhanh (~100 ms hoặc tức thì từ warm pool).',
            en: 'Standard Docker containers share the host Linux kernel — a single kernel privilege-escalation exploit or fork bomb can escape or crash sibling submissions. MicroVMs (**Firecracker**) or user-space kernels (**gVisor**) provide strong hardware/syscall isolation with ~100 ms cold-start (or near-instant from warm pools).',
          },
        },
        {
          question: {
            vi: 'Chịu đựng bão nộp bài phút chót của contest 50k người như thế nào?',
            en: 'How do you absorb a 50k-user contest final-minute submission rush without timeouts?',
          },
          answer: {
            vi: 'Pre-warm pool sandbox trước giờ thi 10 phút, tách riêng worker contest khỏi lưu lượng thường, áp cooldown mỗi user (1 submit / 5–10 s) và trả `202 Accepted` ngay để client nhận kết quả bất đồng bộ.',
            en: 'Pre-warm sandbox pools 10 minutes before contest start, isolate contest workers from normal traffic, apply a per-user cooldown (1 submit / 5–10 s), and return `202 Accepted` immediately so clients poll/stream verdicts asynchronously while queues drain steadily.',
          },
        },
      ],
      buildingBlocks: [
        'bb-message-queue',
        'bb-object-storage',
        'bb-sql-db',
        'bb-cache-redis',
        'bb-realtime-gateway',
      ],
      hint: {
        vi: 'Dành phần Deep Dive xứng đáng cho **Mô hình đe dọa Sandbox** (Firecracker/gVisor, cgroups, cấm egress mạng, seccomp, giới hạn PID chống fork bomb) — đó là linh hồn bài LeetCode!',
        en: 'Spend serious Deep Dive time on the **Sandbox Threat Model** (Firecracker/gVisor, cgroups, no network egress, seccomp, fork-bomb PID cap) — that is the heart of LeetCode!',
      },
      edgeCases: [
        {
          vi: 'Vòng lặp vô tận / fork bomb → khóa cứng số PID, giới hạn CPU time và kill theo đồng hồ thực.',
          en: 'Infinite loop / fork bomb (`:(){ :|:& };:`) -> enforce PID limit, CPU time cap, and hard wall-clock kill.',
        },
        {
          vi: 'Code cố in 10 GB ra stdout hoặc ghi đầy `/tmp` (chặn trần buffer stdout & tmpfs).',
          en: 'Code trying to print 10 GB to stdout or fill `/tmp` (cap stdout buffer & tmpfs size).',
        },
        {
          vi: 'Rò rỉ hidden test case qua thông báo lỗi/timing (lọc sạch stderr khi trả kết quả hidden test).',
          en: 'Hidden test case leakage via timing or error messages (sanitize stderr/output diff for hidden cases).',
        },
        {
          vi: 'Mã hóa tie-breaker leaderboard trong score của Redis ZSET (`solved_count * 10^10 - penalty_seconds`).',
          en: 'Contest tie-breaker encoding in Redis ZSET score (`solved_count * 10^10 - penalty_seconds`).',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'design',
      id: 'sd-w12-message-queue',
      day: 4,
      title: 'Design a Distributed Message Queue',
      difficulty: 'Hard',
      pattern: 'Partitioned Append-Only Log + ISR Replication + Consumer Groups',
      exerciseType: 'mock',
      timeboxMinutes: 45,
      referenceUrl: 'https://kafka.apache.org/intro/',
      referenceSource: 'Apache Kafka — Introduction & Architecture',
      prompt: {
        vi: 'Mock 45 phút: Thiết kế hàng đợi thông điệp / event log phân tán throughput cao như Apache Kafka hỗ trợ consumer group pub/sub, thứ tự chặt theo partition, lưu trữ bền vững và mở rộng ngang.',
        en: '45-minute mock: Design a high-throughput distributed message queue / event log like Apache Kafka supporting pub/sub consumer groups, strict per-partition ordering, durable retention, and horizontal scaling.',
      },
      functionalRequirements: [
        {
          vi: 'Producer gửi bản tin vào topic đặt tên (có thể kèm key để đảm bảo thứ tự).',
          en: 'Producers publish messages to named topics (optionally keyed for ordering).',
        },
        {
          vi: 'Consumer group đọc phối hợp; mỗi partition do tối đa một consumer trong group phụ trách.',
          en: 'Consumer groups read messages cooperatively; each partition is owned by at most one consumer per group.',
        },
        {
          vi: 'Hỗ trợ giữ dữ liệu bền vững (vd 7 ngày) và replay lại từ offset cũ.',
          en: 'Support durable retention (e.g., 7 days) and replay from historical offsets.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Throughput cực cao: hàng triệu message/giây toàn cụm nhờ disk I/O tuần tự.',
          en: 'High throughput: millions of messages/sec across brokers via sequential disk I/O.',
        },
        {
          vi: 'Độ trễ publish/consume thấp (< 10–50 ms p99).',
          en: 'Low publish/consume latency (< 10–50 ms p99).',
        },
        {
          vi: 'Không mất dữ liệu với lệnh ghi đã xác nhận (`acks=all`) khi hỏng 1 broker.',
          en: 'Zero data loss for acknowledged writes (`acks=all`) across single-broker failure.',
        },
      ],
      estimation: {
        vi: '1M message/s toàn cụm, payload TB 1 KB → 1 GB/s ingress (~86 TB/ngày thô, ~30 TB/ngày nén zstd/lz4). Với retention 7 ngày và nhân bản 3×: `30 TB × 7 × 3 ≈ 630 TB` ổ đĩa trải trên khoảng 60–80 storage broker (~8–10 TB NVMe/SSD mỗi máy).',
        en: '1M messages/sec across cluster, avg payload 1 KB -> 1 GB/s ingress (~86 TB/day raw, ~30 TB/day compressed with zstd/lz4). With 7-day retention and 3x replication factor: `30 TB * 7 * 3 ≈ 630 TB` disk across e.g. 60–80 storage brokers (~8–10 TB NVMe/SSD each).',
      },
      coreEntities: [
        'topic_metadata(topic, partition_id, leader_broker, replica_brokers, isr_set)',
        'segment_file(000000.log, 000000.index, base_offset) on disk',
        'consumer_offsets(group_id, topic, partition_id, committed_offset)',
      ],
      apiSketch: `produce(topic="orders", key="user-42", payload=bytes, acks="all")
-> { partition: 7, offset: 9182734, timestamp: ... }

fetch(topic="orders", partition=7, fromOffset=9182734, maxBytes=1048576)
-> { records: [...], highWatermark: 9182799 }

commitOffset(groupId="billing", topic="orders", partition=7, offset=9182799)`,
      highLevelDesign: [
        {
          vi: 'Chia mỗi topic thành **N partitions** phân bố trên cụm **Brokers**; băm `key` chọn partition để giữ thứ tự tuyệt đối cho các bản tin liên quan.',
          en: 'Split each topic into **N partitions** distributed across stateless-routing **Brokers**; hash `key` to pick a partition so related messages maintain strict total ordering.',
        },
        {
          vi: 'Lưu từng partition thành file **append-only log chia segment** trên đĩa (kèm sparse offset index), cắt file mỗi 1 GB để xóa dữ liệu hết hạn cực nhanh.',
          en: 'Persist each partition as an immutable **append-only segmented log** on disk (with sparse offset index), rolling files at 1 GB for fast retention deletion.',
        },
        {
          vi: 'Nhân bản **Leader–Follower** với tập **In-Sync Replicas (ISR)** điều phối bởi Raft controller (KRaft); chỉ cho consumer đọc đến **High Watermark** (đã đồng bộ đủ ISR) để tránh đọc nhầm dữ liệu có thể mất.',
          en: 'Use **Leader–Follower replication** with an **In-Sync Replica (ISR)** set managed by a Raft controller (KRaft); expose messages only up to the **High Watermark** (replicated across all ISR nodes) for zero-loss reads.',
        },
        {
          vi: 'Điều phối **Consumer Group** qua Group Coordinator quản lý heartbeat, rebalance partition và lưu offset vào một compacted topic nội bộ.',
          en: 'Coordinate **Consumer Groups** via a Group Coordinator handling heartbeat membership, partition rebalancing, and offset commits stored in an internal compacted topic.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao Kafka đạt tốc độ GB/s dù lưu log xuống đĩa thay vì RAM?',
            en: 'How does Kafka read/write at GB/s even when storing logs on disk instead of RAM?',
          },
          answer: {
            vi: 'Nhờ 3 lợi thế cấp OS: (1) **Ghi tuần tự append-only** tránh seek ngẫu nhiên chậm; (2) **OS Page Cache** phục vụ consumer nóng thẳng từ RAM kernel không làm phình JVM heap/GC; (3) **Zero-copy (`sendfile`)** bắn byte thẳng từ page cache ra network socket không copy qua user space.',
            en: 'Three OS-level wins: (1) **Sequential disk appends** avoid slow random seeks; (2) **OS Page Cache** serves hot consumers straight out of kernel RAM with zero JVM heap/GC bloat; (3) **Zero-copy (`sendfile`)** streams bytes directly from page cache to the network socket without copying into user space.',
          },
        },
        {
          question: {
            vi: 'Tại sao để consumer pull thay vì broker push thẳng bản tin?',
            en: 'Why pull-based consumers instead of pushing messages straight from brokers?',
          },
          answer: {
            vi: 'Pull giúp consumer chậm tự đọc theo sức của mình (backpressure tự nhiên) và gộp lô nhiều bản tin trong 1 round-trip mạng để tăng throughput. Push rất dễ làm ngộp consumer yếu và phải xây cơ chế flow control phức tạp phía broker.',
            en: 'Pull lets slow consumers read at their own pace (natural backpressure) and batch multiple records in one network trip for huge throughput. Push risks overwhelming struggling consumers and requires complex broker-side flow control.',
          },
        },
      ],
      buildingBlocks: ['bb-event-stream', 'bb-coordination', 'bb-message-queue'],
      hint: {
        vi: 'Mở nắp hộp đen Kafka ra: trình bày rõ **segment file append-only**, **page cache + `sendfile`**, **ISR + High Watermark** và **consumer group rebalancing**.',
        en: 'Open the black box: explain **partitioned append-only segment files**, **page cache + `sendfile`**, **ISR + High Watermark**, and **consumer group rebalancing**.',
      },
      edgeCases: [
        {
          vi: 'Producer retry sau khi mất ack gây ghi trùng (dùng sequence number cho idempotent producer).',
          en: 'Producer retries after dropped ack causing duplicate records (idempotent producer sequence numbers).',
        },
        {
          vi: 'Hot key dồn toàn bộ tải vào 1 partition (salt key khi không đòi hỏi thứ tự tuyệt đối).',
          en: 'Hot key skewing all traffic to one partition (add salting or sub-key when strict ordering isn’t required).',
        },
        {
          vi: 'Consumer chậm gây bão rebalance "stop-the-world" (dùng incremental cooperative rebalancing).',
          en: 'Slow consumer blocking a rebalance storm ("stop-the-world" -> use incremental cooperative rebalancing).',
        },
        {
          vi: 'Xóa dữ liệu cũ hiệu quả (xóa nguyên file segment hết hạn thay vì delete từng dòng).',
          en: 'Deleting old data efficiently (drop whole expired segment files rather than row-by-row deletes).',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'design',
      id: 'sd-w12-doordash',
      day: 5,
      title: 'Design a Food Delivery App (DoorDash)',
      difficulty: 'Hard',
      pattern: 'Geo Search + Order Saga + Dual-Leg Dasher Dispatch',
      exerciseType: 'mock',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.uber.com/blog/engineering/',
      referenceSource: 'Uber / Real-Time Dispatch Engineering',
      prompt: {
        vi: 'Mock 45 phút: Thiết kế ứng dụng giao đồ ăn như DoorDash / GrabFood kết nối khách hàng, nhà hàng và tài xế (dasher) với tìm kiếm quán, checkout tin cậy, theo dõi đơn trực tiếp và điều phối tài xế theo ETA.',
        en: '45-minute mock: Design a food delivery platform like DoorDash / GrabFood connecting customers, restaurants, and couriers (dashers) with menu browsing, reliable checkout, live order tracking, and ETA-aware courier dispatch.',
      },
      functionalRequirements: [
        {
          vi: 'Duyệt quán ăn đang mở gần đó, thực đơn và thời gian giao ước tính.',
          en: 'Browse nearby open restaurants, menus, and estimated delivery times.',
        },
        {
          vi: 'Đặt đơn, gửi quán xác nhận chế biến và xử lý thanh toán an toàn.',
          en: 'Place food orders, notify restaurants to confirm/prep, and process payment safely.',
        },
        {
          vi: 'Ghép dasher ở gần quán đúng thời điểm món sắp xong.',
          en: 'Match an available dasher near the restaurant at the right prep time.',
        },
        {
          vi: 'Stream trực tiếp trạng thái đơn và vị trí GPS của tài xế về app khách.',
          en: 'Stream live order status and courier GPS location to the customer app.',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Không thất lạc hoặc trừ tiền trùng đơn giữa 3 bên khách/quán/tài xế.',
          en: 'Zero lost or double-charged orders across customer/restaurant/dasher coordination.',
        },
        {
          vi: 'Tìm quán độ trễ thấp (< 200 ms p99) giờ cao điểm trưa/tối.',
          en: 'Low latency restaurant search (< 200 ms p99) during lunch/dinner peaks.',
        },
        {
          vi: 'Thu nhận throughput cao cho luồng GPS tài xế.',
          en: 'High ingestion throughput for live dasher GPS pings.',
        },
      ],
      estimation: {
        vi: '10M DAU, 3M đơn/ngày (~35 đơn/s TB), dồn mạnh giờ trưa/tối (~300 đơn/s). 500k dasher online gửi GPS mỗi 5 s → 100k writes/s (~50 MB RAM nóng trên Redis/H3 index). Tracking live đẩy 300k đơn đang giao × 1 update/5 s = 60k sự kiện WebSocket/SSE mỗi giây.',
        en: '10M DAU, 3M orders/day (~35 orders/s avg), heavily skewed to lunch/dinner peaks (~300 orders/s). 500k active dashers pinging every 5 s -> 100k GPS writes/sec (~50 MB hot RAM in Redis/H3 index). Live tracking pushes 300k active deliveries * 1 update/5 s = 60k outbound WebSocket/SSE events/s.',
      },
      coreEntities: [
        'restaurants(id, h3_cell, menu_version, is_open, avg_prep_min)',
        'orders(order_id, customer_id, restaurant_id, dasher_id, status, total_cents, idempotency_key)',
        'dasher_locations(dasher_id, lat, lng, h3_cell, status) in Redis/in-memory',
        'dispatch_offers(offer_id, order_id, dasher_id, expires_at, status)',
      ],
      apiSketch: `GET /v1/restaurants?lat=10.77&lng=106.70&openNow=true

POST /v1/orders
Idempotency-Key: uuid
{ "restaurantId": "res-42", "items": [{ "itemId": "pho-1", "qty": 2 }], "paymentToken": "..." }

WSS /v1/orders/{orderId}/track
<- { "status": "PICKED_UP", "dasherLat": 10.779, "dasherLng": 106.698, "etaMin": 11 }`,
      highLevelDesign: [
        {
          vi: 'Phục vụ tìm kiếm quán từ **Search Index + bộ lọc H3 geo + Redis cache**; ảnh món ăn để trên CDN.',
          en: 'Serve restaurant discovery from **Search Index + H3 geo filter + Redis cache**; keep menu images on CDN.',
        },
        {
          vi: 'Điều phối checkout bằng **Orchestrated Order Saga**: kiểm tra giỏ hàng & quán mở → giữ tiền authorize thẻ → báo quán (`PENDING_CONFIRM`) → trừ tiền thật khi quán nhận (void/hoàn nếu quán từ chối).',
          en: 'Drive checkout with an **Orchestrated Order Saga**: validate cart & store open -> authorize payment (hold funds) -> notify restaurant (`PENDING_CONFIRM`) -> capture payment on acceptance (compensate/void on reject).',
        },
        {
          vi: 'Ghi vị trí dasher vào **chỉ mục H3/Redis Geo trên RAM** (giống mô hình ephemeral của Uber).',
          en: 'Ingest dasher GPS pings into **in-memory H3/Redis Geo index** (same ephemeral pattern as Uber).',
        },
        {
          vi: 'Lập lịch **Just-in-Time Dasher Dispatch** căn theo `prep_time - travel_to_store` kèm atomic offer lease 20 s để món ăn luôn nóng và tài xế không phải chờ lâu.',
          en: 'Schedule **Just-in-Time Dasher Dispatch** timed to `prep_time - travel_to_store` using atomic 20 s offer leases so food stays hot and couriers don’t wait idle.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Điều phối của DoorDash khác với ghép chuyến Uber chỗ nào?',
            en: 'How does DoorDash dispatch differ from Uber ride matching?',
          },
          answer: {
            vi: 'Uber ghép tài xế gần nhất cho khách đang đứng đợi *ngay lập tức*. Giao đồ ăn là bài toán **hai chặng kèm thời gian nấu món**: điều tài xế tới quán ngay khi khách vừa đặt sẽ khiến họ đứng chờ không 20 phút. Bộ điều phối phải dự đoán `(prep_time + pickup_travel)` để canh đúng thời điểm phát offer (hoặc ghép 2 đơn gần nhau cùng hướng).',
            en: 'Uber matches a moving rider to the nearest driver *immediately* (pickup ETA is everything). Food delivery is a **two-leg problem with prep time**: dispatching a dasher right at order creation wastes 20 minutes standing in the kitchen. Dispatch must estimate `(restaurant_prep_time + pickup_travel_time)` and time the offer (or batch two nearby orders going the same direction).',
          },
        },
        {
          question: {
            vi: 'Xử lý thế nào nếu máy tính bảng ở nhà hàng im lặng không bấm nhận đơn mới?',
            en: 'How do you handle a restaurant silently ignoring a new order tablet?',
          },
          answer: {
            vi: 'Đặt bước timeout chặt trong Order Saga (vd 3 phút): bắn push/SMS nhắc nhở leo thang ở mốc 60 s và 120 s; quá 180 s chưa phản hồi thì tự hủy đơn, void authorize thanh toán và báo khách kịp thời.',
            en: 'Model a strict timeout step inside the Order Saga (e.g., 3 minutes): send escalating push/SMS alerts at 60 s and 120 s; if unacknowledged at 180 s, auto-cancel the order, void the payment authorization, and notify the customer promptly.',
          },
        },
      ],
      buildingBlocks: ['bb-geo-index', 'bb-sql-db', 'bb-cache-redis', 'bb-realtime-gateway', 'bb-event-stream'],
      hint: {
        vi: 'Ghi điểm khác biệt so với bài Uber nhờ nhấn mạnh **Order Saga 3 bên (khách + quán + dasher)** và **điều phối theo thời gian nấu món**!',
        en: 'Stand out from generic Uber answers by highlighting the **3-party Order Saga (customer + restaurant + dasher)** and **prep-time-aware dispatch**!',
      },
      edgeCases: [
        {
          vi: 'Món ăn vừa hết hàng ngay lúc khách thanh toán (quán từ chối/điều chỉnh → hoàn tiền một phần hoặc void auth).',
          en: 'Item goes out of stock right as customer clicks Pay (restaurant adjusts/rejects -> partial refund or void auth).',
        },
        {
          vi: 'Giá menu đổi trong lúc giỏ hàng đang mở (chụp snapshot giá món tại thời điểm tạo đơn).',
          en: 'Menu price changes while cart sits open (snapshot item prices on order creation).',
        },
        {
          vi: 'Mưa lớn làm hụt mạnh số dasher trong một khu vực (thu hẹp bán kính giao / phụ phí động).',
          en: 'Sudden rainstorm slashing dasher supply in one zone (throttling store radii / dynamic fees).',
        },
        {
          vi: 'Khách ẩn app xuống nền (tự chuyển từ WebSocket sang push APNs/FCM cho các mốc chính).',
          en: 'Customer backgrounding the app (seamlessly fall back from WebSocket to APNs/FCM milestone pushes).',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'design',
      id: 'sd-w12-object-storage-s3',
      day: 6,
      title: 'Design Object Storage (Amazon S3)',
      difficulty: 'Hard',
      pattern: 'Metadata/Data Plane Split + Append-Only Chunks + Erasure Coding',
      exerciseType: 'mock',
      timeboxMinutes: 45,
      referenceUrl: 'https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html',
      referenceSource: 'Amazon Dynamo / Distributed Storage Principles',
      prompt: {
        vi: 'Mock 45 phút: Thiết kế dịch vụ Object Storage phân tán bền vững cao như Amazon S3 hỗ trợ lưu đối tượng bất biến kích thước bất kỳ (`PUT`/`GET`/`DELETE`), multipart upload, versioning và độ bền 11 số 9.',
        en: '45-minute mock: Design a scalable, highly durable distributed Object Storage service like Amazon S3 supporting arbitrary-sized immutable objects (`PUT`/`GET`/`DELETE`), multipart uploads, versioning, and extreme durability.',
      },
      functionalRequirements: [
        {
          vi: 'Tạo bucket và lưu/đọc/xóa/liệt kê đối tượng bất biến theo `(bucket, key)`.',
          en: 'Create buckets and store, retrieve, delete, and list immutable objects by `(bucket, key)`.',
        },
        {
          vi: 'Hỗ trợ multipart upload cho file lớn (> 100 MB) và bật tắt versioning.',
          en: 'Support multipart uploads for large objects (> 100 MB) and optional object versioning.',
        },
        {
          vi: 'Liệt kê object theo tiền tố (`GET /bucket?prefix=logs/2027/`).',
          en: 'List objects cleanly by prefix (`GET /bucket?prefix=logs/2027/`).',
        },
      ],
      nonFunctionalRequirements: [
        {
          vi: 'Độ bền (Durability): 11 số 9 (99,999999999%/năm) trước hỏng ổ đĩa và rack.',
          en: 'Durability: 11 nines (99.999999999% annual durability across disk/rack failures).',
        },
        {
          vi: 'Availability: 99,99% kèm strong read-after-write consistency.',
          en: 'Availability: 99.99% with strong read-after-write consistency.',
        },
        {
          vi: 'Mở rộng tới exabyte qua hàng triệu file đủ mọi kích thước (KB đến TB).',
          en: 'Scale to exabytes of data across millions of objects of mixed sizes (KB to TB).',
        },
      ],
      estimation: {
        vi: '100 PB tổng dữ liệu, kích thước TB 1 MB → 100B object! Metadata ~1 KB/object → `100B × 1 KB = 100 TB` metadata (bắt buộc phải shard ngang!). Với **3× replication**, 100 PB thô tốn 300 PB ổ cứng; với **8+4 Erasure Coding**, chỉ tốn 150 PB — tiết kiệm hẳn **150 PB** phần cứng!',
        en: '100 PB total data, average object 1 MB -> 100B objects! Metadata per object ≈ 1 KB -> `100B * 1 KB = 100 TB` metadata (must be sharded horizontally!). With **3x replication**, 100 PB raw costs 300 PB disk; with **8+4 Erasure Coding**, it costs only 150 PB disk — saving **150 PB** of hardware!',
      },
      coreEntities: [
        'buckets(bucket_id, owner_id, region, versioning_enabled)',
        'object_metadata(bucket_id, object_key, version_id, size, etag, chunk_manifest_id, status)',
        'data_chunks(chunk_id, data_node_ids, ec_shard_info, checksum_crc32)',
      ],
      apiSketch: `PUT /{bucket}/{objectKey}  (or multipart: init -> uploadPart -> complete)
-> 200 OK { ETag: ""md5..."", VersionId: "v92" }

GET /{bucket}/{objectKey}   (supports HTTP Range: bytes=0-1023)
-> 200 OK  <byte stream>

GET /{bucket}?prefix=images/2027/&continuation-token=...
-> 200 { "objects": [...], "nextToken": "..." }`,
      highLevelDesign: [
        {
          vi: 'Tách biệt hoàn toàn **Metadata Service** (KV/SQL shard ánh xạ `(bucket, key)` → version & vị trí chunk) khỏi **Data Plane** (Storage Nodes lưu dữ liệu nhị phân bất biến).',
          en: 'Strictly separate the **Metadata Service** (sharded KV/SQL mapping `(bucket, key)` -> object version & chunk locations) from the **Data Plane** (Storage Nodes holding immutable raw byte blobs).',
        },
        {
          vi: 'Stream byte `PUT` vào **Data Nodes** gom nhiều object nhỏ thành các **file volume append-only cỡ lớn** (tránh cạn inode của ext4), kèm tính checksum cho từng khối.',
          en: 'Stream incoming `PUT` bytes through **Data Nodes** that pack many small objects into large **append-only volume files** (avoiding ext4 inode exhaustion), computing checksums per block.',
        },
        {
          vi: 'Bảo vệ độ bền xuyên failure domain (rack/AZ) bằng **3× replication** cho file nhỏ nóng và **Reed-Solomon Erasure Coding (vd 8+4)** cho volume lớn/ấm.',
          en: 'Protect durability across failure domains (racks/AZs) using **3x replication** for hot small objects and **Reed-Solomon Erasure Coding (e.g., 8+4)** for warm/large immutable volumes.',
        },
        {
          vi: 'Chỉ commit metadata trỏ tới volume/offset SAU khi tầng lưu trữ xác nhận ghi bền vững (đảm bảo strong read-after-write); chạy **scrubber** nền kiểm tra checksum và tự tái tạo shard lỗi.',
          en: 'Commit metadata pointing to the durably written volume/offset ONLY after storage acknowledges success (guaranteeing strong read-after-write consistency); run background **scrubbers** verifying checksums and repairing degraded shards.',
        },
      ],
      deepDives: [
        {
          question: {
            vi: 'Tại sao phải gom hàng triệu object nhỏ 50 KB vào file volume append-only lớn (pattern Haystack)?',
            en: 'Why pack millions of small 50 KB objects into large append-only volume files (Haystack pattern)?',
          },
          answer: {
            vi: 'Lưu 100B file nhỏ thành từng file POSIX rời rạc làm tốn sạch inode và ép ổ cứng seek nhiều lần mỗi lượt GET (tra thư mục → inode → dữ liệu). Gom tuần tự vào volume 10–64 GB giúp tra cứu offset trên RAM và đọc xong object chỉ với **đúng 1 lần seek đĩa**.',
            en: 'Storing 100B tiny files as individual POSIX files wastes inodes and forces multiple disk seeks per GET (directory lookup -> inode -> data). Packing them sequentially into 10–64 GB append-only volumes lets a single RAM offset lookup serve the object in **one disk read**.',
          },
        },
        {
          question: {
            vi: 'Erasure Coding (8+4) vs 3× Replication — đánh đổi cụ thể là gì?',
            en: 'Erasure Coding (8+4) vs 3x Replication — what are the exact trade-offs?',
          },
          answer: {
            vi: '3× replication tốn 200% overhead (300% tổng) nhưng đọc cực nhanh, ít CPU và khôi phục đơn giản. Erasure Coding (8 data + 4 parity) chịu hỏng tới 4 node/rack cùng lúc với chỉ **50% overhead** (150% tổng), đánh đổi bằng CPU và băng thông mạng cao hơn lúc ghi và lúc tái tạo shard hỏng.',
            en: '3x replication adds 200% storage overhead (300% total) but offers instant low-CPU reads and simple recovery. Erasure Coding (8 data + 4 parity shards) survives up to 4 simultaneous node/rack failures at only **50% overhead** (150% total), trading extra CPU/network bandwidth during writes and degraded shard rebuilds.',
          },
        },
        {
          question: {
            vi: 'Xử lý `DELETE` và dọn rác (GC) an toàn thế nào?',
            en: 'How do you handle object `DELETE` and orphan garbage collection safely?',
          },
          answer: {
            vi: 'Không bao giờ viết lại file volume hàng GB ngay khi xóa. Chỉ ghi tombstone nhẹ ở Metadata DB (lần `GET` sau trả ngay 404), rồi để compaction chạy nền viết lại volume khi tỉ lệ dữ liệu chết vượt ngưỡng (vd >30%).',
            en: 'Never rewrite multi-GB volume files synchronously on DELETE. Write a lightweight tombstone in Metadata DB (so `GET` immediately returns 404), then let background compaction rewrite volumes once dead space crosses a threshold (e.g., >30%).',
          },
        },
      ],
      buildingBlocks: [
        'bb-object-storage',
        'bb-nosql-kv',
        'bb-wide-column',
        'bb-coordination',
        'bb-load-balancer',
      ],
      hint: {
        vi: 'Đừng coi S3 là hộp đen thần kỳ — mở ruột ra trình bày: **tách Metadata vs Data plane**, **volume append-only kiểu Haystack**, **toán Erasure Coding 8+4** và **checksum scrubbing** cho 11 số 9!',
        en: 'Don’t treat S3 as a magic box — open it up: **Metadata vs Data plane**, **Haystack append-only volumes for small files**, **8+4 Erasure Coding math**, and **checksum scrubbing** for 11 nines!',
      },
      edgeCases: [
        {
          vi: 'Lỗi lật bit âm thầm (silent bit rot) trên ổ đĩa ít truy cập (scrubber nền quét checksum và tự vá từ parity shard).',
          en: 'Silent bit rot on idle disks (continuous background checksum scrubbing + auto-repair from parity shards).',
        },
        {
          vi: 'Client crash giữa chừng multipart upload (lifecycle policy tự hủy & thu hồi part chưa commit sau 7 ngày).',
          en: 'Client crashes midway through multipart upload (lifecycle policy aborts & reclaims uncommitted parts after 7 days).',
        },
        {
          vi: 'Liệt kê/ghi dồn vào prefix nóng (hash phân vùng metadata bucket+prefix hợp lý).',
          en: 'Hot prefix listing/write hotspot (hash bucket+prefix metadata partitions cleanly).',
        },
        {
          vi: 'Nhiều `PUT` đồng thời ghi đè cùng một key (hoán đổi version metadata nguyên tử đảm bảo last-writer-wins tuyến tính, không bao giờ đọc phải dữ liệu ghi dở).',
          en: 'Concurrent `PUT` overwriting the same key (atomic metadata version swap guarantees linearizable last-writer-wins with zero half-written reads).',
        },
      ],
      isMockSession: true,
    },
  ],
});
