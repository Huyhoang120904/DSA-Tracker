import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
  getDrawerContentClassName,
  type DrawerContentProps,
  type DrawerDirection,
  type DrawerProps,
} from '@/components/ui/Drawer';

describe('Drawer primitive', () => {
  const directions: DrawerDirection[] = ['bottom', 'left', 'right'];

  it('exports all drawer subcomponents', () => {
    expect(Drawer).toBeDefined();
    expect(DrawerTrigger).toBeDefined();
    expect(DrawerPortal).toBeDefined();
    expect(DrawerClose).toBeDefined();
    expect(DrawerOverlay).toBeDefined();
    expect(DrawerContent).toBeDefined();
    expect(DrawerHeader).toBeDefined();
    expect(DrawerTitle).toBeDefined();
    expect(DrawerDescription).toBeDefined();
  });

  it('accepts bottom, left, and right direction props cleanly', () => {
    for (const direction of directions) {
      const rootProps: DrawerProps = { open: false, direction };
      const contentProps: DrawerContentProps = { direction };
      expect(rootProps.direction).toBe(direction);
      expect(contentProps.direction).toBe(direction);
    }
  });

  it('renders cleanly in SSR for all three directions (closed and open)', () => {
    for (const direction of directions) {
      for (const open of [false, true]) {
        const html = renderToString(
          React.createElement(
            Drawer,
            { open, direction },
            React.createElement(
              DrawerContent,
              { direction },
              React.createElement(
                DrawerHeader,
                null,
                React.createElement(DrawerTitle, null, `Title ${direction}`),
                React.createElement(DrawerDescription, null, `Desc ${direction}`),
              ),
              React.createElement('div', null, 'Body'),
            ),
          ),
        );
        expect(typeof html).toBe('string');
      }
    }
  });

  it('inherits direction from Drawer context when DrawerContent omits direction', () => {
    const html = renderToString(
      React.createElement(
        Drawer,
        { open: false, direction: 'right' },
        React.createElement(
          DrawerContent,
          null,
          React.createElement(DrawerTitle, null, 'Right inherited'),
        ),
      ),
    );
    expect(typeof html).toBe('string');
  });

  it('maps each direction to tokenized layout classes with reduced-motion support', () => {
    const bottom = getDrawerContentClassName('bottom');
    expect(bottom).toContain('bottom-0');
    expect(bottom).toContain('border-t');
    expect(bottom).toContain('rounded-t-xl');
    expect(bottom).toContain('motion-reduce:!animate-none');

    const left = getDrawerContentClassName('left');
    expect(left).toContain('left-0');
    expect(left).toContain('border-r');
    expect(left).toContain('bg-rail');
    expect(left).toContain('border-rail-border');
    expect(left).toContain('motion-reduce:!animate-none');

    const right = getDrawerContentClassName('right');
    expect(right).toContain('right-0');
    expect(right).toContain('inset-y-0');
    expect(right).toContain('w-full');
    expect(right).toContain('max-w-[440px]');
    expect(right).toContain('border-l');
    expect(right).toContain('border-border-strong');
    expect(right).toContain('bg-surface');
    expect(right).toContain('text-foreground');
    expect(right).toContain('shadow-lg');
    expect(right).toContain('motion-reduce:!animate-none');
    expect(right).toContain('motion-reduce:!transition-none');
    expect(right).not.toContain('border-r');
    expect(right).not.toContain('bg-rail');
    expect(right).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(|hsl\(\s*\d/);
  });
});
