import type { FoundationTopic } from '@/content/schema';

export const foundation10: FoundationTopic = {
  id: 'dsa-f-interview-workflow',
  order: 10,
  readMinutes: 24,
  badge: { vi: 'Nền tảng 10', en: 'Foundation 10' },
  shortTitle: { vi: 'Chứng minh & UMPIRE', en: 'Proofs & UMPIRE' },
  title: {
    vi: 'Chứng minh tính đúng đắn & Chiến lược phỏng vấn UMPIRE',
    en: 'Correctness Proofs (Invariants / Exchange) & UMPIRE Interview Craft',
  },
  summary: {
    vi: 'Chứng minh code chắc chắn đúng trước khi chạy test bằng 3 công cụ: **Loop Invariants** (Binary Search), **Exchange Argument** (Interval Scheduling Greedy) và **Structural Induction** (Cây/Đệ quy); ma trận test đối kháng (adversarial); và **1 buổi phỏng vấn UMPIRE hoàn chỉnh** có interviewer vặn hỏi pivot từ dương → âm → streaming RAM!',
    en: 'Prove correctness rigorously before running tests using **Loop Invariants** (Binary Search), **Exchange Arguments** (Greedy Interval Scheduling), and **Structural Induction** (Trees/Recursion); build an adversarial test matrix; and walk through a full **UMPIRE interview dialogue** pivoting from positives → negatives → streaming memory.',
  },
  whyItMatters: {
    vi: 'Sửa mò cho đến khi Pass sample test không cứu bạn trong phỏng vấn thật — interviewer luôn muốn nghe **tại sao** thuật toán đúng cho MỌI input (nhất là Greedy!) và đánh giá rất cao cách bạn giữ bình tĩnh khi họ đổi giả định giữa chừng.',
    en: 'Trial-and-error guessing until samples pass crumbles in real interviews. Interviewers ask **why** your algorithm holds universally (especially for greedy!), and grade how crisply you pivot when constraints shift mid-session.',
  },
  concepts: [
    {
      heading: {
        vi: '1. Loop Invariant (Init · Maintenance · Termination) trên Binary Search',
        en: '1. Loop Invariants (Init, Maintenance, Termination) on Binary Search',
      },
      explanation: {
        vi: 'Bất biến vòng lặp là mệnh đề `P` đúng ngay trước khi lặp, vẫn đúng sau mỗi vòng lặp, và khi vòng dừng kết hợp với điều kiện dừng lập tức suy ra đáp án đúng.',
        en: 'A loop invariant `P` holds before iteration 1, survives every iteration, and combines with the exit condition to guarantee the final output.',
      },
      bullets: [
        {
          vi: '**Initialization:** Mệnh đề *"Nếu `target` tồn tại trong `nums`, chỉ số của nó nằm trong đoạn đóng `[lo, hi]`"* đúng ngay từ `lo = 0, hi = len(nums) - 1`.',
          en: '**Initialization:** *"If `target` exists, its index lies inside `[lo, hi]`"* holds at `lo = 0, hi = len(nums) - 1`.',
        },
        {
          vi: '**Maintenance:** Vì mảng tăng dần, nếu `nums[mid] < target` thì mọi `i ≤ mid` đều `< target`, nên dời `lo = mid + 1` vẫn bảo toàn mệnh đề! Tương tự với `hi = mid - 1`.',
          en: '**Maintenance:** By monotonicity, if `nums[mid] < target`, no index `≤ mid` can match, so `lo = mid + 1` preserves the invariant (symmetrically for `hi = mid - 1`).',
        },
        {
          vi: '**Termination:** Mỗi vòng giảm `hi - lo` tối thiểu 1 → bắt buộc dừng khi `lo > hi` (tập `[lo, hi]` rỗng). Kết hợp bất biến suy ra `target` chắc chắn KHÔNG có trong mảng → trả `-1` đúng tuyệt đối!',
          en: '**Termination:** Every iteration strictly shrinks `hi - lo`, forcing exit at `lo > hi` (empty interval). Combined with the invariant, `target` is provably absent → `-1` is exact!',
        },
      ],
    },
    {
      heading: {
        vi: '2. Exchange Argument cho Greedy (Interval Scheduling) & Quy nạp cây',
        en: '2. Exchange Argument (Greedy) & Structural Induction (Trees)',
      },
      explanation: {
        vi: 'Với Greedy, không có "cảm giác đúng" — chỉ có 2 thứ: **phản ví dụ** (để bác bỏ!) hoặc **Exchange Argument** (để chứng minh!). Với đệ quy/cây, dùng **Structural Induction**.',
        en: 'Greedy never passes on vibes — either find a **counterexample** to kill it, or give an **Exchange Argument** to prove it. For trees/recursion, use **Structural Induction**.',
      },
      bullets: [
        {
          vi: '**Exchange Argument (chọn tối đa cuộc họp không chồng lấp — sort theo `end`):** Giả sử `OPT` là nghiệm tối ưu chọn cuộc họp đầu tiên `o₁`, còn Greedy chọn `g₁` có thời điểm kết thúc sớm nhất (`g₁.end ≤ o₁.end`). Ta **thay thế** `o₁` bằng `g₁` trong `OPT`: vì `g₁` kết thúc sớm hơn hoặc bằng `o₁`, `g₁` không hề xung đột với `o₂, o₃, ...`! Số lượng cuộc họp giữ nguyên tối ưu — lặp lại quy nạp ⇒ Greedy không bao giờ thua `OPT`!',
          en: '**Exchange Argument (max non-overlapping intervals, earliest `end`):** Take any optimal set `OPT` starting with `o₁` and Greedy’s earliest-finishing `g₁` (`g₁.end ≤ o₁.end`). **Swap** `o₁ → g₁`: `g₁` finishes no later, so `o₂, o₃, ...` remain conflict-free with identical cardinality! Repeat inductively ⇒ `|Greedy| = |OPT|`.',
        },
        {
          vi: '**Phản ví dụ giết Greedy sai (Coin Change `[1, 3, 4], target = 6`):** Greedy lấy `4+1+1` (3 đồng), trong khi tối ưu là `3+3` (2 đồng) → vứt bỏ Greedy, chuyển sang DP ngay!',
          en: '**Counterexample kills bad greedy (`[1, 3, 4], target = 6`):** Greedy picks `4+1+1` (3 coins) vs optimal `3+3` (2 coins) — immediately pivot to DP!',
        },
        {
          vi: '**Structural Induction (chiều cao cây nhị phân):** Base case: `height(None) = 0`. Bước quy nạp: giả sử `height(node.left)` và `height(node.right)` trả đúng chiều cao cây con ⇒ `1 + max(left, right)` đúng cho `node`!',
          en: '**Structural Induction:** Base `height(None) = 0`; assuming both subtrees return exact heights, `1 + max(left, right)` is exact for the parent.',
        },
      ],
    },
    {
      heading: {
        vi: '3. Ma trận kiểm thử đối kháng (Adversarial Test Matrix)',
        en: '3. Adversarial Test-Case Matrix',
      },
      explanation: {
        vi: 'Sau khi code xong, đừng chạy lại ví dụ đẹp trong đề bài — hãy chủ động tấn công code của chính mình bằng các input "độc" mà interviewer đang giấu trong bộ test chấm.',
        en: 'After coding, do not merely replay the happy sample — attack your own implementation with the adversarial inputs hiding in grading suites.',
      },
      bullets: [
        {
          vi: '**Biên kích thước & suy biến:** rỗng (`[]`, `""`, `None`), 1 phần tử, 2 phần tử, kích thước chẵn vs lẻ.',
          en: '**Size/degeneracy:** empty inputs, length 1, length 2, even vs odd parity.',
        },
        {
          vi: '**Phân bố giá trị ác ý:** tất cả phần tử bằng nhau (giết QuickSort 2-way!), đã sort xuôi / ngược, toàn số âm, chứa `0`, sát biên `±2^31`.',
          en: '**Hostile values:** all-equal (kills 2-way QuickSort), pre-sorted / reversed, all negatives, zeros, extreme `±2^31`.',
        },
        {
          vi: '**Cấu trúc đồ thị/cây cực đoan:** cây lệch thành dây xích dài `n`, đồ thị rời rạc nhiều cụm, self-loop, chu trình đơn, số 0 ở góc `(0, 0)`.',
          en: '**Hostile topology:** completely skewed tree, disconnected components, self-loops, odd cycles, corner `(0, 0)` markers.',
        },
      ],
    },
    {
      heading: {
        vi: '4. Kịch bản UMPIRE thực chiến (có follow-up đổi ràng buộc giữa chừng)',
        en: '4. Worked UMPIRE Dialogue with Interviewer Pivots',
      },
      explanation: {
        vi: 'Giả sử đề bài gốc: *"Đếm số đoạn con liên tiếp có tổng bằng `k`."* Hãy xem một ứng viên Senior xử lý mượt mà 3 cú xoay trục liên tiếp trong 35 phút:',
        en: 'Prompt: *"Count contiguous subarrays summing to `k`."* Watch how a strong candidate executes UMPIRE cleanly across 3 escalating pivots:',
      },
      bullets: [
        {
          vi: '**0–7m (Understand + Positive pivot):** *"Cho em hỏi `nums` có số âm hay số 0 không ạ? Giới hạn `n`?"* → Interviewer: *"Giả sử ban đầu `nums` toàn số dương, `n ≤ 10^5`."* → Ứng viên nêu brute `O(n²)`, rồi chọn **Sliding Window** `O(n) / O(1)` (đơn điệu!) kèm bất biến `cur_sum` của `[l..r]`.',
          en: '**0–7m (Clarify + Positives):** *"Can `nums` hold negatives/zeros, and what is max `n`?"* → *"Assume strictly positive first, `n ≤ 10^5`."* → State `O(n²)` baseline, choose **Sliding Window** `O(n) / O(1)` backed by monotonicity.',
        },
        {
          vi: '**18–25m (Pivot #1 — Cho phép số âm!):** *"Tốt rồi, giờ nếu `nums` có cả số âm và 0 thì sao?"* → Ứng viên giải thích ngay **vì sao Sliding Window sập** (loại số âm làm tổng tăng, mất đơn điệu!) → chuyển mượt sang **Prefix Sum + HashMap `{0: 1}`** (`O(n) / O(n)`), dry-run `[1, -1, 1], k = 1` để bắt được edge case `seen[0] = 1`!',
          en: '**18–25m (Pivot #1 — Negatives allowed!):** Explain instantly **why Sliding Window breaks** (monotonicity lost!), pivot to **Prefix Sum + HashMap `{0: 1}`** (`O(n) / O(n)`), and dry-run `[1, -1, 1], k = 1` proving why `seen[0] = 1` is mandatory!',
        },
        {
          vi: '**28–35m (Pivot #2 — Streaming RAM giới hạn!):** *"Nếu mảng là stream vô hạn 100 tỷ phần tử không vừa RAM 1 máy thì sao?"* → Ứng viên trao đổi thật thà trade-off: nếu chỉ cần gần đúng/cửa sổ thời gian gần nhất thì giữ circular window + eviction TTL; nếu đòi chính xác toàn cục thì shard prefix-sum theo key range hoặc lưu checkpoint lên distributed KV / external store.',
          en: '**28–35m (Pivot #2 — Unbounded stream / RAM cap!):** Discuss exact trade-offs transparently: bounded time-window eviction for recent queries, or sharded distributed KV / disk-backed prefix counts when exact global state exceeds single-node RAM.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Thấy Greedy? **Dành 60 giây cố tự tìm 1 phản ví dụ** (mảng 3–4 phần tử có số âm/trùng/chênh lớn) trước khi đặt bút code.',
      en: 'Before coding any Greedy heuristic, spend 60 seconds trying to construct a 3–4 element **counterexample**.',
    },
    {
      vi: 'Luôn để trống **5–7 phút cuối** cho chạy tay bảng biến + 3 test đối kháng + chốt Time/Space (tính cả auxiliary vs output).',
      en: 'Protect the final **5–7 minutes** for live variable-table tracing, 3 adversarial probes, and exact Time/Space.',
    },
    {
      vi: 'Đừng im lặng quá 60 giây — nêu ngắn gọn câu hỏi/giả thuyết bạn đang loại trừ để interviewer dẫn đường đúng chỗ.',
      en: 'Never go dark past 60 seconds — narrate the exact hypothesis you are testing so interviewers can collaborate.',
    },
    {
      vi: 'Cảm ơn và bình tĩnh khi phát hiện bug lúc dry-run: tự bắt lỗi trước khi nộp là điểm cộng rất lớn!',
      en: 'Catching and patching your own off-by-one during dry-run scores positively — stay calm and re-trace the failing case.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Bước UMPIRE', en: 'UMPIRE Stage' },
      { vi: 'Thời lượng (35p)', en: 'Budget (35m)' },
      { vi: 'Bằng chứng năng lực (Signal)', en: 'Hiring Signal' },
    ],
    rows: [
      { label: 'U · Understand', metric: '0–5 min', note: { vi: 'Ràng buộc `n`, miền giá trị, rỗng/âm/trùng, 1 ví dụ', en: 'Bounds, domain, edge cases, worked example' } },
      { label: 'M · Match & Prove', metric: '5–10 min', note: { vi: 'Brute Big-O → Pattern → lý do đúng (invariant/exchange)', en: 'Brute Big-O → Pattern → correctness sketch' } },
      { label: 'P/I · Plan & Implement', metric: '10–25 min', note: { vi: 'Code Python sạch, helper nhỏ, nêu bất biến chính', en: 'Modular Python, clean names, narrated invariants' } },
      { label: 'R · Review (Adversarial)', metric: '25–32 min', note: { vi: 'Bảng giá trị biến + test rỗng/1/trùng/âm/biên', en: 'Variable trace table + hostile edge probes' } },
      { label: 'E · Evaluate & Pivot', metric: '32–35 min', note: { vi: 'Time/Space chặt + xoay trục khi `n`/RAM/negatives đổi', en: 'Tight bounds + calm follow-up pivot' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'Interval Scheduling Greedy (Exchange Argument) + Prefix Sum Pivot', en: 'Greedy Interval Scheduling + Prefix-Sum Negative Pivot' },
      complexity: 'O(n log n) · O(n)',
      code: `def max_non_overlapping(intervals: list[tuple[int, int]]) -> int:
    # Exchange Argument: always keep interval finishing earliest
    intervals.sort(key=lambda iv: iv[1])
    count = 0
    last_end = float('-inf')
    for start, end in intervals:
        if start >= last_end:
            count += 1
            last_end = end
    return count

def count_subarrays_sum_k(nums: list[int], k: int) -> int:
    # Works for positives, zeros, AND negatives!
    seen = {0: 1}  # empty prefix sum = 0 occurs once
    prefix = ans = 0
    for x in nums:
        prefix += x
        ans += seen.get(prefix - k, 0)
        seen[prefix] = seen.get(prefix, 0) + 1
    return ans`,
    },
  ],
  pitfalls: [
    {
      vi: 'Sắp xếp Interval Scheduling theo `start` hoặc theo `duration` ngắn nhất (sai ngay với `[(0, 10), (1, 2), (3, 4)]` hoặc `[(0, 5), (4, 6), (5, 10)]`!).',
      en: 'Sorting intervals by `start` or shortest duration — both break on tiny 3-interval counterexamples!',
    },
    {
      vi: 'Gọi `dry-run` nhưng chỉ đọc mắt "chắc đúng rồi" thay vì ghi ra bảng giá trị từng biến sau mỗi vòng lặp.',
      en: 'Eye-balling code ("looks good") instead of writing out exact variable values across loop iterations.',
    },
    {
      vi: 'Cố giữ nguyên lời giải Sliding Window cũ khi interviewer bổ sung số âm vào đề bài.',
      en: 'Stubbornly patching Sliding Window when negatives invalidate monotonicity instead of pivoting cleanly.',
    },
    {
      vi: 'Quên `seen = {0: 1}` trong Prefix Sum — bỏ sót mọi đoạn con bắt đầu đúng tại chỉ số `0`!',
      en: 'Omitting `seen = {0: 1}` in Prefix Sum — drops every valid subarray starting at index `0`!',
    },
  ],
  quickCheck: [
    {
      id: 'iw-q1',
      question: {
        vi: 'Cho 1 phản ví dụ ngắn chứng minh Greedy chọn khoảng **ngắn nhất** (`end - start` min) là SAI cho bài Max Non-overlapping Intervals.',
        en: 'Give a 3-interval counterexample disproving Greedy-by-shortest-duration for Max Non-overlapping Intervals.',
      },
      answer: {
        vi: '`[(0, 5), (4, 6), (5, 10)]`: khoảng ngắn nhất `(4, 6)` dài 2 nhưng chặn cả `(0, 5)` lẫn `(5, 10)` (chỉ chọn được 1); tối ưu là `[(0, 5), (5, 10)]` (2 khoảng)!',
        en: '`[(0, 5), (4, 6), (5, 10)]`: picking shortest `(4, 6)` blocks both neighbors (yields 1) vs optimal `(0, 5), (5, 10)` (yields 2)!',
      },
    },
    {
      id: 'iw-q2',
      question: {
        vi: 'Nêu đủ 3 bước bắt buộc để chứng minh một Loop Invariant cho hàm Binary Search?',
        en: 'Name the 3 required steps of a Loop Invariant proof for Binary Search.',
      },
      answer: {
        vi: '(1) **Initialization** (đúng trước vòng lặp đầu), (2) **Maintenance** (giữ nguyên đúng qua mọi bước dời `lo`/`hi`), (3) **Termination** (kết hợp điều kiện dừng suy ra đúng kết quả).',
        en: '(1) **Initialization** (true pre-loop), (2) **Maintenance** (preserved across every `lo`/`hi` update), (3) **Termination** (exit condition + invariant prove the return value).',
      },
    },
    {
      id: 'iw-q3',
      question: {
        vi: 'Trong bài Subarray Sum Equals K có số âm, vì sao phải kiểm tra `seen.get(prefix - k, 0)` **TRƯỚC** khi tăng `seen[prefix] += 1`?',
        en: 'In Subarray Sum Equals K with negatives, why query `seen[prefix - k]` **before** inserting `seen[prefix]`?',
      },
      answer: {
        vi: 'Để tránh đếm nhầm đoạn con **rỗng** khi `k == 0` (nếu chèn trước, `prefix - 0 == prefix` sẽ tự đếm chính nó!).',
        en: 'To avoid counting the **empty subarray** when `k == 0` (inserting first makes `prefix - 0` match itself!).',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Loop Invariant — Correctness Proofs',
      authorOrSource: 'Wikipedia (Hoare / CLRS)',
      kind: 'docs',
      url: 'https://en.wikipedia.org/wiki/Loop_invariant',
      sectionHint: {
        vi: 'Mục Floyd–Hoare logic & ví dụ chứng minh trên Searching/Insertion Sort',
        en: 'Initialization / Maintenance / Termination formal example on search & sort',
      },
      whyRead: {
        vi: 'Nắm chặt khuôn 3 bước chứng minh bất biến vòng lặp để dẹp bỏ mọi bug off-by-one từ gốc.',
        en: 'Internalize the exact 3-step proof skeleton to prevent off-by-one bugs before running a single test.',
      },
      estimatedTime: '15 min',
      level: 'deep',
    },
    {
      title: 'Algorithms — Ch. 4 Greedy Algorithms (Exchange Arguments)',
      authorOrSource: 'Jeff Erickson (UIUC)',
      kind: 'book',
      url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/',
      sectionHint: {
        vi: 'Chapter 4 (Greedy Algorithms): Sec 4.2 Class Scheduling & Exchange Argument proof',
        en: 'Chapter 4 (Greedy Algorithms): Sec 4.2 Class Scheduling & Exchange Arguments',
      },
      whyRead: {
        vi: 'Đọc cách trình bày chứng minh Exchange Argument chuẩn mực và cách phân biệt Greedy thật vs Greedy "nghe có vẻ hợp lý".',
        en: 'Study textbook-quality Exchange Argument proofs and spot seductive-but-wrong greedy heuristics.',
      },
      estimatedTime: '35 min',
      level: 'deep',
    },
    {
      title: 'Tech Interview Handbook — Algorithm Study Cheatsheet',
      authorOrSource: 'Yangshun Tay',
      kind: 'blog',
      url: 'https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/',
      sectionHint: {
        vi: 'Các mục Technique Checklist & Adversarial Corner Cases theo từng cấu trúc dữ liệu',
        en: 'Per-data-structure corner cases and pre-submit verification checklists',
      },
      whyRead: {
        vi: 'Dùng làm checklist rà soát 5 phút trước khi bước vào bất kỳ buổi mock hay phỏng vấn thật nào.',
        en: 'Keep a sharp 5-minute adversarial checklist ready to probe your code right after implementation.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Pramp — Live Peer Mock Interviews (Practice Execution)',
      authorOrSource: 'pramp.com',
      kind: 'course',
      url: 'https://www.pramp.com/',
      sectionHint: {
        vi: 'Đăng ký 1 phiên Data Structures & Algorithms 45p — luyện nói to UMPIRE & đổi vai interviewer',
        en: 'Run a live 45-minute peer DSA session practicing narrated UMPIRE & follow-up pivots',
      },
      whyRead: {
        vi: 'Thực hành nói to chứng minh bất biến dưới đồng hồ thật và đóng vai interviewer để thấy rõ tín hiệu tuyển dụng.',
        en: 'Stress-test narrated proofs under a live clock and experience the interviewer rubric from the other side.',
      },
      estimatedTime: '45 min',
      level: 'reference',
    },
  ],
  resourceIds: ['tih-coding', 'tih-cheatsheets', 'pramp', 'vnoi-wiki'],
};
