import { WeekTheoryModule } from './types';

export const THEORY_PART_3: WeekTheoryModule[] = [
  {
    week: 9,
    phase: 3,
    prerequisites: [5],
    readMinutes: 16,
    shortLabel: { vi: 'Đồ thị — Lưới & BFS', en: 'Graphs — Grids & BFS' },
    mentalModel: {
      vi: 'Đồ thị chỉ là cây được phép có chu trình và nhiều nhánh nối chéo. Do đó bắt buộc phải có tập `visited` để không quay vòng vô hạn. Với ma trận `R × C`, mỗi ô `(r, c)` chính là 1 đỉnh nối với 4 ô lân cận qua 4 vector hướng — hãy luôn xem lưới 2D là một đồ thị ẩn thay vì cố dựng danh sách kề thừa thãi.',
      en: 'A graph is simply a tree that allows cycles and cross-edges — so always maintain a `visited` set to prevent infinite loops. On an `R × C` grid, each cell `(r, c)` is a node with 4 implicit neighbor edges; treat 2D matrices directly as implicit graphs instead of building redundant adjacency lists.',
    },
    analogy: {
      vi: 'Flood-fill giống đổ sơn vào một vùng kín: sơn tự loang sang mọi ô liền kề cùng màu. Multi-source BFS giống thả nhiều viên sỏi cùng lúc xuống mặt hồ — mọi gợn sóng lan đều đúng 1 bước mỗi phút và chạm bờ gần nhất trước tiên.',
      en: 'Flood-fill is pouring paint into a connected region so it spreads to every matching neighbor. Multi-source BFS is dropping several pebbles at once into a pond so every ripple expands outward uniformly by 1 unit per minute.',
    },
    diagramCaption: {
      vi: 'Ma trận 4×4: các ô "1" liền nhau tạo thành hòn đảo, BFS/DFS loang ra theo 4 hướng trên/dưới/trái/phải và đánh dấu visited ngay khi tiếp cận.',
      en: '4×4 grid: adjacent "1" cells form an island; 4-direction BFS/DFS floods connected cells while marking `visited` upon discovery.',
    },
    whenToUse: [
      {
        signal: { vi: 'Đếm số hòn đảo / diện tích vùng liên thông trên lưới', en: 'Count islands or connected component area' },
        pattern: 'Grid Flood-Fill DFS',
        complexity: 'O(R·C) / O(R·C)',
        why: { vi: 'Gặp ô `1` chưa thăm → cộng 1 đảo và đánh chìm cả cụm.', en: 'Increment count once and mark the entire component.' },
      },
      {
        signal: { vi: 'Đường đi ngắn nhất không trọng số / ít bước nhất trên lưới', en: 'Unweighted shortest path or fewest steps on a grid' },
        pattern: 'Layer-by-Layer BFS',
        complexity: 'O(R·C) / O(R·C)',
        why: { vi: 'FIFO đảm bảo lần đầu chạm đích luôn là khoảng cách nhỏ nhất.', en: 'FIFO guarantees the first arrival at the target is minimal.' },
      },
      {
        signal: { vi: 'Thời gian ngắn nhất lan truyền từ nhiều điểm cùng lúc (Rotting Oranges)', en: 'Shortest distance/time from multiple sources simultaneously' },
        pattern: 'Multi-Source BFS',
        complexity: 'O(R·C) / O(R·C)',
        why: { vi: 'Nạp TẤT CẢ điểm bắt đầu vào `deque` ở T=0 trước vòng while.', en: 'Seed ALL initial sources into `deque` at T=0 before looping.' },
      },
      {
        signal: { vi: 'Sao chép đồ thị có chu trình hoặc chuyển đổi cấu trúc node', en: 'Deep-clone a graph containing cycles' },
        pattern: 'HashMap Clone Map',
        complexity: 'O(V+E) / O(V)',
        why: { vi: 'Ánh xạ `old_node -> new_node` trước khi duyệt hàng xóm để phá chu trình.', en: 'Register `old -> new` clone before recursing on neighbors to break cycles.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung Multi-Source BFS trên lưới 4 hướng', en: 'Multi-Source Grid BFS Template' },
      code: `from collections import deque

DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))

def bfs_grid(grid: list[list[int]], starts: list[tuple[int, int]]) -> int:
    R, C = len(grid), len(grid[0])
    q = deque(starts)
    seen = set(starts)       # mark visited ON ENQUEUE!
    steps = 0
    while q:
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in DIRS:
                nr, nc = r + dr, c + dc
                if 0 <= nr < R and 0 <= nc < C and (nr, nc) not in seen and grid[nr][nc] == 1:
                    seen.add((nr, nc))
                    q.append((nr, nc))
        if q:
            steps += 1
    return steps`,
    },
    dryRun: {
      input: 'Lưới 3×3 toàn số 1, 1 nguồn tại (0, 0)',
      steps: [
        { vi: 'T=0: queue=[(0,0)], seen={(0,0)}.', en: 'T=0: queue=[(0,0)], seen={(0,0)}.' },
        { vi: 'T=1: pop (0,0), đẩy (1,0) và (0,1), đánh dấu seen NGAY khi push.', en: 'T=1: pop (0,0), enqueue (1,0) & (0,1), marking seen on enqueue.' },
        { vi: 'T=2: lan sang (2,0), (1,1), (0,2) ở khoảng cách Manhattan = 2.', en: 'T=2: expands to (2,0), (1,1), (0,2) at Manhattan distance 2.' },
        { vi: 'T=3..4: tiếp tục loang tới góc (2,2); vì dùng `if q: steps += 1`, trả đúng 4 bước.', en: 'T=3..4: reaches (2,2); guarding `if q: steps += 1` returns exact distance 4.' },
      ],
      output: '4 (lan truyền theo từng lớp khoảng cách ngắn nhất)',
    },
    pitfalls: [
      { vi: 'Đánh dấu `visited` lúc `pop()` thay vì lúc `push()`, khiến cùng 1 ô bị đẩy vào queue hàng chục lần gây TLE/MLE.', en: 'Marking `visited` on pop instead of enqueue pushes duplicates and causes TLE/MLE.' },
      { vi: 'Quên kiểm tra biên `0 <= nr < R and 0 <= nc < C` dẫn đến truy cập index âm (Python tự xoay về cuối mảng!).', en: 'Negative indices wrap around in Python! Always assert `0 <= nr < R and 0 <= nc < C`.' },
      { vi: 'Chỉ khởi chạy DFS/BFS từ đỉnh 0 mà quên vòng lặp ngoài cho đồ thị không liên thông.', en: 'Launching traversal only from node 0 misses disconnected components.' },
      { vi: 'Với Python, DFS đệ quy trên lưới lớn (vd 500×500 hình rắn) dễ vượt giới hạn stack mặc định 1000 — hãy dùng BFS hoặc stack lặp.', en: 'Recursive DFS on a huge snake-like grid can hit Python’s default recursion limit of 1000; prefer iterative DFS or BFS.' },
    ],
    deepDiveSections: [
      {
        id: 'w9-representations',
        title: {
          vi: 'Biểu diễn đồ thị: Danh sách kề, Ma trận kề & Lưới ẩn',
          en: 'Graph Representations: Adjacency List vs Matrix vs Implicit Grid',
        },
        explanation: {
          vi: 'Phần lớn đồ thị trong phỏng vấn là đồ thị thưa (số cạnh E gần với V thay vì V²). Vì vậy Danh sách kề (`defaultdict(list)` hoặc `list[list[int]]`) gần như luôn là lựa chọn mặc định tối ưu. Riêng với bài lưới 2D (Number of Islands, Rotting Oranges), bạn không cần tốn công xây `adj` — hãy xem tọa độ `(r, c)` là đỉnh và sinh 4 ô kề trực tiếp bằng tuple hướng.',
          en: 'Most interview graphs are sparse (`E` is closer to `V` than `V²`), making an Adjacency List (`defaultdict(list)` or `list[list[int]]`) the clear default. For 2D matrices, skip building an adjacency list altogether — treat each `(r, c)` cell as an implicit vertex and generate neighbors on the fly via direction vectors.',
        },
        bullets: [
          {
            vi: 'Đồ thị vô hướng (undirected): với mỗi cạnh `(u, v)`, BẮT BUỘC thêm cả 2 chiều `adj[u].append(v)` và `adj[v].append(u)`.',
            en: 'Undirected edges: for every `(u, v)`, add BOTH `adj[u].append(v)` and `adj[v].append(u)`.',
          },
          {
            vi: 'Đồ thị có hướng (directed): chỉ thêm một chiều `adj[u].append(v)` — đặc biệt quan trọng trong Course Schedule / Topo Sort.',
            en: 'Directed edges: add only `adj[u].append(v)` — critical for dependencies and topological sort.',
          },
          {
            vi: 'Nếu đề cho `n` đỉnh đánh số `0..n-1`, dùng `[[] for _ in range(n)]` nhanh và gọn hơn `defaultdict(list)`; nếu tên đỉnh là chuỗi (vd `"SFO"`), dùng `defaultdict(list)`.',
            en: 'Use `[[] for _ in range(n)]` for dense `0..n-1` integer labels; use `defaultdict(list)` for string or sparse node IDs.',
          },
          {
            vi: 'Cảnh báo khởi tạo Python: TUYỆT ĐỐI KHÔNG viết `adj = [[]] * n` vì mọi phần tử sẽ cùng trỏ tới đúng 1 list duy nhất!',
            en: 'Python aliasing trap: NEVER write `adj = [[]] * n`, because every slot references the exact same list object.',
          },
        ],
        keyInsight: {
          vi: 'Hãy nhớ công thức: xây `defaultdict(list)` mất O(V + E), và hầu hết bài phỏng vấn có đồ thị thưa nên Ma trận kề O(V²) sẽ lãng phí bộ nhớ và thời gian duyệt hàng xóm.',
          en: 'Building `defaultdict(list)` takes O(V + E). Because interview graphs are usually sparse, an O(V²) adjacency matrix wastes both memory and neighbor-scan time.',
        },
        complexityTable: [
          {
            operation: 'Adjacency List',
            average: 'Space O(V + E)',
            worst: 'Edge lookup O(deg(u))',
            note: { vi: 'Duyệt kề O(deg(u)), tối ưu nhất cho BFS/DFS/Dijkstra.', en: 'Fast neighbor iteration O(deg(u)); default choice for BFS/DFS/Dijkstra.' },
          },
          {
            operation: 'Adjacency Matrix',
            average: 'Space O(V²)',
            worst: 'Edge lookup O(1)',
            note: { vi: 'Chỉ nên dùng khi đồ thị dày hoặc cần kiểm tra cạnh (u,v) tức thì với V nhỏ.', en: 'Best only for dense graphs or frequent O(1) edge checks when V is small.' },
          },
          {
            operation: 'Implicit Grid (R×C)',
            average: 'Space O(1) extra',
            worst: 'Neighbors O(1) (4 dirs)',
            note: { vi: 'Không cần lưu cạnh; dùng bộ vector `DIRS` tính tọa độ kề ngay khi duyệt.', en: 'Zero edge storage; compute up to 4 neighbors on the fly via `DIRS`.' },
          },
        ],
      },
      {
        id: 'w9-grid-flood-fill',
        title: {
          vi: 'Flood-Fill DFS trên lưới & những bẫy kinh điển của Python',
          en: 'Grid Flood-Fill DFS & Python Pitfalls',
        },
        explanation: {
          vi: 'Flood-Fill là kỹ thuật dùng DFS/BFS để đánh dấu toàn bộ ô liên thông thuộc cùng một vùng. Mẫu bài này xuất hiện dày đặc ở vòng fresher (Number of Islands, Max Area of Island, Flood Fill). Điểm hay sai nhất không nằm ở ý tưởng mà ở việc kiểm tra biên âm trong Python và quên vòng lặp ngoài quét mọi ô để bắt đủ các thành phần rời nhau.',
          en: 'Flood-fill uses DFS/BFS to visit and mark every cell belonging to one connected region. It is a fresher interview staple (Number of Islands, Max Area of Island). Most bugs come not from the algorithm, but from Python’s negative-index wraparound and forgetting the outer double loop for disconnected islands.',
        },
        bullets: [
          {
            vi: 'Định nghĩa hằng số `DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))` dùng `tuple` bất biến để code sạch, tránh gõ lặp 4 dòng đệ quy dễ sai dấu.',
            en: 'Define `DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))` as an immutable tuple to avoid copy-paste sign errors across 4 recursive calls.',
          },
          {
            vi: 'Bẫy index âm của Python: `grid[-1][0]` KHÔNG báo IndexError mà lặng lẽ đọc dòng CUỐI CÙNG của ma trận, gây bug âm thầm cực khó debug.',
            en: 'Negative-index trap: `grid[-1][0]` does NOT raise `IndexError` in Python — it silently wraps around to the last row and corrupts traversal.',
          },
          {
            vi: 'Xử lý thành phần không liên thông: luôn đặt vòng `for r in range(R): for c in range(C):` bên ngoài và chỉ tăng `count` khi gặp ô chưa thăm.',
            en: 'Disconnected components: wrap traversal in an outer `for r in range(R): for c in range(C):` loop and increment count once per unvisited seed.',
          },
          {
            vi: 'Trong phỏng vấn, hãy hỏi interviewer có được phép sửa trực tiếp `grid` ("đánh chìm" đảo từ `"1"` thành `"0"`) để tiết kiệm `visited` hay phải giữ nguyên input.',
            en: 'Clarify whether mutating `grid` in place (sinking `"1"` to `"0"`) is allowed, or if input immutability requires a separate `visited` set.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi ô trên lưới được đánh dấu tối đa 1 lần và chỉ xét 4 hướng cố định, nên dù có vòng lặp lồng gọi DFS bên trong, tổng thời gian vẫn chỉ là O(R · C).',
          en: 'Each cell is marked once and inspects 4 constant directions — so despite nested loops calling DFS, total runtime stays strictly O(R · C).',
        },
        codeExample: {
          title: { vi: 'Đếm số hòn đảo với Flood-Fill DFS (an toàn recursion)', en: 'Number of Islands — Flood-Fill DFS (Iterative Stack)' },
          complexity: 'O(R·C) time · O(R·C) space',
          code: `DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))

def num_islands(grid: list[list[str]]) -> int:
    if not grid or not grid[0]:
        return 0
    R, C = len(grid), len(grid[0])
    visited: set[tuple[int, int]] = set()
    islands = 0

    def flood_fill(sr: int, sc: int) -> None:
        stack = [(sr, sc)]
        visited.add((sr, sc))
        while stack:
            r, c = stack.pop()
            for dr, dc in DIRS:
                nr, nc = r + dr, c + dc
                # Explicit 0 <= nr < R guards against Python negative wraparound
                if 0 <= nr < R and 0 <= nc < C and (nr, nc) not in visited and grid[nr][nc] == '1':
                    visited.add((nr, nc))
                    stack.append((nr, nc))

    for r in range(R):
        for c in range(C):
            if grid[r][c] == '1' and (r, c) not in visited:
                islands += 1
                flood_fill(r, c)
    return islands`,
        },
      },
      {
        id: 'w9-bfs-shortest-path',
        title: {
          vi: 'BFS tìm đường ngắn nhất & tại sao PHẢI đánh dấu `visited` khi enqueue',
          en: 'BFS Shortest Path & Why `visited` MUST Be Marked on Enqueue',
        },
        explanation: {
          vi: 'Khi mọi cạnh có cùng trọng số (đều bằng 1 bước), BFS dùng hàng đợi FIFO (`collections.deque`) luôn khám phá đồ thị theo đúng từng vòng khoảng cách: tất cả đỉnh cách gốc `d` bước sẽ được pop xong trước khi chạm tới bất kỳ đỉnh nào cách `d + 1` bước. Do đó lần đầu tiên bạn thấy ô đích chính là đường đi ngắn nhất.',
          en: 'When every edge has equal weight (cost 1), BFS with a FIFO `collections.deque` explores nodes in strictly non-decreasing distance layers: every node at distance `d` is dequeued before any node at distance `d + 1`. Thus, the first time BFS reaches the target is guaranteed to be shortest.',
        },
        bullets: [
          {
            vi: 'Chứng minh bất biến FIFO: đầu vòng lặp lớp `d`, hàng đợi chỉ chứa các đỉnh ở khoảng cách `d`. Mọi hàng xóm mới phát hiện đều có khoảng cách `d + 1` và được đẩy vào cuối hàng đợi.',
            en: 'FIFO layer invariant: at the start of layer `d`, `q` holds only nodes at distance `d`. Every unvisited neighbor gets distance `d + 1` and goes to the back of `q`.',
          },
          {
            vi: 'Thảm họa khi đánh dấu `visited` lúc `pop()`: cùng một ô ở giữa lưới 4×4 có thể bị cả 2–4 ô kề đẩy vào queue lặp đi lặp lại. Trên lưới rộng `N × N`, số bản sao phình theo cấp số mũ dẫn tới MLE/TLE!',
            en: 'Mark-on-pop memory explosion: one interior cell gets pushed by up to 4 neighbors before it is ever popped. On open grids, duplicate entries balloon quadratically/exponentially into TLE or MLE.',
          },
          {
            vi: 'Luôn dùng `collections.deque` và `popleft()` O(1). Tuyệt đối không dùng `list.pop(0)` O(n) kẻo cả bài tụt từ O(R·C) xuống O((R·C)²).',
            en: 'Always use `collections.deque` with O(1) `popleft()`. Using `list.pop(0)` costs O(n) per dequeue and ruins BFS complexity.',
          },
        ],
        keyInsight: {
          vi: 'Quy tắc sắt của BFS: `seen.add(nxt)` và `q.append(nxt)` phải luôn đi liền nhau thành một cặp không thể tách rời.',
          en: 'Iron rule of BFS: `seen.add(nxt)` and `q.append(nxt)` must always stay together as an atomic pair.',
        },
        codeExample: {
          title: { vi: 'Đường đi ngắn nhất trong ma trận nhị phân (0=đi được, 1=tường)', en: 'Shortest Path in Binary Grid (Mark on Enqueue)' },
          complexity: 'O(R·C) time · O(R·C) space',
          code: `from collections import deque

DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))

def shortest_grid_path(grid: list[list[int]], start: tuple[int, int], goal: tuple[int, int]) -> int:
    R, C = len(grid), len(grid[0])
    sr, sc = start
    if grid[sr][sc] == 1:
        return -1
    q = deque([(sr, sc, 0)])  # (row, col, distance)
    visited = {(sr, sc)}      # mark start BEFORE the loop

    while q:
        r, c, dist = q.popleft()
        if (r, c) == goal:
            return dist       # guaranteed shortest on first pop
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 0 and (nr, nc) not in visited:
                visited.add((nr, nc))   # mark ON ENQUEUE, not on pop!
                q.append((nr, nc, dist + 1))
    return -1`,
        },
      },
      {
        id: 'w9-multisource-clone',
        title: {
          vi: 'Multi-Source BFS & Clone Graph có chu trình',
          en: 'Multi-Source BFS & Graph Cloning',
        },
        explanation: {
          vi: 'Thay vì chạy BFS riêng lẻ từ từng nguồn `k` lần mất O(k · R · C) (như tìm khoảng cách tới quả cam thối gần nhất hay số 0 gần nhất), hãy đặt TẤT CẢ nguồn vào hàng đợi cùng lúc ở thời điểm T=0. Tất cả gợn sóng sẽ cạnh tranh công bằng từng bước một trong đúng O(R · C). Với bài Clone Graph, khó khăn duy nhất là chu trình: chỉ cần đăng ký `clones[old] = new` NGAY khi tạo node, trước khi gọi đệ quy sang neighbors.',
          en: 'Instead of running separate BFS passes from each of `k` sources in O(k · R · C), seed ALL sources into `deque` simultaneously at T=0 so their wavefronts expand in lockstep in O(R · C). For Clone Graph, cycles cause infinite recursion unless you register `clones[old] = new` immediately upon creation — before recursing into neighbors.',
        },
        bullets: [
          {
            vi: 'Multi-Source BFS (vd Rotting Oranges, 01 Matrix): đếm sẵn số ô đích cần biến đổi (`fresh`); mỗi lần biến đổi giảm `fresh -= 1` để biết chính xác còn ô bị cô lập hay không.',
            en: 'Multi-Source BFS (Rotting Oranges, 01 Matrix): track remaining targets (`fresh`); decrement on conversion to detect unreachable cells cleanly.',
          },
          {
            vi: 'Trong Rotting Oranges, hãy kiểm tra điều kiện dừng `while q and fresh > 0:` để không vô tình cộng dư thêm 1 phút sau khi quả cam cuối cùng đã thối.',
            en: 'In Rotting Oranges, loop `while q and fresh > 0:` so you do not overcount an extra minute after the last fresh orange rots.',
          },
          {
            vi: 'Clone Graph: HashMap `clones: dict[Node, Node]` đóng cả hai vai trò cùng lúc — vừa là tập `visited`, vừa là bảng tra bản sao mới để nối `clone.neighbors`.',
            en: 'Clone Graph: the `clones` HashMap serves double duty — it acts as `visited` AND maps every original node to its single deep-copied instance.',
          },
        ],
        keyInsight: {
          vi: 'Multi-source BFS tương đương với việc tạo một "siêu đỉnh nguồn ảo" nối cạnh trọng số 0 tới toàn bộ các nguồn ban đầu rồi chạy BFS đúng 1 lần duy nhất.',
          en: 'Multi-source BFS is equivalent to adding a single imaginary super-source connected to every starting node with zero delay, then running BFS once.',
        },
        codeExample: {
          title: { vi: 'Clone Graph DFS — Đăng ký `old -> new` trước khi đệ quy', en: 'Clone Graph DFS — Register Before Recursing' },
          complexity: 'O(V + E) time · O(V) space',
          code: `class Node:
    def __init__(self, val: int = 0, neighbors: list['Node'] | None = None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []

def clone_graph(node: Node | None) -> Node | None:
    if not node:
        return None
    clones: dict[Node, Node] = {}  # old -> new (also acts as visited)

    def dfs(curr: Node) -> Node:
        if curr in clones:
            return clones[curr]
        copy = Node(curr.val)
        clones[curr] = copy         # MUST register BEFORE recursing to break cycles!
        for nei in curr.neighbors:
            copy.neighbors.append(dfs(nei))
        return copy

    return dfs(node)`,
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w9-q1',
        quote: {
          vi: 'Coi đồ thị là một cây mở rộng: bất kỳ khi nào viết DFS/BFS trên đồ thị, hãy luôn duy trì cấu trúc `visited` để tránh kẹt trong chu trình và nhớ quét mọi đỉnh rời rạc.',
          en: 'Think of a graph as a tree that may contain cycles: always maintain a `visited` set during DFS/BFS and loop over all vertices in case the graph is disconnected.',
        },
        takeaway: {
          vi: 'Trước khi gõ code đồ thị, luôn kiểm tra 3 câu: có hướng hay vô hướng, có thể có chu trình không, và có thể bị tách rời nhiều thành phần không.',
          en: 'Before coding any graph problem, verify three things: directed vs undirected, possible cycles, and disconnected components.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Graph Cheatsheet & Study Guide',
        url: 'https://www.techinterviewhandbook.org/algorithms/graph/',
        resourceId: 'tih-graph',
      },
      {
        id: 'w9-q2',
        quote: {
          vi: '`collections.deque` được thiết kế tối ưu cho thao tác thêm và lấy phần tử ở cả hai đầu với độ phức tạp bộ nhớ hiệu quả và thời gian xấp xỉ O(1), trong khi `list.pop(0)` tốn chi phí dịch chuyển O(n).',
          en: 'Deques support thread-safe, memory-efficient appends and pops from either side with approximately the same O(1) performance in either direction, whereas list pop(0) incurs O(n) shifting.',
        },
        takeaway: {
          vi: 'Trong mọi bài BFS/Multi-source BFS Python, hãy import `deque` ngay dòng đầu tiên và luôn gọi `popleft()`.',
          en: 'Always import `collections.deque` and call `popleft()` for every BFS and multi-source BFS solution in Python.',
        },
        sourceName: 'Python Docs',
        articleTitle: 'collections — Container datatypes',
        url: 'https://docs.python.org/3/library/collections.html',
        resourceId: 'py-collections',
      },
      {
        id: 'w9-q3',
        quote: {
          vi: 'Đừng vội xây danh sách kề cho ma trận 2D: bản thân lưới đã là một đồ thị ẩn, và Multi-source BFS biến bài toán lan truyền nhiều điểm thành một lần duyệt tuyến tính duy nhất.',
          en: 'A 2D matrix is already an implicit graph — traverse directly using direction offsets, and seed all sources at once whenever distance is measured from the nearest source.',
        },
        takeaway: {
          vi: 'Cứ thấy cụm từ "minimum minutes / distance to nearest 0 / spread from all" trên lưới là bật ngay phản xạ Multi-source BFS.',
          en: 'Trigger Multi-source BFS immediately on grid phrases like "minimum minutes", "distance to nearest", or "spread simultaneously".',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Graph For Beginners — Patterns & Solutions',
        url: 'https://leetcode.com/discuss/study-guide/655708/Graph-For-Beginners-Problems-or-Pattern-or-Sample-Solutions',
        resourceId: 'graph-study-guide',
      },
    ],
    miniQuiz: [
      {
        id: 'w9-quiz-1',
        question: {
          vi: 'Nếu trong BFS bạn đánh dấu `visited.add(node)` ngay SAU khi `node = q.popleft()` thay vì khi `q.append(node)`, điều gì xảy ra trên một lưới trống toàn số 0 kích thước 100×100?',
          en: 'If you mark `visited.add(node)` right AFTER `q.popleft()` instead of on `q.append()`, what happens on an open 100×100 grid of zeros?',
        },
        answer: {
          vi: 'Một ô sẽ bị nhiều hàng xóm đẩy trùng lặp vào queue trước khi kịp được pop ra, khiến hàng đợi phình to bất thường gây TLE hoặc vượt bộ nhớ (MLE). Đánh dấu ngay lúc enqueue đảm bảo mỗi ô vào hàng đợi tối đa đúng 1 lần.',
          en: 'Cells get enqueued repeatedly by multiple neighbors before they are popped, blowing up queue size and causing TLE/MLE. Marking on enqueue guarantees each cell enters the queue at most once.',
        },
      },
      {
        id: 'w9-quiz-2',
        question: {
          vi: 'Trong Python, chuyện gì xảy ra nếu bạn quên kiểm tra `nr >= 0` khi duyệt láng giềng của ô `(0, 2)` và viết `grid[nr][nc]` với `dr = -1`?',
          en: 'In Python, what happens if you forget the `nr >= 0` check while checking the upward neighbor `(dr = -1)` of cell `(0, 2)`?',
        },
        answer: {
          vi: 'Python KHÔNG báo IndexError! `grid[-1][2]` tự động xoay vòng về dòng cuối cùng của ma trận, khiến cạnh trên của lưới dính liền với cạnh dưới như hình xuyến và cho kết quả sai hoàn toàn.',
          en: 'Python raises NO `IndexError`! `grid[-1][2]` wraps around to the last row, silently connecting the top edge to the bottom edge and producing wrong connected components.',
        },
      },
      {
        id: 'w9-quiz-3',
        question: {
          vi: 'Tại sao trong Clone Graph ta phải gán `clones[curr] = copy` TRƯỚC vòng lặp gọi đệ quy cho các `neighbors`?',
          en: 'Why must `clones[curr] = copy` be executed BEFORE looping recursively over `curr.neighbors` in Clone Graph?',
        },
        answer: {
          vi: 'Vì đồ thị có thể có chu trình (vd `A ↔ B`). Nếu đăng ký sau đệ quy, `dfs(A)` gọi `dfs(B)`, `dfs(B)` thấy `A` chưa có trong `clones` lại gọi ngược `dfs(A)` dẫn tới vòng lặp vô hạn (RecursionError).',
          en: 'Graphs can contain cycles (e.g., `A ↔ B`). Registering after recursion causes `dfs(A) -> dfs(B) -> dfs(A)` infinitely until a `RecursionError` crashes the program.',
        },
      },
    ],
    resourceIds: ['graph-study-guide', 'tih-graph', 'visualgo', 'vnoi-wiki', 'py-collections'],
  },
  {
    week: 10,
    phase: 3,
    prerequisites: [7, 9],
    readMinutes: 18,
    shortLabel: { vi: 'Topo, DSU & Dijkstra', en: 'Topo, DSU & Dijkstra' },
    mentalModel: {
      vi: 'Ba công cụ "nâng cấp" của đồ thị: **Kahn Topo Sort** xếp thứ tự các việc phụ thuộc trên DAG (luôn gỡ đỉnh có `indegree == 0`). **Union-Find (DSU)** gộp nhóm động và phát hiện chu trình vô hướng gần như O(1). **Dijkstra** là BFS thay `deque` bằng `min-heap` khi cạnh có trọng số không âm.',
      en: 'Three power tools for graphs: **Kahn Topo Sort** orders dependencies on a DAG by peeling `indegree == 0` nodes. **Union-Find (DSU)** maintains dynamic connected components and catches undirected cycles in near O(1). **Dijkstra** upgrades BFS with a `min-heap` for non-negative edge weights.',
    },
    analogy: {
      vi: 'Topo Sort giống đăng ký tín chỉ đại học (phải qua hết môn tiên quyết mới học được môn sau). DSU giống gộp các hội bạn cùng lớp bằng cách chỉ định 1 lớp trưởng đại diện. Dijkstra giống Google Maps luôn mở rộng ngã tư có tổng quãng đường nhỏ nhất trước.',
      en: 'Topo Sort is university course prerequisites; DSU is merging friend groups under one leader; Dijkstra is GPS always expanding the closest unvisited intersection.',
    },
    diagramCaption: {
      vi: 'Trái: Kahn Topo Sort gỡ dần đỉnh indegree=0; Phải: Dijkstra thư giãn cạnh (relax) theo thứ tự tổng dist nhỏ nhất qua Min-Heap.',
      en: 'Left: Kahn Topo peels off `indegree=0` nodes; Right: Dijkstra relaxes edges in ascending total `dist` order via Min-Heap.',
    },
    whenToUse: [
      {
        signal: { vi: 'Môn học tiên quyết, thứ tự build, phát hiện chu trình có hướng', en: 'Course schedule, build order, directed cycle detection' },
        pattern: "Kahn's BFS Topo Sort",
        complexity: 'O(V+E) / O(V+E)',
        why: { vi: 'Nếu `len(order) < V` nghĩa là tồn tại chu trình khóa lẫn nhau.', en: 'If `len(order) < V`, a cycle blocks completion.' },
      },
      {
        signal: { vi: 'Đếm thành phần liên thông động, nối cạnh bắt chu trình vô hướng', en: 'Dynamic connectivity or undirected cycle check' },
        pattern: 'Union-Find (DSU)',
        complexity: 'O(α(n)) / O(n)',
        why: { vi: 'Path compression + union by rank giữ cây gần như phẳng.', en: 'Path compression + rank keeps trees virtually flat.' },
      },
      {
        signal: { vi: 'Đường đi ngắn nhất có trọng số KHÔNG ÂM', en: 'Shortest path with non-negative weights' },
        pattern: 'Dijkstra (heapq)',
        complexity: 'O(E log V) / O(V+E)',
        why: { vi: 'Lần pop hợp lệ đầu tiên của mỗi đỉnh luôn tối ưu.', en: 'First non-stale pop guarantees optimal distance.' },
      },
      {
        signal: { vi: 'Đường đi ngắn nhất có trọng số ÂM hoặc giới hạn K cạnh (Cheapest Flights)', en: 'Negative weights or at-most-K-stops shortest path' },
        pattern: 'Bellman-Ford',
        complexity: 'O(V·E) / O(V)',
        why: { vi: 'Thư giãn toàn bộ cạnh tối đa `V-1` (hoặc `K+1`) lượt.', en: 'Relaxes all edges cleanly across `V-1` (or `K+1`) rounds.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung Dijkstra chuẩn Python với guard bỏ bản ghi cũ', en: 'Dijkstra with Stale-Entry Guard' },
      code: `import heapq

def dijkstra(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[float]:
    dist = [float('inf')] * n
    dist[src] = 0
    pq: list[tuple[int, int]] = [(0, src)]  # (distance, node)
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:        # skip stale heap entry
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist`,
    },
    dryRun: {
      input: '0→1 (4), 0→2 (1), 2→1 (2), src=0',
      steps: [
        { vi: 'pq=[(0,0)] → pop (0,0), cập nhật dist[1]=4, dist[2]=1, push (4,1), (1,2).', en: 'pq=[(0,0)] → pop (0,0), set dist[1]=4, dist[2]=1, push (4,1), (1,2).' },
        { vi: 'pop (1,2) trước (vì 1 < 4) → thư giãn 2→1: 1+2=3 < 4 → dist[1]=3, push (3,1).', en: 'pop (1,2) first (1 < 4) → relax 2→1: 1+2=3 < 4 → dist[1]=3, push (3,1).' },
        { vi: 'pop (3,1) tối ưu; bản ghi cũ (4,1) sau đó có 4 > dist[1]=3 nên bị bỏ qua ngay.', en: 'pop (3,1) optimal; stale (4,1) later satisfies 4 > 3 so it is skipped.' },
      ],
      output: '[0, 3, 1]',
    },
    pitfalls: [
      { vi: 'Quên bỏ qua bản ghi cũ `if d > dist[u]: continue` trong Dijkstra làm duyệt lặp thừa rất nhiều lần.', en: 'Missing `if d > dist[u]: continue` re-processes stale heap entries unnecessarily.' },
      { vi: 'Dùng Dijkstra khi đồ thị có cạnh trọng số âm — tính chất tham lam (greedy) lập tức sụp đổ!', en: 'Using Dijkstra with negative edge weights breaks its greedy invariant (use Bellman-Ford).' },
      { vi: 'Trong Kahn Topo Sort, quên kiểm tra `len(order) == n` để phát hiện chu trình có hướng.', en: 'Forgetting `len(order) == n` in Kahn’s algorithm misses directed cycles.' },
      { vi: 'Dùng DSU để tìm chu trình trong đồ thị CÓ hướng (DSU không phân biệt được chiều mũi tên; hãy dùng Kahn hoặc DFS 3 màu).', en: 'Using DSU for directed cycle detection fails because Union-Find ignores edge direction.' },
    ],
    deepDiveSections: [
      {
        id: 'w10-kahn-topo',
        title: {
          vi: "Kahn's BFS Topological Sort & Phát hiện chu trình trên DAG",
          en: "Kahn's BFS Topological Sort & Cycle Detection",
        },
        explanation: {
          vi: 'Thứ tự tô-pô (Topological Ordering) chỉ tồn tại khi và chỉ khi đồ thị là DAG (Directed Acyclic Graph — đồ thị có hướng KHÔNG chu trình). Thuật toán Kahn mô phỏng đúng tư duy ngoài đời: đếm xem mỗi đỉnh còn bao nhiêu điều kiện tiên quyết chưa hoàn thành (`indegree`). Bất kỳ đỉnh nào có `indegree == 0` đều sẵn sàng làm ngay; khi lấy nó ra, ta giảm `indegree` của các đỉnh phụ thuộc vào nó.',
          en: 'A topological ordering exists if and only if the graph is a DAG (Directed Acyclic Graph). Kahn’s algorithm mirrors real scheduling: count how many prerequisites each node still waits on (`indegree`). Any node with `indegree == 0` is ready immediately; removing it decrements `indegree` on its outgoing neighbors.',
        },
        bullets: [
          {
            vi: 'Định nghĩa cạnh rõ ràng để khỏi ngược chiều: nếu môn `course` cần học `prereq` trước, tạo cạnh có hướng `prereq -> course` và cộng `indegree[course] += 1`.',
            en: 'Keep edge direction crystal clear: if `course` requires `prereq`, add `prereq -> course` and increment `indegree[course] += 1`.',
          },
          {
            vi: 'Phát hiện chu trình tự động: mọi đỉnh nằm trong chu trình luôn có `indegree >= 1` nên không bao giờ vào queue. Do đó `len(order) == n` ⇔ đồ thị không có chu trình.',
            en: 'Automatic cycle check: nodes inside a cycle never drop to `indegree == 0`, so they never enter the queue. Thus `len(order) == n` iff the graph is a DAG.',
          },
          {
            vi: 'Lưu ý: một DAG có thể có nhiều thứ tự topo hợp lệ. Nếu đề hỏi thứ tự từ điển nhỏ nhất (Lexicographically Smallest), chỉ cần thay `deque` bằng `heapq`!',
            en: 'A DAG can have multiple valid topo orders. If a prompt asks for the lexicographically smallest order, swap `deque` for a `heapq` min-heap.',
          },
        ],
        keyInsight: {
          vi: "Kahn's BFS gọn, dễ debug hơn DFS 3 màu trong phỏng vấn và không bao giờ lo tràn recursion stack với `n = 10⁵`.",
          en: "Kahn's BFS is cleaner to explain under pressure than 3-color DFS and never risks hitting Python’s recursion limit when `n = 10⁵`.",
        },
        codeExample: {
          title: { vi: "Kahn's BFS Topo Sort & Cycle Check (Course Schedule II)", en: "Kahn's BFS Topological Sort with Cycle Detection" },
          complexity: 'O(V + E) time · O(V + E) space',
          code: `from collections import deque

def topo_sort_kahn(n: int, prerequisites: list[list[int]]) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    indegree = [0] * n
    for course, prereq in prerequisites:
        adj[prereq].append(course)   # prereq -> course
        indegree[course] += 1

    # Seed queue with all nodes having zero unmet prerequisites
    q = deque(i for i in range(n) if indegree[i] == 0)
    order: list[int] = []

    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                q.append(v)

    # Valid only for DAGs: if a cycle exists, len(order) < n
    return order if len(order) == n else []`,
        },
      },
      {
        id: 'w10-dsu',
        title: {
          vi: 'Cấu trúc tập rời rạc DSU (Union-Find): Nén đường đi & Gộp theo hạng',
          en: 'Disjoint Set Union (Union-Find) with Path Compression & Rank',
        },
        explanation: {
          vi: 'DSU quản lý tập hợp các nhóm rời nhau với đúng 2 phép toán: `find(x)` (trả về gốc đại diện của nhóm chứa `x`) và `union(a, b)` (gộp 2 nhóm lại). Nếu làm ngây thơ, cây có thể suy biến thành danh sách liên kết dài O(n). Khi kết hợp **Path Compression** (nối thẳng mọi node đi qua vào gốc) và **Union by Rank** (gắn cây thấp hơn dưới gốc cây cao hơn), chi phí khấu hao rơi xuống O(α(n)) — với α là hàm nghịch đảo Ackermann, ≤ 4 cho mọi dữ liệu thực tế!',
          en: 'DSU tracks disjoint groups with two operations: `find(x)` (return the root representative) and `union(a, b)` (merge two groups). Naive trees can skew into O(n) chains. Combining **Path Compression** (flattening visited nodes directly to the root) and **Union by Rank** (attaching the shorter tree under the taller root) reduces amortized cost to O(α(n)), where inverse Ackermann α(n) ≤ 4 for every practical `n`.',
        },
        bullets: [
          {
            vi: 'Đếm số thành phần liên thông động: khởi tạo `self.components = n`; mỗi khi `union(a, b)` thực sự gộp 2 nhóm khác nhau thì giảm `self.components -= 1`.',
            en: 'Dynamic component count: initialize `self.components = n` and decrement whenever `union(a, b)` merges two previously separate roots.',
          },
          {
            vi: 'Bắt chu trình vô hướng (Redundant Connection): trước khi nối cạnh `(u, v)`, nếu `find(u) == find(v)` nghĩa là `u` và `v` vốn đã thông nhau — cạnh này CHÍNH LÀ cạnh tạo chu trình!',
            en: 'Undirected cycle detection: when processing edge `(u, v)`, if `union(u, v)` returns `False` (`find(u) == find(v)`), adding `(u, v)` creates a cycle.',
          },
          {
            vi: 'Dùng `find` lặp hoặc đệ quy: với Python, cách viết đệ quy 3 dòng rất dễ nhớ và chiều sâu cây sau compression hiếm khi quá 3–4 tầng.',
            en: 'Recursive path compression in Python is 3 clean lines; after compression, tree height rarely exceeds 3–4 levels.',
          },
        ],
        keyInsight: {
          vi: 'Hãy hiểu nôm na: O(α(n)) thực tế chạy nhanh như O(1) — đây là vũ khí mạnh nhất cho bài gộp mạng, Accounts Merge và Redundant Connection.',
          en: 'Practically speaking, amortized O(α(n)) behaves like O(1) — making DSU unbeatable for dynamic connectivity, Accounts Merge, and Redundant Connection.',
        },
        codeExample: {
          title: { vi: 'Class DSU hoàn chỉnh & phát hiện chu trình vô hướng', en: 'Full Python DSU Class & Undirected Cycle Check' },
          complexity: 'O(α(n)) amortized per op · O(n) space',
          code: `class DSU:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.components = n

    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # path compression
        return self.parent[x]

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False  # already connected (cycle!)
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        self.components -= 1
        return True

def find_redundant_edge(n: int, edges: list[list[int]]) -> list[int]:
    dsu = DSU(n)
    for u, v in edges:
        if not dsu.union(u, v):
            return [u, v]
    return []`,
        },
      },
      {
        id: 'w10-dijkstra',
        title: {
          vi: "Thuật toán Dijkstra với `heapq` & vì sao trọng số âm làm hỏng nó",
          en: "Dijkstra's Algorithm with `heapq` & Negative-Weight Failure",
        },
        explanation: {
          vi: 'BFS chỉ đúng khi mọi cạnh dài bằng nhau. Khi cạnh có trọng số không âm (`w >= 0`), đường ít cạnh hơn chưa chắc ngắn hơn! Dijkstra khắc phục bằng cách dùng `heapq` (Min-Heap) luôn lấy đỉnh có tổng khoảng cách `d` nhỏ nhất hiện tại ra "chốt". Python `heapq` không có hàm `decrease_key`, nên ta dùng mô hình **lazy deletion**: cứ đẩy bản tốt hơn vào heap, rồi bỏ qua bản ghi cũ bằng `if d > dist[u]: continue`.',
          en: 'BFS assumes unit edge weights; with weighted edges (`w >= 0`), fewer hops may still cost more. Dijkstra replaces the FIFO queue with a `heapq` min-heap that always pops the smallest tentative distance `d`. Because Python’s `heapq` lacks `decrease_key`, we use **lazy deletion**: push improved `(new_d, v)` pairs and discard outdated entries with `if d > dist[u]: continue`.',
        },
        bullets: [
          {
            vi: 'Đặt `(distance, node)` theo đúng thứ tự đó trong tuple để `heapq` so sánh theo khoảng cách trước tiên.',
            en: 'Always place `(distance, node)` with distance first in the heap tuple so `heapq` orders entries by path cost.',
          },
          {
            vi: 'Vì sao trọng số âm phá vỡ Dijkstra? Giả sử pop `(2, B)` và chốt `dist[B] = 2`. Sau đó pop `(5, C)` nhưng có cạnh âm `C -> B` nặng `-10`, làm đường đi qua `C` xuống `B` còn `-5 < 2`! Bất biến tham lam "đỉnh pop đầu tiên đã tối ưu" bị vi phạm hoàn toàn.',
            en: 'Why negative weights break Dijkstra: Dijkstra locks `dist[B] = 2` on first pop assuming future paths only grow. A later path `(5, C)` followed by a `-10` edge `C -> B` yields `-5 < 2`, invalidating that greedy guarantee.',
          },
          {
            vi: 'Mẹo dừng sớm (single target): nếu đề chỉ hỏi đường đi tới MỘT đỉnh đích `dst`, bạn có thể `if u == dst: return d` ngay sau `if d > dist[u]: continue`.',
            en: 'Early exit optimization: for a single target `dst`, immediately `return d` the first time `u == dst` is popped (after the stale guard).',
          },
        ],
        keyInsight: {
          vi: 'Chỉ một dòng `if d > dist[u]: continue` giữ cho độ phức tạp chuẩn O(E log V) và đảm bảo ta không bao giờ thư giãn cạnh từ một khoảng cách đã lỗi thời.',
          en: 'The single stale-entry guard `if d > dist[u]: continue` prevents redundant edge relaxations and guarantees clean O(E log V) runtime.',
        },
        codeExample: {
          title: { vi: 'Network Delay Time — Dijkstra có stale-entry guard', en: 'Dijkstra Network Delay Time (Full Python)' },
          complexity: 'O(E log V) time · O(V + E) space',
          code: `import heapq

def network_delay_time(times: list[list[int]], n: int, k: int) -> int:
    adj: list[list[tuple[int, int]]] = [[] for _ in range(n + 1)]
    for u, v, w in times:
        adj[u].append((v, w))

    dist = [float('inf')] * (n + 1)
    dist[k] = 0
    pq: list[tuple[int, int]] = [(0, k)]

    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:           # stale entry guard
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))

    ans = max(dist[1:])
    return -1 if ans == float('inf') else int(ans)`,
        },
      },
      {
        id: 'w10-tool-choice',
        title: {
          vi: 'Chọn đúng công cụ đường đi ngắn nhất & liên thông trong 10 giây',
          en: 'Choosing the Right Graph Shortest-Path / Connectivity Tool',
        },
        explanation: {
          vi: 'Trong phỏng vấn, interviewer rất thích xem bạn có biết chọn công cụ tối giản nhất thay vì "mang đại bác bắn chim sẻ" hay không. Hãy luôn hỏi đúng 2 câu hỏi lọc: (1) Đồ thị có trọng số không, có âm không? (2) Đề hỏi đường đi ngắn nhất, thứ tự phụ thuộc hay chỉ hỏi "có nối với nhau không"?',
          en: 'Interviewers reward candidates who pick the simplest valid graph tool instead of over-engineering. Ask two quick filter questions: (1) Are edges weighted, and can weights be negative? (2) Do you need shortest distances, a dependency order, or just connectivity?',
        },
        bullets: [
          {
            vi: 'Cạnh không trọng số (hoặc đều bằng 1) → BFS luôn thắng Dijkstra vì không tốn chi phí log V của heap.',
            en: 'Unweighted (all cost 1) → BFS beats Dijkstra because it avoids the O(log V) heap factor.',
          },
          {
            vi: 'Chỉ cần biết hai đỉnh có thuộc cùng nhóm / thêm cạnh có tạo chu trình vô hướng không → DSU ngắn gọn và nhanh hơn DFS rất nhiều.',
            en: 'Dynamic connectivity or undirected cycle check → DSU is cleaner and faster than rerunning DFS.',
          },
          {
            vi: 'Trọng số âm hoặc có ràng buộc "tối đa K trạm trung chuyển" → Bellman-Ford (đơn giản, an toàn).',
            en: 'Negative weights or "at most K stops" → Bellman-Ford handles both cleanly.',
          },
        ],
        keyInsight: {
          vi: 'Nhớ nhanh cây quyết định: Không trọng số → BFS · Trọng số ≥ 0 → Dijkstra · Trọng số âm / ≤ K bước → Bellman-Ford · Thứ tự phụ thuộc → Kahn · Gộp nhóm vô hướng → DSU.',
          en: 'Quick cheat rule: Unweighted → BFS · Non-negative weights → Dijkstra · Negative / ≤ K stops → Bellman-Ford · Dependencies → Kahn · Undirected groups → DSU.',
        },
        complexityTable: [
          {
            operation: 'BFS (deque)',
            average: 'O(V + E)',
            worst: 'O(V + E)',
            note: { vi: 'Đường ngắn nhất không trọng số (tất cả cạnh = 1).', en: 'Shortest path on unweighted graphs.' },
          },
          {
            operation: 'Dijkstra (heapq)',
            average: 'O(E log V)',
            worst: 'O(E log V)',
            note: { vi: 'Đường ngắn nhất với trọng số không âm (w ≥ 0).', en: 'Shortest path with non-negative edge weights only.' },
          },
          {
            operation: 'Bellman-Ford',
            average: 'O(V · E)',
            worst: 'O(V · E)',
            note: { vi: 'Hỗ trợ trọng số âm, bắt chu trình âm, hoặc giới hạn K cạnh.', en: 'Supports negative weights, negative-cycle detection, and ≤ K hops.' },
          },
          {
            operation: "Kahn's Topo Sort",
            average: 'O(V + E)',
            worst: 'O(V + E)',
            note: { vi: 'Sắp xếp phụ thuộc trên DAG & phát hiện chu trình có hướng.', en: 'Dependency ordering on DAGs & directed cycle detection.' },
          },
          {
            operation: 'Union-Find (DSU)',
            average: 'O(α(V)) / op',
            worst: 'O(α(V)) / op',
            note: { vi: 'Liên thông động & chu trình vô hướng (không dùng cho có hướng).', en: 'Dynamic connectivity & undirected cycle checks.' },
          },
        ],
      },
    ],
    blogQuotes: [
      {
        id: 'w10-q1',
        quote: {
          vi: 'Khi kết hợp nén đường đi (path compression) với gộp theo hạng hoặc kích thước (union by size/rank), thời gian khấu hao trung bình của mỗi thao tác DSU đạt mức hằng số O(α(n)), nơi α là hàm nghịch đảo Ackermann tăng cực chậm.',
          en: 'Combining path compression with union by size or rank yields amortized time per operation of O(α(n)), where α(n) is the inverse Ackermann function, which grows so slowly it stays ≤ 4 for all practical n.',
        },
        takeaway: {
          vi: 'Khi code DSU trong phỏng vấn, luôn viết đủ cả path compression VÀ union by rank/size để được điểm tối đa về phân tích Big-O.',
          en: 'Always implement BOTH path compression and union by rank/size so your O(α(n)) complexity claim holds rigorously.',
        },
        sourceName: 'CP-Algorithms',
        articleTitle: 'Disjoint Set Union',
        url: 'https://cp-algorithms.com/data_structures/disjoint_set_union.html',
        resourceId: 'cp-algos',
      },
      {
        id: 'w10-q2',
        quote: {
          vi: 'Thư viện `heapq` của Python cài đặt min-heap: mọi nút cha luôn có giá trị nhỏ hơn hoặc bằng hai nút con, đảm bảo phần tử nhỏ nhất luôn nằm sẵn ở vị trí `heap[0]`.',
          en: 'Python’s `heapq` module provides an implementation of the min-heap algorithm: `heap[k] <= heap[2*k+1]` and `heap[k] <= heap[2*k+2]`, so `heap[0]` is always the smallest element.',
        },
        takeaway: {
          vi: 'Vì `heapq` không có thao tác cập nhật priority tại chỗ, mẫu lazy deletion `(dist, node)` + `if d > dist[u]: continue` là cách chuẩn nhất cho Dijkstra bằng Python.',
          en: 'Because `heapq` lacks `decrease_key`, lazy deletion with `(dist, node)` and `if d > dist[u]: continue` is the idiomatic Python Dijkstra pattern.',
        },
        sourceName: 'Python Docs',
        articleTitle: 'heapq — Heap queue algorithm',
        url: 'https://docs.python.org/3/library/heapq.html',
        resourceId: 'py-heapq',
      },
      {
        id: 'w10-q3',
        quote: {
          vi: 'Phần lớn bài đồ thị phỏng vấn chỉ xoay quanh một nhóm nhỏ pattern: DFS/BFS, Topological Sort (Kahn), Union-Find và Dijkstra. Nhận ra đúng pattern ngay khi đọc đề đã là 70% chiến thắng.',
          en: 'Most interview graph questions cluster around a compact toolkit: BFS/DFS, Kahn’s Topological Sort, Union-Find, and Dijkstra — recognizing the pattern early is most of the battle.',
        },
        takeaway: {
          vi: 'Hãy thuộc lòng từ khóa kích hoạt: "prerequisites" → Kahn, "connected groups / redundant edge" → DSU, "network delay / min cost" → Dijkstra.',
          en: 'Memorize the triggers: "prerequisites" → Kahn, "connected groups / redundant edge" → DSU, "min weighted delay" → Dijkstra.',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Graph For Beginners — Patterns & Solutions',
        url: 'https://leetcode.com/discuss/study-guide/655708/Graph-For-Beginners-Problems-or-Pattern-or-Sample-Solutions',
        resourceId: 'graph-study-guide',
      },
    ],
    miniQuiz: [
      {
        id: 'w10-quiz-1',
        question: {
          vi: 'Trong Dijkstra dùng `heapq`, nếu bỏ qua dòng `if d > dist[u]: continue` thì kết quả cuối cùng có bị sai không, và cái giá phải trả là gì?',
          en: 'In `heapq`-based Dijkstra (non-negative weights), if you omit `if d > dist[u]: continue`, is the answer wrong, and what is the cost?',
        },
        answer: {
          vi: 'Với trọng số không âm, đáp án vẫn ĐÚNG vì điều kiện `if d + w < dist[v]` chặn cập nhật tệ hơn. Nhưng bạn sẽ duyệt lại toàn bộ cạnh đi ra từ `u` nhiều lần cho các bản ghi cũ, khiến thời gian xấu đi đáng kể (có thể TLE trên đồ thị dày).',
          en: 'With non-negative weights the final distances remain correct (since `d + w < dist[v]` rejects worse paths), but you wastefully re-relax all outgoing edges of stale pops, hurting runtime badly on dense graphs.',
        },
      },
      {
        id: 'w10-quiz-2',
        question: {
          vi: 'Sau khi chạy vòng lặp Kahn’s BFS trên đồ thị `n` đỉnh, làm sao kiểm tra ngay trong O(1) xem đồ thị có chu trình hay không?',
          en: 'After Kahn’s BFS loop finishes on an `n`-node graph, how do you check in O(1) whether a cycle exists?',
        },
        answer: {
          vi: 'Kiểm tra `len(order) != n`. Nếu có ít nhất 1 chu trình, các đỉnh trong chu trình không bao giờ giảm `indegree` về 0 nên bị kẹt lại ngoài hàng đợi.',
          en: 'Check `len(order) != n`. Any vertex participating in (or blocked by) a cycle never reaches `indegree == 0` and stays excluded from `order`.',
        },
      },
      {
        id: 'w10-quiz-3',
        question: {
          vi: 'Tại sao bạn KHÔNG thể dùng DSU (Union-Find) để giải bài Course Schedule (kiểm tra chu trình môn tiên quyết)?',
          en: 'Why can’t you use DSU (Union-Find) to detect cycles in Course Schedule?',
        },
        answer: {
          vi: 'DSU chỉ lưu quan hệ vô hướng ("thuộc cùng 1 nhóm"). Ví dụ đồ thị hình kim cương `A→B, A→C, B→D, C→D` là DAG hoàn toàn hợp lệ (không chu trình!), nhưng DSU sẽ báo nhầm chu trình khi xử lý cạnh `C→D` vì `C` và `D` đã thông qua `A`!',
          en: 'DSU tracks undirected equivalence only. A valid diamond DAG (`A→B, A→C, B→D, C→D`) has NO cycle, yet DSU falsely flags a cycle on edge `C→D` because `C` and `D` are already connected via `A`.',
        },
      },
    ],
    resourceIds: ['graph-study-guide', 'cp-algos', 'usfca-viz', 'vnoi-wiki', 'py-heapq'],
  },
  {
    week: 11,
    phase: 4,
    prerequisites: [8],
    readMinutes: 18,
    shortLabel: { vi: 'Quy hoạch động (DP)', en: 'Dynamic Programming' },
    mentalModel: {
      vi: 'DP KHÔNG hề bí ẩn: nó chỉ là **Backtracking + cuốn sổ ghi nhớ** khi các bài toán con bị tính lặp lại. Luôn đi đúng 4 bước: (1) Định nghĩa trạng thái `dp(...)` bằng 1 câu rõ ràng, (2) Viết công thức chuyển từ lựa chọn tại trạng thái đó, (3) Xác định base case, (4) Gắn `@cache` rồi mới chuyển sang bottom-up và tối ưu bộ nhớ.',
      en: 'DP is simply **recursion + a notebook** for overlapping subproblems. Always follow 4 steps: (1) State `dp(...)` in one plain sentence, (2) Write the transition from local choices, (3) Pin down base cases, (4) Add `@cache` first, then convert to bottom-up and optimize space.',
    },
    analogy: {
      vi: 'Nếu hỏi "1+1+1+1+1 bằng mấy?" bạn đếm là 5. Nếu viết thêm "+1" ở cuối, bạn không đếm lại từ đầu mà nhớ ngay kết quả cũ là 5 rồi cộng 1 thành 6. Đó chính là bản chất của Quy hoạch động.',
      en: 'If you already counted five 1s = 5 and I append "+1", you do not recount from zero — you reuse 5 and immediately answer 6. That reuse is DP.',
    },
    diagramCaption: {
      vi: 'Thay vì tính lặp lại cây con f(3) nhiều lần ở đệ quy thuần O(2^n), DP lưu kết quả vào bảng dp[0..5] để mỗi trạng thái chỉ tính đúng 1 lần O(n).',
      en: 'Instead of recomputing subtree f(3) repeatedly in O(2^n) recursion, DP caches each state once in `dp[0..5]` → O(n).',
    },
    whenToUse: [
      {
        signal: { vi: 'Đếm số cách, min/max chi phí, lựa chọn "lấy hoặc bỏ"', en: 'Count ways, min/max cost, or take/skip choices' },
        pattern: '1D Recurrence / @cache',
        complexity: 'O(n) / O(1..n)',
        why: { vi: 'House Robber, Climbing Stairs chỉ phụ thuộc 2 bước liền trước.', en: 'Depends only on a fixed window of prior states.' },
      },
      {
        signal: { vi: 'Đổi xu / chọn đồ không giới hạn số lượng', en: 'Coin change / unbounded knapsack' },
        pattern: 'Unbounded Knapsack DP',
        complexity: 'O(n·W) / O(W)',
        why: { vi: 'Mỗi tổng `a` thử mọi đồng xu `c <= a` từ đáp án tối ưu nhỏ hơn.', en: 'Compute each amount `a` from optimal smaller sums `a - c`.' },
      },
      {
        signal: { vi: 'So sánh 2 chuỗi (LCS, Edit Distance) hoặc đường đi trên lưới 2D', en: 'Two-string match (LCS, Edit Distance) or 2D grid paths' },
        pattern: '2D Grid / String DP',
        complexity: 'O(m·n) / O(n)',
        why: { vi: 'Trạng thái cần cặp chỉ số `(i, j)` và có thể nén xuống 1 hàng.', en: 'State pairs indices `(i, j)` and compresses to a 1D row.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung 1D DP: từ @cache dễ đọc tới O(1) không gian', en: '1D DP: @cache to O(1) Space' },
      code: `from functools import cache

# 1) Top-down memoization (fast to reason about in interviews)
def house_robber_memo(nums: list[int]) -> int:
    @cache
    def dp(i: int) -> int:
        if i >= len(nums):
            return 0
        return max(dp(i + 1), nums[i] + dp(i + 2))
    return dp(0)

# 2) Bottom-up rolling variables (O(1) extra space)
def house_robber_opt(nums: list[int]) -> int:
    prev2, prev1 = 0, 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
    },
    dryRun: {
      input: 'nums = [2, 7, 9, 3, 1]',
      steps: [
        { vi: 'Bắt đầu: prev2=0, prev1=0.', en: 'Init: prev2=0, prev1=0.' },
        { vi: 'x=2 → max(0, 0+2)=2 → (0, 2).', en: 'x=2 → max(0, 0+2)=2 → (0, 2).' },
        { vi: 'x=7 → max(2, 0+7)=7 → (2, 7).', en: 'x=7 → max(2, 0+7)=7 → (2, 7).' },
        { vi: 'x=9 → max(7, 2+9)=11 → (7, 11).', en: 'x=9 → max(7, 2+9)=11 → (7, 11).' },
        { vi: 'x=3 → max(11, 7+3)=11 → (11, 11); x=1 → max(11, 11+1)=12.', en: 'x=3 → max(11, 7+3)=11 → (11, 11); x=1 → max(11, 11+1)=12.' },
      ],
      output: '12',
    },
    pitfalls: [
      { vi: 'Cố nhảy thẳng vào bảng bottom-up 2D ngay khi chưa định nghĩa rõ trạng thái đệ quy bằng lời.', en: 'Jumping straight to 2D bottom-up loops before stating the recursive state in plain English.' },
      { vi: 'Truyền `list` hoặc `dict` làm tham số cho hàm `@cache` (báo TypeError vì không hashable).', en: 'Passing mutable `list`/`dict` arguments to `@cache` raises `TypeError: unhashable type`.' },
      { vi: 'Đặt sai base case (vd Coin Change min dùng `0` thay vì `float("inf")` cho trạng thái chưa thể đạt được).', en: 'Initializing unreachable min-cost DP states to `0` instead of `float("inf")`.' },
      { vi: 'Đảo sai thứ tự 2 vòng lặp trong Coin Change II (đếm số cách), vô tình đếm hoán vị trùng lặp `[1, 2]` và `[2, 1]`!', en: 'Swapping loop order in Coin Change II accidentally counts permutations (`[1,2]` and `[2,1]`) instead of combinations.' },
    ],
    deepDiveSections: [
      {
        id: 'w11-memoization',
        title: {
          vi: 'Vì sao DP = Đệ quy + Ghi nhớ (Overlapping Subproblems)',
          en: 'Why DP = Recursion + Memoization',
        },
        explanation: {
          vi: 'Mọi bài DP đều có hai tính chất cốt lõi: **Cấu trúc con tối ưu (Optimal Substructure)** — đáp án bài lớn ghép được từ đáp án tối ưu của bài nhỏ hơn — và **Bài toán con gối nhau (Overlapping Subproblems)** — cùng một trạng thái bị tính lặp đi lặp lại trong cây đệ quy. Chỉ cần thêm một dictionary ghi nhớ (hoặc `@cache` có sẵn trong `functools` từ Python 3.9+), cây đệ quy hàm mũ O(2ⁿ) lập tức sụp đổ thành đồ thị DAG tuyến tính O(n).',
          en: 'DP applies when a problem exhibits **Optimal Substructure** (optimal parent built from optimal children) and **Overlapping Subproblems** (the recursion tree visits the exact same state repeatedly). Adding a memo dictionary — or Python’s built-in `@cache` from `functools` — collapses an exponential O(2ⁿ) call tree into linear O(n) unique evaluations.',
        },
        bullets: [
          {
            vi: 'Độ phức tạp của Top-Down DP = `(số trạng thái duy nhất) × (chi phí mỗi lần chuyển trạng thái)`.',
            en: 'Top-down DP time complexity = `(number of unique states) × (transition work per state)`.',
          },
          {
            vi: 'Luật hashable của `@cache`: Python lưu kết quả trong `dict`, nên mọi tham số truyền vào hàm `@cache` bắt buộc phải bất biến (dùng `int`, `str`, `tuple` thay cho `list`, `set`, `dict`).',
            en: '`@cache` hashability rule: arguments become dictionary keys, so every parameter must be immutable (`int`, `str`, `tuple` — never `list`/`dict`/`set`).',
          },
          {
            vi: 'Tránh bẫy rò rỉ bộ nhớ / truyền biến mảng: định nghĩa hàm `@cache` lồng bên trong hàm chính và chỉ truyền chỉ số `i`, `j` (để `nums` đóng gói qua closure).',
            en: 'Keep memo keys tiny: nest `@cache def dp(i, j):` inside the outer function so `nums` stays in closure and only indices are hashed.',
          },
        ],
        keyInsight: {
          vi: 'Trong phỏng vấn 35 phút, luôn code Top-Down `@cache` trước để chứng minh logic đúng nhanh nhất; sau đó mới hỏi interviewer có muốn chuyển sang Bottom-Up tối ưu O(1) không gian hay không.',
          en: 'In a 35-minute interview, write readable Top-Down `@cache` first to lock in correctness — then offer Bottom-Up space optimization as the clean upgrade.',
        },
        complexityTable: [
          {
            operation: 'Naive Recursion',
            average: 'O(2ⁿ)',
            worst: 'Space O(n) stack',
            note: { vi: 'Tính lặp lại cùng một nhánh con hàng triệu lần (n=40 là TLE).', en: 'Recomputes identical subproblems exponentially (TLE around n=40).' },
          },
          {
            operation: 'Top-Down (@cache)',
            average: 'O(n)',
            worst: 'Space O(n) cache + stack',
            note: { vi: 'Chỉ tính các trạng thái thực sự chạm tới; code sát trực giác nhất.', en: 'Computes only reachable states; easiest to derive under pressure.' },
          },
          {
            operation: 'Bottom-Up Table',
            average: 'O(n)',
            worst: 'Space O(n) array',
            note: { vi: 'Khử chi phí gọi hàm và không lo tràn recursion stack Python.', en: 'Eliminates recursion overhead and Python stack-depth limits.' },
          },
          {
            operation: 'Rolling Variables',
            average: 'O(n)',
            worst: 'Space O(1)',
            note: { vi: 'Khi `dp[i]` chỉ phụ thuộc vào 1–2 ô trước hoặc 1 hàng trước.', en: 'Possible when `dp[i]` reads only a constant window of prior states.' },
          },
        ],
      },
      {
        id: 'w11-framework-1d',
        title: {
          vi: 'Khung 4 bước giải DP & Tối ưu 1D xuống O(1) không gian',
          en: 'The 4-Step DP Framework & 1D Space Optimization',
        },
        explanation: {
          vi: 'Đừng bao giờ đoán mò công thức DP. Hãy viết rõ ra 4 dòng trước khi gõ code: (1) Câu định nghĩa trạng thái — vd `dp(i)` là số tiền lớn nhất cướp được từ nhà `i` đến cuối; (2) Công thức chuyển — quyết định bỏ qua nhà `i` hay cướp `i` rồi nhảy tới `i+2`; (3) Base case khi vượt mảng `i >= n -> 0`; (4) Chuyển sang Bottom-Up và nhận ra chỉ cần giữ 2 biến `prev2, prev1`.',
          en: 'Never guess DP formulas out of thin air. Write 4 explicit lines first: (1) State sentence — e.g., `dp(i)` = max money from house `i..end`; (2) Transition — skip `i` or take `i` and jump to `i+2`; (3) Base case — `i >= n -> 0`; (4) Convert bottom-up and notice only two rolling variables (`prev2, prev1`) are needed.',
        },
        bullets: [
          {
            vi: 'Bước 1 (State): câu mô tả càng cụ thể càng tốt. Nếu câu nói không chứa đủ thông tin để quyết định bước tiếp theo (vd còn giữ cổ phiếu không?), nghĩa là bạn đang thiếu 1 chiều trạng thái!',
            en: 'Step 1 (State): if your sentence lacks info needed for the next choice (e.g., whether you currently hold stock), you are missing a state dimension.',
          },
          {
            vi: 'Bước 2 (Transition): liệt kê hết các hành động hợp lệ tại trạng thái đó (`rob` vs `skip`, `step 1` vs `step 2`).',
            en: 'Step 2 (Transition): enumerate every valid local choice (`take` vs `skip`, `1 step` vs `2 steps`).',
          },
          {
            vi: 'Bước 4 (Space Opt): với mọi phép gán tuple Python `prev2, prev1 = prev1, max(prev1, prev2 + x)`, vế phải được tính hoàn toàn trước khi ghi đè — cực sạch và không cần biến tạm.',
            en: 'Step 4 (Space Opt): Python tuple unpacking `prev2, prev1 = prev1, max(prev1, prev2 + x)` evaluates the entire RHS before mutating — zero temp variables needed.',
          },
        ],
        keyInsight: {
          vi: 'Nếu bạn không thể phát biểu `dp(i)` bằng một câu tiếng Việt/Anh duy nhất và rõ nghĩa, bạn chưa sẵn sàng viết vòng `for`.',
          en: 'If you cannot define `dp(i)` in a single unambiguous sentence, you are not ready to write a `for` loop yet.',
        },
        codeExample: {
          title: { vi: 'Climbing Stairs / House Robber: cả @cache lẫn O(1) Bottom-Up', en: 'House Robber: Top-Down @cache & O(1) Bottom-Up' },
          complexity: 'O(n) time · O(n) -> O(1) space',
          code: `from functools import cache

# Approach A: Top-Down @cache (Step 1 -> 3)
def rob_top_down(nums: list[int]) -> int:
    @cache
    def dp(i: int) -> int:
        # State: max loot achievable starting from house i
        if i >= len(nums):
            return 0                 # Base case
        # Transition: skip house i OR rob house i and jump to i + 2
        return max(dp(i + 1), nums[i] + dp(i + 2))
    return dp(0)

# Approach B: Bottom-Up O(1) Rolling Variables (Step 4)
def rob_bottom_up(nums: list[int]) -> int:
    prev2, prev1 = 0, 0
    for money in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + money)
    return prev1`,
        },
      },
      {
        id: 'w11-unbounded-knapsack',
        title: {
          vi: 'Unbounded Knapsack & Coin Change: `inf` và thứ tự vòng lặp',
          en: 'Unbounded Knapsack & Coin Change: `inf` & Loop Order',
        },
        explanation: {
          vi: 'Coin Change là bài kiểm tra kinh điển nhất của DP ở vòng fresher. Hai chi tiết phân biệt người hiểu bản chất với người học vẹt là: (1) Khi tìm số xu ÍT NHẤT (Coin Change I), trạng thái không thể tạo ra phải khởi tạo là `float("inf")` (tuyệt đối không để `0`, kẻo `min()` luôn chọn 0!); (2) Khi ĐẾM SỐ CÁCH (Coin Change II), thứ tự 2 vòng lặp quyết định bạn đang đếm **tổ hợp (combinations)** hay **hoán vị (permutations)**.',
          en: 'Coin Change is the defining fresher DP benchmark. Two details separate real understanding from memorization: (1) When minimizing coins (Coin Change I), unreachable amounts MUST start at `float("inf")` — never `0`, or `min()` falsely picks `0`; (2) When counting ways (Coin Change II), loop order decides whether you count **combinations** or **permutations**.',
        },
        bullets: [
          {
            vi: 'Tìm min số xu: `dp = [float("inf")] * (amount + 1); dp[0] = 0`. Nếu cuối cùng `dp[amount] == float("inf")` thì trả `-1`.',
            en: 'Min coins: `dp = [float("inf")] * (amount + 1); dp[0] = 0`. Return `-1` if `dp[amount]` remains `float("inf")`.',
          },
          {
            vi: 'Đếm TỔ HỢP (thứ tự xu không quan trọng, vd `[1, 2]` == `[2, 1]`): đặt vòng lặp `for c in coins:` ở NGOÀI, `for a in range(c, amount + 1):` ở TRONG. Vì mỗi đồng xu chỉ được xét trong 1 giai đoạn cố định.',
            en: 'Count COMBINATIONS (`[1,2]` == `[2,1]`): put `for c in coins:` on the OUTER loop and `for a in range(c, amount + 1):` on the INNER loop so coins are processed in a canonical order.',
          },
          {
            vi: 'Đếm HOÁN VỊ (thứ tự quan trọng, vd Combination Sum IV): đặt vòng lặp `for a in range(1, amount + 1):` ở NGOÀI, `for c in coins:` ở TRONG để mọi xu đều có thể đứng cuối ở mỗi tổng `a`.',
            en: 'Count PERMUTATIONS (`[1,2]` != `[2,1]`, e.g., Combination Sum IV): put `for a in range(1, amount + 1):` on the OUTER loop and `for c in coins:` on the INNER loop.',
          },
        ],
        keyInsight: {
          vi: 'Ghi nhớ cực nhanh: **Xu ở ngoài = Tổ hợp (Coins outer → Combinations)**. **Tổng ở ngoài = Hoán vị (Amount outer → Permutations)**.',
          en: 'Instant recall: **Coins outer → Combinations** (order ignored). **Amount outer → Permutations** (order matters).',
        },
        codeExample: {
          title: { vi: 'Coin Change I (ít xu nhất) & Coin Change II (đếm tổ hợp)', en: 'Coin Change Min Coins & Combination Count' },
          complexity: 'O(len(coins) · amount) time · O(amount) space',
          code: `def coin_change_min(coins: list[int], amount: int) -> int:
    # Unreachable states MUST be inf, NOT 0!
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return -1 if dp[amount] == float('inf') else int(dp[amount])

def coin_change_combinations(coins: list[int], amount: int) -> int:
    # Coins OUTSIDE -> Combinations ([1,2] and [2,1] counted ONCE)
    # Swap the two loops -> Permutations (order matters)
    dp = [0] * (amount + 1)
    dp[0] = 1
    for c in coins:
        for a in range(c, amount + 1):
            dp[a] += dp[a - c]
    return dp[amount]`,
        },
      },
      {
        id: 'w11-2d-dp',
        title: {
          vi: 'DP 2 chiều trên chuỗi & lưới: LCS, Edit Distance & Unique Paths',
          en: '2D String & Grid DP: LCS, Edit Distance & Unique Paths',
        },
        explanation: {
          vi: 'Khi có hai chuỗi `s1, s2` hoặc một ma trận `R × C`, trạng thái tự nhiên là cặp `(i, j)`. Với bài chuỗi, ta thường tạo bảng kích thước `(m + 1) × (n + 1)` để hàng 0 và cột 0 tự động biểu diễn chuỗi rỗng `""`, loại bỏ hoàn toàn các nhánh `if i == 0` lộn xộn. Mỗi ô `dp[i][j]` chỉ nhìn lại đúng 3 láng giềng đã tính sẵn: trên `(i-1, j)`, trái `(i, j-1)`, và chéo `(i-1, j-1)`.',
          en: 'With two strings `s1, s2` or an `R × C` grid, the natural state is `(i, j)`. Padding string DP tables to `(m + 1) × (n + 1)` lets row 0 and column 0 cleanly represent the empty string `""`, eliminating messy boundary checks. Each cell `dp[i][j]` pulls strictly from three precomputed neighbors: top `(i-1, j)`, left `(i, j-1)`, and diagonal `(i-1, j-1)`.',
        },
        bullets: [
          {
            vi: 'Unique Paths (lưới 2D): chỉ đi xuống hoặc sang phải → `dp[i][j] = dp[i-1][j] + dp[i][j-1]` (trên + trái).',
            en: 'Unique Paths (grid): move only down or right → `dp[i][j] = dp[i-1][j] + dp[i][j-1]` (top + left).',
          },
          {
            vi: 'LCS (Longest Common Subsequence): nếu `text1[i-1] == text2[j-1]` lấy `1 + chéo`; ngược lại lấy `max(trên, trái)`.',
            en: 'LCS: if `text1[i-1] == text2[j-1]`, take `1 + diagonal`; otherwise take `max(top, left)`.',
          },
          {
            vi: 'Edit Distance: cùng bảng `(i, j)` đó! Nếu khớp thì lấy `chéo` (0 thao tác); nếu lệch lấy `1 + min(trên=xóa, trái=chèn, chéo=thay)`.',
            en: 'Edit Distance: same `(i, j)` table! Match copies `diagonal`; mismatch takes `1 + min(top=delete, left=insert, diagonal=replace)`.',
          },
          {
            vi: 'Tối ưu bộ nhớ O(m·n) xuống O(n): vì hàng `i` chỉ đọc hàng `i-1` và ô bên trái cùng hàng, ta luôn nén được bảng 2D thành 1 hàng duy nhất.',
            en: 'Space compression O(m·n) → O(n): since row `i` depends only on row `i-1` and the current row’s left cell, keep just two 1D rows (or one with `prev_diag`).',
          },
        ],
        keyInsight: {
          vi: 'Cả Unique Paths, LCS lẫn Edit Distance đều chỉ là cùng một bức tranh 3 mũi tên (Trên · Trái · Chéo) hội tụ về ô `(i, j)`.',
          en: 'Unique Paths, LCS, and Edit Distance all share the exact same 3-arrow picture (Top · Left · Diagonal) feeding cell `(i, j)`.',
        },
        codeExample: {
          title: { vi: 'LCS (bảng 2D có viền rỗng) & Unique Paths tối ưu O(n)', en: 'LCS 2D Table & Space-Optimized Unique Paths' },
          complexity: 'O(m·n) time · O(min(m, n)) to O(m·n) space',
          code: `def longest_common_subsequence(s1: str, s2: str) -> int:
    m, n = len(s1), len(s2)
    # Pad by +1 so row 0 and col 0 represent empty prefixes
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i - 1] == s2[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]     # diagonal match
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])  # top or left
    return dp[m][n]

def unique_paths(m: int, n: int) -> int:
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]  # row[c] (old top) + row[c-1] (new left)
    return row[-1]`,
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w11-q1',
        quote: {
          vi: 'Phần lớn bài DP trong phỏng vấn rơi vào 5 nhóm rõ ràng: tìm đường Min/Max, đếm số cách riêng biệt, gộp tập con (Knapsack), ra quyết định từng bước, và DP trên chuỗi.',
          en: 'Most dynamic programming questions fit into five repeatable families: Minimum/Maximum Path to Reach a Target, Distinct Ways, Merging Intervals, DP on Strings, and Decision Making.',
        },
        takeaway: {
          vi: 'Đừng cố nhớ 100 lời giải rời rạc — chỉ cần nhận ra bài thuộc nhóm nào trong 5 nhóm trên là tự suy ra được bảng `dp`.',
          en: 'Stop memorizing isolated problems; classify the prompt into one of the five DP families first to derive the recurrence cleanly.',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Dynamic Programming Patterns',
        url: 'https://leetcode.com/discuss/study-guide/458695/Dynamic-Programming-Patterns',
        resourceId: 'dp-patterns-guide',
      },
      {
        id: 'w11-q2',
        quote: {
          vi: '`@functools.cache` tạo ra bộ nhớ đệm không giới hạn cho hàm thuần (nhanh gọn hơn `lru_cache(maxsize=None)`), nhưng yêu cầu mọi tham số truyền vào phải hashable để dùng làm khóa từ điển.',
          en: '`functools.cache` is a simple lightweight unbounded function cache — a thin wrapper around `lru_cache(maxsize=None)` — and requires all positional and keyword arguments to be hashable.',
        },
        takeaway: {
          vi: 'Khi dùng `@cache`, luôn chỉ truyền số nguyên/tuple/chuỗi (`i`, `j`, `rem`) thay vì `list` hoặc `set`.',
          en: 'Keep `@cache` signatures strictly hashable (`int`, `str`, `tuple`), never mutable `list`/`dict` parameters.',
        },
        sourceName: 'Python Docs',
        articleTitle: 'functools — Higher-order functions and operations on callable objects',
        url: 'https://docs.python.org/3/library/functools.html',
        resourceId: 'py-functools',
      },
      {
        id: 'w11-q3',
        quote: {
          vi: 'Đừng lao vào DP ngay: hãy bắt đầu bằng lời giải đệ quy tự nhiên nhất, vẽ cây gọi hàm để chỉ ra bài toán con bị lặp, sau đó mới thêm memoization rồi tối ưu bảng bottom-up.',
          en: 'Start with the brute-force recursive solution, visualize the call tree to expose overlapping subproblems, then layer on memoization and finally bottom-up tabulation if space matters.',
        },
        takeaway: {
          vi: 'Lộ trình Brute Recursion → `@cache` → Bottom-Up giúp bạn luôn ghi điểm tư duy mạch lạc ngay cả khi chưa kịp tối ưu xong O(1) space.',
          en: 'Following Recursion → `@cache` → Bottom-Up earns strong communication marks even if time runs out before space optimization.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Dynamic Programming Study Notes',
        url: 'https://www.techinterviewhandbook.org/algorithms/dynamic-programming/',
        resourceId: 'tih-dp',
      },
    ],
    miniQuiz: [
      {
        id: 'w11-quiz-1',
        question: {
          vi: 'Nếu trong Coin Change II (đếm số cách tạo tổng `amount`) bạn đặt vòng `for a in range(1, amount + 1):` ở NGOÀI và `for c in coins:` ở TRONG với `coins = [1, 2], amount = 3`, hàm trả về mấy thay vì 2?',
          en: 'In Coin Change II with `coins = [1, 2]` and `amount = 3`, if you place `for a in range(1, amount + 1):` on the OUTER loop and `for c in coins:` on the INNER loop, what does it return instead of 2?',
        },
        answer: {
          vi: 'Trả về **3**! Vì nó đếm cả `[1, 1, 1]`, `[1, 2]` VÀ `[2, 1]` như 2 cách khác nhau (hoán vị). Để chỉ đếm tổ hợp (`[1, 1, 1]` và `[1, 2]`), bắt buộc đặt vòng lặp `coins` ở NGOÀI.',
          en: 'It returns **3** because it counts `[1, 1, 1]`, `[1, 2]`, AND `[2, 1]` as distinct permutations. Put the `coins` loop OUTSIDE to count combinations only.',
        },
      },
      {
        id: 'w11-quiz-2',
        question: {
          vi: 'Tại sao đoạn code `@cache def dp(path: list[int], i: int): ...` lại báo lỗi ngay khi chạy trong Python?',
          en: 'Why does `@cache def dp(path: list[int], i: int): ...` crash immediately when called in Python?',
        },
        answer: {
          vi: 'Lỗi `TypeError: unhashable type: "list"`. `@cache` lưu kết quả trong `dict` lấy tuple các tham số làm key, nên mọi tham số đều phải hashable (hãy đổi `path` thành `tuple` hoặc chỉ truyền biến trạng thái gọn như `i`, `remaining`).',
          en: 'It raises `TypeError: unhashable type: "list"`. `@cache` keys a dictionary by the arguments tuple, so every argument must be immutable/hashable (pass indices like `i, remaining` or a `tuple`).',
        },
      },
      {
        id: 'w11-quiz-3',
        question: {
          vi: 'Trong Coin Change I (tìm số xu ít nhất), nếu bạn vô tình khởi tạo `dp = [0] * (amount + 1)` thay vì `float("inf")` thì chuyện gì sẽ xảy ra?',
          en: 'In Coin Change I (minimum number of coins), what happens if you accidentally initialize `dp = [0] * (amount + 1)` instead of `float("inf")`?',
        },
        answer: {
          vi: 'Vì `0` luôn nhỏ hơn `dp[a - c] + 1` (số dương), hàm `min(dp[a], dp[a - c] + 1)` sẽ mãi mãi giữ `dp[a] = 0` và luôn trả về 0 cho mọi `amount`!',
          en: 'Because `0` is always smaller than any positive coin count `dp[a - c] + 1`, `min(dp[a], dp[a - c] + 1)` never updates and wrongly returns `0` for every amount.',
        },
      },
    ],
    resourceIds: ['dp-patterns-guide', 'tih-dp', 'recursion-tree-viz', 'py-functools', 'vnoi-wiki'],
  },
  {
    week: 12,
    phase: 4,
    prerequisites: [6, 10, 11],
    readMinutes: 14,
    shortLabel: { vi: 'Thi thử & Tổng duyệt', en: 'Timed Mocks & Review' },
    mentalModel: {
      vi: 'Ở tuần cuối, bạn không học thêm cấu trúc mới mà rèn **phản xạ nhận diện pattern trong 3 phút đầu** từ giới hạn `n` và **kỹ năng giao tiếp có cấu trúc**. Một ứng viên trình bày mạch lạc, tự bắt được edge case khi dry-run luôn ghi điểm cao hơn người im lặng gõ code 30 phút.',
      en: 'Week 12 builds **pattern recognition inside the first 3 minutes** (starting from constraint `n`) and **structured talk-aloud execution**. Clear communication plus disciplined dry-running beats silent coding every single time.',
    },
    analogy: {
      vi: 'Giống tổng duyệt trước giờ lên sân khấu: bấm giờ nghiêm ngặt 35 phút, nói to từng quyết định như đang đứng trước interviewer thật, dọn sạch toàn bộ bài Đỏ và chuẩn bị sẵn 4 câu chuyện STAR sắc nét.',
      en: 'Like a full dress rehearsal: run a strict 35-minute clock, narrate trade-offs aloud, clear every remaining Red-queue item, and rehearse 4 crisp STAR behavioral stories.',
    },
    diagramCaption: {
      vi: 'Phân bổ chuẩn 35 phút cho một bài Medium: Hỏi rõ (0–5) → Brute & Pattern (5–10) → Code Python (10–25) → Dry-run (25–32) → Big-O (32–35).',
      en: 'Ideal 35-minute Medium pacing: Clarify (0–5) → Brute & Pattern (5–10) → Code (10–25) → Dry-run (25–32) → Big-O (32–35).',
    },
    whenToUse: [
      {
        signal: { vi: 'Phút 0–5: Mới đọc xong đề bài', en: 'Minutes 0–5: Reading the prompt' },
        pattern: 'Clarify & Examples',
        complexity: '5 min',
        why: { vi: 'Chốt kích thước n, số âm, trùng lặp, đồ thị có chu trình không.', en: 'Pin down n, negatives, duplicates, cycles, and empty cases.' },
      },
      {
        signal: { vi: 'Phút 5–10: Chọn hướng tối ưu', en: 'Minutes 5–10: Locking approach' },
        pattern: 'Brute → Signal → Optimal',
        complexity: '5 min',
        why: { vi: 'Nói brute force trước để tự lộ ra nút thắt cần loại bỏ.', en: 'Brute force exposes the exact bottleneck to eliminate.' },
      },
      {
        signal: { vi: 'Phút 10–25: Triển khai code sạch', en: 'Minutes 10–25: Clean coding' },
        pattern: 'Narrate & Modularize',
        complexity: '15 min',
        why: { vi: 'Vừa gõ vừa giải thích bất biến chính; đặt tên biến rõ nghĩa.', en: 'Narrate invariants as you write readable, idiomatic Python.' },
      },
      {
        signal: { vi: 'Phút 25–35: Kiểm chứng & Big-O', en: 'Minutes 25–35: Verify & Analyze' },
        pattern: 'Manual Dry-Run + Trade-offs',
        complexity: '10 min',
        why: { vi: 'Chạy tay tối thiểu 1 case thường + 1 edge case trước khi chốt.', en: 'Trace a happy path plus boundary inputs before declaring done.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Kịch bản talk-aloud 35 phút chuẩn phỏng vấn Python', en: '35-Minute Interview Talk-Aloud Script' },
      code: `# Stage 1 (0–5 min) — Clarify constraints & edge cases
#   "Can the input be empty, contain duplicates, or negative values?
#    What is the upper bound on n? Can I mutate the input in place?"
#
# Stage 2 (5–10 min) — Brute force -> Constraint clue -> Optimal
#   "A brute-force nested check takes O(n^2) time, O(1) space.
#    Since n can reach 10^5, I need O(n) or O(n log n).
#    Looking at the repeated lookup / range rule, I'll use <Pattern>."
#
# Stage 3 (10–25 min) — Clean Python implementation (ask to proceed first!)
#   Write helper names cleanly; state loop invariants aloud as you code.
#
# Stage 4 (25–32 min) — Manual dry-run checklist
#   Trace 1) typical example  2) empty / single element  3) duplicates / boundary
#
# Stage 5 (32–35 min) — Complexity & follow-ups
#   "Time is O(...), extra space is O(...) excluding output.
#    If memory is tight / data streams in, I would adapt it using..."`,
    },
    dryRun: {
      input: 'Phiên Mock 35 phút với bài Medium ẩn nhãn chủ đề',
      steps: [
        { vi: 'Bật timer 35p, KHÔNG nhìn tag Pattern hoặc gợi ý trước phút 18.', en: 'Start 35m timer; keep pattern tags and hints hidden until minute 18.' },
        { vi: 'Phút 0–5: viết ra 2 ví dụ tự nghĩ (có edge case) và đọc to ràng buộc `n`.', en: 'Min 0–5: write 2 custom examples (including edge case) and check `n`.' },
        { vi: 'Phút 25–32: dùng bảng giá trị biến để chạy tay từng dòng code trước khi bấm Run.', en: 'Min 25–32: trace a variable state table line by line before hitting Run.' },
      ],
      output: 'Hoàn thành mạch lạc, tự tin dưới áp lực thời gian thật',
    },
    pitfalls: [
      { vi: 'Vừa đọc xong đề đã lao vào gõ code mà chưa thống nhất hướng giải với interviewer.', en: 'Jumping into code before aligning on constraints and approach with the interviewer.' },
      { vi: 'Im lặng hoàn toàn khi bị kẹt ở phút 15 thay vì nói to 2 giả thuyết đang kiểm tra để interviewer gợi ý.', en: 'Freezing silently at minute 15 instead of narrating trade-offs so the interviewer can nudge you.' },
      { vi: 'Ôn lại bài Đỏ bằng cách đọc thuộc lòng code đáp án thay vì tự gõ lại từ màn hình trắng.', en: 'Reviewing Red problems by re-reading memorized solutions instead of re-solving from a blank editor.' },
      { vi: 'Nói chuyện hành vi (behavioral) lan man toàn "em/team em làm" mà thiếu phần `Action` cá nhân và số liệu `Result`.', en: 'Giving vague "we did X" behavioral answers without clear personal `Action` and measurable `Result`.' },
    ],
    deepDiveSections: [
      {
        id: 'w12-constraints',
        title: {
          vi: 'Đọc ngược Big-O & Pattern từ giới hạn kích thước `n`',
          en: 'Reverse-Engineering Big-O & Pattern from Constraints `n`',
        },
        explanation: {
          vi: 'Giới hạn `n` trong đề bài thực chất là một "mật mã gợi ý" hợp pháp mà tác giả luôn để lại. Máy chấm thông thường xử lý ổn định khoảng ~10⁷–10⁸ phép toán cơ bản mỗi giây (với Python an toàn hơn là ~10⁶–10⁷). Chỉ cần liếc dòng `1 <= n <= ...` ở cuối đề là bạn loại ngay được 80% hướng sai trước khi tốn thời gian suy nghĩ.',
          en: 'The constraint `n` at the bottom of a prompt is a legitimate roadmap to the intended complexity. Standard judges comfortably handle ~10⁷–10⁸ simple ops (aim for ~10⁶–10⁷ in Python). Reading `n` first eliminates 80% of dead-end approaches before you spend a single minute designing.',
        },
        bullets: [
          {
            vi: 'Từ khóa → Sliding Window / Two Pointers: "contiguous subarray", "longest/shortest substring", "sorted array", "in-place".',
            en: 'Keywords → Sliding Window / Two Pointers: "contiguous subarray", "longest/shortest substring", "sorted array", "in-place".',
          },
          {
            vi: 'Từ khóa → Binary Search on Answer: "minimize the maximum", "maximize the minimum", "minimum capacity/speed to finish in H hours".',
            en: 'Keywords → Binary Search on Answer: "minimize the maximum", "maximize the minimum", "smallest feasible speed/capacity".',
          },
          {
            vi: 'Từ khóa → Graph / Topo / DSU: "prerequisites / build order" (Kahn), "connected components / redundant edge" (DSU), "shortest steps/minutes" (BFS/Dijkstra).',
            en: 'Keywords → Graph / Topo / DSU: "prerequisites" (Kahn), "connected groups / redundant edge" (DSU), "minimum steps/time" (BFS/Dijkstra).',
          },
          {
            vi: 'Từ khóa → DP: "count number of ways", "minimum cost to reach end", "can partition into subset", khi Greedy thất bại với phản ví dụ nhỏ.',
            en: 'Keywords → DP: "count number of ways", "min/max cost", "partition subset", or whenever a greedy rule breaks on a small counterexample.',
          },
        ],
        keyInsight: {
          vi: 'Nếu `n <= 20`, hãy nghĩ tới Backtracking; nếu `n == 10⁵`, O(n²) chắc chắn TLE — chỉ tập trung vào O(n) hoặc O(n log n).',
          en: 'When `n <= 20`, think Backtracking; when `n == 10⁵`, discard O(n²) immediately and target O(n) or O(n log n).',
        },
        complexityTable: [
          {
            operation: 'n <= 12',
            average: 'O(n!)',
            worst: 'Permutations / TSP',
            note: { vi: 'Backtracking liệt kê hoán vị, N-Queens, vét cạn hoàn toàn.', en: 'Permutations, N-Queens, exhaustive backtracking.' },
          },
          {
            operation: 'n <= 20–25',
            average: 'O(2ⁿ)',
            worst: 'Subsets / Bitmask',
            note: { vi: 'Backtracking chọn/bỏ, tổ hợp, Meet-in-the-middle hoặc Bitmask DP.', en: 'Subsets, choose/skip DFS, combination search, or bitmask DP.' },
          },
          {
            operation: 'n <= 500',
            average: 'O(n³)',
            worst: '3D DP / Floyd-Warshall',
            note: { vi: '3 vòng lặp lồng nhau, Interval DP cơ bản, nhân ma trận.', en: 'Interval DP, Floyd-Warshall, small triple-loop checks.' },
          },
          {
            operation: 'n <= 5,000',
            average: 'O(n²)',
            worst: '2D DP / Nested Loops',
            note: { vi: 'So sánh mọi cặp, LCS / Edit Distance, lưới nhỏ.', en: '2D string/grid DP (LCS, Edit Distance) or pairwise scans.' },
          },
          {
            operation: 'n <= 10⁵',
            average: 'O(n log n)',
            worst: 'Sort / Heap / BS / D&C',
            note: { vi: 'Merge Intervals, Dijkstra, Top-K Heap, Binary Search on Answer.', en: 'Sorting, Intervals, Heaps, Dijkstra, Binary Search on Answer.' },
          },
          {
            operation: 'n <= 10⁶',
            average: 'O(n)',
            worst: 'Hash / Window / Stack',
            note: { vi: 'HashMap, Two Pointers, Sliding Window, Monotonic Stack, BFS/DFS, 1D DP.', en: 'HashMap, Two Pointers, Sliding Window, Monotonic Stack, 1D DP, BFS/DFS.' },
          },
          {
            operation: 'n > 10⁸',
            average: 'O(log n) / O(1)',
            worst: 'Binary Search / Math',
            note: { vi: 'Không thể duyệt hết mảng! Dùng tìm kiếm nhị phân hoặc công thức toán học.', en: 'You cannot even iterate to `n` — use Binary Search, math, or bit tricks.' },
          },
        ],
      },
      {
        id: 'w12-pacing-protocol',
        title: {
          vi: 'Quy trình thực thi Talk-Aloud 5 bước trong 35 phút',
          en: 'The 35-Minute 5-Stage Talk-Aloud Execution Protocol',
        },
        explanation: {
          vi: 'Rất nhiều ứng viên giỏi thuật toán vẫn trượt vòng phỏng vấn vì quản lý thời gian kém: tốn 20 phút nghĩ tối ưu trong im lặng, gõ vội 10 phút đầy lỗi biên và hết giờ trước khi test. Hãy tập quy trình 5 giai đoạn cố định này cho mọi buổi mock — và đặc biệt chuẩn bị sẵn phương án cứu nguy nếu bị kẹt ở phút 15.',
          en: 'Strong problem-solvers still fail interviews from poor pacing: 20 silent minutes chasing perfection, 10 rushed minutes coding bugs, zero testing. Drill this fixed 5-stage protocol in every mock — including an explicit rescue playbook when stuck at minute 15.',
        },
        bullets: [
          {
            vi: '0–5 phút (Clarify): nhắc lại đề bằng lời mình, hỏi input rỗng/âm/trùng lặp/sorted chưa, viết 1 ví dụ ngắn.',
            en: '0–5 min (Clarify): restate the prompt, verify empty/negative/duplicate/sorted assumptions, walk through one small example.',
          },
          {
            vi: '5–10 phút (Brute → Optimal): trình bày hướng ngây thơ + Big-O, chỉ ra phép tính bị lặp rồi đề xuất pattern tối ưu. Đừng code khi interviewer chưa gật đầu!',
            en: '5–10 min (Brute → Optimal): state brute force + Big-O, name the redundant work, propose the optimal pattern, and wait for green light before coding.',
          },
          {
            vi: 'Kịch bản cứu nguy khi kẹt ở phút 15: ĐỪNG im lặng! Hãy nói: "Hiện em đang có brute force O(n²), nút thắt nằm ở chỗ tìm kiếm lại đoạn `[l..r]`. Em đang phân vân giữa Hash Map và Heap — anh/chị thấy hướng nào sát với kỳ vọng không ạ?" Hoặc thử giải tay bài cực nhỏ (`n = 3`), hoặc đổi cấu trúc dữ liệu quen thuộc (Sort / HashMap / Heap / Stack / BFS).',
            en: 'Minute-15 Rescue Playbook: break silence immediately — say "My brute force is O(n²); the bottleneck is repeatedly scanning `[l..r]`. I am weighing a Hash Map vs a Min-Heap." Try a tiny `n = 3` trace by hand, or sweep through the toolkit checklist (Sort, Hash, Window, Stack, Heap, BFS, DP).',
          },
          {
            vi: '25–35 phút (Dry-Run + Big-O): tự đóng vai máy tính chạy tay 2 input (thường + biên), đọc lại biến sau mỗi vòng lặp rồi kết luận Time/Space (ghi rõ có tính output hay không).',
            en: '25–35 min (Dry-Run + Big-O): play human compiler on 2 tests (normal + boundary), track variable values per iteration, and state Time + extra Space explicitly.',
          },
        ],
        keyInsight: {
          vi: 'Phỏng vấn là buổi **làm việc nhóm giả lập**: nói to tư duy giúp interviewer hiểu được điểm sáng của bạn và kịp thời kéo bạn ra khỏi ngõ cụt.',
          en: 'An interview is a **simulated pairing session**: thinking aloud lets the interviewer reward your reasoning and gently steer you out of dead ends.',
        },
        codeExample: {
          title: { vi: 'Annotated Mock Checklist (mẫu câu Việt / Anh tự thực hành)', en: 'Annotated Mock Script & Dry-Run Checklist' },
          complexity: '35-min strict timebox',
          code: `# [00:00 - 05:00] CLARIFY
#   VI: "Cho em hỏi mảng có thể rỗng, có số âm hay phần tử trùng không ạ?"
#   EN: "Just to confirm: can the input be empty, negative, or contain duplicates?"
#
# [05:00 - 10:00] APPROACH & TRADE-OFF
#   VI: "Cách đơn giản nhất là 2 vòng lặp O(n^2). Vì n <= 10^5, em sẽ dùng <Pattern>
#        để giảm xuống O(n) với O(n) bộ nhớ phụ. Hướng này ổn chưa ạ để em bắt đầu code?"
#   EN: "A naive nested loop is O(n^2). Given n <= 10^5, <Pattern> drops this to O(n)
#        time / O(n) space. Does this approach sound good before I code?"
#
# [15:00 STUCK? RESCUE TRIGGER]
#   VI: "Em đang bị kẹt ở chỗ <bottleneck>. Em thử xét ví dụ nhỏ n=3 trước nhé..."
#   EN: "I'm stuck on <bottleneck>; let me trace a tiny n=3 case and check if sorting helps."
#
# [25:00 - 32:00] DRY-RUN CHECKLIST
#   [ ] Empty / None input         [ ] Single element (n = 1)
#   [ ] All duplicates / ties      [ ] Off-by-one (< vs <=, r - l + 1)
#   [ ] Loop termination (lo < hi) [ ] Return type matches prompt
#
# [32:00 - 35:00] FINAL BIG-O
#   VI: "Thuật toán chạy O(...) thời gian và O(...) bộ nhớ phụ (chưa tính output)."
#   EN: "Final complexity: O(...) time and O(...) auxiliary space."`,
        },
      },
      {
        id: 'w12-red-star',
        title: {
          vi: 'Dọn sạch hàng đợi Đỏ (Red-Queue) & 4 câu chuyện STAR cho Fresher',
          en: 'Red-Queue Clearance & STAR Behavioral Framing',
        },
        explanation: {
          vi: 'Tuần 12 là lúc biến mọi bài từng làm bạn lúng túng thành phản xạ vững chắc. Đừng ôn bằng cách đọc lướt lời giải cũ (ảo giác thành thạo — illusion of competence). Đồng thời, ở vòng fresher, 30–40% điểm đánh giá đến từ vòng Behavioral: hãy chuẩn bị đúng 4 câu chuyện thật từ đồ án, thực tập hoặc hackathon và kể theo khung **STAR** (Situation → Task → Action → Result) trong dưới 2 phút mỗi câu.',
          en: 'Week 12 turns past stumbling blocks into reliable muscle memory. Never review Red problems by passively skimming old solutions (illusion of competence). And remember: behavioral fit often decides tie-breaks for freshers — prepare 4 authentic university, internship, or hackathon stories using **STAR** (Situation → Task → Action → Result), each under 2 minutes.',
        },
        bullets: [
          {
            vi: 'Quy trình xóa bài Đỏ chủ động (Active Recall): mở đề trên màn hình trắng → ghi 1 dòng "Pattern trigger" trong 2 phút → tự gõ code lại không nhìn gợi ý → giải xong mới đổi màu Đỏ → Vàng/Xanh.',
            en: 'Active Red-Queue protocol: open a blank editor → write the 1-line pattern trigger inside 2 minutes → code from scratch with zero peeks → only downgrade Red → Yellow/Green after a clean pass.',
          },
          {
            vi: 'Story 1 — Vượt thử thách kỹ thuật (Debugging / Learning fast): bug khó hoặc công nghệ mới bạn tự đào sâu xử lý trong đồ án/thực tập và kết quả đo được (latency, bug rate, điểm).',
            en: 'STAR #1 — Hard Technical Challenge: a tricky bug or unfamiliar stack you learned quickly, emphasizing your debugging method and measurable outcome.',
          },
          {
            vi: 'Story 2 — Bất đồng / làm việc nhóm (Collaboration / Conflict): lần bất đồng chọn kiến trúc/phân chia task với teammate và cách bạn lắng nghe, đưa số liệu để thống nhất.',
            en: 'STAR #2 — Collaboration & Disagreement: a design or scope conflict with a teammate and how you used evidence and empathy to align.',
          },
          {
            vi: 'Story 3 — Áp lực deadline / ưu tiên (Ownership & Ambiguity): dự án sát hạn hoặc yêu cầu mơ hồ — bạn chủ động cắt scope thế nào để kịp ship phần lõi.',
            en: 'STAR #3 — Tight Deadline / Ambiguity: cutting scope cleanly and communicating early to ship the core deliverable on time.',
          },
          {
            vi: 'Story 4 — Thất bại & bài học (Mistake & Growth): một lần chọn sai thiết kế hoặc đẩy lỗi lên môi trường test, bạn chịu trách nhiệm và thêm rào chắn (unit test, checklist) nào để không tái phạm.',
            en: 'STAR #4 — Mistake & Lesson Learned: owning a real error honestly and describing the concrete safeguard (tests, review step) you added afterward.',
          },
        ],
        keyInsight: {
          vi: 'Tỷ lệ vàng của câu trả lời STAR: **S (15%) · T (15%) · A (55% — luôn dùng "tôi/em") · R (15% — gắn con số hoặc bài học rõ ràng)**.',
          en: 'Golden STAR ratio: **S (15%) · T (15%) · A (55% — speak in "I", not "we") · R (15% — concrete metric or lesson)**.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w12-q1',
        quote: {
          vi: 'Đừng bao giờ im lặng hoàn toàn khi code phỏng vấn: luôn nhắc lại đề, hỏi rõ giả định, nói giải pháp brute force trước khi tối ưu và tự chạy tay các trường hợp biên trước khi kết luận xong.',
          en: 'Always clarify the question and edge cases, state the brute-force approach and its complexity before optimizing, think out loud while coding, and walk through test cases afterward.',
        },
        takeaway: {
          vi: 'Bám đúng 5 giai đoạn 35 phút trong mọi buổi mock để phản xạ này trở thành thói quen tự nhiên lúc vào phòng thi thật.',
          en: 'Run the exact 5-stage 35-minute cadence in mocks until clarifying, narrating, and dry-running become automatic.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Coding Interview Prep Guide',
        url: 'https://www.techinterviewhandbook.org/coding-interview-prep/',
        resourceId: 'tih-coding',
      },
      {
        id: 'w12-q2',
        quote: {
          vi: 'Dùng khung STAR (Situation, Task, Action, Result) để giữ câu chuyện hành vi súc tích, và dành phần lớn thời gian cho Action — chính những hành động cụ thể của bạn mới chứng minh năng lực lặp lại được.',
          en: 'Structure answers with the STAR format — Situation, Task, Action, Result — and put the heaviest emphasis on Action, because repeatable behaviors are what interviewers evaluate.',
        },
        takeaway: {
          vi: 'Viết sẵn 4 câu chuyện STAR dưới dạng gạch đầu dòng và đọc to đúng 90–120 giây mỗi câu thay vì học thuộc lòng văn xuôi.',
          en: 'Outline your 4 STAR stories as bullet points and practice delivering each naturally in 90–120 seconds instead of reciting scripts.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Behavioral Interviews & STAR Framework',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
        resourceId: 'tih-behavioral',
      },
      {
        id: 'w12-q3',
        quote: {
          vi: 'Giải bài một mình trong im lặng khác xa với trả lời phỏng vấn thật. Thực hành phỏng vấn thử với người thật dưới đồng hồ đếm ngược là cách nhanh nhất để triệt tiêu cảm giác khớp.',
          en: 'Solving problems alone in silence is very different from a live interview. Practicing timed peer mock interviews exposes communication gaps before the real hiring loop.',
        },
        takeaway: {
          vi: 'Hoàn thành ít nhất 2–3 buổi mock nói to (với bạn bè hoặc trên Pramp) trước ngày phỏng vấn đầu tiên.',
          en: 'Complete at least 2–3 live talk-aloud mock sessions with a peer or on Pramp before your first real technical round.',
        },
        sourceName: 'Pramp',
        articleTitle: 'Peer Mock Interviews',
        url: 'https://www.pramp.com/',
        resourceId: 'pramp',
      },
    ],
    miniQuiz: [
      {
        id: 'w12-quiz-1',
        question: {
          vi: 'Đề bài có ràng buộc `1 <= n <= 10⁵` và yêu cầu tìm cặp chỉ số hoặc đoạn con dài nhất. Hướng nào bạn nên loại bỏ ngay trong 10 giây đầu?',
          en: 'A prompt states `1 <= n <= 10⁵` and asks for the best pair or longest subarray. Which time complexity must you reject immediately?',
        },
        answer: {
          vi: 'Loại ngay **O(n²)** (~10¹⁰ phép toán → chắc chắn TLE trên Python). Hãy nhắm thẳng tới **O(n)** (HashMap / Two Pointers / Sliding Window / Prefix Sum) hoặc **O(n log n)** (Sort / Heap / Binary Search).',
          en: 'Reject **O(n²)** immediately (~10¹⁰ operations guarantees TLE in Python). Target **O(n)** (HashMap / Window / Two Pointers) or **O(n log n)** (Sort / Heap / Binary Search).',
        },
      },
      {
        id: 'w12-quiz-2',
        question: {
          vi: 'Bạn đang mock tới phút 15 và vẫn chưa nghĩ ra giải pháp O(n), bạn nên làm gì để không mất điểm nặng?',
          en: 'You hit minute 15 of a live interview and still haven’t found the O(n) trick. What is the best move?',
        },
        answer: {
          vi: 'Nói to nút thắt của hướng brute force O(n²), chia sẻ 1–2 hướng đang cân nhắc (vd HashMap vs Sort), thử vẽ tay trường hợp rất nhỏ `n = 3` và giữ thái độ cởi mở đón gợi ý từ interviewer — tuyệt đối không im lặng quá 30–60 giây.',
          en: 'State the brute-force O(n²) bottleneck aloud, compare 1–2 concrete candidate patterns (e.g., HashMap vs Sort), trace a tiny `n = 3` example, and welcome hints — never go silent for over 30–60 seconds.',
        },
      },
      {
        id: 'w12-quiz-3',
        question: {
          vi: 'Trong câu chuyện hành vi theo khung STAR, phần nào quan trọng nhất và sai lầm phổ biến nhất của ứng viên fresher là gì?',
          en: 'In a STAR behavioral answer, which letter carries the most weight, and what is the most common fresher mistake?',
        },
        answer: {
          vi: '**Action (A)** quan trọng nhất (~55% thời lượng). Sai lầm lớn nhất của fresher là kể quá dài phần bối cảnh dự án (Situation) hoặc nói toàn "nhóm em làm" thay vì làm rõ quyết định và hành động cá nhân ("em làm").',
          en: '**Action (A)** matters most (~55% of the story). The most common fresher mistake is spending too long on background (`Situation`) and saying "we did X" instead of specifying their own actions ("I did X").',
        },
      },
    ],
    resourceIds: ['tih-coding', 'neetcode-roadmap', 'grind-75', 'pramp', 'tih-behavioral'],
  },
];
