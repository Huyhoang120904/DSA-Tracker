import * as fs from 'node:fs';
import * as path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const PRIMITIVES_CSS = path.join(SRC_DIR, 'styles', 'tokens', 'primitives.css');
const SEMANTIC_CSS = path.join(SRC_DIR, 'styles', 'tokens', 'semantic.css');
const DIST_ASSETS_DIR = path.join(ROOT, 'dist', 'assets');
const CHECK_DIST_REQUIRED = process.argv.includes('--check-dist');

interface Violation {
  gate: string;
  location: string;
  message: string;
}

const violations: Violation[] = [];

function toPosixRelative(filePath: string): string {
  return path.relative(ROOT, filePath).split(path.sep).join('/');
}

function walkFiles(dir: string, exts: ReadonlySet<string>): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile() && exts.has(path.extname(entry.name))) {
        out.push(full);
      }
    }
  }
  return out.sort();
}

/**
 * Replaces JS/TS line & block comments with spaces while keeping line breaks and string literals intact.
 */
function stripCommentsPreservingLines(source: string): string {
  let out = '';
  let i = 0;
  const len = source.length;
  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // String literals: single, double, template
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      out += ch;
      i++;
      while (i < len) {
        const c = source[i];
        out += c;
        if (c === '\\' && i + 1 < len) {
          i++;
          out += source[i];
        } else if (c === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    // Line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') i++;
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
      continue;
    }

    out += ch;
    i++;
  }
  return out;
}

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function parseCssBlockVars(css: string, selector: ':root' | '.dark'): Record<string, string> {
  const cleaned = stripCssComments(css);
  const vars: Record<string, string> = {};
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blockRe = new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{([^}]*)\\}`, 'g');
  let match: RegExpExecArray | null;
  while ((match = blockRe.exec(cleaned)) !== null) {
    const body = match[1];
    const declRe = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
    let decl: RegExpExecArray | null;
    while ((decl = declRe.exec(body)) !== null) {
      vars[decl[1].trim()] = decl[2].trim();
    }
  }
  return vars;
}

function resolveCssVar(
  name: string,
  map: Readonly<Record<string, string>>,
  seen = new Set<string>(),
): string | null {
  if (seen.has(name)) return null;
  const raw = map[name];
  if (!raw) return null;
  const varMatch = /^var\(\s*(--[a-zA-Z0-9-]+)\s*\)$/.exec(raw);
  if (varMatch) {
    seen.add(name);
    return resolveCssVar(varMatch[1], map, seen);
  }
  return raw;
}

function hslToRgb(h: number, sPct: number, lPct: number): [number, number, number] {
  const hNorm = ((h % 360) + 360) % 360;
  const s = Math.min(1, Math.max(0, sPct / 100));
  const l = Math.min(1, Math.max(0, lPct / 100));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1));
  const m = l - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hNorm < 60) [r1, g1, b1] = [c, x, 0];
  else if (hNorm < 120) [r1, g1, b1] = [x, c, 0];
  else if (hNorm < 180) [r1, g1, b1] = [0, c, x];
  else if (hNorm < 240) [r1, g1, b1] = [0, x, c];
  else if (hNorm < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];

  return [r1 + m, g1 + m, b1 + m];
}

function parseColorValue(value: string): [number, number, number] | null {
  const hslChannels = /^(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/.exec(value);
  if (hslChannels) {
    return hslToRgb(Number(hslChannels[1]), Number(hslChannels[2]), Number(hslChannels[3]));
  }
  const hslFn =
    /^hsla?\(\s*(-?\d+(?:\.\d+)?)\s*,?\s+(\d+(?:\.\d+)?)%\s*,?\s+(\d+(?:\.\d+)?)%/.exec(value);
  if (hslFn) {
    return hslToRgb(Number(hslFn[1]), Number(hslFn[2]), Number(hslFn[3]));
  }
  const hex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(value);
  if (hex) {
    const raw = hex[1];
    const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
    return [
      parseInt(full.slice(0, 2), 16) / 255,
      parseInt(full.slice(2, 4), 16) / 255,
      parseInt(full.slice(4, 6), 16) / 255,
    ];
  }
  return null;
}

function linearizeChannel(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map(linearizeChannel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: [number, number, number], bg: [number, number, number]): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// ---------------------------------------------------------------------------
// Gate 1: No raw color literals in UI source files
// ---------------------------------------------------------------------------
function checkRawColors(): number {
  const uiExts = new Set(['.ts', '.tsx']);
  const targets = [
    ...walkFiles(path.join(SRC_DIR, 'components'), uiExts),
    ...walkFiles(path.join(SRC_DIR, 'pages'), uiExts),
  ];
  const appFile = path.join(SRC_DIR, 'App.tsx');
  if (fs.existsSync(appFile)) targets.push(appFile);

  const patterns: { label: string; re: RegExp }[] = [
    { label: 'hex color (6/8-digit)', re: /(?<![a-zA-Z0-9_&/])#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g },
    { label: 'hex color (arbitrary class)', re: /\[#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\]/g },
    { label: 'hex color (quoted)', re: /['"]#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})['"]/g },
    { label: 'hex color (CSS prop)', re: /:\s*#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g },
    { label: 'rgb()/rgba() literal', re: /\brgba?\s*\(\s*\d/g },
    { label: 'numeric hsl()/hsla() literal', re: /\bhsla?\s*\(\s*\d/g },
  ];

  for (const file of targets) {
    const content = stripCommentsPreservingLines(fs.readFileSync(file, 'utf8'));
    const lines = content.split(/\r?\n/);
    const rel = toPosixRelative(file);
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const reported = new Set<string>();
      for (const { label, re } of patterns) {
        re.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = re.exec(line)) !== null) {
          const hit = `${m.index}:${m[0]}`;
          if (reported.has(hit)) continue;
          reported.add(hit);
          violations.push({
            gate: 'raw-colors',
            location: `${rel}:${idx + 1}`,
            message: `Found ${label} \`${m[0]}\` — use semantic design tokens instead.`,
          });
        }
      }
    }
  }

  return targets.length;
}

