import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, CheckCircle2, Code2, Workflow } from 'lucide-react';
import { Language, StudyStep } from '@/data/types';
import { useTrack } from '@/tracks/TrackContext';
import { getCopy } from '@/lib/i18n';
import { getDesignCopy } from '@/lib/i18nDesign';
import { SPRING_INDICATOR } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface StudyPhaseStepperProps {
  week: number;
  step: StudyStep;
  theoryCompleted: boolean;
  theoryReadMinutes: number;
  dayProblemCount: number;
  dayMasteredCount: number;
  lang: Language;
  onSelectStep: (step: StudyStep) => void;
}

export function StudyPhaseStepper({
  week,
  step,
  theoryCompleted,
  theoryReadMinutes,
  dayProblemCount,
  dayMasteredCount,
  lang,
  onSelectStep,
}: StudyPhaseStepperProps) {
  const track = useTrack();
  const copy = getCopy(lang);
  const dcopy = getDesignCopy(lang);
  const isDesign = track.id === 'sysdesign';

  return (
    <nav
      aria-label={isDesign ? dcopy.stepper.ariaLabel : copy.stepper.ariaLabel}
      className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center"
    >
      <button
        type="button"
        onClick={() => onSelectStep('theory')}
        aria-current={step === 'theory' ? 'step' : undefined}
        className={cn(
          'relative flex min-h-[54px] items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors duration-fast focus-ring sm:px-4',
          step === 'theory'
            ? 'border-transparent text-foreground'
            : theoryCompleted
              ? 'border-status-green/35 bg-surface text-foreground hover:border-status-green'
              : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground',
        )}
      >
        {step === 'theory' ? (
          <motion.span
            layoutId="study-phase-active"
            transition={SPRING_INDICATOR}
            className="absolute inset-0 rounded-lg border border-primary bg-primary-soft"
            aria-hidden="true"
          />
        ) : null}
        <span
          className={cn(
            'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold transition-colors',
            theoryCompleted
              ? 'bg-status-green-soft text-status-green-text'
              : step === 'theory'
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-elevated text-foreground',
          )}
        >
          {theoryCompleted ? (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <span className="relative z-10 flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm font-semibold text-foreground">
            {copy.stepper.step1Title(week)}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {theoryCompleted
              ? copy.stepper.step1DoneMeta
              : isDesign
                ? dcopy.stepper.step1Meta(theoryReadMinutes)
                : copy.stepper.step1Meta(theoryReadMinutes)}
          </span>
        </span>
      </button>

      <ArrowRight
        className="mx-auto hidden h-4 w-4 text-muted-foreground sm:block"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={() => onSelectStep('practice')}
        aria-current={step === 'practice' ? 'step' : undefined}
        className={cn(
          'relative flex min-h-[54px] items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors duration-fast focus-ring sm:px-4',
          step === 'practice'
            ? 'border-transparent text-foreground'
            : 'border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground',
        )}
      >
        {step === 'practice' ? (
          <motion.span
            layoutId="study-phase-active"
            transition={SPRING_INDICATOR}
            className="absolute inset-0 rounded-lg border border-primary bg-primary-soft"
            aria-hidden="true"
          />
        ) : null}
        <span
          className={cn(
            'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold transition-colors',
            step === 'practice'
              ? 'bg-primary text-primary-foreground'
              : 'bg-surface-elevated text-foreground',
          )}
        >
          {isDesign ? (
            <Workflow className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Code2 className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <span className="relative z-10 flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm font-semibold text-foreground">
            {isDesign ? dcopy.stepper.step2Title : copy.stepper.step2Title}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {isDesign
              ? dcopy.stepper.step2Meta(dayMasteredCount, dayProblemCount)
              : copy.stepper.step2Meta(dayMasteredCount, dayProblemCount)}
          </span>
        </span>
      </button>
    </nav>
  );
}
