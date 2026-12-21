import * as React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookCheck,
  BookOpen,
  BookOpenText,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  HelpCircle,
  Library,
  Lightbulb,
  Network,
  Quote,
} from 'lucide-react';
import { Language, ResourceCategory } from '@/data/types';
import { getCopy, getTrackCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CollapsibleMotion } from '@/components/ui/MotionPrimitives';
import { Md } from '@/components/ui/InlineMarkdown';
import { useTrack } from '@/tracks/TrackContext';
import { SectionTocMobileBar, SectionTocSidebar } from './SectionTocSidebar';
import { TheoryDiagram } from './TheoryDiagram';

const SystemDesignDiagram = React.lazy(() =>
  import('./SystemDesignDiagram').then((m) => ({ default: m.SystemDesignDiagram })),
);
const DevOpsDiagram = React.lazy(() =>
  import('./DevOpsDiagram').then((m) => ({ default: m.DevOpsDiagram })),
);

interface WeekTheorySectionProps {
  week: number;
  lang: Language;
  isCompleted: boolean;
  mode: 'today-step' | 'library';
  todayProblemCount?: number;
  bookmarkedIds?: string[];
  onToggleBookmark?: (resourceId: string) => void;
  onOpenResources?: () => void;
  onToggleComplete: (week: number) => void;
  onProceedToPractice: () => void;
  onOpenMindmap?: () => void;
}

function getResourceBadgeVariant(category: ResourceCategory) {
  if (category === 'Official Docs') return 'primary' as const;
  if (category === 'Core CS') return 'green' as const;
  if (category === 'Visualizer') return 'yellow' as const;
  return 'neutral' as const;
}

