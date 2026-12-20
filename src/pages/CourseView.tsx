import * as React from 'react';
import { motion } from 'framer-motion';
import {
  BookCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  Network,
} from 'lucide-react';
import { ALL_WEEKS } from '@/data/curriculum';
import { BIG_O_QUICK_TABLE, PYTHON_TOOLKIT_ITEMS } from '@/data/pythonToolkit';
import { getWeekTheory } from '@/data/theoryCurriculum';
import { Language, ProblemProgress } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { localizeBigORow, localizeToolkitItem } from '@/lib/localize';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { RoadmapMindmap } from '@/components/roadmap/RoadmapMindmap';
import { WeekTheorySection } from '@/components/theory/WeekTheorySection';
import { EASE_OUT_EXPO, SPRING_INDICATOR } from '@/lib/motion';

export type CourseHubTab = 'mindmap' | 'theory' | 'python';

interface CourseViewProps {
  progress: Record<string, ProblemProgress>;
  completedTheoryWeeks: number[];
  bookmarkedResourceIds?: string[];
  activeWeek: number;
  initialTab?: CourseHubTab;
  initialWeek?: number;
  lang: Language;
  onToggleTheoryWeek: (week: number) => void;
  onOpenWeekPractice: (week: number) => void;
  onToggleBookmark?: (resourceId: string) => void;
  onOpenResources?: () => void;
}

