import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const sqlChild = new URL('./verify-sql-fixture.mjs', import.meta.url);

export function checkSql(q) {
  const check = q.check;
  if (check?.kind !== 'sql-fixture') return false;
  const result = spawnSync(process.execPath, [fileURLToPath(sqlChild)], {
    input: JSON.stringify(check), encoding: 'utf8', timeout: 4000, maxBuffer: 64 * 1024, windowsHide: true
  });
  return result.status === 0;
}

const harness = [
  'import contextlib, io, json, sys',
  'p = json.load(sys.stdin)',
  'namespace = {"__name__": "__ai20k__"}',
  'output = io.StringIO()',
  'with contextlib.redirect_stdout(output):',
  '    exec(compile(p["code"], "<candidate>", "exec"), namespace)',
  'if p["cases"] is None:',
  '    print(json.dumps(output.getvalue().strip(), ensure_ascii=False))',
  'else:',
  '    fn = namespace[p["entry"]]',
  '    results = []',
  '    for case in p["cases"]:',
  '        args = json.loads(case["input"])',
  '        if not isinstance(args, list):',
  '            raise ValueError("Test input must be a JSON array of arguments")',
  '        with contextlib.redirect_stdout(output):',
  '            result = fn(*args)',
  '        results.append(result == json.loads(case["output"]))',
  '    print(json.dumps(results))'
].join('\n');

export function checkPython(q, image) {
  if (!/^[\w./:@-]+$/u.test(image) || image.startsWith('-')) throw new Error('Tên image Docker không hợp lệ.');
  const coding = q.questionType === 'coding' ? q.coding : null;
  const code = coding?.referenceSolution ?? q.codeSnippet;
  const entry = coding ? code.match(/^def ([A-Za-z_]\w*)\(/mu)?.[1] : null;
  const cases = coding ? [...coding.samples, ...coding.hiddenTests] : null;
  if (!code || (cases && !entry)) return false;
  const name = 'ai20k-qa-' + randomUUID();
  const args = ['run', '--pull=never', '--rm', '-i', '--name', name, '--network=none',
    '--memory=128m', '--cpus=0.5', '--pids-limit=16', '--read-only', '--cap-drop=ALL', '--security-opt=no-new-privileges',
    '--user=65534:65534', image, 'python', '-I', '-B', '-c', harness];
  const result = spawnSync('docker', args, {
    input: JSON.stringify({ code, entry, cases }), encoding: 'utf8', timeout: 5000, maxBuffer: 64 * 1024, windowsHide: true
  });
  if (result.error) {
    spawnSync('docker', ['rm', '-f', name], { timeout: 3000, stdio: 'ignore', windowsHide: true });
    throw new Error('Docker không chạy được kiểm chứng hoặc đã hết thời gian.');
  }
  if (result.status !== 0) throw new Error('Kiểm chứng Python thất bại. Kiểm tra image local, Docker và mã nguồn trong bản ghi.');
  let actual;
  try { actual = JSON.parse(result.stdout); } catch { return false; }
  if (cases) return Array.isArray(actual) && actual.length === cases.length && actual.every(item => item === true);
  const expected = q.correctAnswers.map(key => q.options.find(option => option.key === key)?.text ?? key);
  return typeof actual === 'string' && expected.some(value => value.trim() === actual);
}
