# System Design Track — Design & Contract

## Goal
Add a second 12-week track, **System Design**, to Cadence, following exactly the same rules & flow as the DSA track, sharing one engine. DSA behaviour, storage and SCHEDULE.md stay byte-identical.

## Invariants (same rules as DSA)
- 12 weeks · 84 days · 4 phases; 9–6 cadence: Mon–Fri 1 item (45–60 min), Sat = review-queue clearance + 1 light item, Sun = 1 full design + Sunday capsule ("Case Study").
- Start-date picker, holiday presets, Skip today (+1d) shifting; Green/Yellow/Red spaced repetition (+3d / +3d,+7d), 1-line Pattern Trigger, notes, checklist, timer rule (SD: 30 / 45 min).
- 2-step Theory → Practice in Today; 12-node prerequisite DAG mindmap; dashboard; resources; Day-0 "Building Blocks" + "Latency & Capacity Numbers".
- VI default + EN, 100% VI coverage (tested). Exports .md/.ics/.csv/.json per track. Design tokens only, WCAG AA, icon+text for G/Y/R, reduced motion, mobile without horizontal overflow.

## Community references
Hello Interview Delivery Framework (Requirements → Core Entities → API → High-Level Design → Deep Dives); Alex Xu, System Design Interview Vol 1–2; donnemartin/system-design-primer; ByteByteGo system-design-101; Kleppmann, Designing Data-Intensive Applications.

## Types (src/data/types.ts — engine)
```ts
export type TrackId = 'dsa' | 'sysdesign';
export type DesignExerciseType = 'drill' | 'design' | 'mock';
export interface DesignDeepDive { question: string; answer: string; }
// Problem gains:  kind?: 'dsa';
export interface DesignProblem {
  kind: 'design';
  id: string;                 // /^sd-w\d{1,2}-[a-z0-9-]+$/
  week: number; dayIndex: number; slotType: SlotType;   // week = floor(dayIndex/7)+1; dayIndex%7: 5=saturday, 6=sunday
  title: string; difficulty: Difficulty; topic: string; pattern: string; // pattern = core design pattern, e.g. 'Base62 + Key Generation Service'
  exerciseType: DesignExerciseType; timeboxMinutes: number; // 20..60
  referenceUrl: string; referenceSource: string;           // https only
  prompt: string;
  functionalRequirements: string[];     // >=3
  nonFunctionalRequirements: string[];  // >=3
  estimation: string;                   // back-of-envelope with numbers
  coreEntities: string[];               // >=2
  apiSketch: string;                    // code text (REST/gRPC/schema), >20 chars
  highLevelDesign: string[];            // >=3 ordered steps
  deepDives: DesignDeepDive[];          // >=2
  buildingBlocks: string[];             // >=1, ids from SD_TOOLKIT_ITEMS
  hint: string;                         // >10 chars
  edgeCases: string[];                  // >=3 failure modes / trade-off checks (uses progress.checkedEdgeCases)
  isMockSession?: boolean;
}
export type StudyItem = Problem | DesignProblem;
export interface QuickRefRow { constraint: string; maxComplexity: string; typicalPattern: string; }
export interface ProblemTranslation { hint: string; edgeCases: string[]; }
export interface DesignProblemTranslation extends ProblemTranslation {
  prompt: string; functionalRequirements: string[]; nonFunctionalRequirements: string[];
  estimation: string; highLevelDesign: string[]; deepDives: DesignDeepDive[];
}  // array lengths must equal the EN item's
export interface WeekTranslation { title: string; subtitle: string; coreCsTitle: string; coreCsKeyPoints: string[]; coreCsPrompt: string; }
export interface ToolkitTranslation { summary: string; notes: Record<string, string>; }
// ResourceCategory += 'Engineering Blog';  CoreCsCategory += 'Case Study';
// ScheduledDay.problems: StudyItem[];  ReviewBucketItem.problem: StudyItem;  CourseStoreState.track?: TrackId;
```
`src/lib/studyItem.ts`: `export function isDesignProblem(i: StudyItem): i is DesignProblem { return i.kind === 'design'; }`
(Existing DSA translation files may keep their local interfaces or import these.)

