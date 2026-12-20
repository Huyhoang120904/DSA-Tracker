import type { FoundationTopic } from '@/content/schema';

export const foundation03: FoundationTopic = {
  id: 'dsa-f-constraints-to-bigo',
  order: 3,
  readMinutes: 22,
  badge: { vi: 'Nền tảng 03', en: 'Foundation 03' },
  shortTitle: { vi: 'Ràng buộc & MLE', en: 'Constraints & MLE' },
  title: {
    vi: 'Đọc ràng buộc `n` → Big-O, Hằng số & Ngân sách RAM (MLE)',
    en: 'Constraints `n` → Big-O, Constant Factors & MLE Budgeting',
  },
  summary: {
    vi: 'Áp dụng ngân sách 10^8 ops/s (C++) vs ~10^7 ops/s (CPython), phát hiện ràng buộc ẩn (`m·n`, `sum(len(s))`), ước lượng Memory Limit Exceeded (MLE) mức MB và rèn phản xạ xoay trục thuật toán khi `n` tăng 10×.',
    en: 'Apply the 10^8 (C++) vs ~10^7 (CPython) ops/sec budget, spot hidden constraints (`m·n`, `sum(len(s))`), calculate megabyte MLE budgets, and pivot algorithms cleanly when `n` scales 10×.',
  },
  whyItMatters: {
    vi: 'Sai lầm đắt nhất khi đi thi là mất 20 phút code đúng thuật toán `O(n²)` cho bài có `n = 2×10^5`, hoặc cấp phát bảng DP 2D `10^5 × 10^5` làm sập RAM. Chỉ cần 30 giây đọc ràng buộc, bạn loại sạch 80% hướng sai.',
    en: 'The costliest contest or interview mistake is spending 20 minutes coding a spotless `O(n²)` solution for `n = 2×10^5`, or allocating a `10^5 × 10^5` DP table that OOMs. Thirty seconds of constraint math cuts 80% of dead ends.',
  },
  concepts: [
    {
      heading: {
        vi: '1. Ngân sách hằng số: C++ (`~10^8`) vs CPython (`~10^7` ops/s)',
        en: '1. Constant-factor budgets: C++ (`~10^8`) vs CPython (`~10^7` ops/s)',
      },
      explanation: {
        vi: 'Máy chấm bài thường cấp ~1–2 giây CPU mỗi test suite. Trong ngôn ngữ biên dịch như C++/Java, vòng lặp số nguyên thuần chạy ~10^8 bước/giây; trong CPython thông dịch, overhead bytecode và `PyObject` khiến mỗi vòng lặp chậm hơn ~10–30×.',
        en: 'Online judges grant ~1–2s per test suite. Compiled C++/Java executes ~10^8 simple ops/sec; CPython bytecode dispatch and boxed `PyObject` ops run ~10–30× slower per loop iteration.',
      },
      bullets: [
        {
          vi: 'Đặt ngưỡng an toàn Python: `~10^7` bước Python thuần/giây (`~5×10^7` nếu dùng built-in chạy ở C như `sum()`, `max()`, `sorted()`, `set`, `Counter`).',
          en: 'Safe Python budget: `~10^7` pure-Python loop steps/sec (`~5×10^7` when work runs inside C built-ins like `sum()`, `sorted()`, `set`, or `Counter`).',
        },
        {
          vi: 'Ví dụ `n = 10^5`: `n log₂ n ≈ 1.7×10^6` (an toàn cả Python). `n² = 10^10` (chắc chắn TLE). `n√n ≈ 3×10^7` (mấp mé trong Python, an toàn trong C++).',
          en: 'At `n = 10^5`: `n log₂ n ≈ 1.7×10^6` (safe everywhere), `n² = 10^10` (guaranteed TLE), `n√n ≈ 3×10^7` (borderline in Python, safe in C++).',
        },
        {
          vi: 'Trên vòng lặp nóng, `hash` và `heappush` đắt gấp ~5–10× phép cộng `int`; `O(n log n)` dùng heap đôi khi chậm hơn `sorted()` (C Timsort) dù cùng Big-O!',
          en: 'Per-op constant matters: `heappush` or hashing costs ~5–10× a simple addition, so a Python heap loop can lag behind C-level `sorted()` at the same Big-O.',
        },
      ],
    },
    {
      heading: {
        vi: '2. Ràng buộc ẩn & bẫy giá trị phần tử',
        en: '2. Hidden constraints & value-domain traps',
      },
      explanation: {
        vi: 'Rất nhiều đề bài đặt `n` nhỏ nhưng giấu một chiều khác khổng lồ (hoặc ngược lại). Phải đọc **tất cả** các dòng trong mục Constraints.',
        en: 'Many prompts disguise their true bottleneck in a secondary bound rather than `n`. Read every single line in the Constraints section.',
      },
      bullets: [
        {
          vi: '**Tổng độ dài chuỗi:** `1 <= words.length <= 10^4`, `sum(words[i].length) <= 10^5` → thuật toán `O(∑|w|)` tuyến tính thực chất chỉ chạy `10^5` bước chứ không phải `n × max_len`!',
          en: '**Aggregate size guarantees:** `len(words) <= 10^4` with `sum(len(w)) <= 10^5` bounds total work linearly to `10^5`, not `n × max_len`.',
        },
        {
          vi: '**Giới hạn giá trị `nums[i]`:** Nếu `1 <= nums[i] <= 10^9`, không thể dùng mảng tần suất `[0] * max(nums)` hay bảng DP đánh chỉ số theo giá trị (tràn RAM tức thì) — phải dùng `dict` hoặc coordinate compression!',
          en: '**Huge value domain:** If `nums[i] <= 10^9`, frequency arrays `[0] * max(nums)` or value-indexed DP tables OOM immediately — switch to hash maps or coordinate compression.',
        },
        {
          vi: '**Đồ thị thưa vs dày:** `V = 10^4, E = 2×10^4` (thưa) chạy `O(V + E)` cực nhanh; nhưng `E = V² = 10^8` (dày) biến Dijkstra thành `O(V² log V)`!',
          en: '**Sparse vs dense graphs:** `V = 10^4, E = 2×10^4` flies in `O(V + E)`, while dense `E = V²` blows up memory and time if you assume sparsity.',
        },
      ],
    },
    {
      heading: {
        vi: '3. Định cỡ bộ nhớ để tránh MLE (Memory Limit Exceeded)',
        en: '3. Megabyte MLE budgeting',
      },
      explanation: {
        vi: 'Giới hạn RAM phổ biến là **64 MB – 256 MB**. Tính nhẩm số ô nhân số byte mỗi ô trước khi cấp phát mảng 2D, bảng DP hay adjacency matrix.',
        en: 'Typical memory limits sit at **64 MB – 256 MB**. Multiply element count by byte size before allocating any 2D grid, DP table, or adjacency matrix.',
      },
      bullets: [
        {
          vi: '`10^7` số nguyên: C++ `int32` = `40 MB` (ổn trong 64 MB); Python `list[int]` ≈ `360 MB` (chết MLE trong 256 MB!).',
          en: '`10^7` integers: C++ `int32` = `40 MB` (fits 64 MB); Python `list[int]` ≈ `360 MB` (MLEs under 256 MB!).',
        },
        {
          vi: 'Ma trận kề `V × V` với `V = 20_000` có `4×10^8` ô = `400 MB` (boolean 1B) hoặc `> 3 GB` (Python list) → bắt buộc dùng adjacency list `O(V + E)`!',
          en: 'An adjacency matrix for `V = 20,000` allocates `4×10^8` cells = `400 MB` (1B bools) or `> 3 GB` (Python lists) — use adjacency lists `O(V + E)`.',
        },
        {
          vi: 'Tín hiệu nén bộ nhớ DP: nếu `m × n > 10^6` trong Python, hãy dùng rolling row 1D hoặc sparse `dict` ngay từ đầu.',
          en: 'DP compression trigger: whenever `m × n > 10^6` in Python, drop straight to a 1D rolling row or sparse dict.',
        },
      ],
    },
    {
      heading: {
        vi: '4. Phản xạ xoay trục thuật toán khi `n` tăng 10×',
        en: '4. Pivoting your design when `n` scales 10×',
      },
      explanation: {
        vi: 'Interviewer rất thích follow-up kiểu: "Nếu `n` không còn là 100 mà là 10^6 (hoặc stream vô hạn không vừa RAM), bạn sửa thiết kế thế nào?"',
        en: 'Interviewers love follow-up pivots: "Now suppose `n` jumps from 100 to `10^6` (or arrives as an unbounded stream that does not fit in RAM). What changes?"',
      },
      bullets: [
        {
          vi: 'Từ `n = 10^3` → `10^5`: bỏ DP 2D/vòng kép `O(n²)`, tìm tính đơn điệu (Sliding Window, Monotonic Stack, Binary Search), sắp xếp + tham lam hoặc Hash Map.',
          en: '`10^3 → 10^5`: drop `O(n²)` loops/2D DP; hunt for monotonicity (Window, Monotonic Stack, Binary Search), sorting+greedy, or hashing.',
        },
        {
          vi: 'Từ `n = 10^5` → `10^9` (hoặc không vừa RAM): công thức toán đóng, Binary Search trên đáp án, Bit ops, hoặc streaming/external sort / top-k min-heap `O(k)` RAM.',
          en: '`10^5 → 10^9` (or out-of-core): closed-form math, BS-on-answer, bit tricks, external merge sort, or fixed `O(k)` min-heap streaming.',
        },
        {
          vi: 'Khi `n` **giảm xuống** `≤ 18` trong bài follow-up: đó là tín hiệu đèn xanh chuyển từ Greedy sai sang Backtracking / Bitmask DP!',
          en: 'If a follow-up shrinks `n` down to `≤ 18` while adding complex constraints, pivot cleanly to Backtracking or Bitmask DP.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tính nhẩm `f(n)` ở **Python**: `≤ 10^7` (an toàn), `10^7..5×10^7` (phải tối ưu/dùng C built-ins), `> 10^8` (chắc chắn TLE).',
      en: 'Python step check: `≤ 10^7` (safe), `10^7..5×10^7` (needs tight C built-ins), `> 10^8` (guaranteed TLE).',
    },
    {
      vi: 'Với **RAM Python**: chia ngân sách byte cho `~36 B/int` hoặc `~80 B/dict entry` để ra số phần tử tối đa thực tế.',
      en: 'Python RAM check: divide limit in bytes by `~36 B/int` (list) or `~80 B/entry` (dict).',
    },
    {
      vi: 'Không có ràng buộc trong buổi phỏng vấn? Câu hỏi số 1 sau khi đọc đề luôn là: "Kích thước tối đa `n` và miền giá trị phần tử là gì?"',
      en: 'No constraints given live? Your first clarifying question is always: "What is max `n` and the value range?"',
    },
    {
      vi: 'Thấy chữ "tìm giá trị lớn nhất nhỏ nhất có thể" + `n ≤ 10^5` → nghĩ ngay Binary Search on Answer `O(n log M)`.',
      en: '"Minimize the maximum" + `n ≤ 10^5` screams Binary Search on Answer `O(n log M)`.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Giới hạn `n`', en: 'Constraint `n`' },
      { vi: 'Big-O tối đa (Python)', en: 'Max Feasible (Python)' },
      { vi: 'Pattern ứng viên chính', en: 'Primary Candidate Patterns' },
    ],
    rows: [
      { label: 'n ≤ 10', metric: 'O(n!)', note: { vi: 'Hoán vị, N-Queens, TSP vét cạn', en: 'Permutations, N-Queens, brute TSP' } },
      { label: 'n ≤ 18–20', metric: 'O(2^n) / O(n·2^n)', note: { vi: 'Subsets, Backtracking, Bitmask DP', en: 'Subsets, Backtracking, Bitmask DP' } },
      { label: 'n ≤ 400', metric: 'O(n³)', note: { vi: 'Floyd-Warshall, Interval DP (`mcm`)', en: 'Floyd-Warshall, Interval DP' } },
      { label: 'n ≤ 2,000–3,000', metric: 'O(n²)', note: { vi: 'DP 2D, cặp `(i, j)`, LCS / Edit Distance', en: '2D DP, all pairs, LCS / Edit Distance' } },
      { label: 'n ≤ 10^5', metric: 'O(n log n)', note: { vi: 'Sort, Heap, Intervals, Dijkstra, BS-on-answer', en: 'Sorting, Heap, Intervals, Dijkstra, BS-on-answer' } },
      { label: 'n ≤ 10^6', metric: 'O(n)', note: { vi: 'Two Pointers, Sliding Window, Prefix Sum, Hash Map', en: 'Two Pointers, Window, Prefix Sum, Hash Map' } },
      { label: 'n ≥ 10^9', metric: 'O(log n) / O(1)', note: { vi: 'Binary Search, Bit tricks, Toán/mod exp', en: 'Binary Search, Bit ops, Binary exponentiation' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'Ví dụ xoay trục từ O(n²) sang O(n) khi `n` nhảy 100 → 10^5', en: 'Pivoting O(n²) → O(n) when `n` jumps 100 → 10^5' },
      complexity: 'O(n²) → O(n) time, O(n) space',
      code: `# Works for n <= 2,000 (2M steps); TLE at n = 10^5 (10B steps!)
def subarray_sum_slow(nums: list[int], k: int) -> int:
    count = 0
    for i in range(len(nums)):
        s = 0
        for j in range(i, len(nums)):
            s += nums[j]
            if s == k:
                count += 1
    return count

# Survives n = 2 * 10^5 (~100ms, ~16 MB dict overhead)
from collections import defaultdict
def subarray_sum_fast(nums: list[int], k: int) -> int:
    seen = defaultdict(int)
    seen[0] = 1
    prefix = count = 0
    for x in nums:
        prefix += x
        count += seen[prefix - k]
        seen[prefix] += 1
    return count`,
      explanation: {
        vi: 'Cùng một bài toán, khi interviewer nâng `n` lên `2×10^5` (và cho phép số âm), loại vòng trong `j` bằng tra cứu tiền tố `prefix - k` trong O(1).',
        en: 'When `n` jumps to `2×10^5` (with negatives allowed), prefix-sum hashing kills the inner loop in `O(1)` amortized per step.',
      },
    },
    {
      title: { vi: 'Tránh MLE bằng nén bộ nhớ (`int32` array vs Python list)', en: 'Avoiding MLE via compact storage sizing' },
      complexity: '360 MB → 40 MB at n = 10^7',
      code: `from array import array

# ~360 MB for 10^7 distinct Python ints (MLE under 256 MB limit!)
# big_list = list(range(10_000_000))

# Exact 40 MB using C int32 backing buffer
compact = array('i', (0 for _ in range(10_000_000)))  # 4 bytes/item`,
    },
  ],
  pitfalls: [
    {
      vi: 'Nhìn `n = 10^5` rồi cố code `O(n²)` có "nhánh cắt tỉa" — worst-case test vẫn nổ TLE.',
      en: 'Coding `O(n²)` with hopeful early-breaks for `n = 10^5` — adversarial tests still blow past the time limit.',
    },
    {
      vi: 'Quên nhân đôi `n = 2×10^5` trong `O(n²)` hay `O(n log² n)` — ở Python cả `2×10^6` log-squared cũng cần thận trọng.',
      en: 'Ignoring constant multipliers on `n = 2×10^5` — even `O(n log² n)` with heavy Python objects approaches the ceiling.',
    },
    {
      vi: 'Giả định `nums[i]` nhỏ và tạo `bucket = [0] * (max(nums) + 1)` khi đề cho `nums[i] ≤ 10^9` → nổ RAM tức thì.',
      en: 'Allocating `[0] * (max(nums) + 1)` when `nums[i]` reaches `10^9` — instant Memory Limit Exceeded.',
    },
    {
      vi: 'Xài `O(1)` memory assumption của C++ sang Python mà quên Python tốn gấp ~9–15× RAM.',
      en: 'Importing C++ memory intuition directly into Python without the ~9–15× boxed-object overhead factor.',
    },
  ],
  quickCheck: [
    {
      id: 'cb-q1',
      question: {
        vi: 'Giới hạn RAM 128 MB, đề cho `n = 5×10^6` số nguyên dương khác nhau cần lưu vào `set` Python. An toàn không?',
        en: 'Memory limit is 128 MB and you need to store `n = 5×10^6` distinct Python ints in a `set`. Is it safe?',
      },
      answer: {
        vi: 'Không — sẽ MLE! `5×10^6` `int` objects đã ~140 MB, cộng bảng hash `set` (load factor ≤ 2/3, ~16B/slot) có thể lên ~300–400 MB.',
        en: 'No — guaranteed MLE! Five million boxed ints take ~140 MB alone, and the `set` hash table pushes total RAM past ~300–400 MB.',
      },
    },
    {
      id: 'cb-q2',
      question: {
        vi: 'Với `n = 2000` trong Python, thuật toán `O(n² log n)` có rủi ro TLE không?',
        en: 'With `n = 2,000` in Python, is an `O(n² log n)` algorithm risky?',
      },
      answer: {
        vi: 'Có! `2000² × 11 ≈ 4.4×10^7` bước — nếu chạy vòng lặp Python thuần có hash/heap dễ vượt giới hạn 1–2 giây; nên tìm cách hạ xuống `O(n²)`.',
        en: 'Yes! `2000² × 11 ≈ 4.4×10^7` ops — in pure Python loops with overhead it risks TLE; aim to tighten down to `O(n²)`.',
      },
    },
    {
      id: 'cb-q3',
      question: {
        vi: 'Đề ghi `1 <= words.length <= 5×10^4` và `sum(len(w)) <= 10^5`. Độ phức tạp duyệt từng ký tự mọi từ là gì?',
        en: 'Constraints state `len(words) <= 5×10^4` and `sum(len(w)) <= 10^5`. What is the cost of scanning every character once?',
      },
      answer: {
        vi: '`O(S)` với `S = sum(len(w)) ≤ 10^5` — hoàn toàn tuyến tính và cực nhanh (< 30 ms)!',
        en: '`O(S)` where `S = sum(len(w)) ≤ 10^5` — strictly linear and fast (<30 ms)!',
      },
    },
  ],
  deepReadings: [
    {
      title: "Competitive Programmer's Handbook",
      authorOrSource: 'Antti Laaksonen (CSES)',
      kind: 'book',
      url: 'https://cses.fi/book/book.pdf',
      sectionHint: {
        vi: 'Mục 2.2 (Estimating efficiency — bảng n → Complexity thực chiến)',
        en: 'Section 2.2 (Estimating efficiency — constraint-to-complexity table)',
      },
      whyRead: {
        vi: 'Đối chiếu bảng giới hạn kinh điển cho contest 1 giây và cách nhân hệ số an toàn cho ngôn ngữ thông dịch.',
        en: 'Anchor the classic 1-second contest table and practice scaling down safely for interpreted runtimes.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Python Wiki — TimeComplexity',
      authorOrSource: 'wiki.python.org',
      kind: 'docs',
      url: 'https://wiki.python.org/moin/TimeComplexity',
      sectionHint: {
        vi: 'Các bảng `list`, `collections.deque`, `set`, `dict` (Average vs Worst Case)',
        en: '`list`, `collections.deque`, `set`, and `dict` complexity tables',
      },
      whyRead: {
        vi: 'Chắc chắn 100% thao tác CPython nào là `O(1)` vs `O(n)` trước khi đặt chúng vào vòng lặp lớn.',
        en: 'Confirm exact CPython operation costs before placing any built-in inside an `n = 10^5` loop.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Big-O Complexity Cheat Sheet',
      authorOrSource: 'bigocheatsheet.com',
      kind: 'visualizer',
      url: 'https://www.bigocheatsheet.com/',
      sectionHint: {
        vi: 'Biểu đồ đường cong tốc độ tăng & bảng so sánh Array Sorting Algorithms',
        en: 'Growth-rate chart and Data Structure / Sorting complexity matrices',
      },
      whyRead: {
        vi: 'Khắc sâu hình ảnh khoảng cách khổng lồ giữa vùng xanh `O(n log n)` và vùng đỏ `O(n²)`.',
        en: 'Internalize visually how sharply `O(n²)` and `O(2^n)` separate from `O(n log n)` as `n` climbs.',
      },
      estimatedTime: '10 min',
      level: 'reference',
    },
    {
      title: 'Tech Interview Handbook — Coding Interview Prep',
      authorOrSource: 'Yangshun Tay',
      kind: 'blog',
      url: 'https://www.techinterviewhandbook.org/coding-interview-prep/',
      sectionHint: {
        vi: 'Mục Clarifying Questions & Constraints before coding',
        en: 'Clarifying Questions & Constraints checklist before writing code',
      },
      whyRead: {
        vi: 'Học cách hỏi lại các ràng buộc ẩn (`n`, miền giá trị, input rỗng/âm, độ thưa đồ thị) một cách tự nhiên khi phỏng vấn.',
        en: 'Learn how to surface hidden bounds (`n`, value domain, sparsity, mutability) cleanly in live interviews.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
  ],
  resourceIds: ['big-o-cheatsheet', 'py-time-complexity', 'tih-coding'],
};
