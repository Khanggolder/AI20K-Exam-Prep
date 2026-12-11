import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { generateRun, parseConfig } from './bank-generation.mjs';
import { provider } from './bank-providers.mjs';
import { checkSql } from './bank-verification.mjs';

test('cloud consent, API credentials and network behavior', async () => {
  const config = { topic: 'QA', provider: 'openai', model: 'some-model', maxCost: 1, inputPrice: 1, outputPrice: 1 };
  assert.throws(() => parseConfig(config, false), /allow-paid/);
  assert.throws(() => provider(parseConfig(config, true), {}), /OPENAI_API_KEY/);
  const fake = async (url, settings) => {
    assert.equal(url, 'https://api.openai.com/v1/chat/completions');
    assert.equal(settings.headers.authorization, 'Bearer MOCK_ONLY');
    assert.equal(settings.redirect, 'error');
    assert.equal(JSON.parse(settings.body).max_completion_tokens, 1234);
    return new Response(JSON.stringify({ choices: [{ message: { content: '{}' } }], usage: { prompt_tokens: 5, completion_tokens: 8 } }));
  };
  const result = await provider(parseConfig(config, true), { OPENAI_API_KEY: 'MOCK_ONLY' }, fake).complete({ prompt: 'JSON', limit: 1234 });
  assert.deepEqual(result, { text: '{}', input: 5, output: 8 });
  assert.throws(() => provider({ provider: 'ollama', model: 'local' }, { OLLAMA_HOST: 'https://example.com' }), /loopback/);
});

test('batch generation retries a transient error, caches and blocks duplicate or unapproved output', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ai20k-generator-'));
  const config = parseConfig({ topic: 'QA', count: 2, batch: 2, delayMs: 0 }, false);
  const destination = join(root, 'result.json');
  const mock = provider(config);
  let calls = 0;
  try {
    const implementation = { complete: async input => {
      calls++;
      if (calls === 1) throw Object.assign(new Error('temporary failure'), { retryable: true });
      return mock.complete(input);
    } };
    const result = await generateRun(config, implementation, root, [], { output: destination });
    assert.equal(calls, 3);
    assert.equal(result.questions.length, 1);
    assert.equal(result.questions[0].validationStatus, 'Pending Review');
    assert.equal(result.records[1].question.validationStatus, 'Rejected');
    assert.equal(result.records[1].dedup.kind, 'exact');
    assert.equal(JSON.parse(await readFile(destination, 'utf8')).provider, 'mock');
    const resumed = await generateRun(config, { complete: () => { throw new Error('cache miss'); } }, root);
    assert.deepEqual(resumed.questions, result.questions);
    assert.deepEqual(resumed.tokens, result.tokens);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('stops at the token limit and resumes with an explicitly increased budget', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ai20k-budget-'));
  try {
    const config = parseConfig({ topic: 'QA', count: 1, maxTokens: 1024 }, false);
    let calls = 0;
    const mock = provider(config);
    const implementation = { complete: async input => { calls++; return mock.complete(input); } };
    await assert.rejects(generateRun(config, implementation, root), /hạn mức/);
    assert.equal(calls, 0);
    const result = await generateRun({ ...config, maxTokens: 20000 }, implementation, root);
    assert.equal(result.questions.length, 1);
    assert.equal(calls, 2);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('verifies SQL fixture output and rejects non-SELECT requests', () => {
  assert.equal(checkSql({ check: { kind: 'sql-fixture', query: 'SELECT COUNT(value) FROM samples', rows: [[3]] } }), true);
  assert.equal(checkSql({ check: { kind: 'sql-fixture', query: 'SELECT COUNT(value) FROM samples', rows: [[4]] } }), false);
  assert.equal(checkSql({ check: { kind: 'sql-fixture', query: 'DROP TABLE samples', rows: [] } }), false);
});
