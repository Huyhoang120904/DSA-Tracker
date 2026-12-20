import type { FoundationTopic } from '@/content/schema';

export const foundation02: FoundationTopic = {
  id: 'dsa-f-space-complexity',
  order: 2,
  readMinutes: 24,
  badge: { vi: 'Nền tảng 02', en: 'Foundation 02' },
  shortTitle: { vi: 'Bộ nhớ & Cache', en: 'Memory & Cache' },
  title: {
    vi: 'Độ phức tạp bộ nhớ, Call Stack & Tính cục bộ CPU Cache',
    en: 'Space Complexity, Call Stack & CPU Cache Locality',
  },
  summary: {
    vi: 'Phân biệt Auxiliary vs Total Space, kích thước call stack (CPython không có TCO), ước lượng RAM mức byte trong CPython (`int` 28B + 8B ref), và giải thích vì sao CPU cache line 64 byte làm mảng liền kề thắng đứt linked list.',
    en: 'Separate auxiliary vs total space, size recursion stacks (zero TCO in CPython), budget CPython RAM at the byte level (`int` 28B + 8B ref), and explain why 64-byte CPU cache lines make contiguous arrays crush linked lists.',
  },
  whyItMatters: {
    vi: 'Hai lời giải cùng `O(n)` time có thể chênh nhau 10–30× tốc độ thực tế do cache miss và cấp phát heap. Ngoài ra, quên tính stack frame hoặc bản sao slice trong Python là nguyên nhân hàng đầu dẫn tới `RecursionError` và Memory Limit Exceeded (MLE).',
    en: 'Two `O(n)` algorithms can differ by 10–30× in real speed due to cache misses and heap allocations. Ignoring call-stack frames or hidden slice copies is also the #1 cause of `RecursionError` and MLE.',
  },
  concepts: [
    {
      heading: {
        vi: '1. Auxiliary Space, Total Space & quy ước output',
        en: '1. Auxiliary Space, Total Space & output conventions',
      },
      explanation: {
        vi: 'Total Space = bộ nhớ input + bộ nhớ làm việc phụ + output. Phỏng vấn mặc định hỏi **Auxiliary Space** (không tính input và thường tách riêng output bắt buộc phải trả về).',
        en: 'Total Space = input + working memory + output. Interviewers normally ask for **Auxiliary Space** (excluding the input and clearly separating any required output allocation).',
      },
      bullets: [
        {
          vi: 'In-place `O(1)` auxiliary: chỉ dùng số biến vô hướng cố định (Two Pointers, Kadane, Floyd cycle, Transpose ma trận).',
          en: 'In-place `O(1)` auxiliary: fixed scalar variables only (Two Pointers, Kadane, Floyd cycle detection, matrix transpose).',
        },
        {
          vi: 'Sửa trực tiếp input để tiết kiệm RAM luôn phải hỏi interviewer trước (có thể làm hỏng dữ liệu caller).',
          en: 'Always ask permission before mutating input in place to achieve `O(1)` space (callers may share references).',
        },
        {
          vi: 'DP bảng 2D `m×n` thường chỉ đọc hàng `r-1` → rút còn rolling row `O(min(m, n))` bằng cách lặp theo chiều ngắn hơn.',
          en: 'A 2D `m×n` DP table reading only row `r-1` compresses to `O(min(m, n))` by iterating over the shorter dimension.',
        },
      ],
    },
    {
      heading: {
        vi: '2. Call Stack đệ quy & việc CPython KHÔNG có Tail Call Optimization (TCO)',
        en: '2. Recursion Call Stack & zero Tail Call Optimization in CPython',
      },
      explanation: {
        vi: 'Mỗi lời gọi hàm đang hoạt động đẩy 1 frame (biến cục bộ, địa chỉ quay về, tham số) lên call stack. Dung lượng stack bằng **độ sâu tối đa cùng lúc `h`**, KHÔNG phải tổng số lời gọi.',
        en: 'Each active function call pushes a frame (locals, return address, args) onto the stack. Peak stack space equals **maximum concurrent depth `h`**, NOT total call count.',
      },
      bullets: [
        {
          vi: 'Cây nhị phân cân bằng `n` node: `h = O(log n)` stack. Cây lệch thành dây xích: `h = n → O(n)` stack. Fibonacci ngây thơ gọi `O(2^n)` lần nhưng `h = n → O(n)` space!',
          en: 'Balanced binary tree: `h = O(log n)` stack. Skewed chain: `h = n → O(n)`. Naive Fibonacci runs `O(2^n)` calls yet uses only `O(n)` stack depth!',
        },
        {
          vi: 'CPython cố ý **không hỗ trợ TCO** (Guido muốn giữ nguyên stack trace dễ debug), nên ngay cả hàm đệ quy đuôi `tail(n-1)` vẫn chạm `sys.getrecursionlimit()` (~1000) và ném `RecursionError`.',
          en: 'CPython intentionally **omits TCO** to preserve full tracebacks — even pure tail recursion hits `sys.getrecursionlimit()` (~1,000) and crashes with `RecursionError`.',
        },
        {
          vi: 'Tăng `sys.setrecursionlimit(200_000)` có thể làm tràn **C OS stack** (mặc định ~8 MB trên Linux, ~1 MB trên Windows) gây crash `Segmentation fault` không bắt được bằng `try/except`!',
          en: 'Cranking `sys.setrecursionlimit(200_000)` risks overflowing the **OS C stack** (~8 MB Linux, ~1 MB Windows), triggering an uncatchable segfault!',
        },
      ],
    },
    {
      heading: {
        vi: '3. Phân cấp bộ nhớ & CPU Cache Line 64 byte (Pointer Chasing)',
        en: '3. Memory hierarchy & 64-byte CPU cache lines (Pointer Chasing)',
      },
      explanation: {
        vi: 'CPU không nạp từng byte lẻ từ RAM; nó nạp nguyên một **cache line 64 byte** liên tiếp. Nhờ vậy các phần tử cạnh nhau trên mảng hưởng lợi từ **spatial locality** và bộ đoán trước (hardware prefetcher).',
        en: 'CPUs never fetch single bytes from RAM; they pull full **64-byte cache lines**. Contiguous elements exploit **spatial locality** and hardware prefetching.',
      },
      bullets: [
        {
          vi: '**Spatial locality:** 8 số nguyên 64-bit (`int64`) nằm gọn trong 1 cache line 64B → 1 lần cache miss phục vụ luôn 7 lần đọc kế tiếp (~1–4 ns L1 hit thay vì ~100 ns RAM miss).',
          en: '**Spatial locality:** Eight 64-bit ints fit in one 64B cache line — 1 miss serves the next 7 reads (~1–4 ns L1 hit vs ~100 ns DRAM fetch).',
        },
        {
          vi: '**Temporal locality:** Biến đếm, đỉnh stack hay key nóng liên tục được truy cập lại sẽ ở lì trong L1/L2 cache.',
          en: '**Temporal locality:** Hot loop variables, stack tops, and frequently accessed keys stay pinned in L1/L2 cache.',
        },
        {
          vi: '**Pointer chasing trong Linked List:** Mỗi `ListNode` nằm rải rác trên heap; CPU không thể đoán trước địa chỉ `node.next`, gây cache miss nối tiếp nhau dù Big-O vẫn là `O(n)`. (Mảng `list` của Python cũng lưu mảng con trỏ 8B liên tiếp → phần con trỏ có locality tốt nhưng dereference tới `PyObject` vẫn có thêm 1 hop!)',
          en: '**Linked-list pointer chasing:** Nodes scatter across the heap so prefetchers fail, causing serial cache misses despite `O(n)` Big-O. (Python `list` stores contiguous 8B pointers, adding one extra dereference to boxed `PyObject`s.)',
        },
      ],
    },
    {
      heading: {
        vi: '4. Định cỡ RAM mức byte trong CPython vs mảng nguyên thủy',
        en: '4. Byte-level RAM sizing in CPython vs native arrays',
      },
      explanation: {
        vi: 'Trong C++, `int[10^6]` đúng `4 MB`. Trong CPython, mọi số nguyên đều là object `PyObject` có refcount, type pointer và mảng chữ số riêng.',
        en: 'In C++, `int[10^6]` takes exactly `4 MB`. In CPython, every integer is a heap-allocated `PyObject` with refcount, type pointer, and digit buffer.',
      },
      bullets: [
        {
          vi: 'Một `int` nhỏ Python tốn **28 byte** object + **8 byte** con trỏ trong `list` = **~36 byte/phần tử** (gấp **9×** `int32` của C++!). Riêng `int` trong khoảng `-5..256` được cache dùng chung.',
          en: 'Each unique Python `int` costs **28 bytes** + **8 bytes** for the `list` pointer = **~36 B/item** (**9×** C++ `int32`!). Small ints `-5..256` are interned singletons.',
        },
        {
          vi: 'Một `dict` / `set` tốn khoảng **3–5×** RAM so với mảng cùng số phần tử (vì giữ load factor ≤ 2/3, lưu hash 8B + key ptr 8B + val ptr 8B mỗi entry).',
          en: 'A Python `dict` or `set` uses **~3–5×** the memory of a flat list (load factor ≤ 2/3 plus 8B hash + 8B key ptr + 8B value ptr per entry).',
        },
        {
          vi: '`array.array("i")` hoặc `bytearray` nén xuống đúng 4B / 1B mỗi phần tử khi cần tránh MLE trên dữ liệu lớn.',
          en: '`array.array("i")` or `bytearray` drops storage back to exact 4B / 1B per element when facing tight memory limits.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Auxiliary Space = `peak(cấu trúc dữ liệu phụ + stack frame đang mở cùng lúc)`.',
      en: 'Auxiliary Space = `peak(extra allocations + concurrent stack frames)`.',
    },
    {
      vi: 'Đừng bao giờ truyền slice `arr[l:r]` vào lời gọi đệ quy — luôn truyền cặp chỉ số `(l, r)` để tránh nhân bản `O(n²)` RAM.',
      en: 'Never slice `arr[l:r]` inside recursive calls — pass index bounds `(l, r)` to prevent `O(n²)` copy bloat.',
    },
    {
      vi: 'Duyệt sâu `n > 1000` (như DFS lưới 1000×1000 hoặc linked list 10^5 node) trong Python → viết vòng lặp với stack/queue tường minh.',
      en: 'For depth `n > 1,000` (large grid DFS or 10^5-node chains) in Python, convert recursion to an explicit stack/queue.',
    },
    {
      vi: 'So sánh RAM Python: `10^6` `int` ≈ 36 MB; `10^6` entry `dict` ≈ 60–100 MB (cao hơn C++ ~9–15×).',
      en: 'Python RAM rule: `10^6` ints ≈ 36 MB; `10^6` dict entries ≈ 60–100 MB (~9–15× native C++).',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Tầng / Cấu trúc', en: 'Tier / Allocation' },
      { vi: 'Độ trễ / Kích thước', en: 'Latency / Size (64-bit)' },
      { vi: 'Tác động thực tế', en: 'Practical Implication' },
    ],
    rows: [
      { label: 'L1 / L2 / L3 Cache', metric: '~1 / 4 / 15 ns', note: { vi: 'Cache line = 64B (~8 int64 liên tiếp)', en: '64B cache lines (~8 contiguous int64 values)' } },
      { label: 'Main RAM (DRAM)', metric: '~100 ns', note: { vi: 'Chậm ~100× L1; mảng liền kề kích hoạt prefetcher', en: '~100× slower than L1; arrays trigger prefetching' } },
      { label: 'NVMe SSD (random)', metric: '~50–150 µs', note: { vi: 'Chậm ~1,000× RAM; cần index/locality tránh seek', en: '~1,000× slower than RAM; drives disk-aware indexes' } },
      { label: 'CPython `int` + list slot', metric: '28B + 8B = 36B', note: { vi: 'C++ `int32` chỉ tốn 4B (ít hơn 9×)', en: 'C++ `int32` takes 4B (9× smaller)' } },
      { label: 'CPython `dict` (10^6 int)', metric: '~60–100 MB', note: { vi: 'Hash table sparse + metadata 24B/entry', en: 'Sparse table + 24B/entry metadata overhead' } },
      { label: 'Recursion Frame (CPython)', metric: '~1–2 KB/frame', note: { vi: 'Giới hạn mặc định ~1000 frame; không có TCO', en: 'Default cap ~1,000 frames; no TCO' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'Slice copy O(n²) vs truyền chỉ số + cảnh báo getsizeof()', en: 'Slice copy bloat vs index bounds + getsizeof caveat' },
      complexity: 'O(n²) → O(n) stack',
      code: `import sys

# BAD: creates n new sublists -> n*(n+1)/2 refs allocated!
def sum_slice(nums: list[int]) -> int:
    return 0 if not nums else nums[0] + sum_slice(nums[1:])

# GOOD: zero list copies (still O(n) stack; use loop for n > 1000!)
def sum_iter(nums: list[int]) -> int:
    total = 0
    for x in nums:
        total += x
    return total

# Shallow size trap: getsizeof() ignores referenced PyObject ints!
big = [10_000 + i for i in range(100_000)]
list_header_and_ptrs = sys.getsizeof(big)   # ~800 KB (ONLY pointers!)
approx_total = list_header_and_ptrs + sum(sys.getsizeof(x) for x in big)  # ~3.6 MB!`,
      explanation: {
        vi: 'Chú ý `sys.getsizeof(big)` chỉ đo **shallow size** (mảng con trỏ). Bạn phải cộng thêm kích thước từng object bên trong mới thấy đúng ~3.6 MB!',
        en: '`sys.getsizeof(big)` reports only **shallow size** (the pointer buffer). Summing pointed-to `PyObject` ints reveals the true ~3.6 MB footprint!',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Tuyên bố DFS đệ quy dùng "O(1) space" vì không khai báo list mới — bỏ sót call stack `O(h)`.',
      en: 'Claiming recursive DFS takes "O(1) space" because no arrays were allocated — ignoring `O(h)` stack depth.',
    },
    {
      vi: 'Viết đệ quy đuôi rồi tin Python tự tối ưu như Scheme/Haskell (CPython không có TCO!).',
      en: 'Relying on tail recursion expecting constant stack space (CPython intentionally has no TCO!).',
    },
    {
      vi: 'Dùng `sys.getsizeof(nested_list)` rồi tưởng đó là tổng RAM thực của toàn bộ ma trận.',
      en: 'Calling `sys.getsizeof(nested_list)` and mistaking the shallow pointer-array size for total deep memory.',
    },
    {
      vi: 'Dựng bảng DP `m × n` đầy đủ khi `m = n = 50_000` (50k×50k ≈ 2.5 tỷ ô → OOM tức thì) mà không nén rolling row.',
      en: 'Allocating a full `50k × 50k` 2D DP table (2.5B cells → instant OOM) when rolling rows suffice.',
    },
  ],
  quickCheck: [
    {
      id: 'sc-q1',
      question: {
        vi: 'Hàm Fibonacci đệ quy không memo tốn `O(2^n)` time. Space complexity là bao nhiêu và tại sao?',
        en: 'Naive recursive Fibonacci runs in `O(2^n)` time. What is its auxiliary space and why?',
      },
      answer: {
        vi: '`O(n)`! Vì nhánh trái `fib(n-1)` thu hồi toàn bộ stack frame trước khi nhánh phải `fib(n-2)` chạy; độ sâu đồng thời tối đa là `n`.',
        en: '`O(n)`! Frames for `fib(n-1)` pop completely before `fib(n-2)` runs, capping concurrent stack depth at `n`.',
      },
    },
    {
      id: 'sc-q2',
      question: {
        vi: 'Cùng duyệt `10^7` số nguyên, vì sao mảng C++ nhanh hơn nhiều so với Linked List?',
        en: 'When scanning `10^7` integers, why does a contiguous array crush a linked list in wall-clock speed?',
      },
      answer: {
        vi: '8 `int64` (hay 16 `int32`) nằm liền trong cùng 1 cache line 64B và CPU prefetch trước được; linked list nhảy con trỏ ngẫu nhiên trên heap gây cache miss nối tiếp (~100 ns mỗi bước).',
        en: 'Contiguous ints pack into 64B cache lines and trigger hardware prefetching; linked nodes scatter on the heap causing serial ~100 ns cache misses.',
      },
    },
    {
      id: 'sc-q3',
      question: {
        vi: 'Vì sao tăng `sys.setrecursionlimit(10**6)` trên bài DFS đồ thị lớn có thể làm crash hẳn tiến trình?',
        en: 'Why can raising `sys.setrecursionlimit(10**6)` for deep DFS crash the entire Python process?',
      },
      answer: {
        vi: 'Vì nó chỉ nâng giới hạn đếm Python chứ không mở rộng OS C stack (thường 1–8 MB), dẫn tới stack overflow và Segmentation fault.',
        en: 'It lifts only CPython’s frame counter, not the fixed OS C stack (1–8 MB), causing an uncatchable segfault.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Algorithms for Modern Hardware — CPU Cache',
      authorOrSource: 'Sergey Slotin (Algorithmica)',
      kind: 'blog',
      url: 'https://en.algorithmica.org/hpc/cpu-cache/',
      sectionHint: {
        vi: 'Các mục Cache Hierarchy, Cache Lines (64B) & Latency Numbers',
        en: 'Cache Hierarchy, 64-byte Cache Lines & Hardware Latency Benchmarks',
      },
      whyRead: {
        vi: 'Thấy số liệu benchmark thực tế đo số chu kỳ CPU giữa truy cập tuần tự vs nhảy con trỏ trên phần cứng hiện đại.',
        en: 'Inspect real benchmark curves measuring sequential array scans vs random pointer chasing across L1/L2/L3/DRAM.',
      },
      estimatedTime: '25 min',
      level: 'deep',
    },
    {
      title: 'OSTEP — Operating Systems: Three Easy Pieces',
      authorOrSource: 'Remzi & Andrea Arpaci-Dusseau',
      kind: 'book',
      url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
      sectionHint: {
        vi: 'Virtualization → Ch. 13 (Address Spaces) & Ch. 14 (Memory API: Stack vs Heap)',
        en: 'Virtualization → Ch. 13 (Address Spaces) & Ch. 14 (Memory API: Stack vs Heap)',
      },
      whyRead: {
        vi: 'Hiểu ranh giới OS giữa stack (tăng/giảm tự động, giới hạn cố định) và heap (cấp phát động qua allocator).',
        en: 'Clarify the OS boundary between fixed-limit call stacks and dynamically allocated heap memory.',
      },
      estimatedTime: '30 min',
      level: 'core',
    },
    {
      title: 'Python `sys` — `getsizeof` & `setrecursionlimit`',
      authorOrSource: 'Python Official Docs',
      kind: 'docs',
      url: 'https://docs.python.org/3/library/sys.html',
      sectionHint: {
        vi: 'Tìm `sys.getsizeof`, `sys.getrecursionlimit` và `sys.setrecursionlimit`',
        en: 'Sections for `sys.getsizeof`, `sys.getrecursionlimit`, and `sys.setrecursionlimit`',
      },
      whyRead: {
        vi: 'Xác nhận chính thức giới hạn shallow size của `getsizeof` và cảnh báo segfault khi nâng recursion limit vượt OS stack.',
        en: 'Verify the documented shallow-size caveat of `getsizeof` and platform segfault risks of raising recursion limits.',
      },
      estimatedTime: '10 min',
      level: 'reference',
    },
    {
      title: 'Python Tutor — Live Stack & Heap Visualizer',
      authorOrSource: 'Philip Guo (pythontutor.com)',
      kind: 'visualizer',
      url: 'https://pythontutor.com/visualize.html',
      sectionHint: {
        vi: 'Dán hàm `sum_slice` vs `sum_iter` và bấm Step từng dòng để soi vùng nhớ Heap',
        en: 'Paste `sum_slice` vs `sum_iter` and step through live heap object creation',
      },
      whyRead: {
        vi: 'Nhìn tận mắt từng frame trên stack và hàng loạt object list copy sinh ra trên heap khi dùng slicing đệ quy.',
        en: 'Watch frames pile up on the stack while sliced sublists duplicate across the heap in real time.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
  ],
  resourceIds: ['big-o-cheatsheet', 'ostep', 'realpython-memory'],
};