export function WeekTheorySection({
  week,
  lang,
  isCompleted,
  mode,
  todayProblemCount = 1,
  bookmarkedIds = [],
  onToggleBookmark,
  onOpenResources,
  onToggleComplete,
  onProceedToPractice,
  onOpenMindmap,
}: WeekTheorySectionProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const trackCopy = getTrackCopy(track.id, lang);
  const theory = track.getWeekTheory(week);
  const phase = track.getPhaseForWeek(week);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [revealedQuizIds, setRevealedQuizIds] = React.useState<string[]>([]);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setCopiedId(null);
    setRevealedQuizIds([]);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [week]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const copyCode = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
        copyTimerRef.current = null;
      }, 1600);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const toggleQuizItem = (quizId: string) => {
    setRevealedQuizIds((prev) =>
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

  const bookmarkedSet = React.useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const weekResources = React.useMemo(() => {
    const seen = new Set<string>();
    return theory.resourceIds
      .filter((id) => {
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .map((id) => track.findResource(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((item) => track.localizeResource(item, lang));
  }, [theory.resourceIds, track, lang]);

  const jumpItems = [
    { id: 'theory-intuition', label: copy.theory.navMentalModel, icon: Lightbulb, show: true },
    {
      id: 'theory-deep-dive',
      label: copy.theory.navDeepDive,
      icon: BookOpenText,
      show: theory.deepDiveSections.length > 0,
    },
    {
      id: 'theory-quotes',
      label: copy.theory.navQuotes,
      icon: Quote,
      show: theory.blogQuotes.length > 0,
    },
    { id: 'theory-patterns', label: trackCopy.theoryNavPatterns, icon: Code2, show: true },
    {
      id: 'theory-quiz',
      label: copy.theory.navQuiz,
      icon: HelpCircle,
      show: theory.miniQuiz.length > 0,
    },
    {
      id: 'theory-resources',
      label: copy.theory.navResources,
      icon: Library,
      show: weekResources.length > 0,
    },
  ].filter((item) => item.show);

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_212px] lg:items-start lg:gap-5 xl:grid-cols-[minmax(0,1fr)_232px]">
      <SectionTocMobileBar
        items={jumpItems}
        ariaLabel={theory.shortLabel[lang]}
        heading={copy.foundations.tocTitle}
        onJump={handleJumpToSection}
        className="lg:hidden"
      />

      <article className="min-w-0 rounded-lg border border-border bg-surface">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">
              {copy.timetable.weekPrefix}
              {week}
            </Badge>
            <Badge variant="neutral">{phase.title[lang]}</Badge>
            <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-muted-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.theory.readMinutes(theory.readMinutes)}
            </span>
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {theory.shortLabel[lang]}
          </h2>
          {theory.prerequisites.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              {copy.theory.prerequisitesLabel}{' '}
              <span className="font-mono text-foreground">
                {theory.prerequisites.map((p) => `${copy.timetable.weekPrefix}${p}`).join(', ')}
              </span>
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenMindmap ? (
            <Button variant="outline" size="sm" onClick={onOpenMindmap}>
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.theory.openMindmap}
            </Button>
          ) : null}
          <Button
            variant={isCompleted ? 'green' : 'secondary'}
            size="sm"
            onClick={() => onToggleComplete(week)}
            aria-pressed={isCompleted}
          >
            {isCompleted ? (
              <BookCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isCompleted ? copy.theory.markedRead : copy.theory.markRead}
          </Button>
        </div>
      </header>

      {/* Read-Mode Content Sections */}
      <div className="divide-y divide-border">
        {/* 1. Mental Model & Visual Diagram */}
        <section
          id="theory-intuition"
          tabIndex={-1}
          className="grid scroll-mt-20 gap-6 px-5 py-6 outline-none sm:px-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] xl:items-center"
        >
          <div className="flex flex-col gap-3">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Lightbulb className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {copy.theory.mentalModelTitle}
            </h3>
            <p className="text-sm leading-7 text-foreground">
              <Md text={theory.mentalModel[lang]} />
            </p>
            <p className="rounded-md border border-primary/25 bg-primary-soft/45 px-4 py-3 text-sm leading-relaxed text-foreground">
              <span className="font-semibold text-primary">{copy.theory.analogyLabel} </span>
              <Md text={theory.analogy[lang]} />
            </p>
          </div>

          <figure className="flex w-full flex-col gap-2">
            {track.id === 'sysdesign' ? (
              <React.Suspense
                fallback={
                  <div
                    className="aspect-[32/11] w-full animate-pulse rounded-md border border-border bg-background"
                    aria-hidden="true"
                  />
                }
              >
                <SystemDesignDiagram week={week} diagramKey={theory.diagramKey} lang={lang} />
              </React.Suspense>
            ) : track.id === 'devops' ? (
              <React.Suspense
                fallback={
                  <div
                    className="aspect-[32/11] w-full animate-pulse rounded-md border border-border bg-background"
                    aria-hidden="true"
                  />
                }
              >
                <DevOpsDiagram week={week} diagramKey={theory.diagramKey} lang={lang} />
              </React.Suspense>
            ) : (
              <TheoryDiagram week={week} diagramKey={theory.diagramKey} lang={lang} />
            )}
            <figcaption className="text-xs leading-relaxed text-muted-foreground">
              <Md text={theory.diagramCaption[lang]} />
            </figcaption>
          </figure>
        </section>

        {/* 2. In-Depth Concept Breakdown */}
        {theory.deepDiveSections.length > 0 ? (
          <section
            id="theory-deep-dive"
            tabIndex={-1}
            className="flex scroll-mt-20 flex-col gap-2 px-5 py-6 outline-none sm:px-6"
          >
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <BookOpenText className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {copy.theory.deepDiveTitle}
            </h3>

            <div className="divide-y divide-border">
              {theory.deepDiveSections.map((chapter, index) => {
                const snippetKey = `deep-${chapter.id}`;
                const isSnippetCopied = copiedId === snippetKey;
                const hasSideMedia = Boolean(
                  chapter.codeExample ||
                    (chapter.complexityTable && chapter.complexityTable.length > 0),
                );
                return (
                  <div
                    key={chapter.id}
                    className="flex min-w-0 flex-col gap-3.5 py-5 first:pt-3 last:pb-0"
                  >
                    <h4 className="flex items-baseline gap-2.5 text-base font-semibold text-foreground">
                      <span className="font-mono text-sm font-semibold tabular-nums text-primary">
                        {index + 1}.
                      </span>
                      <Md text={chapter.title[lang]} />
                    </h4>

                    {hasSideMedia ? (
                      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
                        <div className="flex min-w-0 flex-col gap-3.5">
                          <p className="whitespace-pre-line text-sm leading-7 text-foreground">
                            <Md text={chapter.explanation[lang]} />
                          </p>

                          {chapter.bullets.length > 0 ? (
                            <ul className="flex flex-col gap-2 text-sm leading-6 text-foreground">
                              {chapter.bullets.map((bullet, bulletIdx) => (
                                <li key={bulletIdx} className="flex items-start gap-2.5">
                                  <span
                                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                                    aria-hidden="true"
                                  />
                                  <Md text={bullet[lang]} />
                                </li>
                              ))}
                            </ul>
                          ) : null}

                          <div className="flex items-start gap-2.5 rounded-md border border-primary/25 bg-primary-soft/40 px-4 py-3 text-sm leading-relaxed text-foreground">
                            <Lightbulb
                              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <p>
                              <span className="font-semibold text-primary">
                                {copy.theory.keyInsightLabel}{' '}
                              </span>
                              <Md text={chapter.keyInsight[lang]} />
                            </p>
                          </div>
                        </div>

                        <div className="flex min-w-0 flex-col gap-4">
                          {chapter.codeExample ? (
                            <div className="flex min-w-0 flex-col gap-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-semibold text-foreground">
                                    <Md text={chapter.codeExample.title[lang]} />
                                  </span>
                                  <Badge variant="mono" className="text-[11px]">
                                    {chapter.codeExample.complexity}
                                  </Badge>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    copyCode(snippetKey, chapter.codeExample?.code ?? '')
                                  }
                                  className="h-8 px-2.5 text-xs"
                                >
                                  {isSnippetCopied ? (
                                    <>
                                      <Check
                                        className="h-3.5 w-3.5 text-status-green"
                                        aria-hidden="true"
                                      />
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
                              <pre className="overflow-x-auto rounded-md border border-border bg-background p-4 font-mono text-xs leading-relaxed text-foreground">
                                <code>{chapter.codeExample.code}</code>
                              </pre>
                            </div>
                          ) : null}

                          {chapter.complexityTable && chapter.complexityTable.length > 0 ? (
                            <div className="overflow-x-auto rounded-md border border-border">
                              <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                                <thead>
                                  <tr className="border-b border-border bg-background font-medium text-muted-foreground">
                                    <th className="px-4 py-2.5">{trackCopy.theoryColOperation}</th>
                                    <th className="px-4 py-2.5">{trackCopy.theoryColAverage}</th>
                                    <th className="px-4 py-2.5">{trackCopy.theoryColWorst}</th>
                                    <th className="px-4 py-2.5">{trackCopy.theoryColNote}</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border bg-surface">
                                  {chapter.complexityTable.map((row, rowIdx) => (
                                    <tr key={rowIdx} className="align-top">
                                      <td className="px-4 py-2.5 font-mono font-medium text-foreground">
                                        <Md text={row.operation} />
                                      </td>
                                      <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-status-green-text">
                                        <Md text={row.average} />
                                      </td>
                                      <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-foreground">
                                        <Md text={row.worst} />
                                      </td>
                                      <td className="px-4 py-2.5 leading-relaxed text-muted-foreground">
                                        <Md text={row.note[lang]} />
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ) : (
                      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:items-start">
                        <div className="flex min-w-0 flex-col gap-3.5">
                          <p className="whitespace-pre-line text-sm leading-7 text-foreground">
                            <Md text={chapter.explanation[lang]} />
                          </p>
                          <div className="flex items-start gap-2.5 rounded-md border border-primary/25 bg-primary-soft/40 px-4 py-3 text-sm leading-relaxed text-foreground">
                            <Lightbulb
                              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <p>
                              <span className="font-semibold text-primary">
                                {copy.theory.keyInsightLabel}{' '}
                              </span>
                              <Md text={chapter.keyInsight[lang]} />
                            </p>
                          </div>
                        </div>

                        {chapter.bullets.length > 0 ? (
                          <ul className="flex flex-col gap-2 text-sm leading-6 text-foreground">
                            {chapter.bullets.map((bullet, bulletIdx) => (
                              <li key={bulletIdx} className="flex items-start gap-2.5">
                                <span
                                  className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                                  aria-hidden="true"
                                />
                                <Md text={bullet[lang]} />
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* 3. Authoritative Blog Quotes */}
        {theory.blogQuotes.length > 0 ? (
          <section
            id="theory-quotes"
            tabIndex={-1}
            className="flex scroll-mt-20 flex-col gap-4 px-5 py-6 outline-none sm:px-6"
          >
            <div className="flex flex-col gap-1">
              <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Quote className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {copy.theory.quotesTitle}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {copy.theory.quotesSubtitle}
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {theory.blogQuotes.map((item) => (
                <figure
                  key={item.id}
                  className="flex min-w-0 flex-col justify-between gap-4 rounded-md border border-border bg-background p-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-2.5">
                      <Quote
                        className="mt-1 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <blockquote className="text-sm leading-7 text-foreground">
                        <Md text={item.quote[lang]} />
                      </blockquote>
                    </div>

                    <p className="rounded-sm border border-primary/20 bg-primary-soft/35 px-3 py-2 text-xs leading-relaxed text-foreground">
                      <span className="font-semibold text-primary">
                        {copy.theory.quoteApplyLabel}{' '}
                      </span>
                      <Md text={item.takeaway[lang]} />
                    </p>
                  </div>

                  <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                    <div className="min-w-0">
                      <span className="font-semibold text-foreground">{item.sourceName}</span>
                      <span className="text-muted-foreground"> — {item.articleTitle}</span>
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline focus-ring"
                    >
                      <span>{copy.theory.readOriginalArticle}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {/* 4. Patterns, Core Template, Dry-Run & Common Pitfalls */}
        <section id="theory-patterns" tabIndex={-1} className="scroll-mt-20 divide-y divide-border outline-none">
          {/* Prompt Signals -> Pattern Decision Table */}
          <div className="flex flex-col gap-3 px-5 py-6 sm:px-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <Code2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {trackCopy.theorySignalsTitle}
            </h3>
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-background text-xs font-medium text-muted-foreground">
                    <th className="px-4 py-2.5">{trackCopy.theoryColSignal}</th>
                    <th className="px-4 py-2.5">{trackCopy.theoryColPattern}</th>
                    <th className="px-4 py-2.5">{trackCopy.theoryColComplexity}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {theory.whenToUse.map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="px-4 py-3 text-foreground">
                        <Md text={row.signal[lang]} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-primary">
                          <Md text={row.pattern} />
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          <Md text={row.why[lang]} />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs tabular-nums text-foreground">
                        <Md text={row.complexity} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Canonical Python Skeleton + Dry-Run */}
          <div className="grid gap-6 px-5 py-6 sm:px-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="flex min-w-0 flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-foreground">
                    <Md text={theory.coreTemplate.title[lang]} />
                  </h3>
                  {track.id === 'sysdesign' || track.id === 'devops' ? (
                    <Badge variant="neutral" className="text-[11px]">
                      {trackCopy.theoryTemplateTitle}
                    </Badge>
                  ) : null}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyCode('core-template', theory.coreTemplate.code)}
                  className="h-8 px-2.5 text-xs"
                >
                  {copiedId === 'core-template' ? (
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
              <pre className="overflow-x-auto rounded-md border border-border bg-background p-4 font-mono text-xs leading-relaxed text-foreground">
                <code>{theory.coreTemplate.code}</code>
              </pre>
            </div>

            <div className="flex min-w-0 flex-col gap-2.5">
              <h3 className="text-base font-semibold text-foreground">
                {trackCopy.theoryDryRunTitle}
              </h3>
              <div className="flex flex-col gap-3 rounded-md border border-border bg-background p-4">
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{trackCopy.theoryDryRunInput} </span>
                  <code className="font-mono text-primary">{theory.dryRun.input}</code>
                </div>
                <ol className="flex flex-col gap-2 text-xs leading-relaxed text-foreground">
                  {theory.dryRun.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-surface-elevated font-mono text-[11px] font-medium tabular-nums text-foreground">
                        {idx + 1}
                      </span>
                      <span className="pt-0.5">
                        <Md text={step[lang]} />
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="border-t border-border pt-2.5 text-xs">
                  <span className="font-medium text-muted-foreground">
                    {trackCopy.theoryDryRunOutput}{' '}
                  </span>
                  <code className="font-mono font-semibold text-status-green-text">
                    {theory.dryRun.output}
                  </code>
                </div>
              </div>
            </div>
          </div>

          {/* Common Pitfalls */}
          <div className="flex flex-col gap-3 px-5 py-6 sm:px-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <AlertTriangle className="h-4 w-4 shrink-0 text-status-yellow" aria-hidden="true" />
              {copy.theory.pitfallsTitle}
            </h3>
            <ul className="grid gap-3 md:grid-cols-3 text-sm leading-relaxed text-muted-foreground">
              {theory.pitfalls.map((pitfall, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-md border border-border bg-background p-3.5"
                >
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-status-yellow"
                    aria-hidden="true"
                  />
                  <span className="text-foreground">
                    <Md text={pitfall[lang]} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5. Interactive Self-Check Mini-Quiz */}
        {theory.miniQuiz.length > 0 ? (
          <section
            id="theory-quiz"
            tabIndex={-1}
            className="flex scroll-mt-20 flex-col gap-4 px-5 py-6 outline-none sm:px-6"
          >
            <div className="flex flex-col gap-1">
              <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <HelpCircle className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {trackCopy.theoryQuizTitle}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {trackCopy.theoryQuizSubtitle}
              </p>
            </div>

            <div className="grid gap-3 lg:grid-cols-3">
              {theory.miniQuiz.map((quiz, idx) => {
                const isOpen = revealedQuizIds.includes(quiz.id);
                const answerId = `quiz-answer-${week}-${quiz.id}`;
                return (
                  <div
                    key={quiz.id}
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
                          onClick={() => toggleQuizItem(quiz.id)}
                          className="min-h-[34px] shrink-0 text-xs"
                        >
                          <span>
                            {isOpen ? copy.theory.hideAnswer : copy.theory.revealAnswer}
                          </span>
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
                        <Md text={quiz.question[lang]} />
                      </p>
                    </div>

                    <CollapsibleMotion open={isOpen} id={answerId}>
                      <div className="flex items-start gap-2.5 rounded-md border border-status-green/35 bg-status-green-soft/65 px-3.5 py-2.5 text-sm leading-relaxed text-status-green-text">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <p>
                          <Md text={quiz.answer[lang]} />
                        </p>
                      </div>
                    </CollapsibleMotion>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* 6. Curated Blogs, Docs & Visualizers */}
        {weekResources.length > 0 ? (
          <section
            id="theory-resources"
            tabIndex={-1}
            className="flex scroll-mt-20 flex-col gap-4 px-5 py-6 outline-none sm:px-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                  <Library className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {copy.theory.resourcesTitle}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {trackCopy.theoryResourcesSubtitle}
                </p>
              </div>
              {onOpenResources ? (
                <Button variant="ghost" size="sm" onClick={onOpenResources} className="shrink-0">
                  <span>{copy.theory.openAllResources(track.resources.length)}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {weekResources.map((res) => {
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
      </div>

      {/* Bottom Action Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-elevated/40 px-5 py-4 sm:px-6">
        <p className="text-xs text-muted-foreground">
          {copy.theory.alreadyReadHint}
        </p>
        <Button size="lg" onClick={onProceedToPractice} className="min-h-[44px] w-full sm:w-auto">
          <span>
            {mode === 'today-step'
              ? trackCopy.theoryProceedCta(todayProblemCount)
              : trackCopy.theoryProceedCtaWeek(week)}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </footer>
      </article>

      <SectionTocSidebar
        items={jumpItems}
        ariaLabel={theory.shortLabel[lang]}
        heading={copy.foundations.tocTitle}
        backToTopLabel={copy.foundations.backToTop}
        resetKey={`${track.id}-${week}`}
        onJump={handleJumpToSection}
      />
    </div>
  );
}
