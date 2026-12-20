import { ALL_WEEKS } from '@/data/curriculum';
import { Language, ProblemProgress, ScheduleResult, ScheduledDay } from '@/data/types';
import { formatHumanDate, getShortMonthLabel } from '@/lib/dateUtils';
import { getCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface TimetableStripProps {
  schedule: ScheduleResult;
  progress: Record<string, ProblemProgress>;
  selectedDayIndex: number;
  todayISO: string;
  lang: Language;
  onSelectDay: (dayIndex: number) => void;
}

function getDayState(day: ScheduledDay, progress: Record<string, ProblemProgress>) {
  if (day.problems.length === 0) return 'none';
  const ratings = day.problems.map((p) => progress[p.id]?.rating ?? 'none');
  if (ratings.includes('red')) return 'red';
  if (ratings.includes('yellow')) return 'yellow';
  if (ratings.every((r) => r === 'green')) return 'green';
  if (ratings.some((r) => r === 'green')) return 'partial';
  return 'none';
}

export function TimetableStrip({
  schedule,
  progress,
  selectedDayIndex,
  todayISO,
  lang,
  onSelectDay,
}: TimetableStripProps) {
  const copy = getCopy(lang);
  const skippedCount = schedule.skippedDateSet.size;

  return (
    <section
      aria-label={copy.timetable.ariaLabel}
      className="rounded-lg border border-border bg-surface px-4 py-3"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-foreground">
            {copy.timetable.title}
          </span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {formatHumanDate(schedule.startDate, false, lang)} → {formatHumanDate(schedule.endDate, true, lang)}
          </span>
          {skippedCount > 0 ? (
            <span className="rounded-sm border border-border bg-surface-elevated px-1.5 py-0.5 font-mono text-xs tabular-nums text-muted-foreground">
              {copy.timetable.shifted(skippedCount)}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-status-green" aria-hidden="true" />
            {copy.timetable.legendMastered}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-status-yellow" aria-hidden="true" />
            {copy.timetable.legendPlus3}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-status-red" aria-hidden="true" />
            {copy.timetable.legendRedo}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] border border-border-strong bg-surface-elevated" aria-hidden="true" />
            {copy.timetable.legendWeekend}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-[780px] items-end gap-2">
          {ALL_WEEKS.map((w, weekIdx) => {
            const weekDays = schedule.days.filter((d) => d.week === w.week);
            const activeInWeek = weekDays.some((d) => d.dayIndex === selectedDayIndex);
            const firstMonth = getShortMonthLabel(weekDays[0]?.dateISO ?? schedule.startDate, lang);
            const prevWeekFirstDate =
              weekIdx > 0
                ? schedule.days.find((d) => d.week === w.week - 1)?.dateISO ?? schedule.startDate
                : '';
            const prevMonth = prevWeekFirstDate ? getShortMonthLabel(prevWeekFirstDate, lang) : '';
            const showMonth = weekIdx === 0 || firstMonth !== prevMonth;

            return (
              <div key={w.week} className="flex flex-1 flex-col gap-1">
                <div
                  className={cn(
                    'flex items-center gap-1 whitespace-nowrap font-mono text-[11px] tabular-nums',
                    activeInWeek ? 'font-semibold text-primary' : 'text-muted-foreground',
                  )}
                >
                  <span>
                    {copy.timetable.weekPrefix}
                    {w.week}
                  </span>
                  {showMonth ? (
                    <span className="hidden opacity-75 xl:inline">· {firstMonth}</span>
                  ) : null}
                </div>
                <div className="grid grid-cols-7 gap-[3px]">
                  {weekDays.map((day) => {
                    const state = getDayState(day, progress);
                    const isSelected = day.dayIndex === selectedDayIndex;
                    const isToday = day.dateISO === todayISO;
                    const isWeekendSlot = day.slotType !== 'weekday';

                    const tooltipText = `${copy.timetable.weekPrefix}${day.week} · ${day.weekdayName} ${day.dateISO} — ${day.problems.map((p) => p.title).join(', ')}`;

                    return (
                      <button
                        key={day.dayIndex}
                        type="button"
                        onClick={() => onSelectDay(day.dayIndex)}
                        title={tooltipText}
                        aria-label={tooltipText}
                        aria-pressed={isSelected}
                        className={cn(
                          'relative rounded-[3px] border transition-colors duration-fast focus-ring',
                          isWeekendSlot ? 'h-6' : 'h-4 self-end',
                          state === 'green' && 'border-status-green bg-status-green',
                          state === 'partial' && 'border-status-green/60 bg-status-green/45',
                          state === 'yellow' && 'border-status-yellow bg-status-yellow',
                          state === 'red' && 'border-status-red bg-status-red',
                          state === 'none' &&
                            (isWeekendSlot
                              ? 'border-border-strong bg-surface-elevated hover:border-primary/60'
                              : 'border-border bg-background hover:border-primary/60'),
                          isSelected && 'ring-2 ring-primary ring-offset-1 ring-offset-surface',
                          isToday && !isSelected && 'border-primary',
                        )}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
