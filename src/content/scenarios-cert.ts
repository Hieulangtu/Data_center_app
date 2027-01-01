import type { Scenario } from './scenarios.ts';

/* Kịch bản diễn tập trên bàn cho hướng CERT. Tên, địa chỉ, mã sự cố là ví dụ. */
export const SCENARIOS_CERT: Scenario[] = [
  {
    id: 'cert-ransom', title: 'CERT: ransomware ở mạng quản lý', pillar: 'ops', priority: 'Nghiêm trọng, chỉ huy sự cố vào cuộc',
    intro: 'Bạn là người trực CERT của một nhà cung cấp data center. 02:40 sáng, NOC gọi.',
    steps: [
      {
        situation: 'NOC báo ba máy quản lý hiện ghi chú đòi tiền, mạng vẫn chạy, dịch vụ khách chưa ảnh hưởng. Việc đầu tiên?', lesson: 'm10-crisis',
        console: [{ time: '02:31:04', level: 'crit', text: 'MGMT-02: 41.000 tệp đổi phần mở rộng trong 6 phút' }, { time: '02:33:10', level: 'crit', text: 'MGMT-05, MGMT-07: cùng dấu hiệu' }, { time: '02:36:55', level: 'warn', text: 'BACKUP-01: đăng nhập lạ bằng tài khoản domain admin' }],
        choices: [
          { text: 'Ghi giờ phát hiện; ngắt mạng quản lý khỏi các vùng khác; tách BACKUP-01 khỏi mạng; gọi chỉ huy sự cố. Không tắt các máy nhiễm.', verdict: 'best', feedback: 'Đúng. Dừng lan, cứu bản sao lưu đang bị nhắm tới, giữ bộ nhớ làm bằng chứng, và có giờ phát hiện cho các mốc báo cáo.' },
          { text: 'Tắt nguồn cả ba máy rồi cài lại từ bản sao lưu đêm qua.', verdict: 'bad', feedback: 'Mất bộ nhớ, chưa đóng đường vào, và bản sao lưu đêm qua có thể đã chứa cửa hậu. Nhiều khả năng bị mã hóa lần hai.' },
          { text: 'Cô lập ba máy bị nhiễm, chưa động tới máy sao lưu vì nó chưa bị mã hóa.', verdict: 'ok', feedback: 'Cô lập là đúng, nhưng dòng nhật ký 02:36 cho thấy kẻ tấn công đang ở máy sao lưu. Đó là thứ cần cứu trước.' },
        ],
      },
      {
        situation: 'Mạng quản lý đã ngắt. NOC nói: "Chúng tôi không thấy nhiệt độ và UPS nữa". Bạn làm gì?', lesson: 'm10-dc',
        console: [{ time: '02:58:00', level: 'warn', text: 'BMS: mất liên lạc toàn bộ điểm đo' }, { time: '02:58:20', level: 'info', text: 'Dịch vụ khách: bình thường' }],
        choices: [
          { text: 'Cử người tới phòng UPS, chiller và các phòng máy, ghi chỉ số bằng tay mỗi 15 phút; giữ cô lập; lên kế hoạch mở một đường giám sát sạch.', verdict: 'best', feedback: 'Đúng. Người tại chỗ thay mắt hệ thống. Chấp nhận mất tiện nghi để không mở lại đường lan.' },
          { text: 'Nối lại mạng quản lý vì NOC cần giám sát.', verdict: 'bad', feedback: 'Mở lại đường cho mã độc lan sang BMS và các máy còn sạch.' },
          { text: 'Bảo NOC chờ, hệ thống lạnh tự chạy được.', verdict: 'bad', feedback: 'Có thể đúng mà cũng có thể sai. Không có ai nhìn thì một sự cố lạnh bình thường cũng thành thảm họa.' },
        ],
      },
      {
        situation: '09:00. Chưa rõ dữ liệu có bị lấy không. Một khách lớn hỏi: "Dữ liệu của tôi có sao không?". Pháp chế hỏi khi nào phải báo cơ quan chức năng.', lesson: 'm10-law',
        console: [{ time: '08:40:00', level: 'info', text: 'Tường lửa: 18 GB từ MGMT-02 ra 198.51.100.77 trong ba đêm trước' }, { time: '08:55:00', level: 'info', text: 'Chưa xác định nội dung 18 GB' }],
        choices: [
          { text: 'Trả lời khách sự thật đang biết, điều chưa biết và giờ cập nhật tiếp; cùng pháp chế gửi thông báo ban đầu trong 24 giờ tính từ 02:31, không đợi đủ thông tin.', verdict: 'best', feedback: 'Đúng. Thông báo ban đầu chấp nhận thông tin chưa đủ. 18 GB đi ra là lý do để nghĩ tới nghĩa vụ về dữ liệu cá nhân.' },
          { text: 'Nói với khách là dữ liệu an toàn để họ yên tâm.', verdict: 'bad', feedback: 'Bạn đang có dấu hiệu ngược lại. Khẳng định sai sẽ phá niềm tin và có thể có hệ quả pháp lý.' },
          { text: 'Chờ phân tích xong 18 GB rồi báo một lần cho gọn.', verdict: 'bad', feedback: 'Phân tích có thể mất nhiều ngày, còn mốc tính từ lúc phát hiện.' },
        ],
      },
    ],
    takeaway: 'Ransomware: cô lập và cứu bản sao lưu trước, giữ bằng chứng, có người tại chỗ khi mất giám sát, và báo cáo theo đồng hồ chứ không đợi đủ thông tin.',
  },
  {
    id: 'cert-bao-cao-ngoai', title: 'CERT: đội nước ngoài báo máy của khách', pillar: 'ops', priority: 'Cao, điều phối bên ngoài',
    intro: 'Hộp thư của đội nhận một email tiếng Anh, không quen người gửi.',
    steps: [
      {
        situation: 'Email nói 203.0.113.45 đang dò mật khẩu vào mạng của họ, kèm trích nhật ký. Bạn làm gì trước?', lesson: 'm10-coordination',
        console: [{ time: '10:02:00', level: 'info', text: 'Email từ csirt@example.org, ký PGP, nhãn TLP:GREEN' }, { time: '10:02:00', level: 'info', text: 'Nhật ký: 4.210 lần thử SSH, không ghi múi giờ' }],
        choices: [
          { text: 'Cấp mã hồ sơ, trả lời đã nhận kèm giờ hẹn, hỏi múi giờ; kiểm tra chữ ký và IP thuộc ai.', verdict: 'best', feedback: 'Đúng. Vừa giữ quan hệ, vừa xác minh, vừa lấy đúng chi tiết còn thiếu để đối chiếu nhật ký.' },
          { text: 'Xóa vì có thể là thư lừa đảo.', verdict: 'bad', feedback: 'Thư có chữ ký, bằng chứng và yêu cầu hợp lý. Bỏ qua thì họ chặn cả dải IP của bạn.' },
          { text: 'Chuyển nguyên email cho khách đang dùng IP đó.', verdict: 'ok', feedback: 'TLP:GREEN có thể cho phép chia sẻ trong cộng đồng, nhưng nên xác minh trước và chỉ gửi phần cần thiết, lược thông tin của bên báo.' },
        ],
      },
      {
        situation: 'IP thuộc máy của một khách thuê chỗ. Lưu lượng xác nhận nó đang dò hàng trăm địa chỉ. Khách không nghe máy.', lesson: 'm10-dc',
        console: [{ time: '10:20:00', level: 'warn', text: 'NetFlow: 203.0.113.45 tới 640 đích cổng 22 trong 10 phút' }, { time: '10:24:00', level: 'info', text: 'Quy định sử dụng mục 7: được tạm ngắt khi gây hại bên thứ ba, báo khách trong 30 phút' }],
        choices: [
          { text: 'Áp dụng mục 7: lọc cổng 22 đi ra hoặc tạm ngắt cổng mạng, ghi lý do, báo khách qua mọi kênh trong 30 phút, không động vào máy.', verdict: 'best', feedback: 'Đúng. Có căn cứ hợp đồng, dùng biện pháp nhẹ nhất đủ dừng tác hại, và máy của khách vẫn nguyên để họ điều tra.' },
          { text: 'Xuống rack rút điện máy của khách.', verdict: 'bad', feedback: 'Vượt thẩm quyền, mất bằng chứng, và có thể làm hỏng dịch vụ của khách. Ngắt ở cổng switch của mình là đủ.' },
          { text: 'Chờ khách gọi lại rồi mới làm.', verdict: 'bad', feedback: 'Máy vẫn đang gây hại cho người khác, trong khi hợp đồng đã cho bạn quyền và cả thời hạn.' },
        ],
      },
      {
        situation: 'Khách đã dọn máy: mật khẩu yếu, bị cài công cụ dò. Bạn đóng hồ sơ thế nào?', lesson: 'm10-coordination',
        console: [{ time: '16:10:00', level: 'info', text: 'Khách xác nhận đã cài lại, chuyển sang khóa SSH' }],
        choices: [
          { text: 'Báo lại đội nước ngoài kết quả và cảm ơn; rút chỉ dấu, quét các máy khác trong dải; gửi khách khác lời nhắc về SSH; ghi bài học.', verdict: 'best', feedback: 'Đúng. Khép vòng với người báo, và biến một vụ thành phòng ngừa cho cả constituency.' },
          { text: 'Đóng hồ sơ vì khách đã xử lý.', verdict: 'ok', feedback: 'Xong phần kỹ thuật, nhưng người báo không biết kết quả và các máy khác có thể cùng lỗi.' },
          { text: 'Công bố tên khách để cảnh báo mọi người.', verdict: 'bad', feedback: 'Vi phạm bảo mật với khách. Chia sẻ bài học và chỉ dấu, không chia sẻ danh tính.' },
        ],
      },
    ],
    takeaway: 'Điều phối: trả lời sớm, xác minh, hành động đúng thẩm quyền trong hợp đồng, khép vòng với người báo.',
  },
  {
    id: 'cert-vpn-0day', title: 'CERT: lỗ hổng VPN đang bị khai thác', pillar: 'network', priority: 'Khẩn, ngoài lịch bảo trì',
    intro: 'Chiều thứ Sáu, hãng VPN công bố lỗ hổng vượt xác thực. Thiết bị của bạn nằm ở biên Internet.',
    steps: [
      {
        situation: 'Hãng xác nhận đang bị khai thác. Cửa sổ bảo trì thường lệ là thứ Tư tuần sau. Bạn đề xuất gì?', lesson: 'm10-vuln',
        console: [{ time: '16:05:00', level: 'crit', text: 'Hãng: vượt xác thực, không cần tài khoản, đã có khai thác thật' }, { time: '16:12:00', level: 'info', text: 'Kiểm kê: VPN-01, VPN-02 dùng phiên bản bị ảnh hưởng' }],
        choices: [
          { text: 'Mở thay đổi khẩn: vá VPN-02 trước, chuyển tải, rồi vá VPN-01 trong tối nay; trong lúc chờ, áp biện pháp giảm thiểu của hãng.', verdict: 'best', feedback: 'Đúng. Đang bị khai thác, phơi ra Internet, tự động hóa được: cây SSVC cho ngoài lịch hoặc ngay lập tức. Có hai thiết bị nên vá lần lượt mà không mất dịch vụ.' },
          { text: 'Đợi thứ Tư để đúng quy trình.', verdict: 'bad', feedback: 'Quy trình nào cũng có đường khẩn cấp cho trường hợp này. Năm ngày là quá dài.' },
          { text: 'Tắt ngay cả hai VPN.', verdict: 'ok', feedback: 'Chặn được rủi ro nhưng khóa luôn đội vận hành ở ngoài. Hợp lý nếu chưa có bản vá và không giảm thiểu được.' },
        ],
      },
      {
        situation: 'Đã vá xong lúc 21:00. Quản lý hỏi: "Xong rồi chứ?"', lesson: 'm10-dfir',
        console: [{ time: '21:02:00', level: 'info', text: 'VPN-01, VPN-02: phiên bản đã sửa' }, { time: '21:05:00', level: 'info', text: 'Hãng: khai thác được ghi nhận từ ba tuần trước khi công bố' }],
        choices: [
          { text: 'Chưa. Kiểm tra dấu hiệu xâm nhập trong ít nhất ba tuần qua: tài khoản mới, phiên lạ, tệp lạ trên thiết bị; hủy mọi phiên, đổi mật khẩu và khóa liên quan.', verdict: 'best', feedback: 'Đúng. Vá đóng cửa nhưng không đuổi người đã vào. Phiên và khóa bị lấy trước đó vẫn dùng được.' },
          { text: 'Xong, đóng phiếu.', verdict: 'bad', feedback: 'Bỏ qua ba tuần thiết bị bị phơi ra. Nhiều vụ lớn bắt đầu đúng như vậy.' },
          { text: 'Quét lỗ hổng lại để xác nhận đã vá.', verdict: 'ok', feedback: 'Nên làm, nhưng nó chỉ chứng minh cửa đã đóng, không chứng minh trong nhà không có ai.' },
        ],
      },
      {
        situation: 'Bạn thấy một tài khoản quản trị tạo cách đây 11 ngày, không ai nhận. Bước tiếp?', lesson: 'm10-lifecycle',
        console: [{ time: '22:18:00', level: 'crit', text: 'VPN-01: tài khoản "svc_sync" tạo lúc 03:12, 11 ngày trước' }, { time: '22:20:00', level: 'warn', text: 'svc_sync: 4 phiên vào mạng quản lý' }],
        choices: [
          { text: 'Nâng thành sự cố nghiêm trọng: ghi giờ phát hiện, gọi chỉ huy sự cố, giữ nhật ký, khóa tài khoản và phiên, quét mạng quản lý theo dấu svc_sync.', verdict: 'best', feedback: 'Đúng. Từ quản lý lỗ hổng đã thành ứng phó sự cố. Đồng hồ báo cáo bắt đầu và phạm vi là mạng quản lý.' },
          { text: 'Xóa tài khoản rồi về nghỉ.', verdict: 'bad', feedback: 'Xóa cả dấu vết, và bỏ qua bốn phiên đã vào mạng quản lý.' },
          { text: 'Để nguyên theo dõi cả cuối tuần để tìm hiểu kẻ tấn công.', verdict: 'bad', feedback: 'Chúng đã ở trong mạng quản lý của data center. Theo dõi thêm chỉ nên là quyết định của chỉ huy, có kiểm soát chặt.' },
        ],
      },
    ],
    takeaway: 'Lỗ hổng bị khai thác: vá ngoài lịch, rồi săn tìm dấu vết từ trước khi vá. Thấy dấu vết thì chuyển ngay sang ứng phó sự cố.',
  },
];
