import * as React from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Language } from '@/data/types';
import { EASE_OUT_EXPO, svgDrawVariants } from '@/lib/motion';

interface SystemDesignDiagramProps {
  week: number;
  diagramKey?: number | string;
  lang: Language;
}

const FONT_MONO = 'var(--font-mono)';
const FONT_SANS = 'var(--font-sans)';

const C = {
  surface: 'hsl(var(--surface))',
  elevated: 'hsl(var(--surface-elevated))',
  bg: 'hsl(var(--background))',
  fg: 'hsl(var(--foreground))',
  muted: 'hsl(var(--muted-foreground))',
  border: 'hsl(var(--border-strong))',
  borderSoft: 'hsl(var(--border))',
  primary: 'hsl(var(--primary))',
  primarySoft: 'hsl(var(--primary-soft))',
  green: 'hsl(var(--status-green))',
  greenSoft: 'hsl(var(--status-green-soft))',
  greenText: 'hsl(var(--status-green-text))',
  yellow: 'hsl(var(--status-yellow))',
  yellowSoft: 'hsl(var(--status-yellow-soft))',
  yellowText: 'hsl(var(--status-yellow-text))',
  red: 'hsl(var(--status-red))',
  redSoft: 'hsl(var(--status-red-soft))',
  redText: 'hsl(var(--status-red-text))',
};

const WEEK_TITLES: Record<number, { en: string; vi: string }> = {
  1: { en: 'Hello Interview Delivery Framework & Estimation', vi: 'Khung Hello Interview & Ước lượng tải' },
  2: { en: 'Request Lifecycle & Real-Time Protocols', vi: 'Vòng đời Request & Giao thức thời gian thực' },
  3: { en: 'SQL vs NoSQL & B-Tree vs LSM-Tree', vi: 'SQL vs NoSQL & B-Tree vs LSM-Tree' },
  4: { en: 'Scaling the Stateless Web Tier', vi: 'Mở rộng tầng Web Stateless' },
  5: { en: 'Cache-Aside Flow & Stampede Guard', vi: 'Cache-Aside & Chống Stampede' },
  6: { en: 'Consistent Hashing & Leader/Follower Replication', vi: 'Consistent Hashing & Nhân bản Leader/Follower' },
  7: { en: 'Event Streams, DLQ & Transactional Outbox', vi: 'Event Stream, DLQ & Transactional Outbox' },
  8: { en: 'Raft Consensus & Snowflake 64-bit ID', vi: 'Đồng thuận Raft & ID Snowflake 64-bit' },
  9: { en: 'Saga Pattern & Distributed Lock Fencing', vi: 'Saga Pattern & Khóa phân tán Fencing Token' },
  10: { en: 'Token Bucket, Circuit Breaker & Backoff', vi: 'Token Bucket, Circuit Breaker & Backoff' },
  11: { en: 'Real-Time Chat Architecture', vi: 'Kiến trúc Chat thời gian thực' },
  12: { en: '45-Minute Mock Interview Clock', vi: 'Đồng hồ Mock Interview 45 phút' },
};

function ArrowDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <marker id={`${idPrefix}-primary`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.primary} />
      </marker>
      <marker id={`${idPrefix}-primary-bi`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto-start-reverse">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.primary} />
      </marker>
      <marker id={`${idPrefix}-muted`} markerWidth="6.5" markerHeight="6.5" refX="5.5" refY="3.25" orient="auto">
        <path d="M0,0.8 L5.5,3.25 L0,5.7 Z" fill={C.border} />
      </marker>
      <marker id={`${idPrefix}-green`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.green} />
      </marker>
      <marker id={`${idPrefix}-yellow`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.yellow} />
      </marker>
      <marker id={`${idPrefix}-red`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.red} />
      </marker>
    </defs>
  );
}

function donutArcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startMin: number,
  endMin: number,
  total = 45,
): string {
  const startRad = ((startMin / total) * 360 - 90) * (Math.PI / 180);
  const endRad = ((endMin / total) * 360 - 90) * (Math.PI / 180);
  const large = endMin - startMin > total / 2 ? 1 : 0;
  const x1 = cx + rOuter * Math.cos(startRad);
  const y1 = cy + rOuter * Math.sin(startRad);
  const x2 = cx + rOuter * Math.cos(endRad);
  const y2 = cy + rOuter * Math.sin(endRad);
  const x3 = cx + rInner * Math.cos(endRad);
  const y3 = cy + rInner * Math.sin(endRad);
  const x4 = cx + rInner * Math.cos(startRad);
  const y4 = cy + rInner * Math.sin(startRad);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
}

const diagramRevealVariants: Variants = {
  hidden: ({ dy }: { delay: number; dy: number }) => ({ opacity: 0, y: dy }),
  visible: ({ delay }: { delay: number; dy: number }) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, delay, ease: EASE_OUT_EXPO },
  }),
};

const SCENE_TITLES: Record<string, { en: string; vi: string }> = {
  'sd-foundations': {
    en: 'End-to-End Request Path & Hardware Latency Ladder',
    vi: 'Đường đi Web Request & Thang độ trễ phần cứng',
  },
  'sd-search-analytics': {
    en: 'Inverted Index Search & Real-Time Streaming Pipeline',
    vi: 'Tìm kiếm Inverted Index & Pipeline Streaming thời gian thực',
  },
  'sd-multiregion-ai': {
    en: 'Active-Active Multi-Region Failover, OIDC & Hybrid RAG',
    vi: 'Đa vùng Active-Active, OIDC Auth & Pipeline Hybrid RAG',
  },
};

