import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-medium whitespace-nowrap border',
  {
    variants: {
      variant: {
        neutral: 'bg-surface-elevated text-muted-foreground border-border',
        primary: 'bg-primary-soft text-primary border-primary/30',
        green: 'bg-status-green-soft text-status-green-text border-status-green/30',
        yellow: 'bg-status-yellow-soft text-status-yellow-text border-status-yellow/30',
        red: 'bg-status-red-soft text-status-red-text border-status-red/30',
        mono: 'bg-surface-elevated text-foreground border-border font-mono tabular-nums',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
