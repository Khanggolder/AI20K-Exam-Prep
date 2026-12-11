const title = 'TUYÊN BỐ MIỄN TRỪ TRÁCH NHIỆM';
const summary = 'Dự án cá nhân độc lập để tự học AI. Câu hỏi mới do AI/Codex biên soạn. Kết quả chỉ dùng để tự đánh giá khi luyện tập.';

const statements = [
  'AI20K Exam Prep là dự án cá nhân để tự học và ôn luyện kiến thức AI. Ngân hàng mới được AI/Codex biên soạn phục vụ luyện tập.',
  'Các câu mới do Codex biên soạn trong repository này không lấy từ đề thi chính thức, đề thi nội bộ hoặc đề thi bị rò rỉ của VinUniversity và Vingroup.',
  'Dự án hoạt động độc lập, không trực thuộc, không đại diện và không được VinUniversity, Vingroup hoặc chương trình AI20K xác nhận hay bảo trợ.',
  'Cấu trúc đề, tỷ trọng kiến thức, độ khó và các Level là thiết kế mô phỏng để tự học. Chúng không phản ánh hoặc cam kết trùng khớp với kỳ thi thực tế.',
  'Nội dung do AI biên soạn có thể chứa sai sót dù đã qua kiểm tra kỹ thuật và biên tập. Kết quả luyện tập không đại diện cho điểm thi chính thức, năng lực SFIA hoặc khả năng trúng tuyển.',
  'Mã nguồn kế thừa từ AI-TEST theo giấy phép MIT và giữ thông tin bản quyền của tác giả gốc. Nội dung trong Bộ đề AI-TEST gốc được phân biệt với ngân hàng mới do Codex biên soạn.'
];

export function PrepDisclaimer({ compact = false }: { compact?: boolean }) {
  return <aside className="prep-notice" aria-label="Tuyên bố miễn trừ trách nhiệm">
    {compact ? <><strong>{title}</strong><p>{summary}</p>
      <details><summary>Đọc tuyên bố đầy đủ</summary><DisclaimerList /></details></> :
      <><h2>{title}</h2><DisclaimerList /></>}
  </aside>;
}

function DisclaimerList() {
  return <ul>{statements.map(statement => <li key={statement}>{statement}</li>)}</ul>;
}

export function DisclaimerFooter() {
  return <footer className="prep-muted">{title} · {summary} Dự án hoạt động độc lập với VinUniversity, Vingroup và chương trình AI20K.</footer>;
}
