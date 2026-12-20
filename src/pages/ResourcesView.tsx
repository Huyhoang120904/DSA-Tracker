import * as React from 'react';
import { motion } from 'framer-motion';
import { Search, Bookmark, ExternalLink } from 'lucide-react';
import { Language, ResourceCategory } from '@/data/types';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, SelectField } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/Status';
import { SPRING_INDICATOR, SPRING_LAYOUT } from '@/lib/motion';
import { Md } from '@/components/ui/InlineMarkdown';
import { useTrack } from '@/tracks/TrackContext';

interface ResourcesViewProps {
  bookmarkedIds: string[];
  lang: Language;
  onToggleBookmark: (id: string) => void;
}

const ALL_CATEGORIES: ('All' | ResourceCategory)[] = [
  'All',
  'Official Docs',
  'Pattern Blog',
  'Engineering Blog',
  'Roadmap & Sheet',
  'Visualizer',
  'Core CS',
  'Interview Craft',
];

export function ResourcesView({
  bookmarkedIds,
  lang,
  onToggleBookmark,
}: ResourcesViewProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState<'All' | ResourceCategory>('All');
  const [topicFilter, setTopicFilter] = React.useState('All');
  const [onlyBookmarked, setOnlyBookmarked] = React.useState(false);

  const visibleCategories = React.useMemo(() => {
    const present = new Set(track.resources.map((r) => r.category));
    return ALL_CATEGORIES.filter((cat) => cat === 'All' || present.has(cat));
  }, [track.resources]);

  const allTopics = React.useMemo(() => {
    const set = new Set<string>();
    for (const r of track.resources) {
      for (const t of r.topics) set.add(t);
    }
    return ['All', ...Array.from(set).sort()];
  }, [track.resources]);

  const localizedResources = React.useMemo(
    () => track.resources.map((r) => track.localizeResource(r, lang)),
    [track, lang],
  );

  const bookmarkedSet = React.useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);
  const query = search.trim().toLowerCase();

  const filtered = localizedResources.filter((res) => {
    if (onlyBookmarked && !bookmarkedSet.has(res.id)) return false;
    if (category !== 'All' && res.category !== category) return false;
    if (topicFilter !== 'All' && !res.topics.includes(topicFilter)) return false;
    if (query) {
      return (
        res.title.toLowerCase().includes(query) ||
        res.summary.toLowerCase().includes(query) ||
        res.source.toLowerCase().includes(query) ||
        res.topics.some((t) => t.toLowerCase().includes(query))
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.resources.title}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {trackCopy.resourcesSubtitle(track.resources.length)}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={trackCopy.resourcesSearchPlaceholder}
              className="pl-8"
              aria-label={copy.resources.searchAria}
            />
          </div>

          <SelectField
            aria-label={copy.resources.topicAria}
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
          >
            {allTopics.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? copy.resources.allTopics : t}
              </option>
            ))}
          </SelectField>

          <Button
            variant={onlyBookmarked ? 'default' : 'secondary'}
            size="sm"
            onClick={() => setOnlyBookmarked((v) => !v)}
            className="h-9"
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.resources.savedBtn(bookmarkedIds.length)}
          </Button>
        </div>

        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {visibleCategories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={cn(
                  'relative shrink-0 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors focus-ring',
                  active
                    ? 'border-transparent text-primary'
                    : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="resource-cat-active"
                    transition={SPRING_INDICATOR}
                    className="absolute inset-0 rounded-sm border border-primary bg-primary-soft"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">{copy.resources.categoryLabels[cat]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title={copy.resources.emptyTitle}
          description={copy.resources.emptyDesc}
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setTopicFilter('All');
                setOnlyBookmarked(false);
              }}
            >
              {copy.resources.resetFilters}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((res) => {
            const saved = bookmarkedSet.has(res.id);
            return (
              <motion.article
                layout
                transition={{ layout: SPRING_LAYOUT }}
                key={res.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant={
                          res.category === 'Official Docs'
                            ? 'primary'
                            : res.category === 'Core CS'
                              ? 'green'
                              : res.category === 'Visualizer'
                                ? 'yellow'
                                : 'neutral'
                        }
                      >
                        {copy.resources.categoryLabels[res.category]}
                      </Badge>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {res.readTime}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(res.id)}
                      aria-label={
                        saved ? copy.resources.unsaveAria(res.title) : copy.resources.saveAria(res.title)
                      }
                      aria-pressed={saved}
                      className={cn(
                        'rounded-sm p-1 transition-colors focus-ring',
                        saved
                          ? 'text-primary'
                          : 'text-muted-foreground hover:bg-surface-elevated hover:text-foreground',
                      )}
                    >
                      <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} />
                    </button>
                  </div>

                  <h2 className="text-sm font-semibold leading-snug text-foreground">
                    {res.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    <Md text={res.summary} />
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="truncate font-mono text-[11px] text-muted-foreground">
                    {res.source}
                  </span>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline focus-ring"
                  >
                    {copy.resources.openLink}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