## Track engine (src/tracks/* — engine)
```ts
export interface TrackDefinition {
  id: TrackId; storageKey: string; defaultStartDate: string; totalDays: number; totalWeeks: number;
  label: BilingualText; brand: BilingualText; documentTitle: BilingualText; capsuleLabel: BilingualText;
  items: StudyItem[]; weeks: WeekMeta[]; phases: CurriculumPhase[]; theoryModules: WeekTheoryModule[];
  mindmap: { viewBox:{width:number;height:number}; nodeSize:{width:number;height:number}; nodes: MindmapNodeLayout[]; edges:{from:number;to:number}[] };
  resources: TechResource[]; toolkitItems: PythonToolkitItem[]; quickTable: QuickRefRow[];
  translations: { items: Record<string, ProblemTranslation | DesignProblemTranslation>; weeks: Record<number, WeekTranslation>;
                  resources: Record<string,string>; toolkit: Record<string, ToolkitTranslation>; quickTable: Record<string,string> };
  timerPresets: { practice: number; mock: number }; defaultBookmarks: string[];
}
export interface TrackRuntime extends TrackDefinition {
  getWeekMeta(week:number): WeekMeta; getItemsForDay(dayIndex:number): StudyItem[]; getItemsForWeek(week:number): StudyItem[];
  getItemById(id:string): StudyItem | undefined; findResource(id:string): TechResource | undefined;
  getWeekTheory(week:number): WeekTheoryModule; getPhaseForWeek(week:number): CurriculumPhase;
  getPrerequisiteChain(week:number): Set<number>; getDirectUnlockedWeeks(week:number): number[];
  localizeItem<T extends StudyItem>(item:T, lang:Language): T; localizeWeek(w:WeekMeta, lang:Language): WeekMeta;
  localizeResource(r:TechResource, lang:Language): TechResource; localizeToolkitItem(i:PythonToolkitItem, lang:Language): PythonToolkitItem;
  localizeQuickRow(row:QuickRefRow, lang:Language): QuickRefRow;
}
```
Files: `types.ts`, `runtime.ts` (`buildTrackRuntime(def)`), `dsa.ts` (`DSA_TRACK`, storageKey `cadence_dsa_v1`, start 2026-12-21, timer {20,35}, capsule "Core CS"), `systemDesign.ts` (`SYSTEM_DESIGN_TRACK`, `cadence_sysdesign_v1`, start 2027-03-15, timer {30,45}, capsule "Case Study"/"Tình huống thực tế", bookmarks ['sd-hello-delivery','sd-primer','sd-latency-numbers','sd-bytebytego-101']), `registry.ts` (`TRACK_IDS`, `loadTrack(id): Promise<TrackRuntime>` — sysdesign ONLY via `import('./systemDesign')`), `TrackContext.tsx` (`TrackProvider`, `useTrack()`), `prefs.ts` (`cadence_active_track_v1`, `cadence_prefs_v1`).
Libs keep DSA defaults: `generateSchedule(start, skipped=[], totalDays=84, lang='en', track=DSA_TRACK)`; `exportToMarkdown/ICS/CSV(..., track=DSA_TRACK)` (SD: title "Cadence System Design", no "LeetCode" columns — use Type/Timebox/Reference, ICS PRODID & UID prefix `cadence-sysdesign-`); `exportToJSON` writes `track`; `parseImportedJSON(raw, expectedTrack='dsa')` rejects mismatch; dashboard metrics take `phases` (default DSA). Import DSA defaults from `src/tracks/dsa.ts` (not registry) to avoid cycles; `runtime.ts` must not import scheduler/exporters.
`useCourseStore(track)`: storageKey/defaults/items/theoryTotal from track; theme+lang read/written through prefs; `App.tsx` renders `<TrackProvider track><CourseApp key={track.id}/></TrackProvider>`, SD loaded async with RouteFallback.

