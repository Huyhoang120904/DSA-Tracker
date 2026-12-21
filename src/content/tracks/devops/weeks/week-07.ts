import { defineWeek, type LabLesson } from '@/content/schema';

export const week07 = defineWeek<LabLesson>({
  week: 7,
  phase: 2,
  title: {
    vi: 'Kubernetes Production, Helm & GitOps với Argo CD',
    en: 'Kubernetes Production, Helm & GitOps with Argo CD',
  },
  subtitle: {
    vi: 'Gia cố độ sẵn sàng bằng HPA/PDB/topology spread, bảo mật zero-trust RBAC/NetworkPolicy, đóng gói Helm chart và tự động reconcile bằng Argo CD.',
    en: 'Harden availability with HPA/PDB/topology spread, enforce zero-trust RBAC and NetworkPolicies, package charts with Helm, and reconcile continuously with Argo CD GitOps.',
  },
  shortLabel: {
    vi: 'Helm & GitOps',
    en: 'Helm & GitOps',
  },
  topicKey: 'Containers & K8s',
  lessonTopic: 'Helm & GitOps',
  focusPatterns: ['Disruption Resilience', 'Zero-Trust RBAC & NetPol', 'Parameterized Packaging', 'Pull-Based GitOps'],
  prerequisites: [3, 6],
  mindmap: { cx: 220, y: 524 },
  resourceIds: [
    'do-helm-docs',
    'do-argocd-docs',
    'do-k8s-network-policies',
    'do-k8s-docs',
    'do-k8s-debug',
    'do-aws-eks',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: GitOps drift & tự động prune xóa nhầm namespace production',
      en: 'Postmortem: GitOps Drift & Automated Prune Deleting Production Resources',
    },
    category: 'Postmortem',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Một refactor đổi đường dẫn chart trong repo GitOps khiến Argo CD nhìn thấy danh sách manifest tạm rỗng và bật `prune: true` đã xóa sạch Deployment/Service production.',
        en: 'A chart-path refactor in the GitOps repo temporarily rendered zero manifests; with `prune: true` enabled, Argo CD deleted live production Deployments and Services.',
      },
      {
        vi: 'Khắc phục sai cách khi ai đó `kubectl edit` nóng trên cluster làm trạng thái càng lệch (drift) và bị `selfHeal: true` ghi đè ngược lại sau vài giây.',
        en: 'Hot-patching live objects via `kubectl edit` worsened drift and was silently reverted seconds later by `selfHeal: true`.',
      },
      {
        vi: 'Nguyên tắc an toàn: đặt `allowEmpty: false`, tách `prune: false` cho resource có trạng thái (PVC/DB/Namespace), và gắn annotation `argocd.argoproj.io/sync-options: Prune=false`.',
        en: 'Safety guardrails: enforce `allowEmpty: false`, disable `prune` on stateful objects (PVCs/DBs/Namespaces), and tag critical resources with `Prune=false`.',
      },
      {
        vi: 'Bắt buộc render `helm template` / `argocd app diff` trong PR CI trước khi merge vào `main` và luôn chạy App-of-Apps có review.',
        en: 'Require `helm template` and `argocd app diff` checks in every pull request before merging into `main`.',
      },
    ],
    interviewPrompt: {
      vi: 'Vì sao GitOps pull-based (Argo CD) an toàn hơn mô hình CI push (`kubectl apply` từ GitHub Actions), và bạn cấu hình `prune` / `selfHeal` như thế nào cho PVC database?',
      en: 'Why is pull-based GitOps (Argo CD) safer than CI push (`kubectl apply` from GitHub Actions), and how should you configure `prune`/`selfHeal` for stateful PVCs?',
    },
    resourceIds: ['do-argocd-docs', 'do-helm-docs', 'do-postmortems-gh'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 'do-k8s-gitops',
    mentalModel: {
      vi: 'Nếu Tuần 6 trả lời "làm sao chạy app trên Kubernetes", thì Tuần 7 trả lời "làm sao vận hành nó an toàn ở quy mô nhiều team". Kết hợp **4 lớp bảo vệ**: (1) **Độ bền** (`HPA`, `PDB`, `topologySpreadConstraints`, `preStop`), (2) **Cô lập zero-trust** (`RBAC`, `NetworkPolicy` default-deny), (3) **Đóng gói chuẩn hóa** (`Helm` chart + `values-<env>.yaml`), và (4) **Reconcile kéo từ Git** (`Argo CD` giữ cluster luôn khớp 100% với lịch sử Git có review).',
      en: 'Week 6 got workloads running; Week 7 keeps them safe at multi-team scale through **four layers**: (1) **resilience** (`HPA`, `PDB`, `topologySpreadConstraints`, graceful drain), (2) **zero-trust isolation** (`RBAC`, default-deny `NetworkPolicy`), (3) **parameterized packaging** (`Helm` charts + env values), and (4) **pull-based GitOps** (`Argo CD` reconciling cluster state continuously from reviewed Git commits).',
    },
    analogy: {
      vi: 'Hãy ví repo GitOps như bản thiết kế tòa nhà đã ký duyệt, còn Argo CD là đội giám sát xây dựng đi tuần mỗi 3 phút: ai tự ý sơn lại một bức tường (`kubectl edit`), đội giám sát tự phát hiện lệch thiết kế (`OutOfSync`) và hoàn nguyên về đúng bản vẽ (`selfHeal`).',
      en: 'Think of the GitOps repository as the stamped blueprint and Argo CD as the site inspector walking the floor every 3 minutes: any unapproved manual tweak (`kubectl edit`) shows up as `OutOfSync` and reverts to the blueprint (`selfHeal`).',
    },
    diagramCaption: {
      vi: 'Chu trình GitOps khép kín: Pull Request → Helm lint/template diff → merge Git repo → Argo CD controller kéo manifest mới, so sánh live state trong cluster, báo drift và tự đồng bộ (self-heal).',
      en: 'Closed GitOps loop: Pull Request → Helm lint/template diff → Git merge → Argo CD pulls rendered manifests, diffs live cluster state, flags drift, and self-heals.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'Node cần nâng cấp/drain hoặc tải tăng đột biến không được phép mất 100% Pod',
          en: 'Voluntary node drains or traffic bursts threatening availability',
        },
        pattern: 'HPA + PDB + Topology Spread',
        complexity: 'minAvailable / maxSkew: 1',
        why: {
          vi: 'Đảm bảo đủ replica tối thiểu rải đều qua các AZ khi node bảo trì hoặc autoscale.',
          en: 'Guarantees minimum replicas distributed across AZs during maintenance and scaling.',
        },
      },
      {
        signal: {
          vi: 'Cần chặn Pod bị xâm nhập quét ngang sang namespace thanh toán/database',
          en: 'Preventing compromised Pods from pivoting laterally across namespaces',
        },
        pattern: 'Default-Deny NetworkPolicy + RBAC',
        complexity: 'Least-privilege east-west',
        why: {
          vi: 'Chuyển mạng phẳng mặc định của K8s sang danh sách cho phép (allowlist) rõ ràng.',
          en: 'Turns Kubernetes’s flat default network into explicit ingress/egress allowlists.',
        },
      },
      {
        signal: {
          vi: 'Phải triển khai cùng một app cho dev/staging/prod mà không copy-paste YAML',
          en: 'Deploying identical workloads across dev/staging/prod without YAML sprawl',
        },
        pattern: 'Helm Chart + Environment Values',
        complexity: '1 chart · N values files',
        why: {
          vi: 'Tái sử dụng template có kiểm thử `helm lint`/`diff`, hỗ trợ `--atomic` rollback.',
          en: 'Reuses linted templates with strict env overrides and atomic rollback semantics.',
        },
      },
      {
        signal: {
          vi: 'Cần audit rõ ai đổi cấu hình gì trên production và chống drift thủ công',
          en: 'Auditable prod changes and continuous drift detection across clusters',
        },
        pattern: 'Pull-Based GitOps (Argo CD)',
        complexity: 'Git = single source of truth',
        why: {
          vi: 'CI không cần giữ quyền cluster-admin; mọi thay đổi đều đi qua PR và tự đồng bộ.',
          en: 'Keeps cluster-admin creds out of CI while enforcing PR-reviewed reconciliation.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Argo CD Application + Zero-Trust Default-Deny NetworkPolicy',
        en: 'Argo CD Application + Default-Deny NetworkPolicy',
      },
      code: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: prod
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: checkout-pdb
  namespace: prod
spec:
  minAvailable: "67%"
  selector:
    matchLabels: { app: checkout }
---
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: checkout-prod
  namespace: argocd
  finalizers:
    - resources-finalizer.argocd.argoproj.io
spec:
  project: production
  source:
    repoURL: https://github.com/org/platform-gitops.git
    targetRevision: main
    path: charts/checkout
    helm:
      releaseName: checkout
      valueFiles:
        - values.yaml
        - values-prod.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: prod
  syncPolicy:
    automated:
      selfHeal: true
      prune: false
      allowEmpty: false
    syncOptions:
      - CreateNamespace=false
      - ServerSideApply=true`,
    },
    dryRun: {
      input: 'Scenario: "Node drain runs while checkout-prod has replicas=1 and PDB minAvailable=1, and someone edits replicas manually"',
      steps: [
        {
          vi: 'Lệnh `kubectl drain` hỏi Eviction API nhưng bị chặn ngay (`Cannot evict pod as it would violate the pod’s disruption budget`) vì còn đúng 1 Pod duy nhất.',
          en: '`kubectl drain` hits the Eviction API and stalls (`Cannot evict pod as it would violate the pod’s disruption budget`) because only 1 Pod exists.',
        },
        {
          vi: 'Một kỹ sư cố nóng tăng `replicas: 2` bằng `kubectl scale`; trong 3 phút, Argo CD phát hiện drift so với `values-prod.yaml` (`replicas: 1`).',
          en: 'An engineer manually runs `kubectl scale --replicas=2`; Argo CD detects drift against `values-prod.yaml` (`replicas: 1`).',
        },
        {
          vi: 'Do `selfHeal: true`, Argo CD tự hạ ngược về `1`. Thay vì tranh nhau với bot, team mở PR nâng `replicas: 3` + `topologySpreadConstraints` trong Git.',
          en: 'Because `selfHeal: true` is active, Argo CD reverts to `1`. The team properly opens a Git PR raising `replicas: 3` with `topologySpreadConstraints`.',
        },
        {
          vi: 'Sau khi PR qua `helm lint`/`template` và merge, Argo CD đồng bộ 3 Pod rải đều 3 node; `kubectl drain` rút từng node êm ru với 0% downtime.',
          en: 'Once merged after `helm lint`/`template`, Argo CD syncs 3 Pods across nodes, and `kubectl drain` completes cleanly with zero downtime.',
        },
      ],
      output: 'Audit trail preserved in Git · Node drain unblocked safely with 2/3 Pods always Ready',
    },
    pitfalls: [
      {
        vi: 'Bật `default-deny` cả `Egress` nhưng quên mở port `UDP/TCP 53` tới CoreDNS → toàn bộ app lập tức mất khả năng phân giải DNS.',
        en: 'Applying default-deny `Egress` without allowing `UDP/TCP 53` to CoreDNS immediately breaks every DNS lookup in the namespace.',
      },
      {
        vi: 'Đặt `PDB` với `minAvailable: 1` khi `replicas: 1` (hoặc `minAvailable: 100%`) → khóa cứng mọi thao tác nâng cấp node và drain cluster.',
        en: 'Setting `PDB minAvailable: 1` on a 1-replica Deployment (or `100%`) deadlocks node upgrades and cluster drains indefinitely.',
      },
      {
        vi: 'Bật `argocd` `prune: true` cùng `allowEmpty: true` trên app quản lý database/PVC hoặc namespace → một commit sai path có thể xóa trắng dữ liệu.',
        en: 'Combining `prune: true` with `allowEmpty: true` on stateful apps risks wiping PVCs or namespaces after a broken directory refactor.',
      },
      {
        vi: 'Cài `NetworkPolicy` trên CNI mặc định không hỗ trợ enforce (vd `kindnet` thuần của `kind` hoặc Flannel mặc định) rồi tưởng rằng traffic đã bị chặn!',
        en: 'Applying `NetworkPolicy` on a CNI that ignores policies (default `kindnet` or plain Flannel) creates a false sense of security while traffic stays wide open.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w7-resilience',
        title: {
          vi: 'HPA, PDB, Topology Spread & Graceful Shutdown',
          en: 'HPA, PDB, Topology Spread, and Graceful Shutdown',
        },
        explanation: {
          vi: 'Để chịu được cả tải tăng vọt lẫn sự cố mất một AZ, Deployment cần bộ ba: `HPA` (tự tăng/giảm replica theo CPU/custom metric), `PDB` (khóa số Pod tối thiểu sống sót khi drain tự nguyện), và `topologySpreadConstraints` (tránh dồn toàn bộ replica lên cùng một máy/AZ).',
          en: 'Surviving traffic spikes and AZ outages requires three controls together: `HPA` (autoscaling from metrics), `PDB` (guarding minimum availability during voluntary drains), and `topologySpreadConstraints` (preventing replica co-location).',
        },
        bullets: [
          {
            vi: '`HPA` bắt buộc có `resources.requests.cpu` trên container để tính phần trăm sử dụng; nếu thiếu sẽ báo `<unknown>/70%`.',
            en: '`HPA` requires `resources.requests.cpu` to calculate utilization; missing it leaves targets stuck at `<unknown>/70%`.',
          },
          {
            vi: 'Đừng khai báo cứng `spec.replicas` trong Git nếu `HPA` đang quản lý trường đó — nếu không Argo CD sẽ liên tục reset số replica về giá trị cũ (hoặc dùng `ignoreDifferences`).',
            en: 'Omit static `spec.replicas` in GitOps manifests owned by `HPA` (or configure `ignoreDifferences`) so Argo CD does not fight autoscaling.',
          },
          {
            vi: 'Dùng `preStop: sleep 5` kết hợp bắt `SIGTERM` để đóng keep-alive socket sạch trước `terminationGracePeriodSeconds`.',
            en: 'Combine a brief `preStop` sleep with clean `SIGTERM` handling well inside `terminationGracePeriodSeconds`.',
          },
        ],
        keyInsight: {
          vi: 'PDB chỉ bảo vệ khỏi gián đoạn **tự nguyện** (drain/evict/rollout), không cứu được khi node mất điện đột ngột — thứ cứu bạn là `topologySpreadConstraints`.',
          en: 'PDBs guard only **voluntary** disruptions (drains, maintenance); `topologySpreadConstraints` are what save you from sudden node loss.',
        },
      },
      {
        id: 'do-w7-rbac-netpol',
        title: {
          vi: 'RBAC Tối thiểu & NetworkPolicies Zero-Trust',
          en: 'Least-Privilege RBAC & Zero-Trust NetworkPolicies',
        },
        explanation: {
          vi: 'Mặc định mọi Pod đều được gán ServiceAccount `default` và có thể nói chuyện tự do với bất kỳ Pod nào khác trong cluster. RBAC giới hạn **ai được gọi Kubernetes API nào**, còn NetworkPolicy giới hạn **Pod nào được gửi gói tin L3/L4 tới Pod nào**.',
          en: 'By default, Pods mount the `default` ServiceAccount and can reach every other Pod over a flat network. RBAC governs **who may call which Kubernetes APIs**, while NetworkPolicies govern **which Pods may exchange L3/L4 packets**.',
        },
        bullets: [
          {
            vi: 'Ưu tiên `Role` + `RoleBinding` theo phạm vi namespace; chỉ cấp `ClusterRoleBinding` cho controller hạ tầng thật sự cần quyền toàn cụm.',
            en: 'Scope permissions with namespace `Role`/`RoleBinding`; reserve `ClusterRoleBinding` strictly for cluster-wide controllers.',
          },
          {
            vi: 'Tắt `automountServiceAccountToken: false` cho ứng dụng bình thường không hề gọi Kubernetes API.',
            en: 'Set `automountServiceAccountToken: false` on app Pods that never talk to the Kubernetes API server.',
          },
          {
            vi: 'Với CNI hỗ trợ enforcement (Calico, Cilium), luôn đặt `default-deny-all` trước rồi mở ngoại lệ đúng `namespaceSelector` + port `53` DNS.',
            en: 'On policy-enforcing CNIs (Calico, Cilium), apply `default-deny-all` first, then allow DNS port `53` plus explicit app flows.',
          },
        ],
        keyInsight: {
          vi: 'Không bao giờ coi việc áp `NetworkPolicy` là xong nếu chưa kiểm chứng bằng một Pod thử kết nối bị chặn thật (negative test)!',
          en: 'Never trust a `NetworkPolicy` without running a negative connectivity test confirming unauthorized traffic actually drops.',
        },
      },
      {
        id: 'do-w7-statefulsets',
        title: {
          vi: 'StatefulSets, PVCs & Nguyên tắc Backup Bền vững',
          en: 'StatefulSets, PVCs, and Stateful Backup Rules',
        },
        explanation: {
          vi: 'Khác Deployment dùng tên Pod ngẫu nhiên và có thể thay thế tùy ý, `StatefulSet` cấp danh tính mạng cố định (`db-0`, `db-1`), khởi động tuần tự và gắn từng `PersistentVolumeClaim` (PVC) riêng qua `volumeClaimTemplates`. Dù vậy, chạy database trên K8s đòi hỏi chiến lược backup và restore drill nghiêm túc.',
          en: 'Unlike interchangeable Deployment Pods, a `StatefulSet` provides stable network identities (`db-0`, `db-1`), ordered rollouts, and dedicated PVCs via `volumeClaimTemplates`. Running databases in-cluster still demands automated backups and restore drills.',
        },
        bullets: [
          {
            vi: 'Xóa StatefulSet **không** tự xóa PVC (để tránh mất dữ liệu do lỡ tay); cần theo dõi `reclaimPolicy: Retain` trên StorageClass production.',
            en: 'Deleting a StatefulSet intentionally leaves PVCs behind; pair production StorageClasses with `reclaimPolicy: Retain`.',
          },
          {
            vi: 'Dùng Headless Service (`clusterIP: None`) đi kèm StatefulSet để tạo bản ghi DNS trực tiếp cho từng Pod (`db-0.db.ns.svc`).',
            en: 'Pair StatefulSets with a Headless Service (`clusterIP: None`) for stable per-Pod DNS (`db-0.db.ns.svc`).',
          },
          {
            vi: 'Snapshot ổ đĩa EBS/PV **không thay thế** được logical backup (WAL archiving / `pg_dump`) nếu dữ liệu bị corrupt từ tầng ứng dụng.',
            en: 'Volume snapshots never replace application-consistent logical backups (WAL/PITR or `pg_dump`) against schema corruption.',
          },
        ],
        keyInsight: {
          vi: 'Đối với team nhỏ trên cloud, managed RDS/ElastiCache vẫn giảm rủi ro vận hành hơn nhiều so với tự nuôi StatefulSet Postgres trên K8s.',
          en: 'For most cloud teams, managed RDS/ElastiCache beats self-managing stateful Postgres clusters on Kubernetes.',
        },
      },
      {
        id: 'do-w7-helm-argocd',
        title: {
          vi: 'Helm Chart Chuẩn Hóa & Chu trình Argo CD GitOps',
          en: 'Helm Chart Packaging & Argo CD Reconciliation',
        },
        explanation: {
          vi: 'Helm biến bộ manifest lặp lại thành một chart có phiên bản SemVer kèm schema `values.schema.json`. Argo CD đứng trong cluster kéo chart từ Git, render, so sánh diff với live state và giữ hai bên đồng bộ. Khi dùng **Sync Waves**, bạn dễ dàng điều khiển thứ tự (CRD → Secret/ConfigMap → Migration Job → Deployment).',
          en: 'Helm packages repeated manifests into SemVer-versioned charts validated via `values.schema.json`. Argo CD runs inside the cluster, pulls from Git, renders manifests, diffs live state, and enforces ordering with **Sync Waves** (CRDs → configs → migrations → Deployments).',
        },
        bullets: [
          {
            vi: 'Chạy `helm lint`, `helm template` và `kubeconform` trong CI để chặn lỗi cú pháp hoặc thiếu field trước khi chạm cluster.',
            en: 'Run `helm lint`, `helm template`, and schema checks in PR CI before any cluster touches the change.',
          },
          {
            vi: 'Đặt `repo` tách biệt (app code vs `platform-gitops` config) để tránh vòng lặp CI vô hạn mỗi khi commit nâng tag image.',
            en: 'Separate app source repositories from the `platform-gitops` repo to prevent recursive CI loops on image-tag bumps.',
          },
          {
            vi: 'Chỉ dùng Helm `--atomic` cho push-based deploy; với Argo CD, rollback đúng chuẩn là **`git revert` commit xấu** trên nhánh `main`!',
            en: 'Use Helm `--atomic` for imperative installs; under Argo CD, proper rollback is `git revert` on the GitOps branch.',
          },
        ],
        keyInsight: {
          vi: 'Trong GitOps, `kubectl apply` không còn là thao tác hàng ngày — Git commit mới là nút deploy duy nhất được cấp phép.',
          en: 'Under GitOps, `kubectl` is read-only during normal operations — a reviewed Git commit is the sole deployment button.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w7-q1',
        quote: {
          vi: 'Mọi tài nguyên, cấu hình và môi trường nên được khai báo rõ ràng trong Git để bất kỳ sai lệch nào trên cụm cũng tự động được phát hiện và đồng bộ lại.',
          en: 'Application definitions, configurations, and environments should be declarative and version-controlled in Git so cluster drift is continuously detected and reconciled.',
        },
        takeaway: {
          vi: 'Nguyên lý cốt lõi của Argo CD: tách biệt build CI khỏi cluster credentials bằng mô hình pull agent chạy trong chính cụm.',
          en: 'Core Argo CD principle: decouple CI builds from cluster-admin credentials via an in-cluster pull controller.',
        },
        sourceName: 'Argo CD Docs',
        articleTitle: 'Overview & Core Concepts',
        url: 'https://argo-cd.readthedocs.io/en/stable/',
        resourceId: 'do-argocd-docs',
      },
      {
        id: 'do-w7-q2',
        quote: {
          vi: 'NetworkPolicy là danh sách cho phép cộng dồn; ngay khi một Pod bị chọn bởi bất kỳ policy Ingress nào, mọi luồng không khớp đều bị chặn.',
          en: 'NetworkPolicies are additive allowlists; the moment any policy selects a Pod for Ingress, all unmatched incoming traffic is denied.',
        },
        takeaway: {
          vi: 'Bắt đầu từ `default-deny-all` để không bỏ sót kết nối ngầm, nhưng nhớ kiểm chứng CNI có thực sự enforce policy hay không.',
          en: 'Start from `default-deny-all` to prevent shadow traffic, and always verify your cluster CNI enforces NetworkPolicies.',
        },
        sourceName: 'Kubernetes Docs',
        articleTitle: 'Network Policies',
        url: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/',
        resourceId: 'do-k8s-network-policies',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w7-mq1',
        question: {
          vi: 'Đang dùng Argo CD có bật `selfHeal: true`, nếu chạy `helm rollback` thủ công thì điều gì sẽ xảy ra sau 3 phút?',
          en: 'With Argo CD `selfHeal: true` active, what happens 3 minutes after someone runs a manual `helm rollback`?',
        },
        answer: {
          vi: 'Argo CD phát hiện live cluster lệch so với Git `main`, lập tức tự sync lại đúng phiên bản lỗi trong Git. Muốn rollback bền vững phải `git revert` trên repo GitOps.',
          en: 'Argo CD detects drift against Git `main` and immediately re-applies the bad commit. Durable rollback requires `git revert` in GitOps.',
        },
      },
      {
        id: 'do-w7-mq2',
        question: {
          vi: 'Vì sao khi áp `default-deny` Egress trong namespace, các lời gọi `http://orders.billing.svc.cluster.local` bị timeout dù đã mở port 80 tới namespace `billing`?',
          en: 'Why do calls to `http://orders.billing.svc.cluster.local` still time out after allowing port 80 to `billing` under default-deny Egress?',
        },
        answer: {
          vi: 'Vì quên mở Egress `UDP/TCP 53` tới CoreDNS trong namespace `kube-system` — Pod không phân giải được tên miền nên không bao giờ tới được IP đích.',
          en: 'Missing Egress `UDP/TCP 53` to CoreDNS in `kube-system` prevents name resolution before any HTTP packet leaves the Pod.',
        },
      },
      {
        id: 'do-w7-mq3',
        question: {
          vi: 'Bạn cần đổi cấu hình `HPA` hoạt động song song với Argo CD mà không bị reset `spec.replicas`. Giải pháp chuẩn là gì?',
          en: 'How do you keep Argo CD from resetting `spec.replicas` managed dynamically by an `HPA`?',
        },
        answer: {
          vi: 'Bỏ hẳn trường `spec.replicas` khỏi Deployment/Helm template khi bật autoscaling (hoặc khai báo `ignoreDifferences` cho `/spec/replicas` trong Argo CD Application).',
          en: 'Omit `spec.replicas` from the Deployment template when HPA is enabled, or configure `ignoreDifferences` on `/spec/replicas` inside Argo CD.',
        },
      },
    ],
    resourceIds: ['do-helm-docs', 'do-argocd-docs', 'do-k8s-network-policies', 'do-k8s-docs'],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w7-hpa-pdb-topology',
      day: 0,
      title: 'Lab: HPA, PodDisruptionBudget & Topology Spread Constraints',
      difficulty: 'Medium',
      pattern: 'Disruption Resilience',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Cấu hình autoscaling CPU với `HPA`, rải đều Pod qua nhiều node bằng `topologySpreadConstraints` và đảm bảo tối thiểu 67% replica khi drain node bằng `PDB`.',
        en: 'Configure CPU-based autoscaling with `HPA`, spread replicas across nodes via `topologySpreadConstraints`, and protect minimum availability during node drains using a `PDB`.',
      },
      environment: 'kind (3 worker nodes) · metrics-server · kubectl',
      prerequisites: [
        { vi: 'Cụm `kind` có ít nhất 2–3 worker nodes và đã cài `metrics-server` (kèm `--kubelet-insecure-tls` cho local).', en: 'Multi-node `kind` cluster with `metrics-server` running locally.' },
        { vi: 'Container đã khai báo rõ `resources.requests.cpu`.', en: 'Target Deployment declares explicit `resources.requests.cpu`.' },
      ],
      steps: [
        { vi: 'Apply Deployment `api-ha` (3 replica) kèm `topologySpreadConstraints` (`maxSkew: 1`, `topologyKey: kubernetes.io/hostname`).', en: 'Apply `api-ha` (3 replicas) with `topologySpreadConstraints` (`maxSkew: 1` across `kubernetes.io/hostname`).' },
        { vi: 'Apply `PodDisruptionBudget` (`minAvailable: 2`) và `HorizontalPodAutoscaler` (`minReplicas: 3, maxReplicas: 6, avg CPU 60%`).', en: 'Apply the `PDB` (`minAvailable: 2`) and `HPA` (`minReplicas: 3, maxReplicas: 6, CPU 60%`).' },
        { vi: 'Xác nhận cả 3 Pod nằm ở 3 worker node khác nhau bằng `kubectl get pods -o wide`.', en: 'Confirm the 3 Pods land on distinct worker nodes using `kubectl get pods -o wide`.' },
        { vi: 'Chạy `kubectl drain <worker-1> --ignore-daemonsets` rồi `uncordon` để quan sát eviction an toàn.', en: 'Run `kubectl drain <worker-1> --ignore-daemonsets`, confirm safe reschedule, then `uncordon`.' },
      ],
      configSkeleton: {
        filename: 'k8s/ha-resilience.yaml',
        language: 'yaml',
        code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-ha-pdb
  namespace: w7-prod
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: api-ha }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-ha-hpa
  namespace: w7-prod
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-ha
  minReplicas: 3
  maxReplicas: 6
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300`,
      },
      verificationChecks: [
        {
          command: 'kubectl get hpa,pdb -n w7-prod',
          expected: { vi: 'HPA báo % CPU hợp lệ (không `<unknown>`), PDB ghi `MIN AVAILABLE=2`, `ALLOWED DISRUPTIONS=1`.', en: 'HPA reports real CPU utilization (no `<unknown>`), PDB shows `MIN AVAILABLE=2` and `ALLOWED DISRUPTIONS=1`.' },
        },
        {
          command: 'kubectl get pods -n w7-prod -l app=api-ha -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName',
          expected: { vi: 'Các Pod phân bố đều giữa các worker node thay vì dồn hết lên 1 node.', en: 'Pods spread evenly across distinct worker nodes rather than stacking onto one.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao HPA hiển thị `<unknown>/60%` kéo dài sau khi apply?', en: 'Why does HPA stay stuck on `<unknown>/60%`?' },
          answer: { vi: 'Thường do `metrics-server` chưa chạy khỏe (`kubectl top pods` lỗi) hoặc container trong Deployment thiếu `resources.requests.cpu`.', en: 'Usually `metrics-server` is missing/unhealthy or the target container lacks `resources.requests.cpu`.' },
        },
        {
          question: { vi: 'Vì sao `behavior.scaleDown.stabilizationWindowSeconds: 300` lại quan trọng trên production?', en: 'Why add a 300s `scaleDown` stabilization window in production?' },
          answer: { vi: 'Tránh hiện tượng flapping (scale lên rồi hạ xuống liên tục) khi tải dao động ngắn, giảm churn kết nối và chi phí warm-up.', en: 'It stops rapid scale-up/scale-down flapping during choppy traffic, protecting latency and connection pools.' },
        },
      ],
      tools: ['do-tool-k8s-core'],
      hint: {
        vi: 'Gắn `whenUnsatisfiable: DoNotSchedule` cho dịch vụ lõi; hoặc `ScheduleAnyway` nếu ưu tiên chịu lỗi mềm khi số node hạn chế.',
        en: 'Use `DoNotSchedule` for hard fault-domain isolation, or `ScheduleAnyway` if you prefer soft spreading on tight clusters.',
      },
      edgeCases: [
        { vi: 'Để `replicas: 3` cứng cùng HPA `minReplicas: 3` trong GitOps gây xung đột liên tục khi traffic lên 5 replica.', en: 'Leaving static `replicas: 3` in Git while HPA scales to 5 makes GitOps thrash replicas back down.' },
        { vi: 'Drain đồng thời 2 node khi `minAvailable: 2` trên 3 replica sẽ làm node thứ 2 treo vĩnh viễn.', en: 'Draining two nodes simultaneously blocks the second eviction until Pod replacements turn `Ready`.' },
        { vi: 'App chỉ scale theo RAM hoặc queue lag không nên autoscale bằng CPU; hãy dùng KEDA / custom metrics.', en: 'Queue-bound or memory-bound workers need custom/KEDA metrics rather than raw CPU utilization.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w7-rbac-netpol',
      day: 1,
      title: 'Lab: Least-Privilege RBAC & Default-Deny NetworkPolicies',
      difficulty: 'Medium',
      pattern: 'Zero-Trust RBAC & NetPol',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Tạo ServiceAccount + `Role` chỉ đọc Pod cho namespace `w7-prod`, kiểm chứng bằng `kubectl auth can-i`, sau đó áp `default-deny` NetworkPolicy chỉ cho phép gọi DNS và API hợp lệ.',
        en: 'Create a read-only namespace `Role` verified via `kubectl auth can-i`, then enforce a default-deny `NetworkPolicy` permitting only DNS and explicit app traffic.',
      },
      environment: 'kind (with Calico or Cilium CNI) · kubectl',
      prerequisites: [
        { vi: 'Cụm `kind` tắt `kindnet` mặc định và cài Calico/Cilium để thực thi NetworkPolicy thật.', en: '`kind` cluster running a policy-enforcing CNI (Calico or Cilium).' },
        { vi: 'Hiểu quy tắc additive allowlist của Kubernetes NetworkPolicy.', en: 'Understanding of additive Kubernetes NetworkPolicy semantics.' },
      ],
      steps: [
        { vi: 'Tạo ServiceAccount `viewer-sa`, `Role` chỉ `get`/`list` `pods` (không `secrets`), và `RoleBinding` trong `w7-prod`.', en: 'Create `viewer-sa`, a namespace `Role` permitting only `get`/`list` on `pods` (not `secrets`), and its `RoleBinding`.' },
        { vi: 'Kiểm chứng phân quyền bằng `kubectl auth can-i --as=system:serviceaccount:w7-prod:viewer-sa`.', en: 'Test allowed and denied verbs with `kubectl auth can-i --as=...`.' },
        { vi: 'Apply `default-deny-all` cho `w7-prod`, sau đó thêm rule mở `egress` port `53` tới CoreDNS và `ingress` port `80` từ label `role: frontend`.', en: 'Apply `default-deny-all`, then add explicit CoreDNS port `53` egress and port `80` ingress from `role: frontend`.' },
        { vi: 'Chạy **negative test** từ một Pod không mang label `role: frontend` để chứng minh gói tin thực sự bị drop.', en: 'Run a **negative test** from an unlabeled Pod to prove unauthorized east-west traffic is dropped.' },
      ],
      configSkeleton: {
        filename: 'k8s/rbac-netpol.yaml',
        language: 'yaml',
        code: `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-reader
  namespace: w7-prod
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
  namespace: w7-prod
