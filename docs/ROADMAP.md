# ROADMAP

Làm theo lát cắt dọc: mỗi giai đoạn cho ra thứ **dùng được**, không làm ngang cả app rồi mới ráp.

## Giai đoạn 0 - Nền móng
- Nâng Node, cài Playwright CLI.
- Khởi tạo Vite + React + TS, cấu trúc thư mục (xem `ARCHITECTURE.md`).
- Khung kiểm tra nội dung (`content:check`), kiểm thử, lưu trữ cục bộ.
- Lập kế hoạch thiết kế qua skill `frontend-design`; khóa token (màu, chữ).
- **Xong khi:** `npm run dev` chạy, có shell điều hướng, có token, có một trang mẫu đã chụp ảnh kiểm tra.

## Giai đoạn 1 - Tòa nhà và Tổng quan (lát cắt đầu tiên)
- Bản đồ tòa nhà với ~8-10 phòng, bật/tắt lớp Điện/Lạnh/Mạng.
- Mô-đun 0 (0.1-0.7) dạng bài + hình.
- Thẻ thiết bị khung hoàn chỉnh, làm đầy 3 thiết bị mẫu (UPS, CRAH, switch leaf) để chốt mẫu.
- **Xong khi:** đi từ tòa nhà → phòng → thiết bị → đọc "trả lời 30 giây" mượt, trên desktop và điện thoại.

## Giai đoạn 2 - ĐIỆN
- Bài 1.1-1.14, toàn bộ thiết bị điện có thẻ.
- Mô phỏng đường điện (N / N+1 / 2N).
- Câu hỏi và quiz mô-đun điện.
- **Xong khi:** có thể chỉ vào bất kỳ thiết bị điện nào trong sơ đồ và đọc được đáp án đầy đủ; mô phỏng có test.

## Giai đoạn 3 - LẠNH
- Bài 2.1-2.14, thiết bị lạnh có thẻ, chiller và tháp giải nhiệt có hình chi tiết.
- Mô phỏng vòng lạnh và luồng khí.
- Máy tính kW/BTU/RT/lưu lượng.

## Giai đoạn 4 - MẠNG
- Bài 3.1-3.18; ưu tiên 3.8 (spine-leaf), 3.14-3.15 (cáp) rồi mới CCNA/CCNP sâu.
- Mô phỏng spine-leaf; bài tập subnet.
- Bảng tra màu cáp/đầu nối.

## Giai đoạn 5 - An toàn, An ninh, Vận hành NOC
- Mô-đun 4, 5, 6.
- Kịch bản sự cố dây chuyền.
- Mô phỏng ca trực (P2 nếu còn thời gian).

## Giai đoạn 6 - Luyện tập và chứng chỉ
- SRS flashcard, quiz, thi thử, chế độ "Chỉ tay", mô phỏng phỏng vấn.
- Mô-đun 7: map CDCP/CDFOM sang bài.
- Từ điển, cheat sheet in được, tìm kiếm.

## Giai đoạn 7 - Hoàn thiện
- Rà soát nội dung: giải quyết mọi cờ `needsVerify`.
- Kiểm tra truy cập (bàn phím, tương phản), hiệu năng, điện thoại.
- Tinh chỉnh thiết kế (bỏ trang trí thừa).
- Xuất/nhập tiến độ.

## Thứ tự ưu tiên nếu thời gian gấp (người dùng sắp phỏng vấn)
1. Tòa nhà + thẻ thiết bị + "trả lời 30 giây" (Giai đoạn 1-2-3-4 ở mức thẻ)
2. Ngân hàng phỏng vấn + flashcard
3. Mô phỏng
4. Phần còn lại

## Đo tiến độ
Cập nhật bảng "Độ phủ" trong `PROGRESS.md` sau mỗi phiên: số thiết bị có thẻ đầy đủ, số bài, số câu hỏi, số cờ `needsVerify`.
