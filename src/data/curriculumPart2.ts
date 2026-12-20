import { Problem } from './types';

export const PROBLEMS_PART_2: Problem[] = [
  // ================= WEEK 7: Heaps & Intervals (Days 42..48, 8 problems) =================
  {
    id: 'w7-kth-largest-stream',
    week: 7,
    dayIndex: 42,
    slotType: 'weekday',
    title: 'Kth Largest Element in a Stream',
    leetcodeNum: 703,
    leetcodeUrl: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/',
    difficulty: 'Easy',
    topic: 'Heaps & Intervals',
    pattern: 'Bounded Min-Heap of Size K',
    timeComplexity: 'O(log k) / add',
    spaceComplexity: 'O(k)',
    pythonToolkit: ['heapq'],
    hint: 'Keep ONLY the k largest elements seen so far in a min-heap. The heap root `min_heap[0]` is always the k-th largest.',
    pythonTemplate: `import heapq

class KthLargest:
    def __init__(self, k: int, nums: list[int]):
        self.k = k
        self.heap = nums[:]
        heapq.heapify(self.heap)
        while len(self.heap) > k:
            heapq.heappop(self.heap)

    def add(self, val: int) -> int:
        heapq.heappush(self.heap, val)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)
        return self.heap[0]`,
    edgeCases: ['Initial nums has fewer than k elements', 'Negative numbers in stream', 'k == 1'],
  },
  {
    id: 'w7-last-stone-weight',
    week: 7,
    dayIndex: 43,
    slotType: 'weekday',
    title: 'Last Stone Weight',
    leetcodeNum: 1046,
    leetcodeUrl: 'https://leetcode.com/problems/last-stone-weight/',
    difficulty: 'Easy',
    topic: 'Heaps & Intervals',
    pattern: 'Max-Heap via Negation',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['heapq'],
    hint: 'Negate every stone weight so Python heapq behaves like a max-heap. Smash the top two until 0 or 1 stone remains.',
    pythonTemplate: `import heapq

def lastStoneWeight(stones: list[int]) -> int:
    max_heap = [-s for s in stones]
    heapq.heapify(max_heap)
    while len(max_heap) > 1:
        y = -heapq.heappop(max_heap)
        x = -heapq.heappop(max_heap)
        if y != x:
            heapq.heappush(max_heap, -(y - x))
    return -max_heap[0] if max_heap else 0`,
    edgeCases: ['All stones destroy each other -> 0', 'Single stone input', 'Equal weights pushed nothing back'],
  },
  {
    id: 'w7-k-closest-points',
    week: 7,
    dayIndex: 44,
    slotType: 'weekday',
    title: 'K Closest Points to Origin',
    leetcodeNum: 973,
    leetcodeUrl: 'https://leetcode.com/problems/k-closest-points-to-origin/',
    difficulty: 'Medium',
    topic: 'Heaps & Intervals',
    pattern: 'Min-Heap Tuple Priority',
    timeComplexity: 'O(n + k log n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['heapq'],
    hint: 'Skip sqrt! Compare squared distances `x*x + y*y`. Heapify `(dist, x, y)` in O(n) and pop k times.',
    pythonTemplate: `import heapq

def kClosest(points: list[list[int]], k: int) -> list[list[int]]:
    heap = [(x * x + y * y, x, y) for x, y in points]
    heapq.heapify(heap)
    res = []
    for _ in range(k):
        _, x, y = heapq.heappop(heap)
        res.append([x, y])
    return res`,
    edgeCases: ['Points tied at equal distance', 'Origin [0, 0] in input', 'k == len(points)'],
  },
  {
    id: 'w7-kth-largest-array',
    week: 7,
    dayIndex: 45,
    slotType: 'weekday',
    title: 'Kth Largest Element in an Array',
    leetcodeNum: 215,
    leetcodeUrl: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
    difficulty: 'Medium',
    topic: 'Heaps & Intervals',
    pattern: 'Min-Heap of Size K',
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    pythonToolkit: ['heapq'],
    hint: 'Maintain a min-heap of size k (beats full sort when k << n). Mention Quickselect O(n) average as follow-up.',
    pythonTemplate: `import heapq

def findKthLargest(nums: list[int], k: int) -> int:
    heap = []
    for n in nums:
        heapq.heappush(heap, n)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
    edgeCases: ['Duplicate values count separately toward k', 'k == 1 or k == len(nums)', 'All negative numbers'],
  },
  {
    id: 'w7-insert-interval',
    week: 7,
    dayIndex: 46,
    slotType: 'weekday',
    title: 'Insert Interval',
    leetcodeNum: 57,
    leetcodeUrl: 'https://leetcode.com/problems/insert-interval/',
    difficulty: 'Medium',
    topic: 'Heaps & Intervals',
    pattern: '3-Phase Sorted Interval Sweep',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['list'],
    hint: 'Handle 3 clean cases per existing interval: strictly before newInterval, strictly after newInterval (return early!), or overlapping (expand min start / max end).',
    pythonTemplate: `def insert(intervals: list[list[int]], newInterval: list[int]) -> list[list[int]]:
    res = []
    for i, (s, e) in enumerate(intervals):
        if newInterval[1] < s:
            res.append(newInterval)
            return res + intervals[i:]
        elif newInterval[0] > e:
            res.append([s, e])
        else:
            newInterval = [min(newInterval[0], s), max(newInterval[1], e)]
    res.append(newInterval)
    return res`,
    edgeCases: ['Empty intervals list', 'newInterval touches endpoint [1,3] & [3,5]', 'newInterval belongs at very end'],
  },
  {
    id: 'w7-merge-intervals',
    week: 7,
    dayIndex: 47,
    slotType: 'saturday',
    title: 'Merge Intervals',
    leetcodeNum: 56,
    leetcodeUrl: 'https://leetcode.com/problems/merge-intervals/',
    difficulty: 'Medium',
    topic: 'Heaps & Intervals',
    pattern: 'Sort by Start + Merge Overlap',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['list.sort'],
    hint: 'Sort by start time. If `start <= output[-1][1]`, extend `output[-1][1] = max(output[-1][1], end)`.',
    pythonTemplate: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda iv: iv[0])
    output = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= output[-1][1]:
            output[-1][1] = max(output[-1][1], end)
        else:
            output.append([start, end])
    return output`,
    edgeCases: ['One interval completely encloses another [1,10] & [2,3]', 'Unsorted input', 'Touching endpoints merge'],
  },
  {
    id: 'w7-non-overlapping-intervals',
    week: 7,
    dayIndex: 47,
    slotType: 'saturday',
    title: 'Non-overlapping Intervals',
    leetcodeNum: 435,
    leetcodeUrl: 'https://leetcode.com/problems/non-overlapping-intervals/',
    difficulty: 'Medium',
    topic: 'Heaps & Intervals',
    pattern: 'Greedy Keep Earliest End',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['list.sort'],
    hint: 'Sort by start (or end). On overlap, increment removals and KEEP the interval with the smaller end time so room stays open.',
    pythonTemplate: `def eraseOverlapIntervals(intervals: list[list[int]]) -> int:
    intervals.sort(key=lambda iv: iv[0])
    removed = 0
    prev_end = intervals[0][1]
    for start, end in intervals[1:]:
        if start >= prev_end:
            prev_end = end
        else:
            removed += 1
            prev_end = min(prev_end, end)
    return removed`,
    edgeCases: ['Touching endpoints [1,2] & [2,3] do NOT overlap', 'All identical intervals', 'Single interval -> 0'],
  },
  {
    id: 'w7-meeting-rooms-ii',
    week: 7,
    dayIndex: 48,
    slotType: 'sunday',
    title: 'Meeting Rooms II',
    leetcodeNum: 253,
    leetcodeUrl: 'https://leetcode.com/problems/meeting-rooms-ii/',
    difficulty: 'Medium',
    topic: 'Heaps & Intervals',
    pattern: 'Two-Array Sweep Line',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['sorted', 'two pointers'],
    hint: 'Sort starts and ends independently. Walk chronologically: if start < end a new room is needed; else a meeting freed a room.',
    pythonTemplate: `def minMeetingRooms(intervals: list[list[int]]) -> int:
    starts = sorted(iv[0] for iv in intervals)
    ends = sorted(iv[1] for iv in intervals)
    s = e = rooms = best = 0
    while s < len(starts):
        if starts[s] < ends[e]:
            rooms += 1
            s += 1
        else:
            rooms -= 1
            e += 1
        best = max(best, rooms)
    return best`,
    edgeCases: ['Meeting ending at 10 and next starting at 10 reuse the same room', 'Empty list -> 0', 'All meetings overlap'],
  },

  // ================= WEEK 8: Backtracking & Greedy (Days 49..55, 8 problems) =================
  {
    id: 'w8-subsets',
    week: 8,
    dayIndex: 49,
    slotType: 'weekday',
    title: 'Subsets',
    leetcodeNum: 78,
    leetcodeUrl: 'https://leetcode.com/problems/subsets/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: 'Include / Exclude Decision Tree',
    timeComplexity: 'O(n · 2^n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['recursion', 'list.copy'],
    hint: 'For index i, branch twice: append nums[i] & recurse, then pop & recurse. Always snapshot `path.copy()` at the leaf.',
    pythonTemplate: `def subsets(nums: list[int]) -> list[list[int]]:
    res, path = [], []
    def dfs(i: int):
        if i == len(nums):
            res.append(path.copy())
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return res`,
    edgeCases: ['Forgetting .copy() leaves empty lists in res', 'Single element -> [[], [x]]', 'Output includes empty subset []'],
  },
  {
    id: 'w8-combination-sum',
    week: 8,
    dayIndex: 50,
    slotType: 'weekday',
    title: 'Combination Sum',
    leetcodeNum: 39,
    leetcodeUrl: 'https://leetcode.com/problems/combination-sum/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: 'Unbounded Choice Backtracking',
    timeComplexity: 'O(2^t)',
    spaceComplexity: 'O(t)',
    pythonToolkit: ['recursion', 'list.copy'],
    hint: 'To avoid duplicate permutations like [2,3] and [3,2], branch on: reuse index `i`, OR permanently advance to `i + 1`.',
    pythonTemplate: `def combinationSum(candidates: list[int], target: int) -> list[list[int]]:
    res, path = [], []
    def dfs(i: int, total: int):
        if total == target:
            res.append(path.copy())
            return
        if i >= len(candidates) or total > target:
            return
        path.append(candidates[i])
        dfs(i, total + candidates[i])
        path.pop()
        dfs(i + 1, total)
    dfs(0, 0)
    return res`,
    edgeCases: ['No combination sums to target', 'Same candidate reused multiple times', 'Stop immediately when total > target'],
  },
  {
    id: 'w8-permutations',
    week: 8,
    dayIndex: 51,
    slotType: 'weekday',
    title: 'Permutations',
    leetcodeNum: 46,
    leetcodeUrl: 'https://leetcode.com/problems/permutations/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: 'Used-Set Backtracking',
    timeComplexity: 'O(n · n!)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['set', 'recursion'],
    hint: 'Maintain a `used` set (or boolean array). Choose any unused number, recurse, then undo both `path.pop()` and `used.remove()`.',
    pythonTemplate: `def permute(nums: list[int]) -> list[list[int]]:
    res, path, used = [], [], set()
    def backtrack():
        if len(path) == len(nums):
            res.append(path.copy())
            return
        for n in nums:
            if n in used:
                continue
            used.add(n)
            path.append(n)
            backtrack()
            path.pop()
            used.remove(n)
    backtrack()
    return res`,
    edgeCases: ['Single element [[x]]', 'Negative integers', 'Remember to copy path at base case'],
  },
  {
    id: 'w8-word-search',
    week: 8,
    dayIndex: 52,
    slotType: 'weekday',
    title: 'Word Search',
    leetcodeNum: 79,
    leetcodeUrl: 'https://leetcode.com/problems/word-search/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: 'Grid DFS Backtracking',
    timeComplexity: 'O(m · n · 3^L)',
    spaceComplexity: 'O(L)',
    pythonToolkit: ['set', 'recursion'],
    hint: 'Mark `(r, c)` visited on entry and remove it when unwinding so other paths can reuse that cell.',
    pythonTemplate: `def exist(board: list[list[str]], word: str) -> bool:
    rows, cols = len(board), len(board[0])
    visited = set()

    def dfs(r: int, c: int, i: int) -> bool:
        if i == len(word):
            return True
        if (
            r < 0 or c < 0 or r >= rows or c >= cols
            or board[r][c] != word[i]
            or (r, c) in visited
        ):
            return False
        visited.add((r, c))
        found = (
            dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1)
            or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1)
        )
        visited.remove((r, c))
        return found

    return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))`,
    edgeCases: ['1×1 board matching single-char word', 'Word longer than rows*cols', 'Reusing same cell is forbidden'],
  },
  {
    id: 'w8-maximum-subarray',
    week: 8,
    dayIndex: 53,
    slotType: 'weekday',
    title: 'Maximum Subarray',
    leetcodeNum: 53,
    leetcodeUrl: 'https://leetcode.com/problems/maximum-subarray/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: "Kadane's Running Prefix",
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['max'],
    hint: 'If the running sum ever drops below 0, carrying it forward only hurts the next subarray — reset `curr = 0`.',
    pythonTemplate: `def maxSubArray(nums: list[int]) -> int:
    best = nums[0]
    curr = 0
    for n in nums:
        if curr < 0:
            curr = 0
        curr += n
        best = max(best, curr)
    return best`,
    edgeCases: ['All negative array returns largest single element', 'Single element array', 'Zeros mixed with negatives'],
  },
  {
    id: 'w8-jump-game',
    week: 8,
    dayIndex: 54,
    slotType: 'saturday',
    title: 'Jump Game',
    leetcodeNum: 55,
    leetcodeUrl: 'https://leetcode.com/problems/jump-game/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: 'Backward Goal Shift Greedy',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['reverse loop'],
    hint: 'Start `goal = len(nums) - 1` and walk backwards. Whenever `i + nums[i] >= goal`, shift `goal = i`.',
    pythonTemplate: `def canJump(nums: list[int]) -> bool:
    goal = len(nums) - 1
    for i in range(len(nums) - 2, -1, -1):
        if i + nums[i] >= goal:
            goal = i
    return goal == 0`,
    edgeCases: ['Single element [0] -> True', 'Zero trap [3, 2, 1, 0, 4] -> False', 'Zero right at the end is fine'],
  },
  {
    id: 'w8-jump-game-ii',
    week: 8,
    dayIndex: 54,
    slotType: 'saturday',
    title: 'Jump Game II',
    leetcodeNum: 45,
    leetcodeUrl: 'https://leetcode.com/problems/jump-game-ii/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: 'BFS-Style Greedy Window',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['max'],
    hint: 'Maintain the reachable layer `[l, r]`. Find the farthest index reachable from `[l, r]`, jump once (`jumps += 1`), and shift the window.',
    pythonTemplate: `def jump(nums: list[int]) -> int:
    l = r = jumps = 0
    while r < len(nums) - 1:
        farthest = 0
        for i in range(l, r + 1):
            farthest = max(farthest, i + nums[i])
        l = r + 1
        r = farthest
        jumps += 1
    return jumps`,
    edgeCases: ['Single element [0] -> 0 jumps', 'Already can reach end on jump 1', 'Large jump overshoots last index'],
  },
  {
    id: 'w8-gas-station',
    week: 8,
    dayIndex: 55,
    slotType: 'sunday',
    title: 'Gas Station',
    leetcodeNum: 134,
    leetcodeUrl: 'https://leetcode.com/problems/gas-station/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: 'Total Feasibility + Greedy Reset',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['sum'],
    hint: 'If `sum(gas) < sum(cost)`, return -1 immediately. Otherwise reset `start = i + 1` whenever running tank dips below 0.',
    pythonTemplate: `def canCompleteCircuit(gas: list[int], cost: list[int]) -> int:
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            tank = 0
            start = i + 1
    return start`,
    edgeCases: ['Total gas equals total cost (exact solution)', 'Single station', 'Impossible loop -> -1'],
  },

  // ================= WEEK 9: Graphs — Grids & Traversal (Days 56..62, 8 problems) =================
  {
    id: 'w9-number-of-islands',
    week: 9,
    dayIndex: 56,
    slotType: 'weekday',
    title: 'Number of Islands',
    leetcodeNum: 200,
    leetcodeUrl: 'https://leetcode.com/problems/number-of-islands/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Grid Flood-Fill DFS/BFS',
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    pythonToolkit: ['set', 'collections.deque'],
    hint: 'Scan every cell. When you hit unvisited "1", increment island count and sink/mark the entire connected component.',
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
    edgeCases: ['Grid elements are strings "1"/"0", not ints', 'All water -> 0', '4-directional only (no diagonals)'],
  },
  {
    id: 'w9-max-area-island',
    week: 9,
    dayIndex: 57,
    slotType: 'weekday',
    title: 'Max Area of Island',
    leetcodeNum: 695,
    leetcodeUrl: 'https://leetcode.com/problems/max-area-of-island/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Grid DFS Counting',
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    pythonToolkit: ['set', 'max'],
    hint: 'Return `1 + sum of 4 neighbors` from DFS to measure each connected island area cleanly.',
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
    edgeCases: ['All zeros -> 0', 'Single land cell -> 1', 'Ask interviewer before mutating input grid'],
  },
  {
    id: 'w9-clone-graph',
    week: 9,
    dayIndex: 58,
    slotType: 'weekday',
    title: 'Clone Graph',
    leetcodeNum: 133,
    leetcodeUrl: 'https://leetcode.com/problems/clone-graph/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'DFS + Old-to-Clone Hash Map',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    pythonToolkit: ['dict', 'recursion'],
    hint: 'Store `old_to_new[node] = copy` BEFORE recursing into neighbors so cycles return the existing clone instead of looping forever.',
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
    edgeCases: ['Empty graph node is None', 'Single node with no neighbors', 'Cycles back to starting node'],
  },
  {
    id: 'w9-rotting-oranges',
    week: 9,
    dayIndex: 59,
    slotType: 'weekday',
    title: 'Rotting Oranges',
    leetcodeNum: 994,
    leetcodeUrl: 'https://leetcode.com/problems/rotting-oranges/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Multi-Source Level BFS',
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    pythonToolkit: ['collections.deque'],
    hint: 'Seed the queue with ALL initially rotten oranges at minute 0, count `fresh`, and stop as soon as `fresh == 0`.',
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
    edgeCases: ['Zero fresh oranges initially -> 0', 'Unreachable isolated fresh orange -> -1', 'Stop loop when fresh == 0 to avoid extra minute'],
  },
  {
    id: 'w9-pacific-atlantic',
    week: 9,
    dayIndex: 60,
    slotType: 'weekday',
    title: 'Pacific Atlantic Water Flow',
    leetcodeNum: 417,
    leetcodeUrl: 'https://leetcode.com/problems/pacific-atlantic-water-flow/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Reverse Border-Inward DFS',
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    pythonToolkit: ['set'],
    hint: 'Walk UPHILL from the Pacific borders into `pac` set and from the Atlantic borders into `atl` set. Answer is `pac & atl`.',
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
    edgeCases: ['Equal height neighbors allow flow (>=)', '1×1 grid flows to both oceans', 'Top-right and bottom-left corners touch both'],
  },
  {
    id: 'w9-surrounded-regions',
    week: 9,
    dayIndex: 61,
    slotType: 'saturday',
    title: 'Surrounded Regions',
    leetcodeNum: 130,
    leetcodeUrl: 'https://leetcode.com/problems/surrounded-regions/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Border-Inward Safe Marking',
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    pythonToolkit: ['recursion'],
    hint: 'Instead of hunting surrounded O regions, DFS from border Os to temporarily mark them "T". Then flip remaining O->X and T->O.',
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
    edgeCases: ['All border Os stay untouched', '2×2 grid flips nothing', 'In-place mutation required'],
  },
  {
    id: 'w9-walls-and-gates',
    week: 9,
    dayIndex: 61,
    slotType: 'saturday',
    title: 'Walls and Gates',
    leetcodeNum: 286,
    leetcodeUrl: 'https://leetcode.com/problems/walls-and-gates/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Multi-Source Shortest-Path BFS',
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    pythonToolkit: ['collections.deque'],
    hint: 'Start BFS simultaneously from EVERY gate (0). The first wave to reach an empty room (INF) guarantees the shortest distance.',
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
    edgeCases: ['Unreachable room stays INF', 'Walls (-1) block traversal', 'No gates present'],
  },
  {
    id: 'w9-word-ladder',
    week: 9,
    dayIndex: 62,
    slotType: 'sunday',
    title: 'Word Ladder',
    leetcodeNum: 127,
    leetcodeUrl: 'https://leetcode.com/problems/word-ladder/',
    difficulty: 'Hard',
    topic: 'Graphs',
    pattern: 'Wildcard Pattern Graph BFS',
    timeComplexity: 'O(N · L²)',
    spaceComplexity: 'O(N · L²)',
    pythonToolkit: ['collections.defaultdict', 'collections.deque'],
    hint: 'Pre-bucket words by wildcard patterns like `h*t`, `*ot`, `ho*` for fast neighbor lookup, then run shortest-path BFS.',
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
    edgeCases: ['endWord not in wordList -> 0', 'beginWord is not in wordList', 'Disconnected word graph -> 0'],
  },

  // ================= WEEK 10: Graphs — Topo Sort, Union-Find, Dijkstra (Days 63..69, 7 problems) =================
  {
    id: 'w10-course-schedule',
    week: 10,
    dayIndex: 63,
    slotType: 'weekday',
    title: 'Course Schedule',
    leetcodeNum: 207,
    leetcodeUrl: 'https://leetcode.com/problems/course-schedule/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: "Kahn's BFS Topological Sort",
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    pythonToolkit: ['collections.defaultdict', 'collections.deque'],
    hint: 'Build directed edges `prereq -> course` and track `indegree`. Peel zero-indegree nodes with deque; valid iff taken == numCourses.',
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
    edgeCases: ['No prerequisites -> True', 'Self-dependency [0, 0] -> False', 'Disconnected components with one cycle'],
  },
  {
    id: 'w10-course-schedule-ii',
    week: 10,
    dayIndex: 64,
    slotType: 'weekday',
    title: 'Course Schedule II',
    leetcodeNum: 210,
    leetcodeUrl: 'https://leetcode.com/problems/course-schedule-ii/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: "Kahn's Topo Order Output",
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    pythonToolkit: ['collections.defaultdict', 'collections.deque'],
    hint: 'Exact same Kahn BFS as Course Schedule, appending each popped course to `order`. Return `order` iff len == numCourses.',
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
    edgeCases: ['Cycle returns []', 'Isolated courses with 0 prerequisites included', 'Multiple valid orders allowed'],
  },
  {
    id: 'w10-connected-components',
    week: 10,
    dayIndex: 65,
    slotType: 'weekday',
    title: 'Number of Connected Components',
    leetcodeNum: 323,
    leetcodeUrl: 'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Disjoint Set Union (Union-Find)',
    timeComplexity: 'O(E · α(V))',
    spaceComplexity: 'O(V)',
    pythonToolkit: ['union-find'],
    hint: 'Start with `components = n`. Every successful `union(u, v)` merges two sets and decrements `components` by 1.',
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
    edgeCases: ['Zero edges -> n components', 'Duplicate edges handled by ra == rb check', 'Path compression + union by rank'],
  },
  {
    id: 'w10-graph-valid-tree',
    week: 10,
    dayIndex: 66,
    slotType: 'weekday',
    title: 'Graph Valid Tree',
    leetcodeNum: 261,
    leetcodeUrl: 'https://leetcode.com/problems/graph-valid-tree/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Tree Check via Union-Find',
    timeComplexity: 'O(V · α(V))',
    spaceComplexity: 'O(V)',
    pythonToolkit: ['union-find'],
    hint: 'A valid undirected tree has exactly `n - 1` edges AND zero cycles (no union connects two nodes sharing a root).',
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
    edgeCases: ['n == 1, edges == [] -> True', 'Disconnected graph with cycle still caught by ru == rv', 'Too many/few edges'],
  },
  {
    id: 'w10-redundant-connection',
    week: 10,
    dayIndex: 67,
    slotType: 'weekday',
    title: 'Redundant Connection',
    leetcodeNum: 684,
    leetcodeUrl: 'https://leetcode.com/problems/redundant-connection/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Cycle-Closing Edge (DSU)',
    timeComplexity: 'O(n · α(n))',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['union-find'],
    hint: 'Nodes are 1-indexed (`range(n + 1)`). Return the very first edge `[u, v]` whose endpoints already share the same root.',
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
    edgeCases: ['1-indexed node labels', 'Multiple cycle edges — DSU returns the last one in input order', 'Triangle graph'],
  },
  {
    id: 'w10-network-delay-time',
    week: 10,
    dayIndex: 68,
    slotType: 'saturday',
    title: 'Network Delay Time',
    leetcodeNum: 743,
    leetcodeUrl: 'https://leetcode.com/problems/network-delay-time/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: "Dijkstra's Shortest Path",
    timeComplexity: 'O(E log V)',
    spaceComplexity: 'O(V + E)',
    pythonToolkit: ['heapq', 'collections.defaultdict'],
    hint: 'Min-heap stores `(dist, node)`. Pop the closest unvisited node, record its final time, and push neighbors with `dist + weight`.',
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
    edgeCases: ['Unreachable node -> len(visited) != n -> -1', 'Skip already-visited heap entries', 'Non-negative weights required for Dijkstra'],
  },
  {
    id: 'w10-cheapest-flights-k',
    week: 10,
    dayIndex: 69,
    slotType: 'sunday',
    title: 'Cheapest Flights Within K Stops',
    leetcodeNum: 787,
    leetcodeUrl: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/',
    difficulty: 'Medium',
    topic: 'Graphs',
    pattern: 'Bellman-Ford (K+1 Relaxations)',
    timeComplexity: 'O(K · E)',
    spaceComplexity: 'O(V)',
    pythonToolkit: ['list.copy', 'float("inf")'],
    hint: 'Relax all flights `k + 1` times using a `tmp = prices.copy()` buffer each round so a single round never chains multiple stops.',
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
    edgeCases: ['k == 0 allows exactly 1 direct flight (k+1 rounds)', 'Always write into tmp copy, not prices directly', 'Unreachable destination -> -1'],
  },

  // ================= WEEK 11: Dynamic Programming (Days 70..76, 9 problems) =================
  {
    id: 'w11-climbing-stairs',
    week: 11,
    dayIndex: 70,
    slotType: 'weekday',
    title: 'Climbing Stairs',
    leetcodeNum: 70,
    leetcodeUrl: 'https://leetcode.com/problems/climbing-stairs/',
    difficulty: 'Easy',
    topic: 'Dynamic Programming',
    pattern: '1D Fibonacci DP',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['tuple swap'],
    hint: 'Ways to reach step i = ways(i-1) + ways(i-2). Roll two variables forward in O(1) space.',
    pythonTemplate: `def climbStairs(n: int) -> int:
    one, two = 1, 1
    for _ in range(n - 1):
        one, two = one + two, one
    return one`,
    edgeCases: ['n == 1 -> 1', 'n == 2 -> 2', 'Connect recurrence directly to Fibonacci'],
  },
  {
    id: 'w11-house-robber',
    week: 11,
    dayIndex: 71,
    slotType: 'weekday',
    title: 'House Robber',
    leetcodeNum: 198,
    leetcodeUrl: 'https://leetcode.com/problems/house-robber/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: 'Take / Skip 1D DP',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['max'],
    hint: 'At house n, either rob it (`rob1 + n`) or skip it (`rob2`). Track only the previous two best states.',
    pythonTemplate: `def rob(nums: list[int]) -> int:
    rob1 = rob2 = 0
    for n in nums:
        best = max(rob1 + n, rob2)
        rob1, rob2 = rob2, best
    return rob2`,
    edgeCases: ['Single house', 'Two houses', 'Skipping two consecutive houses e.g. [2, 1, 1, 2] -> 4'],
  },
  {
    id: 'w11-house-robber-ii',
    week: 11,
    dayIndex: 72,
    slotType: 'weekday',
    title: 'House Robber II',
    leetcodeNum: 213,
    leetcodeUrl: 'https://leetcode.com/problems/house-robber-ii/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: 'Circular Split into Two 1D DPs',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['slicing', 'max'],
    hint: 'First and last house cannot both be robbed. Take `max(nums[0], helper(nums[:-1]), helper(nums[1:]))`.',
    pythonTemplate: `def rob(nums: list[int]) -> int:
    def helper(arr: list[int]) -> int:
        r1 = r2 = 0
        for n in arr:
            r1, r2 = r2, max(r1 + n, r2)
        return r2
    return max(nums[0], helper(nums[:-1]), helper(nums[1:]))`,
    edgeCases: ['Single house [5] -> 5 (why nums[0] is included)', 'Two houses', 'Circular wrap-around'],
  },
  {
    id: 'w11-longest-palindromic-substring',
    week: 11,
    dayIndex: 73,
    slotType: 'weekday',
    title: 'Longest Palindromic Substring',
    leetcodeNum: 5,
    leetcodeUrl: 'https://leetcode.com/problems/longest-palindromic-substring/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: 'Expand Around Center',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['slicing'],
    hint: 'Every palindrome expands around either a single char `(i, i)` (odd) or a pair `(i, i+1)` (even).',
    pythonTemplate: `def longestPalindrome(s: str) -> str:
    best_l = best_r = 0

    def expand(l: int, r: int):
        nonlocal best_l, best_r
        while l >= 0 and r < len(s) and s[l] == s[r]:
            if (r - l) > (best_r - best_l):
                best_l, best_r = l, r
            l -= 1
            r += 1

    for i in range(len(s)):
        expand(i, i)
        expand(i, i + 1)
    return s[best_l : best_r + 1]`,
    edgeCases: ['Even-length palindrome "cbbd"', 'Single char string', 'All identical chars'],
  },
  {
    id: 'w11-coin-change',
    week: 11,
    dayIndex: 74,
    slotType: 'weekday',
    title: 'Coin Change',
    leetcodeNum: 322,
    leetcodeUrl: 'https://leetcode.com/problems/coin-change/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: 'Unbounded Knapsack Bottom-Up',
    timeComplexity: 'O(amount · coins)',
    spaceComplexity: 'O(amount)',
    pythonToolkit: ['list DP table'],
    hint: 'Greedy FAILS (e.g. coins [1,3,4], amount 6). Build `dp[a] = min(1 + dp[a - c])` initialized to `amount + 1`.',
    pythonTemplate: `def coinChange(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if a - c >= 0:
                dp[a] = min(dp[a], 1 + dp[a - c])
    return dp[amount] if dp[amount] <= amount else -1`,
    edgeCases: ['amount == 0 -> 0', 'Impossible amount -> -1', 'Coins [1, 3, 4], amount 6 -> 2 (not 3)'],
  },
  {
    id: 'w11-word-break',
    week: 11,
    dayIndex: 75,
    slotType: 'saturday',
    title: 'Word Break',
    leetcodeNum: 139,
    leetcodeUrl: 'https://leetcode.com/problems/word-break/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: '1D Prefix / Suffix DP',
    timeComplexity: 'O(n · m · k)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['set', 'slicing'],
    hint: 'Define `dp[i]` = whether `s[i:]` can be segmented. Seed `dp[len(s)] = True` and walk backward checking dictionary words.',
    pythonTemplate: `def wordBreak(s: str, wordDict: list[str]) -> bool:
    dp = [False] * (len(s) + 1)
    dp[len(s)] = True
    for i in range(len(s) - 1, -1, -1):
        for w in wordDict:
            if i + len(w) <= len(s) and s[i : i + len(w)] == w:
                if dp[i + len(w)]:
                    dp[i] = True
                    break
    return dp[0]`,
    edgeCases: ['Reusing the same word multiple times', 'Overlapping prefixes ("apple", "app")', 'Unsolvable tail'],
  },
  {
    id: 'w11-lis',
    week: 11,
    dayIndex: 75,
    slotType: 'saturday',
    title: 'Longest Increasing Subsequence',
    leetcodeNum: 300,
    leetcodeUrl: 'https://leetcode.com/problems/longest-increasing-subsequence/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: 'Patience Sorting (bisect_left)',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['bisect.bisect_left'],
    hint: 'Know the O(n²) DP first, then impress with `tails` + `bisect_left` (strictly increasing) in O(n log n).',
    pythonTemplate: `from bisect import bisect_left

def lengthOfLIS(nums: list[int]) -> int:
    tails = []
    for n in nums:
        idx = bisect_left(tails, n)
        if idx == len(tails):
            tails.append(n)
        else:
            tails[idx] = n
    return len(tails)`,
    edgeCases: ['Strictly increasing (use bisect_left, not bisect_right)', 'All identical values -> 1', 'Decreasing array -> 1'],
  },
  {
    id: 'w11-unique-paths',
    week: 11,
    dayIndex: 76,
    slotType: 'sunday',
    title: 'Unique Paths',
    leetcodeNum: 62,
    leetcodeUrl: 'https://leetcode.com/problems/unique-paths/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: '2D Grid Path DP (1D Space)',
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['list DP row'],
    hint: 'Every cell equals `right + down`. Compress the 2D table down to a single row updated right-to-left.',
    pythonTemplate: `def uniquePaths(m: int, n: int) -> int:
    row = [1] * n
    for _ in range(m - 1):
        new_row = [1] * n
        for c in range(n - 2, -1, -1):
            new_row[c] = new_row[c + 1] + row[c]
        row = new_row
    return row[0]`,
    edgeCases: ['1×1 grid -> 1', '1×n or m×1 grid -> 1', 'Mention combinatorics C(m+n-2, m-1) as bonus'],
  },
  {
    id: 'w11-lcs',
    week: 11,
    dayIndex: 76,
    slotType: 'sunday',
    title: 'Longest Common Subsequence',
    leetcodeNum: 1143,
    leetcodeUrl: 'https://leetcode.com/problems/longest-common-subsequence/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: '2D String Alignment DP',
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n)',
    pythonToolkit: ['2D list'],
    hint: 'If `text1[i] == text2[j]`, take `1 + dp[i+1][j+1]`; otherwise take `max(dp[i+1][j], dp[i][j+1])`.',
    pythonTemplate: `def longestCommonSubsequence(text1: str, text2: str) -> int:
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            if text1[i] == text2[j]:
                dp[i][j] = 1 + dp[i + 1][j + 1]
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j + 1])
    return dp[0][0]`,
    edgeCases: ['No common characters -> 0', 'Identical strings -> len', 'Never initialize 2D DP with [[0]*n]*m'],
  },

  // ================= WEEK 12: Timed Mocks & Capstone (Days 77..83, 8 mock problems) =================
  {
    id: 'w12-subarray-sum-k',
    week: 12,
    dayIndex: 77,
    slotType: 'weekday',
    title: 'Subarray Sum Equals K',
    leetcodeNum: 560,
    leetcodeUrl: 'https://leetcode.com/problems/subarray-sum-equals-k/',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'Prefix Sum + HashMap',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['dict'],
    hint: 'Sliding window fails with NEGATIVE numbers! Seed `prefix_counts = {0: 1}` and add `prefix_counts.get(curr - k, 0)`.',
    pythonTemplate: `def subarraySum(nums: list[int], k: int) -> int:
    counts = {0: 1}
    curr = res = 0
    for n in nums:
        curr += n
        res += counts.get(curr - k, 0)
        counts[curr] = counts.get(curr, 0) + 1
    return res`,
    edgeCases: ['Negative numbers break sliding window', 'k == 0', 'Forgetting {0: 1} misses subarrays starting at index 0'],
    isMockSession: true,
  },
  {
    id: 'w12-car-fleet',
    week: 12,
    dayIndex: 78,
    slotType: 'weekday',
    title: 'Car Fleet',
    leetcodeNum: 853,
    leetcodeUrl: 'https://leetcode.com/problems/car-fleet/',
    difficulty: 'Medium',
    topic: 'Stack & Binary Search',
    pattern: 'Sort + Monotonic Time Stack',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['sorted', 'zip', 'list stack'],
    hint: 'Sort cars closest to target first. If a trailing car arrives in `<=` time than the car ahead, it merges into that fleet.',
    pythonTemplate: `def carFleet(target: int, position: list[int], speed: list[int]) -> int:
    cars = sorted(zip(position, speed), reverse=True)
    stack = []
    for pos, spd in cars:
        time = (target - pos) / spd
        if not stack or time > stack[-1]:
            stack.append(time)
    return len(stack)`,
    edgeCases: ['Use float division /, not //', 'Cars arriving at exact same timestamp merge', 'Single car -> 1'],
    isMockSession: true,
  },
  {
    id: 'w12-merge-k-lists',
    week: 12,
    dayIndex: 79,
    slotType: 'weekday',
    title: 'Merge k Sorted Lists',
    leetcodeNum: 23,
    leetcodeUrl: 'https://leetcode.com/problems/merge-k-sorted-lists/',
    difficulty: 'Hard',
    topic: 'Linked Lists',
    pattern: 'Divide & Conquer / Min-Heap',
    timeComplexity: 'O(N log k)',
    spaceComplexity: 'O(k)',
    pythonToolkit: ['heapq'],
    hint: 'Push `(node.val, idx, node)` into a min-heap (include `idx` tie-breaker so Python never compares ListNode objects!).',
    pythonTemplate: `import heapq

def mergeKLists(lists):
    heap = []
    for i, node in enumerate(lists):
        if node:
            heapq.heappush(heap, (node.val, i, node))
    dummy = curr = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        curr.next = node
        curr = curr.next
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next`,
    edgeCases: ['Tie-breaker index prevents TypeError in heapq', 'Empty lists [] or [None]', 'Duplicate values across lists'],
    isMockSession: true,
  },
  {
    id: 'w12-serialize-tree',
    week: 12,
    dayIndex: 80,
    slotType: 'weekday',
    title: 'Serialize and Deserialize Binary Tree',
    leetcodeNum: 297,
    leetcodeUrl: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/',
    difficulty: 'Hard',
    topic: 'Trees',
    pattern: 'Preorder + Null Sentinel',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['str.join', 'str.split', 'iter'],
    hint: 'Preorder with "N" markers for nulls uniquely reconstructs any binary tree without needing inorder!',
    pythonTemplate: `class Codec:
    def serialize(self, root) -> str:
        vals = []
        def dfs(node):
            if not node:
                vals.append("N")
                return
            vals.append(str(node.val))
            dfs(node.left)
            dfs(node.right)
        dfs(root)
        return ",".join(vals)

    def deserialize(self, data: str):
        tokens = iter(data.split(","))
        def dfs():
            val = next(tokens)
            if val == "N":
                return None
            node = TreeNode(int(val))
            node.left = dfs()
            node.right = dfs()
            return node
        return dfs()`,
    edgeCases: ['Empty root serializes to "N"', 'Negative multi-digit integers', 'Skewed tree'],
    isMockSession: true,
  },
  {
    id: 'w12-median-data-stream',
    week: 12,
    dayIndex: 81,
    slotType: 'weekday',
    title: 'Find Median from Data Stream',
    leetcodeNum: 295,
    leetcodeUrl: 'https://leetcode.com/problems/find-median-from-data-stream/',
    difficulty: 'Hard',
    topic: 'Heaps & Intervals',
    pattern: 'Two Balanced Heaps',
    timeComplexity: 'O(log n) add, O(1) find',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['heapq'],
    hint: 'Keep lower half in a max-heap (`small`, negated) and upper half in a min-heap (`large`). Enforce `max(small) <= min(large)` and size diff <= 1.',
    pythonTemplate: `import heapq

class MedianFinder:
    def __init__(self):
        self.small = []  # max-heap (negated)
        self.large = []  # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.small, -num)
        if self.small and self.large and (-self.small[0] > self.large[0]):
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.small) > len(self.large) + 1:
            heapq.heappush(self.large, -heapq.heappop(self.small))
        if len(self.large) > len(self.small) + 1:
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def findMedian(self) -> float:
        if len(self.small) > len(self.large):
            return -self.small[0]
        if len(self.large) > len(self.small):
            return self.large[0]
        return (-self.small[0] + self.large[0]) / 2.0`,
    edgeCases: ['Odd vs even count', 'Negative values added first', 'Float average for even count'],
    isMockSession: true,
  },
  {
    id: 'w12-letter-combinations',
    week: 12,
    dayIndex: 82,
    slotType: 'saturday',
    title: 'Letter Combinations of a Phone Number',
    leetcodeNum: 17,
    leetcodeUrl: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/',
    difficulty: 'Medium',
    topic: 'Backtracking & Greedy',
    pattern: 'Digit-to-Letters Backtracking',
    timeComplexity: 'O(n · 4^n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['dict', 'recursion'],
    hint: 'Return [] cleanly for empty input. Map each digit 2..9 to its letters and branch one character per digit.',
    pythonTemplate: `def letterCombinations(digits: str) -> list[str]:
    if not digits:
        return []
    phone = {
        "2": "abc", "3": "def", "4": "ghi", "5": "jkl",
        "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz",
    }
    res, path = [], []
    def dfs(i: int):
        if i == len(digits):
            res.append("".join(path))
            return
        for ch in phone[digits[i]]:
            path.append(ch)
            dfs(i + 1)
            path.pop()
    dfs(0)
    return res`,
    edgeCases: ['Empty string "" -> [] (not [""])', 'Digits 7 and 9 have 4 letters', 'Single digit input'],
    isMockSession: true,
  },
  {
    id: 'w12-alien-dictionary',
    week: 12,
    dayIndex: 82,
    slotType: 'saturday',
    title: 'Alien Dictionary',
    leetcodeNum: 269,
    leetcodeUrl: 'https://leetcode.com/problems/alien-dictionary/',
    difficulty: 'Hard',
    topic: 'Graphs',
    pattern: 'Constraint Graph + Topo Sort',
    timeComplexity: 'O(total chars)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['set', 'collections.deque'],
    hint: 'Compare adjacent words to find the first differing char -> directed edge `c1 -> c2`. Catch invalid prefix case (`"abc"` before `"ab"`).',
    pythonTemplate: `from collections import deque

def alienOrder(words: list[str]) -> str:
    adj = {c: set() for w in words for c in w}
    indeg = {c: 0 for c in adj}
    for w1, w2 in zip(words, words[1:]):
        min_len = min(len(w1), len(w2))
        if len(w1) > len(w2) and w1[:min_len] == w2[:min_len]:
            return ""
        for c1, c2 in zip(w1, w2):
            if c1 != c2:
                if c2 not in adj[c1]:
                    adj[c1].add(c2)
                    indeg[c2] += 1
                break

    q = deque(c for c, d in indeg.items() if d == 0)
    order = []
    while q:
        c = q.popleft()
        order.append(c)
        for nxt in adj[c]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
    return "".join(order) if len(order) == len(adj) else ""`,
    edgeCases: ['Invalid prefix order returns ""', 'Deduplicate edges before incrementing indeg', 'Cycle returns ""'],
    isMockSession: true,
  },
  {
    id: 'w12-partition-equal-subset',
    week: 12,
    dayIndex: 83,
    slotType: 'sunday',
    title: 'Partition Equal Subset Sum',
    leetcodeNum: 416,
    leetcodeUrl: 'https://leetcode.com/problems/partition-equal-subset-sum/',
    difficulty: 'Medium',
    topic: 'Dynamic Programming',
    pattern: '0/1 Knapsack Subset Set DP',
    timeComplexity: 'O(n · target)',
    spaceComplexity: 'O(target)',
    pythonToolkit: ['set', 'sum'],
    hint: 'If total sum is odd, return False immediately. Track all reachable subset sums in a set targeting `total // 2`.',
    pythonTemplate: `def canPartition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    sums = {0}
    for n in nums:
        next_sums = set(sums)
        for s in sums:
            if s + n == target:
                return True
            if s + n < target:
                next_sums.add(s + n)
        sums = next_sums
    return target in sums`,
    edgeCases: ['Odd total sum -> False', 'Single element -> False', 'Do not mutate set while iterating'],
    isMockSession: true,
  },
];
