import type { DesignProblemTranslation } from '../types';

export const SD_PROBLEMS_VI_2: Record<string, DesignProblemTranslation> = {
  // ================= WEEK 5: Caching (D28..D34) =================
  'sd-w5-cache-patterns': {
    prompt: 'Chọn và thiết kế chiến lược đọc/ghi cache cho ba bài toán trong một nền tảng thương mại điện tử: (1) trang chi tiết sản phẩm, (2) giỏ hàng người dùng, và (3) bộ đếm lượt xem video thời gian thực.',
    functionalRequirements: [
      'Phục vụ đọc thông tin sản phẩm với độ trễ thấp và chấp nhận dữ liệu trễ ngắn sau khi người bán chỉnh sửa.',
      'Lưu cập nhật giỏ hàng tin cậy, không làm mất sản phẩm khi node cache khởi động lại.',
      'Hấp thụ lượng tăng lượt xem cực lớn mà không làm quá tải database chính.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ đọc P99 < 10 ms đối với tra cứu sản phẩm và giỏ hàng có cache.',
      'Không mất dữ liệu âm thầm đối với thao tác giỏ hàng khi một node gặp sự cố.',
      'Giảm ít nhất 95% tải ghi lên database chính từ bộ đếm lượt xem.',
    ],
    estimation: 'Đọc sản phẩm: 50.000 QPS đỉnh (500K SKU nóng × 2 KB ≈ 1 GB RAM; tỉ lệ hit 95% kéo tải đọc DB xuống còn 2.500 QPS). Tăng lượt xem: 100.000 write/giây; gộp lô flush mỗi 10s giảm tải ghi DB còn ~5.000 dòng/giây.',
    highLevelDesign: [
      'Định tuyến đọc sản phẩm qua Cache-Aside dùng Redis Cluster; khi miss thì đọc SQL DB và nạp lại Redis kèm TTL có jitter.',
      'Khi người bán sửa sản phẩm, commit transaction SQL trước rồi phát lệnh DELETE cache (không dùng SET) để tránh ghi đè ngược thứ tự.',
      'Xử lý ghi giỏ hàng qua Write-Through (hoặc ghi DB trước rồi cập nhật cache đồng bộ) để mọi thay đổi đã xác nhận đều bền vững trong SQL.',
      'Đệm các lần tăng lượt xem trong Redis theo mô hình Write-Back: worker định kỳ xả delta mỗi 10s và chạy UPSERT theo lô xuống SQL.',
      'Theo dõi tỉ lệ cache hit cho từng workload để chủ động cắt tải khi cache lạnh đột ngột thay vì đánh sập DB.',
    ],
    deepDives: [
      {
        question: 'Tại sao không dùng luôn Write-Back cho cập nhật giỏ hàng?',
        answer: 'Write-Back trả thành công ngay khi ghi vào RAM trước khi chạm ổ đĩa bền vững, nên có nguy cơ mất món hàng nếu node Redis primary sập trước khi flush. Với giỏ hàng, niềm tin khách hàng quan trọng hơn việc tiết kiệm ~3–5 ms, vì vậy Write-Through hoặc Cache-Aside an toàn hơn; chỉ dành Write-Back cho bộ đếm chấp nhận mất mát nhỏ hoặc bật AOF + replay.',
      },
      {
        question: 'Chuyện gì xảy ra nếu Redis sập hoàn toàn khi đang dùng Cache-Aside?',
        answer: 'Khác với Write-Through/Read-Through nơi cache nằm trên đường găng bắt buộc, ứng dụng dùng Cache-Aside có thể bật circuit breaker vượt qua Redis timeout và fallback đọc trực tiếp DB (có read replica và load shedding bảo vệ). Luôn định cỡ giới hạn DB ở chế độ suy giảm thay vì mặc định hit ratio 99% mãi mãi.',
      },
    ],
    hint: 'Khớp độ bền dữ liệu và tỉ lệ đọc/ghi với từng workload thay vì áp dụng một mẫu cache duy nhất cho mọi nơi.',
    edgeCases: [
      'Sự cố Redis kéo hit ratio từ 98% tụt xuống 0% cùng một lúc',
      'Hai lượt ghi đồng thời cập nhật DB xong trước khi lệnh DELETE cache hoàn tất',
      'Worker flush theo lô bị crash giữa chừng làm cộng đúp hoặc làm rơi delta lượt xem',
    ],
  },
  'sd-w5-eviction-ttl-redis': {
    prompt: 'Thiết kế dung lượng RAM, chính sách eviction và chiến lược TTL cho cụm Redis đa nhiệm lưu hồ sơ người dùng, catalog sản phẩm và mã OTP ngắn hạn.',
    functionalRequirements: [
      'Cache 20 triệu hồ sơ người dùng với độ cũ tối đa dưới 10 phút.',
      'Phục vụ catalog sản phẩm lệch mạnh (5% SKU chiếm 80% traffic) ngay cả khi có job analytics quét toàn bộ mỗi đêm.',
      'Lưu mã OTP 6 chữ số bắt buộc hết hạn đúng 5 phút và tuyệt đối không bị evict sớm.',
    ],
    nonFunctionalRequirements: [
      'Duy trì cache hit ratio >= 92% trong suốt thời gian chạy quét catalog ban đêm.',
      'Ngăn lỗi xác thực OTP do áp lực RAM từ cache hồ sơ người dùng.',
      'Tránh đột biến hết hạn TTL đồng loạt sau các job nạp ấm cache theo lô.',
    ],
    estimation: 'Tập nóng (20% của 20M hồ sơ = 4M) × 1,5 KB (payload + ~80B metadata Redis) ≈ 6 GB. Cộng thêm 40% headroom (phân mảnh + fork RDB/AOF copy-on-write + đỉnh tải) ≈ 10 GB RAM khả dụng. OTP: 50K mã đang hoạt động × 200B ≈ 10 MB.',
    highLevelDesign: [
      'Tách Redis thành hai cụm cô lập: Pool A cho dữ liệu cache có thể evict và Pool B cho trạng thái tạm thời quan trọng (OTP, rate-limit, lock).',
      'Cấu hình Pool A với `allkeys-lfu` để job quét catalog ban đêm không đẩy sạch sản phẩm nóng khỏi RAM.',
      'Cấu hình Pool B với `noeviction` kèm cảnh báo ở ngưỡng 70% RAM để mã OTP không bao giờ bị xóa âm thầm.',
      'Gắn random TTL jitter (±10%) cho mọi key hồ sơ và sản phẩm nhằm dàn đều thời điểm hết hạn.',
      'Bật `lazyfree-lazy-eviction yes` để việc giải phóng value lớn không khóa cứng vòng lặp đơn luồng của Redis.',
    ],
    deepDives: [
      {
        question: 'Tại sao `allkeys-lfu` vượt trội hơn `allkeys-lru` khi có job quét dữ liệu ban đêm?',
        answer: 'LRU đẩy bất kỳ key nào vừa chạm vào lên đầu danh sách nóng, nên một lượt quét tuần tự qua 10M SKU lạnh sẽ quét bay toàn bộ tập nóng khỏi RAM (scan pollution). LFU theo dõi tần suất truy cập bằng bộ đếm Morris có suy giảm, giúp giữ chặt key thực sự phổ biến và loại nhanh các key chỉ đọc một lần.',
      },
      {
        question: 'Redis xấp xỉ LRU/LFU thế nào thay vì giữ một danh sách liên kết kép chính xác?',
        answer: 'LRU chính xác toàn cục tốn thêm con trỏ doubly-linked list cho từng key. Redis lấy mẫu ngẫu nhiên `maxmemory-samples` (mặc định 5, chỉnh lên 10) key mỗi chu kỳ eviction rồi loại key cũ nhất/ít dùng nhất — đạt tỉ lệ hit gần như tương đương nhưng tiết kiệm đáng kể RAM.',
      },
    ],
    hint: 'Tách riêng dữ liệu cache có thể evict khỏi dữ liệu đúng đắn tạm thời (OTP, lock) trước khi chọn chính sách eviction.',
    edgeCases: [
      'Xóa hoặc evict big-key (>1 MB JSON) làm giật độ trễ vòng lặp chính của Redis',
      'Cơ chế hết hạn chủ động vs lười khiến key hết hạn tạm chiếm RAM cho tới khi bị lấy mẫu',
      'Fork snapshot RDB làm mức RAM đỉnh tăng gần gấp đôi khi tải ghi nặng (copy-on-write)',
    ],
  },
  'sd-w5-cache-invalidation': {
    prompt: 'Triệt tiêu lỗi dữ liệu cũ (stale reads) kéo dài trong dịch vụ hồ sơ mạng xã hội dùng MySQL (primary + read replicas) và cụm Redis/Memcache chạy qua hai AZ.',
    functionalRequirements: [
      'Đảm bảo các cập nhật hồ sơ (tên hiển thị, cờ riêng tư) xuất hiện khi đọc chỉ sau vài giây.',
      'Ngăn race condition giữa đọc miss và ghi cập nhật làm kẹt phiên bản cũ trong cache đến khi hết TTL.',
      'Giữ cache đồng bộ ngay cả khi app server crash ngay sau khi commit MySQL.',
    ],
    nonFunctionalRequirements: [
      'Giới hạn độ cũ tối đa <= 5 phút ngay cả khi mất một message invalidation.',
      'Độ trễ lan truyền invalidation P99 < 500 ms trên cả hai AZ.',
      'Xử lý tối thiểu 5.000 lượt cập nhật hồ sơ/giây mà không chặn API ghi.',
    ],
    estimation: '5.000 cập nhật/giây × 2 lần invalidate ở 2 AZ = 10.000 lệnh Redis DEL/giây (rất nhẹ với cụm Redis 3 shard chịu 100K+ ops/giây). Đọc CDC binlog chỉ thêm < 100 ms độ trễ.',
    highLevelDesign: [
      'Đổi luồng ghi từ `SET cache` sang `UPDATE DB -> DELETE cache` để tránh hai writer đồng thời ghi đè ngược thứ tự.',
      'Gắn lease token ngắn hạn (hoặc kiểm tra version bằng Lua compare-and-set) cho mỗi lần miss nhằm từ chối backfill chậm nếu đã có DELETE chen ngang.',
      'Phát lệnh xóa cache từ consumer CDC/binlog (Debezium hoặc mcrouter) để app crash sau DB commit vẫn không bao giờ sót invalidation.',
      'Với phiên của chính người vừa sửa, ghim lượt đọc về DB primary hoặc cookie `user_version` trong 3–5 giây (read-your-writes).',
      'Luôn giữ một TTL hữu hạn có jitter (vd 5 phút) như lưới an toàn tự lành nếu có sự kiện xóa bị thất lạc.',
    ],
    deepDives: [
      {
        question: 'Mô tả chính xác race condition khiến ngay cả `UPDATE DB -> DELETE cache` vẫn lưu dữ liệu cũ.',
        answer: 'Reader A bị cache miss (key đang trống) và đọc bản cũ `v1` từ DB. Writer B commit `v2` và chạy `DELETE` lên key vốn đã rỗng. Sau đó Reader A chậm trễ mới chạy `SET v1`. Dùng lease token (bị vô hiệu khi có DELETE) hoặc nhúng `version` DB vào Lua script (`SET` chỉ khi `incoming.version > cached.version`) sẽ đóng kín cửa sổ này.',
      },
      {
        question: 'Vì sao nên dùng CDC binlog để invalidate thay vì xóa cache trực tiếp trong code ứng dụng?',
        answer: 'Xóa cache trong app vướng lỗi dual-write: nếu pod sập giữa `db.commit()` và `redis.del()`, dữ liệu cũ nằm yên đến hết TTL. Bắt sự kiện từ commit log DB tách rời invalidation khỏi caller, gom chung mọi service ghi, và chờ được tới khi read replica đuổi kịp vị trí binlog.',
      },
    ],
    hint: 'Hãy vẽ dòng thời gian xen kẽ: Reader A miss trước khi Writer B delete, nhưng lại ghi trả vào cache sau.',
    edgeCases: [
      'Lệnh DELETE cache chạy trước khi async read replica kịp đồng bộ (lần miss sau lại nạp bản cũ)',
      'CDC relay bị trễ khi chạy migration cập nhật hàng loạt bản ghi',
      'Trễ invalidate cờ riêng tư khiến tài khoản vừa khóa vẫn lộ nội dung trong giây lát',
    ],
  },
  'sd-w5-stampede-hot-keys': {
    prompt: 'Bảo vệ API tin nóng cùng tầng Redis/Postgres khi một bài báo viral hút 120.000 QPS và gây hàng loạt cache miss đồng thời lúc hết hạn hoặc biên tập lại.',
    functionalRequirements: [
      'Phục vụ đọc bài báo thịnh hành với P95 < 10 ms ngay cả khi traffic tăng đột biến 100×.',
      'Đảm bảo tối đa chỉ 1 truy vấn DB gốc làm mới một hot article trong mỗi cửa sổ refresh.',
      'Ngăn một shard Redis duy nhất bị bão hòa CPU hoặc băng thông mạng bởi một key bài báo.',
    ],
    nonFunctionalRequirements: [
      'Chịu đỉnh đọc 120.000 QPS trong khi giữ tải DB gốc < 500 QPS.',
      'Sống sót khi mất trọn một shard Redis mà không kéo sập dây chuyền DB.',
      'Chấp nhận trả nội dung hơi cũ (< 30s) thay vì trả lỗi HTTP 500.',
    ],
    estimation: '120.000 QPS × 10 KB JSON bài báo = 1,2 GB/giây (9,6 Gbps) băng thông ra! Một shard Redis đơn lẻ không thể đẩy 9,6 Gbps trực tiếp; gánh 95% ở CDN/L1 giúp Redis chỉ còn 6.000 QPS (~60 MB/giây).',
    highLevelDesign: [
      'Chặn phía trước bằng CDN caching với `s-maxage=30` + `stale-while-revalidate=60` để hấp thụ trên 90% đợt bùng nổ viral tại edge.',
      'Thêm L1 in-process cache nhỏ (TTL 2–5s, LRU giới hạn) ngay trong mỗi app server để top-100 hot key không phải đi qua mạng tới Redis.',
      'Trên Redis L2, nhân bản các hot key ra `K=8` shard (`art:{id}:r0..r7`) và chọn ngẫu nhiên 1 bản khi đọc, biến 1 shard nóng thành 8.',
      'Bảo vệ bước nạp lại từ DB bằng request coalescing theo key (singleflight nội bộ + Redis lease phân tán) để gom hàng nghìn miss thành 1 truy vấn DB.',
      'Áp dụng Probabilistic Early Expiration (XFetch) hoặc làm mới nền để hot key được gia hạn *trước khi* chạm TTL cứng.',
    ],
    deepDives: [
      {
        question: 'So sánh Singleflight Lock và Probabilistic Early Expiration (XFetch) khi chống stampede.',
        answer: 'Singleflight/lease lock ép chặt chỉ đúng 1 request xuống DB mỗi cửa sổ, nhưng các request chờ bị tăng nhẹ tail latency (~50 ms sleep) và phải đặt TTL ngắn cho lock phòng chủ lock crash. XFetch không cần lock mà để các request xác suất hóa việc làm mới sớm trước khi hết hạn — không có lỗi lock, đổi lại có thể vài request cùng làm mới.',
      },
      {
        question: 'Làm sao tự động phát hiện hot key trước khi nó làm ngập một shard Redis?',
        answer: 'Theo dõi tần suất xấp xỉ qua thống kê LFU/`HOTKEYS` của Redis, một Count-Min Sketch nhẹ trong app/proxy, hoặc telemetry của Envoy/Twemproxy. Khi key vượt ngưỡng (vd 2.000 QPS), tự động đẩy lên L1 cache và bật chế độ nhân bản `K` shard trên Redis.',
      },
    ],
    hint: 'Đừng chỉ bảo vệ DB — hãy tính luôn băng thông mạng của một shard Redis ở mức 120K QPS × 10 KB.',
    edgeCases: [
      'Chủ giữ lease bị crash trước khi kịp nạp cache (được giảm thiểu bằng TTL lock ngắn 3s)',
      'Đính chính tin nóng khẩn cấp phải purge đồng thời CDN + K shard Redis + chờ biên L1 TTL',
      'Lũ truy vấn link 404/đã xóa (cần negative cache + Bloom filter)',
    ],
  },
  'sd-w5-multi-layer-caching': {
    prompt: 'Thiết kế hệ thống cache 4 tầng (Browser → CDN → Application/Redis → Database buffer pool) cho trang bán lẻ quốc tế gồm tài nguyên tĩnh, trang sản phẩm bán động và giá cá nhân hóa.',
    functionalRequirements: [
      'Phục vụ JS/CSS bundle và ảnh sản phẩm gần như tức thì cho lượt quay lại toàn cầu.',
      'Phục vụ trang catalog công khai từ POP edge gần nhất và xóa nhanh khi có flash sale.',
      'Hiển thị giá/ưu đãi cá nhân hóa chính xác tuyệt đối, không rò rỉ dữ liệu người dùng này sang người dùng khác.',
    ],
    nonFunctionalRequirements: [
      'Gánh >= 90% tổng request HTTP trước khi chạm tới origin app server.',
      'Tuyệt đối không lộ PII hoặc giá cá nhân hóa trên cache CDN dùng chung.',
      'Giữ CPU database catalog < 40% trong giờ mở bán flash sale.',
    ],
    estimation: '100.000 QPS tổng: Browser cache hấp thụ ~40% (asset immutable) → 60K tới CDN; CDN hấp thụ ~75% (HTML/ảnh/JSON công khai) → 15K tới origin app; Redis L2 hấp thụ ~85% → ~2.250 QPS tới DB (tổng offload 97,7%).',
    highLevelDesign: [
      'Tầng 1 (Browser): gắn hash nội dung vào tên file tĩnh và trả `max-age=31536000, immutable` để không bao giờ phải invalidate thủ công ở trình duyệt.',
      'Tầng 2 (CDN Edge): cache HTML/JSON/ảnh công khai bằng `s-maxage`, `ETag` và `Surrogate-Key` để purge tức thì theo tag khi đổi flash sale.',
      'Tầng 3 (App L1 + Redis L2): tách hẳn dữ liệu cá nhân hóa khỏi fragment công khai; cache giá theo hạng thành viên trong Redis và gắn `Cache-Control: private` chặn CDN.',
      'Tầng 4 (Database): cấu hình `shared_buffers` / InnoDB buffer pool đủ ôm các trang B-tree index và dữ liệu nóng kèm read replicas.',
      'Chuẩn hóa query string và loại bỏ cookie không liên quan trên route công khai để tránh phân mảnh cache key ở CDN.',
    ],
    deepDives: [
      {
        question: 'Tại sao TUYỆT ĐỐI không đặt `Vary: Cookie` lên một route CDN lưu lượng cao?',
        answer: 'Mỗi người dùng mang cookie phiên/analytics riêng biệt, nên `Vary: Cookie` làm cache CDN vỡ thành hàng triệu bản sao không dùng chung được và kéo hit ratio về gần 0%. Hãy giữ route công khai không cookie và gọi endpoint `private` riêng cho dữ liệu cá nhân hóa.',
      },
      {
        question: 'Vì sao version hóa bằng content-hash ưu việt hơn gọi CDN purge?',
        answer: 'Purge CDN toàn cầu lan truyền bất đồng bộ (vài giây tới vài phút) và dễ khiến file JS cũ chạy lệch với API mới. Tên file gắn hash (`main.a83f1c.js`) biến asset thành bất biến: deploy chỉ cần trả HTML mới trỏ sang hash mới, triệt tiêu race invalidation.',
      },
    ],
    hint: 'Tách rõ dữ liệu công khai có thể cache khỏi mảnh dữ liệu cá nhân hóa ngay tại ranh giới API.',
    edgeCases: [
      'Cấu hình nhầm CDN cache luôn header `Set-Cookie` hoặc giá giảm riêng giữa các user',
      'Tham số tracking (`?utm_source=...`) làm tụt thảm hại tỉ lệ hit của CDN',
      'Truy vấn báo cáo quét toàn bảng làm loãng (thrash) buffer pool của database',
    ],
  },
  'sd-w5-redis-leaderboard': {
    prompt: 'Thiết kế bảng xếp hạng game thời gian thực hỗ trợ 5 triệu người chơi/ngày, cộng điểm tức thì, xem Top-100 toàn cầu và "±5 người quanh tôi" kèm reset hàng ngày/tháng.',
    functionalRequirements: [
      'Cộng hoặc cập nhật điểm người chơi nguyên tử sau mỗi trận đấu.',
      'Trả về Top-100 toàn cầu kèm điểm và thứ hạng theo thời gian thực.',
      'Trả về thứ hạng chính xác của bất kỳ người chơi nào cùng 5 người ngay trên và dưới.',
      'Lưu trữ bảng ngày/tháng gọn gàng mà không xóa dữ liệu trận đấu gốc.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ đọc P99 < 15 ms cho cả Top-100 lẫn quanh tôi.',
      'Chịu đỉnh 20.000 lượt cập nhật điểm/giây mà không khóa đường đọc.',
      'Phục hồi được bảng xếp hạng sau khi Redis sập (có nguồn sự thật bền vững trong DB).',
    ],
    estimation: '5M DAU × ~48B/thành viên (cộng overhead skiplist ~96B tổng) ≈ 500 MB–1 GB RAM cho 1 bảng tháng! 20K ZINCRBY/giây chạy thoải mái trên 1 primary Redis (~100K ops/s), hoặc shard 8 cụm nếu lên tới 100M user.',
    highLevelDesign: [
      'Lưu thứ hạng nóng trong Redis Sorted Set (`ZSET`), kết hợp bảng băm (tra điểm O(1)) và skiplist (lấy rank/range O(log N)).',
      'Ghi nhận sự kiện điểm trận đấu bất biến vào Postgres/Kafka trước để luôn tái tạo được Redis sau sự cố mất điện.',
      'Tách điểm số khỏi thông tin hồ sơ: chỉ lưu `(user_id, score)` trong ZSET và batch-hydrate tên/avatar qua Redis `MGET`.',
      'Xử lý đồng điểm (tie-breaking) công bằng bằng cách nhúng phần thập phân timestamp vào điểm hoặc bảng phụ sắp xếp Top-1000.',
      'Đặt hậu tố chu kỳ vào key (`lb:daily:2027-03-15`) để reset chỉ là chuyển key mới không downtime và giữ bảng cũ đến hết TTL.',
    ],
    deepDives: [
      {
        question: 'Làm sao xử lý đồng điểm công bằng (ai đạt trước xếp trên)?',
        answer: 'Redis ZSET phá vỡ hòa điểm theo thứ tự từ điển ID thành viên, gây bất công cho ID nhỏ. Có thể mã hóa `composite_score = score + (1 - ts_fraction)` trong độ chính xác 53-bit của IEEE-754 double (đủ cho ~10⁷ điểm + timestamp ms), hoặc lưu bảng timestamp thứ cấp cho nhóm Top-1000.',
      },
      {
        question: 'Nếu bảng xếp hạng tăng lên 200M người dùng vượt quá 1 shard Redis thì làm sao?',
        answer: 'Với Top-K toàn cầu: shard user theo `hash(user_id) % S` thành `S` ZSET, lấy Top-K mỗi shard rồi k-way merge trên app (rất nhanh!). Với thứ hạng chính xác toàn cầu: duy trì thêm các bucket khoảng điểm (vd mỗi 100 điểm kèm bộ đếm prefix) để ước lượng/tìm rank O(1)/O(log N) không cần quét mọi shard.',
      },
    ],
    hint: 'Một ZSET duy nhất dư sức ôm 5M người chơi (~1 GB); nhớ giữ JSON hồ sơ user nằm ngoài sorted set.',
    edgeCases: [
      'Webhook trận đấu gửi lặp làm cộng đúp điểm cho người chơi',
      'Số thực IEEE-754 float64 mất chính xác nếu điểm vượt quá `2^53` (~9×10^15)',
      'Người chơi mới chưa có trận nào khiến `ZREVRANK` trả về `nil`',
    ],
  },
  'sd-w5-news-feed': {
    prompt: 'Thiết kế News Feed mạng xã hội (kiểu Instagram/Twitter) cho phép đăng bài, theo dõi tài khoản (kể cả người nổi tiếng có 50M follower) và tải timeline phân trang cực nhanh.',
    functionalRequirements: [
      'Đăng bài viết kèm văn bản và tham chiếu ảnh/video tùy chọn.',
      'Follow và unfollow tài khoản; cập nhật ảnh hưởng lên các lần tải feed sau.',
      'Lấy home feed phân trang bằng cursor theo thứ tự thời gian (hoặc xếp hạng).',
    ],
    nonFunctionalRequirements: [
      'Độ trễ đọc home feed P99 < 200 ms trên quy mô 500M DAU.',
      'Độ sẵn sàng cao (99,99%), chấp nhận nhất quán cuối cùng khi lan truyền bài (< 5s).',
      'Ngăn bài đăng của người nổi tiếng (50M follower) làm tắc nghẽn hàng đợi fan-out của user thường.',
    ],
    estimation: '500M DAU × 5 lần tải feed/ngày = 2,5B reads/ngày (~30K TB, ~100K đỉnh QPS). Bài đăng: 100M/ngày (~1,2K TB, ~5K đỉnh QPS). RAM cache feed: 500M user × 200 post ID × 8B ≈ 800 GB RAM (chỉ cache ~20% user hoạt động nóng ≈ 160 GB trên Redis cluster, hydrate riêng).',
    highLevelDesign: [
      'Đường ghi: lưu metadata bài viết vào Post DB sharded (media tải thẳng lên Object Storage/CDN qua presigned URL), sau đó phát `post.created` lên Kafka.',
      'Hybrid fan-out worker: với tác giả thường (< 10K follower), fan-out-on-write đẩy `post_id` vào danh sách Redis feed của từng follower đang hoạt động (bỏ qua user không mở app > 30 ngày).',
      'Tác giả nổi tiếng (>= 10K follower) KHÔNG đẩy vào hàng triệu Redis list; các bài mới của họ nằm trong cache riêng (`author:{id}:posts`).',
      'Đường đọc (kết hợp fan-out-on-read): đọc `feed:{user_id}`, kéo thêm bài mới từ các celebrity đang follow, rồi k-way merge lấy top 20 `post_id` theo Snowflake/điểm rank.',
      'Hydrate theo lô nội dung bài, hồ sơ tác giả và số like qua Redis MGET (ảnh/video tải qua URL CDN) để cache feed luôn siêu gọn.',
    ],
    deepDives: [
      {
        question: 'So sánh Fan-Out-on-Write thuần, Fan-Out-on-Read thuần và mô hình Hybrid.',
        answer: 'Fan-out-on-write thuần đọc O(1) (~1 ms Redis) nhưng dính "bài toán celebrity" (1 bài × 50M follower = 50M lượt ghi Redis → trễ nhiều phút và tốn RAM cho user ngủ đông). Fan-out-on-read ghi rẻ nhưng buộc mỗi lượt tải feed phải truy vấn hàng trăm tác giả và merge. Hybrid giữ đọc O(1) cho đồ thị thường đồng thời triệt tiêu hẳn bão ghi của celebrity.',
      },
      {
        question: 'Làm sao giữ bộ nhớ feed cache có giới hạn và xử lý bài đã xóa/unfollow?',
        answer: 'Chỉ lưu `post_id` Snowflake 8 byte (không lưu JSON/ảnh), cắt mỗi list tối đa 200–500 mục, và evict feed của user vắng mặt > 30 ngày (tái tạo lười từ DB khi quay lại). Lúc hydrate, các bài đã xóa hoặc tác giả bị mute được lọc bỏ sạch mà không phải sửa hàng triệu list fan-out.',
      },
    ],
    hint: 'Chỉ lưu post ID siêu nhỏ trong Redis feed, hydrate riêng, và chuyển celebrity sang kéo khi đọc (pull-on-read).',
    edgeCases: [
      'Người dùng ngủ đông 6 tháng quay lại với cache Redis trống rỗng',
      'Vừa follow tài khoản mới nhưng kỳ vọng thấy bài cũ của họ ngay (backfill hoặc đọc hợp nhất)',
      'Bài viết đã xóa hoặc bị chặn vẫn nằm trong feed list cho tới khi bước hydrate lọc bỏ',
    ],
  },

  // ================= WEEK 6: Partitioning & Replication (D35..D41) =================
  'sd-w6-replication-topologies': {
    prompt: 'Chọn mô hình nhân bản phù hợp nhất (Single-Leader, Multi-Leader hay Leaderless) cho: (1) sổ cái ngân hàng, (2) ứng dụng ghi chú cộng tác toàn cầu có chế độ offline, và (3) kho giỏ hàng độ sẵn sàng cực cao.',
    functionalRequirements: [
      'Sổ cái: chống chi tiêu đúp và giữ thứ tự tuần tự nghiêm ngặt cho mọi giao dịch ghi nợ.',
      'Ứng dụng ghi chú: chấp nhận chỉnh sửa cục bộ ở EU/US/APAC và khi offline không bị chặn.',
      'Giỏ hàng: luôn ghi được ngay cả khi 1 hoặc 2 node lưu trữ bị sập.',
    ],
    nonFunctionalRequirements: [
      'Sổ cái có RPO = 0 khi mất một máy đơn lẻ với nhất quán mạnh.',
      'Độ trễ ghi cục bộ của ứng dụng ghi chú < 50 ms giữa các châu lục.',
      'Độ sẵn sàng giỏ hàng >= 99,99% với độ bền quorum cấu hình được.',
    ],
    estimation: 'RTT liên lục địa (US↔EU) ≈ 80–120 ms. Lệnh ghi Single-Leader từ EU về US tốn +100 ms RTT mỗi commit; mô hình Multi-Leader hoặc quorum cục bộ phản hồi < 10 ms tại vùng rồi đồng bộ nền.',
    highLevelDesign: [
      'Triển khai Single-Leader (bán đồng bộ: 1 standby sync + các replica async) cho sổ cái để một primary tuần tự hóa mọi transaction với RPO ≈ 0.',
      'Triển khai Multi-Leader (mỗi region một leader) cho ứng dụng ghi chú để ghi cục bộ/offline tức thì và đồng bộ delta kèm xử lý xung đột bất đồng bộ.',
      'Triển khai Leaderless quorum (`N=3, W=2, R=2`) cho giỏ hàng để bất kỳ node khỏe nào cũng nhận đọc/ghi mà không dừng chờ failover leader.',
      'Thiết kế rõ quy tắc giải quyết xung đột tại mọi nơi có nhiều node cùng nhận ghi (CRDT/OT cho ghi chú; union merge theo item ID cho giỏ hàng).',
    ],
    deepDives: [
      {
        question: 'Nguy hiểm lớn nhất của nhân bản đồng bộ (synchronous) tới *tất cả* follower là gì?',
        answer: 'Độ sẵn sàng ghi bị kéo tụt bằng node yếu nhất: chỉ cần 1 follower bị khựng vì GC pause, lỗi đĩa hay đứt mạng là mọi lượt ghi toàn hệ thống đứng hình. Bán đồng bộ (semi-sync: đợi đúng 1 trong N standby) vừa bảo đảm độ bền vừa không mất độ sẵn sàng.',
      },
      {
        question: 'Vì sao Multi-Leader làm phức tạp `AUTO_INCREMENT` và ràng buộc UNIQUE?',
        answer: 'Hai leader ở hai region có thể cùng chấp nhận `email="a@b.com"` hoặc cấp trùng ID tự tăng trước khi kịp đồng bộ. Khắc phục bằng step/Snowflake chia theo region và tránh ràng buộc unique xuyên vùng nếu không đồng bộ hóa.',
      },
    ],
    hint: 'Gắn chặt từng mô hình nhân bản với cách xử lý xung đột ghi và RTT xuyên lục địa.',
    edgeCases: [
      'Split-brain sau khi failover leader vội vàng thiếu cơ chế fencing',
      'Xung đột xóa vs sửa đồng thời trong multi-leader (cần tombstone)',
      'Network partition bất đối xứng cô lập một replica trong cụm leaderless',
    ],
  },
  'sd-w6-read-replicas-lag': {
    prompt: 'Một ứng dụng mạng xã hội chạy Postgres thêm 4 async read replica để giảm tải đọc, khiến người dùng phàn nàn vừa sửa bio F5 lại biến mất và comment trả lời hiện trước comment cha.',
    functionalRequirements: [
      'Đảm bảo người dùng luôn thấy chỉnh sửa hồ sơ của chính mình ngay sau khi lưu (read-your-writes).',
      'Ngăn người dùng F5 bị nhảy ngược từ dữ liệu mới về dữ liệu cũ (monotonic reads).',
      'Giữ thứ tự nhân quả để reply không bao giờ hiển thị thiếu comment cha (consistent prefix reads).',
    ],
    nonFunctionalRequirements: [
      'Giữ >= 85% tổng lưu lượng đọc được phục vụ bởi read replicas.',
      'Chịu được đỉnh replica lag (5–10s khi chạy ghi theo lô) mà không gây lỗi hiển thị.',
      'Chi phí kiểm tra metadata định tuyến replica < 2 ms.',
    ],
    estimation: 'Tổng đọc: 40.000 QPS; ghi: 2.000 QPS. Chỉ định tuyến cửa sổ sau ghi (~5s) của chính user đó về primary chiếm khoảng ~1.000 QPS phụ thêm (2,5% lượt đọc), vẫn giữ 97,5% trên replicas.',
    highLevelDesign: [
      'Thực thi **Read-your-writes** bằng cách hướng lượt đọc dữ liệu của chính tác giả về primary khi `now - last_write_ts < 10s`, hoặc chuẩn xác hơn là khi `replica.replay_lsn < user.write_lsn`.',
      'Thực thi **Monotonic reads** bằng sticky routing (`hash(user_id) % replicas`) để các lần F5 liên tiếp không nhảy từ replica mới sang replica trễ.',
      'Sửa **Consistent prefix reads** bằng cách giữ bài cha và reply nằm chung trên cùng một shard database (nhóm nhân quả) thay vì tản ra nhiều primary độc lập.',
      'Đưa chỉ số lag (`pg_wal_lsn_diff`) lên tầng proxy để tự động rút các replica bị trễ vượt ngưỡng SLO (vd 5s).',
    ],
    deepDives: [
      {
        question: 'So sánh định tuyến theo cửa sổ thời gian với định tuyến theo watermark LSN.',
        answer: 'Cửa sổ thời gian cứng ("đọc primary trong 5s sau khi ghi") dễ làm nhưng gãy âm thầm nếu replica lag lên 15s. So sánh thực tế WAL LSN (`replay_lsn >= client.write_lsn`) luôn chính xác bất kể độ trễ tăng đột ngột — chỉ đọc primary cho tới khi replica thực sự bắt kịp.',
      },
      {
        question: 'Tại sao sticky routing vẫn có thể vỡ khi một replica bị sập?',
        answer: 'Nếu replica #2 chết và user bị chuyển sang replica #3 đang trễ nhẹ hơn #2, user có thể thấy dữ liệu cũ đi một nhịp trong lúc failover. Consistent hashing thu hẹp phạm vi bị ảnh hưởng, kết hợp LSN tối thiểu phía client sẽ chặn hoàn toàn bước nhảy lùi.',
      },
    ],
    hint: 'Gọi đúng tên cả ba bất thường lag kinh điển trong DDIA: read-your-writes, monotonic reads và consistent prefix reads.',
    edgeCases: [
      'User sửa bio trên điện thoại rồi mở laptop F5 ngay (read-your-writes đa thiết bị)',
      'Migration cập nhật hàng loạt đẩy replica lag từ 20 ms vọt lên 30 giây',
      'Một replica quá trễ bị rút ra khiến tải đổ dồn làm quá tải các replica còn lại',
    ],
  },
  'sd-w6-sharding-strategies': {
    prompt: 'Thiết kế chiến lược sharding cho database B2B SaaS chứa log sự kiện và đơn hàng quy mô 100 TB qua 50.000 tenant — trong đó 3 khách hàng enterprise khổng lồ chiếm tới 45% lượng ghi.',
    functionalRequirements: [
      'Nhận sự kiện liên tục và truy vấn nhanh "mọi sự kiện của tenant X trong 7 ngày qua".',
      'Tránh transaction xuyên shard cho thao tác đơn hàng trong phạm vi một tenant.',
      'Ngăn khách hàng enterprise khổng lồ làm chậm các tenant nhỏ (noisy neighbor).',
    ],
    nonFunctionalRequirements: [
      'Giữ mỗi shard dưới 2 TB dung lượng và dưới 65% CPU.',
      'Độ trễ truy vấn khoảng thời gian của 1 tenant P99 < 80 ms.',
      'Hỗ trợ chuyển tenant enterprise mới lên cụm riêng mà không downtime.',
    ],
    estimation: '100 TB ÷ 2 TB/shard = 50 logical shard (chọn 64 shard để dễ chia lũy thừa 2). Ở 100K writes/giây, 3 tenant khổng lồ tạo 45K writes/s (15K/tenant) — vượt ngân sách 1 shard thường (~2K write/s) tới 7×.',
    highLevelDesign: [
      'Loại bỏ pure range sharding theo `created_at` (mọi write dồn vào shard cuối) và pure hash theo `order_id` (truy vấn tenant phải scatter-gather 64 shard).',
      'Áp dụng **directory-routed + composite sharding**: tenant nhỏ băm `hash(tenant_id) % 64` vào cụm dùng chung nhưng vẫn gom cùng tenant trên 1 shard.',
      'Cô lập 3 tenant enterprise lên cụm shard riêng thông qua bảng ánh xạ directory được cache.',
      'Bên trong cụm enterprise, gắn salt vào partition key (`tenant_id#0..7`) để chia ghi ra 8 sub-shard; khi đọc khoảng thời gian thì fan-out song song 8 shard.',
      'Dùng local secondary index cho truy vấn theo tenant và phi chuẩn hóa (denormalize) để tránh join xuyên shard.',
    ],
    deepDives: [
      {
        question: 'So sánh Local vs Global Secondary Index trên bảng đã sharding.',
        answer: 'Local index (document-partitioned) nằm ngay trong từng shard — ghi nhanh và đơn giản, nhưng tra cứu không theo shard key (vd `customer_email`) phải scatter-gather đủ 64 shard. Global index (term-partitioned) chỉ đọc 1 shard, đổi lại việc cập nhật bất đồng bộ xuyên shard phức tạp hơn.',
      },
      {
        question: 'Tại sao bảng directory lookup tạo thêm một yêu cầu độ sẵn sàng mới?',
        answer: 'Mọi request đều cần tra tenant thuộc shard nào nên directory nằm trên đường găng. Cần nhân bản mạnh, giữ dữ liệu siêu nhỏ (50K dòng ≈ 4 MB — ôm trọn trong RAM của mỗi router/app!), và đẩy cập nhật qua watch từ etcd.',
      },
    ],
    hint: 'Một shard key hiếm khi tự cân nổi whale tenant — hãy ghép cô lập bằng directory với key salting.',
    edgeCases: [
      'Tenant nhỏ bất ngờ tăng trưởng nóng và cần tách khỏi cụm chung sang cụm riêng',
      'Truy vấn khoảng thời gian xuyên nhiều bucket đã salt cần k-way merge sort',
      'Yêu cầu xóa tenant (GDPR) phải quét sạch cả shard riêng lẫn bản backup',
    ],
  },
  'sd-w6-consistent-hashing': {
    prompt: 'Thay thế router cache dùng `hash(key) % N` phục vụ 10M key trên 12 node Redis bằng Consistent Hashing để thêm/bớt node và hỗ trợ máy có dung lượng RAM khác nhau mượt mà.',
    functionalRequirements: [
      'Ánh xạ bất kỳ key cache nào một cách tất định tới node chủ (và N-1 node sao lưu).',
      'Hỗ trợ thêm/bớt một node cache mà chỉ phải di chuyển ~1/N lượng key.',
      'Cho phép máy chủ có RAM gấp đôi tự động nhận lượng key gấp đôi.',
    ],
    nonFunctionalRequirements: [
      'Độ lệch chuẩn phân bố key giữa các node đồng cấu hình < 10%.',
      'Thời gian tra cứu routing < 50 micro-giây (tìm kiếm nhị phân O(log V) trên RAM).',
      'Khi 1 node sập, rải đều traffic cứu hộ ra toàn bộ các node sống còn lại thay vì 1 hàng xóm.',
    ],
    estimation: '12 node × 150 vnodes = 1.800 mục đã sắp xếp trên vòng (~30 KB RAM). Binary search chỉ tốn <= 11 phép so sánh (< 1 µs). Thêm node #13 chỉ chuyển ~1/13 ≈ 7,7% key (~770K key) thay vì 92,3% như chia dư.',
    highLevelDesign: [
      'Dùng hàm băm nhanh và phân bố đều không mật mã (MurmurHash3 hoặc xxHash32) ánh xạ cả key lẫn `nodeId#vnodeIdx` lên vòng `[0, 2^32 - 1]`.',
      'Gán 100–200 virtual node cho mỗi máy vật lý (tỉ lệ thuận với trọng số RAM: máy mạnh gấp đôi nhận 300 vnodes).',
      'Lưu vòng dưới dạng mảng song song đã sort trên mọi router/client và tra bằng binary search (`O(log V)`).',
      'Khi nhân bản `N=3`, đi theo chiều kim đồng hồ và chọn 3 **máy vật lý khác nhau** (bỏ qua vnode trùng chủ).',
      'Đồng bộ thay đổi topology của vòng bằng gossip protocol hoặc etcd watch kèm version tăng dần.',
    ],
    deepDives: [
      {
        question: 'So sánh Consistent Hashing có Vnodes với Rendezvous Hashing (HRW) và Jump Hash.',
        answer: 'Vnode ring hỗ trợ thêm/bớt bất kỳ node nào, gán trọng số linh hoạt và tra cứu O(log V) với ~30 KB bộ nhớ. Rendezvous hashing chấm điểm mọi cặp `(key, node)` (O(N), không cần lưu ring, chia trọng số cực gọn) — rất hợp khi N nhỏ (< 50). Jump Hash tốn 0 RAM và cực cân bằng nhưng chỉ thêm/bớt được node đánh số *cuối cùng*.',
      },
      {
        question: 'Vì sao virtual nodes ngăn được hiệu ứng sụp đổ dây chuyền (domino) khi một host chết?',
        answer: 'Không có vnodes, node B chết sẽ dồn 100% tải sang đúng 1 hàng xóm C khiến C sập theo. Với 150 vnodes rải khắp vòng, tải của node B được chia nhỏ thành 150 lát mỏng san đều lên cả 11 máy còn lại (~9% tải tăng thêm mỗi máy).',
      },
    ],
    hint: 'Luôn bỏ qua các vnode trùng máy vật lý khi chọn tập replica owner trên vòng băm.',
    edgeCases: [
      'Hai vnode của cùng 1 máy nằm sát nhau theo chiều kim đồng hồ làm mất cách ly lỗi nếu chọn ngây thơ',
      'Cần nhảy qua các máy chung rack/AZ để bảo đảm chịu lỗi vùng',
      'GC pause chớp nhoáng làm router chao đảo chuyển key qua lại liên tục nếu thiếu ngưỡng chờ (hysteresis)',
    ],
  },
  'sd-w6-quorums-hinted-handoff': {
    prompt: 'Cấu hình và truy vết quorum đọc/ghi `(N, R, W)`, sloppy quorum, hinted handoff, read repair và Merkle-tree anti-entropy cho kho session & giỏ hàng phân tán 3 replica.',
    functionalRequirements: [
      'Cho phép client điều chỉnh độ trễ đọc so với độ tươi dữ liệu theo từng keyspace qua `(N, R, W)`.',
      'Vẫn chấp nhận ghi giỏ hàng ngay cả khi 2 trong 3 replica chính mất kết nối.',
      'Tự động đồng bộ và chữa lành các bản sao khi node lỗi khôi phục.',
    ],
    nonFunctionalRequirements: [
      'Đặt quorum giao nhau chặt (`R + W > N`) cho lượt đọc bước thanh toán.',
      'Độ sẵn sàng ghi >= 99,99% ngay cả khi gián đoạn một AZ.',
      'Tối thiểu hóa băng thông mạng nền khi đối chiếu đồng bộ replica.',
    ],
    estimation: '10M key × 1 KB = 10 GB mỗi shard. So sánh thô 10 GB giữa 3 replica ngốn 20 GB mạng; một cây Merkle sâu 10 mức (1.024 lá × 32B hash ≈ 64 KB) phát hiện đúng các dải key lệch chỉ trong vài mili-giây.',
    highLevelDesign: [
      'Nhân bản mỗi key lên `N=3` máy vật lý đầu tiên theo chiều kim đồng hồ nằm ở các vùng lỗi khác nhau.',
      'Coordinator fan-out ghi song song và trả OK khi đủ `W` ACK; đọc fan-out tới `R` replica và trả version mới nhất (hoặc các phiên bản xung đột).',
      'Bật **sloppy quorum + hinted handoff** cho giỏ hàng always-on: nếu replica chính B chết, node dự phòng D tạm nhận ghi gắn nhãn `hint=B` và trả lại khi B sống lại.',
      'Chạy **read repair** khi thao tác đọc phát hiện một replica giữ version cũ hơn các node còn lại.',
      'Lập lịch **Merkle-tree anti-entropy** định kỳ để vá các sai lệch âm thầm hoặc hint bị rơi sau sự cố kéo dài.',
    ],
    deepDives: [
      {
        question: 'Tại sao `R + W > N` vẫn KHÔNG đảm bảo tính linearizable tuyệt đối?',
        answer: 'Bốn khe hở: (1) sloppy quorum ghi sang node dự phòng ngoài tập gốc; (2) ghi đồng thời từ hai coordinator xen kẽ khi replica chưa đồng nhất; (3) lượt ghi thất bại (chỉ kịp ghi 1 < W node) vẫn tồn tại và có thể lộ ra ở lần đọc sau; (4) đồng hồ vật lý lệch khi dùng LWW khiến bản ghi mới hơn bị ghi đè.',
      },
      {
        question: 'Điều gì xảy ra nếu node giữ hinted handoff bị đầy ổ đĩa trong đợt outage kéo dài nhiều ngày?',
        answer: 'Phải đặt trần TTL (vd 3–24 giờ) và giới hạn dung lượng đĩa cho hàng đợi hint; nếu node chết lâu hơn cửa sổ hint, bỏ hint cũ và để luồng Merkle-tree anti-entropy đồng bộ lại toàn diện khi node quay về.',
      },
    ],
    hint: 'Tách bạch cơ chế tự lành đường nóng (read repair, hinted handoff) với đối chiếu toàn vẹn nền (Merkle tree).',
    edgeCases: [
      'Key đã xóa sống lại ("zombie delete") nếu tombstone hết hạn trước khi node offline hồi phục',
      'Coordinator sập sau khi mới ghi 1/3 replica (chưa đạt W=2) để lại bản ghi dở dang',
      'Network partition chia 3 replica thành 1 vs 2 và cả hai bên đều bật sloppy quorum',
    ],
  },
  'sd-w6-resharding-rebalancing': {
    prompt: 'Lên kế hoạch migration không downtime mở rộng cụm MySQL 4 shard đang chạy thật (8 TB tổng, 12.000 QPS) lên 8 shard mà không làm rơi đơn hàng hay lệch dữ liệu đọc.',
    functionalRequirements: [
      'Tách đôi mỗi shard 2 TB đang quá tải thành hai shard 1 TB trong khi traffic thật vẫn chạy.',
      'Bảo đảm không mất lượt ghi và không trùng bản ghi đơn hàng khi chuyển đổi.',
      'Có công tắc rollback tức thì nếu độ trễ hoặc tỉ lệ lỗi xấu đi sau cutover.',
    ],
    nonFunctionalRequirements: [
      'Không có thời gian ngừng ghi theo kế hoạch (hoặc chặn ghi < 1s nếu thật sự cần).',
      'Tiết lưu I/O backfill để độ trễ truy vấn P99 production chỉ tăng < 10%.',
      'Xác thực khớp 100% dữ liệu giữa shard cũ và mới trước khi đổi traffic.',
    ],
    estimation: 'Backfill 8 TB ở mức tiết lưu 100 MB/giây mỗi shard cũ (4 × 100 = 400 MB/s tổng) mất 8.000.000 ÷ 400 ≈ 5,5 giờ — gọn gàng trong cửa sổ tải thấp mà không làm nghẽn ổ đĩa.',
    highLevelDesign: [
      'Ánh xạ dữ liệu vào **logical slots cố định** (vd 1.024 slot hoặc Vitess keyspace) tách rời khỏi máy vật lý để chuyển quyền sở hữu gọn mà không băm lại từng key.',
      'Bật **CDC/binlog streaming** từ shard cũ sang hai shard đích trước khi bắt đầu backfill lịch sử để không sót bất kỳ write sống nào.',
      'Chạy **worker backfill có tiết lưu** theo từng dải primary key bằng UPSERT idempotent, tự động tạm dừng nếu replica lag nguồn > 1s.',
      'Chạy **shadow read & đối chiếu checksum** liên tục giữa shard cũ và mới cho tới khi đạt 0 sai lệch trong 24 giờ.',
      'Đổ traffic đọc dần (1% → 100%), fence ghi chớp nhoáng (< 1s) để lật primary shard map, và giữ reverse CDC sẵn sàng rollback.',
    ],
    deepDives: [
      {
        question: 'Tại sao nên ưu tiên CDC/binlog streaming thay vì dual-write ở code ứng dụng?',
        answer: 'Dual-write ở app dễ dính lỗi ghi nửa vời (ghi thành công shard cũ nhưng timeout shard mới), bắt sửa mọi service, và làm rối thứ tự các cập nhật đồng thời. Binlog/CDC giữ nguyên thứ tự commit thật của primary và duy trì một nguồn sự thật duy nhất tới phút cutover.',
      },
      {
        question: 'So sánh Fixed Partitions (16.384 slot kiểu Redis Cluster) với Dynamic Range Splitting.',
        answer: 'Fixed partitions cấp sẵn nhiều mảnh ảo ngay từ đầu — vận hành dễ hiểu, dễ dự đoán khi scale (miễn số slot chọn ban đầu đủ rộng). Dynamic splitting tự bẻ ranh giới theo dung lượng/tải — linh hoạt không cần tính trước nhưng phối hợp và chống split-storm phức tạp hơn.',
      },
    ],
    hint: 'Nhớ đúng 5 bước an toàn: bắt luồng live → backfill → đối chiếu khớp → tăng dần đọc → lật quyền ghi nguyên tử.',
    edgeCases: [
      'Lệnh DELETE xảy ra trước khi backfill tới dòng cũ có thể làm sống lại dòng đã xóa nếu UPSERT ngây thơ',
      'Backfill vắt kiệt IOPS SSD làm vọt tail latency production',
      'Rollback sau khi đã lật write bắt buộc phải có reverse CDC để không mất đơn vừa ghi',
    ],
  },
  'sd-w6-distributed-kv-store': {
    prompt: 'Thiết kế kho Key-Value phân tán độ sẵn sàng cao, mở rộng ngang (`put(key, value)` / `get(key)`) theo phong cách Amazon Dynamo và Cassandra, lưu hàng terabyte dữ liệu.',
    functionalRequirements: [
      'Hỗ trợ `put(key, value, context)` và `get(key)` với giá trị nhị phân/JSON tới 1 MB.',
      'Hỗ trợ điều chỉnh mức nhất quán linh hoạt theo từng request hoặc namespace (`N`, `R`, `W`).',
      'Phát hiện và trả về các phiên bản ghi đồng thời xung đột để ứng dụng hoặc chính sách tự gộp.',
    ],
    nonFunctionalRequirements: [
      'Độ sẵn sàng cao (luôn ghi được khi hỏng node/rack) theo hướng AP / sloppy quorum.',
      'Độ trễ đọc/ghi P99 < 20 ms nội vùng ở 100K ops/giây.',
      'Mở rộng tuyến tính lên quy mô petabyte chỉ bằng cách thêm máy commodity.',
    ],
    estimation: '100 TB dữ liệu × hệ số nhân bản N=3 = 300 TB thô. Dùng ổ NVMe 4 TB (chạy an toàn 70% = 2,8 TB khả dụng) → ~108 node. Ở 100K ops/s × 4 KB TB = 400 MB/s toàn cụm (~4 MB/s mỗi node).',
    highLevelDesign: [
      'Phân mảnh key bằng **Consistent Hash Ring + vnodes** (vd 150 vnodes/máy) và nhân bản sang `N=3` máy vật lý khác rack/AZ.',
      'Quản lý thành viên cụm và phát hiện lỗi phi tập trung bằng **Gossip protocol** (trao đổi heartbeat mỗi giây, không có SPOF).',
      'Xử lý `put`/`get` qua bất kỳ node coordinator stateless nào bằng quorum `(N, R, W)`, **sloppy quorum** và **hinted handoff** khi node chính chết.',
      'Theo dõi nhân quả bằng **vector clocks** (hoặc dotted version vectors): trả sibling versions khi xung đột để app merge, hoặc bật chế độ LWW.',
      'Trên mỗi node lưu trữ, dùng động cơ **LSM-tree** (Commit Log/WAL → MemTable RAM → SSTables đã sort + Bloom filter + compaction nền).',
      'Chữa lành sai lệch liên tục bằng **read repair** trên đường nóng và **Merkle-tree anti-entropy** ở nền.',
    ],
    deepDives: [
      {
        question: 'Tại sao storage node kiểu Dynamo/Cassandra chuộng LSM-Tree hơn B-Tree?',
        answer: 'Hệ KV tải ghi nặng tận dụng tối đa LSM-Tree: mọi `put` đều ghi nối tiếp vào Commit Log và chèn vào MemTable trên RAM (không tốn random disk seek). SSTable bất biến được xả tuần tự và gộp nền. Đường đọc vẫn nhanh nhờ Bloom filter bỏ qua nhanh các SSTable không chứa key.',
      },
      {
        question: 'Làm sao xóa key an toàn khi replica có thể mất mạng nhiều giờ?',
        answer: 'Không xóa vật lý ngay: ghi một dấu **tombstone** được nhân bản kèm version clock. Nếu xóa ngay, node offline quay lại thấy thiếu key sẽ làm sống lại bản cũ trong lúc anti-entropy. Phải giữ tombstone qua thời gian chờ outage tối đa (`gc_grace_seconds`, vd 10 ngày) rồi compaction mới dọn sạch.',
      },
    ],
    hint: 'Trình bày từ dưới lên hoặc theo trục: phân mảnh → nhân bản → quorum → phát hiện xung đột → tự lành → LSM engine.',
    edgeCases: [
      'Vector clock phình to không giới hạn nếu hàng nghìn client ID sửa chung 1 key (dùng actor ID cấp server / cắt tỉa)',
      'Tombstone chất đống làm chậm scan cho tới khi compaction hoàn tất',
      'Node vừa sống lại đồng bộ Merkle quá gắt làm nghẽn băng thông cụm nếu không throttle',
    ],
  },

  // ================= WEEK 7: Async Processing & Messaging (D42..D48) =================
  'sd-w7-queue-vs-log': {
    prompt: 'Chọn giữa Work Queue (SQS/RabbitMQ) và Partitioned Log (Kafka) cho: (1) xuất hóa đơn PDF bất đồng bộ, (2) thu thập clickstream cho analytics + ML + fraud, và (3) gửi nhắc giỏ hàng bỏ quên sau 30 phút.',
    functionalRequirements: [
      'Hóa đơn PDF: chạy mỗi job một lần trên nhóm worker co giãn và xóa sau khi xong.',
      'Clickstream: phát cùng một sự kiện cho 4 team độc lập kèm khả năng replay 14 ngày.',
      'Nhắc giỏ hàng: hẹn giờ phát message theo độ trễ riêng cho từng giỏ.',
    ],
    nonFunctionalRequirements: [
      'Clickstream chịu tải 200.000 sự kiện/giây và giữ thứ tự theo từng user.',
      'Worker PDF tự co giãn từ 2 đến 50 pod theo độ sâu hàng đợi.',
      'Tối giản chi phí vận hành ở những luồng không cần streaming phức tạp.',
    ],
    estimation: 'Clickstream: 200K sự kiện/s × 500B = 100 MB/s ≈ 8,6 TB/ngày. Giữ 14 ngày × RF=3 ≈ 360 TB đĩa (đẩy segment cũ sang Object Storage!). Job PDF: 50K/ngày (~0,6/s) — quá nhẹ nhàng cho SQS.',
    highLevelDesign: [
      'Chọn SQS (kèm visibility timeout + DLQ) cho job hóa đơn PDF vì các tác vụ độc lập, dùng xong bỏ, không cần replay.',
      'Chọn Kafka cho clickstream để producer phát một lần còn 4 consumer group tự giữ offset riêng và replay thoải mái 14 ngày.',
      'Chọn delay queue (SQS delay hoặc lịch DB/Redis ZSET) cho nhắc giỏ hàng vì Kafka log không hỗ trợ tốt việc trễ tùy ý từng message.',
      'Cấp sẵn 32 partitions cho topic clickstream (key=`user_id`) để đảm bảo thứ tự phiên và mở rộng song song.',
    ],
    deepDives: [
      {
        question: 'Tại sao Kafka đạt thông lượng cao hơn hẳn message queue truyền thống?',
        answer: 'Kafka lưu trữ dạng append-only sequential disk log, tận dụng OS page cache + zero-copy `sendfile()` bắn thẳng ra socket mạng, gom lô message, và đẩy việc theo dõi offset về phía consumer thay vì xóa ngẫu nhiên từng message trên đĩa.',
      },
      {
        question: 'Có dùng SQS FIFO thay Kafka được không nếu chỉ cần giữ thứ tự?',
        answer: 'SQS FIFO giữ thứ tự theo message group và không tốn công vận hành, rất hợp ở lưu lượng vừa phải. Nhưng một khi cần nhiều nhóm subscriber đọc độc lập, log compaction hay replay 7–30 ngày thì Kafka vượt trội hoàn toàn.',
      },
    ],
    hint: 'Hỏi đúng hai câu chẩn đoán: "Có nhiều team cùng đọc/replay không?" và "Có cần delay/priority từng message không?"',
    edgeCases: [
      'Một job render PDF chậm vượt visibility timeout của SQS bị worker thứ hai bốc trùng',
      'Team ML mới gia nhập yêu cầu replay lại 10 ngày lịch sử clickstream',
      'Một `user_id` dạng bot/celebrity làm lệch tải đúng một partition Kafka',
    ],
  },
  'sd-w7-delivery-idempotency': {
    prompt: 'Khắc phục microservice tích điểm thưởng đọc sự kiện Kafka `order.completed`, nơi việc restart pod và timeout mạng thỉnh thoảng cộng đúp điểm hoặc bỏ sót thưởng.',
    functionalRequirements: [
      'Cộng điểm thưởng cho mỗi đơn hàng hoàn tất đúng một lần trên sổ cái nghiệp vụ.',
      'Chịu được Kafka rebalance, retry trùng từ producer và crash giữa chừng của consumer.',
      'Giữ khả năng kiểm toán liên kết từng giao dịch điểm về đúng `event_id` gốc.',
    ],
    nonFunctionalRequirements: [
      'Tuyệt đối không làm rơi điểm thưởng khi broker/consumer restart.',
      'Tuyệt đối không cộng đúp điểm khi redelivery hoặc nhiều worker chạy song song.',
      'Độ trễ xử lý P99 < 100 ms mỗi sự kiện.',
    ],
    estimation: '1.000 đơn hoàn tất/giây = 86,4M sự kiện/ngày. Bảng `(event_id 16B + ts 8B)` lưu 30 ngày ≈ 2,6B dòng (~100 GB index) — partition theo ngày để drop nhanh dữ liệu cũ.',
    highLevelDesign: [
      'Tắt auto-commit (`enable.auto.commit=false`) để offset không bao giờ tiến lên trước khi dữ liệu đã lưu bền vững (sửa lỗi at-most-once làm rơi điểm).',
      'Áp ràng buộc `UNIQUE(event_id)` ngay trên bảng `points_ledger` trong CÙNG transaction ACID với thao tác cộng `user_balances`.',
      'Chỉ commit Kafka offset **sau khi** DB transaction thành công (at-least-once + DB idempotent = hiệu ứng nghiệp vụ exactly-once).',
      'Partition `points_ledger` / `processed_events` theo ngày để dọn dữ liệu bằng lệnh DROP partition thay vì DELETE gây nặng vacuum.',
    ],
    deepDives: [
      {
        question: 'Tại sao không kiểm tra `event_id` bằng Redis `SETNX` trước khi cập nhật Postgres?',
        answer: 'Dùng Redis + Postgres tách rời lại sinh cửa sổ dual-write! Nếu pod crash sau khi `SETNX` thành công nhưng trước khi Postgres commit, lần retry thấy key đã có trong Redis và bỏ qua cộng điểm vĩnh viễn. Đặt khóa dedup trong **cùng transaction Postgres** bảo đảm nguyên tử.',
      },
      {
        question: 'Khi nào `at-most-once` lại là lựa chọn đúng đắn?',
        answer: 'Với dữ liệu telemetry khối lượng lớn không mang tính tài chính (số liệu hover UI, debug log, CPU lấy mẫu) nơi mất 0,01% bản ghi khi restart rẻ hơn nhiều so với chi phí dedup giao dịch.',
      },
    ],
    hint: 'Tuyệt đối không tách bước kiểm tra trùng lặp và bước cập nhật trạng thái ra hai database khác nhau.',
    edgeCases: [
      'Producer retry trước khi nhận ACK và sinh hai `event_id` khác nhau cho cùng `order_id` (nên khóa unique theo `order_id` + loại hành động!)',
      'Auto-commit chạy nền trong khi batch chậm chưa xong làm mất sự kiện khi crash',
      'Gọi webhook đối tác ngoài không có transaction — phải truyền kèm `Idempotency-Key` tất định',
    ],
  },
  'sd-w7-partitions-consumer-groups': {
    prompt: 'Thiết kế phân mảnh topic Kafka, cách chọn key và topology consumer group cho luồng vòng đời đơn hàng sao cho `CREATED → PAID → SHIPPED → DELIVERED` không bao giờ đến sai thứ tự theo từng đơn.',
    functionalRequirements: [
      'Đảm bảo thứ tự chuyển trạng thái nghiêm ngặt cho từng `order_id`.',
      'Giao sự kiện độc lập cho Kho, Thanh toán, Thông báo và Analytics.',
      'Mở rộng ngang consumer dễ dàng khi tải checkout tăng 5× dịp lễ.',
    ],
    nonFunctionalRequirements: [
      'Thông lượng nhập đỉnh: 50.000 sự kiện/giây (~50 MB/giây).',
      'Độ trễ xử lý đầu-cuối (lag) < 2 giây lúc cao điểm.',
      'Không gây đóng băng toàn cục khi một pod consumer deploy hoặc restart.',
    ],
    estimation: 'Nếu 1 consumer xử lý 2.000 msg/s (I/O bound), 50.000 msg/s cần tối thiểu 25 consumer. Cấp dư partition lên **64** (khoảng thở 2,5× tới 128K msg/s) để không phải repartition sớm.',
    highLevelDesign: [
      'Chọn `order_id` làm Kafka partition key để mọi sự kiện của cùng đơn hàng đi nối tiếp vào đúng một partition.',
      'Tạo sẵn 64 partitions để mỗi consumer group độc lập co giãn tối đa tới 64 pod song song.',
      'Cấu hình producer `acks=all` kèm `min.insync.replicas=2` để sự kiện đã xác nhận không mất khi sập broker.',
      'Dùng `CooperativeStickyAssignor` để các đợt rolling deploy chỉ chuyển giao tối thiểu partition thay vì dừng toàn bộ 64.',
      'Tách nhóm Analytics chậm sang consumer group riêng để backfill không bao giờ ảnh hưởng Kho hay Thông báo.',
    ],
    deepDives: [
      {
        question: 'Tại sao tăng số partition về sau lại làm hỏng đảm bảo thứ tự?',
        answer: 'Partitioner mặc định tính `hash(key) % num_partitions`. Khi đổi từ 16 sang 32, sự kiện mới của một `order_id` cũ sẽ bay sang partition khác trong khi sự kiện cũ vẫn nằm ở partition cũ — gây đảo thứ tự cho tới khi cạn backlog. Hãy dự phòng số partition hợp lý từ đầu.',
      },
      {
        question: 'Nếu một consumer mở thread pool nội bộ để chạy nhanh hơn thì có rủi ro gì?',
        answer: 'Chia ngẫu nhiên message trong cùng partition sang nhiều thread sẽ phá thứ tự VÀ làm hỏng offset commit (commit offset 105 khi offset 102 lỗi sẽ làm mất 102). Hoặc giữ xử lý đơn luồng mỗi partition, hoặc hash queue nội bộ theo `order_id` và chỉ commit offset liên tiếp nhỏ nhất đã xong.',
      },
    ],
    hint: 'Tính số partition từ tải đỉnh tương lai ÷ tốc độ 1 consumer, và nhớ `số pod tối đa == số partition`.',
    edgeCases: [
      'Team kéo lên 80 pod cho topic 64 partition → 16 pod ngồi chơi hoàn toàn',
      'Query DB chậm trong vòng lặp poll vượt `max.poll.interval.ms` gây bão rebalance',
      'Một đơn hàng B2B phát 100K sự kiện chung 1 key làm nghẽn cục bộ 1 partition',
    ],
  },
  'sd-w7-transactional-outbox-cdc': {
    prompt: 'Loại bỏ hoàn toàn lỗi dual-write trong Order Service hiện đang lưu đơn hàng vào PostgreSQL rồi gọi trực tiếp `kafka.produce("order.created")` từ code ứng dụng.',
    functionalRequirements: [
      'Đảm bảo mọi đơn hàng đã commit chắc chắn phát ra sự kiện `order.created`.',
      'Đảm bảo transaction bị rollback TUYỆT ĐỐI không bao giờ phát sự kiện ma.',
      'Giữ nguyên thứ tự commit theo từng `order_id` trên topic Kafka.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ phát sự kiện (từ DB commit → hiện trên Kafka) < 500 ms P99.',
      'Giảm thiểu write amplification và không để bảng outbox phình vô hạn.',
      'Không mất sự kiện dù Order Service crash hoặc Kafka tạm ngưng.',
    ],
    estimation: '2.000 đơn/giây × 1 KB dòng outbox = 2 MB/giây tải WAL (~173 GB/ngày). Partition `outbox_events` theo ngày cho phép `DROP TABLE` tức thì mỗi nửa đêm không nặng VACUUM.',
    highLevelDesign: [
      'Thêm bảng `outbox_events` nằm chung trong đúng database PostgreSQL của bảng `orders`.',
      'Gỡ bỏ lệnh gọi `kafka.produce()` trực tiếp; chèn cả dòng đơn hàng và dòng outbox trong cùng một transaction ACID.',
      'Triển khai Debezium (Kafka Connect) đọc logical replication slot (WAL) của Postgres để đẩy sự kiện vào Kafka với key=`aggregate_id`.',
      'Vì CDC phát tối thiểu một lần (có thể phát lại LSN cuối khi restart), consumer phải khử trùng theo `event_id`.',
      'Partition `outbox_events` theo ngày (hoặc xóa ngay bằng WAL-only) để bảng luôn nhỏ gọn.',
    ],
    deepDives: [
      {
        question: 'So sánh Polling Publisher với WAL-based CDC (Debezium) khi đẩy outbox.',
        answer: 'Polling publisher (`SELECT ... WHERE sent=false LIMIT 500`) dễ dựng nhưng đánh tải liên tục lên DB, độ trễ cao hơn và dễ tranh chấp khóa giữa nhiều poller. CDC đọc WAL lấy thẳng dữ liệu từ log có sẵn của Postgres, trễ dưới 1 giây, không tốn query lên bảng nghiệp vụ và giữ chặt thứ tự commit — đổi lại vận hành Kafka Connect phức tạp hơn.',
      },
      {
        question: 'Chuyện gì xảy ra nếu Kafka sập 2 tiếng trong khi Debezium giữ mở replication slot trên Postgres?',
        answer: 'Postgres buộc giữ toàn bộ file WAL chưa được xác nhận trên đĩa! Nếu thiếu cảnh báo ổ đĩa và giới hạn `max_slot_wal_keep_size`, đĩa Postgres sẽ đầy cứng và làm sập DB chính. Phải giám sát replication-slot lag sát sao.',
      },
    ],
    hint: 'Một commit DB cục bộ + đọc WAL thay thế hoàn toàn mô hình 2PC phân tán mong manh.',
    edgeCases: [
      'Replication slot không được giám sát làm đầy đĩa Postgres khi Kafka ngừng lâu',
      'Debezium restart phát lại vài LSN cuối cùng (consumer bắt buộc phải idempotent)',
      'Đổi schema `payload` làm gãy consumer hạ nguồn nếu thiếu Schema Registry / versioning',
    ],
  },
  'sd-w7-backpressure-dlq': {
    prompt: 'Thiết kế cơ chế chịu lỗi, backpressure và quy trình dead-letter cho dịch vụ bắn webhook từ Kafka tới các endpoint đối tác bên thứ ba không ổn định.',
    functionalRequirements: [
      'Giao webhook tin cậy ngay cả khi endpoint đối tác trả lỗi 503 suốt 15 phút.',
      'Ngăn một đối tác chậm/chết làm tắc nghẽn luồng giao tới các đối tác khỏe.',
      'Cách ly các webhook lỗi vĩnh viễn (400/410) để kiểm tra và replay thủ công.',
    ],
    nonFunctionalRequirements: [
      'Các đối tác khỏe giữ độ trễ giao P99 < 2 giây.',
      'Không tràn bộ nhớ RAM trong pod dispatcher khi tải tăng đột biến.',
      'Cảnh báo on-call trong vòng 5 phút nếu lượng đổ vào DLQ tăng bất thường.',
    ],
    estimation: '10.000 webhook/giây; nếu 5% nhắm vào đối tác chậm timeout 5s, chặn luồng chính sẽ khóa cứng 500 × 5s = 2.500 slot worker ngay lập tức! Retry topic không chặn giúp luồng chính giữ độ trễ dưới 200 ms.',
    highLevelDesign: [
      'Đặt timeout kết nối/đọc chặt (vd connect 2s, read 5s) và giới hạn số worker đồng thời để endpoint chậm không ngốn hết RAM.',
      'Phân loại lỗi rõ ràng: **lỗi vĩnh viễn** (400, 404, 410, sai JSON) chuyển thẳng sang **DLQ**; **lỗi tạm thời** (429, 502/503/504, timeout) đi vào retry.',
      'Dùng **non-blocking retry topics** (`retry-30s`, `retry-2m`, `retry-10m`, `retry-1h`) kèm exponential backoff + full jitter thay vì gọi `sleep()` trên luồng chính.',
      'Áp **circuit breaker theo từng merchant** và trần đồng thời (backpressure) để một đối tác chập chờn không nuốt trọn HTTP pool chung.',
      'Trang bị dashboard DLQ + công cụ replay và autoscale worker dựa trên **consumer lag**.',
    ],
    deepDives: [
      {
        question: 'Tại sao retry bắt buộc phải có random **jitter** kèm exponential backoff?',
        answer: 'Nếu thiếu jitter, 10.000 webhook lỗi cùng lúc tại t=0 sẽ đồng loạt retry ở t=30s, t=120s, t=600s — đánh sập trở lại máy chủ đối tác vừa hồi phục (retry storm). Full jitter rải đều các lần thử lại xuyên suốt cửa sổ chờ.',
      },
      {
        question: 'Đánh đổi của non-blocking retry topics là gì?',
        answer: 'Sự kiện đẩy sang `retry-30s` có thể hoàn tất *sau* sự kiện mới hơn ở topic chính, làm lỏng thứ tự tuyệt đối theo key. Nếu thứ tự quan trọng (vd `paid` trước `refunded`), hãy đính kèm `version`/timestamp vào payload để đối tác tự bỏ qua bản tin cũ.',
      },
    ],
    hint: 'Tuyệt đối đừng gọi `sleep()` bên trong consumer của một partition Kafka — đẩy ngay sang làn retry riêng.',
    edgeCases: [
      'Đối tác trả 429 kèm header `Retry-After` dài hơn mức chờ mặc định',
      'Webhook đến ngược thứ tự sau retry (`shipped` đến trước `paid`)',
      'Replay DLQ vô tình bắn lại hai lần thông báo cũ cho đối tác vừa hồi phục',
    ],
  },
  'sd-w7-notification-system': {
    prompt: 'Thiết kế Hệ thống Thông báo đa kênh giao Push (iOS/Android), SMS và Email cho cả tin giao dịch lẫn quảng cáo, kèm tùy chọn người dùng, khử trùng và retry.',
    functionalRequirements: [
      'Nhận yêu cầu gửi thông báo từ dịch vụ nội bộ qua các kênh Push, SMS và Email.',
      'Tôn trọng cấu hình bật/tắt từng kênh, giờ yên tĩnh và giới hạn tần suất quảng cáo của mỗi user.',
      'Hỗ trợ render template, theo dõi trạng thái giao nhận và gửi hẹn giờ/hàng loạt.',
    ],
    nonFunctionalRequirements: [
      'Tin giao dịch khẩn (OTP, cảnh báo gian lận) đến tay user < 5s P99, không bị kẹt sau tin marketing.',
      'Mở rộng tới 10M push, 5M email và 1M SMS/ngày (chịu đỉnh bùng nổ 10×).',
      'Ngăn gửi thông báo trùng khi dịch vụ gọi phía trên retry do timeout.',
    ],
    estimation: '16M thông báo/ngày ≈ 185/s TB; đỉnh marketing 10× ≈ 2.000–5.000/s. Log trạng thái: 16M × 500B = 8 GB/ngày (~2,9 TB/năm; DB nóng giữ 30 ngày ≈ 240 GB, dữ liệu cũ lưu S3).',
    highLevelDesign: [
      'Kiểm tra hợp lệ + khử trùng bằng `idempotency_key`, đối chiếu tùy chọn & rate cap từ Redis, rồi trả `202 Accepted` ngay lập tức.',
      'Đẩy vào **các hàng đợi/topic cách ly theo độ ưu tiên và kênh** (`push.critical`, `push.bulk`, `sms.critical`, `email.bulk`) để 1M email marketing không làm chậm 1 mã OTP.',
      'Worker chuyên biệt từng kênh rút tin, render template đa ngôn ngữ, lấy device token và gọi nhà cung cấp ngoài (APNs, FCM, SES, Twilio).',
      'Lỗi tạm thời đẩy vào hàng đợi retry có backoff (hoặc chuyển sang vendor SMS dự phòng Twilio→Vonage); lỗi cứng (token hỏng/email bounce) đưa vào DLQ và vô hiệu hóa địa chỉ.',
      'Ghi lại mọi bước chuyển trạng thái (`QUEUED → SENT → DELIVERED → FAILED`) vào bảng log phân theo thời gian để tra cứu và báo cáo.',
    ],
    deepDives: [
      {
        question: 'Làm sao áp cứng giới hạn "tối đa 3 push quảng cáo mỗi user một ngày" khi đồng thời cao?',
        answer: 'Dùng bộ đếm nguyên tử trên Redis (`INCR promo_cap:{user_id}:{date}` kèm TTL 24h bằng Lua script) trước khi đưa vào queue hàng loạt. Nếu vượt 3 thì bỏ qua gọn và ghi log `RATE_LIMITED`. Tin giao dịch/OTP bỏ qua giới hạn này hoàn toàn.',
      },
      {
        question: 'Tại sao phải tách riêng queue từng nhà cung cấp thay vì dùng chung một queue `notifications`?',
        answer: 'Mỗi nhà cung cấp có độ trễ, quota và kiểu sập khác hẳn nhau (APNs vs SMTP chậm vs giới hạn mạng viễn thông SMS). Tách queue cô lập phạm vi ảnh hưởng, chỉnh riêng concurrency/rate limit cho từng nhóm worker, và bảo vệ tuyệt đối độ trễ OTP.',
      },
    ],
    hint: 'Phân làn ưu tiên (giao dịch vs quảng cáo) và cô lập queue theo từng kênh là linh hồn của thiết kế này.',
    edgeCases: [
      'Device token APNs/FCM chết không được dọn làm tụt uy tín gửi thông báo',
      'Nhà cung cấp SMS sập làm kẹt OTP — tự động failover sang vendor thứ hai',
      'Người dùng đổi múi giờ trong lúc tin digest đang xếp hàng chờ giờ yên tĩnh',
    ],
  },
  'sd-w7-web-crawler': {
    prompt: 'Thiết kế Web Crawler phân tán tải, phân tích và lưu trữ 1 tỷ trang web mỗi tháng cho công cụ tìm kiếm, tuân thủ quy tắc lịch sự (`robots.txt`), tránh bẫy crawler và lọc trùng.',
    functionalRequirements: [
      'Bắt đầu từ tập seed URL và liên tục khám phá, tải, bóc tách và lưu trữ trang HTML.',
      'Tuân thủ quy tắc `robots.txt` và giới hạn tốc độ theo từng domain (politeness).',
      'Bỏ qua URL trùng và nội dung gần trùng, đồng thời thu thập lại định kỳ các trang hay đổi.',
    ],
    nonFunctionalRequirements: [
      'Crawl liên tục 1 tỷ trang/tháng (~400 trang/s TB, ~1.500 trang/s đỉnh).',
      'Không bao giờ bắn song song dồn dập vào một host (vd tối đa 1 req/s/domain).',
      'Cô lập các spider trap (lịch vô hạn, tổ hợp query) và payload độc hại.',
    ],
    estimation: '1B trang/tháng ÷ 2,59M giây ≈ 386 trang/s TB (thiết kế chịu đỉnh 1.500/s). Lưu trữ: 1B × 500 KB HTML thô = 500 TB/tháng (nén gzip ~5× → ~100 TB/tháng trên Object Storage). Metadata URL: 10B frontier URL × 200B ≈ 2 TB.',
    highLevelDesign: [
      'Thiết kế **URL Frontier** hai tầng: **Priority queues** (xếp theo PageRank/độ mới) cấp vào **Politeness queues** (mỗi domain 1 FIFO qua consistent hashing, lấy ra theo min-heap `next_fetch_at`).',
      'Cụm **HTML Fetchers** rút từ queue domain được gán (mỗi domain chỉ 1 worker tải tuần tự), dùng **DNS resolver có cache** nội bộ để tránh nghẽn DNS công cộng, và ép timeout/kích thước tối đa (vd 2 MB).',
      'Cache quy tắc `robots.txt` đã parse trong Redis/KV với TTL 24h theo domain trước khi tải.',
      'Chạy **kiểm tra trùng nội dung** bằng SHA-256 (trùng hệt) và **SimHash** (gần trùng) trước khi lưu HTML nén vào Object Storage (S3).',
      'Tách liên kết, chuẩn hóa URL (viết thường host, cắt fragment/tracking), lọc spider trap, kiểm tra **URL Seen?** (Bloom filter + KV) rồi nạp URL mới lại vào Frontier.',
    ],
    deepDives: [
      {
        question: 'URL Frontier hai tầng làm thế nào đảm bảo CẢ độ ưu tiên LẪN phép lịch sự cùng lúc?',
        answer: 'Một hàng đợi ưu tiên duy nhất dễ rút cùng lúc 50 URL của `nytimes.com` gây DDoS ngoài ý muốn. Hàng đợi trước xếp theo độ quan trọng rồi chia về hàng đợi sau theo từng domain; heap lập lịch chỉ nhả domain khi hết thời gian nghỉ `next_fetch_at`, đảm bảo <= 1 request đồng thời mỗi domain mà vẫn ưu tiên trang lớn.',
      },
      {
        question: 'Vì sao crawler cần DNS resolver có cache riêng thay vì gọi DNS của hệ điều hành?',
        answer: 'Lời gọi DNS chuẩn thường đồng bộ chặn luồng với độ trễ cao (10–100 ms) và bị rate limit. Ở 1.500 trang/giây, DNS nhanh chóng thành điểm nghẽn số 1. Một dịch vụ DNS cache nội bộ bất đồng bộ giữ thời gian phân giải dưới 1 ms.',
      },
    ],
    hint: 'Trọng tâm của crawler lịch sự là URL Frontier (front priority + back per-host delay) và các lớp chống trap/dedup.',
    edgeCases: [
      'Spider trap dạng lịch vô hạn hoặc gắn session ID sinh hàng tỷ URL giả',
      'File nén gzip bomb 1 GB hoặc file nhị phân nuốt RAM/băng thông fetcher (phải giới hạn content-type & kích thước)',
      'Trang SPA render bằng JS cần hàng đợi headless browser tách riêng có chọn lọc',
    ],
  },

  // ================= WEEK 8: Consistency, Consensus & IDs (D49..D55) =================
  'sd-w8-cap-pacelc': {
    prompt: 'Phân loại bốn phân hệ của nền tảng đặt vé máy bay theo cả CAP (khi mạng bị chia cắt) lẫn PACELC (khi mạng khỏe): (1) cache tìm kiếm chuyến bay, (2) sơ đồ chọn ghế, (3) số dặm thưởng loyalty, và (4) sổ cái thanh toán vé.',
    functionalRequirements: [
      'Chặn tuyệt đối việc xếp trùng một ghế (12A) hoặc trừ tiền đúp khi mạng chia cắt.',
      'Giữ tính năng tìm chuyến bay nhanh và sẵn sàng toàn cầu ngay cả khi suy giảm đường truyền vùng.',
      'Giải thích rõ đánh đổi độ trễ vs độ nhất quán khi mạng hoạt động bình thường.',
    ],
    nonFunctionalRequirements: [
      'Không có đặt trùng (an toàn tuyệt đối) cho kho ghế và thanh toán.',
      'Độ trễ tìm chuyến bay P95 < 50 ms trên toàn cầu.',
      'Giảm thiểu RTT liên vùng không cần thiết trên các phân hệ phụ.',
    ],
    estimation: 'Ghi quorum liên vùng (US↔EU↔APAC) cộng thêm ~100–180 ms RTT mỗi commit; đọc cục bộ từ cache PA/EL chỉ mất ~1–5 ms (nhanh hơn 30×).',
    highLevelDesign: [
      'Phân loại độc lập từng phân hệ thay vì gắn một nhãn CAP duy nhất cho toàn bộ ứng dụng.',
      'Gán **PC/EC** cho chọn ghế và thanh toán: từ chối ghi ở phía thiểu số khi partition để không bao giờ bán đúp ghế 12A, và chấp nhận RTT quorum cả khi mạng khỏe.',
      'Gán **PA/EL** cho tìm chuyến bay: trả giá gợi ý từ cache/replica trong vài ms ở mọi trạng thái, chỉ xác thực giá thật lúc checkout.',
      'Xử lý **dặm thưởng loyalty** bằng sổ cái sự kiện idempotent append-only để đồng bộ sạch mà không khóa luồng tìm kiếm/đặt vé.',
    ],
    deepDives: [
      {
        question: 'Tại sao người phỏng vấn kỳ cựu luôn phản biện khi ứng viên nói "chúng em chọn CA"?',
        answer: 'Trong mọi hệ phân tán chạy qua mạng thật, mất gói và chia cắt mạng (P) *chắc chắn xảy ra* — bạn không thể từ chối P. Lựa chọn thực tế là CP hay AP *khi có partition*, và Latency hay Consistency (EL hay EC) *khi mạng bình thường*.',
      },
      {
        question: 'Bước chuyển từ tìm kiếm (PA/EL) sang thanh toán (PC/EC) nối với nhau mượt mà thế nào?',
        answer: 'Tìm kiếm dùng đọc PA/EL rẻ tiền để 99% lưu lượng duyệt web nhanh và bền bỉ. 1% bấm "Đặt ghế" mới bước vào transaction PC/EC khóa và xác thực giá/ghế sống ngay trước khi thu tiền.',
      },
    ],
    hint: 'Luôn tách đề bài theo mức độ sống còn của từng thao tác — đừng gắn 1 nhãn CAP chung cho cả công ty.',
    edgeCases: [
      'Giá cache PA/EL lệch với giá thật PC/EC ở checkout (hiển thị thông báo rõ cho khách)',
      'Partition bất đối xứng cho phép client chạm replica thiểu số trong khi leader trông như đã chết',
      'Định tuyến nhầm vào read replica vô tình biến bước kiểm tra ghế PC/EC thành đọc cũ EL',
    ],
  },
  'sd-w8-consistency-models': {
    prompt: 'Phân tích các lỗi hiển thị thực tế cho ba bài toán — (1) distributed lock/lease, (2) luồng bình luận trả lời theo cây, và (3) bộ đếm lượt xem video — rồi chọn mô hình nhất quán yếu nhất vẫn bảo đảm đúng.',
    functionalRequirements: [
      'Distributed lock: không bao giờ cấp cùng một lock độc quyền cho hai worker đang chạy.',
      'Chuỗi bình luận: không bao giờ hiện reply trước bình luận cha mà nó trả lời.',
      'Bộ đếm lượt xem: chịu được lượng tăng đồng thời khổng lồ với tổng số xấp xỉ thời gian thực.',
    ],
    nonFunctionalRequirements: [
      'Tối thiểu hóa độ trễ phối hợp ở nơi không cần thứ tự toàn cục nghiêm ngặt.',
      'Giải thích rõ vì sao mô hình yếu hơn sẽ gây sai cho từng bài toán.',
      'Nêu rõ biên độ cũ chấp nhận được khi nới lỏng độ nhất quán.',
    ],
    estimation: 'Commit quorum linearizable 3 AZ: ~5–15 ms (nội vùng) hoặc ~80–150 ms (liên vùng). Metadata nhân quả thêm < 100B vector. Bộ đếm eventual cục bộ tốn < 1 ms (~100K/giây).',
    highLevelDesign: [
      'Chỉ dùng **Linearizability** cho dịch vụ lock/lease (chạy trên Raft/etcd) để sau khi nhả lock hoàn tất, mọi lượt xin sau chắc chắn thấy trạng thái mới.',
      'Dùng **Causal Consistency** cho bình luận: gắn metadata nhân quả (parent ID / vector clock) để replica chờ/tải bình luận cha trước khi hiển thị reply.',
      'Dùng **Eventual Consistency** (sharded counter / PN-Counter CRDT) cho lượt xem: tăng cục bộ trên từng replica và gộp nền không cần khóa xuyên node.',
      'Ghi rõ các bất thường cho phép (stale read, lệch tạm thời) để đội sản phẩm thống nhất SLA.',
    ],
    deepDives: [
      {
        question: 'Giải thích chính xác sự khác biệt giữa Linearizability và Sequential Consistency.',
        answer: 'Sequential consistency chỉ cần mọi node đồng ý *một* thứ tự toàn cục tôn trọng thứ tự chương trình của từng client, dù có thể trễ so với đồng hồ thật. Linearizability thêm ràng buộc **thời gian thực**: nếu ghi A kết thúc trước khi đọc B bắt đầu theo thời gian thực, B BẮT BUỘC thấy A (hoặc mới hơn).',
      },
      {
        question: 'Vì sao Causal Consistency thường được gọi là điểm ngọt cho mạng xã hội?',
        answer: 'Linearizability ép phối hợp xuyên lục địa ngay cả cho hai người dùng chẳng liên quan gì nhau. Causal consistency vẫn sẵn sàng khi partition và phản hồi tại vùng, đồng thời triệt tiêu lỗi khó chịu nhất với mắt người (thấy câu trả lời trước câu hỏi).',
      },
    ],
    hint: 'Chọn mô hình *yếu nhất* đủ loại bỏ lỗi thật — trả giá linearizability ở mọi nơi sẽ bóp chết khả năng mở rộng.',
    edgeCases: [
      'Reply tới Region B trước khi bài cha kịp nhân bản từ Region A (comment mồ côi)',
      'Client cache kết quả đọc lock cũ và tưởng mình vẫn đang giữ quyền (cần fencing token)',
      'Kênh liên lạc ngoài luồng ("Mình vừa đăng xong, F5 đi!") làm lộ độ trễ replica không linearizable',
    ],
  },
  'sd-w8-leader-election-raft': {
    prompt: 'Thiết kế bộ điều phối cấu hình và shard metadata chịu lỗi bằng cụm Raft 5 node (kiểu etcd/KRaft), nêu rõ leader election, log replication, chống split vote và an toàn đường đọc.',
    functionalRequirements: [
      'Lưu metadata tối quan trọng của cụm (shard map, feature flag, lease leader) một cách nhất quán.',
      'Tự động bầu leader mới nếu leader hiện tại sập hoặc bị cô lập mạng.',
      'Đảm bảo mọi cập nhật cấu hình đã commit không bao giờ mất dù hỏng tới 2 node.',
    ],
    nonFunctionalRequirements: [
      'Không split-brain (không bao giờ có 2 leader commit cùng một term).',
      'Thời gian bầu lại leader hoàn tất < 1 giây trong mạng LAN bình thường.',
      'Hỗ trợ đọc linearizable an toàn mà không trả dữ liệu cũ từ follower.',
    ],
    estimation: 'Cụm 5 node rải qua 3 AZ (vd 2+2+1) chịu được 2 lỗi (`2F+1 = 5 → F=2`). Majority quorum = 3 ACK. LAN fsync + RPC ≈ 3–8 ms/write → ~1.000–5.000 write metadata/giây (chỉ dùng cho control plane!).',
    highLevelDesign: [
      'Triển khai số node Raft **lẻ** (5 voter) rải qua 3 AZ để mất trọn 1 AZ (2 node) vẫn còn đa số 3 node hoạt động.',
      'Leader gửi heartbeat `AppendEntries` định kỳ (50 ms); follower dùng election timeout ngẫu nhiên (150–300 ms) để phá split vote kéo dài.',
      'Áp **quy tắc log completeness**: voter từ chối bầu cho candidate có log cũ hơn mình `(lastLogTerm, lastLogIndex)`, bảo đảm entry đã commit luôn sống qua bầu cử.',
      'Không áp dụng entry chưa commit vào state machine; leader cũ bị cô lập phía thiểu số không bao giờ gom đủ đa số để commit.',
      'Phục vụ đọc linearizable bằng **ReadIndex** (leader xác nhận lại vẫn giữ đa số trước khi trả) thay vì đọc ngây thơ trên follower.',
    ],
    deepDives: [
      {
        question: 'Tại sao không bao giờ triển khai cụm Raft 4 node hay 2 node?',
        answer: 'Cụm 4 node vẫn cần đa số = 3 nên chỉ chịu lỗi `4 - 3 = 1` node — bằng đúng cụm 3 node (`3 - 2 = 1`), nhưng lại tốn thêm máy và tăng nguy cơ chia đôi phiếu (2–2). Luôn chọn số lẻ (`3`, `5`, hiếm khi `7`).',
      },
      {
        question: 'Raft giữ file log trên đĩa không phình vô hạn bằng cách nào?',
        answer: 'Các node định kỳ **log compaction (snapshotting)**: ghi trạng thái state machine hiện tại (kèm `lastIncludedIndex/Term`) nguyên tử ra đĩa rồi xóa log cũ hơn. Follower tụt lại quá xa nhận RPC `InstallSnapshot` thay vì chạy lại hàng triệu lệnh.',
      },
    ],
    hint: 'Nhớ ba mỏ neo: cỡ cụm lẻ `2F+1`, election timeout ngẫu nhiên, và `ReadIndex` cho đọc an toàn.',
    edgeCases: [
      'Leader cũ bị cô lập trả dữ liệu cũ nếu bỏ qua bước kiểm tra heartbeat ReadIndex',
      'Đĩa leader bị chậm bất thường gây bầu cử nhiễu liên tục (mở rộng Pre-Vote giúp khắc phục)',
      'Đặt cụm Raft xuyên lục địa đẩy độ trễ ghi quorum vượt quá 100 ms',
    ],
  },
  'sd-w8-unique-id-approaches': {
    prompt: 'So sánh bốn giải pháp sinh ID phân tán — UUIDv4, UUIDv7, DB Ticket Server (kiểu Flickr) và Twitter Snowflake — rồi đề xuất lựa chọn cho khóa chính SQL sharded nội bộ và slug URL công khai.',
    functionalRequirements: [
      'Sinh ID duy nhất toàn cầu qua hàng chục app server stateless.',
      'Giữ thông lượng insert cao trên B-tree clustered index (MySQL InnoDB / Postgres).',
      'Ngăn đối thủ hoặc kẻ tấn công đoán tổng lượng dữ liệu hoặc dò quét tài nguyên.',
    ],
    nonFunctionalRequirements: [
      'Không có điểm lỗi đơn (SPOF) và độ trễ sinh ID dưới 1 ms.',
      'Khóa nội bộ gọn trong `BIGINT` 64-bit ở những hệ thống cần.',
      'Không trùng ID trên môi trường triển khai đa vùng.',
    ],
    estimation: 'Chênh lệch ở 10 tỷ dòng: Snowflake 64-bit tốn 80 GB raw PK index vs UUID 128-bit tốn 160 GB (gấp đôi cả PK LẪN mọi secondary index!). UUIDv4 ngẫu nhiên còn gây tách trang B-tree InnoDB (write amplification 3–5×).',
    highLevelDesign: [
      'Chọn **Snowflake** khi DB nội bộ cần `BIGINT` 64-bit, sắp xếp theo thời gian (`k-sorted`) và không tốn RTT gọi DB.',
      'Cân nhắc **UUIDv7** cho hệ thống mới chấp nhận khóa 128-bit: vẫn thân thiện với B-tree mà khỏi lo phối hợp `worker_id` hay clock rollback.',
      'Chỉ dùng **DB Ticket Server** (2+ máy MySQL bước `+N`) khi tính độc lập khỏi đồng hồ quan trọng hơn tốc độ siêu cao.',
      'Không bao giờ phơi ID tuần tự/Snowflake thô lên URL công khai nếu cần giấu quy mô — ghép thêm slug ngẫu nhiên mờ hoặc mã hóa ở biên API.',
    ],
    deepDives: [
      {
        question: 'Tại sao UUIDv4 làm tụt thảm hại tốc độ ghi của MySQL InnoDB ở quy mô lớn?',
        answer: 'InnoDB sắp xếp dòng vật lý theo clustered primary key trên các trang lá B-tree. Insert UUIDv4 ngẫu nhiên chèn rải rác khắp cây, gây miss trang trên đĩa, tách trang liên tục và làm phình index — ngược lại Snowflake và UUIDv7 nối đuôi gọn ở trang lá cuối cùng.',
      },
      {
        question: 'Sự đánh đổi giữa UUIDv7 và Snowflake là gì?',
        answer: 'Snowflake tiết kiệm 8 byte mỗi dòng và mỗi mục secondary index (rất lớn ở mốc 10B+ dòng) và chịu 4.096 ID/ms/node tất định. UUIDv7 xóa bỏ hoàn toàn gánh nặng cấp phát `worker_id` và vận hành etcd/ZooKeeper, đổi lại tốn gấp đôi byte khóa.',
      },
    ],
    hint: 'Tách rõ yêu cầu khóa lưu trữ nội bộ (gọn, hợp B-tree) khỏi yêu cầu API bên ngoài (không đoán được thứ tự).',
    edgeCases: [
      '41-bit timestamp của Snowflake sẽ tràn sau ~69 năm nếu không chọn custom epoch hợp lý',
      'Hai VM nhân bản vô tình cấu hình trùng một `worker_id` tĩnh',
      'NTP kéo lùi đồng hồ làm phát sinh rủi ro trùng ID Snowflake',
    ],
  },
  'sd-w8-clocks-conflict-resolution': {
    prompt: 'Hai thiết bị di động offline đồng thời chỉnh sửa (a) thời điểm "last seen", (b) giỏ hàng, và (c) danh sách kiểm tra/bộ đếm dùng chung. Thiết kế đồng hồ logic và giải quyết xung đột cho từng trường hợp.',
    functionalRequirements: [
      'Phát hiện chính xác ghi đồng thời vs ghi đè nhân quả mà không tin đồng hồ điện thoại.',
      'Không bao giờ âm thầm làm mất món hàng user thêm vào giỏ khi đang offline.',
      'Đảm bảo mọi bản sao hội tụ về đúng cùng trạng thái khi kết nối lại bất kể thứ tự nhận tin.',
    ],
    nonFunctionalRequirements: [
      'Không cần phối hợp server trung tâm khi client đang offline.',
      'Giữ metadata clock/CRDT có giới hạn để payload không phình vô tận.',
      'Giữ ngữ nghĩa rõ ràng cho thao tác xóa (add-wins vs remove-wins).',
    ],
    estimation: 'Kích thước vector clock tỉ lệ với số writer. Nếu 3 server cập nhật giỏ hàng thì metadata chỉ ~24B. Nếu 100K client ghi thẳng vào 1 key, vector theo client sẽ phình hàng MB — phải đánh chỉ mục theo *server/session* hoặc dùng CRDT nén.',
    highLevelDesign: [
      'Chỉ dùng **Last-Write-Wins (LWW)** cho trạng thái "last seen" nơi bỏ rơi 1 cập nhật đồng thời không gây hại (dùng giờ server nhận, không tin giờ thiết bị).',
      'Dùng **Vector Clocks / Dotted Version Vectors** cho giỏ hàng để tách ghi đè nhân quả khỏi xung đột đồng thời; khi xung đột thì gộp hợp các món hàng (giữ tombstone cho thao tác xóa).',
      'Mô hình hóa checklist/bộ đếm bằng **CRDT**: `OR-Set` (gắn tag duy nhất cho từng phần tử thêm vào) chặn hồi sinh mục đã xóa, và `PN-Counter` cộng tổng tăng trừ theo node.',
      'Dùng actor ID phía server và dọn tỉa định kỳ để giữ metadata vector clock luôn gọn.',
    ],
    deepDives: [
      {
        question: 'Tại sao Lamport timestamp đơn lẻ không đủ để phát hiện xung đột đồng thời?',
        answer: 'Lamport timestamp chỉ trả 1 số vô hướng `t`: nếu `A → B` thì `t(A) < t(B)`, **nhưng chiều ngược lại sai!** Thấy `t(A)=3` và `t(B)=5` không phân biệt được B phụ thuộc A hay chạy song song với A. Vector clock khắc phục bằng cách giữ riêng 1 bộ đếm cho từng actor.',
      },
      {
        question: 'Sự khác biệt giữa phép hợp G-Set ngây thơ và OR-Set CRDT cho giỏ hàng là gì?',
        answer: 'Hợp tập ngây thơ khiến việc xóa món hàng bất khả thi (replica cũ chưa thấy delete sẽ hồi sinh món hàng!). **OR-Set** gắn một tag duy nhất cho mỗi lần `add(item)` và lưu danh sách tag đã xóa, nên lệnh xóa chỉ xóa các tag user đã nhìn thấy — bảo toàn mọi lần thêm lại đồng thời.',
      },
    ],
    hint: 'Đừng tin đồng hồ thiết bị — chọn LWW, merge anh em (siblings) hay CRDT tùy vào việc mất 1 edit có chấp nhận được không.',
    edgeCases: [
      'Đồng hồ điện thoại user chỉnh sớm 2 ngày khiến LWW bỏ qua mọi cập nhật thật suốt 48 giờ',
      'Vector clock theo client không giới hạn làm phình dung lượng tài liệu qua nhiều tháng',
      'Xóa tombstone quá sớm làm món hàng sống lại khi máy tính bảng offline lâu ngày quay về',
    ],
  },
  'sd-w8-unique-id-generator': {
    prompt: 'Thiết kế dịch vụ sinh ID duy nhất phân tán đạt 100.000+ ID/giây trên nhiều datacenter, trả số nguyên 64-bit được sắp xếp gần theo thời gian tạo.',
    functionalRequirements: [
      'Sinh số nguyên dương có dấu 64-bit (`BIGINT`) duy nhất toàn cầu.',
      'Đảm bảo ID được sắp xếp gần đúng theo thời gian (`k-sorted` trong phạm vi ms).',
      'Cung cấp qua dịch vụ gRPC/HTTP stateless hoặc thư viện nhúng trực tiếp.',
    ],
    nonFunctionalRequirements: [
      'Chịu tải đỉnh >= 100.000 ID/giây (mở rộng tốt vượt 1M/giây).',
      'Độ trễ sinh ID P99 < 1 ms (không gọi DB mỗi ID).',
      'Độ sẵn sàng 99,999% và không trùng ID qua restart hay lệch NTP.',
    ],
    estimation: 'Công suất Snowflake: 41-bit ms timestamp (custom epoch) = `2^41 / (1000×86400×365,25)` ≈ **69,7 năm**. 10-bit worker/DC = `1.024` worker (vd 5-bit DC = 32 DC × 5-bit worker = 32/DC). 12-bit sequence = `4.096` ID/ms/worker = **4,096M ID/s mỗi worker** (32 worker/DC ≈ 131M ID/s mỗi DC — dư rất xa yêu cầu!).',
    highLevelDesign: [
      'Áp dụng bố cục **Snowflake 64-bit** (1 sign · 41 ms timestamp · 5 DC · 5 worker · 12 sequence) dùng custom epoch từ năm ra mắt (vd 2024-01-01) để dư ~69 năm.',
      'Cấp phát cặp `(dc_id, worker_id)` động lúc khởi động bằng **ephemeral lease trên etcd/ZooKeeper** (hoặc ordinal của StatefulSet) — không bao giờ hardcode config.',
      'Sinh ID ngay trong bộ nhớ tiến trình bảo vệ bởi mutex (hoặc atomic CAS lock-free) không cần gọi mạng runtime.',
      'Bảo vệ trước **NTP clock rollback**: cấu hình NTP chế độ slew (không nhảy lùi đột ngột), theo dõi `last_ts`, chờ ngắn nếu trôi < 5 ms, và failover/alert nếu nhảy sâu.',
      'Khi dùng hết 4.096 sequence trong 1 ms, spin-wait chờ ms tiếp theo (hoặc cấp theo batch để làm phẳng đỉnh).',
    ],
    deepDives: [
      {
        question: 'Xử lý thế nào nếu VM crash và khởi động lại ngay khi `last_ts` chưa kịp tiến?',
        answer: 'Nếu worker #7 bật lại sau 100 ms với đồng hồ hơi chậm, nó có thể phát lại timestamp cũ. Cách xử lý: (1) cấp một `worker_id` tạm thời mới từ vòng quay hoặc chờ qua ngưỡng lệch tối đa lúc startup; (2) ghi lại mốc `last_ts` cao nhất mỗi giây và chờ `now > last_ts + margin` trước khi nhận tải; (3) tách riêng bit epoch restart nếu cần.',
      },
      {
        question: 'Nếu một node vượt trần 4.096 ID/ms thì mở rộng ra sao?',
        answer: 'Chạy nhiều `worker_id` trên node bận, bớt 1 bit DC để tăng +1 bit sequence (= 8.192 ID/ms), hoặc mượn có kiểm soát sequence của ms kế tiếp nếu có giám sát chặt.',
      },
    ],
    hint: 'Luôn viết rõ phép tính bit (41 + 10 + 12 + 1 = 64) và giải thích đủ cả cấp phát worker ID lẫn clock rollback!',
    edgeCases: [
      'NTP kéo lùi đồng hồ 50 ms giữa giờ cao điểm gây rủi ro trùng ID',
      'Kubernetes autoscale liên tục làm cạn 32 slot worker/DC (mở rộng bit hoặc tách pool generator riêng)',
      'Client JavaScript qua JSON mất độ chính xác với số nguyên 64-bit > `2^53 - 1` (phải serialize dạng string!)',
    ],
  },
  'sd-w8-google-docs': {
    prompt: 'Thiết kế trình soạn thảo cộng tác thời gian thực (kiểu Google Docs / Notion) hỗ trợ 100+ người sửa đồng thời trên 1 tài liệu, hiển thị con trỏ sống, sửa offline, bình luận và lịch sử phiên bản.',
    functionalRequirements: [
      'Tạo, chia sẻ (phân quyền xem/comment/sửa) và cùng chỉnh sửa văn bản rich-text.',
      'Đồng bộ ký tự đang gõ và vị trí con trỏ của mọi cộng tác viên theo thời gian thực (< 200 ms).',
      'Hỗ trợ sửa offline rồi gộp sạch khi có mạng lại, kèm xem/khôi phục lịch sử phiên bản.',
    ],
    nonFunctionalRequirements: [
      'Hội tụ nhất quán cuối cùng mạnh: mọi người cộng tác đều thấy đúng cùng một văn bản cuối.',
      'Độ trễ lan truyền thao tác P99 < 200 ms nội vùng trên quy mô 100M DAU.',
      'Không mất nét gõ khi server sập hoặc WebSocket rớt chớp nhoáng.',
    ],
    estimation: '100M DAU × 10% sửa trực tiếp = 10M phiên/ngày. Đỉnh mở đồng thời: ~2M doc (~100K kết nối/WS server → ~20–50 gateway). Thao tác gõ: 50K ops/s × 100B = 5 MB/s. Lưu trữ: 1B doc × 100 KB snapshot+lịch sử TB ≈ 100 TB (Object Storage + ops log nén).',
    highLevelDesign: [
      'Chấm dứt kết nối **WebSocket** bền bỉ trên cụm **Collaboration Gateway** sticky theo `doc_id` (consistent hashing / directory) để mọi người đang sửa 1 tài liệu gặp nhau trên cùng 1 coordinator RAM.',
      'Dùng **Operational Transformation (OT)** (mô hình server trung tâm kiểu Google Docs) để đánh số thứ tự `server_rev` đơn điệu mỗi tài liệu, biến đổi các sửa đổi đồng thời và broadcast (hoặc **CRDT** kiểu Yjs cho app offline-first/P2P).',
      'Lưu bền vững mọi thao tác đã commit vào **append-only operation log** (KV sharded/Postgres/Kafka) trước khi trả ACK `server_rev`.',
      'Định kỳ nén mỗi `K` thao tác (vd 100–500 edit) thành **snapshot bất biến** lưu trên Object Storage (S3) giúp mở tài liệu hay khôi phục lịch sử cực nhanh.',
      'Giữ phát tán **con trỏ sống/presence** hoàn toàn tạm thời trong RAM/Redis pub/sub — throttle và không ghi xuống ops log.',
    ],
    deepDives: [
      {
        question: 'So sánh thẳng OT và CRDT — khi nào chọn bên nào?',
        answer: '**OT** biến đổi vị trí ký tự (`insert(pos=5,"x")`) qua một server trung tâm uy quyền: payload nhỏ, tốn ít bộ nhớ và dễ làm undo/history, nhưng rất khó chứng minh đúng cho đồng bộ offline/P2P phức tạp. **CRDT** (RGA/Yjs) gắn ID bất biến toàn cục cho từng ký tự (`(lamport, client_id)`): đảm bảo hội tụ toán học kể cả offline/P2P không server trung tâm, đổi lại tốn thêm RAM metadata và tombstone.',
      },
      {
        question: 'Làm sao xử lý server phòng tài liệu bị sập mà không mất edit hay chia đôi phòng?',
        answer: 'Cấp quyền sở hữu mỗi `doc_id` bằng lease phân tán (etcd/Redis + fencing token) để tại mỗi thời điểm chỉ có duy nhất 1 host xếp thứ tự op. Flush op bền vững xuống store trước khi ACK. Khi host chết, client kết nối lại sang host mới (dựng lại từ snapshot + tail ops) và gửi lại op chưa ACK idempotent bằng `client_op_id`.',
      },
      {
        question: 'Làm sao tránh một tài liệu viral (10.000 người xem) làm sập server phòng cộng tác?',
        answer: 'Tách hẳn **người chỉ xem (viewers)** khỏi **người sửa (editors)**! Chỉ editors giữ kết nối vào server OT stateful; phát các revision đã commit lên tầng pub/sub fan-out nhẹ (Redis / edge WS) để mở rộng ngang hàng chục nghìn người xem.',
      },
    ],
    hint: 'Định tuyến mọi editor cùng `doc_id` về một room server uy quyền, lưu bền vững ops log, chụp snapshot định kỳ và giữ cursor hoàn toàn ephemeral.',
    edgeCases: [
      'Client mất mạng 2 tiếng, sửa 500 ký tự rồi nối lại khi tài liệu đã tiến thêm 1.000 revision',
      'Thu hồi quyền editor giữa phiên (phải ngắt kết nối WebSocket đang mở ngay lập tức)',
      'Gửi trùng op khi Wi-Fi chập chờn (khử trùng bằng `client_op_id`)',
    ],
  },
};
