import { defineWeek, type DsaLesson } from '@/content/schema';

export const week04 = defineWeek<DsaLesson>({
  week: 4,
  phase: 1,
  title: {
    vi: 'Stack & Binary Search',
    en: 'Stack & Binary Search',
  },
  subtitle: {
    vi: 'Làm chủ monotonic stack và duy nhất một bất biến cho binary search.',
    en: 'Master monotonic stacks and the single binary-search invariant.',
  },
  shortLabel: {
    vi: 'Stack & Binary Search',
    en: 'Stack & Binary Search',
  },
  topicKey: 'Stack & Binary Search',
  focusPatterns: [
    'Bracket / State Stack',
    'Monotonic Decreasing Stack',
    'Rotated Array BS',
    'Binary Search on Answer',
  ],
  prerequisites: [2],
  mindmap: { cx: 380, y: 222 },
  resourceIds: ['binary-search-invariant', 'monotonic-stack-guide', 'tih-stack', 'py-bisect', 'vnoi-wiki'],
  capsule: {
    title: {
      vi: 'SQL JOIN, GROUP BY & HAVING',
      en: 'SQL Joins, GROUP BY & HAVING',
    },
    category: 'DBMS / SQL',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Phân biệt INNER, LEFT, RIGHT, FULL OUTER và SELF JOIN kèm cách xử lý giá trị NULL.',
        en: 'Distinguish INNER, LEFT, RIGHT, FULL OUTER, and SELF JOIN with NULL handling.',
      },
      {
        vi: 'WHERE lọc dòng trước khi gom nhóm; HAVING lọc nhóm sau GROUP BY.',
        en: 'WHERE filters rows before aggregation; HAVING filters groups after GROUP BY.',
      },
      {
        vi: 'Thứ tự thực thi SQL: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.',
        en: 'Know execution order: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.',
      },
      {
        vi: 'Luyện câu tìm mức lương cao thứ 2 và tìm user chưa có đơn hàng nào.',
        en: 'Practice finding the 2nd highest salary and users with zero orders.',
      },
    ],
    interviewPrompt: {
      vi: 'Khác nhau giữa WHERE và HAVING là gì? LEFT JOIN trả về gì khi bảng bên phải không có bản ghi khớp?',
      en: 'What is the difference between WHERE and HAVING, and how does LEFT JOIN behave when the right table has no match?',
    },
    resourceIds: ['sqlbolt'],
  },
  theory: {
    readMinutes: 18,
    diagramKey: 3,
    mentalModel: {
      vi: 'Stack (LIFO) giải quyết những bài mà câu trả lời của phần tử cũ phải "chờ" phần tử mới xuất hiện (ngoặc đóng, nhiệt độ cao hơn tiếp theo). Binary Search không chỉ để tìm trong mảng sort — nó tìm ranh giới Đúng/Sai đầu tiên trên mọi không gian đơn điệu.',
      en: 'Stack (LIFO) handles elements waiting for a matching future event (brackets, next greater). Binary Search is broader than sorted lookup: it finds the first True/False boundary in any monotonic space.',
    },
    analogy: {
      vi: 'Stack giống chồng đĩa: cái đặt sau cùng được lấy ra đầu tiên. Binary Search giống mở từ điển ở chính giữa: chỉ cần biết từ cần tìm nằm nửa trái hay nửa phải là vứt ngay được 50% số trang.',
      en: 'A Stack is a pile of plates (last in, first out). Binary Search is opening a dictionary in the middle and discarding half the pages every step.',
    },
    diagramCaption: {
      vi: 'Bên trái: Monotonic Stack đẩy các chỉ số nhỏ hơn ra ngay khi gặp giá trị lớn hơn; bên phải: Binary Search thu hẹp khoảng [lo..hi] còn một nửa sau mỗi bước.',
      en: 'Left: Monotonic Stack pops smaller indices when a taller value arrives; right: Binary Search halves [lo..hi] each iteration.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Cặp ngoặc lồng nhau, biểu thức RPN, hoàn tác trạng thái gần nhất',
          en: 'Nested brackets, RPN eval, or undo recent state',
        },
        pattern: 'Standard Stack (LIFO)',
        complexity: 'O(n) / O(n)',
        why: {
          vi: 'Phần tử mở gần nhất luôn phải được xử lý đầu tiên.',
          en: 'Most recent opener must match the next closer.',
        },
      },
      {
        signal: {
          vi: 'Phần tử lớn/nhỏ hơn gần nhất bên phải hoặc trái (histogram, nhiệt độ)',
          en: 'Next greater or smaller element / rectangle span',
        },
        pattern: 'Monotonic Stack (indices)',
        complexity: 'O(n) / O(n)',
        why: {
          vi: 'Mỗi chỉ số chỉ push và pop tối đa đúng 1 lần → khấu hao O(n).',
          en: 'Every index is pushed and popped at most once → amortized O(n).',
        },
      },
      {
        signal: {
          vi: 'Tìm vị trí chính xác, `lower_bound` hoặc mảng xoay vòng (rotated)',
          en: 'Exact lookup, `lower_bound`, or rotated sorted array',
        },
        pattern: 'Binary Search',
        complexity: 'O(log n) / O(1)',
        why: {
          vi: 'Mỗi bước luôn giữ lại nửa chứa đáp án và loại bỏ 50% còn lại.',
          en: 'Each step keeps the valid half and discards the other 50%.',
        },
      },
      {
        signal: {
          vi: '"Tìm tốc độ / dung lượng nhỏ nhất để hoàn thành <= H giờ"',
          en: '"Minimize max / find smallest feasible X"',
        },
        pattern: 'Binary Search on Answer',
        complexity: 'O(n log R) / O(1)',
        why: {
          vi: 'Hàm kiểm tra `ok(mid)` có dạng đơn điệu `False, False, True, True...`',
          en: 'Feasibility predicate is monotonic: `F, F, T, T...`',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Binary Search theo đáp án (First True trong [lo, hi])',
        en: 'Binary Search on Answer (First True in [lo, hi])',
      },
      code: `def min_feasible(lo: int, hi: int, ok) -> int:
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if ok(mid):
            hi = mid      # mid works; try smaller
        else:
            lo = mid + 1  # mid too small; discard left
    return lo`,
    },
    dryRun: {
      input: 'lo=1, hi=8, ok(x) = (x >= 5)',
      steps: [
        {
          vi: 'mid=4 → ok(4)=False → loại [1..4], đặt lo=5.',
          en: 'mid=4 → ok(4)=False → discard [1..4], set lo=5.',
        },
        {
          vi: 'mid=6 → ok(6)=True → giữ mid, đặt hi=6.',
          en: 'mid=6 → ok(6)=True → keep mid, set hi=6.',
        },
        {
          vi: 'mid=5 → ok(5)=True → đặt hi=5 → lo==hi==5, dừng.',
          en: 'mid=5 → ok(5)=True → set hi=5 → lo==hi==5, done.',
        },
      ],
      output: '5',
    },
    pitfalls: [
      {
        vi: 'Vòng lặp vô hạn khi dùng `while lo < hi` với `mid` làm tròn xuống mà lại gán `lo = mid` thay vì `lo = mid + 1`.',
        en: 'Infinite loop when using `while lo < hi` with floor `mid` and `lo = mid` instead of `lo = mid + 1`.',
      },
      {
        vi: 'Lưu giá trị vào Monotonic Stack thay vì lưu chỉ số `index` khi đề cần khoảng cách (như Daily Temperatures / Histogram).',
        en: 'Pushing values instead of indices onto a Monotonic Stack when distance or width is needed.',
      },
      {
        vi: 'Quên kiểm tra `if stack:` trước khi gọi `stack[-1]` hoặc `stack.pop()`, và quên các phần tử còn sót trên stack khi hết mảng.',
        en: 'Peeking `stack[-1]` without checking `if stack:`, or ignoring leftover elements still on the stack after the loop.',
      },
      {
        vi: 'Trong Binary Search mảng xoay, dùng `<` thay vì `<=` khi kiểm tra `nums[lo] <= nums[mid]` (hỏng khi mảng con còn đúng 2 phần tử, `lo == mid`).',
        en: 'In rotated Binary Search, writing `nums[lo] < nums[mid]` instead of `<=`, which breaks when `lo == mid` (2-element window).',
      },
    ],
    deepDiveSections: [
      {
        id: 'w3-standard-stack',
        title: {
          vi: 'Ngăn xếp LIFO & Ghép cặp trạng thái (MinStack)',
          en: 'Standard Stack LIFO & State Matching',
        },
        explanation: {
          vi: 'Trong Python, bạn dùng ngay `list` làm Stack vì `append()` và `pop()` ở cuối mảng đều là O(1) khấu hao. Stack là lựa chọn số 1 khi một cấu trúc có tính **lồng nhau** (Last-In, First-Out): ngoặc mở gần nhất phải được đóng đầu tiên, lệnh gọi hàm mới nhất hoàn tất đầu tiên, hoặc bạn cần nhớ thêm siêu dữ liệu đi kèm mỗi tầng (như giá trị nhỏ nhất tại đúng thời điểm push).',
          en: 'In Python, a plain `list` is an ideal Stack because tail `append()` and `pop()` are amortized O(1). Use a Stack whenever events are **nested** (LIFO): the most recently opened bracket must close first, or each pushed state needs to remember a snapshot (like the running minimum at that exact depth).',
        },
        bullets: [
          {
            vi: 'Valid Parentheses: map ngoặc đóng → ngoặc mở (`{")": "(", "]": "[", "}": "{"}`). Khi gặp ngoặc đóng, kiểm tra ngay `not stack or stack.pop() != match[ch]`. Cuối vòng lặp, **bắt buộc** trả về `not stack` (kẻo `"((("` lại trả `True`!).',
            en: 'Valid Parentheses: map closer → opener. On a closer, verify `stack and stack.pop() == match[ch]`. At the end, always return `not stack` (so `"((("` returns `False`!).',
          },
          {
            vi: 'MinStack với `getMin()` trong **O(1)**: mỗi phần tử push vào stack là một tuple `(val, curr_min)`, trong đó `curr_min = min(val, stack[-1][1])`. Khi pop, giá trị min trước đó tự động hiện lại nguyên vẹn — không cần quét lại stack, cũng không cần đồng bộ hai mảng rời.',
            en: 'O(1) `MinStack`: store `(val, curr_min)` tuples on a single stack (or maintain a parallel aux min-stack). On `pop()`, the prior minimum automatically surfaces with zero rescanning.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi ô trong Stack có thể mang theo cả "bối cảnh lịch sử" tại thời điểm nó được đẩy vào (như `curr_min` hoặc chuỗi prefix) bằng một tuple gọn nhẹ.',
          en: 'Every Stack frame can snapshot the historical invariant at push time (e.g., `curr_min` or an outer prefix) inside a lightweight tuple.',
        },
        codeExample: {
          title: {
            vi: 'MinStack O(1) cho mọi thao tác bằng tuple stack',
            en: 'O(1) MinStack Using a Tuple Stack',
          },
          complexity: 'All ops O(1) · Space O(n)',
          code: `class MinStack:
    def __init__(self) -> None:
        self.st: list[tuple[int, int]] = []  # (value, min_so_far)

    def push(self, val: int) -> None:
        curr_min = val if not self.st else min(val, self.st[-1][1])
        self.st.append((val, curr_min))

    def pop(self) -> None:
        self.st.pop()

    def top(self) -> int:
        return self.st[-1][0]

    def getMin(self) -> int:
        return self.st[-1][1]`,
        },
      },
      {
        id: 'w3-monotonic-stack',
        title: {
          vi: 'Monotonic Stack — Giải mã bí quyết O(n)',
          en: 'Monotonic Stack Pattern',
        },
        explanation: {
          vi: 'Monotonic Stack duy trì các phần tử trong stack luôn **đơn điệu tăng** hoặc **đơn điệu giảm**. Bất cứ khi nào gặp phần tử mới phá vỡ tính đơn điệu, ta liên tục `pop()` các phần tử cũ đang "chờ" — bởi chính phần tử mới này là câu trả lời "lớn hơn/nhỏ hơn đầu tiên bên phải" của chúng!',
          en: 'A Monotonic Stack keeps its elements strictly increasing or decreasing. Whenever a new element breaks the monotonic order, you `pop()` older waiting elements — because this incoming element is literally their "first greater/smaller to the right"!',
        },
        bullets: [
          {
            vi: '**Tại sao phải lưu chỉ số `index` chứ không lưu giá trị?** Vì từ `idx` bạn luôn lấy lại được giá trị `nums[idx]` trong O(1), ĐỒNG THỜI tính ngay được khoảng cách / bề rộng `i - idx` (bắt buộc cho Daily Temperatures và Largest Rectangle in Histogram).',
            en: '**Why push indices instead of values?** Given `idx`, you still have the value via `nums[idx]` in O(1), PLUS you can immediately compute distance/width `i - idx` (required for Daily Temperatures and Largest Rectangle in Histogram).',
          },
          {
            vi: '**Chọn chiều nào?** Tìm Next **Greater** → dùng stack **giảm dần** (gặp số lớn hơn thì pop số nhỏ). Tìm Next **Smaller** → dùng stack **tăng dần** (gặp số nhỏ hơn thì pop số lớn).',
            en: '**Which direction?** Next **Greater** → maintain a **decreasing** stack (pop smaller values when a bigger one arrives). Next **Smaller** → maintain an **increasing** stack.',
          },
          {
            vi: 'Chứng minh O(n): mỗi chỉ số `0..n-1` được `push` đúng 1 lần và `pop` tối đa 1 lần. Dù có vòng `while` lồng trong `for`, tổng số lần push + pop không bao giờ vượt `2n` → O(n) khấu hao.',
            en: 'O(n) proof: every index `0..n-1` is pushed exactly once and popped at most once. Despite the inner `while`, total push + pop work never exceeds `2n` → amortized O(n).',
          },
        ],
        keyInsight: {
          vi: 'Hãy đọc Monotonic Stack như một "phòng chờ": các chỉ số ngồi đợi trong stack đều đang chờ người đầu tiên cao hơn (hoặc thấp hơn) bước vào để được giải quyết.',
          en: 'Think of a Monotonic Stack as a waiting room: every index sits inside waiting for the first taller (or shorter) arrival to resolve it.',
        },
        codeExample: {
          title: {
            vi: 'Daily Temperatures & Next Greater Element (Full Template)',
            en: 'Daily Temperatures — Full Monotonic Stack Template',
          },
          complexity: 'Time O(n) · Space O(n)',
          code: `def daily_temperatures(temps: list[int]) -> list[int]:
    ans = [0] * len(temps)
    stack: list[int] = []  # monotonic decreasing stack of INDICES

    for i, t in enumerate(temps):
        while stack and t > temps[stack[-1]]:
            prev_idx = stack.pop()
            ans[prev_idx] = i - prev_idx
        stack.append(i)

    # Anything left in stack has no warmer future day -> ans stays 0
    return ans`,
        },
      },
      {
        id: 'w3-binary-search-invariant',
        title: {
          vi: 'Bất biến thống nhất của Binary Search (`lo <= hi` vs `lo < hi`)',
          en: 'Binary Search Unified Invariant',
        },
        explanation: {
          vi: 'Lỗi sai kinh điển khi viết Binary Search là nhớ vẹt dấu `<`, `<=`, `hi = mid - 1` hay `hi = mid` mà không hiểu **ý nghĩa của đoạn tìm kiếm `[lo..hi]`**. Chỉ cần phân biệt rành mạch đúng 2 khuôn mẫu sau là bạn không bao giờ bị off-by-one hay lặp vô hạn nữa.',
          en: 'Most Binary Search bugs come from memorizing `<` vs `<=` without defining the invariant on `[lo..hi]`. Mastering these two exact forms eliminates off-by-one errors and infinite loops permanently.',
        },
        bullets: [
          {
            vi: 'Khuôn 1 — Tìm chính xác (`while lo <= hi`, đoạn đóng `[lo..hi]`): dừng khi khoảng rỗng (`lo > hi`). Vì `mid` đã được kiểm tra `== target`, cả hai nhánh đều **loại bỏ `mid`**: `lo = mid + 1` và `hi = mid - 1`.',
            en: 'Form 1 — Exact lookup (`while lo <= hi`, closed `[lo..hi]`): stops when empty (`lo > hi`). Since `mid` was already tested against `target`, both branches exclude `mid`: `lo = mid + 1` and `hi = mid - 1`.',
          },
          {
            vi: 'Khuôn 2 — Tìm ranh giới `lower_bound` (`while lo < hi`, nửa mở hoặc hội tụ `[lo..hi]`): giữ ứng viên hợp lệ lại bằng `hi = mid` (không trừ 1!), loại nhánh sai bằng `lo = mid + 1`. Khi kết thúc, `lo == hi` là chỉ số **đầu tiên** thỏa điều kiện!',
            en: 'Form 2 — Boundary / `lower_bound` (`while lo < hi`): keep a valid candidate via `hi = mid`, discard invalid left via `lo = mid + 1`. Terminates at `lo == hi`, the **first** index satisfying the predicate.',
          },
          {
            vi: 'Trong Python `bisect`: `bisect_left(a, x)` trả về vị trí đầu tiên `>= x` (để chèn bên trái các phần tử bằng `x`); `bisect_right(a, x)` trả về vị trí đầu tiên `> x`. Số lần xuất hiện của `x` trong mảng sort là `bisect_right(a, x) - bisect_left(a, x)`!',
            en: 'Python `bisect` module: `bisect_left(a, x)` finds the first index `>= x`; `bisect_right(a, x)` finds the first index `> x`. Count of `x` in a sorted list is simply `bisect_right(a, x) - bisect_left(a, x)`.',
          },
          {
            vi: 'Overflow-safe `mid = lo + (hi - lo) // 2`: Python hỗ trợ số nguyên lớn không tràn, nhưng viết dạng này là thói quen tốt nếu phỏng vấn chuyển sang C++/Java.',
            en: 'Overflow-safe `mid = lo + (hi - lo) // 2`: Python ints never overflow, yet writing this form shows solid engineering habit across C++/Java interviews.',
          },
        ],
        keyInsight: {
          vi: 'Với `mid = lo + (hi - lo) // 2` (làm tròn xuống), chỉ ghép `hi = mid` với `lo = mid + 1` — TUYỆT ĐỐI không ghép `lo = mid` kẻo khi `hi = lo + 1` sẽ lặp mãi mãi tại `mid == lo`.',
          en: 'With floor division `mid = lo + (hi - lo) // 2`, always pair `hi = mid` with `lo = mid + 1` — never `lo = mid`, or a 2-element interval loops forever.',
        },
        complexityTable: [
          {
            operation: 'Exact search (lo <= hi)',
            average: 'O(log n)',
            worst: 'O(log n)',
            note: {
              vi: 'Đoạn đóng; cả 2 nhánh loại mid (±1)',
              en: 'Closed interval; both branches discard mid (±1)',
            },
          },
          {
            operation: 'lower_bound / bisect_left',
            average: 'O(log n)',
            worst: 'O(log n)',
            note: {
              vi: 'Tìm phần tử đầu tiên >= target (lo < hi)',
              en: 'First index where a[i] >= target',
            },
          },
          {
            operation: 'upper_bound / bisect_right',
            average: 'O(log n)',
            worst: 'O(log n)',
            note: {
              vi: 'Tìm phần tử đầu tiên > target',
              en: 'First index where a[i] > target',
            },
          },
          {
            operation: 'BS on Answer (range R, check n)',
            average: 'O(n log R)',
            worst: 'O(n log R)',
            note: {
              vi: 'R = hi - lo là biên đáp án; check tốn O(n)',
              en: 'R = hi - lo answer span; O(n) feasibility check',
            },
          },
        ],
        codeExample: {
          title: {
            vi: 'Exact Lookup vs Lower Bound & Dùng bisect chuẩn Python',
            en: 'Exact Search vs Lower Bound & Python bisect',
          },
          complexity: 'Time O(log n) · Space O(1)',
          code: `from bisect import bisect_left, bisect_right

def binary_search_exact(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

def lower_bound(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)  # note hi = len(nums) if target > all elements
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo

# Count occurrences of target in sorted nums:
# freq = bisect_right(nums, target) - bisect_left(nums, target)`,
        },
      },
      {
        id: 'w3-bs-answer-rotated',
        title: {
          vi: 'Binary Search trên không gian đáp án & Mảng xoay (Rotated Array)',
          en: 'Binary Search on Answer & Rotated Arrays',
        },
        explanation: {
          vi: 'Ở mức phỏng vấn Medium, Binary Search hiếm khi bảo "tìm x trong mảng đã sort". Hai biến thể phổ biến nhất là: (A) **Binary Search on Answer** — tìm giá trị `x` nhỏ nhất/lớn nhất sao cho hàm kiểm tra đơn điệu `ok(x)` có chuỗi giá trị `[F, F, F, T, T, T]`; và (B) **Rotated Sorted Array** — mảng bị xoay quanh một trục, nhưng sau khi cắt tại `mid`, **ít nhất một trong hai nửa** chắc chắn vẫn được sắp xếp!',
          en: 'At interview level, Binary Search rarely says "find x in a sorted array." The top two upgrades are: (A) **Binary Search on Answer** — finding the first `True` in a monotonic feasibility domain `[F, F, F, T, T, T]`; and (B) **Rotated Sorted Array** — even after rotation, splitting at `mid` guarantees **at least one half** remains sorted!',
        },
        bullets: [
          {
            vi: 'Dấu hiệu BS trên đáp án: "tốc độ ăn chuối nhỏ nhất (Koko)", "sức chở tàu nhỏ nhất để giao trong D ngày", "tách mảng để tổng lớn nhất nhỏ nhất". Chỉ cần tự hỏi: *"Nếu X làm được, mọi X+1 có làm được không?"* Nếu CÓ → BS trên đáp án!',
            en: 'BS-on-Answer triggers: "minimum eating speed (Koko)", "smallest ship capacity within D days", "minimize the largest subarray sum". Ask: *"If speed X works, does X+1 also work?"* If yes, binary search the answer space!',
          },
          {
            vi: 'Trong Rotated Sorted Array (các phần tử phân biệt): kiểm tra `nums[lo] <= nums[mid]`. Nếu đúng thì nửa trái `[lo..mid]` đã sort — ta kiểm tra dễ dàng xem `target` có nằm trong `[nums[lo], nums[mid])` không. Nếu không thì nửa phải `[mid..hi]` chắc chắn đã sort!',
            en: 'Rotated Sorted Array (distinct values): check `nums[lo] <= nums[mid]`. If true, left half `[lo..mid]` is sorted — test if `target` lies inside `[nums[lo], nums[mid])`. Otherwise right half `[mid..hi]` is guaranteed sorted!',
          },
          {
            vi: 'Chú ý dấu `<=` ở `nums[lo] <= nums[mid]`: khi cửa sổ còn đúng 2 phần tử `[3, 1]`, `lo = 0, hi = 1` nên `mid = 0 == lo`. Nếu viết `<` sẽ bị rẽ nhầm sang nhánh phải!',
            en: 'Critical `<=` in `nums[lo] <= nums[mid]`: on a 2-element slice `[3, 1]`, `mid == lo`, so `<` misclassifies which half is sorted.',
          },
        ],
        keyInsight: {
          vi: 'Binary Search không cần dữ liệu đầu vào đã sắp xếp — nó chỉ cần một quy tắc chặt bỏ được chắc chắn 50% không gian tìm kiếm ở mỗi bước.',
          en: 'Binary Search does not require a sorted input array — it only requires a predicate that safely eliminates half the search space every step.',
        },
        codeExample: {
          title: {
            vi: 'Search in Rotated Sorted Array (xác định nửa đã sort)',
            en: 'Search in Rotated Sorted Array',
          },
          complexity: 'Time O(log n) · Space O(1)',
          code: `def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid

        # Left half [lo..mid] is sorted (<= handles lo == mid)
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        # Otherwise right half [mid..hi] is sorted
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w3-q1',
        quote: {
          vi: 'Chỉ cần một khung Binary Search duy nhất: xác định đúng khoảng tìm kiếm `[left, right]`, viết hàm `condition(mid)` đơn điệu, và trả về `left` là giá trị nhỏ nhất thỏa mãn.',
          en: 'One template covers almost every Binary Search problem: correctly define the search space `[left, right]`, write a monotonic `condition(mid)`, and return `left` as the minimal value satisfying it.',
        },
        takeaway: {
          vi: 'Chuyển đổi mọi bài "min/max khả thi" về đúng khung `while lo < hi` + hàm `ok(mid)`.',
          en: 'Translate any "minimize feasible X" prompt directly into `while lo < hi` plus `ok(mid)`.',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Python Powerful Ultimate Binary Search Template',
        url: 'https://leetcode.com/discuss/study-guide/786126/Python-Powerful-Ultimate-Binary-Search-Template.-Solved-many-problems',
        resourceId: 'binary-search-invariant',
      },
      {
        id: 'w3-q2',
        quote: {
          vi: 'Mỗi khi bài toán yêu cầu tìm phần tử gần nhất bên trái/phải lớn hơn hoặc nhỏ hơn phần tử hiện tại, hãy nghĩ ngay tới Monotonic Stack để giải quyết trong một lượt duyệt O(n).',
          en: 'Whenever a problem asks for the nearest greater or smaller element to the left or right, reach for a Monotonic Stack to resolve all queries in a single O(n) pass.',
        },
        takeaway: {
          vi: 'Gặp từ khóa "next warmer", "span", "largest rectangle" → luôn kiểm tra xem Monotonic Stack có áp dụng được không.',
          en: 'Triggers like "next warmer", "stock span", or "largest rectangle" immediately signal a Monotonic Stack.',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Comprehensive Guide & Template for Monotonic Stack',
        url: 'https://leetcode.com/discuss/study-guide/2347639/A-comprehensive-guide-and-template-for-monotonic-stack-based-problems',
        resourceId: 'monotonic-stack-guide',
      },
      {
        id: 'w3-q3',
        quote: {
          vi: 'Stack là cấu trúc hoàn hảo để mô hình hóa mọi quá trình lồng nhau, và trong Python đừng quên `bisect_left` / `bisect_right` để tránh tự viết lại các lỗi biên không đáng có.',
          en: 'Stacks naturally model nested LIFO processes, and Python’s `bisect_left` / `bisect_right` provide battle-tested binary search boundaries when standard lookup suffices.',
        },
        takeaway: {
          vi: 'Nhớ sự khác nhau giữa `bisect_left` (>=) và `bisect_right` (>) khi phỏng vấn dùng Python.',
          en: 'Know the exact contract of `bisect_left` (>=) vs `bisect_right` (>) — interviewers love clean stdlib usage.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Stack & Monotonic Stack Essentials',
        url: 'https://www.techinterviewhandbook.org/algorithms/stack/',
        resourceId: 'tih-stack',
      },
    ],
    miniQuiz: [
      {
        id: 'w3-quiz-1',
        question: {
          vi: 'Trong Monotonic Stack giải bài Daily Temperatures, tại sao đẩy `index` vào stack tốt hơn đẩy thẳng giá trị nhiệt độ `temp`?',
          en: 'In Daily Temperatures, why is pushing `index` onto the Monotonic Stack better than pushing the temperature value `temp`?',
        },
        answer: {
          vi: 'Vì khi tìm thấy ngày nóng hơn tại `i`, đề yêu cầu số ngày phải **chờ** là `i - prev_idx` chứ không phải giá trị nhiệt độ. Từ `prev_idx`, ta vẫn lấy được nhiệt độ `temps[prev_idx]` trong O(1), trong khi ngược lại từ giá trị nhiệt độ thì không thể suy ngược ra chỉ số ngày (nhất là khi nhiều ngày trùng nhiệt độ).',
          en: 'The output needs the wait distance `i - prev_idx`. Pushing the index gives you both the position AND the value (`temps[prev_idx]`) in O(1); pushing only the value loses positional information forever (especially with duplicate temperatures).',
        },
      },
      {
        id: 'w3-quiz-2',
        question: {
          vi: 'Với `lo = 0, hi = 1` và `mid = lo + (hi - lo) // 2`, chuyện gì xảy ra trong vòng `while lo < hi` nếu nhánh `else` bạn lỡ viết `lo = mid`?',
          en: 'With `lo = 0, hi = 1` and floor `mid = lo + (hi - lo) // 2`, what happens in `while lo < hi` if the `else` branch sets `lo = mid`?',
        },
        answer: {
          vi: '`mid` tính ra bằng `0`, đúng bằng `lo` hiện tại! Nếu nhánh `else` chạy `lo = mid`, thì `(lo, hi)` vẫn mãi là `(0, 1)` → **vòng lặp vô hạn (TLE)**. Với `mid` làm tròn xuống, phải luôn viết `lo = mid + 1` và `hi = mid`.',
          en: '`mid` floors down to `0`, which equals `lo`. Setting `lo = mid` leaves `(lo, hi)` stuck at `(0, 1)` forever → **infinite loop / TLE**. Floor `mid` must pair `lo = mid + 1` with `hi = mid`.',
        },
      },
      {
        id: 'w3-quiz-3',
        question: {
          vi: 'Cho mảng đã sắp xếp `a = [1, 2, 2, 2, 5]`. `bisect_left(a, 2)` và `bisect_right(a, 2)` lần lượt trả về chỉ số nào?',
          en: 'Given sorted `a = [1, 2, 2, 2, 5]`, what indices do `bisect_left(a, 2)` and `bisect_right(a, 2)` return?',
        },
        answer: {
          vi: '`bisect_left(a, 2) = 1` (vị trí đầu tiên có giá trị `>= 2`). `bisect_right(a, 2) = 4` (vị trí đầu tiên có giá trị `> 2`, trỏ vào phần tử `5`). Hiệu `4 - 1 = 3` chính là số lần xuất hiện của `2` trong mảng!',
          en: '`bisect_left(a, 2) = 1` (first index `>= 2`). `bisect_right(a, 2) = 4` (first index `> 2`, pointing at `5`). Their difference `4 - 1 = 3` is the exact count of `2`s in `a`!',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w3-valid-parentheses',
      day: 0,
      title: 'Valid Parentheses',
      difficulty: 'Easy',
      pattern: 'Matching Stack',
      leetcodeNum: 20,
      leetcodeUrl: 'https://leetcode.com/problems/valid-parentheses/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['list', 'dict'],
      hint: {
        vi: 'Push ngoặc mở. Khi gặp ngoặc đóng, kiểm tra stack không rỗng và đỉnh khớp qua map đóng -> mở.',
        en: 'Push opening brackets. On a closing bracket, check stack is non-empty and top matches via a close->open map.',
      },
      pythonTemplate: `def isValid(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return not stack`,
      edgeCases: [
        {
          vi: 'Bắt đầu bằng ngoặc đóng "]"',
          en: 'Starts with closing bracket "]"',
        },
        {
          vi: 'Còn dư ngoặc mở "(("',
          en: 'Unclosed opening brackets "(("',
        },
        {
          vi: 'Độ dài chuỗi lẻ',
          en: 'Odd string length',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w3-min-stack',
      day: 1,
      title: 'Min Stack',
      difficulty: 'Medium',
      pattern: 'Auxiliary Min Stack',
      leetcodeNum: 155,
      leetcodeUrl: 'https://leetcode.com/problems/min-stack/',
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['list'],
      hint: {
        vi: 'Duy trì một min_stack song song lưu giá trị nhỏ nhất tại hoặc dưới mỗi mức — mọi thao tác đều O(1).',
        en: 'Store a parallel min_stack where each slot records the minimum value at or below that height — O(1) for every op.',
      },
      pythonTemplate: `class MinStack:
    def __init__(self):
        self.stack = []
        self.min_stack = []

    def push(self, val: int) -> None:
        self.stack.append(val)
        curr_min = min(val, self.min_stack[-1] if self.min_stack else val)
        self.min_stack.append(curr_min)

    def pop(self) -> None:
        self.stack.pop()
        self.min_stack.pop()

    def top(self) -> int:
        return self.stack[-1]

    def getMin(self) -> int:
        return self.min_stack[-1]`,
      edgeCases: [
        {
          vi: 'Nhiều giá trị nhỏ nhất trùng nhau bị pop lần lượt',
          en: 'Duplicate minimums popped one at a time',
        },
        {
          vi: 'Số âm',
          en: 'Negative values',
        },
        {
          vi: 'Push lại sau khi stack rỗng',
          en: 'Push after stack becomes empty',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w3-daily-temperatures',
      day: 2,
      title: 'Daily Temperatures',
      difficulty: 'Medium',
      pattern: 'Monotonic Decreasing Stack',
      leetcodeNum: 739,
      leetcodeUrl: 'https://leetcode.com/problems/daily-temperatures/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['list', 'enumerate'],
      hint: {
        vi: 'Giữ index các ngày lạnh chưa giải quyết trong stack giảm dần. Pop khi gặp ngày ấm hơn hẳn và ghi (i - prev_i).',
        en: 'Keep indices of unresolved colder days in a decreasing stack. Pop whenever today is strictly warmer and record (i - prev_i).',
      },
      pythonTemplate: `def dailyTemperatures(temperatures: list[int]) -> list[int]:
    res = [0] * len(temperatures)
    stack = []  # indices of monotonically decreasing temps
    for i, temp in enumerate(temperatures):
        while stack and temp > temperatures[stack[-1]]:
            prev_i = stack.pop()
            res[prev_i] = i - prev_i
        stack.append(i)
    return res`,
      edgeCases: [
        {
          vi: 'Nhiệt độ giảm dần -> toàn số 0',
          en: 'Strictly decreasing temps -> all 0s',
        },
        {
          vi: 'Nhiệt độ bằng nhau KHÔNG pop (phải ấm hơn hẳn)',
          en: 'Equal temps do NOT pop (strictly warmer)',
        },
        {
          vi: 'Mảng 1 phần tử',
          en: 'Single element',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w3-binary-search',
      day: 3,
      title: 'Binary Search',
      difficulty: 'Easy',
      pattern: 'Classic Binary Search',
      leetcodeNum: 704,
      leetcodeUrl: 'https://leetcode.com/problems/binary-search/',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['bisect'],
      hint: {
        vi: 'Khóa mẫu `l, r = 0, len(nums) - 1` và `while l <= r:`. Dùng `l + (r - l) // 2` thành thói quen an toàn.',
        en: 'Lock in `l, r = 0, len(nums) - 1` and `while l <= r:`. Use `l + (r - l) // 2` as an overflow-safe habit.',
      },
      pythonTemplate: `def search(nums: list[int], target: int) -> int:
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = l + (r - l) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1`,
      edgeCases: [
        {
          vi: 'target nhỏ hơn min hoặc lớn hơn max',
          en: 'Target smaller than min or larger than max',
        },
        {
          vi: 'Mảng 1 phần tử',
          en: 'Single-element array',
        },
        {
          vi: 'Không tìm thấy target',
          en: 'Target not found',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w3-search-2d-matrix',
      day: 4,
      title: 'Search a 2D Matrix',
      difficulty: 'Medium',
      pattern: 'Flattened Index Binary Search',
      leetcodeNum: 74,
      leetcodeUrl: 'https://leetcode.com/problems/search-a-2d-matrix/',
      timeComplexity: 'O(log(m · n))',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['divmod'],
      hint: {
        vi: 'Coi ma trận m×n đã sort như mảng 1 chiều dài m*n. Ánh xạ `mid` sang `row, col = divmod(mid, cols)`.',
        en: 'Treat the sorted m×n matrix as a single sorted array of length m*n. Map index `mid` to `row, col = divmod(mid, cols)`.',
      },
      pythonTemplate: `def searchMatrix(matrix: list[list[int]], target: int) -> bool:
    rows, cols = len(matrix), len(matrix[0])
    l, r = 0, rows * cols - 1
    while l <= r:
        mid = l + (r - l) // 2
        row, col = divmod(mid, cols)
        val = matrix[row][col]
        if val == target:
            return True
        elif val < target:
            l = mid + 1
        else:
            r = mid - 1
    return False`,
      edgeCases: [
        {
          vi: 'Ma trận 1×1',
          en: '1×1 matrix',
        },
        {
          vi: 'Chỉ 1 dòng hoặc 1 cột',
          en: 'Single row or single column',
        },
        {
          vi: 'target nằm giữa cuối dòng r và đầu dòng r+1',
          en: 'Target lies between end of row r and start of row r+1',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w3-koko-eating-bananas',
      day: 5,
      title: 'Koko Eating Bananas',
      difficulty: 'Medium',
      pattern: 'Binary Search on Answer',
      leetcodeNum: 875,
      leetcodeUrl: 'https://leetcode.com/problems/koko-eating-bananas/',
      timeComplexity: 'O(n log M)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['math.ceil'],
      hint: {
        vi: 'Tốc độ k nằm trong [1, max(piles)]. Điều kiện `hours(k) <= h` đơn điệu — tìm kiếm nhị phân k nhỏ nhất thỏa mãn.',
        en: 'Speed k lives in [1, max(piles)]. Feasibility `hours(k) <= h` is monotonic — binary search for the smallest valid k.',
      },
      pythonTemplate: `import math

def minEatingSpeed(piles: list[int], h: int) -> int:
    l, r = 1, max(piles)
    ans = r
    while l <= r:
        k = l + (r - l) // 2
        hours = sum(math.ceil(p / k) for p in piles)
        if hours <= h:
            ans = k
            r = k - 1
        else:
            l = k + 1
    return ans`,
      edgeCases: [
        {
          vi: 'h == len(piles) -> trả max(piles)',
          en: 'h == len(piles) -> must return max(piles)',
        },
        {
          vi: 'Giá trị pile rất lớn (tránh quét tuyến tính)',
          en: 'Huge pile values (avoid linear scan)',
        },
        {
          vi: 'Chỉ có 1 nải',
          en: 'Single pile',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w3-find-min-rotated',
      day: 5,
      title: 'Find Minimum in Rotated Sorted Array',
      difficulty: 'Medium',
      pattern: 'Rotated Binary Search',
      leetcodeNum: 153,
      leetcodeUrl: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['list'],
      hint: {
        vi: 'So sánh nums[mid] với nums[r]. Nếu nums[mid] > nums[r], điểm gãy (min) chắc chắn nằm bên phải (l = mid + 1).',
        en: 'Compare nums[mid] with nums[r]. If nums[mid] > nums[r], the pivot (min) must lie strictly to the right (l = mid + 1).',
      },
      pythonTemplate: `def findMin(nums: list[int]) -> int:
    l, r = 0, len(nums) - 1
    while l < r:
        mid = l + (r - l) // 2
        if nums[mid] > nums[r]:
            l = mid + 1
        else:
            r = mid
    return nums[l]`,
      edgeCases: [
        {
          vi: 'Mảng chưa bị xoay (0 lần xoay)',
          en: 'Array not rotated at all (0 rotations)',
        },
        {
          vi: 'Mảng 2 phần tử đã xoay [2, 1]',
          en: 'Two-element rotated array [2, 1]',
        },
        {
          vi: '1 phần tử',
          en: 'Single element',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w3-search-rotated',
      day: 6,
      title: 'Search in Rotated Sorted Array',
      difficulty: 'Medium',
      pattern: 'Sorted-Half Detection BS',
      leetcodeNum: 33,
      leetcodeUrl: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['list'],
      hint: {
        vi: 'Ít nhất một nửa (l..mid hoặc mid..r) luôn đã được sort. Kiểm tra target có nằm trong nửa sort đó không để loại nửa kia.',
        en: 'At least one half (l..mid or mid..r) is always sorted. Check if target lies inside the sorted half; otherwise discard it.',
      },
      pythonTemplate: `def search(nums: list[int], target: int) -> int:
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = l + (r - l) // 2
        if nums[mid] == target:
            return mid
        if nums[l] <= nums[mid]:  # left half sorted
            if nums[l] <= target < nums[mid]:
                r = mid - 1
            else:
                l = mid + 1
        else:  # right half sorted
            if nums[mid] < target <= nums[r]:
                l = mid + 1
            else:
                r = mid - 1
    return -1`,
      edgeCases: [
        {
          vi: 'Dùng <= ở nums[l] <= nums[mid] (xử lý l == mid)',
          en: 'Use <= on nums[l] <= nums[mid] (handles l == mid)',
        },
        {
          vi: 'Không có target',
          en: 'Target absent',
        },
        {
          vi: '1 phần tử',
          en: 'Single element',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w3-time-based-kv',
      day: 6,
      title: 'Time Based Key-Value Store',
      difficulty: 'Medium',
      pattern: 'Design + Upper-Bound BS',
      leetcodeNum: 981,
      leetcodeUrl: 'https://leetcode.com/problems/time-based-key-value-store/',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['collections.defaultdict', 'bisect'],
      hint: {
        vi: 'Timestamp theo mỗi key tăng dần nghiêm ngặt. Append (timestamp, value) rồi binary search t lớn nhất <= timestamp.',
        en: 'Timestamps per key are strictly increasing on set(). Append (timestamp, value) and binary search for the largest t <= timestamp.',
      },
      pythonTemplate: `from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.store[key].append((timestamp, value))

    def get(self, key: str, timestamp: int) -> str:
        values = self.store.get(key, [])
        l, r = 0, len(values) - 1
        res = ""
        while l <= r:
            mid = l + (r - l) // 2
            if values[mid][0] <= timestamp:
                res = values[mid][1]
                l = mid + 1
            else:
                r = mid - 1
        return res`,
      edgeCases: [
        {
          vi: 'Timestamp truy vấn nhỏ hơn mọi bản ghi -> ""',
          en: 'Query timestamp smaller than all saved ones -> ""',
        },
        {
          vi: 'Key không tồn tại -> ""',
          en: 'Unknown key -> ""',
        },
        {
          vi: 'Khớp đúng timestamp',
          en: 'Exact timestamp match',
        },
      ],
    },
  ],
});
