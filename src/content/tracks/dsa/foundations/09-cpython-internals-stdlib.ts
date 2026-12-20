import type { FoundationTopic } from '@/content/schema';

export const foundation09: FoundationTopic = {
  id: 'dsa-f-python-essentials',
  order: 9,
  readMinutes: 26,
  badge: { vi: 'Nền tảng 09', en: 'Foundation 09' },
  shortTitle: { vi: 'CPython & Stdlib', en: 'Python Internals' },
  title: {
    vi: 'Nội tại CPython, Mô hình bộ nhớ & Bẫy thư viện chuẩn',
    en: 'CPython Internals, Memory Model & Standard Library Traps',
  },
  summary: {
    vi: 'Hiểu rõ `PyObject` refs & hợp đồng `__hash__`/`__eq__`, `list` over-allocation (~1.125×), compact `dict` open addressing + `perturb`, `deque` khối 64 con trỏ, `heapq` (min-only, tuple TypeError, lazy deletion), CPython 3.11+ **Powersort** nâng cấp Timsort, bẫy `sys.getsizeof` shallow size, `[[0]*c]*r`, và độ chính xác IEEE-754 sau `2^53`.',
    en: 'Go inside CPython: `PyObject` refs & `__hash__`/`__eq__`, `list` ~1.125× growth, compact `dict` open addressing + perturbation, 64-slot block `deque`, `heapq` lazy deletion, CPython 3.11+ **Powersort** upgrade to Timsort, `sys.getsizeof` shallow-size traps, aliasing, and IEEE-754 float precision past `2^53`.',
  },
  whyItMatters: {
    vi: 'Python giúp code phỏng vấn cực ngắn, nhưng cũng giấu nhiều chi tiết nội tại: một lần so sánh `tuple` trong `heapq`, chia `int(a/b)` ở số lớn `> 2^53`, hoặc `list.sort()` trả về `None` có thể đốt sạch 15 phút debug.',
    en: 'Python keeps interview code compact, yet hides sharp CPython mechanics: a tuple comparison crash inside `heapq`, float rounding past `2^53` in `int(a/b)`, or `list.sort()` returning `None` can burn 15 minutes live.',
  },
  concepts: [
    {
      heading: {
        vi: '1. `PyObject`, Small-Int Cache & hợp đồng `__hash__`/`__eq__`',
        en: '1. `PyObject` references, small-int cache & `__hash__`/`__eq__`',
      },
      explanation: {
        vi: 'Mọi biến Python chỉ là nhãn trỏ tới `PyObject` (mang `ob_refcnt` + `ob_type`) trên heap. Khi gán `b = a`, KHÔNG có dữ liệu nào bị copy. Nếu tự viết class bỏ vào `set`/`dict`, Python bắt buộc hợp đồng bất biến: **`a == b ⇒ hash(a) == hash(b)`**.',
        en: 'Every Python variable binds a pointer to a heap `PyObject` (`ob_refcnt` + `ob_type`). Assignment `b = a` copies only the pointer. Any key stored in `dict`/`set` must uphold **`a == b ⇒ hash(a) == hash(b)`**.',
      },
      bullets: [
        {
          vi: '**Small-int cache (`-5..256`) & string interning:** `a = 100; b = 100; a is b` là `True`, nhưng `1000 is 1000` có thể là `False`! Luôn so sánh giá trị bằng `==`, chỉ dùng `is` cho `None` (hoặc sentinel).',
          en: '**Small-int caching (`-5..256`):** `a is b` holds accidentally for small cached ints but fails for larger ints — use `==` for values and reserve `is` strictly for `None` / singletons.',
        },
        {
          vi: '**`list` over-allocation (`listobject.c`):** Mở rộng theo công thức `new_cap ≈ newsize + (newsize >> 3) + (3 or 6)` (~1.125×) để giảm RAM lãng phí xuống ~12.5% mà vẫn đảm bảo `append` `O(1)` amortized.',
          en: '**`list` growth (`listobject.c`):** Over-allocates roughly `1.125×` (`n + (n >> 3) + const`) balancing `O(1)` amortized pushes against only ~12.5% slack memory.',
        },
        {
          vi: '**Mutable vs Hashable:** `tuple` chỉ hashable khi **mọi phần tử bên trong** cũng hashable (`([1], 2)` vẫn unhashable!).',
          en: '**Recursive hashability:** A `tuple` is hashable only if **every nested element** is hashable (`([1], 2)` still raises `TypeError`!).',
        },
      ],
    },
    {
      heading: {
        vi: '2. Compact `dict` (Open Addressing + Perturbation) & `deque` 64-item blocks',
        en: '2. Compact `dict` (Perturbation Probing) & 64-slot `deque`',
      },
      explanation: {
        vi: 'Từ Python 3.6+, `dict` tách thành 2 mảng: bảng thưa `indices` (nhỏ gọn 1–8B mỗi slot) trỏ tới mảng đặc `entries` (`hash, key, value`) → vừa tiết kiệm ~25% RAM, vừa **bảo toàn thứ tự chèn** (insertion-ordered) miễn phí!',
        en: 'Since Python 3.6+, `dict` splits storage into a compact sparse `indices` table pointing into a dense `entries` array (`hash, key, value`) — saving ~25% RAM while preserving **insertion order** for free!',
      },
      bullets: [
        {
          vi: '**Perturbation probing (`dictobject.c`):** Thay vì linear probing `j = (j + 1) % cap` dễ bị dồn cụm, CPython trộn bit cao của hash qua mỗi bước: `j = (5*j + 1 + perturb) & mask; perturb >>= 5` (load factor resize ở `2/3`).',
          en: '**Perturbation probing (`dictobject.c`):** Instead of naive linear probing, CPython mixes high hash bits via `j = (5*j + 1 + perturb) & mask; perturb >>= 5`, resizing at load `2/3`.',
        },
        {
          vi: '**`collections.deque` (khối 64 con trỏ):** Danh sách liên kết kép các block cố định 64 phần tử → `append`/`pop` 2 đầu `O(1)` worst-case không bao giờ resize toàn mảng, nhưng `dq[mid]` chậm `O(n)`.',
          en: '**`collections.deque` (64-item blocks):** Doubly-linked fixed blocks make both ends **worst-case `O(1)`** with zero whole-buffer reallocations, trading away `O(n)` middle indexing.',
        },
        {
          vi: '**`Counter` & `defaultdict`:** `Counter(s) == Counter(t)` sạch và nhanh ở C; chú ý `if d[k] == 0:` trên `defaultdict(int)` sẽ **âm thầm chèn key `k: 0`** vào dict (nên dùng `d.get(k, 0)` khi chỉ đọc!).',
          en: '**`defaultdict` read trap:** Reading `d[k]` on a missing key in `defaultdict(int)` **inserts `k: 0`** and mutates dict length — use `d.get(k, 0)` for read-only checks!',
        },
      ],
    },
    {
      heading: {
        vi: '3. `heapq`, Lazy Deletion & CPython 3.11+ Powersort',
        en: '3. `heapq`, Lazy Deletion & CPython 3.11+ Powersort',
      },
      explanation: {
        vi: 'Thư viện chuẩn Python mạnh nhưng có vài thiết kế tối giản (chỉ có Min-Heap, không có `decrease_key`, sắp xếp nội tại liên tục được tinh chỉnh).',
        en: 'Python’s standard library stays lean with deliberate omissions (min-heap only, no `decrease_key`, evolving C-level sort heuristics).',
      },
      bullets: [
        {
          vi: '**`heapq` là Min-Heap duy nhất:** Giả lập Max-Heap bằng đẩy `-x`. Khi đẩy tuple `(priority, node)`, nếu 2 priority bằng nhau Python sẽ so sánh `node < node` → nổ **`TypeError`** nếu `node` là object/dict! Thêm bộ đếm tăng dần `(priority, seq, node)`.',
          en: '**`heapq` tuple trap:** Python provides only a min-heap (negate keys for max). Ties in `(priority, node)` compare `node < node`, throwing `TypeError` on custom objects — insert a tie-breaker counter `(priority, seq, node)`.',
        },
        {
          vi: '**Lazy Deletion (Dijkstra / Sliding Window Heap):** `heapq` không hỗ trợ xóa giữa `O(log n)`. Chỉ cần bỏ qua phần tử cũ khi pop (`if d > dist[u]: continue` hoặc kiểm tra `idx <= left`!).',
          en: '**Lazy Deletion:** Since `heapq` lacks `decrease_key` / arbitrary remove, leave stale entries in the heap and discard them upon pop (`if d > dist[u]: continue`).',
        },
        {
          vi: '**CPython 3.11+ Powersort (nâng cấp từ Timsort):** Python vẫn dùng run-detection ổn định + Insertion Sort của Timsort (`O(n)` best, `O(n log n)` worst), **NHƯNG từ Python 3.11+** chính sách chọn cặp run để merge đã được thay bằng **Powersort** (Munro & Wild) tối ưu gần như tuyệt đối với entropy độ dài run (nhanh hơn Timsort cổ điển trên nhiều phân bố thật)!',
          en: '**CPython 3.11+ Powersort upgrade:** While retaining Timsort’s stable natural-run detection and Insertion Sort base, **CPython 3.11+ replaced Timsort’s merge-order heuristic with Powersort** (Munro & Wild), achieving near-optimal merge trees with cleaner stack invariants!',
        },
      ],
    },
    {
      heading: {
        vi: '4. Bẫy số học, Aliasing, `getsizeof` & `sys.setrecursionlimit`',
        en: '4. Float precision past `2^53`, aliasing, `getsizeof` & stack limits',
      },
      explanation: {
        vi: 'Những lỗi im lặng nguy hiểm nhất trong Python xảy ra khi toán học hoặc bộ nhớ chạy khác với trực giác từ C++/Java.',
        en: 'Python’s sharpest silent bugs occur where float conversion, aliasing, or introspection diverge from C++/Java intuition.',
      },
      bullets: [
        {
          vi: '**IEEE-754 Float precision mất chính xác sau `2^53`:** Float 64-bit chỉ giữ **53 bit mantissa** (`≈ 9×10^15`). Với số nguyên lớn `x > 2^53`, `int(x / 2)` hay `x ** 0.5` cho kết quả **SAI** (dù `x` là `int` vô hạn)! Luôn dùng `x // 2` và `math.isqrt(x)`!',
          en: '**Float rounding past `2^53`:** IEEE-754 double holds only 53 bits of significand. For large ints `> 2^53`, `int(a / b)` and `int(x ** 0.5)` silently round wrong — always use exact integer `//` and `math.isqrt(x)`!',
        },
        {
          vi: '**Bẫy aliasing & mutable default:** `[[0]*c]*r` dùng chung 1 hàng; `def f(x=[]):` dùng chung list qua mọi lần gọi. Khởi tạo bằng `[[0]*c for _ in range(r)]` và `x=None`.',
          en: '**Aliasing & mutable defaults:** `[[0]*c]*r` aliases rows; `def f(x=[]):` shares one list across calls. Use comprehensions and `x=None`.',
        },
        {
          vi: '**`sys.getsizeof` shallow size & `setrecursionlimit`:** `getsizeof(obj)` không đệ quy vào phần tử con; nâng `setrecursionlimit` không tự nới rộng OS C stack (xem chi tiết ở Nền tảng 02).',
          en: '**`getsizeof` shallow caveat & stack cap:** `sys.getsizeof` measures only the top-level object container, never nested children; raising `setrecursionlimit` never enlarges the OS C stack.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tạo ma trận: `[[0]*c for _ in range(r)]`. Nối chuỗi trong vòng lặp: `"".join(parts)`. Đảo/sắp xếp không mutate: `sorted(xs)` / `xs[::-1]`.',
      en: 'Grids: `[[0]*c for _ in range(r)]`. Strings: `"".join(parts)`. Remember `xs.sort()` returns `None`!',
    },
    {
      vi: 'Chia số nguyên lớn hoặc căn bậc hai chính xác → `a // b` và `math.isqrt(n)` (tuyệt đối tránh `int(n ** 0.5)`!).',
      en: 'Exact big-int division and roots: use `//` and `math.isqrt(n)`, never `int(a / b)` or `int(n ** 0.5)`.',
    },
    {
      vi: 'Đẩy tuple có chứa object tùy biến vào `heapq` → chèn bộ đếm duy nhất `(prio, seq, obj)`.',
      en: 'Tuple keys in `heapq` with non-orderable payloads → add a monotonic `(prio, seq, obj)` tie-breaker.',
    },
    {
      vi: 'Chỉ đọc từ `defaultdict(int)` → dùng `.get(k, 0)` để tránh tự sinh key rác khi duyệt tiếp `for k in d`.',
      en: 'Read-only lookup on a `defaultdict` → use `.get(k, 0)` so iteration size never mutates.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Cú pháp Python', en: 'Python Construct' },
      { vi: 'Cái bẫy ẩn', en: 'Hidden Trap' },
      { vi: 'Cách viết đúng', en: 'Idiomatic Safe Fix' },
    ],
    rows: [
      { label: '`[[0]*c]*r`', metric: 'Aliasing hàng', note: { vi: 'Dùng `[[0]*c for _ in range(r)]`', en: 'Use `[[0]*c for _ in range(r)]`' } },
      { label: '`int(x ** 0.5)`', metric: 'Sai từ `x > 2^53`', note: { vi: 'Dùng `math.isqrt(x)` chính xác', en: 'Use exact `math.isqrt(x)`' } },
      { label: '`return nums.sort()`', metric: 'Trả về `None`', note: { vi: 'Dùng `return sorted(nums)`', en: 'Use `return sorted(nums)`' } },
      { label: '`d[missing]` (`defaultdict`)', metric: 'Tự chèn key 0', note: { vi: 'Dùng `d.get(k, 0)` khi chỉ đọc', en: 'Use `d.get(k, 0)` when reading' } },
      { label: '`heappush(h, (d, obj))`', metric: '`TypeError` khi bằng `d`', note: { vi: 'Đẩy `(d, seq, obj)` kèm bộ đếm', en: 'Push `(d, seq, obj)` counter' } },
      { label: '`sys.getsizeof(lst)`', metric: 'Shallow size', note: { vi: 'Cộng đệ quy mọi object con để ra RAM thực', en: 'Recursively sum child objects for deep RAM' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'Minh họa `2^53` float bug, `heapq` lazy deletion & `defaultdict` trap', en: 'Float bug past `2^53`, `heapq` lazy deletion & `defaultdict`' },
      complexity: 'Exact integer math · O((V+E) log V)',
      code: `import heapq, math
from collections import defaultdict

# 1. Float precision loss past 2^53
n = (1 << 53) + 1
assert int(math.sqrt(n * n)) != n     # float loses low bits!
assert math.isqrt(n * n) == n         # exact integer square root!

# 2. heapq with tie-breaker + lazy deletion pattern
def push_task(h: list, seq: list[int], prio: int, payload: dict) -> None:
    heapq.heappush(h, (prio, seq[0], payload))
    seq[0] += 1  # prevents dict < dict TypeError on equal prio

# 3. defaultdict read-only trap
counts: defaultdict[str, int] = defaultdict(int)
_ = counts['ghost']                   # silently inserts 'ghost': 0!
assert 'ghost' in counts
assert counts.get('safe', 0) == 0 and 'safe' not in counts`,
    },
  ],
  pitfalls: [
    {
      vi: 'Viết `res += ch` trong vòng lặp `n = 10^5` trên chuỗi bất biến (nhiều phiên bản/cách tham chiếu làm suy biến về `O(n²)`).',
      en: 'Repeated `res += ch` concatenation in loops instead of collecting into a list and calling `"".join(parts)`.',
    },
    {
      vi: 'Dùng `int(a / b)` với số âm (`-3 / 2 = -1.5 → -1`) khác hẳn `//` (`-3 // 2 = -2`) VÀ mất chính xác sau `2^53`!',
      en: 'Conflating `int(a / b)` (truncates + loses precision past `2^53`) with `a // b` (exact floor division).',
    },
    {
      vi: 'Đổi key object mutable (ví dụ thêm phần tử vào trường tham gia `__hash__`) sau khi đã đưa vào `set`/`dict` — biến mất vĩnh viễn không tìm lại được!',
      en: 'Mutating an object’s hashed field after inserting it into a `set`/`dict` — orphans the entry permanently.',
    },
    {
      vi: 'Nhầm `b = a.copy()` với `deepcopy` trên ma trận 2D — `a.copy()` chỉ copy con trỏ hàng cấp 1 (shallow copy)!',
      en: 'Calling `grid.copy()` expecting independent nested rows — it only shallow-copies the outer list of row pointers!',
    },
  ],
  quickCheck: [
    {
      id: 'py-q1',
      question: {
        vi: 'Từ CPython 3.11+, thuật toán merge mặc định của `list.sort()` đã được nâng cấp điểm gì so với Timsort gốc?',
        en: 'What did CPython 3.11+ upgrade in `list.sort()` over classic Timsort?',
      },
      answer: {
        vi: 'Thay chính sách chọn cặp run để merge bằng **Powersort** (Munro & Wild), giữ nguyên tính ổn định và natural runs nhưng tạo cây merge tối ưu hơn theo độ dài run.',
        en: 'It replaced Timsort’s merge-order heuristic with **Powersort**, keeping stability and natural runs while computing near-optimal merge trees.',
      },
    },
    {
      id: 'py-q2',
      question: {
        vi: 'Tại sao `sys.getsizeof([[0]*1000 for _ in range(1000)])` chỉ trả về ~8 KB thay vì ~8 MB?',
        en: 'Why does `sys.getsizeof([[0]*1000 for _ in range(1000)])` report ~8 KB instead of ~8 MB?',
      },
      answer: {
        vi: 'Vì `sys.getsizeof` chỉ đo **shallow size** của mảng con trỏ hàng ngoài cùng (1.000 con trỏ × 8B ≈ 8 KB), hoàn toàn không cộng đệ quy 1.000 list con bên trong!',
        en: 'Because `getsizeof` reports only the **shallow** outer buffer of 1,000 row pointers (~8 KB), never descending into the nested row lists.',
      },
    },
    {
      id: 'py-q3',
      question: {
        vi: 'Khi đẩy `(dist, node_obj)` vào `heapq` trong Dijkstra, chuyện gì xảy ra nếu 2 đỉnh có cùng `dist`?',
        en: 'In `heapq`, what happens if two pushed tuples `(dist, node_obj)` tie on `dist`?',
      },
      answer: {
        vi: 'Python thử so sánh `node_obj_1 < node_obj_2`. Nếu class không cài `__lt__` (hoặc là `dict`), Python ném `TypeError` — sửa bằng thêm biến đếm `(dist, seq, node_obj)`.',
        en: 'Python compares `node_obj_1 < node_obj_2` and throws `TypeError` unless `__lt__` exists — fix with a monotonic `(dist, seq, node_obj)` counter.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'CPython Source — `Objects/dictobject.c`',
      authorOrSource: 'Python Core (GitHub)',
      kind: 'docs',
      url: 'https://github.com/python/cpython/blob/main/Objects/dictobject.c',
      sectionHint: {
        vi: 'Comment block đầu file về Compact Dict layout (`indices` + `entries`) & `PERTURB_SHIFT = 5`',
        en: 'Top design comment covering compact `indices`/`entries` split and `PERTURB_SHIFT = 5`',
      },
      whyRead: {
        vi: 'Đọc thiết kế gốc của CPython giải thích vì sao `dict` vừa nhanh O(1), vừa giữ insertion order, vừa tiết kiệm RAM.',
        en: 'Read the actual CPython design notes explaining insertion ordering, perturbation probing, and memory compaction.',
      },
      estimatedTime: '20 min',
      level: 'deep',
    },
    {
      title: 'CPython Source — `Objects/listobject.c`',
      authorOrSource: 'Python Core (GitHub)',
      kind: 'docs',
      url: 'https://github.com/python/cpython/blob/main/Objects/listobject.c',
      sectionHint: {
        vi: 'Tìm `list_resize` (công thức `newsize + (newsize >> 3)`) & chú thích Powersort trong file',
        en: '`list_resize` over-allocation formula (`>> 3`) and `powerloop` / Powersort comments',
      },
      whyRead: {
        vi: 'Kiểm chứng tận nguồn công thức tăng ~1.125× của `list.append()` và cách CPython 3.11+ tích hợp Powersort!',
        en: 'Verify exact ~1.125× growth math and inspect how CPython 3.11+ implements Powersort run merging.',
      },
      estimatedTime: '20 min',
      level: 'deep',
    },
    {
      title: 'Python `collections` — `deque`, `Counter`, `defaultdict`',
      authorOrSource: 'Python Official Docs',
      kind: 'docs',
      url: 'https://docs.python.org/3/library/collections.html',
      sectionHint: {
        vi: 'Mục `deque` (O(1) both ends, `maxlen`), `Counter.most_common` & `defaultdict`',
        en: '`deque` guarantees & `maxlen`, `Counter` multiset ops, and `defaultdict` notes',
      },
      whyRead: {
        vi: 'Nắm đầy đủ các phương thức C-level như `deque.rotate`, `Counter` trừ/giao/hợp giúp rút gọn code phỏng vấn.',
        en: 'Use fast C-level multiset math and bounded `maxlen` deques idiomatically without reinventing loops.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Python `heapq` — Heap Queue Algorithm',
      authorOrSource: 'Python Official Docs',
      kind: 'docs',
      url: 'https://docs.python.org/3/library/heapq.html',
      sectionHint: {
        vi: 'Mục Priority Queue Implementation Notes (tie-breaker & lazy tombstone removal)',
        en: 'Priority Queue Implementation Notes (tie-breaker & REMOVED marker)',
      },
      whyRead: {
        vi: 'Học mẫu lazy-deletion chính chủ từ tài liệu Python để xử lý bài toán cập nhật độ ưu tiên an toàn.',
        en: 'Adopt Python’s canonical tie-breaker counter and lazy-removal pattern for mutable priorities.',
      },
      estimatedTime: '12 min',
      level: 'core',
    },
    {
      title: 'Floating Point Arithmetic: Issues and Limitations',
      authorOrSource: 'Python Official Docs',
      kind: 'docs',
      url: 'https://docs.python.org/3/tutorial/floatingpoint.html',
      sectionHint: {
        vi: 'Mục Representation Error (0.1 + 0.2 != 0.3 & IEEE-754 binary fractions)',
        en: 'Representation Error & IEEE-754 binary53 precision limits',
      },
      whyRead: {
        vi: 'Khắc sâu lý do dùng `//`, `math.isclose`, `math.isqrt` và số nguyên cents thay cho float khi tính toán chính xác.',
        en: 'Eliminate silent float rounding bugs across large integers (`> 2^53`) and decimal currency math.',
      },
      estimatedTime: '12 min',
      level: 'reference',
    },
  ],
  resourceIds: ['py-collections', 'py-heapq', 'py-sorting-howto', 'realpython-memory'],
};
