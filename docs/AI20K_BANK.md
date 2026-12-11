# Ngân hàng câu hỏi và AI Generator

## Đợt sinh có thể tiếp tục

Tải cấu hình từ trang **AI Generator** hoặc tạo `ai20k-generation.json`:

~~~json
{
  "provider": "mock",
  "module": "C",
  "topic": "System Design",
  "track": "Level 3 → 4",
  "difficulty": "Hard",
  "type": "single-choice",
  "language": "vi",
  "count": 4,
  "batch": 2,
  "maxTokens": 20000
}
~~~

~~~sh
npm run bank:generate -- --config ai20k-generation.json
~~~

Kết quả và checkpoint nằm trong `.study-cache/generation/`. Mock cố ý dùng fixture lặp để kiểm tra pipeline. Nó có thể trả ít câu hợp lệ hơn số yêu cầu nên không dùng để mở rộng kho thật.

Chạy lại cùng cấu hình để dùng checkpoint và cache. Khi hết hạn mức, tăng `maxTokens` hoặc `maxCost` rồi chạy lại. Thay đổi model/chủ đề/số câu tạo đợt khác. CLI tính usage thực tế khi provider trả usage, nếu thiếu thì dùng mức dự trù và giữ khoản dự trù cho lần gọi lỗi chưa rõ chi phí. Giá USD do người dùng nhập, nên chi phí trong báo cáo là ước tính. Kiểm tra giới hạn của tài khoản ở provider nếu cần giới hạn thanh toán tuyệt đối.

## Provider

- **OpenAI** dùng `provider: "openai"`, đặt `OPENAI_API_KEY` trong `.env` hoặc biến môi trường và chọn model hỗ trợ JSON mode. [OpenAI Chat API](https://developers.openai.com/api/reference/resources/chat)
- **Gemini** dùng `provider: "gemini"`, đặt `GEMINI_API_KEY` và chọn tên model hỗ trợ JSON response. [Gemini Generate Content API](https://aistudio.google.com/api-reference/generate-content)
- **Ollama** dùng `provider: "ollama"`, đặt model đã tải trong Ollama. CLI chỉ kết nối HTTP localhost. `OLLAMA_HOST` mặc định là `http://127.0.0.1:11434`. [Ollama Chat API](https://docs.ollama.com/api/chat)

Dùng `.env.example` làm mẫu. Với cloud, thêm `model`, `maxCost`, `inputPrice` và `outputPrice`. Hai trường giá tính bằng USD trên một triệu token theo model hiện hành. Thêm `--allow-paid` trên mỗi lệnh cloud. Trang web chỉ xuất JSON cấu hình và không gọi provider hoặc đọc API key.

~~~sh
npm run bank:generate -- --config ai20k-generation.json --allow-paid
~~~

Để dùng cosine similarity, thêm `embeddingModel` và nếu cần `embeddingInputPrice`. Cấu hình này gửi văn bản của ngân hàng tham chiếu và câu mới đến provider đã chọn. Chỉ bổ sung corpus mà bạn được quyền sử dụng. CLI có thể nhận thêm tệp đối chiếu qua `--against <file>`. Đặt `cosine`, `jaccard` và `fuzzy` theo bộ mẫu kiểm thử của bạn.

## Duyệt và xuất bản

1. Mở `*-result.local.json`. Đọc cả `questions` và `records` để xem kết quả schema, verifier, QA và cặp nghi trùng. Câu Pending Review vẫn cần người duyệt.
2. Giải câu hỏi độc lập, so từng lựa chọn và giải thích, xác định đúng mục tiêu kiến thức, kiểm tra rubric, thử ví dụ và đối chiếu nguồn nếu có.
3. Tạo manifest JSON gồm các ID đã kiểm tra. Dùng `distinct` cho cặp nghi trùng mà reviewer xác nhận thật sự đánh giá kỹ năng khác nhau. Điền `sourceChecked: true` sau khi xác minh nguồn câu hỏi phụ thuộc tài liệu ngoài.

~~~json
{
  "approve": [
    { "id": "ID từ tệp kết quả", "notes": "Ghi kết quả đối chiếu đáp án và lý do." }
  ],
  "distinct": []
}
~~~

~~~sh
npm run bank:review -- --run .study-cache/generation/RUN-result.local.json --approvals approvals.local.json --reviewer "Biên tập AI20K" --output src/prep/published/batch-01.json
npm run bank:check
npm run build
~~~

Thư mục `src/prep/published/` được tạo ở lần xuất đầu. Vite nạp các tệp này vào ngân hàng, chống trùng/xác minh trạng thái lại khi mở app. Tệp JSON nhập từ trình duyệt dùng để rà soát và giữ ở Pending Review. Khi cần phát hành câu đã duyệt, dùng đầu ra CLI và build lại. ID ổn định, dữ liệu tiến độ vẫn giữ khi thay ngân hàng.

Câu Python/coding cần Docker đang chạy, một image Python bạn đã kiểm tra và đã tải sẵn, ví dụ `--docker-image python:3.12-alpine`. Runner giới hạn thời gian, CPU, RAM, tiến trình, loại quyền mạng, mount và quyền ghi filesystem. Candidate không được thực thi trong trình duyệt, máy chủ web hay trực tiếp trên host. Coding frontend dùng rubric tự chấm. Ca kiểm thử ẩn dùng trong QA CLI, không hiển thị trong giao diện. Bản tĩnh có thể bị người dùng phân tích bundle nên hidden tests chỉ có ý nghĩa trong trải nghiệm làm bài, không phải phân quyền bảo mật.

SQLite hiện hỗ trợ một SELECT trên fixture bộ nhớ `samples(id, value, category)` với các hàng `(1,2,'a'), (2,NULL,'a'), (3,2,'b'), (4,8,'b')`. Chạy kiểm tra trong subprocess giới hạn thời gian. Các phép tính QA dùng bộ phân tích biểu thức số học giới hạn, không chạy Python hoặc JavaScript trên host.

## Các trạng thái

- **Generated** là dữ liệu nhận từ model.
- **Validated** đã qua kiểm tra cấu trúc.
- **Pending Review** chờ đối chiếu nội dung và các cảnh báo.
- **Approved** có biên bản duyệt và được tính vào ngân hàng thi thử.
- **Rejected** không xuất bản, kèm lý do trong kết quả sinh.

Đánh giá của provider, đối chiếu tự động và duyệt biên tập là ba loại bằng chứng khác nhau. `--expert` chỉ dùng khi reviewer thật sự là chuyên gia xác minh.
