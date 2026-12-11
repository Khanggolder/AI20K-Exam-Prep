# Independent Question Quality Audit

**Hoàn tất đối chiếu nội dung 1.500 câu ngày 11/12/2026.**

Phạm vi là 1.500 câu Approved thuộc ngân hàng AI20K trên commit gốc đợt audit `8076527c9c1ad59c23b913f1ce622753f4245e2c`. Kho AI-TEST/Crown kế thừa và kho Final Review mã hóa nằm ngoài phạm vi này. Codex thực hiện đợt phản biện. Độ khó là đánh giá biên tập, chưa có dữ liệu làm bài để hiệu chuẩn. Phần kiểm chứng thực thi chỉ bao phủ các hành vi có fixture khả thi. Các tình huống thiết kế và kiến thức được đánh giá theo giả thiết trong đề, tài liệu và lập luận của Codex. Chưa có xác minh của chuyên gia con người.

Đợt rà soát đọc đề, lựa chọn và mã với đáp án được ẩn, ghi cách giải, sau đó mở đáp án và đọc giải thích từng lựa chọn. Các cột đáp án trong checkpoint ghi kết quả đối chiếu nội dung trước khi sửa; danh sách vấn đề nêu thay đổi trên bản cuối. Với câu toán, lập luận hoặc phép tính xuất phát từ dữ kiện trong đề. Với câu có mã, dùng stdout, trạng thái hoặc phép thử riêng trong container cô lập khi có thể. Dùng tài liệu tham khảo theo chủ đề và so sánh các cặp câu về thao tác và lập luận cần thiết. Kết quả công cụ dedup được dùng để gợi ý cặp cần đọc. Cùng chủ đề có thể giữ nếu kỹ năng hoặc suy luận được đánh giá khác nhau.

Các lỗi dưới đây tính trên bản gốc của từng câu và có thể chồng nhóm. Hai ID trong một cặp trùng đều được tính vào số câu thuộc cặp. Mỗi cặp có một bản thay thế tại đúng ID cũ.

| Thống kê | Số lượng |
| --- | ---: |
| Số câu trong ngân hàng Approved | 1500 |
| Đã tự giải và đối chiếu đầy đủ | 1500 |
| Câu đúng, không ghi nhận vấn đề trong phạm vi đã đối chiếu đầy đủ | 1174 |
| Sai hoặc thiếu điều kiện khiến đáp án đã ghi không đúng đầy đủ | 6 |
| Lời giải chính hoặc phương án nhiễu có lỗi hoặc thiếu bước quan trọng | 37 |
| Thiếu dữ kiện, import, fixture hoặc giả thiết | 70 |
| Câu mơ hồ | 42 |
| Thuộc 67 cặp trùng bản chất | 132 |
| Lỗi trình bày phương án | 6 |
| Câu đã đổi độ khó | 73 |
| Số câu đã sửa hoặc thay thế | 267 |
| Số câu kiểm chứng bằng thực thi thành công sau sửa | 295 |
| Chưa đủ căn cứ kết luận audit đầy đủ | 0 |

Nhóm Toán đã đối chiếu đầy đủ 200/200. Phạm vi đối chiếu nội dung bao phủ đủ 1.500 ID Approved trong checkpoint này. Độ khó được hiệu chỉnh theo kiến thức tiền đề và số bước suy luận; chưa hiệu chuẩn bằng dữ liệu làm bài.

## Checkpoint theo batch

