import { spawnSync } from 'node:child_process';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const generated = new URL('../src/generated/crown-lock.ts', import.meta.url);
const previous = await readFile(generated).catch(error => {
  if (error.code === 'ENOENT') return null;
  throw error;
});
const env = { ...process.env, CROWN_PASSWORD: 'public-crown-test-fixture' };
const run = args => spawnSync(process.execPath, args, { cwd: fileURLToPath(new URL('../', import.meta.url)), env, stdio: 'inherit' });
try {
  for (const args of [
    ['scripts/generate-crown-lock.mjs'],
    ['--test', 'scripts/generate-crown-lock.test.mjs'],
    ['node_modules/vitest/vitest.mjs', 'run', 'src']
  ]) {
    const result = run(args);
    if (result.error) throw result.error;
    if (result.status !== 0) { process.exitCode = result.status || 1; break; }
  }
} finally {
  if (previous) await writeFile(generated, previous);
  else await unlink(generated).catch(error => { if (error.code !== 'ENOENT') throw error; });
}
