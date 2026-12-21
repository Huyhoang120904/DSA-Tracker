import { defineFoundations } from '@/content/schema';
import { linuxKernelNamespaces } from './01-linux-kernel-namespaces';
import { networkingTlsProxies } from './02-networking-tls-proxies';
import { gitReleaseSupplyChain } from './03-git-release-supply-chain';
import { containersOciRuntime } from './04-containers-oci-runtime';
import { kubernetesControlPlane } from './05-kubernetes-control-plane';
import { cicdDeploymentDora } from './06-cicd-deployment-dora';
import { iacTerraformState } from './07-iac-terraform-state';
import { cloudIamVpcFinops } from './08-cloud-iam-vpc-finops';
import { observabilityOtelPromql } from './09-observability-otel-promql';
import { sreErrorBudgetsDevsecops } from './10-sre-error-budgets-devsecops';

export const DEVOPS_FOUNDATIONS = defineFoundations([
  linuxKernelNamespaces,
  networkingTlsProxies,
  gitReleaseSupplyChain,
  containersOciRuntime,
  kubernetesControlPlane,
  cicdDeploymentDora,
  iacTerraformState,
  cloudIamVpcFinops,
  observabilityOtelPromql,
  sreErrorBudgetsDevsecops,
]);