## SD data files (src/data/systemDesign/) and export names
| File | Export(s) | Owner |
|---|---|---|
| weeks.ts | `SD_WEEKS: WeekMeta[]` | catalog |
| resources.ts | `SD_RESOURCES: TechResource[]` | catalog |
| buildingBlocks.ts | `SD_TOOLKIT_ITEMS: PythonToolkitItem[]`, `SD_QUICK_TABLE: QuickRefRow[]` | catalog |
| translationsWeeks.vi.ts | `SD_WEEKS_VI`, `SD_RESOURCES_VI`, `SD_TOOLKIT_VI`, `SD_QUICK_TABLE_VI` | catalog |
| problemsPart1/2/3.ts | `SD_PROBLEMS_PART_1/2/3: DesignProblem[]` | content-a/b/c |
| theoryPart1/2/3.ts | `SD_THEORY_PART_1/2/3: WeekTheoryModule[]` | content-a/b/c |
| translationsProblems1/2/3.vi.ts | `SD_PROBLEMS_VI_1/2/3: Record<string, DesignProblemTranslation>` | content-a/b/c |
| theory.ts | `SD_PHASES`, `SD_THEORY_MODULES`, `SD_MINDMAP_*` | engine |
| index.ts | assembles `SYSTEM_DESIGN` data for the track | engine |

