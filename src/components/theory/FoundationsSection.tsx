import * as React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  BookOpenText,
  BookText,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  GraduationCap,
  HelpCircle,
  Library,
  Lightbulb,
  MonitorPlay,
  ScrollText,
  Table2,
} from 'lucide-react';
import { DeepReadingKind, Language, ResourceCategory } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/Controls';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import { Md } from '@/components/ui/InlineMarkdown';
import { EASE_OUT_EXPO, SPRING_INDICATOR } from '@/lib/motion';
import { useTrack } from '@/tracks/TrackContext';
import { SectionTocMobileBar, SectionTocSidebar } from './SectionTocSidebar';

interface FoundationsSectionProps {
  lang: Language;
  completedIds: string[];
  bookmarkedIds?: string[];
  onToggleComplete: (topicId: string) => void;
  onMarkAllDone: () => void;
  onToggleBookmark?: (resourceId: string) => void;
  onOpenResources?: () => void;
  onGoToWeek1Theory: () => void;
}

function getResourceBadgeVariant(category: ResourceCategory) {
  if (category === 'Official Docs') return 'primary' as const;
  if (category === 'Core CS') return 'green' as const;
  if (category === 'Visualizer') return 'yellow' as const;
  return 'neutral' as const;
}

function getDeepReadingKindIcon(kind: DeepReadingKind) {
  switch (kind) {
    case 'book':
      return BookOpen;
    case 'blog':
      return FileText;
    case 'paper':
      return ScrollText;
    case 'docs':
      return BookText;
    case 'course':
      return MonitorPlay;
    case 'visualizer':
      return Eye;
  }
}

function getDeepReadingKindVariant(kind: DeepReadingKind) {
  if (kind === 'book' || kind === 'paper') return 'primary' as const;
  if (kind === 'course') return 'green' as const;
  if (kind === 'visualizer') return 'yellow' as const;
  return 'neutral' as const;
}

function getDeepReadingLevelVariant(level: 'core' | 'deep' | 'reference') {
  if (level === 'core') return 'green' as const;
  if (level === 'deep') return 'yellow' as const;
  return 'neutral' as const;
}