spec:
  podSelector: {}
  policyTypes: ["Egress"]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
          podSelector:
            matchLabels: { k8s-app: kube-dns }
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }`,
      },
      verificationChecks: [
        {
          command: 'kubectl auth can-i list secrets -n w7-prod --as=system:serviceaccount:w7-prod:viewer-sa',
          expected: { vi: 'Trả về `no` (trong khi `list pods` trả về `yes`).', en: 'Outputs `no` (while `list pods` outputs `yes`).' },
        },
        {
          command: 'kubectl run intruder -n w7-prod --rm -it --restart=Never --image=curlimages/curl:8.10.1 -- curl -m 3 http://api-ha.w7-prod.svc.cluster.local',
          expected: { vi: 'Bị timeout (`Connection timed out`), chứng minh default-deny NetworkPolicy đang thực thi thật.', en: 'Times out, proving default-deny NetworkPolicy enforcement is active.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Nếu Pod `intruder` vẫn `curl` được `200 OK` dù đã apply `default-deny-all`, nguyên nhân là gì?', en: 'Why would `intruder` still receive `200 OK` after applying `default-deny-all`?' },
          answer: { vi: 'Gần như chắc chắn CNI đang dùng (như `kindnet` mặc định) không enforce NetworkPolicy — Kubernetes API vẫn lưu YAML mà không hề báo lỗi!', en: 'The active CNI (such as default `kindnet`) ignores NetworkPolicies — Kubernetes accepts the YAML silently without enforcing it!' },
        },
        {
          question: { vi: 'Tại sao không nên ghép `namespaceSelector` và `podSelector` ở hai phần tử list riêng có dấu `-`?', en: 'Why is splitting `namespaceSelector` and `podSelector` into two `-` list items a subtle security bug?' },
          answer: { vi: 'Hai phần tử list khác nhau có nghĩa **OR** (mở toang cả namespace `kube-system` lẫn mọi pod trùng label ở mọi namespace). Viết chung 1 object là **AND**.', en: 'Separate `-` items mean logical **OR** (allowing all of `kube-system` plus matching labels everywhere). Keeping them inside one object means **AND**.' },
        },
      ],
      tools: ['do-tool-k8s-core', 'do-tool-devsecops'],
      hint: {
        vi: 'Luôn kiểm tra kỹ dấu `-` trong YAML `to`/`from` của NetworkPolicy: cùng item là **AND**, khác item là **OR**.',
        en: 'Double-check YAML list dashes under `to`/`from`: one object is **AND**, separate objects are **OR**.',
      },
      edgeCases: [
        { vi: 'Tắt quyền `automountServiceAccountToken` ở tầng Pod giúp vô hiệu hóa nguy cơ token bị đánh cắp khi RCE.', en: 'Setting `automountServiceAccountToken: false` limits blast radius if an app suffers RCE.' },
        { vi: 'Cho phép `pods/exec` rộng rãi tương đương quyền đọc toàn bộ env secret bên trong container.', en: 'Granting `pods/exec` effectively exposes every env variable and secret inside those Pods.' },
        { vi: 'NetworkPolicy chỉ lọc L3/L4 (IP/port) — muốn lọc path HTTP hay mTLS tự động cần Cilium/Service Mesh.', en: 'Standard NetworkPolicies are L3/L4 only; L7 path authz and mTLS require Cilium or a service mesh.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w7-statefulsets-pvc',
      day: 2,
      title: 'Lab: StatefulSets, PVCs & Retention Verification',
      difficulty: 'Medium',
      pattern: 'Disruption Resilience',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Triển khai `StatefulSet` 2 replica kèm Headless Service và `volumeClaimTemplates`, kiểm chứng danh tính cố định và dữ liệu bền vững sau khi xóa Pod.',
        en: 'Deploy a 2-replica `StatefulSet` with a Headless Service and `volumeClaimTemplates`, verifying stable DNS identities and persistent data across Pod deletions.',
      },
      environment: 'kind v0.24 · local-path StorageClass · kubectl',
      prerequisites: [
        { vi: 'Đã hiểu sự khác biệt giữa Deployment (ephemeral) và dữ liệu stateful.', en: 'Understand stateless Deployment storage vs persistent volumes.' },
        { vi: 'Cụm có ít nhất một default `StorageClass` (`kubectl get sc`).', en: 'Cluster has a default `StorageClass` (`kubectl get sc`).' },
      ],
      steps: [
        { vi: 'Apply Headless Service (`clusterIP: None`) và `StatefulSet` `store` 2 replica dùng `busybox` hoặc `postgres:16-alpine` với `1Gi` PVC.', en: 'Apply a Headless Service (`clusterIP: None`) and 2-replica `StatefulSet` `store` using `1Gi` `volumeClaimTemplates`.' },
        { vi: 'Ghi một file mốc `/data/state.txt` vào `store-0` và xác minh `store-1` không đọc thấy (PVC hoàn toàn riêng biệt).', en: 'Write `/data/state.txt` inside `store-0` and confirm `store-1` has an independent volume.' },
        { vi: 'Xóa `store-0`, chờ nó khởi động lại với đúng tên `store-0` và đọc lại `/data/state.txt` còn nguyên vẹn.', en: 'Delete `store-0`, wait for recreation with the exact same name, and verify `/data/state.txt` survived.' },
        { vi: 'Xóa `StatefulSet` rồi chạy `kubectl get pvc` để xác nhận PVC **không** bị tự động xóa mất.', en: 'Delete the `StatefulSet` and inspect `kubectl get pvc` to confirm PVCs remain safely intact.' },
      ],
      configSkeleton: {
        filename: 'k8s/statefulset-store.yaml',
        language: 'yaml',
        code: `apiVersion: v1
