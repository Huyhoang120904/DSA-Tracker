import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Blocks,
  Calculator,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Layers,
  Lightbulb,
  MessageSquareQuote,
  RotateCcw,
  Sparkles,
  Square,
  Workflow,
} from 'lucide-react';
import {
  DesignProblem,
  Language,
  MasteryRating,
  ProblemProgress,
} from '@/data/types';
import { useTrack } from '@/tracks/TrackContext';
import { formatHumanDate } from '@/lib/dateUtils';
import { getDesignCopy } from '@/lib/i18nDesign';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { DifficultyBadge, MasteryBadge } from '@/components/ui/Status';
import { Md } from '@/components/ui/InlineMarkdown';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import { tabContentVariants } from '@/lib/motion';

export interface DesignWorkbenchProps {
  problem: DesignProblem;
  progress: ProblemProgress | undefined;
  activeTab: string;
  lang: Language;
  onTabChange: (tab: string) => void;
  onRate: (problemId: string, rating: MasteryRating) => void;
  onUpdateNotes: (problemId: string, patch: { patternTrigger?: string; notes?: string }) => void;
  onToggleEdgeCase: (problemId: string, index: number) => void;
  onOpenToolkit?: (buildingBlockId: string) => void;
}

interface WalkthroughStagesState {
  entities: boolean;
  api: boolean;
  hld: boolean;
}

const CLOSED_STAGES: WalkthroughStagesState = {
  entities: false,
  api: false,
  hld: false,
};

const UNDERLINE_TAB_CLASS =
  'min-h-[42px] max-lg:min-h-[44px] rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-2.5 text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground';

