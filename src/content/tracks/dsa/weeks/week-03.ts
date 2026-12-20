import { defineWeek, type DsaLesson } from '@/content/schema';

export const week03 = defineWeek<DsaLesson>({
  week: 3,
  phase: 1,
  title: {
    vi: 'Two Pointers & Sliding Window',
    en: 'Two Pointers & Sliding Window',
  },
  subtitle: {
    vi: 'Thay thế vòng lặp lồng O(n²) bằng bất biến hai con trỏ tuyến tính O(n).',
    en: 'Replace O(n²) nested loops with linear pointer invariants.',
  },
  shortLabel: {
    vi: 'Two Pointers & Window',
    en: 'Two Pointers & Window',
  },
  topicKey: 'Two Pointers & Sliding Window',
  focusPatterns: ['Opposite-End Pointers', 'Sort + Dedupe', 'Variable Window', 'Frequency Window Matching'],
  prerequisites: [2],
  mindmap: { cx: 136, y: 222 },
  resourceIds: ['sliding-window-guide', 'tih-array', 'design-gurus-14', 'python-tutor', 'tih-cheatsheets'],
  capsule: {
    title: {
      vi: 'Bên trong Python & Quản lý bộ nhớ',
      en: 'Python Internals & Memory',
    },
    category: 'OOP',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Mọi thứ trong Python đều là object; biến chỉ giữ tham chiếu trỏ tới object trên heap.',
        en: 'Everything is an object; variables hold references to objects on the heap.',
      },
      {
        vi: 'Mutable (list, dict, set) vs immutable (int, str, tuple) và lỗi mutable default argument.',
        en: 'Mutable (list, dict, set) vs immutable (int, str, tuple) and why mutable default arguments are a bug.',
      },
      {
        vi: 'Reference counting + cyclic garbage collector; vì sao key của dict/set bắt buộc phải hashable.',
        en: 'Reference counting + cyclic garbage collector; why dicts/sets require hashable keys.',
      },
      {
        vi: 'GIL là gì và khi nào multiprocessing thắng threading trong Python.',
        en: 'What the GIL is and when multiprocessing beats threading in Python.',
      },
    ],
    interviewPrompt: {
      vi: 'Vì sao tuple làm key của dict được còn list thì không? Chuyện gì xảy ra khi bạn thay đổi một list truyền vào hàm?',
      en: 'Why can a tuple be a dict key but a list cannot? What happens when you mutate a list passed into a function?',
    },
    resourceIds: ['realpython-memory', 'py-time-complexity'],
  },
  theory: {
    readMinutes: 15,
    diagramKey: 2,
    mentalModel: {
      vi: 'Thay vì xét mọi cặp `(i, j)` bằng hai vòng lặp lồng O(n²), bạn di chuyển hai con trỏ `l` và `r` theo một chiều duy nhất dựa trên tính đơn điệu hoặc bất biến của đoạn `[l..r]`. Mỗi phần tử chỉ được bước qua tối đa 2 lần → O(n).',
      en: 'Instead of checking every `(i, j)` pair in O(n²), move pointers `l` and `r` monotonically while maintaining an invariant on window `[l..r]`. Each element is visited at most twice → O(n).',
    },
    analogy: {
      vi: 'Giống chiếc khung cửa sổ kính trượt trên dãy phố: cạnh phải `r` mở rộng để đón thêm nhà mới, còn cạnh trái `l` thu hẹp lại ngay khi bên trong khung vi phạm điều kiện.',
      en: 'Like a sliding window frame along a row of houses: right edge `r` expands to include new items, while left edge `l` shrinks whenever the rule inside breaks.',
    },
    diagramCaption: {
      vi: 'Trên là hai con trỏ ngược chiều (dữ liệu đã sort/đối xứng); dưới là Sliding Window [L..R] tự co giãn theo bất biến.',
      en: 'Top: opposite-end pointers (sorted/palindrome); bottom: variable Sliding Window [L..R] expanding and shrinking by invariant.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Mảng đã sắp xếp, tìm cặp/bộ ba tổng mục tiêu, kiểm tra đối xứng',
          en: 'Sorted array, pair/triplet sum, or palindrome check',
        },
        pattern: 'Opposite-End Pointers',
        complexity: 'O(n) / O(1)',
        why: {
          vi: 'So tổng `nums[l] + nums[r]` để loại bỏ trọn một dòng/cột cặp số.',
          en: 'Comparing the sum eliminates an entire row or column of pairs.',
        },
      },
      {
        signal: {
          vi: 'Ghi đè/loại bỏ trùng lặp tại chỗ trên mảng (in-place)',
          en: 'Remove duplicates or partition array in place',
        },
        pattern: 'Fast / Slow Pointers',
        complexity: 'O(n) / O(1)',
        why: {
          vi: '`fast` đọc mọi phần tử, `slow` đánh dấu biên hợp lệ đã ghi.',
          en: '`fast` scans ahead while `slow` marks the valid write boundary.',
        },
      },
      {
        signal: {
          vi: 'Đoạn con liên tiếp dài nhất / ngắn nhất thỏa điều kiện đơn điệu',
          en: 'Longest/shortest contiguous subarray or substring (monotonic)',
        },
        pattern: 'Variable Sliding Window',
        complexity: 'O(n) / O(k)',
        why: {
          vi: 'Dùng vòng `while` bên trong để khôi phục bất biến khi `r` tiến lên.',
          en: 'Inner `while` restores validity as `r` advances.',
        },
      },
      {
        signal: {
          vi: 'Tìm hoán vị / anagram có độ dài cố định đúng bằng `k`',
          en: 'Fixed-size permutation or anagram window of length `k`',
        },
        pattern: 'Fixed Window + Counter',
        complexity: 'O(n) / O(k)',
        why: {
          vi: 'Thêm `s[r]`, loại `s[l]` mỗi khi `r - l + 1 > k`.',
          en: 'Add `s[r]` and evict `s[l]` whenever size exceeds `k`.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Sliding Window co giãn (Longest Valid Substring)',
        en: 'Variable Sliding Window Template',
      },
      code: `def longest_unique_substring(s: str) -> int:
    seen: set[str] = set()
    l = 0
    best = 0
    for r, ch in enumerate(s):
        while ch in seen:       # shrink until valid again
            seen.remove(s[l])
            l += 1
        seen.add(ch)            # now window [l..r] is valid
        best = max(best, r - l + 1)
    return best`,
    },
    dryRun: {
      input: 's = "abca"',
      steps: [
        {
          vi: 'r=0 ("a"): cửa sổ [a], best=1.',
          en: 'r=0 ("a"): window [a], best=1.',
        },
        {
          vi: 'r=1 ("b"): cửa sổ [ab], best=2.',
          en: 'r=1 ("b"): window [ab], best=2.',
        },
        {
          vi: 'r=2 ("c"): cửa sổ [abc], best=3.',
          en: 'r=2 ("c"): window [abc], best=3.',
        },
        {
          vi: 'r=3 ("a"): trùng "a" → pop s[0]="a", l=1 → thêm "a" → cửa sổ [bca], best=3.',
          en: 'r=3 ("a"): duplicate "a" → pop s[0]="a", l=1 → add "a" → [bca], best=3.',
        },
      ],
      output: '3',
    },
    pitfalls: [
      {
        vi: 'Áp dụng Sliding Window cho bài tổng mảng con có **số âm** (vì tăng `l` có thể làm tổng TĂNG lên thay vì giảm!).',
        en: 'Using Sliding Window for subarray sum with **negative numbers** (shrinking `l` can increase the sum, breaking monotonicity).',
      },
      {
        vi: 'Viết `if` thay vì `while` khi thu hẹp cửa sổ làm bất biến chưa được khôi phục hoàn toàn.',
        en: 'Writing `if` instead of `while` when restoring the window invariant.',
      },
      {
        vi: 'Sai công thức độ dài: cửa sổ đóng `[l..r]` có độ dài `r - l + 1`, không phải `r - l`.',
        en: 'Off-by-one window length: inclusive `[l..r]` has length `r - l + 1`, not `r - l`.',
      },
      {
        vi: 'Trong 3Sum, quên bỏ qua giá trị trùng ở cả vòng ngoài `i` lẫn vòng trong `l`/`r`.',
        en: 'In 3Sum, forgetting to skip duplicate values on BOTH the outer `i` loop and inner `l`/`r` pointers.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w2-opposite-fast-slow',
        title: {
          vi: 'Con trỏ ngược chiều (Opposite-End) & Nhanh/Chậm (Fast/Slow)',
          en: 'Opposite-End & Fast/Slow Pointers',
        },
        explanation: {
          vi: 'Hai con trỏ ngược chiều (`l = 0, r = n - 1`) tỏa sáng khi mảng đã **sắp xếp** hoặc bài toán có tính **đối xứng**. Ta hình dung tất cả cặp `(l, r)` tạo thành một ma trận tam giác: mỗi lần so sánh `nums[l] + nums[r]` với `target`, nếu tổng nhỏ hơn thì mọi cặp ghép với `nums[l]` đều quá nhỏ → loại bỏ thẳng cột `l` (`l += 1`). Nếu tổng lớn hơn → loại bỏ thẳng hàng `r` (`r -= 1`).',
          en: 'Opposite-end pointers (`l = 0, r = n - 1`) shine on **sorted** inputs or **symmetry** checks. Visualize every pair `(l, r)` as a search matrix: if `nums[l] + nums[r] < target`, every remaining pair using `nums[l]` is also too small, so advance `l += 1` to discard that whole slice. If greater, decrement `r -= 1`.',
        },
        bullets: [
          {
            vi: 'So sánh Container With Most Water: diện tích bị chặn bởi thanh thấp hơn `min(h[l], h[r])`. Giữ nguyên thanh thấp chỉ làm bề ngang giảm mà chiều cao tối đa vẫn không tăng — nên luôn di chuyển con trỏ có chiều cao nhỏ hơn!',
            en: 'Container With Most Water geometry: area is capped by `min(h[l], h[r])`. Moving the taller wall shrinks width without raising the height cap — so you can safely discard the shorter wall every time.',
          },
          {
            vi: 'Con trỏ Nhanh/Chậm (`slow` ghi, `fast` đọc): giải gọn bài Remove Duplicates from Sorted Array hoặc Move Zeroes trong O(n) thời gian và O(1) bộ nhớ phụ, giữ nguyên thứ tự tương đối.',
            en: 'Fast/Slow reader-writer pointers: solve Remove Duplicates from Sorted Array or Move Zeroes in O(n) time / O(1) extra space while preserving relative order.',
          },
          {
            vi: '3Sum = `Sort` + cố định `i` + `Two Pointers` cho `(-nums[i])`: nhớ bỏ trùng ở `i` (`if i > 0 and nums[i] == nums[i-1]: continue`) và bỏ trùng ở `l` sau khi ghi nhận bộ ba hợp lệ. Độ phức tạp `O(n²)`, đánh bại `O(n³)` và không cần `set` khử trùng rườm rà.',
            en: '3Sum = `Sort` + fix `i` + `Two Pointers` targeting `-nums[i]`: skip duplicate anchors (`i`) and skip duplicate `l` values right after recording a hit. Runs in `O(n²)` with zero extra deduplication `set`.',
          },
        ],
        keyInsight: {
          vi: 'Sức mạnh của Two Pointers không nằm ở việc chạy nhanh hơn — mà ở việc mỗi bước di chuyển đều CHỨNG MINH được ta đã loại bỏ các ứng viên chắc chắn không thể là đáp án.',
          en: 'Two Pointers works because every pointer move PROVES a whole family of pairs cannot beat or satisfy the goal.',
        },
        codeExample: {
          title: {
            vi: '3Sum chuẩn phỏng vấn (Sort + Opposite Pointers + Dedupe)',
            en: 'Interview-Ready 3Sum (Sort + Opposite Pointers + Dedupe)',
          },
          complexity: 'Time O(n²) · Space O(1) aux',
          code: `def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res: list[list[int]] = []
    n = len(nums)

    for i in range(n - 2):
        if nums[i] > 0:              # sorted: remaining values are all > 0
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue                 # skip duplicate anchor

        l, r = i + 1, n - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0:
                l += 1
            elif total > 0:
                r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1           # skip duplicate second element
    return res`,
        },
      },
      {
        id: 'w2-variable-window',
        title: {
          vi: 'Bất biến cửa sổ trượt co giãn (Variable Sliding Window)',
          en: 'Variable Sliding Window Invariant',
        },
        explanation: {
          vi: 'Mọi bài Sliding Window co giãn đều tuân theo đúng một nhịp 3 bước: (1) mở rộng biên phải `r` để thêm `nums[r]` vào trạng thái cửa sổ, (2) khi cửa sổ **vi phạm** điều kiện (hoặc đã **đủ** điều kiện nếu đang tìm đoạn ngắn nhất), chạy vòng `while` đẩy biên trái `l` lên cho tới khi khôi phục trạng thái, (3) cập nhật `best` với độ dài `r - l + 1`.',
          en: 'Every variable Sliding Window follows a 3-beat rhythm: (1) expand `r` to absorb `nums[r]` into the window state, (2) run an inner `while` advancing `l` until validity is restored (or while valid, for shortest-window problems), and (3) update `best` using `r - l + 1`.',
        },
        bullets: [
          {
            vi: 'Tại sao có vòng `while` lồng trong `for` mà vẫn là **O(n)** chứ không phải O(n²)? Vì `r` chỉ đi từ `0 → n-1` (tối đa n bước) và `l` chỉ đi một chiều từ `0 → n-1` (không BAO GIỜ lùi lại!). Tổng số bước của cả hai vòng lặp gộp lại tối đa là `2n` → O(n) khấu hao.',
            en: 'Why is a `while` nested inside a `for` still **O(n)** and not O(n²)? Because `r` moves `0 → n-1` once and `l` only ever moves forward `0 → n-1` (never resets!). Combined total iterations across the entire run are bounded by `2n` → amortized O(n).',
          },
          {
            vi: 'Phân biệt bài **Longest** vs **Shortest**: bài tìm đoạn DÀI NHẤT cập nhật đáp án **bên ngoài** vòng `while` (sau khi thu hẹp để cửa sổ hợp lệ trở lại); bài tìm đoạn NGẮN NHẤT (như Minimum Window Substring) cập nhật đáp án **bên trong** vòng `while` (ngay khi cửa sổ còn đang hợp lệ, rồi mới thử co `l` tiếp).',
            en: '**Longest** vs **Shortest** placement: Longest-window problems update `best` **after** the `while` loop (once valid again). Shortest-window problems (e.g., Minimum Window Substring) update `best` **inside** the `while` loop while still valid before shrinking `l`.',
          },
          {
            vi: 'Luôn kiểm tra kỹ khi cập nhật tần suất: chỉ xóa key khỏi dict hoặc giảm biến `have` khi số đếm tụt xuống đúng ngưỡng, tránh đếm sai ký tự trùng dư thừa.',
            en: 'Be exact with frequency bookkeeping: only decrement `have` when a character count crosses below the required count — never on redundant extras.',
          },
        ],
        keyInsight: {
          vi: 'Con trỏ `l` không bao giờ quay đầu: chính điều đó biến vòng lặp lồng `for + while` thành O(n) tuyệt đối.',
          en: 'Monotonic forward movement of `l` is what collapses nested `for + while` into strict O(n) time.',
        },
        codeExample: {
          title: {
            vi: 'Mẫu Shortest Window: Minimum Size Subarray Sum (số dương)',
            en: 'Shortest Window Pattern: Min Size Subarray Sum (positives)',
          },
          complexity: 'Time O(n) · Space O(1)',
          code: `def min_subarray_len(target: int, nums: list[int]) -> int:
    l = 0
    window_sum = 0
    best = float('inf')

    for r, x in enumerate(nums):
        window_sum += x
        # Update answer INSIDE while while window remains valid (>= target)
        while window_sum >= target:
            best = min(best, r - l + 1)
            window_sum -= nums[l]
            l += 1

    return 0 if best == float('inf') else int(best)`,
        },
      },
      {
        id: 'w2-fixed-and-breaks',
        title: {
          vi: 'Cửa sổ cố định (Fixed Window) & Khi nào Sliding Window sụp đổ',
          en: 'Fixed Window & When Sliding Window BREAKS',
        },
        explanation: {
          vi: 'Với cửa sổ kích thước cố định `k` (ví dụ: tìm mọi anagram của `p` trong `s`, trung bình trượt lớn nhất độ dài `k`), ta không cần vòng `while` — chỉ cần thêm phần tử `s[r]`, và khi `r - l + 1 > k` thì bỏ đúng 1 phần tử `s[l]` rồi tăng `l += 1`. Tuy nhiên, điều tối quan trọng trong phỏng vấn là nhận biết **khi nào KHÔNG được dùng Sliding Window**.',
          en: 'For fixed-size windows of length `k` (e.g., Find All Anagrams, max average of length `k`), no `while` is needed: add `s[r]`, and if `r - l + 1 > k`, evict `s[l]` and advance `l += 1`. Equally vital in interviews is spotting **when Sliding Window FAILS**.',
        },
        bullets: [
          {
            vi: 'Sliding Window yêu cầu **tính đơn điệu (monotonicity)**: mở rộng `r` phải làm cửa sổ tiến gần hơn tới việc vi phạm (hoặc thỏa mãn), và thu hẹp `l` phải kéo ngược lại. Mảng chỉ có số dương thỏa điều này vì cộng thêm số dương tổng luôn tăng.',
            en: 'Sliding Window requires **monotonicity**: expanding `r` moves predictably in one direction relative to the constraint, and shrinking `l` moves in the opposite direction. Positive numbers obey this because sums strictly grow.',
          },
          {
            vi: 'Khi có **số âm** (ví dụ `nums = [2, -1, 2], k = 3` hoặc `target = 3`): loại `nums[l]` có thể làm tổng **tăng lên** (khi `nums[l]` âm), còn thêm `nums[r]` có thể làm tổng **giảm xuống**. Quyết định dịch `l` không còn an toàn → **phải chuyển sang Prefix Sum + HashMap** (Tuần 2) hoặc Monotonic Deque (với Shortest Subarray ≥ K có số âm).',
            en: 'With **negative numbers**: evicting a negative `nums[l]` **raises** the sum, and adding a negative `nums[r]` **lowers** it. Discarding left prefixes is no longer safe → switch to **Prefix Sum + HashMap** (Week 2) for exact sum `k`, or a **Monotonic Deque** for shortest subarray ≥ `k`.',
          },
          {
            vi: 'Bẫy thứ hai: bài toán hỏi **subsequence** (dãy con không bắt buộc liên tiếp). Sliding Window CHỈ dùng cho **subarray / substring** (liên tiếp)!',
            en: 'Second trap: **subsequence** problems (non-contiguous). Sliding Window applies strictly to **contiguous** subarrays and substrings!',
          },
        ],
        keyInsight: {
          vi: 'Trước khi code Sliding Window cho bài tổng đoạn con, luôn hỏi interviewer: "Mảng có thể chứa số âm hoặc số 0 không?" Câu hỏi 5 giây này cứu bạn khỏi hướng đi sai cả buổi phỏng vấn.',
          en: 'Before writing a subarray-sum Sliding Window, always ask: "Can the array contain negative numbers or zeros?" That 5-second question prevents an entire doomed approach.',
        },
        complexityTable: [
          {
            operation: 'Two Pointers (Opposite / Fast-Slow)',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'O(n log n) nếu phải sort trước; cần dữ liệu có thứ tự/đối xứng',
              en: 'O(n log n) if sorting first; needs order or symmetry',
            },
          },
          {
            operation: 'Fixed Sliding Window (size k)',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Không cần while; thêm phải & bỏ trái đúng 1 bước',
              en: 'No while loop; add right & evict left in lockstep',
            },
          },
          {
            operation: 'Variable Sliding Window (non-negative)',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Phụ thuộc tính đơn điệu; HỎNG khi có số âm',
              en: 'Requires monotonicity; BREAKS with negative sums',
            },
          },
          {
            operation: 'Subarray Sum = k (with negatives)',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Dùng Prefix Sum + HashMap thay cho Sliding Window',
              en: 'Use Prefix Sum + HashMap instead of Sliding Window',
            },
          },
        ],
      },
    ],
    blogQuotes: [
      {
        id: 'w2-q1',
        quote: {
          vi: 'Hầu hết các bài substring kinh điển đều giải được bằng một bộ khung 2 con trỏ thống nhất: dùng bảng đếm map + biến counter, mở rộng `end` tới khi đủ điều kiện, rồi co `begin` để tối ưu đáp án.',
          en: 'Most classic substring interview questions fit one unified two-pointer template: track counts with a map + counter, expand `end` until valid, then shrink `begin` to optimize the window.',
        },
        takeaway: {
          vi: 'Chỉ cần thuộc nhuần nhuyễn một template co giãn là xử lý trọn bộ Minimum Window Substring, Longest Substring Without Repeating, và Permutation in String.',
          en: 'Master one shrink-while-valid template to unlock Minimum Window Substring, Longest Unique Substring, and Permutation in String.',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: '10-Line Template for Most Substring Problems',
        url: 'https://leetcode.com/problems/minimum-window-substring/solutions/26808/here-is-a-10-line-template-that-can-solve-most-substring-problems/',
        resourceId: 'sliding-window-guide',
      },
      {
        id: 'w2-q2',
        quote: {
          vi: 'Cách nhận diện Sliding Window và Two Pointers nhanh nhất: đề yêu cầu tìm thứ gì đó trong MỌI đoạn con liên tiếp (subarray/substring), hoặc tìm cặp/bộ ba trên mảng đã sắp xếp.',
          en: 'Fastest trigger to spot Sliding Window vs Two Pointers: contiguous subarray/substring questions point to Sliding Window; sorted pairs/triplets point to Two Pointers.',
        },
        takeaway: {
          vi: 'Luyện đọc từ khóa trong đề bài trong 30 giây đầu để chọn đúng pattern thay vì đoán mò.',
          en: 'Train yourself to scan prompt keywords in the first 30 seconds to select the right pattern immediately.',
        },
        sourceName: 'HackerNoon',
        articleTitle: '14 Patterns to Ace Any Coding Interview Question',
        url: 'https://hackernoon.com/14-patterns-to-ace-any-coding-interview-question-c5bb3357f6ed',
        resourceId: 'design-gurus-14',
      },
      {
        id: 'w2-q3',
        quote: {
          vi: 'Khi bạn hay bị lỗi off-by-one với chỉ số `l` và `r`, hãy dán code vào công cụ chạy từng bước trực quan để nhìn tận mắt vị trí con trỏ qua mỗi vòng lặp.',
          en: 'Whenever pointer indices `l` and `r` feel slippery or off-by-one, step through execution line by line visually so you watch the window invariants move in real time.',
        },
        takeaway: {
          vi: 'Dry-run bằng tay hoặc trên Python Tutor cho 1 test nhỏ trước khi nộp lời giải.',
          en: 'Trace one small example on paper or in Python Tutor before declaring your solution bug-free.',
        },
        sourceName: 'Python Tutor',
        articleTitle: 'Live Code & Pointer Execution Visualizer',
        url: 'https://pythontutor.com/visualize.html',
        resourceId: 'python-tutor',
      },
    ],
    miniQuiz: [
      {
        id: 'w2-quiz-1',
        question: {
          vi: 'Code Sliding Window có vòng `while` nằm bên trong vòng `for`. Làm sao giải thích ngắn gọn với interviewer rằng độ phức tạp vẫn là O(n) chứ không phải O(n²)?',
          en: 'Variable Sliding Window puts a `while` loop inside a `for` loop. How do you explain concisely to an interviewer why time is O(n) and not O(n²)?',
        },
        answer: {
          vi: 'Cả hai con trỏ `l` và `r` đều chỉ di chuyển về phía trước (tăng dần từ `0` đến `n`). Mỗi phần tử được `r` đưa vào cửa sổ đúng 1 lần và bị `l` loại ra tối đa 1 lần → tổng số thao tác trên cả `for` lẫn `while` cộng lại tối đa là `2n`, tức O(n) khấu hao.',
          en: 'Both `l` and `r` move strictly forward from `0` to `n`. Every element enters the window once via `r` and leaves at most once via `l`, so total work across all `while` executions combined is bounded by `n` → O(n) total.',
        },
      },
      {
        id: 'w2-quiz-2',
        question: {
          vi: 'Với bài "Đoạn con liên tiếp ngắn nhất có tổng ≥ K", hãy chạy thử Sliding Window tiêu chuẩn trên `nums = [84, -37, 32, 40, 95]`, `K = 167`. Tại sao nó trả sai?',
          en: 'On "shortest contiguous subarray with sum ≥ K" with `nums = [84, -37, 32, 40, 95], K = 167`, what does standard Sliding Window return and why is it wrong?',
        },
        answer: {
          vi: 'Tại `r=4`, tổng cửa sổ là `214 ≥ 167` (`best = 5`). Vòng `while` bỏ `84` (`l=1`) khiến tổng tụt xuống `130 < 167` rồi **dừng luôn** — nên trả về **5**! Thực tế đáp án đúng là **3** (`[32, 40, 95] = 167`), vì nếu tiếp tục bỏ số âm `-37` thì tổng lại **tăng** từ 130 lên 167! Số âm phá vỡ tính đơn điệu → phải dùng **Prefix Sum + Monotonic Deque**.',
          en: 'At `r=4`, `sum = 214 ≥ 167` (`best = 5`). Dropping `84` (`l=1`) drops `sum` to `130 < 167`, so the `while` loop **stops early** and returns **5**! The true answer is **3** (`[32, 40, 95] = 167`), because dropping `-37` actually **raises** the sum back to 167! Negatives destroy monotonicity → use **Prefix Sum + Monotonic Deque**.',
        },
      },
      {
        id: 'w2-quiz-3',
        question: {
          vi: 'Tại sao bài "Longest Substring Without Repeating Characters" lại cập nhật `best` SAU vòng `while`, còn "Minimum Window Substring" lại cập nhật `best` BÊN TRONG vòng `while`?',
          en: 'Why does "Longest Unique Substring" update `best` AFTER the `while` loop, while "Minimum Window Substring" updates `best` INSIDE the `while` loop?',
        },
        answer: {
          vi: 'Trong Longest Unique, vòng `while` chạy khi cửa sổ ĐANG KHÔNG HỢP LỆ (còn trùng lặp) → phải đợi `while` kết thúc thì cửa sổ mới hợp lệ để lấy max. Trong Minimum Window, vòng `while` chạy chừng nào cửa sổ VẪN ĐANG HỢP LỆ (chứa đủ ký tự) → mỗi bước co `l` còn hợp lệ là một cơ hội lấy min trước khi co quá đà!',
          en: 'In Longest Unique, `while` runs while the window is INVALID (has a duplicate), so you only take `max` after validity is restored. In Minimum Window, `while` runs while the window IS valid (covers all needed chars), so you capture `min` right before shrinking `l` might break validity.',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w2-valid-palindrome',
      day: 0,
      title: 'Valid Palindrome',
      difficulty: 'Easy',
      pattern: 'Opposite-End Pointers',
      leetcodeNum: 125,
      leetcodeUrl: 'https://leetcode.com/problems/valid-palindrome/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['str.isalnum', 'str.lower'],
      hint: {
        vi: 'Kéo l sang phải và r sang trái bỏ qua ký tự không phải chữ/số, rồi so sánh s[l].lower() với s[r].lower().',
        en: 'Move l right and r left past non-alphanumeric characters, then compare s[l].lower() with s[r].lower().',
      },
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
      edgeCases: [
        {
          vi: 'Chuỗi rỗng hoặc toàn dấu câu (True)',
          en: 'Empty or punctuation-only string (True)',
        },
        {
          vi: 'Lẫn chữ hoa và chữ thường',
          en: 'Mixed uppercase and lowercase',
        },
        {
          vi: 'Có chữ số như "0P" (False)',
          en: 'Digits like "0P" (False)',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w2-two-sum-ii',
      day: 1,
      title: 'Two Sum II — Input Array Is Sorted',
      difficulty: 'Medium',
      pattern: 'Opposite-End Pointers',
      leetcodeNum: 167,
      leetcodeUrl: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['list'],
      hint: {
        vi: 'Vì mảng đã sắp xếp: tổng > target thì giảm r; tổng < target thì tăng l. Nhớ trả chỉ số tính từ 1.',
        en: 'Because the array is sorted, sum > target means decrease r; sum < target means increase l. Return 1-indexed positions.',
      },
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
      edgeCases: [
        {
          vi: 'Trả về chỉ số 1-based',
          en: 'Remember 1-based return indices',
        },
        {
          vi: 'Mảng đã sort có số âm',
          en: 'Negative numbers in sorted array',
        },
        {
          vi: 'Hai phần tử giống nhau cộng ra target',
          en: 'Duplicate values summing to target',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w2-3sum',
      day: 2,
      title: '3Sum',
      difficulty: 'Medium',
      pattern: 'Sort + Fix One + Two Pointers',
      leetcodeNum: 15,
      leetcodeUrl: 'https://leetcode.com/problems/3sum/',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['list.sort'],
      hint: {
        vi: 'Sort trước. Cố định nums[i] (bỏ qua trùng i), rồi chạy Two Sum II trên i+1..n-1 và bỏ qua l trùng sau khi khớp.',
        en: 'Sort first. Fix nums[i] (skip duplicates of i), then run Two Sum II on i+1..n-1 and skip duplicate l values after a match.',
      },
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
      edgeCases: [
        {
          vi: 'Toàn số 0 [0, 0, 0, 0] -> [[0, 0, 0]]',
          en: 'All zeros [0, 0, 0, 0] -> [[0, 0, 0]]',
        },
        {
          vi: 'Không có bộ ba hợp lệ -> []',
          en: 'No valid triplet -> []',
        },
        {
          vi: 'Phần tử trùng ở cả i và l',
          en: 'Duplicate values across i and l',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w2-container-most-water',
      day: 3,
      title: 'Container With Most Water',
      difficulty: 'Medium',
      pattern: 'Greedy Opposite Pointers',
      leetcodeNum: 11,
      leetcodeUrl: 'https://leetcode.com/problems/container-with-most-water/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['min', 'max'],
      hint: {
        vi: 'Diện tích bị giới hạn bởi thành thấp hơn. Di chuyển thành cao hơn chỉ làm hẹp chiều rộng — luôn dịch thành thấp hơn.',
        en: 'Area is limited by the shorter wall. Moving the taller wall can only shrink width without raising height — always move the shorter side.',
      },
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
      edgeCases: [
        {
          vi: 'Chỉ có 2 cột',
          en: 'Only 2 lines',
        },
        {
          vi: 'Hai đầu bằng chiều cao nhau',
          en: 'Equal heights on both ends',
        },
        {
          vi: 'Có cột cao 0',
          en: 'Zero-height bars',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w2-buy-sell-stock',
      day: 4,
      title: 'Best Time to Buy and Sell Stock',
      difficulty: 'Easy',
      pattern: 'Sliding Window Min Tracking',
      leetcodeNum: 121,
      leetcodeUrl: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['min', 'max'],
      hint: {
        vi: 'Theo dõi giá mua thấp nhất từng thấy và cập nhật lợi nhuận tốt nhất ở mỗi ngày tiếp theo.',
        en: 'Track the lowest price seen so far (buy day) and update max profit at every later day.',
      },
      pythonTemplate: `def maxProfit(prices: list[int]) -> int:
    min_price = float("inf")
    best = 0
    for p in prices:
        min_price = min(min_price, p)
        best = max(best, p - min_price)
    return best`,
      edgeCases: [
        {
          vi: 'Giá giảm dần liên tục -> 0',
          en: 'Strictly decreasing prices -> 0',
        },
        {
          vi: 'Chỉ có 1 ngày -> 0',
          en: 'Single price -> 0',
        },
        {
          vi: 'Đỉnh lợi nhuận nằm gần đầu mảng',
          en: 'Max profit occurs near the start',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w2-longest-substring-no-repeat',
      day: 5,
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      pattern: 'Variable Sliding Window + Set',
      leetcodeNum: 3,
      leetcodeUrl: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(min(n, m))',
      pythonToolkit: ['set'],
      hint: {
        vi: 'Mở rộng r từng ký tự. Chừng nào s[r] còn nằm trong set của cửa sổ, xóa s[l] và tăng l.',
        en: 'Expand r one character at a time. While s[r] is already inside the window set, remove s[l] and increment l.',
      },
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
      edgeCases: [
        {
          vi: 'Chuỗi rỗng "" -> 0',
          en: 'Empty string "" -> 0',
        },
        {
          vi: 'Toàn ký tự giống nhau "bbbb" -> 1',
          en: 'All identical "bbbb" -> 1',
        },
        {
          vi: 'Khoảng trắng và ký tự đặc biệt',
          en: 'Spaces and symbols inside string',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w2-longest-repeating-replacement',
      day: 5,
      title: 'Longest Repeating Character Replacement',
      difficulty: 'Medium',
      pattern: 'Variable Window + Max Freq',
      leetcodeNum: 424,
      leetcodeUrl: 'https://leetcode.com/problems/longest-repeating-character-replacement/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['dict'],
      hint: {
        vi: 'Cửa sổ hợp lệ khi (độ_dài_cửa_sổ - max_freq) <= k. Theo dõi max_freq và co l lại khi không hợp lệ.',
        en: 'Window is valid when (window_len - max_freq) <= k. Track max_freq in the window and shrink l when invalid.',
      },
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
      edgeCases: [
        {
          vi: 'k == 0',
          en: 'k == 0',
        },
        {
          vi: 'k >= len(s)',
          en: 'k >= len(s)',
        },
        {
          vi: 'Tất cả ký tự vốn đã giống nhau',
          en: 'All characters already identical',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w2-minimum-window-substring',
      day: 6,
      title: 'Minimum Window Substring',
      difficulty: 'Hard',
      pattern: 'Have/Need Sliding Window',
      leetcodeNum: 76,
      leetcodeUrl: 'https://leetcode.com/problems/minimum-window-substring/',
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(m)',
      pythonToolkit: ['collections.Counter', 'dict'],
      hint: {
        vi: 'Duy trì `have` (số ký tự duy nhất đã đủ số lượng) và `need = len(count_t)`. Thu hẹp l chừng nào have == need.',
        en: 'Maintain `have` (how many unique chars in t meet required count) and `need = len(count_t)`. Shrink l while have == need.',
      },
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
      edgeCases: [
        {
          vi: 't dài hơn s -> ""',
          en: 't longer than s -> ""',
        },
        {
          vi: 't có ký tự lặp như "AA"',
          en: 'Duplicate chars inside t like "AA"',
        },
        {
          vi: 'Không tồn tại cửa sổ hợp lệ',
          en: 'No valid window exists',
        },
      ],
    },
  ],
});
