import { WeekTheoryModule } from './types';

export const THEORY_PART_1: WeekTheoryModule[] = [
  // =========================================================================
  // WEEK 1 — ARRAYS & HASHING
  // =========================================================================
  {
    week: 1,
    phase: 1,
    prerequisites: [],
    readMinutes: 16,
    shortLabel: { vi: 'Mảng & Bảng băm', en: 'Arrays & Hashing' },
    mentalModel: {
      vi: 'Đổi một ít bộ nhớ O(n) để thay vòng lặp tìm kiếm O(n) lặp đi lặp lại bằng tra cứu tức thì O(1). Mỗi khi đứng tại phần tử x, hãy tự hỏi: "Mình đang cần biết giá trị đối ngẫu hoặc trạng thái nào đã từng xuất hiện trước đó chưa?"',
      en: 'Trade O(n) memory to replace repeated O(n) scans with instant O(1) lookups. At every element x, ask: "What matching value or state do I wish I had already seen?"',
    },
    analogy: {
      vi: 'Giống tủ hồ sơ có đánh mã số: thay vì lục từng tờ giấy từ đầu đến cuối để tìm hóa đơn #42 (O(n)), bạn mở thẳng ngăn có nhãn #42 trong đúng 1 bước (O(1)).',
      en: 'Like a numbered filing cabinet: instead of flipping through every folder to find receipt #42 (O(n)), you jump straight to tab #42 in one step (O(1)).',
    },
    diagramCaption: {
      vi: 'Duyệt một lượt mảng [2, 7, 11, 15] với target = 9: lưu {giá_trị: vị_trí} vào dict để tra cứu phần bù 9 - 7 = 2 trong O(1).',
      en: 'Single pass over [2, 7, 11, 15] for target = 9: store {value: index} in a dict so complement 9 - 7 = 2 hits in O(1).',
    },
    whenToUse: [
      {
        signal: { vi: 'Kiểm tra trùng lặp hoặc phần tử đã từng gặp', en: 'Check duplicates or seen elements' },
        pattern: 'Hash Set (set)',
        complexity: 'O(n) / O(n)',
        why: { vi: 'Thao tác `x in seen` trung bình O(1).', en: '`x in seen` runs in O(1) average time.' },
      },
      {
        signal: { vi: 'Tìm cặp (a, b) thỏa mãn tổng / hiệu bằng target', en: 'Find pair matching sum or diff target' },
        pattern: 'Hash Map Complement',
        complexity: 'O(n) / O(n)',
        why: { vi: 'Kiểm tra `target - x` trước khi lưu `x` hiện tại.', en: 'Check `target - x` before storing current `x`.' },
      },
      {
        signal: { vi: 'So sánh tần suất ký tự / gom nhóm anagram', en: 'Compare frequencies or group anagrams' },
        pattern: 'Counter / Tuple Key',
        complexity: 'O(n·k) / O(n·k)',
        why: { vi: 'Chuyển bảng đếm sang `tuple` bất biến để làm key dict, tránh sort.', en: 'Immutable frequency `tuple` acts as a canonical dict key without sorting.' },
      },
      {
        signal: { vi: 'Tổng / tích đoạn con không chứa phép chia hoặc có số âm', en: 'Subarray sum/product with negatives or no division' },
        pattern: 'Prefix / Suffix Pass + HashMap',
        complexity: 'O(n) / O(n)',
        why: { vi: 'Tích lũy trạng thái trái→phải, phải→trái hoặc đếm tiền tố cũ.', en: 'Accumulate directional products or count previously seen prefix sums.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung Hash Map một lượt (Two Sum / Complement)', en: 'Single-pass Hash Map Complement' },
      code: `def find_complement_pair(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}  # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i  # store AFTER checking to avoid reusing i
    return []`,
    },
    dryRun: {
      input: 'nums = [2, 7, 11, 15], target = 9',
      steps: [
        { vi: 'i=0, x=2 → need=7, chưa có trong seen → lưu seen={2: 0}.', en: 'i=0, x=2 → need=7, not in seen → store seen={2: 0}.' },
        { vi: 'i=1, x=7 → need=2, CÓ trong seen tại index 0!', en: 'i=1, x=7 → need=2, HIT in seen at index 0!' },
        { vi: 'Trả về ngay [0, 1] mà không cần quét tiếp 11, 15.', en: 'Return [0, 1] immediately without scanning 11 or 15.' },
      ],
      output: '[0, 1]',
    },
    pitfalls: [
      { vi: 'Dùng `list` thay cho `set`/`dict` khi kiểm tra `in`, vô tình biến thuật toán O(n) thành O(n²).', en: 'Checking `in` on a `list` instead of a `set`/`dict`, silently creating O(n²).' },
      { vi: 'Lưu `seen[x] = i` trước khi kiểm tra `need in seen`, làm ghép nhầm một phần tử với chính nó.', en: 'Inserting `seen[x] = i` before checking `need`, accidentally pairing an element with itself.' },
      { vi: 'Dùng `list` hoặc `dict` làm key của `dict` (lỗi `TypeError: unhashable type`); phải chuyển sang `tuple` hoặc `frozenset`.', en: 'Using a mutable `list` or `dict` as a dict key (`TypeError: unhashable type`); convert to `tuple` or `frozenset`.' },
      { vi: 'Gọi `nums[l:r]` bên trong vòng lặp và quên rằng slicing trong Python tạo bản sao mới tốn O(r - l) thời gian & bộ nhớ.', en: 'Calling `nums[l:r]` inside a loop while forgetting Python slicing allocates and copies O(r - l) elements.' },
    ],
    deepDiveSections: [
      {
        id: 'w1-dynamic-arrays',
        title: {
          vi: 'Mảng động (Dynamic Array) & Bố cục bộ nhớ RAM',
          en: 'Dynamic Arrays & Memory Layout',
        },
        explanation: {
          vi: 'Trong CPython, `list` thực chất là một mảng động gồm các con trỏ nằm LIÊN TIẾP nhau trên RAM (contiguous block). Nhờ tính liên tiếp này, máy tính tính thẳng địa chỉ ô nhớ của phần tử thứ `i` bằng công thức `base_addr + i * pointer_size` trong đúng O(1), đồng thời tận dụng tối đa CPU cache line khi duyệt tuần tự.',
          en: 'In CPython, a `list` is a dynamic array of object pointers stored in a contiguous block of RAM. Because addresses are adjacent, indexing `arr[i]` computes `base_addr + i * pointer_size` in strict O(1) and benefits heavily from CPU cache locality during sequential scans.',
        },
        bullets: [
          {
            vi: 'Truy cập ngẫu nhiên `arr[i]` và gán đè luôn tốn O(1) bất kể mảng dài 10 hay 10 triệu phần tử.',
            en: 'Random read/write `arr[i]` is always O(1) regardless of whether the array holds 10 or 10 million elements.',
          },
          {
            vi: '`append()` tốn O(1) khấu hao (amortized): bình thường chỉ ghi vào ô trống cuối mảng. Khi đầy dung lượng (capacity), Python cấp phát mảng lớn hơn (tăng khoảng 1.125× + hằng số), copy toàn bộ phần tử cũ sang (O(n) cho riêng bước đó). Chia đều cho n lần thêm thì mỗi lần vẫn là O(1).',
            en: '`append()` is amortized O(1): normally it writes into the next spare slot. When capacity fills, CPython over-allocates a larger buffer (roughly ~1.125× growth) and copies existing pointers over (O(n) once). Averaged across n appends, cost per append stays O(1).',
          },
          {
            vi: '`insert(0, x)` và `pop(0)` tốn O(n) vì mọi phần tử đứng sau vị trí 0 đều phải dịch chuyển (shift) 1 ô để giữ mảng liên tiếp. Nếu cần thêm/xóa hai đầu liên tục, bắt buộc dùng `collections.deque`.',
            en: '`insert(0, x)` and `pop(0)` cost O(n) because every trailing pointer must shift by one slot to keep memory contiguous. Switch to `collections.deque` whenever you need fast front pops/pushes.',
          },
          {
            vi: 'Cắt lát (slicing) `arr[a:b]` không phải "view" miễn phí như NumPy hay Go — trong Python nó cấp phát list mới và copy `k = b - a` con trỏ, tốn O(k) thời gian và O(k) bộ nhớ. Trong đệ quy, hãy truyền chỉ số `(l, r)` thay vì slice mảng.',
            en: 'Slicing `arr[a:b]` is NOT a zero-copy view like in NumPy or Go — Python allocates a brand-new list and copies `k = b - a` pointers in O(k) time and space. In recursion, pass `(l, r)` indices instead of slicing.',
          },
        ],
        keyInsight: {
          vi: 'Chi phí của thao tác trên mảng động đến từ việc duy trì bộ nhớ liên tiếp: thao tác cuối mảng rất rẻ (O(1)), nhưng chèn/xóa đầu hoặc giữa mảng buộc phải dời cả khối phía sau (O(n)).',
          en: 'Dynamic array costs follow contiguity: tail operations are cheap (O(1)), while head/middle edits shift everything to the right (O(n)).',
        },
        complexityTable: [
          {
            operation: 'arr[i] / arr[i] = v',
            average: 'O(1)',
            worst: 'O(1)',
            note: { vi: 'Tính trực tiếp địa chỉ ô nhớ liên tiếp', en: 'Direct pointer offset arithmetic' },
          },
          {
            operation: 'arr.append(x)',
            average: 'O(1)*',
            worst: 'O(n)',
            note: { vi: 'Khấu hao O(1); O(n) khi resize bộ nhớ đệm', en: 'Amortized O(1); O(n) only on buffer resize' },
          },
          {
            operation: 'arr.pop()',
            average: 'O(1)',
            worst: 'O(1)',
            note: { vi: 'Chỉ giảm kích thước ở cuối mảng', en: 'Removes trailing slot without shifting' },
          },
          {
            operation: 'arr.insert(0, x) / arr.pop(0)',
            average: 'O(n)',
            worst: 'O(n)',
            note: { vi: 'Dịch chuyển toàn bộ phần tử; nên dùng deque', en: 'Shifts all remaining elements; use deque instead' },
          },
          {
            operation: 'arr[a:b] (slice)',
            average: 'O(b - a)',
            worst: 'O(b - a)',
            note: { vi: 'Tạo list mới và copy con trỏ', en: 'Allocates new list and copies pointers' },
          },
          {
            operation: 'x in arr',
            average: 'O(n)',
            worst: 'O(n)',
            note: { vi: 'Duyệt tuyến tính từ trái sang phải', en: 'Linear scan from index 0' },
          },
        ],
      },
      {
        id: 'w1-hash-tables',
        title: {
          vi: 'Bảng băm (Hash Table) hoạt động như thế nào?',
          en: 'Hash Tables Under the Hood',
        },
        explanation: {
          vi: 'Hash Table (`dict` và `set` trong Python) ánh xạ khóa tùy ý (key) sang một chỉ số ô nhớ (bucket) trong mảng nội bộ bằng hàm băm: `bucket = hash(key) % capacity`. Khi các khóa phân bố đều, việc đọc/ghi/kiểm tra tồn tại chỉ tốn O(1) trung bình dù có hàng triệu phần tử.',
          en: 'A Hash Table (`dict` and `set` in Python) maps arbitrary keys to slots inside an underlying array via `bucket = hash(key) % capacity`. With well-distributed hashes, lookups, insertions, and membership checks run in O(1) average time even across millions of entries.',
        },
        bullets: [
          {
            vi: 'Xử lý đụng độ (Collision): hai khóa khác nhau có thể rơi vào cùng một bucket. Hai chiến lược phổ biến là Separate Chaining (mỗi bucket là danh sách liên kết) và Open Addressing / Probing (tìm ô trống kế tiếp). CPython `dict`/`set` dùng Open Addressing kiểu compact hash table.',
            en: 'Collisions happen when two keys map to the same bucket. Classic fixes are Separate Chaining (linked list per bucket) and Open Addressing / Probing (jump to another slot). CPython `dict`/`set` uses compact Open Addressing.',
          },
          {
            vi: 'Hệ số tải (Load Factor = số phần tử / capacity): khi load factor vượt ngưỡng (trong CPython là ~2/3), bảng băm tự động mở rộng (resize) và băm lại (rehash) toàn bộ khóa để giữ chuỗi thăm dò ngắn — nhờ vậy O(1) được duy trì.',
            en: 'Load Factor (`n / capacity`): once it crosses a threshold (~2/3 in CPython), the table resizes and rehashes every entry to keep probe chains short and preserve O(1) average operations.',
          },
          {
            vi: 'Tại sao key phải hashable (thường là immutable)? Nếu bạn đổi giá trị key sau khi bỏ vào `dict`, `hash(key)` sẽ thay đổi và `dict` không còn tìm thấy ô cũ nữa! Vì vậy `int`, `str`, `tuple` (chỉ chứa phần tử hashable) và `frozenset` dùng được làm key; còn `list`, `dict`, `set` thì KHÔNG.',
            en: 'Why must keys be hashable (usually immutable)? Mutating a key after insertion changes `hash(key)`, stranding the entry in the wrong bucket forever. So `int`, `str`, `tuple` (of hashables), and `frozenset` are valid keys; `list`, `dict`, and `set` are not.',
          },
          {
            vi: 'Từ Python 3.7+, `dict` đảm bảo giữ nguyên thứ tự chèn (insertion order) ở cấp ngôn ngữ — cực hữu ích khi phỏng vấn (ví dụ tìm ký tự không lặp đầu tiên hoặc xây LRU bằng `OrderedDict` / `dict`).',
            en: 'Since Python 3.7, `dict` guarantees insertion-order preservation as a language spec — handy for problems like first unique character or lightweight caches.',
          },
        ],
        keyInsight: {
          vi: 'Đừng quên độ phức tạp trường hợp xấu nhất (worst-case) là O(n) nếu mọi key đều đụng độ cùng bucket; nhưng khi phỏng vấn, Python `dict`/`set` luôn được tính là O(1) trung bình (average/amortized).',
          en: 'Worst-case hash collision degrades to O(n), though in interviews CPython `dict`/`set` operations are treated as O(1) average time (with hash randomization protecting against adversarial collisions).',
        },
        complexityTable: [
          {
            operation: 'd[key] / d[key] = v',
            average: 'O(1)',
            worst: 'O(n)',
            note: { vi: 'O(n) chỉ xảy ra khi đụng độ cực đoan hoặc resize', en: 'O(n) only under extreme collisions or resize' },
          },
          {
            operation: 'key in d / x in s',
            average: 'O(1)',
            worst: 'O(n)',
            note: { vi: 'Nhanh hơn `x in list` rất nhiều khi n lớn', en: 'Dramatically faster than `x in list` at scale' },
          },
          {
            operation: 'del d[key] / s.remove(x)',
            average: 'O(1)',
            worst: 'O(n)',
            note: { vi: 'Đánh dấu slot đã xóa (dummy tombstone) trong CPython', en: 'Leaves a tombstone slot until next resize' },
          },
          {
            operation: 'list(d.keys()) / copy',
            average: 'O(n)',
            worst: 'O(n)',
            note: { vi: 'Phải duyệt qua toàn bộ n phần tử đang lưu', en: 'Must iterate all n stored entries' },
          },
        ],
        codeExample: {
          title: { vi: 'Đếm tần suất & kiểm tra khóa bất biến (hashable)', en: 'Manual Hash Map Counting & Hashable Keys' },
          complexity: 'Time O(n) · Space O(k)',
          code: `def first_unique_char(s: str) -> int:
    # CPython dict preserves insertion order (3.7+)
    freq: dict[str, int] = {}
    for ch in s:
        freq[ch] = freq.get(ch, 0) + 1

    for i, ch in enumerate(s):
        if freq[ch] == 1:
            return i
    return -1

# Valid dict keys: immutable/hashable
grid_seen: set[tuple[int, int]] = {(0, 0), (1, 2)}
# Invalid: grid_seen.add([0, 0])  -> TypeError: unhashable type: 'list'`,
        },
      },
      {
        id: 'w1-frequency-canonical',
        title: {
          vi: 'Đếm tần suất & Khóa chuẩn hóa (Canonical Keys)',
          en: 'Frequency Counting & Canonical Keys',
        },
        explanation: {
          vi: 'Rất nhiều bài Arrays & Hashing biến hóa xoay quanh câu hỏi: "Hai đối tượng có chứa đúng cùng một tập phần tử với cùng số lượng không?" (Anagram, Group Anagrams, Top K Frequent). Thay vì sắp xếp từng chuỗi (tốn `O(k log k)` mỗi chuỗi), ta nén tần suất ký tự thành một "chữ ký chuẩn" (canonical key) dạng `tuple` 26 số đếm để gom nhóm chỉ trong `O(k)`.',
          en: 'Many Arrays & Hashing problems ask: "Do two objects contain the exact same multiset of elements?" (Anagram, Group Anagrams, Top K Frequent). Instead of sorting each string in `O(k log k)`, encode its character counts into a canonical 26-element `tuple` key to group strings in `O(k)` per word.',
        },
        bullets: [
          {
            vi: '`collections.Counter(iterable)`: đếm cực gọn, hỗ trợ `.most_common(k)` và trả `0` khi truy cập khóa chưa tồn tại thay vì ném `KeyError`.',
            en: '`collections.Counter(iterable)`: concise frequency counting, supports `.most_common(k)`, and safely returns `0` for missing keys instead of raising `KeyError`.',
          },
          {
            vi: '`collections.defaultdict(list)`: tự khởi tạo danh sách rỗng khi truy cập khóa mới, giúp code gom nhóm sạch sẽ không cần `if key not in groups:`.',
            en: '`collections.defaultdict(list)`: auto-initializes an empty list for unseen keys, eliminating boilerplate `if key not in groups:` checks.',
          },
          {
            vi: 'So sánh hai cách tạo key cho Group Anagrams (`n` chuỗi, độ dài trung bình `k`): `"".join(sorted(s))` tốn `O(n · k log k)`, còn `tuple(count)` 26 chữ cái thường tốn `O(n · k)` — nhanh hơn rõ rệt khi chuỗi dài!',
            en: 'Comparing keys for Group Anagrams (`n` strings of avg length `k`): `"".join(sorted(s))` costs `O(n · k log k)`, whereas a 26-slot `tuple(count)` runs in `O(n · k)` — strictly better when strings are long.',
          },
        ],
        keyInsight: {
          vi: 'Khi bảng chữ cái bị giới hạn (vd 26 chữ thường `a-z`), mảng đếm chuyển sang `tuple` luôn đánh bại `sorted()` về tiệm cận.',
          en: 'Whenever the alphabet is bounded (e.g., 26 lowercase letters), a frequency `tuple` key beats sorting asymptotically.',
        },
        codeExample: {
          title: { vi: 'Group Anagrams tối ưu O(n · k) với tuple key', en: 'Optimal O(n · k) Group Anagrams via Tuple Count Key' },
          complexity: 'Time O(n · k) · Space O(n · k)',
          code: `from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups: dict[tuple[int, ...], list[str]] = defaultdict(list)

    for word in strs:
        count = [0] * 26
        for ch in word:
            count[ord(ch) - ord('a')] += 1
        # list is unhashable -> freeze into immutable tuple key
        groups[tuple(count)].append(word)

    return list(groups.values())`,
        },
      },
      {
        id: 'w1-prefix-suffix',
        title: {
          vi: 'Tổng tiền tố (Prefix Sum) & Duyệt hậu tố (Suffix Pass)',
          en: 'Prefix Sums & Suffix Passes',
        },
        explanation: {
          vi: 'Nếu cần trả lời hàng nghìn truy vấn tổng đoạn `sum(nums[l..r])`, cộng lại từng lần sẽ mất O(n) mỗi truy vấn. Mảng tiền tố `prefix[i] = tổng từ 0 đến i-1` cho phép tính mọi đoạn trong O(1): `sum(l..r) = prefix[r+1] - prefix[l]`. Đặc biệt hơn, khi kết hợp **Prefix Sum + HashMap**, bạn đếm được mọi đoạn con có tổng bằng `k` kể cả khi mảng chứa **số âm** (nơi Sliding Window hoàn toàn bó tay!).',
          en: 'Repeatedly summing subarrays `nums[l..r]` costs O(n) per query. A prefix array (`prefix[i] = sum(nums[:i])`) answers every range-sum query in O(1): `prefix[r+1] - prefix[l]`. Even better, pairing **Prefix Sum + HashMap** counts subarrays summing to `k` even with **negative numbers** (where Sliding Window completely breaks!).',
        },
        bullets: [
          {
            vi: 'Đệm thêm số `0` ở đầu (`prefix = [0]`) giúp không phải viết `if l == 0` riêng cho các đoạn bắt đầu từ chỉ số 0.',
            en: 'Leading sentinel `0` (`prefix = [0]`) eliminates `if l == 0` branching for subarrays starting at index 0.',
          },
          {
            vi: 'Công thức vàng cho Subarray Sum Equals K: tại vị trí hiện tại có tổng `curr`, đoạn con kết thúc tại đây có tổng bằng `k` khi và chỉ khi trước đó đã từng tồn tại tổng tiền tố `curr - k`. Khởi tạo `count = {0: 1}` để bắt các đoạn bắt đầu ngay từ index 0!',
            en: 'Subarray Sum Equals K identity: ending at current prefix `curr`, a subarray sums to `k` iff a previous prefix equaled `curr - k`. Seed `seen = {0: 1}` so subarrays starting at index 0 are counted!',
          },
          {
            vi: 'Biến thể Prefix / Suffix Product (như Product of Array Except Self): tính tích bên trái ở lượt xuôi, nhân tiếp tích bên phải ở lượt ngược — không dùng phép chia (tránh lỗi chia cho 0) và chỉ tốn O(1) bộ nhớ phụ ngoài mảng kết quả.',
            en: 'Prefix/Suffix Product (e.g., Product of Array Except Self): write left products in a forward pass, multiply by running right products backward — zero division (no divide-by-zero bugs) and O(1) extra space beyond output.',
          },
        ],
        keyInsight: {
          vi: 'Khởi tạo `seen = {0: 1}` là chi tiết hay quên nhất trong phỏng vấn: thiếu nó, mọi đoạn con bắt đầu từ index 0 đều bị bỏ sót.',
          en: 'Seeding `seen = {0: 1}` is the #1 detail candidates forget: without it, every valid subarray starting at index 0 is silently missed.',
        },
        codeExample: {
          title: { vi: 'Subarray Sum Equals K (chạy đúng cả với số âm & số 0)', en: 'Subarray Sum Equals K (handles negatives & zeros)' },
          complexity: 'Time O(n) · Space O(n)',
          code: `def subarray_sum(nums: list[int], k: int) -> int:
    seen: dict[int, int] = {0: 1}  # empty prefix has sum 0 once
    curr_sum = 0
    ans = 0

    for x in nums:
        curr_sum += x
        # If (curr_sum - k) appeared c times, c subarrays end here with sum k
        ans += seen.get(curr_sum - k, 0)
        seen[curr_sum] = seen.get(curr_sum, 0) + 1

    return ans`,
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w1-q1',
        quote: {
          vi: 'Hãy luôn nhớ sự đánh đổi thời gian – bộ nhớ: bảng băm là cấu trúc bạn rút ra đầu tiên khi cần hạ thuật toán từ O(n²) xuống O(n) nhờ tra cứu trung bình O(1).',
          en: 'Always keep space-time trade-offs in mind: a hash table is your primary tool to drop repeated O(n) scans down to O(1) average lookup.',
        },
        takeaway: {
          vi: 'Trong buổi phỏng vấn, luôn nêu rõ cách brute-force O(n²) trước rồi đề xuất dùng `dict`/`set` để đạt O(n) thời gian và O(n) bộ nhớ.',
          en: 'State the O(n²) brute force briefly first, then proactively offer a `dict`/`set` trade-off for O(n) time / O(n) space.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Hash Table Fundamentals & Collision Notes',
        url: 'https://www.techinterviewhandbook.org/algorithms/hash-table/',
        resourceId: 'hash-table-guide',
      },
      {
        id: 'w1-q2',
        quote: {
          vi: 'Trên mảng, hãy tự hỏi: có cần tạo mảng phụ mới không, hay duyệt xuôi/ngược và ghi đè tại chỗ (in-place) sẽ tiết kiệm được O(n) bộ nhớ?',
          en: 'On array problems, check whether traversing from the back or storing running prefix/suffix state lets you solve it cleanly without extra O(n) copies.',
        },
        takeaway: {
          vi: 'Trước khi gọi `arr.slice` hay tạo mảng phụ, kiểm tra xem Prefix/Suffix hoặc hai biến chạy có đủ dùng chưa.',
          en: 'Before slicing or cloning arrays, check if running prefix/suffix accumulators suffice.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Array, Two Pointers & Sliding Window Cheatsheet',
        url: 'https://www.techinterviewhandbook.org/algorithms/array/',
        resourceId: 'tih-array',
      },
      {
        id: 'w1-q3',
        quote: {
          vi: 'Trong CPython, `list.append` và `list.pop()` đều là O(1), nhưng `list.insert(0, x)` và `list.pop(0)` lại tốn O(n) — nắm chắc bảng TimeComplexity giúp bạn không bao giờ nói sai Big-O.',
          en: 'In CPython, `list.append` and `list.pop()` are O(1), whereas `insert(0, x)` and `pop(0)` are O(n) — knowing the exact TimeComplexity table prevents accidental Big-O mistakes.',
        },
        takeaway: {
          vi: 'Tránh bẫy `x in list` và `pop(0)` bên trong vòng lặp khi giải bằng Python.',
          en: 'Avoid hidden `x in list` and `pop(0)` calls inside loops when writing interview Python.',
        },
        sourceName: 'Python Wiki',
        articleTitle: 'TimeComplexity — Official CPython Big-O Table',
        url: 'https://wiki.python.org/moin/TimeComplexity',
        resourceId: 'py-time-complexity',
      },
    ],
    miniQuiz: [
      {
        id: 'w1-quiz-1',
        question: {
          vi: 'Tại sao ta không thể dùng `list` làm key trong `dict` của Python, nhưng lại dùng được `tuple`? Nếu `tuple` chứa một `list` bên trong như `([1, 2], 3)` thì sao?',
          en: 'Why can’t a Python `list` be a `dict` key while a `tuple` can? What happens with a tuple containing a list like `([1, 2], 3)`?',
        },
        answer: {
          vi: 'Vì `dict` yêu cầu key phải **hashable** (giá trị băm không đổi trong suốt vòng đời nằm trong bảng băm). `list` có thể thay đổi (mutable) nên Python chặn không cho băm. Với `([1, 2], 3)`, bản thân `tuple` không đổi tham chiếu, nhưng phần tử `[1, 2]` bên trong lại mutable nên gọi `hash(([1, 2], 3))` vẫn báo `TypeError: unhashable type: list`.',
          en: 'Because `dict` keys must be **hashable** (their hash cannot change while stored). Lists are mutable and unhashable. Even `([1, 2], 3)` fails with `TypeError: unhashable type: list` because a tuple is hashable only when ALL of its nested elements are hashable.',
        },
      },
      {
        id: 'w1-quiz-2',
        question: {
          vi: 'Trong bài Two Sum, chuyện gì xảy ra nếu `nums = [3, 2, 4]`, `target = 6` mà bạn lại viết `seen[x] = i` TRƯỚC dòng `if target - x in seen:`?',
          en: 'In Two Sum with `nums = [3, 2, 4]` and `target = 6`, what goes wrong if you run `seen[x] = i` BEFORE checking `if target - x in seen:`?',
        },
        answer: {
          vi: 'Ngay tại `i=0, x=3`, bạn lưu `seen[3] = 0`, sau đó kiểm tra `6 - 3 = 3` → thấy ngay chính phần tử 3 vừa thêm! Thuật toán sẽ trả về `[0, 0]` sai yêu cầu "không được dùng lại cùng một phần tử hai lần".',
          en: 'At `i=0, x=3`, you insert `seen[3] = 0` and then immediately match `need = 6 - 3 = 3` against itself, returning the illegal answer `[0, 0]`. Always check first, store second.',
        },
      },
      {
        id: 'w1-quiz-3',
        question: {
          vi: 'Khi đếm số đoạn con có tổng bằng `k` với mảng `[1, -1, 1]`, `k = 1`, tại sao quên khởi tạo `seen = {0: 1}` lại làm sai kết quả?',
          en: 'When counting subarrays summing to `k = 1` in `[1, -1, 1]`, why does forgetting `seen = {0: 1}` produce the wrong answer?',
        },
        answer: {
          vi: 'Tại `i=0`, `curr_sum = 1`, nên `curr_sum - k = 0`. Nếu không có sẵn `0: 1` đại diện cho tiền tố rỗng trước index 0, ta sẽ bỏ sót đoạn `[1]` (từ index 0..0) và cả đoạn `[1, -1, 1]` (index 0..2). Đáp án đúng là 3 (gồm `[1]`, `[1, -1, 1]`, `[1]`), nhưng thiếu `{0: 1}` sẽ chỉ trả về 1!',
          en: 'At `i=0`, `curr_sum = 1`, so we look up `curr_sum - k = 0`. Without `0: 1` representing the empty prefix, subarrays starting at index 0 (`[1]` and `[1, -1, 1]`) are never counted — returning 1 instead of the true answer 3.',
        },
      },
    ],
    resourceIds: ['hash-table-guide', 'tih-array', 'py-collections', 'py-time-complexity', 'big-o-cheatsheet'],
  },

  // =========================================================================
  // WEEK 2 — TWO POINTERS & SLIDING WINDOW
  // =========================================================================
  {
    week: 2,
    phase: 1,
    prerequisites: [1],
    readMinutes: 15,
    shortLabel: { vi: 'Two Pointers & Window', en: 'Two Pointers & Window' },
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
        signal: { vi: 'Mảng đã sắp xếp, tìm cặp/bộ ba tổng mục tiêu, kiểm tra đối xứng', en: 'Sorted array, pair/triplet sum, or palindrome check' },
        pattern: 'Opposite-End Pointers',
        complexity: 'O(n) / O(1)',
        why: { vi: 'So tổng `nums[l] + nums[r]` để loại bỏ trọn một dòng/cột cặp số.', en: 'Comparing the sum eliminates an entire row or column of pairs.' },
      },
      {
        signal: { vi: 'Ghi đè/loại bỏ trùng lặp tại chỗ trên mảng (in-place)', en: 'Remove duplicates or partition array in place' },
        pattern: 'Fast / Slow Pointers',
        complexity: 'O(n) / O(1)',
        why: { vi: '`fast` đọc mọi phần tử, `slow` đánh dấu biên hợp lệ đã ghi.', en: '`fast` scans ahead while `slow` marks the valid write boundary.' },
      },
      {
        signal: { vi: 'Đoạn con liên tiếp dài nhất / ngắn nhất thỏa điều kiện đơn điệu', en: 'Longest/shortest contiguous subarray or substring (monotonic)' },
        pattern: 'Variable Sliding Window',
        complexity: 'O(n) / O(k)',
        why: { vi: 'Dùng vòng `while` bên trong để khôi phục bất biến khi `r` tiến lên.', en: 'Inner `while` restores validity as `r` advances.' },
      },
      {
        signal: { vi: 'Tìm hoán vị / anagram có độ dài cố định đúng bằng `k`', en: 'Fixed-size permutation or anagram window of length `k`' },
        pattern: 'Fixed Window + Counter',
        complexity: 'O(n) / O(k)',
        why: { vi: 'Thêm `s[r]`, loại `s[l]` mỗi khi `r - l + 1 > k`.', en: 'Add `s[r]` and evict `s[l]` whenever size exceeds `k`.' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung Sliding Window co giãn (Longest Valid Substring)', en: 'Variable Sliding Window Template' },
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
        { vi: 'r=0 ("a"): cửa sổ [a], best=1.', en: 'r=0 ("a"): window [a], best=1.' },
        { vi: 'r=1 ("b"): cửa sổ [ab], best=2.', en: 'r=1 ("b"): window [ab], best=2.' },
        { vi: 'r=2 ("c"): cửa sổ [abc], best=3.', en: 'r=2 ("c"): window [abc], best=3.' },
        { vi: 'r=3 ("a"): trùng "a" → pop s[0]="a", l=1 → thêm "a" → cửa sổ [bca], best=3.', en: 'r=3 ("a"): duplicate "a" → pop s[0]="a", l=1 → add "a" → [bca], best=3.' },
      ],
      output: '3',
    },
    pitfalls: [
      { vi: 'Áp dụng Sliding Window cho bài tổng mảng con có **số âm** (vì tăng `l` có thể làm tổng TĂNG lên thay vì giảm!).', en: 'Using Sliding Window for subarray sum with **negative numbers** (shrinking `l` can increase the sum, breaking monotonicity).' },
      { vi: 'Viết `if` thay vì `while` khi thu hẹp cửa sổ làm bất biến chưa được khôi phục hoàn toàn.', en: 'Writing `if` instead of `while` when restoring the window invariant.' },
      { vi: 'Sai công thức độ dài: cửa sổ đóng `[l..r]` có độ dài `r - l + 1`, không phải `r - l`.', en: 'Off-by-one window length: inclusive `[l..r]` has length `r - l + 1`, not `r - l`.' },
      { vi: 'Trong 3Sum, quên bỏ qua giá trị trùng ở cả vòng ngoài `i` lẫn vòng trong `l`/`r`.', en: 'In 3Sum, forgetting to skip duplicate values on BOTH the outer `i` loop and inner `l`/`r` pointers.' },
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
          title: { vi: '3Sum chuẩn phỏng vấn (Sort + Opposite Pointers + Dedupe)', en: 'Interview-Ready 3Sum (Sort + Opposite Pointers + Dedupe)' },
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
          title: { vi: 'Mẫu Shortest Window: Minimum Size Subarray Sum (số dương)', en: 'Shortest Window Pattern: Min Size Subarray Sum (positives)' },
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
            vi: 'Khi có **số âm** (ví dụ `nums = [2, -1, 2], k = 3` hoặc `target = 3`): loại `nums[l]` có thể làm tổng **tăng lên** (khi `nums[l]` âm), còn thêm `nums[r]` có thể làm tổng **giảm xuống**. Quyết định dịch `l` không còn an toàn → **phải chuyển sang Prefix Sum + HashMap** (Tuần 1) hoặc Monotonic Deque (với Shortest Subarray ≥ K có số âm).',
            en: 'With **negative numbers**: evicting a negative `nums[l]` **raises** the sum, and adding a negative `nums[r]` **lowers** it. Discarding left prefixes is no longer safe → switch to **Prefix Sum + HashMap** (Week 1) for exact sum `k`, or a **Monotonic Deque** for shortest subarray ≥ `k`.',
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
            note: { vi: 'O(n log n) nếu phải sort trước; cần dữ liệu có thứ tự/đối xứng', en: 'O(n log n) if sorting first; needs order or symmetry' },
          },
          {
            operation: 'Fixed Sliding Window (size k)',
            average: 'O(n)',
            worst: 'O(n)',
            note: { vi: 'Không cần while; thêm phải & bỏ trái đúng 1 bước', en: 'No while loop; add right & evict left in lockstep' },
          },
          {
            operation: 'Variable Sliding Window (non-negative)',
            average: 'O(n)',
            worst: 'O(n)',
            note: { vi: 'Phụ thuộc tính đơn điệu; HỎNG khi có số âm', en: 'Requires monotonicity; BREAKS with negative sums' },
          },
          {
            operation: 'Subarray Sum = k (with negatives)',
            average: 'O(n)',
            worst: 'O(n)',
            note: { vi: 'Dùng Prefix Sum + HashMap thay cho Sliding Window', en: 'Use Prefix Sum + HashMap instead of Sliding Window' },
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
    resourceIds: ['sliding-window-guide', 'tih-array', 'design-gurus-14', 'python-tutor', 'tih-cheatsheets'],
  },

  // =========================================================================
  // WEEK 3 — STACK & BINARY SEARCH
  // =========================================================================
  {
    week: 3,
    phase: 1,
    prerequisites: [1],
    readMinutes: 18,
    shortLabel: { vi: 'Stack & Binary Search', en: 'Stack & Binary Search' },
    mentalModel: {
      vi: 'Stack (LIFO) giải quyết những bài mà câu trả lời của phần tử cũ phải "chờ" phần tử mới xuất hiện (ngoặc đóng, nhiệt độ cao hơn tiếp theo). Binary Search không chỉ để tìm trong mảng sort — nó tìm ranh giới Đúng/Sai đầu tiên trên mọi không gian đơn điệu.',
      en: 'Stack (LIFO) handles elements waiting for a matching future event (brackets, next greater). Binary Search is broader than sorted lookup: it finds the first True/False boundary in any monotonic space.',
    },
    analogy: {
      vi: 'Stack giống chồng đĩa: cái đặt sau cùng được lấy ra đầu tiên. Binary Search giống mở từ điển ở chính giữa: chỉ cần biết từ cần tìm nằm nửa trái hay nửa phải là vứt ngay được 50% số trang.',
      en: 'A Stack is a pile of plates (last in, first out). Binary Search is opening a dictionary in the middle and discarding half the pages every step.',
    },
    diagramCaption: {
      vi: 'Bên trái: Monotonic Stack đẩy các chỉ số nhỏ hơn ra ngay khi gặp giá trị lớn hơn; bên phải: Binary Search thu hẹp khoảng [lo..hi] còn một nửa sau mỗi bước.',
      en: 'Left: Monotonic Stack pops smaller indices when a taller value arrives; right: Binary Search halves [lo..hi] each iteration.',
    },
    whenToUse: [
      {
        signal: { vi: 'Cặp ngoặc lồng nhau, biểu thức RPN, hoàn tác trạng thái gần nhất', en: 'Nested brackets, RPN eval, or undo recent state' },
        pattern: 'Standard Stack (LIFO)',
        complexity: 'O(n) / O(n)',
        why: { vi: 'Phần tử mở gần nhất luôn phải được xử lý đầu tiên.', en: 'Most recent opener must match the next closer.' },
      },
      {
        signal: { vi: 'Phần tử lớn/nhỏ hơn gần nhất bên phải hoặc trái (histogram, nhiệt độ)', en: 'Next greater or smaller element / rectangle span' },
        pattern: 'Monotonic Stack (indices)',
        complexity: 'O(n) / O(n)',
        why: { vi: 'Mỗi chỉ số chỉ push và pop tối đa đúng 1 lần → khấu hao O(n).', en: 'Every index is pushed and popped at most once → amortized O(n).' },
      },
      {
        signal: { vi: 'Tìm vị trí chính xác, `lower_bound` hoặc mảng xoay vòng (rotated)', en: 'Exact lookup, `lower_bound`, or rotated sorted array' },
        pattern: 'Binary Search',
        complexity: 'O(log n) / O(1)',
        why: { vi: 'Mỗi bước luôn giữ lại nửa chứa đáp án và loại bỏ 50% còn lại.', en: 'Each step keeps the valid half and discards the other 50%.' },
      },
      {
        signal: { vi: '"Tìm tốc độ / dung lượng nhỏ nhất để hoàn thành <= H giờ"', en: '"Minimize max / find smallest feasible X"' },
        pattern: 'Binary Search on Answer',
        complexity: 'O(n log R) / O(1)',
        why: { vi: 'Hàm kiểm tra `ok(mid)` có dạng đơn điệu `False, False, True, True...`', en: 'Feasibility predicate is monotonic: `F, F, T, T...`' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung Binary Search theo đáp án (First True trong [lo, hi])', en: 'Binary Search on Answer (First True in [lo, hi])' },
      code: `def min_feasible(lo: int, hi: int, ok) -> int:
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if ok(mid):
            hi = mid      # mid works; try smaller
        else:
            lo = mid + 1  # mid too small; discard left
    return lo`,
    },
    dryRun: {
      input: 'lo=1, hi=8, ok(x) = (x >= 5)',
      steps: [
        { vi: 'mid=4 → ok(4)=False → loại [1..4], đặt lo=5.', en: 'mid=4 → ok(4)=False → discard [1..4], set lo=5.' },
        { vi: 'mid=6 → ok(6)=True → giữ mid, đặt hi=6.', en: 'mid=6 → ok(6)=True → keep mid, set hi=6.' },
        { vi: 'mid=5 → ok(5)=True → đặt hi=5 → lo==hi==5, dừng.', en: 'mid=5 → ok(5)=True → set hi=5 → lo==hi==5, done.' },
      ],
      output: '5',
    },
    pitfalls: [
      { vi: 'Vòng lặp vô hạn khi dùng `while lo < hi` với `mid` làm tròn xuống mà lại gán `lo = mid` thay vì `lo = mid + 1`.', en: 'Infinite loop when using `while lo < hi` with floor `mid` and `lo = mid` instead of `lo = mid + 1`.' },
      { vi: 'Lưu giá trị vào Monotonic Stack thay vì lưu chỉ số `index` khi đề cần khoảng cách (như Daily Temperatures / Histogram).', en: 'Pushing values instead of indices onto a Monotonic Stack when distance or width is needed.' },
      { vi: 'Quên kiểm tra `if stack:` trước khi gọi `stack[-1]` hoặc `stack.pop()`, và quên các phần tử còn sót trên stack khi hết mảng.', en: 'Peeking `stack[-1]` without checking `if stack:`, or ignoring leftover elements still on the stack after the loop.' },
      { vi: 'Trong Binary Search mảng xoay, dùng `<` thay vì `<=` khi kiểm tra `nums[lo] <= nums[mid]` (hỏng khi mảng con còn đúng 2 phần tử, `lo == mid`).', en: 'In rotated Binary Search, writing `nums[lo] < nums[mid]` instead of `<=`, which breaks when `lo == mid` (2-element window).' },
    ],
    deepDiveSections: [
      {
        id: 'w3-standard-stack',
        title: {
          vi: 'Ngăn xếp LIFO & Ghép cặp trạng thái (MinStack)',
          en: 'Standard Stack LIFO & State Matching',
        },
        explanation: {
          vi: 'Trong Python, bạn dùng ngay `list` làm Stack vì `append()` và `pop()` ở cuối mảng đều là O(1) khấu hao. Stack là lựa chọn số 1 khi một cấu trúc có tính **lồng nhau** (Last-In, First-Out): ngoặc mở gần nhất phải được đóng đầu tiên, lệnh gọi hàm mới nhất hoàn tất đầu tiên, hoặc bạn cần nhớ thêm siêu dữ liệu đi kèm mỗi tầng (như giá trị nhỏ nhất tại đúng thời điểm push).',
          en: 'In Python, a plain `list` is an ideal Stack because tail `append()` and `pop()` are amortized O(1). Use a Stack whenever events are **nested** (LIFO): the most recently opened bracket must close first, or each pushed state needs to remember a snapshot (like the running minimum at that exact depth).',
        },
        bullets: [
          {
            vi: 'Valid Parentheses: map ngoặc đóng → ngoặc mở (`{")": "(", "]": "[", "}": "{"}`). Khi gặp ngoặc đóng, kiểm tra ngay `not stack or stack.pop() != match[ch]`. Cuối vòng lặp, **bắt buộc** trả về `not stack` (kẻo `"((("` lại trả `True`!).',
            en: 'Valid Parentheses: map closer → opener. On a closer, verify `stack and stack.pop() == match[ch]`. At the end, always return `not stack` (so `"((("` returns `False`!).',
          },
          {
            vi: 'MinStack với `getMin()` trong **O(1)**: mỗi phần tử push vào stack là một tuple `(val, curr_min)`, trong đó `curr_min = min(val, stack[-1][1])`. Khi pop, giá trị min trước đó tự động hiện lại nguyên vẹn — không cần quét lại stack, cũng không cần đồng bộ hai mảng rời.',
            en: 'O(1) `MinStack`: store `(val, curr_min)` tuples on a single stack (or maintain a parallel aux min-stack). On `pop()`, the prior minimum automatically surfaces with zero rescanning.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi ô trong Stack có thể mang theo cả "bối cảnh lịch sử" tại thời điểm nó được đẩy vào (như `curr_min` hoặc chuỗi prefix) bằng một tuple gọn nhẹ.',
          en: 'Every Stack frame can snapshot the historical invariant at push time (e.g., `curr_min` or an outer prefix) inside a lightweight tuple.',
        },
        codeExample: {
          title: { vi: 'MinStack O(1) cho mọi thao tác bằng tuple stack', en: 'O(1) MinStack Using a Tuple Stack' },
          complexity: 'All ops O(1) · Space O(n)',
          code: `class MinStack:
    def __init__(self) -> None:
        self.st: list[tuple[int, int]] = []  # (value, min_so_far)

    def push(self, val: int) -> None:
        curr_min = val if not self.st else min(val, self.st[-1][1])
        self.st.append((val, curr_min))

    def pop(self) -> None:
        self.st.pop()

    def top(self) -> int:
        return self.st[-1][0]

    def getMin(self) -> int:
        return self.st[-1][1]`,
        },
      },
      {
        id: 'w3-monotonic-stack',
        title: {
          vi: 'Monotonic Stack — Giải mã bí quyết O(n)',
          en: 'Monotonic Stack Pattern',
        },
        explanation: {
          vi: 'Monotonic Stack duy trì các phần tử trong stack luôn **đơn điệu tăng** hoặc **đơn điệu giảm**. Bất cứ khi nào gặp phần tử mới phá vỡ tính đơn điệu, ta liên tục `pop()` các phần tử cũ đang "chờ" — bởi chính phần tử mới này là câu trả lời "lớn hơn/nhỏ hơn đầu tiên bên phải" của chúng!',
          en: 'A Monotonic Stack keeps its elements strictly increasing or decreasing. Whenever a new element breaks the monotonic order, you `pop()` older waiting elements — because this incoming element is literally their "first greater/smaller to the right"!',
        },
        bullets: [
          {
            vi: '**Tại sao phải lưu chỉ số `index` chứ không lưu giá trị?** Vì từ `idx` bạn luôn lấy lại được giá trị `nums[idx]` trong O(1), ĐỒNG THỜI tính ngay được khoảng cách / bề rộng `i - idx` (bắt buộc cho Daily Temperatures và Largest Rectangle in Histogram).',
            en: '**Why push indices instead of values?** Given `idx`, you still have the value via `nums[idx]` in O(1), PLUS you can immediately compute distance/width `i - idx` (required for Daily Temperatures and Largest Rectangle in Histogram).',
          },
          {
            vi: '**Chọn chiều nào?** Tìm Next **Greater** → dùng stack **giảm dần** (gặp số lớn hơn thì pop số nhỏ). Tìm Next **Smaller** → dùng stack **tăng dần** (gặp số nhỏ hơn thì pop số lớn).',
            en: '**Which direction?** Next **Greater** → maintain a **decreasing** stack (pop smaller values when a bigger one arrives). Next **Smaller** → maintain an **increasing** stack.',
          },
          {
            vi: 'Chứng minh O(n): mỗi chỉ số `0..n-1` được `push` đúng 1 lần và `pop` tối đa 1 lần. Dù có vòng `while` lồng trong `for`, tổng số lần push + pop không bao giờ vượt `2n` → O(n) khấu hao.',
            en: 'O(n) proof: every index `0..n-1` is pushed exactly once and popped at most once. Despite the inner `while`, total push + pop work never exceeds `2n` → amortized O(n).',
          },
        ],
        keyInsight: {
          vi: 'Hãy đọc Monotonic Stack như một "phòng chờ": các chỉ số ngồi đợi trong stack đều đang chờ người đầu tiên cao hơn (hoặc thấp hơn) bước vào để được giải quyết.',
          en: 'Think of a Monotonic Stack as a waiting room: every index sits inside waiting for the first taller (or shorter) arrival to resolve it.',
        },
        codeExample: {
          title: { vi: 'Daily Temperatures & Next Greater Element (Full Template)', en: 'Daily Temperatures — Full Monotonic Stack Template' },
          complexity: 'Time O(n) · Space O(n)',
          code: `def daily_temperatures(temps: list[int]) -> list[int]:
    ans = [0] * len(temps)
    stack: list[int] = []  # monotonic decreasing stack of INDICES

    for i, t in enumerate(temps):
        while stack and t > temps[stack[-1]]:
            prev_idx = stack.pop()
            ans[prev_idx] = i - prev_idx
        stack.append(i)

    # Anything left in stack has no warmer future day -> ans stays 0
    return ans`,
        },
      },
      {
        id: 'w3-binary-search-invariant',
        title: {
          vi: 'Bất biến thống nhất của Binary Search (`lo <= hi` vs `lo < hi`)',
          en: 'Binary Search Unified Invariant',
        },
        explanation: {
          vi: 'Lỗi sai kinh điển khi viết Binary Search là nhớ vẹt dấu `<`, `<=`, `hi = mid - 1` hay `hi = mid` mà không hiểu **ý nghĩa của đoạn tìm kiếm `[lo..hi]`**. Chỉ cần phân biệt rành mạch đúng 2 khuôn mẫu sau là bạn không bao giờ bị off-by-one hay lặp vô hạn nữa.',
          en: 'Most Binary Search bugs come from memorizing `<` vs `<=` without defining the invariant on `[lo..hi]`. Mastering these two exact forms eliminates off-by-one errors and infinite loops permanently.',
        },
        bullets: [
          {
            vi: 'Khuôn 1 — Tìm chính xác (`while lo <= hi`, đoạn đóng `[lo..hi]`): dừng khi khoảng rỗng (`lo > hi`). Vì `mid` đã được kiểm tra `== target`, cả hai nhánh đều **loại bỏ `mid`**: `lo = mid + 1` và `hi = mid - 1`.',
            en: 'Form 1 — Exact lookup (`while lo <= hi`, closed `[lo..hi]`): stops when empty (`lo > hi`). Since `mid` was already tested against `target`, both branches exclude `mid`: `lo = mid + 1` and `hi = mid - 1`.',
          },
          {
            vi: 'Khuôn 2 — Tìm ranh giới `lower_bound` (`while lo < hi`, nửa mở hoặc hội tụ `[lo..hi]`): giữ ứng viên hợp lệ lại bằng `hi = mid` (không trừ 1!), loại nhánh sai bằng `lo = mid + 1`. Khi kết thúc, `lo == hi` là chỉ số **đầu tiên** thỏa điều kiện!',
            en: 'Form 2 — Boundary / `lower_bound` (`while lo < hi`): keep a valid candidate via `hi = mid`, discard invalid left via `lo = mid + 1`. Terminates at `lo == hi`, the **first** index satisfying the predicate.',
          },
          {
            vi: 'Trong Python `bisect`: `bisect_left(a, x)` trả về vị trí đầu tiên `>= x` (để chèn bên trái các phần tử bằng `x`); `bisect_right(a, x)` trả về vị trí đầu tiên `> x`. Số lần xuất hiện của `x` trong mảng sort là `bisect_right(a, x) - bisect_left(a, x)`!',
            en: 'Python `bisect` module: `bisect_left(a, x)` finds the first index `>= x`; `bisect_right(a, x)` finds the first index `> x`. Count of `x` in a sorted list is simply `bisect_right(a, x) - bisect_left(a, x)`.',
          },
          {
            vi: 'Overflow-safe `mid = lo + (hi - lo) // 2`: Python hỗ trợ số nguyên lớn không tràn, nhưng viết dạng này là thói quen tốt nếu phỏng vấn chuyển sang C++/Java.',
            en: 'Overflow-safe `mid = lo + (hi - lo) // 2`: Python ints never overflow, yet writing this form shows solid engineering habit across C++/Java interviews.',
          },
        ],
        keyInsight: {
          vi: 'Với `mid = lo + (hi - lo) // 2` (làm tròn xuống), chỉ ghép `hi = mid` với `lo = mid + 1` — TUYỆT ĐỐI không ghép `lo = mid` kẻo khi `hi = lo + 1` sẽ lặp mãi mãi tại `mid == lo`.',
          en: 'With floor division `mid = lo + (hi - lo) // 2`, always pair `hi = mid` with `lo = mid + 1` — never `lo = mid`, or a 2-element interval loops forever.',
        },
        complexityTable: [
          {
            operation: 'Exact search (lo <= hi)',
            average: 'O(log n)',
            worst: 'O(log n)',
            note: { vi: 'Đoạn đóng; cả 2 nhánh loại mid (±1)', en: 'Closed interval; both branches discard mid (±1)' },
          },
          {
            operation: 'lower_bound / bisect_left',
            average: 'O(log n)',
            worst: 'O(log n)',
            note: { vi: 'Tìm phần tử đầu tiên >= target (lo < hi)', en: 'First index where a[i] >= target' },
          },
          {
            operation: 'upper_bound / bisect_right',
            average: 'O(log n)',
            worst: 'O(log n)',
            note: { vi: 'Tìm phần tử đầu tiên > target', en: 'First index where a[i] > target' },
          },
          {
            operation: 'BS on Answer (range R, check n)',
            average: 'O(n log R)',
            worst: 'O(n log R)',
            note: { vi: 'R = hi - lo là biên đáp án; check tốn O(n)', en: 'R = hi - lo answer span; O(n) feasibility check' },
          },
        ],
        codeExample: {
          title: { vi: 'Exact Lookup vs Lower Bound & Dùng bisect chuẩn Python', en: 'Exact Search vs Lower Bound & Python bisect' },
          complexity: 'Time O(log n) · Space O(1)',
          code: `from bisect import bisect_left, bisect_right

def binary_search_exact(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

def lower_bound(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)  # note hi = len(nums) if target > all elements
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo

# Count occurrences of target in sorted nums:
# freq = bisect_right(nums, target) - bisect_left(nums, target)`,
        },
      },
      {
        id: 'w3-bs-answer-rotated',
        title: {
          vi: 'Binary Search trên không gian đáp án & Mảng xoay (Rotated Array)',
          en: 'Binary Search on Answer & Rotated Arrays',
        },
        explanation: {
          vi: 'Ở mức phỏng vấn Medium, Binary Search hiếm khi bảo "tìm x trong mảng đã sort". Hai biến thể phổ biến nhất là: (A) **Binary Search on Answer** — tìm giá trị `x` nhỏ nhất/lớn nhất sao cho hàm kiểm tra đơn điệu `ok(x)` có chuỗi giá trị `[F, F, F, T, T, T]`; và (B) **Rotated Sorted Array** — mảng bị xoay quanh một trục, nhưng sau khi cắt tại `mid`, **ít nhất một trong hai nửa** chắc chắn vẫn được sắp xếp!',
          en: 'At interview level, Binary Search rarely says "find x in a sorted array." The top two upgrades are: (A) **Binary Search on Answer** — finding the first `True` in a monotonic feasibility domain `[F, F, F, T, T, T]`; and (B) **Rotated Sorted Array** — even after rotation, splitting at `mid` guarantees **at least one half** remains sorted!',
        },
        bullets: [
          {
            vi: 'Dấu hiệu BS trên đáp án: "tốc độ ăn chuối nhỏ nhất (Koko)", "sức chở tàu nhỏ nhất để giao trong D ngày", "tách mảng để tổng lớn nhất nhỏ nhất". Chỉ cần tự hỏi: *"Nếu X làm được, mọi X+1 có làm được không?"* Nếu CÓ → BS trên đáp án!',
            en: 'BS-on-Answer triggers: "minimum eating speed (Koko)", "smallest ship capacity within D days", "minimize the largest subarray sum". Ask: *"If speed X works, does X+1 also work?"* If yes, binary search the answer space!',
          },
          {
            vi: 'Trong Rotated Sorted Array (các phần tử phân biệt): kiểm tra `nums[lo] <= nums[mid]`. Nếu đúng thì nửa trái `[lo..mid]` đã sort — ta kiểm tra dễ dàng xem `target` có nằm trong `[nums[lo], nums[mid])` không. Nếu không thì nửa phải `[mid..hi]` chắc chắn đã sort!',
            en: 'Rotated Sorted Array (distinct values): check `nums[lo] <= nums[mid]`. If true, left half `[lo..mid]` is sorted — test if `target` lies inside `[nums[lo], nums[mid])`. Otherwise right half `[mid..hi]` is guaranteed sorted!',
          },
          {
            vi: 'Chú ý dấu `<=` ở `nums[lo] <= nums[mid]`: khi cửa sổ còn đúng 2 phần tử `[3, 1]`, `lo = 0, hi = 1` nên `mid = 0 == lo`. Nếu viết `<` sẽ bị rẽ nhầm sang nhánh phải!',
            en: 'Critical `<=` in `nums[lo] <= nums[mid]`: on a 2-element slice `[3, 1]`, `mid == lo`, so `<` misclassifies which half is sorted.',
          },
        ],
        keyInsight: {
          vi: 'Binary Search không cần dữ liệu đầu vào đã sắp xếp — nó chỉ cần một quy tắc chặt bỏ được chắc chắn 50% không gian tìm kiếm ở mỗi bước.',
          en: 'Binary Search does not require a sorted input array — it only requires a predicate that safely eliminates half the search space every step.',
        },
        codeExample: {
          title: { vi: 'Search in Rotated Sorted Array (xác định nửa đã sort)', en: 'Search in Rotated Sorted Array' },
          complexity: 'Time O(log n) · Space O(1)',
          code: `def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid

        # Left half [lo..mid] is sorted (<= handles lo == mid)
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        # Otherwise right half [mid..hi] is sorted
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w3-q1',
        quote: {
          vi: 'Chỉ cần một khung Binary Search duy nhất: xác định đúng khoảng tìm kiếm `[left, right]`, viết hàm `condition(mid)` đơn điệu, và trả về `left` là giá trị nhỏ nhất thỏa mãn.',
          en: 'One template covers almost every Binary Search problem: correctly define the search space `[left, right]`, write a monotonic `condition(mid)`, and return `left` as the minimal value satisfying it.',
        },
        takeaway: {
          vi: 'Chuyển đổi mọi bài "min/max khả thi" về đúng khung `while lo < hi` + hàm `ok(mid)`.',
          en: 'Translate any "minimize feasible X" prompt directly into `while lo < hi` plus `ok(mid)`.',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Python Powerful Ultimate Binary Search Template',
        url: 'https://leetcode.com/discuss/study-guide/786126/Python-Powerful-Ultimate-Binary-Search-Template.-Solved-many-problems',
        resourceId: 'binary-search-invariant',
      },
      {
        id: 'w3-q2',
        quote: {
          vi: 'Mỗi khi bài toán yêu cầu tìm phần tử gần nhất bên trái/phải lớn hơn hoặc nhỏ hơn phần tử hiện tại, hãy nghĩ ngay tới Monotonic Stack để giải quyết trong một lượt duyệt O(n).',
          en: 'Whenever a problem asks for the nearest greater or smaller element to the left or right, reach for a Monotonic Stack to resolve all queries in a single O(n) pass.',
        },
        takeaway: {
          vi: 'Gặp từ khóa "next warmer", "span", "largest rectangle" → luôn kiểm tra xem Monotonic Stack có áp dụng được không.',
          en: 'Triggers like "next warmer", "stock span", or "largest rectangle" immediately signal a Monotonic Stack.',
        },
        sourceName: 'LeetCode Study Guide',
        articleTitle: 'Comprehensive Guide & Template for Monotonic Stack',
        url: 'https://leetcode.com/discuss/study-guide/2347639/A-comprehensive-guide-and-template-for-monotonic-stack-based-problems',
        resourceId: 'monotonic-stack-guide',
      },
      {
        id: 'w3-q3',
        quote: {
          vi: 'Stack là cấu trúc hoàn hảo để mô hình hóa mọi quá trình lồng nhau, và trong Python đừng quên `bisect_left` / `bisect_right` để tránh tự viết lại các lỗi biên không đáng có.',
          en: 'Stacks naturally model nested LIFO processes, and Python’s `bisect_left` / `bisect_right` provide battle-tested binary search boundaries when standard lookup suffices.',
        },
        takeaway: {
          vi: 'Nhớ sự khác nhau giữa `bisect_left` (>=) và `bisect_right` (>) khi phỏng vấn dùng Python.',
          en: 'Know the exact contract of `bisect_left` (>=) vs `bisect_right` (>) — interviewers love clean stdlib usage.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Stack & Monotonic Stack Essentials',
        url: 'https://www.techinterviewhandbook.org/algorithms/stack/',
        resourceId: 'tih-stack',
      },
    ],
    miniQuiz: [
      {
        id: 'w3-quiz-1',
        question: {
          vi: 'Trong Monotonic Stack giải bài Daily Temperatures, tại sao đẩy `index` vào stack tốt hơn đẩy thẳng giá trị nhiệt độ `temp`?',
          en: 'In Daily Temperatures, why is pushing `index` onto the Monotonic Stack better than pushing the temperature value `temp`?',
        },
        answer: {
          vi: 'Vì khi tìm thấy ngày nóng hơn tại `i`, đề yêu cầu số ngày phải **chờ** là `i - prev_idx` chứ không phải giá trị nhiệt độ. Từ `prev_idx`, ta vẫn lấy được nhiệt độ `temps[prev_idx]` trong O(1), trong khi ngược lại từ giá trị nhiệt độ thì không thể suy ngược ra chỉ số ngày (nhất là khi nhiều ngày trùng nhiệt độ).',
          en: 'The output needs the wait distance `i - prev_idx`. Pushing the index gives you both the position AND the value (`temps[prev_idx]`) in O(1); pushing only the value loses positional information forever (especially with duplicate temperatures).',
        },
      },
      {
        id: 'w3-quiz-2',
        question: {
          vi: 'Với `lo = 0, hi = 1` và `mid = lo + (hi - lo) // 2`, chuyện gì xảy ra trong vòng `while lo < hi` nếu nhánh `else` bạn lỡ viết `lo = mid`?',
          en: 'With `lo = 0, hi = 1` and floor `mid = lo + (hi - lo) // 2`, what happens in `while lo < hi` if the `else` branch sets `lo = mid`?',
        },
        answer: {
          vi: '`mid` tính ra bằng `0`, đúng bằng `lo` hiện tại! Nếu nhánh `else` chạy `lo = mid`, thì `(lo, hi)` vẫn mãi là `(0, 1)` → **vòng lặp vô hạn (TLE)**. Với `mid` làm tròn xuống, phải luôn viết `lo = mid + 1` và `hi = mid`.',
          en: '`mid` floors down to `0`, which equals `lo`. Setting `lo = mid` leaves `(lo, hi)` stuck at `(0, 1)` forever → **infinite loop / TLE**. Floor `mid` must pair `lo = mid + 1` with `hi = mid`.',
        },
      },
      {
        id: 'w3-quiz-3',
        question: {
          vi: 'Cho mảng đã sắp xếp `a = [1, 2, 2, 2, 5]`. `bisect_left(a, 2)` và `bisect_right(a, 2)` lần lượt trả về chỉ số nào?',
          en: 'Given sorted `a = [1, 2, 2, 2, 5]`, what indices do `bisect_left(a, 2)` and `bisect_right(a, 2)` return?',
        },
        answer: {
          vi: '`bisect_left(a, 2) = 1` (vị trí đầu tiên có giá trị `>= 2`). `bisect_right(a, 2) = 4` (vị trí đầu tiên có giá trị `> 2`, trỏ vào phần tử `5`). Hiệu `4 - 1 = 3` chính là số lần xuất hiện của `2` trong mảng!',
          en: '`bisect_left(a, 2) = 1` (first index `>= 2`). `bisect_right(a, 2) = 4` (first index `> 2`, pointing at `5`). Their difference `4 - 1 = 3` is the exact count of `2`s in `a`!',
        },
      },
    ],
    resourceIds: ['binary-search-invariant', 'monotonic-stack-guide', 'tih-stack', 'py-bisect', 'vnoi-wiki'],
  },

  // =========================================================================
  // WEEK 4 — LINKED LISTS
  // =========================================================================
  {
    week: 4,
    phase: 1,
    prerequisites: [1],
    readMinutes: 16,
    shortLabel: { vi: 'Linked Lists', en: 'Linked Lists' },
    mentalModel: {
      vi: 'Linked List không có chỉ số O(1) — sức mạnh của nó nằm ở nối lại liên kết O(1) khi đã đứng tại node. Hai thói quen cứu sống 90% bài phỏng vấn: tạo `dummy = ListNode(0, head)` để triệt tiêu trường hợp đặc biệt ở đầu danh sách, và luôn lưu `nxt = curr.next` trước khi đổi hướng con trỏ.',
      en: 'Linked lists lack O(1) indexing — their power is O(1) pointer rewiring once positioned. Two habits eliminate 90% of bugs: add a `dummy` sentinel before `head`, and always save `nxt = curr.next` before overwriting `curr.next`.',
    },
    analogy: {
      vi: 'Giống đoàn tàu hỏa: muốn tháo toa `B` để nối ngược lại về `A`, bạn phải nhờ tay nắm giữ móc nối tới toa `C` (`nxt`) trước, kẻo cả phần tàu phía sau trôi mất.',
      en: 'Like train cars: before uncoupling car B to point back at A, hold onto car C (`nxt`) so the rest of the train never drifts away.',
    },
    diagramCaption: {
      vi: 'Dùng nút giả Dummy đứng trước Head và bộ 3 biến (prev, curr, nxt) để đảo chiều mũi tên an toàn tại chỗ.',
      en: 'Use a Dummy sentinel before Head and the 3-pointer tuple (prev, curr, nxt) to reverse arrows safely in place.',
    },
    whenToUse: [
      {
        signal: { vi: 'Xóa / chèn / gộp node có thể làm thay đổi `head`', en: 'Delete/insert/merge that may change `head`' },
        pattern: 'Dummy Head Sentinel',
        complexity: 'O(n) / O(1)',
        why: { vi: 'Không cần viết nhánh `if head == ...` rời rạc.', en: 'Eliminates special-case branching on the head node.' },
      },
      {
        signal: { vi: 'Tìm điểm giữa, kiểm tra chu trình hoặc node bắt đầu chu trình', en: 'Find midpoint, detect cycle, or locate cycle entry' },
        pattern: "Floyd's Fast & Slow",
        complexity: 'O(n) / O(1)',
        why: { vi: '`fast` đi 2 bước/lần, `slow` đi 1 bước/lần — luôn gặp nhau trong chu trình.', en: '2x speed meets 1x speed inside any cycle in O(n) time / O(1) space.' },
      },
      {
        signal: { vi: 'Đảo chiều toàn bộ, một đoạn `[l..r]`, hoặc theo nhóm `k` node', en: 'Reverse full list, sublist, or k-groups in place' },
        pattern: '3-Pointer Reversal',
        complexity: 'O(n) / O(1)',
        why: { vi: 'Lưu `nxt`, bẻ `curr.next = prev`, tịnh tiến cả hai.', en: 'Save `nxt`, flip `curr.next = prev`, advance both.' },
      },
      {
        signal: { vi: 'LRU Cache: `get` và `put` đều bắt buộc O(1)', en: 'LRU Cache with strict O(1) get and put' },
        pattern: 'HashMap + Doubly Linked List',
        complexity: 'O(1) / O(cap)',
        why: { vi: 'Dict tìm node O(1), DLL tháo/gắn lên đầu & đuổi đuôi O(1).', en: 'Dict finds node in O(1); DLL promotes/evicts in O(1).' },
      },
    ],
    coreTemplate: {
      title: { vi: 'Khung đảo chiều Linked List tại chỗ (4 dòng vàng)', en: 'In-Place Linked List Reversal (4 Golden Lines)' },
      code: `def reverse_list(head: ListNode | None) -> ListNode | None:
    prev, curr = None, head
    while curr:
        nxt = curr.next    # 1. save forward link
        curr.next = prev   # 2. flip pointer backward
        prev = curr        # 3. advance prev
        curr = nxt         # 4. advance curr
    return prev`,
    },
    dryRun: {
      input: '1 -> 2 -> 3 -> None',
      steps: [
        { vi: 'Ban đầu: prev=None, curr=1.', en: 'Start: prev=None, curr=1.' },
        { vi: 'Bước 1: nxt=2, bẻ 1→None, prev=1, curr=2.', en: 'Step 1: nxt=2, flip 1→None, prev=1, curr=2.' },
        { vi: 'Bước 2: nxt=3, bẻ 2→1, prev=2, curr=3.', en: 'Step 2: nxt=3, flip 2→1, prev=2, curr=3.' },
        { vi: 'Bước 3: nxt=None, bẻ 3→2, prev=3, curr=None → trả prev (3).', en: 'Step 3: nxt=None, flip 3→2, prev=3, curr=None → return 3.' },
      ],
      output: '3 -> 2 -> 1 -> None',
    },
    pitfalls: [
      { vi: 'Truy cập `fast.next.next` mà quên kiểm tra `while fast and fast.next:` → lỗi `AttributeError: NoneType`.', en: 'Reading `fast.next.next` without checking `while fast and fast.next:` → `AttributeError`.' },
      { vi: 'Quên ngắt liên kết cũ (`head.next = None` hoặc `tail.next = None`) gây ra chu trình ẩn vô hạn (infinite loop).', en: 'Leaving an old forward link behind and accidentally forming an infinite cycle.' },
      { vi: 'Trả nhầm `head` thay vì `dummy.next` sau khi chèn/xóa node đầu.', en: 'Returning stale `head` instead of `dummy.next` after mutations.' },
      { vi: 'Trong Doubly Linked List (LRU Cache), cập nhật thiếu 1 trong 4 con trỏ khi tháo/gắn node làm đứt liên kết ngược `prev`.', en: 'In a Doubly Linked List (LRU), forgetting one of the 4 pointer updates and corrupting `prev` links.' },
    ],
    deepDiveSections: [
      {
        id: 'w4-nodes-vs-arrays',
        title: {
          vi: 'Node con trỏ (Linked List) vs Mảng động (Dynamic Array)',
          en: 'Pointer Nodes vs Dynamic Arrays',
        },
        explanation: {
          vi: 'Trái ngược với mảng nằm liên tiếp trên RAM, mỗi `ListNode` được cấp phát rải rác trên **heap** và nối với nhau qua con trỏ `.next` (và `.prev` với danh sách liên kết đôi). Hiểu sự đánh đổi này giúp bạn trả lời sắc bén câu hỏi hệ thống: "Tại sao thực tế CPU thích mảng hơn dù Linked List chèn đầu O(1)?"',
          en: 'Unlike contiguous arrays, each `ListNode` is allocated independently on the **heap** and chained via `.next` (plus `.prev` in a doubly linked list). Understanding this trade-off answers classic CS questions like why CPUs often favor arrays even when Linked List head inserts are O(1).',
        },
        bullets: [
          {
            vi: '**Cache locality**: mảng đọc liền một dải RAM nạp vào L1/L2 CPU cache nên duyệt cực nhanh. Linked List bị nhảy địa chỉ ngẫu nhiên trên heap (pointer chasing) → nhiều cache miss hơn.',
            en: '**Cache locality**: arrays stream adjacent bytes into L1/L2 CPU cache lines. Linked lists jump across random heap addresses (pointer chasing), causing frequent cache misses.',
          },
          {
            vi: '**Chi phí bộ nhớ**: mỗi node phải gánh thêm con trỏ `.next` (và `.prev` với DLL), làm overhead bộ nhớ lớn hơn mảng chứa thuần dữ liệu.',
            en: '**Memory overhead**: every node carries extra pointer fields (`.next`, and `.prev` for DLL) beyond its payload.',
          },
          {
            vi: '**Khi nào Linked List thắng tuyệt đối?** Khi bạn ĐÃ giữ sẵn tham chiếu tới node (vd qua HashMap trong LRU Cache) và cần tháo/nối lại giữa danh sách trong **O(1)** thực sự mà không phải dịch chuyển phần tử hay resize mảng!',
            en: '**When Linked Lists win cleanly:** when you ALREADY hold a reference to the node (e.g., via HashMap in an LRU Cache) and need strict **O(1)** splicing/eviction without array shifting or resizing!',
          },
        ],
        keyInsight: {
          vi: 'Chèn/xóa trên Linked List chỉ là O(1) nếu bạn đã đứng tại node đó; nếu còn phải duyệt từ `head` để tìm vị trí thì tổng chi phí vẫn là O(n).',
          en: 'Linked List insertion/deletion is O(1) ONLY once you hold the node reference; finding the position from `head` still costs O(n).',
        },
        complexityTable: [
          {
            operation: 'Access index i',
            average: 'O(n)',
            worst: 'O(n)',
            note: { vi: 'Array là O(1); Linked List buộc đi từng `.next`', en: 'Array is O(1); Linked List must walk `.next`' },
          },
          {
            operation: 'Prepend (at head)',
            average: 'O(1)',
            worst: 'O(1)',
            note: { vi: 'Array `insert(0)` là O(n) vì phải dịch mảng', en: 'Array `insert(0)` is O(n) due to shifting' },
          },
          {
            operation: 'Append (with tail ptr)',
            average: 'O(1)',
            worst: 'O(1)',
            note: { vi: 'Array là O(1) khấu hao (có thể resize)', en: 'Array is amortized O(1) (occasional resize)' },
          },
          {
            operation: 'Splice / delete known node',
            average: 'O(1)*',
            worst: 'O(1)*',
            note: { vi: 'Singly cần `prev`; Doubly tự biết `node.prev`', en: 'Singly needs `prev`; Doubly uses `node.prev` directly' },
          },
          {
            operation: 'Search by value',
            average: 'O(n)',
            worst: 'O(n)',
            note: { vi: 'Không dùng được Binary Search trên Linked List', en: 'Cannot binary search without random access' },
          },
        ],
      },
      {
        id: 'w4-dummy-and-reversal',
        title: {
          vi: 'Nút giả Dummy Head & Đảo chiều 3 con trỏ',
          en: 'Dummy Head Sentinel & 3-Pointer Reversal',
        },
        explanation: {
          vi: 'Phần lớn bug Linked List khi phỏng vấn xảy ra ở node đầu tiên (`head`) hoặc danh sách rỗng (`None`). Đặt một node giả `dummy = ListNode(0, head)` ngay trước `head` biến node đầu trở thành một node bình thường có tiền bối `prev = dummy`. Cuối hàm chỉ việc `return dummy.next`.',
          en: 'Most interview Linked List bugs happen at the `head` node or empty list (`None`). Placing a sentinel `dummy = ListNode(0, head)` makes the real head look like any interior node with a predecessor `prev = dummy`. Simply `return dummy.next` at the end.',
        },
        bullets: [
          {
            vi: 'Đảo chiều **lặp (Iterative)** dùng 3 biến `(prev, curr, nxt)` theo đúng thứ tự: **1. Lưu `nxt` → 2. Bẻ `curr.next = prev` → 3. Tiến `prev` → 4. Tiến `curr`**. Chi phí: Time **O(n)**, Space **O(1)**.',
            en: '**Iterative** 3-pointer reversal strictly follows: **1. Save `nxt` → 2. Flip `curr.next = prev` → 3. Advance `prev` → 4. Advance `curr`**. Time **O(n)**, Space **O(1)**.',
          },
          {
            vi: 'Đảo chiều **đệ quy (Recursive)** trông rất ngắn nhưng lại tiêu tốn **O(n) bộ nhớ call stack** (và dễ bị `RecursionError` với danh sách > 1000 node trong Python!). Phỏng vấn luôn ưu tiên bản lặp O(1) space.',
            en: '**Recursive** reversal looks slick but consumes **O(n) call-stack space** (and risks `RecursionError` on >1000 nodes in Python!). Always prefer the O(1)-space iterative loop in interviews.',
          },
          {
            vi: 'Bẫy gộp `Merge Two Sorted Lists` / `Remove Nth Node From End`: tạo `dummy`, di chuyển `tail` hoặc cặp con trỏ cách nhau `n`, cuối cùng trả `dummy.next` — không bao giờ sợ xóa trúng `head`!',
            en: 'For `Merge Two Sorted Lists` and `Remove Nth From End`, start with `dummy` and return `dummy.next` — deleting the real `head` becomes completely effortless.',
          },
        ],
        keyInsight: {
          vi: 'Trước khi ghi đè bất kỳ con trỏ `.next` nào, hãy kiểm tra bằng mắt: "Mình đã giữ tham chiếu tới node phía sau chưa?"',
          en: 'Before overwriting any `.next` link, ask: "Do I still hold a reference to the node that used to follow it?"',
        },
        codeExample: {
          title: { vi: 'Dummy Head: Xóa node thứ N từ cuối trong 1 lượt duyệt', en: 'Dummy Head: Remove Nth Node From End in One Pass' },
          complexity: 'Time O(n) · Space O(1)',
          code: `class ListNode:
    def __init__(self, val: int = 0, next: 'ListNode | None' = None) -> None:
        self.val = val
        self.next = next

def remove_nth_from_end(head: ListNode | None, n: int) -> ListNode | None:
    dummy = ListNode(0, head)
    slow = fast = dummy

    # Advance fast n steps ahead so gap between fast & slow is n
    for _ in range(n):
        if fast.next is None:
            return head
        fast = fast.next

    # Move both until fast lands on last node; slow sits right BEFORE target
    while fast.next:
        slow = slow.next  # type: ignore[assignment]
        fast = fast.next

    slow.next = slow.next.next  # type: ignore[union-attr]
    return dummy.next`,
        },
      },
      {
        id: 'w4-floyd-proof',
        title: {
          vi: 'Rùa và Thỏ (Floyd’s Tortoise & Hare) — Chứng minh tìm cửa chu trình',
          en: "Floyd's Tortoise & Hare Proof",
        },
        explanation: {
          vi: 'Dùng `slow` đi 1 bước/lần và `fast` đi 2 bước/lần giải quyết được cả 3 bài kinh điển chỉ với **O(1) bộ nhớ phụ**: (1) tìm điểm giữa (khi `fast` tới cuối, `slow` ở giữa), (2) phát hiện có chu trình hay không (trong chu trình, `fast` tiến lại gần `slow` 1 node mỗi bước nên chắc chắn đuổi kịp, không bao giờ nhảy cóc qua!), và (3) tìm đúng **node bắt đầu chu trình**.',
          en: 'Advancing `slow` by 1 and `fast` by 2 solves three classics in **O(1) space**: (1) midpoint (when `fast` hits the end, `slow` is halfway), (2) cycle detection (inside a cycle, `fast` closes the gap by 1 node per step, so it MUST collide with `slow`), and (3) locating the exact **cycle entry node**.',
        },
        bullets: [
          {
            vi: '**Chứng minh pha 2 tìm cửa chu trình**: gọi `a` = khoảng cách từ `head` đến cửa chu trình, `b` = khoảng cách từ cửa đến điểm gặp nhau, và `C` = độ dài vòng chu trình. Khi gặp nhau, `slow` đi được `a + b`, `fast` đi được `2(a + b) = a + b + k·C`. Suy ra **`a + b = k·C`**, hay **`a ≡ -b (mod C)`**!',
            en: '**Phase-2 entry proof**: let `a` = distance from `head` to cycle entry, `b` = entry to meeting point, `C` = cycle length. At meeting, `fast` traveled `2(a + b) = a + b + k·C`, so **`a + b = k·C`**, meaning **`a ≡ -b (mod C)`**!',
          },
          {
            vi: 'Ý nghĩa cực đẹp: đặt lại một con trỏ `p1 = head`, giữ `p2` tại điểm gặp nhau, rồi cho **cả hai đi từng bước 1**. Sau đúng `a` bước, `p1` tới cửa chu trình và `p2` cũng vừa đi nốt phần còn lại của vòng tròn để chạm mặt `p1` đúng ngay tại cửa!',
            en: 'Takeaway: reset `p1 = head`, keep `p2` at the meeting point, and advance **both by 1 step at a time**. After exactly `a` steps, `p1` arrives at the cycle entry just as `p2` finishes wrapping around to meet it there!',
          },
          {
            vi: 'Nếu cần cắt đôi list ở giữa (như Palindrome Linked List hoặc Merge Sort trên Linked List), nhớ kiểm tra `while fast and fast.next:` và chọn điểm bắt đầu `fast = head` hoặc `fast = head.next` tùy muốn `slow` dừng ở giữa-trái hay giữa-phải với list chẵn.',
            en: 'For splitting even-length lists (Palindrome / Merge Sort), `fast = head` puts `slow` on the right-middle; `fast = head.next` puts `slow` on the left-middle.',
          },
        ],
        keyInsight: {
          vi: 'Không chỉ nhớ công thức reset `p1 = head`: nắm đúng 1 dòng phương trình `2(a + b) = a + b + kC ⇒ a = kC - b` giúp bạn chứng minh trôi chảy trước mọi interviewer!',
          en: 'Remember the single equation `2(a + b) = a + b + kC ⇒ a = kC - b` — interviewers love seeing the clean 10-second proof.',
        },
        codeExample: {
          title: { vi: "Linked List Cycle II — Phát hiện & tìm đúng cửa chu trình", en: 'Linked List Cycle II — Detect & Find Cycle Entry' },
          complexity: 'Time O(n) · Space O(1)',
          code: `def detect_cycle_entry(head: ListNode | None) -> ListNode | None:
    slow = fast = head
    # Phase 1: detect collision
    while fast and fast.next:
        slow = slow.next          # type: ignore[assignment]
        fast = fast.next.next
        if slow is fast:
            # Phase 2: reset one pointer to head, walk both at speed 1
            entry = head
            while entry is not slow:
                entry = entry.next  # type: ignore[assignment]
                slow = slow.next    # type: ignore[assignment]
            return entry
    return None`,
        },
      },
      {
        id: 'w4-lru-cache',
        title: {
          vi: 'Kiến trúc LRU Cache: HashMap + Doubly Linked List (O(1) tuyệt đối)',
          en: 'LRU Cache Architecture: HashMap + Doubly Linked List',
        },
        explanation: {
          vi: 'LRU Cache (Least Recently Used) là bài thiết kế kinh điển kết hợp sức mạnh của Tuần 1 và Tuần 4: cần **tìm theo key O(1)** (dùng `dict: key -> Node`) VÀ cần **đẩy node lên mới nhất / đuổi node cũ nhất O(1)** (dùng **Doubly Linked List** với hai sentinel cố định `head` và `tail`).',
          en: 'LRU Cache is the capstone synthesis of Weeks 1 & 4: it needs **O(1) lookup by key** (`dict: key -> Node`) AND **O(1) promote-to-MRU / evict-LRU** (a **Doubly Linked List** bookended by two dummy sentinels, `head` and `tail`).',
        },
        bullets: [
          {
            vi: 'Tại sao phải dùng **Doubly** Linked List chứ không phải Singly? Vì khi `get(key)` trả về thẳng con trỏ `node` từ `dict`, để tháo `node` ra khỏi giữa danh sách trong O(1), bạn BẮT BUỘC cần truy cập trực tiếp `node.prev`!',
            en: 'Why **Doubly** instead of Singly? When `dict[key]` hands you `node`, unlinking it from the middle in O(1) requires direct access to `node.prev`!',
          },
          {
            vi: 'Hai sentinel `self.head` (phía LRU cũ nhất) và `self.tail` (phía MRU mới nhất) giúp `head.next` và `tail.prev` luôn tồn tại. Hai hàm helper `_remove(node)` và `_insert_mru(node)` nhờ vậy chỉ dài 2–4 dòng, **KHÔNG CÓ một câu `if` nào**!',
            en: 'Keeping dummy `self.head` (LRU side) and `self.tail` (MRU side) guarantees neighbors always exist. Both `_remove(node)` and `_insert_mru(node)` become tiny branchless helpers with zero `None` checks.',
          },
          {
            vi: 'Trong `put(key, val)`: nếu `key` đã có thì tháo node cũ ra (hoặc cập nhật value rồi move lên MRU). Gắn node mới vào trước `tail`. Nếu `len(cache) > capacity`, đuổi `lru = self.head.next` và nhớ **xóa cả `del self.cache[lru.key]`** (đó là lý do node phải lưu cả `key`, không chỉ `val`!).',
            en: 'Inside `put(key, val)`: remove existing node if updating, insert at MRU before `tail`, and if over capacity, unlink `lru = self.head.next` AND run `del self.cache[lru.key]` — that is why every node stores BOTH `key` and `val`!',
          },
        ],
        keyInsight: {
          vi: 'Node trong DLL của LRU Cache PHẢI lưu cả `(key, val)`: thiếu `key`, lúc đuổi node cũ nhất bạn sẽ không biết cần xóa khóa nào trong HashMap!',
          en: 'Each DLL node MUST store both `key` and `val`: without `key`, evicting the LRU node leaves a dangling entry in the HashMap.',
        },
        codeExample: {
          title: { vi: 'LRU Cache đầy đủ O(1) get & put (chuẩn không cần OrderedDict)', en: 'Full O(1) LRU Cache (HashMap + Sentinel DLL)' },
          complexity: 'get/put O(1) · Space O(capacity)',
          code: `class Node:
    def __init__(self, key: int = 0, val: int = 0) -> None:
        self.key = key
        self.val = val
        self.prev: Node | None = None
        self.next: Node | None = None

class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.cache: dict[int, Node] = {}
        # head <-> LRU ... MRU <-> tail
        self.head, self.tail = Node(), Node()
        self.head.next = self.tail
        self.tail.prev = self.head

    def _remove(self, node: Node) -> None:
        p, n = node.prev, node.next
        assert p is not None and n is not None
        p.next, n.prev = n, p

    def _insert_mru(self, node: Node) -> None:
        prev = self.tail.prev
        assert prev is not None
        prev.next = node
        node.prev = prev
        node.next = self.tail
        self.tail.prev = node

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        node = self.cache[key]
        self._remove(node)
        self._insert_mru(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self._remove(self.cache[key])
        node = Node(key, value)
        self._insert_mru(node)
        self.cache[key] = node
        if len(self.cache) > self.cap:
            lru = self.head.next
            assert lru is not None and lru is not self.tail
            self._remove(lru)
            del self.cache[lru.key]`,
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w4-q1',
        quote: {
          vi: 'Một node giả (dummy node) đặt ở đầu/cuối danh sách liên kết giúp triệt tiêu hầu hết các nhánh `if` xử lý riêng trường hợp rỗng hoặc thao tác ngay tại `head`.',
          en: 'Adding a dummy sentinel node at the head and/or tail helps eliminate tricky edge cases around empty lists and operations on the head node.',
        },
        takeaway: {
          vi: 'Bất cứ bài nào có chèn, xóa, gộp hoặc đảo nhóm trên Linked List, hãy mặc định khởi tạo `dummy = ListNode(0, head)`.',
          en: 'Default to `dummy = ListNode(0, head)` whenever a problem inserts, deletes, merges, or rearranges nodes.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Linked List Two-Pointer & Dummy Node Playbook',
        url: 'https://www.techinterviewhandbook.org/algorithms/linked-list/',
        resourceId: 'linked-list-patterns',
      },
      {
        id: 'w4-q2',
        quote: {
          vi: 'Hãy kiểm tra các trường hợp biên trước khi kết thúc: danh sách rỗng (`None`), chỉ có 1 node, có 2 node, và kiểm tra chắc chắn không vô tình tạo ra chu trình ẩn.',
          en: 'Always test linked-list corner cases before wrapping up: empty list, single node, two nodes, and verifying no accidental cycle remains.',
        },
        takeaway: {
          vi: 'Dry-run trên 3 test mini `None`, `1->None`, `1->2->None` là bắt được 95% lỗi `AttributeError`.',
          en: 'Dry-running `None`, `1->None`, and `1->2->None` catches 95% of `AttributeError` bugs on the spot.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Algorithm Study Cheatsheet — Edge Cases',
        url: 'https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/',
        resourceId: 'tih-cheatsheets',
      },
      {
        id: 'w4-q3',
        quote: {
          vi: 'Với bài toán con trỏ, não bộ rất dễ mất dấu sau 3 lần gán đè. Quan sát mũi tên đổi hướng từng bước trên VisuAlgo hoặc Python Tutor giúp bạn biến thao tác con trỏ thành phản xạ tự nhiên.',
          en: 'Pointer reassignments are notoriously easy to lose track of mentally; stepping through arrows visually builds instant intuition for linked-list rewiring.',
        },
        takeaway: {
          vi: 'Vẽ các hộp `A -> B -> C` ra giấy (hoặc mở VisuAlgo) và gạch bỏ từng mũi tên mỗi khi viết một dòng `.next = ...`.',
          en: 'Draw `A -> B -> C` boxes and erase/redraw one arrow per `.next = ...` assignment during interviews.',
        },
        sourceName: 'VisuAlgo',
        articleTitle: 'Interactive Linked List & Pointer Animations',
        url: 'https://visualgo.net/en',
        resourceId: 'visualgo',
      },
    ],
    miniQuiz: [
      {
        id: 'w4-quiz-1',
        question: {
          vi: 'Trong Floyd’s Cycle Detection, liệu `fast` đi 2 bước/lần có thể "nhảy cóc" qua `slow` (đi 1 bước/lần) mà không bao giờ gặp nhau trong vòng chu trình không?',
          en: 'In Floyd’s Cycle Detection, can `fast` (speed 2) ever jump over `slow` (speed 1) inside a cycle without colliding?',
        },
        answer: {
          vi: 'KHÔNG BAO GIỜ! Vì vận tốc tương đối của `fast` so với `slow` đúng bằng `2 - 1 = 1` node mỗi lượt. Giả sử khoảng cách từ `fast` tới `slow` đang là `d` bước: lượt sau khoảng cách giảm còn `d - 1`, rồi `d - 2`, ..., về đúng `0` (gặp nhau chắc chắn sau tối đa `C` lượt kể từ khi cả hai đã vào vòng).',
          en: 'Never! Relative speed is `2 - 1 = 1` node per step. If `fast` is `d` steps behind `slow`, the gap shrinks `d → d-1 → d-2 → ... → 0`, guaranteeing an exact collision within at most one cycle length.',
        },
      },
      {
        id: 'w4-quiz-2',
        question: {
          vi: 'Tại sao trong LRU Cache ta phải dùng **Doubly** Linked List và lưu cả `key` trong từng Node (dù HashMap đã có `key` rồi)?',
          en: 'Why does an LRU Cache require a **Doubly** Linked List AND storing `key` inside each node (even though the HashMap already maps `key -> node`)?',
        },
        answer: {
          vi: 'Cần **Doubly** vì khi truy cập `node = cache[key]` ở giữa danh sách, ta cần `node.prev` để tháo `node` ra trong O(1) mà không duyệt từ đầu. Cần lưu **`key` trong Node** vì khi cache đầy và đuổi `lru = head.next`, ta chỉ cầm con trỏ node — cần biết `lru.key` để gọi `del cache[lru.key]` trong O(1)!',
          en: 'You need **Doubly** so unlinking an interior node found via `cache[key]` can read `node.prev` in O(1). You store **`key` inside the node** so when evicting `lru = head.next`, you know which entry to delete via `del cache[lru.key]` in O(1).',
        },
      },
      {
        id: 'w4-quiz-3',
        question: {
          vi: 'So sánh đảo chiều Linked List bằng vòng lặp (Iterative) và bằng đệ quy (Recursive) về độ phức tạp bộ nhớ. Phỏng vấn nên chọn cách nào?',
          en: 'Compare iterative vs recursive Linked List reversal in space complexity. Which should you present first in an interview?',
        },
        answer: {
          vi: 'Cả hai đều có Time **O(n)**, nhưng bản lặp chỉ tốn **O(1) Space** (chỉ 3 con trỏ), còn bản đệ quy tốn **O(n) Space** cho call stack (và có thể chạm giới hạn đệ quy của Python khi `n > 1000`). Trong phỏng vấn, luôn viết bản lặp trước để đạt tối ưu tuyệt đối.',
          en: 'Both run in **O(n) time**, but iterative uses **O(1) space** (3 pointers) whereas recursive uses **O(n) call-stack space** (and risks `RecursionError` in Python when `n > 1000`). Always default to iterative in interviews.',
        },
      },
    ],
    resourceIds: ['linked-list-patterns', 'python-tutor', 'visualgo', 'tih-cheatsheets'],
  },
];
