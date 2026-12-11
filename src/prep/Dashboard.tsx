import { useEffect, useMemo, useRef } from 'react';
import { analytics, dateKey, percent } from './analytics';
import type { Progress } from './model';
import { questionBankTarget } from './schema';
import type { Question } from './schema';

export function Dashboard({ bank, state, detailed, onPractice, onExam }: { bank: Question[]; state: Progress; detailed: boolean; onPractice: (scope: string) => void; onExam: () => void }) {
  const data = useMemo(() => analytics(bank, state), [bank, state]);
  const recent = data.calendar.filter(row => row.rate !== null).slice(-14);
  const today = data.calendar.find(row => row.day === dateKey(Date.now()));
  return <>
    {!detailed && <section className="prep-hero">
      <div><h2>Luyện câu mới mỗi ngày</h2>
        <p>Ôn toán, Python, dữ liệu và AI thực chiến. Theo dõi tỷ lệ đúng ngay lần đầu để chọn chủ đề cần luyện tiếp.</p>
        <div className="prep-actions">
          <button className="prep-primary" type="button" onClick={() => onPractice('unseen')}>Luyện câu mới</button>
          <button type="button" onClick={onExam}>{state.active && state.active.submittedAt === undefined ? 'Tiếp tục bài thi' : 'Thi thử'}</button>
        </div>
      </div>
      <div className="prep-hero-progress">
        <span>Ngân hàng đã duyệt · mục tiêu {questionBankTarget.toLocaleString('vi-VN')} câu</span><strong>{data.approved.toLocaleString('vi-VN')}</strong>
        <span>{data.unseen.toLocaleString('vi-VN')} câu chưa gặp · {data.seen.toLocaleString('vi-VN')} câu đã gặp</span>
        <progress max={Math.max(data.approved, 1)} value={data.seen} aria-label="Tỷ lệ câu đã gặp trong ngân hàng" />
      </div>
    </section>}
    <div className="prep-metrics">
      <Metric label="Câu mới · tỷ lệ đúng" value={percent(data.first)} detail={data.firstCount + ' lượt chấm tự động'} />
      <Metric label="Câu ôn lại · tỷ lệ đúng" value={percent(data.repeat)} detail={data.repeatCount + ' lượt chấm tự động'} />
      <Metric label="Số câu đã trả lời" value={data.answered} detail={data.correct + ' đúng · ' + data.incorrect + ' sai theo lượt'} />
      <Metric label="Chuỗi ngày học" value={data.streak + ' ngày'} detail={(today?.count ?? 0) + ' câu hôm nay'} />
    </div>
    <div className="prep-grid">
      <section className="prep-panel"><h2>Lịch sử học</h2>
        <div className="prep-heatmap" aria-label="Số câu đã trả lời trong 84 ngày">
          {data.calendar.map(row => <div tabIndex={row.count ? 0 : undefined} key={row.day} data-activity={row.count ? Math.min(4, Math.ceil(row.count / 10)) : 0}
            title={row.day + ' · ' + row.count + ' câu'} aria-label={row.day + ', ' + row.count + ' câu'} />)}
        </div>
        <p className="prep-muted">{data.calendar[0]?.day} → {data.calendar.at(-1)?.day}</p>
      </section>
      <section className="prep-panel"><h2>Nên ôn tiếp</h2>
        {data.weak.length ? <ul>{data.weak.slice(0, 5).map(row => <li key={row.key}>{row.key.replace('/', ' · ')} · {percent(row.accuracy)}</li>)}</ul>
          : <p className="prep-muted">Trả lời câu mới để hệ thống gợi ý chủ đề cần củng cố.</p>}
        <div className="prep-actions">
          {data.weak.length > 0 && <button type="button" onClick={() => onPractice('weak')}>Luyện chủ đề yếu</button>}
          <button type="button" disabled={!data.due} onClick={() => onPractice('due')}>{data.due} câu đến hạn ôn</button>
        </div>
      </section>
    </div>
    {detailed && <>
      <div className="prep-metrics">
        <Metric label="Ngân hàng Approved" value={data.approved} detail={bank.length + ' bản ghi · ' + data.unseen + ' câu chưa gặp đã duyệt'} />
        <Metric label="Tỷ lệ đúng tổng thể" value={percent(data.overall)} detail={data.attempts + ' lượt làm'} />
        <Metric label="Điểm thi trung bình" value={percent(data.examAverage)} detail={'Cao nhất ' + percent(data.examBest)} />
        <Metric label="Thời gian học ghi nhận" value={Math.round(data.time / 60_000) + ' phút'} detail={'Mỗi lượt ' + (data.averageTime === null ? '—' : Math.round(data.averageTime / 1000) + ' giây')} />
      </div>
      <div className="prep-grid">
        <section className="prep-panel"><h2>Năng lực theo module</h2><Radar values={data.module} /><Bars rows={data.module} /></section>
        <section className="prep-panel"><h2>Learning curve</h2>
          {recent.length ? <div className="prep-curve" aria-label="Độ chính xác câu mới theo ngày">{recent.map(row => <div key={row.day} title={row.day + ' · ' + percent(row.rate)}><i style={{ height: Math.max((row.rate ?? 0) * 100, 2) + '%' }} /><span>{row.day.slice(5)}</span></div>)}</div>
            : <p className="prep-muted">Chưa có kết quả câu mới đã chấm.</p>}
          <h3>Tiến độ lộ trình nội bộ</h3><Bars rows={data.track} />
        </section>
        <section className="prep-panel"><h2>Theo chủ đề</h2><Bars rows={data.topic} /></section>
        <section className="prep-panel"><h2>Theo độ khó</h2><Bars rows={data.difficulty} />
          <h3>Chủ đề thành thạo</h3>{data.mastered.length ? <Bars rows={data.mastered} /> : <p className="prep-muted">Cần ít nhất 3 câu mới và ≥85% đúng trong một chủ đề.</p>}
        </section>
      </div>
      <p className="prep-muted">Chỉ số năng lực tính từ câu mới chấm tự động, bỏ lượt dùng gợi ý và tự chấm. Tiến độ là đánh giá luyện tập nội bộ.</p>
    </>}
  </>;
}

