import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { analytics, studyPlan } from './analytics';
import { deduplicate, pairKey, stamp } from './dedup';
import { correct, createSession, defaultConfig, makeExam, practicePool, remaining, scoreExam, shuffledQuestion } from './engine';
import { notebookExport } from './export';
import { emptyFilter, emptyProgress } from './model';
import { gradeExamAnswer, openExamQuestion, recordAttempt, saveExamAnswer, submitExam } from './progress';
import { arithmetic, quality } from './quality';
import { schemaErrors } from './schema';
import { seed } from './seed';
import { createStorage, importQuestions, migrate } from './storage';
import type { Draft, Question } from './schema';

const bank = deduplicate(seed).independent;
const draft = (change: Partial<Draft> = {}) => ({ ...seed[1], id: 'fixture', ...change });
const bankItem = (id: string): Question => bank.find(q => q.id.endsWith(id))!;

describe('schema, QA and deduplication', () => {
  it('ships independently authored questions with compatible metadata and 11 supported types', () => {
    expect(bank).toHaveLength(seed.length);
    expect(new Set(bank.map(q => q.questionType)).size).toBe(11);
    expect(bank.flatMap(q => quality(q).errors)).toEqual([]);
    expect(schemaErrors(draft({ validationStatus: 'Approved', review: undefined }))).toContain('Approved cần biên bản duyệt');
  });

  it('deduplicates reordered choices with the same meaning and detects contradictory keys', () => {
    const a = draft();
    const b = draft({ id: 'same', question: '   ' + a.question + '  ', options: [...a.options].reverse() });
    expect(deduplicate([a, b]).matches[0]).toMatchObject({ kind: 'exact', disposition: 'duplicate' });
    const wrong = { ...b, correctAnswers: [b.options[0].key] };
    const conflict = deduplicate([a, wrong]);
    expect(conflict.matches[0]).toMatchObject({ kind: 'conflict', disposition: 'review' });
    expect(conflict.independent).toHaveLength(0);
  });

  it('removes numeric and renamed-variable templates while keeping separate reasoning tasks', () => {
    const numerical = bankItem('-gradient');
    const changed = { ...numerical, id: 'numeric-variant', question: numerical.question.replace('(2,1)', '(4,1)'), correctAnswers: ['12'] };
    expect(deduplicate([numerical, changed]).matches[0].kind).toBe('template');
    const original = bankItem('-alias');
    const renamed = { ...original, id: 'renamed', codeSnippet: 'x = [4]\ny = x\ny.append(5)\nprint(x)' };
    expect(deduplicate([original, renamed]).matches[0].kind).toBe('template');
    expect(deduplicate([original, bankItem('-slice')]).independent).toHaveLength(2);
  });

  it('uses semantic candidates for review and supports explicit distinct judgments', () => {
    const first = bankItem('-knn'), second = bankItem('-canary');
    const embeddings = new Map([[first.id, [1, 0]], [second.id, [0.99, 0.01]]]);
    const report = deduplicate([first, second], { embeddings });
    expect(report.matches[0]).toMatchObject({ kind: 'semantic', disposition: 'review' });
    const distinct = new Set([pairKey(first.id, second.id)]);
    expect(deduplicate([first, second], { embeddings, distinct }).independent).toHaveLength(2);
  });

  it('handles fuzzy paraphrases, negative instructions and arithmetic without executing strings', () => {
    const q = draft({ question: 'Which score correctly evaluates retrieval of the evidence for each query?' });
    const near = draft({ id: 'near', question: 'Which score corrects evaluation of retrieval of the evidence for each query?' });
    expect(deduplicate([q, near], { fuzzy: 0.8 }).matches[0]?.kind).toBe('near');
    const answer = bankItem('-conditional');
    expect(quality({ ...answer, correctAnswers: ['0.5'] }).errors[0]).toMatch(/không khớp/);
    expect(arithmetic('-2^2 + 2^3^2')).toBe(508);
    expect(() => arithmetic('Math.random()')).toThrow();
    const dependent = draft({ options: [{ key: 'A', text: 'x' }, { key: 'B', text: 'All of the above' }] });
    const stamped = stamp(dependent);
    expect(shuffledQuestion(stamped, () => 0)).toBe(stamped);
  });
});

