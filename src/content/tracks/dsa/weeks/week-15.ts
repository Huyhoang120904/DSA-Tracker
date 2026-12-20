import { defineWeek, type DsaLesson } from '@/content/schema';

export const week15 = defineWeek<DsaLesson>({
  week: 15,
  phase: 5,
  title: {
    vi: 'Thi thử tính giờ & Tổng duyệt phỏng vấn',
    en: 'Timed Mocks & Interview Capstone',
  },
  subtitle: {
    vi: 'Mô phỏng phỏng vấn ẩn 35 phút với bài trộn pattern + dọn sạch hàng đợi Đỏ.',
    en: 'Blind 35-minute mixed Medium/Hard simulations + clear your Red queue.',
  },
  shortLabel: {
    vi: 'Thi thử & Tổng duyệt',
    en: 'Timed Mocks & Review',
  },
  topicKey: 'Interview Craft',
  focusPatterns: ['Blind Pattern ID', '35-Min Timed Coding', 'Talk-Aloud Dry Run', 'Red-Queue Clearance'],
  prerequisites: [7, 11, 13, 14],
  mindmap: { cx: 380, y: 1002 },
  resourceIds: ['tih-coding', 'neetcode-roadmap', 'grind-75', 'pramp', 'tih-behavioral'],
  capsule: {
    title: {
      vi: 'Behavioral STAR & Checklist phỏng vấn cuối',
      en: 'Behavioral STAR & Final Interview Checklist',
    },
    category: 'Behavioral',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Chuẩn bị 4 câu chuyện STAR ngắn gọn: lỗi khó từng debug, bất đồng quan điểm, deadline gấp, dự án tự hào.',
        en: 'Prepare 4 concise STAR stories: tough bug/debugging, disagreement/feedback, tight deadline, proud project.',
      },
      {
        vi: 'Chỉnh câu giới thiệu 60 giây nêu bật sản phẩm đã làm và tốc độ tự học.',
        en: 'Verify your 60-second "Tell me about yourself" pitch highlights shipped work and learning speed.',
      },
      {
        vi: 'Chuẩn bị 3 câu hỏi thông minh để hỏi lại interviewer (tech stack, onboarding, review code).',
        en: 'Prepare 3 thoughtful questions to ask the interviewer (team stack, onboarding, code review culture).',
      },
      {
        vi: 'Thực hành nói to đủ 5 bước trên mọi bài mock: Hỏi rõ -> Brute force -> Tối ưu -> Code -> Chạy tay.',
        en: 'Run the 5-step coding loop out loud on every mock: Clarify -> Brute Force -> Optimize -> Code -> Dry Run.',
      },
    ],
    interviewPrompt: {
      vi: 'Kể về một lần bạn mắc lỗi kỹ thuật hoặc bất đồng ý kiến với đồng đội. Bạn đã xử lý thế nào?',
      en: 'Tell me about a time you made a technical mistake or disagreed with a teammate. How did you handle it?',
    },
    resourceIds: ['tih-behavioral', 'tih-coding', 'pramp'],
  },
  theory: {
    readMinutes: 14,
    diagramKey: 12,
    mentalModel: {
      vi: 'Ở tuần cuối, bạn không học thêm cấu trúc mới mà rèn **phản xạ nhận diện pattern trong 3 phút đầu** từ giới hạn `n` và **kỹ năng giao tiếp có cấu trúc**. Một ứng viên trình bày mạch lạc, tự bắt được edge case khi dry-run luôn ghi điểm cao hơn người im lặng gõ code 30 phút.',
      en: 'Week 15 builds **pattern recognition inside the first 3 minutes** (starting from constraint `n`) and **structured talk-aloud execution**. Clear communication plus disciplined dry-running beats silent coding every single time.',
    },
    analogy: {
      vi: 'Giống tổng duyệt trước giờ lên sân khấu: bấm giờ nghiêm ngặt 35 phút, nói to từng quyết định như đang đứng trước interviewer thật, dọn sạch toàn bộ bài Đỏ và chuẩn bị sẵn 4 câu chuyện STAR sắc nét.',
      en: 'Like a full dress rehearsal: run a strict 35-minute clock, narrate trade-offs aloud, clear every remaining Red-queue item, and rehearse 4 crisp STAR behavioral stories.',
    },
    diagramCaption: {
      vi: 'Phân bổ chuẩn 35 phút cho một bài Medium: Hỏi rõ (0–5) → Brute & Pattern (5–10) → Code Python (10–25) → Dry-run (25–32) → Big-O (32–35).',
      en: 'Ideal 35-minute Medium pacing: Clarify (0–5) → Brute & Pattern (5–10) → Code (10–25) → Dry-run (25–32) → Big-O (32–35).',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Phút 0–5: Mới đọc xong đề bài',
          en: 'Minutes 0–5: Reading the prompt',
        },
        pattern: 'Clarify & Examples',
        complexity: '5 min',
        why: {
          vi: 'Chốt kích thước n, số âm, trùng lặp, đồ thị có chu trình không.',
          en: 'Pin down n, negatives, duplicates, cycles, and empty cases.',
        },
      },
      {
        signal: {
          vi: 'Phút 5–10: Chọn hướng tối ưu',
          en: 'Minutes 5–10: Locking approach',
        },
        pattern: 'Brute → Signal → Optimal',
        complexity: '5 min',
        why: {
          vi: 'Nói brute force trước để tự lộ ra nút thắt cần loại bỏ.',
          en: 'Brute force exposes the exact bottleneck to eliminate.',
        },
      },
      {
        signal: {
          vi: 'Phút 10–25: Triển khai code sạch',
          en: 'Minutes 10–25: Clean coding',
        },
        pattern: 'Narrate & Modularize',
        complexity: '15 min',
        why: {
          vi: 'Vừa gõ vừa giải thích bất biến chính; đặt tên biến rõ nghĩa.',
          en: 'Narrate invariants as you write readable, idiomatic Python.',
        },
      },
      {
        signal: {
          vi: 'Phút 25–35: Kiểm chứng & Big-O',
          en: 'Minutes 25–35: Verify & Analyze',
        },
        pattern: 'Manual Dry-Run + Trade-offs',
        complexity: '10 min',
        why: {
          vi: 'Chạy tay tối thiểu 1 case thường + 1 edge case trước khi chốt.',
          en: 'Trace a happy path plus boundary inputs before declaring done.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Kịch bản talk-aloud 35 phút chuẩn phỏng vấn Python',
        en: '35-Minute Interview Talk-Aloud Script',
      },
      code: `# Stage 1 (0–5 min) — Clarify constraints & edge cases
#   "Can the input be empty, contain duplicates, or negative values?
#    What is the upper bound on n? Can I mutate the input in place?"
#
# Stage 2 (5–10 min) — Brute force -> Constraint clue -> Optimal
#   "A brute-force nested check takes O(n^2) time, O(1) space.
#    Since n can reach 10^5, I need O(n) or O(n log n).
#    Looking at the repeated lookup / range rule, I'll use <Pattern>."
#
# Stage 3 (10–25 min) — Clean Python implementation (ask to proceed first!)
#   Write helper names cleanly; state loop invariants aloud as you code.
#
# Stage 4 (25–32 min) — Manual dry-run checklist
#   Trace 1) typical example  2) empty / single element  3) duplicates / boundary
#
# Stage 5 (32–35 min) — Complexity & follow-ups
#   "Time is O(...), extra space is O(...) excluding output.
#    If memory is tight / data streams in, I would adapt it using..."`,
    },
    dryRun: {
      input: 'Phiên Mock 35 phút với bài Medium ẩn nhãn chủ đề',
      steps: [
        {
          vi: 'Bật timer 35p, KHÔNG nhìn tag Pattern hoặc gợi ý trước phút 18.',
          en: 'Start 35m timer; keep pattern tags and hints hidden until minute 18.',
        },
        {
          vi: 'Phút 0–5: viết ra 2 ví dụ tự nghĩ (có edge case) và đọc to ràng buộc `n`.',
          en: 'Min 0–5: write 2 custom examples (including edge case) and check `n`.',
        },
        {
          vi: 'Phút 25–32: dùng bảng giá trị biến để chạy tay từng dòng code trước khi bấm Run.',
          en: 'Min 25–32: trace a variable state table line by line before hitting Run.',
        },
      ],
      output: 'Hoàn thành mạch lạc, tự tin dưới áp lực thời gian thật',
    },
    pitfalls: [
      {
        vi: 'Vừa đọc xong đề đã lao vào gõ code mà chưa thống nhất hướng giải với interviewer.',
        en: 'Jumping into code before aligning on constraints and approach with the interviewer.',
      },
      {
        vi: 'Im lặng hoàn toàn khi bị kẹt ở phút 15 thay vì nói to 2 giả thuyết đang kiểm tra để interviewer gợi ý.',
        en: 'Freezing silently at minute 15 instead of narrating trade-offs so the interviewer can nudge you.',
      },
      {
        vi: 'Ôn lại bài Đỏ bằng cách đọc thuộc lòng code đáp án thay vì tự gõ lại từ màn hình trắng.',
        en: 'Reviewing Red problems by re-reading memorized solutions instead of re-solving from a blank editor.',
      },
      {
        vi: 'Nói chuyện hành vi (behavioral) lan man toàn "em/team em làm" mà thiếu phần `Action` cá nhân và số liệu `Result`.',
        en: 'Giving vague "we did X" behavioral answers without clear personal `Action` and measurable `Result`.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w12-constraints',
        title: {
          vi: 'Đọc ngược Big-O & Pattern từ giới hạn kích thước `n`',
          en: 'Reverse-Engineering Big-O & Pattern from Constraints `n`',
        },
        explanation: {
          vi: 'Giới hạn `n` trong đề bài thực chất là một "mật mã gợi ý" hợp pháp mà tác giả luôn để lại. Máy chấm thông thường xử lý ổn định khoảng ~10⁷–10⁸ phép toán cơ bản mỗi giây (với Python an toàn hơn là ~10⁶–10⁷). Chỉ cần liếc dòng `1 <= n <= ...` ở cuối đề là bạn loại ngay được 80% hướng sai trước khi tốn thời gian suy nghĩ.',
          en: 'The constraint `n` at the bottom of a prompt is a legitimate roadmap to the intended complexity. Standard judges comfortably handle ~10⁷–10⁸ simple ops (aim for ~10⁶–10⁷ in Python). Reading `n` first eliminates 80% of dead-end approaches before you spend a single minute designing.',
        },
        bullets: [
          {
            vi: 'Từ khóa → Sliding Window / Two Pointers: "contiguous subarray", "longest/shortest substring", "sorted array", "in-place".',
            en: 'Keywords → Sliding Window / Two Pointers: "contiguous subarray", "longest/shortest substring", "sorted array", "in-place".',
          },
          {
            vi: 'Từ khóa → Binary Search on Answer: "minimize the maximum", "maximize the minimum", "minimum capacity/speed to finish in H hours".',
            en: 'Keywords → Binary Search on Answer: "minimize the maximum", "maximize the minimum", "smallest feasible speed/capacity".',
          },
          {
            vi: 'Từ khóa → Graph / Topo / DSU: "prerequisites / build order" (Kahn), "connected components / redundant edge" (DSU), "shortest steps/minutes" (BFS/Dijkstra).',
            en: 'Keywords → Graph / Topo / DSU: "prerequisites" (Kahn), "connected groups / redundant edge" (DSU), "minimum steps/time" (BFS/Dijkstra).',
          },
          {
            vi: 'Từ khóa → DP: "count number of ways", "minimum cost to reach end", "can partition into subset", khi Greedy thất bại với phản ví dụ nhỏ.',
            en: 'Keywords → DP: "count number of ways", "min/max cost", "partition subset", or whenever a greedy rule breaks on a small counterexample.',
          },
        ],
        keyInsight: {
          vi: 'Nếu `n <= 20`, hãy nghĩ tới Backtracking; nếu `n == 10⁵`, O(n²) chắc chắn TLE — chỉ tập trung vào O(n) hoặc O(n log n).',
          en: 'When `n <= 20`, think Backtracking; when `n == 10⁵`, discard O(n²) immediately and target O(n) or O(n log n).',
        },
        complexityTable: [
          {
            operation: 'n <= 12',
            average: 'O(n!)',
            worst: 'Permutations / TSP',
            note: {
              vi: 'Backtracking liệt kê hoán vị, N-Queens, vét cạn hoàn toàn.',
              en: 'Permutations, N-Queens, exhaustive backtracking.',
            },
          },
          {
            operation: 'n <= 20–25',
            average: 'O(2ⁿ)',
            worst: 'Subsets / Bitmask',
            note: {
              vi: 'Backtracking chọn/bỏ, tổ hợp, Meet-in-the-middle hoặc Bitmask DP.',
              en: 'Subsets, choose/skip DFS, combination search, or bitmask DP.',
            },
          },
          {
            operation: 'n <= 500',
            average: 'O(n³)',
            worst: '3D DP / Floyd-Warshall',
            note: {
              vi: '3 vòng lặp lồng nhau, Interval DP cơ bản, nhân ma trận.',
              en: 'Interval DP, Floyd-Warshall, small triple-loop checks.',
            },
          },
          {
            operation: 'n <= 5,000',
            average: 'O(n²)',
            worst: '2D DP / Nested Loops',
            note: {
              vi: 'So sánh mọi cặp, LCS / Edit Distance, lưới nhỏ.',
              en: '2D string/grid DP (LCS, Edit Distance) or pairwise scans.',
            },
          },
          {
            operation: 'n <= 10⁵',
            average: 'O(n log n)',
            worst: 'Sort / Heap / BS / D&C',
            note: {
              vi: 'Merge Intervals, Dijkstra, Top-K Heap, Binary Search on Answer.',
              en: 'Sorting, Intervals, Heaps, Dijkstra, Binary Search on Answer.',
            },
          },
          {
            operation: 'n <= 10⁶',
            average: 'O(n)',
            worst: 'Hash / Window / Stack',
            note: {
              vi: 'HashMap, Two Pointers, Sliding Window, Monotonic Stack, BFS/DFS, 1D DP.',
              en: 'HashMap, Two Pointers, Sliding Window, Monotonic Stack, 1D DP, BFS/DFS.',
            },
          },
          {
            operation: 'n > 10⁸',
            average: 'O(log n) / O(1)',
            worst: 'Binary Search / Math',
            note: {
              vi: 'Không thể duyệt hết mảng! Dùng tìm kiếm nhị phân hoặc công thức toán học.',
              en: 'You cannot even iterate to `n` — use Binary Search, math, or bit tricks.',
            },
          },
        ],
      },
      {
        id: 'w12-pacing-protocol',
        title: {
          vi: 'Quy trình thực thi Talk-Aloud 5 bước trong 35 phút',
          en: 'The 35-Minute 5-Stage Talk-Aloud Execution Protocol',
        },
        explanation: {
          vi: 'Rất nhiều ứng viên giỏi thuật toán vẫn trượt vòng phỏng vấn vì quản lý thời gian kém: tốn 20 phút nghĩ tối ưu trong im lặng, gõ vội 10 phút đầy lỗi biên và hết giờ trước khi test. Hãy tập quy trình 5 giai đoạn cố định này cho mọi buổi mock — và đặc biệt chuẩn bị sẵn phương án cứu nguy nếu bị kẹt ở phút 15.',
          en: 'Strong problem-solvers still fail interviews from poor pacing: 20 silent minutes chasing perfection, 10 rushed minutes coding bugs, zero testing. Drill this fixed 5-stage protocol in every mock — including an explicit rescue playbook when stuck at minute 15.',
        },
        bullets: [
          {
            vi: '0–5 phút (Clarify): nhắc lại đề bằng lời mình, hỏi input rỗng/âm/trùng lặp/sorted chưa, viết 1 ví dụ ngắn.',
            en: '0–5 min (Clarify): restate the prompt, verify empty/negative/duplicate/sorted assumptions, walk through one small example.',
          },
          {
            vi: '5–10 phút (Brute → Optimal): trình bày hướng ngây thơ + Big-O, chỉ ra phép tính bị lặp rồi đề xuất pattern tối ưu. Đừng code khi interviewer chưa gật đầu!',
            en: '5–10 min (Brute → Optimal): state brute force + Big-O, name the redundant work, propose the optimal pattern, and wait for green light before coding.',
          },
          {
            vi: 'Kịch bản cứu nguy khi kẹt ở phút 15: ĐỪNG im lặng! Hãy nói: "Hiện em đang có brute force O(n²), nút thắt nằm ở chỗ tìm kiếm lại đoạn `[l..r]`. Em đang phân vân giữa Hash Map và Heap — anh/chị thấy hướng nào sát với kỳ vọng không ạ?" Hoặc thử giải tay bài cực nhỏ (`n = 3`), hoặc đổi cấu trúc dữ liệu quen thuộc (Sort / HashMap / Heap / Stack / BFS).',
            en: 'Minute-15 Rescue Playbook: break silence immediately — say "My brute force is O(n²); the bottleneck is repeatedly scanning `[l..r]`. I am weighing a Hash Map vs a Min-Heap." Try a tiny `n = 3` trace by hand, or sweep through the toolkit checklist (Sort, Hash, Window, Stack, Heap, BFS, DP).',
          },
          {
            vi: '25–35 phút (Dry-Run + Big-O): tự đóng vai máy tính chạy tay 2 input (thường + biên), đọc lại biến sau mỗi vòng lặp rồi kết luận Time/Space (ghi rõ có tính output hay không).',
            en: '25–35 min (Dry-Run + Big-O): play human compiler on 2 tests (normal + boundary), track variable values per iteration, and state Time + extra Space explicitly.',
          },
        ],
        keyInsight: {
          vi: 'Phỏng vấn là buổi **làm việc nhóm giả lập**: nói to tư duy giúp interviewer hiểu được điểm sáng của bạn và kịp thời kéo bạn ra khỏi ngõ cụt.',
          en: 'An interview is a **simulated pairing session**: thinking aloud lets the interviewer reward your reasoning and gently steer you out of dead ends.',
        },
        codeExample: {
          title: {
            vi: 'Annotated Mock Checklist (mẫu câu Việt / Anh tự thực hành)',
            en: 'Annotated Mock Script & Dry-Run Checklist',
          },
          complexity: '35-min strict timebox',
          code: `# [00:00 - 05:00] CLARIFY
#   VI: "Cho em hỏi mảng có thể rỗng, có số âm hay phần tử trùng không ạ?"
#   EN: "Just to confirm: can the input be empty, negative, or contain duplicates?"
#
# [05:00 - 10:00] APPROACH & TRADE-OFF
#   VI: "Cách đơn giản nhất là 2 vòng lặp O(n^2). Vì n <= 10^5, em sẽ dùng <Pattern>
#        để giảm xuống O(n) với O(n) bộ nhớ phụ. Hướng này ổn chưa ạ để em bắt đầu code?"
#   EN: "A naive nested loop is O(n^2). Given n <= 10^5, <Pattern> drops this to O(n)
#        time / O(n) space. Does this approach sound good before I code?"
#
# [15:00 STUCK? RESCUE TRIGGER]
#   VI: "Em đang bị kẹt ở chỗ <bottleneck>. Em thử xét ví dụ nhỏ n=3 trước nhé..."
#   EN: "I'm stuck on <bottleneck>; let me trace a tiny n=3 case and check if sorting helps."
#
# [25:00 - 32:00] DRY-RUN CHECKLIST
#   [ ] Empty / None input         [ ] Single element (n = 1)
#   [ ] All duplicates / ties      [ ] Off-by-one (< vs <=, r - l + 1)
#   [ ] Loop termination (lo < hi) [ ] Return type matches prompt
#
# [32:00 - 35:00] FINAL BIG-O
#   VI: "Thuật toán chạy O(...) thời gian và O(...) bộ nhớ phụ (chưa tính output)."
#   EN: "Final complexity: O(...) time and O(...) auxiliary space."`,
        },
      },
      {
        id: 'w12-red-star',
        title: {
          vi: 'Dọn sạch hàng đợi Đỏ (Red-Queue) & 4 câu chuyện STAR cho Fresher',
          en: 'Red-Queue Clearance & STAR Behavioral Framing',
        },
        explanation: {
          vi: 'Tuần 15 là lúc biến mọi bài từng làm bạn lúng túng thành phản xạ vững chắc. Đừng ôn bằng cách đọc lướt lời giải cũ (ảo giác thành thạo — illusion of competence). Đồng thời, ở vòng fresher, 30–40% điểm đánh giá đến từ vòng Behavioral: hãy chuẩn bị đúng 4 câu chuyện thật từ đồ án, thực tập hoặc hackathon và kể theo khung **STAR** (Situation → Task → Action → Result) trong dưới 2 phút mỗi câu.',
          en: 'Week 15 turns past stumbling blocks into reliable muscle memory. Never review Red problems by passively skimming old solutions (illusion of competence). And remember: behavioral fit often decides tie-breaks for freshers — prepare 4 authentic university, internship, or hackathon stories using **STAR** (Situation → Task → Action → Result), each under 2 minutes.',
        },
        bullets: [
          {
            vi: 'Quy trình xóa bài Đỏ chủ động (Active Recall): mở đề trên màn hình trắng → ghi 1 dòng "Pattern trigger" trong 2 phút → tự gõ code lại không nhìn gợi ý → giải xong mới đổi màu Đỏ → Vàng/Xanh.',
            en: 'Active Red-Queue protocol: open a blank editor → write the 1-line pattern trigger inside 2 minutes → code from scratch with zero peeks → only downgrade Red → Yellow/Green after a clean pass.',
          },
          {
            vi: 'Story 1 — Vượt thử thách kỹ thuật (Debugging / Learning fast): bug khó hoặc công nghệ mới bạn tự đào sâu xử lý trong đồ án/thực tập và kết quả đo được (latency, bug rate, điểm).',
            en: 'STAR #1 — Hard Technical Challenge: a tricky bug or unfamiliar stack you learned quickly, emphasizing your debugging method and measurable outcome.',
          },
          {
            vi: 'Story 2 — Bất đồng / làm việc nhóm (Collaboration / Conflict): lần bất đồng chọn kiến trúc/phân chia task với teammate và cách bạn lắng nghe, đưa số liệu để thống nhất.',
            en: 'STAR #2 — Collaboration & Disagreement: a design or scope conflict with a teammate and how you used evidence and empathy to align.',
          },
          {
            vi: 'Story 3 — Áp lực deadline / ưu tiên (Ownership & Ambiguity): dự án sát hạn hoặc yêu cầu mơ hồ — bạn chủ động cắt scope thế nào để kịp ship phần lõi.',
            en: 'STAR #3 — Tight Deadline / Ambiguity: cutting scope cleanly and communicating early to ship the core deliverable on time.',
          },
          {
            vi: 'Story 4 — Thất bại & bài học (Mistake & Growth): một lần chọn sai thiết kế hoặc đẩy lỗi lên môi trường test, bạn chịu trách nhiệm và thêm rào chắn (unit test, checklist) nào để không tái phạm.',
            en: 'STAR #4 — Mistake & Lesson Learned: owning a real error honestly and describing the concrete safeguard (tests, review step) you added afterward.',
          },
        ],
        keyInsight: {
          vi: 'Tỷ lệ vàng của câu trả lời STAR: **S (15%) · T (15%) · A (55% — luôn dùng "tôi/em") · R (15% — gắn con số hoặc bài học rõ ràng)**.',
          en: 'Golden STAR ratio: **S (15%) · T (15%) · A (55% — speak in "I", not "we") · R (15% — concrete metric or lesson)**.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w12-q1',
        quote: {
          vi: 'Đừng bao giờ im lặng hoàn toàn khi code phỏng vấn: luôn nhắc lại đề, hỏi rõ giả định, nói giải pháp brute force trước khi tối ưu và tự chạy tay các trường hợp biên trước khi kết luận xong.',
          en: 'Always clarify the question and edge cases, state the brute-force approach and its complexity before optimizing, think out loud while coding, and walk through test cases afterward.',
        },
        takeaway: {
          vi: 'Bám đúng 5 giai đoạn 35 phút trong mọi buổi mock để phản xạ này trở thành thói quen tự nhiên lúc vào phòng thi thật.',
          en: 'Run the exact 5-stage 35-minute cadence in mocks until clarifying, narrating, and dry-running become automatic.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Coding Interview Prep Guide',
        url: 'https://www.techinterviewhandbook.org/coding-interview-prep/',
        resourceId: 'tih-coding',
      },
      {
        id: 'w12-q2',
        quote: {
          vi: 'Dùng khung STAR (Situation, Task, Action, Result) để giữ câu chuyện hành vi súc tích, và dành phần lớn thời gian cho Action — chính những hành động cụ thể của bạn mới chứng minh năng lực lặp lại được.',
          en: 'Structure answers with the STAR format — Situation, Task, Action, Result — and put the heaviest emphasis on Action, because repeatable behaviors are what interviewers evaluate.',
        },
        takeaway: {
          vi: 'Viết sẵn 4 câu chuyện STAR dưới dạng gạch đầu dòng và đọc to đúng 90–120 giây mỗi câu thay vì học thuộc lòng văn xuôi.',
          en: 'Outline your 4 STAR stories as bullet points and practice delivering each naturally in 90–120 seconds instead of reciting scripts.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Behavioral Interviews & STAR Framework',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
        resourceId: 'tih-behavioral',
      },
      {
        id: 'w12-q3',
        quote: {
          vi: 'Giải bài một mình trong im lặng khác xa với trả lời phỏng vấn thật. Thực hành phỏng vấn thử với người thật dưới đồng hồ đếm ngược là cách nhanh nhất để triệt tiêu cảm giác khớp.',
          en: 'Solving problems alone in silence is very different from a live interview. Practicing timed peer mock interviews exposes communication gaps before the real hiring loop.',
        },
        takeaway: {
          vi: 'Hoàn thành ít nhất 2–3 buổi mock nói to (với bạn bè hoặc trên Pramp) trước ngày phỏng vấn đầu tiên.',
          en: 'Complete at least 2–3 live talk-aloud mock sessions with a peer or on Pramp before your first real technical round.',
        },
        sourceName: 'Pramp',
        articleTitle: 'Peer Mock Interviews',
        url: 'https://www.pramp.com/',
        resourceId: 'pramp',
      },
    ],
    miniQuiz: [
      {
        id: 'w12-quiz-1',
        question: {
          vi: 'Đề bài có ràng buộc `1 <= n <= 10⁵` và yêu cầu tìm cặp chỉ số hoặc đoạn con dài nhất. Hướng nào bạn nên loại bỏ ngay trong 10 giây đầu?',
          en: 'A prompt states `1 <= n <= 10⁵` and asks for the best pair or longest subarray. Which time complexity must you reject immediately?',
        },
        answer: {
          vi: 'Loại ngay **O(n²)** (~10¹⁰ phép toán → chắc chắn TLE trên Python). Hãy nhắm thẳng tới **O(n)** (HashMap / Two Pointers / Sliding Window / Prefix Sum) hoặc **O(n log n)** (Sort / Heap / Binary Search).',
          en: 'Reject **O(n²)** immediately (~10¹⁰ operations guarantees TLE in Python). Target **O(n)** (HashMap / Window / Two Pointers) or **O(n log n)** (Sort / Heap / Binary Search).',
        },
      },
      {
        id: 'w12-quiz-2',
        question: {
          vi: 'Bạn đang mock tới phút 15 và vẫn chưa nghĩ ra giải pháp O(n), bạn nên làm gì để không mất điểm nặng?',
          en: 'You hit minute 15 of a live interview and still haven’t found the O(n) trick. What is the best move?',
        },
        answer: {
          vi: 'Nói to nút thắt của hướng brute force O(n²), chia sẻ 1–2 hướng đang cân nhắc (vd HashMap vs Sort), thử vẽ tay trường hợp rất nhỏ `n = 3` và giữ thái độ cởi mở đón gợi ý từ interviewer — tuyệt đối không im lặng quá 30–60 giây.',
          en: 'State the brute-force O(n²) bottleneck aloud, compare 1–2 concrete candidate patterns (e.g., HashMap vs Sort), trace a tiny `n = 3` example, and welcome hints — never go silent for over 30–60 seconds.',
        },
      },
      {
        id: 'w12-quiz-3',
        question: {
          vi: 'Trong câu chuyện hành vi theo khung STAR, phần nào quan trọng nhất và sai lầm phổ biến nhất của ứng viên fresher là gì?',
          en: 'In a STAR behavioral answer, which letter carries the most weight, and what is the most common fresher mistake?',
        },
        answer: {
          vi: '**Action (A)** quan trọng nhất (~55% thời lượng). Sai lầm lớn nhất của fresher là kể quá dài phần bối cảnh dự án (Situation) hoặc nói toàn "nhóm em làm" thay vì làm rõ quyết định và hành động cá nhân ("em làm").',
          en: '**Action (A)** matters most (~55% of the story). The most common fresher mistake is spending too long on background (`Situation`) and saying "we did X" instead of specifying their own actions ("I did X").',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w12-subarray-sum-k',
      day: 0,
      title: 'Subarray Sum Equals K',
      difficulty: 'Medium',
      topic: 'Arrays & Hashing',
      pattern: 'Prefix Sum + HashMap',
      leetcodeNum: 560,
      leetcodeUrl: 'https://leetcode.com/problems/subarray-sum-equals-k/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['dict'],
      hint: {
        vi: 'Sliding window HỎNG khi có số âm! Seed `counts = {0: 1}` và cộng dồn `counts.get(curr - k, 0)`.',
        en: 'Sliding window fails with NEGATIVE numbers! Seed `prefix_counts = {0: 1}` and add `prefix_counts.get(curr - k, 0)`.',
      },
      pythonTemplate: `def subarraySum(nums: list[int], k: int) -> int:
    counts = {0: 1}
    curr = res = 0
    for n in nums:
        curr += n
        res += counts.get(curr - k, 0)
        counts[curr] = counts.get(curr, 0) + 1
    return res`,
      edgeCases: [
        {
          vi: 'Số âm phá vỡ cửa sổ trượt',
          en: 'Negative numbers break sliding window',
        },
        {
          vi: 'k == 0',
          en: 'k == 0',
        },
        {
          vi: 'Quên {0: 1} sẽ mất các mảng con bắt đầu tại index 0',
          en: 'Forgetting {0: 1} misses subarrays starting at index 0',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'dsa',
      id: 'w12-car-fleet',
      day: 1,
      title: 'Car Fleet',
      difficulty: 'Medium',
      topic: 'Stack & Binary Search',
      pattern: 'Sort + Monotonic Time Stack',
      leetcodeNum: 853,
      leetcodeUrl: 'https://leetcode.com/problems/car-fleet/',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['sorted', 'zip', 'list stack'],
      hint: {
        vi: 'Sort xe gần đích nhất lên trước. Nếu xe sau tới trong thời gian `<=` xe trước, nó nhập vào đoàn xe đó.',
        en: 'Sort cars closest to target first. If a trailing car arrives in `<=` time than the car ahead, it merges into that fleet.',
      },
      pythonTemplate: `def carFleet(target: int, position: list[int], speed: list[int]) -> int:
    cars = sorted(zip(position, speed), reverse=True)
    stack = []
    for pos, spd in cars:
        time = (target - pos) / spd
        if not stack or time > stack[-1]:
            stack.append(time)
    return len(stack)`,
      edgeCases: [
        {
          vi: 'Dùng chia thực / chứ không phải //',
          en: 'Use float division /, not //',
        },
        {
          vi: 'Hai xe chạm đích đúng cùng lúc được gộp chung',
          en: 'Cars arriving at exact same timestamp merge',
        },
        {
          vi: 'Chỉ 1 xe -> 1',
          en: 'Single car -> 1',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'dsa',
      id: 'w12-merge-k-lists',
      day: 2,
      title: 'Merge k Sorted Lists',
      difficulty: 'Hard',
      topic: 'Linked Lists',
      pattern: 'Divide & Conquer / Min-Heap',
      leetcodeNum: 23,
      leetcodeUrl: 'https://leetcode.com/problems/merge-k-sorted-lists/',
      timeComplexity: 'O(N log k)',
      spaceComplexity: 'O(k)',
      pythonToolkit: ['heapq'],
      hint: {
        vi: 'Đẩy `(node.val, idx, node)` vào min-heap (thêm `idx` để Python không bao giờ so sánh trực tiếp 2 object ListNode!).',
        en: 'Push `(node.val, idx, node)` into a min-heap (include `idx` tie-breaker so Python never compares ListNode objects!).',
      },
      pythonTemplate: `import heapq

def mergeKLists(lists):
    heap = []
    for i, node in enumerate(lists):
        if node:
            heapq.heappush(heap, (node.val, i, node))
    dummy = curr = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        curr.next = node
        curr = curr.next
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next`,
      edgeCases: [
        {
          vi: 'Chỉ số phụ idx chặn TypeError trong heapq',
          en: 'Tie-breaker index prevents TypeError in heapq',
        },
        {
          vi: 'Input rỗng [] hoặc [None]',
          en: 'Empty lists [] or [None]',
        },
        {
          vi: 'Giá trị trùng giữa các list',
          en: 'Duplicate values across lists',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'dsa',
      id: 'w12-serialize-tree',
      day: 3,
      title: 'Serialize and Deserialize Binary Tree',
      difficulty: 'Hard',
      topic: 'Trees',
      pattern: 'Preorder + Null Sentinel',
      leetcodeNum: 297,
      leetcodeUrl: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['str.join', 'str.split', 'iter'],
      hint: {
        vi: 'Duyệt preorder kèm ký hiệu "N" cho node null là đủ tái tạo duy nhất mọi cây nhị phân mà không cần inorder!',
        en: 'Preorder with "N" markers for nulls uniquely reconstructs any binary tree without needing inorder!',
      },
      pythonTemplate: `class Codec:
    def serialize(self, root) -> str:
        vals = []
        def dfs(node):
            if not node:
                vals.append("N")
                return
            vals.append(str(node.val))
            dfs(node.left)
            dfs(node.right)
        dfs(root)
        return ",".join(vals)

    def deserialize(self, data: str):
        tokens = iter(data.split(","))
        def dfs():
            val = next(tokens)
            if val == "N":
                return None
            node = TreeNode(int(val))
            node.left = dfs()
            node.right = dfs()
            return node
        return dfs()`,
      edgeCases: [
        {
          vi: 'Root rỗng mã hóa thành "N"',
          en: 'Empty root serializes to "N"',
        },
        {
          vi: 'Số âm nhiều chữ số',
          en: 'Negative multi-digit integers',
        },
        {
          vi: 'Cây lệch một phía',
          en: 'Skewed tree',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'dsa',
      id: 'w12-median-data-stream',
      day: 4,
      title: 'Find Median from Data Stream',
      difficulty: 'Hard',
      topic: 'Heaps & Intervals',
      pattern: 'Two Balanced Heaps',
      leetcodeNum: 295,
      leetcodeUrl: 'https://leetcode.com/problems/find-median-from-data-stream/',
      timeComplexity: 'O(log n) add, O(1) find',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['heapq'],
      hint: {
        vi: 'Giữ nửa nhỏ trong max-heap (`small`, đảo dấu) và nửa lớn trong min-heap (`large`). Đảm bảo `max(small) <= min(large)` và chênh size <= 1.',
        en: 'Keep lower half in a max-heap (`small`, negated) and upper half in a min-heap (`large`). Enforce `max(small) <= min(large)` and size diff <= 1.',
      },
      pythonTemplate: `import heapq

class MedianFinder:
    def __init__(self):
        self.small = []  # max-heap (negated)
        self.large = []  # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.small, -num)
        if self.small and self.large and (-self.small[0] > self.large[0]):
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.small) > len(self.large) + 1:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small) + 1:
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def findMedian(self) -> float:
        if len(self.small) > len(self.large):
            return -self.small[0]
        if len(self.large) > len(self.small):
            return self.large[0]
        return (-self.small[0] + self.large[0]) / 2.0`,
      edgeCases: [
        {
          vi: 'Số lượng chẵn vs lẻ',
          en: 'Odd vs even count',
        },
        {
          vi: 'Số âm thêm vào đầu tiên',
          en: 'Negative values added first',
        },
        {
          vi: 'Trả số thực (float) khi đếm chẵn',
          en: 'Float average for even count',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'dsa',
      id: 'w12-letter-combinations',
      day: 5,
      title: 'Letter Combinations of a Phone Number',
      difficulty: 'Medium',
      topic: 'Backtracking & Greedy',
      pattern: 'Digit-to-Letters Backtracking',
      leetcodeNum: 17,
      leetcodeUrl: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/',
      timeComplexity: 'O(n · 4^n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['dict', 'recursion'],
      hint: {
        vi: 'Trả [] ngay khi chuỗi rỗng. Map phím 2..9 sang chữ cái rồi đệ quy chọn 1 ký tự mỗi chữ số.',
        en: 'Return [] cleanly for empty input. Map each digit 2..9 to its letters and branch one character per digit.',
      },
      pythonTemplate: `def letterCombinations(digits: str) -> list[str]:
    if not digits:
        return []
    phone = {
        "2": "abc", "3": "def", "4": "ghi", "5": "jkl",
        "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz",
    }
    res, path = [], []
    def dfs(i: int):
        if i == len(digits):
            res.append("".join(path))
            return
        for ch in phone[digits[i]]:
            path.append(ch)
            dfs(i + 1)
            path.pop()
    dfs(0)
    return res`,
      edgeCases: [
        {
          vi: 'Chuỗi rỗng "" -> [] (không phải [""])',
          en: 'Empty string "" -> [] (not [""])',
        },
        {
          vi: 'Phím 7 và 9 có 4 chữ cái',
          en: 'Digits 7 and 9 have 4 letters',
        },
        {
          vi: 'Đầu vào chỉ 1 chữ số',
          en: 'Single digit input',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'dsa',
      id: 'w12-alien-dictionary',
      day: 5,
      title: 'Alien Dictionary',
      difficulty: 'Hard',
      topic: 'Graphs',
      pattern: 'Constraint Graph + Topo Sort',
      leetcodeNum: 269,
      leetcodeUrl: 'https://leetcode.com/problems/alien-dictionary/',
      timeComplexity: 'O(total chars)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['set', 'collections.deque'],
      hint: {
        vi: 'So từng cặp từ kề nhau tìm ký tự khác đầu tiên -> cạnh `c1 -> c2`. Nhớ bắt case tiền tố sai (`"abc"` đứng trước `"ab"`).',
        en: 'Compare adjacent words to find the first differing char -> directed edge `c1 -> c2`. Catch invalid prefix case (`"abc"` before `"ab"`).',
      },
      pythonTemplate: `from collections import deque

def alienOrder(words: list[str]) -> str:
    adj = {c: set() for w in words for c in w}
    indeg = {c: 0 for c in adj}
    for w1, w2 in zip(words, words[1:]):
        min_len = min(len(w1), len(w2))
        if len(w1) > len(w2) and w1[:min_len] == w2[:min_len]:
            return ""
        for c1, c2 in zip(w1, w2):
            if c1 != c2:
                if c2 not in adj[c1]:
                    adj[c1].add(c2)
                    indeg[c2] += 1
                break

    q = deque(c for c, d in indeg.items() if d == 0)
    order = []
    while q:
        c = q.popleft()
        order.append(c)
        for nxt in adj[c]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
    return "".join(order) if len(order) == len(adj) else ""`,
      edgeCases: [
        {
          vi: 'Thứ tự tiền tố vô lý trả ""',
          en: 'Invalid prefix order returns ""',
        },
        {
          vi: 'Loại cạnh trùng trước khi tăng indeg',
          en: 'Deduplicate edges before incrementing indeg',
        },
        {
          vi: 'Có chu trình trả ""',
          en: 'Cycle returns ""',
        },
      ],
      isMockSession: true,
    },
    {
      kind: 'dsa',
      id: 'w12-partition-equal-subset',
      day: 6,
      title: 'Partition Equal Subset Sum',
      difficulty: 'Medium',
      topic: 'Dynamic Programming',
      pattern: '0/1 Knapsack Subset Set DP',
      leetcodeNum: 416,
      leetcodeUrl: 'https://leetcode.com/problems/partition-equal-subset-sum/',
      timeComplexity: 'O(n · target)',
      spaceComplexity: 'O(target)',
      pythonToolkit: ['set', 'sum'],
      hint: {
        vi: 'Tổng lẻ thì trả False ngay. Theo dõi mọi tổng tập con đạt được trong một set với đích `total // 2`.',
        en: 'If total sum is odd, return False immediately. Track all reachable subset sums in a set targeting `total // 2`.',
      },
      pythonTemplate: `def canPartition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    sums = {0}
    for n in nums:
        next_sums = set(sums)
        for s in sums:
            if s + n == target:
                return True
            if s + n < target:
                next_sums.add(s + n)
        sums = next_sums
    return target in sums`,
      edgeCases: [
        {
          vi: 'Tổng lẻ -> False',
          en: 'Odd total sum -> False',
        },
        {
          vi: 'Chỉ 1 phần tử -> False',
          en: 'Single element -> False',
        },
        {
          vi: 'Không vừa duyệt vừa sửa trực tiếp cùng một set',
          en: 'Do not mutate set while iterating',
        },
      ],
      isMockSession: true,
    },
  ],
});
