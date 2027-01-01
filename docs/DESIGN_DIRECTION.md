# DESIGN DIRECTION

> Bản **định hướng**, chưa phải bản khóa. Khi bắt đầu làm giao diện, **gọi skill `frontend-design`** và làm theo quy trình của nó: lập kế hoạch token (màu/chữ/bố cục) → tự phản biện xem có rơi vào lối mòn không → rồi mới code. Ghi quyết định cuối vào cuối file này.

## Yêu cầu của người dùng
Sáng tạo, không tẻ nhạt, **không "AI slop"**. Trực quan. Ba trụ cột Điện/Lạnh/Mạng phải rõ ràng.

## Chủ đề (nơi các lựa chọn thiết kế phải đến từ đó)
Data center là **hạ tầng công nghiệp**: phòng máy lạnh, hành lang kỹ thuật, bảng nhãn đường ống, mã màu cáp, tủ điện, sơ đồ một sợi (single-line diagram), bản vẽ mặt cắt. Ngôn ngữ thị giác thật của ngành chính là: **ký hiệu kỹ thuật, mã màu an toàn, bản vẽ, nhãn thiết bị**. Đây là chất liệu để thiết kế, không phải trang trí.

## Ý tưởng trung tâm (đề xuất để phản biện)
**"Hồ sơ kỹ thuật của một tòa nhà sống"**: app như bộ bản vẽ mặt cắt tòa nhà mà bạn bấm vào được, với ba hệ thống chạy xuyên qua như ba lớp đường ống/dây khác nhau.
- **Ba trụ cột = ba chất liệu nhìn là phân biệt được**, không chỉ ba màu:
  - 🔌 **Điện**: nét liền, góc vuông, dòng chạy dạng xung ngắn (như dòng điện).
  - ❄️ **Lạnh**: nét đôi (cấp/hồi), đường cong mềm, dòng chạy liên tục chậm (như chất lỏng).
  - 🌐 **Mạng**: nét đứt/điểm, nút tròn, dòng chạy dạng "gói" rời rạc (như packet).
  - Mỗi trụ cột có màu **lấy cảm hứng từ mã màu đường ống và cáp** trong ngành, kiểm tra độ tương phản.
- **Một khoảnh khắc đáng nhớ** (spend boldness in one place): mặt cắt tòa nhà ở trang đầu, nơi bật/tắt lớp làm cả tòa nhà "đổi trạng thái". Phần còn lại giữ yên tĩnh, kỷ luật.
- Trang đầu **không** mở bằng "số lớn + gradient".

## Cạm bẫy phải tránh (theo skill)
- Nền kem + serif tương phản cao + nhấn đất nung.
- Nền đen + một màu nhấn neon (xanh acid / đỏ cam). *Lưu ý: "terminal tối + xanh neon" là hình mẫu rất dễ rơi vào với đề tài DC/NOC.*
- Giao diện báo giấy với đường kẻ mảnh, bo góc bằng 0.
- **Bộ thẻ SaaS**: nội dung chia thành thẻ bo góc giống hệt, đổ bóng xám giống nhau, gradient trang trí.
- Nhãn in hoa tracking rộng trên mọi tiêu đề; chuỗi `A · B · C`; `→` gắn vào mọi nút; font mono cho mọi nhãn nhỏ.
- Đánh số 01/02/03 khi nội dung không phải một chuỗi thật.
- Nhấn mạnh một từ trong tiêu đề bằng màu/nghiêng.
- Hoạt họa fade-slide-up cho mọi mục; hover animation cho mọi thẻ.

## Chữ
- **Bắt buộc hỗ trợ tiếng Việt đầy đủ dấu** (kiểm tra subset Vietnamese trước khi chọn font).
- Một hoặc hai họ chữ, nếu hai thì khác nhau rõ. Chọn có chủ ý, không dùng font mặc định quen thuộc.
- Thang chữ rõ ràng; dòng dưới 80 ký tự; serif cần line-height lớn hơn một chút.
- Thuật ngữ kỹ thuật (UPS, PDU, CRAH) cần dễ đọc, dễ phân biệt các ký tự dễ nhầm (I/l/1, O/0).

## Bố cục và tương tác
- Điều hướng theo **không gian** (tòa nhà → phòng → thiết bị) song song với điều hướng theo **mô-đun học** (Điện/Lạnh/Mạng...). Người dùng luôn biết mình đang ở đâu.
- Ngăn cạnh thiết bị (bảng chi tiết) bên cạnh hình, không che mất hình.
- Trạng thái mô phỏng (bình thường / cảnh báo / sự cố) dùng **màu + hình dạng + chữ**, không chỉ màu (cho người mù màu).
- Hình SVG phải đọc được ở màn hình nhỏ: có chế độ thu phóng, kéo.

