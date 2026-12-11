# AI20K Exam Preparation System

Mô phỏng ôn tập cộng đồng, độc lập với VinUniversity. Bản nền là `HungBil/AI-TEST` tại `5a677168` vì workspace ban đầu trống.

| Giai đoạn | Kết quả cần kiểm tra | Trạng thái |
|---|---|---|
| 1. Audit | Kiểm kê 1.560 bản ghi Legacy/Crown, lập danh sách trùng và lỗi, kiểm tra vỏ mã hóa của Final Review | Hoàn thành trong phạm vi dữ liệu truy cập được |
| 2. Schema và chống trùng | Schema 11 dạng câu, exact/template, near/intent, embeddings tùy chọn, các ngưỡng có thể cấu hình | Hoàn thành |
| 3. Exam và Practice | Đề 60 câu ưu tiên câu mới, xử lý thiếu quota, chấm tự động và rubric, lọc luyện tập | Hoàn thành |
| 4. Lưu tiến độ | IndexedDB, deadline, lịch sử, backup/import/restore và cache offline cho bản production | Hoàn thành |
| 5. Generator và QA | CLI Gemini/OpenAI/Ollama/mock, batch/checkpoint, giá và token, kiểm tra SQL/số học, cổng duyệt | Đã triển khai và xác minh với mock, fixture. Còn kiểm thử cloud/Docker trực tiếp |
| 6. Ngân hàng | 1.118 câu tự biên soạn đã duyệt biên tập và thống kê theo nhóm | Còn 1.882 câu cần biên soạn, kiểm chứng và duyệt |
| 7. Học thích ứng | Dashboard, sổ câu sai, Spaced Repetition, theo dõi câu mới, kế hoạch cá nhân | Hoàn thành |
| 8. Kiểm thử và UI | Build, lint, test, chạy Chrome ở đường dẫn dạng Pages, refresh, dark mode và offline | Hoàn thành |

Xem [AUDIT.md](AUDIT.md) để đọc số liệu và giới hạn đánh giá. [Hướng dẫn ngân hàng](docs/AI20K_BANK.md) ghi quy trình tiếp tục mở rộng theo batch và duyệt trước khi xuất bản. Biên tập hiện tại chưa thay cho vòng xác minh độc lập của chuyên gia.
