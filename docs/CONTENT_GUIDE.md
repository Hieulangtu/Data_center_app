# CONTENT GUIDE - Cách viết và kiểm chứng nội dung

Nội dung là phần giá trị nhất của app. Sai kiến thức = hại người học khi đứng trước giám đốc.

## Nguyên tắc
1. **Đúng trước, hay sau.** Không chắc → đánh dấu, đừng bịa.
2. **Diễn đạt lại bằng lời của mình.** Không chép nguyên văn giáo trình CDCP/CDFOM, bản chuẩn TIA/Uptime/ASHRAE, hoặc tài liệu hãng. Được phép: nêu sự kiện, con số công khai, tên chuẩn, trích ngắn có ghi nguồn.
3. **Nói bằng ví dụ và hình** trước khi nói định nghĩa. Giải thích như cho một người thông minh nhưng chưa từng vào phòng máy.
4. **Luôn trả lời 4 câu hỏi**: Là gì? Để làm gì? Nằm ở đâu trong chuỗi? Hỏng thì sao và NOC làm gì?
5. **Phân biệt "lý thuyết", "thực tế vận hành", và "chuẩn"**: chuẩn nói gì ≠ DC thật thường làm gì. Ghi rõ khi khác nhau.
6. **Tiếng Việt tự nhiên**, giữ thuật ngữ tiếng Anh chuẩn. Lần đầu: "bộ lưu điện (UPS - Uninterruptible Power Supply)".
7. Đơn vị luôn có, dùng SI; kèm đơn vị thông dụng nếu ngành dùng (RT, BTU/h).

## Mẫu bài học (lesson)
```
# Tên bài
> Một câu: bài này giúp bạn trả lời câu gì.

## Hình dung nhanh        (1 hình/sơ đồ + 3-5 dòng)
## Nó là gì & làm gì
## Nằm ở đâu trong chuỗi  (thượng nguồn → hạ nguồn)
## Hoạt động thế nào       (từng bước, kèm tương tác nếu có)
## Thông số cần nhớ
## Hỏng thế nào            (dạng hỏng → dấu hiệu → hậu quả → NOC làm gì)
## Trả lời 30 giây         (đoạn nói được thành lời)
## Hay bị hỏi / hay nhầm
## Kiểm tra nhanh          (3-5 câu)
## Nguồn
```

## Mẫu thẻ thiết bị
Xem `Device` trong `ARCHITECTURE.md`. Trường bắt buộc: `oneLiner`, `upstream/downstream`, `parts`, `specs`, `failureModes`, `answer30s`, `sources`.

## "Trả lời 30 giây" - quy tắc
- 60-90 từ, nói được trong 30 giây.
- Cấu trúc: **là gì → làm gì → nằm ở đâu → nếu hỏng thì sao**.
- Không thuật ngữ nào chưa giải thích; không con số chưa chắc.
- Ví dụ khung (UPS): "UPS là bộ lưu điện nằm giữa điện lưới/máy phát và tải IT. Nó dùng ắc quy giữ điện liên tục trong lúc máy phát khởi động, và chỉnh sạch điện vào. Nếu UPS hỏng mà không có đường dự phòng thì rack mất điện ngay; vì vậy DC dùng 2 đường A/B. NOC thấy cảnh báo UPS thì kiểm tra chế độ (online/bypass/battery), thời gian ắc quy còn lại, và báo bộ phận điện."

## Nguồn
- Ưu tiên: tài liệu của chính tổ chức chuẩn (Uptime Institute, TIA, ASHRAE, NFPA, ISO), whitepaper hãng (Schneider Electric, Vertiv, Eaton, Cisco, Arista…), sách giáo khoa kỹ thuật, tài liệu cơ quan nhà nước.
- Mỗi bài/thiết bị có mục `sources`. Ghi tiêu đề, tổ chức, năm hoặc phiên bản, URL nếu có.
- Con số phụ thuộc phiên bản chuẩn (vd. ASHRAE, TIA-942) phải ghi **phiên bản**.
- Số liệu thị trường/điển hình (vd. "UPS thường có hiệu suất 94-97%") ghi là "điển hình" và có nguồn hoặc cờ `needsVerify`.

## Cờ kiểm chứng
- `needsVerify: true` trên bất kỳ giá trị nào chưa đối chiếu nguồn. Giao diện hiển thị dấu "cần kiểm chứng" rõ ràng.
- `npm run content:check` phải đếm số cờ còn lại. Trước khi coi một mô-đun là hoàn thành, số cờ trong mô-đun đó phải bằng 0 hoặc được người dùng chấp nhận.

## Hình và sơ đồ
- Mỗi khái niệm chính có ít nhất một hình SVG hoặc tương tác.
- Hình dùng đúng ký hiệu ngành khi có (ký hiệu điện sơ đồ một sợi, ký hiệu đường ống, ký hiệu mạng kiểu Cisco).
- Chú thích bằng tiếng Việt, tên thiết bị kèm tiếng Anh.
- Mô phỏng nêu rõ giả định đơn giản hóa.

## Câu hỏi phỏng vấn
- Viết theo cách người phỏng vấn thật sẽ hỏi (ngắn, đời thường, đôi khi mơ hồ).
- Có `shortAnswer` (nói được), `fullAnswer`, `pitfalls` (điều không nên nói), `followUps`.
- Phủ ba độ khó: 1 = khái niệm, 2 = so sánh/giải thích tại sao, 3 = tình huống sự cố.
- Mỗi thiết bị tối thiểu 3 câu hỏi; mỗi mô-đun có 5 tình huống.

## Kiểm tra trước khi đánh dấu hoàn thành một bài
- [ ] Trả lời đủ 4 câu hỏi (là gì / để làm gì / ở đâu / hỏng thì sao)
- [ ] Có hình hoặc tương tác
- [ ] Có "trả lời 30 giây"
- [ ] Có kiểm tra nhanh
- [ ] Có nguồn; mọi con số đã kiểm chứng hoặc có cờ
- [ ] Không chép nguyên văn nguồn
- [ ] Liên kết đúng với thiết bị và câu hỏi liên quan
