import type { FoundationTopic } from '@/content/schema';

export const networkingTlsProxies: FoundationTopic = {
  id: 'devops-f-networking-tls',
  order: 2,
  readMinutes: 24,
  shortTitle: {
    vi: 'Mạng, TLS & Reverse Proxy',
    en: 'Networking, TLS & Proxies',
  },
  badge: {
    vi: 'Nền tảng 02 · Networking',
    en: 'Foundation 02 · Networking',
  },
  title: {
    vi: 'Mạng Thực chiến cho DevOps: DNS, TCP Sockets, TLS 1.3 & Reverse Proxy Nginx',
    en: 'Operational Networking: DNS, TCP Sockets, TLS 1.3 & Reverse Proxy Architecture',
  },
  summary: {
    vi: 'Tách lỗi mạng theo từng chặng từ phân giải DNS/TTL, trạng thái TCP (`SYN_SENT`, `TIME_WAIT`, `CLOSE_WAIT`), bắt tay TLS 1.3/chuỗi chứng chỉ X.509 đến cấu hình reverse proxy L7 Nginx với keep-alive, health check và rate limiting.',
    en: 'Diagnose production traffic layer by layer across DNS TTLs, TCP socket states (`SYN_SENT`, `TIME_WAIT`, `CLOSE_WAIT`), TLS 1.3 and X.509 chains, and L7 Nginx reverse-proxy pooling, health checks, and throttling.',
  },
  whyItMatters: {
    vi: 'Phần lớn sự cố production nghiêm trọng xuất hiện ở biên mạng dưới dạng `502 Bad Gateway`, `504 Gateway Timeout`, hoặc chứng chỉ hết hạn làm tê liệt toàn bộ khách hàng. Nắm rõ từng tầng giúp bạn phân biệt ngay lỗi DNS, firewall drop, cạn port nội bộ hay app crash.',
    en: 'A disproportionate share of Sev-1 outages surface at the network edge as `502 Bad Gateway`, `504 Gateway Timeout`, or expired certificates. Knowing every layer tells you instantly whether a fault is stale DNS, a dropped SYN, socket exhaustion, or an application crash.',
  },
  concepts: [
    {
      heading: {
        vi: 'DNS, TTL & Cắt Chuyển Không Gián Đoạn',
        en: 'DNS Resolution, TTLs & Zero-Downtime Cutovers',
      },
      explanation: {
        vi: 'Mỗi domain đi qua bộ đệm OS → recursive resolver → authoritative nameserver. Bản ghi `A`/`AAAA` ánh xạ sang IP, `CNAME` tạo alias (không đặt ở apex trừ khi DNS hỗ trợ flattening/ALIAS), và `TXT` phục vụ xác thực ACME TLS hay SPF/DKIM.',
        en: 'Queries flow through OS caches → recursive resolvers → authoritative nameservers. `A`/`AAAA` map to IPs, `CNAME` aliases names (disallowed at zone apex without flattening), and `TXT` backs ACME TLS challenges and mail authentication.',
      },
      bullets: [
        {
          vi: 'Chiến lược hạ TTL trước khi migrate: Hạ TTL từ `3600s` xuống `60s` **trước ít nhất 1 ngày** để mọi cache cũ hết hạn sạch trước giờ đổi IP.',
          en: 'Lower TTLs ahead of cutovers: drop TTL from `3600s` to `60s` at least 24 hours prior so stubborn recursive caches drain before you swap IPs.',
        },
        {
          vi: 'So sánh resolver bằng `dig`: Chạy `dig @1.1.1.1 api.example.com` và `dig @ns1.example.com api.example.com` để tách lỗi cấu hình authoritative khỏi lỗi cache địa phương.',
          en: 'Compare resolvers directly: query both `dig @1.1.1.1` and the authoritative NS (`dig @ns1...`) to isolate propagation lag from misconfigured records.',
        },
        {
          vi: 'Negative caching: Ngay cả kết quả `NXDOMAIN` cũng bị cache theo trường `SOA MINIMUM`, nên gõ nhầm hostname lúc deploy có thể kẹt vài phút sau khi sửa.',
          en: 'Mind negative caching: `NXDOMAIN` responses stay cached per the zone `SOA` minimum TTL, so hitting a new hostname before DNS exists can stall clients for minutes.',
        },
      ],
    },
    {
      heading: {
        vi: 'Đọc Trạng thái TCP Socket (`ss`) để Chẩn đoán `502`/`504`',
        en: 'Reading TCP Socket States (`ss`) to Diagnose `502`/`504`',
      },
      explanation: {
        vi: 'Mỗi kết nối TCP đi qua máy trạng thái hữu hạn. Nhìn nhanh số lượng socket theo từng trạng thái qua `ss -s` cho biết vấn đề nằm ở firewall, độ trễ backend hay rò rỉ socket trong code.',
        en: 'Every TCP flow walks a finite kernel state machine. Checking live socket counts with `ss -s` reveals immediately whether trouble comes from firewall drops, slow upstreams, or leaked descriptors.',
      },
      bullets: [
        {
          vi: 'Nhiều `SYN_SENT`: Gói tin ra ngoài không nhận phản hồi — nghi ngờ Security Group/firewall drop im lặng, NAT cạn hoặc route table thiếu đường về.',
          en: 'Spike in `SYN_SENT`: outbound packets never get replies — suspect silent firewall/SG drops, exhausted NAT ports, or missing return routes.',
        },
        {
          vi: 'Nhiều `CLOSE_WAIT`: Phía remote đã đóng kết nối nhưng **app local quên gọi `close()`** — bug rò rỉ connection pool trong code ứng dụng, không phải lỗi mạng!',
          en: 'Growing `CLOSE_WAIT`: the peer closed the socket, yet **your app forgot to call `close()`** — a classic connection-leak bug in application code.',
        },
        {
          vi: 'Quá nhiều `TIME_WAIT`: Proxy mở–đóng hàng nghìn kết nối TCP ngắn hạn mỗi giây tới backend. Giải pháp chuẩn là bật **HTTP/1.1 `keepalive`** upstream thay vì chỉnh bừa `tcp_tw_recycle` (đã bị gỡ trên kernel mới).',
          en: 'Excessive `TIME_WAIT`: short-lived proxy→backend sockets churning every second. Fix it properly with **HTTP `keepalive` upstream pools**, not deprecated kernel hacks.',
        },
      ],
    },
    {
      heading: {
        vi: 'TLS 1.3, Chuỗi Chứng chỉ X.509 & Tự động Gia hạn',
        en: 'TLS 1.3, X.509 Certificate Chains & Automated Renewal',
      },
      explanation: {
        vi: 'TLS xác thực máy chủ qua chuỗi `Leaf Cert → Intermediate CA → Root CA` (đã cài sẵn trong trust store hệ điều hành). TLS 1.3 bỏ RSA tĩnh, bắt buộc ECDHE forward secrecy và giảm handshake lạnh từ 2 RTT (TLS 1.2) xuống **1 RTT**.',
        en: 'TLS authenticates servers through `Leaf Cert → Intermediate CA → Root CA`. TLS 1.3 drops static RSA key exchange, mandates ECDHE forward secrecy, and trims cold handshakes from 2 RTT (TLS 1.2) down to **1 RTT**.',
      },
      bullets: [
        {
          vi: 'Lỗi thiếu Intermediate CA: Trình duyệt thường tự tải intermediate nên không thấy lỗi, nhưng `curl`, Python hay Go microservice lại fail ngay — luôn xuất **fullchain.pem** trên Nginx.',
          en: 'Missing intermediate chain: browsers mask missing intermediates via AIA fetching, while `curl`, Go, and Python clients reject them immediately — always serve `fullchain.pem`.',
        },
        {
          vi: 'SNI & Virtual Hosting: Client gửi tên miền đích ở bản tin `ClientHello` không mã hóa (SNI) giúp 1 IP cổng 443 phục vụ hàng trăm chứng chỉ khác nhau.',
          en: 'SNI enables multi-tenant TLS: clients send the target hostname inside `ClientHello` so one IP on port 443 can select the right certificate dynamically.',
        },
        {
          vi: 'Giám sát hạn cert tự động: Gia hạn Let’s Encrypt/ACM tự động trước 30 ngày và đặt Prometheus alert **≤ 14 ngày (warning)** / **≤ 7 ngày (page)** kèm test reload Nginx định kỳ.',
          en: 'Automate cert rotation with ACME/cert-manager at 30 days left and alert at **≤ 14 days (ticket)** and **≤ 7 days (page)** so silent cron failures never cause outages.',
        },
      ],
    },
    {
      heading: {
        vi: 'L4 vs L7 Reverse Proxy & Quản lý Timeout Nhất quán',
        en: 'L4 vs L7 Reverse Proxies & Aligned Timeout Budgets',
      },
      explanation: {
        vi: 'L4 proxy (TCP/UDP, ví dụ AWS NLB) chuyển gói siêu nhanh không đọc HTTP. L7 proxy (Nginx, Envoy, ALB) giải mã HTTP để định tuyến theo path, gắn `X-Forwarded-*`, giới hạn tốc độ và loại backend lỗi bằng health check.',
        en: 'L4 proxies (e.g., AWS NLB) forward raw TCP/UDP at minimal latency. L7 proxies (Nginx, Envoy, ALB) terminate HTTP to route by path, emit `X-Forwarded-*` headers, rate-limit bursts, and evict unhealthy upstreams.',
      },
      bullets: [
        {
          vi: 'Thứ tự timeout chuẩn (ngoài → trong): **LB idle timeout ≥ Nginx proxy_read_timeout > App request timeout > DB query timeout** — nếu đảo ngược sẽ sinh `502` ngẫu nhiên do race condition đóng socket.',
          en: 'Align timeouts outer-to-inner: **LB idle ≥ Proxy read timeout > App deadline > DB query timeout**. Reversing this ordering produces phantom `502`s when an idle socket closes mid-request.',
        },
        {
          vi: '`502` vs `504` tại Nginx: `502` nghĩa là upstream từ chối kết nối, crash hoặc gửi header HTTP hỏng; `504` nghĩa là đã kết nối thành công nhưng backend xử lý vượt `proxy_read_timeout`.',
          en: 'Separate `502` from `504`: `502` means upstream refused, died, or returned malformed headers; `504` means TCP connected, yet the backend exceeded `proxy_read_timeout`.',
        },
        {
          vi: 'Luôn dùng `proxy_set_header Connection ""` khi bật `keepalive`: Nếu quên xóa header `Connection: close` mặc định ở HTTP/1.0 của Nginx, pool keep-alive hoàn toàn vô tác dụng!',
          en: 'Always clear `Connection` when pooling: Nginx defaults to HTTP/1.0 with `Connection: close`; omit `proxy_http_version 1.1` + `proxy_set_header Connection ""` and your `keepalive` pool silently disables itself.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Chẩn đoán lỗi truy cập dịch vụ luôn đi theo thứ tự **`DNS → TCP → TLS → HTTP`** bằng `dig`, `nc -zv`, `openssl s_client` và `curl -w`.',
      en: 'Debug reachability strictly bottom-up: **`DNS → TCP → TLS → HTTP`** using `dig`, `nc -zv`, `openssl s_client`, and `curl -w`.',
    },
    {
      vi: 'Không bao giờ chạy `nginx -s reload` mà chưa chạy **`nginx -t`** trước trong cùng lệnh `&&` để tránh cấu hình lỗi đánh sập tiến trình quản lý.',
      en: 'Always gate reloads with **`nginx -t && nginx -s reload`** — never push untested proxy syntax onto a live ingress node.',
    },
    {
      vi: 'Chứng chỉ TLS phải được giám sát bằng **blackbox probe thực tế từ bên ngoài** (kiểm tra ngày hết hạn qua socket TCP 443), không chỉ tin log của cron gia hạn.',
      en: 'Monitor certificate expiry via **external blackbox probes hitting port 443**, never trusting renewal cron logs alone — a forgotten reload keeps serving the old cert.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Mã Lỗi / Trạng thái', en: 'Error / Socket Signal' },
      { vi: 'Tầng Gốc', en: 'Likely Layer' },
      { vi: 'Hướng Kiểm tra Đầu tiên', en: 'First Triage Action' },
    ],
    rows: [
      {
        label: 'HTTP 502 Bad Gateway',
        metric: 'Upstream closed/refused',
        note: {
          vi: 'Backend crash, sai port upstream hoặc LB đóng keep-alive sớm hơn Nginx.',
          en: 'Backend crashed, wrong upstream port, or keep-alive idle mismatch.',
        },
      },
      {
        label: 'HTTP 504 Gateway Timeout',
        metric: 'Read timeout exceeded',
        note: {
          vi: 'Truy vấn DB khóa/chậm, thread pool cạn hoặc deadline ngoài ngắn hơn trong.',
          en: 'Slow/locked DB query, saturated worker pool, or tight proxy timeout.',
        },
      },
      {
        label: 'TLS `unable to verify leaf`',
        metric: 'X.509 Chain',
        note: {
          vi: 'Nginx thiếu intermediate cert — đổi sang `fullchain.pem` và reload.',
          en: 'Missing intermediate cert on server — serve `fullchain.pem` and reload.',
        },
      },
      {
        label: 'High `CLOSE_WAIT`',
        metric: 'Local App Process',
        note: {
          vi: 'Ứng dụng không đóng response/socket sau khi remote đã FIN.',
          en: 'Application failed to close sockets after peer sent FIN.',
        },
      },
      {
        label: 'High `SYN_SENT`',
        metric: 'L3/L4 Firewall / Route',
        note: {
          vi: 'Kiểm tra SG, NACL, Route Table, NAT Gateway và `tcpdump`.',
          en: 'Verify Security Group, NACL, route table, NAT GW, and `tcpdump`.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Tách độ trễ DNS / TCP / TLS / TTFB & kiểm tra chứng chỉ thực tế',
        en: 'Layer-by-layer curl timing breakdown and live X.509 inspection',
      },
      complexity: '1 round trip diagnostic',
      code: `# 1. Measure DNS, TCP connect, TLS handshake, and TTFB separately
curl -sS -o /dev/null \\
  -w "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s code=%{http_code}\\n" \\
  https://api.example.com/healthz

# 2. Check TLS chain and exact expiration date served on port 443
echo | openssl s_client -servername api.example.com -connect api.example.com:443 2>/dev/null \\
  | openssl x509 -noout -dates -subject -issuer

# 3. Inspect live TCP state summary on the host
ss -s && ss -tan state close-wait | head -n 15`,
      explanation: {
        vi: 'Chênh lệch giữa `time_connect` và `time_appconnect` cho thấy chi phí TLS; `time_starttransfer` trừ `time_appconnect` chính là thời gian backend xử lý thực.',
        en: '`time_appconnect - time_connect` isolates TLS cost; `time_starttransfer - time_appconnect` exposes true upstream app latency.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Chỉnh `proxy_next_upstream` retry cả request `POST /payments` khi timeout `504` — gây trừ tiền hai lần nếu API backend không idempotent!',
      en: 'Enabling `proxy_next_upstream` retries for non-idempotent `POST` requests causes duplicate charges or writes on `504` timeouts.',
    },
    {
      vi: 'Đặt `keepalive_timeout` trên ALB (60s) bằng hoặc thấp hơn Nginx (65s) tạo race condition: ALB đóng socket đúng lúc Nginx đẩy request → lỗi `502` rải rác khó tái lập.',
      en: 'Setting ALB idle timeout lower than Nginx upstream keep-alive triggers intermittent `502` races when the upstream closes a pooled socket mid-write.',
    },
    {
      vi: 'Tin tưởng header `X-Forwarded-For` thô do client gửi trực tiếp lên Nginx mà không ghi đè/dùng `set_real_ip_from` → kẻ tấn công giả mạo IP để qua mặt rate limit.',
      en: 'Trusting raw `X-Forwarded-For` headers from untrusted clients without `set_real_ip_from` lets attackers spoof IPs and bypass rate limits.',
    },
    {
      vi: 'Chỉ gia hạn cert trong cron mà quên hook `--deploy-hook "systemctl reload nginx"` khiến file trên đĩa mới tinh nhưng RAM Nginx vẫn trả chứng chỉ cũ đã hết hạn.',
      en: 'Renewing certificates on disk without a post-renewal reload hook leaves Nginx serving the stale expired certificate from memory.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f2-q1',
      question: {
        vi: 'Tại sao một website TLS hoạt động bình thường trên Chrome nhưng `curl` trong pod Linux lại báo `unable to get local issuer certificate`?',
        en: 'Why can a TLS endpoint work fine in Chrome yet fail inside `curl` or a Go container with `unable to get local issuer certificate`?',
      },
      answer: {
        vi: 'Server chỉ trả leaf cert mà thiếu **intermediate CA cert**. Trình duyệt tự tải intermediate qua AIA hoặc cache sẵn từ trang khác, còn client CLI/runtime chỉ tin chuỗi cert server gửi trực tiếp — hãy phục vụ `fullchain.pem`.',
        en: 'The server sends only its leaf cert without the **intermediate CA**. Browsers mask this via AIA fetching or caching, while CLI clients validate strictly — configure `fullchain.pem` on the proxy.',
      },
    },
    {
      id: 'do-f2-q2',
      question: {
        vi: 'Trên Nginx reverse proxy, bạn thấy `502` tăng nhẹ rải rác ngay sau khi bật `keepalive 32` trong block `upstream`. Hai dòng cấu hình nào thường bị thiếu hoặc sai?',
        en: 'Right after adding `keepalive 32` to an Nginx `upstream`, you notice occasional `502`s and unused pooled sockets. Which settings usually fix both?',
      },
      answer: {
        vi: 'Thêm `proxy_http_version 1.1;` cùng `proxy_set_header Connection "";` để Nginx giữ kết nối thật, đồng thời đảm bảo `keepalive_timeout` của upstream **lớn hơn** timeout giữ kết nối rảnh của Nginx.',
        en: 'Add `proxy_http_version 1.1;` and `proxy_set_header Connection "";` to actually pool sockets, and ensure the upstream keep-alive idle timeout **exceeds** Nginx’s idle timeout.',
      },
    },
    {
      id: 'do-f2-q3',
      question: {
        vi: 'Số socket ở trạng thái `CLOSE_WAIT` trên máy chủ ứng dụng tăng vọt lên 4.000 và không giảm. Nên báo đội mạng sửa firewall hay kiểm tra code app?',
        en: '`CLOSE_WAIT` sockets climb past 4,000 on an app host and never drop. Is this a firewall issue or an application bug?',
      },
      answer: {
        vi: 'Gần như chắc chắn là **lỗi code ứng dụng**: phía remote đã gửi `FIN` đóng kết nối, kernel chờ chính process local gọi `close()` (ví dụ quên đóng HTTP response body trong Go/Java/Python).',
        en: 'An **application bug**: the peer already sent `FIN`, and the kernel is waiting for the local process to call `close()` (for example, leaking unclosed HTTP response bodies).',
      },
    },
    {
      id: 'do-f2-q4',
      question: {
        vi: 'Bạn cần đổi IP bản ghi `A` của domain chính (`TTL = 3600s`) sang cụm cloud mới với ít gián đoạn nhất. Thực hiện trình tự nào?',
        en: 'You need to migrate an apex `A` record (`TTL = 3600s`) to a new cloud load balancer with minimal downtime. What sequence do you follow?',
      },
      answer: {
        vi: 'Hạ TTL xuống `60s` **trước >= 24–48 giờ** để cache cũ hết hạn; chạy song song cả 2 backend chấp nhận traffic; đổi bản ghi `A` sang IP mới và theo dõi log cả cụm cũ/mới; ổn định rồi mới tăng TTL lại và tắt cụm cũ.',
        en: 'Lower TTL to `60s` **24–48 hours ahead**, keep both old and new origins live in parallel, flip the `A` record, monitor traffic draining off the old origin, then restore TTL and decommission.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Cloudflare Learning Center — What is DNS?',
      authorOrSource: 'Cloudflare',
      kind: 'docs',
      url: 'https://www.cloudflare.com/learning/dns/what-is-dns/',
      sectionHint: {
        vi: 'Đọc kỹ luồng recursive resolver, TTL và bản ghi CNAME/TXT',
        en: 'Focus on recursive lookup steps, TTL caching, and record types',
      },
      whyRead: {
        vi: 'Giải thích mạch lạc nền tảng DNS để không còn lúng túng khi debug sự cố truyền tải domain hay cutover IP.',
        en: 'Builds crystal-clear DNS intuition for cutovers, ACME challenges, and propagation troubleshooting.',
      },
      estimatedTime: '12 min',
      level: 'core',
    },
    {
      title: 'MDN Web Docs — Transport Layer Security (TLS)',
      authorOrSource: 'Mozilla Developer Network',
      kind: 'docs',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security',
      sectionHint: {
        vi: 'Tập trung chuỗi tin cậy X.509, bắt tay TLS 1.3 và forward secrecy',
        en: 'Study X.509 certificate trust chains, TLS 1.3 handshakes, and PFS',
      },
      whyRead: {
        vi: 'Giúp hiểu chính xác tại sao TLS 1.3 nhanh hơn, an toàn hơn và cách phát hiện chuỗi cert thiếu intermediate.',
        en: 'Explains why TLS 1.3 is both faster and safer and how certificate validation actually works on the wire.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'NGINX Documentation — HTTP Load Balancing & Reverse Proxy',
      authorOrSource: 'nginx.org',
      kind: 'docs',
      url: 'https://nginx.org/en/docs/http/load_balancing.html',
      sectionHint: {
        vi: 'Xem `least_conn`, `max_fails`, `fail_timeout` và module `ngx_http_upstream_module`',
        en: 'Review `least_conn`, `max_fails`, `fail_timeout`, and `keepalive`',
      },
      whyRead: {
        vi: 'Tài liệu gốc gọn, chính xác từng directive bạn sẽ dùng trong cấu hình production hằng ngày.',
        en: 'Concise authoritative syntax for the exact directives used in real production edge configs.',
      },
      estimatedTime: '15 min',
      level: 'reference',
    },
  ],
  resourceIds: ['do-cloudflare-dns', 'do-mdn-tls', 'do-nginx-docs', 'do-haproxy-docs', 'do-wireshark-docs'],
};
