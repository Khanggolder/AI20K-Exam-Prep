import { useRef, useState } from 'react';
import { isAnswered, practicePool, seen, shuffledQuestion } from './engine';
import { emptyFilter, questionTypeLabels } from './model';
import type { Filter, Progress, Response } from './model';
import { markSeen, recordAttempt } from './progress';
import { difficulties, modules, tracks, types, usesRubric } from './schema';
import type { Question } from './schema';
import { QuestionView } from './QuestionView';

export type Update = (change: (state: Progress) => void) => Promise<boolean>;
const scopes = { '': 'Tất cả', unseen: 'Chưa gặp', incorrect: 'Đã trả lời sai', bookmarks: 'Đã đánh dấu', weak: 'Chủ đề yếu', due: 'Đến hạn ôn' };

export function Practice({ bank, state, update, initialScope = '' }: { bank: Question[]; state: Progress; update: Update; initialScope?: string }) {
  const [filter, setFilter] = useState<Filter>({ ...emptyFilter, scope: initialScope });
  const [current, setCurrent] = useState<{ q: Question; first: boolean; started: number; id: string }>();
  const [answer, setAnswer] = useState<Response>({});
  const [revealed, setRevealed] = useState(false);
  const [hint, setHint] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [report, setReport] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const q = current?.q;
  const approved = bank.filter(question => question.validationStatus === 'Approved');
  const topics = [...new Set(approved.filter(question => !filter.module || filter.module === question.module).map(question => question.topic))].sort();
  const subtopics = [...new Set(approved.filter(question => (!filter.module || filter.module === question.module) && (!filter.topic || filter.topic === question.topic)).map(question => question.subtopic))].sort();
  const count = practicePool(bank, state, filter).length;

  async function next() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    const pick: { value?: NonNullable<typeof current> } = {};
    const saved = await update(latest => {
      const selected = practicePool(bank, latest, filter, current?.q.id)[0];
      if (!selected) return;
      const now = Date.now();
      pick.value = { q: shuffledQuestion(selected), first: !seen(latest, selected), started: now, id: crypto.randomUUID() };
      markSeen(latest, selected, now);
    });
    setBusy(false);
    inFlight.current = false;
    if (!saved) return;
    if (!pick.value) { setMessage('Bộ lọc này đã hết câu khác. Chọn bộ lọc khác hoặc xem sổ câu sai.'); return; }
    setCurrent(pick.value);
    setAnswer({});
    setRevealed(false);
    setHint(false);
    setReporting(false);
    setReport('');
    setMessage('');
  }

  async function complete(grade?: boolean) {
    if (!current || inFlight.current) return;
    if (usesRubric(current.q) && grade === undefined) { setRevealed(true); return; }
    inFlight.current = true;
    setBusy(true);
    const response = grade === undefined ? answer : { ...answer, selfGrade: grade };
    const now = Date.now();
    const saved = await update(latest => recordAttempt(latest, current.q, response, now, now - current.started,
      { id: current.id, first: current.first, assisted: hint }));
    inFlight.current = false;
    setBusy(false);
    if (saved) {
      setAnswer(response);
      setRevealed(true);
    }
  }

  function change<K extends keyof Filter>(key: K, value: Filter[K]) {
    setFilter(old => ({ ...old, ...(key === 'module' ? { topic: '', subtopic: '' } : key === 'topic' ? { subtopic: '' } : {}), [key]: value }));
    setMessage('');
  }

  return <>
    <section className="prep-panel">
      <h2>Bộ lọc luyện tập</h2>
      <div className="prep-fields">
        <Select label="Module" value={filter.module} onChange={value => change('module', value)} options={modules} />
        <Select label="Chủ đề" value={filter.topic} onChange={value => change('topic', value)} options={topics} />
        <Select label="Chủ đề con" value={filter.subtopic} onChange={value => change('subtopic', value)} options={subtopics} />
        <Select label="Độ khó" value={filter.difficulty} onChange={value => change('difficulty', value)} options={difficulties} />
        <Select label="Lộ trình" value={filter.track} onChange={value => change('track', value)} options={tracks} />
        <Select label="Dạng câu" value={filter.type} onChange={value => change('type', value)} options={types} labels={questionTypeLabels} />
        <Select label="Nguồn câu" value={filter.scope} onChange={value => change('scope', value)} options={Object.keys(scopes).filter(Boolean)} labels={scopes} />
      </div>
      <div className="prep-actions"><button type="button" className="prep-primary" disabled={busy || !count} onClick={() => void next()}>{q ? 'Lấy câu khác' : 'Bắt đầu luyện'}</button><span className="prep-muted">{count} câu phù hợp</span></div>
      {message && <p role="status">{message}</p>}
    </section>
    {q && <section className="prep-stack">
      <div className="prep-actions prep-question-tools">
        <span>{current?.first ? 'Câu mới' : 'Câu đã gặp'}</span>
        <button type="button" aria-pressed={state.bookmarks.includes(q.id)} onClick={() => void update(latest => {
          latest.bookmarks = latest.bookmarks.includes(q.id) ? latest.bookmarks.filter(id => id !== q.id) : [...latest.bookmarks, q.id];
        })}>{state.bookmarks.includes(q.id) ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button>
        {q.hints.length > 0 && !revealed && <button type="button" onClick={() => setHint(true)} disabled={hint}>Xem gợi ý</button>}
        <button type="button" onClick={() => setReporting(!reporting)} aria-expanded={reporting}>Báo lỗi</button>
      </div>
      {hint && <aside className="prep-notice">{q.hints.map(line => <p key={line}>{line}</p>)}</aside>}
      {reporting && <form className="prep-panel" onSubmit={async event => {
        event.preventDefault();
        if (!report.trim()) return;
        if (await update(latest => latest.reports.push({ questionId: q.id, description: report.trim(), date: Date.now() }))) {
          setReporting(false);
          setReport('');
          setMessage('Đã lưu báo cáo trên thiết bị. Xuất dữ liệu báo cáo trong Cài đặt.');
        }
      }}>
        <label className="prep-text-answer">Mô tả lỗi<textarea required maxLength={2000} value={report} onChange={event => setReport(event.target.value)} /></label>
        <button type="submit">Lưu báo cáo</button>
      </form>}
      <QuestionView question={q} answer={answer} onAnswer={setAnswer} reveal={revealed} onGrade={grade => void complete(grade)} />
      {!revealed && <div className="prep-actions"><button type="button" className="prep-primary" disabled={!isAnswered(q, answer) || busy} onClick={() => void complete()}>Kiểm tra đáp án</button></div>}
    </section>}
  </>;
}

export function Select({ label, value, onChange, options, labels, emptyLabel = 'Tất cả' }: {
  label: string; value: string; onChange: (value: string) => void; options: readonly string[]; labels?: Record<string, string>; emptyLabel?: string | null;
}) {
  return <label className="prep-field">{label}
    <select value={value} onChange={event => onChange(event.target.value)}>
      {emptyLabel !== null && <option value="">{emptyLabel}</option>}
      {options.map(option => <option value={option} key={option}>{labels?.[option] ?? option}</option>)}
    </select>
  </label>;
}
