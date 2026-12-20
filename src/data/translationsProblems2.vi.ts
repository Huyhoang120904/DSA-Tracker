import { ProblemTranslation } from './translationsProblems1.vi';

export const PROBLEMS_VI_2: Record<string, ProblemTranslation> = {
  'w7-kth-largest-stream': {
    hint: 'Chỉ giữ ĐÚNG k phần tử lớn nhất trong min-heap. Đỉnh `min_heap[0]` luôn là phần tử lớn thứ k.',
    edgeCases: ['Mảng nums ban đầu ít hơn k phần tử', 'Số âm trong luồng dữ liệu', 'k == 1'],
  },
  'w7-last-stone-weight': {
    hint: 'Đảo dấu tất cả viên đá để heapq hoạt động như max-heap. Đập 2 viên nặng nhất đến khi còn 0 hoặc 1 viên.',
    edgeCases: ['Tất cả đá triệt tiêu nhau -> 0', 'Chỉ có 1 viên đá', 'Hai viên bằng nhau không push gì lại'],
  },
  'w7-k-closest-points': {
    hint: 'Bỏ qua căn bậc hai! So sánh bình phương khoảng cách `x*x + y*y`. Heapify `(dist, x, y)` O(n) rồi pop k lần.',
    edgeCases: ['Nhiều điểm có cùng khoảng cách', 'Có gốc tọa độ [0, 0]', 'k == len(points)'],
  },
  'w7-kth-largest-array': {
    hint: 'Dùng min-heap kích thước k (tối ưu hơn sort toàn bộ khi k << n). Nhắc thêm Quickselect O(n) trung bình làm follow-up.',
    edgeCases: ['Giá trị trùng vẫn tính riêng cho k', 'k == 1 hoặc k == len(nums)', 'Toàn số âm'],
  },
  'w7-insert-interval': {
    hint: 'Chia 3 nhánh sạch sẽ cho từng interval: đứng hẳn trước newInterval, đứng hẳn sau (return ngay!), hoặc giao nhau (gộp min/max).',
    edgeCases: ['Danh sách intervals rỗng', 'Chạm biên [1,3] & [3,5]', 'newInterval nằm tận cuối danh sách'],
  },
  'w7-merge-intervals': {
    hint: 'Sort theo start. Nếu `start <= output[-1][1]`, nới rộng `output[-1][1] = max(output[-1][1], end)`.',
    edgeCases: ['Một khoảng bọc trọn khoảng khác [1,10] & [2,3]', 'Input chưa sắp xếp', 'Chạm biên phải gộp'],
  },
  'w7-non-overlapping-intervals': {
    hint: 'Sort theo start. Khi giao nhau, tăng biến đếm xóa và GIỮ lại khoảng có end nhỏ hơn để chừa chỗ cho khoảng sau.',
    edgeCases: ['Chạm biên [1,2] & [2,3] KHÔNG tính là chồng lấn', 'Mọi khoảng giống hệt nhau', 'Chỉ 1 khoảng -> 0'],
  },
  'w7-meeting-rooms-ii': {
    hint: 'Sort mảng starts và ends tách rời. Duyệt theo thời gian: start < end thì cần thêm phòng; ngược lại một cuộc họp đã trả phòng.',
    edgeCases: ['Cuộc họp kết thúc lúc 10 và họp tiếp lúc 10 dùng chung 1 phòng', 'Danh sách rỗng -> 0', 'Tất cả cuộc họp chồng nhau'],
  },
  'w8-subsets': {
    hint: 'Tại index i rẽ 2 nhánh: append nums[i] rồi đệ quy, sau đó pop rồi đệ quy. Luôn lưu bản sao `path.copy()` tại lá.',
    edgeCases: ['Quên .copy() khiến res toàn mảng rỗng', '1 phần tử -> [[], [x]]', 'Kết quả luôn gồm tập rỗng []'],
  },
  'w8-combination-sum': {
    hint: 'Để tránh trùng hoán vị như [2,3] và [3,2], rẽ 2 nhánh: dùng lại chính index `i`, HOẶC bỏ qua vĩnh viễn sang `i + 1`.',
    edgeCases: ['Không có tổ hợp nào cộng bằng target', 'Được dùng lặp lại cùng một số', 'Dừng ngay khi total > target'],
  },
  'w8-permutations': {
    hint: 'Giữ set `used` (hoặc mảng bool). Chọn số chưa dùng, đệ quy, rồi hoàn tác cả `path.pop()` và `used.remove()`.',
    edgeCases: ['1 phần tử [[x]]', 'Có số âm', 'Nhớ copy path khi đủ độ dài'],
  },
  'w8-word-search': {
    hint: 'Đánh dấu `(r, c)` vào visited khi đi vào và gỡ ra khi quay lui để nhánh khác còn dùng lại ô đó.',
    edgeCases: ['Bảng 1×1 khớp từ 1 ký tự', 'Từ dài hơn rows*cols', 'Cấm đi lại cùng một ô trong 1 đường'],
  },
  'w8-maximum-subarray': {
    hint: 'Nếu tổng đang chạy tụt xuống âm, mang theo chỉ làm hại mảng con sau — reset `curr = 0`.',
    edgeCases: ['Mảng toàn số âm trả phần tử lớn nhất', 'Mảng 1 phần tử', 'Số 0 xen giữa số âm'],
  },
  'w8-jump-game': {
    hint: 'Đặt `goal = len(nums) - 1` và đi ngược về 0. Mỗi khi `i + nums[i] >= goal`, kéo `goal = i`.',
    edgeCases: ['1 phần tử [0] -> True', 'Bẫy số 0 [3, 2, 1, 0, 4] -> False', 'Số 0 ở đúng cuối mảng vẫn hợp lệ'],
  },
  'w8-jump-game-ii': {
    hint: 'Duy trì tầng có thể tới `[l, r]`. Tìm ô xa nhất đi tới được từ `[l, r]`, nhảy 1 bước (`jumps += 1`) rồi dịch cửa sổ.',
    edgeCases: ['1 phần tử [0] -> 0 bước nhảy', 'Nhảy 1 phát tới đích ngay', 'Bước nhảy lớn vượt quá index cuối'],
  },
  'w8-gas-station': {
    hint: 'Nếu `sum(gas) < sum(cost)` trả -1 ngay. Ngược lại reset `start = i + 1` mỗi khi bình xăng âm.',
    edgeCases: ['Tổng gas đúng bằng tổng cost', 'Chỉ có 1 trạm xăng', 'Không thể đi hết vòng -> -1'],
  },
  'w9-number-of-islands': {
    hint: 'Quét mọi ô. Khi gặp ô "1" chưa thăm, tăng biến đếm đảo rồi DFS/BFS đánh dấu toàn bộ khối liền kề.',
    edgeCases: ['Phần tử là chuỗi "1"/"0" chứ không phải int', 'Toàn nước -> 0', 'Chỉ nối 4 hướng (không chéo)'],
  },
  'w9-max-area-island': {
    hint: 'Trả `1 + tổng 4 hướng lân cận` từ hàm DFS để đo diện tích từng hòn đảo thật gọn.',
    edgeCases: ['Toàn số 0 -> 0', '1 ô đất duy nhất -> 1', 'Nên hỏi interviewer trước khi sửa trực tiếp grid'],
  },
  'w9-clone-graph': {
    hint: 'Lưu `old_to_new[node] = copy` TRƯỚC khi đệ quy sang hàng xóm để chu trình trả lại bản sao có sẵn.',
    edgeCases: ['Đồ thị rỗng node == None', '1 node cô lập không có hàng xóm', 'Có chu trình quay lại node đầu'],
  },
  'w9-rotting-oranges': {
    hint: 'Bỏ TẤT CẢ quả cam thối ban đầu vào hàng đợi ở phút 0, đếm `fresh`, và dừng ngay khi `fresh == 0`.',
    edgeCases: ['Ban đầu không có cam tươi -> 0', 'Có cam tươi bị cô lập -> -1', 'Nhớ dừng khi fresh == 0 kẻo cộng dư 1 phút'],
  },
  'w9-pacific-atlantic': {
    hint: 'Đi NGƯỢC LÊN DỐC từ bờ Thái Bình Dương vào set `pac` và bờ Đại Tây Dương vào set `atl`. Đáp án là `pac & atl`.',
    edgeCases: ['Chiều cao bằng nhau vẫn chảy qua được (>=)', 'Lưới 1×1 chảy ra cả 2 đại dương', 'Góc trên-phải và dưới-trái chạm cả 2 bờ'],
  },
  'w9-surrounded-regions': {
    hint: 'Thay vì săn vùng O bị bao vây, DFS từ các ô O sát biên đánh dấu tạm "T". Sau đó đổi O còn lại -> X và T -> O.',
    edgeCases: ['Mọi chữ O nối với biên phải giữ nguyên', 'Lưới 2×2 không đổi gì', 'Sửa tại chỗ (in-place)'],
  },
  'w9-walls-and-gates': {
    hint: 'Chạy BFS đồng thời từ TẤT CẢ các cổng (0). Đợt sóng đầu tiên chạm phòng trống (INF) đảm bảo khoảng cách ngắn nhất.',
    edgeCases: ['Phòng không có đường tới giữ nguyên INF', 'Tường (-1) chặn đường đi', 'Không có cổng nào'],
  },
  'w9-word-ladder': {
    hint: 'Gom trước các từ theo mẫu wildcard như `h*t`, `*ot`, `ho*` để tìm hàng xóm nhanh rồi chạy BFS ngắn nhất.',
    edgeCases: ['endWord không có trong wordList -> 0', 'beginWord không nằm trong wordList', 'Đồ thị từ bị ngắt kết nối -> 0'],
  },
  'w10-course-schedule': {
    hint: 'Dựng cạnh có hướng `môn_tiên_quyết -> môn_học` và mảng `indegree`. Bóc dần node có indegree 0; hợp lệ khi taken == numCourses.',
    edgeCases: ['Không có prerequisite -> True', 'Tự phụ thuộc chính nó [0, 0] -> False', 'Đồ thị rời có 1 thành phần chứa chu trình'],
  },
  'w10-course-schedule-ii': {
    hint: 'Cùng thuật toán Kahn BFS như Course Schedule, chỉ thêm bước append từng môn pop ra vào `order`.',
    edgeCases: ['Có chu trình trả []', 'Bao gồm cả môn cô lập không có điều kiện tiên quyết', 'Chấp nhận mọi thứ tự hợp lệ'],
  },
  'w10-connected-components': {
    hint: 'Khởi tạo `components = n`. Mỗi lần `union(u, v)` gộp được hai tập khác gốc thì trừ `components` đi 1.',
    edgeCases: ['0 cạnh -> n thành phần liên thông', 'Cạnh trùng được bỏ qua nhờ kiểm tra ra == rb', 'Nhớ nén đường đi + gộp theo rank'],
  },
  'w10-graph-valid-tree': {
    hint: 'Đồ thị vô hướng là cây hợp lệ khi có ĐÚNG `n - 1` cạnh VÀ không chứa chu trình (không union 2 node cùng gốc).',
    edgeCases: ['n == 1, edges == [] -> True', 'Đồ thị rời nhưng vẫn bắt được chu trình nhờ ru == rv', 'Thiếu hoặc thừa cạnh'],
  },
  'w10-redundant-connection': {
    hint: 'Đánh số node từ 1 (`range(n + 1)`). Trả về cạnh `[u, v]` đầu tiên có hai đầu mút vốn đã chung gốc.',
    edgeCases: ['Nhãn node 1-indexed', 'Nếu có nhiều cạnh dư DSU trả đúng cạnh cuối theo input', 'Đồ thị tam giác'],
  },
  'w10-network-delay-time': {
    hint: 'Min-heap chứa `(dist, node)`. Pop node gần nhất chưa thăm, ghi nhận thời gian cuối và đẩy hàng xóm `dist + weight`.',
    edgeCases: ['Có node không tới được -> len(visited) != n -> -1', 'Bỏ qua bản ghi đã thăm trong heap', 'Dijkstra đòi hỏi trọng số không âm'],
  },
  'w10-cheapest-flights-k': {
    hint: 'Thư giãn toàn bộ chuyến bay `k + 1` lượt dùng mảng đệm `tmp = prices.copy()` để 1 lượt không nối nhiều chặng.',
    edgeCases: ['k == 0 vẫn cho phép 1 chuyến bay thẳng (k+1 vòng)', 'Luôn ghi vào bản sao tmp, không ghi đè prices', 'Không tới được -> -1'],
  },
  'w11-climbing-stairs': {
    hint: 'Số cách tới bậc i = ways(i-1) + ways(i-2). Cuộn 2 biến tiến lên để đạt bộ nhớ O(1).',
    edgeCases: ['n == 1 -> 1', 'n == 2 -> 2', 'Liên hệ thẳng công thức truy hồi với dãy Fibonacci'],
  },
  'w11-house-robber': {
    hint: 'Ở nhà n, chọn trộm (`rob1 + n`) hoặc bỏ qua (`rob2`). Chỉ cần giữ lại 2 trạng thái tối ưu liền trước.',
    edgeCases: ['1 ngôi nhà', '2 ngôi nhà', 'Trường hợp bỏ 2 nhà liên tiếp vd [2, 1, 1, 2] -> 4'],
  },
  'w11-house-robber-ii': {
    hint: 'Nhà đầu và nhà cuối không thể cùng trộm. Lấy `max(nums[0], helper(nums[:-1]), helper(nums[1:]))`.',
    edgeCases: ['1 nhà [5] -> 5 (lý do phải có nums[0])', '2 nhà', 'Liên kết vòng đầu-cuối'],
  },
  'w11-longest-palindromic-substring': {
    hint: 'Mọi palindrome đều nở rộng quanh 1 tâm lẻ `(i, i)` hoặc tâm chẵn `(i, i+1)`.',
    edgeCases: ['Palindrome độ dài chẵn "cbbd"', 'Chuỗi 1 ký tự', 'Toàn ký tự giống nhau'],
  },
  'w11-coin-change': {
    hint: 'Greedy SAI (vd coins [1,3,4], amount 6). Dựng `dp[a] = min(1 + dp[a - c])`, khởi tạo `amount + 1`.',
    edgeCases: ['amount == 0 -> 0', 'Không ghép được -> -1', 'Coins [1, 3, 4], amount 6 -> 2 (không phải 3)'],
  },
  'w11-word-break': {
    hint: 'Định nghĩa `dp[i]` = chuỗi con `s[i:]` có tách được không. Đặt `dp[len(s)] = True` rồi duyệt lùi kiểm tra từ điển.',
    edgeCases: ['Một từ được dùng lại nhiều lần', 'Các tiền tố chồng nhau ("apple", "app")', 'Phần đuôi không tách được'],
  },
  'w11-lis': {
    hint: 'Nắm vững DP O(n²) trước, sau đó ghi điểm bằng mảng `tails` + `bisect_left` (tăng nghiêm ngặt) O(n log n).',
    edgeCases: ['Tăng nghiêm ngặt (dùng bisect_left, không dùng bisect_right)', 'Tất cả phần tử bằng nhau -> 1', 'Mảng giảm dần -> 1'],
  },
  'w11-unique-paths': {
    hint: 'Mỗi ô bằng `phải + dưới`. Nén bảng 2D xuống chỉ còn 1 dòng duy nhất cập nhật từ phải sang trái.',
    edgeCases: ['Lưới 1×1 -> 1', 'Lưới 1×n hoặc m×1 -> 1', 'Có thể nhắc thêm tổ hợp C(m+n-2, m-1) làm điểm cộng'],
  },
  'w11-lcs': {
    hint: 'Nếu `text1[i] == text2[j]`, lấy `1 + dp[i+1][j+1]`; ngược lại lấy `max(dp[i+1][j], dp[i][j+1])`.',
    edgeCases: ['Không chung ký tự nào -> 0', 'Hai chuỗi giống hệt nhau -> len', 'Không bao giờ khởi tạo mảng 2D bằng [[0]*n]*m'],
  },
  'w12-subarray-sum-k': {
    hint: 'Sliding window HỎNG khi có số âm! Seed `counts = {0: 1}` và cộng dồn `counts.get(curr - k, 0)`.',
    edgeCases: ['Số âm phá vỡ cửa sổ trượt', 'k == 0', 'Quên {0: 1} sẽ mất các mảng con bắt đầu tại index 0'],
  },
  'w12-car-fleet': {
    hint: 'Sort xe gần đích nhất lên trước. Nếu xe sau tới trong thời gian `<=` xe trước, nó nhập vào đoàn xe đó.',
    edgeCases: ['Dùng chia thực / chứ không phải //', 'Hai xe chạm đích đúng cùng lúc được gộp chung', 'Chỉ 1 xe -> 1'],
  },
  'w12-merge-k-lists': {
    hint: 'Đẩy `(node.val, idx, node)` vào min-heap (thêm `idx` để Python không bao giờ so sánh trực tiếp 2 object ListNode!).',
    edgeCases: ['Chỉ số phụ idx chặn TypeError trong heapq', 'Input rỗng [] hoặc [None]', 'Giá trị trùng giữa các list'],
  },
  'w12-serialize-tree': {
    hint: 'Duyệt preorder kèm ký hiệu "N" cho node null là đủ tái tạo duy nhất mọi cây nhị phân mà không cần inorder!',
    edgeCases: ['Root rỗng mã hóa thành "N"', 'Số âm nhiều chữ số', 'Cây lệch một phía'],
  },
  'w12-median-data-stream': {
    hint: 'Giữ nửa nhỏ trong max-heap (`small`, đảo dấu) và nửa lớn trong min-heap (`large`). Đảm bảo `max(small) <= min(large)` và chênh size <= 1.',
    edgeCases: ['Số lượng chẵn vs lẻ', 'Số âm thêm vào đầu tiên', 'Trả số thực (float) khi đếm chẵn'],
  },
  'w12-letter-combinations': {
    hint: 'Trả [] ngay khi chuỗi rỗng. Map phím 2..9 sang chữ cái rồi đệ quy chọn 1 ký tự mỗi chữ số.',
    edgeCases: ['Chuỗi rỗng "" -> [] (không phải [""])', 'Phím 7 và 9 có 4 chữ cái', 'Đầu vào chỉ 1 chữ số'],
  },
  'w12-alien-dictionary': {
    hint: 'So từng cặp từ kề nhau tìm ký tự khác đầu tiên -> cạnh `c1 -> c2`. Nhớ bắt case tiền tố sai (`"abc"` đứng trước `"ab"`).',
    edgeCases: ['Thứ tự tiền tố vô lý trả ""', 'Loại cạnh trùng trước khi tăng indeg', 'Có chu trình trả ""'],
  },
  'w12-partition-equal-subset': {
    hint: 'Tổng lẻ thì trả False ngay. Theo dõi mọi tổng tập con đạt được trong một set với đích `total // 2`.',
    edgeCases: ['Tổng lẻ -> False', 'Chỉ 1 phần tử -> False', 'Không vừa duyệt vừa sửa trực tiếp cùng một set'],
  },
};
