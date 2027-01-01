import { table } from '../lib/caseLab.ts';
import type { CaseFile } from '../lib/caseLab.ts';
import { CASE_RANSOM, CASE_WEB } from './cases-a.ts';

/* Vụ 3 và 4. Tên người, số thẻ, địa chỉ đều là giả định. */

export const CASE_BMC: CaseFile = {
  id: 'bmc',
  title: 'Máy chủ tự khởi động, phòng máy nóng dần',
  level: 'Đặc thù data center',
  minutes: 50,
  brief: '03:40 sáng 9/12/2026 (giờ Việt Nam). NOC có hai việc tưởng không liên quan: máy chủ ở rack R12 vị trí 07 tự khởi động lại, và nhiệt độ cấp của CRAH-3 tăng từ 23 lên 30 độ dù chiller bình thường. Ca trước để lại ghi chú có thay đổi CHG-2231 đêm nay.',
  goal: 'Tìm xem hai việc có chung một người gây ra không, người đó vào bằng đường vật lý nào, và thứ gì không còn tin được.',
  assets: [
    ['bmc-r12-07', '10.99.12.7', 'BMC của máy chủ khách thuê tại R12 vị trí 07'],
    ['bmc-r12-03', '10.99.12.3', 'BMC của máy chủ R12 vị trí 03'],
    ['oob-sw1', '10.99.0.2', 'Switch mạng quản lý ngoài băng (OOB)'],
    ['bms-srv', '10.98.0.10', 'Máy chủ BMS'],
    ['plc-crah3', '10.98.1.33', 'Bộ điều khiển CRAH-3, nói Modbus TCP'],
  ],
  evidence: [
    {
      id: 'bmc', name: 'Nhật ký BMC r12-07', from: 'bmc-r12-07', tool: 'Redfish LogServices, xuất JSON rồi tách cột', tz: 420,
      cols: ['Giờ BMC (+07)', 'Loại', 'Người dùng', 'Nguồn', 'Nội dung'],
      note: 'BMC này không đồng bộ NTP. Trước khi ghép với nguồn khác, đối chiếu đồng hồ: xem bảng "Đối chiếu giờ", rồi nhập số phút lệch ở ô bên trên bảng này.',
      rows: table('bmc', `
2026-12-08 10:12:40 | Đăng nhập | noc_ro | 10.99.0.50 | Web, thành công
2026-12-09 03:06:12 | Đăng nhập | ADMIN | 10.99.0.187 | Web, sai mật khẩu
log# 2026-12-09 03:06:31 | Đăng nhập | ADMIN | 10.99.0.187 | Web, thành công
usr# 2026-12-09 03:08:02 | Cấu hình | ADMIN | 10.99.0.187 | Tạo người dùng svc_ipmi, quyền Administrator
vm# 2026-12-09 03:10:45 | Virtual Media | ADMIN | 10.99.0.187 | Gắn ảnh đĩa qua HTTPS: rescue.iso
boot# 2026-12-09 03:11:20 | Cấu hình | ADMIN | 10.99.0.187 | Khởi động một lần từ CD ảo
rst# 2026-12-09 03:11:38 | Nguồn | ADMIN | 10.99.0.187 | ForceRestart
2026-12-09 03:26:10 | Virtual Media | ADMIN | 10.99.0.187 | Tháo ảnh đĩa
2026-12-09 03:26:31 | Nguồn | ADMIN | 10.99.0.187 | ForceRestart`),
    },
    {
      id: 'clk', name: 'Đối chiếu giờ', from: 'Người trực ghi lúc thu chứng cứ', tool: 'So từng đồng hồ với máy chủ NTP', tz: null,
      cols: ['Hệ thống', 'Giờ hệ thống hiện', 'Giờ chuẩn cùng lúc', 'Múi giờ nhật ký'],
      note: 'Làm bảng này đầu tiên ở mọi vụ có từ hai nguồn nhật ký trở lên. Chụp ảnh màn hình kèm đồng hồ chuẩn.',
      rows: table('clk', `
bmc# bmc-r12-07 | 04:22:00 | 04:15:00 | +07
bmc-r12-03 | 04:16:00 | 04:16:00 | +07
Kiểm soát ra vào | 04:18:00 | 04:18:00 | +07
BMS | 04:19:00 | 04:19:00 | +07
Zeek, oob-sw1 | 21:20:00 | 21:20:00 | UTC`),
    },
    {
      id: 'sw', name: 'Switch mạng quản lý', from: 'oob-sw1', tool: 'syslog và show mac address-table lưu sẵn', tz: 0,
      cols: ['Giờ (UTC)', 'Cổng', 'Nội dung'],
      note: 'Cổng Gi1/0/37 nối ra ổ mạng trên bàn kỹ thuật trong phòng MMR, để sẵn cho kỹ sư cắm máy.',
      rows: table('sw', `
2026-12-08 15:40:02 | Gi1/0/12 | Link up, MAC 00:00:5e:00:53:12 (bmc-r12-03)
up# 2026-12-08 19:54:18 | Gi1/0/37 | Link up
mac# 2026-12-08 19:54:25 | Gi1/0/37 | Học MAC 00:00:5e:00:53:a7, DHCP cấp 10.99.0.187, tên máy "DESKTOP-7Q2"
2026-12-08 20:02:10 | Gi1/0/3 | MAC 00:00:5e:00:53:03, 10.99.0.60 (máy trạm của NOC)
dn# 2026-12-08 20:31:47 | Gi1/0/37 | Link down`),
    },
    {
      id: 'door', name: 'Kiểm soát ra vào', from: 'Hệ thẻ cửa', tool: 'xuất báo cáo', tz: 420,
      cols: ['Giờ (+07)', 'Thẻ', 'Chủ thẻ', 'Cửa', 'Kết quả'],
      note: 'Thẻ nói thẻ nào được quẹt, không nói ai cầm thẻ. Muốn biết ai thì cần camera.',
      rows: table('door', `
2026-12-08 21:30:12 | N-0114 | Minh (kỹ sư ca đêm) | Cổng chính | Vào
2026-12-08 22:38:55 | N-0114 | Minh (kỹ sư ca đêm) | Phòng máy 1 | Vào
in# 2026-12-08 18:02:40 | P-2207 | Quân (nhà thầu cáp) | Cổng chính | Vào
out# 2026-12-08 23:10:05 | P-2207 | Quân (nhà thầu cáp) | Cổng chính | Ra
2026-12-09 01:15:20 | N-0114 | Minh (kỹ sư ca đêm) | Phòng máy 1 | Ra
mmr# 2026-12-09 02:51:33 | P-2207 | Quân (nhà thầu cáp) | Phòng MMR | Vào
mmo# 2026-12-09 03:33:10 | P-2207 | Quân (nhà thầu cáp) | Phòng MMR | Ra
2026-12-09 03:45:02 | N-0114 | Minh (kỹ sư ca đêm) | Phòng máy 1 | Vào`),
    },
    {
      id: 'chg', name: 'Phiếu thay đổi', from: 'Hệ quản lý thay đổi', tool: 'xuất phiếu trong đêm', tz: 420,
      cols: ['Giờ dự kiến (+07)', 'Mã', 'Người làm', 'Phạm vi', 'Trạng thái'],
      note: 'So phạm vi được duyệt với điều thật sự xảy ra.',
      rows: table('chg', `
c31# 2026-12-08 22:30 | CHG-2231 | Minh | Cập nhật firmware BMC của R12 vị trí 03, tới 01:00 | Hoàn tất 00:58
2026-12-10 22:00 | CHG-2240 | Quân | Kéo cáp quang MMR, cần người đi kèm | Chưa tới giờ`),
    },
    {
      id: 'mod', name: 'Lệnh Modbus tới CRAH', from: 'TAP mạng BMS', tool: 'Zeek có gói ICSNPP Modbus, rút gọn cột', tz: 0,
      cols: ['Giờ (UTC)', 'Nguồn', 'Đích', 'Chức năng', 'Thanh ghi', 'Giá trị'],
      note: 'Modbus TCP (cổng 502) không có xác thực: ai tới được cổng này đều ghi được. Với CRAH này, thanh ghi 40021 là nhiệt độ cấp đặt, đơn vị 0,1 độ C (theo tài liệu của hãng trong tình huống này).',
      rows: table('mod', `
2026-12-08 20:10:00 | 10.98.0.10 | 10.98.1.33 | READ_HOLDING_REGISTERS | 40021 | 230
2026-12-08 20:15:00 | 10.98.0.10 | 10.98.1.33 | READ_HOLDING_REGISTERS | 40021 | 230
rd# 2026-12-08 20:16:22 | 10.99.0.187 | 10.98.1.33 | READ_HOLDING_REGISTERS | 40001 tới 40060 | đọc 60 thanh ghi
wr# 2026-12-08 20:18:05 | 10.99.0.187 | 10.98.1.33 | WRITE_SINGLE_REGISTER | 40021 | 300
2026-12-08 20:20:00 | 10.98.0.10 | 10.98.1.33 | READ_HOLDING_REGISTERS | 40021 | 300
2026-12-08 20:22:41 | 10.99.0.187 | 10.98.1.31 | READ_HOLDING_REGISTERS | 40001 tới 40060 | không trả lời
2026-12-08 20:25:00 | 10.98.0.10 | 10.98.1.33 | READ_HOLDING_REGISTERS | 40021 | 300`),
    },
    {
      id: 'bms', name: 'Nhật ký BMS', from: 'bms-srv', tool: 'xuất sự kiện', tz: 420,
      cols: ['Giờ (+07)', 'Mức', 'Nội dung'],
      note: 'BMS ghi lại mọi thay đổi do người vận hành làm trên giao diện. Thay đổi đi thẳng vào bộ điều khiển thì BMS chỉ thấy kết quả.',
      rows: table('bms', `
2026-12-08 22:05:11 | Thông tin | Người vận hành ca2 đăng nhập
sp# 2026-12-09 03:20:02 | Cảnh báo | CRAH-3: giá trị đặt đọc về 30,0 khác giá trị lệnh 23,0
t1# 2026-12-09 03:31:40 | Cảnh báo | CRAH-3: nhiệt độ cấp 27,2 độ C
2026-12-09 03:38:15 | Nghiêm trọng | CRAH-3: nhiệt độ cấp 30,1 độ C
2026-12-09 03:38:40 | Thông tin | Chiller 1, 2: bình thường`),
    },
  ],
  stages: [
    {
      title: 'Chỉnh giờ trước', asks: [
        { id: 'skew', kind: 'text', title: 'Đồng hồ BMC r12-07 chạy nhanh bao nhiêu phút?', placeholder: 'số phút', accept: ['7', '7 phút', '+7', '7p'], proof: ['clk:bmc'], hint: 'Bảng đối chiếu giờ: lấy giờ hệ thống trừ giờ chuẩn.', explain: '04:22 so với 04:15. Nhập 7 vào ô lệch giờ của nguồn BMC để dòng thời gian tự trừ. Không chỉnh thì bạn thấy BMC bị đăng nhập lúc 03:06 và tưởng nó xảy ra sau nhiều việc khác.' },
        { id: 'login', kind: 'text', title: 'Giờ thật (+07) kẻ tấn công đăng nhập được vào BMC? (HH:MM)', placeholder: 'HH:MM', accept: ['02:59', '02:59:31', '2:59'], proof: ['bmc:log', 'sw:up'], hint: 'Lấy dòng "thành công" trừ số phút lệch.', explain: '03:06:31 trừ 7 phút là 02:59:31. Nằm giữa lúc cổng switch sáng (02:54) và lúc tắt (03:31). Khớp.' },
      ],
    },
    {
      title: 'Tìm người và đường vào', asks: [
        { id: 'port', kind: 'text', title: 'Máy lạ cắm vào cổng switch nào?', placeholder: 'Gi.../.../..', accept: ['Gi1/0/37', '1/0/37', 'gi 1/0/37', 'GigabitEthernet1/0/37'], proof: ['sw:mac', 'bmc:log'], hint: 'Tìm IP nguồn của phiên BMC trong nhật ký switch.', explain: '10.99.0.187 được DHCP cấp qua Gi1/0/37, ổ mạng trong phòng MMR. Cổng bàn kỹ thuật luôn bật, không 802.1X, nằm chung mạng với mọi BMC: đó là lỗ hổng thiết kế.' },
        { id: 'badge', kind: 'pick', title: 'Thẻ P-2207 cho biết điều gì?', proof: ['door:out', 'door:mmr', 'sw:up'], hint: 'So giờ ra cổng chính với giờ vào MMR.', explain: 'Thẻ đã ra khỏi tòa nhà lúc 23:10 mà lại vào MMR lúc 02:51, không có lần vào cổng chính ở giữa. Hoặc thẻ bị sao chép, hoặc thẻ được đưa cho người khác, hoặc ai đó đi kèm qua cổng chính. Chưa đủ để nói Quân làm. Camera cổng chính và MMR là bằng chứng phải khóa lại ngay.', options: [
          { text: 'Quân là thủ phạm', ok: false, why: 'Thẻ không chứng minh danh tính. Kết luận về người phải có camera và nhân sự, pháp chế.' },
          { text: 'Có người dùng thẻ này vào MMR, trong khi thẻ được ghi nhận đã rời tòa nhà', ok: true, why: 'Đúng mức bằng chứng, và chỉ ra việc cần tìm tiếp.' },
          { text: 'Hệ kiểm soát ra vào chạy sai giờ', ok: false, why: 'Bảng đối chiếu cho thấy đồng hồ đúng.' },
        ] },
        { id: 'chg', kind: 'pick', title: 'Có người nói "chắc là CHG-2231 của Minh". Bằng chứng nào loại trừ?', proof: ['chg:c31', 'door:mmr', 'bmc:log'], hint: 'So phạm vi, thời gian và địa chỉ nguồn.', explain: 'Ba điểm không khớp: khác máy, xong từ 00:58, và phiên lạ đến từ cổng ở MMR trong lúc Minh không có mặt ở đó. Trùng hợp với một thay đổi đã duyệt là cái bẫy hay gặp nhất khiến cảnh báo bị đóng nhầm.', options: [
          { text: 'Minh là người đáng tin', ok: false, why: 'Không phải bằng chứng.' },
          { text: 'CHG-2231 chỉ gồm vị trí 03, xong lúc 00:58, và không đi qua cổng Gi1/0/37', ok: true, why: 'Phạm vi, giờ, và đường đi đều khác.' },
          { text: 'Cập nhật firmware không bao giờ làm máy khởi động lại', ok: false, why: 'Sai, có thể có.' },
        ] },
      ],
    },
    {
      title: 'Ảnh hưởng', asks: [
        { id: 'method', kind: 'pick', title: 'Kẻ tấn công đã làm gì với máy chủ R12-07?', proof: ['bmc:vm', 'bmc:boot', 'bmc:rst'], hint: 'Đọc ba dòng liền nhau sau khi tạo người dùng.', explain: 'Khởi động từ ảnh đĩa riêng thì hệ điều hành và EDR của máy không chạy. Trong khoảng 15 phút, nếu ổ đĩa không mã hóa, chúng đọc và sửa được mọi thứ. Nhật ký trong hệ điều hành chỉ thấy "mất điện đột ngột".', options: [
          { text: 'Đăng nhập hệ điều hành bằng mật khẩu quản trị', ok: false, why: 'Không có dấu vết nào như vậy.' },
          { text: 'Gắn ảnh đĩa ảo, khởi động máy từ đó, rồi trả lại như cũ', ok: true, why: 'Virtual Media, boot một lần, ForceRestart.' },
          { text: 'Nạp firmware BMC giả', ok: false, why: 'Nhật ký không ghi, nhưng cũng chưa loại trừ được, nên vẫn phải kiểm tra.' },
        ] },
        { id: 'reg', kind: 'text', title: 'Thanh ghi nào bị ghi để đổi nhiệt độ của CRAH-3?', placeholder: 'số', accept: ['40021'], proof: ['mod:wr', 'bms:sp'], hint: 'Lọc "WRITE".', explain: 'Giá trị 300 nghĩa là 30,0 độ C. Lệnh đến từ 10.99.0.187, cùng máy lạ đó, không phải từ máy chủ BMS. Hai việc "không liên quan" có chung một nguồn.' },
        { id: 'acl', kind: 'pick', title: 'Vì sao một máy ở mạng OOB ghi được vào bộ điều khiển CRAH?', proof: ['mod:rd', 'mod:wr'], hint: '10.99.0.0 và 10.98.1.0 là hai mạng khác nhau.', explain: 'Hai lỗi cộng lại: mạng quản lý máy chủ và mạng BMS thông nhau, và Modbus không có xác thực. Sửa bằng tường lửa giữa các vùng: chỉ bms-srv được nói chuyện với bộ điều khiển ở cổng 502.', options: [
          { text: 'Kẻ tấn công đoán được mật khẩu Modbus', ok: false, why: 'Modbus TCP không có mật khẩu.' },
          { text: 'Không có chặn giữa mạng OOB và mạng BMS, và Modbus không xác thực', ok: true, why: 'Tới được là ghi được.' },
          { text: 'Máy chủ BMS bị chiếm quyền', ok: false, why: 'Lệnh ghi không đến từ BMS. BMS còn phát hiện lệch giá trị.' },
        ] },
        { id: 'trust', kind: 'multi', title: 'Thứ nào không còn tin được, phải dựng lại hoặc xác minh?', proof: ['bmc:usr', 'bmc:vm', 'mod:rd'], hint: 'Nghĩ theo thứ kẻ tấn công đã chạm tới được.', explain: 'Nguyên tắc: có quyền quản trị ở tầng dưới thì mọi tầng trên không đáng tin. BMC nằm dưới hệ điều hành.', options: [
          { text: 'BMC của R12-07: nạp lại firmware từ tệp của hãng, xóa svc_ipmi, đặt lại mật khẩu', ok: true, why: 'Có người dùng lạ và quyền quản trị.' },
          { text: 'Hệ điều hành và dữ liệu trên R12-07, phối hợp với khách', ok: true, why: 'Đã bị khởi động từ ngoài.' },
          { text: 'Các BMC khác cùng mạng dùng chung mật khẩu ADMIN', ok: true, why: 'Kiểm tra nhật ký đăng nhập từng cái.' },
          { text: 'Giá trị đặt của mọi bộ điều khiển mà mạng OOB tới được', ok: true, why: 'So với hồ sơ vận hành.' },
          { text: 'Cả hai chiller, phải dừng để kiểm tra ngay', ok: false, why: 'Dừng lạnh khi đang nóng là tự gây sự cố.' },
        ] },
      ],
    },
    {
      title: 'Quyết định', asks: [
        { id: 'first', kind: 'pick', title: '03:42. Việc đầu tiên?', proof: ['bms:t1'], hint: 'An toàn và dịch vụ trước, điều tra sau.', explain: 'Nhiệt độ là thứ đang gây hại từng phút. Chỉnh tại tủ thì không phụ thuộc mạng đang nghi bị can thiệp. Ghi lại giá trị cũ trước khi sửa, đó là bằng chứng.', options: [
          { text: 'Cử người tới CRAH-3: chụp ảnh giá trị đặt, chỉnh tay về 23, đứng theo dõi; song song chặn đường từ OOB sang BMS', ok: true, why: 'Giữ dịch vụ và bằng chứng cùng lúc.' },
          { text: 'Tắt máy chủ BMS để cách ly', ok: false, why: 'Mất giám sát toàn bộ lạnh, mà BMS không phải nguồn lệnh.' },
          { text: 'Thu bộ nhớ của mọi máy chủ trong R12 trước', ok: false, why: 'Phòng đang nóng. Và đó là máy của khách.' },
        ] },
        { id: 'keep', kind: 'multi', title: 'Bằng chứng nào sẽ mất nếu không khóa lại ngay trong ca?', proof: ['door:mmr', 'sw:mac'], hint: 'Thứ nào tự ghi đè?', explain: 'Hồ sơ vật chứng phải ghi ai xuất, lúc nào, mã băm, và độ lệch giờ của từng nguồn.', options: [
          { text: 'Camera cổng chính và MMR từ 23:00 tới 04:00', ok: true, why: 'Đầu ghi sẽ ghi đè.' },
          { text: 'Nhật ký BMC R12-07: bộ nhớ nhỏ, mất khi nạp lại firmware', ok: true, why: 'Xuất trước khi sửa.' },
          { text: 'Bảng MAC, ARP và DHCP của switch OOB', ok: true, why: 'Hết hạn sau vài phút tới vài giờ.' },
          { text: 'Hồ sơ phiếu thay đổi CHG-2231', ok: false, why: 'Lưu lâu dài trong hệ thống.' },
        ] },
        { id: 'who', kind: 'multi', title: 'Phải báo cho ai trong một giờ đầu?', proof: [], hint: 'Máy là của khách. Có người lạ trong phòng.', explain: 'Đây vừa là sự cố an ninh vật lý, vừa an ninh mạng, vừa liên quan khách hàng. Một đầu mối chỉ huy, nhiều nhánh.', options: [
          { text: 'Chỉ huy sự cố và quản lý data center', ok: true, why: 'Nhiều nhánh cần một người điều phối.' },
          { text: 'Khách hàng chủ máy R12-07, theo hợp đồng', ok: true, why: 'Máy của họ đã bị khởi động từ ngoài.' },
          { text: 'An ninh tòa nhà: khóa thẻ P-2207, rà người còn trong tòa nhà', ok: true, why: 'Người đó có thể vẫn ở trong.' },
          { text: 'Gọi thẳng cho Quân để hỏi tội', ok: false, why: 'Để nhân sự, pháp chế và người có thẩm quyền làm. Bạn có thể báo động nhầm người.' },
        ] },
      ],
    },
  ],
  reportChecks: ['Nối hai hiện tượng bằng một nguồn chung: 10.99.0.187', 'Ghi độ lệch giờ 7 phút của BMC và cách đã chỉnh', 'Không khẳng định danh tính người cầm thẻ', 'Nêu rõ máy của khách nào bị ảnh hưởng và đã báo lúc nào', 'Phân biệt việc khắc phục tạm (chỉnh tay) với sửa gốc (tách mạng, 802.1X, đổi mật khẩu BMC)'],
  report: 'KẾT LUẬN. Hai hiện tượng đêm 9/12 có chung nguyên nhân: một máy tính lạ (10.99.0.187) cắm vào ổ mạng trong phòng MMR từ 02:54 tới 03:31. Từ đó, người cầm máy đã chiếm BMC của máy chủ R12-07 và đổi nhiệt độ đặt của CRAH-3 lên 30 độ. Độ tin cậy: cao về nguồn kỹ thuật, chưa xác định danh tính.\n\nDIỄN BIẾN (giờ VN, đã trừ 7 phút lệch của BMC). 02:51 thẻ P-2207 vào MMR. 02:54 cổng Gi1/0/37 sáng. 02:59 đăng nhập BMC bằng tài khoản mặc định ADMIN. 03:01 tạo người dùng svc_ipmi. 03:04 khởi động máy từ ảnh đĩa ngoài, khoảng 15 phút. 03:18 ghi 30,0 độ vào CRAH-3. 03:31 rút máy. 03:33 thẻ ra MMR.\n\nẢNH HƯỞNG. Một máy chủ của khách phải coi là bị xâm nhập. CRAH-3 cấp khí 30 độ trong khoảng thời gian ngắn, đã chỉnh tay về 23. Chưa thấy thiết bị khác bị ghi, đang đối chiếu toàn bộ giá trị đặt.\n\nCHƯA BIẾT. Ai cầm thẻ P-2207: thẻ đã được ghi nhận ra khỏi tòa nhà lúc 23:10. Dữ liệu nào trên R12-07 bị đọc hay sửa. Firmware BMC có bị thay không.\n\nCẦN QUYẾT. (1) Cô lập máy chủ của khách, cần khách đồng ý. (2) Tắt mọi cổng OOB chờ sẵn và chặn OOB sang BMS ngay đêm nay. (3) Bàn giao camera và nhật ký cho pháp chế, cân nhắc báo cơ quan chức năng.',
  attack: [
    ['Initial Access', 'T1200 Hardware Additions', 'máy lạ ở Gi1/0/37'],
    ['Initial Access', 'T1078.001 Default Accounts', 'ADMIN trên BMC'],
    ['Persistence', 'T1136 Create Account', 'svc_ipmi'],
    ['ICS: Impair Process Control', 'T0836 Modify Parameter', 'ghi 40021 = 300'],
    ['ICS: Discovery', 'T0888 Remote System Information Discovery', 'đọc 60 thanh ghi'],
  ],
  lessons: ['Cổng chờ trên bàn kỹ thuật: tắt mặc định, mở theo phiếu, dùng 802.1X.', 'Mỗi BMC một mật khẩu, quản lý trong kho bí mật, tắt tài khoản mặc định, đẩy nhật ký ra syslog, bật NTP.', 'Tách OOB và BMS bằng tường lửa. Chỉ máy chủ BMS được tới cổng 502.', 'Luật phát hiện đơn giản và giá trị: lệnh ghi Modbus từ bất kỳ IP nào khác máy chủ BMS.', 'Chống quẹt thẻ ngược (anti-passback): thẻ đã ra thì không vào được cửa trong.'],
  links: [['Điều tra hạ tầng: BMC, BMS, thiết bị mạng', '/hoc/m11-infra'], ['Playbook hạ tầng data center', '/hoc/m11-pb-dc']],
};

