import { defineWeek, type DsaLesson } from '@/content/schema';

export const week07 = defineWeek<DsaLesson>({
  week: 7,
  phase: 2,
  title: {
    vi: 'BST & Trie (Prefix Tree)',
    en: 'BSTs & Tries',
  },
  subtitle: {
    vi: 'Khai thác khoảng giá trị có thứ tự trong BST và nhánh tiền tố trong Trie.',
    en: 'Exploit ordered bounds in BSTs and prefix paths in Tries.',
  },
  shortLabel: {
    vi: 'BST & Trie',
    en: 'BSTs & Tries',
  },
  topicKey: 'BSTs & Tries',
  focusPatterns: [
    'BST Range Invariant',
    'Inorder Sorted Property',
    'Global Best vs Returned Gain',
    'Prefix Tree Nodes',
  ],
  prerequisites: [6],
  mindmap: { cx: 136, y: 440 },
  resourceIds: ['trie-guide', 'tih-tree', 'usfca-viz', 'visualgo'],
  capsule: {
    title: {
      vi: 'OS: Process vs Thread',
      en: 'OS Processes vs Threads',
    },
    category: 'OS',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Process có không gian địa chỉ ảo tách biệt; các thread dùng chung heap/code trong process nhưng có stack riêng.',
        en: 'Process has isolated virtual address space; threads share heap/code inside a process with separate stacks.',
      },
      {
        vi: 'Chi phí context switch của thread thấp hơn nhiều so với process.',
        en: 'Context switching overhead is much lower for threads than processes.',
      },
      {
        vi: 'Cơ chế IPC: pipe, socket, message queue, shared memory.',
        en: 'IPC mechanisms: pipes, sockets, message queues, shared memory.',
      },
      {
        vi: 'Khi nào dùng process (cô lập, CPU-bound Python) vs thread (xử lý I/O nhẹ).',
        en: 'When to use processes (isolation, CPU-bound Python) vs threads (lightweight I/O concurrency).',
      },
    ],
    interviewPrompt: {
      vi: 'Điều gì xảy ra bên dưới khi context switch? Vì sao một process bị crash không làm sập process khác?',
      en: 'What happens under the hood during a context switch, and why is a process crash isolated?',
    },
    resourceIds: ['ostep'],
  },
  theory: {
    readMinutes: 17,
    diagramKey: 6,
    mentalModel: {
      vi: 'BST gắn thêm một bất biến toàn cục: MỌI node trong cây con trái đều nhỏ hơn gốc, MỌI node trong cây con phải đều lớn hơn gốc (phải truyền khoảng biên `(lo, hi)` xuống từng nhánh chứ không chỉ nhìn con trực tiếp). Trong khi đó, Trie gộp chung các tiền tố chuỗi thành một cây ký tự để thao tác tìm/kiểm tra tiền tố chạy đúng `O(L)` với `L` là độ dài từ — hoàn toàn không phụ thuộc vào việc từ điển có 100 hay 10 triệu từ.',
      en: 'A BST enforces a global range invariant `(lo, hi)` on every descendant, never just immediate children. A Trie folds shared string prefixes into a character tree so lookup and prefix checks run in `O(L)` time (`L` = word length), independent of dictionary size.',
    },
    analogy: {
      vi: 'BST giống trò đoán số "lớn hơn / nhỏ hơn" liên tục thu hẹp khoảng hợp lệ `(lo, hi)`. Trie giống thanh gợi ý autocomplete trên Google: gõ `ca` sẽ đi chung một đoạn đường rồi mới rẽ nhánh ra `cat`, `car`, `card`.',
      en: 'A BST is a high/low guessing game that keeps shrinking the valid range `(lo, hi)`. A Trie is search autocomplete: `ca` follows one shared stem before branching into `cat`, `car`, and `card`.',
    },
    diagramCaption: {
      vi: 'Trái: BST kiểm tra biên nghiêm ngặt (lo < val < hi) xuống từng nhánh; Phải: Trie chia sẻ tiền tố c → a cho "cat" và "car".',
      en: 'Left: BST enforces strict `(lo, hi)` bounds down each branch; Right: Trie shares prefix c → a across "cat" and "car".',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Kiểm tra BST hợp lệ, tìm kiếm, chèn/xóa theo giá trị',
          en: 'Validate BST, search, insert, or delete by key',
        },
        pattern: 'BST Range Bounds (lo, hi)',
        complexity: 'O(h) / O(h) or O(1)',
        why: {
          vi: 'Loại bỏ nguyên một nửa cây con sau mỗi phép so sánh.',
          en: 'Discards an entire subtree at each comparison step.',
        },
      },
      {
        signal: {
          vi: 'Tìm phần tử nhỏ thứ K hoặc kiểm chứng thứ tự tăng dần',
          en: 'K-th smallest element or verify sorted order',
        },
        pattern: 'Iterative Inorder Traversal',
        complexity: 'O(h + k) / O(h)',
        why: {
          vi: 'Dừng ngay khi vừa pop đủ `k` node mà không cần duyệt hết cây.',
          en: 'Stops immediately after popping the k-th node.',
        },
      },
      {
        signal: {
          vi: 'Tìm Tổ tiên chung gần nhất (LCA) trong BST',
          en: 'Lowest Common Ancestor in a BST',
        },
        pattern: 'BST Split-Point Walk',
        complexity: 'O(h) / O(1)',
        why: {
          vi: 'Đi xuống trái/phải cho đến khi `p` và `q` nằm khác phía.',
          en: 'Walk iteratively until `p` and `q` split across `curr`.',
        },
      },
      {
        signal: {
          vi: 'Autocomplete, tìm tiền tố `startsWith`, khớp ký tự đại diện `.` hoặc Word Search II',
          en: 'Autocomplete, prefix match, wildcard `.`, or Word Search II',
        },
        pattern: 'Trie (dict children)',
        complexity: 'O(L) / O(ΣL)',
        why: {
          vi: 'Cắt tỉa nhánh không hợp lệ ngay ở ký tự sai đầu tiên.',
          en: 'Prunes dead prefixes at the very first mismatching character.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung kiểm tra BST hợp lệ bằng biên toàn cục (lo, hi)',
        en: 'Global Range Bound BST Validation',
      },
      code: `def is_valid_bst(root: TreeNode | None) -> bool:
    def validate(node: TreeNode | None, lo: float, hi: float) -> bool:
        if not node:
            return True
        if not (lo < node.val < hi):
            return False
        return (
            validate(node.left, lo, node.val)
            and validate(node.right, node.val, hi)
        )

    return validate(root, float('-inf'), float('inf'))`,
    },
    dryRun: {
      input: 'BST root=5, left=1, right=4 (con của 4 là 3 và 6)',
      steps: [
        {
          vi: 'Tại 5: biên (-∞, +∞) → -∞ < 5 < +∞ hợp lệ.',
          en: 'At 5: bounds (-∞, +∞) → valid.',
        },
        {
          vi: 'Nhánh trái 1: biên (-∞, 5) → hợp lệ.',
          en: 'Left child 1: bounds (-∞, 5) → valid.',
        },
        {
          vi: 'Nhánh phải 4: biên (5, +∞) → 4 không lớn hơn 5 → trả FALSE ngay!',
          en: 'Right child 4: bounds (5, +∞) → 4 <= 5 → returns FALSE immediately!',
        },
      ],
      output: 'False',
    },
    pitfalls: [
      {
        vi: 'Chỉ kiểm tra cục bộ `node.left.val < node.val < node.right.val` → bỏ lọt trường hợp một node sâu ở nhánh phải lại nhỏ hơn ông nội/gốc.',
        en: 'Checking only immediate children misses deep violations against an ancestor bound.',
      },
      {
        vi: 'Quên đánh dấu `node.is_end = True` trong Trie khiến `search("ca")` nhầm với `startsWith("ca")` (vẫn trả True dù `"ca"` chưa từng được insert).',
        en: 'Forgetting `is_end = True` causes prefixes to falsely pass exact `search()`.',
      },
      {
        vi: 'Hiểu nhầm BST luôn chạy O(log n) — nếu chèn mảng đã sắp xếp vào BST thường, cây lệch thành đường thẳng và mọi thao tác rớt về O(n).',
        en: 'Assuming BST operations are always O(log n); skewed BSTs degrade to O(n) unless self-balancing (AVL / Red-Black).',
      },
      {
        vi: 'Dùng `lo <= node.val <= hi` thay vì `<` nghiêm ngặt khi đề quy định BST không chứa giá trị trùng.',
        en: 'Using `<=` instead of strict `<` when the BST forbids duplicates.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w6-bst-invariant',
        title: {
          vi: 'Bất biến biên toàn cục `(lo, hi)` của BST & thao tác O(h)',
          en: 'BST Global Range Invariant `(lo, hi)` & O(h) Operations',
        },
        explanation: {
          vi: 'Định nghĩa chặt chẽ của BST không phải là "con trái < cha < con phải", mà là "TẤT CẢ hậu duệ bên trái < cha < TẤT CẢ hậu duệ bên phải". Ví dụ, nếu gốc là `5`, con phải là `7`, và con trái của `7` là `3`: cục bộ `3 < 7` trông đúng nhưng toàn cục `3 < 5` đã phá vỡ BST! Truyền khoảng biên `(lo, hi)` xuống từng lời gọi đệ quy giải quyết triệt để vấn đề này.',
          en: 'A BST invariant is global, not local: ALL descendants in the left subtree are strictly less than `node`, and ALL descendants in the right subtree are strictly greater. If root is `5`, right child is `7`, and `7.left` is `3`, local comparison `3 < 7` passes yet `3 < 5` breaks the BST! Passing `(lo, hi)` downward catches every violation.',
        },
        bullets: [
          {
            vi: 'Khi đi sang con trái: trần trên mới bị siết chặt thành `node.val`, giữ nguyên `lo` → `(lo, node.val)`.',
            en: 'Going left tightens the upper bound to `node.val`, keeping `lo` → `(lo, node.val)`.',
          },
          {
            vi: 'Khi đi sang con phải: sàn dưới mới được nâng lên `node.val`, giữ nguyên `hi` → `(node.val, hi)`.',
            en: 'Going right raises the lower bound to `node.val`, keeping `hi` → `(node.val, hi)`.',
          },
          {
            vi: 'Xóa node trong BST có 3 trường hợp: (a) lá → bỏ thẳng, (b) 1 con → nối con lên thay thế, (c) 2 con → thay bằng Inorder Successor (node nhỏ nhất bên cây con phải) rồi xóa successor đó.',
            en: 'BST delete has 3 cases: (a) leaf → return `None`, (b) 1 child → bypass with that child, (c) 2 children → copy the inorder successor (min of right subtree) and recursively delete that successor.',
          },
        ],
        keyInsight: {
          vi: 'Mọi thao tác Search / Insert / Delete trên BST có chi phí tỷ lệ với chiều cao `h`: cân bằng là O(log n), nhưng lệch nhất là O(n).',
          en: 'Search, insert, and delete on a BST all cost O(h): O(log n) when balanced, O(n) when skewed.',
        },
        codeExample: {
          title: {
            vi: 'BST Insert & Delete (đầy đủ cả 3 trường hợp)',
            en: 'BST Insert & Delete (all 3 cases)',
          },
          code: `def bst_insert(root: TreeNode | None, val: int) -> TreeNode:
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = bst_insert(root.left, val)
    elif val > root.val:
        root.right = bst_insert(root.right, val)
    return root

def bst_delete(root: TreeNode | None, key: int) -> TreeNode | None:
    if not root:
        return None
    if key < root.val:
        root.left = bst_delete(root.left, key)
    elif key > root.val:
        root.right = bst_delete(root.right, key)
    else:
        if not root.left:
            return root.right
        if not root.right:
            return root.left
        # Case 3: replace with inorder successor (smallest in right subtree)
        succ = root.right
        while succ.left:
            succ = succ.left
        root.val = succ.val
        root.right = bst_delete(root.right, succ.val)
    return root`,
          complexity: 'Time: O(h) · Space: O(h)',
        },
        complexityTable: [
          {
            operation: 'BST Search / Insert / Delete',
            average: 'O(log n)',
            worst: 'O(n)',
            note: {
              vi: 'Cân bằng (AVL / Red-Black) luôn đảm bảo h = O(log n).',
              en: 'Self-balancing trees (AVL / Red-Black) guarantee h = O(log n).',
            },
          },
          {
            operation: 'Validate BST (range bounds)',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Bắt buộc phải thăm hết mọi node để chắc chắn không có node vi phạm.',
              en: 'Must visit every node at least once to prove validity.',
            },
          },
          {
            operation: 'K-th Smallest (iterative inorder)',
            average: 'O(log n + k)',
            worst: 'O(n)',
            note: {
              vi: 'Dừng sớm ngay khi pop đủ k phần tử, không duyệt phần còn lại.',
              en: 'Exits early as soon as the k-th node is popped.',
            },
          },
        ],
      },
      {
        id: 'w6-inorder-lca',
        title: {
          vi: 'Tính chất Inorder tăng dần & tìm LCA điểm rẽ nhánh O(1) space',
          en: 'Sorted Inorder Property & O(1)-Space BST LCA',
        },
        explanation: {
          vi: 'Duyệt Inorder (Trái → Gốc → Phải) trên BST luôn trả ra các giá trị được sắp xếp tăng dần. Thay vì đổ toàn bộ `n` phần tử ra list rồi lấy `arr[k-1]` (tốn O(n) RAM), ta dùng Stack duyệt lặp (iterative) và dừng đúng lúc `k == 0`. Còn với Lowest Common Ancestor (LCA) trong BST, không cần đệ quy phức tạp như cây thường: ta chỉ việc đi bộ từ gốc xuống tới "điểm rẽ nhánh" đầu tiên nơi `p` và `q` không cùng nằm về một phía!',
          en: 'Inorder DFS (Left → Root → Right) visits every BST value in ascending sorted order. Rather than dumping all `n` values into an array (O(n) extra space), an iterative stack stops the instant `k` reaches 0. For BST Lowest Common Ancestor (LCA), you do not even need recursion: walk down from the root until `p` and `q` split across `curr`.',
        },
        bullets: [
          {
            vi: 'Tìm K-th Smallest: đẩy liên tục `curr.left` vào stack để xuống giá trị nhỏ nhất; mỗi lần `pop()`, giảm `k -= 1`; khi `k == 0` trả về `curr.val` ngay.',
            en: 'K-th Smallest: push left spine onto the stack to reach the minimum; decrement `k` on each pop and return immediately when `k == 0`.',
          },
          {
            vi: 'Tìm K-th Largest: chỉ cần đảo ngược thứ tự Inorder thành Phải → Gốc → Trái.',
            en: 'K-th Largest: simply reverse the inorder direction to Right → Root → Left.',
          },
          {
            vi: 'Điểm rẽ nhánh LCA: nếu cả `p.val` và `q.val` đều `< curr.val` → đi sang trái; đều `> curr.val` → đi sang phải; ngược lại (một trái một phải, hoặc một node trùng `curr`) → `curr` CHÍNH LÀ LCA!',
            en: 'LCA split point: if both `p.val` and `q.val` are `< curr.val`, move left; if both are `>`, move right; otherwise `curr` is the exact split point and must be the LCA.',
          },
        ],
        keyInsight: {
          vi: 'Phiên bản lặp (iterative) của BST LCA đạt thời gian O(h) và bộ nhớ đúng O(1) — đây là đáp án "điểm 10" mà interviewer luôn mong đợi.',
          en: 'Iterative BST LCA runs in O(h) time and true O(1) auxiliary space — the gold-standard interview solution.',
        },
        codeExample: {
          title: {
            vi: 'K-th Smallest (Iterative Stack) & BST LCA (O(1) space)',
            en: 'K-th Smallest & Iterative BST LCA',
          },
          code: `def kth_smallest(root: TreeNode | None, k: int) -> int:
    stack: list[TreeNode] = []
    curr = root
    while curr or stack:
        while curr:
            stack.append(curr)
            curr = curr.left
        curr = stack.pop()
        k -= 1
        if k == 0:
            return curr.val
        curr = curr.right
    raise ValueError('k is out of range')

def lca_bst(root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
    curr: TreeNode | None = root
    while curr:
        if p.val < curr.val and q.val < curr.val:
            curr = curr.left
        elif p.val > curr.val and q.val > curr.val:
            curr = curr.right
        else:
            return curr            # split point (or curr == p / q)
    return root`,
          complexity: 'kth_smallest: O(h + k) / O(h) · lca_bst: O(h) / O(1)',
        },
      },
      {
        id: 'w6-trie-class',
        title: {
          vi: 'Kiến trúc Trie (Prefix Tree) & Cài đặt đầy đủ kèm Wildcard `.`',
          en: 'Trie (Prefix Tree) Architecture & Wildcard `.` Search',
        },
        explanation: {
          vi: 'Mỗi `TrieNode` không lưu ký tự bên trong chính nó — ký tự nằm trên **cạnh đi ra** (chính là key của `dict` `children`). Node chỉ cần đúng 2 thuộc tính: `children: dict[str, TrieNode]` và cờ `is_end: bool` đánh dấu có một từ trọn vẹn kết thúc tại đây hay không. Trong Python, dùng `dict` gọn nhẹ và linh hoạt hơn mảng cố định `[None] * 26` khi hỗ trợ Unicode hoặc bảng chữ cái mở rộng.',
          en: 'A `TrieNode` does not store its own letter — letters live on the **outgoing edges** (`children` dict keys). Each node needs only `children: dict[str, TrieNode]` and `is_end: bool` to mark complete words. In Python, a `dict` is cleaner and handles arbitrary alphabets without hardcoding 26 slots.',
        },
        bullets: [
          {
            vi: '`insert(word)`: dùng `node = node.children.setdefault(ch, TrieNode())` cực ngắn gọn, sau vòng lặp gán `node.is_end = True`.',
            en: '`insert(word)`: advance cleanly with `node = node.children.setdefault(ch, TrieNode())`, then set `node.is_end = True`.',
          },
          {
            vi: '`search(word)` vs `startsWith(prefix)`: logic đi xuống giống hệt nhau; điểm khác duy nhất là cuối vòng lặp `search` trả về `node.is_end`, còn `startsWith` trả về `True`.',
            en: '`search(word)` vs `startsWith(prefix)`: identical traversal; `search` returns `node.is_end` at the end while `startsWith` returns `True`.',
          },
          {
            vi: 'Hỗ trợ ký tự đại diện `.` (Add and Search Word - LC 211): khi gặp `.`, ta gọi đệ quy DFS thử tất cả `child` trong `node.children.values()`.',
            en: 'Wildcard `.` (LC 211): when `word[i] == "."`, branch DFS across every `child` in `node.children.values()`.',
          },
        ],
        keyInsight: {
          vi: 'Trie đặc biệt mạnh trong bài Word Search II (bảng ký tự 2D): thay vì chạy DFS riêng lẻ cho 30.000 từ, bạn duyệt bảng MỘT lần và cắt tỉa ngay khi bước sang ký tự không tồn tại trong `node.children`.',
          en: 'Trie shines in Word Search II: instead of launching DFS once per dictionary word, walk the grid while stepping through the Trie and prune dead prefixes instantly.',
        },
        codeExample: {
          title: {
            vi: 'Full Trie Class: insert, search, startsWith & search_wildcard',
            en: 'Full Trie Implementation with Wildcard Support',
          },
          code: `class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end: bool = False

class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, TrieNode())
        node.is_end = True

    def _walk(self, text: str) -> TrieNode | None:
        node = self.root
        for ch in text:
            if ch not in node.children:
                return None
            node = node.children[ch]
        return node

    def search(self, word: str) -> bool:
        node = self._walk(word)
        return node is not None and node.is_end

    def starts_with(self, prefix: str) -> bool:
        return self._walk(prefix) is not None

    def search_wildcard(self, pattern: str) -> bool:
        def dfs(i: int, node: TrieNode) -> bool:
            if i == len(pattern):
                return node.is_end
            ch = pattern[i]
            if ch == '.':
                return any(dfs(i + 1, child) for child in node.children.values())
            if ch not in node.children:
                return False
            return dfs(i + 1, node.children[ch])

        return dfs(0, self.root)`,
          complexity: 'insert / search / starts_with: O(L) · wildcard worst: O(26^k · L)',
        },
      },
      {
        id: 'w6-trie-vs-hashset',
        title: {
          vi: 'Đánh đổi thực tế: Trie vs Hash Set',
          en: 'Real-World Trade-offs: Trie vs Hash Set',
        },
        explanation: {
          vi: 'Rất nhiều ứng viên chỉ dùng Trie theo phản xạ mà quên rằng Hash Set đôi khi tốt hơn hẳn! Cả hai đều tra cứu một từ dài `L` trong O(L) (vì hash một chuỗi cũng phải đọc hết `L` ký tự). Vậy khi nào thực sự cần Trie?',
          en: 'Candidates often reach for a Trie blindly even when a Hash Set wins easily. Both exact-match lookups take O(L) time because hashing a string must still read all `L` characters. Knowing precisely when a Trie earns its overhead separates senior thinking from memorization.',
        },
        bullets: [
          {
            vi: 'Chọn **Hash Set** khi bạn chỉ cần kiểm tra tồn tại chính xác (`word in words`) và không bao giờ hỏi tiền tố hay duyệt theo thứ tự từ điển.',
            en: 'Pick a **Hash Set** when you only need exact membership (`word in words`) with no prefix queries or lexicographical listing.',
          },
          {
            vi: 'Chọn **Trie** khi cần: (1) `startsWith(prefix)` / autocomplete, (2) tìm kiếm wildcard `.`, (3) cắt tỉa sớm khi ghép chuỗi trên bảng 2D (Word Search II), hoặc (4) lấy các từ theo thứ tự bảng chữ cái.',
            en: 'Pick a **Trie** when you need: (1) `startsWith` / autocomplete, (2) wildcard `.` queries, (3) early prefix pruning on grids, or (4) sorted lexicographical enumeration.',
          },
          {
            vi: 'Bộ nhớ: trên thực tế `TrieNode` + `dict` tốn nhiều RAM hơn Hash Set vì mỗi ký tự tạo thêm một object node Python (trừ khi tập dữ liệu có tiền tố trùng lặp rất lớn).',
            en: 'Memory reality: Python `TrieNode` objects carry per-node dict overhead and usually consume MORE RAM than a flat `set[str]` unless words share very long common prefixes.',
          },
        ],
        keyInsight: {
          vi: 'Không có chuyện "Hash Set O(1) còn Trie O(L)" với chuỗi dài `L` — cả hai đều là O(L) cho exact lookup; ưu thế quyết định của Trie là truy vấn TIỀN TỐ và cắt tỉa sớm!',
          en: 'Exact string lookup is O(L) for BOTH Hash Set (hashing scans `L` chars) and Trie; Trie wins decisively on PREFIX queries and early pruning!',
        },
        complexityTable: [
          {
            operation: 'Exact Lookup (length L)',
            average: 'Trie: O(L) · Set: O(L)',
            worst: 'Trie: O(L) · Set: O(L)',
            note: {
              vi: 'Set thường nhanh hơn về hằng số nhờ C-level hashing của CPython.',
              en: 'Hash Set has lower constant factor due to CPython C-level hashing.',
            },
          },
          {
            operation: 'Prefix Match (length P)',
            average: 'Trie: O(P) · Set: O(N · P)',
            worst: 'Trie: O(P) · Set: O(N · P)',
            note: {
              vi: 'Trie không cần quét N từ; Hash Set phải kiểm tra từng từ trong set.',
              en: 'Trie ignores dictionary size N; Hash Set must scan every word.',
            },
          },
          {
            operation: 'Memory Footprint',
            average: 'Trie: O(ΣL + node overhead) · Set: O(ΣL)',
            worst: 'Trie > Set (sparse prefixes)',
            note: {
              vi: 'Trie chỉ tiết kiệm bộ nhớ khi rất nhiều từ chia sẻ tiền tố dài chung.',
              en: 'Tries only save RAM when words heavily share long prefixes.',
            },
          },
          {
            operation: 'Sorted Enumeration',
            average: 'Trie: O(ΣL) (sorted keys)',
            worst: 'Set: O(N log N · L)',
            note: {
              vi: 'Duyệt DFS theo thứ tự a→z trên Trie cho sẵn kết quả theo từ điển.',
              en: 'DFS traversing `a..z` emits words already in lexicographical order.',
            },
          },
        ],
      },
    ],
    blogQuotes: [
      {
        id: 'w6-q1',
        quote: {
          vi: 'Rất nhiều câu hỏi phỏng vấn Trie chỉ là phiên bản mở rộng nhẹ từ cấu trúc gốc — chỉ cần cài đặt trơn tru 3 hàm `insert`, `search`, `startsWith` và cờ `is_end` là giải được hầu hết biến thể.',
          en: 'Many Trie interview questions are straightforward variations of the core prefix-tree interface — once `insert`, `search`, and `startsWith` are second nature, wildcards and pruning follow cleanly.',
        },
        takeaway: {
          vi: 'Luyện viết class `Trie` bằng `dict` trong vòng dưới 3 phút không cần tra cứu tài liệu.',
          en: 'Drill writing the dict-backed `Trie` class cleanly in under 3 minutes from memory.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Trie (Prefix Tree) — Concept & Interview Uses',
        url: 'https://www.techinterviewhandbook.org/algorithms/trie/',
        resourceId: 'trie-guide',
      },
      {
        id: 'w6-q2',
        quote: {
          vi: 'Khi kiểm tra tính hợp lệ của BST, luôn nhớ giới hạn của mọi node phải thỏa mãn đồng thời mọi tổ tiên phía trên chứ không riêng node cha trực tiếp.',
          en: 'A binary search tree property constrains every node against all of its ancestors, not merely its immediate parent — making range bounds `(lo, hi)` or sorted inorder verification essential.',
        },
        takeaway: {
          vi: 'Nói to câu "truyền `(lo, hi)` xuống từng nhánh" ngay khi bắt đầu bài Validate BST để ghi điểm tư duy chặt chẽ.',
          en: 'State "passing `(lo, hi)` bounds down each branch" aloud immediately on Validate BST.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Trees & BST Essentials',
        url: 'https://www.techinterviewhandbook.org/algorithms/tree/',
        resourceId: 'tih-tree',
      },
      {
        id: 'w6-q3',
        quote: {
          vi: 'Quan sát trực quan từng bước chèn/xóa node trên BST và Trie giúp bạn nhìn thấy rõ ngay vì sao cây không cân bằng có thể thoái hóa thành danh sách liên kết.',
          en: 'Stepping visually through BST inserts, deletions, and Trie branching immediately reveals how unbalanced insertion orders degenerate into linked lists.',
        },
        takeaway: {
          vi: 'Hãy mở VisuAlgo hoặc USFCA Visualizer chèn thử dãy `[1, 2, 3, 4, 5]` vào BST để nhớ mãi trường hợp xấu nhất O(n).',
          en: 'Insert `[1, 2, 3, 4, 5]` into a BST on VisuAlgo to burn the O(n) worst-case shape into memory.',
        },
        sourceName: 'VisuAlgo',
        articleTitle: 'Interactive Algorithm Animations — BST & Heap',
        url: 'https://visualgo.net/en',
        resourceId: 'visualgo',
      },
    ],
    miniQuiz: [
      {
        id: 'w6-quiz-1',
        question: {
          vi: 'Cho ví dụ một cây nhị phân nhỏ mà kiểm tra cục bộ `left.val < node.val < right.val` trả về `True` nhưng thực chất KHÔNG phải BST.',
          en: 'Give a minimal binary tree where local `left.val < node.val < right.val` checks pass, yet it is NOT a valid BST.',
        },
        answer: {
          vi: 'Gốc = `5`, con trái = `1`, con phải = `7`, và con trái của `7` = `3`. Cục bộ `1 < 5 < 7` và `3 < 7` đều đúng, nhưng `3` nằm ở cây con phải của `5` mà lại nhỏ hơn `5` (vi phạm biên `(5, +∞)`).',
          en: 'Root = `5`, left = `1`, right = `7`, and `7.left = 3`. Local checks `1 < 5 < 7` and `3 < 7` pass, but `3` sits in the right subtree of `5` while violating the lower bound `(5, +∞)`.',
        },
      },
      {
        id: 'w6-quiz-2',
        question: {
          vi: 'Tại sao khi có cả triệu từ, kiểm tra `startsWith("pro")` trên Trie lại nhanh vượt trội so với quét Hash Set, dù exact `search("program")` cùng là O(L)?',
          en: 'With millions of words, why does `startsWith("pro")` crush a Hash Set on a Trie, even though exact `search("program")` is O(L) on both?',
        },
        answer: {
          vi: 'Hash Set chỉ khớp chính xác nguyên chuỗi đã băm — muốn biết có từ nào bắt đầu bằng `"pro"` không, bạn phải lặp qua toàn bộ `N` từ (O(N·P)). Trie chỉ đi đúng 3 bước `p → r → o` (O(P)), hoàn toàn không phụ thuộc `N`.',
          en: 'Hashing destroys prefix structure — checking if any word starts with `"pro"` requires scanning all `N` entries in a Hash Set (`O(N·P)`). A Trie simply walks 3 edges `p → r → o` in `O(P)`, independent of `N`.',
        },
      },
      {
        id: 'w6-quiz-3',
        question: {
          vi: 'Khi muốn tìm LCA của 2 node `p` và `q` trong một cây BST, có nhất thiết phải duyệt cả hai nhánh trái và phải như cây nhị phân thường không?',
          en: 'When finding the LCA of nodes `p` and `q` in a BST, do you need to recurse into both subtrees like a general binary tree?',
        },
        answer: {
          vi: 'Không! Nhờ thứ tự BST, nếu cả `p` và `q` đều nhỏ hơn `curr` thì LCA chắc chắn nằm bên trái; đều lớn hơn thì nằm bên phải. Ta chỉ đi theo MỘT nhánh cho tới điểm rẽ nhánh đầu tiên → O(h) time và O(1) space.',
          en: 'No! By BST ordering, if both are smaller than `curr` go left; if both are larger go right. Follow only ONE path to the first split point in O(h) time and O(1) space.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w6-lca-bst',
      day: 0,
      title: 'Lowest Common Ancestor of a BST',
      difficulty: 'Medium',
      pattern: 'BST Split-Point Walk',
      leetcodeNum: 235,
      leetcodeUrl: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
      timeComplexity: 'O(h)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['iterative loop'],
      hint: {
        vi: 'Đi xuống từ root: cả p và q nhỏ hơn thì qua trái; lớn hơn thì qua phải; node phân nhánh (hoặc trùng) chính là LCA.',
        en: 'Walk down from root: if both p and q are smaller go left; if both larger go right; the split node (or match) is the LCA.',
      },
      pythonTemplate: `def lowestCommonAncestor(root, p, q):
    curr = root
    while curr:
        if p.val > curr.val and q.val > curr.val:
            curr = curr.right
        elif p.val < curr.val and q.val < curr.val:
            curr = curr.left
        else:
            return curr`,
      edgeCases: [
        {
          vi: 'Một node là tổ tiên của node kia',
          en: 'One node is the ancestor of the other',
        },
        {
          vi: 'Không đảm bảo p < q',
          en: 'p > q order is not guaranteed',
        },
        {
          vi: 'Root chính là LCA',
          en: 'Root is the LCA',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w6-validate-bst',
      day: 1,
      title: 'Validate Binary Search Tree',
      difficulty: 'Medium',
      pattern: 'BST Min/Max Range Bounds',
      leetcodeNum: 98,
      leetcodeUrl: 'https://leetcode.com/problems/validate-binary-search-tree/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['float("inf")', 'recursion'],
      hint: {
        vi: 'Chỉ so với con trực tiếp là SAI. Truyền khoảng `(low, high)` nghiêm ngặt xuống mọi lời gọi đệ quy.',
        en: 'Checking immediate children only is WRONG. Pass strict `(low, high)` bounds down every recursive call.',
      },
      pythonTemplate: `def isValidBST(root) -> bool:
    def valid(node, low, high) -> bool:
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return valid(node.left, low, node.val) and valid(node.right, node.val, high)
    return valid(root, float("-inf"), float("inf"))`,
      edgeCases: [
        {
          vi: 'Giá trị trùng không hợp lệ trong BST nghiêm ngặt',
          en: 'Duplicate values are invalid in strict BST',
        },
        {
          vi: 'Node cháu vi phạm biên của root',
          en: 'Grandchild violating root bound',
        },
        {
          vi: 'Giá trị biên số nguyên 32-bit',
          en: 'Extreme 32-bit int node values',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w6-kth-smallest-bst',
      day: 2,
      title: 'Kth Smallest Element in a BST',
      difficulty: 'Medium',
      pattern: 'Iterative Inorder Traversal',
      leetcodeNum: 230,
      leetcodeUrl: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/',
      timeComplexity: 'O(h + k)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['list stack'],
      hint: {
        vi: 'Duyệt inorder của BST cho dãy tăng dần. Dùng stack tường minh và dừng ngay khi pop đủ node thứ k.',
        en: 'Inorder traversal of a BST yields values in sorted order. Use an explicit stack and stop as soon as you pop the k-th node.',
      },
      pythonTemplate: `def kthSmallest(root, k: int) -> int:
    stack = []
    curr = root
    while curr or stack:
        while curr:
            stack.append(curr)
            curr = curr.left
        curr = stack.pop()
        k -= 1
        if k == 0:
            return curr.val
        curr = curr.right
    return -1`,
      edgeCases: [
        {
          vi: 'k == 1 (node trái nhất)',
          en: 'k == 1 (leftmost node)',
        },
        {
          vi: 'k == tổng số node (phải nhất)',
          en: 'k == total nodes (rightmost)',
        },
        {
          vi: 'BST bị lệch',
          en: 'Skewed BST',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w6-construct-preorder-inorder',
      day: 3,
      title: 'Construct Binary Tree from Preorder and Inorder',
      difficulty: 'Medium',
      pattern: 'Index Map Divide & Conquer',
      leetcodeNum: 105,
      leetcodeUrl: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['dict', 'recursion'],
      hint: {
        vi: 'Phần tử đầu của preorder luôn là root. Map giá trị inorder -> index để tách cây con trái/phải trong O(1).',
        en: 'First element of preorder is always the root. Map inorder value -> index to split left and right subtrees in O(1).',
      },
      pythonTemplate: `def buildTree(preorder: list[int], inorder: list[int]):
    idx_map = {v: i for i, v in enumerate(inorder)}
    pre_idx = 0

    def build(l: int, r: int):
        nonlocal pre_idx
        if l > r:
            return None
        val = preorder[pre_idx]
        pre_idx += 1
        node = TreeNode(val)
        mid = idx_map[val]
        node.left = build(l, mid - 1)
        node.right = build(mid + 1, r)
        return node

    return build(0, len(inorder) - 1)`,
      edgeCases: [
        {
          vi: 'Cây 1 node',
          en: 'Single-node tree',
        },
        {
          vi: 'Bắt buộc dựng LEFT trước RIGHT vì pre_idx chạy theo preorder',
          en: 'Build LEFT before RIGHT because pre_idx advances in preorder',
        },
        {
          vi: 'Cây lệch',
          en: 'Skewed trees',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w6-bt-max-path-sum',
      day: 4,
      title: 'Binary Tree Maximum Path Sum',
      difficulty: 'Hard',
      pattern: 'Postorder Max Gain + Split Best',
      leetcodeNum: 124,
      leetcodeUrl: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['nonlocal', 'max'],
      hint: {
        vi: 'Cắt nhánh con âm về 0. Cập nhật best bằng `val + left_gain + right_gain`, nhưng chỉ trả `val + max(left_gain, right_gain)` lên cha.',
        en: 'Clamp negative child gains to 0. Update global best with `val + left_gain + right_gain`, but return only `val + max(left_gain, right_gain)`.',
      },
      pythonTemplate: `def maxPathSum(root) -> int:
    best = root.val
    def dfs(node) -> int:
        nonlocal best
        if not node:
            return 0
        left_gain = max(dfs(node.left), 0)
        right_gain = max(dfs(node.right), 0)
        best = max(best, node.val + left_gain + right_gain)
        return node.val + max(left_gain, right_gain)
    dfs(root)
    return best`,
      edgeCases: [
        {
          vi: 'MỌI node đều âm (khởi tạo best = root.val, KHÔNG phải 0!)',
          en: 'ALL negative node values (initialize best = root.val, NOT 0!)',
        },
        {
          vi: 'Chỉ 1 node âm',
          en: 'Single negative node',
        },
        {
          vi: 'Đường đi không chứa root',
          en: 'Path does not include root',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w6-implement-trie',
      day: 5,
      title: 'Implement Trie (Prefix Tree)',
      difficulty: 'Medium',
      pattern: 'Trie Node Dictionary',
      leetcodeNum: 208,
      leetcodeUrl: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
      timeComplexity: 'O(L)',
      spaceComplexity: 'O(total chars)',
      pythonToolkit: ['dict'],
      hint: {
        vi: 'Mỗi TrieNode giữ `children = {}` và `is_end = False`. Tách biệt rõ search (kiểm tra is_end) và startsWith.',
        en: 'Each TrieNode holds `children = {}` and `is_end = False`. Share traversal logic mentally between search and startsWith.',
      },
      pythonTemplate: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
        curr.is_end = True

    def search(self, word: str) -> bool:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return curr.is_end

    def startsWith(self, prefix: str) -> bool:
        curr = self.root
        for ch in prefix:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return True`,
      edgeCases: [
        {
          vi: 'search("app") sau khi thêm "apple" -> False',
          en: 'search("app") after inserting "apple" -> False',
        },
        {
          vi: 'startsWith("app") -> True',
          en: 'startsWith("app") -> True',
        },
        {
          vi: 'Thêm trùng cùng một từ',
          en: 'Duplicate inserts',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w6-add-search-words',
      day: 6,
      title: 'Design Add and Search Words Data Structure',
      difficulty: 'Medium',
      pattern: 'Trie + Wildcard DFS',
      leetcodeNum: 211,
      leetcodeUrl: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/',
      timeComplexity: 'O(26^d · L)',
      spaceComplexity: 'O(total chars)',
      pythonToolkit: ['dict', 'recursion'],
      hint: {
        vi: 'Ký tự thường thì bước lặp bình thường; gặp dấu "." thì DFS thử mọi nhánh con trong `curr.children.values()`.',
        en: 'For normal characters step iteratively; when hitting ".", DFS across all `curr.children.values()`.',
      },
      pythonTemplate: `class WordDictionary:
    def __init__(self):
        self.root = {"end": False}

    def addWord(self, word: str) -> None:
        curr = self.root
        for ch in word:
            curr = curr.setdefault(ch, {"end": False})
        curr["end"] = True

    def search(self, word: str) -> bool:
        def dfs(i: int, node: dict) -> bool:
            for idx in range(i, len(word)):
                ch = word[idx]
                if ch == ".":
                    return any(
                        dfs(idx + 1, child)
                        for k, child in node.items()
                        if k != "end"
                    )
                if ch not in node:
                    return False
                node = node[ch]
            return node["end"]
        return dfs(0, self.root)`,
      edgeCases: [
        {
          vi: 'Toàn dấu chấm "..."',
          en: 'All dots "..."',
        },
        {
          vi: 'Wildcard ở đầu hoặc cuối',
          en: 'Wildcard at start or end',
        },
        {
          vi: 'Độ dài từ không khớp',
          en: 'Word length mismatch',
        },
      ],
    },
  ],
});