| Batch | Đầy đủ | Còn lại | Vị trí tiếp tục |
| --- | ---: | ---: | --- |
| seed | 124 | 0 | Hoàn tất đối chiếu nội dung batch |
| 01 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 02 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 03 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 04 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 05 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 06 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 07 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |
| 08 | 112 | 0 | Hoàn tất đối chiếu nội dung batch |
| 09 | 128 | 0 | Hoàn tất đối chiếu nội dung batch |
| 10 | 128 | 0 | Hoàn tất đối chiếu nội dung batch |
| 11 | 126 | 0 | Hoàn tất đối chiếu nội dung batch |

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
| `ai20k-codex-06-bd-11`, `ai20k-codex-06-bd-13` | Thiếu dữ kiện | Có bảng samples trong harness nội bộ nhưng thiếu các giá trị trong đề. Đã nêu bốn dòng 2, NULL, 2, 8. Câu 06-bd-13 sau đó chuyển sang HAVING với fixture đầy đủ. |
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
| `ai20k-codex-03-a-09` | Lời giải | Phải chia tổng cho 4 để lấy trung bình. Lời giải cũ ghi nhầm chia mean cho 4. Đã sửa và khai triển phương sai. |
| `ai20k-codex-03-bp-20` | Thiếu dữ kiện | Quickselect chỉ đạt kỳ vọng tuyến tính với cách phân hoạch phù hợp khi dữ liệu có nhiều khóa trùng. Đã nêu các khóa khác nhau. |
| `ai20k-codex-03-bp-21` | Thiếu dữ kiện | Đồ thị ngưng tụ cần thành phần liên thông mạnh cực đại. Nếu dùng nhóm con tùy ý, kết luận DAG không còn bảo đảm. |
| `ai20k-codex-03-bd-09` | Thiếu dữ kiện | np.clip không biến NaN thành giá trị trong [0,1]. Đã giới hạn bài toán ở mảng số thực hữu hạn. |
| `ai20k-codex-03-bd-10` | Đáp án | Lựa chọn chỉ đưa id_vars/value_vars nên mặc định trả variable/value, không phải subject/score như yêu cầu. Đã bổ sung hai tham số tên cột và kiểm tra kết quả. |
| `ai20k-codex-03-cm-11` | Mơ hồ | “Unlabeled là true negative” lẫn giữa nhãn gốc và ô ma trận nhầm lẫn. Đã viết “tự gán nhãn thực tế âm”. |
| `ai20k-codex-03-cv-05` | Lời giải | Phép giải phương sai tích qᵢkᵢ thiếu giả thiết trung bình 0. Đã nêu kỳ vọng, phương sai và tính độc lập. |
| `ai20k-codex-03-cl-02` | Thiếu dữ kiện | Bước thứ 5 chưa chắc tồn tại khi n không bị chặn dưới. Đã nêu n≥5. |
| `ai20k-codex-03-bp-03`, `ai20k-codex-11-bp-01` | Trùng bản chất | Cùng kiểm tra dấu phẩy trong tuple một phần tử. Giữ câu đối chiếu (5) và (5,), thay câu kia bằng giải mã hai byte hex. |
| `ai20k-codex-03-bp-01`, `ai20k-codex-11-bp-03` | Trùng bản chất | Cùng truy vết range theo start, stop loại trừ và step, chỉ thay ba đối số. Giữ 03-bp-01, thay bài kia bằng str.zfill có dấu. |
| `ai20k-codex-03-bd-01`, `ai20k-codex-11-bd-03` | Trùng bản chất | Cùng đếm số trục bằng ndarray.ndim, chỉ đổi shape. Giữ 03-bd-01, thay bài kia bằng sai phân liền kề np.diff. |
| `ai20k-codex-04-bd-03` | Thiếu dữ kiện | Mask phải là ndarray hoặc một đối tượng có phương thức any; list Python không có. Đã nêu ndarray Boolean. |
| `ai20k-codex-04-bd-12` | Thiếu dữ kiện | Phép chia toán hạng nguyên có thể cắt phần lẻ theo SQL dialect. Đã nêu PostgreSQL và kiểu NUMERIC ở cả hai toán hạng. |
| `ai20k-codex-04-bd-16` | Mơ hồ | Dùng rank có thể không trả đúng ba sản phẩm nếu chính sách tie không khớp. Đã cố định đúng ba sản phẩm, ROW_NUMBER và tie-breaker product_id. |
| `ai20k-codex-04-bd-19` | Mơ hồ | Hai constraint không bảo đảm dimension chứa mọi mã từ một danh mục bên ngoài. Đã giới hạn ràng buộc vào các hàng có trong bảng. |
| `ai20k-codex-03-cm-05`, `ai20k-codex-04-cm-09` | Trùng bản chất | Cùng quy trình chọn siêu tham số trên held-out validation rồi báo cáo ở test. Giữ bài chọn λ, thay bài pruning bằng tính cost-complexity objective. |
| `ai20k-codex-04-cm-12` | Mơ hồ | Một score tuỳ ý không tương đương xác suất dùng trong soft voting chuẩn. Đã xác định trung bình có trọng số của xác suất theo lớp. |
| `ai20k-codex-04-cv-07` | Lời giải | Dừng tính gradient mới không phải điều kiện bắt buộc để trọng số không đổi nếu optimizer không nhận tham số. Đã tách chặn update và tối ưu phần tính gradient. |
| `ai20k-codex-04-cv-10` | Mơ hồ | Hai hộp có giao diện tích 0 và hợp dương nên IoU bằng đúng 0. Đã bỏ từ xấp xỉ. |
| `ai20k-codex-04-cl-03` | Mơ hồ | Perplexity không xác định so sánh trung bình cộng xác suất. Đã xác định trung bình hình học. |
| `ai20k-codex-04-cl-13` | Mơ hồ | Ngày truy xuất không phải căn cứ về hiệu lực nghiệp vụ tại ngày ký. Đã tách ý nghĩa của ngày upload và mốc hiệu lực. |
| `ai20k-codex-04-d-05` | Thiếu dữ kiện | Nhiệm vụ kéo dài cả ngày cần hai khe chạy đồng thời nếu ghép hai nhiệm vụ trên một máy. Đã nêu số khe. |
| `ai20k-codex-04-d-06` | Mơ hồ | Từ “Say” thừa ở đầu câu. Đã bỏ. |
| `ai20k-codex-05-bp-05` | Mơ hồ | Từ “trình duyệt” không liên quan tới snippet Python. Đã sửa cách gọi. |
| `ai20k-codex-05-bp-15` | Thiếu dữ kiện | Diff[r+1] vượt mảng nếu r=n−1 và chưa cấp ô n. Đã ghi điều kiện biên, allocate n+1 và lấy prefix sum n ô. |
| `ai20k-codex-05-bd-10` | Đáp án | Phương án cũ gộp string dù đề cần nullable Int64 và bỏ qua độ chính xác đã mất sau float64. Đã chuyển yêu cầu về lúc đọc nguồn và kiểm tra với ID >2⁵³. |
| `ai20k-codex-05-bd-11` | Thiếu dữ kiện | Cần id=4 là duy nhất để truy vấn trả một kết quả. Đã thêm khóa chính. |
| `ai20k-c-group-cv`, `ai20k-codex-05-cm-14` | Trùng bản chất | Cùng quy trình giữ nhóm thực thể trong một split để tránh rò train/test. Giữ câu bệnh nhân, thay câu giao dịch bằng phép tính IPS. |
| `ai20k-codex-05-cl-14` | Lời giải | Kết quả tool của revision cũ có thể trả muộn sau khi đổi input. Đã nêu so sánh revision và xử lý hủy trong rubric. |
| `ai20k-codex-05-ci-02` | Đáp án | Mốc ghi bảng mới không chứng minh dữ liệu nguồn mới. Max toàn bảng có thể che partition trễ. Đã yêu cầu watermark theo partition. |
| `ai20k-codex-05-ci-07` | Lời giải | Accounting sau thực thi có thể vượt ngân sách khi nhiều job đang chạy. Đã bổ sung giữ chỗ nguyên tử, cận theo job và thời hạn chạy. |
| `ai20k-codex-02-bp-06`, `ai20k-codex-06-bp-01` | Trùng bản chất | Cùng bẫy kiểm tra truthiness của container không rỗng. Thay bằng cách tính lũy thừa modulo bằng pow ba đối số. |
| `ai20k-codex-01-bp-09`, `ai20k-codex-06-bp-10` | Trùng bản chất | Cùng kiểm tra bound method tự truyền instance. Thay bằng gọi callback còn một đối số với functools.partial. |
| `ai20k-b-mock-time`, `ai20k-codex-06-bp-20` | Trùng bản chất | Cùng cách tiêm đồng hồ giả vào kiểm thử. Thay bằng chọn fixture cho ngoại lệ năm thế kỷ trong lịch Gregory. |
| `ai20k-codex-06-bd-15` | Thiếu dữ kiện | Nêu timestamp khác NULL và tie-breaker để truy vấn chọn một hàng ổn định. |
| `ai20k-codex-06-cm-11` | Thiếu dữ kiện, Lời giải | Ấn định top-k không rỗng và hoán vị đều để kỳ vọng precision đúng bằng prevalence. |
| `ai20k-codex-06-cm-15` | Lời giải | Mô tả đúng thiếu hỗ trợ cho hành động mà policy mới có thể chọn. |
| `ai20k-codex-06-cm-16` | Mơ hồ | Phân biệt tối ưu worst-group với heuristic đổi trọng số cố định. |
| `ai20k-codex-06-cv-13` | Thiếu dữ kiện | Cố định RNN một chiều, padding cuối và chuỗi không rỗng để chọn hidden state theo độ dài. |
| `ai20k-codex-06-cl-03` | Mơ hồ | Nêu maximum likelihood của cả chuỗi và phép phân rã theo token. |
| `ai20k-codex-01-a-19`, `ai20k-codex-06-cl-13` | Trùng bản chất | Cùng phép trung bình có trọng số theo số mẫu của microbatch. Thay bằng hiệu chỉnh hệ số khi DDP lấy trung bình gradient qua các rank. |
| `ai20k-codex-02-ci-04`, `ai20k-codex-06-ci-08` | Trùng bản chất | Cùng bài cô lập tenant bằng lập lịch công bằng. Thay bằng xác minh phép đo thời gian cho GPU thực thi bất đồng bộ. |
| `ai20k-codex-07-bp-13` | Thiếu dữ kiện | Chỉ số k tính từ 1 và không lớn hơn chiều dài list. |
| `ai20k-codex-07-bp-18` | Đáp án, Thiếu dữ kiện | Cả O(n log n) và O(n²) là cận trên. Nêu chi phí ngoài đệ quy Θ(n) và hỏi bậc tăng chặt. |
| `ai20k-codex-07-bp-24` | Mơ hồ | Cố định miền ký tự để sorted trùng thứ tự được yêu cầu, không ngầm dùng collation theo ngôn ngữ. |
| `ai20k-codex-07-bd-09` | Lời giải | Nêu rõ giá trị còn thiếu ở cả hai phía vẫn thiếu khi Series.add dùng fill_value. |
| `ai20k-codex-07-bd-13` | Thiếu dữ kiện | EXISTS không tự loại trùng ở phía bảng khách, nên cần mã khách duy nhất. |
| `ai20k-codex-07-bd-15` | Thiếu dữ kiện | UNIQUE có thể cho nhiều cặp với NULL. Nêu khóa thành phần đều NOT NULL. |
| `ai20k-codex-07-cm-08` | Trình bày phương án | Bỏ ký tự thừa khỏi lời giải lựa chọn C. |
| `ai20k-codex-07-cv-01` | Thiếu dữ kiện | Giới hạn phát biểu vào hàm thực, tránh bão hòa do làm tròn trên máy. |
| `ai20k-codex-04-cl-07`, `ai20k-codex-07-cl-04` | Trùng bản chất | Cùng cách chấp nhận diễn đạt tương đương với exact match. Thay bằng nhiệm vụ fill-in-the-middle quan sát được cả hai vế. |
| `ai20k-codex-01-cl-12`, `ai20k-codex-07-ci-01` | Trùng bản chất | Cùng kiến thức HTTP 200 không xác nhận kết quả nghiệp vụ. Thay bằng conditional GET và mục đích của 304. |
| `ai20k-codex-01-ci-02`, `ai20k-codex-07-ci-03` | Trùng bản chất | Cùng khóa digest cho weight và pipeline tiền xử lý. Thay bằng chọn manifest Docker theo kiến trúc. |
| `ai20k-codex-07-d-01` | Mơ hồ | Phân biệt số giao dịch bị lỗi với số lần lỗi có thể lặp trên một giao dịch. |
| `ai20k-d-privacy-k`, `ai20k-codex-07-d-13` | Trùng bản chất | Cùng rủi ro tái định danh khi nối bảng có quasi-identifier. Thay bằng suy ra ô bị ẩn bằng tổng và ô còn lại. |
| `ai20k-codex-08-bp-08` | Thiếu dữ kiện | Chỉ rõ giờ nguồn phải ánh xạ duy nhất sang instant, hoặc cần policy phân giải DST. |
| `ai20k-codex-08-bp-12` | Trình bày phương án | Sửa typo và nêu lý do BFS không thay việc biểu diễn cạnh trọng số 0. |
| `ai20k-codex-05-bp-17`, `ai20k-codex-08-bp-14` | Trùng bản chất | Cùng kỹ thuật bỏ mục heap lỗi thời ở lúc pop. Thay bằng kiểm soát bộ nhớ heap khi lazy deletion để lại nhiều tombstone. |
| `ai20k-codex-08-bd-10` | Thiếu dữ kiện | Cố định cận theo UTC và cùng năm để điều kiện khoảng thời gian xác định. |
| `ai20k-codex-08-cm-04` | Mơ hồ | Phân biệt score càng cao càng tốt và loss càng thấp càng tốt. |
| `ai20k-codex-08-cm-05` | Lời giải | Lý do nhiễu phải phù hợp cả isotonic dạng bậc và nội suy tuyến tính. |
| `ai20k-codex-08-cv-06` | Thiếu dữ kiện | Chỉ rõ stride và dilation đều 1 cùng phép căn output, để receptive field đúng ba thời điểm yêu cầu. |
| `ai20k-codex-01-cv-06`, `ai20k-codex-08-cv-10` | Trùng bản chất | Cùng chẩn đoán BatchNorm dùng thống kê batch trong inference/fine-tune. Thay bằng phân biệt trục của phép chuẩn hóa thủ công. |
| `ai20k-codex-01-ci-08`, `ai20k-codex-08-cl-06` | Trùng bản chất | Cùng cách triển khai đồng bộ encoder/index khi embedding thay đổi. Thay bằng cơ chế speculative decoding kiểm tra bản nháp. |
| `ai20k-c-rag-eval`, `ai20k-codex-08-cl-08` | Trùng bản chất | Cùng rubric hỗ trợ claim và căn cứ citation. Thay bằng ca tính riêng tỷ lệ mâu thuẫn và tỷ lệ thiếu căn cứ. |
| `ai20k-codex-05-cl-14`, `ai20k-codex-08-cl-12` | Trùng bản chất | Cùng cách chặn kết quả tool thuộc revision cũ. Thay bằng điều kiện hoàn tất với nguồn bắt buộc và nguồn bổ sung. |
| `ai20k-codex-08-cl-13` | Lời giải | Nêu rõ kiểm tra ở mọi bước redirect trước khi fetch để không chạm đích ngoài phạm vi. |
| `ai20k-codex-08-ci-06` | Trình bày phương án | Sửa lỗi chính tả trong lựa chọn B. |
| `ai20k-c-latency-batch`, `ai20k-codex-08-ci-08` | Trùng bản chất | Cùng chỉ định max batch và max queue delay. Thay bằng tính thời điểm flush theo deadline trừ thời gian phục vụ. |
| `ai20k-codex-02-d-14`, `ai20k-codex-08-d-08` | Trùng bản chất | Cùng cách đo khối lượng hậu kiểm theo giờ chuyên viên và số ca. Thay bằng ước lượng lỗi bị bỏ sót qua mẫu ngẫu nhiên nhóm không cảnh báo. |
| `ai20k-codex-09-bp-01` | Lời giải | Diễn đạt lại lý do chuỗi rỗng hợp lệ cho toán tử in. |
| `ai20k-codex-09-bp-07` | Lời giải | Nêu đúng cơ chế ABCMeta và TypeError khi còn phương thức abstract. |
| `ai20k-codex-09-bp-13` | Thiếu dữ kiện, Lời giải | Nêu trạng thái stack và quy tắc pop lặp lại của shunting-yard. |
| `ai20k-codex-09-bd-02` | Mơ hồ | Chỉ rõ hàm NumPy và cách mã hóa percentile 95. |
| `ai20k-codex-01-a-19`, `ai20k-codex-09-cm-03` | Trùng bản chất | Thay phép gộp trung bình có trọng số bằng kiểm tra tác động của PCA whitening lên trục có phương sai nhỏ. |
| `ai20k-codex-06-cm-07`, `ai20k-codex-09-cm-07` | Trùng bản chất | Thay cách báo nhiều seed bằng phép tính ảnh hưởng của tương quan sai số lên ensemble. |
| `ai20k-codex-09-cm-09` | Mơ hồ, Lời giải | Phân biệt các điểm chạm biên với các mẫu có hệ số đối ngẫu dương trong trường hợp suy biến. |
| `ai20k-codex-09-cm-12` | Thiếu dữ kiện, Lời giải | Ghi rõ cách tính hòa và điều kiện có đủ hai lớp khi diễn giải ROC-AUC. |
| `ai20k-c-feature-parity`, `ai20k-codex-08-cv-04`, `ai20k-codex-09-cm-13` | Trùng bản chất | Thay training-serving parity chung bằng bài suy hệ số linear từ feature đã chuẩn hóa. |
| `ai20k-codex-09-cm-19` | Mơ hồ | Phân biệt việc phân bố lớp thay đổi với việc lớp chiếm đa số thay đổi. |
| `ai20k-codex-06-cm-03`, `ai20k-codex-09-cm-20` | Trùng bản chất | Thay lỗi map lớp khi deploy bằng cách nối xác suất có điều kiện ở hai tầng phân loại. |
| `ai20k-codex-09-cv-07` | Thiếu dữ kiện, Lời giải | Chiều sau output projection không tự xác định tổng chiều của concat. Chỉ rõ chiều trước chiếu. |
| `ai20k-codex-09-cv-12` | Mơ hồ | Sửa lỗi từ thừa trong mô tả vị trí pixel theo flow forward. |
| `ai20k-codex-09-cv-16` | Lời giải | Các sigmoid riêng cho xác suất biên từng nhãn, không giả định độc lập thống kê giữa các nhãn. |
| `ai20k-codex-09-cl-11` | Mơ hồ, Lời giải | Sửa lỗi mã hóa và nêu đủ hành vi buffer khi marker dừng vắt qua chunk. |
| `ai20k-codex-09-ci-04` | Thiếu dữ kiện, Lời giải | Nêu môi trường CUDA/PyTorch và lựa chọn process start được hỗ trợ. |
| `ai20k-codex-09-d-12` | Mơ hồ | Hỏi độ đủ của bằng chứng để kết luận chất lượng giữa hai nhóm, chưa dùng accuracy để suy ra fairness tổng thể. |
| `ai20k-codex-09-coding-runs` | Mơ hồ | Làm rõ nhóm dài 1 vẫn phải xuất cặp [ký tự, 1] như ví dụ. |
| `ai20k-codex-10-bp-02` | Thiếu dữ kiện | Nêu rõ cạnh mới giữa hai đỉnh khác nhau trong đồ thị đơn, tránh mơ hồ với event trùng lặp. |
| `ai20k-codex-10-bp-06` | Lời giải | Sửa diễn đạt sai về list và phân biệt kiểu bool với int khi in. |
| `ai20k-b-stable-sort`, `ai20k-codex-10-bp-12` | Trùng bản chất | Câu định nghĩa stable sort trùng câu seed. Thay bằng dự đoán thứ tự khi ghép hai lượt sort ổn định. |
| `ai20k-codex-10-bp-13` | Thiếu dữ kiện | Nêu thời điểm snapshot và phần tử bất biến để bản sao nông đủ. |
| `ai20k-codex-10-bd-02` | Lời giải | Sửa cụm từ lỗi hiển thị và nêu cách copy cho mảng số. |
| `ai20k-codex-10-bd-04` | Thiếu dữ kiện | Phân biệt astype(str) trên pandas 2.x với thay đổi hành vi ở pandas 3.0. |
| `ai20k-codex-10-cm-01` | Mơ hồ, Lời giải | Dùng signed functional margin và nêu đúng bài toán tối ưu có ràng buộc. |
| `ai20k-codex-10-cm-03` | Thiếu dữ kiện | Bổ sung L1, giới hạn trọng số và cấu hình để công thức trọng số lá áp dụng. |
| `ai20k-codex-09-cm-07`, `ai20k-codex-10-cm-04` | Trùng bản chất | Thay nhận xét phương sai ensemble tương quan bằng diễn giải phản ví dụ của đường cong học. |
| `ai20k-codex-08-cm-04`, `ai20k-codex-10-cm-08` | Trùng bản chất, Thiếu dữ kiện | Thay kết luận từ điểm validation tăng theo kích thước mẫu bằng chẩn đoán khoảng dao động khi các fold chồng lấp. |
| `ai20k-codex-01-a-19`, `ai20k-codex-10-cm-19` | Trùng bản chất | Thay phép trung bình có trọng số bằng tính kích thước hiệu dụng của mẫu có trọng số. |
| `ai20k-codex-09-cv-10`, `ai20k-codex-10-cv-09` | Trùng bản chất | Thay kiến trúc FPN cho vật thể nhỏ bằng chẩn đoán phụ thuộc nền ở bộ phân loại ảnh. |
| `ai20k-codex-03-cm-10`, `ai20k-codex-10-cv-10` | Trùng bản chất | Thay lại câu đánh giá nhãn thứ bậc bằng kiểm tính nhất quán của mô hình ngưỡng tích lũy. |
| `ai20k-codex-09-cv-03`, `ai20k-codex-10-cv-18` | Trùng bản chất | Thay phép tính chiều hiệu dụng cùng công thức bằng bài về bước nhảy trường tiếp nhận qua stride. |
| `ai20k-codex-09-cl-10`, `ai20k-codex-10-cl-13` | Trùng bản chất | Thay length bias của tổng log-prob bằng tính đúng của FSA masking theo trạng thái và token đa ký tự. |
| `ai20k-codex-01-ci-06`, `ai20k-codex-10-ci-02` | Trùng bản chất | Thay error budget tổng tháng bằng tỷ lệ đốt ngân sách của một cửa sổ quan sát. |
| `ai20k-codex-09-ci-06`, `ai20k-codex-10-ci-04` | Trùng bản chất | Thay ưu tiên tác vụ theo deadline bằng phép tách head-of-line của hàng đợi theo tenant. |
| `ai20k-codex-10-ci-05` | Mơ hồ | Nêu trần hai replica chỉ cho bộ nhớ tĩnh, không khẳng định hai replica phục vụ được. |
| `ai20k-codex-02-ci-08`, `ai20k-codex-10-ci-06` | Trùng bản chất | Thay bỏ việc quá hạn bằng định lượng khuếch đại số attempt từ retry lồng nhau. |
| `ai20k-codex-09-d-12`, `ai20k-codex-10-d-07` | Trùng bản chất | Thay kết luận từ ba mẫu bằng bài kiểm tác động của mẫu thiếu nhãn kết quả. |
| `ai20k-codex-07-d-06`, `ai20k-codex-10-d-13` | Trùng bản chất | Thay thu mẫu đại diện sau phản hồi tự chọn bằng suy luận với randomized response có quy tắc xác định. |
| `ai20k-codex-10-coding-pair-count` | Mơ hồ | Làm rõ cặp giá trị có thể bằng nhau miễn dùng hai vị trí; công khai ràng buộc độ phức tạp đã dùng để chấm. |
| `ai20k-b-prefix`, `ai20k-codex-11-bp-14` | Trùng bản chất | Thay câu tính một hiệu prefix sums bằng phép tìm số đoạn đích có phần tử âm. |
| `ai20k-codex-11-bd-04` | Thiếu dữ kiện | Nêu fixture đầy đủ và id là khóa để truy vấn thực thi và có đúng một kết quả. |
| `ai20k-b-sql-antijoin`, `ai20k-codex-11-bd-08` | Trùng bản chất | Thay bài NOT EXISTS với NULL bằng chẩn đoán chọn nhầm cột nullable để nhận diện hàng được bổ sung NULL bởi LEFT JOIN. |
| `ai20k-codex-03-cm-03`, `ai20k-codex-11-cm-05` | Trùng bản chất | Thay nhận diện false negative bằng phân biệt điều kiện trên hàng thật và cột dự đoán của confusion matrix. |
| `ai20k-codex-08-cm-15`, `ai20k-codex-11-cm-10` | Trùng bản chất | Thay câu chọn tập hiệu chỉnh bằng bài đọc dấu độ dốc logistic calibrator và hệ quả cho ranking. |
| `ai20k-codex-11-cm-13` | Thiếu dữ kiện, Lời giải | Nêu xác suất hậu nghiệm, chi phí hằng, hành động không ràng buộc và ngưỡng tối ưu. |
| `ai20k-codex-01-cm-09`, `ai20k-codex-11-cm-21` | Trùng bản chất | Thay đánh giá importance trên cặp bản sao bằng so sánh effect dị biệt bị che trong đường trung bình. |
| `ai20k-codex-11-cm-08`, `ai20k-codex-11-cv-03` | Trùng bản chất | Thay tên thao tác suy luận phổ thông bằng kiểm tra công dụng của skip connection trong phân đoạn. |
| `ai20k-codex-10-bp-08`, `ai20k-codex-11-cv-05` | Trùng bản chất | Thay phép đếm pixel bằng chuyển tọa độ box qua tiền xử lý letterbox. |
| `ai20k-codex-06-cv-09`, `ai20k-codex-11-cv-10` | Trùng bản chất | Thay chẩn đoán RGB/BGR bằng lỗi viền khi nội suy ảnh có alpha. |
| `ai20k-codex-11-cv-11` | Thiếu dữ kiện | Giới hạn yêu cầu vào nguồn ngẫu nhiên của PyTorch Dropout, tránh hứa toàn bộ inference bitwise deterministic. |
| `ai20k-codex-11-cv-15` | Mơ hồ, Lời giải | Nêu loss distillation theo phân phối softmax ở cùng temperature và chiều KL. |
| `ai20k-codex-09-cl-01`, `ai20k-codex-11-cl-05` | Trùng bản chất | Thay nhận diện tác vụ sentiment bằng bài phân tích phủ định và đối tượng trong aspect sentiment. |
| `ai20k-codex-09-d-09`, `ai20k-codex-11-cl-17` | Trùng bản chất | Thay bài đối chiếu đơn vị bằng bài so phạm vi của con số và mẫu số giữa các phiên bản. |
| `ai20k-codex-01-ci-01`, `ai20k-codex-11-ci-04` | Trùng bản chất | Thay định nghĩa readiness bằng phân tích khác biệt giữa startup probe và liveness của Kubernetes. |
| `ai20k-codex-03-ci-03`, `ai20k-codex-10-bp-04`, `ai20k-codex-11-ci-05` | Trùng bản chất | Thay benchmark cold/warm bằng yêu cầu sizing nếu có số liệu cả hai nhóm. |
| `ai20k-codex-01-ci-07`, `ai20k-codex-11-ci-08` | Trùng bản chất | Thay retry jitter thông thường bằng phân loại lỗi theo contract trước khi tiêu retry budget. |
| `ai20k-codex-11-ci-10` | Thiếu dữ kiện, Lời giải | Làm rõ idempotency ở đích thực thi và fencing chống worker chậm áp lại trạng thái cũ. |
| `ai20k-codex-11-cl-04`, `ai20k-codex-11-d-07` | Trùng bản chất | Thay trạng thái chờ duyệt bằng phân tích approval hết hiệu lực sau khi nội dung đổi phiên bản. |
| `ai20k-codex-10-d-14`, `ai20k-codex-11-d-08` | Trùng bản chất | Thay xếp hạng bắc cầu toàn phần bằng xác định quan hệ chưa được suy ra trong thứ tự bộ phận. |
| `ai20k-codex-03-d-03`, `ai20k-codex-11-d-09` | Trùng bản chất | Thay chênh lệch điểm phần trăm bằng tính điểm hòa vốn của pilot với chi phí cố định. |
| `ai20k-codex-10-cl-05`, `ai20k-codex-11-d-14` | Trùng bản chất | Thay kiểm claim từng phần bằng kiểm mẫu số trong báo cáo audit đã thay rubric. |
| `ai20k-codex-09-d-07`, `ai20k-codex-11-d-18` | Trùng bản chất, Thiếu dữ kiện | Thay chuẩn hóa theo dải khi không có common support bằng câu nhận diện thiếu dữ liệu để so trong cùng dải. |
| `ai20k-codex-11-coding-rotate-grid` | Mơ hồ | Công khai chi phí phụ ngoài ma trận đầu ra và cách tính trường hợp không có ô. |
| `ai20k-codex-11-coding-meeting-peak` | Mơ hồ, Lời giải | Công khai độ phức tạp và giải thích vì sao đỉnh nhu cầu đồng thời đạt được bằng xếp phòng tham lam. |

