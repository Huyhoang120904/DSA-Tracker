import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen, CheckCircle2, Code2, Terminal, Workflow } from 'lucide-react';
import { Language, StudyStep } from '@/data/types';
import { useTrack } from '@/tracks/TrackContext';
import { getCopy } from '@/lib/i18n';
import { getDesignCopy } from '@/lib/i18nDesign';
import { getLabCopy } from '@/lib/i18nLab';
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
  const lcopy = getLabCopy(lang);
  const isDesign = track.id === 'sysdesign';
  const isDevOps = track.id === 'devops';
  const prefersReduced = Boolean(useReducedMotion());

  const step1Meta = theoryCompleted
    ? copy.stepper.step1DoneMeta
    : isDevOps
      ? lcopy.stepper.step1Meta(theoryReadMinutes)
      : isDesign
        ? dcopy.stepper.step1Meta(theoryReadMinutes)
        : copy.stepper.step1Meta(theoryReadMinutes);

  const step2Meta = isDevOps
    ? lcopy.stepper.step2Meta(dayMasteredCount, dayProblemCount)
    : isDesign
      ? dcopy.stepper.step2Meta(dayMasteredCount, dayProblemCount)
      : copy.stepper.step2Meta(dayMasteredCount, dayProblemCount);

  return (
    <nav
      aria-label={
        isDevOps
          ? lcopy.stepper.ariaLabel
          : isDesign
            ? dcopy.stepper.ariaLabel
            : copy.stepper.ariaLabel
      }
      className="flex min-w-0 items-stretch gap-3 border-b border-border sm:gap-6"
    >
      <button
        type="button"
        onClick={() => onSelectStep('theory')}
        aria-current={step === 'theory' ? 'step' : undefined}
        className={cn(
          'group relative flex min-h-[44px] min-w-0 flex-1 items-center gap-2 pb-2.5 pt-1.5 text-left transition-colors duration-fast focus-ring sm:flex-none sm:gap-2.5 sm:pt-1',
          step === 'theory'
            ? 'text-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {step === 'theory' ? (
          <motion.span
            layoutId="study-phase-active"
            transition={prefersReduced ? { duration: 0 } : SPRING_INDICATOR}
            className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary"
            aria-hidden="true"
          />
        ) : null}
        {theoryCompleted ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-status-green" aria-hidden="true" />
        ) : (
          <BookOpen
            className={cn(
              'h-4 w-4 shrink-0 transition-colors',
              step === 'theory'
                ? 'text-primary'
                : 'text-muted-foreground group-hover:text-foreground',
            )}
            aria-hidden="true"
          />
        )}
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="text-[13px] font-semibold leading-snug sm:text-sm">
            {copy.stepper.step1Title(week)}
          </span>
          <span className="hidden shrink-0 font-mono text-xs tabular-nums text-muted-foreground sm:inline">
            {step1Meta}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectStep('practice')}
        aria-current={step === 'practice' ? 'step' : undefined}
        className={cn(
          'group relative flex min-h-[44px] min-w-0 flex-1 items-center gap-2 pb-2.5 pt-1.5 text-left transition-colors duration-fast focus-ring sm:flex-none sm:gap-2.5 sm:pt-1',
          step === 'practice'
            ? 'text-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {step === 'practice' ? (
          <motion.span
            layoutId="study-phase-active"
            transition={prefersReduced ? { duration: 0 } : SPRING_INDICATOR}
            className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-primary"
            aria-hidden="true"
          />
        ) : null}
        {isDevOps ? (
          <Terminal
            className={cn(
              'h-4 w-4 shrink-0 transition-colors',
              step === 'practice'
                ? 'text-primary'
                : 'text-muted-foreground group-hover:text-foreground',
            )}
            aria-hidden="true"
          />
        ) : isDesign ? (
          <Workflow
            className={cn(
              'h-4 w-4 shrink-0 transition-colors',
              step === 'practice'
                ? 'text-primary'
                : 'text-muted-foreground group-hover:text-foreground',
            )}
            aria-hidden="true"
          />
        ) : (
          <Code2
            className={cn(
              'h-4 w-4 shrink-0 transition-colors',
              step === 'practice'
                ? 'text-primary'
                : 'text-muted-foreground group-hover:text-foreground',
            )}
            aria-hidden="true"
          />
        )}
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="text-[13px] font-semibold leading-snug sm:text-sm">
            {isDevOps
              ? lcopy.stepper.step2Title
              : isDesign
                ? dcopy.stepper.step2Title
                : copy.stepper.step2Title}
          </span>
          <span className="hidden shrink-0 font-mono text-xs tabular-nums text-muted-foreground sm:inline">
            {step2Meta}
          </span>
        </span>
      </button>
    </nav>
  );
}