kind: Service
metadata:
  name: store
  namespace: w7-prod
spec:
  clusterIP: None
  selector: { app: store }
  ports: [{ name: app, port: 5432 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: store
  namespace: w7-prod
spec:
  serviceName: store
  replicas: 2
  selector: { matchLabels: { app: store } }
  template:
    metadata: { labels: { app: store } }
    spec:
      containers:
        - name: node
          image: busybox:1.36
          command: ["sh", "-c", "sleep 3600"]
          volumeMounts:
            - { name: data, mountPath: /data }
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests: { storage: 1Gi }`,
      },
      verificationChecks: [
        {
          command: 'kubectl get pods,pvc -n w7-prod -l app=store',
          expected: { vi: 'Thấy `store-0`, `store-1` gắn tương ứng với `data-store-0`, `data-store-1` (`STATUS=Bound`).', en: '`store-0`/`store-1` map deterministically to `data-store-0`/`data-store-1` in `Bound` state.' },
        },
        {
          command: 'kubectl exec -n w7-prod store-0 -- cat /data/state.txt',
          expected: { vi: 'Nội dung file mốc vẫn nguyên vẹn sau khi Pod `store-0` bị xóa và tạo lại.', en: 'Sentinel text persists intact after deleting and recreating `store-0`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao `store-1` không được tạo cho đến khi `store-0` đạt `Running/Ready`?', en: 'Why does `store-1` wait until `store-0` is `Running/Ready` before starting?' },
          answer: { vi: 'Mặc định `podManagementPolicy: OrderedReady` khởi tạo tuần tự từ `0 → N-1` để hỗ trợ election/replication an toàn.', en: 'Default `OrderedReady` policy starts Pods strictly from `0 → N-1` to keep primary/replica bootstrapping safe.' },
        },
        {
          question: { vi: 'Khi một worker node mang EBS volume `RWO` gặp sự cố cứng, tại sao Pod kẹt `Multi-Attach error`?', en: 'Why can a node failure leave a `ReadWriteOnce` Pod stuck in `Multi-Attach error`?' },
          answer: { vi: 'Cloud provider chưa detach ổ đĩa khỏi node chết; cần đợi kubelet/node lifecycle timeout hoặc force detach cẩn trọng (đảm bảo fencing để chống split-brain).', en: 'The cloud volume remains attached to the dead node until fenced/detached; forcing attach early risks filesystem corruption.' },
        },
      ],
      tools: ['do-tool-k8s-core'],
      hint: {
        vi: 'Phân giải thử `store-0.store.w7-prod.svc.cluster.local` từ Pod khác để cảm nhận sức mạnh của Headless Service.',
        en: 'Resolve `store-0.store.w7-prod.svc.cluster.local` from a peer Pod to verify deterministic per-ordinal DNS.',
      },
      edgeCases: [
        { vi: 'Mặc định `volumeClaimTemplates` dùng `reclaimPolicy: Delete` của StorageClass dev — xóa PVC sẽ xóa vĩnh viễn dữ liệu thật.', en: 'Dev StorageClasses often default to `Delete` reclaimPolicy — deleting the PVC wipes underlying storage.' },
        { vi: 'Backup PVC khi database đang ghi dở không có `fsfreeze`/WAL có thể tạo ra bản restore bị hỏng im lặng.', en: 'Raw block snapshots of busy databases without WAL archiving can silently corrupt backups.' },
        { vi: 'Không thể thu nhỏ dung lượng PVC đã cấp phát; chỉ hỗ trợ mở rộng (nếu `allowVolumeExpansion: true`).', en: 'Kubernetes PVCs cannot be shrunk in place; only expansion is supported when enabled by the StorageClass.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w7-helm-packaging',
      day: 3,
      title: 'Lab: Package & Lint a Reusable Helm Chart with Env Values',
      difficulty: 'Medium',
      pattern: 'Parameterized Packaging',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://helm.sh/docs/chart_template_guide/getting_started/',
      referenceSource: 'Helm Docs',
      objective: {
        vi: 'Xây dựng Helm chart cho dịch vụ web kèm `values-staging.yaml` và `values-prod.yaml`, kiểm tra bằng `helm lint` + `helm template`, cài đặt và rollback với `--atomic`.',
        en: 'Author a parameterized Helm chart with `values-staging.yaml` and `values-prod.yaml`, validate via `helm lint` and `helm template`, and test `--atomic` upgrades and rollbacks.',
      },
      environment: 'Helm v3.16 · kind v0.24 · kubectl',
      prerequisites: [
        { vi: 'Đã cài Helm v3 CLI (`helm version`).', en: 'Helm v3 CLI installed locally.' },
        { vi: 'Hiểu các manifest Deployment/Service/Ingress từ Tuần 6.', en: 'Familiar with Deployment/Service/Ingress manifests from Week 6.' },
      ],
      steps: [
        { vi: 'Chạy `helm create charts/webapp` và dọn template thừa; tách `values-staging.yaml` (1 replica) và `values-prod.yaml` (3 replica, limits chặt).', en: 'Scaffold `charts/webapp` and define `values-staging.yaml` (1 replica) plus `values-prod.yaml` (3 replicas, strict limits).' },
        { vi: 'Chèn annotation `checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}` để tự rollout khi config đổi.', en: 'Inject a `checksum/config` sha256 annotation into Pod template metadata so ConfigMap edits trigger rollouts.' },
        { vi: 'Chạy `helm lint charts/webapp -f charts/webapp/values-prod.yaml` và diff bản render giữa staging với prod.', en: 'Run `helm lint` and compare rendered YAML between staging and prod value files.' },
        { vi: 'Cài bằng `helm upgrade --install --atomic --timeout 2m`, sau đó thử nâng tag sai để thấy `--atomic` tự rollback.', en: 'Install via `helm upgrade --install --atomic`, then push a bad tag to watch `--atomic` auto-rollback.' },
      ],
      configSkeleton: {
        filename: 'charts/webapp/values-prod.yaml',
        language: 'yaml',
        code: `replicaCount: 3
image:
  repository: ghcr.io/org/webapp
  tag: "1.4.2"          # pin immutable SemVer tag or digest
  pullPolicy: IfNotPresent
resources:
  requests:
    cpu: 200m
    memory: 256Mi
  limits:
    memory: 256Mi
autoscaling:
  enabled: true
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 65
pdb:
  enabled: true
  minAvailable: 2`,
      },
      verificationChecks: [
        {
          command: 'helm lint charts/webapp -f charts/webapp/values-prod.yaml',
          expected: { vi: '`1 chart(s) linted, 0 chart(s) failed`.', en: 'Reports `1 chart(s) linted, 0 chart(s) failed`.' },
        },
        {
          command: 'helm template webapp charts/webapp -f charts/webapp/values-prod.yaml | grep -E "kind:|replicas:|tag:"',
          expected: { vi: 'Render sạch đủ `Deployment`/`Service`/`PDB`/`HPA`, `image.tag` được quote chuỗi `"1.4.2"`.', en: 'Renders valid `Deployment`/`Service`/`PDB`/`HPA` with properly quoted image tag.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao đặt `tag: 1.4` (không dấu ngoặc kép) đôi khi khiến YAML lỗi kiểu float?', en: 'Why can an unquoted Helm `tag: 1.4` or `123456` cause template failures?' },
          answer: { vi: 'YAML parser ép thành số `float`/`int` hoặc scientific notation (`1e+07`), khiến K8s từ chối trường `image`. Luôn quote chuỗi hoặc dùng `| quote` trong template.', en: 'YAML parses bare numerics as floats/ints or scientific notation, failing schema validation. Always quote string values or pipe `| quote`.' },
        },
        {
          question: { vi: 'Khác nhau giữa `helm template` và `helm upgrade --dry-run=server`?', en: 'What does `helm upgrade --dry-run=server` catch that `helm template` misses?' },
          answer: { vi: '`helm template` chỉ chạy local không chạm cluster; `--dry-run=server` xác thực thực sự với API server, Admission Controllers và CRD schema.', en: '`helm template` runs purely offline; `--dry-run=server` validates against live API schemas, CRDs, and admission webhooks.' },
        },
      ],
      tools: ['do-tool-helm-gitops', 'do-tool-k8s-core'],
      hint: {
        vi: 'Thêm file `values.schema.json` để chặn thiếu biến hoặc nhập sai kiểu dữ liệu ngay lúc `helm lint`.',
        en: 'Add a `values.schema.json` file to catch typos and invalid types right inside `helm lint`.',
      },
      edgeCases: [
        { vi: 'Một lần `helm upgrade` fail nhưng không có `--atomic` có thể kẹt release ở trạng thái `pending-upgrade`.', en: 'Failed upgrades without `--atomic` can strand a release in `pending-upgrade`.' },
        { vi: 'Quên `indent`/`nindent` đúng số khoảng trắng khi render block `resources` làm gãy cú pháp YAML.', en: 'Wrong `nindent` spacing produces subtle YAML structure bugs only visible via `helm template`.' },
        { vi: 'Helm hook `pre-upgrade` chạy migration không idempotent có thể phá dữ liệu khi retry rollback.', en: 'Non-idempotent `pre-upgrade` migration hooks can corrupt state during retries or rollbacks.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w7-argocd-reconciliation',
      day: 4,
      title: 'Lab: Argo CD GitOps Sync, Drift Detection & Safe Pruning',
      difficulty: 'Medium',
      pattern: 'Pull-Based GitOps',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/',
      referenceSource: 'Argo CD Docs',
      objective: {
        vi: 'Cài Argo CD lên `kind`, khai báo một `Application` trỏ vào repo GitOps chứa Helm chart, chứng minh phát hiện drift tức thời và hành vi `selfHeal` vs `prune: false`.',
        en: 'Install Argo CD on `kind`, register a GitOps `Application` tracking a Helm chart, and observe drift detection alongside `selfHeal: true` and `prune: false` behavior.',
      },
      environment: 'kind v0.24 · Argo CD v2.13 · argocd CLI',
      prerequisites: [
        { vi: 'Có một repo Git HTTPS public/token (hoặc local Git server) chứa thư mục `charts/webapp`.', en: 'Accessible Git repository containing `charts/webapp`.' },
        { vi: 'Hiểu quy tắc branch protection & commit SHA từ Tuần 3.', en: 'Comfortable with Git branches, PRs, and `git revert` from Week 3.' },
      ],
      steps: [
        { vi: 'Cài Argo CD vào namespace `argocd` bằng manifest stable và port-forward giao diện/CLI.', en: 'Install Argo CD into namespace `argocd` and connect via port-forward and `argocd` CLI.' },
        { vi: 'Apply manifest `Application` với `selfHeal: true`, `prune: false`, `allowEmpty: false`.', en: 'Apply the `Application` CRD configured with `selfHeal: true`, `prune: false`, and `allowEmpty: false`.' },
        { vi: 'Cố ý chạy `kubectl scale deploy/webapp -n w7-prod --replicas=5` để tạo drift và quan sát Argo CD báo `OutOfSync` rồi tự đưa về `3`.', en: 'Run `kubectl scale --replicas=5` to inject manual drift and watch Argo CD mark `OutOfSync` then self-heal back to `3`.' },
        { vi: 'Kiểm tra `argocd app diff` khi mở thay đổi trên nhánh test trước khi merge vào `main`.', en: 'Preview upcoming changes with `argocd app diff` before promoting to `main`.' },
      ],
      configSkeleton: {
        filename: 'gitops/webapp-application.yaml',
        language: 'yaml',
        code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: webapp-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/org/platform-gitops.git
    targetRevision: main
    path: charts/webapp
    helm:
      releaseName: webapp
      valueFiles:
        - values.yaml
        - values-prod.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: w7-prod
  syncPolicy:
    automated:
      selfHeal: true
      prune: false
      allowEmpty: false
    syncOptions:
      - ServerSideApply=true`,
      },
      verificationChecks: [
        {
          command: 'kubectl get applications -n argocd',
          expected: { vi: '`SYNC STATUS=Synced` và `HEALTH STATUS=Healthy`.', en: 'Reports `SYNC STATUS=Synced` and `HEALTH STATUS=Healthy`.' },
        },
        {
          command: 'argocd app diff webapp-prod --local charts/webapp',
          expected: { vi: 'Không trả sai lệch (exit 0) khi live cluster khớp hoàn toàn với Git.', en: 'Returns clean diff (exit 0) once live state matches Git.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Khi sửa giá trị trong Git nhưng Argo CD mất tới 3 phút mới thấy, làm sao tăng tốc có kiểm soát?', en: 'Why does Argo CD take up to 3 minutes to notice a new commit by default?' },
          answer: { vi: 'Mặc định chu kỳ poll là `180s`. Có thể cấu hình GitHub webhook đẩy tới Argo CD để đồng bộ tức thì mà không tăng tải API rate limit.', en: 'The default reconciliation poll is `180s`. Wire a Git webhook to Argo CD for instant syncs without polling storms.' },
        },
        {
          question: { vi: 'Tại sao `argocd app delete` không xóa sạch resource nếu thiếu finalizer?', en: 'Why does deleting an Argo CD `Application` leave workloads orphaned when the finalizer is absent?' },
          answer: { vi: 'Không có `resources-finalizer.argocd.argoproj.io`, Argo CD chỉ xóa bản ghi `Application` chứ không cascade xóa Deployment/Service — thực ra lại là lựa chọn an toàn cho prod!', en: 'Without the finalizer, deletion removes only the `Application` object (non-cascading) — often safer for protecting production workloads!' },
        },
      ],
      tools: ['do-tool-helm-gitops', 'do-tool-git'],
      hint: {
        vi: 'Tránh trỏ `targetRevision: HEAD` vô danh trên multi-env — pin theo branch môi trường (`main`) hoặc release tag cố định.',
        en: 'Pin `targetRevision` explicitly to a protected branch (`main`) or release tag instead of floating dev branches.',
      },
      edgeCases: [
        { vi: 'Tài nguyên có annotation `Prune=false` sẽ hiện trạng thái `OutOfSync` sau khi xóa khỏi Git nhưng dữ liệu được bảo vệ.', en: 'Objects annotated `Prune=false` stay alive and appear `OutOfSync` until manually retired.' },
        { vi: 'Argo CD đồng bộ Secret thường sẽ lưu plaintext trong etcd nếu không dùng ESO/Sealed Secrets/Vault.', en: 'Never commit plaintext Secrets to the GitOps repo — pair Argo CD with External Secrets Operator or SOPS.' },
        { vi: 'Quên `allowEmpty: false` mở cửa cho thảm họa xóa trắng cluster nếu một commit vô tình render thư mục rỗng.', en: 'Leaving `allowEmpty: true` risks wiping an entire namespace when a misconfigured path renders zero manifests.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w7-stuck-rollout-pdb',
      day: 5,
      title: 'Incident: Debug Stuck Rollout, Failing PDB & OutOfSync Loop',
      difficulty: 'Hard',
      pattern: 'Disruption Resilience',
      exerciseType: 'incident',
      timeboxMinutes: 35,
      referenceUrl: 'https://kubernetes.io/docs/tasks/run-application/configure-pdb/',
      referenceSource: 'Kubernetes Docs',
      objective: {
        vi: 'Tái hiện và xử lý sự cố kép: lệnh `kubectl drain` treo cứng vì `PDB` sai (`minAvailable: 100%`) và một Deployment bị kẹt `ProgressDeadlineExceeded` trong khi Argo CD cứ báo `Degraded`.',
        en: 'Reproduce and resolve a compound incident: a wedged `kubectl drain` blocked by `PDB minAvailable: 100%` alongside a Deployment stalled in `ProgressDeadlineExceeded` and `Degraded` in Argo CD.',
      },
      environment: 'kind (2+ workers) · kubectl · Argo CD (optional)',
      prerequisites: [
        { vi: 'Hiểu `PDB`, `RollingUpdate` và `argocd` Sync/Health status.', en: 'Completed Days 0 and 4 labs on PDBs and Argo CD.' },
        { vi: 'Nắm quy trình kiểm tra events + `describe` trước khi chỉnh sửa.', en: 'Habit of reading events and `describe` output before mutating state.' },
      ],
      steps: [
        { vi: 'Áp dụng manifest lỗi có `minAvailable: 100%` (`allowedDisruptions: 0`) và chạy `kubectl drain` để tái hiện cảnh báo nghẽn.', en: 'Apply the misconfigured `PDB` (`minAvailable: 100%`) and observe `kubectl drain` stall with `allowedDisruptions: 0`.' },
        { vi: 'Kiểm tra `kubectl get pdb -n w7-prod`, `describe deploy` và events để xác định hai nguyên nhân gốc tách biệt.', en: 'Inspect `kubectl get pdb`, `describe deploy`, and events to isolate the two distinct root causes.' },
        { vi: 'Sửa PDB thành `maxUnavailable: 1` (hoặc `minAvailable: "67%"` với `replicas: 3`) và loại bỏ lỗi readiness của rollout.', en: 'Fix the PDB to `maxUnavailable: 1` (with `replicas >= 2`) and resolve the blocked rollout revision.' },
        { vi: 'Xác nhận `drain` hoàn tất sạch, `uncordon` lại node và toàn bộ replica đạt `Ready`.', en: 'Verify `drain` completes cleanly, `uncordon` the node, and confirm all replicas are `Ready`.' },
      ],
      configSkeleton: {
        filename: 'k8s/incident-pdb-rollout.yaml',
        language: 'yaml',
        code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: payments-pdb
  namespace: w7-prod
spec:
  minAvailable: "100%"   # BUG: blocks every voluntary eviction/drain!
  selector:
    matchLabels: { app: payments }
---
# Fix direction: set replicas >= 3 and maxUnavailable: 1 (or minAvailable: "67%")
# Never leave allowedDisruptions == 0 in steady state!`,
      },
      verificationChecks: [
        {
          command: 'kubectl get pdb payments-pdb -n w7-prod -o jsonpath="{.status.disruptionsAllowed}{\'\\n\'}"',
          expected: { vi: 'Trước sửa trả về `0`; sau sửa trả về `>= 1`.', en: 'Returns `0` while broken and `>= 1` after the fix.' },
        },
        {
          command: 'kubectl get nodes',
          expected: { vi: 'Node drain thành công không treo, rồi sau `uncordon` quay về `Ready` (không còn `SchedulingDisabled`).', en: 'Node drains without stalling and returns cleanly to `Ready` after `uncordon`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao tuyệt đối không dùng `--disable-eviction` để "cố ép" `kubectl drain` qua PDB?', en: 'Why should operators resist bypassing PDBs with `--disable-eviction` during routine maintenance?' },
          answer: { vi: '`--disable-eviction` bỏ qua Eviction API và xóa thô bạo mọi Pod cùng lúc, có thể giết sạch 100% dịch vụ đang phục vụ khách.', en: '`--disable-eviction` bypasses disruption budgets entirely and can terminate every live replica simultaneously.' },
        },
        {
          question: { vi: 'Một `OutOfSync` loop do CRD mutating webhook tự thêm field mặc định phải xử lý sao?', en: 'How do you fix persistent Argo CD `OutOfSync` caused by webhooks injecting default fields?' },
          answer: { vi: 'Bật `ServerSideApply=true` hoặc khai báo `ignoreDifferences` đúng jsonPointer cho field do controller quản lý.', en: 'Enable `ServerSideApply=true` or add narrow `ignoreDifferences` rules for controller-managed fields.' },
        },
      ],
      tools: ['do-tool-k8s-core', 'do-tool-helm-gitops'],
      hint: {
        vi: 'Kiểm tra cột `ALLOWED DISRUPTIONS` của mọi PDB hàng tuần (hoặc đặt alert Prometheus `kube_poddisruptionbudget_status_pod_disruptions_allowed == 0`).',
        en: 'Alert proactively whenever a steady-state PDB reports `disruptionsAllowed == 0` so cluster upgrades never surprise on-call.',
      },
      edgeCases: [
        { vi: 'Hai PDB khác nhau cùng khớp 1 bộ Pod label sẽ khiến eviction fail hoàn toàn (tránh chồng selector).', en: 'Overlapping PDB selectors matching the same Pods reject voluntary evictions outright.' },
        { vi: 'Rollout bị kẹt do `maxSurge: 1` nhưng node hết tài nguyên để xếp Pod surge mới.', en: 'Tight clusters with zero headroom deadlock `maxSurge: 1, maxUnavailable: 0` rollouts in `Pending`.' },
        { vi: 'Dịch vụ `Job`/cron chạy lâu có selector dính nhầm PDB của Deployment gây kẹt nâng cấp node.', en: 'Accidentally matching batch Job Pods inside a Deployment PDB stalls node drains indefinitely.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w7-helm-argocd-pipeline',
      day: 6,
      title: 'Lab: End-to-End Helm Chart + Argo CD Sync & Git-Revert Rollback',
      difficulty: 'Hard',
      pattern: 'Pull-Based GitOps',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://argo-cd.readthedocs.io/en/stable/getting_started/',
      referenceSource: 'Argo CD Docs',
      objective: {
        vi: 'Đóng gói trọn bộ app production (Deployment + Service + HPA + PDB + NetworkPolicy) thành Helm chart, đồng bộ qua Argo CD, phát hành tag lỗi rồi hoàn tác chuẩn GitOps bằng `git revert`.',
        en: 'Package a production stack (Deployment, Service, HPA, PDB, NetworkPolicy) as a Helm chart, sync via Argo CD, push a bad tag, and roll back cleanly via `git revert`.',
      },
      environment: 'kind · Calico/Cilium · Helm v3 · Argo CD · Git',
      prerequisites: [
        { vi: 'Hoàn thành các bài W7 Ngày 0–4 (`charts/webapp` và Argo CD đã hoạt động).', en: 'Completed W7 Days 0–4 with `charts/webapp` and Argo CD running.' },
        { vi: 'Sẵn sàng 1 nhánh Git để đẩy commit phát hành và commit `git revert`.', en: 'Writable GitOps repository branch for release and revert commits.' },
      ],
      steps: [
        { vi: 'Hoàn thiện Helm chart gồm Deployment (không hardcode `replicas` khi `autoscaling.enabled`), Service, HPA, PDB (`maxUnavailable: 1`), và NetworkPolicy cho DNS + Ingress.', en: 'Bundle Deployment (omitting `replicas` when HPA is on), Service, HPA, PDB (`maxUnavailable: 1`), and DNS/Ingress NetworkPolicies.' },
        { vi: 'Chạy `helm lint` + `helm template` kiểm tra zero lỗi trước khi push commit v1 lên GitOps repo và xác nhận Argo CD `Synced/Healthy`.', en: 'Gate with `helm lint` and `helm template`, push v1 to Git, and verify Argo CD reports `Synced/Healthy`.' },
        { vi: 'Push commit v2 chứa image tag lỗi; quan sát rollout giữ Pod v1 sống nhờ `maxUnavailable: 0` và Argo CD chuyển sang `Progressing`/`Degraded`.', en: 'Push a broken v2 image tag; confirm v1 Pods stay up while Argo CD signals `Progressing`/`Degraded`.' },
        { vi: 'Chạy `git revert HEAD` + push để Argo CD tự phục hồi về v1 sạch mà không chạm một lệnh `kubectl edit` hay `helm rollback` nào.', en: 'Run `git revert HEAD` and push so Argo CD restores healthy v1 automatically with zero manual cluster edits.' },
      ],
      configSkeleton: {
        filename: 'charts/webapp/templates/deployment.yaml',
        language: 'yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "webapp.fullname" . }}
spec:
  {{- if not .Values.autoscaling.enabled }}
  replicas: {{ .Values.replicaCount }}
  {{- end }}
  progressDeadlineSeconds: 60
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  selector:
    matchLabels:
      app.kubernetes.io/name: {{ include "webapp.name" . }}
  template:
    metadata:
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
      labels:
        app.kubernetes.io/name: {{ include "webapp.name" . }}
    spec:
      automountServiceAccountToken: false
      containers:
        - name: webapp
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          resources:
            {{- toYaml .Values.resources | nindent 12 }}`,
      },
      verificationChecks: [
        {
          command: 'git log --oneline -n 3 && argocd app get webapp-prod --refresh',
          expected: { vi: 'Thấy rõ 3 commit (`v1` → `bad v2` → `Revert "bad v2"`) và Argo CD báo `Synced/Healthy` ở commit revert.', en: 'Git shows `v1` → `bad v2` → `Revert "bad v2"` and Argo CD settles back at `Synced/Healthy`.' },
        },
        {
          command: 'helm lint charts/webapp -f charts/webapp/values-prod.yaml && kubectl get hpa,pdb,netpol -n w7-prod',
          expected: { vi: 'Lint đạt 0 lỗi; đủ HPA, PDB (`ALLOWED DISRUPTIONS >= 1`) và NetworkPolicy hoạt động trong `w7-prod`.', en: 'Zero lint errors; HPA, PDB (`disruptionsAllowed >= 1`), and NetworkPolicies all active in `w7-prod`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao sau khi `git revert`, Deployment đôi khi vẫn để lại Pod lỗi của v2 thêm vài giây?', en: 'Why might the failed v2 Pod linger briefly after pushing the `git revert` commit?' },
          answer: { vi: 'Argo CD cần hoàn tất reconcile (poll hoặc webhook), tạo lại template v1 rồi `RollingUpdate` mới scale ReplicaSet v2 về `0`.', en: 'Argo CD must reconcile the revert commit and drive the Deployment controller to scale the failed v2 ReplicaSet down to `0`.' },
        },
        {
          question: { vi: 'Khi dùng Helm chart công cộng (third-party), làm sao nâng cấp an toàn mà không bị drift ngoài ý muốn?', en: 'How do you pin and upgrade third-party Helm charts safely in GitOps?' },
          answer: { vi: 'Ghi rõ `targetRevision` theo đúng version (vd `7.2.4`, cấm `latest` hoặc `*`) và vendor/review diff qua PR (`helm template`).', en: 'Pin exact SemVer `targetRevision` values in `Application` specs and diff rendered manifests inside PRs before merging.' },
        },
      ],
      tools: ['do-tool-helm-gitops', 'do-tool-k8s-core', 'do-tool-git'],
      hint: {
        vi: 'Giữ commit rollback nhỏ nhất có thể (`git revert` duy nhất commit lỗi) và chạy lại `argocd app wait` trong checklist xác nhận.',
        en: 'Keep rollbacks surgical with a single `git revert` and verify steady state via `argocd app wait`.',
      },
      edgeCases: [
        { vi: 'Để `revisionHistoryLimit` quá thấp (`0`) làm mất dấu vết các ReplicaSet cũ khi điều tra postmortem.', en: 'Setting `revisionHistoryLimit: 0` erases ReplicaSet evidence needed during incident reviews.' },
        { vi: 'Chỉnh sửa `values-prod.yaml` không chạy `helm template` trên CI dễ làm lộ indentation bug khi merge vào `main`.', en: 'Skipping `helm template` in PR CI lets subtle YAML indentation errors reach production sync.' },
        { vi: 'Trong môi trường thực tế, đừng để Argo CD tự động kéo mọi nhánh dev; hạn chế qua `AppProject` whitelist repo/namespace.', en: 'Restrict which repos and namespaces each Argo CD `AppProject` may sync to limit blast radius.' },
      ],
    },
  ],
});