| `ai20k-b-sql-count`, `ai20k-codex-06-bd-13` | Trùng bản chất | Cùng fixture và quy tắc COUNT(cột) bỏ NULL. Giữ câu seed, thay câu batch 06 bằng lọc nhóm với hai điều kiện HAVING. |
| `ai20k-codex-01-bd-14`, `ai20k-codex-09-bd-05` | Trùng bản chất | Cùng fixture và cùng quy tắc SUM bỏ NULL; thêm bình phương chưa đổi bản chất. Thay câu batch 09 bằng giao tập hợp có NULL. |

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
| `ai20k-codex-03-bp-20` | Expert → Hard |
| `ai20k-codex-03-bp-21` | Expert → Hard |
| `ai20k-codex-03-cv-07` | Hard → Medium |
| `ai20k-codex-03-cv-11` | Expert → Medium |
| `ai20k-codex-04-a-14` | Expert → Hard |
| `ai20k-codex-04-bp-08` | Expert → Medium |
| `ai20k-codex-04-bd-16` | Expert → Hard |
| `ai20k-codex-04-cm-07` | Expert → Hard |
| `ai20k-codex-04-cv-11` | Expert → Hard |
| `ai20k-codex-04-cl-16` | Expert → Medium |
| `ai20k-codex-04-ci-07` | Expert → Hard |
| `ai20k-codex-05-a-15` | Expert → Hard |
| `ai20k-codex-05-bp-10` | Expert → Hard |
| `ai20k-codex-05-bp-11` | Expert → Medium |
| `ai20k-codex-05-bd-05` | Hard → Medium |
| `ai20k-codex-05-bd-16` | Expert → Medium |
| `ai20k-codex-05-bd-18` | Expert → Hard |
| `ai20k-codex-05-cm-12` | Expert → Hard |
| `ai20k-codex-05-cv-05` | Expert → Hard |
| `ai20k-codex-05-cv-08` | Expert → Hard |
| `ai20k-codex-06-bp-17` | Expert → Hard |
| `ai20k-codex-06-bp-22` | Expert → Hard |
| `ai20k-codex-06-bd-15` | Expert → Hard |
| `ai20k-codex-06-bd-18` | Expert → Hard |
| `ai20k-codex-06-cv-12` | Expert → Hard |
| `ai20k-codex-06-cv-13` | Expert → Hard |
| `ai20k-codex-06-cl-15` | Expert → Hard |
| `ai20k-codex-06-ci-07` | Expert → Hard |
| `ai20k-codex-07-a-16` | Hard → Easy |
| `ai20k-codex-07-a-20` | Expert → Hard |
| `ai20k-codex-07-bp-15` | Expert → Hard |
| `ai20k-codex-07-bp-21` | Expert → Hard |
| `ai20k-codex-07-bd-17` | Expert → Hard |
| `ai20k-codex-07-cm-13` | Expert → Hard |
| `ai20k-codex-07-cv-10` | Expert → Hard |
| `ai20k-codex-07-ci-06` | Hard → Medium |
| `ai20k-codex-07-d-13` | Expert → Hard |
| `ai20k-codex-08-a-15` | Expert → Hard |
| `ai20k-codex-08-bp-07` | Expert → Hard |
| `ai20k-codex-08-bp-15` | Expert → Hard |
| `ai20k-codex-08-bp-18` | Hard → Easy |
| `ai20k-codex-08-bd-14` | Expert → Hard |
| `ai20k-codex-08-cm-13` | Expert → Hard |
| `ai20k-codex-08-cm-14` | Expert → Hard |
| `ai20k-codex-08-cv-09` | Expert → Hard |
| `ai20k-codex-08-cv-10` | Expert → Hard |
| `ai20k-codex-08-cl-15` | Expert → Hard |
| `ai20k-codex-08-cl-17` | Expert → Hard |
| `ai20k-codex-08-ci-08` | Expert → Medium |
| `ai20k-codex-08-ci-09` | Expert → Hard |
| `ai20k-codex-08-d-08` | Medium → Hard |
| `ai20k-codex-09-bp-12` | Expert → Hard |
| `ai20k-codex-10-a-08` | Hard → Easy |
| `ai20k-codex-10-ci-08` | Hard → Easy |
| `ai20k-codex-10-d-15` | Hard → Medium |
| `ai20k-codex-11-a-06` | Medium → Hard |
| `ai20k-codex-11-a-10` | Expert → Hard |

