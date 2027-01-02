# FEATURES - Tính năng tương tác

Ưu tiên: **P0** bắt buộc cho bản đầu · **P1** quan trọng · **P2** làm sau.

## A. Bản đồ tòa nhà (xương sống của app) - P0
Mặt cắt/axonometric của tòa nhà DC, nhiều tầng, bấm vào phòng để đi vào.
- Các khu: phòng điện trung/hạ thế, phòng máy phát + kho dầu, phòng UPS và ắc quy, phòng chiller/plant, tháp giải nhiệt (mái/ngoài trời), phòng máy chủ (data hall), phòng MMR/ER (meet-me room, kết nối nhà mạng), phòng NOC, kho/staging, loading dock, bảo vệ/cổng.
- **Lớp xem (layer toggle)**: Điện / Lạnh / Mạng / Cháy-An ninh. Bật một lớp thì các đường và thiết bị thuộc lớp đó nổi lên, phần còn lại mờ đi. Mỗi lớp một ngôn ngữ màu và nét riêng.
- Bấm vào phòng → xem nội dung phòng (sơ đồ bố trí) → bấm vào thiết bị → mở **Thẻ thiết bị**.
- Đường đi nổi bật: điện lưới → ... → rack; nước lạnh vòng kín; cáp quang từ nhà mạng → MMR → core → leaf → server.

## B. Thẻ thiết bị / "Chỉ tay" - P0
Mỗi thiết bị (UPS, PDU, CRAH, chiller, switch, ...) có một thẻ, cấu trúc cố định:
1. **Là gì (1 câu)** và **làm gì**.
2. **Nằm ở đâu trong chuỗi** (thượng nguồn → hạ nguồn), hiển thị bằng hình.
3. **Các bộ phận** - bấm vào từng phần của hình thiết bị để xem tên và chức năng ("chỉ vào chi tiết").
4. **Thông số cần biết** (đơn vị, giá trị điển hình).
5. **Hỏng thế nào, dấu hiệu gì, ảnh hưởng gì** (blast radius).
6. **NOC làm gì** (bước đầu tiên, báo ai).
7. **"Trả lời 30 giây"** - đáp án ngắn có thể nói thành lời.
8. Câu hỏi hay gặp + liên kết bài sâu hơn.

### B2. Học theo phòng (đã làm)
Bản đồ tòa nhà có 20 phòng. Bấm một phòng để vào trang phòng: cảnh SVG với các thiết bị, mũi tên điện/lạnh/mạng/dầu/tín hiệu (lọc theo loại), bấm thiết bị để xem 5 câu trả lời; chế độ ẩn đáp án để tự kiểm tra; liên kết sang thẻ đầy đủ, bài học, runbook liên quan và phòng trước/sau trong chuỗi. Dữ liệu: `rooms.ts`, `scenes.ts`, `equipment/`.

## C. Chế độ "Chỉ tay" luyện tập - P0
- App chọn ngẫu nhiên một thiết bị/phòng/chi tiết, hiển thị hình, bạn tự trả lời (nói hoặc nghĩ), rồi lật xem đáp án mẫu và tự chấm (biết / mơ hồ / chưa biết).
- Lọc theo nhóm Điện/Lạnh/Mạng/Tất cả và theo độ khó.
- Kết quả đẩy vào hệ thống ôn tập (mục F).

## D. Mô phỏng - làm dần theo thứ tự
> Đã có: Thư viện quy trình NOC (`/quy-trinh`, 41 bản mẫu: checklist, runbook, quy trình, biểu mẫu), công cụ đường găng và số người cho ca 24/7 trong bài m7. Lab mạng CLI kiểu Cisco IOS (`/on-tap/lab-mang`, 9 bài, một thiết bị mỗi bài).

1. **Đường điện** - P0. Sơ đồ: 2 nguồn lưới → ATS → máy phát → UPS A/B → PDU → rack. Công tắc: cắt lưới, máy phát không khởi động, UPS lỗi, đứt đường B. Hiển thị: dòng điện (động), thời gian ắc quy còn lại, tải nào sống/chết. Chọn cấu hình N / N+1 / 2N để thấy khác biệt.
2. **Vòng lạnh** - P0. Chiller → bơm → CRAH → data hall → hồi → chiller; tháp giải nhiệt. Chỉnh tải IT, nhiệt độ ngoài trời; thấy ΔT, nhiệt độ cold aisle. Sự cố: chiller trip, bơm hỏng, CRAH lỗi; đếm ngược thời gian trước khi quá nhiệt.
3. **Spine-leaf** - P0. Spine, leaf, server. Đứt link/đứt switch → xem đường đi lại (ECMP). So sánh với 3 tầng cũ.
4. **Luồng khí trong data hall** - P1. Cắt ngang hàng rack: sàn nâng, hot/cold aisle, containment, panel che. Bỏ panel che → thấy khí nóng hồi lưu.
5. **Sự cố dây chuyền** - P1. Chọn một lỗi gốc, quan sát cascade qua Điện → Lạnh → Mạng → dịch vụ.
6. **Tầng subnet / VLAN** - P1. Bài tập chia subnet có phản hồi tức thì (CCNA).
7. **Hộp thoại ca trực NOC** - P2. Cảnh báo xuất hiện liên tục, bạn phân loại và chọn hành động.

