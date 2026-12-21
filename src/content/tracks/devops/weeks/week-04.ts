import { defineWeek, type LabLesson } from '@/content/schema';

export const week04 = defineWeek<LabLesson>({
  week: 4,
  phase: 1,
  title: {
    vi: 'Scripting & Tự động hóa Idempotent: Strict Bash, ShellCheck, Python CLI & Timers',
    en: 'Scripting & Idempotent Automation — Strict Bash, ShellCheck, Python CLI & Timers',
  },
  subtitle: {
    vi: 'Viết automation chạy lại nhiều lần không hỏng (`flock`, atomic writes), bắt lỗi sớm với ShellCheck, nâng cấp sang Python `argparse` và thay cron mù bằng systemd timers.',
    en: 'Author retry-safe automation with strict Bash, ShellCheck, `flock`, atomic writes, typed Python `argparse` CLIs, and observable `systemd` timers.',
  },
  shortLabel: {
    vi: 'Bash & Automation',
    en: 'Bash & Automation',
  },
  topicKey: 'Automation',
  lessonTopic: 'Scripting & Idempotent Automation',
  focusPatterns: ['Strict Bash & Traps', 'Idempotency & Locking', 'Python CLI Design', 'Scheduled Job Hygiene'],
  prerequisites: [1, 2, 3],
  mindmap: { cx: 380, y: 222 },
  resourceIds: [
    'do-bash-manual',
    'do-shellcheck',
    'do-python-argparse',
    'do-systemd-docs',
    'do-linux-man',
    'do-sre-book',
  ],
  capsule: {
    title: {
      vi: 'Runbook: Vệ sinh Scheduled Job An toàn — Ngăn Bão Cron Chồng Lấn',
      en: 'Runbook: Safe Scheduled Job Hygiene & Preventing Overlapping Cron Storms',
    },
    category: 'Runbook',
    durationMinutes: 20,
    keyPoints: [
      {
        vi: 'Mọi job định kỳ chạy lâu hơn chu kỳ (vd: cron 5 phút nhưng DB chậm mất 8 phút) đều bắt buộc bọc bằng **`flock -n /run/lock/job.lock`** để không sinh hàng chục bản sao giết chết host.',
        en: 'Wrap every recurring job in **`flock -n /run/lock/job.lock`** so slow runs skip safely instead of piling up overlapping copies.',
      },
      {
        vi: 'Ưu tiên **`systemd` timer** thay cron truyền thống khi cần `MemoryMax`, `TimeoutStartSec`, log tập trung `journalctl`, `Persistent=true` và `RandomizedDelaySec` chống thundering herd.',
        en: 'Prefer **`systemd` timers** over bare cron for `MemoryMax`, `TimeoutStartSec`, `journalctl` logs, `Persistent=true`, and jittered `RandomizedDelaySec`.',
      },
      {
        vi: 'Triển khai **Dead Man’s Snitch / freshness alert**: đừng chỉ cảnh báo khi job báo lỗi — phải cảnh báo cả khi job *không hề chạy* suốt 2 chu kỳ.',
        en: 'Alert on missing heartbeats (last-success timestamp older than `2×` cadence), not only nonzero exit codes — silent skips fail just as hard.',
      },
      {
        vi: 'Luôn kiểm soát `PATH` tường minh, giới hạn thời gian bằng `timeout 240s`, dùng atomic write (`tmp → mv`) và có cờ `--dry-run` cho mọi job xóa/backup dữ liệu.',
        en: 'Set explicit `PATH`, bound runtime with `timeout`, write atomically (`tmp → mv`), and expose `--dry-run` on destructive or backup jobs.',
      },
    ],
    interviewPrompt: {
      vi: 'Một cron job backup chạy mỗi 10 phút bắt đầu ăn 100% CPU/IO vào thứ Hai dù code không hề đổi. Bạn ngăn sự cố chồng lấn thế nào, và làm sao biết ngay nếu job đó âm thầm ngừng chạy vào thứ Ba?',
      en: 'A 10-minute backup cron job suddenly saturates CPU and disk I/O every hour on Monday without any code change. How do you stop overlap storms and also detect if it silently stops running on Tuesday?',
    },
    resourceIds: ['do-systemd-docs', 'do-bash-manual', 'do-sre-book', 'do-linux-man'],
  },
  theory: {
    readMinutes: 20,
    diagramKey: 'do-automation-idempotent',
    mentalModel: {
      vi: 'Mọi script vận hành đều sẽ bị chạy lại trong điều kiện tệ nhất: mạng chập chờn, file đích đang tồn tại, Ctrl+C giữa chừng, hoặc cron kích hoạt 2 lần cùng lúc. Thiết kế tự động hóa tin cậy dựa trên 4 nguyên lý: (1) **Fail Fast** (`set -euo pipefail`, `trap` cleanup, ShellCheck sạch 0 warning), (2) **Idempotency** (chạy 1 lần hay 10 lần đều cho đúng 1 trạng thái cuối), (3) **Concurrency & Bounds** (`flock -n`, `timeout`, backoff retry + jitter), và (4) **Ngôn ngữ đúng việc** (Bash cho keo dán pipeline < ~100 dòng; Python `argparse` khi cần JSON, HTTP retry, cấu trúc dữ liệu).',
      en: 'Every operational script eventually executes under the worst conditions: flaky networks, partial prior runs, Ctrl+C mid-flight, or double-fired schedules. Reliable automation follows four laws: (1) **Fail Fast** (`set -euo pipefail`, cleanup `trap`, zero ShellCheck warnings), (2) **Idempotency** (running once or ten times yields the exact same final state), (3) **Bounded Concurrency** (`flock -n`, `timeout`, jittered retries), and (4) **Right Tool for Size** (Bash glue under ~100 lines; Python `argparse` once JSON, retries, or branching logic appear).',
    },
    analogy: {
      vi: 'Hãy coi script tự động như công tắc đèn bật/tắt tách biệt (`ON` / `OFF`) thay vì nút bấm đảo trạng thái (`TOGGLE`). Nút `TOGGLE` bấm 2 lần sẽ tắt mất đèn (không idempotent); còn công tắc ghi rõ "đưa về trạng thái ON" thì dù bấm lặp lại 10 lần vẫn an toàn tuyệt đối.',
      en: 'Build automation like discrete `ON`/`OFF` buttons rather than a `TOGGLE` switch. Pressing `TOGGLE` twice ruins state; pressing `ON` ten times guarantees the desired end state.',
    },
    diagramCaption: {
      vi: 'Pipeline tự động hóa an toàn: `systemd` timer (jitter `RandomizedDelaySec`) → `flock -n` khóa độc quyền → script strict Bash / Python (`--dry-run`, `trap`, retry backoff) → ghi atomic (`tmp → mv`) → cập nhật timestamp metric & `journalctl`.',
      en: 'Safe automation pipeline: jittered `systemd` timer → exclusive `flock -n` lock → strict Bash/Python CLI (`--dry-run`, cleanup `trap`, bounded retries) → atomic `tmp → mv` commit → structured logs & freshness metric.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Script Bash thất bại âm thầm giữa pipeline mà vẫn trả exit code `0`',
          en: 'A Bash script fails mid-pipeline yet silently exits `0`',
        },
        pattern: 'Strict Bash & Traps',
        complexity: 'set -euo pipefail',
        why: {
          vi: 'Bật chế độ strict + `trap cleanup EXIT` + ShellCheck trong CI để không bỏ sót lỗi hay rác file tạm.',
          en: 'Enable strict mode, `EXIT` cleanup traps, and CI ShellCheck linting so errors fail loud and leave zero temp debris.',
        },
      },
      {
        signal: {
          vi: 'Chạy lại script deploy/backup khi mạng rớt giữa chừng gây nhân đôi dữ liệu hoặc lỗi "already exists"',
          en: 'Re-running a script after a partial failure duplicates data or errors on existing files',
        },
        pattern: 'Idempotency & Locking',
        complexity: 'flock -n · tmp→mv',
        why: {
          vi: 'Kiểm tra trạng thái đích, dùng `mkdir -p`, ghi file tạm rồi `mv` atomic và khóa độc quyền bằng `flock`.',
          en: 'Converge target state using `mkdir -p`, atomic temp-to-final renames, and exclusive `flock` locking.',
        },
      },
      {
        signal: {
          vi: 'Script Bash vượt quá 120 dòng, cần parse JSON phức tạp, retry HTTP và unit test',
          en: 'Shell script exceeds ~120 lines and needs JSON parsing, HTTP retries, or unit tests',
        },
        pattern: 'Python CLI Design',
        complexity: 'argparse · exit codes',
        why: {
          vi: 'Python stdlib (`argparse`, `json`, `pathlib`, `logging`) sạch, dễ test và tránh hoàn toàn lỗi word splitting của shell.',
          en: 'Python (`argparse`, `pathlib`, `json`, `logging`) eliminates quoting traps and supports `--dry-run` and tests cleanly.',
        },
      },
      {
        signal: {
          vi: 'Job cron hàng loạt nổ cùng phút `:00`, tràn RAM hoặc chết im lặng không ai biết',
          en: 'Cron jobs spike together at `:00`, leak RAM, or vanish silently with no alert',
        },
        pattern: 'Scheduled Job Hygiene',
        complexity: 'systemd timer',
        why: {
          vi: '`systemd` timer thêm jitter, `TimeoutStartSec`, `MemoryMax` và nhật ký tập trung để giám sát độ tươi (freshness).',
          en: '`systemd` timers add jitter, resource caps, timeouts, and structured `journalctl` records for freshness monitoring.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Mẫu Strict Bash Idempotent có `flock`, `trap` & Atomic Write',
        en: 'Production Strict Bash Template with `flock`, `trap` & Atomic Write',
      },
      code: `#!/usr/bin/env bash
set -euo pipefail
IFS=$'\\n\\t'

LOCK_FILE="/tmp/sync-job.lock"
DEST_FILE="\${1:?Usage: sync-job.sh <dest-file>}"
TMP_FILE=""

cleanup() {
  local ec=$?
  [[ -n "$TMP_FILE" && -f "$TMP_FILE" ]] && rm -f "$TMP_FILE"
  exit "$ec"
}
trap cleanup EXIT INT TERM

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
  echo "INFO: previous instance still running; skipping" >&2
  exit 0
fi

TMP_FILE="$(mktemp "\${DEST_FILE}.XXXXXX")"
date -u +"%Y-%m-%dT%H:%M:%SZ" > "$TMP_FILE"
chmod 0644 "$TMP_FILE"
mv -f "$TMP_FILE" "$DEST_FILE"
TMP_FILE=""`,
    },
    dryRun: {
      input: 'Incident: "Hourly report cron spawns 14 overlapping processes and truncates report.json mid-read"',
      steps: [
        {
          vi: 'Chạy `ps -ef | grep report` và `systemctl status cron`: thấy 14 bản sao treo do API đích chậm 40 phút nhưng cron thiếu khóa.',
          en: 'Check `ps -ef | grep report`: 14 stacked instances stalled on a slow upstream API with no overlap lock.',
        },
        {
          vi: 'Kiểm tra code cũ: script ghi thẳng `curl ... > report.json`, khiến dashboard đọc đúng lúc file rỗng (`0 byte`).',
          en: 'Spot direct redirection (`curl ... > report.json`) truncating the live file while downstream readers parse it.',
        },
        {
          vi: 'Di chuyển sang `systemd` timer + `timeout 300s` + `flock -n` + ghi qua `mktemp` rồi `mv` atomic (cùng filesystem) kèm retry backoff trong Python.',
          en: 'Migrate to a `systemd` timer with `timeout 300s`, `flock -n`, atomic `mktemp → mv`, and bounded exponential retries.',
        },
        {
          vi: 'Kiểm tra ShellCheck sạch 0 warning và giả lập kill giữa chừng: `report.json` cũ vẫn nguyên vẹn 100%, không còn bản sao chồng lấn.',
          en: 'Pass ShellCheck with zero warnings and test mid-run kills: prior `report.json` stays intact and overlap count holds at `1`.',
        },
      ],
      output: 'Overlapping jobs 14 -> 1 · Corrupted JSON reads 0 · Clean ShellCheck',
    },
    pitfalls: [
      {
        vi: 'Tin tưởng tuyệt đối `set -e` sẽ bắt mọi lỗi: trong `if cmd; then`, `cmd1 || cmd2` hay command substitution lồng nhau, Bash KHÔNG tự dừng khi lỗi!',
        en: 'Assuming `set -e` catches everything — conditionals (`if cmd`), `||`, and subshells suppress `set -e` unexpectedly.',
      },
      {
        vi: 'Không đặt dấu ngoặc kép quanh biến (`rm -rf $DIR/$NAME`) — chỉ cần biến rỗng hoặc có dấu cách là xóa nhầm hệ thống.',
        en: 'Unquoted variable expansions (`rm -rf $DIR/$NAME`) turn empty strings or spaces into catastrophic deletions.',
      },
      {
        vi: 'Ghi trực tiếp `cmd > /path/live.conf` thay vì `tmp → mv`: nếu `cmd` fail giữa chừng, file cấu hình live biến thành rỗng!',
        en: 'Redirecting straight into live targets (`cmd > live.conf`) truncates valid state if `cmd` aborts halfway.',
      },
      {
        vi: 'Đặt 50 job cron cùng chạy vào `0 0 * * *` (00:00:00), gây đỉnh CPU/DB contention cực lớn — luôn thêm jitter (`RandomizedDelaySec`).',
        en: 'Scheduling dozens of jobs at exact `:00` boundaries creates artificial thundering-herd spikes; jitter schedules.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w4-strict-bash',
        title: {
          vi: 'Strict Mode, Quoting An toàn & ShellCheck trong CI',
          en: 'Strict Mode, Safe Quoting & ShellCheck in CI',
        },
        explanation: {
          vi: 'Bash được thiết kế cho gõ lệnh tương tác nhanh chứ không phải phần mềm bền bỉ. Vì thế mọi script production phải khởi đầu bằng `set -euo pipefail`, luôn bọc biến trong `"$var"`, dọn file tạm qua `trap ... EXIT` và bắt buộc qua `shellcheck` trước khi merge.',
          en: 'Bash optimizes interactive typing over safety. Every production script should open with `set -euo pipefail`, double-quote all expansions, clean temp files in an `EXIT` trap, and pass `shellcheck` in CI.',
        },
        bullets: [
          {
            vi: '`set -e`: dừng khi lỗi; `-u`: báo lỗi biến chưa khai báo; `-o pipefail`: lỗi ở bất kỳ mắt xích nào của pipe cũng làm hỏng cả pipe.',
            en: '`-e` exits on errors, `-u` flags unset variables, and `-o pipefail` catches failures anywhere in a pipeline.',
          },
          {
            vi: 'Đừng quên `${VAR:-default}` cho biến tùy chọn dưới `set -u` và `${VAR:?missing message}` cho tham số bắt buộc.',
            en: 'Use `${VAR:-default}` for optional args and `${VAR:?error msg}` for required args under `set -u`.',
          },
          {
            vi: 'ShellCheck chỉ rõ mã lỗi (vd `SC2086` thiếu ngoặc kép, `SC2155` che mất exit code của `local x=$(cmd)`).',
            en: 'ShellCheck flags subtle bugs like `SC2086` (unquoted expansion) and `SC2155` (`local x=$(cmd)` masking exit codes).',
          },
        ],
        keyInsight: {
          vi: 'Cặp lệnh `local out="$(cmd)"` có thể nuốt mất exit code lỗi của `cmd` — hãy khai báo `local out` riêng dòng trước khi gán!',
          en: 'Separate declaration from assignment (`local out; out="$(cmd)"`) so `local` never masks a failing command’s status.',
        },
      },
      {
        id: 'do-w4-idempotency',
        title: {
          vi: 'Idempotency, Lockfiles (`flock`) & Atomic File Writes',
          en: 'Idempotency, Exclusive Locking (`flock`) & Atomic Writes',
        },
        explanation: {
          vi: 'Tự động hóa đạt chuẩn SRE phải chịu được retry bất cứ lúc nào. Khóa `flock` trên file descriptor đảm bảo kernel tự nhả lock khi process chết (khắc phục điểm yếu stale `.pid` file), trong khi `mktemp → mv` cùng mount point đảm bảo người đọc chỉ thấy bản cũ hoàn chỉnh hoặc bản mới hoàn chỉnh.',
          en: 'SRE-grade automation tolerates retries safely. Descriptor-based `flock` automatically releases locks even after `SIGKILL` (unlike brittle `.pid` files), while same-filesystem `mktemp → mv` ensures readers never observe half-written files.',
        },
        bullets: [
          {
            vi: 'Dùng `exec 9>"$LOCK"` + `flock -n 9` (skip ngay) hoặc `flock -w 30 9` (chờ tối đa 30s).',
            en: 'Use `exec 9>"$LOCK"` with `flock -n 9` to skip overlapping runs or `-w 30` for bounded waiting.',
          },
          {
            vi: 'Luôn tạo `mktemp` trong cùng thư mục/mount với file đích — `mv` khác filesystem sẽ biến thành copy+delete KHÔNG atomic.',
            en: 'Create temp files on the same filesystem as the destination so `mv` performs an atomic POSIX `rename(2)`.',
          },
          {
            vi: 'Không tự viết `if [ -f lock ]; then exit; fi` — đó là race condition TOCTOU và để lại lock mồ côi khi crash.',
            en: 'Never hand-roll `if [ -f lockfile ]` guards; they race under concurrency and strand stale locks on crashes.',
          },
        ],
        keyInsight: {
          vi: 'Nếu một script không thể chạy lại lần thứ 2 ngay sau khi hỏng ở dòng giữa, nó chưa sẵn sàng lên production.',
          en: 'If a script cannot safely re-run after aborting at line 50, it is not ready for production schedules.',
        },
      },
      {
        id: 'do-w4-python-cli',
        title: {
          vi: 'Khi nào nâng cấp lên Python CLI (`argparse`, Retries, Exit Codes)',
          en: 'Graduating to Python CLIs (`argparse`, Retries & Exit Codes)',
        },
        explanation: {
          vi: 'Ngay khi bài toán cần gọi REST API, parse JSON/YAML, kiểm soát retry backoff có jitter, hoặc cần unit test chạy nhanh, Python là bước nâng cấp hợp lý. Giao diện CLI chuẩn luôn có `--dry-run`, log rõ ràng ra `stderr`, output máy-đọc (`--json`) ra `stdout` và exit code phân biệt đúng loại lỗi.',
          en: 'As soon as logic touches REST APIs, JSON/YAML parsing, jittered retries, or unit tests, switch to Python. Clean operator CLIs provide `--dry-run`, human logs on `stderr`, machine-readable output on `stdout`, and meaningful exit codes.',
        },
        bullets: [
          {
            vi: 'Hỗ trợ **`--dry-run`** mặc định an toàn để in chính xác thao tác sẽ làm trước khi chạm hệ thống thật.',
            en: 'Provide **`--dry-run`** so operators inspect planned mutations before executing destructive actions.',
          },
          {
            vi: 'Retry có giới hạn (`max_attempts=3`) + exponential backoff + **jitter ngẫu nhiên** và CHỈ retry lỗi tạm thời (`429`, `5xx`, timeout), không retry `400`/`404`.',
            en: 'Apply bounded exponential backoff with jitter strictly on transient errors (`429`, `5xx`, timeouts) — never `400`/`404`.',
          },
          {
            vi: 'Trả `0` thành công, `1` lỗi vận hành, `2` sai tham số (chuẩn `argparse`).',
            en: 'Honor POSIX exit codes: `0` success, `1` runtime failure, `2` usage/validation error.',
          },
        ],
        keyInsight: {
          vi: 'Một CLI tốt viết cho người trực lúc 3 giờ sáng: có `--help` rõ, `--dry-run` an toàn và thông báo lỗi chỉ rõ nguyên nhân + bước tiếp theo.',
          en: 'Design CLIs for the 3 AM on-call engineer: crystal-clear `--help`, safe `--dry-run`, and actionable failure messages.',
        },
      },
      {
        id: 'do-w4-timers',
        title: {
          vi: 'Cron vs `systemd` Timers & Giám sát Độ Tươi',
          en: 'Cron vs `systemd` Timers & Freshness Monitoring',
        },
        explanation: {
          vi: 'Cron cực giản dị nhưng thiếu sandbox RAM/CPU, không bắt kịp lượt lỡ khi reboot và môi trường `PATH` tối giản dễ làm gãy script. Kết hợp cặp `.service` (`Type=oneshot`) + `.timer` trên Linux hiện đại giúp quản trị lịch trình chuẩn chỉnh như mọi daemon khác.',
          en: 'Cron is ubiquitous yet lacks cgroup limits, catch-up execution after downtime, and unified logging. Pairing a `Type=oneshot` `.service` with a `.timer` gives scheduled jobs full systemd isolation and `journalctl` visibility.',
        },
        bullets: [
          {
            vi: 'Dùng **`RandomizedDelaySec=120s`** để trải tải đều giữa hàng trăm máy thay vì cùng đập vào DB lúc `00:00`.',
            en: 'Add **`RandomizedDelaySec=120s`** to spread fleet-wide execution and avoid synchronized DB spikes.',
          },
          {
            vi: 'Đặt **`Persistent=true`** cho job backup/daily để tự chạy bù nếu host bị tắt đúng lúc đến giờ.',
            en: 'Set **`Persistent=true`** on daily jobs so missed runs catch up automatically after host downtime.',
          },
          {
            vi: 'Ghi mốc Unix timestamp khi thành công ra textfile collector để Prometheus alert khi quá hạn (Dead Man’s Snitch).',
            en: 'Write a `last_success_timestamp_seconds` metric after completion so alerts catch silently stalled timers.',
          },
        ],
        keyInsight: {
          vi: 'Cảnh báo job fail là chưa đủ — những thảm họa backup tồi tệ nhất đều đến từ việc job âm thầm ngừng chạy suốt 6 tháng.',
          en: 'Failure alerts alone miss silence — the worst backup disasters happen when jobs quietly stop executing altogether.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w4-q1',
        quote: {
          vi: 'Hầu hết lỗi nghiêm trọng trong shell script bắt nguồn từ tách từ ngoài ý muốn và thiếu dấu ngoặc kép quanh biến.',
          en: 'Static analysis catches quoting errors, word splitting, and subtle pipeline mistakes long before a script touches production hosts.',
        },
        takeaway: {
          vi: 'Từ ShellCheck: gắn `shellcheck` vào pre-commit và CI như bước bắt buộc cho mọi file `*.sh`.',
          en: 'From shellcheck.net: gate every shell script in CI — clean ShellCheck prevents an entire class of midnight outages.',
        },
        sourceName: 'shellcheck.net',
        articleTitle: 'ShellCheck Static Analysis',
        url: 'https://www.shellcheck.net/',
        resourceId: 'do-shellcheck',
      },
      {
        id: 'do-w4-q2',
        quote: {
          vi: 'Mọi tác vụ thủ công lặp lại đều tạo ra toil — tự động hóa an toàn giải phóng kỹ sư tập trung vào độ tin cậy dài hạn.',
          en: 'Automating repeatable toil safely frees operators for engineering work, provided the automation itself is bounded and observable.',
        },
        takeaway: {
          vi: 'Từ Google SRE Book: tự động hóa thiếu `flock`, timeout và monitoring chỉ chuyển toil thành sự cố nhanh hơn.',
          en: 'From the Google SRE Book: unbounded automation just accelerates failure — pair scripts with timeouts, locks, and freshness alerts.',
        },
        sourceName: 'sre.google',
        articleTitle: 'Google SRE Book — Eliminating Toil',
        url: 'https://sre.google/sre-book/table-of-contents/',
        resourceId: 'do-sre-book',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w4-mq1',
        question: {
          vi: 'Vì sao khóa `flock` trên file descriptor an toàn hơn nhiều so với kiểm tra file `.pid` thủ công?',
          en: 'Why is descriptor-based `flock` dramatically safer than checking a hand-written `.pid` lockfile?',
        },
        answer: {
          vi: 'Kernel Linux tự động thu hồi khóa `flock` ngay khi process chết (kể cả `SIGKILL`) vì fd đóng theo tiến trình, và không dính race condition kiểm tra-rồi-tạo (TOCTOU).',
          en: 'The kernel automatically releases `flock` locks when the holding process exits (even on `SIGKILL`), eliminating stale locks and TOCTOU check-then-create races.',
        },
      },
      {
        id: 'do-w4-mq2',
        question: {
          vi: 'Khi nào `mv "$TMP" "$DEST"` KHÔNG còn là thao tác atomic?',
          en: 'When does `mv "$TMP" "$DEST"` lose its atomic guarantee?',
        },
        answer: {
          vi: 'Khi `$TMP` nằm khác mount point/filesystem với `$DEST` (vd: `/tmp` trên `tmpfs` chuyển sang `/var/lib` trên ext4). Khi đó `mv` phải copy từng byte rồi xóa nguồn.',
          en: 'When `$TMP` and `$DEST` reside on different filesystems (e.g. `tmpfs` `/tmp` to ext4 `/var/lib`), `mv` falls back to a non-atomic copy-and-unlink.',
        },
      },
      {
        id: 'do-w4-mq3',
        question: {
          vi: 'Lỗi gì xảy ra nếu một script gọi `false | cat` mà thiếu `-o pipefail`?',
          en: 'What exit status does `false | cat` return in Bash when `-o pipefail` is NOT enabled?',
        },
        answer: {
          vi: 'Trả `0`! Vì mặc định Bash chỉ lấy exit code của lệnh CUỐI pipeline (`cat`). Bật `set -euo pipefail` để trả exit code lỗi đầu tiên trong ống dẫn.',
          en: 'It returns `0` because Bash reports only the rightmost command’s status by default. `set -o pipefail` surfaces upstream pipeline failures.',
        },
      },
    ],
    resourceIds: [
      'do-bash-manual',
      'do-shellcheck',
      'do-python-argparse',
      'do-systemd-docs',
      'do-sre-book',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w4-strict-bash-trap',
      day: 0,
      title: 'Strict Bash (`set -euo pipefail`), Cleanup Traps & Error Reporting',
      difficulty: 'Easy',
      pattern: 'Strict Bash & Traps',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.gnu.org/software/bash/manual/bash.html',
      referenceSource: 'GNU Bash Manual',
      objective: {
        vi: 'Viết lại một script triển khai dễ hỏng sang strict mode có `EXIT`/`ERR` trap, tự dọn thư mục tạm ngay cả khi thất bại giữa chừng hoặc nhận `Ctrl+C`.',
        en: 'Harden a fragile deployment script with `set -euo pipefail`, `EXIT`/`ERR` traps, and guaranteed temp-directory cleanup on errors or interrupts.',
      },
      environment: 'Ubuntu 24.04 · bash 5.x',
      prerequisites: [
        { vi: 'Hiểu tín hiệu `INT`, `TERM` và mã thoát từ tuần 1.', en: 'Understand `INT`, `TERM`, and exit codes from Week 1.' },
        { vi: 'Quen với biến môi trường và hàm trong Bash.', en: 'Familiar with Bash functions and parameter expansion.' },
      ],
      steps: [
        { vi: 'Tạo script mẫu cố tình thiếu `pipefail` chạy `curl http://invalid.local | gzip > out.gz` và quan sát nó vẫn trả `0`.', en: 'Test a failing pipeline without `pipefail` and observe how it masks the failure with exit `0`.' },
        { vi: 'Nâng cấp script với `set -euo pipefail`, `mktemp -d`, `trap cleanup EXIT` và in rõ số dòng lỗi bằng `trap ... ERR`.', en: 'Rewrite the script using `set -euo pipefail`, `mktemp -d`, an `EXIT` cleanup trap, and an `ERR` line reporter.' },
        { vi: 'Chạy thử khi thiếu tham số đầu vào và khi một lệnh giữa pipeline fail; kiểm chứng exit code nonzero và thư mục `/tmp/...` đã tự biến mất.', en: 'Trigger both missing-arg and mid-pipeline failures; verify nonzero exit codes and zero leftover temp folders.' },
      ],
      configSkeleton: {
        filename: 'strict-deploy.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
IFS=$'\\n\\t'

WORKDIR="$(mktemp -d)"
cleanup() {
  local ec=$?
  rm -rf "$WORKDIR"
  exit "$ec"
}
trap cleanup EXIT
trap 'echo "ERROR: failed at line \${LINENO}: \${BASH_COMMAND}" >&2' ERR

TARGET="\${1:?Usage: strict-deploy.sh <target-dir>}"
[[ -d "$TARGET" ]] || { echo "ERROR: target not found: $TARGET" >&2; exit 1; }

echo "staging artifact in $WORKDIR"
echo "ok" > "$WORKDIR/artifact.txt"
install -m 0644 "$WORKDIR/artifact.txt" "$TARGET/artifact.txt"
echo "deployed successfully"`,
      },
      verificationChecks: [
        {
          command: 'bash strict-deploy.sh /nonexistent; echo "exit=$?"',
          expected: { vi: 'In lỗi rõ ràng và `exit=1` (không tạo file rác).', en: 'Reports clear error to stderr with `exit=1` and zero temp leftovers.' },
        },
        {
          command: 'mkdir -p /tmp/deploy-ok && bash strict-deploy.sh /tmp/deploy-ok && cat /tmp/deploy-ok/artifact.txt',
          expected: { vi: 'In `deployed successfully` và nội dung `ok`.', en: 'Prints `deployed successfully` and verifies `artifact.txt` contains `ok`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao `trap cleanup EXIT` lại in exit code `0` nếu quên lưu `local ec=$?` ở dòng đầu hàm?', en: 'Why can a cleanup trap accidentally mask a script’s nonzero exit code?' },
          answer: { vi: 'Lệnh `rm -rf` chạy thành công sẽ ghi đè `$?` thành `0` nếu cuối hàm gọi `exit $?`. Luôn chụp `local ec=$?` ở dòng đầu tiên của `cleanup`.', en: 'Successful cleanup commands reset `$?` to `0`. Capture `local ec=$?` as the first line and pass `exit "$ec"`.' },
        },
        {
          question: { vi: 'Tại sao `local val="$(failing_cmd)"` không kích hoạt `set -e`?', en: 'Why does `local val="$(failing_cmd)"` ignore `set -e`?' },
          answer: { vi: 'Lệnh `local` luôn trả exit `0` khi khai báo biến thành công, che lấp mã lỗi của command substitution! Tách thành 2 dòng: `local val` rồi `val="$(failing_cmd)"`.', en: 'The `local` builtin returns `0` after binding the variable, masking the subshell failure. Split declaration and assignment onto two lines.' },
        },
      ],
      tools: ['do-tool-bash-python', 'do-tool-linux-cli'],
      hint: {
        vi: 'Tránh dùng `echo` in dữ liệu không tin cậy; hãy dùng `printf "%s\\n" "$var"` khi xử lý chuỗi có dấu gạch ngang `-n` hay escape.',
        en: 'Prefer `printf "%s\\n" "$var"` over `echo "$var"` when strings might begin with flags like `-n` or backslashes.',
      },
      edgeCases: [
        { vi: 'Gọi `trap cleanup EXIT` nhưng bị `kill -9` (`SIGKILL`) thì trap không thể chạy — nhớ đặt temp dir hợp lý.', en: 'Traps cannot catch `SIGKILL`; design targets so partial temp folders remain harmless.' },
        { vi: 'Quên đặt `IFS` chuẩn hoặc dùng `for f in $(ls)` làm hỏng tên file có khoảng trắng.', en: 'Iterating `for f in $(ls)` splits filenames with spaces; iterate globs (`for f in *.log`) instead.' },
        { vi: 'Nhầm `grep` không khớp dòng nào trả `1` khiến script `set -euo pipefail` thoát đột ngột.', en: '`grep` exits `1` on zero matches — handle expected empty results with `|| true` intentionally.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w4-shellcheck-quoting',
      day: 1,
      title: 'ShellCheck Static Analysis & Quoting Bug Hunt',
      difficulty: 'Easy',
      pattern: 'Strict Bash & Traps',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.shellcheck.net/',
      referenceSource: 'shellcheck.net',
      objective: {
        vi: 'Sửa một script Bash có sẵn 6 lỗi kinh điển (word splitting, `cd` không kiểm lỗi, `local` che exit code, glob nguy hiểm, `echo` flags) cho tới khi `shellcheck -S warning` trả 0 lỗi.',
        en: 'Refactor an intentionally buggy shell script containing 6 classic defects until `shellcheck -S warning` passes cleanly with zero findings.',
      },
      environment: 'Ubuntu 24.04 · shellcheck · bash',
      prerequisites: [
        { vi: 'Cài sẵn `shellcheck` (`apt install -y shellcheck`).', en: '`shellcheck` installed locally (`apt install -y shellcheck`).' },
        { vi: 'Đã nắm `set -euo pipefail` (bài D0).', en: 'Completed Day 0 strict Bash rules.' },
      ],
      steps: [
        { vi: 'Lưu file `buggy.sh` cố tình chứa unquoted `$DIR`, `cd $DIR`, `local files=$(ls $DIR)`, `echo $msg`.', en: 'Create `buggy.sh` with unquoted vars, unchecked `cd`, `ls` parsing, and `local x=$(...)`.' },
        { vi: 'Chạy `shellcheck buggy.sh` và đọc mã rule (`SC2086`, `SC2164`, `SC2012`, `SC2155`).', en: 'Run `shellcheck buggy.sh` and inspect every reported `SCxxxx` warning.' },
        { vi: 'Khắc phục từng cảnh báo thành `clean.sh` dùng glob an toàn, `cd ... || exit 1` và `"$var"`.', en: 'Fix every issue in `clean.sh` using double quotes, safe globs, and explicit error checks.' },
        { vi: 'Tạo thử file có tên chứa dấu cách `"my report 2026.log"` và kiểm chứng `clean.sh` xử lý trọn vẹn.', en: 'Test `clean.sh` against a filename containing spaces (`"my report 2026.log"`).' },
      ],
      configSkeleton: {
        filename: 'clean-archive.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="\${1:?Usage: clean-archive.sh <src-dir>}"
cd -- "$SRC_DIR" || exit 1

count=0
shopt -s nullglob
for f in *.log; do
  if [[ -f "$f" ]]; then
    printf 'found: %s\\n' "$f"
    count=$((count + 1))
  fi
done
printf 'total_logs=%d\\n' "$count"`,
      },
      verificationChecks: [
        {
          command: 'shellcheck -S warning clean-archive.sh',
          expected: { vi: 'Không in cảnh báo nào và thoát với code `0`.', en: 'Produces zero warnings and exits `0`.' },
        },
        {
          command: 'mkdir -p /tmp/sc-test && touch "/tmp/sc-test/my report 2026.log" && bash clean-archive.sh /tmp/sc-test',
          expected: { vi: 'In nguyên vẹn `found: my report 2026.log` và `total_logs=1`.', en: 'Prints `found: my report 2026.log` intact and `total_logs=1`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao phải thêm `shopt -s nullglob` trước vòng lặp `for f in *.log`?', en: 'Why add `shopt -s nullglob` before iterating `for f in *.log`?' },
          answer: { vi: 'Nếu thư mục không có file `.log` nào, Bash giữ nguyên chuỗi ký tự `"*.log"` làm giá trị `$f`! `nullglob` khiến vòng lặp chạy `0` lần sạch sẽ.', en: 'Without `nullglob`, an unmatched glob yields the literal string `"*.log"` as a loop item instead of skipping.' },
        },
        {
          question: { vi: 'Khi nào thực sự chấp nhận dòng `# shellcheck disable=SCXXXX`?', en: 'When is a `# shellcheck disable=SCXXXX` pragma acceptable?' },
          answer: { vi: 'Chỉ gắn ngay trước đúng 1 dòng cụ thể kèm comment lý do kỹ thuật rõ ràng — tuyệt đối không tắt toàn file.', en: 'Only directly above a single line with an inline comment explaining why — never file-wide disables.' },
        },
      ],
      tools: ['do-tool-bash-python'],
      hint: {
        vi: 'Dùng dấu `--` trước đường dẫn do người dùng truyền vào (`cd -- "$SRC_DIR"`) để tránh tên thư mục bắt đầu bằng `-` bị hiểu nhầm là cờ.',
        en: 'Place `--` before variable paths (`cd -- "$SRC_DIR"`) so names starting with `-` are never parsed as flags.',
      },
      edgeCases: [
        { vi: 'Tắt `SC2086` toàn cục khiến lỗi tách từ nguy hiểm lọt thẳng vào production.', en: 'Disabling `SC2086` globally re-opens word-splitting and glob injection bugs.' },
        { vi: 'Quên `export` biến trước khi truyền vào lệnh con (`envsubst`/Python) dù `shellcheck` không báo lỗi nếu biến có dùng.', en: 'Unexported variables stay invisible to child processes even when Bash references them locally.' },
        { vi: 'Không đặt shebang `#!/usr/bin/env bash` làm ShellCheck mặc định kiểm theo POSIX `sh` gây sai khác syntax mảng.', en: 'Missing a Bash shebang makes ShellCheck default to strict POSIX `sh`, rejecting valid arrays.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w4-idempotent-flock',
      day: 2,
      title: 'Idempotent Scripts, `flock` Concurrency Locks & Atomic Writes',
      difficulty: 'Medium',
      pattern: 'Idempotency & Locking',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://man7.org/linux/man-pages/index.html',
      referenceSource: 'man7.org',
      objective: {
        vi: 'Chứng minh khóa `flock -n` chặn bản sao chồng lấn khi 2 job chạy đồng thời và đảm bảo file output chỉ đổi nguyên tử bằng `mktemp → mv`.',
        en: 'Prove exclusive `flock -n` blocks overlapping invocations and verify atomic `mktemp → mv` commits keep destination files consistent during concurrent reads.',
      },
      environment: 'Ubuntu 24.04 · util-linux (`flock`) · bash',
      prerequisites: [
        { vi: 'Hiểu file descriptor cơ bản (`exec 9>`).', en: 'Basic familiarity with shell file descriptors (`exec 9>`).' },
        { vi: 'Đã hoàn thành bài strict Bash (D0–D1).', en: 'Completed Days 0–1 strict scripting drills.' },
      ],
      steps: [
        { vi: 'Viết script `locked-sync.sh` mở fd `9` tới `/tmp/locked-sync.lock`, lấy `flock -n 9`, ngủ 4s giả lập công việc nặng rồi ghi file trạng thái atomic.', en: 'Write `locked-sync.sh` acquiring `flock -n 9` on `/tmp/locked-sync.lock`, sleeping 4 s, and writing output atomically.' },
        { vi: 'Chạy 2 tiến trình song song (`bash locked-sync.sh & bash locked-sync.sh & wait`) và quan sát bản thứ 2 skip an toàn.', en: 'Launch two concurrent invocations and confirm the second skips gracefully with zero overlap.' },
        { vi: 'Chạy lại script 3 lần tuần tự và xác nhận nội dung file đích hội tụ về cùng trạng thái hợp lệ (không bị nhân đôi dòng).', en: 'Re-run sequentially three times and confirm identical converged output state.' },
      ],
      configSkeleton: {
        filename: 'locked-sync.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

LOCK="/tmp/locked-sync.lock"
DEST="/tmp/sync-state.json"
TMP=""

cleanup() { [[ -n "$TMP" && -f "$TMP" ]] && rm -f "$TMP"; }
trap cleanup EXIT

exec 9>"$LOCK"
if ! flock -n 9; then
  printf 'SKIP: lock held on %s\\n' "$LOCK" >&2
  exit 0
fi

printf 'RUN: pid=%d acquired lock\\n' "$$"
sleep 4
TMP="$(mktemp "\${DEST}.XXXXXX")"
printf '{"status":"ok","schema":1}\\n' > "$TMP"
chmod 0644 "$TMP"
mv -f "$TMP" "$DEST"
TMP=""
printf 'DONE: atomically updated %s\\n' "$DEST"`,
      },
      verificationChecks: [
        {
          command: 'bash locked-sync.sh & sleep 0.3; bash locked-sync.sh; wait',
          expected: { vi: 'Một process in `RUN` + `DONE`, process còn lại in `SKIP: lock held`.', en: 'First process logs `RUN`/`DONE` while the concurrent run prints `SKIP: lock held`.' },
        },
        {
          command: 'cat /tmp/sync-state.json',
          expected: { vi: 'Đúng 1 dòng JSON hợp lệ `{"status":"ok","schema":1}` dù chạy lặp lại bao nhiêu lần.', en: 'Contains exactly one valid JSON object regardless of invocation count.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao KHÔNG được `rm -f "$LOCK"` trong hàm `cleanup()` sau khi dùng `flock`?', en: 'Why must you NEVER `rm -f "$LOCK"` inside cleanup when using `flock`?' },
          answer: { vi: 'Xóa file lock khi đang chạy tạo ra inode mới: process A giữ lock trên inode cũ (đã unlink), process B tạo file mới và cũng lấy được lock — phá vỡ hoàn toàn tính độc quyền!', en: 'Deleting the lockfile unlinks its inode; a new process creates a brand-new inode and acquires a separate lock simultaneously, breaking mutual exclusion!' },
        },
        {
          question: { vi: 'Tại sao `flock` trả `0` khi skip có thể khiến bạn bỏ lỡ job bị kẹt quá lâu?', en: 'What risk hides behind exiting `0` when `flock -n` skips?' },
          answer: { vi: 'Nếu process đầu tiên bị treo 3 ngày, mọi lượt sau đều skip êm thấm! Hãy kèm `timeout` ngoài lệnh và giám sát metric `last_success_timestamp`.', en: 'A hung first run silently blocks every subsequent run. Pair `flock` with `timeout` and a freshness alert.' },
        },
      ],
      tools: ['do-tool-bash-python', 'do-tool-linux-cli'],
      hint: {
        vi: 'Thêm `exec 9>&-` trước khi gọi tiến trình con nền (daemon) nếu không muốn child process kế thừa và giữ khóa mãi mãi.',
        en: 'Close fd `9` (`9>&-`) when spawning background daemons so children do not inherit and retain the lock.',
      },
      edgeCases: [
        { vi: 'Đặt file lock trên NFS cũ khiến `flock` hoạt động không ổn định giữa các host.', en: 'Avoid `flock` on legacy NFS mounts where cross-host locking semantics vary.' },
        { vi: 'Gọi `mktemp` ở `/tmp` rồi `mv` sang `/var/lib` gây copy+delete không nguyên tử.', en: 'Allocating temp files on a different mount than the target breaks atomic `rename(2)`.' },
        { vi: 'Chạy 2 job dùng chung `/tmp/job.lock` trên 1 server làm job A chặn nhầm job B.', en: 'Giving unrelated scripts the same lock path blocks healthy jobs unnecessarily.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w4-python-argparse-cli',
      day: 3,
      title: 'Production Python CLI: argparse, Retries, Logging & Exit Codes',
      difficulty: 'Medium',
      pattern: 'Python CLI Design',
      exerciseType: 'lab',
      timeboxMinutes: 40,
      referenceUrl: 'https://docs.python.org/3/library/argparse.html',
      referenceSource: 'docs.python.org',
      objective: {
        vi: 'Xây dựng công cụ CLI Python (`healthcheck_cli.py`) dùng stdlib thuần (`argparse`, `urllib`, `json`, `logging`) có `--dry-run`, timeout, exponential backoff retry + jitter và exit code chuẩn.',
        en: 'Build a stdlib-only Python health-probe CLI (`healthcheck_cli.py`) supporting `--dry-run`, strict timeouts, jittered exponential backoff, structured logs on `stderr`, and JSON output on `stdout`.',
      },
      environment: 'Ubuntu 24.04 · Python 3.12 (stdlib only)',
      prerequisites: [
        { vi: 'Biết cú pháp Python cơ bản (hàm, exception, `json`).', en: 'Basic Python familiarity (functions, exceptions, `json`).' },
        { vi: 'Hiểu khái niệm retry chỉ dành cho lỗi tạm thời (`5xx`/timeout).', en: 'Understand retrying only transient errors (`5xx`/timeouts).' },
      ],
      steps: [
        { vi: 'Khai báo `argparse` nhận `--url`, `--retries` (mặc định 3), `--timeout` (3.0s) và cờ `--dry-run`.', en: 'Wire `argparse` accepting `--url`, `--retries`, `--timeout`, and `--dry-run`.' },
        { vi: 'Viết hàm `fetch_with_retry()` có backoff `base * 2**attempt + jitter`, dừng ngay nếu gặp `4xx` không tạm thời.', en: 'Implement `fetch_with_retry()` with jittered backoff, failing fast on non-retryable `4xx` errors.' },
        { vi: 'Xuất kết quả JSON ra `stdout`, log thông tin thử lại ra `stderr` để pipe sang `jq` mượt mà.', en: 'Emit JSON results to `stdout` and retry logs to `stderr` so piping to `jq` stays clean.' },
        { vi: 'Kiểm thử 3 kịch bản: `--dry-run`, endpoint trả `200`, và endpoint unreachable (chờ đúng số lần retry rồi exit `1`).', en: 'Test `--dry-run`, a `200` endpoint, and an unreachable endpoint (confirming retry count and exit `1`).' },
      ],
      configSkeleton: {
        filename: 'healthcheck_cli.py',
        language: 'python',
        code: `#!/usr/bin/env python3
import argparse, json, logging, random, sys, time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stderr)

def probe(url: str, timeout: float, retries: int) -> dict:
    for attempt in range(retries + 1):
        try:
            with urlopen(Request(url, method="GET"), timeout=timeout) as resp:
                return {"url": url, "status": resp.status, "attempts": attempt + 1}
        except HTTPError as err:
            if 400 <= err.code < 500 and err.code != 429:
                raise
            last_err = err
        except URLError as err:
            last_err = err
        if attempt < retries:
            delay = (0.5 * (2 ** attempt)) + random.uniform(0, 0.25)
            logging.warning("attempt %d failed (%s); retrying in %.2fs", attempt + 1, last_err, delay)
            time.sleep(delay)
    raise RuntimeError(f"exhausted {retries + 1} attempts: {last_err}")

def main() -> int:
    parser = argparse.ArgumentParser(description="Retry-safe HTTP health probe")
    parser.add_argument("--url", required=True)
    parser.add_argument("--timeout", type=float, default=3.0)
    parser.add_argument("--retries", type=int, default=2)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    if args.dry_run:
        print(json.dumps({"dry_run": True, "url": args.url, "retries": args.retries}))
        return 0
    try:
        print(json.dumps(probe(args.url, args.timeout, args.retries)))
        return 0
    except Exception as exc:
        logging.error("probe failed: %s", exc)
        return 1

if __name__ == "__main__":
    raise SystemExit(main())`,
      },
      verificationChecks: [
        {
          command: 'python3 healthcheck_cli.py --url https://example.com --dry-run | jq -e .dry_run',
          expected: { vi: 'In `true` và exit `0` không phát sinh HTTP call nào.', en: 'Outputs `true` and exits `0` without making any network call.' },
        },
        {
          command: 'python3 healthcheck_cli.py --url http://127.0.0.1:1 --retries 2; echo "exit=$?"',
          expected: { vi: 'Ghi log 2 lần retry tăng dần backoff trên `stderr` và thoát với `exit=1`.', en: 'Logs two backoff retries to `stderr` and exits `1`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao không nên thêm `jitter=0` (backoff cố định) khi 500 worker cùng retry một API lỗi?', en: 'Why does fixed backoff without random jitter hurt recovering APIs?' },
          answer: { vi: 'Tất cả 500 worker cùng thức dậy đúng giây 1s, 2s, 4s tạo thành sóng đánh sập server ngay khi vừa hồi phục (synchronized thundering herd).', en: 'Without jitter, 500 clients retry in lockstep at 1 s, 2 s, and 4 s, repeatedly knocking over recovering backends.' },
        },
        {
          question: { vi: 'Lỗi gì xảy ra nếu bạn dùng `print("warning...")` thay vì `logging` ghi ra `stderr`?', en: 'Why avoid `print()` for progress messages in CLI tools?' },
          answer: { vi: 'Ghi lẫn log vào `stdout` làm hỏng mọi pipeline tự động `cli.py | jq .status`. Tách biệt nghiêm ngặt: dữ liệu máy đọc ở `stdout`, log ở `stderr`.', en: 'Mixing logs into `stdout` breaks downstream `| jq` parsers. Route data to `stdout` and diagnostics to `stderr`.' },
        },
      ],
      tools: ['do-tool-bash-python'],
      hint: {
        vi: 'Tránh retry các lỗi `400`, `401`, `403`, `404` — chỉ retry `429`, `5xx`, hoặc lỗi mạng tạm thời (`URLError`/timeout).',
        en: 'Fail fast on client bugs (`400`/`401`/`403`/`404`) and retry only `429`, `5xx`, and network timeouts.',
      },
      edgeCases: [
        { vi: 'Bỏ sót `timeout=` trong `urlopen` khiến CLI treo vô hạn khi server nuốt kết nối TCP.', en: 'Omitting socket timeouts hangs cron jobs indefinitely on silently dropped connections.' },
        { vi: 'Gọi `except Exception:` nuốt lỗi và vẫn `return 0` khiến pipeline CI báo xanh giả tạo.', en: 'Swallowing exceptions with exit code `0` masks silent failures in CI and timers.' },
        { vi: 'In token/header xác thực khi log traceback làm lộ secret vào `journalctl`.', en: 'Never log raw HTTP headers or Authorization tokens inside retry warnings.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w4-systemd-timers-logrotate',
      day: 4,
      title: 'Replace Bare Cron with `systemd` Timers & Freshness Metrics',
      difficulty: 'Medium',
      pattern: 'Scheduled Job Hygiene',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html',
      referenceSource: 'freedesktop.org',
      objective: {
        vi: 'Chuyển một job định kỳ từ cron sang cặp `heartbeat.service` (`Type=oneshot`) + `heartbeat.timer` có `RandomizedDelaySec`, `Persistent=true`, `TimeoutStartSec` và xuất file metric Prometheus.',
        en: 'Convert a recurring cron task into a `systemd` `oneshot` service + timer with `RandomizedDelaySec`, `Persistent=true`, `TimeoutStartSec`, and a freshness timestamp metric.',
      },
      environment: 'Ubuntu 24.04 · systemd',
      prerequisites: [
        { vi: 'Đã biết tạo và kiểm chứng unit systemd từ tuần 1.', en: 'Comfortable authoring and verifying systemd units (Week 1).' },
        { vi: 'Quen với `journalctl -u`.', en: 'Familiar with `journalctl -u` filtering.' },
      ],
      steps: [
        { vi: 'Tạo `/etc/systemd/system/heartbeat.service` (`Type=oneshot`, `TimeoutStartSec=30s`, `MemoryMax=64M`).', en: 'Create `/etc/systemd/system/heartbeat.service` with `Type=oneshot`, `TimeoutStartSec=30s`, and `MemoryMax=64M`.' },
        { vi: 'Tạo `/etc/systemd/system/heartbeat.timer` chạy mỗi 2 phút (`OnCalendar=*:0/2`, `RandomizedDelaySec=15s`, `Persistent=true`).', en: 'Pair it with `/etc/systemd/system/heartbeat.timer` using `OnCalendar=*:0/2`, `RandomizedDelaySec=15s`, and `Persistent=true`.' },
        { vi: 'Chạy `systemctl daemon-reload && systemctl enable --now heartbeat.timer`, rồi test thủ công qua `systemctl start heartbeat.service`.', en: 'Reload systemd, enable the timer, and trigger an immediate run via `systemctl start heartbeat.service`.' },
        { vi: 'Kiểm tra lịch kế tiếp bằng `systemctl list-timers heartbeat.timer` và kiểm tra file timestamp thành công.', en: 'Inspect next trigger times via `systemctl list-timers` and confirm the atomic metric write.' },
      ],
      configSkeleton: {
        filename: 'heartbeat.timer',
        language: 'ini',
        code: `[Unit]
Description=Run heartbeat freshness check every 2 minutes

[Timer]
OnCalendar=*:0/2
RandomizedDelaySec=15s
Persistent=true
AccuracySec=5s

[Install]
WantedBy=timers.target

# Paired /etc/systemd/system/heartbeat.service
# [Unit]
# Description=Heartbeat Oneshot Task
# [Service]
# Type=oneshot
# User=nobody
# TimeoutStartSec=30s
# MemoryMax=64M
# ExecStart=/usr/bin/bash -c 'echo "job_last_success_ts $(date +%%s)" > /tmp/heartbeat.prom.tmp && mv /tmp/heartbeat.prom.tmp /tmp/heartbeat.prom'`,
      },
      verificationChecks: [
        {
          command: 'systemd-analyze calendar "*:0/2" --iterations=3',
          expected: { vi: 'Hiển thị chính xác 3 mốc thời gian kế tiếp cách nhau 2 phút.', en: 'Prints the next three 2-minute trigger timestamps accurately.' },
        },
        {
          command: 'systemctl list-timers heartbeat.timer --no-pager',
          expected: { vi: 'Cột `NEXT` và `LAST` hiển thị rõ timer đang hoạt động và kích hoạt `heartbeat.service`.', en: 'Lists active `NEXT` and `LAST` columns mapped to `heartbeat.service`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao ký tự `%` trong `date +%s` bên trong file `.service` bị systemd nuốt mất?', en: 'Why does `date +%s` misbehave inside a systemd `ExecStart=` directive?' },
          answer: { vi: 'systemd dùng `%` cho specifiers (`%u`, `%h`, `%t`). Phải nhân đôi thành **`%%s`** để truyền literal `%s` cho shell!', en: 'systemd interprets single `%` as unit specifiers (`%u`, `%h`). Escape literal percent signs as **`%%`** inside unit files.' },
        },
        {
          question: { vi: 'Đã enable `heartbeat.service` hay `heartbeat.timer` mới đúng?', en: 'Should you enable the `.service` or the `.timer` unit?' },
          answer: { vi: 'Chỉ `enable --now heartbeat.timer`! Nếu enable cả `.service` (`WantedBy=multi-user.target`), job sẽ tự chạy thêm ngoài ý muốn mỗi lần boot.', en: 'Enable only the `.timer` (`timers.target`); omit `[Install]` from the paired `oneshot` service.' },
        },
      ],
      tools: ['do-tool-linux-cli', 'do-tool-bash-python'],
      hint: {
        vi: 'Luôn kiểm tra biểu thức `OnCalendar` bằng `systemd-analyze calendar "<expr>"` trước khi đưa lên server.',
        en: 'Validate every `OnCalendar` schedule expression with `systemd-analyze calendar` before enabling.',
      },
      edgeCases: [
        { vi: 'Quên `Persistent=true` làm job backup hàng đêm bị bỏ qua luôn nếu host reboot bảo trì đúng khung giờ đó.', en: 'Without `Persistent=true`, nightly backups skipped during maintenance windows never catch up.' },
        { vi: 'Dùng `date` chạy trong cron/timer không chỉ rõ UTC (`TZ=UTC`) gây sai lệch khi đổi giờ DST.', en: 'Local timezones with DST shifts can skip or double-run scheduled jobs; standardize hosts on UTC.' },
        { vi: 'Quên kiểm chứng file `.prom` metric được tạo qua `tmp → mv` khiến `node_exporter` đọc file rỗng.', en: 'Writing textfile collector `.prom` files non-atomically causes Prometheus scrape errors.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w4-incident-cron-storm',
      day: 5,
      title: 'Saturday Incident: Stop a Runaway Cron Job Storm',
      difficulty: 'Medium',
      pattern: 'Scheduled Job Hygiene',
      exerciseType: 'incident',
      timeboxMinutes: 30,
      referenceUrl: 'https://man7.org/linux/man-pages/index.html',
      referenceSource: 'man7.org',
      objective: {
        vi: 'Chẩn đoán và dập tắt sự cố bão cron chồng lấn (6 bản sao script giả lập ăn CPU), thu thập bằng chứng `ps`/`pstree`/`journalctl` rồi vá vĩnh viễn bằng `flock -n` + `timeout`.',
        en: 'Triage and halt a simulated overlapping cron storm, capture process-tree evidence, and apply a permanent fix with `flock -n` and `timeout`.',
      },
      environment: 'Ubuntu 24.04 · bash · util-linux (`flock`, `timeout`)',
      prerequisites: [
        { vi: 'Hoàn thành review queue tuần 4 nếu có.', en: 'Clear any due review queue cards before starting.' },
        { vi: 'Hiểu `flock -n` (D2) và tín hiệu `TERM`/`KILL` (tuần 1).', en: 'Know `flock -n` (Day 2) and POSIX signals (Week 1).' },
      ],
      steps: [
        { vi: 'Mô phỏng sự cố: khởi chạy 5 tiến trình nền `storm-worker.sh` giống hệt nhau (chỉ `sleep 120`, không lock).', en: 'Simulate the storm by launching 5 overlapping `storm-worker.sh` instances with no lock.' },
        { vi: 'Chạy triage: đếm số instance bằng `pgrep -fc storm-worker.sh`, kiểm tra `pstree` và load CPU.', en: 'Triage live count with `pgrep -fc storm-worker.sh`, inspect `pstree`, and record uptime load.' },
        { vi: 'Dập tắt an toàn: gửi `pkill -TERM -f storm-worker.sh` (xác nhận dừng hết, chỉ dùng `-KILL` nếu kẹt).', en: 'Stop the storm cleanly via `pkill -TERM -f storm-worker.sh` and confirm zero leftovers.' },
        { vi: 'Vá script bằng `timeout 10s flock -n /tmp/storm.lock ...` và chứng minh chạy 5 lần song song chỉ còn tối đa 1 process hoạt động.', en: 'Wrap execution in `timeout 10s flock -n` and prove 5 concurrent launches cap active count at `1`.' },
      ],
      configSkeleton: {
        filename: 'safe-cron-wrapper.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
LOCK="/tmp/storm-worker.lock"
MAX_SEC=120

# Safe cron line:
# */5 * * * * /usr/local/bin/safe-cron-wrapper.sh /usr/local/bin/job.sh >>/var/log/job.log 2>&1
JOB="\${1:?Usage: safe-cron-wrapper.sh <job-script>}"
exec /usr/bin/flock -n "$LOCK" /usr/bin/timeout --signal=TERM --kill-after=10s "$MAX_SEC" "$JOB"`,
      },
      verificationChecks: [
        {
          command: 'for i in 1 2 3 4 5; do bash safe-cron-wrapper.sh /bin/sh -c "sleep 2" & done; sleep 0.3; pgrep -fc "sleep 2"; wait',
          expected: { vi: 'Số lượng tiến trình hoạt động đồng thời tối đa là `1` (không phải `5`).', en: 'At most `1` concurrent worker runs rather than `5`.' },
        },
        {
          command: 'bash safe-cron-wrapper.sh /usr/bin/sleep 5; echo "exit=$?"',
          expected: { vi: 'Khi `sleep` vượt `MAX_SEC`, wrapper gửi `SIGTERM` rồi `SIGKILL` sau 10s và thoát nonzero.', en: 'Terminates runaway jobs cleanly with `SIGTERM` (then `SIGKILL` fallback) and nonzero exit.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao chạy `pkill -f "storm-worker"` đôi khi lại tự giết chính shell lệnh đang gõ?', en: 'Why can `pkill -f "storm-worker"` accidentally kill your own command string?' },
          answer: { vi: '`-f` khớp toàn bộ command line (bao gồm chính tiến trình shell/SSH wrapper chứa chuỗi đó). Mẹo kinh điển: dùng `[s]torm-worker` hoặc kiểm tra trước bằng `pgrep -af`.', en: '`-f` matches its own command line in subshells. Preview with `pgrep -af` or bracket trick `[s]torm-worker`.' },
        },
        {
          question: { vi: 'Cron job không chạy trong `crontab` dù gõ tay trên terminal vẫn chạy tốt?', en: 'Why does a job work interactively yet fail inside `crontab`?' },
          answer: { vi: 'Ba thủ phạm hàng đầu: biến `PATH` tối giản của cron, thiếu `chmod +x`, hoặc ký tự `%` chưa escape (`\\%`) trong `crontab`.', en: 'Check cron’s minimal `PATH`, missing `+x` bit, and unescaped `%` characters (which cron interprets as newlines).' },
        },
      ],
      tools: ['do-tool-bash-python', 'do-tool-linux-cli'],
      hint: {
        vi: 'Thêm `--kill-after=10s` vào `timeout` để dọn sạch các worker ngoan cố phớt lờ `SIGTERM`.',
        en: 'Pass `--kill-after=10s` to `timeout` so jobs ignoring `SIGTERM` still terminate deterministically.',
      },
      edgeCases: [
        { vi: 'Để `crontab` trỏ sang script không ghi log (`>/dev/null 2>&1`) làm mù hoàn toàn khi điều tra sự cố.', en: 'Silencing cron with `>/dev/null 2>&1` blinds operators during outages.' },
        { vi: 'Không chỉ định `exec` trong wrapper khiến tín hiệu `SIGTERM` từ `timeout` không truyền xuống script con.', en: 'Dropping `exec` leaves an extra parent shell intercepting timeout signals.' },
        { vi: 'Chỉ tắt storm mà quên tìm nguyên nhân khiến job chậm (DB lock, API timeout) — 10 phút sau storm lặp lại.', en: 'Killing stacked jobs without fixing the underlying latency spike only delays the next pileup.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w4-backup-restore-cli',
      day: 6,
      title: 'Sunday Lab: Idempotent Backup & Verified Restore CLI Tool',
      difficulty: 'Hard',
      pattern: 'Idempotency & Locking',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://docs.python.org/3/library/argparse.html',
      referenceSource: 'docs.python.org',
      objective: {
        vi: 'Xây dựng công cụ backup/restore Python CLI đạt chuẩn SRE (`backup_cli.py`) hỗ trợ subcommand `backup`/`restore`/`prune`, checksum SHA-256, `--dry-run`, khóa `fcntl.flock`, atomic move và tự động diễn tập restore kiểm chứng dữ liệu.',
        en: 'Build an SRE-ready `backup_cli.py` CLI supporting `backup`, `restore`, and `prune` subcommands with SHA-256 manifests, `--dry-run`, `fcntl.flock`, atomic writes, and verified restore checks.',
      },
      environment: 'Ubuntu 24.04 · Python 3.12 · tarfile · hashlib',
      prerequisites: [
        { vi: 'Hoàn thành bài D0–D5 (strict mode, `flock`, Python `argparse`, `systemd` timers).', en: 'Completed Days 0–5 covering strict Bash, `flock`, `argparse`, and timers.' },
        { vi: 'Đọc kỹ Runbook Scheduled Job Hygiene tuần 4.', en: 'Reviewed the Week 4 scheduled-job hygiene runbook.' },
      ],
      steps: [
        { vi: 'Tạo thư mục nguồn `/tmp/bkp-src` gồm vài file cấu hình/dữ liệu mẫu và thư mục đích `/tmp/bkp-dst`.', en: 'Seed `/tmp/bkp-src` with sample data files and create `/tmp/bkp-dst`.' },
        { vi: 'Cài đặt `backup_cli.py` với `backup` (tạo `.tar.gz` tạm + file `.sha256` rồi `os.replace` atomic), `restore` (xác thực SHA-256 trước khi giải nén!) và `prune --keep 3 --dry-run`.', en: 'Implement `backup_cli.py` with atomic `backup` + `.sha256`, checksum-verified `restore`, and `prune --keep 3 --dry-run`.' },
        { vi: 'Bao bọc lệnh `backup` bằng `fcntl.flock(..., LOCK_EX | LOCK_NB)` để chống chạy chồng lấn.', en: 'Guard backups with non-blocking `fcntl.flock` to prevent overlapping archive runs.' },
        { vi: 'Thực hiện restore test vào `/tmp/bkp-restored`, đối chiếu `diff -ru`, sau đó cố tình sửa 1 byte archive để xác nhận `restore` TỪ CHỐI giải nén bản hỏng.', en: 'Verify a clean restore with `diff -ru`, then flip one byte in a copy to confirm `restore` rejects corruption.' },
      ],
      configSkeleton: {
        filename: 'backup_cli.py',
        language: 'python',
        code: `#!/usr/bin/env python3
import argparse, fcntl, hashlib, os, pathlib, sys, tarfile, time

def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

def cmd_backup(args: argparse.Namespace) -> int:
    src, dst = pathlib.Path(args.src), pathlib.Path(args.dst)
    dst.mkdir(parents=True, exist_ok=True)
    lock_path = dst / ".backup.lock"
    with lock_path.open("w") as lf:
        try:
            fcntl.flock(lf.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("SKIP: backup lock busy", file=sys.stderr)
            return 0
        stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
        final = dst / f"backup-{stamp}.tar.gz"
        tmp = dst / f".{final.name}.tmp"
        with tarfile.open(tmp, "w:gz") as tar:
            tar.add(src, arcname=src.name)
        digest = sha256_file(tmp)
        os.replace(tmp, final)
        final.with_suffix(".tar.gz.sha256").write_text(f"{digest}  {final.name}\\n")
        print(f"OK backup={final.name} sha256={digest}")
        return 0

def cmd_restore(args: argparse.Namespace) -> int:
    archive = pathlib.Path(args.archive)
    expected = archive.with_suffix(".tar.gz.sha256").read_text().split()[0]
    actual = sha256_file(archive)
    if actual != expected:
        print(f"ERROR: checksum mismatch expected={expected} actual={actual}", file=sys.stderr)
        return 1
    out = pathlib.Path(args.target)
    out.mkdir(parents=True, exist_ok=True)
    with tarfile.open(archive, "r:gz") as tar:
        tar.extractall(out, filter="data")
    print(f"OK restored={archive.name} target={out}")
    return 0

def main() -> int:
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("backup"); b.add_argument("--src", required=True); b.add_argument("--dst", required=True); b.set_defaults(fn=cmd_backup)
    r = sub.add_parser("restore"); r.add_argument("--archive", required=True); r.add_argument("--target", required=True); r.set_defaults(fn=cmd_restore)
    args = p.parse_args()
    return args.fn(args)

if __name__ == "__main__":
    raise SystemExit(main())`,
      },
      verificationChecks: [
        {
          command: 'python3 backup_cli.py backup --src /tmp/bkp-src --dst /tmp/bkp-dst && ls -la /tmp/bkp-dst',
          expected: { vi: 'Tạo đủ cặp `.tar.gz` và `.tar.gz.sha256` không còn file `.tmp`.', en: 'Produces paired `.tar.gz` and `.tar.gz.sha256` files with no `.tmp` debris.' },
        },
        {
          command: 'ARCH=$(ls -1 /tmp/bkp-dst/backup-*.tar.gz | tail -n1); python3 backup_cli.py restore --archive "$ARCH" --target /tmp/bkp-restored && diff -ru /tmp/bkp-src /tmp/bkp-restored/bkp-src',
          expected: { vi: 'Restore thành công và `diff -ru` trả 0 khác biệt.', en: 'Checksum passes, restores cleanly, and `diff -ru` reports zero differences.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao phải truyền `filter="data"` vào `tar.extractall()` trên Python 3.12+?', en: 'Why pass `filter="data"` to `tar.extractall()` in Python 3.12+?' },
          answer: { vi: 'Chống lỗ hổng path traversal (ZipSlip / tar symlink attack) nơi archive độc hại giải nén đè file ngoài thư mục `--target`.', en: 'It blocks path-traversal and unsafe symlink attacks where crafted tar entries overwrite files outside `--target`.' },
        },
        {
          question: { vi: 'Một bản backup chưa từng được restore thử nghiệm thì có giá trị gì?', en: 'Why is an untested backup considered equivalent to no backup?' },
          answer: { vi: 'Archive có thể rỗng, sai quyền, hoặc hỏng âm thầm suốt nhiều tháng. Lên lịch `systemd` timer diễn tập restore + kiểm tra SHA-256 tự động hàng tuần.', en: 'Backups silently turn empty or corrupt. Schedule automated weekly checksum and restore drills with freshness alerts.' },
        },
      ],
      tools: ['do-tool-bash-python', 'do-tool-sre-slo'],
      hint: {
        vi: 'Ghi thêm logic `prune --keep N --dry-run` xóa theo thứ tự thời gian cũ nhất và luôn giữ lại tối thiểu bản mới nhất đã verify.',
        en: 'When adding `prune --keep N`, default to `--dry-run` and never delete the newest verified archive.',
      },
      edgeCases: [
        { vi: 'Lưu backup cùng ổ đĩa với `/tmp/bkp-src` — khi đĩa hỏng sẽ mất cả gốc lẫn backup (quy tắc 3-2-1).', en: 'Storing archives on the same disk violates 3-2-1 durability; replicate off-host/object storage.' },
        { vi: 'Ghi file `.sha256` trước `os.replace(tmp, final)` làm checksum lệch nếu crash giữa chừng.', en: 'Publish checksum sidecars only after the archive is atomically finalized (or use atomic write for both).' },
        { vi: 'Backup database đang chạy bằng `tar` thô lên data dir tạo bản copy hỏng không nhất quán — phải dùng `pg_dump`/snapshot.', en: 'Raw `tar` against live DB directories creates torn snapshots; use logical dumps or consistent FS snapshots.' },
      ],
    },
  ],
});
