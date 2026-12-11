import { useState } from 'react';
import { percent, studyPlan } from './analytics';
import { matchesSearch } from './engine';
import { download, notebook, notebookExport } from './export';
import { questionTypeLabels } from './model';
import type { Preferences, Progress } from './model';
import { Select } from './Practice';
import type { Update } from './Practice';
import { markSeen, setUnderstood } from './progress';
import { QuestionView } from './QuestionView';
import { difficulties, modules, questionBankTarget, statuses, tracks, types } from './schema';
import type { Question, Track } from './schema';

export function Bank({ bank, update }: { bank: Question[]; update: Update }) {
  const [query, setQuery] = useState('');
  const [module, setModule] = useState('');
  const [status, setStatus] = useState('Approved');
  const [limit, setLimit] = useState(30);
  const [selected, setSelected] = useState<Question>();
  const filtered = bank.filter(q => (!module || q.module === module) && (!status || q.validationStatus === status) && matchesSearch(q, query));
  return <section className="prep-stack">
    <div className="prep-panel">
      <div className="prep-fields">
        <label className="prep-field">Tìm câu hỏi<input type="search" value={query} onChange={event => { setQuery(event.target.value); setLimit(30); }} placeholder="Ví dụ, data leakage" /></label>
        <Select label="Module" value={module} onChange={value => { setModule(value); setLimit(30); }} options={modules} />
        <Select label="Trạng thái" value={status} onChange={value => { setStatus(value); setLimit(30); }} options={statuses} />
      </div>
      <div className="prep-actions"><span className="prep-muted">{filtered.length} câu phù hợp · {bank.filter(q => q.validationStatus === 'Approved').length} câu độc lập đã duyệt</span>
        <button type="button" onClick={() => download('ai20k-question-bank.json', JSON.stringify({ schemaVersion: 1, questions: filtered }, null, 2), 'application/json')}>Xuất kết quả JSON</button></div>
      <div className="prep-list">
        {filtered.slice(0, limit).map(q => <button type="button" key={q.id} onClick={() => { setSelected(q); void update(latest => markSeen(latest, q, Date.now())); }}>
          <strong>{q.question}</strong><span>{q.module} · {q.topic} · {q.difficulty} · {q.validationStatus}</span>
        </button>)}
      </div>
      {filtered.length > limit && <button type="button" onClick={() => setLimit(limit + 30)}>Xem thêm</button>}
    </div>
    {selected && <div className="prep-stack"><div className="prep-actions"><b>Chi tiết câu hỏi</b>
      <button type="button" onClick={() => setSelected(undefined)}>Đóng</button>
    </div><QuestionView question={selected} reveal />
      <p className="prep-muted">{selected.source.name} · {selected.validationStatus}{selected.review ? ' · ' + selected.review.reviewer : ''}</p>
    </div>}
  </section>;
}

export function Notebook({ state, update }: { state: Progress; update: Update }) {
  const rows = notebook(state);
  return <section className="prep-panel prep-stack">
    <div className="prep-actions"><b>{rows.length} câu sai đã ghi nhận</b>
      {(['md', 'json', 'csv'] as const).map(format => <button key={format} type="button"
        onClick={() => download('ai20k-error-notebook.' + format, notebookExport(state, format), format === 'json' ? 'application/json' : 'text/plain;charset=utf-8')}>Xuất {format === 'md' ? 'Markdown' : format.toUpperCase()}</button>)}
    </div>
    {!rows.length && <p className="prep-muted">Câu trả lời sai sẽ xuất hiện sau khi chấm.</p>}
    {rows.map(row => <details key={row.id} className="prep-notebook-row">
      <summary>{row.question}<small>{row.module} · {row.topic} · {row.timesWrong} lần sai · {row.understood ? 'Đã hiểu' : 'Đang ôn'}</small></summary>
      <div><p><b>Đã trả lời</b> {row.answer}</p><p><b>Đáp án</b> {row.correctAnswer}</p>
        <p>{row.explanation}</p><p className="prep-muted">Sai gần nhất {new Date(row.lastWrong).toLocaleString('vi-VN')} · Ôn lại {row.reviewAt ? new Date(row.reviewAt).toLocaleDateString('vi-VN') : '—'}</p>
        <button type="button" onClick={() => void update(latest => setUnderstood(latest, row.id, !row.understood, Date.now()))}>{row.understood ? 'Đánh dấu cần ôn lại' : 'Đánh dấu đã hiểu'}</button>
      </div>
    </details>)}
  </section>;
}

