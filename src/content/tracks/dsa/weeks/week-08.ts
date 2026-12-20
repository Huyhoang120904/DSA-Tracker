import { defineWeek, type DsaLesson } from '@/content/schema';

export const week08 = defineWeek<DsaLesson>({
  week: 8,
  phase: 2,
  title: {
    vi: 'Heaps & Intervals',
    en: 'Heaps & Intervals',
  },
  subtitle: {
    vi: 'Priority queue cho bài Top-K streaming và quét mảng khoảng thời gian đã sắp xếp.',
    en: 'Top-K streaming priority queues and sorted interval sweeps.',
  },
  shortLabel: {
    vi: 'Heaps & Intervals',
    en: 'Heaps & Intervals',
  },
  topicKey: 'Heaps & Intervals',
  focusPatterns: [
    'Min-Heap of Size K',
    'Max-Heap via Negation',
    'Sort by Start / Merge',
    'Sort by End / Greedy Drop',
  ],
  prerequisites: [6],
  mindmap: { cx: 624, y: 440 },
  resourceIds: ['interval-patterns', 'py-heapq', 'py-sorting-howto', 'visualgo', 'realpython-dsa'],
  capsule: {
    title: {
      vi: 'Concurrency, Locks & Deadlock',
      en: 'Concurrency, Locks & Deadlocks',
    },
    category: 'OS',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Race condition và critical section; phân biệt Mutex (khóa nhị phân) vs Semaphore (bộ đếm).',
        en: 'Race conditions and critical sections; Mutex (binary lock) vs Semaphore (counting permit).',
      },
      {
        vi: '4 điều kiện Coffman gây deadlock: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
        en: '4 Coffman conditions for deadlock: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
      },
      {
        vi: 'Cách phòng tránh thực tế: thống nhất thứ tự lock, đặt timeout, dùng try-lock.',
        en: 'How to break deadlock in practice: consistent lock ordering, timeouts, try-lock.',
      },
      {
        vi: 'Phân biệt starvation, deadlock và livelock.',
        en: 'Starvation vs deadlock vs livelock.',
      },
    ],
    interviewPrompt: {
      vi: 'Kể tên 4 điều kiện để xảy ra deadlock và cách bạn ngăn chặn nó trong code.',
      en: 'Name the four conditions required for deadlock and describe how you prevent it in code.',
    },
    resourceIds: ['ostep'],
  },
  theory: {
    readMinutes: 17,
    diagramKey: 7,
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
        signal: {
          vi: 'Top-K lớn nhất / nhỏ nhất hoặc K phần tử gần nhất',
          en: 'Top-K largest/smallest or K closest points',
        },
        pattern: 'Min-Heap of Size K',
        complexity: 'O(n log k) / O(k)',
        why: {
          vi: 'Luôn đẩy phần tử nhỏ nhất ra ngoài khi `len(h) > k`.',
          en: 'Evict the smallest element whenever heap size exceeds `k`.',
        },
      },
      {
        signal: {
          vi: 'Tìm trung vị (median) trên luồng dữ liệu liên tục',
          en: 'Find median from a continuous data stream',
        },
        pattern: 'Two Heaps (Max + Min)',
        complexity: 'O(log n) add / O(1) query',
        why: {
          vi: 'Nửa nhỏ dùng max-heap (đảo dấu), nửa lớn dùng min-heap.',
          en: 'Max-heap holds lower half (negated), min-heap holds upper half.',
        },
      },
      {
        signal: {
          vi: 'Gộp các khoảng bị chồng lấn / chèn thêm 1 khoảng mới',
          en: 'Merge overlapping intervals / insert interval',
        },
        pattern: 'Sort by Start + Merge',
        complexity: 'O(n log n) / O(n)',
        why: {
          vi: 'Hai khoảng kề nhau chồng khi `s <= prev_end`.',
          en: 'Adjacent sorted intervals overlap whenever `s <= prev_end`.',
        },
      },
      {
        signal: {
          vi: 'Chọn tối đa khoảng không đè nhau / đếm số phòng họp tối thiểu',
          en: 'Max non-overlapping intervals / min meeting rooms',
        },
        pattern: 'Sort by End / Min-Heap End Times',
        complexity: 'O(n log n) / O(1..n)',
        why: {
          vi: 'Khoảng kết thúc sớm nhất giải phóng trục thời gian sớm nhất.',
          en: 'Earliest end time frees the timeline for the most remaining intervals.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Merge Intervals (Sort by Start)',
        en: 'Merge Intervals Template (Sort by Start)',
      },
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
        {
          vi: 'Sau khi sort theo start: [[1,6], [2,4], [8,10]]. Khởi tạo merged=[[1,6]].',
          en: 'Sorted by start: init merged=[[1,6]].',
        },
        {
          vi: 'Xét [2,4]: 2 <= 6 (lọt thỏm bên trong) → max(6, 4) = 6 (KHÔNG ghi đè thành 4!) → [[1,6]].',
          en: 'Check [2,4]: 2 <= 6 (enclosed!) → max(6, 4) = 6 (do NOT overwrite with 4!) → [[1,6]].',
        },
        {
          vi: 'Xét [8,10]: 8 > 6 (tách rời) → append [8,10].',
          en: 'Check [8,10]: 8 > 6 (disjoint) → append [8,10].',
        },
      ],
      output: '[[1, 6], [8, 10]]',
    },
    pitfalls: [
      {
        vi: 'Quên Python `heapq` CHỈ hỗ trợ Min-Heap — muốn Max-Heap phải đảo dấu số (`-val`) khi push VÀ đảo lại khi pop.',
        en: 'Forgetting Python `heapq` is min-heap only — negate numbers on push AND negate back on pop for a max-heap.',
      },
      {
        vi: 'Ghi đè `merged[-1][1] = e` thay vì `max(merged[-1][1], e)` → sai ngay khi gặp khoảng nhỏ nằm lọt trong khoảng lớn như `[1, 6]` và `[2, 4]`.',
        en: 'Writing `end = e` instead of `max(end, e)` breaks when one interval completely encloses the next.',
      },
      {
        vi: 'Push tuple `(priority, node)` vào `heapq`: khi `priority` bằng nhau, Python sẽ cố so sánh `node1 < node2` và ném `TypeError`. Luôn chèn bộ đếm tăng dần `(priority, tie_id, node)`!',
        en: 'Equal priorities in `(priority, obj)` force Python to compare `obj < obj` (TypeError). Always insert a unique counter `(priority, tie_id, obj)`.',
      },
      {
        vi: 'Gọi `heapq.heapify` trên một mảng mới mỗi vòng lặp (O(n)) thay vì chỉ `heappush/heappop` (O(log n)).',
        en: 'Calling `heapify` inside a loop instead of incremental `heappush`/`heappop`.',
      },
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
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w7-kth-largest-stream',
      day: 0,
      title: 'Kth Largest Element in a Stream',
      difficulty: 'Easy',
      pattern: 'Bounded Min-Heap of Size K',
      leetcodeNum: 703,
      leetcodeUrl: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/',
      timeComplexity: 'O(log k) / add',
      spaceComplexity: 'O(k)',
      pythonToolkit: ['heapq'],
      hint: {
        vi: 'Chỉ giữ ĐÚNG k phần tử lớn nhất trong min-heap. Đỉnh `min_heap[0]` luôn là phần tử lớn thứ k.',
        en: 'Keep ONLY the k largest elements seen so far in a min-heap. The heap root `min_heap[0]` is always the k-th largest.',
      },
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
      edgeCases: [
        {
          vi: 'Mảng nums ban đầu ít hơn k phần tử',
          en: 'Initial nums has fewer than k elements',
        },
        {
          vi: 'Số âm trong luồng dữ liệu',
          en: 'Negative numbers in stream',
        },
        {
          vi: 'k == 1',
          en: 'k == 1',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w7-last-stone-weight',
      day: 1,
      title: 'Last Stone Weight',
      difficulty: 'Easy',
      pattern: 'Max-Heap via Negation',
      leetcodeNum: 1046,
      leetcodeUrl: 'https://leetcode.com/problems/last-stone-weight/',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['heapq'],
      hint: {
        vi: 'Đảo dấu tất cả viên đá để heapq hoạt động như max-heap. Đập 2 viên nặng nhất đến khi còn 0 hoặc 1 viên.',
        en: 'Negate every stone weight so Python heapq behaves like a max-heap. Smash the top two until 0 or 1 stone remains.',
      },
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
      edgeCases: [
        {
          vi: 'Tất cả đá triệt tiêu nhau -> 0',
          en: 'All stones destroy each other -> 0',
        },
        {
          vi: 'Chỉ có 1 viên đá',
          en: 'Single stone input',
        },
        {
          vi: 'Hai viên bằng nhau không push gì lại',
          en: 'Equal weights pushed nothing back',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w7-k-closest-points',
      day: 2,
      title: 'K Closest Points to Origin',
      difficulty: 'Medium',
      pattern: 'Min-Heap Tuple Priority',
      leetcodeNum: 973,
      leetcodeUrl: 'https://leetcode.com/problems/k-closest-points-to-origin/',
      timeComplexity: 'O(n + k log n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['heapq'],
      hint: {
        vi: 'Bỏ qua căn bậc hai! So sánh bình phương khoảng cách `x*x + y*y`. Heapify `(dist, x, y)` O(n) rồi pop k lần.',
        en: 'Skip sqrt! Compare squared distances `x*x + y*y`. Heapify `(dist, x, y)` in O(n) and pop k times.',
      },
      pythonTemplate: `import heapq

def kClosest(points: list[list[int]], k: int) -> list[list[int]]:
    heap = [(x * x + y * y, x, y) for x, y in points]
    heapq.heapify(heap)
    res = []
    for _ in range(k):
        _, x, y = heapq.heappop(heap)
        res.append([x, y])
    return res`,
      edgeCases: [
        {
          vi: 'Nhiều điểm có cùng khoảng cách',
          en: 'Points tied at equal distance',
        },
        {
          vi: 'Có gốc tọa độ [0, 0]',
          en: 'Origin [0, 0] in input',
        },
        {
          vi: 'k == len(points)',
          en: 'k == len(points)',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w7-kth-largest-array',
      day: 3,
      title: 'Kth Largest Element in an Array',
      difficulty: 'Medium',
      pattern: 'Min-Heap of Size K',
      leetcodeNum: 215,
      leetcodeUrl: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
      timeComplexity: 'O(n log k)',
      spaceComplexity: 'O(k)',
      pythonToolkit: ['heapq'],
      hint: {
        vi: 'Dùng min-heap kích thước k (tối ưu hơn sort toàn bộ khi k << n). Nhắc thêm Quickselect O(n) trung bình làm follow-up.',
        en: 'Maintain a min-heap of size k (beats full sort when k << n). Mention Quickselect O(n) average as follow-up.',
      },
      pythonTemplate: `import heapq

def findKthLargest(nums: list[int], k: int) -> int:
    heap = []
    for n in nums:
        heapq.heappush(heap, n)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
      edgeCases: [
        {
          vi: 'Giá trị trùng vẫn tính riêng cho k',
          en: 'Duplicate values count separately toward k',
        },
        {
          vi: 'k == 1 hoặc k == len(nums)',
          en: 'k == 1 or k == len(nums)',
        },
        {
          vi: 'Toàn số âm',
          en: 'All negative numbers',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w7-insert-interval',
      day: 4,
      title: 'Insert Interval',
      difficulty: 'Medium',
      pattern: '3-Phase Sorted Interval Sweep',
      leetcodeNum: 57,
      leetcodeUrl: 'https://leetcode.com/problems/insert-interval/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['list'],
      hint: {
        vi: 'Chia 3 nhánh sạch sẽ cho từng interval: đứng hẳn trước newInterval, đứng hẳn sau (return ngay!), hoặc giao nhau (gộp min/max).',
        en: 'Handle 3 clean cases per existing interval: strictly before newInterval, strictly after newInterval (return early!), or overlapping (expand min start / max end).',
      },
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
      edgeCases: [
        {
          vi: 'Danh sách intervals rỗng',
          en: 'Empty intervals list',
        },
        {
          vi: 'Chạm biên [1,3] & [3,5]',
          en: 'newInterval touches endpoint [1,3] & [3,5]',
        },
        {
          vi: 'newInterval nằm tận cuối danh sách',
          en: 'newInterval belongs at very end',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w7-merge-intervals',
      day: 5,
      title: 'Merge Intervals',
      difficulty: 'Medium',
      pattern: 'Sort by Start + Merge Overlap',
      leetcodeNum: 56,
      leetcodeUrl: 'https://leetcode.com/problems/merge-intervals/',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['list.sort'],
      hint: {
        vi: 'Sort theo start. Nếu `start <= output[-1][1]`, nới rộng `output[-1][1] = max(output[-1][1], end)`.',
        en: 'Sort by start time. If `start <= output[-1][1]`, extend `output[-1][1] = max(output[-1][1], end)`.',
      },
      pythonTemplate: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda iv: iv[0])
    output = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= output[-1][1]:
            output[-1][1] = max(output[-1][1], end)
        else:
            output.append([start, end])
    return output`,
      edgeCases: [
        {
          vi: 'Một khoảng bọc trọn khoảng khác [1,10] & [2,3]',
          en: 'One interval completely encloses another [1,10] & [2,3]',
        },
        {
          vi: 'Input chưa sắp xếp',
          en: 'Unsorted input',
        },
        {
          vi: 'Chạm biên phải gộp',
          en: 'Touching endpoints merge',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w7-non-overlapping-intervals',
      day: 5,
      title: 'Non-overlapping Intervals',
      difficulty: 'Medium',
      pattern: 'Greedy Keep Earliest End',
      leetcodeNum: 435,
      leetcodeUrl: 'https://leetcode.com/problems/non-overlapping-intervals/',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['list.sort'],
      hint: {
        vi: 'Sort theo start. Khi giao nhau, tăng biến đếm xóa và GIỮ lại khoảng có end nhỏ hơn để chừa chỗ cho khoảng sau.',
        en: 'Sort by start (or end). On overlap, increment removals and KEEP the interval with the smaller end time so room stays open.',
      },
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
      edgeCases: [
        {
          vi: 'Chạm biên [1,2] & [2,3] KHÔNG tính là chồng lấn',
          en: 'Touching endpoints [1,2] & [2,3] do NOT overlap',
        },
        {
          vi: 'Mọi khoảng giống hệt nhau',
          en: 'All identical intervals',
        },
        {
          vi: 'Chỉ 1 khoảng -> 0',
          en: 'Single interval -> 0',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w7-meeting-rooms-ii',
      day: 6,
      title: 'Meeting Rooms II',
      difficulty: 'Medium',
      pattern: 'Two-Array Sweep Line',
      leetcodeNum: 253,
      leetcodeUrl: 'https://leetcode.com/problems/meeting-rooms-ii/',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['sorted', 'two pointers'],
      hint: {
        vi: 'Sort mảng starts và ends tách rời. Duyệt theo thời gian: start < end thì cần thêm phòng; ngược lại một cuộc họp đã trả phòng.',
        en: 'Sort starts and ends independently. Walk chronologically: if start < end a new room is needed; else a meeting freed a room.',
      },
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
      edgeCases: [
        {
          vi: 'Cuộc họp kết thúc lúc 10 và họp tiếp lúc 10 dùng chung 1 phòng',
          en: 'Meeting ending at 10 and next starting at 10 reuse the same room',
        },
        {
          vi: 'Danh sách rỗng -> 0',
          en: 'Empty list -> 0',
        },
        {
          vi: 'Tất cả cuộc họp chồng nhau',
          en: 'All meetings overlap',
        },
      ],
    },
  ],
});
