import { describe, expect, it } from 'vitest';
import {
  exportToCSV,
  exportToICS,
  exportToJSON,
  exportToMarkdown,
  parseImportedJSON,
} from '@/lib/exporters';
import { generateSchedule } from '@/lib/scheduler';
import { createDefaultState } from '@/hooks/useCourseStore';
import { DSA_TRACK } from '@/tracks/dsa';

describe('exporters', () => {
  const settings = {
    startDate: '2026-12-21',
    theme: 'dark' as const,
    lang: 'en' as const,
    weekdayTime: '20:00',
    weekdayDurationMin: 60,
    weekendTime: '09:00',
    weekendDurationMin: 150,
    skippedDates: [] as string[],
  };
  const schedule = generateSchedule(settings.startDate, settings.skippedDates, undefined, 'en', DSA_TRACK);

  it('generates Markdown covering all 15 weeks and exact start/end dates (EN + VI)', () => {
    const mdEn = exportToMarkdown(schedule, {}, settings, DSA_TRACK);
    expect(mdEn).toContain('# Cadence DSA');
    expect(mdEn).toContain('2026-12-21');
    expect(mdEn).toContain('2027-04-04');
    for (let w = 1; w <= 15; w++) {
      expect(mdEn).toContain(`## Week ${w}:`);
    }

    const viSchedule = generateSchedule(settings.startDate, settings.skippedDates, 105, 'vi', DSA_TRACK);
    const mdVi = exportToMarkdown(viSchedule, {}, { ...settings, lang: 'vi' }, DSA_TRACK);
    expect(mdVi).toContain('Lộ trình 15 Tuần');
    expect(mdVi).toContain('## Tuần 1:');
    expect(mdVi).toContain('| T2 |');
  });

  it('generates valid RFC 5545 .ics calendar events with configured times', () => {
    const ics = exportToICS(schedule, settings, DSA_TRACK);
    expect(ics.startsWith('BEGIN:VCALENDAR')).toBe(true);
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('DTSTART:20261221T200000');
    expect(ics).toContain('DTEND:20261221T210000');
    expect(ics).toContain('DTSTART:20261226T090000');
    expect(ics).toContain('DTEND:20261226T113000');
    const eventCount = (ics.match(/BEGIN:VEVENT/g) ?? []).length;
    expect(eventCount).toBe(105);
  });

  it('generates properly escaped CSV with header + 120 rows', () => {
    const csv = exportToCSV(schedule, {
      'w1-two-sum': {
        rating: 'yellow',
        completedDate: '2026-12-23',
        lastReviewedDate: '2026-12-23',
        nextReviewDate: '2026-12-26',
        reviewStep: 1,
        remainingIntervals: [3],
        reviewCount: 1,
        patternTrigger: 'Need pair sum, use "hash map"',
        notes: '',
        checkedEdgeCases: [],
        secondsLogged: 900,
      },
    }, 'vi', DSA_TRACK);
    const lines = csv.split('\n');
    expect(lines.length).toBe(121); // header + 120 problems
    expect(csv).toContain('"Need pair sum, use ""hash map"""');
  });

  it('round-trips JSON backup including completedTheoryWeeks and handles legacy backups', () => {
    const state = createDefaultState(DSA_TRACK);
    state.settings.startDate = '2027-01-04';
    state.completedTheoryWeeks = [1, 2, 5];
    const raw = exportToJSON(state);
    const ok = parseImportedJSON(raw);
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.state.settings.startDate).toBe('2027-01-04');
      expect(ok.state.completedTheoryWeeks).toEqual([1, 2, 5]);
    }

    // Legacy backup without completedTheoryWeeks defaults safely to []
    const legacy = { ...state } as Record<string, unknown>;
    delete legacy.completedTheoryWeeks;
    const legacyParsed = parseImportedJSON(JSON.stringify(legacy));
    expect(legacyParsed.ok).toBe(true);
    if (legacyParsed.ok) {
      expect(legacyParsed.state.completedTheoryWeeks).toEqual([]);
    }

    const bad = parseImportedJSON('{broken json');
    expect(bad.ok).toBe(false);
    const missing = parseImportedJSON(JSON.stringify({ hello: 'world' }));
    expect(missing.ok).toBe(false);
  });
});
