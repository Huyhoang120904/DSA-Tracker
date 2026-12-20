import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookCheck,
  BookOpen,
  CheckCircle2,
  Circle,
  FilterX,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { Language, MasteryRating, ProblemProgress, StudyItem } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { EASE_OUT_EXPO } from '@/lib/motion';
import {
  BreakdownDimension,
  RoadmapBoardFilter,
  RoadmapNodeProgress,
  filterRoadmapItems,
  hasActiveBoardFilter,
} from '@/lib/roadmapBoard';
import { isDesignProblem } from '@/lib/studyItem';
import { stripInlineMarkdown } from '@/lib/inlineMarkdown';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useTrack } from '@/tracks/TrackContext';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/Drawer';
import { Md } from '@/components/ui/InlineMarkdown';
import { DifficultyBadge, EmptyState, MasteryBadge } from '@/components/ui/Status';

export interface RoadmapNodeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  node: RoadmapNodeProgress | null;
  allNodes: readonly RoadmapNodeProgress[];
  progress: Readonly<Record<string, ProblemProgress>>;
  filter?: RoadmapBoardFilter | null;
  breakdownDimension?: BreakdownDimension;
  activeFilterLabel?: string | null;
  highlightedItemId?: string | null;
  lang: Language;
  onNavigateNode: (week: number) => void;
  onOpenInToday: (item: StudyItem) => void;
  onResetFilters?: () => void;
  onOpenWeekTheory?: (week: number) => void;
  onStartWeekPractice?: (week: number) => void;
}

