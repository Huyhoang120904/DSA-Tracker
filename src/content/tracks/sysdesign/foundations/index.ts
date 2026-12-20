import { defineFoundations } from '@/content/schema';
import { networkingProtocols } from './01-networking-protocols';
import { requestLifecycleLb } from './02-request-lifecycle-lb';
import { latencyQueueing } from './03-latency-queueing';
import { availabilityFailureModes } from './04-availability-failure-modes';
import { storageEngines } from './05-storage-engines';
import { replicationShardingNosql } from './06-replication-sharding-nosql';
import { cachingInvalidation } from './07-caching-invalidation';
import { asyncMessagingLogs } from './08-async-messaging-logs';
import { distributedCorrectness } from './09-distributed-correctness';
import { capacityObservabilityCraft } from './10-capacity-observability-craft';

export const SD_FOUNDATIONS = defineFoundations([
  networkingProtocols,
  requestLifecycleLb,
  latencyQueueing,
  availabilityFailureModes,
  storageEngines,
  replicationShardingNosql,
  cachingInvalidation,
  asyncMessagingLogs,
  distributedCorrectness,
  capacityObservabilityCraft,
]);
