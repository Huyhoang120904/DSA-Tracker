import { defineWeek, type DsaLesson } from '@/content/schema';

export const week10 = defineWeek<DsaLesson>({
  week: 10,
  phase: 3,
  title: {
    vi: 'Đồ thị — Lưới & Duyệt BFS/DFS',
    en: 'Graphs — Grids & Traversal',
  },
  subtitle: {
    vi: 'Mô hình hóa ma trận và mạng lưới bằng danh sách kề kết hợp BFS/DFS.',
    en: 'Model matrices and networks as adjacency lists with BFS/DFS.',
  },
  shortLabel: {
    vi: 'Đồ thị — Lưới & BFS',
    en: 'Graphs — Grids & BFS',
  },
  topicKey: 'Graphs',
  focusPatterns: ['Grid Flood-Fill DFS', 'Multi-Source BFS', 'Graph Cloning Map', 'Border-Inward Traversal'],
  prerequisites: [6],
  mindmap: { cx: 470, y: 566 },
  resourceIds: ['graph-study-guide', 'tih-graph', 'visualgo', 'vnoi-wiki', 'py-collections'],
  capsule: {
    title: {
      vi: 'HTTP, REST & Mã trạng thái (Status Codes)',
      en: 'HTTP, REST & Status Codes',
    },
    category: 'Networks',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Các phương thức HTTP và tính idempotent: GET, POST, PUT, PATCH, DELETE.',
        en: 'HTTP methods & idempotency: GET, POST, PUT, PATCH, DELETE.',
      },
      {
        vi: 'Mã status hay hỏi: 200, 201, 204, 301/302, 400, 401 vs 403, 404, 409, 429, 500, 502/503.',
        en: 'Key status codes: 200, 201, 204, 301/302, 400, 401 vs 403, 404, 409, 429, 500, 502/503.',
      },
      {
        vi: 'Cookie/Session vs JWT stateless; khái niệm CORS preflight.',
        en: 'Cookies/Sessions vs stateless JWT; CORS preflight basics.',
      },
      {
        vi: 'HTTP/1.1 keep-alive vs HTTP/2 multiplexing vs HTTPS (bắt tay TLS tổng quan).',
        en: 'HTTP/1.1 keep-alive vs HTTP/2 multiplexing vs HTTPS (TLS handshake overview).',
      },
    ],
    interviewPrompt: {
      vi: 'Phân biệt 401 và 403, và vì sao PUT là idempotent trong khi POST thì không?',
      en: 'What is the difference between 401 and 403, and why is PUT idempotent while POST is not?',
    },
    resourceIds: ['mdn-http'],
  },
  theory: {
    readMinutes: 16,
    diagramKey: 9,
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
        signal: {
          vi: 'Đếm số hòn đảo / diện tích vùng liên thông trên lưới',
          en: 'Count islands or connected component area',
        },
        pattern: 'Grid Flood-Fill DFS',
        complexity: 'O(R·C) / O(R·C)',
        why: {
          vi: 'Gặp ô `1` chưa thăm → cộng 1 đảo và đánh chìm cả cụm.',
          en: 'Increment count once and mark the entire component.',
        },
      },
      {
        signal: {
          vi: 'Đường đi ngắn nhất không trọng số / ít bước nhất trên lưới',
          en: 'Unweighted shortest path or fewest steps on a grid',
        },
        pattern: 'Layer-by-Layer BFS',
        complexity: 'O(R·C) / O(R·C)',
        why: {
          vi: 'FIFO đảm bảo lần đầu chạm đích luôn là khoảng cách nhỏ nhất.',
          en: 'FIFO guarantees the first arrival at the target is minimal.',
        },
      },
      {
        signal: {
          vi: 'Thời gian ngắn nhất lan truyền từ nhiều điểm cùng lúc (Rotting Oranges)',
          en: 'Shortest distance/time from multiple sources simultaneously',
        },
        pattern: 'Multi-Source BFS',
        complexity: 'O(R·C) / O(R·C)',
        why: {
          vi: 'Nạp TẤT CẢ điểm bắt đầu vào `deque` ở T=0 trước vòng while.',
          en: 'Seed ALL initial sources into `deque` at T=0 before looping.',
        },
      },
      {
        signal: {
          vi: 'Sao chép đồ thị có chu trình hoặc chuyển đổi cấu trúc node',
          en: 'Deep-clone a graph containing cycles',
        },
        pattern: 'HashMap Clone Map',
        complexity: 'O(V+E) / O(V)',
        why: {
          vi: 'Ánh xạ `old_node -> new_node` trước khi duyệt hàng xóm để phá chu trình.',
          en: 'Register `old -> new` clone before recursing on neighbors to break cycles.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Multi-Source BFS trên lưới 4 hướng',
        en: 'Multi-Source Grid BFS Template',
      },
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
        {
          vi: 'T=0: queue=[(0,0)], seen={(0,0)}.',
          en: 'T=0: queue=[(0,0)], seen={(0,0)}.',
        },
        {
          vi: 'T=1: pop (0,0), đẩy (1,0) và (0,1), đánh dấu seen NGAY khi push.',
          en: 'T=1: pop (0,0), enqueue (1,0) & (0,1), marking seen on enqueue.',
        },
        {
          vi: 'T=2: lan sang (2,0), (1,1), (0,2) ở khoảng cách Manhattan = 2.',
          en: 'T=2: expands to (2,0), (1,1), (0,2) at Manhattan distance 2.',
        },
        {
          vi: 'T=3..4: tiếp tục loang tới góc (2,2); vì dùng `if q: steps += 1`, trả đúng 4 bước.',
          en: 'T=3..4: reaches (2,2); guarding `if q: steps += 1` returns exact distance 4.',
        },
      ],
      output: '4 (lan truyền theo từng lớp khoảng cách ngắn nhất)',
    },
    pitfalls: [
      {
        vi: 'Đánh dấu `visited` lúc `pop()` thay vì lúc `push()`, khiến cùng 1 ô bị đẩy vào queue hàng chục lần gây TLE/MLE.',
        en: 'Marking `visited` on pop instead of enqueue pushes duplicates and causes TLE/MLE.',
      },
      {
        vi: 'Quên kiểm tra biên `0 <= nr < R and 0 <= nc < C` dẫn đến truy cập index âm (Python tự xoay về cuối mảng!).',
        en: 'Negative indices wrap around in Python! Always assert `0 <= nr < R and 0 <= nc < C`.',
      },
      {
        vi: 'Chỉ khởi chạy DFS/BFS từ đỉnh 0 mà quên vòng lặp ngoài cho đồ thị không liên thông.',
        en: 'Launching traversal only from node 0 misses disconnected components.',
      },
      {
        vi: 'Với Python, DFS đệ quy trên lưới lớn (vd 500×500 hình rắn) dễ vượt giới hạn stack mặc định 1000 — hãy dùng BFS hoặc stack lặp.',
        en: 'Recursive DFS on a huge snake-like grid can hit Python’s default recursion limit of 1000; prefer iterative DFS or BFS.',
      },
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
            note: {
              vi: 'Duyệt kề O(deg(u)), tối ưu nhất cho BFS/DFS/Dijkstra.',
              en: 'Fast neighbor iteration O(deg(u)); default choice for BFS/DFS/Dijkstra.',
            },
          },
          {
            operation: 'Adjacency Matrix',
            average: 'Space O(V²)',
            worst: 'Edge lookup O(1)',
            note: {
              vi: 'Chỉ nên dùng khi đồ thị dày hoặc cần kiểm tra cạnh (u,v) tức thì với V nhỏ.',
              en: 'Best only for dense graphs or frequent O(1) edge checks when V is small.',
            },
          },
          {
            operation: 'Implicit Grid (R×C)',
            average: 'Space O(1) extra',
            worst: 'Neighbors O(1) (4 dirs)',
            note: {
              vi: 'Không cần lưu cạnh; dùng bộ vector `DIRS` tính tọa độ kề ngay khi duyệt.',
              en: 'Zero edge storage; compute up to 4 neighbors on the fly via `DIRS`.',
            },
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
          title: {
            vi: 'Đếm số hòn đảo với Flood-Fill DFS (an toàn recursion)',
            en: 'Number of Islands — Flood-Fill DFS (Iterative Stack)',
          },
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
          title: {
            vi: 'Đường đi ngắn nhất trong ma trận nhị phân (0=đi được, 1=tường)',
            en: 'Shortest Path in Binary Grid (Mark on Enqueue)',
          },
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
          title: {
            vi: 'Clone Graph DFS — Đăng ký `old -> new` trước khi đệ quy',
            en: 'Clone Graph DFS — Register Before Recursing',
          },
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
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w9-number-of-islands',
      day: 0,
      title: 'Number of Islands',
      difficulty: 'Medium',
      pattern: 'Grid Flood-Fill DFS/BFS',
      leetcodeNum: 200,
      leetcodeUrl: 'https://leetcode.com/problems/number-of-islands/',
      timeComplexity: 'O(m · n)',
      spaceComplexity: 'O(m · n)',
      pythonToolkit: ['set', 'collections.deque'],
      hint: {
        vi: 'Quét mọi ô. Khi gặp ô "1" chưa thăm, tăng biến đếm đảo rồi DFS/BFS đánh dấu toàn bộ khối liền kề.',
        en: 'Scan every cell. When you hit unvisited "1", increment island count and sink/mark the entire connected component.',
      },
      pythonTemplate: `def numIslands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    visited = set()

    def dfs(r: int, c: int):
        if (
            r < 0 or c < 0 or r >= rows or c >= cols
            or grid[r][c] == "0" or (r, c) in visited
        ):
            return
        visited.add((r, c))
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            dfs(r + dr, c + dc)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1" and (r, c) not in visited:
                dfs(r, c)
                count += 1
    return count`,
      edgeCases: [
        {
          vi: 'Phần tử là chuỗi "1"/"0" chứ không phải int',
          en: 'Grid elements are strings "1"/"0", not ints',
        },
        {
          vi: 'Toàn nước -> 0',
          en: 'All water -> 0',
        },
        {
          vi: 'Chỉ nối 4 hướng (không chéo)',
          en: '4-directional only (no diagonals)',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w9-max-area-island',
      day: 1,
      title: 'Max Area of Island',
      difficulty: 'Medium',
      pattern: 'Grid DFS Counting',
      leetcodeNum: 695,
      leetcodeUrl: 'https://leetcode.com/problems/max-area-of-island/',
      timeComplexity: 'O(m · n)',
      spaceComplexity: 'O(m · n)',
      pythonToolkit: ['set', 'max'],
      hint: {
        vi: 'Trả `1 + tổng 4 hướng lân cận` từ hàm DFS để đo diện tích từng hòn đảo thật gọn.',
        en: 'Return `1 + sum of 4 neighbors` from DFS to measure each connected island area cleanly.',
      },
      pythonTemplate: `def maxAreaOfIsland(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    visited = set()

    def dfs(r: int, c: int) -> int:
        if (
            r < 0 or c < 0 or r >= rows or c >= cols
            or grid[r][c] == 0 or (r, c) in visited
        ):
            return 0
        visited.add((r, c))
        return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1)

    return max((dfs(r, c) for r in range(rows) for c in range(cols)), default=0)`,
      edgeCases: [
        {
          vi: 'Toàn số 0 -> 0',
          en: 'All zeros -> 0',
        },
        {
          vi: '1 ô đất duy nhất -> 1',
          en: 'Single land cell -> 1',
        },
        {
          vi: 'Nên hỏi interviewer trước khi sửa trực tiếp grid',
          en: 'Ask interviewer before mutating input grid',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w9-clone-graph',
      day: 2,
      title: 'Clone Graph',
      difficulty: 'Medium',
      pattern: 'DFS + Old-to-Clone Hash Map',
      leetcodeNum: 133,
      leetcodeUrl: 'https://leetcode.com/problems/clone-graph/',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      pythonToolkit: ['dict', 'recursion'],
      hint: {
        vi: 'Lưu `old_to_new[node] = copy` TRƯỚC khi đệ quy sang hàng xóm để chu trình trả lại bản sao có sẵn.',
        en: 'Store `old_to_new[node] = copy` BEFORE recursing into neighbors so cycles return the existing clone instead of looping forever.',
      },
      pythonTemplate: `def cloneGraph(node):
    if not node:
        return None
    old_to_new = {}
    def dfs(curr):
        if curr in old_to_new:
            return old_to_new[curr]
        copy = Node(curr.val)
        old_to_new[curr] = copy
        for nei in curr.neighbors:
            copy.neighbors.append(dfs(nei))
        return copy
    return dfs(node)`,
      edgeCases: [
        {
          vi: 'Đồ thị rỗng node == None',
          en: 'Empty graph node is None',
        },
        {
          vi: '1 node cô lập không có hàng xóm',
          en: 'Single node with no neighbors',
        },
        {
          vi: 'Có chu trình quay lại node đầu',
          en: 'Cycles back to starting node',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w9-rotting-oranges',
      day: 3,
      title: 'Rotting Oranges',
      difficulty: 'Medium',
      pattern: 'Multi-Source Level BFS',
      leetcodeNum: 994,
      leetcodeUrl: 'https://leetcode.com/problems/rotting-oranges/',
      timeComplexity: 'O(m · n)',
      spaceComplexity: 'O(m · n)',
      pythonToolkit: ['collections.deque'],
      hint: {
        vi: 'Bỏ TẤT CẢ quả cam thối ban đầu vào hàng đợi ở phút 0, đếm `fresh`, và dừng ngay khi `fresh == 0`.',
        en: 'Seed the queue with ALL initially rotten oranges at minute 0, count `fresh`, and stop as soon as `fresh == 0`.',
      },
      pythonTemplate: `from collections import deque

def orangesRotting(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    q = deque()
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                fresh += 1
            elif grid[r][c] == 2:
                q.append((r, c))

    minutes = 0
    while q and fresh > 0:
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
        minutes += 1
    return minutes if fresh == 0 else -1`,
      edgeCases: [
        {
          vi: 'Ban đầu không có cam tươi -> 0',
          en: 'Zero fresh oranges initially -> 0',
        },
        {
          vi: 'Có cam tươi bị cô lập -> -1',
          en: 'Unreachable isolated fresh orange -> -1',
        },
        {
          vi: 'Nhớ dừng khi fresh == 0 kẻo cộng dư 1 phút',
          en: 'Stop loop when fresh == 0 to avoid extra minute',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w9-pacific-atlantic',
      day: 4,
      title: 'Pacific Atlantic Water Flow',
      difficulty: 'Medium',
      pattern: 'Reverse Border-Inward DFS',
      leetcodeNum: 417,
      leetcodeUrl: 'https://leetcode.com/problems/pacific-atlantic-water-flow/',
      timeComplexity: 'O(m · n)',
      spaceComplexity: 'O(m · n)',
      pythonToolkit: ['set'],
      hint: {
        vi: 'Đi NGƯỢC LÊN DỐC từ bờ Thái Bình Dương vào set `pac` và bờ Đại Tây Dương vào set `atl`. Đáp án là `pac & atl`.',
        en: 'Walk UPHILL from the Pacific borders into `pac` set and from the Atlantic borders into `atl` set. Answer is `pac & atl`.',
      },
      pythonTemplate: `def pacificAtlantic(heights: list[list[int]]) -> list[list[int]]:
    rows, cols = len(heights), len(heights[0])
    pac, atl = set(), set()

    def dfs(r: int, c: int, visited: set, prev_h: int):
        if (
            r < 0 or c < 0 or r >= rows or c >= cols
            or (r, c) in visited or heights[r][c] < prev_h
        ):
            return
        visited.add((r, c))
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            dfs(r + dr, c + dc, visited, heights[r][c])

    for c in range(cols):
        dfs(0, c, pac, heights[0][c])
        dfs(rows - 1, c, atl, heights[rows - 1][c])
    for r in range(rows):
        dfs(r, 0, pac, heights[r][0])
        dfs(r, cols - 1, atl, heights[r][cols - 1])

    return [[r, c] for r, c in (pac & atl)]`,
      edgeCases: [
        {
          vi: 'Chiều cao bằng nhau vẫn chảy qua được (>=)',
          en: 'Equal height neighbors allow flow (>=)',
        },
        {
          vi: 'Lưới 1×1 chảy ra cả 2 đại dương',
          en: '1×1 grid flows to both oceans',
        },
        {
          vi: 'Góc trên-phải và dưới-trái chạm cả 2 bờ',
          en: 'Top-right and bottom-left corners touch both',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w9-surrounded-regions',
      day: 5,
      title: 'Surrounded Regions',
      difficulty: 'Medium',
      pattern: 'Border-Inward Safe Marking',
      leetcodeNum: 130,
      leetcodeUrl: 'https://leetcode.com/problems/surrounded-regions/',
      timeComplexity: 'O(m · n)',
      spaceComplexity: 'O(m · n)',
      pythonToolkit: ['recursion'],
      hint: {
        vi: 'Thay vì săn vùng O bị bao vây, DFS từ các ô O sát biên đánh dấu tạm "T". Sau đó đổi O còn lại -> X và T -> O.',
        en: 'Instead of hunting surrounded O regions, DFS from border Os to temporarily mark them "T". Then flip remaining O->X and T->O.',
      },
      pythonTemplate: `def solve(board: list[list[str]]) -> None:
    rows, cols = len(board), len(board[0])

    def capture(r: int, c: int):
        if r < 0 or c < 0 or r >= rows or c >= cols or board[r][c] != "O":
            return
        board[r][c] = "T"
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            capture(r + dr, c + dc)

    for r in range(rows):
        capture(r, 0)
        capture(r, cols - 1)
    for c in range(cols):
        capture(0, c)
        capture(rows - 1, c)

    for r in range(rows):
        for c in range(cols):
            if board[r][c] == "O":
                board[r][c] = "X"
            elif board[r][c] == "T":
                board[r][c] = "O"`,
      edgeCases: [
        {
          vi: 'Mọi chữ O nối với biên phải giữ nguyên',
          en: 'All border Os stay untouched',
        },
        {
          vi: 'Lưới 2×2 không đổi gì',
          en: '2×2 grid flips nothing',
        },
        {
          vi: 'Sửa tại chỗ (in-place)',
          en: 'In-place mutation required',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w9-walls-and-gates',
      day: 5,
      title: 'Walls and Gates',
      difficulty: 'Medium',
      pattern: 'Multi-Source Shortest-Path BFS',
      leetcodeNum: 286,
      leetcodeUrl: 'https://leetcode.com/problems/walls-and-gates/',
      timeComplexity: 'O(m · n)',
      spaceComplexity: 'O(m · n)',
      pythonToolkit: ['collections.deque'],
      hint: {
        vi: 'Chạy BFS đồng thời từ TẤT CẢ các cổng (0). Đợt sóng đầu tiên chạm phòng trống (INF) đảm bảo khoảng cách ngắn nhất.',
        en: 'Start BFS simultaneously from EVERY gate (0). The first wave to reach an empty room (INF) guarantees the shortest distance.',
      },
      pythonTemplate: `from collections import deque

def wallsAndGates(rooms: list[list[int]]) -> None:
    INF = 2147483647
    rows, cols = len(rooms), len(rooms[0])
    q = deque()
    for r in range(rows):
        for c in range(cols):
            if rooms[r][c] == 0:
                q.append((r, c))

    dist = 0
    while q:
        dist += 1
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and rooms[nr][nc] == INF:
                    rooms[nr][nc] = dist
                    q.append((nr, nc))`,
      edgeCases: [
        {
          vi: 'Phòng không có đường tới giữ nguyên INF',
          en: 'Unreachable room stays INF',
        },
        {
          vi: 'Tường (-1) chặn đường đi',
          en: 'Walls (-1) block traversal',
        },
        {
          vi: 'Không có cổng nào',
          en: 'No gates present',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w9-word-ladder',
      day: 6,
      title: 'Word Ladder',
      difficulty: 'Hard',
      pattern: 'Wildcard Pattern Graph BFS',
      leetcodeNum: 127,
      leetcodeUrl: 'https://leetcode.com/problems/word-ladder/',
      timeComplexity: 'O(N · L²)',
      spaceComplexity: 'O(N · L²)',
      pythonToolkit: ['collections.defaultdict', 'collections.deque'],
      hint: {
        vi: 'Gom trước các từ theo mẫu wildcard như `h*t`, `*ot`, `ho*` để tìm hàng xóm nhanh rồi chạy BFS ngắn nhất.',
        en: 'Pre-bucket words by wildcard patterns like `h*t`, `*ot`, `ho*` for fast neighbor lookup, then run shortest-path BFS.',
      },
      pythonTemplate: `from collections import defaultdict, deque

def ladderLength(beginWord: str, endWord: str, wordList: list[str]) -> int:
    if endWord not in wordList:
        return 0
    nei = defaultdict(list)
    for word in wordList:
        for i in range(len(word)):
            nei[word[:i] + "*" + word[i + 1 :]].append(word)

    visited = {beginWord}
    q = deque([beginWord])
    steps = 1
    while q:
        for _ in range(len(q)):
            word = q.popleft()
            if word == endWord:
                return steps
            for i in range(len(word)):
                pat = word[:i] + "*" + word[i + 1 :]
                for nxt in nei[pat]:
                    if nxt not in visited:
                        visited.add(nxt)
                        q.append(nxt)
        steps += 1
    return 0`,
      edgeCases: [
        {
          vi: 'endWord không có trong wordList -> 0',
          en: 'endWord not in wordList -> 0',
        },
        {
          vi: 'beginWord không nằm trong wordList',
          en: 'beginWord is not in wordList',
        },
        {
          vi: 'Đồ thị từ bị ngắt kết nối -> 0',
          en: 'Disconnected word graph -> 0',
        },
      ],
    },
  ],
});
