import type { FoundationTopic } from '@/content/schema';

export const foundation01: FoundationTopic = {
  id: 'dsa-f-time-complexity',
  order: 1,
  readMinutes: 28,
  badge: { vi: 'Nền tảng 01', en: 'Foundation 01' },
  shortTitle: { vi: 'Big-O & Phân tích', en: 'Big-O & Asymptotics' },
  title: {
    vi: 'Độ phức tạp thời gian & Phân tích tiệm cận chuyên sâu',
    en: 'Time Complexity & Formal Asymptotic Analysis',
  },
  summary: {
    vi: 'Đi từ định nghĩa toán học Big-O/Ω/Θ/o/ω đến tổng điều hòa, vòng lặp phụ thuộc, Định lý Master (3 trường hợp + trực giác Akra–Bazzi), cây đệ quy và chứng minh Amortized bằng 3 phương pháp (Aggregate, Accounting, Potential).',
    en: 'Go from formal O/Ω/Θ/o/ω definitions to harmonic sums, dependent loops, all 3 Master Theorem cases plus Akra–Bazzi intuition, recursion-tree summations, and Aggregate/Accounting/Potential amortized proofs.',
  },
  whyItMatters: {
    vi: 'Đo thời gian bằng đồng hồ bị nhiễu bởi CPU, cache và tiến trình nền. Phân tích tiệm cận cho phép bạn dự đoán thuật toán nào sống sót khi n tăng 1.000×, chứng minh chặt chẽ amortized O(1) thay vì nói suông, và tránh bẫy đánh giá sai vòng lặp phụ thuộc trong phỏng vấn.',
    en: 'Wall-clock timing shifts with CPUs, caches, and background load. Asymptotic analysis predicts which algorithm survives a 1,000× jump in n, proves amortized O(1) rigorously instead of hand-waving, and catches nested-loop misconceptions in interviews.',
  },
  concepts: [
    {
      heading: {
        vi: '1. Định nghĩa hình thức Big-O, Ω, Θ, o và ω',
        en: '1. Formal definitions: O, Ω, Θ, o, and ω',
      },
      explanation: {
        vi: 'Gọi `T(n)` là số phép toán nguyên thủy theo kích thước đầu vào `n`. Ta so sánh `T(n)` với hàm chuẩn `g(n)` khi `n → ∞`, bỏ qua hằng số dương và các hạng bậc thấp hơn.',
        en: 'Let `T(n)` count primitive operations for input size `n`. We compare `T(n)` against a reference growth function `g(n)` as `n → ∞`, ignoring positive constant factors and lower-order terms.',
      },
      bullets: [
        {
          vi: '**Big-O (cận trên):** `T(n) = O(g(n))` iff `∃ c > 0, n₀ ≥ 1` sao cho `0 ≤ T(n) ≤ c·g(n)` với mọi `n ≥ n₀`. Chặt chẽ nhưng có thể lỏng (ví dụ `n = O(n²)` vẫn đúng toán học, dù phỏng vấn luôn yêu cầu cận chặt).',
          en: '**Big-O (upper bound):** `T(n) = O(g(n))` iff `∃ c > 0, n₀ ≥ 1` such that `0 ≤ T(n) ≤ c·g(n)` for all `n ≥ n₀`. Mathematically `n = O(n²)` holds, though interviewers expect the tightest bound.',
        },
        {
          vi: '**Big-Ω (cận dưới) & Big-Θ (cận chặt):** `T(n) = Ω(g(n))` iff `T(n) ≥ c·g(n)` từ `n₀`; `T(n) = Θ(g(n))` iff `c₁·g(n) ≤ T(n) ≤ c₂·g(n)` (cận trên và dưới trùng bậc).',
          en: '**Big-Ω (lower bound) & Big-Θ (tight bound):** `T(n) = Ω(g(n))` iff `T(n) ≥ c·g(n)` for `n ≥ n₀`; `T(n) = Θ(g(n))` iff `c₁·g(n) ≤ T(n) ≤ c₂·g(n)` (upper and lower match asymptotically).',
        },
        {
          vi: '**Little-o & little-ω (tăng nghiêm ngặt):** `T(n) = o(g(n))` iff `lim T(n)/g(n) = 0` (như `n log n = o(n²)`); `T(n) = ω(g(n))` iff `lim T(n)/g(n) = ∞` (như `n² = ω(n)`).',
          en: '**Little-o & little-ω (strict growth):** `T(n) = o(g(n))` iff `lim T(n)/g(n) = 0` (e.g., `n log n = o(n²)`); `T(n) = ω(g(n))` iff `lim T(n)/g(n) = ∞`.',
        },
        {
          vi: '**Best / Average / Worst case tách biệt với O/Ω/Θ:** Ví dụ hash table lookup là `O(1)` trung bình nhưng `O(n)` worst-case khi va chạm; QuickSort có `Θ(n²)` worst-case nhưng `Θ(n log n)` trung bình; Timsort có `Θ(n)` best-case và `Θ(n log n)` worst-case.',
          en: '**Cases ≠ bounds:** Hash lookup is `O(1)` average yet `O(n)` adversarial worst-case; QuickSort is `Θ(n²)` worst-case and `Θ(n log n)` average; Timsort is `Θ(n)` best-case and `Θ(n log n)` worst-case.',
        },
      ],
    },
    {
      heading: {
        vi: '2. Tổng cấp số cộng, cấp số nhân & tổng điều hòa trong vòng lặp phụ thuộc',
        en: '2. Arithmetic, geometric, and harmonic sums in dependent loops',
      },
      explanation: {
        vi: 'Quy tắc "đếm số vòng `for` lồng nhau" sập ngay khi biến lặp trong phụ thuộc biến lặp ngoài hoặc tăng/giảm theo bội số. Luôn chuyển vòng lặp thành ký hiệu tổng `∑` trước khi kết luận.',
        en: 'Naive "count the nested `for` loops" breaks whenever inner bounds depend on the outer variable or jump multiplicatively. Translate loops into an explicit `∑` summation before concluding.',
      },
      bullets: [
        {
          vi: '**Cấp số cộng (vòng tam giác):** `for i in range(n): for j in range(i):` → `∑(i=0..n-1) i = n(n-1)/2 = Θ(n²)`. Hệ số `1/2` biến mất trong Big-O.',
          en: '**Arithmetic sum (triangular loop):** `for i in range(n): for j in range(i):` → `∑(i=0..n-1) i = n(n-1)/2 = Θ(n²)`. The `1/2` constant vanishes.',
        },
        {
          vi: '**Tổng điều hòa (Sieve / bước nhảy `i`):** `for i in range(1, n+1): for j in range(i, n+1, i):` → `n · ∑(i=1..n) 1/i = n · H_n ≈ n(ln n + γ) = Θ(n log n)` chứ KHÔNG phải `O(n²)`!',
          en: '**Harmonic sum (multiples loop):** `for i in range(1, n+1): for j in range(i, n+1, i):` → `n · ∑(i=1..n) 1/i = n · H_n ≈ n(ln n + γ) = Θ(n log n)`, NOT `O(n²)`!',
        },
        {
          vi: '**Cấp số nhân (`∑ r^k`):** Với `r < 1` (như `n + n/2 + n/4 + ...`), tổng hội tụ `≤ n / (1 - r) = Θ(n)` (công việc bị thống trị bởi **lá gốc**). Với `r > 1` (như `1 + 2 + 4 + ... + n`), tổng `= 2n - 1 = Θ(n)` (thống trị bởi **mức cuối**).',
          en: '**Geometric sum (`∑ r^k`):** For `r < 1` (`n + n/2 + n/4 + ...`), sum converges to `≤ n / (1 - r) = Θ(n)` (root-dominated). For `r > 1` (`1 + 2 + 4 + ... + 2^h`), sum is `2^(h+1) - 1 = Θ(2^h)` (leaf-dominated).',
        },
      ],
    },
    {
      heading: {
        vi: '3. Định lý Master (3 trường hợp), Cây đệ quy & trực giác Akra–Bazzi',
        en: '3. Master Theorem (3 cases), Recursion Trees & Akra–Bazzi intuition',
      },
      explanation: {
        vi: 'Cho hệ thức chia để trị `T(n) = a·T(n/b) + f(n)` với `a ≥ 1`, `b > 1`. Cuộc đua xảy ra giữa chi phí hợp nhất tại gốc `f(n)` và số lượng lá `n^(log_b a)`.',
        en: 'For divide-and-conquer recurrences `T(n) = a·T(n/b) + f(n)` with `a ≥ 1, b > 1`, total cost is a tug-of-war between root combine work `f(n)` and leaf count `n^(log_b a)`.',
      },
      bullets: [
        {
          vi: '**Case 1 (Lá thắng):** `f(n) = O(n^(log_b a - ε))` với `ε > 0` → `T(n) = Θ(n^(log_b a))`. Ví dụ `T(n) = 4T(n/2) + n`: `n^(log_2 4) = n²` thắng `n` → `Θ(n²)`.',
          en: '**Case 1 (Leaves dominate):** `f(n) = O(n^(log_b a - ε))` (`ε > 0`) → `T(n) = Θ(n^(log_b a))`. Example: `T(n) = 4T(n/2) + n` has `n²` leaves dominating `n` → `Θ(n²)`.',
        },
        {
          vi: '**Case 2 (Cân bằng mọi tầng):** `f(n) = Θ(n^(log_b a) · log^k n)` (`k ≥ 0`) → `T(n) = Θ(n^(log_b a) · log^(k+1) n)`. Ví dụ Merge Sort `T(n) = 2T(n/2) + n`: mỗi tầng tốn đúng `n` qua `log₂ n` tầng → `Θ(n log n)`.',
          en: '**Case 2 (Balanced levels):** `f(n) = Θ(n^(log_b a) · log^k n)` (`k ≥ 0`) → `T(n) = Θ(n^(log_b a) · log^(k+1) n)`. Merge Sort `2T(n/2) + n` pays `n` at each of `log₂ n` levels → `Θ(n log n)`.',
        },
        {
          vi: '**Case 3 (Gốc thắng + điều kiện đều):** `f(n) = Ω(n^(log_b a + ε))` và `a·f(n/b) ≤ c·f(n)` (`c < 1`) → `T(n) = Θ(f(n))`. Ví dụ `T(n) = 2T(n/2) + n²` → `Θ(n²)`.',
          en: '**Case 3 (Root dominates + regularity):** `f(n) = Ω(n^(log_b a + ε))` and `a·f(n/b) ≤ c·f(n)` (`c < 1`) → `T(n) = Θ(f(n))`. Example: `2T(n/2) + n²` → `Θ(n²)`.',
        },
        {
          vi: '**Trực giác Akra–Bazzi cho chia không đều:** Master Theorem không áp dụng trực tiếp cho `T(n) = T(n/3) + T(2n/3) + n`. Ta giải số mũ `p` sao cho `(1/3)^p + (2/3)^p = 1` → nghiệm đúng `p = 1`, nên tổng mọi tầng vẫn cân bằng `n` qua `Θ(log n)` tầng → `Θ(n log n)` (cận trên lá sâu nhất `log_(3/2) n`, lá nông nhất `log_3 n`).',
          en: '**Akra–Bazzi intuition for asymmetric splits:** Master Theorem cannot handle `T(n) = T(n/3) + T(2n/3) + n`. Solve `(1/3)^p + (2/3)^p = 1` → `p = 1`, meaning work sums to `n` per level across `log_(3/2) n` levels → `Θ(n log n)`!',
        },
      ],
    },
    {
      heading: {
        vi: '4. Phân tích Amortized: 3 phương pháp chứng minh (Aggregate, Accounting, Potential)',
        en: '4. Amortized Analysis: 3 proof methods (Aggregate, Accounting, Potential)',
      },
      explanation: {
        vi: 'Khác với Average-case (dựa trên phân phối ngẫu nhiên input), Amortized đảm bảo **chi phí trung bình trên MỌI chuỗi n thao tác xấu nhất**. Điển hình là `list.append()`, Two-Stack Queue và Sliding Window.',
        en: 'Unlike average-case analysis (assuming random inputs), amortized analysis guarantees a worst-case bound averaged across **every possible sequence of n operations** — e.g., `list.append()`, two-stack queues, and sliding windows.',
      },
      bullets: [
        {
          vi: '**Aggregate (tổng gộp):** Giả sử mảng tăng gấp đôi khi đầy ở các vị trí `1, 2, 4, ..., 2^k < n`. Tổng chi phí copy là `∑ 2^j < 2n`, cộng `n` lần ghi phần tử = `< 3n` → mỗi thao tác `3n / n = O(1)` amortized. (Với CPython `list` tăng ~1.125× (`n + n//8`), tỷ số nhân `r = 9/8 > 1` vẫn cho chuỗi cấp số nhân hội tụ `∑ (8/9)^j = 9`, tức tổng copy `< 9n` → vẫn `O(1)` amortized, đổi lấy RAM thừa chỉ ~12.5%!)',
          en: '**Aggregate method:** Doubling at capacities `1, 2, 4, ..., 2^k < n` copies `< 2n` elements plus `n` writes = `< 3n` total → `3n / n = O(1)` amortized. (CPython `list` grows ~1.125× via `n + (n >> 3)`: geometric ratio `8/9` sums to `≤ 9n` copies → still `O(1)` amortized while wasting only ~12.5% slack memory!)',
        },
        {
          vi: '**Accounting (tín dụng / banker):** Mỗi `append` trả trước `$3`: `$1` cho việc ghi ngay, `$2` gửi tiết kiệm vào phần tử mới. Khi mảng đầy (một nửa mới chưa tiêu `$2`), ta có đúng `n/2 × $2 = $n` đủ trả toàn bộ việc copy sang mảng `2n` mà quỹ không bao giờ âm!',
          en: '**Accounting method:** Charge each `append` `$3`: spend `$1` to insert now and bank `$2` credit on the slot. When size hits `n`, the newest `n/2` items hold `n/2 × $2 = $n` credits — paying for the entire `2n` resize with non-negative balance!',
        },
        {
          vi: '**Potential method (`Φ`):** Đặt hàm thế năng `Φ = 2·size - capacity` (luôn `≥ 0` sau lần resize đầu). Chi phí amortized `ĉᵢ = cᵢ + Φ(Dᵢ) - Φ(Dᵢ₋₁)`. Khi không resize: `1 + 2 = 3`. Khi resize `size = cap = m`: `cᵢ = m + 1`, `ΔΦ = (2(m+1) - 2m) - (2m - m) = 2 - m`, nên `ĉᵢ = (m + 1) + (2 - m) = 3 = O(1)`!',
          en: '**Potential method (`Φ`):** Define `Φ = 2·size - capacity` (`≥ 0`). Amortized cost `ĉᵢ = cᵢ + Φ(Dᵢ) - Φ(Dᵢ₋₁)`. On normal push: `1 + 2 = 3`. On resize at `size = cap = m`: actual `cᵢ = m + 1`, `ΔΦ = 2 - m`, so `ĉᵢ = (m + 1) + (2 - m) = 3 = O(1)`!',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Luôn kiểm tra cận dưới chặt bằng `Θ` khi trả lời phỏng vấn ("chính xác là Θ(n log n)" thay vì chỉ nói "chậm hơn n²").',
      en: 'Aim for tight `Θ` bounds in interviews ("tight Θ(n log n)" rather than loose "O(n²)").',
    },
    {
      vi: 'Gặp hai biến đầu vào độc lập (`n` phần tử, `m` truy vấn hoặc `V` đỉnh, `E` cạnh) → giữ nguyên cả hai biến `O(n + m)`, `O(V + E)`.',
      en: 'Keep independent input sizes separate (`O(n + m)`, `O(V + E)`) — never collapse them blindly into `O(n)`.',
    },
    {
      vi: 'Bước nhảy lặp `j += i` (bội số) tạo tổng điều hòa `Θ(n log n)`; bước nhảy `j *= 2` tạo `Θ(log n)`; cửa sổ trượt tăng `l` đơn điệu tạo `Θ(n)`.',
      en: 'Additive step `j += i` gives harmonic `Θ(n log n)`; multiplicative `j *= 2` gives `Θ(log n)`; monotonic pointer advance gives `Θ(n)`.',
    },
    {
      vi: 'Với chia không đều kiểu `T(n/3) + T(2n/3) + n`, thử `p` trong `∑ aᵢ^p = 1` để đoán nhanh bậc Akra–Bazzi.',
      en: 'For asymmetric splits `T(n/3) + T(2n/3) + n`, solve `∑ aᵢ^p = 1` for quick Akra–Bazzi scaling intuition.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Lớp Big-O', en: 'Complexity' },
      { vi: 'n = 10^3 / n = 10^5', en: 'Ops (n = 10^3 / 10^5)' },
      { vi: 'Cơ chế & Ví dụ', en: 'Mechanism & Classic Example' },
    ],
    rows: [
      { label: 'O(1)', metric: '1 / 1', note: { vi: 'Truy cập `arr[i]`, `dict[k]` TB, `list.append()` amortized', en: 'Array index, avg dict lookup, amortized `list.append()`' } },
      { label: 'O(log n)', metric: '10 / 17', note: { vi: 'Binary search, heap push/pop, lũy thừa nhị phân', en: 'Binary search, heap ops, binary exponentiation' } },
      { label: 'O(n)', metric: '10^3 / 10^5', note: { vi: 'Một lượt duyệt, Sliding Window, `heapify` (Floyd)', en: 'Single scan, Sliding Window, Floyd `heapify`' } },
      { label: 'O(n log n)', metric: '10^4 / 1.7×10^6', note: { vi: 'Timsort/Powersort, Merge Sort, vòng lặp điều hòa `∑ n/i`', en: 'Timsort/Powersort, Merge Sort, harmonic divisor loop' } },
      { label: 'O(n√n)', metric: '3×10^4 / 3×10^7', note: { vi: 'Phân rã sqrt decomposition, kiểm tra nguyên tố mọi số', en: 'Sqrt decomposition, trial division across n numbers' } },
      { label: 'O(n²)', metric: '10^6 / 10^10', note: { vi: 'Vòng tam giác `∑ i`, DP 2D, `pop(0)` bên trong `for`', en: 'Triangular loop, 2D DP, `pop(0)` inside loop' } },
      { label: 'O(2^n)', metric: '10^301 / ∞', note: { vi: 'Tập con, Bitmask DP (`O(n·2^n)`), Fibonacci không memo', en: 'Subsets, Bitmask DP, naive recursive Fibonacci' } },
      { label: 'O(n!)', metric: '∞ / ∞', note: { vi: 'Hoán vị (`n ≤ 10`), TSP vét cạn', en: 'Permutations (`n ≤ 10`), brute-force TSP' } },
    ],
  },
  codeExamples: [
    {
      title: { vi: 'Tổng điều hòa O(n log n) & mô phỏng chi phí CPython list resize', en: 'Harmonic loop O(n log n) & CPython resize trace' },
      complexity: 'Θ(n log n) · O(1) amortized',
      code: `def count_divisors_all(n: int) -> list[int]:
    # Total iterations = n/1 + n/2 + ... + n/n = n * H_n = Theta(n log n)
    divs = [0] * (n + 1)
    for d in range(1, n + 1):
        for mult in range(d, n + 1, d):
            divs[mult] += 1
    return divs

def simulate_cpython_growth(n: int) -> int:
    # Mirrors listobject.c overallocation: new_cap = newsize + (newsize >> 3) + 6
    cap = 0
    copies = 0
    for size in range(1, n + 1):
        if size > cap:
            copies += size - 1
            cap = size + (size >> 3) + (3 if size < 9 else 6)
            cap = (cap + 3) & ~3  # round up to multiple of 4
    return copies  # stays <= ~9 * n -> O(1) amortized per append!`,
      explanation: {
        vi: 'Thử chạy `simulate_cpython_growth(100_000)`: tỷ lệ `copies / n` bị chặn trên bởi hằng số nhỏ bất kể `n` lớn đến đâu — minh chứng trực tiếp cho chứng minh Aggregate!',
        en: 'Run `simulate_cpython_growth(100_000)`: `copies / n` stays bounded by a small constant regardless of `n`, concretely illustrating the Aggregate amortized proof.',
      },
    },
    {
      title: { vi: 'Hai-Stack Queue: mỗi phần tử push/pop tối đa 2 lần → Amortized O(1)', en: 'Two-Stack Queue: Amortized O(1) via accounting' },
      complexity: 'O(1) amortized per op, O(n) worst single pop',
      code: `class AmortizedQueue:
    def __init__(self) -> None:
        self.in_s: list[int] = []
        self.out_s: list[int] = []

    def push(self, x: int) -> None:
        self.in_s.append(x)  # Bank $2 credit for future move + pop

    def pop(self) -> int:
        if not self.out_s:
            while self.in_s:
                self.out_s.append(self.in_s.pop())  # paid by banked credit
        return self.out_s.pop()`,
    },
  ],
  pitfalls: [
    {
      vi: 'Nhầm lẫn vòng lặp bội số `for j in range(i, n+1, i)` thành `O(n²)` thay vì tổng điều hòa `Θ(n log n)`.',
      en: 'Mislabeling the divisor/multiples loop `range(i, n+1, i)` as `O(n²)` instead of harmonic `Θ(n log n)`.',
    },
    {
      vi: 'Nhầm **Amortized O(1)** với **Worst-case O(1)**: một lần `append` kích hoạt resize vẫn tốn `O(n)` thật — quan trọng với hệ thống real-time/low-latency!',
      en: 'Conflating **amortized O(1)** with **worst-case O(1)**: a single resize still pauses for `O(n)` (critical in tail-latency systems!).',
    },
    {
      vi: 'Cố ép Master Theorem vào hệ thức chia không cân xứng `T(n/3) + T(2n/3) + n` hoặc `T(n) = T(n-1) + n` (dùng unrolling / Akra–Bazzi).',
      en: 'Applying Master Theorem blindly to `T(n/3) + T(2n/3) + n` or subtraction recurrences like `T(n-1) + n` (use Akra–Bazzi or unrolling).',
    },
    {
      vi: 'Bỏ quên chi phí so sánh chuỗi `O(L)` khi gọi `sorted(words)` trên `n` chuỗi dài trung bình `L` → đúng là `O(n · L log n)`.',
      en: 'Dropping string comparison length `L` in `sorted(words)` — true bound is `O(n · L log n)`, not `O(n log n)`.',
    },
  ],
  quickCheck: [
    {
      id: 'tc-q1',
      question: {
        vi: 'Giải hệ thức `T(n) = 3T(n/2) + n` bằng Định lý Master.',
        en: 'Solve `T(n) = 3T(n/2) + n` using the Master Theorem.',
      },
      answer: {
        vi: '`a=3, b=2` → `n^(log_2 3) ≈ n^1.585`. Vì `f(n) = n = O(n^(1.585 - ε))`, rơi vào **Case 1 (lá thắng)** → `T(n) = Θ(n^(log_2 3))`.',
        en: '`a=3, b=2` gives `n^(log_2 3) ≈ n^1.585`. Since `f(n) = n` is polynomially smaller, **Case 1** applies → `Θ(n^(log_2 3))`.',
      },
    },
    {
      id: 'tc-q2',
      question: {
        vi: 'Tính độ phức tạp chặt của `for i in range(1, n+1): for j in range(1, n//i + 1): work()`.',
        en: 'What is the tight complexity of `for i in range(1, n+1): for j in range(1, n//i + 1): work()`?',
      },
      answer: {
        vi: 'Tổng bước là `∑(i=1..n) ⌊n/i⌋ ≈ n · H_n = Θ(n log n)` (tổng điều hòa).',
        en: 'Total iterations equal `∑(i=1..n) ⌊n/i⌋ ≈ n · H_n = Θ(n log n)` via the harmonic series.',
      },
    },
    {
      id: 'tc-q3',
      question: {
        vi: 'Trong Potential proof của dynamic array nhân đôi, vì sao `Φ = 2·size - capacity` giữ được `Φ ≥ 0` và triệt tiêu chi phí resize?',
        en: 'In the doubling dynamic-array Potential proof, why does `Φ = 2·size - capacity` stay `≥ 0` and cancel resize cost?',
      },
      answer: {
        vi: 'Ngay sau resize, `size = capacity/2` nên `Φ = 0`. Mỗi `append` tăng `Φ` thêm `2` tích lũy đủ `m` đúng lúc `size = cap = m`, nên khi trả `m+1` thực tế, `ΔΦ = 2 - m` triệt tiêu `m`, giữ `ĉᵢ = 3`.',
        en: 'Right after doubling, `size = cap/2` so `Φ = 0`. Each push raises `Φ` by `+2`, hitting `Φ = m` when full; on resize, `ΔΦ = 2 - m` cancels the `m` copy cost leaving `ĉᵢ = 3`.',
      },
    },
  ],
  deepReadings: [
    {
      title: "Competitive Programmer's Handbook",
      authorOrSource: 'Antti Laaksonen (CSES)',
      kind: 'book',
      url: 'https://cses.fi/book/book.pdf',
      sectionHint: {
        vi: 'Chương 2 (Time Complexity): 2.1 Calculation rules & 2.2 Estimating efficiency',
        en: 'Chapter 2 (Time Complexity): 2.1 Calculation rules & 2.2 Estimating efficiency',
      },
      whyRead: {
        vi: 'Nắm quy tắc tính tổng vòng lặp lồng, đệ quy cơ bản và cách quy đổi trực tiếp từ ràng buộc n sang độ phức tạp thực chiến.',
        en: 'Extract crisp rules for summing nested loops, recurrence growth, and translating constraint bounds straight into complexity targets.',
      },
      estimatedTime: '25 min',
      level: 'core',
    },
    {
      title: 'MIT 6.006 — Introduction to Algorithms',
      authorOrSource: 'MIT OpenCourseWare',
      kind: 'course',
      url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
      sectionHint: {
        vi: 'Lecture 1–2 (Algorithms & Computation, Data Structures & Dynamic Arrays)',
        en: 'Lectures 1–2 (Algorithms & Computation, Data Structures & Dynamic Arrays)',
      },
      whyRead: {
        vi: 'Xem giảng chuẩn về mô hình Word RAM và chứng minh chặt amortized O(1) cho dynamic array resize.',
        en: 'Follow the formal Word RAM model and lecture-grade amortized O(1) proof for resizing dynamic arrays.',
      },
      estimatedTime: '50 min',
      level: 'deep',
    },
    {
      title: 'Master Theorem (Analysis of Algorithms)',
      authorOrSource: 'Wikipedia (CLRS formulation)',
      kind: 'docs',
      url: 'https://en.wikipedia.org/wiki/Master_theorem_(analysis_of_algorithms)',
      sectionHint: {
        vi: 'Mục Generic form (3 trường hợp + Inadmissible equations & Akra–Bazzi)',
        en: 'Generic form (all 3 cases, inadmissible equations & Akra–Bazzi pointer)',
      },
      whyRead: {
        vi: 'Kiểm chứng chính xác điều kiện regularity của Case 3 và xem những hệ thức nào Master Theorem KHÔNG giải được.',
        en: 'Verify the Case 3 regularity condition and study explicit counterexamples where the Master Theorem fails.',
      },
      estimatedTime: '15 min',
      level: 'deep',
    },
    {
      title: 'Amortized Analysis (Aggregate, Accounting, Potential)',
      authorOrSource: 'Wikipedia (Tarjan / CLRS)',
      kind: 'docs',
      url: 'https://en.wikipedia.org/wiki/Amortized_analysis',
      sectionHint: {
        vi: 'Mục Methods (Aggregate, Banker, Physicist) & ví dụ Dynamic Array / Binary Counter',
        en: 'Methods (Aggregate, Banker, Physicist) & Dynamic Array / Binary Counter examples',
      },
      whyRead: {
        vi: 'So sánh cách lập hàm thế năng `Φ` trên bài Binary Counter và Dynamic Array để tự tin chứng minh mọi cấu trúc amortized.',
        en: 'Compare potential-function choices across binary counters and dynamic arrays to prove amortized bounds cleanly.',
      },
      estimatedTime: '20 min',
      level: 'deep',
    },
  ],
  resourceIds: ['big-o-cheatsheet', 'py-time-complexity', 'tih-cheatsheets'],
};
