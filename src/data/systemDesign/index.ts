import { DesignProblem } from '@/data/types';
import { SD_WEEKS } from './weeks';
import { SD_RESOURCES } from './resources';
import { SD_QUICK_TABLE, SD_TOOLKIT_ITEMS } from './buildingBlocks';
import {
  SD_QUICK_TABLE_VI,
  SD_RESOURCES_VI,
  SD_TOOLKIT_VI,
  SD_WEEKS_VI,
} from './translationsWeeks.vi';
import { SD_PROBLEMS_PART_1 } from './problemsPart1';
import { SD_PROBLEMS_PART_2 } from './problemsPart2';
import { SD_PROBLEMS_PART_3 } from './problemsPart3';
import { SD_PROBLEMS_VI_1 } from './translationsProblems1.vi';
import { SD_PROBLEMS_VI_2 } from './translationsProblems2.vi';
import { SD_PROBLEMS_VI_3 } from './translationsProblems3.vi';
import {
  SD_MINDMAP_EDGES,
  SD_MINDMAP_NODES,
  SD_MINDMAP_NODE_SIZE,
  SD_MINDMAP_VIEWBOX,
  SD_PHASES,
  SD_THEORY_MODULES,
} from './theory';

export const SD_ALL_PROBLEMS: DesignProblem[] = [
  ...SD_PROBLEMS_PART_1,
  ...SD_PROBLEMS_PART_2,
  ...SD_PROBLEMS_PART_3,
];

export const SD_ALL_PROBLEMS_VI = {
  ...SD_PROBLEMS_VI_1,
  ...SD_PROBLEMS_VI_2,
  ...SD_PROBLEMS_VI_3,
};

export const SYSTEM_DESIGN_DATA = {
  items: SD_ALL_PROBLEMS,
  weeks: SD_WEEKS,
  phases: SD_PHASES,
  theoryModules: SD_THEORY_MODULES,
  mindmap: {
    viewBox: SD_MINDMAP_VIEWBOX,
    nodeSize: SD_MINDMAP_NODE_SIZE,
    nodes: SD_MINDMAP_NODES,
    edges: SD_MINDMAP_EDGES,
  },
  resources: SD_RESOURCES,
  toolkitItems: SD_TOOLKIT_ITEMS,
  quickTable: SD_QUICK_TABLE,
  translations: {
    items: SD_ALL_PROBLEMS_VI,
    weeks: SD_WEEKS_VI,
    resources: SD_RESOURCES_VI,
    toolkit: SD_TOOLKIT_VI,
    quickTable: SD_QUICK_TABLE_VI,
  },
};

export {
  SD_WEEKS,
  SD_RESOURCES,
  SD_TOOLKIT_ITEMS,
  SD_QUICK_TABLE,
  SD_PHASES,
  SD_THEORY_MODULES,
  SD_MINDMAP_VIEWBOX,
  SD_MINDMAP_NODE_SIZE,
  SD_MINDMAP_NODES,
  SD_MINDMAP_EDGES,
};
