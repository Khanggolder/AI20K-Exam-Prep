import { difficulties, tracks } from '../schema.ts';
import type { Draft, QuestionType } from '../schema.ts';

type Choice = [text: string, reason: string];
export type Entry = [
  id: string, topic: string, subtopic: string, difficulty: 0 | 1 | 2 | 3, track: 0 | 1 | 2,
  stem: string, takeaway: string, correct: Choice[], wrong: Choice[],
  extra?: Partial<Pick<Draft, 'questionType' | 'codeSnippet' | 'hints' | 'estimatedTime' | 'tolerance' | 'check' | 'rubric' | 'coding' | 'quickMethod' | 'example'>>
];

export function author(module: Draft['module'], entries: Entry[]): Draft[] {
  return entries.map(([id, topic, subtopic, difficulty, track, question, takeaways, correct, wrong, extra]) => {
    const questionType: QuestionType = extra?.questionType ?? (correct.length > 1 ? 'multiple-choice' : 'single-choice');
    const options = wrong.length ? [...correct, ...wrong].map(([text], index) => ({ key: String.fromCharCode(65 + index), text })) : [];
    return {
      id: 'ai20k-' + module.toLowerCase() + '-' + id, module, topic, subtopic, difficulty: difficulties[difficulty],
      targetTrack: tracks[track], questionType, question, codeSnippet: '', options,
      correctAnswers: options.length ? options.slice(0, correct.length).map(option => option.key) : ['coding', 'system-design'].includes(questionType) ? [] : correct.map(([text]) => text),
      explanation: correct.map(([, reason]) => reason).join('\n'),
      optionExplanations: Object.fromEntries(options.map(({ key }, index) => [key, [...correct, ...wrong][index][1]])),
      hints: [takeaways], tags: [topic, subtopic], takeaways, score: 1, estimatedTime: difficulty < 2 ? 70 : 115,
      source: { kind: 'original', name: 'AI20K · Câu hỏi tự biên soạn', locator: module + '/' + id },
      createdAt: '2026-12-11', validationStatus: 'Approved', version: 1,
      review: { reviewer: 'Biên tập AI20K', date: '2026-12-11', method: 'editorial', notes: 'Đối chiếu lập luận và đáp án trong lúc biên soạn.' },
      ...extra
    };
  });
}
