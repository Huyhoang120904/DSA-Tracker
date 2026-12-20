import { defineWeek, type DsaLesson } from '@/content/schema';

export const week14 = defineWeek<DsaLesson>({
  week: 14,
  phase: 4,
  title: {
    vi: 'Thao tác Bit, Toán học & Ma trận 2D',
    en: 'Bit Manipulation, Math & 2D Matrix Mastery',
  },
  subtitle: {
    vi: 'Mở khóa mẹo XOR, mặt nạ bit, phép dịch bit trong Python và kỹ thuật xoay/duyệt xoắn ốc/đánh dấu ma trận tại chỗ O(1) space.',
    en: 'Master XOR cancellation, bitmasks, Python 32-bit shifts, and O(1)-space matrix rotation, spiral walks, and in-place markers.',
  },
  shortLabel: {
    vi: 'Bit & Ma trận',
    en: 'Bits & Matrix',
  },
  topicKey: 'Bit & Matrix',
  focusPatterns: [
    'XOR Cancellation',
    'Bitwise Mask & Shift',
    'In-Place Matrix Transpose & Reverse',
    'Boundary-Shrinking Spiral Walk',
  ],
  prerequisites: [8],
  mindmap: { cx: 624, y: 784 },
  resourceIds: ['cp-algos', 'tih-array', 'striver-a2z', 'neetcode-roadmap'],
  capsule: {
    title: {
      vi: 'Biểu diễn nhị phân, Bù hai & Bẫy số dấu phẩy động',
      en: "Binary Representation, Two's Complement & Floating-Point Pitfalls",
    },
    category: 'OS',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Hiểu Two’s Complement (bù hai): số âm −x được biểu diễn bằng `(~x + 1)` trong 32/64-bit, giúp cộng/trừ dùng chung 1 mạch ALU.',
        en: "Two's complement encodes −x as `(~x + 1)` so hardware uses one adder circuit for signed addition and subtraction.",
      },
      {
        vi: 'Tràn số nguyên 32-bit (`2^31 - 1`) vs số nguyên độ lớn tùy ý của Python (`& 0xFFFFFFFF` khi mô phỏng 32-bit).',
        en: 'Fixed 32-bit overflow (`2^31 - 1`) versus Python arbitrary-precision ints (mask with `& 0xFFFFFFFF` for 32-bit semantics).',
      },
      {
        vi: 'Vì sao `0.1 + 0.2 != 0.3` theo IEEE 754 nhị phân — luôn dùng `math.isclose()` hoặc `Decimal`/số nguyên cents cho tiền tệ.',
        en: 'Why `0.1 + 0.2 != 0.3` under IEEE 754 binary floats — use `math.isclose()` or integer cents/Decimal for money.',
      },
    ],
    interviewPrompt: {
      vi: 'Biểu thức `n & (n - 1)` làm gì về mặt nhị phân và làm sao kiểm tra nhanh một số có phải lũy thừa của 2 không?',
      en: 'What does `n & (n - 1)` do at the bit level, and how does it verify whether a number is a power of two in O(1)?',
    },
    resourceIds: ['cp-algos', 'py-time-complexity'],
  },
  theory: {
    readMinutes: 15,
    diagramKey: 'dsa-bits-matrix',
    mentalModel: {
      vi: 'Với Bit Manipulation, chỉ cần thuộc lòng 4 đồng nhất thức: `a ^ a = 0`, `a ^ 0 = a`, `n & (n - 1)` xóa bit `1` thấp nhất, và `(n >> i) & 1` đọc bit thứ `i`. Với Matrix 2D, mọi biến đổi tại chỗ O(1) space đều quay về phép đối xứng (transpose + reverse) hoặc thu gọn 4 biên `(top, bottom, left, right)`.',
      en: 'Bit Manipulation boils down to four identities: `a ^ a = 0`, `a ^ 0 = a`, `n & (n - 1)` clears the lowest set bit, and `(n >> i) & 1` reads bit `i`. In-place 2D Matrix problems reduce to transpose+reverse symmetries or shrinking four walls `(top, bottom, left, right)`.',
    },
    analogy: {
      vi: 'XOR giống công tắc đèn: gạt cùng 1 công tắc hai lần thì đèn về trạng thái ban đầu (triệt tiêu). Xoay ma trận 90° giống gấp giấy chéo (transpose) rồi lật ngang từng dòng (reverse).',
      en: 'XOR behaves like a toggle switch: flipping the same bit twice cancels back to zero. Rotating a matrix 90° clockwise is literally flipping across the main diagonal (transpose), then mirroring each row (reverse).',
    },
    diagramCaption: {
      vi: 'Triệt tiêu cặp bit qua XOR (`4 ^ 1 ^ 2 ^ 1 ^ 2 = 4`) song song phép xoay ma trận 90° gồm Transpose (đổi hàng↔cột) rồi Reverse từng hàng.',
      en: 'Pair cancellation via XOR (`4 ^ 1 ^ 2 ^ 1 ^ 2 = 4`) alongside 90° clockwise matrix rotation (Transpose then Row Reverse).',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Tìm 1 phần tử xuất hiện lẻ lần hoặc số bị thiếu trong `0..n` với O(1) space',
          en: 'Find unique/missing element in O(1) extra space',
        },
        pattern: 'XOR Cancellation',
        complexity: 'O(n) / O(1)',
        why: {
          vi: 'XOR có tính giao hoán & kết hợp, mọi cặp trùng tự triệt tiêu về 0.',
          en: 'XOR is commutative and associative; duplicate pairs cancel straight to 0.',
        },
      },
      {
        signal: {
          vi: 'Đếm bit 1, kiểm tra lũy thừa 2, đảo ngược 32 bit',
          en: 'Popcount, power-of-two checks, or 32-bit reversal',
        },
        pattern: 'Bit Mask & Shift',
        complexity: 'O(k) / O(1)',
        why: {
          vi: 'Dùng `n &= n - 1` (Kernighan) chỉ lặp đúng số bit 1 thực tế.',
          en: 'Kernighan’s trick `n &= n - 1` loops only as many times as there are set bits.',
        },
      },
      {
        signal: {
          vi: 'Xoay ảnh vuông `n×n` 90° tại chỗ không tạo ma trận phụ',
          en: 'Rotate an `n×n` matrix 90° in place',
        },
        pattern: 'Transpose + Reverse',
        complexity: 'O(n²) / O(1)',
        why: {
          vi: 'Tách thành 2 vòng cực đơn giản, tránh bug đổi 4 góc chỉ số phức tạp.',
          en: 'Two crystal-clear loops eliminate nasty 4-way corner index arithmetic.',
        },
      },
      {
        signal: {
          vi: 'Duyệt xoắn ốc hoặc đánh dấu hàng/cột bằng 0 với O(1) space',
          en: 'Spiral traversal or zeroing rows/cols in O(1) space',
        },
        pattern: '4-Wall Boundary / Row-0 Flag',
        complexity: 'O(m·n) / O(1)',
        why: {
          vi: 'Tái sử dụng hàng 0 và cột 0 làm mảng đánh dấu thay vì cấp phát set mới.',
          en: 'Reuse row 0 and col 0 as marker flags instead of allocating extra sets.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Xoay ma trận 90° (Transpose + Reverse) & đếm bit Kernighan',
        en: 'In-Place 90° Rotation & Kernighan Popcount',
      },
      code: `def rotate(matrix: list[list[int]]) -> None:
    n = len(matrix)
    # 1. Transpose upper triangle across diagonal
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    # 2. Reverse each row for 90 deg clockwise
    for row in matrix:
        row.reverse()

def hammingWeight(n: int) -> int:
    count = 0
    while n:
        n &= n - 1  # clears lowest set bit
        count += 1
    return count`,
    },
    dryRun: {
      input: '[[1, 2], [3, 4]]',
      steps: [
        {
          vi: 'Sau Transpose (`r=0, c=1`): hoán đổi `2` và `3` → `[[1, 3], [2, 4]]`.',
          en: 'After Transpose (`r=0, c=1`): swap `2` and `3` → `[[1, 3], [2, 4]]`.',
        },
        {
          vi: 'Reverse từng hàng: `[1, 3] → [3, 1]` và `[2, 4] → [4, 2]`.',
          en: 'Reverse each row: `[1, 3] → [3, 1]` and `[2, 4] → [4, 2]`.',
        },
      ],
      output: '[[3, 1], [4, 2]]',
    },
    pitfalls: [
      {
        vi: 'Duyệt `c in range(n)` thay vì `range(r + 1, n)` khi Transpose làm mỗi cặp bị hoán đổi 2 lần → ma trận đứng yên!',
        en: 'Looping `c in range(n)` instead of `range(r + 1, n)` swaps every pair twice, leaving the matrix unchanged.',
      },
      {
        vi: 'Trong Spiral Matrix, quên kiểm tra `if top <= bottom:` / `if left <= right:` trước hai cạnh quay về → bị in lặp khi ma trận có 1 hàng/1 cột.',
        en: 'Missing `if top <= bottom:` / `if left <= right:` guards in Spiral Matrix duplicates elements on single-row/column layers.',
      },
      {
        vi: 'Trong Set Matrix Zeroes, xóa ngay lập tức khi vừa quét gặp `0` sẽ gây phản ứng dây chuyền xóa sạch cả ma trận.',
        en: 'Zeroing rows/cols immediately during the first scan cascades zeros across the entire matrix.',
      },
    ],
    deepDiveSections: [
      {
        id: 'w14-xor-identities',
        title: { vi: 'Đồng nhất thức Bit & Brian Kernighan', en: 'Bit Identities & Brian Kernighan Trick' },
        explanation: {
          vi: 'Mẹo `n & (n - 1)` hoạt động vì trừ `1` lật bit `1` cuối cùng thành `0` và toàn bộ các bit `0` phía sau nó thành `1`; phép AND xóa sạch đúng bit `1` thấp nhất đó.',
          en: '`n & (n - 1)` works because subtracting 1 flips the rightmost `1` to `0` and trailing `0`s to `1`s; AND-ing clears strictly that lowest set bit.',
        },
        bullets: [
          {
            vi: 'Đếm bit DP: `bits[i] = bits[i >> 1] + (i & 1)` tính toàn bộ `0..n` trong O(n).',
            en: 'Bit DP recurrence: `bits[i] = bits[i >> 1] + (i & 1)` fills `0..n` in O(n).',
          },
          {
            vi: 'Trong Python, `n & 1` nhanh và rõ ràng hơn `n % 2` khi thao tác trực tiếp mức bit.',
            en: 'Combining `(n >> i) & 1` with `res = (res << 1) | bit` cleanly builds reversed 32-bit values.',
          },
        ],
        keyInsight: {
          vi: 'Mọi phép XOR là phép cộng không nhớ modulo 2: thứ tự không quan trọng, cặp giống nhau biến mất.',
          en: 'XOR is carry-less addition mod 2: order never matters, identical pairs vanish.',
        },
      },
      {
        id: 'w14-matrix-sym',
        title: { vi: 'Phép đối xứng ma trận 2D', en: '2D Matrix Symmetries (Rotate & Mirror)' },
        explanation: {
          vi: 'Xoay 90° cùng chiều kim đồng hồ = Transpose + Reverse rows. Xoay 90° ngược chiều kim đồng hồ = Reverse rows + Transpose (hoặc Transpose + Reverse columns).',
          en: '90° clockwise = Transpose + Reverse rows. 90° counter-clockwise = Reverse rows + Transpose (or Transpose + Reverse columns).',
        },
        bullets: [
          {
            vi: 'Mẹo nhỏ: viết Transpose trước cho cả hai chiều, chỉ đổi thứ tự Reverse để khỏi phải nhớ công thức chỉ số 4 góc.',
            en: 'Decomposing rotation into two trivial reflections is almost impossible to mess up under interview pressure.',
          },
          {
            vi: 'Với ma trận không vuông `m × n`, không thể xoay tại chỗ (kích thước đổi thành `n × m`).',
            en: 'Non-square `m × n` matrices cannot rotate in place because dimensions flip to `n × m`.',
          },
        ],
        keyInsight: {
          vi: 'Tách biến đổi 2D thành chuỗi 2 phép đơn giản luôn ít bug hơn hoán vị vòng 4 biến.',
          en: 'Composing two simple reflections beats wrestling with 4-corner index swaps every time.',
        },
      },
      {
        id: 'w14-inplace-flags',
        title: { vi: 'Kỹ thuật đánh dấu tại chỗ O(1) space', en: 'In-Place Flagging in O(1) Space' },
        explanation: {
          vi: 'Trong Set Matrix Zeroes, ô `(0, 0)` bị dùng chung bởi cả hàng 0 và cột 0. Chỉ cần tách thêm 1 biến boolean `col0_zero` (hoặc `row0_zero`) là tránh đụng độ hoàn toàn.',
          en: 'In Set Matrix Zeroes, cell `(0, 0)` overlaps row 0 and col 0. Keeping one extra boolean flag `col0_zero` resolves the collision completely.',
        },
        bullets: [
          {
            vi: 'Lượt 1: quét từ `(0,0)` để đánh dấu cờ lên hàng 0 & cột 0.',
            en: 'Pass 1: record zero markers into row 0, col 0, and the dedicated `col0_zero` flag.',
          },
          {
            vi: 'Lượt 2: cập nhật vùng trong `[1..m-1][1..n-1]` trước, cuối cùng mới xử lý hàng 0 và cột 0!',
            en: 'Pass 2: zero the inner submatrix first, and apply row 0 / col 0 last so flags stay intact.',
          },
        ],
        keyInsight: {
          vi: 'Cập nhật vùng cờ SAU CÙNG luôn là nguyên tắc sống còn khi tái sử dụng input làm bộ nhớ phụ.',
          en: 'Always overwrite the borrowed flag row/column last when reusing input space.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'w14-q1',
        quote: {
          vi: 'Phần lớn lỗi Bit Manipulation đến từ thứ tự ưu tiên toán tử — luôn bọc dấu ngoặc quanh `(x & mask)` trước `==` hoặc `+`.',
          en: 'Most bit-manipulation bugs stem from operator precedence — always parenthesize `(x & mask)` before `==` or `+`.',
        },
        takeaway: {
          vi: 'Trong Python, `==` và `+` ưu tiên cao hơn `&`, `|`, `^`.',
          en: 'In Python, `==` and `+` bind tighter than `&`, `|`, and `^`.',
        },
        sourceName: 'CP-Algorithms',
        articleTitle: 'Bit Manipulation & Algebraic Tricks',
        url: 'https://cp-algorithms.com/',
        resourceId: 'cp-algos',
      },
      {
        id: 'w14-q2',
        quote: {
          vi: 'Khi duyệt ma trận theo biên, hãy vẽ 4 bức tường `top/bottom/left/right` và thu hẹp đúng tường vừa quét xong.',
          en: 'For boundary traversals, maintain four explicit walls (`top`, `bottom`, `left`, `right`) and shrink each wall immediately after sweeping it.',
        },
        takeaway: {
          vi: 'Giữ kiểm tra biên trước 2 cạnh quay về để xử lý hoàn hảo lưới lẻ (1×N, M×1).',
          en: 'Re-check wall bounds before the bottom and left sweeps to handle 1×N and M×1 grids cleanly.',
        },
        sourceName: 'Tech Interview Handbook',
        articleTitle: 'Array & Matrix Playbook',
        url: 'https://www.techinterviewhandbook.org/algorithms/array/',
        resourceId: 'tih-array',
      },
    ],
    miniQuiz: [
      {
        id: 'w14-m1',
        question: {
          vi: 'Biểu thức `5 ^ 9 ^ 5` cho kết quả bao nhiêu và vì sao?',
          en: 'What does `5 ^ 9 ^ 5` evaluate to, and why?',
        },
        answer: {
          vi: '`9`, vì XOR giao hoán và `5 ^ 5 = 0`, `0 ^ 9 = 9`.',
          en: '`9`, because XOR is commutative: `5 ^ 5 = 0` and `0 ^ 9 = 9`.',
        },
      },
      {
        id: 'w14-m2',
        question: {
          vi: 'Trong Set Matrix Zeroes tại chỗ, vì sao phải tách thêm 1 biến boolean cho hàng 0 hoặc cột 0?',
          en: 'In in-place Set Matrix Zeroes, why do you need one extra boolean for row 0 or col 0?',
        },
        answer: {
          vi: 'Vì ô góc `matrix[0][0]` dùng chung cho cả cờ của hàng 0 lẫn cờ của cột 0 — không tách sẽ xóa nhầm cả hai!',
          en: 'Cell `matrix[0][0]` overlaps both the row-0 flag and col-0 flag, so separating one prevents false zeroing.',
        },
      },
      {
        id: 'w14-m3',
        question: {
          vi: 'Xoay ma trận 90° ngược chiều kim đồng hồ thực hiện bằng 2 phép đơn giản nào?',
          en: 'Which two simple reflections perform a 90° counter-clockwise matrix rotation?',
        },
        answer: {
          vi: 'Reverse từng hàng rồi Transpose (hoặc Transpose rồi Reverse từng cột).',
          en: 'Reverse each row then Transpose (or Transpose then reverse each column).',
        },
      },
    ],
  },
  lessons: [
    {
      kind: 'dsa',
      id: 'w14-single-number',
      day: 0,
      title: 'Single Number',
      difficulty: 'Easy',
      pattern: 'XOR Cancellation',
      leetcodeNum: 136,
      leetcodeUrl: 'https://leetcode.com/problems/single-number/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['^'],
      hint: {
        vi: 'XOR toàn bộ phần tử vào một biến `ans = 0`; mọi cặp xuất hiện 2 lần tự triệt tiêu về 0.',
        en: 'XOR every number into `ans = 0`; every paired value cancels out to zero leaving the unique item.',
      },
      pythonTemplate: `def singleNumber(nums: list[int]) -> int:
    ans = 0
    for n in nums:
        ans ^= n
    return ans`,
      edgeCases: [
        { vi: 'Mảng chỉ có 1 phần tử', en: 'Single-element array' },
        { vi: 'Chứa cả số âm và số 0', en: 'Includes negative numbers and zero' },
        { vi: 'Phần tử lẻ nằm cuối mảng', en: 'Unique element at the very end' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w14-number-of-1-bits',
      day: 1,
      title: 'Number of 1 Bits',
      difficulty: 'Easy',
      pattern: 'Bitwise Mask & Shift',
      leetcodeNum: 191,
      leetcodeUrl: 'https://leetcode.com/problems/number-of-1-bits/',
      timeComplexity: 'O(k)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['&'],
      hint: {
        vi: 'Lặp `n &= n - 1` (Kernighan) để xóa dần từng bit 1 thấp nhất cho đến khi `n == 0`.',
        en: 'Repeatedly clear the lowest set bit with `n &= n - 1` until `n == 0`.',
      },
      pythonTemplate: `def hammingWeight(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
      edgeCases: [
        { vi: '`n = 0` → 0 bit 1', en: '`n = 0` returns 0' },
        { vi: 'Lũy thừa của 2 (`n = 8`) → 1', en: 'Power of two (`n = 8`) returns 1' },
        { vi: 'Tất cả 31 bit đều là 1', en: 'All 31 bits set (`2^31 - 1`)' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w14-counting-bits',
      day: 2,
      title: 'Counting Bits',
      difficulty: 'Easy',
      pattern: 'Bit DP',
      leetcodeNum: 338,
      leetcodeUrl: 'https://leetcode.com/problems/counting-bits/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      pythonToolkit: ['>>', '&'],
      hint: {
        vi: 'Số bit 1 của `i` bằng số bit 1 của `i >> 1` (bỏ bit cuối) cộng thêm `(i & 1)`.',
        en: 'The set-bit count of `i` equals `ans[i >> 1]` plus the lowest bit `(i & 1)`.',
      },
      pythonTemplate: `def countBits(n: int) -> list[int]:
    ans = [0] * (n + 1)
    for i in range(1, n + 1):
        ans[i] = ans[i >> 1] + (i & 1)
    return ans`,
      edgeCases: [
        { vi: '`n = 0` → trả `[0]`', en: '`n = 0` returns `[0]`' },
        { vi: '`n = 1` → `[0, 1]`', en: '`n = 1` returns `[0, 1]`' },
        { vi: 'Chú ý ưu tiên ngoặc quanh `(i & 1)`', en: 'Parenthesize `(i & 1)` because `+` binds tighter than `&`' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w14-reverse-bits',
      day: 3,
      title: 'Reverse Bits',
      difficulty: 'Easy',
      pattern: 'Bitwise Mask & Shift',
      leetcodeNum: 190,
      leetcodeUrl: 'https://leetcode.com/problems/reverse-bits/',
      timeComplexity: 'O(1)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['<<', '>>', '|', '&'],
      hint: {
        vi: 'Lặp đúng 32 lần: đẩy `res` sang trái 1 bit, OR với bit cuối của `n`, rồi dịch `n` sang phải.',
        en: 'Loop exactly 32 times: shift `res` left, OR in `n & 1`, and shift `n` right.',
      },
      pythonTemplate: `def reverseBits(n: int) -> int:
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res`,
      edgeCases: [
        { vi: '`n = 0` → `0`', en: '`n = 0` returns `0`' },
        { vi: '`n = 1` → `2^31` (phải lặp đủ 32 lần)', en: '`n = 1` becomes `2^31` (must run all 32 iterations)' },
        { vi: 'Tất cả 32 bit đều là 1', en: 'All 32 bits set returns unchanged' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w14-missing-number',
      day: 4,
      title: 'Missing Number',
      difficulty: 'Easy',
      pattern: 'XOR Cancellation',
      leetcodeNum: 268,
      leetcodeUrl: 'https://leetcode.com/problems/missing-number/',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['^'],
      hint: {
        vi: 'Khởi tạo `ans = len(nums)`, rồi XOR với cả chỉ số `i` lẫn giá trị `nums[i]` để số duy nhất thiếu sót lại.',
        en: 'Start with `ans = len(nums)` and XOR both `i` and `nums[i]` for every index.',
      },
      pythonTemplate: `def missingNumber(nums: list[int]) -> int:
    ans = len(nums)
    for i, val in enumerate(nums):
        ans ^= i ^ val
    return ans`,
      edgeCases: [
        { vi: 'Thiếu số `0`', en: 'Missing `0`' },
        { vi: 'Thiếu số lớn nhất `n`', en: 'Missing `n`' },
        { vi: 'Mảng 1 phần tử `[0]` → thiếu `1`', en: 'Single element `[0]` returns `1`' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w14-rotate-image',
      day: 5,
      title: 'Rotate Image',
      difficulty: 'Medium',
      pattern: 'In-Place Matrix Transpose & Reverse',
      leetcodeNum: 48,
      leetcodeUrl: 'https://leetcode.com/problems/rotate-image/',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['list.reverse'],
      hint: {
        vi: 'Tách xoay 90° thành 2 bước sạch: (1) Transpose tam giác trên (`c` từ `r + 1`), (2) `row.reverse()` từng hàng.',
        en: 'Split 90° clockwise rotation into two clean steps: (1) transpose upper triangle (`c` from `r + 1`), (2) reverse every row.',
      },
      pythonTemplate: `def rotate(matrix: list[list[int]]) -> None:
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()`,
      edgeCases: [
        { vi: 'Ma trận 1×1 không đổi', en: '1×1 matrix stays unchanged' },
        { vi: 'Ma trận kích thước chẵn 2×2, 4×4', en: 'Even dimensions (2×2, 4×4)' },
        { vi: 'Ma trận kích thước lẻ 3×3 (phần tử tâm giữ nguyên)', en: 'Odd dimensions (3×3 center stays put)' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w14-spiral-matrix',
      day: 5,
      title: 'Spiral Matrix',
      difficulty: 'Medium',
      pattern: 'Boundary-Shrinking Spiral Walk',
      leetcodeNum: 54,
      leetcodeUrl: 'https://leetcode.com/problems/spiral-matrix/',
      timeComplexity: 'O(m·n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['range'],
      hint: {
        vi: 'Duy trì 4 biên `top, bottom, left, right`; kiểm tra lại `top <= bottom` và `left <= right` trước khi quét 2 cạnh ngược về.',
        en: 'Keep four walls `top, bottom, left, right` and re-check `top <= bottom` and `left <= right` before the bottom and left passes.',
      },
      pythonTemplate: `def spiralOrder(matrix: list[list[int]]) -> list[int]:
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    res: list[int] = []
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            res.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            res.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                res.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                res.append(matrix[r][left])
            left += 1
    return res`,
      edgeCases: [
        { vi: 'Ma trận chỉ 1 hàng `[1,2,3]`', en: 'Single-row matrix' },
        { vi: 'Ma trận chỉ 1 cột `[[1],[2],[3]]`', en: 'Single-column matrix' },
        { vi: 'Ma trận chữ nhật không vuông (3×4)', en: 'Non-square rectangular grid (3×4)' },
      ],
    },
    {
      kind: 'dsa',
      id: 'w14-set-matrix-zeroes',
      day: 6,
      title: 'Set Matrix Zeroes',
      difficulty: 'Medium',
      pattern: 'In-Place Matrix Flagging',
      leetcodeNum: 73,
      leetcodeUrl: 'https://leetcode.com/problems/set-matrix-zeroes/',
      timeComplexity: 'O(m·n)',
      spaceComplexity: 'O(1)',
      pythonToolkit: ['bool'],
      hint: {
        vi: 'Dùng hàng 0 & cột 0 làm mảng cờ và tách thêm biến `col0` cho cột 0; luôn ghi đè vùng trong trước, hàng/cột 0 sau.',
        en: 'Use row 0 and col 0 as markers plus one `col0` boolean for column 0; update the inner cells first, borders last.',
      },
      pythonTemplate: `def setZeroes(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    col0 = any(matrix[r][0] == 0 for r in range(m))
    row0 = any(matrix[0][c] == 0 for c in range(n))
    for r in range(1, m):
        for c in range(1, n):
            if matrix[r][c] == 0:
                matrix[r][0] = matrix[0][c] = 0
    for r in range(1, m):
        for c in range(1, n):
            if matrix[r][0] == 0 or matrix[0][c] == 0:
                matrix[r][c] = 0
    if row0:
        for c in range(n):
            matrix[0][c] = 0
    if col0:
        for r in range(m):
            matrix[r][0] = 0`,
      edgeCases: [
        { vi: 'Số 0 nằm đúng tại góc `matrix[0][0]`', en: 'Zero at corner `matrix[0][0]`' },
        { vi: 'Chỉ có 1 hàng hoặc 1 cột chứa số 0', en: 'Single row/col containing a zero' },
        { vi: 'Không có số 0 nào → giữ nguyên ma trận', en: 'No zeros present leaves matrix intact' },
      ],
    },
  ],
});
