/*
 * Bão cảnh báo: nhiều cảnh báo thô cùng lúc, người học gom thành sự cố, tìm cảnh báo gốc,
 * chọn thứ tự xử lý rồi chọn việc đầu tiên. Mọi số liệu trong kịch bản là minh họa.
 */
export type StormSys = 'EPMS' | 'BMS' | 'NMS' | 'SIEM' | 'EDR' | 'ITSM';
export type StormSev = 'crit' | 'warn' | 'info';

export interface StormAlert {
  id: string;
  /** HH:MM:SS */
  at: string;
  sys: StormSys;
  sev: StormSev;
  src: string;
  text: string;
  /** khóa sự cố, hoặc 'noise' */
  inc: string;
  why: string;
}
export interface StormIncident {
  key: string;
  name: string;
  /** mã cảnh báo gốc */
  root: string;
  /** 1 là xử lý trước */
  order: number;
  story: string;
  whyOrder: string;
}
export interface StormAction { text: string; verdict: 'best' | 'ok' | 'bad'; feedback: string }
export interface Storm {
  id: string;
  title: string;
  intro: string;
  /** những điều người trực đã biết trước khi bão tới */
  context: string[];
  alerts: StormAlert[];
  incidents: StormIncident[];
  actionQ: string;
  actions: StormAction[];
  takeaway: string;
}

export const SYS_LABEL: Record<StormSys, string> = {
  EPMS: 'Giám sát điện', BMS: 'Giám sát tòa nhà', NMS: 'Giám sát mạng', SIEM: 'Nhật ký an ninh', EDR: 'Giám sát máy trạm và máy chủ', ITSM: 'Ticket',
};
export const SEV_LABEL: Record<StormSev, string> = { crit: 'Nghiêm trọng', warn: 'Cảnh báo', info: 'Thông tin' };

