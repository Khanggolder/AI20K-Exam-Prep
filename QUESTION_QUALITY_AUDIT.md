# Independent Question Quality Audit

**Checkpoint ngày 11/12/2026. Audit nội dung toàn ngân hàng đang tiếp tục.**

Phạm vi là 1.500 câu Approved thuộc ngân hàng AI20K trên commit gốc đợt audit `8076527c9c1ad59c23b913f1ce622753f4245e2c`. Kho AI-TEST/Crown kế thừa và kho Final Review mã hóa nằm ngoài phạm vi này. Codex thực hiện đợt phản biện. Độ khó là đánh giá biên tập, chưa có dữ liệu làm bài để hiệu chuẩn.

Đợt rà soát đọc đề, lựa chọn và mã với đáp án được ẩn, ghi cách giải, sau đó mở đáp án và đọc giải thích từng lựa chọn. Với câu toán, lập luận hoặc phép tính xuất phát từ dữ kiện trong đề. Với câu có mã, dùng stdout, trạng thái hoặc phép thử riêng trong container cô lập khi có thể. Dùng tài liệu tham khảo theo chủ đề và so sánh các cặp câu về thao tác và lập luận cần thiết. Kết quả công cụ dedup được dùng để gợi ý cặp cần đọc. Cùng chủ đề có thể giữ nếu kỹ năng hoặc suy luận được đánh giá khác nhau.

Các lỗi dưới đây tính trên bản gốc của từng câu và có thể chồng nhóm. Hai ID trong một cặp trùng đều được tính vào số câu thuộc cặp. Mỗi cặp có một bản thay thế tại đúng ID cũ.

| Thống kê | Số lượng |
| --- | ---: |
| Số câu trong ngân hàng Approved | 1500 |
| Đã tự giải và đối chiếu đầy đủ | 514 |
| Câu đúng, không ghi nhận vấn đề trong phạm vi đã đối chiếu đầy đủ | 428 |
| Sai hoặc thiếu điều kiện khiến đáp án đã ghi không đúng đầy đủ | 2 |
| Lời giải chính hoặc phương án nhiễu có lỗi hoặc thiếu bước quan trọng | 11 |
| Thiếu dữ kiện, import, fixture hoặc giả thiết | 34 |
| Câu mơ hồ | 15 |
| Thuộc cặp trùng bản chất | 18 |
| Lỗi trình bày phương án | 3 |
| Câu đã đổi độ khó | 25 |
| Số câu đã sửa hoặc thay thế | 92 |
| Số câu kiểm chứng bằng thực thi thành công sau sửa | 107 |
| Chưa đủ căn cứ kết luận audit đầy đủ | 986 |

Nhóm toán module A đã rà soát 200/200. Cột “chưa đủ căn cứ” bao gồm các câu mới qua kiểm tra có chọn lọc hoặc công cụ, kể cả khi thực thi thành công. Các câu này giữ trạng thái Approved trước audit và không được tính là đã xác minh độc lập. Ngoài việc đối chiếu từng câu, kiểm tra phát hiện thêm vấn đề ở các ID ngoài ba batch đầu và tập toán. Tất cả ID phát hiện được và thay đổi tương ứng có trong bảng bên dưới.

## Checkpoint theo batch

| Batch | Đầy đủ | Còn lại | Vị trí tiếp tục |
| --- | ---: | ---: | --- |
| seed | 124 | 0 | Hoàn tất đối chiếu nội dung batch |
| 01 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 02 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 03 | 20 | 106 | `ai20k-codex-03-bp-01` |
| 04 | 18 | 108 | `ai20k-codex-04-bp-01` |
| 05 | 18 | 108 | `ai20k-codex-05-bp-01` |
| 06 | 17 | 109 | `ai20k-codex-06-bp-01` |
| 07 | 20 | 106 | `ai20k-codex-07-bp-01` |
| 08 | 15 | 97 | `ai20k-codex-08-bp-01` |
| 09 | 10 | 118 | `ai20k-codex-09-bp-01` |
| 10 | 10 | 118 | `ai20k-codex-10-bp-01` |
| 11 | 10 | 116 | `ai20k-codex-11-bp-01` |

