# Audit ngân hàng câu hỏi AI20K

## Nguồn và kiến trúc trước nâng cấp

Workspace ban đầu trống. Bản nền MIT là HungBil/AI-TEST tại commit **5a677168**. Dự án dùng React 18, TypeScript, Vite 5, JSON tĩnh, Web Crypto và localStorage. Kho gốc có quiz Practice/Exam, câu mở tự chấm, cheat sheet, Crown và Final Review. README cũ chỉ nêu 10 đề mặc định. Materializer tạo thêm **16** đề Crown.

Schema gốc dùng `id`, `module`, `type`, `prompt` và `points`. MCQ có `options`, một khóa `answer` và một đoạn `explanation` chung. Câu mở có `modelAnswer`, `rubric` và có thể có `hint`. Crown có thêm `skillId`, `sfiaBand` và độ khó riêng. Audit chuyển các mục cũ sang dạng trung gian để kiểm tra, giữ bộ JSON và generator gốc làm dữ liệu đối chứng.

## Thống kê trước và sau

| Phạm vi | Bản ghi | Exact | Template | Near | Cùng intent | Sai schema | Ứng viên độc lập |
|---|---:|---:|---:|---:|---:|---:|---:|
| Legacy, 10 đề | 600 | 429 | 72 | 0 | 0 | 2 | 97 |
| Crown, 16 đề | 960 | 389 | 371 | 30 | 26 | 0 | 144 |
| Legacy + Crown, đối chiếu chéo | 1.560 | 818 | 443 | 30 | 26 | 2 | 241 |
| AI20K Prep, câu tự biên soạn Approved | 124 | 0 | 0 | 0 | 0 | 0 | **124** |

Trong lượt đối chiếu chéo, **1.261** bản ghi bị loại khỏi tập đại diện bởi quy tắc exact/template, **56** chuyển đối chiếu, **2** sai schema. Số **241** chỉ là ứng viên kỹ thuật của bộ cũ. Chưa có căn cứ đưa các ứng viên này vào ngân hàng Approved, và chúng không được dùng để rút đề AI20K Prep. Near/intent chỉ là tín hiệu cần con người xem xét. Chạy audit mặc định không dùng embeddings nên chưa đo số trùng ngữ nghĩa theo vector.

Tài liệu gốc báo cáo **850** câu trong Final Review. Lần này chỉ kiểm tra định dạng vỏ kho mã hóa bằng validator gốc. Không tính câu Final Review vào các con số trên, vì thiếu khóa/corpus riêng để đối chiếu nội dung và chống trùng.

## Kiểm tra đáp án và định dạng

- Chạy validator cấu trúc trên toàn bộ 26 đề và chạy bộ kiểm tra schema/QA mới trên cả 1.560 bản ghi công khai.
- **E02-A06** và **E06-A06** có hai lựa chọn cùng ghi `0.4`. Khóa gốc chỉ công nhận A, nên D cũng đúng về nội dung nhưng bị chấm sai.
- **E01-A04** cho kết quả chính xác **73,4** nhưng giải thích viết bằng **73** mà không quy định làm tròn. **E01-A01** thiếu đơn vị phần trăm trong các lựa chọn và không nêu làm tròn phần trăm. Đây là lỗi trình bày ảnh hưởng tính xác định.
- Kiểm tra giai đoạn đầu gộp nhầm 16 lựa chọn Python khác hoa/thường. Quy tắc cuối giữ chữ hoa/thường trong literal và đầu ra code. **E01-B16** là ca đối chứng.
- Câu mới có đối chiếu biên tập về đáp án, lý do của lựa chọn sai và phần ghi nhớ. Reviewer biên tập là người/agent soạn trong phiên này. Chưa có vòng xác minh độc lập của chuyên gia.
- QA tự động đối chiếu phép tính gắn fixture và một truy vấn SQLite mẫu. Docker daemon không khả dụng trong phiên triển khai nên bốn câu Python/coding mới được đối chiếu bằng tay. CLI yêu cầu kiểm chứng cách ly trước khi duyệt câu Python hoặc coding được sinh mới.
- Mã hóa Final Review và gate Crown vẫn theo cơ chế gốc. Ngân hàng chuẩn hóa không chứa plaintext của Final Review.

## Hạn mức chủ đề

| Nhóm | Approved | Mục tiêu |
|---|---:|---:|
| Toán, xác suất, thống kê, đại số tuyến tính | 22 | 400 |
| Python, thuật toán, cấu trúc dữ liệu | 24 | 500 |
| NumPy, Pandas, SQL, Data Processing | 21 | 400 |
| Machine Learning | 16 | 400 |
| Deep Learning, Computer Vision | 7 | 300 |
| LLM, NLP, RAG, AI Agent | 12 | 400 |
| MLOps, AI Infrastructure, System Design | 6 | 200 |
| Logic, Responsible AI, Product AI | 16 | 400 |
| **Tổng** | **124** | **3.000** |

Module A/B/C/D có **22/45/41/16** câu. Kho đủ cho hai đề mới 60 câu theo tỷ trọng mặc định khi cả hai đề đều được làm hết. Preset chuyên sâu có thể thiếu quota. UI hiển thị thiếu theo từng module và cho người dùng điều chỉnh hoặc chủ động cho phép ôn lại. Mục tiêu 3.000 cần thêm **2.876** câu đã duyệt, với ưu tiên các chủ đề chưa đạt hạn mức.

Chạy lại bằng `npm run bank:audit` để tạo `.study-cache/bank-audit.json`. Tệp chi tiết có ID, ứng viên trùng tương ứng, ngưỡng, lý do và lỗi QA. Có thể dùng `--report <path>`, `--jaccard`, `--fuzzy`, `--cosine` và `--embeddings <json>`. Miền dữ liệu embeddings là object ánh xạ question ID sang vector hữu hạn từ cùng một model.

## Nguồn, bảo mật và quyền tác giả

License MIT và lịch sử commit gốc được giữ. Quét bí mật nhận diện một verifier SHA-256 lịch sử của cổng Crown. Giá trị đó không phải thông tin đăng nhập dạng rõ hoặc khóa API. Mật khẩu dạng literal trong lịch sử thuộc bộ test Worker cũ. Cấu hình hiện hành lấy secret từ biến môi trường CLI hoặc job build. Thông tin tác giả trong Git được giữ để bảo toàn lịch sử.
