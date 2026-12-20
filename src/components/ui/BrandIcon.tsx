import { cn } from '@/lib/utils';

interface BrandIconProps {
  className?: string;
  'aria-hidden'?: boolean;
}

export function BrandIcon({ className, 'aria-hidden': ariaHidden = true }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden={ariaHidden}
      className={cn('h-7 w-7 shrink-0', className)}
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="hsl(var(--rail))"
        stroke="hsl(var(--rail-border))"
        strokeWidth="2"
      />
      <path
        d="M44 19H25C22.2386 19 20 21.2386 20 24V40C20 42.7614 22.2386 45 25 45H44"
        stroke="hsl(var(--primary))"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="20"
        y1="32"
        x2="43"
        y2="32"
        stroke="hsl(var(--status-green))"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="44" cy="19" r="5" fill="hsl(var(--primary))" />
      <circle cx="44" cy="45" r="5" fill="hsl(var(--primary))" />
      <circle cx="44" cy="32" r="5.5" fill="hsl(var(--status-green))" />
      <circle
        cx="20"
        cy="32"
        r="5.5"
        fill="hsl(var(--rail-foreground))"
        stroke="hsl(var(--primary))"
        strokeWidth="3"
      />
    </svg>
  );
}
