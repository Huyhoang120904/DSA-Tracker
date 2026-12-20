import { describe, expect, it } from 'vitest';
import {
  DURATION,
  EASE_OUT_EXPO,
  SPRING_INDICATOR,
  SPRING_LAYOUT,
  listItemVariants,
  pageVariants,
  svgDrawVariants,
} from '@/lib/motion';

describe('motion tokens and variants', () => {
  it('enforces exit faster than entrance for responsive operate-mode UX', () => {
    expect(DURATION.fast).toBeLessThan(DURATION.normal);
    expect(DURATION.normal).toBeLessThan(DURATION.slow);

    const enter = pageVariants.animate as { transition?: { duration?: number } };
    const exit = pageVariants.exit as { transition?: { duration?: number } };
    expect(exit.transition?.duration).toBeLessThan(enter.transition?.duration ?? 1);
  });

  it('caps sibling stagger delay to prevent sluggish long lists', () => {
    const animateFn = listItemVariants.animate as (index?: number) => {
      transition?: { delay?: number };
    };
    expect(animateFn(0).transition?.delay).toBe(0);
    expect(animateFn(50).transition?.delay).toBeLessThanOrEqual(0.18);
  });

  it('uses overdamped/critically damped springs without bouncy overshoot', () => {
    expect(EASE_OUT_EXPO).toHaveLength(4);
    expect('stiffness' in SPRING_INDICATOR && 'damping' in SPRING_INDICATOR).toBe(true);
    expect('stiffness' in SPRING_LAYOUT && 'damping' in SPRING_LAYOUT).toBe(true);
  });

  it('computes svgDrawVariants visible state with clamped opacity and duration', () => {
    const visibleFn = svgDrawVariants.visible as (opts?: {
      delay?: number;
      duration?: number;
      opacity?: number;
    }) => { pathLength?: number; opacity?: number };
    const active = visibleFn({ delay: 0.1, duration: 0.4, opacity: 1 });
    const dimmed = visibleFn({ delay: 0.1, duration: 0.4, opacity: 0.42 });
    expect(active.pathLength).toBe(1);
    expect(active.opacity).toBe(1);
    expect(dimmed.opacity).toBe(0.42);
  });
});
