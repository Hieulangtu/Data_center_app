# PROGRESS - Nhật ký bàn giao

> Cập nhật cuối MỖI phiên. Phiên sau đọc file này đầu tiên (sau `CLAUDE.md`).

## BẮT ĐẦU TỪ ĐÂY (cập nhật 2027-01-02, cuối phiên 3, lượt 8)
Mục này là trạng thái mới nhất. Chỗ nào bên dưới nói khác thì tin mục này.

**App đang có:** 205 bài (m0 đến m11, kèm m1e và m1h), 949 câu hỏi, 14 thẻ thiết bị, 103 thiết bị nhỏ, 20 phòng, 52 quy trình, 10 lộ trình (gồm soc1, soc2, cert, dien-nha), 4 vụ điều tra, 3 bài bão cảnh báo, 34 lab mạng, bàn nối mạng với 9 bài, vòng phỏng vấn liên tục, 322 test. 23 giá trị ở thẻ thiết bị và câu hỏi còn cờ `needsVerify`; số đã đối chiếu và nguồn nằm ở `docs/VERIFIED.md`.

**Git:** luôn `git fetch` và xem `git status -sb` trước khi làm: người dùng có máy thứ hai cũng đẩy lên `main`. Chỉ commit và đẩy khi người dùng yêu cầu, không ghi Co-Authored-By. **Repo trên GitHub đang công khai** (kiểm tra 2027-01-01), đừng đưa thông tin riêng vào mã hay tài liệu.

**Việc tiếp theo, theo thứ tự đề xuất (chưa được người dùng chốt):**
1. Hỏi người dùng đã giải thử các vụ ở `/thuc-hanh/dieu-tra` và đọc m11 chưa, sửa theo góp ý. Người dùng từng chê m10 "quá sơ sài": nội dung nghề phải có công cụ, lệnh, bằng chứng thật, không chỉ khái niệm.
2. Các ý đã đề xuất với người dùng, chưa làm: đồng bộ giao diện Tòa nhà, Quy trình, Ôn tập. (Bù câu hỏi và hình, vòng phỏng vấn, tách gói mã: xong ở lượt 8.)
3. Thêm vụ cho phòng điều tra (DDoS, nhân viên lấy dữ liệu, thiết bị biên); lab viết luật Sigma.
4. Bàn nối mạng (lượt 7), đợt sau: ACL, NAT, DHCP, switch lớp 3, EtherChannel, HSRP, IPv6 giữa các thiết bị; thêm ca sự cố.
5. CCNA bản 2.0 đã có bài cho cả năm miền (lượt 5). Lab mạng đã có IPv6 và OSPFv3 (lượt 6), chưa có RA guard, storm control, DHCPv6. Đối chiếu tiếp cờ trong `src/content/equipment/` và các điểm "Cần xác nhận" của phiên 3.
6. Thêm đề cho xưởng rack; tăng câu hỏi lên 1000+.

**Thêm một bài học thì sửa ở đâu:** viết bài trong `src/content/lessons/moduleX.ts`, nối trong `lessons/index.ts`; hình ở `figures-*.ts`; câu hỏi ở `questions/bankN.ts` rồi gộp trong `bank.ts`; gắn vào miền trong `paths.ts`. Thêm widget thì sửa đủ ba nơi: `WidgetId` (`types.ts`), `Widgets.tsx`, `WIDGET_IDS` (`scripts/content-check.ts`).

**Thêm một vụ điều tra:** viết `CaseFile` trong `src/content/cases-*.ts`, bảng bằng chứng dùng `table()` (mỗi dòng đủ số cột, dòng dẫn chứng có tiền tố `id# `), thêm vào `CASES` ở cuối `cases-b.ts`. Test `caseLab.test.ts` tự kiểm tra cấu trúc.

**Kiểm tra trước khi báo xong:** `npx tsc -b`, `npm run lint`, `npm test`, `npm run content:check`, `npm run build`, rồi xem bằng mắt bằng playwright-cli.

**Không làm bẩn tiến độ thật của người dùng khi thử giao diện:** chặn API trước lần tải trang đầu bằng `page.context().route('**/api/**', r => r.abort())`, hoặc chạy API riêng với `API_PORT` và `DB_FILE` trỏ tới file tạm. So md5 của `data/progress.db` trước và sau.

## Đổi hướng quan trọng (2026-12-20, giữa phiên 1)
Người dùng yêu cầu rõ ràng, thay cho định hướng "bản vẽ kỹ thuật phong cách riêng" ban đầu:
1. **Giao diện chuyên nghiệp như mẫu họ gửi** (datacentertraining.app: nền tối xanh đen, bề mặt có chiều sâu, nút bầu dục, thẻ khóa học).
2. **Nội dung chi tiết**: chứng chỉ **CDCP**, **CDFOM**; mạng đủ để học và **thi CCNA, CCNP**.
3. **Hình minh họa rõ ràng, trực quan, tương tác, không đơn giản "như tranh vẽ của trẻ mẫu giáo"**.
4. Ứng dụng học **hoàn chỉnh** (không chỉ là một sơ đồ).

Đã làm theo: giao diện tối chuyên nghiệp (có chế độ sáng), bộ máy học hoàn chỉnh (xem dưới). **Chưa làm xong**: nội dung CDCP/CDFOM/CCNA/CCNP và nâng cấp hình minh họa. Xem "Việc tiếp theo".

## Cập nhật phiên 3, lượt 8 (2027-01-02): vòng phỏng vấn, bù nội dung, tách gói
- **Vòng phỏng vấn** `/on-tap/phong-van` (`InterviewRound.tsx`, logic và test `src/lib/interview.ts`): chọn vị trí và 10, 20, 30 phút; mỗi câu 60, 90 hoặc 120 giây theo mức; hết giờ tự sang câu; cuối vòng mới có đáp án và tự chấm. Ưu tiên câu từng trả lời chưa tốt. Câu mở đầu và câu kết nằm trong mã, không vào thẻ ghi nhớ. Lịch sử 20 vòng ở khóa `interview:history`. Ghi âm tùy chọn chỉ nằm trong bộ nhớ trang. Chế độ cũ giữ lại thành "Luyện từng câu".
- **Nội dung**: `bank20.ts` thêm 55 câu, mọi bài (trừ từ điển `m0-glossary`) có ít nhất 3 câu. `figures-gap.ts` thêm 7 sơ đồ, không còn bài nào thiếu hình. Câu hỏi bám nội dung bài sẵn có, chưa đối chiếu thêm nguồn ngoài.
- **Tách gói**: gói chính từ 2.244 kB còn 283 kB nhờ `sideEffects` trong `package.json`, trang chủ tải khi cần, và số thẻ đến hạn trên thanh đầu trang tải ngân hàng câu hỏi sau. Hệ quả: tệp trong `src` chỉ có tác dụng phụ khi import (không xuất gì) phải thêm vào danh sách `sideEffects`, nếu không bản build sẽ bỏ nó. Gói `lessons` vẫn khoảng 1,2 MB, trang chủ và bài học cần tới.
- **Sửa lỗi cũ**: trang Tòa nhà thiếu thẻ `<main>` nên nút "Bỏ qua điều hướng" không có tác dụng.
- Đã kiểm tra: tsc, lint, 322 test, content:check, build; chơi trọn một vòng trên trình duyệt có micro giả; mở 21 đường dẫn. Chưa thử ghi âm bằng micro thật.
- Git: đã commit và đẩy lên `main`.

## Cập nhật phiên 3, lượt 7 (2027-01-02): Bàn nối mạng
Người dùng hỏi có mô phỏng kiểu Packet Tracer bản nhẹ không, rồi đồng ý làm bản đầu. Trang `/thuc-hanh/ban-mang`.
- **Mã** (`src/lib/net/`): `model.ts` (thiết bị, cáp, kiểm tra địa chỉ, `strip` trước khi lưu), `sim.ts` (`build`: cáp, err-disabled, trunk, STP, `flood`, OSPF nhiều vùng), `trace.ts` (gói đi từng chặng, `whyUnreached` giải thích lỗi lớp 2), `exec.ts` (cửa sổ lệnh IOS và PC). Giao diện: `features/build/NetBoard.tsx`, `NetCanvas.tsx`, `NetPanels.tsx`; `features/practice/Terminal.tsx` dùng chung với Lab mạng.
- **Nối với bộ gõ lệnh cũ:** `cli/netview.ts`. `build` gắn kết quả vào `device.world.net`; lệnh show đọc từ đó, không có thì dùng láng giềng giả lập như trước. Ping và traceroute đi qua `hook.net`. Không lưu thứ tính được.
- **Lệnh mới của bộ gõ lệnh:** giao diện con và `encapsulation dot1q`, `no interface`, `ping ... source`, `traceroute`, `show cdp neighbors [detail]`, `show ip arp`, `show mac address-table`, `clear` tương ứng, `no router-id`, `no default-information originate`. Bốn nhóm sau ping source chỉ chạy trên bàn. `show ip route` giờ chỉ hiện đường được cài (AD nhỏ nhất).
- **Thêm bài:** viết `Mission` trong `src/content/net-missions.ts` (mạng ban đầu, mục tiêu có hàm kiểm tra, lời giải). Test tự kiểm tra: lúc đầu chưa đạt, lời giải không lỗi, cuối đạt hết.
- **Đơn giản hóa:** hội tụ ngay; DR bầu lại ngay; err-disabled tự hồi phục khi hết nguyên nhân; cổng nối router tính 1 Gbps; một tiến trình OSPF; danh sách chưa tính ở cuối trang và trong `NOT_YET` của `exec.ts`.
- Git: đã commit và đẩy lên `main`.

## Cập nhật phiên 3, lượt 6 (2027-01-01): IPv6 và OSPFv3 trong Lab mạng
- **Sáu lab mới** (`src/content/labs-ipv6.ts`), tổng 34: `ipv6-co-ban`, `ipv6-duong-tinh`, `ospfv3-don-vung` (address family), `ospfv3-cu-phap-cu`, `ipv6-su-co`, `ospfv3-su-co`.
- **Bộ máy**: `src/lib/cli/ip6.ts` (địa chỉ, tiền tố, EUI-64), `ipv6.ts` (bảng định tuyến, láng giềng OSPFv3, lệnh show, running-config), `commands6.ts` (lệnh, nối vào `commands.ts` bằng `registerIpv6`). Trạng thái ở `Device.v6` và `Iface.v6`; đầu kia khai báo bằng `hosts6`, `v6Links`, `ospf6Peers` trong preset. Mẫu lệnh có thêm `<ip6>` và `<p6>`.
- **Đơn giản hóa**: chỉ router, một tiến trình OSPFv3, chỉ đường trong vùng (không có LSA, stub, IA, E2); bầu lại DR ngay khi đổi priority; lệch kiểu mạng (point-to-point và broadcast) không gây lỗi; ping link-local tự điền cổng ra. Chữ trong kết quả lệnh gần giống IOS, chưa so với thiết bị thật.
- Sơ đồ của mọi lab chuyển lên một hàng riêng trên hai cột, trước đó bị cắt ở cột hẹp.
- Git: đã commit và đẩy lên `main`.

## Cập nhật phiên 3, lượt 5 (2027-01-01): bài CCNA 2.0
- **8 bài mới** (`src/content/lessons/module3e.ts`): `m3-edgeport`, `m3-ospfv3`, `m3-l2guard`, `m3-dnsdiag`, `m3-client`, `m3-devfiles`, `m3-ansible`, `m3-ainet`. Sơ đồ ở `figures-ccna2.ts`, câu hỏi ở `bank19.ts`, 10 thuật ngữ. Đã gắn vào `paths.ts` và bảng trong `m3-ccnp`.
- **Hai mô phỏng** (`Ccna2Sims.tsx`, dữ liệu `src/content/ccna2-drills.ts`, có test): `dns-detective` (sáu ticket, một ticket không phải lỗi DNS) và `prompt-lab` (che dữ liệu rồi chọn câu lệnh AI). Thêm mô phỏng thì sửa ba nơi: `SimId` (`types.ts`), `Sims.tsx`, `SIM_IDS` (`scripts/content-check.ts`).
- **Chưa chạy trên thiết bị thật**: mọi lệnh IOS và playbook viết theo tài liệu; kết quả lệnh là dựng lại. Chưa đối chiếu được với trang Cisco (bị chặn tải): `show storm-control`, `configure replace`, nhóm lệnh AAA.
- Git: đã commit và đẩy lên `main`.

## Cập nhật phiên 3, lượt 4 (2027-01-01): đối chiếu số liệu và Bão cảnh báo
- **Đối chiếu số liệu**: bỏ cờ cho phần có nguồn, ghi nguồn ở `docs/VERIFIED.md`. Nội dung cũ hoặc sai đã sửa: đề cương CCNA (v2.0, năm miền) và ENCOR (v1.2, bỏ wireless) trong `paths.ts`, `m3-ccnp`; mã Security+; Novec 1230 đã ngừng sản xuất; thời gian chuyển của ATS bị lẫn với STS; bảy mức camera của IEC 62676-4:2025; PUE trung bình 2026.
- **Bão cảnh báo** `/on-tap/bao-canh-bao` (`AlertStorm.tsx`, logic `src/lib/storms.ts`, dữ liệu `src/content/storms.ts`): gom cảnh báo thành nhóm, chọn gốc, chọn việc làm trước, chọn hành động. Tên nhóm A, B, C không mang nghĩa, bộ chấm tự ghép. Thêm bài: viết một `Storm`, test tự kiểm tra cấu trúc (cảnh báo gốc phải sớm nhất). Chưa lưu điểm vào tiến độ.
- Git: đã commit và đẩy lên `main`.

