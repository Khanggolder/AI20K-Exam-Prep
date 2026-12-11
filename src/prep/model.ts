import type { Difficulty, Question, QuestionType, Track } from './schema.ts';
import type { ExamConfig } from './engine.ts';
import type { ModuleId } from '../types/exam';

export type Response = { selected?: string[]; text?: string; selfGrade?: boolean; milliseconds?: number };
export type Attempt = {
  id: string; questionId: string; hash: string; module: ModuleId; topic: string; difficulty: Difficulty; track: Track;
  first: boolean; assisted: boolean; selfGraded: boolean; correct: boolean | null; timeMs: number; date: number;
  response: Response; examId?: string;
};
export type Review = { dueAt: number; step: number; understood: boolean };
export type Filter = { module: string; topic: string; subtopic: string; difficulty: string; track: string; type: string; scope: string };
export type Report = { questionId: string; description: string; date: number };
export type Preferences = { theme: 'light' | 'dark' | 'system'; examDate: string; hours: number; daily: number; accuracy: number; track: Track };
export type ExamSession = {
  id: string; questions: Question[]; config: ExamConfig; current: number; flagged: string[];
  answers: Record<string, Response>; opened: Record<string, number>; newIds: string[];
  startedAt: number; deadline: number; submittedAt?: number;
};
export type ExamHistory = { id: string; date: number; score: number; maxScore: number; pending: number; count: number };

export type Progress = {
  schemaVersion: 2; seen: Record<string, number>; hashes: Record<string, number>; attempts: Attempt[];
  bookmarks: string[]; reviews: Record<string, Review>; exams: ExamHistory[];
  preferences: Preferences; reports: Report[]; active: ExamSession | null;
  errors: Record<string, { question: Question; attempts: number; lastWrong: number; response: Response }>;
  generation: { id: string; date: number; provider: string; received: number; reviewed?: number }[];
};

export const defaultPreferences: Preferences = { theme: 'system', examDate: '2026-12-26', hours: 3.5, daily: 110, accuracy: 85, track: 'Level 3 → 4' };
export const emptyFilter: Filter = { module: '', topic: '', subtopic: '', difficulty: '', track: '', type: '', scope: '' };
export const questionTypeLabels: Record<QuestionType, string> = {
  'single-choice': 'Chọn một', 'multiple-choice': 'Chọn nhiều', 'true-false': 'Đúng / Sai', 'code-output': 'Kết quả code',
  debugging: 'Debugging', 'fill-blank': 'Điền chỗ trống', numerical: 'Tính toán', logical: 'Suy luận logic',
  scenario: 'Tình huống', coding: 'Coding challenge', 'system-design': 'AI system design'
};

export const emptyProgress = (): Progress => ({
  schemaVersion: 2, seen: {}, hashes: {}, attempts: [], bookmarks: [], reviews: {}, exams: [], reports: [],
  active: null, errors: {}, generation: [], preferences: { ...defaultPreferences }
});