**Easy** 307 · **Medium** 543 · **Hard** 558 · **Expert** 92


## Thực thi và kiểm tra repository

- Xác minh độc lập bằng Docker tắt mạng, không mount workspace. Python chạy với filesystem read-only và user không đặc quyền. CPython 3.12.16, NumPy 2.4.6, Pandas 2.3.3, SQLite 3.54.1, PostgreSQL 17.11.
- Với mã Python, đối chiếu stdout hoặc trạng thái và chạy thêm fixture trên 7 lời giải coding. Bản gốc báo 6 `NameError` trong các snippet được thử. Bản sửa khớp kết quả dự kiến của 127 ID, gồm truy vấn SQLite được dựng fixture trong bộ nhớ và các fixture tương đương cho câu mô tả API.
- Lint, validation, 82 bài test và build đều đạt. Validation kho Final Review xác nhận cấu trúc bao mã hóa.
- `npm run bank:check -- --docker-image python:3.12-alpine` báo 1.500 câu độc lập và 205 kiểm tra tự động đạt, với 0 kiểm tra Python bị bỏ qua. `npm run bank:audit` báo 0 bản ghi Approved sai schema và 0 cặp cần xử lý theo cấu hình dedup của repository.
- Dedup theo fingerprint, mẫu mã và ngưỡng từ vựng của repository chạy trên toàn bộ 1.500 bản ghi. Kiểm tra trùng về bản chất dựa trên đối chiếu các cặp đã tìm thấy, qua từng batch và thêm một vòng rà 41 cặp được xếp hạng gần nhau theo từ vựng trên toàn bộ ngân hàng. Hai câu SQL được thay và chạy lại sau vòng này. Các phép so sánh hỗ trợ phát hiện trùng, chưa bảo đảm tìm được mọi cặp diễn giải giống nhau.

