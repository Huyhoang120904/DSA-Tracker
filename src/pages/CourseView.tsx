import * as React from 'react';
import { Copy, Check, ExternalLink, Code2, Layers, CheckCircle2 } from 'lucide-react';
import { ALL_WEEKS, getProblemsForWeek } from '@/data/curriculum';
import { BIG_O_QUICK_TABLE, PYTHON_TOOLKIT_ITEMS } from '@/data/pythonToolkit';
import { Language, ProblemProgress } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { localizeBigORow, localizeToolkitItem, localizeWeek } from '@/lib/localize';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/Controls';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';

interface CourseViewProps {
  progress: Record<string, ProblemProgress>;
  completedCsWeeks: number[];
  lang: Language;
  onOpenWeek: (dayIndex: number) => void;
  onToggleCoreCsWeek: (week: number) => void;
}

export function CourseView({
  progress,
  completedCsWeeks,
  lang,
  onOpenWeek,
  onToggleCoreCsWeek,
}: CourseViewProps) {
  const copy = getCopy(lang);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const copySnippet = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.course.title}
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{copy.course.subtitle}</p>
      </div>

      <Tabs defaultValue="weeks">
        <TabsList>
          <TabsTrigger value="weeks">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.course.tabWeeks}
          </TabsTrigger>
          <TabsTrigger value="python">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.course.tabPython}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="weeks" className="mt-4">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {ALL_WEEKS.map((rawWeek) => {
              const w = localizeWeek(rawWeek, lang);
              const probs = getProblemsForWeek(w.week);
              const green = probs.filter((p) => progress[p.id]?.rating === 'green').length;
              const attempted = probs.filter(
                (p) => progress[p.id]?.rating && progress[p.id].rating !== 'none',
              ).length;
              const csDone = completedCsWeeks.includes(w.week);
              const firstDayIndex = probs[0]?.dayIndex ?? (w.week - 1) * 7;

              return (
                <section
                  key={w.week}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-surface p-4"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-semibold text-foreground">
                          <span className="mr-1.5 font-mono text-xs text-primary">
                            {copy.timetable.weekPrefix}
                            {w.week}
                          </span>
                          {w.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">{w.subtitle}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-foreground">
                        {green}/{probs.length}
                      </span>
                    </div>

                    <ProgressBar
                      value={green}
                      max={probs.length}
                      className="h-1.5"
                      indicatorClassName="bg-status-green"
                      label={copy.today.weekPrefix(w.week)}
                    />

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {w.focusPatterns.slice(0, 3).map((pat) => (
                        <Badge key={pat} variant="neutral" className="text-[11px]">
                          {pat}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => onToggleCoreCsWeek(w.week)}
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground focus-ring"
                    >
                      <CheckCircle2
                        className={
                          csDone ? 'h-3.5 w-3.5 text-status-green' : 'h-3.5 w-3.5 opacity-45'
                        }
                        aria-hidden="true"
                      />
                      <span className="max-w-[175px] truncate">CS: {w.coreCs.category}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                        {copy.course.tried(attempted)}
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-7 px-2.5 text-xs"
                        onClick={() => onOpenWeek(firstDayIndex)}
                      >
                        {copy.course.openBtn}
                      </Button>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </TabsContent>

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

          <div className="grid gap-4 lg:grid-cols-2">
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
