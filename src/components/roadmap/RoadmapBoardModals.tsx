import * as React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  FilterX,
  RotateCcw,
} from 'lucide-react';
import { Language } from '@/data/types';
import { getCopy } from '@/lib/i18n';
import { RingMetricMode } from '@/lib/roadmapBoard';
import { SkippedDayPolicy } from '@/lib/streaks';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Controls';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';

export interface RoadmapHelpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lang: Language;
  streakPolicy?: SkippedDayPolicy;
}

export function RoadmapHelpDialog({
  open,
  onOpenChange,
  lang,
  streakPolicy = 'preserve',
}: RoadmapHelpDialogProps) {
  const copy = getCopy(lang);
  const rb = copy.roadmapBoard;

  const kbdClass =
    'inline-flex shrink-0 items-center whitespace-nowrap rounded-sm border border-border-strong bg-surface-elevated px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{rb.helpModal.title}</DialogTitle>
          <DialogDescription>{rb.helpModal.description}</DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-col gap-4 text-sm">
          {/* Section 1: G/Y/R Mastery states */}
          <section className="flex flex-col gap-2.5 border-t border-border pt-3.5">
            <h3 className="text-sm font-semibold text-foreground">
              {rb.helpModal.masteryHeading}
            </h3>
            <ul className="flex flex-col gap-2.5 text-xs text-muted-foreground sm:gap-2">
              <li className="flex flex-col items-start gap-1 sm:grid sm:grid-cols-[9.25rem_minmax(0,1fr)] sm:items-start sm:gap-3">
                <Badge variant="green" className="w-fit shrink-0">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {copy.badges.mastered}
                </Badge>
                <span className="leading-relaxed">{rb.helpModal.masteryGreenDesc}</span>
              </li>
              <li className="flex flex-col items-start gap-1 sm:grid sm:grid-cols-[9.25rem_minmax(0,1fr)] sm:items-start sm:gap-3">
                <Badge variant="yellow" className="w-fit shrink-0">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  {copy.badges.review3d}
                </Badge>
                <span className="leading-relaxed">{rb.helpModal.masteryYellowDesc}</span>
              </li>
              <li className="flex flex-col items-start gap-1 sm:grid sm:grid-cols-[9.25rem_minmax(0,1fr)] sm:items-start sm:gap-3">
                <Badge variant="red" className="w-fit shrink-0">
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  {copy.badges.redo37d}
                </Badge>
                <span className="leading-relaxed">{rb.helpModal.masteryRedDesc}</span>
              </li>
              <li className="flex flex-col items-start gap-1 sm:grid sm:grid-cols-[9.25rem_minmax(0,1fr)] sm:items-start sm:gap-3">
                <Badge variant="neutral" className="w-fit shrink-0">
                  <Circle className="h-2.5 w-2.5" aria-hidden="true" />
                  {copy.badges.unrated}
                </Badge>
                <span className="leading-relaxed">{rb.helpModal.masteryNoneDesc}</span>
              </li>
            </ul>
          </section>

          {/* Section 2: Nodes, edges & keyboard shortcuts */}
          <section className="flex flex-col gap-2.5 border-t border-border pt-3.5">
            <h3 className="text-sm font-semibold text-foreground">
              {rb.helpModal.edgesHeading}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {rb.helpModal.edgesDesc}
            </p>
            <div className="mt-1 flex flex-col gap-2">
              <span className="text-xs font-medium text-foreground">
                {rb.helpModal.shortcutsHeading}
              </span>
              <ul className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <kbd className={kbdClass}>←↑↓→</kbd>
                  <span>{rb.helpModal.shortcutMove}</span>
                </li>
                <li className="flex items-center gap-2">
                  <kbd className={kbdClass}>Enter / Space</kbd>
                  <span>{rb.helpModal.shortcutOpen}</span>
                </li>
                <li className="flex items-center gap-2">
                  <kbd className={kbdClass}>+ / -</kbd>
                  <span>{rb.helpModal.shortcutZoom}</span>
                </li>
                <li className="flex items-center gap-2">
                  <kbd className={kbdClass}>0 / F</kbd>
                  <span>{rb.helpModal.shortcutFit}</span>
                </li>
                <li className="flex items-center gap-2 sm:col-span-2">
                  <kbd className={kbdClass}>Esc</kbd>
                  <span>{rb.helpModal.shortcutClose}</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Section 3: Ring metric definition */}
          <section className="flex flex-col gap-2 border-t border-border pt-3.5">
            <h3 className="text-sm font-semibold text-foreground">
              {rb.helpModal.ringHeading}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {rb.helpModal.ringDesc}
            </p>
            <ul className="flex flex-col gap-1.5 text-xs text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">
                  {rb.stats.ringMasteredLabel}:
                </span>{' '}
                {rb.stats.ringMasteredDef}
              </li>
              <li>
                <span className="font-medium text-foreground">
                  {rb.stats.ringAttemptedLabel}:
                </span>{' '}
                {rb.stats.ringAttemptedDef}
              </li>
            </ul>
          </section>

          {/* Section 4: Streaks & skipped-day rules */}
          <section className="flex flex-col gap-2 border-t border-border pt-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                {rb.helpModal.streaksHeading}
              </h3>
              <Badge variant="neutral" className="text-[11px]">
                {streakPolicy === 'preserve'
                  ? rb.settingsModal.skipPolicyPreserve
                  : rb.settingsModal.skipPolicyStrict}
              </Badge>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {rb.helpModal.streaksDesc}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {streakPolicy === 'preserve'
                ? rb.streaks.policyPreserveNote
                : rb.streaks.policyStrictNote}
            </p>
          </section>
        </div>

        <div className="mt-5 flex justify-end border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="min-h-[38px] max-lg:min-h-[44px]"
          >
            {rb.helpModal.close}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export interface RoadmapSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lang: Language;
  ringMode: RingMetricMode;
  onRingModeChange: (mode: RingMetricMode) => void;
  streakPolicy: SkippedDayPolicy;
  onStreakPolicyChange: (policy: SkippedDayPolicy) => void;
  showLabels?: boolean;
  onShowLabelsChange?: (show: boolean) => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

