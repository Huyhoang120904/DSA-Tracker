import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  Lightbulb,
  ListChecks,
  MessageSquareQuote,
  RotateCcw,
  Server,
  Sparkles,
  Square,
  Terminal,
  Wrench,
} from 'lucide-react';
import {
  LabExercise,
  Language,
  MasteryRating,
  ProblemProgress,
} from '@/data/types';
import { useTrack } from '@/tracks/TrackContext';
import { formatHumanDate } from '@/lib/dateUtils';
import { getLabCopy } from '@/lib/i18nLab';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { DifficultyBadge, MasteryBadge } from '@/components/ui/Status';
import { Md } from '@/components/ui/InlineMarkdown';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import { tabContentVariants } from '@/lib/motion';

export interface LabWorkbenchProps {
  problem: LabExercise;
  progress: ProblemProgress | undefined;
  activeTab: string;
  lang: Language;
  onTabChange: (tab: string) => void;
  onRate: (problemId: string, rating: MasteryRating) => void;
  onUpdateNotes: (problemId: string, patch: { patternTrigger?: string; notes?: string }) => void;
  onToggleEdgeCase: (problemId: string, index: number) => void;
  onOpenToolkit?: (toolId: string) => void;
}

interface StepsDisclosureState {
  config: boolean;
  verification: boolean;
}

const CLOSED_DISCLOSURE: StepsDisclosureState = {
  config: false,
  verification: false,
};

const UNDERLINE_TAB_CLASS =
  'min-h-[42px] max-lg:min-h-[44px] rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-2.5 text-xs font-medium text-muted-foreground hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground';