Biên bản đáp án tự giải, lập luận ngắn và phạm vi theo từng ID. [Checkpoint TSV](docs/question-quality-audit-checkpoint.tsv)

## Vấn đề theo ID

| ID | Nhóm | Phát hiện và xử lý |
| --- | --- | --- |
| `ai20k-a-base-rate` | Thiếu dữ kiện | PPV có thể không giảm nếu độ nhạy bằng 0. Đã nêu độ nhạy và tỷ lệ dương tính giả dương, tỷ lệ hiện mắc trong (0,1). |
| `ai20k-a-poisson` | Thiếu dữ kiện | Thiếu giả thiết về gia số độc lập và xác suất nhiều lượt trong khoảng rất nhỏ để loại quá trình đến theo cụm. Đã bổ sung. |
| `ai20k-a-multiple-testing` | Mơ hồ | Cụm “giả thuyết không đều đúng” nhập nhằng. Đã nêu họ 20 giả thuyết không và p-value hợp lệ. |
| `ai20k-b-test-boundary` | Thiếu dữ kiện | Chưa nói tuổi có kiểu số nguyên để 17 và 66 là các giá trị nguyên sát biên. Đã làm rõ. |
| `ai20k-b-pandas-group` | Thiếu dữ kiện | Thiếu giả thiết về mã cửa hàng và doanh số hợp lệ. Đã bổ sung. |
| `ai20k-b-sql-left` | Trình bày phương án | Biểu thức SQL trong đề dùng paid không có dấu nháy. Đã diễn đạt rõ đây là chuỗi. |
| `ai20k-b-sql-rank` | Thiếu dữ kiện | Thứ tự timestamp NULL tùy SQL dialect và có thể ảnh hưởng “đầu ngày”. Đã loại trường hợp timestamp NULL trong đề. |
| `ai20k-b-sql-antijoin` | Đáp án | NOT EXISTS đơn lẻ vẫn nhận khách có khóa NULL. Đã thêm điều kiện phía ngoài và kiểm tra bằng fixture. |
| `ai20k-b-cdc` | Thiếu dữ kiện | Offset cần so được cho cùng khóa. Đã nêu sequence nguồn tăng chặt theo từng khóa. |
| `ai20k-c-tree` | Thiếu dữ kiện | Trọng số Gini theo số lượt chỉ đúng cho mẫu có trọng số bằng nhau. Đã bổ sung. |
| `ai20k-c-embedding-norm` | Mơ hồ | Giả thiết đồng hướng tự cho ngay cosine bằng 1, không đo được hiểu biết về tính bất biến theo độ lớn. Đã bỏ giả thiết thừa. |
| `ai20k-c-canary` | Mơ hồ | Mục tiêu blast radius thấp nhất còn phù hợp với shadow khi không cần trả response mới. Đã nêu yêu cầu đo ảnh hưởng trực tiếp tới người dùng. |
| `ai20k-c-group-cv`, `ai20k-codex-02-cv-08` | Trùng bản chất | Hai tình huống cùng đáp án tách dữ liệu theo ID thực thể để tránh rò giữa split. Giữ câu patient split. Câu clip chuyển sang chẩn đoán rolling shutter. |
| `ai20k-codex-01-bp-20` | Thiếu dữ kiện | Điều kiện giao nhau giả định khoảng [start,end) không rỗng. Đã nói rõ. |
| `ai20k-codex-01-bp-22` | Mơ hồ | Multiset đã đủ để bắt lỗi nhân bản/mất phần tử. Đã đổi mục tiêu thành xác nhận đầy đủ hậu điều kiện sắp xếp. |
| `ai20k-codex-01-bd-01`, `ai20k-codex-01-bd-05`, `ai20k-codex-02-bd-02`, `ai20k-codex-03-bd-07`, `ai20k-codex-08-bd-01` | Thiếu dữ kiện | Thiếu import NumPy trong snippet, chạy trực tiếp báo NameError. Đã bổ sung import. Câu 08-bd-01 in list để khớp cách trình bày đáp án. |
| `ai20k-codex-01-bd-08` | Thiếu dữ kiện | groupby mặc định bỏ khóa thiếu. Đã nêu khóa customer luôn có giá trị. |
| `ai20k-codex-01-bd-11` | Thiếu dữ kiện | INNER JOIN với dấu = không ghép NULL. Đã nêu rõ giá trị khóa khác NULL và phép so sánh. |
| `ai20k-codex-01-cm-08` | Mơ hồ | OOF encoding tính ngoài toàn bộ CV vẫn có thể rò nhãn giữa các fold đánh giá. Đã nêu cross-fitting trong phần train của từng fold. |
| `ai20k-codex-01-cm-12` | Lời giải | Lời giải thiếu trường hợp hai quyết định bằng nhau tại p=0,1. Đã bổ sung. |
| `ai20k-codex-01-cv-02` | Lời giải | Giải thích nhiễu nói đến bình phương không liên quan trực tiếp đến phương án. Đã thay bằng đối chiếu dấu preactivation với đạo hàm 0. |
| `ai20k-codex-01-cv-10` | Thiếu dữ kiện | Tọa độ biên liên tục và chỉ số pixel có quy tắc chuyển khác nhau khi làm tròn. Đã nêu quy ước tọa độ. |
| `ai20k-codex-01-cl-02` | Mơ hồ | Tăng temperature kéo tỉ số xác suất các cặp về 1; xác suất tuyệt đối từng token dưới hạng đầu vẫn có thể giảm. Đã nêu đúng đại lượng. |
| `ai20k-codex-01-d-04` | Mơ hồ | Cụm “số nhỏ nhất chắc chắn có” không mô tả rõ đại lượng min-max. Đã hỏi số lớn nhất luôn được bảo đảm cho ca bận nhất. |
| `ai20k-codex-02-a-04` | Mơ hồ | Có quy ước negative binomial đếm số thất bại thay vì tổng lượt. Đã xác định miền p và quy ước. |
| `ai20k-codex-02-a-05` | Thiếu dữ kiện | Chưa xác định thống kê là trung bình mẫu và phương sai tổng thể dương. Đã bổ sung. |
| `ai20k-codex-02-a-08` | Thiếu dữ kiện | Cần một cặp kết quả cho mỗi đơn vị độc lập. Đã ghi rõ cách ghép cặp. |
| `ai20k-codex-02-bp-13` | Thiếu dữ kiện | Nếu release lại await, một lần hủy khác có thể chen vào cleanup. Đã xác định hàm release đồng bộ và lease đã lấy. |
| `ai20k-codex-02-bp-17` | Thiếu dữ kiện | Thiếu mô hình bước di chuyển, nên chưa biết lịch sử đường đi có phải một phần trạng thái. Đã chỉ cho đi phải hoặc xuống. |
| `ai20k-codex-02-bp-20` | Lời giải | Công thức chứng minh cho t>1 bị áp ngầm vào bước đầu, dẫn tới mẫu số 0. Đã thêm điều kiện và khởi tạo. |
| `ai20k-codex-02-bd-11` | Thiếu dữ kiện | Cần id=2 là duy nhất để truy vấn có đúng một kết quả. Đã nêu khóa chính. |
| `ai20k-codex-02-bd-12` | Mơ hồ | Một số hệ quản trị có ngữ nghĩa chuỗi rỗng khác SQLite. Đã chốt SQLite cho đề và giải thích. |
| `ai20k-codex-02-bd-14` | Thiếu dữ kiện, Lời giải | Cần tie-breaker duy nhất, và ROWS theo thứ tự window, không phải thứ tự vật lý. Đã bổ sung và chạy fixture. |
| `ai20k-codex-02-cm-04` | Lời giải | Một ca riêng lẻ so sánh log-loss, không đủ đánh giá calibration. Đã sửa giải thích phương án bỏ ca. |
| `ai20k-codex-02-cm-07` | Lời giải | Lời giải chưa tách thời điểm sự kiện và thời điểm dữ liệu có sẵn. Đã nêu cả hai điều kiện và cửa sổ quan sát nhãn. |
| `ai20k-codex-02-cl-03` | Thiếu dữ kiện | Masked mean cần ít nhất một token thực. Đã bổ sung. |
| `ai20k-codex-02-d-02` | Mơ hồ | Từ “chờ” chưa phân biệt bắt đầu và hoàn thành. Đã nêu quan hệ hoàn thành trước khi bắt đầu. |
| `ai20k-codex-02-d-14` | Mơ hồ | Elapsed time không đo giờ công của tuyến người. Đã yêu cầu hai chỉ số riêng. |
| `ai20k-codex-03-a-10` | Mơ hồ | “Cùng tập thừa số” có thể bị hiểu là hai tích giống nhau. Đã viết rõ cộng log các thừa số của từng ứng viên. |
| `ai20k-codex-03-a-12` | Thiếu dữ kiện | Thiếu chiều quay của R. Đã cố định ngược chiều kim đồng hồ và giải cả hai hợp thành. |
| `ai20k-codex-03-bp-15` | Đáp án, Lời giải | Option A đảo chiều chia hết nếu đọc theo tiếng Việt thông dụng. Ví dụ 8 mod 3=2 ở giải thích C cũng thất bại vì 2 chia hết 8. Đã dùng “ước chung” và phản ví dụ 11 mod 4=3. |
| `ai20k-codex-04-a-05` | Thiếu dữ kiện | Siêu bội cần lấy mẫu ngẫu nhiên đơn không hoàn lại. Đã bổ sung. |
| `ai20k-codex-05-a-03` | Lời giải | “Bình phương độ lệch trung bình” dễ bị hiểu thành bình phương của kỳ vọng. Đã viết E[(X−E[X])²]. |
| `ai20k-codex-05-a-07` | Thiếu dữ kiện | Khoảng nhị thức cần những lượt quan sát độc lập từ cùng đối tượng mục tiêu. Đã nêu giả thiết và ví dụ khoảng phù hợp khi trúng 10/10. |
| `ai20k-codex-05-a-08` | Thiếu dữ kiện | P99 thật có thể vẫn xác định được nếu quá ít mẫu bị ngắt. Đã nêu 5% request bị right-censor. |
| `ai20k-codex-05-a-15` | Thiếu dữ kiện | Newton step cổ điển cần Hessian khả nghịch. Đã nêu điều kiện và cho phản ví dụ hướng độ cong âm làm objective tăng. |
| `ai20k-codex-05-a-17` | Thiếu dữ kiện | Mahalanobis dùng inverse covariance, cần ma trận khả nghịch trong công thức này. Đã nêu. |
| `ai20k-codex-05-bp-07` | Trình bày phương án, Lời giải | Đáp án chứa ::Slice. Đã bỏ chuỗi thừa, phân biệt chỉ số gốc với giá trị bị xóa và xác minh stdout. |
| `ai20k-codex-06-a-10` | Lời giải | Lời giải chính chỉ mô tả trimming. Đã giải thích cả cách winsorize và số quan sát. |
| `ai20k-codex-06-a-11` | Mơ hồ | “Tích độ lệch trung bình” mơ hồ. Đã nêu trung bình của các tích độ lệch tâm. |
| `ai20k-codex-06-bd-11`, `ai20k-codex-06-bd-13` | Thiếu dữ kiện | Có bảng samples trong harness nội bộ nhưng thiếu các giá trị trong đề. Đã nêu bốn dòng 2, NULL, 2, 8. |
| `ai20k-codex-07-a-08` | Trình bày phương án | SD và range là đại lượng trên tập quan sát, không phải trên một request. Đã diễn đạt lại. |
| `ai20k-codex-08-bp-10` | Thiếu dữ kiện | Thiếu import collections.deque, báo NameError. Đã bổ sung import và kiểm tra stdout. |
| `ai20k-codex-08-bp-18` | Thiếu dữ kiện | Thiếu i bắt đầu từ 0 và tăng một đơn vị. Đã bổ sung, đồng thời bỏ cụm từ làm bộ phát hiện phương án theo vị trí chặn trộn câu. |
| `ai20k-codex-09-a-04` | Thiếu dữ kiện | Log chỉ áp dụng cho latency dương trong câu. Đã nêu miền xác định. |
| `ai20k-codex-09-a-05` | Mơ hồ | Chưa nói rõ độ ẩm là chính biến đo có dữ liệu bị thiếu. Đã làm rõ. |
| `ai20k-codex-09-a-08` | Lời giải | Giải thích hạng covariance khó hiểu và không nêu công thức. Đã khai triển Var(U−V), dùng độc lập, tính SE=5. |
| `ai20k-codex-10-a-09` | Mơ hồ | Đề hỏi ý nghĩa nhưng phương án trả giá trị. Đã hỏi giá trị và lý do. |
| `ai20k-codex-06-bp-03`, `ai20k-codex-11-bp-07` | Trùng bản chất | Cùng đọc ký tự cuối bằng chỉ số −1. Giữ 06-bp-03, thay 11-bp-07 bằng str.partition tại dấu phân cách đầu. |
| `ai20k-codex-02-cv-11`, `ai20k-codex-10-cv-05` | Trùng bản chất | Cùng chia hai kích thước ảnh cho patch size rồi nhân. Giữ 02-cv-11, thay 10-cv-05 bằng nội suy positional embeddings 2D. |
| `ai20k-codex-01-bp-03`, `ai20k-codex-10-bp-05` | Trùng bản chất | Cùng bẫy chia sàn với toán hạng âm. Giữ câu có cả thương và phần dư, thay câu sau bằng độ dài str so với số byte UTF-8. |
| `ai20k-codex-02-bp-03`, `ai20k-codex-10-bp-07` | Trùng bản chất | Cùng kiểm tra dict.get không chèn khóa vắng. Giữ câu quan sát cả giá trị mặc định, thay câu sau bằng thứ tự khóa khi xóa rồi chèn lại. |
| `ai20k-codex-02-bp-07`, `ai20k-codex-10-bp-14` | Trùng bản chất | Cùng cơ chế phép nhân list sao tham chiếu hàng. Giữ câu truy vết đầu ra, thay câu sau bằng phát hiện khóa JSON lặp với object_pairs_hook. |
| `ai20k-codex-05-a-14`, `ai20k-codex-11-a-06` | Trùng bản chất | Cùng áp dụng cận min(rank A,rank B) từ hai rank đã cho. Giữ 05-a-14, thay 11-a-06 bằng rank của cập nhật hạng một. |
| `ai20k-codex-01-a-08`, `ai20k-codex-11-a-08` | Trùng bản chất | Đổi đúng một offset, cùng chứng minh covariance bất biến. Giữ 01-a-08, thay 11-a-08 bằng cận Chebyshev. |
| `ai20k-codex-01-a-15`, `ai20k-codex-11-a-09` | Trùng bản chất | Cùng chiếu lên span(1,1), khác số liệu và thêm bước trừ. Giữ 01-a-15, thay 11-a-09 bằng tính cận Gershgorin. |

