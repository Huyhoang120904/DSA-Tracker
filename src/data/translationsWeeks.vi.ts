export interface WeekTranslation {
  title: string;
  subtitle: string;
  coreCsTitle: string;
  coreCsKeyPoints: string[];
  coreCsPrompt: string;
}

export const WEEKS_VI: Record<number, WeekTranslation> = {
  1: {
    title: 'Mảng & Bảng băm (Arrays & Hashing)',
    subtitle: 'Làm quen lại với Python qua dict, set, Counter và prefix sum.',
    coreCsTitle: '4 trụ cột OOP & nguyên lý SOLID cốt lõi',
    coreCsKeyPoints: [
      'Giải thích Encapsulation, Abstraction, Inheritance và Polymorphism bằng ví dụ class từ dự án thực tế.',
      'Phân biệt Composition vs Inheritance và khi nào nên ưu tiên Composition.',
      'Single Responsibility (SRP) và Dependency Inversion (DIP) là 2 nguyên lý SOLID hay bị hỏi nhất.',
      'Đặc thù Python: dunder methods (__eq__, __hash__, __repr__), @property, lớp trừu tượng ABC.',
    ],
    coreCsPrompt: 'Thiết kế hệ thống class cho nhiều phương thức thanh toán sao cho thêm phương thức mới không phải sửa code cũ?',
  },
  2: {
    title: 'Two Pointers & Sliding Window',
    subtitle: 'Thay thế vòng lặp lồng O(n²) bằng bất biến hai con trỏ tuyến tính O(n).',
    coreCsTitle: 'Bên trong Python & Quản lý bộ nhớ',
    coreCsKeyPoints: [
      'Mọi thứ trong Python đều là object; biến chỉ giữ tham chiếu trỏ tới object trên heap.',
      'Mutable (list, dict, set) vs immutable (int, str, tuple) và lỗi mutable default argument.',
      'Reference counting + cyclic garbage collector; vì sao key của dict/set bắt buộc phải hashable.',
      'GIL là gì và khi nào multiprocessing thắng threading trong Python.',
    ],
    coreCsPrompt: 'Vì sao tuple làm key của dict được còn list thì không? Chuyện gì xảy ra khi bạn thay đổi một list truyền vào hàm?',
  },
  3: {
    title: 'Stack & Binary Search',
    subtitle: 'Làm chủ monotonic stack và duy nhất một bất biến cho binary search.',
    coreCsTitle: 'SQL JOIN, GROUP BY & HAVING',
    coreCsKeyPoints: [
      'Phân biệt INNER, LEFT, RIGHT, FULL OUTER và SELF JOIN kèm cách xử lý giá trị NULL.',
      'WHERE lọc dòng trước khi gom nhóm; HAVING lọc nhóm sau GROUP BY.',
      'Thứ tự thực thi SQL: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.',
      'Luyện câu tìm mức lương cao thứ 2 và tìm user chưa có đơn hàng nào.',
    ],
    coreCsPrompt: 'Khác nhau giữa WHERE và HAVING là gì? LEFT JOIN trả về gì khi bảng bên phải không có bản ghi khớp?',
  },
  4: {
    title: 'Danh sách liên kết (Linked Lists)',
    subtitle: 'Kỷ luật con trỏ: dummy node, fast/slow runners và thiết kế LRU Cache.',
    coreCsTitle: 'Database Indexing & B-Tree',
    coreCsKeyPoints: [
      'Vì sao index tăng tốc đọc (tra cứu B-Tree O(log n)) nhưng làm chậm thao tác INSERT/UPDATE/DELETE.',
      'Quy tắc tiền tố trái nhất cho composite index: index (a, b) hỗ trợ a và (a, b), không hỗ trợ riêng b.',
      'Clustered (primary) vs secondary (non-clustered) index và covering index.',
      'Khi nào full table scan lại nhanh hơn index (bảng nhỏ, độ chọn lọc thấp).',
    ],
    coreCsPrompt: 'Vì sao đánh index lên tất cả các cột trong bảng lại làm hệ thống production chậm đi?',
  },
  5: {
    title: 'Cây nhị phân — DFS & BFS cốt lõi',
    subtitle: 'Tư duy đệ quy theo cây con và duyệt theo từng tầng gọn gàng với deque.',
    coreCsTitle: 'ACID Transactions & Mức cô lập (Isolation)',
    coreCsKeyPoints: [
      'Atomicity, Consistency, Isolation, Durability — gắn mỗi tính chất với ví dụ chuyển khoản ngân hàng.',
      'Các lỗi đọc dữ liệu: Dirty Read, Non-Repeatable Read, Phantom Read.',
      '4 mức isolation: Read Uncommitted, Read Committed, Repeatable Read, Serializable.',
      'Khóa lạc quan (kiểm tra version) vs khóa bi quan (SELECT FOR UPDATE).',
    ],
    coreCsPrompt: 'Làm sao ngăn hai người dùng đặt cùng chiếc ghế cuối cùng ở đúng một mili-giây?',
  },
  6: {
    title: 'BST & Trie (Prefix Tree)',
    subtitle: 'Khai thác khoảng giá trị có thứ tự trong BST và nhánh tiền tố trong Trie.',
    coreCsTitle: 'OS: Process vs Thread',
    coreCsKeyPoints: [
      'Process có không gian địa chỉ ảo tách biệt; các thread dùng chung heap/code trong process nhưng có stack riêng.',
      'Chi phí context switch của thread thấp hơn nhiều so với process.',
      'Cơ chế IPC: pipe, socket, message queue, shared memory.',
      'Khi nào dùng process (cô lập, CPU-bound Python) vs thread (xử lý I/O nhẹ).',
    ],
    coreCsPrompt: 'Điều gì xảy ra bên dưới khi context switch? Vì sao một process bị crash không làm sập process khác?',
  },
  7: {
    title: 'Heaps & Intervals',
    subtitle: 'Priority queue cho bài Top-K streaming và quét mảng khoảng thời gian đã sắp xếp.',
    coreCsTitle: 'Concurrency, Locks & Deadlock',
    coreCsKeyPoints: [
      'Race condition và critical section; phân biệt Mutex (khóa nhị phân) vs Semaphore (bộ đếm).',
      '4 điều kiện Coffman gây deadlock: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
      'Cách phòng tránh thực tế: thống nhất thứ tự lock, đặt timeout, dùng try-lock.',
      'Phân biệt starvation, deadlock và livelock.',
    ],
    coreCsPrompt: 'Kể tên 4 điều kiện để xảy ra deadlock và cách bạn ngăn chặn nó trong code.',
  },
  8: {
    title: 'Backtracking & Greedy',
    subtitle: 'Dựng cây đệ quy mạch lạc và nhận diện lựa chọn tham lam cục bộ an toàn.',
    coreCsTitle: 'Bộ nhớ ảo & Cơ chế Cache CPU / App',
    coreCsKeyPoints: [
      'Bộ nhớ ảo cấp cho mỗi process một không gian địa chỉ liên tục ánh xạ qua page table & TLB.',
      'Phân biệt page fault vs segmentation fault; hiện tượng thrashing khi thiếu RAM.',
      'Tính cục bộ thời gian & không gian — vì sao duyệt mảng liên tục nhanh hơn nhảy con trỏ linked list.',
      'Chính sách đẩy cache LRU liên hệ trực tiếp bài LRU Cache Tuần 4.',
    ],
    coreCsPrompt: 'Vì sao duyệt một mảng nhanh hơn nhiều so với linked list dù cả hai đều là O(n)?',
  },
  9: {
    title: 'Đồ thị — Lưới & Duyệt BFS/DFS',
    subtitle: 'Mô hình hóa ma trận và mạng lưới bằng danh sách kề kết hợp BFS/DFS.',
    coreCsTitle: 'HTTP, REST & Mã trạng thái (Status Codes)',
    coreCsKeyPoints: [
      'Các phương thức HTTP và tính idempotent: GET, POST, PUT, PATCH, DELETE.',
      'Mã status hay hỏi: 200, 201, 204, 301/302, 400, 401 vs 403, 404, 409, 429, 500, 502/503.',
      'Cookie/Session vs JWT stateless; khái niệm CORS preflight.',
      'HTTP/1.1 keep-alive vs HTTP/2 multiplexing vs HTTPS (bắt tay TLS tổng quan).',
    ],
    coreCsPrompt: 'Phân biệt 401 và 403, và vì sao PUT là idempotent trong khi POST thì không?',
  },
  10: {
    title: 'Đồ thị — Topo Sort, Union-Find & Dijkstra',
    subtitle: 'Xử lý phụ thuộc, kết nối động và đường đi ngắn nhất có trọng số.',
    coreCsTitle: 'TCP vs UDP & Điều gì xảy ra khi gõ URL',
    coreCsKeyPoints: [
      'TCP (tin cậy, đúng thứ tự, bắt tay 3 bước, kiểm soát luồng) vs UDP (nhanh, không kết nối, video/DNS).',
      'Vòng đời gõ URL: DNS lookup -> bắt tay TCP -> TLS -> HTTP request -> Server/DB -> Render.',
      'Port, socket; khái niệm NAT/reverse proxy.',
      'Khi nào WebSocket hoặc SSE tốt hơn polling cho ứng dụng thời gian thực.',
    ],
    coreCsPrompt: 'Trình bày từng bước từ lúc bạn gõ google.com trên trình duyệt đến khi trang hiện lên màn hình.',
  },
  11: {
    title: 'Quy hoạch động (DP cơ bản cho Fresher)',
    subtitle: 'Chuyển lựa chọn đệ quy sang @cache memoization và bảng bottom-up gọn nhẹ.',
    coreCsTitle: 'Thiết kế hệ thống cơ bản cho Fresher',
    coreCsKeyPoints: [
      'Vertical vs horizontal scaling; app server stateless đứng sau Load Balancer.',
      'Pattern cache-aside (Redis) kèm TTL và cơ chế xóa cache.',
      'Đánh đổi SQL vs NoSQL; read replica vs sharding ở mức tổng quan.',
      'Rate limiting, hàng đợi bất đồng bộ cho tác vụ chậm (email/export) và vai trò CDN.',
    ],
    coreCsPrompt: 'Bạn sẽ thiết kế một hệ thống rút gọn URL đơn giản (API, schema DB, mã ngắn duy nhất, caching) như thế nào?',
  },
  12: {
    title: 'Thi thử tính giờ & Tổng duyệt phỏng vấn',
    subtitle: 'Mô phỏng phỏng vấn ẩn 35 phút với bài trộn pattern + dọn sạch hàng đợi Đỏ.',
    coreCsTitle: 'Behavioral STAR & Checklist phỏng vấn cuối',
    coreCsKeyPoints: [
      'Chuẩn bị 4 câu chuyện STAR ngắn gọn: lỗi khó từng debug, bất đồng quan điểm, deadline gấp, dự án tự hào.',
      'Chỉnh câu giới thiệu 60 giây nêu bật sản phẩm đã làm và tốc độ tự học.',
      'Chuẩn bị 3 câu hỏi thông minh để hỏi lại interviewer (tech stack, onboarding, review code).',
      'Thực hành nói to đủ 5 bước trên mọi bài mock: Hỏi rõ -> Brute force -> Tối ưu -> Code -> Chạy tay.',
    ],
    coreCsPrompt: 'Kể về một lần bạn mắc lỗi kỹ thuật hoặc bất đồng ý kiến với đồng đội. Bạn đã xử lý thế nào?',
  },
};