### D2. Lab mạng CLI (đã làm)
`/on-tap/lab-mang`: 34 bài lab mô phỏng giao diện dòng lệnh kiểu Cisco IOS, tự kiểm tra nhiệm vụ, gợi ý, lời giải. Nền tảng và CCNA (9 bài), CCNP (OSPF nhiều vùng, vùng stub, DR/BDR và cost, EIGRP, variance, VRF-lite, GRE) HSRP, STP, NAT, DHCP, eBGP, sáu bài IPv6 (địa chỉ, đường tĩnh, OSPFv3 hai cú pháp, hai bài sự cố; đề ở `labs-ipv6.ts`), và 8 bài xử lý sự cố khác (OSPF, EIGRP, GRE, HSRP, STP/BPDU guard, NAT, BGP). Có bộ lọc theo cấp độ. Bộ máy ở `src/lib/cli/`, đề ở `src/content/labs.ts`. Mỗi lab điều khiển một router hoặc switch; thiết bị đầu kia là giả lập khai báo trong preset.

## E. Máy tính và công cụ - P1
- Máy tính **availability ↔ downtime/năm**.
- **PUE / DCiE** từ điện tổng và điện IT.
- **kW ↔ BTU/h ↔ RT**, lưu lượng khí/nước theo tải nhiệt và ΔT.
- **Tải điện**: kW, kVA, A theo 1 pha/3 pha.
- **Thời gian ắc quy** ước tính (mô hình đơn giản, ghi rõ giả định).
- **Subnet calculator**.
- Bộ chuyển đổi màu cáp quang / loại đầu nối (bảng tra).

## F. Ôn tập và theo dõi tiến độ - P0
- **Flashcard lặp lại ngắt quãng** (SM-2 đơn giản), lưu `localStorage` và đồng bộ sang SQLite cục bộ (biểu tượng cơ sở dữ liệu ở thanh trên cho biết trạng thái).
- **Quiz** theo mô-đun, giải thích đáp án.
- **Bản đồ kiến thức**: ba cột Điện/Lạnh/Mạng với thanh tiến độ và điểm yếu.
- Thống kê: số thẻ đã thuộc, chuỗi ngày học.
- Xuất/nhập tiến độ ra file JSON (sao lưu thủ công).

## G. Ngân hàng phỏng vấn - P0
- Câu hỏi theo vai (NOC intern/junior), theo chủ đề, theo độ khó.
- Mỗi câu: đáp án mẫu ngắn, đáp án đầy đủ, "đừng nói" (lỗi hay mắc), câu hỏi nối tiếp có thể gặp.
- Chế độ **mô phỏng phỏng vấn**: vòng liên tục 10, 20, 30 phút theo vị trí (thực tập NOC, NOC, SOC, CERT), giờ riêng từng câu, ghi âm tùy chọn, xem lại và tự chấm cuối vòng; hoặc luyện từng câu.

## H. Tra cứu - P0
- Tìm kiếm toàn app (thiết bị, thuật ngữ, bài).
- **Từ điển** thuật ngữ và viết tắt, mỗi mục liên kết tới bài/thiết bị.
- **Cheat sheet** in được (CSS print).

## I. Khác
- Responsive xuống điện thoại - P1.
- Chế độ in cho cheat sheet - P1.
- Ghi chú cá nhân gắn với từng thiết bị/bài (lưu cục bộ) - P1.
- Dark/light - chỉ khi phù hợp định hướng thiết kế; không bắt buộc.
- Hỗ trợ giảm chuyển động (`prefers-reduced-motion`) - P0.

## K. Thực hành tự dựng (đã làm, phiên 3)
Ba xưởng ở `/thuc-hanh`: lắp một thiết bị theo phiếu việc, dựng tủ rack, xây data center. Mỗi xưởng cho làm sai, nêu hậu quả và cho thử hỏng.

### Bàn nối mạng (phiên 3, lượt 7)
`/thuc-hanh/ban-mang`: nối router, switch, PC, máy chủ bằng dây, mở cửa sổ lệnh từng thiết bị, gửi ping và xem gói đi từng chặng hai chiều (MAC, thẻ VLAN, IP, TTL), mất ở đâu, vì sao, sửa thế nào. Chín bài (5 dựng, 4 sự cố) tự chấm, một bàn tự do với ba sơ đồ mẫu. Tính được VLAN, trunk, DTP, STP theo VLAN, BPDU guard, ARP, proxy ARP, đường tĩnh, giao diện con, OSPF nhiều vùng. Chưa tính ACL, NAT, DHCP, HSRP, EIGRP, BGP, IPv6, EtherChannel, switch lớp 3 (gõ lệnh thì bàn báo rõ).

## L. Công cụ CERT (đã làm, phiên 3)
Cây SSVC, tự chấm SIM3 theo 11 tham số bắt buộc của FIRST, đồng hồ mốc báo cáo sự cố; ba kịch bản CERT trong ca trực mô phỏng.

## M. Phòng điều tra (đã làm, phiên 3)
`/thuc-hanh/dieu-tra`: bốn vụ trọn vẹn (web shell, chiếm hộp thư, BMC và CRAH, ransomware). Người học lọc nhật ký, chỉnh lệch đồng hồ, ghim dòng thời gian, trả lời theo chặng, viết báo cáo và so bản mẫu. Chấm 100 điểm, trừ 3 mỗi lần sai, trừ 4 mỗi gợi ý.

## N. Bão cảnh báo (đã làm, phiên 3)
`/on-tap/bao-canh-bao`: ba bài, 13 đến 15 cảnh báo thô mỗi bài từ hệ điện, lạnh, mạng và an ninh. Gom thành sự cố, chọn cảnh báo gốc, chọn việc làm trước và hành động đầu tiên. Khác Hàng đợi ticket ở chỗ đầu vào là cảnh báo thô, chưa ai gom.
