import { useRef, useState } from 'react';
import { download } from './export';
import type { Preferences, Progress } from './model';
import { Select } from './Practice';
import type { Update } from './Practice';
import type { Question } from './schema';
import { importQuestions, storage } from './storage';

export type Refresh = (rows: Awaited<ReturnType<typeof storage.read>>) => void;

export function Settings({ approved, state, update, refresh }: { approved: Question[]; state: Progress; update: Update; refresh: Refresh }) {
  const [message, setMessage] = useState('');
  const [failure, setFailure] = useState(false);
  const [pending, setPending] = useState<unknown>();
  const [busy, setBusy] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLInputElement>(null);

  async function task(action: () => Promise<string>) {
    setBusy(true);
    setFailure(false);
    setMessage('');
    try { setMessage(await action()); }
    catch (error) { setFailure(true); setMessage(error instanceof Error ? error.message : 'Không đọc hoặc lưu được dữ liệu.'); }
    finally { setBusy(false); }
  }

  async function read(file: File) {
    if (file.size > 50 * 1024 * 1024) throw new Error('Tệp lớn hơn giới hạn 50 MB.');
    return JSON.parse(await file.text()) as unknown;
  }

  return <>
    <section className="prep-panel"><h2>Giao diện</h2>
      <Select label="Chủ đề màu" value={state.preferences.theme} labels={{ system: 'Theo hệ thống', light: 'Sáng', dark: 'Tối' }}
        options={['system', 'light', 'dark']} emptyLabel={null}
        onChange={value => void update(latest => { latest.preferences.theme = value as Preferences['theme']; })} />
    </section>
    <section className="prep-panel"><h2>Dữ liệu trên thiết bị</h2>
      <p>Backup bao gồm ngân hàng đã nhập, lịch sử luyện tập, câu đánh dấu, sổ câu sai, cài đặt và bài thi đang làm. Tiến độ các bộ đề cũ vẫn lưu trong kho riêng của AI-TEST.</p>
      <div className="prep-actions">
        <button type="button" disabled={busy} onClick={() => void task(async () => {
          download('ai20k-backup.json', JSON.stringify(await storage.backup(), null, 2), 'application/json');
          return 'Đã xuất backup.';
        })}>Tải backup</button>
        <button type="button" disabled={busy} onClick={() => restoreRef.current?.click()}>Chọn backup để khôi phục</button>
        <button type="button" disabled={busy} onClick={() => importRef.current?.click()}>Nhập ngân hàng hoặc đợt sinh JSON</button>
        <button type="button" onClick={() => download('ai20k-question-reports.json', JSON.stringify(state.reports, null, 2), 'application/json')}>Xuất báo cáo câu lỗi</button>
      </div>
      <input type="file" accept=".json,application/json" ref={restoreRef} hidden onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) void task(async () => { setPending(await read(file)); return 'Đã đọc ' + file.name; });
      }} />
      <input type="file" accept=".json,application/json" ref={importRef} hidden onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        void task(async () => {
          const value = await read(file);
          const info: { message?: string } = {};
          const rows = await storage.updateBank(current => {
            // Only the CLI review route publishes approved questions. Imports in this UI stay pending.
            const result = importQuestions(value, approved, current.bank);
            current.bank = result.bank;
            if (value && typeof value === 'object' && 'format' in value && value.format === 'ai20k-generation' && 'id' in value && typeof value.id === 'string' &&
                !current.progress.generation.some(row => row.id === value.id)) {
              current.progress.generation.push({ id: value.id, date: Date.now(), provider: 'provider' in value && typeof value.provider === 'string' ? value.provider : 'CLI', received: result.added.length });
            }
            info.message = 'Đã nhập ' + result.added.length + ' câu chờ duyệt · ' + result.invalid.length + ' lỗi schema/QA · ' + result.held.length + ' trùng hoặc cần đối chiếu.';
          });
          refresh(rows);
          return info.message ?? '';
        });
      }} />
      {message && <p role={failure ? 'alert' : 'status'}>{message}</p>}
      {pending !== undefined && <div className="prep-notice">
        <p>Khôi phục sẽ thay dữ liệu AI20K hiện tại bằng nội dung backup. Hãy tải backup hiện tại trước nếu cần giữ lại.</p>
        <div className="prep-actions"><button type="button" disabled={busy} onClick={() => setPending(undefined)}>Hủy</button>
          <button type="button" disabled={busy} onClick={() => void task(async () => {
            refresh(await storage.restore(pending));
            setPending(undefined);
            return 'Đã khôi phục dữ liệu.';
          })}>Xác nhận khôi phục</button>
        </div>
      </div>}
    </section>
  </>;
}