// ---------------------------------------------------------------------------
// Gate 2: No static imports of track content outside allowed files
// ---------------------------------------------------------------------------
function checkStaticTrackImports(): number {
  const files = walkFiles(SRC_DIR, new Set(['.ts', '.tsx']));
  const dsaContentRoot = path.resolve(SRC_DIR, 'content', 'tracks', 'dsa');
  const dsaTrackFile = path.resolve(SRC_DIR, 'tracks', 'dsa.ts');
  const dsaTrackBase = path.resolve(SRC_DIR, 'tracks', 'dsa');
  const sysdesignContentRoot = path.resolve(SRC_DIR, 'content', 'tracks', 'sysdesign');
  const sysdesignTrackFile = path.resolve(SRC_DIR, 'tracks', 'systemDesign.ts');
  const sysdesignTrackBase = path.resolve(SRC_DIR, 'tracks', 'systemDesign');
  const devopsContentRoot = path.resolve(SRC_DIR, 'content', 'tracks', 'devops');
  const devopsTrackFile = path.resolve(SRC_DIR, 'tracks', 'devops.ts');
  const devopsTrackBase = path.resolve(SRC_DIR, 'tracks', 'devops');
  const testsRoot = path.resolve(SRC_DIR, 'lib', '__tests__');

  const staticImportRe =
    /(?:^|[\n;])\s*(?:import|export)\s+(?!type\b)(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  const requireRe = /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g;

  const isForbiddenSpecifier = (specifier: string, fromFile: string): boolean => {
    if (
      specifier === '@/content/tracks/dsa' ||
      specifier.startsWith('@/content/tracks/dsa/') ||
      specifier === '@/tracks/dsa' ||
      specifier.startsWith('@/tracks/dsa/') ||
      specifier === '@/content/tracks/sysdesign' ||
      specifier.startsWith('@/content/tracks/sysdesign/') ||
      specifier === '@/tracks/systemDesign' ||
      specifier.startsWith('@/tracks/systemDesign/') ||
      specifier === '@/content/tracks/devops' ||
      specifier.startsWith('@/content/tracks/devops/') ||
      specifier === '@/tracks/devops' ||
      specifier.startsWith('@/tracks/devops/')
    ) {
      return true;
    }
    if (specifier.startsWith('.')) {
      const resolved = path.resolve(path.dirname(fromFile), specifier);
      return (
        resolved === dsaContentRoot ||
        resolved.startsWith(dsaContentRoot + path.sep) ||
        resolved === dsaTrackFile ||
        resolved === dsaTrackBase ||
        resolved === sysdesignContentRoot ||
        resolved.startsWith(sysdesignContentRoot + path.sep) ||
        resolved === sysdesignTrackFile ||
        resolved === sysdesignTrackBase ||
        resolved === devopsContentRoot ||
        resolved.startsWith(devopsContentRoot + path.sep) ||
        resolved === devopsTrackFile ||
        resolved === devopsTrackBase
      );
    }
    return false;
  };

  let scanned = 0;
  for (const file of files) {
    const resolvedFile = path.resolve(file);
    const isAllowed =
      resolvedFile === dsaTrackFile ||
      resolvedFile === dsaContentRoot ||
      resolvedFile.startsWith(dsaContentRoot + path.sep) ||
      resolvedFile === sysdesignTrackFile ||
      resolvedFile === sysdesignContentRoot ||
      resolvedFile.startsWith(sysdesignContentRoot + path.sep) ||
      resolvedFile === devopsTrackFile ||
      resolvedFile === devopsContentRoot ||
      resolvedFile.startsWith(devopsContentRoot + path.sep) ||
      resolvedFile.startsWith(testsRoot + path.sep);
    if (isAllowed) continue;

    scanned++;
    const content = stripCommentsPreservingLines(fs.readFileSync(file, 'utf8'));
    const rel = toPosixRelative(file);

    for (const re of [staticImportRe, requireRe]) {
      re.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(content)) !== null) {
        const specifier = m[1];
        if (!isForbiddenSpecifier(specifier, resolvedFile)) continue;
        const lineNum = content.slice(0, m.index + m[0].search(/\S/)).split('\n').length;
        violations.push({
          gate: 'static-track-import',
          location: `${rel}:${lineNum}`,
          message: `Forbidden static import \`${specifier}\` — use lazy loadTrack() / TrackContext instead.`,
        });
      }
    }
  }

  return scanned;
}