export function StudyPlan({ state, update }: { state: Progress; update: Update }) {
  const [draft, setDraft] = useState(state.preferences);
  const [message, setMessage] = useState('');
  const { remaining, schedule, firstRate } = studyPlan(state);
  const change = (values: Partial<Preferences>) => { setDraft(current => ({ ...current, ...values })); setMessage(''); };
  return <>
    <form className="prep-panel" onSubmit={async event => {
      event.preventDefault();
      if (await update(latest => { latest.preferences = { ...latest.preferences, ...draft, theme: latest.preferences.theme }; })) setMessage('Đã cập nhật kế hoạch.');
    }}>
      <h2>Mục tiêu ôn thi</h2>
      <div className="prep-fields">
        <label className="prep-field">Ngày thi<input required type="date" value={draft.examDate} onChange={event => change({ examDate: event.target.value })} /></label>
        <label className="prep-field">Giờ mỗi ngày<input required type="number" min={0.5} max={16} step={0.5} value={draft.hours} onChange={event => change({ hours: Number(event.target.value) })} /></label>
        <label className="prep-field">Câu mỗi ngày<input required type="number" min={1} max={400} value={draft.daily} onChange={event => change({ daily: Number(event.target.value) })} /></label>
        <label className="prep-field">Mục tiêu câu mới (%)<input required type="number" min={1} max={100} value={draft.accuracy} onChange={event => change({ accuracy: Number(event.target.value) })} /></label>
        <Select label="Lộ trình" options={tracks} value={draft.track} emptyLabel={null} onChange={track => change({ track: track as Track })} />
      </div>
      <div className="prep-actions"><button className="prep-primary" type="submit">Cập nhật kế hoạch</button><span role="status">{message}</span></div>
    </form>
    <section className="prep-panel"><h2>{remaining ? remaining + ' ngày trước kỳ thi' : 'Ngày thi đã đến hoặc đã qua'}</h2>
      <p>Tỷ lệ câu mới hiện tại {percent(firstRate)} · Mục tiêu {state.preferences.accuracy}% · {state.preferences.track}</p>
      {schedule.length > 0 && <div className="prep-table"><table><thead><tr><th>Ngày</th><th>Trọng tâm</th><th>Câu mới</th><th>Câu ôn</th><th>Giờ</th></tr></thead>
        <tbody>{schedule.map(row => <tr key={row.date}><td>{row.date}</td><td>{row.mock ? 'Thi thử · ' : ''}{row.focus}</td><td>{row.fresh}</td><td>{row.review}</td><td>{row.hours}</td></tr>)}</tbody></table></div>}
    </section>
  </>;
}

export function Generator({ state }: { state: Progress }) {
  const [provider, setProvider] = useState('mock');
  const [module, setModule] = useState('A');
  const [difficulty, setDifficulty] = useState('Medium');
  const [track, setTrack] = useState('Level 2 → 3');
  const [type, setType] = useState('single-choice');
  const remote = provider === 'openai' || provider === 'gemini';
  return <section className="prep-panel">
    <h2>Cấu hình đợt sinh câu hỏi</h2>
    <p>Xuất cấu hình JSON, chạy CLI tại máy cá nhân và nhập tệp kết quả ở Cài đặt. Câu sinh ra đi vào hàng chờ duyệt.</p>
    <form onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const config = { provider, module, difficulty, track, type, topic: form.get('topic'), language: form.get('language'),
        model: form.get('model'), count: Number(form.get('count')), maxTokens: Number(form.get('tokens')),
        maxCost: Number(form.get('budget')), inputPrice: Number(form.get('inputPrice')), outputPrice: Number(form.get('outputPrice')) };
      download('ai20k-generation.json', JSON.stringify(config, null, 2), 'application/json');
    }}>
      <div className="prep-fields">
        <Select label="Provider" value={provider} emptyLabel={null} onChange={setProvider} options={['mock', 'openai', 'gemini', 'ollama']} />
        <label className="prep-field">Model<input name="model" placeholder={provider === 'mock' ? 'Chế độ kiểm thử' : 'Tên model của provider'} required={provider !== 'mock'} /></label>
        <Select label="Module" value={module} emptyLabel={null} onChange={setModule} options={modules} />
        <label className="prep-field">Chủ đề<input name="topic" required placeholder="Ví dụ, Probability" /></label>
        <Select label="Lộ trình" value={track} emptyLabel={null} onChange={setTrack} options={tracks} />
        <Select label="Độ khó" value={difficulty} emptyLabel={null} onChange={setDifficulty} options={difficulties} />
        <Select label="Dạng câu" value={type} emptyLabel={null} onChange={setType} options={types} labels={questionTypeLabels} />
        <label className="prep-field">Ngôn ngữ<input name="language" required defaultValue="vi" /></label>
        <label className="prep-field">Số câu<input name="count" type="number" min={1} max={questionBankTarget} defaultValue={5} required /></label>
        <label className="prep-field">Giới hạn token toàn đợt<input name="tokens" type="number" min={1024} defaultValue={20000} required /></label>
        {remote && <>
          <label className="prep-field">Ngân sách USD<input name="budget" type="number" min="0.000001" step="any" required /></label>
          <label className="prep-field">USD / 1M input token<input name="inputPrice" type="number" min="0" step="any" required /></label>
          <label className="prep-field">USD / 1M output token<input name="outputPrice" type="number" min="0" step="any" required /></label>
        </>}
      </div>
      <div className="prep-actions"><button type="submit" className="prep-primary">Tải cấu hình JSON</button></div>
    </form>
    <pre className="prep-code"><code>npm run bank:generate -- --config ai20k-generation.json</code></pre>
    <h3>Lịch sử nhập đợt sinh</h3>
    {state.generation.length ? <ul>{state.generation.map(row => <li key={row.id}>{new Date(row.date).toLocaleDateString('vi-VN')} · {row.provider} · {row.received} câu nhập</li>)}</ul> : <p className="prep-muted">Chưa nhập đợt sinh nào.</p>}
  </section>;
}
