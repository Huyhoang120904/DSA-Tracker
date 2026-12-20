import type { FoundationTopic } from '@/content/schema';

export const foundation06: FoundationTopic = {
  id: 'dsa-f-sorting-binary-search',
  order: 6,
  readMinutes: 26,
  badge: { vi: 'Nền tảng 06', en: 'Foundation 06' },
  shortTitle: { vi: 'Sắp xếp & BS', en: 'Sorting & BS' },
  title: {
    vi: 'Thuật toán sắp xếp, Cận dưới Ω(n log n) & Bất biến Binary Search',
    en: 'Sorting Algorithms, Ω(n log n) Lower Bounds & Binary Search Invariants',
  },
  summary: {
    vi: 'Chứng minh cận dưới cây quyết định `Ω(n log n)` bằng xấp xỉ Stirling, so sánh Merge/Quick (3-way Dutch National Flag)/Heap/Counting/Radix (`O(n+k)`), tính ổn định của Timsort, và làm chủ bất biến Binary Search đóng `[lo, hi]` vs nửa mở `[lo, hi)` kèm lý do chống tràn số `mid = lo + (hi - lo) // 2`.',
    en: 'Prove the `Ω(n log n)` decision-tree lower bound via Stirling, compare Merge/Quick (3-way Dutch National Flag)/Heap/Counting/Radix (`O(n+k)`), understand stability & Timsort, and nail closed `[lo, hi]` vs half-open `[lo, hi)` binary search invariants plus cross-language `mid` overflow safety.',
  },
  whyItMatters: {
    vi: 'Phỏng vấn thường hỏi: "Vì sao không thể sort nhanh hơn `O(n log n)` bằng so sánh?", "Khi nào Counting Sort thắng?", và hơn một nửa lỗi cài Binary Search đến từ sai dấu `<`/`<=` hoặc vòng lặp vô hạn trên `mid` làm tròn xuống.',
    en: 'Interviewers routinely ask why comparison sorts hit `Ω(n log n)` and when linear `O(n+k)` sorts win. And most binary search bugs boil down to mismatched `<`/`<=` boundaries or floor-midpoint infinite loops.',
  },
  concepts: [
    {
      heading: {
        vi: '1. Chứng minh cận dưới `Ω(n log n)` cho Comparison Sort',
        en: '1. Information-theoretic `Ω(n log n)` lower bound',
      },
      explanation: {
        vi: 'Mọi thuật toán sắp xếp dựa trên so sánh nhị phân (`a < b?`) có thể mô hình hóa bằng một cây quyết định nhị phân: mỗi lá là 1 trong `n!` hoán vị hợp lệ của mảng đầu vào.',
        en: 'Any comparison-based sort maps to a binary decision tree where each leaf corresponds to one of the `n!` possible input permutations.',
      },
      bullets: [
        {
          vi: 'Cây nhị phân chiều cao `h` (tối đa `h` phép so sánh worst-case) có tối đa `2^h` lá → bắt buộc `2^h ≥ n!`.',
          en: 'A binary tree of height `h` (worst-case comparisons) has at most `2^h` leaves → `2^h ≥ n!` is mathematically forced.',
        },
        {
          vi: 'Lấy `log₂` hai vế và áp dụng xấp xỉ Stirling (`n! ≥ (n/e)^n`): `h ≥ log₂(n!) ≥ n log₂(n) - n log₂(e) = Ω(n log n)`.',
          en: 'Taking `log₂` with Stirling’s bound (`n! ≥ (n/e)^n`) yields `h ≥ log₂(n!) = Ω(n log n)`.',
        },
        {
          vi: 'Muốn phá trần `Ω(n log n)`, ta phải **không so sánh trực tiếp** mà tận dụng cấu trúc khóa nguyên hữu hạn: Counting Sort / Radix Sort đạt `O(n + k)` hoặc `O(d · (n + b))`.',
          en: 'Breaking `Ω(n log n)` requires **non-comparison** exploitation of bounded integer keys: Counting Sort `O(n + k)` or Radix Sort `O(d · (n + b))`.',
        },
      ],
    },
    {
      heading: {
        vi: '2. Merge Sort, 3-Way QuickSort (Dutch National Flag), Heap Sort & Stability',
        en: '2. Merge, 3-Way Quick (Dutch Flag), Heap & Stability',
      },
      explanation: {
        vi: 'Một thuật toán **stable** giữ nguyên thứ tự tương đối của các phần tử có khóa bằng nhau (bắt buộc cho sort nhiều tiêu chí: sort theo tên rồi sort theo điểm, hoặc làm bước trong Radix Sort).',
        en: 'A **stable** sort preserves the original relative order of equal keys — required for multi-key sorting and as the subroutine inside LSD Radix Sort.',
      },
      bullets: [
        {
          vi: '**Merge Sort (`O(n log n)` worst, Stable, `O(n)` aux):** Đảm bảo thời gian chặt ngay cả trên input xấu nhất và tối ưu cho linked list (`O(1)` aux!) / external sort trên đĩa.',
          en: '**Merge Sort (`O(n log n)` worst, Stable, `O(n)` aux):** Guarantees worst-case latency and shines on linked lists and disk-backed external sorting.',
        },
        {
          vi: '**QuickSort & 3-Way Dutch National Flag Partition:** QuickSort 2-way (`<`, `≥`) bị sập xuống **`O(n²)`** nếu mảng toàn phần tử trùng nhau! Chia 3 vùng **`[< pivot | == pivot | > pivot]`** bằng 3 con trỏ `(lt, i, gt)` gom hết khóa trùng vào giữa trong `O(n)`, xử lý mảng toàn số trùng xuống thẳng `O(n)`!',
          en: '**QuickSort & 3-Way Dutch National Flag:** Standard 2-way partitioning degrades to **`O(n²)`** on all-duplicate inputs! Partitioning into **`[< p | == p | > p]`** via `(lt, i, gt)` handles duplicate-heavy arrays in linear `O(n)`!',
        },
        {
          vi: '**Timsort (và CPython 3.11+ Powersort):** Phát hiện các đoạn tăng/giảm sẵn có (**natural runs**), dùng Insertion Sort cho run ngắn (cực nhanh cache), rồi merge cân bằng → `O(n)` best-case, `O(n log n)` worst-case, **Stable**!',
          en: '**Timsort (upgraded to Powersort in CPython 3.11+):** Exploits existing **natural runs**, finishes short runs with cache-friendly Insertion Sort, and merges cleanly — `O(n)` best, `O(n log n)` worst, **Stable**!',
        },
      ],
    },
    {
      heading: {
        vi: '3. Bounded-Key Linear Sorts: Counting Sort & Radix Sort',
        en: '3. Bounded-key linear sorts: Counting Sort & Radix Sort',
      },
      explanation: {
        vi: "Khi khóa nằm trong miền nguyên nhỏ `[0..k]` (ví dụ `0..1000`, ký tự ASCII `'a'..'z'`, hoặc số nguyên 32-bit cố định `d` chữ số), ta đếm tần suất trực tiếp thay vì so sánh.",
        en: 'When keys come from a small bounded integer domain `[0..k]` (ages, ASCII letters, or fixed `d`-digit integers), count buckets directly instead of comparing pairs.',
      },
      bullets: [
        {
          vi: '**Counting Sort (`O(n + k)` time & space):** Dựng `count[k+1]`, tính prefix sum để ra vị trí cuối, rồi **duyệt ngược mảng gốc** để giữ tính ổn định (**Stable**). Chỉ dùng khi `k = O(n)`!',
          en: '**Counting Sort (`O(n + k)`):** Count frequencies, prefix-sum end offsets, and place items **right-to-left** to stay stable. Worthwhile only when `k = O(n)`.',
        },
        {
          vi: '**LSD Radix Sort (`O(d · (n + b))`):** Chạy Counting Sort ổn định từ chữ số thấp lên cao với cơ số `b = 256` (hoặc `10`). Với `int32` (`d = 4` byte), chạy tuyến tính `O(n)` thực tế!',
          en: '**LSD Radix Sort (`O(d · (n + b))`):** Runs stable Counting Sort digit-by-digit from least to most significant (e.g., base `b = 256`, `d = 4` passes for `int32`).',
        },
        {
          vi: 'Bẫy thực tế: với `n = 100` và `k = 10^9`, Counting Sort tốn hàng GB RAM và chậm hơn nhiều so với Timsort `O(n log n)`.',
          en: 'Trap: when `n = 100` and `k = 10^9`, Counting Sort blows up RAM and loses badly to Timsort.',
        },
      ],
    },
    {
      heading: {
        vi: '4. Bất biến Binary Search: `[lo, hi]` vs `[lo, hi)` & chống tràn `mid`',
        en: '4. Binary Search invariants: `[lo, hi]` vs `[lo, hi)` & overflow-safe `mid`',
      },
      explanation: {
        vi: 'Binary Search không chỉ dùng trên mảng đã sắp xếp — nó giải **mọi hàm đơn điệu `False, False, ..., True, True`**! Chọn đúng 1 khuôn bất biến sẽ diệt sạch bug off-by-one.',
        en: 'Binary Search applies to **any monotonic predicate `False, ..., False, True, ..., True`**, not just sorted arrays. Locking one interval invariant eliminates off-by-one bugs.',
      },
      bullets: [
        {
          vi: '**Khuôn 1 — Đoạn đóng `[lo, hi]` (`while lo <= hi:`):** Ứng viên còn nằm trong cả 2 đầu mút. Luôn cập nhật `lo = mid + 1` hoặc `hi = mid - 1` (đảm bảo kích thước thu hẹp tối thiểu 1 mỗi vòng → không bao giờ lặp vô hạn!). Dùng cho tìm chính xác phần tử.',
          en: '**Template 1 — Closed `[lo, hi]` (`while lo <= hi:`):** Both endpoints are active candidates. Always move `lo = mid + 1` or `hi = mid - 1` (strictly shrinking, zero infinite loops).',
        },
        {
          vi: '**Khuôn 2 — Nửa mở `[lo, hi)` (`while lo < hi:`, tìm `first True`):** Đặt `hi = len(arr)` (ngoài biên 1 ô!). Nếu `ok(mid)` thì giữ `hi = mid` (có thể là đáp án đầu tiên), ngược lại `lo = mid + 1`. Kết thúc khi `lo == hi` đúng bằng `bisect_left`!',
          en: '**Template 2 — Half-open `[lo, hi)` (`while lo < hi:`, lower bound / `first True`):** Start `hi = len(arr)`. When `ok(mid)`, set `hi = mid`; else `lo = mid + 1`. Terminates at `lo == hi` — matching Python’s `bisect_left`!',
        },
        {
          vi: '**Chống tràn số nguyên `mid = lo + (hi - lo) // 2`:** Trong Python `int` có độ lớn tùy ý nên `(lo + hi) // 2` không tràn; **NHƯNG** trong C++/Java/Go/Rust với `int32`, `lo + hi` khi cả hai > `2^30` sẽ tràn thành **số âm** (bug nổi tiếng trong `java.util.Arrays.binarySearch` suốt 9 năm!). Viết `lo + (hi - lo) // 2` là thói quen Senior mọi ngôn ngữ.',
          en: '**Overflow-safe `mid = lo + (hi - lo) // 2`:** Python arbitrary-precision ints never overflow `(lo + hi) // 2`, **but** fixed 32-bit `int`s in C++/Java/Go/Rust wrap negative when `lo + hi ≥ 2^31` (famous 9-year JDK bug!). Always prefer `lo + (hi - lo) // 2`.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tìm `first index` thỏa `pred(i) == True` → dùng nửa mở `[lo, hi)` (`while lo < hi`), `mid` làm tròn xuống (`lo + (hi - lo) // 2`).',
      en: 'Finding the **first `True`** → half-open `[lo, hi)` (`while lo < hi`) with floor `mid`.',
    },
    {
      vi: 'Tìm `last index` thỏa `pred(i) == True` → dùng `mid = lo + (hi - lo + 1) // 2` (làm tròn LÊN!) khi có nhánh `lo = mid`, để tránh kẹt vô hạn khi `hi == lo + 1`!',
      en: 'Finding the **last `True`** with `lo = mid` → MUST use ceiling `mid = lo + (hi - lo + 1) // 2` so `hi == lo + 1` never loops forever!',
    },
    {
      vi: 'Luôn dùng `bisect.bisect_left` / `bisect_right` trong Python khi tra mảng sorted thay vì gõ lại tay nếu interviewer cho phép.',
      en: 'Prefer Python’s battle-tested `bisect_left` / `bisect_right` when standard helpers are allowed.',
    },
    {
      vi: 'Thấy "sort theo 2 tiêu chí" hoặc "Radix Sort" → bắt buộc chọn thuật toán Stable (Merge Sort / Timsort / right-to-left Counting Sort).',
      en: 'Multi-key sorts and Radix Sort require **stability** (Merge Sort, Timsort, or right-to-left Counting Sort).',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Thuật toán Sort', en: 'Algorithm' },
      { vi: 'Best / Avg / Worst', en: 'Best / Avg / Worst' },
      { vi: 'Aux Space & Stable?', en: 'Aux Space & Stable?' },
    ],
    rows: [
      { label: 'Timsort / Powersort', metric: 'O(n) / O(n log n) / O(n log n)', note: { vi: 'O(n) aux · **Stable** (mặc định Python)', en: 'O(n) aux · **Stable** (Python built-in)' } },
      { label: 'Merge Sort', metric: 'O(n log n) cả 3', note: { vi: 'O(n) aux (O(1) linked list) · **Stable**', en: 'O(n) aux (O(1) linked list) · **Stable**' } },
      { label: 'QuickSort (3-way rand)', metric: 'O(n) dup / O(n log n) / O(n²)', note: { vi: 'O(log n) stack · Không stable', en: 'O(log n) stack · Unstable' } },
      { label: 'Heap Sort', metric: 'O(n log n) cả 3', note: { vi: 'O(1) aux · Không stable, cache kém', en: 'O(1) aux · Unstable, poor cache locality' } },
      { label: 'Insertion Sort', metric: 'O(n) / O(n²) / O(n²)', note: { vi: 'O(1) aux · **Stable** (thắng ở `n ≤ 32`)', en: 'O(1) aux · **Stable** (fastest for `n ≤ 32`)' } },
      { label: 'Counting Sort', metric: 'O(n + k) cả 3', note: { vi: 'O(n + k) aux · **Stable** nếu duyệt ngược', en: 'O(n + k) aux · **Stable** if right-to-left' } },
      { label: 'Radix Sort (LSD)', metric: 'O(d·(n + b)) cả 3', note: { vi: 'O(n + b) aux · **Stable**, vượt rào `Ω(n log n)`', en: 'O(n + b) aux · **Stable**, non-comparison' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: '3-Way Dutch National Flag Partition (Sort Colors / QuickSort)', en: '3-Way Dutch National Flag Partition' },
      complexity: 'O(n) time, O(1) space',
      code: `def dutch_flag_partition(nums: list[int], pivot: int) -> tuple[int, int]:
    # Invariant:
    #   nums[0..lt-1]   < pivot
    #   nums[lt..i-1]  == pivot
    #   nums[i..gt]     unexamined
    #   nums[gt+1..n-1] > pivot
    lt, i, gt = 0, 0, len(nums) - 1
    while i <= gt:
        if nums[i] < pivot:
            nums[lt], nums[i] = nums[i], nums[lt]
            lt += 1
            i += 1
        elif nums[i] > pivot:
            nums[i], nums[gt] = nums[gt], nums[i]
            gt -= 1  # DO NOT increment i: swapped element is unexamined!
        else:
            i += 1
    return lt, gt`,
    },
    {
      title: { vi: 'Khuôn `first_true` nửa mở `[lo, hi)` (Binary Search on Answer)', en: 'Half-open `[lo, hi)` `first_true` template' },
      complexity: 'O(log(hi - lo) · check)',
      code: `def first_true(lo: int, hi_exclusive: int, ok) -> int:
    # Requires monotonic ok: False, False, ..., True, True
    lo_cur, hi_cur = lo, hi_exclusive
    while lo_cur < hi_cur:
        mid = lo_cur + (hi_cur - lo_cur) // 2  # overflow-safe in every language
        if ok(mid):
            hi_cur = mid       # keep mid as candidate
        else:
            lo_cur = mid + 1   # discard mid and everything left
    return lo_cur              # equals hi_exclusive if no True exists`,
      explanation: {
        vi: 'Không có nhánh `else` rối rắm: chỉ cần xác định hàm `ok(x)` đơn điệu rồi gọi `first_true`. Khi `ok(mid)` đúng, `mid` vẫn có thể là vị trí đầu tiên nên gán `hi = mid`.',
        en: 'Wrap any monotonic feasibility check into `ok(x)` and call `first_true`. Because `mid` might be the earliest `True`, shrink via `hi = mid` without subtracting 1.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Tăng `i += 1` ở nhánh `nums[i] > pivot` trong Dutch National Flag — bỏ sót không kiểm tra phần tử vừa swap từ `gt` về!',
      en: 'Incrementing `i` after swapping with `gt` in Dutch National Flag — skips inspecting the newly arrived element.',
    },
    {
      vi: 'Dùng `mid = lo + (hi - lo) // 2` kèm `lo = mid` (không `+1`) → lặp vô hạn mãi mãi khi `hi == lo + 1`!',
      en: 'Pairing floor `mid` with `lo = mid` — loops infinitely the moment `hi == lo + 1`!',
    },
    {
      vi: 'Quên đặt `hi = len(nums)` (mà đặt `len(nums) - 1`) trong khuôn `[lo, hi)` khiến hàm không bao giờ trả được vị trí chèn cuối mảng.',
      en: 'Initializing `hi = len(nums) - 1` in half-open `[lo, hi)`, making it impossible to return the past-the-end index.',
    },
    {
      vi: 'Khẳng định Heap Sort nhanh hơn QuickSort trong thực tế vì đảm bảo `O(n log n)` — thực tế Heap Sort nhảy `2i+1` xa dần gây cache miss nên chậm hơn 2–4× QuickSort/Timsort!',
      en: 'Assuming Heap Sort beats QuickSort in practice — heap parent/child jumps destroy cache locality, often running 2–4× slower.',
    },
  ],
  quickCheck: [
    {
      id: 'sb-q1',
      question: {
        vi: 'Chứng minh ngắn gọn vì sao không thuật toán comparison sort nào phá vỡ được cận `Ω(n log n)`?',
        en: 'Briefly prove why no comparison sort can beat `Ω(n log n)` in the worst case.',
      },
      answer: {
        vi: 'Mọi phép so sánh tách tập hoán vị làm đôi nên cây quyết định cao `h` có tối đa `2^h` lá. Để phân biệt đủ `n!` hoán vị: `2^h ≥ n! ⇒ h ≥ log₂(n!) = Ω(n log n)`.',
        en: 'Each binary comparison yields at most 2 outcomes, so height `h` separates at most `2^h` leaves. Covering `n!` permutations demands `2^h ≥ n! ⇒ h ≥ log₂(n!) = Ω(n log n)`.',
      },
    },
    {
      id: 'sb-q2',
      question: {
        vi: 'Tại sao dùng `(lo + hi) // 2` trong Java/C++ lại là bug nổi tiếng dù đúng với Python?',
        en: 'Why is `(lo + hi) / 2` a notorious bug in C++/Java even though Python never overflows it?',
      },
      answer: {
        vi: 'Với `int32` có dấu, nếu `lo + hi ≥ 2^31`, tổng bị tràn số âm gây truy cập ngoài biên / exception. Viết `lo + (hi - lo) // 2` giữ giá trị trung gian nằm gọn trong `[0, hi]`.',
        en: 'In signed 32-bit ints, `lo + hi ≥ 2^31` wraps negative and throws out-of-bounds. `lo + (hi - lo) / 2` keeps intermediate values strictly inside `[0, hi]`.',
      },
    },
    {
      id: 'sb-q3',
      question: {
        vi: 'Khi nào QuickSort 2-way rơi xuống `O(n²)` dù đã chọn pivot ngẫu nhiên?',
        en: 'When does randomized 2-way QuickSort still degrade to `O(n²)`?',
      },
      answer: {
        vi: 'Khi mảng chứa **tất cả hoặc rất nhiều phần tử giống hệt nhau** — 2-way dồn toàn bộ bằng nhau về 1 phía; 3-way Dutch National Flag sửa triệt để thành `O(n)`.',
        en: 'When the array has **all or mostly duplicate keys** — 2-way skews partitions completely; 3-way Dutch National Flag fixes it down to `O(n)`.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'VisuAlgo — Sorting (Comparison & Radix)',
      authorOrSource: 'NUS VisuAlgo',
      kind: 'visualizer',
      url: 'https://visualgo.net/en/sorting',
      sectionHint: {
        vi: 'So sánh hoạt ảnh 3-way QuickSort, Merge Sort, Counting Sort & Radix Sort',
        en: 'Compare step animations for Merge, 3-way Quick, Counting, and Radix Sort',
      },
      whyRead: {
        vi: 'Nhìn rõ sự khác biệt giữa cách tách 3 vùng trên mảng nhiều trùng lặp và số pass ổn định của LSD Radix.',
        en: 'Contrast duplicate-heavy partition skew against 3-way Dutch Flag and watch stable LSD Radix passes execute.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'Python Sorting HOW TO',
      authorOrSource: 'Python Official Docs',
      kind: 'docs',
      url: 'https://docs.python.org/3/howto/sorting.html',
      sectionHint: {
        vi: 'Mục Sort Stability and Complex Sorts & Key Functions',
        en: 'Sort Stability and Complex Sorts & Key Functions sections',
      },
      whyRead: {
        vi: 'Nắm bảo đảm stability chính thức của Python và cách viết đa tiêu chí bằng tuple key hoặc 2 lần `sort()`.',
        en: 'Verify Python’s official stability guarantee and master Decorate-Sort-Undecorate tuple keys.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Python `bisect` — Array Bisection Algorithm',
      authorOrSource: 'Python Official Docs',
      kind: 'docs',
      url: 'https://docs.python.org/3/library/bisect.html',
      sectionHint: {
        vi: 'So sánh ngữ nghĩa `bisect_left` vs `bisect_right` và mục Searching Sorted Lists',
        en: '`bisect_left` vs `bisect_right` semantics and Searching Sorted Lists recipes',
      },
      whyRead: {
        vi: 'Đọc rõ hợp đồng `[lo, hi)` của thư viện chuẩn để dùng đúng ranh giới khi tìm giá trị `<`, `<=`, `>`, `>=`.',
        en: 'Lock down exact half-open invariants for `<`, `<=`, `>`, and `>=` queries using `bisect`.',
      },
      estimatedTime: '12 min',
      level: 'reference',
    },
    {
      title: 'Tech Interview Handbook — Sorting & Searching',
      authorOrSource: 'Yangshun Tay',
      kind: 'blog',
      url: 'https://www.techinterviewhandbook.org/algorithms/sorting-searching/',
      sectionHint: {
        vi: 'Bảng trade-off các thuật toán sort & góc nhìn phỏng vấn Binary Search',
        en: 'Sorting trade-off summary and Binary Search corner cases',
      },
      whyRead: {
        vi: 'Rà soát nhanh những edge case Binary Search hay bị đánh rớt (mảng xoay, duplicates, miền rỗng).',
        en: 'Drill the exact Binary Search corner cases interviewers test (rotated arrays, duplicates, empty bounds).',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
  ],
  resourceIds: ['py-sorting-howto', 'py-bisect', 'binary-search-invariant', 'visualgo'],
};
