import type { UnifiedQuickRefRow, UnifiedToolkitItem } from '@/content/schema';

export const DSA_TOOLKIT: UnifiedToolkitItem[] = [
  {
    id: 'list-slicing',
    name: 'List & Slicing',
    module: 'built-in list',
    summary: {
      vi: 'Mảng động cho chuỗi, stack và duyệt theo index. Tránh insert/pop ở đầu mảng vì tốn O(n).',
      en: 'Dynamic array for sequences, stacks, and index-based iteration. Watch out for O(n) inserts/pops at index 0.',
    },
    operations: [
      {
        op: 'arr[i] / arr.append(x)',
        complexity: 'O(1)',
        note: {
          vi: 'Thêm cuối trung bình O(1)',
          en: 'Amortized O(1) push at end',
        },
      },
      {
        op: 'arr.pop()',
        complexity: 'O(1)',
        note: {
          vi: 'Dùng làm Stack (LIFO)',
          en: 'Use as a Stack (LIFO)',
        },
      },
      {
        op: 'arr.pop(0) / arr.insert(0, x)',
        complexity: 'O(n)',
        note: {
          vi: 'Tránh dùng; thay bằng collections.deque',
          en: 'Avoid; use collections.deque instead',
        },
      },
      {
        op: 'arr[l:r] / arr[::-1]',
        complexity: 'O(k)',
        note: {
          vi: 'Tạo bản sao mới độ dài k',
          en: 'Creates a copy of length k',
        },
      },
    ],
    snippet: `nums = [3, 1, 4, 1, 5]
for i, val in enumerate(nums):
    pass

# Reverse copy vs in-place
rev = nums[::-1]
nums.reverse()

# 2D grid initialization (never use [[0]*c]*r!)
rows, cols = 3, 4
grid = [[0] * cols for _ in range(rows)]`,
    docUrl: 'https://docs.python.org/3/tutorial/datastructures.html#more-on-lists',
  },
  {
    id: 'dict-defaultdict',
    name: 'dict & defaultdict',
    module: 'collections.defaultdict',
    summary: {
      vi: 'Trụ cột bảng băm cho Two Sum, gom nhóm anagram, danh sách kề đồ thị và memoization.',
      en: 'Hash map backbone for Two Sum, grouping anagrams, adjacency lists, and memoization caches.',
    },
    operations: [
      {
        op: 'd[k] / k in d / d.get(k, 0)',
        complexity: 'O(1)',
        note: {
          vi: 'Tra cứu, thêm, xóa trung bình O(1)',
          en: 'Average lookup, insert, delete',
        },
      },
      {
        op: 'defaultdict(list)',
        complexity: 'O(1)',
        note: {
          vi: 'Không lo KeyError khi append vào nhóm',
          en: 'No KeyError when appending to buckets',
        },
      },
      {
        op: 'd.items() / d.values()',
        complexity: 'O(n)',
        note: {
          vi: 'Duyệt cặp key-value gọn gàng',
          en: 'Iterate key-value pairs cleanly',
        },
      },
    ],
    snippet: `from collections import defaultdict

graph = defaultdict(list)
for u, v in edges:
    graph[u].append(v)
    graph[v].append(u)

# Frequency map without imports
seen = {}
for num in nums:
    seen[num] = seen.get(num, 0) + 1`,
    docUrl: 'https://docs.python.org/3/library/collections.html#collections.defaultdict',
  },
  {
    id: 'set-ops',
    name: 'set (Hash Set)',
    module: 'built-in set',
    summary: {
      vi: 'Kiểm tra tồn tại O(1) cho phát hiện chu trình, đánh dấu ô đã thăm và bài dãy liên tiếp.',
      en: 'Constant-time membership checks for cycle detection, visited grids, and duplicate/sequence problems.',
    },
    operations: [
      {
        op: 'x in s / s.add(x) / s.discard(x)',
        complexity: 'O(1)',
        note: {
          vi: 'Tra cứu băm trung bình O(1)',
          en: 'Average case hash lookup',
        },
      },
      {
        op: 'a & b / a | b / a - b',
        complexity: 'O(min/sum)',
        note: {
          vi: 'Giao, hợp, hiệu hai tập hợp',
          en: 'Intersection, union, difference',
        },
      },
    ],
    snippet: `visited = set()
num_set = set(nums)

# Longest consecutive sequence check
for n in num_set:
    if (n - 1) not in num_set:
        length = 1
        while (n + length) in num_set:
            length += 1`,
    docUrl: 'https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset',
  },
  {
    id: 'counter',
    name: 'Counter',
    module: 'collections.Counter',
    summary: {
      vi: 'Tạo bảng tần suất tức thì cho anagram, cửa sổ trượt ký tự và bài Top-K.',
      en: 'Instant frequency maps for anagrams, sliding window character counts, and Top-K problems.',
    },
    operations: [
      {
        op: 'Counter(s)',
        complexity: 'O(n)',
        note: {
          vi: 'Đếm phần tử hashable',
          en: 'Counts hashable elements',
        },
      },
      {
        op: 'c.most_common(k)',
        complexity: 'O(n log k)',
        note: {
          vi: 'Tự dùng heap bên trong khi truyền k',
          en: 'Uses heap internally when k given',
        },
      },
      {
        op: 'c1 == c2',
        complexity: 'O(k)',
        note: {
          vi: 'So sánh phân phối tần suất',
          en: 'Compares frequency distributions',
        },
      },
    ],
    snippet: `from collections import Counter

s_count = Counter("anagram")
t_count = Counter("nagaram")
assert s_count == t_count

# Top 2 frequent items
top_two = [item for item, _ in Counter(nums).most_common(2)]`,
    docUrl: 'https://docs.python.org/3/library/collections.html#collections.Counter',
  },
  {
    id: 'deque',
    name: 'deque (Queue / Monotonic)',
    module: 'collections.deque',
    summary: {
      vi: 'Thêm/xóa O(1) cả hai đầu — bắt buộc cho hàng đợi BFS, cửa sổ trượt max và duyệt lưới đa nguồn.',
      en: 'O(1) push/pop on both ends — mandatory for BFS queues, sliding window max, and multi-source grid traversal.',
    },
    operations: [
      {
        op: 'q.append(x) / q.appendleft(x)',
        complexity: 'O(1)',
        note: {
          vi: 'Thêm cuối hoặc đầu hàng đợi',
          en: 'Push right or left end',
        },
      },
      {
        op: 'q.pop() / q.popleft()',
        complexity: 'O(1)',
        note: {
          vi: 'Lấy ra FIFO chuẩn O(1)',
          en: 'True FIFO queue pop',
        },
      },
    ],
    snippet: `from collections import deque

q = deque([start])
visited = {start}
steps = 0

while q:
    for _ in range(len(q)):  # exact level snapshot
        node = q.popleft()
        for nei in graph[node]:
            if nei not in visited:
                visited.add(nei)
                q.append(nei)
    steps += 1`,
    docUrl: 'https://docs.python.org/3/library/collections.html#collections.deque',
  },
  {
    id: 'heapq',
    name: 'heapq (Min / Max Heap)',
    module: 'heapq',
    summary: {
      vi: 'Python chỉ có min-heap. Đảo dấu số để làm max-heap, dùng tuple (priority, item) cho Dijkstra & K-closest.',
      en: 'Python only ships a min-heap. Negate values for a max-heap, and put tuples (priority, item) for Dijkstra & K-closest.',
    },
    operations: [
      {
        op: 'heapq.heapify(arr)',
        complexity: 'O(n)',
        note: {
          vi: 'Dựng heap tại chỗ tuyến tính O(n)',
          en: 'Linear time in-place heap build',
        },
      },
      {
        op: 'heappush(h, x) / heappop(h)',
        complexity: 'O(log n)',
        note: {
          vi: 'Giữ phần tử nhỏ nhất ở h[0]',
          en: 'Maintains min at h[0]',
        },
      },
      {
        op: 'h[0]',
        complexity: 'O(1)',
        note: {
          vi: 'Xem nhanh phần tử nhỏ nhất',
          en: 'Peek smallest element',
        },
      },
    ],
    snippet: `import heapq

# Keep Top-K largest using min-heap of size k
min_heap = []
for num in nums:
    heapq.heappush(min_heap, num)
    if len(min_heap) > k:
        heapq.heappop(min_heap)

# Max-heap trick: negate numbers
max_heap = [-x for x in nums]
heapq.heapify(max_heap)
largest = -heapq.heappop(max_heap)`,
    docUrl: 'https://docs.python.org/3/library/heapq.html',
  },
  {
    id: 'bisect',
    name: 'bisect (Binary Search)',
    module: 'bisect',
    summary: {
      vi: 'Hàm lower_bound / upper_bound viết bằng C trên list đã sort. Vẫn nên luyện tự code binary search tay trước.',
      en: 'C-backed lower_bound / upper_bound on sorted lists. Always practice writing manual binary search first.',
    },
    operations: [
      {
        op: 'bisect_left(arr, x)',
        complexity: 'O(log n)',
        note: {
          vi: 'Vị trí đầu tiên có arr[i] >= x',
          en: 'First index where arr[i] >= x',
        },
      },
      {
        op: 'bisect_right(arr, x)',
        complexity: 'O(log n)',
        note: {
          vi: 'Vị trí đầu tiên có arr[i] > x',
          en: 'First index where arr[i] > x',
        },
      },
    ],
    snippet: `from bisect import bisect_left, bisect_right

arr = [1, 2, 2, 4, 7]
lo = bisect_left(arr, 2)   # 1
hi = bisect_right(arr, 2)  # 3

# Exact manual template
l, r = 0, len(arr) - 1
while l <= r:
    mid = l + (r - l) // 2
    if arr[mid] == target:
        return mid
    elif arr[mid] < target:
        l = mid + 1
    else:
        r = mid - 1`,
    docUrl: 'https://docs.python.org/3/library/bisect.html',
  },
  {
    id: 'lru-cache',
    name: 'lru_cache / cache (DP Memo)',
    module: 'functools',
    summary: {
      vi: 'Biến hàm đệ quy thuần túy thành DP memoization top-down chỉ với một dòng decorator.',
      en: 'Turn any pure recursive function into top-down memoized DP in one decorator line during interviews.',
    },
    operations: [
      {
        op: '@cache (Python 3.9+)',
        complexity: 'O(states)',
        note: {
          vi: 'Bảng memo không giới hạn theo từng trạng thái',
          en: 'Unbounded memo table per call',
        },
      },
      {
        op: 'sys.setrecursionlimit()',
        complexity: 'O(1)',
        note: {
          vi: 'Chỉ tăng khi DFS/DP quá sâu',
          en: 'Raise only for deep DFS/DP if needed',
        },
      },
    ],
    snippet: `from functools import cache

@cache
def dfs(i: int) -> int:
    if i >= len(nums):
        return 0
    return max(nums[i] + dfs(i + 2), dfs(i + 1))

# Note: pass hashable args (int, str, tuple), never lists!`,
    docUrl: 'https://docs.python.org/3/library/functools.html#functools.cache',
  },
  {
    id: 'sorting',
    name: 'Sorting & Custom Keys',
    module: 'built-in Timsort',
    summary: {
      vi: 'Timsort ổn định O(n log n). Dùng tuple key để xử lý sắp xếp nhiều tiêu chí trong bài intervals và tie-break.',
      en: 'Stable O(n log n) Timsort. Tuple keys solve multi-criteria interval and tie-breaking problems cleanly.',
    },
    operations: [
      {
        op: 'arr.sort(key=...)',
        complexity: 'O(n log n)',
        note: {
          vi: 'Sắp xếp tại chỗ, bộ nhớ xấu nhất O(n)',
          en: 'In-place, O(n) worst-case space',
        },
      },
      {
        op: 'sorted(iterable, key=...)',
        complexity: 'O(n log n)',
        note: {
          vi: 'Trả về một list mới',
          en: 'Returns a new list',
        },
      },
    ],
    snippet: `# Sort intervals by start ascending, end descending
intervals.sort(key=lambda iv: (iv[0], -iv[1]))

# Sort words by length then alphabetically
words.sort(key=lambda w: (len(w), w))

# Safe sentinels for min/max tracking
best_min = float("inf")
best_max = float("-inf")`,
    docUrl: 'https://docs.python.org/3/howto/sorting.html',
  },
  {
    id: 'python-gotchas',
    name: 'Interview Gotchas & Strings',
    module: 'str / math / typing',
    summary: {
      vi: 'Các bẫy nhỏ của Python dễ khiến bạn mất điểm dưới áp lực 45 phút phỏng vấn.',
      en: 'Tiny Python quirks that trip candidates under 45-minute interview pressure.',
    },
    operations: [
      {
        op: '"".join(chars)',
        complexity: 'O(n)',
        note: {
          vi: 'Tránh s += ch bên trong vòng lặp',
          en: 'Avoid s += ch inside loops',
        },
      },
      {
        op: 'int(a / b) vs a // b',
        complexity: 'O(1)',
        note: {
          vi: '-3 // 2 == -2 (floor); int(-3/2) == -1',
          en: '-3 // 2 == -2 in Python (floor); int(-3/2) == -1',
        },
      },
      {
        op: 'ord(c) - ord("a")',
        complexity: 'O(1)',
        note: {
          vi: 'Ánh xạ chữ thường a..z về 0..25',
          en: 'Map lowercase letters to 0..25',
        },
      },
    ],
    snippet: `# Truncate toward zero for negative division (RPN!)
trunc_div = int(a / b)

# Build strings in O(n)
parts = []
for ch in text:
    if ch.isalnum():
        parts.append(ch.lower())
clean = "".join(parts)

# Check integer tuple key for anagrams
count = [0] * 26
for ch in word:
    count[ord(ch) - ord("a")] += 1
key = tuple(count)`,
    docUrl: 'https://wiki.python.org/moin/TimeComplexity',
  },
];

