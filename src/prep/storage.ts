import { emptyProgress } from './model.ts';
import type { Progress } from './model.ts';
import type { Question } from './schema.ts';
import { schemaErrors } from './schema.ts';
import { deduplicate, stamp } from './dedup.ts';
import { quality } from './quality.ts';

type Rows = { bank: Question[]; progress: Progress };
export type Backup = { format: 'ai20k-backup'; version: 2; bank: Question[]; progress: Progress };
const storeName = 'state';
const defaults = (): Rows => ({ bank: [], progress: emptyProgress() });
const object = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const finite = (value: unknown) => typeof value === 'number' && Number.isFinite(value);
const stringArray = (value: unknown) => Array.isArray(value) && value.every(item => typeof item === 'string');
const timeMap = (value: unknown) => object(value) && Object.values(value).every(finite);
const response = (value: unknown) => object(value) && (value.selected === undefined || stringArray(value.selected)) &&
  (value.text === undefined || typeof value.text === 'string') && (value.selfGrade === undefined || typeof value.selfGrade === 'boolean');

export function migrate(value: unknown): Progress {
  if (!object(value)) throw new Error('Dữ liệu tiến độ không đọc được.');
  if (value.schemaVersion !== 1 && value.schemaVersion !== 2) throw new Error('Phiên bản tiến độ chưa được hỗ trợ.');
  const result = { ...emptyProgress(), ...value, schemaVersion: 2, preferences: { ...emptyProgress().preferences, ...(object(value.preferences) ? value.preferences : {}) } } as Progress;
  if (!timeMap(result.seen) || !timeMap(result.hashes) || !Array.isArray(result.attempts) || !Array.isArray(result.exams) ||
      !stringArray(result.bookmarks) || !object(result.reviews) || !Array.isArray(result.reports) || !object(result.errors) || !Array.isArray(result.generation)) throw new Error('Dữ liệu tiến độ sai định dạng.');
  for (const row of result.attempts) {
    if (!object(row) || typeof row.id !== 'string' || typeof row.questionId !== 'string' || typeof row.topic !== 'string' || !finite(row.date) || !finite(row.timeMs) ||
      typeof row.first !== 'boolean' || !response(row.response) || ![true, false, null].includes(row.correct)) throw new Error('Lịch sử trả lời sai định dạng.');
  }
  if (result.exams.some(row => !object(row) || typeof row.id !== 'string' || !finite(row.date) || !finite(row.score) || !finite(row.maxScore) || row.maxScore <= 0)) throw new Error('Lịch sử thi sai định dạng.');
  if (Object.values(result.reviews).some(row => !object(row) || !finite(row.dueAt) || !finite(row.step) || typeof row.understood !== 'boolean') ||
      Object.values(result.errors).some(row => !object(row) || schemaErrors(row.question).length || !response(row.response) || !finite(row.lastWrong) || !finite(row.attempts))) throw new Error('Sổ ôn tập sai định dạng.');
  if (result.active) {
    const run = result.active;
    if (!object(run) || typeof run.id !== 'string' || !Array.isArray(run.questions) || !run.questions.length ||
        run.questions.some(q => schemaErrors(q).length) || !Number.isInteger(run.current) || !run.questions[run.current] ||
        !object(run.answers) || Object.values(run.answers).some(answer => !response(answer)) || !timeMap(run.opened) ||
        !stringArray(run.flagged) || !stringArray(run.newIds) || !finite(run.startedAt) || !finite(run.deadline) ||
        (run.submittedAt !== undefined && !finite(run.submittedAt)) || !object(run.config) || !finite(run.config.maxScore) || run.config.maxScore <= 0) {
      throw new Error('Phiên thi trong backup sai định dạng.');
    }
  }
  return result;
}

export function createStorage(name = 'ai20k-prep') {
  let database: Promise<IDBDatabase> | undefined;
  const open = () => database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(name, 2);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) request.result.createObjectStore(storeName);
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => { request.result.close(); database = undefined; };
      resolve(request.result);
    };
    request.onerror = () => { database = undefined; reject(request.error); };
    request.onblocked = () => { database = undefined; reject(new Error('Hãy đóng các tab AI20K khác để cập nhật bộ nhớ.')); };
  });

  async function transaction(change?: (rows: Rows) => void): Promise<Rows> {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, change ? 'readwrite' : 'readonly');
      const store = tx.objectStore(storeName);
      const progress = store.get('progress');
      const bank = store.get('bank');
      let result: Rows;
      let reason: unknown;
      bank.onsuccess = () => {
        try {
          result = { progress: progress.result ? migrate(progress.result) : defaults().progress, bank: bank.result ?? [] };
          if (change) {
            const previousBank = result.bank;
            change(result);
            store.put(result.progress, 'progress');
            if (result.bank !== previousBank) store.put(result.bank, 'bank');
          }
        } catch (error) {
          reason = error;
          tx.abort();
        }
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(reason ?? tx.error ?? new Error('Không lưu được dữ liệu.'));
    });
  }

  return {
    read: () => transaction(),
    update: (change: (state: Progress, bank: Question[]) => void) => transaction(rows => change(rows.progress, rows.bank)),
    updateBank: (change: (rows: Rows) => void) => transaction(change),
    async backup(): Promise<Backup> {
      const rows = await transaction();
      return { format: 'ai20k-backup', version: 2, ...rows };
    },
    async restore(value: unknown) {
      if (!object(value) || value.format !== 'ai20k-backup' || ![1, 2].includes(value.version as number) || !Array.isArray(value.bank)) {
        throw new Error('Chọn tệp backup của AI20K.');
      }
      const progress = migrate(value.progress);
      if (value.bank.some(q => schemaErrors(q).length)) throw new Error('Ngân hàng trong backup sai schema.');
      const bank = (value.bank as Question[]).map(q => stamp({ ...q, validationStatus: 'Pending Review', review: undefined }));
      return transaction(rows => { rows.bank = bank; rows.progress = progress; });
    },
    async close() { (await database)?.close(); database = undefined; }
  };
}

export const storage = createStorage();

export function importQuestions(raw: unknown, approved: Question[], local: Question[], trusted = false) {
  const records = Array.isArray(raw) ? raw : object(raw) && Array.isArray(raw.questions) ? raw.questions : null;
  if (!records || !records.length || records.length > 10000) throw new Error('Tệp cần chứa từ 1 đến 10.000 câu theo schema AI20K.');
  const invalid: { id: string; issues: string[] }[] = [];
  const candidates: Question[] = [];
  for (const [index, record] of records.entries()) {
    if (!object(record)) { invalid.push({ id: String(index + 1), issues: ['Câu hỏi không phải object'] }); continue; }
    const candidate = { ...record, validationStatus: trusted && record.validationStatus === 'Approved' ? 'Approved' : 'Pending Review', review: trusted ? record.review : undefined } as unknown as Question;
    const issues = quality(candidate).errors;
    if (issues.length) invalid.push({ id: candidate.id ?? String(index + 1), issues });
    else candidates.push(candidate);
  }
  const existing = new Set([...approved, ...local].map(q => q.id));
  const report = deduplicate([...approved, ...local, ...candidates]);
  // Exclude all review candidates, keeping the existing bank intact.
  const added = report.independent.filter(q => !existing.has(q.id));
  const held = report.matches.filter(match => candidates.some(q => q.id === match.id));
  return { bank: [...local, ...added], added, invalid, held };
}
