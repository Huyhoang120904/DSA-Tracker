import type { FoundationTopic } from '@/content/schema';

export const foundation04: FoundationTopic = {
  id: 'dsa-f-data-structures-ram',
  order: 4,
  readMinutes: 30,
  badge: { vi: 'Nền tảng 04', en: 'Foundation 04' },
  shortTitle: { vi: 'Cấu trúc RAM', en: 'DS in RAM' },
  title: {
    vi: 'Cấu trúc dữ liệu cốt lõi dưới tầng RAM',
    en: 'Core Data Structures Under the Hood in RAM',
  },
  summary: {
    vi: 'Mổ xẻ bố trí byte thật của Dynamic Array, Hash Table (chaining vs open addressing, load factor, tombstone & PYTHONHASHSEED DoS), Linked List, Stack/Queue/Deque (ring buffer vs block-linked array), Binary Heap (`heapify` O(n) bằng chứng minh ∑ h/2^(h+1)) và Graph (Adj List, Matrix, CSR).',
    en: 'Dissect the physical RAM layout of dynamic arrays, hash tables (chaining vs open addressing, load factor, tombstones, hash-DoS), linked lists, ring-buffer vs block-linked deques, binary heaps (Floyd `O(n)` `heapify` proof), and graph encodings (adj list, matrix, CSR).',
  },
  whyItMatters: {
    vi: 'Dùng cấu trúc dữ liệu mà không biết cấu tạo RAM giống lái xe không biết phanh nằm đâu. Biết tại sao `heapify` chỉ `O(n)`, tại sao hash table cần tombstone và tại sao CSR nhanh hơn adjacency list giúp bạn trả lời sắc bén mọi câu follow-up vòng Senior/Staff.',
    en: 'Using data structures without knowing their RAM layout leaves you guessing at every follow-up. Understanding Floyd’s `O(n)` `heapify`, tombstone deletion, and CSR graph locality turns surface recall into real engineering mastery.',
  },
  concepts: [
    {
      heading: {
        vi: '1. Dynamic Array & Linked List trên RAM',
        en: '1. Dynamic Arrays vs Linked Lists in RAM',
      },
      explanation: {
        vi: 'Dynamic Array cấp phát một khối nhớ liên tiếp `cap × elem_size`, tính địa chỉ `base + i × elem_size` trong 1 phép nhân/cộng CPU (`O(1)`). Linked List cấp phát từng node rời trên heap kèm 1–2 con trỏ `next`/`prev`.',
        en: 'A Dynamic Array reserves one contiguous buffer `cap × elem_size`, resolving index `i` at `base + i × elem_size` in a single CPU instruction (`O(1)`). A Linked List scatters nodes across the heap with `next`/`prev` pointers.',
      },
      bullets: [
        {
          vi: 'Array thắng về đọc ngẫu nhiên, scan cache locality và RAM/phần tử; thua khi chèn/xóa giữa/đầu (`O(n)` memmove) và resize thỉnh thoảng.',
          en: 'Arrays win random indexing, cache-line scan speed, and bytes/item; they lose on head/middle insert/delete (`O(n)` shifts) and occasional resizes.',
        },
        {
          vi: 'Linked List chèn/xóa `O(1)` **chỉ khi bạn đã cầm sẵn con trỏ node** (như LRU Cache kết hợp `dict`); tìm đến vị trí thứ `i` vẫn tốn `O(n)` pointer chasing!',
          en: 'Linked Lists splice in `O(1)` **only when you already hold the node reference** (e.g., LRU Cache + `dict`); reaching index `i` is still `O(n)` pointer chasing.',
        },
        {
          vi: 'Doubly Linked List tốn 2 con trỏ/node (16B overhead trên 64-bit) so với 1 con trỏ của Singly, đổi lấy xóa node bất kỳ `O(1)` không cần tìm node trước.',
          en: 'Doubly linked nodes add a second pointer (16B overhead on 64-bit) to unlock `O(1)` removal without scanning for the predecessor.',
        },
      ],
    },
    {
      heading: {
        vi: '2. Hash Table: Chaining vs Open Addressing, Load Factor & Hash-DoS',
        en: '2. Hash Tables: Chaining vs Open Addressing, Load Factor & Hash-DoS',
      },
      explanation: {
        vi: 'Hash Table ánh xạ `key → bucket = hash(key) % cap`. Hiệu năng `O(1)` hoàn toàn phụ thuộc **load factor** `α = n / cap` và chất lượng hàm băm.',
        en: 'Hash Tables map `key → bucket = hash(key) % cap`. Their `O(1)` average behavior hinges strictly on **load factor** `α = n / cap` and uniform hashing.',
      },
      bullets: [
        {
          vi: '**Separate Chaining:** Mỗi bucket trỏ tới linked list (hoặc cây RB ở Java HashMap khi chain ≥ 8). Chịu được `α > 1` nhưng tốn con trỏ & dễ cache miss.',
          en: '**Separate Chaining:** Each bucket holds a linked list (Java `HashMap` treeifies to RB-tree at length 8). Tolerates `α > 1` at the cost of extra pointer chasing.',
        },
        {
          vi: '**Open Addressing (Python `dict`, Rust HashMap):** Mọi entry nằm ngay trong mảng phẳng! Khi đụng độ dùng Linear/Quadratic Probing (Python thêm nhiễu bit `perturb >>= 5`!). Giữ `α ≤ 2/3` để tránh **primary clustering**; khi xóa phải đặt **tombstone (`dummy`)** để không làm đứt chuỗi dò của các key phía sau!',
          en: '**Open Addressing (CPython `dict`, Rust `HashMap`):** Entries live flat inside one array! Collisions probe deterministically (CPython shifts `perturb >>= 5`). Load stays `α ≤ 2/3` to limit clustering; deletes write **tombstone (`dummy`)** markers so probe chains stay unbroken!',
        },
        {
          vi: '**Collision DoS & `PYTHONHASHSEED`:** Kẻ tấn công gửi hàng nghìn key cố tình trùng hash sẽ kéo `dict` từ `O(1)` xuống `O(n²)`! Do đó từ Python 3.3+, SipHash được **khởi tạo ngẫu nhiên theo mỗi process** (controlled by `PYTHONHASHSEED`) khiến hash chuỗi khác nhau giữa các lần chạy.',
          en: '**Collision DoS & `PYTHONHASHSEED`:** Crafted colliding keys can degrade a naive hash table from `O(1)` to `O(n²)`! Since Python 3.3, SipHash is **randomized per process** via `PYTHONHASHSEED`, preventing predictable string collision attacks.',
        },
      ],
    },
    {
      heading: {
        vi: '3. Stack, Queue & Deque: Ring Buffer vs Block-Linked Array',
        en: '3. Stack, Queue & Deque: Ring Buffer vs Block-Linked Array',
      },
      explanation: {
        vi: 'Stack dùng 1 mảng động (`push`/`pop` ở cuối `O(1)` amortized). Queue và Deque không thể dùng `list.pop(0)` vì tốn `O(n)` dịch chuyển — cần cấu trúc hai đầu.',
        en: 'Stacks wrap a single dynamic array (`append`/`pop` at the tail in `O(1)` amortized). Queues and Deques cannot call `list.pop(0)` (`O(n)` shift) — they use double-ended layouts.',
      },
      bullets: [
        {
          vi: '**Circular Ring Buffer (Rust `VecDeque`, Go/C++ custom):** Mảng cố định/growable với hai chỉ số `(head, tail)` quay vòng bằng `(idx + 1) % cap` (hoặc `& (cap - 1)` nếu `cap` là lũy thừa 2!). Cả 2 đầu `O(1)`, locality tuyệt đối và tra cứu `q[i]` cũng `O(1)`.',
          en: '**Circular Ring Buffer (Rust `VecDeque`):** One contiguous array with wrap-around `(head, tail)` via `& (cap - 1)` (power-of-2 capacity). Gives `O(1)` both ends, maximum cache locality, and `O(1)` random indexing.',
        },
        {
          vi: '**Block-Linked Array (C++ `std::deque`, CPython `collections.deque`):** Danh sách liên kết kép các **khối mảng cố định** (CPython: 64 con trỏ/khối). `append`/`appendleft`/`pop`/`popleft` đều **worst-case `O(1)`** (không cần resize chép toàn bộ `n` phần tử!), đổi lại truy cập giữa `dq[i]` tốn `O(n)` bước nhảy khối!',
          en: '**Block-Linked Array (CPython `collections.deque`, C++ `std::deque`):** Doubly-linked list of fixed blocks (64 pointers/block in CPython). Both-end push/pop are **worst-case `O(1)`** (no full-array resize!), trading off `O(n)` random indexing `dq[i]`.',
        },
        {
          vi: '**`LIFO` Stack vs `FIFO` Queue trong bộ nhớ:** Đừng dùng Python `list` cho `Queue` (`pop(0)` dịch `n-1` con trỏ = `O(n)`); `deque` giữ nguyên 64 con trỏ/khối nên 100k thao tác `popleft()` chỉ nhảy đúng ~1.562 node block thay vì 5 tỷ lần dịch phần tử!',
          en: '**Stack vs Queue cost at scale:** Never back a FIFO queue with a Python `list` (`pop(0)` shifts `n-1` pointers = `O(n)`); over 100k ops, `deque` hops ~1,562 fixed blocks instead of moving 5 billion pointers!',
        },
      ],
    },
    {
      heading: {
        vi: '4. Binary Heap (chứng minh Floyd O(n)) & mã hóa Đồ thị (CSR)',
        en: '4. Binary Heap (Floyd `O(n)` proof) & Graph Layouts (CSR)',
      },
      explanation: {
        vi: 'Binary Heap là cây nhị phân hoàn chỉnh nén phẳng vào mảng 0-indexed (`left = 2i+1`, `right = 2i+2`, `parent = (i-1)//2`), tốn **0 byte con trỏ**. Đồ thị cũng có 3 bố trí RAM kinh điển tùy mật độ cạnh.',
        en: 'A Binary Heap packs a complete binary tree into a 0-indexed array (`left = 2i+1`, `right = 2i+2`, `parent = (i-1)//2`) with **zero pointer overhead**. Graphs pick among three physical layouts based on density and mutation.',
      },
      bullets: [
        {
          vi: '**Chứng minh Floyd `heapify` = `O(n)` (không phải `O(n log n)`!):** Sift-down từ node cuối lên gốc: có tối đa `⌈n / 2^(h+1)⌉` node ở độ cao `h`, mỗi node hạ tối đa `h` bước. Tổng công `T(n) ≤ n · ∑(h=0..∞) h / 2^(h+1)`. Đặt `S = ∑(h=1..∞) h/2^h = 2` (vì `S - S/2 = ∑ 1/2^h = 1`), nên `∑ h/2^(h+1) = S/2 = 1` → **`T(n) ≤ c·n = O(n)`**!',
          en: '**Floyd’s `O(n)` `heapify` proof:** Sifting down bottom-up touches at most `⌈n / 2^(h+1)⌉` nodes at height `h`, each falling at most `h` levels. Work `≤ n · ∑(h=0..∞) h / 2^(h+1)`. Since `∑(h=1..∞) h/2^h = 2` (`S - S/2 = ∑ 1/2^h = 1`), dividing by 2 gives `∑ h/2^(h+1) = 1` → **`T(n) = O(n)`**!',
        },
        {
          vi: '**Adjacency List vs Adjacency Matrix:** List tốn `O(V + E)` (tối ưu cho đồ thị thưa `E ≪ V²`, duyệt hàng xóm đúng `deg(u)`). Matrix tốn `O(V²)` (lợi thế kiểm tra cạnh `(u, v)` trong `O(1)` trên đồ thị dày `E ≈ V²`).',
          en: '**Adjacency List vs Matrix:** Lists use `O(V + E)` and iterate neighbors in `O(deg(u))` (best for sparse graphs). Matrices use `O(V²)` and test edge `(u, v)` in `O(1)` (dense graphs only).',
        },
        {
          vi: '**CSR (Compressed Sparse Row) cho đồ thị tĩnh siêu lớn:** Nén toàn bộ danh sách kề vào đúng 2 mảng phẳng: `offsets[V+1]` và `edges[E]`. Hàng xóm của `u` nằm liên tiếp tại `edges[offsets[u] : offsets[u+1]]` → cache locality hoàn hảo, dùng trong Graph DB / HPC!',
          en: '**CSR (Compressed Sparse Row) for massive static graphs:** Flattens all adjacency lists into just two arrays — `offsets[V+1]` and `edges[E]` — placing `u`’s neighbors contiguously for peak cache locality!',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Cần build heap từ mảng có sẵn `nums` → gọi `heapq.heapify(nums)` (`O(n)` Floyd), đừng lặp `heappush` (`O(n log n)`).',
      en: 'Building a heap from an existing array? Call `heapq.heapify(nums)` (`O(n)` Floyd), not `n` `heappush` calls (`O(n log n)`).',
    },
    {
      vi: 'BFS hoặc sliding window cần `popleft()` → luôn dùng `collections.deque`, tuyệt đối cấm `list.pop(0)`.',
      en: 'Need `popleft()` in BFS or monotonic queues? Always use `collections.deque`, never `list.pop(0)`.',
    },
    {
      vi: 'Open addressing hash table xuống cấp nhanh khi `α → 1` — luôn giữ `α ≤ 0.67–0.75` và dùng tombstone khi xóa.',
      en: 'Open-addressing tables degrade sharply as `α → 1`; resize around `0.67–0.75` and preserve probe chains with tombstones.',
    },
    {
      vi: 'Đồ thị phỏng vấn hầu như luôn thưa (`E ~ V`) → mặc định dùng `defaultdict(list)` (Adjacency List).',
      en: 'Interview graphs are almost always sparse (`E ~ V`) — default to adjacency lists.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Cấu trúc dữ liệu', en: 'Data Structure' },
      { vi: 'Bố trí RAM & Overhead', en: 'RAM Layout & Overhead' },
      { vi: 'Đọc / Chèn đầu / Giữa / Cuối', en: 'Index / Head / Mid / Tail' },
    ],
    rows: [
      { label: 'Dynamic Array (`list`)', metric: 'Liền kề (+~12.5% slack)', note: { vi: 'O(1) / O(n) / O(n) / O(1) amort.', en: 'O(1) / O(n) / O(n) / O(1) amort.' } },
      { label: 'Doubly Linked List', metric: 'Rời rạc (+2 ptr/node)', note: { vi: 'O(n) / O(1) / O(1)* / O(1)', en: 'O(n) / O(1) / O(1)* w/ ptr / O(1)' } },
      { label: 'Ring Buffer Deque', metric: 'Mảng vòng (cap = 2^k)', note: { vi: 'O(1) / O(1) am. / O(n) / O(1) am.', en: 'O(1) / O(1) am. / O(n) / O(1) am.' } },
      { label: 'Block Deque (CPython)', metric: 'Khối 64 ptrs liên kết kép', note: { vi: 'O(n) / O(1) / O(n) / O(1) worst', en: 'O(n) / O(1) / O(n) / O(1) worst' } },
      { label: 'Hash Table (Open Addr.)', metric: 'Mảng phẳng (α ≤ 2/3)', note: { vi: 'Key lookup/insert/del: O(1) TB', en: 'Lookup/insert/del: O(1) avg, tombstone' } },
      { label: 'Binary Heap', metric: 'Mảng phẳng (0 ptr!)', note: { vi: 'Peek O(1), push/pop O(log n), heapify O(n)', en: 'Peek O(1), push/pop O(log n), heapify O(n)' } },
      { label: 'Graph CSR', metric: '`offsets[V+1] + edges[E]`', note: { vi: 'Đồ thị tĩnh; scan kề nhanh nhất cache', en: 'Static graphs; fastest cache-friendly scan' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'Min-Heap bằng mảng phẳng (Floyd heapify) & Ring Buffer Queue', en: 'Flat-array Min-Heap & Power-of-2 Ring Buffer' },
      complexity: 'heapify: O(n) · RingBuffer: O(1) am.',
      code: `def floyd_heapify(a: list[int]) -> None:
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):  # leaves already satisfy heap property
        while (left := 2 * i + 1) < n:
            right = left + 1
            best = right if right < n and a[right] < a[left] else left
            if a[i] <= a[best]:
                break
            a[i], a[best] = a[best], a[i]
            i = best

class RingQueue:
    def __init__(self, cap_pow2: int = 8) -> None:
        self.buf: list[int | None] = [None] * cap_pow2
        self.head = self.size = 0

    def push(self, x: int) -> None:
        if self.size == len(self.buf):
            old = self.buf
            self.buf = [None] * (len(old) * 2)
            for k in range(self.size):
                self.buf[k] = old[(self.head + k) & (len(old) - 1)]
            self.head = 0
        tail = (self.head + self.size) & (len(self.buf) - 1)
        self.buf[tail] = x
        self.size += 1`,
      explanation: {
        vi: 'Vòng lặp `floyd_heapify` bắt đầu ở `n // 2 - 1` vì nửa sau là nút lá (độ cao 0, không cần hạ). `RingQueue` dùng phép bitwise `& (cap - 1)` thay `% cap`.',
        en: '`floyd_heapify` starts at `n // 2 - 1` because half the array is height-0 leaves. `RingQueue` replaces `% cap` with `& (cap - 1)` using power-of-2 sizing.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Trong Hash Table open-addressing, đặt slot đã xóa về `EMPTY` thay vì `TOMBSTONE` → phá đứt chuỗi dò và gây `KeyError` giả!',
      en: 'Clearing deleted slots to `EMPTY` instead of `TOMBSTONE` in open addressing — silently breaks probe chains and loses live keys!',
    },
    {
      vi: 'Tin rằng `collections.deque[k]` là `O(1)` như `list[k]` — thực tế tra cứu giữa của CPython `deque` mất `O(n)` duyệt khối!',
      en: 'Assuming `collections.deque[mid]` is `O(1)` like `list[mid]` — CPython walks linked 64-item blocks in `O(n)`!',
    },
    {
      vi: 'Xây Min-Heap bằng vòng `for x in nums: heappush(h, x)` (`O(n log n)`) thay vì `heapq.heapify(nums)` (`O(n)`).',
      en: 'Building a heap via `n` `heappush` calls (`O(n log n)`) instead of `heapq.heapify` (`O(n)`).',
    },
    {
      vi: 'Dùng adjacency matrix `V×V` cho đồ thị thưa `V = 50_000` (tràn RAM tức thì).',
      en: 'Choosing an adjacency matrix for a sparse `V = 50,000` graph (instant OOM).',
    },
  ],
  quickCheck: [
    {
      id: 'ds-q1',
      question: {
        vi: 'Vì sao `heapify` từ dưới lên chỉ mất `O(n)` thay vì `O(n log n)`?',
        en: 'Why does bottom-up `heapify` run in `O(n)` instead of `O(n log n)`?',
      },
      answer: {
        vi: 'Vì 50% số node là lá (0 bước hạ), 25% hạ tối đa 1 bước, 12.5% hạ tối đa 2 bước... Tổng `n · ∑ h/2^(h+1) = n · 1 = O(n)`.',
        en: 'Half the nodes are leaves (0 swaps), a quarter fall ≤ 1 level, an eighth ≤ 2 levels, summing via `n · ∑ h/2^(h+1) ≤ n = O(n)`.',
      },
    },
    {
      id: 'ds-q2',
      question: {
        vi: 'Khi xóa 1 key trong open-addressing hash table, chuyện gì xảy ra nếu ta đánh dấu ô đó là trống hoàn toàn (`EMPTY`)?',
        en: 'In open addressing, what breaks if deletion marks a slot `EMPTY` instead of a `TOMBSTONE`?',
      },
      answer: {
        vi: 'Các key khác từng va chạm và dò vượt qua ô đó sẽ không tìm thấy nữa vì hàm lookup dừng sớm ngay khi gặp `EMPTY`!',
        en: 'Subsequent lookups for keys that probed past that slot stop prematurely at `EMPTY` and falsely report "not found".',
      },
    },
    {
      id: 'ds-q3',
      question: {
        vi: 'Khi nào CSR vượt trội hơn `defaultdict(list)` cho biểu diễn đồ thị?',
        en: 'When does CSR beat an adjacency list (`defaultdict(list)`) for storing a graph?',
      },
      answer: {
        vi: 'Khi đồ thị **tĩnh** (ít/không thêm xóa cạnh) và rất lớn: CSR nén mọi hàng xóm vào 2 mảng phẳng liên tiếp, loại bỏ overhead `PyObject`/con trỏ và tối đa hóa cache hit.',
        en: 'When the graph is large and **static**: CSR packs all edges into two flat contiguous arrays, eliminating per-node allocations and maximizing cache locality.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Open Data Structures (Python / Pseudocode Edition)',
      authorOrSource: 'Pat Morin',
      kind: 'book',
      url: 'https://opendatastructures.org/',
      sectionHint: {
        vi: 'Ch. 2 (Array-Based Lists), Ch. 3 (Linked Lists), Ch. 5 (Hash Tables) & Ch. 10 (Heaps)',
        en: 'Ch. 2 (Array-Based Lists), Ch. 3 (Linked Lists), Ch. 5 (Hash Tables) & Ch. 10 (Heaps)',
      },
      whyRead: {
        vi: 'Xem triển khai sạch từ đầu của ring buffer, linear probing + tombstone và chứng minh đầy đủ độ cao/chi phí heap.',
        en: 'Study clean from-scratch implementations of circular arrays, linear probing with tombstones, and binary heap invariants.',
      },
      estimatedTime: '45 min',
      level: 'deep',
    },
    {
      title: 'VisuAlgo — Hash Table (Chaining vs Open Addressing)',
      authorOrSource: 'NUS VisuAlgo',
      kind: 'visualizer',
      url: 'https://visualgo.net/en/hashtable',
      sectionHint: {
        vi: 'Thử chuyển đổi Linear Probing vs Quadratic vs Chaining khi tăng α vượt 0.7',
        en: 'Toggle Linear Probing vs Quadratic vs Separate Chaining as load factor α passes 0.7',
      },
      whyRead: {
        vi: 'Quan sát trực quan hiện tượng primary clustering và vai trò của tombstone `DEL` khi chèn/tìm/xóa.',
        en: 'Watch primary clustering emerge and see how `DEL` tombstones preserve search correctness live.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Tech Interview Handbook — Hash Table',
      authorOrSource: 'Yangshun Tay',
      kind: 'blog',
      url: 'https://www.techinterviewhandbook.org/algorithms/hash-table/',
      sectionHint: {
        vi: 'Mục Collision Resolution, Time Complexity & Corner Cases',
        en: 'Collision Resolution, Time Complexity & Corner Cases',
      },
      whyRead: {
        vi: 'Nắm nhanh các trade-off và câu hỏi bẫy phỏng vấn xoay quanh hash collision, resize và lựa chọn key.',
        en: 'Consolidate high-frequency interview questions around collisions, resizing cost, and hashable keys.',
      },
      estimatedTime: '10 min',
      level: 'core',
    },
    {
      title: 'Algorithms, 4th Edition',
      authorOrSource: 'Robert Sedgewick & Kevin Wayne (Princeton)',
      kind: 'book',
      url: 'https://algs4.cs.princeton.edu/home/',
      sectionHint: {
        vi: 'Sec 1.3 (Bags/Queues/Stacks), 2.4 (Priority Queues) & 3.4 (Hash Tables)',
        en: 'Sections 1.3 (Stacks/Queues), 2.4 (Priority Queues) & 3.4 (Hash Tables)',
      },
      whyRead: {
        vi: 'Đọc phần phân tích chi phí probe thực tế của linear probing theo hàm của load factor `α` (Knuth’s formula).',
        en: 'Read Knuth’s exact probe-count curves for linear probing as a function of load factor `α`.',
      },
      estimatedTime: '35 min',
      level: 'deep',
    },
  ],
  resourceIds: ['hash-table-guide', 'visualgo', 'usfca-viz', 'realpython-dsa'],
};
