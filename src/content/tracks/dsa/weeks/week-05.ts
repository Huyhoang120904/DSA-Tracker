import { defineWeek, type DsaLesson } from '@/content/schema';

export const week05 = defineWeek<DsaLesson>({
  week: 5,
  phase: 1,
  title: {
    vi: 'Danh sách liên kết (Linked Lists)',
    en: 'Linked Lists',
  },
  subtitle: {
    vi: 'Kỷ luật con trỏ: dummy node, fast/slow runners và thiết kế LRU Cache.',
    en: 'Pointer discipline: dummy nodes, fast/slow runners, and LRU Cache.',
  },
  shortLabel: {
    vi: 'Linked Lists',
    en: 'Linked Lists',
  },
  topicKey: 'Linked Lists',
  focusPatterns: [
    'Dummy Head Node',
    'In-Place Reversal',
    'Fast & Slow Pointers',
    'HashMap + Doubly Linked List',
  ],
  prerequisites: [2],
  mindmap: { cx: 624, y: 222 },
  resourceIds: ['linked-list-patterns', 'python-tutor', 'visualgo', 'tih-cheatsheets'],
  capsule: {
    title: {
      vi: 'Database Indexing & B-Tree',
      en: 'Database Indexing & B-Trees',
    },
    category: 'DBMS / SQL',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Vì sao index tăng tốc đọc (tra cứu B-Tree O(log n)) nhưng làm chậm thao tác INSERT/UPDATE/DELETE.',
        en: 'Why indexes speed up reads (O(log n) B-Tree lookup) but add overhead to INSERT/UPDATE/DELETE.',
      },
      {
        vi: 'Quy tắc tiền tố trái nhất cho composite index: index (a, b) hỗ trợ a và (a, b), không hỗ trợ riêng b.',
        en: 'Composite index leftmost-prefix rule: index on (a, b) serves a and (a, b), not b alone.',
      },
      {
        vi: 'Clustered (primary) vs secondary (non-clustered) index và covering index.',
        en: 'Clustered (primary) vs secondary (non-clustered) indexes and covering indexes.',
      },
      {
        vi: 'Khi nào full table scan lại nhanh hơn index (bảng nhỏ, độ chọn lọc thấp).',
        en: 'When a full table scan is faster than using an index (small tables, low selectivity).',
      },
    ],
    interviewPrompt: {
      vi: 'Vì sao đánh index lên tất cả các cột trong bảng lại làm hệ thống production chậm đi?',
      en: 'Why would adding an index on every column actually hurt production performance?',
    },
    resourceIds: ['use-the-index-luke'],
  },
  theory: {
    readMinutes: 16,
    diagramKey: 4,
    mentalModel: {
      vi: 'Linked List không có chỉ số O(1) — sức mạnh của nó nằm ở nối lại liên kết O(1) khi đã đứng tại node. Hai thói quen cứu sống 90% bài phỏng vấn: tạo `dummy = ListNode(0, head)` để triệt tiêu trường hợp đặc biệt ở đầu danh sách, và luôn lưu `nxt = curr.next` trước khi đổi hướng con trỏ.',
      en: 'Linked lists lack O(1) indexing — their power is O(1) pointer rewiring once positioned. Two habits eliminate 90% of bugs: add a `dummy` sentinel before `head`, and always save `nxt = curr.next` before overwriting `curr.next`.',
    },
    analogy: {
      vi: 'Giống đoàn tàu hỏa: muốn tháo toa `B` để nối ngược lại về `A`, bạn phải nhờ tay nắm giữ móc nối tới toa `C` (`nxt`) trước, kẻo cả phần tàu phía sau trôi mất.',
      en: 'Like train cars: before uncoupling car B to point back at A, hold onto car C (`nxt`) so the rest of the train never drifts away.',
    },
    diagramCaption: {
      vi: 'Dùng nút giả Dummy đứng trước Head và bộ 3 biến (prev, curr, nxt) để đảo chiều mũi tên an toàn tại chỗ.',
      en: 'Use a Dummy sentinel before Head and the 3-pointer tuple (prev, curr, nxt) to reverse arrows safely in place.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Xóa / chèn / gộp node có thể làm thay đổi `head`',
          en: 'Delete/insert/merge that may change `head`',
        },
        pattern: 'Dummy Head Sentinel',
        complexity: 'O(n) / O(1)',
        why: {
          vi: 'Không cần viết nhánh `if head == ...` rời rạc.',
          en: 'Eliminates special-case branching on the head node.',
        },
      },
      {
        signal: {
          vi: 'Tìm điểm giữa, kiểm tra chu trình hoặc node bắt đầu chu trình',
          en: 'Find midpoint, detect cycle, or locate cycle entry',
        },
        pattern: "Floyd's Fast & Slow",
        complexity: 'O(n) / O(1)',
        why: {
          vi: '`fast` đi 2 bước/lần, `slow` đi 1 bước/lần — luôn gặp nhau trong chu trình.',
          en: '2x speed meets 1x speed inside any cycle in O(n) time / O(1) space.',
        },
      },
      {
        signal: {
          vi: 'Đảo chiều toàn bộ, một đoạn `[l..r]`, hoặc theo nhóm `k` node',
          en: 'Reverse full list, sublist, or k-groups in place',
        },
        pattern: '3-Pointer Reversal',
        complexity: 'O(n) / O(1)',
        why: {
          vi: 'Lưu `nxt`, bẻ `curr.next = prev`, tịnh tiến cả hai.',
          en: 'Save `nxt`, flip `curr.next = prev`, advance both.',
        },
      },
      {
        signal: {
          vi: 'LRU Cache: `get` và `put` đều bắt buộc O(1)',
          en: 'LRU Cache with strict O(1) get and put',
        },
        pattern: 'HashMap + Doubly Linked List',
        complexity: 'O(1) / O(cap)',
        why: {
          vi: 'Dict tìm node O(1), DLL tháo/gắn lên đầu & đuổi đuôi O(1).',
          en: 'Dict finds node in O(1); DLL promotes/evicts in O(1).',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung đảo chiều Linked List tại chỗ (4 dòng vàng)',
        en: 'In-Place Linked List Reversal (4 Golden Lines)',
      },
      code: `def reverse_list(head: ListNode | None) -> ListNode | None:
    prev, curr = None, head
    while curr:
        nxt = curr.next    # 1. save forward link
        curr.next = prev   # 2. flip pointer backward
        prev = curr        # 3. advance prev
        curr = nxt         # 4. advance curr
    return prev`,
    },
    dryRun: {
      input: '1 -> 2 -> 3 -> None',
      steps: [
        {
          vi: 'Ban đầu: prev=None, curr=1.',
          en: 'Start: prev=None, curr=1.',
        },
        {
          vi: 'Bước 1: nxt=2, bẻ 1→None, prev=1, curr=2.',
          en: 'Step 1: nxt=2, flip 1→None, prev=1, curr=2.',
        },
        {
          vi: 'Bước 2: nxt=3, bẻ 2→1, prev=2, curr=3.',
          en: 'Step 2: nxt=3, flip 2→1, prev=2, curr=3.',
        },
        {
          vi: 'Bước 3: nxt=None, bẻ 3→2, prev=3, curr=None → trả prev (3).',
          en: 'Step 3: nxt=None, flip 3→2, prev=3, curr=None → return 3.',
        },
      ],
      output: '3 -> 2 -> 1 -> None',
    },
    pitfalls: [
      {
        vi: 'Truy cập `fast.next.next` mà quên kiểm tra `while fast and fast.next:` → lỗi `AttributeError: NoneType`.',
        en: 'Reading `fast.next.next` without checking `while fast and fast.next:` → `AttributeError`.',
      },
      {
        vi: 'Quên ngắt liên kết cũ (`head.next = None` hoặc `tail.next = None`) gây ra chu trình ẩn vô hạn (infinite loop).',
        en: 'Leaving an old forward link behind and accidentally forming an infinite cycle.',
      },
      {
        vi: 'Trả nhầm `head` thay vì `dummy.next` sau khi chèn/xóa node đầu.',
        en: 'Returning stale `head` instead of `dummy.next` after mutations.',
      },
      {
        vi: 'Trong Doubly Linked List (LRU Cache), cập nhật thiếu 1 trong 4 con trỏ khi tháo/gắn node làm đứt liên kết ngược `prev`.',
        en: 'In a Doubly Linked List (LRU), forgetting one of the 4 pointer updates and corrupting `prev` links.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w4-nodes-vs-arrays',
        title: {
          vi: 'Node con trỏ (Linked List) vs Mảng động (Dynamic Array)',
          en: 'Pointer Nodes vs Dynamic Arrays',
        },
        explanation: {
          vi: 'Trái ngược với mảng nằm liên tiếp trên RAM, mỗi `ListNode` được cấp phát rải rác trên **heap** và nối với nhau qua con trỏ `.next` (và `.prev` với danh sách liên kết đôi). Hiểu sự đánh đổi này giúp bạn trả lời sắc bén câu hỏi hệ thống: "Tại sao thực tế CPU thích mảng hơn dù Linked List chèn đầu O(1)?"',
          en: 'Unlike contiguous arrays, each `ListNode` is allocated independently on the **heap** and chained via `.next` (plus `.prev` in a doubly linked list). Understanding this trade-off answers classic CS questions like why CPUs often favor arrays even when Linked List head inserts are O(1).',
        },
        bullets: [
          {
            vi: '**Cache locality**: mảng đọc liền một dải RAM nạp vào L1/L2 CPU cache nên duyệt cực nhanh. Linked List bị nhảy địa chỉ ngẫu nhiên trên heap (pointer chasing) → nhiều cache miss hơn.',
            en: '**Cache locality**: arrays stream adjacent bytes into L1/L2 CPU cache lines. Linked lists jump across random heap addresses (pointer chasing), causing frequent cache misses.',
          },
          {
            vi: '**Chi phí bộ nhớ**: mỗi node phải gánh thêm con trỏ `.next` (và `.prev` với DLL), làm overhead bộ nhớ lớn hơn mảng chứa thuần dữ liệu.',
            en: '**Memory overhead**: every node carries extra pointer fields (`.next`, and `.prev` for DLL) beyond its payload.',
          },
          {
            vi: '**Khi nào Linked List thắng tuyệt đối?** Khi bạn ĐÃ giữ sẵn tham chiếu tới node (vd qua HashMap trong LRU Cache) và cần tháo/nối lại giữa danh sách trong **O(1)** thực sự mà không phải dịch chuyển phần tử hay resize mảng!',
            en: '**When Linked Lists win cleanly:** when you ALREADY hold a reference to the node (e.g., via HashMap in an LRU Cache) and need strict **O(1)** splicing/eviction without array shifting or resizing!',
          },
        ],
        keyInsight: {
          vi: 'Chèn/xóa trên Linked List chỉ là O(1) nếu bạn đã đứng tại node đó; nếu còn phải duyệt từ `head` để tìm vị trí thì tổng chi phí vẫn là O(n).',
          en: 'Linked List insertion/deletion is O(1) ONLY once you hold the node reference; finding the position from `head` still costs O(n).',
        },
        complexityTable: [
          {
            operation: 'Access index i',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Array là O(1); Linked List buộc đi từng `.next`',
              en: 'Array is O(1); Linked List must walk `.next`',
            },
          },
          {
            operation: 'Prepend (at head)',
            average: 'O(1)',
            worst: 'O(1)',
            note: {
              vi: 'Array `insert(0)` là O(n) vì phải dịch mảng',
              en: 'Array `insert(0)` is O(n) due to shifting',
            },
          },
          {
            operation: 'Append (with tail ptr)',
            average: 'O(1)',
            worst: 'O(1)',
            note: {
              vi: 'Array là O(1) khấu hao (có thể resize)',
              en: 'Array is amortized O(1) (occasional resize)',
            },
          },
          {
            operation: 'Splice / delete known node',
            average: 'O(1)*',
            worst: 'O(1)*',
            note: {
              vi: 'Singly cần `prev`; Doubly tự biết `node.prev`',
              en: 'Singly needs `prev`; Doubly uses `node.prev` directly',
            },
          },
          {
            operation: 'Search by value',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Không dùng được Binary Search trên Linked List',
              en: 'Cannot binary search without random access',
            },
          },
        ],
      },
      {
        id: 'w4-dummy-and-reversal',
        title: {
          vi: 'Nút giả Dummy Head & Đảo chiều 3 con trỏ',
          en: 'Dummy Head Sentinel & 3-Pointer Reversal',
        },
        explanation: {
          vi: 'Phần lớn bug Linked List khi phỏng vấn xảy ra ở node đầu tiên (`head`) hoặc danh sách rỗng (`None`). Đặt một node giả `dummy = ListNode(0, head)` ngay trước `head` biến node đầu trở thành một node bình thường có tiền bối `prev = dummy`. Cuối hàm chỉ việc `return dummy.next`.',
          en: 'Most interview Linked List bugs happen at the `head` node or empty list (`None`). Placing a sentinel `dummy = ListNode(0, head)` makes the real head look like any interior node with a predecessor `prev = dummy`. Simply `return dummy.next` at the end.',
        },
        bullets: [
          {
            vi: 'Đảo chiều **lặp (Iterative)** dùng 3 biến `(prev, curr, nxt)` theo đúng thứ tự: **1. Lưu `nxt` → 2. Bẻ `curr.next = prev` → 3. Tiến `prev` → 4. Tiến `curr`**. Chi phí: Time **O(n)**, Space **O(1)**.',
            en: '**Iterative** 3-pointer reversal strictly follows: **1. Save `nxt` → 2. Flip `curr.next = prev` → 3. Advance `prev` → 4. Advance `curr`**. Time **O(n)**, Space **O(1)**.',
          },
          {
            vi: 'Đảo chiều **đệ quy (Recursive)** trông rất ngắn nhưng lại tiêu tốn **O(n) bộ nhớ call stack** (và dễ bị `RecursionError` với danh sách > 1000 node trong Python!). Phỏng vấn luôn ưu tiên bản lặp O(1) space.',
            en: '**Recursive** reversal looks slick but consumes **O(n) call-stack space** (and risks `RecursionError` on >1000 nodes in Python!). Always prefer the O(1)-space iterative loop in interviews.',
          },
          {
            vi: 'Bẫy gộp `Merge Two Sorted Lists` / `Remove Nth Node From End`: tạo `dummy`, di chuyển `tail` hoặc cặp con trỏ cách nhau `n`, cuối cùng trả `dummy.next` — không bao giờ sợ xóa trúng `head`!',
            en: 'For `Merge Two Sorted Lists` and `Remove Nth From End`, start with `dummy` and return `dummy.next` — deleting the real `head` becomes completely effortless.',
          },
        ],
        keyInsight: {
          vi: 'Trước khi ghi đè bất kỳ con trỏ `.next` nào, hãy kiểm tra bằng mắt: "Mình đã giữ tham chiếu tới node phía sau chưa?"',
          en: 'Before overwriting any `.next` link, ask: "Do I still hold a reference to the node that used to follow it?"',
        },
        codeExample: {
          title: {
            vi: 'Dummy Head: Xóa node thứ N từ cuối trong 1 lượt duyệt',
            en: 'Dummy Head: Remove Nth Node From End in One Pass',
          },
          complexity: 'Time O(n) · Space O(1)',
          code: `class ListNode:
    def __init__(self, val: int = 0, next: 'ListNode | None' = None) -> None:
        self.val = val
        self.next = next

def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    dummy = ListNode(0, head)
    slow = fast = dummy

    # Advance fast n steps ahead so gap between fast & slow is n
    for _ in range(n):
        if fast.next is None:
            return head
        fast = fast.next

    # Move both until fast lands on last node; slow sits right BEFORE target
    while fast.next:
        slow = slow.next  # type: ignore[assignment]
        fast = fast.next

    slow.next = slow.next.next  # type: ignore[union-attr]
    return dummy.next`,
        },
      },
      {
        id: 'w4-floyd-proof',
        title: {
          vi: 'Rùa và Thỏ (Floyd’s Tortoise & Hare) — Chứng minh tìm cửa chu trình',
          en: "Floyd's Tortoise & Hare Proof",
        },
        explanation: {
          vi: 'Dùng `slow` đi 1 bước/lần và `fast` đi 2 bước/lần giải quyết được cả 3 bài kinh điển chỉ với **O(1) bộ nhớ phụ**: (1) tìm điểm giữa (khi `fast` tới cuối, `slow` ở giữa), (2) phát hiện có chu trình hay không (trong chu trình, `fast` tiến lại gần `slow` 1 node mỗi bước nên chắc chắn đuổi kịp, không bao giờ nhảy cóc qua!), và (3) tìm đúng **node bắt đầu chu trình**.',
          en: 'Advancing `slow` by 1 and `fast` by 2 solves three classics in **O(1) space**: (1) midpoint (when `fast` hits the end, `slow` is halfway), (2) cycle detection (inside a cycle, `fast` closes the gap by 1 node per step, so it MUST collide with `slow`), and (3) locating the exact **cycle entry node**.',
        },
        bullets: [
          {
            vi: '**Chứng minh pha 2 tìm cửa chu trình**: gọi `a` = khoảng cách từ `head` đến cửa chu trình, `b` = khoảng cách từ cửa đến điểm gặp nhau, và `C` = độ dài vòng chu trình. Khi gặp nhau, `slow` đi được `a + b`, `fast` đi được `2(a + b) = a + b + k·C`. Suy ra **`a + b = k·C`**, hay **`a ≡ -b (mod C)`**!',
            en: '**Phase-2 entry proof**: let `a` = distance from `head` to cycle entry, `b` = entry to meeting point, `C` = cycle length. At meeting, `fast` traveled `2(a + b) = a + b + k·C`, so **`a + b = k·C`**, meaning **`a ≡ -b (mod C)`**!',
          },
          {
            vi: 'Ý nghĩa cực đẹp: đặt lại một con trỏ `p1 = head`, giữ `p2` tại điểm gặp nhau, rồi cho **cả hai đi từng bước 1**. Sau đúng `a` bước, `p1` tới cửa chu trình và `p2` cũng vừa đi nốt phần còn lại của vòng tròn để chạm mặt `p1` đúng ngay tại cửa!',
            en: 'Takeaway: reset `p1 = head`, keep `p2` at the meeting point, and advance **both by 1 step at a time**. After exactly `a` steps, `p1` arrives at the cycle entry just as `p2` finishes wrapping around to meet it there!',
          },
          {
            vi: 'Nếu cần cắt đôi list ở giữa (như Palindrome Linked List hoặc Merge Sort trên Linked List), nhớ kiểm tra `while fast and fast.next:` và chọn điểm bắt đầu `fast = head` hoặc `fast = head.next` tùy muốn `slow` dừng ở giữa-trái hay giữa-phải với list chẵn.',
            en: 'For splitting even-length lists (Palindrome / Merge Sort), `fast = head` puts `slow` on the right-middle; `fast = head.next` puts `slow` on the left-middle.',
          },
        ],
        keyInsight: {
          vi: 'Không chỉ nhớ công thức reset `p1 = head`: nắm đúng 1 dòng phương trình `2(a + b) = a + b + kC ⇒ a = kC - b` giúp bạn chứng minh trôi chảy trước mọi interviewer!',
          en: 'Remember the single equation `2(a + b) = a + b + kC ⇒ a = kC - b` — interviewers love seeing the clean 10-second proof.',
        },
        codeExample: {
          title: {
            vi: 'Linked List Cycle II — Phát hiện & tìm đúng cửa chu trình',
            en: 'Linked List Cycle II — Detect & Find Cycle Entry',
          },
          complexity: 'Time O(n) · Space O(1)',
          code: `def detect_cycle_entry(head: ListNode | None) -> ListNode | None:
    slow = fast = head
    # Phase 1: detect collision
    while fast and fast.next:
        slow = slow.next          # type: ignore[assignment]
        fast = fast.next.next
        if slow is fast:
            # Phase 2: reset one pointer to head, walk both at speed 1
            entry = head
            while entry is not slow:
                entry = entry.next  # type: ignore[assignment]
                slow = slow.next    # type: ignore[assignment]
            return entry
    return None`,
        },
      },
      {
        id: 'w4-lru-cache',
        title: {
          vi: 'Kiến trúc LRU Cache: HashMap + Doubly Linked List (O(1) tuyệt đối)',
          en: 'LRU Cache Architecture: HashMap + Doubly Linked List',
        },
        explanation: {
          vi: 'LRU Cache (Least Recently Used) là bài thiết kế kinh điển kết hợp sức mạnh của Tuần 2 và Tuần 5: cần **tìm theo key O(1)** (dùng `dict: key -> Node`) VÀ cần **đẩy node lên mới nhất / đuổi node cũ nhất O(1)** (dùng **Doubly Linked List** với hai sentinel cố định `head` và `tail`).',
          en: 'LRU Cache is the capstone synthesis of Weeks 2 & 5: it needs **O(1) lookup by key** (`dict: key -> Node`) AND **O(1) promote-to-MRU / evict-LRU** (a **Doubly Linked List** bookended by two dummy sentinels, `head` and `tail`).',
        },
        bullets: [
          {
            vi: 'Tại sao phải dùng **Doubly** Linked List chứ không phải Singly? Vì khi `get(key)` trả về thẳng con trỏ `node` từ `dict`, để tháo `node` ra khỏi giữa danh sách trong O(1), bạn BẮT BUỘC cần truy cập trực tiếp `node.prev`!',
            en: 'Why **Doubly** instead of Singly? When `dict[key]` hands you `node`, unlinking it from the middle in O(1) requires direct access to `node.prev`!',
          },
          {
            vi: 'Hai sentinel `self.head` (phía LRU cũ nhất) và `self.tail` (phía MRU mới nhất) giúp `head.next` và `tail.prev` luôn tồn tại. Hai hàm helper `_remove(node)` và `_insert_mru(node)` nhờ vậy chỉ dài 2–4 dòng, **KHÔNG CÓ một câu `if` nào**!',
            en: 'Keeping dummy `self.head` (LRU side) and `self.tail` (MRU side) guarantees neighbors always exist. Both `_remove(node)` and `_insert_mru(node)` become tiny branchless helpers with zero `None` checks.',
          },
          {
            vi: 'Trong `put(key, val)`: nếu `key` đã có thì tháo node cũ ra (hoặc cập nhật value rồi move lên MRU). Gắn node mới vào trước `tail`. Nếu `len(cache) > capacity`, đuổi `lru = self.head.next` và nhớ **xóa cả `del self.cache[lru.key]`** (đó là lý do node phải lưu cả `key`, không chỉ `val`!).',
            en: 'Inside `put(key, val)`: remove existing node if updating, insert at MRU before `tail`, and if over capacity, unlink `lru = self.head.next` AND run `del self.cache[lru.key]` — that is why every node stores BOTH `key` and `val`!',
          },
        ],
        keyInsight: {
          vi: 'Node trong DLL của LRU Cache PHẢI lưu cả `(key, val)`: thiếu `key`, lúc đuổi node cũ nhất bạn sẽ không biết cần xóa khóa nào trong HashMap!',
          en: 'Each DLL node MUST store both `key` and `val`: without `key`, evicting the LRU node leaves a dangling entry in the HashMap.',
        },
        codeExample: {
          title: {
            vi: 'LRU Cache đầy đủ O(1) get & put (chuẩn không cần OrderedDict)',
            en: 'Full O(1) LRU Cache (HashMap + Sentinel DLL)',
          },
          complexity: 'get/put O(1) · Space O(capacity)',
          code: `class Node:
    def __init__(self, key: int = 0, val: int = 0) -> None:
        self.key = key
        self.val = val
        self.prev: Node | None = None
        self.next: Node | None = None

class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.cache: dict[int, Node] = {}
        # head <-> LRU ... MRU <-> tail
        self.head, self.tail = Node(), Node()
        self.head.next = self.tail
        self.tail.prev = self.head

    def _remove(self, node: Node) -> None:
        p, n = node.prev, node.next
        assert p is not None and n is not None
        p.next, n.prev = n, p

    def _insert_mru(self, node: Node) -> None:
        prev = self.tail.prev
        assert prev is not None
        prev.next = node
        node.prev = prev
        node.next = self.tail
        self.tail.prev = node

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        node = self.cache[key]
        self._remove(node)
        self._insert_mru(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self._remove(self.cache[key])
        node = Node(key, value)
        self._insert_mru(node)
        self.cache[key] = node
        if len(self.cache) > self.cap:
            lru = self.head.next
            assert lru is not None and lru is not self.tail
            self._remove(lru)
            del self.cache[lru.key]`,
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w4-q1',
        quote: {
          vi: 'Một node giả (dummy node) đặt ở đầu/cuối danh sách liên kết giúp triệt tiêu hầu hết các nhánh `if` xử lý riêng trường hợp rỗng hoặc thao tác ngay tại `head`.',
          en: 'Adding a dummy sentinel node at the head and/or tail helps eliminate tricky edge cases around empty lists and operations on the head node.',
        },
        takeaway: {
          vi: 'Bất cứ bài nào có chèn, xóa, gộp hoặc đảo nhóm trên Linked List, hãy mặc định khởi tạo `dummy = ListNode(0, head)`.',
          en: 'Default to `dummy = ListNode(0, head)` whenever a problem inserts, deletes, merges, or rearranges nodes.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Linked List Two-Pointer & Dummy Node Playbook',
        url: 'https://www.techinterviewhandbook.org/algorithms/linked-list/',
        resourceId: 'linked-list-patterns',
      },
      {
        id: 'w4-q2',
        quote: {
          vi: 'Hãy kiểm tra các trường hợp biên trước khi kết thúc: danh sách rỗng (`None`), chỉ có 1 node, có 2 node, và kiểm tra chắc chắn không vô tình tạo ra chu trình ẩn.',
          en: 'Always test linked-list corner cases before wrapping up: empty list, single node, two nodes, and verifying no accidental cycle remains.',
        },
        takeaway: {
          vi: 'Dry-run trên 3 test mini `None`, `1->None`, `1->2->None` là bắt được 95% lỗi `AttributeError`.',
          en: 'Dry-running `None`, `1->None`, and `1->2->None` catches 95% of `AttributeError` bugs on the spot.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Algorithm Study Cheatsheet — Edge Cases',
        url: 'https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/',
        resourceId: 'tih-cheatsheets',
      },
      {
        id: 'w4-q3',
        quote: {
          vi: 'Với bài toán con trỏ, não bộ rất dễ mất dấu sau 3 lần gán đè. Quan sát mũi tên đổi hướng từng bước trên VisuAlgo hoặc Python Tutor giúp bạn biến thao tác con trỏ thành phản xạ tự nhiên.',
          en: 'Pointer reassignments are notoriously easy to lose track of mentally; stepping through arrows visually builds instant intuition for linked-list rewiring.',
        },
        takeaway: {
          vi: 'Vẽ các hộp `A -> B -> C` ra giấy (hoặc mở VisuAlgo) và gạch bỏ từng mũi tên mỗi khi viết một dòng `.next = ...`.',
          en: 'Draw `A -> B -> C` boxes and erase/redraw one arrow per `.next = ...` assignment during interviews.',
        },
        sourceName: 'VisuAlgo',
        articleTitle: 'Interactive Linked List & Pointer Animations',
        url: 'https://visualgo.net/en',
        resourceId: 'visualgo',
      },
    ],
    miniQuiz: [
      {
        id: 'w4-quiz-1',
        question: {
          vi: 'Trong Floyd’s Cycle Detection, liệu `fast` đi 2 bước/lần có thể "nhảy cóc" qua `slow` (đi 1 bước/lần) mà không bao giờ gặp nhau trong vòng chu trình không?',
          en: 'In Floyd’s Cycle Detection, can `fast` (speed 2) ever jump over `slow` (speed 1) inside a cycle without colliding?',
        },
        answer: {
          vi: 'KHÔNG BAO GIỜ! Vì vận tốc tương đối của `fast` so với `slow` đúng bằng `2 - 1 = 1` node mỗi lượt. Giả sử khoảng cách từ `fast` tới `slow` đang là `d` bước: lượt sau khoảng cách giảm còn `d - 1`, rồi `d - 2`, ..., về đúng `0` (gặp nhau chắc chắn sau tối đa `C` lượt kể từ khi cả hai đã vào vòng).',
          en: 'Never! Relative speed is `2 - 1 = 1` node per step. If `fast` is `d` steps behind `slow`, the gap shrinks `d → d-1 → d-2 → ... → 0`, guaranteeing an exact collision within at most one cycle length.',
        },
      },
      {
        id: 'w4-quiz-2',
        question: {
          vi: 'Tại sao trong LRU Cache ta phải dùng **Doubly** Linked List và lưu cả `key` trong từng Node (dù HashMap đã có `key` rồi)?',
          en: 'Why does an LRU Cache require a **Doubly** Linked List AND storing `key` inside each node (even though the HashMap already maps `key -> node`)?',
        },
        answer: {
          vi: 'Cần **Doubly** vì khi truy cập `node = cache[key]` ở giữa danh sách, ta cần `node.prev` để tháo `node` ra trong O(1) mà không duyệt từ đầu. Cần lưu **`key` trong Node** vì khi cache đầy và đuổi `lru = head.next`, ta chỉ cầm con trỏ node — cần biết `lru.key` để gọi `del cache[lru.key]` trong O(1)!',
          en: 'You need **Doubly** so unlinking an interior node found via `cache[key]` can read `node.prev` in O(1). You store **`key` inside the node** so when evicting `lru = head.next`, you know which entry to delete via `del cache[lru.key]` in O(1).',
        },
      },
      {
        id: 'w4-quiz-3',
        question: {
          vi: 'So sánh đảo chiều Linked List bằng vòng lặp (Iterative) và bằng đệ quy (Recursive) về độ phức tạp bộ nhớ. Phỏng vấn nên chọn cách nào?',
          en: 'Compare iterative vs recursive Linked List reversal in space complexity. Which should you present first in an interview?',
        },
        answer: {
          vi: 'Cả hai đều có Time **O(n)**, nhưng bản lặp chỉ tốn **O(1) Space** (chỉ 3 con trỏ), còn bản đệ quy tốn **O(n) Space** cho call stack (và có thể chạm giới hạn đệ quy của Python khi `n > 1000`). Trong phỏng vấn, luôn viết bản lặp trước để đạt tối ưu tuyệt đối.',
          en: 'Both run in **O(n) time**, but iterative uses **O(1) space** (3 pointers) whereas recursive uses **O(n) call-stack space** (and risks `RecursionError` in Python when `n > 1000`). Always default to iterative in interviews.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w4-reverse-linked-list',
      day: 0,
      title: 'Reverse Linked List',
      difficulty: 'Easy',
      pattern: 'In-Place Pointer Reversal',
      leetcodeNum: 206,
      leetcodeUrl: 'https://leetcode.com/problems/reverse-linked-list/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['pointer tuple swap'],
      hint: {
        vi: 'Lưu `nxt = curr.next`, bẻ `curr.next = prev`, rồi tiến `prev = curr` và `curr = nxt`. Luyện đến khi thành phản xạ.',
        en: 'Save `nxt = curr.next`, flip `curr.next = prev`, advance `prev = curr` and `curr = nxt`. Practice until muscle memory.',
      },
      pythonTemplate: `def reverseList(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
      edgeCases: [
        {
          vi: 'Danh sách rỗng None',
          en: 'Empty list None',
        },
        {
          vi: '1 node',
          en: 'Single node',
        },
        {
          vi: 'Không để lại chu trình ở head cũ',
          en: 'No accidental cycle left on original head',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w4-merge-two-sorted',
      day: 1,
      title: 'Merge Two Sorted Lists',
      difficulty: 'Easy',
      pattern: 'Dummy Head Node',
      leetcodeNum: 21,
      leetcodeUrl: 'https://leetcode.com/problems/merge-two-sorted-lists/',
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['dummy node'],
      hint: {
        vi: 'Tạo dummy node để khỏi xử lý riêng head. Nối node nhỏ hơn mỗi bước rồi gắn phần còn lại của list chưa hết.',
        en: 'Create a dummy node to avoid special-casing the head. Stitch the smaller node each step, then attach whichever list remains.',
      },
      pythonTemplate: `def mergeTwoLists(list1, list2):
    dummy = tail = ListNode()
    while list1 and list2:
        if list1.val < list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 or list2
    return dummy.next`,
      edgeCases: [
        {
          vi: 'Một hoặc cả hai list rỗng',
          en: 'One or both lists empty',
        },
        {
          vi: 'Giá trị trùng giữa hai list',
          en: 'Duplicate values across lists',
        },
        {
          vi: 'Chênh lệch độ dài lớn',
          en: 'Very unequal lengths',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w4-linked-list-cycle',
      day: 2,
      title: 'Linked List Cycle',
      difficulty: 'Easy',
      pattern: 'Fast & Slow Pointers (Floyd)',
      leetcodeNum: 141,
      leetcodeUrl: 'https://leetcode.com/problems/linked-list-cycle/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['two pointers'],
      hint: {
        vi: 'Cho slow tiến 1 bước, fast tiến 2 bước. Nếu có chu trình, fast sẽ bắt kịp slow bên trong vòng.',
        en: 'Advance slow by 1 and fast by 2. If a cycle exists, fast laps slow inside the cycle and they meet.',
      },
      pythonTemplate: `def hasCycle(head) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
      edgeCases: [
        {
          vi: 'List rỗng hoặc 1 node không chu trình',
          en: 'Empty list or 1 node without cycle',
        },
        {
          vi: '1 node tự trỏ về chính nó',
          en: 'Single node pointing to itself',
        },
        {
          vi: 'Kiểm tra `fast and fast.next` trước khi tiến',
          en: 'Check `fast and fast.next` before advancing',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w4-reorder-list',
      day: 3,
      title: 'Reorder List',
      difficulty: 'Medium',
      pattern: 'Split + Reverse + Interleave',
      leetcodeNum: 143,
      leetcodeUrl: 'https://leetcode.com/problems/reorder-list/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['fast/slow + reversal'],
      hint: {
        vi: 'Ghép 3 mảnh: tìm điểm giữa (fast/slow), cắt & đảo nửa sau, rồi đan xen lần lượt hai nửa.',
        en: 'Combine 3 building blocks: find middle (fast/slow), split & reverse second half, then weave both halves alternating nodes.',
      },
      pythonTemplate: `def reorderList(head) -> None:
    if not head or not head.next:
        return
    slow, fast = head, head.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

    second = slow.next
    slow.next = None  # break into two lists
    prev = None
    while second:
        nxt = second.next
        second.next = prev
        prev = second
        second = nxt

    first, second = head, prev
    while second:
        t1, t2 = first.next, second.next
        first.next = second
        second.next = t1
        first, second = t1, t2`,
      edgeCases: [
        {
          vi: 'Số node chẵn vs lẻ',
          en: 'Even vs odd node counts',
        },
        {
          vi: '1 hoặc 2 node',
          en: '1 or 2 nodes',
        },
        {
          vi: 'Quên `slow.next = None` sẽ tạo chu trình',
          en: 'Forgetting `slow.next = None` creates a cycle',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w4-remove-nth-from-end',
      day: 4,
      title: 'Remove Nth Node From End of List',
      difficulty: 'Medium',
      pattern: 'Dummy Node + Fixed Gap',
      leetcodeNum: 19,
      leetcodeUrl: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['dummy node'],
      hint: {
        vi: 'Đặt left tại dummy, cho right đi trước n bước. Tiến cả hai đến khi right == None thì left đứng ngay trước node cần xóa.',
        en: 'Put left at dummy and advance right by n steps. Then move both until right hits None so left lands right before the victim.',
      },
      pythonTemplate: `def removeNthFromEnd(head, n: int):
    dummy = ListNode(0, head)
    left, right = dummy, head
    for _ in range(n):
        right = right.next
    while right:
        left = left.next
        right = right.next
    left.next = left.next.next
    return dummy.next`,
      edgeCases: [
        {
          vi: 'Xóa chính node head (n == độ dài)',
          en: 'Removing the head node itself (n == length)',
        },
        {
          vi: 'Xóa node cuối (n == 1)',
          en: 'Removing the last node (n == 1)',
        },
        {
          vi: 'List chỉ có 1 node',
          en: 'Single-node list',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w4-copy-list-random',
      day: 5,
      title: 'Copy List with Random Pointer',
      difficulty: 'Medium',
      pattern: 'Two-Pass Node Hash Map',
      leetcodeNum: 138,
      leetcodeUrl: 'https://leetcode.com/problems/copy-list-with-random-pointer/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['dict'],
      hint: {
        vi: 'Lượt 1 ánh xạ mỗi node cũ sang bản sao mới (seed `{None: None}`). Lượt 2 nối `.next` và `.random` gọn gàng.',
        en: 'Pass 1 maps every old node to its freshly allocated clone (with `{None: None}`). Pass 2 wires `.next` and `.random` cleanly.',
      },
      pythonTemplate: `def copyRandomList(head):
    old_to_copy = {None: None}
    curr = head
    while curr:
        old_to_copy[curr] = Node(curr.val)
        curr = curr.next
    curr = head
    while curr:
        copy = old_to_copy[curr]
        copy.next = old_to_copy[curr.next]
        copy.random = old_to_copy[curr.random]
        curr = curr.next
    return old_to_copy[head]`,
      edgeCases: [
        {
          vi: 'Head rỗng trả None',
          en: 'Empty head returns None',
        },
        {
          vi: 'random trỏ vào chính nó',
          en: 'Random pointer points to self',
        },
        {
          vi: 'random trỏ về phía trước hoặc None',
          en: 'Random pointer points forward or to None',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w4-add-two-numbers',
      day: 5,
      title: 'Add Two Numbers',
      difficulty: 'Medium',
      pattern: 'Dummy Head + Carry Loop',
      leetcodeNum: 2,
      leetcodeUrl: 'https://leetcode.com/problems/add-two-numbers/',
      timeComplexity: 'O(max(n, m))',
      spaceComplexity: 'O(max(n, m))',
      pythonToolkit: ['divmod'],
      hint: {
        vi: 'Lặp chừng nào `l1 or l2 or carry` để không bỏ quên số nhớ cuối cùng (vd 99 + 1 = 100).',
        en: 'Keep looping while `l1 or l2 or carry` so you never forget the final leftover carry digit (e.g. 99 + 1 = 100).',
      },
      pythonTemplate: `def addTwoNumbers(l1, l2):
    dummy = curr = ListNode()
    carry = 0
    while l1 or l2 or carry:
        v1 = l1.val if l1 else 0
        v2 = l2.val if l2 else 0
        carry, digit = divmod(v1 + v2 + carry, 10)
        curr.next = ListNode(digit)
        curr = curr.next
        l1 = l1.next if l1 else None
        l2 = l2.next if l2 else None
    return dummy.next`,
      edgeCases: [
        {
          vi: 'Nhớ cuối sinh thêm node mới (99 + 1)',
          en: 'Final carry creates an extra node (99 + 1)',
        },
        {
          vi: 'Độ dài hai list không bằng nhau',
          en: 'Unequal list lengths',
        },
        {
          vi: 'Cả hai list đều là [0]',
          en: 'Both lists are [0]',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w4-lru-cache',
      day: 6,
      title: 'LRU Cache',
      difficulty: 'Medium',
      pattern: 'HashMap + Doubly Linked List',
      leetcodeNum: 146,
      leetcodeUrl: 'https://leetcode.com/problems/lru-cache/',
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(capacity)',
      pythonToolkit: ['dict', 'doubly linked list'],
      hint: {
        vi: 'Dùng hai node giả left (LRU) và right (MRU) kèm 2 hàm nhỏ `_remove(node)` và `_insert(node)`. Map key -> node.',
        en: 'Use dummy left (LRU) and right (MRU) sentinels with tiny `_remove(node)` and `_insert(node)` helpers. Map key -> node.',
      },
      pythonTemplate: `class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.cache = {}
        self.left, self.right = Node(), Node()
        self.left.next, self.right.prev = self.right, self.left

    def _remove(self, node):
        prev, nxt = node.prev, node.next
        prev.next, nxt.prev = nxt, prev

    def _insert(self, node):
        prev, nxt = self.right.prev, self.right
        prev.next = nxt.prev = node
        node.prev, node.next = prev, nxt

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self._remove(self.cache[key])
        self._insert(self.cache[key])
        return self.cache[key].val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self._remove(self.cache[key])
        self.cache[key] = Node(key, value)
        self._insert(self.cache[key])
        if len(self.cache) > self.cap:
            lru = self.left.next
            self._remove(lru)
            del self.cache[lru.key]`,
      edgeCases: [
        {
          vi: 'capacity == 1',
          en: 'Capacity == 1',
        },
        {
          vi: 'put() ghi đè key cũ vẫn phải đưa lên mới nhất',
          en: 'put() updating an existing key refreshes recency',
        },
        {
          vi: 'get() cũng cập nhật thứ tự mới nhất',
          en: 'get() refreshes recency',
        },
      ],
    },
  ],
});
