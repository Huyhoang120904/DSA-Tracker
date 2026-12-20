import { defineWeek, type DsaLesson } from '@/content/schema';

export const week01 = defineWeek<DsaLesson>({
  week: 1,
  phase: 1,
  title: {
    vi: 'Nền tảng DSA — Độ phức tạp, Đệ quy & Python cơ bản',
    en: 'DSA Foundations — Complexity, Recursion & Python Basics',
  },
  subtitle: {
    vi: 'Khởi động nhẹ nhàng với 8 bài Easy xây phản xạ phân tích Big-O, vòng lặp, đệ quy cơ bản và cú pháp Python sạch.',
    en: 'Warm up with 8 approachable Easy drills building Big-O reflexes, loops, basic recursion, and clean Python habits.',
  },
  shortLabel: {
    vi: 'Nền tảng & Big-O',
    en: 'Foundations & Big-O',
  },
  topicKey: 'DSA Foundations',
  focusPatterns: [
    'Running Prefix Scan',
    'Digit & Math Loops',
    'Basic Recursion vs Memo',
    'In-Place Two-Pointer Basics',
  ],
  prerequisites: [],
  mindmap: { cx: 380, y: 38 },
  resourceIds: [
    'big-o-cheatsheet',
    'py-time-complexity',
    'recursion-tree-viz',
    'python-tutor',
    'realpython-dsa',
  ],
  capsule: {
    title: {
      vi: 'Cách máy tính thực thi code: CPU Cache, RAM, Call Stack & Big-O thực tế',
      en: 'How Computers Execute Code: CPU Cache, RAM, Call Stack & Big-O in Practice',
    },
    category: 'OS',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Phân biệt tốc độ tương đối: L1/L2 cache (~1–4 ns) → RAM (~100 ns) → SSD (~100 µs) — lý do mảng liền kề nhanh hơn danh sách liên kết trên thực tế.',
        en: 'Contrast memory tiers: L1/L2 cache (~1–4 ns) → RAM (~100 ns) → SSD (~100 µs) — explaining why contiguous arrays beat linked nodes in real cache behavior.',
      },
      {
        vi: 'Call Stack lưu frame cho mỗi lời gọi hàm đang chạy; Heap lưu object động (`list`, `dict`, `class`) được GC quản lý.',
        en: 'The Call Stack holds active function frames (LIFO), while the Heap stores dynamic objects (`list`, `dict`, instances) managed by reference counting and GC.',
      },
      {
        vi: 'Big-O mô tả tốc độ tăng tiệm cận, còn constant factor (bộ nhớ cache, interpreter overhead của Python) quyết định tốc độ thật ở `n` nhỏ.',
        en: 'Big-O captures asymptotic scaling; constant factors (cache locality, CPython interpreter overhead) govern wall-clock latency at small `n`.',
      },
    ],
    interviewPrompt: {
      vi: 'Dù cả duyệt mảng và duyệt danh sách liên kết đều là O(n), vì sao duyệt mảng thường nhanh hơn gấp nhiều lần trên CPU hiện đại?',
      en: 'Although iterating an array and a linked list are both O(n), why is array traversal much faster on modern CPUs?',
    },
    resourceIds: ['ostep', 'realpython-memory'],
  },
  theory: {
    readMinutes: 15,
    diagramKey: 'dsa-foundations',
    mentalModel: {
      vi: 'Trước khi học mẹo nâng cao, hãy rèn thói quen đặt 3 câu hỏi cho MỌI đoạn code bạn viết: (1) Vòng lặp / lời gọi hàm chạy tối đa bao nhiêu lần theo `n`? (2) Bộ nhớ phụ + stack đệ quy tốn bao nhiêu? (3) Code đã xử lý `n = 0`, `n = 1`, số âm, phần tử trùng chưa?',
      en: 'Before memorizing advanced patterns, wire three questions into every function you write: (1) How many primitive steps run as a function of `n`? (2) How much auxiliary memory + call stack is allocated? (3) Are `n = 0`, `n = 1`, negatives, and duplicates handled?',
    },
    analogy: {
      vi: 'Giống học lái xe trong sân tập trước khi ra cao tốc: làm quen chân ga (`for`/`while`), chân phanh (base case & edge case) và gương chiếu hậu (phân tích Big-O) để vào Tuần 2–14 hoàn toàn tự tin.',
      en: 'Like practicing in an empty parking lot before merging onto a highway: get comfortable with pedals (loops/recursion), brakes (base cases & boundaries), and mirrors (Big-O checks) before accelerating into Weeks 2–14.',
    },
    diagramCaption: {
      vi: 'So sánh đường cong tăng trưởng Big-O (`O(1) → O(log n) → O(n) → O(n log n) → O(n²)`) song song mô hình khung Call Stack xếp chồng theo nguyên tắc LIFO.',
      en: 'Growth curves comparing `O(1) → O(log n) → O(n) → O(n log n) → O(n²)` alongside LIFO recursion call-stack frames.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Cần tích lũy tổng / đếm dọc theo một mảng từ trái sang phải',
          en: 'Accumulate a running sum or count left-to-right',
        },
        pattern: 'Running Prefix Scan',
        complexity: 'O(n) / O(1) aux',
        why: {
          vi: 'Tái sử dụng kết quả `i - 1` để tính `i` trong O(1), tránh vòng lặp cộng lại từ đầu.',
          en: 'Reuses the prior prefix in O(1) instead of resumming `0..i` repeatedly.',
        },
      },
      {
        signal: {
          vi: 'Thao tác từng chữ số nguyên (`% 10`, `// 10`) hoặc kiểm tra lũy thừa',
          en: 'Process integer digits (`% 10`, `// 10`) or power checks',
        },
        pattern: 'Math / Digit Loop',
        complexity: 'O(log n) / O(1)',
        why: {
          vi: 'Mỗi bước giảm `n` đi 10 lần (hoặc 2 lần) nên chỉ tốn O(log n) phép toán.',
          en: 'Dividing `n` by 10 (or 2) per iteration completes in O(log n) time with O(1) memory.',
        },
      },
      {
        signal: {
          vi: 'Tìm nghiệm nguyên đơn điệu trên miền `[0, x]` như `floor(sqrt(x))`',
          en: 'Find a monotonic integer threshold like `floor(sqrt(x))`',
        },
        pattern: 'Halving Search',
        complexity: 'O(log x) / O(1)',
        why: {
          vi: 'Loại một nửa khoảng tìm kiếm mỗi bước thay vì quét tuyến tính tới `√x`.',
          en: 'Discards half the search space every iteration instead of stepping linearly.',
        },
      },
      {
        signal: {
          vi: 'Đảo ngược hoặc so sánh đối xứng 2 đầu mà không cấp phát mảng phụ',
          en: 'Reverse or compare both ends symmetrically without extra arrays',
        },
        pattern: 'Basic Two Pointers',
        complexity: 'O(n) / O(1)',
        why: {
          vi: 'Hai con trỏ `l, r` tiến về giữa hoán đổi tại chỗ gọn sạch.',
          en: 'Pointers `l, r` march inward swapping in place cleanly.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung 3 bước: Prefix Loop, Binary Search `sqrt(x)` & In-Place Swap',
        en: 'Core Warm-Up: Prefix, Halving & In-Place Swap',
      },
      code: `def runningSum(nums: list[int]) -> list[int]:
    acc = 0
    out = []
    for x in nums:
        acc += x
        out.append(acc)
    return out

def mySqrt(x: int) -> int:
    lo, hi = 0, x
    while lo <= hi:
        mid = (lo + hi) // 2
        sq = mid * mid
        if sq == x:
            return mid
        if sq < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return hi`,
    },
    dryRun: {
      input: 'mySqrt(8)',
      steps: [
        {
          vi: 'Bắt đầu `lo=0, hi=8` → `mid=4`, `4²=16 > 8` → thu hẹp `hi=3`.',
          en: 'Start `lo=0, hi=8` → `mid=4`, `4²=16 > 8` → shrink `hi=3`.',
        },
        {
          vi: '`lo=0, hi=3` → `mid=1`, `1²=1 < 8` → tăng `lo=2`.',
          en: '`lo=0, hi=3` → `mid=1`, `1²=1 < 8` → raise `lo=2`.',
        },
        {
          vi: '`lo=2, hi=3` → `mid=2`, `2²=4 < 8` → `lo=3`; tiếp theo `mid=3`, `9 > 8` → `hi=2`. Vòng lặp dừng, trả `hi=2`.',
          en: '`lo=2, hi=3` → `mid=2`, `4 < 8` → `lo=3`; next `mid=3`, `9 > 8` → `hi=2`. Loop exits returning `hi=2`.',
        },
      ],
      output: '2',
    },
    pitfalls: [
      {
        vi: 'Trả `mid` thay vì `hi` sau vòng lặp `while lo <= hi:` khi tìm floor căn bậc hai.',
        en: 'Returning `mid` instead of `hi` after `while lo <= hi:` when computing floor square root.',
      },
      {
        vi: 'Dùng `s = str(x)` cho số âm mà quên kiểm tra dấu `"-"` (số âm không phải palindrome).',
        en: 'Converting negative numbers to strings without handling the leading `"-"` sign in palindrome checks.',
      },
      {
        vi: 'Quên kiểm tra `n <= 0` khi kiểm tra lũy thừa của 2 (`0 & -1 == 0`!).',
        en: 'Forgetting `n > 0` before `n & (n - 1) == 0` (`0` and negatives fail the positivity check!).',
      },
    ],
    deepDiveSections: [
      {
        id: 'w1-count-loops',
        title: { vi: 'Đọc nhanh Big-O cho bài khởi động', en: 'Reading Big-O Fast on Warm-Up Loops' },
        explanation: {
          vi: 'Với mọi bài tuần này, hãy tập nói to Time & Space trước khi nhấn Submit — biến nó thành phản xạ tự động giống như đọc đề.',
          en: 'Practice stating Time & Space aloud on every warm-up problem until complexity analysis becomes automatic muscle memory.',
        },
        bullets: [
          {
            vi: 'Running Sum, Fizz Buzz, Roman to Integer, Reverse String đều quét qua n phần tử đúng 1 lượt → O(n).',
            en: 'Running Sum, Fizz Buzz, Roman to Integer, and Reverse String each visit n elements once → O(n).',
          },
          {
            vi: 'Palindrome Number, Power of Two (chia 2) và Sqrt(x) thu gọn theo thừa số → O(log n).',
            en: 'Palindrome Number, iterative Power of Two, and Sqrt(x) shrink geometrically → O(log n).',
          },
        ],
        keyInsight: {
          vi: 'Nói đúng Big-O trên bài Easy giúp bạn không lúng túng khi chuyển sang bài Medium/Hard nhiều cấu trúc lồng nhau.',
          en: 'Nailing Big-O on Easy problems builds unshakable fluency before tackling layered Medium and Hard code.',
        },
      },
      {
        id: 'w1-iterative-vs-rec',
        title: { vi: 'Đệ quy vs Vòng lặp qua bài Fibonacci (#509)', en: 'Recursion vs Iteration Through Fibonacci (#509)' },
        explanation: {
          vi: 'Bài Fibonacci (#509) là cầu nối hoàn hảo: viết bản đệ quy ngây thơ để thấy O(2^n), thêm `@cache` để giảm xuống O(n) / O(n), rồi rút thành vòng lặp 2 biến `(a, b)` đạt O(n) / O(1).',
          en: 'Fibonacci (#509) teaches the full optimization arc: naive recursion O(2^n), memoized `@cache` O(n) time/space, and rolling iteration `(a, b)` O(n) time / O(1) space.',
        },
        bullets: [
          {
            vi: 'Bước 1 (Recursive): dễ hiểu công thức `f(n) = f(n-1) + f(n-2)` nhưng lặp việc theo cấp số nhân.',
            en: 'Step 1 (Recursive): mirrors the math directly but repeats overlapping calls exponentially.',
          },
          {
            vi: 'Bước 2 (Iterative): `a, b = b, a + b` cắt sạch call stack và không bao giờ dính RecursionError.',
            en: 'Step 2 (Iterative): `a, b = b, a + b` drops call stack overhead completely to O(1) space.',
          },
        ],
        keyInsight: {
          vi: 'Hành trình Đệ quy → Memoization → Tabulation O(1) space chính là xương sống của Quy hoạch động ở Tuần 12–13!',
          en: 'That exact arc — Recursion → Memoization → O(1) Iteration — is the backbone of DP in Weeks 12–13!',
        },
      },
      {
        id: 'w1-edge-checklist',
        title: { vi: 'Danh sách edge cases nền tảng', en: 'Starter Edge-Case Checklist' },
        explanation: {
          vi: 'Xây thói quen kiểm tra biên ngay từ 8 bài đầu tiên sẽ giúp bạn tránh hơn nửa số lỗi Submit sai trên LeetCode.',
          en: 'Building a reflex for corner cases on your first 8 drills eliminates more than half of avoidable LeetCode Wrong Answers.',
        },
        bullets: [
          {
            vi: 'Số học: `0`, `1`, số âm, số cực lớn gần `2^31 - 1`, chia hết cho cả 3 & 5 (kiểm tra 15 trước!).',
            en: 'Numbers: `0`, `1`, negatives, values near `2^31 - 1`, and combined divisibility (check 15 before 3 or 5!).',
          },
          {
            vi: 'Mảng/Chuỗi: rỗng `[]`/`""`, 1 phần tử, chuỗi độ dài chẵn vs lẻ khi dùng `l < r`.',
            en: 'Arrays/Strings: empty inputs, length 1, and even vs odd lengths under `while l < r`.',
          },
        ],
        keyInsight: {
          vi: 'Đặt câu lệnh test trường hợp biên TRƯỚC khi chạy code tối ưu giúp code luôn ngắn gọn và an toàn.',
          en: 'Checking edge inputs up front keeps the main loop minimal, clear, and bug-resistant.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w1f-q1',
        quote: {
          vi: 'Học cấu trúc dữ liệu không bắt đầu từ mẹo vặt — nó bắt đầu từ khả năng đếm chính xác chi phí thời gian và bộ nhớ của từng dòng code Python bạn viết.',
          en: 'Algorithm mastery never starts with tricks — it starts with knowing the exact time and memory cost of every Python line you write.',
        },
        takeaway: {
          vi: 'Đánh dấu sẵn bảng `py-time-complexity` để tra nhanh chi phí CPython của `list`, `dict`, `set`, `deque`.',
          en: 'Bookmark the Python TimeComplexity sheet to verify real CPython costs for `list`, `dict`, `set`, and `deque`.',
        },
        sourceName: 'Python Wiki',
        articleTitle: 'TimeComplexity Cheat Sheet',
        url: 'https://wiki.python.org/moin/TimeComplexity',
        resourceId: 'py-time-complexity',
      },
      {
        id: 'w1f-q2',
        quote: {
          vi: 'Trực quan hóa call stack trên một ví dụ nhỏ 4 dòng sẽ dạy bạn đệ quy nhanh hơn đọc 10 chương lý thuyết.',
          en: 'Stepping through live call-stack frames on a 4-line example teaches recursion faster than ten chapters of prose.',
        },
        takeaway: {
          vi: 'Chạy thử Fibonacci và Reverse String bằng Python Tutor để nhìn thấy từng frame xuất hiện và biến mất.',
          en: 'Step through Fibonacci and Reverse String in Python Tutor to watch stack frames push and pop live.',
        },
        sourceName: 'Python Tutor',
        articleTitle: 'Visualize Python Execution',
        url: 'https://pythontutor.com/visualize.html',
        resourceId: 'python-tutor',
      },
    ],
    miniQuiz: [
      {
        id: 'w1f-m1',
        question: {
          vi: 'Tại sao kiểm tra `n > 0 and (n & (n - 1)) == 0` nhận diện chính xác lũy thừa của 2?',
          en: 'Why does `n > 0 and (n & (n - 1)) == 0` accurately detect powers of two?',
        },
        answer: {
          vi: 'Một lũy thừa dương của 2 có đúng MỘT bit 1 trong hệ nhị phân; phép `n & (n - 1)` xóa bit 1 đó nên kết quả bằng 0.',
          en: 'A positive power of two has exactly one set bit; `n & (n - 1)` clears that bit, yielding 0.',
        },
      },
      {
        id: 'w1f-m2',
        question: {
          vi: 'So sánh Time & Space của Fibonacci (#509) bản lặp 2 biến vs bản đệ quy ngây thơ?',
          en: 'Compare Time & Space of iterative Fibonacci vs naive recursive Fibonacci.',
        },
        answer: {
          vi: 'Bản lặp: O(n) time / O(1) space. Bản đệ quy ngây thơ: O(2^n) time / O(n) stack space.',
          en: 'Iterative: O(n) time / O(1) space. Naive recursive: O(2^n) time / O(n) call-stack space.',
        },
      },
      {
        id: 'w1f-m3',
        question: {
          vi: 'Tại sao `mySqrt(x)` bằng Binary Search chạy O(log x) thay vì O(√x)?',
          en: 'Why does Binary Search `mySqrt(x)` run in O(log x) instead of O(√x)?',
        },
        answer: {
          vi: 'Mỗi vòng lặp chia đôi đoạn `[lo, hi]` nên ngay cả với `x = 2×10^9` chỉ tốn ~31 lần kiểm tra.',
          en: 'Each step halves `[lo, hi]`, finishing even `x = 2×10^9` in just ~31 iterations.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'f1-running-sum',
      day: 0,
      title: 'Running Sum of 1d Array',
      difficulty: 'Easy',
      pattern: 'Running Prefix Scan',
      leetcodeNum: 1480,
      leetcodeUrl: 'https://leetcode.com/problems/running-sum-of-1d-array/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['list.append'],
      hint: {
        vi: 'Giữ một biến cộng dồn `acc = 0`, qua mỗi phần tử cộng vào `acc` rồi thêm vào mảng kết quả (hoặc cộng dồn tại chỗ).',
        en: 'Keep a running accumulator `acc = 0`, adding each number and appending it in one linear pass.',
      },
      pythonTemplate: `def runningSum(nums: list[int]) -> list[int]:
    acc = 0
    out: list[int] = []
    for n in nums:
        acc += n
        out.append(acc)
    return out`,
      edgeCases: [
        { vi: 'Mảng có 1 phần tử `[5]` → `[5]`', en: 'Single element `[5]` returns `[5]`' },
        { vi: 'Chứa số âm làm tổng cộng dồn giảm xuống', en: 'Negative numbers reducing running sum' },
        { vi: 'Toàn bộ số 0 → toàn bộ 0', en: 'All zeros stay zeros' },
      ],
    },
    {
      kind: 'dsa',
      id: 'f1-fizz-buzz',
      day: 1,
      title: 'Fizz Buzz',
      difficulty: 'Easy',
      pattern: 'Condition Ordering',
      leetcodeNum: 412,
      leetcodeUrl: 'https://leetcode.com/problems/fizz-buzz/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['range', 'str'],
      hint: {
        vi: 'Kiểm tra chia hết cho cả 3 và 5 (`i % 15 == 0`) TRƯỚC khi kiểm tra riêng 3 hoặc 5.',
        en: 'Check divisibility by both 3 and 5 (`i % 15 == 0`) before checking 3 or 5 individually.',
      },
      pythonTemplate: `def fizzBuzz(n: int) -> list[str]:
    res: list[str] = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            res.append('FizzBuzz')
        elif i % 3 == 0:
            res.append('Fizz')
        elif i % 5 == 0:
            res.append('Buzz')
        else:
            res.append(str(i))
    return res`,
      edgeCases: [
        { vi: '`n = 1` → `["1"]` (mảng bắt đầu từ 1, không phải 0)', en: '`n = 1` returns `["1"]` (1-indexed)' },
        { vi: '`i = 15` phải trả `"FizzBuzz"` chứ không phải `"Fizz"`', en: '`i = 15` yields `"FizzBuzz"`, not `"Fizz"`' },
        { vi: 'Các số không chia hết phải đổi sang chuỗi `str(i)`', en: 'Non-multiples must be returned as strings' },
      ],
    },
    {
      kind: 'dsa',
      id: 'f1-roman-to-integer',
      day: 2,
      title: 'Roman to Integer',
      difficulty: 'Easy',
      pattern: 'Lookahead Mapping',
      leetcodeNum: 13,
      leetcodeUrl: 'https://leetcode.com/problems/roman-to-integer/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['dict'],
      hint: {
        vi: 'Ánh xạ ký tự sang giá trị bằng dict; nếu giá trị hiện tại NHỎ HƠN ký tự ngay bên phải thì trừ đi, ngược lại thì cộng.',
        en: 'Map symbols via a dict; subtract the current value whenever the next symbol is strictly larger, otherwise add it.',
      },
      pythonTemplate: `def romanToInt(s: str) -> int:
    val = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
    total = 0
    for i, ch in enumerate(s):
        cur = val[ch]
        if i + 1 < len(s) and cur < val[s[i + 1]]:
            total -= cur
        else:
            total += cur
    return total`,
      edgeCases: [
        { vi: 'Các cặp trừ: `IV=4`, `IX=9`, `XL=40`, `CM=900`', en: 'Subtractive pairs (`IV`, `IX`, `XL`, `CM`)' },
        { vi: 'Chuỗi chỉ 1 ký tự (`"V"`)', en: 'Single symbol (`"V"`)' },
        { vi: 'Tránh IndexError ở phần tử cuối bằng `i + 1 < len(s)`', en: 'Guard `i + 1 < len(s)` on the last character' },
      ],
    },
    {
      kind: 'dsa',
      id: 'f1-palindrome-number',
      day: 3,
      title: 'Palindrome Number',
      difficulty: 'Easy',
      pattern: 'Digit Reversal Loop',
      leetcodeNum: 9,
      leetcodeUrl: 'https://leetcode.com/problems/palindrome-number/',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['//', '%'],
      hint: {
        vi: 'Loại nhanh số âm và số tận cùng là `0` (khác `0`), rồi đảo đúng NỬA sau các chữ số để tránh tốn chuỗi.',
        en: 'Reject negatives and non-zero trailing zeros early, then reverse only half the digits mathematically.',
      },
      pythonTemplate: `def isPalindrome(x: int) -> bool:
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    rev = 0
    while x > rev:
        rev = rev * 10 + x % 10
        x //= 10
    return x == rev or x == rev // 10`,
      edgeCases: [
        { vi: 'Số âm `-121` → False vì có dấu `-`', en: 'Negative `-121` returns False' },
        { vi: '`x = 0` → True (dù tận cùng là 0)', en: '`x = 0` returns True' },
        { vi: 'Số chữ số lẻ (`12321`) kiểm tra `x == rev // 10`', en: 'Odd digit count checks `x == rev // 10`' },
      ],
    },
    {
      kind: 'dsa',
      id: 'f1-power-of-two',
      day: 4,
      title: 'Power of Two',
      difficulty: 'Easy',
      pattern: 'Bit / Halving Check',
      leetcodeNum: 231,
      leetcodeUrl: 'https://leetcode.com/problems/power-of-two/',
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['&'],
      hint: {
        vi: 'Cách O(log n): chia 2 liên tục nếu chẵn. Cách O(1): kiểm tra `n > 0` và `n & (n - 1) == 0` (chỉ có 1 bit 1).',
        en: 'O(log n): divide by 2 while even. O(1): check `n > 0 and (n & (n - 1)) == 0`.',
      },
      pythonTemplate: `def isPowerOfTwo(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0`,
      edgeCases: [
        { vi: '`n = 0` → False (bắt buộc check `n > 0`)', en: '`n = 0` must return False' },
        { vi: '`n = 1` (`2^0`) → True', en: '`n = 1` (`2^0`) returns True' },
        { vi: 'Số âm `-16` → False', en: 'Negative `-16` returns False' },
      ],
    },
    {
      kind: 'dsa',
      id: 'f1-fibonacci-number',
      day: 5,
      title: 'Fibonacci Number',
      difficulty: 'Easy',
      pattern: 'Basic Recursion vs Memo',
      leetcodeNum: 509,
      leetcodeUrl: 'https://leetcode.com/problems/fibonacci-number/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['tuple'],
      hint: {
        vi: 'Viết thử bản đệ quy + `@cache` để hiểu stack, sau đó rút gọn thành vòng lặp 2 biến `a, b = b, a + b` để đạt O(1) space.',
        en: 'Compare `@cache` recursion against a two-variable loop `a, b = b, a + b` achieving O(1) space.',
      },
      pythonTemplate: `def fib(n: int) -> int:
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
      edgeCases: [
        { vi: '`n = 0` → `0`', en: '`n = 0` returns `0`' },
        { vi: '`n = 1` → `1`', en: '`n = 1` returns `1`' },
        { vi: 'Bản đệ quy không memo sẽ chậm rõ rệt từ `n >= 35`', en: 'Unmemoized recursion stalls noticeably around `n >= 35`' },
      ],
    },
    {
      kind: 'dsa',
      id: 'f1-sqrtx',
      day: 5,
      title: 'Sqrt(x)',
      difficulty: 'Easy',
      pattern: 'Halving Search',
      leetcodeNum: 69,
      leetcodeUrl: 'https://leetcode.com/problems/sqrtx/',
      timeComplexity: 'O(log x)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['//'],
      hint: {
        vi: 'Binary Search trong `[0, x]`: nếu `mid * mid <= x` đẩy `lo = mid + 1`, ngược lại `hi = mid - 1`; cuối cùng trả `hi`.',
        en: 'Binary search `[0, x]`: push `lo = mid + 1` when `mid * mid <= x`, else `hi = mid - 1`; return `hi`.',
      },
      pythonTemplate: `def mySqrt(x: int) -> int:
    lo, hi = 0, x
    while lo <= hi:
        mid = (lo + hi) // 2
        sq = mid * mid
        if sq == x:
            return mid
        if sq < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return hi`,
      edgeCases: [
        { vi: '`x = 0` → `0`, `x = 1` → `1`', en: '`x = 0` returns `0`, `x = 1` returns `1`' },
        { vi: 'Số không chính phương (`x = 8` → `2`)', en: 'Non-perfect square (`x = 8` returns `2`)' },
        { vi: 'Số lớn `2^31 - 1` (Python `int` không tràn nhưng chú ý O(log x))', en: 'Large `2^31 - 1` finishes in ~31 iterations' },
      ],
    },
    {
      kind: 'dsa',
      id: 'f1-reverse-string',
      day: 6,
      title: 'Reverse String',
      difficulty: 'Easy',
      pattern: 'In-Place Two-Pointer Basics',
      leetcodeNum: 344,
      leetcodeUrl: 'https://leetcode.com/problems/reverse-string/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['tuple'],
      hint: {
        vi: 'Đặt `l = 0, r = len(s) - 1`; chừng nào `l < r` thì hoán đổi `s[l], s[r]` rồi tiến hai đầu vào giữa.',
        en: 'Place `l = 0, r = len(s) - 1` and swap `s[l], s[r]` inward while `l < r`.',
      },
      pythonTemplate: `def reverseString(s: list[str]) -> None:
    l, r = 0, len(s) - 1
    while l < r:
        s[l], s[r] = s[r], s[l]
        l += 1
        r -= 1`,
      edgeCases: [
        { vi: 'Mảng 1 ký tự không đổi', en: 'Single-character list unchanged' },
        { vi: 'Độ dài lẻ giữ nguyên phần tử giữa', en: 'Odd length leaves middle char untouched' },
        { vi: 'Sửa trực tiếp tại chỗ (không dùng `s = s[::-1]`)', en: 'Must mutate in place rather than rebinding `s = s[::-1]`' },
      ],
    },
  ],
});
