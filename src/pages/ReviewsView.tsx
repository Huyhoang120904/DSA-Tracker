import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, RotateCcw, ArrowRight, Eye, EyeOff, ExternalLink } from 'lucide-react';
import { Language, MasteryRating, ReviewBucketItem, ReviewBuckets } from '@/data/types';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import {
  getItemReferenceSource,
  getItemReferenceUrl,
  isDesignProblem,
  isLabExercise,
} from '@/lib/studyItem';
import { SPRING_LAYOUT, listItemVariants } from '@/lib/motion';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { DifficultyBadge, EmptyState, MasteryBadge } from '@/components/ui/Status';
import { AnimatedNumber, CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import { Md } from '@/components/ui/InlineMarkdown';
import { useTrack } from '@/tracks/TrackContext';

interface ReviewsViewProps {
  reviewBuckets: ReviewBuckets;
  lang: Language;
  onPracticeProblem: (dayIndex: number, problemId: string) => void;
  onRateProblem: (problemId: string, rating: MasteryRating) => void;
}

interface ReviewRowProps {
  item: ReviewBucketItem;
  index: number;
  lang: Language;
  onPractice: () => void;
  onRate: (rating: MasteryRating) => void;
}

const ReviewRow = React.forwardRef<HTMLDivElement, ReviewRowProps>(function ReviewRow(
  { item, index, lang, onPractice, onRate },
  ref,
) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const [showTrigger, setShowTrigger] = React.useState(false);

  return (
    <motion.div
      ref={ref}
      layout
      custom={index}
      variants={listItemVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ layout: SPRING_LAYOUT }}
      className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPractice}
            className="text-left text-sm font-semibold text-foreground hover:text-primary hover:underline focus-ring"
          >
            {isDesignProblem(item.problem) || isLabExercise(item.problem) ? (
              <span className="mr-1.5 inline-flex items-center gap-1 align-middle font-mono text-[11px] font-normal text-muted-foreground">
                <Badge variant="neutral" className="px-1.5 py-0 text-[10px] uppercase">
                  {trackCopy.exerciseTypeLabels[item.problem.exerciseType]}
                </Badge>
                {item.problem.timeboxMinutes}m
              </span>
            ) : (
              <span className="mr-1.5 font-mono text-xs font-normal text-muted-foreground">
                #{item.problem.leetcodeNum}
              </span>
            )}
            {item.problem.title}
          </button>
          {isDesignProblem(item.problem) || isLabExercise(item.problem) ? (
            <a
              href={getItemReferenceUrl(item.problem)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-sm border border-border px-1.5 py-0.5 text-[11px] font-medium text-primary hover:underline focus-ring max-sm:min-h-[44px] max-sm:px-2.5"
              aria-label={`${item.problem.title} — ${getItemReferenceSource(item.problem)}`}
            >
              <span>{getItemReferenceSource(item.problem)}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : null}
          <DifficultyBadge difficulty={item.problem.difficulty} lang={lang} />
          <MasteryBadge rating={item.progress.rating} lang={lang} />
          <Badge variant="neutral">{copy.today.weekPrefix(item.problem.week)}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <Md text={item.problem.pattern} />
          {item.dueDate ? (
            <span className="font-mono tabular-nums">
              {copy.reviews.dueLabel(formatHumanDate(item.dueDate, true, lang), item.daysUntilDue)}
            </span>
          ) : null}
          <span className="font-mono tabular-nums">
            {copy.reviews.reviewCount(item.progress.reviewCount)}
          </span>
        </div>

        {item.progress.patternTrigger ? (
          <div className="mt-1 flex flex-col gap-1.5">
            <div>
              <button
                type="button"
                onClick={() => setShowTrigger((v) => !v)}
                aria-expanded={showTrigger}
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline focus-ring"
              >
                {showTrigger ? (
                  <>
                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                    {copy.reviews.hideTriggerAria}
                  </>
                ) : (
                  <>
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    {copy.reviews.peekTrigger}
                  </>
                )}
              </button>
            </div>
            <CollapsibleMotion open={showTrigger}>
              <p className="rounded-sm border border-border bg-background px-2.5 py-1.5 text-xs text-foreground">
                {item.progress.patternTrigger}
              </p>
            </CollapsibleMotion>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
        <Button
          size="sm"
          variant="green"
          onClick={() => onRate('green')}
          className="min-h-[36px] px-2.5 text-xs"
        >
          {copy.reviews.btnGreen}
        </Button>
        <Button
          size="sm"
          variant="yellow"
          onClick={() => onRate('yellow')}
          className="min-h-[36px] px-2.5 text-xs"
        >
          {copy.reviews.btnPlus3}
        </Button>
        <Button
          size="sm"
          variant="red"
          onClick={() => onRate('red')}
          className="min-h-[36px] px-2.5 text-xs"
        >
          {copy.reviews.btnRedo}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={onPractice}
          className="min-h-[36px] px-2.5 text-xs"
        >
          {copy.reviews.btnPractice}
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Button>
      </div>
    </motion.div>
  );
});

export function ReviewsView({
  reviewBuckets,
  lang,
  onPracticeProblem,
  onRateProblem,
}: ReviewsViewProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const dueNow = [...reviewBuckets.overdue, ...reviewBuckets.dueToday];

  const renderBucket = (
    items: ReviewBucketItem[],
    emptyIcon: React.ReactNode,
    emptyTitle: string,
    emptyDesc: string,
  ) =>
    items.length === 0 ? (
      <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDesc} />
    ) : (
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item, idx) => (
          <ReviewRow
            key={item.problem.id}
            item={item}
            index={idx}
            lang={lang}
            onPractice={() => onPracticeProblem(item.problem.dayIndex, item.problem.id)}
            onRate={(rating) => onRateProblem(item.problem.id, rating)}
          />
        ))}
      </AnimatePresence>
    );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.reviews.title}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{trackCopy.reviewsSubtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-3.5 py-3 sm:px-4">
          <span className="text-xs font-medium text-muted-foreground">{copy.reviews.statDue}</span>
          <span className="font-mono text-base font-semibold tabular-nums text-status-yellow-text">
            <AnimatedNumber value={dueNow.length} />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-3.5 py-3 sm:px-4">
          <span className="text-xs font-medium text-muted-foreground">{copy.reviews.statSat}</span>
          <span className="font-mono text-base font-semibold tabular-nums text-foreground">
            <AnimatedNumber value={reviewBuckets.saturdayQueue.length} />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-3.5 py-3 sm:px-4">
          <span className="text-xs font-medium text-muted-foreground">
            {copy.reviews.statUpcoming}
          </span>
          <span className="font-mono text-base font-semibold tabular-nums text-foreground">
            <AnimatedNumber value={reviewBuckets.upcoming.length} />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-3.5 py-3 sm:px-4">
          <span className="text-xs font-medium text-muted-foreground">
            {copy.reviews.statMastered}
          </span>
          <span className="font-mono text-base font-semibold tabular-nums text-status-green-text">
            <AnimatedNumber value={reviewBuckets.mastered.length} />
          </span>
        </div>
      </div>

      <Tabs defaultValue="due">
        <div className="no-scrollbar overflow-x-auto pb-1">
          <TabsList>
            <TabsTrigger value="due" className="min-h-[34px]">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.reviews.tabDue(dueNow.length)}
            </TabsTrigger>
            <TabsTrigger value="saturday" className="min-h-[34px]">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.reviews.tabSat(reviewBuckets.saturdayQueue.length)}
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="min-h-[34px]">
              {copy.reviews.tabUpcoming(reviewBuckets.upcoming.length)}
            </TabsTrigger>
            <TabsTrigger value="mastered" className="min-h-[34px]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.reviews.tabMastered(reviewBuckets.mastered.length)}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="due" className="mt-4 flex flex-col gap-2.5">
          {renderBucket(
            dueNow,
            <CheckCircle2 className="h-5 w-5 text-status-green" />,
            copy.reviews.emptyDueTitle,
            trackCopy.reviewsEmptyDueDesc,
          )}
        </TabsContent>

        <TabsContent value="saturday" className="mt-4 flex flex-col gap-2.5">
          {renderBucket(
            reviewBuckets.saturdayQueue,
            <RotateCcw className="h-5 w-5" />,
            copy.reviews.emptySatTitle,
            trackCopy.reviewsEmptySatDesc,
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="mt-4 flex flex-col gap-2.5">
          {renderBucket(
            reviewBuckets.upcoming,
            <AlertTriangle className="h-5 w-5" />,
            copy.reviews.emptyUpTitle,
            trackCopy.reviewsEmptyUpDesc,
          )}
        </TabsContent>

        <TabsContent value="mastered" className="mt-4 flex flex-col gap-2.5">
          {renderBucket(
            reviewBuckets.mastered,
            <CheckCircle2 className="h-5 w-5 text-status-green" />,
            copy.reviews.emptyMastTitle,
            trackCopy.reviewsEmptyMastDesc,
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
