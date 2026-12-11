# AI20K Exam Preparation

> [!IMPORTANT]
> ### TUYÊN BỐ MIỄN TRỪ TRÁCH NHIỆM
>
> - Đây là dự án cá nhân được xây dựng để tự học và ôn luyện kiến thức AI. Ngân hàng câu hỏi mới của AI20K Exam Prep do AI/Codex biên soạn phục vụ luyện tập.
> - Các câu mới do Codex biên soạn trong repository này không lấy từ đề thi chính thức, đề thi nội bộ hoặc đề thi bị rò rỉ của VinUniversity và Vingroup. Tuyên bố về nguồn gốc này chỉ áp dụng cho ngân hàng mới.
> - Dự án hoạt động độc lập, không trực thuộc, không đại diện và không được VinUniversity, Vingroup hoặc chương trình AI20K xác nhận hay bảo trợ.
> - Cấu trúc đề, tỷ trọng kiến thức, độ khó và các Level là thiết kế mô phỏng để tự học. Chúng không phản ánh hoặc cam kết trùng khớp với kỳ thi thực tế.
> - Nội dung do AI biên soạn có thể chứa sai sót dù đã qua kiểm tra kỹ thuật và biên tập. Kết quả luyện tập không đại diện cho điểm thi chính thức, năng lực SFIA hoặc khả năng trúng tuyển.
> - Dự án kế thừa mã nguồn AI-TEST theo giấy phép MIT và giữ nguyên thông tin bản quyền của tác giả gốc. **Bộ đề AI-TEST gốc** được phân biệt với ngân hàng câu hỏi mới do Codex biên soạn.

> [!IMPORTANT]
> ### DISCLAIMER
>
> - This is a personal project built for self-study and AI practice. AI/Codex authored the new AI20K Exam Prep question bank for practice.
> - The new questions authored by Codex in this repository are not drawn from official, internal, or leaked VinUniversity or Vingroup examinations. This statement applies only to the new question bank.
> - This independent project is not affiliated with, representative of, endorsed by, or sponsored by VinUniversity, Vingroup, or the AI20K program.
> - The exam format, topic weights, difficulties, and learning levels are practice simulations. They do not represent or guarantee a match with the actual examination.
> - AI-authored material may contain errors despite technical and editorial checks. Practice results do not represent official exam scores, SFIA competency, or admission prospects.
> - This project builds on the MIT-licensed AI-TEST codebase and retains the original copyright notice. The inherited AI-TEST collections are identified separately from the new Codex-authored question bank.

## Luyện thi trực tuyến