export const CASE_BEC: CaseFile = {
  id: 'bec',
  title: 'Nhà cung cấp đổi số tài khoản',
  level: 'Vừa',
  minutes: 40,
  brief: '15:10 ngày 15/12/2026 (giờ Việt Nam). Kế toán trưởng gọi: nhà cung cấp điện lạnh nói chưa nhận 2,4 tỷ đồng, trong khi công ty đã chuyển lúc 14:20 hôm nay theo email "đổi số tài khoản" từ chị Lan phòng mua hàng. Chị Lan nói mình không gửi. Tuần trước Helpdesk đã đổi mật khẩu cho chị vì "có thông báo đăng nhập lạ".',
  goal: 'Cứu tiền trước, rồi chứng minh hộp thư bị chiếm thế nào và vì sao đổi mật khẩu không có tác dụng.',
  assets: [
    ['lan.vo', 'phòng mua hàng', 'Tài khoản nghi bị chiếm'],
    ['ketoan.truong', 'phòng kế toán', 'Người nhận email đổi tài khoản'],
    ['Văn phòng', '192.0.2.20', 'IP ra Internet của công ty'],
  ],
  evidence: [
    {
      id: 'sig', name: 'Nhật ký đăng nhập', from: 'Entra ID', tool: 'Sign-in logs: tương tác và không tương tác, rút gọn cột', tz: 0,
      cols: ['Giờ (UTC)', 'Tài khoản', 'IP', 'Ứng dụng', 'MFA', 'Phiên', 'Kết quả'],
      note: '"Thỏa bởi token" nghĩa là lần đăng nhập này không hỏi MFA vì token đã mang sẵn dấu MFA. Cùng mã phiên mà hai IP xa nhau là dấu hiệu token bị lấy cắp.',
      rows: table('sig', `
2026-12-07 01:30:12 | lan.vo | 192.0.2.20 | Outlook Web | Push, chấp nhận | S-71c0 | Thành công
2026-12-08 01:28:50 | hung.pt | 192.0.2.20 | Outlook Web | Push, chấp nhận | S-2b19 | Thành công
aitm# 2026-12-08 03:41:22 | lan.vo | 203.0.113.58 | OfficeHome | Push, chấp nhận | S-9e44 | Thành công
rep# 2026-12-08 03:44:07 | lan.vo | 198.51.100.91 | Outlook Web | Thỏa bởi token | S-9e44 | Thành công
2026-12-08 04:02:33 | lan.vo | 192.0.2.20 | Outlook Web | Push, chấp nhận | S-71d8 | Thành công
hung# 2026-12-08 03:52:10 | hung.pt | 203.0.113.58 | OfficeHome | Push, từ chối | - | Thất bại
2026-12-09 02:15:00 | ketoan.truong | 192.0.2.20 | Outlook | Push, chấp nhận | S-5a07 | Thành công
aft# 2026-12-09 09:20:41 | lan.vo | 198.51.100.91 | Outlook Web | Mã từ ứng dụng xác thực | S-c310 | Thành công
aft2# 2026-12-11 02:10:09 | lan.vo | 198.51.100.91 | Outlook Web | Thỏa bởi token | S-c310 | Thành công
2026-12-14 01:31:00 | lan.vo | 192.0.2.20 | Outlook | Push, chấp nhận | S-7402 | Thành công
aft3# 2026-12-15 02:05:30 | lan.vo | 198.51.100.91 | Outlook Web | Thỏa bởi token | S-c310 | Thành công`),
    },
    {
      id: 'ual', name: 'Nhật ký kiểm toán hợp nhất', from: 'Microsoft 365', tool: 'Purview Audit, rút gọn cột', tz: 0,
      cols: ['Giờ (UTC)', 'Tài khoản', 'IP', 'Thao tác', 'Chi tiết'],
      note: 'Thời gian lưu nhật ký tùy gói thuê bao. Xuất ngay khi mở hồ sơ.',
      rows: table('ual', `
2026-12-08 03:30:00 | hung.pt | 192.0.2.20 | FileAccessed | BaoGia_Q4.xlsx
mfa# 2026-12-08 03:49:55 | lan.vo | 198.51.100.91 | User registered security info | Thêm ứng dụng xác thực, thiết bị "SM-A12"
app# 2026-12-08 03:58:31 | lan.vo | 198.51.100.91 | Consent to application | "PDF Sync Pro", quyền Mail.ReadWrite, offline_access
rule# 2026-12-08 04:10:18 | lan.vo | 198.51.100.91 | New-InboxRule | Tên ".", nếu tiêu đề có "thanh toán" hoặc "hóa đơn" hoặc "invoice" thì chuyển vào RSS Feeds, đánh dấu đã đọc
read# 2026-12-08 04:15:40 | lan.vo | 198.51.100.91 | MailItemsAccessed | 214 thư trong thư mục "NCC Điện lạnh"
pwd# 2026-12-09 02:40:00 | helpdesk01 | 192.0.2.20 | Reset user password | lan.vo
2026-12-09 02:41:12 | lan.vo | 192.0.2.20 | Change user password | tự đổi sau khi cấp lại
2026-12-11 02:14:20 | lan.vo | 198.51.100.91 | MailItemsAccessed | 37 thư
2026-12-14 01:40:11 | lan.vo | 192.0.2.20 | Send | Tiêu đề "Lịch họp thứ Tư"
snd# 2026-12-15 02:12:03 | lan.vo | 198.51.100.91 | Send | Tới ketoan.truong, tiêu đề "Cập nhật TK thanh toán NCC Điện lạnh"
hdel# 2026-12-15 02:12:40 | lan.vo | 198.51.100.91 | HardDelete | Xóa thư vừa gửi khỏi Sent Items`),
    },
    {
      id: 'msg', name: 'Dấu vết thư', from: 'Exchange', tool: 'Message trace và tiêu đề thư', tz: 0,
      cols: ['Giờ (UTC)', 'Từ', 'Tới', 'Tiêu đề', 'Xác thực thư', 'Liên kết hoặc tệp'],
      note: 'SPF, DKIM, DMARC đạt chỉ nói thư đúng là từ tên miền đó. Kẻ tấn công cũng đăng ký tên miền và cấu hình đủ cả ba.',
      rows: table('msg', `
2026-12-08 02:10:00 | baogia@lanhviet.example | lan.vo | Báo giá bảo trì quý 1 | đạt cả ba | BaoGia.pdf
ph1# 2026-12-08 03:38:02 | no-reply@sharefile-docs.example | lan.vo | Tài liệu đấu thầu đã chia sẻ với bạn | đạt cả ba | https://login.sharefile-docs.example/o/
ph2# 2026-12-08 03:38:02 | no-reply@sharefile-docs.example | hung.pt | Tài liệu đấu thầu đã chia sẻ với bạn | đạt cả ba | https://login.sharefile-docs.example/o/
ph3# 2026-12-08 03:38:03 | no-reply@sharefile-docs.example | thu.ng | Tài liệu đấu thầu đã chia sẻ với bạn | đạt cả ba | https://login.sharefile-docs.example/o/
2026-12-10 08:00:12 | it@congty.example | tất cả | Nhắc đổi mật khẩu định kỳ | đạt cả ba | không
re# 2026-12-15 02:30:44 | ketoan.truong | lan.vo | Re: Cập nhật TK thanh toán NCC Điện lạnh | nội bộ | không
conf# 2026-12-15 02:41:19 | lan.vo | ketoan.truong | Re: Cập nhật TK thanh toán NCC Điện lạnh | nội bộ | "Đúng rồi chị, em xác nhận"`),
    },
  ],
  stages: [
    {
      title: 'Tiền trước', asks: [
        { id: 'money', kind: 'pick', title: '15:12. Cuộc gọi đầu tiên là cho ai?', proof: [], hint: 'Tiền đi được 52 phút rồi.', explain: 'Khả năng lấy lại tiền giảm rất nhanh theo giờ. Ngân hàng chuyển cần yêu cầu tra soát, đề nghị ngân hàng nhận tạm giữ. Gọi trước, gửi văn bản ngay sau, rồi trình báo công an. Điều tra kỹ thuật chạy song song.', options: [
          { text: 'Ngân hàng chuyển tiền: báo lừa đảo, yêu cầu tra soát và phong tỏa bên nhận', ok: true, why: 'Việc duy nhất có thể cứu tiền.' },
          { text: 'Chị Lan để hỏi có bấm vào liên kết lạ không', ok: false, why: 'Cần hỏi, nhưng chờ được mười phút.' },
          { text: 'Microsoft để xin nhật ký', ok: false, why: 'Bạn tự xuất được.' },
        ] },
      ],
    },
    {
      title: 'Chiếm tài khoản thế nào', asks: [
        { id: 'dom', kind: 'text', title: 'Tên miền của email lừa đảo?', placeholder: 'tên miền', accept: ['sharefile-docs.example', 'login.sharefile-docs.example', 'no-reply@sharefile-docs.example'], proof: ['msg:ph1', 'sig:aitm'], hint: 'Thư nào tới ba phút trước lần đăng nhập lạ đầu tiên?', explain: 'Thư tới 03:38, đăng nhập từ 203.0.113.58 lúc 03:41. Thư đạt SPF, DKIM, DMARC vì kẻ tấn công sở hữu tên miền.' },
        { id: 'type', kind: 'pick', title: 'MFA đã được chấp nhận. Vậy kiểu tấn công là gì?', proof: ['sig:aitm', 'sig:rep'], hint: 'Cột "Phiên" của hai dòng liền nhau.', explain: 'Trang giả đứng giữa, chuyển tiếp cả mật khẩu lẫn MFA tới trang thật, rồi giữ lại token. Phiên S-9e44 được tạo từ 203.0.113.58 và ba phút sau dùng ở 198.51.100.91 mà không hỏi MFA. MFA dạng push không chặn được kiểu này. Khóa bảo mật FIDO2 hoặc passkey thì chặn, vì gắn với đúng tên miền.', options: [
          { text: 'Đoán mật khẩu', ok: false, why: 'Không có lần sai nào trước đó.' },
          { text: 'Đứng giữa phiên đăng nhập (AiTM) rồi dùng lại token', ok: true, why: 'Một phiên, hai IP, lần sau không hỏi MFA.' },
          { text: 'Máy tính của chị Lan nhiễm mã độc', ok: false, why: 'Không thấy dấu hiệu, và IP đăng nhập không phải văn phòng.' },
        ] },
        { id: 'others', kind: 'multi', title: 'Ba người nhận cùng email. Xử lý thế nào là đúng bằng chứng?', proof: ['msg:ph2', 'msg:ph3', 'sig:hung'], hint: 'Tìm từng tên trong nhật ký đăng nhập với IP 203.0.113.58.', explain: 'hung.pt từ chối push: bị lộ mật khẩu nhưng chưa bị chiếm phiên. thu.ng không có dòng nào: chưa thấy bấm, hỏi lại và xem nhật ký truy cập web.', options: [
          { text: 'lan.vo: coi là bị chiếm hoàn toàn', ok: true, why: 'Có phiên, có thay đổi.' },
          { text: 'hung.pt: đổi mật khẩu, vì đã nhập mật khẩu vào trang giả', ok: true, why: 'Tới bước MFA nghĩa là mật khẩu đúng.' },
          { text: 'thu.ng: chưa thấy dấu hiệu, hỏi và theo dõi', ok: true, why: 'Nhận thư khác với bấm.' },
          { text: 'Cả ba đều an toàn vì có MFA', ok: false, why: 'Chính MFA đã bị vượt ở lan.vo.' },
        ] },
      ],
    },
    {
      title: 'Vì sao đổi mật khẩu không đủ', asks: [
        { id: 'persist', kind: 'multi', title: 'Kẻ tấn công đã cài những gì để ở lại hoặc che giấu?', proof: ['ual:mfa', 'ual:app', 'ual:rule'], hint: 'Ba thao tác trong nửa giờ đầu từ 198.51.100.91.', explain: 'Đổi mật khẩu ngày 9/12 không gỡ thứ nào trong ba thứ này.', options: [
          { text: 'Phương thức MFA mới trên thiết bị SM-A12', ok: true, why: 'Lần vào ngày 9/12 dùng mã từ ứng dụng này.' },
          { text: 'Ứng dụng OAuth "PDF Sync Pro" có Mail.ReadWrite và offline_access', ok: true, why: 'Đọc thư được mà không cần mật khẩu.' },
          { text: 'Quy tắc hộp thư chuyển thư thanh toán vào RSS Feeds', ok: true, why: 'Để chị Lan không thấy thư hỏi lại.' },
          { text: 'Chuyển tiếp toàn bộ thư ra ngoài', ok: false, why: 'Không có trong nhật ký. Vẫn nên kiểm tra ở cấp hộp thư.' },
        ] },
        { id: 'back', kind: 'pick', title: 'Sau khi Helpdesk đổi mật khẩu sáng 9/12, chiều hôm đó kẻ tấn công vào lại. Giải thích nào khớp bằng chứng nhất?', proof: ['ual:pwd', 'sig:aft', 'ual:mfa'], hint: 'Phiên S-c310 là phiên mới, MFA bằng mã ứng dụng.', explain: 'Có phiên mới nghĩa là chúng biết mật khẩu mới hoặc tự đặt lại được. Nhật ký cho thấy chúng qua MFA bằng thiết bị đã thêm. Cách lấy mật khẩu mới thì chưa có bằng chứng: có thể từ thư Helpdesk gửi vào chính hộp thư đó, qua ứng dụng OAuth vẫn đọc được. Ghi là giả thuyết và hỏi Helpdesk đã gửi mật khẩu bằng cách nào.', options: [
          { text: 'Chúng dùng thiết bị MFA đã thêm; cách có mật khẩu mới là giả thuyết cần kiểm tra', ok: true, why: 'Tách phần chứng minh được với phần suy đoán.' },
          { text: 'Microsoft chưa cập nhật mật khẩu mới', ok: false, why: 'Hơn sáu giờ đã trôi qua.' },
          { text: 'Chị Lan đưa mật khẩu cho chúng', ok: false, why: 'Không có bằng chứng nào.' },
        ] },
      ],
    },
    {
      title: 'Ngăn chặn và sửa', asks: [
        { id: 'fix', kind: 'multi', title: 'Chọn bộ việc đủ để đuổi hẳn khỏi tài khoản lan.vo.', proof: ['ual:mfa', 'ual:app', 'ual:rule', 'sig:aft3'], hint: 'Mỗi cửa quay lại cần một việc.', explain: 'Chụp lại cấu hình trước khi xóa để làm bằng chứng. Làm gần như cùng lúc, vì chúng có thể đang đăng nhập.', options: [
          { text: 'Khóa tài khoản, thu hồi mọi phiên và refresh token', ok: true, why: 'Token sống lâu hơn mật khẩu.' },
          { text: 'Đặt lại mật khẩu, trao trực tiếp, không gửi qua email', ok: true, why: 'Hộp thư đang bị đọc.' },
          { text: 'Xóa phương thức MFA lạ, đăng ký lại dưới sự giám sát', ok: true, why: 'SM-A12 không phải của chị Lan.' },
          { text: 'Gỡ đồng ý và vô hiệu ứng dụng "PDF Sync Pro" toàn tổ chức', ok: true, why: 'Xem ai khác cũng đã đồng ý.' },
          { text: 'Xóa quy tắc ".", kiểm tra chuyển tiếp và ủy quyền hộp thư', ok: true, why: 'Gỡ phần che giấu.' },
          { text: 'Cài lại máy tính của chị Lan là đủ', ok: false, why: 'Cuộc tấn công nằm trên đám mây.' },
        ] },
        { id: 'process', kind: 'pick', title: 'Kiểm soát nào sẽ chặn được vụ này kể cả khi hộp thư vẫn bị chiếm?', proof: ['msg:re', 'msg:conf'], hint: 'Kế toán đã hỏi lại. Hỏi bằng kênh nào?', explain: 'Kế toán có xác nhận, nhưng qua chính hộp thư bị chiếm. Quy trình gọi lại số đã lưu từ trước là lớp chặn rẻ và chắc nhất với lừa đảo đổi tài khoản.', options: [
          { text: 'Gọi lại nhà cung cấp theo số trong hợp đồng mỗi khi đổi tài khoản, hai người duyệt', ok: true, why: 'Kênh độc lập với email.' },
          { text: 'Bắt đổi mật khẩu 30 ngày một lần', ok: false, why: 'Token và OAuth không bị ảnh hưởng.' },
          { text: 'Thêm dòng cảnh báo "thư từ bên ngoài"', ok: false, why: 'Thư lừa kế toán là thư nội bộ thật.' },
        ] },
      ],
    },
  ],
  reportChecks: ['Việc cứu tiền đã làm lúc nào, ngân hàng trả lời gì', 'Giải thích bằng lời thường vì sao MFA bị vượt', 'Nói rõ điều chưa biết: cách kẻ tấn công có mật khẩu mới', 'Liệt kê thư đã bị đọc: 214 và 37, xem có dữ liệu cá nhân không', 'Không đổ lỗi cho chị Lan hay kế toán', 'Đề xuất cả kỹ thuật (MFA chống lừa đảo) lẫn quy trình (gọi lại)'],
  report: 'KẾT LUẬN. 2,4 tỷ đồng được chuyển nhầm lúc 14:20 ngày 15/12 do email gửi từ hộp thư thật của phòng mua hàng, đã bị chiếm từ 8/12. Đã yêu cầu ngân hàng tra soát lúc 15:12. Độ tin cậy: cao.\n\nDIỄN BIẾN (giờ VN). 10:38 ngày 8/12 ba nhân viên nhận email giả. 10:41 một người đăng nhập vào trang giả; trang này chuyển tiếp cả bước xác thực hai lớp và giữ lại phiên. 10:49 tới 11:10 kẻ tấn công thêm thiết bị xác thực của chúng, cấp quyền cho một ứng dụng đọc thư, đặt quy tắc giấu thư về thanh toán. 9/12 đổi mật khẩu nhưng ba thứ trên còn nguyên. 9:12 ngày 15/12 gửi email đổi tài khoản và trả lời xác nhận thay chủ hộp thư.\n\nẢNH HƯỞNG. 251 lượt thư bị truy cập trong hồ sơ nhà cung cấp. Một nhân viên khác lộ mật khẩu nhưng đã từ chối xác thực.\n\nCHƯA BIẾT. Cách kẻ tấn công có mật khẩu mới sau 9/12. Nội dung thư có dữ liệu cá nhân hay không.\n\nĐÃ LÀM. Khóa tài khoản, thu hồi phiên, gỡ thiết bị, ứng dụng và quy tắc lạ; chặn tên miền và IP; rà toàn tổ chức theo cùng dấu hiệu.\n\nCẦN QUYẾT. (1) Trình báo công an. (2) Bắt buộc gọi lại khi đổi tài khoản nhận tiền. (3) Ngân sách khóa bảo mật FIDO2 cho kế toán, mua hàng, quản trị.',
  attack: [
    ['Initial Access', 'T1566.002 Spearphishing Link', 'sharefile-docs.example'],
    ['Credential Access', 'T1557 Adversary-in-the-Middle', '203.0.113.58'],
    ['Defense Evasion, Lateral Movement', 'T1550.004 Web Session Cookie', 'S-9e44 ở IP khác'],
    ['Persistence', 'T1098.005 Device Registration, T1098', 'thiết bị SM-A12'],
    ['Defense Evasion', 'T1564.008 Email Hiding Rules', 'quy tắc "."'],
    ['Impact', 'T1657 Financial Theft', '2,4 tỷ đồng'],
  ],
  lessons: ['"Đổi mật khẩu" không phải quy trình xử lý tài khoản đám mây. Viết checklist năm việc cho Helpdesk.', 'Luật phát hiện: cùng mã phiên ở hai IP; quy tắc hộp thư chuyển vào RSS Feeds hoặc tên chỉ có dấu chấm; thêm phương thức MFA từ IP mới.', 'Chặn người dùng tự đồng ý ứng dụng OAuth, chuyển sang duyệt bởi quản trị.'],
  links: [['Điều tra danh tính và đám mây', '/hoc/m11-identity'], ['Playbook lừa đảo chuyển tiền và rò rỉ dữ liệu', '/hoc/m11-pb-bec']],
};

export const CASES: CaseFile[] = [CASE_WEB, CASE_BEC, CASE_BMC, CASE_RANSOM];