function formatToolFallback(id: string): string {
  return id
    .replace(/^do-tool-/, '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function LabWorkbench({
  problem: rawProblem,
  progress,
  activeTab,
  lang,
  onTabChange,
  onRate,
  onUpdateNotes,
  onToggleEdgeCase,
  onOpenToolkit,
}: LabWorkbenchProps) {
  const track = useTrack();
  const lcopy = getLabCopy(lang);
  const prefersReduced = useReducedMotion();
  const problem = React.useMemo(
    () => track.localizeItem(rawProblem, lang),
    [track, rawProblem, lang],
  );

  const [hintVisible, setHintVisible] = React.useState(false);
  const [openDisclosure, setOpenDisclosure] =
    React.useState<StepsDisclosureState>(CLOSED_DISCLOSURE);
  const [openTroubleshooting, setOpenTroubleshooting] = React.useState<Record<number, boolean>>(
    {},
  );
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [savedNotice, setSavedNotice] = React.useState(false);

  const copyTimerRef = React.useRef<number | null>(null);
  const savedTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setHintVisible(false);
    setOpenDisclosure(CLOSED_DISCLOSURE);
    setOpenTroubleshooting({});
    setCopiedKey(null);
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

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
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

  const revealedDisclosureCount =
    Number(openDisclosure.config) + Number(openDisclosure.verification);
  const allDisclosuresOpen = revealedDisclosureCount === 2;

  const revealedTroubleshootingCount = problem.troubleshooting.filter((_, idx) =>
    Boolean(openTroubleshooting[idx]),
  ).length;
  const allTroubleshootingOpen =
    problem.troubleshooting.length > 0 &&
    revealedTroubleshootingCount === problem.troubleshooting.length;

  const toggleAllDisclosures = () => {
    setOpenDisclosure(
      allDisclosuresOpen ? CLOSED_DISCLOSURE : { config: true, verification: true },
    );
  };

  const toggleAllTroubleshooting = () => {
    if (allTroubleshootingOpen) {
      setOpenTroubleshooting({});
      return;
    }
    const next: Record<number, boolean> = {};
    problem.troubleshooting.forEach((_, idx) => {
      next[idx] = true;
    });
    setOpenTroubleshooting(next);
  };

  const exerciseBadgeVariant =
    problem.exerciseType === 'mock'
      ? 'yellow'
      : problem.exerciseType === 'incident'
        ? 'red'
        : problem.exerciseType === 'lab'
          ? 'primary'
          : 'neutral';

  const exerciseBadgeIcon =
    problem.exerciseType === 'mock' ? (
      <Sparkles className="h-3 w-3" aria-hidden="true" />
    ) : problem.exerciseType === 'incident' ? (
      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
    ) : problem.exerciseType === 'lab' ? (
      <Terminal className="h-3 w-3" aria-hidden="true" />
    ) : (
      <Wrench className="h-3 w-3" aria-hidden="true" />
    );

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
              {lcopy.openReference(problem.referenceSource)}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Button>
        </div>

        {/* Calm metadata row: Difficulty + ExerciseType + Mastery + Timebox + Pattern */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs">
          <DifficultyBadge difficulty={problem.difficulty} lang={lang} />
          <Badge variant={exerciseBadgeVariant}>
            {exerciseBadgeIcon}
            {lcopy.exerciseType[problem.exerciseType]}
          </Badge>
          <MasteryBadge rating={rating} lang={lang} />
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-muted-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {lcopy.timeboxLabel(problem.timeboxMinutes)}
          </span>
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="min-w-0 break-words font-medium text-muted-foreground">
            <Md text={problem.pattern} />
          </span>
        </div>

        {/* Monospace environment strip */}
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span className="inline-flex shrink-0 items-center gap-1">
            <Server className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {lcopy.environmentLabel}
          </span>
          <code className="min-w-0 max-w-full break-words rounded-sm bg-surface-elevated/80 px-2 py-0.5 font-mono text-[11px] text-foreground">
            {problem.environment}
          </code>
        </div>

        {/* Clickable Day-0 DevOps Toolkit chips */}
        {problem.tools.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {lcopy.toolsLabel}
            </span>
            {problem.tools.map((toolId) => {
              const label = toolkitMap.get(toolId) ?? formatToolFallback(toolId);
              if (onOpenToolkit) {
                return (
                  <button
                    key={toolId}
                    type="button"
                    onClick={() => onOpenToolkit(toolId)}
                    title={lcopy.toolOpenTitle(label)}
                    className="inline-flex min-h-[26px] items-center rounded-sm bg-surface-elevated/80 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:bg-surface-elevated hover:text-primary focus-ring max-lg:min-h-[44px] max-lg:px-3"
                  >
                    {label}
                  </button>
                );
              }
              return (
                <span
                  key={toolId}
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
            <TabsTrigger value="brief" className={UNDERLINE_TAB_CLASS}>
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {lcopy.tabs.brief}
            </TabsTrigger>
            <TabsTrigger value="steps" className={UNDERLINE_TAB_CLASS}>
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              {lcopy.tabs.steps}
            </TabsTrigger>
            <TabsTrigger value="troubleshooting" className={UNDERLINE_TAB_CLASS}>
              <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              {lcopy.tabs.troubleshooting(problem.troubleshooting.length)}
            </TabsTrigger>
            <TabsTrigger value="checklist" className={UNDERLINE_TAB_CLASS}>
              <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
              {lcopy.tabs.checklist(checkedSet.size, problem.edgeCases.length)}
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="px-4 py-4 sm:px-5 sm:py-5">
          {/* (a) Lab Brief — Objective, Environment & Prerequisites, Progressive Hint */}
          <TabsContent value="brief">
            <div className="flex max-w-[72ch] flex-col divide-y divide-border">
              <section className="pb-4">
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {lcopy.briefTab.objectiveHeading}
                </h3>
                <p className="text-sm leading-relaxed text-foreground">
                  <Md text={problem.objective} />
                </p>
              </section>

              <section className="flex flex-col gap-3 py-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
                  {lcopy.briefTab.environmentHeading}
                </h3>
                <div>
                  <Badge variant="mono" className="max-w-full whitespace-normal break-words py-1">
                    <Server className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{problem.environment}</span>
                  </Badge>
                </div>
                <div className="flex flex-col gap-2">
                  <h4 className="text-xs font-medium text-muted-foreground">
                    {lcopy.briefTab.prerequisitesHeading}
                  </h4>
                  <ul className="flex flex-col gap-2 text-sm leading-relaxed text-foreground">
                    {problem.prerequisites.map((prereq, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 break-words">
                          <Md text={prereq} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* Hairline Progressive Hint Reveal */}
              <div className="pt-4">
                <AnimatePresence mode="wait" initial={false}>
                  {hintVisible ? (
                    <motion.div
                      key="lab-hint-open"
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
                          {lcopy.briefTab.hideHint}
                        </Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="lab-hint-closed"
                      {...hintMotionProps}
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <p className="min-w-0 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {lcopy.briefTab.hintPrompt}
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setHintVisible(true)}
                        className="min-h-[36px] shrink-0 max-lg:min-h-[44px]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {lcopy.briefTab.revealHint}
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </TabsContent>

          {/* (b) Steps & Config — visible numbered steps + collapsed-by-default accordions */}
          <TabsContent value="steps">
            <section className="max-w-[72ch] pb-5">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-foreground">
                {lcopy.stepsTab.stepsHeading}
              </h3>
              <ol className="flex flex-col gap-2.5 text-sm leading-relaxed text-foreground">
                {problem.steps.map((step, idx) => (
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
            </section>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">{lcopy.stepsTab.accordionsIntro}</p>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {lcopy.stepsTab.stageCount(revealedDisclosureCount, 2)}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleAllDisclosures}
                  className="h-8 px-2.5 text-xs max-lg:min-h-[44px]"
                >
                  {allDisclosuresOpen ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      {lcopy.stepsTab.hideAll}
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {lcopy.stepsTab.revealAll}
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="divide-y divide-border border-t border-border">
              {/* Accordion 1: Config Skeleton (collapsed by default) */}
              <section>
                <button
                  type="button"
                  aria-expanded={openDisclosure.config}
                  onClick={() => setOpenDisclosure((s) => ({ ...s, config: !s.config }))}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-sm px-1 py-3 text-left transition-colors hover:bg-surface-elevated/40 focus-ring"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <FileCode2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-foreground">
                        {lcopy.stepsTab.configHeading}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {lcopy.stepsTab.configHint}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
                    <span className="hidden sm:inline">
                      {openDisclosure.config
                        ? lcopy.stepsTab.hideSection
                        : lcopy.stepsTab.revealSection}
                    </span>
                    {openDisclosure.config ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                <CollapsibleMotion open={openDisclosure.config}>
                  <div className="pb-4 pt-1 sm:pl-7">
                    <div className="overflow-hidden rounded-md border border-border/70 bg-background/80">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="truncate font-mono text-xs text-foreground">
                            {problem.configSkeleton.filename}
                          </span>
                          <span className="shrink-0 rounded-sm bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] uppercase text-muted-foreground">
                            {problem.configSkeleton.language}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyText('config', problem.configSkeleton.code)}
                          aria-label={lcopy.stepsTab.copyConfigAria(problem.configSkeleton.filename)}
                          className="h-7 shrink-0 px-2 text-xs max-lg:min-h-[44px]"
                        >
                          {copiedKey === 'config' ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-status-green" aria-hidden="true" />
                              {lcopy.stepsTab.copied}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              {lcopy.stepsTab.copy}
                            </>
                          )}
                        </Button>
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground">
                        <code>{problem.configSkeleton.code}</code>
                      </pre>
                    </div>
                  </div>
                </CollapsibleMotion>
              </section>

              {/* Accordion 2: Verification Checks (collapsed by default) */}
              <section>
                <button
                  type="button"
                  aria-expanded={openDisclosure.verification}
                  onClick={() =>
                    setOpenDisclosure((s) => ({ ...s, verification: !s.verification }))
                  }
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-sm px-1 py-3 text-left transition-colors hover:bg-surface-elevated/40 focus-ring"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Terminal className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-foreground">
                        {lcopy.stepsTab.verificationHeading}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {lcopy.stepsTab.verificationHint(problem.verificationChecks.length)}
                      </span>
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
                    <span className="hidden sm:inline">
                      {openDisclosure.verification
                        ? lcopy.stepsTab.hideSection
                        : lcopy.stepsTab.revealSection}
                    </span>
                    {openDisclosure.verification ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
                <CollapsibleMotion open={openDisclosure.verification}>
                  <div className="flex flex-col divide-y divide-border pb-2 pt-1 sm:pl-7">
                    {problem.verificationChecks.map((check, idx) => {
                      const checkKey = `check-${idx}`;
                      const isCopied = copiedKey === checkKey;
                      return (
                        <div key={idx} className="py-3 first:pt-1">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                              {lcopy.stepsTab.checkLabel(idx + 1)}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyText(checkKey, check.command)}
                              aria-label={lcopy.stepsTab.copyCommandAria(idx + 1)}
                              className="h-7 shrink-0 px-2 text-xs max-lg:min-h-[44px]"
                            >
                              {isCopied ? (
                                <>
                                  <Check
                                    className="h-3.5 w-3.5 text-status-green"
                                    aria-hidden="true"
                                  />
                                  {lcopy.stepsTab.copied}
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  {lcopy.stepsTab.copy}
                                </>
                              )}
                            </Button>
                          </div>
                          <pre className="overflow-x-auto rounded-md border border-border/70 bg-background/80 px-3 py-2.5 font-mono text-xs leading-relaxed text-foreground">
                            <code>
                              <span className="select-none text-primary">$ </span>
                              {check.command}
                            </code>
                          </pre>
                          <div className="mt-2 rounded-md bg-surface-elevated/40 px-3 py-2">
                            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                              {lcopy.stepsTab.expectedLabel}
                            </span>
                            <p className="max-w-[72ch] whitespace-pre-line break-words font-mono text-xs leading-relaxed text-foreground">
                              <Md text={check.expected} />
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CollapsibleMotion>
              </section>
            </div>
          </TabsContent>

          {/* (c) Troubleshooting — flat hairline Q&A rows */}
          <TabsContent value="troubleshooting">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">{lcopy.troubleshootingTab.intro}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleAllTroubleshooting}
                className="h-8 px-2.5 text-xs max-lg:min-h-[44px]"
              >
                {allTroubleshootingOpen ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    {lcopy.troubleshootingTab.hideAll}
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {lcopy.troubleshootingTab.revealAll}
                  </>
                )}
              </Button>
            </div>

            <div className="divide-y divide-border border-t border-border">
              {problem.troubleshooting.map((item, idx) => {
                const isOpen = Boolean(openTroubleshooting[idx]);
                return (
                  <section key={idx} className="py-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                        {lcopy.troubleshootingTab.questionLabel(idx + 1)}
                      </span>
                      <Button
                        variant={isOpen ? 'ghost' : 'secondary'}
                        size="sm"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenTroubleshooting((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="h-8 px-2.5 text-xs max-lg:min-h-[44px]"
                      >
                        {isOpen ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            {lcopy.troubleshootingTab.hideAnswer}
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            {lcopy.troubleshootingTab.revealAnswer}
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="mt-2 max-w-[72ch] text-sm font-medium leading-relaxed text-foreground">
                      <Md text={item.question} />
                    </p>

                    <CollapsibleMotion open={isOpen}>
                      <div className="mt-2.5 rounded-md bg-surface-elevated/40 px-3.5 py-3">
                        <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-primary">
                          {lcopy.troubleshootingTab.answerLabel}
                        </span>
                        <p className="max-w-[72ch] whitespace-pre-line text-sm leading-relaxed text-foreground">
                          <Md text={item.answer} />
                        </p>
                      </div>
                    </CollapsibleMotion>
                  </section>
                );
              })}
            </div>
          </TabsContent>

          {/* (d) Hardening & Notes */}
          <TabsContent value="checklist">
            <div>
              <p className="mb-2 text-xs text-muted-foreground">
                {lcopy.checklistTab.edgesPrompt}
              </p>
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
                    {lcopy.checklistTab.triggerLabel}
                  </label>
                  {savedNotice ? (
                    <span className="text-[11px] text-status-green-text">
                      {lcopy.checklistTab.savedLocally}
                    </span>
                  ) : null}
                </div>
                <Input
                  id={`trigger-${problem.id}`}
                  value={progress?.patternTrigger ?? ''}
                  onChange={(e) => handleTriggerChange(e.target.value)}
                  placeholder={lcopy.checklistTab.triggerPlaceholder}
                  className="max-lg:min-h-[44px]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`notes-${problem.id}`}
                  className="text-xs font-medium text-muted-foreground"
                >
                  {lcopy.checklistTab.notesLabel}
                </label>
                <Textarea
                  id={`notes-${problem.id}`}
                  rows={3}
                  value={progress?.notes ?? ''}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  placeholder={lcopy.checklistTab.notesPlaceholder}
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
            {lcopy.checklistTab.rateHeading}
          </span>
          {progress?.nextReviewDate ? (
            <span className="font-mono text-xs tabular-nums text-status-yellow-text">
              {lcopy.checklistTab.nextReview(
                formatHumanDate(progress.nextReviewDate, true, lang),
              )}
            </span>
          ) : rating === 'green' ? (
            <span className="font-mono text-xs text-status-green-text">
              {lcopy.checklistTab.clearedQueue}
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
              <span className="text-xs font-semibold">{lcopy.checklistTab.greenTitle}</span>
              <span className="text-[11px] font-normal opacity-80">
                {lcopy.checklistTab.greenSub}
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
              <span className="text-xs font-semibold">{lcopy.checklistTab.yellowTitle}</span>
              <span className="text-[11px] font-normal opacity-80">
                {lcopy.checklistTab.yellowSub}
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
              <span className="text-xs font-semibold">{lcopy.checklistTab.redTitle}</span>
              <span className="text-[11px] font-normal opacity-80">
                {lcopy.checklistTab.redSub}
              </span>
            </span>
          </Button>
        </div>
      </div>
    </article>
  );
}
