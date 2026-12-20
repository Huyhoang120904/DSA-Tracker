import { PythonToolkitItem } from './types';

export const PYTHON_TOOLKIT_ITEMS: PythonToolkitItem[] = [
  {
    id: 'list-slicing',
    name: 'List & Slicing',
    module: 'built-in list',
    summary: 'Dynamic array for sequences, stacks, and index-based iteration. Watch out for O(n) inserts/pops at index 0.',
    operations: [
      { op: 'arr[i] / arr.append(x)', complexity: 'O(1)', note: 'Amortized O(1) push at end' },
      { op: 'arr.pop()', complexity: 'O(1)', note: 'Use as a Stack (LIFO)' },
      { op: 'arr.pop(0) / arr.insert(0, x)', complexity: 'O(n)', note: 'Avoid; use collections.deque instead' },
      { op: 'arr[l:r] / arr[::-1]', complexity: 'O(k)', note: 'Creates a copy of length k' },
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
    summary: 'Hash map backbone for Two Sum, grouping anagrams, adjacency lists, and memoization caches.',
    operations: [
      { op: 'd[k] / k in d / d.get(k, 0)', complexity: 'O(1)', note: 'Average lookup, insert, delete' },
      { op: 'defaultdict(list)', complexity: 'O(1)', note: 'No KeyError when appending to buckets' },
      { op: 'd.items() / d.values()', complexity: 'O(n)', note: 'Iterate key-value pairs cleanly' },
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
    summary: 'Constant-time membership checks for cycle detection, visited grids, and duplicate/sequence problems.',
    operations: [
      { op: 'x in s / s.add(x) / s.discard(x)', complexity: 'O(1)', note: 'Average case hash lookup' },
      { op: 'a & b / a | b / a - b', complexity: 'O(min/sum)', note: 'Intersection, union, difference' },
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
    summary: 'Instant frequency maps for anagrams, sliding window character counts, and Top-K problems.',
    operations: [
      { op: 'Counter(s)', complexity: 'O(n)', note: 'Counts hashable elements' },
      { op: 'c.most_common(k)', complexity: 'O(n log k)', note: 'Uses heap internally when k given' },
      { op: 'c1 == c2', complexity: 'O(k)', note: 'Compares frequency distributions' },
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
    summary: 'O(1) push/pop on both ends — mandatory for BFS queues, sliding window max, and multi-source grid traversal.',
    operations: [
      { op: 'q.append(x) / q.appendleft(x)', complexity: 'O(1)', note: 'Push right or left end' },
      { op: 'q.pop() / q.popleft()', complexity: 'O(1)', note: 'True FIFO queue pop' },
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
    summary: 'Python only ships a min-heap. Negate values for a max-heap, and put tuples (priority, item) for Dijkstra & K-closest.',
    operations: [
      { op: 'heapq.heapify(arr)', complexity: 'O(n)', note: 'Linear time in-place heap build' },
      { op: 'heappush(h, x) / heappop(h)', complexity: 'O(log n)', note: 'Maintains min at h[0]' },
      { op: 'h[0]', complexity: 'O(1)', note: 'Peek smallest element' },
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
    summary: 'C-backed lower_bound / upper_bound on sorted lists. Always practice writing manual binary search first.',
    operations: [
      { op: 'bisect_left(arr, x)', complexity: 'O(log n)', note: 'First index where arr[i] >= x' },
      { op: 'bisect_right(arr, x)', complexity: 'O(log n)', note: 'First index where arr[i] > x' },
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
    summary: 'Turn any pure recursive function into top-down memoized DP in one decorator line during interviews.',
    operations: [
      { op: '@cache (Python 3.9+)', complexity: 'O(states)', note: 'Unbounded memo table per call' },
      { op: 'sys.setrecursionlimit()', complexity: 'O(1)', note: 'Raise only for deep DFS/DP if needed' },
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
    summary: 'Stable O(n log n) Timsort. Tuple keys solve multi-criteria interval and tie-breaking problems cleanly.',
    operations: [
      { op: 'arr.sort(key=...)', complexity: 'O(n log n)', note: 'In-place, O(n) worst-case space' },
      { op: 'sorted(iterable, key=...)', complexity: 'O(n log n)', note: 'Returns a new list' },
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
    summary: 'Tiny Python quirks that trip candidates under 45-minute interview pressure.',
    operations: [
      { op: '"".join(chars)', complexity: 'O(n)', note: 'Avoid s += ch inside loops' },
      { op: 'int(a / b) vs a // b', complexity: 'O(1)', note: '-3 // 2 == -2 in Python (floor); int(-3/2) == -1' },
      { op: 'ord(c) - ord("a")', complexity: 'O(1)', note: 'Map lowercase letters to 0..25' },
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

export const BIG_O_QUICK_TABLE = [
  { constraint: 'n <= 12', maxComplexity: 'O(n!) or O(n * 2^n)', typicalPattern: 'Permutations, TSP, N-Queens' },
  { constraint: 'n <= 22', maxComplexity: 'O(2^n)', typicalPattern: 'Subsets, Backtracking, Bitmask DP' },
  { constraint: 'n <= 400', maxComplexity: 'O(n^3)', typicalPattern: 'Floyd-Warshall, 3D DP' },
  { constraint: 'n <= 5,000', maxComplexity: 'O(n^2)', typicalPattern: '2D DP (LCS/Edit Distance), Nested Loops' },
  { constraint: 'n <= 200,000', maxComplexity: 'O(n log n)', typicalPattern: 'Sorting, Heaps, Binary Search, Divide & Conquer' },
  { constraint: 'n <= 1,000,000', maxComplexity: 'O(n)', typicalPattern: 'HashMap, Two Pointers, Sliding Window, Monotonic Stack, BFS/DFS' },
  { constraint: 'n > 10^8', maxComplexity: 'O(log n) or O(1)', typicalPattern: 'Binary Search on Answer, Math, Bit Manipulation' },
];
