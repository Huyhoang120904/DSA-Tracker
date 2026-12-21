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
  it('renders default TRACK_IDS (3 tracks) in an equal 3-column radiogroup with compact labels & full aria-labels', () => {
    const html = renderSwitcher({
      activeTrackId: 'dsa',
      onSwitchTrack: () => {},
      lang: 'en',
      layoutIdPrefix: 'test-3-default',
    });

    expect(TRACK_IDS).toEqual(['dsa', 'sysdesign', 'devops']);
    expect(html).toContain('role="radiogroup"');
    expect((html.match(/role="radio"/g) ?? []).length).toBe(TRACK_IDS.length);
    expect(html).toContain('grid-cols-3');
    expect(html).toContain('>DSA<');
    expect(html).toContain('>SD<');
    expect(html).toContain('>DevOps<');
    expect(html).toContain('aria-label="System Design"');
    expect(html).toContain('aria-label="DevOps &amp; SRE"');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain('aria-checked="false"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('max-lg:min-h-[44px]');
  });

  it('renders 4+ tracks including an unknown future track using flex-wrap without duplicating DSA copy', () => {
    const fourTracks = ['dsa', 'sysdesign', 'devops', 'frontend'] as unknown as readonly TrackId[];
    const html = renderSwitcher({
      activeTrackId: 'devops',
      onSwitchTrack: () => {},
      lang: 'vi',
      layoutIdPrefix: 'test-4',
      trackIds: fourTracks,
    });

    expect(html).toContain('role="radiogroup"');
    expect((html.match(/role="radio"/g) ?? []).length).toBe(4);
    expect(html).toContain('flex-wrap');
    expect(html).toContain('>DSA<');
    expect(html).toContain('>SysDesign<');
    expect(html).toContain('>DevOps<');
    expect(html).toContain('>Frontend<');
    expect((html.match(/>DSA</g) ?? []).length).toBe(1);
    expect(html).toContain('max-lg:min-h-[44px]');
  });

  it('supports 2-track, 1-track fallback focusability, and empty list', () => {
    const twoHtml = renderSwitcher({
      activeTrackId: 'dsa',
      onSwitchTrack: () => {},
      lang: 'en',
      layoutIdPrefix: 'test-2',
      trackIds: ['dsa', 'sysdesign'],
    });
    expect((twoHtml.match(/role="radio"/g) ?? []).length).toBe(2);
    expect(twoHtml).toContain('grid-cols-2');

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
