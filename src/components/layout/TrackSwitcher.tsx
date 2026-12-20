import * as React from 'react';
import { motion } from 'framer-motion';
import { Code2, Layers } from 'lucide-react';
import { Language, TrackId } from '@/data/types';
import { getTrackCopy } from '@/lib/i18n';
import { SPRING_INDICATOR } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface TrackSwitcherProps {
  activeTrackId: TrackId;
  onSwitchTrack: (id: TrackId) => void;
  lang: Language;
  layoutIdPrefix: string;
  className?: string;
}

const TRACK_OPTIONS: {
  id: TrackId;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dsa', icon: Code2 },
  { id: 'sysdesign', icon: Layers },
];

export function TrackSwitcher({
  activeTrackId,
  onSwitchTrack,
  lang,
  layoutIdPrefix,
  className,
}: TrackSwitcherProps) {
  const activeCopy = getTrackCopy(activeTrackId, lang);
  const radioRefs = React.useRef<Record<TrackId, HTMLButtonElement | null>>({
    dsa: null,
    sysdesign: null,
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % TRACK_OPTIONS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + TRACK_OPTIONS.length) % TRACK_OPTIONS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = TRACK_OPTIONS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = TRACK_OPTIONS[nextIndex];
      radioRefs.current[target.id]?.focus();
      if (target.id !== activeTrackId) {
        onSwitchTrack(target.id);
      }
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={activeCopy.switcherAriaLabel}
      className={cn(
        'grid w-full grid-cols-2 gap-1 rounded-md border border-rail-border bg-rail-hover/50 p-1',
        className,
      )}
    >
      {TRACK_OPTIONS.map((option, idx) => {
        const Icon = option.icon;
        const selected = activeTrackId === option.id;
        const optionCopy = getTrackCopy(option.id, lang);

        return (
          <button
            key={option.id}
            ref={(el) => {
              radioRefs.current[option.id] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => {
              if (!selected) onSwitchTrack(option.id);
            }}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'relative flex min-h-[36px] min-w-0 items-center justify-center gap-1.5 rounded-sm px-2 py-1.5 text-xs font-medium transition-colors duration-fast focus-ring',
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
            <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="relative z-10 truncate">{optionCopy.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
