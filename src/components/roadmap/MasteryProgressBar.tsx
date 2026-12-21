import { AlertTriangle, CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { UICopy } from '@/lib/i18n';
import type { NodeStatus } from '@/lib/roadmapBoard';
import { cn } from '@/lib/utils';

export interface NodeStatusVisual {
  label: string;
  Icon: LucideIcon;
  textClass: string;
  badgeClass: string;
}

/**
 * Shared accessible icon + label + semantic token mapping for roadmap node mastery states.
 */
export function getNodeStatusVisual(
  status: NodeStatus,
  copy: UICopy['roadmapBoard'],
): NodeStatusVisual {
  switch (status) {
    case 'mastered':
      return {
        label: copy.status.mastered,
        Icon: CheckCircle2,
        textClass: 'text-status-green-text',
        badgeClass: 'bg-status-green-soft text-status-green-text border-status-green/35',
      };
    case 'needs-review':
      return {
        label: copy.status.needsReview,
        Icon: RotateCcw,
        textClass: 'text-status-red-text',
        badgeClass: 'bg-status-red-soft text-status-red-text border-status-red/35',
      };
    case 'in-progress':
      return {
        label: copy.status.inProgress,
        Icon: AlertTriangle,
        textClass: 'text-status-yellow-text',
        badgeClass: 'bg-status-yellow-soft text-status-yellow-text border-status-yellow/35',
      };
    default:
      return {
        label: copy.status.untouched,
        Icon: Circle,
        textClass: 'text-muted-foreground',
        badgeClass: 'bg-surface-elevated text-muted-foreground border-border',
      };
  }
}

export interface MasteryProgressBarProps {
  mastered: number;
  review: number;
  weak: number;
  total: number;
  label?: string;
  /** Omit role="img" / aria-label when adjacent text already communicates exact counts. */
  decorative?: boolean;
  className?: string;
}

/**
 * Shared tokenized segmented G/Y/R mastery bar used across Mindmap, Board Canvas, and Node Drawer.
 */
export function MasteryProgressBar({
  mastered,
  review,
  weak,
  total,
  label,
  decorative = false,
  className,
}: MasteryProgressBarProps) {
  const denom = Math.max(1, total);
  const gPct = Math.min(100, (Math.max(0, mastered) / denom) * 100);
  const yPct = Math.min(100 - gPct, (Math.max(0, review) / denom) * 100);
  const rPct = Math.min(100 - gPct - yPct, (Math.max(0, weak) / denom) * 100);

  return (
    <div
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
      className={cn(
        'flex h-1.5 w-full gap-px overflow-hidden rounded-full bg-surface-elevated',
        className,
      )}
    >
      {gPct > 0 ? <span className="h-full bg-status-green" style={{ width: `${gPct}%` }} /> : null}
      {yPct > 0 ? <span className="h-full bg-status-yellow" style={{ width: `${yPct}%` }} /> : null}
      {rPct > 0 ? <span className="h-full bg-status-red" style={{ width: `${rPct}%` }} /> : null}
    </div>
  );
}
