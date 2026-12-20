import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MotionConfig } from 'framer-motion';
import { TrackId } from '@/data/types';
import { TrackSwitcher } from '@/components/layout/TrackSwitcher';
import { TRACK_IDS } from '@/tracks/registry';

function renderSwitcher(props: React.ComponentProps<typeof TrackSwitcher>): string {
  return renderToString(
    React.createElement(
      MotionConfig,
      { reducedMotion: 'user' },
      React.createElement(TrackSwitcher, props),
    ),
  );
}

describe('TrackSwitcher (registry-driven)', () => {
  it('renders default TRACK_IDS (2 tracks) in a radiogroup with proper checked and tabIndex state', () => {
    const html = renderSwitcher({
      activeTrackId: 'dsa',
      onSwitchTrack: () => {},
      lang: 'en',
      layoutIdPrefix: 'test-2',
    });

    expect(TRACK_IDS).toEqual(['dsa', 'sysdesign']);
    expect(html).toContain('role="radiogroup"');
    expect((html.match(/role="radio"/g) ?? []).length).toBe(TRACK_IDS.length);
    expect(html).toContain('grid-cols-2');
    expect(html).toContain('DSA');
    expect(html).toContain('SysDesign');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain('aria-checked="false"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('tabindex="-1"');
  });

  it('renders 3+ tracks including an unknown future track without crashing or duplicating DSA copy', () => {
    const threeTracks = ['dsa', 'sysdesign', 'devops'] as unknown as readonly TrackId[];
    const html = renderSwitcher({
      activeTrackId: 'sysdesign',
      onSwitchTrack: () => {},
      lang: 'vi',
      layoutIdPrefix: 'test-3',
      trackIds: threeTracks,
    });

    expect(html).toContain('role="radiogroup"');
    expect((html.match(/role="radio"/g) ?? []).length).toBe(3);
    expect(html).toContain('flex-wrap');
    expect(html).toContain('DSA');
    expect(html).toContain('SysDesign');
    expect(html).toContain('Devops');
    expect((html.match(/>DSA</g) ?? []).length).toBe(1);
    expect(html).toContain('max-lg:min-h-[44px]');
  });

  it('keeps radiogroup keyboard-focusable when activeTrackId is absent from trackIds and handles empty list', () => {
    const html = renderSwitcher({
      activeTrackId: 'dsa',
      onSwitchTrack: () => {},
      lang: 'en',
      layoutIdPrefix: 'test-fallback',
      trackIds: ['sysdesign'],
    });
    expect((html.match(/role="radio"/g) ?? []).length).toBe(1);
    expect(html).toContain('grid-cols-1');
    expect(html).toContain('tabindex="0"');

    const emptyHtml = renderSwitcher({
      activeTrackId: 'dsa',
      onSwitchTrack: () => {},
      lang: 'en',
      layoutIdPrefix: 'test-empty',
      trackIds: [],
    });
    expect(emptyHtml).toBe('');
  });
});
