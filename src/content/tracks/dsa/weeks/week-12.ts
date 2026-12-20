import { defineWeek, type DsaLesson } from '@/content/schema';

export const week12 = defineWeek<DsaLesson>({
  week: 12,
  phase: 4,
  title: {
    vi: 'Quy hoạch động (DP cơ bản cho Fresher)',
    en: 'Dynamic Programming — Fresher Essentials',
  },
  subtitle: {
    vi: 'Chuyển lựa chọn đệ quy sang @cache memoization và bảng bottom-up gọn nhẹ.',
    en: 'Turn recursive choices into @cache memoization and compact tables.',
  },
  shortLabel: {
    vi: 'Quy hoạch động (DP)',
    en: 'Dynamic Programming',
  },
  topicKey: 'Dynamic Programming',
  focusPatterns: [
    '1D Recurrence (O(1) Space)',
    'Unbounded Knapsack',
    'LIS (DP / bisect)',
    '2D Grid & String DP',
  ],
  prerequisites: [9],
  mindmap: { cx: 230, y: 784 },
  resourceIds: ['dp-patterns-guide', 'tih-dp', 'recursion-tree-viz', 'py-functools', 'vnoi-wiki'],
  capsule: {
    title: {
      vi: 'Thiết kế hệ thống cơ bản cho Fresher',
      en: 'Fresher System Design Basics',
    },
    category: 'System Design',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Vertical vs horizontal scaling; app server stateless đứng sau Load Balancer.',
        en: 'Vertical vs horizontal scaling; stateless app servers behind a Load Balancer.',
      },
      {
        vi: 'Pattern cache-aside (Redis) kèm TTL và cơ chế xóa cache.',
        en: 'Cache-aside pattern (Redis) + TTL & invalidation basics.',
      },
      {
        vi: 'Đánh đổi SQL vs NoSQL; read replica vs sharding ở mức tổng quan.',
        en: 'SQL vs NoSQL trade-offs; read replicas vs sharding at a high level.',
      },
      {
        vi: 'Rate limiting, hàng đợi bất đồng bộ cho tác vụ chậm (email/export) và vai trò CDN.',
        en: 'Rate limiting, async queues for slow tasks (emails/exports), and basic CDN usage.',
      },
    ],
    interviewPrompt: {
      vi: 'Bạn sẽ thiết kế một hệ thống rút gọn URL đơn giản (API, schema DB, mã ngắn duy nhất, caching) như thế nào?',
      en: 'How would you design a simple URL shortener (API endpoints, DB schema, unique short code, caching)?',
    },
    resourceIds: ['system-design-primer'],
  },
  theory: {
    readMinutes: 18,
    diagramKey: 11,
    mentalModel: {
      vi: 'DP KHÔNG hề bí ẩn: nó chỉ là **Backtracking + cuốn sổ ghi nhớ** khi các bài toán con bị tính lặp lại. Luôn đi đúng 4 bước: (1) Định nghĩa trạng thái `dp(...)` bằng 1 câu rõ ràng, (2) Viết công thức chuyển từ lựa chọn tại trạng thái đó, (3) Xác định base case, (4) Gắn `@cache` rồi mới chuyển sang bottom-up và tối ưu bộ nhớ.',
      en: 'DP is simply **recursion + a notebook** for overlapping subproblems. Always follow 4 steps: (1) State `dp(...)` in one plain sentence, (2) Write the transition from local choices, (3) Pin down base cases, (4) Add `@cache` first, then convert to bottom-up and optimize space.',
    },
    analogy: {
      vi: 'Nếu hỏi "1+1+1+1+1 bằng mấy?" bạn đếm là 5. Nếu viết thêm "+1" ở cuối, bạn không đếm lại từ đầu mà nhớ ngay kết quả cũ là 5 rồi cộng 1 thành 6. Đó chính là bản chất của Quy hoạch động.',
      en: 'If you already counted five 1s = 5 and I append "+1", you do not recount from zero — you reuse 5 and immediately answer 6. That reuse is DP.',
    },
    diagramCaption: {
      vi: 'Thay vì tính lặp lại cây con f(3) nhiều lần ở đệ quy thuần O(2^n), DP lưu kết quả vào bảng dp[0..5] để mỗi trạng thái chỉ tính đúng 1 lần O(n).',
      en: 'Instead of recomputing subtree f(3) repeatedly in O(2^n) recursion, DP caches each state once in `dp[0..5]` → O(n).',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Đếm số cách, min/max chi phí, lựa chọn "lấy hoặc bỏ"',
          en: 'Count ways, min/max cost, or take/skip choices',
        },
        pattern: '1D Recurrence / @cache',
        complexity: 'O(n) / O(1..n)',
        why: {
          vi: 'House Robber, Climbing Stairs chỉ phụ thuộc 2 bước liền trước.',
          en: 'Depends only on a fixed window of prior states.',
        },
      },
      {
        signal: {
          vi: 'Đổi xu / chọn đồ không giới hạn số lượng',
          en: 'Coin change / unbounded knapsack',
        },
        pattern: 'Unbounded Knapsack DP',
        complexity: 'O(n·W) / O(W)',
        why: {
          vi: 'Mỗi tổng `a` thử mọi đồng xu `c <= a` từ đáp án tối ưu nhỏ hơn.',
          en: 'Compute each amount `a` from optimal smaller sums `a - c`.',
        },
      },
      {
        signal: {
          vi: 'So sánh 2 chuỗi (LCS, Edit Distance) hoặc đường đi trên lưới 2D',
          en: 'Two-string match (LCS, Edit Distance) or 2D grid paths',
        },
        pattern: '2D Grid / String DP',
        complexity: 'O(m·n) / O(n)',
        why: {
          vi: 'Trạng thái cần cặp chỉ số `(i, j)` và có thể nén xuống 1 hàng.',
          en: 'State pairs indices `(i, j)` and compresses to a 1D row.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung 1D DP: từ @cache dễ đọc tới O(1) không gian',
        en: '1D DP: @cache to O(1) Space',
      },
      code: `from functools import cache

# 1) Top-down memoization (fast to reason about in interviews)
def house_robber_memo(nums: list[int]) -> int:
    @cache
    def dp(i: int) -> int:
        if i >= len(nums):
            return 0
        return max(dp(i + 1), nums[i] + dp(i + 2))
    return dp(0)

# 2) Bottom-up rolling variables (O(1) extra space)
def house_robber_opt(nums: list[int]) -> int:
    prev2, prev1 = 0, 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
    },
    dryRun: {
      input: 'nums = [2, 7, 9, 3, 1]',
      steps: [
        {
          vi: 'Bắt đầu: prev2=0, prev1=0.',
          en: 'Init: prev2=0, prev1=0.',
        },
        {
          vi: 'x=2 → max(0, 0+2)=2 → (0, 2).',
          en: 'x=2 → max(0, 0+2)=2 → (0, 2).',
        },
        {
          vi: 'x=7 → max(2, 0+7)=7 → (2, 7).',
          en: 'x=7 → max(2, 0+7)=7 → (2, 7).',
        },
        {
          vi: 'x=9 → max(7, 2+9)=11 → (7, 11).',
          en: 'x=9 → max(7, 2+9)=11 → (7, 11).',
        },
        {
          vi: 'x=3 → max(11, 7+3)=11 → (11, 11); x=1 → max(11, 11+1)=12.',
          en: 'x=3 → max(11, 7+3)=11 → (11, 11); x=1 → max(11, 11+1)=12.',
        },
      ],
      output: '12',
    },
    pitfalls: [
      {
        vi: 'Cố nhảy thẳng vào bảng bottom-up 2D ngay khi chưa định nghĩa rõ trạng thái đệ quy bằng lời.',
        en: 'Jumping straight to 2D bottom-up loops before stating the recursive state in plain English.',
      },
      {
        vi: 'Truyền `list` hoặc `dict` làm tham số cho hàm `@cache` (báo TypeError vì không hashable).',
        en: 'Passing mutable `list`/`dict` arguments to `@cache` raises `TypeError: unhashable type`.',
      },
      {
        vi: 'Đặt sai base case (vd Coin Change min dùng `0` thay vì `float("inf")` cho trạng thái chưa thể đạt được).',
        en: 'Initializing unreachable min-cost DP states to `0` instead of `float("inf")`.',
      },
      {
        vi: 'Đảo sai thứ tự 2 vòng lặp trong Coin Change II (đếm số cách), vô tình đếm hoán vị trùng lặp `[1, 2]` và `[2, 1]`!',
        en: 'Swapping loop order in Coin Change II accidentally counts permutations (`[1,2]` and `[2,1]`) instead of combinations.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w11-memoization',
        title: {
          vi: 'Vì sao DP = Đệ quy + Ghi nhớ (Overlapping Subproblems)',
          en: 'Why DP = Recursion + Memoization',
        },
        explanation: {
          vi: 'Mọi bài DP đều có hai tính chất cốt lõi: **Cấu trúc con tối ưu (Optimal Substructure)** — đáp án bài lớn ghép được từ đáp án tối ưu của bài nhỏ hơn — và **Bài toán con gối nhau (Overlapping Subproblems)** — cùng một trạng thái bị tính lặp đi lặp lại trong cây đệ quy. Chỉ cần thêm một dictionary ghi nhớ (hoặc `@cache` có sẵn trong `functools` từ Python 3.9+), cây đệ quy hàm mũ O(2ⁿ) lập tức sụp đổ thành đồ thị DAG tuyến tính O(n).',
          en: 'DP applies when a problem exhibits **Optimal Substructure** (optimal parent built from optimal children) and **Overlapping Subproblems** (the recursion tree visits the exact same state repeatedly). Adding a memo dictionary — or Python’s built-in `@cache` from `functools` — collapses an exponential O(2ⁿ) call tree into linear O(n) unique evaluations.',
        },
        bullets: [
          {
            vi: 'Độ phức tạp của Top-Down DP = `(số trạng thái duy nhất) × (chi phí mỗi lần chuyển trạng thái)`.',
            en: 'Top-down DP time complexity = `(number of unique states) × (transition work per state)`.',
          },
          {
            vi: 'Luật hashable của `@cache`: Python lưu kết quả trong `dict`, nên mọi tham số truyền vào hàm `@cache` bắt buộc phải bất biến (dùng `int`, `str`, `tuple` thay cho `list`, `set`, `dict`).',
            en: '`@cache` hashability rule: arguments become dictionary keys, so every parameter must be immutable (`int`, `str`, `tuple` — never `list`/`dict`/`set`).',
          },
          {
            vi: 'Tránh bẫy rò rỉ bộ nhớ / truyền biến mảng: định nghĩa hàm `@cache` lồng bên trong hàm chính và chỉ truyền chỉ số `i`, `j` (để `nums` đóng gói qua closure).',
            en: 'Keep memo keys tiny: nest `@cache def dp(i, j):` inside the outer function so `nums` stays in closure and only indices are hashed.',
          },
        ],
        keyInsight: {
          vi: 'Trong phỏng vấn 35 phút, luôn code Top-Down `@cache` trước để chứng minh logic đúng nhanh nhất; sau đó mới hỏi interviewer có muốn chuyển sang Bottom-Up tối ưu O(1) không gian hay không.',
          en: 'In a 35-minute interview, write readable Top-Down `@cache` first to lock in correctness — then offer Bottom-Up space optimization as the clean upgrade.',
        },
        complexityTable: [
          {
            operation: 'Naive Recursion',
            average: 'O(2ⁿ)',
            worst: 'Space O(n) stack',
            note: {
              vi: 'Tính lặp lại cùng một nhánh con hàng triệu lần (n=40 là TLE).',
              en: 'Recomputes identical subproblems exponentially (TLE around n=40).',
            },
          },
          {
            operation: 'Top-Down (@cache)',
            average: 'O(n)',
            worst: 'Space O(n) cache + stack',
            note: {
              vi: 'Chỉ tính các trạng thái thực sự chạm tới; code sát trực giác nhất.',
              en: 'Computes only reachable states; easiest to derive under pressure.',
            },
          },
          {
            operation: 'Bottom-Up Table',
            average: 'O(n)',
            worst: 'Space O(n) array',
            note: {
              vi: 'Khử chi phí gọi hàm và không lo tràn recursion stack Python.',
              en: 'Eliminates recursion overhead and Python stack-depth limits.',
            },
          },
          {
            operation: 'Rolling Variables',
            average: 'O(n)',
            worst: 'Space O(1)',
            note: {
              vi: 'Khi `dp[i]` chỉ phụ thuộc vào 1–2 ô trước hoặc 1 hàng trước.',
              en: 'Possible when `dp[i]` reads only a constant window of prior states.',
            },
          },
        ],
      },
      {
        id: 'w11-framework-1d',
        title: {
          vi: 'Khung 4 bước giải DP & Tối ưu 1D xuống O(1) không gian',
          en: 'The 4-Step DP Framework & 1D Space Optimization',
        },
        explanation: {
          vi: 'Đừng bao giờ đoán mò công thức DP. Hãy viết rõ ra 4 dòng trước khi gõ code: (1) Câu định nghĩa trạng thái — vd `dp(i)` là số tiền lớn nhất cướp được từ nhà `i` đến cuối; (2) Công thức chuyển — quyết định bỏ qua nhà `i` hay cướp `i` rồi nhảy tới `i+2`; (3) Base case khi vượt mảng `i >= n -> 0`; (4) Chuyển sang Bottom-Up và nhận ra chỉ cần giữ 2 biến `prev2, prev1`.',
          en: 'Never guess DP formulas out of thin air. Write 4 explicit lines first: (1) State sentence — e.g., `dp(i)` = max money from house `i..end`; (2) Transition — skip `i` or take `i` and jump to `i+2`; (3) Base case — `i >= n -> 0`; (4) Convert bottom-up and notice only two rolling variables (`prev2, prev1`) are needed.',
        },
        bullets: [
          {
            vi: 'Bước 1 (State): câu mô tả càng cụ thể càng tốt. Nếu câu nói không chứa đủ thông tin để quyết định bước tiếp theo (vd còn giữ cổ phiếu không?), nghĩa là bạn đang thiếu 1 chiều trạng thái!',
            en: 'Step 1 (State): if your sentence lacks info needed for the next choice (e.g., whether you currently hold stock), you are missing a state dimension.',
          },
          {
            vi: 'Bước 2 (Transition): liệt kê hết các hành động hợp lệ tại trạng thái đó (`rob` vs `skip`, `step 1` vs `step 2`).',
            en: 'Step 2 (Transition): enumerate every valid local choice (`take` vs `skip`, `1 step` vs `2 steps`).',
          },
          {
            vi: 'Bước 4 (Space Opt): với mọi phép gán tuple Python `prev2, prev1 = prev1, max(prev1, prev2 + x)`, vế phải được tính hoàn toàn trước khi ghi đè — cực sạch và không cần biến tạm.',
            en: 'Step 4 (Space Opt): Python tuple unpacking `prev2, prev1 = prev1, max(prev1, prev2 + x)` evaluates the entire RHS before mutating — zero temp variables needed.',
          },
        ],
        keyInsight: {
          vi: 'Nếu bạn không thể phát biểu `dp(i)` bằng một câu tiếng Việt/Anh duy nhất và rõ nghĩa, bạn chưa sẵn sàng viết vòng `for`.',
          en: 'If you cannot define `dp(i)` in a single unambiguous sentence, you are not ready to write a `for` loop yet.',
        },
        codeExample: {
          title: {
            vi: 'Climbing Stairs / House Robber: cả @cache lẫn O(1) Bottom-Up',
            en: 'House Robber: Top-Down @cache & O(1) Bottom-Up',
          },
          complexity: 'O(n) time · O(n) -> O(1) space',
          code: `from functools import cache

# Approach A: Top-Down @cache (Step 1 -> 3)
def rob_top_down(nums: list[int]) -> int:
    @cache
    def dp(i: int) -> int:
        # State: max loot achievable starting from house i
        if i >= len(nums):
            return 0                 # Base case
        # Transition: skip house i OR rob house i and jump to i + 2
        return max(dp(i + 1), nums[i] + dp(i + 2))
    return dp(0)

# Approach B: Bottom-Up O(1) Rolling Variables (Step 4)
def rob_bottom_up(nums: list[int]) -> int:
    prev2, prev1 = 0, 0
    for money in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + money)
    return prev1`,
        },
      },
      {
        id: 'w11-unbounded-knapsack',
        title: {
          vi: 'Unbounded Knapsack & Coin Change: `inf` và thứ tự vòng lặp',
          en: 'Unbounded Knapsack & Coin Change: `inf` & Loop Order',
        },
        explanation: {
          vi: 'Coin Change là bài kiểm tra kinh điển nhất của DP ở vòng fresher. Hai chi tiết phân biệt người hiểu bản chất với người học vẹt là: (1) Khi tìm số xu ÍT NHẤT (Coin Change I), trạng thái không thể tạo ra phải khởi tạo là `float("inf")` (tuyệt đối không để `0`, kẻo `min()` luôn chọn 0!); (2) Khi ĐẾM SỐ CÁCH (Coin Change II), thứ tự 2 vòng lặp quyết định bạn đang đếm **tổ hợp (combinations)** hay **hoán vị (permutations)**.',
          en: 'Coin Change is the defining fresher DP benchmark. Two details separate real understanding from memorization: (1) When minimizing coins (Coin Change I), unreachable amounts MUST start at `float("inf")` — never `0`, or `min()` falsely picks `0`; (2) When counting ways (Coin Change II), loop order decides whether you count **combinations** or **permutations**.',
        },
        bullets: [
          {
            vi: 'Tìm min số xu: `dp = [float("inf")] * (amount + 1); dp[0] = 0`. Nếu cuối cùng `dp[amount] == float("inf")` thì trả `-1`.',
            en: 'Min coins: `dp = [float("inf")] * (amount + 1); dp[0] = 0`. Return `-1` if `dp[amount]` remains `float("inf")`.',
          },
          {
            vi: 'Đếm TỔ HỢP (thứ tự xu không quan trọng, vd `[1, 2]` == `[2, 1]`): đặt vòng lặp `for c in coins:` ở NGOÀI, `for a in range(c, amount + 1):` ở TRONG. Vì mỗi đồng xu chỉ được xét trong 1 giai đoạn cố định.',
            en: 'Count COMBINATIONS (`[1,2]` == `[2,1]`): put `for c in coins:` on the OUTER loop and `for a in range(c, amount + 1):` on the INNER loop so coins are processed in a canonical order.',
          },
          {
            vi: 'Đếm HOÁN VỊ (thứ tự quan trọng, vd Combination Sum IV): đặt vòng lặp `for a in range(1, amount + 1):` ở NGOÀI, `for c in coins:` ở TRONG để mọi xu đều có thể đứng cuối ở mỗi tổng `a`.',
            en: 'Count PERMUTATIONS (`[1,2]` != `[2,1]`, e.g., Combination Sum IV): put `for a in range(1, amount + 1):` on the OUTER loop and `for c in coins:` on the INNER loop.',
          },
        ],
        keyInsight: {
          vi: 'Ghi nhớ cực nhanh: **Xu ở ngoài = Tổ hợp (Coins outer → Combinations)**. **Tổng ở ngoài = Hoán vị (Amount outer → Permutations)**.',
          en: 'Instant recall: **Coins outer → Combinations** (order ignored). **Amount outer → Permutations** (order matters).',
        },
        codeExample: {
          title: {
            vi: 'Coin Change I (ít xu nhất) & Coin Change II (đếm tổ hợp)',
            en: 'Coin Change Min Coins & Combination Count',
          },
          complexity: 'O(len(coins) · amount) time · O(amount) space',
          code: `def coin_change_min(coins: list[int], amount: int) -> int:
    # Unreachable states MUST be inf, NOT 0!
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return -1 if dp[amount] == float('inf') else int(dp[amount])

