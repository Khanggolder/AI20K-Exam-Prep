import type { ModuleId } from '../types/exam';

export const questionBankTarget = 1_500;
export const modules = ['A', 'B', 'C', 'D'] as const;
export const difficulties = ['Easy', 'Medium', 'Hard', 'Expert'] as const;
export const tracks = ['Foundation', 'Level 2 → 3', 'Level 3 → 4'] as const;
export const types = ['single-choice', 'multiple-choice', 'true-false', 'code-output', 'debugging', 'fill-blank', 'numerical', 'logical', 'scenario', 'coding', 'system-design'] as const;
export const statuses = ['Generated', 'Validated', 'Pending Review', 'Approved', 'Rejected'] as const;

export type Difficulty = typeof difficulties[number];
export type Track = typeof tracks[number];
export type QuestionType = typeof types[number];
export type Status = typeof statuses[number];
export type Solution = { input: string; output: string };
export type Check =
  | { kind: 'arithmetic'; expression: string }
  | { kind: 'python-output'; language: 'python' }
  | { kind: 'sql-fixture'; query: string; rows: (number | string | null)[][] };

export interface Question {
  id: string;
  module: ModuleId;
  topic: string;
  subtopic: string;
  difficulty: Difficulty;
  targetTrack: Track;
  questionType: QuestionType;
  question: string;
  codeSnippet: string;
  options: { key: string; text: string }[];
  correctAnswers: string[];
  explanation: string;
  optionExplanations: Record<string, string>;
  takeaways: string;
  quickMethod?: string;
  example?: string;
  hints: string[];
  tags: string[];
  estimatedTime: number;
  score: number;
  source: { name: string; kind: 'original' | 'legacy' | 'generated' | 'import'; locator?: string; external?: boolean };
  createdAt: string;
  contentHash: string;
  semanticFingerprint: string;
  validationStatus: Status;
  version: number;
  review?: { reviewer: string; date: string; method: 'editorial' | 'expert'; notes?: string };
  shuffleOptions?: boolean;
  tolerance?: number;
  coding?: {
    problemStatement: string;
    inputSpec: string;
    outputSpec: string;
    constraints: string;
    samples: Solution[];
    hiddenTests: Solution[];
    referenceSolution: string;
    complexity: string;
  };
  rubric?: string[];
  check?: Check;
}

export type Draft = Omit<Question, 'contentHash' | 'semanticFingerprint'>;
const isObject = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const present = (value: unknown): value is string => typeof value === 'string' && Boolean(value.trim());
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(present);
const iso = (value: unknown) => present(value) && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value) && Number.isFinite(Date.parse(value));
const bounded = (value: unknown, min: number, max: number) => typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
const has = <T extends string>(list: readonly T[], value: unknown) => list.includes(value as T);
export const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/gu, ' ').trim();
export const fold = (value: string) => normalize(value).normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
export function optionText(value: string, q?: Pick<Draft, 'question' | 'codeSnippet' | 'questionType'>) {
  const code = q && (q.codeSnippet || q.questionType === 'code-output' || (typeof q.question === 'string' && q.question.includes(String.fromCharCode(96).repeat(3))));
  return code || ['[', '{', "'", '"', '`'].includes(value.trim()[0]) ? value.trim().replace(/\r\n/g, '\n') : normalize(value);
}
export const numberAnswer = (value: string) => /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(value.trim()) ? Number(value.trim().replace(',', '.')) : NaN;
export const usesRubric = (question: Pick<Question, 'questionType' | 'options'>) => question.questionType === 'coding' || (!question.options.length && ['scenario', 'system-design', 'debugging', 'logical'].includes(question.questionType));

