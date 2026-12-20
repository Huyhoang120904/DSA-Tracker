import * as React from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Language } from '@/data/types';
import { EASE_OUT_EXPO, svgDrawVariants } from '@/lib/motion';

interface TheoryDiagramProps {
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

function ArrowDefs({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <marker id={`${idPrefix}-primary`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7,4 L0,7 Z" fill={C.primary} />
      </marker>
      <marker id={`${idPrefix}-muted`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <path d="M0,1 L6,3.5 L0,6 Z" fill={C.border} />
      </marker>
      <marker id={`${idPrefix}-green`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7,4 L0,7 Z" fill={C.green} />
      </marker>
    </defs>
  );
}

const diagramRevealVariants: Variants = {
  hidden: ({ dy }: { delay: number; dy: number }) => ({ opacity: 0, y: dy }),
  visible: ({ delay }: { delay: number; dy: number }) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, delay, ease: EASE_OUT_EXPO },
  }),
};

export function TheoryDiagram({ week, diagramKey, lang }: TheoryDiagramProps) {
  const isVi = lang === 'vi';
  const prefersReduced = Boolean(useReducedMotion());
  const [replayKey, setReplayKey] = React.useState(0);
  const sceneKey = diagramKey ?? week;
  const id = `td-${String(sceneKey).replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const drawPath = (delay = 0.25, duration = 0.5) =>
    prefersReduced
      ? {}
      : {
          variants: svgDrawVariants,
          custom: { delay, duration, opacity: 1 },
          initial: 'hidden' as const,
          animate: 'visible' as const,
        };

  const revealGroup = (delay = 0, dy = 5) =>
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
      case 'dsa-foundations': {
        // Big-O growth curves + Recursion call stack frames
        const curves = [
          { d: 'M 42 174 L 280 174', color: C.green, label: 'O(1)', lx: 288, ly: 177 },
          { d: 'M 42 174 Q 110 156 280 148', color: C.green, label: 'O(log n)', lx: 288, ly: 151 },
          { d: 'M 42 174 L 280 108', color: C.primary, label: 'O(n)', lx: 288, ly: 111 },
          { d: 'M 42 174 Q 175 130 280 68', color: C.yellow, label: 'O(n log n)', lx: 288, ly: 71 },
          { d: 'M 42 174 Q 130 142 178 44', color: C.red, label: 'O(n²)', lx: 186, ly: 48 },
        ];
        const frames = [
          { label: 'fact(1) -> 1', y: 58, fill: C.greenSoft, stroke: C.green },
          { label: 'fact(2) -> 2 * f(1)', y: 94, fill: C.primarySoft, stroke: C.primary },
          { label: 'fact(3) -> 3 * f(2)', y: 130, fill: C.primarySoft, stroke: C.primary },
          { label: 'fact(4) -> 4 * f(3)', y: 166, fill: C.elevated, stroke: C.border },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="42" y="28" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Đường cong tăng trưởng Big-O' : 'Big-O Growth Curves'}
            </text>
            {/* Axes */}
            <line x1="42" y1="176" x2="284" y2="176" stroke={C.border} strokeWidth="1.5" />
            <line x1="42" y1="42" x2="42" y2="176" stroke={C.border} strokeWidth="1.5" />
            <text x="276" y="194" textAnchor="end" fill={C.muted} fontSize="10.5" fontFamily={FONT_MONO}>
              n →
            </text>
            {curves.map((cv, i) => (
              <motion.g key={cv.label}>
                <motion.path
                  d={cv.d}
                  fill="none"
                  stroke={cv.color}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  {...drawPath(0.08 + i * 0.08, 0.55)}
                />
                <motion.text
                  x={cv.lx}
                  y={cv.ly}
                  fill={cv.color}
                  fontSize="10.5"
                  fontFamily={FONT_MONO}
                  fontWeight="600"
                  {...revealGroup(0.32 + i * 0.06, 2)}
                >
                  {cv.label}
                </motion.text>
              </motion.g>
            ))}

            {/* Divider */}
            <line x1="368" y1="24" x2="368" y2="196" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            {/* Call Stack */}
            <text x="394" y="28" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Call Stack đệ quy (LIFO)' : 'Recursion Call Stack (LIFO)'}
            </text>
            {frames.map((fr, i) => (
              <motion.g key={fr.label} {...revealGroup(0.18 + (frames.length - 1 - i) * 0.09, 6)}>
                <rect
                  x="394"
                  y={fr.y - 16}
                  width="210"
                  height="28"
                  rx="6"
                  fill={fr.fill}
                  stroke={fr.stroke}
                  strokeWidth="1.5"
                />
                <text x="499" y={fr.y + 2} textAnchor="middle" fill={C.fg} fontSize="11.5" fontFamily={FONT_MONO} fontWeight="600">
                  {fr.label}
                </text>
              </motion.g>
            ))}
            <motion.text x="499" y="198" textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT_SANS} {...revealGroup(0.6, 2)}>
              {isVi ? 'Độ sâu = O(h) bộ nhớ stack' : 'Max depth = O(h) stack space'}
            </motion.text>
          </>
        );
      }
      case 'dsa-dp2': {
        // 2D DP cell dependency + 3-state machine (Hold -> Sold -> Rest)
        const cells = [
          { r: 0, c: 0, val: 'dp[i-1][j-1]', fill: C.primarySoft, stroke: C.primary },
          { r: 0, c: 1, val: 'dp[i-1][j]', fill: C.elevated, stroke: C.border },
          { r: 1, c: 0, val: 'dp[i][j-1]', fill: C.elevated, stroke: C.border },
          { r: 1, c: 1, val: 'dp[i][j]', fill: C.greenSoft, stroke: C.green },
        ];
        const states = [
          { label: 'Hold', sub: isVi ? 'đang giữ' : 'own stock', x: 386, y: 80, fill: C.primarySoft, stroke: C.primary },
          { label: 'Sold', sub: isVi ? 'vừa bán' : 'sold today', x: 512, y: 80, fill: C.greenSoft, stroke: C.green },
          { label: 'Rest', sub: isVi ? 'nghỉ chờ' : 'cooldown', x: 449, y: 156, fill: C.yellowSoft, stroke: C.yellow },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="36" y="30" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Chuyển trạng thái DP 2D' : '2D DP Grid Transition'}
            </text>
            {cells.map((cell, i) => {
              const x = 36 + cell.c * 144;
              const y = 52 + cell.r * 66;
              return (
                <motion.g key={cell.val} {...revealGroup(0.06 + i * 0.08, 4)}>
                  <rect x={x} y={y} width="122" height="48" rx="7" fill={cell.fill} stroke={cell.stroke} strokeWidth={cell.r === 1 && cell.c === 1 ? 2 : 1.4} />
                  <text x={x + 61} y={y + 28} textAnchor="middle" fill={C.fg} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">
                    {cell.val}
                  </text>
                </motion.g>
              );
            })}
            <motion.path d="M 152 96 L 182 118" fill="none" stroke={C.primary} strokeWidth="1.8" markerEnd={`url(#${id}-primary)`} {...drawPath(0.32, 0.35)} />
            <motion.path d="M 241 100 L 241 116" fill="none" stroke={C.border} strokeWidth="1.6" markerEnd={`url(#${id}-muted)`} {...drawPath(0.36, 0.3)} />
            <motion.path d="M 158 142 L 178 142" fill="none" stroke={C.border} strokeWidth="1.6" markerEnd={`url(#${id}-muted)`} {...drawPath(0.4, 0.3)} />
            <text x="174" y="192" textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT_SANS}>
              {isVi ? 'Match: lấy chéo · Lệch: 1 + min(3 hướng)' : 'Match: diagonal · Diff: 1 + min(3 neighbors)'}
            </text>

            <line x1="344" y1="24" x2="344" y2="196" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            <text x="492" y="30" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Máy trạng thái Cooldown' : 'Cooldown State Machine'}
            </text>
            {states.map((st, i) => (
              <motion.g key={st.label} {...revealGroup(0.18 + i * 0.1, 4)}>
                <rect x={st.x} y={st.y - 22} width="96" height="44" rx="8" fill={st.fill} stroke={st.stroke} strokeWidth="1.6" />
                <text x={st.x + 48} y={st.y - 2} textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">
                  {st.label}
                </text>
                <text x={st.x + 48} y={st.y + 13} textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT_SANS}>
                  {st.sub}
                </text>
              </motion.g>
            ))}
            <motion.path d="M 482 80 L 510 80" fill="none" stroke={C.green} strokeWidth="1.8" markerEnd={`url(#${id}-green)`} {...drawPath(0.45, 0.35)} />
            <motion.path d="M 556 102 L 530 132" fill="none" stroke={C.border} strokeWidth="1.6" markerEnd={`url(#${id}-muted)`} {...drawPath(0.52, 0.35)} />
            <motion.path d="M 464 132 L 438 104" fill="none" stroke={C.primary} strokeWidth="1.8" markerEnd={`url(#${id}-primary)`} {...drawPath(0.58, 0.35)} />
          </>
        );
      }
      case 'dsa-bits-matrix': {
        // XOR cancellation + 90-degree Matrix Transpose & Row Reverse
        const src = [
          ['1', '2'],
          ['3', '4'],
        ];
        const trn = [
          ['1', '3'],
          ['2', '4'],
        ];
        const rot = [
          ['3', '1'],
          ['4', '2'],
        ];
        const drawGrid = (x0: number, y0: number, vals: string[][], label: string, accent?: string, delay = 0.1) => (
          <motion.g key={label} {...revealGroup(delay, 4)}>
            {vals.map((row, r) =>
              row.map((v, c) => (
                <g key={`${r}-${c}`}>
                  <rect
                    x={x0 + c * 32}
                    y={y0 + r * 32}
                    width="30"
                    height="30"
                    rx="4"
                    fill={accent ?? C.elevated}
                    stroke={accent ? C.green : C.border}
                    strokeWidth="1.3"
                  />
                  <text x={x0 + c * 32 + 15} y={y0 + r * 32 + 20} textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">
                    {v}
                  </text>
                </g>
              )),
            )}
            <text x={x0 + 31} y={y0 + 82} textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT_SANS} fontWeight="600">
              {label}
            </text>
          </motion.g>
        );

        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="34" y="30" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Triệt tiêu XOR (a ^ a = 0)' : 'XOR Cancellation (a ^ a = 0)'}
            </text>
            {[
              { txt: '4', fill: C.greenSoft, stroke: C.green },
              { txt: '1', fill: C.elevated, stroke: C.border },
              { txt: '2', fill: C.elevated, stroke: C.border },
              { txt: '1', fill: C.elevated, stroke: C.border },
              { txt: '2', fill: C.elevated, stroke: C.border },
            ].map((tok, i) => (
              <motion.g key={`${tok.txt}-${i}`} {...revealGroup(0.08 + i * 0.06, 4)}>
                <rect x={34 + i * 44} y="62" width="34" height="36" rx="6" fill={tok.fill} stroke={tok.stroke} strokeWidth={i === 0 ? 2 : 1.3} />
                <text x={51 + i * 44} y="85" textAnchor="middle" fill={C.fg} fontSize="14" fontFamily={FONT_MONO} fontWeight="600">
                  {tok.txt}
                </text>
                {i < 4 ? (
                  <text x={73 + i * 44} y="85" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_MONO}>
                    ^
                  </text>
                ) : null}
              </motion.g>
            ))}
            <motion.path d="M 95 100 Q 139 124 183 100" fill="none" stroke={C.red} strokeWidth="1.5" strokeDasharray="3 3" {...drawPath(0.35, 0.35)} />
            <motion.path d="M 139 100 Q 183 136 227 100" fill="none" stroke={C.primary} strokeWidth="1.5" strokeDasharray="3 3" {...drawPath(0.42, 0.35)} />
            <motion.text x="140" y="152" textAnchor="middle" fill={C.greenText} fontSize="12.5" fontFamily={FONT_MONO} fontWeight="700" {...revealGroup(0.55, 2)}>
              = 4 ^ 0 ^ 0 = 4
            </motion.text>
            <text x="140" y="176" textAnchor="middle" fill={C.muted} fontSize="10.5" fontFamily={FONT_SANS}>
              {isVi ? 'O(n) time · O(1) extra space' : 'O(n) time · O(1) extra space'}
            </text>

            <line x1="286" y1="24" x2="286" y2="196" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            <text x="456" y="30" textAnchor="middle" fill={C.muted} fontSize="11.5" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Xoay 90° tại chỗ = Transpose + Reverse' : '90° In-Place = Transpose + Reverse'}
            </text>
            {drawGrid(316, 66, src, isVi ? 'Gốc' : 'Input', undefined, 0.14)}
            <motion.path d="M 384 98 L 414 98" fill="none" stroke={C.primary} strokeWidth="1.8" markerEnd={`url(#${id}-primary)`} {...drawPath(0.34, 0.3)} />
            {drawGrid(422, 66, trn, 'Transpose', C.primarySoft, 0.28)}
            <motion.path d="M 490 98 L 520 98" fill="none" stroke={C.green} strokeWidth="1.8" markerEnd={`url(#${id}-green)`} {...drawPath(0.48, 0.3)} />
            {drawGrid(528, 66, rot, isVi ? 'Reverse hàng' : 'Rev. Rows', C.greenSoft, 0.42)}
          </>
        );
      }
      case 1: {
        // Arrays & Hashing: Complement lookup O(1)
        const nums = [2, 7, 11, 15];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="32" y="34" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Mảng nums (target = 9)' : 'Array nums (target = 9)'}
            </text>
            {nums.map((n, i) => {
              const x = 32 + i * 74;
              const isHit = i === 0 || i === 1;
              return (
                <motion.g key={n} {...revealGroup(i * 0.06)}>
                  <rect
                    x={x}
                    y="48"
                    width="64"
                    height="50"
                    rx="6"
                    fill={i === 1 ? C.primarySoft : i === 0 ? C.greenSoft : C.elevated}
                    stroke={i === 1 ? C.primary : i === 0 ? C.green : C.border}
                    strokeWidth={isHit ? 2 : 1.25}
                  />
                  <text x={x + 32} y="79" textAnchor="middle" fill={C.fg} fontSize="16" fontFamily={FONT_MONO} fontWeight="600">
                    {n}
                  </text>
                  <text x={x + 32} y="116" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_MONO}>
                    i={i}
                  </text>
                </motion.g>
              );
            })}
            <motion.path
              d="M 138 124 C 138 164, 380 164, 412 108"
              fill="none"
              stroke={C.primary}
              strokeWidth="2"
              markerEnd={`url(#${id}-primary)`}
              {...drawPath(0.28, 0.55)}
            />
            <motion.text
              x="275"
              y="172"
              textAnchor="middle"
              fill={C.primary}
              fontSize="12"
              fontFamily={FONT_MONO}
              fontWeight="600"
              {...revealGroup(0.45, 3)}
            >
              need = 9 - 7 = 2
            </motion.text>
            <motion.g {...revealGroup(0.18, 4)}>
              <rect x="380" y="34" width="228" height="128" rx="8" fill={C.elevated} stroke={C.border} strokeWidth="1.25" />
              <text x="400" y="58" fill={C.fg} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
                dict seen (O(1))
              </text>
              <line x1="396" y1="68" x2="592" y2="68" stroke={C.borderSoft} strokeWidth="1" />
              <motion.g {...revealGroup(0.55, 3)}>
                <rect x="400" y="80" width="188" height="36" rx="5" fill={C.greenSoft} stroke={C.green} strokeWidth="1.5" />
                <text x="414" y="103" fill={C.greenText} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">
                  2  →  index 0  ✓
                </text>
              </motion.g>
              <motion.text x="400" y="142" fill={C.muted} fontSize="11" fontFamily={FONT_MONO} {...revealGroup(0.68, 2)}>
                return [0, 1]
              </motion.text>
            </motion.g>
          </>
        );
      }

      case 2: {
        // Two Pointers & Sliding Window
        const chars = ['a', 'b', 'c', 'a', 'd', 'e'];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="32" y="32" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? '1. Hai con trỏ ngược chiều (Sorted / Đối xứng)' : '1. Opposite-end pointers (Sorted / Palindrome)'}
            </text>
            <line x1="56" y1="62" x2="584" y2="62" stroke={C.border} strokeWidth="3" strokeLinecap="round" />
            <motion.g {...revealGroup(0.05, 0)}>
              <circle cx="96" cy="62" r="10" fill={C.primary} />
              <text x="96" y="47" textAnchor="middle" fill={C.primary} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">L →</text>
            </motion.g>
            <motion.g {...revealGroup(0.08, 0)}>
              <circle cx="544" cy="62" r="10" fill={C.green} />
              <text x="544" y="47" textAnchor="middle" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">← R</text>
            </motion.g>
            <motion.path d="M 116 62 L 260 62" stroke={C.primary} strokeWidth="2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.15, 0.45)} />
            <motion.path d="M 524 62 L 380 62" stroke={C.green} strokeWidth="2" markerEnd={`url(#${id}-green)`} {...drawPath(0.18, 0.45)} />

            <text x="32" y="114" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? '2. Sliding Window co giãn (bất biến không trùng ký tự)' : '2. Variable Sliding Window (no duplicates invariant)'}
            </text>
            <motion.rect
              x="122"
              y="128"
              width="234"
              height="58"
              rx="8"
              fill={C.primarySoft}
              stroke={C.primary}
              strokeWidth="2"
              strokeDasharray="6 3"
              initial={prefersReduced ? false : { opacity: 0, x: -48 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.48, delay: 0.34, ease: EASE_OUT_EXPO }}
            />
            {chars.map((ch, idx) => {
              const x = 44 + idx * 78;
              const inWin = idx >= 1 && idx <= 3;
              return (
                <motion.g key={idx} {...revealGroup(0.12 + idx * 0.04)}>
                  <rect
                    x={x + 12}
                    y="136"
                    width="54"
                    height="42"
                    rx="5"
                    fill={inWin ? C.surface : C.elevated}
                    stroke={inWin ? C.primary : C.border}
                    strokeWidth={inWin ? 1.75 : 1}
                  />
                  <text x={x + 39} y="162" textAnchor="middle" fill={C.fg} fontSize="15" fontFamily={FONT_MONO} fontWeight="600">
                    {ch}
                  </text>
                </motion.g>
              );
            })}
            <motion.g {...revealGroup(0.5, 2)}>
              <text x="160" y="205" textAnchor="middle" fill={C.primary} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">l=1</text>
              <text x="316" y="205" textAnchor="middle" fill={C.primary} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">r=3</text>
              <text x="488" y="205" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS}>
                {isVi ? 'pop s[0] để giữ hợp lệ' : 'shrink l when duplicate'}
              </text>
            </motion.g>
          </>
        );
      }

      case 3: {
        // Stack + Binary Search
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="36" y="34" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Monotonic Stack (LIFO)' : 'Monotonic Stack (LIFO)'}
            </text>
            <path d="M 60 56 L 60 184 L 210 184 L 210 56" fill="none" stroke={C.border} strokeWidth="2.5" strokeLinecap="round" />
            {[
              { label: '73° (i=0)', y: 146, active: false },
              { label: '71° (i=2)', y: 108, active: false },
              { label: '75° pop!', y: 70, active: true },
            ].map((item, idx) => (
              <motion.g key={item.label} {...revealGroup(0.08 + idx * 0.12, -10)}>
                <rect
                  x="72"
                  y={item.y}
                  width="126"
                  height="30"
                  rx="5"
                  fill={item.active ? C.yellowSoft : C.elevated}
                  stroke={item.active ? C.yellow : C.border}
                  strokeWidth="1.5"
                />
                <text x="135" y={item.y + 19} textAnchor="middle" fill={item.active ? C.yellowText : C.fg} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">
                  {item.label}
                </text>
              </motion.g>
            ))}

            <text x="278" y="34" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Binary Search (loại 50% mỗi bước)' : 'Binary Search (halve range per step)'}
            </text>
            <motion.g {...revealGroup(0.12, 4)}>
              <rect x="278" y="62" width="326" height="34" rx="6" fill={C.elevated} stroke={C.border} strokeWidth="1.25" />
              <rect x="278" y="62" width="163" height="34" rx="6" fill={C.redSoft} stroke={C.red} strokeWidth="1" opacity="0.7" />
              <text x="359" y="84" textAnchor="middle" fill={C.redText} fontSize="12" fontFamily={FONT_MONO}>False (drop)</text>
              <text x="522" y="84" textAnchor="middle" fill={C.greenText} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">True (keep)</text>
            </motion.g>

            <motion.path d="M 441 96 L 441 120" stroke={C.primary} strokeWidth="1.75" markerEnd={`url(#${id}-primary)`} {...drawPath(0.32, 0.3)} />
            <motion.g {...revealGroup(0.42, 4)}>
              <rect x="441" y="122" width="163" height="34" rx="6" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.75" />
              <text x="522" y="144" textAnchor="middle" fill={C.primary} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">lo .. mid .. hi</text>
              <text x="441" y="182" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_MONO}>O(log n)</text>
            </motion.g>
          </>
        );
      }

      case 4: {
        // Linked List: Dummy + Reverse arrows
        const nodes = [
          { x: 40, label: 'D', sub: 'dummy', style: 'dummy' },
          { x: 185, label: '1', sub: 'prev', style: 'green' },
          { x: 330, label: '2', sub: 'curr', style: 'primary' },
          { x: 475, label: '3', sub: 'nxt', style: 'default' },
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="40" y="34" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Đảo chiều tại chỗ: lưu nxt trước khi bẻ curr.next = prev' : 'In-place reversal: save nxt before flipping curr.next = prev'}
            </text>
            {nodes.map((n, idx) => (
              <motion.g key={n.label} {...revealGroup(idx * 0.06)}>
                <rect
                  x={n.x}
                  y="82"
                  width="82"
                  height="52"
                  rx="8"
                  fill={n.style === 'primary' ? C.primarySoft : n.style === 'green' ? C.greenSoft : C.elevated}
                  stroke={n.style === 'primary' ? C.primary : n.style === 'green' ? C.green : C.border}
                  strokeDasharray={n.style === 'dummy' ? '4 3' : undefined}
                  strokeWidth={n.style === 'default' ? 1.25 : 1.75}
                />
                <text x={n.x + 41} y="114" textAnchor="middle" fill={C.fg} fontSize="15" fontFamily={FONT_MONO} fontWeight="600">
                  {n.label}
                </text>
                <text x={n.x + 41} y="156" textAnchor="middle" fill={n.style === 'primary' ? C.primary : n.style === 'green' ? C.greenText : C.muted} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">
                  {n.sub}
                </text>
              </motion.g>
            ))}
            <line x1="122" y1="108" x2="181" y2="108" stroke={C.border} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${id}-muted)`} />
            <motion.line x1="412" y1="108" x2="471" y2="108" stroke={C.green} strokeWidth="2" markerEnd={`url(#${id}-green)`} {...drawPath(0.24, 0.35)} />
            <motion.text x="441" y="96" textAnchor="middle" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO} fontWeight="600" {...revealGroup(0.32, 2)}>1. save</motion.text>
            <motion.path d="M 330 96 C 300 58, 290 58, 268 94" fill="none" stroke={C.primary} strokeWidth="2.2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.46, 0.45)} />
            <motion.text x="299" y="60" textAnchor="middle" fill={C.primary} fontSize="11" fontFamily={FONT_MONO} fontWeight="600" {...revealGroup(0.56, 2)}>2. flip</motion.text>
            <text x="580" y="114" fill={C.muted} fontSize="12" fontFamily={FONT_MONO}>→ None</text>
            <text x="320" y="196" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_SANS}>
              {isVi ? 'Mẹo Fast/Slow: fast nhảy 2 bước, slow nhảy 1 bước để tìm điểm giữa / chu trình' : 'Fast/Slow tip: fast jumps 2 steps, slow 1 step for midpoint or cycle'}
            </text>
          </>
        );
      }

      case 5: {
        // Trees: DFS vertical vs BFS horizontal levels
        return (
          <>
            <ArrowDefs idPrefix={id} />
            {[
              { y: 34, op: 0.5, label: 'BFS L0', delay: 0.05 },
              { y: 98, op: 0.32, label: 'BFS L1', delay: 0.16 },
              { y: 162, op: 0.2, label: 'BFS L2', delay: 0.27 },
            ].map((lvl) => (
              <motion.g key={lvl.label} {...revealGroup(lvl.delay, 0)}>
                <rect x="64" y={lvl.y} width="512" height="36" rx="6" fill={C.primarySoft} opacity={lvl.op} />
                <text x="76" y={lvl.y + 22} fill={C.primary} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">
                  {lvl.label}
                </text>
              </motion.g>
            ))}

            <motion.line x1="320" y1="52" x2="220" y2="116" stroke={C.green} strokeWidth="2.2" {...drawPath(0.18, 0.3)} />
            <line x1="320" y1="52" x2="420" y2="116" stroke={C.border} strokeWidth="2" />
            <motion.line x1="220" y1="116" x2="170" y2="180" stroke={C.green} strokeWidth="2.2" {...drawPath(0.36, 0.3)} />
            <line x1="420" y1="116" x2="370" y2="180" stroke={C.border} strokeWidth="2" />
            <line x1="420" y1="116" x2="470" y2="180" stroke={C.border} strokeWidth="2" />

            {[
              { x: 320, y: 52, v: '3', dfs: true, delay: 0.08 },
              { x: 220, y: 116, v: '9', dfs: true, delay: 0.22 },
              { x: 420, y: 116, v: '20', dfs: false, delay: 0.24 },
              { x: 170, y: 180, v: '4', dfs: true, delay: 0.38 },
              { x: 370, y: 180, v: '15', dfs: false, delay: 0.4 },
              { x: 470, y: 180, v: '7', dfs: false, delay: 0.42 },
            ].map((node) => (
              <motion.g key={node.v} {...revealGroup(node.delay, 3)}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="19"
                  fill={node.dfs ? C.greenSoft : C.surface}
                  stroke={node.dfs ? C.green : C.primary}
                  strokeWidth="2"
                />
                <text x={node.x} y={node.y + 5} textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">
                  {node.v}
                </text>
              </motion.g>
            ))}
            <text x="562" y="120" textAnchor="end" fill={C.greenText} fontSize="11" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'DFS: sâu trước' : 'DFS: depth first'}
            </text>
          </>
        );
      }

      case 6: {
        // BST range bounds + Trie shared prefix
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="160" y="28" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'BST: kiểm tra biên (lo, hi)' : 'BST: strict bounds (lo, hi)'}
            </text>
            <motion.line x1="160" y1="68" x2="88" y2="136" stroke={C.border} strokeWidth="2" {...drawPath(0.14, 0.3)} />
            <motion.line x1="160" y1="68" x2="232" y2="136" stroke={C.border} strokeWidth="2" {...drawPath(0.14, 0.3)} />
            <motion.g {...revealGroup(0.06)}>
              <circle cx="160" cy="68" r="20" fill={C.primarySoft} stroke={C.primary} strokeWidth="2" />
              <text x="160" y="73" textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">8</text>
              <text x="160" y="102" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT_MONO}>(-∞, +∞)</text>
            </motion.g>
            <motion.g {...revealGroup(0.24)}>
              <circle cx="88" cy="136" r="19" fill={C.greenSoft} stroke={C.green} strokeWidth="1.75" />
              <text x="88" y="141" textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">3</text>
              <text x="88" y="172" textAnchor="middle" fill={C.greenText} fontSize="10" fontFamily={FONT_MONO}>(-∞, 8)</text>
            </motion.g>
            <motion.g {...revealGroup(0.28)}>
              <circle cx="232" cy="136" r="19" fill={C.greenSoft} stroke={C.green} strokeWidth="1.75" />
              <text x="232" y="141" textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">12</text>
              <text x="232" y="172" textAnchor="middle" fill={C.greenText} fontSize="10" fontFamily={FONT_MONO}>(8, +∞)</text>
            </motion.g>

            <line x1="320" y1="24" x2="320" y2="196" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            <text x="480" y="28" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Trie: chung tiền tố "ca"' : 'Trie: shared prefix "ca"'}
            </text>
            <motion.line x1="480" y1="54" x2="480" y2="96" stroke={C.primary} strokeWidth="2" {...drawPath(0.16, 0.25)} />
            <motion.line x1="480" y1="96" x2="480" y2="138" stroke={C.primary} strokeWidth="2" {...drawPath(0.28, 0.25)} />
            <motion.line x1="480" y1="138" x2="424" y2="180" stroke={C.border} strokeWidth="2" {...drawPath(0.4, 0.25)} />
            <motion.line x1="480" y1="138" x2="536" y2="180" stroke={C.border} strokeWidth="2" {...drawPath(0.4, 0.25)} />
            {[
              { x: 480, y: 54, t: '*', end: false, d: 0.08 },
              { x: 480, y: 96, t: 'c', end: false, d: 0.2 },
              { x: 480, y: 138, t: 'a', end: false, d: 0.32 },
              { x: 424, y: 180, t: 't✓', end: true, d: 0.44 },
              { x: 536, y: 180, t: 'r✓', end: true, d: 0.48 },
            ].map((n) => (
              <motion.g key={`${n.x}-${n.y}`} {...revealGroup(n.d, 3)}>
                <circle cx={n.x} cy={n.y} r="17" fill={n.end ? C.greenSoft : C.elevated} stroke={n.end ? C.green : C.primary} strokeWidth="1.75" />
                <text x={n.x} y={n.y + 5} textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">
                  {n.t}
                </text>
              </motion.g>
            ))}
          </>
        );
      }

      case 7: {
        // Min-Heap + Merge Intervals
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="150" y="28" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Min-Heap (h[0] luôn nhỏ nhất)' : 'Min-Heap (min at h[0])'}
            </text>
            <motion.line x1="150" y1="68" x2="90" y2="134" stroke={C.border} strokeWidth="2" {...drawPath(0.14, 0.3)} />
            <motion.line x1="150" y1="68" x2="210" y2="134" stroke={C.border} strokeWidth="2" {...drawPath(0.14, 0.3)} />
            <motion.g {...revealGroup(0.06)}>
              <circle cx="150" cy="68" r="21" fill={C.primarySoft} stroke={C.primary} strokeWidth="2.2" />
              <text x="150" y="73" textAnchor="middle" fill={C.primary} fontSize="14" fontFamily={FONT_MONO} fontWeight="700">2</text>
            </motion.g>
            <motion.g {...revealGroup(0.2)}>
              <circle cx="90" cy="134" r="19" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="90" y="139" textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO}>5</text>
              <circle cx="210" cy="134" r="19" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="210" y="139" textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO}>8</text>
            </motion.g>
            <text x="150" y="182" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_MONO}>peek O(1) · push/pop O(log n)</text>

            <line x1="304" y1="24" x2="304" y2="196" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            <text x="470" y="28" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Sort theo start → Gộp đoạn' : 'Sort by start → Merge'}
            </text>
            <motion.g {...revealGroup(0.12)}>
              <rect x="336" y="58" width="90" height="24" rx="5" fill={C.primarySoft} stroke={C.primary} strokeWidth="1.5" />
              <text x="381" y="74" textAnchor="middle" fill={C.fg} fontSize="11" fontFamily={FONT_MONO}>[1, 3]</text>
            </motion.g>
            <motion.g {...revealGroup(0.2)}>
              <rect x="384" y="90" width="128" height="24" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.5" />
              <text x="448" y="106" textAnchor="middle" fill={C.yellowText} fontSize="11" fontFamily={FONT_MONO}>[2, 6]</text>
              <rect x="536" y="90" width="70" height="24" rx="5" fill={C.elevated} stroke={C.border} strokeWidth="1.25" />
              <text x="571" y="106" textAnchor="middle" fill={C.fg} fontSize="11" fontFamily={FONT_MONO}>[8, 10]</text>
            </motion.g>
            <motion.path d="M 424 122 L 424 142" stroke={C.green} strokeWidth="2" markerEnd={`url(#${id}-green)`} {...drawPath(0.32, 0.25)} />
            <motion.g {...revealGroup(0.42)}>
              <rect x="336" y="148" width="176" height="28" rx="6" fill={C.greenSoft} stroke={C.green} strokeWidth="2" />
              <text x="424" y="167" textAnchor="middle" fill={C.greenText} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">merged: [1, 6]</text>
              <rect x="536" y="148" width="70" height="28" rx="6" fill={C.elevated} stroke={C.border} strokeWidth="1.5" />
              <text x="571" y="167" textAnchor="middle" fill={C.fg} fontSize="11" fontFamily={FONT_MONO}>[8, 10]</text>
            </motion.g>
          </>
        );
      }

      case 8: {
        // Backtracking decision tree
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <motion.line x1="320" y1="48" x2="180" y2="108" stroke={C.primary} strokeWidth="2" {...drawPath(0.12, 0.3)} />
            <motion.line x1="320" y1="48" x2="460" y2="108" stroke={C.border} strokeWidth="1.75" {...drawPath(0.14, 0.3)} />
            <motion.line x1="180" y1="108" x2="106" y2="170" stroke={C.green} strokeWidth="2" {...drawPath(0.3, 0.3)} />
            <motion.line x1="180" y1="108" x2="254" y2="170" stroke={C.green} strokeWidth="2" {...drawPath(0.32, 0.3)} />
            <motion.line x1="460" y1="108" x2="386" y2="170" stroke={C.border} strokeWidth="1.75" {...drawPath(0.34, 0.3)} />
            <motion.line x1="460" y1="108" x2="534" y2="170" stroke={C.red} strokeWidth="1.5" strokeDasharray="4 3" {...revealGroup(0.36, 0)} />

            <text x="232" y="74" fill={C.primary} fontSize="11" fontFamily={FONT_MONO}>+1</text>
            <text x="410" y="74" fill={C.muted} fontSize="11" fontFamily={FONT_MONO}>skip 1</text>
            <text x="128" y="140" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO}>+2</text>
            <text x="236" y="140" fill={C.muted} fontSize="11" fontFamily={FONT_MONO}>pop</text>

            {[
              { x: 320, y: 48, t: '[]', fill: C.elevated, stroke: C.border, d: 0.05 },
              { x: 180, y: 108, t: '[1]', fill: C.primarySoft, stroke: C.primary, d: 0.2 },
              { x: 460, y: 108, t: '[]', fill: C.elevated, stroke: C.border, d: 0.24 },
              { x: 106, y: 170, t: '[1,2]', fill: C.greenSoft, stroke: C.green, d: 0.38 },
              { x: 254, y: 170, t: '[1]', fill: C.greenSoft, stroke: C.green, d: 0.42 },
              { x: 386, y: 170, t: '[2]', fill: C.greenSoft, stroke: C.green, d: 0.46 },
              { x: 534, y: 170, t: 'prune', fill: C.redSoft, stroke: C.red, d: 0.5 },
            ].map((n) => (
              <motion.g key={`${n.x}-${n.y}`} {...revealGroup(n.d, 3)}>
                <rect x={n.x - 32} y={n.y - 17} width="64" height="34" rx="6" fill={n.fill} stroke={n.stroke} strokeWidth="1.75" />
                <text x={n.x} y={n.y + 5} textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">
                  {n.t}
                </text>
              </motion.g>
            ))}
            <text x="320" y="208" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_MONO}>
              Choose (append) → Explore (dfs) → Unchoose (pop)
            </text>
          </>
        );
      }

      case 9: {
        // 4x4 Island Grid & 4-dir BFS
        const grid = [
          [1, 1, 0, 0],
          [1, 0, 0, 1],
          [0, 0, 1, 1],
          [0, 0, 0, 0],
        ];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="150" y="26" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Ma trận 4×4 (2 đảo)' : '4×4 Grid (2 islands)'}
            </text>
            {grid.map((row, r) =>
              row.map((val, c) => {
                const x = 66 + c * 42;
                const y = 38 + r * 40;
                const island1 = r <= 1 && c <= 1 && val === 1;
                const island2 = val === 1 && !island1;
                return (
                  <motion.g key={`${r}-${c}`} {...revealGroup((r + c) * 0.045, 2)}>
                    <rect
                      x={x}
                      y={y}
                      width="38"
                      height="36"
                      rx="5"
                      fill={island1 ? C.primarySoft : island2 ? C.greenSoft : C.elevated}
                      stroke={island1 ? C.primary : island2 ? C.green : C.borderSoft}
                      strokeWidth={val === 1 ? 1.75 : 1}
                    />
                    <text x={x + 19} y={y + 23} textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">
                      {val}
                    </text>
                  </motion.g>
                );
              }),
            )}
            <text x="456" y="42" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? '4 hướng lan BFS/DFS' : '4-direction BFS/DFS moves'}
            </text>
            <motion.g {...revealGroup(0.18, 0)}>
              <rect x="434" y="96" width="44" height="36" rx="6" fill={C.primarySoft} stroke={C.primary} strokeWidth="2" />
              <text x="456" y="119" textAnchor="middle" fill={C.fg} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">r,c</text>
            </motion.g>
            <motion.line x1="456" y1="96" x2="456" y2="68" stroke={C.primary} strokeWidth="2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.3, 0.25)} />
            <motion.line x1="456" y1="132" x2="456" y2="160" stroke={C.primary} strokeWidth="2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.34, 0.25)} />
            <motion.line x1="434" y1="114" x2="394" y2="114" stroke={C.primary} strokeWidth="2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.38, 0.25)} />
            <motion.line x1="478" y1="114" x2="518" y2="114" stroke={C.primary} strokeWidth="2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.42, 0.25)} />
            <text x="456" y="186" textAnchor="middle" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">
              {isVi ? 'visited.add() ngay khi push!' : 'visited.add() ON enqueue!'}
            </text>
          </>
        );
      }

      case 10: {
        // Kahn Topo + Dijkstra
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="155" y="28" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? "Kahn's Topo (indegree=0)" : "Kahn's Topo (indegree=0)"}
            </text>
            <motion.line x1="94" y1="98" x2="150" y2="98" stroke={C.primary} strokeWidth="2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.18, 0.3)} />
            <motion.line x1="192" y1="98" x2="246" y2="98" stroke={C.primary} strokeWidth="2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.32, 0.3)} />
            {[
              { x: 74, label: 'A', deg: 'in:0', ready: true, d: 0.06 },
              { x: 171, label: 'B', deg: 'in:1', ready: false, d: 0.22 },
              { x: 268, label: 'C', deg: 'in:1', ready: false, d: 0.36 },
            ].map((n) => (
              <motion.g key={n.label} {...revealGroup(n.d, 3)}>
                <circle cx={n.x} cy="98" r="20" fill={n.ready ? C.greenSoft : C.elevated} stroke={n.ready ? C.green : C.border} strokeWidth="2" />
                <text x={n.x} y="103" textAnchor="middle" fill={C.fg} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">{n.label}</text>
                <text x={n.x} y="138" textAnchor="middle" fill={n.ready ? C.greenText : C.muted} fontSize="11" fontFamily={FONT_MONO}>{n.deg}</text>
              </motion.g>
            ))}

            <line x1="320" y1="24" x2="320" y2="196" stroke={C.borderSoft} strokeWidth="1" strokeDasharray="4 4" />

            <text x="480" y="28" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Dijkstra (chọn dist nhỏ nhất)' : 'Dijkstra (min weighted path)'}
            </text>
            <line x1="382" y1="112" x2="564" y2="70" stroke={C.border} strokeWidth="1.5" strokeDasharray="4 3" markerEnd={`url(#${id}-muted)`} />
            <text x="464" y="76" fill={C.muted} fontSize="11" fontFamily={FONT_MONO}>w=4</text>
            <motion.line x1="382" y1="112" x2="452" y2="152" stroke={C.green} strokeWidth="2.2" markerEnd={`url(#${id}-green)`} {...drawPath(0.24, 0.35)} />
            <text x="404" y="148" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">w=1</text>
            <motion.line x1="490" y1="152" x2="566" y2="82" stroke={C.green} strokeWidth="2.2" markerEnd={`url(#${id}-green)`} {...drawPath(0.42, 0.35)} />
            <text x="546" y="132" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">w=2</text>

            <motion.g {...revealGroup(0.12)}>
              <circle cx="364" cy="112" r="18" fill={C.primarySoft} stroke={C.primary} strokeWidth="2" />
              <text x="364" y="117" textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">0</text>
            </motion.g>
            <motion.g {...revealGroup(0.32)}>
              <circle cx="472" cy="158" r="18" fill={C.greenSoft} stroke={C.green} strokeWidth="2" />
              <text x="472" y="163" textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">2</text>
            </motion.g>
            <motion.g {...revealGroup(0.48)}>
              <circle cx="580" cy="68" r="18" fill={C.greenSoft} stroke={C.green} strokeWidth="2" />
              <text x="580" y="73" textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">1</text>
              <text x="480" y="198" textAnchor="middle" fill={C.greenText} fontSize="11" fontFamily={FONT_MONO}>dist[1] = min(4, 1+2) = 3</text>
            </motion.g>
          </>
        );
      }

      case 11: {
        // DP overlapping subproblems -> dp[] table
        const dpVals = ['0', '2', '7', '11', '11', '12'];
        return (
          <>
            <ArrowDefs idPrefix={id} />
            <text x="150" y="28" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Đệ quy thuần (lặp f(3))' : 'Naive recursion (repeats f(3))'}
            </text>
            <line x1="150" y1="58" x2="94" y2="108" stroke={C.border} strokeWidth="1.75" />
            <line x1="150" y1="58" x2="206" y2="108" stroke={C.border} strokeWidth="1.75" />
            <line x1="94" y1="108" x2="94" y2="160" stroke={C.yellow} strokeWidth="1.75" />
            <motion.g {...revealGroup(0.05)}>
              <rect x="122" y="42" width="56" height="28" rx="5" fill={C.elevated} stroke={C.border} />
              <text x="150" y="61" textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO}>f(5)</text>
              <rect x="66" y="96" width="56" height="28" rx="5" fill={C.elevated} stroke={C.border} />
              <text x="94" y="115" textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_MONO}>f(4)</text>
              <rect x="178" y="96" width="56" height="28" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.75" />
              <text x="206" y="115" textAnchor="middle" fill={C.yellowText} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">f(3)</text>
              <rect x="66" y="148" width="56" height="28" rx="5" fill={C.yellowSoft} stroke={C.yellow} strokeWidth="1.75" />
              <text x="94" y="167" textAnchor="middle" fill={C.yellowText} fontSize="12" fontFamily={FONT_MONO} fontWeight="600">f(3)</text>
            </motion.g>

            <motion.path d="M 262 110 L 310 110" stroke={C.primary} strokeWidth="2.2" markerEnd={`url(#${id}-primary)`} {...drawPath(0.2, 0.3)} />
            <text x="286" y="96" textAnchor="middle" fill={C.primary} fontSize="10" fontFamily={FONT_MONO}>@cache</text>

            <text x="468" y="66" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Bảng dp[] tính đúng 1 lần — O(n)' : 'dp[] computed once — O(n)'}
            </text>
            {dpVals.map((val, idx) => {
              const x = 328 + idx * 47;
              const isLast = idx === dpVals.length - 1;
              return (
                <motion.g key={idx} {...revealGroup(0.28 + idx * 0.07, 4)}>
                  <rect
                    x={x}
                    y="88"
                    width="43"
                    height="46"
                    rx="5"
                    fill={isLast ? C.greenSoft : C.primarySoft}
                    stroke={isLast ? C.green : C.primary}
                    strokeWidth={isLast ? 2 : 1.25}
                  />
                  <text x={x + 21.5} y="117" textAnchor="middle" fill={isLast ? C.greenText : C.fg} fontSize="13" fontFamily={FONT_MONO} fontWeight="600">
                    {val}
                  </text>
                  <text x={x + 21.5} y="152" textAnchor="middle" fill={C.muted} fontSize="10" fontFamily={FONT_MONO}>
                    dp[{idx}]
                  </text>
                </motion.g>
              );
            })}
          </>
        );
      }

      default: {
        // Week 12: 35-minute 5-stage interview timeline
        const stages = [
          { x: 28, w: 96, time: '0–5m', label: isVi ? 'Hỏi rõ đề' : 'Clarify', color: C.elevated, stroke: C.border },
          { x: 132, w: 108, time: '5–10m', label: isVi ? 'Brute + Pattern' : 'Pattern ID', color: C.primarySoft, stroke: C.primary },
          { x: 248, w: 158, time: '10–25m', label: isVi ? 'Code Python sạch' : 'Clean Python', color: C.primarySoft, stroke: C.primary },
          { x: 414, w: 112, time: '25–32m', label: 'Dry-Run', color: C.yellowSoft, stroke: C.yellow },
          { x: 534, w: 78, time: '32–35m', label: 'Big-O', color: C.greenSoft, stroke: C.green },
        ];
        return (
          <>
            <text x="320" y="42" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
              {isVi ? 'Nhịp phân bổ chuẩn 35 phút phỏng vấn Medium' : 'Standard 35-minute Medium interview pacing'}
            </text>
            {stages.map((st, idx) => (
              <motion.g key={st.time} {...revealGroup(0.08 + idx * 0.08, 4)}>
                <rect x={st.x} y="76" width={st.w} height="74" rx="8" fill={st.color} stroke={st.stroke} strokeWidth="1.75" />
                <text x={st.x + st.w / 2} y="106" textAnchor="middle" fill={C.muted} fontSize="11" fontFamily={FONT_MONO} fontWeight="600">
                  {st.time}
                </text>
                <text x={st.x + st.w / 2} y="130" textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_SANS} fontWeight="600">
                  {st.label}
                </text>
                {idx < stages.length - 1 ? (
                  <text x={st.x + st.w + 4} y="118" textAnchor="middle" fill={C.muted} fontSize="12" fontFamily={FONT_MONO}>›</text>
                ) : null}
              </motion.g>
            ))}
            <text x="320" y="184" textAnchor="middle" fill={C.fg} fontSize="12" fontFamily={FONT_SANS}>
              {isVi ? 'Luôn nói to quá trình suy nghĩ — ưu tiên dọn sạch toàn bộ bài Đỏ trước ngày thi' : 'Narrate trade-offs aloud — clear every Red-queue item before interview day'}
            </text>
          </>
        );
      }
    }
  };

  return (
    <div className="relative w-full">
      <svg
        key={`${String(sceneKey)}-${replayKey}`}
        viewBox="0 0 640 220"
        className="h-auto w-full rounded-md border border-border bg-background"
        role="img"
        aria-labelledby={`${id}-title ${id}-desc`}
      >
        <title id={`${id}-title`}>
          {isVi ? `Sơ đồ minh họa Tuần ${week}` : `Week ${week} visual schematic`}
        </title>
        <desc id={`${id}-desc`}>
          {isVi
            ? `Sơ đồ trực quan hóa cấu trúc và thuật toán cốt lõi của Tuần ${week}`
            : `Visual diagram illustrating the core data structure and algorithm for Week ${week}`}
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
