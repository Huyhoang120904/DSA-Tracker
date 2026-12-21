import { DesignProblem, LabExercise, Problem, StudyItem } from '@/data/types';

export function isDesignProblem(item: StudyItem): item is DesignProblem {
  return item.kind === 'design';
}

export function isLabExercise(item: StudyItem): item is LabExercise {
  return item.kind === 'lab';
}

export function isDsaProblem(item: StudyItem): item is Problem {
  return !isDesignProblem(item) && !isLabExercise(item);
}

export function getItemReferenceUrl(item: StudyItem): string {
  if (isDesignProblem(item) || isLabExercise(item)) {
    return item.referenceUrl;
  }
  return item.leetcodeUrl;
}

export function getItemReferenceSource(item: StudyItem): string {
  if (isDesignProblem(item) || isLabExercise(item)) {
    return item.referenceSource;
  }
  return 'LeetCode';
}