## Độ khó

Hiệu chỉnh theo kiến thức tiền đề, độ dài lập luận và khả năng giải bằng thao tác trực tiếp. Việc hiệu chỉnh làm phân bổ tạm thời lệch mục tiêu ban đầu.

| ID | Nhãn cũ và mới |
| --- | --- |
| `ai20k-codex-01-a-06` | Expert → Medium |
| `ai20k-codex-01-a-13` | Expert → Medium |
| `ai20k-codex-01-a-14` | Expert → Medium |
| `ai20k-codex-01-a-15` | Hard → Medium |
| `ai20k-codex-01-a-17` | Hard → Medium |
| `ai20k-codex-01-bp-19` | Expert → Medium |
| `ai20k-codex-01-cm-05` | Hard → Easy |
| `ai20k-codex-01-cm-06` | Medium → Easy |
| `ai20k-codex-01-cv-07` | Expert → Medium |
| `ai20k-codex-01-cv-08` | Hard → Easy |
| `ai20k-codex-02-a-19` | Expert → Hard |
| `ai20k-codex-02-bp-20` | Expert → Medium |
| `ai20k-codex-02-cm-09` | Expert → Hard |
| `ai20k-codex-02-cl-08` | Expert → Medium |
| `ai20k-codex-02-cl-11` | Expert → Medium |
| `ai20k-codex-03-a-16` | Expert → Medium |
| `ai20k-codex-04-a-14` | Expert → Hard |
| `ai20k-codex-05-a-15` | Expert → Hard |
| `ai20k-codex-07-a-16` | Hard → Easy |
| `ai20k-codex-07-a-20` | Expert → Hard |
| `ai20k-codex-08-a-15` | Expert → Hard |
| `ai20k-codex-08-bp-18` | Hard → Easy |
| `ai20k-codex-10-a-08` | Hard → Easy |
| `ai20k-codex-11-a-06` | Medium → Hard |
| `ai20k-codex-11-a-10` | Expert → Hard |

