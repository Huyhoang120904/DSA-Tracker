import type { FoundationTopic } from '@/content/schema';

export const linuxKernelNamespaces: FoundationTopic = {
  id: 'devops-f-linux-kernel',
  order: 1,
  readMinutes: 25,
  shortTitle: {
    vi: 'Linux Kernel & Namespaces',
    en: 'Linux Kernel & Namespaces',
  },
  badge: {
    vi: 'Nền tảng 01 · Linux',
    en: 'Foundation 01 · Linux',
  },
  title: {
    vi: 'Nền tảng Linux: Kernel/User Space, Signals, File Descriptors, cgroups & Namespaces',
    en: 'Linux Internals: Kernel/User Space, Signals, File Descriptors, cgroups & Namespaces',
  },
  summary: {
    vi: 'Nắm vững ranh giới syscall, vòng đời tiến trình và tín hiệu POSIX (`SIGTERM`/`SIGKILL`), cơ chế file descriptor/inode gây đầy ổ ảo, cũng như bộ đôi namespaces + cgroups v2 làm nên container và systemd hardening.',
    en: 'Understand the user/kernel syscall boundary, process lifecycle and POSIX signals (`SIGTERM`/`SIGKILL`), file descriptor and inode exhaustion, and the namespaces + cgroups v2 primitives behind systemd and containers.',
  },
  whyItMatters: {
    vi: 'Mọi pod Kubernetes, daemon Nginx hay runner CI đều cuối cùng chạy thành tiến trình trên nhân Linux. Khi gặp `Exit 137`, "No space left on device" dù `df -h` còn trống, hay container không dừng kịp trong 30 giây, kỹ sư nắm chắc Linux internals tìm ra nguyên nhân gốc trong vài phút thay vì khởi động lại mù.',
    en: 'Every Kubernetes pod, Nginx worker, and CI job is ultimately a Linux process. When faced with `Exit 137`, "No space left on device" despite free gigabytes, or a daemon ignoring graceful shutdown, solid kernel intuition turns blind restarts into 2-minute root-cause diagnoses.',
  },
  concepts: [
    {
      heading: {
        vi: 'User Space vs Kernel Space & Chi phí Syscall',
        en: 'User Space vs Kernel Space & Syscall Boundary',
      },
      explanation: {
        vi: 'CPU phân tách đặc quyền phần cứng giữa **user space** (code ứng dụng chạy không đặc quyền) và **kernel space** (lập lịch, bộ nhớ ảo, filesystem, network stack). Mỗi lần tiến trình mở file, gửi gói tin hay cấp phát trang nhớ, nó chuyển ngữ cảnh qua system call (`openat`, `read`, `epoll_wait`, `clone`).',
        en: 'CPUs enforce a strict hardware privilege boundary between **user space** (unprivileged app code) and **kernel space** (scheduler, virtual memory, VFS, TCP/IP stack). Crossing it via syscalls (`openat`, `read`, `epoll_wait`, `clone`) lets the kernel mediate safety and isolation.',
      },
      bullets: [
        {
          vi: 'Quan sát trực tiếp qua `/proc/<pid>/`: Mọi thông số thật (limits, cmdline, environ, fd, cgroup, status) đều lộ ra dưới dạng file ảo — nguồn dữ liệu gốc cho `ps`, `top`, `lsof` và node_exporter.',
          en: 'Inspect ground truth in `/proc/<pid>/`: virtual files (`limits`, `cmdline`, `fd/`, `cgroup`, `status`) expose exact live kernel state consumed by `ps`, `lsof`, and Prometheus `node_exporter`.',
        },
        {
          vi: 'Dòng CPU (`us`, `sy`, `wa`): `us` cao do code app tính toán nặng; `sy` cao báo hiệu bão syscall/context switch hoặc lock tranh chấp trong kernel; `wa` cao nghĩa là tiến trình đang chờ đĩa I/O.',
          en: 'Read `vmstat`/`top` CPU buckets accurately: high `us` means app compute; high `sy` signals syscall or lock contention in kernel space; high `wa` points straight to storage I/O stalls.',
        },
        {
          vi: 'Trace nhanh khi bị treo: `strace -ff -tt -p <pid>` in từng syscall kèm thời gian thực để biết tiến trình đang bị block ở DNS, disk hay socket nào — tránh dùng tùy tiện trên workload quá tải vì có overhead ptrace.',
          en: 'Pinpoint hangs with `strace -tt -e trace=network,file -p <pid>` to see the exact blocked syscall; avoid attaching it blindly to latency-sensitive prod processes due to ptrace overhead.',
        },
      ],
    },
    {
      heading: {
        vi: 'Tiến trình, Tín hiệu POSIX & Thoát Graceful (`PID 1`)',
        en: 'Processes, POSIX Signals & Graceful Shutdown (`PID 1`)',
      },
      explanation: {
        vi: 'Hệ điều hành điều phối tiến trình cha–con (`fork`/`exec`/`wait`) và gửi tín hiệu bất đồng bộ để yêu cầu dừng, reload hoặc kết thúc. Khi container hay systemd dừng dịch vụ, nó gửi `SIGTERM (15)` trước, chờ grace period rồi mới ép buộc bằng `SIGKILL (9)` không thể bắt.',
        en: 'Unix coordinates process trees (`fork`/`exec`/`wait`) and notifies running processes through asynchronous signals. Both `systemd` and Kubernetes send `SIGTERM (15)` first, wait a grace period, and escalate to uncatchable `SIGKILL (9)` only if the process lingers.',
      },
      bullets: [
        {
          vi: 'Exit code = `128 + signal`: `143` (`128+15`) là dừng sạch do `SIGTERM`; `137` (`128+9`) là bị giết cưỡng bức — thường do OOM-killer hoặc hết `terminationGracePeriodSeconds`.',
          en: 'Decode exit codes with `128 + signal`: `143` (`128+15`) means `SIGTERM`; `137` (`128+9`) means `SIGKILL`, usually from the OOM-killer or an expired grace period.',
        },
        {
          vi: 'Bẫy `PID 1` và zombie process: Trong container, tiến trình `PID 1` không tự nhận handler mặc định cho `SIGTERM` và phải gọi `wait()` để dọn tiến trình con chết (zombie `<defunct>`). Hãy dùng exec form (`CMD ["app"]`) hoặc init nhỏ như `tini`.',
          en: 'Watch out for `PID 1` semantics: Linux ignores default signal handlers for `PID 1` and expects it to reap orphaned zombies. Always prefer JSON exec form (`CMD ["app"]`) or a tiny init shim like `tini`.',
        },
        {
          vi: '`SIGHUP (1)` cho hot reload: Nginx, HAProxy và nhiều daemon dùng `SIGHUP` để nạp lại cấu hình mà giữ nguyên socket listening — không làm rớt request đang bay.',
          en: '`SIGHUP (1)` enables zero-downtime config reloads in daemons like Nginx and HAProxy while keeping listening sockets open for in-flight requests.',
        },
      ],
    },
    {
      heading: {
        vi: 'File Descriptors, Inodes & "Deleted Open Files"',
        en: 'File Descriptors, Inodes & Unlinked Open Files',
      },
      explanation: {
        vi: 'Trên Linux, "mọi thứ đều là file" — file thường, pipe, socket TCP đều chiếm một **file descriptor (fd)**. Mỗi filesystem tách biệt **data blocks** (dung lượng byte) với **inode** (metadata: quyền, chủ sở hữu, con trỏ block). Hết một trong hai tài nguyên này đều khiến dịch vụ ghi lỗi.',
        en: 'In Linux, files, pipes, and TCP sockets all consume **file descriptors (fds)**. On disk, filesystems separate **data blocks** (bytes) from **inodes** (metadata pointers). Exhausting either resource breaks writes immediately.',
      },
      bullets: [
        {
          vi: 'Đầy ổ ảo do log chưa giải phóng: Khi bạn chạy `rm app.log` lúc tiến trình vẫn mở file đó, liên kết thư mục biến mất nhưng data blocks chỉ được trả về khi fd đóng — dùng `lsof +L1` để tìm PID giữ file và reload/truncate (`: > file`).',
          en: 'Ghost disk usage (`rm` while open): deleting an active log unlinks its name without freeing blocks until the owning PID closes the fd. Find offenders via `lsof +L1` and truncate or reopen logs.',
        },
        {
          vi: 'Cạn inode dù `df -h` còn 40%: Hàng triệu file cache/session nhỏ xíu sẽ ăn sạch bảng inode (`df -i` = 100%), gây lỗi `No space left on device`.',
          en: 'Inode exhaustion: millions of tiny cache or session files can drive `df -i` to 100% while `df -h` still shows ample free gigabytes.',
        },
        {
          vi: 'Giới hạn `nofile`: Nginx/DB chịu tải cao mặc định `1024` fd/tiến trình sẽ nhanh chóng nổ `Too many open files` — luôn cấu hình `LimitNOFILE=65536` trong systemd unit hoặc ulimit container.',
          en: 'Tune `nofile` limits early: default `1024` fds per process quickly fails proxies and databases under load. Set `LimitNOFILE=65536` in systemd units for high-concurrency daemons.',
        },
      ],
    },
    {
      heading: {
        vi: 'Namespaces & cgroups v2 — Nền tảng của Container & systemd',
        en: 'Namespaces & cgroups v2 — The Bedrock of Containers & systemd',
      },
      explanation: {
        vi: 'Container không phải máy ảo mini — đó chỉ là tiến trình Linux bình thường được cô lập **góc nhìn** bằng **namespaces** và giới hạn **tài nguyên** bằng **cgroups v2**. `systemd` cũng dùng chính những cơ chế này để sandbox dịch vụ trực tiếp trên host.',
        en: 'Containers are not lightweight VMs — they are regular Linux processes whose **view** is isolated by **namespaces** and whose **resource usage** is capped by **cgroups v2**. Modern `systemd` uses the exact same kernel primitives to sandbox host services.',
      },
      bullets: [
        {
          vi: 'Namespaces cô lập những gì tiến trình thấy: `pid` (cây tiến trình riêng), `net` (NIC/IP/routing table riêng), `mnt` (mount tree/overlayfs), `uts` (hostname), `ipc` và `user` (ánh xạ UID root bên trong về UID thường ngoài host).',
          en: 'Namespaces isolate visibility: `pid` (process tree), `net` (interfaces/routes), `mnt` (mount table), `uts` (hostname), `ipc`, and `user` (remapping container UID 0 to an unprivileged host UID).',
        },
        {
          vi: 'cgroups v2 giới hạn lượng tài nguyên dùng: `memory.max` kích hoạt OOM-killer đúng cgroup đó khi vượt ngưỡng; `cpu.max` dùng CFS quota (gây throttling khi app đa luồng burst ngắn).',
          en: 'cgroups v2 enforces budgets: `memory.max` triggers OOM kills scoped to the cgroup; `cpu.max` applies CFS quotas that can throttle bursty multi-threaded apps.',
        },
        {
          vi: 'Hardening nhanh trong `systemd`: Thêm `NoNewPrivileges=true`, `ProtectSystem=strict`, `PrivateTmp=true` và `MemoryMax=512M` giúp thu hẹp blast radius tương đương container cơ bản.',
          en: 'Apply container-like hardening directly in `systemd` via `NoNewPrivileges=true`, `ProtectSystem=strict`, `PrivateTmp=true`, and `MemoryMax=512M`.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Khi có lỗi ổ đĩa hoặc dịch vụ sập bất ngờ, luôn chạy bộ 3 lệnh **`df -h && df -i && lsof +L1`** trước khi đoán mò hoặc xóa bừa dữ liệu.',
      en: 'Before guessing on disk errors, always run **`df -h && df -i && lsof +L1`** to separate full blocks, inode exhaustion, and unlinked open files.',
    },
    {
      vi: 'Đừng bao giờ dùng `kill -9` làm phản xạ đầu tiên — gửi `SIGTERM` trước, theo dõi log drain và chỉ dùng `SIGKILL` khi tiến trình đã deadlock thật sự.',
      en: 'Never reach for `kill -9` first — send `SIGTERM`, let connections and transactions drain, and escalate to `SIGKILL` only on true deadlocks.',
    },
    {
      vi: 'Cảnh báo file descriptor và inode sớm ở ngưỡng **80%**, không đợi tới 100% mới nhận page vì ngay cả SSH hoặc ghi log rollback cũng có thể thất bại.',
      en: 'Alert on file descriptor and inode consumption at **80%**, because 100% exhaustion can block even emergency log rotation and SSH triage.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Cơ chế Kernel', en: 'Kernel Primitive' },
      { vi: 'Giới hạn / Cô lập', en: 'What It Isolates / Caps' },
      { vi: 'Dấu hiệu Lỗi Điển hình', en: 'Typical Failure Signal' },
    ],
    rows: [
      {
        label: 'PID / Net / Mnt Namespaces',
        metric: 'Visibility (not quota)',
        note: {
          vi: 'Container chỉ thấy tiến trình/NIC riêng; lỗi mount gây mất dữ liệu sau restart.',
          en: 'Scoped process/network/filesystem view; wrong mount loses state on restart.',
        },
      },
      {
        label: 'cgroups v2 · memory.max',
        metric: 'Hard RAM limit',
        note: {
          vi: 'Vượt ngưỡng → OOM-killer bắn `SIGKILL` (`Exit 137`) và ghi dòng vào `dmesg`.',
          en: 'Exceeding cap triggers scoped OOM `SIGKILL` (`Exit 137`) logged in `dmesg`.',
        },
      },
      {
        label: 'cgroups v2 · cpu.max',
        metric: 'CFS period/quota',
        note: {
          vi: 'Không giết pod nhưng làm tăng tail latency p99 khi `nr_throttled` vọt lên.',
          en: 'Never kills pods, yet spikes p99 latency when `nr_throttled` climbs.',
        },
      },
      {
        label: 'ulimit / LimitNOFILE',
        metric: 'Open fds per process',
        note: {
          vi: 'Chạm trần → lỗi `EMFILE: Too many open files` trên Nginx/Node/DB.',
          en: 'Hitting cap raises `EMFILE: Too many open files` on proxies and databases.',
        },
      },
      {
        label: 'Inode table (`df -i`)',
        metric: 'File count per FS',
        note: {
          vi: '100% inode báo `ENOSPC` dù dung lượng MB/GB vẫn còn nhiều.',
          en: '100% inode usage throws `ENOSPC` even with gigabytes of free blocks.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Unit `systemd` đã hardened kèm giới hạn cgroup & file descriptor',
        en: 'Hardened `systemd` service unit with cgroup and fd guardrails',
      },
      complexity: 'Zero extra runtime',
      code: `[Unit]
Description=Orders API Service
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=orders
Group=orders
ExecStart=/usr/local/bin/orders-api --port 8080
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=3s
TimeoutStopSec=25s

# Resource & fd guardrails
LimitNOFILE=65536
MemoryHigh=400M
MemoryMax=512M

# Basic sandboxing (namespace-backed)
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ReadWritePaths=/var/lib/orders

[Install]
WantedBy=multi-user.target`,
      explanation: {
        vi: '`MemoryHigh` tạo áp lực reclaim nhẹ trước khi `MemoryMax` kích hoạt OOM; `ProtectSystem=strict` biến toàn bộ filesystem thành read-only trừ thư mục dữ liệu được khai báo rõ.',
        en: '`MemoryHigh` nudges kernel reclaim before `MemoryMax` triggers OOM; `ProtectSystem=strict` mounts the root tree read-only except the explicitly listed state directory.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Chạy ứng dụng dạng shell form `CMD app --serve` khiến `/bin/sh -c` giữ `PID 1` và không chuyển tiếp `SIGTERM` xuống app → mỗi lần deploy phải chờ timeout 30s rồi bị `SIGKILL`.',
      en: 'Using shell form `CMD app --serve` makes `/bin/sh -c` hold `PID 1` without forwarding `SIGTERM`, forcing 30-second deploy stalls ending in `SIGKILL`.',
    },
    {
      vi: 'Xóa file log nóng bằng `rm` rồi thắc mắc tại sao `df -h` không giảm — vì tiến trình vẫn giữ open fd tới inode cũ cho tới khi restart hoặc `kill -USR1` (logrotate `copytruncate`/signal).',
      en: 'Deleting active logs with `rm` leaves blocks pinned by open file descriptors until the daemon reopens its log file or restarts.',
    },
    {
      vi: 'Chạy service backend bằng user `root` trên VM Linux thay vì system user riêng (`--shell /usr/sbin/nologin`) khiến một lỗi RCE nhỏ lập tức chiếm toàn bộ host.',
      en: 'Running application daemons as `root` instead of a dedicated nologin system user turns any remote code bug into instant full-host compromise.',
    },
    {
      vi: 'Nhầm `load average` cao luôn là nghẽn CPU — trên Linux, load tính cả tiến trình ở trạng thái **uninterruptible sleep (`D`)** đang chờ ổ đĩa hoặc NFS treo.',
      en: 'Assuming high `load average` always means saturated CPU — Linux includes **uninterruptible sleep (`D`)** tasks stalled on disk or NFS I/O.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f1-q1',
      question: {
        vi: 'Container dừng đột ngột với exit code `137` trong khi code ứng dụng không in traceback nào. Nguyên nhân phổ biến nhất và lệnh nào xác minh trên host?',
        en: 'A container terminates with exit code `137` and zero application stack traces. What is the likeliest cause and how do you confirm it?',
      },
      answer: {
        vi: '`137 = 128 + 9 (SIGKILL)`, phổ biến nhất là kernel OOM-killer giết tiến trình khi vượt `memory.max` (hoặc timeout `SIGTERM`). Xác minh bằng `dmesg -T | grep -i -E "oom|killed process"` hoặc `kubectl describe pod` (xem `Reason: OOMKilled`).',
        en: '`137 = 128 + 9 (SIGKILL)`, most commonly fired by the kernel OOM-killer when hitting `memory.max` (or grace-period expiry). Confirm with `dmesg -T | grep -i -E "oom|killed process"` or `Last State: Reason: OOMKilled` in `kubectl describe`.',
      },
    },
    {
      id: 'do-f1-q2',
      question: {
        vi: '`df -h` báo ổ `/` chỉ dùng 62% nhưng ứng dụng vẫn ném lỗi `No space left on device`. Hai nguyên nhân khác nhau cần kiểm tra ngay là gì?',
        en: '`df -h` reports `/` is only 62% used, yet writes fail with `No space left on device`. Which two checks distinguish the real culprits?',
      },
      answer: {
        vi: 'Chạy `df -i` kiểm tra **cạn inode** (quá nhiều file nhỏ), và kiểm tra thêm mount point khác (ví dụ `/var/log` hay `/tmp` đã đầy 100%) hoặc quota filesystem.',
        en: 'Run `df -i` to check **inode exhaustion** from millions of tiny files, and verify whether a separate mount (like `/tmp` or `/var/log`) or filesystem quota hit 100%.',
      },
    },
    {
      id: 'do-f1-q3',
      question: {
        vi: 'Trong môi trường container Linux, namespaces và cgroups khác nhau ở điểm cốt lõi nào?',
        en: 'What is the fundamental distinction between Linux namespaces and cgroups in container isolation?',
      },
      answer: {
        vi: '**Namespaces** giới hạn những gì tiến trình **có thể thấy** (PID, network, mounts, hostname, UID). **cgroups** giới hạn lượng tài nguyên tiến trình **có thể tiêu thụ** (RAM, CPU, I/O, số PID).',
        en: '**Namespaces** control what a process **can see** (PIDs, network stack, mounts, hostname, UIDs). **cgroups** cap how much resource a process **can consume** (memory, CPU, I/O, PID count).',
      },
    },
    {
      id: 'do-f1-q4',
      question: {
        vi: 'Bạn đã `rm /var/log/api.log` (18 GB) để cứu server sắp đầy ổ, nhưng `df -h` vẫn báo 98%. Cách giải phóng an toàn mà không mất cấu hình?',
        en: 'You ran `rm /var/log/api.log` (18 GB) on a nearly full disk, yet `df -h` stays at 98%. How do you safely reclaim the space?',
      },
      answer: {
        vi: 'Chạy `lsof +L1 | grep api.log` để lấy PID đang giữ fd cũ, rồi gửi tín hiệu reopen log (`systemctl reload api` hoặc `kill -USR1 <pid>`) — hoặc restart dịch vụ có kiểm soát; lần sau nên `truncate -s 0` thay vì `rm`.',
        en: 'Locate the holding PID with `lsof +L1 | grep api.log`, then ask the daemon to reopen logs (`systemctl reload` / `kill -USR1`) or do a graceful restart. Next time, use `truncate -s 0` instead of `rm`.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'systemd.service(5) — Service Unit Configuration',
      authorOrSource: 'freedesktop.org / systemd',
      kind: 'docs',
      url: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html',
      sectionHint: {
        vi: 'Tập trung mục `Type=`, `Restart=`, `ExecReload=` và `TimeoutStopSec=`',
        en: 'Focus on `Type=`, `Restart=`, `ExecReload=`, and `TimeoutStopSec=`',
      },
      whyRead: {
        vi: 'Nguồn chuẩn xác nhất để viết service daemon không rớt request khi restart và tránh vòng lặp crash liên hồi.',
        en: 'Canonical reference for running reliable daemons with proper restart backoff and graceful shutdowns.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'Brendan Gregg — Linux Performance Analysis in 60,000 Milliseconds',
      authorOrSource: 'Brendan Gregg (Netflix)',
      kind: 'blog',
      url: 'https://www.brendangregg.com/linuxperf.html',
      sectionHint: {
        vi: 'Áp dụng sơ đồ công cụ theo từng lớp: CPU, Memory, Block I/O, Network',
        en: 'Study the Linux observability tool map across CPU, memory, block I/O, and network layers',
      },
      whyRead: {
        vi: 'Biến quy trình điều tra server chậm từ phỏng đoán sang checklist 10 lệnh có hệ thống.',
        en: 'Turns chaotic slow-server debugging into a disciplined 60-second checklist backed by kernel counters.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Linux man-pages: namespaces(7) & cgroups(7)',
      authorOrSource: 'man7.org',
      kind: 'docs',
      url: 'https://man7.org/linux/man-pages/index.html',
      sectionHint: {
        vi: 'Tra cứu mục `namespaces(7)`, `cgroups(7)` và `signal(7)`',
        en: 'Read `namespaces(7)`, `cgroups(7)`, and `signal(7)` entries',
      },
      whyRead: {
        vi: 'Hiểu sâu tận gốc các cờ kernel mà Docker, containerd và Kubernetes đang gọi bên dưới.',
        en: 'Shows the exact kernel contracts that Docker, containerd, and Kubernetes rely upon under the hood.',
      },
      estimatedTime: '25 min',
      level: 'deep',
    },
  ],
  resourceIds: ['do-linux-man', 'do-systemd-docs', 'do-linux-perf', 'do-bash-manual'],
};
