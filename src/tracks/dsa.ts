import { ALL_PROBLEMS, ALL_WEEKS, TOTAL_COURSE_DAYS, TOTAL_WEEKS } from '@/data/curriculum';
import {
  CURRICULUM_PHASES,
  MINDMAP_EDGES,
  MINDMAP_NODES,
  MINDMAP_NODE_SIZE,
  MINDMAP_VIEWBOX,
  WEEK_THEORY_MODULES,
} from '@/data/theoryCurriculum';
import { TECH_RESOURCES } from '@/data/resources';
import { BIG_O_QUICK_TABLE, PYTHON_TOOLKIT_ITEMS } from '@/data/pythonToolkit';
import { BIG_O_VI, RESOURCES_VI, TOOLKIT_VI, WEEKS_VI } from '@/data/translationsWeeks.vi';
import { PROBLEMS_VI_1 } from '@/data/translationsProblems1.vi';
import { PROBLEMS_VI_2 } from '@/data/translationsProblems2.vi';
import { buildTrackRuntime } from './runtime';
import { TrackRuntime } from './types';

export const DSA_TRACK: TrackRuntime = buildTrackRuntime({
  id: 'dsa',
  storageKey: 'cadence_dsa_v1',
  defaultStartDate: '2026-12-21',
  totalDays: TOTAL_COURSE_DAYS,
  totalWeeks: TOTAL_WEEKS,
  label: {
    vi: 'DSA & Python',
    en: 'DSA & Python',
  },
  brand: {
    vi: 'Cadence DSA',
    en: 'Cadence DSA',
  },
  documentTitle: {
    vi: 'Cadence DSA — Lộ trình 12 Tuần Phỏng vấn Python',
    en: 'Cadence DSA — 12-Week Python Interview Workbench',
  },
  capsuleLabel: {
    vi: 'Core CS',
    en: 'Core CS',
  },
  items: ALL_PROBLEMS,
  weeks: ALL_WEEKS,
  phases: CURRICULUM_PHASES,
  theoryModules: WEEK_THEORY_MODULES,
  mindmap: {
    viewBox: MINDMAP_VIEWBOX,
    nodeSize: MINDMAP_NODE_SIZE,
    nodes: MINDMAP_NODES,
    edges: MINDMAP_EDGES,
  },
  resources: TECH_RESOURCES,
  toolkitItems: PYTHON_TOOLKIT_ITEMS,
  quickTable: BIG_O_QUICK_TABLE,
  translations: {
    items: {
      ...PROBLEMS_VI_1,
      ...PROBLEMS_VI_2,
    },
    weeks: WEEKS_VI,
    resources: RESOURCES_VI,
    toolkit: TOOLKIT_VI,
    quickTable: BIG_O_VI,
  },
  timerPresets: { practice: 20, mock: 35 },
  defaultBookmarks: ['neetcode-roadmap', 'py-collections', 'py-time-complexity', 'tih-coding'],
});