## Chất lượng sàn (không quảng cáo, chỉ làm)
Responsive đến điện thoại · focus bàn phím nhìn thấy được · `prefers-reduced-motion` · tương phản đạt WCAG AA · bảng màu hài hòa · không dựa riêng vào màu để truyền nghĩa.

## Quy trình mỗi lần làm giao diện
1. Đọc file này và `docs/CONTENT_GUIDE.md`.
2. Gọi skill `frontend-design`.
3. Lập kế hoạch ngắn: màu (4-6 giá trị hex có tên), chữ, bố cục (ASCII wireframe), nguyên tắc.
4. Phản biện kế hoạch với danh sách "cạm bẫy"; sửa phần nào trông như mặc định.
5. Code. Chụp ảnh kiểm tra (desktop + điện thoại).
6. Tự phê bình: bỏ một thứ trang trí không phục vụ nội dung.
7. Ghi quyết định vào mục dưới.

## CẬP NHẬT 2026-12-20 (ưu tiên hơn phần bên dưới khi mâu thuẫn)
Người dùng yêu cầu giao diện **chuyên nghiệp như mẫu datacentertraining.app**: nền tối xanh đen, bề mặt nổi, nút bầu dục, thẻ có chiều sâu, chế độ sáng/tối. Đã chuyển sang chế độ **tối mặc định**, bộ token mới (`src/styles/tokens.css`, có `[data-theme='light']`), font Archivo cho tiêu đề và Inter cho nội dung. Vẫn giữ: ngôn ngữ nét vẽ riêng của ba hệ thống (liền, đôi, chấm) và màu Điện/Lạnh/Mạng. Phần mô tả "bản vẽ trên nền bê tông" bên dưới là bản **cũ**; chỉ còn đúng ở chỗ nét vẽ của ba hệ thống.
**Chưa đạt:** hình minh họa. Người dùng chê đơn giản như tranh trẻ em; cần nâng chất lượng (xem `PROGRESS.md`, mục 1).

## Quyết định đã khóa (2026-12-20, phiên 1) - phần màu nền bê tông và font Source Serif đã bị thay
**Token** (`src/styles/tokens.css`):
- Bê tông `#E3E5E0` (nền), Vữa `#CDD1CB` (mảng phụ), Mực `#17212C` (chữ và nét vẽ).
- Điện `#E8A009`, Lạnh `#1E78B4`, Mạng `#B03A8C`, Báo động `#C8372D` (hiếm dùng). Mỗi hệ thống có thêm biến `-ink` (chữ) và `-wash` (tô nhạt), vì màu tô thuần không đủ tương phản làm chữ. Ba màu này **lấy cảm hứng** từ mã màu ống và cáp trong ngành, không phải một chuẩn cụ thể.
- Chữ: **Archivo** (biến thiên theo độ rộng, dùng chữ hẹp đậm cho tiêu đề và nhãn) và **Source Serif 4** cho văn bản bài học. Cả hai cài bằng `@fontsource-variable/*`, chạy offline, có đủ dấu tiếng Việt.
- Viền phẳng 1,5px màu mực, không đổ bóng, không bo góc.

**Ngôn ngữ nét vẽ của ba hệ thống** (đây là phần nhận diện chính, giữ nhất quán ở mọi nơi):
| Hệ thống | Nét | Chuyển động | Nút nối |
|---|---|---|---|
| Điện | Liền, góc vuông, xung ngắn amber chạy trên dây | Nhanh, từng xung | Hình vuông đặc |
| Lạnh | Hai nét song song (cấp và hồi), đứt dài | Chậm, ngược chiều nhau | Vòng tròn rỗng |
| Mạng | Chấm rời như gói dữ liệu | Vừa, từng chấm | Hình tròn đặc |
Cùng ngôn ngữ này lặp ở: đường kẻ bên trái tiêu đề thiết bị (liền, đôi, chấm), đường nối trong "Nằm ở đâu trong chuỗi", viền phòng trong trang phòng, viền trên cột ba trụ cột. Không dùng riêng màu để truyền nghĩa.

**Khoảnh khắc đáng nhớ:** trang đầu là mặt cắt tòa nhà (`BuildingMap`); bật một hệ thống thì phần còn lại mờ đi và đường dẫn của nó nổi lên.

