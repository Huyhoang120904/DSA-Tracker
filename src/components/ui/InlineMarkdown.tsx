import * as React from 'react';
import { InlineToken, parseInlineMarkdown } from '@/lib/inlineMarkdown';

function renderTokens(tokens: InlineToken[]): React.ReactNode[] {
  return tokens.map((token, idx) => {
    switch (token.type) {
      case 'text':
        return token.value;
      case 'code':
        return (
          <code
            key={idx}
            className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground"
          >
            {token.value}
          </code>
        );
      case 'strong':
        return (
          <strong key={idx} className="font-semibold text-foreground">
            {renderTokens(token.children)}
          </strong>
        );
      case 'em':
        return (
          <em key={idx} className="italic">
            {renderTokens(token.children)}
          </em>
        );
    }
  });
}

export const Md = React.memo(function Md({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const tokens = React.useMemo(() => parseInlineMarkdown(text), [text]);
  return <span className={className}>{renderTokens(tokens)}</span>;
});
