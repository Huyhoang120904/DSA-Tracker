import { defineWeek, type DsaLesson } from '@/content/schema';

export const week02 = defineWeek<DsaLesson>({
  week: 2,
  phase: 1,
  title: {
    vi: 'Mảng & Bảng băm (Arrays & Hashing)',
    en: 'Arrays & Hashing',
  },
  subtitle: {
    vi: 'Làm quen lại với Python qua dict, set, Counter và prefix sum.',
    en: 'Shake off Python rust with dicts, sets, Counters, and prefix sums.',
  },
  shortLabel: {
    vi: 'Mảng & Bảng băm',
    en: 'Arrays & Hashing',
  },
  topicKey: 'Arrays & Hashing',
  focusPatterns: [
    'Hash Map Lookup',
    'Frequency Counting',
    'Prefix / Suffix Pass',
    'Sequence Start Detection',
  ],
  prerequisites: [1],
  mindmap: { cx: 380, y: 130 },
  resourceIds: [
    'hash-table-guide',
    'tih-array',
    'py-collections',
    'py-time-complexity',
    'big-o-cheatsheet',
  ],
  capsule: {
    title: {
      vi: '4 trụ cột OOP & nguyên lý SOLID cốt lõi',
      en: 'OOP Pillars & SOLID Essentials',
    },
    category: 'OOP',
    durationMinutes: 30,
    keyPoints: [
      {
        vi: 'Giải thích Encapsulation, Abstraction, Inheritance và Polymorphism bằng ví dụ class từ dự án thực tế.',
        en: 'Explain Encapsulation, Abstraction, Inheritance, and Polymorphism using a real project class example.',
      },
      {
        vi: 'Phân biệt Composition vs Inheritance và khi nào nên ưu tiên Composition.',
        en: 'Know composition vs inheritance and when to prefer composition.',
      },
      {
        vi: 'Single Responsibility (SRP) và Dependency Inversion (DIP) là 2 nguyên lý SOLID hay bị hỏi nhất.',
        en: 'Single Responsibility (SRP) and Dependency Inversion (DIP) are the two most-asked SOLID principles.',
      },
      {
        vi: 'Đặc thù Python: dunder methods (__eq__, __hash__, __repr__), @property, lớp trừu tượng ABC.',
        en: 'Python specifics: dunder methods (__eq__, __hash__, __repr__), @property, ABC abstract base classes.',
      },
    ],
    interviewPrompt: {
      vi: 'Thiết kế hệ thống class cho nhiều phương thức thanh toán sao cho thêm phương thức mới không phải sửa code cũ?',
      en: 'How do you design a class hierarchy for different payment methods without modifying existing code?',
    },
    resourceIds: ['refactoring-guru'],
  },
  theory: {
    readMinutes: 16,
    diagramKey: 1,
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
        signal: {
          vi: 'Kiểm tra trùng lặp hoặc phần tử đã từng gặp',
          en: 'Check duplicates or seen elements',
        },
        pattern: 'Hash Set (set)',
        complexity: 'O(n) / O(n)',
        why: {
          vi: 'Thao tác `x in seen` trung bình O(1).',
          en: '`x in seen` runs in O(1) average time.',
        },
      },
      {
        signal: {
          vi: 'Tìm cặp (a, b) thỏa mãn tổng / hiệu bằng target',
          en: 'Find pair matching sum or diff target',
        },
        pattern: 'Hash Map Complement',
        complexity: 'O(n) / O(n)',
        why: {
          vi: 'Kiểm tra `target - x` trước khi lưu `x` hiện tại.',
          en: 'Check `target - x` before storing current `x`.',
        },
      },
      {
        signal: {
          vi: 'So sánh tần suất ký tự / gom nhóm anagram',
          en: 'Compare frequencies or group anagrams',
        },
        pattern: 'Counter / Tuple Key',
        complexity: 'O(n·k) / O(n·k)',
        why: {
          vi: 'Chuyển bảng đếm sang `tuple` bất biến để làm key dict, tránh sort.',
          en: 'Immutable frequency `tuple` acts as a canonical dict key without sorting.',
        },
      },
      {
        signal: {
          vi: 'Tổng / tích đoạn con không chứa phép chia hoặc có số âm',
          en: 'Subarray sum/product with negatives or no division',
        },
        pattern: 'Prefix / Suffix Pass + HashMap',
        complexity: 'O(n) / O(n)',
        why: {
          vi: 'Tích lũy trạng thái trái→phải, phải→trái hoặc đếm tiền tố cũ.',
          en: 'Accumulate directional products or count previously seen prefix sums.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung Hash Map một lượt (Two Sum / Complement)',
        en: 'Single-pass Hash Map Complement',
      },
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
        {
          vi: 'i=0, x=2 → need=7, chưa có trong seen → lưu seen={2: 0}.',
          en: 'i=0, x=2 → need=7, not in seen → store seen={2: 0}.',
        },
        {
          vi: 'i=1, x=7 → need=2, CÓ trong seen tại index 0!',
          en: 'i=1, x=7 → need=2, HIT in seen at index 0!',
        },
        {
          vi: 'Trả về ngay [0, 1] mà không cần quét tiếp 11, 15.',
          en: 'Return [0, 1] immediately without scanning 11 or 15.',
        },
      ],
      output: '[0, 1]',
    },
    pitfalls: [
      {
        vi: 'Dùng `list` thay cho `set`/`dict` khi kiểm tra `in`, vô tình biến thuật toán O(n) thành O(n²).',
        en: 'Checking `in` on a `list` instead of a `set`/`dict`, silently creating O(n²).',
      },
      {
        vi: 'Lưu `seen[x] = i` trước khi kiểm tra `need in seen`, làm ghép nhầm một phần tử với chính nó.',
        en: 'Inserting `seen[x] = i` before checking `need`, accidentally pairing an element with itself.',
      },
      {
        vi: 'Dùng `list` hoặc `dict` làm key của `dict` (lỗi `TypeError: unhashable type`); phải chuyển sang `tuple` hoặc `frozenset`.',
        en: 'Using a mutable `list` or `dict` as a dict key (`TypeError: unhashable type`); convert to `tuple` or `frozenset`.',
      },
      {
        vi: 'Gọi `nums[l:r]` bên trong vòng lặp và quên rằng slicing trong Python tạo bản sao mới tốn O(r - l) thời gian & bộ nhớ.',
        en: 'Calling `nums[l:r]` inside a loop while forgetting Python slicing allocates and copies O(r - l) elements.',
      },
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
            note: {
              vi: 'Tính trực tiếp địa chỉ ô nhớ liên tiếp',
              en: 'Direct pointer offset arithmetic',
            },
          },
          {
            operation: 'arr.append(x)',
            average: 'O(1)*',
            worst: 'O(n)',
            note: {
              vi: 'Khấu hao O(1); O(n) khi resize bộ nhớ đệm',
              en: 'Amortized O(1); O(n) only on buffer resize',
            },
          },
          {
            operation: 'arr.pop()',
            average: 'O(1)',
            worst: 'O(1)',
            note: {
              vi: 'Chỉ giảm kích thước ở cuối mảng',
              en: 'Removes trailing slot without shifting',
            },
          },
          {
            operation: 'arr.insert(0, x) / arr.pop(0)',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Dịch chuyển toàn bộ phần tử; nên dùng deque',
              en: 'Shifts all remaining elements; use deque instead',
            },
          },
          {
            operation: 'arr[a:b] (slice)',
            average: 'O(b - a)',
            worst: 'O(b - a)',
            note: {
              vi: 'Tạo list mới và copy con trỏ',
              en: 'Allocates new list and copies pointers',
            },
          },
          {
            operation: 'x in arr',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Duyệt tuyến tính từ trái sang phải',
              en: 'Linear scan from index 0',
            },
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
            note: {
              vi: 'O(n) chỉ xảy ra khi đụng độ cực đoan hoặc resize',
              en: 'O(n) only under extreme collisions or resize',
            },
          },
          {
            operation: 'key in d / x in s',
            average: 'O(1)',
            worst: 'O(n)',
            note: {
              vi: 'Nhanh hơn `x in list` rất nhiều khi n lớn',
              en: 'Dramatically faster than `x in list` at scale',
            },
          },
          {
            operation: 'del d[key] / s.remove(x)',
            average: 'O(1)',
            worst: 'O(n)',
            note: {
              vi: 'Đánh dấu slot đã xóa (dummy tombstone) trong CPython',
              en: 'Leaves a tombstone slot until next resize',
            },
          },
          {
            operation: 'list(d.keys()) / copy',
            average: 'O(n)',
            worst: 'O(n)',
            note: {
              vi: 'Phải duyệt qua toàn bộ n phần tử đang lưu',
              en: 'Must iterate all n stored entries',
            },
          },
        ],
        codeExample: {
          title: {
            vi: 'Đếm tần suất & kiểm tra khóa bất biến (hashable)',
            en: 'Manual Hash Map Counting & Hashable Keys',
          },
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
          title: {
            vi: 'Group Anagrams tối ưu O(n · k) với tuple key',
            en: 'Optimal O(n · k) Group Anagrams via Tuple Count Key',
          },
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
          title: {
            vi: 'Subarray Sum Equals K (chạy đúng cả với số âm & số 0)',
            en: 'Subarray Sum Equals K (handles negatives & zeros)',
          },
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
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w1-contains-duplicate',
      day: 0,
      title: 'Contains Duplicate',
      difficulty: 'Easy',
      pattern: 'Hash Set Membership',
      leetcodeNum: 217,
      leetcodeUrl: 'https://leetcode.com/problems/contains-duplicate/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['set'],
      hint: {
        vi: 'So sánh độ dài set(nums) với nums, hoặc trả True ngay khi gặp phần tử đã có trong set seen.',
        en: 'Compare lengths of set(nums) and nums, or exit early the moment an element is already in seen.',
      },
      pythonTemplate: `def containsDuplicate(nums: list[int]) -> bool:
    seen = set()
    for n in nums:
        if n in seen:
            return True
        seen.add(n)
    return False`,
      edgeCases: [
        {
          vi: 'Mảng rỗng hoặc 1 phần tử',
          en: 'Empty array or 1 element',
        },
        {
          vi: 'Tất cả phần tử giống hệt nhau',
          en: 'All identical elements',
        },
        {
          vi: 'Số âm và số 0',
          en: 'Negative numbers and zeros',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w1-valid-anagram',
      day: 1,
      title: 'Valid Anagram',
      difficulty: 'Easy',
      pattern: 'Frequency Counting',
      leetcodeNum: 242,
      leetcodeUrl: 'https://leetcode.com/problems/valid-anagram/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['collections.Counter', 'dict'],
      hint: {
        vi: 'Loại nhanh nếu len(s) != len(t). Đếm tần suất ký tự bằng Counter hoặc dict rồi so sánh bằng nhau.',
        en: 'Quickly reject when len(s) != len(t). Count character frequencies in a dict or Counter and verify equality.',
      },
      pythonTemplate: `from collections import Counter

def isAnagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    return Counter(s) == Counter(t)`,
      edgeCases: [
        {
          vi: 'Độ dài hai chuỗi khác nhau',
          en: 'Different lengths',
        },
        {
          vi: 'Chuỗi rỗng',
          en: 'Empty strings',
        },
        {
          vi: 'Ký tự Unicode (dict tốt hơn mảng cố định 26)',
          en: 'Unicode characters (dict beats fixed 26-array)',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w1-two-sum',
      day: 2,
      title: 'Two Sum',
      difficulty: 'Easy',
      pattern: 'Hash Map Complement Lookup',
      leetcodeNum: 1,
      leetcodeUrl: 'https://leetcode.com/problems/two-sum/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['dict', 'enumerate'],
      hint: {
        vi: 'Khi duyệt từ trái sang phải, kiểm tra (target - num) đã nằm trong dict chưa rồi mới lưu num: index.',
        en: 'As you scan left-to-right, check if (target - num) was already stored before inserting num: index.',
      },
      pythonTemplate: `def twoSum(nums: list[int], target: int) -> list[int]:
    prev_map = {}
    for i, n in enumerate(nums):
        diff = target - n
        if diff in prev_map:
            return [prev_map[diff], i]
        prev_map[n] = i
    return []`,
      edgeCases: [
        {
          vi: 'Phần tử trùng như [3, 3], target = 6',
          en: 'Duplicate values like [3, 3], target=6',
        },
        {
          vi: 'Có số âm',
          en: 'Negative numbers',
        },
        {
          vi: 'Không được dùng lại chính phần tử đó',
          en: 'Using the same element twice is forbidden',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w1-group-anagrams',
      day: 3,
      title: 'Group Anagrams',
      difficulty: 'Medium',
      pattern: 'Canonical Tuple Key',
      leetcodeNum: 49,
      leetcodeUrl: 'https://leetcode.com/problems/group-anagrams/',
      timeComplexity: 'O(n · k)',
      spaceComplexity: 'O(n · k)',
      pythonToolkit: ['collections.defaultdict', 'tuple', 'ord'],
      hint: {
        vi: 'Thay vì sort từng chuỗi O(k log k), dựng mảng đếm 26 ký tự rồi đổi sang tuple() để làm key cho dict.',
        en: 'Instead of sorting each string in O(k log k), build a 26-length frequency list and convert to tuple() as the dict key.',
      },
      pythonTemplate: `from collections import defaultdict

def groupAnagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for s in strs:
        count = [0] * 26
        for ch in s:
            count[ord(ch) - ord("a")] += 1
        groups[tuple(count)].append(s)
    return list(groups.values())`,
      edgeCases: [
        {
          vi: 'Mảng chứa chuỗi rỗng [""]',
          en: 'Array with empty strings [""]',
        },
        {
          vi: 'Chuỗi chỉ 1 ký tự',
          en: 'Single-character strings',
        },
        {
          vi: 'Không có cặp anagram nào',
          en: 'No anagrams share a group',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w1-top-k-frequent',
      day: 4,
      title: 'Top K Frequent Elements',
      difficulty: 'Medium',
      pattern: 'Bucket Sort by Frequency',
      leetcodeNum: 347,
      leetcodeUrl: 'https://leetcode.com/problems/top-k-frequent-elements/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['collections.Counter', 'list'],
      hint: {
        vi: 'Tần suất tối đa là len(nums). Tạo các bucket theo tần suất rồi duyệt ngược từ phải để gom đủ k phần tử.',
        en: 'Max possible frequency is len(nums). Create buckets indexed by frequency and walk from the right until you collect k items.',
      },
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
      edgeCases: [
        {
          vi: 'k bằng số phần tử duy nhất',
          en: 'k equals number of unique elements',
        },
        {
          vi: 'Mọi phần tử giống nhau',
          en: 'All elements identical',
        },
        {
          vi: 'Đầu vào chứa số âm',
          en: 'Negative numbers in input',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w1-product-except-self',
      day: 5,
      title: 'Product of Array Except Self',
      difficulty: 'Medium',
      pattern: 'Prefix & Suffix Pass',
      leetcodeNum: 238,
      leetcodeUrl: 'https://leetcode.com/problems/product-of-array-except-self/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['list'],
      hint: {
        vi: 'Lưu tích tiền tố vào res khi duyệt xuôi, sau đó nhân với biến tích hậu tố khi duyệt ngược (không dùng phép chia!).',
        en: 'Store prefix products in res going left-to-right, then multiply by a running postfix scalar going right-to-left (no division!).',
      },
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
      edgeCases: [
        {
          vi: 'Chứa đúng một số 0',
          en: 'Contains one zero',
        },
        {
          vi: 'Chứa từ hai số 0 trở lên',
          en: 'Contains two or more zeros',
        },
        {
          vi: 'Chứa số âm',
          en: 'Contains negative values',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w1-encode-decode-strings',
      day: 5,
      title: 'Encode and Decode Strings',
      difficulty: 'Medium',
      pattern: 'Length-Prefixed Framing',
      leetcodeNum: 271,
      leetcodeUrl: 'https://leetcode.com/problems/encode-and-decode-strings/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['str.join', 'slicing'],
      hint: {
        vi: 'Mọi ký tự phân cách đều có thể xuất hiện trong chuỗi. Đóng khung mỗi chuỗi bằng `<độ_dài>#<nội_dung>` để đọc chính xác.',
        en: 'Any delimiter alone can appear inside a string. Prefix every string with `<len>#<content>` so the decoder reads exact length.',
      },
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
      edgeCases: [
        {
          vi: 'Chuỗi chứa ký tự "#" hoặc chữ số',
          en: 'Strings containing "#" or digits',
        },
        {
          vi: 'Có chuỗi rỗng [""] trong mảng',
          en: 'Empty strings inside list [""]',
        },
        {
          vi: 'Danh sách rỗng []',
          en: 'Empty list []',
        },
      ],
    },
    {
      kind: 'dsa',
      id: 'w1-longest-consecutive',
      day: 6,
      title: 'Longest Consecutive Sequence',
      difficulty: 'Medium',
      pattern: 'Sequence Start Detection',
      leetcodeNum: 128,
      leetcodeUrl: 'https://leetcode.com/problems/longest-consecutive-sequence/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['set'],
      hint: {
        vi: 'Chỉ bắt đầu đếm tiến từ n khi (n - 1) KHÔNG có trong set — đảm bảo mỗi phần tử được thăm tối đa 2 lần.',
        en: 'Only begin counting upward from n when (n - 1) is NOT in the set — guaranteeing every element is visited at most twice.',
      },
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
      edgeCases: [
        {
          vi: 'Mảng rỗng trả 0',
          en: 'Empty array returns 0',
        },
        {
          vi: 'Có phần tử trùng trong dãy',
          en: 'Duplicate values inside sequence',
        },
        {
          vi: 'Dãy số âm liên tiếp',
          en: 'Negative consecutive numbers',
        },
      ],
    },
  ],
});
