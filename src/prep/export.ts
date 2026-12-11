import { textResponse } from './engine.ts';
import type { Progress } from './model.ts';

export function notebook(state: Progress) {
  return Object.values(state.errors).sort((a, b) => b.lastWrong - a.lastWrong).map(row => {
    const q = row.question;
    return {
      id: q.id, module: q.module, topic: q.topic, question: q.question, answer: textResponse(q, row.response),
      correctAnswer: q.correctAnswers.length ? q.correctAnswers.map(key => q.options.find(o => o.key === key)?.text ?? key).join(' · ') : (q.coding?.referenceSolution ?? q.explanation),
      explanation: q.explanation, timesWrong: row.attempts, lastWrong: new Date(row.lastWrong).toISOString(),
      understood: state.reviews[q.id]?.understood ?? false, reviewAt: state.reviews[q.id] ? new Date(state.reviews[q.id].dueAt).toISOString() : ''
    };
  });
}

export function notebookExport(state: Progress, format: 'md' | 'json' | 'csv') {
  const rows = notebook(state);
  if (format === 'json') return JSON.stringify(rows, null, 2);
  if (format === 'csv') {
    const columns = ['id', 'module', 'topic', 'question', 'answer', 'correctAnswer', 'explanation', 'timesWrong', 'lastWrong', 'understood', 'reviewAt'] as const;
    const quote = (value: string) => '"' + (/^[=+\-@]/u.test(value.trimStart()) || value.charCodeAt(0) < 32 ? "'" : '') + value.replace(/"/g, '""') + '"';
    return '\uFEFF' + [columns.join(','), ...rows.map(row => columns.map(key => quote(String(row[key]))).join(','))].join('\r\n');
  }
  return '# Sổ tay câu sai AI20K\n\n' + rows.map(row => [
    '## ' + row.topic + ' · ' + row.id, row.question, '**Đã chọn** ' + row.answer, '**Đáp án** ' + row.correctAnswer,
    row.explanation, 'Sai ' + row.timesWrong + ' lần · ' + (row.understood ? 'Đã hiểu' : 'Đang ôn'),
    'Sai gần nhất: ' + row.lastWrong + ' · Ôn lại: ' + row.reviewAt
  ].join('\n\n')).join('\n\n');
}

export function download(name: string, contents: string, type: string) {
  const href = URL.createObjectURL(new Blob([contents], { type }));
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
