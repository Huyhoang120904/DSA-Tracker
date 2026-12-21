import { describe, expect, it } from 'vitest';
import { DesignProblemTranslation, LabExerciseTranslation, ProblemTranslation } from '@/data/types';
import { parseInlineMarkdown, stripInlineMarkdown, type InlineToken } from '@/lib/inlineMarkdown';
import { isDesignProblem, isLabExercise } from '@/lib/studyItem';
import { DEVOPS_TRACK } from '@/tracks/devops';
import { DSA_TRACK } from '@/tracks/dsa';
import { SYSTEM_DESIGN_TRACK } from '@/tracks/systemDesign';
import type { TrackRuntime } from '@/tracks/types';

function collectProseStrings(track: TrackRuntime): Array<{ path: string; text: string }> {
  const out: Array<{ path: string; text: string }> = [];
  const push = (path: string, text: string | undefined) => {
    if (typeof text === 'string' && text.length > 0) {
      out.push({ path, text });
    }
  };
  const pushBi = (path: string, bi: { vi: string; en: string }) => {
    push(`${path}.vi`, bi.vi);
    push(`${path}.en`, bi.en);
  };

  // Theory modules
  for (const mod of track.theoryModules) {
    const base = `${track.id}.theory.w${mod.week}`;
    pushBi(`${base}.mentalModel`, mod.mentalModel);
    pushBi(`${base}.analogy`, mod.analogy);
    pushBi(`${base}.diagramCaption`, mod.diagramCaption);

    mod.deepDiveSections.forEach((sec, si) => {
      const sb = `${base}.deepDive[${si}:${sec.id}]`;
      pushBi(`${sb}.title`, sec.title);
      pushBi(`${sb}.explanation`, sec.explanation);
      sec.bullets.forEach((b, bi) => pushBi(`${sb}.bullets[${bi}]`, b));
      pushBi(`${sb}.keyInsight`, sec.keyInsight);
      sec.complexityTable?.forEach((row, ri) => {
        pushBi(`${sb}.complexityTable[${ri}].note`, row.note);
      });
    });

    mod.blogQuotes.forEach((q, qi) => {
      pushBi(`${base}.blogQuotes[${qi}].quote`, q.quote);
      pushBi(`${base}.blogQuotes[${qi}].takeaway`, q.takeaway);
    });

    mod.whenToUse.forEach((row, ri) => {
      pushBi(`${base}.whenToUse[${ri}].signal`, row.signal);
      pushBi(`${base}.whenToUse[${ri}].why`, row.why);
    });

    mod.dryRun.steps.forEach((st, si) => {
      pushBi(`${base}.dryRun.steps[${si}]`, st);
    });

    mod.pitfalls.forEach((p, pi) => {
      pushBi(`${base}.pitfalls[${pi}]`, p);
    });

    mod.miniQuiz.forEach((q, qi) => {
      pushBi(`${base}.miniQuiz[${qi}].question`, q.question);
      pushBi(`${base}.miniQuiz[${qi}].answer`, q.answer);
    });
  }

  // Items (EN)
  for (const item of track.items) {
    const base = `${track.id}.item.${item.id}`;
    push(`${base}.hint`, item.hint);
    item.edgeCases.forEach((ec, i) => push(`${base}.edgeCases[${i}]`, ec));
    if (isDesignProblem(item)) {
      push(`${base}.prompt`, item.prompt);
      item.functionalRequirements.forEach((fr, i) => push(`${base}.FR[${i}]`, fr));
      item.nonFunctionalRequirements.forEach((nfr, i) => push(`${base}.NFR[${i}]`, nfr));
      push(`${base}.estimation`, item.estimation);
      item.highLevelDesign.forEach((h, i) => push(`${base}.HLD[${i}]`, h));
      item.deepDives.forEach((dd, i) => {
        push(`${base}.deepDives[${i}].question`, dd.question);
        push(`${base}.deepDives[${i}].answer`, dd.answer);
      });
    } else if (isLabExercise(item)) {
      push(`${base}.objective`, item.objective);
      item.prerequisites.forEach((pr, i) => push(`${base}.prerequisites[${i}]`, pr));
      item.steps.forEach((st, i) => push(`${base}.steps[${i}]`, st));
      item.verificationChecks.forEach((vc, i) => {
        push(`${base}.verificationChecks[${i}].expected`, vc.expected);
      });
      item.troubleshooting.forEach((dd, i) => {
        push(`${base}.troubleshooting[${i}].question`, dd.question);
        push(`${base}.troubleshooting[${i}].answer`, dd.answer);
      });
    }
  }

  // Item VI translations
  for (const [id, tr] of Object.entries(track.translations.items)) {
    const base = `${track.id}.tr.item.${id}`;
    const p = tr as ProblemTranslation &
      Partial<DesignProblemTranslation> &
      Partial<LabExerciseTranslation>;
    push(`${base}.hint`, p.hint);
    p.edgeCases?.forEach((ec, i) => push(`${base}.edgeCases[${i}]`, ec));
    push(`${base}.prompt`, p.prompt);
    p.functionalRequirements?.forEach((fr, i) => push(`${base}.FR[${i}]`, fr));
    p.nonFunctionalRequirements?.forEach((nfr, i) => push(`${base}.NFR[${i}]`, nfr));
    push(`${base}.estimation`, p.estimation);
    p.highLevelDesign?.forEach((h, i) => push(`${base}.HLD[${i}]`, h));
    p.deepDives?.forEach((dd, i) => {
      push(`${base}.deepDives[${i}].question`, dd.question);
      push(`${base}.deepDives[${i}].answer`, dd.answer);
    });
    push(`${base}.objective`, p.objective);
    p.prerequisites?.forEach((pr, i) => push(`${base}.prerequisites[${i}]`, pr));
    p.steps?.forEach((st, i) => push(`${base}.steps[${i}]`, st));
    p.verificationExpected?.forEach((ex, i) => push(`${base}.verificationExpected[${i}]`, ex));
    p.troubleshooting?.forEach((dd, i) => {
      push(`${base}.troubleshooting[${i}].question`, dd.question);
      push(`${base}.troubleshooting[${i}].answer`, dd.answer);
    });
  }

  // Weeks (EN)
  for (const w of track.weeks) {
    const base = `${track.id}.week.${w.week}`;
    push(`${base}.subtitle`, w.subtitle);
    w.coreCs.keyPoints.forEach((kp, i) => push(`${base}.coreCs.keyPoints[${i}]`, kp));
    push(`${base}.coreCs.interviewPrompt`, w.coreCs.interviewPrompt);
  }

  // Weeks (VI)
  for (const [wk, tr] of Object.entries(track.translations.weeks)) {
    const base = `${track.id}.tr.week.${wk}`;
    push(`${base}.subtitle`, tr.subtitle);
    tr.coreCsKeyPoints.forEach((kp, i) => push(`${base}.coreCsKeyPoints[${i}]`, kp));
    push(`${base}.coreCsPrompt`, tr.coreCsPrompt);
  }

  // Resource summaries (EN + VI)
  for (const r of track.resources) {
    push(`${track.id}.resource.${r.id}.summary`, r.summary);
  }
  for (const [rid, summary] of Object.entries(track.translations.resources)) {
    push(`${track.id}.tr.resource.${rid}.summary`, summary);
  }

  return out;
}