export const TOOLKIT_VI: Record<string, { summary: string; notes: Record<string, string> }> = {
  'list-slicing': {
    summary: 'Mảng động cho chuỗi, stack và duyệt theo index. Tránh insert/pop ở đầu mảng vì tốn O(n).',
    notes: {
      'arr[i] / arr.append(x)': 'Thêm cuối trung bình O(1)',
      'arr.pop()': 'Dùng làm Stack (LIFO)',
      'arr.pop(0) / arr.insert(0, x)': 'Tránh dùng; thay bằng collections.deque',
      'arr[l:r] / arr[::-1]': 'Tạo bản sao mới độ dài k',
    },
  },
  'dict-defaultdict': {
    summary: 'Trụ cột bảng băm cho Two Sum, gom nhóm anagram, danh sách kề đồ thị và memoization.',
    notes: {
      'd[k] / k in d / d.get(k, 0)': 'Tra cứu, thêm, xóa trung bình O(1)',
      'defaultdict(list)': 'Không lo KeyError khi append vào nhóm',
      'd.items() / d.values()': 'Duyệt cặp key-value gọn gàng',
    },
  },
  'set-ops': {
    summary: 'Kiểm tra tồn tại O(1) cho phát hiện chu trình, đánh dấu ô đã thăm và bài dãy liên tiếp.',
    notes: {
      'x in s / s.add(x) / s.discard(x)': 'Tra cứu băm trung bình O(1)',
      'a & b / a | b / a - b': 'Giao, hợp, hiệu hai tập hợp',
    },
  },
  counter: {
    summary: 'Tạo bảng tần suất tức thì cho anagram, cửa sổ trượt ký tự và bài Top-K.',
    notes: {
      'Counter(s)': 'Đếm phần tử hashable',
      'c.most_common(k)': 'Tự dùng heap bên trong khi truyền k',
      'c1 == c2': 'So sánh phân phối tần suất',
    },
  },
  deque: {
    summary: 'Thêm/xóa O(1) cả hai đầu — bắt buộc cho hàng đợi BFS, cửa sổ trượt max và duyệt lưới đa nguồn.',
    notes: {
      'q.append(x) / q.appendleft(x)': 'Thêm cuối hoặc đầu hàng đợi',
      'q.pop() / q.popleft()': 'Lấy ra FIFO chuẩn O(1)',
    },
  },
  heapq: {
    summary: 'Python chỉ có min-heap. Đảo dấu số để làm max-heap, dùng tuple (priority, item) cho Dijkstra & K-closest.',
    notes: {
      'heapq.heapify(arr)': 'Dựng heap tại chỗ tuyến tính O(n)',
      'heappush(h, x) / heappop(h)': 'Giữ phần tử nhỏ nhất ở h[0]',
      'h[0]': 'Xem nhanh phần tử nhỏ nhất',
    },
  },
  bisect: {
    summary: 'Hàm lower_bound / upper_bound viết bằng C trên list đã sort. Vẫn nên luyện tự code binary search tay trước.',
    notes: {
      'bisect_left(arr, x)': 'Vị trí đầu tiên có arr[i] >= x',
      'bisect_right(arr, x)': 'Vị trí đầu tiên có arr[i] > x',
    },
  },
  'lru-cache': {
    summary: 'Biến hàm đệ quy thuần túy thành DP memoization top-down chỉ với một dòng decorator.',
    notes: {
      '@cache (Python 3.9+)': 'Bảng memo không giới hạn theo từng trạng thái',
      'sys.setrecursionlimit()': 'Chỉ tăng khi DFS/DP quá sâu',
    },
  },
  sorting: {
    summary: 'Timsort ổn định O(n log n). Dùng tuple key để xử lý sắp xếp nhiều tiêu chí trong bài intervals và tie-break.',
    notes: {
      'arr.sort(key=...)': 'Sắp xếp tại chỗ, bộ nhớ xấu nhất O(n)',
      'sorted(iterable, key=...)': 'Trả về một list mới',
    },
  },
  'python-gotchas': {
    summary: 'Các bẫy nhỏ của Python dễ khiến bạn mất điểm dưới áp lực 45 phút phỏng vấn.',
    notes: {
      '"".join(chars)': 'Tránh s += ch bên trong vòng lặp',
      'int(a / b) vs a // b': '-3 // 2 == -2 (floor); int(-3/2) == -1',
      'ord(c) - ord("a")': 'Ánh xạ chữ thường a..z về 0..25',
    },
  },
};