export const DSA_QUICK_REF: UnifiedQuickRefRow[] = [
  {
    constraint: 'n <= 12',
    maxComplexity: 'O(n!) or O(n * 2^n)',
    typicalPattern: {
      vi: 'Hoán vị (Permutations), TSP, N-Queens',
      en: 'Permutations, TSP, N-Queens',
    },
  },
  {
    constraint: 'n <= 22',
    maxComplexity: 'O(2^n)',
    typicalPattern: {
      vi: 'Tập con (Subsets), Backtracking, Bitmask DP',
      en: 'Subsets, Backtracking, Bitmask DP',
    },
  },
  {
    constraint: 'n <= 400',
    maxComplexity: 'O(n^3)',
    typicalPattern: {
      vi: 'Floyd-Warshall, 3D DP',
      en: 'Floyd-Warshall, 3D DP',
    },
  },
  {
    constraint: 'n <= 5,000',
    maxComplexity: 'O(n^2)',
    typicalPattern: {
      vi: '2D DP (LCS/Edit Distance), vòng lặp lồng',
      en: '2D DP (LCS/Edit Distance), Nested Loops',
    },
  },
  {
    constraint: 'n <= 200,000',
    maxComplexity: 'O(n log n)',
    typicalPattern: {
      vi: 'Sorting, Heaps, Binary Search, Chia để trị',
      en: 'Sorting, Heaps, Binary Search, Divide & Conquer',
    },
  },
  {
    constraint: 'n <= 1,000,000',
    maxComplexity: 'O(n)',
    typicalPattern: {
      vi: 'HashMap, Two Pointers, Sliding Window, Monotonic Stack, BFS/DFS',
      en: 'HashMap, Two Pointers, Sliding Window, Monotonic Stack, BFS/DFS',
    },
  },
  {
    constraint: 'n > 10^8',
    maxComplexity: 'O(log n) or O(1)',
    typicalPattern: {
      vi: 'Binary Search theo đáp án, Toán, Bit Manipulation',
      en: 'Binary Search on Answer, Math, Bit Manipulation',
    },
  },
];