**Bố cục:** trang đầu = bảng điều khiển bên trái (rộng 23rem, ba công tắc) + bản vẽ bên phải. Trang thiết bị = cột đơn, phần "chỉ vào từng bộ phận" chia hai cột (hình, và bảng chi tiết dính khi cuộn). Căn trái toàn bộ.

**Cách làm sơ đồ thiết bị bấm được:** mỗi bộ phận là một `<Hot>` (`src/diagrams/Hot.tsx`) có `id` trùng với `parts[].id` trong dữ liệu thiết bị. Luôn kèm danh sách nút bên dưới để dùng bàn phím và điện thoại. Cỡ chữ trong SVG tối thiểu ~14px (hệ tọa độ viewBox), kiểm tra bằng ảnh chụp.

**Bài học khi vẽ SVG:** đường dẫn (điện, lạnh, mạng) vẽ **sau** phòng nên dễ đè lên nhãn và hình minh họa. Mỗi lần thêm đường nhớ: (1) tránh vùng nhãn góc trên trái của phòng, (2) không xuyên qua hình rack/tủ, (3) chụp ảnh kiểm tra. Nhãn phòng chiller đã được canh phải (`end: true` trong `GEO`) vì có đường điện lên mái.

**Chưa làm:** chế độ tối (không bắt buộc), kiểm tra tương phản bằng công cụ, kiểm thử bàn phím đầy đủ, in cheat sheet.

## CẬP NHẬT 2026-12-21 (lượt 3): thao tác và chế độ sáng
- Chủ đề mặc định theo hệ điều hành; nút mặt trời/mặt trăng ở góc phải đổi và nhớ lựa chọn. Mọi màu mới phải có giá trị ở cả `:root` và `[data-theme='light']` trong `tokens.css`; không viết màu cứng trong CSS của trang, trừ vùng "màn hình tối" có chủ ý (console, khối lệnh).
- Điện thoại: thanh điều hướng dưới (5 mục). Máy tính: thanh trên kèm ô tìm kiếm (Ctrl+K).
- Thẻ bấm được (`a.panel`, `button.panel`) có hover nâng 2px và active lún; không thêm hoạt họa vào thẻ không bấm được.
- Trang bài học: thanh tiến độ đọc, hộp "Trong bài này", mục lục mô-đun bên trái.

## CẬP NHẬT 2027-01-01: trang bài học và danh sách bài (thay mục "Trang bài học" của lượt 2026-12-21)
Người dùng chê trang bài học "rối, loạn, dễ bị nhầm". Nguyên nhân: hai mục lục cùng lúc, mọi thứ đều là khung bo góc giống nhau, ghi chú không hiện loại. Quy ước mới, giữ nhất quán khi thêm nội dung:
- **Một thanh dẫn đường duy nhất** bên trái: các phần trong bài, tô đậm phần đang đọc. Bấm "Đổi bài" thì thay bằng danh sách bài của mô-đun, không hiện cả hai. Dưới 960 px nó là một dòng dính dưới đầu trang.
- **Bài là một tờ giấy liền**, phần cách nhau bằng đường kẻ. Chữ rộng tối đa 46rem; hình, bảng, mô phỏng dùng hết bề ngang.
- **Mỗi loại nội dung một hình dạng:** chữ và bảng nằm trần; nền xám nhạt là hình; viền xanh có nhãn "Tự tay thử" là thao tác được; nền màu kèm biểu tượng và tên loại là ghi chú (Mẹo, Lưu ý, Góc nhìn thực tế; viền đứt là Cần kiểm chứng); nền tối là lệnh, chú thích đứng trên, có nút Chép; dải xanh tràn lề là "Trả lời 30 giây".
- Không thêm khung, bóng hay nút bầu dục cho thứ không bấm được. Liên kết trong bài là chữ gạch chân dưới "Xem thêm".
- Câu kiểm tra hiện từng câu một. Chỉ có một nút chính ở cuối bài: "Học xong, sang bài tiếp".
- Bảng trên điện thoại: mỗi hàng thành một khối có nhãn cột, không kéo ngang.
- `/hoc`: chọn mô-đun hoặc chứng chỉ ở trái, chỉ nội dung mục đó hiện ở phải (địa chỉ `/hoc#mod-m1`, `/hoc#cert`). Mô-đun mới phải thêm vào `PLAN` trong `LearnPage.tsx`, nếu quên sẽ rơi vào nhóm "Khác".
- Tên bài viết dạng "Tên ngắn: giải thích"; phần trước dấu hai chấm là tên hiện trong danh sách và không được trùng trong cùng mô-đun (có test).