## Ownership (only edit your files)
- engine: src/data/types.ts, src/lib/studyItem.ts, src/tracks/**, src/data/curriculum.ts, src/data/theoryCurriculum.ts, src/data/systemDesign/{index,theory}.ts, src/lib/{scheduler,spacedRepetition,dashboardMetrics,exporters,localize,dateUtils}.ts, src/hooks/useCourseStore.ts, src/App.tsx, src/lib/__tests__/**, scripts/**, .github/workflows/ci.yml, SCHEDULE_SYSTEM_DESIGN.md, docs/system-design-track.md (updates).
- ui-shell: src/components/layout/**, src/components/roadmap/**, src/components/dashboard/**, src/components/theory/{WeekTheorySection,TheoryDiagram}.tsx, src/components/workbench/TimetableStrip.tsx, src/components/ui/**, src/pages/{Dashboard,Schedule,Reviews,Course,Resources,SettingsExports}View.tsx, src/lib/i18n.ts.
- ui-workbench: src/pages/TodayView.tsx, src/components/workbench/{ProblemWorkbench,DesignWorkbench,StudyTimer,StudyPhaseStepper}.tsx, src/lib/i18nDesign.ts.
- diagrams: src/components/theory/SystemDesignDiagram.tsx.
- catalog: src/data/systemDesign/{weeks,resources,buildingBlocks,translationsWeeks.vi}.ts; README.md, PRODUCT.md, DESIGN.md (SD sections, at the end).
- content-a: src/data/systemDesign/{problemsPart1,theoryPart1,translationsProblems1.vi}.ts (weeks 1–4); content-b: Part2 (weeks 5–8); content-c: Part3 (weeks 9–12).

## Phases
1 · weeks 1–4 · "Phase 1 · Foundations" / "Giai đoạn 1 · Nền tảng" — "Frame any prompt, estimate capacity, design APIs and data models, and scale a stateless web tier." / "Đóng khung đề bài, ước lượng tải, thiết kế API & mô hình dữ liệu, mở rộng tầng web stateless."
2 · weeks 5–7 · "Phase 2 · Scaling Reads & Writes" / "Giai đoạn 2 · Mở rộng Đọc & Ghi" — "Cache hot paths, partition and replicate data, and decouple work with queues and streams." / "Cache đường nóng, phân mảnh & nhân bản dữ liệu, tách rời xử lý bằng hàng đợi và stream."
3 · weeks 8–10 · "Phase 3 · Distributed Correctness" / "Giai đoạn 3 · Đúng đắn trong Hệ phân tán" — "Reason about consistency, consensus, contention and failure — then make systems observable." / "Lập luận về nhất quán, đồng thuận, tranh chấp và lỗi — rồi làm hệ thống quan sát được."
4 · weeks 11–12 · "Phase 4 · Product Designs & Capstone" / "Giai đoạn 4 · Thiết kế Sản phẩm & Tổng duyệt" — "Combine every building block in classic product designs and timed 45-minute mocks." / "Kết hợp mọi khối xây dựng trong các bài thiết kế kinh điển và mock 45 phút bấm giờ."
Prerequisites (DAG): 1:[] 2:[1] 3:[1] 4:[2] 5:[3,4] 6:[3] 7:[4] 8:[6] 9:[7,8] 10:[4,7] 11:[5,6,7] 12:[9,10,11].

## Outline (title · day slots fixed; D = dayIndex; Sat = D%7==5, Sun = D%7==6; types: drill/design/mock)
W1 Framework & Back-of-the-Envelope — D0 drill Requirements drill: URL shortener FR/NFR · D1 drill Estimation: Twitter-scale QPS & storage · D2 drill Latency numbers & single-server capacity · D3 drill Core entities & API for a URL shortener · D4 drill Availability math: nines, SLA/SLO/SLI · D5 drill Timed framework walkthrough: Pastebin · D6 design Design a URL Shortener (Bitly). Capsule: scaling a web app to the first million users (Case Study).
W2 Networking & API Design — D7 drill Request lifecycle: DNS→TCP→TLS→HTTP · D8 drill REST resource modeling & status codes · D9 drill Pagination (offset vs cursor) & idempotency keys · D10 drill REST vs gRPC vs GraphQL · D11 drill Real-time transport: polling vs long polling vs SSE vs WebSockets · D12 drill API design + rate-limit headers for Pastebin · D13 design Design Facebook Live Comments. Capsule: Stripe idempotency keys.
W3 Databases & Data Modeling — D14 drill SQL vs NoSQL selection · D15 drill Schema design: Instagram users/posts/follows · D16 drill Indexes: B-tree vs LSM, composite indexes · D17 drill Transactions & isolation anomalies · D18 drill Access-pattern-first key design (DynamoDB) · D19 drill Geospatial indexing: geohash vs quadtree · D20 design Design Yelp / Proximity Service. Capsule: How Discord stores trillions of messages.
W4 Scaling the Stateless Tier — D21 drill Vertical vs horizontal scaling & stateless sessions · D22 drill Load balancers L4 vs L7, algorithms, health checks · D23 drill CDN & HTTP caching headers · D24 drill Reverse proxy & API gateway responsibilities · D25 drill Autoscaling & graceful degradation · D26 drill Zero-to-millions architecture evolution · D27 design Design a Photo Sharing Service (upload & view path, presigned URLs). Capsule: Netflix Open Connect / CDN at scale.
W5 Caching — D28 drill Cache-aside vs read/write-through vs write-back · D29 drill Eviction (LRU/LFU) & TTL design with Redis · D30 drill Cache invalidation & consistency · D31 drill Stampede, thundering herd & hot keys · D32 drill Multi-layer caching: browser, CDN, app, DB · D33 drill Real-time leaderboard with Redis sorted sets · D34 design Design a News Feed (fan-out on write vs read). Capsule: Scaling Memcache at Facebook.
W6 Partitioning & Replication — D35 drill Leader-follower, multi-leader, leaderless · D36 drill Read replicas & replication lag (read-your-writes) · D37 drill Sharding: range vs hash vs directory, hot partitions · D38 drill Consistent hashing with virtual nodes · D39 drill Quorums (N, R, W) & hinted handoff · D40 drill Resharding & rebalancing · D41 design Design a Distributed Key-Value Store (Dynamo-style). Capsule: Amazon Dynamo paper.
W7 Async Processing & Messaging — D42 drill Queue vs log/stream (SQS/RabbitMQ vs Kafka) · D43 drill Delivery semantics & idempotent consumers · D44 drill Pub/sub, partitions, ordering & consumer groups · D45 drill Transactional outbox & CDC · D46 drill Backpressure, retries & dead-letter queues · D47 drill Design a Notification System · D48 design Design a Web Crawler. Capsule: Kafka at LinkedIn (the log).
W8 Consistency, Consensus & IDs — D49 drill CAP & PACELC · D50 drill Consistency models: linearizable, causal, eventual · D51 drill Leader election & Raft overview · D52 drill Unique IDs: UUID vs ticket server vs Snowflake · D53 drill Clocks, vector clocks & conflict resolution (LWW, CRDT) · D54 drill Design a Unique ID Generator · D55 design Design Google Docs (collaborative editing: OT vs CRDT). Capsule: Twitter Snowflake.
W9 Contention & Distributed Transactions — D56 drill Optimistic vs pessimistic concurrency · D57 drill Distributed locks, leases & fencing tokens · D58 drill 2PC vs Saga (orchestration vs choreography) · D59 drill Idempotent, exactly-once-effect payments · D60 drill Inventory holds with TTL · D61 drill Design an Online Auction (bid contention) · D62 design Design Ticketmaster. Capsule: Kleppmann on distributed locking (or Shopify flash sales).
W10 Reliability, Rate Limiting & Observability — D63 drill Rate limiting algorithms (token/leaky bucket, sliding window) · D64 drill Timeouts, retries, backoff+jitter, circuit breakers · D65 drill Redundancy, failover, multi-region, RPO/RTO · D66 drill Observability: logs, metrics, traces, SLOs & alerts · D67 drill Security basics: authN/Z, OAuth/JWT, encryption, abuse · D68 drill Design a Rate Limiter · D69 design Design a Metrics Monitoring & Alerting System. Capsule: Google SRE — SLOs (or Stripe rate limiters).
W11 Product Designs: Real-time, Media & Location — D70 design Design a Chat System (WhatsApp) · D71 design Design YouTube (upload, transcode, adaptive streaming) · D72 design Design Dropbox / Google Drive (chunking & sync) · D73 design Design Uber ride matching · D74 design Design Search Autocomplete · D75 drill Design a Distributed Job Scheduler · D76 design Design an Ad Click Aggregator. Capsule: Behavioral — explaining trade-offs & leveling (Behavioral).
W12 Timed Mocks (all `exerciseType:'mock'`, `isMockSession:true`, 45 min) — D77 Design Twitter/X timeline · D78 Design a Hotel Reservation System · D79 Design a Payment System · D80 Design LeetCode (online judge) · D81 Design a Distributed Message Queue · D82 Design a Food Delivery App (DoorDash) · D83 Design Object Storage (Amazon S3). Capsule: Interview-day playbook (Behavioral).
Difficulty guide: drills Easy/Medium, designs Medium/Hard, mocks Hard (Medium allowed). Timebox: drills 25–30, Sat drill 30–45, designs 45–60, mocks 45.

## Building-block IDs (SD_TOOLKIT_ITEMS)
bb-load-balancer, bb-cdn, bb-api-gateway, bb-cache-redis, bb-sql-db, bb-nosql-kv, bb-wide-column, bb-object-storage, bb-message-queue, bb-event-stream, bb-search-index, bb-realtime-gateway, bb-coordination, bb-stream-processor, bb-geo-index.

## Resources (SD_RESOURCES — IDs stable; catalog verifies URLs)
sd-hello-delivery https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery · sd-hello-core-concepts https://www.hellointerview.com/learn/system-design/in-a-hurry/core-concepts · sd-hello-key-tech https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies · sd-hello-breakdowns https://www.hellointerview.com/learn/system-design/problem-breakdowns/overview · sd-primer https://github.com/donnemartin/system-design-primer · sd-bytebytego-101 https://github.com/ByteByteGoHq/system-design-101 · sd-bytebytego-blog https://blog.bytebytego.com/ · sd-roadmap-sh https://roadmap.sh/system-design · sd-latency-numbers https://gist.github.com/jboner/2841832 · sd-ddia https://dataintensive.net/ · sd-mdn-http https://developer.mozilla.org/en-US/docs/Web/HTTP · sd-mdn-websockets https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API · sd-mdn-sse https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events · sd-google-api-design https://cloud.google.com/apis/design · sd-grpc-intro https://grpc.io/docs/what-is-grpc/introduction/ · sd-stripe-idempotency https://stripe.com/blog/idempotency · sd-stripe-rate-limiters https://stripe.com/blog/rate-limiters · sd-postgres-indexes https://www.postgresql.org/docs/current/indexes.html · sd-postgres-isolation https://www.postgresql.org/docs/current/transaction-iso.html · sd-use-the-index https://use-the-index-luke.com/ · sd-dynamodb-modeling https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html · sd-discord-messages https://discord.com/blog/how-discord-stores-trillions-of-messages · sd-cloudflare-cdn https://www.cloudflare.com/learning/cdn/what-is-a-cdn/ · sd-cloudflare-lb https://www.cloudflare.com/learning/performance/what-is-load-balancing/ · sd-nginx-lb https://nginx.org/en/docs/http/load_balancing.html · sd-aws-caching https://aws.amazon.com/builders-library/caching-challenges-and-strategies/ · sd-redis-docs https://redis.io/docs/latest/ · sd-memcache-fb https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala · sd-dynamo-paper https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html · sd-consistent-hashing https://www.toptal.com/big-data/consistent-hashing · sd-kafka-intro https://kafka.apache.org/intro · sd-kafka-log https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying · sd-outbox https://microservices.io/patterns/data/transactional-outbox.html · sd-saga https://microservices.io/patterns/data/saga.html · sd-raft https://raft.github.io/ · sd-jepsen-consistency https://jepsen.io/consistency · sd-twitter-snowflake https://blog.x.com/engineering/en_us/a/2010/announcing-snowflake · sd-kleppmann-locking https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html · sd-aws-backoff https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ · sd-sre-slo https://sre.google/sre-book/service-level-objectives/ · sd-owasp-api https://owasp.org/API-Security/ · sd-excalidraw https://excalidraw.com/ · sd-netflix-blog https://netflixtechblog.com/ · sd-uber-blog https://www.uber.com/blog/engineering/ · sd-highscalability https://highscalability.com/ · sd-tih-behavioral https://www.techinterviewhandbook.org/behavioral-interview/

## Quality bar (content)
Per theory module (match DSA depth, ~20–30 KB/week): readMinutes 15–25; mentalModel, analogy, diagramCaption; whenToUse ≥4 rows (signal = requirement signal, pattern = design choice, complexity = trade-off/cost label, why); coreTemplate = architecture skeleton (Python pseudo-code, API/schema, or config) ≥30 chars; dryRun = request walkthrough ≥4 steps; pitfalls ≥4; deepDiveSections ≥4 (explanation 3–6 sentences, ≥3 bullets, keyInsight; optional codeExample / complexityTable used as option-comparison table); blogQuotes ≥2 from real sources with https url (verbatim short quotes verified, else paraphrase clearly); miniQuiz ≥3; resourceIds ≥4 (valid SD ids). All BilingualText in natural Vietnamese (English tech terms kept as Vietnamese engineers use them).
Per DesignProblem: all fields per Types minimums; estimation contains concrete numbers; deep dives discuss trade-offs and alternatives; VI translation for every item with equal array lengths. Item titles stay English (like LeetCode titles).

## Tests (engine adds)
`systemDesign.test.ts`: 12 SD weeks [1..12]; exactly 84 items, exactly one per dayIndex 0..83, week/slotType consistent with dayIndex; unique ids matching `^sd-w\d{1,2}-`; https referenceUrl; field minimums; buildingBlocks ⊂ toolkit ids; week-12 items all mock + isMockSession; 100% VI coverage (items with equal array lengths, weeks, resources, toolkit, quickTable); SD resources ≥40, unique, https, disjoint from DSA resource ids; theory module minimums (as in theory.test.ts); phases cover 1..12; mindmap 12 nodes in viewBox, no overlap; DAG acyclic & all reachable from W1; prerequisite chain e.g. chain(12) ⊇ {1..11}.
`tracks.test.ts`: buildTrackRuntime lookups; distinct storage keys; generateSchedule with SD track → 84 days 2027-03-15 → 2027-06-06; skip shifting works for SD; exporters for SD (title "Cadence System Design", no "LeetCode", ICS UIDs prefixed `cadence-sysdesign-`); exportToJSON includes track; parseImportedJSON rejects mismatched track and accepts legacy (no track) for DSA; DSA outputs unchanged (existing tests untouched and passing).

## Acceptance
1. `bun run typecheck` clean. 2. `bun run test` all green (37 existing + new). 3. `bun run build` OK; SD data in a separate chunk (not in entry index-*.js). 4. `bun run generate:schedule` → `git diff --exit-code SCHEDULE.md` exit 0; SCHEDULE_SYSTEM_DESIGN.md generated (2027-03-15 → 2027-06-06), CI checks both. 5. Track switcher works; DSA progress untouched by SD actions; theme/lang shared across tracks. 6. SD Today: Theory (with SystemDesignDiagram) → Practice (DesignWorkbench), rating schedules reviews. 7. All views (Dashboard, Schedule, Reviews, Mindmap & Theory, Resources, Settings/exports) work for SD with SD labels. 8. VI/EN complete; tokens only; WCAG AA; reduced motion; no horizontal overflow at 390 px. 9. No static import of SD data from UI code.
