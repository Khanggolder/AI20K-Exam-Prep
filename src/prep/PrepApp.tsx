import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dashboard } from './Dashboard';
import { DisclaimerFooter, PrepDisclaimer } from './Disclaimer';
import { Bank, Generator, Notebook, StudyPlan } from './Pages';
import { MockExam } from './MockExam';
import { Practice } from './Practice';
import { Settings } from './Settings';
import { seed } from './seed';
import { deduplicate, pairKey } from './dedup';
import { submitExam } from './progress';
import { storage } from './storage';
import type { Progress } from './model';
import type { Draft } from './schema';
import './prep.css';

const published = Object.values(import.meta.glob('./published/*.json', { eager: true, import: 'default' }) as Record<string, { questions: Draft[]; distinct?: [string, string][] }>);
const distinct = new Set(published.flatMap(file => file.distinct ?? []).map(([a, b]) => pairKey(a, b)));
const approved = deduplicate([...seed, ...published.flatMap(file => file.questions)].filter(q => q.validationStatus === 'Approved'), { distinct }).independent;

const tabs = ['Tổng quan', 'Luyện tập', 'Thi thử', 'Ngân hàng', 'AI Generator', 'Sổ câu sai', 'Kế hoạch', 'Phân tích', 'Cài đặt'] as const;
type Page = typeof tabs[number];
const hashes = ['overview', 'practice', 'exam', 'bank', 'generator', 'notebook', 'plan', 'analytics', 'settings'];
const pageFromUrl = () => tabs[hashes.indexOf(window.location.hash.slice(1))] ?? tabs[0];

export default function PrepApp({ onLegacy }: { onLegacy: () => void }) {
  const [page, setPage] = useState<Page>(pageFromUrl);
  const [scope, setScope] = useState('');
  const [data, setData] = useState<Awaited<ReturnType<typeof storage.read>>>();
  const [error, setError] = useState('');
  const bank = useMemo(() => [...approved, ...(data?.bank ?? []).filter(q => !approved.some(question => question.id === q.id || question.contentHash === q.contentHash))], [data?.bank]);

  const load = useCallback(async () => {
    try { setData(await storage.read()); setError(''); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'IndexedDB không khả dụng.'); }
  }, []);
  const update = useCallback(async (change: (state: Progress) => void) => {
    try {
      setData(await storage.update(change));
      setError('');
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không lưu được thay đổi trên thiết bị.');
      return false;
    }
  }, []);

  useEffect(() => {
    void load();
    const onHash = () => setPage(pageFromUrl());
    const onVisible = () => { if (!document.hidden) void load(); };
    window.addEventListener('hashchange', onHash);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  useEffect(() => {
    const active = data?.progress.active;
    if (!active || active.submittedAt !== undefined) return;
    const end = () => { void update(state => submitExam(state, active.id, Date.now())); };
    if (active.deadline <= Date.now()) { end(); return; }
    const timer = window.setTimeout(end, active.deadline - Date.now());
    return () => window.clearTimeout(timer);
  }, [data?.progress.active?.id, data?.progress.active?.submittedAt, data?.progress.active?.deadline, update, data?.progress.active]);

  function navigate(next: Page) {
    setPage(next);
    window.history.replaceState(null, '', '#' + hashes[tabs.indexOf(next)]);
    window.scrollTo(0, 0);
  }
  function practice(next: string) { setScope(next); navigate('Luyện tập'); }
  const state = data?.progress;
  const reserved = useMemo(() => new Set(state?.active && state.active.submittedAt === undefined ? state.active.questions.map(q => q.id) : []), [state?.active]);
  const available = useMemo(() => reserved.size ? bank.filter(q => !reserved.has(q.id)) : bank, [bank, reserved]);
  return <div className="prep-shell" data-theme={state?.preferences.theme ?? 'system'}>
    <aside className="prep-side">
      <button className="prep-brand" type="button" onClick={() => navigate('Tổng quan')}><span>AI</span><span>AI20K<small>Exam Preparation</small></span></button>
      <nav aria-label="Điều hướng AI20K">{tabs.map((tab, index) => <button key={tab} type="button" aria-current={tab === page ? 'page' : undefined}
        onClick={() => { if (tab === 'Luyện tập') setScope(''); navigate(tab); }}><span aria-hidden="true">{['◫', '◈', '◷', '▤', '✧', '▣', '▦', '▥', '⚙'][index]}</span>{tab}</button>)}</nav>
      <button type="button" className="prep-legacy-link" onClick={onLegacy}>Bộ đề AI-TEST gốc ↗</button>
    </aside>
    <main className="prep-main">
      <header className="prep-header"><div><p>AI20K Exam Preparation</p><h1>{page}</h1></div><span className="prep-local">Dữ liệu trên thiết bị</span></header>
      {page === 'Tổng quan' && <PrepDisclaimer />}
      {page === 'Thi thử' && <PrepDisclaimer compact />}
      {error && <p className="prep-notice" role="alert">{error}{!state && <button type="button" onClick={() => void load()}>Thử lại</button>}</p>}
      {!state && !error && <p role="status">Đang tải tiến độ…</p>}
      {state && <>
        {(page === 'Tổng quan' || page === 'Phân tích') && <Dashboard bank={bank} state={state} detailed={page === 'Phân tích'} onPractice={practice} onExam={() => navigate('Thi thử')} />}
        {page === 'Luyện tập' && <Practice key={scope} initialScope={scope} bank={available} state={state} update={update} />}
        {page === 'Thi thử' && <MockExam bank={bank} state={state} update={update} />}
        {page === 'Ngân hàng' && <Bank bank={available} update={update} />}
        {page === 'AI Generator' && <Generator state={state} />}
        {page === 'Sổ câu sai' && <Notebook state={state} update={update} />}
        {page === 'Kế hoạch' && <StudyPlan key={state.preferences.examDate + state.preferences.track} state={state} update={update} />}
        {page === 'Cài đặt' && <Settings approved={approved} state={state} update={update} refresh={setData} />}
      </>}
      <DisclaimerFooter />
    </main>
  </div>;
}
