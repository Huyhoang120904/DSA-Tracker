import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const TEST_DIR = dirname(fileURLToPath(import.meta.url));
const PRIMITIVES_CSS = readFileSync(
  resolve(TEST_DIR, '../../styles/tokens/primitives.css'),
  'utf8',
);
const SEMANTIC_CSS = readFileSync(
  resolve(TEST_DIR, '../../styles/tokens/semantic.css'),
  'utf8',
);

const WCAG_AA_NORMAL_TEXT = 4.5;

const TOKEN_PAIRS: ReadonlyArray<readonly [fg: string, bg: string]> = [
  ['--foreground', '--background'],
  ['--foreground', '--surface'],
  ['--muted-foreground', '--background'],
  ['--muted-foreground', '--surface'],
  ['--status-green-text', '--status-green-soft'],
  ['--status-green-text', '--surface'],
  ['--status-yellow-text', '--status-yellow-soft'],
  ['--status-yellow-text', '--surface'],
  ['--status-red-text', '--status-red-soft'],
  ['--status-red-text', '--surface'],
  ['--primary-foreground', '--primary'],
  ['--destructive-foreground', '--destructive'],
];

function parseBlockVars(css: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blockPattern = new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([\\s\\S]*?)\\}`, 'g');
  const vars: Record<string, string> = {};
  let match: RegExpExecArray | null;

  while ((match = blockPattern.exec(css)) !== null) {
    const body = match[1].replace(/\/\*[\s\S]*?\*\//g, '');
    for (const declaration of body.split(/;|\r?\n/)) {
      const pair = declaration.match(/^\s*(--[a-z0-9-]+)\s*:\s*(.+?)\s*$/i);
      if (pair) {
        vars[pair[1]] = pair[2].trim();
      }
    }
  }

  return vars;
}

function resolveVar(
  name: string,
  themeVars: Record<string, string>,
  primitiveVars: Record<string, string>,
): string {
  const seen = new Set<string>();
  let value = themeVars[name] ?? primitiveVars[name];

  while (value && value.startsWith('var(')) {
    const next = value.slice(4, -1).trim();
    if (seen.has(next)) {
      throw new Error(`Circular CSS variable reference while resolving ${name}`);
    }
    seen.add(next);
    value = themeVars[next] ?? primitiveVars[next];
  }

  if (!value) {
    throw new Error(`Unable to resolve CSS variable ${name}`);
  }
  return value;
}

function parseHslChannels(value: string): [number, number, number] {
  const match = value.match(/^(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/);
  if (!match) {
    throw new Error(`Expected HSL channel triplet, received "${value}"`);
  }
  const h = ((parseFloat(match[1]) % 360) + 360) % 360;
  const s = parseFloat(match[2]) / 100;
  const l = parseFloat(match[3]) / 100;
  return [h, s, l];
}

function hslToRgb(hsl: string): [number, number, number] {
  const [h, s, l] = parseHslChannels(hsl);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return [r + m, g + m, b + m];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (ch: number) =>
    ch <= 0.03928 ? ch / 12.92 : ((ch + 0.055) / 1.055) ** 2.4;
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fgHsl: string, bgHsl: string): number {
  const l1 = relativeLuminance(hslToRgb(fgHsl));
  const l2 = relativeLuminance(hslToRgb(bgHsl));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('design token WCAG AA contrast', () => {
  const primitiveVars = parseBlockVars(PRIMITIVES_CSS, ':root');
  const lightVars = parseBlockVars(SEMANTIC_CSS, ':root');
  const darkVars = parseBlockVars(SEMANTIC_CSS, '.dark');

  it('meets >= 4.5:1 across all light-mode semantic text/surface pairs', () => {
    for (const [fg, bg] of TOKEN_PAIRS) {
      const fgHsl = resolveVar(fg, lightVars, primitiveVars);
      const bgHsl = resolveVar(bg, lightVars, primitiveVars);
      const ratio = contrastRatio(fgHsl, bgHsl);
      expect(ratio, `light ${fg} (${fgHsl}) on ${bg} (${bgHsl}) = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
    }
  });

  it('meets >= 4.5:1 across all dark-mode semantic text/surface pairs', () => {
    for (const [fg, bg] of TOKEN_PAIRS) {
      const fgHsl = resolveVar(fg, darkVars, primitiveVars);
      const bgHsl = resolveVar(bg, darkVars, primitiveVars);
      const ratio = contrastRatio(fgHsl, bgHsl);
      expect(ratio, `dark ${fg} (${fgHsl}) on ${bg} (${bgHsl}) = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
        WCAG_AA_NORMAL_TEXT,
      );
    }
  });
});