def coin_change_combinations(coins: list[int], amount: int) -> int:
    # Coins OUTSIDE -> Combinations ([1,2] and [2,1] counted ONCE)
    # Swap the two loops -> Permutations (order matters)
    dp = [0] * (amount + 1)
    dp[0] = 1
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]`,
        },
      },
      {
        id: 'w11-2d-dp',
        title: {
          vi: 'DP 2 chiều trên chuỗi & lưới: LCS, Edit Distance & Unique Paths',
          en: '2D String & Grid DP: LCS, Edit Distance & Unique Paths',
        },
        explanation: {
          vi: 'Khi có hai chuỗi `s1, s2` hoặc một ma trận `R × C`, trạng thái tự nhiên là cặp `(i, j)`. Với bài chuỗi, ta thường tạo bảng kích thước `(m + 1) × (n + 1)` để hàng 0 và cột 0 tự động biểu diễn chuỗi rỗng `""`, loại bỏ hoàn toàn các nhánh `if i == 0` lộn xộn. Mỗi ô `dp[i][j]` chỉ nhìn lại đúng 3 láng giềng đã tính sẵn: trên `(i-1, j)`, trái `(i, j-1)`, và chéo `(i-1, j-1)`.',
          en: 'With two strings `s1, s2` or an `R × C` grid, the natural state is `(i, j)`. Padding string DP tables to `(m + 1) × (n + 1)` lets row 0 and column 0 cleanly represent the empty string `""`, eliminating messy boundary checks. Each cell `dp[i][j]` pulls strictly from three precomputed neighbors: top `(i-1, j)`, left `(i, j-1)`, and diagonal `(i-1, j-1)`.',
        },
        bullets: [
          {
            vi: 'Unique Paths (lưới 2D): chỉ đi xuống hoặc sang phải → `dp[i][j] = dp[i-1][j] + dp[i][j-1]` (trên + trái).',
            en: 'Unique Paths (grid): move only down or right → `dp[i][j] = dp[i-1][j] + dp[i][j-1]` (top + left).',
          },
          {
            vi: 'LCS (Longest Common Subsequence): nếu `text1[i-1] == text2[j-1]` lấy `1 + chéo`; ngược lại lấy `max(trên, trái)`.',
            en: 'LCS: if `text1[i-1] == text2[j-1]`, take `1 + diagonal`; otherwise take `max(top, left)`.',
          },
          {
            vi: 'Edit Distance: cùng bảng `(i, j)` đó! Nếu khớp thì lấy `chéo` (0 thao tác); nếu lệch lấy `1 + min(trên=xóa, trái=chèn, chéo=thay)`.',
            en: 'Edit Distance: same `(i, j)` table! Match copies `diagonal`; mismatch takes `1 + min(top=delete, left=insert, diagonal=replace)`.',
          },
          {
            vi: 'Tối ưu bộ nhớ O(m·n) xuống O(n): vì hàng `i` chỉ đọc hàng `i-1` và ô bên trái cùng hàng, ta luôn nén được bảng 2D thành 1 hàng duy nhất.',
            en: 'Space compression O(m·n) → O(n): since row `i` depends only on row `i-1` and the current row’s left cell, keep just two 1D rows (or one with `prev_diag`).',
          },
        ],
        keyInsight: {
          vi: 'Cả Unique Paths, LCS lẫn Edit Distance đều chỉ là cùng một bức tranh 3 mũi tên (Trên · Trái · Chéo) hội tụ về ô `(i, j)`.',
          en: 'Unique Paths, LCS, and Edit Distance all share the exact same 3-arrow picture (Top · Left · Diagonal) feeding cell `(i, j)`.',
        },
        codeExample: {
          title: {
            vi: 'LCS (bảng 2D có viền rỗng) & Unique Paths tối ưu O(n)',
            en: 'LCS 2D Table & Space-Optimized Unique Paths',
          },
          complexity: 'O(m·n) time · O(min(m, n)) to O(m·n) space',
          code: `def longest_common_subsequence(s1: str, s2: str) -> int:
    m, n = len(s1), len(s2)
    # Pad by +1 so row 0 and col 0 represent empty prefixes
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i - 1] == s2[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]     # diagonal match
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])  # top or left
    return dp[m][n]