export const STORMS: Storm[] = [
  {
    id: 'power-night',
    title: 'Hai giờ sáng, một dãy rack kêu cùng lúc',
    intro: 'Ca đêm. Trong hai mươi phút, ba hệ giám sát cùng đổ cảnh báo về màn hình. Có một việc đã lên lịch từ trước.',
    context: [
      'Lịch thay đổi đêm nay, 02:00 đến 03:00: nhóm mạng nâng cấp switch quản lý mgmt-sw-07. Switch này nối các PDU của dãy F về hệ giám sát và sẽ khởi động lại hai lần.',
      'Dãy C nhận nguồn A từ tủ phân phối PDU-A3 và nguồn B từ PDU-B3. Dãy F không dùng hai tủ này.',
      'Vùng D là góc phòng quanh CRAH-09, dưới sàn không có tủ điện.',
    ],
    alerts: [
      { id: 'a1', at: '02:01:12', sys: 'NMS', sev: 'crit', src: 'mgmt-sw-07', text: 'Không phản hồi ping', inc: 'noise', why: 'Đúng thiết bị và đúng khung giờ của việc thay đổi đã duyệt.' },
      { id: 'a2', at: '02:01:40', sys: 'NMS', sev: 'warn', src: 'PDU rack dãy F', text: '9 PDU không trả dữ liệu SNMP', inc: 'noise', why: 'Các PDU này báo về qua mgmt-sw-07. Mất đường giám sát không có nghĩa là mất điện.' },
      { id: 'a3', at: '02:05:33', sys: 'BMS', sev: 'warn', src: 'CRAH-09', text: 'Bơm nước ngưng: lệnh chạy BẬT, dòng điện 0 A', inc: 'leak', why: 'Bơm được lệnh chạy mà không có dòng nghĩa là bơm không chạy. Mọi cảnh báo nước sau đó bắt nguồn từ đây.' },
      { id: 'a4', at: '02:09:20', sys: 'BMS', sev: 'warn', src: 'CRAH-09', text: 'Khay nước ngưng ở mức cao', inc: 'leak', why: 'Bơm không chạy nên nước dồn lại trong khay.' },
      { id: 'a5', at: '02:11:02', sys: 'NMS', sev: 'info', src: 'mgmt-sw-07', text: 'Khởi động xong, phiên bản phần mềm mới', inc: 'noise', why: 'Bước giữa của việc thay đổi đã lên lịch.' },
      { id: 'a6', at: '02:14:03', sys: 'EPMS', sev: 'crit', src: 'PDU-A3', text: 'Máy cắt đầu vào MỞ, dòng ra 0 A', inc: 'power', why: 'Sớm nhất trong nhóm và nằm cao nhất trong chuỗi điện. Nó giải thích được mọi cảnh báo còn lại của dãy C.' },
      { id: 'a7', at: '02:14:04', sys: 'NMS', sev: 'warn', src: 'PDU rack dãy C', text: '12 PDU phía A: mất điện đầu vào', inc: 'power', why: 'Nằm ngay sau PDU-A3.' },
      { id: 'a8', at: '02:14:05', sys: 'NMS', sev: 'warn', src: 'Máy chủ dãy C', text: '96 máy chủ: bộ nguồn PSU1 mất điện, còn PSU2', inc: 'power', why: 'Hai bộ nguồn đang làm đúng việc: mất A, chạy bằng B.' },
      { id: 'a9', at: '02:14:09', sys: 'NMS', sev: 'crit', src: 'acc-sw-c11', text: 'Không phản hồi ping', inc: 'power', why: 'Switch này chỉ có một bộ nguồn, cắm phía A. Trông như lỗi mạng nhưng gốc là điện.' },
      { id: 'a10', at: '02:14:21', sys: 'NMS', sev: 'warn', src: 'PDU-F2', text: 'Không trả dữ liệu SNMP', inc: 'noise', why: 'Giờ trùng với sự cố điện, nhưng dãy F không dùng PDU-A3. Đây là lần khởi động lại thứ hai của mgmt-sw-07.' },
      { id: 'a11', at: '02:14:38', sys: 'NMS', sev: 'warn', src: 'Rack C11', text: '14 máy chủ mất kết nối mạng', inc: 'power', why: 'Máy chủ vẫn có điện từ B, nhưng switch của rack đã tắt.' },
      { id: 'a12', at: '02:15:10', sys: 'EPMS', sev: 'warn', src: 'PDU-B3', text: 'Tải 86% định mức, trước đó 45%', inc: 'power', why: 'B đang gánh cả phần của A. Đây là cảnh báo nguy hiểm nhất trong nhóm: nếu B nhảy thì cả dãy C tắt.' },
      { id: 'a13', at: '02:15:32', sys: 'BMS', sev: 'crit', src: 'Dây dò nước vùng D', text: 'Phát hiện nước dưới sàn nâng', inc: 'leak', why: 'Khay đầy rồi tràn. Vị trí ngay dưới CRAH-09.' },
      { id: 'a14', at: '02:16:45', sys: 'ITSM', sev: 'warn', src: 'Khách rack C11', text: 'Ticket mới: dịch vụ không truy cập được', inc: 'power', why: 'Khách nhìn thấy hậu quả của switch acc-sw-c11.' },
      { id: 'a15', at: '02:19:50', sys: 'NMS', sev: 'info', src: 'mgmt-sw-07', text: 'Khởi động xong lần hai, 9 PDU dãy F đã trả dữ liệu', inc: 'noise', why: 'Việc thay đổi kết thúc, giám sát trở lại. Vẫn nên đóng dấu vào phiếu thay đổi.' },
    ],
    incidents: [
      { key: 'power', name: 'Mất nguồn A của dãy C', root: 'a6', order: 1, story: 'PDU-A3 mở máy cắt, dãy C chạy một nguồn. Rack C11 mất mạng vì switch chỉ có một bộ nguồn. PDU-B3 lên 86%.', whyOrder: 'Đã có khách mất dịch vụ, và cả dãy chỉ còn một nguồn đang chịu tải cao. Nếu B nhảy thì không còn gì đỡ.' },
      { key: 'leak', name: 'CRAH-09 tràn nước ngưng', root: 'a3', order: 2, story: 'Bơm nước ngưng không chạy, khay đầy rồi tràn xuống sàn nâng ở vùng D.', whyOrder: 'Cần người tới trong vài phút, nhưng dưới sàn vùng D không có tủ điện và chưa có dịch vụ nào bị ảnh hưởng. Giao cho người khác làm song song.' },
    ],
    actionQ: 'Bạn đã xếp xong. Việc đầu tiên cho sự cố số một là gì?',
    actions: [
      { text: 'Mở P1, gọi kỹ thuật điện trực và trưởng ca, báo rõ PDU-A3 mở và PDU-B3 đang 86%. Theo dõi PDU-B3 và không để ai cắm thêm tải vào dãy C.', verdict: 'best', feedback: 'Đúng người, đúng dữ kiện, và giữ an toàn cho nguồn còn lại trong lúc chờ.' },
      { text: 'Đóng lại máy cắt PDU-A3 ngay để khôi phục nguồn A.', verdict: 'bad', feedback: 'Máy cắt mở vì một lý do. Đóng lại khi chưa biết lý do có thể đóng vào điểm ngắn mạch. Việc này thuộc kỹ thuật điện, sau khi kiểm tra.' },
      { text: 'Gọi kỹ sư mạng vì switch acc-sw-c11 và 14 máy chủ mất kết nối.', verdict: 'bad', feedback: 'Đó là triệu chứng. Kỹ sư mạng sẽ mất thời gian tìm lỗi trên một switch không có điện.' },
      { text: 'Mở P1 và báo trưởng ca, rồi chờ trưởng ca quyết định gọi ai.', verdict: 'ok', feedback: 'Có báo và có ghi nhận, nhưng để kỹ thuật điện biết chậm vài phút trong khi PDU-B3 đang chịu tải cao.' },
    ],
    takeaway: 'Bảy cảnh báo quanh dãy C chỉ là một sự cố. Hỏi hai câu: cái nào xảy ra sớm nhất, và cái nào nằm cao nhất trong chuỗi? Lịch thay đổi cho biết cái nào là nhiễu, nhưng phải khớp cả thiết bị lẫn giờ, không chỉ khớp giờ.',
  },
  {
    id: 'hot-afternoon',
    title: 'Chiều nóng, mất một nhà mạng',
    intro: 'Hai sự cố thật chồng lên nhau trong mười phút, và một cảnh báo an ninh trông rất đáng sợ.',
    context: [
      'Internet ra qua hai router: edge-r1 nối nhà mạng 1, edge-r2 nối nhà mạng 2. Hai đường chia đôi lưu lượng, mất một đường thì đường kia gánh hết.',
      'Nước lạnh có hai bơm CHWP-1 và CHWP-2, một chạy một dự phòng. Chiều hôm qua nhóm lạnh vừa bảo trì CHWP-2.',
      'Cảm biến độ ẩm H-12 đã có ticket chờ thay từ tuần trước.',
    ],
    alerts: [
      { id: 'b1', at: '14:12:05', sys: 'BMS', sev: 'warn', src: 'Cảm biến H-12', text: 'Độ ẩm 0%, rồi 99%, rồi 0%', inc: 'noise', why: 'Giá trị nhảy vô lý, cảm biến cạnh đó bình thường, và đã có ticket thay.' },
      { id: 'b2', at: '14:18:02', sys: 'BMS', sev: 'crit', src: 'CHWP-1', text: 'Biến tần báo lỗi, bơm dừng', inc: 'cool', why: 'Cảnh báo sớm nhất của chuỗi lạnh. Nước ngừng chảy thì mọi thứ phía sau mới lần lượt báo.' },
      { id: 'b3', at: '14:18:20', sys: 'BMS', sev: 'warn', src: 'CHWP-2', text: 'Không tự khởi động: công tắc ở vị trí tay (HAND)', inc: 'cool', why: 'Lý do dự phòng không vào. Nhiều khả năng bị quên trả về AUTO sau bảo trì hôm qua.' },
      { id: 'b4', at: '14:18:45', sys: 'BMS', sev: 'crit', src: 'Chiller CH-1', text: 'Lưu lượng nước thấp, máy dừng bảo vệ', inc: 'cool', why: 'Chiller dừng để tự bảo vệ vì không có nước chảy qua. Nó không hỏng.' },
      { id: 'b5', at: '14:21:07', sys: 'NMS', sev: 'crit', src: 'edge-r1', text: 'Cổng tới nhà mạng 1: mất tín hiệu quang', inc: 'net', why: 'Lỗi lớp vật lý, sớm nhất trong nhóm mạng. Mất ánh sáng thì BGP mới rớt.' },
      { id: 'b6', at: '14:21:08', sys: 'NMS', sev: 'crit', src: 'edge-r1', text: 'Phiên BGP với nhà mạng 1 rớt', inc: 'net', why: 'Hậu quả trực tiếp của việc mất tín hiệu quang một giây trước.' },
      { id: 'b7', at: '14:21:30', sys: 'BMS', sev: 'warn', src: 'CRAH-01 đến CRAH-06', text: 'Nhiệt độ nước cấp tăng, van mở 100%', inc: 'cool', why: 'CRAH mở hết van để tìm nước lạnh mà không có.' },
      { id: 'b8', at: '14:22:15', sys: 'NMS', sev: 'warn', src: 'edge-r2', text: 'Cổng tới nhà mạng 2: lưu lượng 92%', inc: 'net', why: 'Lưu lượng của nhà mạng 1 đã dồn sang. Dự phòng đang hoạt động, nhưng gần đầy.' },
      { id: 'b9', at: '14:22:40', sys: 'SIEM', sev: 'crit', src: 'Luật phát hiện DDoS', text: 'Lưu lượng vào edge-r2 tăng 2 lần trong một phút', inc: 'net', why: 'Luật chỉ thấy lưu lượng tăng vọt. Tăng đúng gấp đôi, đúng lúc edge-r1 mất đường, là lưu lượng dồn sang chứ chưa có dấu hiệu tấn công.' },
      { id: 'b10', at: '14:23:10', sys: 'BMS', sev: 'info', src: 'Cửa khu nhận hàng', text: 'Cửa mở quá 60 giây, đã đóng lại', inc: 'noise', why: 'Đã tự hết và không liên quan. Ghi nhận để bảo vệ xem lại sau.' },
      { id: 'b11', at: '14:24:00', sys: 'NMS', sev: 'warn', src: 'Điểm đo bên ngoài', text: 'Độ trễ tăng, mất gói 3%', inc: 'net', why: 'Đường còn lại gần đầy nên bắt đầu rớt gói.' },
      { id: 'b12', at: '14:24:30', sys: 'BMS', sev: 'warn', src: 'Lối lạnh dãy A và B', text: 'Nhiệt độ 26,4 °C, tăng 0,8 °C mỗi phút', inc: 'cool', why: 'Với tốc độ này, chưa tới một phút nữa sẽ vượt dải khuyến nghị 27 °C.' },
      { id: 'b13', at: '14:26:10', sys: 'ITSM', sev: 'warn', src: '3 khách hàng', text: 'Ticket mới: truy cập chậm', inc: 'net', why: 'Khách thấy độ trễ và mất gói của đường ra.' },
      { id: 'b14', at: '14:27:05', sys: 'NMS', sev: 'warn', src: 'Máy chủ dãy A', text: '41 máy chủ: quạt chạy tốc độ cao', inc: 'cool', why: 'Máy chủ tăng quạt vì khí vào nóng lên. Báo về qua hệ mạng nhưng gốc là lạnh.' },
    ],
    incidents: [
      { key: 'cool', name: 'Mất nước lạnh', root: 'b2', order: 1, story: 'CHWP-1 lỗi biến tần, CHWP-2 không tự vào vì đang ở chế độ tay. Chiller dừng bảo vệ, nhiệt độ phòng tăng.', whyOrder: 'Không còn dự phòng, và nhiệt độ tăng 0,8 °C mỗi phút. Chờ thêm mười phút có thể mất cả phòng, gồm cả hai router.' },
      { key: 'net', name: 'Mất đường nhà mạng 1', root: 'b5', order: 2, story: 'Mất tín hiệu quang, BGP rớt, lưu lượng dồn sang nhà mạng 2 và lên 92%. Cảnh báo DDoS là hậu quả.', whyOrder: 'Khách bị chậm nhưng vẫn vào được nhờ đường còn lại. Mở ticket với nhà mạng ngay sau khi đã gọi nhóm lạnh.' },
    ],
    actionQ: 'Việc đầu tiên cho sự cố số một là gì?',
    actions: [
      { text: 'Mở P1, gọi kỹ thuật lạnh tới bơm, nói rõ CHWP-2 đang ở HAND. Họ xác nhận bơm an toàn để chạy rồi mới khởi động. Báo trưởng ca tốc độ tăng nhiệt.', verdict: 'best', feedback: 'Bạn chỉ ra chỗ gỡ nhanh nhất, và để người có chuyên môn kiểm tra vì sao bơm bị để ở chế độ tay.' },
      { text: 'Khởi động lại chiller CH-1 từ BMS vì nó đang báo dừng.', verdict: 'bad', feedback: 'Chiller dừng đúng vì không có nước chảy. Ép nó chạy khi bơm còn đứng có thể làm hỏng máy.' },
      { text: 'Từ BMS, ra lệnh chạy CHWP-2.', verdict: 'bad', feedback: 'Công tắc ở HAND nên lệnh từ xa không có tác dụng. Và nếu còn người đang làm ở bơm thì rất nguy hiểm.' },
      { text: 'Gọi kỹ thuật lạnh báo nhiệt độ phòng đang tăng, nhờ tới kiểm tra.', verdict: 'ok', feedback: 'Gọi đúng người, nhưng thiếu dữ kiện quan trọng nhất. Họ sẽ mất thời gian tìm ra điều bạn đã thấy trên màn hình.' },
    ],
    takeaway: 'Cảnh báo an ninh cũng có thể là hậu quả của sự cố hạ tầng, nên so giờ trước khi kết luận bị tấn công. Khi hai sự cố chồng nhau, hỏi: cái nào không còn dự phòng, và cái nào đang xấu đi nhanh hơn?',
  },
  {
    id: 'vendor-login',
    title: 'Tài khoản nhà thầu đăng nhập lúc tối muộn',
    intro: 'SOC và NOC ngồi cạnh nhau. Máy quét định kỳ đang làm màn hình đỏ rực, và một chuỗi khác nhỏ hơn nhiều.',
    context: [
      'Tối nay 20:00 đến 23:00 có quét lỗ hổng định kỳ đã duyệt, chạy từ máy scan-01, địa chỉ 10.20.5.9.',
      'jump-01 là máy nhảy để nhà thầu vào mạng quản lý. Từ đó tới được bms-hist-01, máy lưu dữ liệu của hệ giám sát tòa nhà.',
      'Tài khoản vendor-hvac của nhà thầu điều hòa thường chỉ dùng giờ hành chính, từ trong nước.',
    ],
    alerts: [
      { id: 'c1', at: '20:05:14', sys: 'SIEM', sev: 'crit', src: '10.20.5.9', text: 'Quét cổng tới 240 máy', inc: 'noise', why: 'Đúng địa chỉ máy quét và đúng khung giờ đã duyệt.' },
      { id: 'c2', at: '20:22:30', sys: 'SIEM', sev: 'warn', src: 'Cổng thư', text: '6 nhân viên nhận cùng một thư có liên kết lạ', inc: 'phish', why: 'Điểm bắt đầu của vụ thư lừa đảo.' },
      { id: 'c3', at: '20:29:02', sys: 'SIEM', sev: 'crit', src: '10.20.5.9', text: 'Mẫu tấn công SQL injection tới cổng web nội bộ', inc: 'noise', why: 'Máy quét thử các mẫu tấn công phổ biến. Nguồn vẫn là scan-01.' },
      { id: 'c4', at: '20:31:10', sys: 'SIEM', sev: 'warn', src: 'VPN: vendor-hvac', text: 'Đăng nhập thành công từ quốc gia chưa từng thấy', inc: 'intrusion', why: 'Chỉ ở mức cảnh báo, nhưng là bước đầu của cả chuỗi: sai giờ, sai nơi, và vào được.' },
      { id: 'c5', at: '20:33:41', sys: 'SIEM', sev: 'warn', src: 'jump-01', text: '23 lần đăng nhập thất bại (4625), sau đó thành công (4624)', inc: 'intrusion', why: 'Sau khi vào VPN, kẻ này dò mật khẩu trên máy nhảy.' },
      { id: 'c6', at: '20:35:20', sys: 'SIEM', sev: 'info', src: 'Proxy', text: '1 người bấm liên kết trong thư, tên miền đã bị chặn', inc: 'phish', why: 'Có người bấm, nhưng lớp chặn đã hoạt động.' },
      { id: 'c7', at: '20:36:55', sys: 'EDR', sev: 'crit', src: 'jump-01', text: 'Tiến trình lạ đọc bộ nhớ lsass.exe', inc: 'intrusion', why: 'Dấu hiệu lấy thông tin xác thực đang nằm trong bộ nhớ (T1003.001).' },
      { id: 'c8', at: '20:38:00', sys: 'ITSM', sev: 'info', src: 'Nhân viên kế toán', text: 'Ticket mới: báo thư nghi lừa đảo', inc: 'phish', why: 'Người dùng báo đúng cách. Cùng thư với sáu hộp thư ở trên.' },
      { id: 'c9', at: '20:41:18', sys: 'SIEM', sev: 'warn', src: 'Máy chủ miền', text: 'Một tài khoản xin 31 vé dịch vụ (4769), mã hóa RC4', inc: 'intrusion', why: 'Giống Kerberoasting (T1558.003): lấy vé để bẻ mật khẩu tài khoản dịch vụ ở nơi khác.' },
      { id: 'c10', at: '20:43:06', sys: 'SIEM', sev: 'warn', src: '10.20.5.9', text: 'Dò mật khẩu SSH tới 12 máy', inc: 'noise', why: 'Trông giống lần dò trên jump-01, nhưng nguồn là scan-01. Hãy xác nhận kịch bản quét có bước này.' },
      { id: 'c11', at: '20:44:37', sys: 'SIEM', sev: 'warn', src: 'bms-hist-01', text: 'svc-backup đăng nhập từ jump-01', inc: 'intrusion', why: 'Tài khoản sao lưu không có lý do gì để đi từ máy nhảy. Đây là bước di chuyển ngang sang hệ tòa nhà.' },
      { id: 'c12', at: '20:45:50', sys: 'NMS', sev: 'warn', src: 'bms-hist-01', text: 'CPU 97% trong 3 phút', inc: 'intrusion', why: 'NOC dễ coi là lỗi hiệu năng. Đặt cạnh lần đăng nhập lạ một phút trước đó thì ý nghĩa khác hẳn.' },
      { id: 'c13', at: '20:47:12', sys: 'SIEM', sev: 'crit', src: 'jump-01', text: 'Nhật ký Security bị xóa (1102)', inc: 'intrusion', why: 'Xóa dấu vết. Bản sao trên SIEM vẫn còn, đó là lý do phải đẩy nhật ký ra ngoài.' },
    ],
    incidents: [
      { key: 'intrusion', name: 'Xâm nhập qua tài khoản nhà thầu', root: 'c4', order: 1, story: 'Vào VPN bằng vendor-hvac, dò mật khẩu jump-01, lấy thông tin xác thực, rồi sang máy của hệ tòa nhà và xóa nhật ký.', whyOrder: 'Kẻ tấn công đang hoạt động và đã chạm tới hệ giám sát tòa nhà. Mỗi phút trôi qua là thêm một máy.' },
      { key: 'phish', name: 'Thư lừa đảo', root: 'c2', order: 2, story: 'Sáu người nhận, một người bấm, tên miền đã bị chặn.', whyOrder: 'Lớp chặn đã hoạt động. Vẫn phải gỡ thư khỏi sáu hộp thư và hỏi người đã bấm, nhưng sau vụ xâm nhập.' },
    ],
    actionQ: 'Việc đầu tiên cho sự cố số một là gì?',
    actions: [
      { text: 'Cô lập jump-01 bằng EDR, khóa vendor-hvac và ngắt phiên VPN. Giữ máy bật để lấy bằng chứng, gọi trưởng nhóm ứng phó và báo NOC về bms-hist-01.', verdict: 'best', feedback: 'Chặn đường vào, chặn bàn đạp và giữ bằng chứng trong bộ nhớ. NOC biết để không tự khởi động lại máy của hệ tòa nhà.' },
      { text: 'Tắt nguồn jump-01 và bms-hist-01 ngay.', verdict: 'bad', feedback: 'Mất bằng chứng trong bộ nhớ, và tắt máy của hệ tòa nhà có thể làm NOC mù dữ liệu. Cô lập mạng đạt cùng mục đích mà không mất gì.' },
      { text: 'Chặn địa chỉ 10.20.5.9 vì nó có nhiều cảnh báo nghiêm trọng nhất.', verdict: 'bad', feedback: 'Đó là máy quét đã duyệt. Bạn chặn nhầm trong khi kẻ tấn công vẫn ở trong mạng.' },
      { text: 'Khóa tài khoản vendor-hvac rồi theo dõi thêm.', verdict: 'ok', feedback: 'Cần làm, nhưng chưa đủ. Kẻ này đã có svc-backup và có thể còn phiên đang mở trên jump-01.' },
    ],
    takeaway: 'Màu đỏ không cho biết điều gì quan trọng. Hai trong bốn cảnh báo đỏ đến từ một máy quét đã duyệt, còn vụ xâm nhập mở đầu bằng một cảnh báo màu vàng. Ghép theo tài khoản, theo máy và theo giờ, rồi đọc thành một câu chuyện.',
  },
];