**Easy** 306 · **Medium** 534 · **Hard** 526 · **Expert** 134

## Thực thi và kiểm tra repository

- Xác minh độc lập bằng Docker tắt mạng, không mount workspace, user không đặc quyền, filesystem read-only. CPython 3.12.16, NumPy 2.4.6, Pandas 2.3.3, SQLite 3.54.1.
- Với mã Python, đối chiếu stdout hoặc trạng thái và chạy thêm fixture trên 7 lời giải coding. Bản gốc báo 6 `NameError` trong các snippet được thử. Bản sửa khớp kết quả dự kiến của 107 ID, gồm truy vấn SQLite được dựng fixture trong bộ nhớ và các fixture tương đương cho câu mô tả API.
- `bank:check -- --docker-image python:3.12-alpine`, `npm run lint`, `npm test`, `npm run build` và `npm run bank:audit` dùng ở checkpoint này. Validation kho Final Review xác nhận cấu trúc bao mã hóa.
- Dedup theo fingerprint, mẫu mã và ngưỡng từ vựng của repository chạy trên toàn bộ 1.500 bản ghi. Kiểm tra trùng về bản chất dựa trên đối chiếu các cặp đã tìm thấy, với phần rà soát thủ công còn tiếp tục.

## Nguồn đối chiếu