// ---------------------------------------------------------------------------
// Gate 3: WCAG AA contrast check (>= 4.5:1) on semantic light & dark token pairs
// ---------------------------------------------------------------------------
function checkTokenContrast(): number {
  const primitivesCss = fs.readFileSync(PRIMITIVES_CSS, 'utf8');
  const semanticCss = fs.readFileSync(SEMANTIC_CSS, 'utf8');

  const primitives = parseCssBlockVars(primitivesCss, ':root');
  const lightVars: Record<string, string> = {
    ...primitives,
    ...parseCssBlockVars(semanticCss, ':root'),
  };
  const darkVars: Record<string, string> = {
    ...lightVars,
    ...parseCssBlockVars(semanticCss, '.dark'),
  };

  const pairs: readonly [string, string][] = [
    ['--foreground', '--background'],
    ['--foreground', '--surface'],
    ['--muted-foreground', '--background'],
    ['--muted-foreground', '--surface'],
    ['--primary-foreground', '--primary'],
    ['--destructive-foreground', '--destructive'],
    ['--rail-foreground', '--rail'],
    ['--rail-muted', '--rail'],
    ['--status-green-text', '--status-green-soft'],
    ['--status-green-text', '--surface'],
    ['--status-yellow-text', '--status-yellow-soft'],
    ['--status-yellow-text', '--surface'],
    ['--status-red-text', '--status-red-soft'],
    ['--status-red-text', '--surface'],
  ];

  const MIN_RATIO = 4.5;
  let checked = 0;

  for (const [mode, vars] of [
    ['light', lightVars],
    ['dark', darkVars],
  ] as const) {
    for (const [fgToken, bgToken] of pairs) {
      checked++;
      const fgRaw = resolveCssVar(fgToken, vars);
      const bgRaw = resolveCssVar(bgToken, vars);
      if (!fgRaw || !bgRaw) {
        violations.push({
          gate: 'wcag-contrast',
          location: `src/styles/tokens/semantic.css (${mode})`,
          message: `Unresolved token pair ${fgToken} (${fgRaw ?? 'missing'}) on ${bgToken} (${bgRaw ?? 'missing'}).`,
        });
        continue;
      }
      const fgRgb = parseColorValue(fgRaw);
      const bgRgb = parseColorValue(bgRaw);
      if (!fgRgb || !bgRgb) {
        violations.push({
          gate: 'wcag-contrast',
          location: `src/styles/tokens/semantic.css (${mode})`,
          message: `Unparseable color pair ${fgToken} (${fgRaw}) on ${bgToken} (${bgRaw}).`,
        });
        continue;
      }
      const ratio = contrastRatio(fgRgb, bgRgb);
      if (ratio < MIN_RATIO) {
        violations.push({
          gate: 'wcag-contrast',
          location: `src/styles/tokens/semantic.css (${mode})`,
          message: `${fgToken} on ${bgToken} is ${ratio.toFixed(2)}:1 (requires >= ${MIN_RATIO}:1).`,
        });
      }
    }
  }

  return checked;
}

