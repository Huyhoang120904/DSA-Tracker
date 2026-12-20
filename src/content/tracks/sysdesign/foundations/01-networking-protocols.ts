import type { FoundationTopic } from '@/content/schema';

export const networkingProtocols: FoundationTopic = {
  id: 'sd-f-networking-protocols',
  order: 1,
  readMinutes: 28,
  shortTitle: {
    vi: 'Mạng & Giao thức',
    en: 'Networking & Protocols',
  },
  badge: {
    vi: 'Nền tảng 01 · Networking',
    en: 'Foundation 01 · Networking',
  },
  title: {
    vi: 'Mạng Máy tính Chuyên sâu: DNS, TCP, TLS 1.3, HTTP/1.1→3 & API Protocols',
    en: 'Networking Deep Dive: DNS, TCP, TLS 1.3, HTTP/1.1→3 & API Protocols',
  },
  summary: {
    vi: 'Hiểu sâu từ phân giải DNS, bắt tay TCP/slow-start/HOL blocking, chi phí TLS 1.2 vs 1.3 (kể cả rủi ro replay 0-RTT), bước nhảy HTTP/1.1 → HTTP/2 → HTTP/3 (QUIC), đến cách chọn REST vs gRPC vs GraphQL và SSE vs WebSockets.',
    en: 'Master DNS resolution, TCP congestion control and HOL blocking, TLS 1.2 vs 1.3 RTT math (including 0-RTT replay risk), HTTP/1.1 → HTTP/2 → HTTP/3 (QUIC), REST vs gRPC vs GraphQL, and SSE vs WebSockets.',
  },
  whyItMatters: {
    vi: 'Mọi mũi tên trên sơ đồ System Design đều là một kết nối mạng có chi phí vật lý thật. Nếu bạn không tính đúng số RTT của bắt tay lạnh, không phân biệt được Head-of-Line blocking ở HTTP/1.1 vs TCP, hay chọn WebSockets cho một luồng thông báo chỉ đi 1 chiều, thiết kế sẽ bị lỗi độ trễ và tốn RAM gấp nhiều lần ngay khi lên production.',
    en: 'Every arrow on a whiteboard hides a real network connection bounded by round-trip times, congestion windows, and kernel socket memory. Ignoring cold-start RTTs, TCP Head-of-Line blocking, or protocol directionality causes preventable tail latency and wasted fleet memory in production.',
  },
  concepts: [
    {
      heading: {
        vi: 'Phân giải DNS: Phân cấp, TTL, Anycast & Bẫy Đổi IP',
        en: 'DNS Resolution: Hierarchy, TTLs, Anycast & Migration Traps',
      },
      explanation: {
        vi: 'DNS là danh bạ phân tán theo cấu trúc cây: trình duyệt → OS cache → Recursive Resolver (ISP / `1.1.1.1`) → Root Server (`.`) → TLD Server (`.com`) → Authoritative Nameserver (`example.com`). Bản ghi phổ biến gồm `A`/`AAAA` (IPv4/IPv6), `CNAME` (alias), `NS` và `ALIAS`/`ANAME` ở domain gốc (apex).',
        en: 'DNS is a globally cached hierarchical tree: browser cache → OS stub → Recursive Resolver (ISP / `1.1.1.1`) → Root (`.`) → TLD (`.com`) → Authoritative Nameserver. Core records include `A`/`AAAA` (IPv4/IPv6), `CNAME` (aliases), `NS`, and apex flattening (`ALIAS`).',
      },
      bullets: [
        {
          vi: 'Chi phí lạnh vs ấm: Cold lookup đi 3 chặng tuần tự (~30–120 ms UDP/53 hoặc DoH/TLS); khi hit cache TTL tại OS/resolver chi phí ≈ `0 ms`.',
          en: 'Cold vs warm cost: Uncached traversal pays 3 sequential RTTs (~30–120 ms over UDP/53 or DoH); cached TTL hits cost `~0 ms`.',
        },
        {
          vi: 'TTL trade-off: TTL dài (`3600s`) giảm tải nameserver và giữ độ trễ thấp, nhưng làm chậm failover/cutover IP khi sập vùng; TTL ngắn (`30–60s`) phản ứng nhanh hơn nhưng tăng lượng truy vấn DNS (và một số ISP vẫn bỏ qua TTL dưới 60s).',
          en: 'TTL trade-off: Long TTLs (`3600s`) minimize lookup latency and authoritative load, while short TTLs (`30–60s`) speed failovers — though stubborn ISP resolvers may ignore very low TTLs.',
        },
        {
          vi: 'CNAME Chasing & Apex: Mỗi tầng `CNAME` có thể tốn thêm 1 vòng phân giải phụ; DNS dùng **Geo-DNS** trả IP vùng gần user nhất, còn **Anycast BGP** quảng bá cùng 1 IP từ hàng trăm PoP biên.',
          en: 'Geo-DNS returns region-specific IPs per requester subnet, while **Anycast BGP** announces one shared IP from hundreds of global edge PoPs so routing happens inside the internet fabric itself.',
        },
      ],
    },
    {
      heading: {
        vi: 'TCP Internals: 3-Way Handshake, Slow Start, CUBIC & HOL Blocking',
        en: 'TCP Internals: 3-Way Handshake, Slow Start, CUBIC & HOL Blocking',
      },
      explanation: {
        vi: 'TCP đảm bảo truyền dòng byte theo đúng thứ tự và không mất gói tin trên mạng IP vốn không tin cậy. Đổi lại, bạn phải trả 3 loại thuế hiệu năng: bắt tay kết nối (`1 RTT`), khởi động chậm (Congestion Window `cwnd`), và chặn đầu hàng (**Head-of-Line Blocking**) khi rơi 1 gói tin.',
        en: 'TCP turns unreliable IP packets into an ordered, reliable byte stream — at the cost of three physics taxes: handshake RTT (`1 RTT`), slow-start window ramp (`cwnd`), and **Head-of-Line (HOL) blocking** whenever a single segment drops.',
      },
      bullets: [
        {
          vi: 'Slow Start & BDP: Kết nối mới mở với `initcwnd = 10` segments (`~14 KB`). Với mỗi ACK nhận về, `cwnd` tăng gấp đôi mỗi RTT cho tới khi chạm `ssthresh` hoặc gặp loss, sau đó thuật toán CUBIC/BBR điều chỉnh để tránh nghẽn mạng. Response đầu `50 KB` trên kết nối lạnh tốn **nhiều hơn 1 RTT** dù đã bắt tay xong!',
          en: 'Slow Start: Fresh TCP connections start at `initcwnd ≈ 10` segments (`~14 KB`), doubling per RTT until loss/BBR pacing settles. A `50 KB` cold response therefore needs extra RTTs beyond the initial handshake!',
        },
        {
          vi: 'TCP Head-of-Line Blocking: Vì kernel phải giao byte đúng thứ tự, nếu gói #2 rớt mạng trong khi gói #3–#10 đã tới, ứng dụng bị khóa cứng không được đọc #3–#10 cho đến khi gói #2 được gửi lại thành công (`1+ RTT` stall).',
          en: 'TCP HOL Blocking: Because the kernel enforces strict byte-stream ordering, losing packet #2 freezes delivery of already-arrived packets #3–#10 until retransmission succeeds (`1+ RTT` stall).',
        },
        {
          vi: '`TIME_WAIT` & Ephemeral Ports: Đóng kết nối liên tục giữa LB ↔ App nhanh chóng làm cạn 65k ephemeral ports hoặc đầy bảng conntrack — luôn bật **HTTP Keep-Alive connection pooling** cho kết nối nội bộ.',
          en: 'Ephemeral port exhaustion: Churning short-lived TCP sockets between LBs and backends fills `TIME_WAIT` slots fast — always enable persistent keep-alive connection pools.',
        },
      ],
    },
    {
      heading: {
        vi: 'TLS 1.2 (2 RTT) vs TLS 1.3 (1 RTT) & Rủi ro Replay của 0-RTT',
        en: 'TLS 1.2 (2 RTT) vs TLS 1.3 (1 RTT) & 0-RTT Replay Risk',
      },
      explanation: {
        vi: 'TLS bảo vệ bí mật, toàn vẹn dữ liệu và xác thực máy chủ (chứng chỉ X.509). TLS 1.3 tinh gọn danh sách cipher suite, loại bỏ trao đổi khóa RSA tĩnh (ép buộc **Perfect Forward Secrecy** với ECDHE) và cắt đúng **1 RTT** khỏi mọi phiên bắt tay lạnh.',
        en: 'TLS delivers confidentiality, integrity, and server identity (X.509). TLS 1.3 strips legacy RSA static key exchange (mandating **Forward Secrecy** via ECDHE) and cuts a full RTT from every cold handshake.',
      },
      bullets: [
        {
          vi: 'TLS 1.2 (2 RTT sau TCP): ClientHello → ServerHello+Cert → ClientKeyExchange+ChangeCipherSpec → Finished. Tổng cold TCP+TLS 1.2 = **`3 RTT`** trước byte HTTP đầu tiên!',
          en: 'TLS 1.2 adds **2 RTT** atop TCP (`1 RTT`), totaling **`3 RTT`** before the first HTTP request leaves the client.',
        },
        {
          vi: 'TLS 1.3 (1 RTT sau TCP): Client gửi sẵn key share (`ECDHE`) ngay trong `ClientHello`; server trả luôn key share + Cert đã mã hóa + Finished. Tổng cold TCP+TLS 1.3 = **`2 RTT`** (giảm ~80–150 ms trên mạng di động!).',
          en: 'TLS 1.3 embeds the ephemeral key share inside `ClientHello`, dropping TLS to **1 RTT** and total cold TCP+TLS 1.3 to **`2 RTT`** (saving 80–150 ms on mobile links).',
        },
        {
          vi: 'TLS 1.3 `0-RTT` Early Data: Kết nối lại phiên cũ gửi dữ liệu HTTP ngay gói đầu — nhưng **dễ bị tấn công replay** (kẻ xấu thu gói và phát lại). Chỉ bật `0-RTT` cho yêu cầu `GET` idempotent, tuyệt đối cấm trên `POST /payments`!',
          en: 'TLS 1.3 `0-RTT` resumption sends early data on packet 1, yet **lacks replay protection** — restrict strictly to idempotent `GET`s, never `POST /payments`!',
        },
      ],
    },
    {
      heading: {
        vi: 'Bước nhảy HTTP/1.1 → HTTP/2 → HTTP/3 (QUIC)',
        en: 'HTTP Evolution: HTTP/1.1 → HTTP/2 → HTTP/3 (QUIC)',
      },
      explanation: {
        vi: 'Mỗi thế hệ HTTP sinh ra để diệt một nút thắt Head-of-Line mới. HTTP/2 giải quyết HOL ở tầng ứng dụng nhưng bị kẹt tại tầng TCP; HTTP/3 chuyển thẳng sang **UDP + QUIC** để cô lập từng stream và hỗ trợ đổi mạng Wi-Fi ↔ 4G mượt mà.',
        en: 'Each HTTP generation eliminated the prior layer’s Head-of-Line bottleneck. HTTP/2 solved application-level HOL yet remained trapped beneath TCP; HTTP/3 moves to **UDP + QUIC** for independent per-stream recovery and seamless connection migration.',
      },
      bullets: [
        {
          vi: 'HTTP/1.1: Mỗi kết nối TCP chỉ phục vụ tuần tự 1 request đang chờ (browser phải mở 6 socket song song/origin và hay dính text header cồng kềnh lặp lại).',
          en: 'HTTP/1.1 processes one in-flight request per socket (browsers open ~6 parallel connections per host and resend verbose text headers).',
        },
        {
          vi: 'HTTP/2: Đóng gói nhị phân, nén header **HPACK** và **multiplexing** hàng trăm stream trên 1 TCP duy nhất. Điểm yếu: chỉ cần rớt **1 gói TCP** trên mạng 4G chập chờn, **mọi stream** dùng chung kết nối đó đều đứng hình!',
          en: 'HTTP/2 adds binary framing, **HPACK** header compression, and **multiplexing** over one TCP socket — yet **1% packet loss** stalls ALL multiplexed streams due to TCP HOL blocking!',
        },
        {
          vi: 'HTTP/3 (QUIC trên UDP): Tích hợp sẵn TLS 1.3 (**`1 RTT` lạnh**, `0 RTT` nối lại — gộp transport + crypto handshake!), mỗi stream phục hồi mất gói độc lập, và dùng **Connection ID 64-bit** nên đổi Wi-Fi sang 5G không rớt kết nối!',
          en: 'HTTP/3 (QUIC over UDP) merges transport + TLS 1.3 (`1 RTT` cold, `0 RTT` warm), eliminates cross-stream HOL blocking, and uses a **Connection ID** so Wi-Fi→5G handoffs never drop active streams!',
        },
      ],
    },
    {
      heading: {
        vi: 'Chọn Giao thức API & Real-Time: REST vs gRPC vs GraphQL · SSE vs WS',
        en: 'API & Real-Time Selection: REST vs gRPC vs GraphQL · SSE vs WebSockets',
      },
      explanation: {
        vi: 'Ở biên công khai (Browser/Mobile ↔ Gateway), hãy tối ưu khả năng cache CDN và debug dễ; bên trong data center (Service ↔ Service), hãy tối ưu băng thông, kiểu dữ liệu chặt và streaming song công. Với cập nhật thời gian thực, đừng mặc định dùng WebSockets nếu dữ liệu chỉ chảy 1 chiều.',
        en: 'At the public edge, prioritize CDN cacheability and ergonomics; inside the data center, optimize serialization efficiency, strict contracts, and multiplexed RPCs. For real-time pushes, match protocol directionality to the problem.',
      },
      bullets: [
        {
          vi: 'REST (JSON / HTTP): Tương thích mọi firewall/CDN (`GET` cache tự nhiên), dễ debug — mặc định tốt nhất cho public API hướng tài nguyên.',
          en: 'REST (JSON/HTTP): Ubiquitous, CDN-cacheable on `GET`, trivial to inspect — the default choice for public APIs.',
        },
        {
          vi: 'gRPC (Protobuf / HTTP/2): Payload nhị phân nhỏ hơn JSON ~3–10×, sinh code strict schema (`.proto`), hỗ trợ deadline propagation và bidirectional streaming — chuẩn mực cho **microservices nội bộ** (chậm tương thích hơn trên browser thuần vì cần gRPC-Web proxy).',
          en: 'gRPC (Protobuf/HTTP/2): Compact binary payloads (3–10× smaller than JSON), strict `.proto` contracts, deadline propagation, and streaming — gold standard for **internal RPCs** (needs gRPC-Web proxy for direct browsers).',
        },
        {
          vi: 'GraphQL vs SSE vs WebSockets: GraphQL giảm over-fetching cho client phức tạp nhưng khó cache HTTP `GET` và dính tấn công query lồng sâu (`N+1` DB). Với real-time: **SSE** (1 chiều Server→Client qua HTTP thường: live feeds, AI token stream, tự reconnect!) gọn hơn **WebSockets** (2 chiều TCP song công stateful: chat, multiplayer, Figma docs).',
          en: 'GraphQL avoids over-fetching for mobile UIs at the cost of hard HTTP caching and `N+1` query depth risk. For streaming: **SSE** (one-way HTTP with built-in reconnect — feeds, LLM tokens) beats **WebSockets** (stateful full-duplex TCP — chat, collaboration) whenever clients rarely push upstream.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Luôn mặc định vẽ **REST ở biên công khai + gRPC nội bộ giữa microservices** và giải thích rõ lợi ích (CDN cache ở ngoài vs schema + Protobuf ở trong).',
      en: 'Default to **REST at the public edge and gRPC internally**, citing CDN cacheability outside vs binary Protobuf + deadlines inside.',
    },
    {
      vi: 'Chỉ dùng **WebSockets** khi cả 2 chiều đều gửi tần suất cao (chat, game, bảng giá hai chiều); thông báo, live score và stream token LLM nên ưu tiên **SSE**.',
      en: 'Choose **WebSockets** only for high-frequency bidirectional traffic (chat, editing, games); prefer **SSE** for server→client streams (feeds, LLM tokens, dashboards).',
    },
    {
      vi: 'Mỗi vòng round-trip xuyên lục địa tốn `50–150 ms` bị giới hạn bởi tốc độ ánh sáng — trên mạng mobile, hãy gộp request và giữ số bắt tay lạnh tối thiểu.',
      en: 'Cross-continent RTTs (`50–150 ms`) are bound by light speed — trim handshake RTTs with TLS 1.3/HTTP/3 and keep payloads below initial congestion windows when possible.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Ngăn xếp kết nối (Cold vs Warm)', en: 'Connection Stack (Cold vs Warm)' },
      { vi: 'Số RTT tới Byte đầu', en: 'RTTs to First Byte' },
      { vi: 'Ghi chú & HOL Blocking', en: 'Notes & HOL Behavior' },
    ],
    rows: [
      {
        label: 'HTTP/1.1 + TLS 1.2 (cold)',
        metric: '1 (TCP) + 2 (TLS) + 1 (req) = 4 RTT',
        note: {
          vi: 'Chưa tính DNS; HTTP HOL trên từng socket buộc mở 6 kết nối song song.',
          en: 'Excludes DNS; app-level HOL per socket forces ~6 parallel connections.',
        },
      },
      {
        label: 'HTTP/2 + TLS 1.3 (cold)',
        metric: '1 (TCP) + 1 (TLS) + 1 (req) = 3 RTT',
        note: {
          vi: 'Multiplexing trên 1 socket nhưng mất 1 gói TCP vẫn khóa mọi stream.',
          en: 'Multiplexed single socket, yet 1 lost TCP packet blocks all streams.',
        },
      },
      {
        label: 'HTTP/3 QUIC (cold)',
        metric: '1 (QUIC+TLS) + 1 (req) = 2 RTT',
        note: {
          vi: 'Gộp bắt tay transport + crypto qua UDP; hết cross-stream HOL blocking.',
          en: 'Combined UDP transport + crypto handshake; independent per-stream recovery.',
        },
      },
      {
        label: 'HTTP/3 QUIC (0-RTT resume)',
        metric: '0 (setup) + 1 (req) = 1 RTT',
        note: {
          vi: 'Nhanh nhất nhưng KHÔNG an toàn cho request ghi/thanh toán do replay risk.',
          en: 'Fastest cold reconnect; unsafe for non-idempotent writes (replay risk).',
        },
      },
      {
        label: 'Warm Keep-Alive (H2 / H3)',
        metric: '1 RTT (req/res only)',
        note: {
          vi: 'Đường nóng chuẩn giữa Client ↔ Edge hoặc pool nội bộ LB ↔ App.',
          en: 'Steady-state baseline for warm edge links and backend connection pools.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Tính chênh lệch Cold Start: HTTP/1.1+TLS 1.2 vs HTTP/3 (mạng 4G RTT = 60 ms)',
        en: 'Cold-Start Budget: HTTP/1.1+TLS 1.2 vs HTTP/3 (60 ms Mobile RTT)',
      },
      complexity: 'O(1) physics math',
      code: `# Assume mobile RTT = 60 ms, DNS miss = 40 ms
# HTTP/1.1 + TLS 1.2 (cold):
#   DNS (40) + TCP (60) + TLS 1.2 (120) + HTTP GET (60) = 280 ms TTFB
#
# HTTP/2 + TLS 1.3 (cold):
#   DNS (40) + TCP (60) + TLS 1.3 (60)  + HTTP GET (60) = 220 ms TTFB  (-60 ms)
#
# HTTP/3 QUIC (cold):
#   DNS (40) + QUIC+TLS (60)            + HTTP GET (60) = 160 ms TTFB  (-120 ms)
#
# Note: First flight <= 14 KB fits inside TCP initcwnd (10 MSS * 1460 B).
# A 120 KB uncompressed JSON payload triggers ~3 extra slow-start RTTs (+180 ms)!`,
      explanation: {
        vi: 'Nén gzip/brotli payload từ 120 KB xuống ~12 KB không chỉ tiết kiệm băng thông mà còn cắt thẳng ~180 ms do gói vừa khít cửa sổ TCP `initcwnd` ban đầu!',
        en: 'Compressing a 120 KB payload down to ~12 KB saves not just bytes, but ~180 ms of slow-start wait by fitting inside TCP’s initial congestion window!',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Bật TLS 1.3 `0-RTT` trên toàn bộ domain kể cả các endpoint `POST` tạo đơn/chuyển tiền mà quên cơ chế chống phát lại (replay attack).',
      en: 'Enabling TLS 1.3 `0-RTT` early data across mutating `POST` routes exposes non-idempotent actions to replay attacks.',
    },
    {
      vi: 'Dùng HTTP/2 giữa LB và 100 pod phía sau qua 1 kết nối TCP cố định mà không biết LB cần mở lại pool khi autoscale (sticky traffic dồn vào pod cũ!).',
      en: 'Long-lived HTTP/2 connections from clients or L4 LBs pin traffic to older pods during scale-outs — use L7 balancing or gRPC DNS/headless load balancing.',
    },
    {
      vi: 'Quên rằng mạng doanh nghiệp/khách sạn đôi khi chặn **UDP/443** — HTTP/3 (QUIC) bắt buộc phải có cơ chế fallback mượt về HTTP/2 trên TCP.',
      en: 'Strict corporate firewalls sometimes block **UDP/443**, so HTTP/3 deployments must always race/fallback cleanly to HTTP/2 over TCP.',
    },
    {
      vi: 'Thiết kế GraphQL công khai không đặt `depth limit` / `query complexity budget`, để 1 query lồng 10 cấp đánh sập DB trong 1 request.',
      en: 'Public GraphQL endpoints without depth limits and DataLoader batching invite single-request `N+1` DoS outages.',
    },
  ],
  quickCheck: [
    {
      id: 'sd-f1n-q1',
      question: {
        vi: 'Tại sao trên mạng di động mất gói 2%, HTTP/3 (QUIC) tải trang nhiều ảnh nhanh hơn rõ rệt so với HTTP/2?',
        en: 'On a mobile network with 2% packet loss, why does HTTP/3 significantly outperform HTTP/2 for pages loading dozens of assets?',
      },
      answer: {
        vi: 'HTTP/2 dồn mọi stream vào **1 kết nối TCP duy nhất**, nên mất 1 gói sẽ khóa cứng toàn bộ stream chờ retransmit (TCP HOL blocking). QUIC chạy trên UDP nên mất gói ở stream ảnh A không hề làm đứng stream JS B.',
        en: 'HTTP/2 shares one ordered TCP byte stream, so one dropped packet stalls every concurrent stream (TCP HOL). QUIC delivers independent streams over UDP so loss on asset A never blocks asset B.',
      },
    },
    {
      id: 'sd-f1n-q2',
      question: {
        vi: 'Bạn đang xây giao diện streaming token cho trợ lý AI (server đẩy chữ liên tục, user chỉ gửi 1 POST ban đầu). Nên chọn SSE hay WebSockets?',
        en: 'You are building LLM token streaming where the server emits chunks continuously after one user prompt. SSE or WebSockets?',
      },
      answer: {
        vi: '**SSE** (`text/event-stream`): chạy trên HTTP/2–3 thường, xuyên tường lửa và CDN dễ, tự động reconnect kèm `Last-Event-ID`, và không cần giữ registry routing song công phức tạp như WebSockets.',
        en: '**SSE** (`text/event-stream`): runs over plain HTTP/2–3, traverses proxies cleanly, reconnects natively via `Last-Event-ID`, and avoids WebSocket stateful routing overhead.',
      },
    },
    {
      id: 'sd-f1n-q3',
      question: {
        vi: 'Vì sao TLS 1.2 + TCP lạnh tốn `3 RTT` còn TLS 1.3 + TCP lạnh chỉ tốn `2 RTT` trước request đầu tiên?',
        en: 'Why does a cold TCP + TLS 1.2 handshake require `3 RTT` while TCP + TLS 1.3 needs only `2 RTT`?',
      },
      answer: {
        vi: 'TCP luôn tốn `1 RTT`. TLS 1.2 phải chờ server trả chứng chỉ và danh sách cipher xong mới gửi khóa trao đổi ở vòng thứ 2 (`2 RTT`), còn TLS 1.3 gửi sẵn key share (`ECDHE`) ngay trong `ClientHello` đầu tiên (`1 RTT`).',
        en: 'TCP takes `1 RTT`. TLS 1.2 waits for server parameters before sending key exchange in a second round (`2 RTT`), while TLS 1.3 speculatively sends ECDHE key shares in `ClientHello` (`1 RTT`).',
      },
    },
    {
      id: 'sd-f1n-q4',
      question: {
        vi: 'Mặt trái lớn nhất khi đưa gRPC (HTTP/2) qua một L4 Load Balancer TCP cho microservices nội bộ là gì?',
        en: 'What breaks when you put gRPC (HTTP/2) behind a plain L4 TCP Load Balancer during horizontal autoscaling?',
      },
      answer: {
        vi: 'L4 chỉ chia tải **lúc mở kết nối TCP**, nên hàng nghìn RPC trên cùng kết nối HTTP/2 bền vững sẽ bị ghim vào các pod cũ, còn pod mới thêm vào ngồi chơi không có tải. Phải dùng **L7 LB (Envoy)** hoặc client-side LB.',
        en: 'L4 balances per TCP socket, not per RPC — thousands of multiplexed HTTP/2 calls stay pinned to old pods while newly scaled replicas sit idle. Use an L7 proxy (Envoy) or client-side load balancing.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'High Performance Browser Networking (HPBN)',
      authorOrSource: 'Ilya Grigorik (O’Reilly)',
      kind: 'book',
      url: 'https://hpbn.co/',
      sectionHint: {
        vi: 'Ch. 2 (TCP), Ch. 4 (TLS), Ch. 11–12 (HTTP/1.1 & HTTP/2), Ch. 16–17 (SSE & WebSockets)',
        en: 'Ch. 2 (TCP), Ch. 4 (TLS), Ch. 11–12 (HTTP/1.1 & HTTP/2), Ch. 16–17 (SSE & WebSockets)',
      },
      whyRead: {
        vi: 'Bóc tách tường tận cơ chế `initcwnd`, Head-of-Line blocking, TLS session tickets và so sánh định lượng SSE vs WebSockets — cuốn sách chuẩn mực nhất về vật lý mạng web.',
        en: 'The definitive book explaining TCP `initcwnd`, HOL blocking, TLS session resumption, and quantitative SSE vs WebSocket framing overhead.',
      },
      estimatedTime: '2–3 hrs (selected chapters)',
      level: 'core',
    },
    {
      title: 'MDN Web Docs — HTTP Guide & Caching',
      authorOrSource: 'Mozilla Developer Network',
      kind: 'docs',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
      sectionHint: {
        vi: 'Mục HTTP Caching, Connection Management & HTTP/2–3 overview',
        en: 'HTTP Caching, Connection Management, and HTTP/2–3 overview',
      },
      whyRead: {
        vi: 'Nắm chuẩn header `Cache-Control`, `ETag`, `Vary`, `stale-while-revalidate` và status code (`304`, `409`, `429`, `503`) thường dùng trong thiết kế API phỏng vấn.',
        en: 'Authoritative reference for `Cache-Control`, `ETag`, `Vary`, `stale-while-revalidate`, and status-code semantics (`304`, `409`, `429`, `503`).',
      },
      estimatedTime: '30 min',
      level: 'reference',
    },
    {
      title: 'gRPC — Introduction & Core Concepts',
      authorOrSource: 'gRPC Project / CNCF',
      kind: 'docs',
      url: 'https://grpc.io/docs/what-is-grpc/introduction/',
      sectionHint: {
        vi: 'Đọc phần 4 kiểu RPC (Unary, Server/Client/Bi-di Streaming) và Protobuf framing',
        en: 'Read the 4 RPC service patterns (Unary, Server/Client/Bi-di Streaming) and Protobuf overview',
      },
      whyRead: {
        vi: 'Hiểu rõ vì sao Protobuf + HTTP/2 multiplexing + deadline propagation trở thành xương sống giao tiếp nội bộ giữa microservices.',
        en: 'See why Protobuf contracts, HTTP/2 multiplexing, and native deadline propagation dominate service-to-service RPC.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'MDN Web Docs — WebSockets API',
      authorOrSource: 'Mozilla Developer Network',
      kind: 'docs',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API',
      sectionHint: {
        vi: 'Đọc luồng HTTP `101 Switching Protocols`, ping/pong heartbeat & close frames',
        en: 'Focus on the HTTP `101 Switching Protocols` upgrade handshake and framing lifecycle',
      },
      whyRead: {
        vi: 'Nắm chính xác chi phí nâng cấp kết nối, duy trì socket dài hạn và cách phát hiện half-open TCP socket khi thiết kế chat/collaboration.',
        en: 'Learn the exact upgrade mechanics, persistent frame format, and heartbeat design needed for stateful chat gateways.',
      },
      estimatedTime: '15 min',
      level: 'reference',
    },
  ],
  resourceIds: ['sd-mdn-http', 'sd-grpc-intro', 'sd-mdn-websockets', 'sd-mdn-sse'],
};