export function SystemDesignDiagram({ week, diagramKey, lang }: SystemDesignDiagramProps) {
  const isVi = lang === 'vi';
  const prefersReduced = Boolean(useReducedMotion());
  const [replayKey, setReplayKey] = React.useState(0);
  const rawKey = diagramKey ?? week;
  const sceneKey: number | string =
    typeof rawKey === 'string' && SCENE_TITLES[rawKey]
      ? rawKey
      : typeof rawKey === 'number' && WEEK_TITLES[rawKey]
        ? rawKey
        : WEEK_TITLES[week]
          ? week
          : 1;
  const titleObj =
    typeof sceneKey === 'string' ? SCENE_TITLES[sceneKey] : WEEK_TITLES[sceneKey];
  const labelText = isVi
    ? `Sơ đồ kiến trúc Tuần ${week}: ${titleObj.vi}`
    : `Week ${week} architecture diagram: ${titleObj.en}`;
  const id = `sd-${typeof sceneKey === 'string' ? sceneKey : `w${sceneKey}`}`;

  const drawPath = (delay = 0.2, duration = 0.45) =>
    prefersReduced
      ? {}
      : {
          variants: svgDrawVariants,
          custom: { delay, duration, opacity: 1 },
          initial: 'hidden' as const,
          animate: 'visible' as const,
        };

  const revealGroup = (delay = 0, dy = 4) =>
    prefersReduced
      ? {}
      : {
          variants: diagramRevealVariants,
          custom: { delay, dy },
          initial: 'hidden' as const,
          animate: 'visible' as const,
        };

  const renderScene = () => {
    switch (sceneKey) {
      case 'sd-foundations': {
        // End-to-end web request path + hardware latency ladder
        const hops = [
          { x: 16, w: 62, top: 'Client', sub: 'Web/App', fill: C.elevated, stroke: C.border },
          { x: 94, w: 54, top: 'DNS', sub: 'A/AAAA', fill: C.elevated, stroke: C.border },
          { x: 164, w: 58, top: 'CDN', sub: 'Edge', fill: C.yellowSoft, stroke: C.yellow },
          { x: 238, w: 56, top: 'LB', sub: 'L4/L7', fill: C.primarySoft, stroke: C.primary },
          { x: 310, w: 112, top: isVi ? 'Stateless App' : 'Stateless App', sub: isVi ? 'Tự co giãn' : 'Auto-scale', fill: C.primarySoft, stroke: C.primary },
        ];
        const stores = [
          { y: 34, label: 'Redis Cache', sub: '<1 ms RAM', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { y: 66, label: 'Primary DB', sub: '1–10 ms ACID', fill: C.elevated, stroke: C.border, text: C.fg },
          { y: 98, label: 'Async Queue', sub: 'SQS / Kafka', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
        ];
        const latencyBars = [
          { label: 'L1 / RAM', val: '100 ns', w: 56, fill: C.green, text: C.greenText },
          { label: 'SSD (4 KB)', val: '100 µs', w: 160, fill: C.primary, text: C.primary },
          { label: isVi ? 'AZ LAN RTT' : 'AZ LAN RTT', val: '0.5 ms', w: 235, fill: C.yellow, text: C.yellowText },
          { label: isVi ? 'Liên vùng / Cross-DC' : 'Cross-DC / Region', val: '50 ms', w: 390, fill: C.red, text: C.redText },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="220" y="21" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Đường đi Web Request chuẩn (End-to-End)' : 'Canonical Web Request Path (End-to-End)'}
            </text>
            {hops.map((h, i) => (
              <motion.g key={h.top} {...revealGroup(i * 0.05)}>
                <rect x={h.x} y="54" width={h.w} height="48" rx="6" fill={h.fill} stroke={h.stroke} strokeWidth="1.45" />
                <text x={h.x + h.w / 2} y="75" textAnchor="middle" fill={C.fg} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">
                  {h.top}
                </text>
                <text x={h.x + h.w / 2} y="91" textAnchor="middle" fill={C.muted} fontSize="8.5" fontFamily={FONT_SANS}>
                  {h.sub}
                </text>
                {i < hops.length - 1 ? (
                  <motion.line
                    x1={h.x + h.w + 1}
                    y1="78"
                    x2={hops[i + 1].x - 2}
                    y2="78"
                    stroke={i >= 2 ? C.primary : C.border}
                    strokeWidth="1.6"
                    markerEnd={`url(#${id}-${i >= 2 ? 'primary' : 'muted'})`}
                    {...drawPath(0.14 + i * 0.05, 0.22)}
                  />
                ) : null}
              </motion.g>
            ))}

            {/* Fan out from Stateless App -> Cache / DB / Queue */}
            {stores.map((s, idx) => (
              <motion.g key={s.label} {...revealGroup(0.26 + idx * 0.05)}>
                <motion.line
                  x1="422"
                  y1={66 + idx * 12}
                  x2="458"
                  y2={s.y + 13}
                  stroke={s.stroke}
                  strokeWidth="1.4"
                  markerEnd={`url(#${id}-${idx === 0 ? 'green' : idx === 2 ? 'yellow' : 'muted'})`}
                  {...drawPath(0.32 + idx * 0.04, 0.22)}
                />
                <rect x="462" y={s.y} width="160" height="26" rx="5" fill={s.fill} stroke={s.stroke} strokeWidth="1.3" />
                <text x="474" y={s.y + 16.5} fill={s.text} fontSize="9.8" fontFamily={FONT_MONO} fontWeight="600">
                  {s.label}
                </text>
                <text x="612" y={s.y + 16.5} textAnchor="end" fill={C.muted} fontSize="8.5" fontFamily={FONT_MONO}>
                  {s.sub}
                </text>
              </motion.g>
            ))}

            {/* Hardware latency ladder */}
            <line x1="16" y1="133" x2="624" y2="133" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />
            <text x="320" y="148" textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Thang độ trễ phần cứng (tỉ lệ logarit xấp xỉ)' : 'Hardware Latency Scale (approx. log scale)'}
            </text>
            {latencyBars.map((b, i) => {
              const y = 156 + i * 15;
              return (
                <motion.g key={b.label} {...revealGroup(0.36 + i * 0.05, 2)}>
                  <text x="150" y={y + 9.5} textAnchor="end" fill={C.fg} fontSize="9.2" fontFamily={FONT_SANS}>
                    {b.label}
                  </text>
                  <rect x="160" y={y + 1} width="390" height="10" rx="3" fill={C.elevated} stroke={C.borderSoft} strokeWidth="0.7" />
                  <motion.rect
                    x="160"
                    y={y + 1}
                    width={b.w}
                    height="10"
                    rx="3"
                    fill={b.fill}
                    opacity="0.88"
                    initial={prefersReduced ? undefined : { scaleX: 0 }}
                    animate={prefersReduced ? undefined : { scaleX: 1 }}
                    style={{ transformOrigin: '160px center' }}
                    transition={{ duration: 0.4, delay: 0.4 + i * 0.06, ease: EASE_OUT_EXPO }}
                  />
                  <text x="560" y={y + 9.5} fill={b.text} fontSize="9.2" fontFamily={FONT_MONO} fontWeight="600">
                    {b.val}
                  </text>
                </motion.g>
              );
            })}
          </>
        );
      }

      case 'sd-search-analytics': {
        // Inverted index scatter-gather + Kafka -> Flink -> ClickHouse streaming pipeline
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="21" textAnchor="middle" fill={C.muted} fontSize="11.2" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Inverted Index & Truy vấn Scatter-Gather (Elasticsearch)' : 'Inverted Index & Scatter-Gather Search (Elasticsearch)'}
            </text>

            {/* Mini Inverted Index card */}
            <motion.g {...revealGroup(0.05)}>
              <rect x="18" y="34" width="166" height="82" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.4" />
              <text x="101" y="50" textAnchor="middle" fill={C.primary} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="700">
                Inverted Index
              </text>
              <line x1="28" y1="57" x2="174" y2="57" stroke={C.borderSoft} strokeWidth="0.9" />
              <text x="28" y="72" fill={C.fg} fontSize="8.8" fontFamily={FONT_MONO}>&quot;raft&quot;  → [12, 49, 88]</text>
              <text x="28" y="88" fill={C.fg} fontSize="8.8" fontFamily={FONT_MONO}>&quot;bm25&quot;  → [4, 12, 71]</text>
              <text x="28" y="104" fill={C.greenText} fontSize="8.5" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'giao cắt → doc [12]' : 'intersect → doc [12]'}
              </text>
            </motion.g>

            {/* Query -> Coordinator -> Shards -> Merge Top-K */}
            <motion.g {...revealGroup(0.12)}>
              <rect x="206" y="54" width="96" height="42" rx="6" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.5" />
              <text x="254" y="72" textAnchor="middle" fill={C.primary} fontSize="10" fontFamily={FONT_MONO} fontWeight="700">Coordinator</text>
              <text x="254" y="86" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_SANS}>
                {isVi ? 'Scatter / Gather' : 'Scatter / Gather'}
              </text>
            </motion.g>
            <motion.line x1="184" y1="75" x2="203" y2="75" stroke={C.border} strokeWidth="1.2" strokeDasharray="3 2" markerEnd={`url(#${id}-muted)`} {...drawPath(0.18, 0.2)} />

            {[
              { label: 'Shard 0 (BM25)', y: 34, delay: 0.18 },
              { label: 'Shard 1 (BM25)', y: 63, delay: 0.23 },
              { label: 'Shard 2 (BM25)', y: 92, delay: 0.28 },
            ].map((sh, i) => (
              <motion.g key={sh.label} {...revealGroup(sh.delay)}>
                <motion.line
                  x1="302"
                  y1={68 + i * 7}
                  x2="346"
                  y2={sh.y + 11.5}
                  stroke={C.primary}
                  strokeWidth="1.4"
                  markerEnd={`url(#${id}-primary)`}
                  {...drawPath(0.24 + i * 0.04, 0.2)}
                />
                <rect x="350" y={sh.y} width="128" height="23" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.25" />
                <text x="414" y={sh.y + 14.5} textAnchor="middle" fill={C.greenText} fontSize="9.2" fontFamily={FONT_MONO} fontWeight="600">
                  {sh.label}
                </text>
                <motion.line
                  x1="478"
                  y1={sh.y + 11.5}
                  x2="516"
                  y2={68 + i * 7}
                  stroke={C.green}
                  strokeWidth="1.35"
                  markerEnd={`url(#${id}-green)`}
                  {...drawPath(0.32 + i * 0.04, 0.2)}
                />
              </motion.g>
            ))}

            <motion.g {...revealGroup(0.32)}>
              <rect x="520" y="54" width="102" height="42" rx="6" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.5" />
              <text x="571" y="72" textAnchor="middle" fill={C.yellowText} fontSize="10" fontFamily={FONT_MONO} fontWeight="700">Top-K Merge</text>
              <text x="571" y="86" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_SANS}>search_after</text>
            </motion.g>

            {/* Bottom: Streaming Pipeline */}
            <line x1="18" y1="129" x2="622" y2="129" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />
            <text x="320" y="146" textAnchor="middle" fill={C.muted} fontSize="10.8" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Pipeline Phân tích Thời gian thực (Kappa Streaming)' : 'Real-Time Analytics Pipeline (Kappa Streaming)'}
            </text>
            {[
              { x: 18, w: 120, title: 'OLTP / Apps', sub: 'CDC + Events', fill: C.elevated, stroke: C.border, text: C.fg },
              { x: 168, w: 132, title: 'Apache Kafka', sub: 'Partitioned Log', fill: C.primarySoft, stroke: C.primary, text: C.primary },
              { x: 330, w: 144, title: 'Apache Flink', sub: 'Watermark · Window', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
              { x: 504, w: 118, title: 'ClickHouse', sub: 'Columnar OLAP', fill: C.greenSoft, stroke: C.green, text: C.greenText },
            ].map((node, i, arr) => (
              <motion.g key={node.title} {...revealGroup(0.36 + i * 0.06)}>
                <rect x={node.x} y="156" width={node.w} height="48" rx="6" fill={node.fill} stroke={node.stroke} strokeWidth="1.45" />
                <text x={node.x + node.w / 2} y="177" textAnchor="middle" fill={node.text} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="700">
                  {node.title}
                </text>
                <text x={node.x + node.w / 2} y="193" textAnchor="middle" fill={C.muted} fontSize="8.8" fontFamily={FONT_SANS}>
                  {node.sub}
                </text>
                {i < arr.length - 1 ? (
                  <motion.line
                    x1={node.x + node.w + 2}
                    y1="180"
                    x2={arr[i + 1].x - 3}
                    y2="180"
                    stroke={C.primary}
                    strokeWidth="1.7"
                    markerEnd={`url(#${id}-primary)`}
                    {...drawPath(0.42 + i * 0.05, 0.22)}
                  />
                ) : null}
              </motion.g>
            ))}
          </>
        );
      }

      case 'sd-multiregion-ai': {
        // Active-Active Multi-Region Failover + OIDC Auth & Hybrid RAG Retrieval
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="21" textAnchor="middle" fill={C.muted} fontSize="11.2" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Multi-Region Active-Active & Cô lập lỗi vùng' : 'Active-Active Multi-Region Failover & Cell Isolation'}
            </text>

            {/* Geo-DNS */}
            <motion.g {...revealGroup(0.05)}>
              <rect x="20" y="48" width="112" height="52" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.6" />
              <text x="76" y="71" textAnchor="middle" fill={C.primary} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="700">Geo-DNS</text>
              <text x="76" y="87" textAnchor="middle" fill={C.fg} fontSize="8.8" fontFamily={FONT_SANS}>Anycast · HC</text>
            </motion.g>

            {/* Region A */}
            <motion.g {...revealGroup(0.14)}>
              <rect x="176" y="32" width="194" height="82" rx="8" fill={C.surface} stroke={C.green} strokeWidth="1.5" />
              <circle cx="192" cy="48" r="4" fill={C.green} />
              <text x="202" y="51.5" fill={C.greenText} fontSize="10" fontFamily={FONT_MONO} fontWeight="700">Region A (US-East)</text>
              <rect x="188" y="60" width="80" height="42" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.1" />
              <text x="228" y="79" textAnchor="middle" fill={C.fg} fontSize="9.2" fontFamily={FONT_MONO} fontWeight="600">App + Cache</text>
              <text x="228" y="93" textAnchor="middle" fill={C.muted} fontSize="8.2" fontFamily={FONT_MONO}>&lt;50% load</text>
              <rect x="278" y="60" width="80" height="42" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.1" />
              <text x="318" y="79" textAnchor="middle" fill={C.fg} fontSize="9.2" fontFamily={FONT_MONO} fontWeight="600">Primary DB</text>
              <text x="318" y="93" textAnchor="middle" fill={C.muted} fontSize="8.2" fontFamily={FONT_MONO}>Multi-AZ</text>
            </motion.g>

            {/* Region B */}
            <motion.g {...revealGroup(0.22)}>
              <rect x="426" y="32" width="194" height="82" rx="8" fill={C.surface} stroke={C.yellow} strokeWidth="1.5" />
              <circle cx="442" cy="48" r="4" fill={C.green} />
              <text x="452" y="51.5" fill={C.yellowText} fontSize="10" fontFamily={FONT_MONO} fontWeight="700">Region B (EU-West)</text>
              <rect x="438" y="60" width="80" height="42" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.1" />
              <text x="478" y="79" textAnchor="middle" fill={C.fg} fontSize="9.2" fontFamily={FONT_MONO} fontWeight="600">App + Cache</text>
              <text x="478" y="93" textAnchor="middle" fill={C.muted} fontSize="8.2" fontFamily={FONT_MONO}>GDPR cell</text>
              <rect x="528" y="60" width="80" height="42" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.1" />
              <text x="568" y="79" textAnchor="middle" fill={C.fg} fontSize="9.2" fontFamily={FONT_MONO} fontWeight="600">Replica/Cell</text>
              <text x="568" y="93" textAnchor="middle" fill={C.muted} fontSize="8.2" fontFamily={FONT_MONO}>Async rep</text>
            </motion.g>

            <motion.line x1="132" y1="68" x2="172" y2="68" stroke={C.green} strokeWidth="1.6" markerEnd={`url(#${id}-green)`} {...drawPath(0.2, 0.24)} />
            <motion.path d="M 132 86 Q 152 122 422 104" fill="none" stroke={C.yellow} strokeWidth="1.35" strokeDasharray="4 3" markerEnd={`url(#${id}-yellow)`} {...drawPath(0.28, 0.35)} />
            <motion.line x1="372" y1="74" x2="422" y2="74" stroke={C.primary} strokeWidth="1.4" strokeDasharray="3 2" markerStart={`url(#${id}-primary-bi)`} markerEnd={`url(#${id}-primary)`} {...drawPath(0.32, 0.25)} />
            <text x="398" y="66" textAnchor="middle" fill={C.muted} fontSize="8" fontFamily={FONT_MONO}>sync/async</text>

            {/* Bottom: OIDC Auth & Hybrid RAG Pipeline */}
            <line x1="18" y1="129" x2="622" y2="129" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />
            <text x="320" y="145" textAnchor="middle" fill={C.muted} fontSize="10.8" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Xác thực OIDC/JWT & Pipeline Hybrid RAG' : 'OIDC Auth Guard & Hybrid RAG Retrieval Pipeline'}
            </text>
            {[
              { x: 18, w: 96, title: 'OIDC + JWT', sub: 'PKCE · ACL', fill: C.redSoft, stroke: C.red, text: C.redText },
              { x: 138, w: 120, title: 'BM25 + HNSW', sub: 'ACL Pre-filter', fill: C.primarySoft, stroke: C.primary, text: C.primary },
              { x: 282, w: 112, title: 'RRF + Rerank', sub: 'Top 40 → 6', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
              { x: 418, w: 102, title: 'LLM Guard', sub: 'Grounded Prompt', fill: C.elevated, stroke: C.border, text: C.fg },
              { x: 542, w: 80, title: 'SSE Out', sub: 'Citations', fill: C.greenSoft, stroke: C.green, text: C.greenText },
            ].map((st, i, arr) => (
              <motion.g key={st.title} {...revealGroup(0.36 + i * 0.05)}>
                <rect x={st.x} y="155" width={st.w} height="48" rx="6" fill={st.fill} stroke={st.stroke} strokeWidth="1.4" />
                <text x={st.x + st.w / 2} y="176" textAnchor="middle" fill={st.text} fontSize="9.8" fontFamily={FONT_MONO} fontWeight="700">
                  {st.title}
                </text>
                <text x={st.x + st.w / 2} y="192" textAnchor="middle" fill={C.muted} fontSize="8.5" fontFamily={FONT_SANS}>
                  {st.sub}
                </text>
                {i < arr.length - 1 ? (
                  <motion.line
                    x1={st.x + st.w + 1}
                    y1="179"
                    x2={arr[i + 1].x - 2}
                    y2="179"
                    stroke={C.primary}
                    strokeWidth="1.6"
                    markerEnd={`url(#${id}-primary)`}
                    {...drawPath(0.42 + i * 0.05, 0.2)}
                  />
                ) : null}
              </motion.g>
            ))}
          </>
        );
      }

      case 2: {
        // Request lifecycle: Client -> DNS -> TCP/TLS -> LB -> App -> DB + HTTP/WS/SSE strip
        const steps = [
          { x: 22, w: 74, title: 'Client', sub: isVi ? 'Trình duyệt' : 'Browser', fill: C.elevated, stroke: C.border },
          { x: 118, w: 72, title: 'DNS', sub: 'A / AAAA', fill: C.elevated, stroke: C.border },
          { x: 212, w: 86, title: 'TCP/TLS', sub: isVi ? 'Bắt tay' : 'Handshake', fill: C.yellowSoft, stroke: C.yellow },
          { x: 320, w: 76, title: 'LB', sub: 'L4 / L7', fill: C.primarySoft, stroke: C.primary },
          { x: 418, w: 84, title: 'App', sub: 'Stateless', fill: C.primarySoft, stroke: C.primary },
          { x: 524, w: 94, title: 'DB', sub: isVi ? 'Truy vấn' : 'Query', fill: C.greenSoft, stroke: C.green },
        ];
        const latencies = [
          { x: 154, text: '5–50ms' },
          { x: 255, text: '1–2 RTT' },
          { x: 460, text: '<1ms LAN' },
        ];
        const transports = [
          {
            x: 22,
            w: 190,
            name: 'HTTP/1.1 · 2 · 3',
            desc: isVi ? 'Req/Res · REST / gRPC' : 'Req/Res · REST / gRPC',
            fill: C.primarySoft,
            stroke: C.primary,
            text: C.primary,
          },
          {
            x: 225,
            w: 190,
            name: 'SSE',
            desc: isVi ? '1 chiều Server → Client' : 'Server → Client stream',
            fill: C.yellowSoft,
            stroke: C.yellow,
            text: C.yellowText,
          },
          {
            x: 428,
            w: 190,
            name: 'WebSocket',
            desc: isVi ? '2 chiều · Chat / Live' : 'Full-duplex · Chat / Live',
            fill: C.greenSoft,
            stroke: C.green,
            text: C.greenText,
          },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="24" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Vòng đời một request (end-to-end)' : 'End-to-End Request Lifecycle'}
            </text>
            {latencies.map((l) => (
              <motion.text key={l.text} x={l.x} y="47" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO} {...revealGroup(0.32, 2)}>
                {l.text}
              </motion.text>
            ))}
            {steps.map((s, i) => (
              <motion.g key={s.title} {...revealGroup(i * 0.06)}>
                <rect x={s.x} y="56" width={s.w} height="52" rx="7" fill={s.fill} stroke={s.stroke} strokeWidth="1.5" />
                <text x={s.x + s.w / 2} y="79" textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">
                  {s.title}
                </text>
                <text x={s.x + s.w / 2} y="97" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_SANS}>
                  {s.sub}
                </text>
                {i < steps.length - 1 ? (
                  <motion.line
                    x1={s.x + s.w + 2}
                    y1="82"
                    x2={steps[i + 1].x - 3}
                    y2="82"
                    stroke={i >= 3 ? C.primary : C.border}
                    strokeWidth="1.75"
                    markerEnd={`url(#${id}-${i >= 3 ? 'primary' : 'muted'})`}
                    {...drawPath(0.18 + i * 0.05, 0.25)}
                  />
                ) : null}
              </motion.g>
            ))}
            <line x1="22" y1="126" x2="618" y2="126" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />
            <text x="320" y="143" textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Chọn giao thức truyền tải phía trên TCP/TLS' : 'Transport protocols over TCP/TLS'}
            </text>
            {transports.map((t, i) => (
              <motion.g key={t.name} {...revealGroup(0.36 + i * 0.06)}>
                <rect x={t.x} y="152" width={t.w} height="48" rx="6" fill={t.fill} stroke={t.stroke} strokeWidth="1.35" />
                <text x={t.x + t.w / 2} y="172" textAnchor="middle" fill={t.text} fontSize="11.5" fontFamily={FONT_MONO} fontWeight="600">
                  {t.name}
                </text>
                <text x={t.x + t.w / 2} y="189" textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_SANS}>
                  {t.desc}
                </text>
              </motion.g>
            ))}
          </>
        );
      }

      case 3: {
        // SQL vs NoSQL + B-Tree vs LSM-Tree comparison
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="164" y="24" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Chọn mô hình: SQL vs NoSQL' : 'SQL vs NoSQL Selection'}
            </text>
            {/* SQL card */}
            <motion.g {...revealGroup(0.05)}>
              <rect x="22" y="38" width="280" height="72" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.5" />
              <g transform="translate(36, 56)">
                <rect x="0" y="0" width="32" height="32" rx="3" fill={C.surface} stroke={C.primary} strokeWidth="1.25" />
                <line x1="0" y1="11" x2="32" y2="11" stroke={C.primary} strokeWidth="1" />
                <line x1="0" y1="22" x2="32" y2="22" stroke={C.primary} strokeWidth="1" />
                <line x1="16" y1="11" x2="16" y2="32" stroke={C.primary} strokeWidth="1" />
              </g>
              <text x="80" y="59" fill={C.primary} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">SQL · ACID · Joins</text>
              <text x="80" y="77" fill={C.fg} fontSize="10" fontFamily={FONT_SANS}>
                {isVi ? 'Schema chặt, giao dịch phức tạp' : 'Strict schema, complex transactions'}
              </text>
              <text x="80" y="95" fill={C.muted} fontSize="10" fontFamily={FONT_MONO}>Postgres · MySQL</text>
            </motion.g>
            {/* NoSQL card */}
            <motion.g {...revealGroup(0.14)}>
              <rect x="22" y="124" width="280" height="74" rx="7" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
              <g transform="translate(36, 144)">
                <rect x="0" y="0" width="32" height="10" rx="2" fill={C.surface} stroke={C.green} strokeWidth="1.25" />
                <rect x="0" y="13" width="26" height="10" rx="2" fill={C.surface} stroke={C.green} strokeWidth="1.25" />
                <rect x="0" y="26" width="32" height="10" rx="2" fill={C.surface} stroke={C.green} strokeWidth="1.25" />
              </g>
              <text x="80" y="146" fill={C.greenText} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">NoSQL · Sharded</text>
              <text x="80" y="164" fill={C.fg} fontSize="10" fontFamily={FONT_SANS}>
                {isVi ? 'Theo access pattern, scale ngang' : 'Access-pattern-first, horizontal'}
              </text>
              <text x="80" y="182" fill={C.muted} fontSize="10" fontFamily={FONT_MONO}>DynamoDB · Cassandra</text>
            </motion.g>

            <line x1="320" y1="18" x2="320" y2="202" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            <text x="472" y="24" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Engine lưu trữ: B-Tree vs LSM-Tree' : 'Storage Engine: B-Tree vs LSM-Tree'}
            </text>
            {/* B-Tree */}
            <motion.g {...revealGroup(0.2)}>
              <rect x="336" y="38" width="282" height="72" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.25" />
              <text x="348" y="55" fill={C.fg} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">B-Tree</text>
              <text x="348" y="70" fill={C.primary} fontSize="9.5" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Đọc nhanh' : 'Read-fast'}
              </text>
              <line x1="446" y1="62" x2="416" y2="85" stroke={C.border} strokeWidth="1.25" />
              <line x1="446" y1="62" x2="476" y2="85" stroke={C.border} strokeWidth="1.25" />
              <rect x="424" y="47" width="44" height="17" rx="3" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.25" />
              <text x="446" y="59" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_MONO}>20|60</text>
              <rect x="396" y="83" width="38" height="17" rx="3" fill={C.surface} stroke={C.primary} strokeWidth="1" />
              <text x="415" y="95" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_MONO}>5|15</text>
              <rect x="458" y="83" width="38" height="17" rx="3" fill={C.surface} stroke={C.primary} strokeWidth="1" />
              <text x="477" y="95" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_MONO}>70|90</text>
              <text x="514" y="60" fill={C.greenText} fontSize="9.5" fontFamily={FONT_MONO}>R: O(log n)</text>
              <text x="514" y="76" fill={C.yellowText} fontSize="9.5" fontFamily={FONT_MONO}>W: in-place</text>
              <text x="514" y="92" fill={C.muted} fontSize="9.5" fontFamily={FONT_SANS}>
                {isVi ? 'Random I/O' : 'Random I/O'}
              </text>
            </motion.g>
            {/* LSM-Tree */}
            <motion.g {...revealGroup(0.3)}>
              <rect x="336" y="124" width="282" height="74" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.25" />
              <text x="348" y="141" fill={C.fg} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">LSM-Tree</text>
              <text x="348" y="156" fill={C.greenText} fontSize="9.5" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Ghi nhanh' : 'Write-fast'}
              </text>
              <rect x="414" y="138" width="60" height="32" rx="4" fill={C.greenSoft} stroke={C.green} strokeWidth="1.25" />
              <text x="444" y="152" textAnchor="middle" fill={C.greenText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">WAL +</text>
              <text x="444" y="164" textAnchor="middle" fill={C.greenText} fontSize="9" fontFamily={FONT_MONO}>MemTable</text>
              <motion.line x1="476" y1="154" x2="496" y2="154" stroke={C.green} strokeWidth="1.5" markerEnd={`url(#${id}-green)`} {...drawPath(0.4, 0.25)} />
              <rect x="500" y="137" width="46" height="15" rx="3" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1" />
              <text x="523" y="148" textAnchor="middle" fill={C.yellowText} fontSize="8.5" fontFamily={FONT_MONO}>SST L0</text>
              <rect x="500" y="156" width="46" height="15" rx="3" fill={C.primarySoft} stroke={C.primary} strokeWidth="1" />
              <text x="523" y="167" textAnchor="middle" fill={C.primary} fontSize="8.5" fontFamily={FONT_MONO}>SST L1</text>
              <text x="556" y="148" fill={C.muted} fontSize="8.5" fontFamily={FONT_SANS}>
                {isVi ? 'Nén nền' : 'Compact'}
              </text>
              <text x="556" y="162" fill={C.muted} fontSize="8.5" fontFamily={FONT_MONO}>+ Bloom</text>
              <text x="476" y="189" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO}>
                {isVi ? 'W: append tuần tự · R: gộp tầng' : 'W: seq append · R: merge levels'}
              </text>
            </motion.g>
          </>
        );
      }

      case 4: {
        // LB + stateless app pool + shared session store + CDN edge (zero crossing lines)
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="23" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Mở rộng tầng Web Stateless + CDN Edge' : 'Scaling the Stateless Web Tier + CDN Edge'}
            </text>

            {/* Clients */}
            <motion.g {...revealGroup(0.04)}>
              <rect x="20" y="72" width="70" height="78" rx="8" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="55" y="108" textAnchor="middle" fill={C.fg} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">Clients</text>
              <text x="55" y="125" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO}>Web/App</text>
            </motion.g>

            {/* Row A: CDN -> Object Storage (origin miss) */}
            <motion.line x1="90" y1="88" x2="128" y2="62" stroke={C.yellow} strokeWidth="1.75" markerEnd={`url(#${id}-yellow)`} {...drawPath(0.14, 0.25)} />
            <text x="98" y="66" fill={C.yellowText} fontSize="9" fontFamily={FONT_MONO}>static</text>
            <motion.g {...revealGroup(0.1)}>
              <rect x="132" y="40" width="100" height="44" rx="7" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.5" />
              <text x="182" y="59" textAnchor="middle" fill={C.yellowText} fontSize="11.5" fontFamily={FONT_MONO} fontWeight="600">CDN Edge</text>
              <text x="182" y="74" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_SANS}>
                {isVi ? 'hit <15ms' : 'cache hit <15ms'}
              </text>
            </motion.g>
            <motion.line x1="232" y1="62" x2="452" y2="62" stroke={C.border} strokeWidth="1.5" strokeDasharray="5 3" markerEnd={`url(#${id}-muted)`} {...drawPath(0.28, 0.4)} />
            <text x="342" y="54" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO}>
              {isVi ? 'origin pull khi miss' : 'origin pull on cache miss'}
            </text>
            <motion.g {...revealGroup(0.18)}>
              <rect x="456" y="40" width="160" height="44" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="536" y="59" textAnchor="middle" fill={C.fg} fontSize="11.5" fontFamily={FONT_MONO} fontWeight="600">Object Storage</text>
              <text x="536" y="74" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO}>S3 · Media / Assets</text>
            </motion.g>

            {/* Row B: LB -> App Pool -> Redis Session + Primary DB */}
            <motion.line x1="90" y1="130" x2="128" y2="146" stroke={C.primary} strokeWidth="1.75" markerEnd={`url(#${id}-primary)`} {...drawPath(0.16, 0.25)} />
            <text x="95" y="152" fill={C.primary} fontSize="9" fontFamily={FONT_MONO}>API</text>
            <motion.g {...revealGroup(0.14)}>
              <rect x="132" y="114" width="100" height="64" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.6" />
              <text x="182" y="138" textAnchor="middle" fill={C.primary} fontSize="11.5" fontFamily={FONT_MONO} fontWeight="600">Load Balancer</text>
              <text x="182" y="155" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_SANS}>L4 / L7 · TLS</text>
              <text x="182" y="169" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_MONO}>health check</text>
            </motion.g>

            {/* Stateless App Pool */}
            <motion.g {...revealGroup(0.22)}>
              <rect x="268" y="96" width="150" height="106" rx="8" fill={C.surface} stroke={C.primary} strokeWidth="1.25" strokeDasharray="4 3" />
              <text x="343" y="112" textAnchor="middle" fill={C.primary} fontSize="10" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Cụm App Stateless' : 'Stateless App Pool'}
              </text>
              {['App 1', 'App 2', 'App 3'].map((name, idx) => {
                const y = 120 + idx * 26;
                return (
                  <g key={name}>
                    <rect x="282" y={y} width="122" height="20" rx="4" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.2" />
                    <circle cx="294" cy={y + 10} r="3" fill={C.green} />
                    <text x="346" y={y + 14} textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">{name}</text>
                  </g>
                );
              })}
            </motion.g>
            {[130, 156, 182].map((ty, idx) => (
              <motion.line
                key={ty}
                x1="232"
                y1="146"
                x2="266"
                y2={ty}
                stroke={C.primary}
                strokeWidth="1.4"
                markerEnd={`url(#${id}-primary)`}
                {...drawPath(0.26 + idx * 0.04, 0.22)}
              />
            ))}

            {/* Shared Session Store & Primary DB */}
            <motion.g {...revealGroup(0.32)}>
              <rect x="456" y="98" width="160" height="46" rx="7" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.5" />
              <text x="536" y="118" textAnchor="middle" fill={C.yellowText} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? 'Session Store' : 'Shared Sessions'}
              </text>
              <text x="536" y="134" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_MONO}>Redis · TTL</text>
            </motion.g>
            <motion.g {...revealGroup(0.36)}>
              <rect x="456" y="156" width="160" height="46" rx="7" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
              <text x="536" y="176" textAnchor="middle" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">Primary DB</text>
              <text x="536" y="192" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_SANS}>
                {isVi ? 'SQL + Read Replicas' : 'SQL + Read Replicas'}
              </text>
            </motion.g>
            <motion.line x1="418" y1="130" x2="452" y2="122" stroke={C.yellow} strokeWidth="1.6" markerEnd={`url(#${id}-yellow)`} {...drawPath(0.38, 0.25)} />
            <motion.line x1="418" y1="168" x2="452" y2="178" stroke={C.green} strokeWidth="1.6" markerEnd={`url(#${id}-green)`} {...drawPath(0.4, 0.25)} />
          </>
        );
      }

      case 5: {
        // Cache-aside read/write flow + stampede singleflight/lock guard
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="192" y="23" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Luồng Cache-Aside (Đọc / Ghi)' : 'Cache-Aside (Read / Write Flow)'}
            </text>

            <motion.g {...revealGroup(0.05)}>
              <rect x="24" y="88" width="76" height="54" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.6" />
              <text x="62" y="114" textAnchor="middle" fill={C.primary} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">App</text>
              <text x="62" y="130" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_SANS}>Service</text>
            </motion.g>
            <motion.g {...revealGroup(0.12)}>
              <rect x="158" y="42" width="96" height="46" rx="7" fill={C.greenSoft} stroke={C.green} strokeWidth="1.6" />
              <text x="206" y="63" textAnchor="middle" fill={C.greenText} fontSize="11.5" fontFamily={FONT_MONO} fontWeight="600">Redis</text>
              <text x="206" y="78" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_MONO}>TTL + LRU</text>
            </motion.g>
            <motion.g {...revealGroup(0.16)}>
              <rect x="158" y="144" width="96" height="46" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="206" y="165" textAnchor="middle" fill={C.fg} fontSize="11.5" fontFamily={FONT_MONO} fontWeight="600">Database</text>
              <text x="206" y="180" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_SANS}>
                {isVi ? 'Nguồn gốc' : 'Source of truth'}
              </text>
            </motion.g>

            {/* Arrows */}
            <motion.path d="M 100 98 L 154 66" stroke={C.green} strokeWidth="1.75" markerEnd={`url(#${id}-green)`} {...drawPath(0.22, 0.28)} />
            <text x="114" y="64" textAnchor="middle" fill={C.greenText} fontSize="9" fontFamily={FONT_MONO} fontWeight="600">1. GET</text>

            <motion.path d="M 156 80 L 104 110" stroke={C.primary} strokeWidth="1.4" strokeDasharray="4 3" markerEnd={`url(#${id}-primary)`} {...drawPath(0.32, 0.28)} />
            <text x="137" y="114" textAnchor="middle" fill={C.primary} fontSize="8.5" fontFamily={FONT_MONO}>3. SET</text>

            <motion.path d="M 100 132 L 154 166" stroke={C.red} strokeWidth="1.6" markerEnd={`url(#${id}-red)`} {...drawPath(0.28, 0.28)} />
            <text x="108" y="166" fill={C.redText} fontSize="9" fontFamily={FONT_MONO} fontWeight="600">2. miss</text>

            {/* Write path card */}
            <motion.g {...revealGroup(0.3)}>
              <rect x="272" y="42" width="96" height="148" rx="7" fill={C.surface} stroke={C.border} strokeWidth="1.25" strokeDasharray="4 3" />
              <text x="320" y="62" textAnchor="middle" fill={C.fg} fontSize="10.5" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'Luồng Ghi' : 'Write Path'}
              </text>
              <line x1="284" y1="70" x2="356" y2="70" stroke={C.borderSoft} strokeWidth="1" />
              <rect x="282" y="82" width="76" height="30" rx="5" fill={C.elevated} stroke={C.border} strokeWidth="1" />
              <text x="320" y="101" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_MONO}>1. Write DB</text>
              <line x1="320" y1="112" x2="320" y2="128" stroke={C.primary} strokeWidth="1.4" markerEnd={`url(#${id}-primary)`} />
              <rect x="282" y="130" width="76" height="30" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.2" />
              <text x="320" y="149" textAnchor="middle" fill={C.yellowText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">2. DEL key</text>
              <text x="320" y="178" textAnchor="middle" fill={C.muted} fontSize="8.5" fontFamily={FONT_SANS}>
                {isVi ? '+ TTL dự phòng' : '+ TTL fallback'}
              </text>
            </motion.g>

            <line x1="382" y1="18" x2="382" y2="202" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            {/* Right: Stampede singleflight / lock guard */}
            <text x="502" y="23" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Chống Stampede (Singleflight)' : 'Stampede Guard (Singleflight)'}
            </text>
            {[
              { label: 'R1', y: 66, color: C.green, text: C.greenText },
              { label: 'R2', y: 108, color: C.border, text: C.muted },
              { label: 'R3', y: 150, color: C.border, text: C.muted },
            ].map((r, i) => (
              <motion.g key={r.label} {...revealGroup(0.24 + i * 0.06)}>
                <text x="404" y={r.y + 4} textAnchor="middle" fill={r.text} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">{r.label}</text>
                <line
                  x1="416"
                  y1={r.y}
                  x2="442"
                  y2={r.y}
                  stroke={r.color}
                  strokeWidth={i === 0 ? 1.8 : 1.3}
                  strokeDasharray={i === 0 ? undefined : '3 2'}
                  markerEnd={`url(#${id}-${i === 0 ? 'green' : 'muted'})`}
                />
              </motion.g>
            ))}
            <motion.g {...revealGroup(0.28)}>
              <rect x="446" y="48" width="90" height="122" rx="7" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.5" />
              <text x="491" y="72" textAnchor="middle" fill={C.yellowText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">Lock /</text>
              <text x="491" y="86" textAnchor="middle" fill={C.yellowText} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">Singleflight</text>
              <line x1="458" y1="96" x2="524" y2="96" stroke={C.yellow} strokeWidth="0.8" />
              <text x="491" y="114" textAnchor="middle" fill={C.greenText} fontSize="9.5" fontFamily={FONT_SANS} fontWeight="600">
                {isVi ? 'R1: lấy khóa' : 'R1: wins lock'}
              </text>
              <text x="491" y="138" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_SANS}>
                {isVi ? 'R2, R3: chờ' : 'R2, R3: wait'}
              </text>
              <text x="491" y="154" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_SANS}>
                {isVi ? 'dùng chung kq' : 'share result'}
              </text>
            </motion.g>
            <motion.line x1="536" y1="74" x2="558" y2="74" stroke={C.green} strokeWidth="1.8" markerEnd={`url(#${id}-green)`} {...drawPath(0.42, 0.25)} />
            <motion.g {...revealGroup(0.4)}>
              <rect x="562" y="54" width="58" height="44" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
              <text x="591" y="74" textAnchor="middle" fill={C.greenText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">DB</text>
              <text x="591" y="89" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_MONO}>1× query</text>
            </motion.g>
            <text x="502" y="196" textAnchor="middle" fill={C.greenText} fontSize="10" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? '1 truy vấn DB thay vì N' : '1 DB hit instead of N'}
            </text>
          </>
        );
      }

      case 6: {
        // Consistent-hash ring with virtual nodes + leader/follower replication
        const cx = 160;
        const cy = 114;
        const r = 64;
        const vnodes = [
          { angle: -90, label: 'A1', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { angle: -25, label: 'B1', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { angle: 35, label: 'C1', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { angle: 95, label: 'A2', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { angle: 155, label: 'B2', fill: C.greenSoft, stroke: C.green, text: C.greenText },
          { angle: 215, label: 'C2', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
        ];
        const keyAngle = -58 * (Math.PI / 180);
        const kx = cx + r * Math.cos(keyAngle);
        const ky = cy + r * Math.sin(keyAngle);
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="160" y="23" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Vòng Consistent Hashing (vnodes)' : 'Consistent-Hash Ring (vnodes)'}
            </text>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.border} strokeWidth="2.2" />
            <text x={cx} y={cy - 4} textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT_MONO}>hash(k) % 2³²</text>
            <text x={cx} y={cy + 12} textAnchor="middle" fill={C.primary} fontSize="9.5" fontFamily={FONT_SANS}>
              {isVi ? 'chiều kim →' : 'clockwise →'}
            </text>
            {vnodes.map((n, i) => {
              const rad = n.angle * (Math.PI / 180);
              const nx = cx + r * Math.cos(rad);
              const ny = cy + r * Math.sin(rad);
              return (
                <motion.g key={n.label} {...revealGroup(i * 0.05, 0)}>
                  <circle cx={nx} cy={ny} r="13" fill={n.fill} stroke={n.stroke} strokeWidth="1.75" />
                  <text x={nx} y={ny + 4} textAnchor="middle" fill={n.text} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="700">{n.label}</text>
                </motion.g>
              );
            })}
            {/* Key marker */}
            <motion.g {...revealGroup(0.36, 0)}>
              <circle cx={kx} cy={ky} r="6.5" fill={C.red} />
              <text x={kx + 18} y={ky - 8} fill={C.redText} fontSize="10" fontFamily={FONT_MONO} fontWeight="700">key</text>
              <path d={`M ${(kx + 7).toFixed(1)} ${(ky + 4).toFixed(1)} Q ${(kx + 22).toFixed(1)} ${(ky + 12).toFixed(1)} ${(kx + 23).toFixed(1)} ${(ky + 23).toFixed(1)}`} fill="none" stroke={C.red} strokeWidth="1.5" markerEnd={`url(#${id}-red)`} />
            </motion.g>
            <text x="160" y="204" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_SANS}>
              {isVi ? 'Thêm/bớt node chỉ chuyển ~K/N khóa' : 'Add/remove moves only ~K/N keys'}
            </text>

            <line x1="320" y1="18" x2="320" y2="202" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            {/* Right: Leader / Follower replication */}
            <text x="472" y="23" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Nhân bản Leader / Follower' : 'Leader / Follower Replication'}
            </text>
            <motion.line x1="336" y1="90" x2="376" y2="90" stroke={C.primary} strokeWidth="1.8" markerEnd={`url(#${id}-primary)`} {...drawPath(0.14, 0.25)} />
            <text x="356" y="81" textAnchor="middle" fill={C.primary} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">W</text>
            <motion.g {...revealGroup(0.1)}>
              <rect x="380" y="62" width="90" height="56" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.75" />
              <text x="425" y="87" textAnchor="middle" fill={C.primary} fontSize="11.5" fontFamily={FONT_MONO} fontWeight="700">Leader</text>
              <text x="425" y="104" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_SANS}>
                {isVi ? 'Nhận Ghi/Đọc' : 'Primary R/W'}
              </text>
            </motion.g>

            {[
              { y: 42, title: 'Follower 1', sub: isVi ? 'Sync · Đọc' : 'Sync · Read', fill: C.greenSoft, stroke: C.green, text: C.greenText, dash: undefined, mode: 'sync' },
              { y: 98, title: 'Follower 2', sub: isVi ? 'Async · Đọc' : 'Async · Read', fill: C.elevated, stroke: C.border, text: C.fg, dash: '4 3', mode: 'async' },
              { y: 154, title: 'Follower 3', sub: isVi ? 'Async · Lag' : 'Async · Lag', fill: C.elevated, stroke: C.border, text: C.fg, dash: '4 3', mode: 'async' },
            ].map((f, idx) => (
              <motion.g key={f.title} {...revealGroup(0.22 + idx * 0.06)}>
                <motion.line
                  x1="470"
                  y1={84 + idx * 8}
                  x2="514"
                  y2={f.y + 20}
                  stroke={idx === 0 ? C.green : C.border}
                  strokeWidth="1.5"
                  strokeDasharray={f.dash}
                  markerEnd={`url(#${id}-${idx === 0 ? 'green' : 'muted'})`}
                  {...drawPath(0.28 + idx * 0.06, 0.25)}
                />
                <rect x="518" y={f.y} width="98" height="40" rx="6" fill={f.fill} stroke={f.stroke} strokeWidth="1.4" />
                <text x="567" y={f.y + 17} textAnchor="middle" fill={f.text} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">{f.title}</text>
                <text x="567" y={f.y + 32} textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_SANS}>{f.sub}</text>
              </motion.g>
            ))}
            <text x="415" y="176" textAnchor="middle" fill={C.greenText} fontSize="9.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Đọc scale ngang →' : 'Read scale-out →'}
            </text>
            <text x="415" y="191" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_MONO}>
              {isVi ? 'sync = an toàn · async = nhanh' : 'sync = safe · async = fast'}
            </text>
          </>
        );
      }

      case 7: {
        // Producer -> Topic partitions -> Consumer groups + DLQ + Transactional outbox
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="21" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Event Stream · Partitions · Consumer Group · DLQ' : 'Event Stream · Partitions · Consumer Group · DLQ'}
            </text>

            {/* Producer */}
            <motion.g {...revealGroup(0.05)}>
              <rect x="20" y="62" width="80" height="50" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.6" />
              <text x="60" y="85" textAnchor="middle" fill={C.primary} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">Producer</text>
              <text x="60" y="101" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_MONO}>hash(key)</text>
            </motion.g>
            <motion.line x1="100" y1="87" x2="128" y2="87" stroke={C.primary} strokeWidth="1.8" markerEnd={`url(#${id}-primary)`} {...drawPath(0.14, 0.25)} />

            {/* Topic partitions */}
            <motion.g {...revealGroup(0.12)}>
              <rect x="132" y="34" width="204" height="104" rx="8" fill={C.surface} stroke={C.border} strokeWidth="1.25" strokeDasharray="4 3" />
              <text x="234" y="50" textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">Topic: orders</text>
              {[
                { label: 'P0', y: 58, fill: C.primarySoft, stroke: C.primary },
                { label: 'P1', y: 83, fill: C.greenSoft, stroke: C.green },
                { label: 'P2', y: 108, fill: C.yellowSoft, stroke: C.yellow },
              ].map((p) => (
                <g key={p.label}>
                  <text x="148" y={p.y + 14} textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">{p.label}</text>
                  {[0, 1, 2, 3].map((off) => (
                    <g key={off}>
                      <rect x={164 + off * 40} y={p.y} width="36" height="19" rx="3" fill={p.fill} stroke={p.stroke} strokeWidth="1.1" />
                      <text x={182 + off * 40} y={p.y + 13} textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>{off}</text>
                    </g>
                  ))}
                </g>
              ))}
            </motion.g>

            {/* Consumer Group */}
            <motion.g {...revealGroup(0.24)}>
              <rect x="370" y="34" width="124" height="104" rx="8" fill={C.surface} stroke={C.green} strokeWidth="1.25" strokeDasharray="4 3" />
              <text x="432" y="50" textAnchor="middle" fill={C.greenText} fontSize="10" fontFamily={FONT_SANS} fontWeight="600">Consumer Group</text>
              <rect x="382" y="58" width="100" height="30" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.3" />
              <text x="432" y="77" textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">C1 (P0, P1)</text>
              <rect x="382" y="96" width="100" height="30" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.3" />
              <text x="432" y="115" textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">C2 (P2)</text>
            </motion.g>
            <motion.line x1="336" y1="73" x2="378" y2="73" stroke={C.green} strokeWidth="1.6" markerEnd={`url(#${id}-green)`} {...drawPath(0.28, 0.25)} />
            <motion.line x1="336" y1="117" x2="378" y2="112" stroke={C.yellow} strokeWidth="1.6" markerEnd={`url(#${id}-yellow)`} {...drawPath(0.32, 0.25)} />

            {/* DLQ */}
            <motion.line x1="494" y1="87" x2="528" y2="87" stroke={C.red} strokeWidth="1.6" strokeDasharray="4 3" markerEnd={`url(#${id}-red)`} {...drawPath(0.38, 0.25)} />
            <text x="511" y="78" textAnchor="middle" fill={C.redText} fontSize="8.5" fontFamily={FONT_MONO}>retry×</text>
            <motion.g {...revealGroup(0.36)}>
              <rect x="532" y="62" width="88" height="50" rx="7" fill={C.redSoft} stroke={C.red} strokeWidth="1.5" />
              <text x="576" y="85" textAnchor="middle" fill={C.redText} fontSize="12" fontFamily={FONT_MONO} fontWeight="700">DLQ</text>
              <text x="576" y="101" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_SANS}>
                {isVi ? 'Xử lý lỗi' : 'Dead letters'}
              </text>
            </motion.g>

            {/* Bottom: Transactional Outbox */}
            <line x1="20" y1="150" x2="620" y2="150" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />
            <text x="20" y="166" fill={C.muted} fontSize="10" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Transactional Outbox (tránh ghi kép DB + Broker)' : 'Transactional Outbox (avoid dual-write bug)'}
            </text>
            {[
              { x: 20, w: 92, text: 'Service', fill: C.primarySoft, stroke: C.primary },
              { x: 136, w: 176, text: 'DB TX: row + outbox', fill: C.greenSoft, stroke: C.green },
              { x: 336, w: 118, text: 'CDC / Relay', fill: C.yellowSoft, stroke: C.yellow },
              { x: 478, w: 142, text: 'Kafka (≥ once)', fill: C.elevated, stroke: C.border },
            ].map((b, idx, arr) => (
              <motion.g key={b.text} {...revealGroup(0.4 + idx * 0.05)}>
                <rect x={b.x} y="174" width={b.w} height="32" rx="6" fill={b.fill} stroke={b.stroke} strokeWidth="1.35" />
                <text x={b.x + b.w / 2} y="194" textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">{b.text}</text>
                {idx < arr.length - 1 ? (
                  <line x1={b.x + b.w + 2} y1="190" x2={arr[idx + 1].x - 3} y2="190" stroke={C.border} strokeWidth="1.5" markerEnd={`url(#${id}-muted)`} />
                ) : null}
              </motion.g>
            ))}
          </>
        );
      }

      case 8: {
        // Raft leader/followers term heartbeat + Snowflake 64-bit ID bit layout
        const bits = [
          { x: 22, w: 42, count: '1b', name: '0', fill: C.elevated, stroke: C.border, text: C.muted },
          { x: 64, w: 284, count: '41 bits', name: isVi ? 'timestamp ms (~69 năm)' : 'timestamp ms (~69 yrs)', fill: C.primarySoft, stroke: C.primary, text: C.primary },
          { x: 348, w: 74, count: '5b', name: 'dc', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { x: 422, w: 74, count: '5b', name: 'worker', fill: C.yellowSoft, stroke: C.yellow, text: C.yellowText },
          { x: 496, w: 122, count: '12 bits', name: 'seq (4096/ms)', fill: C.greenSoft, stroke: C.green, text: C.greenText },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="21" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Đồng thuận Raft · Term & Heartbeat' : 'Raft Consensus · Term & Heartbeat'}
            </text>

            {/* Leader */}
            <motion.g {...revealGroup(0.06)}>
              <rect x="34" y="42" width="134" height="58" rx="8" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.8" />
              <text x="101" y="66" textAnchor="middle" fill={C.primary} fontSize="12" fontFamily={FONT_MONO} fontWeight="700">Leader</text>
              <text x="101" y="83" textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_MONO}>term = 4 · log[12]</text>
            </motion.g>

            {/* Followers */}
            {[
              { label: 'Follower B', y: 34, delay: 0.14 },
              { label: 'Follower C', y: 78, delay: 0.2 },
            ].map((f, i) => (
              <motion.g key={f.label} {...revealGroup(f.delay)}>
                <motion.line
                  x1="168"
                  y1={64 + i * 14}
                  x2="294"
                  y2={f.y + 15}
                  stroke={C.primary}
                  strokeWidth="1.6"
                  markerEnd={`url(#${id}-primary)`}
                  {...drawPath(0.2 + i * 0.05, 0.25)}
                />
                <motion.line
                  x1="296"
                  y1={f.y + 24}
                  x2="171"
                  y2={72 + i * 14}
                  stroke={C.green}
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  markerEnd={`url(#${id}-green)`}
                  {...drawPath(0.32 + i * 0.05, 0.25)}
                />
                <rect x="298" y={f.y} width="130" height="34" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="1.4" />
                <text x="363" y={f.y + 16} textAnchor="middle" fill={C.greenText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">{f.label}</text>
                <text x="363" y={f.y + 28} textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>ack · term 4</text>
              </motion.g>
            ))}
            <text x="234" y="45" textAnchor="middle" fill={C.primary} fontSize="9" fontFamily={FONT_MONO}>heartbeat</text>
            <text x="234" y="109" textAnchor="middle" fill={C.greenText} fontSize="8.5" fontFamily={FONT_MONO}>AppendEntries ack</text>

            {/* Quorum summary */}
            <motion.g {...revealGroup(0.28)}>
              <rect x="456" y="34" width="162" height="78" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.35" />
              <text x="537" y="55" textAnchor="middle" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO} fontWeight="700">Quorum: 2 / 3</text>
              <text x="537" y="74" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_MONO}>commit idx = 12</text>
              <text x="537" y="94" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_SANS}>
                {isVi ? 'Mất HB → bầu term 5' : 'Timeout → vote term 5'}
              </text>
            </motion.g>

            {/* Snowflake 64-bit ID layout */}
            <line x1="22" y1="124" x2="618" y2="124" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />
            <text x="320" y="142" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Bố cục bit ID Snowflake 64-bit (sắp theo thời gian)' : 'Snowflake 64-bit Time-Sortable ID Layout'}
            </text>
            {bits.map((b, i) => (
              <motion.g key={`${b.name}-${i}`} {...revealGroup(0.32 + i * 0.05)}>
                <rect x={b.x} y="150" width={b.w} height="38" rx="3" fill={b.fill} stroke={b.stroke} strokeWidth="1.5" />
                <text x={b.x + b.w / 2} y="167" textAnchor="middle" fill={b.text} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="700">{b.count}</text>
                <text x={b.x + b.w / 2} y="182" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_SANS}>{b.name}</text>
              </motion.g>
            ))}
            <text x="320" y="206" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO}>
              {isVi ? 'K-sorted · ~4M ID/giây/node · không cần điều phối trung tâm' : 'K-sorted · ~4M IDs/sec/node · zero central lock'}
            </text>
          </>
        );
      }

      case 9: {
        // Saga steps with compensating actions + distributed lock with fencing token
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="21" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Saga Pattern (Tiến → Bù trừ khi lỗi)' : 'Saga Pattern (Forward Steps → Compensate on Failure)'}
            </text>

            {/* Forward Saga steps */}
            {[
              { x: 30, text: 'T1: Order', fill: C.greenSoft, stroke: C.green, tColor: C.greenText },
              { x: 196, text: 'T2: Reserve', fill: C.greenSoft, stroke: C.green, tColor: C.greenText },
              { x: 362, text: 'T3: Charge', fill: C.redSoft, stroke: C.red, tColor: C.redText },
            ].map((st, idx) => (
              <motion.g key={st.text} {...revealGroup(idx * 0.06)}>
                <rect x={st.x} y="32" width="120" height="30" rx="6" fill={st.fill} stroke={st.stroke} strokeWidth="1.5" />
                <text x={st.x + 60} y="51" textAnchor="middle" fill={st.tColor} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">{st.text}</text>
                {idx < 2 ? (
                  <line x1={st.x + 122} y1="47" x2={st.x + 163} y2="47" stroke={C.green} strokeWidth="1.7" markerEnd={`url(#${id}-green)`} />
                ) : null}
              </motion.g>
            ))}
            <motion.text x="498" y="51" fill={C.redText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="700" {...revealGroup(0.24)}>
              {isVi ? '✗ Lỗi! Hoàn tác' : '✗ Fail! Rollback'}
            </motion.text>

            {/* Compensating row */}
            <motion.path d="M 422 62 L 422 92 L 320 92" fill="none" stroke={C.red} strokeWidth="1.6" strokeDasharray="4 3" markerEnd={`url(#${id}-red)`} {...drawPath(0.28, 0.35)} />
            <motion.g {...revealGroup(0.32)}>
              <rect x="196" y="77" width="120" height="30" rx="6" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.4" />
              <text x="256" y="96" textAnchor="middle" fill={C.yellowText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">C2: Release</text>
              <line x1="194" y1="92" x2="154" y2="92" stroke={C.yellow} strokeWidth="1.7" markerEnd={`url(#${id}-yellow)`} />
              <rect x="30" y="77" width="120" height="30" rx="6" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.4" />
              <text x="90" y="96" textAnchor="middle" fill={C.yellowText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">C1: Cancel</text>
            </motion.g>

            {/* Fencing Token */}
            <line x1="22" y1="118" x2="618" y2="118" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />
            <text x="320" y="135" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Khóa phân tán (Lease) + Fencing Token tăng dần' : 'Distributed Lease Lock + Monotonic Fencing Token'}
            </text>

            <motion.g {...revealGroup(0.34)}>
              <rect x="22" y="148" width="118" height="54" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.6" />
              <text x="81" y="172" textAnchor="middle" fill={C.primary} fontSize="11" fontFamily={FONT_MONO} fontWeight="700">Lock Service</text>
              <text x="81" y="189" textAnchor="middle" fill={C.fg} fontSize="9.5" fontFamily={FONT_MONO}>token++ (lease)</text>
            </motion.g>

            <motion.g {...revealGroup(0.4)}>
              <rect x="184" y="144" width="160" height="26" rx="5" fill={C.redSoft} stroke={C.red} strokeWidth="1.35" />
              <text x="264" y="161" textAnchor="middle" fill={C.redText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">Client A (GC) · tok=33</text>
              <rect x="184" y="178" width="160" height="26" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.35" />
              <text x="264" y="195" textAnchor="middle" fill={C.greenText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">Client B (live) · tok=34</text>
            </motion.g>
            <line x1="140" y1="165" x2="180" y2="157" stroke={C.red} strokeWidth="1.4" strokeDasharray="3 2" markerEnd={`url(#${id}-red)`} />
            <line x1="140" y1="184" x2="180" y2="191" stroke={C.green} strokeWidth="1.6" markerEnd={`url(#${id}-green)`} />

            <motion.g {...revealGroup(0.46)}>
              <rect x="404" y="144" width="214" height="60" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="511" y="161" textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">Storage (maxTok = 34)</text>
              <text x="511" y="178" textAnchor="middle" fill={C.redText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? '33 < 34 → TỪ CHỐI ✗' : '33 < 34 → REJECT ✗'}
              </text>
              <text x="511" y="195" textAnchor="middle" fill={C.greenText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">
                {isVi ? '34 ≥ 34 → CHẤP NHẬN ✓' : '34 ≥ 34 → ACCEPT ✓'}
              </text>
            </motion.g>
            <line x1="344" y1="157" x2="400" y2="168" stroke={C.red} strokeWidth="1.4" strokeDasharray="3 2" markerEnd={`url(#${id}-red)`} />
            <line x1="344" y1="191" x2="400" y2="188" stroke={C.green} strokeWidth="1.6" markerEnd={`url(#${id}-green)`} />
          </>
        );
      }

      case 10: {
        // Token bucket + circuit breaker state machine + retry/backoff+jitter
        return (
          <>
            <ArrowDefs idPrefix={id} />
            {/* Col 1: Token Bucket */}
            <text x="110" y="23" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              Token Bucket
            </text>
            <motion.line x1="110" y1="36" x2="110" y2="62" stroke={C.primary} strokeWidth="1.7" markerEnd={`url(#${id}-primary)`} {...drawPath(0.1, 0.25)} />
            <text x="148" y="48" fill={C.primary} fontSize="9" fontFamily={FONT_MONO}>refill r/s</text>
            <path d="M 74 66 L 74 128 L 146 128 L 146 66" fill={C.surface} stroke={C.border} strokeWidth="2.2" strokeLinecap="round" />
            {[
              { cx: 94, cy: 112 },
              { cx: 126, cy: 112 },
              { cx: 94, cy: 90 },
              { cx: 126, cy: 90 },
            ].map((dot, idx) => (
              <motion.circle key={idx} cx={dot.cx} cy={dot.cy} r="7.5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.4" {...revealGroup(0.1 + idx * 0.05, -4)} />
            ))}
            <text x="110" y="143" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_MONO}>capacity = B</text>
            <motion.g {...revealGroup(0.28)}>
              <rect x="28" y="156" width="164" height="20" rx="4" fill={C.greenSoft} stroke={C.green} strokeWidth="1" />
              <text x="110" y="170" textAnchor="middle" fill={C.greenText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">≥ 1 token → 200 OK</text>
              <rect x="28" y="182" width="164" height="20" rx="4" fill={C.redSoft} stroke={C.red} strokeWidth="1" />
              <text x="110" y="196" textAnchor="middle" fill={C.redText} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">empty → 429 Drop</text>
            </motion.g>

            <line x1="210" y1="18" x2="210" y2="202" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            {/* Col 2: Circuit Breaker state machine */}
            <text x="320" y="23" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              Circuit Breaker
            </text>
            <motion.g {...revealGroup(0.14)}>
              <rect x="278" y="48" width="84" height="32" rx="16" fill={C.greenSoft} stroke={C.green} strokeWidth="1.6" />
              <text x="320" y="68" textAnchor="middle" fill={C.greenText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="700">Closed</text>
            </motion.g>
            <motion.g {...revealGroup(0.22)}>
              <rect x="226" y="138" width="76" height="32" rx="16" fill={C.redSoft} stroke={C.red} strokeWidth="1.6" />
              <text x="264" y="158" textAnchor="middle" fill={C.redText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="700">Open</text>
            </motion.g>
            <motion.g {...revealGroup(0.28)}>
              <rect x="334" y="138" width="84" height="32" rx="16" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.6" />
              <text x="376" y="158" textAnchor="middle" fill={C.yellowText} fontSize="10" fontFamily={FONT_MONO} fontWeight="700">Half-Open</text>
            </motion.g>
            {/* Transitions */}
            <motion.path d="M 284 76 L 264 134" fill="none" stroke={C.red} strokeWidth="1.5" markerEnd={`url(#${id}-red)`} {...drawPath(0.3, 0.25)} />
            <text x="268" y="103" textAnchor="end" fill={C.redText} fontSize="8.5" fontFamily={FONT_MONO}>fail ≥ thr</text>
            <motion.path d="M 304 154 L 330 154" fill="none" stroke={C.border} strokeWidth="1.5" markerEnd={`url(#${id}-muted)`} {...drawPath(0.35, 0.25)} />
            <text x="319" y="185" textAnchor="middle" fill={C.muted} fontSize="8.5" fontFamily={FONT_MONO}>cooldown</text>
            <motion.path d="M 374 135 L 352 79" fill="none" stroke={C.green} strokeWidth="1.5" markerEnd={`url(#${id}-green)`} {...drawPath(0.4, 0.25)} />
            <text x="372" y="103" fill={C.greenText} fontSize="8.5" fontFamily={FONT_MONO}>probe ✓</text>
            <path d="M 340 164 Q 319 175 299 164" fill="none" stroke={C.red} strokeWidth="1.2" strokeDasharray="3 2" markerEnd={`url(#${id}-red)`} />
            <text x="320" y="200" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_SANS}>
              {isVi ? 'Ngắt nhanh tránh sập dây chuyền' : 'Fail fast to stop cascading failures'}
            </text>

            <line x1="432" y1="18" x2="432" y2="202" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            {/* Col 3: Retry + Exponential Backoff + Jitter */}
            <text x="528" y="23" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              Backoff + Jitter
            </text>
            {[
              { label: 'r1', y: 52, w: 18, j: 8, t: '1s' },
              { label: 'r2', y: 82, w: 34, j: 14, t: '2s' },
              { label: 'r3', y: 112, w: 56, j: 20, t: '4s' },
              { label: 'r4', y: 142, w: 84, j: 26, t: '8s' },
            ].map((bar, i) => (
              <motion.g key={bar.label} {...revealGroup(0.2 + i * 0.07)}>
                <text x="454" y={bar.y + 13} textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO}>{bar.label}</text>
                <rect x="468" y={bar.y} width={bar.w} height="18" rx="3" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.3" />
                <rect x={468 + bar.w} y={bar.y} width={bar.j} height="18" rx="2" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1" strokeDasharray="2 2" />
                <text x={474 + bar.w + bar.j} y={bar.y + 13} fill={C.fg} fontSize="9" fontFamily={FONT_MONO}>{bar.t}</text>
              </motion.g>
            ))}
            <text x="528" y="183" textAnchor="middle" fill={C.yellowText} fontSize="9" fontFamily={FONT_MONO} fontWeight="600">
              rand(0, base · 2ⁿ)
            </text>
            <text x="528" y="200" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_SANS}>
              {isVi ? 'Chống bão retry đồng loạt' : 'Spreads load, avoids retry storm'}
            </text>
          </>
        );
      }

      case 11: {
        // Chat architecture: Clients <-> WS Gateway <-> Message Service <-> Storage + Push fan-out
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="22" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Kiến trúc Chat thời gian thực (kiểu WhatsApp)' : 'Real-Time Chat Architecture (WhatsApp-style)'}
            </text>

            {/* Clients */}
            <motion.g {...revealGroup(0.05)}>
              <rect x="18" y="46" width="84" height="52" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.6" />
              <text x="60" y="69" textAnchor="middle" fill={C.primary} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">Alice</text>
              <text x="60" y="86" textAnchor="middle" fill={C.greenText} fontSize="9" fontFamily={FONT_MONO}>● online</text>
            </motion.g>
            <motion.g {...revealGroup(0.1)}>
              <rect x="18" y="138" width="84" height="52" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="60" y="161" textAnchor="middle" fill={C.fg} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">Bob</text>
              <text x="60" y="178" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_MONO}>○ offline</text>
            </motion.g>

            {/* Bidirectional Alice <-> WS Gateway */}
            <motion.line
              x1="104"
              y1="72"
              x2="136"
              y2="72"
              stroke={C.primary}
              strokeWidth="1.8"
              markerStart={`url(#${id}-primary-bi)`}
              markerEnd={`url(#${id}-primary)`}
              {...drawPath(0.16, 0.25)}
            />
            <text x="120" y="62" textAnchor="middle" fill={C.primary} fontSize="8.5" fontFamily={FONT_MONO}>WS</text>

            {/* WS Gateway */}
            <motion.g {...revealGroup(0.14)}>
              <rect x="138" y="42" width="118" height="86" rx="7" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.6" />
              <text x="197" y="65" textAnchor="middle" fill={C.primary} fontSize="11" fontFamily={FONT_MONO} fontWeight="700">WS Gateway</text>
              <text x="197" y="81" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_SANS}>
                {isVi ? 'Giữ kết nối stateful' : 'Stateful connections'}
              </text>
              <rect x="150" y="92" width="42" height="22" rx="4" fill={C.surface} stroke={C.primary} strokeWidth="1" />
              <text x="171" y="106" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>GW-1</text>
              <rect x="202" y="92" width="42" height="22" rx="4" fill={C.surface} stroke={C.primary} strokeWidth="1" />
              <text x="223" y="106" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>GW-2</text>
            </motion.g>

            {/* Core Services */}
            <motion.line
              x1="258"
              y1="66"
              x2="294"
              y2="66"
              stroke={C.green}
              strokeWidth="1.8"
              markerStart={`url(#${id}-primary-bi)`}
              markerEnd={`url(#${id}-green)`}
              {...drawPath(0.24, 0.25)}
            />
            <motion.g {...revealGroup(0.22)}>
              <rect x="296" y="42" width="134" height="48" rx="7" fill={C.greenSoft} stroke={C.green} strokeWidth="1.6" />
              <text x="363" y="63" textAnchor="middle" fill={C.greenText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="700">Message Service</text>
              <text x="363" y="79" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_SANS}>ID · Route · Fan-out</text>
            </motion.g>
            <motion.g {...revealGroup(0.28)}>
              <rect x="296" y="100" width="134" height="38" rx="7" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.4" />
              <text x="363" y="117" textAnchor="middle" fill={C.yellowText} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">Presence Service</text>
              <text x="363" y="131" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>Heartbeat · TTL</text>
            </motion.g>
            <motion.g {...revealGroup(0.32)}>
              <rect x="296" y="150" width="134" height="44" rx="7" fill={C.redSoft} stroke={C.red} strokeWidth="1.5" />
              <text x="363" y="170" textAnchor="middle" fill={C.redText} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="700">Push Fan-out</text>
              <text x="363" y="185" textAnchor="middle" fill={C.fg} fontSize="9" fontFamily={FONT_MONO}>APNs / FCM</text>
            </motion.g>
            <line x1="256" y1="112" x2="292" y2="118" stroke={C.yellow} strokeWidth="1.3" strokeDasharray="3 2" markerEnd={`url(#${id}-yellow)`} />
            <motion.line x1="294" y1="172" x2="106" y2="172" stroke={C.red} strokeWidth="1.6" strokeDasharray="5 3" markerEnd={`url(#${id}-red)`} {...drawPath(0.38, 0.35)} />
            <text x="200" y="164" textAnchor="middle" fill={C.redText} fontSize="9" fontFamily={FONT_SANS}>
              {isVi ? 'thông báo đẩy khi offline' : 'push alert when offline'}
            </text>

            {/* Storage column */}
            <motion.line x1="430" y1="66" x2="466" y2="66" stroke={C.border} strokeWidth="1.6" markerEnd={`url(#${id}-muted)`} {...drawPath(0.34, 0.25)} />
            <motion.line x1="430" y1="119" x2="466" y2="119" stroke={C.yellow} strokeWidth="1.5" markerEnd={`url(#${id}-yellow)`} {...drawPath(0.36, 0.25)} />
            <motion.g {...revealGroup(0.34)}>
              <rect x="470" y="42" width="150" height="48" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="545" y="63" textAnchor="middle" fill={C.fg} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">Message DB</text>
              <text x="545" y="79" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_MONO}>Cassandra / Scylla</text>
            </motion.g>
            <motion.g {...revealGroup(0.38)}>
              <rect x="470" y="100" width="150" height="38" rx="7" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.4" />
              <text x="545" y="117" textAnchor="middle" fill={C.yellowText} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">Redis Routing</text>
              <text x="545" y="131" textAnchor="middle" fill={C.fg} fontSize="8.5" fontFamily={FONT_MONO}>user_id → gw_id</text>
            </motion.g>
            <motion.g {...revealGroup(0.42)}>
              <rect x="470" y="150" width="150" height="44" rx="7" fill={C.elevated} stroke={C.border} strokeWidth="1.4" />
              <text x="545" y="170" textAnchor="middle" fill={C.fg} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">Media (S3 + CDN)</text>
              <text x="545" y="185" textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_SANS}>
                {isVi ? 'URL ký sẵn (presigned)' : 'presigned upload URL'}
              </text>
            </motion.g>
          </>
        );
      }

      case 12: {
        // 45-minute mock interview clock with framework checkpoints
        const cx = 138;
        const cy = 122;
        const segments = [
          { start: 0, end: 5, fill: C.elevated, stroke: C.border, time: '00–05m', label: isVi ? 'Yêu cầu (FR / NFR + tải)' : 'Requirements (FR / NFR)' },
          { start: 5, end: 7, fill: C.yellowSoft, stroke: C.yellow, time: '05–07m', label: isVi ? 'Thực thể cốt lõi (Entities)' : 'Core entities & schema' },
          { start: 7, end: 12, fill: C.primarySoft, stroke: C.primary, time: '07–12m', label: isVi ? 'Đặc tả API / sự kiện' : 'API contract & events' },
          { start: 12, end: 27, fill: C.primary, stroke: C.primary, time: '12–27m', label: isVi ? 'Thiết kế tổng thể (HLD)' : 'High-level design (HLD)' },
          { start: 27, end: 37, fill: C.greenSoft, stroke: C.green, time: '27–37m', label: isVi ? 'Đào sâu nút cổ chai' : 'Deep dives & trade-offs' },
          { start: 37, end: 45, fill: C.yellow, stroke: C.yellow, time: '37–45m', label: isVi ? 'Lỗi, SLO & hỏi đáp' : 'Failures, SLOs & Q&A' },
        ];
        const ticks = [
          { m: 0, label: '0m' },
          { m: 12, label: '12m' },
          { m: 27, label: '27m' },
          { m: 37, label: '37m' },
        ];
        return (
          <>
            <text x="320" y="22" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Đồng hồ Mock Interview System Design (45 phút)' : '45-Minute System Design Mock Interview Clock'}
            </text>
            {segments.map((seg, i) => (
              <motion.path
                key={seg.time}
                d={donutArcPath(cx, cy, 66, 42, seg.start, seg.end, 45)}
                fill={seg.fill}
                stroke={C.bg}
                strokeWidth="2"
                {...revealGroup(0.05 + i * 0.06, 0)}
              />
            ))}
            <text x={cx} y={cy + 2} textAnchor="middle" fill={C.fg} fontSize="19" fontFamily={FONT_MONO} fontWeight="700">45m</text>
            <text x={cx} y={cy + 17} textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO}>MOCK</text>
            {ticks.map((t) => {
              const rad = ((t.m / 45) * 360 - 90) * (Math.PI / 180);
              const tx = cx + 80 * Math.cos(rad);
              const ty = cy + 80 * Math.sin(rad) + 3.5;
              return (
                <text key={t.label} x={tx} y={ty} textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO} fontWeight="600">
                  {t.label}
                </text>
              );
            })}

            {/* Checkpoints */}
            {segments.map((seg, i) => {
              const y = 40 + i * 26;
              return (
                <motion.g key={seg.time} {...revealGroup(0.14 + i * 0.05, 3)}>
                  <rect x="268" y={y} width="350" height="22" rx="5" fill={C.elevated} stroke={C.borderSoft} strokeWidth="1" />
                  <circle cx="282" cy={y + 11} r="4.5" fill={seg.fill} stroke={seg.stroke} strokeWidth="1.2" />
                  <text x="296" y={y + 14.5} fill={C.muted} fontSize="10" fontFamily={FONT_MONO} fontWeight="600">{seg.time}</text>
                  <text x="352" y={y + 14.5} fill={C.fg} fontSize="10.5" fontFamily={FONT_SANS} fontWeight="500">{seg.label}</text>
                </motion.g>
              );
            })}
            <text x="443" y="208" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_SANS}>
              {isVi ? 'Nói rõ đánh đổi & chốt phương án trước khi chuyển bước' : 'Narrate trade-offs aloud & checkpoint every phase'}
            </text>
          </>
        );
      }

      case 1:
      default: {
        // Hello Interview delivery-framework timeline + estimation funnel
        const stages = [
          { x: 22, w: 92, time: '5m', label: isVi ? 'Yêu cầu' : 'Req', fill: C.elevated, stroke: C.border },
          { x: 124, w: 78, time: '2m', label: isVi ? 'Thực thể' : 'Entities', fill: C.elevated, stroke: C.border },
          { x: 212, w: 92, time: '5m', label: 'API', fill: C.primarySoft, stroke: C.primary },
          { x: 314, w: 162, time: '15m', label: isVi ? 'Thiết kế tổng thể' : 'HLD', fill: C.primarySoft, stroke: C.primary },
          { x: 486, w: 132, time: '10m', label: isVi ? 'Đào sâu' : 'Deep Dives', fill: C.greenSoft, stroke: C.green },
        ];
        const funnel = [
          { x: 22, w: 126, h: 48, top: '100M DAU', sub: isVi ? 'người dùng / ngày' : 'daily active users', fill: C.elevated, stroke: C.border },
          { x: 174, w: 130, h: 44, top: '×10 → 1B/d', sub: '~12K QPS avg', fill: C.primarySoft, stroke: C.primary },
          { x: 330, w: 132, h: 40, top: '×4 peak', sub: '~48K QPS peak', fill: C.yellowSoft, stroke: C.yellow },
          { x: 488, w: 130, h: 36, top: '×1 KB/req', sub: '1 TB/d · 1.8 PB/5y', fill: C.greenSoft, stroke: C.green },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="320" y="23" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Khung Hello Interview (37p cốt lõi + 8p đệm = 45p)' : 'Hello Interview Delivery Framework (37m core + 8m buffer = 45m)'}
            </text>
            {stages.map((st, idx) => (
              <motion.g key={st.label} {...revealGroup(idx * 0.06)}>
                <rect x={st.x} y="38" width={st.w} height="58" rx="7" fill={st.fill} stroke={st.stroke} strokeWidth="1.6" />
                <text x={st.x + st.w / 2} y="62" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_MONO} fontWeight="700">
                  {st.time}
                </text>
                <text x={st.x + st.w / 2} y="82" textAnchor="middle" fill={C.fg} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
                  {st.label}
                </text>
                {idx < stages.length - 1 ? (
                  <line
                    x1={st.x + st.w + 1}
                    y1="67"
                    x2={stages[idx + 1].x - 2}
                    y2="67"
                    stroke={C.border}
                    strokeWidth="1.4"
                    markerEnd={`url(#${id}-muted)`}
                  />
                ) : null}
              </motion.g>
            ))}
            <text x="320" y="112" textAnchor="middle" fill={C.muted} fontSize="9.5" fontFamily={FONT_MONO}>
              0m ──── 5m ──── 7m ──── 12m ────────── 27m ──────── 37m
            </text>

            <line x1="22" y1="126" x2="618" y2="126" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />
            <text x="320" y="144" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Phễu ước lượng nhanh (Back-of-the-Envelope)' : 'Back-of-the-Envelope Estimation Funnel'}
            </text>
            {funnel.map((f, idx) => {
              const y = 176 - f.h / 2;
              return (
                <motion.g key={f.top} {...revealGroup(0.28 + idx * 0.06)}>
                  <rect x={f.x} y={y} width={f.w} height={f.h} rx="6" fill={f.fill} stroke={f.stroke} strokeWidth="1.4" />
                  <text x={f.x + f.w / 2} y={y + f.h / 2 - 2} textAnchor="middle" fill={C.fg} fontSize="10.5" fontFamily={FONT_MONO} fontWeight="600">
                    {f.top}
                  </text>
                  <text x={f.x + f.w / 2} y={y + f.h / 2 + 12} textAnchor="middle" fill={C.muted} fontSize="9" fontFamily={FONT_SANS}>
                    {f.sub}
                  </text>
                  {idx < funnel.length - 1 ? (
                    <motion.line
                      x1={f.x + f.w + 2}
                      y1="176"
                      x2={funnel[idx + 1].x - 3}
                      y2="176"
                      stroke={C.primary}
                      strokeWidth="1.6"
                      markerEnd={`url(#${id}-primary)`}
                      {...drawPath(0.36 + idx * 0.05, 0.2)}
                    />
                  ) : null}
                </motion.g>
              );
            })}
          </>
        );
      }
    }
  };

  return (
    <div className="relative w-full">
      <svg
        key={`${sceneKey}-${replayKey}`}
        viewBox="0 0 640 220"
        className="h-auto w-full rounded-md border border-border bg-background"
        role="img"
        aria-label={labelText}
      >
        <title>{labelText}</title>
        <desc>
          {isVi
            ? `Sơ đồ trực quan hóa kiến trúc và luồng xử lý cốt lõi của Tuần ${week}`
            : `Visual schematic illustrating the core system design architecture for Week ${week}`}
        </desc>
        {renderScene()}
      </svg>

      {!prefersReduced ? (
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          aria-label={isVi ? 'Phát lại hoạt ảnh sơ đồ' : 'Replay diagram animation'}
          title={isVi ? 'Phát lại' : 'Replay'}
          className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface/90 text-muted-foreground backdrop-blur-sm transition-colors hover:border-border-strong hover:text-foreground focus-ring"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