## Cập nhật phiên 3, lượt 3 (2027-01-01): thiết kế lại trang bài học
Người dùng: giao diện bài học "rối và loạn, dễ bị nhầm, chưa rõ ràng". Viết lại `LessonPage.tsx`, `LearnPage.tsx` cùng CSS; logic chia phần ở `src/lib/lessonLayout.ts` (có test). Nội dung bài không đổi. Quy ước ở cuối `docs/DESIGN_DIRECTION.md`.
- Sửa kèm: đổi trang giờ mở ngay ở đầu thay vì trượt từ vị trí cũ (`App.tsx`); bỏ mục "BMS" trùng trong từ điển.
- Đã kiểm tra: 184 bài ở 1280 và 390 px không tràn ngang; chấm điểm câu hỏi; sáng và tối; tsc, lint, 189 test, content:check, build.
- Chưa làm: giao diện bên trong từng mô phỏng và các trang khác (Tòa nhà, Quy trình, Ôn tập) giữ nguyên.
- Git: commit `489b176`, sau đó gộp commit `86e798c` (chat AI, m1h) từ máy khác. File câu hỏi CERT đổi tên từ `bank16.ts` thành `bank18.ts` vì trùng với file của m1h.

## Cập nhật phiên 3, lượt 2 (2027-01-01): CERT thực chiến (m11) và phòng điều tra
Người dùng nhận xét phần CERT (m10) "quá sơ sài", thiếu công cụ, thiết bị, tình huống xử lý và phân tích chuyên nghiệp. Đã làm:
- **Mô-đun m11**, 16 bài (`module11a.ts`, `module11b.ts`): bộ công cụ, thiết bị, thu thập; đọc bằng chứng Windows và AD, bộ nhớ, mạng, Linux và ESXi, danh tính, BMC/BMS/thiết bị biên; tư duy phân tích; playbook ransomware, web shell và thiết bị biên, lừa chuyển tiền và rò dữ liệu, DDoS, hạ tầng data center; mẫu báo cáo. 17 sơ đồ (`figures-cert2.ts`), công cụ `evidencecalc`, 42 câu hỏi (`bank17.ts`), 15 thuật ngữ, gắn vào lộ trình `cert`.
- **Phòng điều tra** `/thuc-hanh/dieu-tra` (`CaseLab.tsx`, logic `src/lib/caseLab.ts`): bốn vụ `webshell`, `bec`, `bmc`, `ransom`. Lọc nhật ký, chỉnh độ lệch đồng hồ, ghim vào dòng thời gian UTC, trả lời theo chặng, viết báo cáo rồi so bản mẫu. Lưu ở khóa `case:<id>`.
- **Nhật ký trong các vụ là dựng lại**, IP dùng dải tài liệu (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).
- **Cần xác nhận:** tên cột phiên trong KQL, giấy phép từng công cụ, tham số ewfacquire, tốc độ ổ trong `evidencecalc` (số điển hình), phiên bản công cụ đổi nhanh. Các lệnh **chưa chạy thử trên máy thật**.
- **Đã kiểm tra:** tsc, lint, 186 test, content:check, build; tự động chơi trọn bốn vụ trên trình duyệt; 16 bài ở 1280 và 390 px không tràn ngang; xem bằng mắt 17 sơ đồ và vụ ransomware.
- Git: chưa commit.

## Cập nhật phiên 3 (2027-01-01): mục Thực hành và khóa CERT (mô-đun m10)
Người dùng muốn học thành chuyên gia CERT ngay trên app, có phần tự dựng data center, và quan trọng nhất là mô phỏng lắp đặt thiết bị trong phòng máy và tủ rack.
- **Mục "Thực hành"** (`/thuc-hanh`, `src/features/build/`), ba xưởng, lưu tự động, có hoàn tác:
  - `/thuc-hanh/lap-may-chu` (InstallLab, logic `src/lib/installLab.ts`, dữ liệu `src/content/installJobs.ts`): ba phiếu việc, làm từng bước, chọn sai thấy hậu quả, chấm điểm.
  - `/thuc-hanh/lap-rack` (RackLab, logic `src/lib/rackLab.ts`): kéo thả hoặc bàn phím vào rack 42U, điện A/B, mạng, BMC, tấm che, nhãn; kiểm tra lỗi; cắt thử nhánh điện và switch; bốn đề và chế độ tự do.
  - `/thuc-hanh/xay-dc` (DcBuilder, logic `src/lib/dcBuilder.ts`): vẽ mặt bằng, chọn chuỗi điện và lạnh, thử hỏng từng phần; ba đề và tự do.
- **Hai bài lắp rack** `m5-rackmount`, `m5-rackpower` (`module5b.ts`), đứng sau `m5-server`.
- **Mô-đun m10 CERT**, 14 bài (`module10a.ts`, `module10b.ts`), 30 sơ đồ (`figures-cert.ts`, gồm cả hình lắp rack), ba công cụ `ssvc`, `sim3`, `reportclock` (`CertWidgets.tsx`, logic `src/lib/cert.ts`), câu hỏi `questions/bank18.ts`, ba kịch bản `scenarios-cert.ts`, 14 thuật ngữ, lộ trình `cert`.
- **Lưu tiến độ**: thêm trường `saves` (khóa `rack:*`, `dc:*`, `install:*`, `cert:sim3`), bản mới hơn thắng khi gộp (`merge.ts`). Đã thử ghi và đọc qua API với cơ sở dữ liệu tạm (`DB_FILE`), không đụng `data/progress.db`.
- **Số minh họa, không phải của hãng**: kg, W, kW mỗi loại máy, tải rack, công suất chiller và CRAH, thời gian nóng lên. Ngưỡng 80% là cách lập kế hoạch thường gặp.
- **Cần xác nhận**: SIM3 v2 bản chính thức đã ra chưa; EPSS v5; nửa sau Nghị định 333/2026 chưa đọc; thông tin VNCERT lấy từ báo chí; số người nâng theo cân nặng; lực siết ốc M6.
- **Gợi ý làm tiếp**: hàng đợi cảnh báo SOC, lab nhật ký và SIEM, mô phỏng điều tra sự cố nhiều máy, thêm đề dựng rack.
- **Đã kiểm tra:** `tsc -b`, lint, 172 test, `content:check`, build đều đạt. Trên trình duyệt: mở 16 bài mới ở 1280 và 390 px, không tràn ngang, không lỗi console; thao tác thử ba xưởng. Xem kỹ bằng mắt sáu bài (`m5-rackmount`, `m10-build`, `m10-law`, `m10-lifecycle`, `m10-vuln`, `m10-malware`).
- **Chưa kiểm tra:** chưa xem kỹ ảnh chụp mười bài mới còn lại; hai phiếu việc switch ToR và tủ đĩa chưa chơi hết trên trình duyệt; ba kịch bản CERT mới mở bước đầu của kịch bản ransomware.
- Git: chưa commit lượt này (chờ người dùng yêu cầu).

## Cập nhật từ máy khác (2026-12-26): chat AI và mô-đun Điện dân dụng
Người dùng yêu cầu chatbox dùng Haiku 5.5 có công tắc tắt/bật (máy phụ có thể không chạy, máy chính sẽ chạy) và mô-đun điện dân dụng để làm nghề tay trái.
- **Chat AI**: `server/chat.mjs` (POST `/api/chat`, trả NDJSON từng đoạn, SDK chỉ nạp khi có câu hỏi), `src/lib/ai.ts`, `src/features/chat/ChatDock.tsx`, công tắc "AI" ở `App.tsx` (mặc định tắt). Gửi kèm nội dung bài đang mở. Chỉ nhận yêu cầu từ localhost, tối đa 12 lượt, 2 câu cùng lúc. **Chưa gọi thử API thật** (máy này không có đăng nhập); đã thử với API giả và thử nhánh chưa đăng nhập.
- **Mô-đun `m1h`** (không gộp vào "Điện nâng cao" `m1e` vì `m1e` gắn với CDCP): 13 bài (`module1h.ts`, `module1h2.ts`), 9 sơ đồ (`figures-home.ts`), mô phỏng công tắc và đèn cầu thang, đo ổ cắm, khởi động từ, 5 ca tìm lỗi (`HomeElecSims.tsx`), công cụ chọn dây và aptomat (`HouseLoad.tsx`), logic thuần có test ở `src/lib/homeElec.ts`, 29 câu trắc nghiệm (`bank16.ts`), lộ trình `dien-nha`, chủ đề trắc nghiệm "Điện dân dụng" (tách khỏi chủ đề "Điện").
- **Cần đối chiếu**: quy chuẩn và nghị định (chưa đọc bản toàn văn chính thức), điều kiện thẻ an toàn điện, bảng chọn dây (thiên an toàn, không phải bảng tiêu chuẩn), màu dây, số liệu ép tim, khoảng cách trong phòng tắm.
- **Kiểm tra**: `tsc -b`, `lint`, `test` (151), `content:check`, `build` đều sạch. Đã xem bằng Chrome (desktop 1280 và điện thoại 390): bài mới, mô phỏng, chat bật/tắt. Đã sửa khung chat bị tràn ngang và lỗi máy chủ bị ghi đè thành "Mất kết nối". Chưa xem hết mọi sơ đồ ở cả hai nền sáng tối.
- **Máy khác sau khi kéo mã**: chạy `npm install` (thêm `@anthropic-ai/sdk`), rồi đăng nhập `ant auth login` hoặc đặt `ANTHROPIC_API_KEY` trong `.env.local`, khởi động lại app.
- **Việc tiếp**: gọi thử chat thật trên máy chính; người trong nghề rà nội dung `m1h`.

## Cập nhật phiên 2, lượt 7 (2026-12-23): phòng chữa cháy khí tương tác (FM-200, HSSD, nút hủy)
Người dùng hỏi app đã có chữa cháy (nước, bọt, FM-200, HSSD) chưa, rồi hỏi phòng FM-200 đã có hình hay sơ đồ chưa. Rà soát: có bài `m4-fire`, ảnh `fm200`, sơ đồ khối `fire-sequence`, cảnh phòng PCCC; chưa có sơ đồ bố cục phòng, chưa có HSSD, khí trơ chỉ nằm trong bảng. Người dùng yêu cầu **sơ đồ tương tác bấm được nút hủy (abort), làm mọi thứ cần thiết**. Đã làm:
- **Mô phỏng `gas-room`** (`src/features/lesson/GasSims.tsx` + `GasSims.module.css`, dữ liệu bộ phận và hướng dẫn giai đoạn ở `gasParts.ts`; gắn vào bài `m4-fire` ngay sau ảnh `fm200`): mặt bằng và mặt cắt đứng cùng một hình SVG (phòng máy hai vùng A/B, ống hút VESDA, đầu báo trần và dưới sàn, đường ống xả, bốn đầu phun, cửa xả áp, van gió, tủ xả khí, phòng bình khí, biển cảnh báo, còi đèn, người đi ra cửa). 13 bộ phận bấm được, mỗi bộ phận trả lời năm câu (là gì, làm gì, nằm đâu, hỏng thì sao, NOC làm gì) kèm liên kết sang phòng PCCC.
  - Ba tình huống: **cháy thật**, **bụi một vùng** (cross-zone chặn xả), **bụi cả hai vùng** (cần giữ nút hủy rồi reset tủ sau khi sạch khói). Ba loại khí: FM-200, Novec 1230, khí trơ IG-541. Cấu hình: thời gian trễ 10 đến 60 giây, cửa chèn mở, van gió hở, lỗ xuyên tường chưa trám, có người trong phòng, kiểu nhả nút hủy (đếm tiếp hoặc đếm lại từ đầu).
  - Thao tác: Chạy, Tạm dừng, tốc độ 1x 2x 4x, **Xem camera**, **Giữ nút hủy**, **Reset tủ**, **Kéo nút xả tay**, **Thông gió**. Giai đoạn ngâm tự tua nhanh. Biểu đồ nồng độ so với ba mốc (mức dập cháy, thiết kế, NOAEL) và vùng ngâm 10 phút, nhật ký sự kiện như màn hình NOC, kết quả cuối (dập tắt, tái cháy, cháy lan, chặn được xả nhầm, xả nhầm) kèm cảnh báo nếu còn người trong phòng.
  - Điều mô phỏng dạy: tủ chốt báo động nên khói tan cũng không dừng đếm ngược; hủy khi đang cháy thật làm lửa lớn; phòng rò khí thì nồng độ tụt dưới mức dập cháy trước khi hết thời gian ngâm và lửa tái cháy; trễ quá ngắn thì người không ra kịp.
