import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import NumberFlow, { NumberFlowGroup, type NumberFlowProps } from '@number-flow/react';
import { DURATION, EASE_IN_OUT, EASE_OUT_EXPO } from '@/lib/motion';
import { cn } from '@/lib/utils';

export { NumberFlowGroup };

interface CollapsibleMotionProps {
  open: boolean;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

/**
 * Smooth height + opacity disclosure powered by Framer Motion.
 * Respects prefers-reduced-motion automatically via MotionConfig + hook.
 */
export function CollapsibleMotion({ open, children, className, id }: CollapsibleMotionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          id={id}
          initial={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={
            prefersReduced
              ? { opacity: 1, transition: { duration: 0.1 } }
              : {
                  height: 'auto',
                  opacity: 1,
                  transition: {
                    height: { duration: DURATION.normal, ease: EASE_OUT_EXPO },
                    opacity: { duration: 0.18, delay: 0.03, ease: EASE_OUT_EXPO },
                  },
                }
          }
          exit={
            prefersReduced
              ? { opacity: 0, transition: { duration: 0.08 } }
              : {
                  height: 0,
                  opacity: 0,
                  transition: {
                    opacity: { duration: 0.11, ease: EASE_IN_OUT },
                    height: { duration: 0.17, ease: EASE_IN_OUT },
                  },
                }
          }
          className={cn('overflow-hidden', className)}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/**
 * Rolling tabular numeric readout backed by @number-flow/react.
 */
export function AnimatedNumber({
  className,
  respectMotionPreference = true,
  ...props
}: NumberFlowProps) {
  return (
    <NumberFlow
      respectMotionPreference={respectMotionPreference}
      className={cn('tabular-nums', className)}
      {...props}
    />
  );
}
