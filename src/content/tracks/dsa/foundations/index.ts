import { defineFoundations } from '@/content/schema';
import { foundation01 } from './01-time-complexity';
import { foundation02 } from './02-space-cache-locality';
import { foundation03 } from './03-constraints-budgeting';
import { foundation04 } from './04-data-structures-ram';
import { foundation05 } from './05-recursion-backtracking';
import { foundation06 } from './06-sorting-binary-search';
import { foundation07 } from './07-graph-tree-traversal';
import { foundation08 } from './08-math-number-theory-bits';
import { foundation09 } from './09-cpython-internals-stdlib';
import { foundation10 } from './10-proofs-umpire-playbook';

export const DSA_FOUNDATIONS = defineFoundations([
  foundation01,
  foundation02,
  foundation03,
  foundation04,
  foundation05,
  foundation06,
  foundation07,
  foundation08,
  foundation09,
  foundation10,
]);
