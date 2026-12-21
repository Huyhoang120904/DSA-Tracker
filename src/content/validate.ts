import {
  CONTENT_SCHEMA_VERSION,
  type LocalizedText,
  type UnifiedLesson,
  type UnifiedTrackContent,
} from './schema';

export interface ContentValidationIssue {
  severity: 'error' | 'warning';
  trackId: string;
  path: string;
  message: string;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const LEETCODE_URL_RE = /^https:\/\/leetcode\.com\/problems\/.+\/$/;
const DEEP_READING_KINDS = new Set(['book', 'blog', 'paper', 'docs', 'course', 'visualizer']);
const DEEP_READING_LEVELS = new Set(['core', 'deep', 'reference']);
const LAB_EXERCISE_TYPES = new Set(['drill', 'lab', 'incident', 'mock']);

function isNonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function isHttpsUrl(value: string): boolean {
  if (!isNonEmpty(value) || !value.startsWith('https://')) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateTrackContent<TLesson extends UnifiedLesson = UnifiedLesson>(
  content: UnifiedTrackContent<TLesson>,
): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  const trackId = content.id;

  const error = (path: string, message: string) => {
    issues.push({ severity: 'error', trackId, path, message });
  };

  const checkBilingual = (
    value: LocalizedText | undefined,
    path: string,
    options?: { minEnLength?: number; minViLength?: number },
  ) => {
    if (!value || typeof value !== 'object') {
      error(path, 'Expected bilingual object { vi, en }');
      return;
    }
    const minVi = options?.minViLength ?? 1;
    const minEn = options?.minEnLength ?? 1;
    if (typeof value.vi !== 'string' || value.vi.trim().length < minVi) {
      error(
        `${path}.vi`,
        minVi > 1 ? `Must be at least ${minVi} non-whitespace chars` : 'Must be non-empty',
      );
    }
    if (typeof value.en !== 'string' || value.en.trim().length < minEn) {
      error(
        `${path}.en`,
        minEn > 1 ? `Must be at least ${minEn} non-whitespace chars` : 'Must be non-empty',
      );
    }
  };

  const checkOffsets = (
    offsets: number[] | undefined,
    maxExclusive: number,
    path: string,
  ) => {
    if (!offsets) return;
    offsets.forEach((offset, idx) => {
      if (!Number.isInteger(offset) || offset < 0 || offset >= maxExclusive) {
        error(
          `${path}[${idx}]`,
          `Day offset ${offset} must be an integer in 0..${maxExclusive - 1}`,
        );
      }
    });
  };

  const checkPositiveIntArray = (values: number[] | undefined, path: string) => {
    if (!Array.isArray(values) || values.length === 0) {
      error(path, 'Must be a non-empty array of positive integers');
      return;
    }
    values.forEach((n, idx) => {
      if (!Number.isInteger(n) || n <= 0) {
        error(`${path}[${idx}]`, `Expected positive integer, got ${n}`);
      }
    });
  };

  // Schema version
  if (content.schemaVersion !== CONTENT_SCHEMA_VERSION) {
    error(
      'schemaVersion',
      `Expected schemaVersion ${CONTENT_SCHEMA_VERSION}, got ${String(content.schemaVersion)}`,
    );
  }

  // Schedule
  const { schedule } = content;
  if (!isIsoDate(schedule.defaultStartDate)) {
    error(
      'schedule.defaultStartDate',
      `Invalid ISO calendar date: "${schedule.defaultStartDate}"`,
    );
  }
  const daysPerWeek = schedule.daysPerWeek;
  if (!Number.isInteger(daysPerWeek) || daysPerWeek < 1) {
    error('schedule.daysPerWeek', `Must be a positive integer >= 1, got ${daysPerWeek}`);
  } else {
    checkOffsets(schedule.reviewDayOffsets, daysPerWeek, 'schedule.reviewDayOffsets');
    checkOffsets(schedule.capsuleDayOffsets, daysPerWeek, 'schedule.capsuleDayOffsets');
  }
  if (!(schedule.timerPresets.practice > 0)) {
    error('schedule.timerPresets.practice', 'Must be > 0');
  }
  if (!(schedule.timerPresets.mock > 0)) {
    error('schedule.timerPresets.mock', 'Must be > 0');
  }
  checkPositiveIntArray(schedule.reviewIntervals.yellow, 'schedule.reviewIntervals.yellow');
  checkPositiveIntArray(schedule.reviewIntervals.red, 'schedule.reviewIntervals.red');
  if (schedule.reviewIntervals.reviewDayOfWeek !== undefined) {
    const dow = schedule.reviewIntervals.reviewDayOfWeek;
    if (!Number.isInteger(dow) || dow < 0 || dow > 6) {
      error(
        'schedule.reviewIntervals.reviewDayOfWeek',
        `Must be an integer in 0..6, got ${dow}`,
      );
    }
  }

  // Resources
  const resourceIds = new Set<string>();
  content.resources.forEach((r, i) => {
    const p = `resources[${i}]`;
    if (!isNonEmpty(r.id)) {
      error(`${p}.id`, 'Resource id must be non-empty');
    } else if (resourceIds.has(r.id)) {
      error(`${p}.id`, `Duplicate resource id "${r.id}"`);
    } else {
      resourceIds.add(r.id);
    }
    if (!isHttpsUrl(r.url)) {
      error(`${p}.url`, `Resource URL must be valid https:// URL: "${r.url}"`);
    }
    checkBilingual(r.summary, `${p}.summary`);
  });

  const checkResourceRefs = (ids: string[], path: string) => {
    ids.forEach((id, idx) => {
      if (!resourceIds.has(id)) {
        error(`${path}[${idx}]`, `Unknown resourceId "${id}"`);
      }
    });
  };

  checkResourceRefs(content.defaultBookmarks, 'defaultBookmarks');

  // Toolkit
  const toolkitIds = new Set<string>();
  content.toolkit.forEach((t, i) => {
    const p = `toolkit[${i}]`;
    if (!isNonEmpty(t.id)) {
      error(`${p}.id`, 'Toolkit id must be non-empty');
    } else if (toolkitIds.has(t.id)) {
      error(`${p}.id`, `Duplicate toolkit id "${t.id}"`);
    } else {
      toolkitIds.add(t.id);
    }
    if (!isHttpsUrl(t.docUrl)) {
      error(`${p}.docUrl`, `Toolkit docUrl must be valid https:// URL: "${t.docUrl}"`);
    }
    checkBilingual(t.summary, `${p}.summary`);
    t.operations.forEach((op, j) => {
      checkBilingual(op.note, `${p}.operations[${j}].note`);
    });
  });

  // QuickRef
  content.quickRef.forEach((q, i) => {
    checkBilingual(q.typicalPattern, `quickRef[${i}].typicalPattern`);
  });

  // Foundations
  if (content.foundations) {
    const foundationIds = new Set<string>();
    content.foundations.forEach((topic, i) => {
      const fp = `foundations[${i}]`;
      if (!isNonEmpty(topic.id)) {
        error(`${fp}.id`, 'Foundation id must be non-empty');
      } else if (foundationIds.has(topic.id)) {
        error(`${fp}.id`, `Duplicate foundation id "${topic.id}"`);
      } else {
        foundationIds.add(topic.id);
      }

      if (!Number.isInteger(topic.order) || topic.order <= 0) {
        error(`${fp}.order`, `Expected positive integer order, got ${topic.order}`);
      }
      if (topic.readMinutes < 15) {
        error(`${fp}.readMinutes`, `Expected >= 15 minutes, got ${topic.readMinutes}`);
      }

      checkBilingual(topic.badge, `${fp}.badge`);
      if (topic.shortTitle !== undefined) {
        checkBilingual(topic.shortTitle, `${fp}.shortTitle`);
      }
      checkBilingual(topic.title, `${fp}.title`);
      checkBilingual(topic.summary, `${fp}.summary`);
      checkBilingual(topic.whyItMatters, `${fp}.whyItMatters`);

      if (topic.concepts.length < 4) {
        error(`${fp}.concepts`, `Expected >= 4 concepts, got ${topic.concepts.length}`);
      }
      topic.concepts.forEach((concept, j) => {
        const cp = `${fp}.concepts[${j}]`;
        checkBilingual(concept.heading, `${cp}.heading`);
        checkBilingual(concept.explanation, `${cp}.explanation`);
        if (concept.bullets.length < 3) {
          error(`${cp}.bullets`, `Expected >= 3 bullets, got ${concept.bullets.length}`);
        }
        concept.bullets.forEach((bullet, k) => {
          checkBilingual(bullet, `${cp}.bullets[${k}]`);
        });
      });

      if (topic.rulesOfThumb.length < 3) {
        error(
          `${fp}.rulesOfThumb`,
          `Expected >= 3 rulesOfThumb, got ${topic.rulesOfThumb.length}`,
        );
      }
      topic.rulesOfThumb.forEach((rule, j) => {
        checkBilingual(rule, `${fp}.rulesOfThumb[${j}]`);
      });

      if (topic.pitfalls.length < 3) {
        error(`${fp}.pitfalls`, `Expected >= 3 pitfalls, got ${topic.pitfalls.length}`);
      }
      topic.pitfalls.forEach((pitfall, j) => {
        checkBilingual(pitfall, `${fp}.pitfalls[${j}]`);
      });

      const quickCheckIds = new Set<string>();
      if (topic.quickCheck.length < 3) {
        error(
          `${fp}.quickCheck`,
          `Expected >= 3 quickCheck items, got ${topic.quickCheck.length}`,
        );
      }
      topic.quickCheck.forEach((qc, j) => {
        const qcp = `${fp}.quickCheck[${j}]`;
        if (!isNonEmpty(qc.id)) {
          error(`${qcp}.id`, 'quickCheck id must be non-empty');
        } else if (quickCheckIds.has(qc.id)) {
          error(`${qcp}.id`, `Duplicate quickCheck id "${qc.id}"`);
        } else {
          quickCheckIds.add(qc.id);
        }
        checkBilingual(qc.question, `${qcp}.question`);
        checkBilingual(qc.answer, `${qcp}.answer`);
      });

      if (topic.comparisonTable) {
        const tp = `${fp}.comparisonTable`;
        if (topic.comparisonTable.columns.length !== 3) {
          error(
            `${tp}.columns`,
            `Expected exactly 3 column headers, got ${topic.comparisonTable.columns.length}`,
          );
        }
        topic.comparisonTable.columns.forEach((col, j) => {
          checkBilingual(col, `${tp}.columns[${j}]`);
        });
        if (topic.comparisonTable.rows.length < 2) {
          error(
            `${tp}.rows`,
            `Expected >= 2 rows, got ${topic.comparisonTable.rows.length}`,
          );
        }
        topic.comparisonTable.rows.forEach((row, j) => {
          const rp = `${tp}.rows[${j}]`;
          if (!isNonEmpty(row.label)) {
            error(`${rp}.label`, 'Row label must be non-empty');
          }
          if (!isNonEmpty(row.metric)) {
            error(`${rp}.metric`, 'Row metric must be non-empty');
          }
          checkBilingual(row.note, `${rp}.note`);
        });
      }

      if (topic.codeExamples) {
        topic.codeExamples.forEach((ex, j) => {
          const ep = `${fp}.codeExamples[${j}]`;
          checkBilingual(ex.title, `${ep}.title`);
          if (!isNonEmpty(ex.code)) {
            error(`${ep}.code`, 'Code example must be non-empty');
          }
          if (ex.explanation !== undefined) {
            checkBilingual(ex.explanation, `${ep}.explanation`);
          }
        });
      }

      if (!Array.isArray(topic.deepReadings) || topic.deepReadings.length < 3) {
        error(
          `${fp}.deepReadings`,
          `Expected >= 3 deepReadings, got ${Array.isArray(topic.deepReadings) ? topic.deepReadings.length : 0}`,
        );
      }
      if (Array.isArray(topic.deepReadings)) {
        topic.deepReadings.forEach((reading, j) => {
          const rp = `${fp}.deepReadings[${j}]`;
          if (!isNonEmpty(reading.title)) {
            error(`${rp}.title`, 'Deep reading title must be non-empty');
          }
          if (!isNonEmpty(reading.authorOrSource)) {
            error(`${rp}.authorOrSource`, 'authorOrSource must be non-empty');
          }
          if (!DEEP_READING_KINDS.has(reading.kind)) {
            error(
              `${rp}.kind`,
              `Invalid deep reading kind "${String(reading.kind)}"; expected one of book, blog, paper, docs, course, visualizer`,
            );
          }
          if (!isHttpsUrl(reading.url)) {
            error(`${rp}.url`, `Deep reading URL must be valid https:// URL: "${reading.url}"`);
          }
          checkBilingual(reading.whyRead, `${rp}.whyRead`);
          if (reading.sectionHint !== undefined) {
            checkBilingual(reading.sectionHint, `${rp}.sectionHint`);
          }
          if (reading.level !== undefined && !DEEP_READING_LEVELS.has(reading.level)) {
            error(
              `${rp}.level`,
              `Invalid deep reading level "${String(reading.level)}"; expected core, deep, or reference`,
            );
          }
        });
      }

      if (topic.resourceIds) {
        checkResourceRefs(topic.resourceIds, `${fp}.resourceIds`);
      }
    });
  }

  // Phases
  const phaseIds = new Set<number>();
  if (content.phases.length === 0) {
    error('phases', 'Must contain at least one phase');
  }
  content.phases.forEach((phase, i) => {
    const p = `phases[${i}]`;
    if (phaseIds.has(phase.id)) {
      error(`${p}.id`, `Duplicate phase id ${phase.id}`);
    } else {
      phaseIds.add(phase.id);
    }
    checkBilingual(phase.title, `${p}.title`);
    checkBilingual(phase.subtitle, `${p}.subtitle`);
  });

  // Weeks
  if (content.weeks.length === 0) {
    error('weeks', 'Must contain at least one week');
  }

  const weekNumbers = new Set<number>();
  const weeksByNumber = new Map<number, (typeof content.weeks)[number]>();
  const usedPhaseIds = new Set<number>();
  const lessonIds = new Set<string>();
  const leetcodeNums = new Set<number>();

  // Mindmap layout bounds check setup
  const { viewBox, nodeSize } = content.mindmapLayout;
  if (!(viewBox.width > 0) || !(viewBox.height > 0)) {
    error('mindmapLayout.viewBox', 'viewBox width and height must be > 0');
  }
  if (!(nodeSize.width > 0) || !(nodeSize.height > 0)) {
    error('mindmapLayout.nodeSize', 'nodeSize width and height must be > 0');
  }

  content.weeks.forEach((w, i) => {
    const p = `weeks[${i}]`;
    if (weekNumbers.has(w.week)) {
      error(`${p}.week`, `Duplicate week number ${w.week}`);
    } else {
      weekNumbers.add(w.week);
      weeksByNumber.set(w.week, w);
    }

    if (!phaseIds.has(w.phase)) {
      error(`${p}.phase`, `Unknown phase id ${w.phase}`);
    } else {
      usedPhaseIds.add(w.phase);
    }

    checkBilingual(w.title, `${p}.title`);
    checkBilingual(w.subtitle, `${p}.subtitle`);
    checkBilingual(w.shortLabel, `${p}.shortLabel`);

    const weekDuration = w.durationDays ?? daysPerWeek;
    if (w.durationDays !== undefined) {
      if (!Number.isInteger(w.durationDays) || w.durationDays < 1) {
        error(`${p}.durationDays`, `Must be a positive integer >= 1, got ${w.durationDays}`);
      }
    }
    if (Number.isInteger(weekDuration) && weekDuration >= 1) {
      checkOffsets(w.reviewDayOffsets, weekDuration, `${p}.reviewDayOffsets`);
      checkOffsets(w.capsuleDayOffsets, weekDuration, `${p}.capsuleDayOffsets`);
    }

    // Mindmap node inside viewBox
    const left = w.mindmap.cx - nodeSize.width / 2;
    const right = w.mindmap.cx + nodeSize.width / 2;
    const top = w.mindmap.y;
    const bottom = w.mindmap.y + nodeSize.height;
    if (left < 0 || right > viewBox.width || top < 0 || bottom > viewBox.height) {
      error(
        `${p}.mindmap`,
        `Node for week ${w.week} ([${left}, ${top}]..[${right}, ${bottom}]) escapes viewBox (${viewBox.width}x${viewBox.height})`,
      );
    }

    // Week resources
    checkResourceRefs(w.resourceIds, `${p}.resourceIds`);

    // Capsule
    checkBilingual(w.capsule.title, `${p}.capsule.title`);
    checkBilingual(w.capsule.interviewPrompt, `${p}.capsule.interviewPrompt`);
    if (w.capsule.keyPoints.length < 3) {
      error(
        `${p}.capsule.keyPoints`,
        `Expected at least 3 keyPoints, got ${w.capsule.keyPoints.length}`,
      );
    }
    w.capsule.keyPoints.forEach((kp, j) => {
      checkBilingual(kp, `${p}.capsule.keyPoints[${j}]`);
    });
    checkResourceRefs(w.capsule.resourceIds, `${p}.capsule.resourceIds`);

    // Theory
    const tp = `${p}.theory`;
    if (w.theory.readMinutes < 5) {
      error(`${tp}.readMinutes`, `Expected >= 5 minutes, got ${w.theory.readMinutes}`);
    }
    checkBilingual(w.theory.mentalModel, `${tp}.mentalModel`);
    checkBilingual(w.theory.analogy, `${tp}.analogy`);
    checkBilingual(w.theory.diagramCaption, `${tp}.diagramCaption`);

    if (w.theory.whenToUse.length < 3) {
      error(`${tp}.whenToUse`, `Expected >= 3 rows, got ${w.theory.whenToUse.length}`);
    }
    w.theory.whenToUse.forEach((row, j) => {
      checkBilingual(row.signal, `${tp}.whenToUse[${j}].signal`);
      checkBilingual(row.why, `${tp}.whenToUse[${j}].why`);
    });

    if (w.theory.coreTemplate.code.trim().length <= 30) {
      error(`${tp}.coreTemplate.code`, 'Core template code must be > 30 chars');
    }

    if (w.theory.dryRun.steps.length < 2) {
      error(
        `${tp}.dryRun.steps`,
        `Expected >= 2 dry-run steps, got ${w.theory.dryRun.steps.length}`,
      );
    }
    w.theory.dryRun.steps.forEach((step, j) => {
      checkBilingual(step, `${tp}.dryRun.steps[${j}]`);
    });

    if (w.theory.pitfalls.length < 3) {
      error(`${tp}.pitfalls`, `Expected >= 3 pitfalls, got ${w.theory.pitfalls.length}`);
    }
    w.theory.pitfalls.forEach((pitfall, j) => {
      checkBilingual(pitfall, `${tp}.pitfalls[${j}]`);
    });

    if (w.theory.deepDiveSections.length < 3) {
      error(
        `${tp}.deepDiveSections`,
        `Expected >= 3 deep-dive sections, got ${w.theory.deepDiveSections.length}`,
      );
    }
    w.theory.deepDiveSections.forEach((sec, j) => {
      const sp = `${tp}.deepDiveSections[${j}]`;
      checkBilingual(sec.title, `${sp}.title`);
      checkBilingual(sec.explanation, `${sp}.explanation`);
      checkBilingual(sec.keyInsight, `${sp}.keyInsight`);
      if (sec.bullets.length < 2) {
        error(`${sp}.bullets`, `Expected >= 2 bullets, got ${sec.bullets.length}`);
      }
      sec.bullets.forEach((bullet, k) => {
        checkBilingual(bullet, `${sp}.bullets[${k}]`);
      });
    });

    if (w.theory.blogQuotes.length < 2) {
      error(
        `${tp}.blogQuotes`,
        `Expected >= 2 blog quotes, got ${w.theory.blogQuotes.length}`,
      );
    }
    w.theory.blogQuotes.forEach((q, j) => {
      const qp = `${tp}.blogQuotes[${j}]`;
      if (!isHttpsUrl(q.url)) {
        error(`${qp}.url`, `Quote URL must be valid https:// URL: "${q.url}"`);
      }
      checkBilingual(q.quote, `${qp}.quote`);
      checkBilingual(q.takeaway, `${qp}.takeaway`);
      if (!isNonEmpty(q.sourceName)) {
        error(`${qp}.sourceName`, 'Must be non-empty');
      }
      if (!isNonEmpty(q.articleTitle)) {
        error(`${qp}.articleTitle`, 'Must be non-empty');
      }
      if (q.resourceId !== undefined && !resourceIds.has(q.resourceId)) {
        error(`${qp}.resourceId`, `Unknown resourceId "${q.resourceId}"`);
      }
    });

    if (w.theory.miniQuiz.length < 2) {
      error(`${tp}.miniQuiz`, `Expected >= 2 mini-quiz items, got ${w.theory.miniQuiz.length}`);
    }
    w.theory.miniQuiz.forEach((mq, j) => {
      checkBilingual(mq.question, `${tp}.miniQuiz[${j}].question`);
      checkBilingual(mq.answer, `${tp}.miniQuiz[${j}].answer`);
    });

    if (w.theory.resourceIds !== undefined) {
      checkResourceRefs(w.theory.resourceIds, `${tp}.resourceIds`);
    }
    const effectiveTheoryResources = w.theory.resourceIds ?? w.resourceIds;
    if (effectiveTheoryResources.length < 4) {
      error(
        `${tp}.resourceIds`,
        `Effective theory resourceIds must have >= 4 items, got ${effectiveTheoryResources.length}`,
      );
    }

    // Lessons
    w.lessons.forEach((lesson, j) => {
      const lp = `${p}.lessons[${j}]`;
      if (!isNonEmpty(lesson.id)) {
        error(`${lp}.id`, 'Lesson id must be non-empty');
      } else if (lessonIds.has(lesson.id)) {
        error(`${lp}.id`, `Duplicate lesson id "${lesson.id}"`);
      } else {
        lessonIds.add(lesson.id);
      }

      if (
        !Number.isInteger(lesson.day) ||
        lesson.day < 0 ||
        (Number.isInteger(weekDuration) && weekDuration >= 1 && lesson.day >= weekDuration)
      ) {
        error(
          `${lp}.day`,
          `Lesson day ${lesson.day} must be an integer in 0..${weekDuration - 1}`,
        );
      }

      checkBilingual(lesson.hint, `${lp}.hint`, { minEnLength: 11, minViLength: 1 });

      if (lesson.edgeCases.length < 3) {
        error(`${lp}.edgeCases`, `Expected >= 3 edgeCases, got ${lesson.edgeCases.length}`);
      }
      lesson.edgeCases.forEach((ec, k) => {
        checkBilingual(ec, `${lp}.edgeCases[${k}]`);
      });

      if (lesson.kind === 'dsa') {
        if (leetcodeNums.has(lesson.leetcodeNum)) {
          error(`${lp}.leetcodeNum`, `Duplicate leetcodeNum ${lesson.leetcodeNum}`);
        } else {
          leetcodeNums.add(lesson.leetcodeNum);
        }
        if (!LEETCODE_URL_RE.test(lesson.leetcodeUrl)) {
          error(
            `${lp}.leetcodeUrl`,
            `Must match https://leetcode.com/problems/<slug>/: "${lesson.leetcodeUrl}"`,
          );
        }
        if (lesson.pythonTemplate.trim().length <= 20) {
          error(`${lp}.pythonTemplate`, 'pythonTemplate must be > 20 chars');
        }
      } else if (lesson.kind === 'design') {
        if (!isHttpsUrl(lesson.referenceUrl)) {
          error(
            `${lp}.referenceUrl`,
            `referenceUrl must be valid https:// URL: "${lesson.referenceUrl}"`,
          );
        }
        if (!isNonEmpty(lesson.referenceSource)) {
          error(`${lp}.referenceSource`, 'referenceSource must be non-empty');
        }
        if (
          !Number.isFinite(lesson.timeboxMinutes) ||
          lesson.timeboxMinutes < 20 ||
          lesson.timeboxMinutes > 60
        ) {
          error(
            `${lp}.timeboxMinutes`,
            `Expected 20..60 minutes, got ${lesson.timeboxMinutes}`,
          );
        }
        checkBilingual(lesson.prompt, `${lp}.prompt`, { minEnLength: 11, minViLength: 1 });

        if (lesson.functionalRequirements.length < 3) {
          error(
            `${lp}.functionalRequirements`,
            `Expected >= 3 items, got ${lesson.functionalRequirements.length}`,
          );
        }
        lesson.functionalRequirements.forEach((req, k) => {
          checkBilingual(req, `${lp}.functionalRequirements[${k}]`);
        });

        if (lesson.nonFunctionalRequirements.length < 3) {
          error(
            `${lp}.nonFunctionalRequirements`,
            `Expected >= 3 items, got ${lesson.nonFunctionalRequirements.length}`,
          );
        }
        lesson.nonFunctionalRequirements.forEach((req, k) => {
          checkBilingual(req, `${lp}.nonFunctionalRequirements[${k}]`);
        });

        checkBilingual(lesson.estimation, `${lp}.estimation`);
        if (typeof lesson.estimation.en === 'string' && !/\d/.test(lesson.estimation.en)) {
          error(`${lp}.estimation.en`, 'Estimation must contain at least one digit');
        }

        if (lesson.coreEntities.length < 2) {
          error(
            `${lp}.coreEntities`,
            `Expected >= 2 coreEntities, got ${lesson.coreEntities.length}`,
          );
        }
        if (lesson.apiSketch.trim().length <= 20) {
          error(`${lp}.apiSketch`, 'apiSketch must be > 20 chars');
        }

        if (lesson.highLevelDesign.length < 3) {
          error(
            `${lp}.highLevelDesign`,
            `Expected >= 3 steps, got ${lesson.highLevelDesign.length}`,
          );
        }
        lesson.highLevelDesign.forEach((step, k) => {
          checkBilingual(step, `${lp}.highLevelDesign[${k}]`);
        });

        if (lesson.deepDives.length < 2) {
          error(
            `${lp}.deepDives`,
            `Expected >= 2 deepDives, got ${lesson.deepDives.length}`,
          );
        }
        lesson.deepDives.forEach((dd, k) => {
          checkBilingual(dd.question, `${lp}.deepDives[${k}].question`);
          checkBilingual(dd.answer, `${lp}.deepDives[${k}].answer`);
        });

        if (lesson.buildingBlocks.length < 1) {
          error(`${lp}.buildingBlocks`, 'Expected >= 1 buildingBlock id');
        }
        lesson.buildingBlocks.forEach((blockId, k) => {
          if (!toolkitIds.has(blockId)) {
            error(
              `${lp}.buildingBlocks[${k}]`,
              `Unknown toolkit buildingBlock id "${blockId}"`,
            );
          }
        });
      } else if (lesson.kind === 'lab') {
        if (!isHttpsUrl(lesson.referenceUrl)) {
          error(
            `${lp}.referenceUrl`,
            `referenceUrl must be valid https:// URL: "${lesson.referenceUrl}"`,
          );
        }
        if (!isNonEmpty(lesson.referenceSource)) {
          error(`${lp}.referenceSource`, 'referenceSource must be non-empty');
        }
        if (!LAB_EXERCISE_TYPES.has(lesson.exerciseType)) {
          error(
            `${lp}.exerciseType`,
            `Invalid lab exerciseType "${String(lesson.exerciseType)}"; expected one of drill, lab, incident, mock`,
          );
        }
        if (
          !Number.isFinite(lesson.timeboxMinutes) ||
          lesson.timeboxMinutes < 20 ||
          lesson.timeboxMinutes > 60
        ) {
          error(
            `${lp}.timeboxMinutes`,
            `Expected 20..60 minutes, got ${lesson.timeboxMinutes}`,
          );
        }
        checkBilingual(lesson.objective, `${lp}.objective`, { minEnLength: 11, minViLength: 1 });
        if (!isNonEmpty(lesson.environment)) {
          error(`${lp}.environment`, 'environment must be non-empty');
        }

        if (lesson.prerequisites.length < 2) {
          error(
            `${lp}.prerequisites`,
            `Expected >= 2 prerequisites, got ${lesson.prerequisites.length}`,
          );
        }
        lesson.prerequisites.forEach((req, k) => {
          checkBilingual(req, `${lp}.prerequisites[${k}]`);
        });

        if (lesson.steps.length < 3) {
          error(`${lp}.steps`, `Expected >= 3 steps, got ${lesson.steps.length}`);
        }
        lesson.steps.forEach((step, k) => {
          checkBilingual(step, `${lp}.steps[${k}]`);
        });

        if (!lesson.configSkeleton || typeof lesson.configSkeleton !== 'object') {
          error(`${lp}.configSkeleton`, 'configSkeleton object is required');
        } else {
          if (!isNonEmpty(lesson.configSkeleton.filename)) {
            error(`${lp}.configSkeleton.filename`, 'configSkeleton.filename must be non-empty');
          }
          if (!isNonEmpty(lesson.configSkeleton.language)) {
            error(`${lp}.configSkeleton.language`, 'configSkeleton.language must be non-empty');
          }
          if (
            typeof lesson.configSkeleton.code !== 'string' ||
            lesson.configSkeleton.code.trim().length <= 20
          ) {
            error(`${lp}.configSkeleton.code`, 'configSkeleton.code must be > 20 chars');
          }
        }

        if (lesson.verificationChecks.length < 2) {
          error(
            `${lp}.verificationChecks`,
            `Expected >= 2 verificationChecks, got ${lesson.verificationChecks.length}`,
          );
        }
        lesson.verificationChecks.forEach((check, k) => {
          if (!isNonEmpty(check.command)) {
            error(
              `${lp}.verificationChecks[${k}].command`,
              'verificationCheck command must be non-empty',
            );
          }
          checkBilingual(check.expected, `${lp}.verificationChecks[${k}].expected`);
        });

        if (lesson.troubleshooting.length < 2) {
          error(
            `${lp}.troubleshooting`,
            `Expected >= 2 troubleshooting items, got ${lesson.troubleshooting.length}`,
          );
        }
        lesson.troubleshooting.forEach((item, k) => {
          checkBilingual(item.question, `${lp}.troubleshooting[${k}].question`);
          checkBilingual(item.answer, `${lp}.troubleshooting[${k}].answer`);
        });

        if (lesson.tools.length < 1) {
          error(`${lp}.tools`, 'Expected >= 1 tool id');
        }
        lesson.tools.forEach((toolId, k) => {
          if (!toolkitIds.has(toolId)) {
            error(`${lp}.tools[${k}]`, `Unknown toolkit tool id "${toolId}"`);
          }
        });
      }
    });
  });

  // Every phase must contain >= 1 week
  content.phases.forEach((phase, i) => {
    if (!usedPhaseIds.has(phase.id)) {
      error(`phases[${i}]`, `Phase ${phase.id} has no assigned weeks`);
    }
  });

  // Contiguous week numbering 1..N
  const sortedWeekNums = [...weekNumbers].sort((a, b) => a - b);
  for (let expected = 1; expected <= content.weeks.length; expected++) {
    if (!weekNumbers.has(expected)) {
      error(
        'weeks',
        `Weeks must be contiguous 1..${content.weeks.length}; missing week ${expected} (found [${sortedWeekNums.join(', ')}])`,
      );
      break;
    }
  }

  // Mindmap overlap check
  for (let i = 0; i < content.weeks.length; i++) {
    for (let j = i + 1; j < content.weeks.length; j++) {
      const a = content.weeks[i];
      const b = content.weeks[j];
      const overlapX = Math.abs(a.mindmap.cx - b.mindmap.cx) < nodeSize.width;
      const overlapY = Math.abs(a.mindmap.y - b.mindmap.y) < nodeSize.height;
      if (overlapX && overlapY) {
        error(
          'mindmapLayout',
          `Mindmap nodes for week ${a.week} and week ${b.week} overlap`,
        );
      }
    }
  }

  // Mindmap phase-band non-overlap & bounds check (mirrors RoadmapMindmap.tsx formula)
  if (viewBox.height > 0 && nodeSize.height > 0) {
    const phaseBands: Array<{ id: number; top: number; bottom: number }> = [];
    for (const phase of content.phases) {
      const pWeeks = content.weeks.filter((w) => w.phase === phase.id);
      if (pWeeks.length === 0) continue;
      const minY = Math.min(...pWeeks.map((w) => w.mindmap.y));
      const maxY = Math.max(...pWeeks.map((w) => w.mindmap.y + nodeSize.height));
      const top = Math.max(8, minY - 30);
      const bottom = top + (maxY - minY + 46);
      if (bottom > viewBox.height) {
        error(
          'mindmapLayout.viewBox',
          `Phase ${phase.id} band ([${top}..${bottom}]) escapes viewBox height (${viewBox.height})`,
        );
      }
      phaseBands.push({ id: phase.id, top, bottom });
    }
    for (let i = 0; i < phaseBands.length; i++) {
      for (let j = i + 1; j < phaseBands.length; j++) {
        const a = phaseBands[i];
        const b = phaseBands[j];
        if (a.top < b.bottom && b.top < a.bottom) {
          error(
            'mindmapLayout',
            `Mindmap phase bands for phase ${a.id} ([${a.top}..${a.bottom}]) and phase ${b.id} ([${b.top}..${b.bottom}]) overlap`,
          );
        }
      }
    }
  }

  // DAG checks: valid prereqs, no self-loop, acyclic (Kahn's), reachable from Week 1
  const inDegree = new Map<number, number>();
  const dependents = new Map<number, number[]>();
  for (const wn of weekNumbers) {
    inDegree.set(wn, 0);
    dependents.set(wn, []);
  }

  content.weeks.forEach((w, i) => {
    w.prerequisites.forEach((prereq, j) => {
      if (prereq === w.week) {
        error(`weeks[${i}].prerequisites[${j}]`, `Week ${w.week} cannot depend on itself`);
        return;
      }
      if (!weekNumbers.has(prereq)) {
        error(
          `weeks[${i}].prerequisites[${j}]`,
          `Unknown prerequisite week ${prereq} for week ${w.week}`,
        );
        return;
      }
      if (weeksByNumber.has(w.week)) {
        inDegree.set(w.week, (inDegree.get(w.week) ?? 0) + 1);
        dependents.get(prereq)?.push(w.week);
      }
    });
  });

  const queue: number[] = [];
  for (const [wn, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(wn);
  }
  let visitedCount = 0;
  while (queue.length > 0) {
    const curr = queue.shift()!;
    visitedCount++;
    for (const next of dependents.get(curr) ?? []) {
      const nextDeg = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, nextDeg);
      if (nextDeg === 0) queue.push(next);
    }
  }
  if (visitedCount < weekNumbers.size) {
    error('weeks', 'Prerequisite graph contains a cycle');
  }

  if (weekNumbers.has(1)) {
    const reachable = new Set<number>([1]);
    const bfs: number[] = [1];
    while (bfs.length > 0) {
      const curr = bfs.shift()!;
      for (const next of dependents.get(curr) ?? []) {
        if (!reachable.has(next)) {
          reachable.add(next);
          bfs.push(next);
        }
      }
    }
    for (const wn of sortedWeekNums) {
      if (!reachable.has(wn)) {
        error('weeks', `Week ${wn} is not reachable from Week 1 via prerequisites`);
      }
    }
  }

  // Radar domains
  if (content.radarDomains) {
    content.radarDomains.forEach((domain, i) => {
      const dp = `radarDomains[${i}]`;
      checkBilingual(domain.label, `${dp}.label`);
      domain.weeks.forEach((wn, j) => {
        if (!weekNumbers.has(wn)) {
          error(`${dp}.weeks[${j}]`, `Unknown week ${wn} referenced by radar domain "${domain.id}"`);
        }
      });
    });
  }

  return issues;
}

export function assertValidTrackContent<TLesson extends UnifiedLesson = UnifiedLesson>(
  content: UnifiedTrackContent<TLesson>,
): void {
  const errors = validateTrackContent(content).filter((i) => i.severity === 'error');
  if (errors.length === 0) return;
  const summary = errors
    .map((e) => `  [${e.trackId}] ${e.path}: ${e.message}`)
    .join('\n');
  throw new Error(
    `Invalid unified track content for "${content.id}" (${errors.length} error${errors.length === 1 ? '' : 's'}):\n${summary}`,
  );
}
