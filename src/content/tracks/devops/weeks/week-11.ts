import { defineWeek, type LabLesson } from '@/content/schema';

export const week11 = defineWeek<LabLesson>({
  week: 11,
  phase: 3,
  title: {
    vi: 'Kiến trúc AWS Cloud, IAM Quyền tối thiểu & FinOps',
    en: 'AWS Cloud Architecture, IAM & FinOps',
  },
  subtitle: {
    vi: 'Thiết kế mạng VPC Multi-AZ, phân quyền IAM theo nguyên tắc quyền tối thiểu, vận hành compute/storage bền vững và kiểm soát chi phí egress/NAT.',
    en: 'Design Multi-AZ VPC networks, enforce least-privilege IAM, operate resilient compute and storage tiers, and guardrails cloud egress spend.',
  },
  shortLabel: {
    vi: 'AWS, IAM & FinOps',
    en: 'AWS, IAM & FinOps',
  },
  topicKey: 'IaC & Cloud',
  lessonTopic: 'AWS, IAM & FinOps',
  focusPatterns: ['Least-Privilege IAM', 'Multi-AZ VPC Isolation', 'Storage Durability & Encryption', 'FinOps Guardrails'],
  prerequisites: [2, 9, 10],
  mindmap: { cx: 380, y: 736 },
  resourceIds: [
    'do-aws-iam',
    'do-aws-vpc',
    'do-aws-eks',
    'do-aws-well-architected',
    'do-finops-framework',
    'do-terraform-docs',
  ],
  capsule: {
    title: {
      vi: 'Postmortem: Hóa đơn NAT Gateway & Egress tăng vọt gấp 12 lần sau một đợt backfill ảnh',
      en: 'Postmortem: 12× NAT Gateway & Egress Bill Spike After a Batch Backfill',
    },
    category: 'Postmortem',
    durationMinutes: 25,
    keyPoints: [
      {
        vi: 'Một worker ECS trong private subnet tải 180 TB ảnh từ S3 qua public endpoint; do thiếu Gateway VPC Endpoint, toàn bộ lưu lượng bị tính phí ~$0.045/GB xử lý qua NAT Gateway.',
        en: 'An ECS backfill worker inside private subnets pulled 180 TB from S3 over the public endpoint; without a Gateway VPC Endpoint, every byte incurred ~$0.045/GB NAT processing charges.',
      },
      {
        vi: 'Thiếu AWS Budget anomaly alert và tagging `team`/`service`/`env` khiến hóa đơn $8,100 chạy âm thầm suốt 11 ngày mới bị phát hiện vào kỳ chốt tháng.',
        en: 'Missing cost-anomaly alerts and `team`/`service`/`env` tags allowed $8,100 in avoidable NAT charges to accumulate silently for 11 days.',
      },
      {
        vi: 'Khắc phục triệt để trong 20 phút: thêm S3 & DynamoDB Gateway VPC Endpoints ($0/GB), ghim VPC route table qua Terraform, và đặt alert ngân sách theo % dự báo ngày.',
        en: 'Permanent remediation took 20 minutes: deploy free S3 and DynamoDB Gateway VPC Endpoints via Terraform and wire daily forecasted AWS Budgets alerts.',
      },
      {
        vi: 'Mọi tài nguyên tạo ra băng thông liên AZ hoặc đi qua NAT đều cần kiểm tra bằng VPC Flow Logs và Cost Explorer định kỳ hàng tuần.',
        en: 'Review cross-AZ transfer and NAT Gateway top talkers weekly using VPC Flow Logs and AWS Cost Explorer before batch jobs scale.',
      },
    ],
    interviewPrompt: {
      vi: 'Hóa đơn AWS tháng này tăng vọt 40% dù lưu lượng người dùng không đổi. Bạn khoanh vùng nguyên nhân bằng những công cụ nào và thiết kế guardrails để không tái diễn?',
      en: 'Your AWS bill jumped 40% month-over-month despite flat user traffic. Which tools isolate the root cause, and what preventive guardrails do you ship?',
    },
    resourceIds: ['do-aws-vpc', 'do-finops-framework', 'do-aws-well-architected'],
  },
  theory: {
    readMinutes: 22,
    diagramKey: 'do-aws-vpc-iam',
    mentalModel: {
      vi: 'Kiến trúc AWS production xoay quanh 4 trục độc lập: (1) **Danh tính (IAM)** dùng role ngắn hạn thay vì access key tĩnh, đặt quyền theo explicit Allow nhỏ nhất và giới hạn bởi permission boundary; (2) **Cô lập mạng (VPC Multi-AZ)** tách public subnet (chỉ chứa ALB/NAT) khỏi private subnet (app/ECS/EKS) và isolated subnet (RDS); (3) **Độ bền dữ liệu (Storage)** ghép mã hóa KMS, lifecycle policy và backup tự động đa AZ; (4) **Chi phí (FinOps)** theo chu trình Inform → Optimize → Operate để chặn rò rỉ NAT, cross-AZ và ổ đĩa mồ côi.',
      en: 'Production AWS architecture rests on four pillars: (1) **Identity (IAM)** favors short-lived assumed roles, narrow explicit Allows, and permission boundaries over static access keys; (2) **Network isolation (Multi-AZ VPC)** separates public subnets (ALB/NAT only) from private app subnets and isolated DB subnets; (3) **Data durability** pairs KMS encryption, S3 lifecycle tiers, and Multi-AZ automated backups; (4) **FinOps** runs Inform → Optimize → Operate to catch NAT, cross-AZ, and orphan-volume waste early.',
    },
    analogy: {
      vi: 'Hãy xem VPC như một tòa nhà văn phòng hiện đại: sảnh lễ tân ngoài cửa là Public Subnet (ALB), các tầng làm việc có thẻ từ là Private Subnet (ECS/EC2), két sắt dưới hầm không nối cửa sổ ra phố là Isolated Subnet (RDS), thang máy nội bộ miễn phí đi thẳng vào kho lưu trữ là Gateway Endpoint (S3), còn trạm bảo vệ kiểm tra thẻ nhân viên theo đúng phòng ban là IAM Role.',
      en: 'Think of a VPC as a secure office tower: the street lobby is the Public Subnet (ALB), badge-locked floors are Private Subnets (ECS/EC2), the windowless basement vault is the Isolated Subnet (RDS), the private cargo chute straight to the warehouse is an S3 Gateway Endpoint, and the badge desk granting department-only access is an IAM Role.',
    },
    diagramCaption: {
      vi: 'VPC trải trên 2 AZ: Public Subnet đặt ALB và NAT Gateway nối IGW; Private Subnet chạy ECS/EC2 nhận traffic nội bộ qua Security Group và đi S3 trực tiếp qua Gateway Endpoint; Isolated Subnet giữ RDS Multi-AZ không có route ra internet.',
      en: 'Multi-AZ VPC layout: public subnets host ALB and NAT Gateways attached to the IGW; private app subnets accept only ALB-sourced SG traffic and bypass NAT for S3 via a Gateway Endpoint; isolated subnets keep Multi-AZ RDS unreachable from the internet.',
    },
    whenToUse: [
      {
        signal: {
          vi: 'CI/CD, EC2 hoặc Pod cần gọi S3, SQS, DynamoDB hoặc ECR',
          en: 'CI/CD, EC2, or Pods need access to S3, SQS, DynamoDB, or ECR',
        },
        pattern: 'IAM Role + Trust Policy + AssumeRole',
        complexity: 'Short-lived STS creds',
        why: {
          vi: 'Loại bỏ hoàn toàn access key dài hạn dễ rò rỉ trong Git hoặc biến môi trường.',
          en: 'Eliminates long-lived static access keys that leak through repositories or env dumps.',
        },
      },
      {
        signal: {
          vi: 'Cần triển khai web API + DB chịu lỗi mất cả một trung tâm dữ liệu',
          en: 'Deploying web APIs and databases that must survive an AZ outage',
        },
        pattern: 'Multi-AZ 3-Tier VPC + ALB + RDS Multi-AZ',
        complexity: '2–3 AZs · RPO≈0',
        why: {
          vi: 'Tách failure domain ở mọi tầng và chặn RDS lộ public IP ra internet.',
          en: 'Isolates failure domains across tiers while guaranteeing RDS never holds a public IP.',
        },
      },
      {
        signal: {
          vi: 'Private subnet phát sinh hóa đơn NAT cao do kéo image ECR hoặc object S3',
          en: 'Private subnets show steep NAT charges pulling ECR images or S3 blobs',
        },
        pattern: 'Gateway & Interface VPC Endpoints',
        complexity: '$0/GB for S3/DDB',
        why: {
          vi: 'Giữ traffic trong mạng trục AWS, giảm chi phí xử lý NAT và thu hẹp đường ra ngoài.',
          en: 'Keeps traffic on the AWS backbone, eliminating per-GB NAT fees and shrinking egress surface.',
        },
      },
      {
        signal: {
          vi: 'Nhiều team chung tài khoản hoặc tăng chi phí bất thường theo tháng',
          en: 'Multiple teams share cloud spend or monthly invoices drift unexpectedly',
        },
        pattern: 'Mandatory Tagging + AWS Budgets + Anomaly Detection',
        complexity: 'Inform → Optimize → Operate',
        why: {
          vi: 'Gắn rõ chủ sở hữu từng đồng chi phí và kích hoạt cảnh báo sớm trước khi chốt hóa đơn.',
          en: 'Attributes every dollar to an owner/service and pages on forecasted overruns mid-month.',
        },
      },
    ],
    coreTemplate: {
      title: {
        vi: 'Mô hình Đánh giá Chính sách IAM & Mạng VPC AWS',
        en: 'AWS IAM Evaluation & VPC Packet-Path Reference',
      },
      code: `# === IAM POLICY EVALUATION ORDER ===
# 1. Explicit DENY anywhere (SCP / Boundary / Identity / Resource policy) -> DENY
# 2. AWS Organizations SCP must ALLOW (if member account)
# 3. IAM Permission Boundary must ALLOW (if attached)
# 4. Identity-based OR Resource-based policy must ALLOW -> ALLOW
# 5. Otherwise -> IMPLICIT DENY
#
# === PRIVATE SUBNET OUTBOUND DEBUG PATH ===
# Instance SG (egress allow?)
#   -> Subnet NACL (outbound + ephemeral 1024-65535 inbound allow?)
#   -> Route Table (0.0.0.0/0 -> nat-xxx | pl-xxx -> vpce-xxx)
#   -> NAT Gateway (in PUBLIC subnet with 0.0.0.0/0 -> igw-xxx & free Elastic IP)
#   -> Public Subnet NACL (allow return traffic) -> Internet Gateway
#
# === FINOPS QUICK CHECKS ===
# - S3/DynamoDB traffic -> Gateway Endpoint ($0/GB)
# - Unattached gp2/gp3 EBS volumes -> snapshot & delete
# - gp2 -> gp3 migration (20% cheaper, baseline 3000 IOPS)
# - S3 Lifecycle: Standard -> IA (30d) -> Glacier (90d) -> Expire old versions`,
    },
    dryRun: {
      input: 'Scenario: "ECS task in private subnet 10.0.11.0/24 times out fetching s3://corp-artifacts/app.tar.gz"',
      steps: [
        {
          vi: 'Chạy `aws sts get-caller-identity` và kiểm tra IAM Task Role có `s3:GetObject` trên ARN bucket chính xác (không phải `/*` thiếu prefix hay explicit Deny từ SCP).',
          en: 'Verify task role permissions for `s3:GetObject` on the exact bucket/prefix ARN and confirm no SCP or bucket policy enforces an explicit Deny.',
        },
        {
          vi: 'Kiểm tra Route Table gắn với `10.0.11.0/24`: nếu không có Gateway Endpoint (`pl-xxxx -> vpce-xxxx`) lẫn route `0.0.0.0/0 -> nat-xxxx`, gói tin rơi ngay trong VPC.',
          en: 'Inspect the route table attached to `10.0.11.0/24`: missing both a Gateway Endpoint (`pl-xxxx -> vpce-xxxx`) and a NAT default route drops outbound traffic immediately.',
        },
        {
          vi: 'Soi Security Group (egress TCP 443) và NACL stateless: nhớ mở cổng tạm `1024-65535` chiều inbound cho gói tin phản hồi TLS.',
          en: 'Check SG egress (TCP 443) and stateless NACL rules: confirm ephemeral return ports `1024-65535` are allowed inbound.',
        },
        {
          vi: 'Thêm S3 Gateway Endpoint vào Terraform route table của các private subnet → `curl` thông trong < 15 ms và triệt tiêu hoàn toàn phí NAT.',
          en: 'Attach an S3 Gateway Endpoint to all private route tables in Terraform → object downloads succeed in < 15 ms with zero NAT data-processing fees.',
        },
      ],
      output: 'Private subnet reaches S3 via AWS backbone (0 NAT cost, SG/NACL verified)',
    },
    pitfalls: [
      {
        vi: 'Dùng `Action: "*"` và `Resource: "*"` cho role CI/CD hay app để "cho nhanh", khiến 1 lỗ hổng SSRF đủ chiếm toàn bộ account AWS.',
        en: 'Shipping wildcard `Action: "*"` / `Resource: "*"` policies turns a single SSRF bug into full AWS account compromise.',
      },
      {
        vi: 'Quên rằng NACL là **stateless**: chỉ mở port 443 inbound/outbound mà quên mở ephemeral ports `1024-65535` cho gói phản hồi.',
        en: 'Forgetting NACLs are **stateless**: allowing port 443 without ephemeral return ports `1024-65535` silently breaks every TLS response.',
      },
      {
        vi: 'Đặt nhầm cả 2 instance NAT Gateway vào 1 AZ duy nhất hoặc chỉ có 1 NAT Gateway chung cho 3 AZ — vừa tạo SPOF vừa tốn phí data transfer liên AZ.',
        en: 'Running a single NAT Gateway across 3 AZs creates both an AZ SPOF and avoidable cross-AZ transfer charges.',
      },
      {
        vi: 'Bật S3 bucket công khai, bỏ quên EBS unencrypted hoặc quên S3 Lifecycle khiến dữ liệu log/version cũ phình to vô hạn.',
        en: 'Leaving S3 Block Public Access off, unencrypted EBS volumes, or missing lifecycle policies lets storage risk and spend compound silently.',
      },
    ],
    deepDiveSections: [
      {
        id: 'do-w11-iam-eval',
        title: {
          vi: 'Logic Đánh giá IAM, Trust Policy & Permission Boundary',
          en: 'IAM Policy Evaluation, Trust Policies & Permission Boundaries',
        },
        explanation: {
          vi: 'Trong AWS IAM, một request chỉ được phép khi không có bất kỳ explicit Deny nào và có ít nhất một explicit Allow ở giao điểm của identity policy, permission boundary, session policy và Organizations SCP. Tách biệt rạch ròi giữa Trust Policy (ai được quyền assume role) và Permission Policy (role đó được làm gì) giúp khóa chặt rủi ro lateral movement.',
          en: 'AWS IAM allows a request only when zero explicit Denies match and at least one Allow survives the intersection of identity policies, permission boundaries, session policies, and Organizations SCPs. Separating trust policies (who can assume) from permission policies (what the role can call) limits lateral movement.',
        },
        bullets: [
          {
            vi: 'Luôn dùng `aws:SourceAccount` và `aws:SourceArn` (hoặc `ExternalId` cho bên thứ ba) để chặn lỗ hổng confused deputy.',
            en: 'Scope trust policies with `aws:SourceAccount` and `aws:SourceArn` (or `ExternalId` for third parties) to block confused-deputy abuse.',
          },
          {
            vi: 'Ưu tiên **IAM Identity Center (SSO)** + role theo phiên thay vì phát hành IAM user có access key vĩnh viễn.',
            en: 'Use **IAM Identity Center (SSO)** and short-lived session roles rather than issuing static IAM user access keys.',
          },
          {
            vi: 'Áp Permission Boundary cho role do developer tự tạo để chặn leo thang đặc quyền (`iam:AttachRolePolicy` lên admin).',
            en: 'Attach permission boundaries to developer-managed roles to prevent self-escalation via `iam:AttachRolePolicy`.',
          },
        ],
        keyInsight: {
          vi: 'Permission Boundary không cấp quyền mới — nó chỉ đặt "trần quyền tối đa" mà một IAM principal không bao giờ vượt qua được.',
          en: 'A permission boundary never grants access; it strictly caps the maximum ceiling an IAM principal can ever exercise.',
        },
      },
      {
        id: 'do-w11-vpc-routing',
        title: {
          vi: 'VPC Multi-AZ: Route Table, Security Group, NACL & Endpoints',
          en: 'Multi-AZ VPC: Route Tables, Security Groups, NACLs & Endpoints',
        },
        explanation: {
          vi: 'Mạng AWS production phải đặt tính cách ly lên trước sự tiện lợi. Public subnet chỉ nên chứa Load Balancer và NAT Gateway; ứng dụng và worker chạy trong private subnet; cơ sở dữ liệu nằm trong isolated subnet không có default route `0.0.0.0/0` ra ngoài.',
          en: 'Production AWS networking prioritizes isolation over convenience. Public subnets house only ALBs and NAT Gateways; compute runs in private subnets; databases sit in isolated subnets with zero `0.0.0.0/0` internet routes.',
        },
        bullets: [
          {
            vi: 'Security Group là **stateful** gắn vào ENI (cho phép tham chiếu SG→SG như `app-sg -> db-sg:5432`); NACL là **stateless** gắn vào subnet.',
            en: 'Security Groups are **stateful** per-ENI firewalls supporting SG-to-SG chaining; NACLs are **stateless** subnet guardrails.',
          },
          {
            vi: 'Mỗi AZ nên có cặp private route table trỏ về NAT Gateway cùng AZ để cô lập sự cố AZ và tránh phí liên AZ.',
            en: 'Give each AZ its own private route table pointing at its local NAT Gateway to eliminate single-AZ outage coupling and cross-AZ hops.',
          },
          {
            vi: 'Dùng **Gateway Endpoint** (miễn phí) cho S3/DynamoDB và cân nhắc **Interface Endpoint** (PrivateLink) khi lưu lượng ECR/Secrets Manager lớn.',
            en: 'Attach free **Gateway Endpoints** for S3/DynamoDB and evaluate **Interface Endpoints** (PrivateLink) when ECR/Secrets traffic outweighs endpoint hourly cost.',
          },
        ],
        keyInsight: {
          vi: 'Nếu 2 tầng cùng ở trong VPC, hãy cho Security Group tham chiếu ID của nhau thay vì hardcode dải CIDR khó bảo trì.',
          en: 'Reference upstream Security Group IDs rather than hardcoded CIDRs so auto-scaling instances never require firewall edits.',
        },
      },
      {
        id: 'do-w11-compute-storage',
        title: {
          vi: 'Chọn Compute (EC2/ASG/ECS) & Bảo vệ Dữ liệu (S3/EBS/RDS)',
          en: 'Compute Choices (EC2/ASG/ECS) & Storage Durability (S3/EBS/RDS)',
        },
        explanation: {
          vi: 'Lựa chọn nền tảng compute cân bằng giữa tốc độ vận hành và mức kiểm soát: EC2 + ASG phù hợp workload tùy biến kernel/OS, ECS Fargate loại bỏ gánh nặng vá node cho service container chuẩn, còn EKS phù hợp khi cần hệ sinh thái Kubernetes đa cloud. Ở tầng dữ liệu, durability cao của S3 (`11 số 9`) không thay thế được chiến lược bảo vệ trước thao tác xóa nhầm.',
          en: 'Compute selection balances operational toil against control: EC2/ASG suits custom OS workloads, ECS Fargate eliminates node patching for standard containers, and EKS fits Kubernetes-native ecosystems. On storage, S3’s eleven nines of hardware durability still cannot protect against accidental deletes without versioning and lifecycle controls.',
        },
        bullets: [
          {
            vi: 'ALB terminate TLS qua ACM (tự gia hạn miễn phí) và kiểm tra `/healthz` sâu trước khi đẩy traffic vào ECS task hoặc ASG target.',
            en: 'Terminate TLS on ALBs using ACM (free auto-renewal) and gate targets with real `/healthz` checks rather than bare TCP pings.',
          },
          {
            vi: 'Chuyển EBS từ `gp2` sang `gp3` để tách IOPS khỏi dung lượng và tiết kiệm ngay ~20% chi phí, kèm mã hóa KMS mặc định.',
            en: 'Migrate EBS volumes from `gp2` to `gp3` to decouple IOPS from size, cut ~20% cost, and enforce default KMS encryption.',
          },
          {
            vi: 'Bật S3 Block Public Access ở cấp account, mã hóa SSE-KMS, Versioning, Object Lock (nếu cần audit) và tự động xóa bản cũ bằng Lifecycle.',
            en: 'Enable account-level S3 Block Public Access, SSE-KMS encryption, versioning, and lifecycle rules expiring stale noncurrent versions.',
          },
        ],
        keyInsight: {
          vi: 'Durability ≠ Backup: xóa nhầm dữ liệu vẫn được nhân bản ngay lập tức sang mọi AZ nếu bạn tắt versioning hoặc snapshot bất biến.',
          en: 'Durability is not backup: accidental deletes replicate across every AZ instantly unless versioning or immutable snapshots are enabled.',
        },
      },
      {
        id: 'do-w11-finops',
        title: {
          vi: 'FinOps Thực dụng: Gắn tag, Rightsizing & Kiểm soát Egress',
          en: 'Pragmatic FinOps: Tagging, Rightsizing & Egress Control',
        },
        explanation: {
          vi: 'FinOps không phải cắt giảm mù quáng mà là đưa quyết định chi phí vào quy trình kỹ thuật hằng ngày (Inform → Optimize → Operate). Ba nguồn rò rỉ phổ biến nhất trên AWS của team vừa và nhỏ là NAT Gateway egress, compute chạy dư/non-prod chạy 24/7 và storage mồ côi.',
          en: 'FinOps is not blind cost cutting; it embeds unit-cost awareness directly into engineering workflows (Inform → Optimize → Operate). The top three leaks in growing AWS accounts are NAT Gateway egress, oversized/always-on non-prod compute, and orphaned storage.',
        },
        bullets: [
          {
            vi: 'Bắt buộc 4 tag trong Terraform (`env`, `service`, `owner`, `cost-center`) và từ chối PR thiếu tag bằng policy hoặc CI check.',
            en: 'Enforce four mandatory Terraform default tags (`env`, `service`, `owner`, `cost-center`) via provider `default_tags` and CI checks.',
          },
          {
            vi: 'Tắt môi trường dev/staging ngoài giờ làm bằng schedule và ưu tiên Graviton (`ARM64`) hoặc Spot cho worker chịu lỗi gián đoạn.',
            en: 'Hibernate dev/staging off-hours, evaluate Graviton (`ARM64`) instances for ~20% savings, and use Spot for interruptible batch workers.',
          },
          {
            vi: 'Đặt AWS Budgets theo mức `80% actual`, `100% forecasted` gửi vào Slack/PagerDuty kèm AWS Cost Anomaly Detection.',
            en: 'Configure AWS Budgets alerts at 80% actual and 100% forecasted monthly spend paired with Cost Anomaly Detection.',
          },
        ],
        keyInsight: {
          vi: 'Đo chi phí theo đơn vị kinh doanh (USD trên 1 triệu request hoặc mỗi khách hàng) giúp team biết tăng trưởng lành mạnh hay đang rò rỉ tài nguyên.',
          en: 'Tracking unit economics (cost per million requests or active tenant) separates healthy scaling from quiet architectural waste.',
        },
      },
    ],
    blogQuotes: [
      {
        id: 'do-w11-q1',
        quote: {
          vi: 'Hãy cấp quyền tối thiểu ngay từ ngày đầu và chỉ mở rộng thêm khi có bằng chứng nhu cầu rõ ràng, kèm ranh giới bảo mật bằng IAM Roles ngắn hạn.',
          en: 'Grant least privilege from day one using short-lived IAM roles, expanding permissions strictly when workloads prove they require them.',
        },
        takeaway: {
          vi: 'Đúc kết từ AWS Well-Architected Security Pillar: loại bỏ static keys và rà soát định kỳ bằng Access Analyzer.',
          en: 'Distilled from the AWS Well-Architected Security Pillar: eliminate static access keys and prune unused actions with Access Analyzer.',
        },
        sourceName: 'AWS Well-Architected',
        articleTitle: 'AWS Well-Architected Framework — Security & Cost Pillars',
        url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
        resourceId: 'do-aws-well-architected',
      },
      {
        id: 'do-w11-q2',
        quote: {
          vi: 'Tối ưu chi phí cloud là trách nhiệm chung theo chu trình Inform–Optimize–Operate, biến dữ liệu hóa đơn thành phản hồi trực tiếp cho kỹ sư.',
          en: 'Cloud cost efficiency follows the Inform–Optimize–Operate loop, putting timely cost visibility directly in engineers’ hands.',
        },
        takeaway: {
          vi: 'Áp dụng từ FinOps Foundation: gắn tag ngay trong Terraform và cảnh báo anomaly sớm thay vì chờ hóa đơn cuối tháng.',
          en: 'From the FinOps Foundation Framework: tag resources in Terraform and alert on anomalies before month-end close.',
        },
        sourceName: 'FinOps Foundation',
        articleTitle: 'FinOps Framework — Inform, Optimize, Operate',
        url: 'https://www.finops.org/framework/',
        resourceId: 'do-finops-framework',
      },
    ],
    miniQuiz: [
      {
        id: 'do-w11-mq1',
        question: {
          vi: 'Một IAM Role có `s3:GetObject` trong Identity Policy nhưng SCP ở tổ chức có `Explicit Deny` cho `s3:GetObject` trên bucket `prod-logs`. Kết quả gọi API là gì?',
          en: 'An IAM role allows `s3:GetObject` on its identity policy, while an Organizations SCP sets an explicit Deny for `prod-logs`. What happens?',
        },
        answer: {
          vi: 'Bị từ chối (`AccessDenied`). Trong AWS IAM, bất kỳ `Explicit Deny` nào ở SCP, boundary hay bucket policy luôn thắng mọi `Allow`.',
          en: 'Denied (`AccessDenied`). In AWS IAM, any explicit Deny across SCPs, boundaries, or resource policies unconditionally overrides all Allows.',
        },
      },
      {
        id: 'do-w11-mq2',
        question: {
          vi: 'Vì sao instance trong private subnet bị timeout khi gọi `https://pypi.org` dù Route Table đã trỏ về NAT Gateway và Security Group mở full egress?',
          en: 'Why would a private-subnet instance time out reaching `https://pypi.org` even with a NAT Gateway route and open egress Security Group?',
        },
        answer: {
          vi: 'Thường do 1 trong 3 lỗi: NACL chặn chiều inbound ephemeral ports `1024-65535`, NAT Gateway đặt nhầm ở private subnet (thiếu route tới IGW), hoặc thiếu SG/route phản hồi.',
          en: 'Commonly one of three causes: a stateless NACL dropping inbound ephemeral ports `1024-65535`, the NAT Gateway placed in a private subnet lacking an IGW route, or missing return routes.',
        },
      },
      {
        id: 'do-w11-mq3',
        question: {
          vi: 'Cách nhanh và rẻ nhất để cắt phí NAT Gateway phát sinh từ các task ECS liên tục đọc/ghi object S3 lớn là gì?',
          en: 'What is the fastest, zero-per-GB fix to remove NAT Gateway fees generated by private ECS tasks reading large S3 objects?',
        },
        answer: {
          vi: 'Tạo **S3 Gateway VPC Endpoint** và gắn vào route table của các private subnet — lưu lượng đi trực tiếp trên backbone AWS với phí dữ liệu `$0/GB`.',
          en: 'Deploy an **S3 Gateway VPC Endpoint** associated with your private route tables — traffic traverses the AWS backbone at `$0/GB` data-processing cost.',
        },
      },
    ],
    resourceIds: [
      'do-aws-iam',
      'do-aws-vpc',
      'do-aws-eks',
      'do-aws-well-architected',
      'do-finops-framework',
    ],
  },
  lessons: [
    {
      kind: 'lab',
      id: 'devops-w11-iam-least-privilege',
      day: 0,
      title: 'Drill: Author a Least-Privilege IAM Role & Trust Policy',
      difficulty: 'Medium',
      pattern: 'Least-Privilege IAM',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html',
      referenceSource: 'AWS IAM Docs',
      objective: {
        vi: 'Viết IAM Trust Policy và Permission Policy tối thiểu quyền cho một ECS task chỉ được đọc đúng tiền tố `releases/*` trên một bucket S3 và giải mã bằng KMS key chỉ định.',
        en: 'Author a least-privilege IAM trust policy and execution policy letting an ECS task read only `releases/*` from one S3 bucket using a scoped KMS key.',
      },
      environment: 'AWS CLI v2 · IAM Policy Simulator / jq · Local JSON validation',
      prerequisites: [
        { vi: 'Hiểu sự khác nhau giữa Trust Policy (`AssumeRole`) và Identity Permission Policy.', en: 'Understand the separation between trust policies (`AssumeRole`) and identity policies.' },
        { vi: 'Đã nắm cấu trúc ARN của S3 bucket, object prefix và KMS key.', en: 'Familiar with ARN formatting for S3 buckets, object prefixes, and KMS keys.' },
      ],
      steps: [
        { vi: 'Tách 2 file `trust-policy.json` (chỉ tin `ecs-tasks.amazonaws.com` kèm điều kiện `aws:SourceAccount` và `aws:SourceArn`) và `task-policy.json`.', en: 'Split `trust-policy.json` (scoping `ecs-tasks.amazonaws.com` with `aws:SourceAccount` and `aws:SourceArn`) from `task-policy.json`.' },
        { vi: 'Giới hạn `s3:ListBucket` bằng condition `s3:prefix` và `s3:GetObject` chỉ trên `arn:aws:s3:::corp-prod-artifacts/releases/*`, tuyệt đối tránh `s3:*` hay `Resource: "*"`.', en: 'Scope `s3:ListBucket` with `s3:prefix` and `s3:GetObject` strictly to `arn:aws:s3:::corp-prod-artifacts/releases/*`, avoiding `s3:*` or `Resource: "*"`.' },
        { vi: 'Thêm quyền `kms:Decrypt` chỉ trên đúng key ARN và ràng buộc `kms:ViaService` = `s3.ap-southeast-1.amazonaws.com`.', en: 'Restrict `kms:Decrypt` to the exact key ARN with `kms:ViaService` locked to `s3.ap-southeast-1.amazonaws.com`.' },
        { vi: 'Xác thực cú pháp và policy linting bằng `aws accessanalyzer validate-policy` (hoặc `jq` offline nếu không có tài khoản AWS).', en: 'Lint policy syntax and security findings using `aws accessanalyzer validate-policy` (or offline `jq` validation without live credentials).' },
      ],
      configSkeleton: {
        filename: 'iam/ecs-artifact-reader-policy.json',
        language: 'json',
        code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListReleasesPrefixOnly",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::corp-prod-artifacts",
      "Condition": {
        "StringLike": {
          "s3:prefix": ["releases/*"]
        }
      }
    },
    {
      "Sid": "ReadReleasesObjectsOnly",
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::corp-prod-artifacts/releases/*"
    },
    {
      "Sid": "DecryptViaS3Only",
      "Effect": "Allow",
      "Action": ["kms:Decrypt"],
      "Resource": "arn:aws:kms:ap-southeast-1:123456789012:key/11112222-3333-4444-5555-666677778888",
      "Condition": {
        "StringEquals": {
          "kms:ViaService": "s3.ap-southeast-1.amazonaws.com"
        }
      }
    }
  ]
}`,
      },
      verificationChecks: [
        {
          command: 'jq -e \'.Statement | all(.Resource != "*" and (.Action | tostring | contains("*") | not))\' iam/ecs-artifact-reader-policy.json',
          expected: { vi: 'Trả về `true` và exit code `0`, chứng minh không còn wildcard `*` ở `Resource` hay `Action`.', en: 'Outputs `true` with exit code `0`, confirming zero wildcard `*` actions or resources.' },
        },
        {
          command: 'aws accessanalyzer validate-policy --policy-type IDENTITY_POLICY --policy-document file://iam/ecs-artifact-reader-policy.json',
          expected: { vi: 'Mảng `findings` rỗng (không có ERROR hoặc SECURITY_WARNING).', en: 'Returns an empty `findings` array with zero ERROR or SECURITY_WARNING entries.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao đã có `s3:GetObject` nhưng lệnh `aws s3 cp` vẫn báo `403 AccessDenied` khi file không tồn tại?', en: 'Why does `aws s3 cp` return `403 AccessDenied` instead of `404` when checking a missing key?' },
          answer: { vi: 'Khi role không có `s3:ListBucket` trên prefix tương ứng, S3 cố tình trả `403` để tránh lộ danh sách tên object tồn tại. Hãy cấp `s3:ListBucket` kèm điều kiện `s3:prefix` hẹp.', en: 'Without `s3:ListBucket` scoped to that prefix, S3 intentionally masks missing keys as `403` to prevent object enumeration. Add prefix-conditioned `s3:ListBucket`.' },
        },
        {
          question: { vi: 'Tại sao trust policy nên có `aws:SourceAccount` và `aws:SourceArn`?', en: 'Why attach `aws:SourceAccount` and `aws:SourceArn` conditions to service trust policies?' },
          answer: { vi: 'Để chống lỗi confused deputy — ngăn dịch vụ ECS ở một tài khoản AWS khác giả danh hoặc vô tình assume role của bạn.', en: 'They mitigate confused-deputy attacks by ensuring only ECS resources belonging to your exact account and ARN can assume the role.' },
        },
      ],
      tools: ['do-tool-aws-core'],
      hint: {
        vi: 'Tách riêng `Resource` cấp bucket (cho `s3:ListBucket`) và `Resource` cấp object `bucket/prefix/*` (cho `s3:GetObject`).',
        en: 'Separate bucket-level ARN resources (`s3:ListBucket`) from object-level ARNs (`bucket/prefix/*` for `s3:GetObject`).',
      },
      edgeCases: [
        { vi: 'Bucket mã hóa bằng SSE-KMS nhưng thiếu quyền `kms:Decrypt` khiến `GetObject` thất bại âm thầm.', en: 'SSE-KMS encrypted objects fail `GetObject` with `AccessDenied` unless `kms:Decrypt` is also granted.' },
        { vi: 'Viết nhầm `s3:GetObject` trên ARN bucket không có `/*` làm policy không khớp bất kỳ object nào.', en: 'Attaching `s3:GetObject` to a bare bucket ARN without `/*` matches zero objects.' },
        { vi: 'Permission Boundary hoặc SCP có explicit Deny ghi đè toàn bộ Allow trong identity policy.', en: 'An explicit Deny in an Organizations SCP or permission boundary overrides every Allow statement.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w11-vpc-subnets-routing',
      day: 1,
      title: 'Lab: Build a 3-Tier Multi-AZ VPC with Security Groups & Endpoints',
      difficulty: 'Medium',
      pattern: 'Multi-AZ VPC Isolation',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
      referenceSource: 'Amazon VPC Docs',
      objective: {
        vi: 'Khai báo bằng Terraform một VPC Multi-AZ tách 3 lớp (public/private/isolated), Security Group chuỗi `alb -> app -> db` và S3 Gateway Endpoint miễn phí.',
        en: 'Define a Multi-AZ 3-tier VPC (public, private, isolated) in Terraform with chained `alb -> app -> db` Security Groups and a free S3 Gateway Endpoint.',
      },
      environment: 'Terraform >= 1.9 · tflint / trivy config · AWS ap-southeast-1 (plan-only or sandbox)',
      prerequisites: [
        { vi: 'Hiểu chia subnet CIDR (`/16` → các `/24`) và khác biệt IGW vs NAT Gateway.', en: 'Comfortable splitting `/16` CIDRs into `/24` subnets and distinguishing IGWs from NAT Gateways.' },
        { vi: 'Đã học cấu trúc module và backend remote từ Tuần 9.', en: 'Familiar with Terraform blocks and `plan` validation from Week 9.' },
      ],
      steps: [
        { vi: 'Tạo VPC `10.20.0.0/16` trên 2 AZ (`a`, `b`), 2 public subnet (`/24`), 2 private app subnet (`/24`) và 2 isolated DB subnet (`/24`).', en: 'Create a `10.20.0.0/16` VPC spanning 2 AZs (`a`, `b`) with 2 public, 2 private app, and 2 isolated DB `/24` subnets.' },
        { vi: 'Gắn route table riêng cho isolated subnet không có route `0.0.0.0/0`; gắn `aws_vpc_endpoint` kiểu `Gateway` cho S3 vào cả 2 private route table.', en: 'Keep isolated DB route tables free of `0.0.0.0/0` and attach an S3 `Gateway` VPC endpoint to both private route tables.' },
        { vi: 'Chuỗi Security Group bằng `referenced_security_group_id`: `alb-sg` (443 từ `0.0.0.0/0`) → `app-sg` (8080 từ `alb-sg`) → `db-sg` (5432 từ `app-sg`).', en: 'Chain Security Groups by ID: `alb-sg` (443 from `0.0.0.0/0`) → `app-sg` (8080 from `alb-sg`) → `db-sg` (5432 from `app-sg`).' },
        { vi: 'Chạy `terraform validate` và `trivy config .` để xác minh không có rule SG mở `0.0.0.0/0` vào port 22 hoặc 5432.', en: 'Run `terraform validate` and `trivy config .` to confirm neither SSH (22) nor Postgres (5432) opens to `0.0.0.0/0`.' },
      ],
      configSkeleton: {
        filename: 'infra/vpc/network.tf',
        language: 'hcl',
        code: `resource "aws_vpc" "main" {
  cidr_block           = "10.20.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags                 = { Name = "prod-vpc" }
}

resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.main.id
  service_name      = "com.amazonaws.\${var.region}.s3"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = aws_route_table.private[*].id
}

resource "aws_vpc_security_group_ingress_rule" "db_from_app" {
  security_group_id            = aws_security_group.db.id
  referenced_security_group_id = aws_security_group.app.id
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}

resource "aws_security_group" "db" {
  name        = "prod-db-sg"
  description = "Allow Postgres strictly from app tier"
  vpc_id      = aws_vpc.main.id
  tags        = { Name = "prod-db-sg" }
}`,
      },
      verificationChecks: [
        {
          command: 'terraform -chdir=infra/vpc validate',
          expected: { vi: 'Xuất `Success! The configuration is valid.` không lỗi syntax hay tham chiếu.', en: 'Prints `Success! The configuration is valid.` with zero syntax or reference errors.' },
        },
        {
          command: 'trivy config --severity HIGH,CRITICAL infra/vpc',
          expected: { vi: '0 phát hiện mở `0.0.0.0/0` trên cổng DB/SSH hoặc VPC thiếu DNS support.', en: 'Zero HIGH/CRITICAL findings for open DB/SSH ingress or missing VPC DNS flags.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Nên dùng một NAT Gateway chung hay mỗi AZ một NAT Gateway?', en: 'Should production run one shared NAT Gateway or one per AZ?' },
          answer: { vi: 'Staging có thể dùng 1 NAT để tiết kiệm ~$32/tháng/NAT, nhưng production bắt buộc mỗi AZ một NAT Gateway để tránh sự cố mất 1 AZ làm sập luôn egress của AZ còn lại và cắt phí cross-AZ.', en: 'Non-prod can share one NAT Gateway to save ~$32/mo per extra gateway, whereas production needs one NAT per AZ to remove single-AZ failure coupling and cross-AZ data charges.' },
        },
        {
          question: { vi: 'Vì sao bắt buộc bật `enable_dns_support` và `enable_dns_hostnames`?', en: 'Why must both `enable_dns_support` and `enable_dns_hostnames` be enabled?' },
          answer: { vi: 'Interface VPC Endpoints, EKS private API và RDS endpoint đều dựa vào AWS DNS nội bộ (`169.254.169.253`) để phân giải về IP private thay vì public.', en: 'Interface VPC Endpoints, private EKS APIs, and RDS hostnames rely on internal AWS DNS resolution to map directly to private IPs.' },
        },
      ],
      tools: ['do-tool-aws-core', 'do-tool-terraform'],
      hint: {
        vi: 'Không đặt block `ingress` inline chung với resource `aws_vpc_security_group_ingress_rule` để tránh xung đột drift trên Terraform.',
        en: 'Do not mix inline `ingress` blocks inside `aws_security_group` with standalone `aws_vpc_security_group_ingress_rule` resources or Terraform will drift.',
      },
      edgeCases: [
        { vi: 'CIDR bị chồng lấn với VPC đối tác (peering/VPN) khiến không thể định tuyến sau này.', en: 'Overlapping VPC CIDRs block future VPC peering or site-to-site VPN integration.' },
        { vi: 'Gắn nhầm `map_public_ip_on_launch = true` vào private subnet.', en: 'Accidentally enabling `map_public_ip_on_launch = true` on private subnets exposes intent bugs.' },
        { vi: 'NACL mặc định đã Allow All nhưng nếu tạo NACL mới thì phải tự thêm rule inbound/outbound ephemeral ports.', en: 'Custom NACLs start as Deny All and drop return packets unless ephemeral ports `1024-65535` are explicitly opened.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w11-ecs-alb-asg',
      day: 2,
      title: 'Lab: Configure ALB Health Checks & ECS Fargate Auto-Scaling',
      difficulty: 'Medium',
      pattern: 'Multi-AZ VPC Isolation',
      exerciseType: 'lab',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
      referenceSource: 'AWS Well-Architected',
      objective: {
        vi: 'Cấu hình ALB target group với draining an toàn, health check chính xác và chính sách target-tracking auto-scaling cho dịch vụ ECS Fargate chạy Multi-AZ.',
        en: 'Configure an ALB target group with graceful draining, accurate health checks, and target-tracking auto-scaling for a Multi-AZ ECS Fargate service.',
      },
      environment: 'Terraform >= 1.9 · AWS CLI v2 · Container app listening on port 8080',
      prerequisites: [
        { vi: 'Hiểu cơ chế graceful shutdown (`SIGTERM`) và readiness probe đã học ở Tuần 6.', en: 'Understand graceful shutdown (`SIGTERM`) and readiness endpoints from Week 6.' },
        { vi: 'Nắm khác biệt giữa `EC2 + ASG` và serverless container `ECS Fargate`.', en: 'Know when to choose `EC2 + ASG` versus serverless `ECS Fargate` tasks.' },
      ],
      steps: [
        { vi: 'Đặt target group `target_type = "ip"` (bắt buộc cho Fargate `awsvpc`), path `/healthz`, `interval = 15`, `healthy_threshold = 2` và `deregistration_delay = 30`.', en: 'Configure `target_type = "ip"` (required for Fargate `awsvpc`), `/healthz`, `interval = 15`, `healthy_threshold = 2`, and `deregistration_delay = 30`.' },
        { vi: 'Thiết lập `deployment_circuit_breaker` bật `rollback = true` để ECS tự quay về task definition cũ nếu task mới crash liên tục.', en: 'Enable `deployment_circuit_breaker` with `rollback = true` so ECS automatically reverts broken deployments.' },
        { vi: 'Thêm auto-scaling target-tracking giữ CPU trung bình 60% (`scale_in_cooldown = 300`, `scale_out_cooldown = 60`) giữa `min = 2` và `max = 12`.', en: 'Attach target-tracking auto-scaling at 60% average CPU (`scale_in_cooldown = 300`, `scale_out_cooldown = 60`) with `min = 2` and `max = 12`.' },
        { vi: 'Kiểm tra `health_check_grace_period_seconds` đủ dài cho thời gian warm-up thực tế của ứng dụng để tránh vòng lặp kill sớm.', en: 'Set `health_check_grace_period_seconds` higher than worst-case app startup time to avoid premature task kills.' },
      ],
      configSkeleton: {
        filename: 'infra/ecs/service.tf',
        language: 'hcl',
        code: `resource "aws_lb_target_group" "api" {
  name                 = "prod-api-tg"
  port                 = 8080
  protocol             = "HTTP"
  target_type          = "ip"
  vpc_id               = var.vpc_id
  deregistration_delay = 30

  health_check {
    path                = "/healthz"
    matcher             = "200"
    interval            = 15
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }
}

resource "aws_ecs_service" "api" {
  name                              = "prod-api"
  cluster                           = var.cluster_id
  task_definition                   = aws_ecs_task_definition.api.arn
  desired_count                     = 2
  launch_type                       = "FARGATE"
  health_check_grace_period_seconds = 60

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  network_configuration {
    subnets          = var.private_subnet_ids
    security_groups  = [var.app_sg_id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 8080
  }
}`,
      },
      verificationChecks: [
        {
          command: 'terraform -chdir=infra/ecs validate && grep -n "rollback = true" infra/ecs/service.tf',
          expected: { vi: 'Terraform hợp lệ và circuit breaker rollback được bật.', en: 'Terraform validates cleanly and circuit-breaker auto-rollback is enabled.' },
        },
        {
          command: 'aws elbv2 describe-target-health --target-group-arn "$TG_ARN" --query "TargetHealthDescriptions[].TargetHealth.State"',
          expected: { vi: 'Tất cả target trên ít nhất 2 AZ đều báo `"healthy"`.', en: 'All registered tasks across at least two AZs report `"healthy"`.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao ECS deploy mới báo `502 Bad Gateway` ngắn hạn mỗi khi thay task?', en: 'Why do brief `502 Bad Gateway` spikes occur during rolling ECS replacements?' },
          answer: { vi: 'Do app đóng socket ngay khi nhận `SIGTERM` trong khi ALB vẫn gửi traffic trong khoảng `deregistration_delay`. Hãy giữ listener mở vài giây sau khi ngừng nhận kết nối mới và trả `503` trên `/healthz` trước khi thoát.', en: 'The app closes sockets immediately on `SIGTERM` before ALB finishes deregistering. Fail `/healthz` first, wait for `deregistration_delay` in-flight requests to drain, then exit.' },
        },
        {
          question: { vi: 'Nên scale nhanh (`scale_out`) hay scale chậm (`scale_in`)?', en: 'Why should `scale_out_cooldown` stay shorter than `scale_in_cooldown`?' },
          answer: { vi: 'Mở rộng nhanh bảo vệ SLO khi spike traffic; thu hẹp chậm (300s+) tránh tình trạng flapping bật-tắt task liên tục khi tải dao động quanh ngưỡng.', en: 'Fast scale-out protects SLO latency during traffic spikes, while slower scale-in (300s+) stops costly thrashing as load oscillates near thresholds.' },
        },
      ],
      tools: ['do-tool-aws-core', 'do-tool-terraform'],
      hint: {
        vi: 'Kiểm tra `assign_public_ip = false` và đảm bảo private subnet có VPC Endpoint tới ECR (hoặc NAT) để kéo container image.',
        en: 'Keep `assign_public_ip = false` and ensure private subnets reach ECR via VPC Endpoints (or NAT) to pull task images.',
      },
      edgeCases: [
        { vi: '`desired_count = 1` gây downtime tức thì mỗi khi host AWS bảo trì hoặc task crash.', en: 'Setting `desired_count = 1` guarantees downtime during task restarts or AZ events.' },
        { vi: 'Bỏ quên `ignore_changes = [desired_count]` khiến lần `terraform apply` sau ghi đè số task auto-scaler vừa tăng.', en: 'Omitting `lifecycle { ignore_changes = [desired_count] }` resets auto-scaled replicas during deploys.' },
        { vi: 'Đặt `deregistration_delay = 300` mặc định làm mỗi lần deploy kéo dài thêm 5 phút không cần thiết.', en: 'Leaving the default `deregistration_delay = 300` stalls every deployment rollout by 5 minutes.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w11-s3-rds-ebs-durability',
      day: 3,
      title: 'Drill: Harden S3 Lifecycle, EBS Encryption & RDS Backups',
      difficulty: 'Easy',
      pattern: 'Storage Durability & Encryption',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
      referenceSource: 'AWS Well-Architected',
      objective: {
        vi: 'Áp dụng chuẩn mã hóa KMS, versioning, lifecycle chuyển tầng S3 và backup/deletion protection cho RDS PostgreSQL bằng HCL sạch.',
        en: 'Enforce KMS encryption, versioning, S3 lifecycle tiering, and RDS PostgreSQL backup and deletion protection in clean HCL.',
      },
      environment: 'Terraform >= 1.9 · trivy config · AWS S3 & RDS configuration specs',
      prerequisites: [
        { vi: 'Hiểu khác nhau giữa S3 Standard, Standard-IA, Glacier và noncurrent versions.', en: 'Understand S3 Standard, Standard-IA, Glacier transitions, and noncurrent versions.' },
        { vi: 'Nắm khái niệm cơ bản về RPO/RTO và automated snapshots trên RDS.', en: 'Familiar with RPO/RTO goals and RDS automated backup windows.' },
      ],
      steps: [
        { vi: 'Bật `aws_s3_bucket_public_access_block` chặn đủ cả 4 cờ và bật `aws_s3_bucket_versioning` cho bucket dữ liệu quan trọng.', en: 'Enable all four flags in `aws_s3_bucket_public_access_block` and turn on `aws_s3_bucket_versioning`.' },
        { vi: 'Khai báo `aws_s3_bucket_lifecycle_configuration`: chuyển bản hiện tại sang `STANDARD_IA` sau 30 ngày, `GLACIER_IR` sau 90 ngày, xóa bản cũ (`noncurrent_days`) sau 30 ngày và hủy multipart upload dở sau 7 ngày.', en: 'Add lifecycle rules transitioning current objects to `STANDARD_IA` at 30d and `GLACIER_IR` at 90d, expiring noncurrent versions at 30d, and aborting stale multipart uploads after 7d.' },
        { vi: 'Cấu hình RDS PostgreSQL Multi-AZ (`storage_encrypted = true`, `deletion_protection = true`, `backup_retention_period = 14`, `publicly_accessible = false`, `skip_final_snapshot = false`).', en: 'Harden RDS PostgreSQL with `multi_az = true`, `storage_encrypted = true`, `deletion_protection = true`, `backup_retention_period = 14`, and `publicly_accessible = false`.' },
        { vi: 'Quét thư mục bằng `trivy config` để kiểm chứng toàn bộ kiểm tra bảo mật lưu trữ đều pass.', en: 'Scan with `trivy config` to verify every storage encryption and public-access check passes.' },
      ],
      configSkeleton: {
        filename: 'infra/storage/s3-hardened.tf',
        language: 'hcl',
        code: `resource "aws_s3_bucket_public_access_block" "logs" {
  bucket                  = aws_s3_bucket.logs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "logs" {
  bucket = aws_s3_bucket.logs.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "logs" {
  bucket = aws_s3_bucket.logs.id

  rule {
    id     = "tier-and-cleanup"
    status = "Enabled"

    transition {
      days          = 30
      storage_class = "STANDARD_IA"
    }
    transition {
      days          = 90
      storage_class = "GLACIER_IR"
    }
    noncurrent_version_expiration {
      noncurrent_days = 30
    }
    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}`,
      },
      verificationChecks: [
        {
          command: 'trivy config --severity MEDIUM,HIGH,CRITICAL infra/storage',
          expected: { vi: 'Không còn cảnh báo bucket public, thiếu versioning hay RDS chưa mã hóa.', en: 'Zero findings for public buckets, disabled versioning, or unencrypted RDS/EBS storage.' },
        },
        {
          command: 'grep -E "abort_incomplete_multipart_upload|noncurrent_version_expiration" infra/storage/s3-hardened.tf',
          expected: { vi: 'Khớp cả hai rule dọn dẹp dữ liệu rác S3 ẩn.', en: 'Matches both hidden-cost cleanup lifecycle blocks.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Vì sao chi phí S3 vẫn cao dù bạn đã xóa hết object hiển thị trên console?', en: 'Why can S3 bills stay high even after deleting every visible object?' },
          answer: { vi: 'Hai thủ phạm kinh điển: các noncurrent versions (khi bật versioning mà thiếu rule expire) và các phần multipart upload bị đứt giữa chừng.', en: 'Two classic culprits: retained noncurrent versions (when versioning lacks expiration rules) and orphaned incomplete multipart uploads.' },
        },
        {
          question: { vi: 'Vì sao không bật `storage_encrypted = true` lên một RDS instance cũ mà không lên lịch bảo trì?', en: 'Why can you not flip `storage_encrypted = true` in-place on an existing unencrypted RDS instance?' },
          answer: { vi: 'AWS không mã hóa nóng ổ DB đang chạy; bạn phải chụp snapshot → copy snapshot có mã hóa KMS → restore sang instance mới và cắt traffic.', en: 'AWS cannot encrypt an existing DB in-place; you must snapshot, copy with KMS encryption, restore a new instance, and cut over traffic.' },
        },
      ],
      tools: ['do-tool-aws-core', 'do-tool-terraform', 'do-tool-devsecops'],
      hint: {
        vi: 'Thêm `bucket_key_enabled = true` trên SSE-KMS để cắt tới 99% phí gọi KMS API cho bucket nhiều file nhỏ.',
        en: 'Enable `bucket_key_enabled = true` with SSE-KMS to slash KMS API request charges by up to 99% on high-volume buckets.',
      },
      edgeCases: [
        { vi: 'Chuyển file < 128 KB sang `STANDARD_IA` có thể làm tăng chi phí vì AWS tính dung lượng tối thiểu 128 KB/object.', en: 'Transitioning objects under 128 KB to `STANDARD_IA` can raise bills due to the 128 KB minimum billable size.' },
        { vi: 'Bật `force_destroy = true` trên bucket production có thể khiến lệnh `terraform destroy` xóa sạch dữ liệu lịch sử.', en: 'Leaving `force_destroy = true` on production buckets lets an accidental destroy wipe irreplaceable data.' },
        { vi: 'Cần thêm bucket policy từ chối mọi kết nối HTTP (`aws:SecureTransport == false`).', en: 'Add a bucket policy explicitly denying non-TLS requests where `aws:SecureTransport` is `false`.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w11-finops-budgets-egress',
      day: 4,
      title: 'Drill: Set Up FinOps Tagging, Budgets & NAT Egress Audit',
      difficulty: 'Easy',
      pattern: 'FinOps Guardrails',
      exerciseType: 'drill',
      timeboxMinutes: 30,
      referenceUrl: 'https://www.finops.org/framework/',
      referenceSource: 'FinOps Foundation',
      objective: {
        vi: 'Áp dụng `default_tags` chuẩn FinOps trong provider Terraform, cấu hình cảnh báo AWS Budgets theo chi phí dự báo và chạy script CLI rà soát ổ EBS mồ côi.',
        en: 'Apply standardized FinOps `default_tags` in Terraform, define forecasted AWS Budgets alerts, and run a CLI audit for unattached EBS volumes and NAT spend.',
      },
      environment: 'Terraform >= 1.9 · AWS CLI v2 · Bash + jq',
      prerequisites: [
        { vi: 'Hiểu 3 pha FinOps: Inform (gắn tag, đo đạc), Optimize (rightsizing, endpoint), Operate (cảnh báo tự động).', en: 'Know the three FinOps phases: Inform, Optimize, and Operate.' },
        { vi: 'Biết dùng AWS CLI `--query` với cú pháp JMESPath cơ bản.', en: 'Basic familiarity with AWS CLI `--query` JMESPath filters.' },
      ],
      steps: [
        { vi: 'Khai báo `default_tags` trên Terraform AWS provider gồm `Environment`, `Service`, `Owner`, `ManagedBy = "terraform"`.', en: 'Declare `default_tags` on the AWS provider with `Environment`, `Service`, `Owner`, and `ManagedBy = "terraform"`.' },
        { vi: 'Tạo `aws_budgets_budget` theo tháng với 2 ngưỡng notification: `80% ACTUAL` và `100% FORECASTED` gửi email/SNS.', en: 'Create a monthly `aws_budgets_budget` notifying on both `80% ACTUAL` and `100% FORECASTED` thresholds.' },
        { vi: 'Chạy truy vấn AWS CLI liệt kê toàn bộ EBS volume ở trạng thái `available` (không gắn vào EC2 nào) và NAT Gateway có lượng bytes cao nhất.', en: 'Query unattached (`available`) EBS volumes and inspect `gp2` volumes eligible for `gp3` migration.' },
        { vi: 'Ước tính chi phí tiết kiệm hằng tháng bằng số GB ổ mồ côi × `$0.08–$0.10/GB-tháng` trước khi xóa snapshot-first.', en: 'Estimate monthly savings from orphaned GB before snapshotting and cleaning up unused volumes.' },
      ],
      configSkeleton: {
        filename: 'infra/finops/budgets.tf',
        language: 'hcl',
        code: `provider "aws" {
  region = var.region
  default_tags {
    tags = {
      Environment = var.env
      Service     = var.service_name
      Owner       = var.owner_team
      ManagedBy   = "terraform"
    }
  }
}

resource "aws_budgets_budget" "monthly_guardrail" {
  name         = "\${var.env}-\${var.service_name}-monthly"
  budget_type  = "COST"
  limit_amount = var.monthly_limit_usd
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  cost_filter {
    name   = "TagKeyValue"
    values = ["user:Service$\${var.service_name}"]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.alert_email]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED"
    subscriber_email_addresses = [var.alert_email]
  }
}`,
      },
      verificationChecks: [
        {
          command: 'terraform -chdir=infra/finops validate',
          expected: { vi: 'Cú pháp budget và `default_tags` hợp lệ 100%.', en: 'Provider `default_tags` and budget resource validate cleanly.' },
        },
        {
          command: 'aws ec2 describe-volumes --filters Name=status,Values=available --query "Volumes[].{Id:VolumeId,Size:Size,Type:VolumeType,AZ:AvailabilityZone}" --output table',
          expected: { vi: 'In bảng danh sách ổ đĩa mồ côi để đánh giá snapshot & dọn dẹp.', en: 'Outputs a table of unattached EBS volumes ready for snapshot-and-delete review.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Tại sao `cost_filter` theo tag trong AWS Budgets không hiển thị chi phí ngay sau khi `apply`?', en: 'Why does a tag-based `aws_budgets_budget` show `$0` right after applying Terraform?' },
          answer: { vi: 'Phải kích hoạt **Cost Allocation Tags** trong Billing Console trước; AWS cũng mất tối đa 24 giờ để backfill dữ liệu tag mới vào hóa đơn.', en: 'Tags must first be activated under Cost Allocation Tags in Billing, and AWS takes up to 24 hours to reflect newly tagged spend.' },
        },
        {
          question: { vi: 'Vì sao cảnh báo `FORECASTED` quan trọng hơn `ACTUAL`?', en: 'Why pair `FORECASTED` alerts with `ACTUAL` thresholds?' },
          answer: { vi: 'Nếu một batch job bị lỗi tạo hóa đơn gấp 10× vào ngày mùng 2, `ACTUAL 80%` có thể chưa kêu tới tận cuối tháng, trong khi `FORECASTED 100%` bắt lỗi chỉ sau vài giờ.', en: 'A runaway job on day 2 might take weeks to cross `ACTUAL 80%`, whereas `FORECASTED 100%` flags the spike trajectory within hours.' },
        },
      ],
      tools: ['do-tool-aws-core', 'do-tool-terraform'],
      hint: {
        vi: 'Tiền tố `user:` trong `cost_filter` là bắt buộc khi lọc theo tag tự định nghĩa trên AWS Budgets.',
        en: 'Prefix custom Cost Allocation Tag keys with `user:` inside `aws_budgets_budget` `cost_filter` blocks.',
      },
      edgeCases: [
        { vi: 'Một số tài nguyên tạo bởi Auto Scaling Group cần bật `propagate_at_launch = true` để kế thừa tag chi phí.', en: 'ASG-launched EC2 instances and EBS volumes need explicit tag propagation to appear under service cost reports.' },
        { vi: 'Cảnh báo chi phí không tự chặn hóa đơn — luôn kèm kiểm soát quota hoặc automated shutdown cho sandbox.', en: 'Budgets alert humans only; sandbox accounts need SCP caps or automated shutdown actions to truly halt runaway spend.' },
        { vi: 'Xóa ổ EBS không chụp snapshot trước có thể mất vĩnh viễn dữ liệu ứng dụng stateful cũ.', en: 'Always snapshot unattached EBS volumes before deleting them in case legacy state is still needed.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w11-private-subnet-outage',
      day: 5,
      title: 'Incident: Diagnose Unreachable Private-Subnet Service',
      difficulty: 'Hard',
      pattern: 'Multi-AZ VPC Isolation',
      exerciseType: 'incident',
      timeboxMinutes: 35,
      referenceUrl: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
      referenceSource: 'Amazon VPC Docs',
      objective: {
        vi: 'Khoanh vùng và khắc phục sự cố một dịch vụ API mới trong private subnet bị ALB trả `504 Gateway Timeout` và không thể kết nối tới AWS Secrets Manager hay internet.',
        en: 'Triage and fix a private-subnet API returning `504 Gateway Timeout` behind an ALB while failing outbound calls to Secrets Manager and external APIs.',
      },
      environment: 'AWS CLI v2 · VPC Reachability Analyzer / Flow Logs · Bash',
      prerequisites: [
        { vi: 'Phân biệt rõ `502` (backend từ chối/lỗi HTTP) và `504` (timeout đường mạng/SG/NACL).', en: 'Distinguish `502` (bad response/reset) from `504` (dropped packets / timeout in SG, NACL, or routes).' },
        { vi: 'Biết đọc route table, Security Group và NACL trên AWS CLI.', en: 'Able to inspect route tables, Security Groups, and NACLs with AWS CLI.' },
      ],
      steps: [
        { vi: 'Kiểm tra tình trạng target trên ALB (`describe-target-health`) để xác định là timeout kết nối hay lỗi health check HTTP.', en: 'Run `describe-target-health` to separate L4 connection timeouts from HTTP status mismatches.' },
        { vi: 'Lần theo chuỗi gói tin chiều vào: `alb-sg` (egress 8080) → subnet NACL → `app-sg` (ingress 8080 từ `alb-sg`) → process listening `0.0.0.0:8080` (không phải `127.0.0.1`).', en: 'Trace inbound traffic: `alb-sg` egress → subnet NACL → `app-sg` ingress (port 8080 from `alb-sg`) → process bound to `0.0.0.0:8080`.' },
        { vi: 'Lần theo chiều ra: Route Table của private subnet có route `0.0.0.0/0 -> nat-xxx` chưa, và NAT Gateway có nằm trong **public** subnet trỏ về `igw-xxx` không.', en: 'Trace outbound routing: verify private route table `0.0.0.0/0 -> nat-xxx` and confirm the NAT Gateway itself sits in a public subnet with an IGW route.' },
        { vi: 'Đối chiếu VPC Flow Logs tìm bản ghi `REJECT` để khẳng định chính xác SG hay NACL đang chặn gói, sau đó sửa bằng PR Terraform.', en: 'Inspect VPC Flow Logs for `REJECT` records to pinpoint whether SG or NACL drops traffic, then remediate via Terraform PR.' },
      ],
      configSkeleton: {
        filename: 'scripts/debug-vpc-reachability.sh',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail

SUBNET_ID="\${1:?usage: $0 <private-subnet-id> <sg-id> <tg-arn>}"
SG_ID="\${2:?missing security group id}"
TG_ARN="\${3:?missing target group arn}"

echo "=== 1. ALB Target Health ==="
aws elbv2 describe-target-health --target-group-arn "$TG_ARN" \\
  --query "TargetHealthDescriptions[].{Target:Target.Id,Port:Target.Port,State:TargetHealth.State,Reason:TargetHealth.Reason}" \\
  --output table

echo "=== 2. Subnet Route Table ==="
aws ec2 describe-route-tables \\
  --filters "Name=association.subnet-id,Values=$SUBNET_ID" \\
  --query "RouteTables[].Routes[].{Dest:DestinationCidrBlock,PL:DestinationPrefixListId,GW:GatewayId,NAT:NatGatewayId,State:State}" \\
  --output table

echo "=== 3. Subnet NACL Entries ==="
aws ec2 describe-network-acls \\
  --filters "Name=association.subnet-id,Values=$SUBNET_ID" \\
  --query "NetworkAcls[].Entries[].{Num:RuleNumber,Egress:Egress,Proto:Protocol,Action:RuleAction,CIDR:CidrBlock,From:PortRange.From,To:PortRange.To}" \\
  --output table

echo "=== 4. Security Group Rules ==="
aws ec2 describe-security-groups --group-ids "$SG_ID" \\
  --query "SecurityGroups[].{Ingress:IpPermissions,Egress:IpPermissionsEgress}"`,
      },
      verificationChecks: [
        {
          command: 'bash -n scripts/debug-vpc-reachability.sh && shellcheck scripts/debug-vpc-reachability.sh',
          expected: { vi: 'Script pass kiểm tra cú pháp và ShellCheck với exit code `0`.', en: 'Script passes both `bash -n` and `shellcheck` with exit code `0`.' },
        },
        {
          command: 'aws ec2 describe-route-tables --filters "Name=association.subnet-id,Values=$SUBNET_ID" --query "RouteTables[0].Routes[?DestinationCidrBlock==\'0.0.0.0/0\'].State"',
          expected: { vi: 'Trạng thái route là `["active"]`, không phải `["blackhole"]` hay rỗng.', en: 'Returns `["active"]` rather than `["blackhole"]` or an empty array.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'VPC Flow Logs ghi `ACCEPT` chiều đi nhưng không có phản hồi về — lỗi nằm ở đâu?', en: 'VPC Flow Logs show `ACCEPT` outbound yet the caller times out — what is wrong?' },
          answer: { vi: 'Gói tin đã rời ENI nhưng bị chặn ở NACL chiều về (thiếu ephemeral ports `1024-65535`), bị mất đường return trên route table, hoặc dịch vụ đích drop gói.', en: 'The packet exited the ENI, so suspect a missing return rule on the stateless NACL (`1024-65535`), asymmetric return routing, or a remote firewall drop.' },
        },
        {
          question: { vi: 'Trạng thái route `blackhole` nghĩa là gì?', en: 'What causes a `blackhole` state on a VPC route table entry?' },
          answer: { vi: 'Đích của route (NAT Gateway, ENI, hoặc peering connection) đã bị xóa hoặc lỗi. Phải trỏ lại về NAT Gateway lành mạnh hoặc tạo lại bằng Terraform.', en: 'The route target (NAT Gateway, ENI, or peering connection) was deleted or failed. Repoint or recreate the target via Terraform.' },
        },
      ],
      tools: ['do-tool-aws-core', 'do-tool-networking'],
      hint: {
        vi: 'Kiểm tra cả 4 mắt xích theo đúng thứ tự: app listen address → Security Group → stateless NACL → Route Table/NAT.',
        en: 'Walk all four hops systematically: process bind address → Security Group → stateless NACL → Route Table / NAT Gateway.',
      },
      edgeCases: [
        { vi: 'Process bên trong container/EC2 chỉ bind `127.0.0.1:8080` khiến health check từ IP ALB luôn bị từ chối.', en: 'An app listening only on `127.0.0.1:8080` rejects every ALB health check arriving over the ENI.' },
        { vi: 'ALB chỉ được gắn vào 1 AZ trong khi ECS task lại schedule sang AZ thứ 2 chưa bật cho ALB.', en: 'Enabling only one AZ on an ALB leaves tasks scheduled in the second AZ unreachable.' },
        { vi: 'Thiếu DNS resolution hoặc Interface Endpoint bị tắt private DNS khiến SDK phân giải ra IP public không đi qua được.', en: 'Disabled Private DNS on an Interface Endpoint causes AWS SDKs to keep dialing unreachable public IPs.' },
      ],
    },
    {
      kind: 'lab',
      id: 'devops-w11-multiaz-reference-stack',
      day: 6,
      title: 'Lab: Multi-AZ AWS Reference Stack with Cost Guardrails',
      difficulty: 'Hard',
      pattern: 'Multi-AZ VPC Isolation',
      exerciseType: 'lab',
      timeboxMinutes: 55,
      referenceUrl: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
      referenceSource: 'AWS Well-Architected',
      objective: {
        vi: 'Lắp ghép kiến trúc tham chiếu AWS Multi-AZ đầy đủ (VPC 3 tầng, NAT theo từng AZ, S3 Gateway Endpoint, ALB, ECS Fargate, RDS Multi-AZ, IAM least-privilege và Budgets) và kiểm định bằng `terraform validate` + `trivy config`.',
        en: 'Assemble a full Multi-AZ AWS reference stack (3-tier VPC, per-AZ NAT, S3 Gateway Endpoint, ALB, ECS Fargate, RDS Multi-AZ, least-privilege IAM, and Budgets) verified with `terraform validate` and `trivy config`.',
      },
      environment: 'Terraform >= 1.9 · trivy config · tflint · AWS ap-southeast-1',
      prerequisites: [
        { vi: 'Hoàn thành 6 bài tập IAM, VPC, ECS, Storage, FinOps và debug trong Tuần 11.', en: 'Completed the IAM, VPC, ECS, Storage, FinOps, and private-subnet triage exercises in Week 11.' },
        { vi: 'Hiểu tách remote state backend theo `layer` (network / data / app) từ Tuần 9.', en: 'Familiar with layered Terraform state separation from Week 9.' },
      ],
      steps: [
        { vi: 'Tổ chức module gọn gàng: `modules/vpc`, `modules/ecs-service`, `modules/rds-postgres`, `modules/finops-guardrails` gọi từ `envs/prod/main.tf`.', en: 'Compose clean modules (`vpc`, `ecs-service`, `rds-postgres`, `finops-guardrails`) wired inside `envs/prod/main.tf`.' },
        { vi: 'Bật `default_tags`, NAT mỗi AZ, S3 Gateway Endpoint, mã hóa KMS cho S3/EBS/RDS và circuit breaker auto-rollback trên ECS.', en: 'Enable `default_tags`, per-AZ NAT Gateways, S3 Gateway Endpoint, KMS encryption across S3/EBS/RDS, and ECS circuit-breaker rollback.' },
        { vi: 'Ràng buộc IAM Execution/Task Role đúng ARN tài nguyên (không wildcard) và chặn mọi ingress DB trừ `app-sg`.', en: 'Scope IAM task/execution roles to exact ARNs (no wildcards) and restrict DB ingress strictly to `app-sg`.' },
        { vi: 'Chạy bộ kiểm tra cuối cùng (`terraform fmt -check`, `terraform validate`, `trivy config`) và viết ngắn gọn kiến trúc failover khi 1 AZ ngừng hoạt động.', en: 'Run `terraform fmt -check`, `terraform validate`, and `trivy config`, then document single-AZ failover behavior.' },
      ],
      configSkeleton: {
        filename: 'envs/prod/main.tf',
        language: 'hcl',
        code: `module "network" {
  source             = "../../modules/vpc"
  cidr_block         = "10.30.0.0/16"
  azs                = ["ap-southeast-1a", "ap-southeast-1b"]
  single_nat_gateway = false # one NAT per AZ for HA + zero cross-AZ NAT fee
  enable_s3_endpoint = true
}

module "database" {
  source              = "../../modules/rds-postgres"
  subnet_ids          = module.network.isolated_subnet_ids
  allowed_sg_ids      = [module.api.security_group_id]
  multi_az            = true
  storage_encrypted   = true
  deletion_protection = true
  backup_retention    = 14
}

module "api" {
  source             = "../../modules/ecs-service"
  vpc_id             = module.network.vpc_id
  public_subnet_ids  = module.network.public_subnet_ids
  private_subnet_ids = module.network.private_subnet_ids
  image_digest       = var.api_image_digest
  min_capacity       = 2
  max_capacity       = 12
}

module "finops" {
  source            = "../../modules/finops-guardrails"
  env               = "prod"
  monthly_limit_usd = "2500"
  alert_email       = var.platform_alert_email
}`,
      },
      verificationChecks: [
        {
          command: 'terraform fmt -check -recursive envs/prod modules && terraform -chdir=envs/prod validate',
          expected: { vi: 'Code định dạng chuẩn và toàn bộ module kết nối hợp lệ không lỗi.', en: 'Formatting matches `terraform fmt` and root configuration validates cleanly.' },
        },
        {
          command: 'trivy config --severity HIGH,CRITICAL --exit-code 1 envs/prod modules',
          expected: { vi: 'Exit code `0` — không còn lỗi public DB, SG mở rộng hay thiếu mã hóa.', en: 'Exit code `0` — zero public DBs, overly broad SGs, or unencrypted storage findings.' },
        },
      ],
      troubleshooting: [
        {
          question: { vi: 'Nếu mất hẳn 1 AZ (`ap-southeast-1a`), thành phần nào tự chuyển đổi và mất khoảng bao lâu?', en: 'If `ap-southeast-1a` fails completely, which tiers fail over automatically and how quickly?' },
          answer: { vi: 'ALB định tuyến sang task ECS ở AZ `b` ngay khi health check trượt (~30–45s); RDS Multi-AZ tự đẩy standby ở AZ `b` lên làm primary và cập nhật DNS (~60–120s); NAT của AZ `b` vẫn chạy độc lập.', en: 'ALB stops sending traffic to AZ `a` tasks within ~30–45s; RDS Multi-AZ promotes the AZ `b` standby and updates DNS in ~60–120s; AZ `b`’s NAT Gateway stays unaffected.' },
        },
        {
          question: { vi: 'Làm sao tránh phải cấp quá nhiều quyền cho CI/CD khi tách `network`, `database` và `api`?', en: 'How do you keep CI/CD IAM blast radius tight across `network`, `database`, and `api`?' },
          answer: { vi: 'Tách thành 3 state key và 3 IAM role OIDC riêng (hoặc gắn điều kiện tag/prefix) để pipeline deploy app không bao giờ sửa hay xóa được VPC và RDS.', en: 'Split state keys and OIDC deployer roles per layer so an app deployment pipeline can never alter or destroy VPC or RDS resources.' },
        },
      ],
      tools: ['do-tool-aws-core', 'do-tool-terraform', 'do-tool-devsecops'],
      hint: {
        vi: 'Truyền `image_digest` (`@sha256:...`) thay vì tag `:latest` để mọi bản rollback đều tái lập tuyệt đối.',
        en: 'Pass an immutable `image_digest` (`@sha256:...`) instead of `:latest` so every rollout and rollback stays deterministic.',
      },
      edgeCases: [
        { vi: 'Để `single_nat_gateway = true` ở prod khiến toàn bộ outbound AZ `b` chết theo khi AZ `a` lỗi.', en: 'Leaving `single_nat_gateway = true` in production makes AZ `b` lose outbound traffic during an AZ `a` outage.' },
        { vi: 'Quên kích hoạt Cost Allocation Tags làm budget filter theo `user:Service` báo `$0`.', en: 'Unactivated Cost Allocation Tags prevent tag-filtered AWS Budgets from triggering.' },
        { vi: 'App thiếu connection retry/backoff khi RDS failover đổi DNS IP khiến pod crash hàng loạt.', en: 'Without DB connection retries and bounded DNS caching, apps crash during RDS Multi-AZ failover.' },
      ],
    },
  ],
});
