import * as React from 'react';
import { CheckCircle2, AlertTriangle, RotateCcw, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Language, MasteryRating, ReviewBucketItem, ReviewBuckets } from '@/data/types';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { DifficultyBadge, EmptyState, MasteryBadge } from '@/components/ui/Status';

interface ReviewsViewProps {
  reviewBuckets: ReviewBuckets;
  lang: Language;
  onPracticeProblem: (dayIndex: number, problemId: string) => void;
  onRateProblem: (problemId: string, rating: MasteryRating) => void;
}

function ReviewRow({
  item,
  lang,
  onPractice,
  onRate,
}: {
  item: ReviewBucketItem;
  lang: Language;
  onPractice: () => void;
  onRate: (rating: MasteryRating) => void;
}) {
  const copy = getCopy(lang);
  const [showTrigger, setShowTrigger] = React.useState(false);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPractice}
            className="text-left text-sm font-semibold text-foreground hover:text-primary hover:underline focus-ring"
          >
            <span className="mr-1.5 font-mono text-xs font-normal text-muted-foreground">
              #{item.problem.leetcodeNum}
            </span>
            {item.problem.title}
          </button>
          <DifficultyBadge difficulty={item.problem.difficulty} lang={lang} />
          <MasteryBadge rating={item.progress.rating} lang={lang} />
          <Badge variant="neutral">
            {copy.today.weekPrefix(item.problem.week)}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{item.problem.pattern}</span>
          {item.dueDate ? (
            <span className="font-mono tabular-nums">
              {copy.reviews.dueLabel(
                formatHumanDate(item.dueDate, true, lang),
                item.daysUntilDue,
              )}
            </span>
          ) : null}
          <span className="font-mono tabular-nums">
            {copy.reviews.reviewCount(item.progress.reviewCount)}
          </span>
        </div>

        {item.progress.patternTrigger ? (
          <div className="mt-1 flex items-center gap-2">
            {showTrigger ? (
              <p className="rounded-sm border border-border bg-background px-2.5 py-1 text-xs text-foreground">
                {item.progress.patternTrigger}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setShowTrigger(true)}
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline focus-ring"
              >
                <Eye className="h-3 w-3" aria-hidden="true" />
                {copy.reviews.peekTrigger}
              </button>
            )}
            {showTrigger ? (
              <button
                type="button"
                onClick={() => setShowTrigger(false)}
                aria-label={copy.reviews.hideTriggerAria}
                className="text-muted-foreground hover:text-foreground focus-ring"
              >
                <EyeOff className="h-3 w-3" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <Button size="sm" variant="green" onClick={() => onRate('green')} className="h-8 px-2.5 text-xs">
          {copy.reviews.btnGreen}
        </Button>
        <Button size="sm" variant="yellow" onClick={() => onRate('yellow')} className="h-8 px-2.5 text-xs">
          {copy.reviews.btnPlus3}
        </Button>
        <Button size="sm" variant="red" onClick={() => onRate('red')} className="h-8 px-2.5 text-xs">
          {copy.reviews.btnRedo}
        </Button>
        <Button size="sm" variant="secondary" onClick={onPractice} className="h-8 px-2.5 text-xs">
          {copy.reviews.btnPractice}
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function ReviewsView({
  reviewBuckets,
  lang,
  onPracticeProblem,
  onRateProblem,
}: ReviewsViewProps) {
  const copy = getCopy(lang);
  const dueNow = [...reviewBuckets.overdue, ...reviewBuckets.dueToday];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.reviews.title}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{copy.reviews.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
          <span className="text-xs font-medium text-muted-foreground">{copy.reviews.statDue}</span>
          <span className="font-mono text-base font-semibold tabular-nums text-status-yellow-text">
            {dueNow.length}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
          <span className="text-xs font-medium text-muted-foreground">{copy.reviews.statSat}</span>
          <span className="font-mono text-base font-semibold tabular-nums text-foreground">
            {reviewBuckets.saturdayQueue.length}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
          <span className="text-xs font-medium text-muted-foreground">
            {copy.reviews.statUpcoming}
          </span>
          <span className="font-mono text-base font-semibold tabular-nums text-foreground">
            {reviewBuckets.upcoming.length}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
          <span className="text-xs font-medium text-muted-foreground">
            {copy.reviews.statMastered}
          </span>
          <span className="font-mono text-base font-semibold tabular-nums text-status-green-text">
            {reviewBuckets.mastered.length}
          </span>
        </div>
      </div>

      <Tabs defaultValue="due">
        <div className="overflow-x-auto pb-1">
          <TabsList>
            <TabsTrigger value="due">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.reviews.tabDue(dueNow.length)}
            </TabsTrigger>
            <TabsTrigger value="saturday">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.reviews.tabSat(reviewBuckets.saturdayQueue.length)}
            </TabsTrigger>
            <TabsTrigger value="upcoming">
              {copy.reviews.tabUpcoming(reviewBuckets.upcoming.length)}
            </TabsTrigger>
            <TabsTrigger value="mastered">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.reviews.tabMastered(reviewBuckets.mastered.length)}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="due" className="mt-4 flex flex-col gap-2.5">
          {dueNow.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5 text-status-green" />}
              title={copy.reviews.emptyDueTitle}
              description={copy.reviews.emptyDueDesc}
            />
          ) : (
            dueNow.map((item) => (
              <ReviewRow
                key={item.problem.id}
                item={item}
                lang={lang}
                onPractice={() => onPracticeProblem(item.problem.dayIndex, item.problem.id)}
                onRate={(rating) => onRateProblem(item.problem.id, rating)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="saturday" className="mt-4 flex flex-col gap-2.5">
          {reviewBuckets.saturdayQueue.length === 0 ? (
            <EmptyState
              icon={<RotateCcw className="h-5 w-5" />}
              title={copy.reviews.emptySatTitle}
              description={copy.reviews.emptySatDesc}
            />
          ) : (
            reviewBuckets.saturdayQueue.map((item) => (
              <ReviewRow
                key={item.problem.id}
                item={item}
                lang={lang}
                onPractice={() => onPracticeProblem(item.problem.dayIndex, item.problem.id)}
                onRate={(rating) => onRateProblem(item.problem.id, rating)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="mt-4 flex flex-col gap-2.5">
          {reviewBuckets.upcoming.length === 0 ? (
            <EmptyState
              icon={<AlertTriangle className="h-5 w-5" />}
              title={copy.reviews.emptyUpTitle}
              description={copy.reviews.emptyUpDesc}
            />
          ) : (
            reviewBuckets.upcoming.map((item) => (
              <ReviewRow
                key={item.problem.id}
                item={item}
                lang={lang}
                onPractice={() => onPracticeProblem(item.problem.dayIndex, item.problem.id)}
                onRate={(rating) => onRateProblem(item.problem.id, rating)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="mastered" className="mt-4 flex flex-col gap-2.5">
          {reviewBuckets.mastered.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5" />}
              title={copy.reviews.emptyMastTitle}
              description={copy.reviews.emptyMastDesc}
            />
          ) : (
            reviewBuckets.mastered.map((item) => (
              <ReviewRow
                key={item.problem.id}
                item={item}
                lang={lang}
                onPractice={() => onPracticeProblem(item.problem.dayIndex, item.problem.id)}
                onRate={(rating) => onRateProblem(item.problem.id, rating)}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