- **Logic thuần có test**: `src/lib/gasSuppression.ts` (hàm `initSim`, `advance`, `act`, `holdSeconds`) và `gasSuppression.test.ts` (18 test: số liệu khí, ba kết cục cháy thật, báo giả, hủy, reset, xả tay, độ kín). Tất cả hằng số (nồng độ, thời gian ngâm 600 s, tốc độ cháy 0,8 %/s, thời gian rò, 8 s phản ứng và 10 s đi ra) là **số minh họa**, đã ghi chú ngay dưới mô phỏng.
- **Bài `m4-fire` thêm** (`module4c.ts`): mục mô phỏng, "Hút khói sớm: VESDA, HSSD và bốn mức báo" (HSSD là cách gọi chung của loại độ nhạy cao, VESDA là tên sản phẩm), "Nút hủy, nút xả tay và vì sao phải hai vùng", "Phòng phải kín: thời gian ngâm và thử độ kín" (door fan test), bảng so sánh FM-200, Novec 1230, IG-541, "Sau khi xả". Hai ghi chú `verify`.
- **Thiết bị nhỏ mới** (`equipment/facility.ts`): `abort-manual`, `gas-nozzle`, `relief-vent`, `fire-damper`, `sounder-strobe`; cảnh phòng PCCC (`scenes.ts`) mở rộng từ 4x2 lên 4x3 (11 thiết bị, thêm đường tín hiệu); `procLinks.ts` gắn vào `rb-gas-release` và `rb-fire-alarm`; runbook `rb-gas-release` thêm bước xem camera, giữ hủy tới khi sạch khói, không mở cửa lúc ngâm, hai lưu ý (không chèn cửa, không giữ hủy khi chưa có bằng chứng).
- **Thuật ngữ** thêm 10 mục (HSSD, FM-200, Novec 1230, khí trơ, nút hủy, xác nhận chéo, thời gian ngâm, cửa xả áp, thử quạt cửa, NOAEL và LOAEL). **Câu hỏi** thêm 18 (`questions/bank14.ts`, id `q-gas-*` và `i-gas-*`).
- **Cờ `needsVerify` mới**: nồng độ thiết kế và tối thiểu (FM-200 7% và 6,25%, Novec 1230 5% và 4,5%, IG-541 38% và 34%), NOAEL và LOAEL, thời gian xả (10 s và 60 s), thời gian ngâm 10 phút, tên bốn mức VESDA và việc nối từng mức, cách nút hủy hoạt động theo từng tủ, vị trí nút hủy, tên gọi HSSD, GWP. Cần người trong nghề đối chiếu với hồ sơ thiết kế thật và NFPA 2001 hoặc ISO 14520 trước khi dùng cho phỏng vấn.
- **Đã xem bằng mắt** (playwright-cli): nền sáng và tối trên desktop, chạy cháy thật đến hết (hủy, xả, ngâm, thông gió, kết quả), chạy bụi hai vùng (camera, giữ hủy, reset), thẻ bộ phận, điện thoại 390 px (không tràn ngang, hình cuộn ngang trong khung). Đã sửa chữ đè nhau và một lỗi `d` của path SVG. Chưa xem: ba loại khí và ba mục độ kín ở mọi kích thước, màn hình trình đọc.
- Kiểm tra: `tsc -b`, `npm run lint`, `npm test` (124 test), `npm run content:check` đều sạch. API (cổng 3001) không bật khi kiểm tra nên console có lỗi 502 `/api/progress` là bình thường.
- **Phần "hoàn thiện nốt" cùng ngày (nước và bọt)**:
  - **Bài mới `m4-fire-water`** (`module4c.ts`, sau `m4-fire`, đã gắn vào miền "Managing Safety & Statutory Requirements" của CDFOM trong `paths.ts`): phòng nào dùng hệ nào (bảng), sprinkler ống ướt, ống khô, pre-action (không khóa, một khóa, hai khóa), bơm và bể nước chữa cháy, bọt cho dầu diesel (kèm ghi chú PFAS và AFFF), NOC theo dõi waterflow, tamper, áp ống, fire watch khi hệ bị vô hiệu hóa.
  - **Mô phỏng `preaction-valve`** (`WaterFireSims.tsx`, logic thuần `src/lib/preaction.ts` + `preaction.test.ts`, 7 test): chọn kiểu hệ thống, bật khói, đầu phun nổ, ống bị va, hoặc bấm tình huống mẫu (cháy thật, báo khói giả, xe nâng va vỡ đầu phun, cháy kèm ống bị va); xem van, nội dung ống, nước ra hay không, tín hiệu về NOC; bảng so sánh 5 kiểu x 4 tình huống tự tính từ cùng logic; 5 bộ phận bấm được. Thời gian nước chạy đầy ống chỉ nêu "có hay không", không đưa số.
  - **Sơ đồ `foam-chain`** (chuỗi nước, bộ định lượng, dung dịch bọt, buồng bọt, lớp bọt), thiết bị mới `foam-system` (đặt trong cảnh phòng kho dầu), 7 thuật ngữ (sprinkler, ống ướt và ống khô, một và hai khóa, waterflow và tamper, bọt, PFAS và AFFF, fire watch), 14 câu hỏi (`questions/bank15.ts`, id `q-fw-*`, `i-fw-*`), liên kết từ `m4-fire`.
  - `needsVerify` mới: tên và hành vi ba kiểu interlock (theo cách gọi NFPA 13), bơm chữa cháy điện và diesel, PFAS và AFFF, fire watch, tỷ lệ trộn bọt (bài không nêu số). Đã xem bằng mắt (sáng, desktop): mô phỏng pre-action và sơ đồ bọt.
  - Số liệu hiện tại: 152 bài, 2 mô phỏng mới trong lượt này (`gas-room`, `preaction-valve`); `npm test` 131 đạt.
- **Chuyển bài PCCC sang mô-đun Tổng quan (m0)**: theo ý người dùng, PCCC là hạ tầng nền chứ không phải vận hành NOC. Hai bài `m4-fire` và `m4-fire-water` giờ là bài 10 và 11 của m0 (sau "Đọc nhãn thiết bị", trước "Tier"). **Id giữ nguyên tiền tố m4** vì tiến độ đã lưu, liên kết, câu hỏi và runbook đều trỏ theo id; đổi id sẽ làm mất tiến độ. Nội dung nằm ở `lessons/module0d.ts` (`MODULE0D`), thứ tự ở `M0_ORDER` trong `lessons/index.ts`. m0 có 19 bài, m4 còn 16. Đã sửa blurb m0 và m4, `honestNote` trong `paths.ts`, và thêm `lessons` vào hàng blueprint CDCP "Phòng cháy, an ninh, an toàn" và hàng NOC "Công suất, an ninh, an toàn" để liên kết đúng bài.
- **Còn lại**: mô phỏng chưa có phát hiện khí ắc quy lithium và sương nước (water mist); chưa lưu điểm mô phỏng vào tiến độ; chưa xem sim pre-action trên điện thoại và nền tối; chưa xem ba loại khí và ba mục độ kín của sim FM-200 ở mọi kích thước.
- Git: chưa commit lượt này (theo quy ước chỉ commit khi người dùng yêu cầu, không ghi Claude làm đồng tác giả trong commit của dự án, xem CLAUDE.md).

## Cập nhật phiên 2, lượt 6 (2026-12-21): đẩy GitHub và khóa SOC Tier 1, Tier 2 (mô-đun m8 và m9)
- **Git**: commit 52c0567 (sơ đồ và ảnh lượt 5) đã đẩy lên `origin/main` của repo private `Hieulangtu/Data_center_app`, tác giả chỉ `Hieulangtu`, không có Co-Authored-By Claude (yêu cầu của người dùng, áp dụng cho mọi commit và PR từ nay). Câu hỏi "đổi repo sang công khai không" vẫn chưa được trả lời.
- **Hai mô-đun SOC** (người dùng yêu cầu tách): **m8 "SOC Tier 1: triage và vận hành cảnh báo"** (11 bài, `module8a.ts`, `module8b.ts`) và **m9 "SOC Tier 2: điều tra và ứng phó sự cố"** (10 bài, `module9a.ts`, `module9b.ts`; id bài đổi sang tiền tố `m9-`). Nguồn dùng chung `SRC_SOC` ở module8a; thứ tự trong `M8_ORDER` và `M9_ORDER` của `lessons/index.ts`. Lộ trình chứng chỉ cũng tách hai: `soc1` (m8) và `soc2` (m9). Nội dung:
  - Tier 1 (11 bài): m8-soc-role, m8-fundamentals, m8-frameworks (Kill Chain, ATT&CK, Pyramid of Pain), m8-logs (sự kiện Windows, Sysmon, Linux), m8-siem (KQL và SPL ví dụ), m8-triage (bảy bước, bốn kết luận, mẫu ghi chú), m8-network, m8-endpoint (cây tiến trình, LOLBins, bám trụ), m8-email (SPF, DKIM, DMARC, defang), m8-intel (IOC, TLP 2.0, OPSEC), m8-handoff (vòng đời NIST, tiêu chí chuyển lên, mẫu chuyển giao).
  - Tier 2 (10 bài): m9-t2-role, m9-investigation (pivot, dòng thời gian, bệnh nhân số không, ví dụ giả định), m9-windows-ad (dấu vết kỹ thuật thông tin xác thực, chỉ ở góc nhìn phòng thủ), m9-malware (tĩnh, động, YARA, ransomware), m9-forensics (thứ tự biến động, chuỗi bảo quản), m9-contain (ngăn chặn, diệt trừ, khôi phục, playbook), m9-detection (Sigma, tuning, săn mối đe dọa, SOAR), m9-dc-security (BMC, OT, nhiều khách thuê, vật lý gặp số), m9-metrics (MTTD, MTTR, báo cáo, nghĩa vụ thông báo), m9-career (lộ trình, chứng chỉ, phòng lab, phỏng vấn).
- **25 sơ đồ mới** trong `src/content/figures-soc.ts` (gộp vào `FIGURES`), dùng lại các kind có sẵn (flow, lanes, stack, timeline, compare, hub, steps, graph); 4 hình graph: net-visibility, process-tree, ad-attack-path, dc-sec-zones. Đã chụp xem bằng mắt nền tối desktop (chưa xem nền sáng và điện thoại).
- **69 câu hỏi mới** `questions/bank13.ts` (mcq và phỏng vấn, mỗi bài 3 đến 4 câu); **hai lộ trình mới `soc1` (Tier 1, mô-đun m8, 2 nhóm) và `soc2` (Tier 2, mô-đun m9, 4 nhóm)** trong `paths.ts` (ban đầu gộp một lộ trình `soc`, người dùng thấy vẫn gộp nên đã tách ở commit 8549f99); thêm liên kết từ `m4-role` và `m4-career` sang `m8-soc-role`.
- **Đối chiếu chuẩn (người dùng yêu cầu đảm bảo giáo trình đúng chuẩn), đã tra nguồn và sửa:** (1) MITRE ATT&CK: từ v19 (28/4/2026) Enterprise có **15 chiến thuật** (Defense Evasion tách thành Stealth TA0005 và Defense Impairment TA0112), bản mới nhất tra được là v20 (10/2026); bài, hình và đáp án đã sửa, ghi chú bản cũ có 14; mã kỹ thuật nhóm Defense Evasion (T1070, T1562) có thể đã được gộp hoặc đổi, đã ghi nhắc kiểm tra. (2) NIST SP 800-61: **Revision 3 (4/2025) đã thay Revision 2**, gắn với CSF 2.0; bài giữ khung bốn giai đoạn của bản 2 vì còn phổ biến, kèm ghi chú và ánh xạ. (3) Luật Việt Nam: **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (hiệu lực 1/1/2026, Nghị định 356/2025/NĐ-CP) và Luật An ninh mạng 116/2025/QH15 (hiệu lực 1/7/2026)** đã có; chưa xác nhận được thời hạn thông báo trong bộ luật mới, nên bài không nêu thời hạn theo luật hiện hành, chỉ nhắc 72 giờ của Nghị định 13/2023 là quy định trước đây. (4) TLP 2.0 đã khớp (RED, AMBER+STRICT, AMBER, GREEN, CLEAR). (5) Kerberoasting 4769 kiểu 0x17 khớp, đã thêm ghi chú RC4 đang bị thay dần. (6) CySA+: có V4, CS0-003 đang ngừng; Security+ SY0-701. Các mã sự kiện Windows, Sysmon, cổng, SPF/DKIM/DMARC, Kill Chain, Pyramid of Pain, RFC 3227 là kiến thức ổn định, đã đối chiếu từ hiểu biết chuẩn nhưng chưa tra từng nguồn gốc.
- Số liệu mới: 151 bài, 691 câu hỏi (content:check), 119 sơ đồ.
- Nội dung đã gắn `needsVerify` hoặc ghi chú "verify": mã sự kiện Windows và kiểu mã hóa Kerberos, phiên bản NIST SP 800-61 (r2 và r3), TLP 2.0, mã ATT&CK, mã đề chứng chỉ (Security+, CySA+), tên nền tảng luyện tập, nghĩa vụ thông báo pháp lý (GDPR 72 giờ, Nghị định 13/2023/NĐ-CP). Mọi IP và tên miền trong bài dùng dải tài liệu (203.0.113.0/24, 198.51.100.0/24, example.com).
- Kiểm tra: `tsc -b` sạch, `npm run lint` sạch, `npm test` 106 đạt, `npm run content:check` hợp lệ.
- Chưa làm (gợi ý): chế độ luyện "Hàng đợi cảnh báo SOC" giống hàng đợi ticket NOC (người học triage cảnh báo, chọn kết luận); lab nhật ký và truy vấn SIEM mô phỏng; xem hình m8 trên nền sáng và điện thoại; đối chiếu cờ needsVerify của m8.
- Git: đã đẩy `origin/main`: `a80a100` (khóa SOC m8, m9) và `8549f99` (tách lộ trình soc1, soc2); tác giả chỉ `Hieulangtu`, không Co-Authored-By Claude. Cây làm việc sạch.

