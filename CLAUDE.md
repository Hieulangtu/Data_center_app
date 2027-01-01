# CLAUDE.md - Hướng dẫn cho mọi phiên làm việc

Đọc file này TRƯỚC khi làm bất cứ việc gì. Sau đó đọc `docs/PROGRESS.md` để biết đang làm đến đâu.

## Dự án là gì
Web app **học Data Center trực quan, tương tác** cho một người sắp thực tập (2-3 tháng) rồi làm chính thức ở phòng **NOC** (1-2 năm), sau đó có thể lên SOC/CERT. Thêm mô-đun `m1h` **Điện dân dụng** làm nghề tay trái (hỗ trợ gia đình, thu nhập phụ), tách riêng khỏi lộ trình data center. Mục tiêu cốt lõi:

> Khi giám đốc hoặc bất kỳ ai đi xuống phòng, chỉ vào một chi tiết bất kỳ của một thiết bị/phòng bất kỳ, người học phải trả lời được: **nó là gì, làm gì, nằm ở đâu trong chuỗi, hỏng thì sao, và NOC phải làm gì.**

Người dùng duy nhất là chủ dự án (tự học), không cần đăng nhập. Có một backend cục bộ rất nhỏ (Node + SQLite) chỉ để lưu tiến độ cá nhân.

## Tài liệu dự án (đọc theo nhu cầu)
| File | Nội dung |
|---|---|
| `docs/PROJECT_BRIEF.md` | Yêu cầu gốc của người dùng, mục tiêu, phạm vi, tiêu chí thành công |
| `docs/CURRICULUM.md` | Bản đồ kiến thức đầy đủ: Điện / Lạnh / Mạng + các mảng còn lại, kèm chuẩn và chứng chỉ |
| `docs/FEATURES.md` | Danh sách tính năng tương tác và mô phỏng, chi tiết từng cái |
| `docs/ARCHITECTURE.md` | Stack, cấu trúc thư mục, mô hình dữ liệu nội dung, quy ước code |
| `docs/DESIGN_DIRECTION.md` | Định hướng thiết kế, cách tránh "AI slop", quy trình dùng skill `frontend-design` |
| `docs/CONTENT_GUIDE.md` | Cách viết và kiểm chứng nội dung, mẫu bài, quy tắc nguồn |
| `docs/VERIFIED.md` | Số liệu đã đối chiếu, mức tin cậy và nguồn. Thêm dòng mỗi khi bỏ cờ `needsVerify` |
| `docs/ROADMAP.md` | Các giai đoạn và tiêu chí hoàn thành từng giai đoạn |
| `docs/PROGRESS.md` | **Nhật ký bàn giao**: đã làm gì, đang làm gì, việc tiếp theo, quyết định đã chốt. **Đọc phần "BẮT ĐẦU TỪ ĐÂY" ở đầu file trước, rồi "Đổi hướng quan trọng".** |