describe('inlineMarkdown parser', () => {
  it('parses plain text, bold, code, and italic tokens', () => {
    expect(parseInlineMarkdown('hello world')).toEqual([{ type: 'text', value: 'hello world' }]);

    expect(parseInlineMarkdown('a **bold** b')).toEqual([
      { type: 'text', value: 'a ' },
      { type: 'strong', children: [{ type: 'text', value: 'bold' }] },
      { type: 'text', value: ' b' },
    ]);

    expect(parseInlineMarkdown('use `dict.get()` here')).toEqual([
      { type: 'text', value: 'use ' },
      { type: 'code', value: 'dict.get()' },
      { type: 'text', value: ' here' },
    ]);

    expect(parseInlineMarkdown('this is *italic* text')).toEqual([
      { type: 'text', value: 'this is ' },
      { type: 'em', children: [{ type: 'text', value: 'italic' }] },
      { type: 'text', value: ' text' },
    ]);
  });

  it('nests code inside strong and keeps code span contents literal', () => {
    expect(parseInlineMarkdown('**a `b` c**')).toEqual([
      {
        type: 'strong',
        children: [
          { type: 'text', value: 'a ' },
          { type: 'code', value: 'b' },
          { type: 'text', value: ' c' },
        ],
      },
    ]);

    expect(parseInlineMarkdown('`h*t`')).toEqual([{ type: 'code', value: 'h*t' }]);
  });

  it('keeps arithmetic multiplication and intraword asterisks literal', () => {
    expect(parseInlineMarkdown('2 * 3 * 4')).toEqual([{ type: 'text', value: '2 * 3 * 4' }]);
    expect(parseInlineMarkdown('a*b')).toEqual([{ type: 'text', value: 'a*b' }]);
    expect(parseInlineMarkdown('O(n*m) complexity')).toEqual([
      { type: 'text', value: 'O(n*m) complexity' },
    ]);
  });

  it('emits unmatched markers literally and strips markers in plain text', () => {
    expect(parseInlineMarkdown('unmatched **x')).toEqual([{ type: 'text', value: 'unmatched **x' }]);
    expect(parseInlineMarkdown('unmatched `x')).toEqual([{ type: 'text', value: 'unmatched `x' }]);

    expect(stripInlineMarkdown('**Bold** with `code` and *em*')).toBe('Bold with code and em');
    expect(stripInlineMarkdown('2 * 3 * 4 and a*b')).toBe('2 * 3 * 4 and a*b');
  });
});

function hasUnbalancedMarkerInText(tokens: InlineToken[]): boolean {
  for (const token of tokens) {
    if (token.type === 'text' && (token.value.includes('**') || token.value.includes('`'))) {
      return true;
    }
    if ((token.type === 'strong' || token.type === 'em') && hasUnbalancedMarkerInText(token.children)) {
      return true;
    }
  }
  return false;
}

describe('inlineMarkdown content lint across all three tracks', () => {
  for (const track of [DSA_TRACK, SYSTEM_DESIGN_TRACK, DEVOPS_TRACK]) {
    it(`${track.id}: all prose strings have balanced ** and \` markers`, () => {
      const entries = collectProseStrings(track);
      expect(entries.length).toBeGreaterThan(100);
      const issues: string[] = [];
      for (const { path, text } of entries) {
        if (hasUnbalancedMarkerInText(parseInlineMarkdown(text))) {
          issues.push(`${path}: ${JSON.stringify(text)}`);
        }
      }
      expect(issues, `Unbalanced markdown markers (${issues.length}):\n${issues.join('\n')}`).toEqual(
        [],
      );
    });
  }
});
