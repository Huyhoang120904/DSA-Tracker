import { Problem } from './types';

export const PROBLEMS_PART_1: Problem[] = [
  // ================= WEEK 1: Arrays & Hashing (Days 0..6, 8 problems) =================
  {
    id: 'w1-contains-duplicate',
    week: 1,
    dayIndex: 0,
    slotType: 'weekday',
    title: 'Contains Duplicate',
    leetcodeNum: 217,
    leetcodeUrl: 'https://leetcode.com/problems/contains-duplicate/',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    pattern: 'Hash Set Membership',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['set'],
    hint: 'Compare lengths of set(nums) and nums, or exit early the moment an element is already in seen.',
    pythonTemplate: `def containsDuplicate(nums: list[int]) -> bool:
    seen = set()
    for n in nums:
        if n in seen:
            return True
        seen.add(n)
    return False`,
    edgeCases: ['Empty array or 1 element', 'All identical elements', 'Negative numbers and zeros'],
  },
  {
    id: 'w1-valid-anagram',
    week: 1,
    dayIndex: 1,
    slotType: 'weekday',
    title: 'Valid Anagram',
    leetcodeNum: 242,
    leetcodeUrl: 'https://leetcode.com/problems/valid-anagram/',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    pattern: 'Frequency Counting',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['collections.Counter', 'dict'],
    hint: 'Quickly reject when len(s) != len(t). Count character frequencies in a dict or Counter and verify equality.',
    pythonTemplate: `from collections import Counter

def isAnagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    return Counter(s) == Counter(t)`,
    edgeCases: ['Different lengths', 'Empty strings', 'Unicode characters (dict beats fixed 26-array)'],
  },
  {
    id: 'w1-two-sum',
    week: 1,
    dayIndex: 2,
    slotType: 'weekday',
    title: 'Two Sum',
    leetcodeNum: 1,
    leetcodeUrl: 'https://leetcode.com/problems/two-sum/',
    difficulty: 'Easy',
    topic: 'Arrays & Hashing',
    pattern: 'Hash Map Complement Lookup',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['dict', 'enumerate'],
    hint: 'As you scan left-to-right, check if (target - num) was already stored before inserting num: index.',
    pythonTemplate: `def twoSum(nums: list[int], target: int) -> list[int]:
    prev_map = {}
    for i, n in enumerate(nums):
        diff = target - n
        if diff in prev_map:
            return [prev_map[diff], i]
        prev_map[n] = i
    return []`,
    edgeCases: ['Duplicate values like [3, 3], target=6', 'Negative numbers', 'Using the same element twice is forbidden'],
  },
  {
    id: 'w1-group-anagrams',
    week: 1,
    dayIndex: 3,
    slotType: 'weekday',
    title: 'Group Anagrams',
    leetcodeNum: 49,
    leetcodeUrl: 'https://leetcode.com/problems/group-anagrams/',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'Canonical Tuple Key',
    timeComplexity: 'O(n · k)',
    spaceComplexity: 'O(n · k)',
    pythonToolkit: ['collections.defaultdict', 'tuple', 'ord'],
    hint: 'Instead of sorting each string in O(k log k), build a 26-length frequency list and convert to tuple() as the dict key.',
    pythonTemplate: `from collections import defaultdict

def groupAnagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for s in strs:
        count = [0] * 26
        for ch in s:
            count[ord(ch) - ord("a")] += 1
        groups[tuple(count)].append(s)
    return list(groups.values())`,
    edgeCases: ['Array with empty strings [""]', 'Single-character strings', 'No anagrams share a group'],
  },
  {
    id: 'w1-top-k-frequent',
    week: 1,
    dayIndex: 4,
    slotType: 'weekday',
    title: 'Top K Frequent Elements',
    leetcodeNum: 347,
    leetcodeUrl: 'https://leetcode.com/problems/top-k-frequent-elements/',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'Bucket Sort by Frequency',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['collections.Counter', 'list'],
    hint: 'Max possible frequency is len(nums). Create buckets indexed by frequency and walk from the right until you collect k items.',
    pythonTemplate: `from collections import Counter

def topKFrequent(nums: list[int], k: int) -> list[int]:
    freq = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, count in freq.items():
        buckets[count].append(num)

    res = []
    for c in range(len(buckets) - 1, 0, -1):
        for num in buckets[c]:
            res.append(num)
            if len(res) == k:
                return res
    return res`,
    edgeCases: ['k equals number of unique elements', 'All elements identical', 'Negative numbers in input'],
  },
  {
    id: 'w1-product-except-self',
    week: 1,
    dayIndex: 5,
    slotType: 'saturday',
    title: 'Product of Array Except Self',
    leetcodeNum: 238,
    leetcodeUrl: 'https://leetcode.com/problems/product-of-array-except-self/',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'Prefix & Suffix Pass',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['list'],
    hint: 'Store prefix products in res going left-to-right, then multiply by a running postfix scalar going right-to-left (no division!).',
    pythonTemplate: `def productExceptSelf(nums: list[int]) -> list[int]:
    res = [1] * len(nums)
    prefix = 1
    for i in range(len(nums)):
        res[i] = prefix
        prefix *= nums[i]
    postfix = 1
    for i in range(len(nums) - 1, -1, -1):
        res[i] *= postfix
        postfix *= nums[i]
    return res`,
    edgeCases: ['Contains one zero', 'Contains two or more zeros', 'Contains negative values'],
  },
  {
    id: 'w1-encode-decode-strings',
    week: 1,
    dayIndex: 5,
    slotType: 'saturday',
    title: 'Encode and Decode Strings',
    leetcodeNum: 271,
    leetcodeUrl: 'https://leetcode.com/problems/encode-and-decode-strings/',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'Length-Prefixed Framing',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['str.join', 'slicing'],
    hint: 'Any delimiter alone can appear inside a string. Prefix every string with `<len>#<content>` so the decoder reads exact length.',
    pythonTemplate: `def encode(strs: list[str]) -> str:
    return "".join(f"{len(s)}#{s}" for s in strs)

def decode(s: str) -> list[str]:
    res, i = [], 0
    while i < len(s):
        j = i
        while s[j] != "#":
            j += 1
        length = int(s[i:j])
        res.append(s[j + 1 : j + 1 + length])
        i = j + 1 + length
    return res`,
    edgeCases: ['Strings containing "#" or digits', 'Empty strings inside list [""]', 'Empty list []'],
  },
  {
    id: 'w1-longest-consecutive',
    week: 1,
    dayIndex: 6,
    slotType: 'sunday',
    title: 'Longest Consecutive Sequence',
    leetcodeNum: 128,
    leetcodeUrl: 'https://leetcode.com/problems/longest-consecutive-sequence/',
    difficulty: 'Medium',
    topic: 'Arrays & Hashing',
    pattern: 'Sequence Start Detection',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['set'],
    hint: 'Only begin counting upward from n when (n - 1) is NOT in the set — guaranteeing every element is visited at most twice.',
    pythonTemplate: `def longestConsecutive(nums: list[int]) -> int:
    num_set = set(nums)
    best = 0
    for n in num_set:
        if (n - 1) not in num_set:
            length = 1
            while (n + length) in num_set:
                length += 1
            best = max(best, length)
    return best`,
    edgeCases: ['Empty array returns 0', 'Duplicate values inside sequence', 'Negative consecutive numbers'],
  },

  // ================= WEEK 2: Two Pointers & Sliding Window (Days 7..13, 8 problems) =================
  {
    id: 'w2-valid-palindrome',
    week: 2,
    dayIndex: 7,
    slotType: 'weekday',
    title: 'Valid Palindrome',
    leetcodeNum: 125,
    leetcodeUrl: 'https://leetcode.com/problems/valid-palindrome/',
    difficulty: 'Easy',
    topic: 'Two Pointers & Sliding Window',
    pattern: 'Opposite-End Pointers',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['str.isalnum', 'str.lower'],
    hint: 'Move l right and r left past non-alphanumeric characters, then compare s[l].lower() with s[r].lower().',
    pythonTemplate: `def isPalindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1
        r -= 1
    return True`,
    edgeCases: ['Empty or punctuation-only string (True)', 'Mixed uppercase and lowercase', 'Digits like "0P" (False)'],
  },
  {
    id: 'w2-two-sum-ii',
    week: 2,
    dayIndex: 8,
    slotType: 'weekday',
    title: 'Two Sum II — Input Array Is Sorted',
    leetcodeNum: 167,
    leetcodeUrl: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
    difficulty: 'Medium',
    topic: 'Two Pointers & Sliding Window',
    pattern: 'Opposite-End Pointers',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['list'],
    hint: 'Because the array is sorted, sum > target means decrease r; sum < target means increase l. Return 1-indexed positions.',
    pythonTemplate: `def twoSum(numbers: list[int], target: int) -> list[int]:
    l, r = 0, len(numbers) - 1
    while l < r:
        curr = numbers[l] + numbers[r]
        if curr > target:
            r -= 1
        elif curr < target:
            l += 1
        else:
            return [l + 1, r + 1]
    return []`,
    edgeCases: ['Remember 1-based return indices', 'Negative numbers in sorted array', 'Duplicate values summing to target'],
  },
  {
    id: 'w2-3sum',
    week: 2,
    dayIndex: 9,
    slotType: 'weekday',
    title: '3Sum',
    leetcodeNum: 15,
    leetcodeUrl: 'https://leetcode.com/problems/3sum/',
    difficulty: 'Medium',
    topic: 'Two Pointers & Sliding Window',
    pattern: 'Sort + Fix One + Two Pointers',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['list.sort'],
    hint: 'Sort first. Fix nums[i] (skip duplicates of i), then run Two Sum II on i+1..n-1 and skip duplicate l values after a match.',
    pythonTemplate: `def threeSum(nums: list[int]) -> list[list[int]]:
    res = []
    nums.sort()
    for i, a in enumerate(nums):
        if a > 0:
            break
        if i > 0 and a == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            total = a + nums[l] + nums[r]
            if total > 0:
                r -= 1
            elif total < 0:
                l += 1
            else:
                res.append([a, nums[l], nums[r]])
                l += 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return res`,
    edgeCases: ['All zeros [0, 0, 0, 0] -> [[0, 0, 0]]', 'No valid triplet -> []', 'Duplicate values across i and l'],
  },
  {
    id: 'w2-container-most-water',
    week: 2,
    dayIndex: 10,
    slotType: 'weekday',
    title: 'Container With Most Water',
    leetcodeNum: 11,
    leetcodeUrl: 'https://leetcode.com/problems/container-with-most-water/',
    difficulty: 'Medium',
    topic: 'Two Pointers & Sliding Window',
    pattern: 'Greedy Opposite Pointers',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['min', 'max'],
    hint: 'Area is limited by the shorter wall. Moving the taller wall can only shrink width without raising height — always move the shorter side.',
    pythonTemplate: `def maxArea(height: list[int]) -> int:
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        area = (r - l) * min(height[l], height[r])
        best = max(best, area)
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best`,
    edgeCases: ['Only 2 lines', 'Equal heights on both ends', 'Zero-height bars'],
  },
  {
    id: 'w2-buy-sell-stock',
    week: 2,
    dayIndex: 11,
    slotType: 'weekday',
    title: 'Best Time to Buy and Sell Stock',
    leetcodeNum: 121,
    leetcodeUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
    difficulty: 'Easy',
    topic: 'Two Pointers & Sliding Window',
    pattern: 'Sliding Window Min Tracking',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['min', 'max'],
    hint: 'Track the lowest price seen so far (buy day) and update max profit at every later day.',
    pythonTemplate: `def maxProfit(prices: list[int]) -> int:
    min_price = float("inf")
    best = 0
    for p in prices:
        min_price = min(min_price, p)
        best = max(best, p - min_price)
    return best`,
    edgeCases: ['Strictly decreasing prices -> 0', 'Single price -> 0', 'Max profit occurs near the start'],
  },
  {
    id: 'w2-longest-substring-no-repeat',
    week: 2,
    dayIndex: 12,
    slotType: 'saturday',
    title: 'Longest Substring Without Repeating Characters',
    leetcodeNum: 3,
    leetcodeUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    difficulty: 'Medium',
    topic: 'Two Pointers & Sliding Window',
    pattern: 'Variable Sliding Window + Set',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, m))',
    pythonToolkit: ['set'],
    hint: 'Expand r one character at a time. While s[r] is already inside the window set, remove s[l] and increment l.',
    pythonTemplate: `def lengthOfLongestSubstring(s: str) -> int:
    char_set = set()
    l = best = 0
    for r, ch in enumerate(s):
        while ch in char_set:
            char_set.remove(s[l])
            l += 1
        char_set.add(ch)
        best = max(best, r - l + 1)
    return best`,
    edgeCases: ['Empty string "" -> 0', 'All identical "bbbb" -> 1', 'Spaces and symbols inside string'],
  },
  {
    id: 'w2-longest-repeating-replacement',
    week: 2,
    dayIndex: 12,
    slotType: 'saturday',
    title: 'Longest Repeating Character Replacement',
    leetcodeNum: 424,
    leetcodeUrl: 'https://leetcode.com/problems/longest-repeating-character-replacement/',
    difficulty: 'Medium',
    topic: 'Two Pointers & Sliding Window',
    pattern: 'Variable Window + Max Freq',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['dict'],
    hint: 'Window is valid when (window_len - max_freq) <= k. Track max_freq in the window and shrink l when invalid.',
    pythonTemplate: `def characterReplacement(s: str, k: int) -> int:
    count = {}
    l = max_f = best = 0
    for r, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        max_f = max(max_f, count[ch])
        while (r - l + 1) - max_f > k:
            count[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best`,
    edgeCases: ['k == 0', 'k >= len(s)', 'All characters already identical'],
  },
  {
    id: 'w2-minimum-window-substring',
    week: 2,
    dayIndex: 13,
    slotType: 'sunday',
    title: 'Minimum Window Substring',
    leetcodeNum: 76,
    leetcodeUrl: 'https://leetcode.com/problems/minimum-window-substring/',
    difficulty: 'Hard',
    topic: 'Two Pointers & Sliding Window',
    pattern: 'Have/Need Sliding Window',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(m)',
    pythonToolkit: ['collections.Counter', 'dict'],
    hint: 'Maintain `have` (how many unique chars in t meet required count) and `need = len(count_t)`. Shrink l while have == need.',
    pythonTemplate: `from collections import Counter

def minWindow(s: str, t: str) -> str:
    if not t or not s:
        return ""
    need_map = Counter(t)
    window = {}
    have, need = 0, len(need_map)
    best_len, best_pair = float("inf"), (-1, -1)
    l = 0
    for r, ch in enumerate(s):
        window[ch] = window.get(ch, 0) + 1
        if ch in need_map and window[ch] == need_map[ch]:
            have += 1
        while have == need:
            if (r - l + 1) < best_len:
                best_len = r - l + 1
                best_pair = (l, r)
            left_ch = s[l]
            window[left_ch] -= 1
            if left_ch in need_map and window[left_ch] < need_map[left_ch]:
                have -= 1
            l += 1
    l, r = best_pair
    return s[l : r + 1] if best_len != float("inf") else ""`,
    edgeCases: ['t longer than s -> ""', 'Duplicate chars inside t like "AA"', 'No valid window exists'],
  },

  // ================= WEEK 3: Stack & Binary Search (Days 14..20, 9 problems) =================
  {
    id: 'w3-valid-parentheses',
    week: 3,
    dayIndex: 14,
    slotType: 'weekday',
    title: 'Valid Parentheses',
    leetcodeNum: 20,
    leetcodeUrl: 'https://leetcode.com/problems/valid-parentheses/',
    difficulty: 'Easy',
    topic: 'Stack & Binary Search',
    pattern: 'Matching Stack',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['list', 'dict'],
    hint: 'Push opening brackets. On a closing bracket, check stack is non-empty and top matches via a close->open map.',
    pythonTemplate: `def isValid(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return not stack`,
    edgeCases: ['Starts with closing bracket "]"', 'Unclosed opening brackets "(("', 'Odd string length'],
  },
  {
    id: 'w3-min-stack',
    week: 3,
    dayIndex: 15,
    slotType: 'weekday',
    title: 'Min Stack',
    leetcodeNum: 155,
    leetcodeUrl: 'https://leetcode.com/problems/min-stack/',
    difficulty: 'Medium',
    topic: 'Stack & Binary Search',
    pattern: 'Auxiliary Min Stack',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['list'],
    hint: 'Store a parallel min_stack where each slot records the minimum value at or below that height — O(1) for every op.',
    pythonTemplate: `class MinStack:
    def __init__(self):
        self.stack = []
        self.min_stack = []

    def push(self, val: int) -> None:
        self.stack.append(val)
        curr_min = min(val, self.min_stack[-1] if self.min_stack else val)
        self.min_stack.append(curr_min)

    def pop(self) -> None:
        self.stack.pop()
        self.min_stack.pop()

    def top(self) -> int:
        return self.stack[-1]

    def getMin(self) -> int:
        return self.min_stack[-1]`,
    edgeCases: ['Duplicate minimums popped one at a time', 'Negative values', 'Push after stack becomes empty'],
  },
  {
    id: 'w3-daily-temperatures',
    week: 3,
    dayIndex: 16,
    slotType: 'weekday',
    title: 'Daily Temperatures',
    leetcodeNum: 739,
    leetcodeUrl: 'https://leetcode.com/problems/daily-temperatures/',
    difficulty: 'Medium',
    topic: 'Stack & Binary Search',
    pattern: 'Monotonic Decreasing Stack',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['list', 'enumerate'],
    hint: 'Keep indices of unresolved colder days in a decreasing stack. Pop whenever today is strictly warmer and record (i - prev_i).',
    pythonTemplate: `def dailyTemperatures(temperatures: list[int]) -> list[int]:
    res = [0] * len(temperatures)
    stack = []  # indices of monotonically decreasing temps
    for i, temp in enumerate(temperatures):
        while stack and temp > temperatures[stack[-1]]:
            prev_i = stack.pop()
            res[prev_i] = i - prev_i
        stack.append(i)
    return res`,
    edgeCases: ['Strictly decreasing temps -> all 0s', 'Equal temps do NOT pop (strictly warmer)', 'Single element'],
  },
  {
    id: 'w3-binary-search',
    week: 3,
    dayIndex: 17,
    slotType: 'weekday',
    title: 'Binary Search',
    leetcodeNum: 704,
    leetcodeUrl: 'https://leetcode.com/problems/binary-search/',
    difficulty: 'Easy',
    topic: 'Stack & Binary Search',
    pattern: 'Classic Binary Search',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['bisect'],
    hint: 'Lock in `l, r = 0, len(nums) - 1` and `while l <= r:`. Use `l + (r - l) // 2` as an overflow-safe habit.',
    pythonTemplate: `def search(nums: list[int], target: int) -> int:
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = l + (r - l) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1`,
    edgeCases: ['Target smaller than min or larger than max', 'Single-element array', 'Target not found'],
  },
  {
    id: 'w3-search-2d-matrix',
    week: 3,
    dayIndex: 18,
    slotType: 'weekday',
    title: 'Search a 2D Matrix',
    leetcodeNum: 74,
    leetcodeUrl: 'https://leetcode.com/problems/search-a-2d-matrix/',
    difficulty: 'Medium',
    topic: 'Stack & Binary Search',
    pattern: 'Flattened Index Binary Search',
    timeComplexity: 'O(log(m · n))',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['divmod'],
    hint: 'Treat the sorted m×n matrix as a single sorted array of length m*n. Map index `mid` to `row, col = divmod(mid, cols)`.',
    pythonTemplate: `def searchMatrix(matrix: list[list[int]], target: int) -> bool:
    rows, cols = len(matrix), len(matrix[0])
    l, r = 0, rows * cols - 1
    while l <= r:
        mid = l + (r - l) // 2
        row, col = divmod(mid, cols)
        val = matrix[row][col]
        if val == target:
            return True
        elif val < target:
            l = mid + 1
        else:
            r = mid - 1
    return False`,
    edgeCases: ['1×1 matrix', 'Single row or single column', 'Target lies between end of row r and start of row r+1'],
  },
  {
    id: 'w3-koko-eating-bananas',
    week: 3,
    dayIndex: 19,
    slotType: 'saturday',
    title: 'Koko Eating Bananas',
    leetcodeNum: 875,
    leetcodeUrl: 'https://leetcode.com/problems/koko-eating-bananas/',
    difficulty: 'Medium',
    topic: 'Stack & Binary Search',
    pattern: 'Binary Search on Answer',
    timeComplexity: 'O(n log M)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['math.ceil'],
    hint: 'Speed k lives in [1, max(piles)]. Feasibility `hours(k) <= h` is monotonic — binary search for the smallest valid k.',
    pythonTemplate: `import math

def minEatingSpeed(piles: list[int], h: int) -> int:
    l, r = 1, max(piles)
    ans = r
    while l <= r:
        k = l + (r - l) // 2
        hours = sum(math.ceil(p / k) for p in piles)
        if hours <= h:
            ans = k
            r = k - 1
        else:
            l = k + 1
    return ans`,
    edgeCases: ['h == len(piles) -> must return max(piles)', 'Huge pile values (avoid linear scan)', 'Single pile'],
  },
  {
    id: 'w3-find-min-rotated',
    week: 3,
    dayIndex: 19,
    slotType: 'saturday',
    title: 'Find Minimum in Rotated Sorted Array',
    leetcodeNum: 153,
    leetcodeUrl: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',
    difficulty: 'Medium',
    topic: 'Stack & Binary Search',
    pattern: 'Rotated Binary Search',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['list'],
    hint: 'Compare nums[mid] with nums[r]. If nums[mid] > nums[r], the pivot (min) must lie strictly to the right (l = mid + 1).',
    pythonTemplate: `def findMin(nums: list[int]) -> int:
    l, r = 0, len(nums) - 1
    while l < r:
        mid = l + (r - l) // 2
        if nums[mid] > nums[r]:
            l = mid + 1
        else:
            r = mid
    return nums[l]`,
    edgeCases: ['Array not rotated at all (0 rotations)', 'Two-element rotated array [2, 1]', 'Single element'],
  },
  {
    id: 'w3-search-rotated',
    week: 3,
    dayIndex: 20,
    slotType: 'sunday',
    title: 'Search in Rotated Sorted Array',
    leetcodeNum: 33,
    leetcodeUrl: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    difficulty: 'Medium',
    topic: 'Stack & Binary Search',
    pattern: 'Sorted-Half Detection BS',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['list'],
    hint: 'At least one half (l..mid or mid..r) is always sorted. Check if target lies inside the sorted half; otherwise discard it.',
    pythonTemplate: `def search(nums: list[int], target: int) -> int:
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = l + (r - l) // 2
        if nums[mid] == target:
            return mid
        if nums[l] <= nums[mid]:  # left half sorted
            if nums[l] <= target < nums[mid]:
                r = mid - 1
            else:
                l = mid + 1
        else:  # right half sorted
            if nums[mid] < target <= nums[r]:
                l = mid + 1
            else:
                r = mid - 1
    return -1`,
    edgeCases: ['Use <= on nums[l] <= nums[mid] (handles l == mid)', 'Target absent', 'Single element'],
  },
  {
    id: 'w3-time-based-kv',
    week: 3,
    dayIndex: 20,
    slotType: 'sunday',
    title: 'Time Based Key-Value Store',
    leetcodeNum: 981,
    leetcodeUrl: 'https://leetcode.com/problems/time-based-key-value-store/',
    difficulty: 'Medium',
    topic: 'Stack & Binary Search',
    pattern: 'Design + Upper-Bound BS',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['collections.defaultdict', 'bisect'],
    hint: 'Timestamps per key are strictly increasing on set(). Append (timestamp, value) and binary search for the largest t <= timestamp.',
    pythonTemplate: `from collections import defaultdict

class TimeMap:
    def __init__(self):
        self.store = defaultdict(list)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.store[key].append((timestamp, value))

    def get(self, key: str, timestamp: int) -> str:
        values = self.store.get(key, [])
        l, r = 0, len(values) - 1
        res = ""
        while l <= r:
            mid = l + (r - l) // 2
            if values[mid][0] <= timestamp:
                res = values[mid][1]
                l = mid + 1
            else:
                r = mid - 1
        return res`,
    edgeCases: ['Query timestamp smaller than all saved ones -> ""', 'Unknown key -> ""', 'Exact timestamp match'],
  },

  // ================= WEEK 4: Linked Lists (Days 21..27, 8 problems) =================
  {
    id: 'w4-reverse-linked-list',
    week: 4,
    dayIndex: 21,
    slotType: 'weekday',
    title: 'Reverse Linked List',
    leetcodeNum: 206,
    leetcodeUrl: 'https://leetcode.com/problems/reverse-linked-list/',
    difficulty: 'Easy',
    topic: 'Linked Lists',
    pattern: 'In-Place Pointer Reversal',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['pointer tuple swap'],
    hint: 'Save `nxt = curr.next`, flip `curr.next = prev`, advance `prev = curr` and `curr = nxt`. Practice until muscle memory.',
    pythonTemplate: `def reverseList(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
    edgeCases: ['Empty list None', 'Single node', 'No accidental cycle left on original head'],
  },
  {
    id: 'w4-merge-two-sorted',
    week: 4,
    dayIndex: 22,
    slotType: 'weekday',
    title: 'Merge Two Sorted Lists',
    leetcodeNum: 21,
    leetcodeUrl: 'https://leetcode.com/problems/merge-two-sorted-lists/',
    difficulty: 'Easy',
    topic: 'Linked Lists',
    pattern: 'Dummy Head Node',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['dummy node'],
    hint: 'Create a dummy node to avoid special-casing the head. Stitch the smaller node each step, then attach whichever list remains.',
    pythonTemplate: `def mergeTwoLists(list1, list2):
    dummy = tail = ListNode()
    while list1 and list2:
        if list1.val < list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 or list2
    return dummy.next`,
    edgeCases: ['One or both lists empty', 'Duplicate values across lists', 'Very unequal lengths'],
  },
  {
    id: 'w4-linked-list-cycle',
    week: 4,
    dayIndex: 23,
    slotType: 'weekday',
    title: 'Linked List Cycle',
    leetcodeNum: 141,
    leetcodeUrl: 'https://leetcode.com/problems/linked-list-cycle/',
    difficulty: 'Easy',
    topic: 'Linked Lists',
    pattern: 'Fast & Slow Pointers (Floyd)',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['two pointers'],
    hint: 'Advance slow by 1 and fast by 2. If a cycle exists, fast laps slow inside the cycle and they meet.',
    pythonTemplate: `def hasCycle(head) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    edgeCases: ['Empty list or 1 node without cycle', 'Single node pointing to itself', 'Check `fast and fast.next` before advancing'],
  },
  {
    id: 'w4-reorder-list',
    week: 4,
    dayIndex: 24,
    slotType: 'weekday',
    title: 'Reorder List',
    leetcodeNum: 143,
    leetcodeUrl: 'https://leetcode.com/problems/reorder-list/',
    difficulty: 'Medium',
    topic: 'Linked Lists',
    pattern: 'Split + Reverse + Interleave',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['fast/slow + reversal'],
    hint: 'Combine 3 building blocks: find middle (fast/slow), split & reverse second half, then weave both halves alternating nodes.',
    pythonTemplate: `def reorderList(head) -> None:
    if not head or not head.next:
        return
    slow, fast = head, head.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next

    second = slow.next
    slow.next = None  # break into two lists
    prev = None
    while second:
        nxt = second.next
        second.next = prev
        prev = second
        second = nxt

    first, second = head, prev
    while second:
        t1, t2 = first.next, second.next
        first.next = second
        second.next = t1
        first, second = t1, t2`,
    edgeCases: ['Even vs odd node counts', '1 or 2 nodes', 'Forgetting `slow.next = None` creates a cycle'],
  },
  {
    id: 'w4-remove-nth-from-end',
    week: 4,
    dayIndex: 25,
    slotType: 'weekday',
    title: 'Remove Nth Node From End of List',
    leetcodeNum: 19,
    leetcodeUrl: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
    difficulty: 'Medium',
    topic: 'Linked Lists',
    pattern: 'Dummy Node + Fixed Gap',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['dummy node'],
    hint: 'Put left at dummy and advance right by n steps. Then move both until right hits None so left lands right before the victim.',
    pythonTemplate: `def removeNthFromEnd(head, n: int):
    dummy = ListNode(0, head)
    left, right = dummy, head
    for _ in range(n):
        right = right.next
    while right:
        left = left.next
        right = right.next
    left.next = left.next.next
    return dummy.next`,
    edgeCases: ['Removing the head node itself (n == length)', 'Removing the last node (n == 1)', 'Single-node list'],
  },
  {
    id: 'w4-copy-list-random',
    week: 4,
    dayIndex: 26,
    slotType: 'saturday',
    title: 'Copy List with Random Pointer',
    leetcodeNum: 138,
    leetcodeUrl: 'https://leetcode.com/problems/copy-list-with-random-pointer/',
    difficulty: 'Medium',
    topic: 'Linked Lists',
    pattern: 'Two-Pass Node Hash Map',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['dict'],
    hint: 'Pass 1 maps every old node to its freshly allocated clone (with `{None: None}`). Pass 2 wires `.next` and `.random` cleanly.',
    pythonTemplate: `def copyRandomList(head):
    old_to_copy = {None: None}
    curr = head
    while curr:
        old_to_copy[curr] = Node(curr.val)
        curr = curr.next
    curr = head
    while curr:
        copy = old_to_copy[curr]
        copy.next = old_to_copy[curr.next]
        copy.random = old_to_copy[curr.random]
        curr = curr.next
    return old_to_copy[head]`,
    edgeCases: ['Empty head returns None', 'Random pointer points to self', 'Random pointer points forward or to None'],
  },
  {
    id: 'w4-add-two-numbers',
    week: 4,
    dayIndex: 26,
    slotType: 'saturday',
    title: 'Add Two Numbers',
    leetcodeNum: 2,
    leetcodeUrl: 'https://leetcode.com/problems/add-two-numbers/',
    difficulty: 'Medium',
    topic: 'Linked Lists',
    pattern: 'Dummy Head + Carry Loop',
    timeComplexity: 'O(max(n, m))',
    spaceComplexity: 'O(max(n, m))',
    pythonToolkit: ['divmod'],
    hint: 'Keep looping while `l1 or l2 or carry` so you never forget the final leftover carry digit (e.g. 99 + 1 = 100).',
    pythonTemplate: `def addTwoNumbers(l1, l2):
    dummy = curr = ListNode()
    carry = 0
    while l1 or l2 or carry:
        v1 = l1.val if l1 else 0
        v2 = l2.val if l2 else 0
        carry, digit = divmod(v1 + v2 + carry, 10)
        curr.next = ListNode(digit)
        curr = curr.next
        l1 = l1.next if l1 else None
        l2 = l2.next if l2 else None
    return dummy.next`,
    edgeCases: ['Final carry creates an extra node (99 + 1)', 'Unequal list lengths', 'Both lists are [0]'],
  },
  {
    id: 'w4-lru-cache',
    week: 4,
    dayIndex: 27,
    slotType: 'sunday',
    title: 'LRU Cache',
    leetcodeNum: 146,
    leetcodeUrl: 'https://leetcode.com/problems/lru-cache/',
    difficulty: 'Medium',
    topic: 'Linked Lists',
    pattern: 'HashMap + Doubly Linked List',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(capacity)',
    pythonToolkit: ['dict', 'doubly linked list'],
    hint: 'Use dummy left (LRU) and right (MRU) sentinels with tiny `_remove(node)` and `_insert(node)` helpers. Map key -> node.',
    pythonTemplate: `class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.cache = {}
        self.left, self.right = Node(), Node()
        self.left.next, self.right.prev = self.right, self.left

    def _remove(self, node):
        prev, nxt = node.prev, node.next
        prev.next, nxt.prev = nxt, prev

    def _insert(self, node):
        prev, nxt = self.right.prev, self.right
        prev.next = nxt.prev = node
        node.prev, node.next = prev, nxt

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self._remove(self.cache[key])
        self._insert(self.cache[key])
        return self.cache[key].val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self._remove(self.cache[key])
        self.cache[key] = Node(key, value)
        self._insert(self.cache[key])
        if len(self.cache) > self.cap:
            lru = self.left.next
            self._remove(lru)
            del self.cache[lru.key]`,
    edgeCases: ['Capacity == 1', 'put() updating an existing key refreshes recency', 'get() refreshes recency'],
  },

  // ================= WEEK 5: Trees — Core DFS & BFS (Days 28..34, 8 problems) =================
  {
    id: 'w5-invert-binary-tree',
    week: 5,
    dayIndex: 28,
    slotType: 'weekday',
    title: 'Invert Binary Tree',
    leetcodeNum: 226,
    leetcodeUrl: 'https://leetcode.com/problems/invert-binary-tree/',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'Preorder Recursive DFS',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['recursion'],
    hint: 'Base case: None returns None. Swap left and right children, then recursively invert both subtrees.',
    pythonTemplate: `def invertTree(root):
    if not root:
        return None
    root.left, root.right = root.right, root.left
    invertTree(root.left)
    invertTree(root.right)
    return root`,
    edgeCases: ['Empty tree None', 'Single root node', 'Skewed tree (worst-case O(n) call stack)'],
  },
  {
    id: 'w5-max-depth-tree',
    week: 5,
    dayIndex: 29,
    slotType: 'weekday',
    title: 'Maximum Depth of Binary Tree',
    leetcodeNum: 104,
    leetcodeUrl: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'Bottom-Up DFS',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['recursion', 'collections.deque'],
    hint: 'Depth of node = 1 + max(depth(left), depth(right)). Base case: empty node has depth 0.',
    pythonTemplate: `def maxDepth(root) -> int:
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))`,
    edgeCases: ['Empty tree -> 0', 'Root only -> 1', 'Follow-up: explain iterative BFS level count too'],
  },
  {
    id: 'w5-diameter-binary-tree',
    week: 5,
    dayIndex: 30,
    slotType: 'weekday',
    title: 'Diameter of Binary Tree',
    leetcodeNum: 543,
    leetcodeUrl: 'https://leetcode.com/problems/diameter-of-binary-tree/',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'Postorder Height + Global Best',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['nonlocal', 'recursion'],
    hint: 'At each node, candidate diameter in edges is `left_h + right_h`. Return `1 + max(left_h, right_h)` to parent.',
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
    edgeCases: ['Diameter may NOT pass through root', 'Measure in edges (not nodes)', 'Single node -> 0'],
  },
  {
    id: 'w5-balanced-binary-tree',
    week: 5,
    dayIndex: 31,
    slotType: 'weekday',
    title: 'Balanced Binary Tree',
    leetcodeNum: 110,
    leetcodeUrl: 'https://leetcode.com/problems/balanced-binary-tree/',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'Bottom-Up Tuple Return',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['recursion', 'tuple'],
    hint: 'Return `(is_balanced, height)` from each node so you compute balance in a single O(n) pass instead of O(n²).',
    pythonTemplate: `def isBalanced(root) -> bool:
    def dfs(node):
        if not node:
            return True, 0
        l_ok, lh = dfs(node.left)
        r_ok, rh = dfs(node.right)
        balanced = l_ok and r_ok and abs(lh - rh) <= 1
        return balanced, 1 + max(lh, rh)
    return dfs(root)[0]`,
    edgeCases: ['Empty tree is balanced (True)', 'Root looks balanced but deep subtree is skewed', 'Difference == 1 is valid'],
  },
  {
    id: 'w5-same-tree',
    week: 5,
    dayIndex: 32,
    slotType: 'weekday',
    title: 'Same Tree',
    leetcodeNum: 100,
    leetcodeUrl: 'https://leetcode.com/problems/same-tree/',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'Dual-Node Structural DFS',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['recursion'],
    hint: 'Both None -> True. One None or mismatched values -> False. Otherwise recurse on (p.left, q.left) and (p.right, q.right).',
    pythonTemplate: `def isSameTree(p, q) -> bool:
    if not p and not q:
        return True
    if not p or not q or p.val != q.val:
        return False
    return isSameTree(p.left, q.left) and isSameTree(p.right, q.right)`,
    edgeCases: ['Both None -> True', 'Same values, different structure', 'Duplicate node values'],
  },
  {
    id: 'w5-subtree-of-another',
    week: 5,
    dayIndex: 33,
    slotType: 'saturday',
    title: 'Subtree of Another Tree',
    leetcodeNum: 572,
    leetcodeUrl: 'https://leetcode.com/problems/subtree-of-another-tree/',
    difficulty: 'Easy',
    topic: 'Trees',
    pattern: 'Reuse Same-Tree Helper',
    timeComplexity: 'O(n · m)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['recursion'],
    hint: 'Reuse `isSameTree(root, subRoot)`. If false, recurse `isSubtree(root.left, subRoot) or isSubtree(root.right, subRoot)`.',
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
    edgeCases: ['subRoot matches deeper duplicate value node', 'subRoot is None -> True', 'root has extra children beneath matching leaf'],
  },
  {
    id: 'w5-level-order-traversal',
    week: 5,
    dayIndex: 33,
    slotType: 'saturday',
    title: 'Binary Tree Level Order Traversal',
    leetcodeNum: 102,
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    difficulty: 'Medium',
    topic: 'Trees',
    pattern: 'BFS Level Snapshot (deque)',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['collections.deque'],
    hint: 'Snapshot `len(q)` at the start of each while-loop iteration so you pop exactly one level into its list.',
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
    edgeCases: ['Empty root returns []', 'Only left or right children present', 'Wide balanced tree bottom level'],
  },
  {
    id: 'w5-right-side-view',
    week: 5,
    dayIndex: 34,
    slotType: 'sunday',
    title: 'Binary Tree Right Side View',
    leetcodeNum: 199,
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-right-side-view/',
    difficulty: 'Medium',
    topic: 'Trees',
    pattern: 'BFS Rightmost Node',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['collections.deque'],
    hint: 'Run level-order BFS left-to-right and record the last node (`i == level_len - 1`) of every level.',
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
    edgeCases: ['Left subtree deeper than right subtree!', 'Empty tree -> []', 'Single root node'],
  },

  // ================= WEEK 6: BSTs & Tries (Days 35..41, 7 problems) =================
  {
    id: 'w6-lca-bst',
    week: 6,
    dayIndex: 35,
    slotType: 'weekday',
    title: 'Lowest Common Ancestor of a BST',
    leetcodeNum: 235,
    leetcodeUrl: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
    difficulty: 'Medium',
    topic: 'BSTs & Tries',
    pattern: 'BST Split-Point Walk',
    timeComplexity: 'O(h)',
    spaceComplexity: 'O(1)',
    pythonToolkit: ['iterative loop'],
    hint: 'Walk down from root: if both p and q are smaller go left; if both larger go right; the split node (or match) is the LCA.',
    pythonTemplate: `def lowestCommonAncestor(root, p, q):
    curr = root
    while curr:
        if p.val > curr.val and q.val > curr.val:
            curr = curr.right
        elif p.val < curr.val and q.val < curr.val:
            curr = curr.left
        else:
            return curr`,
    edgeCases: ['One node is the ancestor of the other', 'p > q order is not guaranteed', 'Root is the LCA'],
  },
  {
    id: 'w6-validate-bst',
    week: 6,
    dayIndex: 36,
    slotType: 'weekday',
    title: 'Validate Binary Search Tree',
    leetcodeNum: 98,
    leetcodeUrl: 'https://leetcode.com/problems/validate-binary-search-tree/',
    difficulty: 'Medium',
    topic: 'BSTs & Tries',
    pattern: 'BST Min/Max Range Bounds',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['float("inf")', 'recursion'],
    hint: 'Checking immediate children only is WRONG. Pass strict `(low, high)` bounds down every recursive call.',
    pythonTemplate: `def isValidBST(root) -> bool:
    def valid(node, low, high) -> bool:
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return valid(node.left, low, node.val) and valid(node.right, node.val, high)
    return valid(root, float("-inf"), float("inf"))`,
    edgeCases: ['Duplicate values are invalid in strict BST', 'Grandchild violating root bound', 'Extreme 32-bit int node values'],
  },
  {
    id: 'w6-kth-smallest-bst',
    week: 6,
    dayIndex: 37,
    slotType: 'weekday',
    title: 'Kth Smallest Element in a BST',
    leetcodeNum: 230,
    leetcodeUrl: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/',
    difficulty: 'Medium',
    topic: 'BSTs & Tries',
    pattern: 'Iterative Inorder Traversal',
    timeComplexity: 'O(h + k)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['list stack'],
    hint: 'Inorder traversal of a BST yields values in sorted order. Use an explicit stack and stop as soon as you pop the k-th node.',
    pythonTemplate: `def kthSmallest(root, k: int) -> int:
    stack = []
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
    return -1`,
    edgeCases: ['k == 1 (leftmost node)', 'k == total nodes (rightmost)', 'Skewed BST'],
  },
  {
    id: 'w6-construct-preorder-inorder',
    week: 6,
    dayIndex: 38,
    slotType: 'weekday',
    title: 'Construct Binary Tree from Preorder and Inorder',
    leetcodeNum: 105,
    leetcodeUrl: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/',
    difficulty: 'Medium',
    topic: 'BSTs & Tries',
    pattern: 'Index Map Divide & Conquer',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    pythonToolkit: ['dict', 'recursion'],
    hint: 'First element of preorder is always the root. Map inorder value -> index to split left and right subtrees in O(1).',
    pythonTemplate: `def buildTree(preorder: list[int], inorder: list[int]):
    idx_map = {v: i for i, v in enumerate(inorder)}
    pre_idx = 0

    def build(l: int, r: int):
        nonlocal pre_idx
        if l > r:
            return None
        val = preorder[pre_idx]
        pre_idx += 1
        node = TreeNode(val)
        mid = idx_map[val]
        node.left = build(l, mid - 1)
        node.right = build(mid + 1, r)
        return node

    return build(0, len(inorder) - 1)`,
    edgeCases: ['Single-node tree', 'Build LEFT before RIGHT because pre_idx advances in preorder', 'Skewed trees'],
  },
  {
    id: 'w6-bt-max-path-sum',
    week: 6,
    dayIndex: 39,
    slotType: 'weekday',
    title: 'Binary Tree Maximum Path Sum',
    leetcodeNum: 124,
    leetcodeUrl: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/',
    difficulty: 'Hard',
    topic: 'BSTs & Tries',
    pattern: 'Postorder Max Gain + Split Best',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    pythonToolkit: ['nonlocal', 'max'],
    hint: 'Clamp negative child gains to 0. Update global best with `val + left_gain + right_gain`, but return only `val + max(left_gain, right_gain)`.',
    pythonTemplate: `def maxPathSum(root) -> int:
    best = root.val
    def dfs(node) -> int:
        nonlocal best
        if not node:
            return 0
        left_gain = max(dfs(node.left), 0)
        right_gain = max(dfs(node.right), 0)
        best = max(best, node.val + left_gain + right_gain)
        return node.val + max(left_gain, right_gain)
    dfs(root)
    return best`,
    edgeCases: ['ALL negative node values (initialize best = root.val, NOT 0!)', 'Single negative node', 'Path does not include root'],
  },
  {
    id: 'w6-implement-trie',
    week: 6,
    dayIndex: 40,
    slotType: 'saturday',
    title: 'Implement Trie (Prefix Tree)',
    leetcodeNum: 208,
    leetcodeUrl: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
    difficulty: 'Medium',
    topic: 'BSTs & Tries',
    pattern: 'Trie Node Dictionary',
    timeComplexity: 'O(L)',
    spaceComplexity: 'O(total chars)',
    pythonToolkit: ['dict'],
    hint: 'Each TrieNode holds `children = {}` and `is_end = False`. Share traversal logic mentally between search and startsWith.',
    pythonTemplate: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
        curr.is_end = True

    def search(self, word: str) -> bool:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return curr.is_end

    def startsWith(self, prefix: str) -> bool:
        curr = self.root
        for ch in prefix:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return True`,
    edgeCases: ['search("app") after inserting "apple" -> False', 'startsWith("app") -> True', 'Duplicate inserts'],
  },
  {
    id: 'w6-add-search-words',
    week: 6,
    dayIndex: 41,
    slotType: 'sunday',
    title: 'Design Add and Search Words Data Structure',
    leetcodeNum: 211,
    leetcodeUrl: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/',
    difficulty: 'Medium',
    topic: 'BSTs & Tries',
    pattern: 'Trie + Wildcard DFS',
    timeComplexity: 'O(26^d · L)',
    spaceComplexity: 'O(total chars)',
    pythonToolkit: ['dict', 'recursion'],
    hint: 'For normal characters step iteratively; when hitting ".", DFS across all `curr.children.values()`.',
    pythonTemplate: `class WordDictionary:
    def __init__(self):
        self.root = {"end": False}

    def addWord(self, word: str) -> None:
        curr = self.root
        for ch in word:
            curr = curr.setdefault(ch, {"end": False})
        curr["end"] = True

    def search(self, word: str) -> bool:
        def dfs(i: int, node: dict) -> bool:
            for idx in range(i, len(word)):
                ch = word[idx]
                if ch == ".":
                    return any(
                        dfs(idx + 1, child)
                        for k, child in node.items()
                        if k != "end"
                    )
                if ch not in node:
                    return False
                node = node[ch]
            return node["end"]
        return dfs(0, self.root)`,
    edgeCases: ['All dots "..."', 'Wildcard at start or end', 'Word length mismatch'],
  },
];