### Bắt đầu phiên sau từ đây (bàn giao cuối ngày 2026-12-21)
1. Mở app, tải lại (Ctrl+F5; nếu chạy bản build qua `chay-app.cmd` thì chạy lại để nhận bản mới) và xác nhận trang Bài học và Lộ trình hiện **hai** mục SOC Tier 1 và Tier 2 riêng. Nếu người dùng vẫn thấy gộp, hỏi họ đang ở trang nào.
2. Gợi ý làm tiếp, theo mức ưu tiên: (a) chế độ luyện "Hàng đợi cảnh báo SOC" giống `/on-tap/ticket`; (b) lab nhật ký và truy vấn SIEM mô phỏng; (c) xem hình m8, m9 trên nền sáng và điện thoại; (d) đối chiếu nguồn các điểm đã nêu "chưa xác nhận": thời hạn thông báo vi phạm theo Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP, và mã kỹ thuật ATT&CK nhóm Defense Evasion sau v19 (T1070, T1562 có thể đã đổi).
3. Câu hỏi treo chưa có đáp án: có đổi repo GitHub sang công khai không (hiện private).
4. Các việc cũ trong mục "Việc tiếp theo" bên dưới vẫn còn hiệu lực (thẻ thiết bị, tăng câu hỏi, kiểm thử điện thoại, tách code theo tuyến).

## Cập nhật phiên 2, lượt 5 (2026-12-21): sơ đồ minh họa và ảnh thật cho bài học
Người dùng nhận xét phần bài học "Nền tảng Data Center" ít ảnh minh họa và nhờ rà soát, thêm ảnh (tự vẽ, tải về hoặc lấy nguồn tùy chọn). Kết quả rà soát: trước lượt này 75/130 bài không có hình, mô phỏng, widget hay ảnh nào (m0: 11/17 bài, m3: 28/30, m7: 12/15, m4: 11/17). Sau lượt này còn **5 bài**: `m1e-earth`, `m3-sdwan`, `m3-ccnp`, `m7-people`, `m7-exam` (đều thiên về văn bản hoặc bảng; chưa chọn được hình có giá trị thật).
- **Hệ sơ đồ mới** (khối bài `{ t: 'figure', id }`): dữ liệu hình ở `src/content/figures.ts` (gộp `figures-m0.ts`, `figures-ops.ts` cho m4-m7 và m1, m1e, `figures-tech.ts` cho m3), bộ vẽ ở `src/features/lesson/Diagrams.tsx` + `Diagrams.module.css`, các hình SVG vẽ tay ở `DiagramsCustom.tsx`. Hình dựng từ dữ liệu (chỉ cần khai báo nội dung, tự co theo chiều rộng, có tông màu điện/lạnh/mạng): `flow`, `lanes`, `stack`, `timeline`, `compare`, `bars`, `hub`, `steps` (chỉ dùng cho chuỗi thật), `graph` (đồ thị tự đặt tọa độ: nút, cạnh có nhãn, nhóm, ghi chú). Hình `custom` là SVG riêng, id phải có trong `CUSTOM_FIGURE_IDS` và bảng `CUSTOM` (TypeScript ép đồng bộ). Thêm hình mới: khai báo trong file figures phù hợp rồi chèn `{ t: 'figure', id: '...' }` vào bài; `npm run content:check` báo lỗi nếu id không tồn tại.
- **94 sơ đồ**: m0 có 18 (gồm 7 hình vẽ tay: mặt cắt tòa nhà, rack 42U có kích thước, mặt bằng cơ sở, bốn đường Tier, thang dự phòng N đến 2N+1, tách điện PUE, giải phẫu tấm nhãn), m1/m1e/m4/m5/m6/m7 và m3 (spine-leaf, OSI, VLAN trunk, STP, AD, OSPF, VXLAN, BGP hai nhà mạng, ACI...). Hai hình vẽ tay thêm ở m4: vòng an ninh sáu lớp và xương cá.
- **18 ảnh thật mới** trong `public/photos/` và `src/content/photos.ts` (tổng 34), tất cả từ Wikimedia Commons, giấy phép đã kiểm qua API (CC0, public domain, CC BY, CC BY-SA), có tác giả và liên kết trang gốc: google-aerial, dc-cold-aisle, noc-room, eniac, mainframe-room, battery-bank, fm200, rack-rear-nersc, switch-patch, ladder-rack, cable-mgmt, fiber-patch, tape-library, blade-chassis, dome-camera, card-reader, smoke-beam, estop. Gắn vào m0-what/evolution/types/roles/rack/labels/layout, m1-ups, m3-phys, m4-access/fire, m5-server/backup, m6-cabling.
- Số liệu minh họa trong hình đều bám chính văn; con số chưa chắc (số AS, tên EPG, "ví dụ") được ghi rõ là ví dụ. Hình AD, syslog, OSPF, VXLAN dùng kiến thức chuẩn phổ biến, nên đối chiếu thêm khi dùng để thi chứng chỉ.
- Đã kiểm bằng ảnh chụp: nền tối (desktop) cho hầu hết hình, nền sáng cho một số hình, điện thoại cho vài hình. Trên điện thoại các hình SVG rộng cuộn ngang (có dòng gợi ý "Vuốt ngang"), chữ nhỏ hơn bình thường; có thể cân nhắc bản dọc riêng cho vài hình lớn (mặt cắt tòa nhà, mặt bằng).
- Kiểm tra: `tsc -b` sạch, `npm run lint` sạch, `npm test` 106 test đạt, `npm run content:check` "Nội dung hợp lệ", `npm run build` thành công.
- Chưa làm: xem lại bằng mắt toàn bộ hình trên nền sáng và điện thoại (mới xem mẫu); hình cho 5 bài còn lại ở trên; cân nhắc cảnh báo "hình chưa dùng" trong content:check.
- Git: các thay đổi này chưa commit. Nếu commit, theo yêu cầu người dùng KHÔNG ghi Claude làm đồng tác giả (chỉ tên người dùng).

## Cập nhật phiên 2, lượt 4 (2026-12-21): điện nhẹ, cảm biến, an ninh kỹ thuật, chiếu sáng, nghiệm thu, bảo hành (có nghiên cứu chuẩn)
Người dùng hỏi: bắt đầu học được chưa, DC có đúng "3 thành phần", điện nhẹ (đèn, camera, cảm biến, lấy dữ liệu giám sát) đã có chưa, vận hành, bảo hành, chạy không tải đã có chưa; rồi yêu cầu "nghiên cứu kỹ (chuẩn mực, tài liệu chuẩn) và hoàn thiện". Đã tra nguồn (ISO/IEC 22237 và EN 50600, TIA-942-C, IEC 61140, ASHRAE Guideline 0 và khung L1-L5, NFPA 110, IEEE 450, Uptime TCCF, EN 54-20, NFPA 72/101/80, IEC 62676-4, EN 1838 và EN 50172, BS 5266-1, ASHRAE TC 9.9, tài liệu bảo hành của hãng, Nghị định 06/2021/NĐ-CP) rồi viết lại bằng lời của mình.
- **6 bài mới** trong `src/content/lessons/module6b.ts` (`MODULE6B`, mô-đun m6; thứ tự m6 nay có `M6_ORDER` trong `lessons/index.ts`): `m6-elv` (điện nhẹ là gì, các hệ, đường đi dữ liệu), `m6-sensing` (cảm biến, vị trí đặt, chất lượng dữ liệu, thiết kế cảnh báo), `m6-security-tech` (ra vào, khóa fail-safe/fail-secure, camera DORI, dung lượng lưu), `m6-lighting` (ánh sáng, đèn thoát hiểm), `m6-commissioning` (nghiệm thu L1-L5, tải giả, IST, vì sao không thử không tải, bàn giao cho NOC), `m6-warranty` (bốn loại bảo hành và hợp đồng, RMA, quy trình mở case).
- **Sửa `m0-pillars`**: "ba trụ cột chính và các hệ thống hỗ trợ", thêm bảng hệ hỗ trợ và bài tương ứng.
- **5 mô phỏng mới**: `ElvSims.tsx` (`elv-flow`, `sensor-quality`, `cctv-planner`) và `CxSims.tsx` (`cx-ladder`, `warranty-who`); đã đăng ký ở `types.ts`, `Sims.tsx`, `SIM_IDS` (`scripts/content-check.ts`). Đã chụp ảnh tối, sáng, điện thoại; sửa nhãn bị cắt và `textAnchor` (CSS `.tSub` ghi đè thuộc tính SVG, phải dùng `style={{ textAnchor }}`).
- **Câu hỏi 571 → 622**: `bank12.ts` (51 câu cho 6 bài mới và m0-pillars; id `q-elv-*`, `q-sens-*`, `q-stech-*`, `q-light-*`, `q-cx-*`, `q-war-*`). **Thuật ngữ**: thêm 28 mục (ELV, DDC, PLC, gateway, DORI, fail-safe, ASD, OPR, BoD, CxA, IST, load bank, wet stacking, RMA...). Liên kết chéo từ `m4-monitor`, `m4-fire`, `m4-access`, `m6-design`, `m6-cost`, `m7-projects`, `m7-maintenance`, `m1e-gen`; bài mới gắn vào blueprint `paths.ts` (CDFOM, CDCP).
- **Số liệu hiện tại**: 130 bài, 622 câu hỏi, 14 thẻ thiết bị. tsc, lint, 106 test, content:check, build đều sạch.
- **Nguồn không xác nhận được, đã đánh `verify`/`needsVerify` trong bài (cần người trong nghề duyệt)**: số cảm biến và khoảng cách mỗi rack (ASHRAE, nguồn thứ cấp mâu thuẫn); mức 500/200 lux của TIA-942; thời lượng đèn thoát hiểm 1 giờ hay 3 giờ và chu kỳ thử ở Việt Nam; bản 2025 của IEC 62676-4 (chỉ biết đổi cách phân mức); phác đồ thử máy phát hằng năm theo NFPA 110; thời hạn bảo hành công trình theo luật Việt Nam (mốc 12/24 tháng KHÔNG xác nhận được, Nghị định 06/2021 có thể đã được thay); hiệu lực TCVN 9250 (đã không đưa vào bài).
- **Còn lại**: thẻ thiết bị mới (camera IP, bộ điều khiển ra vào, tủ báo cháy, ASD, DDC/gateway) chưa làm; chưa có quy trình (`procedures.ts`) riêng cho thử đèn thoát hiểm hay mở case bảo hành; anti-passback và mantrap chưa có nguồn chuẩn, nội dung viết theo thực hành phổ biến.