function formatBlockFallback(id: string): string {
  return id
    .replace(/^bb-/, '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function DesignWorkbench({
  problem: rawProblem,
  progress,
  activeTab,
  lang,
  onTabChange,
  onRate,
  onUpdateNotes,
  onToggleEdgeCase,
  onOpenToolkit,
}: DesignWorkbenchProps) {
  const track = useTrack();
  const dcopy = getDesignCopy(lang);
  const prefersReduced = useReducedMotion();
  const problem = React.useMemo(
    () => track.localizeItem(rawProblem, lang),
    [track, rawProblem, lang],
  );

  const [hintVisible, setHintVisible] = React.useState(false);
  const [openStages, setOpenStages] = React.useState<WalkthroughStagesState>(CLOSED_STAGES);
  const [openDeepDives, setOpenDeepDives] = React.useState<Record<number, boolean>>({});
  const [copiedApi, setCopiedApi] = React.useState(false);
  const [savedNotice, setSavedNotice] = React.useState(false);

  const copyTimerRef = React.useRef<number | null>(null);
  const savedTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setHintVisible(false);
    setOpenStages(CLOSED_STAGES);
    setOpenDeepDives({});
    setCopiedApi(false);
  }, [problem.id]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  const toolkitMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const item of track.toolkitItems) {
      map.set(item.id, item.name);
    }
    return map;
  }, [track.toolkitItems]);

  const copyApiSketch = async () => {
    try {
      await navigator.clipboard.writeText(problem.apiSketch);
      setCopiedApi(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedApi(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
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

  const revealedStageCount =
    Number(openStages.entities) + Number(openStages.api) + Number(openStages.hld);
  const allStagesOpen = revealedStageCount === 3;

  const revealedDiveCount = problem.deepDives.filter((_, idx) => Boolean(openDeepDives[idx])).length;
  const allDivesOpen =
    problem.deepDives.length > 0 && revealedDiveCount === problem.deepDives.length;

  const toggleAllStages = () => {
    setOpenStages(
      allStagesOpen ? CLOSED_STAGES : { entities: true, api: true, hld: true },
    );
  };

  const toggleAllDives = () => {
    if (allDivesOpen) {
      setOpenDeepDives({});
      return;
    }
    const next: Record<number, boolean> = {};
    problem.deepDives.forEach((_, idx) => {
      next[idx] = true;
    });
    setOpenDeepDives(next);
  };

  const exerciseBadgeVariant =
    problem.exerciseType === 'mock'
      ? 'yellow'
      : problem.exerciseType === 'design'
        ? 'primary'
        : 'neutral';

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
            {problem.title}
          </h2>

          <Button
            asChild
            size="sm"
            variant="default"
            className="min-h-[36px] w-full shrink-0 sm:w-auto max-lg:min-h-[44px]"
          >
            <a href={problem.referenceUrl} target="_blank" rel="noopener noreferrer">
              {dcopy.openReference(problem.referenceSource)}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Button>
        </div>

        {/* Calm metadata row: 3 badges + unboxed typographic metadata */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs">
          <DifficultyBadge difficulty={problem.difficulty} lang={lang} />
          <Badge variant={exerciseBadgeVariant}>
            {problem.exerciseType === 'mock' ? (
              <Sparkles className="h-3 w-3" aria-hidden="true" />
            ) : null}
            {dcopy.exerciseType[problem.exerciseType]}
          </Badge>
          <MasteryBadge rating={rating} lang={lang} />
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-muted-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {dcopy.timeboxLabel(problem.timeboxMinutes)}
          </span>
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="min-w-0 break-words font-medium text-muted-foreground">
            <Md text={problem.pattern} />
          </span>
        </div>

        {/* Borderless building-block chips */}
        {problem.buildingBlocks.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Blocks className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {dcopy.buildingBlocksLabel}
            </span>
            {problem.buildingBlocks.map((blockId) => {
              const label = toolkitMap.get(blockId) ?? formatBlockFallback(blockId);
              if (onOpenToolkit) {
                return (
                  <button
                    key={blockId}
                    type="button"
                    onClick={() => onOpenToolkit(blockId)}
                    title={dcopy.buildingBlockOpenTitle(label)}
                    className="inline-flex min-h-[26px] items-center rounded-sm bg-surface-elevated/80 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:bg-surface-elevated hover:text-primary focus-ring max-lg:min-h-[44px] max-lg:px-3"
                  >
                    {label}
                  </button>
                );
              }
              return (
                <span
                  key={blockId}
                  className="inline-flex min-h-[24px] items-center rounded-sm bg-surface-elevated/80 px-2 py-0.5 text-[11px] font-medium text-foreground"
                >
                  {label}
                </span>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Underline Tabbed Workspace */}
      <Tabs value={activeTab} onValueChange={onTabChange}>
        <div className="no-scrollbar overflow-x-auto border-b border-border px-4 sm:px-5">
          <TabsList className="h-auto gap-4 rounded-none border-0 bg-transparent p-0 sm:gap-5">
            <TabsTrigger value="prompt" className={UNDERLINE_TAB_CLASS}>
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {dcopy.tabs.prompt}
            </TabsTrigger>
            <TabsTrigger value="walkthrough" className={UNDERLINE_TAB_CLASS}>
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              {dcopy.tabs.walkthrough}
            </TabsTrigger>
            <TabsTrigger value="deepDives" className={UNDERLINE_TAB_CLASS}>
              <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              {dcopy.tabs.deepDives(problem.deepDives.length)}
            </TabsTrigger>
            <TabsTrigger value="checklist" className={UNDERLINE_TAB_CLASS}>
              <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
              {dcopy.tabs.checklist(checkedSet.size, problem.edgeCases.length)}
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="px-4 py-4 sm:px-5 sm:py-5">
          {/* (a) Prompt & Requirements — unified calm Read document */}
          <TabsContent value="prompt">
            <div className="flex max-w-[72ch] flex-col divide-y divide-border">
              <section className="pb-4">
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {dcopy.promptTab.promptHeading}
                </h3>
                <p className="text-sm leading-relaxed text-foreground">
                  <Md text={problem.prompt} />
                </p>
              </section>

              <div className="grid gap-5 py-4 md:grid-cols-2">
                <section>
                  <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-foreground">
                    {dcopy.promptTab.frHeading}
                  </h3>
                  <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground">
                    {problem.functionalRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 break-words">
                          <Md text={req} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-foreground">
                    {dcopy.promptTab.nfrHeading}
                  </h3>
                  <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground">
                    {problem.nonFunctionalRequirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-status-yellow"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 break-words">
                          <Md text={req} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* Softly tinted borderless Estimation callout */}
              <div className="py-4">
                <section className="rounded-md bg-primary-soft/35 px-4 py-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Calculator className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      {dcopy.promptTab.estimationHeading}
                    </h3>
                    <span className="text-[11px] font-medium text-primary">
                      {dcopy.promptTab.estimationBadge}
                    </span>
                  </div>
                  <p className="whitespace-pre-line break-words font-mono text-xs leading-relaxed tabular-nums text-foreground">
                    <Md text={problem.estimation} />
                  </p>
                </section>
              </div>

              {/* Hairline Progressive Hint Reveal */}
              <div className="pt-4">
                <AnimatePresence mode="wait" initial={false}>
                  {hintVisible ? (
                    <motion.div
                      key="sd-hint-open"
                      {...hintMotionProps}
                      className="flex flex-col gap-3"
                    >
                      <p className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
                        <Lightbulb
                          className="mt-0.5 h-4 w-4 shrink-0 text-status-yellow"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 break-words">
                          <Md text={problem.hint} />
                        </span>
                      </p>
                      <div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setHintVisible(false)}
                          className="h-8 px-2.5 text-xs max-lg:min-h-[44px]"
                        >
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          {dcopy.promptTab.hideHint}
                        </Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="sd-hint-closed"
                      {...hintMotionProps}
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <p className="min-w-0 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {dcopy.promptTab.hintPrompt}
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setHintVisible(true)}
                        className="min-h-[36px] shrink-0 max-lg:min-h-[44px]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {dcopy.promptTab.revealHint}
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </TabsContent>

          {/* (b) Design Walkthrough — flat hairline accordions */}
          <TabsContent value="walkthrough">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">{dcopy.walkthroughTab.intro}</p>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {dcopy.walkthroughTab.stageCount(revealedStageCount, 3)}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleAllStages}
                  className="h-8 px-2.5 text-xs max-lg:min-h-[44px]"
                >
                  {allStagesOpen ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      {dcopy.walkthroughTab.hideAll}
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {dcopy.walkthroughTab.revealAll}
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="divide-y divide-border border-t border-border">
              {/* Stage 1: Core Entities */}
              <section>
                <button
                  type="button"
                  aria-expanded={openStages.entities}
                  onClick={() => setOpenStages((s) => ({ ...s, entities: !s.entities }))}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-sm px-1 py-3 text-left transition-colors hover:bg-surface-elevated/40 focus-ring"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Database className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-foreground">
                        {dcopy.walkthroughTab.stageEntities}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {dcopy.walkthroughTab.stageEntitiesHint}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
                    <span className="hidden sm:inline">
                      {openStages.entities
                        ? dcopy.walkthroughTab.hideStage
                        : dcopy.walkthroughTab.revealStage}
                    </span>
                    {openStages.entities ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                <CollapsibleMotion open={openStages.entities}>
                  <div className="pb-4 pl-6 pt-1 sm:pl-7">
                    <div className="flex flex-wrap gap-2">
                      {problem.coreEntities.map((entity, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center rounded-sm bg-surface-elevated/80 px-2 py-1 font-mono text-xs text-foreground"
                        >
                          <Md text={entity} />
                        </span>
                      ))}
                    </div>
                  </div>
                </CollapsibleMotion>
              </section>

              {/* Stage 2: API / Schema */}
              <section>
                <button
                  type="button"
                  aria-expanded={openStages.api}
                  onClick={() => setOpenStages((s) => ({ ...s, api: !s.api }))}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-sm px-1 py-3 text-left transition-colors hover:bg-surface-elevated/40 focus-ring"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Code2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-foreground">
                        {dcopy.walkthroughTab.stageApi}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {dcopy.walkthroughTab.stageApiHint}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
                    <span className="hidden sm:inline">
                      {openStages.api
                        ? dcopy.walkthroughTab.hideStage
                        : dcopy.walkthroughTab.revealStage}
                    </span>
                    {openStages.api ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                <CollapsibleMotion open={openStages.api}>
                  <div className="pb-4 pt-1 sm:pl-7">
                    <div className="overflow-hidden rounded-md border border-border/70 bg-background/80">
                      <div className="flex items-center justify-between gap-2 border-b border-border/70 px-3 py-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          {dcopy.walkthroughTab.apiBlockHeader}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={copyApiSketch}
                          className="h-7 shrink-0 px-2 text-xs max-lg:min-h-[44px]"
                        >
                          {copiedApi ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-status-green" aria-hidden="true" />
                              {dcopy.walkthroughTab.copied}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              {dcopy.walkthroughTab.copy}
                            </>
                          )}
                        </Button>
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground">
                        <code>{problem.apiSketch}</code>
                      </pre>
                    </div>
                  </div>
                </CollapsibleMotion>
              </section>

              {/* Stage 3: High-Level Design */}
              <section>
                <button
                  type="button"
                  aria-expanded={openStages.hld}
                  onClick={() => setOpenStages((s) => ({ ...s, hld: !s.hld }))}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-sm px-1 py-3 text-left transition-colors hover:bg-surface-elevated/40 focus-ring"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Workflow className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-foreground">
                        {dcopy.walkthroughTab.stageHld}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {dcopy.walkthroughTab.stageHldHint}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
                    <span className="hidden sm:inline">
                      {openStages.hld
                        ? dcopy.walkthroughTab.hideStage
                        : dcopy.walkthroughTab.revealStage}
                    </span>
                    {openStages.hld ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                <CollapsibleMotion open={openStages.hld}>
                  <div className="pb-4 pl-6 pt-1 sm:pl-7">
                    <ol className="flex flex-col gap-2.5 text-sm leading-relaxed text-foreground">
                      {problem.highLevelDesign.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-surface-elevated/80 font-mono text-[11px] font-semibold tabular-nums text-foreground">
                            {idx + 1}
                          </span>
                          <span className="min-w-0 break-words">
                            <Md text={step} />
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </CollapsibleMotion>
              </section>
            </div>
          </TabsContent>

          {/* (c) Deep Dives — flat hairline Q&A rows */}
          <TabsContent value="deepDives">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">{dcopy.deepDivesTab.intro}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleAllDives}
                className="h-8 px-2.5 text-xs max-lg:min-h-[44px]"
              >
                {allDivesOpen ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    {dcopy.deepDivesTab.hideAll}
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {dcopy.deepDivesTab.revealAll}
                  </>
                )}
              </Button>
            </div>

            <div className="divide-y divide-border border-t border-border">
              {problem.deepDives.map((dive, idx) => {
                const isOpen = Boolean(openDeepDives[idx]);
                return (
                  <section key={idx} className="py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                        {dcopy.deepDivesTab.questionLabel(idx + 1)}
                      </span>
                      <Button
                        variant={isOpen ? 'ghost' : 'secondary'}
                        size="sm"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenDeepDives((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="h-8 px-2.5 text-xs max-lg:min-h-[44px]"
                      >
                        {isOpen ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            {dcopy.deepDivesTab.hideAnswer}
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            {dcopy.deepDivesTab.revealAnswer}
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="mt-2 max-w-[72ch] text-sm font-medium leading-relaxed text-foreground">
                      <Md text={dive.question} />
                    </p>

                    <CollapsibleMotion open={isOpen}>
                      <div className="mt-2.5 rounded-md bg-surface-elevated/40 px-3.5 py-3">
                        <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-primary">
                          {dcopy.deepDivesTab.answerLabel}
                        </span>
                        <p className="max-w-[72ch] whitespace-pre-line text-sm leading-relaxed text-foreground">
                          <Md text={dive.answer} />
                        </p>
                      </div>
                    </CollapsibleMotion>
                  </section>
                );
              })}
            </div>
          </TabsContent>

          {/* (d) Checklist & Notes */}
          <TabsContent value="checklist">
            <div>
              <p className="mb-2 text-xs text-muted-foreground">{dcopy.checklistTab.edgesPrompt}</p>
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
                        <span
                          className={cn(
                            'min-w-0 break-words leading-relaxed',
                            checked && 'line-through opacity-85',
                          )}
                        >
                          <Md text={edge} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* 1-Line Pattern Trigger & Notes */}
            <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`trigger-${problem.id}`}
                    className="text-xs font-medium text-foreground"
                  >
                    {dcopy.checklistTab.triggerLabel}
                  </label>
                  {savedNotice ? (
                    <span className="text-[11px] text-status-green-text">
                      {dcopy.checklistTab.savedLocally}
                    </span>
                  ) : null}
                </div>
                <Input
                  id={`trigger-${problem.id}`}
                  value={progress?.patternTrigger ?? ''}
                  onChange={(e) => handleTriggerChange(e.target.value)}
                  placeholder={dcopy.checklistTab.triggerPlaceholder}
                  className="max-lg:min-h-[44px]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`notes-${problem.id}`}
                  className="text-xs font-medium text-muted-foreground"
                >
                  {dcopy.checklistTab.notesLabel}
                </label>
                <Textarea
                  id={`notes-${problem.id}`}
                  rows={3}
                  value={progress?.notes ?? ''}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  placeholder={dcopy.checklistTab.notesPlaceholder}
                />
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>

      {/* Persistent Mastery Rating & Spaced Repetition Footer */}
      <div className="flex flex-col gap-3 rounded-b-lg border-t border-border bg-surface-elevated/20 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">
            {dcopy.checklistTab.rateHeading}
          </span>
          {progress?.nextReviewDate ? (
            <span className="font-mono text-xs tabular-nums text-status-yellow-text">
              {dcopy.checklistTab.nextReview(
                formatHumanDate(progress.nextReviewDate, true, lang),
              )}
            </span>
          ) : rating === 'green' ? (
            <span className="font-mono text-xs text-status-green-text">
              {dcopy.checklistTab.clearedQueue}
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
              <span className="text-xs font-semibold">{dcopy.checklistTab.greenTitle}</span>
              <span className="text-[11px] font-normal opacity-80">
                {dcopy.checklistTab.greenSub}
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
              <span className="text-xs font-semibold">{dcopy.checklistTab.yellowTitle}</span>
              <span className="text-[11px] font-normal opacity-80">
                {dcopy.checklistTab.yellowSub}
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
              <span className="text-xs font-semibold">{dcopy.checklistTab.redTitle}</span>
              <span className="text-[11px] font-normal opacity-80">
                {dcopy.checklistTab.redSub}
              </span>
            </span>
          </Button>
        </div>
      </div>
    </article>
  );
}
