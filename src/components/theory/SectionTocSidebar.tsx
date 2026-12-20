import * as React from 'react';
import { ArrowUp, List } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TocItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface SectionTocSidebarProps {
  items: TocItem[];
  ariaLabel: string;
  heading: string;
  backToTopLabel: string;
  resetKey: string | number;
  onJump: (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
}

export interface SectionTocMobileBarProps {
  items: TocItem[];
  ariaLabel: string;
  heading: string;
  onJump: (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => void;
  className?: string;
}

function supportsNativeScrollspy(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('scroll-target-group: auto')
  );
}

export function SectionTocMobileBar({
  items,
  ariaLabel,
  heading,
  onJump,
  className,
}: SectionTocMobileBarProps) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        'no-scrollbar w-full min-w-0 overflow-x-auto rounded-lg border border-border bg-surface px-3.5 py-2.5',
        className,
      )}
    >
      <div className="flex w-max items-center gap-1.5">
        <span className="mr-1 inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          <List className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{heading}</span>
        </span>
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => onJump(e, item.id)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground focus-ring"
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

export function SectionTocSidebar({
  items,
  ariaLabel,
  heading,
  backToTopLabel,
  resetKey,
  onJump,
}: SectionTocSidebarProps) {
  const navRef = React.useRef<HTMLElement | null>(null);
  const [fallbackActiveId, setFallbackActiveId] = React.useState<string>(items[0]?.id ?? '');
  const [useNative, setUseNative] = React.useState(false);

  React.useEffect(() => {
    if (items.length === 0) {
      setFallbackActiveId('');
      return;
    }
    setFallbackActiveId(items[0].id);
  }, [resetKey, items]);

  React.useEffect(() => {
    if (typeof window === 'undefined' || items.length === 0) return;

    const native = supportsNativeScrollspy();
    setUseNative(native);

    if (native) {
      const syncAriaCurrent = () => {
        const nav = navRef.current;
        if (!nav) return;
        const current = nav.querySelector('a:target-current');
        const links = nav.querySelectorAll('a');
        links.forEach((link, idx) => {
          const isCurrent = current ? link === current : idx === 0;
          link.setAttribute('aria-current', isCurrent ? 'true' : 'false');
        });
      };

      syncAriaCurrent();
      document.addEventListener('scrollend', syncAriaCurrent, { passive: true });
      return () => {
        document.removeEventListener('scrollend', syncAriaCurrent);
      };
    }

    if (typeof IntersectionObserver === 'undefined') return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length === 0) return;
        visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topId = visible[0].target.getAttribute('id');
        if (topId) setFallbackActiveId(topId);
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items, resetKey]);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    setFallbackActiveId(sectionId);
    onJump(event, sectionId);
    if (useNative) {
      const nav = navRef.current;
      if (nav) {
        nav.querySelectorAll('a').forEach((link) => {
          const isMatch = link.getAttribute('href') === `#${sectionId}`;
          link.setAttribute('aria-current', isMatch ? 'true' : 'false');
        });
      }
    }
  };

  const handleBackToTop = () => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <aside
      aria-label={ariaLabel}
      className="sticky top-[calc(var(--header-height)+1rem)] hidden max-h-[calc(100vh-var(--header-height)-2rem)] overflow-y-auto rounded-lg border border-border bg-surface p-3.5 lg:block"
    >
      <div className="mb-2.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        <List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{heading}</span>
      </div>

      <nav ref={navRef} aria-label={ariaLabel} className="toc-scrollspy-nav flex flex-col gap-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = !useNative && fallbackActiveId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={useNative ? undefined : isActive ? 'true' : 'false'}
              onClick={(e) => handleLinkClick(e, item.id)}
              className={cn(
                'flex items-center gap-2 rounded-r-md border-l-2 border-transparent px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-elevated/70 hover:text-foreground focus-ring',
                isActive && 'target-current',
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="leading-snug">{item.label}</span>
            </a>
          );
        })}
      </nav>

      <div className="mt-3 border-t border-border pt-2.5">
        <button
          type="button"
          onClick={handleBackToTop}
          className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground focus-ring"
        >
          <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{backToTopLabel}</span>
        </button>
      </div>
    </aside>
  );
}
