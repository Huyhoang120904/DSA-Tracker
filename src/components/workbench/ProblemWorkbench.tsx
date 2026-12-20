import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ExternalLink,
  Lightbulb,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Copy,
  Check,
  BookOpen,
  Square,
  CheckSquare,
  Sparkles,
} from 'lucide-react';
import { Language, MasteryRating, Problem, ProblemProgress, TechResource } from '@/data/types';
import { useTrack } from '@/tracks/TrackContext';
import { formatHumanDate } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { DifficultyBadge, MasteryBadge } from '@/components/ui/Status';
import { Md } from '@/components/ui/InlineMarkdown';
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
  const problem = React.useMemo(() => track.localizeItem(rawProblem, lang), [track, rawProblem, lang]);
  const [hintVisible, setHintVisible] = React.useState(false);
  const [copiedTemplate, setCopiedTemplate] = React.useState(false);
  const [savedNotice, setSavedNotice] = React.useState(false);

  React.useEffect(() => {
    setHintVisible(false);
    setCopiedTemplate(false);
  }, [problem.id]);

  const relatedResources: TechResource[] = React.useMemo(() => {
    return track.resources.filter((r) =>
      r.topics.some(
        (t) =>
          t.toLowerCase() === problem.topic.toLowerCase() ||
          t.toLowerCase().includes(problem.topic.split(' ')[0].toLowerCase()),
      ),
    ).slice(0, 6);
  }, [track.resources, problem.topic]);

  const copyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(problem.pythonTemplate);
      setCopiedTemplate(true);
      window.setTimeout(() => setCopiedTemplate(false), 1800);
    } catch {
      // Fallback ignored in restricted contexts
    }
  };

  const handleTriggerChange = (val: string) => {
    onUpdateNotes(problem.id, { patternTrigger: val });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1000);
  };

  const handleNotesChange = (val: string) => {
    onUpdateNotes(problem.id, { notes: val });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1000);
  };

  const rating = progress?.rating ?? 'none';
  const checkedSet = new Set(progress?.checkedEdgeCases ?? []);

  return (
    <article className="rounded-lg border border-border bg-surface">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              <span className="mr-2 font-mono text-base font-medium tabular-nums text-muted-foreground">
                #{problem.leetcodeNum}
              </span>
              {problem.title}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <DifficultyBadge difficulty={problem.difficulty} lang={lang} />
              <Badge variant="primary">
                <Md text={problem.pattern} />
              </Badge>
              <Badge variant="mono">
                {copy.workbench.timePrefix} {problem.timeComplexity}
              </Badge>
              <Badge variant="mono">
                {copy.workbench.spacePrefix} {problem.spaceComplexity}
              </Badge>
              {problem.isMockSession ? (
                <Badge variant="yellow">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {copy.badges.mock}
                </Badge>
              ) : null}
              <MasteryBadge rating={rating} lang={lang} />
            </div>
          </div>

          <Button asChild size="sm" variant="default" className="min-h-[38px] w-full sm:w-auto">
            <a href={problem.leetcodeUrl} target="_blank" rel="noopener noreferrer">
              {copy.workbench.openLeetCode}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>{copy.workbench.pythonTools}</span>
          {problem.pythonToolkit.map((tool) => (
            <code
              key={tool}
              className="rounded-sm border border-border bg-surface-elevated px-1.5 py-0.5 text-[11px] text-foreground"
            >
              {tool}
            </code>
          ))}
        </div>
      </div>

      {/* Tabbed Study Workspace */}
      <div className="p-4 sm:p-5">
        <Tabs value={activeTab} onValueChange={onTabChange}>
          <div className="no-scrollbar overflow-x-auto pb-1">
            <TabsList>
              <TabsTrigger value="hint" className="min-h-[34px]">
                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.workbench.tabHint}
              </TabsTrigger>
              <TabsTrigger value="edges" className="min-h-[34px]">
                <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.workbench.tabEdges(checkedSet.size, problem.edgeCases.length)}
              </TabsTrigger>
              <TabsTrigger value="template" className="min-h-[34px]">
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.workbench.tabTemplate}
              </TabsTrigger>
              <TabsTrigger value="docs" className="min-h-[34px]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.workbench.tabDocs(relatedResources.length)}
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="hint" className="mt-4">
            <div className="rounded-md border border-border bg-background p-4">
              <AnimatePresence mode="wait" initial={false}>
                {hintVisible ? (
                  <motion.div
                    key="hint-open"
                    variants={tabContentVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="flex flex-col gap-3"
                  >
                    <p className="max-w-[70ch] text-sm leading-relaxed text-foreground">
                      <Md text={problem.hint} />
                    </p>
                    <div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setHintVisible(false)}
                        className="h-8 px-2.5 text-xs"
                      >
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.workbench.hideHint}
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="hint-closed"
                    variants={tabContentVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="flex flex-wrap items-center justify-between gap-3"
                  >
                    <p className="text-sm text-muted-foreground">{copy.workbench.hintPrompt}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setHintVisible(true)}
                      className="min-h-[36px]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.workbench.revealHint}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="edges" className="mt-4">
            <p className="mb-3 text-xs text-muted-foreground">{copy.workbench.edgesPrompt}</p>
            <ul className="flex flex-col gap-2">
              {problem.edgeCases.map((edge, idx) => {
                const checked = checkedSet.has(idx);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => onToggleEdgeCase(problem.id, idx)}
                      className={cn(
                        'flex min-h-[44px] w-full items-start gap-2.5 rounded-md border px-3 py-2.5 text-left text-sm transition-colors focus-ring',
                        checked
                          ? 'border-status-green/35 bg-status-green-soft text-status-green-text'
                          : 'border-border bg-background text-foreground hover:border-border-strong',
                      )}
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      )}
                      <span className={cn(checked && 'line-through opacity-90')}>
                        <Md text={edge} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </TabsContent>

          <TabsContent value="template" className="mt-4">
            <div className="overflow-hidden rounded-md border border-border bg-background">
              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                <span className="font-mono text-xs text-muted-foreground">
                  solution.py · {problem.pattern}
                </span>
                <Button variant="ghost" size="sm" onClick={copyTemplate} className="h-7 px-2 text-xs">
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

          <TabsContent value="docs" className="mt-4">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {relatedResources.map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-1 rounded-md border border-border bg-background p-3 transition-colors hover:border-border-strong focus-ring"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-foreground group-hover:text-primary">
                      {res.title}
                    </span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {copy.resources.categoryLabels[res.category]} · {res.source}
                  </span>
                </a>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Mastery Rating & Spaced Repetition Bar */}
        <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5">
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
              className="min-h-[48px] justify-start py-2"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-status-green" aria-hidden="true" />
              <span className="flex flex-col items-start leading-tight">
                <span className="text-xs font-semibold">{copy.workbench.greenTitle}</span>
                <span className="text-[11px] font-normal opacity-80">{copy.workbench.greenSub}</span>
              </span>
            </Button>
            <Button
              variant={rating === 'yellow' ? 'yellow' : 'secondary'}
              onClick={() => onRate(problem.id, 'yellow')}
              aria-pressed={rating === 'yellow'}
              className="min-h-[48px] justify-start py-2"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-status-yellow" aria-hidden="true" />
              <span className="flex flex-col items-start leading-tight">
                <span className="text-xs font-semibold">{copy.workbench.yellowTitle}</span>
                <span className="text-[11px] font-normal opacity-80">{copy.workbench.yellowSub}</span>
              </span>
            </Button>
            <Button
              variant={rating === 'red' ? 'red' : 'secondary'}
              onClick={() => onRate(problem.id, 'red')}
              aria-pressed={rating === 'red'}
              className="min-h-[48px] justify-start py-2"
            >
              <RotateCcw className="h-4 w-4 shrink-0 text-status-red" aria-hidden="true" />
              <span className="flex flex-col items-start leading-tight">
                <span className="text-xs font-semibold">{copy.workbench.redTitle}</span>
                <span className="text-[11px] font-normal opacity-80">{copy.workbench.redSub}</span>
              </span>
            </Button>
          </div>

          {/* 1-Line Pattern Trigger & Notes */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`trigger-${problem.id}`}
                  className="text-xs font-medium text-foreground"
                >
                  {copy.workbench.triggerLabel}
                </label>
                {savedNotice ? (
                  <span className="text-[11px] text-status-green-text">
                    {copy.workbench.savedLocally}
                  </span>
                ) : null}
              </div>
              <Input
                id={`trigger-${problem.id}`}
                value={progress?.patternTrigger ?? ''}
                onChange={(e) => handleTriggerChange(e.target.value)}
                placeholder={copy.workbench.triggerPlaceholder}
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
        </div>
      </div>
    </article>
  );
}
