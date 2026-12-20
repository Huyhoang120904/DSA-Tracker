import { WeekTheoryModule } from './types';

export const THEORY_PART_2: WeekTheoryModule[] = [
  {
    week: 5,
    phase: 2,
    prerequisites: [2, 3, 4],
    readMinutes: 16,
    shortLabel: { vi: 'Cây — DFS & BFS', en: 'Trees — DFS & BFS' },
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
        signal: { vi: 'Chiều cao, đường kính, kiểm tra cân bằng hoặc LCA', en: 'Height, diameter, balanced tree, or LCA' },
        pattern: 'Postorder Bottom-Up DFS',
        complexity: 'O(n) / O(h)',
        why: { vi: 'Node cha cần kết quả tính xong từ cả 2 cây con trước khi tự trả lời.', en: 'Parent result depends on both left and right subtree return values.' },
      },
      {
        signal: { vi: 'Duyệt theo từng tầng, zigzag hoặc góc nhìn bên phải (Right Side View)', en: 'Level averages, zigzag, or right side view' },
        pattern: 'BFS Level Order (deque)',
        complexity: 'O(n) / O(w)',
        why: { vi: 'Chụp `len(q)` ở đầu vòng `while` để xử lý chính xác đúng 1 tầng.', en: 'Snapshot `len(q)` at loop start to process one exact level.' },
      },
      {
        signal: { vi: 'Đường đi từ gốc xuống lá hoặc truyền ràng buộc xuống node con', en: 'Root-to-leaf path or passing state downward' },
        pattern: 'Preorder Top-Down DFS',
        complexity: 'O(n) / O(h)',
        why: { vi: 'Truyền trực tiếp `curr_sum`, `depth` hoặc `max_so_far` qua tham số hàm.', en: 'Pass accumulated state directly as arguments down the call stack.' },
      },
      {
        signal: { vi: 'Lá gần gốc nhất (Minimum Depth) hoặc khoảng cách tầng đầu tiên', en: 'Minimum depth to a leaf or first matching level' },
        pattern: 'Early-Exit BFS',
        complexity: 'O(n) / O(w)',
        why: { vi: 'BFS chạm lá đầu tiên là trả về ngay, tránh quét thừa nhánh sâu.', en: 'First leaf popped in BFS is guaranteed to be at minimum depth.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung chuẩn BFS Level-Order với deque', en: 'Core BFS Level-Order Template' },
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
        { vi: 'Tầng 0: len(q)=1 → pop 3, push 9, 20 → res=[[3]].', en: 'Level 0: len(q)=1 → pop 3, push 9, 20 → res=[[3]].' },
        { vi: 'Tầng 1: len(q)=2 → pop 9, 20, push 15, 7 → res=[[3], [9, 20]].', en: 'Level 1: len(q)=2 → pop 9, 20, push 15, 7 → res=[[3], [9, 20]].' },
        { vi: 'Tầng 2: len(q)=2 → pop 15, 7 → không còn con → res=[[3], [9, 20], [15, 7]].', en: 'Level 2: len(q)=2 → pop 15, 7 → no children → res=[[3], [9, 20], [15, 7]].' },
      ],
      output: '[[3], [9, 20], [15, 7]]',
    },
    pitfalls: [
      { vi: 'Quên điều kiện dừng `if not root: return ...` khiến truy cập `root.val` báo AttributeError khi cây rỗng.', en: 'Skipping the `if not root` guard causes AttributeError on empty trees.' },
      { vi: 'Dùng `list.pop(0)` thay cho `deque.popleft()`, âm thầm biến BFS từ O(n) thành O(n²).', en: 'Using `list.pop(0)` instead of `deque.popleft()` silently degrades BFS to O(n²).' },
      { vi: 'Nhầm lẫn giữa "giá trị trả về cho node cha" (chỉ 1 nhánh đi thẳng xuống) và "đáp án toàn cục tốt nhất" (có thể đi vòng qua đỉnh nối cả trái + phải như Diameter / Max Path Sum).', en: 'Confusing the single-branch value returned upward to a parent with the global best V-shaped answer (e.g., Diameter or Max Path Sum).' },
      { vi: 'Quên rằng đệ quy trên cây lệch (skewed tree) có thể chạm giới hạn recursion depth của Python (mặc định ~1000).', en: 'Forgetting that a skewed tree of depth > 1000 can hit Python default recursion limit.' },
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
    resourceIds: ['tree-dfs-bfs-guide', 'tih-tree', 'visualgo', 'recursion-tree-viz', 'py-collections'],
  },
  {
    week: 6,
    phase: 2,
    prerequisites: [5],
    readMinutes: 17,
    shortLabel: { vi: 'BST & Trie', en: 'BSTs & Tries' },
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
        signal: { vi: 'Kiểm tra BST hợp lệ, tìm kiếm, chèn/xóa theo giá trị', en: 'Validate BST, search, insert, or delete by key' },
        pattern: 'BST Range Bounds (lo, hi)',
        complexity: 'O(h) / O(h) or O(1)',
        why: { vi: 'Loại bỏ nguyên một nửa cây con sau mỗi phép so sánh.', en: 'Discards an entire subtree at each comparison step.' },
      },
      {
        signal: { vi: 'Tìm phần tử nhỏ thứ K hoặc kiểm chứng thứ tự tăng dần', en: 'K-th smallest element or verify sorted order' },
        pattern: 'Iterative Inorder Traversal',
        complexity: 'O(h + k) / O(h)',
        why: { vi: 'Dừng ngay khi vừa pop đủ `k` node mà không cần duyệt hết cây.', en: 'Stops immediately after popping the k-th node.' },
      },
      {
        signal: { vi: 'Tìm Tổ tiên chung gần nhất (LCA) trong BST', en: 'Lowest Common Ancestor in a BST' },
        pattern: 'BST Split-Point Walk',
        complexity: 'O(h) / O(1)',
        why: { vi: 'Đi xuống trái/phải cho đến khi `p` và `q` nằm khác phía.', en: 'Walk iteratively until `p` and `q` split across `curr`.' },
      },
      {
        signal: { vi: 'Autocomplete, tìm tiền tố `startsWith`, khớp ký tự đại diện `.` hoặc Word Search II', en: 'Autocomplete, prefix match, wildcard `.`, or Word Search II' },
        pattern: 'Trie (dict children)',
        complexity: 'O(L) / O(ΣL)',
        why: { vi: 'Cắt tỉa nhánh không hợp lệ ngay ở ký tự sai đầu tiên.', en: 'Prunes dead prefixes at the very first mismatching character.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung kiểm tra BST hợp lệ bằng biên toàn cục (lo, hi)', en: 'Global Range Bound BST Validation' },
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
        { vi: 'Tại 5: biên (-∞, +∞) → -∞ < 5 < +∞ hợp lệ.', en: 'At 5: bounds (-∞, +∞) → valid.' },
        { vi: 'Nhánh trái 1: biên (-∞, 5) → hợp lệ.', en: 'Left child 1: bounds (-∞, 5) → valid.' },
        { vi: 'Nhánh phải 4: biên (5, +∞) → 4 không lớn hơn 5 → trả FALSE ngay!', en: 'Right child 4: bounds (5, +∞) → 4 <= 5 → returns FALSE immediately!' },
      ],
      output: 'False',
    },
    pitfalls: [
      { vi: 'Chỉ kiểm tra cục bộ `node.left.val < node.val < node.right.val` → bỏ lọt trường hợp một node sâu ở nhánh phải lại nhỏ hơn ông nội/gốc.', en: 'Checking only immediate children misses deep violations against an ancestor bound.' },
      { vi: 'Quên đánh dấu `node.is_end = True` trong Trie khiến `search("ca")` nhầm với `startsWith("ca")` (vẫn trả True dù `"ca"` chưa từng được insert).', en: 'Forgetting `is_end = True` causes prefixes to falsely pass exact `search()`.' },
      { vi: 'Hiểu nhầm BST luôn chạy O(log n) — nếu chèn mảng đã sắp xếp vào BST thường, cây lệch thành đường thẳng và mọi thao tác rớt về O(n).', en: 'Assuming BST operations are always O(log n); skewed BSTs degrade to O(n) unless self-balancing (AVL / Red-Black).' },
      { vi: 'Dùng `lo <= node.val <= hi` thay vì `<` nghiêm ngặt khi đề quy định BST không chứa giá trị trùng.', en: 'Using `<=` instead of strict `<` when the BST forbids duplicates.' },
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
    resourceIds: ['trie-guide', 'tih-tree', 'usfca-viz', 'visualgo'],
  },
  {
    week: 7,
    phase: 2,
    prerequisites: [5],
    readMinutes: 17,
    shortLabel: { vi: 'Heaps & Intervals', en: 'Heaps & Intervals' },
    mentalModel: {
      vi: 'Heap (Priority Queue) không giữ cả mảng được sắp xếp — nó chỉ đảm bảo một bất biến rẻ hơn rất nhiều: phần tử nhỏ nhất luôn đứng ở đỉnh `h[0]` trong O(1), thêm/lấy O(log n). Còn với mọi bài Intervals, 99% lời giải nằm ở khóa sort ĐẦU TIÊN: sort theo `start` để gộp khoảng chồng lấn, hoặc sort theo `end` để tham lam giữ tối đa khoảng không đè nhau.',
      en: 'A Heap never sorts the whole array — it enforces one much cheaper guarantee: the minimum always sits at `h[0]` in O(1), with O(log n) push/pop. For Intervals, the sorting key solves 99% of the problem: sort by `start` to merge overlaps, or sort by `end` to greedily maximize non-overlapping intervals.',
    },
    analogy: {
      vi: 'Min-Heap giống phòng cấp cứu bệnh viện: không cần xếp toàn bộ bệnh nhân thành hàng thẳng theo độ nặng, chỉ cần ca nguy cấp nhất luôn đứng ngay đầu cửa. Intervals giống xếp lịch sử dụng phòng họp trên cùng một trục thời gian.',
      en: 'A Min-Heap is an ER triage queue: you do not sort everyone, you only guarantee the most urgent patient is at the front. Intervals are scheduling conference rooms along a single timeline.',
    },
    diagramCaption: {
      vi: 'Trái: Cây Min-Heap trong Python luôn giữ giá trị nhỏ nhất tại h[0]; Phải: Sort theo start rồi gộp [1,3] + [2,6] thành [1,6].',
      en: 'Left: Python Min-Heap keeps smallest element at h[0]; Right: sorted intervals merge [1,3] + [2,6] → [1,6].',
    },
    whenToUse: [
      {
        signal: { vi: 'Top-K lớn nhất / nhỏ nhất hoặc K phần tử gần nhất', en: 'Top-K largest/smallest or K closest points' },
        pattern: 'Min-Heap of Size K',
        complexity: 'O(n log k) / O(k)',
        why: { vi: 'Luôn đẩy phần tử nhỏ nhất ra ngoài khi `len(h) > k`.', en: 'Evict the smallest element whenever heap size exceeds `k`.' },
      },
      {
        signal: { vi: 'Tìm trung vị (median) trên luồng dữ liệu liên tục', en: 'Find median from a continuous data stream' },
        pattern: 'Two Heaps (Max + Min)',
        complexity: 'O(log n) add / O(1) query',
        why: { vi: 'Nửa nhỏ dùng max-heap (đảo dấu), nửa lớn dùng min-heap.', en: 'Max-heap holds lower half (negated), min-heap holds upper half.' },
      },
      {
        signal: { vi: 'Gộp các khoảng bị chồng lấn / chèn thêm 1 khoảng mới', en: 'Merge overlapping intervals / insert interval' },
        pattern: 'Sort by Start + Merge',
        complexity: 'O(n log n) / O(n)',
        why: { vi: 'Hai khoảng kề nhau chồng khi `s <= prev_end`.', en: 'Adjacent sorted intervals overlap whenever `s <= prev_end`.' },
      },
      {
        signal: { vi: 'Chọn tối đa khoảng không đè nhau / đếm số phòng họp tối thiểu', en: 'Max non-overlapping intervals / min meeting rooms' },
        pattern: 'Sort by End / Min-Heap End Times',
        complexity: 'O(n log n) / O(1..n)',
        why: { vi: 'Khoảng kết thúc sớm nhất giải phóng trục thời gian sớm nhất.', en: 'Earliest end time frees the timeline for the most remaining intervals.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung Merge Intervals (Sort by Start)', en: 'Merge Intervals Template (Sort by Start)' },
      code: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    if not intervals:
        return []
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0][:]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)  # handle enclosing!
        else:
            merged.append([s, e])
    return merged`,
    },
    dryRun: {
      input: '[[1, 6], [2, 4], [8, 10]]',
      steps: [
        { vi: 'Sau khi sort theo start: [[1,6], [2,4], [8,10]]. Khởi tạo merged=[[1,6]].', en: 'Sorted by start: init merged=[[1,6]].' },
        { vi: 'Xét [2,4]: 2 <= 6 (lọt thỏm bên trong) → max(6, 4) = 6 (KHÔNG ghi đè thành 4!) → [[1,6]].', en: 'Check [2,4]: 2 <= 6 (enclosed!) → max(6, 4) = 6 (do NOT overwrite with 4!) → [[1,6]].' },
        { vi: 'Xét [8,10]: 8 > 6 (tách rời) → append [8,10].', en: 'Check [8,10]: 8 > 6 (disjoint) → append [8,10].' },
      ],
      output: '[[1, 6], [8, 10]]',
    },
    pitfalls: [
      { vi: 'Quên Python `heapq` CHỈ hỗ trợ Min-Heap — muốn Max-Heap phải đảo dấu số (`-val`) khi push VÀ đảo lại khi pop.', en: 'Forgetting Python `heapq` is min-heap only — negate numbers on push AND negate back on pop for a max-heap.' },
      { vi: 'Ghi đè `merged[-1][1] = e` thay vì `max(merged[-1][1], e)` → sai ngay khi gặp khoảng nhỏ nằm lọt trong khoảng lớn như `[1, 6]` và `[2, 4]`.', en: 'Writing `end = e` instead of `max(end, e)` breaks when one interval completely encloses the next.' },
      { vi: 'Push tuple `(priority, node)` vào `heapq`: khi `priority` bằng nhau, Python sẽ cố so sánh `node1 < node2` và ném `TypeError`. Luôn chèn bộ đếm tăng dần `(priority, tie_id, node)`!', en: 'Equal priorities in `(priority, obj)` force Python to compare `obj < obj` (TypeError). Always insert a unique counter `(priority, tie_id, obj)`.' },
      { vi: 'Gọi `heapq.heapify` trên một mảng mới mỗi vòng lặp (O(n)) thay vì chỉ `heappush/heappop` (O(log n)).', en: 'Calling `heapify` inside a loop instead of incremental `heappush`/`heappop`.' },
    ],
    deepDiveSections: [
      {
        id: 'w7-heap-internals',
        title: {
          vi: 'Bản chất Binary Heap mảng phẳng & `heapq` trong Python',
          en: 'Binary Heap Internals & Python `heapq`',
        },
        explanation: {
          vi: 'Binary Heap thực chất là một **cây nhị phân hoàn chỉnh** (complete binary tree) được nén cực khít vào một `list` Python thường — không cần con trỏ `left/right` tốn RAM! Với node tại chỉ số `i`, con trái ở `2*i + 1`, con phải ở `2*i + 2`, và cha ở `(i - 1) // 2`. Quan trọng hơn: gọi `heapq.heapify(arr)` chạy tuyến tính **O(n)** (không phải O(n log n)!) vì đa số node nằm ở các tầng gần lá nên quãng đường `sift_down` rất ngắn (tổng hội tụ chuỗi `Σ h/2^h = O(n)`).',
          en: 'A binary heap is a **complete binary tree** packed tightly into a plain Python `list` with zero pointer overhead: for index `i`, children sit at `2*i + 1` and `2*i + 2`, and parent sits at `(i - 1) // 2`. Crucially, `heapq.heapify(arr)` runs in **O(n)** time (not O(n log n)!) because most nodes sit near the leaves where `sift_down` moves only 0–2 levels.',
        },
        bullets: [
          {
            vi: 'So sánh nhanh: push lẻ tẻ `n` phần tử từ rỗng tốn O(n log n), còn có sẵn mảng rồi gọi `heapq.heapify(arr)` tại chỗ chỉ tốn O(n).',
            en: 'Building a heap via `n` repeated `heappush` calls costs O(n log n); calling `heapq.heapify(arr)` in place costs strictly O(n).',
          },
          {
            vi: 'Python `heapq` CHỈ là Min-Heap. Mẹo Max-Heap chuẩn: lưu `-x` khi push và dùng `-heapq.heappop(h)` khi lấy ra.',
            en: 'Python `heapq` only implements a min-heap. For a max-heap, push `-x` and negate again when popping or peeking `-h[0]`.',
          },
          {
            vi: 'Mẹo tie-breaker cho tuple: khi đẩy object không so sánh được (như `ListNode` trong Merge K Sorted Lists), luôn đẩy `(node.val, idx, node)` để tránh `TypeError`.',
            en: 'Tuple tie-breaker: when pushing uncomparable objects (like `ListNode` in Merge K Lists), push `(node.val, idx, node)` so Python never compares two `ListNode` instances.',
          },
          {
            vi: 'Dùng `heapq.heappushpop(h, x)` khi cần vừa đẩy vừa lấy trong cùng một bước: nhanh hơn gọi `heappush` rồi `heappop` riêng lẻ vì chỉ cân bằng lại cây 1 lần.',
            en: 'Prefer `heapq.heappushpop(h, x)` over separate push + pop when replacing elements in a fixed-size Top-K heap — it restores the heap invariant in a single pass.',
          },
        ],
        keyInsight: {
          vi: '`heapq.heapify(nums)` là O(n), còn peek nhỏ nhất `nums[0]` là O(1). Nhưng Heap KHÔNG hỗ trợ tìm kiếm giá trị bất kỳ hay xóa phần tử ở giữa nhanh (O(n)).',
          en: '`heapify` is O(n) and peek `h[0]` is O(1), but a heap offers no fast arbitrary search or middle deletion (both O(n)).',
        },
        complexityTable: [
          {
            operation: 'heapq.heapify(arr)',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Chạy tại chỗ (in-place) bằng bottom-up sift-down; nhanh hơn sort O(n log n).',
              en: 'In-place bottom-up sift-down; asymptotically faster than sorting.',
            },
          },
          {
            operation: 'heappush / heappop',
            average: 'O(log n)',
            worst: 'O(log n)',
            note: {
              vi: 'Sift-up (push) hoặc sift-down (pop) dọc theo chiều cao cây log n.',
              en: 'Sifts along a single root-to-leaf path of length log n.',
            },
          },
          {
            operation: 'Peek min `h[0]`',
            average: 'O(1)',
            worst: 'O(1)',
            note: {
              vi: 'Luôn kiểm tra `if h:` trước khi truy cập `h[0]`.',
              en: 'Always verify `h` is non-empty before indexing `h[0]`.',
            },
          },
          {
            operation: 'Search / arbitrary delete',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Cần lazy deletion (đánh dấu bằng set/dict) nếu muốn xóa logic nhanh.',
              en: 'Use lazy deletion (track deleted IDs in a set/counter) when needed.',
            },
          },
        ],
      },
      {
        id: 'w7-topk-twoheaps',
        title: {
          vi: 'Mẫu Top-K Streaming & Two-Heaps (Tìm Trung vị động)',
          en: 'Top-K Streaming & Two-Heaps (Streaming Median)',
        },
        explanation: {
          vi: 'Rất nhiều bạn nhầm dùng Max-Heap để tìm Top-K **lớn nhất**. Tư duy ngược mới tối ưu: muốn giữ lại K số **lớn nhất**, bạn dùng **Min-Heap kích thước K**! Đỉnh `h[0]` chính là "người gác cổng yếu nhất" trong nhóm Top-K: hễ có số mới lớn hơn, đuổi kẻ yếu nhất ra (`heappop`). Cách này chỉ tốn `O(n log k)` time và `O(k)` RAM thay vì `O(n log n)`. Còn bài Find Median from Data Stream dùng **2 Heap đối xứng** chia đôi luồng số thành nửa trái (Max-Heap) và nửa phải (Min-Heap).',
          en: 'To track the K **largest** items, counterintuitively use a **min-heap of size K**: `h[0]` acts as the weakest gatekeeper, evicted whenever a larger number arrives (`O(n log k)` time, `O(k)` space). For a streaming median, pair two balanced heaps facing each other: a max-heap for the lower half and a min-heap for the upper half.',
        },
        bullets: [
          {
            vi: 'Top-K lớn nhất → **Min-Heap** size K; đáp án `k-th largest` nằm ngay ở `h[0]`. Ngược lại, Top-K nhỏ nhất → **Max-Heap** (đảo dấu) size K.',
            en: 'K largest → **min-heap** of size K (the K-th largest sits at `h[0]`). K smallest → negated **max-heap** of size K.',
          },
          {
            vi: 'Two-Heaps invariant: (1) mọi phần tử ở `small` (max-heap) `<=` mọi phần tử ở `large` (min-heap); (2) `len(small)` luôn bằng `len(large)` hoặc lớn hơn đúng `1`.',
            en: 'Two-Heaps invariants: (1) every value in `small` (max-heap) `<=` every value in `large` (min-heap); (2) `len(small)` equals `len(large)` or `len(large) + 1`.',
          },
          {
            vi: 'Bí quyết thêm số cực gọn không sợ sai nhánh: luôn push vào `small`, đẩy đỉnh lớn nhất của `small` sang `large`, và nếu `len(large) > len(small)` thì đẩy ngược 1 phần tử về `small`.',
            en: 'Bug-free insertion order: push into `small`, move top of `small` to `large`, then rebalance back to `small` if `len(large) > len(small)`.',
          },
        ],
        keyInsight: {
          vi: 'Với Two-Heaps, trung vị luôn được đọc trong đúng O(1) từ `-small[0]` (nếu tổng số lẻ) hoặc `(-small[0] + large[0]) / 2` (nếu chẵn).',
          en: 'With Two-Heaps, reading the median is always O(1): `-small[0]` when odd, or `(-small[0] + large[0]) / 2` when even.',
        },
        codeExample: {
          title: {
            vi: 'K-th Largest (Size-K Min-Heap) & MedianFinder (Two Heaps)',
            en: 'K-th Largest & Two-Heap Streaming Median',
          },
          code: `import heapq

def find_kth_largest(nums: list[int], k: int) -> int:
    heap: list[int] = []
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heappushpop(heap, x)
    return heap[0]

class MedianFinder:
    def __init__(self) -> None:
        self.small: list[int] = []  # max-heap (negated values)
        self.large: list[int] = []  # min-heap (normal values)

    def add_num(self, num: int) -> None:
        heapq.heappush(self.small, -num)
        heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small):
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def find_median(self) -> float:
        if len(self.small) > len(self.large):
            return float(-self.small[0])
        return (-self.small[0] + self.large[0]) / 2.0`,
          complexity: 'Kth: O(n log k) / O(k) · MedianFinder: O(log n) add, O(1) median',
        },
      },
      {
        id: 'w7-interval-merging',
        title: {
          vi: 'Gộp khoảng (Sort by Start) & chứng minh điều kiện chồng lấn',
          en: 'Interval Merging (Sort by Start) & Overlap Proof',
        },
        explanation: {
          vi: 'Nếu không sắp xếp, hai khoảng chồng nhau có thể đứng cách xa nhau ở đầu và cuối mảng. Sau khi sắp xếp theo điểm bắt đầu `start` tăng dần, mọi khoảng chồng lên nhau chắc chắn đứng cạnh nhau — biến bài toán O(n²) thành một lượt quét duy nhất O(n) sau bước sort O(n log n).',
          en: 'Unsorted intervals can overlap from opposite ends of the array. Sorting by `start` forces every overlapping cluster to become contiguous, turning an O(n²) comparison problem into a single O(n) linear merge pass after O(n log n) sorting.',
        },
        bullets: [
          {
            vi: 'Vì `prev_start <= s` đã được đảm bảo bởi bước sort, khoảng `[s, e]` chồng lấn `[prev_start, prev_end]` KHI VÀ CHỈ KHI `s <= prev_end`.',
            en: 'Because sorting guarantees `prev_start <= s`, `[s, e]` overlaps `[prev_start, prev_end]` if and only if `s <= prev_end`.',
          },
          {
            vi: 'Kiểm tra dấu `<=` hay `<` với đề bài: với đoạn đóng `[1,4]` và `[4,5]` chạm đầu mút, LeetCode Merge Intervals coi là chồng lấn (`<=`). Hãy hỏi lại interviewer nếu đề không nêu rõ!',
            en: 'Confirm boundary semantics: touching endpoints like `[1,4]` and `[4,5]` count as overlapping under `<=`. Clarify closed vs half-open intervals in interviews.',
          },
          {
            vi: 'Bẫy enclosing edge case: khi `[1,10]` gộp với `[2,5]`, kết quả phải là `[1, max(10, 5)] = [1,10]`. Tuyệt đối không gán trực tiếp `end = e`.',
            en: 'Enclosing edge case: merging `[1,10]` with `[2,5]` must yield `[1, max(10, 5)] = [1,10]`, never blindly overwriting `end = e`.',
          },
        ],
        keyInsight: {
          vi: 'Với bài Insert Interval (mảng đã sort & rời nhau sẵn), không cần gọi `sort()` lại — chỉ cần 3 vòng `while` (trước → gộp giao → sau) để đạt O(n) thuần.',
          en: 'For Insert Interval (already sorted & disjoint), skip sorting entirely: run 3 clean phases (strictly before → merge overlaps → strictly after) in O(n).',
        },
        codeExample: {
          title: {
            vi: 'Insert Interval (3 pha tuyến tính O(n))',
            en: 'Insert Interval (Linear 3-Phase O(n))',
          },
          code: `def insert_interval(
    intervals: list[list[int]], new_interval: list[int]
) -> list[list[int]]:
    res: list[list[int]] = []
    ns, ne = new_interval
    i, n = 0, len(intervals)

    # 1. Strictly before new_interval
    while i < n and intervals[i][1] < ns:
        res.append(intervals[i])
        i += 1

    # 2. Overlapping cluster: expand [ns, ne]
    while i < n and intervals[i][0] <= ne:
        ns = min(ns, intervals[i][0])
        ne = max(ne, intervals[i][1])
        i += 1
    res.append([ns, ne])

    # 3. Strictly after
    while i < n:
        res.append(intervals[i])
        i += 1

    return res`,
          complexity: 'Time: O(n) · Space: O(n)',
        },
      },
      {
        id: 'w7-greedy-scheduling',
        title: {
          vi: 'Lập lịch Tham lam (Sort by End) & Meeting Rooms với Min-Heap',
          en: 'Greedy Scheduling (Sort by End) & Min-Heap Meeting Rooms',
        },
        explanation: {
          vi: 'Đổi sang bài "giữ được tối đa bao nhiêu cuộc họp không trùng nhau" (hoặc Non-overlapping Intervals — xóa ít nhất): **sort theo `start` sẽ SAI** (một cuộc họp bắt đầu sớm nhưng kéo dài cả ngày `[0, 100]` sẽ nuốt mất 10 cuộc họp ngắn bên trong!). Thay vào đó, **sort theo thời điểm kết thúc `end`** luôn cho nghiệm tối ưu vì cuộc họp kết thúc sớm nhất luôn chừa lại phần trục thời gian còn trống dài nhất cho các cuộc họp tiếp theo. Còn khi phải xếp TẤT CẢ cuộc họp và hỏi "cần ít nhất bao nhiêu phòng" (Meeting Rooms II), ta sort theo `start` và dùng **Min-Heap lưu thời điểm kết thúc** của các phòng đang bận.',
          en: 'For maximizing non-overlapping intervals (equivalently minimizing removals), **sorting by `start` fails**: one long interval `[0, 100]` blocks ten short meetings inside it. **Sorting by `end`** is provably optimal because finishing earliest always leaves the largest remaining timeline. When every meeting must happen and you ask for the **minimum rooms** (Meeting Rooms II), sort by `start` and track active rooms with a **min-heap of end times**.',
        },
        bullets: [
          {
            vi: 'Non-overlapping Intervals: sort theo `end` (`x[1]`), đếm số khoảng xung đột bị loại bỏ mỗi khi `s < prev_end`. (Lưu ý `<` nghiêm ngặt vì cuộc họp `[1,2]` và `[2,3]` nối tiếp nhau dùng chung 1 phòng được!)',
            en: 'Non-overlapping Intervals: sort by `end`, increment removals whenever `s < prev_end`. Use strict `<` because back-to-back meetings `[1,2]` and `[2,3]` do not conflict.',
          },
          {
            vi: 'Meeting Rooms II (Min-Heap): sort theo `start`, đẩy `end` vào min-heap. Khi họp mới bắt đầu ở `s`, nếu phòng trả sớm nhất `rooms[0] <= s`, ta tái sử dụng phòng đó (`heappop`), rồi đẩy `e` mới vào. Kích thước lớn nhất (hoặc cuối cùng) của heap chính là số phòng tối thiểu.',
            en: 'Meeting Rooms II (min-heap): sort by `start`. Before allocating a room for `(s, e)`, if the earliest-ending room `rooms[0] <= s`, pop it to reuse; then push `e`. Final `len(rooms)` equals the minimum rooms needed.',
          },
          {
            vi: 'Biến thể Sweep-Line 2 mảng: tách `starts = sorted(...)` và `ends = sorted(...)`, quét 2 con trỏ cộng `+1` khi gặp `start`, `-1` khi `end <= start` (không cần Heap, vẫn O(n log n)).',
            en: 'Sweep-line alternative: sort `starts` and `ends` separately and advance two pointers to track concurrent meetings in O(n log n) without a heap.',
          },
        ],
        keyInsight: {
          vi: 'Quy tắc vàng Intervals: **Merge** → sort `start`. **Keep Max / Remove Min** → sort `end`. **Count Concurrent Rooms** → sort `start` + Min-Heap of `end` times.',
          en: 'Golden rule for Intervals: **Merge** → sort `start`. **Max non-overlapping / Min removals** → sort `end`. **Concurrent rooms** → sort `start` + min-heap of `end` times.',
        },
        codeExample: {
          title: {
            vi: 'Non-overlapping Intervals (Greedy) & Meeting Rooms II (Min-Heap)',
            en: 'Non-overlapping Intervals & Meeting Rooms II',
          },
          code: `import heapq

def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    intervals.sort(key=lambda x: x[1])   # earliest finish time first
    removed = 0
    prev_end = float('-inf')
    for s, e in intervals:
        if s < prev_end:
            removed += 1                 # drop overlapping later-ending interval
        else:
            prev_end = e
    return removed

def min_meeting_rooms(intervals: list[list[int]]) -> int:
    if not intervals:
        return 0
    intervals.sort(key=lambda x: x[0])   # start order
    end_heap: list[int] = []             # earliest freeing room at [0]
    for s, e in intervals:
        if end_heap and end_heap[0] <= s:
            heapq.heappop(end_heap)      # reuse finished room
        heapq.heappush(end_heap, e)
    return len(end_heap)`,
          complexity: 'Time: O(n log n) · Space: O(1) greedy / O(n) heap',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w7-q1',
        quote: {
          vi: 'Trong Python `heapq`, `heap[k] <= heap[2*k+1]` và `heap[k] <= heap[2*k+2]` luôn đúng với mọi `k`, nên phần tử nhỏ nhất luôn nằm sẵn tại `heap[0]`.',
          en: 'Python `heapq` maintains the array invariant `heap[k] <= heap[2*k+1]` and `heap[k] <= heap[2*k+2]` for all `k`, guaranteeing the smallest element is always at `heap[0]`.',
        },
        takeaway: {
          vi: 'Nhớ rằng `heapq` chỉ là Min-Heap; muốn Max-Heap phải đảo dấu số và thêm `tie_id` khi lưu tuple chứa object.',
          en: 'Remember `heapq` is min-heap only — negate numbers for max-heaps and include a tie-breaker index in object tuples.',
        },
        sourceName: 'Python Official Docs',
        articleTitle: 'heapq — Heap queue algorithm',
        url: 'https://docs.python.org/3/library/heapq.html',
        resourceId: 'py-heapq',
      },
      {
        id: 'w7-q2',
        quote: {
          vi: 'Bước đầu tiên của gần như mọi bài Intervals là sắp xếp các khoảng theo thời điểm bắt đầu (để gộp) hoặc kết thúc (để lập lịch tham lam), sau đó kiểm tra kỹ trường hợp hai khoảng chạm đầu mút.',
          en: 'Nearly every interval problem starts by sorting by start time (for merging) or end time (for greedy scheduling), followed by checking whether touching endpoints count as overlapping.',
        },
        takeaway: {
          vi: 'Trong buổi phỏng vấn, luôn hỏi thẳng interviewer: "`[1, 3]` và `[3, 5]` có được coi là chồng lấn không?"',
          en: 'Always ask explicitly: "Do `[1, 3]` and `[3, 5]` count as overlapping?"',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Interval Merging & Sweep-Line Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/interval/',
        resourceId: 'interval-patterns',
      },
      {
        id: 'w7-q3',
        quote: {
          vi: 'Hàm `sort()` của Python dùng thuật toán Timsort ổn định (stable): khi so sánh theo `key`, thứ tự tương đối của các phần tử bằng nhau vẫn được bảo toàn nguyên vẹn.',
          en: 'Python sorting uses Timsort, which is guaranteed stable: items with equal sort keys keep their original relative order.',
        },
        takeaway: {
          vi: 'Tận dụng `key=lambda x: (x[0], x[1])` khi cần sắp xếp nhiều tiêu chí (ví dụ sweep-line sự kiện kết thúc trước sự kiện bắt đầu tại cùng thời điểm).',
          en: 'Use tuple keys like `key=lambda x: (x[0], x[1])` whenever secondary ordering matters on ties (such as sweep-line events).',
        },
        sourceName: 'Python Official Docs',
        articleTitle: 'Sorting HOW TO',
        url: 'https://docs.python.org/3/howto/sorting.html',
        resourceId: 'py-sorting-howto',
      },
    ],
    miniQuiz: [
      {
        id: 'w7-quiz-1',
        question: {
          vi: 'Tại sao để tìm K phần tử LỚN NHẤT trong một mảng `n` số, ta lại dùng MIN-Heap kích thước K thay vì MAX-Heap kích thước K?',
          en: 'To find the K LARGEST elements in an array of `n` numbers, why use a MIN-heap of size K instead of a MAX-heap of size K?',
        },
        answer: {
          vi: 'Vì ta muốn giữ lại K số mạnh nhất và loại bỏ các số yếu hơn. Min-Heap đặt kẻ **yếu nhất trong top K** ngay ở đỉnh `h[0]`: khi gặp số mới `x > h[0]`, ta đá kẻ yếu nhất ra trong O(log k). Nếu dùng Max-Heap, ta không thể biết và loại bỏ nhanh phần tử nhỏ nhất trong nhóm.',
          en: 'You need quick eviction of the *weakest* candidate currently in the top K. A min-heap exposes that threshold at `h[0]` so any larger element can replace it in O(log k). A max-heap hides the smallest member at the bottom.',
        },
      },
      {
        id: 'w7-quiz-2',
        question: {
          vi: 'Cho một phản ví dụ cụ thể chứng minh chiến lược "sort theo `start`" bị SAI trong bài chọn tối đa các cuộc họp không trùng nhau.',
          en: 'Give a counterexample showing why sorting by `start` fails for maximizing non-overlapping intervals.',
        },
        answer: {
          vi: 'Xét `[[1, 10], [2, 3], [4, 5]]`. Sort theo `start` sẽ chọn `[1, 10]` đầu tiên và làm hỏng cả `[2, 3]` lẫn `[4, 5]` (chỉ được 1 cuộc). Sort theo `end` chọn `[2, 3]` và `[4, 5]` (tối ưu = 2 cuộc).',
          en: 'Take `[[1, 10], [2, 3], [4, 5]]`. Sorting by `start` picks `[1, 10]` and blocks both `[2, 3]` and `[4, 5]` (count = 1). Sorting by `end` picks `[2, 3]` and `[4, 5]` (optimal count = 2).',
        },
      },
      {
        id: 'w7-quiz-3',
        question: {
          vi: 'Trong Python, tại sao `heapq.heappush(h, (node.val, node))` có thể văng `TypeError` khi gộp K Linked List?',
          en: 'In Python, why can `heapq.heappush(h, (node.val, node))` crash with `TypeError` during Merge K Sorted Lists?',
        },
        answer: {
          vi: 'Khi hai node có cùng `node.val`, Python so sánh phần tử thứ hai của tuple là `node1 < node2`. Class `ListNode` mặc định không định nghĩa toán tử `__lt__` nên Python báo `TypeError: "<" not supported between instances of ListNode`. Cách sửa: thêm bộ đếm tăng dần `(node.val, idx, node)`.',
          en: 'On tied `node.val`, Python breaks tuple ties by comparing `node1 < node2`. `ListNode` does not implement `__lt__`, throwing `TypeError`. Fix it by inserting a unique counter: `(node.val, idx, node)`.',
        },
      },
    ],
    resourceIds: ['interval-patterns', 'py-heapq', 'py-sorting-howto', 'visualgo', 'realpython-dsa'],
  },
  {
    week: 8,
    phase: 3,
    prerequisites: [5],
    readMinutes: 17,
    shortLabel: { vi: 'Backtracking & Greedy', en: 'Backtracking & Greedy' },
    mentalModel: {
      vi: 'Backtracking là DFS duyệt cây quyết định có quay lui theo nhịp bất biến 3 bước: **Chọn (`append`) → Khám phá (`dfs`) → Hoàn tác (`pop`)**. Nếu một nhánh không thể sinh ra nghiệm hợp lệ, ta cắt tỉa (prune) ngay lập tức. Greedy là trường hợp cực kỳ may mắn khi ta **chứng minh được** một lựa chọn cục bộ tốt nhất hiện tại không bao giờ làm mất đi nghiệm tối ưu toàn cục — nên không cần quay lui nữa!',
      en: 'Backtracking is DFS over an implicit decision tree using the invariant **Choose → Explore → Unchoose**, pruning dead branches early. Greedy is the fortunate special case where a single locally best choice **provably** preserves the global optimum, eliminating backtracking completely.',
    },
    analogy: {
      vi: 'Backtracking giống đi trong mê cung cầm cuộn chỉ: rẽ thử một ngã, nếu cụt thì cuộn chỉ quay lại đúng ngã tư trước rồi thử ngã khác. Greedy giống leo núi trong sương mù: bạn luôn chọn bước lên dốc cao nhất ngay trước mặt và cam kết không quay đầu.',
      en: 'Backtracking is exploring a maze with a spool of string and rewinding at every dead end. Greedy is committing to the locally steepest step without ever looking back.',
    },
    diagramCaption: {
      vi: 'Mỗi tầng là 1 quyết định (Chọn / Bỏ qua hoặc chọn phần tử tiếp theo); nhánh vi phạm bị cắt tỉa (Prune), và `pop()` trả lại trạng thái chung sau mỗi lần quay lui.',
      en: 'Each depth makes one decision; invalid branches prune early, and `pop()` restores shared mutable state on return.',
    },
    whenToUse: [
      {
        signal: { vi: 'Liệt kê TẤT CẢ tập con, tổ hợp, hoán vị hoặc phân hoạch (`n <= 20`)', en: 'Enumerate ALL subsets, combinations, permutations, or partitions (`n <= 20`)' },
        pattern: 'Choose-Explore-Unchoose',
        complexity: 'O(2^n) or O(n!)',
        why: { vi: 'Cần thử đủ không gian lựa chọn và copy path khi lưu kết quả.', en: 'Explores the full decision tree with rollback via `path.pop()`.' },
      },
      {
        signal: { vi: 'Input có phần tử trùng nhưng output không được chứa tổ hợp trùng', en: 'Duplicate elements in input, unique combinations in output' },
        pattern: 'Sort + Same-Level Skip',
        complexity: 'O(2^n · n)',
        why: { vi: 'Sort trước rồi bỏ qua `if i > start and nums[i] == nums[i-1]: continue`.', en: 'Skip duplicate siblings at the same recursion depth after sorting.' },
      },
      {
        signal: { vi: 'Tổng mảng con lớn nhất trong một lượt quét', en: 'Maximum subarray sum in one pass' },
        pattern: "Kadane's Greedy",
        complexity: 'O(n) / O(1)',
        why: { vi: 'Tổng tiền tố âm chỉ kéo lùi phần tử tiếp theo → cắt bỏ và bắt đầu lại.', en: 'A negative prefix strictly hurts any future extension.' },
      },
      {
        signal: { vi: 'Có thể nhảy tới cuối mảng / chọn điểm xuất phát vòng tròn Gas Station', en: 'Reach end of array / circular Gas Station' },
        pattern: 'Greedy Reachability',
        complexity: 'O(n) / O(1)',
        why: { vi: 'Chỉ cần duy trì biên xa nhất có thể chạm tới.', en: 'Track the single farthest reachable index in one scan.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung Backtracking Choose-Explore-Unchoose (Subsets)', en: 'Choose-Explore-Unchoose Template (Subsets)' },
      code: `def subsets(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int) -> None:
        res.append(path.copy())          # MUST copy!
        for i in range(start, len(nums)):
            path.append(nums[i])         # 1. Choose
            backtrack(i + 1)             # 2. Explore
            path.pop()                   # 3. Unchoose

    backtrack(0)
    return res`,
    },
    dryRun: {
      input: 'nums = [1, 2]',
      steps: [
        { vi: 'start=0: lưu []. Chọn 1 → path=[1].', en: 'start=0: save []. Choose 1 → path=[1].' },
        { vi: 'start=1: lưu [1]. Chọn 2 → path=[1, 2].', en: 'start=1: save [1]. Choose 2 → path=[1, 2].' },
        { vi: 'start=2: lưu [1, 2]. Quay lui: pop 2 → pop 1.', en: 'start=2: save [1, 2]. Backtrack: pop 2 → pop 1.' },
        { vi: 'Quay lại start=0, i=1: chọn 2 → lưu [2] → pop 2.', en: 'Back at start=0, i=1: choose 2 → save [2] → pop 2.' },
      ],
      output: '[[], [1], [1, 2], [2]]',
    },
    pitfalls: [
      { vi: 'Viết `res.append(path)` thay vì `res.append(path.copy())`: mọi phần tử trong `res` cùng trỏ về một list bị `pop()` sạch, kết quả cuối cùng toàn `[[], [], [], []]`!', en: 'Appending `path` instead of `path.copy()` leaves every result pointing to the same emptied list.' },
      { vi: 'Nhầm `if i > 0` thay vì `if i > start` khi lọc trùng ở Subsets II / Combination Sum II → vô tình chặn luôn việc dùng hai số giống nhau ở hai tầng khác nhau (như `[1, 1]`).', en: 'Writing `i > 0` instead of `i > start` mistakenly blocks reusing a duplicate at a deeper level (like `[1, 1]`).' },
      { vi: 'Áp dụng Greedy theo cảm tính mà chưa kiểm tra phản ví dụ — ví dụ Coin Change với mệnh giá `[1, 3, 4]` và `amount = 6` (Greedy chọn `4+1+1 = 3` xu, tối ưu thực là `3+3 = 2` xu → phải dùng DP!).', en: 'Assuming Greedy works without checking a counterexample (e.g., Coin Change `[1, 3, 4]` for `6`: Greedy takes `4+1+1`, DP finds `3+3`).' },
      { vi: 'Quên điều kiện cắt tỉa khi `remain < 0` hoặc `curr_sum > target` khiến chương trình TLE trên test lớn.', en: 'Forgetting early pruning when `remain < 0` blows up the search tree and causes TLE.' },
    ],
    deepDiveSections: [
      {
        id: 'w8-backtracking-anatomy',
        title: {
          vi: 'Giải phẫu Backtracking: Cây quyết định & vì sao bắt buộc `path.copy()`',
          en: 'Anatomy of Backtracking: Decision Trees & Mandatory `path.copy()`',
        },
        explanation: {
          vi: 'Backtracking không có gì bí ẩn: hãy vẽ ra giấy **cây quyết định**, mỗi nút là một trạng thái `path` đang xây dựng dở, mỗi cạnh là một lựa chọn mới. Thay vì cấp phát một list mới mỗi lần gọi hàm (tốn RAM và chậm), ta dùng **chung một mảng `path` duy nhất**, đi xuống thì `append`, đi lên thì `pop`. Đó chính là lý do tại thời điểm lưu đáp án ta BẮT BUỘC phải chụp bản sao `path.copy()` (hoặc `path[:]`).',
          en: 'Backtracking is simply DFS over a conceptual **decision tree**: each node is a partial `path`, and each edge is one choice. Instead of allocating fresh lists at every recursive call, you mutate ONE shared `path` — `append` going down, `pop` coming back up. That exact sharing is why snapshotting `path.copy()` (or `path[:]`) when saving a solution is mandatory.',
        },
        bullets: [
          {
            vi: 'Phân biệt nhanh 3 dạng kinh điển: **Subsets** (`res.append` ở mọi node, truyền `i + 1`), **Combination Sum** (chỉ `res.append` khi `remain == 0`, truyền `i` nếu được lặp phần tử hoặc `i + 1` nếu không), **Permutations** (chọn từ `0..n-1`, theo dõi mảng `used[i]`).',
            en: 'Three classic shapes: **Subsets** (record at every node, pass `i + 1`), **Combination Sum** (record when `remain == 0`, pass `i` if reuse allowed else `i + 1`), **Permutations** (loop `0..n-1` with a `used` boolean array).',
          },
          {
            vi: 'Cách ước lượng độ phức tạp Backtracking để trả lời phỏng vấn: `(số lá / số node trong cây) × (chi phí sao chép mỗi đáp án)`. Ví dụ Subsets có `2^n` tập con, copy trung bình dài `n/2` → **O(n · 2^n)**; Permutations có `n!` hoán vị, copy dài `n` → **O(n · n!)**.',
            en: 'How to quote Backtracking complexity accurately: `(total solutions / tree nodes) × (cost to copy each solution)`. Subsets → **O(n · 2^n)**; Permutations → **O(n · n!)**.',
          },
          {
            vi: 'Dấu hiệu nhận biết ngay: đề có câu "Return all possible..." / "Generate all valid..." VÀ giới hạn `n <= 20` (mũ) hoặc `n <= 10` (giai thừa).',
            en: 'Instant trigger: prompts asking to "Return all possible..." with tiny constraints like `n <= 20` (exponential) or `n <= 10` (factorial).',
          },
        ],
        keyInsight: {
          vi: 'Chi phí `path.copy()` không miễn phí! Nói `O(n · 2^n)` cho Subsets và `O(n · n!)` cho Permutations (thay vì quên thừa số `n`) luôn tạo ấn tượng cực mạnh về độ chính xác.',
          en: '`path.copy()` is not free — quoting `O(n · 2^n)` for Subsets and `O(n · n!)` for Permutations shows real asymptotic precision.',
        },
        codeExample: {
          title: {
            vi: 'Combination Sum (cho phép lặp phần tử) & Early Pruning',
            en: 'Combination Sum (Reuse Allowed) with Early Pruning',
          },
          code: `def combination_sum(candidates: list[int], target: int) -> list[list[int]]:
    candidates.sort()                    # enables break pruning!
    res: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int, remain: int) -> None:
        if remain == 0:
            res.append(path.copy())
            return
        for i in range(start, len(candidates)):
            val = candidates[i]
            if val > remain:
                break                    # sorted: all later values also exceed remain
            path.append(val)
            backtrack(i, remain - val)   # pass i (not i+1) to allow reuse
            path.pop()

    backtrack(0, target)
    return res`,
          complexity: 'Time: O(N^(T/M + 1)) worst · Space: O(T/M) recursion depth',
        },
      },
      {
        id: 'w8-pruning-dedupe',
        title: {
          vi: 'Cắt tỉa nhánh (Pruning) & Khử trùng lặp (Subsets II / Permutations)',
          en: 'Pruning & Duplicate Elimination (Subsets II / Permutations)',
        },
        explanation: {
          vi: 'Khi mảng đầu vào chứa phần tử trùng nhau (như `[1, 2, 2]`), cây quyết định sẽ tạo ra hai nhánh y hệt nhau nếu không cẩn thận. Bí quyết "cực sạch" luôn gồm đúng 2 bước: **(1) `nums.sort()` trước khi đệ quy** để các số giống nhau đứng sát cạnh nhau, và **(2) chỉ bỏ qua phần tử trùng ở CÙNG MỘT TẦNG đệ quy** bằng câu lệnh thần thánh `if i > start and nums[i] == nums[i - 1]: continue`.',
          en: 'Duplicate inputs (like `[1, 2, 2]`) spawn identical subtrees unless you prune them systematically. The textbook fix takes two steps: **(1) sort `nums` first** so duplicates sit adjacent, and **(2) skip duplicate siblings ONLY at the same tree level** via `if i > start and nums[i] == nums[i - 1]: continue`.',
        },
        bullets: [
          {
            vi: 'Vì sao phải là `i > start` chứ không phải `i > 0`? Khi `i == start`, bạn đang chọn con số `2` ĐẦU TIÊN ở tầng sâu hơn → `[1, 2, 2]` (được phép!). Khi `i > start` và `nums[i] == nums[i-1]`, bạn đang thử lại con số `2` thứ hai ở CÙNG tầng → trùng hệt nhánh trước đó vừa khám phá!',
            en: 'Why `i > start` and not `i > 0`? At `i == start`, you are extending vertically into a deeper level (`[1, 2, 2]` — valid!). At `i > start` with `nums[i] == nums[i-1]`, you are picking the same value horizontally as a sibling — guaranteed duplicate subtree!',
          },
          {
            vi: 'Với **Permutations** (không trùng), ta không truyền `start` vì mọi phần tử đều có thể đứng trước; thay vào đó dùng mảng boolean `used = [False] * len(nums)`.',
            en: 'For **Permutations**, order matters so you loop from `0` every time and guard chosen indices with `used = [False] * len(nums)`.',
          },
          {
            vi: 'Với **Permutations II** (có trùng), điều kiện bỏ qua là `if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]: continue` — ép buộc các phần tử giống nhau chỉ được dùng theo đúng thứ tự từ trái sang phải.',
            en: 'For **Permutations II** (duplicates allowed), skip with `if i > 0 and nums[i] == nums[i-1] and not used[i-1]: continue` to enforce one canonical order among equal elements.',
          },
        ],
        keyInsight: {
          vi: 'Loại trùng bằng `set(tuple(...))` vẫn chạy qua hết mọi nhánh thừa và tốn thêm bộ nhớ; loại trùng bằng `sort + i > start` cắt tỉa ngay từ gốc nhánh và giảm thời gian thực tế cực mạnh.',
          en: 'Deduplicating afterward with a `set` still wastes time exploring duplicate subtrees; `sort + i > start` prunes them before recursing.',
        },
        codeExample: {
          title: {
            vi: 'Subsets II (Duplicate Skip) & Permutations (used array)',
            en: 'Subsets II & Permutations Templates',
          },
          code: `def subsets_with_dup(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int) -> None:
        res.append(path.copy())
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue                 # skip duplicate sibling on same level
            path.append(nums[i])
            backtrack(i + 1)
            path.pop()

    backtrack(0)
    return res

def permute(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(nums)

    def backtrack() -> None:
        if len(path) == len(nums):
            res.append(path.copy())
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            backtrack()
            path.pop()
            used[i] = False

    backtrack()
    return res`,
          complexity: 'Subsets II: O(n · 2^n) · Permute: O(n · n!)',
        },
      },
      {
        id: 'w8-greedy-exchange',
        title: {
          vi: 'Trực giác Greedy & Lập luận đổi chỗ (Exchange Argument)',
          en: 'Greedy Intuition & The Exchange Argument',
        },
        explanation: {
          vi: 'Một thuật toán Greedy chỉ đáng tin khi bạn tự chứng minh được nó đúng — kỹ thuật trực quan nhất là **Exchange Argument (Lập luận đổi chỗ)**: giả sử có một nghiệm tối ưu `OPT` nào đó khác với lựa chọn tham lam `G`; nếu ta có thể tráo phần tử của `OPT` bằng lựa chọn của `G` mà kết quả không hề tệ đi, thì lựa chọn tham lam chắc chắn an toàn! Hai kinh điển interview: **Kadane** (cắt ngay tổng tiền tố âm) và **Jump Game** (chỉ giữ biên xa nhất có thể nhảy tới).',
          en: 'Greedy only works when provably safe. The cleanest interview proof is the **Exchange Argument**: take any optimal solution `OPT` that disagrees with greedy choice `G`; if swapping `G` into `OPT` never makes the solution worse, then committing to `G` keeps optimality reachable. Two interview classics: **Kadane’s algorithm** (discard negative prefixes) and **Jump Game** (track maximum reachable index).',
        },
        bullets: [
          {
            vi: 'Kadane (`Maximum Subarray`): tại `x`, nếu `curr_sum < 0` thì cộng thêm chỉ làm `x` tệ hơn (`curr_sum + x < x`). Bỏ hẳn quá khứ, đặt `curr_sum = max(x, curr_sum + x)`.',
            en: 'Kadane (`Maximum Subarray`): if `curr_sum < 0`, dragging it forward strictly hurts `x` (`curr_sum + x < x`). Reset cleanly via `curr_sum = max(x, curr_sum + x)`.',
          },
          {
            vi: 'Jump Game (`can_jump`): duy trì biến `farthest` là chỉ số xa nhất chạm tới được. Nếu bước sang `i` mà `i > farthest`, có một "vực thẳm" không thể nhảy qua → trả `False` ngay!',
            en: 'Jump Game (`can_jump`): track `farthest` reachable index. The moment `i > farthest`, you hit an unreachable gap → return `False`.',
          },
          {
            vi: 'Luôn kiểm tra 1 phản ví dụ nhỏ trước khi tin Greedy! (vd Coin Change `[1,3,4], target=6`, hoặc 0/1 Knapsack).',
            en: 'Always test one small counterexample before committing to Greedy (e.g., Coin Change `[1, 3, 4], target = 6` or 0/1 Knapsack).',
          },
        ],
        keyInsight: {
          vi: 'Greedy nhanh như chớp (O(n) / O(1) hoặc O(n log n)), nhưng nguy hiểm nhất khi bạn quên thử phản ví dụ — chỉ cần 1 phản ví dụ là bắt buộc chuyển sang DP hoặc Backtracking.',
          en: 'Greedy is blazingly fast (often O(n) / O(1)), yet risky without a sanity check — a single counterexample tells you to switch to DP.',
        },
        codeExample: {
          title: {
            vi: "Kadane's Algorithm & Jump Game Reachability",
            en: "Kadane's Algorithm & Jump Game",
          },
          code: `def max_subarray(nums: list[int]) -> int:
    curr_sum = nums[0]
    best = nums[0]
    for x in nums[1:]:
        curr_sum = max(x, curr_sum + x)   # drop negative prefix
        best = max(best, curr_sum)
    return best

def can_jump(nums: list[int]) -> bool:
    farthest = 0
    for i, jump in enumerate(nums):
        if i > farthest:
            return False                  # unreachable gap
        farthest = max(farthest, i + jump)
        if farthest >= len(nums) - 1:
            return True
    return True`,
          complexity: 'Time: O(n) · Space: O(1)',
        },
      },
      {
        id: 'w8-comparison-table',
        title: {
          vi: 'Phân biệt dứt điểm: Backtracking vs Greedy vs Dynamic Programming',
          en: 'Decision Guide: Backtracking vs Greedy vs Dynamic Programming',
        },
        explanation: {
          vi: 'Trong phòng phỏng vấn, nhiều ứng viên lúng túng không biết đề trước mặt nên dùng Backtracking, Greedy hay Quy hoạch động (DP). Ba kỹ thuật này giải quyết 3 kiểu cấu trúc bài toán hoàn toàn khác nhau — bảng dưới đây giúp bạn chốt đúng công cụ trong 15 giây đầu tiên sau khi đọc đề.',
          en: 'Choosing between Backtracking, Greedy, and DP is one of the highest-leverage interview skills. They target fundamentally different problem structures — use the matrix below to pick the right tool in your first 15 seconds.',
        },
        bullets: [
          {
            vi: 'Đề bắt **liệt kê TẤT CẢ** nghiệm hợp lệ → gần như 100% là **Backtracking** (vì DP chỉ tối ưu đếm/min/max chứ không tự giảm kích thước output mũ).',
            en: 'Asked to **enumerate ALL valid solutions** → almost always **Backtracking** (output size itself is exponential).',
          },
          {
            vi: 'Đề chỉ hỏi **1 con số tối ưu / đếm số cách / có thể hay không** và các bài toán con bị trùng lặp nhau → **DP** (Tuần 11).',
            en: 'Asked for **one optimal value / count of ways / boolean feasibility** with overlapping subproblems → **DP** (Week 11).',
          },
          {
            vi: 'Đề hỏi **1 đáp án tối ưu** và có thể chứng minh lựa chọn cục bộ tốt nhất không bao giờ hối hận → **Greedy**.',
            en: 'Asked for **one optimal value** and a local best choice is provably irrevocable → **Greedy**.',
          },
        ],
        keyInsight: {
          vi: 'Mẹo thực chiến: nếu bạn vẽ cây đệ quy Backtracking và thấy hai nhánh khác nhau gọi cùng một trạng thái `dfs(i, remain)` lặp đi lặp lại → gắn thêm `@cache` là bạn đã bước chân vào DP!',
          en: 'Practical shortcut: draw the Backtracking recursion tree — if distinct branches call the exact same state `dfs(i, remain)`, adding `@cache` converts it into DP!',
        },
        complexityTable: [
          {
            operation: 'Backtracking',
            average: 'O(2^n) / O(n!)',
            worst: 'O(n · 2^n) / O(n · n!)',
            note: {
              vi: 'Dùng khi phải trả về TẤT CẢ cấu hình; thường `n <= 20`.',
              en: 'Enumerate ALL valid configurations; typical constraint `n <= 20`.',
            },
          },
          {
            operation: 'Greedy',
            average: 'O(n) / O(n log n)',
            worst: 'O(n log n)',
            note: {
              vi: 'Chỉ chọn 1 nhánh tốt nhất cục bộ; bắt buộc kiểm chứng không có phản ví dụ.',
              en: 'Commits to one local choice without backtracking; verify via exchange argument.',
            },
          },
          {
            operation: 'Dynamic Programming',
            average: 'O(states × transition)',
            worst: 'O(n²) / O(n · amount)',
            note: {
              vi: 'Tối ưu/đếm khi có bài toán con trùng lặp & cấu trúc con tối ưu (Tuần 11).',
              en: 'Optimize/count when subproblems overlap and optimal substructure holds (Week 11).',
            },
          },
        ],
      },
    ],
    blogQuotes: [
      {
        id: 'w8-q1',
        quote: {
          vi: 'Các bài Subsets, Combination Sum, Permutations và Palindrome Partitioning đều có chung một bộ khung quay lui duy nhất: thử thêm phần tử, gọi đệ quy sâu hơn, rồi loại bỏ phần tử vừa thêm để trả lại trạng thái.',
          en: 'Subsets, Combination Sum, Permutations, and Palindrome Partitioning all share one general backtracking template: pick a choice, recurse deeper, and undo the choice on return.',
        },
        takeaway: {
          vi: 'Nắm chắc đúng một bộ khung `append → dfs → pop` giúp bạn tự suy ra lời giải cho cả chục bài LeetCode Medium.',
          en: 'Internalize the single `append → dfs → pop` template to unlock a dozen classic Medium problems.',
        },
        sourceName: 'LeetCode Solutions',
        articleTitle: 'A General Approach to Backtracking Questions',
        url: 'https://leetcode.com/problems/permutations/solutions/18239/a-general-approach-to-backtracking-questions-in-java-subsets-permutations-combination-sum-palindrome-partioning/',
        resourceId: 'backtracking-guide',
      },
      {
        id: 'w8-q2',
        quote: {
          vi: 'Khi đề bài yêu cầu sinh ra tất cả tổ hợp hoặc hoán vị có thể của một tập đầu vào, hãy nhận diện ngay mẫu cây quyết định (Subsets / BFS / Backtracking) để dựng trạng thái từng bước.',
          en: 'Whenever a problem asks for all possible combinations or permutations of a set, immediately recognize the decision-tree pattern and build subsets/choices incrementally.',
        },
        takeaway: {
          vi: 'Đọc lướt giới hạn `n <= 15` hay `n <= 20` là tín hiệu đỏ báo ngay hướng Backtracking thay vì cố ép O(n).',
          en: 'Spotting `n <= 15` or `n <= 20` in the constraints is a strong cue for Backtracking or Bitmask DP.',
        },
        sourceName: 'HackerNoon',
        articleTitle: '14 Patterns to Ace Any Coding Interview Question',
        url: 'https://hackernoon.com/14-patterns-to-ace-any-coding-interview-question-c5bb3357f6ed',
        resourceId: 'design-gurus-14',
      },
      {
        id: 'w8-q3',
        quote: {
          vi: 'Chiến lược Tham lam (Greedy) chỉ cho đáp án chính xác khi chứng minh được tính chất lựa chọn tham lam — bằng cách tráo đổi (exchange argument) hoặc quy nạp.',
          en: 'A greedy strategy is only provably correct when the greedy-choice property holds — typically verified via an exchange argument or induction.',
        },
        takeaway: {
          vi: 'Trước khi gõ Greedy, luôn dành 20 giây tự tìm một test nhỏ để "đánh sập" ý tưởng của chính mình.',
          en: 'Spend 20 seconds trying to break your own greedy rule with a tiny counterexample before coding.',
        },
        sourceName: 'VNOI Wiki',
        articleTitle: 'Thư viện Thuật toán — Quay lui & Tham lam',
        url: 'https://wiki.vnoi.info/',
        resourceId: 'vnoi-wiki',
      },
    ],
    miniQuiz: [
      {
        id: 'w8-quiz-1',
        question: {
          vi: 'Nếu bạn viết `res.append(path)` thay vì `res.append(path.copy())` trong bài Subsets, kết quả trả về cho `nums = [1, 2]` sẽ là gì và tại sao?',
          en: 'If you write `res.append(path)` instead of `res.append(path.copy())` in Subsets, what gets returned for `nums = [1, 2]` and why?',
        },
        answer: {
          vi: 'Nó trả về `[[], [], [], []]`. Vì trong Python, `list` được lưu theo tham chiếu (reference): cả 4 phần tử trong `res` đều trỏ đến CÙNG một object `path` duy nhất, và đến cuối thuật toán mọi phần tử đều đã bị `path.pop()` xóa sạch.',
          en: 'It returns `[[], [], [], []]`. Python appends a reference to the single mutable `path` list four times, and by the time backtracking ends, every `pop()` has emptied that list.',
        },
      },
      {
        id: 'w8-quiz-2',
        question: {
          vi: 'Trong bài Subsets II (`nums = [1, 2, 2]`), điều gì sẽ sai nếu bạn viết `if i > 0 and nums[i] == nums[i-1]: continue` thay vì `i > start`?',
          en: 'In Subsets II (`nums = [1, 2, 2]`), what breaks if you write `if i > 0 and nums[i] == nums[i-1]: continue` instead of `i > start`?',
        },
        answer: {
          vi: 'Nó sẽ làm MẤT các tập con hợp lệ chứa nhiều số `2` như `[2, 2]` và `[1, 2, 2]`! Vì khi đang ở tầng sâu hơn (`start = 2, i = 2`), `i > 0` đúng và `nums[2] == nums[1]`, khiến code bỏ qua luôn việc chọn con số `2` thứ hai theo chiều dọc.',
          en: 'It wrongly discards valid subsets containing both `2`s (`[2, 2]` and `[1, 2, 2]`). At the deeper level (`start = 2, i = 2`), `i > 0` triggers even though we are branching vertically, not repeating a sibling.',
        },
      },
      {
        id: 'w8-quiz-3',
        question: {
          vi: 'Với bài Coin Change có các mệnh giá `[1, 3, 4]` và số tiền cần đổi là `6`, tại sao Greedy thất bại?',
          en: 'Why does Greedy fail on Coin Change with denominations `[1, 3, 4]` and `amount = 6`?',
        },
        answer: {
          vi: 'Greedy luôn bốc đồng lớn nhất không vượt `amount`: lấy `4`, còn `2`, phải lấy `1 + 1` → tổng **3 đồng**. Đáp án tối ưu thực sự là `3 + 3` → chỉ **2 đồng**. Do lựa chọn cục bộ `4` phá mất nghiệm tối ưu nên bài này bắt buộc dùng DP.',
          en: 'Greedy grabs the largest coin first (`4`), leaving `2`, forcing `1 + 1` (**3 coins**). The optimal answer is `3 + 3` (**2 coins**). Because the greedy choice breaks global optimality, DP is required.',
        },
      },
    ],
    resourceIds: ['backtracking-guide', 'recursion-tree-viz', 'python-tutor', 'design-gurus-14', 'vnoi-wiki'],
  },
];
