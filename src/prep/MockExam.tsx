import { useEffect, useState } from 'react';
import { defaultConfig, createSession, makeExam, isAnswered, presetNames, remaining, scoreExam } from './engine';
import type { ExamConfig, Preset } from './engine';
import { questionTypeLabels } from './model';
import type { ExamSession, Progress, Response } from './model';
import { gradeExamAnswer, openExamQuestion, saveExamAnswer, submitExam } from './progress';
import { difficulties, modules, tracks, types } from './schema';
import type { Difficulty, Question, QuestionType, Track } from './schema';
import type { Update } from './Practice';
import { Select } from './Practice';
import { QuestionView } from './QuestionView';

export function MockExam({ bank, state, update }: { bank: Question[]; state: Progress; update: Update }) {
  const [showSetup, setShowSetup] = useState(false);
  const [config, setConfig] = useState(defaultConfig);
  const [shortage, setShortage] = useState<ReturnType<typeof makeExam>['shortage']>([]);
  const [busy, setBusy] = useState(false);
  const active = state.active;
  const topics = [...new Set(bank.filter(q => q.validationStatus === 'Approved').map(q => q.topic))].sort();

  async function start(repeat: boolean) {
    setBusy(true);
    setShortage([]);
    const outcome: { missing?: typeof shortage; started?: boolean } = {};
    await update(latest => {
      if (latest.active && latest.active.submittedAt === undefined) throw new Error('Bạn đang có bài thi chưa nộp.');
      const selection = makeExam(bank, latest, config, repeat);
      if (selection.shortage.length) { outcome.missing = selection.shortage; return; }
      const now = Date.now();
      const session = createSession(selection.questions, config, latest, now);
      latest.active = session;
      openExamQuestion(latest, session.id, 0, now);
      outcome.started = true;
    });
    if (outcome.missing) setShortage(outcome.missing);
    if (outcome.started) setShowSetup(false);
    setBusy(false);
  }

  const change = (next: Partial<ExamConfig>) => { setConfig(previous => ({ ...previous, ...next })); setShortage([]); };
  if (active && (!showSetup || active.submittedAt === undefined)) return <ExamRun key={active.id} session={active} update={update} onSetup={() => setShowSetup(true)} />;

  return <section className="prep-panel prep-stack">
    <h2>Cấu hình bài thi</h2>
    <p className="prep-muted">Mặc định 60 câu, 90 phút, thang 100. Cấu trúc mô phỏng cộng đồng, độc lập với đề thi chính thức của VinUniversity.</p>
    {active && <button className="prep-inline" type="button" onClick={() => setShowSetup(false)}>Xem lại kết quả bài gần nhất</button>}
    <div className="prep-fields">
      <Select label="Chế độ" value={config.preset} onChange={value => change({ preset: value as Preset })} options={presetNames} emptyLabel={null} />
      <label className="prep-field">Phút<input type="number" min={1} max={360} value={config.minutes} onChange={event => change({ minutes: Number(event.target.value) })} /></label>
      <label className="prep-field">Thang điểm<input type="number" min={1} max={1000} value={config.maxScore} onChange={event => change({ maxScore: Number(event.target.value) })} /></label>
      <Select label="Lộ trình" value={config.targetTrack ?? ''} onChange={value => change({ targetTrack: (value as Track) || undefined })} options={tracks} />
      <Select label="Độ khó" value={config.difficulty ?? ''} onChange={value => change({ difficulty: (value as Difficulty) || undefined })} options={difficulties} />
      <Select label="Chủ đề" value={config.topic ?? ''} onChange={value => change({ topic: value || undefined })} options={topics} />
      <Select label="Dạng câu" value={config.questionType ?? ''} onChange={value => change({ questionType: (value as QuestionType) || undefined })} options={types} labels={questionTypeLabels} />
    </div>
    <div className="prep-fields">
      {modules.map(module => <label key={module} className="prep-field">Số câu Module {module}
        <input type="number" min={0} max={300} value={config.quota[module]} onChange={event => change({ quota: { ...config.quota, [module]: Number(event.target.value) } })} />
      </label>)}
    </div>
    <div className="prep-actions">
      <button className="prep-primary" disabled={busy} type="button" onClick={() => void start(false)}>Bắt đầu với câu mới</button>
      <button type="button" disabled={busy} onClick={() => change(defaultConfig)}>Về cấu hình mặc định</button>
    </div>
    {shortage.length > 0 && <div className="prep-notice" role="alert">
      <strong>Chưa đủ câu phù hợp cho cấu hình này.</strong>
      <ul>{shortage.map(row => <li key={row.module}>Module {row.module}: cần {row.requested}, có {row.fresh} câu mới và {row.available} câu phù hợp tổng cộng.</li>)}</ul>
      <div className="prep-actions">
        <button type="button" onClick={() => change({ quota: { ...config.quota, ...Object.fromEntries(shortage.map(row => [row.module, row.fresh])) } })}>Giảm số câu theo kho câu mới</button>
        {config.preset !== 'Unseen Only' && shortage.every(row => row.available >= row.requested) && <button type="button" disabled={busy} onClick={() => void start(true)}>Cho phép dùng lại nếu thiếu</button>}
      </div>
    </div>}
  </section>;
}

