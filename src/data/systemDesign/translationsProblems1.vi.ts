import type { DesignProblemTranslation } from '../types';

export const SD_PROBLEMS_VI_1: Record<string, DesignProblemTranslation> = {
  // =========================================================================
  // WEEK 1 (D0..D6)
  // =========================================================================
  'sd-w1-url-shortener-reqs': {
    prompt:
      'Bạn có 5 phút đầu buổi phỏng vấn để đóng khung đề bài URL Shortener kiểu Bitly. Hãy tách bạch yêu cầu chức năng cốt lõi (tính năng người dùng thấy) với yêu cầu phi chức năng (quy mô, độ trễ, độ sẵn sàng, nhất quán) và nêu rõ các tính năng tạm gác ngoài phạm vi.',
    functionalRequirements: [
      'Người dùng gửi một URL dài và nhận về bí danh URL ngắn duy nhất (vd `sho.rt/aB3x9K2`).',
      'Truy cập URL ngắn sẽ chuyển hướng (redirect) client tới URL gốc bằng HTTP 301 hoặc 302.',
      'Người dùng có thể tùy chọn nhập bí danh riêng (custom alias) và thời hạn hết hạn.',
      'Ngoài phạm vi (v1): dashboard phân tích lượt click, thanh toán, và quét preview link.',
    ],
    nonFunctionalRequirements: [
      'Tải thiên về đọc: tỷ lệ đọc/ghi ~100:1 (~100M link mới/tháng, ~10B lượt redirect/tháng).',
      'Độ trễ redirect thấp: p99 < 50 ms ở edge/app tier để cảm giác chuyển trang tức thì.',
      'Độ sẵn sàng cao: 99.99% trên đường redirect; ưu tiên sẵn sàng (AP) hơn nhất quán mạnh (eventual consistency chấp nhận được cho chỉnh sửa/analytics).',
      'Mã ngắn phải duy nhất (không đụng độ), khó đoán nếu riêng tư, và lưu bền vững 5+ năm.',
    ],
    estimation:
      'Ghi: 100M/tháng ÷ (2.5 × 10^6 s) ≈ 40 writes/s trung bình, ~200 writes/s đỉnh (5×). Đọc: 10B/tháng ÷ (2.5 × 10^6 s) ≈ 4,000 reads/s trung bình, ~20,000 reads/s đỉnh. Tổng link sau 5 năm = 100M × 60 = 6B link.',
    highLevelDesign: [
      'Hỏi 2–3 câu làm rõ trước: có cho phép ẩn danh không, có custom alias/expiration không, phạm vi analytics tới đâu.',
      'Liệt kê 3 FR cốt lõi từ góc nhìn người dùng và chủ động loại các tính năng phụ (analytics, QR code, quét spam) khỏi phạm vi.',
      'Lượng hóa mọi NFR bằng con số: tỷ lệ đọc/ghi, mục tiêu p99, số 9 availability, và đánh đổi CAP (AP vs CP).',
      'Xác nhận lại phạm vi với người phỏng vấn trước khi sang Core Entities để cả hai thống nhất trọng tâm Deep Dives.',
    ],
    deepDives: [
      {
        question: 'Tại sao nên cân nhắc 302 Found thay vì 301 Moved Permanently trong phần yêu cầu?',
        answer:
          '301 bảo trình duyệt và CDN cache redirect vĩnh viễn, giúp giảm tải origin và độ trễ cực mạnh nhưng khiến server không đếm được lượt click lặp lại hoặc thu hồi/sửa link về sau. 302 đưa mọi lượt truy cập qua server để thống kê và kiểm tra hết hạn chính xác. Đánh đổi: 301 tối đa tốc độ & offload cache; 302 tối đa khả năng kiểm soát & quan sát. Mặc định dùng 302 khi cần analytics hoặc link có thể đổi đích.',
      },
      {
        question: 'Làm sao biết NFR nào thật sự dẫn dắt quyết định kiến trúc?',
        answer:
          'Chỉ ghi NFR buộc ta phải đưa ra lựa chọn thiết kế. "Hệ thống scalable và bảo mật" là sáo rỗng. Nói "20k redirect RPS đỉnh với p99 < 50 ms" trực tiếp biện minh cho Redis cache và read replica/CDN; "không trùng mã ngắn khi ghi đồng thời" dẫn tới bộ sinh khóa duy nhất hoặc ràng buộc UNIQUE; "99.99% availability cho đọc" dẫn tới multi-AZ và tách analytics bất đồng bộ.',
      },
    ],
    hint: 'Mỗi NFR phải chứa một con số cụ thể hoặc một sự đánh đổi rõ ràng (AP vs CP, độ trễ vs nhất quán, bền vững vs chi phí).',
    edgeCases: [
      'Lẫn lộn FR (người dùng làm gì) với giải pháp kỹ thuật (vd viết "dùng Redis" trong mục NFR)',
      'Quên nêu tính năng ngoài phạm vi rồi mất 15 phút vẽ analytics thay vì luồng redirect chính',
      'Bỏ sót tỷ lệ đọc/ghi khiến không thấy rõ caching là trọng tâm kiến trúc',
    ],
  },
  'sd-w1-twitter-estimation': {
    prompt:
      'Ước lượng QPS trung bình và đỉnh, dung lượng lưu trữ 5 năm (text + media), băng thông egress, và RAM cache nóng cho nền tảng microblog có 300M MAU, 150M DAU, trung bình 2 tweet/người/ngày, và 20% tweet có đính kèm media.',
    functionalRequirements: [
      'Tính QPS ghi mỗi ngày và mỗi giây (trung bình và đỉnh) khi tạo tweet mới.',
      'Tính QPS đọc timeline giả sử mỗi DAU tải trang chủ 10 lần/ngày (20 tweet/trang).',
      'Ước lượng dung lượng lưu trữ thô 5 năm cho metadata văn bản so với ảnh/video (kèm hệ số nhân bản).',
      'Ước lượng băng thông ingress/egress mỗi ngày và RAM cần để cache 20% lượt đọc trong ngày (quy tắc 80/20).',
    ],
    nonFunctionalRequirements: [
      'Làm tròn theo lũy thừa của 10 (1 ngày ≈ 86,400 s ≈ 10^5 s để chia nhẩm nhanh).',
      'Giữ sai số trong phạm vi 1 bậc độ lớn — không phí thời gian nhân chia số lẻ chính xác.',
      'Tính đến đột biến tải đỉnh (thường 2×–5× trung bình) khi định cỡ compute và DB pool.',
      'Tính cả hệ số nhân bản (vd 3×) và khoảng trống ổ đĩa (~30%) khi quy đổi ra dung lượng cấp phát.',
    ],
    estimation:
      'Ghi: 150M DAU × 2 = 300M tweet/ngày ÷ 10^5 s = 3,000 QPS avg (đỉnh 3× ≈ 9,000 QPS). Đọc: 150M × 10 = 1.5B lượt tải timeline/ngày ÷ 10^5 s = 15,000 QPS avg (đỉnh ≈ 45,000 QPS). Lưu trữ text: 300M × 500 B = 150 GB/ngày → 5 năm ≈ 274 TB (×3 replicas ≈ 822 TB). Media: 300M × 20% × 1 MB = 60 TB/ngày → 5 năm ≈ 110 PB. Cache (20% tweet đọc trong ngày): 300M × 0.2 × 500 B ≈ 30 GB (~300 GB kể cả index/JSON overhead).',
    highLevelDesign: [
      'Neo tính toán vào DAU (người dùng hoạt động hằng ngày), không neo vào tổng tài khoản hay MAU để tránh đội số 2×–10×.',
      'Tách riêng công thức Write QPS và Read QPS bằng `số_sự_kiện_ngày / 100,000` (dư an toàn ~15%).',
      'Tách riêng dung lượng bản ghi cấu trúc (SQL/NoSQL, vài trăm TB) với blob media (S3/CDN, hàng chục PB).',
      'Định cỡ RAM cache bằng Pareto (80/20): 20% bản ghi nóng thường nằm gọn trong cụm Redis vừa phải.',
    ],
    deepDives: [
      {
        question: 'Tại sao việc tách metadata (274 TB) khỏi media (110 PB) lại thay đổi hẳn kiến trúc?',
        answer:
          '274 TB metadata JSON/row hoàn toàn nằm được trong cụm database phân mảnh với SSD IOPS ổn định và index nhanh. Nhưng 110 PB ảnh/video trong DB quan hệ sẽ cực kỳ đắt và chậm. Tách riêng giúp đẩy byte nhị phân thẳng vào Object Storage (S3) sau CDN, giữ cho DB gọn nhẹ, sao lưu nhanh và dễ shard. Tỷ lệ chênh lệch dung lượng là ~400×.',
      },
      {
        question: 'Khi nào nên ước lượng nhanh còn khi nào nên tính sâu?',
        answer:
          'Giữ ước lượng trong 2–3 phút ở phần Requirements trừ khi đề bài nhạy cảm với nút thắt (như sizing lưu trữ, fan-out ghi, hay bộ nhớ cache). Tính chi li tới số lẻ hiếm khi ghi điểm bằng việc chứng minh 1 node Postgres đủ dùng (100 QPS, 50 GB) hay phải cần sharding + CDN (50k QPS, 100 PB).',
      },
    ],
    hint: 'Chia số sự kiện ngày cho 10^5 (86,400 làm tròn lên), rồi nhân 3× cho QPS đỉnh và 3× cho hệ số nhân bản lưu trữ.',
    edgeCases: [
      'Dùng 10^5 thay 86,400 mà quên rằng 1M/ngày thực chất ≈ 12 QPS (cao hơn 10 QPS một chút)',
      'Bỏ sót overhead lưu trữ (index, UTF-8 đa byte, key JSON) khiến tweet 140 byte thực tế chiếm 500 B–1 KB',
      'Giả định video trung bình chỉ 1 MB trong khi file gốc tải lên thường tới 50–500 MB trước khi transcode',
    ],
  },
  'sd-w1-latency-numbers': {
    prompt:
      'So sánh chi phí độ trễ khi đọc tuần tự 1 MB từ RAM, NVMe SSD, mạng nội bộ DC và ổ HDD quay, cộng thêm vòng mạng xuyên lục địa. Dùng các con số đó để đánh giá trần năng lực 1 máy chủ hiện đại (16 vCPU, 64 GB RAM, NVMe) trước khi nghĩ tới sharding.',
    functionalRequirements: [
      'Sắp xếp các mốc độ trễ từ nhanh tới chậm: L1/L2 cache, RAM, SSD ngẫu nhiên, RTT nội DC, HDD seek, RTT xuyên vùng.',
      'Tính tổng độ trễ của một request có 1 lần tra Redis + 3 truy vấn DB tuần tự so với 3 truy vấn song song.',
      'Ước lượng trần throughput 1 server cho API stateless, Redis ops/s và truy vấn OLTP Postgres có index.',
    ],
    nonFunctionalRequirements: [
      'Phân biệt rõ độ trễ (latency — thời gian 1 request) và thông lượng (throughput — số req/s nhờ đồng thời).',
      'Nhớ rằng RTT mạng thường áp đảo khi chuỗi microservice gọi fan-out tuần tự (N+1).',
      'Ưu tiên scale dọc và caching trên 1 máy mạnh trước khi gánh chi phí vận hành của sharding phân tán.',
    ],
    estimation:
      'Đọc RAM (1 MB seq): ~0.1–0.25 ms. SSD (4 KB random): ~0.05–0.15 ms; 1 MB seq: ~0.5–1 ms. RTT cùng DC: ~0.5 ms. HDD seek: ~5–10 ms; 1 MB seq: ~20 ms. RTT xuyên vùng (US↔EU): ~70–150 ms. Trần 1 server: Nginx/Go API ≈ 50k–100k RPS; Redis (1 core) ≈ 100k ops/s; Postgres OLTP (NVMe, có index) ≈ 5k–15k reads/s, 2k–5k writes/s.',
    highLevelDesign: [
      'Ghi nhớ thang bậc độ lớn (tỷ lệ người: 1 ns = 1 giây → RAM ~2 phút, SSD ~2 ngày, RTT xuyên châu lục ~5 năm).',
      'Tìm nút thắt áp đảo trên đường request: thường là RTT xuyên vùng, quét đĩa không index, hoặc N+1 RPC tuần tự.',
      'Kiểm tra trần 1 máy trước khi tăng độ phức tạp: 64 GB RAM chứa ~60M bản ghi 1 KB; 1 node Postgres NVMe gánh tốt hàng triệu user.',
      'Chia ngân sách độ trễ từ trên xuống (top-down): phân bổ ms cho edge, auth, cache, DB và serialize.',
    ],
    deepDives: [
      {
        question: 'Tại sao mẫu N+1 tuần tự vẫn phá nát p99 dù mỗi truy vấn chỉ tốn 2 ms?',
        answer:
          '20 truy vấn tuần tự có index tốn tối thiểu 20 × 2 ms = 40 ms chỉ để chờ RTT, cộng thêm khuếch đại độ trễ đuôi (nếu mỗi query p99 = 5 ms, chuỗi 20 bước vọt lên 60–100 ms). Gộp thành 1 câu `WHERE id IN (...)` hoặc gọi song song có giới hạn kéo độ trễ về lại ~3–6 ms và tiết kiệm slot kết nối DB.',
      },
      {
        question: 'Nếu Redis đạt ~100k ops/s trên 1 luồng, tại sao băng thông mạng vẫn có thể nghẽn trước CPU?',
        answer:
          '100k ops/s với value 100 byte chỉ tốn 10 MB/s (80 Mbps). Nhưng với blob 100 KB thì thành 10 GB/s (80 Gbps), làm bão hòa card mạng 10 Gbps hoặc 25 Gbps từ rất lâu trước khi CPU chạm 100%. Luôn kiểm tra đồng thời cả ops/s lẫn `ops/s × payload_size` (NIC 10 Gbps ≈ 1.25 GB/s tối đa).',
      },
    ],
    hint: 'RAM nhanh hơn SSD ngẫu nhiên ~100× và nhanh hơn HDD seek ~100,000×; RTT nội DC (~0.5 ms) nhanh hơn RTT xuyên lục địa (~100 ms) ~200×.',
    edgeCases: [
      'Nhầm lẫn băng thông đọc tuần tự HDD (~150 MB/s) với IOPS seek ngẫu nhiên (~100–200 IOPS)',
      'Bỏ quên nghẽn card mạng (NIC) khi ước lượng API QPS cao trả JSON lớn (>50 KB)',
      'Mải tối ưu vài microsecond CPU nhưng bỏ sót một lời gọi DB xuyên vùng mất 150 ms',
    ],
  },
  'sd-w1-url-shortener-api': {
    prompt:
      'Thiết kế các thực thể cốt lõi tối giản và hợp đồng HTTP API cho URL shortener đã đóng khung ở Ngày 0. Bao gồm tạo link (kèm custom alias & hạn dùng tùy chọn), redirect, xóa, schema request/response và mã HTTP chuẩn xác.',
    functionalRequirements: [
      'Tạo URL ngắn từ URL dài hợp lệ, cho phép truyền thêm `customAlias` và `expiresAt`.',
      'Giải mã `/{shortCode}` với mã redirect đúng chuẩn kèm header `Location`.',
      'Lấy thông tin chi tiết link (cho chủ sở hữu) và xóa/vô hiệu hóa link ngắn.',
      'Trả về lỗi rõ ràng, dễ đọc cho máy đối với URL sai định dạng, trùng alias hoặc link hết hạn/không tồn tại.',
    ],
    nonFunctionalRequirements: [
      'Đặt tên REST nhất quán, kiểm tra đầu vào chặt chẽ (chặn `javascript:` hoặc đích SSRF nội bộ).',
      'Xóa idempotent an toàn và rate-limit endpoint tạo link để chặn spam/lạm dụng.',
      'Hợp đồng API tách khỏi tầng lưu trữ để có thể đổi SQL/NoSQL mà không ảnh hưởng client.',
      'Payload tối thiểu trên đường redirect nóng (`302` kèm `Location`, body rỗng).',
    ],
    estimation:
      'Độ dài mã ngắn: bảng chữ Base62 (`[0-9a-zA-Z]`, 62 ký tự). 6 ký tự = 62^6 ≈ 56.8B mã; 7 ký tự = 62^7 ≈ 3.52T mã (đủ dùng >900 năm ở 100M link/tháng). Request POST trung bình ≈ 250 B; response redirect ≈ 180 B header.',
    highLevelDesign: [
      'Chỉ liệt kê danh từ trực tiếp phục vụ FR — không nhét cache, LB hay queue vào Core Entities.',
      'Đánh dấu rõ khóa chính (`shortCode`) và trường tùy chọn/nullable để ràng buộc schema khớp yêu cầu.',
      'Chọn đúng động từ và status code HTTP (`201`, `302`, `400`, `404`, `409`, `410`, `429`) thay vì luôn trả `200 { error }`.',
      'Bảo vệ POST công khai khỏi URL độc hại, đường dẫn hệ thống (`/v1`, `/health`) và lạm dụng open-redirect.',
    ],
    deepDives: [
      {
        question: 'Mã `shortCode` có nên phân biệt hoa/thường không? Nếu không phân biệt thì sao?',
        answer:
          'Base62 (`0-9a-zA-Z`) phân biệt hoa/thường cho 62^7 ≈ 3.52T mã trong 7 ký tự. Base36 (`0-9a-z`) không phân biệt hoa/thường giảm xuống 36^7 ≈ 78B mã (nhỏ hơn 45×), buộc dùng 8 ký tự (2.8T). Đánh đổi: Base62 gọn hơn 1 byte, còn Base36 tránh đọc nhầm chữ hoa/thường khi in ấn. Đa số hệ thống hiện đại chọn Base62.',
      },
      {
        question: 'Làm sao tránh custom alias trùng với route API hoặc từ khóa hệ thống?',
        answer:
          'Kiểm tra alias bằng regex chặt (`^[a-zA-Z0-9_-]{4,32}$`), giữ danh sách tiền tố cấm (`api`, `v1`, `admin`, `health`, `static`), hoặc tách API sang subdomain riêng (`api.sho.rt` vs `sho.rt/{code}`). Tách subdomain xóa sạch nguy cơ đụng namespace và giúp cấu hình CDN cho redirect độc lập hoàn toàn.',
      },
    ],
    hint: 'Tách `api.sho.rt/v1/urls` khỏi `sho.rt/{shortCode}` để triệt tiêu xung đột route và cấu hình cache CDN gọn gàng.',
    edgeCases: [
      'Trả `200 OK` thay vì redirect `301/302` trên `GET /{shortCode}`',
      'Quên trả `409 Conflict` khi trùng `customAlias` và `410 Gone` cho link đã hết hạn',
      'Cho phép scheme nguy hiểm (`javascript:`, `data:`) hoặc vòng lặp tự trỏ (`sho.rt/a -> sho.rt/a`)',
    ],
  },
  'sd-w1-availability-math': {
    prompt:
      'Tính ngân sách downtime mỗi tháng và năm cho 99%, 99.9%, 99.95%, 99.99% và 99.999%. Sau đó tính độ sẵn sàng tổng hợp của chuỗi nối tiếp 3 service 99.9% so với 2 service 99.9% chạy song song dự phòng, rồi định nghĩa SLI, SLO, SLA và Error Budget cho một checkout API.',
    functionalRequirements: [
      'Quy đổi số lượng "số 9" thành thời gian downtime cho phép mỗi ngày, tháng (30 ngày) và năm (365 ngày).',
      'Tính availability tổng hợp cho chuỗi nối tiếp (`A × B × C`) và failover song song (`1 - (1-A)(1-B)`).',
      'Phân biệt rõ SLI (tỷ lệ đo thực tế), SLO (mục tiêu nội bộ), Error Budget (`1 - SLO`) và SLA (hợp đồng ngoài).',
    ],
    nonFunctionalRequirements: [
      'Không bao giờ cam kết 100% availability — chi phí biên tăng theo hàm mũ với mỗi số 9 thêm vào.',
      'Giữ SLO nội bộ chặt hơn SLA bên ngoài để team kịp phản ứng trước khi vi phạm hợp đồng.',
      'Đo SLI từ góc nhìn người dùng/edge (request tốt / tổng request hợp lệ), không chỉ nhìn CPU server.',
    ],
    estimation:
      '99% = 3.65 ngày/năm (7.2 giờ/tháng). 99.9% = 8.76 giờ/năm (43.8 phút/tháng). 99.95% = 4.38 giờ/năm (21.9 phút/tháng). 99.99% = 52.6 phút/năm (4.38 phút/tháng). 99.999% = 5.26 phút/năm (26.3 s/tháng). Nối tiếp (3 × 99.9%): 0.999^3 ≈ 99.7% (2.16 giờ/tháng lỗi!). Song song (2 × 99.9%): 1 - 0.001^2 = 99.9999% lý thuyết (chưa tính lỗi tương quan chung!).',
    highLevelDesign: [
      'Định nghĩa SLI hướng người dùng (tỷ lệ thành công + percentile độ trễ) tại ranh giới load balancer / probe giả lập.',
      'Đặt SLO bám nhu cầu kinh doanh (công cụ nội bộ: 99.5%, SaaS API: 99.9%, lõi thanh toán: 99.99%), tránh chạy theo số 9 ảo.',
      'Công khai Error Budget để cân bằng tốc độ và ổn định: còn ngân sách thì deploy nhanh; cạn ngân sách thì dừng feature tập trung độ bền.',
      'Xóa điểm lỗi đơn (SPOF) trên chuỗi đồng bộ trọng yếu; đẩy phụ thuộc không thiết yếu sang queue bất đồng bộ hoặc fallback mềm.',
    ],
    deepDives: [
      {
        question: 'Tại sao công thức song song `1 - 0.001^2 = 99.9999%` thường đánh lừa ta trong thực tế?',
        answer:
          'Công thức đó giả định hai sự cố hoàn toàn độc lập thống kê. Thực tế, lỗi tương quan (correlated failures) mới là thủ phạm chính: cấu hình đẩy sai, sự cố DNS, migration schema lỗi, hay bug ở control plane đánh sập cùng lúc cả hai replica. Dự phòng đa AZ thực tế thường mua thêm ~1 số 9 (99.9% → 99.99%), không phải 3 số 9.',
      },
      {
        question: 'Chuyển một phụ thuộc từ đồng bộ sang bất đồng bộ giúp tăng độ sẵn sàng như thế nào?',
        answer:
          'Giả sử Checkout gọi đồng bộ EmailService (99.9%) và FraudLog (99.9%). Cộng với Payment (99.9%), tổng chỉ còn 99.7%. Đẩy Email/FraudLog vào queue bền vững (SQS/Kafka) thay vì chặn response giúp Checkout chỉ phụ thuộc đồng bộ vào Payment (99.9%), giảm 3× tỷ lệ lỗi khách hàng gặp phải.',
      },
    ],
    hint: 'Phụ thuộc nối tiếp nhân lại (`0.999^k`, càng tệ đi); dự phòng song song độc lập nhân xác suất lỗi (`1 - 0.001^k`, tốt lên).',
    edgeCases: [
      'Nhầm lẫn SLO (mục tiêu nội bộ) với SLA (hợp đồng pháp lý có bồi thường tài chính)',
      'Đặt SLA và SLO bằng nhau khiến không còn vùng đệm cảnh báo trước khi vi phạm hợp đồng',
      'Gộp lỗi 4xx của client vào SLI availability của server làm nhiễu cảnh báo 5xx thật',
    ],
  },
  'sd-w1-pastebin-walkthrough': {
    prompt:
      'Chạy trọn khung 5 bước Hello Interview cho bài Pastebin trong 35 phút bấm giờ: Requirements (5p) → Core Entities (2p) → API (5p) → High-Level Design (13p) → Deep Dives (10p). Người dùng dán văn bản (tối đa 10 MB) và chia sẻ link ngắn chỉ đọc kèm hạn dùng tùy chọn.',
    functionalRequirements: [
      'Người dùng dán đoạn text (tối đa 10 MB) và nhận về một URL ngắn duy nhất.',
      'Bất kỳ ai có URL đều xem được nội dung thô hoặc tô màu cú pháp cho tới khi hết hạn.',
      'Có thể tùy chọn TTL hết hạn (10 phút, 1 ngày, 1 năm, hoặc không hết hạn) và custom slug.',
      'Paste hết hạn trả `410 Gone`/`404` và được dọn dẹp dần khỏi bộ lưu trữ.',
    ],
    nonFunctionalRequirements: [
      'Thiên về đọc: tỷ lệ đọc/ghi ~10:1 (1M paste mới/ngày, 10M lượt đọc/ngày).',
      'Độ trễ đọc thấp: p99 < 100 ms cho paste văn bản nhỏ (<100 KB).',
      'Độ sẵn sàng cao (99.9%) cho chiều đọc; eventual consistency chấp nhận được cho thống kê/dọn rác.',
      'Bền vững: paste đã nhận không được mất (99.999%+); giới hạn cứng tối đa 10 MB.',
    ],
    estimation:
      'Ghi: 1M/ngày ÷ 10^5 ≈ 10 writes/s avg (~50 đỉnh). Đọc: 10M/ngày ÷ 10^5 ≈ 100 reads/s avg (~500 đỉnh). Cỡ paste trung bình ≈ 10 KB (đuôi dài tới 10 MB). Lưu trữ/ngày: 1M × 10 KB = 10 GB/ngày → 5 năm ≈ 18.25 TB (×3 replicas ≈ 55 TB). Metadata (200 B/dòng): 1.825B dòng × 200 B ≈ 365 GB — nằm gọn trong 1 DB SQL (có shard nhẹ)!',
    highLevelDesign: [
      'Client gửi POST/GET qua API Gateway / Load Balancer có rate-limit theo IP và giới hạn body 10 MB.',
      'Luồng ghi: Paste Service validate, cấp khóa Base62 duy nhất, đẩy blob văn bản lên Object Storage (S3), rồi commit metadata (key, s3Path, expiresAt) vào DB.',
      'Luồng đọc: kiểm tra Redis cache (paste nóng), miss thì đọc DB kiểm tra `expiresAt` và lấy `s3Path`, tải blob từ S3 (hoặc trả CDN signed URL với file lớn) rồi nạp cache.',
      'Worker dọn dẹp: tác vụ định kỳ quét các dòng hết hạn qua index `expiresAt` (hoặc S3 lifecycle rule) để xóa dần metadata và blob.',
    ],
    deepDives: [
      {
        question: 'Tại sao lưu nội dung paste vào Object Storage (S3) thay vì cột TEXT trong Postgres?',
        answer:
          'Metadata chỉ ~200 B/dòng (~365 GB sau 5 năm) — cực nhanh để đánh index, cache và backup trong Postgres. Còn nội dung paste có thể tới 10 MB (tổng 18+ TB thô). Nhồi blob nhiều MB vào Postgres làm phình buffer cache, chậm backup/vacuum và hỏng OLTP IOPS. Đánh đổi: thêm S3 tốn thêm 1 hop mạng khi miss cache (~10–20 ms), được che bởi Redis/CDN.',
      },
      {
        question: 'Xử lý lỗi bán phần khi ghi cả S3 và Postgres như thế nào?',
        answer:
          'Ghi S3 TRƯỚC rồi mới insert metadata vào Postgres. Nếu S3 lỗi, DB sạch và client retry thoải mái. Nếu Postgres lỗi sau khi S3 xong, client nhận lỗi và chỉ dư 1 blob mồ côi vô hình trong S3 (worker/lifecycle quét dọn sau). Nếu đảo ngược thứ tự sẽ sinh metadata treo trỏ vào blob không tồn tại, gây lỗi 500 khi đọc.',
      },
    ],
    hint: 'Bấm giờ nghiêm túc: chốt xong Requirements ở phút 5, giữ Entities tối giản, dành 10 phút cuối nói sâu về tách blob/metadata và dọn blob mồ côi.',
    edgeCases: [
      'Phục vụ nội dung thô với `text/html` tạo lỗ hổng XSS lưu trữ (luôn dùng `text/plain` + `nosniff` hoặc domain sandbox)',
      'Xóa dòng hết hạn bằng 1 câu `DELETE` khổng lồ làm khóa bảng thay vì xóa theo lô bất đồng bộ',
      'Thiếu ràng buộc UNIQUE khi hai request đồng thời đòi cùng một custom key',
    ],
  },
  'sd-w1-url-shortener-design': {
    prompt:
      'Thiết kế hệ thống URL Shortener cấp production (Bitly) phục vụ 100M link mới/tháng và 10B lượt redirect/tháng. Bao phủ sinh khóa không đụng độ, caching, custom alias, hết hạn, ngữ nghĩa redirect và đếm click bất đồng bộ.',
    functionalRequirements: [
      'Sinh URL ngắn duy nhất (`https://sho.rt/{code}`) từ mọi URL dài hợp lệ.',
      'Chuyển hướng người truy cập từ `/{code}` về URL gốc với độ trễ rất thấp.',
      'Hỗ trợ custom alias tùy chọn (duy nhất) và thời hạn hết hạn (TTL).',
      'Đếm tổng lượt click bất đồng bộ mà không làm chậm đường redirect.',
    ],
    nonFunctionalRequirements: [
      'Tỷ lệ đọc/ghi 100:1: ~40 writes/s avg (200 đỉnh), ~4,000 reads/s avg (20,000 đỉnh).',
      'Độ trễ redirect p99 < 50 ms toàn cầu (mục tiêu < 10 ms khi trúng cache).',
      'Độ sẵn sàng cao (99.99% cho đọc); mã ngắn đảm bảo duy nhất và bền vững 5+ năm.',
      'Khó đoán/không tuần tự để đối thủ không đoán được sản lượng tạo link hằng ngày.',
    ],
    estimation:
      'Tổng link 5 năm = 100M × 60 = 6B link. Cỡ dòng ≈ 500 B → 6B × 500 B = 3 TB thô (×3 replicas ≈ 9 TB). Cache (20% link nóng trong ngày ≈ 66M mã × 500 B ≈ 33 GB RAM — vừa gọn 1–2 shard Redis có replica). Không gian Base62 7 ký tự = 62^7 ≈ 3.52 nghìn tỷ mã (>500× nhu cầu 5 năm).',
    highLevelDesign: [
      'Client qua DNS → CDN/L7 Load Balancer → tách riêng Write Service (POST) và Read/Redirect Service (GET) stateless để scale độc lập.',
      'Luồng ghi: cấp dải số 64-bit duy nhất qua ZooKeeper/etcd (vd thuê lô 1M ID trên RAM mỗi server), xáo bit bằng Feistel/Hashids để chống đoán tuần tự, mã hóa Base62 7 ký tự rồi lưu DB.',
      'Luồng đọc: kiểm tra cache RAM/Redis (`code -> {longUrl, expiresAt}`). Miss thì hỏi DB sharded/replica, kiểm tra hạn dùng, nạp Redis kèm TTL và trả `302 Found`.',
      'Negative caching: cache tạm các mã không tồn tại/đã xóa (vd sentinel `NULL` TTL 60s) để bot quét mã bừa không đánh sập DB.',
      'Luồng analytics: đẩy sự kiện click bất đồng bộ vào Message Queue / Event Stream; consumer gộp đếm theo lô vào DB phân tích để redirect không bao giờ chờ ghi click.',
    ],
    deepDives: [
      {
        question: 'So sánh 3 cách sinh mã: Hash+Truncate (MD5/SHA256), Auto-Increment trung tâm, và Counter thuê lô + Base62.',
        answer:
          'Hash+Truncate (7 ký tự đầu của MD5/Base62) không cần trạng thái và khó đoán, nhưng xác suất đụng độ (birthday) buộc kiểm tra DB & thử lại. Auto-Increment trung tâm đảm bảo duy nhất nhưng thành nút thắt ghi đơn và lộ sản lượng kinh doanh (`a`, `b`, `c`). Counter thuê lô (ZooKeeper/etcd cấp từng block 1M ID) cho 0 round-trip DB mỗi lần ghi, 0 đụng độ, scale ngang thoải mái, kết hợp hoán vị bit Feistel tạo mã 7 ký tự khó đoán. Đánh đổi: hụt vài ID nếu node crash — hoàn toàn vô hại.',
      },
      {
        question: 'Làm sao bảo vệ khỏi hot key viral và cache stampede (vd link người nổi tiếng nhận 50k RPS)?',
        answer:
          'Thứ nhất, thêm Redis replica hoặc cache LRU nội bộ trên RAM mỗi Redirect pod (TTL 60s) để hấp thụ 50k RPS tại chỗ mà không chạm Redis. Thứ hai, dùng singleflight / gộp request khi cache miss để chỉ 1 request xuống DB cho mỗi mã lạnh. Thứ ba, với link 301/bất biến, cho CDN edge cache (`s-maxage=3600`) để chặn tải ngay tại PoP.',
      },
      {
        question: 'Làm sao cho custom alias sống chung an toàn với mã Base62 tự sinh?',
        answer:
          'Dùng ràng buộc `UNIQUE` trên cột `shortCode` (DB đảm bảo nguyên tử khi tranh chấp, trả `409 Conflict` nếu đã có). Có thể tách quy tắc độ dài (mã sinh luôn 7 ký tự, custom alias ≥ 8 hoặc chứa `-`) HOẶC để unique index bảo vệ chung cả hai namespace.',
      },
    ],
    hint: 'Tách riêng đường redirect thiên đọc khỏi đường ghi và analytics. Thuê lô dải counter trong RAM để mỗi lệnh ghi không phải đồng bộ toàn cục.',
    edgeCases: [
      'Hai request đồng thời đăng ký trùng custom alias (phải dựa vào ràng buộc UNIQUE của DB, không read-then-write)',
      'Bot quét ngẫu nhiên mã 7 ký tự gây 100% cache miss làm quá tải DB (xử lý bằng Bloom filter hoặc negative cache TTL ngắn)',
      'Coordinator cấp lô ID gián đoạn ngắn (app server vẫn tiếp tục chạy bằng lô ID đã thuê sẵn trên RAM)',
    ],
  },

  // =========================================================================
  // WEEK 2 (D7..D13)
  // =========================================================================
  'sd-w2-request-lifecycle': {
    prompt:
      'Lần theo mọi bước từ lúc người dùng bấm Enter ở `https://api.example.com/v1/feed` đến khi JSON hiển thị. Định lượng số RTT cho kết nối lạnh DNS+TCP+TLS 1.3+HTTP/2 so với kết nối keep-alive ấm, và giải thích nơi HTTP/3 (QUIC) xóa bỏ head-of-line blocking.',
    functionalRequirements: [
      'Đi từng bước: Browser cache → phân giải DNS → bắt tay TCP 3 bước → TLS 1.3 → HTTP request/response.',
      'Tính độ trễ RTT của kết nối HTTPS lạnh so với kết nối HTTP/2 hoặc HTTP/3 tái sử dụng.',
      'Chỉ ra nơi DNS caching, CDN Anycast, TLS termination và connection pooling cắt giảm độ trễ.',
    ],
    nonFunctionalRequirements: [
      'Thiết lập kết nối lạnh tốn thêm 2–3+ RTT trước khi byte dữ liệu đầu tiên được gửi đi.',
      'Với TLS 1.3 + keep-alive, độ trễ ổn định xấp xỉ 1 RTT + thời gian xử lý server.',
      'DNS TTL dài giúp tra nhanh nhưng làm chậm failover IP khẩn cấp (thường đặt 60–300 s cho API).',
    ],
    estimation:
      'Giả sử 1 RTT = 40 ms (client ↔ edge gần). DNS lạnh (chưa cache): ~20–100 ms. TCP handshake: 1 RTT (40 ms). TLS 1.3: 1 RTT (40 ms; so với TLS 1.2 = 2 RTT / 80 ms). HTTP GET: 1 RTT (40 ms). Tổng kết nối lạnh ≈ 140–220 ms. Kết nối keep-alive ấm ≈ 40 ms + 5 ms xử lý = ~45 ms!',
    highLevelDesign: [
      'Trình duyệt kiểm tra DNS cache nội bộ/OS rồi hỏi recursive resolver (Root → TLD → Authoritative) tuân thủ TTL.',
      'Bắt tay TCP 3 bước đảm bảo truyền byte tin cậy; TLS 1.3 thiết lập mã hóa trong 1 RTT (0-RTT khi resume).',
      'Request tới CDN/Edge (thường qua Anycast IP) chấm dứt TLS ngay gần người dùng, giảm RTT bắt tay từ 150 ms còn ~15 ms.',
      'Edge chuyển tiếp qua kết nối pool ấm (HTTP/2 hoặc mTLS nội bộ) tới API gateway/LB và app server.',
    ],
    deepDives: [
      {
        question: 'Tại sao HTTP/2 vẫn bị Head-of-Line (HOL) blocking còn HTTP/3 khắc phục được?',
        answer:
          'HTTP/2 giải quyết HOL cấp ứng dụng bằng cách dồn nhiều stream logic trên 1 kết nối TCP. Nhưng TCP bắt buộc giao byte theo đúng thứ tự toàn socket: rớt 1 gói tin của Stream A trên Wi-Fi yếu là kernel chặn đứng TẤT CẢ stream (B, C, D) chờ truyền lại. HTTP/3 thay TCP bằng QUIC trên UDP để mỗi stream có thứ tự độc lập — mất gói chỉ dừng đúng stream đó.',
      },
      {
        question: 'Đánh đổi giữa DNS TTL dài và ngắn là gì?',
        answer:
          'TTL dài (1–24 giờ) giảm tải DNS và tiết kiệm độ trễ cho khách quay lại. TTL ngắn (30–60 s) giúp chuyển hướng traffic nhanh khi sự cố vùng hoặc di chuyển server. Thực tế nhiều API giữ TTL ngắn (60 s) kết hợp Anycast/BGP failover để phục hồi tức thì (<5 s).',
      },
    ],
    hint: 'Đếm số RTT từ người dùng tới điểm chấm dứt TLS: đưa TLS termination ra CDN edge gần nhất sẽ cắt độ trễ bắt tay rõ rệt.',
    edgeCases: [
      'Resolver ISP phớt lờ TTL quá ngắn (<30 s) làm chậm quá trình failover bằng DNS',
      'Các microservices nội bộ mở kết nối TCP+TLS mới mỗi request thay vì tái sử dụng connection pool',
      'Tường lửa doanh nghiệp chặn UDP/443 buộc HTTP/3 âm thầm quay về HTTP/2 trên TCP',
    ],
  },
  'sd-w2-rest-modeling': {
    prompt:
      'Thiết kế endpoint REST theo hướng tài nguyên cho dịch vụ Order & Refund thương mại điện tử (tạo đơn, danh sách đơn của user, xem 1 đơn, hủy đơn, hoàn tiền). Gán đúng HTTP method, tính idempotent, versioning và status code chuẩn.',
    functionalRequirements: [
      'Dùng danh từ số nhiều (`/orders`, `/refunds`) thay vì động từ RPC (`/createOrder`, `/getOrderById`).',
      'Ánh xạ chính xác ngữ nghĩa safe/idempotent qua `GET`, `POST`, `PUT`, `PATCH` và `DELETE`.',
      'Trả về cấu trúc lỗi thống nhất (`code`, `message`, `requestId`, `details`) kèm mã 4xx/5xx chính xác.',
    ],
    nonFunctionalRequirements: [
      'Chiến lược versioning tương thích ngược (vd prefix `/v1/` hoặc mở rộng trường tương thích thêm mới).',
      'Đặt tên JSON nhất quán (`camelCase` hoặc `snake_case`, timestamp UTC ISO-8601, số nguyên đơn vị nhỏ cho tiền như `amountCents`).',
      'Tách bạch lỗi client (`4xx`, không retry nguyên xi) và lỗi server tạm thời (`5xx`, retry an toàn có backoff).',
    ],
    estimation:
      'Response REST JSON điển hình ≈ 1–5 KB (nén gzip/br còn ~0.3–1.2 KB). Ở 10k RPS, egress ≈ 12 MB/s (~100 Mbps) sau nén — thoải mái cho 1 tầng L7 proxy.',
    highLevelDesign: [
      'Xác định danh từ cốt lõi và quan hệ: giữ độ lồng URL nông (tối đa 1–2 cấp, vd `/orders/{id}/refunds`).',
      'Chọn đúng động từ HTTP: `GET` (safe+idempotent), `PUT`/`DELETE` (idempotent), `POST` (không idempotent nếu thiếu Idempotency-Key).',
      'Dùng hậu tố hành động tùy biến (`:cancel`) hoặc sub-resource (`/refunds`) khi chuyển trạng thái khó ép vào CRUD thuần.',
      'Trả `202 Accepted` kèm URL theo dõi trạng thái cho quy trình bất đồng bộ chậm (như hoàn tiền ngân hàng).',
    ],
    deepDives: [
      {
        question: 'Khi nào trả `409 Conflict`, `422 Unprocessable Entity` và `400 Bad Request`?',
        answer:
          '`400 Bad Request` dùng cho cú pháp hỏng hoặc thiếu trường bắt buộc (`totalCents: "abc"`). `422 Unprocessable Entity` là JSON đúng cú pháp nhưng vi phạm luật nghiệp vụ (`amountCents <= 0`). `409 Conflict` là yêu cầu xung đột với trạng thái hiện tại trên server (vd hủy đơn đã giao hoặc trùng `Idempotency-Key` khác body). Mã đúng giúp client biết nên sửa input, làm mới state hay dừng hẳn.',
      },
      {
        question: 'Tại sao tuyệt đối tránh số thực float cho tiền tệ trong JSON API?',
        answer:
          'Số thực IEEE-754 không biểu diễn chính xác `0.1` hay `0.2` (`0.1 + 0.2 = 0.30000000000000004`), gây lệch làm tròn âm thầm khi tính tổng và hoàn tiền. Luôn truyền tiền bằng số nguyên đơn vị nhỏ nhất (`"amountCents": 1999`) kèm mã tiền tệ ISO-4217 (`"currency": "USD"`).',
      },
    ],
    hint: 'Giữ URL dựa trên danh từ, lồng tối đa 2 cấp và dùng `202 Accepted` cho tác vụ bất đồng bộ chậm như hoàn tiền.',
    edgeCases: [
      'Dùng `GET` cho thao tác thay đổi dữ liệu (crawler hoặc prefetcher sẽ vô tình kích hoạt sửa đổi)',
      'Trả `200 OK` kèm `{ "ok": false }` làm hỏng metrics HTTP, retry, cache và API gateway',
      'Lộ ID số nguyên tăng dần (`GET /orders/42`) giúp kẻ xấu cào sản lượng đơn hoặc khai thác lỗi IDOR',
    ],
  },
  'sd-w2-pagination-idempotency': {
    prompt:
      'So sánh phân trang Offset (`LIMIT/OFFSET`) và Cursor/Keyset (`WHERE (created_at, id) < (?, ?)`) trên bảng feed 10M dòng. Sau đó thiết kế `Idempotency-Key` kiểu Stripe để việc retry `POST /v1/payments` sau timeout mạng không bao giờ trừ tiền hai lần.',
    functionalRequirements: [
      'Phân trang ngược thời gian trên 10M sự kiện feed mà không bỏ sót hay trùng lặp khi có bản ghi mới.',
      'Chấp nhận header `Idempotency-Key` (UUID) trên các request `POST` có thay đổi trạng thái.',
      'Phát lại chính xác response gốc khi trùng khóa và từ chối nếu payload bị đổi khác.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ lấy trang phải giữ ở O(limit) kể cả trang 10,000 — không quét bỏ dòng đầu.',
      'Kiểm tra idempotency + thực thi tác dụng phụ phải nguyên tử khi có retry đồng thời.',
      'Lưu giữ bản ghi idempotency có TTL giới hạn (vd 24 giờ) để khống chế dung lượng.',
    ],
    estimation:
      'Offset ở trang 5,000 (`OFFSET 100000 LIMIT 20`) quét & vứt 100,000 dòng (~50–200 ms+). Cursor (`WHERE (created_at, id) < cursor LIMIT 20`) nhảy thẳng vào composite B-tree index trong ~1 ms! Bảng idempotency: 1M writes/ngày × TTL 24h × 1 KB ≈ ~1 GB dữ liệu hoạt động.',
    highLevelDesign: [
      'Thay `OFFSET` bằng cursor tổng hợp `(sort_col, unique_id)` mã hóa base64 mờ (opaque) để client không phụ thuộc schema nội bộ.',
      'Lấy `limit + 1` dòng thay vì chạy `SELECT COUNT(*)` nặng nề để tính chính xác `hasMore`.',
      'Client sinh UUID `Idempotency-Key` ĐÚNG MỘT LẦN cho mỗi thao tác logic (trước vòng lặp retry) và giữ nguyên khi thử lại.',
      'Server lưu `(key, req_hash, response)` trong cùng transaction ACID với mutation (hoặc phối hợp khóa quanh lời gọi cổng thanh toán ngoài).',
    ],
    deepDives: [
      {
        question: 'Tại sao cursor phải kèm tie-breaker duy nhất như `id` bên cạnh `created_at`?',
        answer:
          'Nhiều sự kiện thường trùng chính xác cùng một millisecond. Lọc bằng `created_at < last_ts` sẽ bỏ sót mọi sự kiện còn lại trong cùng ms đó; dùng `<=` lại làm trùng item ở trang sau. Cặp `(created_at, id) < (last_ts, last_id)` tạo thứ tự toàn phần nghiêm ngặt không sót không trùng — và khớp thẳng composite B-tree index.',
      },
      {
        question: 'Chuyện gì xảy ra nếu dùng lại `Idempotency-Key` sau khi server lỗi 5xx?',
        answer:
          'Cần phân biệt lỗi trước khi thực thi (rớt kết nối, timeout DB trước commit) với kết quả đã commit. Theo mô hình Stripe, một khi giao dịch đã chạm điểm commit trả 2xx/4xx xác định, mọi lần retry sẽ phát lại đúng response đã lưu. Nếu server crash khiến key kẹt ở `IN_PROGRESS`, cần lease timeout hoặc rollback nguyên tử để retry không bị treo vĩnh viễn.',
      },
    ],
    hint: 'Dùng cặp `(created_at, id)` cho cursor không sót dữ liệu, và sinh `Idempotency-Key` 1 lần mỗi cú bấm — không bao giờ sinh trong vòng lặp retry.',
    edgeCases: [
      'Sinh UUID mới bên trong vòng lặp retry làm mất sạch tác dụng idempotency',
      'Nhảy mất/trùng dòng khi dùng Offset pagination lúc có dữ liệu mới chèn vào đầu trang',
      'Đặt phạm vi khóa idempotency toàn cục thay vì theo `(user_id, key)` khiến hai khách hàng đụng hoặc lộ dữ liệu nhau',
    ],
  },
  'sd-w2-rest-grpc-graphql': {
    prompt:
      'Với ba ranh giới API trong nền tảng gọi xe — (1) public partner REST API, (2) màn hình chính mobile gom dữ liệu tài xế/chuyến/khuyến mãi, và (3) RPC nội bộ độ trễ thấp giữa Dispatch ↔ Pricing — hãy chọn giữa REST, GraphQL và gRPC rồi giải thích đánh đổi.',
    functionalRequirements: [
      'So sánh định dạng payload, giao thức truyền, caching, tiến hóa schema và hỗ trợ trình duyệt giữa REST, gRPC và GraphQL.',
      'Gán đúng giao thức cho đối tác ngoài, mobile BFF và mesh microservices nội bộ.',
      'Chỉ ra rủi ro vận hành từng lựa chọn (vd N+1 ở GraphQL, cân bằng tải HTTP/2 của gRPC).',
    ],
    nonFunctionalRequirements: [
      'Giảm tối đa số round-trip và kích thước payload trên mạng di động 3G/4G chậm.',
      'Giữ độ trễ RPC nội bộ thấp (<5 ms serialize + truyền) kèm hợp đồng kiểu chặt chẽ.',
      'Tối đa hóa cache HTTP/CDN và tính quen thuộc cho lập trình viên bên thứ ba trên API công khai.',
    ],
    estimation:
      'JSON vs Protobuf: báo giá chuyến xe tốn ~480 B JSON (~220 B gzip) so với ~75 B nhị phân Protobuf (nhỏ hơn 6×, parse nhanh hơn 5–10×). Ở 50k RPC/s nội bộ, Protobuf tiết kiệm ~20 MB/s băng thông thô và giảm mạnh tải CPU/GC.',
    highLevelDesign: [
      'Dùng REST cho API công khai: hỗ trợ sẵn curl/browser, cache HTTP/CDN dễ, rate-limit đơn giản và tài liệu OpenAPI.',
      'Dùng GraphQL (hoặc BFF) cho UI đa dạng cần gom nhiều nguồn mà không over-fetch hay gọi waterfall.',
      'Dùng gRPC cho giao tiếp nội bộ giữa microservices và streaming: Protobuf nhỏ gọn, codegen chặt chẽ, đa kênh HTTP/2.',
      'Đặt API Gateway / BFF ở biên để dịch REST/GraphQL bên ngoài sang RPC gRPC bên trong.',
    ],
    deepDives: [
      {
        question: 'Tại sao cân bằng tải L4 ngây thơ lại phá hỏng khả năng mở rộng của gRPC?',
        answer:
          'gRPC dồn hàng nghìn RPC lên một kết nối TCP HTTP/2 duy nhất. L4 LB chỉ nhìn thấy 1 kết nối TCP nên ghim TẤT CẢ RPC vào đúng 1 pod backend đầu tiên dù bạn đã autoscale từ 2 lên 20 pod! Cách sửa: dùng L7 gRPC-aware LB (Envoy/ALB) để cân bằng theo từng RPC, hoặc client-side LB kèm xoay vòng kết nối định kỳ.',
      },
      {
        question: 'Các bẫy production lớn nhất khi triển khai GraphQL là gì?',
        answer:
          'Ba bẫy kinh điển: (1) truy vấn N+1 trong resolver đánh sập DB (xử lý bằng DataLoader batching), (2) độ sâu truy vấn không giới hạn tạo vector DoS (dùng persisted queries, depth limit và cost budget), và (3) mất cache HTTP GET/CDN mặc định vì đa số query gửi qua `POST /graphql`.',
      },
    ],
    hint: 'REST cho public & cache, GraphQL cho UI gom nhiều nguồn linh hoạt, gRPC cho RPC nội bộ tải cao và streaming hai chiều.',
    edgeCases: [
      'Gọi gRPC thuần trực tiếp từ trình duyệt mà không qua gRPC-Web proxy (trình duyệt không lộ raw HTTP/2 trailers)',
      'Bỏ mở GraphQL introspection và lồng vô hạn trên production (lỗ hổng DoS dễ khai thác)',
      'Đổi số tag trường Protobuf gây vỡ tương thích ngược thay vì thêm tag mới và đánh dấu `reserved`',
    ],
  },
  'sd-w2-realtime-transport': {
    prompt:
      'So sánh Short Polling, Long Polling, Server-Sent Events (SSE) và WebSockets theo chiều giao tiếp, giao thức, tương thích firewall, nối lại kết nối và chi phí RAM server. Chọn phương thức đúng cho: (a) trạng thái xuất file batch, (b) bảng giá chứng khoán / stream token LLM, (c) chat 1-1 có typing indicator.',
    functionalRequirements: [
      'Đối chiếu cả 4 kiểu real-time theo độ trễ, overhead, chiều giao tiếp và khả năng scale ngang.',
      'Chọn giao thức đơn giản nhất đáp ứng từng bài toán, tránh lạm dụng WebSockets stateful.',
      'Mô tả cơ chế nối lại (`Last-Event-ID` ở SSE, heartbeat/ping + exponential backoff ở WebSockets).',
    ],
    nonFunctionalRequirements: [
      'Tránh lưu lượng polling rỗng lãng phí tài nguyên đọc DB và pin điện thoại.',
      'Hỗ trợ proxy L7/CDN stateless sạch sẽ bất cứ khi nào luồng 1 chiều là đủ.',
      'Tính trước cách quản lý trạng thái kết nối (sticky session hoặc pub/sub routing) khi mở rộng WebSockets quá 1 server.',
    ],
    estimation:
      'Short polling (1M user hỏi mỗi 2 s): 500,000 req/s kể cả khi không có tin mới! Header ~1 KB → ~500 MB/s hoàn toàn lãng phí. SSE/WS giữ kết nối: 1M socket nhàn rỗi × ~4–10 KB RAM buffer ≈ 4–10 GB RAM chia đều cho ~20–50 server (20k–50k conns/node) với CPU nghỉ gần bằng 0.',
    highLevelDesign: [
      'Dùng Short Polling cho tác vụ thưa (>30 s) hoặc ngắn hạn (check tiến độ xuất file trong 2 phút).',
      'Dùng SSE khi dữ liệu chảy thuần 1 chiều Server → Client (bình luận live, thông báo, giá cổ phiếu, token LLM): HTTP chuẩn, tự reconnect, `Last-Event-ID`.',
      'Chỉ dùng WebSockets khi thật sự cần nhắn tin 2 chiều độ trễ thấp (chat, game, cộng tác) hoặc đóng gói nhị phân.',
      'Giữ Long Polling làm dự phòng cho proxy khắt khe chặn upgrade WebSocket hoặc buffer SSE.',
    ],
    deepDives: [
      {
        question: 'Tại sao SSE thường thắng WebSockets ở luồng live chỉ đọc như Facebook Live Comments hay LLM streaming?',
        answer:
          'SSE chạy trên HTTP/2 chuẩn (dồn kênh chung với API thường, không tốn thêm kết nối TCP mỗi tab), xuyên proxy/CDN mượt, tự động reconnect kèm `Last-Event-ID` và dùng nguyên header auth HTTP. WebSockets đòi hỏi upgrade riêng, ping/pong, tự viết reconnect và flow auth tùy chỉnh. Chỉ đáng trả chi phí WebSocket khi client đẩy dữ liệu lên liên tục.',
      },
      {
        question: 'Xử lý "bão mất kết nối" (disconnect storm) khi restart server WebSocket/SSE như thế nào?',
        answer:
          'Nếu 50,000 client cùng rớt mạng và nối lại ngay lập tức, sóng retry sẽ đè sập các node khỏe còn lại (thundering herd). Bắt buộc client dùng exponential backoff kèm jitter ngẫu nhiên (vd `1s + rand(0..5s)`), và server ngắt kết nối dần theo từng đợt nhỏ khi deploy.',
      },
    ],
    hint: 'Luôn leo thang từ đơn giản lên phức tạp: Short Polling → SSE → WebSockets. Đừng dùng WebSockets cho feed 1 chiều trừ khi cần binary hoặc tần suất 2 chiều rất cao.',
    edgeCases: [
      'Reverse proxy (Nginx/ALB) giữ đệm chunk SSE khiến tin đến theo cụm 30s nếu quên cấu hình `X-Accel-Buffering: no`',
      'Rơi tin nhắn khi rớt mạng ngắn vì quên gắn `id:` / bộ đệm `Last-Event-ID` trong SSE',
      'Chạm trần file descriptor (`ulimit -n`) hoặc ephemeral port trước khi CPU đầy trên gateway stateful',
    ],
  },
  'sd-w2-pastebin-api-ratelimit': {
    prompt:
      'Nâng cấp API Pastebin ở Tuần 1 lên chuẩn production: đầy đủ endpoint (tạo, đọc, raw, xóa, sửa TTL), phân trang cho "my pastes", idempotency khi ghi, cursor token, cấu trúc lỗi chuẩn hóa và header rate-limit (`429 Too Many Requests`).',
    functionalRequirements: [
      'Các endpoint CRUD cho Paste cộng `GET /v1/users/me/pastes` phân trang bằng cursor.',
      'Áp hạn mức theo gói (ẩn danh: 10 writes/phút, free: 60, pro: 600) và giới hạn payload 10 MB.',
      'Trả rõ header `RateLimit-*` / `Retry-After` trên cả response hợp lệ lẫn bị chặn (`429`).',
      'Hỗ trợ retry an toàn khi tạo paste qua `Idempotency-Key`.',
    ],
    nonFunctionalRequirements: [
      'Quyết định rate-limit thực thi < 2 ms tại API Gateway bằng Lua script Redis nguyên tử hoặc counter nội bộ.',
      'Định nghĩa rõ chính sách fail-open vs fail-closed (vd đọc fail-open nếu Redis chập chờn; ghi rơi về limiter cục bộ mỗi node).',
      'Bảo vệ endpoint raw paste khỏi XSS và MIME-sniffing.',
    ],
    estimation:
      'Lưu lượng ẩn danh: 10k IP hoạt động/phút × 100 B key Redis = ~1 MB RAM. Gateway kiểm tra 500 peak RPS → rất nhẹ (<1% 1 node Redis). Trần 10 MB chặn ngay tại L7 proxy (`client_max_body_size`) trước khi nạp vào RAM app.',
    highLevelDesign: [
      'Chấm dứt TLS và từ chối body quá 10 MB hoặc header lỗi ngay ở API Gateway trước khi tới app server.',
      'Áp hạn mức theo tầng định danh `userId` (đã login) hoặc IP/subnet (ẩn danh), tách riêng hạn mức đọc và ghi.',
      'Trả chuẩn header (`X-RateLimit-Limit`, `Remaining`, `Reset`, `Retry-After`) để SDK client tự biết lùi nhịp mượt mà.',
      'Gắn `ETag` + `If-None-Match` cho paste bất biến để lần tải lặp trả `304 Not Modified` 0 byte body.',
    ],
    deepDives: [
      {
        question: 'Tại sao đặt khóa rate-limit cho user ẩn danh cần cẩn trọng với NAT doanh nghiệp và IPv6?',
        answer:
          'Chỉ chặn theo IPv4 sẽ phạt oan cả văn phòng/trường đại học dùng chung 1 địa chỉ NAT. Còn chặn theo cả 128-bit IPv6 thì kẻ xấu xoay hàng nghìn tỷ IP trong đúng 1 khối `/64`. Cách tốt: xác thực dùng `userId`/API key; ẩn danh IPv4 giới hạn thoáng burst theo IP; IPv6 gom theo tiền tố `/64` (kèm challenge bot khi spike).',
      },
      {
        question: 'Gateway nên fail-open hay fail-closed khi cụm Redis rate-limiter bị sập?',
        answer:
          'Fail-open cho luồng đọc nhẹ (ưu tiên giữ dịch vụ sống thay vì sập 100% chỉ vì bộ đếm phụ). Với luồng ghi tốn kém (tạo paste / S3 upload), dùng token bucket cục bộ trong RAM từng node gateway làm fallback để Redis lỗi không giết sạch lượt ghi hợp lệ mà cũng không thả rông S3.',
      },
    ],
    hint: 'Tách riêng hạn mức đọc và ghi, trả `Retry-After` ở mã 429, và chặn kích thước body cùng header `nosniff` ngay tại edge.',
    edgeCases: [
      'Tin thẳng header `X-Forwarded-For` client gửi lên mà không lọc giá trị giả mạo ở edge LB',
      'Tính lượt đọc trúng cache `GET /raw` vào chung rổ quota gắt của `POST /v1/pastes`',
      'Quên gắn `ownerId` vào scope của `Idempotency-Key` gây va chạm ngoài ý muốn giữa hai người dùng',
    ],
  },
  'sd-w2-fb-live-comments': {
    prompt:
      'Thiết kế hệ thống bình luận trực tiếp (live comments) cho video livestream kiểu Facebook Live / YouTube Live. Hàng triệu người xem đồng thời một buổi phát sóng và thấy bình luận mới trong ~2 giây kèm khả năng cuộn ngược xem lịch sử.',
    functionalRequirements: [
      'Người xem gửi được bình luận văn bản lên video đang livestream.',
      'Mọi người xem buổi live đó nhận bình luận mới gần thời gian thực (1–2 s).',
      'Người vào sau hoặc cuộn lên có thể phân trang xem lại bình luận cũ (dùng cursor).',
      'Hỗ trợ hàng nghìn buổi live đồng thời, gồm cả mega-stream có 1M+ người xem.',
    ],
    nonFunctionalRequirements: [
      'Độ trễ giao bình luận đầu-cuối < 2 s (không cần <50 ms như game).',
      'Bất đối xứng fan-out khổng lồ: 1 bình luận gửi lên → phát tới tối đa 1M+ người cùng xem.',
      'Độ sẵn sàng cao (99.9%+): rơi vài bình luận lúc bão spike vẫn chấp nhận được; KHÔNG được làm sập video stream.',
      'Thứ tự thời gian theo từng video (tương đối chấp nhận được khi quá tải cực đoan).',
    ],
    estimation:
      'Mega-stream đỉnh: 1M người xem đồng thời 1 video. Giả sử 0.1% comment/giây = 1,000 comments/s ghi vào 1 video đó! Nếu đẩy lẻ: 1,000 × 1M = 1 TỶ gói gửi/giây! Gom lô (batching) thành 1 frame SSE/giây (10–50 comment) kéo số frame xuống 1M/s trên các gateway (1M conns ÷ 25k conns/node ≈ 40–50 node edge gateway).',
    highLevelDesign: [
      'Tách đường ghi (`POST` REST), đường đẩy trực tiếp (SSE stream) và đường lịch sử (`GET` phân trang). Không cần WebSocket vì bình luận gửi thưa so với luồng đọc liên tục.',
      'Luồng ghi: Comment Service kiểm tra, rate-limit theo user/video, ghi vào DB phân mảnh theo `videoId` (sắp theo `commentId`/`createdAt`), và phát sự kiện vào Pub/Sub / Event Stream theo khóa `videoId`.',
      'Cụm Realtime Gateway: hàng triệu kết nối SSE bền vững trên edge gateways (20k–50k conns/node). Mỗi gateway giữ map RAM `videoId -> Set<ClientStream>`.',
      'Tối ưu fan-out: thay vì để mọi gateway nối thẳng vào 1 node Redis pub/sub nóng, dựng tầng Regional Dispatcher / Aggregator (fan-out hình cây) VÀ gộp comment mỗi 500–1,000 ms theo từng `videoId`.',
      'Hạ cấp mượt trên mega-stream: lấy mẫu / tiết lưu tốc độ hiển thị (vd tối đa 10–20 comment/s mỗi client) để UI đọc được và băng thông có trần.',
    ],
    deepDives: [
      {
        question: 'Tại sao chọn SSE thay vì WebSockets và Short Polling cho Live Comments?',
        answer:
          'Short polling ở 1M người × 0.5 req/s = 500k req/s kể cả lúc vắng, tốn overhead header khổng lồ. WebSockets chạy được nhưng thêm độ phức tạp upgrade, ping/pong, auth tùy chỉnh khi client chủ yếu chỉ ĐỌC. Kết hợp REST `POST` với `SSE` một chiều tận dụng trọn HTTP/2 multiplexing, xuyên proxy sạch và tự reconnect bằng `Last-Event-ID`.',
      },
      {
        question: 'Một mega-stream có 1M người xem và 1,000 comment/s — làm sao ngăn 1 `videoId` nóng đốt cháy Redis Pub/Sub hay DB?',
        answer:
          'Ở phía ghi: gộp lô insert DB hoặc thêm hậu tố shard `(videoId, shardBucket)` (0..9 ngẫu nhiên cho stream nóng rồi gộp khi đọc). Ở phía đẩy: TUYỆT ĐỐI không đẩy 1,000 gói lẻ/s tới 1M socket — gom và lấy mẫu trong Dispatcher thành batch 1 giây (`tối đa 20 comment/lô`). Đồng thời dùng cây fan-out 2 tầng (Kafka partition → ~10 Regional Dispatchers → ~50 Edge SSE Gateways) để nguồn phát chỉ gửi 10 bản sao thay vì 1M.',
      },
      {
        question: 'Người vào trễ hoặc mất mạng ngắn giữ đồng bộ mà không mất comment bằng cách nào?',
        answer:
          'Mỗi frame SSE đính cursor/timestamp đơn điệu `id:`. Khi reconnect, trình duyệt tự gửi `Last-Event-ID`; gateway tra ring buffer nhỏ trên RAM (giữ ~60 s gần nhất cho mỗi video đang live) để phát bù tức thì, và chỉ gọi DB lịch sử nếu khoảng trống lớn hơn 60 s.',
      },
    ],
    hint: 'Chọn REST POST + SSE cho bài live comment bất đối xứng một chiều, rồi giải nút thắt mega-stream bằng micro-batching và cây Regional Dispatcher.',
    edgeCases: [
      'Render thẳng 1,000 DOM node/giây không tiết lưu làm đơ trình duyệt di động lúc stream bùng nổ',
      'Một `videoId` quá nóng bão hòa đúng 1 partition DB (giảm tải bằng write bucketing + batching bất đồng bộ)',
      'Reverse proxy giữ đệm SSE khiến comment đổ dồn từng cục sau 30 giây thay vì mượt mỗi 1 giây',
    ],
  },

  // =========================================================================
  // WEEK 3 (D14..D20)
  // =========================================================================
  'sd-w3-sql-vs-nosql': {
    prompt:
      'Chọn họ cơ sở dữ liệu chính phù hợp nhất (SQL quan hệ, Document, Key-Value, Wide-Column, Graph, hoặc Search Index) cho 6 bài toán: (1) sổ cái chuyển tiền ngân hàng, (2) giỏ hàng phiên làm việc, (3) ghi cảm biến IoT theo thời gian, (4) danh mục sản phẩm thuộc tính thay đổi, (5) tìm kiếm sản phẩm toàn văn, và (6) gợi ý bạn của bạn mạng xã hội.',
    functionalRequirements: [
      'Ghép đúng từng tải công việc với họ lưu trữ khớp mẫu truy vấn chủ đạo, yêu cầu nhất quán và quy mô.',
      'Mặc định chọn SQL quan hệ (Postgres/MySQL) trừ khi có yêu cầu cụ thể buộc dùng kho chuyên biệt.',
      'Giải thích vì sao polyglot persistence kết hợp nhiều kho thay vì ép 1 DB gánh mọi thứ.',
    ],
    nonFunctionalRequirements: [
      'Bắt buộc giao dịch ACID mạnh cho sổ cái tài chính và cập nhật tồn kho.',
      'Thông lượng ghi lớn & đọc theo khóa phân vùng ổn định ưu tiên Wide-Column / LSM.',
      'Tránh vội vàng chọn NoSQL vì "quy mô" khi 1 máy SQL đánh index tốt đã gánh được 5k+ QPS.',
    ],
    estimation:
      'Mốc tham khảo: Postgres 1 node ≈ <5 TB & <10k OLTP QPS (cao hơn khi thêm read replica). Wide-column (Cassandra/ScyllaDB) ≈ hàng chục nghìn tới hàng triệu writes/s theo chiều ngang. Redis KV ≈ 100k+ ops/s dưới ms. Elasticsearch ≈ inverted index toàn văn qua hàng tỷ tài liệu.',
    highLevelDesign: [
      'Bắt đầu từ mẫu truy cập và đảm bảo nhất quán — KHÔNG chọn theo trào lưu công nghệ.',
      'Tự hỏi: có cần ACID đa dòng hoặc join linh hoạt không? → Bắt đầu với SQL.',
      'Tự hỏi: ghi cực lớn (>50k/s) hay tra khóa đơn giản hàng trăm TB có mẫu truy vấn cố định? → Cân nhắc KV / Wide-Column.',
      'Giữ 1 kho làm "nguồn sự thật duy nhất" (system of record) và đồng bộ các kho phụ (Search, Analytics, Cache) bất đồng bộ qua CDC/queue.',
    ],
    deepDives: [
      {
        question: 'Khi nào PostgreSQL kèm `JSONB` tốt hơn hẳn MongoDB?',
        answer:
          'Khi 80% dữ liệu mang tính quan hệ (users, orders, payments cần khóa ngoại và ACID) và chỉ 20% có thuộc tính biến thiên (như thông số sản phẩm hoặc metadata webhook). `JSONB` kèm GIN index của Postgres cho truy vấn nhanh mà không phát sinh thêm 1 hệ DB phải vận hành, sao lưu và đồng bộ. Chọn MongoDB/DynamoDB khi sharding ngang hàng trăm TB hoặc mở rộng độc lập từng document là động lực chính.',
      },
      {
        question: 'Tại sao không nên dùng Elasticsearch/OpenSearch làm cơ sở dữ liệu nguồn sự thật chính?',
        answer:
          'Search engine ưu tiên inverted index đọc nhanh và làm mới gần thời gian thực (trễ ~1 s) hơn là tính bền vững ACID nghiêm ngặt và cô lập cập nhật. Hãy coi Elasticsearch là chỉ mục phụ có thể xây dựng lại từ Postgres/Kafka — nếu hỏng index hoặc đổi mapping, chỉ cần phát lại dữ liệu từ nguồn chính.',
      },
    ],
    hint: 'Mặc định dùng SQL trước. Chỉ chạm tới KV, Wide-Column hay Search khi tải ghi lớn, tài liệu biến thiên hoặc truy vấn toàn văn đòi hỏi rõ ràng.',
    edgeCases: [
      'Chọn NoSQL cho ứng dụng tài chính/booking rồi vô tình tự viết lại khóa phân tán và join mong manh ở app',
      'Dùng `LIKE "%keyword%"` quét toàn bảng trên SQL thay vì bổ sung Search Index',
      'Ghi kép trực tiếp vào Postgres + Elasticsearch trong code app thiếu CDC/outbox gây lệch dữ liệu vĩnh viễn',
    ],
  },
  'sd-w3-instagram-schema': {
    prompt:
      'Thiết kế schema quan hệ chuẩn hóa (bảng, PK, FK, composite index) cho lõi Instagram: người dùng, bài đăng ảnh (carousel nhiều ảnh), quan hệ theo dõi, lượt thích và bình luận. Chỉ ra chỗ nên phi chuẩn hóa có kiểm soát (`like_count`, `follower_count`).',
    functionalRequirements: [
      'Hỗ trợ trang cá nhân tra cứu nhanh theo cả `username` và `user_id`.',
      'Hỗ trợ bài đăng nhiều ảnh theo thứ tự carousel, lấy ngược thời gian theo từng user.',
      'Hỗ trợ truy vấn đồ thị theo dõi cả hai chiều: "tôi đang theo dõi ai?" VÀ "ai đang theo dõi tôi?".',
      'Hỗ trợ thích bài (tối đa 1 like mỗi user/bài) và bình luận phân trang theo bài.',
    ],
    nonFunctionalRequirements: [
      'Không trùng lượt thích hoặc cạnh theo dõi nhờ ràng buộc primary/unique tại DB.',
      'Độ trễ mở profile < 20 ms mà không phải chạy `COUNT(*)` qua hàng triệu dòng follower.',
      'Dùng Snowflake/BIGINT ID 64-bit (có thứ tự thời gian) thay UUIDv4 ngẫu nhiên để giữ cục bộ chèn B-tree.',
    ],
    estimation:
      '500M users, 50B posts, ~200B cạnh follow (~24 B/dòng có index ≈ 4.8 TB + index). Một người nổi tiếng có 100M followers sẽ làm `SELECT COUNT(*) FROM follows WHERE followee_id = ?` mất nhiều giây nếu không có cột đếm phi chuẩn hóa!',
    highLevelDesign: [
      'Chuẩn hóa sạch các thực thể trước để thao tác sửa (vd đổi username hay avatar) chỉ chạm đúng 1 dòng.',
      'Dùng khóa chính tổng hợp `(follower_id, followee_id)` và `(post_id, user_id)` vừa đảm bảo duy nhất vừa đánh index chiều thuận.',
      'Thêm secondary index đảo chiều `(followee_id, follower_id)` để tra cứu đồ thị hai chiều tốc độ cao.',
      'Phi chuẩn hóa các bộ đếm nóng (`like_count`, `follower_count`) lên bảng cha và cập nhật theo lô bất đồng bộ cho bài viral/người nổi tiếng.',
    ],
    deepDives: [
      {
        question: 'Tại sao tránh UUIDv4 ngẫu nhiên làm clustered PK trên bảng ghi lớn của PostgreSQL/MySQL?',
        answer:
          'UUIDv4 ngẫu nhiên chèn rải rác vào mọi leaf page của B-tree gây vỡ trang (page split), thrashing cache và khuếch đại ghi (MySQL InnoDB chịu nặng hơn vì mọi secondary index đều nhúng PK). Snowflake ID 64-bit có thứ tự thời gian (hoặc UUIDv7) hầu như chỉ nối vào trang lá bên phải cùng, giữ trang nóng trong RAM mà vẫn duy nhất toàn cục.',
      },
      {
        question: 'Xử lý cập nhật `like_count` ra sao khi 1 bài của người nổi tiếng nhận 10,000 like/giây?',
        answer:
          'Một câu `UPDATE posts SET like_count = like_count + 1 WHERE id = ?` khóa nối tiếp mọi transaction trên đúng 1 dòng — thông lượng tụt còn vài trăm/s. Cách sửa: ghi like thô `(post_id, user_id)` vào shard/queue, cộng dồn delta trong Redis hoặc stream processor, rồi xả `like_count = like_count + delta` về bảng `posts` mỗi 1–5 giây.',
      },
    ],
    hint: 'Luôn tạo composite index khớp CẢ HAI chiều truy vấn (vd bảng `follows` cần cả `(follower_id, followee_id)` lẫn `(followee_id, follower_id)`).',
    edgeCases: [
      'Lưu nhị phân ảnh thô trực tiếp trong bảng `posts` thay vì lưu URL trỏ sang Object Storage',
      'Quên index đảo chiều trên `follows` gây quét toàn bảng khi mở danh sách người theo dõi',
      'Chạy `COUNT(*)` trực tiếp trên hồ sơ người nổi tiếng thay vì đọc cột đếm phi chuẩn hóa',
    ],
  },
  'sd-w3-indexes-btree-lsm': {
    prompt:
      'So sánh cách B-Tree (Postgres/MySQL InnoDB) và LSM-Tree (RocksDB/Cassandra/ScyllaDB) xử lý ghi, đọc, quét khoảng và khuếch đại dung lượng. Sau đó thiết kế thứ tự cột composite index tối ưu cho truy vấn: `SELECT id, status FROM orders WHERE user_id = ? AND status = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 20`.',
    functionalRequirements: [
      'Lần đường ghi và đường đọc điểm trong cả B-Tree (cập nhật page tại chỗ) và LSM-Tree (MemTable + WAL + SSTable compaction).',
      'Áp dụng quy tắc Equality-Sort-Range (ESR) / Leftmost Prefix để xếp cột trong composite index.',
      'Giải thích covering index (index-only scan) và thời điểm dư thừa index làm hại tốc độ ghi.',
    ],
    nonFunctionalRequirements: [
      'Giảm tối đa disk seek và đọc page cho tải OLTP thiên đọc so với tải ghi nối đuôi.',
      'Tính tới gai I/O compaction của LSM và RAM cho Bloom filter khi định cỡ wide-column DB.',
      'Cân bằng tăng tốc đọc với khuếch đại ghi (mỗi index phụ đều phải cập nhật ở mọi lệnh insert/update).',
    ],
    estimation:
      'Chiều cao B-Tree cho 100M dòng (fanout ~500 khóa/page): log_500(100M) ≈ 3–4 bước nhảy page (root/branch nằm trong RAM → ~1 lần đọc SSD). Ghi LSM-Tree: nối tuần tự vào WAL + RAM MemTable ≈ nhanh hơn ghi ngẫu nhiên B-Tree 10×–100×, nhưng đọc điểm miss phải kiểm tra nhiều tầng SSTable (Bloom filter bỏ qua ~99% miss).',
    highLevelDesign: [
      'Chọn B-Tree cho OLTP thiên đọc, độ trễ đuôi dễ đoán và cập nhật tại chỗ thường xuyên (Postgres, MySQL).',
      'Chọn LSM-Tree cho nạp dữ liệu ghi tuần tự khổng lồ (log, lịch sử chat, metrics, IoT).',
      'Xếp cột composite index với cột so sánh bằng (`user_id, status`) trước, rồi mới tới khoảng/sắp xếp (`created_at DESC`).',
      'Dùng `INCLUDE` (covering index) trên truy vấn nóng nhất để DB trả thẳng từ nút lá mà không phải nhảy vào heap ngẫu nhiên.',
    ],
    deepDives: [
      {
        question: 'Tại sao đặt cột khoảng (range) ĐỨNG TRƯỚC cột so sánh bằng (equality) lại phá hỏng hiệu quả composite index?',
        answer:
          'Nút lá B-Tree sắp xếp theo từ điển `(user_id, created_at, status)`. Một khi `created_at >= $3` khớp dải thời gian rộng, các dòng `status = PAID` bị rải rác khắp mọi mốc thời gian — engine không còn nhảy liên tiếp được mà phải quét lọc toàn bộ dải. Xếp cột bằng (`user_id, status`) trước thu hẹp đúng 1 lát lá liên tiếp đã xếp sẵn theo `created_at DESC`.',
      },
      {
        question: 'Các chi phí ẩn của LSM-Tree trong vận hành production là gì?',
        answer:
          'Ba chi phí điển hình: (1) CPU/disk spike do compaction nền có thể làm nghẽn đọc/ghi tiền cảnh (gai tail latency), (2) khuếch đại đọc khi miss phải duyệt nhiều tầng SSTable (giảm nhờ Bloom filter mỗi SSTable), và (3) tombstone khi xóa dữ liệu — dòng đã xóa vẫn nằm lại làm mốc cho tới lúc compaction chạy, làm chậm quét khoảng.',
      },
    ],
    hint: 'Ghi nhớ: Equality → Sort → Range (leftmost prefix). B-Tree mạnh đọc ổn định; LSM-Tree mạnh ghi tuần tự khổng lồ.',
    edgeCases: [
      'Bọc cột có index trong hàm (`WHERE LOWER(email) = ...`) làm mất khả năng seek B-Tree nếu thiếu functional index',
      'Thêm 15 secondary index vào bảng ghi dày khiến độ trễ insert tăng vọt do khuếch đại ghi',
      'Xóa ồ ạt dòng trong Cassandra/ScyllaDB gây timeout vì quét quá nhiều tombstone',
    ],
  },
  'sd-w3-transactions-isolation': {
    prompt:
      'Giải thích 4 bất thường đồng thời — Dirty Read, Non-Repeatable Read, Phantom Read và Write Skew — và ánh xạ với Read Committed (mặc định Postgres), Repeatable Read (mặc định MySQL InnoDB) và Serializable. Cho ví dụ lỗi Write Skew trong app xếp lịch bác sĩ trực và 2 cách khắc phục.',
    functionalRequirements: [
      'Xác định mức cô lập nào chặn được từng loại bất thường trong PostgreSQL/MySQL.',
      'Vẽ chuỗi xen kẽ thời gian cụ thể thể hiện Write Skew dưới Snapshot Isolation / Repeatable Read.',
      'Khắc phục Write Skew bằng cả `SELECT ... FOR UPDATE` (khóa bi quan) và `SERIALIZABLE` (kèm vòng retry).',
    ],
    nonFunctionalRequirements: [
      'Tránh bật `SERIALIZABLE` mù quáng mọi endpoint — cân bằng đúng đắn với tranh chấp khóa và tỷ lệ abort retry.',
      'Luôn bọc transaction optimistic/serializable trong vòng lặp retry cho lỗi `SQLSTATE 40001`.',
      'Nhớ MVCC giúp đọc không chặn ghi, nhưng hai người ghi đồng thời vẫn đụng độ cùng dòng.',
    ],
    estimation:
      'Transaction Read Committed điển hình giữ khóa ~1–3 ms. Tỷ lệ retry Serializable giữ thấp (<1%) khi ít tranh chấp, nhưng có thể vọt >20% trên dòng nóng dùng chung (vd 1 SKU flash sale), nơi câu SQL nguyên tử (`WHERE stock >= $qty`) thắng khóa Serializable rộng.',
    highLevelDesign: [
      'Thuộc lòng mặc định của DB mình dùng: PostgreSQL mặc định `READ COMMITTED`, MySQL InnoDB mặc định `REPEATABLE READ`.',
      'Dùng lệnh cập nhật điều kiện đơn nguyên tử (`UPDATE accounts SET bal = bal - 50 WHERE id = 1 AND bal >= 50`) cho bất biến số dư/tồn kho đơn giản.',
      'Dùng `SELECT ... FOR UPDATE` trên dòng cha/neo khi khóa nhiều dòng để bảo vệ bất biến liên dòng.',
      'Dùng `SERIALIZABLE` + vòng retry trên giao dịch tài chính/đặt lịch ít tranh chấp có điều kiện phức tạp.',
    ],
    deepDives: [
      {
        question: 'Tại sao `SELECT ... FOR UPDATE` không chặn được phantom INSERT khi khóa truy vấn `COUNT(*)` trả 0 dòng?',
        answer:
          'Bạn không thể khóa những dòng chưa hề tồn tại! Dưới Read Committed ở Postgres, hai transaction chạy `SELECT COUNT(*) FROM bookings WHERE room = 101 AND date = "2027-01-01" FOR UPDATE` đều thấy 0 dòng (chưa giữ khóa nào) rồi cùng INSERT đặt phòng trùng. Cách sửa: khóa dòng cha neo (`SELECT * FROM rooms WHERE id = 101 FOR UPDATE`), thêm ràng buộc `UNIQUE`/exclusion (`EXCLUDE USING gist`), hoặc dùng `SERIALIZABLE`.',
      },
      {
        question: 'Đánh đổi giữa Snapshot Isolation MVCC (Repeatable Read ở Postgres) và 2PL Serializable là gì?',
        answer:
          'MVCC Snapshot Isolation giúp đọc không bao giờ chặn ghi và ghi không chặn đọc — throughput cao — nhưng bỏ lọt Write Skew trừ khi nâng lên Serializable Snapshot Isolation (SSI, cơ chế của `SERIALIZABLE` trên Postgres). Còn khóa hai pha truyền thống (2PL) chặn triệt để Write Skew nhưng dễ kẹt lock và sinh deadlock.',
      },
    ],
    hint: 'Snapshot Isolation / Repeatable Read KHÔNG chặn được Write Skew. Hãy chặn bằng ràng buộc `UNIQUE`/exclusion, khóa dòng neo `FOR UPDATE`, hoặc `SERIALIZABLE`.',
    edgeCases: [
      'Tưởng `READ COMMITTED` chặn được mất cập nhật khi đọc → tính trên app → ghi lại (phải dùng `SET x = x + 1` nguyên tử hoặc version check)',
      'Bật `SERIALIZABLE` nhưng quên bọc vòng lặp retry cho lỗi `40001`',
      'Deadlock khi hai transaction khóa ngược thứ tự `(A -> B)` và `(B -> A)` (sửa bằng luôn khóa theo ID tăng dần)',
    ],
  },
  'sd-w3-dynamodb-key-design': {
    prompt:
      'Thiết kế schema khóa DynamoDB (`PK`, `SK` và `GSI`) cho cửa hàng thương mại điện tử phục vụ 4 mẫu truy cập: (1) lấy hồ sơ khách hàng, (2) liệt kê đơn của khách mới nhất trước, (3) lấy 1 đơn kèm mọi dòng sản phẩm trong đúng 1 query, và (4) liệt kê đơn theo trạng thái cho bộ phận giao hàng.',
    functionalRequirements: [
      'Mô hình hóa dữ liệu bám sát mẫu truy cập biết trước — không join khi chạy.',
      'Lấy tiêu đề đơn + toàn bộ dòng hàng trong 1 lệnh `Query` (item collection).',
      'Hỗ trợ phân trang mới nhất trước cho đơn hàng của khách bằng tiền tố `SK` có thể sắp xếp.',
      'Cung cấp đường truy cập phụ (`GSI`) cho nhân viên giao hàng lọc theo trạng thái đơn.',
    ],
    nonFunctionalRequirements: [
      'Partition Key `PK` có độ phân tán cao để dàn đều tải giữa các phân vùng (tránh nghẽn hot-key).',
      'Tuân thủ trần 400 KB/item và trần năng lực phân vùng (~3,000 RCU / 1,000 WCU mỗi phân vùng).',
      'Hiểu độ trễ eventual consistency trên GSI (đồng bộ bất đồng bộ từ bảng gốc).',
    ],
    estimation:
      'Giới hạn phân vùng: 1,000 WCU/s (ghi 1 KB) hoặc 3,000 RCU/s (đọc 4 KB eventual). 1M đơn/ngày ≈ 12 WCU/s trung bình, dàn đều rất tốt qua `PK = CUST#<id>`. Riêng khóa nóng `GSI_PK = STATUS#PENDING` có thể nghẽn khi >1k writes/s — giảm tải bằng write sharding (`STATUS#PENDING#<0..9>`).',
    highLevelDesign: [
      'Bước 1: Liệt kê HẾT mọi mẫu đọc/ghi ngay từ đầu — NoSQL không cho thêm join tùy ý về sau như SQL.',
      'Bước 2: Chọn Partition Key có cardinality cao (`CUST#<id>`, `ORDER#<id>`) để băm đều qua các shard.',
      'Bước 3: Quá tải tiền tố `SK` (`PROFILE`, `ORDER#<ts>`, `ITEM#<sku>`) để gom thực thể liên quan vào chung item collection.',
      'Bước 4: Chỉ thêm GSI thưa hoặc có write-shard cho truy vấn xuyên phân vùng (như hàng đợi vận hành) và chấp nhận eventual consistency.',
    ],
    deepDives: [
      {
        question: 'Tại sao dùng trực tiếp `status` (`PENDING`, `SHIPPED`, `DELIVERED`) làm Partition Key lại gây throttling?',
        answer:
          'Vì nó chỉ có ~3 giá trị khác nhau (low cardinality). Mọi đơn mới đều rơi vào `PENDING`, dồn 100% lưu lượng ghi lên ĐÚNG 1 phân vùng DynamoDB (trần ~1,000 WCU/s) trong khi các phân vùng khác nằm chơi. Cách sửa: gắn thêm hậu tố shard ngẫu nhiên `STATUS#PENDING#<0..N-1>` (write sharding) và fan-out truy vấn đọc trên N shard đó.',
      },
      {
        question: 'Thiết kế 1 bảng (single-table) vs nhiều bảng (multi-table) trong DynamoDB — đánh đổi thật là gì?',
        answer:
          'Single-table giúp kéo nhiều loại thực thể (đơn + items + vận đơn) trong đúng 1 vòng mạng và tiết kiệm chi phí GSI nhờ nạp chồng khóa. Đánh đổi: đường cong học tập dốc, khó debug trên console, khó xuất analytics ad-hoc và cứng nhắc khi yêu cầu đổi. Chỉ dùng single-table cho đường nóng ổn định cực nhạy độ trễ; dùng nhiều bảng hoặc Postgres khi cần linh hoạt.',
      },
    ],
    hint: 'Thiết kế bảng DynamoDB ngược từ đúng câu truy vấn: `PK` phân tán cao để chia tải; `SK` có cấu trúc tiền tố để quét khoảng/sắp xếp.',
    edgeCases: [
      'Dùng lệnh `Scan` trên endpoint production thay vì `Query` (quét toàn bảng làm bùng nổ chi phí & độ trễ)',
      'Item collection phình không giới hạn vượt trần 10 GB mỗi LSI partition',
      'Tưởng GSI luôn nhất quán mạnh trong khi đọc ngay sau khi ghi có thể bị trễ nhẹ',
    ],
  },
  'sd-w3-geospatial-indexing': {
    prompt:
      'Giải thích vì sao truy vấn SQL ngây thơ `WHERE lat BETWEEN ... AND lng BETWEEN ...` sụp đổ ở quy mô lớn với bài "tìm quán trong 5 km". So sánh Geohash, Quadtree, PostGIS R-Tree và Redis GEO / H3 về độ lệch mật độ, lỗi vạch biên và chi phí cập nhật (POI tĩnh vs tài xế Uber đang di chuyển).',
    functionalRequirements: [
      'Tìm mọi điểm trong bán kính `R` (500 m, 2 km, 5 km, 20 km) quanh `(lat, lng)`.',
      'Xử lý chuẩn lỗi biên khi điểm gần nhất nằm ngay bên kia đường vạch chia ô lưới.',
      'Chịu được mật độ lệch cực đoan (khu trung tâm dày đặc so với đường cao tốc thưa thớt).',
    ],
    nonFunctionalRequirements: [
      'Độ trễ truy vấn < 50 ms trên 200M địa điểm toàn cầu (tĩnh) hoặc 1M tài xế cập nhật mỗi 4 giây.',
      'Tránh chi phí tái cân bằng index đắt đỏ khi tọa độ cập nhật liên tục (xe di chuyển).',
      'Chỉ tính khoảng cách chính xác Haversine trên tập ứng viên nhỏ mà spatial index trả về.',
    ],
    estimation:
      '200M địa điểm × ~64 B (id, lat, lng, geohash) ≈ 12.8 GB — cả chỉ mục nằm gọn trên RAM của 1–2 máy! Tài xế di chuyển: 1M tài xế cập nhật mỗi 4 s = 250,000 lệnh ghi tọa độ/s! Độ dài Geohash: len 6 ≈ ô 1.2×0.6 km; len 5 ≈ ô 4.9×4.9 km; len 4 ≈ ô 39×20 km.',
    highLevelDesign: [
      'Chuyển tọa độ 2D `(lat, lng)` sang khóa 1D có thể đánh index (Geohash/S2/H3) để B-Tree/KV/Redis tìm kiếm không gian được.',
      'Luôn lấy ô trung tâm CỘNG các ô lân cận (8 ô quanh với Geohash vuông, 6 ô với lục giác H3) để triệt tiêu điểm mù ở vạch biên.',
      'Tính khoảng cách Haversine chính xác trong RAM trên tập ứng viên nhỏ trả về để lọc và sắp xếp.',
      'Chọn cấu trúc khớp tần suất cập nhật: Quadtree tốt cho POI tĩnh thiên đọc (Yelp); Geohash/H3/Redis GEO tốt cho vật thể di chuyển ghi dày (Uber).',
    ],
    deepDives: [
      {
        question: 'Tại sao tra cứu Geohash ngây thơ lại bỏ sót quán ăn nằm cách chỉ 20 mét bên kia vạch biên ô?',
        answer:
          'Geohash ánh xạ không gian 2D lên đường cong Z-order. Hai điểm cách nhau 20 mét nằm hai bên đường kinh/vĩ tuyến chính có thể có tiền tố chuỗi khác hẳn nhau (vd `7zzzzz` vs `u00000`). Chỉ hỏi `LIKE "7zzzzz%"` sẽ đánh rơi quán gần nhất! Luôn tính 8 ô kề và truy vấn song song cả 9 ô.',
      },
      {
        question: 'Quadtree vs Geohash: cấu trúc nào giỏi mật độ lệch (Manhattan + sa mạc), cái nào giỏi ghi liên tục?',
        answer:
          'Quadtree tự thích nghi mật độ: khu đông như Manhattan tự chia nhỏ tới cấp dãy phố (tối đa ~500 điểm/nút) còn sa mạc giữ nguyên 1 lá lớn — khống chế tập ứng viên rất chặt. Đánh đổi: sống trong cấu trúc RAM tùy chỉnh nên tái cân bằng dưới 250k writes/s của tài xế rất tốn khóa/phức tạp. Geohash/H3 dùng toán ô cố định không trạng thái nên sharding và ghi tốc độ cao cực dễ trên Redis/SQL/Cassandra.',
      },
    ],
    hint: 'Luôn truy vấn ô trung tâm + các ô lân cận (9 cho Geohash, 6 cho H3) rồi lọc bán kính chính xác bằng Haversine trên RAM.',
    edgeCases: [
      'Chỉ hỏi đúng 1 ô Geohash khiến mất các quán ngay bên kia đường',
      'Tìm gần kinh tuyến đổi ngày ±180° hoặc vùng cực nơi ô Geohash chữ nhật bị biến dạng mạnh (H3/S2 giải quyết tốt)',
      'Đánh 2 index đơn lẻ riêng biệt (`lat` và `lng`) khiến SQL vẫn quét giao rất lớn và chậm',
    ],
  },
  'sd-w3-yelp-proximity': {
    prompt:
      'Thiết kế dịch vụ tìm kiếm địa điểm lân cận (Proximity Service kiểu Yelp / Google Maps Nearby) cho 100M DAU tìm quán ăn trong bán kính tùy chọn (0.5–20 km), xem chi tiết/ảnh và cho chủ quán tạo/sửa/xóa địa điểm.',
    functionalRequirements: [
      'Tìm địa điểm gần `(lat, lng)` trong bán kính `r` (mặc định 5 km), lọc thêm theo danh mục/đánh giá.',
      'Lấy chi tiết địa điểm (địa chỉ, giờ mở cửa, điểm đánh giá, ảnh) theo `businessId`.',
      'Chủ quán có thể thêm, sửa hoặc xóa địa điểm (cập nhật hiển thị trong vòng vài phút đến 1 ngày).',
    ],
    nonFunctionalRequirements: [
      'Bất đối xứng đọc/ghi cực lớn: ~5,000 QPS tìm kiếm trung bình (~25,000 đỉnh) so với <100 QPS ghi.',
      'Độ trễ tìm kiếm thấp: p99 < 150 ms đầu-cuối.',
      'Độ sẵn sàng cao (99.95%+); eventual consistency (vài giây–phút) chấp nhận tốt cho địa điểm mới/sửa.',
      'Hỗ trợ 200M địa điểm toàn cầu với chi phí RAM tối thiểu.',
    ],
    estimation:
      'QPS tìm kiếm: 100M DAU × 5 lượt/ngày ÷ 10^5 ≈ 5,000 QPS avg (đỉnh ≈ 15k–25k QPS). Business DB: 200M × 1 KB = 200 GB thô — nằm gọn trên 1 máy Postgres primary kèm read replicas! Bảng index Geohash `(geohash, business_id)` (200M × ~16 B ≈ 3.2 GB) nằm trọn trong RAM/Redis trên mọi replica!',
    highLevelDesign: [
      'Tách làm 2 microservice stateless sau Load Balancer: **Location-Based Service (LBS)** (chỉ đọc tìm kiếm lân cận) và **Business Service** (CRUD QPS thấp + chi tiết).',
      'Database: Postgres Primary (200 GB) nhận lệnh ghi; nhiều Read Replicas phục vụ cả truy vấn không gian LBS lẫn đọc chi tiết.',
      'Spatial Index: bảng Geohash (`(geohash_6, business_id)` kèm precision 4/5 hoặc Quadtree trên RAM) nhân bản trên tầng đọc. Bán kính nhỏ gọi 9 ô precision-6; bán kính rộng 20 km nâng lên ô precision-4.',
      'Cache Redis 2 tầng: (1) `geohash_cell -> list<businessId>` (nhỏ, hit rate cực cao giữa những user đứng gần nhau!), và (2) `businessId -> JSON details` (giảm tải DB sau khi có ID).',
      'Ảnh lưu thẳng Object Storage + CDN; DB chỉ giữ URL ảnh.',
    ],
    deepDives: [
      {
        question: 'So sánh bảng Geohash trên Postgres vs Quadtree RAM vs Redis GEO cho 200M địa điểm tĩnh của Yelp.',
        answer:
          'Với 200M địa điểm, cả index `(businessId, lat, lng)` chỉ nặng ~6–12 GB. **Quadtree** trên RAM (tái tạo định kỳ) cho truy vấn khoảng tự thích nghi rất nhanh ở khu trung tâm đông đúc nhưng tốn công vận hành cụm riêng và trễ cập nhật vài phút. Bảng **Geohash** trong Postgres (index `(geohash, business_id)`) hoặc **Redis GEO** tái sử dụng hạ tầng managed sẵn có, cập nhật tức thời, nằm gọn RAM với p99 ~15–20 ms. Đa số team ưu tiên Geohash/PostGIS/Redis GEO trừ khi lọc đa chiều buộc dùng Elasticsearch.',
      },
      {
        question: 'Tại sao cache tách `geohash -> [business_ids]` và `business_id -> detail` thay vì cache `(lat, lng, radius) -> results`?',
        answer:
          'Tọa độ GPS số thực có độ chính xác vô hạn (`10.776912, 106.700934` vs `10.776918, 106.700929`) — hai người đứng cách nhau 5 mét cho tỷ lệ hit 0%! Gom tọa độ về ô Geohash biến hàng triệu điểm thô thành ít key dùng chung đạt hit >90%. Tách chi tiết quán ra giúp sửa số điện thoại 1 quán không phải xóa cache hàng chục ô bản đồ.',
      },
      {
        question: 'Làm sao tránh quét 200,000 dòng khi người dùng chọn bán kính lớn 20 km giữa trung tâm thành phố?',
        answer:
          'Chọn độ dài Geohash động theo bán kính (500 m → len 6, 5 km → len 5, 20 km → len 4) VÀ giới hạn ứng viên hoặc xếp sẵn theo đánh giá/độ phổ biến (`(geohash, rating DESC)`) để ưu tiên lấy quán tốt trước. Khi cần lọc tự do (từ khóa + danh mục + mở cửa + geo), đồng bộ qua CDC sang Elasticsearch/OpenSearch.',
      },
    ],
    hint: 'Tách đường đọc tìm kiếm LBS khỏi CRUD thấp QPS, lượng tử hóa GPS về ô Geohash trước khi cache, và luôn truy vấn thêm các ô lân cận.',
    edgeCases: [
      'Cache trực tiếp theo số thực `(lat, lng)` khiến tỷ lệ cache hit gần bằng 0%',
      'Bỏ sót quán dọc biên ô Geohash vì chỉ truy vấn đúng 1 ô trung tâm',
      'Sửa địa chỉ quán mà quên xóa dòng Geohash cũ, để lại ghim ma trên bản đồ',
    ],
  },

  // =========================================================================
  // WEEK 4 (D21..D27)
  // =========================================================================
  'sd-w4-vertical-horizontal-sessions': {
    prompt:
      'Một ứng dụng SaaS đang chạy trên 1 server lưu session đăng nhập trong RAM và avatar tải lên ở ổ đĩa cục bộ. Hãy giải thích vì sao thêm server thứ 2 làm hỏng ngay đăng nhập và ảnh đại diện, so sánh scale dọc vs scale ngang, và tái cấu trúc tầng app thành hoàn toàn stateless.',
    functionalRequirements: [
      'So sánh scale dọc (scale-up) vs scale ngang (scale-out) theo giới hạn, chịu lỗi, chi phí và độ phức tạp.',
      'Đưa TOÀN BỘ trạng thái cục bộ ra ngoài app: session, file upload, khóa cron job và bộ đếm rate-limit.',
      'So sánh sticky sessions vs session store Redis dùng chung vs JWT ký số stateless.',
    ],
    nonFunctionalRequirements: [
      'Mọi instance app phải phục vụ được MỌI request giống hệt nhau (thay thế dễ dàng như gia súc, không chăm riêng như thú cưng).',
      'Không làm người dùng bị văng đăng nhập khi rolling deploy hoặc sập bất ngờ 1 máy.',
      'Độ trễ kiểm tra session < 2 ms mỗi request.',
    ],
    estimation:
      'Một máy dọc mạnh chạm trần ~128–192 vCPU / 1–4 TB RAM (và vẫn là điểm lỗi đơn!). Redis session store: 10M session hoạt động × 500 B = 5 GB RAM — dư sức phục vụ 100k lookups/s. JWT (HS256/RS256): ~0.05 ms xác minh CPU, 0 hop mạng, kích thước ~300–600 B.',
    highLevelDesign: [
      'Chuyển session khỏi RAM tiến trình sang cụm Redis dùng chung (hoặc dùng JWT ngắn hạn + refresh token có thể thu hồi).',
      'Chuyển file upload cục bộ, cache và file tạm sang Object Storage (S3) và Redis chung.',
      'Chuyển cron job nội bộ sang scheduler ngoài hoặc worker có bầu chọn leader để 10 pod web không gửi 10 email trùng.',
      'Sau khi stateless hoàn toàn, đặt Load Balancer trước mặt và tự tin mở rộng từ 2 lên 200 pods.',
    ],
    deepDives: [
      {
        question: 'Sticky sessions vs Redis session store chung vs JWT — nên chọn cách nào?',
        answer:
          'Sticky sessions (LB ghim user X vào Server A) gây lệch tải, làm mất session khi Server A sập và vướng rolling deploy — tránh dùng trừ ứng dụng cũ/WebSocket stateful. Redis session chung cho phép đăng xuất/thu hồi tức thì, cookie siêu nhẹ, đổi lại 1 hop mạng (~0.5 ms). JWT ngắn hạn (15p) + refresh token bỏ được hop Redis lúc đọc nhưng không thu hồi ngay được token bị lộ cho tới khi hết hạn (trừ khi thêm blacklist — quay lại Redis!).',
      },
      {
        question: 'Tại sao vẫn nên scale dọc một chút trước khi vội vàng chuyển sang microservices/horizontal phức tạp?',
        answer:
          'Nâng cấp DB hoặc monolith từ 2 vCPU lên 16 vCPU mất 5 phút không phát sinh bug hệ phân tán. Scale ngang bắt buộc cho tính sẵn sàng cao (tối thiểu 2+ node stateless xuyên AZ), deploy không gián đoạn và vượt trần 1 máy — không phải cái cớ để xé nhỏ sớm 1 app sạch thành 20 services.',
      },
    ],
    hint: 'Quy tắc vàng: tầng web stateless mở rộng ngang cực dễ; đẩy TOÀN BỘ trạng thái xuống Redis, DB và S3.',
    edgeCases: [
      'Chạy cron job trong từng pod web khiến thu tiền hoặc gửi email lặp N lần khi mở rộng N bản sao',
      'Nhét dữ liệu nhạy cảm PII vào payload JWT base64 không mã hóa (JWT chỉ được KÝ, KHÔNG được MÃ HÓA!)',
      'Dùng sticky sessions chữa cháy khiến toàn bộ user trên 1 pod bị crash mất giỏ hàng',
    ],
  },
  'sd-w4-load-balancers': {
    prompt:
      'So sánh cân bằng tải tầng 4 (Transport) và tầng 7 (Application), đánh giá 5 thuật toán phân phối (Round Robin, Weighted RR, Least Connections, IP Hash, Random/P2C), và thiết kế đúng `/healthz` (liveness) vs `/readyz` (readiness) để rolling deploy không rơi request nào.',
    functionalRequirements: [
      'Phân biệt L4 vs L7 kiểm tra, chấm dứt, định tuyến và cache được những gì.',
      'Chọn đúng thuật toán cho API đồng nhất, server khác cấu hình, WebSocket dài hạn và gRPC.',
      'Tách biệt kiểm tra sống (liveness — restart container?) với sẵn sàng (readiness — gửi tải?) và tắt mềm.',
    ],
    nonFunctionalRequirements: [
      'Bản thân Load Balancer KHÔNG được là điểm lỗi đơn (chạy active-passive / active-active đa AZ).',
      'Phát hiện và loại node lỗi trong vài giây mà không gây hiệu ứng restart dây chuyền.',
      'Xử lý tắt mềm (`SIGTERM`): rút hết request đang chạy dở trước khi dừng pod.',
    ],
    estimation:
      'L4 LB (vd AWS NLB / Maglev): hàng triệu gói/s mỗi node, overhead dưới ms, giữ nguyên IP client. L7 LB (ALB / Nginx / Envoy): chục đến hàng trăm nghìn HTTP RPS tùy chi phí TLS/đọc body. Health check điển hình: chu kỳ 5–10 s, ngưỡng lỗi 2–3 lần → cô lập node hỏng sau 15–30 s.',
    highLevelDesign: [
      'Đặt L4 LB trước L7 proxies (hoặc trực tiếp cho TCP/UDP, game, database) để hấp thụ tải gói tin khổng lồ.',
      'Dùng L7 LB chấm dứt TLS, route theo path/host (`/v1/upload` → cụm upload, `/ws` → cụm socket), gắn trace header và cân bằng từng RPC gRPC.',
      'Chọn `Least Connections` (hoặc Power-of-Two-Choices) thay Round Robin khi thời gian request chênh lệch lớn hoặc giữ kết nối lâu.',
      'Kết hợp probe `/readyz` với tắt mềm SIGTERM (đánh dấu unready, chờ 5 s cho LB cập nhật, xử lý nốt request dở rồi thoát).',
    ],
    deepDives: [
      {
        question: 'Tại sao kiểm tra database bên trong Liveness probe (`/healthz`) lại là nguyên nhân kinh điển gây outage diện rộng?',
        answer:
          'Nếu Postgres chập chờn 5 giây khiến `/healthz` lỗi trên mọi pod, orchestrator sẽ restart TẤT CẢ 50 pod đang khỏe mạnh cùng lúc! Khi Postgres hồi lại, 50 pod lạnh đổ ập vào bằng bão kết nối và cache miss, biến sự cố 5 giây thành outage 20 phút. Kiểm tra phụ thuộc DB ở `/readyz` (ngừng gửi tải) — giữ `/healthz` thuần nội bộ tiến trình.',
      },
      {
        question: 'Tại sao "Power of Two Choices" (P2C) vượt trội hơn Least Connections tuyệt đối trên cụm nhiều L7 proxy?',
        answer:
          'Khi nhiều LB chạy độc lập cùng lúc, biết chính xác Least Connections toàn cục cần đồng bộ trạng thái (hoặc mọi LB đều dồn cùng lúc vào đúng 1 pod rảnh nhất — herd effect). P2C chọn ngẫu nhiên 2 backend khỏe rồi đẩy tới node ít bận hơn, đạt cân bằng gần tối ưu mà không cần giao tiếp giữa các LB.',
      },
    ],
    hint: 'Không bao giờ kiểm tra DB chung trong Liveness probe, và nhớ đổi từ Round Robin sang Least Connections cho request dài/không đều.',
    edgeCases: [
      'Tắt pod ngay khi nhận `SIGTERM` trước khi LB kịp gỡ IP khỏi pool, sinh bão lỗi `502 Bad Gateway`',
      'Cấu hình `Round Robin` cho cụm máy cấu hình lệch nhau (máy nhỏ quá tải trong khi máy to rảnh)',
      'Mất IP nguồn của client sau L7 proxy (chỉ đọc `X-Forwarded-For` an toàn từ các hop proxy tin cậy)',
    ],
  },
  'sd-w4-cdn-http-caching': {
    prompt:
      'Thiết kế header HTTP cache và hành vi CDN cho 4 loại tài nguyên: (1) bundle JS/CSS có mã băm (`app.9f3a1c.js`), (2) ảnh đại diện thi thoảng đổi, (3) JSON danh mục sản phẩm công khai, và (4) số dư tài khoản ngân hàng cần xác thực. So sánh Push vs Pull CDN và cách vô hiệu hóa cache.',
    functionalRequirements: [
      'Chọn chính xác header `Cache-Control`, `ETag` và `Vary` cho tài nguyên tĩnh, bán tĩnh, public API và private.',
      'Giải thích đánh đổi giữa Pull CDN (kéo từ origin khi miss) và Push CDN (đẩy sẵn lên biên).',
      'Chống lỗi kẹt tài nguyên cũ sau deploy bằng tên file gắn content-hash và xóa cache có mục tiêu.',
    ],
    nonFunctionalRequirements: [
      'Giảm 90%+ băng thông tĩnh/media khỏi origin và kéo TTFB toàn cầu từ ~150 ms xuống < 30 ms.',
      'Tuyệt đối không để CDN dùng chung cache dữ liệu riêng tư/xác thực (rò rỉ dữ liệu nghiêm trọng).',
      'Tránh thundering herd về origin khi mục phổ biến trên CDN hết hạn (`stale-while-revalidate` / Origin Shield).',
    ],
    estimation:
      'Phục vụ 100 GB/giờ ảnh thẳng từ S3/origin 1 vùng: chi phí egress cao + TTFB toàn cầu ~150 ms. Với tỷ lệ trúng CDN 95%: origin chỉ còn gánh 5 GB/giờ (giảm 20×!) và người dùng nhận từ edge PoP cách < 20–30 ms.',
    highLevelDesign: [
      'Mặc định dùng Pull CDN: edge PoP tự lấy từ Origin/S3 lần miss đầu và giữ theo `s-maxage`; không cần pipeline đẩy phức tạp.',
      'Chỉ dùng Push CDN cho đợt phát hành cực lớn biết trước (bản cập nhật OS, patch game, Netflix Open Connect).',
      'Gắn hash nội dung vào URL tĩnh (`main.a8c2e1.js`) để cache 1 năm an toàn mà khỏi phải purge thủ công.',
      'Bật Origin Shield / request collapsing để 100 PoP cùng hết hạn chỉ phát sinh 1 lần hỏi origin thay vì 100.',
    ],
    deepDives: [
      {
        question: 'Sự khác biệt giữa `no-cache` và `no-store` là gì — và vì sao nhầm lẫn gây lỗi bảo mật?',
        answer:
          '`no-cache` VẪN cho phép lưu bản sao ở trình duyệt/CDN nhưng bắt buộc kiểm tra lại (`If-None-Match` / `ETag`) với origin trước khi dùng. `no-store` cấm ghi vào BẤT KỲ bộ nhớ đệm hay ổ đĩa nào. Luôn gắn `private, no-store` cho token, PII và số liệu tài chính nhạy cảm.',
      },
      {
        question: 'Tại sao thêm `Vary: User-Agent` hoặc `Vary: Cookie` lại đánh sập tỷ lệ trúng cache CDN?',
        answer:
          'Mỗi giá trị khác nhau của header trong `Vary` tách ra 1 bản cache riêng biệt. Với hàng nghìn chuỗi `User-Agent` hay `Cookie` phiên duy nhất, hit rate tụt từ 95% về gần 0%, biến CDN thành proxy chuyển tiếp đắt đỏ. Chỉ nên `Vary` theo header ít giá trị như `Accept-Encoding` (gzip/br) hoặc `Accept-Language`.',
      },
    ],
    hint: 'Gắn hash vào file tĩnh để cache 1 năm `immutable`, dùng `s-maxage` + `stale-while-revalidate` cho public API, và `private, no-store` cho dữ liệu bí mật.',
    edgeCases: [
      'Cache luôn `index.html` 1 năm khiến user kẹt mãi ở chunk JS cũ sau khi deploy (luôn để `no-cache` cho entrypoint HTML)',
      'Rule CDN cấu hình sai lỡ ghi đè `Cache-Control: private` trên API cần xác thực',
      'Thiếu Origin Shield khiến 200+ edge PoP đồng loạt đập vào origin DB khi mục nóng hết hạn',
    ],
  },
  'sd-w4-reverse-proxy-gateway': {
    prompt:
      'Làm rõ phần việc nào thuộc Reverse Proxy (Nginx/HAProxy/Envoy), phần nào thuộc API Gateway (Kong/AWS API GW), và phần nào nằm trong microservices. Thiết kế pipeline xử lý request cho gateway đứng trước 15 services mà không biến nó thành monolith cồng kềnh.',
    functionalRequirements: [
      'Phân tách trách nhiệm Reverse Proxy (TLS, nén, buffering, routing) vs API Gateway (authN, rate limiting, versioning, observability).',
      'Giữ toàn bộ logic nghiệp vụ và truy vấn DB ở BÊN NGOÀI tầng gateway.',
      'Lan truyền distributed trace ID (`traceparent`) và claim định danh đã xác thực (`X-User-Id`) an toàn xuống dưới.',
    ],
    nonFunctionalRequirements: [
      'Ngân sách độ trễ overhead của gateway < 2–5 ms ở p99.',
      'Xóa sạch mọi header giả `X-User-Id` / `X-Internal-*` từ client ngay tại edge trước khi gắn claim thật.',
      'Gateway phải stateless, tự scale ngang và không có điểm nghẽn đơn.',
    ],
    estimation:
      'Chấm dứt TLS + xác minh chữ ký JWT RS256 + kiểm tra rate-limit Redis + route header cộng thêm khoảng ~1–3 ms p99. Một node Envoy/Nginx 4 vCPU xử lý ~20k–50k RPS với JSON nhẹ.',
    highLevelDesign: [
      'Chấm dứt TLS và bảo vệ backend khỏi client chậm (slow-loris) bằng buffering ở reverse proxy.',
      'Gom một chỗ tại API Gateway: authN (xác minh JWT qua JWKS cache), rate limiting, CORS và log truy cập có cấu trúc.',
      'Cài timeout và circuit breaker tường minh trên gateway để 1 service treo không chiếm hết thread của proxy.',
      'Tránh phản mẫu "smart gateway": KHÔNG nhét điều phối nhiều service, truy vấn SQL hay biến đổi payload phức tạp vào config gateway.',
    ],
    deepDives: [
      {
        question: 'Tại sao API Gateway lo xác thực (AuthN) nhưng từng microservice vẫn phải tự phân quyền (AuthZ)?',
        answer:
          'AuthN ("bạn là ai?") chỉ cần chữ ký JWT và khóa công khai JWKS đã cache — stateless, đồng nhất và rẻ khi chạy 1 chỗ ở biên. AuthZ chi tiết ("user 42 có được sửa tài liệu 99 thuộc org 7?") gắn chặt thực thể miền, vai trò và quyền sở hữu trong từng service. Đẩy AuthZ vào gateway bắt nó chọc vào DB mọi service và phải deploy lại mỗi khi có tính năng mới.',
      },
      {
        question: 'Cơ chế buffering trong reverse proxy bảo vệ app server backend như thế nào?',
        answer:
          'Client di động mạng 3G yếu có thể mất 10 giây để đẩy body 50 KB hoặc nhận về 1 MB. Nếu thiếu buffering proxy, 1 worker thread đắt tiền của Node/Python/Java bị giữ chặt đủ 10 giây. Nginx/Envoy hứng dần I/O chậm bằng epoll bất đồng bộ, giao trọn gói tin cho app qua LAN trong 1 ms để giải phóng worker ngay, rồi nhỏ giọt response về client chậm.',
      },
    ],
    hint: 'Gateway = authN, rate limit, TLS, routing, trace ID. Microservices = authZ, quy tắc nghiệp vụ, dữ liệu. Không bao giờ viết SQL trong gateway.',
    edgeCases: [
      'Tin nhầm header `X-User-Id` client gửi lên khi gateway quên xóa giá trị gốc (leo thang đặc quyền)',
      'Đặt timeout upstream của gateway DÀI HƠN timeout phía client gây xử lý thừa request đã bị bỏ',
      'Biến gateway thành BFF nguyên khối nơi mọi team đều đẩy plugin Lua/JS hàng tuần dễ gây sập toàn hệ thống',
    ],
  },
  'sd-w4-autoscaling-degradation': {
    prompt:
      'Tầng web stateless thương mại điện tử của bạn đối mặt đột biến tải tăng 8× khi mở bán flash sale. Hãy thiết kế chính sách autoscaling (chỉ số, cooldown, warm pool) VÀ luật hạ cấp mềm / load shedding để giữ luồng checkout sống sót trong khi cắt tạm việc không thiết yếu.',
    functionalRequirements: [
      'Chọn tín hiệu autoscale phù hợp (CPU, RPS/concurrency, độ sâu queue, p95 latency) kèm quy tắc tăng/giảm an toàn.',
      'Đối phó độ trễ khởi động lạnh (2–5 phút boot VM/pod) bằng dư địa an toàn, pre-warming và scale theo lịch.',
      'Ưu tiên endpoint trọng yếu (checkout, auth) hơn tính năng phụ (gợi ý, analytics) qua load shedding.',
    ],
    nonFunctionalRequirements: [
      'Không bao giờ scale down quá nhanh khi tải dao động mạnh (tránh flapping / thrashing).',
      'Khống chế concurrency xuống tầng dưới để cú tăng 10× ở web không biến thành DDoS đánh sập SQL DB.',
      'Trả nhanh `503 Service Unavailable` hoặc dữ liệu fallback cache khi bão hòa thay vì để treo tới 30 s timeout.',
    ],
    estimation:
      'Tải thường: 2,000 RPS trên 10 pods (200 RPS/pod, 40% CPU). Đột biến 8× = 16,000 RPS → cần ~80 pods. Nếu boot container + warm-up mất 90 s, 10 pods cũ phải gánh 1,600 RPS/pod ngay phút đầu — thiếu load shedding hoặc pre-warm, cả 10 pods OOM/crash trước khi pod mới kịp sẵn sàng!',
    highLevelDesign: [
      'Tăng nhanh (bước lớn, cooldown ngắn) và giảm chậm (cửa sổ ổn định 5–10 phút) để chống dao động liên tục.',
      'Với đột biến biết trước (flash sale, quảng cáo TV, trả lương), đặt lịch pre-warm trước 15–30 phút — autoscale phản ứng luôn chậm hơn cú dựng đứng.',
      'Ghép autoscaling với giới hạn concurrency và DB connection pooling (PgBouncer) để thêm pod web không đè nát DB.',
      'Đặt công tắc hạ cấp mềm: tự động tắt gọi gợi ý cá nhân hóa/ML đắt tiền và trả mặc định cache khi p99 vượt ngưỡng.',
    ],
    deepDives: [
      {
        question: 'Tại sao autoscale chỉ dựa vào CPU lại thất bại với API thiên I/O hoặc queue worker?',
        answer:
          'API đang kẹt chờ DB hoặc đối tác ngoài chậm có thể chỉ ăn 15% CPU trong khi toàn bộ 200 worker threads đã cạn và p99 vọt lên 10 giây — autoscale CPU không hề kích hoạt! Tương tự, Kafka/SQS consumer cần scale theo độ sâu queue / consumer lag chứ không phải CPU.',
      },
      {
        question: 'Vì sao trả `503` nhanh (load shedding) tốt hơn xếp hàng chờ vô hạn?',
        answer:
          'Khi request dồn trong queue không giới hạn, thời gian chờ vượt quá timeout client (vd 5 s). Server đốt CPU xử lý cho những user đã bỏ cuộc và bấm F5 (tạo vòng xoáy tử thần retry!). Từ chối nhanh phần vượt ngưỡng bằng `503` (kèm `Retry-After`) giữ queue nông và bảo vệ độ trễ nhanh cho các request được nhận.',
      },
    ],
    hint: 'Scale up nhanh, scale down chậm, pre-warm trước sự kiện biết trước, và cắt tải phụ trước khi hàng đợi gây bão retry.',
    edgeCases: [
      'Đặt `maxReplicas: 200` trên web pod khi mỗi pod mở 20 kết nối Postgres (4,000 kết nối đánh sập Postgres!)',
      'Pod JVM/Node mới khởi động bị dội 100% tải tức thì trước khi JIT/connection pool kịp nóng',
      'Client retry lỗi `503` liên tục thiếu jitter làm biến cú spike ngắn thành outage kéo dài',
    ],
  },
  'sd-w4-zero-to-millions': {
    prompt:
      'Tiến hóa một ứng dụng web đơn lẻ qua 5 cột mốc tăng trưởng: 1 user → 1,000 → 100,000 → 1,000,000 → 10,000,000 users. Ở MỖI mốc, nêu đúng nút thắt vừa vỡ, thành phần tối thiểu thêm vào để giải quyết, và lý do bạn CHƯA thêm nó ở mốc trước.',
    functionalRequirements: [
      'Lần qua từng mốc từ 1 máy chủ tới cụm stateless đa AZ + cache + read replica + CDN + async queue + sharding/đa vùng.',
      'Gắn mỗi khối xây dựng thêm vào với triệu chứng đo được cụ thể (bão hòa CPU/RAM, read IOPS, egress tĩnh, sập 1 AZ).',
      'Giữ mọi bước thật tối giản — chứng minh bạn tránh được over-engineering sớm.',
    ],
    nonFunctionalRequirements: [
      'Xóa sạch điểm lỗi đơn ngay khi chạm quy mô sản phẩm/doanh thu (100k+ users).',
      'Tách tác vụ nền chậm đủ sớm để giữ p99 web sắc nét dưới tải đột biến.',
      'Dựa trên số đo (QPS, p99, CPU, replication lag, cache hit %) để kích hoạt mỗi lần nâng cấp.',
    ],
    estimation:
      '1k users: ~1 QPS (1 VM nhỏ, $20/tháng). 100k users: ~50–100 QPS (tách DB + LB + 2 app nodes). 1M users: ~500–2k QPS (Redis cache + 2–3 read replicas + CDN + S3). 10M users: ~5k–20k QPS (multi-AZ, async queues, DB sharding hoặc kho chuyên biệt, edge/read replica đa vùng).',
    highLevelDesign: [
      'Khởi đầu đơn giản: 1 app + 1 managed DB có backup tự động. Đừng dựng Kafka và Kubernetes ở Ngày 1.',
      'Thêm Load Balancer + node stateless thứ 2 xuyên AZ ngay khi downtime hoặc deploy ảnh hưởng khách (tách session sang Redis, file sang S3).',
      'Đẩy static/media ra CDN và đọc nóng sang Redis + read replica khi IOPS/độ trễ đọc tăng cao.',
      'Chuyển việc phụ sang queue, và chỉ đụng tới DB sharding hay đa vùng khi 1 máy primary thật sự chạm trần ghi vật lý.',
    ],
    deepDives: [
      {
        question: 'Trong phỏng vấn System Design, nên vẽ Mốc 1 hay nhảy thẳng tới Mốc 5?',
        answer:
          'Tuyệt đối không vẽ ngay 1 rừng hộp có Kafka, shard và 3 vùng trước khi kiểm tra số liệu — người phỏng vấn sẽ đánh giá là máy móc (cargo-culting). Bắt đầu từ sơ đồ HLD gọn sạch đáp ứng FR (Client → LB → App → DB + S3), rồi dùng ước lượng tải chứng minh nút thắt NÀO thật sự xuất hiện để thêm cache, replica, queue hay sharding có chủ đích ở Deep Dives.',
      },
      {
        question: 'Tại sao CDN + Redis thường mua thêm 10× dư địa với 1/10 độ phức tạp so với sharding DB?',
        answer:
          'Đa số ứng dụng thiên đọc 10:1 đến 100:1. Sharding DB quan hệ làm gãy join/transaction xuyên shard và đẻ ra bài toán rebalancing rất đau. Hấp thụ 80–95% lượt đọc ở CDN + Redis (phần còn lại scale bằng read replica) giúp trì hoãn sharding ghi nhiều năm mà vẫn giữ trọn ACID SQL.',
      },
    ],
    hint: 'Đừng thêm một chiếc hộp nào nếu bạn không gọi tên được chỉ số hay sự cố cụ thể sẽ xảy ra khi thiếu nó.',
    edgeCases: [
      'Thêm read replica nhưng quên độ trễ nhân bản gây lỗi "vừa sửa hồ sơ xong F5 lại thấy tên cũ"',
      'Mở rộng pod web lên 50 node mà không kiểm soát giới hạn kết nối của 1 DB primary duy nhất',
      'Shard DB quá sớm trước khi tối ưu index, tuning query, caching và nâng cấp dọc',
    ],
  },
  'sd-w4-photo-sharing-design': {
    prompt:
      'Thiết kế dịch vụ chia sẻ ảnh có khả năng mở rộng cao (kiểu Imgur / lõi media của Instagram) cho phép tải ảnh lên tối đa 20 MB, tự tạo thumbnail nhiều cỡ (nhỏ/vừa/gốc) và xem toàn cầu độ trễ thấp. Trọng tâm là giữ byte nhị phân NGOÀI tầng app stateless bằng presigned URLs.',
    functionalRequirements: [
      'Người dùng tải lên ảnh (JPEG/PNG/WebP tới 20 MB) kèm chú thích và chế độ hiển thị (`public` / `unlisted`).',
      'Hệ thống tự động kiểm tra, xóa metadata EXIF GPS nhạy cảm và tạo nhiều cỡ thumbnail bất đồng bộ.',
      'Xem ảnh toàn cầu qua ID ngắn hoặc URL album với tốc độ tải mượt.',
      'Chủ sở hữu xóa được ảnh của mình (gỡ metadata + quyền truy cập CDN/object).',
    ],
    nonFunctionalRequirements: [
      'Thiên về đọc: tỷ lệ xem/tải lên ~50:1 (10M lượt upload/ngày, 500M lượt xem/ngày).',
      'Độ trễ xem: p99 < 150 ms toàn cầu nhờ edge cache CDN.',
      'Độ tin cậy upload: 99.9%+ (bền vững đối tượng 11 số 9 trên S3) và hỗ trợ retry an toàn.',
      'Không proxy byte ảnh qua server API stateless (bảo vệ RAM, CPU và NIC của tầng app).',
    ],
    estimation:
      'Upload: 10M/ngày ÷ 10^5 = 100 uploads/s avg (~300 đỉnh). Cỡ gốc trung bình ≈ 2 MB (+ ~500 KB thumbnails = 2.5 MB tổng). Lưu trữ/ngày: 10M × 2.5 MB = 25 TB/ngày → 5 năm ≈ 45.6 PB trên S3! Lượt xem: 500M/ngày ÷ 10^5 = 5,000 views/s avg (~15,000 đỉnh). Băng thông nếu không cache: 5,000 × 500 KB = 2.5 GB/s (20 Gbps) — trúng CDN 95% giảm egress origin xuống chỉ còn 125 MB/s (1 Gbps)!',
    highLevelDesign: [
      'Luồng Upload (tách Control Plane vs Data Plane): client gọi Photo API xin **presigned URL** ngắn hạn của S3 (xác thực quyền, quota, MIME, trần byte) và tạo dòng DB ở trạng thái `PENDING`.',
      'Upload nhị phân trực tiếp: client đẩy thẳng file 2–20 MB lên S3 staging bucket — API server stateless KHÔNG bao giờ giữ đệm ảnh megabyte nào.',
      'Pipeline xử lý nền: S3 phát sự kiện `ObjectCreated` vào Message Queue (SQS/Kafka). Image Workers kéo job idempotent, kiểm tra magic bytes thật, xóa EXIF GPS, xuất bản WebP/JPEG (150px, 720px, 1920px), lưu vào bucket public và đổi trạng thái DB sang `READY`.',
      'Luồng Xem: client lấy metadata (trúng Redis cache); API trả URL **CDN bất biến** (`cdn.app.io/ph/{id}_lg.webp`) kèm `Cache-Control: public, max-age=31536000, immutable`. Trình duyệt kéo byte từ PoP CDN gần nhất (<30 ms).',
      'Ảnh riêng tư/đã xóa: dùng CDN Signed URLs/Cookies ngắn hạn cho album riêng tư; khi xóa thì bỏ dòng DB, xếp lịch xóa S3 và gọi CDN purge (hoặc chờ TTL signed URL ngắn).',
    ],
    deepDives: [
      {
        question: 'Tại sao presigned URL vượt trội hơn hẳn việc đẩy ảnh 20 MB xuyên qua server API stateless?',
        answer:
          'Proxy qua API nhân đôi băng thông (client → API → S3), khóa chặt worker thread/RAM nhiều giây mỗi lượt upload 3G chậm, ép autoscale đội lớn khi spike và phơi tầng API trước tấn công slow-loris. Presigned URL đẩy trọn data plane sang hạ tầng S3 toàn cầu trong khi API chỉ xử lý JSON control plane ~500 B. Đánh đổi: phải kiểm tra an toàn file (magic bytes, malware, kích thước thật) bất đồng bộ sau khi S3 nhận xong trước khi công khai.',
      },
      {
        question: 'Chuyện gì xảy ra nếu client xin presigned URL, upload xong lên S3 rồi sập app trước khi gọi API "confirm"?',
        answer:
          'Đừng tin callback từ client làm nguồn kích hoạt duy nhất! Hãy kích hoạt pipeline resize thẳng từ **S3 ObjectCreated event notification** đổ vào queue — kể cả khi user tắt nguồn ngay giây byte cuối chạm S3, thumbnail vẫn được tạo và ảnh chuyển `READY`. Ngược lại, nếu client upload dở rồi bỏ, S3 lifecycle rule tự xóa object `PENDING` rác sau 24 giờ.',
      },
      {
        question: 'So sánh sinh thumbnail sẵn (eager lúc upload) vs resize theo yêu cầu (lazy lúc xem lần đầu qua CDN).',
        answer:
          'Eager tạo trước 3 cỡ chuẩn (`thumb`, `medium`, `large`) một lần ở nền giúp MỌI người xem trúng CDN ngay, đổi lại tốn thêm ~25% dung lượng cho ảnh không ai xem. Lazy resize (vd Cloudflare Images / imgproxy) tiết kiệm dung lượng cho cỡ hiếm, nhưng có rủi ro độ trễ lạnh và bão CPU trên ảnh viral nếu thiếu cache. Kết hợp eager cho 2–3 cỡ cốt lõi + lazy cho tỷ lệ lạ là điểm cân bằng đẹp nhất.',
      },
    ],
    hint: 'Tách control plane (JSON presigned URL + metadata) khỏi data plane (upload thẳng client → S3, tải CDN → client), và kích hoạt resize bằng sự kiện S3.',
    edgeCases: [
      'Tin vào đuôi file `.jpg` lúc cấp presigned URL mà không kiểm tra magic bytes thật ở worker nền (rủi ro malware/polyglot)',
      'Quên xóa thẻ GPS EXIF trên ảnh công khai khiến vô tình lộ địa chỉ nhà người dùng',
      'Ảnh riêng tư đã xóa nhưng vẫn nằm cache CDN vô thời hạn (dùng signed URL ngắn hạn hoặc invalidation rõ ràng)',
    ],
  },
};

