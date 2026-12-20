import type { Transition, Variants } from 'framer-motion';

/**
 * Shared motion tokens aligned with DESIGN.md (Operate + Read mode):
 * Calm, exponential deceleration, exit faster than entrance, zero gratuitous bounce.
 */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.4, 0, 0.2, 1] as const;

export const DURATION = {
  fast: 0.14,
  normal: 0.22,
  slow: 0.32,
  diagram: 0.55,
} as const;

export const SPRING_INDICATOR: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 36,
  mass: 0.8,
};

export const SPRING_LAYOUT: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 32,
  mass: 0.9,
};

export const TRANSITION_ENTER: Transition = {
  duration: DURATION.normal,
  ease: EASE_OUT_EXPO,
};

export const TRANSITION_EXIT: Transition = {
  duration: DURATION.fast,
  ease: EASE_IN_OUT,
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.normal, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: DURATION.fast, ease: EASE_IN_OUT },
  },
};

export const tabContentVariants: Variants = {
  initial: { opacity: 0, y: 4 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.18, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    y: -3,
    transition: { duration: 0.12, ease: EASE_IN_OUT },
  },
};

export const listItemVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      delay: Math.min(index * 0.025, 0.18),
      ease: EASE_OUT_EXPO,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: { duration: 0.14, ease: EASE_IN_OUT },
  },
};

/**
 * SVG pathLength draw-in variants.
 * Typed cleanly around framer-motion 11.15 + motion-dom's SVGAttributes pathLength intersection.
 */
export const svgDrawVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: ({
    delay = 0.15,
    duration = 0.45,
    opacity = 1,
  }: {
    delay?: number;
    duration?: number;
    opacity?: number;
  } = {}) => ({
    pathLength: 1,
    opacity,
    transition: {
      pathLength: { duration, delay, ease: EASE_OUT_EXPO },
      opacity: { duration: 0.18 },
    },
  }),
} as unknown as Variants;
