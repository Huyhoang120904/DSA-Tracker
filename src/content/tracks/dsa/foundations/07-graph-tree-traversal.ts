import type { FoundationTopic } from '@/content/schema';

export const foundation07: FoundationTopic = {
  id: 'dsa-f-graph-tree-traversal',
  order: 7,
  readMinutes: 26,
  badge: { vi: 'Nền tảng 07', en: 'Foundation 07' },
  shortTitle: { vi: 'BFS & DFS', en: 'Graph Traversal' },
  title: {
    vi: 'Nguyên lý duyệt Cây & Đồ thị (BFS, DFS & Phát hiện chu trình)',
    en: 'Graph & Tree Traversal Primitives (BFS, DFS & Cycle Detection)',
  },
  summary: {
    vi: 'Hiểu sâu BFS level-order + chứng minh đường đi ngắn nhất không trọng số, tại sao đánh dấu `visited` lúc POP làm phình hàng đợi trùng lặp, DFS pre/in/post-order, phát hiện chu trình 3 màu (directed) vs parent guard (undirected), so sánh adj list `O(V+E)` vs matrix `O(V^2)`, và cầu nối Kahn Topo Sort.',
    en: 'Master BFS level-order and its unweighted shortest-path proof, prove why pop-time `visited` marking causes duplicate queue blow-up vs enqueue-time, DFS pre/in/post-order, 3-color cycle detection vs undirected parent guard, adj-list `O(V+E)` vs matrix `O(V^2)`, and Kahn topological sort preview.',
  },
  whyItMatters: {
    vi: 'Cây, lưới ma trận 2D, mạng xã hội, phụ thuộc build package, lịch học môn tiên quyết — tất cả đều là đồ thị. Nắm vững đúng bất biến `visited` và 3-color DFS sẽ giúp bạn giải sạch hầu hết bài Medium/Hard về đồ thị trong chưa tới 15 phút.',
    en: 'Trees, 2D grids, dependency graphs, and shortest-hop routing are all graphs. Mastering enqueue-time `visited` and 3-color cycle detection eliminates the nastiest traversal bugs before they happen.',
  },
  concepts: [
    {
      heading: {
        vi: '1. BFS & Chứng minh đường đi ngắn nhất (kèm bẫy đánh dấu `visited` lúc POP)',
        en: '1. BFS shortest-path proof & why pop-time `visited` blows up',
      },
      explanation: {
        vi: 'BFS mở rộng theo từng lớp khoảng cách từ nguồn `s` bằng hàng đợi FIFO (`deque`). **Bất biến lớp:** tại mọi thời điểm trong queue chỉ tồn tại các node ở khoảng cách `d` và `d + 1` (đơn điệu!). Nhờ đó node đầu tiên chạm tới đích `t` **chắc chắn có khoảng cách ngắn nhất** trên đồ thị không trọng số (hoặc mọi cạnh đều bằng nhau).',
        en: 'BFS expands layer-by-layer with a FIFO `deque`. **Queue monotonicity invariant:** the queue contains only nodes at distance `d` followed by `d + 1`. Thus the first time BFS reaches target `t`, it is **guaranteed optimal** on unweighted graphs.',
      },
      bullets: [
        {
          vi: '**Chứng minh quy nạp:** Lớp `0` chỉ có `{s}` (`dist = 0`). Giả sử mọi node lớp `≤ d` đã được thăm với khoảng cách đúng; mọi cạnh đi ra từ lớp `d` chỉ chạm node đã thăm (`≤ d`) hoặc node chưa thăm có đường đi ngắn nhất đúng bằng `d + 1` (không thể `< d + 1` vì đã duyệt hết lớp `≤ d`).',
          en: '**Inductive proof:** Layer `0` holds `{s}`. Assuming layers `≤ d` hold exact shortest distances, any unvisited neighbor of layer `d` cannot have distance `≤ d` (otherwise already visited), so its true shortest distance is exactly `d + 1`.',
        },
        {
          vi: '**Bẫy đánh dấu `visited` lúc POP (phân biệt rõ 2 trường hợp):** Nếu thêm `visited.add(u)` **sau `popleft()`**: (a) **có** kiểm tra `if u in visited: continue` thì mỗi đỉnh vẫn chỉ mở rộng 1 lần, nhưng hàng đợi vẫn bị đẩy trùng tới **`O(E)`** phần tử (rất tệ trên đồ thị dày `E = V²` so với **`O(V)`** khi đánh dấu lúc enqueue!); (b) **không có** bước bỏ qua sẽ mở rộng lặp lại các bản sao → **bùng nổ mũ** (`O(2^k)` trên chuỗi hình thoi / lưới)!',
          en: '**Pop-time `visited` blow-up (two distinct cases):** Marking `visited.add(u)` **after `popleft()`**: (a) **with** `if u in visited: continue`, each vertex expands once yet the queue still accumulates up to **`O(E)`** duplicate pushes (bad on dense graphs `E = V²` vs **`O(V)`** at enqueue time); (b) **without** that skip guard, duplicate copies re-expand repeatedly → **exponential blow-up** (`O(2^k)` on chained diamonds/grids)!',
        },
        {
          vi: '**Quy tắc vàng:** LUÔN gọi `visited.add(v)` **ngay tại lúc enqueue** `q.append(v)`! Khi đó mỗi đỉnh được đẩy và lấy ra **đúng 1 lần**, đảm bảo chặt `O(V + E)` time và `O(V)` queue space!',
          en: '**Iron rule:** ALWAYS mark `visited.add(v)` **at enqueue time**, right before `q.append(v)`. Every vertex enters and leaves the queue **at most once**, strictly guaranteeing `O(V + E)` time and `O(V)` space!',
        },
      ],
    },
    {
      heading: {
        vi: '2. DFS & Phát hiện chu trình: 3-Color (Directed) vs Parent Guard (Undirected)',
        en: '2. DFS & Cycle Detection: 3-Color (Directed) vs Parent Guard (Undirected)',
      },
      explanation: {
        vi: 'Cây không có chu trình nên DFS chỉ cần gọi `dfs(child)`. Đồ thị tổng quát có chu trình, nên phải phân biệt rõ đồ thị **có hướng** vs **vô hướng**!',
        en: 'Trees are acyclic; general graphs can loop forever. Cycle detection rules differ sharply between **undirected** and **directed** graphs!',
      },
      bullets: [
        {
          vi: '**Vô hướng (Parent Guard):** Mỗi cạnh `(u, v)` lưu cả 2 chiều `u→v` và `v→u`. Khi từ `u` gặp hàng xóm `v` đã thăm và `v != parent` → có **chu trình**! (Đừng quên vòng lặp ngoài `for u in range(V)` để quét mọi thành phần liên thông!)',
          en: '**Undirected (Parent Guard):** Every edge appears twice (`u↔v`). Reaching a visited neighbor `v != parent` proves a **cycle**. Always wrap in an outer loop over all `V` vertices for disconnected components.',
        },
        {
          vi: '**Có hướng (3-Color DFS — `0/1/2`):** Đánh dấu 2 trạng thái (`visited` boolean) là **SAI** trên đồ thị có hướng (vì cấu trúc hình thoi `A→B→D` và `A→C→D` chạm lại `D` đã xong, không phải chu trình!). Phải dùng 3 màu: `0 = WHITE (chưa thăm)`, `1 = GRAY (đang trên call stack hiện tại)`, `2 = BLACK (đã duyệt xong hoàn toàn)`. Gặp cạnh tới đỉnh **`GRAY` (`1`)** = back-edge = **CHU TRÌNH**!',
          en: '**Directed (3-Color DFS — `0/1/2`):** A 2-state boolean wrongly flags diamonds (`A→B→D, A→C→D`) as cycles! Use 3 states: `0 = WHITE (unvisited)`, `1 = GRAY (active on call stack)`, `2 = BLACK (completely finished)`. Only an edge to a **`GRAY` (`1`)** vertex is a back-edge proving a **cycle**!',
        },
        {
          vi: '**Phân loại 4 loại cạnh DFS (`Tree`, `Back`, `Forward`, `Cross`):** Dùng dấu thời gian `tin[u]` (vào) / `tout[u]` (ra): cạnh `u→v` là **Back** (`v` đang `GRAY`, tổ tiên hiện tại), **Forward** (`v` `BLACK` và `tin[u] < tin[v]`), **Cross** (`v` `BLACK` và `tin[v] < tin[u]`), hay **Tree** (`v` `WHITE`).',
          en: '**4 DFS edge classes (`tin`/`tout`):** `u→v` is a **Tree** edge (`v` `WHITE`), **Back** edge (`v` `GRAY` — cycle!), **Forward** edge (`v` `BLACK`, `tin[u] < tin[v]`), or **Cross** edge (`v` `BLACK`, `tin[v] < tin[u]`).',
        },
      ],
    },
    {
      heading: {
        vi: '3. Phân tích `O(V + E)` trên Adj List vs `O(V^2)` trên Adj Matrix',
        en: '3. Complexity: Adj List `O(V + E)` vs Matrix `O(V^2)`',
      },
      explanation: {
        vi: 'Với Adjacency List, vòng lặp ngoài thăm mỗi đỉnh `V` lần; vòng trong cộng dồn trên toàn bộ các đỉnh duyệt mỗi cạnh đúng 1 lần (có hướng) hoặc 2 lần (vô hướng) → **`O(V + E)`**.',
        en: 'With an adjacency list, the outer loop visits each vertex once (`V`) and inner loops touch every edge once (directed) or twice (undirected) → **`O(V + E)`**.',
      },
      bullets: [
        {
          vi: 'Với **Adjacency Matrix (`V × V`)**, tại mỗi đỉnh ta buộc quét hết `V` cột để tìm hàng xóm có `mat[u][v] == 1` → luôn tốn **`Θ(V²)`** dù đồ thị rất thưa!',
          en: 'With an **Adjacency Matrix**, checking neighbors scans an entire row of length `V` per vertex → always **`Θ(V²)`**, even when `E = V`!',
        },
        {
          vi: '**Lưới 2D ẩn (Implicit Grid `R × C`):** Không cần xây dict kề! Số đỉnh `V = R·C`, số cạnh tối đa `E ≤ 4·R·C`, nên BFS/DFS lưới tự nhiên đạt `O(R·C)` time & space.',
          en: '**Implicit 2D Grids (`R × C`):** Compute neighbors `(r±1, c)`, `(r, c±1)` on the fly — `V = R·C` and `E ≤ 4·R·C` give clean `O(R·C)` time and space.',
        },
        {
          vi: '**Multi-source BFS:** Khi tìm khoảng cách ngắn nhất từ **tập nguồn** (như Rotten Oranges / Walls & Gates), đẩy **tất cả** nguồn lớp 0 vào `deque` cùng lúc ngay từ đầu → vẫn chạy đúng 1 lượt `O(V + E)`!',
          en: '**Multi-source BFS:** Seed all source nodes at distance `0` into the `deque` initially to compute nearest-source distance across the whole graph in one `O(V + E)` pass.',
        },
      ],
    },
    {
      heading: {
        vi: '4. Cầu nối Topological Sort: Kahn (BFS in-degree) vs DFS Post-order',
        en: '4. Topological Sort preview: Kahn (BFS) vs DFS Post-order',
      },
      explanation: {
        vi: 'Trên DAG (Directed Acyclic Graph), nếu mọi cạnh `u → v` biểu diễn "`u` phải xong trước `v`", thứ tự topo xếp các đỉnh sao cho mọi cạnh đều chỉ từ trái sang phải.',
        en: 'On a DAG where edge `u → v` means "`u` precedes `v`", topological ordering places every vertex before all of its dependents.',
      },
      bullets: [
        {
          vi: '**Kahn’s Algorithm (BFS):** Đẩy mọi đỉnh có `indegree == 0` vào queue, lần lượt lấy `u` ra và giảm `indegree[v] -= 1`. Nếu số đỉnh lấy ra `< V` → chắc chắn tồn tại **chu trình**!',
          en: '**Kahn’s Algorithm (BFS):** Enqueue all `indegree == 0` nodes, pop `u`, decrement neighbors; popping fewer than `V` nodes proves a **cycle** exists.',
        },
        {
          vi: '**DFS Post-order đảo ngược:** Đỉnh `u` chỉ chuyển sang `BLACK` (append vào `order`) sau khi MỌI con cháu `v` đã hoàn tất → đảo ngược `order` cho đúng thứ tự topo!',
          en: '**Reversed DFS Post-order:** Append `u` when turning `BLACK` (after all descendants finish); reversing the list produces a valid topological order.',
        },
        {
          vi: '**Khi nào chọn Kahn vs DFS Topo:** Dùng **Kahn** khi cần kết hợp min-heap để ra thứ tự topo **từ điển nhỏ nhất**, tính độ sâu dài nhất song song (parallel courses) hoặc tránh `RecursionError` trên DAG lớn!',
          en: '**Kahn vs DFS Topo:** Pick **Kahn** when you want lexicographically smallest ordering (swap `deque` for `heapq`), level-by-level parallel scheduling, or zero recursion risk on deep DAGs.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tìm đường đi ngắn nhất **không trọng số** (ít bước/hops nhất) → luôn dùng **BFS**, KHÔNG dùng DFS!',
      en: 'Minimum hops / **unweighted** shortest path → **BFS**, never DFS!',
    },
    {
      vi: 'Luôn thêm `visited.add(v)` **ngay trước** `q.append(v)` (enqueue time), không bao giờ chờ tới lúc `popleft()`.',
      en: 'Mark `visited.add(v)` **at enqueue time**, never after `popleft()`.',
    },
    {
      vi: 'Phát hiện chu trình: vô hướng dùng `v != parent` (hoặc Union-Find); có hướng bắt buộc **3 màu (`0/1/2`)** hoặc Kahn `indegree`.',
      en: 'Cycle detection: undirected uses `v != parent` (or DSU); directed requires **3 colors (`0/1/2`)** or Kahn in-degree.',
    },
    {
      vi: 'Trên lưới lớn (`R, C = 1000`), dùng BFS hoặc DFS lặp (explicit stack) để tránh tràn `RecursionError` ở độ sâu `10^6`.',
      en: 'On large grids (`1000 × 1000`), prefer BFS or iterative DFS to avoid `RecursionError`.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Kỹ thuật', en: 'Traversal' },
      { vi: 'Time (Adj List / Matrix)', en: 'Time (List / Matrix)' },
      { vi: 'Khi nào chọn', en: 'Best Use Case' },
    ],
    rows: [
      { label: 'BFS (FIFO deque)', metric: 'O(V+E) / O(V²)', note: { vi: 'Đường ngắn nhất không trọng số, multi-source, level-order', en: 'Unweighted shortest path, multi-source, level-order' } },
      { label: 'DFS (rec / stack)', metric: 'O(V+E) / O(V²)', note: { vi: 'Thành phần liên thông, đường đi mọi dạng, topo post-order', en: 'Connected components, path enumeration, post-order' } },
      { label: '3-Color DFS', metric: 'O(V+E) / O(V²)', note: { vi: 'Phát hiện chu trình trên đồ thị **có hướng**', en: 'Cycle detection on **directed** graphs' } },
      { label: 'Kahn’s Algorithm', metric: 'O(V+E) / O(V²)', note: { vi: 'Thứ tự phụ thuộc + phát hiện chu trình (lặp, không đệ quy)', en: 'Iterative topological sort + cycle detection' } },
      { label: 'BFS 2-Coloring', metric: 'O(V+E) / O(V²)', note: { vi: 'Kiểm tra đồ thị hai phía (Bipartite)', en: 'Bipartite graph checking' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'BFS Enqueue-Time Visited (O(V+E)) & 3-Color Cycle Detection', en: 'Enqueue-time BFS & 3-Color Directed Cycle Check' },
      complexity: 'O(V + E) time, O(V) space',
      code: `from collections import deque

def bfs_shortest_dist(n: int, adj: list[list[int]], src: int) -> list[int]:
    dist = [-1] * n
    dist[src] = 0              # mark AT enqueue time!
    q = deque([src])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == -1:  # unseen -> guaranteed shortest dist[u] + 1
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

def has_directed_cycle(n: int, adj: list[list[int]]) -> bool:
    color = [0] * n  # 0=WHITE, 1=GRAY (on stack), 2=BLACK (done)

    def dfs(u: int) -> bool:
        color[u] = 1
        for v in adj[u]:
            if color[v] == 1:
                return True    # back-edge -> cycle!
            if color[v] == 0 and dfs(v):
                return True
        color[u] = 2
        return False

    return any(color[i] == 0 and dfs(i) for i in range(n))`,
      explanation: {
        vi: 'Dùng chính mảng `dist = [-1] * n` vừa lưu khoảng cách ngắn nhất vừa làm cờ `visited` (một cấu trúc duy nhất!). Trong `has_directed_cycle`, gặp `color[v] == 2` nghĩa là nhánh đã hoàn tất an toàn — bỏ qua.',
        en: 'Reusing `dist = [-1] * n` combines distance tracking and enqueue-time `visited` into one compact array. In 3-color DFS, `color[v] == 2` means already cleared — safely ignored.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Đánh dấu `visited.add(u)` sau khi `q.popleft()` → gây trùng lặp phần tử hàng loạt trong queue và nổ thời gian/RAM!',
      en: 'Marking `visited.add(u)` after `popleft()` — duplicates flood the queue causing severe slowdowns and MLE.',
    },
    {
      vi: 'Dùng `visited` 2 trạng thái (`bool`) phát hiện chu trình trên đồ thị **có hướng** → báo nhầm chu trình trên DAG hình thoi `A→B→D, A→C→D`!',
      en: 'Using a boolean `visited` set for directed cycle detection — false-positives on diamonds `A→B→D, A→C→D`!',
    },
    {
      vi: 'Quên vòng lặp ngoài `for i in range(n):` nên bỏ sót các thành phần liên thông rời rạc không chạm được từ đỉnh `0`.',
      en: 'Starting DFS/BFS only from vertex `0` and missing disconnected components.',
    },
    {
      vi: 'Dùng BFS thông thường cho đồ thị có **trọng số khác nhau** — số cạnh ít nhất không bằng tổng trọng số nhỏ nhất (cần Dijkstra / 0-1 BFS)!',
      en: 'Running plain BFS on weighted edges — fewest hops ≠ lowest total weight (use Dijkstra or 0-1 BFS).',
    },
  ],
  quickCheck: [
    {
      id: 'gt-q1',
      question: {
        vi: 'Tại sao đánh dấu `visited` lúc `popleft()` thay vì lúc `append()` lại làm hỏng hiệu năng BFS?',
        en: 'Why does marking `visited` at `popleft()` instead of `append()` degrade BFS performance?',
      },
      answer: {
        vi: 'Vì trước khi đỉnh `v` được lấy ra, tất cả các đỉnh cha `u₁, u₂, ...` ở lớp trước đều thấy `v` chưa thăm và cùng đẩy bản sao `v` vào queue — trên đồ thị dày/lưới sinh hàng loạt bản sao thừa!',
        en: 'Until `v` is actually popped, every neighbor in the previous layer sees it as unvisited and pushes another duplicate onto the queue — causing blow-up on grids and dense graphs!',
      },
    },
    {
      id: 'gt-q2',
      question: {
        vi: 'Trên DAG hình thoi `0→1, 0→2, 1→3, 2→3`, ở đỉnh `3` khi duyệt từ nhánh `2`, màu của `3` là gì?',
        en: 'In diamond DAG `0→1, 0→2, 1→3, 2→3`, when DFS explores `2→3` after `0→1→3` finishes, what is `color[3]`?',
      },
      answer: {
        vi: '`color[3] == 2` (`BLACK`), nên KHÔNG phải back-edge và KHÔNG báo chu trình giả!',
        en: '`color[3] == 2` (`BLACK`), so it is a harmless cross/forward edge — NOT a cycle!',
      },
    },
    {
      id: 'gt-q3',
      question: {
        vi: 'Đồ thị `V = 10,000, E = 15,000`. So sánh thời gian BFS bằng Adj List vs Adj Matrix?',
        en: 'On a graph with `V = 10,000, E = 15,000`, compare BFS time on an Adj List vs an Adj Matrix.',
      },
      answer: {
        vi: 'Adj List: `V + E = 25,000` bước (tức thì). Adj Matrix: `V² = 10^8` ô (chậm hơn ~4.000× và tốn hàng trăm MB RAM!).',
        en: 'Adj List: `V + E = 25,000` steps (instant). Adj Matrix: `V² = 10^8` cell scans (~4,000× slower + huge RAM)!',
      },
    },
  ],
  deepReadings: [
    {
      title: 'CP-Algorithms — Breadth-First Search',
      authorOrSource: 'cp-algorithms.com',
      kind: 'blog',
      url: 'https://cp-algorithms.com/graph/breadth-first-search.html',
      sectionHint: {
        vi: 'Toàn bài: cài đặt `used[to] = true` khi push & khôi phục đường đi ngắn nhất',
        en: 'Full article: enqueue-time `used[to] = true` & shortest-path reconstruction via `p[]`',
      },
      whyRead: {
        vi: 'Đối chiếu chứng minh tính đúng và xem cách truy vết lại đúng đường đi ngắn nhất bằng mảng cha `parent[]`.',
        en: 'Review the formal unweighted optimality proof and clean parent-pointer path reconstruction.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'CP-Algorithms — Depth-First Search',
      authorOrSource: 'cp-algorithms.com',
      kind: 'blog',
      url: 'https://cp-algorithms.com/graph/depth-first-search.html',
      sectionHint: {
        vi: 'Mục Classification of edges (Tree, Back, Forward, Cross) & 3-color timestamps',
        en: 'Edge classification (Tree/Back/Forward/Cross) & `tin`/`tout` timestamps',
      },
      whyRead: {
        vi: 'Nắm chặt timestamp `tin/tout` để hiểu sâu 3-color cycle detection, Topo Sort và cầu nối sang cầu/khớp (bridges).',
        en: 'Connect `tin/tout` timestamps directly to 3-color cycle detection, topo sort, and later bridge-finding.',
      },
      estimatedTime: '20 min',
      level: 'deep',
    },
    {
      title: 'VisuAlgo — Graph Traversal (BFS / DFS)',
      authorOrSource: 'NUS VisuAlgo',
      kind: 'visualizer',
      url: 'https://visualgo.net/en/dfsbfs',
      sectionHint: {
        vi: 'Chạy từng bước BFS và DFS trên cùng đồ thị có hướng có hình thoi & chu trình',
        en: 'Step through BFS and DFS side-by-side on a directed graph with diamonds and cycles',
      },
      whyRead: {
        vi: 'Quan sát trực quan sóng lan tỏa theo lớp của BFS so với hành vi đào sâu theo stack của DFS.',
        en: 'Watch BFS wavefront rings contrast directly with DFS deep backtracking.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Tech Interview Handbook — Graph',
      authorOrSource: 'Yangshun Tay',
      kind: 'blog',
      url: 'https://www.techinterviewhandbook.org/algorithms/graph/',
      sectionHint: {
        vi: 'Mục Representations, Time Complexity & Common Edge Cases (self-loop, disconnected)',
        en: 'Representations, complexity table, and graph corner-case checklist',
      },
      whyRead: {
        vi: 'Kiểm tra nhanh mọi bẫy đồ thị hay ra trong phỏng vấn (node cô lập, self-loop, cạnh song song, đồ thị không liên thông).',
        en: 'Lock down classic interview corner cases: self-loops, isolated nodes, multi-edges, and disconnected components.',
      },
      estimatedTime: '12 min',
      level: 'core',
    },
  ],
  resourceIds: ['tih-graph', 'graph-study-guide', 'cp-algos', 'visualgo'],
};
