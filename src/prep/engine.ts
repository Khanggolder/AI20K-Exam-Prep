import { difficulties, modules, normalize, numberAnswer, usesRubric, canShuffle, fold } from './schema.ts';
import type { Difficulty, Question, QuestionType, Track } from './schema.ts';
import type { ModuleId } from '../types/exam';
import type { Progress, Attempt, Filter, ExamSession, Response } from './model.ts';

export const presetNames = ['Mixed Difficulty', 'Foundation', 'Level 2 → 3', 'Level 3 → 4', 'Advanced', 'Custom', 'Unseen Only', 'Weak Topics'] as const;
export type Preset = typeof presetNames[number];
export interface ExamConfig {
  preset: Preset;
  minutes: number;
  maxScore: number;
  quota: Record<ModuleId, number>;
  targetTrack?: Track;
  difficulty?: Difficulty;
  topic?: string;
  questionType?: QuestionType;
}
export const defaultConfig: ExamConfig = { preset: 'Mixed Difficulty', minutes: 90, maxScore: 100, quota: { A: 10, B: 22, C: 20, D: 8 } };

export function shuffle<T>(items: readonly T[], random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function seen(state: Progress, q: Question) {
  return Object.hasOwn(state.seen, q.id) || Object.hasOwn(state.hashes, q.contentHash);
}

export function isAnswered(q: Question, answer?: Response) {
  return q.options.length ? Boolean(answer?.selected?.length && answer.selected.every(key => q.options.some(o => o.key === key))) : Boolean(answer?.text?.trim());
}

export function correct(q: Question, answer?: Response): boolean | null {
  if (!answer || !isAnswered(q, answer)) return false;
  if (usesRubric(q)) return answer.selfGrade ?? null;
  if (q.options.length) {
    const selected = new Set(answer.selected);
    return selected.size === q.correctAnswers.length && q.correctAnswers.every(key => selected.has(key));
  }
  if (q.questionType === 'numerical') {
    const value = numberAnswer(answer.text ?? '');
    return Number.isFinite(value) && Math.abs(value - numberAnswer(q.correctAnswers[0])) <= (q.tolerance ?? 0.000001);
  }
  if (q.questionType === 'code-output') {
    const clean = (value: string) => value.replace(/\r\n/g, '\n').trim();
    return q.correctAnswers.some(expected => clean(expected) === clean(answer.text ?? ''));
  }
  return q.correctAnswers.some(expected => normalize(expected) === normalize(answer.text ?? ''));
}

export function textResponse(q: Question, answer?: Response) {
  if (q.options.length) return (answer?.selected ?? []).map(key => q.options.find(o => o.key === key)?.text ?? key).join(' · ');
  return answer?.text ?? '';
}

export const topicKey = (q: Pick<Question, 'module' | 'topic'>) => q.module + '/' + q.topic;
const accuracy = (attempts: Attempt[]) => attempts.length ? attempts.filter(row => row.correct).length / attempts.length : null;

export function byGroup(attempts: Attempt[], group: (row: Attempt) => string) {
  const counts = new Map<string, { total: number; correct: number }>();
  for (const row of attempts) {
    if (row.correct === null) continue;
    const count = counts.get(group(row)) ?? { total: 0, correct: 0 };
    count.total++;
    if (row.correct) count.correct++;
    counts.set(group(row), count);
  }
  return [...counts].map(([key, count]) => ({ key, ...count, accuracy: count.correct / count.total }));
}

export function skillTopics(state: Progress) {
  return byGroup(state.attempts.filter(row => row.first && !row.assisted && !row.selfGraded), topicKey);
}

export function weakTopics(state: Progress) {
  return skillTopics(state).filter(row => row.accuracy < 0.7).sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
}

export function makeExam(bank: Question[], state: Progress, config: ExamConfig, allowRepeats = false, random = Math.random) {
  const total = modules.reduce((sum, module) => sum + config.quota[module], 0);
  if (!Number.isInteger(total) || total < 1 || total > 300 || !modules.every(module => Number.isInteger(config.quota[module]) && config.quota[module] >= 0) ||
    !Number.isInteger(config.minutes) || config.minutes < 1 || config.minutes > 360 || !Number.isFinite(config.maxScore) || config.maxScore < 1 || config.maxScore > 1000) {
    throw new Error('Kiểm tra số câu (1–300), thời gian (1–360 phút) và thang điểm (1–1000).');
  }
  const track = config.preset === 'Foundation' || config.preset === 'Level 2 → 3' || config.preset === 'Level 3 → 4' ? config.preset : config.targetTrack;
  const weak = new Set(weakTopics(state).map(row => row.key));
  const eligible = bank.filter(q => q.validationStatus === 'Approved' && (!track || q.targetTrack === track)
    && (!config.difficulty || q.difficulty === config.difficulty) && (!config.topic || q.topic === config.topic)
    && (!config.questionType || q.questionType === config.questionType)
    && (config.preset !== 'Advanced' || difficulties.indexOf(q.difficulty) >= 2)
    && (config.preset !== 'Weak Topics' || weak.has(topicKey(q))));
  const unique = [...new Map(eligible.map(q => [q.contentHash, q])).values()];
  const shortage = [];
  const selected: Question[] = [];
  const repeatEnabled = allowRepeats && config.preset !== 'Unseen Only';
  for (const module of modules) {
    const pool = unique.filter(q => q.module === module);
    const unseen = shuffle(pool.filter(q => !seen(state, q)), random);
    const repeated = repeatEnabled ? shuffle(pool.filter(q => seen(state, q)), random) : [];
    const section = [...unseen, ...repeated].slice(0, config.quota[module]);
    if (section.length < config.quota[module]) shortage.push({ module, requested: config.quota[module], fresh: unseen.length, available: pool.length });
    selected.push(...section);
  }
  return { shortage, questions: shortage.length ? [] : shuffle(selected, random).map(q => shuffledQuestion(q, random)), repeated: selected.filter(q => seen(state, q)).length };
}

export function shuffledQuestion(q: Question, random = Math.random) {
  return canShuffle(q) ? { ...q, options: shuffle(q.options, random) } : q;
}

export function createSession(questions: Question[], config: ExamConfig, state: Progress, now = Date.now()): ExamSession {
  if (!questions.length) throw new Error('Không có câu phù hợp để bắt đầu bài thi.');
  return {
    id: crypto.randomUUID(), questions, config, current: 0, flagged: [], answers: {}, opened: {},
    newIds: questions.filter(q => !seen(state, q)).map(q => q.id), startedAt: now, deadline: now + config.minutes * 60_000,
  };
}

export const remaining = (session: ExamSession, now = Date.now()) => Math.max(0, Math.ceil((session.deadline - now) / 1000));

export function scoreExam(session: ExamSession) {
  const results = session.questions.map(q => ({ q, result: correct(q, session.answers[q.id]) }));
  const overall = results.reduce((acc, { q, result }) => ({
    total: acc.total + q.score, earned: acc.earned + (result === true ? q.score : 0), pending: acc.pending + Number(result === null)
  }), { total: 0, earned: 0, pending: 0 });
  const byModule = modules.map(module => {
    const rows = results.filter(row => row.q.module === module);
    return { module, total: rows.length, correct: rows.filter(row => row.result === true).length, pending: rows.filter(row => row.result === null).length };
  });
  return { ...overall, score: overall.total ? overall.earned / overall.total * session.config.maxScore : 0, byModule };
}

export function practicePool(bank: Question[], state: Progress, filter: Filter, currentId?: string, now = Date.now(), random = Math.random) {
  const weak = new Set(weakTopics(state).map(row => row.key));
  const incorrect = new Set(state.attempts.filter(row => row.correct === false).map(row => row.questionId));
  const ranked = bank.filter(q => q.validationStatus === 'Approved' && q.id !== currentId
    && (!filter.module || filter.module === q.module) && (!filter.topic || filter.topic === q.topic)
    && (!filter.subtopic || filter.subtopic === q.subtopic) && (!filter.difficulty || filter.difficulty === q.difficulty)
    && (!filter.track || filter.track === q.targetTrack) && (!filter.type || filter.type === q.questionType)
    && (filter.scope !== 'unseen' || !seen(state, q))
    && (filter.scope !== 'incorrect' || incorrect.has(q.id))
    && (filter.scope !== 'bookmarks' || state.bookmarks.includes(q.id))
    && (filter.scope !== 'weak' || weak.has(topicKey(q)))
    && (filter.scope !== 'due' || (state.reviews[q.id]?.dueAt ?? Infinity) <= now));

  const recent = state.attempts.filter(row => row.correct !== null && !row.assisted && !row.selfGraded).slice(-8);
  const target = recent.length < 4 ? 1 : Math.max(0, Math.min(3, difficulties.indexOf(recent[recent.length - 1].difficulty) +
    ((accuracy(recent) ?? 0) >= 0.8 ? 1 : (accuracy(recent) ?? 0) <= 0.4 ? -1 : 0)));
  return shuffle(ranked, random).map(q => ({
    q, priority: (seen(state, q) ? 0 : 10) + (weak.has(topicKey(q)) ? 5 : 0)
      + ((state.reviews[q.id]?.dueAt ?? Infinity) <= now ? 3 : 0)
      - Math.abs(difficulties.indexOf(q.difficulty) - target) * 2
  })).sort((a, b) => b.priority - a.priority).map(row => row.q);
}

export const matchesSearch = (q: Question, text: string) => fold([q.question, q.topic, q.subtopic, q.module, ...q.tags].join(' ')).includes(fold(text));