export function CourseView({
  progress,
  completedTheoryWeeks,
  bookmarkedResourceIds,
  activeWeek,
  initialTab = 'mindmap',
  initialWeek,
  lang,
  onToggleTheoryWeek,
  onOpenWeekPractice,
  onToggleBookmark,
  onOpenResources,
}: CourseViewProps) {
  const copy = getCopy(lang);
  const [tab, setTab] = React.useState<CourseHubTab>(initialTab);
  const [selectedTheoryWeek, setSelectedTheoryWeek] = React.useState<number>(
    initialWeek ?? activeWeek,
  );
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  React.useEffect(() => {
    if (initialWeek) setSelectedTheoryWeek(initialWeek);
  }, [initialWeek]);

  const copySnippet = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const completedTheorySet = React.useMemo(
    () => new Set(completedTheoryWeeks),
    [completedTheoryWeeks],
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.course.title}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{copy.course.subtitle}</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as CourseHubTab)}>
        <div className="no-scrollbar overflow-x-auto pb-1">
          <TabsList>
            <TabsTrigger value="mindmap" className="min-h-[34px]">
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.course.tabMindmap}
            </TabsTrigger>
            <TabsTrigger value="theory" className="min-h-[34px]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.course.tabTheory}
            </TabsTrigger>
            <TabsTrigger value="python" className="min-h-[34px]">
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.course.tabPython}
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Interactive Dependency Mindmap */}
        <TabsContent value="mindmap" className="mt-4">
          <RoadmapMindmap
            progress={progress}
            completedTheoryWeeks={completedTheoryWeeks}
            activeWeek={initialWeek ?? activeWeek}
            lang={lang}
            onReadTheory={(week) => {
              setSelectedTheoryWeek(week);
              setTab('theory');
            }}
            onStartPractice={onOpenWeekPractice}
          />
        </TabsContent>

        {/* Tab 2: 12-Week Theory Library */}
        <TabsContent value="theory" className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {ALL_WEEKS.map((w) => {
                const isSelected = selectedTheoryWeek === w.week;
                const isDone = completedTheorySet.has(w.week);
                return (
                  <button
                    key={w.week}
                    type="button"
                    onClick={() => setSelectedTheoryWeek(w.week)}
                    aria-pressed={isSelected}
                    title={getWeekTheory(w.week).shortLabel[lang]}
                    className={cn(
                      'relative inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors focus-ring',
                      isSelected
                        ? 'border-transparent text-primary'
                        : isDone
                          ? 'border-status-green/40 bg-status-green-soft/50 text-status-green-text hover:border-status-green'
                          : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
                    )}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="theory-week-active"
                        transition={SPRING_INDICATOR}
                        className="absolute inset-0 rounded-md border border-primary bg-primary-soft"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative z-10">
                      {copy.timetable.weekPrefix}
                      {w.week}
                    </span>
                    {isDone ? (
                      <BookCheck className="relative z-10 h-3 w-3" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                className="h-8 gap-1 px-2.5 text-xs"
                disabled={selectedTheoryWeek <= 1}
                onClick={() => setSelectedTheoryWeek((w) => Math.max(1, w - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.theory.prevWeek}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="h-8 gap-1 px-2.5 text-xs"
                disabled={selectedTheoryWeek >= 12}
                onClick={() => setSelectedTheoryWeek((w) => Math.min(12, w + 1))}
              >
                {copy.theory.nextWeek}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <motion.div
            key={selectedTheoryWeek}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
          >
            <WeekTheorySection
              week={selectedTheoryWeek}
              lang={lang}
              isCompleted={completedTheorySet.has(selectedTheoryWeek)}
              mode="library"
              bookmarkedIds={bookmarkedResourceIds}
              onToggleBookmark={onToggleBookmark}
              onOpenResources={onOpenResources}
              onToggleComplete={onToggleTheoryWeek}
              onProceedToPractice={() => onOpenWeekPractice(selectedTheoryWeek)}
              onOpenMindmap={() => setTab('mindmap')}
            />
          </motion.div>
        </TabsContent>

        {/* Tab 3: Python & Big-O Toolkit */}
        <TabsContent value="python" className="mt-4 flex flex-col gap-5">
          <section className="overflow-hidden rounded-lg border border-border bg-surface">
            <div className="border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold text-foreground">{copy.course.bigOTitle}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-background text-muted-foreground">
                    <th className="px-4 py-2 font-medium">{copy.course.colConstraint}</th>
                    <th className="px-4 py-2 font-medium">{copy.course.colComplexity}</th>
                    <th className="px-4 py-2 font-medium">{copy.course.colPatterns}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {BIG_O_QUICK_TABLE.map((rawRow) => {
                    const row = localizeBigORow(rawRow, lang);
                    return (
                      <tr key={row.constraint}>
                        <td className="whitespace-nowrap px-4 py-2 font-mono tabular-nums text-foreground">
                          {row.constraint}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2 font-mono text-primary">
                          {row.maxComplexity}
                        </td>
                        <td className="px-4 py-2 text-muted-foreground">{row.typicalPattern}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {PYTHON_TOOLKIT_ITEMS.map((rawItem) => {
              const item = localizeToolkitItem(rawItem, lang);
              return (
                <section
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-border p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-foreground">{item.name}</h3>
                        <Badge variant="mono">{item.module}</Badge>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.summary}
                      </p>
                    </div>
                    <a
                      href={item.docUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.name} — Python docs`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:border-border-strong hover:text-foreground focus-ring"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="divide-y divide-border border-b border-border bg-background/50">
                    {item.operations.map((op) => (
                      <div
                        key={op.op}
                        className="flex items-center justify-between gap-3 px-4 py-2 text-xs"
                      >
                        <code className="text-foreground">{op.op}</code>
                        <div className="flex items-center gap-2 text-right">
                          <span className="hidden text-muted-foreground sm:inline">{op.note}</span>
                          <Badge variant="primary" className="font-mono">
                            {op.complexity}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="relative flex-1 bg-background p-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copySnippet(item.id, item.snippet)}
                      className="absolute right-2.5 top-2.5 h-7 px-2 text-xs"
                    >
                      {copiedId === item.id ? (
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
                    <pre className="overflow-x-auto pr-16 font-mono text-xs leading-relaxed text-foreground">
                      <code>{item.snippet}</code>
                    </pre>
                  </div>
                </section>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