export const BIG_O_VI: Record<string, string> = {
  'n <= 12': 'Hoán vị (Permutations), TSP, N-Queens',
  'n <= 22': 'Tập con (Subsets), Backtracking, Bitmask DP',
  'n <= 400': 'Floyd-Warshall, 3D DP',
  'n <= 5,000': '2D DP (LCS/Edit Distance), vòng lặp lồng',
  'n <= 200,000': 'Sorting, Heaps, Binary Search, Chia để trị',
  'n <= 1,000,000': 'HashMap, Two Pointers, Sliding Window, Monotonic Stack, BFS/DFS',
  'n > 10^8': 'Binary Search theo đáp án, Toán, Bit Manipulation',
};

export const RESOURCES_VI: Record<string, string> = {
  'py-collections': 'Tài liệu gốc cho deque (hàng đợi O(1)), Counter (đếm tần suất) và defaultdict (danh sách kề).',
  'py-heapq': 'Hướng dẫn chính thức về heapify, heappush, heappop, nlargest và priority queue.',
  'py-bisect': 'Ngữ nghĩa chính xác của bisect_left và bisect_right — cực quan trọng cho ranh giới tìm kiếm nhị phân và LIS O(n log n).',
  'py-functools': 'Cách dùng @cache cho DP top-down gọn gàng và lưu ý đối số phải hashable.',
  'py-time-complexity': 'Bảng Big-O thật của CPython cho list, deque, set và dict để không nói sai độ phức tạp.',
  'py-sorting-howto': 'Hàm key, so sánh tuple, tính ổn định và mẹo dùng Timsort hiệu quả.',
  'neetcode-roadmap': 'Cây phụ thuộc trực quan theo từng pattern kèm video giải Python ngắn gọn.',
  'striver-a2z': 'Sheet đi từng bước từ số 0 rất được fresher SWE tin dùng để xây trực giác sâu.',
  'grind-75': 'Phiên bản nâng cấp tùy biến được từ Blind 75, xếp bài theo tần suất phỏng vấn và số tuần còn lại.',
  'tih-coding': 'Hướng dẫn thực chiến cách hỏi lại ràng buộc, trình bày brute force -> tối ưu và chạy tay.',
  'tih-cheatsheets': 'Checklist edge cases ngắn gọn cho từng cấu trúc dữ liệu phỏng vấn chính.',
  'cp-algos': 'Chứng minh rõ ràng và code chuẩn cho DSU, Dijkstra, Topological Sort và DP.',
  'sliding-window-guide': 'Bất biến mở rộng/thu hẹp cửa sổ giúp giải gọn hầu hết bài chuỗi con.',
  'binary-search-invariant': 'Một mẫu Python thống nhất cho tìm kiếm thường, mảng xoay và BS theo đáp án.',
  'monotonic-stack-guide': 'Khi nào dùng stack tăng vs giảm cho Next Greater Element và Daily Temperatures.',
  'backtracking-guide': 'Cho thấy khung choose -> explore -> unchoose gom chung Subsets, Combination Sum và Permutations.',
  'dp-patterns-guide': 'Phân nhóm DP thành Min/Max Path, Đếm số cách, Ra quyết định và Chuỗi từ trực giác trước.',
  'graph-study-guide': 'Phân loại rõ các pattern đồ thị phỏng vấn từ flood-fill trên lưới tới Kahn topo sort.',
  'tree-dfs-bfs-guide': 'Mô hình tư duy đệ quy top-down vs bottom-up, diameter/path sum và bất biến BST.',
  'linked-list-patterns': 'Thói quen an toàn với con trỏ: dummy head, fast/slow và đảo chiều tại chỗ.',
  'interval-patterns': 'Vì sao sắp xếp theo start vs end giải quyết Merge Intervals, Non-overlapping và Meeting Rooms.',
  'trie-guide': 'Khi nào Trie dạng dict thắng hash set cho autocomplete, wildcard và truy vấn tiền tố.',
  'hash-table-guide': 'Cơ chế load factor, chaining và hashability ảnh hưởng đến hiệu năng dict O(1).',
  'design-gurus-14': 'Bài viết kinh điển chỉ rõ "tín hiệu trong đề bài" giúp chọn đúng pattern ngay.',
  'realpython-dsa': 'So sánh dễ đọc giữa list, tuple, dict, set, queue và priority queue chuẩn Python.',
  'visualgo': 'Hoạt ảnh tương tác từng bước cho xoay BST, binary heap, BFS/DFS và Dijkstra.',
  'big-o-cheatsheet': 'Biểu đồ tốc độ tăng và bảng thời gian/bộ nhớ trung bình & xấu nhất.',
  'recursion-tree-viz': 'Trực quan hóa bài toán con trùng lặp và nhánh cắt tỉa cho hàm đệ quy Python ngay trên trình duyệt.',
  'usfca-viz': 'Sandbox nhanh gọn để nghịch Union-Find, Trie, Topological Sort và AVL/BST.',
  'refactoring-guru': 'Minh họa trực quan cho Factory, Strategy, Observer, Singleton và tư duy OOP sạch.',
  'sqlbolt': 'Bài tập tương tác nhanh cho JOIN, GROUP BY, HAVING và subquery hay hỏi vòng fresher.',
  'use-the-index-luke': 'Tài liệu miễn phí hay nhất giải thích B-Tree, composite index và lý do truy vấn chậm.',
  'ostep': 'Giáo trình kinh điển miễn phí về process vs thread, lock, deadlock và bộ nhớ ảo.',
  'mdn-http': 'Tổng quan chuẩn từ Mozilla về HTTP/1.1–3, header, caching, cookie, CORS và status codes.',
  'system-design-primer': 'Tài liệu súc tích về load balancer, caching, DB replication và kiến thức nền fresher cần biết.',
  'realpython-memory': 'Giải thích reference counting, garbage collection, tính mutable và tác động của GIL.',
  'tih-behavioral': 'Cách kể chuyện thực tập, đồ án và xử lý bất đồng rõ ràng bằng khung STAR.',
  'pramp': 'Luyện phỏng vấn nói to dưới đồng hồ 45 phút thật với lập trình viên khác.',
  'python-tutor': 'Chạy từng dòng code Python để soi trực tiếp call stack, vùng nhớ heap, tham chiếu và cách con trỏ thay đổi.',
  'vnoi-wiki': 'Thư viện thuật toán tiếng Việt đầy đủ về tìm kiếm nhị phân, stack, cây, đồ thị, quay lui và quy hoạch động kèm chứng minh rõ ràng.',
  'tih-array': 'Cẩm nang phỏng vấn trọng tâm cho duyệt mảng, prefix sum, two pointers, sliding window và các lỗi biên thường gặp.',
  'tih-stack': 'Hướng dẫn ngắn gọn về mô hình LIFO, kiểm tra ngoặc, lưu trạng thái và kỹ thuật monotonic stack trong phỏng vấn.',
  'tih-tree': 'Tổng hợp thiết yếu về duyệt cây DFS/BFS, tính chất sắp thứ tự của BST, bất biến đệ quy và các trường hợp biên hay bị sót.',
  'tih-graph': 'Tài liệu thực chiến về danh sách kề, bài toán lưới ma trận, mẫu BFS/DFS, phát hiện chu trình và sắp xếp topo.',
  'tih-dp': 'Cách nhận diện bài toán con trùng lặp, xác định trạng thái/công thức chuyển và đi mượt mà từ memoization sang tabulation.',
};