[Mở AI20K Exam Prep](https://khanggolder.github.io/AI20K-Exam-Prep/) để luyện tập và thi thử với 1.500 câu đã duyệt. Bạn có thể dùng ngay trên điện thoại hoặc máy tính, không cần đăng nhập hay nhập API key. Tiến độ được lưu trong trình duyệt trên thiết bị đang dùng.

## Chạy trên máy

Cần Node.js **22.14 trở lên** và npm. Trong PowerShell có thể dùng `npm.cmd` nếu chính sách thực thi chặn `npm.ps1`.

```sh
npm ci
npm run dev
```

Mở URL mà Vite in ra. Chế độ học hoạt động với dữ liệu tĩnh và IndexedDB. API key và tài khoản cloud không cần thiết để luyện tập hoặc thi thử. Bản production trên HTTPS hoặc localhost có thể tải lại offline sau lần đầu mở và tải xong tài nguyên.

```sh
npm run lint
npm test
npm run bank:check
npm run bank:audit
npm run build
npm run preview
```

`dist/` có thể được phục vụ bởi static host. `npm run preview` để thử bản build. Không mở `index.html` bằng `file://`. Triển khai GitHub Pages bằng GitHub Actions sau khi chọn nguồn **GitHub Actions** trong Pages và đặt biến repository `ENABLE_PAGES=true`, hoặc chạy workflow Pages thủ công sau khi cấu hình Pages. `CROWN_PASSWORD` là tùy chọn để bật cổng Crown cũ. Đặt trong `.env` khi chạy local hoặc trong GitHub Actions secret khi build trên GitHub. Trang AI20K, đề Legacy và cổng Final Review có thể dùng mà không cần mật khẩu Crown.

## Luyện tập và thi thử

- **Tổng quan và Phân tích** hiển thị tiến độ, lịch học, learning curve, radar theo module và tỷ lệ đúng của câu mới, câu ôn lại.
- **Luyện tập** lọc theo module, chủ đề, chủ đề con, độ khó, lộ trình, dạng câu và lịch sử. Sau khi kiểm tra, người học có thể xem đáp án và lý do, đánh dấu hoặc lưu báo cáo lỗi trên thiết bị.
- **Thi thử** mặc định 60 câu, 90 phút, thang 100, với module A/B/C/D là 10/22/20/8 câu. Đề ưu tiên câu chưa gặp. Nếu thiếu, hệ thống thông báo theo module và yêu cầu người dùng chọn phương án. Đồng hồ tính từ deadline tuyệt đối. Bài làm lưu tự động và tiếp tục cùng deadline sau refresh. Kết quả tự luận và coding được hoàn tất bằng rubric sau khi nộp.
- **Sổ câu sai** lưu đáp án đã chọn, đáp án đúng, giải thích và lịch nhắc ôn. Có thể xuất Markdown, JSON, CSV. **Kế hoạch** mặc định ngày thi 26/12/2026, 3,5 giờ và 110 câu mỗi ngày, mục tiêu 85% câu mới ở Level 3 → 4.
- **Cài đặt** hỗ trợ sáng/tối, import ngân hàng chờ duyệt, backup/restore dữ liệu AI20K và xuất báo cáo. Tiến độ phụ thuộc browser profile và origin. Lưu backup trước khi chuyển máy hoặc URL.
- **Bộ đề AI-TEST gốc** giữ các bộ Legacy/Crown, Cheat Sheet và Final Review. Tiến độ của các khu này vẫn dùng kho riêng theo phiên bản gốc. Final Review cần khóa riêng.

## Ngân hàng và sinh câu hỏi

Bản này có **1.500 câu tự biên soạn đã duyệt biên tập** trên 11 dạng câu. Mục tiêu ngân hàng là **1.500 câu độc lập đã duyệt**. Legacy và Crown có 1.560 bản ghi nguồn. Các bản ghi này vẫn truy cập được từ bộ đề gốc. Audit tìm thấy 1.261 bản ghi trùng exact hoặc template, 56 bản ghi cần đối chiếu và 2 bản ghi sai schema. Xem số liệu theo nhóm chủ đề và cách tái lập ở [AUDIT.md](AUDIT.md).

Dùng trang **AI Generator** tải cấu hình rồi chạy `npm run bank:generate -- --config ai20k-generation.json`. Chế độ `mock` dùng fixture để kiểm thử, còn OpenAI, Gemini và Ollama có adapter chạy trong CLI. Sao chép `.env.example` thành `.env` để cấu hình provider. Cloud yêu cầu chủ động bật `--allow-paid`, model, ngân sách và đơn giá token. Câu sinh ra phải qua QA và duyệt trước khi được xuất bản. [Cấu hình provider, tiếp tục batch và duyệt câu](docs/AI20K_BANK.md).

## Kiến trúc

| Thành phần | Vị trí |
|---|---|
| Giao diện React/Vite và quiz gốc | `src/App.tsx`, `src/LegacyApp.tsx`, `src/components`, `src/finals` |
| Schema, chống trùng, QA, ngân hàng biên soạn | `src/prep/schema.ts`, `dedup.ts`, `quality.ts`, `content/` |
| Exam, Practice, Spaced Repetition, Analytics | `src/prep/engine.ts`, `progress.ts`, `analytics.ts` |
| IndexedDB, backup và import | `src/prep/storage.ts` |
| Generator, provider, sandbox QA, review | `scripts/bank-cli.mjs`, `bank-generation.mjs`, `bank-providers.mjs`, `bank-verification.mjs` |
| Kiểm thử | `src/prep/*.test.ts`, `scripts/bank-generation.test.mjs` và các test AI-TEST gốc |

Tiến độ triển khai và phần còn thiếu được ghi trong [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). Dự án dựa trên [HungBil/AI-TEST](https://github.com/HungBil/AI-TEST) và giữ nguyên giấy phép [MIT](LICENSE) cùng lịch sử tác giả gốc.
