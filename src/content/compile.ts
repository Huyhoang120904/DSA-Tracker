import type {
  CurriculumPhase,
  DaySlotMeta,
  DesignProblem,
  DesignProblemTranslation,
  LabExercise,
  LabExerciseTranslation,
  Problem,
  ProblemTranslation,
  PythonToolkitItem,
  QuickRefRow,
  SlotType,
  StudyItem,
  TechResource,
  ToolkitTranslation,
  WeekMeta,
  WeekTheoryModule,
  WeekTranslation,
} from '@/data/types';
import { buildTrackRuntime } from '@/tracks/runtime';
import type { TrackMindmapConfig, TrackRuntime, TrackTranslations } from '@/tracks/types';
import type { UnifiedLesson, UnifiedTrackContent } from './schema';

export function compileTrack<TLesson extends UnifiedLesson = UnifiedLesson>(
  content: UnifiedTrackContent<TLesson>,
): TrackRuntime {
  const sortedWeeks = [...content.weeks].sort((a, b) => a.week - b.week);

  const daySlots: DaySlotMeta[] = [];
  const weekStartByWeek = new Map<number, number>();

  for (const w of sortedWeeks) {
    const duration = Math.max(1, w.durationDays ?? content.schedule.daysPerWeek);
    const reviewOffsets = new Set(
      w.reviewDayOffsets ??
        content.schedule.reviewDayOffsets ??
        (duration >= 2 ? [duration - 2] : []),
    );
    const capsuleOffsets = new Set(
      w.capsuleDayOffsets ??
        content.schedule.capsuleDayOffsets ??
        (duration >= 2 ? [duration - 1] : []),
    );

    const weekStart = daySlots.length;
    weekStartByWeek.set(w.week, weekStart);

    for (let d = 0; d < duration; d++) {
      const hasSaturdayReview = reviewOffsets.has(d);
      const hasSundayCoreCs = capsuleOffsets.has(d);
      const slotType: SlotType = hasSundayCoreCs
        ? 'sunday'
        : hasSaturdayReview
          ? 'saturday'
          : 'weekday';
      daySlots.push({
        dayIndex: weekStart + d,
        week: w.week,
        dayInWeek: d,
        slotType,
        hasSaturdayReview,
        hasSundayCoreCs,
      });
    }
  }

  const totalWeeks = sortedWeeks.length;
  const totalDays = daySlots.length;

  const phases: CurriculumPhase[] = content.phases.map((phase) => ({
    id: phase.id,
    weeks: sortedWeeks.filter((w) => w.phase === phase.id).map((w) => w.week),
    title: phase.title,
    subtitle: phase.subtitle,
  }));

  const mindmap: TrackMindmapConfig = {
    viewBox: content.mindmapLayout.viewBox,
    nodeSize: content.mindmapLayout.nodeSize,
    nodes: sortedWeeks.map((w) => ({
      week: w.week,
      cx: w.mindmap.cx,
      y: w.mindmap.y,
    })),
    edges: sortedWeeks.flatMap((w) =>
      w.prerequisites.map((from) => ({ from, to: w.week })),
    ),
  };

  const weeks: WeekMeta[] = [];
  const weekTranslations: Record<number, WeekTranslation> = {};
  const items: StudyItem[] = [];
  const itemTranslations: Record<
    string,
    ProblemTranslation | DesignProblemTranslation | LabExerciseTranslation
  > = {};
  const theoryModules: WeekTheoryModule[] = [];

  for (const w of sortedWeeks) {
    weeks.push({
      week: w.week,
      title: w.title.en,
      subtitle: w.subtitle.en,
      topicKey: w.topicKey,
      focusPatterns: [...w.focusPatterns],
      targetCount: w.lessons.length,
      resourceIds: [...w.resourceIds],
      coreCs: {
        title: w.capsule.title.en,
        category: w.capsule.category,
        durationMinutes: w.capsule.durationMinutes,
        keyPoints: w.capsule.keyPoints.map((k) => k.en),
        interviewPrompt: w.capsule.interviewPrompt.en,
        resourceIds: [...w.capsule.resourceIds],
      },
    });

    weekTranslations[w.week] = {
      title: w.title.vi,
      subtitle: w.subtitle.vi,
      coreCsTitle: w.capsule.title.vi,
      coreCsKeyPoints: w.capsule.keyPoints.map((k) => k.vi),
      coreCsPrompt: w.capsule.interviewPrompt.vi,
    };

    theoryModules.push({
      week: w.week,
      phase: w.phase,
      prerequisites: [...w.prerequisites],
      readMinutes: w.theory.readMinutes,
      ...(w.theory.diagramKey !== undefined ? { diagramKey: w.theory.diagramKey } : {}),
      shortLabel: w.shortLabel,
      mentalModel: w.theory.mentalModel,
      analogy: w.theory.analogy,
      diagramCaption: w.theory.diagramCaption,
      whenToUse: w.theory.whenToUse,
      coreTemplate: w.theory.coreTemplate,
      dryRun: w.theory.dryRun,
      pitfalls: w.theory.pitfalls,
      deepDiveSections: w.theory.deepDiveSections,
      blogQuotes: w.theory.blogQuotes,
      miniQuiz: w.theory.miniQuiz,
      resourceIds: [...(w.theory.resourceIds ?? w.resourceIds)],
    });

    const weekStart = weekStartByWeek.get(w.week) ?? 0;

    for (const lesson of w.lessons) {
      const dayIndex = weekStart + lesson.day;
      const slotType: SlotType = daySlots[dayIndex]?.slotType ?? 'weekday';
      const topic = lesson.topic ?? w.lessonTopic ?? w.topicKey;

      if (lesson.kind === 'dsa') {
        const problem: Problem = {
          kind: 'dsa',
          id: lesson.id,
          week: w.week,
          dayIndex,
          slotType,
          title: lesson.title,
          leetcodeNum: lesson.leetcodeNum,
          leetcodeUrl: lesson.leetcodeUrl,
          difficulty: lesson.difficulty,
          topic,
          pattern: lesson.pattern,
          timeComplexity: lesson.timeComplexity,
          spaceComplexity: lesson.spaceComplexity,
          pythonToolkit: [...lesson.pythonToolkit],
          hint: lesson.hint.en,
          pythonTemplate: lesson.pythonTemplate,
          edgeCases: lesson.edgeCases.map((e) => e.en),
          ...(lesson.isMockSession !== undefined ? { isMockSession: lesson.isMockSession } : {}),
        };
        items.push(problem);
        itemTranslations[lesson.id] = {
          hint: lesson.hint.vi,
          edgeCases: lesson.edgeCases.map((e) => e.vi),
        };
      } else if (lesson.kind === 'design') {
        const design: DesignProblem = {
          kind: 'design',
          id: lesson.id,
          week: w.week,
          dayIndex,
          slotType,
          title: lesson.title,
          difficulty: lesson.difficulty,
          topic,
          pattern: lesson.pattern,
          exerciseType: lesson.exerciseType,
          timeboxMinutes: lesson.timeboxMinutes,
          referenceUrl: lesson.referenceUrl,
          referenceSource: lesson.referenceSource,
          prompt: lesson.prompt.en,
          functionalRequirements: lesson.functionalRequirements.map((r) => r.en),
          nonFunctionalRequirements: lesson.nonFunctionalRequirements.map((r) => r.en),
          estimation: lesson.estimation.en,
          coreEntities: [...lesson.coreEntities],
          apiSketch: lesson.apiSketch,
          highLevelDesign: lesson.highLevelDesign.map((s) => s.en),
          deepDives: lesson.deepDives.map((d) => ({
            question: d.question.en,
            answer: d.answer.en,
          })),
          buildingBlocks: [...lesson.buildingBlocks],
          hint: lesson.hint.en,
          edgeCases: lesson.edgeCases.map((e) => e.en),
          ...(lesson.isMockSession !== undefined ? { isMockSession: lesson.isMockSession } : {}),
        };
        items.push(design);
        itemTranslations[lesson.id] = {
          hint: lesson.hint.vi,
          edgeCases: lesson.edgeCases.map((e) => e.vi),
          prompt: lesson.prompt.vi,
          functionalRequirements: lesson.functionalRequirements.map((r) => r.vi),
          nonFunctionalRequirements: lesson.nonFunctionalRequirements.map((r) => r.vi),
          estimation: lesson.estimation.vi,
          highLevelDesign: lesson.highLevelDesign.map((s) => s.vi),
          deepDives: lesson.deepDives.map((d) => ({
            question: d.question.vi,
            answer: d.answer.vi,
          })),
        };
      } else {
        const lab: LabExercise = {
          kind: 'lab',
          id: lesson.id,
          week: w.week,
          dayIndex,
          slotType,
          title: lesson.title,
          difficulty: lesson.difficulty,
          topic,
          pattern: lesson.pattern,
          exerciseType: lesson.exerciseType,
          timeboxMinutes: lesson.timeboxMinutes,
          referenceUrl: lesson.referenceUrl,
          referenceSource: lesson.referenceSource,
          objective: lesson.objective.en,
          environment: lesson.environment,
          prerequisites: lesson.prerequisites.map((p) => p.en),
          steps: lesson.steps.map((s) => s.en),
          configSkeleton: {
            filename: lesson.configSkeleton.filename,
            language: lesson.configSkeleton.language,
            code: lesson.configSkeleton.code,
          },
          verificationChecks: lesson.verificationChecks.map((v) => ({
            command: v.command,
            expected: v.expected.en,
          })),
          troubleshooting: lesson.troubleshooting.map((t) => ({
            question: t.question.en,
            answer: t.answer.en,
          })),
          tools: [...lesson.tools],
          hint: lesson.hint.en,
          edgeCases: lesson.edgeCases.map((e) => e.en),
          ...(lesson.isMockSession !== undefined ? { isMockSession: lesson.isMockSession } : {}),
        };
        items.push(lab);
        itemTranslations[lesson.id] = {
          hint: lesson.hint.vi,
          edgeCases: lesson.edgeCases.map((e) => e.vi),
          objective: lesson.objective.vi,
          prerequisites: lesson.prerequisites.map((p) => p.vi),
          steps: lesson.steps.map((s) => s.vi),
          verificationExpected: lesson.verificationChecks.map((v) => v.expected.vi),
          troubleshooting: lesson.troubleshooting.map((t) => ({
            question: t.question.vi,
            answer: t.answer.vi,
          })),
        };
      }
    }
  }

  const resources: TechResource[] = [];
  const resourceTranslations: Record<string, string> = {};
  for (const r of content.resources) {
    resources.push({
      id: r.id,
      title: r.title,
      url: r.url,
      source: r.source,
      category: r.category,
      topics: [...r.topics],
      summary: r.summary.en,
      readTime: r.readTime,
    });
    resourceTranslations[r.id] = r.summary.vi;
  }

  const toolkitItems: PythonToolkitItem[] = [];
  const toolkitTranslations: Record<string, ToolkitTranslation> = {};
  for (const t of content.toolkit) {
    toolkitItems.push({
      id: t.id,
      name: t.name,
      module: t.module,
      summary: t.summary.en,
      operations: t.operations.map((op) => ({
        op: op.op,
        complexity: op.complexity,
        note: op.note.en,
      })),
      snippet: t.snippet,
      docUrl: t.docUrl,
    });
    const notes: Record<string, string> = {};
    for (const op of t.operations) {
      notes[op.op] = op.note.vi;
    }
    toolkitTranslations[t.id] = {
      summary: t.summary.vi,
      notes,
    };
  }

  const quickTable: QuickRefRow[] = [];
  const quickTableTranslations: Record<string, string> = {};
  for (const q of content.quickRef) {
    quickTable.push({
      constraint: q.constraint,
      maxComplexity: q.maxComplexity,
      typicalPattern: q.typicalPattern.en,
    });
    quickTableTranslations[q.constraint] = q.typicalPattern.vi;
  }

  const translations: TrackTranslations = {
    items: itemTranslations,
    weeks: weekTranslations,
    resources: resourceTranslations,
    toolkit: toolkitTranslations,
    quickTable: quickTableTranslations,
  };

  return buildTrackRuntime({
    id: content.id,
    storageKey: content.storageKey,
    defaultStartDate: content.schedule.defaultStartDate,
    totalDays,
    totalWeeks,
    label: content.label,
    brand: content.brand,
    documentTitle: content.documentTitle,
    capsuleLabel: content.capsuleLabel,
    items,
    weeks,
    phases,
    theoryModules,
    mindmap,
    resources,
    toolkitItems,
    quickTable,
    translations,
    timerPresets: content.schedule.timerPresets,
    defaultBookmarks: [...content.defaultBookmarks],
    schedule: content.schedule,
    daySlots,
    radarDomains: content.radarDomains,
    foundations: [...(content.foundations ?? [])].sort((a, b) => a.order - b.order),
    content: content as UnifiedTrackContent,
  });
}