def unique_paths(m: int, n: int) -> int:
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]  # row[c] (old top) + row[c-1] (new left)
    return row[-1]`,
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w11-q1',
        quote: {
          vi: 'Phần lớn bài DP trong phỏng vấn rơi vào 5 nhóm rõ ràng: tìm đường Min/Max, đếm số cách riêng biệt, gộp tập con (Knapsack), ra quyết định từng bước, và DP trên chuỗi.',
          en: 'Most dynamic programming questions fit into five repeatable families: Minimum/Maximum Path to Reach a Target, Distinct Ways, Merging Intervals, DP on Strings, and Decision Making.',
        },
        takeaway: {
          vi: 'Đừng cố nhớ 100 lời giải rời rạc — chỉ cần nhận ra bài thuộc nhóm nào trong 5 nhóm trên là tự suy ra được bảng `dp`.',
          en: 'Stop memorizing isolated problems; classify the prompt into one of the five DP families first to derive the recurrence cleanly.',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Dynamic Programming Patterns',
        url: 'https://leetcode.com/discuss/study-guide/458695/Dynamic-Programming-Patterns',
        resourceId: 'dp-patterns-guide',
      },
      {
        id: 'w11-q2',
        quote: {
          vi: '`@functools.cache` tạo ra bộ nhớ đệm không giới hạn cho hàm thuần (nhanh gọn hơn `lru_cache(maxsize=None)`), nhưng yêu cầu mọi tham số truyền vào phải hashable để dùng làm khóa từ điển.',
          en: '`functools.cache` is a simple lightweight unbounded function cache — a thin wrapper around `lru_cache(maxsize=None)` — and requires all positional and keyword arguments to be hashable.',
        },
        takeaway: {
          vi: 'Khi dùng `@cache`, luôn chỉ truyền số nguyên/tuple/chuỗi (`i`, `j`, `rem`) thay vì `list` hoặc `set`.',
          en: 'Keep `@cache` signatures strictly hashable (`int`, `str`, `tuple`), never mutable `list`/`dict` parameters.',
        },
        sourceName: 'Python Docs',
        articleTitle: 'functools — Higher-order functions and operations on callable objects',
        url: 'https://docs.python.org/3/library/functools.html',
        resourceId: 'py-functools',
      },
      {
        id: 'w11-q3',
        quote: {
          vi: 'Đừng lao vào DP ngay: hãy bắt đầu bằng lời giải đệ quy tự nhiên nhất, vẽ cây gọi hàm để chỉ ra bài toán con bị lặp, sau đó mới thêm memoization rồi tối ưu bảng bottom-up.',
          en: 'Start with the brute-force recursive solution, visualize the call tree to expose overlapping subproblems, then layer on memoization and finally bottom-up tabulation if space matters.',
        },
        takeaway: {
          vi: 'Lộ trình Brute Recursion → `@cache` → Bottom-Up giúp bạn luôn ghi điểm tư duy mạch lạc ngay cả khi chưa kịp tối ưu xong O(1) space.',
          en: 'Following Recursion → `@cache` → Bottom-Up earns strong communication marks even if time runs out before space optimization.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Dynamic Programming Study Notes',
        url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/',
        resourceId: 'tih-dp',
      },
    ],
    miniQuiz: [
      {
        id: 'w11-quiz-1',
        question: {
          vi: 'Nếu trong Coin Change II (đếm số cách tạo tổng `amount`) bạn đặt vòng `for a in range(1, amount + 1):` ở NGOÀI và `for c in coins:` ở TRONG với `coins = [1, 2], amount = 3`, hàm trả về mấy thay vì 2?',
          en: 'In Coin Change II with `coins = [1, 2]` and `amount = 3`, if you place `for a in range(1, amount + 1):` on the OUTER loop and `for c in coins:` on the INNER loop, what does it return instead of 2?',
        },
        answer: {
          vi: 'Trả về **3**! Vì nó đếm cả `[1, 1, 1]`, `[1, 2]` VÀ `[2, 1]` như 2 cách khác nhau (hoán vị). Để chỉ đếm tổ hợp (`[1, 1, 1]` và `[1, 2]`), bắt buộc đặt vòng lặp `coins` ở NGOÀI.',
          en: 'It returns **3** because it counts `[1, 1, 1]`, `[1, 2]`, AND `[2, 1]` as distinct permutations. Put the `coins` loop OUTSIDE to count combinations only.',
        },
      },
      {
        id: 'w11-quiz-2',
        question: {
          vi: 'Tại sao đoạn code `@cache def dp(path: list[int], i: int): ...` lại báo lỗi ngay khi chạy trong Python?',
          en: 'Why does `@cache def dp(path: list[int], i: int): ...` crash immediately when called in Python?',
        },
        answer: {
          vi: 'Lỗi `TypeError: unhashable type: "list"`. `@cache` lưu kết quả trong `dict` lấy tuple các tham số làm key, nên mọi tham số đều phải hashable (hãy đổi `path` thành `tuple` hoặc chỉ truyền biến trạng thái gọn như `i`, `remaining`).',
          en: 'It raises `TypeError: unhashable type: "list"`. `@cache` keys a dictionary by the arguments tuple, so every argument must be immutable/hashable (pass indices like `i, remaining` or a `tuple`).',
        },
      },
      {
        id: 'w11-quiz-3',
        question: {
          vi: 'Trong Coin Change I (tìm số xu ít nhất), nếu bạn vô tình khởi tạo `dp = [0] * (amount + 1)` thay vì `float("inf")` thì chuyện gì sẽ xảy ra?',
          en: 'In Coin Change I (minimum number of coins), what happens if you accidentally initialize `dp = [0] * (amount + 1)` instead of `float("inf")`?',
        },
        answer: {
          vi: 'Vì `0` luôn nhỏ hơn `dp[a - c] + 1` (số dương), hàm `min(dp[a], dp[a - c] + 1)` sẽ mãi mãi giữ `dp[a] = 0` và luôn trả về 0 cho mọi `amount`!',
          en: 'Because `0` is always smaller than any positive coin count `dp[a - c] + 1`, `min(dp[a], dp[a - c] + 1)` never updates and wrongly returns `0` for every amount.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w11-climbing-stairs',
      day: 0,
      title: 'Climbing Stairs',
      difficulty: 'Easy',
      pattern: '1D Fibonacci DP',
      leetcodeNum: 70,
      leetcodeUrl: 'https://leetcode.com/problems/climbing-stairs/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['tuple swap'],
      hint: {
        vi: 'Số cách tới bậc i = ways(i-1) + ways(i-2). Cuộn 2 biến tiến lên để đạt bộ nhớ O(1).',
        en: 'Ways to reach step i = ways(i-1) + ways(i-2). Roll two variables forward in O(1) space.',
      },
      pythonTemplate: `def climbStairs(n: int) -> int:
    one, two = 1, 1
    for _ in range(n - 1):
        one, two = one + two, one
    return one`,
      edgeCases: [
        {
          vi: 'n == 1 -> 1',
          en: 'n == 1 -> 1',
        },
        {
          vi: 'n == 2 -> 2',
          en: 'n == 2 -> 2',
        },
        {
          vi: 'Liên hệ thẳng công thức truy hồi với dãy Fibonacci',
          en: 'Connect recurrence directly to Fibonacci',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w11-house-robber',
      day: 1,
      title: 'House Robber',
      difficulty: 'Medium',
      pattern: 'Take / Skip 1D DP',
      leetcodeNum: 198,
      leetcodeUrl: 'https://leetcode.com/problems/house-robber/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['max'],
      hint: {
        vi: 'Ở nhà n, chọn trộm (`rob1 + n`) hoặc bỏ qua (`rob2`). Chỉ cần giữ lại 2 trạng thái tối ưu liền trước.',
        en: 'At house n, either rob it (`rob1 + n`) or skip it (`rob2`). Track only the previous two best states.',
      },
      pythonTemplate: `def rob(nums: list[int]) -> int:
    rob1 = rob2 = 0
    for n in nums:
        best = max(rob1 + n, rob2)
        rob1, rob2 = rob2, best
    return rob2`,
      edgeCases: [
        {
          vi: '1 ngôi nhà',
          en: 'Single house',
        },
        {
          vi: '2 ngôi nhà',
          en: 'Two houses',
        },
        {
          vi: 'Trường hợp bỏ 2 nhà liên tiếp vd [2, 1, 1, 2] -> 4',
          en: 'Skipping two consecutive houses e.g. [2, 1, 1, 2] -> 4',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w11-house-robber-ii',
      day: 2,
      title: 'House Robber II',
      difficulty: 'Medium',
      pattern: 'Circular Split into Two 1D DPs',
      leetcodeNum: 213,
      leetcodeUrl: 'https://leetcode.com/problems/house-robber-ii/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['slicing', 'max'],
      hint: {
        vi: 'Nhà đầu và nhà cuối không thể cùng trộm. Lấy `max(nums[0], helper(nums[:-1]), helper(nums[1:]))`.',
        en: 'First and last house cannot both be robbed. Take `max(nums[0], helper(nums[:-1]), helper(nums[1:]))`.',
      },
      pythonTemplate: `def rob(nums: list[int]) -> int:
    def helper(arr: list[int]) -> int:
        r1 = r2 = 0
        for n in arr:
            r1, r2 = r2, max(r1 + n, r2)
        return r2
    return max(nums[0], helper(nums[:-1]), helper(nums[1:]))`,
      edgeCases: [
        {
          vi: '1 nhà [5] -> 5 (lý do phải có nums[0])',
          en: 'Single house [5] -> 5 (why nums[0] is included)',
        },
        {
          vi: '2 nhà',
          en: 'Two houses',
        },
        {
          vi: 'Liên kết vòng đầu-cuối',
          en: 'Circular wrap-around',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w11-longest-palindromic-substring',
      day: 3,
      title: 'Longest Palindromic Substring',
      difficulty: 'Medium',
      pattern: 'Expand Around Center',
      leetcodeNum: 5,
      leetcodeUrl: 'https://leetcode.com/problems/longest-palindromic-substring/',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['slicing'],
      hint: {
        vi: 'Mọi palindrome đều nở rộng quanh 1 tâm lẻ `(i, i)` hoặc tâm chẵn `(i, i+1)`.',
        en: 'Every palindrome expands around either a single char `(i, i)` (odd) or a pair `(i, i+1)` (even).',
      },
      pythonTemplate: `def longestPalindrome(s: str) -> str:
    best_l = best_r = 0

    def expand(l: int, r: int):
        nonlocal best_l, best_r
        while l >= 0 and r < len(s) and s[l] == s[r]:
            if (r - l) > (best_r - best_l):
                best_l, best_r = l, r
            l -= 1
            r += 1

    for i in range(len(s)):
        expand(i, i)
        expand(i, i + 1)
    return s[best_l : best_r + 1]`,
      edgeCases: [
        {
          vi: 'Palindrome độ dài chẵn "cbbd"',
          en: 'Even-length palindrome "cbbd"',
        },
        {
          vi: 'Chuỗi 1 ký tự',
          en: 'Single char string',
        },
        {
          vi: 'Toàn ký tự giống nhau',
          en: 'All identical chars',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w11-coin-change',
      day: 4,
      title: 'Coin Change',
      difficulty: 'Medium',
      pattern: 'Unbounded Knapsack Bottom-Up',
      leetcodeNum: 322,
      leetcodeUrl: 'https://leetcode.com/problems/coin-change/',
      timeComplexity: 'O(amount · coins)',
      spaceComplexity: 'O(amount)',
      pythonToolkit: ['list DP table'],
      hint: {
        vi: 'Greedy SAI (vd coins [1,3,4], amount 6). Dựng `dp[a] = min(1 + dp[a - c])`, khởi tạo `amount + 1`.',
        en: 'Greedy FAILS (e.g. coins [1,3,4], amount 6). Build `dp[a] = min(1 + dp[a - c])` initialized to `amount + 1`.',
      },
      pythonTemplate: `def coinChange(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if a - c >= 0:
                dp[a] = min(dp[a], 1 + dp[a - c])
    return dp[amount] if dp[amount] <= amount else -1`,
      edgeCases: [
        {
          vi: 'amount == 0 -> 0',
          en: 'amount == 0 -> 0',
        },
        {
          vi: 'Không ghép được -> -1',
          en: 'Impossible amount -> -1',
        },
        {
          vi: 'Coins [1, 3, 4], amount 6 -> 2 (không phải 3)',
          en: 'Coins [1, 3, 4], amount 6 -> 2 (not 3)',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w11-word-break',
      day: 5,
      title: 'Word Break',
      difficulty: 'Medium',
      pattern: '1D Prefix / Suffix DP',
      leetcodeNum: 139,
      leetcodeUrl: 'https://leetcode.com/problems/word-break/',
      timeComplexity: 'O(n · m · k)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['set', 'slicing'],
      hint: {
        vi: 'Định nghĩa `dp[i]` = chuỗi con `s[i:]` có tách được không. Đặt `dp[len(s)] = True` rồi duyệt lùi kiểm tra từ điển.',
        en: 'Define `dp[i]` = whether `s[i:]` can be segmented. Seed `dp[len(s)] = True` and walk backward checking dictionary words.',
      },
      pythonTemplate: `def wordBreak(s: str, wordDict: list[str]) -> bool:
    dp = [False] * (len(s) + 1)
    dp[len(s)] = True
    for i in range(len(s) - 1, -1, -1):
        for w in wordDict:
            if i + len(w) <= len(s) and s[i : i + len(w)] == w:
                if dp[i + len(w)]:
                    dp[i] = True
                    break
    return dp[0]`,
      edgeCases: [
        {
          vi: 'Một từ được dùng lại nhiều lần',
          en: 'Reusing the same word multiple times',
        },
        {
          vi: 'Các tiền tố chồng nhau ("apple", "app")',
          en: 'Overlapping prefixes ("apple", "app")',
        },
        {
          vi: 'Phần đuôi không tách được',
          en: 'Unsolvable tail',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w11-lis',
      day: 5,
      title: 'Longest Increasing Subsequence',
      difficulty: 'Medium',
      pattern: 'Patience Sorting (bisect_left)',
      leetcodeNum: 300,
      leetcodeUrl: 'https://leetcode.com/problems/longest-increasing-subsequence/',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['bisect.bisect_left'],
      hint: {
        vi: 'Nắm vững DP O(n²) trước, sau đó ghi điểm bằng mảng `tails` + `bisect_left` (tăng nghiêm ngặt) O(n log n).',
        en: 'Know the O(n²) DP first, then impress with `tails` + `bisect_left` (strictly increasing) in O(n log n).',
      },
      pythonTemplate: `from bisect import bisect_left

def lengthOfLIS(nums: list[int]) -> int:
    tails = []
    for n in nums:
        idx = bisect_left(tails, n)
        if idx == len(tails):
            tails.append(n)
        else:
            tails[idx] = n
    return len(tails)`,
      edgeCases: [
        {
          vi: 'Tăng nghiêm ngặt (dùng bisect_left, không dùng bisect_right)',
          en: 'Strictly increasing (use bisect_left, not bisect_right)',
        },
        {
          vi: 'Tất cả phần tử bằng nhau -> 1',
          en: 'All identical values -> 1',
        },
        {
          vi: 'Mảng giảm dần -> 1',
          en: 'Decreasing array -> 1',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w11-unique-paths',
      day: 6,
      title: 'Unique Paths',
      difficulty: 'Medium',
      pattern: '2D Grid Path DP (1D Space)',
      leetcodeNum: 62,
      leetcodeUrl: 'https://leetcode.com/problems/unique-paths/',
      timeComplexity: 'O(m · n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['list DP row'],
      hint: {
        vi: 'Mỗi ô bằng `phải + dưới`. Nén bảng 2D xuống chỉ còn 1 dòng duy nhất cập nhật từ phải sang trái.',
        en: 'Every cell equals `right + down`. Compress the 2D table down to a single row updated right-to-left.',
      },
      pythonTemplate: `def uniquePaths(m: int, n: int) -> int:
    row = [1] * n
    for _ in range(m - 1):
        new_row = [1] * n
        for c in range(n - 2, -1, -1):
            new_row[c] = new_row[c + 1] + row[c]
        row = new_row
    return row[0]`,
      edgeCases: [
        {
          vi: 'Lưới 1×1 -> 1',
          en: '1×1 grid -> 1',
        },
        {
          vi: 'Lưới 1×n hoặc m×1 -> 1',
          en: '1×n or m×1 grid -> 1',
        },
        {
          vi: 'Có thể nhắc thêm tổ hợp C(m+n-2, m-1) làm điểm cộng',
          en: 'Mention combinatorics C(m+n-2, m-1) as bonus',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w11-lcs',
      day: 6,
      title: 'Longest Common Subsequence',
      difficulty: 'Medium',
      pattern: '2D String Alignment DP',
      leetcodeNum: 1143,
      leetcodeUrl: 'https://leetcode.com/problems/longest-common-subsequence/',
      timeComplexity: 'O(m · n)',
      spaceComplexity: 'O(m · n)',
      pythonToolkit: ['2D list'],
      hint: {
        vi: 'Nếu `text1[i] == text2[j]`, lấy `1 + dp[i+1][j+1]`; ngược lại lấy `max(dp[i+1][j], dp[i][j+1])`.',
        en: 'If `text1[i] == text2[j]`, take `1 + dp[i+1][j+1]`; otherwise take `max(dp[i+1][j], dp[i][j+1])`.',
      },
      pythonTemplate: `def longestCommonSubsequence(text1: str, text2: str) -> int:
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            if text1[i] == text2[j]:
                dp[i][j] = 1 + dp[i + 1][j + 1]
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j + 1])
    return dp[0][0]`,
      edgeCases: [
        {
          vi: 'Không chung ký tự nào -> 0',
          en: 'No common characters -> 0',
        },
        {
          vi: 'Hai chuỗi giống hệt nhau -> len',
          en: 'Identical strings -> len',
        },
        {
          vi: 'Không bao giờ khởi tạo mảng 2D bằng [[0]*n]*m',
          en: 'Never initialize 2D DP with [[0]*n]*m',
        },
      ],
    },
  ],
});
