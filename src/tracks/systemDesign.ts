import { SYSTEM_DESIGN_DATA } from '@/data/systemDesign';
import { buildTrackRuntime } from './runtime';
import { TrackRuntime } from './types';

export const SYSTEM_DESIGN_TRACK: TrackRuntime = buildTrackRuntime({
  id: 'sysdesign',
  storageKey: 'cadence_sysdesign_v1',
  defaultStartDate: '2027-03-15',
  totalDays: 84,
  totalWeeks: 12,
  label: {
    vi: 'System Design',
    en: 'System Design',
  },
  brand: {
    vi: 'Cadence System Design',
    en: 'Cadence System Design',
  },
  documentTitle: {
    vi: 'Cadence System Design — Lộ trình 12 Tuần Phỏng vấn',
    en: 'Cadence System Design — 12-Week System Design Workbench',
  },
  capsuleLabel: {
    vi: 'Tình huống thực tế',
    en: 'Case Study',
  },
  items: SYSTEM_DESIGN_DATA.items,
  weeks: SYSTEM_DESIGN_DATA.weeks,
  phases: SYSTEM_DESIGN_DATA.phases,
  theoryModules: SYSTEM_DESIGN_DATA.theoryModules,
  mindmap: SYSTEM_DESIGN_DATA.mindmap,
  resources: SYSTEM_DESIGN_DATA.resources,
  toolkitItems: SYSTEM_DESIGN_DATA.toolkitItems,
  quickTable: SYSTEM_DESIGN_DATA.quickTable,
  translations: SYSTEM_DESIGN_DATA.translations,
  timerPresets: { practice: 30, mock: 45 },
  defaultBookmarks: [
    'sd-hello-delivery',
    'sd-primer',
    'sd-latency-numbers',
    'sd-bytebytego-101',
  ],
});