export function RoadmapSettingsDialog({
  open,
  onOpenChange,
  lang,
  ringMode,
  onRingModeChange,
  streakPolicy,
  onStreakPolicyChange,
  showLabels = true,
  onShowLabelsChange,
  hasActiveFilters = false,
  onResetFilters,
}: RoadmapSettingsDialogProps) {
  const copy = getCopy(lang);
  const rb = copy.roadmapBoard;
  const labelSwitchId = React.useId();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{rb.settingsModal.title}</DialogTitle>
          <DialogDescription>{rb.settingsModal.description}</DialogDescription>
        </DialogHeader>

        <div className="mt-3 divide-y divide-border">
          {/* Ring mode */}
          <div className="flex flex-col gap-2.5 py-4">
            <span className="text-sm font-medium text-foreground">
              {rb.settingsModal.ringModeLabel}
            </span>
            <div
              role="radiogroup"
              aria-label={rb.settingsModal.ringModeLabel}
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {(
                [
                  {
                    value: 'mastered' as const,
                    title: rb.settingsModal.ringModeMastered,
                    desc: rb.stats.ringMasteredDef,
                  },
                  {
                    value: 'attempted' as const,
                    title: rb.settingsModal.ringModeAttempted,
                    desc: rb.stats.ringAttemptedDef,
                  },
                ]
              ).map((option) => {
                const active = ringMode === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onRingModeChange(option.value)}
                    className={cn(
                      'flex min-h-[56px] flex-col items-start gap-1 rounded-md border px-3 py-2.5 text-left transition-colors focus-ring',
                      active
                        ? 'border-primary bg-primary-soft/65 text-foreground'
                        : 'border-border bg-background text-foreground hover:border-border-strong hover:bg-surface-elevated/50',
                    )}
                  >
                    <span className="text-xs font-semibold">{option.title}</span>
                    <span className="text-[11px] leading-snug text-muted-foreground">
                      {option.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Streak skipped-day policy */}
          <div className="flex flex-col gap-2.5 py-4">
            <span className="text-sm font-medium text-foreground">
              {rb.settingsModal.skipPolicyLabel}
            </span>
            <div
              role="radiogroup"
              aria-label={rb.settingsModal.skipPolicyLabel}
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {(
                [
                  {
                    value: 'preserve' as const,
                    title: rb.settingsModal.skipPolicyPreserve,
                    desc: rb.settingsModal.skipPolicyPreserveDesc,
                  },
                  {
                    value: 'strict' as const,
                    title: rb.settingsModal.skipPolicyStrict,
                    desc: rb.settingsModal.skipPolicyStrictDesc,
                  },
                ]
              ).map((option) => {
                const active = streakPolicy === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onStreakPolicyChange(option.value)}
                    className={cn(
                      'flex min-h-[60px] flex-col items-start gap-1 rounded-md border px-3 py-2.5 text-left transition-colors focus-ring',
                      active
                        ? 'border-primary bg-primary-soft/65 text-foreground'
                        : 'border-border bg-background text-foreground hover:border-border-strong hover:bg-surface-elevated/50',
                    )}
                  >
                    <span className="text-xs font-semibold">{option.title}</span>
                    <span className="text-[11px] leading-snug text-muted-foreground">
                      {option.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact vs labeled node cards */}
          {onShowLabelsChange ? (
            <div className="flex items-center justify-between gap-4 py-4">
              <div className="flex min-w-0 flex-col gap-0.5">
                <label
                  htmlFor={labelSwitchId}
                  className="text-sm font-medium text-foreground"
                >
                  {rb.settingsModal.showLabelsLabel}
                </label>
                <p className="text-xs text-muted-foreground">
                  {rb.settingsModal.showLabelsDesc}
                </p>
              </div>
              <Switch
                id={labelSwitchId}
                checked={showLabels}
                onCheckedChange={onShowLabelsChange}
              />
            </div>
          ) : null}

          {/* Reset filters */}
          {onResetFilters ? (
            <div className="flex items-center justify-between gap-4 py-4">
              <span className="text-sm font-medium text-foreground">
                {rb.actions.resetFilters}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasActiveFilters}
                onClick={onResetFilters}
                className="min-h-[36px] gap-1.5 max-lg:min-h-[44px]"
              >
                <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
                {rb.settingsModal.resetFiltersBtn}
              </Button>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex justify-end border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="min-h-[38px] max-lg:min-h-[44px]"
          >
            {rb.settingsModal.close}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
