# PROJECT BRIEF

## Yêu cầu gốc (người dùng, 2026-12-20)
- App dùng để **học về Data Center một cách dễ hiểu, trực quan nhất**, để nắm **mọi kiến thức phải biết** về DC.
- Tình huống thực tế cần đạt: giám đốc hoặc bất kỳ ai xuống phòng, chỉ vào **bất kỳ chi tiết nào** của một thiết bị hoặc một phòng ngẫu nhiên, người học đều trả lời được.
- Lộ trình người dùng: **thực tập NOC 2-3 tháng** (phải trả lời câu hỏi và phỏng vấn để được làm chính thức) → làm **NOC 1-2 năm** → nếu tốt thì lên **SOC / CERT / SOC Tier 2**. Nền tảng hiện tại là hiểu thật sâu về DC.
- Phạm vi kiến thức:
  - **Mạng máy tính** mức CCNA, CCNP.
  - **Điện**, **lạnh** (kể cả chiller), kiến thức tổng quan.
  - Đủ để học và thi **CDCP** và **CDFOM**.
- Một DC có **3 nhóm chính: Điện - Lạnh - Mạng**. Ba nhóm này phải **rõ ràng và trực quan** trong app.
- Công nghệ: **không dùng HTML thuần**. Cần hình vẽ, mô hình trực quan, tương tác, sơ đồ các phòng trong tòa nhà.
- Dữ liệu: tự tìm từ internet và kiến thức chuẩn ngành.
- Giao diện: sáng tạo, **không "AI slop"**, không tẻ nhạt. Plugin/skill thiết kế đã được cài cho mục đích này.
- Phải có các **file .md chi tiết** để các phiên sau làm tiếp được.

## Mục tiêu
1. Hiểu được **toàn cảnh**: tòa nhà DC gồm những phòng nào, năng lượng và nhiệt và dữ liệu chảy qua đâu.
2. Hiểu được **từng thiết bị**: là gì, làm gì, thông số quan trọng, dạng hỏng, dấu hiệu cảnh báo, NOC xử lý ra sao.
3. **Trả lời được trực tiếp** (chế độ "chỉ tay" và ngân hàng câu hỏi phỏng vấn).
4. **Đủ nền để thi CDCP/CDFOM** và học tiếp CCNA/CCNP.
5. Biết **việc của NOC**: giám sát, cảnh báo, sự cố, escalation, bàn giao ca.

## Không nằm trong phạm vi
- Đăng nhập, nhiều người dùng, dịch vụ đám mây. (Có một API cục bộ nhỏ để lưu tiến độ cá nhân vào SQLite, theo yêu cầu của người dùng ở phiên 1.)
- Thay thế khóa học chính thức hoặc tài liệu thi có bản quyền.
- Cấu hình thiết bị thật hay điều khiển hệ thống thật.
- Nội dung SOC/CERT chuyên sâu (để sau; chỉ chừa chỗ mở rộng).

## Tiêu chí thành công
- Chọn một thiết bị bất kỳ trong tòa nhà ảo → có bài giải thích 30 giây + chi tiết + câu hỏi thường gặp.
- Ba nhóm Điện/Lạnh/Mạng có **màu, ký hiệu và đường đi riêng**, nhìn vào là phân biệt được ngay.
- Có ít nhất các mô phỏng: đường điện (mất lưới → máy phát → UPS), vòng lạnh (chiller → CRAH → rack), spine-leaf (đứt link).
- Có ngân hàng câu hỏi và chế độ ôn tập lặp lại ngắt quãng, theo dõi được phần nào còn yếu.
- Nội dung có nguồn, số liệu chưa chắc được đánh dấu rõ.
- Chạy offline, mở là dùng, không cần cài đặt phức tạp.

## Người dùng
- Một người tự học, đọc tiếng Việt, quen thuật ngữ tiếng Anh ngành IT. Có thể học trên laptop hoặc điện thoại (nên responsive).
