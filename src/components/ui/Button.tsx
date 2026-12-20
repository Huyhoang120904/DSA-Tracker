import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,background-color,border-color,transform,opacity] duration-fast active:scale-[0.985] focus-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover active:opacity-95',
        secondary:
          'bg-secondary text-secondary-foreground border border-border hover:bg-secondary-hover hover:border-border-strong',
        outline:
          'border border-border bg-transparent text-foreground hover:bg-surface-elevated hover:border-border-strong',
        ghost: 'text-muted-foreground hover:bg-surface-elevated hover:text-foreground',
        destructive:
          'bg-destructive text-destructive-foreground hover:opacity-90 active:opacity-85',
        green:
          'bg-status-green-soft text-status-green-text border border-status-green/35 hover:bg-status-green/20',
        yellow:
          'bg-status-yellow-soft text-status-yellow-text border border-status-yellow/35 hover:bg-status-yellow/20',
        red:
          'bg-status-red-soft text-status-red-text border border-status-red/35 hover:bg-status-red/20',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-9 px-3.5 text-sm',
        lg: 'h-10 px-4 text-sm',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
