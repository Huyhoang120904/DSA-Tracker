import { defineWeek, type LabLesson } from '@/content/schema';

export const week01 = defineWeek<LabLesson>({
  week: 1,
  phase: 1,
  title: {
    vi: 'Linux Internals & Vận hành Shell: Quyền hạn, Tiến trình, systemd & Tài nguyên',
    en: 'Linux Internals & Shell Ops — Permissions, Processes, systemd & Host Triage',
  },
  subtitle: {
    vi: 'Nắm vững ACL, tín hiệu POSIX, OOM killer, unit systemd có sandbox, pipeline xử lý log và chẩn đoán đĩa/inode/fd trong 60 giây đầu.',
    en: 'Master users/ACLs, POSIX signals, the OOM killer, hardened systemd units, log pipelines, and rapid disk/inode/fd triage before touching containers.',
  },
  shortLabel: {
    vi: 'Linux & Shell Ops',
    en: 'Linux & Shell Ops',
  },
  topicKey: 'Linux & Shell',
  lessonTopic: 'Linux Internals & Shell Ops',
  focusPatterns: ['Least-Privilege POSIX', 'systemd Sandboxing', 'USE Method Triage', 'Fd & Inode Hygiene'],
  prerequisites: [],
  mindmap: { cx: 380, y: 38 },
  resourceIds: [
    'do-linux-man',
    'do-systemd-docs',
    'do-linux-perf',
    'do-bash-manual',
    'do-devops-exercises',
    'do-postmortems-gh',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: Sự cố cạn kiệt Inode & File Descriptor dù ổ đĩa còn 40% trống',
      en: 'Postmortem: Inode & File Descriptor Exhaustion Outage with 40% Disk Free',
    },
    category: 'Postmortem',
    durationMinutes: 20,
    keyPoints: [
      {
        vi: 'Triệu chứng gây nhầm lẫn: `df -h` báo còn 40% dung lượng nhưng app báo `No space left on device` (`ENOSPC`) do cạn 100% inode từ hàng triệu session file nhỏ.',
        en: 'Misleading symptom: `df -h` reported 40% free space while services threw `ENOSPC` because millions of tiny session files exhausted 100% of inodes.',
      },
      {
        vi: 'Nguyên nhân song song: một worker bị rò rỉ socket chạm trần `LimitNOFILE=1024`, khiến Nginx và API trả 500 `Too many open files` (`EMFILE`).',
        en: 'Compounding cause: a leaking worker hit `LimitNOFILE=1024`, causing Nginx and API calls to fail with `EMFILE: Too many open files`.',
      },
      {
        vi: 'Khắc phục khẩn cấp không làm mất dữ liệu đang chạy: không `rm` mù file đã mở (dùng `lsof +L1` để kiểm tra deleted-but-open), dọn theo lô với `find ... -delete` và nâng giới hạn qua drop-in systemd.',
        en: 'Safe mitigation: inspect deleted-but-open handles with `lsof +L1`, prune stale files in bounded batches via `find -delete`, and raise `LimitNOFILE` via a systemd drop-in.',
      },
      {
        vi: 'Phòng ngừa dài hạn: chuyển session sang Redis/TMPFS có TTL, bật alert khi inode hoặc fd utilization vượt 80% và thêm `TasksMax`/`MemoryMax` cho mỗi unit.',
        en: 'Permanent fixes: move ephemeral sessions to Redis with TTLs, alert on inode and fd usage above 80%, and enforce per-unit `TasksMax` and `MemoryMax` limits.',
      },
    ],
    interviewPrompt: {
      vi: 'Một server Linux báo `No space left on device` dù `df -h` vẫn còn 50 GB trống, và sau đó một process khác báo `Too many open files`. Bạn kiểm tra những lệnh nào theo thứ tự và phòng ngừa ra sao?',
      en: 'A Linux host throws `No space left on device` even though `df -h` shows 50 GB free, while another daemon reports `Too many open files`. Which commands do you run in order, and how do you prevent a repeat?',
    },
    resourceIds: ['do-linux-man', 'do-linux-perf', 'do-systemd-docs', 'do-postmortems-gh'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 'do-linux-systemd',
    mentalModel: {
      vi: 'Mọi container, Kubernetes pod hay node cloud rốt cuộc đều là các tiến trình Linux được kernel cô lập và giám sát. Hãy giữ trong đầu 4 lớp vật lý của một host: (1) **Danh tính & Quyền** (UID/GID, POSIX bits, ACL, sudoers), (2) **Vòng đời tiến trình** (`fork/exec`, tín hiệu `SIGTERM → SIGKILL`, exit code `128+N`, OOM score), (3) **Bộ quản lý dịch vụ systemd** (dependency graph, cgroup v2 `MemoryMax`/`CPUQuota`, sandboxing `ProtectSystem=strict`, log tập trung ở `journalctl`), và (4) **Hệ thống tệp & Kernel limits** (block vs inode, deleted-but-open fd, `ulimit` / `fs.file-max`).',
      en: 'Every container, Kubernetes pod, and cloud VM is ultimately a Linux process managed by the kernel. Anchor your mental model around four host layers: (1) **Identity & Permissions** (UID/GID, POSIX mode bits, ACLs, scoped `sudo`), (2) **Process Lifecycle** (`fork/exec`, `SIGTERM → SIGKILL`, `128+N` exit codes, OOM scores), (3) **systemd Supervision** (dependency ordering, cgroup v2 `MemoryMax`/`CPUQuota`, sandboxing like `ProtectSystem=strict`, structured `journalctl`), and (4) **Filesystems & Limits** (blocks vs inodes, deleted-but-open descriptors, `LimitNOFILE` / `fs.file-max`).',
    },
    analogy: {
      vi: 'Hãy coi kernel Linux như ban quản lý một tòa nhà văn phòng: UID/ACL là thẻ từ ra vào từng tầng, `systemd` là lễ tân điều phối thang máy, tự khởi động lại dịch vụ khi mất điện và khóa phòng server không cho nhân viên tự ý vào kho; còn inode là số lượng ổ khóa tủ hồ sơ (hết ổ khóa thì dù kho còn rộng vẫn không mở thêm hồ sơ mới được).',
      en: 'Think of the Linux kernel as building management: UID/ACLs are keycards for each floor, `systemd` is the operations desk that starts utilities in order, restarts crashed services, and sandboxes rooms, while inodes are filing-cabinet labels — run out of labels and you cannot store a single new note even with half a room empty.',
    },
    diagramCaption: {
      vi: 'Sơ đồ vòng đời một daemon trên Linux: từ `systemd` unit nạp cấu hình/cgroup sandbox đến process chạy dưới user không đặc quyền, ghi log ra stdout/journald và tương tác filesystem qua VFS (blocks, inodes, open fds).',
      en: 'Linux daemon lifecycle: `systemd` applies cgroup limits and sandbox directives before spawning an unprivileged process whose stdout feeds `journald` and whose file/socket access passes through VFS inodes and descriptor tables.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Cần cấp quyền truy cập thư mục log/config cho nhiều team mà không `chmod 777`',
          en: 'Multiple teams or services need scoped access to shared files without `chmod 777`',
        },
        pattern: 'Least-Privilege POSIX + ACL',
        complexity: 'chmod · setfacl',
        why: {
          vi: 'Kết hợp nhóm phụ, SGID (`2770`) và default ACL để file mới tự thừa hưởng quyền chuẩn xác.',
          en: 'Combine supplemental groups, SGID (`2770`), and default ACLs so new files inherit exact least-privilege access.',
        },
      },
      {
        signal: {
          vi: 'App chết âm thầm, ngốn RAM kéo sập SSH hoặc không tự chạy lại sau reboot',
          en: 'Daemons die silently, starve SSH of RAM, or fail to restart after reboot',
        },
        pattern: 'systemd Sandboxing & Cgroups',
        complexity: 'MemoryMax · Restart=',
        why: {
          vi: 'Unit file chuẩn đặt `User=`, `MemoryMax=`, `Restart=on-failure` và `ProtectSystem=strict` để cô lập bán kính nổ.',
          en: 'Declarative units enforce `User=`, `MemoryMax=`, `Restart=on-failure`, and `ProtectSystem=strict` to bound blast radius.',
        },
      },
      {
        signal: {
          vi: 'Host chậm bất thường, load average tăng vọt hoặc HTTP 502 không rõ nguyên nhân',
          en: 'Host feels sluggish, load average spikes, or 502 errors appear suddenly',
        },
        pattern: 'USE Method 60-Second Triage',
        complexity: 'uptime · vmstat · ss',
        why: {
          vi: 'Kiểm tra tuần tự Utilization, Saturation, Errors cho CPU, RAM, Disk I/O và Network thay vì đoán mò.',
          en: 'Check Utilization, Saturation, and Errors systematically across CPU, memory, disk I/O, and sockets instead of guessing.',
        },
      },
      {
        signal: {
          vi: 'Báo lỗi `ENOSPC` / `EMFILE` hoặc xóa file lớn mà dung lượng trống không tăng',
          en: '`ENOSPC`/`EMFILE` errors or freed space fails to appear after deleting huge logs',
        },
        pattern: 'Fd & Inode Hygiene',
        complexity: 'df -i · lsof +L1',
        why: {
          vi: 'Phân biệt cạn block vs cạn inode và tìm process còn giữ handle tới file đã unlink.',
          en: 'Distinguish block vs inode exhaustion and locate processes holding open descriptors to unlinked files.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Khung systemd Hardened Service & Checklist Triage 60 giây',
        en: 'Hardened systemd Service Template & 60-Second Triage Checklist',
      },
      code: `# /etc/systemd/system/payments-api.service
[Unit]
Description=Payments API Daemon
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=payments
Group=payments
ExecStart=/usr/local/bin/payments-api --port 8080
Restart=on-failure
RestartSec=3s
TimeoutStopSec=15s
LimitNOFILE=65536
MemoryMax=512M
CPUQuota=150%
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/var/lib/payments

[Install]
WantedBy=multi-user.target

# === 60-SECOND TRIAGE SEQUENCE ===
# uptime; dmesg -T | tail -n 20; vmstat 1 5
# df -h && df -i && lsof +L1 | head -n 20
# journalctl -u payments-api --since "15 min ago" -p err..emerg`,
    },
    dryRun: {
      input: 'Incident: "payments-api returns 500s; ssh is slow; systemctl shows activating (auto-restart)"',
      steps: [
        {
          vi: 'Chạy `systemctl status payments-api` và `journalctl -u payments-api -n 50`: thấy exit code `137` (`status=9/KILL`), nghi vấn OOM killer.',
          en: 'Run `systemctl status payments-api` and `journalctl -u payments-api -n 50`: status `9/KILL` (exit 137) points straight to OOM or forced kill.',
        },
        {
          vi: 'Xác nhận qua `dmesg -T | grep -i -E "oom|killed process"`: nhân kernel đã bắn tiến trình khi RSS vượt `MemoryMax=512M` do rò rỉ cache nội bộ.',
          en: 'Confirm via `dmesg -T | grep -i -E "oom|killed process"`: kernel killed the process inside its cgroup after RSS breached `MemoryMax=512M`.',
        },
        {
          vi: 'Kiểm tra thêm `df -i` và `ss -s`: phát hiện `/var/log` không đầy block nhưng còn file deleted-but-open 12 GB từ logrotate cũ (`lsof +L1`).',
          en: 'Check `df -i` and `ss -s`: disk blocks look low because a rotated 12 GB file is still held open (`lsof +L1`) by a stale worker.',
        },
        {
          vi: 'Rollback release lỗi, reload daemon có `copytruncate`/USR1 để nhả fd, rồi đặt `MemoryHigh=400M` + alert `journald` và Prometheus sớm hơn ngưỡng kill.',
          en: 'Roll back the leaking release, signal log reopen (`USR1`) to release the unlinked fd, and set `MemoryHigh=400M` plus early memory alerting.',
        },
      ],
      output: 'Root cause isolated in <4 min · Service stabilized without reboot · 12 GB reclaimed',
    },
    pitfalls: [
      {
        vi: 'Dùng `chmod 777` hoặc chạy daemon bằng `root` để "fix nhanh" lỗi permission — mở toang quyền ghi/leo thang đặc quyền.',
        en: 'Running `chmod 777` or starting apps as `root` to silence permission errors — creating instant privilege-escalation paths.',
      },
      {
        vi: 'Dùng `kill -9` ngay lập tức mà không thử `SIGTERM` (`kill -15`) trước, làm đứt giao dịch đang commit và bỏ sót file lock.',
        en: 'Reaching for `kill -9` (`SIGKILL`) before `SIGTERM`, aborting in-flight transactions and stranding temporary lockfiles.',
      },
      {
        vi: 'Dùng `rm` xóa file log khổng lồ đang được app giữ file descriptor mở: tên file biến mất nhưng block đĩa KHÔNG được giải phóng.',
        en: 'Deleting a huge active log with `rm`: the directory entry disappears, yet disk blocks stay allocated until the process closes its fd.',
      },
      {
        vi: 'Sửa trực tiếp unit gốc trong `/lib/systemd/system/` thay vì tạo drop-in `/etc/systemd/system/<unit>.d/override.conf` — bị ghi đè khi update OS.',
        en: 'Editing vendor units under `/lib/systemd/system/` instead of drop-ins in `/etc/systemd/system/<unit>.d/override.conf`, which package upgrades overwrite.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w1-permissions',
        title: {
          vi: 'Quyền POSIX, Bit đặc biệt (SGID/Sticky) & ACL',
          en: 'POSIX Permissions, Special Bits (SGID/Sticky) & ACLs',
        },
        explanation: {
          vi: 'Mô hình quyền Linux xoay quanh UID/GID của tiến trình so với cặp owner:group của inode. Khi cấu trúc team phức tạp hơn 1 group duy nhất, POSIX ACL (`setfacl`/`getfacl`) cho phép cấp quyền chi tiết theo từng user/group mà vẫn giữ tính minh bạch và audit được.',
          en: 'Linux access checks match process UID/GID against each inode owner, group, and mode bits. When multiple teams share directories beyond a single Unix group, POSIX ACLs (`setfacl`/`getfacl`) grant granular permissions without resorting to world-writable modes.',
        },
        bullets: [
          {
            vi: 'Đặt **SGID (`2770`)** trên thư mục chung để mọi file/thư mục con mới tự thừa hưởng group của thư mục cha.',
            en: 'Set **SGID (`2770`)** on shared directories so newly created files inherit the directory group automatically.',
          },
          {
            vi: 'Đặt **Sticky bit (`1777`)** như `/tmp` để user chỉ xóa được file của chính mình dù cùng có quyền ghi.',
            en: 'Use the **sticky bit (`1777`)** on shared temp dirs so users can only unlink files they own.',
          },
          {
            vi: 'Dùng **default ACL** (`setfacl -d -m g:ops:rx`) thay vì chạy `chmod -R` lặp đi lặp lại trong cron.',
            en: 'Apply **default ACLs** (`setfacl -d -m g:ops:rx`) instead of fragile periodic `chmod -R` cron hacks.',
          },
        ],
        keyInsight: {
          vi: 'Trên thư mục, bit `x` là quyền đi xuyên qua (`cd`/stat), còn bit `r` mới là quyền liệt kê tên file — thiếu `x` sẽ gây lỗi khó hiểu dù có `r`.',
          en: 'On directories, `x` grants traversal (`stat`/`cd`) while `r` only lists names — omitting `x` causes confusing permission failures even when `r` is set.',
        },
      },
      {
        id: 'do-w1-signals',
        title: {
          vi: 'Vòng đời Tiến trình, Tín hiệu POSIX & OOM Killer',
          en: 'Process Lifecycle, POSIX Signals & the OOM Killer',
        },
        explanation: {
          vi: 'Khi bạn tắt service hay scale down pod, kernel gửi tín hiệu POSIX cho tiến trình. Hiểu rõ sự khác biệt giữa `SIGTERM` (cho phép graceful shutdown), `SIGHUP` (reload config), `SIGKILL` (kernel cưỡng chế cắt tức thì) và mã thoát `128 + signal` giúp bạn đọc log crash chỉ trong vài giây.',
          en: 'Stopping a service or draining a pod delivers POSIX signals from the kernel. Knowing `SIGTERM` (graceful shutdown), `SIGHUP` (config reload), `SIGKILL` (unstoppable termination), and `128 + signal` exit codes turns opaque crash logs into immediate diagnoses.',
        },
        bullets: [
          {
            vi: 'Mã thoát **`137`** = `128 + 9` (`SIGKILL`, thường do OOM killer hoặc timeout shutdown); **`143`** = `128 + 15` (`SIGTERM` chuẩn).',
            en: 'Exit code **`137`** = `128 + 9` (`SIGKILL`, often OOM or shutdown timeout); **`143`** = `128 + 15` (clean `SIGTERM`).',
          },
          {
            vi: 'Tiến trình zombie (`Z`) không tốn RAM nhưng chiếm entry PID table cho tới khi tiến trình cha gọi `wait()`; phải xử lý từ parent chứ không `kill -9` zombie.',
            en: 'Zombie (`Z`) processes hold zero RAM but occupy PID slots until their parent calls `wait()`; fix or restart the parent, not the zombie.',
          },
          {
            vi: 'Dùng `oom_score_adj` hoặc cgroup `MemoryHigh`/`MemoryMax` để tránh một worker phụ kéo sập `sshd` hoặc `journald`.',
            en: 'Bound workloads with cgroup `MemoryHigh`/`MemoryMax` so a leaking worker never takes down `sshd` or `journald`.',
          },
        ],
        keyInsight: {
          vi: 'Một app không bắt `SIGTERM` sẽ khiến mỗi lần deploy phải đợi hết `TimeoutStopSec` rồi bị `SIGKILL`, gây 502 và rớt request.',
          en: 'Any daemon ignoring `SIGTERM` stalls every deploy until `TimeoutStopSec` expires and `SIGKILL` drops in-flight requests.',
        },
      },
      {
        id: 'do-w1-systemd',
        title: {
          vi: 'systemd Units, Cgroup v2 & Hardening thực chiến',
          en: 'systemd Units, Cgroup v2 & Production Hardening',
        },
        explanation: {
          vi: '`systemd` vừa là trình quản lý tiến trình PID 1 vừa là lớp sandbox bảo mật mạnh mẽ mà nhiều đội bỏ phí. Chỉ vài dòng chỉ thị như `ProtectSystem=strict`, `NoNewPrivileges=true` và `PrivateTmp=true` đã chặn đứng phần lớn kỹ thuật khai thác hậu xâm nhập.',
          en: '`systemd` doubles as PID 1 service manager and a lightweight security sandbox. Adding `ProtectSystem=strict`, `NoNewPrivileges=true`, and `PrivateTmp=true` neutralizes common post-exploitation techniques without Docker overhead.',
        },
        bullets: [
          {
            vi: 'Luôn kiểm tra điểm bảo mật bằng **`systemd-analyze security <unit>`** và kiểm chứng cú pháp bằng **`systemd-analyze verify`**.',
            en: 'Score hardening with **`systemd-analyze security <unit>`** and lint unit files via **`systemd-analyze verify`**.',
          },
          {
            vi: 'Ghi đè cấu hình gói bằng `systemctl edit <unit>` (tạo drop-in) và luôn chạy `systemctl daemon-reload` sau khi chỉnh file.',
            en: 'Customize vendor units via `systemctl edit <unit>` drop-ins and reload with `systemctl daemon-reload`.',
          },
          {
            vi: 'Đặt `StartLimitIntervalSec` và `StartLimitBurst` hợp lý để phát hiện crash loop sớm thay vì spam restart vô tận.',
            en: 'Configure `StartLimitIntervalSec` and `StartLimitBurst` to avoid silent infinite crash-loop CPU spin.',
          },
        ],
        keyInsight: {
          vi: 'Coi `systemd` như "container nhẹ trên bare-metal": một unit có `User=`, `MemoryMax=` và `ProtectSystem=strict` an toàn hơn gấp nhiều lần script `nohup &`.',
          en: 'Treat `systemd` as native host isolation: a unit with `User=`, `MemoryMax=`, and `ProtectSystem=strict` outclasses ad-hoc `nohup &` scripts every time.',
        },
      },
      {
        id: 'do-w1-storage-fds',
        title: {
          vi: 'Disk, Inodes, File Descriptors & Đường ống Log',
          en: 'Disks, Inodes, File Descriptors & Text Pipelines',
        },
        explanation: {
          vi: 'Trên Linux, mọi thứ từ file thường, thư mục đến TCP socket đều là file descriptor trỏ tới inode. Khi chẩn đoán sự cố hiệu năng hay đầy đĩa, kết hợp `df -h`, `df -i`, `du -xhd1`, `lsof +L1` và pipeline `awk`/`jq` sẽ rút ngắn thời gian tìm gốc rễ từ hàng giờ xuống vài phút.',
          en: 'In Linux, regular files, directories, pipes, and sockets all consume file descriptors referencing inodes. Pairing `df -h`, `df -i`, `du -xhd1`, `lsof +L1`, and crisp `awk`/`jq` pipelines compresses root-cause isolation from hours to minutes.',
        },
        bullets: [
          {
            vi: 'Dùng **`truncate -s 0 /path/to/log`** chỉ khi thực sự khẩn cấp để nhả block ngay mà không làm đứt fd; giải pháp đúng là sửa `logrotate` gửi `USR1`.',
            en: 'Use **`truncate -s 0 <file>`** only as an emergency valve to reclaim blocks while keeping the fd valid; fix `logrotate` signaling long term.',
          },
          {
            vi: 'Phân biệt **`du -sh`** (tổng block duyệt qua cây thư mục) vs **`df -h`** (metadata superblock toàn filesystem gồm cả file đã xóa nhưng chưa đóng fd).',
            en: 'Know why **`df -h`** can exceed **`du -sh`**: `df` reads filesystem metadata including unlinked-but-open files invisible to `du`.',
          },
          {
            vi: 'Với log JSON, ưu tiên **`jq -r`** thay vì regex `grep/sed` mong manh để lọc trường `status >= 500` và tính tần suất chính xác.',
            en: 'On JSON logs, reach for **`jq -r`** instead of brittle regexes to filter `status >= 500` and aggregate error counts reliably.',
          },
        ],
        keyInsight: {
          vi: 'Luôn kiểm tra song song 3 giới hạn: block (`df -h`), inode (`df -i`) và fd (`cat /proc/<pid>/limits` vs `ls /proc/<pid>/fd | wc -l`).',
          en: 'Always inspect all three storage/handle ceilings together: blocks (`df -h`), inodes (`df -i`), and fds (`/proc/<pid>/limits` vs open fd count).',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w1-q1',
        quote: {
          vi: 'Với mỗi tài nguyên hệ thống, hãy kiểm tra 3 chỉ số: Utilization (mức bận), Saturation (hàng đợi chờ) và Errors (sự kiện lỗi).',
          en: 'For every resource, check Utilization, Saturation, and Errors — this checklist turns chaotic outages into disciplined elimination.',
        },
        takeaway: {
          vi: 'Phương pháp USE của Brendan Gregg ngăn bạn nhảy vào tối ưu CPU khi nút thắt thực sự nằm ở Disk I/O queue hoặc cạn fd.',
          en: 'Paraphrased from Brendan Gregg’s Linux Performance guide: USE keeps you from blaming CPU when disk saturation or fd exhaustion is the true culprit.',
        },
        sourceName: 'brendangregg.com',
        articleTitle: 'Linux Performance Analysis (USE Method)',
        url: 'https://www.brendangregg.com/linuxperf.html',
        resourceId: 'do-linux-perf',
      },
      {
        id: 'do-w1-q2',
        quote: {
          vi: 'Sandboxing của systemd thu hẹp quyền truy cập filesystem và kernel ngay cả khi mã ứng dụng xuất hiện lỗ hổng.',
          en: 'Hardening directives in systemd service units shrink filesystem and privilege exposure even if the application binary itself is compromised.',
        },
        takeaway: {
          vi: 'Áp dụng `NoNewPrivileges`, `ProtectSystem=strict` và `PrivateTmp` ngay từ ngày đầu tạo unit.',
          en: 'From systemd.service(5): enable `NoNewPrivileges`, `ProtectSystem=strict`, and `PrivateTmp` as your baseline unit template.',
        },
        sourceName: 'freedesktop.org',
        articleTitle: 'systemd.service(5) Manual',
        url: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html',
        resourceId: 'do-systemd-docs',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w1-mq1',
        question: {
          vi: 'Tại sao xóa một file log 20 GB bằng `rm app.log` xong nhưng `df -h` vẫn báo ổ đĩa đầy 100%?',
          en: 'Why does `df -h` still report 100% disk used immediately after running `rm app.log` on a 20 GB log file?',
        },
        answer: {
          vi: 'Vì một tiến trình vẫn đang giữ file descriptor mở trỏ tới inode đó. Kernel chỉ giải phóng block khi cả link count lẫn open fd count về 0. Hãy tìm PID bằng `lsof +L1` rồi reload/restart service (hoặc truncate khi khẩn cấp).',
          en: 'A running process still holds an open descriptor to that inode. The kernel frees blocks only when both link count and open fd count drop to zero. Inspect with `lsof +L1` and signal/restart the owner process.',
        },
      },
      {
        id: 'do-w1-mq2',
        question: {
          vi: 'Dịch vụ thoát với `status=9/KILL` (mã 137) khác gì với `status=15/TERM` (mã 143)?',
          en: 'What is the operational difference between a service exiting with `137` (`SIGKILL`) versus `143` (`SIGTERM`)?',
        },
        answer: {
          vi: '`143` nghĩa là app nhận yêu cầu dừng lịch sự (`SIGTERM`, có thể tự dọn dẹp). `137` nghĩa là bị kernel giết cưỡng chế không kịp phản hồi — thường do vượt `MemoryMax`/OOM killer hoặc treo quá `TimeoutStopSec`.',
          en: '`143` means the daemon received a graceful `SIGTERM` shutdown request. `137` means unconditional `SIGKILL` termination — most commonly from the OOM killer, cgroup `MemoryMax`, or timing out past `TimeoutStopSec`.',
        },
      },
      {
        id: 'do-w1-mq3',
        question: {
          vi: 'Vì sao không nên sửa trực tiếp `/lib/systemd/system/nginx.service` để tăng `LimitNOFILE`?',
          en: 'Why should you avoid editing `/lib/systemd/system/nginx.service` directly to raise `LimitNOFILE`?',
        },
        answer: {
          vi: 'Bản cập nhật gói `apt`/`dnf` sau này sẽ ghi đè file trong `/lib/systemd/system/`. Hãy dùng `systemctl edit nginx` để tạo drop-in `/etc/systemd/system/nginx.service.d/override.conf` an toàn qua các lần nâng cấp.',
          en: 'Package upgrades overwrite vendor units inside `/lib/systemd/system/`. Use `systemctl edit nginx` to write a drop-in under `/etc/systemd/system/nginx.service.d/override.conf` that persists cleanly across upgrades.',
        },
      },
    ],
    resourceIds: [
      'do-linux-man',
      'do-systemd-docs',
      'do-linux-perf',
      'do-bash-manual',
      'do-devops-exercises',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w1-users-acls',
      day: 0,
      title: 'Users, Least-Privilege Groups, SGID & POSIX ACLs',
      difficulty: 'Easy',
      pattern: 'Least-Privilege POSIX',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://man7.org/linux/man-pages/index.html',
      referenceSource: 'man7.org',
      objective: {
        vi: 'Thiết lập thư mục triển khai dùng chung cho service user `app` và nhóm `deployers` bằng SGID + default ACL thay vì `chmod 777`.',
        en: 'Configure a shared deployment directory for service user `app` and group `deployers` using SGID and default ACLs instead of `chmod 777`.',
      },
      environment: 'Ubuntu 24.04 · acl package · sudo',
      prerequisites: [
        { vi: 'Hiểu quyền `r/w/x` cơ bản và giá trị octal `0750`, `2770`.', en: 'Basic familiarity with POSIX `r/w/x` bits and octal modes (`0750`, `2770`).' },
        { vi: 'Đã cài tiện ích `acl` (`getfacl`/`setfacl`).', en: 'The `acl` utilities (`getfacl`/`setfacl`) are installed on the host.' },
      ],
      steps: [
        { vi: 'Tạo service user không có shell đăng nhập (`app`) và nhóm `deployers`, sau đó tạo `/srv/myapp/releases`.', en: 'Create a non-login service account (`app`), a `deployers` group, and `/srv/myapp/releases`.' },
        { vi: 'Đặt ownership `app:deployers` và mode `2770` (bật SGID để file con giữ nguyên group `deployers`).', en: 'Assign ownership `app:deployers` and mode `2770` so SGID preserves group ownership on new files.' },
        { vi: 'Áp default ACL chỉ-đọc cho nhóm `auditors` và thử tạo file mới để kiểm chứng tính kế thừa.', en: 'Apply a default read-execute ACL for an `auditors` group and create a test file to confirm inheritance.' },
        { vi: 'Cấu hình quy tắc `sudoers` tối thiểu trong `/etc/sudoers.d/deployers` bằng `visudo -cf` chỉ cho phép restart 1 service.', en: 'Write a minimal `/etc/sudoers.d/deployers` rule validated with `visudo -cf` allowing only a single service restart.' },
      ],
      configSkeleton: {
        filename: 'setup-acls.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

groupadd -f deployers
groupadd -f auditors
id -u app &>/dev/null || useradd --system --no-create-home --shell /usr/sbin/nologin app

install -d -o app -g deployers -m 2770 /srv/myapp/releases
setfacl -m g:auditors:rx /srv/myapp/releases
setfacl -d -m g:deployers:rwx,g:auditors:rx /srv/myapp/releases

cat <<'EOF' >/etc/sudoers.d/deployers
%deployers ALL=(root) NOPASSWD: /usr/bin/systemctl restart myapp.service
EOF
chmod 0440 /etc/sudoers.d/deployers
visudo -cf /etc/sudoers.d/deployers`,
      },
      verificationChecks: [
        {
          command: 'stat -c "%a %U:%G %n" /srv/myapp/releases',
          expected: { vi: 'Trả về `2770 app:deployers /srv/myapp/releases` (bit SGID là số `2`).', en: 'Outputs `2770 app:deployers /srv/myapp/releases` showing the SGID bit `2`.' },
        },
        {
          command: 'getfacl -p /srv/myapp/releases',
          expected: { vi: 'Có cả `group:auditors:r-x` và `default:group:auditors:r-x` kèm `default:group:deployers:rwx`.', en: 'Displays both `group:auditors:r-x` and `default:group:auditors:r-x` alongside `default:group:deployers:rwx`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao user thuộc `auditors` vẫn gặp `Permission denied` dù đã đặt ACL cho thư mục `releases`?', en: 'Why does an `auditors` member still get `Permission denied` even after ACLs are set on `releases`?' },
          answer: { vi: 'Kiểm tra quyền `x` trên thư mục cha `/srv/myapp` — thiếu bit traversal ở bất kỳ cấp cha nào sẽ chặn đường vào thư mục con.', en: 'Check the execute (`x`) bit on parent directory `/srv/myapp` — lacking traversal permission on any ancestor blocks entry.' },
        },
        {
          question: { vi: 'Cú pháp sai trong `/etc/sudoers.d/` gây hậu quả gì và cách phòng ngừa?', en: 'What happens if `/etc/sudoers.d/` contains a syntax error, and how do you avoid locking yourself out?' },
          answer: { vi: 'File sudoers lỗi có thể làm hỏng toàn bộ quyền `sudo`. Luôn validate bằng `visudo -cf <file>` (hoặc soạn qua `visudo -f`) trước khi thoát session root.', en: 'A broken drop-in can break `sudo` host-wide. Always validate with `visudo -cf <file>` or edit with `visudo -f` while keeping a backup root shell open.' },
        },
      ],
      tools: ['do-tool-linux-cli'],
      hint: {
        vi: 'Kiểm tra dấu `+` ở cuối chuỗi quyền khi chạy `ls -ld` — đó là dấu hiệu inode đã gắn ACL.',
        en: 'Look for the trailing `+` in `ls -ld` output confirming POSIX ACL entries are active on the directory.',
      },
      edgeCases: [
        { vi: 'Tạo `sudoers` drop-in với mode khác `0440` khiến `sudo` bỏ qua file đó.', en: 'Creating a sudoers drop-in without `0440` permissions causes `sudo` to ignore it.' },
        { vi: 'Mask ACL bị hạ xuống `r--` sau khi ai đó chạy `chmod` làm nhóm `deployers` mất quyền ghi hiệu lực.', en: 'Running `chmod` on an ACL-enabled directory lowers the ACL mask, silently revoking effective write access.' },
        { vi: 'Gán shell `/bin/bash` cho service user làm tăng bề mặt tấn công nếu lộ khóa SSH.', en: 'Leaving `/bin/bash` on a daemon account widens attack surface instead of setting `/usr/sbin/nologin`.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w1-processes-signals-oom',
      day: 1,
      title: 'Processes, POSIX Signals, Zombies & OOM Score Inspection',
      difficulty: 'Easy',
      pattern: 'POSIX Signal Handling',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://man7.org/linux/man-pages/index.html',
      referenceSource: 'man7.org',
      objective: {
        vi: 'Mô phỏng tiến trình xử lý `SIGTERM` graceful vs `SIGKILL`, phát hiện zombie và đọc thông tin OOM score qua `/proc`.',
        en: 'Simulate graceful `SIGTERM` vs abrupt `SIGKILL` shutdown, inspect process trees for zombies, and read OOM killer scores from `/proc`.',
      },
      environment: 'Ubuntu 24.04 · bash · procps',
      prerequisites: [
        { vi: 'Biết đọc PID và cột trạng thái (`R`, `S`, `D`, `Z`) trong `ps aux`.', en: 'Able to read PIDs and state flags (`R`, `S`, `D`, `Z`) in `ps aux`.' },
        { vi: 'Quen với chuyển hướng tiến trình nền và `wait` cơ bản trong shell.', en: 'Basic familiarity with background jobs and shell `wait`.' },
      ],
      steps: [
        { vi: 'Chạy script `signal-demo.sh` có bẫy `SIGTERM` và `SIGHUP`, lưu PID ra file tạm.', en: 'Run `signal-demo.sh` trapping `SIGTERM` and `SIGHUP` and record its PID.' },
        { vi: 'Gửi `kill -HUP $PID` để kiểm chứng reload config không ngắt tiến trình, sau đó gửi `kill -TERM $PID` để xem shutdown sạch.', en: 'Send `kill -HUP $PID` to verify live reload, then send `kill -TERM $PID` to watch graceful drain.' },
        { vi: 'Chạy lại và gửi `kill -9 $PID`; kiểm tra exit code `$?` bằng `137` (`128 + 9`).', en: 'Re-run and send `kill -9 $PID`; confirm the shell observes exit code `137` (`128 + 9`).' },
        { vi: 'Kiểm tra `oom_score` và `oom_score_adj` của top 5 tiến trình ngốn RAM trong `/proc`.', en: 'Inspect `oom_score` and `oom_score_adj` for the top memory-consuming processes via `/proc`.' },
      ],
      configSkeleton: {
        filename: 'signal-demo.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

running=1
trap 'echo "[reloaded] config at $(date -Is)"' HUP
trap 'echo "[shutdown] draining in-flight work"; running=0' TERM INT

echo "[started] pid=$$"
while (( running == 1 )); do
  sleep 1
done
echo "[exit] clean shutdown completed"`,
      },
      verificationChecks: [
        {
          command: 'ps -eo pid,ppid,stat,comm --sort=-%mem | head -n 6',
          expected: { vi: 'Hiển thị top tiến trình kèm trạng thái `S`/`R` (không có tiến trình `Z` bất thường).', en: 'Lists top memory consumers with their `S`/`R` state and parent PID.' },
        },
        {
          command: 'for p in $(pgrep -f signal-demo.sh || true); do echo "$p score=$(cat /proc/$p/oom_score) adj=$(cat /proc/$p/oom_score_adj)"; done',
          expected: { vi: 'In ra điểm số OOM từ `0..1000` và `adj` (thường `0`, thấp hơn cho daemon quan trọng).', en: 'Prints kernel `oom_score` (`0..1000`) and `oom_score_adj` for the running process.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao script đang `sleep 60` không thoát ngay lập tức khi nhận `SIGTERM`?', en: 'Why does a shell script running `sleep 60` delay reacting to `SIGTERM`?' },
          answer: { vi: 'Bash chờ lệnh foreground (`sleep`) kết thúc mới chạy handler `trap`. Dùng `sleep 60 & wait $!` để `wait` ngắt ngay khi có tín hiệu.', en: 'Bash waits for foreground external commands to return before running traps. Run `sleep 60 & wait $!` so signals interrupt immediately.' },
        },
        {
          question: { vi: 'Gặp tiến trình trạng thái `D` (Uninterruptible Sleep) thì `kill -9` có tác dụng không?', en: 'Does `kill -9` terminate a process stuck in `D` (uninterruptible sleep) state?' },
          answer: { vi: 'Không — tiến trình đang kẹt trong kernel I/O (thường NFS treo hoặc disk lỗi). Tín hiệu nằm chờ cho đến khi syscall I/O thoát hoặc timeout.', en: 'No — it is blocked inside a kernel I/O syscall (e.g. hung NFS or failing disk) and will only process signals once I/O returns.' },
        },
      ],
      tools: ['do-tool-linux-cli', 'do-tool-bash-python'],
      hint: {
        vi: 'Ghi nhớ công thức mã thoát `128 + signal_num`: `130` (`SIGINT=2`), `137` (`SIGKILL=9`), `143` (`SIGTERM=15`).',
        en: 'Remember `128 + signal_number`: `130` (`SIGINT=2`), `137` (`SIGKILL=9`), `143` (`SIGTERM=15`).',
      },
      edgeCases: [
        { vi: 'Chạy daemon qua wrapper script không dùng `exec` khiến tín hiệu gửi cho shell cha chứ không tới binary con.', en: 'Wrapping a binary without `exec` traps signals at the shell PID instead of delivering them to the app.' },
        { vi: 'Đặt `oom_score_adj=-1000` bừa bãi cho app làm kernel giết nhầm `sshd` khi hết RAM.', en: 'Setting `oom_score_adj=-1000` on an app lets it starve critical daemons like `sshd` during OOM events.' },
        { vi: 'Phát sinh zombie PID storm khi worker cha không `wait()` cho các subprocess đã kết thúc.', en: 'Omitting `wait()` in a parent daemon leaks zombie entries until PID limits saturate.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w1-systemd-journalctl',
      day: 2,
      title: 'Author & Query a Sandboxed systemd Service Unit',
      difficulty: 'Medium',
      pattern: 'systemd Sandboxing',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html',
      referenceSource: 'freedesktop.org',
      objective: {
        vi: 'Viết systemd unit chạy HTTP server Python không đặc quyền có giới hạn RAM/CPU, `Restart=on-failure`, drop-in override và kiểm tra log qua `journalctl`.',
        en: 'Create an unprivileged systemd unit for a Python HTTP daemon with cgroup limits, `Restart=on-failure`, a drop-in override, and `journalctl` log queries.',
      },
      environment: 'Ubuntu 24.04 · systemd · Python 3.12',
      prerequisites: [
        { vi: 'Biết tạo user hệ thống không đặc quyền (bài D0).', en: 'Able to create unprivileged system accounts (from Day 0).' },
        { vi: 'Biết đọc cơ bản exit codes và `SIGTERM` (bài D1).', en: 'Understand exit codes and `SIGTERM` shutdown semantics (from Day 1).' },
      ],
      steps: [
        { vi: 'Tạo file `/etc/systemd/system/demo-api.service` dùng user `demoapi`, `ProtectSystem=strict`, `MemoryMax=128M`, `LimitNOFILE=4096`.', en: 'Author `/etc/systemd/system/demo-api.service` running as `demoapi` with `ProtectSystem=strict`, `MemoryMax=128M`, and `LimitNOFILE=4096`.' },
        { vi: 'Chạy `systemd-analyze verify`, `daemon-reload`, rồi `enable --now demo-api.service`.', en: 'Lint with `systemd-analyze verify`, run `systemctl daemon-reload`, and start with `enable --now demo-api.service`.' },
        { vi: 'Tạo drop-in `/etc/systemd/system/demo-api.service.d/override.conf` để thêm biến môi trường `DEMO_PORT=8091` mà không sửa file gốc.', en: 'Add a drop-in override setting `Environment="DEMO_PORT=8091"` without editing the base unit.' },
        { vi: 'Đánh giá mức độ bảo mật bằng `systemd-analyze security demo-api.service` và lọc log theo thời gian/mức độ với `journalctl`.', en: 'Score unit exposure via `systemd-analyze security demo-api.service` and filter recent logs with `journalctl`.' },
      ],
      configSkeleton: {
        filename: 'demo-api.service',
        language: 'ini',
        code: `[Unit]
Description=Demo HTTP API Service
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=demoapi
Group=demoapi
WorkingDirectory=/srv/demo-api
Environment="DEMO_PORT=8090"
ExecStart=/usr/bin/python3 -m http.server \${DEMO_PORT} --bind 127.0.0.1
Restart=on-failure
RestartSec=3s
TimeoutStopSec=10s
MemoryMax=128M
CPUQuota=50%
LimitNOFILE=4096
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target`,
      },
      verificationChecks: [
        {
          command: 'systemd-analyze verify /etc/systemd/system/demo-api.service && systemctl is-active demo-api.service',
          expected: { vi: 'Không báo lỗi cú pháp và in `active`.', en: 'Zero unit syntax errors and prints `active`.' },
        },
        {
          command: 'journalctl -u demo-api.service --since "10 minutes ago" --no-pager -n 10',
          expected: { vi: 'Hiển thị log khởi động/truy cập HTTP mới nhất thuộc `demo-api.service`.', en: 'Shows recent startup and HTTP request logs scoped to `demo-api.service`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao unit báo `status=203/EXEC` ngay khi khởi động?', en: 'Why does a systemd unit fail immediately with `status=203/EXEC`?' },
          answer: { vi: 'Sai đường dẫn tuyệt đối tới binary, thiếu bit thực thi `+x`, hoặc sai dòng shebang `#!/usr/bin/env ...`. Kiểm tra `ls -l` và SELinux/AppArmor nếu có.', en: 'Wrong absolute binary path, missing `+x` bit, or invalid shebang. Verify the executable path, permissions, and LSM policy.' },
        },
        {
          question: { vi: 'Đã sửa `override.conf` nhưng dịch vụ vẫn chạy cấu hình cũ vì sao?', en: 'Why is the service still ignoring updates written to `override.conf`?' },
          answer: { vi: 'Quên chạy `systemctl daemon-reload` trước `systemctl restart`. systemd đọc unit file từ bản cache trong RAM cho đến khi reload.', en: 'You must run `systemctl daemon-reload` before restarting so PID 1 reloads drop-ins from disk.' },
        },
      ],
      tools: ['do-tool-linux-cli'],
      hint: {
        vi: 'Dùng `systemctl show demo-api -p MemoryMax -p LimitNOFILE -p User` để xác nhận giá trị hiệu lực sau khi gộp drop-in.',
        en: 'Use `systemctl show demo-api -p MemoryMax -p LimitNOFILE -p User` to verify effective merged properties.',
      },
      edgeCases: [
        { vi: 'Quên khai báo `ReadWritePaths=` khi bật `ProtectSystem=strict` khiến app không ghi được state file.', en: 'Forgetting `ReadWritePaths=` under `ProtectSystem=strict` causes silent read-only filesystem errors.' },
        { vi: 'Bind cổng `< 1024` dưới non-root user sẽ fail trừ khi cấp `AmbientCapabilities=CAP_NET_BIND_SERVICE`.', en: 'Binding ports below `1024` as non-root fails unless `AmbientCapabilities=CAP_NET_BIND_SERVICE` is granted.' },
        { vi: 'Quên `--no-pager` khi chạy `journalctl` trong script CI làm pipeline bị treo chờ tương tác.', en: 'Calling `journalctl` inside automation without `--no-pager` can stall waiting on a TTY pager.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w1-pipes-awk-sed-jq',
      day: 3,
      title: 'Log Triage Pipelines with awk, sed & jq',
      difficulty: 'Easy',
      pattern: 'Structured Log Triage',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.gnu.org/software/bash/manual/bash.html',
      referenceSource: 'GNU Bash Manual',
      objective: {
        vi: 'Phân tích nhanh file access log hỗn hợp (text + JSON lines) bằng pipeline `awk`, `sed`, `sort`, `uniq` và `jq` để tìm top IP gây 5xx và tính p95 latency.',
        en: 'Build crisp one-liner pipelines with `awk`, `sed`, `sort`, `uniq`, and `jq` to identify top 5xx client IPs and latency outliers from access logs.',
      },
      environment: 'Ubuntu 24.04 · gawk · sed · jq',
      prerequisites: [
        { vi: 'Hiểu `stdin`, `stdout`, `stderr` và phép nối pipe `|`.', en: 'Comfort with `stdin`/`stdout`/`stderr` redirection and shell pipes.' },
        { vi: 'Cài sẵn `jq` (`apt install -y jq`).', en: '`jq` is installed locally (`apt install -y jq`).' },
      ],
      steps: [
        { vi: 'Sinh dữ liệu mẫu `access.jsonl` chứa 500 dòng log có `ip`, `status`, `path`, `latency_ms`.', en: 'Generate a sample `access.jsonl` file containing `ip`, `status`, `path`, and `latency_ms` fields.' },
        { vi: 'Dùng `jq` lọc toàn bộ request `status >= 500`, gom nhóm và đếm top 5 endpoint lỗi.', en: 'Filter `status >= 500` records with `jq` and aggregate the top 5 failing endpoints.' },
        { vi: 'Dùng `awk` trên file access log dạng space-delimited để tách mã lỗi và tính phần trăm tỷ lệ 5xx.', en: 'Use `awk` on a whitespace-delimited access log to tally status classes and compute the 5xx error ratio.' },
        { vi: 'Dùng `sed` che giấu (redact) token `Bearer ...` trước khi đính kèm log vào ticket sự cố.', en: 'Use `sed -E` to redact `Bearer` tokens before attaching log excerpts to an incident ticket.' },
      ],
      configSkeleton: {
        filename: 'triage-logs.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
LOG_FILE="\${1:?Usage: triage-logs.sh <access.jsonl>}"

echo "=== Top 5xx paths ==="
jq -r 'select(.status >= 500) | .path' "$LOG_FILE" \
  | sort | uniq -c | sort -rn | head -n 5

echo "=== Latency summary (ms) ==="
jq -r '.latency_ms' "$LOG_FILE" \
  | awk '{ sum+=$1; a[NR]=$1 }
    END {
      if (NR==0) exit 0;
      printf "count=%d avg=%.1fms\\n", NR, sum/NR
    }'

echo "=== Redacted sample ==="
head -n 3 "$LOG_FILE" | sed -E 's/(Bearer )[A-Za-z0-9._-]+/\\1[REDACTED]/g'`,
      },
      verificationChecks: [
        {
          command: 'jq -c . sample.jsonl | wc -l',
          expected: { vi: 'Mọi dòng JSON parse hợp lệ không báo lỗi syntax.', en: 'Every line parses cleanly as valid JSON with zero syntax errors.' },
        },
        {
          command: 'bash triage-logs.sh sample.jsonl',
          expected: { vi: 'In 3 mục rõ ràng: top 5xx paths, count/avg latency, và dòng mẫu đã che token `Bearer [REDACTED]`.', en: 'Prints top 5xx paths, count/avg latency, and redacted lines with `Bearer [REDACTED]`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao pipeline trả `0` khi có 1 dòng log hỏng nằm giữa file 1 triệu dòng?', en: 'Why did `jq` abort mid-stream on one corrupted line inside a 1M-line log file?' },
          answer: { vi: 'Dưới `set -e`, 1 dòng không phải JSON làm `jq` exit nonzero. Dùng `jq -R "fromjson? // empty"` để bỏ qua an toàn các dòng hỏng và đếm riêng.', en: 'One malformed line causes `jq` to fail. Use `jq -R "fromjson? // empty"` to skip corrupt lines safely while auditing parse failures separately.' },
        },
        {
          question: { vi: 'Tại sao `sed -i` khác hành vi giữa Linux GNU và macOS BSD?', en: 'Why does `sed -i` break when copied between GNU Linux and macOS?' },
          answer: { vi: 'GNU `sed` nhận `-i` không cần tham số, còn BSD `sed` bắt buộc `-i ""`. Trong script đa nền tảng hãy ghi ra temp file rồi `mv`.', en: 'GNU `sed -i` takes an optional suffix while BSD requires `-i ""`. Prefer writing to a temp file and `mv` for portability.' },
        },
      ],
      tools: ['do-tool-linux-cli', 'do-tool-bash-python'],
      hint: {
        vi: 'Gắn `LC_ALL=C` trước `sort` khi xử lý log hàng triệu dòng để tăng tốc độ sắp xếp gấp nhiều lần.',
        en: 'Prefix `LC_ALL=C` before `sort` on multi-gigabyte logs for a major byte-order throughput speedup.',
      },
      edgeCases: [
        { vi: 'Gọi `uniq -c` trước `sort` chỉ gộp các dòng giống nhau đứng liền kề, làm sai lệch số liệu đếm.', en: 'Running `uniq -c` without `sort` only collapses adjacent duplicates and corrupts frequency counts.' },
        { vi: 'Đọc `stderr` lẫn vào `stdout` khi pipe sang `jq` khiến parse JSON gãy.', en: 'Merging `stderr` warnings into `stdout` before `jq` breaks structured parsing.' },
        { vi: 'Dán thẳng log chưa redact token/cookie vào Slack hoặc ticket public làm lộ credential.', en: 'Sharing raw access logs without redacting `Authorization` headers or session cookies leaks live credentials.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w1-disk-inodes-lsof',
      day: 4,
      title: 'Disk Usage, Inode Exhaustion, Mounts & lsof Audit',
      difficulty: 'Medium',
      pattern: 'Fd & Inode Hygiene',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.brendangregg.com/linuxperf.html',
      referenceSource: 'brendangregg.com',
      objective: {
        vi: 'Tái hiện và xử lý hai sự cố đĩa kinh điển trên filesystem thử nghiệm: cạn inode bởi file nhỏ và file lớn bị `rm` nhưng vẫn còn giữ file descriptor mở.',
        en: 'Reproduce and safely remediate two classic storage outages on a sandbox path: inode saturation from tiny files and an unlinked-but-open giant log.',
      },
      environment: 'Ubuntu 24.04 · util-linux · lsof · loop fs',
      prerequisites: [
        { vi: 'Phân biệt được block dung lượng và metadata inode.', en: 'Understand the difference between data blocks and filesystem inodes.' },
        { vi: 'Có quyền `sudo` để tạo/mount loop image thử nghiệm 50 MB.', en: 'Have `sudo` rights to attach and mount a 50 MB loopback test image.' },
      ],
      steps: [
        { vi: 'Tạo image ext4 50 MB với số inode thấp (`-N 1024`) và mount tại `/mnt/labfs`.', en: 'Create a 50 MB ext4 image capped at 1,024 inodes (`-N 1024`) and mount it at `/mnt/labfs`.' },
        { vi: 'Chạy loop tạo file rỗng đến khi báo `ENOSPC`; chứng minh `df -h` vẫn còn trống trong khi `df -i` đạt `100%`.', en: 'Create empty files until `ENOSPC` triggers; verify `df -h` shows free bytes while `df -i` reads `100%`.' },
        { vi: 'Dọn dẹp, tạo file 25 MB, mở handle bằng tiến trình nền rồi chạy `rm` — dùng `lsof +L1` để tìm PID đang giữ block.', en: 'Open a 25 MB file with a background process and unlink it with `rm`; locate the holding PID via `lsof +L1`.' },
        { vi: 'Chấm dứt hoặc signal PID giữ file và xác nhận `df -h` giải phóng ngay 25 MB; sau đó `umount` và dọn sạch.', en: 'Stop or signal the owning PID, confirm `df -h` reclaims 25 MB immediately, then unmount cleanly.' },
      ],
      configSkeleton: {
        filename: 'repro-storage.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

IMG=/tmp/labfs.img
MNT=/mnt/labfs
truncate -s 50M "$IMG"
mkfs.ext4 -F -N 1024 "$IMG" >/dev/null
mkdir -p "$MNT"
mount -o loop "$IMG" "$MNT"

echo "--- Filling inodes with 0-byte files ---"
for i in $(seq 1 1100); do
  touch "$MNT/f_$i" 2>/dev/null || { echo "Stopped at file #$i"; break; }
done
df -h "$MNT"
df -i "$MNT"

echo "--- Cleanup hint: find $MNT -maxdepth 1 -name 'f_*' -delete ---"`,
      },
      verificationChecks: [
        {
          command: 'df -h /mnt/labfs && df -i /mnt/labfs',
          expected: { vi: '`df -h` còn trống > 80% nhưng `df -i` báo `IUse% = 100%`.', en: '`df -h` still reports >80% free space while `df -i` reports `100%` IUse%.' },
        },
        {
          command: 'lsof +L1 /mnt/labfs',
          expected: { vi: 'Liệt kê tiến trình đang giữ file `(deleted)` kèm cột `SIZE/OFF` đúng ~25 MB.', en: 'Displays the process holding a `(deleted)` handle with its allocated size.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao chạy `rm -f /mnt/labfs/f_*` lại báo `Argument list too long`?', en: 'Why does `rm -f /mnt/labfs/f_*` fail with `Argument list too long`?' },
          answer: { vi: 'Shell bung glob `*` vượt giới hạn `ARG_MAX` của `execve`. Dùng `find /mnt/labfs -name "f_*" -delete` để xóa an toàn theo từng lô.', en: 'Glob expansion exceeds kernel `ARG_MAX`. Use `find /mnt/labfs -name "f_*" -delete` to stream deletions without overflowing argv.' },
        },
        {
          question: { vi: 'Vì sao `umount /mnt/labfs` báo `target is busy`?', en: 'Why does `umount /mnt/labfs` fail with `target is busy`?' },
          answer: { vi: 'Có shell hoặc process đang `cd` hoặc mở file trong `/mnt/labfs`. Dùng `lsof +f -- /mnt/labfs` hoặc `fuser -vm /mnt/labfs` để tìm và đóng trước.', en: 'A shell cwd or open handle still references the mount. Inspect with `fuser -vm /mnt/labfs` or `lsof +f -- /mnt/labfs` before retrying.' },
        },
      ],
      tools: ['do-tool-linux-cli'],
      hint: {
        vi: 'Thêm `-x` vào `du -xhd1 /` để không duyệt nhầm vào `/proc`, `/sys` hay các mount NFS khác.',
        en: 'Pass `-x` to `du -xhd1 /` so it stays on one filesystem and skips `/proc`, `/sys`, and network mounts.',
      },
      edgeCases: [
        { vi: 'Xóa file trên ext4 xong vẫn không cấp phát được file mới nếu không kiểm tra `df -i` và số file trong `/var/lib`.', en: 'Ignoring `df -i` leaves operators chasing disk space when inode count is the true ceiling.' },
        { vi: 'Filesystem root mặc định giữ 5% reserved blocks cho root — app non-root báo đầy sớm hơn `df` hiển thị.', en: 'Ext4 reserves 5% blocks for root by default, causing non-root apps to hit `ENOSPC` before `df` looks full.' },
        { vi: 'Dùng `umount -l` (lazy unmount) che giấu process đang treo I/O thay vì xử lý triệt để.', en: 'Lazy unmount (`-l`) hides live busy handles and can delay disk release indefinitely.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w1-linux-triage-drill',
      day: 5,
      title: 'Saturday Drill: 60-Second Linux Performance Triage',
      difficulty: 'Medium',
      pattern: 'USE Method Triage',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.brendangregg.com/linuxperf.html',
      referenceSource: 'brendangregg.com',
      objective: {
        vi: 'Thực thi bộ 10 lệnh chẩn đoán 60 giây của Brendan Gregg để phân biệt tức thì nút thắt CPU, RAM/swap, Disk I/O và Network saturation.',
        en: 'Execute Brendan Gregg’s 60-second Linux checklist to distinguish CPU, memory/swap, disk I/O, and network saturation under pressure.',
      },
      environment: 'Ubuntu 24.04 · sysstat · procps · iproute2',
      prerequisites: [
        { vi: 'Hoàn thành review queue trong tuần nếu có thẻ Vàng/Đỏ.', en: 'Clear any Yellow/Red spaced-repetition cards from the week first.' },
        { vi: 'Cài `sysstat` và `stress-ng` trên máy lab (không chạy trên production).', en: 'Install `sysstat` and `stress-ng` on a disposable lab host (never prod).' },
      ],
      steps: [
        { vi: 'Tạo 1 kịch bản tải giả lập (CPU-bound hoặc I/O-bound) trong 45 giây bằng `stress-ng --cpu 2 --timeout 45s`.', en: 'Generate a controlled 45-second synthetic CPU or I/O load using `stress-ng`.' },
        { vi: 'Chạy tuần tự script `triage-60s.sh` để thu snapshot load average, `dmesg`, `vmstat`, `mpstat`, `pidstat`, `iostat`, `free` và `ss`.', en: 'Run `triage-60s.sh` capturing load average, `dmesg`, `vmstat`, `mpstat`, `pidstat`, `iostat`, `free`, and `ss`.' },
        { vi: 'Ghi chú đúng 1 dòng kết luận: nút thắt thuộc nhóm CPU (`us`/`sy`), I/O (`wa`), hay RAM (`si`/`so`, OOM).', en: 'Write a single-line diagnosis identifying whether the bottleneck is CPU (`us`/`sy`), I/O (`wa`), or memory (`si`/`so`).' },
      ],
      configSkeleton: {
        filename: 'triage-60s.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Load & Uptime ==="
uptime
echo "=== 2. Recent Kernel Errors ==="
dmesg -T | tail -n 15 || true
echo "=== 3. CPU / RunQueue / Swap (vmstat) ==="
vmstat 1 4
echo "=== 4. Memory ==="
free -m
echo "=== 5. Disk I/O (if iostat installed) ==="
command -v iostat >/dev/null && iostat -xz 1 2 || df -h
echo "=== 6. Socket Summary ==="
ss -s`,
      },
      verificationChecks: [
        {
          command: 'bash triage-60s.sh | tee /tmp/triage-report.txt',
          expected: { vi: 'Xuất đủ 6 nhóm chỉ số rõ ràng trong dưới 15 giây, không treo lệnh.', en: 'Captures all 6 telemetry sections cleanly in under 15 seconds.' },
        },
        {
          command: 'grep -E "load average|procs|Mem:|TCP:" /tmp/triage-report.txt',
          expected: { vi: 'Thấy rõ cột `r` (run queue), `wa` (iowait), `si`/`so` và số lượng kết nối TCP.', en: 'Highlights run queue (`r`), I/O wait (`wa`), swap (`si`/`so`), and TCP socket counts.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao `load average` rất cao (`12.0` trên máy 2 vCPU) nhưng CPU utilization `%usr` chỉ `5%`?', en: 'Why can load average hit `12.0` on a 2-vCPU box while CPU `%usr` reads only `5%`?' },
          answer: { vi: 'Trên Linux, load average tính cả tiến trình đang chờ Disk I/O (`D` state). Kiểm tra cột `wa` trong `vmstat`/`iostat` để xác nhận nghẽn ổ đĩa.', en: 'Linux load average includes uninterruptible I/O sleepers (`D` state). Check `%wa` in `vmstat`/`iostat` to confirm disk saturation.' },
        },
        {
          question: { vi: 'Cột `free` trong `free -m` rất thấp (<100 MB) có phải máy sắp hết RAM không?', en: 'Does a low `free` column in `free -m` mean the server is about to OOM?' },
          answer: { vi: 'Không — Linux tận dụng RAM nhàn rỗi làm page cache. Luôn đọc cột **`available`** để biết dung lượng thực sự cấp phát được ngay.', en: 'No — Linux uses spare RAM for page cache. Always check the **`available`** column for reclaimable headroom.' },
        },
      ],
      tools: ['do-tool-linux-cli'],
      hint: {
        vi: 'So sánh cột `r` trong `vmstat` với số vCPU (`nproc`) — nếu `r >> nproc` kéo dài là CPU đang xếp hàng chờ.',
        en: 'Compare `vmstat` run-queue `r` against `nproc` — sustained `r >> nproc` confirms CPU saturation.',
      },
      edgeCases: [
        { vi: 'Chạy `vmstat 1` mà bỏ qua dòng đầu tiên — dòng 1 là giá trị trung bình từ lúc boot, không phải thời điểm hiện tại.', en: 'Misreading the first `vmstat` row, which reports averages since boot rather than the live 1-second sample.' },
        { vi: 'Quên bỏ `stress-ng` đang chạy nền sau khi kết thúc drill làm tốn CPU liên tục.', en: 'Leaving synthetic load generators running after the drill degrades subsequent labs.' },
        { vi: 'Đọc `dmesg` không có `-T` khiến mất mốc thời gian tương đối so với lúc xảy ra outage.', en: 'Running `dmesg` without `-T` hides wall-clock timestamps needed to correlate kernel OOMs with app alerts.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w1-harden-app-daemon',
      day: 6,
      title: 'Sunday Lab: Harden & Service-Manage a Production-Style Daemon',
      difficulty: 'Medium',
      pattern: 'systemd Sandboxing',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html',
      referenceSource: 'freedesktop.org',
      objective: {
        vi: 'Triển khai hoàn chỉnh 1 daemon Go/Python mẫu đạt chuẩn vận hành: dedicated user, quyền thư mục `2770`/ACL, systemd unit hardened (score < 4.0), logrotate và tự kiểm tra rollback/restart.',
        en: 'Deploy a standalone daemon to production-host standards: dedicated account, least-privilege directory layout, hardened systemd unit (`security < 4.0`), logrotate, and automated crash recovery.',
      },
      environment: 'Ubuntu 24.04 · systemd · Python 3.12 · logrotate',
      prerequisites: [
        { vi: 'Hoàn thành bài D0–D4 (ACL, tín hiệu, systemd, `jq`, `lsof`).', en: 'Completed Days 0–4 covering ACLs, POSIX signals, systemd, `jq`, and `lsof`.' },
        { vi: 'Hiểu mục tiêu Postmortem cạn inode/fd của tuần 1.', en: 'Reviewed the Week 1 inode/fd exhaustion postmortem.' },
      ],
      steps: [
        { vi: 'Tạo service user `pulse`, thư mục `/srv/pulse`, `/etc/pulse` (`0750`), `/var/lib/pulse` (`0750`) và file cấu hình env `0640`.', en: 'Provision the `pulse` user, `/srv/pulse`, `/etc/pulse` (`0750`), `/var/lib/pulse` (`0750`), and a `0640` env file.' },
        { vi: 'Đóng gói script HTTP `/srv/pulse/app.py` bắt `SIGTERM` để thoát cleanly trong < 2 giây.', en: 'Place a tiny `/srv/pulse/app.py` HTTP server that catches `SIGTERM` for graceful shutdown under 2 seconds.' },
        { vi: 'Viết unit `/etc/systemd/system/pulse.service` tích hợp `EnvironmentFile=`, `MemoryMax=`, `LimitNOFILE=`, `ProtectSystem=strict`, `PrivateDevices=true`, `CapabilityBoundingSet=`.', en: 'Configure `/etc/systemd/system/pulse.service` with `EnvironmentFile=`, `MemoryMax=`, `LimitNOFILE=`, `ProtectSystem=strict`, `PrivateDevices=true`, and empty `CapabilityBoundingSet=`.' },
        { vi: 'Cấu hình `/etc/logrotate.d/pulse` xoay vòng log hàng ngày, giữ 7 bản nén và test bằng `logrotate -d`.', en: 'Add `/etc/logrotate.d/pulse` for daily rotation with compression and validate via `logrotate -d`.' },
        { vi: 'Giả lập crash bằng `kill -9 $(systemctl show -p MainPID --value pulse)` và xác nhận systemd tự phục hồi sau `RestartSec`.', en: 'Simulate a crash with `kill -9` on `MainPID` and confirm systemd restores the service automatically.' },
      ],
      configSkeleton: {
        filename: 'pulse.service',
        language: 'ini',
        code: `[Unit]
Description=Pulse Telemetry Daemon (Hardened)
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=60
StartLimitBurst=5

[Service]
Type=simple
User=pulse
Group=pulse
WorkingDirectory=/srv/pulse
EnvironmentFile=-/etc/pulse/pulse.env
ExecStart=/usr/bin/python3 /srv/pulse/app.py
Restart=on-failure
RestartSec=3s
TimeoutStopSec=10s
LimitNOFILE=65536
MemoryHigh=192M
MemoryMax=256M
CPUQuota=100%
TasksMax=64
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectControlGroups=true
PrivateTmp=true
PrivateDevices=true
RestrictSUIDSGID=true
CapabilityBoundingSet=
ReadWritePaths=/var/lib/pulse

[Install]
WantedBy=multi-user.target`,
      },
      verificationChecks: [
        {
          command: 'systemd-analyze security pulse.service | tail -n 3',
          expected: { vi: 'Điểm exposure đạt mức SAFE/MEDIUM thấp (`< 4.0`).', en: 'Exposure score drops into the SAFE/low-MEDIUM range (`< 4.0`).' },
        },
        {
          command: 'curl -sf http://127.0.0.1:8088/healthz && logrotate -d /etc/logrotate.d/pulse',
          expected: { vi: 'Endpoint `/healthz` trả HTTP 200 và `logrotate -d` không báo lỗi parse.', en: '`/healthz` returns HTTP 200 and `logrotate -d` passes dry-run cleanly.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao sau khi bật `CapabilityBoundingSet=` rỗng và `PrivateDevices=true`, ứng dụng không mở được `/var/log/pulse.log`?', en: 'Why can the service no longer write `/var/log/pulse.log` after hardening?' },
          answer: { vi: '`ProtectSystem=strict` mount toàn bộ root thành read-only trừ các đường dẫn khai báo trong `ReadWritePaths=`. Tốt nhất ghi ra `stdout` cho `journald` hoặc thêm đường dẫn vào `ReadWritePaths=`.', en: '`ProtectSystem=strict` mounts the filesystem read-only except paths listed in `ReadWritePaths=`. Prefer logging to stdout (`journald`) or explicitly allow-list the directory.' },
        },
        {
          question: { vi: 'Tại sao `kill -9` liên tục 6 lần trong 1 phút khiến systemd ngừng restart hẳn?', en: 'Why did systemd stop restarting after six rapid `kill -9` tests within one minute?' },
          answer: { vi: 'Cơ chế bảo vệ `StartLimitBurst=5` trong `StartLimitIntervalSec=60` đã kích hoạt để chống restart storm. Chạy `systemctl reset-failed pulse` sau khi sửa xong.', en: 'Rate-limiting (`StartLimitBurst=5` in 60 s) halted infinite crash loops. Reset state with `systemctl reset-failed pulse` after fixing the fault.' },
        },
      ],
      tools: ['do-tool-linux-cli', 'do-tool-bash-python'],
      hint: {
        vi: 'Gắn dấu `-` trong `EnvironmentFile=-/etc/pulse/pulse.env` nếu muốn file env là tùy chọn không làm sập unit lúc thiếu file.',
        en: 'Prefix `EnvironmentFile=-...` with a dash only when the file is optional; omit the dash when missing secrets should fail fast.',
      },
      edgeCases: [
        { vi: 'File `/etc/pulse/pulse.env` để quyền `0644` làm mọi user cục bộ đọc được secret.', en: 'Leaving `/etc/pulse/pulse.env` world-readable (`0644`) exposes secrets to all local users.' },
        { vi: 'Không giới hạn `TasksMax=` cho phép fork bomb hoặc rò rỉ goroutine/thread làm treo toàn máy.', en: 'Omitting `TasksMax=` leaves the host vulnerable to thread leaks exhausting PID limits.' },
        { vi: 'Thiếu `logrotate` hoặc rotation thiếu `compress`/`maxsize` khiến đĩa đầy lại khi lưu lượng tăng đột biến.', en: 'Missing `compress` or `maxsize` in `logrotate` allows sudden traffic bursts to fill `/var/log`.' },
      ],
    },
  ],
});
