import type { FoundationTopic } from '@/content/schema';

export const foundation08: FoundationTopic = {
  id: 'dsa-f-math-bits',
  order: 8,
  readMinutes: 25,
  badge: { vi: 'Nền tảng 08', en: 'Foundation 08' },
  shortTitle: { vi: 'Toán & Bit', en: 'Math & Bits' },
  title: {
    vi: 'Toán học, Lý thuyết số & Nền tảng thao tác Bit',
    en: 'Math, Number Theory & Bit Manipulation Foundations',
  },
  summary: {
    vi: 'Làm chủ số học modulo (bao gồm sự khác nhau `-1 % 5` giữa Python vs C++/Java), lũy thừa nhị phân `O(log b)`, nghịch đảo modulo Fermat (`M = 10^9 + 7`), chứng minh Euclid GCD, phác thảo chứng minh Sàng Eratosthenes `O(n log log n)`, Bù hai (Two’s Complement) + `& 0xFFFFFFFF`, XOR và duyệt tập con bitmask `O(3^n)`.',
    en: 'Master modular arithmetic (including `-1 % 5` differences across Python vs C++/Java), binary exponentiation, Fermat modular inverse (`M = 10^9 + 7`), Euclidean GCD proof, Sieve `O(n log log n)` sketch, Two’s Complement + `& 0xFFFFFFFF`, XOR, and `O(3^n)` bitmask subset enumeration.',
  },
  whyItMatters: {
    vi: 'Chỉ cần quên chia lấy dư hoặc không hiểu `n & (n - 1)` là dễ mất điểm ở các bài tổ hợp, Bitmask DP và Low-level systems. Đặc biệt khi chuyển qua lại giữa Python và C++/Java, bẫy modulo số âm gây sai rất kín đáo.',
    en: 'One missing mod, negative-remainder bug, or misunderstanding of `n & (n - 1)` breaks combinatorics, Bitmask DP, and systems coding questions silently.',
  },
  concepts: [
    {
      heading: {
        vi: '1. Số học Modulo & sự khác biệt `-1 % 5` (Python vs C++/Java)',
        en: '1. Modular arithmetic & negative modulo (Python vs C++/Java)',
      },
      explanation: {
        vi: 'Để tránh tràn số khi đếm hàng tỷ cách, đề bài yêu cầu trả kết quả mod `M = 10^9 + 7` (số nguyên tố lớn nhất gần `10^9`, nên `(a * b)` vừa khít `int64`). Phép `+`, `−`, `×` đều an toàn qua mod — riêng **phép chia** cần nghịch đảo modulo!',
        en: 'Combinatorics problems reduce counts modulo prime `M = 10^9 + 7` so products fit in `int64`. Addition, subtraction, and multiplication commute with `%`; **division** requires a modular inverse.',
      },
      bullets: [
        {
          vi: '**Quy tắc bảo toàn:** `(a + b) % M = ((a%M) + (b%M)) % M`, `(a * b) % M = ((a%M) * (b%M)) % M`, và hiệu luôn cộng thêm `M` ở C++/Java: `((a - b) % M + M) % M`.',
          en: '**Identities:** `+`, `−`, and `×` commute under `% M`; in C++/Java guard subtraction via `((a - b) % M + M) % M`.',
        },
        {
          vi: '**Khác biệt số âm quan trọng:** Trong **Python**, toán tử `%` luôn cùng dấu với **số chia** (`-1 % 5 == 4`, đi đôi với floor division `-1 // 5 == -1`). Trong **C++/Java/JS**, `%` là *remainder* cùng dấu với **số bị chia** (`-1 % 5 == -1`, đi đôi với truncation `-1 / 5 == 0`)!',
          en: '**Negative modulo divergence:** In **Python**, `%` follows the **divisor** sign (`-1 % 5 == 4`, matching floor division `-1 // 5 == -1`). In **C++/Java/JS**, `%` is truncated remainder matching the **dividend** (`-1 % 5 == -1`)!',
        },
        {
          vi: '**Nghịch đảo modulo (Fermat’s Little Theorem):** Khi `M` là số nguyên tố và `M ∤ a`, ta có `a^(M-1) ≡ 1 (mod M)` ⇒ `a^(-1) ≡ a^(M-2) (mod M)`. Trong Python 3.8+ gọi thẳng `pow(a, M - 2, M)` (hoặc `pow(a, -1, M)`!) chạy `O(log M)`.',
          en: '**Modular inverse (Fermat):** For prime `M` not dividing `a`, `a^(M-1) ≡ 1 (mod M)` ⇒ `a^(-1) ≡ a^(M-2) (mod M)`. Python computes it in `O(log M)` via `pow(a, -1, M)` (3.8+) or `pow(a, M - 2, M)`.',
        },
      ],
    },
    {
      heading: {
        vi: '2. Lũy thừa nhị phân `O(log b)` & Thuật toán Euclid GCD',
        en: '2. Binary Exponentiation `O(log b)` & Euclidean GCD proof',
      },
      explanation: {
        vi: 'Tách số mũ `b` theo nhị phân biến phép nhân `b` lần thành `≤ log₂ b` lần bình phương. Tương tự, Euclid thu gọn cặp `(a, b)` theo phần dư trong `O(log min(a, b))`!',
        en: 'Expanding exponent `b` in binary turns `b` multiplications into `≤ log₂ b` squarings. Euclid’s algorithm reduces `(a, b)` via remainders in `O(log min(a, b))`.',
      },
      bullets: [
        {
          vi: '**Binary Exponentiation:** `a^13 = a^(1101₂) = a^8 · a^4 · a^1`. Duyệt bit `b`: nếu `b & 1` thì `res = res * base % M`, sau đó `base = base * base % M`, `b >>= 1`.',
          en: '**Binary Exp:** `a^13 = a^(1101₂) = a^8 · a^4 · a^1`. Each bit squares `base` and multiplies into `res` when `b & 1` is set.',
        },
        {
          vi: '**Chứng minh Euclid `gcd(a, b) = gcd(b, a % b)`:** Mọi ước chung `d` của `a` và `b` đều chia hết `a - q·b = a % b`, và ngược lại mọi ước chung của `b` và `a % b` đều chia hết `q·b + (a % b) = a`. Hai tập ước trùng khít ⇒ ước lớn nhất bằng nhau! Trường hợp tệ nhất là 2 số Fibonacci liên tiếp → `O(log min(a, b))`.',
          en: '**Euclid proof:** Any common divisor `d` of `(a, b)` divides `a - q·b = a % b`, and vice versa — identical divisor sets ⇒ identical GCD! Worst case is consecutive Fibonacci numbers → `O(log min(a, b))`.',
        },
        {
          vi: '**LCM an toàn chống tràn:** Tính `a // gcd(a, b) * b` (chia **trước**, nhân **sau**!) thay vì `(a * b) // gcd(a, b)`.',
          en: '**Overflow-safe LCM:** Divide before multiplying: `(a // gcd(a, b)) * b`.',
        },
      ],
    },
    {
      heading: {
        vi: '3. Sàng Eratosthenes & phác thảo chứng minh `O(n log log n)`',
        en: '3. Sieve of Eratosthenes & `O(n log log n)` proof sketch',
      },
      explanation: {
        vi: 'Để tìm mọi số nguyên tố `≤ n`, ta lần lượt giữ số chưa bị gạch `p` và gạch tất cả bội số của `p` bắt đầu từ **`p²`** (vì mọi bội `k·p` với `k < p` đã bị ước nhỏ hơn `p` gạch xong!).',
        en: 'Starting from each unmarked prime `p ≤ √n`, cross out multiples beginning at **`p²`** (since smaller multiples `k·p` for `k < p` were already eliminated by smaller prime factors).',
      },
      bullets: [
        {
          vi: '**Số bước:** `∑(p prime ≤ n) n / p = n · ∑(p ≤ n) 1/p`.',
          en: '**Total inner marks:** `∑(p prime ≤ n) n / p = n · ∑(p ≤ n) 1/p`.',
        },
        {
          vi: '**Định lý Mertens:** Tổng nghịch đảo các số nguyên tố `∑(p ≤ n) 1/p ≈ ln(ln n) + M₁` (tăng chậm kinh khủng: ở `n = 10^9`, `ln(ln n) ≈ 3.03`!). Do đó Sàng chạy **`O(n log log n)`** — gần như tuyến tính!',
          en: '**Mertens’ second theorem:** `∑(p ≤ n) 1/p ≈ ln(ln n) + M₁` (even at `n = 10^9`, `ln(ln n) ≈ 3.03`!). Hence the Sieve runs in **`O(n log log n)`** — virtually linear!',
        },
        {
          vi: 'Chỉ cần lặp ngoài `p` tới `isqrt(n)` (`p * p <= n`); dùng `bytearray([1]) * (n + 1)` trong Python để giảm RAM 8× so với list `bool`!',
          en: 'Stop the outer loop at `isqrt(n)`; in Python use `bytearray` and slice assignment to run both faster and ~8× leaner.',
        },
      ],
    },
    {
      heading: {
        vi: '4. Bù hai (Two’s Complement), XOR & Thủ thuật Bitmask (`O(3^n)`)',
        en: '4. Two’s Complement, XOR & Bitmask Subset Tricks (`O(3^n)`)',
      },
      explanation: {
        vi: 'Số nguyên có dấu trong phần cứng lưu theo **Bù hai** (`-x = (~x + 1)` mod `2^32`). Vì `int` của Python vô hạn bit (không có dấu tràn 32-bit), khi mô phỏng số âm 32-bit (như cộng không dùng `+` hoặc đếm bit số âm) bạn phải tự mask `& 0xFFFFFFFF`!',
        en: 'Hardware represents signed integers via **Two’s Complement** (`-x = (~x + 1)` mod `2^32`). Because Python ints have infinite precision, simulating 32-bit signed behavior requires explicit `& 0xFFFFFFFF` masking.',
      },
      bullets: [
        {
          vi: '**4 đồng nhất thức XOR:** `a ^ a = 0`, `a ^ 0 = a`, giao hoán & kết hợp (tìm số lẻ lần, số thiếu). Đổi bit `i`: `x ^ (1 << i)`.',
          en: '**XOR core:** `a ^ a = 0`, `a ^ 0 = a`, commutative & associative. Toggle bit `i` with `x ^ (1 << i)`.',
        },
        {
          vi: '**Xóa / trích bit 1 thấp nhất:** `n & (n - 1)` xóa bit `1` cuối cùng (Kernighan popcount & test lũy thừa 2). `n & -n` **giữ đúng bit `1` cuối cùng** (trái tim của Fenwick Tree / BIT!).',
          en: '**Lowest set bit:** `n & (n - 1)` clears the rightmost `1` (Kernighan popcount, power-of-2 test). `n & -n` **isolates** the rightmost `1` (core of Fenwick Trees!).',
        },
        {
          vi: '**Duyệt mọi submask của mọi mask (`O(3^n)`):** `sub = mask; while sub: ...; sub = (sub - 1) & mask`. Vì mỗi phần tử trong `n` vị trí chỉ có **3 trạng thái** (`0` ngoài mask, `1` trong mask nhưng ngoài sub, `1` trong cả hai), tổng mọi lần lặp là `∑ C(n,k)·2^k = (1 + 2)^n = 3^n` (không phải `4^n`!).',
          en: '**Submask enumeration (`O(3^n)`):** Iterating `sub = (sub - 1) & mask` over all `2^n` masks gives each bit 3 choices (not in mask / in mask only / in both) → `∑ C(n,k)·2^k = 3^n` total iterations, not `4^n`!',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Luôn bọc ngoặc quanh phép bit: `if (x & 1) == 0:` — trong Python, `==`, `+`, `-` ưu tiên CAO hơn `&`, `|`, `^`!',
      en: 'Always parenthesize bitwise expressions: `(x & 1) == 0` — `+`, `-`, and `==` bind tighter than `&`, `|`, `^`.',
    },
    {
      vi: 'Dùng `pow(a, b, MOD)` và `math.gcd` / `math.isqrt` có sẵn của Python (viết bằng C, nhanh và chính xác 100%).',
      en: 'Reach for Python’s C-implemented `pow(a, b, MOD)`, `math.gcd`, and `math.isqrt` instead of re-implementing them.',
    },
    {
      vi: 'Khi mô phỏng số âm 32-bit trong Python: mask `x &= 0xFFFFFFFF`; nếu `x >= 0x80000000` thì chuyển về âm `x -= 0x100000000`.',
      en: 'To simulate signed 32-bit ints in Python: mask `& 0xFFFFFFFF`, then subtract `0x100000000` if `x >= 0x80000000`.',
    },
    {
      vi: 'Nhớ tách biệt `-1 % 5 == 4` (Python) và `-1 % 5 == -1` (C++/Java/JS) mỗi khi dịch vòng mảng `(i - 1) % n`.',
      en: 'Remember `-1 % 5 == 4` (Python) vs `-1` (C++/Java/JS) when wrapping circular indices `(i - 1) % n`.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Phép toán / Thuật toán', en: 'Operation / Algorithm' },
      { vi: 'Độ phức tạp', en: 'Complexity' },
      { vi: 'Biểu thức / Lưu ý', en: 'Formula / Key Note' },
    ],
    rows: [
      { label: 'Binary Exponentiation', metric: 'O(log b)', note: { vi: '`pow(a, b, M)` — chia đôi số mũ', en: '`pow(a, b, M)` — square-and-multiply' } },
      { label: 'Fermat Mod Inverse', metric: 'O(log M)', note: { vi: '`pow(a, M - 2, M)` (khi `M` nguyên tố)', en: '`pow(a, M - 2, M)` (prime `M` only)' } },
      { label: 'Euclidean GCD / LCM', metric: 'O(log min(a, b))', note: { vi: '`(a // gcd(a, b)) * b` tránh tràn số', en: '`(a // gcd(a, b)) * b` avoids overflow' } },
      { label: 'Sieve of Eratosthenes', metric: 'O(n log log n)', note: { vi: 'Gạch bội từ `p²`; `n = 10^7` chạy rất nhanh', en: 'Cross off from `p²` via Mertens bound' } },
      { label: 'Clear / Isolate LSB', metric: 'O(1)', note: { vi: '`n & (n - 1)` / `n & -n`', en: '`n & (n - 1)` / `n & -n`' } },
      { label: 'All Submasks over 2^n', metric: 'O(3^n)', note: { vi: '`sub = (sub - 1) & mask`', en: '`sub = (sub - 1) & mask`' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'Sieve Eratosthenes tối ưu + Binary Exp + Python 32-bit signed add', en: 'Sieve, Binary Exp & 32-bit Two’s Complement Addition' },
      complexity: 'O(n log log n) · O(log b) · O(1)',
      code: `import math

def sieve(n: int) -> list[int]:
    is_prime = bytearray([1]) * (n + 1)
    is_prime[0:2] = b'\\x00\\x00'
    for p in range(2, math.isqrt(n) + 1):
        if is_prime[p]:
            start = p * p
            is_prime[start:n + 1:p] = b'\\x00' * (((n - start) // p) + 1)
    return [i for i in range(2, n + 1) if is_prime[i]]

def mod_pow(a: int, b: int, mod: int = 10**9 + 7) -> int:
    res, base = 1, a % mod
    while b > 0:
        if b & 1:
            res = (res * base) % mod
        base = (base * base) % mod
        b >>= 1
    return res

def add_32bit(a: int, b: int) -> int:
    MASK = 0xFFFFFFFF
    while b != 0:
        carry = ((a & b) << 1) & MASK
        a = (a ^ b) & MASK
        b = carry
    return a if a < 0x80000000 else a - 0x100000000`,
    },
  ],
  pitfalls: [
    {
      vi: 'Viết `if n & 1 == 0:` trong Python — thực chất parse thành `n & (1 == 0)` tức `n & 0 == 0` (LUÔN SAI)!',
      en: 'Writing `if n & 1 == 0:` — parsed as `n & (1 == 0)` which is always `0`! Always use `(n & 1) == 0`.',
    },
    {
      vi: 'Chia trực tiếp `(a // b) % M` thay vì nhân nghịch đảo modulo `(a * pow(b, -1, M)) % M`.',
      en: 'Doing integer division `(a // b) % M` instead of modular inverse `(a * pow(b, -1, M)) % M`.',
    },
    {
      vi: 'Gặp `while n:` với số âm `-1` trong Python — `-1 >> 1 == -1` mãi mãi (vòng lặp vô hạn vô tận vì Python vô hạn bit dấu 1 ở bên trái!).',
      en: 'Shifting negative Python ints `while n: n >>= 1` — loops forever because `-1 >> 1 == -1` under infinite sign extension!',
    },
    {
      vi: 'Áp dụng Fermat inverse `a^(M-2)` khi `M` không phải số nguyên tố (phải dùng Extended Euclid nếu `gcd(a, M) == 1`).',
      en: 'Using Fermat’s inverse `a^(M-2)` for composite `M` (use Extended Euclid instead).',
    },
  ],
  quickCheck: [
    {
      id: 'mb-q1',
      question: {
        vi: 'Giá trị của `-1 % 5` trong Python vs trong C++/Java là gì?',
        en: 'What is `-1 % 5` in Python compared to C++/Java?',
      },
      answer: {
        vi: 'Python trả `4` (luôn cùng dấu số chia `5`). C++/Java trả `-1` (remainder cùng dấu số bị chia `-1`, nên cần `((x % 5) + 5) % 5`).',
        en: 'Python yields `4` (divisor sign), while C++/Java yields `-1` (dividend sign — fix with `((x % 5) + 5) % 5`).',
      },
    },
    {
      id: 'mb-q2',
      question: {
        vi: 'Vì sao duyệt toàn bộ cặp `(mask, submask)` lại tốn `O(3^n)` chứ không phải `O(4^n)`?',
        en: 'Why does iterating every `(mask, submask)` pair take `O(3^n)` instead of `O(4^n)`?',
      },
      answer: {
        vi: 'Mỗi bit `i` trong `n` bit chỉ có 3 tổ hợp hợp lệ `(mask_i, sub_i) ∈ {(0,0), (1,0), (1,1)}` — trường hợp `(0,1)` không bao giờ xảy ra → `3^n`.',
        en: 'Each bit permits only 3 valid pairs `(0,0), (1,0), (1,1)` — `(0,1)` is impossible — giving `3^n` total iterations.',
      },
    },
    {
      id: 'mb-q3',
      question: {
        vi: 'Vì sao `for p` trong Sàng Eratosthenes chỉ cần gạch bội từ `p²` trở đi?',
        en: 'Why can the Sieve start crossing off multiples of prime `p` at `p²`?',
      },
      answer: {
        vi: 'Vì mọi bội số nhỏ hơn `k · p` với `2 ≤ k < p` đều chứa ước nguyên tố nhỏ hơn `p`, nên chắc chắn đã bị gạch ở vòng lặp trước đó!',
        en: 'Every smaller multiple `k · p` (`2 ≤ k < p`) has a prime factor smaller than `p`, so it was already crossed off.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'CP-Algorithms — Binary Exponentiation',
      authorOrSource: 'cp-algorithms.com',
      kind: 'blog',
      url: 'https://cp-algorithms.com/algebra/binary-exp.html',
      sectionHint: {
        vi: 'Toàn bài: công thức bit, nhân ma trận Fibonacci `O(log n)` & mod pow',
        en: 'Full article: bit loop, modular powers, and matrix exponentiation',
      },
      whyRead: {
        vi: 'Thấy cách áp dụng cùng một ý tưởng bình phương lặp cho cả số nguyên, modulo lẫn lũy thừa ma trận.',
        en: 'See one square-and-multiply pattern generalize from integers to modular math and `O(log n)` matrix powers.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'CP-Algorithms — Euclidean Algorithm for GCD',
      authorOrSource: 'cp-algorithms.com',
      kind: 'blog',
      url: 'https://cp-algorithms.com/algebra/euclid-algorithm.html',
      sectionHint: {
        vi: 'Mục Proof of Correctness & Time Complexity (Fibonacci worst case)',
        en: 'Proof of Correctness & Lamé’s Theorem (Fibonacci worst case)',
      },
      whyRead: {
        vi: 'Nắm chặt chứng minh 3 dòng của Euclid và lý do cặp Fibonacci cho số bước tối đa `O(log min(a, b))`.',
        en: 'Extract the crisp correctness proof and why consecutive Fibonacci numbers trigger the worst-case depth.',
      },
      estimatedTime: '15 min',
      level: 'deep',
    },
    {
      title: 'CP-Algorithms — Sieve of Eratosthenes',
      authorOrSource: 'cp-algorithms.com',
      kind: 'blog',
      url: 'https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html',
      sectionHint: {
        vi: 'Mục Asymptotic analysis (`O(n log log n)`) & Segmented Sieve',
        en: 'Asymptotic `O(n log log n)` derivation & Segmented Sieve',
      },
      whyRead: {
        vi: 'Đọc rõ chứng minh Mertens cho `O(n log log n)` và cách mở rộng sàng cho đoạn lớn `[L, R]` không vừa RAM.',
        en: 'Follow the Mertens derivation and learn Segmented Sieve for huge ranges `[L, R]`.',
      },
      estimatedTime: '18 min',
      level: 'deep',
    },
    {
      title: 'CP-Algorithms — Bit Manipulation',
      authorOrSource: 'cp-algorithms.com',
      kind: 'blog',
      url: 'https://cp-algorithms.com/algebra/bit-manipulation.html',
      sectionHint: {
        vi: 'Mục Useful tricks (`n & (n - 1)`, `n & -n`) & Kernighan’s Algorithm',
        en: 'Bit tricks, Kernighan popcount, and submask enumeration',
      },
      whyRead: {
        vi: 'Tổng hợp chuẩn xác mọi mẹo mask bit thường gặp trong Bitmask DP và bài hệ thống.',
        en: 'Lock down every high-frequency bitmask idiom used in Bitmask DP and low-level questions.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: "Two's Complement Representation",
      authorOrSource: 'Wikipedia',
      kind: 'docs',
      url: 'https://en.wikipedia.org/wiki/Two%27s_complement',
      sectionHint: {
        vi: 'Mục Converting from two’s complement & Arithmetic operations (why no `-0`)',
        en: 'Signed range `[-2^31, 2^31 - 1]` and why `-(-2^31)` overflows',
      },
      whyRead: {
        vi: 'Hiểu tận gốc tại sao `abs(INT_MIN)` tràn số 32-bit và cách phần cứng cộng/trừ chung 1 mạch.',
        en: 'Understand why `INT_MIN` has no positive 32-bit counterpart and how one adder handles both signs.',
      },
      estimatedTime: '12 min',
      level: 'reference',
    },
  ],
  resourceIds: ['cp-algos', 'py-time-complexity'],
};