- Python built-ins, `str.partition`, thứ tự dict, JSON decoder và deque. [Python built-in types](https://docs.python.org/3.12/library/stdtypes.html) · [json](https://docs.python.org/3.12/library/json.html) · [collections](https://docs.python.org/3/library/collections.html#collections.deque)
- Quy tắc ndarray, alignment/assignment của Pandas và SQLite aggregation, window frame, NULL. [NumPy broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html) · [NumPy argmax](https://numpy.org/doc/stable/reference/generated/numpy.argmax.html) · [pandas CoW 2.3](https://pandas.pydata.org/pandas-docs/version/2.3/user_guide/copy_on_write.html) · [pandas merge](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html) · [SQLite expressions](https://www.sqlite.org/lang_expr.html) · [SQLite aggregates](https://www.sqlite.org/lang_aggfunc.html) · [SQLite windows](https://www.sqlite.org/windowfunctions.html)
- Phân phối và right-censor, cận Chebyshev và cận trị riêng Gershgorin. [NIST distributions](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366.htm) · [NIST censoring](https://www.itl.nist.gov/div898/handbook/apr/section1/apr131.htm) · [MIT Chebyshev](https://ocw.mit.edu/courses/18-200-principles-of-discrete-applied-mathematics-spring-2024/mit18_200_s24_lec09-10.pdf) · [Higham, Gershgorin and diagonal dominance](https://nhigham.com/2021/04/08/what-is-a-diagonally-dominant-matrix/)
- Leakage, target encoding và CV lồng nhau. [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html) · [Target encoder cross-fitting](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_target_encoder_cross_val.html) · [Nested CV](https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html)
- Convolution, loss ổn định, ViT và biến dạng rolling shutter. [PyTorch Conv2d](https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html) · [BCEWithLogitsLoss](https://docs.pytorch.org/docs/stable/generated/torch.nn.BCEWithLogitsLoss.html) · [ViT](https://arxiv.org/abs/2010.11929) · [TorchVision positional interpolation](https://docs.pytorch.org/vision/stable/_modules/torchvision/models/vision_transformer.html#interpolate_embeddings) · [Basler shutter types](https://docs.baslerweb.com/electronic-shutter-types)
- Transformer, top-p, RAG, LoRA, QLoRA, MCP và vận hành. [Attention Is All You Need](https://arxiv.org/abs/1706.03762) · [Nucleus sampling](https://arxiv.org/abs/1904.09751) · [RAG](https://arxiv.org/abs/2005.11401) · [LoRA](https://arxiv.org/abs/2106.09685) · [QLoRA](https://arxiv.org/abs/2305.14314) · [MCP Resources](https://modelcontextprotocol.io/specification/2025-11-25/server/resources) · [Kubernetes probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) · [Docker build context](https://docs.docker.com/build/concepts/context/) · [NIST AI RMF](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf)
