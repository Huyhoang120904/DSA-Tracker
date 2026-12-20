import { defineWeek, type DsaLesson } from '@/content/schema';

export const week11 = defineWeek<DsaLesson>({
  week: 11,
  phase: 3,
  title: {
    vi: 'Đồ thị — Topo Sort, Union-Find & Dijkstra',
    en: 'Graphs — Topo Sort, Union-Find & Dijkstra',
  },
  subtitle: {
    vi: 'Xử lý phụ thuộc, kết nối động và đường đi ngắn nhất có trọng số.',
    en: 'Dependencies, dynamic connectivity, and weighted shortest paths.',
  },
  shortLabel: {
    vi: 'Topo, DSU & Dijkstra',
    en: 'Topo, DSU & Dijkstra',
  },
  topicKey: 'Graphs',
  focusPatterns: [
    "Kahn's BFS Topo Sort",
    'Disjoint Set Union (Rank/Path)',
    'Dijkstra with heapq',
    'Bounded-Stop Relaxation',
  ],
  prerequisites: [8, 10],
  mindmap: { cx: 470, y: 658 },
  resourceIds: ['graph-study-guide', 'cp-algos', 'usfca-viz', 'vnoi-wiki', 'py-heapq'],
  capsule: {
    title: {
      vi: 'TCP vs UDP & Điều gì xảy ra khi gõ URL',
      en: 'TCP vs UDP & What Happens When You Visit a URL',
    },
    category: 'Networks',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'TCP (tin cậy, đúng thứ tự, bắt tay 3 bước, kiểm soát luồng) vs UDP (nhanh, không kết nối, video/DNS).',
        en: 'TCP (reliable, ordered, 3-way handshake, flow/congestion control) vs UDP (fast, connectionless, video/DNS).',
      },
      {
        vi: 'Vòng đời gõ URL: DNS lookup -> bắt tay TCP -> TLS -> HTTP request -> Server/DB -> Render.',
        en: 'Full URL lifecycle: DNS lookup -> TCP handshake -> TLS -> HTTP request -> Server/DB -> Render.',
      },
      {
        vi: 'Port, socket; khái niệm NAT/reverse proxy.',
        en: 'Ports & sockets; NAT/reverse proxy basics.',
      },
      {
        vi: 'Khi nào WebSocket hoặc SSE tốt hơn polling cho ứng dụng thời gian thực.',
        en: 'When WebSockets or SSE beat polling for real-time apps.',
      },
    ],
    interviewPrompt: {
      vi: 'Trình bày từng bước từ lúc bạn gõ google.com trên trình duyệt đến khi trang hiện lên màn hình.',
      en: 'Walk through every step from typing google.com in the browser to seeing the page.',
    },
    resourceIds: ['mdn-http'],
  },
  theory: {
    readMinutes: 18,
    diagramKey: 10,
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
        signal: {
          vi: 'Môn học tiên quyết, thứ tự build, phát hiện chu trình có hướng',
          en: 'Course schedule, build order, directed cycle detection',
        },
        pattern: "Kahn's BFS Topo Sort",
        complexity: 'O(V+E) / O(V+E)',
        why: {
          vi: 'Nếu `len(order) < V` nghĩa là tồn tại chu trình khóa lẫn nhau.',
          en: 'If `len(order) < V`, a cycle blocks completion.',
        },
      },
      {
        signal: {
          vi: 'Đếm thành phần liên thông động, nối cạnh bắt chu trình vô hướng',
          en: 'Dynamic connectivity or undirected cycle check',
        },
        pattern: 'Union-Find (DSU)',
        complexity: 'O(α(n)) / O(n)',
        why: {
          vi: 'Path compression + union by rank giữ cây gần như phẳng.',
          en: 'Path compression + rank keeps trees virtually flat.',
        },
      },
      {
        signal: {
          vi: 'Đường đi ngắn nhất có trọng số KHÔNG ÂM',
          en: 'Shortest path with non-negative weights',
        },
        pattern: 'Dijkstra (heapq)',
        complexity: 'O(E log V) / O(V+E)',
        why: {
          vi: 'Lần pop hợp lệ đầu tiên của mỗi đỉnh luôn tối ưu.',
          en: 'First non-stale pop guarantees optimal distance.',
        },
      },
      {
        signal: {
          vi: 'Đường đi ngắn nhất có trọng số ÂM hoặc giới hạn K cạnh (Cheapest Flights)',
          en: 'Negative weights or at-most-K-stops shortest path',
        },
        pattern: 'Bellman-Ford',
        complexity: 'O(V·E) / O(V)',
        why: {
          vi: 'Thư giãn toàn bộ cạnh tối đa `V-1` (hoặc `K+1`) lượt.',
          en: 'Relaxes all edges cleanly across `V-1` (or `K+1`) rounds.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Dijkstra chuẩn Python với guard bỏ bản ghi cũ',
        en: 'Dijkstra with Stale-Entry Guard',
      },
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
        {
          vi: 'pq=[(0,0)] → pop (0,0), cập nhật dist[1]=4, dist[2]=1, push (4,1), (1,2).',
          en: 'pq=[(0,0)] → pop (0,0), set dist[1]=4, dist[2]=1, push (4,1), (1,2).',
        },
        {
          vi: 'pop (1,2) trước (vì 1 < 4) → thư giãn 2→1: 1+2=3 < 4 → dist[1]=3, push (3,1).',
          en: 'pop (1,2) first (1 < 4) → relax 2→1: 1+2=3 < 4 → dist[1]=3, push (3,1).',
        },
        {
          vi: 'pop (3,1) tối ưu; bản ghi cũ (4,1) sau đó có 4 > dist[1]=3 nên bị bỏ qua ngay.',
          en: 'pop (3,1) optimal; stale (4,1) later satisfies 4 > 3 so it is skipped.',
        },
      ],
      output: '[0, 3, 1]',
    },
    pitfalls: [
      {
        vi: 'Quên bỏ qua bản ghi cũ `if d > dist[u]: continue` trong Dijkstra làm duyệt lặp thừa rất nhiều lần.',
        en: 'Missing `if d > dist[u]: continue` re-processes stale heap entries unnecessarily.',
      },
      {
        vi: 'Dùng Dijkstra khi đồ thị có cạnh trọng số âm — tính chất tham lam (greedy) lập tức sụp đổ!',
        en: 'Using Dijkstra with negative edge weights breaks its greedy invariant (use Bellman-Ford).',
      },
      {
        vi: 'Trong Kahn Topo Sort, quên kiểm tra `len(order) == n` để phát hiện chu trình có hướng.',
        en: 'Forgetting `len(order) == n` in Kahn’s algorithm misses directed cycles.',
      },
      {
        vi: 'Dùng DSU để tìm chu trình trong đồ thị CÓ hướng (DSU không phân biệt được chiều mũi tên; hãy dùng Kahn hoặc DFS 3 màu).',
        en: 'Using DSU for directed cycle detection fails because Union-Find ignores edge direction.',
      },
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
          title: {
            vi: "Kahn's BFS Topo Sort & Cycle Check (Course Schedule II)",
            en: "Kahn's BFS Topological Sort with Cycle Detection",
          },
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
          title: {
            vi: 'Class DSU hoàn chỉnh & phát hiện chu trình vô hướng',
            en: 'Full Python DSU Class & Undirected Cycle Check',
          },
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
          vi: 'Thuật toán Dijkstra với `heapq` & vì sao trọng số âm làm hỏng nó',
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
          title: {
            vi: 'Network Delay Time — Dijkstra có stale-entry guard',
            en: 'Dijkstra Network Delay Time (Full Python)',
          },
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
            note: {
              vi: 'Đường ngắn nhất không trọng số (tất cả cạnh = 1).',
              en: 'Shortest path on unweighted graphs.',
            },
          },
          {
            operation: 'Dijkstra (heapq)',
            average: 'O(E log V)',
            worst: 'O(E log V)',
            note: {
              vi: 'Đường ngắn nhất với trọng số không âm (w ≥ 0).',
              en: 'Shortest path with non-negative edge weights only.',
            },
          },
          {
            operation: 'Bellman-Ford',
            average: 'O(V · E)',
            worst: 'O(V · E)',
            note: {
              vi: 'Hỗ trợ trọng số âm, bắt chu trình âm, hoặc giới hạn K cạnh.',
              en: 'Supports negative weights, negative-cycle detection, and ≤ K hops.',
            },
          },
          {
            operation: "Kahn's Topo Sort",
            average: 'O(V + E)',
            worst: 'O(V + E)',
            note: {
              vi: 'Sắp xếp phụ thuộc trên DAG & phát hiện chu trình có hướng.',
              en: 'Dependency ordering on DAGs & directed cycle detection.',
            },
          },
          {
            operation: 'Union-Find (DSU)',
            average: 'O(α(V)) / op',
            worst: 'O(α(V)) / op',
            note: {
              vi: 'Liên thông động & chu trình vô hướng (không dùng cho có hướng).',
              en: 'Dynamic connectivity & undirected cycle checks.',
            },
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
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w10-course-schedule',
      day: 0,
      title: 'Course Schedule',
      difficulty: 'Medium',
      pattern: "Kahn's BFS Topological Sort",
      leetcodeNum: 207,
      leetcodeUrl: 'https://leetcode.com/problems/course-schedule/',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      pythonToolkit: ['collections.defaultdict', 'collections.deque'],
      hint: {
        vi: 'Dựng cạnh có hướng `môn_tiên_quyết -> môn_học` và mảng `indegree`. Bóc dần node có indegree 0; hợp lệ khi taken == numCourses.',
        en: 'Build directed edges `prereq -> course` and track `indegree`. Peel zero-indegree nodes with deque; valid iff taken == numCourses.',
      },
      pythonTemplate: `from collections import defaultdict, deque

def canFinish(numCourses: int, prerequisites: list[list[int]]) -> bool:
    adj = defaultdict(list)
    indeg = [0] * numCourses
    for course, pre in prerequisites:
        adj[pre].append(course)
        indeg[course] += 1

    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    taken = 0
    while q:
        node = q.popleft()
        taken += 1
        for nxt in adj[node]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
    return taken == numCourses`,
      edgeCases: [
        {
          vi: 'Không có prerequisite -> True',
          en: 'No prerequisites -> True',
        },
        {
          vi: 'Tự phụ thuộc chính nó [0, 0] -> False',
          en: 'Self-dependency [0, 0] -> False',
        },
        {
          vi: 'Đồ thị rời có 1 thành phần chứa chu trình',
          en: 'Disconnected components with one cycle',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w10-course-schedule-ii',
      day: 1,
      title: 'Course Schedule II',
      difficulty: 'Medium',
      pattern: "Kahn's Topo Order Output",
      leetcodeNum: 210,
      leetcodeUrl: 'https://leetcode.com/problems/course-schedule-ii/',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      pythonToolkit: ['collections.defaultdict', 'collections.deque'],
      hint: {
        vi: 'Cùng thuật toán Kahn BFS như Course Schedule, chỉ thêm bước append từng môn pop ra vào `order`.',
        en: 'Exact same Kahn BFS as Course Schedule, appending each popped course to `order`. Return `order` iff len == numCourses.',
      },
      pythonTemplate: `from collections import defaultdict, deque

def findOrder(numCourses: int, prerequisites: list[list[int]]) -> list[int]:
    adj = defaultdict(list)
    indeg = [0] * numCourses
    for course, pre in prerequisites:
        adj[pre].append(course)
        indeg[course] += 1

    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    order = []
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in adj[node]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
    return order if len(order) == numCourses else []`,
      edgeCases: [
        {
          vi: 'Có chu trình trả []',
          en: 'Cycle returns []',
        },
        {
          vi: 'Bao gồm cả môn cô lập không có điều kiện tiên quyết',
          en: 'Isolated courses with 0 prerequisites included',
        },
        {
          vi: 'Chấp nhận mọi thứ tự hợp lệ',
          en: 'Multiple valid orders allowed',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w10-connected-components',
      day: 2,
      title: 'Number of Connected Components',
      difficulty: 'Medium',
      pattern: 'Disjoint Set Union (Union-Find)',
      leetcodeNum: 323,
      leetcodeUrl: 'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/',
      timeComplexity: 'O(E · α(V))',
      spaceComplexity: 'O(V)',
      pythonToolkit: ['union-find'],
      hint: {
        vi: 'Khởi tạo `components = n`. Mỗi lần `union(u, v)` gộp được hai tập khác gốc thì trừ `components` đi 1.',
        en: 'Start with `components = n`. Every successful `union(u, v)` merges two sets and decrements `components` by 1.',
      },
      pythonTemplate: `def countComponents(n: int, edges: list[list[int]]) -> int:
    parent = list(range(n))
    rank = [1] * n

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: int, b: int) -> int:
        ra, rb = find(a), find(b)
        if ra == rb:
            return 0
        if rank[ra] < rank[rb]:
            ra, rb = rb, ra
        parent[rb] = ra
        rank[ra] += rank[rb]
        return 1

    res = n
    for u, v in edges:
        res -= union(u, v)
    return res`,
      edgeCases: [
        {
          vi: '0 cạnh -> n thành phần liên thông',
          en: 'Zero edges -> n components',
        },
        {
          vi: 'Cạnh trùng được bỏ qua nhờ kiểm tra ra == rb',
          en: 'Duplicate edges handled by ra == rb check',
        },
        {
          vi: 'Nhớ nén đường đi + gộp theo rank',
          en: 'Path compression + union by rank',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w10-graph-valid-tree',
      day: 3,
      title: 'Graph Valid Tree',
      difficulty: 'Medium',
      pattern: 'Tree Check via Union-Find',
      leetcodeNum: 261,
      leetcodeUrl: 'https://leetcode.com/problems/graph-valid-tree/',
      timeComplexity: 'O(V · α(V))',
      spaceComplexity: 'O(V)',
      pythonToolkit: ['union-find'],
      hint: {
        vi: 'Đồ thị vô hướng là cây hợp lệ khi có ĐÚNG `n - 1` cạnh VÀ không chứa chu trình (không union 2 node cùng gốc).',
        en: 'A valid undirected tree has exactly `n - 1` edges AND zero cycles (no union connects two nodes sharing a root).',
      },
      pythonTemplate: `def validTree(n: int, edges: list[list[int]]) -> bool:
    if len(edges) != n - 1:
        return False
    parent = list(range(n))

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in edges:
        ru, rv = find(u), find(v)
        if ru == rv:
            return False
        parent[ru] = rv
    return True`,
      edgeCases: [
        {
          vi: 'n == 1, edges == [] -> True',
          en: 'n == 1, edges == [] -> True',
        },
        {
          vi: 'Đồ thị rời nhưng vẫn bắt được chu trình nhờ ru == rv',
          en: 'Disconnected graph with cycle still caught by ru == rv',
        },
        {
          vi: 'Thiếu hoặc thừa cạnh',
          en: 'Too many/few edges',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w10-redundant-connection',
      day: 4,
      title: 'Redundant Connection',
      difficulty: 'Medium',
      pattern: 'Cycle-Closing Edge (DSU)',
      leetcodeNum: 684,
      leetcodeUrl: 'https://leetcode.com/problems/redundant-connection/',
      timeComplexity: 'O(n · α(n))',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['union-find'],
      hint: {
        vi: 'Đánh số node từ 1 (`range(n + 1)`). Trả về cạnh `[u, v]` đầu tiên có hai đầu mút vốn đã chung gốc.',
        en: 'Nodes are 1-indexed (`range(n + 1)`). Return the very first edge `[u, v]` whose endpoints already share the same root.',
      },
      pythonTemplate: `def findRedundantConnection(edges: list[list[int]]) -> list[int]:
    parent = list(range(len(edges) + 1))

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in edges:
        ru, rv = find(u), find(v)
        if ru == rv:
            return [u, v]
        parent[ru] = rv
    return []`,
      edgeCases: [
        {
          vi: 'Nhãn node 1-indexed',
          en: '1-indexed node labels',
        },
        {
          vi: 'Nếu có nhiều cạnh dư DSU trả đúng cạnh cuối theo input',
          en: 'Multiple cycle edges — DSU returns the last one in input order',
        },
        {
          vi: 'Đồ thị tam giác',
          en: 'Triangle graph',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w10-network-delay-time',
      day: 5,
      title: 'Network Delay Time',
      difficulty: 'Medium',
      pattern: "Dijkstra's Shortest Path",
      leetcodeNum: 743,
      leetcodeUrl: 'https://leetcode.com/problems/network-delay-time/',
      timeComplexity: 'O(E log V)',
      spaceComplexity: 'O(V + E)',
      pythonToolkit: ['heapq', 'collections.defaultdict'],
      hint: {
        vi: 'Min-heap chứa `(dist, node)`. Pop node gần nhất chưa thăm, ghi nhận thời gian cuối và đẩy hàng xóm `dist + weight`.',
        en: 'Min-heap stores `(dist, node)`. Pop the closest unvisited node, record its final time, and push neighbors with `dist + weight`.',
      },
      pythonTemplate: `import heapq
from collections import defaultdict

def networkDelayTime(times: list[list[int]], n: int, k: int) -> int:
    adj = defaultdict(list)
    for u, v, w in times:
        adj[u].append((v, w))

    heap = [(0, k)]
    visited = set()
    max_time = 0
    while heap:
        t, node = heapq.heappop(heap)
        if node in visited:
            continue
        visited.add(node)
        max_time = max(max_time, t)
        for nxt, w in adj[node]:
            if nxt not in visited:
                heapq.heappush(heap, (t + w, nxt))
    return max_time if len(visited) == n else -1`,
      edgeCases: [
        {
          vi: 'Có node không tới được -> len(visited) != n -> -1',
          en: 'Unreachable node -> len(visited) != n -> -1',
        },
        {
          vi: 'Bỏ qua bản ghi đã thăm trong heap',
          en: 'Skip already-visited heap entries',
        },
        {
          vi: 'Dijkstra đòi hỏi trọng số không âm',
          en: 'Non-negative weights required for Dijkstra',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w10-cheapest-flights-k',
      day: 6,
      title: 'Cheapest Flights Within K Stops',
      difficulty: 'Medium',
      pattern: 'Bellman-Ford (K+1 Relaxations)',
      leetcodeNum: 787,
      leetcodeUrl: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/',
      timeComplexity: 'O(K · E)',
      spaceComplexity: 'O(V)',
      pythonToolkit: ['list.copy', 'float("inf")'],
      hint: {
        vi: 'Thư giãn toàn bộ chuyến bay `k + 1` lượt dùng mảng đệm `tmp = prices.copy()` để 1 lượt không nối nhiều chặng.',
        en: 'Relax all flights `k + 1` times using a `tmp = prices.copy()` buffer each round so a single round never chains multiple stops.',
      },
      pythonTemplate: `def findCheapestPrice(n: int, flights: list[list[int]], src: int, dst: int, k: int) -> int:
    prices = [float("inf")] * n
    prices[src] = 0
    for _ in range(k + 1):
        tmp = prices.copy()
        for u, v, cost in flights:
            if prices[u] == float("inf"):
                continue
            if prices[u] + cost < tmp[v]:
                tmp[v] = prices[u] + cost
        prices = tmp
    return -1 if prices[dst] == float("inf") else prices[dst]`,
      edgeCases: [
        {
          vi: 'k == 0 vẫn cho phép 1 chuyến bay thẳng (k+1 vòng)',
          en: 'k == 0 allows exactly 1 direct flight (k+1 rounds)',
        },
        {
          vi: 'Luôn ghi vào bản sao tmp, không ghi đè prices',
          en: 'Always write into tmp copy, not prices directly',
        },
        {
          vi: 'Không tới được -> -1',
          en: 'Unreachable destination -> -1',
        },
      ],
    },
  ],
});
