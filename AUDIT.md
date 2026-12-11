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
| AI20K Prep, câu tự biên soạn Approved | 1.500 | 0 | 0 | 0 | 0 | 0 | **1.500** |

Trong lượt đối chiếu chéo, **1.261** bản ghi bị loại khỏi tập đại diện bởi quy tắc exact/template, **56** chuyển đối chiếu, **2** sai schema. Số **241** chỉ là ứng viên kỹ thuật của bộ cũ. Chưa có căn cứ đưa các ứng viên này vào ngân hàng Approved, và chúng không được dùng để rút đề AI20K Prep. Near/intent chỉ là tín hiệu cần con người xem xét. Chạy audit mặc định không dùng embeddings nên chưa đo số trùng ngữ nghĩa theo vector.

Tài liệu gốc báo cáo **850** câu trong Final Review. Lần này chỉ kiểm tra định dạng vỏ kho mã hóa bằng validator gốc. Không tính câu Final Review vào các con số trên, vì thiếu khóa/corpus riêng để đối chiếu nội dung và chống trùng.

## Kiểm tra đáp án và định dạng

- Chạy validator cấu trúc trên toàn bộ 26 đề và chạy bộ kiểm tra schema/QA mới trên cả 1.560 bản ghi công khai.
- **E02-A06** và **E06-A06** có hai lựa chọn cùng ghi `0.4`. Khóa gốc chỉ công nhận A, nên D cũng đúng về nội dung nhưng bị chấm sai.
- **E01-A04** cho kết quả chính xác **73,4** nhưng giải thích viết bằng **73** mà không quy định làm tròn. **E01-A01** thiếu đơn vị phần trăm trong các lựa chọn và không nêu làm tròn phần trăm. Đây là lỗi trình bày ảnh hưởng tính xác định.
- Kiểm tra giai đoạn đầu gộp nhầm 16 lựa chọn Python khác hoa/thường. Quy tắc cuối giữ chữ hoa/thường trong literal và đầu ra code. **E01-B16** là ca đối chứng.
- Câu mới có đối chiếu biên tập về đáp án, lý do của lựa chọn sai và phần ghi nhớ. Reviewer biên tập là người/agent soạn trong phiên này. Chưa có vòng xác minh độc lập của chuyên gia.
- Ở lần triển khai đầu, bốn câu Python/coding của bộ 124 câu được đối chiếu thủ công khi Docker chưa khả dụng. Lần chốt 1.500 câu chạy lại toàn bộ kiểm tra được hỗ trợ bằng `bank:check -- --docker-image python:3.12-alpine` và đạt 200 kiểm tra tự động, với 0 câu Python bị bỏ qua.
- Mã hóa Final Review và gate Crown vẫn theo cơ chế gốc. Ngân hàng chuẩn hóa không chứa plaintext của Final Review.

## Hạn mức chủ đề

| Nhóm | Approved | Mục tiêu |
|---|---:|---:|
| Toán, xác suất, thống kê, đại số tuyến tính | 200 | 200 |
| Python, thuật toán, cấu trúc dữ liệu | 250 | 250 |
| NumPy, Pandas, SQL, Data Processing | 200 | 200 |
| Machine Learning | 200 | 200 |
| Deep Learning, Computer Vision | 150 | 150 |
| LLM, NLP, RAG, AI Agent | 200 | 200 |
| MLOps, AI Infrastructure, System Design | 100 | 100 |
| Logic, Responsible AI, Product AI | 200 | 200 |
| **Tổng** | **1.500** | **1.500** |

Module A/B/C/D có **200/450/650/200** câu. Có thể rút **20** đề mặc định 60 câu hoàn toàn không giao nhau khi bắt đầu từ trạng thái chưa gặp. Tỷ trọng Easy/Medium/Hard/Expert là **300/525/525/150** (20,0% / 35,0% / 35,0% / 10,0%). Lộ trình Foundation / Level 2 → 3 / Level 3 → 4 có **270/373/857** câu.

Đã đạt mục tiêu **1.500** câu Approved.

