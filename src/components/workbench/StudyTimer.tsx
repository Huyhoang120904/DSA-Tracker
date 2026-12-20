import * as React from 'react';
import { Play, Pause, RotateCcw, Timer, Lightbulb } from 'lucide-react';
import { Language } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface StudyTimerProps {
  defaultMinutes?: number;
  problemId: string;
  lang: Language;
  onLogSeconds: (problemId: string, seconds: number) => void;
  loggedSeconds: number;
  onSuggestHint?: () => void;
}

export function StudyTimer({
  defaultMinutes = 20,
  problemId,
  lang,
  onLogSeconds,
  loggedSeconds,
  onSuggestHint,
}: StudyTimerProps) {
  const copy = getCopy(lang);
  const [targetMinutes, setTargetMinutes] = React.useState(defaultMinutes);
  const [remaining, setRemaining] = React.useState(defaultMinutes * 60);
  const [running, setRunning] = React.useState(false);
  const [completed, setCompleted] = React.useState(false);
  const elapsedRef = React.useRef(0);

  React.useEffect(() => {
    setRunning(false);
    setCompleted(false);
    setTargetMinutes(defaultMinutes);
    setRemaining(defaultMinutes * 60);
    elapsedRef.current = 0;
  }, [defaultMinutes, problemId]);

  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      elapsedRef.current += 1;
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          setCompleted(true);
          if (elapsedRef.current > 0) {
            onLogSeconds(problemId, elapsedRef.current);
            elapsedRef.current = 0;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [running, problemId, onLogSeconds]);

  const flushElapsed = React.useCallback(() => {
    if (elapsedRef.current > 0) {
      onLogSeconds(problemId, elapsedRef.current);
      elapsedRef.current = 0;
    }
  }, [problemId, onLogSeconds]);

  const toggleRun = () => {
    if (running) {
      setRunning(false);
      flushElapsed();
    } else {
      if (remaining === 0) {
        setRemaining(targetMinutes * 60);
        setCompleted(false);
      }
      setRunning(true);
    }
  };

  const reset = (mins = targetMinutes) => {
    setRunning(false);
    flushElapsed();
    setCompleted(false);
    setTargetMinutes(mins);
    setRemaining(mins * 60);
  };

  const totalSeconds = targetMinutes * 60;
  const pct = totalSeconds > 0 ? remaining / totalSeconds : 0;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  const loggedMin = Math.floor(loggedSeconds / 60);

  return (
    <section
      aria-label={copy.timer.ariaLabel}
      className="rounded-lg border border-border bg-surface p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Timer className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">{copy.timer.title(targetMinutes)}</span>
        </h2>
        <div className="flex shrink-0 items-center gap-1 rounded-md border border-border bg-background p-0.5">
          {[20, 35].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => reset(m)}
              className={cn(
                'rounded-sm px-2 py-0.5 font-mono text-xs tabular-nums transition-colors focus-ring',
                targetMinutes === m
                  ? 'bg-surface-elevated font-medium text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {m}m
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative h-[120px] w-[120px] shrink-0">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="hsl(var(--surface-elevated))"
              strokeWidth="7"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={completed ? 'hsl(var(--status-yellow))' : 'hsl(var(--primary))'}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-slow"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
            <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
              {mm}:{ss}
            </span>
            <span className="text-[11px] leading-tight text-muted-foreground">
              {running
                ? copy.timer.focusing
                : completed
                  ? copy.timer.timeUp
                  : remaining < totalSeconds
                    ? copy.timer.paused
                    : copy.timer.ready}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2.5">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {targetMinutes === 20 ? copy.timer.desc20 : copy.timer.desc35}
          </p>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={toggleRun} className="flex-1">
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.timer.pause}
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {remaining < totalSeconds && remaining > 0 ? copy.timer.resume : copy.timer.start}
                </>
              )}
            </Button>
            <Button
              size="icon"
              variant="secondary"
              onClick={() => reset(targetMinutes)}
              aria-label={copy.timer.resetAria}
              className="h-8 w-8"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
          {loggedMin > 0 ? (
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {copy.timer.logged(loggedMin)}
            </span>
          ) : null}
        </div>
      </div>

      {completed ? (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-md border border-status-yellow/35 bg-status-yellow-soft px-3 py-2 text-xs text-status-yellow-text">
          <span className="flex items-center gap-1.5 font-medium">
            <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {copy.timer.reachedBanner(targetMinutes)}
          </span>
          {onSuggestHint ? (
            <button
              type="button"
              onClick={onSuggestHint}
              className="shrink-0 font-semibold underline focus-ring"
            >
              {copy.timer.openHint}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
