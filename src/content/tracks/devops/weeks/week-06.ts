import { defineWeek, type LabLesson } from '@/content/schema';

export const week06 = defineWeek<LabLesson>({
  week: 6,
  phase: 2,
  title: {
    vi: 'Kubernetes Lõi: Workloads, Probes, Services, Ingress & Tài nguyên',
    en: 'Kubernetes Core — Workloads, Probes, Services, Ingress & Resources',
  },
  subtitle: {
    vi: 'Triển khai ứng dụng stateless an toàn với Deployment, tách biệt 3 loại probe, định tuyến Service/CoreDNS/Ingress và giới hạn CPU/RAM tránh OOM.',
    en: 'Deploy stateless workloads safely with Deployments, separate startup/readiness/liveness probes, wire Services/CoreDNS/Ingress, and bound CPU/memory to prevent OOM storms.',
  },
  shortLabel: {
    vi: 'Kubernetes Lõi',
    en: 'Kubernetes Core',
  },
  topicKey: 'Containers & K8s',
  lessonTopic: 'Kubernetes Core',
  focusPatterns: ['Declarative Reconciliation', 'Probe Separation', 'Service Discovery', 'Resource QoS'],
  prerequisites: [2, 5],
  mindmap: { cx: 220, y: 432 },
  resourceIds: [
    'do-k8s-docs',
    'do-k8s-debug',
    'do-k8s-probes',
    'do-kind-docs',
    'do-k8s-network-policies',
    'do-aws-eks',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: Thiếu resource limits gây OOMKill dây chuyền (Noisy Neighbor)',
      en: 'Postmortem: Missing Resource Limits Triggering Noisy-Neighbor OOM Cascade',
    },
    category: 'Postmortem',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Pod không đặt `requests`/`limits` rơi vào hạng QoS `BestEffort` và được kernel chấm `oom_score_adj=1000`, bị bắn đầu tiên khi node hết RAM.',
        en: 'Pods without `requests`/`limits` land in the `BestEffort` QoS class (`oom_score_adj=1000`) and are killed first during node memory pressure.',
      },
      {
        vi: 'Một worker báo cáo bị rò bộ nhớ đẩy node vào `MemoryPressure`, kéo theo `kubelet` evict cả các API pod thanh toán nằm chung node.',
        en: 'A single memory-leaking reporting worker pushed the node into `MemoryPressure`, causing `kubelet` to evict healthy checkout API pods sharing the host.',
      },
      {
        vi: 'Cảnh báo ở ngưỡng `restartCount > 0` tới quá muộn; cần đặt `LimitRange`/`ResourceQuota` mặc định ở namespace và cảnh báo `OOMKilled` (exit code 137).',
        en: 'Alerting only on `restartCount > 0` arrived too late; enforce namespace `LimitRange`/`ResourceQuota` defaults and alert on exit code 137 (`OOMKilled`).',
      },
      {
        vi: 'Khắc phục triệt để: đặt `memory requests == limits` (`Guaranteed`) cho API trọng yếu, tránh `cpu limits` quá chặt gây throttling p99.',
        en: 'Durable fix: set `memory requests == limits` (`Guaranteed`) for critical APIs, and avoid overly tight CPU limits that cause CFS throttling spikes on p99 latency.',
      },
    ],
    interviewPrompt: {
      vi: 'Khi một Pod bị `OOMKilled` (exit code 137) ngay sau khi deploy, làm sao bạn phân biệt lỗi do container vượt `memory limit` của chính nó hay do cả node hết RAM?',
      en: 'When a pod exits with code 137 (`OOMKilled`) shortly after deploy, how do you tell whether it hit its own cgroup memory limit or was evicted by node-level memory pressure?',
    },
    resourceIds: ['do-k8s-docs', 'do-k8s-debug', 'do-postmortems-gh'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 'do-k8s-core',
    mentalModel: {
      vi: 'Đừng nghĩ về Kubernetes như tập hợp các máy ảo chạy Docker thủ công. Hãy xem nó như một **hệ điều khiển vòng lặp kín (reconciliation loop)**: bạn ghi **trạng thái mong muốn** (desired state) vào etcd qua API server (Deployment, Service, Ingress, ConfigMap), còn các controller (`kube-controller-manager`, `kube-scheduler`, `kubelet`, `kube-proxy`) liên tục kéo **trạng thái thực tế** hội tụ về đúng bản khai báo đó.',
      en: 'Stop treating Kubernetes as a cluster of Docker hosts you SSH into. View it as a **closed-loop control plane**: you declare **desired state** in etcd through the API server (Deployment, Service, Ingress, ConfigMap), and controllers (`kube-controller-manager`, `kube-scheduler`, `kubelet`, `kube-proxy`) continuously drive **actual state** to match.',
    },
    analogy: {
      vi: 'Giống hệ thống điều hòa nhiệt độ: bạn không ra lệnh "bật máy nén 5 phút rồi tắt", bạn chỉ đặt `24°C` (`replicas: 3`). Nếu một phòng đột ngột nóng lên (một node chết), bộ điều khiển tự phát hiện sai lệch (`2/3`) và bật lại một Pod thay thế ở node khác.',
      en: 'Think of a thermostat: you never script "run compressor for 5 minutes." You set `24°C` (`replicas: 3`). Whenever one room warms up (a node dies), the controller notices drift (`2/3`) and schedules a replacement Pod onto another healthy node.',
    },
    diagramCaption: {
      vi: 'Luồng traffic từ Ingress (TLS termination) → Service (ClusterIP/Endpoints ổn định) → Deployment/ReplicaSet → các Pod mang startup/readiness/liveness probe cùng ConfigMap, Secret và resource QoS.',
      en: 'Traffic flows from Ingress (TLS termination) → Service (stable ClusterIP/Endpoints) → Deployment/ReplicaSet → Pods configured with startup/readiness/liveness probes, ConfigMaps, Secrets, and resource QoS.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Ứng dụng web/API cần cập nhật không gián đoạn và tự tạo lại khi node lỗi',
          en: 'Stateless web/API needing zero-downtime rollouts and self-healing',
        },
        pattern: 'Deployment + RollingUpdate',
        complexity: 'maxUnavailable: 0',
        why: {
          vi: 'Quản lý ReplicaSet theo phiên bản giúp rollout từng bước và `rollout undo` tức thì.',
          en: 'Manages versioned ReplicaSets for progressive replacement and instant `rollout undo`.',
        },
      },
      {
        signal: {
          vi: 'Container khởi động chậm hoặc phụ thuộc DB chập chờn tạm thời',
          en: 'Slow-booting container or transient downstream DB dependency',
        },
        pattern: 'Startup / Readiness / Liveness Split',
        complexity: '3 independent probes',
        why: {
          vi: 'Chỉ `readinessProbe` rút Pod khỏi Service khi DB lag; tránh `livenessProbe` tạo vòng lặp restart.',
          en: 'Only `readinessProbe` drains traffic during downstream blips, preventing liveness restart storms.',
        },
      },
      {
        signal: {
          vi: 'Pod thay IP liên tục nhưng service gọi nhau cần địa chỉ cố định',
          en: 'Ephemeral Pod IPs needing stable internal discovery and routing',
        },
        pattern: 'Service (ClusterIP) + CoreDNS',
        complexity: '<svc>.<ns>.svc.cluster.local',
        why: {
          vi: 'Tách tên DNS ổn định khỏi vòng đời IP động của Pod qua EndpointSlice.',
          en: 'Decouples a stable DNS/VIP identity from ephemeral Pod IPs via EndpointSlices.',
        },
      },
      {
        signal: {
          vi: 'Nhiều workload dùng chung node cần ngăn rò RAM gây sập hàng loạt',
          en: 'Multi-tenant nodes vulnerable to memory leaks and evictions',
        },
        pattern: 'Requests / Limits + QoS Class',
        complexity: 'Guaranteed / Burstable',
        why: {
          vi: 'Giúp scheduler xếp chỗ đúng dung lượng và bảo vệ API lõi khỏi OOM eviction.',
          en: 'Guides bin-packing in the scheduler and shields critical APIs from OOM eviction.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Manifest K8s Chuẩn Production (Deployment + Probes + Service)',
        en: 'Production-Ready Kubernetes Manifest (Deployment + Probes + Service)',
      },
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
  namespace: prod
  labels: { app: api-server }
spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels: { app: api-server }
  template:
    metadata:
      labels: { app: api-server }
    spec:
      terminationGracePeriodSeconds: 30
      securityContext:
        runAsNonRoot: true
        runAsUser: 65532
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: api
          image: ghcr.io/org/api@sha256:replace-with-digest
          ports: [{ containerPort: 8080, name: http }]
          envFrom:
            - configMapRef: { name: api-config }
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef: { name: api-secret, key: db-password }
          resources:
            requests: { cpu: 200m, memory: 256Mi }
            limits:   { memory: 256Mi }
          startupProbe:
            httpGet: { path: /healthz, port: http }
            failureThreshold: 30
            periodSeconds: 2
          readinessProbe:
            httpGet: { path: /readyz, port: http }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: http }
            periodSeconds: 10
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
---
apiVersion: v1
kind: Service
metadata:
  name: api-server
  namespace: prod
