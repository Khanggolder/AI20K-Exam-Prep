import { normalize, numberAnswer, schemaErrors } from './schema.ts';
import type { Draft } from './schema.ts';

const precedence: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 3 };
const operations: Record<string, (a: number, b: number) => number> = {
  '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b,
  '/': (a, b) => a / b, '%': (a, b) => a % b, '^': (a, b) => a ** b
};

export function arithmetic(expression: string) {
  if (expression.length > 300) throw new Error('Biểu thức quá dài');
  const source = expression.replace(/\s+/g, '');
  const tokens = source.match(/\d+(?:\.\d+)?|[()+*/%^-]/g) ?? [];
  if (!tokens.length || tokens.join('') !== source) throw new Error('Ký hiệu số học không hợp lệ');
  let index = 0;
  const parse = (minimum: number): number => {
    const token = tokens[index++];
    let value: number;
    if (token === '(') {
      value = parse(0);
      if (tokens[index++] !== ')') throw new Error('Thiếu dấu đóng ngoặc');
    } else if (token === '-' || token === '+') {
      value = (token === '-' ? -1 : 1) * parse(3);
    } else if (token && /^\d/u.test(token)) {
      value = Number(token);
    } else {
      throw new Error('Thiếu toán hạng');
    }
    while (index < tokens.length) {
      const op = tokens[index];
      const priority = Object.hasOwn(precedence, op) ? precedence[op] : 0;
      if (!priority || priority < minimum) break;
      index++;
      value = operations[op](value, parse(priority + (op === '^' ? 0 : 1)));
    }
    return value;
  };
  const result = parse(0);
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Kết quả số học không hợp lệ');
  return result;
}

export function quality(draft: Draft) {
  const errors = schemaErrors(draft);
  const warnings: string[] = [];
  const verified: string[] = [];
  if (errors.length) return { errors, warnings, verified };

  const explanations = draft.options.map(option => normalize(draft.optionExplanations[option.key]));
  if (new Set(explanations).size < explanations.length) warnings.push('Giải thích lựa chọn lặp lại');
  for (const option of draft.options) {
    const note = normalize(draft.optionExplanations[option.key]);
    const saysCorrect = /^(?:đúng|correct)\s*[.:—-]/iu.test(note);
    const saysIncorrect = /^(?:sai|incorrect)\s*[.:—-]/iu.test(note);
    if ((saysCorrect && !draft.correctAnswers.includes(option.key)) || (saysIncorrect && draft.correctAnswers.includes(option.key))) errors.push('Giải thích mâu thuẫn ở lựa chọn ' + option.key);
  }
  if (/^(?:which (?:is|are) (?:best|better)|(?:nào|gì) là tốt nhất)[? .]*$/iu.test(draft.question.trim())) warnings.push('Thiếu bối cảnh hoặc tiêu chí lựa chọn');
  if (draft.source.external) warnings.push('Đối chiếu nguồn và vị trí trích dẫn khi duyệt');
  if (draft.options.some(option => /all of the above|none of the above|tất cả (?:các )?(?:ý|phương án) trên/iu.test(option.text))) warnings.push('Kiểm tra lựa chọn phụ thuộc cấu trúc');
  if (draft.questionType === 'coding') warnings.push('Chạy test mẫu và test ẩn trong môi trường cách ly trước khi duyệt');
  if (draft.check?.kind === 'arithmetic') {
    try {
      const calculated = arithmetic(draft.check.expression);
      const expected = draft.correctAnswers.map(answer => numberAnswer(draft.options.find(o => o.key === answer)?.text ?? answer));
      if (expected.length !== 1 || !Number.isFinite(expected[0]) || Math.abs(calculated - expected[0]) > (draft.tolerance ?? 0.000001)) errors.push('Đáp án không khớp phép tính');
      else verified.push('arithmetic');
    } catch {
      errors.push('Biểu thức kiểm chứng không hợp lệ');
    }
  }
  if (draft.check?.kind === 'python-output' && (!draft.codeSnippet || draft.check.language !== 'python')) errors.push('Thiếu đoạn Python để kiểm chứng');
  if (draft.check?.kind === 'sql-fixture' && (!draft.check.query?.trim() || !Array.isArray(draft.check.rows))) errors.push('Thiếu SQL hoặc dữ liệu kết quả dự kiến');
  return { errors, warnings, verified };
}
