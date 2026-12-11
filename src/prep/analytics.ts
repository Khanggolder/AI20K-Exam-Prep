import { byGroup, seen, skillTopics, weakTopics } from './engine.ts';
import type { Attempt, Progress } from './model.ts';
import type { Question } from './schema.ts';

export function dateKey(time: number) {
  const date = new Date(time);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(value => String(value).padStart(2, '0')).join('-');
}
const moveDay = (time: number, delta: number) => {
  const date = new Date(time);
  date.setDate(date.getDate() + delta);
  return date.getTime();
};
const average = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
const rate = (rows: Attempt[]) => average(rows.map(row => Number(row.correct)));
export const percent = (value: number | null) => value === null ? '—' : Math.round(value * 100) + '%';

export function analytics(bank: Question[], state: Progress, now = Date.now()) {
  const checked = state.attempts.filter(row => row.correct !== null);
  const measured = checked.filter(row => !row.assisted && !row.selfGraded);
  const first = measured.filter(row => row.first);
  const repeat = measured.filter(row => !row.first);
  const exams = state.exams.filter(exam => exam.pending === 0).map(exam => exam.score / exam.maxScore);
  const days = new Map<string, Attempt[]>();
  for (const row of state.attempts) {
    const key = dateKey(row.date);
    const bucket = days.get(key) ?? [];
    bucket.push(row);
    days.set(key, bucket);
  }
  let streak = 0;
  let cursor = days.has(dateKey(now)) ? now : moveDay(now, -1);
  while (days.has(dateKey(cursor))) {
    streak++;
    cursor = moveDay(cursor, -1);
  }
  const calendar = Array.from({ length: 84 }, (_, index) => {
    const day = dateKey(moveDay(now, index - 83));
    const attempts = days.get(day) ?? [];
    const unseen = attempts.filter(row => row.first && row.correct !== null && !row.assisted && !row.selfGraded);
    return { day, count: attempts.length, rate: rate(unseen), unseen: unseen.length };
  });
  const approved = bank.filter(q => q.validationStatus === 'Approved');
  return {
    approved: approved.length, unseen: approved.filter(q => !seen(state, q)).length, seen: approved.filter(q => seen(state, q)).length,
    attempts: state.attempts.length, answered: new Set(state.attempts.map(a => a.questionId)).size,
    correct: checked.filter(row => row.correct).length, incorrect: checked.filter(row => row.correct === false).length,
    overall: rate(checked), first: rate(first), repeat: rate(repeat), firstCount: first.length, repeatCount: repeat.length,
    time: state.attempts.reduce((sum, row) => sum + row.timeMs, 0), averageTime: average(state.attempts.map(row => row.timeMs)),
    examAverage: average(exams), examBest: exams.length ? Math.max(...exams) : null, streak, calendar,
    module: byGroup(first, row => row.module), topic: skillTopics(state), difficulty: byGroup(first, row => row.difficulty),
    track: byGroup(first, row => row.track), weak: weakTopics(state),
    mastered: skillTopics(state).filter(row => row.total >= 3 && row.accuracy >= 0.85).sort((a, b) => b.total - a.total),
    due: approved.filter(q => (state.reviews[q.id]?.dueAt ?? Infinity) <= now).length
  };
}

export function studyPlan(state: Progress, now = Date.now()) {
  const { examDate, hours, daily, accuracy, track } = state.preferences;
  const [year, month, date] = examDate.split('-').map(Number);
  const current = new Date(now);
  const remaining = Math.max(0, Math.round((Date.UTC(year, month - 1, date) - Date.UTC(current.getFullYear(), current.getMonth(), current.getDate())) / 86_400_000));
  const weak = weakTopics(state).map(row => row.key.split('/').slice(1).join('/'));
  const topics = weak.length ? weak : ['Kỹ năng định lượng', 'Python & Data', 'Machine Learning', 'AI Product & Responsible AI'];
  const first = state.attempts.filter(row => row.first && row.correct !== null && !row.assisted && !row.selfGraded && row.track === track);
  const firstRate = rate(first);
  const needsReview = firstRate !== null && firstRate * 100 < accuracy;
  const newShare = needsReview ? 0.55 : 0.7;
  const schedule = Array.from({ length: Math.min(remaining, 365) }, (_, index) => {
    const mock = index > 0 && (remaining - index === 2 || (index + 1) % 4 === 0);
    const fresh = Math.round(daily * (mock ? 0.8 : newShare));
    return { date: dateKey(moveDay(now, index)), focus: topics[index % topics.length], fresh, review: daily - fresh, mock, hours };
  });
  return { remaining, schedule, firstRate };
}