// ---------------------------------------------------------------------------
// Gate 4: Lazy chunk verification (dsa/systemDesign/devops split from index-*.js < 500 KB)
// ---------------------------------------------------------------------------
function checkDistChunks(): string {
  if (!fs.existsSync(DIST_ASSETS_DIR)) {
    if (CHECK_DIST_REQUIRED) {
      violations.push({
        gate: 'chunk-split',
        location: 'dist/assets',
        message: 'dist/assets does not exist — run `bun run build` before `--check-dist`.',
      });
      return 'missing (failed)';
    }
    return 'skipped (no dist/assets)';
  }

  const assets = fs.readdirSync(DIST_ASSETS_DIR);
  const dsaChunks = assets.filter((f) => /^dsa-.*\.js$/.test(f));
  const sdChunks = assets.filter((f) => /^systemDesign-.*\.js$/.test(f));
  const devopsChunks = assets.filter((f) => /^devops-.*\.js$/.test(f));
  const indexChunks = assets.filter((f) => /^index-.*\.js$/.test(f));

  if (indexChunks.length === 0) {
    violations.push({
      gate: 'chunk-split',
      location: 'dist/assets',
      message: 'No index-*.js entry chunk found in dist/assets.',
    });
    return 'missing index chunk';
  }

  const maxIndexBytes = 500 * 1024;
  const indexReport: string[] = [];
  for (const idxName of indexChunks) {
    const idxSizeBytes = fs.statSync(path.join(DIST_ASSETS_DIR, idxName)).size;
    indexReport.push(`${idxName} (${(idxSizeBytes / 1024).toFixed(1)} KB)`);
    if (idxSizeBytes >= maxIndexBytes) {
      violations.push({
        gate: 'chunk-split',
        location: `dist/assets/${idxName}`,
        message: `Entry chunk is ${(idxSizeBytes / 1024).toFixed(1)} KB (must stay < 500.0 KB).`,
      });
    }
  }

  const trackChunkDefs = [
    { label: 'dsa', chunks: dsaChunks, sentinel: '"w1-two-sum"' },
    { label: 'systemDesign', chunks: sdChunks, sentinel: '"sd-w1-' },
    { label: 'devops', chunks: devopsChunks, sentinel: '"devops-w1-' },
  ];
  const splitReport: string[] = [];

  for (const def of trackChunkDefs) {
    if (def.chunks.length === 0) {
      violations.push({
        gate: 'chunk-split',
        location: 'dist/assets',
        message: `No separate ${def.label}-*.js chunk found — track data may have been inlined.`,
      });
      continue;
    }

    const chunkName = def.chunks[0];
    const sizeBytes = fs.statSync(path.join(DIST_ASSETS_DIR, chunkName)).size;
    splitReport.push(`${chunkName} (${(sizeBytes / 1024).toFixed(1)} KB)`);
    if (sizeBytes < 100 * 1024) {
      violations.push({
        gate: 'chunk-split',
        location: `dist/assets/${chunkName}`,
        message: `Expected lazy chunk > 100 KB, got ${(sizeBytes / 1024).toFixed(1)} KB.`,
      });
    }

    const staticRef = new RegExp(
      `(?:from\\s*|\\bimport\\s+)['"]\\./${chunkName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`,
    );
    for (const idxName of indexChunks) {
      const code = fs.readFileSync(path.join(DIST_ASSETS_DIR, idxName), 'utf8');
      if (staticRef.test(code)) {
        violations.push({
          gate: 'chunk-split',
          location: `dist/assets/${idxName}`,
          message: `Entry chunk statically imports ${chunkName}; keep it strictly lazy via dynamic import().`,
        });
      }
      if (code.includes(def.sentinel)) {
        violations.push({
          gate: 'chunk-split',
          location: `dist/assets/${idxName}`,
          message: `Detected ${def.label} content sentinel (${def.sentinel}) inlined inside entry bundle.`,
        });
      }
    }
  }

  return `${splitReport.join(', ')} split from ${indexReport.join(', ')}`;
}

// ---------------------------------------------------------------------------
// Execute all gates
// ---------------------------------------------------------------------------
const colorFiles = checkRawColors();
const importFiles = checkStaticTrackImports();
const contrastPairs = checkTokenContrast();
const chunkSummary = checkDistChunks();

console.log(
  `[hygiene] raw-colors: scanned ${colorFiles} UI files | static-track-imports: scanned ${importFiles} files | wcag-contrast: checked ${contrastPairs} pairs | chunk-split: ${chunkSummary}`,
);

if (violations.length > 0) {
  console.error(`[hygiene] FAILED with ${violations.length} violation(s):`);
  for (const v of violations) {
    console.error(`  [${v.gate}] ${v.location}: ${v.message}`);
  }
  process.exit(1);
}

console.log('[hygiene] PASSED (0 violations)');
