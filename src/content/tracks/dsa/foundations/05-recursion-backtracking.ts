import type { FoundationTopic } from '@/content/schema';

export const foundation05: FoundationTopic = {
  id: 'dsa-f-recursion-stack',
  order: 5,
  readMinutes: 26,
  badge: { vi: 'Nền tảng 05', en: 'Foundation 05' },
  shortTitle: { vi: 'Đệ quy & Quay lui', en: 'Recursion & BT' },
  title: {
    vi: 'Đệ quy, Hệ thức truy hồi, Memoization & Cơ chế Backtracking',
    en: 'Recursion, Recurrence Relations, Memoization & Backtracking',
  },
  summary: {
    vi: 'Làm chủ hợp đồng đệ quy (base case + strict progress + recurrence), giải truy hồi bằng unrolling & cây đệ quy, chuyển cơ học đệ quy sang stack tường minh (chống RecursionError), `@cache` DAG state-count, và khung Backtracking `choose → explore → unchoose` kèm pruning.',
    en: 'Master the recursive contract (base case + strict progress + recurrence), solve recurrences via unrolling and recursion trees, convert recursion mechanically to explicit stacks, size memoization DAGs, and write bug-free backtracking (`choose → explore → unchoose`) with pruning.',
  },
  whyItMatters: {
    vi: 'Cây nhị phân, BST, Trie, Merge Sort, DFS đồ thị, Backtracking và Top-down DP đều chung một cơ chế duy nhất. Nếu bạn còn sợ đệ quy hoặc quên `path.pop()` khi quay lui, hơn nửa chương trình DSA sẽ trở thành học vẹt.',
    en: 'Trees, BSTs, Tries, Merge Sort, Graph DFS, Backtracking, and top-down DP all sit on one mechanism. Fear of recursion or forgetting undo steps turns half of DSA into fragile memorization.',
  },
  concepts: [
    {
      heading: {
        vi: '1. Hợp đồng đệ quy & vòng đời Pre-order / Post-order trên Stack',
        en: '1. The recursive contract & Pre-order vs Post-order unwinding',
      },
      explanation: {
        vi: 'Viết đệ quy chuẩn bằng cách định nghĩa chính xác **hàm `f(state)` trả về gì**, sau đó đảm bảo 3 điều kiện (chứng minh quy nạp): base case đúng, mọi nhánh gọi con thu nhỏ thước đo nguyên không âm, và công thức ghép đúng khi các lời gọi con đúng.',
        en: 'Define exactly **what `f(state)` returns** first, then satisfy three inductive obligations: valid base cases, strict decrease of a well-founded measure on every call, and correct combination assuming sub-calls hold.',
      },
      bullets: [
        {
          vi: '**Pre-order (đi xuống):** Mã chạy TRƯỚC lời gọi đệ quy — phù hợp tích lũy trạng thái đường đi, kiểm tra rào cản sớm hoặc đẩy biến.',
          en: '**Pre-order (winding down):** Code before the recursive call runs top-down — ideal for path accumulation and early pruning.',
        },
        {
          vi: '**Post-order (quay lên):** Mã chạy SAU lời gọi đệ quy — dùng khi kết quả nút cha phụ thuộc vào giá trị con trả về (chiều cao cây, diameter, subtree sum) hoặc để **hoàn tác trạng thái (`pop`)**.',
          en: '**Post-order (unwinding up):** Code after the call runs bottom-up — ideal when parents depend on child returns (height, diameter) or for **undoing mutations (`pop`)**.',
        },
        {
          vi: '**Phân biệt thước đo `O(calls)` vs `O(depth)`:** Tổng số node trên cây đệ quy quyết định Time; độ sâu tối đa 1 nhánh từ gốc tới lá quyết định Stack Space.',
          en: '**Nodes vs depth:** Total nodes in the recursion tree govern Time; longest root-to-leaf path governs peak Stack Space.',
        },
      ],
    },
    {
      heading: {
        vi: '2. Giải hệ thức truy hồi & công thức `States × Work` của Memoization',
        en: '2. Recurrence unrolling & the Memoization `States × Work` rule',
      },
      explanation: {
        vi: 'Khi các nhánh đệ quy gọi lặp lại cùng đối số, cây mũ thực chất là một **DAG các trạng thái duy nhất** bị duyệt thừa. Gắn `@cache` biến mỗi trạng thái thành node tính đúng 1 lần!',
        en: 'When branching calls repeat identical arguments, an exponential tree is actually a compact **DAG of unique states** recomputed redundantly. Memoization (`@cache`) evaluates each state exactly once!',
      },
      bullets: [
        {
          vi: '**Unrolling `T(n) = T(n-1) + c`:** `T(n) = T(n-2) + 2c = ... = T(0) + n·c = Θ(n)`. Với `T(n) = T(n-1) + n`: `∑(k=1..n) k = Θ(n²)` (như `sum_slice`!).',
          en: '**Unrolling `T(n) = T(n-1) + c`:** expands to `T(0) + n·c = Θ(n)`. For `T(n) = T(n-1) + n`, it sums to `Θ(n²)` (exactly why slicing hurts!).',
        },
        {
          vi: '**Quy tắc Memoization:** `Time = (# trạng thái duy nhất) × (chi phí mỗi trạng thái ngoài phần gọi đệ quy)`. Fibonacci: `(n+1) × O(1) = O(n)`! Space = `# trạng thái` + `max depth`.',
          en: '**Memoization formula:** `Time = (# unique states) × (non-recursive work per state)`. Fibonacci: `(n+1) × O(1) = O(n)`. Space = `# states` + `max depth`.',
        },
        {
          vi: '**Top-Down (`@cache`) vs Bottom-Up (Tabulation):** Top-down chỉ tính đúng trạng thái chạm tới (tốt khi state thưa/khó đoán thứ tự); bottom-up khử hẳn call stack & dễ nén rolling array.',
          en: '**Top-Down (`@cache`) vs Bottom-Up:** Top-down skips unreachable states cleanly; bottom-up removes recursion overhead and enables rolling-array space compression.',
        },
      ],
    },
    {
      heading: {
        vi: '3. Chuyển cơ học Đệ quy → Stack tường minh (mẫu `(node, visited)`)',
        en: '3. Mechanical Recursion → Iterative Stack conversion',
      },
      explanation: {
        vi: 'Mọi hàm đệ quy đều chuyển thành vòng `while stack:` chạy hoàn toàn trên heap (né giới hạn 1000 frame của CPython!). Bí quyết tổng quát là đẩy tuple `(state, processed_flag)` lên stack.',
        en: 'Every recursive function translates mechanically to a heap-allocated `while stack:` loop (eliminating CPython’s 1,000-frame limit!). Push `(state, processed)` tuples to reproduce exact pre- and post-order phases.',
      },
      bullets: [
        {
          vi: 'Với **`processed = False`**: đánh dấu chuẩn bị mở rộng, đẩy lại `(node, True)` (hoặc đặt đúng vị trí in/out/post) rồi đẩy các con **theo thứ tự ngược lại** để con trái pop trước!',
          en: 'On **`processed = False`**: re-push `(node, True)` at the exact pre/in/post slot, then push children in **reverse order** so left pops first.',
        },
        {
          vi: 'Với **`processed = True`**: mọi con đã chạy xong → thực thi phần logic post-order (giống code nằm sau lời gọi đệ quy).',
          en: 'On **`processed = True`**: all child subtrees have returned — execute your post-order combine logic.',
        },
        {
          vi: 'Với **Tail Recursion** (chỉ 1 lời gọi cuối): thậm chí không cần stack — thay bằng `while` và gán lại biến tham số.',
          en: 'For **tail recursion** (one final self-call), no stack is needed — just wrap in `while` and reassign parameters.',
        },
      ],
    },
    {
      heading: {
        vi: '4. Cơ chế Backtracking: Bất biến Undo & Cắt tỉa không gian trạng thái',
        en: '4. Backtracking: Undo invariant & State-space pruning',
      },
      explanation: {
        vi: 'Backtracking là DFS có kiểm soát trên cây quyết định. Để tránh nhân bản `path + [x]` tốn `O(n)` mỗi node, ta dùng **một `path` chung** kèm cặp thao tác đối xứng bất biến: thêm trước khi xuống, gỡ bỏ ngay khi quay về.',
        en: 'Backtracking runs DFS over an implicit decision tree. Instead of copying `path + [x]` at every node (`O(n)` per call), mutate **one shared `path`** under the strict undo invariant: mutate on entry, revert identically on exit.',
      },
      bullets: [
        {
          vi: '**Bất biến Undo (`choose → explore → unchoose`):** Sau khi `backtrack(...)` trở về, `path`, `used`, `cur_sum` PHẢI y hệt trạng thái trước khi gọi. Khi lưu nghiệm nhớ copy `ans.append(path[:])`!',
          en: '**Undo invariant (`choose → explore → unchoose`):** Upon return from recursion, `path`, `used`, and running sums MUST match pre-call state identically. Always snapshot answers via `ans.append(path[:])`.',
        },
        {
          vi: '**Chặn sớm (Feasibility Pruning):** Sắp xếp input trước để khi `candidates[i] > remain` thì `break` luôn cả nhánh còn lại thay vì `continue` duyệt vô ích.',
          en: '**Early pruning:** Sort candidates up front so `candidates[i] > remain` can `break` the entire remaining loop immediately.',
        },
        {
          vi: '**Chống trùng nghiệm (Duplicate Skipping):** Trên input có phần tử trùng đã sort (như `[1, 2, 2]`), bỏ qua `if i > start and nums[i] == nums[i - 1]: continue` để **không chọn hai anh em giống hệt nhau ở cùng một độ sâu** (nhưng vẫn cho phép chọn `2` tiếp theo ở tầng sâu hơn!).',
          en: '**Sibling dedup:** After sorting `[1, 2, 2]`, `if i > start and nums[i] == nums[i - 1]: continue` skips duplicate siblings at the **same depth** while still allowing consecutive `2`s down the same path!',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Viết đệ quy luôn bắt đầu bằng: `1) Base case → 2) Memo / pruning check → 3) Recurse & combine`.',
      en: 'Structure every recursive helper: `1) Base case → 2) Memo/prune → 3) Recurse & combine`.',
    },
    {
      vi: 'Ghi `ans.append(path[:])` (bản sao) — không bao giờ ghi `ans.append(path)`.',
      en: 'Always snapshot `ans.append(path[:])` — never append the mutable `path` reference directly.',
    },
    {
      vi: 'Mọi lời gọi `choose` (append / `used.add`) phải có đúng 1 `unchoose` (`pop` / `used.remove`) tương ứng kể cả khi có nhánh return giữa.',
      en: 'Pair every `choose` symmetrically with its `unchoose` so early returns never corrupt shared state.',
    },
    {
      vi: 'Cần `@cache` trên tập con / mảng? Chuyển tham số trạng thái sang số nguyên (index `i`, bitmask `mask`) hoặc `tuple` bất biến.',
      en: 'Need `@cache`? Encode state as hashable primitives (index `i`, bitmask `mask`, or immutable `tuple`), never lists.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Dạng cây Backtracking', en: 'Backtracking Shape' },
      { vi: 'Số lá / Time', en: 'Leaves / Total Time' },
      { vi: 'Quy tắc truyền chỉ số tiếp', en: 'Next Index Rule' },
    ],
    rows: [
      { label: 'Subsets (tập con)', metric: '2^n lá · O(n·2^n)', note: { vi: 'Ghi `ans` ở MỌI node; truyền `i + 1`', en: 'Record at every node; recurse with `i + 1`' } },
      { label: 'Combinations (chọn k)', metric: 'C(n, k) · O(k·C(n,k))', note: { vi: 'Prune nếu còn thiếu > số phần tử còn lại', en: 'Prune when remaining items < `k - len(path)`' } },
      { label: 'Combination Sum (lặp)', metric: 'O(n^(T/M))', note: { vi: 'Dùng lại phần tử → truyền `i` (không `+1`)', en: 'Reuse allowed → recurse with `i` (not `i + 1`)' } },
      { label: 'Permutations (hoán vị)', metric: 'n! lá · O(n·n!)', note: { vi: 'Duyệt `0..n-1` kèm mảng `used[i]` boolean', en: 'Loop `0..n-1` gated by `used[i]` boolean' } },
      { label: 'Memoized Subproblem DAG', metric: 'O(states × work)', note: { vi: 'Không liệt kê hết mà tối ưu/đếm bằng `@cache`', en: 'Count/optimize overlapping states via `@cache`' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'Backtracking `subsets_with_dup`: Pruning + Undo Invariant', en: 'Backtracking `subsets_with_dup` with sibling dedup' },
      complexity: 'O(n · 2^n) time, O(n) aux stack',
      code: `def subsets_with_dup(nums: list[int]) -> list[list[int]]:
    nums.sort()
    ans: list[list[int]] = []
    path: list[int] = []

    def dfs(start: int) -> None:
        ans.append(path[:])  # snapshot copy!
        for i in range(start, len(nums)):
            # Skip duplicate sibling at THIS depth only (i > start)
            if i > start and nums[i] == nums[i - 1]:
                continue
            path.append(nums[i])   # choose
            dfs(i + 1)             # explore
            path.pop()             # unchoose (undo invariant)

    dfs(0)
    return ans`,
    },
    {
      title: { vi: 'Chuyển Post-order Tree DFS sang Stack tường minh', en: 'Iterative Post-order DFS via `(node, done)` flag' },
      complexity: 'O(n) time, O(h) heap stack (no RecursionError!)',
      code: `def postorder_iterative(root) -> list[int]:
    if not root:
        return []
    out: list[int] = []
    stack: list[tuple[object, bool]] = [(root, False)]
    while stack:
        node, done = stack.pop()
        if done:
            out.append(node.val)        # post-order work
        else:
            stack.append((node, True))  # run after children finish
            if node.right:
                stack.append((node.right, False))
            if node.left:
                stack.append((node.left, False))
    return out`,
      explanation: {
        vi: 'Vì đẩy `right` trước `left`, LIFO pop `left` trước rồi mới `right`, cuối cùng mới pop `(node, True)`. Đổi vị trí 3 dòng push là thành Pre-order hoặc In-order ngay lập tức!',
        en: 'Pushing `right` before `left` pops `left`, then `right`, then `(node, True)`. Moving the `(node, True)` line yields pre-order or in-order effortlessly!',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Viết `if i > 0 and nums[i] == nums[i-1]` thay vì `i > start` → chặn nhầm cả trường hợp chọn hai số `2` nối tiếp ở các tầng khác nhau (`[2, 2]`)!',
      en: 'Checking `i > 0` instead of `i > start` in dedup pruning — wrongly blocks valid vertical duplicates like `[2, 2]`!',
    },
    {
      vi: 'Quên `return` trước lời gọi đệ quy (`dfs(n - 1)` thay vì `return dfs(n - 1)`) khiến hàm trả `None`.',
      en: 'Missing `return` before a recursive sub-call, silently propagating `None` back up the stack.',
    },
    {
      vi: 'Đặt trạng thái thay đổi (`path`) làm đối số của `@cache` (gây `TypeError: unhashable type`).',
      en: 'Passing mutable `list`/`dict` state into `@cache` (raises `TypeError: unhashable type`).',
    },
    {
      vi: 'Quên khôi phục `used[i] = False` khi quay về qua nhánh early-return.',
      en: 'Leaving `used[i] = True` on an early return path, poisoning all sibling branches.',
    },
  ],
  quickCheck: [
    {
      id: 'rs-q1',
      question: {
        vi: 'Tại sao trong `subsets_with_dup` điều kiện bỏ trùng lại là `i > start` chứ không phải `i > 0`?',
        en: 'Why must duplicate-skipping in `subsets_with_dup` check `i > start` rather than `i > 0`?',
      },
      answer: {
        vi: '`i == start` là lần đầu chọn giá trị mới ở **tầng sâu hơn** (cho phép `[1, 2, 2]`); chỉ `i > start` mới là hai nhánh **anh em** cùng độ sâu bắt đầu giống nhau (sinh ra tập con trùng hệt).',
        en: '`i == start` picks the first copy at a **deeper level** (allowing `[1, 2, 2]`); `i > start` identifies duplicate **siblings** at the same depth.',
      },
    },
    {
      id: 'rs-q2',
      question: {
        vi: 'Một hàm đệ quy giải chuỗi độ dài `n` với 2 biến trạng thái `(i, j)` (`0 ≤ i, j ≤ n`) và vòng lặp `O(n)` bên trong mỗi frame. Dùng `@cache` thì Time và Space là bao nhiêu?',
        en: 'A memoized function takes `(i, j)` in `0..n` and runs an `O(n)` loop per state. What are Time and Space?',
      },
      answer: {
        vi: 'Có `(n+1)² = O(n²)` trạng thái duy nhất, mỗi trạng thái tốn `O(n)` → Time `O(n³)` và Space `O(n²)` (+ `O(n)` stack).',
        en: '`(n+1)²` unique states × `O(n)` work = `O(n³)` time and `O(n²)` space.',
      },
    },
    {
      id: 'rs-q3',
      question: {
        vi: 'Dùng mẫu `(node, done)` trên stack tường minh, muốn chuyển Post-order thành **In-order** thì sắp 3 dòng push thế nào?',
        en: 'In the explicit `(node, done)` stack template, how do you reorder the 3 pushes for **In-order** traversal?',
      },
      answer: {
        vi: 'Đẩy theo thứ tự ngược `Right → (Node, True) → Left` (để khi pop ra đúng `Left → Node → Right`).',
        en: 'Push in reverse execution order: `Right → (Node, True) → Left` (pops as `Left → Node → Right`).',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Algorithms — Ch. 1 Recursion & Ch. 2 Backtracking',
      authorOrSource: 'Jeff Erickson (UIUC)',
      kind: 'book',
      url: 'https://jeffe.cs.illinois.edu/teaching/algorithms/',
      sectionHint: {
        vi: 'Chapter 1 (Recursion) & Chapter 2 (Backtracking — subset sum, N-queens, recursion fairy)',
        en: 'Chapter 1 (Recursion) & Chapter 2 (Backtracking & the Recursion Fairy)',
      },
      whyRead: {
        vi: 'Học cách tin đúng vào quy nạp ("Recursion Fairy") để giải bài toán phân rã mà không cần lần thủ công từng tầng.',
        en: 'Build rock-solid inductive problem decomposition using Erickson’s famous "Recursion Fairy" framing.',
      },
      estimatedTime: '45 min',
      level: 'deep',
    },
    {
      title: 'Recursion Tree Visualizer',
      authorOrSource: 'recursion.vercel.app',
      kind: 'visualizer',
      url: 'https://recursion.vercel.app/',
      sectionHint: {
        vi: 'Chạy mẫu Fibonacci, Coin Change & Subsets để tô màu các node trùng lặp',
        en: 'Visualize Fibonacci, Coin Change & Subsets to highlight overlapping subtrees',
      },
      whyRead: {
        vi: 'Nhìn rõ sự sụp đổ từ cây mũ `O(2^n)` về DAG `O(n)` trạng thái khi bật memoization.',
        en: 'See exponential overlapping subtrees collapse into a compact DAG the instant memoization turns on.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Python Tutor — Call Stack Execution Tracer',
      authorOrSource: 'Philip Guo (pythontutor.com)',
      kind: 'visualizer',
      url: 'https://pythontutor.com/visualize.html',
      sectionHint: {
        vi: 'Chạy `subsets_with_dup` với `[1, 2, 2]` để theo dõi trực tiếp `path.append` / `path.pop` và `ans.append(path[:])`',
        en: 'Trace `subsets_with_dup([1, 2, 2])` to observe `path` mutation vs `path[:]` snapshots',
      },
      whyRead: {
        vi: 'Hiểu sâu tại sao quên `[:]` làm mọi phần tử trong `ans` biến thành `[]` khi unwinding kết thúc.',
        en: 'Witness firsthand how omitting `[:]` leaves every entry in `ans` pointing to the emptied `path` list.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Python `functools` — `@cache` & `@lru_cache`',
      authorOrSource: 'Python Official Docs',
      kind: 'docs',
      url: 'https://docs.python.org/3/library/functools.html',
      sectionHint: {
        vi: 'Mục `functools.cache` vs `functools.lru_cache(maxsize=None)` và `cache_info()`',
        en: 'Sections for `functools.cache`, `lru_cache`, and `cache_info()` hits/misses',
      },
      whyRead: {
        vi: 'Biết cách kiểm tra số cache hit/miss thật bằng `fn.cache_info()` và yêu cầu hashability của mọi tham số.',
        en: 'Verify exact state counts with `fn.cache_info()` and understand hashable argument requirements.',
      },
      estimatedTime: '10 min',
      level: 'reference',
    },
  ],
  resourceIds: ['recursion-tree-viz', 'python-tutor', 'py-functools', 'backtracking-guide'],
};
