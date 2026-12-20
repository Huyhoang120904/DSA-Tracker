import { defineWeek, type DsaLesson } from '@/content/schema';

export const week13 = defineWeek<DsaLesson>({
  week: 13,
  phase: 4,
  title: {
    vi: 'Quy hoạch động II (DP 2D, State Machine & 0/1 Knapsack)',
    en: 'Dynamic Programming II (2D, State Machine & Knapsack)',
  },
  subtitle: {
    vi: 'Mở rộng DP từ mảng 1D sang lưới/chuỗi 2D, máy trạng thái cổ phiếu, 0/1 Knapsack và DFS + Memo trên ma trận.',
    en: 'Level up from 1D DP to 2D grids/strings, stock state machines, 0/1 Knapsack, and memoized DAG walks.',
  },
  shortLabel: {
    vi: 'DP II & Knapsack',
    en: 'DP II & Knapsack',
  },
  topicKey: 'Dynamic Programming',
  focusPatterns: [
    '2D Grid & String DP',
    'State Machine DP',
    '0/1 Knapsack / Subset Sum',
    'Matrix DFS + Memoization',
  ],
  prerequisites: [12],
  mindmap: { cx: 230, y: 876 },
  resourceIds: ['dp-patterns-guide', 'tih-dp', 'py-functools', 'cp-algos', 'vnoi-wiki'],
  capsule: {
    title: {
      vi: 'Trình biên dịch, Bytecode, JIT & Garbage Collection',
      en: 'Compilers, Bytecode, JIT & Garbage Collection Essentials',
    },
    category: 'OS',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'So sánh đường chạy Compiled (C++/Go/Rust) vs Bytecode + VM (JVM/Python) vs Interpreter thuần và vai trò tối ưu nóng của JIT.',
        en: 'Contrast native AOT compilation (C++/Go/Rust), bytecode VMs (JVM/CPython), and JIT hot-path optimization.',
      },
      {
        vi: 'CPython quản lý bộ nhớ bằng Reference Counting (giải phóng tức thì) kết hợp Cyclic GC (phát hiện vòng tham chiếu A ↔ B).',
        en: 'CPython combines immediate Reference Counting with a generational Cyclic GC to break reference cycles (A ↔ B).',
      },
      {
        vi: 'Hiểu Stop-The-World pause ở Mark-and-Sweep / Generational GC và lý do tuổi thọ ngắn của object tạm quyết định hiệu năng.',
        en: 'Explain Stop-The-World pauses in Mark-and-Sweep / Generational GC and the weak generational hypothesis.',
      },
      {
        vi: 'Biết tác động của GIL (Global Interpreter Lock) trong CPython lên CPU-bound threads vs I/O-bound concurrency.',
        en: 'Summarize how CPython’s GIL affects CPU-bound multi-threading versus I/O-bound async/threads.',
      },
    ],
    interviewPrompt: {
      vi: 'Nếu hai object Python trỏ lẫn nhau tạo vòng tham chiếu và không còn biến nào trỏ vào, bộ nhớ có bị rò rỉ mãi mãi không? CPython dọn chúng bằng cách nào?',
      en: 'If two Python objects reference each other in a cycle with no external handles left, do they leak forever? How does CPython reclaim them?',
    },
    resourceIds: ['realpython-memory', 'ostep'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 'dsa-dp2',
    mentalModel: {
      vi: 'Ở DP II, chiều trạng thái thứ hai là thứ phân biệt bài Medium khó với dễ: hoặc là chỉ số trên chuỗi/lưới thứ hai (`(i, j)`), hoặc là một *chế độ rời rạc* nhỏ (`hold`, `sold`, `rest` / `cur_min`, `cur_max`). Hãy viết rõ hợp đồng: "`dp[i][j]` trả lời chính xác câu hỏi gì?" trước khi suy công thức chuyển.',
      en: 'In DP II, the second state dimension separates hard Mediums cleanly: either a second index `(i, j)` across a grid/string, or a tiny discrete mode (`hold`, `sold`, `rest`, or `(cur_min, cur_max)`). Always define exactly what `dp[i][j]` means in plain English before writing a transition.',
    },
    analogy: {
      vi: 'Giống điền bảng điểm từng bước trên giấy kẻ ô: mỗi ô `(i, j)` chỉ nhìn lại đúng vài ô ngay phía trên, bên trái hoặc đường chéo đã điền xong — không bao giờ phải tính lại từ đầu.',
      en: 'Like filling out a ledger sheet on graph paper: each cell `(i, j)` depends only on a handful of finished neighbor cells above, left, or diagonally up-left — never recomputing history.',
    },
    diagramCaption: {
      vi: 'Ô `dp[i][j]` trong DP 2D tổng hợp từ 3 hướng phụ thuộc (trên, trái, chéo) kết hợp máy 3 trạng thái `Hold → Sold → Rest` cho bài toán cổ phiếu có cooldown.',
      en: 'A 2D DP cell `dp[i][j]` pulls from top, left, and diagonal neighbors alongside the 3-state `Hold → Sold → Rest` cooldown machine.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Biến đổi hoặc khớp 2 chuỗi (`word1[0..i]`, `word2[0..j]`)',
          en: 'Transform or align two strings (`word1[:i]`, `word2[:j]`)',
        },
        pattern: '2D String DP',
        complexity: 'O(m·n) / O(min(m,n))',
        why: {
          vi: 'Mỗi bước chọn khớp ký tự hoặc chèn/xóa/thay thế dựa trên hậu tố/tiền tố ngắn hơn.',
          en: 'Each transition matches characters or inserts/deletes/replaces using shorter prefixes.',
        },
      },
      {
        signal: {
          vi: 'Có ràng buộc mua/bán, cooldown, phí giao dịch hoặc dấu âm đổi chiều max↔min',
          en: 'Buy/sell cooldowns, fees, or sign flips swapping max↔min',
        },
        pattern: 'State Machine DP',
        complexity: 'O(n) / O(1)',
        why: {
          vi: 'Giữ ít trạng thái rời rạc (`hold`, `sold`, `rest`) cập nhật đồng thời mỗi ngày.',
          en: 'Track a fixed tuple of discrete modes updated simultaneously at each step.',
        },
      },
      {
        signal: {
          vi: 'Gắn dấu `+/-` hoặc chọn/bỏ từng phần tử để đạt tổng `target`',
          en: 'Assign `+/-` signs or pick/skip items toward a `target` sum',
        },
        pattern: '0/1 Knapsack DP',
        complexity: 'O(n·sum) / O(sum)',
        why: {
          vi: 'Quy về đếm tập con có tổng `(total + target) // 2` bằng dict/rolling array.',
          en: 'Reduces directly to subset-sum counting via a rolling array or sparse counter dict.',
        },
      },
      {
        signal: {
          vi: 'Lưới 2D di chuyển 4 hướng nhưng luôn tăng nghiêm ngặt (không tạo chu trình)',
          en: '4-direction grid walk with strictly increasing values (DAG)',
        },
        pattern: 'DFS + Memoization',
        complexity: 'O(m·n) / O(m·n)',
        why: {
          vi: 'Tính đơn điệu bảo đảm đồ thị không có chu trình → memo kết quả từng ô là tối ưu.',
          en: 'Strict monotonicity guarantees acyclicity, so caching each cell’s best path runs linearly in grid size.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Edit Distance (DP 2D) & rolling state machine',
        en: 'Edit Distance 2D DP & Rolling State Machine Template',
      },
      code: `def minDistance(w1: str, w2: str) -> int:
    m, n = len(w1), len(w2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if w1[i - 1] == w2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(
                    dp[i - 1][j],      # delete
                    dp[i][j - 1],      # insert
                    dp[i - 1][j - 1],  # replace
                )
    return dp[m][n]`,
    },
    dryRun: {
      input: 'w1 = "horse", w2 = "ros"',
      steps: [
        {
          vi: 'Khởi tạo hàng 0 là `[0, 1, 2, 3]` (chèn j ký tự) và cột 0 là `[0, 1, 2, 3, 4, 5]` (xóa i ký tự).',
          en: 'Seed row 0 as `[0, 1, 2, 3]` (insert j chars) and col 0 as `[0, 1, 2, 3, 4, 5]` (delete i chars).',
        },
        {
          vi: 'Tại `i=1, j=1` (`h` vs `r`): khác nhau → `1 + min(1, 1, 0) = 1` (thay `h→r`).',
          en: 'At `i=1, j=1` (`h` vs `r`): mismatch → `1 + min(1, 1, 0) = 1` (replace `h→r`).',
        },
        {
          vi: 'Tại `i=2, j=2` (`o` vs `o`): khớp ký tự → lấy chéo `dp[1][1] = 1`. Tiếp tục tới ô cuối `dp[5][3] = 3`.',
          en: 'At `i=2, j=2` (`o` vs `o`): match → copy diagonal `dp[1][1] = 1`. Continue to `dp[5][3] = 3`.',
        },
      ],
      output: '3 ("horse" -> "rorse" -> "rose" -> "ros")',
    },
    pitfalls: [
      {
        vi: 'Khởi tạo `dp = [[0] * (n + 1)] * (m + 1)` gây aliasing mọi hàng cùng đổi.',
        en: 'Using `[[0] * (n + 1)] * (m + 1)` which aliases every row to the same list.',
      },
      {
        vi: 'Trong 0/1 Knapsack 1D, duyệt `s` XUÔI thay vì NGƯỢC làm 1 phần tử bị chọn nhiều lần (biến thành Unbounded Knapsack).',
        en: 'Iterating capacity forward in 1D 0/1 Knapsack, accidentally reusing the same item multiple times.',
      },
      {
        vi: 'Cập nhật `cur_max` đè lên giá trị cũ trước khi tính `cur_min` trong Maximum Product Subarray (phải tính đồng thời bằng tuple unpack).',
        en: 'Overwriting `cur_max` before computing `cur_min` in Maximum Product Subarray instead of swapping simultaneously.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w13-grid-string',
        title: { vi: 'Mẫu DP 2D cho chuỗi & lưới', en: '2D Grid & String DP Blueprint' },
        explanation: {
          vi: 'Đặt bảng kích thước `(m + 1) × (n + 1)` để hàng 0 và cột 0 đại diện trực tiếp cho tiền tố rỗng `""`. Nhờ đó không phải viết đầy các nhánh `if i == 0` bên trong vòng lặp kép.',
          en: 'Pad 2D string DP tables to `(m + 1) × (n + 1)` so row 0 and col 0 cleanly represent the empty prefix `""`, eliminating messy boundary branches inside the inner loop.',
        },
        bullets: [
          {
            vi: 'Đường đi trên lưới chỉ đi phải/xuống: `dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])`.',
            en: 'Monotone grid paths (right/down): `dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])`.',
          },
          {
            vi: 'Interleaving String `(i, j)` kiểm tra khớp `s3[i + j - 1]` với `s1[i - 1]` hoặc `s2[j - 1]`.',
            en: 'Interleaving String `(i, j)` checks whether `s3[i + j - 1]` matches `s1[i - 1]` or `s2[j - 1]`.',
          },
        ],
        keyInsight: {
          vi: 'Thêm 1 hàng/cột biên rỗng biến logic khởi tạo thành 2 dòng dễ kiểm chứng nhất trong cả bài.',
          en: 'Padding empty-prefix row 0 and col 0 turns error-prone initialization into two trivial lines.',
        },
      },
      {
        id: 'w13-state-machine',
        title: { vi: 'Máy trạng thái cổ phiếu & số âm', en: 'State Machine Transitions & Sign Flips' },
        explanation: {
          vi: 'Khi có cooldown 1 ngày sau khi bán, tách lịch sử mỗi ngày thành 3 con số duy nhất: `hold` (đang giữ cổ phiếu), `sold` (vừa bán hôm nay), `rest` (không giữ & không bán hôm nay).',
          en: 'When selling triggers a 1-day cooldown, compress each day into three scalars: `hold` (owning stock), `sold` (sold today), and `rest` (idle without stock).',
        },
        bullets: [
          {
            vi: '`hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)` — dùng tuple unpack để tránh ghi đè chéo.',
            en: '`hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)` — simultaneous unpack prevents stale overwrites.',
          },
          {
            vi: 'Tương tự trong Maximum Product Subarray: số âm biến tích nhỏ nhất thành lớn nhất, nên phải giữ cả `(cur_min, cur_max)`.',
            en: 'Maximum Product Subarray uses the same idea: a negative number flips min↔max, so track both `(cur_min, cur_max)`.',
          },
        ],
        keyInsight: {
          vi: 'Mọi bài toán có ràng buộc "hôm qua đã làm gì?" chỉ cần 2–3 biến trạng thái thay vì bảng lớn.',
          en: 'Whenever today’s choice depends on yesterday’s mode, encode those few modes explicitly as rolling scalars.',
        },
      },
      {
        id: 'w13-knapsack-dag',
        title: { vi: '0/1 Knapsack & DFS + Memo trên DAG', en: '0/1 Knapsack & Memoized Matrix DAGs' },
        explanation: {
          vi: 'Target Sum gắn `+`/`-` trước `n` số nguyên: gọi `P` là tổng nhóm `+`, `N` là tổng nhóm `−`. Ta có `P - N = target` và `P + N = total`, suy ra `P = (total + target) / 2` — bài toán biến thành Subset Sum!',
          en: 'Assigning `+/-` signs splits `nums` into `+` sum `P` and `−` sum `N`: `P - N = target` and `P + N = total` gives `P = (total + target) / 2`, reducing Target Sum straight to subset-sum counting.',
        },
        bullets: [
          {
            vi: 'Trong Python, dùng `defaultdict(int)` chuyển trạng thái tổng `dp` cho phép tự xử lý cả số 0 (`0` nhân đôi số cách `+0` và `-0`).',
            en: 'A sparse `defaultdict(int)` transition naturally handles zeros and negative sums without index-shifting math.',
          },
          {
            vi: 'Với Longest Increasing Path: vì chỉ bước sang ô LỚN HƠN nghiêm ngặt, không bao giờ quay lại ô cũ nên không cần mảng `visited`.',
            en: 'In Longest Increasing Path, strict `next_val > cur_val` guarantees zero cycles — no `visited` set is required.',
          },
        ],
        keyInsight: {
          vi: 'Một phép biến đổi đại số nhỏ (`P = (total + target) // 2`) có thể mở khóa cả bài DP khó trong 5 dòng.',
          en: 'One algebraic rewrite (`P = (total + target) // 2`) collapses a seemingly huge search tree into 5 lines of DP.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w13-q1',
        quote: {
          vi: 'Đa số bài DP phức tạp trở nên tầm thường ngay khi bạn đặt đúng tên trạng thái — câu trả lời luôn là `dp[state]` sau cùng.',
          en: 'Most intimidating DP problems collapse the instant you state the subproblem contract clearly in plain English.',
        },
        takeaway: {
          vi: 'Luôn viết định nghĩa `dp[...]` bằng 1 câu comment trước khi code vòng lặp.',
          en: 'Write a one-line comment defining `dp[...]` before writing the transition loops.',
        },
        sourceName: 'LeetCode DP Study Guide',
        articleTitle: 'Dynamic Programming Patterns',
        url: 'https://leetcode.com/discuss/study-guide/458695/Dynamic-Programming-Patterns',
        resourceId: 'dp-patterns-guide',
      },
      {
        id: 'w13-q2',
        quote: {
          vi: 'Top-down `@cache` vượt trội khi đồ thị phụ thuộc khó đoán thứ tự duyệt (như ma trận tăng dần 4 hướng).',
          en: 'Top-down `@cache` shines when topological iteration order is non-obvious, such as 4-direction DAG walks on matrices.',
        },
        takeaway: {
          vi: 'Đừng ép tabulation khi DFS + `@cache` sạch, tự nhiên và cùng độ phức tạp tối ưu.',
          en: 'Prefer DFS + `@cache` over awkward topological tabulation whenever recursion order is dynamic.',
        },
        sourceName: 'Python Docs',
        articleTitle: 'functools — cache & lru_cache',
        url: 'https://docs.python.org/3/library/functools.html',
        resourceId: 'py-functools',
      },
    ],
    miniQuiz: [
      {
        id: 'w13-m1',
        question: {
          vi: 'Tại sao Edit Distance dùng bảng `(m + 1) × (n + 1)` thay vì `m × n`?',
          en: 'Why allocate `(m + 1) × (n + 1)` instead of `m × n` for Edit Distance?',
        },
        answer: {
          vi: 'Để hàng 0 và cột 0 biểu diễn chuỗi rỗng `""`, giúp mọi công thức chuyển `i-1`/`j-1` sạch sẽ không cần `if` kiểm tra biên.',
          en: 'Row 0 and column 0 represent empty prefixes directly, keeping all `i-1`/`j-1` transitions branch-free.',
        },
      },
      {
        id: 'w13-m2',
        question: {
          vi: 'Trong Maximum Product Subarray, vì sao chỉ theo dõi `cur_max` là sai?',
          en: 'In Maximum Product Subarray, why does tracking only `cur_max` fail?',
        },
        answer: {
          vi: 'Vì nhân với một số âm tiếp theo sẽ biến tích ÂM nhỏ nhất (`cur_min`) thành tích DƯƠNG lớn nhất mới!',
          en: 'Multiplying by a future negative flips the smallest negative product (`cur_min`) into the new maximum!',
        },
      },
      {
        id: 'w13-m3',
        question: {
          vi: 'Vì sao bài Longest Increasing Path in a Matrix không cần mảng `visited` khi dùng DFS + `@cache`?',
          en: 'Why does Longest Increasing Path in a Matrix not need a `visited` set with DFS + `@cache`?',
        },
        answer: {
          vi: 'Mỗi bước bắt buộc đi sang ô có giá trị LỚN HƠN nghiêm ngặt, nên đường đi không thể quay lại ô cũ (đồ thị là DAG).',
          en: 'Every transition moves to a strictly larger value, making cycles impossible (the grid forms a DAG).',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w13-decode-ways',
      day: 0,
      title: 'Decode Ways',
      difficulty: 'Medium',
      pattern: '1D String DP',
      leetcodeNum: 91,
      leetcodeUrl: 'https://leetcode.com/problems/decode-ways/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['tuple'],
      hint: {
        vi: 'Tại mỗi ký tự `s[i]`, kiểm tra 1 chữ số (`!= "0"`) để cộng `prev1`, và 2 chữ số (`10..26`) để cộng `prev2`.',
        en: 'At each position, add `prev1` if the single digit is `"1".."9"` and add `prev2` if the two-digit slice is `"10".."26"`.',
      },
      pythonTemplate: `def numDecodings(s: str) -> int:
    if not s or s[0] == '0':
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != '0':
            cur += prev1
        two = int(s[i - 1:i + 1])
        if 10 <= two <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`,
      edgeCases: [
        { vi: 'Chuỗi bắt đầu bằng `"0"` → trả 0 ngay', en: 'Leading `"0"` returns 0 immediately' },
        { vi: 'Chứa `"00"` hoặc `"30"` → nhánh `cur` về 0', en: 'Contains `"00"` or `"30"` (invalid zero pair)' },
        { vi: 'Chuỗi 1 ký tự `"1"` → 1', en: 'Single character `"1"` returns 1' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w13-max-product-subarray',
      day: 1,
      title: 'Maximum Product Subarray',
      difficulty: 'Medium',
      pattern: 'State Machine DP',
      leetcodeNum: 152,
      leetcodeUrl: 'https://leetcode.com/problems/maximum-product-subarray/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['max', 'min'],
      hint: {
        vi: 'Giữ đồng thời `cur_max` và `cur_min` vì gặp số âm sẽ đảo ngược vai trò của hai biến này.',
        en: 'Maintain both `cur_max` and `cur_min` simultaneously because a negative value swaps their roles.',
      },
      pythonTemplate: `def maxProduct(nums: list[int]) -> int:
    cur_max = cur_min = ans = nums[0]
    for n in nums[1:]:
        candidates = (n, cur_max * n, cur_min * n)
        cur_max = max(candidates)
        cur_min = min(candidates)
        ans = max(ans, cur_max)
    return ans`,
      edgeCases: [
        { vi: 'Mảng có số 0 cắt đứt tích liên tiếp', en: 'Zeros resetting running product' },
        { vi: 'Hai số âm cách nhau tạo tích dương lớn', en: 'Even count of negatives yielding huge positive' },
        { vi: 'Mảng 1 phần tử âm `[-2]` → trả `-2`', en: 'Single negative element `[-2]` returns `-2`' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w13-stock-cooldown',
      day: 2,
      title: 'Best Time to Buy and Sell Stock with Cooldown',
      difficulty: 'Medium',
      pattern: 'State Machine DP',
      leetcodeNum: 309,
      leetcodeUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['float("inf")', 'max'],
      hint: {
        vi: 'Mô hình 3 trạng thái mỗi ngày: `hold`, `sold`, `rest` và cập nhật đồng thời bằng tuple unpacking.',
        en: 'Model 3 daily states — `hold`, `sold`, and `rest` — and update all three simultaneously via tuple unpacking.',
      },
      pythonTemplate: `def maxProfit(prices: list[int]) -> int:
    hold = float('-inf')
    sold = 0
    rest = 0
    for p in prices:
        hold, sold, rest = (
            max(hold, rest - p),
            hold + p,
            max(rest, sold),
        )
    return max(sold, rest)`,
      edgeCases: [
        { vi: 'Chỉ có 1 ngày giao dịch → lời 0', en: 'Single price day returns 0' },
        { vi: 'Giá giảm liên tục → không mua bán (trả 0)', en: 'Strictly decreasing prices return 0' },
        { vi: 'Cần nghỉ 1 ngày giữa bán và mua lại', en: 'Cooldown forbids buying the day after selling' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w13-target-sum',
      day: 3,
      title: 'Target Sum',
      difficulty: 'Medium',
      pattern: '0/1 Knapsack DP',
      leetcodeNum: 494,
      leetcodeUrl: 'https://leetcode.com/problems/target-sum/',
      timeComplexity: 'O(n·S)',
      spaceComplexity: 'O(S)',
      pythonToolkit: ['collections.defaultdict'],
      hint: {
        vi: 'Dùng `defaultdict(int)` map `{tong_hien_tai: so_cach}`: mỗi số `n` đẩy cả `s + n` và `s - n` sang dict mới.',
        en: 'Track a sparse `{current_sum: ways}` dict: for each `n`, distribute counts into both `s + n` and `s - n`.',
      },
      pythonTemplate: `from collections import defaultdict

def findTargetSumWays(nums: list[int], target: int) -> int:
    dp = defaultdict(int)
    dp[0] = 1
    for n in nums:
        nxt = defaultdict(int)
        for s, ways in dp.items():
            nxt[s + n] += ways
            nxt[s - n] += ways
        dp = nxt
    return dp[target]`,
      edgeCases: [
        { vi: 'Số `0` trong mảng nhân đôi số cách (`+0` và `-0`)', en: 'Zero elements double the ways (`+0` and `-0`)' },
        { vi: '`target` âm hoặc vượt ngoài `[-sum, +sum]`', en: 'Negative target or `|target| > sum(nums)`' },
        { vi: 'Mảng 1 phần tử `[1]` với `target = 1`', en: 'Single element `[1]` matching target `1`' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w13-min-path-sum',
      day: 4,
      title: 'Minimum Path Sum',
      difficulty: 'Medium',
      pattern: '2D Grid DP',
      leetcodeNum: 64,
      leetcodeUrl: 'https://leetcode.com/problems/minimum-path-sum/',
      timeComplexity: 'O(m·n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['float("inf")', 'min'],
      hint: {
        vi: 'Mỗi ô chỉ đi tới từ trên hoặc trái: dùng 1 mảng `dp` dài `n` (rolling row) để giảm bộ nhớ xuống O(n).',
        en: 'Each cell is entered from top or left; keep a single rolling row of length `n` for O(n) space.',
      },
      pythonTemplate: `def minPathSum(grid: list[list[int]]) -> int:
    m, n = len(grid), len(grid[0])
    dp = [float('inf')] * n
    dp[0] = 0
    for r in range(m):
        dp[0] += grid[r][0]
        for c in range(1, n):
            dp[c] = min(dp[c], dp[c - 1]) + grid[r][c]
    return int(dp[-1])`,
      edgeCases: [
        { vi: 'Lưới 1×1 → trả đúng `grid[0][0]`', en: 'Single 1×1 cell returns `grid[0][0]`' },
        { vi: 'Lưới 1 hàng hoặc 1 cột (prefix sum thuần)', en: 'Single row or single column (pure prefix sum)' },
        { vi: 'Tất cả ô bằng 0', en: 'All-zero grid returns 0' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w13-edit-distance',
      day: 5,
      title: 'Edit Distance',
      difficulty: 'Medium',
      pattern: '2D String DP',
      leetcodeNum: 72,
      leetcodeUrl: 'https://leetcode.com/problems/edit-distance/',
      timeComplexity: 'O(m·n)',
      spaceComplexity: 'O(m·n)',
      pythonToolkit: ['list comprehension'],
      hint: {
        vi: 'Dựng bảng `(m+1)×(n+1)`: khớp ký tự lấy chéo `dp[i-1][j-1]`, lệch lấy `1 + min(xóa, chèn, thay)`.',
        en: 'Build an `(m+1)×(n+1)` table: match copies diagonal `dp[i-1][j-1]`; mismatch takes `1 + min(delete, insert, replace)`.',
      },
      pythonTemplate: `def minDistance(word1: str, word2: str) -> int:
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
      edgeCases: [
        { vi: 'Một hoặc cả hai chuỗi rỗng', en: 'One or both strings empty' },
        { vi: 'Hai chuỗi giống hệt nhau → 0', en: 'Identical strings return 0' },
        { vi: 'Không có ký tự chung → `max(m, n)`', en: 'Disjoint characters require `max(m, n)` ops' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w13-interleaving-string',
      day: 5,
      title: 'Interleaving String',
      difficulty: 'Medium',
      pattern: '2D String DP',
      leetcodeNum: 97,
      leetcodeUrl: 'https://leetcode.com/problems/interleaving-string/',
      timeComplexity: 'O(m·n)',
      spaceComplexity: 'O(m·n)',
      pythonToolkit: ['functools.cache'],
      hint: {
        vi: 'Loại nhanh nếu `len(s1) + len(s2) != len(s3)`. Với `(i, j)`, ký tự cần khớp luôn là `s3[i + j]`.',
        en: 'Reject fast if `len(s1) + len(s2) != len(s3)`. At `(i, j)`, the target char in `s3` is uniquely `s3[i + j]`.',
      },
      pythonTemplate: `from functools import cache

def isInterleave(s1: str, s2: str, s3: str) -> bool:
    if len(s1) + len(s2) != len(s3):
        return False

    @cache
    def dfs(i: int, j: int) -> bool:
        if i == len(s1) and j == len(s2):
            return True
        if i < len(s1) and s1[i] == s3[i + j] and dfs(i + 1, j):
            return True
        if j < len(s2) and s2[j] == s3[i + j] and dfs(i, j + 1):
            return True
        return False

    return dfs(0, 0)`,
      edgeCases: [
        { vi: 'Tổng độ dài `s1 + s2` khác `s3` → False', en: 'Length mismatch immediately returns False' },
        { vi: 'Cả 3 chuỗi rỗng → True', en: 'All three empty strings return True' },
        { vi: 'Nhiều ký tự trùng nhau cần rẽ cả 2 nhánh `s1` & `s2`', en: 'Repeated characters requiring exploration of both branches' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w13-longest-increasing-path',
      day: 6,
      title: 'Longest Increasing Path in a Matrix',
      difficulty: 'Hard',
      pattern: 'Matrix DFS + Memoization',
      leetcodeNum: 329,
      leetcodeUrl: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/',
      timeComplexity: 'O(m·n)',
      spaceComplexity: 'O(m·n)',
      pythonToolkit: ['functools.cache'],
      hint: {
        vi: 'Vì chỉ đi sang ô kề có giá trị LỚN HƠN nghiêm ngặt, ma trận là DAG — dùng DFS + `@cache` trên `(r, c)` mà không cần `visited`.',
        en: 'Strict increase makes the grid a DAG — run DFS + `@cache` keyed on `(r, c)` with no `visited` set needed.',
      },
      pythonTemplate: `from functools import cache

def longestIncreasingPath(matrix: list[list[int]]) -> int:
    rows, cols = len(matrix), len(matrix[0])
    dirs = ((1, 0), (-1, 0), (0, 1), (0, -1))

    @cache
    def dfs(r: int, c: int) -> int:
        best = 1
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and matrix[nr][nc] > matrix[r][c]:
                best = max(best, 1 + dfs(nr, nc))
        return best

    return max(dfs(r, c) for r in range(rows) for c in range(cols))`,
      edgeCases: [
        { vi: 'Ma trận 1×1 → trả 1', en: 'Single 1×1 matrix returns 1' },
        { vi: 'Mọi ô có cùng giá trị → trả 1 (phải tăng nghiêm ngặt)', en: 'All equal values return 1 (must be strictly increasing)' },
        { vi: 'Đường đi xoắn ốc dài `m * n` ô', en: 'Full snake-shaped increasing path of length `m * n`' },
      ],
    },
  ],
});
