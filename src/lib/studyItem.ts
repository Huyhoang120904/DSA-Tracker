import { DesignProblem, StudyItem } from '@/data/types';

export function isDesignProblem(item: StudyItem): item is DesignProblem {
  return item.kind === 'design';
}