function ExamRun({ session, update, onSetup }: { session: ExamSession; update: Update; onSetup: () => void }) {
  const [now, setNow] = useState(Date.now);
  const [review, setReview] = useState<number>();
  const [confirm, setConfirm] = useState(false);
  const [local, setLocal] = useState<Record<string, Response>>({});
  const submitted = session.submittedAt !== undefined;
  const index = submitted ? review ?? 0 : session.current;
  const q = session.questions[index];
  const left = remaining(session, now);
  const result = submitted ? scoreExam(session) : null;
  const count = session.questions.filter(question => isAnswered(question, session.answers[question.id])).length;
  const go = (next: number) => submitted ? setReview(next) : void update(state => openExamQuestion(state, session.id, next, Date.now()));

  useEffect(() => {
    if (submitted) return;
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [submitted]);

  useEffect(() => {
    if (submitted || !Object.keys(local).length) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [local, submitted]);

  if (submitted && review === undefined && result) return <section className="prep-panel prep-stack">
    <div className="prep-result"><div><h2>Kết quả bài thi</h2><p className="prep-muted">{count}/{session.questions.length} câu đã trả lời{result.pending ? ' · ' + result.pending + ' câu đang chờ bạn chấm rubric' : ''}</p></div>
      <strong>{result.score.toFixed(1)} <small>/ {session.config.maxScore}</small></strong></div>
    <div className="prep-fields">{result.byModule.map(row => <div key={row.module}><b>Module {row.module}</b><p>{row.correct}/{row.total} đúng{row.pending ? ' · ' + row.pending + ' chờ chấm' : ''}</p></div>)}</div>
    <div className="prep-actions"><button className="prep-primary" type="button" onClick={() => setReview(0)}>Xem đáp án và giải thích</button><button type="button" onClick={onSetup}>Tạo bài thi khác</button></div>
  </section>;

  return <div className="prep-exam">
    <aside className="prep-panel prep-exam-map">
      {submitted ? <button type="button" onClick={() => setReview(undefined)}>← Kết quả</button> : <>
        <div className="prep-timer" aria-label="Thời gian còn lại">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
        <p className="prep-muted">{count}/{session.questions.length} câu đã trả lời · Tự lưu</p>
      </>}
      <div className="prep-map" role="group" aria-label="Điều hướng câu hỏi">
        {session.questions.map((question, i) => <button type="button" key={question.id} onClick={() => go(i)}
          aria-current={i === index ? 'step' : undefined}
          aria-label={'Câu ' + (i + 1) + (isAnswered(question, session.answers[question.id]) ? ', đã trả lời' : ', chưa trả lời') + (session.flagged.includes(question.id) ? ', đã đánh dấu' : '')}
          className={isAnswered(question, session.answers[question.id]) ? 'is-answered' : undefined}>{i + 1}{session.flagged.includes(question.id) && <sup>★</sup>}</button>)}
      </div>
    </aside>
    <section className="prep-stack">
      <div className="prep-actions prep-question-tools"><b>Câu {index + 1}/{session.questions.length}</b>
        {!submitted && <button type="button" aria-pressed={session.flagged.includes(q.id)} disabled={left === 0} onClick={() => void update(state => {
          if (state.active?.id !== session.id || state.active.submittedAt !== undefined) return;
          state.active.flagged = state.active.flagged.includes(q.id) ? state.active.flagged.filter(id => id !== q.id) : [...state.active.flagged, q.id];
        })}>{session.flagged.includes(q.id) ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button>}
      </div>
      <QuestionView key={q.id} question={q} answer={submitted ? session.answers[q.id] : local[q.id] ?? session.answers[q.id]} reveal={submitted}
        onAnswer={submitted || left === 0 ? undefined : value => {
          setLocal(previous => ({ ...previous, [q.id]: value }));
          const time = Date.now();
          void update(state => saveExamAnswer(state, session.id, q, value, time)).then(saved => {
            if (saved) setLocal(previous => {
              if (previous[q.id] !== value) return previous;
              const next = { ...previous };
              delete next[q.id];
              return next;
            });
          });
        }}
        onGrade={submitted ? grade => void update(state => gradeExamAnswer(state, session.id, q, grade, Date.now())) : undefined} />
      <div className="prep-actions">
        <button type="button" disabled={index === 0} onClick={() => go(index - 1)}>Câu trước</button>
        <button type="button" disabled={index === session.questions.length - 1} onClick={() => go(index + 1)}>Câu sau</button>
        {!submitted && <button className="prep-primary" type="button" onClick={() => setConfirm(true)}>Nộp bài</button>}
      </div>
      {!submitted && confirm && <div className="prep-notice">
        <p>Bạn còn {session.questions.length - count} câu chưa trả lời. Xác nhận kết thúc bài thi?</p>
        <div className="prep-actions"><button type="button" onClick={() => setConfirm(false)}>Làm tiếp</button>
          <button className="prep-primary" type="button" onClick={() => void update(state => submitExam(state, session.id, Date.now()))}>Xác nhận nộp</button></div>
      </div>}
    </section>
  </div>;
}
