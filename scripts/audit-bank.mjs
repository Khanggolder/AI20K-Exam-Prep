import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { legacyDraft } from '../src/prep/legacy.ts';
import { deduplicate, pairKey, thresholds } from '../src/prep/dedup.ts';
import { quality } from '../src/prep/quality.ts';
import { seed } from '../src/prep/seed.ts';

const root = new URL('../', import.meta.url);
const { values } = parseArgs({ options: {
  jaccard: { type: 'string' }, fuzzy: { type: 'string' }, cosine: { type: 'string' },
  embeddings: { type: 'string' }, report: { type: 'string' }
} });
const config = {};
for (const key of Object.keys(thresholds)) {
  if (values[key] === undefined) continue;
  const number = Number(values[key]);
  if (!Number.isFinite(number) || number <= 0 || number > 1) throw new Error('Invalid threshold ' + key);
  config[key] = number;
}
if (values.embeddings) config.embeddings = new Map(Object.entries(JSON.parse(await readFile(values.embeddings, 'utf8'))));
const collections = {};
const combined = [];
for (const [collection, folder, prefix] of [['legacy', 'exams', 'exam-'], ['crown', 'new-exams', 'new-']]) {
  const directory = new URL('src/data/' + folder + '/', root);
  const files = (await readdir(directory)).filter(file => file.startsWith(prefix) && file.endsWith('.json')).sort();
  const questions = [];
  for (const file of files) {
    const exam = JSON.parse(await readFile(new URL(file, directory), 'utf8'));
    questions.push(...exam.questions.map(q => legacyDraft(exam, q)));
  }
  combined.push(...questions);
  collections[collection] = { exams: files.length, ...summary(deduplicate(questions, config)) };
}
function summary({ total, independent, invalid, counts, removed, reviewCount }) {
  return { total, independent: independent.length, invalid: invalid.length, counts, removed, reviewCount };
}
const original = deduplicate(combined, config);
const published = new URL('src/prep/published/', root);
const files = await readdir(published).catch(error => { if (error.code === 'ENOENT') return []; throw error; });
const publishedData = await Promise.all(files.filter(file => file.endsWith('.json')).sort().map(async file => JSON.parse(await readFile(new URL(file, published), 'utf8'))));
const distinct = new Set(publishedData.flatMap(file => file.distinct ?? []).map(([a, b]) => pairKey(a, b)));
const output = deduplicate([...seed, ...publishedData.flatMap(file => file.questions)].filter(q => q.validationStatus === 'Approved'), { ...config, distinct });
const qa = combined.map(q => ({ id: q.id, ...quality(q) })).filter(q => q.errors.length || q.warnings.length);
const report = {
  collections, original: summary(original), approved: summary(output),
  approvedModules: Object.fromEntries(['A', 'B', 'C', 'D'].map(module => [module, output.independent.filter(q => q.module === module).length])),
  originalDetails: { matches: original.matches, invalid: original.invalid, qa },
  approvedDetails: { matches: output.matches, invalid: output.invalid },
  encryptedFinal: { status: 'excluded', reportedQuestions: 850, source: 'docs/FINAL_REVIEW_HANDOFF.md' },
  embeddings: Boolean(config.embeddings)
};
if (values.report) await writeFile(values.report, JSON.stringify(report, null, 2));
else {
  const folder = new URL('.study-cache/', root);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('bank-audit.json', folder), JSON.stringify(report, null, 2));
}
const { originalDetails: _originalDetails, approvedDetails: _approvedDetails, ...totals } = report;
console.log(JSON.stringify(totals, null, 2));