function Metric({ value, label, detail }: { value: string | number; label: string; detail: string }) {
  return <article className="prep-panel prep-metric"><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}
type Row = { key: string; total: number; accuracy: number };
function Bars({ rows }: { rows: Row[] }) {
  if (!rows.length) return <p className="prep-muted">Chưa đủ dữ liệu.</p>;
  return <div className="prep-bars">{rows.map(row => <div key={row.key}><span>{row.key.replace('/', ' · ')}</span><progress value={row.accuracy} max={1} aria-label={row.key} /><small>{percent(row.accuracy)} · {row.total} câu</small></div>)}</div>;
}

function Radar({ values }: { values: Row[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const width = 300, height = 225;
    const scale = window.devicePixelRatio || 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.scale(scale, scale);
    ctx.font = '600 12px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labels = ['A', 'B', 'C', 'D'];
    const point = (index: number, value: number) => {
      const angle = index * Math.PI / 2 - Math.PI / 2;
      return [150 + Math.cos(angle) * value * 78, 112 + Math.sin(angle) * value * 78] as const;
    };
    const polygon = (radii: number[]) => {
      ctx.beginPath();
      labels.forEach((_, index) => {
        const [x, y] = point(index, radii[index]);
        if (index) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      ctx.closePath();
    };
    ctx.strokeStyle = '#8494ac';
    for (const tick of [0.25, 0.5, 0.75, 1]) { polygon(labels.map(() => tick)); ctx.stroke(); }
    ctx.fillStyle = '#5482db';
    labels.forEach((label, index) => ctx.fillText(label, ...point(index, 1.23)));
    if (values.length) {
      polygon(labels.map(label => values.find(row => row.key === label)?.accuracy ?? 0));
      ctx.fillStyle = '#5081ed66';
      ctx.strokeStyle = '#5081ed';
      ctx.fill();
      ctx.stroke();
    }
  }, [values]);
  return <canvas className="prep-radar" ref={ref} role="img" aria-label="Radar năng lực các module A, B, C, D; chi tiết ở danh sách phía dưới" />;
}
