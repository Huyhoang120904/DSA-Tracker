import { DesignProblemTranslation } from '../types';

export const SD_PROBLEMS_VI_3: Record<string, DesignProblemTranslation> = {
  // =========================================================================
  // WEEK 9 — CONTENTION & DISTRIBUTED TRANSACTIONS
  // =========================================================================
  'sd-w9-optimistic-pessimistic': {
    prompt:
      'So sánh và thiết kế cơ chế kiểm soát tranh chấp (concurrency control) cho hai endpoint trái ngược trong cùng một hệ thống thương mại điện tử: (A) chỉnh sửa danh mục sản phẩm (hiếm khi sửa trùng nhau) và (B) trừ tồn kho trong đợt flash sale (tranh chấp cực cao trên cùng một SKU).',
    functionalRequirements: [
      'Ngăn mất dữ liệu (lost update) khi hai admin cùng sửa mô tả một sản phẩm.',
      'Đảm bảo số lượng tồn kho không bao giờ âm khi hàng nghìn người cùng tranh mua 10 sản phẩm cuối.',
      'Trả về lỗi xung đột rõ ràng (409 Conflict) để client refresh hoặc retry có kiểm soát.',
    ],
    nonFunctionalRequirements: [
      'Tuyệt đối không bán lố (bất biến chặt chẽ: stock >= 0) dưới tải đồng thời.',
      'Chỉnh sửa danh mục đạt p99 < 150 ms và không giữ DB lock trong lúc người dùng suy nghĩ.',
      'Checkout flash sale xuống cấp mềm dẻo (graceful degradation), không làm cạn DB connection pool.',
    ],
    estimation:
      'Sửa danh mục: ~50k lượt/ngày (~0,6 QPS TB, ~5 QPS đỉnh) trên 2M SKU → xác suất đụng độ < 0,01%. Flash sale: 10.000 lượt bấm mua trong 2 giây (~5.000 QPS đỉnh) dồn vào 1 dòng SKU nóng. Với ~0,5 ms/atomic update, một hàng Postgres chạm trần khoảng ~2.000 updates/s trước khi hàng chờ phình to → cần admission control hoặc chia bucket tồn kho.',
    highLevelDesign: [
      'Trả kèm ETag/version ở API GET danh mục và bắt buộc gửi `If-Match` / `version` khi PATCH (Optimistic Concurrency Control).',
      'Đưa các cập nhật ít đụng độ qua câu UPDATE kiểm tra version — chỉ tốn 1 round-trip DB, không giữ lock trước.',
      'Với checkout đơn SKU nóng, thay kiểu kiểm tra đọc-rồi-ghi bằng atomic conditional UPDATE hoặc `SELECT ... FOR UPDATE` thật ngắn trong 1 transaction DB.',
      'Khi tranh chấp trên 1 hàng vượt ~1.000 updates/s, tách tồn kho thành N bucket (vd 16 hàng) hoặc điều tiết vào hàng đợi/Redis trước khi chạm SQL.',
    ],
    deepDives: [
      {
        question: 'Tại sao Optimistic Locking thuần lại sụp đổ trong đợt flash sale?',
        answer:
          'Nếu 500 request đồng thời đọc cùng `version = 10` của một SKU, cả 500 cùng gửi UPDATE và 499 request nhận `0 rows affected`. Retry ngây thơ tạo cơn bão phản hồi đốt sạch CPU và connection DB mà gần như không tiến triển. Pessimistic lock, atomic conditional UPDATE hoặc hàng đợi điều tiết sẽ tuần tự hóa gọn gàng hơn.',
      },
      {
        question: 'Chia bucket tồn kho (bucketed inventory) đánh đổi độ chính xác lấy throughput như thế nào?',
        answer:
          'Tách 1.600 sản phẩm thành 16 hàng × 100 giúp tăng song song ghi gấp ~16× vì người mua đánh vào bucket ngẫu nhiên. Nhược điểm là nguy cơ báo "hết hàng giả" khi một bucket về 0 dù bucket khác còn hàng — khắc phục bằng cách thử bucket kế tiếp hoặc gộp lại khi tổng tồn kho xuống thấp.',
      },
      {
        question: 'Khi nào `SELECT ... FOR UPDATE` thực sự tốt hơn atomic conditional UPDATE?',
        answer:
          'Dùng `SELECT ... FOR UPDATE` khi luật nghiệp vụ cần kiểm tra nhiều hàng liên quan trước khi ghi (vd số dư ví, mã giảm giá và tồn kho cùng lúc). Với bất biến trên đúng 1 hàng (`qty >= 1`), atomic conditional UPDATE giữ lock chỉ vài micro-giây và bớt hẳn 1 round-trip.',
      },
    ],
    hint: 'Luôn hỏi trước: "Xác suất đụng độ trên cùng một hàng là bao nhiêu?" Đụng độ hiếm dùng OCC (version/ETag); hàng nóng dùng atomic conditional UPDATE, FOR UPDATE hoặc chia bucket.',
    edgeCases: [
      'Deadlock khi lock nhiều SKU theo thứ tự ngược nhau giữa các giỏ hàng (luôn sort SKU ID trước khi lock).',
      'Giữ `SELECT ... FOR UPDATE` trong lúc gọi HTTP sang cổng thanh toán ngoài (gây cạn connection pool).',
      'Lỗi serialization giữa READ COMMITTED và REPEATABLE READ trong PostgreSQL cần retry có giới hạn.',
      'ETag cũ bị CDN hoặc reverse proxy cache sai làm chặn các chỉnh sửa hợp lệ.',
    ],
  },
  'sd-w9-distributed-locks': {
    prompt:
      'Thiết kế cơ chế khóa phân tán (distributed lock) cho cụm billing worker để đảm bảo tại một thời điểm tối đa một worker chạy tác vụ xuất hóa đơn cho mỗi tenant, ngay cả khi worker bị crash, treo GC pause hoặc gặp phân vùng mạng.',
    functionalRequirements: [
      'Xin cấp khóa độc quyền theo tên kèm TTL (lease) cấu hình được.',
      'Chỉ cho phép giải phóng hoặc gia hạn (heartbeat) khóa nếu caller vẫn là chủ sở hữu hiện tại.',
      'Ngăn worker cũ bị treo tỉnh dậy ghi đè hỏng dữ liệu hóa đơn sau khi lease đã hết hạn.',
    ],
    nonFunctionalRequirements: [
      'Safety (tính đúng đắn): tuyệt đối không có ghi hóa đơn trùng do zombie worker.',
      'Liveness: worker chết phải tự giải phóng khóa trong thời gian lease (vd 30 giây).',
      'Độ trễ xin/trả khóa p99 < 20 ms trong cùng một region.',
    ],
    estimation:
      '500k tenant hoạt động tạo hóa đơn ngày/tháng → đỉnh ~2.000 acquire/s và ~2.000 renew/s (~4.000 ops/s). Cụm 3 node etcd/Raft xử lý thoải mái ~10k–20k linearizable writes/s với độ trễ commit nội AZ < 5 ms. Metadata khóa: 500k × 200 B = 100 MB RAM.',
    highLevelDesign: [
      'Worker xin lease độc quyền theo khóa `(tenant_id, billing_period)` từ kho điều phối tuyến tính (etcd/ZooKeeper/Postgres row).',
      'Kho điều phối cấp lease TTL (vd 30 s) và trả về `fencing_token` tăng đơn điệu (revision etcd hoặc sequence DB).',
      'Worker chạy vòng lặp gia hạn lease nền (mỗi TTL/3 = 10 s) và tự hủy xử lý nếu gia hạn thất bại.',
      'Mọi thao tác ghi vào DB hóa đơn đều đính kèm `fencing_token`; DB tự động từ chối bất kỳ write nào mang token nhỏ hơn hoặc bằng token cao nhất đã áp dụng.',
    ],
    deepDives: [
      {
        question: 'Tại sao Redis `SET key owner NX PX 30000` không đủ an toàn cho khóa đúng đắn (correctness lock)?',
        answer:
          'Thứ nhất, nhân bản bất đồng bộ leader-follower của Redis có thể làm mất khóa vừa cấp khi failover, khiến hai client cùng tưởng mình giữ khóa. Thứ hai, ngay cả với Redlock, một đợt GC pause trên Client 1 dài hơn 30 s khiến Client 2 lấy khóa mới trong khi Client 1 tỉnh dậy ghi đè dữ liệu. Chỉ có fencing token tăng đơn điệu được storage kiểm tra mới chặn được ghi sai.',
      },
      {
        question: 'Efficiency lock vs correctness lock — khi nào dùng Redis thuần vẫn ổn?',
        answer:
          'Nếu khóa chỉ nhằm tránh chạy trùng công việc vô hại để tiết kiệm CPU (vd làm ấm cache hoặc gửi digest đã có dedup ở downstream), Redis `SET NX PX` kèm Lua compare-and-delete là rất nhanh và hợp lý. Dành etcd/ZooKeeper + fencing token cho thao tác nhạy cảm về dữ liệu/tiền bạc.',
      },
    ],
    hint: 'Tách bạch hai nhiệm vụ: lease TTL đảm bảo liveness (worker chết không treo mãi); fencing token ở tầng storage đảm bảo safety (worker ngủ đông không ghi đè được dữ liệu mới).',
    edgeCases: [
      'Client 1 vô tình xóa nhầm khóa của Client 2 sau khi lease hết hạn (luôn compare-and-delete bằng `owner_id`).',
      'Đồng hồ tường (NTP) nhảy bất ngờ gây hết hạn lease sớm (dùng monotonic clock khi kiểm tra thời lượng lease).',
      'Split-brain khiến worker mất kết nối tới lock service nhưng vẫn ghi được vào DB.',
      'Job chạy quá lâu vượt TTL trong khi luồng gia hạn cũng bị kẹt cùng GC pause.',
    ],
  },
  'sd-w9-2pc-vs-saga': {
    prompt:
      'Thiết kế giao dịch đặt vé đi qua ba microservice có database riêng (Order, Flight Inventory và Payment); giải thích vì sao loại bỏ 2PC để chọn Saga, và cân nhắc giữa orchestration với choreography.',
    functionalRequirements: [
      'Điều phối chuỗi Reserve Seat → Charge Payment → Confirm Order xuyên suốt các database độc lập.',
      'Tự động nhả ghế đã giữ và đánh dấu đơn FAILED nếu thanh toán bị từ chối.',
      'Cho phép đội vận hành tra cứu chính xác bước hiện tại và trạng thái khôi phục của đơn bị kẹt.',
    ],
    nonFunctionalRequirements: [
      'Không giữ DB lock liên service trong lúc chờ API thanh toán ngoài.',
      'Đạt eventual consistency trong < 5 s ở luồng chuẩn và tự retry bước bù trừ (compensation).',
      'Mọi bước thực thi và bước bù trừ đều idempotent khi message bị giao lặp.',
    ],
    estimation:
      '1M lượt đặt vé/ngày (~12/s TB, ~120/s đỉnh). Mỗi đơn phát sinh ~4–6 command/event nội bộ → ~720 msg/s đỉnh qua Kafka/queue. Bảng trạng thái Saga: 1M dòng/ngày × 500 B ≈ 500 MB/ngày (~180 GB/năm chưa nén, dễ archive sau 90 ngày).',
    highLevelDesign: [
      'Chọn **Orchestration Saga** lưu state machine bền vững trong DB (hoặc workflow engine như Temporal) để toàn bộ luồng chuyển trạng thái nằm tại một nơi dễ quan sát.',
      'Ghi thay đổi DB cục bộ và command bước tiếp theo nguyên tử bằng **Transactional Outbox** để tránh lỗi dual-write.',
      'Phân loại các bước: `ReserveSeat` (compensatable — hoàn tác được), `ChargePayment` (pivot — điểm không quay đầu) và `SendTicketEmail` (retryable — luôn phải xong).',
      'Khi thanh toán thất bại, orchestrator gửi lệnh `ReleaseSeat` (compensating action) kèm retry + DLQ cho đến khi ghế về lại `AVAILABLE`.',
    ],
    deepDives: [
      {
        question: 'Tại sao Two-Phase Commit (2PC) kém phù hợp với kiến trúc microservices?',
        answer:
          '2PC là giao thức blocking: trong pha Prepare, mọi database giữ lock dòng và chờ lệnh Commit/Abort từ coordinator. Nếu coordinator sập hoặc mạng lag (nhất là dính PSP bên ngoài), các participant bị kẹt khóa vô thời hạn, phá vỡ availability và tạo ràng buộc cứng giữa các service. 2PC chỉ thực sự hợp trong 1 cụm NewSQL nội bộ (như Spanner).',
      },
      {
        question: 'Orchestration vs Choreography — điều gì xảy ra nếu bổ sung thêm Hotel và Car Rental?',
        answer:
          'Với 2–3 bước, Choreography (tự phát event lắng nghe nhau) giúp decoupling gọn gàng. Lên 5+ service có rẽ nhánh bù trừ phức tạp, Choreography dễ biến thành mạng nhện event ngầm khó lần dấu. Orchestration gom đồ thị quy trình về một chỗ, lộ rõ trạng thái chết và tránh vòng lặp phụ thuộc.',
      },
      {
        question: 'Làm sao xử lý việc Saga thiếu tính Isolation (đọc nhầm trạng thái trung gian)?',
        answer:
          'Dùng các biện pháp ngữ nghĩa (semantic countermeasures): luôn có trạng thái trung gian `PENDING` / `RESERVED` thay vì nhảy thẳng `CONFIRMED`, gắn version/lock flag để saga khác không đặt trùng ghế, và chạy job đối soát định kỳ cho các saga kẹt quá ngưỡng thời gian.',
      },
    ],
    hint: 'Luôn phân loại rõ 3 nhóm bước trong Saga (Compensatable, Pivot, Retryable) và ghép mỗi bước với Transactional Outbox + Idempotency Key.',
    edgeCases: [
      'Bước bù trừ (`ReleaseSeat`) bị lỗi mạng tạm thời và phải retry an toàn qua DLQ.',
      'Phản hồi đến trễ (out-of-order) sau khi bước đó đã timeout và bị hoàn tác.',
      'Orchestrator crash ngay giữa lúc commit state cục bộ và gửi command kế tiếp (giải quyết bằng outbox).',
      'Hai saga đồng thời cố giữ cùng một ghế khi cả hai cùng thấy trạng thái `PENDING`.',
    ],
  },
  'sd-w9-idempotent-payments': {
    prompt:
      'Thiết kế endpoint thu tiền (`POST /v1/charges`) đảm bảo khách hàng chỉ bị trừ tiền đúng một lần ngay cả khi client retry, load balancer failover, webhook lặp hoặc cổng thanh toán (PSP) bị timeout.',
    functionalRequirements: [
      'Chấp nhận header `Idempotency-Key` do client sinh ra trên mọi request tạo giao dịch.',
      'Trả về y hệt response gốc (status code + body) khi gửi lại một key đã hoàn tất.',
      'Từ chối (422) nếu client tái sử dụng key cũ nhưng lại đổi nội dung payload (vd đổi số tiền).',
      'Ghi bút toán sổ cái kép (double-entry ledger) bất biến cho mọi khoản thu và hoàn tiền đã chốt.',
    ],
    nonFunctionalRequirements: [
      'Tuyệt đối không trừ tiền hai lần (exactly-once financial effect).',
      'Lưu giữ idempotency key tối thiểu 24–72 giờ để phục vụ retry an toàn.',
      'Đảm bảo strong ACID consistency bên trong database sổ cái nội bộ.',
    ],
    estimation:
      '5M giao dịch/ngày (~58 QPS TB, ~600 QPS đỉnh). Bản ghi idempotency ~1 KB → 5M × 1 KB = 5 GB/ngày (~15 GB cửa sổ TTL 72 giờ trong Postgres partition hoặc KV nhanh). Sổ cái kép ghi 2 dòng/giao dịch = 10M dòng/ngày (~200 B/dòng = 2 GB/ngày, ~730 GB/năm).',
    highLevelDesign: [
      'Trong một transaction DB, chèn nguyên tử `(merchant_id, idempotency_key)` với `status = STARTED` và `sha256(body)` trước khi thực hiện bất kỳ tác động ngoài nào.',
      'Chuyển tiếp chính token idempotency đó xuống PSP bên ngoài để nếu timeout mạng phải retry thì PSP cũng không trừ thẻ lần hai.',
      'Khi PSP phản hồi (hoặc xác nhận qua webhook), cập nhật trạng thái thanh toán, chèn cặp bút toán debit/credit vào sổ cái kép và lưu response cuối cùng vào bản ghi idempotency trong cùng một transaction.',
      'Chạy job đối soát (reconciliation) hằng đêm so khớp sổ cái nội bộ với file quyết toán của PSP để bắt mọi sai lệch âm thầm.',
    ],
    deepDives: [
      {
        question: 'Chuyện gì xảy ra nếu app server crash ngay sau khi PSP đã trừ tiền nhưng trước khi DB nội bộ kịp commit?',
        answer:
          'Vì bản ghi idempotency vẫn kẹt ở `STARTED` (hoặc `UNKNOWN`) và ta đã lưu `psp_idempotency_key` gửi đi, lần retry sau hoặc worker nền sẽ gọi API GET kiểm tra trạng thái thực tế phía PSP (tuyệt đối không gửi lệnh trừ mới mù quáng) rồi chốt payment + ledger gọn gàng.',
      },
      {
        question: 'Tại sao dùng sổ cái kép append-only thay vì `UPDATE wallets SET balance = balance + X`?',
        answer:
          'Ghi đè trực tiếp cột số dư sẽ xóa sạch dấu vết lịch sử và rất khó truy tìm bug. Sổ cái kép ghi các bút toán bất biến có tổng bằng 0 (`SUM(debits) == SUM(credits)`), giúp kiểm toán từng xu và sửa sai bằng bút toán đảo (reversal) thay vì sửa dữ liệu quá khứ.',
      },
    ],
    hint: 'Nhớ quy tắc vàng của thanh toán: client tự sinh Idempotency-Key TRƯỚC khi gửi, server khóa key bằng unique constraint TRƯỚC khi gọi PSP, và batch reconciliation chốt sổ sự thật cuối ngày.',
    edgeCases: [
      'Hai request giống hệt nhau chạm hai server stateless cùng một mili-giây (unique index DB chọn người thắng).',
      'Client vô tình tái sử dụng cùng key nhưng thay đổi số tiền (trả ngay 422).',
      'Webhook PSP đến lặp hoặc sai thứ tự (dedup theo `event_id` và chỉ cho chuyển trạng thái tiến một chiều).',
      'Lỗi thiết kế tự sinh idempotency key ở server (mỗi lần client retry lại tạo key mới!).',
    ],
  },
  'sd-w9-inventory-holds-ttl': {
    prompt:
      'Thiết kế phân hệ giữ chỗ tồn kho (reservation hold) cho nền tảng hàng không hoặc bán vé, nơi khách giữ ghế trong 10 phút lúc checkout và các lượt giữ bị bỏ dở tự động quay về kho trống.',
    functionalRequirements: [
      'Giữ tạm thời một hoặc nhiều ghế/sản phẩm trong 10 phút một cách nguyên tử.',
      'Chuyển lượt giữ đang còn hiệu lực sang đã bán (confirmed) khi thanh toán thành công.',
      'Nhả ghế ngay lập tức khi người dùng hủy hoặc tự động giải phóng sau khi hết hạn TTL.',
    ],
    nonFunctionalRequirements: [
      'Không cấp trùng cùng một ghế kể cả ngay tại ranh giới hết hạn.',
      'Ghế hết hạn phải hiển thị và đặt lại được trong vòng vài giây.',
      'Đọc sơ đồ ghế khả dụng cao, không bị kẹt bởi thao tác ghi checkout.',
    ],
    estimation:
      'Đợt mở bán lớn: 20.000 ghế, 100k người xem đồng thời tạo ~5.000 lượt giữ/s đỉnh và ~50k lượt đọc sơ đồ/s. Tập dữ liệu nóng 20k ghế × 256 B ≈ 5 MB — nằm gọn trong RAM trong khi Postgres giữ vai trò nguồn sự thật (source of truth).',
    highLevelDesign: [
      'Mô hình hóa ghế thành state machine 3 trạng thái chặt chẽ (`AVAILABLE → HELD → SOLD`) với `hold_expires_at` tính bằng đồng hồ server.',
      'Thực hiện giữ nhiều ghế trong 1 transaction bằng atomic conditional UPDATE (sort theo `seat_id`) để tránh giữ nửa vời và deadlock.',
      'Kết hợp **lazy expiry** (coi `status = HELD AND hold_expires_at < NOW()` là còn trống ngay trong câu SQL) với worker dọn rác nền để mở lại ghế và đồng bộ cache.',
      'Cộng thêm khoảng ân hạn 30 giây phía server trước khi hủy cứng để thanh toán bấm ở giây `0:01` vẫn kịp hoàn tất.',
    ],
    deepDives: [
      {
        question: 'Redis TTL vs PostgreSQL `hold_expires_at` — nên đặt nguồn sự thật ở đâu?',
        answer:
          'Redis `SET NX EX 600` cực nhanh để hấp thụ spike flash sale và chặn click trùng ngay ở biên. Tuy nhiên keyspace notification của Redis chỉ là best-effort và failover bất đồng bộ có thể làm rơi lock. Hãy giữ unique constraint / conditional `hold_expires_at` ở PostgreSQL làm nguồn sự thật cuối cùng khi xác nhận mua.',
      },
      {
        question: 'Nếu người dùng bấm thanh toán lúc 9:59 nhưng webhook báo thành công lúc 10:05 (sau khi hold đã hết hạn) thì sao?',
        answer:
          'Kiểm tra trạng thái ghế trong transaction xác nhận: nếu ghế vẫn `AVAILABLE` (chưa ai mua), giữ lại và chuyển `SOLD`. Nếu người khác đã mua mất, tự động kích hoạt bước Saga hoàn tiền và thông báo ngay cho khách thay vì bán lố.',
      },
    ],
    hint: 'Đừng chỉ phụ thuộc vào cron job quét dọn để hết hạn hold — hãy thêm điều kiện lazy expiry thẳng vào WHERE của câu SELECT/UPDATE để ghế hết hạn mở lại tức thì.',
    edgeCases: [
      'Giữ nhiều ghế thất bại một phần (chọn A12 & A13 nhưng A13 đã mất → bắt buộc rollback cả A12).',
      'Bot liên tục tạo và bỏ dở hold để ghim hàng (giới hạn số hold/user + xác thực tài khoản/CAPTCHA).',
      'Lệch đồng hồ giữa app server và DB (luôn tính `hold_expires_at` bằng `NOW()` của DB).',
    ],
  },
  'sd-w9-online-auction': {
    prompt:
      'Thiết kế nền tảng đấu giá trực tuyến thời gian thực (kiểu eBay/StockX) chịu được bão đặt giá (sniping burst) ở 10 giây cuối, đảm bảo thứ tự bid chặt chẽ, gia hạn chống sniping và cập nhật giá bị vượt (outbid) trực tiếp.',
    functionalRequirements: [
      'Đặt giá trên phiên đấu giá đang mở; từ chối bid không lớn hơn hẳn `current_price + min_increment`.',
      'Hỗ trợ đặt giá tự động (proxy bid) tới mức trần bí mật của người dùng.',
      'Đẩy giá cao nhất mới theo thời gian thực tới hàng nghìn người đang xem.',
      'Đóng phiên chính xác tại `end_time` (có tùy chọn gia hạn mềm nếu có bid giây cuối) và báo người thắng.',
    ],
    nonFunctionalRequirements: [
      'Strong consistency và thứ tự toàn phần chặt chẽ cho mọi bid được chấp nhận trên từng `auction_id`.',
      'Độ trễ đặt giá p99 < 200 ms ngay cả trong 10 giây cuối.',
      'Mở rộng đọc/phát sóng cho 50k người xem đồng thời trên một phiên viral.',
    ],
    estimation:
      '10M phiên đang mở; phiên viral thu hút 50.000 người xem và 2.000 bid/s trong 10 giây cuối. Toàn hệ thống: ~5.000 bid writes/s đỉnh, ~200k view reads/s. Phát sóng 2 bản tin giá/s × 50k người xem = 100k WebSocket frames/s (~10 WS gateway pod tải thoải mái).',
    highLevelDesign: [
      'Phân vùng (partition) các bid đi vào theo `auction_id` (qua key Kafka hoặc shard DB lock nóng) để mọi bid của một món đồ được kiểm tra tuần tự hoàn toàn, không bị bão retry OCC.',
      'Trong bộ kiểm tra bid, thực thi nguyên tử kiểm tra `status = ACTIVE`, `server_now < end_time` và tính giá mới dựa trên các proxy bid đang lưu.',
      'Ghi nối tiếp bất biến mọi bid hợp lệ vào bảng `bids` và phát event `BID_UPDATED` (kèm `seq` tăng đơn điệu) sang Redis Pub/Sub / event bus.',
      'Fan-out cập nhật tới các WebSocket gateway đang theo dõi `auction_id`, có throttle (vd tối đa 2–5 lần đẩy UI/s) trên phiên quá nóng.',
    ],
    deepDives: [
      {
        question: 'Làm sao chịu nổi bão sniping 2.000 bids/s trên duy nhất một phiên đấu giá mà không giết Postgres?',
        answer:
          'Phương án A: Đưa actor/consumer Kafka được phân vùng theo `auction_id` đứng trước Postgres để xử lý tuần tự trong RAM rồi batch ghi không tốn lock contention. Phương án B: Dùng Redis Lua script làm chốt gác nguyên tử loại ngay các bid thấp hơn `current_price` trước khi chạm tới Postgres.',
      },
      {
        question: 'Làm sao chốt phiên công bằng đúng `end_time` mà không bị race condition?',
        answer:
          'Không bao giờ tin timestamp từ client. Bộ xử lý bid dùng duy nhất giờ server (hoặc Kafka offset). Scheduler đóng phiên gửi lệnh `CLOSE_AUCTION` vào ĐÚNG cùng partition/lock của `auction_id`; khi xử lý xong sẽ chuyển sang `ENDED` và phát event kích hoạt Payment Saga cho người thắng.',
      },
    ],
    hint: 'Phân vùng chặt theo `auction_id` — không cần thứ tự toàn cục giữa hai món đồ khác nhau, còn xử lý tuần tự theo từng phiên sẽ triệt tiêu deadlock và bão retry.',
    edgeCases: [
      'Hai người đặt cùng mức trần proxy bid (phân xử theo timestamp chấp nhận sớm hơn).',
      'Người đang dẫn đầu tự nâng giá (không được tự đẩy giá chốt của chính mình lên cao vô lý).',
      'Gia hạn mềm (soft-close): bid trong 60 s cuối kéo dài `end_time` thêm 60 s nhưng có trần số lần tối đa.',
      'Mạng trễ làm UI nhận nhầm frame `current_price` cũ (dùng `seq` đơn điệu để bỏ qua bản tin cũ).',
    ],
  },
  'sd-w9-ticketmaster': {
    prompt:
      'Thiết kế nền tảng bán vé sự kiện như Ticketmaster hỗ trợ tìm sự kiện, chọn ghế trên sơ đồ tương tác, giữ ghế tạm thời và chịu được đợt flash sale khi 1.000.000 fan cùng tranh 20.000 ghế sân vận động.',
    functionalRequirements: [
      'Tìm kiếm, xem sự kiện, địa điểm và sơ đồ ghế trống gần thời gian thực.',
      'Chọn và giữ tạm các ghế cụ thể trong 10 phút lúc thanh toán.',
      'Hoàn tất mua vé nguyên tử và phát hành vé QR có chữ ký xác thực.',
      'Điều tiết công bằng lưu lượng flash sale tăng vọt bằng phòng chờ ảo (virtual waiting room).',
    ],
    nonFunctionalRequirements: [
      'Tuyệt đối không bán trùng ghế (strong consistency khi giữ và chốt vé).',
      'Availability cao & đọc nhanh sơ đồ ghế (chấp nhận eventual consistency ~1–2 s khi duyệt).',
      'Hấp thụ 100k+ người dùng đồng loạt bấm mua lúc mở bán mà không gây sập dây chuyền.',
    ],
    estimation:
      'Siêu concert: 20.000 ghế, 1.000.000 fan trực chờ tại T=0. Nếu không điều tiết, 1M người refresh mỗi 2 s = 500k QPS. Với Virtual Waiting Room cho vào 500 người/s (mỗi người mua mất ~2–5 phút), số người xem sơ đồ đỉnh giảm còn ~150k và tốc độ ghi giữ ghế ổn định ở ~1.000–2.000 QPS — một Postgres primary gánh gọn.',
    highLevelDesign: [
      'Phục vụ thông tin tĩnh và bố cục sân khấu qua CDN; phục vụ trạng thái ghế khả dụng nhanh từ Redis cache (chấp nhận trễ 1–2 s lúc duyệt xem).',
      'Đặt **Virtual Waiting Room** (Redis Sorted Set / hàng đợi FIFO) ở biên cho sự kiện nóng: cấp admission JWT ngắn hạn theo tốc độ DB chịu được.',
      'Gửi request giữ ghế tới Booking Service trên PostgreSQL dùng atomic conditional UPDATE (`AVAILABLE` hoặc `HELD` đã hết hạn) kèm TTL 10 phút theo giờ server.',
      'Thực hiện chốt vé theo **Orchestrated Payment Saga**: kiểm tra hold còn hạn → trừ tiền PSP với idempotency key → đánh dấu `SOLD`, sinh vé QR ký số và phát event gửi email qua outbox.',
    ],
    deepDives: [
      {
        question: 'Tại sao Virtual Waiting Room quan trọng hơn hẳn việc chỉ thêm Postgres read replica?',
        answer:
          'Read replica chỉ giúp phần đọc duyệt xem, còn giữ ghế là thao tác *ghi* dồn vào cùng 20.000 hàng của một sự kiện. Thêm app server chỉ đổ gấp 100× tranh chấp khóa xuống đúng một primary DB. Admission control biến vách đá thẳng đứng 1M user thành dòng chảy đều đặn để DB xử lý an toàn.',
      },
      {
        question: 'Làm sao giữ sơ đồ ghế luôn tươi mới mà không giã trực tiếp xuống Postgres?',
        answer:
          'Giữ Redis hash `event:{id}:seats` cập nhật qua CDC/outbox mỗi khi ghế đổi trạng thái và phục vụ `GET /seats` từ Redis hoặc edge cache ngắn (1 s) kèm SSE delta tùy chọn. Coi Postgres duy nhất là người gác cổng khi user thực sự bấm Reserve.',
      },
      {
        question: 'Làm sao chặn bot phe vé giữ sạch ghế qua các request hold?',
        answer:
          'Phòng vệ nhiều lớp: yêu cầu tài khoản/SĐT xác thực mới được xếp hàng, giới hạn số hold và số vé/user/thẻ thanh toán, áp token-bucket rate limit theo IP và account ở API gateway, và bật bot challenge trước khi cấp admission JWT.',
      },
    ],
    hint: 'Điểm ăn tiền nhất của Ticketmaster là **tách quy mô đọc duyệt xem (CDN/Redis) khỏi điểm nóng ghi (Waiting Room + atomic DB hold TTL)** — đừng bao giờ để 1M người mua đánh thẳng xuống Postgres.',
    edgeCases: [
      'Thanh toán thành công ngay sau khi hold vừa hết hạn (tự hoàn tiền hoặc giữ lại nếu ghế vẫn trống).',
      'Người dùng lỡ F5 mất tab làm rớt vị trí hàng chờ (gắn vị trí queue theo session cookie + Redis TTL).',
      'Bot bỏ qua UI gọi thẳng `POST /holds` (bắt buộc kiểm tra chữ ký admission JWT tại API Gateway).',
      'Shard DB chứa mega-concert quá nóng (shard theo `event_id`; tách sự kiện siêu lớn sang DB riêng).',
    ],
  },

  // =========================================================================
  // WEEK 10 — RELIABILITY, RATE LIMITING & OBSERVABILITY
  // =========================================================================
  'sd-w10-rate-limiting-algos': {
    prompt:
      'So sánh Token Bucket, Leaky Bucket, Fixed Window Counter, Sliding Window Log và Sliding Window Counter cho 3 API: (1) public REST API cho phép burst ngắn, (2) bộ gửi webhook tới server đối tác yếu, và (3) endpoint gửi OTP đăng nhập nghiêm ngặt (tối đa 5 lần/phút).',
    functionalRequirements: [
      'Phân loại request cho phép hoặc từ chối (`429 Too Many Requests`) theo quota cấu hình cho từng key.',
      'Trả kèm header `Retry-After` và số lượt còn lại để client tuân thủ.',
      'Chọn đúng thuật toán theo ràng buộc workload (khả năng burst, độ chặt chẽ, bộ nhớ).',
    ],
    nonFunctionalRequirements: [
      'Dung lượng bộ nhớ < 100 B/user đang hoạt động với API thông thường.',
      'Độ trễ kiểm tra p99 < 2 ms.',
      'Không bị race condition khi nhiều request cùng ập tới cho một key.',
    ],
    estimation:
      '10M user API, 100k QPS tổng. Sliding Window Log lưu 100 timestamp × 8 B = 800 B/user → ~8 GB RAM (phình tuyến tính theo limit!). Token Bucket / Sliding Window Counter chỉ lưu ~2 con số (~64–80 B kể cả overhead Redis) ≈ 800 MB RAM — tiết kiệm gấp 10× và không phụ thuộc độ lớn limit.',
    highLevelDesign: [
      'Dùng **Token Bucket** cho public REST API: cho phép burst hợp lệ ngắn hạn (vd tải trang bắn 15 API cùng lúc) mà vẫn giữ tốc độ trung bình trong O(1) RAM.',
      'Dùng **Leaky Bucket** (hàng đợi FIFO xả đều) cho outbound webhook để đảm bảo server đối tác yếu không bao giờ bị sốc đỉnh tải.',
      'Dùng **Sliding Window Log** (đếm chính xác từng timestamp với k=5 rất nhỏ) hoặc Redis Lua Token Bucket cho endpoint bảo mật nghiêm ngặt như OTP.',
      'Thực thi toàn bộ logic kiểm tra trong Redis Lua script nguyên tử để chặn race condition đọc-rồi-cộng.',
    ],
    deepDives: [
      {
        question: 'Tại sao Fixed Window Counter dễ bị kẻ gian vượt mặt?',
        answer:
          'Với giới hạn 100 req/phút, client có thể bắn 100 request lúc `00:59` và tiếp 100 request lúc `01:01` — lọt 200 request (gấp đôi limit) chỉ trong 2 giây ngay mép đổi cửa sổ. Sliding Window Counter sửa lỗi này rất rẻ bằng trọng số phần chồng lấn.',
      },
      {
        question: 'Vì sao nên ghép Concurrent-request Limiter bên cạnh QPS Rate Limiter?',
        answer:
          'Như Stripe từng chia sẻ, một client chỉ gửi 5 req/s vẫn có thể làm cạn worker thread nếu mỗi request chạy truy vấn nặng 10 giây (chiếm 50 thread song song!). Concurrency limiter giới hạn số request đang xử lý đồng thời của từng tenant bất kể tốc độ gửi.',
      },
    ],
    hint: 'Luôn gắn lựa chọn thuật toán với chi phí RAM/user VÀ nhu cầu của hệ thống đích (cần làm phẳng tuyệt đối → Leaky; thân thiện burst UX → Token).',
    edgeCases: [
      'Lệch đồng hồ giữa các gateway khi tự truyền `now` vào Redis (hãy dùng `TIME` của Redis trong Lua).',
      'Bão retry đồng bộ khi hàng nghìn client thử lại đúng giây `X-RateLimit-Reset`.',
      'Quên gắn TTL cho key làm Redis OOM vì hàng triệu IP vãng lai chỉ gọi 1 lần.',
    ],
  },
  'sd-w10-timeouts-retries-cb': {
    prompt:
      'Một API service gọi 3 service phía sau (Catalog, Pricing, Recommendations). Gần đây việc Recommendations chậm 3 giây đã lan thành sập toàn bộ luồng checkout. Hãy thiết kế lại tầng chịu lỗi outbound client.',
    functionalRequirements: [
      'Áp đặt connect timeout và read timeout rõ ràng cho mọi lời gọi RPC downstream.',
      'Retry an toàn các lỗi thoáng qua bằng exponential backoff có trần và jitter.',
      'Ngắt mạch (circuit breaker) và trả dữ liệu fallback khi Recommendations tiếp tục lỗi.',
    ],
    nonFunctionalRequirements: [
      'Recommendations sập hoàn toàn KHÔNG được ảnh hưởng Catalog/Pricing/Checkout.',
      'Tải retry bị khóa dưới 10% lưu lượng bình thường (retry budget) để tránh retry storm.',
      'Tự động thăm dò phục hồi khi dependency ổn định trở lại.',
    ],
    estimation:
      'Chuỗi checkout xử lý 5.000 QPS. Không có timeout, treo 3 s chiếm `5.000 × 3 = 15.000` socket/thread đồng thời → OOM tức thì. Với timeout 200 ms (bám p99.9) và bulkhead giới hạn tối đa 100 call song song tới Recommendations, bán kính ảnh hưởng bị khóa dưới ~2% công suất worker.',
    highLevelDesign: [
      'Cấp connection/thread pool riêng (**Bulkhead**) cho Recommendations tách khỏi luồng checkout cốt lõi để độ trễ không lan chéo.',
      'Đặt connect/read timeout bám sát p99.9 của downstream (truyền kèm **deadline** giảm dần qua từng hop).',
      'Chỉ retry lỗi tạm thời của request idempotent (`503`, reset kết nối) ở DUY NHẤT một tầng bằng capped exponential backoff + **Full Jitter** (`rand(0, min(cap, base * 2^attempt))`) dưới trần retry budget 10%.',
      'Bọc service phụ bằng **Circuit Breaker** (`CLOSED → OPEN → HALF-OPEN`) để fail-fast sang fallback cache/mặc định khi tỉ lệ lỗi vượt ngưỡng.',
    ],
    deepDives: [
      {
        question: 'Tại sao retry lồng nhiều tầng (Client + Gateway + Service A + Service B) lại gây sập hệ thống?',
        answer:
          'Nếu cả 4 tầng đều retry 3 lần khi lỗi, một request lỗi đơn lẻ nhân thành `4^3 = 64×` hoặc `3^4 = 81×` tải dội xuống backend đang hấp hối! Chỉ retry tại đúng một tầng rõ ràng và truyền header/deadline budget để tránh nhân bão.',
      },
      {
        question: 'Full Jitter vs Equal Jitter vs không có Jitter khác nhau thế nào trên biểu đồ tải?',
        answer:
          'Không jitter tạo các đỉnh sóng cộng hưởng đúng mốc `1s, 2s, 4s` khi client lỗi cùng lúc. Equal jitter rải nửa cửa sổ; Full Jitter (`random(0, sleep)`) cho tổng công việc phía server thấp nhất và đường hồi phục phẳng nhất trong mô phỏng của AWS.',
      },
    ],
    hint: 'Nghĩ theo bộ 5 phòng thủ đồng thời: Bulkhead + Timeout/Deadline + Single-layer Full-Jitter Retry Budget + Circuit Breaker + Graceful Fallback.',
    edgeCases: [
      'Retry `POST /payments` thiếu idempotency key (gây trừ tiền hai lần).',
      'Retry các mã lỗi `400`/`401`/`403` (lãng phí tải cho lỗi vĩnh viễn phía client).',
      'Circuit breaker mở nhầm trên service tải thấp (bắt buộc có ngưỡng `minRequests`).',
      'Trạng thái HALF-OPEN đẩy dồn 100% tải lại một lúc khiến service vừa sống dậy lại ngã quỵ.',
    ],
  },
  'sd-w10-multi-region-rpo-rto': {
    prompt:
      'Thiết kế kiến trúc dự phòng thảm họa đa vùng (multi-region DR) cho một ứng dụng SaaS toàn cầu đang chạy duy nhất tại `us-east-1`, so sánh Pilot Light, Warm Standby và Active-Active theo mục tiêu RPO/RTO và chi phí.',
    functionalRequirements: [
      'Phục vụ người dùng từ region gần nhất còn khỏe mạnh kèm tự động failover bằng DNS/global LB.',
      'Bảo vệ dữ liệu workspace khách hàng trước lỗi mất 1 AZ hoặc mất cả 1 region.',
      'Chuyển ngược (fail back) sạch sẽ về region chính sau khi phục hồi mà không làm mất ghi mới.',
    ],
    nonFunctionalRequirements: [
      'Mục tiêu availability 99,99% (<= 4,3 phút downtime/tháng) cho luồng đọc workspace cốt lõi.',
      'RPO <= 60 s và RTO <= 5 phút cho kịch bản sập cả region.',
      'Tránh xung đột ghi multi-master đối với metadata cộng tác.',
    ],
    estimation:
      '2M DAU (~40% EU, ~40% US, ~20% APAC), DB chính 10 TB tăng 100 GB/ngày (~1,2 MB/s luồng WAL). Nhân bản WAL bất đồng bộ US-East → EU-West thêm ~70–85 ms RTT (đạt dư mục tiêu RPO 60 s). Quorum đồng bộ xuyên đại dương sẽ cộng +80 ms vào MỌI lệnh ghi — quá chậm cho thao tác tương tác.',
    highLevelDesign: [
      'Ghim mỗi tenant vào một **home region** (US hoặc EU) để lệnh ghi thường ngày đi gọn trong 1 region với strong consistency và độ trễ thấp.',
      'Nhân bản ghi bất đồng bộ sang region dự phòng (**Warm Standby**) kèm giám sát replica lag liên tục (< 5 s thường, trần RPO 60 s).',
      'Triển khai app fleet stateless, load balancer và backup đa AZ ở cả hai region kèm health check DNS TTL thấp.',
      'Thực hiện bước **fencing / tăng epoch** khi promote replica và diễn tập GameDay tự động hằng quý để kiểm chứng RTO thực tế.',
    ],
    deepDives: [
      {
        question: 'Warm Standby vs Active-Active vs Pilot Light — hướng nào khớp RPO < 60 s, RTO < 5 phút?',
        answer:
          'Backup/Restore có RTO tính bằng giờ (quá chậm). Pilot Light chỉ chạy DB replica nhưng tắt app fleet (scale lên tốn 10–30 phút, rủi ro cao). **Warm Standby** giữ sẵn DB replica + cụm app pod nhỏ đang chạy nên failover xong trong 2–5 phút với chi phí hợp lý. Full Active-Active (RTO ~0) kéo theo bài toán xung đột liên vùng cực phức tạp.',
      },
      {
        question: 'Làm sao chặn split-brain khi `us-east-1` mất kết nối tới health check nhưng thực ra vẫn đang chạy?',
        answer:
          'Dùng witness/quorum ngoài băng hoặc control-plane fencing (thu hồi quyền ghi IAM/network của primary cũ) trước khi promote replica. Đừng bao giờ dựa duy nhất vào DNS TTL để quyết định ai là leader ghi.',
      },
    ],
    hint: 'Luôn mở đầu câu trả lời DR bằng 2 con số RPO (mức mất dữ liệu chịu được) và RTO (thời gian downtime chịu được) — để chính chúng dẫn ra kiến trúc.',
    edgeCases: [
      'Client cache DNS bất chấp TTL thấp (giảm thiểu bằng Anycast / global proxy kiểu Cloudflare).',
      'Cache lạnh ở region failover làm sập luôn DB vừa promote (pre-warm hoặc load shedding).',
      'Lệch schema migration hoặc thiếu secret IAM ở region dự phòng (chỉ lộ ra khi chạy GameDay định kỳ).',
    ],
  },
  'sd-w10-observability-slo': {
    prompt:
      'Thiết kế chiến lược observability, định nghĩa SLI/SLO và luật cảnh báo cho một API checkout nhiều microservice đang bị báo động giả (false positive) ồn ào và truy tìm nguyên nhân sự cố chậm chạp.',
    functionalRequirements: [
      'Định nghĩa SLI và SLO lấy trải nghiệm người dùng làm trung tâm cho độ sẵn sàng và độ trễ checkout.',
      'Liên kết metrics, structured logs và distributed traces thông qua một `trace_id` duy nhất.',
      'Cảnh báo on-call bằng tốc độ đốt error budget (multi-window burn rate) thay vì ngưỡng CPU thô.',
    ],
    nonFunctionalRequirements: [
      'Overhead telemetry < 2% CPU/latency trên đường nóng checkout.',
      'Ít nhiễu cảnh báo: chỉ gọi on-call khi trải nghiệm người dùng hoặc error budget thực sự bị đe dọa.',
      'Kiểm soát chi phí lưu trữ dù QPS cao (tail-based sampling + giới hạn cardinality label).',
    ],
    estimation:
      'Checkout API 10.000 QPS: structured JSON logs 1 KB/req = 10 MB/s (~864 GB/ngày thô → ~170 GB/ngày nén). Trace 100% mọi span tốn ~2–5 TB/ngày → sample 1% request thường + 100% lỗi/chậm (>500 ms) để giảm ~95% dung lượng mà vẫn bắt trọn mọi bug.',
    highLevelDesign: [
      'Gắn OpenTelemetry SDK phát header W3C `traceparent` để mọi span downstream và JSON log đều mang cùng `trace_id`.',
      'Đẩy RED metrics ít label (Rate, Errors, Duration histogram) về TSDB (Prometheus/Mimir) cho dashboard và cảnh báo SLO nhanh.',
      'Đi qua OTel Collector dùng **tail-based sampling** (giữ 100% trace lỗi/chậm, 1% trace bình thường) để tiết kiệm chi phí.',
      'Thay alert hạ tầng bằng **multi-window SLO burn-rate alerts** (đốt nhanh → page ngay; đốt chậm → tạo ticket sáng hôm sau).',
    ],
    deepDives: [
      {
        question: 'Tại sao TUYỆT ĐỐI không gắn `user_id` hoặc `order_id` làm label trong Prometheus metric?',
        answer:
          'Mỗi tổ hợp label duy nhất sinh thêm một time series mới trong RAM và inverted index. Hàng triệu `user_id` gây cardinality explosion làm OOM TSDB. Giữ metric label thật gọn (`service`, `route`, `status_class`, `region`) và đẩy ID chi tiết sang trace/structured log.',
      },
      {
        question: 'Head-based vs tail-based trace sampling — đánh đổi là gì?',
        answer:
          'Head-based chọn ngẫu nhiên ngay từ đầu khi chưa biết request có lỗi không (rẻ, stateless, nhưng rớt mất 99% lỗi hiếm). Tail-based giữ tạm span ở collector để lưu 100% request lỗi/chậm, đổi lại tốn thêm RAM collector và cần route theo `trace_id`.',
      },
    ],
    hint: 'Trình bày theo trục **SLI → SLO → Error Budget → Burn-rate alert** và nêu rõ: metrics báo *có lỗi gì*, traces chỉ *chậm ở đâu*, logs giải thích *tại sao lỗi*.',
    edgeCases: [
      'Vô tình ghi PII/token thẻ vào JSON error log (lọc bỏ ở SDK/collector).',
      'Hạ tầng monitoring sập đúng lúc sự cố production (chạy tách cụm/region riêng).',
      'Tính p99 toàn cụm sai bằng cách lấy trung bình p99 từng pod (phải gộp raw histogram buckets!).',
    ],
  },
  'sd-w10-security-basics': {
    prompt:
      'Thực hiện security design review nhanh cho một B2B REST API multi-tenant (`GET /v1/orgs/{orgId}/invoices/{invoiceId}`), bao quát xác thực, phân quyền, thu hồi token, mã hóa và chống lạm dụng.',
    functionalRequirements: [
      'Xác thực người dùng và ứng dụng bên thứ ba qua OAuth 2.0 / OIDC.',
      'Thực thi phân quyền nghiêm ngặt cấp tenant và cấp object trên mọi API call.',
      'Thu hồi nhanh phiên bị lộ và bảo vệ dữ liệu nhạy cảm khi truyền (in-transit) lẫn khi lưu (at-rest).',
    ],
    nonFunctionalRequirements: [
      'Độ trễ kiểm tra JWT stateless < 1 ms ở API gateway.',
      'Ngăn chặn OWASP API1 (BOLA/IDOR), API2 (broken auth) và API4 (lạm dụng tài nguyên).',
      'Lưu đầy đủ audit trail cho thay đổi quyền và các thao tác đọc nhạy cảm.',
    ],
    estimation:
      '50k seat hoạt động phát sinh 10k QPS. Kiểm tra JWT EdDSA/RS256 stateless chỉ tốn ~0,05 ms CPU/call nhờ cache public key JWKS (refresh mỗi giờ), tránh được 10k query DB xác thực/s. Danh sách thu hồi (chỉ chứa `jti` bị khóa trong TTL 15 phút) nhỏ hơn 5k phần tử (~500 KB trong Redis).',
    highLevelDesign: [
      'Xác thực bằng OAuth 2.0 Authorization Code + PKCE (OIDC), cấp access JWT ngắn hạn (15 phút) kèm refresh token HttpOnly có xoay vòng (rotation).',
      'Kiểm tra chữ ký và hạn JWT tại API Gateway bằng JWKS đã cache; truyền danh tính đã xác minh vào nội bộ qua mTLS.',
      'Thực thi **Object-Level Authorization (chống BOLA)** ngay trong câu truy vấn backend/DB (`WHERE org_id = jwt.org_id`), không bao giờ tin ID trên URL.',
      'Mã hóa truyền tải TLS 1.3 và lưu trữ AES-256 + KMS envelope encryption; băm mật khẩu bằng Argon2id; rate limit gắt endpoint auth/OTP.',
    ],
    deepDives: [
      {
        question: 'Stateless JWT vs opaque server-side session token — đánh đổi cốt lõi là gì?',
        answer:
          'Stateless JWT tránh được 1 lần gọi Redis mỗi request và scale đa vùng rất gọn, nhưng không thu hồi tức thì trước lúc hết hạn. Giảm thiểu bằng cách giữ access token thật ngắn (5–15 phút), xoay vòng refresh token trong Redis/SQL, cộng thêm một denylist rất nhỏ cho tài khoản bị khóa khẩn cấp.',
      },
      {
        question: 'Vì sao xoay vòng refresh token (rotation) tự động phát hiện được đánh cắp?',
        answer:
          'Mỗi lần refresh đổi R1 lấy R2 trong cùng một `family_id`. Nếu kẻ tấn công lấy trộm R1 và dùng lại sau khi người dùng thật đã đổi sang R2, server phát hiện token cũ bị replay và lập tức thu hồi toàn bộ `family_id`, ép đăng nhập lại.',
      },
    ],
    hint: 'Đi lần lượt 4 trụ cột bảo mật: AuthN (OAuth/short JWT), AuthZ (object-level BOLA check), Crypto (TLS 1.3 + KMS + Argon2id), Abuse (rate limit + audit log).',
    edgeCases: [
      'Tấn công JWT `alg: "none"` hoặc key confusion (chốt cứng danh sách thuật toán ký hợp lệ).',
      'Lỗi BOLA khi kẻ xấu sửa `invoiceId` trên URL để đọc hóa đơn tenant khác.',
      'SSRF khi API tải URL webhook/avatar do người dùng cung cấp (chặn dải IP nội bộ `169.254.169.254`, `10.0.0.0/8`).',
    ],
  },
  'sd-w10-rate-limiter': {
    prompt:
      'Thiết kế hệ thống giới hạn lưu lượng API phân tán (distributed rate limiter) cho nền tảng multi-tenant phục vụ 100.000 requests/giây qua nhiều API gateway stateless.',
    functionalRequirements: [
      'Giới hạn request theo luật cấu hình động (theo `api_key`, `user_id`, `ip` hoặc tier của `route`).',
      'Cập nhật quota linh hoạt mà không cần redeploy gateway.',
      'Trả HTTP `429 Too Many Requests` kèm `Retry-After` và header quota khi bị chặn.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ cộng thêm thấp: p99 overhead < 2–5 ms/request.',
      'Độ sẵn sàng cao: định rõ chính sách fail-open vs fail-closed khi Redis mất kết nối.',
      'Mở rộng ngang tới 100k+ QPS với bộ nhớ giới hạn theo key.',
    ],
    estimation:
      '100.000 QPS đỉnh trên 20M key duy nhất/ngày (5M key hoạt động/giờ). Trạng thái token bucket ~100 B/key (gồm overhead Redis) → 5M × 100 B = 500 MB RAM tổng! Cụm Redis 3 shard chính dễ dàng gánh ~300k ops/s (~100k/shard) với độ trễ nội AZ < 1 ms.',
    highLevelDesign: [
      'Triển khai như **middleware nhẹ ngay trên API Gateway** (bớt 1 network hop so với microservice riêng) với kiến trúc 2 tầng: cache rule cục bộ L1 + Redis Cluster L2.',
      'Dùng **Token Bucket** chạy trong Redis Lua script nguyên tử bằng hàm `TIME` nội bộ Redis để triệt tiêu race condition và lệch đồng hồ.',
      'Phân mảnh key theo hash (`user_id`/`api_key`) trên cụm Redis kèm TTL tự xóa key không hoạt động.',
      'Khi Redis lag hoặc timeout (> 5 ms), bật circuit breaker: **fail-open** (kèm local bucket thô từng pod) cho API đọc công cộng, và **fail-closed** cho endpoint nhạy cảm (login/payment).',
    ],
    deepDives: [
      {
        question: 'Làm sao cắt giảm chi phí round-trip Redis cho các endpoint cực nóng?',
        answer:
          'Phương án A: Xin cấp theo lô (local token lease — vd pod gateway lấy sẵn 50 token từ Redis cho tenant lớn và trừ cục bộ đến khi cạn). Đánh đổi: hơi kém chính xác xuyên pod một chút nhưng giảm vọt QPS Redis và p99. Phương án B: Đồng bộ trượt bất đồng bộ mỗi 100 ms.',
      },
      {
        question: 'Nếu một enterprise key bắn 50.000 QPS tạo hot shard Redis thì xử lý sao?',
        answer:
          'Đặt bộ đếm L1 trong RAM mỗi gateway pod (vd `global_limit / active_pods * 1.1`) để cắt ngay lưu lượng lạm dụng rõ rệt trước khi chạm Redis, và tách bucket siêu nóng thành nhiều sub-key (`tenant:shard_0..7`).',
      },
    ],
    hint: 'Đừng quên các câu hỏi follow-up ăn điểm: Lua script nguyên tử, chống race condition, chính sách fail-open vs fail-closed, và batching cục bộ giảm độ trễ Redis.',
    edgeCases: [
      'Chỉ đếm trong RAM cục bộ của 20 pod khiến quota người dùng bị nhân âm thầm lên 20 lần.',
      'Nhiều người dùng chung IP sau NAT công ty (ưu tiên khóa theo `user_id`/`api_key` khi đã đăng nhập).',
      'Bão retry đồng bộ ngay giây reset cửa sổ (thêm jitter nhẹ vào `Retry-After`).',
      'Node Redis failover gây timeout thoáng qua (timeout chặt + circuit breaker fallback).',
    ],
  },
  'sd-w10-metrics-monitoring': {
    prompt:
      'Thiết kế hệ thống giám sát metrics và cảnh báo (quy mô Datadog/Prometheus) thu thập time-series metrics từ 100.000 host, hỗ trợ truy vấn dashboard nhanh, lưu lịch sử 1 năm và bắn cảnh báo trong vòng 1 phút.',
    functionalRequirements: [
      'Thu thập time-series metrics dạng số gắn label key-value (`host`, `service`, `region`).',
      'Truy vấn tổng hợp (`avg`, `p99`, `rate`) trên khoảng thời gian bất kỳ (15 phút tới 1 năm).',
      'Đánh giá rule cảnh báo liên tục và điều hướng thông báo (PagerDuty, Slack) có gộp trùng.',
    ],
    nonFunctionalRequirements: [
      'Throughput ghi rất cao (~100k host, hàng triệu mẫu/giây) và không gây nghẽn ngược làm chậm app được theo dõi.',
      'Truy vấn dashboard dữ liệu gần đây trả về trong < 1–2 s p95.',
      'Pipeline cảnh báo vẫn sống ổn định ngay cả khi node truy vấn lịch sử dài bị restart.',
    ],
    estimation:
      '100.000 host × 100 metrics = 10M active time series. Gửi mỗi 10 s → 1.000.000 mẫu/giây (1M WPS!). Chưa nén: 16 B/mẫu = 16 MB/s → ~1,4 TB/ngày (~500 TB/năm). Nhờ nén Gorilla/delta-of-delta (~1,5–2 B/mẫu) + downsampling (10s giữ 7 ngày → 1m giữ 30 ngày → 1h giữ 1 năm), dung lượng giảm ~15–20× xuống còn ~25–35 TB/năm!',
    highLevelDesign: [
      'Agent gom lô và nén metric mỗi 10 s (push qua collector hoặc pull scraper theo vùng) gửi vào **Ingestion Gateway** stateless có **Kafka** đệm spike.',
      'Consumer đọc Kafka phân vùng theo `series_hash`, gom mẫu nóng trên RAM kèm WAL, nén block 2 giờ bằng **Gorilla/delta-of-delta** rồi flush bất biến lên **Object Storage (S3)**.',
      'Worker nền thực hiện **downsampling** từ 10 s thô → 1 m (30 ngày) → 1 h (1 năm) để biểu đồ 1 năm vẫn tải nhanh và rẻ.',
      'Cụm **Alert Evaluator** riêng liên tục kiểm tra dữ liệu nóng, theo dõi trạng thái `PENDING → FIRING` (`for: 2m`) rồi đẩy qua **Alertmanager** để dedup, gộp nhóm, silence và gửi PagerDuty/Slack.',
    ],
    deepDives: [
      {
        question: 'Pull (Prometheus) vs Push (StatsD/Datadog agent) — nên chọn kiểu nào?',
        answer:
          'Pull tự phát hiện được host chết (`up == 0`), dễ kiểm soát nhịp scrape nhưng khó xử lý batch job sống ngắn và máy sau NAT. Push hợp với firewall, serverless và đội máy autoscale khi ghép với Kafka buffer và heartbeat. Thực tế hay kết hợp push tới collector ở biên và pull trong cụm.',
      },
      {
        question: 'Tại sao nén Gorilla delta-of-delta lại cắt dung lượng TSDB xuống ~8–10×?',
        answer:
          'Metric thường gửi theo chu kỳ đều (`1000, 1010, 1020`), nên hiệu của hiệu timestamp gần như luôn bằng `0` (nén gọn trong đúng 1 bit!). Giá trị float cũng biến thiên mượt nên XOR bit-compression chỉ tốn ~1,3–2 byte/mẫu thay vì 16 byte.',
      },
      {
        question: 'Làm sao chặn quả bom cardinality do dev deploy nhầm label?',
        answer:
          'Áp quota số active series tối đa theo từng tenant/metric ở Ingestion Gateway, từ chối sớm label cardinality cao (`user_id`/`request_id`) trước khi vào inverted index và cảnh báo team sở hữu khi số series tăng vọt bất thường.',
      },
    ],
    hint: 'Nêu đủ 4 đòn bẩy kinh điển của TSDB: Kafka buffer đầu vào, nén Gorilla (~1,5–2 B/mẫu), downsampling phân tầng (10s → 1m → 1h) và chặn nổ cardinality.',
    edgeCases: [
      'Sự cố hệ thống làm metric phình gấp 10× đúng lúc cần giám sát nhất (chạy cụm monitoring độc lập + drop metric debug ưu tiên thấp).',
      'Bão cảnh báo trùng khi 500 host cùng sập trong 1 rack (gom nhóm alert theo `rack`/`service` ở Alertmanager).',
      'Đồng hồ agent lệch về tương lai (chuẩn hóa hoặc kẹp mốc timestamp bất hợp lệ).',
      'Lấy trung bình các giá trị p99 khi downsample (sai thống kê — phải lưu HDR/histogram buckets!).',
    ],
  },

  // =========================================================================
  // WEEK 11 — PRODUCT DESIGNS: REAL-TIME, MEDIA & LOCATION
  // =========================================================================
  'sd-w11-chat-whatsapp': {
    prompt:
      'Thiết kế hệ thống chat 1-1 và nhóm thời gian thực như WhatsApp hỗ trợ gửi tin tức thì, dấu đã gửi/đã nhận/đã đọc, trạng thái online, thông báo push khi offline và gửi ảnh/video cho 500M DAU.',
    functionalRequirements: [
      'Gửi/nhận tin nhắn 1-1 và nhóm (tới ~1.000 thành viên) real-time kèm lưu lịch sử.',
      'Hiển thị trạng thái sent/delivered/read và online/last-seen.',
      'Đồng bộ đầy đủ tin nhắn lỡ khi người dùng online lại hoặc chuyển thiết bị.',
      'Hỗ trợ đính kèm ảnh/video qua luồng upload tách biệt.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ giao tin nhắn p99 < 150 ms trong cùng region.',
      'Thứ tự tin nhắn chặt chẽ theo từng hội thoại, không mất và không trùng tin.',
      'Hỗ trợ 50M+ kết nối TCP bền bỉ đồng thời toàn cầu.',
    ],
    estimation:
      '500M DAU × 100 tin/ngày = 50B tin/ngày (~580k tin/s TB, ~1,5M tin/s đỉnh). Payload text TB 100 B → 5 TB/ngày (~1,8 PB/năm trước nhân bản/media). 50M socket đồng thời / 50k kết nối mỗi pod WebSocket gateway ≈ 1.000 gateway node toàn cầu (~10 KB/conn ≈ 500 MB RAM overhead/pod).',
    highLevelDesign: [
      'Duy trì kết nối bền bỉ tại **WebSocket Gateways** stateful (~50k–100k kết nối/node); lưu ánh xạ `user_id → gateway_node` trong Redis kèm heartbeat TTL.',
      'Chuyển frame tin nhắn vào **Chat Services** stateless để dedup bằng `clientMsgId`, cấp `msg_id` tăng dần (Snowflake/sequence theo chat) và ghi bền vững vào **Wide-Column DB (Cassandra/ScyllaDB)** phân vùng theo `conversation_id`.',
      'Tra node gateway của người nhận trong Redis và đẩy tin trực tiếp qua internal gRPC/Redis Pub/Sub; với người offline thì đẩy Kafka → worker gọi APNs/FCM.',
      'Upload media trực tiếp bằng presigned URL lên Object Storage + CDN để dữ liệu nặng không đi qua chat gateway.',
    ],
    deepDives: [
      {
        question: 'Làm sao đảm bảo thứ tự và chống trùng tin khi mạng di động chập chờn?',
        answer:
          'Không dựa vào đồng hồ máy client. Client đính UUID `clientMsgId` để retry an toàn (idempotent); backend cấp sequence tăng dần theo hội thoại (hoặc Snowflake ID) khi ghi bền vững. `ACK` trả về chuyển UI từ đồng hồ → 1 tick; xác nhận từ máy nhận chuyển sang 2 tick.',
      },
      {
        question: 'Làm sao tránh bão fan-out presence khi người dùng có 500 bạn bè chập chờn online/offline?',
        answer:
          'Heartbeat cập nhật Redis mỗi 30 s với TTL 60 s (trì hoãn 10 s trước khi phát sự kiện offline để chống nhấp nháy). Chỉ subscribe/lấy presence cho những người bạn đang hiển thị trên màn hình (active-chat subscription) thay vì broadcast cho toàn bộ danh bạ.',
      },
      {
        question: 'Lưu theo `(conversation_id, msg_id)` vs lưu hộp thư inbox riêng cho từng user trong nhóm lớn?',
        answer:
          'Lưu 1 bản duy nhất theo `(conversation_id, msg_id)` giữ write amplification = 1× ngay cả với nhóm 1.000 người (kèm cursor nhỏ `last_read_id` từng user). Bảng inbox theo từng user nhân bản ghi rất nặng (dù kiểu E2EE của WhatsApp chỉ giữ hàng đợi tạm chưa giao rồi xóa khi đã ACK).',
      },
    ],
    hint: 'Giữ WebSocket gateway thật mỏng (chỉ quản lý socket) và đẩy persistence, cấp ID, routing fan-out sang service stateless + Wide-Column DB.',
    edgeCases: [
      '1 pod WS gateway sập làm rơi 50k client cùng lúc (reconnect bắt buộc có exponential backoff + full jitter!).',
      'Đồng bộ đa thiết bị (ánh xạ `user_id` tới danh sách `(device_id, gateway_node)`).',
      'Kênh thông báo/celebrity cực lớn (chuyển sang cơ chế pull hoặc shard fan-out worker).',
      'Partition wide-column phình quá lớn theo nhiều năm (chia bucket theo `(conversation_id, month)`).',
    ],
  },
  'sd-w11-youtube': {
    prompt:
      'Thiết kế nền tảng chia sẻ và phát video trực tuyến như YouTube hỗ trợ upload video nhiều GB có thể tiếp tục (resumable), transcode đa độ phân giải (HLS/DASH) và phát mượt toàn cầu cho 1B người xem.',
    functionalRequirements: [
      'Upload video lớn (tới nhiều GB) hỗ trợ tạm dừng và tiếp tục.',
      'Chuyển mã (transcode) bất đồng bộ sang nhiều độ phân giải (360p–4K), nhiều codec kèm ảnh thumbnail.',
      'Phát video mượt bằng adaptive bitrate (HLS/DASH) tự co giãn theo băng thông mạng.',
      'Phục vụ metadata video, lượt xem và lịch sử xem cơ bản.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ bắt đầu phát < 1–2 s toàn cầu nhờ cache CDN edge.',
      'Upload chịu được đứt mạng di động mà không phải tải lại từ byte 0.',
      'Độ lệch đọc/ghi cực lớn (~100:1 đến 1000:1 lượt xem so với upload).',
    ],
    estimation:
      '500k video mới/ngày (TB 100 MB thô = 50 TB/ngày thô; ~5× bản transcode = ~250 TB/ngày → ~90 PB/năm!). Streaming: 500M DAU × 30 phút/ngày ≈ 250M giờ/ngày. Với 3 Mbps TB (~1,35 GB/giờ), tổng băng thông egress ≈ 337 PB/ngày (~31 Tbps TB, ~70+ Tbps đỉnh!) — bắt buộc phải dựa vào CDN edge (>95% cache hit).',
    highLevelDesign: [
      'Không đưa byte video qua app server: cấp **presigned multipart upload URLs** để client đẩy từng phần 5–10 MB thẳng lên **Object Storage (S3)** thô và resume được.',
      'Upload xong, S3 bắn event vào **Kafka** kích hoạt **Transcode DAG Orchestrator** cắt video theo keyframe thành đoạn 5–10 s và transcode song song (360p–4K, H.264/HEVC/AV1).',
      'Xuất manifest HLS/DASH `.m3u8`/`.mpd`, lưu các đoạn video lên S3 đã xử lý và đánh dấu `READY` trong DB metadata SQL.',
      'Phục vụ manifest và segment 5 s qua mạng **CDN** toàn cầu (edge cache + origin shield); cache metadata nóng trong Redis.',
    ],
    deepDives: [
      {
        question: 'Tại sao phải cắt video thành các chunk 5–10 giây TRƯỚC khi transcode?',
        answer:
          'Transcode tuần tự video 4K dài 2 giờ trên một máy mất nhiều giờ đồng hồ. Cắt tại keyframe thành đoạn 5–10 s độc lập giúp 100 worker chạy song song, rút thời gian chờ xuống vài phút — ĐỒNG THỜI tạo sẵn đúng các segment HLS/DASH phục vụ tua nhanh và adaptive bitrate.',
      },
      {
        question: 'Làm sao kiểm soát chi phí băng thông CDN khổng lồ giữa video viral và video ít người xem?',
        answer:
          'Cache mạnh nhóm top 10–20% video nóng (chiếm >80% lượt xem) tại edge PoP và máy chủ kiểu ISP Open Connect; lưu video đuôi dài ở tầng S3 rẻ kèm origin shield kéo khi cần. Chỉ transcode codec đắt tiền (4K/AV1) khi video vượt ngưỡng lượt xem nhất định.',
      },
    ],
    hint: 'Tách thật rõ **pipeline upload/transcode bất đồng bộ** (control plane + S3 multipart + Kafka + DAG workers) khỏi **luồng đọc phát video** (HLS/DASH qua CDN).',
    edgeCases: [
      'Đứt mạng giữa chừng khi đang tải file 2 GB (resumable multipart lưu ETag từng part đã xong).',
      'File video lỗi làm crash transcoder pod (cô lập worker + giới hạn retry + DLQ + thông báo lỗi rõ).',
      'Bước kiểm duyệt bản quyền/nội dung an toàn trước khi bật trạng thái `PUBLIC`.',
      'Video viral gây cache miss stampede đồng loạt ở các CDN PoP (gom request / origin shield).',
    ],
  },
  'sd-w11-dropbox-drive': {
    prompt:
      'Thiết kế dịch vụ lưu trữ và đồng bộ file đa thiết bị như Dropbox / Google Drive hỗ trợ file lớn, delta sync tiết kiệm băng thông, sửa offline, lịch sử phiên bản và chia sẻ nhóm.',
    functionalRequirements: [
      'Upload, download, đổi tên và xóa file/thư mục xuyên suốt desktop, web và mobile.',
      'Chỉ đồng bộ phần dữ liệu thay đổi (delta sync) khi chỉnh sửa một file lớn.',
      'Thông báo nhanh tới mọi thiết bị online cùng tài khoản/thư mục chung khi có thay đổi.',
      'Giữ lịch sử version và xử lý an toàn xung đột sửa offline mà không làm mất dữ liệu.',
    ],
    nonFunctionalRequirements: [
      'Strong consistency cho metadata và độ bền blob 11 số 9.',
      'Deduplicate các khối dữ liệu trùng nhau để tiết kiệm dung lượng và băng thông.',
      'Thông báo sync lan truyền trong < 2–5 s khi thiết bị đang online.',
    ],
    estimation:
      '100M user đăng ký, 20M DAU, 100M lượt sửa/ngày (~1.160 sync commit/s TB, ~5k/s đỉnh). TB phần block thay đổi upload ~200 KB → 20 TB/ngày block mới (~7 PB/năm trước dedup; thường giảm 30–50% nhờ dedup SHA-256). Metadata: 1B file × 1 KB ≈ 1 TB (sharded Postgres/MySQL).',
    highLevelDesign: [
      'Client watcher trên máy cắt file thành **chunk 4 MB theo nội dung (content-defined chunking)**, nén & băm **SHA-256**, gọi `preflight` để chỉ upload các block còn thiếu thẳng lên **Object Storage (S3)**.',
      'Upload block xong, client gọi `commit` kèm `baseVersion` tới **Metadata Service** (SQL shard), chỉ tạo `file_version` mới bất biến khi `baseVersion == latest_version`.',
      'Khi commit thành công, phát event kèm `namespace_seq` tăng dần vào **Kafka / Notification Service** để đẩy ping invalidation qua long-poll/WebSocket tới các thiết bị liên quan.',
      'Thiết bị nhận ping gọi `GET /sync/delta?cursor=...`, tải duy nhất các chunk thiếu từ S3/CDN và ghép lại file nguyên tử trên đĩa.',
    ],
    deepDives: [
      {
        question: 'Fixed-size 4 MB chunking vs Content-Defined Chunking (rolling hash / Rabin)?',
        answer:
          'Nếu chèn thêm 10 byte vào đầu file 100 MB, mọi offset phía sau bị lệch làm hỏng hết cả 25 chunk cố định và phải upload lại toàn bộ! Content-defined chunking đặt ranh giới cắt theo hash nội dung, cô lập thay đổi trong đúng 1 chunk cục bộ và tái sử dụng nguyên 24 chunk còn lại.',
      },
      {
        question: 'Xử lý thế nào khi hai laptop cùng sửa 1 file lúc offline rồi nối mạng lại?',
        answer:
          'Không bao giờ âm thầm ghi đè! Optimistic concurrency (`baseVersion`) cho thiết bị đến trước commit version 5; thiết bị sau nhận `409 Conflict` và giữ nguyên phần sửa của mình thành **bản copy xung đột** (`report (conflicted copy).docx`) để không mất công sức người dùng.',
      },
      {
        question: 'Rủi ro bảo mật tinh vi của deduplication chéo giữa nhiều người dùng?',
        answer:
          'Kẻ tấn công biết sẵn mã SHA-256 của file mật có thể gọi thử `preflight` để dò xem người khác đã từng upload file đó chưa (existence oracle). Giảm thiểu bằng cách giới hạn dedup trong từng tenant/user hoặc dùng mã hóa hội tụ kèm HMAC salt server.',
      },
    ],
    hint: 'Ghi nhớ 3 chữ ký thiết kế của Dropbox: **tách Block Storage vs Metadata DB**, **Content-Defined Chunking + SHA-256 delta sync**, và **giữ conflicted copy chống mất bài**.',
    edgeCases: [
      'Chunk đã tải lên S3 nhưng `commit` không tới (chạy GC dọn block mồ côi không có tham chiếu sau TTL).',
      'Xóa file chia sẻ khi thiết bị khác vẫn giữ metadata cũ (soft delete + GC đếm tham chiếu).',
      'Thư mục lớn chứa 100k file nhỏ khi khởi động đồng bộ (gộp batch manifest + giới hạn tốc độ RPC nhỏ).',
    ],
  },
  'sd-w11-uber-ride-matching': {
    prompt:
      'Thiết kế backend ghép chuyến thời gian thực như Uber: theo dõi tọa độ tài xế trực tiếp, hiển thị xe gần nhất cho khách, điều phối cuốc xe độ trễ thấp và đảm bảo không gán 1 tài xế cho 2 khách cùng lúc.',
    functionalRequirements: [
      'Thu nhận liên tục tín hiệu GPS từ tài xế đang hoạt động mỗi ~4 giây.',
      'Trả về danh sách tài xế trống quanh điểm đón kèm ước tính ETA.',
      'Gửi lời mời chuyến tới ứng viên tốt nhất, tự chuyển người tiếp theo nếu từ chối hoặc hết giờ.',
      'Theo dõi máy trạng thái chuyến đi (`REQUESTED → MATCHED → IN_PROGRESS → COMPLETED`).',
    ],
    nonFunctionalRequirements: [
      'Throughput ghi tạm thời rất cao (~250k+ GPS ping/giây toàn cầu).',
      'Độ trễ matching & dispatch p99 < 500 ms (tìm xe gần < 50 ms).',
      'Đảm bảo chặt không điều phối trùng cùng một tài xế.',
    ],
    estimation:
      '1.000.000 tài xế online gửi GPS mỗi 4 s = 250.000 GPS writes/s! Mỗi bản ghi sống (`driver_id, lat, lng, status, h3_cell, ts`) ~100 B → 1M × 100 B = 100 MB tập dữ liệu nóng (nằm gọn trong RAM/Redis shard!). Yêu cầu đặt xe: ~100k chuyến/giờ đỉnh (~30 QPS match toàn cầu, dồn cục theo thành phố).',
    highLevelDesign: [
      'Đưa luồng GPS tần suất cao vào **Location Service**, ánh xạ `(lat, lng)` sang ô lục giác **H3** và cập nhật kho RAM/Redis Geo shard (TTL 30 s tự loại tài xế mất tín hiệu), KHÔNG ghi thẳng RDBMS.',
      'Đẩy bản sao breadcrumb GPS bất đồng bộ sang Kafka → lưu lạnh phục vụ ML ETA/surge pricing và xem lại hành trình.',
      'Khi khách đặt xe, **Matching Service** quét ô đón + 6 ô H3 kề cận (mở vòng k-ring nếu trống), lọc top ~10 ứng viên qua dịch vụ ETA theo đường giao thông thực tế rồi điều phối lần lượt.',
      'Chống ghép trùng bằng **atomic offer lock 15 giây** trên Redis/SQL (`AVAILABLE → OFFERED`) trước khi đẩy cuốc sang máy tài xế.',
    ],
    deepDives: [
      {
        question: 'Lưới lục giác H3 vs Geohash vs Quadtree cho vị trí tài xế di động?',
        answer:
          'Quadtree tái cân bằng kém dưới tải 250k writes/s của các điểm di chuyển liên tục. Geohash hình chữ nhật bị lệch khoảng cách ở 4 góc ô. **Uber H3** dùng ô lục giác đồng đều: cả 6 ô hàng xóm đều cách tâm như nhau và dễ đổi độ phân giải theo mật độ từng khu vực mà không phải khóa cây.',
      },
      {
        question: 'Vì sao phải lọc sơ trước khi gọi dịch vụ Routing/ETA?',
        answer:
          'Tính ETA giao thông thật cho 1.000 tài xế quanh điểm đón là quá chậm. Dùng H3 k-ring trong RAM lọc nhanh 10–20 ứng viên gần đường chim bay nhất trong < 5 ms, rồi mới gọi dịch vụ tính đường (xét sông, đường một chiều, kẹt xe) cho nhóm nhỏ này.',
      },
    ],
    hint: 'Tách bạch **ghi tọa độ nóng tạm thời (in-memory H3/Redis)** khỏi **chuyển trạng thái chuyến bền vững (SQL + atomic driver offer lock)**.',
    edgeCases: [
      'Tài xế đi vào hầm mất GPS (TTL 30 s tự chuyển offline tránh ghép khách vào xe ma).',
      'Hai khách cùng được chọn ghép vào đúng 1 tài xế gần nhất (atomic `driver_lock` TTL 15 s phân thắng thua).',
      'Tài xế bấm nhận cuốc đúng giây 14,9 sát lúc hết giờ (kiểm tra trạng thái offer nguyên tử trong SQL/Redis).',
      'Nhu cầu tăng vọt toàn khu (sân bay/trời mưa) cần shed tải theo ô nóng và surge pricing.',
    ],
  },
  'sd-w11-search-autocomplete': {
    prompt:
      'Thiết kế dịch vụ gợi ý tìm kiếm tự động (Search Autocomplete / Typeahead) trả về top 5 từ khóa phổ biến nhất mỗi lần gõ phím trong dưới 100 ms cho 10M DAU mà không gây tải cho DB tìm kiếm chính.',
    functionalRequirements: [
      'Trả top 5 từ khóa gợi ý phổ biến nhất khớp tiền tố người dùng vừa gõ.',
      'Cập nhật bảng xếp hạng định kỳ theo xu hướng mới và lọc từ phản cảm/nhạy cảm.',
      'Hỗ trợ debounce ở client và cache tiền tố tại edge.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ đầu-cuối < 100 ms p99 (tra cứu server < 15 ms).',
      'Availability cao (trả danh sách rỗng nếu lỗi — không bao giờ chặn thao tác tìm kiếm chính).',
      'Chịu tải 50k+ QPS trong khung giờ cao điểm.',
    ],
    estimation:
      '10M DAU × 10 lượt tìm/ngày × 4 phím/lượt = 400M truy vấn/ngày (~4.600 QPS TB, ~20k–50k QPS đỉnh có debounce). Truy vấn duy nhất sau làm sạch: 100M × 20 B = 2 GB thô; cây Trie lưu sẵn top-5 ở mỗi node phình ~20–40 GB RAM — chạy gọn trên cụm replicate nhỏ (có thể shard theo 2 ký tự đầu).',
    highLevelDesign: [
      'Giảm tải từ client bằng debounce 100–200 ms, ngưỡng tối thiểu 2 ký tự và browser cache; đặt **CDN / Redis** phía trước cho tiền tố ngắn 1–3 ký tự (hit rate rất cao).',
      'Xử lý cache miss bằng **Prefix Trie trên RAM** mà **mỗi node đã tính sẵn danh sách Top-K**, giúp tra cứu chỉ mất `O(len(prefix))` (~1–2 ms) không cần duyệt cây con.',
      'Ghi log truy vấn bất đồng bộ qua **Kafka** → **batch Spark** áp suy giảm theo thời gian (recency decay) và lọc từ cấm.',
      'Xây snapshot Trie mới offline mỗi giờ/ngày, đẩy lên Object Storage rồi **hoán đổi con trỏ nguyên tử (hot-swap)** trên serving pod để không khóa luồng đọc.',
    ],
    deepDives: [
      {
        question: 'Tại sao xây lại Trie offline thay vì cộng bộ đếm trực tiếp trên Trie đang chạy?',
        answer:
          'Ghi đè node Trie chung ở 50k QPS gây tranh chấp lock nặng và khiến bot dễ bơm từ khóa rác trong vài giây. Tổng hợp offline theo giờ giúp áp decay, lọc spam và xuất file snapshot bất biến hoàn toàn lock-free.',
      },
      {
        question: 'Làm sao bắt kịp từ khóa tin nóng đột biến nếu bản build offline chạy mỗi giờ?',
        answer:
          'Phủ thêm một lớp **cache hot-prefix trending** cỡ nhỏ (Flink/stream cập nhật mỗi 1–2 phút) và trộn nhanh trên RAM với kết quả của Trie gốc ngay lúc trả lời.',
      },
    ],
    hint: 'Ghi nhớ tối ưu cốt lõi: **lưu sẵn Top-K ngay tại từng node Trie** và rebuild snapshot offline thay vì mutate dữ liệu nóng trên RAM.',
    edgeCases: [
      'Lệch tải shard theo tiền tố nóng (`"a"`, `"s"` nóng hơn `"z"` nhiều lần → replicate shard nóng thay vì chia cứng 1 chữ cái).',
      'Chuẩn hóa Unicode, chữ hoa/thường và dấu tiếng Việt trên khóa tiền tố.',
      'Cắt độ dài tối đa (giới hạn độ sâu Trie ~30–50 ký tự để khóa trần RAM).',
      'Từ khóa chứa PII hoặc nội dung độc hại lọt lên Top-K (lọc blocklist trước khi build snapshot).',
    ],
  },
  'sd-w11-job-scheduler': {
    prompt:
      'Thiết kế bộ lập lịch tác vụ phân tán (Distributed Job Scheduler) hỗ trợ cả tác vụ trễ một lần ("nhắc lịch sau 30 phút") lẫn cron định kỳ cho hàng triệu job, đảm bảo chạy tối thiểu một lần và phục hồi khi worker crash.',
    functionalRequirements: [
      'Tạo, tạm dừng, sửa và hủy các job trễ hoặc cron định kỳ.',
      'Điều phối job đến hạn sang worker pool trong vài giây quanh mốc `run_at`.',
      'Retry job lỗi bằng exponential backoff và đẩy job cạn lượt sang Dead-Letter Queue (DLQ).',
    ],
    nonFunctionalRequirements: [
      'Đảm bảo at-least-once (không làm rơi job âm thầm khi scheduler/worker chết).',
      'Chịu mượt đỉnh tải cron đầu giờ `:00:00` không đánh sập worker.',
      'Mở rộng ngang tới 10M+ lịch chạy hoạt động.',
    ],
    estimation:
      '10M job/ngày (~115 job/s TB), đỉnh nặng lúc tròn giờ `:00` khi 20% bắn cùng phút → ~50.000 job trong 1 phút (~850 job/s đỉnh). Mỗi dòng job ~512 B → 10M dòng ≈ 5 GB DB; truy vấn cực nhanh nhờ composite index `(status, shard_id, next_run_at)`.',
    highLevelDesign: [
      'Lưu định nghĩa job và các lượt chạy cụ thể sắp tới trong **SQL DB chia shard** đánh index `(shard_id, status, scheduled_for)`.',
      'Các **Dispatcher node** stateless giành quyền xử lý shard qua lease (etcd) và chạy `FOR UPDATE SKIP LOCKED` để đẩy job đến hạn vào **Kafka / SQS** không bị trùng.',
      '**Worker pools** tiêu thụ tác vụ kèm visibility timeout/lease, chạy handler idempotent và ghi `SUCCEEDED` hoặc lên lịch retry backoff.',
      'Tiến trình **Reaper** nhẹ quét các dòng `RUNNING` có `lease_until < NOW()` (worker đã chết) để đẩy chạy lại an toàn; job hết retry vào **DLQ** kèm cảnh báo.',
    ],
    deepDives: [
      {
        question: 'Xử lý thế nào với thundering herd khi hàng loạt cron cùng nổ đúng mốc `:00:00`?',
        answer:
          'Thêm jitter ngẫu nhiên nhỏ (`+0..60 s`) cho các job không đòi hỏi chính xác từng giây, tách hàng đợi ưu tiên SLA khỏi hàng đợi batch nặng, và để Kafka hấp thụ spike trong khi worker kéo việc theo sức chịu (backpressure).',
      },
      {
        question: 'Ngăn chặn chạy trùng thế nào khi worker treo quá visibility timeout?',
        answer:
          'Scheduler phân tán về bản chất là *at-least-once*. Ghép khóa duy nhất `(job_id, scheduled_for)` với handler idempotent (vd kiểm tra digest đã gửi chưa trước khi bắn mail) và fencing token lúc ghi trạng thái để đạt hiệu quả *effectively-once*.',
      },
    ],
    hint: 'Tách **tầng định thời/lập lịch** (SQL `FOR UPDATE SKIP LOCKED` / chia bucket thời gian) khỏi **tầng thực thi** (queue + worker idempotent + visibility lease).',
    edgeCases: [
      'Cron job chạy dài hơn chu kỳ lặp lại (rõ chính sách overlap: `SKIP` vs `ALLOW`).',
      'Chuyển giờ mùa hè DST gây lặp/nhảy giờ cron (lưu UTC hoặc quy tắc múi giờ IANA rõ ràng).',
      'Hủy job khi task đã lỡ đẩy vào Kafka (worker kiểm tra lại DB `status != CANCELLED` trước khi chạy).',
      'Poison job làm crash mọi worker đụng vào (đếm số lần thử → đẩy DLQ + báo alert).',
    ],
  },
  'sd-w11-ad-click-aggregator': {
    prompt:
      'Thiết kế hệ thống tổng hợp lượt click quảng cáo thời gian thực (Ad Click Aggregator) nhận click trên hàng triệu quảng cáo, phục vụ dashboard theo phút cho nhà quảng cáo, lọc click trùng và xuất số liệu đối soát tính tiền chính xác.',
    functionalRequirements: [
      'Thu nhận liên tục sự kiện click quảng cáo mà không làm chậm tốc độ chuyển hướng (redirect).',
      'Trả về số lượng click theo `ad_id` theo từng khung 1 phút cho dashboard nhà quảng cáo.',
      'Loại bỏ click trùng lặp/bot và xử lý chính xác sự kiện di động đến trễ.',
      'Tạo số liệu chốt ngày chính xác có thể kiểm toán để xuất hóa đơn.',
    ],
    nonFunctionalRequirements: [
      'Thu nhận đỉnh 100.000 clicks/giây không mất dữ liệu.',
      'Độ tươi dashboard chậm hơn thời gian thực < 1–2 phút.',
      'Độ trễ truy vấn báo cáo p95 < 500 ms.',
    ],
    estimation:
      '100.000 clicks/s × 86.400 s = ~8,6B clicks/ngày! Event thô ~200 B → ~1,7 TB/ngày thô nén xuống ~400 GB/ngày trong Parquet/S3. Tổng hợp khung 1 phút cho 1M quảng cáo active (~100k active/phút × 100 B = 10 MB/phút) → ~14,4 GB/ngày trong OLAP (ClickHouse/Pinot) — nhỏ hơn ~100× để query siêu nhanh!',
    highLevelDesign: [
      'Redirect Service trả ngay `302 Found` về trang đích của nhà quảng cáo đồng thời phát sự kiện click có chữ ký (key theo `ad_id`) bất đồng bộ vào **Kafka**.',
      '**Apache Flink** đọc Kafka, lọc gian lận/trùng bằng state dedup `click_id` / `(impression_id, ad_id)` (có TTL), rồi cộng dồn theo **event-time tumbling window 1 phút** kèm watermark.',
      'Ghi idempotent kết quả khung đã chốt vào kho **OLAP / Time-Series (ClickHouse / Pinot / DynamoDB)** phục vụ dashboard.',
      'Đồng thời ghi raw event từ Kafka xuống **Object Storage (S3/Parquet)** để job **batch reconciliation** ban đêm xử lý click quá trễ và chốt hóa đơn chính xác.',
    ],
    deepDives: [
      {
        question: 'Processing time vs Event time + Watermarks — vì sao đây là chi tiết quyết định?',
        answer:
          'Một click bấm lúc `10:00:58` trên mạng 3G yếu tới server lúc `10:02:15`. Đếm theo processing time sẽ tính nhầm sang khung `10:02`. Dùng **event time** kèm **watermark 2 phút** cho phép Flink chờ thêm sự kiện trễ trước khi chốt khung `10:00`, còn click trễ hơn nữa chuyển sang nhánh batch reconciliation.',
      },
      {
        question: 'Xử lý thế nào nếu một quảng cáo siêu hot nhận 30.000 clicks/s làm nghẽn đúng 1 partition Kafka?',
        answer:
          'Một key `ad_id` duy nhất làm lệch tải 1 partition và 1 slot Flink. Áp dụng **salted pre-aggregation** (`ad_id + "_" + rand(0..9)`) ở tầng 1 để trải tải ra 10 worker, rồi cộng 10 tổng con ở tầng 2.',
      },
      {
        question: 'Làm sao chốt hóa đơn chính xác tuyệt đối khi stream processor chạy at-least-once?',
        answer:
          'Kết hợp Flink RocksDB checkpoint + dedup theo `click_id` có chữ ký server (cấp lúc hiển thị quảng cáo để bot không tự bịa ID mới) + upsert idempotent vào OLAP theo `(ad_id, window_start)`. Đêm đến đối soát lại bằng log Parquet bất biến trên S3.',
      },
    ],
    hint: 'Luôn ghép **Speed Layer** (Flink event-time windows + watermark + dedup) với **Batch Reconciliation Layer** (S3 Parquet → chốt hóa đơn) và nhắc kỹ salted keys cho ad quá nóng.',
    edgeCases: [
      'Bot click fraud replay lại cùng một URL redirect (xác minh chữ ký `impression_id` kèm hạn dùng).',
      'Worker Flink sập giữa khung thời gian (khôi phục state chính xác từ checkpoint lưu trên S3).',
      'Quảng cáo viral làm ngập 1 partition Kafka (dùng salted key / cộng dồn 2 bước).',
      'Sự kiện đến trễ nhiều giờ sau khi qua watermark (side-output → batch đối soát cuối ngày).',
    ],
  },

  // =========================================================================
  // WEEK 12 — TIMED MOCKS (ALL 7 MOCKS)
  // =========================================================================
  'sd-w12-twitter-timeline': {
    prompt:
      'Mock 45 phút: Thiết kế hệ thống đăng bài & home timeline của Twitter/X phục vụ 300M DAU, hỗ trợ đăng bài (chữ + media), follow người dùng và tải home timeline theo thời gian/xếp hạng trong < 200 ms.',
    functionalRequirements: [
      'Đăng bài viết (<= 280 ký tự + đính kèm media tùy chọn).',
      'Follow và unfollow người dùng.',
      'Xem Home Timeline (bài từ người đang follow) với cursor pagination.',
      'Xem Profile Timeline (bài của chính người đó).',
    ],
    nonFunctionalRequirements: [
      'Thiên nặng về đọc (~100:1): đọc home timeline p99 < 200 ms.',
      'Availability cao (chấp nhận eventual consistency vài giây cho việc hiển thị bài mới).',
      'Xử lý mượt tài khoản celebrity 50M+ follower (không đóng băng hàng đợi ghi).',
    ],
    estimation:
      '300M DAU, 500M tweets/ngày (~5,8k write QPS TB, ~20k đỉnh). Đọc timeline: 300M × 10 lần/ngày = 3B reads/ngày (~35k QPS TB, ~100k đỉnh). Cache timeline tính sẵn: 300M × 500 tweet ID × 8 B = 1,2 TB RAM trên cụm Redis (chỉ giữ user đang hoạt động → ~400 GB nóng).',
    highLevelDesign: [
      'Lưu bền vững tweet trong DB/Wide-Column chia shard theo Snowflake `tweet_id` (tự động sắp xếp theo thời gian cho cursor pagination).',
      'Khi **người dùng thường** (< 50k–100k follower) đăng bài, phát vào Kafka → fan-out worker **push** `tweet_id` vào Redis home timeline của các follower.',
      'Khi **celebrity** (> 100k follower) đăng bài, **bỏ qua fan-out-on-write**; chỉ lưu vào author timeline cache của chính họ.',
      'Khi gọi `GET /timeline/home`, đọc list `tweet_id` đã cache, **pull & trộn** thêm bài mới từ các celebrity đang follow rồi hydrate nội dung tweet theo lô từ Redis/DB.',
    ],
    deepDives: [
      {
        question: 'Vì sao fan-out-on-write thuần lại sụp đổ với celebrity 50M follower?',
        answer:
          'Một bài đăng kéo theo 50M lệnh đẩy Redis — tốn nhiều phút và làm nghẽn luôn bài đăng của người dùng thường phía sau. Chuyển celebrity sang fan-out-on-read giữ chi phí ghi ở O(1) và chỉ tốn một bước trộn rất nhẹ lúc đọc.',
      },
      {
        question: 'Xử lý thế nào với user lâu không online và bài viết bị xóa/sửa?',
        answer:
          'Không tốn RAM fan-out cho tài khoản không online > 7–14 ngày; tạo lại timeline lười (lazy) khi họ quay lại. Trong timeline cache chỉ lưu `tweet_id` (không chép toàn bộ nội dung), nên khi xóa tweet ở bảng gốc/cache nội dung thì bài tự động biến mất khi hydrate.',
      },
    ],
    hint: 'Kiểm tra đồng hồ: chốt Requirements trước 05:00, HLD trước 25:00, rồi chủ động dẫn Deep Dives vào **Hybrid Fan-out** và **Snowflake cursor hydration**.',
    edgeCases: [
      'Race condition khi follow/unfollow để lại tweet cũ trong cache (lọc hoặc rebuild khi unfollow).',
      'Hydrate nội dung một tweet viral tạo hot key Redis (thêm L1 local cache trên app pod).',
      'Offset pagination bị nhảy bài khi có tweet mới ở đầu (luôn dùng Snowflake cursor pagination).',
      'Timeline trống cho người dùng mới chưa follow ai (fallback về trending/gợi ý).',
    ],
  },
  'sd-w12-hotel-reservation': {
    prompt:
      'Mock 45 phút: Thiết kế nền tảng đặt phòng khách sạn như Booking.com / Airbnb Hotels hỗ trợ tìm phòng trống theo thành phố/ngày, xem giá từng hạng phòng, đặt nhiều đêm an toàn và hủy phòng không bị overbooking.',
    functionalRequirements: [
      'Tìm khách sạn theo thành phố, ngày nhận/trả phòng và số khách kèm giá thực tế.',
      'Xem chi tiết khách sạn và tình trạng còn trống của từng hạng phòng.',
      'Đặt một hoặc nhiều phòng cho nhiều đêm có idempotency và giữ phòng tạm.',
      'Hủy đặt phòng và hoàn trả tồn kho phòng sạch sẽ.',
    ],
    nonFunctionalRequirements: [
      'Không overbooking ngoài ý muốn (strong consistency tại transaction đặt phòng cuối).',
      'Tỉ lệ đọc/ghi ~100:1; tìm kiếm p99 < 300 ms.',
      'Ngăn đặt trùng hoặc trừ tiền lặp khi khách bấm đúp hoặc retry.',
    ],
    estimation:
      '1M khách sạn × 5 hạng phòng = 5M loại phòng. Tạo sẵn 365 ngày tồn kho theo từng ngày = `5M × 365 ≈ 1,8B` hàng (~100 B/hàng = 180 GB chưa nén) — quản lý gọn trong cụm PostgreSQL chia shard theo `hotel_id`/`region`. Đặt phòng: 2M/ngày (~23 QPS TB, ~200 QPS đỉnh); tìm kiếm: ~20k QPS đỉnh.',
    highLevelDesign: [
      'Phục vụ tìm kiếm từ **Search Index (Elasticsearch)** + Redis cache cập nhật bất đồng bộ (chấp nhận trễ 1–2 s lúc duyệt xem).',
      'Mô hình hóa tồn kho phòng thành **mỗi hàng là `(hotel_id, room_type_id, stay_date)`** trong **PostgreSQL chia shard theo `hotel_id`** (giữ trọn mọi đêm của cùng một khách sạn trong đúng 1 ACID shard).',
      'Khi đặt phòng, kiểm tra `Idempotency-Key`, chạy câu atomic conditional UPDATE cho tất cả các đêm trong 1 transaction (bắt buộc `updated_rows == num_nights`) rồi tạo bản ghi `PENDING`.',
      'Hoàn tất thanh toán qua PSP idempotent/Saga; nếu hủy hoặc hết hạn thì giảm `total_reserved` an toàn.',
    ],
    deepDives: [
      {
        question: 'Tại sao đếm tồn kho theo từng ngày tốt hơn việc truy vấn chồng lấn khoảng ngày đặt phòng?',
        answer:
          'Dùng `total_count - COUNT(overlapping reservations)` đòi hỏi range lock và dễ gặp phantom read khi chèn đồng thời. Tạo sẵn dòng đếm `(hotel_id, room_type_id, stay_date)` giúp một câu atomic conditional UPDATE giữ trọn nhiều đêm vừa nhanh vừa không deadlock.',
      },
      {
        question: 'Hỗ trợ chính sách cố ý overbooking 5–10% của khách sạn thế nào?',
        answer:
          'Thay điều kiện SQL `<= total_count` bằng `<= FLOOR(total_count * overbooking_factor)` cấu hình theo khách sạn/mùa, kèm audit log để bộ phận vận hành theo dõi tỉ lệ hủy thực tế.',
      },
    ],
    hint: 'Shard Postgres theo `hotel_id` đảm bảo một lượt đặt nhiều đêm luôn nằm gọn trong MỘT shard transaction — hoàn toàn không cần 2PC!',
    edgeCases: [
      'Đặt 3 đêm nhưng đêm 1 & 3 còn phòng, đêm 2 hết (bắt buộc assert `rows_affected == num_nights` hoặc rollback).',
      'Khách bấm đúp nút Book (chặn bằng unique `Idempotency-Key`).',
      'Khách thấy phòng còn ở kết quả search cache nhưng bấm Book bị 409 (thông báo UX rõ + refresh giá).',
      'Lệch múi giờ check-in/check-out (lưu `stay_date` kiểu `DATE` theo giờ địa phương khách sạn).',
    ],
  },
  'sd-w12-payment-system': {
    prompt:
      'Mock 45 phút: Thiết kế hệ thống thanh toán đầu-cuối (giống Stripe/Shopify Pay) xử lý thu tiền thẻ (pay-in) và chi trả cho người bán (pay-out) đảm bảo chính xác tuyệt đối, kiểm toán được và chịu lỗi từ PSP ngoài.',
    functionalRequirements: [
      'Nhận lệnh thanh toán từ merchant và trừ tiền qua PSP ngoài (Stripe/Adyen/tổ chức thẻ).',
      'Theo dõi chính xác số dư merchant qua sổ cái kép (double-entry ledger).',
      'Thực hiện chi trả payout định kỳ hằng ngày/tuần cho người bán.',
      'Xử lý webhook bất đồng bộ từ PSP và đối soát file quyết toán mỗi ngày.',
    ],
    nonFunctionalRequirements: [
      'Không trừ tiền hai lần và không thất thoát tiền (exactly-once financial effect).',
      'Strong consistency và lịch sử kiểm toán bất biến đáp ứng tuân thủ.',
      'Giảm tối đa phạm vi PCI-DSS (không bao giờ lưu số thẻ thô PAN trên server nội bộ).',
    ],
    estimation:
      '10M giao dịch/ngày (~116 QPS TB, ~1.000 QPS đỉnh). Mỗi giao dịch tạo 1 dòng payment + 2–4 dòng ledger (~1 KB tổng) → ~10 GB/ngày (~3,6 TB/năm). Một PostgreSQL primary đánh index chuẩn gánh gọn ~1.000 OLTP writes/s kèm read replica và archive theo thời gian.',
    highLevelDesign: [
      'Tokenize thông tin thẻ ngay từ client SDK với PSP để API nội bộ chỉ cầm token an toàn (giảm phạm vi PCI-DSS).',
      'Payment Service lưu `payment_event` (`NOT_STARTED`) kèm unique `Idempotency-Key`, chuyển tiếp qua **PSP Adapter** (timeout chặt + retry an toàn) và quản lý chặt state machine.',
      'Khi thành công (từ response hoặc webhook đã kiểm chữ ký HMAC), chèn nguyên tử cặp bút toán vào **sổ cái kép bất biến** (`DEBIT buyer/clearing, CREDIT merchant_pending`) và phát event payout/biên lai qua outbox.',
      'Chạy **đối soát tự động (Reconciliation)** hằng ngày so khớp sổ cái nội bộ với file quyết toán PSP; đẩy mọi sai lệch vào hàng đợi kiểm tra thủ công.',
    ],
    deepDives: [
      {
        question: 'Tại sao đã dùng PSP uy tín vẫn phải có đủ Wallet + Double-Entry Ledger + Reconciliation?',
        answer:
          'API PSP vẫn có lúc timeout, rớt webhook, trừ phí chênh lệch tỉ giá hoặc báo chargeback trễ. **Idempotency key** chống trừ tiền lặp lúc gọi, **sổ cái kép** chứng minh toán học từng đồng số dư nội bộ, và **reconciliation** là lưới an toàn cuối cùng phát hiện sai lệch bên ngoài.',
      },
      {
        question: 'Xử lý thế nào khi một PSP sập để không mất doanh thu checkout?',
        answer:
          'Bọc PSP adapter bằng circuit breaker và định tuyến đa PSP (chuyển sang acquirer dự phòng khi tỉ lệ lỗi vượt ngưỡng). Tuyệt đối KHÔNG tự đổi PSP giữa chừng với request bị timeout mập mờ trước khi kiểm tra trạng thái bên PSP đầu, kẻo trừ thẻ hai lần.',
      },
    ],
    hint: 'Nhắc đủ 4 từ khóa vàng ngay trong 15 phút đầu: **PSP tokenization (PCI)**, **Idempotency-Key**, **Double-Entry Ledger** và **Reconciliation**.',
    edgeCases: [
      'Webhook PSP giả mạo (luôn xác thực chữ ký HMAC + kiểm tra cửa sổ timestamp chống replay).',
      'Tự failover sang PSP phụ khi timeout chưa rõ kết quả (nguy cơ trừ tiền 2 lần!).',
      'Lỗi làm tròn số thực float với tiền tệ (LUÔN lưu số nguyên theo đơn vị nhỏ nhất như cent/đồng!).',
      'Hoàn tiền một phần và chargeback (ghi bút toán đảo mới; không bao giờ xóa bút toán cũ).',
    ],
  },
  'sd-w12-leetcode-judge': {
    prompt:
      'Mock 45 phút: Thiết kế hệ thống chấm bài code trực tuyến như LeetCode hỗ trợ xem đề, nộp code không tin cậy ở nhiều ngôn ngữ, trả verdict an toàn và tổ chức contest hằng tuần với bảng xếp hạng trực tiếp.',
    functionalRequirements: [
      'Xem đề bài, chạy thử với sample test và nộp chấm toàn bộ hidden test suite.',
      'Trả verdict chuẩn (`AC`, `WA`, `TLE`, `MLE`, `RE`, `CE`) kèm percentile runtime/memory.',
      'Tổ chức contest hằng tuần (50k+ người tham gia đồng thời) có leaderboard thời gian thực.',
    ],
    nonFunctionalRequirements: [
      'Cô lập bảo mật chặt: code người dùng không thể thoát sandbox, đọc secret hay truy cập mạng.',
      'Phản hồi nút `Run` tương tác < 3 s; hấp thụ mượt đợt bão nộp bài contest.',
      'Chậm/quá tải ở worker chấm bài KHÔNG ảnh hưởng luồng xem đề.',
    ],
    estimation:
      '5M lượt submit/ngày (~58/s TB); đỉnh contest tuần: 50k người × 2 submit trong 10 phút → burst ~200–500 submit/s. Mỗi lượt chạy tốn TB ~1–2 s CPU → đỉnh cần ~500–1.000 sandbox slot đồng thời (pool pre-warm sẵn). Test case: 3k bài × 10 MB = 30 GB trên S3 cache cục bộ tại worker.',
    highLevelDesign: [
      'API nộp bài lưu dòng submission (`QUEUED`), rate-limit theo user và đẩy job vào **các hàng đợi ưu tiên tách biệt** (`run-fast` vs `submit-full` vs `contest`).',
      '**Judge Worker** lấy job, đọc test case đã cache từ **Object Storage (S3)** và thực thi code trong **Firecracker microVM / gVisor** gia cố chặt (rootfs read-only, chặn mạng ra ngoài, giới hạn `cgroups` CPU/RAM/disk, `seccomp`, timeout cứng).',
      'Worker ghi verdict + runtime về SQL, đẩy kết quả tới client qua SSE/WebSocket (hoặc polling ngắn) và cập nhật **Redis Sorted Set (`ZSET`)** bảng xếp hạng contest.',
    ],
    deepDives: [
      {
        question: 'Tại sao Docker container trần không an toàn để chạy code tùy ý từ người dùng?',
        answer:
          'Docker tiêu chuẩn dùng chung nhân Linux với máy chủ — một lỗi leo thang đặc quyền kernel hoặc fork bomb có thể thoát ra hoặc đánh sập bài nộp bên cạnh. MicroVM (**Firecracker**) hoặc user-space kernel (**gVisor**) cung cấp ranh giới cô lập cứng với thời gian khởi động rất nhanh (~100 ms hoặc tức thì từ warm pool).',
      },
      {
        question: 'Chịu đựng bão nộp bài phút chót của contest 50k người như thế nào?',
        answer:
          'Pre-warm pool sandbox trước giờ thi 10 phút, tách riêng worker contest khỏi lưu lượng thường, áp cooldown mỗi user (1 submit / 5–10 s) và trả `202 Accepted` ngay để client nhận kết quả bất đồng bộ.',
      },
    ],
    hint: 'Dành phần Deep Dive xứng đáng cho **Mô hình đe dọa Sandbox** (Firecracker/gVisor, cgroups, cấm egress mạng, seccomp, giới hạn PID chống fork bomb) — đó là linh hồn bài LeetCode!',
    edgeCases: [
      'Vòng lặp vô tận / fork bomb → khóa cứng số PID, giới hạn CPU time và kill theo đồng hồ thực.',
      'Code cố in 10 GB ra stdout hoặc ghi đầy `/tmp` (chặn trần buffer stdout & tmpfs).',
      'Rò rỉ hidden test case qua thông báo lỗi/timing (lọc sạch stderr khi trả kết quả hidden test).',
      'Mã hóa tie-breaker leaderboard trong score của Redis ZSET (`solved_count * 10^10 - penalty_seconds`).',
    ],
  },
  'sd-w12-message-queue': {
    prompt:
      'Mock 45 phút: Thiết kế hàng đợi thông điệp / event log phân tán throughput cao như Apache Kafka hỗ trợ consumer group pub/sub, thứ tự chặt theo partition, lưu trữ bền vững và mở rộng ngang.',
    functionalRequirements: [
      'Producer gửi bản tin vào topic đặt tên (có thể kèm key để đảm bảo thứ tự).',
      'Consumer group đọc phối hợp; mỗi partition do tối đa một consumer trong group phụ trách.',
      'Hỗ trợ giữ dữ liệu bền vững (vd 7 ngày) và replay lại từ offset cũ.',
    ],
    nonFunctionalRequirements: [
      'Throughput cực cao: hàng triệu message/giây toàn cụm nhờ disk I/O tuần tự.',
      'Độ trễ publish/consume thấp (< 10–50 ms p99).',
      'Không mất dữ liệu với lệnh ghi đã xác nhận (`acks=all`) khi hỏng 1 broker.',
    ],
    estimation:
      '1M message/s toàn cụm, payload TB 1 KB → 1 GB/s ingress (~86 TB/ngày thô, ~30 TB/ngày nén zstd/lz4). Với retention 7 ngày và nhân bản 3×: `30 TB × 7 × 3 ≈ 630 TB` ổ đĩa trải trên khoảng 60–80 storage broker (~8–10 TB NVMe/SSD mỗi máy).',
    highLevelDesign: [
      'Chia mỗi topic thành **N partitions** phân bố trên cụm **Brokers**; băm `key` chọn partition để giữ thứ tự tuyệt đối cho các bản tin liên quan.',
      'Lưu từng partition thành file **append-only log chia segment** trên đĩa (kèm sparse offset index), cắt file mỗi 1 GB để xóa dữ liệu hết hạn cực nhanh.',
      'Nhân bản **Leader–Follower** với tập **In-Sync Replicas (ISR)** điều phối bởi Raft controller (KRaft); chỉ cho consumer đọc đến **High Watermark** (đã đồng bộ đủ ISR) để tránh đọc nhầm dữ liệu có thể mất.',
      'Điều phối **Consumer Group** qua Group Coordinator quản lý heartbeat, rebalance partition và lưu offset vào một compacted topic nội bộ.',
    ],
    deepDives: [
      {
        question: 'Tại sao Kafka đạt tốc độ GB/s dù lưu log xuống đĩa thay vì RAM?',
        answer:
          'Nhờ 3 lợi thế cấp OS: (1) **Ghi tuần tự append-only** tránh seek ngẫu nhiên chậm; (2) **OS Page Cache** phục vụ consumer nóng thẳng từ RAM kernel không làm phình JVM heap/GC; (3) **Zero-copy (`sendfile`)** bắn byte thẳng từ page cache ra network socket không copy qua user space.',
      },
      {
        question: 'Tại sao để consumer pull thay vì broker push thẳng bản tin?',
        answer:
          'Pull giúp consumer chậm tự đọc theo sức của mình (backpressure tự nhiên) và gộp lô nhiều bản tin trong 1 round-trip mạng để tăng throughput. Push rất dễ làm ngộp consumer yếu và phải xây cơ chế flow control phức tạp phía broker.',
      },
    ],
    hint: 'Mở nắp hộp đen Kafka ra: trình bày rõ **segment file append-only**, **page cache + `sendfile`**, **ISR + High Watermark** và **consumer group rebalancing**.',
    edgeCases: [
      'Producer retry sau khi mất ack gây ghi trùng (dùng sequence number cho idempotent producer).',
      'Hot key dồn toàn bộ tải vào 1 partition (salt key khi không đòi hỏi thứ tự tuyệt đối).',
      'Consumer chậm gây bão rebalance "stop-the-world" (dùng incremental cooperative rebalancing).',
      'Xóa dữ liệu cũ hiệu quả (xóa nguyên file segment hết hạn thay vì delete từng dòng).',
    ],
  },
  'sd-w12-doordash': {
    prompt:
      'Mock 45 phút: Thiết kế ứng dụng giao đồ ăn như DoorDash / GrabFood kết nối khách hàng, nhà hàng và tài xế (dasher) với tìm kiếm quán, checkout tin cậy, theo dõi đơn trực tiếp và điều phối tài xế theo ETA.',
    functionalRequirements: [
      'Duyệt quán ăn đang mở gần đó, thực đơn và thời gian giao ước tính.',
      'Đặt đơn, gửi quán xác nhận chế biến và xử lý thanh toán an toàn.',
      'Ghép dasher ở gần quán đúng thời điểm món sắp xong.',
      'Stream trực tiếp trạng thái đơn và vị trí GPS của tài xế về app khách.',
    ],
    nonFunctionalRequirements: [
      'Không thất lạc hoặc trừ tiền trùng đơn giữa 3 bên khách/quán/tài xế.',
      'Tìm quán độ trễ thấp (< 200 ms p99) giờ cao điểm trưa/tối.',
      'Thu nhận throughput cao cho luồng GPS tài xế.',
    ],
    estimation:
      '10M DAU, 3M đơn/ngày (~35 đơn/s TB), dồn mạnh giờ trưa/tối (~300 đơn/s). 500k dasher online gửi GPS mỗi 5 s → 100k writes/s (~50 MB RAM nóng trên Redis/H3 index). Tracking live đẩy 300k đơn đang giao × 1 update/5 s = 60k sự kiện WebSocket/SSE mỗi giây.',
    highLevelDesign: [
      'Phục vụ tìm kiếm quán từ **Search Index + bộ lọc H3 geo + Redis cache**; ảnh món ăn để trên CDN.',
      'Điều phối checkout bằng **Orchestrated Order Saga**: kiểm tra giỏ hàng & quán mở → giữ tiền authorize thẻ → báo quán (`PENDING_CONFIRM`) → trừ tiền thật khi quán nhận (void/hoàn nếu quán từ chối).',
      'Ghi vị trí dasher vào **chỉ mục H3/Redis Geo trên RAM** (giống mô hình ephemeral của Uber).',
      'Lập lịch **Just-in-Time Dasher Dispatch** căn theo `prep_time - travel_to_store` kèm atomic offer lease 20 s để món ăn luôn nóng và tài xế không phải chờ lâu.',
    ],
    deepDives: [
      {
        question: 'Điều phối của DoorDash khác với ghép chuyến Uber chỗ nào?',
        answer:
          'Uber ghép tài xế gần nhất cho khách đang đứng đợi *ngay lập tức*. Giao đồ ăn là bài toán **hai chặng kèm thời gian nấu món**: điều tài xế tới quán ngay khi khách vừa đặt sẽ khiến họ đứng chờ không 20 phút. Bộ điều phối phải dự đoán `(prep_time + pickup_travel)` để canh đúng thời điểm phát offer (hoặc ghép 2 đơn gần nhau cùng hướng).',
      },
      {
        question: 'Xử lý thế nào nếu máy tính bảng ở nhà hàng im lặng không bấm nhận đơn mới?',
        answer:
          'Đặt bước timeout chặt trong Order Saga (vd 3 phút): bắn push/SMS nhắc nhở leo thang ở mốc 60 s và 120 s; quá 180 s chưa phản hồi thì tự hủy đơn, void authorize thanh toán và báo khách kịp thời.',
      },
    ],
    hint: 'Ghi điểm khác biệt so với bài Uber nhờ nhấn mạnh **Order Saga 3 bên (khách + quán + dasher)** và **điều phối theo thời gian nấu món**!',
    edgeCases: [
      'Món ăn vừa hết hàng ngay lúc khách thanh toán (quán từ chối/điều chỉnh → hoàn tiền một phần hoặc void auth).',
      'Giá menu đổi trong lúc giỏ hàng đang mở (chụp snapshot giá món tại thời điểm tạo đơn).',
      'Mưa lớn làm hụt mạnh số dasher trong một khu vực (thu hẹp bán kính giao / phụ phí động).',
      'Khách ẩn app xuống nền (tự chuyển từ WebSocket sang push APNs/FCM cho các mốc chính).',
    ],
  },
  'sd-w12-object-storage-s3': {
    prompt:
      'Mock 45 phút: Thiết kế dịch vụ Object Storage phân tán bền vững cao như Amazon S3 hỗ trợ lưu đối tượng bất biến kích thước bất kỳ (`PUT`/`GET`/`DELETE`), multipart upload, versioning và độ bền 11 số 9.',
    functionalRequirements: [
      'Tạo bucket và lưu/đọc/xóa/liệt kê đối tượng bất biến theo `(bucket, key)`.',
      'Hỗ trợ multipart upload cho file lớn (> 100 MB) và bật tắt versioning.',
      'Liệt kê object theo tiền tố (`GET /bucket?prefix=logs/2027/`).',
    ],
    nonFunctionalRequirements: [
      'Độ bền (Durability): 11 số 9 (99,999999999%/năm) trước hỏng ổ đĩa và rack.',
      'Availability: 99,99% kèm strong read-after-write consistency.',
      'Mở rộng tới exabyte qua hàng triệu file đủ mọi kích thước (KB đến TB).',
    ],
    estimation:
      '100 PB tổng dữ liệu, kích thước TB 1 MB → 100B object! Metadata ~1 KB/object → `100B × 1 KB = 100 TB` metadata (bắt buộc phải shard ngang!). Với **3× replication**, 100 PB thô tốn 300 PB ổ cứng; với **8+4 Erasure Coding**, chỉ tốn 150 PB — tiết kiệm hẳn **150 PB** phần cứng!',
    highLevelDesign: [
      'Tách biệt hoàn toàn **Metadata Service** (KV/SQL shard ánh xạ `(bucket, key)` → version & vị trí chunk) khỏi **Data Plane** (Storage Nodes lưu dữ liệu nhị phân bất biến).',
      'Stream byte `PUT` vào **Data Nodes** gom nhiều object nhỏ thành các **file volume append-only cỡ lớn** (tránh cạn inode của ext4), kèm tính checksum cho từng khối.',
      'Bảo vệ độ bền xuyên failure domain (rack/AZ) bằng **3× replication** cho file nhỏ nóng và **Reed-Solomon Erasure Coding (vd 8+4)** cho volume lớn/ấm.',
      'Chỉ commit metadata trỏ tới volume/offset SAU khi tầng lưu trữ xác nhận ghi bền vững (đảm bảo strong read-after-write); chạy **scrubber** nền kiểm tra checksum và tự tái tạo shard lỗi.',
    ],
    deepDives: [
      {
        question: 'Tại sao phải gom hàng triệu object nhỏ 50 KB vào file volume append-only lớn (pattern Haystack)?',
        answer:
          'Lưu 100B file nhỏ thành từng file POSIX rời rạc làm tốn sạch inode và ép ổ cứng seek nhiều lần mỗi lượt GET (tra thư mục → inode → dữ liệu). Gom tuần tự vào volume 10–64 GB giúp tra cứu offset trên RAM và đọc xong object chỉ với **đúng 1 lần seek đĩa**.',
      },
      {
        question: 'Erasure Coding (8+4) vs 3× Replication — đánh đổi cụ thể là gì?',
        answer:
          '3× replication tốn 200% overhead (300% tổng) nhưng đọc cực nhanh, ít CPU và khôi phục đơn giản. Erasure Coding (8 data + 4 parity) chịu hỏng tới 4 node/rack cùng lúc với chỉ **50% overhead** (150% tổng), đánh đổi bằng CPU và băng thông mạng cao hơn lúc ghi và lúc tái tạo shard hỏng.',
      },
      {
        question: 'Xử lý `DELETE` và dọn rác (GC) an toàn thế nào?',
        answer:
          'Không bao giờ viết lại file volume hàng GB ngay khi xóa. Chỉ ghi tombstone nhẹ ở Metadata DB (lần `GET` sau trả ngay 404), rồi để compaction chạy nền viết lại volume khi tỉ lệ dữ liệu chết vượt ngưỡng (vd >30%).',
      },
    ],
    hint: 'Đừng coi S3 là hộp đen thần kỳ — mở ruột ra trình bày: **tách Metadata vs Data plane**, **volume append-only kiểu Haystack**, **toán Erasure Coding 8+4** và **checksum scrubbing** cho 11 số 9!',
    edgeCases: [
      'Lỗi lật bit âm thầm (silent bit rot) trên ổ đĩa ít truy cập (scrubber nền quét checksum và tự vá từ parity shard).',
      'Client crash giữa chừng multipart upload (lifecycle policy tự hủy & thu hồi part chưa commit sau 7 ngày).',
      'Liệt kê/ghi dồn vào prefix nóng (hash phân vùng metadata bucket+prefix hợp lý).',
      'Nhiều `PUT` đồng thời ghi đè cùng một key (hoán đổi version metadata nguyên tử đảm bảo last-writer-wins tuyến tính, không bao giờ đọc phải dữ liệu ghi dở).',
    ],
  },
};
