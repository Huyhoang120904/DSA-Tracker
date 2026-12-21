import type { FoundationTopic } from '@/content/schema';

export const kubernetesControlPlane: FoundationTopic = {
  id: 'devops-f-kubernetes-control-plane',
  order: 5,
  readMinutes: 27,
  shortTitle: {
    vi: 'Kubernetes Control Plane',
    en: 'K8s Control Plane',
  },
  badge: {
    vi: 'Nền tảng 05 · Kubernetes',
    en: 'Foundation 05 · Kubernetes',
  },
  title: {
    vi: 'Kubernetes Control Plane: Reconciliation Loop, Probes, Scheduling, QoS & Zero-Trust',
    en: 'Kubernetes Control Plane: Reconciliation Loops, Probes, QoS, Services & Zero-Trust',
  },
  summary: {
    vi: 'Hiểu luồng đi của lệnh `kubectl apply` qua API Server → etcd → Scheduler → Controller → kubelet, tách đúng startup/readiness/liveness probes, thiết lập requests/limits tránh OOM eviction dây chuyền, và bảo vệ cụm bằng RBAC + NetworkPolicies.',
    en: 'Trace `kubectl apply` through API Server, etcd, Scheduler, Controllers, and kubelet; separate startup/readiness/liveness probes accurately; size requests/limits for predictable QoS; and lock down pods with RBAC and NetworkPolicies.',
  },
  whyItMatters: {
    vi: 'Kubernetes không phải script chạy một lần — đó là **hệ thống điều khiển tự cân bằng liên tục** xoay quanh trạng thái mong muốn lưu trong `etcd`. Khi bạn hiểu vòng lặp reconciliation và mô hình QoS/probe, mọi lỗi khó nhằn (`Pending`, `CrashLoopBackOff`, `Evicted`, rớt mạng khi rollout) đều có đường lần ngược rõ ràng.',
    en: 'Kubernetes is not a one-shot launcher — it is a **declarative control loop** continuously driving actual state toward desired state in `etcd`. Understanding reconciliation, probes, and QoS turns scary states (`Pending`, `CrashLoopBackOff`, `Evicted`, dropped deploys) into deterministic root-cause trees.',
  },
  concepts: [
    {
      heading: {
        vi: 'Kiến trúc Control Plane & Vòng lặp Reconciliation',
        en: 'Control Plane Architecture & Reconciliation Loops',
      },
      explanation: {
        vi: 'Mọi thành phần đều chỉ giao tiếp qua **kube-apiserver** (không gọi thẳng vào **etcd**). `kube-scheduler` gắn pod `Pending` vào node phù hợp; `kube-controller-manager` giữ số replica thực khớp YAML; còn `kubelet` trên từng worker node gọi `containerd` chạy container và báo trạng thái ngược về.',
        en: 'Every component communicates strictly through **kube-apiserver** (the sole writer to **etcd**). `kube-scheduler` binds `Pending` pods to nodes, `kube-controller-manager` reconciles replica counts, and each node’s `kubelet` instructs `containerd` to run containers.',
      },
      bullets: [
        {
          vi: 'Desired vs Actual State: `etcd` lưu toàn bộ trạng thái cụm bằng Raft — vì thế phải backup định kỳ snapshot `etcd` và không bao giờ lưu blob dữ liệu lớn trong ConfigMap/Secret.',
          en: '`etcd` stores cluster metadata via Raft consensus — snapshot it regularly and never cram large blobs into ConfigMaps or Secrets.',
        },
        {
          vi: 'Hành trình tạo Pod: `kubectl apply` → AuthN/AuthZ + Admission (OPA/Gatekeeper) → ghi `etcd` → Scheduler chọn node theo `requests`/affinity → kubelet kéo image, mount volume, chạy container.',
          en: 'Pod lifecycle path: `apply` → AuthN/AuthZ & admission webhooks → persist to `etcd` → Scheduler filters/scores nodes → kubelet pulls image, mounts volumes, and starts containers.',
        },
        {
          vi: 'Phân tách `kube-proxy` & CoreDNS: Service (`ClusterIP`) là IP ảo dựa trên iptables/IPVS rule do `kube-proxy` đồng bộ; pod tìm nhau theo DNS `svc.namespace.svc.cluster.local`.',
          en: 'Services are virtual IPs: `kube-proxy` programs iptables/IPVS rules pointing to Ready pod endpoints, while CoreDNS resolves `svc.namespace.svc.cluster.local`.',
        },
      ],
    },
    {
      heading: {
        vi: 'Startup, Readiness & Liveness Probes — Tách Đúng Trách nhiệm',
        en: 'Startup, Readiness & Liveness Probes — Separate Concerns',
      },
      explanation: {
        vi: 'Ba loại probe giải quyết ba câu hỏi khác nhau. Đặt sai probe — đặc biệt là để liveness probe gọi xuống database phụ thuộc — có thể biến một sự cố DB 5 giây thành cơn bão restart toàn bộ microservice.',
        en: 'Each probe answers a distinct operational question. Conflating them — especially making a liveness probe check downstream databases — turns a 5-second DB blip into a cluster-wide restart storm.',
      },
      bullets: [
        {
          vi: '`startupProbe` bảo vệ ứng dụng khởi động chậm: Chặn liveness/readiness chạy cho tới khi boot xong lần đầu (ví dụ JVM/Spring hay nạp model ML mất 45s).',
          en: '`startupProbe` shields slow boots: suspends liveness and readiness checks until the process finishes initializing once.',
        },
        {
          vi: '`readinessProbe` điều khiển **lưu lượng mạng**: Thất bại thì rút IP pod khỏi Service Endpoints (ngừng nhận traffic) nhưng **không restart** container — được phép kiểm tra nhẹ kết nối DB/cache.',
          en: '`readinessProbe` gates **Service traffic**: failure removes the pod from Endpoints without killing it — safe for lightweight dependency readiness.',
        },
        {
          vi: '`livenessProbe` điều khiển **restart**: Chỉ kiểm tra tiến trình local còn sống/không deadlock (`/healthz` siêu nhẹ). **Cấm** phụ thuộc Redis/DB ngoài để tránh dây chuyền restart chết chóc.',
          en: '`livenessProbe` triggers **restarts**: check only local process liveness (no DB/Redis calls!) so an upstream outage never restarts healthy pods.',
        },
      ],
    },
    {
      heading: {
        vi: 'Resource `requests` / `limits`, QoS Classes & Graceful Drain',
        en: 'Resource `requests` / `limits`, QoS Classes & Graceful Shutdown',
      },
      explanation: {
        vi: 'Scheduler chỉ nhìn **`requests`** khi xếp pod lên node, trong khi kernel cgroups ép **`limits`** lúc chạy. Quên cấu hình biến cụm thành bãi chiến trường "noisy neighbor" bị OOM eviction dây chuyền.',
        en: 'The scheduler places pods purely on **`requests`**, whereas cgroups enforce **`limits`** at runtime. Omitting them turns worker nodes into noisy-neighbor battlegrounds prone to cascading OOM evictions.',
      },
      bullets: [
        {
          vi: '3 hạng QoS (thứ tự bị đuổi khi node hết RAM): `BestEffort` (không đặt gì → đuổi trước) → `Burstable` (`request < limit`) → `Guaranteed` (`request == limit` cả CPU & RAM → bảo vệ tối đa).',
          en: 'QoS eviction priority under node memory pressure: `BestEffort` dies first → `Burstable` (`requests < limits`) → `Guaranteed` (`requests == limits`) survives longest.',
        },
        {
          vi: 'Cảnh báo CPU `limit`: Đặt CPU limit quá chặt có thể khiến app đa luồng bị CFS throttle dù node còn dư CPU rảnh — nhiều đội set `requests` CPU chuẩn xác, giữ `limits.memory == requests.memory` và bỏ hoặc nới rộng `limits.cpu`.',
          en: 'Watch out for aggressive CPU limits: tight `cpu.max` quotas trigger CFS throttling even on idle nodes. Always bound memory tightly; size CPU limits carefully using throttling metrics.',
        },
        {
          vi: 'Rollout không rớt `502`: Khi xóa pod, kubelet gỡ Endpoint **song song** với việc gửi `SIGTERM` — thêm `preStop: sleep 5` để `kube-proxy`/ALB kịp cập nhật rule trước khi app đóng cổng listening!',
          en: 'Stop rollout `502`s: Endpoint removal races `SIGTERM` asynchronously — add a brief `preStop` sleep (e.g., `5s`) so load balancers drain before the app stops accepting connections.',
        },
      ],
    },
    {
      heading: {
        vi: 'Bảo mật Pod & Mạng: RBAC & NetworkPolicy Default-Deny',
        en: 'Cluster Security: Least-Privilege RBAC & Default-Deny NetworkPolicies',
      },
      explanation: {
        vi: 'Mặc định trên Kubernetes, **mọi pod trong mọi namespace đều nói chuyện trực tiếp được với nhau** (flat network). Sản xuất thực tế bắt buộc tách ServiceAccount theo từng workload, khóa quyền RBAC tối thiểu và bật NetworkPolicy mặc định chặn tất cả.',
        en: 'By default, Kubernetes runs a **flat open network** where every pod can reach every other pod across namespaces. Production clusters require per-workload ServiceAccounts, least-privilege RBAC, and default-deny NetworkPolicies.',
      },
      bullets: [
        {
          vi: '`Role` vs `ClusterRole`: Dùng `Role` + `RoleBinding` giới hạn trong đúng 1 namespace bất cứ khi nào có thể; tắt `automountServiceAccountToken: false` cho pod không gọi API K8s.',
          en: 'Prefer namespace-scoped `Role` + `RoleBinding` over `ClusterRole`, and set `automountServiceAccountToken: false` for pods that never call the K8s API.',
        },
        {
          vi: 'Default-Deny + Allowlist: Tạo policy `default-deny-ingress/egress` trong namespace `prod`, nhớ **luôn cho phép UDP/TCP port 53 tới CoreDNS** nếu không mọi domain đều lỗi phân giải!',
          en: 'Apply `default-deny` ingress/egress policies per namespace, and **remember to allow DNS egress (UDP/TCP 53 to CoreDNS)** or every hostname lookup hangs.',
        },
        {
          vi: 'PodDisruptionBudget (`PDB`): Bảo đảm tối thiểu `minAvailable` khi drain node nâng cấp — lưu ý `minAvailable: 1` với `replicas: 1` sẽ chặn đứng quá trình nâng cấp node!',
          en: 'Configure `PodDisruptionBudget` (`PDB`) for safe node drains — avoid `minAvailable: 1` on single-replica deployments or drains deadlock forever.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tách rõ **`/livez` (chỉ kiểm tra process nội bộ)** khỏi **`/readyz` (được kiểm tra dependency)** để tránh biến lỗi DB thành restart storm.',
      en: 'Strictly separate **`/livez` (local process alive)** from **`/readyz` (ready to serve traffic)** so dependency blips never cause restart cascades.',
    },
    {
      vi: 'Luôn khai báo **`requests` + `limits` memory** và đặt `preStop: sleep 5` trên service HTTP sau Ingress/ALB để deploy đạt zero-downtime thật.',
      en: 'Set explicit **memory `requests` and `limits`** plus a short `preStop` drain sleep on HTTP workloads for truly zero-downtime rollouts.',
    },
    {
      vi: 'Khi debug pod lỗi, luôn chạy theo thứ tự **`get pods` → `describe pod` → `logs --previous` → `get events --sort-by=.lastTimestamp`**.',
      en: 'Follow one triage sequence every time: **`get pods` → `describe pod` → `logs --previous` → `get events --sort-by=.lastTimestamp`**.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Trạng thái Pod', en: 'Pod Failure State' },
      { vi: 'Nguyên nhân Gốc Thường gặp', en: 'Primary Root Cause' },
      { vi: 'Lệnh Chẩn đoán', en: 'Fastest Diagnostic' },
    ],
    rows: [
      {
        label: 'Pending',
        metric: 'Unschedulable',
        note: {
          vi: 'Không đủ CPU/RAM theo `requests`, sai `nodeSelector`/taint hoặc thiếu PVC.',
          en: 'Insufficient node `requests`, unmatched taint/selector, or unbound PVC.',
        },
      },
      {
        label: 'ImagePullBackOff',
        metric: 'Registry / Auth',
        note: {
          vi: 'Sai tên/tag image, thiếu `imagePullSecrets`, IAM/ECR denied hoặc chặn mạng.',
          en: 'Typo in image tag, missing pull secret, IAM denial, or blocked egress.',
        },
      },
      {
        label: 'CrashLoopBackOff',
        metric: 'Repeated Exit != 0',
        note: {
          vi: 'Config/env sai, crash startup, liveness fail hoặc OOM (`137`).',
          en: 'Bad env/secret, startup panic, failing liveness probe, or OOM (`137`).',
        },
      },
      {
        label: '0/1 Ready (Running)',
        metric: 'Readiness Failed',
        note: {
          vi: 'Pod sống nhưng bị rút khỏi Service Endpoints — kiểm tra port/path `/readyz`.',
          en: 'Container runs but receives zero traffic — inspect `/readyz` probe events.',
        },
      },
      {
        label: 'Evicted',
        metric: 'Node Pressure',
        note: {
          vi: 'Worker cạn RAM hoặc disk ephemeral — ưu tiên đuổi `BestEffort` trước.',
          en: 'Node ran low on memory or ephemeral disk; `BestEffort` pods evicted first.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'Deployment mẫu production: probes tách biệt, QoS, non-root & graceful drain',
        en: 'Production Deployment skeleton: separated probes, non-root, and graceful drain',
      },
      complexity: 'Zero-downtime baseline',
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: prod
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  selector:
    matchLabels: { app: orders-api }
  template:
    metadata:
      labels: { app: orders-api }
    spec:
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 30
      securityContext:
        runAsNonRoot: true
        runAsUser: 65532
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: api
          image: ghcr.io/org/orders-api@sha256:0123456789abcdef
          ports: [{ containerPort: 8080 }]
          resources:
            requests: { cpu: "200m", memory: "256Mi" }
            limits: { memory: "256Mi" }
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
          lifecycle:
            preStop:
              exec: { command: ["sh", "-c", "sleep 5"] }
          startupProbe:
            httpGet: { path: /livez, port: 8080 }
            failureThreshold: 12
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /livez, port: 8080 }
            periodSeconds: 10
          readinessProbe:
            httpGet: { path: /readyz, port: 8080 }
            periodSeconds: 5`,
      explanation: {
        vi: 'Ghi chú thực tế: nếu image là Distroless không có `sh`, hãy dùng `httpGet` hoặc hỗ trợ delay drain ngay trong code khi nhận `SIGTERM` thay vì gọi `sh -c sleep 5`.',
        en: 'Tip: distroless images lack `sh`, so implement the brief pre-shutdown sleep inside your app’s `SIGTERM` handler (or K8s native `sleep` lifecycle action on K8s 1.30+).',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Cho `/healthz` của `livenessProbe` thực hiện `SELECT 1` trên PostgreSQL — khi DB chậm 10s, toàn bộ pod API cùng lúc bị kill và gây thundering herd lúc khởi động lại.',
      en: 'Making `livenessProbe` run `SELECT 1` against Postgres kills every healthy API pod during a brief DB stall and triggers a thundering-herd restart storm.',
    },
    {
      vi: 'Đặt `maxUnavailable: 1` với `replicas: 1` hoặc quên `readinessProbe` khiến traffic bị đẩy thẳng vào pod mới chưa boot xong hoặc mất trắng dịch vụ trong lúc deploy.',
      en: 'Deploying without a `readinessProbe` sends live traffic to containers before they even bind port 8080, producing instant rollout errors.',
    },
    {
      vi: 'Áp dụng `NetworkPolicy` default-deny egress mà quên mở port `53` UDP/TCP tới `kube-dns`/CoreDNS → toàn bộ microservice mất kết nối ngay lập tức vì không phân giải được tên.',
      en: 'Applying default-deny egress NetworkPolicies without allowing UDP/TCP port 53 to CoreDNS silently cuts off all internal and external DNS resolution.',
    },
    {
      vi: 'Lưu Secret dưới dạng Base64 và tưởng rằng nó đã được mã hóa — Base64 chỉ là encoding! Phải bật etcd encryption-at-rest và quản lý bằng External Secrets / Vault.',
      en: 'Treating Kubernetes Secret YAML as encrypted — Base64 is plain encoding! Enable etcd KMS encryption-at-rest and sync via Vault or External Secrets Operator.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f5-q1',
      question: {
        vi: 'Vì sao không bao giờ nên để `livenessProbe` kiểm tra kết nối tới database hoặc cache bên ngoài?',
        en: 'Why should a `livenessProbe` never depend on an external database or Redis cache?',
      },
      answer: {
        vi: 'Nếu DB gặp sự cố thoáng qua, restart container ứng dụng không hề sửa được DB nhưng lại kéo sập toàn bộ pod đang khỏe, mất cache trong RAM và dồn bão reconnect lúc boot lại. Việc tạm ngừng traffic là trách nhiệm của **`readinessProbe`**.',
        en: 'Restarting healthy app pods cannot fix a struggling DB — it dumps warm state and unleashes a reconnect storm. Removing a pod from traffic temporarily belongs to **`readinessProbe`**, not liveness.',
      },
    },
    {
      id: 'do-f5-q2',
      question: {
        vi: 'Pod vừa được tạo bị kẹt mãi ở trạng thái `Pending`. Ba nguyên nhân phổ biến nhất là gì?',
        en: 'A newly scheduled pod sits stuck in `Pending`. Name the three likeliest causes you check in `kubectl describe pod`.',
      },
      answer: {
        vi: '(1) Không node nào còn đủ CPU/RAM thỏa `requests`; (2) `taint`/`toleration`, `nodeSelector` hoặc affinity không khớp node nào; (3) `PersistentVolumeClaim` chưa bound (khác AZ hoặc hết StorageClass quota).',
        en: '(1) Insufficient allocatable CPU/memory to satisfy `requests`; (2) unmatched taints/tolerations, `nodeSelector`, or affinity rules; (3) an unbound PVC or quota limit.',
      },
    },
    {
      id: 'do-f5-q3',
      question: {
        vi: 'Bạn deploy bản mới của API nhưng vẫn thấy một ít lỗi `502` trong 2 giây đầu dù `readinessProbe` đã xanh. Tại sao và sửa thế nào?',
        en: 'Rolling updates still drop a handful of `502`s during termination even with green readiness probes. Why does that race happen and how do you eliminate it?',
      },
      answer: {
        vi: 'Việc cập nhật Endpoints ở ALB/`kube-proxy` chạy **bất đồng bộ** với tín hiệu `SIGTERM` tới pod, nên gói tin vẫn bay vào pod đúng lúc socket đóng. Sửa bằng độ trễ `preStop` (~5–10s) trước khi đóng server listener.',
        en: 'Endpoint updates across `kube-proxy`/ingress propagate asynchronously alongside `SIGTERM`, so stray requests arrive after the app closes its socket. Add a short `preStop` sleep (~5–10s) before stopping the listener.',
      },
    },
    {
      id: 'do-f5-q4',
      question: {
        vi: 'Sau khi bật NetworkPolicy `default-deny-egress` cho namespace `payments`, ứng dụng bỗng không gọi được cả dịch vụ nội bộ đã allowlist theo hostname. Lỗi ở đâu?',
        en: 'After adding a `default-deny-egress` NetworkPolicy to `payments`, pods fail to reach even allowlisted services by hostname. What was missed?',
      },
      answer: {
        vi: 'Chưa mở egress **UDP/TCP port 53** tới `kube-dns`/CoreDNS trong namespace `kube-system`, nên không thể phân giải DNS hostname thành IP.',
        en: 'The egress policy blocked **UDP/TCP port 53** to CoreDNS in `kube-system`, preventing pods from resolving service hostnames to cluster IPs.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'Kubernetes Docs — Configure Liveness, Readiness & Startup Probes',
      authorOrSource: 'CNCF / Kubernetes',
      kind: 'docs',
      url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
      sectionHint: {
        vi: 'Xem phần Startup probe bảo vệ legacy app và tham số `failureThreshold`/`periodSeconds`',
        en: 'Review startup probe timing and `failureThreshold` × `periodSeconds` budgets',
      },
      whyRead: {
        vi: 'Hiểu chuẩn hành vi probe tránh lỗi restart loop và rớt traffic khi rollout.',
        en: 'Prevents misconfigured probes that cause restart loops or broken rolling updates.',
      },
      estimatedTime: '15 min',
      level: 'core',
    },
    {
      title: 'Kubernetes Docs — Debug Running Pods',
      authorOrSource: 'CNCF / Kubernetes',
      kind: 'docs',
      url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
      sectionHint: {
        vi: 'Tập trung mục `logs --previous` và ephemeral debug containers (`kubectl debug`)',
        en: 'Focus on `--previous` logs and `kubectl debug` ephemeral containers',
      },
      whyRead: {
        vi: 'Sổ tay tra cứu nhanh nhất cho mọi lab xử lý sự cố `CrashLoopBackOff` và mock tuần 15.',
        en: 'Direct playbook used across every Kubernetes incident lab and timed mock.',
      },
      estimatedTime: '12 min',
      level: 'core',
    },
    {
      title: 'Kubernetes Docs — Network Policies',
      authorOrSource: 'CNCF / Kubernetes',
      kind: 'docs',
      url: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/',
      sectionHint: {
        vi: 'Đọc mẫu `default-deny` ingress/egress và lưu ý về CNI plugin hỗ trợ',
        en: 'Inspect default-deny templates and CNI enforcement prerequisites',
      },
      whyRead: {
        vi: 'Lưu ý quan trọng: `NetworkPolicy` chỉ có tác dụng nếu CNI (Calico/Cilium) thực sự hỗ trợ — Flannel mặc định bỏ qua!',
        en: 'Highlights the vital detail that NetworkPolicies are no-ops unless your CNI (Calico/Cilium) enforces them.',
      },
      estimatedTime: '12 min',
      level: 'reference',
    },
  ],
  resourceIds: ['do-k8s-docs', 'do-k8s-debug', 'do-k8s-probes', 'do-k8s-network-policies', 'do-kind-docs'],
};