- Các đợt tiếp nối kiểm chứng bằng CPython, NumPy, Pandas hoặc SQLite trong container cách ly và đưa tổng số ID đã thực thi thành công lên 295. Phạm vi theo ID được ghi trong checkpoint TSV.

## Nguồn đối chiếu

- Python built-ins, `str.partition`, thứ tự dict, JSON decoder và deque. [Python built-in types](https://docs.python.org/3.12/library/stdtypes.html) · [json](https://docs.python.org/3.12/library/json.html) · [collections](https://docs.python.org/3/library/collections.html#collections.deque)
- Quy tắc ndarray, alignment/assignment của Pandas và SQLite aggregation, window frame, NULL. [NumPy broadcasting](https://numpy.org/doc/stable/user/basics.broadcasting.html) · [NumPy argmax](https://numpy.org/doc/stable/reference/generated/numpy.argmax.html) · [pandas CoW 2.3](https://pandas.pydata.org/pandas-docs/version/2.3/user_guide/copy_on_write.html) · [pandas merge](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html) · [SQLite expressions](https://www.sqlite.org/lang_expr.html) · [SQLite aggregates](https://www.sqlite.org/lang_aggfunc.html) · [SQLite windows](https://www.sqlite.org/windowfunctions.html)
- Phân phối và right-censor, cận Chebyshev và cận trị riêng Gershgorin. [NIST distributions](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366.htm) · [NIST censoring](https://www.itl.nist.gov/div898/handbook/apr/section1/apr131.htm) · [MIT Chebyshev](https://ocw.mit.edu/courses/18-200-principles-of-discrete-applied-mathematics-spring-2024/mit18_200_s24_lec09-10.pdf) · [Higham, Gershgorin and diagonal dominance](https://nhigham.com/2021/04/08/what-is-a-diagonally-dominant-matrix/)
- Leakage, target encoding và CV lồng nhau. [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html) · [Target encoder cross-fitting](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_target_encoder_cross_val.html) · [Nested CV](https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html)
- Convolution, loss ổn định, ViT và biến dạng rolling shutter. [PyTorch Conv2d](https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html) · [BCEWithLogitsLoss](https://docs.pytorch.org/docs/stable/generated/torch.nn.BCEWithLogitsLoss.html) · [ViT](https://arxiv.org/abs/2010.11929) · [TorchVision positional interpolation](https://docs.pytorch.org/vision/stable/_modules/torchvision/models/vision_transformer.html#interpolate_embeddings) · [Basler shutter types](https://docs.baslerweb.com/electronic-shutter-types)
- Transformer, top-p, RAG, LoRA, QLoRA, MCP và vận hành. [Attention Is All You Need](https://arxiv.org/abs/1706.03762) · [Nucleus sampling](https://arxiv.org/abs/1904.09751) · [RAG](https://arxiv.org/abs/2005.11401) · [LoRA](https://arxiv.org/abs/2106.09685) · [QLoRA](https://arxiv.org/abs/2305.14314) · [MCP Resources](https://modelcontextprotocol.io/specification/2025-11-25/server/resources) · [Kubernetes probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) · [Docker build context](https://docs.docker.com/build/concepts/context/) · [NIST AI RMF](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf)
- Phép sai phân và đổi dạng bảng, isolation theo snapshot, Group Normalization và tail-based sampling. [NumPy diff](https://numpy.org/doc/stable/reference/generated/numpy.diff.html) · [Pandas melt](https://pandas.pydata.org/docs/reference/api/pandas.melt.html) · [PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html) · [Group Normalization](https://arxiv.org/abs/1803.08494) · [OpenTelemetry sampling](https://opentelemetry.io/docs/concepts/sampling/)
- Phép chia số trong SQL, cost-complexity pruning và cảnh báo error budget. [PostgreSQL numeric operators](https://www.postgresql.org/docs/current/functions-math.html) · [scikit-learn tree pruning](https://scikit-learn.org/stable/modules/tree.html#minimal-cost-complexity-pruning) · [Google SRE alerting on SLOs](https://sre.google/workbook/alerting-on-slos/)
- Số nguyên nullable, conformal prediction, IPS, AdamW và định danh tool. [Pandas nullable integers](https://pandas.pydata.org/docs/user_guide/integer_na.html) · [Conformal prediction](https://arxiv.org/abs/2107.07511) · [Dudík et al.](https://arxiv.org/abs/1103.4601) · [Decoupled Weight Decay](https://arxiv.org/abs/1711.05101) · [MCP Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- Quy tắc Python, chuẩn hóa theo token, đo thời gian GPU và phiên bản container. [Python built-ins](https://docs.python.org/3.12/library/functions.html) · [Dataclasses](https://docs.python.org/3.12/library/dataclasses.html) · [Gradient accumulation](https://huggingface.co/blog/gradient_accumulation) · [CUDA events](https://docs.nvidia.com/cuda/cuda-runtime-api/cuda_runtime_api/group__CUDART__EVENT.html) · [Docker multi-platform](https://docs.docker.com/build/building/multi-platform/)
- Phép nhóm và phạm vi SQL, hiệu chỉnh xác suất, giao thức HTTP và hạn chế suy ra ô nhỏ. [PostgreSQL table expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html) · [scikit-learn calibration](https://scikit-learn.org/stable/modules/calibration.html) · [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110#name-304-not-modified) · [ABS disclosure control](https://www.abs.gov.au/statistics/understanding-statistics/data-confidentiality-guide/treating-aggregate-data)
- Fill-in-the-middle, speculative decoding, xếp hạng và khả năng MCP. [FIM](https://arxiv.org/abs/2207.14255) · [Speculative decoding](https://arxiv.org/abs/2211.17192) · [NDCG](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html) · [MCP lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle) · [Prometheus label cardinality](https://prometheus.io/docs/practices/naming/)
- Hard-margin SVM, trọng số lá boosting, phụ thuộc từng cá thể và cơ chế ghi nhãn trong PU learning. [Stanford CS229](https://cs229.stanford.edu/notes2020spring/cs229-notes3.pdf) · [XGBoost](https://xgboost.readthedocs.io/en/stable/tutorials/model.html) · [scikit-learn PDP và ICE](https://scikit-learn.org/stable/modules/partial_dependence.html) · [Elkan và Noto](https://cseweb.ucsd.edu/~elkan/posonly.pdf)
- Điều kiện khởi tạo CUDA, chia chiều attention, dropout, SyncBatchNorm và xử lý kênh alpha khi nội suy. [PyTorch multiprocessing](https://docs.pytorch.org/docs/stable/notes/multiprocessing.html) · [MultiheadAttention](https://docs.pytorch.org/docs/stable/generated/torch.nn.MultiheadAttention.html) · [Dropout](https://docs.pytorch.org/docs/stable/generated/torch.nn.Dropout) · [SyncBatchNorm](https://docs.pytorch.org/docs/main/generated/torch.nn.SyncBatchNorm.html) · [W3C CSS Color, nội suy có alpha](https://www.w3.org/TR/css-color-4/#interpolation-alpha)
- Định dạng chat, kiểm thiên lệch vị trí của LLM judge và thay đổi kiểu chuỗi Pandas theo phiên bản. [Hugging Face chat templates](https://huggingface.co/docs/transformers/main/en/chat_template_advanced) · [MT-Bench và Chatbot Arena](https://arxiv.org/abs/2306.05685) · [Pandas StringDtype](https://pandas.pydata.org/pandas-docs/stable/user_guide/migration-3-strings.html)