export function FoundationsSection({
  lang,
  completedIds,
  bookmarkedIds = [],
  onToggleComplete,
  onMarkAllDone,
  onToggleBookmark,
  onOpenResources,
  onGoToWeek1Theory,
}: FoundationsSectionProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const topics = track.foundations;

  const [selectedId, setSelectedId] = React.useState<string | null>(topics[0]?.id ?? null);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [revealedIds, setRevealedIds] = React.useState<string[]>([]);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (topics.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !topics.some((t) => t.id === selectedId)) {
      setSelectedId(topics[0].id);
    }
  }, [topics, selectedId]);

  React.useEffect(() => {
    setCopiedKey(null);
    setRevealedIds([]);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [selectedId]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const completedSet = React.useMemo(() => new Set(completedIds), [completedIds]);
  const bookmarkedSet = React.useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const completedCount = React.useMemo(
    () => topics.filter((t) => completedSet.has(t.id)).length,
    [topics, completedSet],
  );
  const totalMinutes = React.useMemo(
    () => topics.reduce((sum, t) => sum + t.readMinutes, 0),
    [topics],
  );
  const allDone = topics.length > 0 && completedCount === topics.length;

  const activeIndex = Math.max(
    0,
    topics.findIndex((t) => t.id === selectedId),
  );
  const activeTopic = topics[activeIndex];

  const relatedResources = React.useMemo(() => {
    const ids = activeTopic?.resourceIds ?? [];
    const seen = new Set<string>();
    return ids
      .filter((id) => {
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .map((id) => track.findResource(id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .map((r) => track.localizeResource(r, lang));
  }, [activeTopic?.resourceIds, track, lang]);

  const copyCode = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        copyTimerRef.current = null;
      }, 1600);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const toggleQuiz = (quizId: string) => {
    setRevealedIds((prev) =>
      prev.includes(quizId) ? prev.filter((id) => id !== quizId) : [...prev, quizId],
    );
  };

  const handleJumpToSection = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    event.preventDefault();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  };

  if (topics.length === 0 || !activeTopic) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-lg border border-border bg-surface p-6 text-center">
        <GraduationCap className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">{copy.foundations.emptyTitle}</p>
        <Button size="sm" onClick={onGoToWeek1Theory}>
          <span>{copy.foundations.readyWeek1Cta}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  const isTopicDone = completedSet.has(activeTopic.id);
  const prevTopic = activeIndex > 0 ? topics[activeIndex - 1] : null;
  const nextTopic = activeIndex < topics.length - 1 ? topics[activeIndex + 1] : null;
  const deepReadings = activeTopic.deepReadings ?? [];

  const jumpItems = [
    {
      id: 'foundation-concepts',
      label: copy.foundations.jump.concepts,
      icon: BookOpenText,
      show: true,
    },
    {
      id: 'foundation-comparison',
      label: copy.foundations.jump.comparison,
      icon: Table2,
      show: Boolean(activeTopic.comparisonTable),
    },
    {
      id: 'foundation-examples',
      label: copy.foundations.jump.examples,
      icon: Code2,
      show: Boolean(activeTopic.codeExamples && activeTopic.codeExamples.length > 0),
    },
    {
      id: 'foundation-pitfalls',
      label: copy.foundations.jump.pitfalls,
      icon: AlertTriangle,
      show: true,
    },
    {
      id: 'foundation-quick-check',
      label: copy.foundations.jump.quickCheck,
      icon: HelpCircle,
      show: true,
    },
    {
      id: 'foundation-deep-readings',
      label: copy.foundations.jump.deepReadings,
      icon: BookMarked,
      show: deepReadings.length > 0,
    },
    {
      id: 'foundation-resources',
      label: copy.foundations.jump.resources,
      icon: Library,
      show: relatedResources.length > 0,
    },
  ].filter((item) => item.show);

  return (
    <div className="flex flex-col gap-4">
      {/* Progress Summary Bar */}
      <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary-soft text-primary">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">
                {copy.foundations.tabLabel}
              </h2>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs tabular-nums text-muted-foreground">
                <span>{copy.foundations.progressLabel(completedCount, topics.length)}</span>
                <span aria-hidden="true">·</span>
                <span>{copy.foundations.totalTimeLabel(topics.length, totalMinutes)}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {allDone ? (
              <Badge variant="green" className="gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.foundations.allDoneBadge}
              </Badge>
            ) : (
              <Button variant="outline" size="sm" onClick={onMarkAllDone}>
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.foundations.markAllDone}
              </Button>
            )}
            <Button size="sm" onClick={onGoToWeek1Theory}>
              <span>{copy.foundations.readyWeek1Cta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <ProgressBar
          value={completedCount}
          max={topics.length}
          className="h-1.5"
          indicatorClassName="bg-status-green"
          label={copy.foundations.progressLabel(completedCount, topics.length)}
        />

        {/* Topic Selector Pills */}
        <div
          role="group"
          aria-label={copy.foundations.tabLabel}
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-1 sm:flex-wrap sm:overflow-visible"
        >
          {topics.map((topic) => {
            const isSelected = topic.id === activeTopic.id;
            const isDone = completedSet.has(topic.id);
            const pillLabel = topic.shortTitle?.[lang] ?? topic.badge[lang];
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedId(topic.id)}
                aria-pressed={isSelected}
                title={topic.title[lang]}
                className={cn(
                  'relative inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors focus-ring',
                  isSelected
                    ? 'border-transparent text-primary'
                    : isDone
                      ? 'border-status-green/40 bg-status-green-soft/50 text-status-green-text hover:border-status-green'
                      : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
                )}
              >
                {isSelected ? (
                  <motion.span
                    layoutId="foundation-topic-active"
                    transition={SPRING_INDICATOR}
                    className="absolute inset-0 rounded-md border border-primary bg-primary-soft"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10 font-mono text-[11px] tabular-nums opacity-80">
                  {topic.order}.
                </span>
                <span className="relative z-10 whitespace-nowrap">{pillLabel}</span>
                <span className="relative z-10 hidden font-mono text-[10px] tabular-nums opacity-70 sm:inline">
                  {topic.readMinutes}m
                </span>
                {isDone ? (
                  <CheckCircle2
                    className="relative z-10 h-3.5 w-3.5 shrink-0 text-status-green"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Foundation Topic Article + Sticky Right TOC Sidebar */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_212px] lg:items-start lg:gap-5 xl:grid-cols-[minmax(0,1fr)_232px]">
        <SectionTocMobileBar
          items={jumpItems}
          ariaLabel={copy.foundations.jumpNavAria}
          heading={copy.foundations.tocTitle}
          onJump={handleJumpToSection}
          className="lg:hidden"
        />

        <motion.article
          key={activeTopic.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          className="min-w-0 divide-y divide-border rounded-lg border border-border bg-surface"
        >
        {/* Topic Header */}
        <header className="flex flex-wrap items-start justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">{activeTopic.badge[lang]}</Badge>
              <Badge variant="mono">
                {activeTopic.order}/{topics.length}
              </Badge>
              <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-muted-foreground">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.foundations.readMinutes(activeTopic.readMinutes)}
              </span>
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {activeTopic.title[lang]}
            </h3>
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
              <Md text={activeTopic.summary[lang]} />
            </p>
          </div>

          <Button
            variant={isTopicDone ? 'green' : 'secondary'}
            size="sm"
            aria-pressed={isTopicDone}
            onClick={() => onToggleComplete(activeTopic.id)}
            className="shrink-0"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {isTopicDone ? copy.foundations.understood : copy.foundations.markUnderstood}
          </Button>
        </header>

        {/* 1. Why This Matters First */}
        <section className="px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3 rounded-md border border-primary/25 bg-primary-soft/45 px-4 py-3.5">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-semibold text-primary">
                {copy.foundations.whyItMatters}
              </h4>
              <p className="text-sm leading-7 text-foreground">
                <Md text={activeTopic.whyItMatters[lang]} />
              </p>
            </div>
          </div>
        </section>

        {/* 2. Core Concepts */}
        <section
          id="foundation-concepts"
          tabIndex={-1}
          className="flex scroll-mt-20 flex-col gap-4 px-5 py-6 outline-none sm:px-6"
        >
          <h4 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <BookOpenText className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {copy.foundations.coreConcepts}
          </h4>

          <div className="divide-y divide-border">
            {activeTopic.concepts.map((concept, idx) => (
              <div key={idx} className="flex flex-col gap-2.5 py-4 first:pt-1 last:pb-0">
                <h5 className="flex items-baseline gap-2 text-sm font-semibold text-foreground sm:text-base">
                  <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                    {idx + 1}.
                  </span>
                  <Md text={concept.heading[lang]} />
                </h5>
                <p className="whitespace-pre-line text-sm leading-7 text-foreground">
                  <Md text={concept.explanation[lang]} />
                </p>
                {concept.bullets.length > 0 ? (
                  <ul className="flex flex-col gap-1.5 text-sm leading-6 text-foreground">
                    {concept.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                        <Md text={b[lang]} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        {/* 3. Optional Quick Comparison Table */}
        {activeTopic.comparisonTable ? (
          <section
            id="foundation-comparison"
            tabIndex={-1}
            className="flex scroll-mt-20 flex-col gap-3 px-5 py-6 outline-none sm:px-6"
          >
            <h4 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Table2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {copy.foundations.comparisonTitle}
            </h4>
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-background font-medium text-muted-foreground">
                    {activeTopic.comparisonTable.columns.map((col, colIdx) => (
                      <th key={colIdx} className="px-4 py-2.5">
                        {col[lang]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-surface">
                  {activeTopic.comparisonTable.rows.map((row, rowIdx) => (
                    <tr key={rowIdx} className="align-top">
                      <td className="px-4 py-2.5 font-mono font-medium text-foreground">
                        <Md text={row.label} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-status-green-text">
                        <Md text={row.metric} />
                      </td>
                      <td className="px-4 py-2.5 leading-relaxed text-muted-foreground">
                        <Md text={row.note[lang]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {/* 4. Rules of Thumb */}
        <section className="flex flex-col gap-3 px-5 py-6 sm:px-6">
          <h4 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Compass className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {copy.foundations.rulesOfThumb}
          </h4>
          <ul className="grid gap-3 md:grid-cols-2">
            {activeTopic.rulesOfThumb.map((rule, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-md border border-border bg-background p-3.5 text-sm leading-relaxed text-foreground"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-status-green"
                  aria-hidden="true"
                />
                <span>
                  <Md text={rule[lang]} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* 5. Optional Worked Code Examples */}
        {activeTopic.codeExamples && activeTopic.codeExamples.length > 0 ? (
          <section
            id="foundation-examples"
            tabIndex={-1}
            className="flex scroll-mt-20 flex-col gap-4 px-5 py-6 outline-none sm:px-6"
          >
            <h4 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Code2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {copy.foundations.codeExamplesTitle}
            </h4>
            <div className="grid gap-4 xl:grid-cols-2">
              {activeTopic.codeExamples.map((ex, idx) => {
                const key = `ex-${idx}`;
                const isCopied = copiedKey === key;
                return (
                  <div
                    key={key}
                    className="flex min-w-0 flex-col gap-2 rounded-md border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          <Md text={ex.title[lang]} />
                        </span>
                        {ex.complexity ? (
                          <Badge variant="mono" className="text-[11px]">
                            {ex.complexity}
                          </Badge>
                        ) : null}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyCode(key, ex.code)}
                        className="h-8 px-2.5 text-xs"
                      >
                        {isCopied ? (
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
                    <pre className="overflow-x-auto rounded-md border border-border bg-surface p-3.5 font-mono text-xs leading-relaxed text-foreground">
                      <code>{ex.code}</code>
                    </pre>
                    {ex.explanation ? (
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        <Md text={ex.explanation[lang]} />
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* 6. Common Pitfalls */}
        <section
          id="foundation-pitfalls"
          tabIndex={-1}
          className="flex scroll-mt-20 flex-col gap-3 px-5 py-6 outline-none sm:px-6"
        >
          <h4 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <AlertTriangle className="h-4 w-4 shrink-0 text-status-yellow" aria-hidden="true" />
            {copy.foundations.pitfallsTitle}
          </h4>
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {activeTopic.pitfalls.map((pitfall, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-md border border-border bg-background p-3.5 text-sm leading-relaxed text-foreground"
              >
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-status-yellow"
                  aria-hidden="true"
                />
                <span>
                  <Md text={pitfall[lang]} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* 7. Interactive Quick Check */}
        <section
          id="foundation-quick-check"
          tabIndex={-1}
          className="flex scroll-mt-20 flex-col gap-4 px-5 py-6 outline-none sm:px-6"
        >
          <div className="flex flex-col gap-1">
            <h4 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <HelpCircle className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {copy.foundations.quickCheckTitle}
            </h4>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {copy.foundations.quickCheckSubtitle}
            </p>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {activeTopic.quickCheck.map((item, idx) => {
              const isOpen = revealedIds.includes(item.id);
              const answerId = `foundation-answer-${activeTopic.id}-${item.id}`;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-md border border-border bg-background p-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant="mono" className="shrink-0 text-[11px]">
                        Q{idx + 1}
                      </Badge>
                      <Button
                        variant={isOpen ? 'secondary' : 'outline'}
                        size="sm"
                        aria-expanded={isOpen}
                        aria-controls={answerId}
                        onClick={() => toggleQuiz(item.id)}
                        className="min-h-[34px] shrink-0 text-xs"
                      >
                        <span>{isOpen ? copy.theory.hideAnswer : copy.theory.revealAnswer}</span>
                        <ChevronDown
                          className={cn(
                            'h-3.5 w-3.5 transition-transform duration-normal',
                            isOpen && 'rotate-180',
                          )}
                          aria-hidden="true"
                        />
                      </Button>
                    </div>
                    <p className="text-sm font-medium leading-relaxed text-foreground">
                      <Md text={item.question[lang]} />
                    </p>
                  </div>

                  <CollapsibleMotion open={isOpen} id={answerId}>
                    <div className="flex items-start gap-2.5 rounded-md border border-status-green/35 bg-status-green-soft/65 px-3.5 py-2.5 text-sm leading-relaxed text-status-green-text">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <p>
                        <Md text={item.answer[lang]} />
                      </p>
                    </div>
                  </CollapsibleMotion>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. Go Deeper (Books, Technical Blogs & Primary Sources) */}
        {deepReadings.length > 0 ? (
          <section
            id="foundation-deep-readings"
            tabIndex={-1}
            className="flex scroll-mt-20 flex-col gap-4 bg-background/40 px-5 py-6 outline-none sm:px-6"
          >
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="flex items-center gap-2 text-base font-semibold text-foreground">
                  <BookMarked className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {copy.foundations.deepReadingsTitle}
                </h4>
                <Badge variant="primary" className="font-mono text-[11px] tabular-nums">
                  {deepReadings.length}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {copy.foundations.deepReadingsSubtitle}
              </p>
            </div>

            <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
              {deepReadings.map((reading, idx) => {
                const KindIcon = getDeepReadingKindIcon(reading.kind);
                return (
                  <div
                    key={`${reading.url}-${idx}`}
                    className="flex min-w-0 flex-col justify-between gap-3 rounded-md border border-border bg-surface p-4 transition-colors hover:border-border-strong"
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={getDeepReadingKindVariant(reading.kind)}
                            className="gap-1"
                          >
                            <KindIcon className="h-3 w-3" aria-hidden="true" />
                            <span>{copy.foundations.deepReadingKinds[reading.kind]}</span>
                          </Badge>
                          {reading.level ? (
                            <Badge variant={getDeepReadingLevelVariant(reading.level)}>
                              {copy.foundations.deepReadingLevels[reading.level]}
                            </Badge>
                          ) : null}
                        </div>
                        {reading.estimatedTime ? (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-muted-foreground">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {reading.estimatedTime}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <a
                          href={reading.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start gap-1.5 text-sm font-semibold leading-snug text-foreground hover:text-primary hover:underline focus-ring"
                        >
                          <span className="min-w-0">{reading.title}</span>
                          <ExternalLink
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                        </a>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {reading.authorOrSource}
                        </span>
                      </div>

                      {reading.sectionHint ? (
                        <p className="rounded-sm border border-primary/25 bg-primary-soft/40 px-2.5 py-1.5 text-xs leading-relaxed text-foreground">
                          <span className="font-semibold text-primary">
                            {copy.foundations.deepReadingSectionLabel}{' '}
                          </span>
                          <Md text={reading.sectionHint[lang]} />
                        </p>
                      ) : null}

                      <p className="text-xs leading-relaxed text-muted-foreground">
                        <Md text={reading.whyRead[lang]} />
                      </p>
                    </div>

                    <div className="border-t border-border pt-2.5">
                      <a
                        href={reading.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline focus-ring"
                      >
                        <span>{copy.foundations.openExternal}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* 9. Related Resources */}
        {relatedResources.length > 0 ? (
          <section
            id="foundation-resources"
            tabIndex={-1}
            className="flex scroll-mt-20 flex-col gap-4 px-5 py-6 outline-none sm:px-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h4 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Library className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {copy.foundations.relatedResources}
              </h4>
              {onOpenResources ? (
                <Button variant="ghost" size="sm" onClick={onOpenResources} className="shrink-0">
                  <span>{copy.theory.openAllResources(track.resources.length)}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {relatedResources.map((res) => {
                const saved = bookmarkedSet.has(res.id);
                return (
                  <div
                    key={res.id}
                    className="flex min-w-0 flex-col justify-between gap-2.5 rounded-md border border-border bg-background p-3.5 transition-colors hover:border-border-strong"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={getResourceBadgeVariant(res.category)}>
                            {copy.resources.categoryLabels[res.category]}
                          </Badge>
                          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                            {res.readTime}
                          </span>
                        </div>

                        {onToggleBookmark ? (
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(res.id)}
                            aria-label={
                              saved
                                ? copy.resources.unsaveAria(res.title)
                                : copy.resources.saveAria(res.title)
                            }
                            aria-pressed={saved}
                            className={cn(
                              'shrink-0 rounded-sm p-1 transition-colors focus-ring',
                              saved
                                ? 'text-primary'
                                : 'text-muted-foreground hover:bg-surface-elevated hover:text-foreground',
                            )}
                          >
                            {saved ? (
                              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Bookmark className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-start gap-1.5 text-sm font-semibold leading-snug text-foreground hover:text-primary hover:underline focus-ring"
                        >
                          <span className="min-w-0">{res.title}</span>
                          <ExternalLink
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                        </a>
                        <span className="truncate font-mono text-[11px] text-muted-foreground">
                          {res.source}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-muted-foreground">
                        <Md text={res.summary} />
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Footer Navigation */}
        <footer className="flex flex-wrap items-center justify-between gap-3 bg-surface-elevated/40 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={!prevTopic}
              onClick={() => prevTopic && setSelectedId(prevTopic.id)}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.foundations.prevTopic}</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={isTopicDone ? 'green' : 'outline'}
              size="sm"
              aria-pressed={isTopicDone}
              onClick={() => onToggleComplete(activeTopic.id)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isTopicDone ? copy.foundations.understood : copy.foundations.markUnderstood}
            </Button>

            {nextTopic ? (
              <Button size="sm" onClick={() => setSelectedId(nextTopic.id)}>
                <span>
                  {copy.foundations.nextTopic}: {nextTopic.shortTitle?.[lang] ?? nextTopic.badge[lang]}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            ) : (
              <Button size="sm" onClick={onGoToWeek1Theory}>
                <span>{copy.foundations.readyWeek1Cta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        </footer>
        </motion.article>

        <SectionTocSidebar
          items={jumpItems}
          ariaLabel={copy.foundations.jumpNavAria}
          heading={copy.foundations.tocTitle}
          backToTopLabel={copy.foundations.backToTop}
          resetKey={activeTopic.id}
          onJump={handleJumpToSection}
        />
      </div>
    </div>
  );
}
