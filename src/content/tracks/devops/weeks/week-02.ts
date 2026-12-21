import { defineWeek, type LabLesson } from '@/content/schema';

export const week02 = defineWeek<LabLesson>({
  week: 2,
  phase: 1,
  title: {
    vi: 'Mạng máy tính, DNS, TLS & Reverse Proxy (Nginx / Failover)',
    en: 'Networking, DNS, TLS & Reverse Proxies — Troubleshooting & Nginx Hardening',
  },
  subtitle: {
    vi: 'Hiểu sâu phân giải DNS/TTL, vòng đời socket TCP (`TIME_WAIT`), chuỗi chứng chỉ TLS 1.3, rate limiting trên Nginx và failover L4/L7.',
    en: 'Debug DNS TTLs, TCP socket states (`TIME_WAIT`), TLS 1.3 X.509 chains, Nginx reverse proxies, rate limits, and active upstream failover.',
  },
  shortLabel: {
    vi: 'Mạng, DNS & TLS',
    en: 'Net, DNS & TLS',
  },
  topicKey: 'Networking',
  lessonTopic: 'Networking, DNS, TLS & Reverse Proxies',
  focusPatterns: ['DNS Resolution & TTL', 'TCP State Hygiene', 'TLS 1.3 Chain Verification', 'L7 Reverse Proxy & Failover'],
  prerequisites: [1],
  mindmap: { cx: 220, y: 130 },
  resourceIds: [
    'do-cloudflare-dns',
    'do-mdn-tls',
    'do-nginx-docs',
    'do-haproxy-docs',
    'do-wireshark-docs',
    'do-postmortems-gh',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: Chuỗi sự cố sập toàn bộ API vì chứng chỉ TLS hết hạn & thiếu Intermediate CA',
      en: 'Postmortem: Cascading API Outage from Expired TLS Cert & Missing Intermediate CA',
    },
    category: 'Postmortem',
    durationMinutes: 20,
    keyPoints: [
      {
        vi: 'Nguyên nhân gốc rễ: script gia hạn Let’s Encrypt chạy xong trên node 1 nhưng thiếu `nginx -s reload` và chưa đồng bộ fullchain sang node 2, đồng thời alert monitor chỉ kiểm tra ICMP/HTTP thay vì HTTPS cert expiry.',
        en: 'Root cause: cert renewal succeeded on node 1 without reloading Nginx or syncing `fullchain.pem` to node 2, while uptime checks missed TLS expiration.',
      },
      {
        vi: 'Dấu hiệu dễ nhầm: trình duyệt desktop vẫn vào được nhờ intermediate CA cache, nhưng client mobile/Go/curl báo `x509: certificate signed by unknown authority` ngay khi chỉ phục vụ leaf cert.',
        en: 'Subtle trap: browsers masked a missing intermediate cert via AIA caching, while mobile apps and Go/curl clients failed TLS verification immediately.',
      },
      {
        vi: 'Phản ứng nhanh: verify chuỗi thật từ mạng ngoài bằng `openssl s_client -connect host:443 -servername host`, nạp `fullchain.pem`, chạy `nginx -t && nginx -s reload` (zero downtime).',
        en: 'Rapid triage: inspect the live chain with `openssl s_client -servername`, swap in `fullchain.pem`, then run `nginx -t && nginx -s reload` cleanly.',
      },
      {
        vi: 'Khóa chặn vĩnh viễn: tự động hóa gia hạn (certbot/cert-manager), chạy synthetic TLS expiry probe cảnh báo ở mốc `< 21 ngày` và `< 7 ngày`.',
        en: 'Permanent fix: automate renewals (certbot/cert-manager) and fire synthetic expiration alerts at `< 21 days` and `< 7 days`.',
      },
    ],
    interviewPrompt: {
      vi: 'Một dịch vụ HTTPS bỗng nhiên hoạt động trên Chrome nhưng mọi microservice Go/Python gọi vào đều báo lỗi xác thực chứng chỉ. Nguyên nhân khả dĩ nhất là gì và bạn chứng minh bằng lệnh nào?',
      en: 'An HTTPS endpoint suddenly works in Chrome yet every Go/Python service calling it fails TLS verification. What is the likeliest cause, and which command proves it?',
    },
    resourceIds: ['do-mdn-tls', 'do-nginx-docs', 'do-wireshark-docs', 'do-postmortems-gh'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 'do-networking-tls',
    mentalModel: {
      vi: 'Mỗi sự cố mạng production đều rơi vào một trong 4 tầng nối tiếp: (1) **DNS** (`dig +trace`, record A/CNAME/TXT, TTL cache âm/dương), (2) **TCP Transport** (`SYN → SYN-ACK → ACK`, `TIME_WAIT`, port exhaustion, MTU/retransmission), (3) **TLS & X.509** (SNI, `fullchain.pem`, TLS 1.3 1-RTT, ngày hết hạn), và (4) **L7 Reverse Proxy** (Nginx `upstream keepalive`, `proxy_next_upstream`, timeout tách bạch connect/read/send và rate limiting `limit_req`).',
      en: 'Every production network incident lands inside one of four sequential layers: (1) **DNS** (`dig +trace`, A/CNAME/TXT records, positive/negative TTL caching), (2) **TCP Transport** (3-way handshake, `TIME_WAIT`, ephemeral ports, retransmissions), (3) **TLS & X.509** (SNI, `fullchain.pem`, TLS 1.3 1-RTT, expiration dates), and (4) **L7 Reverse Proxy** (Nginx upstream keep-alive, `proxy_next_upstream`, distinct timeouts, and `limit_req`).',
    },
    analogy: {
      vi: 'DNS giống danh bạ bưu điện tra địa chỉ, TCP giống bắt tay điện thoại xác nhận hai đầu nghe rõ và giữ máy, TLS giống hộ chiếu đóng dấu mộc ngân hàng kèm kênh nói chuyện mã hóa mật khẩu, còn Nginx là quầy lễ tân phân phối khách vào đúng phòng đang rảnh và chặn kẻ gọi dồn dập (rate limit).',
      en: 'DNS is the address book, TCP is dialing and confirming the line stays open, TLS is verifying a notary-stamped passport before switching to encrypted speech, and Nginx is the front desk routing guests to healthy rooms while throttling abusive callers.',
    },
    diagramCaption: {
      vi: 'Đường đi gói tin qua biên mạng: Client phân giải DNS (cache TTL), bắt tay TCP + TLS 1.3 tại Nginx Edge (kiểm tra SNI/X.509), áp `limit_req` rồi tái sử dụng HTTP keep-alive sang pool upstream Blue/Green có health check.',
      en: 'Packet path across the edge: DNS resolution (TTL cached), TCP + TLS 1.3 termination at Nginx (SNI/X.509), `limit_req` shaping, and keep-alive forwarding into health-checked blue/green upstreams.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Cần đổi IP origin hoặc cắt chuyển CDN mà không gây downtime cho người dùng cũ',
          en: 'Migrating origin IPs or DNS records with zero client-facing downtime',
        },
        pattern: 'DNS Resolution & TTL',
        complexity: 'TTL 60s → cutover',
        why: {
          vi: 'Hạ TTL xuống `60s` trước 24–48 giờ để resolver hết cache cũ kịp thời khi đổi bản ghi.',
          en: 'Lower TTL to `60s` well ahead of migration so resolvers expire stale entries cleanly during cutover.',
        },
      },
      {
        signal: {
          vi: 'Nginx/app báo `Cannot assign requested address` hoặc hàng chục nghìn socket `TIME_WAIT`',
          en: 'Proxy throws `Cannot assign requested address` with massive `TIME_WAIT` counts',
        },
        pattern: 'TCP State Hygiene',
        complexity: 'keepalive · ss -tan',
        why: {
          vi: 'Bật HTTP `keepalive` tới upstream giảm số kết nối TCP tạo/đóng liên tục và tránh cạn ephemeral ports.',
          en: 'Enable upstream HTTP keep-alive pooling to stop churning TCP sockets and exhausting ephemeral ports.',
        },
      },
      {
        signal: {
          vi: 'Client CLI/mobile báo lỗi certificate dù trình duyệt vẫn truy cập bình thường',
          en: 'CLI or mobile clients reject HTTPS certificates that browsers accept',
        },
        pattern: 'TLS 1.3 Chain Verification',
        complexity: 'openssl s_client',
        why: {
          vi: 'Phục vụ đầy đủ `fullchain.pem` (leaf + intermediate CA) và kiểm định bằng `openssl s_client`.',
          en: 'Serve `fullchain.pem` (leaf + intermediates) and audit live handshakes with `openssl s_client`.',
        },
      },
      {
        signal: {
          vi: 'Một backend chậm/chết kéo theo lỗi 502/504 lan sang toàn bộ user hoặc bot quét API',
          en: 'A single slow backend triggers site-wide 502/504s or scraping bursts',
        },
        pattern: 'L7 Reverse Proxy & Failover',
        complexity: 'limit_req · max_fails',
        why: {
          vi: 'Cô lập timeout, bật passive/active failover giữa upstreams và giới hạn tốc độ theo IP/key.',
          en: 'Set tight connect/read timeouts, configure upstream failover, and throttle abusive clients with `limit_req`.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Cấu hình Nginx Reverse Proxy Production (TLS 1.3 + Keep-Alive + Rate Limit)',
        en: 'Production Nginx Reverse Proxy Skeleton (TLS 1.3 + Keep-Alive + Rate Limit)',
      },
      code: `limit_req_zone $binary_remote_addr zone=api_limit:10m rate=20r/s;

upstream api_pool {
    least_conn;
    server 10.0.1.10:8080 max_fails=2 fail_timeout=10s;
    server 10.0.1.11:8080 max_fails=2 fail_timeout=10s;
    keepalive 32;
}

server {
    listen 443 ssl http2;
    server_name api.example.com;

    ssl_certificate     /etc/nginx/tls/fullchain.pem;
    ssl_certificate_key /etc/nginx/tls/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;

    location /api/ {
        limit_req zone=api_limit burst=40 nodelay;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 2s;
        proxy_read_timeout 15s;
        proxy_next_upstream error timeout http_502 http_503;
        proxy_pass http://api_pool;
    }
}`,
    },
    dryRun: {
      input: 'Incident: "Random 502 Bad Gateway at peak traffic (~5% of POST /checkout)"',
      steps: [
        {
          vi: 'Đọc `nginx/error.log`: xuất hiện `upstream prematurely closed connection while reading response header from upstream` và `no live upstreams`.',
          en: 'Inspect `nginx/error.log`: spots `upstream prematurely closed connection` and occasional `no live upstreams` messages.',
        },
        {
          vi: 'Chạy `ss -s` và `ss -tan | awk "{print $1}" | sort | uniq -c`: thấy `TIME_WAIT` lên tới 28,000 do thiếu `proxy_http_version 1.1; proxy_set_header Connection "";`.',
          en: 'Run `ss -s` and socket state tally: 28,000 `TIME_WAIT` sockets reveal Nginx lacks upstream HTTP/1.1 keep-alive pooling.',
        },
        {
          vi: 'Bật keep-alive (`keepalive 32;`), đối chiếu `keepalive_timeout` của upstream lớn hơn Nginx để tránh race condition đóng kết nối, và bỏ retry `proxy_next_upstream` trên request POST không idempotent.',
          en: 'Enable `keepalive 32`, ensure backend keep-alive timeout exceeds Nginx’s, and disable blind POST retries via `non_idempotent` guard.',
        },
        {
          vi: 'Chạy `nginx -t && nginx -s reload`: `TIME_WAIT` tụt xuống `< 300`, 502 về `0%` và checkout p99 giảm 18 ms.',
          en: 'Execute `nginx -t && nginx -s reload`: `TIME_WAIT` drops below `300`, 502s hit `0%`, and checkout p99 improves by 18 ms.',
        },
      ],
      output: 'TIME_WAIT 28k -> <300 · 502 errors 5% -> 0% · Checkout p99 -18 ms',
    },
    pitfalls: [
      {
        vi: 'Dùng `proxy_next_upstream` mặc định mà không nghĩ đến tính idempotent — vô tình retry `POST /charge` khiến khách bị trừ tiền 2 lần!',
        en: 'Allowing retries on non-idempotent `POST` calls inside `proxy_next_upstream` risks double-charging users during slow timeouts.',
      },
      {
        vi: 'Quên đặt `proxy_http_version 1.1` và `proxy_set_header Connection ""` khiến cấu hình `keepalive 32` trong block `upstream` hoàn toàn vô tác dụng.',
        en: 'Adding `keepalive 32` inside `upstream` does nothing unless `proxy_http_version 1.1` and `Connection ""` are also set.',
      },
      {
        vi: 'Sửa `/etc/nginx/nginx.conf` và restart cứng `systemctl restart nginx` thay vì kiểm tra `nginx -t` rồi reload mượt (`nginx -s reload`).',
        en: 'Hard-restarting Nginx without running `nginx -t` first drops live sockets and converts typos into full outages.',
      },
      {
        vi: 'Quên `non-negative TTL` (SOA minimum/negative cache) khi tạo record mới sau khi lỡ truy vấn nhầm tên miền báo `NXDOMAIN`.',
        en: 'Forgetting negative DNS caching (`NXDOMAIN` TTL) leaves freshly created records unreachable until resolvers expire the bad answer.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w2-dns',
        title: {
          vi: 'Phân cấp DNS, Bản ghi phổ biến & Chiến lược Cutover TTL',
          en: 'DNS Hierarchy, Core Records & Safe TTL Cutovers',
        },
        explanation: {
          vi: 'Khi gõ tên miền, stub resolver hỏi recursive resolver (ISP/1.1.1.1/8.8.8.8), đi từ Root → TLD → Authoritative server rồi cache theo đúng TTL. Mọi thao tác di chuyển traffic đều phải tôn trọng khoảng trễ lan truyền của TTL cũ.',
          en: 'Clients query recursive resolvers that walk Root → TLD → Authoritative nameservers and cache results per TTL. Zero-downtime migrations depend on honoring stale caches rather than expecting instant global propagation.',
        },
        bullets: [
          {
            vi: 'Dùng **`dig +short`**, **`dig @1.1.1.1`**, và **`dig +trace`** để phân biệt lỗi cache cục bộ vs cấu hình authoritative sai.',
            en: 'Compare **`dig +short`**, **`dig @1.1.1.1`**, and **`dig +trace`** to separate local resolver staleness from bad authoritative records.',
          },
          {
            vi: 'Không đặt **`CNAME`** tại zone apex (`example.com`) vì vi phạm RFC (dùng ALIAS/ANAME của DNS provider).',
            en: 'Never place a **`CNAME`** at the zone apex (`example.com`); use provider ALIAS/ANAME flattening instead.',
          },
          {
            vi: 'Mẹo cutover: hạ TTL từ `3600` xuống `60` trước 1–2 ngày, giữ backend cũ sống thêm tối thiểu `2 × TTL` sau khi đổi.',
            en: 'Before cutover, lower TTL from `3600` to `60` a day early and keep the old origin warm until old TTLs fully drain.',
          },
        ],
        keyInsight: {
          vi: 'Khi sửa DNS mà vẫn thấy IP cũ, đó không phải lỗi server — bạn đang nhìn thấy TTL cache cũ hoặc `/etc/hosts`.',
          en: 'Seeing an old IP right after updating DNS is usually expected TTL caching — never assume DNS changes are instantaneous.',
        },
      },
      {
        id: 'do-w2-tcp',
        title: {
          vi: 'Bắt tay TCP, Socket States (`ss`) & `TIME_WAIT`',
          en: 'TCP Handshake, Socket States (`ss`) & `TIME_WAIT`',
        },
        explanation: {
          vi: 'TCP đảm bảo truyền tin cậy nhưng đòi hỏi bắt tay 3 bước và quản lý trạng thái đóng kết nối nghiêm ngặt. Bên chủ động đóng kết nối (`active close`) sẽ giữ tuple 4 thành phần ở trạng thái `TIME_WAIT` khoảng 60 giây (`2×MSL`) để tránh gói tin trễ làm hỏng kết nối mới.',
          en: 'TCP guarantees reliability via a 3-way handshake and orderly teardown. Whichever side initiates close holds sockets in `TIME_WAIT` (`2×MSL`, ~60 s on Linux) to prevent delayed packets from corrupting reused tuples.',
        },
        bullets: [
          {
            vi: 'Thay `netstat` cũ bằng **`ss -tulpn`** (cổng đang listen) và **`ss -s`** (tổng quan trạng thái TCP).',
            en: 'Prefer modern **`ss -tulpn`** (listening sockets) and **`ss -s`** (state totals) over deprecated `netstat`.',
          },
          {
            vi: 'Phân biệt **`CLOSE_WAIT`** (app quên gọi `close()` gây leak fd) với **`TIME_WAIT`** (bình thường sau khi đóng ngắn hạn).',
            en: 'Distinguish **`CLOSE_WAIT`** (application socket-close leak) from **`TIME_WAIT`** (normal post-close cooldown).',
          },
          {
            vi: 'Kiểm tra **`ip_local_port_range`** và bật HTTP keep-alive khi proxy thực hiện > 500 QPS sang backend nội bộ.',
            en: 'Inspect **`ip_local_port_range`** and deploy upstream keep-alive once proxy traffic climbs past hundreds of QPS.',
          },
        ],
        keyInsight: {
          vi: '`CLOSE_WAIT` tăng không ngừng là bug code (không đóng connection), còn `TIME_WAIT` tăng vọt là lỗi kiến trúc proxy (không tái sử dụng connection).',
          en: 'Growing `CLOSE_WAIT` indicates an app forgetting to close sockets; surging `TIME_WAIT` flags missing connection pooling.',
        },
      },
      {
        id: 'do-w2-tls',
        title: {
          vi: 'TLS 1.3, Chuỗi chứng chỉ X.509 & Kiểm tra SNI',
          en: 'TLS 1.3, X.509 Trust Chains & SNI Inspection',
        },
        explanation: {
          vi: 'TLS 1.3 rút ngắn bắt tay xuống 1 RTT và loại bỏ các cipher yếu cũ. Điểm gãy phổ biến nhất trong vận hành không phải thuật toán mã hóa mà là chuỗi chứng chỉ thiếu intermediate CA, sai hostname SAN hoặc gia hạn thất bại âm thầm.',
          en: 'TLS 1.3 trims handshakes to 1 RTT and drops legacy ciphers. Most real outages stem not from cryptography, but from missing intermediate CAs, mismatched SAN hostnames, or silently broken renewals.',
        },
        bullets: [
          {
            vi: 'Luôn kiểm tra bằng **`openssl s_client -connect host:443 -servername host </dev/null`** để test đúng SNI.',
            en: 'Always pass **`-servername host`** to `openssl s_client` so multi-tenant proxies return the right virtual-host cert.',
          },
          {
            vi: 'File cấu hình web server phải là **`fullchain.pem`** (leaf đứng trước, intermediate đứng sau), tuyệt đối không gửi kèm Root CA thừa.',
            en: 'Serve **`fullchain.pem`** (leaf first, intermediates next); never ship just the leaf or bloat payloads with the Root CA.',
          },
          {
            vi: 'Bật HTTP Strict Transport Security (`HSTS`) thận trọng sau khi chắc chắn mọi subdomain đều sẵn sàng HTTPS.',
            en: 'Roll out `HSTS` gradually with short `max-age` first before enabling `includeSubDomains` or preload.',
          },
        ],
        keyInsight: {
          vi: 'Giám sát hạn dùng chứng chỉ (days remaining) phải chạy từ góc nhìn client bên ngoài chứ không chỉ `ls` file trên đĩa.',
          en: 'Monitor live TLS certificate expiry over the network — reading a file on disk misses stale in-memory Nginx reloads.',
        },
      },
      {
        id: 'do-w2-proxy',
        title: {
          vi: 'Nginx Reverse Proxy, Health Check & Blue/Green Cutover',
          en: 'Nginx Reverse Proxying, Health Checks & Blue/Green Cutover',
        },
        explanation: {
          vi: 'Tầng L7 Reverse Proxy tách biệt người dùng khỏi topology biến động phía sau. Bằng cách kiểm soát rõ `proxy_connect_timeout`, `proxy_read_timeout`, giới hạn tốc độ `limit_req` và cấu hình upstream riêng rẽ, bạn có thể chuyển lưu lượng Blue/Green mượt mà không rớt một kết nối nào.',
          en: 'An L7 proxy decouples external clients from shifting backend pools. Explicit connect/read timeouts, `limit_req` throttling, and atomic upstream reloads enable zero-downtime blue/green cutovers.',
        },
        bullets: [
          {
            vi: 'Lưu ý Nginx Open Source chỉ hỗ trợ **passive health checks** (`max_fails`/`fail_timeout`), còn active probing cần HAProxy, Envoy hoặc Nginx Plus.',
            en: 'Open-source Nginx provides **passive health checks** (`max_fails`/`fail_timeout`); active HTTP probing calls for HAProxy, Envoy, or Nginx Plus.',
          },
          {
            vi: 'Phân biệt **`502 Bad Gateway`** (backend chết/đóng TCP bất thường) với **`504 Gateway Timeout`** (backend sống nhưng trả lời quá `proxy_read_timeout`).',
            en: 'Separate **`502 Bad Gateway`** (connection refused/reset) from **`504 Gateway Timeout`** (backend exceeded `proxy_read_timeout`).',
          },
          {
            vi: 'Dùng **`limit_req ... burst=N nodelay`** để hấp thụ burst hợp pháp mà không delay giả tạo request bình thường.',
            en: 'Add **`burst=N nodelay`** on `limit_req` to tolerate legitimate traffic bursts without injecting artificial latency.',
          },
        ],
        keyInsight: {
          vi: 'Không bao giờ chạy reload nếu chưa `nginx -t`, và luôn truyền đúng `X-Forwarded-Proto`/`X-Forwarded-For` để backend biết IP/scheme thật.',
          en: 'Always gate reloads behind `nginx -t`, and preserve `X-Forwarded-Proto`/`X-Forwarded-For` so apps build correct URLs and rate limits.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w2-q1',
        quote: {
          vi: 'TLS 1.3 không chỉ giảm một vòng RTT bắt tay mà còn loại bỏ hàng loạt bộ mã hóa dễ bị tấn công hạ cấp.',
          en: 'TLS 1.3 cuts handshake latency by a full round trip while removing obsolete cipher suites prone to downgrade attacks.',
        },
        takeaway: {
          vi: 'Từ MDN TLS docs: tắt TLS 1.0/1.1, ưu tiên TLS 1.3 + HTTP/2 và kiểm soát đầy đủ chuỗi chứng chỉ X.509.',
          en: 'From MDN’s TLS reference: disable TLS 1.0/1.1, enable TLS 1.3 with HTTP/2, and always validate the complete X.509 chain.',
        },
        sourceName: 'developer.mozilla.org',
        articleTitle: 'Transport Layer Security (TLS)',
        url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security',
        resourceId: 'do-mdn-tls',
      },
      {
        id: 'do-w2-q2',
        quote: {
          vi: 'Mỗi bản ghi DNS được lưu đệm tại resolver trung gian cho tới khi TTL hết hạn — nên hạ TTL luôn là bước chuẩn bị bắt buộc trước khi đổi IP.',
          en: 'Recursive resolvers cache every DNS record until its TTL expires, making advance TTL reduction essential for predictable migrations.',
        },
        takeaway: {
          vi: 'Từ Cloudflare DNS guide: hiểu rõ phân cấp authoritative và cache để tránh đổ lỗi sai cho ứng dụng khi chuyển origin.',
          en: 'From Cloudflare Learning: verify authoritative vs cached answers separately with `dig` before blaming application code.',
        },
        sourceName: 'cloudflare.com',
        articleTitle: 'What is DNS?',
        url: 'https://www.cloudflare.com/learning/dns/what-is-dns/',
        resourceId: 'do-cloudflare-dns',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w2-mq1',
        question: {
          vi: 'Khác biệt thực tế giữa mã lỗi Nginx `502 Bad Gateway` và `504 Gateway Timeout` là gì?',
          en: 'What is the operational difference between Nginx returning `502 Bad Gateway` vs `504 Gateway Timeout`?',
        },
        answer: {
          vi: '`502` nghĩa là Nginx không kết nối được hoặc backend trả response hỏng/reset TCP (crash, sai port). `504` nghĩa là TCP thông nhưng backend xử lý lâu hơn `proxy_read_timeout` (slow query, deadlock).',
          en: '`502` means the upstream refused, reset, or sent a malformed response (crash or wrong port). `504` means the backend accepted the request but exceeded `proxy_read_timeout` (slow DB query or hung worker).',
        },
      },
      {
        id: 'do-w2-mq2',
        question: {
          vi: 'Vì sao bạn đã thêm `keepalive 32;` trong Nginx `upstream` mà vẫn thấy hàng nghìn socket `TIME_WAIT`?',
          en: 'Why can thousands of `TIME_WAIT` sockets persist even after adding `keepalive 32;` inside an Nginx `upstream` block?',
        },
        answer: {
          vi: 'Vì mặc định Nginx gửi HTTP/1.0 kèm `Connection: close` tới backend. Phải khai báo thêm `proxy_http_version 1.1;` và `proxy_set_header Connection "";` trong `location`.',
          en: 'Nginx defaults to HTTP/1.0 with `Connection: close`. You must also add `proxy_http_version 1.1;` and `proxy_set_header Connection "";` inside the `location` block.',
        },
      },
      {
        id: 'do-w2-mq3',
        question: {
          vi: 'Khi bạn đổi IP trong DNS với `TTL=3600`, làm sao biết ngay bản ghi mới đã đúng trên server gốc dù `dig example.com` trên máy vẫn trả IP cũ?',
          en: 'After changing an `A` record with `TTL=3600`, how do you verify the change immediately while your local `dig` still shows the old IP?',
        },
        answer: {
          vi: 'Truy vấn thẳng nameserver authoritative bằng `dig @<ns-host> example.com +short` (hoặc `dig +trace example.com`) để bỏ qua resolver đang cache TTL cũ.',
          en: 'Query the authoritative nameserver directly via `dig @<ns-host> example.com +short` (or `dig +trace`) to bypass cached recursive responses.',
        },
      },
    ],
    resourceIds: [
      'do-cloudflare-dns',
      'do-mdn-tls',
      'do-nginx-docs',
      'do-haproxy-docs',
      'do-wireshark-docs',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w2-dns-dig-ttl',
      day: 0,
      title: 'DNS Records, Authoritative Traces & TTL Cutover Audit',
      difficulty: 'Easy',
      pattern: 'DNS Resolution & TTL',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.cloudflare.com/learning/dns/what-is-dns/',
      referenceSource: 'Cloudflare Learning',
      objective: {
        vi: 'Truy vết phân giải DNS từ Root tới Authoritative bằng `dig`, kiểm tra TTL còn lại và phân biệt cache resolver vs bản ghi gốc.',
        en: 'Trace DNS delegation from root to authoritative nameservers with `dig`, read live TTL countdowns, and compare cached vs authoritative answers.',
      },
      environment: 'Ubuntu 24.04 · dnsutils (`dig`)',
      prerequisites: [
        { vi: 'Có kết nối mạng tới DNS công cộng `1.1.1.1` / `8.8.8.8`.', en: 'Outbound UDP/TCP port 53 access to public resolvers (`1.1.1.1` / `8.8.8.8`).' },
        { vi: 'Hiểu khái niệm cơ bản về bản ghi `A`, `AAAA`, `CNAME`, `MX`, `TXT`.', en: 'Familiar with `A`, `AAAA`, `CNAME`, `MX`, and `TXT` record purposes.' },
      ],
      steps: [
        { vi: 'Truy vấn bản ghi `A`, `NS`, `MX`, `TXT` của một tên miền thật bằng `dig +noall +answer`.', en: 'Query `A`, `NS`, `MX`, and `TXT` records for a public domain using `dig +noall +answer`.' },
        { vi: 'Chạy 2 lần cách nhau 5 giây để quan sát giá trị TTL đếm ngược trên recursive resolver.', en: 'Run the same recursive lookup twice 5 seconds apart to watch the cached TTL tick down.' },
        { vi: 'Lấy tên authoritative NS rồi hỏi trực tiếp `dig @<ns>` và đối chiếu với `dig +trace`.', en: 'Query an authoritative nameserver directly (`dig @<ns>`) and trace full delegation via `dig +trace`.' },
        { vi: 'Kiểm tra `/etc/resolv.conf` và `resolvectl status` trên host Linux để biết thứ tự tìm kiếm DNS cục bộ.', en: 'Inspect `/etc/resolv.conf` and `resolvectl status` to see which stub resolver serves the host.' },
      ],
      configSkeleton: {
        filename: 'dns-audit.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
DOMAIN="\${1:-example.com}"

echo "=== Cached Resolver (1.1.1.1) ==="
dig @1.1.1.1 "$DOMAIN" A +noall +answer

echo "=== Nameservers & Authoritative Lookup ==="
NS="$(dig @1.1.1.1 "$DOMAIN" NS +short | head -n 1)"
echo "Auth NS: $NS"
dig @"$NS" "$DOMAIN" A +noall +answer +norecurse

echo "=== Delegation Trace (tail) ==="
dig "$DOMAIN" A +trace +nodnssec | tail -n 12`,
      },
      verificationChecks: [
        {
          command: 'bash dns-audit.sh example.com',
          expected: { vi: 'Hiển thị TTL đang giảm ở resolver cache và TTL gốc đầy đủ ở authoritative NS.', en: 'Shows a ticking TTL from the cache and the full authoritative TTL from `NS`.' },
        },
        {
          command: 'dig example.com SOA +noall +answer',
          expected: { vi: 'Trả về SOA record gồm primary NS, serial number và negative cache TTL cuối dòng.', en: 'Returns the SOA record showing serial number and negative cache minimum TTL.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao `curl` phân giải ra IP khác với `dig @1.1.1.1`?', en: 'Why does `curl` resolve a different IP than `dig @1.1.1.1`?' },
          answer: { vi: '`dig @1.1.1.1` bỏ qua `/etc/hosts` và `nsswitch.conf`, trong khi `curl` gọi glibc resolver (có thể trúng override trong `/etc/hosts` hoặc DNS nội bộ VPC).', en: '`dig @1.1.1.1` bypasses `/etc/hosts` and `nsswitch.conf`, whereas `curl` honors local overrides and host-configured resolvers.' },
        },
        {
          question: { vi: 'Đổi DNS xong nhưng gặp `NXDOMAIN` kẹt mãi 1 giờ dù đã sửa bản ghi đúng?', en: 'Why can `NXDOMAIN` stay cached even after creating the missing record?' },
          answer: { vi: 'Resolver cache kết quả âm (`NXDOMAIN`) theo trường minimum TTL của bản ghi `SOA`. Có thể flush cache hoặc chờ hết TTL.', en: 'Resolvers cache negative answers using the `SOA` minimum TTL. Verify on the auth NS and wait for expiry (or flush).' },
        },
      ],
      tools: ['do-tool-networking', 'do-tool-linux-cli'],
      hint: {
        vi: 'Thêm `+norecurse` khi hỏi authoritative NS để đảm bảo câu trả lời đến thẳng từ zone gốc.',
        en: 'Pass `+norecurse` when querying authoritative servers to confirm they truly serve the zone.',
      },
      edgeCases: [
        { vi: 'Tạo `CNAME` ở apex domain gây lỗi cho bản ghi `MX`/`NS` cùng cấp.', en: 'Putting a `CNAME` at the zone apex violates DNS rules and breaks sibling `MX`/`NS` records.' },
        { vi: 'Để `TTL=86400` trước ngày release lớn khiến việc rollback DNS mất gần 24 giờ.', en: 'Leaving a 24-hour TTL during cutover stalls DNS-based rollbacks for an entire day.' },
        { vi: 'Quên cập nhật trailing dot (`.`) trong zone file Bind khiến tên miền bị nhân đôi (`a.example.com.example.com`).', en: 'Omitting trailing dots in raw zone files accidentally doubles the domain suffix.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w2-tcp-sockets-ss',
      day: 1,
      title: 'TCP Socket States, Ephemeral Ports & TIME_WAIT Inspection',
      difficulty: 'Medium',
      pattern: 'TCP State Hygiene',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://man7.org/linux/man-pages/index.html',
      referenceSource: 'man7.org',
      objective: {
        vi: 'Khảo sát socket đang mở, port range và thống kê `TIME_WAIT`/`CLOSE_WAIT` bằng `ss` và `sysctl` dưới tải kết nối ngắn hạn.',
        en: 'Measure active sockets, ephemeral port range, and `TIME_WAIT`/`CLOSE_WAIT` buildup using `ss` and `sysctl` under short-lived TCP churn.',
      },
      environment: 'Ubuntu 24.04 · iproute2 (`ss`) · curl',
      prerequisites: [
        { vi: 'Hiểu bắt tay TCP 3 bước và trạng thái kết thúc `FIN`/`ACK`.', en: 'Understand TCP 3-way handshakes and `FIN`/`ACK` teardown.' },
        { vi: 'Biết đọc `PID` và cổng nội bộ từ bài tuần 1.', en: 'Familiar with PIDs and basic shell pipelines from Week 1.' },
      ],
      steps: [
        { vi: 'Liệt kê mọi cổng TCP/UDP đang listen kèm tên process bằng `ss -tulpn`.', en: 'List all listening TCP/UDP ports with owning processes using `ss -tulpn`.' },
        { vi: 'Đọc `net.ipv4.ip_local_port_range` và `net.core.somaxconn` qua `sysctl`.', en: 'Check `net.ipv4.ip_local_port_range` and `net.core.somaxconn` via `sysctl`.' },
        { vi: 'Dựng HTTP server cục bộ và bắn 200 request `Connection: close` liên tiếp bằng `curl` để tạo `TIME_WAIT`.', en: 'Hit a local HTTP server with 200 `Connection: close` requests to generate measurable `TIME_WAIT` sockets.' },
        { vi: 'Đếm số socket theo từng state và lặp lại với keep-alive (`curl --http1.1` tái sử dụng kết nối) để thấy khác biệt rõ rệt.', en: 'Tally TCP states via `ss`, then compare against a single persistent keep-alive loop.' },
      ],
      configSkeleton: {
        filename: 'tcp-state-check.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

echo "=== Listening Ports ==="
ss -tlnp

echo "=== Kernel Port & Backlog Limits ==="
sysctl net.ipv4.ip_local_port_range net.core.somaxconn net.ipv4.tcp_max_syn_backlog

echo "=== Socket Summary ==="
ss -s

echo "=== TCP State Breakdown ==="
ss -tan | awk 'NR>1 {count[$1]++} END {for (s in count) printf "%-14s %d\\n", s, count[s]}' | sort -k2 -rn`,
      },
      verificationChecks: [
        {
          command: 'bash tcp-state-check.sh',
          expected: { vi: 'Hiển thị rõ cổng listen, dải ephemeral port (thường `32768 60999`) và bảng đếm trạng thái TCP.', en: 'Displays listening ports, ephemeral port range, and sorted TCP state counts.' },
        },
        {
          command: 'ss -tan state time-wait | wc -l',
          expected: { vi: 'Tăng sau burst `Connection: close` và giảm về mức thấp khi dùng keep-alive.', en: 'Spikes after `Connection: close` bursts and stays minimal under keep-alive reuse.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Có nên bật `net.ipv4.tcp_tw_recycle` để xóa nhanh `TIME_WAIT` không?', en: 'Should you enable `net.ipv4.tcp_tw_recycle` to clear `TIME_WAIT` faster?' },
          answer: { vi: 'TUYỆT ĐỐI KHÔNG — tùy chọn này phá hỏng kết nối sau NAT và đã bị gỡ bỏ khỏi kernel Linux từ 4.12. Giải pháp đúng là keep-alive pooling.', en: 'NO — it breaks clients behind NAT and was removed from Linux 4.12. Fix the root cause with connection pooling and HTTP keep-alive.' },
        },
        {
          question: { vi: 'Tại sao `ss -tulpn` không hiện tên process dù cổng vẫn đang mở?', en: 'Why does `ss -tulpn` omit the process name column on some sockets?' },
          answer: { vi: 'User hiện tại không có quyền đọc `/proc/<pid>/fd` của daemon thuộc user khác. Chạy với `sudo ss -tulpn`.', en: 'Unprivileged users cannot read `/proc/<pid>/fd` for other accounts. Re-run with `sudo ss -tulpn`.' },
        },
      ],
      tools: ['do-tool-networking', 'do-tool-linux-cli'],
      hint: {
        vi: 'Thêm `-o` vào `ss -tan -o state time-wait` để xem timer đếm ngược còn lại của từng socket.',
        en: 'Pass `-o` to `ss -tan -o state time-wait` to see the remaining countdown timer per socket.',
      },
      edgeCases: [
        { vi: 'Ứng dụng listen trên `127.0.0.1` khiến kết nối từ host khác/Load Balancer bị `Connection refused`.', en: 'Binding to `127.0.0.1` blocks external LB probes even when `ss` shows the port open.' },
        { vi: '`somaxconn` quá nhỏ làm kernel âm thầm drop gói `SYN` lúc burst tải mà app log không hề ghi nhận.', en: 'Undersized `somaxconn` silently drops incoming SYNs under spikes without app-level error logs.' },
        { vi: 'Rò rỉ `CLOSE_WAIT` do thiếu `response.close()` trong HTTP client kéo tụt giới hạn `nofile`.', en: 'Unclosed client responses pile up `CLOSE_WAIT` descriptors until `nofile` exhausts.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w2-tls-x509-chains',
      day: 2,
      title: 'TLS 1.3 Inspection & Local X.509 Certificate Chain Lab',
      difficulty: 'Medium',
      pattern: 'TLS 1.3 Chain Verification',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security',
      referenceSource: 'MDN Web Docs',
      objective: {
        vi: 'Tự tạo Root CA nội bộ + server cert có SAN (`subjectAltName`), kiểm tra bắt tay TLS 1.3, thời hạn và validate chuỗi chứng chỉ bằng `openssl`.',
        en: 'Generate a local Root CA plus a SAN-enabled server certificate, build `fullchain.pem`, and verify TLS 1.3 negotiation and expiry dates using `openssl`.',
      },
      environment: 'Ubuntu 24.04 · openssl 3.x',
      prerequisites: [
        { vi: 'Biết khái niệm Public/Private key và Certificate Authority.', en: 'Basic understanding of asymmetric keys and Certificate Authorities.' },
        { vi: 'Quen với thao tác file và phân quyền `0600` cho private key.', en: 'Familiar with securing private keys (`0600`).' },
      ],
      steps: [
        { vi: 'Tạo Root CA key và cert tự ký (`ca.crt`) có `chmod 0600 ca.key`.', en: 'Create a local Root CA key (`0600`) and self-signed `ca.crt`.' },
        { vi: 'Tạo CSR và file mở rộng `san.cnf` chứa `DNS:api.local` + `IP:127.0.0.1`, sau đó ký ra `server.crt`.', en: 'Create a server CSR with `subjectAltName` (`DNS:api.local`, `IP:127.0.0.1`) and sign `server.crt` with the CA.' },
        { vi: 'Ghép thành `fullchain.pem` và kiểm tra bằng `openssl verify -CAfile ca.crt server.crt` + `openssl x509 -dates -ext subjectAltName`.', en: 'Assemble `fullchain.pem`, verify against `ca.crt`, and inspect validity dates and SAN entries.' },
        { vi: 'Kiểm tra 1 website thật ngoài Internet bằng `openssl s_client -connect example.com:443 -servername example.com -tls1_3`.', en: 'Test live TLS 1.3 negotiation on a public site using `openssl s_client -servername`.' },
      ],
      configSkeleton: {
        filename: 'make-local-tls.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
OUT=/tmp/tls-lab
mkdir -p "$OUT"

openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -keyout "$OUT/ca.key" -out "$OUT/ca.crt" \
  -subj "/CN=Cadence Lab Root CA"
chmod 0600 "$OUT/ca.key"

cat <<'EOF' >"$OUT/san.cnf"
basicConstraints=CA:FALSE
keyUsage=digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=DNS:api.local,IP:127.0.0.1
EOF

openssl req -newkey rsa:2048 -nodes \
  -keyout "$OUT/server.key" -out "$OUT/server.csr" \
  -subj "/CN=api.local"
chmod 0600 "$OUT/server.key"

openssl x509 -req -in "$OUT/server.csr" \
  -CA "$OUT/ca.crt" -CAkey "$OUT/ca.key" -CAcreateserial \
  -out "$OUT/server.crt" -days 30 -extfile "$OUT/san.cnf"

cat "$OUT/server.crt" > "$OUT/fullchain.pem"
openssl verify -CAfile "$OUT/ca.crt" "$OUT/fullchain.pem"`,
      },
      verificationChecks: [
        {
          command: 'openssl x509 -in /tmp/tls-lab/server.crt -noout -dates -ext subjectAltName',
          expected: { vi: 'Hiển thị hạn 30 ngày và có đúng `DNS:api.local, IP Address:127.0.0.1`.', en: 'Shows 30-day validity plus `DNS:api.local, IP Address:127.0.0.1`.' },
        },
        {
          command: 'echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | grep -E "Protocol|Verify return code"',
          expected: { vi: 'Xác nhận `TLSv1.3` và `Verify return code: 0 (ok)`.', en: 'Confirms `TLSv1.3` and `Verify return code: 0 (ok)`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao trình duyệt/Go vẫn báo lỗi hostname dù `CN=api.local` đã khớp?', en: 'Why do modern TLS clients reject a certificate even when `CN=api.local` matches?' },
          answer: { vi: 'Từ RFC 2818 / trình duyệt hiện đại, `CN` bị bỏ qua; bắt buộc phải khai báo hostname/IP trong extension **`subjectAltName` (SAN)**.', en: 'Modern clients ignore legacy `CN` fields and require every hostname or IP inside **`subjectAltName` (SAN)**.' },
        },
        {
          question: { vi: 'Kiểm tra nhanh còn bao nhiêu ngày chứng chỉ hết hạn bằng CLI?', en: 'How do you quickly verify whether a live cert expires within 21 days from CLI?' },
          answer: { vi: 'Dùng `openssl x509 -checkend 1814400 -noout` (trả exit code `0` nếu còn hạn > 21 ngày, khác `0` nếu sắp hết hạn).', en: 'Pipe the cert into `openssl x509 -checkend 1814400 -noout`; nonzero exit flags expiration within 21 days.' },
        },
      ],
      tools: ['do-tool-networking', 'do-tool-devsecops'],
      hint: {
        vi: 'Không bao giờ dùng `-verify` bỏ qua lỗi TLS trong production script (`curl -k`); hãy dùng `--cacert /tmp/tls-lab/ca.crt`.',
        en: 'Avoid `curl -k` in real automation; pass `--cacert /tmp/tls-lab/ca.crt` to verify trust cleanly.',
      },
      edgeCases: [
        { vi: 'Lỡ commit `server.key` hoặc `ca.key` vào Git repository (phải revoke & tạo khóa mới ngay).', en: 'Accidentally committing `.key` files into Git requires immediate key revocation and rotation.' },
        { vi: 'Đồng hồ máy chủ lệch (NTP drift) khiến chứng chỉ hợp lệ vẫn bị báo `not yet valid` hoặc `expired`.', en: 'Clock skew from stopped NTP causes valid certificates to fail date checks.' },
        { vi: 'Bỏ quên Intermediate CA trong `fullchain.pem` gây lỗi chọn lọc trên curl/Go/Android.', en: 'Omitting intermediates from `fullchain.pem` breaks non-browser clients selectively.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w2-nginx-proxy-ratelimit',
      day: 3,
      title: 'Nginx Reverse Proxy, Forwarded Headers & Rate Limiting',
      difficulty: 'Medium',
      pattern: 'L7 Reverse Proxy & Failover',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://nginx.org/en/docs/',
      referenceSource: 'nginx.org',
      objective: {
        vi: 'Cấu hình Nginx reverse proxy đứng trước backend HTTP cục bộ với keep-alive, security/forwarded headers và giới hạn `limit_req` trả HTTP 429 khi bị spam.',
        en: 'Configure Nginx in front of a local HTTP backend with keep-alive pooling, forwarded headers, and `limit_req` returning HTTP 429 under bursts.',
      },
      environment: 'Ubuntu 24.04 · nginx · Python 3.12 · curl',
      prerequisites: [
        { vi: 'Hiểu cơ chế `systemctl`/`systemd` từ tuần 1.', en: 'Comfort managing host services via `systemctl` (Week 1).' },
        { vi: 'Đã nắm kiến thức `TIME_WAIT` và HTTP keep-alive (bài D1).', en: 'Completed Day 1 socket pooling concepts.' },
      ],
      steps: [
        { vi: 'Chạy 1 backend Echo HTTP đơn giản tại `127.0.0.1:9001` in ra các headers nhận được.', en: 'Start a local HTTP backend on `127.0.0.1:9001` echoing received request headers.' },
        { vi: 'Tạo cấu hình Nginx site có `limit_req_zone` `5r/s`, `burst=5 nodelay`, `limit_req_status 429;`, cùng `proxy_http_version 1.1` và `X-Forwarded-*`.', en: 'Write an Nginx site defining `limit_req_zone` (`5r/s`, `burst=5 nodelay`, status `429`), HTTP/1.1 keep-alive, and `X-Forwarded-*` headers.' },
        { vi: 'Validate bằng `nginx -t` rồi `systemctl reload nginx`.', en: 'Syntax-check via `nginx -t` and gracefully apply with `systemctl reload nginx`.' },
        { vi: 'Gửi 20 request đồng thời và xác nhận request hợp lệ trả `200`, burst dư trả `429`.', en: 'Send 20 rapid requests and confirm allowed traffic receives `200` while overflow receives `429`.' },
      ],
      configSkeleton: {
        filename: 'api-proxy.conf',
        language: 'nginx',
        code: `limit_req_zone $binary_remote_addr zone=lab_api:10m rate=5r/s;

upstream lab_backend {
    server 127.0.0.1:9001;
    keepalive 16;
}

server {
    listen 8080;
    server_name localhost;
    server_tokens off;

    location / {
        limit_req zone=lab_api burst=5 nodelay;
        limit_req_status 429;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 2s;
        proxy_read_timeout 10s;
        proxy_pass http://lab_backend;
    }
}`,
      },
      verificationChecks: [
        {
          command: 'nginx -t && systemctl reload nginx',
          expected: { vi: 'Báo `syntax is ok` và `test is successful`.', en: 'Reports `syntax is ok` and `test is successful`.' },
        },
        {
          command: 'seq 1 20 | xargs -P10 -I{} curl -s -o /dev/null -w "%{http_code}\\n" http://127.0.0.1:8080/ | sort | uniq -c',
          expected: { vi: 'Xuất hiện cả mã `200` lẫn `429` chứng tỏ rate limiter hoạt động đúng.', en: 'Shows a mix of `200` and `429` status codes proving rate limiting fires.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao đặt `limit_req_zone` bên trong block `server { }` lại báo lỗi khi `nginx -t`?', en: 'Why does placing `limit_req_zone` inside `server { }` fail `nginx -t`?' },
          answer: { vi: '`limit_req_zone` chỉ hợp lệ ở ngữ cảnh **`http { }`** (hoặc file trong `conf.d/` được include trong `http`).', en: '`limit_req_zone` is only valid in the **`http { }`** context (such as `/etc/nginx/conf.d/*.conf`).' },
        },
        {
          question: { vi: 'Mọi user phía sau Cloudflare/ALB đều bị chung 1 rate limit IP vì sao?', en: 'Why are all external users colliding into one shared rate-limit bucket behind a CDN or ALB?' },
          answer: { vi: 'Vì `$binary_remote_addr` thấy IP của CDN/ALB chứ không phải IP người dùng thật. Cấu hình `ngx_http_realip_module` (`set_real_ip_from` + `real_ip_header`).', en: '`$binary_remote_addr` sees the proxy IP. Configure `set_real_ip_from` and `real_ip_header` (only trusting known proxy CIDRs).' },
        },
      ],
      tools: ['do-tool-nginx', 'do-tool-networking'],
      hint: {
        vi: 'Mặc định `limit_req` trả HTTP `503` (dễ nhầm outage!) — nhớ đặt rõ `limit_req_status 429;` cho API chuẩn REST.',
        en: 'Always set `limit_req_status 429;` — Nginx defaults to `503`, making client throttling look like server outages.',
      },
      edgeCases: [
        { vi: 'Bật `server_tokens on` (mặc định) làm lộ phiên bản Nginx chính xác cho scanner.', en: 'Leaving `server_tokens on` leaks exact Nginx patch versions in response headers.' },
        { vi: 'Thiếu `client_max_body_size` phù hợp khiến upload file > 1 MB bị lỗi `413 Request Entity Too Large`.', en: 'The default 1 MB `client_max_body_size` unexpectedly rejects larger legitimate uploads with `413`.' },
        { vi: 'Tin tưởng mù header `X-Forwarded-For` từ mạng ngoài cho phép attacker giả mạo IP né rate limit.', en: 'Blindly trusting untrusted `X-Forwarded-For` lets attackers spoof source IPs to bypass rate limits.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w2-healthchecks-failover',
      day: 4,
      title: 'L4/L7 Health Checks & Upstream Failover Behavior',
      difficulty: 'Medium',
      pattern: 'L7 Reverse Proxy & Failover',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.haproxy.org/',
      referenceSource: 'HAProxy Docs',
      objective: {
        vi: 'Cấu hình 2 backend upstream (`:9001`, `:9002`) sau proxy Nginx/HAProxy, tắt đột ngột 1 backend và đo thời gian chuyển vùng + hành vi `proxy_next_upstream`.',
        en: 'Front two local backends (`:9001`, `:9002`) with Nginx/HAProxy health checks, kill one node mid-traffic, and verify failover timing and idempotency guards.',
      },
      environment: 'Ubuntu 24.04 · nginx (or haproxy) · Python 3.12',
      prerequisites: [
        { vi: 'Hoàn thành cấu hình Nginx cơ bản (bài D3).', en: 'Completed the Day 3 Nginx reverse proxy lab.' },
        { vi: 'Hiểu khái niệm idempotent (`GET` vs `POST`).', en: 'Understand HTTP method idempotency (`GET` vs `POST`).' },
      ],
      steps: [
        { vi: 'Bật 2 instance HTTP trả tên node (`node-a` ở `:9001`, `node-b` ở `:9002`) và endpoint `/healthz`.', en: 'Start two HTTP backends returning `node-a` (`:9001`) and `node-b` (`:9002`) plus `/healthz`.' },
        { vi: 'Cấu hình upstream `max_fails=2 fail_timeout=10s`, `proxy_next_upstream error timeout http_502 http_503` (KHÔNG bật `non_idempotent`).', en: 'Configure `max_fails=2 fail_timeout=10s` and `proxy_next_upstream` without `non_idempotent`.' },
        { vi: 'Gửi vòng lặp `curl` 20 lần kiểm chứng phân tải đều giữa `node-a` và `node-b`.', en: 'Run a 20-request loop confirming traffic distributes across `node-a` and `node-b`.' },
        { vi: 'Dừng `node-a`, đo xem có request `GET` nào lỗi không và kiểm chứng sau 10s Nginx bỏ qua node chết cho đến khi nó sống lại.', en: 'Stop `node-a`, confirm `GET` traffic fails over to `node-b`, and inspect `upstream_addr` in access logs.' },
      ],
      configSkeleton: {
        filename: 'failover-upstream.conf',
        language: 'nginx',
        code: `log_format upstream_dbg '$remote_addr "$request" status=$status '
                       'upstream=$upstream_addr rt=$request_time urt=$upstream_response_time';

upstream app_cluster {
    server 127.0.0.1:9001 max_fails=2 fail_timeout=10s;
    server 127.0.0.1:9002 max_fails=2 fail_timeout=10s;
    keepalive 16;
}

server {
    listen 8081;
    access_log /var/log/nginx/failover_dbg.log upstream_dbg;

    location / {
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_connect_timeout 1s;
        proxy_read_timeout 5s;
        proxy_next_upstream error timeout http_502 http_503;
        proxy_next_upstream_tries 2;
        proxy_pass http://app_cluster;
    }
}`,
      },
      verificationChecks: [
        {
          command: 'for i in $(seq 1 10); do curl -sf http://127.0.0.1:8081/; done | sort | uniq -c',
          expected: { vi: 'Khi `node-a` tắt, cả 10 request `GET` vẫn trả HTTP 200 từ `node-b`.', en: 'With `node-a` stopped, all 10 `GET` requests succeed cleanly via `node-b`.' },
        },
        {
          command: 'tail -n 5 /var/log/nginx/failover_dbg.log',
          expected: { vi: 'Thấy rõ `upstream=127.0.0.1:9001, 127.0.0.1:9002` trên request đầu tiên phát hiện node lỗi.', en: 'Shows comma-separated `upstream=` retries on the first failing request before ejection.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao chỉ trả về trang chủ `200 OK` cho health check L7 là chưa đủ?', en: 'Why is an HTTP `200` on `/` or `/ping` sometimes a weak health check?' },
          answer: { vi: 'Nếu app mất kết nối DB hoặc deadlock thread pool nhưng vẫn trả static `/ping`, LB sẽ tiếp tục đẩy traffic vào node hỏng. Health check readiness nên kiểm nhẹ trạng thái thiết yếu có timeout ngắn.', en: 'A shallow static `/ping` keeps routing traffic to pods with broken pools; readiness probes should verify essential readiness carefully with tight timeouts (without triggering DB storms).' },
        },
        {
          question: { vi: 'Thế nào là "retry storm" khi đặt `proxy_next_upstream_tries` quá lớn?', en: 'How can aggressive `proxy_next_upstream_tries` trigger a retry storm?' },
          answer: { vi: 'Khi tất cả node đều chậm do quá tải, retry lặp lại nhân bội số request (3×–5×) đánh sập cả cụm. Luôn giới hạn số lần thử (tối đa 2) và ngân sách thời gian.', en: 'If every backend stalls under load, repeated retries multiply traffic across the whole pool. Cap tries (`2`) and bound `proxy_next_upstream_timeout`.' },
        },
      ],
      tools: ['do-tool-nginx', 'do-tool-networking'],
      hint: {
        vi: 'Ghi thêm biến `$upstream_addr` và `$upstream_response_time` vào `log_format` giúp truy vết chênh lệch proxy vs app ngay lập tức.',
        en: 'Logging `$upstream_addr` and `$upstream_response_time` instantly splits proxy lag from backend latency.',
      },
      edgeCases: [
        { vi: 'Dùng `proxy_next_upstream ... non_idempotent` trên endpoint tạo đơn/thanh toán gây trùng giao dịch.', en: 'Adding `non_idempotent` blindly risks duplicate writes on `POST` endpoints.' },
        { vi: 'Không đặt `proxy_next_upstream_timeout` khiến chuỗi retry ngốn gấp đôi/ba timeout người dùng.', en: 'Omitting `proxy_next_upstream_timeout` lets sequential retries exceed client timeouts.' },
        { vi: 'Endpoint `/healthz` chạy query nặng vào DB biến health check thành DDoS nội bộ khi có hàng chục pod.', en: 'Heavy DB queries inside `/healthz` amplify outages across every replica during restarts.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w2-packet-tls-debug',
      day: 5,
      title: 'Saturday Drill: Packet Capture (`tcpdump`) & TLS Handshake Debug',
      difficulty: 'Medium',
      pattern: 'TLS 1.3 Chain Verification',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.wireshark.org/docs/',
      referenceSource: 'Wireshark Docs',
      objective: {
        vi: 'Bắt gói tin có chọn lọc bằng `tcpdump` (lọc theo port/host, xuất `.pcap` giới hạn số gói), phân tích `SYN`/`RST`/`FIN` và chẩn đoán kết nối TLS bằng `curl -vv` + `openssl`.',
        en: 'Capture bounded packets with `tcpdump` (BPF filters + packet cap), read `SYN`/`RST`/`FIN` flags, and dissect DNS/TCP/TLS timing with `curl -w` and `openssl`.',
      },
      environment: 'Ubuntu 24.04 · tcpdump · curl · openssl',
      prerequisites: [
        { vi: 'Hoàn tất review queue trong tuần trước khi bắt đầu.', en: 'Complete any due review cards before starting the drill.' },
        { vi: 'Có quyền `sudo` (hoặc `CAP_NET_RAW`) để chạy `tcpdump`.', en: '`sudo` (or `CAP_NET_RAW`) available for `tcpdump` captures.' },
      ],
      steps: [
        { vi: 'Đo độ trễ từng chặng (`namelookup`, `connect`, `appconnect`, `starttransfer`) tới 1 URL HTTPS bằng `curl -w`.', en: 'Break down DNS, TCP, TLS, and TTFB timings to an HTTPS endpoint with `curl -w`.' },
        { vi: 'Chạy `tcpdump -nn -i any -c 30 "tcp port 443" -w /tmp/sample.pcap` song song 1 lệnh `curl`.', en: 'Capture 30 bounded packets on port 443 into `/tmp/sample.pcap` while running one `curl`.' },
        { vi: 'Đọc lại `.pcap` bằng `tcpdump -nn -r /tmp/sample.pcap` và chỉ ra cặp `SYN`, `SYN-ACK`, `ACK` đầu tiên.', en: 'Read `/tmp/sample.pcap` back and point out the initial `SYN`, `SYN-ACK`, and `ACK` handshake.' },
      ],
      configSkeleton: {
        filename: 'net-timing.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
URL="\${1:-https://example.com}"

curl -sS -o /dev/null -w \
'dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s code=%{http_code} ip=%{remote_ip}\\n' \
  "$URL"

# Bounded capture example (run with sudo):
# sudo tcpdump -nn -s 128 -c 40 "host example.com and port 443" -w /tmp/trace.pcap`,
      },
      verificationChecks: [
        {
          command: 'bash net-timing.sh https://example.com',
          expected: { vi: 'In đầy đủ 5 mốc thời gian (`dns`, `tcp`, `tls`, `ttfb`, `total`) và mã `200`.', en: 'Outputs all five latency phases (`dns`, `tcp`, `tls`, `ttfb`, `total`) and HTTP `200`.' },
        },
        {
          command: 'tcpdump -nn -r /tmp/sample.pcap | head -n 6',
          expected: { vi: 'Nhìn thấy rõ flags `[S]` (`SYN`), `[S.]` (`SYN-ACK`), `[.]` (`ACK`).', en: 'Displays TCP flags `[S]`, `[S.]`, and `[.]` forming the handshake.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Thấy gói `SYN` gửi đi nhưng không hề có `SYN-ACK` lẫn `RST` quay về — khác gì so với nhận được `RST`?', en: 'What is the diagnostic difference between unanswered `SYN` packets versus receiving an immediate `RST`?' },
          answer: { vi: 'Không trả lời (timeout) thường do firewall/Security Group âm thầm DROP hoặc routing sai. Nhận `RST` nghĩa là gói tin tới nơi nhưng cổng đóng hoặc không có app listen.', en: 'Silent timeout points to a dropping firewall, Security Group, or broken route. Immediate `RST` means packets reached the host, but no socket listens on that port.' },
        },
        {
          question: { vi: 'Tại sao chạy `tcpdump` không có `-nn` trên máy chậm lại rất nhiều?', en: 'Why does omitting `-nn` slow down `tcpdump` and obscure troubleshooting?' },
          answer: { vi: 'Mặc định `tcpdump` tra ngược DNS và tên port cho từng gói tin, vừa làm chậm vừa tạo thêm lưu lượng nhiễu trên port 53.', en: 'Without `-nn`, `tcpdump` performs reverse DNS and service lookups per packet, adding lag and port-53 noise.' },
        },
      ],
      tools: ['do-tool-networking'],
      hint: {
        vi: 'Luôn gắn `-c` (max packets) hoặc `-G`/`-W` rotation khi bắt `tcpdump` trên host production để không làm đầy ổ đĩa.',
        en: 'Always cap production captures with `-c` (packet count) or `-G/-W` rotation so traces never fill disk.',
      },
      edgeCases: [
        { vi: 'Chụp toàn bộ payload (`-s 0`) trên interface 10 Gbps làm drop gói và có thể chứa secret/PII trong `.pcap`.', en: 'Full-snaplen captures on busy links drop packets and risk storing sensitive headers/PII on disk.' },
        { vi: 'Bỏ quên file `/tmp/sample.pcap` khổng lồ sau buổi debug làm đầy `/tmp`.', en: 'Leaving forgotten `.pcap` captures under `/tmp` causes delayed disk-pressure alerts.' },
        { vi: 'Nhầm `tls` minus `tcp` là thời gian app — hiệu `ttfb - tls` mới là độ trễ xử lý server + RTT HTTP.', en: 'Compute TLS cost as `time_appconnect - time_connect` and backend TTFB as `time_starttransfer - time_appconnect`.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w2-nginx-tls-bluegreen',
      day: 6,
      title: 'Sunday Lab: Nginx TLS Termination + Blue/Green Upstream Switch',
      difficulty: 'Hard',
      pattern: 'L7 Reverse Proxy & Failover',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://nginx.org/en/docs/',
      referenceSource: 'nginx.org',
      objective: {
        vi: 'Dựng cụm edge Nginx HTTPS hoàn chỉnh (redirect HTTP→HTTPS, TLS 1.3, HSTS, rate limiting, security headers) phục vụ 2 pool `blue` và `green`, sau đó thực hiện cutover và rollback zero-downtime.',
        en: 'Build a hardened Nginx HTTPS edge (HTTP→HTTPS redirect, TLS 1.3, HSTS, rate limits, security headers) in front of `blue` and `green` upstreams and perform zero-downtime cutover and rollback.',
      },
      environment: 'Ubuntu 24.04 · nginx · openssl · Python 3.12',
      prerequisites: [
        { vi: 'Chứng chỉ `fullchain.pem` & `server.key` từ bài D2.', en: 'Local `fullchain.pem` and `server.key` created on Day 2.' },
        { vi: 'Đã nắm cấu hình `limit_req` & upstream keep-alive từ D3–D4.', en: 'Completed Days 3–4 (`limit_req` and upstream failover).' },
      ],
      steps: [
        { vi: 'Khởi động backend `blue` (`:9101`) trả `version=blue` và `green` (`:9102`) trả `version=green`.', en: 'Launch `blue` (`:9101`, `version=blue`) and `green` (`:9102`, `version=green`) backends.' },
        { vi: 'Tạo snippet `/etc/nginx/conf.d/active-upstream.conf` trỏ về `blue`, cùng server block `:8080` (301→HTTPS) và `:8443` (TLS 1.3 + security headers).', en: 'Split `/etc/nginx/conf.d/active-upstream.conf` (pointing at `blue`) from the `:8080`→`:8443` TLS server block with security headers.' },
        { vi: 'Chạy `nginx -t && systemctl reload nginx`; xác nhận `curl --cacert` trả `version=blue` kèm `X-Content-Type-Options: nosniff`.', en: 'Validate and reload Nginx; verify `curl --cacert` receives `version=blue` and security headers.' },
        { vi: 'Thực hiện cutover sang `green` qua script atomic (`active-upstream.conf.new` → `mv` → `nginx -t && reload`) trong khi vòng lặp request chạy liên tục.', en: 'Cut over atomically to `green` via a temp file + `mv` + `nginx -t && reload` during live requests.' },
        { vi: 'Kiểm chứng 0 request thất bại trong suốt quá trình đổi màu và rollback tức thì về `blue`.', en: 'Verify zero dropped requests throughout both promotion and rollback to `blue`.' },
      ],
      configSkeleton: {
        filename: 'bluegreen-edge.conf',
        language: 'nginx',
        code: `# /etc/nginx/conf.d/active-upstream.conf -> swap target atomically
upstream active_app {
    server 127.0.0.1:9101 max_fails=2 fail_timeout=5s;
    keepalive 16;
}

server {
    listen 8080;
    server_name api.local;
    return 301 https://$host:8443$request_uri;
}

server {
    listen 8443 ssl http2;
    server_name api.local;
    server_tokens off;

    ssl_certificate     /tmp/tls-lab/fullchain.pem;
    ssl_certificate_key /tmp/tls-lab/server.key;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_session_cache   shared:SSL:10m;

    add_header Strict-Transport-Security "max-age=300" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    location / {
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto https;
        proxy_pass http://active_app;
    }
}`,
      },
      verificationChecks: [
        {
          command: 'curl -sS -I http://127.0.0.1:8080/healthz | grep -E "HTTP/|Location:"',
          expected: { vi: 'Trả `301 Moved Permanently` trỏ đúng sang `https://...:8443/healthz`.', en: 'Returns `301 Moved Permanently` redirecting to `https://...:8443/healthz`.' },
        },
        {
          command: 'curl -sS --resolve api.local:8443:127.0.0.1 --cacert /tmp/tls-lab/ca.crt -D - https://api.local:8443/',
          expected: { vi: 'HTTP/2 `200`, TLS verify OK, header `nosniff`/`DENY` và nội dung chuyển sạch từ `blue` sang `green`.', en: 'HTTP/2 `200`, verified TLS, security headers present, and response body flips cleanly from `blue` to `green`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao đặt `add_header` trong `location { }` lại làm mất các `add_header` cấp `server { }`?', en: 'Why did adding one header inside `location { }` erase all `server { }`-level `add_header` directives?' },
          answer: { vi: 'Đó là bẫy kế thừa kinh điển của Nginx: chỉ cần 1 `add_header` ở cấp con thì toàn bộ `add_header` cấp cha bị bỏ qua. Đưa chung vào 1 file snippet `include`.', en: 'Nginx does not merge `add_header` across scopes — declaring any header in a child block wipes inherited parent headers. Share them via an `include` snippet.' },
        },
        {
          question: { vi: 'Tại sao `curl` báo lỗi `certificate name mismatch` khi gọi `https://127.0.0.1:8443`?', en: 'Why did `curl` complain about TLS hostname mismatch before using `--resolve`?' },
          answer: { vi: 'Nếu cert chỉ chứa SAN `DNS:api.local`, hãy gọi qua tên miền bằng `--resolve api.local:8443:127.0.0.1` để gửi đúng SNI.', en: 'Send the matching hostname/SNI with `--resolve api.local:8443:127.0.0.1` so verification checks the certificate SAN.' },
        },
      ],
      tools: ['do-tool-nginx', 'do-tool-networking', 'do-tool-devsecops'],
      hint: {
        vi: 'Ghi config mới sang file tạm rồi `mv` đè (atomic rename cùng filesystem) trước khi gọi `nginx -t && systemctl reload nginx`.',
        en: 'Write to a sibling temp file and atomically `mv` into place before running `nginx -t && systemctl reload nginx`.',
      },
      edgeCases: [
        { vi: 'Bật `max-age=31536000; includeSubDomains` quá sớm khiến các subdomain staging HTTP không vào được nữa.', en: 'Setting a 1-year `HSTS` max-age with `includeSubDomains` locks out legacy HTTP subdomains.' },
        { vi: 'Tắt backend `blue` ngay lập tức sau reload làm rớt request dài đang chạy — phải đợi grace drain.', en: 'Stopping the `blue` process before active keep-alive requests finish causes mid-flight 502s.' },
        { vi: 'Thiếu `always` sau `add_header` khiến các phản hồi 4xx/5xx bị mất security headers.', en: 'Omitting `always` on `add_header` strips security headers from 4xx and 5xx error responses.' },
      ],
    },
  ],
});
