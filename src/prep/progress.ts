import type { Attempt, ExamSession, Progress, Response } from './model.ts';
import type { Question } from './schema.ts';
import { correct, isAnswered, scoreExam, seen } from './engine.ts';
import { usesRubric } from './schema.ts';

const day = 86_400_000;
export const markSeen = (state: Progress, q: Question, now: number) => {
  if (!Object.hasOwn(state.seen, q.id)) state.seen[q.id] = now;
  if (!Object.hasOwn(state.hashes, q.contentHash)) state.hashes[q.contentHash] = now;
};

export function recordAttempt(state: Progress, q: Question, answer: Response, now: number, elapsed: number, metadata: { first?: boolean; assisted?: boolean; examId?: string; id?: string } = {}) {
  if (!isAnswered(q, answer)) return;
  const id = metadata.id ?? crypto.randomUUID();
  if (state.attempts.some(a => a.id === id)) return;
  const selfGraded = usesRubric(q);
  const row: Attempt = {
    id, questionId: q.id, hash: q.contentHash, module: q.module, topic: q.topic, difficulty: q.difficulty,
    track: q.targetTrack, first: metadata.first ?? !seen(state, q), assisted: metadata.assisted ?? false, selfGraded,
    correct: correct(q, answer), timeMs: Math.max(0, elapsed), date: now, response: answer, examId: metadata.examId
  };
  markSeen(state, q, now);
  state.attempts.push(row);
  updateReview(state, q, row);
}

function updateReview(state: Progress, q: Question, row: Attempt) {
  if (row.correct === null) return;
  const previous = state.reviews[q.id];
  const intervals = [1, 3, 7, 14, 30, 60];
  const step = row.correct ? Math.min((previous?.step ?? -1) + 1, intervals.length - 1) : 0;
  const interval = row.assisted && row.correct ? 1 : intervals[step];
  state.reviews[q.id] = { dueAt: row.date + interval * day, step, understood: row.correct && !row.assisted && Boolean(previous?.understood || step >= 2) };
  if (!row.correct) state.errors[q.id] = { question: q, response: row.response, lastWrong: row.date, attempts: (state.errors[q.id]?.attempts ?? 0) + 1 };
}

export function openExamQuestion(state: Progress, sessionId: string, index: number, now: number) {
  const session = state.active;
  if (!session || session.id !== sessionId || session.submittedAt !== undefined) return;
  if (now >= session.deadline) { submitExam(state, sessionId, now); return; }
  const q = session.questions[index];
  if (!q) return;
  session.current = index;
  if (!Object.hasOwn(session.opened, q.id)) {
    if (seen(state, q)) session.newIds = session.newIds.filter(id => id !== q.id);
    session.opened[q.id] = now;
    markSeen(state, q, now);
  }
}

export function saveExamAnswer(state: Progress, sessionId: string, q: Question, answer: Response, now: number) {
  const session = state.active;
  if (!session || session.id !== sessionId || session.submittedAt !== undefined) return;
  if (now >= session.deadline) { submitExam(state, sessionId, now); return; }
  if (!Object.hasOwn(session.opened, q.id)) return;
  session.answers[q.id] = { ...answer, milliseconds: Math.max(0, now - session.opened[q.id]) };
}

function saveExamResult(state: Progress, session: ExamSession) {
  const result = scoreExam(session);
  const history = { id: session.id, date: session.submittedAt ?? session.startedAt, score: result.score, maxScore: session.config.maxScore, pending: result.pending, count: session.questions.length };
  const index = state.exams.findIndex(row => row.id === session.id);
  if (index < 0) state.exams.push(history);
  else state.exams[index] = history;
}

export function submitExam(state: Progress, sessionId: string, now: number) {
  const session = state.active;
  if (!session || session.id !== sessionId || session.submittedAt !== undefined) return;
  session.submittedAt = Math.min(now, session.deadline);
  const fresh = new Set(session.newIds);
  for (const q of session.questions) {
    const answer = session.answers[q.id];
    if (answer) recordAttempt(state, q, answer, session.submittedAt, answer.milliseconds ?? 0, { first: fresh.has(q.id), examId: session.id, id: session.id + '/' + q.id });
  }
  saveExamResult(state, session);
}

export function gradeExamAnswer(state: Progress, sessionId: string, q: Question, selfGrade: boolean, now: number) {
  const session = state.active;
  if (!session || session.id !== sessionId || session.submittedAt === undefined || !usesRubric(q)) return;
  const answer = session.answers[q.id];
  if (!answer?.text?.trim()) return;
  session.answers[q.id] = { ...answer, selfGrade };
  const attempt = state.attempts.find(row => row.id === sessionId + '/' + q.id);
  if (attempt?.correct === null) {
    attempt.correct = selfGrade;
    attempt.response = session.answers[q.id];
    updateReview(state, q, { ...attempt, date: now });
  } else if (attempt) {
    // Keep the first rubric assessment in the learning history.
    session.answers[q.id] = answer;
  }
  saveExamResult(state, session);
}

export function setUnderstood(state: Progress, id: string, understood: boolean, now: number) {
  state.reviews[id] = { dueAt: now + (understood ? 7 : 1) * day, step: understood ? 2 : 0, understood };
}
