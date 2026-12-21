import * as React from 'react';
import { motion } from 'framer-motion';
import { Code2, Layers, Terminal } from 'lucide-react';
import { Language, TrackId } from '@/data/types';
import { getTrackCopy } from '@/lib/i18n';
import { SPRING_INDICATOR } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { TRACK_IDS } from '@/tracks/registry';

export interface TrackSwitcherProps {
  activeTrackId: TrackId;
  onSwitchTrack: (id: TrackId) => void;
  lang: Language;
  layoutIdPrefix: string;
  trackIds?: readonly TrackId[];
  className?: string;
}

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dsa: Code2,
  sysdesign: Layers,
  devops: Terminal,
};

const FALLBACK_TRACK_ICON: React.ComponentType<{ className?: string }> = Terminal;

function formatFallbackTrackLabel(id: string): string {
  return id
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function getTrackLabels(
  id: TrackId,
  lang: Language,
  useCompact: boolean,
): { displayLabel: string; fullLabel: string } {
  const optionCopy = getTrackCopy(id, lang);
  // getTrackCopy falls back to the DSA entry object for unregistered track IDs.
  if (id !== 'dsa' && optionCopy === getTrackCopy('dsa', lang)) {
    const fallback = formatFallbackTrackLabel(id);
    return { displayLabel: fallback, fullLabel: fallback };
  }
  return {
    displayLabel: useCompact ? optionCopy.compactLabel : optionCopy.shortLabel,
    fullLabel: optionCopy.trackLabel,
  };
}

export function TrackSwitcher({
  activeTrackId,
  onSwitchTrack,
  lang,
  layoutIdPrefix,
  trackIds = TRACK_IDS,
  className,
}: TrackSwitcherProps) {
  const activeCopy = getTrackCopy(activeTrackId, lang);
  const radioRefs = React.useRef<Partial<Record<string, HTMLButtonElement | null>>>({});

  if (trackIds.length === 0) return null;

  const hasActiveInList = trackIds.includes(activeTrackId);
  const isThreeTracks = trackIds.length === 3;
  const isFourPlusTracks = trackIds.length >= 4;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % trackIds.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + trackIds.length) % trackIds.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = trackIds.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetId = trackIds[nextIndex];
      radioRefs.current[targetId]?.focus();
      if (targetId !== activeTrackId) {
        onSwitchTrack(targetId);
      }
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={activeCopy.switcherAriaLabel}
      className={cn(
        'w-full gap-1 rounded-md border border-rail-border bg-rail-hover/50 p-1',
        isThreeTracks
          ? 'grid grid-cols-3'
          : isFourPlusTracks
            ? 'flex flex-wrap'
            : trackIds.length === 1
              ? 'grid grid-cols-1'
              : 'grid grid-cols-2',
        className,
      )}
    >
      {trackIds.map((id, idx) => {
        const Icon = TRACK_ICONS[id] ?? FALLBACK_TRACK_ICON;
        const selected = activeTrackId === id;
        const tabFocusable = hasActiveInList ? selected : idx === 0;
        const { displayLabel, fullLabel } = getTrackLabels(id, lang, isThreeTracks);

        return (
          <button
            key={id}
            ref={(el) => {
              radioRefs.current[id] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={fullLabel}
            title={fullLabel}
            tabIndex={tabFocusable ? 0 : -1}
            onClick={() => {
              if (!selected) onSwitchTrack(id);
            }}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'relative flex min-h-[36px] min-w-0 items-center justify-center rounded-sm py-1.5 font-medium transition-colors duration-fast focus-ring max-lg:min-h-[44px]',
              isThreeTracks ? 'gap-1 px-1.5 text-[11px]' : 'gap-1.5 px-2 text-xs',
              isFourPlusTracks && 'flex-1 basis-[calc(50%-0.25rem)]',
              selected
                ? 'text-rail-foreground'
                : 'text-rail-muted hover:text-rail-foreground',
            )}
          >
            {selected ? (
              <motion.span
                layoutId={`${layoutIdPrefix}-track-active`}
                transition={SPRING_INDICATOR}
                className="absolute inset-0 rounded-sm border border-rail-border bg-rail-active shadow-sm"
                aria-hidden="true"
              />
            ) : null}
            <Icon
              className={cn('relative z-10 shrink-0', isThreeTracks ? 'h-3 w-3' : 'h-3.5 w-3.5')}
              aria-hidden="true"
            />
            <span className="relative z-10 truncate">{displayLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
