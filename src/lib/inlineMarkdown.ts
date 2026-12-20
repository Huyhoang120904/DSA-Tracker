export type InlineToken =
  | { type: 'text' | 'code'; value: string }
  | { type: 'strong' | 'em'; children: InlineToken[] };

const WORD_CHAR_RE = /[\p{L}\p{N}]/u;
const WHITESPACE_RE = /\s/;

function pushText(tokens: InlineToken[], value: string): void {
  if (!value) return;
  const last = tokens[tokens.length - 1];
  if (last && last.type === 'text') {
    last.value += value;
  } else {
    tokens.push({ type: 'text', value });
  }
}

function findClosingCode(src: string, openIndex: number): number {
  const closeIndex = src.indexOf('`', openIndex + 1);
  return closeIndex > openIndex + 1 ? closeIndex : -1;
}

function findClosingStrong(src: string, openIndex: number): number {
  let j = openIndex + 2;
  while (j < src.length) {
    const ch = src[j];
    if (ch === '`') {
      const codeEnd = findClosingCode(src, j);
      if (codeEnd !== -1) {
        j = codeEnd + 1;
        continue;
      }
      j += 1;
      continue;
    }
    if (ch === '*' && src[j + 1] === '*') {
      const prev = src[j - 1];
      if (prev !== undefined && !WHITESPACE_RE.test(prev)) {
        // Handle `**bold *em***` cleanly by letting the outer `**` take the last two `*`.
        if (src[j + 2] === '*' && src.slice(openIndex + 2, j).includes('*')) {
          return j + 1;
        }
        return j;
      }
      j += 2;
      continue;
    }
    j += 1;
  }
  return -1;
}

function findClosingEm(src: string, openIndex: number): number {
  let j = openIndex + 1;
  while (j < src.length) {
    const ch = src[j];
    if (ch === '`') {
      const codeEnd = findClosingCode(src, j);
      if (codeEnd !== -1) {
        j = codeEnd + 1;
        continue;
      }
      j += 1;
      continue;
    }
    if (ch === '*') {
      // Skip `**` pairs so `*a **b** c*` does not close early inside bold.
      if (src[j + 1] === '*') {
        j += 2;
        continue;
      }
      const prev = src[j - 1];
      const next = src[j + 1];
      const prevOk = prev !== undefined && !WHITESPACE_RE.test(prev);
      const nextOk = next === undefined || !WORD_CHAR_RE.test(next);
      if (prevOk && nextOk) {
        return j;
      }
    }
    j += 1;
  }
  return -1;
}

export function parseInlineMarkdown(src: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    // 1. Code span: literal content, no nesting.
    if (ch === '`') {
      const close = findClosingCode(src, i);
      if (close !== -1) {
        tokens.push({ type: 'code', value: src.slice(i + 1, close) });
        i = close + 1;
        continue;
      }
      pushText(tokens, ch);
      i += 1;
      continue;
    }

    // 2. Strong: `**...**` with recursive children.
    if (ch === '*' && src[i + 1] === '*') {
      const nextAfterOpen = src[i + 2];
      if (nextAfterOpen !== undefined && !WHITESPACE_RE.test(nextAfterOpen)) {
        const close = findClosingStrong(src, i);
        if (close !== -1) {
          const inner = src.slice(i + 2, close);
          tokens.push({ type: 'strong', children: parseInlineMarkdown(inner) });
          i = close + 2;
          continue;
        }
      }
      pushText(tokens, '**');
      i += 2;
      continue;
    }

    // 3. Emphasis: `*...*` only with non-alnum flanking on outer sides and non-space inside.
    if (ch === '*') {
      const prev = src[i - 1];
      const next = src[i + 1];
      const prevOk = prev === undefined || !WORD_CHAR_RE.test(prev);
      const nextOk = next !== undefined && !WHITESPACE_RE.test(next);
      if (prevOk && nextOk) {
        const close = findClosingEm(src, i);
        if (close !== -1) {
          const inner = src.slice(i + 1, close);
          tokens.push({ type: 'em', children: parseInlineMarkdown(inner) });
          i = close + 1;
          continue;
        }
      }
      pushText(tokens, ch);
      i += 1;
      continue;
    }

    pushText(tokens, ch);
    i += 1;
  }

  return tokens;
}

function tokensToPlainText(tokens: InlineToken[]): string {
  let out = '';
  for (const token of tokens) {
    switch (token.type) {
      case 'text':
      case 'code':
        out += token.value;
        break;
      case 'strong':
      case 'em':
        out += tokensToPlainText(token.children);
        break;
    }
  }
  return out;
}

export function stripInlineMarkdown(src: string): string {
  if (!src || (!src.includes('*') && !src.includes('`'))) return src;
  return tokensToPlainText(parseInlineMarkdown(src));
}
