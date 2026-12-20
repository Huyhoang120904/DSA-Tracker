import { defineWeek, type DsaLesson } from '@/content/schema';

export const week09 = defineWeek<DsaLesson>({
  week: 9,
  phase: 3,
  title: {
    vi: 'Backtracking & Greedy',
    en: 'Backtracking & Greedy',
  },
  subtitle: {
    vi: 'Dựng cây đệ quy mạch lạc và nhận diện lựa chọn tham lam cục bộ an toàn.',
    en: 'Build recursion trees cleanly and spot safe local greedy invariants.',
  },
  shortLabel: {
    vi: 'Backtracking & Greedy',
    en: 'Backtracking & Greedy',
  },
  topicKey: 'Backtracking & Greedy',
  focusPatterns: [
    'Choose-Explore-Unchoose',
    'Grid DFS Backtracking',
    "Kadane's Running Best",
    'Greedy Reachability',
  ],
  prerequisites: [6],
  mindmap: { cx: 230, y: 566 },
  resourceIds: ['backtracking-guide', 'recursion-tree-viz', 'python-tutor', 'design-gurus-14', 'vnoi-wiki'],
  capsule: {
    title: {
      vi: 'Bộ nhớ ảo & Cơ chế Cache CPU / App',
      en: 'Virtual Memory & CPU/App Caching',
    },
    category: 'OS',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Bộ nhớ ảo cấp cho mỗi process một không gian địa chỉ liên tục ánh xạ qua page table & TLB.',
        en: 'Virtual memory gives each process a contiguous address space mapped via page tables & TLB.',
      },
      {
        vi: 'Phân biệt page fault vs segmentation fault; hiện tượng thrashing khi thiếu RAM.',
        en: 'Page fault vs segmentation fault; thrashing when working set exceeds RAM.',
      },
      {
        vi: 'Tính cục bộ thời gian & không gian — vì sao duyệt mảng liên tục nhanh hơn nhảy con trỏ linked list.',
        en: 'Temporal & spatial locality — why sequential array iteration beats linked list chasing.',
      },
      {
        vi: 'Chính sách đẩy cache LRU liên hệ trực tiếp bài LRU Cache Tuần 5.',
        en: 'LRU eviction policy ties directly back to your Week 5 LRU Cache problem.',
      },
    ],
    interviewPrompt: {
      vi: 'Vì sao duyệt một mảng nhanh hơn nhiều so với linked list dù cả hai đều là O(n)?',
      en: 'Why is iterating over an array much faster than a linked list even though both are O(n)?',
    },
    resourceIds: ['ostep', 'big-o-cheatsheet'],
  },
  theory: {
    readMinutes: 17,
    diagramKey: 8,
    mentalModel: {
      vi: 'Backtracking là DFS duyệt cây quyết định có quay lui theo nhịp bất biến 3 bước: **Chọn (`append`) → Khám phá (`dfs`) → Hoàn tác (`pop`)**. Nếu một nhánh không thể sinh ra nghiệm hợp lệ, ta cắt tỉa (prune) ngay lập tức. Greedy là trường hợp cực kỳ may mắn khi ta **chứng minh được** một lựa chọn cục bộ tốt nhất hiện tại không bao giờ làm mất đi nghiệm tối ưu toàn cục — nên không cần quay lui nữa!',
      en: 'Backtracking is DFS over an implicit decision tree using the invariant **Choose → Explore → Unchoose**, pruning dead branches early. Greedy is the fortunate special case where a single locally best choice **provably** preserves the global optimum, eliminating backtracking completely.',
    },
    analogy: {
      vi: 'Backtracking giống đi trong mê cung cầm cuộn chỉ: rẽ thử một ngã, nếu cụt thì cuộn chỉ quay lại đúng ngã tư trước rồi thử ngã khác. Greedy giống leo núi trong sương mù: bạn luôn chọn bước lên dốc cao nhất ngay trước mặt và cam kết không quay đầu.',
      en: 'Backtracking is exploring a maze with a spool of string and rewinding at every dead end. Greedy is committing to the locally steepest step without ever looking back.',
    },
    diagramCaption: {
      vi: 'Mỗi tầng là 1 quyết định (Chọn / Bỏ qua hoặc chọn phần tử tiếp theo); nhánh vi phạm bị cắt tỉa (Prune), và `pop()` trả lại trạng thái chung sau mỗi lần quay lui.',
      en: 'Each depth makes one decision; invalid branches prune early, and `pop()` restores shared mutable state on return.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Liệt kê TẤT CẢ tập con, tổ hợp, hoán vị hoặc phân hoạch (`n <= 20`)',
          en: 'Enumerate ALL subsets, combinations, permutations, or partitions (`n <= 20`)',
        },
        pattern: 'Choose-Explore-Unchoose',
        complexity: 'O(2^n) or O(n!)',
        why: {
          vi: 'Cần thử đủ không gian lựa chọn và copy path khi lưu kết quả.',
          en: 'Explores the full decision tree with rollback via `path.pop()`.',
        },
      },
      {
        signal: {
          vi: 'Input có phần tử trùng nhưng output không được chứa tổ hợp trùng',
          en: 'Duplicate elements in input, unique combinations in output',
        },
        pattern: 'Sort + Same-Level Skip',
        complexity: 'O(2^n · n)',
        why: {
          vi: 'Sort trước rồi bỏ qua `if i > start and nums[i] == nums[i-1]: continue`.',
          en: 'Skip duplicate siblings at the same recursion depth after sorting.',
        },
      },
      {
        signal: {
          vi: 'Tổng mảng con lớn nhất trong một lượt quét',
          en: 'Maximum subarray sum in one pass',
        },
        pattern: "Kadane's Greedy",
        complexity: 'O(n) / O(1)',
        why: {
          vi: 'Tổng tiền tố âm chỉ kéo lùi phần tử tiếp theo → cắt bỏ và bắt đầu lại.',
          en: 'A negative prefix strictly hurts any future extension.',
        },
      },
      {
        signal: {
          vi: 'Có thể nhảy tới cuối mảng / chọn điểm xuất phát vòng tròn Gas Station',
          en: 'Reach end of array / circular Gas Station',
        },
        pattern: 'Greedy Reachability',
        complexity: 'O(n) / O(1)',
        why: {
          vi: 'Chỉ cần duy trì biên xa nhất có thể chạm tới.',
          en: 'Track the single farthest reachable index in one scan.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Backtracking Choose-Explore-Unchoose (Subsets)',
        en: 'Choose-Explore-Unchoose Template (Subsets)',
      },
      code: `def subsets(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int) -> None:
        res.append(path.copy())          # MUST copy!
        for i in range(start, len(nums)):
            path.append(nums[i])         # 1. Choose
            backtrack(i + 1)             # 2. Explore
            path.pop()                   # 3. Unchoose

    backtrack(0)
    return res`,
    },
    dryRun: {
      input: 'nums = [1, 2]',
      steps: [
        {
          vi: 'start=0: lưu []. Chọn 1 → path=[1].',
          en: 'start=0: save []. Choose 1 → path=[1].',
        },
        {
          vi: 'start=1: lưu [1]. Chọn 2 → path=[1, 2].',
          en: 'start=1: save [1]. Choose 2 → path=[1, 2].',
        },
        {
          vi: 'start=2: lưu [1, 2]. Quay lui: pop 2 → pop 1.',
          en: 'start=2: save [1, 2]. Backtrack: pop 2 → pop 1.',
        },
        {
          vi: 'Quay lại start=0, i=1: chọn 2 → lưu [2] → pop 2.',
          en: 'Back at start=0, i=1: choose 2 → save [2] → pop 2.',
        },
      ],
      output: '[[], [1], [1, 2], [2]]',
    },
    pitfalls: [
      {
        vi: 'Viết `res.append(path)` thay vì `res.append(path.copy())`: mọi phần tử trong `res` cùng trỏ về một list bị `pop()` sạch, kết quả cuối cùng toàn `[[], [], [], []]`!',
        en: 'Appending `path` instead of `path.copy()` leaves every result pointing to the same emptied list.',
      },
      {
        vi: 'Nhầm `if i > 0` thay vì `if i > start` khi lọc trùng ở Subsets II / Combination Sum II → vô tình chặn luôn việc dùng hai số giống nhau ở hai tầng khác nhau (như `[1, 1]`).',
        en: 'Writing `i > 0` instead of `i > start` mistakenly blocks reusing a duplicate at a deeper level (like `[1, 1]`).',
      },
      {
        vi: 'Áp dụng Greedy theo cảm tính mà chưa kiểm tra phản ví dụ — ví dụ Coin Change với mệnh giá `[1, 3, 4]` và `amount = 6` (Greedy chọn `4+1+1 = 3` xu, tối ưu thực là `3+3 = 2` xu → phải dùng DP!).',
        en: 'Assuming Greedy works without checking a counterexample (e.g., Coin Change `[1, 3, 4]` for `6`: Greedy takes `4+1+1`, DP finds `3+3`).',
      },
      {
        vi: 'Quên điều kiện cắt tỉa khi `remain < 0` hoặc `curr_sum > target` khiến chương trình TLE trên test lớn.',
        en: 'Forgetting early pruning when `remain < 0` blows up the search tree and causes TLE.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w8-backtracking-anatomy',
        title: {
          vi: 'Giải phẫu Backtracking: Cây quyết định & vì sao bắt buộc `path.copy()`',
          en: 'Anatomy of Backtracking: Decision Trees & Mandatory `path.copy()`',
        },
        explanation: {
          vi: 'Backtracking không có gì bí ẩn: hãy vẽ ra giấy **cây quyết định**, mỗi nút là một trạng thái `path` đang xây dựng dở, mỗi cạnh là một lựa chọn mới. Thay vì cấp phát một list mới mỗi lần gọi hàm (tốn RAM và chậm), ta dùng **chung một mảng `path` duy nhất**, đi xuống thì `append`, đi lên thì `pop`. Đó chính là lý do tại thời điểm lưu đáp án ta BẮT BUỘC phải chụp bản sao `path.copy()` (hoặc `path[:]`).',
          en: 'Backtracking is simply DFS over a conceptual **decision tree**: each node is a partial `path`, and each edge is one choice. Instead of allocating fresh lists at every recursive call, you mutate ONE shared `path` — `append` going down, `pop` coming back up. That exact sharing is why snapshotting `path.copy()` (or `path[:]`) when saving a solution is mandatory.',
        },
        bullets: [
          {
            vi: 'Phân biệt nhanh 3 dạng kinh điển: **Subsets** (`res.append` ở mọi node, truyền `i + 1`), **Combination Sum** (chỉ `res.append` khi `remain == 0`, truyền `i` nếu được lặp phần tử hoặc `i + 1` nếu không), **Permutations** (chọn từ `0..n-1`, theo dõi mảng `used[i]`).',
            en: 'Three classic shapes: **Subsets** (record at every node, pass `i + 1`), **Combination Sum** (record when `remain == 0`, pass `i` if reuse allowed else `i + 1`), **Permutations** (loop `0..n-1` with a `used` boolean array).',
          },
          {
            vi: 'Cách ước lượng độ phức tạp Backtracking để trả lời phỏng vấn: `(số lá / số node trong cây) × (chi phí sao chép mỗi đáp án)`. Ví dụ Subsets có `2^n` tập con, copy trung bình dài `n/2` → **O(n · 2^n)**; Permutations có `n!` hoán vị, copy dài `n` → **O(n · n!)**.',
            en: 'How to quote Backtracking complexity accurately: `(total solutions / tree nodes) × (cost to copy each solution)`. Subsets → **O(n · 2^n)**; Permutations → **O(n · n!)**.',
          },
          {
            vi: 'Dấu hiệu nhận biết ngay: đề có câu "Return all possible..." / "Generate all valid..." VÀ giới hạn `n <= 20` (mũ) hoặc `n <= 10` (giai thừa).',
            en: 'Instant trigger: prompts asking to "Return all possible..." with tiny constraints like `n <= 20` (exponential) or `n <= 10` (factorial).',
          },
        ],
        keyInsight: {
          vi: 'Chi phí `path.copy()` không miễn phí! Nói `O(n · 2^n)` cho Subsets và `O(n · n!)` cho Permutations (thay vì quên thừa số `n`) luôn tạo ấn tượng cực mạnh về độ chính xác.',
          en: '`path.copy()` is not free — quoting `O(n · 2^n)` for Subsets and `O(n · n!)` for Permutations shows real asymptotic precision.',
        },
        codeExample: {
          title: {
            vi: 'Combination Sum (cho phép lặp phần tử) & Early Pruning',
            en: 'Combination Sum (Reuse Allowed) with Early Pruning',
          },
          code: `def combination_sum(candidates: list[int], target: int) -> list[list[int]]:
    candidates.sort()                    # enables break pruning!
    res: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int, remain: int) -> None:
        if remain == 0:
            res.append(path.copy())
            return
        for i in range(start, len(candidates)):
            val = candidates[i]
            if val > remain:
                break                    # sorted: all later values also exceed remain
            path.append(val)
            backtrack(i, remain - val)   # pass i (not i+1) to allow reuse
            path.pop()

    backtrack(0, target)
    return res`,
          complexity: 'Time: O(N^(T/M + 1)) worst · Space: O(T/M) recursion depth',
        },
      },
      {
        id: 'w8-pruning-dedupe',
        title: {
          vi: 'Cắt tỉa nhánh (Pruning) & Khử trùng lặp (Subsets II / Permutations)',
          en: 'Pruning & Duplicate Elimination (Subsets II / Permutations)',
        },
        explanation: {
          vi: 'Khi mảng đầu vào chứa phần tử trùng nhau (như `[1, 2, 2]`), cây quyết định sẽ tạo ra hai nhánh y hệt nhau nếu không cẩn thận. Bí quyết "cực sạch" luôn gồm đúng 2 bước: **(1) `nums.sort()` trước khi đệ quy** để các số giống nhau đứng sát cạnh nhau, và **(2) chỉ bỏ qua phần tử trùng ở CÙNG MỘT TẦNG đệ quy** bằng câu lệnh thần thánh `if i > start and nums[i] == nums[i - 1]: continue`.',
          en: 'Duplicate inputs (like `[1, 2, 2]`) spawn identical subtrees unless you prune them systematically. The textbook fix takes two steps: **(1) sort `nums` first** so duplicates sit adjacent, and **(2) skip duplicate siblings ONLY at the same tree level** via `if i > start and nums[i] == nums[i - 1]: continue`.',
        },
        bullets: [
          {
            vi: 'Vì sao phải là `i > start` chứ không phải `i > 0`? Khi `i == start`, bạn đang chọn con số `2` ĐẦU TIÊN ở tầng sâu hơn → `[1, 2, 2]` (được phép!). Khi `i > start` và `nums[i] == nums[i-1]`, bạn đang thử lại con số `2` thứ hai ở CÙNG tầng → trùng hệt nhánh trước đó vừa khám phá!',
            en: 'Why `i > start` and not `i > 0`? At `i == start`, you are extending vertically into a deeper level (`[1, 2, 2]` — valid!). At `i > start` with `nums[i] == nums[i-1]`, you are picking the same value horizontally as a sibling — guaranteed duplicate subtree!',
          },
          {
            vi: 'Với **Permutations** (không trùng), ta không truyền `start` vì mọi phần tử đều có thể đứng trước; thay vào đó dùng mảng boolean `used = [False] * len(nums)`.',
            en: 'For **Permutations**, order matters so you loop from `0` every time and guard chosen indices with `used = [False] * len(nums)`.',
          },
          {
            vi: 'Với **Permutations II** (có trùng), điều kiện bỏ qua là `if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]: continue` — ép buộc các phần tử giống nhau chỉ được dùng theo đúng thứ tự từ trái sang phải.',
            en: 'For **Permutations II** (duplicates allowed), skip with `if i > 0 and nums[i] == nums[i-1] and not used[i-1]: continue` to enforce one canonical order among equal elements.',
          },
        ],
        keyInsight: {
          vi: 'Loại trùng bằng `set(tuple(...))` vẫn chạy qua hết mọi nhánh thừa và tốn thêm bộ nhớ; loại trùng bằng `sort + i > start` cắt tỉa ngay từ gốc nhánh và giảm thời gian thực tế cực mạnh.',
          en: 'Deduplicating afterward with a `set` still wastes time exploring duplicate subtrees; `sort + i > start` prunes them before recursing.',
        },
        codeExample: {
          title: {
            vi: 'Subsets II (Duplicate Skip) & Permutations (used array)',
            en: 'Subsets II & Permutations Templates',
          },
          code: `def subsets_with_dup(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int) -> None:
        res.append(path.copy())
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue                 # skip duplicate sibling on same level
            path.append(nums[i])
            backtrack(i + 1)
            path.pop()

    backtrack(0)
    return res

def permute(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(nums)

    def backtrack() -> None:
        if len(path) == len(nums):
            res.append(path.copy())
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            backtrack()
            path.pop()
            used[i] = False

    backtrack()
    return res`,
          complexity: 'Subsets II: O(n · 2^n) · Permute: O(n · n!)',
        },
      },
      {
        id: 'w8-greedy-exchange',
        title: {
          vi: 'Trực giác Greedy & Lập luận đổi chỗ (Exchange Argument)',
          en: 'Greedy Intuition & The Exchange Argument',
        },
        explanation: {
          vi: 'Một thuật toán Greedy chỉ đáng tin khi bạn tự chứng minh được nó đúng — kỹ thuật trực quan nhất là **Exchange Argument (Lập luận đổi chỗ)**: giả sử có một nghiệm tối ưu `OPT` nào đó khác với lựa chọn tham lam `G`; nếu ta có thể tráo phần tử của `OPT` bằng lựa chọn của `G` mà kết quả không hề tệ đi, thì lựa chọn tham lam chắc chắn an toàn! Hai kinh điển interview: **Kadane** (cắt ngay tổng tiền tố âm) và **Jump Game** (chỉ giữ biên xa nhất có thể nhảy tới).',
          en: 'Greedy only works when provably safe. The cleanest interview proof is the **Exchange Argument**: take any optimal solution `OPT` that disagrees with greedy choice `G`; if swapping `G` into `OPT` never makes the solution worse, then committing to `G` keeps optimality reachable. Two interview classics: **Kadane’s algorithm** (discard negative prefixes) and **Jump Game** (track maximum reachable index).',
        },
        bullets: [
          {
            vi: 'Kadane (`Maximum Subarray`): tại `x`, nếu `curr_sum < 0` thì cộng thêm chỉ làm `x` tệ hơn (`curr_sum + x < x`). Bỏ hẳn quá khứ, đặt `curr_sum = max(x, curr_sum + x)`.',
            en: 'Kadane (`Maximum Subarray`): if `curr_sum < 0`, dragging it forward strictly hurts `x` (`curr_sum + x < x`). Reset cleanly via `curr_sum = max(x, curr_sum + x)`.',
          },
          {
            vi: 'Jump Game (`can_jump`): duy trì biến `farthest` là chỉ số xa nhất chạm tới được. Nếu bước sang `i` mà `i > farthest`, có một "vực thẳm" không thể nhảy qua → trả `False` ngay!',
            en: 'Jump Game (`can_jump`): track `farthest` reachable index. The moment `i > farthest`, you hit an unreachable gap → return `False`.',
          },
          {
            vi: 'Luôn kiểm tra 1 phản ví dụ nhỏ trước khi tin Greedy! (vd Coin Change `[1,3,4], target=6`, hoặc 0/1 Knapsack).',
            en: 'Always test one small counterexample before committing to Greedy (e.g., Coin Change `[1, 3, 4], target = 6` or 0/1 Knapsack).',
          },
        ],
        keyInsight: {
          vi: 'Greedy nhanh như chớp (O(n) / O(1) hoặc O(n log n)), nhưng nguy hiểm nhất khi bạn quên thử phản ví dụ — chỉ cần 1 phản ví dụ là bắt buộc chuyển sang DP hoặc Backtracking.',
          en: 'Greedy is blazingly fast (often O(n) / O(1)), yet risky without a sanity check — a single counterexample tells you to switch to DP.',
        },
        codeExample: {
          title: {
            vi: "Kadane's Algorithm & Jump Game Reachability",
            en: "Kadane's Algorithm & Jump Game",
          },
          code: `def max_subarray(nums: list[int]) -> int:
    curr_sum = nums[0]
    best = nums[0]
    for x in nums[1:]:
        curr_sum = max(x, curr_sum + x)   # drop negative prefix
        best = max(best, curr_sum)
    return best

def can_jump(nums: list[int]) -> bool:
    farthest = 0
    for i, jump in enumerate(nums):
        if i > farthest:
            return False                  # unreachable gap
        farthest = max(farthest, i + jump)
        if farthest >= len(nums) - 1:
            return True
    return True`,
          complexity: 'Time: O(n) · Space: O(1)',
        },
      },
      {
        id: 'w8-comparison-table',
        title: {
          vi: 'Phân biệt dứt điểm: Backtracking vs Greedy vs Dynamic Programming',
          en: 'Decision Guide: Backtracking vs Greedy vs Dynamic Programming',
        },
        explanation: {
          vi: 'Trong phòng phỏng vấn, nhiều ứng viên lúng túng không biết đề trước mặt nên dùng Backtracking, Greedy hay Quy hoạch động (DP). Ba kỹ thuật này giải quyết 3 kiểu cấu trúc bài toán hoàn toàn khác nhau — bảng dưới đây giúp bạn chốt đúng công cụ trong 15 giây đầu tiên sau khi đọc đề.',
          en: 'Choosing between Backtracking, Greedy, and DP is one of the highest-leverage interview skills. They target fundamentally different problem structures — use the matrix below to pick the right tool in your first 15 seconds.',
        },
        bullets: [
          {
            vi: 'Đề bắt **liệt kê TẤT CẢ** nghiệm hợp lệ → gần như 100% là **Backtracking** (vì DP chỉ tối ưu đếm/min/max chứ không tự giảm kích thước output mũ).',
            en: 'Asked to **enumerate ALL valid solutions** → almost always **Backtracking** (output size itself is exponential).',
          },
          {
            vi: 'Đề chỉ hỏi **1 con số tối ưu / đếm số cách / có thể hay không** và các bài toán con bị trùng lặp nhau → **DP** (Tuần 12).',
            en: 'Asked for **one optimal value / count of ways / boolean feasibility** with overlapping subproblems → **DP** (Week 12).',
          },
          {
            vi: 'Đề hỏi **1 đáp án tối ưu** và có thể chứng minh lựa chọn cục bộ tốt nhất không bao giờ hối hận → **Greedy**.',
            en: 'Asked for **one optimal value** and a local best choice is provably irrevocable → **Greedy**.',
          },
        ],
        keyInsight: {
          vi: 'Mẹo thực chiến: nếu bạn vẽ cây đệ quy Backtracking và thấy hai nhánh khác nhau gọi cùng một trạng thái `dfs(i, remain)` lặp đi lặp lại → gắn thêm `@cache` là bạn đã bước chân vào DP!',
          en: 'Practical shortcut: draw the Backtracking recursion tree — if distinct branches call the exact same state `dfs(i, remain)`, adding `@cache` converts it into DP!',
        },
        complexityTable: [
          {
            operation: 'Backtracking',
            average: 'O(2^n) / O(n!)',
            worst: 'O(n · 2^n) / O(n · n!)',
            note: {
              vi: 'Dùng khi phải trả về TẤT CẢ cấu hình; thường `n <= 20`.',
              en: 'Enumerate ALL valid configurations; typical constraint `n <= 20`.',
            },
          },
          {
            operation: 'Greedy',
            average: 'O(n) / O(n log n)',
            worst: 'O(n log n)',
            note: {
              vi: 'Chỉ chọn 1 nhánh tốt nhất cục bộ; bắt buộc kiểm chứng không có phản ví dụ.',
              en: 'Commits to one local choice without backtracking; verify via exchange argument.',
            },
          },
          {
            operation: 'Dynamic Programming',
            average: 'O(states × transition)',
            worst: 'O(n²) / O(n · amount)',
            note: {
              vi: 'Tối ưu/đếm khi có bài toán con trùng lặp & cấu trúc con tối ưu (Tuần 12).',
              en: 'Optimize/count when subproblems overlap and optimal substructure holds (Week 12).',
            },
          },
        ],
      },
    ],
    blogQuotes: [
      {
        id: 'w8-q1',
        quote: {
          vi: 'Các bài Subsets, Combination Sum, Permutations và Palindrome Partitioning đều có chung một bộ khung quay lui duy nhất: thử thêm phần tử, gọi đệ quy sâu hơn, rồi loại bỏ phần tử vừa thêm để trả lại trạng thái.',
          en: 'Subsets, Combination Sum, Permutations, and Palindrome Partitioning all share one general backtracking template: pick a choice, recurse deeper, and undo the choice on return.',
        },
        takeaway: {
          vi: 'Nắm chắc đúng một bộ khung `append → dfs → pop` giúp bạn tự suy ra lời giải cho cả chục bài LeetCode Medium.',
          en: 'Internalize the single `append → dfs → pop` template to unlock a dozen classic Medium problems.',
        },
        sourceName: 'LeetCode Solutions',
        articleTitle: 'A General Approach to Backtracking Questions',
        url: 'https://leetcode.com/problems/permutations/solutions/18239/a-general-approach-to-backtracking-questions-in-java-subsets-permutations-combination-sum-palindrome-partioning/',
        resourceId: 'backtracking-guide',
      },
      {
        id: 'w8-q2',
        quote: {
          vi: 'Khi đề bài yêu cầu sinh ra tất cả tổ hợp hoặc hoán vị có thể của một tập đầu vào, hãy nhận diện ngay mẫu cây quyết định (Subsets / BFS / Backtracking) để dựng trạng thái từng bước.',
          en: 'Whenever a problem asks for all possible combinations or permutations of a set, immediately recognize the decision-tree pattern and build subsets/choices incrementally.',
        },
        takeaway: {
          vi: 'Đọc lướt giới hạn `n <= 15` hay `n <= 20` là tín hiệu đỏ báo ngay hướng Backtracking thay vì cố ép O(n).',
          en: 'Spotting `n <= 15` or `n <= 20` in the constraints is a strong cue for Backtracking or Bitmask DP.',
        },
        sourceName: 'HackerNoon',
        articleTitle: '14 Patterns to Ace Any Coding Interview Question',
        url: 'https://hackernoon.com/14-patterns-to-ace-any-coding-interview-question-c5bb3357f6ed',
        resourceId: 'design-gurus-14',
      },
      {
        id: 'w8-q3',
        quote: {
          vi: 'Chiến lược Tham lam (Greedy) chỉ cho đáp án chính xác khi chứng minh được tính chất lựa chọn tham lam — bằng cách tráo đổi (exchange argument) hoặc quy nạp.',
          en: 'A greedy strategy is only provably correct when the greedy-choice property holds — typically verified via an exchange argument or induction.',
        },
        takeaway: {
          vi: 'Trước khi gõ Greedy, luôn dành 20 giây tự tìm một test nhỏ để "đánh sập" ý tưởng của chính mình.',
          en: 'Spend 20 seconds trying to break your own greedy rule with a tiny counterexample before coding.',
        },
        sourceName: 'VNOI Wiki',
        articleTitle: 'Thư viện Thuật toán — Quay lui & Tham lam',
        url: 'https://wiki.vnoi.info/',
        resourceId: 'vnoi-wiki',
      },
    ],
    miniQuiz: [
      {
        id: 'w8-quiz-1',
        question: {
          vi: 'Nếu bạn viết `res.append(path)` thay vì `res.append(path.copy())` trong bài Subsets, kết quả trả về cho `nums = [1, 2]` sẽ là gì và tại sao?',
          en: 'If you write `res.append(path)` instead of `res.append(path.copy())` in Subsets, what gets returned for `nums = [1, 2]` and why?',
        },
        answer: {
          vi: 'Nó trả về `[[], [], [], []]`. Vì trong Python, `list` được lưu theo tham chiếu (reference): cả 4 phần tử trong `res` đều trỏ đến CÙNG một object `path` duy nhất, và đến cuối thuật toán mọi phần tử đều đã bị `path.pop()` xóa sạch.',
          en: 'It returns `[[], [], [], []]`. Python appends a reference to the single mutable `path` list four times, and by the time backtracking ends, every `pop()` has emptied that list.',
        },
      },
      {
        id: 'w8-quiz-2',
        question: {
          vi: 'Trong bài Subsets II (`nums = [1, 2, 2]`), điều gì sẽ sai nếu bạn viết `if i > 0 and nums[i] == nums[i-1]: continue` thay vì `i > start`?',
          en: 'In Subsets II (`nums = [1, 2, 2]`), what breaks if you write `if i > 0 and nums[i] == nums[i-1]: continue` instead of `i > start`?',
        },
        answer: {
          vi: 'Nó sẽ làm MẤT các tập con hợp lệ chứa nhiều số `2` như `[2, 2]` và `[1, 2, 2]`! Vì khi đang ở tầng sâu hơn (`start = 2, i = 2`), `i > 0` đúng và `nums[2] == nums[1]`, khiến code bỏ qua luôn việc chọn con số `2` thứ hai theo chiều dọc.',
          en: 'It wrongly discards valid subsets containing both `2`s (`[2, 2]` and `[1, 2, 2]`). At the deeper level (`start = 2, i = 2`), `i > 0` triggers even though we are branching vertically, not repeating a sibling.',
        },
      },
      {
        id: 'w8-quiz-3',
        question: {
          vi: 'Với bài Coin Change có các mệnh giá `[1, 3, 4]` và số tiền cần đổi là `6`, tại sao Greedy thất bại?',
          en: 'Why does Greedy fail on Coin Change with denominations `[1, 3, 4]` and `amount = 6`?',
        },
        answer: {
          vi: 'Greedy luôn bốc đồng lớn nhất không vượt `amount`: lấy `4`, còn `2`, phải lấy `1 + 1` → tổng **3 đồng**. Đáp án tối ưu thực sự là `3 + 3` → chỉ **2 đồng**. Do lựa chọn cục bộ `4` phá mất nghiệm tối ưu nên bài này bắt buộc dùng DP.',
          en: 'Greedy grabs the largest coin first (`4`), leaving `2`, forcing `1 + 1` (**3 coins**). The optimal answer is `3 + 3` (**2 coins**). Because the greedy choice breaks global optimality, DP is required.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w8-subsets',
      day: 0,
      title: 'Subsets',
      difficulty: 'Medium',
      pattern: 'Include / Exclude Decision Tree',
      leetcodeNum: 78,
      leetcodeUrl: 'https://leetcode.com/problems/subsets/',
      timeComplexity: 'O(n · 2^n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['recursion', 'list.copy'],
      hint: {
        vi: 'Tại index i rẽ 2 nhánh: append nums[i] rồi đệ quy, sau đó pop rồi đệ quy. Luôn lưu bản sao `path.copy()` tại lá.',
        en: 'For index i, branch twice: append nums[i] & recurse, then pop & recurse. Always snapshot `path.copy()` at the leaf.',
      },
      pythonTemplate: `def subsets(nums: list[int]) -> list[list[int]]:
    res, path = [], []
    def dfs(i: int):
        if i == len(nums):
            res.append(path.copy())
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return res`,
      edgeCases: [
        {
          vi: 'Quên .copy() khiến res toàn mảng rỗng',
          en: 'Forgetting .copy() leaves empty lists in res',
        },
        {
          vi: '1 phần tử -> [[], [x]]',
          en: 'Single element -> [[], [x]]',
        },
        {
          vi: 'Kết quả luôn gồm tập rỗng []',
          en: 'Output includes empty subset []',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w8-combination-sum',
      day: 1,
      title: 'Combination Sum',
      difficulty: 'Medium',
      pattern: 'Unbounded Choice Backtracking',
      leetcodeNum: 39,
      leetcodeUrl: 'https://leetcode.com/problems/combination-sum/',
      timeComplexity: 'O(2^t)',
      spaceComplexity: 'O(t)',
      pythonToolkit: ['recursion', 'list.copy'],
      hint: {
        vi: 'Để tránh trùng hoán vị như [2,3] và [3,2], rẽ 2 nhánh: dùng lại chính index `i`, HOẶC bỏ qua vĩnh viễn sang `i + 1`.',
        en: 'To avoid duplicate permutations like [2,3] and [3,2], branch on: reuse index `i`, OR permanently advance to `i + 1`.',
      },
      pythonTemplate: `def combinationSum(candidates: list[int], target: int) -> list[list[int]]:
    res, path = [], []
    def dfs(i: int, total: int):
        if total == target:
            res.append(path.copy())
            return
        if i >= len(candidates) or total > target:
            return
        path.append(candidates[i])
        dfs(i, total + candidates[i])
        path.pop()
        dfs(i + 1, total)
    dfs(0, 0)
    return res`,
      edgeCases: [
        {
          vi: 'Không có tổ hợp nào cộng bằng target',
          en: 'No combination sums to target',
        },
        {
          vi: 'Được dùng lặp lại cùng một số',
          en: 'Same candidate reused multiple times',
        },
        {
          vi: 'Dừng ngay khi total > target',
          en: 'Stop immediately when total > target',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w8-permutations',
      day: 2,
      title: 'Permutations',
      difficulty: 'Medium',
      pattern: 'Used-Set Backtracking',
      leetcodeNum: 46,
      leetcodeUrl: 'https://leetcode.com/problems/permutations/',
      timeComplexity: 'O(n · n!)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['set', 'recursion'],
      hint: {
        vi: 'Giữ set `used` (hoặc mảng bool). Chọn số chưa dùng, đệ quy, rồi hoàn tác cả `path.pop()` và `used.remove()`.',
        en: 'Maintain a `used` set (or boolean array). Choose any unused number, recurse, then undo both `path.pop()` and `used.remove()`.',
      },
      pythonTemplate: `def permute(nums: list[int]) -> list[list[int]]:
    res, path, used = [], [], set()
    def backtrack():
        if len(path) == len(nums):
            res.append(path.copy())
            return
        for n in nums:
            if n in used:
                continue
            used.add(n)
            path.append(n)
            backtrack()
            path.pop()
            used.remove(n)
    backtrack()
    return res`,
      edgeCases: [
        {
          vi: '1 phần tử [[x]]',
          en: 'Single element [[x]]',
        },
        {
          vi: 'Có số âm',
          en: 'Negative integers',
        },
        {
          vi: 'Nhớ copy path khi đủ độ dài',
          en: 'Remember to copy path at base case',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w8-word-search',
      day: 3,
      title: 'Word Search',
      difficulty: 'Medium',
      pattern: 'Grid DFS Backtracking',
      leetcodeNum: 79,
      leetcodeUrl: 'https://leetcode.com/problems/word-search/',
      timeComplexity: 'O(m · n · 3^L)',
      spaceComplexity: 'O(L)',
      pythonToolkit: ['set', 'recursion'],
      hint: {
        vi: 'Đánh dấu `(r, c)` vào visited khi đi vào và gỡ ra khi quay lui để nhánh khác còn dùng lại ô đó.',
        en: 'Mark `(r, c)` visited on entry and remove it when unwinding so other paths can reuse that cell.',
      },
      pythonTemplate: `def exist(board: list[list[str]], word: str) -> bool:
    rows, cols = len(board), len(board[0])
    visited = set()

    def dfs(r: int, c: int, i: int) -> bool:
        if i == len(word):
            return True
        if (
            r < 0 or c < 0 or r >= rows or c >= cols
            or board[r][c] != word[i]
            or (r, c) in visited
        ):
            return False
        visited.add((r, c))
        found = (
            dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1)
            or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1)
        )
        visited.remove((r, c))
        return found

    return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))`,
      edgeCases: [
        {
          vi: 'Bảng 1×1 khớp từ 1 ký tự',
          en: '1×1 board matching single-char word',
        },
        {
          vi: 'Từ dài hơn rows*cols',
          en: 'Word longer than rows*cols',
        },
        {
          vi: 'Cấm đi lại cùng một ô trong 1 đường',
          en: 'Reusing same cell is forbidden',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w8-maximum-subarray',
      day: 4,
      title: 'Maximum Subarray',
      difficulty: 'Medium',
      pattern: "Kadane's Running Prefix",
      leetcodeNum: 53,
      leetcodeUrl: 'https://leetcode.com/problems/maximum-subarray/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['max'],
      hint: {
        vi: 'Nếu tổng đang chạy tụt xuống âm, mang theo chỉ làm hại mảng con sau — reset `curr = 0`.',
        en: 'If the running sum ever drops below 0, carrying it forward only hurts the next subarray — reset `curr = 0`.',
      },
      pythonTemplate: `def maxSubArray(nums: list[int]) -> int:
    best = nums[0]
    curr = 0
    for n in nums:
        if curr < 0:
            curr = 0
        curr += n
        best = max(best, curr)
    return best`,
      edgeCases: [
        {
          vi: 'Mảng toàn số âm trả phần tử lớn nhất',
          en: 'All negative array returns largest single element',
        },
        {
          vi: 'Mảng 1 phần tử',
          en: 'Single element array',
        },
        {
          vi: 'Số 0 xen giữa số âm',
          en: 'Zeros mixed with negatives',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w8-jump-game',
      day: 5,
      title: 'Jump Game',
      difficulty: 'Medium',
      pattern: 'Backward Goal Shift Greedy',
      leetcodeNum: 55,
      leetcodeUrl: 'https://leetcode.com/problems/jump-game/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['reverse loop'],
      hint: {
        vi: 'Đặt `goal = len(nums) - 1` và đi ngược về 0. Mỗi khi `i + nums[i] >= goal`, kéo `goal = i`.',
        en: 'Start `goal = len(nums) - 1` and walk backwards. Whenever `i + nums[i] >= goal`, shift `goal = i`.',
      },
      pythonTemplate: `def canJump(nums: list[int]) -> bool:
    goal = len(nums) - 1
    for i in range(len(nums) - 2, -1, -1):
        if i + nums[i] >= goal:
            goal = i
    return goal == 0`,
      edgeCases: [
        {
          vi: '1 phần tử [0] -> True',
          en: 'Single element [0] -> True',
        },
        {
          vi: 'Bẫy số 0 [3, 2, 1, 0, 4] -> False',
          en: 'Zero trap [3, 2, 1, 0, 4] -> False',
        },
        {
          vi: 'Số 0 ở đúng cuối mảng vẫn hợp lệ',
          en: 'Zero right at the end is fine',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w8-jump-game-ii',
      day: 5,
      title: 'Jump Game II',
      difficulty: 'Medium',
      pattern: 'BFS-Style Greedy Window',
      leetcodeNum: 45,
      leetcodeUrl: 'https://leetcode.com/problems/jump-game-ii/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['max'],
      hint: {
        vi: 'Duy trì tầng có thể tới `[l, r]`. Tìm ô xa nhất đi tới được từ `[l, r]`, nhảy 1 bước (`jumps += 1`) rồi dịch cửa sổ.',
        en: 'Maintain the reachable layer `[l, r]`. Find the farthest index reachable from `[l, r]`, jump once (`jumps += 1`), and shift the window.',
      },
      pythonTemplate: `def jump(nums: list[int]) -> int:
    l = r = jumps = 0
    while r < len(nums) - 1:
        farthest = 0
        for i in range(l, r + 1):
            farthest = max(farthest, i + nums[i])
        l = r + 1
        r = farthest
        jumps += 1
    return jumps`,
      edgeCases: [
        {
          vi: '1 phần tử [0] -> 0 bước nhảy',
          en: 'Single element [0] -> 0 jumps',
        },
        {
          vi: 'Nhảy 1 phát tới đích ngay',
          en: 'Already can reach end on jump 1',
        },
        {
          vi: 'Bước nhảy lớn vượt quá index cuối',
          en: 'Large jump overshoots last index',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w8-gas-station',
      day: 6,
      title: 'Gas Station',
      difficulty: 'Medium',
      pattern: 'Total Feasibility + Greedy Reset',
      leetcodeNum: 134,
      leetcodeUrl: 'https://leetcode.com/problems/gas-station/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['sum'],
      hint: {
        vi: 'Nếu `sum(gas) < sum(cost)` trả -1 ngay. Ngược lại reset `start = i + 1` mỗi khi bình xăng âm.',
        en: 'If `sum(gas) < sum(cost)`, return -1 immediately. Otherwise reset `start = i + 1` whenever running tank dips below 0.',
      },
      pythonTemplate: `def canCompleteCircuit(gas: list[int], cost: list[int]) -> int:
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            tank = 0
            start = i + 1
    return start`,
      edgeCases: [
        {
          vi: 'Tổng gas đúng bằng tổng cost',
          en: 'Total gas equals total cost (exact solution)',
        },
        {
          vi: 'Chỉ có 1 trạm xăng',
          en: 'Single station',
        },
        {
          vi: 'Không thể đi hết vòng -> -1',
          en: 'Impossible loop -> -1',
        },
      ],
    },
  ],
});