## Quy tắc làm việc
1. **Cuối mỗi phiên, cập nhật `docs/PROGRESS.md`**, gồm cả khối "BẮT ĐẦU TỪ ĐÂY" ở đầu file (đã xong, đang dở, bước kế tiếp, quyết định mới). Đây là cách các phiên sau tiếp tục được.
2. **Ngôn ngữ giao diện: tiếng Việt**, giữ nguyên thuật ngữ tiếng Anh chuẩn ngành (UPS, PDU, CRAH, spine-leaf…). Lần đầu gặp một thuật ngữ thì ghi cả tiếng Anh và giải thích tiếng Việt.
3. **Dùng skill `frontend-design`** (`.claude/skills/frontend-design/`) trước khi làm hoặc sửa giao diện. Đọc `docs/DESIGN_DIRECTION.md`. Không làm giao diện kiểu mẫu mặc định.
4. **Nội dung phải đúng.** Kiến thức này dùng để trả lời phỏng vấn và đứng trước giám đốc. Không bịa số liệu. Con số nào chưa chắc thì đánh dấu `needsVerify` theo `docs/CONTENT_GUIDE.md`. Không chép nguyên văn tài liệu có bản quyền (giáo trình CDCP/CDFOM, bản chuẩn TIA/Uptime); diễn đạt lại bằng lời của mình.
5. **Trực quan trước, chữ sau.** Mỗi khái niệm chính cần ít nhất một hình, sơ đồ hoặc thao tác tương tác. Một trang toàn chữ là chưa đạt.
6. **Không thêm tài khoản hay dịch vụ ngoài (đám mây).** Tiến độ lưu ở hai nơi: `localStorage` của trình duyệt và cơ sở dữ liệu SQLite cục bộ `data/progress.db` qua API `server/index.mjs` (cổng 3001, tự gộp hai bản khi khởi động). App vẫn chạy được khi API tắt (chỉ dùng localStorage). Backend chỉ nghe 127.0.0.1, dùng `node:sqlite` nên cần Node từ 22.5 trở lên; phần tiến độ không phụ thuộc gói ngoài.
   - **Ngoại lệ do người dùng yêu cầu (2026-12-26): chat AI** (`server/chat.mjs`, gói `@anthropic-ai/sdk`, model `claude-haiku-5-5`). Đây là chỗ duy nhất gọi đám mây và tốn phí API. **Mặc định TẮT**, bật bằng công tắc "AI" trên thanh đầu trang (lưu theo trình duyệt). Khóa API chỉ nằm ở máy chủ (`.env.local`, đã gitignore) hoặc đăng nhập `ant auth login`, không bao giờ đưa vào mã phía trình duyệt. Tắt AI thì app chạy như cũ.
7. Kiểm tra giao diện bằng mắt (chụp ảnh) khi có thể, không chỉ tin vào việc build thành công. Nếu Playwright CLI có sẵn thì dùng nó.
8. **Quy ước chữ:** dùng dấu gạch ngang ngắn "-", không dùng gạch dài. Tên app là "Học Data Center".
9. **Ảnh thật** chỉ lấy từ nguồn có giấy phép mở (Wikimedia Commons), thêm vào `src/content/photos.ts` kèm tác giả, giấy phép, liên kết gốc. Không dùng ảnh không rõ giấy phép.
10. Việc không thể đảo ngược hoặc ảnh hưởng ngoài dự án (cài phần mềm toàn máy, xóa file, đẩy lên mạng) thì hỏi người dùng trước.

## Môi trường
- Windows 11, PowerShell là shell chính. Thư mục dự án: `D:\FileProjectLapTrinh\Data_center_app`.
- Là git repo, đẩy lên GitHub `Hieulangtu/Data_center_app` (nhánh `main`, đang công khai khi kiểm tra 2027-01-01). Commit chỉ ghi tên người dùng, KHÔNG thêm Co-Authored-By Claude; chỉ commit và đẩy khi người dùng yêu cầu.
- Node 26.x tại `C:\Program Files\nodejs`. **Máy còn Node 16 cũ ở `C:\Program Files (x86)\nodejs` đứng trước trong PATH hệ thống**, nên terminal mới vẫn ra v16. Luôn đặt trước: `$env:Path = "C:\Program Files\nodejs;" + $env:Path`. Người dùng chạy app bằng `chay-app.cmd` (đã tự làm việc này).
- Skill đã cài (project scope): `frontend-design`, `playwright-cli`. Dùng `playwright-cli` để mở trang dev và chụp ảnh kiểm tra giao diện.
- Lệnh: `npm run dev` (chạy cả API cổng 3001 và web cổng 5173), `npm run dev:web`, `npm run dev:api`, `npm start` (phục vụ bản build cùng API), `npm run build`, `npm run lint`, `npm run content:check`. Dừng các tiến trình bạn đã bật (theo PID) khi xong việc.
