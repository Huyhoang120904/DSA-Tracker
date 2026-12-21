import type { FoundationTopic } from '@/content/schema';

export const cloudIamVpcFinops: FoundationTopic = {
  id: 'devops-f-cloud-iam-vpc',
  order: 8,
  readMinutes: 26,
  shortTitle: {
    vi: 'AWS IAM, VPC & FinOps',
    en: 'AWS IAM, VPC & FinOps',
  },
  badge: {
    vi: 'Nền tảng 08 · Cloud',
    en: 'Foundation 08 · Cloud',
  },
  title: {
    vi: 'Kiến trúc AWS Production: IAM Quyền Tối Thiểu, VPC Multi-AZ, Lưu trữ & FinOps',
    en: 'Production AWS Architecture: Least-Privilege IAM, Multi-AZ VPC, Storage & FinOps',
  },
  summary: {
    vi: 'Thiết kế hạ tầng AWS chuẩn phòng thủ nhiều lớp: đánh giá policy IAM và assume-role STS không access key, mạng VPC Multi-AZ với ALB/NAT/SG/NACL/VPC Endpoints, chọn đúng S3/EBS/RDS, và chặn hóa đơn NAT/egress bùng nổ bằng FinOps.',
    en: 'Architect defense-in-depth AWS foundations: IAM policy evaluation and keyless STS role assumption, Multi-AZ VPC routing (ALB, NAT, SGs, NACLs, VPC Endpoints), S3/EBS/RDS durability trade-offs, and FinOps guardrails against surprise NAT egress bills.',
  },
  whyItMatters: {
    vi: 'Hai lỗi đắt giá nhất của team cloud mới là mở quá rộng quyền IAM (`Action: "*", Resource: "*"`) và đặt dịch vụ/database sai subnet hoặc kéo hàng chục TB dữ liệu S3/ECR đi vòng qua NAT Gateway tốn `$0.045/GB`. Hiểu đúng định tuyến VPC và đánh giá IAM bảo vệ cả dữ liệu lẫn ngân sách.',
    en: 'Two mistakes haunt growing cloud teams: wildcard IAM permissions (`*:*`) that let one compromised pod read every bucket, and routing internal S3/ECR traffic through billable NAT Gateways at `$0.045/GB`. Mastering VPC routing and IAM policy logic protects both security posture and cloud spend.',
  },
  concepts: [
    {
      heading: {
        vi: 'IAM Policy Evaluation: Explicit Deny, Role Assumption & Permission Boundaries',
        en: 'IAM Policy Evaluation: Explicit Deny, STS Roles & Boundaries',
      },
      explanation: {
        vi: 'AWS IAM đánh giá mọi request theo thứ tự chặt chẽ: mặc định là **implicit deny** → chỉ cần một **explicit `Deny`** ở bất kỳ tầng nào (SCP, permission boundary, resource policy, identity policy) là chặn vĩnh viễn → nếu không có deny thì cần ít nhất một explicit `Allow` khớp đủ `Action`, `Resource` và `Condition`.',
        en: 'AWS evaluates every API request strictly: **default implicit deny** → any **explicit `Deny`** across SCPs, permission boundaries, identity policies, or resource policies always wins → otherwise at least one matching explicit `Allow` is required across `Action`, `Resource`, and `Condition`.',
      },
      bullets: [
        {
          vi: 'Ưu tiên IAM Role + STS thay vì IAM User + Access Key: Gắn role cho EC2/ECS/EKS Pod Identity (IRSA) và dùng AWS SSO/IAM Identity Center cho con người; credential tự xoay mỗi vài giờ.',
          en: 'Replace static IAM User access keys with **IAM Roles + STS**: attach Instance Profiles, ECS Task Roles, or EKS Pod Identity for workloads, and SSO for humans so tokens rotate automatically.',
        },
        {
          vi: 'Tách rõ `Resource` và `Condition`: Không cấp `s3:GetObject` lên `*` — giới hạn đúng ARN `arn:aws:s3:::acme-uploads/prefix/*` và thêm condition như `aws:SourceVpc` hoặc `kms:EncryptionContext`.',
          en: 'Scope `Resource` ARNs tightly (e.g., `arn:aws:s3:::acme-uploads/prefix/*`) and reinforce policies with `Condition` keys (`aws:RequestedRegion`, `aws:SourceVpce`, MFA checks).',
        },
        {
          vi: 'Organization SCP & Permission Boundaries: Dù dev được quyền tạo IAM role cho app riêng, **permission boundary** đặt trần quyền tối đa để không ai tự leo thang thành Administrator.',
          en: 'Combine AWS Organizations SCPs with **permission boundaries** so delegated developers can create workload roles without ever escalating themselves to administrator.',
        },
      ],
    },
    {
      heading: {
        vi: 'VPC Multi-AZ: Subnets, Route Tables, NAT Gateway, SG vs NACL',
        en: 'Multi-AZ VPC Topology: Subnets, NAT, Security Groups & NACLs',
      },
      explanation: {
        vi: 'Subnet không tự "public" hay "private" do tên đặt — **subnet là public khi route table của nó trỏ `0.0.0.0/0` tới Internet Gateway (IGW)**; còn private subnet trỏ `0.0.0.0/0` ra NAT Gateway (để tải bản vá một chiều mà internet không gọi thẳng vào được). Luôn đặt ALB và NAT trên ít nhất 2 AZ để chịu lỗi sập một data center.',
        en: 'A subnet becomes public solely when its route table sends `0.0.0.0/0` to an **Internet Gateway (IGW)**. Private subnets hold compute and databases, routing outbound traffic through a **NAT Gateway** (one per AZ for high availability and zero cross-AZ data charges).',
      },
      bullets: [
        {
          vi: 'Security Group (stateful) vs NACL (stateless): **SG** gắn vào ENI/instance/pod, nhớ kết nối chiều về (mở port 443 in thì response tự ra); **NACL** gắn ở subnet, không nhớ trạng thái nên phải mở cả dải ephemeral ports (`1024–65535`) chiều về và hỗ trợ rule `DENY` tường minh.',
          en: '**Security Groups** are stateful instance/ENI firewalls (return traffic allowed automatically; Allow-only). **NACLs** are stateless subnet filters supporting explicit `DENY` rules (requiring explicit ephemeral return port allowances).',
        },
        {
          vi: 'Chained SG references thay vì CIDR rộng: Cho phép DB SG nhận `5432` **chỉ từ `app-sg-id`**, không mở cả CIDR subnet `10.0.0.0/16` để thu nhỏ bề mặt di chuyển ngang.',
          en: 'Reference upstream **Security Group IDs** (`allow 5432 from app-sg`) rather than broad subnet CIDRs so lateral movement inside a private subnet stays blocked.',
        },
        {
          vi: 'Gateway & Interface VPC Endpoints: Lưu lượng nội bộ tới **S3 và DynamoDB** dùng **Gateway Endpoint miễn phí** để đi thẳng trong backbone AWS thay vì tốn phí xử lý GB qua NAT Gateway.',
          en: 'Attach free **Gateway VPC Endpoints** for S3 and DynamoDB so bulk backups, logs, and artifacts stay on the AWS private backbone instead of racking up NAT Gateway data-processing fees.',
        },
      ],
    },
    {
      heading: {
        vi: 'Compute & Storage Foundations: ALB/ASG/ECS/EKS · S3, EBS & RDS',
        en: 'Compute & Storage Trade-offs: S3, EBS, RDS Multi-AZ & Encryption',
      },
      explanation: {
        vi: 'Chọn tầng lưu trữ sai gây vừa chậm vừa tốn kém: S3 là object storage 11 số 9 durability (không phải filesystem POSIX); EBS là block volume gắn chặt một AZ; RDS Multi-AZ nhân bản đồng bộ sang AZ thứ hai để failover tự động (khác Read Replica nhân bản bất đồng bộ cho scale đọc).',
        en: 'Match storage semantics to workload needs: **S3** provides object durability across AZs (never a POSIX mount), **EBS** provides low-latency single-AZ block storage, and **RDS Multi-AZ** uses synchronous standby replication for HA failover (whereas Read Replicas scale reads asynchronously).',
      },
      bullets: [
        {
          vi: 'S3 Lifecycle & Block Public Access: Bật `Block Public Access` cấp account, bật versioning + quy tắc lifecycle chuyển log cũ sang S3 Glacier Instant/Deep Archive và tự xóa multipart upload lỗi sau 7 ngày.',
          en: 'Enable account-level S3 Block Public Access, pair versioning with lifecycle tiering (Standard → IA → Glacier), and expire abandoned multipart uploads after 7 days.',
        },
        {
          vi: 'RDS Multi-AZ vs Read Replica: Multi-AZ chịu sập cả AZ với RPO ≈ 0 và RTO ~60s (chuyển DNS endpoint tự động); Read Replica hỗ trợ tải đọc nhưng có replication lag nên không thay thế backup PITR.',
          en: 'RDS Multi-AZ gives synchronous durability and ~60s automated failover (RPO ≈ 0); Read Replicas offload read traffic asynchronously and never replace automated PITR backups.',
        },
        {
          vi: 'EBS `gp3` mặc định thay cho `gp2`: `gp3` tách rời dung lượng và IOPS/throughput, rẻ hơn ~20% ở cấu hình chuẩn và không bị cạn burst credit đột ngột khi traffic tăng.',
          en: 'Default block volumes to **`gp3`** instead of legacy `gp2`: `gp3` is cheaper per GB and decouples provisioned IOPS/throughput from disk size, eliminating burst-credit throttling.',
        },
      ],
    },
    {
      heading: {
        vi: 'FinOps Thực chiến: Tagging, Rightsizing & Chặn Hóa đơn Egress/NAT',
        en: 'Practical FinOps: Cost Allocation Tagging, Rightsizing & Egress Control',
      },
      explanation: {
        vi: 'FinOps không phải cắt giảm mù quáng làm sập hệ thống; đó là chu trình **Inform → Optimize → Operate** giúp đội kỹ thuật thấy chi phí thật của từng dịch vụ ngay trên dashboard và chặn những "rò rỉ thầm lặng" phổ biến nhất trên cloud.',
        en: 'FinOps is not blind cost-cutting; it is the **Inform → Optimize → Operate** loop giving engineering teams real-time unit cost visibility and preventing the cloud’s quietest billing leaks.',
      },
      bullets: [
        {
          vi: 'Bộ tag bắt buộc bằng IaC/policy: Gắn `env`, `service`, `owner`, `cost-center` qua Terraform `default_tags` để AWS Cost Explorer phân bổ chính xác 95%+ chi tiêu.',
          en: 'Enforce mandatory tags (`env`, `service`, `owner`, `cost-center`) via Terraform `default_tags` and AWS Config/SCPs so cost attribution stays above 95%.',
        },
        {
          vi: 'Thủ phạm đốt tiền âm thầm trên AWS: NAT Gateway data processing (`$0.045/GB`), cross-AZ data transfer (`$0.01/GB` mỗi chiều), CloudWatch Logs giữ vô hạn, EBS snapshot/volume mồ côi (`available`), và instance chạy quá dư CPU.',
          en: 'Top silent AWS bill leaks: NAT Gateway traffic (`$0.045/GB`), cross-AZ transfer (`$0.01/GB` each way), infinite CloudWatch Logs retention, orphaned unattached EBS volumes, and oversized idle instances.',
        },
        {
          vi: 'Savings Plans & Budgets có cảnh báo sớm: Đặt AWS Budgets + Anomaly Detection bắn Slack/email khi dự báo tháng vượt `80%` / `100%`, và mua Savings Plan chỉ cho phần nền steady-state ổn định.',
          en: 'Configure AWS Budgets and Cost Anomaly Detection alerting at `80%`/`100%` forecasted spend, and apply Savings Plans strictly to predictable steady-state baseline capacity.',
        },
      ],
    },
  ],
  rulesOfThumb: [
    {
      vi: 'Tạo **Gateway VPC Endpoint cho S3 và DynamoDB** trên mọi VPC ngay ngày đầu dựng hạ tầng — miễn phí, bảo mật hơn (không đi ra internet công cộng) và triệt tiêu hàng nghìn USD phí NAT.',
      en: 'Provision free **S3 and DynamoDB Gateway VPC Endpoints** on day one in every VPC to keep traffic private and eliminate unnecessary NAT processing charges.',
    },
    {
      vi: 'Mọi dịch vụ database (RDS/ElastiCache) phải nằm trong **private/isolated subnet**, tuyệt đối `publicly_accessible = false` và chỉ nhận traffic từ SG ID của tầng app.',
      en: 'Keep databases strictly in **private isolated subnets** with `publicly_accessible = false` and ingress allowed exclusively from application Security Group IDs.',
    },
    {
      vi: 'Cấm dùng **root account** cho công việc hằng ngày; bật MFA phần cứng, không tạo root access key và gom riêng production/staging/security vào các AWS Account độc lập.',
      en: 'Lock the AWS **root user** behind hardware MFA with zero access keys, and isolate production, staging, and audit logs across separate AWS accounts.',
    },
  ],
  comparisonTable: {
    columns: [
      { vi: 'Cơ chế bảo vệ VPC', en: 'VPC Control' },
      { vi: 'Phạm vi & Trạng thái', en: 'Scope & State' },
      { vi: 'Hành vi đặc trưng', en: 'Key Behavior' },
    ],
    rows: [
      {
        label: 'Security Group (SG)',
        metric: 'ENI / Pod · Stateful',
        note: {
          vi: 'Chỉ rule Allow; tự động cho chiều trả về; tham chiếu chéo được theo SG ID.',
          en: 'Allow-only; automatic return traffic tracking; supports chaining by SG ID.',
        },
      },
      {
        label: 'Network ACL (NACL)',
        metric: 'Subnet · Stateless',
        note: {
          vi: 'Hỗ trợ DENY rõ ràng theo số rule; phải mở ephemeral ports (`1024–65535`) chiều về.',
          en: 'Ordered rules supporting explicit DENY; requires manual ephemeral return rules.',
        },
      },
      {
        label: 'Gateway Endpoint',
        metric: 'Route Table · Free',
        note: {
          vi: 'Chuyển lưu lượng S3/DynamoDB thẳng trên mạng AWS, bỏ qua NAT Gateway.',
          en: 'Routes S3/DynamoDB privately inside AWS backbone with zero hourly/GB fee.',
        },
      },
    ],
  },
  codeExamples: [
    {
      title: {
        vi: 'IAM Policy Quyền tối thiểu chuẩn (đọc đúng prefix S3, chặn truyền không HTTPS)',
        en: 'Least-Privilege IAM Policy (Scoped S3 Prefix + Explicit Deny Non-TLS)',
      },
      complexity: 'Zero Wildcard',
      code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadInvoiceObjectsOnly",
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::acme-prod-docs/invoices/*"
    },
    {
      "Sid": "DenyInsecureTransport",
      "Effect": "Deny",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::acme-prod-docs",
        "arn:aws:s3:::acme-prod-docs/*"
      ],
      "Condition": { "Bool": { "aws:SecureTransport": "false" } }
    }
  ]
}`,
      explanation: {
        vi: 'Statement đầu chỉ mở `s3:GetObject` cho đúng prefix `/invoices/*` (không có `s3:*` hay `*`); statement thứ hai dùng explicit `Deny` ép buộc 100% request qua HTTPS/TLS.',
        en: 'First statement grants solely `s3:GetObject` on the exact `/invoices/*` prefix; the explicit `Deny` guarantees unencrypted HTTP requests are rejected regardless of any other attached policy.',
      },
    },
  ],
  pitfalls: [
    {
      vi: 'Chỉ đặt 1 NAT Gateway duy nhất ở `AZ-a` cho cả `AZ-b` để tiết kiệm `$32/tháng` — khi `AZ-a` gặp sự cố toàn bộ private subnet ở `AZ-b` mất kết nối ra ngoài, lại còn tốn thêm phí cross-AZ.',
      en: 'Sharing one NAT Gateway in `AZ-a` across `AZ-b` turns a single-AZ failure into a multi-AZ outbound outage while quietly adding cross-AZ transfer charges.',
    },
    {
      vi: 'Quên gán `route table` chứa IGW/NAT hoặc quên mở ephemeral ports chiều về trên custom NACL, khiến request timeout im lặng khó debug hơn lỗi `Connection refused`.',
      en: 'Forgetting return ephemeral ports on a custom NACL or missing NAT route associations produces silent packet drops (`timeout`) instead of crisp connection-refused errors.',
    },
    {
      vi: 'Dùng `s3:GetObject` hoặc pull image ECR số lượng lớn từ EKS private node không có VPC Endpoint → hóa đơn NAT Gateway tăng đột biến gấp nhiều lần chi phí EC2.',
      en: 'Pulling large container images from ECR or dumping logs to S3 across a NAT Gateway without VPC Endpoints routinely spikes NAT charges above compute spend.',
    },
    {
      vi: 'Gắn AWS Managed Policy `AdministratorAccess` hoặc `PowerUserAccess` cho service pod vì "cho chạy trước rồi siết sau" — thực tế hiếm khi ai quay lại siết.',
      en: 'Attaching broad managed policies like `PowerUserAccess` temporarily to unblock a launch creates permanent over-privileged blast radius across the account.',
    },
  ],
  quickCheck: [
    {
      id: 'do-f8-q1',
      question: {
        vi: 'Một IAM Role có đồng thời 1 policy `Allow s3:GetObject` và 1 SCP/policy `Deny s3:*` khi `aws:SecureTransport = false`. Request qua HTTP có thành công không?',
        en: 'An IAM Role carries both an `Allow s3:GetObject` policy and a `Deny s3:*` conditioned on `aws:SecureTransport = false`. What happens on a plain HTTP request?',
      },
      answer: {
        vi: '**Bị chặn (Denied)** vì trong cơ chế đánh giá AWS IAM, chỉ cần **một explicit `Deny`** khớp điều kiện ở bất kỳ tầng nào đều ghi đè toàn bộ các câu `Allow`.',
        en: '**Denied.** In AWS IAM policy evaluation, a single matching explicit `Deny` at any layer unconditionally overrides every `Allow`.',
      },
    },
    {
      id: 'do-f8-q2',
      question: {
        vi: 'Dịch vụ ECS chạy ở private subnet đột nhiên không kết nối được internet để gọi API đối tác sau khi bạn thêm NACL chặt mới. Nguyên nhân hay gặp nhất là gì?',
        en: 'An ECS task in a private subnet suddenly times out calling an external HTTPS API after adding a stricter custom NACL. What is the likeliest cause?',
      },
      answer: {
        vi: 'NACL là **stateless**: bạn đã mở outbound port `443` nhưng quên mở **inbound ephemeral ports (`1024–65535`)** để nhận gói phản hồi quay về.',
        en: 'NACLs are **stateless**: outbound port `443` is open, but **inbound ephemeral ports (`1024–65535`)** were omitted, silently dropping the server’s return packets.',
      },
    },
    {
      id: 'do-f8-q3',
      question: {
        vi: 'Hóa đơn AWS tháng này bỗng tăng vọt ở dòng `NatGateway-Bytes` dù traffic web người dùng không đổi. Bạn kiểm tra ngay thứ gì đầu tiên?',
        en: 'Your AWS bill spikes sharply on `NatGateway-Bytes` while customer traffic stayed flat. What should you inspect first?',
      },
      answer: {
        vi: 'Bật/xem VPC Flow Logs để tìm lưu lượng nội bộ đang đi vòng qua NAT tới **S3, DynamoDB, ECR hoặc CloudWatch** (thiếu Gateway/Interface VPC Endpoint), hoặc job backup/log shipping mới cấu hình nhầm endpoint công cộng.',
        en: 'Check VPC Flow Logs for bulk internal traffic hitting **S3, DynamoDB, ECR, or CloudWatch** over the NAT Gateway instead of VPC Endpoints — or a new retry loop/backup job targeting public endpoints.',
      },
    },
    {
      id: 'do-f8-q4',
      question: {
        vi: 'Khác biệt cốt lõi giữa **RDS Multi-AZ** và **RDS Read Replica** khi thiết kế kiến trúc sẵn sàng cao là gì?',
        en: 'What is the fundamental architectural difference between **RDS Multi-AZ** and an **RDS Read Replica**?',
      },
      answer: {
        vi: 'Multi-AZ dùng **nhân bản đồng bộ** sang standby để tự động failover (RPO ≈ 0) và không phục vụ traffic đọc trực tiếp; Read Replica dùng **nhân bản bất đồng bộ** để mở rộng truy vấn đọc và có thể bị trễ vài trăm ms đến vài giây.',
        en: 'Multi-AZ uses **synchronous** replication strictly for high-availability failover (RPO ≈ 0, standby idle); Read Replicas use **asynchronous** replication to offload read queries at the cost of potential replication lag.',
      },
    },
  ],
  deepReadings: [
    {
      title: 'AWS IAM User Guide — Policy Evaluation Logic',
      authorOrSource: 'AWS Docs',
      kind: 'docs',
      url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html',
      sectionHint: {
        vi: 'Xem sơ đồ thứ tự đánh giá Explicit Deny, SCP, Permission Boundaries và IAM Roles',
        en: 'Study the policy evaluation flow across SCPs, boundaries, identity, and resource policies',
      },
      whyRead: {
        vi: 'Hiểu tận gốc cách AWS chấp thuận hoặc từ chối mọi lời gọi API thay vì mò mẫm thử sai policy.',
        en: 'Authoritative guide to reasoning deterministically about AWS permissions and cross-account assume-role chains.',
      },
      estimatedTime: '20 min',
      level: 'core',
    },
    {
      title: 'Amazon VPC User Guide — Subnets, NAT & Endpoints',
      authorOrSource: 'AWS Docs',
      kind: 'docs',
      url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
      sectionHint: {
        vi: 'Tập trung Route Tables, NAT Gateways, SG vs NACL và Gateway VPC Endpoints',
        en: 'Focus on Route Tables, Multi-AZ NAT Gateways, SG vs NACL, and Gateway Endpoints',
      },
      whyRead: {
        vi: 'Cẩm nang chuẩn để gỡ lỗi mất kết nối private subnet và thiết kế mạng cloud an toàn ngay từ đầu.',
        en: 'Essential troubleshooting blueprint for unreachable subnets, routing blackholes, and private AWS service access.',
      },
      estimatedTime: '22 min',
      level: 'core',
    },
    {
      title: 'AWS Well-Architected Framework',
      authorOrSource: 'AWS Docs',
      kind: 'docs',
      url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html',
      sectionHint: {
        vi: 'Đọc trụ cột Security, Reliability và Cost Optimization',
        en: 'Prioritize the Security, Reliability, and Cost Optimization pillars',
      },
      whyRead: {
        vi: 'Khung đánh giá tiêu chuẩn dùng trong review kiến trúc thực tế và phỏng vấn Senior DevOps/Cloud.',
        en: 'Industry rubric for structured architecture reviews and production trade-off discussions.',
      },
      estimatedTime: '25 min',
      level: 'deep',
    },
    {
      title: 'FinOps Foundation — Cloud Cost Framework',
      authorOrSource: 'FinOps Foundation',
      kind: 'blog',
      url: 'https://www.finops.org/framework/',
      sectionHint: {
        vi: 'Nắm 3 giai đoạn Inform, Optimize và Operate cùng unit economics',
        en: 'Review the Inform–Optimize–Operate phases and unit-cost attribution',
      },
      whyRead: {
        vi: 'Biến quản lý chi phí cloud thành thói quen kỹ thuật chủ động thay vì phản ứng muộn cuối quý.',
        en: 'Turns cloud cost control into an engineering feedback loop instead of reactive quarterly spreadsheet cuts.',
      },
      estimatedTime: '15 min',
      level: 'reference',
    },
  ],
  resourceIds: ['do-aws-iam', 'do-aws-vpc', 'do-aws-eks', 'do-aws-well-architected', 'do-finops-framework'],
};