export function RoadmapNodeDrawer({
  open,
  onOpenChange,
  node,
  allNodes,
  progress,
  filter = null,
  breakdownDimension = 'difficulty',
  activeFilterLabel = null,
  highlightedItemId = null,
  lang,
  onNavigateNode,
  onOpenInToday,
  onResetFilters,
  onOpenWeekTheory,
  onStartWeekPractice,
}: RoadmapNodeDrawerProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const rb = copy.roadmapBoard;
  const isDesktop = useMediaQuery('(min-width: 1024px)', false);
  const prefersReduced = Boolean(useReducedMotion());
  const itemRowRefs = React.useRef<Map<string, HTMLLIElement>>(new Map());

  const nodeByWeek = React.useMemo(() => {
    const map = new Map<number, RoadmapNodeProgress>();
    for (const entry of allNodes) {
      map.set(entry.week, entry);
    }
    return map;
  }, [allNodes]);

  const hasFilter = hasActiveBoardFilter(filter);

  const filteredItems = React.useMemo(() => {
    if (!node) return [];
    return filterRoadmapItems(node.items, progress, filter, breakdownDimension);
  }, [node, progress, filter, breakdownDimension]);

  // Smoothly scroll random-picked / highlighted item into view when drawer opens.
  React.useEffect(() => {
    if (!open || !highlightedItemId) return;
    const raf = window.requestAnimationFrame(() => {
      const target = itemRowRefs.current.get(highlightedItemId);
      target?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'center',
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open, highlightedItemId, node?.week, prefersReduced]);

  const phaseTitle = node ? track.getPhaseForWeek(node.week).title[lang] : '';
  const localizedMeta = node ? track.localizeWeek(track.getWeekMeta(node.week), lang) : null;

  const summaryBarDenom = node ? Math.max(1, node.total) : 1;

  const headerBadges = node ? (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="primary" className="font-mono tabular-nums">
        {copy.timetable.weekPrefix}
        {node.week}
      </Badge>
      <Badge variant="neutral">{phaseTitle}</Badge>
      <Badge variant={node.theoryDone ? 'green' : 'neutral'} className="gap-1">
        {node.theoryDone ? (
          <BookCheck className="h-3 w-3" aria-hidden="true" />
        ) : (
          <BookOpen className="h-3 w-3" aria-hidden="true" />
        )}
        {node.theoryDone ? rb.status.theoryDone : rb.status.theoryUnread}
      </Badge>
    </div>
  ) : null;

  const body = node ? (
    <div className="flex min-w-0 flex-col">
      {/* Mastery mix bar + icon+text counts */}
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">{rb.drawer.masteryMixLabel}</span>
          <span className="font-mono tabular-nums text-muted-foreground">
            {node.mastered}/{node.total} ({node.pctMastered}%)
          </span>
        </div>

        <div
          role="img"
          aria-label={`${rb.drawer.masteryMixLabel}: ${node.mastered} ${copy.badges.mastered}, ${node.review} ${copy.badges.review3d}, ${node.weak} ${copy.badges.redo37d}, ${node.untouched} ${copy.badges.unrated}`}
          className="flex h-2 w-full gap-px overflow-hidden rounded-full bg-surface-elevated"
        >
          {node.mastered > 0 ? (
            <span
              className="h-full bg-status-green"
              style={{ width: `${(node.mastered / summaryBarDenom) * 100}%` }}
            />
          ) : null}
          {node.review > 0 ? (
            <span
              className="h-full bg-status-yellow"
              style={{ width: `${(node.review / summaryBarDenom) * 100}%` }}
            />
          ) : null}
          {node.weak > 0 ? (
            <span
              className="h-full bg-status-red"
              style={{ width: `${(node.weak / summaryBarDenom) * 100}%` }}
            />
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-sm border border-status-green/30 bg-status-green-soft px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-status-green-text">
            <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            {node.mastered} {copy.badges.mastered}
          </span>
          <span className="inline-flex items-center gap-1 rounded-sm border border-status-yellow/30 bg-status-yellow-soft px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-status-yellow-text">
            <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
            {node.review} {copy.badges.review3d}
          </span>
          <span className="inline-flex items-center gap-1 rounded-sm border border-status-red/30 bg-status-red-soft px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-status-red-text">
            <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
            {node.weak} {copy.badges.redo37d}
          </span>
          <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
            <Circle className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            {node.untouched} {copy.badges.unrated}
          </span>
        </div>

        {onOpenWeekTheory || onStartWeekPractice ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {onOpenWeekTheory ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenWeekTheory(node.week)}
                className="min-h-[36px] flex-1 gap-1.5 text-xs max-lg:min-h-[44px]"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{rb.drawer.openWeekTheory(node.week)}</span>
              </Button>
            ) : null}
            {onStartWeekPractice ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onStartWeekPractice(node.week)}
                className="min-h-[36px] flex-1 gap-1.5 text-xs max-lg:min-h-[44px]"
              >
                <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{rb.drawer.startWeekPractice(node.week)}</span>
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Prerequisites & Unlocks */}
      <div className="grid grid-cols-1 gap-3 border-b border-border px-5 py-4 text-xs">
        <div className="flex flex-col gap-1.5">
          <span className="font-medium text-muted-foreground">
            {rb.drawer.prerequisitesHeading}
          </span>
          {node.prerequisites.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {node.prerequisites.map((pw) => {
                const targetNode = nodeByWeek.get(pw);
                const label = targetNode
                  ? stripInlineMarkdown(targetNode.title)
                  : `${copy.timetable.weekPrefix}${pw}`;
                return (
                  <button
                    key={pw}
                    type="button"
                    onClick={() => onNavigateNode(pw)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-sm border border-border bg-surface-elevated px-2.5 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-primary hover:text-primary focus-ring max-lg:min-h-[44px]"
                  >
                    <span>
                      {copy.timetable.weekPrefix}
                      {pw} · {label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground">{rb.drawer.noPrerequisites}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-medium text-muted-foreground">{rb.drawer.unlocksHeading}</span>
          {node.unlocks.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {node.unlocks.map((uw) => {
                const targetNode = nodeByWeek.get(uw);
                const label = targetNode
                  ? stripInlineMarkdown(targetNode.title)
                  : `${copy.timetable.weekPrefix}${uw}`;
                return (
                  <button
                    key={uw}
                    type="button"
                    onClick={() => onNavigateNode(uw)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-sm border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-primary hover:text-primary focus-ring max-lg:min-h-[44px]"
                  >
                    <ArrowRight className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      {copy.timetable.weekPrefix}
                      {uw} · {label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground">{rb.drawer.finalNode}</p>
          )}
        </div>
      </div>

      {/* Filter awareness banner */}
      {hasFilter ? (
        <div className="px-5 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary/25 bg-primary-soft/60 px-3 py-2 text-xs">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="font-medium text-foreground">
                {activeFilterLabel
                  ? rb.drawer.activeFilterBadge(activeFilterLabel)
                  : rb.stats.breakdownTitle}
              </span>
              <span className="font-mono tabular-nums text-muted-foreground">
                {rb.drawer.itemsCount(filteredItems.length, node.items.length)}
              </span>
            </div>
            {onResetFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onResetFilters}
                className="min-h-[32px] gap-1 px-2.5 text-xs max-lg:min-h-[44px]"
              >
                <FilterX className="h-3 w-3" aria-hidden="true" />
                {rb.drawer.resetFilters}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Items list */}
      <div className="flex flex-col pt-4">
        <div className="flex items-center justify-between gap-2 px-5 pb-2">
          <h3 className="text-xs font-semibold text-foreground">{rb.drawer.itemsHeading}</h3>
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
            {rb.drawer.itemsCount(filteredItems.length, node.items.length)}
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="px-5 pb-6 pt-2">
            <EmptyState
              icon={<FilterX className="h-5 w-5" aria-hidden="true" />}
              title={rb.drawer.emptyFilterTitle}
              description={rb.drawer.emptyFilterDesc}
              action={
                onResetFilters ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onResetFilters}
                    className="min-h-[36px] max-lg:min-h-[44px]"
                  >
                    {rb.drawer.resetFilters}
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-border border-t border-border pb-6">
            {filteredItems.map((item) => {
              const itemProgress = progress[item.id];
              const rating: MasteryRating = itemProgress?.rating ?? 'none';
              const isHighlighted = item.id === highlightedItemId;
              const designItem = isDesignProblem(item);
              const exerciseLabel = designItem
                ? rb.stats.breakdownLabels.exerciseType[item.exerciseType]
                : null;

              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    if (el) itemRowRefs.current.set(item.id, el);
                    else itemRowRefs.current.delete(item.id);
                  }}
                  className={cn(
                    'flex min-h-[64px] flex-col gap-2.5 px-5 py-3.5 transition-colors',
                    isHighlighted && 'bg-primary-soft/45 ring-1 ring-inset ring-primary/45',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {designItem ? (
                          <span className="inline-flex items-center rounded-sm border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                            {exerciseLabel} · {item.timeboxMinutes}m
                          </span>
                        ) : (
                          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                            #{item.leetcodeNum}
                          </span>
                        )}
                        <DifficultyBadge difficulty={item.difficulty} lang={lang} />
                      </div>
                      <p className="text-sm font-medium leading-snug text-foreground">
                        {item.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <MasteryBadge rating={rating} lang={lang} />
                        {itemProgress?.reviewCount ? (
                          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                            {copy.reviews.reviewCount(itemProgress.reviewCount)}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenInToday(item)}
                      className="min-h-[34px] shrink-0 gap-1 px-2.5 text-xs max-lg:min-h-[44px]"
                    >
                      <span>{rb.drawer.openInToday}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  ) : null;

  if (isDesktop) {
    return (
      <DialogPrimitive.Root open={open && Boolean(node)} onOpenChange={onOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <DialogPrimitive.Content asChild>
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 28 }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
              transition={{ duration: prefersReduced ? 0.08 : 0.2, ease: EASE_OUT_EXPO }}
              className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-[440px] flex-col border-l border-border-strong bg-surface text-foreground shadow-lg outline-none"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  {headerBadges}
                  <DialogPrimitive.Title className="mt-0.5 text-md font-semibold tracking-tight text-foreground">
                    {localizedMeta?.title ?? node?.fullTitle ?? ''}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="text-xs leading-relaxed text-muted-foreground">
                    {localizedMeta ? <Md text={localizedMeta.subtitle} /> : null}
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label={rb.drawer.close}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground focus-ring"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
            </motion.div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    );
  }

  return (
    <Drawer open={open && Boolean(node)} onOpenChange={onOpenChange} direction="bottom">
      <DrawerContent direction="bottom" className="lg:hidden" overlayClassName="lg:hidden">
        <DrawerHeader className="px-5 pb-3.5 pt-1 text-left">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              {headerBadges}
              <DrawerTitle className="mt-0.5 text-md">
                {localizedMeta?.title ?? node?.fullTitle ?? ''}
              </DrawerTitle>
              <DrawerDescription>
                {localizedMeta ? <Md text={localizedMeta.subtitle} /> : null}
              </DrawerDescription>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label={rb.drawer.close}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-foreground focus-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
      </DrawerContent>
    </Drawer>
  );
}
