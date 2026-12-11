import { mkdir, readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { seed } from '../src/prep/seed.ts';
import { deduplicate, pairKey, stamp } from '../src/prep/dedup.ts';
import { quality } from '../src/prep/quality.ts';
import { atomicJson, generateRun, parseConfig } from './bank-generation.mjs';
import { provider } from './bank-providers.mjs';
import { checkPython, checkSql } from './bank-verification.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = async path => JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/u, ''));
const output = async (path, data) => { await mkdir(dirname(path), { recursive: true }); await atomicJson(path, data); };

async function run() {
  const command = process.argv[2];
  const { values } = parseArgs({ args: process.argv.slice(3), options: {
    config: { type: 'string' }, 'allow-paid': { type: 'boolean', default: false }, output: { type: 'string' }, against: { type: 'string', multiple: true },
    run: { type: 'string' }, approvals: { type: 'string' }, reviewer: { type: 'string' }, expert: { type: 'boolean', default: false },
    'docker-image': { type: 'string' }, help: { type: 'boolean', short: 'h' }
  } });
  if (values.help || !['generate', 'review', 'check'].includes(command)) {
    console.log('bank:generate -- --config <json> [--allow-paid] [--output <json>] [--against <json>]');
    console.log('bank:review -- --run <generation.json> --approvals <manifest.json> --reviewer <name> --output <published.json> [--docker-image <local-image>] [--expert]');
    console.log('bank:check -- [--docker-image <local-image>]');
    return;
  }
  const published = resolve(root, 'src/prep/published');
  const prior = await readdir(published).catch(error => { if (error.code === 'ENOENT') return []; throw error; });
  const target = values.output ? resolve(values.output) : undefined;
  const baseline = [...seed];
  const priorDistinct = new Set();
  for (const path of [...prior.filter(file => file.endsWith('.json')).sort().map(file => resolve(published, file)), ...(values.against ?? [])]) {
    if (resolve(path) === target) continue;
    const data = await read(path);
    const records = Array.isArray(data) ? data : data.questions;
    if (!Array.isArray(records)) throw new Error('Thiếu mảng questions trong ' + path);
    baseline.push(...records);
    for (const pair of data.distinct ?? []) priorDistinct.add(pairKey(pair[0], pair[1]));
  }
  const dedup = deduplicate(baseline, { distinct: priorDistinct });
  if (dedup.invalid.length || dedup.matches.length) throw new Error('Ngân hàng tham chiếu có lỗi schema hoặc trùng. Chạy kiểm tra trước khi tiếp tục.');

  if (command === 'generate') {
    if (!values.config) throw new Error('Thiếu --config.');
    const config = parseConfig(await read(values.config), values['allow-paid']);
    const implementation = provider(config);
    const directory = resolve(root, '.study-cache', 'generation');
    const result = await generateRun(config, implementation, directory, baseline, { distinct: priorDistinct });
    const path = target ?? resolve(directory, result.id + '-result.local.json');
    await output(path, result);
    console.log(JSON.stringify({ file: path, provider: result.provider, requested: result.requested, records: result.generated, pending: result.questions.length,
      rejected: result.records.filter(row => row.transitions.at(-1) === 'Rejected').length, tokens: result.tokens, estimatedCost: result.estimatedCost }, null, 2));
    return;
  }

  if (command === 'check') {
    let verified = 0, pending = 0;
    for (const q of baseline) {
      const { errors, verified: arithmetic } = quality(q);
      if (errors.length) throw new Error(q.id + ' · ' + errors.join(', '));
      verified += arithmetic.length;
      if (q.check?.kind === 'sql-fixture') {
        if (!checkSql(q)) throw new Error(q.id + ' · SQL không khớp kết quả fixture.');
        verified++;
      }
      if (q.check?.kind === 'python-output' || q.questionType === 'coding') {
        if (!values['docker-image']) { pending++; continue; }
        if (!checkPython(q, values['docker-image'])) throw new Error(q.id + ' · Kết quả Python không khớp.');
        verified++;
      }
    }
    console.log(JSON.stringify({ independent: dedup.independent.length, automatedChecksPassed: verified, pythonDockerNotRun: pending }, null, 2));
    return;
  }

  if (!values.run || !values.approvals || !values.reviewer?.trim() || !target) throw new Error('Review cần --run, --approvals, --reviewer và --output.');
  const run = await read(values.run);
  const manifest = await read(values.approvals);
  if (run.format !== 'ai20k-generation' || !Array.isArray(run.records) || !Array.isArray(manifest.approve) || !manifest.approve.length) throw new Error('Tệp review cần generation hợp lệ và approve không rỗng.');
  if (run.provider === 'mock') throw new Error('Fixture mock chỉ dùng để kiểm thử, không xuất bản vào ngân hàng Approved.');
  const distinct = new Set((manifest.distinct ?? []).map(pair => pairKey(pair[0], pair[1])));
  const approvals = new Set();
  const verified = [];
  for (const approval of manifest.approve) {
    const { id, notes, sourceChecked } = approval;
    if (approvals.has(id) || typeof notes !== 'string' || !notes.trim()) throw new Error('Mỗi ID duyệt phải duy nhất và có ghi chú đối chiếu.');
    approvals.add(id);
    const record = run.records.find(row => row.question?.id === id);
    if (!record || record.transitions.at(-1) !== 'Pending Review') throw new Error(id + ' chưa sẵn sàng để duyệt.');
    if (record.dedup?.disposition === 'review' && !distinct.has(pairKey(id, record.dedup.withId))) throw new Error(id + ' cần ghi cặp distinct sau khi đối chiếu trùng.');
    const q = { ...record.question, validationStatus: 'Approved', review: { reviewer: values.reviewer.trim(), date: new Date().toISOString(),
      method: values.expert ? 'expert' : 'editorial', notes: notes.trim() } };
    const { errors } = quality(q);
    if (errors.length) throw new Error(q.id + ' · ' + errors.join(', '));
    if (q.source.external && sourceChecked !== true) throw new Error(q.id + ' cần xác nhận kiểm tra nguồn.');
    if (q.check?.kind === 'sql-fixture' && !checkSql(q)) throw new Error(q.id + ' · Kết quả SQL sai.');
    if (q.check?.kind === 'python-output' || q.questionType === 'coding') {
      if (!values['docker-image']) throw new Error(q.id + ' cần --docker-image để kiểm chứng cách ly.');
      if (!checkPython(q, values['docker-image'])) throw new Error(q.id + ' · Kết quả Python sai.');
    }
    verified.push(stamp(q));
  }
  const report = deduplicate([...baseline, ...verified], { distinct: new Set([...priorDistinct, ...distinct]) });
  if (report.invalid.length || report.matches.length) throw new Error('Câu xuất bản xung đột: ' + report.matches.map(row => row.id + ' ≈ ' + row.withId + ' (' + row.kind + ')').join(', '));
  const previous = await read(target).catch(error => { if (error.code === 'ENOENT') return null; throw error; });
  if (previous) throw new Error('Đường dẫn đã tồn tại. Chọn tên tệp mới để tránh ghi đè lịch sử duyệt.');
  await output(target, { format: 'ai20k-reviewed-bank', schemaVersion: 1, distinct: manifest.distinct ?? [], questions: verified });
  console.log('Đã xuất ' + verified.length + ' câu Approved: ' + target);
}

try {
  await run();
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Không hoàn tất CLI.');
  process.exitCode = 1;
}