export function schemaErrors(value: unknown): string[] {
  if (!isObject(value)) return ['Bản ghi phải là object'];
  const issues: string[] = [];
  const q = value as unknown as Draft;
  for (const field of ['id', 'topic', 'subtopic', 'question', 'explanation', 'takeaways'] as const) {
    if (!present(q[field])) issues.push('Thiếu ' + field);
  }
  if (typeof q.id !== 'string' || !/^[a-z0-9][\w.:-]{0,149}$/iu.test(q.id) || ['constructor', 'prototype'].includes(q.id)) issues.push('ID không hợp lệ');
  if (typeof q.codeSnippet !== 'string') issues.push('codeSnippet phải là chuỗi');
  if (!has(modules, q.module) || !has(difficulties, q.difficulty) || !has(tracks, q.targetTrack) || !has(types, q.questionType) || !has(statuses, q.validationStatus)) issues.push('Module, độ khó, track, dạng câu hoặc trạng thái sai');
  if (!iso(q.createdAt) || !Number.isInteger(q.version) || q.version < 1 || !bounded(q.score, 0.01, 1000) || !bounded(q.estimatedTime, 1, 14400)) issues.push('Ngày, phiên bản, điểm hoặc thời gian không hợp lệ');
  if (!strings(q.hints) || !strings(q.tags)) issues.push('Gợi ý và tags phải là mảng chuỗi');
  if (!isObject(q.source) || !present(q.source.name) || !has(['original', 'legacy', 'generated', 'import'], q.source.kind) || (q.source.external && !present(q.source.locator))) issues.push('Thiếu thông tin nguồn hoặc vị trí dẫn chứng');
  if (q.validationStatus === 'Approved' && (!isObject(q.review) || !present(q.review.reviewer) || !iso(q.review.date) || !has(['editorial', 'expert'], q.review.method))) issues.push('Approved cần biên bản duyệt');
  if (q.shuffleOptions !== undefined && typeof q.shuffleOptions !== 'boolean') issues.push('shuffleOptions phải là boolean');
  if (q.check !== undefined) {
    const check = q.check;
    if (!isObject(check) || !has(['arithmetic', 'python-output', 'sql-fixture'], check.kind) ||
        (check.kind === 'arithmetic' && !present(check.expression)) ||
        (check.kind === 'python-output' && (check.language !== 'python' || !present(q.codeSnippet))) ||
        (check.kind === 'sql-fixture' && (!present(check.query) || !Array.isArray(check.rows) || !check.rows.every(row => Array.isArray(row) && row.every(cell => cell === null || typeof cell === 'string' || (typeof cell === 'number' && Number.isFinite(cell))))))) {
      issues.push('Cấu hình kiểm chứng không hợp lệ');
    }
  }
  if (!Array.isArray(q.options) || !q.options.every(o => isObject(o) && present(o.key) && present(o.text)) || !strings(q.correctAnswers) || !isObject(q.optionExplanations)) return [...issues, 'Đáp án hoặc giải thích từng lựa chọn không hợp lệ'];

  const keys = new Set(q.options.map(o => o.key));
  if (keys.size !== q.options.length || new Set(q.options.map(o => optionText(o.text, q))).size !== q.options.length) issues.push('Lựa chọn trùng');
  if (new Set(q.correctAnswers.map(normalize)).size !== q.correctAnswers.length) issues.push('Đáp án đúng lặp');
  if (q.options.length) {
    if (['numerical', 'fill-blank', 'coding'].includes(q.questionType)) issues.push('Dạng câu này cần nhập đáp án');
    if (q.options.length < 2 || (q.questionType === 'true-false' && q.options.length !== 2)) issues.push('Số lựa chọn sai');
    if (q.correctAnswers.some(key => !keys.has(key))) issues.push('Đáp án đúng không nằm trong lựa chọn');
    if (q.questionType === 'multiple-choice' ? q.correctAnswers.length < 2 : q.correctAnswers.length !== 1) issues.push('Số đáp án đúng sai với loại câu');
    if (q.options.some(o => !Object.hasOwn(q.optionExplanations, o.key) || !present(q.optionExplanations[o.key]))) issues.push('Thiếu giải thích cho từng lựa chọn');
  } else if (usesRubric(q)) {
    if (q.correctAnswers.length || !strings(q.rubric) || q.rubric.length < 2) issues.push('Câu mở cần rubric với ít nhất hai tiêu chí');
  } else if (!['fill-blank', 'numerical', 'code-output'].includes(q.questionType) || !q.correctAnswers.length) {
    issues.push('Thiếu lựa chọn hoặc đáp án nhập');
  }
  if (q.questionType === 'numerical' && (q.correctAnswers.length !== 1 || q.correctAnswers.some(answer => !Number.isFinite(numberAnswer(answer))) || (q.tolerance !== undefined && !bounded(q.tolerance, 0, 1)))) issues.push('Đáp án số hoặc sai số không hợp lệ');
  if (q.questionType === 'coding') {
    const coding = q.coding;
    const cases = (items: unknown): items is Solution[] => Array.isArray(items) && items.length > 0 && items.every(item => isObject(item) && typeof item.input === 'string' && typeof item.output === 'string');
    if (!isObject(coding) || !(['problemStatement', 'inputSpec', 'outputSpec', 'constraints', 'referenceSolution', 'complexity'] as const).every(key => present(coding[key])) || !cases(coding.samples) || !cases(coding.hiddenTests)) issues.push('Coding cần đề bài, I/O, ràng buộc, test mẫu/ẩn, lời giải và độ phức tạp');
    else {
      const inputs = [...coding.samples, ...coding.hiddenTests].map(item => normalize(item.input));
      if (new Set(inputs).size !== inputs.length) issues.push('Test mẫu và test ẩn cần input khác nhau');
    }
  }
  return issues;
}

export function canShuffle(q: Pick<Draft, 'question' | 'options' | 'shuffleOptions'>) {
  const dependsOnOrder = /(?:tất cả|không có).*?(?:trên|sau đây)|cả (?:[A-D]\s*(?:và|,)\s*[A-D])|phương án\s+[A-D](?:\b|$)|all of the above|none of the above|both [A-D] and [A-D]/iu;
  return q.shuffleOptions !== false && ![q.question, ...q.options.map(option => option.text)].some(text => dependsOnOrder.test(text));
}
