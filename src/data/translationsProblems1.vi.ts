export interface ProblemTranslation {
  hint: string;
  edgeCases: string[];
}

export const PROBLEMS_VI_1: Record<string, ProblemTranslation> = {
  'w1-contains-duplicate': {
    hint: 'So sánh độ dài set(nums) với nums, hoặc trả True ngay khi gặp phần tử đã có trong set seen.',
    edgeCases: ['Mảng rỗng hoặc 1 phần tử', 'Tất cả phần tử giống hệt nhau', 'Số âm và số 0'],
  },
  'w1-valid-anagram': {
    hint: 'Loại nhanh nếu len(s) != len(t). Đếm tần suất ký tự bằng Counter hoặc dict rồi so sánh bằng nhau.',
    edgeCases: ['Độ dài hai chuỗi khác nhau', 'Chuỗi rỗng', 'Ký tự Unicode (dict tốt hơn mảng cố định 26)'],
  },
  'w1-two-sum': {
    hint: 'Khi duyệt từ trái sang phải, kiểm tra (target - num) đã nằm trong dict chưa rồi mới lưu num: index.',
    edgeCases: ['Phần tử trùng như [3, 3], target = 6', 'Có số âm', 'Không được dùng lại chính phần tử đó'],
  },
  'w1-group-anagrams': {
    hint: 'Thay vì sort từng chuỗi O(k log k), dựng mảng đếm 26 ký tự rồi đổi sang tuple() để làm key cho dict.',
    edgeCases: ['Mảng chứa chuỗi rỗng [""]', 'Chuỗi chỉ 1 ký tự', 'Không có cặp anagram nào'],
  },
  'w1-top-k-frequent': {
    hint: 'Tần suất tối đa là len(nums). Tạo các bucket theo tần suất rồi duyệt ngược từ phải để gom đủ k phần tử.',
    edgeCases: ['k bằng số phần tử duy nhất', 'Mọi phần tử giống nhau', 'Đầu vào chứa số âm'],
  },
  'w1-product-except-self': {
    hint: 'Lưu tích tiền tố vào res khi duyệt xuôi, sau đó nhân với biến tích hậu tố khi duyệt ngược (không dùng phép chia!).',
    edgeCases: ['Chứa đúng một số 0', 'Chứa từ hai số 0 trở lên', 'Chứa số âm'],
  },
  'w1-encode-decode-strings': {
    hint: 'Mọi ký tự phân cách đều có thể xuất hiện trong chuỗi. Đóng khung mỗi chuỗi bằng `<độ_dài>#<nội_dung>` để đọc chính xác.',
    edgeCases: ['Chuỗi chứa ký tự "#" hoặc chữ số', 'Có chuỗi rỗng [""] trong mảng', 'Danh sách rỗng []'],
  },
  'w1-longest-consecutive': {
    hint: 'Chỉ bắt đầu đếm tiến từ n khi (n - 1) KHÔNG có trong set — đảm bảo mỗi phần tử được thăm tối đa 2 lần.',
    edgeCases: ['Mảng rỗng trả 0', 'Có phần tử trùng trong dãy', 'Dãy số âm liên tiếp'],
  },
  'w2-valid-palindrome': {
    hint: 'Kéo l sang phải và r sang trái bỏ qua ký tự không phải chữ/số, rồi so sánh s[l].lower() với s[r].lower().',
    edgeCases: ['Chuỗi rỗng hoặc toàn dấu câu (True)', 'Lẫn chữ hoa và chữ thường', 'Có chữ số như "0P" (False)'],
  },
  'w2-two-sum-ii': {
    hint: 'Vì mảng đã sắp xếp: tổng > target thì giảm r; tổng < target thì tăng l. Nhớ trả chỉ số tính từ 1.',
    edgeCases: ['Trả về chỉ số 1-based', 'Mảng đã sort có số âm', 'Hai phần tử giống nhau cộng ra target'],
  },
  'w2-3sum': {
    hint: 'Sort trước. Cố định nums[i] (bỏ qua trùng i), rồi chạy Two Sum II trên i+1..n-1 và bỏ qua l trùng sau khi khớp.',
    edgeCases: ['Toàn số 0 [0, 0, 0, 0] -> [[0, 0, 0]]', 'Không có bộ ba hợp lệ -> []', 'Phần tử trùng ở cả i và l'],
  },
  'w2-container-most-water': {
    hint: 'Diện tích bị giới hạn bởi thành thấp hơn. Di chuyển thành cao hơn chỉ làm hẹp chiều rộng — luôn dịch thành thấp hơn.',
    edgeCases: ['Chỉ có 2 cột', 'Hai đầu bằng chiều cao nhau', 'Có cột cao 0'],
  },
  'w2-buy-sell-stock': {
    hint: 'Theo dõi giá mua thấp nhất từng thấy và cập nhật lợi nhuận tốt nhất ở mỗi ngày tiếp theo.',
    edgeCases: ['Giá giảm dần liên tục -> 0', 'Chỉ có 1 ngày -> 0', 'Đỉnh lợi nhuận nằm gần đầu mảng'],
  },
  'w2-longest-substring-no-repeat': {
    hint: 'Mở rộng r từng ký tự. Chừng nào s[r] còn nằm trong set của cửa sổ, xóa s[l] và tăng l.',
    edgeCases: ['Chuỗi rỗng "" -> 0', 'Toàn ký tự giống nhau "bbbb" -> 1', 'Khoảng trắng và ký tự đặc biệt'],
  },
  'w2-longest-repeating-replacement': {
    hint: 'Cửa sổ hợp lệ khi (độ_dài_cửa_sổ - max_freq) <= k. Theo dõi max_freq và co l lại khi không hợp lệ.',
    edgeCases: ['k == 0', 'k >= len(s)', 'Tất cả ký tự vốn đã giống nhau'],
  },
  'w2-minimum-window-substring': {
    hint: 'Duy trì `have` (số ký tự duy nhất đã đủ số lượng) và `need = len(count_t)`. Thu hẹp l chừng nào have == need.',
    edgeCases: ['t dài hơn s -> ""', 't có ký tự lặp như "AA"', 'Không tồn tại cửa sổ hợp lệ'],
  },
  'w3-valid-parentheses': {
    hint: 'Push ngoặc mở. Khi gặp ngoặc đóng, kiểm tra stack không rỗng và đỉnh khớp qua map đóng -> mở.',
    edgeCases: ['Bắt đầu bằng ngoặc đóng "]"', 'Còn dư ngoặc mở "(("', 'Độ dài chuỗi lẻ'],
  },
  'w3-min-stack': {
    hint: 'Duy trì một min_stack song song lưu giá trị nhỏ nhất tại hoặc dưới mỗi mức — mọi thao tác đều O(1).',
    edgeCases: ['Nhiều giá trị nhỏ nhất trùng nhau bị pop lần lượt', 'Số âm', 'Push lại sau khi stack rỗng'],
  },
  'w3-daily-temperatures': {
    hint: 'Giữ index các ngày lạnh chưa giải quyết trong stack giảm dần. Pop khi gặp ngày ấm hơn hẳn và ghi (i - prev_i).',
    edgeCases: ['Nhiệt độ giảm dần -> toàn số 0', 'Nhiệt độ bằng nhau KHÔNG pop (phải ấm hơn hẳn)', 'Mảng 1 phần tử'],
  },
  'w3-binary-search': {
    hint: 'Khóa mẫu `l, r = 0, len(nums) - 1` và `while l <= r:`. Dùng `l + (r - l) // 2` thành thói quen an toàn.',
    edgeCases: ['target nhỏ hơn min hoặc lớn hơn max', 'Mảng 1 phần tử', 'Không tìm thấy target'],
  },
  'w3-search-2d-matrix': {
    hint: 'Coi ma trận m×n đã sort như mảng 1 chiều dài m*n. Ánh xạ `mid` sang `row, col = divmod(mid, cols)`.',
    edgeCases: ['Ma trận 1×1', 'Chỉ 1 dòng hoặc 1 cột', 'target nằm giữa cuối dòng r và đầu dòng r+1'],
  },
  'w3-koko-eating-bananas': {
    hint: 'Tốc độ k nằm trong [1, max(piles)]. Điều kiện `hours(k) <= h` đơn điệu — tìm kiếm nhị phân k nhỏ nhất thỏa mãn.',
    edgeCases: ['h == len(piles) -> trả max(piles)', 'Giá trị pile rất lớn (tránh quét tuyến tính)', 'Chỉ có 1 nải'],
  },
  'w3-find-min-rotated': {
    hint: 'So sánh nums[mid] với nums[r]. Nếu nums[mid] > nums[r], điểm gãy (min) chắc chắn nằm bên phải (l = mid + 1).',
    edgeCases: ['Mảng chưa bị xoay (0 lần xoay)', 'Mảng 2 phần tử đã xoay [2, 1]', '1 phần tử'],
  },
  'w3-search-rotated': {
    hint: 'Ít nhất một nửa (l..mid hoặc mid..r) luôn đã được sort. Kiểm tra target có nằm trong nửa sort đó không để loại nửa kia.',
    edgeCases: ['Dùng <= ở nums[l] <= nums[mid] (xử lý l == mid)', 'Không có target', '1 phần tử'],
  },
  'w3-time-based-kv': {
    hint: 'Timestamp theo mỗi key tăng dần nghiêm ngặt. Append (timestamp, value) rồi binary search t lớn nhất <= timestamp.',
    edgeCases: ['Timestamp truy vấn nhỏ hơn mọi bản ghi -> ""', 'Key không tồn tại -> ""', 'Khớp đúng timestamp'],
  },
  'w4-reverse-linked-list': {
    hint: 'Lưu `nxt = curr.next`, bẻ `curr.next = prev`, rồi tiến `prev = curr` và `curr = nxt`. Luyện đến khi thành phản xạ.',
    edgeCases: ['Danh sách rỗng None', '1 node', 'Không để lại chu trình ở head cũ'],
  },
  'w4-merge-two-sorted': {
    hint: 'Tạo dummy node để khỏi xử lý riêng head. Nối node nhỏ hơn mỗi bước rồi gắn phần còn lại của list chưa hết.',
    edgeCases: ['Một hoặc cả hai list rỗng', 'Giá trị trùng giữa hai list', 'Chênh lệch độ dài lớn'],
  },
  'w4-linked-list-cycle': {
    hint: 'Cho slow tiến 1 bước, fast tiến 2 bước. Nếu có chu trình, fast sẽ bắt kịp slow bên trong vòng.',
    edgeCases: ['List rỗng hoặc 1 node không chu trình', '1 node tự trỏ về chính nó', 'Kiểm tra `fast and fast.next` trước khi tiến'],
  },
  'w4-reorder-list': {
    hint: 'Ghép 3 mảnh: tìm điểm giữa (fast/slow), cắt & đảo nửa sau, rồi đan xen lần lượt hai nửa.',
    edgeCases: ['Số node chẵn vs lẻ', '1 hoặc 2 node', 'Quên `slow.next = None` sẽ tạo chu trình'],
  },
  'w4-remove-nth-from-end': {
    hint: 'Đặt left tại dummy, cho right đi trước n bước. Tiến cả hai đến khi right == None thì left đứng ngay trước node cần xóa.',
    edgeCases: ['Xóa chính node head (n == độ dài)', 'Xóa node cuối (n == 1)', 'List chỉ có 1 node'],
  },
  'w4-copy-list-random': {
    hint: 'Lượt 1 ánh xạ mỗi node cũ sang bản sao mới (seed `{None: None}`). Lượt 2 nối `.next` và `.random` gọn gàng.',
    edgeCases: ['Head rỗng trả None', 'random trỏ vào chính nó', 'random trỏ về phía trước hoặc None'],
  },
  'w4-add-two-numbers': {
    hint: 'Lặp chừng nào `l1 or l2 or carry` để không bỏ quên số nhớ cuối cùng (vd 99 + 1 = 100).',
    edgeCases: ['Nhớ cuối sinh thêm node mới (99 + 1)', 'Độ dài hai list không bằng nhau', 'Cả hai list đều là [0]'],
  },
  'w4-lru-cache': {
    hint: 'Dùng hai node giả left (LRU) và right (MRU) kèm 2 hàm nhỏ `_remove(node)` và `_insert(node)`. Map key -> node.',
    edgeCases: ['capacity == 1', 'put() ghi đè key cũ vẫn phải đưa lên mới nhất', 'get() cũng cập nhật thứ tự mới nhất'],
  },
  'w5-invert-binary-tree': {
    hint: 'Điều kiện dừng: None trả None. Hoán đổi left và right, sau đó đệ quy đảo hai cây con.',
    edgeCases: ['Cây rỗng None', 'Chỉ có root', 'Cây lệch một bên (call stack O(n))'],
  },
  'w5-max-depth-tree': {
    hint: 'Độ sâu của node = 1 + max(depth(left), depth(right)). Node rỗng có độ sâu 0.',
    edgeCases: ['Cây rỗng -> 0', 'Chỉ có root -> 1', 'Nên biết giải thích thêm cách đếm tầng bằng BFS'],
  },
  'w5-diameter-binary-tree': {
    hint: 'Tại mỗi node, đường kính ứng viên (tính theo cạnh) là `left_h + right_h`. Trả `1 + max(left_h, right_h)` lên cha.',
    edgeCases: ['Đường kính có thể KHÔNG đi qua root', 'Tính theo số cạnh (không phải số node)', 'Chỉ 1 node -> 0'],
  },
  'w5-balanced-binary-tree': {
    hint: 'Trả về `(is_balanced, height)` từ mỗi node để kiểm tra cân bằng trong 1 lượt O(n) thay vì O(n²).',
    edgeCases: ['Cây rỗng là cân bằng (True)', 'Root nhìn cân bằng nhưng cây con sâu bị lệch', 'Chênh lệch == 1 vẫn hợp lệ'],
  },
  'w5-same-tree': {
    hint: 'Cả hai None -> True. Một bên None hoặc lệch giá trị -> False. Đệ quy tiếp (p.left, q.left) và (p.right, q.right).',
    edgeCases: ['Cả hai None -> True', 'Cùng giá trị nhưng khác cấu trúc', 'Node có giá trị trùng'],
  },
  'w5-subtree-of-another': {
    hint: 'Tái sử dụng hàm `same(root, subRoot)`. Nếu chưa khớp, đệ quy sang cây con trái hoặc phải.',
    edgeCases: ['subRoot khớp với node trùng giá trị ở sâu hơn', 'subRoot là None -> True', 'root còn thừa node con dưới lá khớp'],
  },
  'w5-level-order-traversal': {
    hint: 'Chụp cố định `len(q)` ở đầu mỗi vòng while để pop đúng trọn một tầng vào danh sách level.',
    edgeCases: ['Root rỗng trả []', 'Chỉ có con trái hoặc chỉ có con phải', 'Tầng đáy của cây cân bằng rộng'],
  },
  'w5-right-side-view': {
    hint: 'Chạy BFS từng tầng từ trái sang phải và lưu lại node cuối cùng (`i == level_len - 1`) của mỗi tầng.',
    edgeCases: ['Cây con trái sâu hơn cây con phải!', 'Cây rỗng -> []', 'Chỉ có 1 node root'],
  },
  'w6-lca-bst': {
    hint: 'Đi xuống từ root: cả p và q nhỏ hơn thì qua trái; lớn hơn thì qua phải; node phân nhánh (hoặc trùng) chính là LCA.',
    edgeCases: ['Một node là tổ tiên của node kia', 'Không đảm bảo p < q', 'Root chính là LCA'],
  },
  'w6-validate-bst': {
    hint: 'Chỉ so với con trực tiếp là SAI. Truyền khoảng `(low, high)` nghiêm ngặt xuống mọi lời gọi đệ quy.',
    edgeCases: ['Giá trị trùng không hợp lệ trong BST nghiêm ngặt', 'Node cháu vi phạm biên của root', 'Giá trị biên số nguyên 32-bit'],
  },
  'w6-kth-smallest-bst': {
    hint: 'Duyệt inorder của BST cho dãy tăng dần. Dùng stack tường minh và dừng ngay khi pop đủ node thứ k.',
    edgeCases: ['k == 1 (node trái nhất)', 'k == tổng số node (phải nhất)', 'BST bị lệch'],
  },
  'w6-construct-preorder-inorder': {
    hint: 'Phần tử đầu của preorder luôn là root. Map giá trị inorder -> index để tách cây con trái/phải trong O(1).',
    edgeCases: ['Cây 1 node', 'Bắt buộc dựng LEFT trước RIGHT vì pre_idx chạy theo preorder', 'Cây lệch'],
  },
  'w6-bt-max-path-sum': {
    hint: 'Cắt nhánh con âm về 0. Cập nhật best bằng `val + left_gain + right_gain`, nhưng chỉ trả `val + max(left_gain, right_gain)` lên cha.',
    edgeCases: ['MỌI node đều âm (khởi tạo best = root.val, KHÔNG phải 0!)', 'Chỉ 1 node âm', 'Đường đi không chứa root'],
  },
  'w6-implement-trie': {
    hint: 'Mỗi TrieNode giữ `children = {}` và `is_end = False`. Tách biệt rõ search (kiểm tra is_end) và startsWith.',
    edgeCases: ['search("app") sau khi thêm "apple" -> False', 'startsWith("app") -> True', 'Thêm trùng cùng một từ'],
  },
  'w6-add-search-words': {
    hint: 'Ký tự thường thì bước lặp bình thường; gặp dấu "." thì DFS thử mọi nhánh con trong `curr.children.values()`.',
    edgeCases: ['Toàn dấu chấm "..."', 'Wildcard ở đầu hoặc cuối', 'Độ dài từ không khớp'],
  },
};
