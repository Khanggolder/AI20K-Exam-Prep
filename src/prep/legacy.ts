import type { Exam, Question as LegacyQuestion } from '../types/exam';
import type { Draft } from './schema.ts';

type Metadata = { skillId?: string; tags?: string[]; difficulty?: string; sfiaBand?: string; intentId?: string };
type LegacyRecord = LegacyQuestion & Metadata;

export function legacyDraft(exam: Pick<Exam, 'id' | 'title'>, q: LegacyRecord): Draft {
  const tag = q.tags?.[0] ?? q.module;
  const mcq = q.type === 'mcq';
  const intent = q.skillId ?? q.intentId;
  const explanation = mcq ? q.explanation : q.modelAnswer;
  return {
    id: q.id, module: q.module, topic: tag, subtopic: intent ?? tag,
    difficulty: q.difficulty === 'applied-reasoning' || q.type !== 'mcq' ? 'Hard' : 'Medium',
    targetTrack: q.sfiaBand === 'L3-L4' ? 'Level 3 → 4' : 'Level 2 → 3',
    questionType: mcq ? 'single-choice' : q.type === 'code' ? 'debugging' : 'scenario',
    question: q.prompt, codeSnippet: '', options: mcq ? q.options : [],
    correctAnswers: mcq ? [q.answer] : [], explanation, takeaways: explanation,
    optionExplanations: mcq ? Object.fromEntries(q.options.map(option => [option.key, explanation])) : {},
    rubric: !mcq ? q.rubric : undefined,
    hints: !mcq ? q.hint ?? [] : [], tags: [...(q.tags ?? []), ...(intent ? ['intent:' + intent] : [])],
    estimatedTime: q.points > 1 ? 300 : 75, score: q.points,
    source: { kind: 'legacy', name: exam.title, locator: exam.id + '/' + q.id },
    createdAt: '2026-12-11', version: 1, validationStatus: 'Pending Review'
  };
}