describe('exam and adaptive practice', () => {
  it('creates two complete mock exams without reusing questions and signals third run shortage', () => {
    const progress = emptyProgress();
    const hidden = { ...bank[0], id: 'pending', contentHash: 'pending', validationStatus: 'Pending Review' } as const;
    const first = makeExam([...bank, hidden], progress, defaultConfig, false, () => 0.45);
    expect(first.questions).toHaveLength(60);
    for (const [module, total] of Object.entries(defaultConfig.quota)) expect(first.questions.filter(q => q.module === module)).toHaveLength(total);
    for (const q of first.questions) { progress.seen[q.id] = 1; progress.hashes[q.contentHash] = 1; }
    const second = makeExam(bank, progress, defaultConfig, true, () => 0.45);
    expect(second.questions).toHaveLength(60);
    expect(second.repeated).toBe(0);
    expect(new Set([...first.questions, ...second.questions].map(q => q.id)).size).toBe(120);
    for (const q of second.questions) progress.seen[q.id] = 2;
    expect(makeExam(bank, progress, defaultConfig).questions).toHaveLength(0);
    expect(makeExam(bank, progress, { ...defaultConfig, preset: 'Unseen Only' }, true).shortage.length).toBeGreaterThan(0);
    expect(makeExam(bank, progress, defaultConfig, true).repeated).toBeGreaterThan(0);
  });

  it('scores numeric, exact multi-select and rubric, and expires against an absolute deadline', () => {
    const state = emptyProgress();
    const numeric = bankItem('-conditional'), multiple = bankItem('-prompt-injection'), coding = bankItem('-merge-coding');
    expect(correct(numeric, { text: '0,6' })).toBe(true);
    expect(correct(numeric, { text: '60%' })).toBe(false);
    expect(correct(multiple, { selected: [...multiple.correctAnswers].reverse() })).toBe(true);
    expect(correct(multiple, { selected: multiple.correctAnswers.slice(0, 1) })).toBe(false);
    expect(correct(multiple, { selected: [...multiple.correctAnswers, 'X'] })).toBe(false);
    const session = createSession([numeric, multiple, coding], { ...defaultConfig, minutes: 1 }, state, 1000);
    state.active = session;
    openExamQuestion(state, session.id, 0, 1000);
    saveExamAnswer(state, session.id, numeric, { text: '0.6' }, 3000);
    openExamQuestion(state, session.id, 2, 3000);
    saveExamAnswer(state, session.id, coding, { text: 'some code' }, 6000);
    expect(remaining(session, 60999)).toBe(1);
    expect(remaining(session, 61000)).toBe(0);
    saveExamAnswer(state, session.id, coding, { text: 'late edit' }, 61000);
    expect(session.answers[coding.id].text).toBe('some code');
    expect(scoreExam(session).pending).toBe(1);
    expect(scoreExam(session).score).toBeCloseTo(100 / 3);
    submitExam(state, session.id, 70000);
    expect(state.exams).toHaveLength(1);
    expect(state.attempts).toHaveLength(2);
    gradeExamAnswer(state, session.id, coding, true, 70000);
    expect(state.exams[0].score).toBeCloseTo(200 / 3);
    expect(analytics(bank, state, 70000).firstCount).toBe(1);
  });

  it('schedules spaced repetition and keeps assisted, repeat and unseen metrics separate', () => {
    const q = bankItem('-conditional');
    const state = emptyProgress();
    const now = Date.now();
    const day = 86_400_000;
    recordAttempt(state, q, { text: '+0.5' }, now, 6000);
    expect(state.reviews[q.id].dueAt).toBe(now + day);
    expect(practicePool(bank, state, { ...emptyFilter, scope: 'due' }, undefined, now)).toHaveLength(0);
    expect(practicePool(bank, state, { ...emptyFilter, scope: 'due' }, undefined, now + day)[0].id).toBe(q.id);
    recordAttempt(state, q, { text: '0.6' }, now + day, 2000);
    recordAttempt(state, bankItem('-precision'), { text: '0.8' }, now + day, 2000, { assisted: true });
    const data = analytics(bank, state, now + day);
    expect([data.first, data.repeat, data.firstCount, data.repeatCount, data.streak]).toEqual([0, 1, 1, 1, 2]);
    expect(notebookExport(state, 'csv')).toContain("'+0.5");
    expect(studyPlan(state, new Date(2026, 11, 11, 12).getTime()).remaining).toBe(15);
  });
});

describe('IndexedDB storage and importing', () => {
  it('persists a session after reload and submits only once across tabs', async () => {
    const name = 'test-' + crypto.randomUUID();
    const first = createStorage(name), second = createStorage(name);
    const q = bankItem('-conditional');
    let examId = '';
    await first.update(state => {
      const session = createSession([q], defaultConfig, state, 1000);
      examId = session.id;
      state.active = session;
      openExamQuestion(state, examId, 0, 1000);
      saveExamAnswer(state, examId, q, { text: '0.6' }, 2000);
      session.flagged.push(q.id);
    });
    expect((await second.read()).progress.active?.answers[q.id].text).toBe('0.6');
    expect((await second.read()).progress.active?.flagged).toEqual([q.id]);
    await Promise.all([first.update(state => submitExam(state, examId, 3000)), second.update(state => submitExam(state, examId, 3001))]);
    const backup = await first.backup();
    expect(backup.progress.attempts).toHaveLength(1);
    expect(backup.progress.exams).toHaveLength(1);
    await first.close();
    await second.close();
  });

  it('round-trips a backup, migrates v1, and refuses bad restore without changing saved state', async () => {
    const store = createStorage('backup-' + crypto.randomUUID());
    await store.update(state => { state.bookmarks.push('bookmarked'); });
    const backup = await store.backup();
    expect(migrate({ schemaVersion: 1, bookmarks: ['old'] }).bookmarks).toEqual(['old']);
    await expect(store.restore({ ...backup, bank: [{}] })).rejects.toThrow('sai schema');
    expect((await store.read()).progress.bookmarks).toEqual(['bookmarked']);
    await store.update(state => { state.bookmarks = []; });
    await store.restore(backup);
    expect((await store.read()).progress.bookmarks).toEqual(['bookmarked']);
    await store.close();
  });

  it('recomputes fingerprints, downgrades untrusted approvals and skips repeats', () => {
    const candidate = { ...bank[0], contentHash: 'fake' };
    const first = importQuestions([candidate, null], [], []);
    expect(first.invalid).toHaveLength(1);
    expect(first.added[0].validationStatus).toBe('Pending Review');
    expect(first.added[0].contentHash).toBe(bank[0].contentHash);
    expect(importQuestions([candidate], [], first.bank).held).toHaveLength(1);
  });
});
