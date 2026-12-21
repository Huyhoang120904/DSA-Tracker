import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Play, Pause, RotateCcw, Timer, Lightbulb } from 'lucide-react';
import { Language } from '@/data/types';
import { useTrack } from '@/tracks/TrackContext';
import { getCopy } from '@/lib/i18n';
import { getDesignCopy } from '@/lib/i18nDesign';
import { getLabCopy } from '@/lib/i18nLab';
import { EASE_OUT_EXPO, SPRING_INDICATOR } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import {
  AnimatedNumber,
  CollapsibleMotion,
  NumberFlowGroup,
} from '@/components/ui/MotionPrimitives';

interface StudyTimerProps {
  defaultMinutes?: number;
  presets?: { practice: number; mock: number };
  problemId: string;
  lang: Language;
  onLogSeconds: (problemId: string, seconds: number) => void;
  loggedSeconds: number;
  onSuggestHint?: () => void;
}

export function StudyTimer({
  defaultMinutes,
  presets,
  problemId,
  lang,
  onLogSeconds,
  loggedSeconds,
  onSuggestHint,
}: StudyTimerProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const dcopy = getDesignCopy(lang);
  const lcopy = getLabCopy(lang);
  const isDesign = track.id === 'sysdesign';
  const isDevOps = track.id === 'devops';
  const resolvedPresets = presets ?? track.timerPresets;
  const resolvedDefault = defaultMinutes ?? resolvedPresets.practice;
  const prefersReduced = Boolean(useReducedMotion());
  const [targetMinutes, setTargetMinutes] = React.useState(resolvedDefault);
  const [remaining, setRemaining] = React.useState(resolvedDefault * 60);
  const [running, setRunning] = React.useState(false);
  const [completed, setCompleted] = React.useState(false);
  const elapsedRef = React.useRef(0);

  React.useEffect(() => {
    setRunning(false);
    setCompleted(false);
    setTargetMinutes(resolvedDefault);
    setRemaining(resolvedDefault * 60);
    elapsedRef.current = 0;
  }, [resolvedDefault, problemId]);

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

  React.useEffect(() => {
    return () => {
      if (elapsedRef.current > 0) {
        onLogSeconds(problemId, elapsedRef.current);
        elapsedRef.current = 0;
      }
    };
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
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const loggedMin = Math.floor(loggedSeconds / 60);
  const elapsedMin = Math.max(0, (totalSeconds - remaining) / 60);
  const showMockCheckpoints = (isDesign || isDevOps) && targetMinutes === resolvedPresets.mock;
  const checkpointsTitle = isDevOps ? lcopy.timer.checkpointsTitle : dcopy.timer.checkpointsTitle;
  const activeCheckpoints = isDevOps ? lcopy.timer.checkpoints : dcopy.timer.checkpoints;
  const presetList =
    resolvedPresets.practice === resolvedPresets.mock
      ? [resolvedPresets.practice]
      : [resolvedPresets.practice, resolvedPresets.mock];

  const activeCheckpointIdx = React.useMemo(() => {
    if (!showMockCheckpoints || elapsedMin <= 0) return -1;
    let cursor = 0;
    for (let i = 0; i < activeCheckpoints.length; i += 1) {
      cursor += activeCheckpoints[i].minutes;
      if (elapsedMin < cursor) return i;
    }
    return activeCheckpoints.length - 1;
  }, [showMockCheckpoints, elapsedMin, activeCheckpoints]);

  const timerAria = isDevOps
    ? lcopy.timer.ariaLabel
    : isDesign
      ? dcopy.timer.ariaLabel
      : copy.timer.ariaLabel;
  const timerTitle = isDevOps
    ? lcopy.timer.title(targetMinutes)
    : isDesign
      ? dcopy.timer.title(targetMinutes)
      : copy.timer.title(targetMinutes);
  const timerDesc = isDevOps
    ? showMockCheckpoints
      ? lcopy.timer.descMock(targetMinutes)
      : lcopy.timer.descPractice(targetMinutes)
    : isDesign
      ? showMockCheckpoints
        ? dcopy.timer.descMock(targetMinutes)
        : dcopy.timer.descPractice(targetMinutes)
      : targetMinutes === 20
        ? copy.timer.desc20
        : copy.timer.desc35;
  const reachedText = isDevOps
    ? lcopy.timer.reachedBanner(targetMinutes)
    : isDesign
      ? dcopy.timer.reachedBanner(targetMinutes)
      : copy.timer.reachedBanner(targetMinutes);
  const openHintText = isDevOps
    ? lcopy.timer.openHint
    : isDesign
      ? dcopy.timer.openHint
      : copy.timer.openHint;

  return (
    <section aria-label={timerAria} className="p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex min-w-0 items-center gap-2 text-xs font-semibold text-foreground">
          <Timer className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">{timerTitle}</span>
          {running && !prefersReduced ? (
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-status-green animate-pulse"
              aria-hidden="true"
            />
          ) : null}
        </h2>
        <div className="flex shrink-0 items-center gap-0.5 rounded-md border border-border bg-background p-0.5">
          {presetList.map((m) => {
            const active = targetMinutes === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => reset(m)}
                aria-pressed={active}
                className={cn(
                  'relative min-h-[28px] min-w-[40px] rounded-sm px-2 py-0.5 font-mono text-xs tabular-nums transition-colors focus-ring max-lg:min-h-[44px] max-lg:min-w-[44px]',
                  active ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="timer-preset-active"
                    transition={prefersReduced ? { duration: 0 } : SPRING_INDICATOR}
                    className="absolute inset-0 rounded-sm bg-surface-elevated"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">{m}m</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3.5">
        <div className="relative h-[88px] w-[88px] shrink-0">
          <svg viewBox="0 0 88 88" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke="hsl(var(--surface-elevated))"
              strokeWidth="6"
            />
            <motion.circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke={completed ? 'hsl(var(--status-yellow))' : 'hsl(var(--primary))'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: dashOffset }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 0.35, ease: EASE_OUT_EXPO }
              }
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-1.5 text-center">
            <NumberFlowGroup>
              <span className="inline-flex items-baseline font-mono text-sm font-semibold tabular-nums text-foreground">
                <AnimatedNumber value={mins} format={{ minimumIntegerDigits: 2 }} />
                <span aria-hidden="true">:</span>
                <AnimatedNumber value={secs} format={{ minimumIntegerDigits: 2 }} />
              </span>
            </NumberFlowGroup>
            <span className="max-w-[66px] truncate text-[11px] leading-tight text-muted-foreground">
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

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={toggleRun} className="min-h-[38px] flex-1 max-lg:min-h-[44px]">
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
              className="h-[38px] w-[38px] shrink-0 max-lg:h-11 max-lg:w-11"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
          {loggedMin > 0 ? (
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {copy.timer.logged(loggedMin)}
            </span>
          ) : null}
        </div>
      </div>

      <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground">
        {timerDesc}
      </p>

      {showMockCheckpoints ? (
        <div className="mt-3 border-t border-border pt-2.5">
          <span className="mb-1.5 block text-[11px] font-medium text-muted-foreground">
            {checkpointsTitle}
          </span>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[11px] tabular-nums">
            {activeCheckpoints.map((cp, idx) => {
              const isActive = activeCheckpointIdx === idx;
              return (
                <React.Fragment key={cp.label}>
                  {idx > 0 ? (
                    <span className="text-muted-foreground/60" aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      'rounded-sm px-1 py-0.5 transition-colors',
                      isActive
                        ? 'bg-primary-soft font-semibold text-primary'
                        : 'text-muted-foreground',
                    )}
                  >
                    {cp.label} {cp.minutes}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      ) : null}

      <CollapsibleMotion open={completed}>
        <div className="mt-3 flex items-center justify-between gap-2 rounded-md bg-status-yellow-soft px-3 py-2 text-xs text-status-yellow-text">
          <span className="flex items-center gap-1.5 font-medium">
            <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {reachedText}
          </span>
          {onSuggestHint ? (
            <button
              type="button"
              onClick={onSuggestHint}
              className="shrink-0 font-semibold underline underline-offset-2 focus-ring max-lg:min-h-[44px] max-lg:px-1"
            >
              {openHintText}
            </button>
          ) : null}
        </div>
      </CollapsibleMotion>
    </section>
  );
}
