import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Lightbulb,
  NotebookPen,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import { Language, MasteryRating, Problem, ProblemProgress, TechResource } from '@/data/types';
import { useTrack } from '@/tracks/TrackContext';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { DifficultyBadge, MasteryBadge } from '@/components/ui/Status';
import { Md } from '@/components/ui/InlineMarkdown';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import { tabContentVariants } from '@/lib/motion';

interface ProblemWorkbenchProps {
  problem: Problem;
  progress: ProblemProgress | undefined;
  activeTab: string;
  lang: Language;
  onTabChange: (tab: string) => void;
  onRate: (problemId: string, rating: MasteryRating) => void;
  onUpdateNotes: (problemId: string, patch: { patternTrigger?: string; notes?: string }) => void;
  onToggleEdgeCase: (problemId: string, index: number) => void;
}

const UNDERLINE_TAB_CLASS =
  'min-h-[42px] max-lg:min-h-[44px] rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-2.5 text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground';

export function ProblemWorkbench({
  problem: rawProblem,
  progress,
  activeTab,
  lang,
  onTabChange,
  onRate,
  onUpdateNotes,
  onToggleEdgeCase,
}: ProblemWorkbenchProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const prefersReduced = useReducedMotion();
  const problem = React.useMemo(
    () => track.localizeItem(rawProblem, lang),
    [track, rawProblem, lang],
  );

  const hasNotes = Boolean(
    (progress?.patternTrigger ?? '').trim() || (progress?.notes ?? '').trim(),
  );
  const hasNotesRef = React.useRef(hasNotes);
  hasNotesRef.current = hasNotes;

  const [hintVisible, setHintVisible] = React.useState(false);
  const [notesOpen, setNotesOpen] = React.useState(() => hasNotes);
  const [copiedTemplate, setCopiedTemplate] = React.useState(false);
  const [savedNotice, setSavedNotice] = React.useState(false);

  const copyTimerRef = React.useRef<number | null>(null);
  const savedTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setHintVisible(false);
    setCopiedTemplate(false);
    setNotesOpen(hasNotesRef.current);
  }, [problem.id]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  const relatedResources: TechResource[] = React.useMemo(() => {
    return track.resources
      .filter((r) =>
        r.topics.some(
          (t) =>
            t.toLowerCase() === problem.topic.toLowerCase() ||
            t.toLowerCase().includes(problem.topic.split(' ')[0].toLowerCase()),
        ),
      )
      .slice(0, 6);
  }, [track.resources, problem.topic]);

  const copyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(problem.pythonTemplate);
      setCopiedTemplate(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedTemplate(false), 1800);
    } catch {
      // Fallback ignored in restricted contexts
    }
  };

  const triggerSavedNotice = () => {
    setSavedNotice(true);
    if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setSavedNotice(false), 1000);
  };

  const handleTriggerChange = (val: string) => {
    onUpdateNotes(problem.id, { patternTrigger: val });
    triggerSavedNotice();
  };

  const handleNotesChange = (val: string) => {
    onUpdateNotes(problem.id, { notes: val });
    triggerSavedNotice();
  };

  const rating = progress?.rating ?? 'none';
  const checkedSet = new Set(progress?.checkedEdgeCases ?? []);
  const docLastRowStart = Math.floor(Math.max(0, relatedResources.length - 1) / 2) * 2;
  const notesToggleLabel =
    lang === 'vi' ? 'Dấu hiệu pattern & ghi chú' : 'Pattern trigger & notes';

  const hintMotionProps = prefersReduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.1 } },
        exit: { opacity: 0, transition: { duration: 0.08 } },
      }
    : {
        variants: tabContentVariants,
        initial: 'initial' as const,
        animate: 'animate' as const,
        exit: 'exit' as const,
      };

  return (
    <article className="min-w-0 rounded-lg border border-border bg-surface">
      {/* Header */}
      <div className="flex flex-col gap-2.5 border-b border-border px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h2 className="min-w-0 flex-1 break-words text-lg font-semibold leading-snug tracking-tight text-foreground">
            <span className="mr-2 font-mono text-base font-medium tabular-nums text-muted-foreground">
              #{problem.leetcodeNum}
            </span>
            {problem.title}
          </h2>

          <Button
            asChild
            size="sm"
            variant="default"
            className="min-h-[36px] w-full shrink-0 sm:w-auto max-lg:min-h-[44px]"
          >
            <a href={problem.leetcodeUrl} target="_blank" rel="noopener noreferrer">
              {copy.workbench.openLeetCode}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Button>
        </div>

        {/* Calm metadata row: 2 badges + unboxed typographic metadata */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs">
          <DifficultyBadge difficulty={problem.difficulty} lang={lang} />
          <MasteryBadge rating={rating} lang={lang} />
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="min-w-0 break-words font-medium text-muted-foreground">
            <Md text={problem.pattern} />
          </span>
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="font-mono tabular-nums text-muted-foreground">
            {copy.workbench.timePrefix} {problem.timeComplexity}
          </span>
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="font-mono tabular-nums text-muted-foreground">
            {copy.workbench.spacePrefix} {problem.spaceComplexity}
          </span>
          {problem.isMockSession ? (
            <>
              <span aria-hidden="true" className="text-border-strong">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-status-yellow-text">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                {copy.badges.mock}
              </span>
            </>
          ) : null}
        </div>

        {problem.pythonToolkit.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span>{copy.workbench.pythonTools}</span>
            {problem.pythonToolkit.map((tool) => (
              <code
                key={tool}
                className="rounded-sm bg-surface-elevated/80 px-2 py-0.5 font-mono text-[11px] text-foreground"
              >
                {tool}
              </code>
            ))}
          </div>
        ) : null}
      </div>

      {/* Underline Tabbed Workspace */}
      <Tabs value={activeTab} onValueChange={onTabChange}>
        <div className="no-scrollbar overflow-x-auto border-b border-border px-4 sm:px-5">
          <TabsList className="h-auto gap-4 rounded-none border-0 bg-transparent p-0 sm:gap-5">
            <TabsTrigger value="hint" className={UNDERLINE_TAB_CLASS}>
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.workbench.tabHint}
            </TabsTrigger>
            <TabsTrigger value="edges" className={UNDERLINE_TAB_CLASS}>
              <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.workbench.tabEdges(checkedSet.size, problem.edgeCases.length)}
            </TabsTrigger>
            <TabsTrigger value="template" className={UNDERLINE_TAB_CLASS}>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.workbench.tabTemplate}
            </TabsTrigger>
            <TabsTrigger value="docs" className={UNDERLINE_TAB_CLASS}>
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.workbench.tabDocs(relatedResources.length)}
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="px-4 py-4 sm:px-5 sm:py-5">
          <TabsContent value="hint">
            <AnimatePresence mode="wait" initial={false}>
              {hintVisible ? (
                <motion.div
                  key="hint-open"
                  {...hintMotionProps}
                  className="flex flex-col gap-3 py-1"
                >
                  <p className="max-w-[70ch] text-sm leading-relaxed text-foreground">
                    <Md text={problem.hint} />
                  </p>
                  <div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setHintVisible(false)}
                      className="h-8 px-2.5 text-xs max-lg:min-h-[44px]"
                    >
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.workbench.hideHint}
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="hint-closed"
                  {...hintMotionProps}
                  className="flex flex-wrap items-center justify-between gap-3 py-1"
                >
                  <p className="max-w-[65ch] text-sm leading-relaxed text-muted-foreground">
                    {copy.workbench.hintPrompt}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setHintVisible(true)}
                    className="min-h-[36px] shrink-0 max-lg:min-h-[44px]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.workbench.revealHint}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="edges">
            <p className="mb-2 text-xs text-muted-foreground">{copy.workbench.edgesPrompt}</p>
            <ul className="divide-y divide-border">
              {problem.edgeCases.map((edge, idx) => {
                const checked = checkedSet.has(idx);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      aria-pressed={checked}
                      onClick={() => onToggleEdgeCase(problem.id, idx)}
                      className={cn(
                        'flex min-h-[44px] w-full items-start gap-2.5 rounded-sm px-1.5 py-2.5 text-left text-sm transition-colors hover:bg-surface-elevated/40 focus-ring',
                        checked ? 'text-status-green-text' : 'text-foreground',
                      )}
                    >
                      {checked ? (
                        <CheckSquare
                          className="mt-0.5 h-4 w-4 shrink-0 text-status-green"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                      <span className={cn('min-w-0 break-words leading-relaxed', checked && 'line-through opacity-85')}>
                        <Md text={edge} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </TabsContent>

          <TabsContent value="template">
            <div className="overflow-hidden rounded-md border border-border/70 bg-background/80">
              <div className="flex items-center justify-between gap-2 border-b border-border/70 px-3 py-2">
                <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
                  solution.py · {problem.pattern}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyTemplate}
                  className="h-7 shrink-0 px-2 text-xs max-lg:min-h-[44px]"
                >
                  {copiedTemplate ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-status-green" aria-hidden="true" />
                      {copy.workbench.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.workbench.copy}
                    </>
                  )}
                </Button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground">
                <code>{problem.pythonTemplate}</code>
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="docs">
            <ul className="grid gap-x-6 sm:grid-cols-2">
              {relatedResources.map((res, idx) => (
                <li
                  key={res.id}
                  className={cn(
                    idx < relatedResources.length - 1 && 'border-b border-border',
                    idx >= docLastRowStart && 'sm:border-b-0',
                  )}
                >
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[44px] items-start justify-between gap-3 rounded-sm px-1.5 py-2.5 transition-colors hover:bg-surface-elevated/40 focus-ring"
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="break-words text-sm font-medium leading-snug text-foreground group-hover:text-primary">
                        {res.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {copy.resources.categoryLabels[res.category]} · {res.source}
                      </span>
                    </span>
                    <ExternalLink
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </TabsContent>
        </div>
      </Tabs>

      {/* Persistent Mastery Rating & Spaced Repetition Footer */}
      <div className="flex flex-col gap-3 rounded-b-lg border-t border-border bg-surface-elevated/20 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">
            {copy.workbench.rateHeading}
          </span>
          {progress?.nextReviewDate ? (
            <span className="font-mono text-xs tabular-nums text-status-yellow-text">
              {copy.workbench.nextReview(formatHumanDate(progress.nextReviewDate, true, lang))}
            </span>
          ) : rating === 'green' ? (
            <span className="font-mono text-xs text-status-green-text">
              {copy.workbench.clearedQueue}
            </span>
          ) : null}
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <Button
            variant={rating === 'green' ? 'green' : 'secondary'}
            onClick={() => onRate(problem.id, 'green')}
            aria-pressed={rating === 'green'}
            className="h-auto min-h-[48px] justify-start whitespace-normal px-3 py-2 text-left"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-status-green" aria-hidden="true" />
            <span className="flex min-w-0 flex-col items-start gap-0.5 leading-snug">
              <span className="text-xs font-semibold">{copy.workbench.greenTitle}</span>
              <span className="text-[11px] font-normal opacity-80">
                {copy.workbench.greenSub}
              </span>
            </span>
          </Button>
          <Button
            variant={rating === 'yellow' ? 'yellow' : 'secondary'}
            onClick={() => onRate(problem.id, 'yellow')}
            aria-pressed={rating === 'yellow'}
            className="h-auto min-h-[48px] justify-start whitespace-normal px-3 py-2 text-left"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-status-yellow" aria-hidden="true" />
            <span className="flex min-w-0 flex-col items-start gap-0.5 leading-snug">
              <span className="text-xs font-semibold">{copy.workbench.yellowTitle}</span>
              <span className="text-[11px] font-normal opacity-80">
                {copy.workbench.yellowSub}
              </span>
            </span>
          </Button>
          <Button
            variant={rating === 'red' ? 'red' : 'secondary'}
            onClick={() => onRate(problem.id, 'red')}
            aria-pressed={rating === 'red'}
            className="h-auto min-h-[48px] justify-start whitespace-normal px-3 py-2 text-left"
          >
            <RotateCcw className="h-4 w-4 shrink-0 text-status-red" aria-hidden="true" />
            <span className="flex min-w-0 flex-col items-start gap-0.5 leading-snug">
              <span className="text-xs font-semibold">{copy.workbench.redTitle}</span>
              <span className="text-[11px] font-normal opacity-80">{copy.workbench.redSub}</span>
            </span>
          </Button>
        </div>

        {/* Progressive Trigger & Notes Disclosure */}
        <div className="border-t border-border/70 pt-2">
          <button
            type="button"
            aria-expanded={notesOpen}
            aria-controls={`notes-drawer-${problem.id}`}
            onClick={() => setNotesOpen((prev) => !prev)}
            className="flex min-h-[36px] w-full items-center justify-between gap-2 rounded-sm px-1 py-1 text-left text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-ring max-lg:min-h-[44px]"
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <NotebookPen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{notesToggleLabel}</span>
              {hasNotes && !notesOpen ? (
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                  aria-hidden="true"
                />
              ) : null}
            </span>
            <span className="inline-flex shrink-0 items-center gap-2">
              {savedNotice ? (
                <span className="text-[11px] font-normal text-status-green-text">
                  {copy.workbench.savedLocally}
                </span>
              ) : null}
              {notesOpen ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
          </button>

          <CollapsibleMotion open={notesOpen} id={`notes-drawer-${problem.id}`}>
            <div className="flex flex-col gap-3 px-1 pb-1 pt-2.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`trigger-${problem.id}`}
                  className="text-xs font-medium text-foreground"
                >
                  {copy.workbench.triggerLabel}
                </label>
                <Input
                  id={`trigger-${problem.id}`}
                  value={progress?.patternTrigger ?? ''}
                  onChange={(e) => handleTriggerChange(e.target.value)}
                  placeholder={copy.workbench.triggerPlaceholder}
                  className="max-lg:min-h-[44px]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`notes-${problem.id}`}
                  className="text-xs font-medium text-muted-foreground"
                >
                  {copy.workbench.notesLabel}
                </label>
                <Textarea
                  id={`notes-${problem.id}`}
                  rows={2}
                  value={progress?.notes ?? ''}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  placeholder={copy.workbench.notesPlaceholder}
                />
              </div>
            </div>
          </CollapsibleMotion>
        </div>
      </div>
    </article>
  );
}