Audit cuối chạy cả bộ ngưỡng mặc định và ngưỡng chặt hơn `--jaccard 0.68 --fuzzy 0.82`. Cả hai lượt ghi nhận 1.500 câu Approved hợp lệ và 0 cặp bị đánh dấu trong ngân hàng này. Engine đã tạo liên tiếp 20 đề mặc định, mỗi đề có 60 câu theo quota A/B/C/D 10/22/20/8 và không lặp ID giữa 1.200 câu đã rút. Sau đề thứ 20, engine báo thiếu quota cho một đề hoàn toàn mới.

Chạy lại bằng `npm run bank:audit` để tạo `.study-cache/bank-audit.json`. Tệp chi tiết có ID, ứng viên trùng tương ứng, ngưỡng, lý do và lỗi QA. Có thể dùng `--report <path>`, `--jaccard`, `--fuzzy`, `--cosine` và `--embeddings <json>`. Miền dữ liệu embeddings là object ánh xạ question ID sang vector hữu hạn từ cùng một model.

## Nguồn, bảo mật và quyền tác giả

License MIT và lịch sử commit gốc được giữ. Quét bí mật nhận diện một verifier SHA-256 lịch sử của cổng Crown. Giá trị đó không phải thông tin đăng nhập dạng rõ hoặc khóa API. Mật khẩu dạng literal trong lịch sử thuộc bộ test Worker cũ. Cấu hình hiện hành lấy secret từ biến môi trường CLI hoặc job build. Thông tin tác giả trong Git được giữ để bảo toàn lịch sử.

## Checkpoint biên soạn trực tiếp

| Batch | Bản thảo | Approved mới | Chờ duyệt | Tổng Approved | A/B/C/D tích lũy | Số học | SQLite | Python/Docker |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [01](src/prep/published/codex-01.json) | 126 | 126 | 0 | 250 | 42/87/89/32 | 21 | 3 | 0 |
| [02](src/prep/published/codex-02.json) | 126 | 126 | 0 | 376 | 62/129/137/48 | 10 | 1 | 0 |
| [03](src/prep/published/codex-03.json) | 126 | 126 | 0 | 502 | 82/171/185/64 | 16 | 2 | 0 |
| [04](src/prep/published/codex-04.json) | 126 | 126 | 0 | 628 | 100/213/236/79 | 11 | 1 | 0 |
| [05](src/prep/published/codex-05.json) | 126 | 126 | 0 | 754 | 118/256/286/94 | 11 | 3 | 0 |
| [06](src/prep/published/codex-06.json) | 126 | 126 | 0 | 880 | 135/297/338/110 | 11 | 3 | 0 |
| [07](src/prep/published/codex-07.json) | 126 | 126 | 0 | 1006 | 155/340/385/126 | 12 | 2 | 0 |
| [08](src/prep/published/codex-08.json) | 112 | 112 | 0 | 1118 | 170/374/438/136 | 7 | 0 | 0 |
| [09](src/prep/published/codex-09.json) | 128 | 128 | 0 | 1246 | 180/400/508/158 | 9 | 3 | 3 |
| [10](src/prep/published/codex-10.json) | 128 | 128 | 0 | 1374 | 190/425/579/180 | 24 | 0 | 5 |
| [11](src/prep/published/codex-11.json) | 126 | 126 | 0 | 1500 | 200/450/650/200 | 20 | 2 | 6 |

Các batch được Codex biên soạn trực tiếp. Mỗi batch được kiểm tra schema và QA, đối chiếu exact/template, near và intent với toàn bộ kho Approved trước đó và 1.560 bản ghi công khai Legacy/Crown, rồi xuất bằng `bank:review`. Câu đọc code và debugging được đối chiếu biên tập theo từng bước. Các cột số học, SQLite và Python/Docker đếm câu có kiểm chứng tự động. Câu coding mới chạy lời giải tham chiếu với toàn bộ test mẫu và test ẩn trong Docker. Duyệt biên tập chưa phải xác minh độc lập của chuyên gia. Lần kiểm tra này không dùng embeddings hoặc khóa Final Review.