spec:
  type: ClusterIP
  selector: { app: api-server }
  ports: [{ name: http, port: 80, targetPort: http }]`,
    },
    dryRun: {
      input: 'Event: "Deploy api-server:v2 (DB pool misconfigured) onto 3 healthy v1 Pods with maxUnavailable: 0"',
      steps: [
        {
          vi: 'Deployment tạo ReplicaSet v2 mới và kéo lên 1 Pod surge (`maxSurge: 1`), giữ nguyên cả 3 Pod v1 phục vụ 100% traffic.',
          en: 'The Deployment creates a new v2 ReplicaSet and spawns 1 surge Pod (`maxSurge: 1`) while all 3 v1 Pods continue serving 100% of traffic.',
        },
        {
          vi: '`startupProbe` pass sau khi tiến trình nạp xong, nhưng `readinessProbe` (`/readyz`) trả 503 vì sai mật khẩu DB.',
          en: '`startupProbe` succeeds once the process boots, but `readinessProbe` (`/readyz`) returns 503 because DB credentials fail.',
        },
        {
          vi: 'Vì Pod v2 chưa `Ready`, Service `api-server` không thêm IP của nó vào EndpointSlice; không một request người dùng nào gặp lỗi.',
          en: 'Because the v2 Pod never turns `Ready`, the Service never adds its IP to EndpointSlices — zero user requests see errors.',
        },
        {
          vi: 'Sau `progressDeadlineSeconds`, rollout tạm dừng (`ProgressDeadlineExceeded`). On-call chạy `kubectl describe pod`, sửa Secret, hoặc `kubectl rollout undo deploy/api-server`.',
          en: 'After `progressDeadlineSeconds`, rollout halts (`ProgressDeadlineExceeded`). On-call inspects events, fixes the Secret, or runs `kubectl rollout undo deploy/api-server`.',
        },
      ],
      output: 'Zero customer-facing 5xx · 3/3 v1 Pods remained Ready throughout bad rollout',
    },
    pitfalls: [
      {
        vi: 'Kiểm tra kết nối database/Redis trong `livenessProbe`: chỉ cần DB chập chờn 10 giây là Kubernetes restart toàn bộ Pod cùng lúc (thundering herd).',
        en: 'Checking database or Redis health inside `livenessProbe`: a 10-second DB blip triggers simultaneous Pod restarts across the entire fleet.',
      },
      {
        vi: 'Đặt `selector` giữa Service và Deployment lệch một ký tự label → Service có `Endpoints: <none>` và mọi request trả về `503` hoặc timeout.',
        en: 'A single-character typo between Service `selector` and Pod labels leaves `Endpoints: <none>`, causing silent 503s or timeouts.',
      },
      {
        vi: 'Nhầm lẫn `Secret` mặc định của Kubernetes là "đã mã hóa an toàn" — thực chất chỉ là base64, ai có quyền `get secrets` hoặc đọc etcd thô đều thấy plaintext.',
        en: 'Treating Kubernetes `Secret` objects as encrypted at rest by default — they are only base64-encoded unless etcd encryption and strict RBAC are enabled.',
      },
      {
        vi: 'Bỏ quên `resources.requests` khiến scheduler nhồi quá tải 1 node, hoặc đặt `cpu.limits` quá thấp (vd `100m`) gây CFS throttling làm p99 nhảy vọt.',
        en: 'Omitting `requests` causes skewed node bin-packing, while overly tight `cpu.limits` (e.g. `100m`) induce CFS throttling spikes on p99 latency.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w6-control-plane',
        title: {
          vi: 'Giải phẫu Control Plane & Vòng đời Một Pod',
          en: 'Control Plane Anatomy & the Lifecycle of a Pod',
        },
        explanation: {
          vi: 'Mọi lệnh `kubectl apply` chỉ là ghi JSON/YAML vào `kube-apiserver` sau khi vượt qua AuthN, AuthZ và Admission Controllers. Scheduler không tự chạy container; nó chỉ gán trường `spec.nodeName`, còn `kubelet` trên node đó mới thực sự gọi container runtime (`containerd`) qua CRI để kéo image và tạo Pod sandbox.',
          en: 'Every `kubectl apply` writes validated state to `kube-apiserver` through authentication, authorization, and admission controllers. The scheduler never starts containers; it only patches `spec.nodeName`, and that node’s `kubelet` calls `containerd` over CRI to pull images and create the sandbox.',
        },
        bullets: [
          {
            vi: 'Tất cả container trong cùng 1 Pod chia sẻ chung **network namespace** (`localhost`) và **IPC**, nhưng tách riêng filesystem (trừ volume mount chung).',
            en: 'Containers within one Pod share a **network namespace** (`localhost`) and IPC while keeping separate root filesystems unless volumes are shared.',
          },
          {
            vi: 'Deployment tạo **ReplicaSet**, ReplicaSet tạo **Pod** — không bao giờ tạo Pod trần (naked Pod) cho workload production vì nó sẽ biến mất vĩnh viễn khi node chết.',
            en: 'Deployments own **ReplicaSets**, which own **Pods** — never deploy naked Pods in production because evicted ones are never recreated.',
          },
          {
            vi: 'Khi xóa Pod, hai việc xảy ra song song: gỡ IP khỏi EndpointSlice và gửi `SIGTERM`; nếu thiếu `preStop` sleep ngắn, request đang bay vẫn có thể đập vào socket vừa đóng.',
            en: 'During termination, EndpointSlice removal and `SIGTERM` fire concurrently; without a brief `preStop` hook, in-flight requests can hit a closing socket.',
          },
        ],
        keyInsight: {
          vi: 'Mỗi lỗi Pod thường ứng với đúng một giai đoạn: `Pending` = Scheduler, `ImagePullBackOff` = Container runtime/Registry, `CrashLoopBackOff` = Tiến trình app/Config.',
          en: 'Map every Pod symptom to one phase: `Pending` = Scheduler, `ImagePullBackOff` = Registry/runtime, `CrashLoopBackOff` = Process/config.',
        },
      },
      {
        id: 'do-w6-probes',
        title: {
          vi: 'Phân tách Chuẩn Startup, Readiness & Liveness Probe',
          en: 'Separating Startup, Readiness, and Liveness Probes',
        },
        explanation: {
          vi: 'Ba loại probe phục vụ ba mục đích khác nhau và không nên dùng chung một endpoint kiểm tra sâu. `startupProbe` khóa hai probe kia cho đến khi app khởi động xong, `readinessProbe` quyết định Pod có nhận traffic từ Service hay không, còn `livenessProbe` chỉ restart khi chính tiến trình bị deadlock.',
          en: 'Each probe answers a distinct operational question. `startupProbe` gates the others during slow boots, `readinessProbe` controls Service EndpointSlice membership, and `livenessProbe` restarts only genuinely wedged processes.',
        },
        bullets: [
          {
            vi: '`/healthz` (liveness): kiểm tra cực nhẹ (event loop/goroutine sống), **không** ping DB/Kafka/API bên ngoài.',
            en: '`/healthz` (liveness): trivial in-process check confirming responsiveness — **never** probe external DBs or downstream APIs.',
          },
          {
            vi: '`/readyz` (readiness): kiểm tra đã nạp config/cache và kết nối DB tối thiểu để không nhận traffic khi chưa sẵn sàng.',
            en: '`/readyz` (readiness): verifies critical local wiring (config, pool warm-up) so traffic drains cleanly when a Pod cannot serve.',
          },
          {
            vi: '`startupProbe` có `failureThreshold * periodSeconds` đủ dài (vd 60s) để app JVM/Python nặng không bị `livenessProbe` giết giữa lúc warm-up.',
            en: '`startupProbe` grants generous boot time (`failureThreshold * periodSeconds`, e.g. 60s) so JVM/Python apps finish warming up safely.',
          },
        ],
        keyInsight: {
          vi: 'Readiness sai gây gián đoạn tạm thời ở một Pod; Liveness sai có thể biến sự cố nhỏ thành sập toàn cụm.',
          en: 'A noisy readiness check removes one Pod briefly; an overeager liveness check turns a blip into a cluster-wide restart storm.',
        },
      },
      {
        id: 'do-w6-networking',
        title: {
          vi: 'Service, EndpointSlice, CoreDNS & Ingress Controller',
          en: 'Services, EndpointSlices, CoreDNS, and Ingress Routing',
        },
        explanation: {
          vi: 'Service cung cấp một IP ảo (ClusterIP) và tên DNS nội bộ cố định. Đằng sau, `kube-proxy` (iptables/IPVS) hoặc eBPF (Cilium) viết luật định tuyến gói tin tới danh sách Pod `Ready` trong `EndpointSlice`. Để lộ HTTP/HTTPS ra ngoài Internet, Ingress mô tả quy tắc host/path còn Ingress Controller (Nginx/ALB) mới là reverse proxy thật sự.',
          en: 'A Service assigns a stable virtual ClusterIP and DNS record. Beneath it, `kube-proxy` (iptables/IPVS) or eBPF (Cilium) forwards packets to `Ready` Pod IPs tracked in `EndpointSlice`. For external HTTP/HTTPS, Ingress declares host/path rules realized by an Ingress Controller (Nginx/ALB).',
        },
        bullets: [
          {
            vi: 'Cùng namespace gọi ngắn `http://orders`, khác namespace gọi FQDN `http://orders.billing.svc.cluster.local`.',
            en: 'Same-namespace callers use `http://orders`; cross-namespace traffic uses `http://orders.billing.svc.cluster.local`.',
          },
          {
            vi: '`ClusterIP` chỉ nội bộ; `NodePort` mở port 30000–32767 trên mọi node; `LoadBalancer` cấp LB cloud; `Ingress` ghép nhiều dịch vụ chung 1 IP L7.',
            en: '`ClusterIP` is internal-only; `NodePort` opens 30000–32767 on nodes; `LoadBalancer` provisions a cloud LB; `Ingress` multiplexes L7 hosts on one IP.',
          },
          {
            vi: 'Một `Ingress` resource vô tác dụng nếu cluster chưa cài Ingress Controller (vd ingress-nginx) và `ingressClassName` không khớp.',
            en: 'An `Ingress` manifest does nothing until an Ingress Controller is installed and `spec.ingressClassName` matches it.',
          },
        ],
        keyInsight: {
          vi: 'Debug mạng K8s luôn đi ngược từ ngoài vào trong: DNS → Ingress rules/controller logs → Service selector & EndpointSlice → Pod port & container bind `0.0.0.0`.',
          en: 'Debug Kubernetes networking outside-in: DNS → Ingress controller logs → Service selector & EndpointSlice → container listening on `0.0.0.0`.',
        },
      },
      {
        id: 'do-w6-resources',
        title: {
          vi: 'QoS Classes, Exit Codes & Quản trị ConfigMap/Secret',
          en: 'QoS Classes, Exit Codes, and ConfigMap/Secret Hygiene',
        },
        explanation: {
          vi: 'Kubernetes xếp hạng Pod thành 3 lớp QoS dựa vào tỷ lệ `requests`/`limits`: `Guaranteed` (mọi container có `requests == limits`), `Burstable` (có đặt nhưng không bằng nhau), và `BestEffort` (không đặt gì). Khi đọc lỗi crash, mã thoát Linux quyết định hướng điều tra ngay lập tức.',
          en: 'Kubernetes classifies every Pod into `Guaranteed` (`requests == limits` on all containers), `Burstable` (partial/unequal specs), or `BestEffort` (unset). Container exit codes pinpoint the exact failure class immediately.',
        },
        bullets: [
          {
            vi: 'Exit code `137` (`128 + 9` SIGKILL) thường là `OOMKilled`; `143` (`128 + 15` SIGTERM) là dừng chủ động; `126/127` là sai quyền hoặc đường dẫn entrypoint.',
            en: 'Exit `137` (`128 + 9` SIGKILL) usually signals `OOMKilled`; `143` (`128 + 15`) is graceful `SIGTERM`; `126/127` points to permissions or missing binary.',
          },
          {
            vi: 'Cập nhật `ConfigMap`/`Secret` mount dạng **volume** tự đồng bộ sau ~1 phút, nhưng **env var** (`envFrom`) chỉ đọc lúc tạo Pod → cần rolling restart.',
            en: 'Volume-mounted ConfigMaps/Secrets sync automatically (~1 min), whereas `envFrom` variables freeze at Pod start and require a rollout restart.',
          },
          {
            vi: 'Chèn hash nội dung ConfigMap vào annotation `template.metadata.annotations` (hoặc dùng Reloader/Helm `sha256sum`) để tự trigger rollout khi cấu hình đổi.',
            en: 'Hash ConfigMap contents into Pod template annotations (e.g. Helm `sha256sum`) so config changes trigger safe rolling updates.',
          },
        ],
        complexityTable: [
          { operation: 'Guaranteed QoS', average: 'req == lim (CPU+Mem)', worst: 'Last evicted', note: { vi: 'Dùng cho API lõi, DB, Ingress controller', en: 'Use for core APIs, databases, and ingress controllers' } },
          { operation: 'Burstable QoS', average: 'req < lim', worst: 'Evicted after BestEffort', note: { vi: 'Phù hợp app có đỉnh tải ngắn hạn', en: 'Good fit for spiky general workloads' } },
          { operation: 'BestEffort QoS', average: 'No req/lim', worst: 'First evicted (OOM)', note: { vi: 'Tránh trên production bằng LimitRange', en: 'Block on prod via namespace LimitRange' } },
        ],
        keyInsight: {
          vi: 'Đặt `memory.requests == memory.limits` cho sự dự đoán chắc chắn, và theo dõi `container_cpu_cfs_throttled_periods_total` trước khi siết `cpu.limits`.',
          en: 'Pin `memory.requests == memory.limits` for predictable OOM boundaries, and check CFS throttling metrics before tightening `cpu.limits`.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w6-q1',
        quote: {
          vi: 'Nếu liveness probe kiểm tra dependency ngoài, một sự cố ngắn của database có thể kích hoạt Kubernetes khởi động lại toàn bộ frontend cùng lúc.',
          en: 'If a liveness probe depends on an external service, a brief database hiccup can make Kubernetes restart every healthy frontend Pod simultaneously.',
        },
        takeaway: {
          vi: 'Tài liệu Kubernetes khuyên giữ liveness probe tối giản nội bộ và để readiness probe phản ánh khả năng nhận tải.',
          en: 'Per the official Kubernetes probes guide: keep liveness probes strictly local and let readiness handle dependency degradation.',
        },
        sourceName: 'Kubernetes Docs',
        articleTitle: 'Configure Liveness, Readiness and Startup Probes',
        url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
        resourceId: 'do-k8s-probes',
      },
      {
        id: 'do-w6-q2',
        quote: {
          vi: 'Khi container crash lặp lại, hãy luôn kiểm tra trạng thái lần kết thúc trước đó và log `--previous` trước khi thay đổi cấu hình.',
          en: 'When a container repeatedly crashes, inspect its previous termination state and `--previous` logs before guessing at manifest fixes.',
        },
        takeaway: {
          vi: 'Quy trình debug Pod chuẩn luôn bắt đầu bằng bằng chứng từ events và container cũ thay vì xóa Pod tạo lại mò mẫm.',
          en: 'Follow the Kubernetes debugging playbook: gather `describe` events and `--previous` output before mutating anything.',
        },
        sourceName: 'Kubernetes Docs',
        articleTitle: 'Debug Running Pods',
        url: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
        resourceId: 'do-k8s-debug',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w6-mq1',
        question: {
          vi: 'Một Service trả `Connection refused` dù Pod vẫn ở trạng thái `Running 1/1`. Bạn kiểm tra 2 thứ nào đầu tiên?',
          en: 'A Service returns `Connection refused` even though Pods show `Running 1/1`. What are the first two things you check?',
        },
        answer: {
          vi: '(1) `kubectl get endpointslice -l kubernetes.io/service-name=<svc>` xem selector có khớp label Pod không; (2) `targetPort` có trùng đúng port và địa chỉ bind (`0.0.0.0`, không phải `127.0.0.1`) trong container không.',
          en: '(1) `kubectl get endpointslice -l kubernetes.io/service-name=<svc>` to confirm selector labels match Pods; (2) verify `targetPort` matches the port and `0.0.0.0` bind address inside the container.',
        },
      },
      {
        id: 'do-w6-mq2',
        question: {
          vi: 'Tại sao cập nhật biến môi trường qua `ConfigMap` không tự động có hiệu lực bên trong container đang chạy?',
          en: 'Why do updated `ConfigMap` keys injected as environment variables never refresh inside running containers?',
        },
        answer: {
          vi: 'POSIX environment của tiến trình được nạp đúng một lần lúc fork/exec container. Cần `kubectl rollout restart` hoặc mount ConfigMap dạng volume (tự đồng bộ định kỳ, nhưng app vẫn phải watch/reload file).',
          en: 'A process inherits POSIX env vars once at container start. Run `kubectl rollout restart` (or hash the config into Pod annotations) or mount it as a volume and reload in-app.',
        },
      },
      {
        id: 'do-w6-mq3',
        question: {
          vi: 'Khi nào `kind` trên laptop khác biệt quan trọng so với cụm Kubernetes production như AWS EKS?',
          en: 'Where does a local `kind` cluster differ meaningfully from a managed cloud cluster like AWS EKS?',
        },
        answer: {
          vi: '`kind` chạy node bằng container Docker trên cùng 1 kernel host, không có cloud LoadBalancer/EBS CSI/IAM Pod Identity thật và không phản ánh độ trễ mạng multi-AZ hay failure domain vật lý.',
          en: '`kind` runs nodes as Docker containers sharing one host kernel — it lacks real cloud LoadBalancers, EBS CSI, IAM Pod Identity, and multi-AZ latency/failure domains.',
        },
      },
    ],
    resourceIds: ['do-k8s-docs', 'do-k8s-debug', 'do-k8s-probes', 'do-kind-docs'],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w6-deployments-replicasets',
      day: 0,
      title: 'Drill: Deployments, ReplicaSets & Safe Rolling Updates',
      difficulty: 'Easy',
      pattern: 'Declarative Reconciliation',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Tạo một Deployment 3 replica với chiến lược RollingUpdate không gián đoạn, thử nghiệm self-healing khi xóa Pod và thực hiện `rollout undo` khi cập nhật image lỗi.',
        en: 'Create a 3-replica Deployment with zero-downtime RollingUpdate settings, observe ReplicaSet self-healing on Pod deletion, and execute `rollout undo` after a broken image update.',
      },
      environment: 'kind v0.24 · Kubernetes v1.31 · kubectl',
      prerequisites: [
        { vi: 'Đã cài `docker`, `kind` và `kubectl` chạy được trên máy cá nhân.', en: '`docker`, `kind`, and `kubectl` installed and responding locally.' },
        { vi: 'Hiểu khái niệm container image tag bất biến và port mapping từ Tuần 5.', en: 'Familiarity with immutable image tags and container ports from Week 5.' },
      ],
      steps: [
        { vi: 'Tạo namespace `w6-demo` và apply Deployment `web-api` với 3 replica (`maxSurge: 1`, `maxUnavailable: 0`).', en: 'Create namespace `w6-demo` and apply the `web-api` Deployment with 3 replicas (`maxSurge: 1`, `maxUnavailable: 0`).' },
        { vi: 'Xóa thủ công 1 Pod đang chạy (`kubectl delete pod ...`) và quan sát ReplicaSet lập tức tạo Pod thay thế.', en: 'Delete one running Pod manually and watch the ReplicaSet immediately reconcile a replacement.' },
        { vi: 'Cố ý đổi sang image tag sai (`nginx:does-not-exist`), chờ rollout đứng im nhưng 3 Pod cũ vẫn phục vụ bình thường.', en: 'Update to an invalid image tag (`nginx:does-not-exist`) and confirm old Pods remain healthy while rollout stalls.' },
        { vi: 'Xem `rollout history` rồi chạy `kubectl rollout undo` để đưa Deployment về revision sạch ban đầu.', en: 'Inspect `rollout history` and run `kubectl rollout undo` to return to the clean revision.' },
      ],
      configSkeleton: {
        filename: 'k8s/web-api-deployment.yaml',
        language: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-api
  namespace: w6-demo
  annotations:
    kubernetes.io/change-cause: "initial nginx 1.27-alpine rollout"
spec:
  replicas: 3
  revisionHistoryLimit: 5
  progressDeadlineSeconds: 60
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: web-api
  template:
    metadata:
      labels:
        app: web-api
    spec:
      containers:
        - name: nginx
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 64Mi }`,
      },
      verificationChecks: [
        {
          command: 'kubectl rollout status deploy/web-api -n w6-demo --timeout=60s',
          expected: { vi: 'Trả về `deployment "web-api" successfully rolled out` với exit code 0.', en: 'Outputs `deployment "web-api" successfully rolled out` with exit code 0.' },
        },
        {
          command: 'kubectl get rs -n w6-demo -l app=web-api -o wide',
          expected: { vi: 'Hiển thị ReplicaSet active có `DESIRED=3 READY=3` và ReplicaSet cũ đã scale về `0` sau undo.', en: 'Shows active ReplicaSet at `DESIRED=3 READY=3` and the broken ReplicaSet scaled down to `0` after undo.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao sau khi `set image` sang tag lỗi, website vẫn sống dù `rollout status` báo timeout?', en: 'Why does the service remain available even when `rollout status` fails on a bad image tag?' },
          answer: { vi: 'Cấu hình `maxUnavailable: 0` buộc Kubernetes giữ nguyên 3 Pod cũ cho tới khi Pod mới chuyển sang `Ready`. Pod lỗi kẹt ở `ImagePullBackOff` nên không chiếm chỗ Pod lành.', en: '`maxUnavailable: 0` forbids terminating old Pods until replacements report `Ready`. The broken Pod stays stuck in `ImagePullBackOff`, shielding live traffic.' },
        },
        {
          question: { vi: 'Vì sao không nên dùng `replicas: 1` với `Recreate` cho API stateless?', en: 'Why should stateless APIs avoid `strategy.type: Recreate`?' },
          answer: { vi: '`Recreate` tắt sạch Pod cũ trước khi tạo Pod mới, chắc chắn gây downtime trong suốt thời gian kéo image và khởi động app.', en: '`Recreate` terminates all old Pods before starting new ones, guaranteeing downtime for the entire image-pull and boot duration.' },
        },
      ],
      tools: ['do-tool-k8s-core'],
      hint: {
        vi: 'Gắn thêm flag `--record=false` kèm annotation `kubernetes.io/change-cause` để `rollout history` dễ đọc khi có sự cố.',
        en: 'Use `kubernetes.io/change-cause` annotations so `kubectl rollout history` documents every revision cleanly during incidents.',
      },
      edgeCases: [
        { vi: 'Scale Deployment về `0` rồi `3` vẫn giữ nguyên ReplicaSet nhưng làm gián đoạn hoàn toàn nếu chạy nhầm namespace.', en: 'Scaling to `0` keeps the ReplicaSet intact yet causes total outage if aimed at the wrong namespace.' },
        { vi: 'Sửa trực tiếp `spec.selector.matchLabels` trên Deployment đã tồn tại bị API server từ chối (immutable field).', en: 'Editing `spec.selector.matchLabels` on an existing Deployment is rejected because it is immutable.' },
        { vi: 'Dùng tag `:latest` không kèm `imagePullPolicy: Always` có thể chạy khác version giữa các node có cache khác nhau.', en: 'Mutable `:latest` tags cause version skew across nodes with differently cached image layers.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w6-probes-lifecycle',
      day: 1,
      title: 'Drill: Startup, Readiness & Liveness Probes in Practice',
      difficulty: 'Medium',
      pattern: 'Probe Separation',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Cấu hình đủ 3 loại probe cho một service khởi động chậm và chứng minh sự khác biệt giữa fail `readinessProbe` (gỡ khỏi Service) với fail `livenessProbe` (restart container).',
        en: 'Configure all three probes on a slow-booting container and verify how a failing `readinessProbe` removes traffic while a failing `livenessProbe` restarts the container.',
      },
      environment: 'kind v0.24 · Kubernetes v1.31 · kubectl',
      prerequisites: [
        { vi: 'Hoàn thành bài Deployment `w6-demo` ở Ngày 0.', en: 'Completed the Day 0 Deployment drill in `w6-demo`.' },
        { vi: 'Hiểu HTTP status code `200` vs `503` và vòng đời POSIX `SIGTERM`.', en: 'Basic understanding of HTTP `200` vs `503` and POSIX `SIGTERM`.' },
      ],
      steps: [
        { vi: 'Tạo Pod hoặc Deployment dùng `busybox` mô phỏng khởi động mất 12s trước khi tạo file `/tmp/started` và `/tmp/ready`.', en: 'Deploy a `busybox` simulation that sleeps 12s before creating `/tmp/started` and `/tmp/ready`.' },
        { vi: 'Gắn `startupProbe` (tối đa 30s), `readinessProbe` kiểm tra `/tmp/ready`, và `livenessProbe` kiểm tra `/tmp/live`.', en: 'Attach `startupProbe` (30s budget), `readinessProbe` checking `/tmp/ready`, and `livenessProbe` checking `/tmp/live`.' },
        { vi: 'Xóa `/tmp/ready` bên trong Pod bằng `kubectl exec` và kiểm tra EndpointSlice rút IP ra nhưng `RESTARTS` giữ nguyên `0`.', en: 'Delete `/tmp/ready` via `kubectl exec` and confirm the EndpointSlice drops the Pod IP while `RESTARTS` stays `0`.' },
        { vi: 'Xóa `/tmp/live` và quan sát `kubelet` kích hoạt restart container sau `failureThreshold: 3`.', en: 'Delete `/tmp/live` and observe `kubelet` restart the container after `failureThreshold: 3`.' },
      ],
      configSkeleton: {
        filename: 'k8s/probes-lab.yaml',
        language: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: probe-demo
  namespace: w6-demo
spec:
  replicas: 1
  selector:
    matchLabels: { app: probe-demo }
  template:
    metadata:
      labels: { app: probe-demo }
    spec:
      containers:
        - name: app
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              touch /tmp/live
              sleep 12
              touch /tmp/started /tmp/ready
              sleep 3600
          startupProbe:
            exec: { command: ["test", "-f", "/tmp/started"] }
            periodSeconds: 2
            failureThreshold: 15
          readinessProbe:
            exec: { command: ["test", "-f", "/tmp/ready"] }
            periodSeconds: 3
            failureThreshold: 2
          livenessProbe:
            exec: { command: ["test", "-f", "/tmp/live"] }
            periodSeconds: 3
            failureThreshold: 3`,
      },
      verificationChecks: [
        {
          command: 'kubectl get pods -n w6-demo -l app=probe-demo -w',
          expected: { vi: 'Ban đầu `READY 0/1`, sau ~12s chuyển `1/1` với `RESTARTS 0` dù liveness chưa pass ở giây 3.', en: 'Starts `READY 0/1`, flips to `1/1` after ~12s with `RESTARTS 0` despite slow startup.' },
        },
        {
          command: 'kubectl describe pod -n w6-demo -l app=probe-demo | grep -E "Unhealthy|Killing|Started"',
          expected: { vi: 'Sau khi xóa `/tmp/live`, events ghi rõ `Liveness probe failed` rồi `Killing` container.', en: 'After removing `/tmp/live`, events show `Liveness probe failed` followed by `Killing`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Nếu bỏ `startupProbe` và chỉ giữ `livenessProbe` (`period: 3, threshold: 3`), chuyện gì xảy ra với app khởi động mất 12s?', en: 'What happens if you drop `startupProbe` and keep `livenessProbe` (`period: 3, threshold: 3`) on a 12s boot?' },
          answer: { vi: 'Container bị giết ở giây thứ 9 trước khi kịp tạo file, rơi vào `CrashLoopBackOff` vô hạn dù code không hề lỗi.', en: '`kubelet` kills the container at 9s before initialization finishes, trapping a healthy app in endless `CrashLoopBackOff`.' },
        },
        {
          question: { vi: 'Tại sao HTTP probe (`/readyz`) thường ưu tiên hơn `exec` probe ở quy mô lớn?', en: 'Why are HTTP probes generally preferred over `exec` probes at scale?' },
          answer: { vi: '`exec` fork tiến trình con trong container mỗi chu kỳ, tốn CPU đáng kể khi node có hàng chục Pod; HTTP probe nhẹ và trả status code rõ ràng.', en: '`exec` forks a new subprocess inside the container every interval, adding CPU churn on dense nodes; HTTP probes are lighter and richer.' },
        },
      ],
      tools: ['do-tool-k8s-core'],
      hint: {
        vi: 'Ghi nhớ quy tắc: `startup` bảo vệ lúc boot, `readiness` điều khiển traffic, `liveness` chỉ cứu deadlock nội bộ.',
        en: 'Keep the triad crisp: `startup` protects boot, `readiness` gates traffic, `liveness` rescues internal deadlocks.',
      },
      edgeCases: [
        { vi: '`timeoutSeconds` mặc định chỉ `1s` — nếu app GC pause 1.2s, probe dễ báo false failure liên tiếp.', en: 'Default `timeoutSeconds` is `1s` — brief GC pauses can cause false probe failures under load.' },
        { vi: 'Bật `exec` probe nhưng container dùng distroless image không có `/bin/sh` sẽ fail 100% ngay lập tức.', en: 'Using `exec` shell probes against distroless images without `/bin/sh` fails immediately.' },
        { vi: 'Thiếu `preStop: sleep 5` khiến Pod bị SIGTERM trước khi load balancer bên ngoài kịp gỡ IP khỏi pool.', en: 'Missing a brief `preStop` sleep allows SIGTERM to arrive before upstream LBs drop the Pod IP.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w6-services-coredns',
      day: 2,
      title: 'Drill: ClusterIP, NodePort & CoreDNS Service Discovery',
      difficulty: 'Easy',
      pattern: 'Service Discovery',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://kubernetes.io/docs/concepts/services-networking/service/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Kết nối 2 namespace thông qua Service `ClusterIP` và FQDN CoreDNS, kiểm tra `EndpointSlice` và chẩn đoán tình huống lệch label selector.',
        en: 'Connect workloads across two namespaces using `ClusterIP` Services and CoreDNS FQDNs, inspect `EndpointSlice` records, and diagnose a mismatched label selector.',
      },
      environment: 'kind v0.24 · Kubernetes v1.31 · curl pod',
      prerequisites: [
        { vi: 'Hiểu DNS record/TTL và `dig` từ Tuần 2.', en: 'Understanding of DNS resolution and `dig` from Week 2.' },
        { vi: 'Đã chạy thành công Deployment `web-api` trong namespace `w6-demo`.', en: 'Working `web-api` Deployment in namespace `w6-demo`.' },
      ],
      steps: [
        { vi: 'Tạo Service `ClusterIP` tên `web-svc` trỏ tới `app: web-api` trên port `80` và kiểm tra `EndpointSlice`.', en: 'Expose `web-api` via `ClusterIP` Service `web-svc` on port `80` and verify its `EndpointSlice` lists 3 Pod IPs.' },
        { vi: 'Chạy Pod tạm `dns-test` ở namespace khác (`w6-client`) và gọi thử tên ngắn vs FQDN đầy đủ.', en: 'Launch a temporary client Pod in `w6-client` and test short hostname vs full CoreDNS FQDN.' },
        { vi: 'Cố ý đổi selector Service thành `app: web-typo`, xác nhận `EndpointSlice` rỗng và client gặp lỗi kết nối.', en: 'Intentionally break the selector to `app: web-typo`, confirming empty endpoints and failed client calls.' },
        { vi: 'Khôi phục selector chuẩn và kiểm tra round-robin bằng cách xem `access.log` hoặc IP trả về.', en: 'Restore the selector and verify load distribution across all 3 backend Pods.' },
      ],
      configSkeleton: {
        filename: 'k8s/web-service.yaml',
        language: 'yaml',
        code: `apiVersion: v1
kind: Service
metadata:
  name: web-svc
  namespace: w6-demo
spec:
  type: ClusterIP
  selector:
    app: web-api
  ports:
    - name: http
      port: 80
      targetPort: 80
      protocol: TCP`,
      },
      verificationChecks: [
        {
          command: 'kubectl get endpointslices -n w6-demo -l kubernetes.io/service-name=web-svc',
          expected: { vi: 'Hiển thị đủ 3 địa chỉ IP của các Pod `Ready` ở cột `ENDPOINTS`.', en: 'Lists all 3 `Ready` Pod IP addresses under `ENDPOINTS`.' },
        },
        {
          command: 'kubectl run dns-test -n w6-client --rm -it --restart=Never --image=curlimages/curl:8.10.1 -- curl -sSI http://web-svc.w6-demo.svc.cluster.local',
          expected: { vi: 'Trả về `HTTP/1.1 200 OK` (gọi tên ngắn `http://web-svc` từ `w6-client` sẽ fail NXDOMAIN).', en: 'Returns `HTTP/1.1 200 OK`, whereas bare `http://web-svc` fails with NXDOMAIN across namespaces.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao gọi `http://web-svc` bên trong cùng namespace được nhưng khác namespace lại lỗi?', en: 'Why does `http://web-svc` resolve inside the same namespace yet fail from another namespace?' },
          answer: { vi: 'File `/etc/resolv.conf` của Pod có search domain mặc định bắt đầu bằng `<pod-namespace>.svc.cluster.local`, nên tên ngắn chỉ tìm trong namespace hiện tại.', en: 'Pod `/etc/resolv.conf` search paths start with the Pod’s own namespace, so cross-namespace calls need `<svc>.<ns>.svc.cluster.local`.' },
        },
        {
          question: { vi: 'Sự cố `ndots:5` trong CoreDNS gây ảnh hưởng hiệu năng gì cho gọi API bên ngoài cluster?', en: 'How does Kubernetes default `ndots:5` impact latency for external domain lookups?' },
          answer: { vi: 'Tên có ít hơn 5 dấu chấm (vd `api.stripe.com`) sẽ bị thử nối thêm 4 search domain nội bộ trước khi hỏi DNS ngoài, nhân 5× số query UDP.', en: 'Domains with fewer than 5 dots get appended with cluster search suffixes first, multiplying DNS lookups before querying upstream.' },
        },
      ],
      tools: ['do-tool-k8s-core', 'do-tool-networking'],
      hint: {
        vi: 'Luôn kiểm tra `endpointslices` trước khi nghi ngờ firewall hoặc `kube-proxy` — 80% lỗi Service là do lệch label hoặc Pod chưa `Ready`.',
        en: 'Always inspect `endpointslices` before blaming firewalls or `kube-proxy` — most Service outages stem from mismatched labels or unready Pods.',
      },
      edgeCases: [
        { vi: 'Container listen trên `127.0.0.1:8080` khiến Service forwarding từ node khác bị `Connection refused`.', en: 'Binding only to `127.0.0.1` rejects Service traffic arriving via the Pod’s eth0 interface.' },
        { vi: 'Service kiểu `NodePort` mở cổng trên mọi node worker; đừng để Security Group phơi dải 30000–32767 ra Internet.', en: 'Exposing `NodePort` ranges publicly via Security Groups widens the attack surface across every node.' },
        { vi: 'Đổi tên cổng `targetPort: http` nhưng quên khai báo `name: http` trong Pod spec khiến traffic không tới.', en: 'Referencing a named `targetPort` missing from the container spec silently breaks routing.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w6-ingress-tls',
      day: 3,
      title: 'Lab: Ingress Routing & TLS Termination on kind',
      difficulty: 'Medium',
      pattern: 'Service Discovery',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://kubernetes.io/docs/concepts/services-networking/ingress/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Định tuyến hai backend Service qua một Ingress duy nhất theo path/host trên `kind` kèm chứng chỉ TLS tự ký và kiểm chứng header chuyển tiếp HTTPS.',
        en: 'Route two backend Services behind one Nginx Ingress resource on `kind` with a self-signed TLS Secret and verify host/path routing plus TLS termination.',
      },
      environment: 'kind v0.24 (extraPortMappings 80/443) · ingress-nginx · openssl',
      prerequisites: [
        { vi: 'Cụm `kind` được tạo với port mapping `80` và `443` trên `127.0.0.1`.', en: '`kind` cluster configured with host port mappings `80` and `443`.' },
        { vi: 'Hiểu SNI và chứng chỉ X.509 từ Tuần 2.', en: 'Understanding of SNI and X.509 certificates from Week 2.' },
      ],
      steps: [
        { vi: 'Cài `ingress-nginx` controller dành cho `kind` và chờ Deployment controller ở trạng thái `Available`.', en: 'Install the `ingress-nginx` controller for `kind` and wait for it to become `Available`.' },
        { vi: 'Tạo chứng chỉ tự ký bằng `openssl req` cho `app.local.test` và lưu thành Kubernetes `tls` Secret `app-tls`.', en: 'Generate a self-signed X.509 cert for `app.local.test` and store it in a `kubernetes.io/tls` Secret named `app-tls`.' },
        { vi: 'Apply Ingress resource có `ingressClassName: nginx`, rule `/api` → `api-svc` và `/` → `web-svc`, bật redirect SSL.', en: 'Apply the Ingress with `ingressClassName: nginx`, mapping `/api` → `api-svc` and `/` → `web-svc` with HTTPS redirect.' },
        { vi: 'Test bằng `curl --resolve app.local.test:443:127.0.0.1 -k https://app.local.test/api` và kiểm tra cert trả về.', en: 'Verify routing via `curl --resolve app.local.test:443:127.0.0.1 -k` and inspect the served certificate CN/SAN.' },
      ],
      configSkeleton: {
        filename: 'k8s/app-ingress.yaml',
        language: 'yaml',
        code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
  namespace: w6-demo
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/proxy-body-size: "10m"
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - app.local.test
      secretName: app-tls
  rules:
    - host: app.local.test
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-svc
                port: { number: 80 }
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-svc
                port: { number: 80 }`,
      },
      verificationChecks: [
        {
          command: 'kubectl get ingress app-ingress -n w6-demo',
          expected: { vi: 'Hiển thị `CLASS=nginx`, `HOSTS=app.local.test`, `PORTS=80, 443` và cột `ADDRESS` đã được gán.', en: 'Displays `CLASS=nginx`, `HOSTS=app.local.test`, `PORTS=80, 443`, and a populated `ADDRESS`.' },
        },
        {
          command: 'curl -skI --resolve app.local.test:443:127.0.0.1 https://app.local.test/api',
          expected: { vi: 'Trả `HTTP/2 200` (hoặc `308` khi gọi HTTP port 80).', en: 'Returns `HTTP/2 200` (and HTTP port 80 returns a `308` redirect to HTTPS).' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao gọi `https://127.0.0.1/api` không truyền `Host` header lại trả `404` và chứng chỉ "Fake Certificate"?', en: 'Why does hitting `https://127.0.0.1/api` without the matching `Host`/SNI serve a 404 and fake certificate?' },
          answer: { vi: 'Ingress rule khóa chặt theo `host: app.local.test`. Nginx dùng SNI để chọn TLS Secret, nên nếu không khớp hostname nó rơi về default backend.', en: 'The Ingress matches strictly on `host: app.local.test`. Without matching SNI/`Host`, Nginx falls back to its default self-signed cert and 404 backend.' },
        },
        {
          question: { vi: 'Tại sao upload file > 1 MB qua Nginx Ingress lại trả `413 Request Entity Too Large`?', en: 'Why do uploads above 1 MB return `413 Request Entity Too Large` through ingress-nginx?' },
          answer: { vi: 'Mặc định `proxy-body-size` của ingress-nginx là `1m`; phải nâng annotation `nginx.ingress.kubernetes.io/proxy-body-size` rõ ràng.', en: 'ingress-nginx defaults `proxy-body-size` to `1m`; raise it explicitly via annotation for upload routes.' },
        },
      ],
      tools: ['do-tool-k8s-core', 'do-tool-nginx', 'do-tool-networking'],
      hint: {
        vi: 'Dùng `curl --resolve` thay vì phải sửa `/etc/hosts`, vừa sạch vừa mô phỏng đúng cả DNS lẫn TLS SNI.',
        en: 'Use `curl --resolve` to test both `Host` routing and TLS SNI cleanly without editing `/etc/hosts`.',
      },
      edgeCases: [
        { vi: 'Quên `ingressClassName: nginx` trên Kubernetes mới khiến controller bỏ qua hoàn toàn Ingress resource.', en: 'Omitting `ingressClassName` on modern clusters causes controllers to silently ignore the Ingress.' },
        { vi: 'Secret TLS nằm khác namespace với Ingress sẽ khiến Nginx không đọc được cert và rớt về default cert.', en: 'A TLS Secret placed in a different namespace than the Ingress cannot be loaded.' },
        { vi: 'Lưu ý Kubernetes đang chuyển dịch dài hạn từ Ingress sang Gateway API cho routing phức tạp/đa team.', en: 'Note that complex multi-team routing is gradually migrating from Ingress annotations to Gateway API.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w6-config-secrets-resources',
      day: 4,
      title: 'Lab: ConfigMaps, Secrets, Requests/Limits & LimitRange',
      difficulty: 'Medium',
      pattern: 'Resource QoS',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Tách cấu hình khỏi container image bằng ConfigMap/Secret, thiết lập `LimitRange` mặc định cho namespace và xác minh lớp QoS của Pod.',
        en: 'Externalize configuration via ConfigMaps/Secrets, enforce default namespace boundaries with a `LimitRange`, and verify Pod QoS classes.',
      },
      environment: 'kind v0.24 · Kubernetes v1.31 · kubectl',
      prerequisites: [
        { vi: 'Biết tạo `kubectl create configmap` và `kubectl create secret generic`.', en: 'Familiar with creating ConfigMaps and Secrets.' },
        { vi: 'Hiểu ý nghĩa `100m` CPU (0.1 vCPU) và `Mi` vs `MB`.', en: 'Understanding of millicores (`100m`) and binary `Mi` memory units.' },
      ],
      steps: [
        { vi: 'Tạo ConfigMap `api-config` (`LOG_LEVEL=info`, `PORT=8080`) và Secret `api-secret` (`DB_PASS` lấy từ env, không hardcode trong Git).', en: 'Create ConfigMap `api-config` and Secret `api-secret` via imperative/sealed flow rather than committing plaintext.' },
        { vi: 'Apply `LimitRange` trong namespace `w6-demo` đặt default request/limit để chặn mọi Pod `BestEffort`.', en: 'Apply a `LimitRange` in `w6-demo` supplying default requests/limits so no `BestEffort` Pods sneak in.' },
        { vi: 'Deploy Pod có `requests.memory == limits.memory` (`128Mi`) và kiểm tra `status.qosClass` trong output YAML.', en: 'Deploy a Pod with `requests == limits` and confirm `status.qosClass`.' },
        { vi: 'Sửa `LOG_LEVEL=debug` trong ConfigMap và kiểm tra env trong Pod cũ chưa đổi cho đến khi `rollout restart`.', en: 'Update `LOG_LEVEL=debug` in the ConfigMap and verify running Pod env vars stay stale until `rollout restart`.' },
      ],
      configSkeleton: {
        filename: 'k8s/limitrange-config.yaml',
        language: 'yaml',
        code: `apiVersion: v1
kind: LimitRange
metadata:
  name: default-container-limits
  namespace: w6-demo
spec:
  limits:
    - type: Container
      default:
        cpu: 300m
        memory: 256Mi
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      max:
        cpu: "2"
        memory: 2Gi
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
  namespace: w6-demo
data:
  LOG_LEVEL: "info"
  PORT: "8080"`,
      },
      verificationChecks: [
        {
          command: 'kubectl describe limitrange default-container-limits -n w6-demo',
          expected: { vi: 'Hiển thị rõ ngưỡng `Default Request`, `Default Limit` và `Max` cho kiểu `Container`.', en: 'Displays `Default Request`, `Default Limit`, and `Max` bounds for `Container`.' },
        },
        {
          command: 'kubectl get pod -n w6-demo -l app=web-api -o jsonpath="{range .items[*]}{.metadata.name}: {.status.qosClass}{\'\\n\'}{end}"',
          expected: { vi: 'Hiển thị `Burstable` hoặc `Guaranteed`, tuyệt đối không có Pod nào ở `BestEffort`.', en: 'Reports `Burstable` or `Guaranteed` with zero `BestEffort` Pods.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao đặt `requests.memory: 128Mi` nhưng Pod không bao giờ chạy mà báo lỗi `forbidden: maximum memory usage`?', en: 'Why is a Pod rejected with `forbidden: maximum memory usage` at admission time?' },
          answer: { vi: '`LimitRange` chặn ngay tại Admission Controller nếu vượt `max` hoặc `min` — tránh trường hợp Pod bị xếp vào node rồi mới fail.', en: '`LimitRange` rejects out-of-bounds manifests synchronously at admission time rather than after scheduling.' },
        },
        {
          question: { vi: 'Tại sao không nên commit file `Secret` YAML có base64 vào repo Git công khai hay nội bộ?', en: 'Why is committing base64-encoded `Secret` YAML into Git unsafe?' },
          answer: { vi: 'Base64 không phải mã hóa — chỉ cần `base64 -d` là giải ra ngay. Hãy dùng External Secrets Operator, Vault hoặc Sealed Secrets/SOPS.', en: 'Base64 is trivial encoding, not encryption. Use External Secrets Operator, Vault, or SOPS/Sealed Secrets instead.' },
        },
      ],
      tools: ['do-tool-k8s-core'],
      hint: {
        vi: 'Kết hợp `LimitRange` (giới hạn từng container) với `ResourceQuota` (trần tổng tài nguyên của cả namespace) cho môi trường multi-team.',
        en: 'Pair `LimitRange` (per-container guardrails) with `ResourceQuota` (namespace-wide caps) in shared clusters.',
      },
      edgeCases: [
        { vi: 'Giới hạn `memory: 100` không kèm đơn vị nghĩa là 100 bytes chứ không phải 100 MiB, khiến Pod OOM tức khắc.', en: 'Writing `memory: 100` without a suffix means 100 bytes, not MiB — instant OOMKill.' },
        { vi: 'Pod có `subPath` mount từ ConfigMap sẽ **không** tự cập nhật khi ConfigMap thay đổi dù là volume mount.', en: 'Volume mounts using `subPath` never receive automatic ConfigMap updates.' },
        { vi: 'Đặt `cpu.requests` quá lớn trên cụm nhỏ sẽ làm Pod kẹt vĩnh viễn ở `Pending` (`Insufficient cpu`).', en: 'Over-requesting CPU on small nodes leaves Pods stranded in `Pending` (`Insufficient cpu`).' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w6-crashloop-imagepull',
      day: 5,
      title: 'Incident: Triage CrashLoopBackOff & ImagePullBackOff',
      difficulty: 'Medium',
      pattern: 'Declarative Reconciliation',
      exerciseType: 'incident',
      timeboxMinutes: 30,
      referenceUrl: 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Chẩn đoán và khắc phục có hệ thống 2 sự cố phổ biến nhất trên Kubernetes: `ImagePullBackOff` (sai tag/thiếu `imagePullSecrets`) và `CrashLoopBackOff` (thiếu env/OOMKilled 137).',
        en: 'Systematically triage and fix the two most frequent Kubernetes failures: `ImagePullBackOff` (bad tag / missing pull secret) and `CrashLoopBackOff` (missing env / exit 137 OOMKilled).',
      },
      environment: 'kind v0.24 · Kubernetes v1.31 · kubectl',
      prerequisites: [
        { vi: 'Đã nắm vững `kubectl describe`, `kubectl logs --previous` và `get events`.', en: 'Comfortable running `kubectl describe`, `logs --previous`, and `get events`.' },
        { vi: 'Hiểu các exit code container: `0`, `1`, `127`, `137`, `143`.', en: 'Know common exit codes: `0`, `1`, `127`, `137`, and `143`.' },
      ],
      steps: [
        { vi: 'Apply manifest lỗi có 2 Deployment: `broken-pull` (`nginx:1.999-missing`) và `broken-crash` (vượt `memory: 16Mi` hoặc thiếu env bắt buộc).', en: 'Apply the broken fixture containing `broken-pull` (missing image tag) and `broken-crash` (16Mi OOM / missing required env).' },
        { vi: 'Chạy quy trình triage 60 giây: `get pods`, `get events --sort-by=.lastTimestamp`, `describe pod` và `logs --previous`.', en: 'Run the 60-second triage sequence: `get pods`, sorted events, `describe pod`, and `logs --previous`.' },
        { vi: 'Ghi rõ lý do gốc từ `Last State.Reason` (`OOMKilled` / `Error`) và event `Failed to pull image`.', en: 'Capture exact root cause from `Last State.Reason` (`OOMKilled` / `Error`) and pull error events.' },
        { vi: 'Sửa manifest declarative (không `kubectl edit` nóng trên prod) và xác nhận cả 2 chuyển `1/1 Running` với `RESTARTS=0`.', en: 'Patch the YAML declaratively (avoid ad-hoc `kubectl edit` habits) and confirm both reach steady `1/1 Running`.' },
      ],
      configSkeleton: {
        filename: 'k8s/broken-incident.yaml',
        language: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: broken-pull
  namespace: w6-demo
spec:
  replicas: 1
  selector: { matchLabels: { app: broken-pull } }
  template:
    metadata: { labels: { app: broken-pull } }
    spec:
      containers:
        - name: web
          image: nginx:1.999-missing   # TODO: fix valid pinned tag
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: broken-crash
  namespace: w6-demo
spec:
  replicas: 1
  selector: { matchLabels: { app: broken-crash } }
  template:
    metadata: { labels: { app: broken-crash } }
    spec:
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sh", "-c", "test -n \\"$API_KEY\\" || (echo 'missing API_KEY' >&2; exit 1); sleep 3600"]
          # TODO: wire API_KEY from Secret or safe default for lab`,
      },
      verificationChecks: [
        {
          command: 'kubectl get events -n w6-demo --sort-by=.lastTimestamp | tail -n 15',
          expected: { vi: 'Thấy rõ event lỗi gốc (`ErrImagePull` / `BackOff`) trước khi sửa và `Pulled` / `Started` sau khi sửa.', en: 'Shows root `ErrImagePull`/`BackOff` events before the fix and `Pulled`/`Started` afterward.' },
        },
        {
          command: 'kubectl get pods -n w6-demo -l "app in (broken-pull,broken-crash)"',
          expected: { vi: 'Cả 2 Pod đạt `1/1 Running`, `RESTARTS 0` trên Pod mới sau khi rollout.', en: 'Both new Pods report `1/1 Running` with `0` restarts.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Khi `kubectl logs <pod>` trả về rỗng nhưng Pod cứ `CrashLoopBackOff`, làm sao xem được lỗi?', en: 'If `kubectl logs <pod>` is empty during a `CrashLoopBackOff`, where do you find the error?' },
          answer: { vi: 'Chạy `kubectl logs <pod> --previous` để đọc stdout/stderr của lần chạy vừa chết, và kiểm tra `describe pod` mục `Last State` xem có phải `OOMKilled (137)` không.', en: 'Pass `--previous` to inspect the crashed container’s output, and check `Last State` in `describe pod` for `OOMKilled (137)`.' },
        },
        {
          question: { vi: 'Container dùng distroless không có shell để `exec` debug thì làm sao?', en: 'How do you inspect a running distroless Pod that lacks `/bin/sh`?' },
          answer: { vi: 'Dùng ephemeral debug container: `kubectl debug -it <pod> --image=nicolaka/netshoot --target=<ctr>`.', en: 'Attach an ephemeral debug container via `kubectl debug -it <pod> --image=nicolaka/netshoot --target=<ctr>`.' },
        },
      ],
      tools: ['do-tool-k8s-core'],
      hint: {
        vi: 'Không xóa Pod lỗi vội — hãy đọc event và `--previous` trước khi chúng biến mất hoặc bị xoay vòng.',
        en: 'Capture `describe`, events, and `--previous` logs before deleting a broken Pod and losing the evidence.',
      },
      edgeCases: [
        { vi: '`ImagePullBackOff` cũng có thể do node trong private subnet mất đường ra NAT Gateway hoặc bị Docker Hub rate limit.', en: '`ImagePullBackOff` also arises from broken private-subnet NAT routes or Docker Hub pull rate limits.' },
        { vi: 'Image `CrashLoopBackOff` với `exit 0` thường do tiến trình chính fork chạy nền (daemonize) thay vì giữ foreground.', en: 'Exit code `0` inside a crash loop means the entrypoint exited immediately (e.g. daemonized instead of staying foreground).' },
        { vi: 'Quên `-c <container>` trên Pod có sidecar khiến `kubectl logs` đọc nhầm container đang khỏe.', en: 'Omitting `-c <container>` in multi-container Pods can inspect the wrong healthy sidecar.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w6-two-tier-kind-lab',
      day: 6,
      title: 'Lab: Deploy a 2-Tier App on kind with Probes, Secrets & Ingress',
      difficulty: 'Hard',
      pattern: 'Declarative Reconciliation',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://kind.sigs.k8s.io/docs/user/quick-start/',
      referenceSource: 'kind Docs',
      objective: {
        vi: 'Dựng trọn vẹn ứng dụng 2 tầng (API stateless + Redis/Postgres cache) trên `kind` với ConfigMap, Secret, resource QoS, 3 loại probe, Service nội bộ và Nginx Ingress TLS.',
        en: 'Deploy a complete 2-tier stack (stateless API + Redis backing tier) on `kind` combining ConfigMaps, Secrets, QoS limits, all probes, internal Services, and TLS Ingress.',
      },
      environment: 'kind v0.24 · ingress-nginx · kubectl · curl',
      prerequisites: [
        { vi: 'Hoàn thành các bài W6 Ngày 0–5 (`w6-demo` đã sẵn sàng `ingress-nginx`).', en: 'Completed W6 Days 0–5 with `ingress-nginx` running on `kind`.' },
        { vi: 'Hiểu tách biệt frontend/API public vs backend Service nội bộ `ClusterIP`.', en: 'Clear separation between public Ingress exposure and internal `ClusterIP` backends.' },
      ],
      steps: [
        { vi: 'Tạo namespace `w6-stack`, ConfigMap chứa `REDIS_HOST=redis.w6-stack.svc.cluster.local`, và Secret cho token ứng dụng.', en: 'Create namespace `w6-stack`, ConfigMap pointing to `redis.w6-stack.svc.cluster.local`, and app Secret.' },
        { vi: 'Deploy Redis nội bộ (`ClusterIP: 6379`, không lộ Ingress) kèm `requests/limits` và readiness TCP probe.', en: 'Deploy internal Redis (`ClusterIP: 6379`, no Ingress) with requests/limits and TCP readiness probe.' },
        { vi: 'Deploy `app-api` (2 replica, non-root, `readOnlyRootFilesystem`, probes đầy đủ, `maxUnavailable: 0`) nối tới Redis qua env.', en: 'Deploy `app-api` (2 replicas, non-root, `readOnlyRootFilesystem`, full probes, `maxUnavailable: 0`) wired to Redis.' },
        { vi: 'Gắn Ingress TLS `stack.local.test`, thực hiện smoke test end-to-end, xóa thử 1 Pod API khi đang curl vòng lặp để chứng minh zero-downtime.', en: 'Attach TLS Ingress `stack.local.test`, run end-to-end checks, and delete one API Pod during a curl loop to prove zero downtime.' },
      ],
      configSkeleton: {
        filename: 'k8s/two-tier-stack.yaml',
        language: 'yaml',
        code: `apiVersion: v1
kind: Namespace
metadata:
  name: w6-stack
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: w6-stack
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7.4-alpine
          ports: [{ containerPort: 6379, name: redis }]
          readinessProbe:
            tcpSocket: { port: redis }
            periodSeconds: 5
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          securityContext:
            runAsNonRoot: true
            runAsUser: 999
---
apiVersion: v1
kind: Service
metadata:
  name: redis
  namespace: w6-stack
spec:
  selector: { app: redis }
  ports: [{ port: 6379, targetPort: redis }]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-api
  namespace: w6-stack
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector: { matchLabels: { app: app-api } }
  template:
    metadata: { labels: { app: app-api } }
    spec:
      terminationGracePeriodSeconds: 20
      containers:
        - name: api
          image: hashicorp/http-echo:1.0
          args: ["-listen=:8080", "-text=ok-from-w6-stack"]
          ports: [{ containerPort: 8080, name: http }]
          readinessProbe:
            httpGet: { path: /, port: http }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /, port: http }
            periodSeconds: 10
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 64Mi }
          securityContext:
            runAsNonRoot: true
            runAsUser: 65532
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
---
apiVersion: v1
kind: Service
metadata:
  name: app-api
  namespace: w6-stack
spec:
  selector: { app: app-api }
  ports: [{ port: 80, targetPort: http }]`,
      },
      verificationChecks: [
        {
          command: 'kubectl get deploy,svc,ingress,endpointslices -n w6-stack',
          expected: { vi: '`redis` 1/1, `app-api` 2/2, cả 2 Service có IP EndpointSlice khớp, Ingress trỏ tới `app-api:80`.', en: '`redis` 1/1, `app-api` 2/2, both Services have populated EndpointSlices, and Ingress fronts `app-api:80`.' },
        },
        {
          command: 'kubectl delete pod -n w6-stack -l app=app-api --wait=false && for i in $(seq 1 10); do curl -sk -o /dev/null -w "%{http_code} " --resolve stack.local.test:443:127.0.0.1 https://stack.local.test/; sleep 0.5; done; echo',
          expected: { vi: 'Toàn bộ 10 request đều trả `200`, không rớt `502`/`503` khi 1 Pod API bị thay thế.', en: 'All 10 consecutive requests return `200` with zero `502`/`503` blips while one Pod rotates.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Nếu `redis` bị xóa Pod trong lab này, dữ liệu cache có mất không và khi nào cần StatefulSet/PVC?', en: 'If the `redis` Pod restarts here, what happens to stored data and when should you switch to a StatefulSet/PVC?' },
          answer: { vi: 'Deployment không gắn PVC nên dữ liệu trong RAM/container layer mất sạch. Với DB bền vững hoặc cache cần RDB/AOF, phải dùng StatefulSet/PVC hoặc managed service (Tuần 7).', en: 'Ephemeral Deployment storage disappears on Pod recreation. Durable stores or persistent caches require StatefulSets/PVCs or managed DBs (covered in Week 7).' },
        },
        {
          question: { vi: 'Tại sao `readOnlyRootFilesystem: true` có thể làm crash Nginx hoặc Redis nếu không mount thêm volume?', en: 'Why can `readOnlyRootFilesystem: true` break apps like Nginx or Redis without extra mounts?' },
          answer: { vi: 'Nhiều ứng dụng ghi PID file, cache tạm hoặc `/tmp`. Giải pháp là gắn `emptyDir` đúng vào `/tmp` hoặc `/data` thay vì tắt `readOnlyRootFilesystem`.', en: 'They expect writable scratch paths (`/tmp`, `/var/run`, `/data`); mount narrow `emptyDir` volumes instead of disabling `readOnlyRootFilesystem`.' },
        },
      ],
      tools: ['do-tool-k8s-core', 'do-tool-nginx', 'do-tool-docker'],
      hint: {
        vi: 'Kiểm tra kết nối `app-api → redis` nội bộ bằng một Pod tạm `busybox nc -zv redis.w6-stack.svc.cluster.local 6379` để xác nhận DNS trước khi debug Ingress.',
        en: 'Confirm internal reachability with `nc -zv redis.w6-stack.svc.cluster.local 6379` before troubleshooting the Ingress layer.',
      },
      edgeCases: [
        { vi: 'Không đặt `PodDisruptionBudget` và `topologySpreadConstraints` khiến 2 replica nằm chung 1 node (xử lý ở Tuần 7).', en: 'Without topology spread or PDBs, both replicas can co-locate on a single node (hardened in Week 7).' },
        { vi: 'Thiếu `securityContext` non-root trên namespace production dễ vi phạm Pod Security Standards (`restricted`).', en: 'Omitting non-root `securityContext` fails `restricted` Pod Security Standards enforcement.' },
        { vi: 'Để `kubectl apply` chạy thủ công từ laptop không có audit trail hay rollback Git — chuẩn bị chuyển sang Helm & Argo CD tuần sau.', en: 'Applying raw YAML from laptops lacks auditability and drift protection — setting the stage for Helm & GitOps next week.' },
      ],
    },
  ],
});
