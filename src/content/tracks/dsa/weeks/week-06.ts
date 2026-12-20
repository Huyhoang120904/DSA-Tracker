import { defineWeek, type DsaLesson } from '@/content/schema';

export const week06 = defineWeek<DsaLesson>({
  week: 6,
  phase: 2,
  title: {
    vi: 'Cây nhị phân — DFS & BFS cốt lõi',
    en: 'Trees — Core DFS & BFS',
  },
  subtitle: {
    vi: 'Tư duy đệ quy theo cây con và duyệt theo từng tầng gọn gàng với deque.',
    en: 'Think recursively on subtrees and iterate cleanly by level.',
  },
  shortLabel: {
    vi: 'Cây — DFS & BFS',
    en: 'Trees — DFS & BFS',
  },
  topicKey: 'Trees',
  focusPatterns: [
    'Postorder Bottom-Up Return',
    'Pre/In/Postorder DFS',
    'Level-Order BFS (deque)',
    'Structural Recursion',
  ],
  prerequisites: [3, 4, 5],
  mindmap: { cx: 380, y: 348 },
  resourceIds: ['tree-dfs-bfs-guide', 'tih-tree', 'visualgo', 'recursion-tree-viz', 'py-collections'],
  capsule: {
    title: {
      vi: 'ACID Transactions & Mức cô lập (Isolation)',
      en: 'ACID Transactions & Isolation Levels',
    },
    category: 'DBMS / SQL',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Atomicity, Consistency, Isolation, Durability — gắn mỗi tính chất với ví dụ chuyển khoản ngân hàng.',
        en: 'Atomicity, Consistency, Isolation, Durability — tie each to a bank transfer example.',
      },
      {
        vi: 'Các lỗi đọc dữ liệu: Dirty Read, Non-Repeatable Read, Phantom Read.',
        en: 'Read phenomena: Dirty Read, Non-Repeatable Read, Phantom Read.',
      },
      {
        vi: '4 mức isolation: Read Uncommitted, Read Committed, Repeatable Read, Serializable.',
        en: 'Isolation levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable.',
      },
      {
        vi: 'Khóa lạc quan (kiểm tra version) vs khóa bi quan (SELECT FOR UPDATE).',
        en: 'Optimistic (version check) vs pessimistic locking (SELECT FOR UPDATE).',
      },
    ],
    interviewPrompt: {
      vi: 'Làm sao ngăn hai người dùng đặt cùng chiếc ghế cuối cùng ở đúng một mili-giây?',
      en: 'How do you prevent two users from booking the last seat at the exact same millisecond?',
    },
    resourceIds: ['use-the-index-luke', 'sqlbolt'],
  },
  theory: {
    readMinutes: 16,
    diagramKey: 5,
    mentalModel: {
      vi: 'Tư duy đệ quy trên cây cực đơn giản: chỉ đứng tại MỘT node hiện tại, xử lý trường hợp rỗng (`if not node`), tin tưởng tuyệt đối rằng 2 lời gọi `dfs(node.left)` và `dfs(node.right)` đã giải đúng cho 2 cây con, rồi gộp kết quả ở node hiện tại. Khi đề hỏi về khoảng cách ngắn nhất hoặc gom theo tầng, chuyển sang BFS bằng `deque` và khóa chặt kích thước tầng bằng `len(q)`.',
      en: 'Tree recursion is strictly local: stand at ONE node, handle the empty base case (`if not node`), trust `dfs(node.left)` and `dfs(node.right)` to solve both subtrees, and combine their results at the current node. Whenever the prompt asks for shortest depth or level grouping, switch to BFS with a `deque` and lock each level with `len(q)`.',
    },
    analogy: {
      vi: 'DFS giống đi sâu hết một nhánh thư mục con cho tới tận file lá rồi mới quay ngược lên mở thư mục tiếp theo (dùng Call Stack). BFS giống sóng nước lan ra từng vòng tròn đồng tâm theo đúng khoảng cách từ gốc (dùng hàng đợi `deque`).',
      en: 'DFS dives all the way down one folder branch before backtracking to the next (call stack). BFS ripples outward one concentric level at a time from the root (`deque`).',
    },
    diagramCaption: {
      vi: 'Cùng một cây nhị phân: mũi tên dọc minh họa thứ tự đi sâu DFS; các dải ngang L0, L1, L2 minh họa duyệt theo tầng BFS.',
      en: 'Same binary tree: vertical trace shows DFS depth-first order; horizontal bands L0, L1, L2 show BFS level order.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Chiều cao, đường kính, kiểm tra cân bằng hoặc LCA',
          en: 'Height, diameter, balanced tree, or LCA',
        },
        pattern: 'Postorder Bottom-Up DFS',
        complexity: 'O(n) / O(h)',
        why: {
          vi: 'Node cha cần kết quả tính xong từ cả 2 cây con trước khi tự trả lời.',
          en: 'Parent result depends on both left and right subtree return values.',
        },
      },
      {
        signal: {
          vi: 'Duyệt theo từng tầng, zigzag hoặc góc nhìn bên phải (Right Side View)',
          en: 'Level averages, zigzag, or right side view',
        },
        pattern: 'BFS Level Order (deque)',
        complexity: 'O(n) / O(w)',
        why: {
          vi: 'Chụp `len(q)` ở đầu vòng `while` để xử lý chính xác đúng 1 tầng.',
          en: 'Snapshot `len(q)` at loop start to process one exact level.',
        },
      },
      {
        signal: {
          vi: 'Đường đi từ gốc xuống lá hoặc truyền ràng buộc xuống node con',
          en: 'Root-to-leaf path or passing state downward',
        },
        pattern: 'Preorder Top-Down DFS',
        complexity: 'O(n) / O(h)',
        why: {
          vi: 'Truyền trực tiếp `curr_sum`, `depth` hoặc `max_so_far` qua tham số hàm.',
          en: 'Pass accumulated state directly as arguments down the call stack.',
        },
      },
      {
        signal: {
          vi: 'Lá gần gốc nhất (Minimum Depth) hoặc khoảng cách tầng đầu tiên',
          en: 'Minimum depth to a leaf or first matching level',
        },
        pattern: 'Early-Exit BFS',
        complexity: 'O(n) / O(w)',
        why: {
          vi: 'BFS chạm lá đầu tiên là trả về ngay, tránh quét thừa nhánh sâu.',
          en: 'First leaf popped in BFS is guaranteed to be at minimum depth.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung chuẩn BFS Level-Order với deque',
        en: 'Core BFS Level-Order Template',
      },
      code: `from collections import deque

def level_order(root: TreeNode | None) -> list[list[int]]:
    if not root:
        return []
    q: deque[TreeNode] = deque([root])
    res: list[list[int]] = []
    while q:
        level: list[int] = []
        for _ in range(len(q)):   # snapshot locks current level
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res`,
    },
    dryRun: {
      input: 'root = [3, 9, 20, null, null, 15, 7]',
      steps: [
        {
          vi: 'Tầng 0: len(q)=1 → pop 3, push 9, 20 → res=[[3]].',
          en: 'Level 0: len(q)=1 → pop 3, push 9, 20 → res=[[3]].',
        },
        {
          vi: 'Tầng 1: len(q)=2 → pop 9, 20, push 15, 7 → res=[[3], [9, 20]].',
          en: 'Level 1: len(q)=2 → pop 9, 20, push 15, 7 → res=[[3], [9, 20]].',
        },
        {
          vi: 'Tầng 2: len(q)=2 → pop 15, 7 → không còn con → res=[[3], [9, 20], [15, 7]].',
          en: 'Level 2: len(q)=2 → pop 15, 7 → no children → res=[[3], [9, 20], [15, 7]].',
        },
      ],
      output: '[[3], [9, 20], [15, 7]]',
    },
    pitfalls: [
      {
        vi: 'Quên điều kiện dừng `if not root: return ...` khiến truy cập `root.val` báo AttributeError khi cây rỗng.',
        en: 'Skipping the `if not root` guard causes AttributeError on empty trees.',
      },
      {
        vi: 'Dùng `list.pop(0)` thay cho `deque.popleft()`, âm thầm biến BFS từ O(n) thành O(n²).',
        en: 'Using `list.pop(0)` instead of `deque.popleft()` silently degrades BFS to O(n²).',
      },
      {
        vi: 'Nhầm lẫn giữa "giá trị trả về cho node cha" (chỉ 1 nhánh đi thẳng xuống) và "đáp án toàn cục tốt nhất" (có thể đi vòng qua đỉnh nối cả trái + phải như Diameter / Max Path Sum).',
        en: 'Confusing the single-branch value returned upward to a parent with the global best V-shaped answer (e.g., Diameter or Max Path Sum).',
      },
      {
        vi: 'Quên rằng đệ quy trên cây lệch (skewed tree) có thể chạm giới hạn recursion depth của Python (mặc định ~1000).',
        en: 'Forgetting that a skewed tree of depth > 1000 can hit Python default recursion limit.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w5-recursion-anatomy',
        title: {
          vi: 'Giải phẫu đệ quy trên cây & 3 thứ tự duyệt DFS',
          en: 'Tree Recursion Anatomy & Traversal Orders',
        },
        explanation: {
          vi: 'Cây nhị phân có cấu trúc tự đồng dạng: mỗi node con trái/phải lại là một cây nhị phân nhỏ hơn. Vì thế mọi hàm DFS đều có chung 3 phần: (1) Base case khi `node is None`, (2) Gọi đệ quy xuống con trái & phải, và (3) Thời điểm xử lý `node.val`. Chỉ cần thay đổi vị trí bước (3), ta có 3 thứ tự duyệt kinh điển với ứng dụng rất khác nhau.',
          en: 'A binary tree is self-similar: every child pointer is itself the root of a smaller binary tree. Every recursive DFS shares three pieces: (1) the `None` base case, (2) recursive calls on left and right subtrees, and (3) when you visit `node.val`. Moving step (3) produces the three classic orders with distinct interview uses.',
        },
        bullets: [
          {
            vi: 'Preorder (Gốc → Trái → Phải): xử lý cha trước khi xuống con. Phù hợp để sao chép cây, serialize/deserialize hoặc truyền trạng thái Top-Down (ví dụ đường đi gốc → lá).',
            en: 'Preorder (Root → Left → Right): visits parent before children. Ideal for cloning, serialization, or Top-Down state propagation (e.g., root-to-leaf paths).',
          },
          {
            vi: 'Inorder (Trái → Gốc → Phải): thăm node cha ở giữa hai cây con. Đặc biệt quan trọng trên BST vì luôn sinh ra dãy giá trị tăng dần.',
            en: 'Inorder (Left → Root → Right): visits parent between subtrees. Essential on BSTs because it yields values in strictly sorted ascending order.',
          },
          {
            vi: 'Postorder (Trái → Phải → Gốc): giải quyết xong cả hai cây con rồi mới quay về cha. Bắt buộc cho các bài tính chiều cao, xóa cây, kiểm tra cân bằng hoặc Max Path Sum.',
            en: 'Postorder (Left → Right → Root): finishes both subtrees before processing the parent. Required for height, freeing nodes, balance checks, and Max Path Sum.',
          },
          {
            vi: 'Độ phức tạp không gian phụ thuộc chiều cao `h` của Call Stack: với cây cân bằng là O(log n), nhưng với cây lệch hẳn về một phía (như Linked List), `h = n` nên bộ nhớ lên tới O(n). Khi phỏng vấn, hãy nói rõ `O(h)` và giải thích cả hai trường hợp!',
            en: 'Call stack space is O(h): O(log n) for a balanced tree, but O(n) worst case for a skewed chain resembling a linked list. Always state O(h) explicitly and mention both cases.',
          },
        ],
        keyInsight: {
          vi: 'Cây không có chu trình nên DFS trên cây không cần tập `visited` — mỗi cạnh chỉ đi xuống đúng một lần, thời gian luôn là O(n).',
          en: 'Trees are acyclic, so tree DFS needs no `visited` set — every node is entered exactly once, keeping time at O(n).',
        },
        complexityTable: [
          {
            operation: 'Pre / In / Postorder DFS',
            average: 'O(n) time / O(log n) space',
            worst: 'O(n) time / O(n) space',
            note: {
              vi: 'Worst case xảy ra khi cây lệch thành đường thẳng (skewed, h = n).',
              en: 'Worst case occurs when the tree degenerates into a line (h = n).',
            },
          },
          {
            operation: 'Level-Order BFS (deque)',
            average: 'O(n) time / O(w) space',
            worst: 'O(n) time / O(n) space',
            note: {
              vi: 'Với cây nhị phân hoàn hảo, tầng lá cuối chứa ~n/2 node nên O(w) = O(n).',
              en: 'In a complete/perfect binary tree, the bottom level holds ~n/2 nodes, so O(w) = O(n).',
            },
          },
          {
            operation: 'Iterative Stack DFS',
            average: 'O(n) time / O(log n) space',
            worst: 'O(n) time / O(n) space',
            note: {
              vi: 'Tránh lỗi RecursionError của Python khi độ sâu vượt 1000.',
              en: 'Avoids Python RecursionError when tree depth exceeds ~1000.',
            },
          },
        ],
      },
      {
        id: 'w5-topdown-bottomup-global',
        title: {
          vi: 'Top-Down vs Bottom-Up DFS & mẫu "Global Best"',
          en: 'Top-Down vs Bottom-Up DFS & The Global-Best Pattern',
        },
        explanation: {
          vi: 'Lỗi sai phổ biến nhất ở các bài cây Medium/Hard (như Diameter of Binary Tree hay Binary Tree Maximum Path Sum) là cố nhồi hai khái niệm khác nhau vào cùng một giá trị `return`. Cách tách bạch cực sạch: giá trị `return` phục vụ duy nhất cho node cha nối tiếp lên trên (một nhánh đơn), còn đáp án toàn cục (có thể bẻ cong chữ V qua cả con trái và con phải tại node hiện tại) được cập nhật qua biến `nonlocal best`.',
          en: 'The single most common mistake on Medium/Hard tree problems (Diameter, Max Path Sum) is overloading one return value with two jobs. Separate them cleanly: `return` only what the parent can extend upward (a single straight branch), while updating the global best answer (a V-shaped path passing through both children) via `nonlocal best`.',
        },
        bullets: [
          {
            vi: 'Top-Down (Preorder): truyền thông tin tích lũy từ cha xuống con qua tham số hàm (vd: `dfs(node, curr_sum)` trong Path Sum). Hợp khi điều kiện cần biết "từ gốc đến giờ ta đã gặp gì".',
            en: 'Top-Down (Preorder): pass accumulated info downward as parameters (e.g., `dfs(node, curr_sum)`). Fits whenever a node needs to know the path history from the root.',
          },
          {
            vi: 'Bottom-Up (Postorder): thu thập đáp án từ 2 con trả ngược lên cha (vd: `left_h = dfs(node.left)`). Hợp khi đáp án tại cha phụ thuộc vào chiều cao/tổng của cả 2 cây con.',
            en: 'Bottom-Up (Postorder): gather subtree answers upward from children (`left_h = dfs(node.left)`). Fits whenever a parent combines independent left/right metrics.',
          },
          {
            vi: 'Trong Max Path Sum, luôn kẹp nhánh âm bằng `max(dfs(child), 0)` — vì ta có quyền bỏ qua một cây con nếu nó làm giảm tổng đường đi.',
            en: 'In Max Path Sum, clamp negative gains with `max(dfs(child), 0)` — you can always drop a subtree whose contribution hurts the sum.',
          },
          {
            vi: 'Khởi tạo `best = float("-inf")` thay vì `0` để xử lý đúng trường hợp cả cây toàn số âm (ví dụ chỉ có một node `[-3]`).',
            en: 'Initialize `best = float("-inf")` instead of `0` so all-negative trees (like a single node `[-3]`) still return the correct maximum.',
          },
        ],
        keyInsight: {
          vi: 'Trước khi gõ code, hãy viết rõ 2 câu chú thích: (1) Hàm `dfs(node)` TRẢ VỀ cái gì cho cha? (2) Nó CẬP NHẬT biến `best` toàn cục theo công thức nào?',
          en: 'Before coding, write two contract lines: (1) What does `dfs(node)` RETURN to its parent? (2) What candidate does it offer to the global `best`?',
        },
        codeExample: {
          title: {
            vi: 'Binary Tree Maximum Path Sum (Bottom-Up + nonlocal)',
            en: 'Binary Tree Maximum Path Sum (Bottom-Up + nonlocal)',
          },
          code: `def max_path_sum(root: TreeNode | None) -> int:
    best = float('-inf')

    def gain(node: TreeNode | None) -> int:
        nonlocal best
        if not node:
            return 0
        # Drop negative branches; parent can only extend ONE side
        left_gain = max(gain(node.left), 0)
        right_gain = max(gain(node.right), 0)

        # Global candidate: path arching through current node (L + node + R)
        best = max(best, node.val + left_gain + right_gain)

        # Return to parent: best single downward branch
        return node.val + max(left_gain, right_gain)

    gain(root)
    return int(best)`,
          complexity: 'Time: O(n) · Space: O(h)',
        },
      },
      {
        id: 'w5-bfs-deque-tradeoffs',
        title: {
          vi: 'Level-Order BFS với `collections.deque` & so sánh bộ nhớ với DFS',
          en: 'Level-Order BFS with `collections.deque` & Memory Trade-offs',
        },
        explanation: {
          vi: 'Khi muốn duyệt từng tầng (Level-Order, Zigzag, Right Side View) hoặc tìm lá nông nhất (Minimum Depth), hàng đợi FIFO đảm bảo ta xử lý hết mọi node ở khoảng cách `d` trước khi đụng đến bất kỳ node nào ở khoảng cách `d + 1`. Chìa khóa kỹ thuật là chụp lại `level_size = len(q)` ngay đầu mỗi vòng lặp `while` — nhờ vậy mọi node con vừa `append()` vào cuối hàng đợi sẽ nằm gọn ở tầng sau chứ không bị trộn lẫn.',
          en: 'For level-by-level outputs (Level-Order, Zigzag, Right Side View) or shortest depth to a leaf, a FIFO queue guarantees every node at distance `d` is finished before any node at `d + 1` begins. Snapshotting `level_size = len(q)` at the top of each `while` iteration cleanly isolates the current level from newly enqueued children.',
        },
        bullets: [
          {
            vi: 'Trong Python, `list.pop(0)` tốn O(n) vì phải dịch toàn bộ phần tử còn lại sang trái; `collections.deque.popleft()` luôn O(1) nhờ cấu trúc danh sách liên kết các khối (block doubly linked list).',
            en: 'Python `list.pop(0)` is O(n) because it shifts every remaining element left; `collections.deque.popleft()` is guaranteed O(1).',
          },
          {
            vi: 'So sánh bộ nhớ: Cây rộng & cân bằng (n node, cao `log n`, tầng lá chứa `n/2` node) → DFS tiết kiệm RAM hơn rất nhiều (`O(log n)` vs `O(n)`).',
            en: 'Memory trade-off: On a wide balanced tree (height `log n`, bottom row `n/2`), DFS uses far less memory (`O(log n)` vs `O(n)`).',
          },
          {
            vi: 'Ngược lại, cây cực sâu & hẹp (skewed, rộng `w = 1`, cao `h = n`) → BFS chỉ giữ 1 node trong queue (`O(1)`), còn DFS tốn `O(n)` call stack.',
            en: 'Conversely, on a deep skinny/skewed tree (width `1`, height `n`), BFS uses O(1) queue memory while DFS consumes O(n) stack frames.',
          },
          {
            vi: 'Mẹo Right Side View: trong vòng `for i in range(level_size)`, phần tử cuối cùng (`i == level_size - 1`) chính là node nhìn thấy từ bên phải của tầng đó.',
            en: 'Right Side View trick: inside `for i in range(level_size)`, the element where `i == level_size - 1` is always the rightmost visible node.',
          },
        ],
        keyInsight: {
          vi: 'Cần "giải xong theo từng lớp / tìm node gần gốc nhất" → BFS + `len(q)` snapshot. Cần "tính toán theo nhánh / kiểm tra toàn bộ lá sâu" → DFS.',
          en: 'Need exact layers or the nearest target to root → BFS with `len(q)` snapshot. Need subtree aggregation or full path exploration → DFS.',
        },
        codeExample: {
          title: {
            vi: 'Binary Tree Right Side View & Minimum Depth (BFS Early Exit)',
            en: 'Right Side View & Minimum Depth via BFS',
          },
          code: `from collections import deque

def right_side_view(root: TreeNode | None) -> list[int]:
    if not root:
        return []
    q = deque([root])
    view: list[int] = []
    while q:
        size = len(q)
        for i in range(size):
            node = q.popleft()
            if i == size - 1:          # last node of this level
                view.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
    return view

def min_depth(root: TreeNode | None) -> int:
    if not root:
        return 0
    q = deque([(root, 1)])
    while q:
        node, depth = q.popleft()
        if not node.left and not node.right:
            return depth               # first leaf reached is shallowest
        if node.left:
            q.append((node.left, depth + 1))
        if node.right:
            q.append((node.right, depth + 1))
    return 0`,
          complexity: 'Time: O(n) · Space: O(w) worst O(n)',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w5-q1',
        quote: {
          vi: 'Đừng quên hỏi rõ cây có phải BST hay không, giá trị có thể âm/trùng không, và nhớ kiểm tra base case khi cây rỗng hoặc chỉ có một node.',
          en: 'Clarify whether the tree is a BST, whether values can be negative or duplicated, and always guard empty and single-node corner cases first.',
        },
        takeaway: {
          vi: 'Khi phỏng vấn, hỏi 2 câu này trong 30 giây đầu giúp bạn tránh ngay lỗi khởi tạo `best = 0` hay dùng nhầm tính chất BST cho cây thường.',
          en: 'Asking these two clarifying questions in the first 30 seconds prevents `best = 0` bugs and wrong BST assumptions.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Trees & BST Essentials',
        url: 'https://www.techinterviewhandbook.org/algorithms/tree/',
        resourceId: 'tih-tree',
      },
      {
        id: 'w5-q2',
        quote: {
          vi: 'Hầu hết bài cây nhị phân đều quy về việc chọn đúng một trong hai hướng: giải từ gốc truyền thông tin xuống (Top-Down) hoặc giải từ lá gom kết quả lên (Bottom-Up).',
          en: 'Almost every binary tree problem reduces to deciding whether to pass state downward from the root (top-down) or aggregate answers upward from the leaves (bottom-up).',
        },
        takeaway: {
          vi: 'Trước khi code, luôn tự hỏi: "Mình đang cần biết đường đi trước đó hay cần chiều cao/tổng của 2 nhánh con?"',
          en: 'Before writing a line, ask: "Do I need history from above, or computed results from both subtrees below?"',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Binary Trees Study Guide',
        url: 'https://leetcode.com/discuss/study-guide/1212004/Binary-Trees-study-guide',
        resourceId: 'tree-dfs-bfs-guide',
      },
      {
        id: 'w5-q3',
        quote: {
          vi: '`collections.deque` được tối ưu hóa cho các thao tác append và pop ở cả hai đầu với độ phức tạp xấp xỉ O(1), khác hẳn `list` tốn O(n) khi dịch phần tử ở đầu.',
          en: 'Deques support thread-safe, memory-efficient appends and pops from either side with approximately O(1) performance, unlike lists which incur O(n) cost shifting elements at index 0.',
        },
        takeaway: {
          vi: 'Luôn import `from collections import deque` cho mọi bài BFS — kể cả khi code trên bảng trắng phỏng vấn.',
          en: 'Always write `from collections import deque` for BFS — even on a whiteboard interview.',
        },
        sourceName: 'Python Official Docs',
        articleTitle: 'collections — Container datatypes',
        url: 'https://docs.python.org/3/library/collections.html',
        resourceId: 'py-collections',
      },
    ],
    miniQuiz: [
      {
        id: 'w5-quiz-1',
        question: {
          vi: 'Trong bài Diameter of Binary Tree hoặc Max Path Sum, tại sao hàm đệ quy không thể trả về trực tiếp biến đáp án tốt nhất qua node hiện tại?',
          en: 'In Diameter of Binary Tree or Max Path Sum, why can the recursive function not directly return the best path arching through the current node?',
        },
        answer: {
          vi: 'Vì một đường đi hợp lệ không được phân nhánh chữ Y. Khi trả về cho node cha, cha chỉ có thể nối tiếp vào MỘT nhánh đơn đi xuống (`node.val + max(left, right)`). Đường đi chữ V đi qua cả `left` và `right` đã khép kín tại `node`, nên chỉ được dùng để cập nhật biến toàn cục `best`.',
          en: 'A simple path cannot fork into a Y-shape. A parent can only extend ONE downward branch (`node.val + max(left, right)`). The V-shaped path through both `left` and `right` is already closed at `node`, so it can only update the global `best`.',
        },
      },
      {
        id: 'w5-quiz-2',
        question: {
          vi: 'Trong BFS Level-Order, nếu thay `for _ in range(len(q)):` bằng `while q:` thông thường (không chụp size), chuyện gì sẽ xảy ra?',
          en: 'In Level-Order BFS, what breaks if you omit the `for _ in range(len(q)):` snapshot?',
        },
        answer: {
          vi: 'Các node con của tầng sau sẽ bị `append` ngay vào hàng đợi trong lúc bạn vẫn đang duyệt tầng hiện tại, khiến ta không biết ranh giới kết thúc của tầng cũ ở đâu để gom mảng con `level` theo từng tầng.',
          en: 'Children for the next level get appended while the current level is still draining, erasing the boundary between levels so you cannot group nodes per level.',
        },
      },
      {
        id: 'w5-quiz-3',
        question: {
          vi: 'Với một cây nhị phân cân bằng hoàn hảo có 1 triệu node, thuật toán nào tốn ít bộ nhớ hơn: DFS đệ quy hay BFS?',
          en: 'On a perfectly balanced binary tree with 1 million nodes, which uses less extra memory: recursive DFS or BFS?',
        },
        answer: {
          vi: 'DFS đệ quy tốn ít hơn rất nhiều: Call Stack chỉ cao `log2(10^6) ≈ 20` khung (~O(log n)). Trong khi đó BFS phải chứa toàn bộ tầng lá dưới cùng gồm ~500,000 node cùng lúc trong `deque` (~O(n)).',
          en: 'Recursive DFS uses vastly less memory: the call stack holds only ~20 frames (`log2(10^6)`), whereas BFS must hold the entire bottom level (~500,000 nodes) in the `deque` simultaneously.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w5-invert-binary-tree',
      day: 0,
      title: 'Invert Binary Tree',
      difficulty: 'Easy',
      pattern: 'Preorder Recursive DFS',
      leetcodeNum: 226,
      leetcodeUrl: 'https://leetcode.com/problems/invert-binary-tree/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['recursion'],
      hint: {
        vi: 'Điều kiện dừng: None trả None. Hoán đổi left và right, sau đó đệ quy đảo hai cây con.',
        en: 'Base case: None returns None. Swap left and right children, then recursively invert both subtrees.',
      },
      pythonTemplate: `def invertTree(root):
    if not root:
        return None
    root.left, root.right = root.right, root.left
    invertTree(root.left)
    invertTree(root.right)
    return root`,
      edgeCases: [
        {
          vi: 'Cây rỗng None',
          en: 'Empty tree None',
        },
        {
          vi: 'Chỉ có root',
          en: 'Single root node',
        },
        {
          vi: 'Cây lệch một bên (call stack O(n))',
          en: 'Skewed tree (worst-case O(n) call stack)',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w5-max-depth-tree',
      day: 1,
      title: 'Maximum Depth of Binary Tree',
      difficulty: 'Easy',
      pattern: 'Bottom-Up DFS',
      leetcodeNum: 104,
      leetcodeUrl: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['recursion', 'collections.deque'],
      hint: {
        vi: 'Độ sâu của node = 1 + max(depth(left), depth(right)). Node rỗng có độ sâu 0.',
        en: 'Depth of node = 1 + max(depth(left), depth(right)). Base case: empty node has depth 0.',
      },
      pythonTemplate: `def maxDepth(root) -> int:
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))`,
      edgeCases: [
        {
          vi: 'Cây rỗng -> 0',
          en: 'Empty tree -> 0',
        },
        {
          vi: 'Chỉ có root -> 1',
          en: 'Root only -> 1',
        },
        {
          vi: 'Nên biết giải thích thêm cách đếm tầng bằng BFS',
          en: 'Follow-up: explain iterative BFS level count too',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w5-diameter-binary-tree',
      day: 2,
      title: 'Diameter of Binary Tree',
      difficulty: 'Easy',
      pattern: 'Postorder Height + Global Best',
      leetcodeNum: 543,
      leetcodeUrl: 'https://leetcode.com/problems/diameter-of-binary-tree/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['nonlocal', 'recursion'],
      hint: {
        vi: 'Tại mỗi node, đường kính ứng viên (tính theo cạnh) là `left_h + right_h`. Trả `1 + max(left_h, right_h)` lên cha.',
        en: 'At each node, candidate diameter in edges is `left_h + right_h`. Return `1 + max(left_h, right_h)` to parent.',
      },
      pythonTemplate: `def diameterOfBinaryTree(root) -> int:
    best = 0
    def height(node) -> int:
        nonlocal best
        if not node:
            return 0
        lh = height(node.left)
        rh = height(node.right)
        best = max(best, lh + rh)
        return 1 + max(lh, rh)
    height(root)
    return best`,
      edgeCases: [
        {
          vi: 'Đường kính có thể KHÔNG đi qua root',
          en: 'Diameter may NOT pass through root',
        },
        {
          vi: 'Tính theo số cạnh (không phải số node)',
          en: 'Measure in edges (not nodes)',
        },
        {
          vi: 'Chỉ 1 node -> 0',
          en: 'Single node -> 0',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w5-balanced-binary-tree',
      day: 3,
      title: 'Balanced Binary Tree',
      difficulty: 'Easy',
      pattern: 'Bottom-Up Tuple Return',
      leetcodeNum: 110,
      leetcodeUrl: 'https://leetcode.com/problems/balanced-binary-tree/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['recursion', 'tuple'],
      hint: {
        vi: 'Trả về `(is_balanced, height)` từ mỗi node để kiểm tra cân bằng trong 1 lượt O(n) thay vì O(n²).',
        en: 'Return `(is_balanced, height)` from each node so you compute balance in a single O(n) pass instead of O(n²).',
      },
      pythonTemplate: `def isBalanced(root) -> bool:
    def dfs(node):
        if not node:
            return True, 0
        l_ok, lh = dfs(node.left)
        r_ok, rh = dfs(node.right)
        balanced = l_ok and r_ok and abs(lh - rh) <= 1
        return balanced, 1 + max(lh, rh)
    return dfs(root)[0]`,
      edgeCases: [
        {
          vi: 'Cây rỗng là cân bằng (True)',
          en: 'Empty tree is balanced (True)',
        },
        {
          vi: 'Root nhìn cân bằng nhưng cây con sâu bị lệch',
          en: 'Root looks balanced but deep subtree is skewed',
        },
        {
          vi: 'Chênh lệch == 1 vẫn hợp lệ',
          en: 'Difference == 1 is valid',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w5-same-tree',
      day: 4,
      title: 'Same Tree',
      difficulty: 'Easy',
      pattern: 'Dual-Node Structural DFS',
      leetcodeNum: 100,
      leetcodeUrl: 'https://leetcode.com/problems/same-tree/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['recursion'],
      hint: {
        vi: 'Cả hai None -> True. Một bên None hoặc lệch giá trị -> False. Đệ quy tiếp (p.left, q.left) và (p.right, q.right).',
        en: 'Both None -> True. One None or mismatched values -> False. Otherwise recurse on (p.left, q.left) and (p.right, q.right).',
      },
      pythonTemplate: `def isSameTree(p, q) -> bool:
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:
        return False
    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)`,
      edgeCases: [
        {
          vi: 'Cả hai None -> True',
          en: 'Both None -> True',
        },
        {
          vi: 'Cùng giá trị nhưng khác cấu trúc',
          en: 'Same values, different structure',
        },
        {
          vi: 'Node có giá trị trùng',
          en: 'Duplicate node values',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w5-subtree-of-another',
      day: 5,
      title: 'Subtree of Another Tree',
      difficulty: 'Easy',
      pattern: 'Reuse Same-Tree Helper',
      leetcodeNum: 572,
      leetcodeUrl: 'https://leetcode.com/problems/subtree-of-another-tree/',
      timeComplexity: 'O(n · m)',
      spaceComplexity: 'O(h)',
      pythonToolkit: ['recursion'],
      hint: {
        vi: 'Tái sử dụng hàm `same(root, subRoot)`. Nếu chưa khớp, đệ quy sang cây con trái hoặc phải.',
        en: 'Reuse `isSameTree(root, subRoot)`. If false, recurse `isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)`.',
      },
      pythonTemplate: `def isSubtree(root, subRoot) -> bool:
    def same(a, b) -> bool:
        if not a and not b:
            return True
        if not a or not b or a.val != b.val:
            return False
        return same(a.left, b.left) and same(a.right, b.right)

    if not subRoot:
        return True
    if not root:
        return False
    if same(root, subRoot):
        return True
    return isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)`,
      edgeCases: [
        {
          vi: 'subRoot khớp với node trùng giá trị ở sâu hơn',
          en: 'subRoot matches deeper duplicate value node',
        },
        {
          vi: 'subRoot là None -> True',
          en: 'subRoot is None -> True',
        },
        {
          vi: 'root còn thừa node con dưới lá khớp',
          en: 'root has extra children beneath matching leaf',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w5-level-order-traversal',
      day: 5,
      title: 'Binary Tree Level Order Traversal',
      difficulty: 'Medium',
      pattern: 'BFS Level Snapshot (deque)',
      leetcodeNum: 102,
      leetcodeUrl: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['collections.deque'],
      hint: {
        vi: 'Chụp cố định `len(q)` ở đầu mỗi vòng while để pop đúng trọn một tầng vào danh sách level.',
        en: 'Snapshot `len(q)` at the start of each while-loop iteration so you pop exactly one level into its list.',
      },
      pythonTemplate: `from collections import deque

def levelOrder(root) -> list[list[int]]:
    if not root:
        return []
    res = []
    q = deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res`,
      edgeCases: [
        {
          vi: 'Root rỗng trả []',
          en: 'Empty root returns []',
        },
        {
          vi: 'Chỉ có con trái hoặc chỉ có con phải',
          en: 'Only left or right children present',
        },
        {
          vi: 'Tầng đáy của cây cân bằng rộng',
          en: 'Wide balanced tree bottom level',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w5-right-side-view',
      day: 6,
      title: 'Binary Tree Right Side View',
      difficulty: 'Medium',
      pattern: 'BFS Rightmost Node',
      leetcodeNum: 199,
      leetcodeUrl: 'https://leetcode.com/problems/binary-tree-right-side-view/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['collections.deque'],
      hint: {
        vi: 'Chạy BFS từng tầng từ trái sang phải và lưu lại node cuối cùng (`i == level_len - 1`) của mỗi tầng.',
        en: 'Run level-order BFS left-to-right and record the last node (`i == level_len - 1`) of every level.',
      },
      pythonTemplate: `from collections import deque

def rightSideView(root) -> list[int]:
    if not root:
        return []
    res = []
    q = deque([root])
    while q:
        n = len(q)
        for i in range(n):
            node = q.popleft()
            if i == n - 1:
                res.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
    return res`,
      edgeCases: [
        {
          vi: 'Cây con trái sâu hơn cây con phải!',
          en: 'Left subtree deeper than right subtree!',
        },
        {
          vi: 'Cây rỗng -> []',
          en: 'Empty tree -> []',
        },
        {
          vi: 'Chỉ có 1 node root',
          en: 'Single root node',
        },
      ],
    },
  ],
});