## Cập nhật phiên 2, lượt 3 (2026-12-21): đánh bóng giao diện, dễ thao tác, giao diện sáng
- **Giao diện sáng/tối**: chế độ sáng đã có từ trước và được kiểm lại ở mọi trang chính (chụp ảnh sáng và tối, máy tính và điện thoại). Nay **mặc định theo hệ điều hành** (`prefers-color-scheme`), đổi theo khi hệ điều hành đổi, cho đến khi người dùng bấm nút (khi đó nhớ lựa chọn, khóa `mat-cat-theme`). Script ở `index.html` áp chủ đề trước khi vẽ nên không nhấp nháy. Đổi sáng/tối có chuyển màu 0,3 giây (`html[data-theme-anim]` trong `global.css`). Sửa vài chỗ tương phản kém ở chế độ sáng (ma trận P1-P4, nút "Hỏng" trong sim, ô rack).
- **Tìm kiếm nhanh** (`src/app/SearchPalette.tsx`): nút ở thanh đầu trang, phím **Ctrl+K** (Cmd+K) hoặc **/** ở mọi trang. Tìm không cần gõ dấu trong thiết bị, bài học, quy trình, phòng, thuật ngữ; mũi tên chọn, Enter mở, Esc đóng. Dùng thẻ `<dialog>` gốc (tự bẫy focus). Tải khi cần (lazy).
- **Điện thoại**: thanh điều hướng dưới cố định (5 mục, có biểu tượng, huy hiệu thẻ đến hạn, tính cả vùng an toàn của iPhone) thay cho thanh trên bị bó chữ nhỏ.
- **Mượt hơn**: các trang nặng (tòa nhà, phòng, thiết bị, bài học, quy trình, ôn tập, lab...) tải theo tuyến (`React.lazy`) kèm vòng quay chờ; thẻ bấm được nâng nhẹ khi trỏ vào và lún khi bấm; nút có trạng thái bấm. Vẫn tôn trọng `prefers-reduced-motion`.
- **Học dễ hơn**: trang bài học có thanh tiến độ đọc mỏng dưới thanh đầu trang và hộp "Trong bài này" (nhảy tới từng mục, không đổi địa chỉ vì app dùng `#`); bảng trong bài cuộn ngang được trên điện thoại thay vì bóp chữ; trang chủ hiện tên "Bài tiếp theo" ngay dưới nút Tiếp tục học. Thêm liên kết "Bỏ qua điều hướng" cho bàn phím.
- **Lưu ý kỹ thuật**: khi ghi đè một file CSS lớn bằng heredoc trong lúc `vite dev` chạy, vite có thể cache bản rỗng và trang mất style; chạy `touch` lên file đó để nạp lại.
- **Chưa làm**: gói chính vẫn 1,5 MB (không nén) vì toàn bộ dữ liệu bài học, câu hỏi và thiết bị nằm trong gói đó (trang đầu cần tiến độ và câu hỏi đến hạn). Tách dữ liệu theo tuyến cần đổi cách kho tiến độ đọc câu hỏi; chạy cục bộ thì không thấy chậm. Chưa kiểm bằng trình đọc màn hình. Chưa có lọc/tìm trong từng danh sách dài ngoài ô tìm kiếm chung.

## Cập nhật phiên 2, lượt 2 (2026-12-21): chế độ Hàng đợi ticket NOC và dọn trạng thái "đang dựng"
- **Hàng đợi ticket NOC** (`/on-tap/ticket`, `src/features/practice/TicketQueue.tsx` + `.module.css`; dữ liệu `src/content/tickets.ts`; logic thuần `src/lib/tickets.ts`; 17 test ở `src/lib/tickets.test.ts`). Khác `ShiftSim` (một sự cố, nhiều bước): đây là **hàng đợi nhiều ticket đến theo thời gian** với đồng hồ ca. 3 ca x 6 ticket (`ca-dem`, `ca-sang`, `ca-chieu`), mỗi ticket có dữ liệu giám sát, tác động và mức khẩn.
  - Người học chọn **mức ưu tiên P1-P4**, **người nhận trước** (9 vai: điện, lạnh, mạng, phòng máy, bảo vệ, báo cháy, trưởng ca, nhà mạng, hỗ trợ khách), **việc đầu tiên** (4 phương án xáo trộn). Mức ưu tiên **suy ra từ ma trận tác động x mức khẩn** của bài `m4-incident` (có test khóa ma trận trùng công cụ trong bài).
  - **Thứ tự xử lý được tính**: mỗi ticket tốn 5 phút mô phỏng; P1 phải phản hồi trong 10 phút, P2 trong 20 phút kể từ lúc đến (số mô phỏng, đã ghi chú trên trang). Ticket P1 cố ý đến muộn hơn lúc bắt đầu ca. Có test chứng minh thiết kế: làm theo thứ tự đến thì P1 quá hạn ở cả 3 ca; làm P1 rồi P2 trước thì đạt 100%.
  - Chấm 12 điểm/ticket: ưu tiên 4 (đánh giá cao hơn một bậc 2, thấp hơn một bậc 1, thấp từ hai bậc là cờ "nguy hiểm"), người nhận 2, việc đầu tiên 4, đúng hạn 2. Màn tổng kết có thanh theo từng phần, bảng theo thứ tự đã làm, thứ tự gợi ý, điểm yếu nhất kèm liên kết bài.
  - Điểm ghi chú nội dung: mất cả một đường dự phòng chính (nguồn B, một ISP, UPS vào bypass) xếp **P2** theo bảng ví dụ trong bài, dù gợi ý của công cụ ma trận ghi "mất dự phòng" ở mức tác động thấp; ticket ghi rõ lý do. Chưa lưu điểm vào tiến độ (không có trong `progress.ts` và SQLite).
  - Đã gắn: thẻ ở trang Ôn tập, liên kết từ bài `m4-incident` và `m4-escalation`. Đã chụp ảnh kiểm giao diện tối, sáng và điện thoại.
- **Dọn trạng thái**: 4 lộ trình (`dc-core`, `cdfom`, `ccna`, `ccnp`) từng mang nhãn "Đang dựng" nay là `ready`, vì đã kiểm: mọi miền blueprint đều ánh xạ vào bài có thật và không còn mục `gaps`. Các ghi chú trung thực (cần lab thật, đề thử, đối chiếu nguồn chính thức) giữ nguyên. Danh sách `UPCOMING` ("Thẻ thiết bị còn lại") lỗi thời vì 14 thẻ thiết bị đều đã có; nay rỗng và mục đó tự ẩn khỏi trang Bài học. Cập nhật số bài trong ghi chú `dc-core` (109 bài).
- **Số liệu hiện tại**: 124 bài, 571 câu hỏi, 14 thẻ thiết bị, 20 phòng, 28 lab mạng, 6 kịch bản ca trực, 3 ca ticket. 106 test, build, lint, kiểm tra nội dung đều sạch.
- **Còn lại (thật sự)**: lưu điểm ticket vào tiến độ; thêm ca ticket (an ninh, mạng, ca cuối tuần); 5 bài chưa có câu hỏi (`m0-evolution`, `m0-glossary`, `m1e-career`, `m3-intro`, `m7-exam`) và 13 bài chỉ có 1-2 câu; ngân hàng câu hỏi còn 571 (mục tiêu 1000+); ảnh thật (ắc quy, ATS, patch panel); tách code theo tuyến (gói build >500 kB); lab mạng còn thiếu EtherChannel, IPsec, IPv6, multicast, QoS.

## Cập nhật phiên 2 (2026-12-21): chiller vận hành từng bước, staging, free cooling, câu hỏi lấp khoảng trống
Người dùng hỏi app đã giải thích cách vận hành chiller và điều hòa chi tiết chưa. Rà soát: nguyên lý điều hòa (`m2-ac-basics`, `m2-cycle`, `m2-ph`, `m2-compressor`) và chiller (`m2-chiller`, `m2-tower`, `m2-loop`) đã có, nhưng thiếu bài đi **theo thời gian** (khởi động đến dừng) và bài về **điều khiển nhiều chiller**. Đã làm:
- **2 bài Lạnh mới** (`src/content/lessons/module2d.ts`): `m2-chiller-run` (bốn chặng nhiệt, tám bước khởi động đến dừng, vì sao chiller không chạy ngay, đọc màn hình chiller, ranh giới an toàn) và `m2-staging` (staging, hysteresis, lead-lag, nâng nhiệt độ nước cấp, free cooling kiểu nước/gió, bảng việc NOC). Thứ tự trong `M2_ORDER` ở `lessons/index.ts`: `m2-chiller-run` sau `m2-chiller`, `m2-staging` sau `m2-loop`. Mô-đun Lạnh có 15 bài. Runbook chiller (`procedures.ts`) liên kết hai bài mới.
- **2 mô phỏng mới** (`src/features/lesson/ChillerSims.tsx`, đăng ký ở `Sims.tsx`, `types.ts` và `SIM_IDS` trong `scripts/content-check.ts`): `chiller-run` (8 bước, đường nước/môi chất sáng theo trạng thái, nhiệt độ bốn điểm, thanh trượt tải với cân bằng năng lượng nhiệt thải = nhiệt lạnh + điện máy nén) và `chiller-staging` (4 chiller N+1, thanh trượt tải và nhiệt độ bầu ướt, đánh hỏng từng máy, bật/tắt free cooling, kết luận đủ/hết dự phòng/thiếu công suất). Đã chụp ảnh kiểm bằng `playwright-cli` ở giao diện tối.
- **Câu hỏi 514 → 571**: `bank10.ts` (17 câu cho hai bài mới) và `bank11.ts` (40 câu lấp khoảng trống, đối chiếu chính văn bài: m2-env, m2-loop, m2-heat, m2-cycle, m2-trouble, m1-basics, m1-chain, m1-safe, m1-trouble, m3-wlan, m3-ccnp). Phép đo: trước đó 8 bài chưa có câu hỏi nào và 21 bài chỉ có 1-2 câu.
- **Số liệu minh họa cần lưu ý**: COP theo tải (`copAt`) và ngưỡng free cooling theo bầu ướt (đầy đủ dưới khoảng 8 °C, về 0 ở 16 °C) là **giả định minh họa**, đã ghi chú ngay dưới mô phỏng. Con số "vài phần trăm điện mỗi độ nâng nước cấp" để ở dạng `verify`, chưa đưa số cụ thể.
- **Còn lại sau lượt này**: 5 bài chưa có câu hỏi (`m0-evolution`, `m0-glossary`, `m1e-career`, `m3-intro`, `m7-exam`) và 13 bài chỉ có 1-2 câu (`m0-what`, `m0-types`, `m0-roles`, `m0-journey`, `m0-layout`, `m0-units`, `m0-failures`, `m1e-cable`, `m3-trouble`, `m4-capacity`, `m4-comm`, `m4-scenarios`, `m4-career`). Chưa làm: chế độ ticket NOC, thẻ thiết bị bơm nước lạnh có sơ đồ chi tiết hơn, ảnh thật (ắc quy, ATS, patch panel), tách code theo tuyến (gói build vẫn >500 kB).
- Máy có sẵn một phiên `vite` (cổng 5173) do người dùng chạy; lượt này dùng lại, không bật thêm tiến trình nào.

## Cập nhật phiên 1 (lượt 11): lab HSRP, STP, NAT, DHCP, BGP và sửa điều hướng
- **9 bài lab mới** (`LABS_MORE` trong `src/content/labs.ts`), tổng 28: `hsrp-co-ban`, `stp-root-bridge`, `nat-pat`, `dhcp-relay` (CCNA), `bgp-ebgp` (CCNP) và 4 bài sự cố `hsrp-su-co`, `stp-bao-ve-cong`, `nat-su-co`, `bgp-su-co`. Danh sách lab có bộ lọc theo cấp độ.
- **Bộ máy CLI** (`src/lib/cli/extra.ts`, lệnh ở `commands.ts`): HSRP (`standby ...`, `show standby [brief]`, Active/Standby theo priority, IP, preempt; lệch nhóm, VIP hoặc phiên bản thì không thấy láng giềng; router Active mới trả lời ping VIP), STP (`spanning-tree mode|vlan priority|root primary|portfast|bpduguard`, `show spanning-tree [vlan|summary]`, `show interfaces status`; bầu root theo priority + VLAN + MAC, cổng Altn BLK, BPDU guard khóa cổng PortFast nhận BPDU từ switch lạ), NAT (`ip nat inside|outside|pool|inside source static|list ... interface|pool [overload]`, `show ip nat translations|statistics`; dịch các luồng khai báo trong preset, đánh giá ACL, thiếu outside, thiếu overload, hết pool), DHCP (`ip dhcp pool|excluded-address`, `ip helper-address`, `show ip dhcp binding|pool`; máy khách giả lập, cấp từ pool cục bộ hoặc qua relay tới máy chủ giả lập), BGP (`router bgp`, `neighbor remote-as|shutdown`, `network ... mask`, `show ip bgp [summary|neighbors|... advertised-routes]`; phiên Established khi AS hai đầu khớp, route học được mã B AD 20, network chỉ quảng bá khi prefix có trong bảng định tuyến). 89 test.
- Bài m3-stp, m3-routing, m3-services, m3-bgp có liên kết sang Lab mạng.
- **Sửa điều hướng:** bấm thẻ lộ trình ở trang chủ nay cuộn đúng mục (`ScrollTop` trong `App.tsx` xử lý phần #, mở khối gập chứa mục đó); trang Bài học có mục lục nhanh (theo chứng chỉ và theo mô-đun), mô-đun gập được (mô-đun đầu còn bài chưa học mở sẵn) và nút mở hoặc thu gọn tất cả; breadcrumb trong bài học trỏ về đúng mô-đun; mục lục bên trái của bài học thu gọn trên điện thoại; thanh menu không còn gãy dòng hay tràn ngang ở 390 px.
- **Còn lại:** lab chưa có EtherChannel, IPsec, IPv6, multicast, QoS; mỗi lab vẫn chỉ điều khiển một thiết bị; STP chỉ mô phỏng bầu root và vai cổng (không mô phỏng timer và hội tụ); DHCP chỉ cấp địa chỉ, không mô phỏng option hay lease hết hạn; BGP chỉ eBGP kề trực tiếp (chưa iBGP, route-map, thuộc tính đường đi); ngân hàng câu hỏi còn 495.

## Cập nhật phiên 1 (lượt 10): lab CLI cho OSPF, EIGRP, VRF, GRE và các liên kết còn dở
- **Mở rộng bộ máy CLI** (`src/lib/cli/`): OSPF nhiều vùng (ABR, vùng stub, route `O IA`, `show ip ospf`, `... interface [brief]`, `... database`), DR/BDR theo priority và router ID (DR không preempt, chỉ đổi sau `clear ip ospf process`), cost và `auto-cost reference-bandwidth`, hello/dead timer lệch thì không lên neighbor, `passive-interface default`; **EIGRP** (`router eigrp`, network có hoặc không wildcard, `no auto-summary`, passive, variance, `show ip eigrp neighbors|topology|interfaces`, successor và feasible successor theo điều kiện RD < FD); **VRF** (`ip vrf` và `vrf definition`, `rd`, `ip vrf forwarding` xóa IP cũ, `ip route vrf`, `ping vrf`, `show ip vrf`, `show ip route vrf`); **GRE** (`interface Tunnel`, source, destination, `ip mtu`, `ip tcp adjust-mss`; đường hầm sập khi route tới đích đi qua chính nó, up/up nhưng không thông khi sai destination). `show ip route <ospf|eigrp|static|connected>`. Mỗi lab vẫn mô phỏng một router, các router bên kia là "láng giềng giả lập" khai báo trong preset (`ospfPeers`, `eigrpPeers`, `greRemotes`, `drSnapshot`).
- **10 bài lab mới** (`LABS_CCNP` trong `src/content/labs.ts`), tổng 19: `ospf-nhieu-vung`, `ospf-stub`, `ospf-dr-cost`, `eigrp-co-ban`, `eigrp-variance`, `vrf-lite`, `gre-tunnel` (mức CCNP) và 3 bài xử lý sự cố `ospf-su-co`, `eigrp-su-co`, `gre-su-co`. Mỗi bài có chuỗi lời giải; test chạy lời giải và kiểm tra mọi nhiệm vụ đạt, chưa làm thì chưa đạt. Thêm test hành vi (DR không preempt, lệch stub, variance, VRF tách bảng, GRE sai destination, đệ quy). 66 test.
- Bài m3-ospf-adv, m3-eigrp, m3-tunnel có liên kết sang Lab mạng. Ghi chú lộ trình CCNA/CCNP cập nhật.
- **Hoàn thiện mục dở của lượt 9:** trang thẻ thiết bị có "Runbook và vị trí trong phòng", trang quy trình có "Thiết bị liên quan", bấm tên thiết bị mở trang phòng với thiết bị được chọn sẵn (`/phong/<id>?chon=<thiết bị>`, `src/content/itemRoom.ts`). Đã kiểm giao diện sáng của cảnh phòng.
- **Còn lại:** lab chưa có STP, NAT, DHCP, BGP, FHRP (HSRP), EtherChannel, IPsec; lab chỉ có một thiết bị điều khiển được (chưa topology nhiều thiết bị); sơ đồ ASCII trong khung lab cuộn ngang trên màn hẹp; chưa xem bằng mắt đủ cả 20 phòng; ngân hàng câu hỏi còn 495 (mục tiêu 1000+).

## Cập nhật phiên 1 (lượt 9): học theo phòng, thiết bị nhỏ, runbook theo thiết bị, CCNP
Câu hỏi của người dùng: app đã có các phòng/thiết bị (trung thế, hạ thế, hòa đồng bộ, ATS, ACB, tụ bù, CHWS/CHWR, máy hút ẩm, UPS room, DB UPS, ESDB, feeder, PDU, CRAH room...) chưa, và học từng phòng một có tương tác được không. Trước lượt này **chưa có**: chỉ 9 thẻ thiết bị và danh sách phòng "dự kiến". Đã làm:
- **20 phòng** (`src/content/rooms.ts`, kèm `ROOM_CHAIN` phòng trước/sau): lưới điện và trạm điện, trung thế, máy biến áp, tủ hạ thế (MSB), máy phát, kho dầu (hầm), UPS, ắc quy, phân phối (DB UPS, ESDB, feeder), MMR, mạng lõi, phòng máy chủ, CRAH, NOC, phòng bơm (mái), chiller (mái), chữa cháy, bể nước (hầm), khu nhận hàng, sảnh bảo vệ. Có thể nói "đủ bộ phòng điển hình của DC Tier III"; cơ sở thật có thể gộp hoặc tách phòng khác.
- **Cảnh tương tác từng phòng** (`src/content/scenes.ts`, `src/features/room/RoomScene.tsx`): bấm một khối để nghe 5 câu (là gì, làm gì, nằm đâu, hỏng thì sao, NOC làm gì), mũi tên điện/lạnh/mạng/dầu/tín hiệu có lọc, chế độ "tự kiểm tra: ẩn đáp án", runbook và bài học liên quan.
- **97 thiết bị nhỏ** (`src/content/equipment/*`, kiểu `Equip`) và **14 thẻ đầy đủ**; 5 thẻ mới: tủ trung thế, MSB, bơm nước lạnh, dàn ắc quy, router biên (`devices/new-devices.ts`, sơ đồ bấm được dựng từ `src/diagrams/specs.ts` qua `SpecDiagram`). Thư viện biểu tượng ~55 hình ở `src/diagrams/Glyphs.tsx`.
- **Bản đồ tòa nhà** vẽ lại với 20 phòng và tầng hầm; huy hiệu là số thiết bị trong phòng.
- **11 runbook theo thiết bị** (`src/content/procedures2.ts`), tổng 52 quy trình; liên kết quy trình với thiết bị ở `src/content/procLinks.ts`. Đây vẫn là bản mẫu: SOP thật của cơ sở thực tập ưu tiên.
- `content:check` kiểm thêm: thiết bị nhỏ, cảnh (không trùng, không chồng ô, liên kết hợp lệ), procLinks, SPECS khớp bộ phận.
- **CCNA/CCNP**: sửa cột "Bài trong app" gây khó hiểu (mã bài thô). Ô bảng trong bài nay tự đổi mã bài thành liên kết có tên (`Cell` trong `LessonPage.tsx`), cột đổi thành "Bài học liên quan"; Trang Bài học hiện danh sách bài theo từng miền (`Domain.lessons` trong `paths.ts`). Thêm **11 bài CCNP** ở `lessons/module3d.ts` (OSPF nhiều vùng, EIGRP, multicast, QoS, VRF-GRE-IPsec, SD-WAN và SD-Access, giám sát nâng cao, Python-Git-Jinja2, ACI, UCS, mạng lưu trữ) và 48 câu hỏi (`questions/bank9.ts`); m3 nay 30 bài, thứ tự khai báo trong `lessons/index.ts` (`M3_ORDER`). Bảng ánh xạ ENCOR và DCCOR trong bài `m3-ccnp` đã cập nhật.
- Kết quả: 122 bài, 495 câu, 14 thẻ, 97 thiết bị nhỏ, 20 phòng, 52 quy trình; tsc, lint, content:check, 41 test, build đều sạch; audit trình duyệt 30 tuyến ở 1366 và 390 px không lỗi.
- **Còn lại**: chưa xem bằng mắt cả 20 phòng (đã xem switch, plant, hall, các thẻ mới); chưa kiểm giao diện sáng của cảnh phòng; số liệu trong thiết bị nhỏ là điển hình, các cờ `needsVerify` ở thẻ mới cần đối chiếu với cơ sở thật; hiển thị "Runbook liên quan" trên trang thẻ thiết bị và "Thiết bị liên quan" trên trang quy trình chưa làm; bài CCNP là khái niệm, chưa có lab cấu hình tương ứng.

## Cập nhật cuối phiên 1 (lượt sau cùng)
Người dùng chốt: **làm lần lượt cho xong hết** (Điện, Lạnh, rồi Mạng/CCNA, CDCP, CDFOM, CCNP, NOC), **hình vừa vẽ chi tiết vừa dùng ảnh thật**, và **phải có bài Điện và Lạnh với nguyên lý, ảnh, cách xử lý sự cố**. Đã làm trong lượt này:
- **Đổi tên app thành "Học Data Center"** (tên cũ "Mặt cắt" không liên quan). Khóa localStorage vẫn giữ `mat-cat-progress-v1` và `mat-cat-theme` để không mất tiến độ; đổi nếu muốn.
- **Quy ước chữ: dùng dấu gạch ngang ngắn "-", không dùng gạch dài** (đã đổi 91 chỗ trong mã và tài liệu). Mọi nội dung mới giữ quy ước này.
- **Ảnh thật** từ Wikimedia Commons, giấy phép mở (CC0, CC BY, CC BY-SA, public domain), 16 ảnh ở `public/photos/`, dữ liệu và ghi công ở `src/content/photos.ts`. Mỗi ảnh hiển thị tác giả, giấy phép và liên kết trang gốc, bấm để phóng to. Khi thêm ảnh: kiểm tra giấy phép trên trang Commons rồi mới thêm.
- **Mô-đun Điện (m1, 8 bài)** và **Lạnh (m2, 8 bài)**: nguyên lý, ảnh, bảng chẩn đoán, ranh giới an toàn (việc NOC được và không được làm), sổ tay xử lý sự cố. Nằm ở `src/content/lessons/module1.ts`, `module2.ts`.
- **7 sơ đồ mô phỏng tương tác** trong bài (`src/features/lesson/PowerSims.tsx`, `CoolingSims.tsx`): chuỗi điện và 7 tình huống sự cố, UPS 4 chế độ, trình tự mất lưới đến máy phát, nguồn A/B và quá tải, chu trình lạnh có đồng hồ áp suất đổi theo lỗi, vòng nước chiller-tháp-CRAH và 6 sự cố, luồng khí hành lang lạnh/nóng.
- **4 máy tính mới**: điện ba pha, ắc quy, lưu lượng gió, lưu lượng nước (`CalcWidgets.tsx`, `src/lib/calc.ts`, có test).
- **Câu hỏi**: 66 (thêm 27 câu cho Điện và Lạnh, `questions/bank2.ts`), gắn với bài học.
- Kiểm tra bằng trình duyệt: 17 bài mở không lỗi, ảnh đều tải, các nút của sơ đồ cho kết quả đúng; xem cả giao diện sáng và điện thoại (sơ đồ rộng cho vuốt ngang).

## Cập nhật phiên 1 (lượt 3): cơ sở dữ liệu, Điện nâng cao, Lạnh nâng cao, Mạng, Vận hành NOC
Người dùng hỏi về cơ sở dữ liệu cho tiến độ, nơi học nguyên lý điều hòa và chiller, đường thành kỹ sư điện, rồi yêu cầu "tiếp tục hoàn thành các module" và làm rõ toàn bộ **Vận hành NOC**. Đã làm:
- **Cơ sở dữ liệu tiến độ:** `server/index.mjs` (Node, `node:sqlite`, không gói ngoài) nghe 127.0.0.1:3001, lưu `data/progress.db`. API: `GET/PUT /api/progress`, `GET /api/snapshots`, `/api/snapshots/YYYY-MM-DD`, `/api/health`. Từ chối Host lạ, yêu cầu `application/json`, giới hạn 2 MB. Ảnh chụp theo ngày giữ 30 ngày. Phía web: `src/lib/sync.ts` đọc server, gộp với localStorage bằng `mergeProgress` (`src/lib/merge.ts`, có test), rồi mới lưu ngược (chờ 700 ms). Mất API thì app vẫn chạy bằng localStorage và thử lại mỗi 15 giây. `npm run dev` bật cả hai (`scripts/dev.mjs`), Vite chuyển `/api` sang 3001. Đã thử đầu-cuối: đánh dấu bài xong, xóa localStorage, tải lại: tiến độ được khôi phục từ server.
- **Lạnh nâng cao** (`module2b.ts`, 4 bài): đồ thị P-h và COP, bên trong máy nén, điều hòa chính xác so với dân dụng, bảo trì (MOP, LOTO, xử lý nước). Mô-đun Lạnh giờ có 12 bài, thứ tự trong `index.ts` (`M2_ORDER`).
- **Điện nâng cao, hướng kỹ sư điện** (`module1e.ts`, `module1e2.ts`, mô-đun `m1e`, 10 bài): xoay chiều và hệ số công suất, ba pha, máy biến áp, ngắn mạch và chọn lọc bảo vệ, cáp và sụt áp, động cơ và biến tần, máy phát, UPS nâng cao, nối đất và hài, bài lộ trình nghề kèm 6 bài tập có đáp án. Có nói rõ: ký thiết kế cần bằng cấp, kinh nghiệm và giấy phép địa phương.
- **Mạng, từ CCNA đến data center** (`module3a/b/c.ts`, mô-đun `m3`, 19 bài): OSI, cáp, switching, IPv4 (có máy tính mạng con tô màu bit), IPv6, VLAN, STP, định tuyến và OSPF, dịch vụ IP, an ninh, Wi-Fi, tự động hóa, spine-leaf (sơ đồ tương tác `NetworkSims.tsx`), BGP, VXLAN EVPN, vận hành, xử lý sự cố, lộ trình CCNP. Khối mã lệnh mới `{t:'code'}`.
- **Vận hành NOC** (`module4a/b/c.ts`, mô-đun `m4`, 17 bài): vai trò và các bậc, giám sát (BMS, EPMS, DCIM, NMS, SNMP, Modbus, BACnet, mệt mỏi vì cảnh báo), ITIL, quản lý sự cố và P1-P4, escalation, quản lý thay đổi và MOP, rủi ro (SPOF, FMEA, BIA, RTO, RPO, BCP, DR), bàn giao ca (mẫu hoàn chỉnh), tài liệu (SOP, MOP, EOP, runbook, KB), vấn đề và RCA, SLA và chỉ số, công suất và tài sản, an ninh ra vào và smart hands, phòng cháy chữa cháy và EPO, giao tiếp và tiếng Anh, 8 kịch bản thực hành, lộ trình 90 ngày và nghề nghiệp. Hai công cụ mới (`OpsWidgets.tsx`): ma trận ưu tiên sự cố, ma trận rủi ro 5 x 5.
- **Câu hỏi:** 254 (thêm `questions/bank3.ts` cho Lạnh, Điện nâng cao, Mạng và `bank4.ts` cho NOC). Quiz có thêm chủ đề "Vận hành NOC" và "An toàn".
- **Lộ trình** (`paths.ts`): CCNA và CCNP nay trỏ vào `m3`; CDCP vào `m0, m1, m1e, m2, m3`; CDFOM vào `m4`; lộ trình NOC có blueprint riêng.
- **`content:check` mạnh hơn:** kiểm id ảnh, sơ đồ, widget, liên kết bài, tệp ảnh và ghi công, mô-đun trong lộ trình, và cấm gạch dài trong mã nguồn.
- **Đã xem bằng mắt:** sơ đồ spine-leaf (tắt 3 spine còn 25%), máy tính mạng con, khối mã, hai ma trận (cả điện thoại 390 px), danh sách bài NOC. Chưa xem lần lượt từng bài m1e, m2b, m3, m4 ở giao diện sáng.

## Cập nhật phiên 1 (lượt 6): thẻ thiết bị và ca trực mô phỏng
- **Sáu thẻ thiết bị mới** (tổng 9): máy biến áp, ATS, máy phát diesel (`devices/power-devices.ts`); chiller, tháp giải nhiệt, PDU rack (`devices/cooling-devices.ts`). Mỗi thẻ có sơ đồ SVG bấm được từng bộ phận (`diagrams/MoreDiagrams.tsx`), chuỗi trước-sau, bảng thông số (số chưa chắc có cờ), các kiểu hỏng kèm việc NOC làm, đáp án 30 giây, hỏi đáp, ghi chú colo và doanh nghiệp. Đã gắn `roomId`/`deviceIds` của phòng, và `deviceIds` của các bài m1-mvlv, m1-gen, m1-dist, m2-chiller, m2-tower.
- **Ca trực mô phỏng** (`/on-tap/ca-truc`, `features/practice/ShiftSim.tsx`, dữ liệu `content/scenarios.ts`): 6 kịch bản nhiều bước (mất lưới, rò nước, bảo trì xung đột, lỗi CRC mạng, người lạ vào khu rack, báo khói sớm). Màn hình giám sát giả, chọn hành động (thứ tự đáp án xáo trộn), phản hồi ngay, tổng kết điểm. Chưa lưu điểm vào tiến độ.
- Câu hỏi: 393. Cờ cần kiểm chứng: 36.

## Cập nhật phiên 1 (lượt 5): nền tảng, nguyên lý điều hòa, CDFOM
- **Nguyên lý điều hòa:** bài mới `m2-ac-basics` (đứng thứ 2 trong mô-đun Lạnh): bay hơi hút nhiệt, nén thì nóng, bốn bộ phận, split nhìn từ ngoài, nước ngưng, inverter, từ điều hòa nhà đến chiller, bảng lỗi hay gặp. Trước đó nguyên lý nằm ở `m2-cycle` (có sơ đồ `refrig-cycle`) nhưng chưa có bài nhập môn.
- **Nền tảng (m0) thêm 6 bài** (`module0b.ts`): hành trình một cú bấm, lịch sử và xu hướng, ai làm gì và colocation kiếm tiền, đơn vị và con số cần thuộc, bảng thuật ngữ tra cứu (110 mục, `src/content/glossary.ts`, widget `glossary`), vì sao sự cố xảy ra. Thứ tự m0 sắp bằng `M0_ORDER` trong `index.ts`.
- **CDFOM: mô-đun m7** (`module7a.ts`, `module7b.ts`, 8 bài): vai trò quản lý và RACI; chiến lược bảo trì, CMMS, phụ tùng (widget `pmplan` lịch bảo trì theo thiết bị); con người và văn hóa an toàn; dự án, MAC, nghiệm thu; ngân sách, mua sắm, nhà thầu; ứng phó khẩn cấp và chỉ huy sự cố; chỉ số, kiểm toán, PDCA, ISO; bản đồ ôn thi và kế hoạch sáu tuần. Lộ trình CDFOM trỏ `m4, m6, m7`, vẫn 'building' vì chưa đối chiếu đề cương chính thức của EPI.
- Câu hỏi: 378 (`bank7.ts`, 54 câu). Bài: 100.

## Cập nhật phiên 1 (lượt 4): Máy chủ/lưu trữ, Thiết kế/bền vững/chi phí/tuân thủ, sửa lỗi ảnh
- **Rà soát ảnh** (người dùng báo ảnh nhiều bài bị lỗi): mở cả 85 bài trong trình duyệt, 0 ảnh tải lỗi, 0 lỗi console. Đã sửa các lỗi hiển thị thật: (1) ảnh dọc (`chiller-shell`, `pdu-1`) bị cắt mất phần trên dưới do `object-fit: cover`, nay ảnh dọc hiển thị đủ (`contain`, tự nhận bằng `onLoad`); (2) thêm khung báo "Không tải được ảnh" kèm liên kết nếu một ảnh hỏng, thay vì để biểu tượng ảnh vỡ; (3) đường dẫn ảnh dùng `import.meta.env.BASE_URL`; (4) sửa cảnh báo React thiếu `key` trong sơ đồ spine-leaf. Nếu người dùng vẫn thấy lỗi ở một bài cụ thể, hỏi tên bài và trình duyệt.
- **Mô-đun m5 Máy chủ, lưu trữ, ảo hóa** (`module5.ts`, 7 bài): máy chủ vật lý, BMC/IPMI/Redfish, lưu trữ (RAID, DAS/NAS/SAN, FC, iSCSI, NVMe), sao lưu 3-2-1 và RPO/RTO, ảo hóa/container/đám mây, vận hành máy chủ (lệnh Linux), AI và làm mát chất lỏng.
- **Mô-đun m6 Thiết kế, cáp, bền vững, chi phí, tuân thủ** (`module6.ts`, 5 bài): chọn địa điểm, chuẩn, commissioning; cáp có cấu trúc (TIA-942 ER/MDA/HDA/ZDA/EDA); PUE/WUE/CUE/ERF; CAPEX/OPEX/TCO và hợp đồng; chứng nhận và kiểm toán. Bù chỗ thiếu của CDCP/CDFOM.
- **Công cụ mới:** máy tính RAID, máy tính TCO (`OpsWidgets.tsx`). Câu hỏi: 324 (`bank5.ts`, `bank6.ts`).
- **Lộ trình:** CDCP trỏ `m0, m1, m1e, m2, m3, m4, m5, m6`; CDFOM trỏ `m4, m6`; DCCOR Compute và Storage trỏ `m5`.

## Trạng thái cũ (cuối lượt 11, phiên 1; số liệu đã lỗi thời, xem "BẮT ĐẦU TỪ ĐÂY")
(Số liệu mới nhất: 122 bài, 495 câu, 14 thẻ thiết bị, 97 thiết bị nhỏ, 20 phòng, 52 quy trình, 28 lab CLI, 89 test; đoạn dưới là của lượt cũ.)
100 bài (m0:13, m1:8, m1e:10, m2:13, m3:19, m4:17, m5:7, m6:5, m7:8), 9 thẻ thiết bị, 6 kịch bản ca trực, 393 câu hỏi, 36 cờ cần kiểm chứng. Build, lint, kiểm tra nội dung, 20 test đều sạch. Các dòng "73 bài", "254 câu" bên dưới là của lượt trước.
Build, lint, `content:check` (73 bài, 254 câu, hợp lệ) và 20 bài kiểm thử `vitest` đều sạch. Dòng cũ dưới đây về "23 bài" đã lỗi thời.
Build, lint, `content:check` và 9 bài kiểm thử `vitest` đều sạch. Đã thử bằng trình duyệt: mọi tuyến trang chạy không lỗi console; lật thẻ, chấm điểm, mô phỏng dự phòng hoạt động.

### Đã có trong app
| Tuyến | Trang | Mã |
|---|---|---|
| `/` | Tổng quan: hero, thẻ "Hôm nay", lộ trình chứng chỉ, ba cách học | `features/home/` |
| `/toa-nha` | Bản vẽ mặt cắt tòa nhà, ba lớp Điện/Lạnh/Mạng | `features/building-map/` |
| `/phong/:id` | Trang phòng | `features/room/` |
| `/thiet-bi/:id` | Thẻ thiết bị với sơ đồ bấm được | `features/device-card/`, `diagrams/` |
| `/hoc` | Danh sách bài, mô-đun sắp có, bảng độ phủ blueprint chứng chỉ | `features/learn/` |
| `/hoc/:lessonId` | Bài học: bảng, ghi chú, máy tính, mô phỏng, "trả lời 30 giây", kiểm tra nhanh | `features/lesson/` |
| `/thuc-hanh` | Ba xưởng: `/lap-may-chu`, `/lap-rack`, `/xay-dc`; bàn nối mạng `/ban-mang` (phiên 3) | `features/build/` |
| `/on-tap` | Trung tâm ôn tập: thống kê, xuất/nhập/xóa tiến độ | `features/practice/` |
| `/on-tap/the` | Thẻ ghi nhớ lặp lại ngắt quãng (SM-2 rút gọn) | |
| `/on-tap/quiz` | Trắc nghiệm theo chủ đề, giải thích sau mỗi câu | |
| `/on-tap/phong-van` | Mô phỏng phỏng vấn có đồng hồ 60 giây, tự chấm | |
| `/chi-tay` | Chế độ "chỉ tay": nhận biết bộ phận và nói 30 giây, sinh tự động từ thẻ thiết bị | |

- **Nội dung hiện có:** 73 bài (m0: 7, m1 Điện: 8, m1e Điện nâng cao: 10, m2 Lạnh: 12, m3 Mạng: 19, m4 Vận hành NOC: 17), 254 câu hỏi (`questions/bank.ts`, `bank2.ts`, `bank3.ts`, `bank4.ts`), 3 thẻ thiết bị (UPS, CRAH, switch leaf), 10 phòng, 16 ảnh thật.
- **Lộ trình chứng chỉ:** `src/content/paths.ts` chứa blueprint (miền, trọng số, chủ đề) của CDCP, CDFOM, CCNA 200-301, CCNP (ENCOR 350-401 + DCCOR 350-601). **Trọng số Cisco theo trí nhớ của Claude; CDCP/CDFOM chỉ là tổng hợp chủ đề công khai. Phải đối chiếu với nguồn chính thức (Cisco, EPI) trước khi dựa vào.**
- **Công cụ trong bài:** `Widgets.tsx` (độ sẵn sàng, PUE, mô phỏng N/N+1/2N/2N+1, đổi kW/BTU/RT). Logic thuần ở `src/lib/calc.ts`, có test.
- **Tiến độ:** `src/lib/progress.ts` (Zustand + `localStorage`, khóa `mat-cat-progress-v1`), lập lịch ôn `src/lib/srs.ts`.
- **Giao diện:** tối mặc định, sáng qua nút ở thanh trên (`mat-cat-theme`). Token ở `src/styles/tokens.css`. Font: Archivo (tiêu đề), Inter (nội dung).

## Việc tiếp theo (người dùng chốt: làm lần lượt cho xong)
Đã xong ở lượt 3 và 4: Mạng, Điện nâng cao, Lạnh nâng cao, Vận hành NOC, Máy chủ/lưu trữ/ảo hóa, Thiết kế/bền vững/chi phí/tuân thủ. **Mục 1 và 2 ở dưới đã làm xong (xem lượt 4); còn lại, theo thứ tự đề xuất:**
1. **Máy chủ, lưu trữ, ảo hóa** (rack, BMC/IPMI, RAID, SAN/NAS, Fibre Channel, sao lưu 3-2-1, ảo hóa) - cũng cần cho DCCOR.
2. **CDCP và CDFOM**: đối chiếu từng miền với bài (`paths.ts` đã trỏ module); còn thiếu bài về năng lượng bền vững chi tiết (WUE, CUE), CAPEX/OPEX/TCO, quản lý nhà thầu và hợp đồng, quy hoạch và thiết kế (Tier, TIA-942) sâu hơn, cáp có cấu trúc.
3. **Thẻ thiết bị** còn thiếu (máy phát, ATS, máy biến áp, MSB, PDU/RPP, chiller, tháp, bơm) kèm sơ đồ chi tiết và ảnh.
4. ~~Chế độ ticket cho NOC~~ đã làm ở phiên 2, lượt 2 (`/on-tap/ticket`).
5. **Câu hỏi**: tăng từ 254 lên 1000+; thêm đề dạng thi CCNA có lời giải.
6. Soạn thêm runbook theo từng thiết bị cụ thể của cơ sở thực tập (khi có SOP thật), và đối chiếu 11 miền CDFOM với giáo trình khi đăng ký khóa. Mở rộng lab mạng: thêm lệnh (STP, EtherChannel, NAT, DHCP, IPv6, BGP), nhiều thiết bị trong một topology, ping giữa nhiều node.
7. **Ảnh thật**: ắc quy, ATS, patch panel, tủ rack, phòng NOC.
8. **Kiểm thử**: xem từng bài mới ở giao diện sáng và điện thoại; kiểm truy cập bàn phím; xử lý cảnh báo kích thước gói build (>500 kB, nên tách code theo tuyến bằng `import()`).
Danh sách cũ bên dưới vẫn đúng về chi tiết.
- **Thẻ thiết bị chưa có** (đã có bài, thiếu thẻ bấm được từng bộ phận): máy phát diesel, ATS, máy biến áp, tủ hạ thế (MSB), PDU/RPP, chiller, tháp giải nhiệt, bơm nước lạnh. Mỗi thẻ cần sơ đồ chi tiết kèm ảnh thật có ghi công.
- **Ảnh còn thiếu** (Commons không tìm thấy ảnh dùng được trong lượt này): ắc quy VRLA/dãy ắc quy, ATS, patch panel/cáp quang, bể nhiên liệu. Tìm thêm, hoặc dùng ảnh tự chụp nếu công ty cho phép.
- **Ghi chú kỹ thuật:** API Commons giới hạn tốc độ, cần cách nhau vài giây giữa các truy vấn. Tải ảnh qua `Special:FilePath/<tên>?width=1200`.

### Danh sách việc cũ (theo thứ tự đề xuất)
Khối lượng nội dung yêu cầu là **rất lớn** (hàng trăm bài cho CCNA, CCNP, CDCP, CDFOM). Không làm xong trong một phiên; mỗi phiên nên làm trọn một mô-đun.

1. **Nâng cấp hình minh họa** (đã làm một phần: 7 sơ đồ trong bài và ảnh thật; còn thẻ thiết bị) (người dùng chê "như tranh mẫu giáo"). Hiện sơ đồ là nét vẽ khối hộp đơn giản. Cần: mặt trước rack chi tiết (khay 1U/2U, đèn, quạt, tay cầm), hình trực quan có chiều sâu (gradient, bóng, đường chiếu isometric) cho phòng máy, UPS, chiller, tháp giải nhiệt; sơ đồ mạng kiểu Cisco; có thể dùng ảnh thật có giấy phép mở (Wikimedia Commons) kèm ghi nguồn. Cần thống nhất với người dùng hướng nào trước khi làm lớn. Mọi hình phải tương tác được (bấm, rê, bật tắt lớp).
2. ~~Mô-đun Điện~~ đã có 8 bài và mô phỏng (xem trên). Còn: thẻ thiết bị.
3. ~~Mô-đun Lạnh~~ đã có 8 bài và mô phỏng. Còn: thẻ thiết bị.
4. **CCNA**: theo 6 miền trong `paths.ts`. Mỗi miền: bài, sơ đồ tương tác, bài tập (subnet có chấm điểm), câu hỏi dạng thi, hướng dẫn lab (Packet Tracer). Làm trước CCNP.
5. **Mạng mức data center** (spine-leaf, BGP, VXLAN/EVPN, cáp quang) → nền cho CCNP/DCCOR.
6. **CDCP, CDFOM**: sau khi có Điện/Lạnh/Mạng/An toàn/Vận hành; map từng chủ đề sang bài.
7. **Vận hành NOC** và câu hỏi tình huống (chế độ ticket, xem phần "Ý tưởng" dưới).
8. Đối chiếu nguồn cho mọi giá trị còn cờ `needsVerify` (`npm run content:check` liệt kê, hiện 19).
9. Kiểm tra truy cập (bàn phím toàn trang, tương phản ở cả hai chế độ), kiểm thử điện thoại thật.

### Ý tưởng đã đề xuất nhưng chưa làm
- ~~Chế độ ticket cho NOC~~ đã làm (phiên 2, lượt 2).
- **Ảnh thiết bị thật** bên cạnh sơ đồ.

### Trung thực về giới hạn
- **Không thể hứa "học xong là thi đậu" CCNA/CCNP.** Thi Cisco cần lab thực hành và đề thử; blueprint thay đổi theo thời gian. App phủ lý thuyết và câu hỏi; phải nói rõ điều này trong giao diện (đã có ghi chú trong `paths.ts`).
- **CDCP/CDFOM có giáo trình riêng của EPI, có bản quyền.** App diễn đạt lại chủ đề bằng lời riêng, không chép giáo trình.

## Quyết định đã chốt
| Ngày | Quyết định | Lý do |
|---|---|---|
| 2026-12-20 | Skill `frontend-design` và `playwright-cli` cài ở phạm vi dự án | Người dùng yêu cầu |
| 2026-12-20 | Nâng Node (người dùng đồng ý); máy có 2 bản Node, dùng `chay-app.cmd` | Xem `CLAUDE.md` |
| 2026-12-20 | React 19 + Vite 8 + TypeScript 7, SVG tự vẽ, CSS Modules. Ban đầu không backend (không FastAPI). **Đã thay ở lượt 3**: thêm API Node + SQLite cục bộ chỉ cho tiến độ | Người dùng muốn có cơ sở dữ liệu cho tiến độ cá nhân; vẫn chạy cục bộ, không đám mây, không đăng nhập |
| 2026-12-20 | Giữ FE và BE cùng một repo, FE gọi `/api` qua proxy; không tách thành hai dự án | Một người dùng, một máy; tách sẽ thêm việc mà không thêm lợi ích. Có thể tách sau vì ranh giới đã sạch (`/api`) |
| 2026-12-20 | Khi gộp tiến độ: hợp các bài đã xong (lấy thời điểm lớn hơn), thẻ ghi nhớ lấy lần ôn mới nhất, hợp các ngày học | Không bao giờ mất tiến độ khi một bên cũ hơn |
| 2026-12-20 | Giao diện tiếng Việt, giữ thuật ngữ Anh | Người dùng đọc tiếng Việt, phỏng vấn dùng thuật ngữ Anh |
| 2026-12-20 | Nội dung do Claude soạn, có cờ `needsVerify` | Người dùng bảo tự tìm dữ liệu; cần kiểm chứng vì dùng để phỏng vấn |
| 2026-12-20 | Ghi chú riêng cho **colocation** và **doanh nghiệp** | Công ty NOC dự kiến là colocation, doanh nghiệp, hoặc lai |
| 2026-12-20 | **Giao diện tối chuyên nghiệp theo mẫu người dùng gửi**, giữ ngôn ngữ nét vẽ riêng cho ba hệ thống (liền / đôi / chấm) | Người dùng yêu cầu rõ; lời người dùng thắng hướng "bản vẽ" ban đầu |
| 2026-12-20 | Thêm `Question`, `Lesson`, `Block`, `LearningPath` vào mô hình nội dung | Xây bộ máy học |
| 2026-12-20 | Đổi tên app thành "Học Data Center" | Tên cũ không liên quan |
| 2026-12-20 | Dùng gạch ngang ngắn "-", không dùng gạch dài | Người dùng yêu cầu |
| 2026-12-20 | Ảnh thật chỉ từ nguồn giấy phép mở, ghi tác giả và giấy phép dưới mỗi ảnh | Tôn trọng bản quyền |
| 2026-12-20 | Bài Điện và Lạnh có mục "việc NOC được và không được làm" | An toàn: nạp gas, thao tác trung thế, máy cắt do người có phép làm |

## Độ phủ nội dung
| Hạng mục | Mục tiêu | Hiện có |
|---|---|---|
| Thiết bị có thẻ đầy đủ | ~60 | 14 thẻ đầy đủ + 97 thiết bị nhỏ trong 20 phòng |
| Ảnh thật có ghi công | 80+ | 16 |
| Bài học | ~300+ (CDCP, CDFOM, CCNA, CCNP, DC) | 122 |
| Câu hỏi | 1000+ | 495 |
| Mô phỏng | ≥ 6 | 8 sơ đồ (chuỗi điện, nguồn A/B, máy phát, UPS, chu trình lạnh, vòng nước, luồng khí, spine-leaf) và 16 công cụ tính (kể cả ma trận P1-P4 và rủi ro) |
| Cờ `needsVerify` còn lại | 0 | 36 |

## Về công ty NOC của người dùng
Dự kiến: colocation, doanh nghiệp, hoặc lai (định hướng của giám đốc, người dùng chưa biết chắc). Mỗi bài/thẻ nên có ghi chú "Colocation hay doanh nghiệp" khi hai bên xử lý khác nhau.

## Vấn đề mở / cần hỏi người dùng
- Đã chốt: làm lần lượt cho xong; hình vừa vẽ chi tiết vừa ảnh thật.
- Công ty thực tập có thể cho phép dùng ảnh tự chụp ở phòng máy thật? Nếu có thì rất giá trị (cần hỏi công ty về quy định bảo mật).
- Quốc gia và chuẩn địa phương (giả định Việt Nam, 230/400 V, 50 Hz).
- Có muốn `git init` không?

## Nhật ký phiên
- **2027-01-01 (phiên 3):** mục Thực hành (ba xưởng), khóa CERT m10 (14 bài), hai bài lắp rack, ba công cụ CERT, ba kịch bản, trường `saves` trong tiến độ. Chưa commit.
- **2026-12-21 (phiên 2, lượt 6):** đẩy GitHub; khóa SOC Tier 1 (m8, 11 bài) và Tier 2 (m9, 10 bài), 25 sơ đồ, 69 câu hỏi, đối chiếu chuẩn (ATT&CK v19, NIST 800-61 r3, luật VN 2025-2026, CySA+ V4); tách lộ trình soc1 và soc2; commit `a80a100`, `8549f99`.
- **2026-12-20 (phiên 1, lượt 8):** (1) **CDFOM theo đề cương công khai:** lấy 11 miền, thông tin thi (60 câu, 90 phút, đúng 42/60 = 70%, hiệu lực 3 năm) từ trang EPI-AP và EXIN; `paths.ts` có trường `lessons` cho từng miền, trang Bài học liên kết thẳng tới bài; bài `m7-exam` viết lại theo 11 miền; sửa nhận định sai trước đó là "không có đề cương". Đối chiếu từ khóa tìm ra khoảng trống nên thêm **7 bài m7 mới** (module7c.ts): mức dịch vụ và SLA, ca kíp và đào tạo, an toàn lao động và giấy phép làm việc (RAMS, LOTO), quản lý an ninh và kỹ thuật xã hội, tiến độ dự án (đường găng, EV), quản lý môi trường, GRC; widget mới `cpm` (đường găng) và `shiftstaff` (số người cho vị trí 24/7); `src/lib/cpm.ts` có test; 37 câu hỏi mới (bank8.ts). m7 xếp theo thứ tự 11 miền (`M7_ORDER`). (2) **Thư viện quy trình NOC** tại `/quy-trinh` (mục Quy trình trên thanh điều hướng): 41 bản mẫu trong `src/content/procedures.ts` gồm checklist, runbook cho từng loại sự cố (mất lưới, máy phát, mất nhánh A/B, nhiệt cao, CRAH, chiller, rò nước, báo cháy, uplink, ISP, mất giám sát, điện giật), quy trình hoạt động (phân loại cảnh báo, leo thang, thay đổi, bảo trì, ra vào, smart hands, lắp và gỡ thiết bị, ticket, thông báo khách, RCA, SLA, onboarding, sơ tán, sơ cứu) và biểu mẫu sao chép được. Mỗi bản ghi ranh giới vai trò NOC. Tick từng bước lưu localStorage (`mat-cat-proc-v1`), có in. 15 bài học được gắn liên kết sang thư viện. content-check kiểm id, bài tham chiếu, biểu mẫu có mẫu. **Quy trình là bản mẫu chung, SOP thật của công ty được ưu tiên.** (3) **Rà soát lỗi hiển thị hình:** chạy kiểm tra tự động 133 trang ở 390, 768, 1024, 1280, 1366 px (ảnh tải được, tràn ngang, chữ SVG đè nhau, chữ quá nhỏ, mã HTTP lỗi). Ảnh thật không lỗi trong dev. Lỗi thật đã sửa: `m3-ipv6` tràn ngang ở 390 px (chuỗi IPv6 dài trong câu hỏi, lưới `1fr` thay vì `minmax(0,1fr)`), chữ sơ đồ thiết bị quá nhỏ trên điện thoại (nay giữ cỡ tối thiểu và cuộn ngang), nhãn bản đồ tòa nhà bị đường dẫn cắt và huy hiệu đè chữ (nhãn vẽ lớp trên cùng có viền nền). Gia cố: ảnh tự thử lại 2 lần và có nút Tải lại, ảnh phóng to chỉ tải khi mở, máy chủ trả 404 thật cho tệp có đuôi bị thiếu (trước đây trả HTML giả), content-check kiểm tệp ảnh đúng định dạng và có alt.
- **2026-12-20 (phiên 1, lượt 7):** m0 "nền tảng" lên 17 bài (thêm rack, nhãn và đặt tên, vòng đời, ngày đầu đi làm; widget `rackplan`); **Lab mạng mô phỏng** tại `/on-tap/lab-mang`: bộ máy CLI kiểu Cisco IOS trong `src/lib/cli/` (net, device, show, commands, engine), 9 bài lab trong `src/content/labs.ts` (router cơ bản, VLAN và trunk, SVI quản lý, static route, OSPF đơn vùng, SSH, ACL mở rộng, port security, xử lý sự cố), giao diện `NetLab.tsx`, 39 test vitest (kể cả chạy lời giải từng lab). Giới hạn: một thiết bị mỗi bài, ping giả lập theo danh sách host và bảng route, chỉ là tập con của IOS. 17 câu hỏi mới.
- **2026-12-20 (phiên 1, lượt 6):** 6 thẻ thiết bị mới với sơ đồ; chế độ ca trực mô phỏng; 15 câu hỏi.
- **2026-12-20 (phiên 1, lượt 5):** bài nguyên lý điều hòa; m0 thêm 6 bài và bảng thuật ngữ; m7 CDFOM 8 bài; widget glossary, pmplan; 54 câu hỏi.
- **2026-12-20 (phiên 1, lượt 4):** rà soát và sửa hiển thị ảnh; m5 (7 bài), m6 (5 bài); máy tính RAID và TCO; 70 câu hỏi mới.
- **2026-12-20 (phiên 1, lượt 3):** cơ sở dữ liệu SQLite cục bộ và đồng bộ; 4 bài Lạnh nâng cao; 10 bài Điện nâng cao; 19 bài Mạng; 17 bài Vận hành NOC; sơ đồ spine-leaf; 8 máy tính và công cụ mới; 188 câu hỏi mới; kiểm tra nội dung mạnh hơn.
- **2026-12-20 (phiên 1, cuối):** đổi tên app, đổi dấu gạch, ảnh thật có ghi công, 16 bài Điện và Lạnh, 7 sơ đồ mô phỏng, 4 máy tính, 27 câu hỏi.
- **2026-12-20 (phiên 1):** cài skill; soạn tài liệu; nâng Node, cài Playwright CLI; dựng khung Vite; lát cắt đầu (bản đồ, phòng, 3 thẻ thiết bị); bộ máy học (bài, quiz, flashcard SRS, phỏng vấn, chỉ tay, tiến độ); 7 bài + 39 câu hỏi; chuyển giao diện sang tối chuyên nghiệp; lộ trình chứng chỉ có blueprint.
