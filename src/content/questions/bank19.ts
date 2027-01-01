import type { Pillar, Question } from '../types.ts';

/* Câu hỏi cho các bài CCNA 2.0 (module3e.ts). */

type Lv = 1 | 2 | 3;
const P: Pillar = 'network';
const mcq = (id: string, level: Lv, lessonId: string, q: string, options: string[], answer: number, shortAnswer: string): Question => ({
  id, pillar: P, level, kind: 'mcq', lessonId, q, options, answer, shortAnswer,
});
const itv = (id: string, level: Lv, lessonId: string, q: string, shortAnswer: string, pitfalls: string[]): Question => ({
  id, pillar: P, level, kind: 'interview', lessonId, q, shortAnswer, pitfalls,
});

export const QUESTIONS19: Question[] = [
  /* ----- Cổng thiết bị cuối ----- */
  mcq('q-ep-voice', 1, 'm3-edgeport', 'Một cổng nối điện thoại IP, máy tính cắm sau điện thoại. Cấu hình nào đúng?',
    ['Access VLAN 20 và voice VLAN 120', 'Trunk cho phép mọi VLAN', 'Hai access VLAN 20 và 120', 'Chỉ cần voice VLAN 120'], 0, 'Khung của máy tính không gắn thẻ và vào access VLAN. Điện thoại gắn thẻ voice VLAN, nó biết số VLAN nhờ CDP hoặc LLDP-MED.'),
  mcq('q-ep-poe', 2, 'm3-edgeport', 'Switch 48 cổng có ngân sách PoE 740 W. Cần cấp cho 30 AP, mỗi AP được dành 30 W. Kết luận nào đúng?',
    ['Đủ, vì có 48 cổng', 'Đủ, còn dư 160 W', 'Không đủ, thiếu 160 W', 'Không tính được nếu chưa biết VLAN'], 2, '30 x 30 W = 900 W, vượt 740 W là 160 W. Các AP cắm sau có thể không được cấp nguồn. Phải xem show power inline trước khi lắp.'),
  mcq('q-ep-lldp', 1, 'm3-edgeport', 'Muốn đối chiếu sơ đồ với thực tế khi có switch của hai hãng khác nhau, dùng giao thức nào?',
    ['CDP', 'VTP', 'STP', 'LLDP'], 3, 'LLDP là chuẩn IEEE 802.1AB, nhiều hãng hỗ trợ. CDP là của Cisco. Trên nhiều thiết bị Cisco, LLDP phải bật bằng lldp run.'),
  mcq('q-ep-esxi', 2, 'm3-edgeport', 'Một máy chủ ảo hóa chạy máy ảo ở VLAN 10, 20 và 30. Cổng switch nên là gì?',
    ['Access VLAN 10', 'Trunk chỉ cho phép VLAN 10, 20, 30', 'Trunk cho phép mọi VLAN', 'Voice VLAN 30'], 1, 'Nhiều VLAN thì cần trunk, và chỉ nên cho phép đúng các VLAN cần dùng. Cho phép tất cả làm quảng bá của mọi VLAN tràn tới máy chủ.'),
  itv('i-ep-doc', 2, 'm3-edgeport', 'Sơ đồ ghi uplink của switch A cắm vào cổng 1/0/48 của switch B, nhưng show lldp neighbors trên A lại thấy cổng 1/0/47. Bạn làm gì?',
    'Kiểm tra từ cả hai phía bằng show lldp neighbors detail, xem nhãn cáp, rồi xem lịch sử thay đổi để biết ai đã chuyển. Không rút cáp để cho khớp với sơ đồ. Nếu hiện trạng đúng và được duyệt thì sửa tài liệu; nếu là thay đổi trái phép thì mở ticket.', ['Chuyển cáp ngay cho giống sơ đồ', 'Chỉ nhìn từ một phía']),

  /* ----- OSPFv3 và đường tĩnh IPv6 ----- */
  mcq('q-o3-nh', 1, 'm3-ospfv3', 'Đường OSPF trong bảng định tuyến IPv6 có next hop là FE80::2. Điều này nghĩa là gì?',
    ['Cấu hình sai, next hop phải là địa chỉ global', 'Router bên kia chưa có địa chỉ IPv6', 'Bình thường: OSPFv3 dùng địa chỉ link-local của láng giềng', 'Đường này là đường tĩnh'], 2, 'Láng giềng OSPFv3 nói chuyện bằng link-local. Vì vậy phải đọc kèm cổng ra.'),
  mcq('q-o3-rid', 2, 'm3-ospfv3', 'Router mới chỉ có địa chỉ IPv6. Bật OSPFv3 nhưng tiến trình không chạy. Nguyên nhân có khả năng nhất?',
    ['Chưa đặt router-id', 'Thiếu ipv6 route ::/0', 'Cần bật OSPFv2 trước', 'Địa chỉ link-local bị trùng'], 0, 'Router ID vẫn là số 32 bit và thường lấy từ một địa chỉ IPv4. Không có IPv4 thì phải đặt bằng lệnh router-id.'),
  mcq('q-o3-float', 2, 'm3-ospfv3', 'Lệnh nào tạo đường dự phòng chỉ dùng khi đường OSPF (AD 110) mất?',
    ['ipv6 route 2001:db8:20::/64 2001:db8:13::3', 'ipv6 route 2001:db8:20::/64 2001:db8:13::3 90', 'ipv6 route 2001:db8:20::/64 2001:db8:13::3 1', 'ipv6 route 2001:db8:20::/64 2001:db8:13::3 200'], 3, 'AD phải cao hơn 110 thì đường tĩnh mới nhường. Để mặc định (AD 1) hoặc đặt 90 thì nó thắng OSPF ngay cả lúc bình thường.'),
  mcq('q-o3-ll', 2, 'm3-ospfv3', 'Vì sao lệnh "ipv6 route 2001:db8:30::/64 fe80::2" bị từ chối?',
    ['fe80::2 không phải địa chỉ hợp lệ', 'Next hop link-local phải kèm cổng ra', 'Tiền tố phải là /128', 'Chưa bật OSPFv3'], 1, 'Cùng một địa chỉ link-local có thể có ở mọi cổng, nên router cần biết đi ra cổng nào.'),
  mcq('q-o3-lpm', 2, 'm3-ospfv3', 'Bảng có "O 2001:db8:20::/64 [110/2]" và "S 2001:db8:20::53/128 [200/0]". Gói tới 2001:db8:20::53 đi theo đường nào?',
    ['Đường O, vì AD 110 nhỏ hơn 200', 'Chia tải cả hai', 'Đường S, vì tiền tố dài hơn', 'Bị bỏ vì mâu thuẫn'], 2, 'Tiền tố dài nhất luôn được xét trước. AD chỉ dùng để chọn giữa các nguồn cho cùng một tiền tố.'),
  itv('i-o3-adj', 3, 'm3-ospfv3', 'Hai router OSPFv3 nối trực tiếp nhưng không lên láng giềng. Bạn kiểm tra thế nào?',
    'Đầu tiên ping địa chỉ link-local của bên kia kèm cổng ra để chắc lớp 1, lớp 2 và IPv6 chạy. Sau đó xem show ospfv3 để biết đã có Router ID và hai bên không trùng nhau. Rồi show ospfv3 interface: cổng có trong OSPF không, có passive không, cùng vùng, cùng Instance ID, timer khớp. Nếu kẹt ở EXSTART hoặc EXCHANGE thì so MTU. Cuối cùng xem ACL có chặn giao thức 89 không.',
    ['Cho rằng lỗi vì hai bên khác tiền tố global', 'Khởi động lại router trước khi kiểm tra']),

  /* ----- Bảo vệ lớp 2 ----- */
  mcq('q-l2-ra', 1, 'm3-l2guard', 'RA guard chặn điều gì?',
    ['Máy chủ DHCPv4 giả', 'Gói quảng bá vượt ngưỡng', 'Máy lạ cắm vào cổng', 'Router Advertisement từ cổng không phải router'], 3, 'RA guard bỏ RA đi vào từ cổng có vai trò host, nên một máy trạm không thể tự xưng là router IPv6.'),
  mcq('q-l2-noipv6', 2, 'm3-l2guard', 'Công ty chưa triển khai IPv6. Có cần RA guard không?',
    ['Có, vì máy trạm thường bật sẵn IPv6 và sẽ nghe RA giả', 'Không, vì không có gói IPv6 nào', 'Không, DHCP snooping đã chặn RA', 'Chỉ cần khi có Wi-Fi'], 0, 'Hệ điều hành hiện đại bật IPv6 mặc định. Một RA giả đủ để kéo lưu lượng IPv6 của cả VLAN đi sai đường.'),
  mcq('q-l2-dai', 2, 'm3-l2guard', 'Bật DAI xong, một máy in đặt IP tĩnh mất mạng. Vì sao?',
    ['DAI chặn mọi máy in', 'Máy in không có trong bảng của DHCP snooping', 'Máy in không hỗ trợ ARP', 'Cổng máy in phải là trunk'], 1, 'DAI so gói ARP với bảng mà DHCP snooping lập. Máy IP tĩnh không xin DHCP nên không có trong bảng; cần khai ARP ACL hoặc mục tĩnh cho nó.'),
  mcq('q-l2-storm', 2, 'm3-l2guard', 'Cấu hình "storm-control broadcast level 1.00 0.50" mà không đặt action. Khi broadcast vượt 1% thì sao?',
    ['Cổng bị tắt', 'Switch chỉ gửi trap', 'Switch bỏ broadcast trên cổng cho tới khi xuống dưới 0,5%', 'Mọi lưu lượng của cổng bị chặn'], 2, 'Mặc định là lọc loại lưu lượng đó. Muốn tắt cổng hoặc gửi trap phải đặt storm-control action.'),
  mcq('q-l2-uplink', 2, 'm3-l2guard', 'Thay switch tầng 3 xong, cả tầng không xin được IP. Trên switch mới có bật DHCP snooping. Kiểm tra gì trước?',
    ['Mật khẩu Wi-Fi', 'Số MAC tối đa của port security', 'Phiên bản phần mềm của máy trạm', 'Cổng uplink đã đặt ip dhcp snooping trust chưa'], 3, 'Trả lời DHCP đi vào từ uplink. Uplink chưa được tin cậy thì switch bỏ hết Offer và Ack.'),
  itv('i-l2-errdis', 2, 'm3-l2guard', 'Một cổng bị err-disabled. Bạn xử lý thế nào?',
    'Xem show interfaces status err-disabled và nhật ký để biết lý do: port security, BPDU guard, storm control. Tìm nguyên nhân tại chỗ: ai cắm gì, có vòng lặp không. Loại bỏ nguyên nhân rồi mới shutdown và no shutdown. Theo dõi cổng vài phút và ghi vào ticket.',
    ['Mở lại cổng ngay mà không tìm lý do', 'Tắt luôn tính năng bảo vệ cho khỏi phiền']),

  /* ----- DNS ----- */
  mcq('q-dns-mx', 1, 'm3-dnsdiag', 'Công ty không nhận được thư từ bên ngoài. Hỏi bản ghi nào trước?',
    ['PTR', 'MX', 'AAAA', 'CNAME'], 1, 'MX cho bên gửi biết phải giao thư cho máy nào. Sau đó hỏi tiếp A của tên trong MX.'),
  mcq('q-dns-ptr', 1, 'm3-dnsdiag', 'Bản ghi PTR dùng để làm gì?',
    ['Đổi IP thành tên', 'Đổi tên thành IPv6', 'Chỉ ra máy chủ DNS của tên miền', 'Đặt bí danh cho một tên'], 0, 'PTR là tra ngược. Máy chủ thư hay dùng nó để kiểm tra bên gửi.'),
  mcq('q-dns-nodata', 3, 'm3-dnsdiag', 'dig app.example.vn AAAA trả về NOERROR nhưng phần trả lời rỗng. Nghĩa là gì?',
    ['Tên app không tồn tại', 'Máy chủ DNS hỏng', 'Tường lửa chặn cổng 53', 'Tên có tồn tại nhưng không có bản ghi AAAA'], 3, 'Tên không tồn tại thì mã là NXDOMAIN. NOERROR rỗng nghĩa là hỏi đúng tên, nhưng loại bản ghi đó không có.'),
  mcq('q-dns-ttl', 2, 'm3-dnsdiag', 'Ngày mai dời web sang IP mới. TTL hiện là 86400 giây. Nên làm gì từ hôm nay?',
    ['Xóa bản ghi A', 'Tăng TTL lên 604800', 'Hạ TTL xuống vài phút, ít nhất một ngày trước khi đổi', 'Không cần làm gì'], 2, 'Nơi khác có thể nhớ câu trả lời cũ tới 86400 giây, tức một ngày. Hạ TTL trước đủ lâu thì lúc đổi IP mọi nơi cập nhật nhanh.'),
  mcq('q-dns-half', 3, 'm3-dnsdiag', 'Vừa đổi IP, một nửa số lần hỏi vẫn ra IP cũ dù TTL đã hết từ lâu. Kiểm tra gì?',
    ['Bản ghi MX', 'So câu trả lời của từng máy chủ NS và số serial của SOA', 'Cáp mạng của máy người dùng', 'Phiên bản trình duyệt'], 1, 'Các máy chủ có thẩm quyền đang trả lời khác nhau, thường do zone transfer hỏng. Serial thấp hơn là máy chưa cập nhật.'),
  itv('i-dns-prove', 2, 'm3-dnsdiag', 'Người dùng nói "DNS hỏng rồi". Làm sao bạn chứng minh đúng hay sai?',
    'Tôi mở dịch vụ bằng IP. Vào được bằng IP mà không vào được bằng tên thì nghi DNS. Tôi dùng nslookup với đúng máy chủ DNS của máy đó, so với một máy chủ khác và với IP trong tài liệu. Nếu tên ra đúng IP nhưng cổng TCP của dịch vụ không mở thì không phải DNS, tôi chuyển đội ứng dụng kèm kết quả lệnh.',
    ['Khởi động lại máy chủ DNS khi chưa có bằng chứng', 'Chỉ dùng ping để kết luận']),

  /* ----- Máy người dùng và DHCP ----- */
  mcq('q-cl-apipa', 1, 'm3-client', 'Máy Windows có địa chỉ 169.254.33.7. Điều này cho biết gì?',
    ['Máy không nhận được trả lời từ máy chủ DHCP', 'Máy đang ở VLAN khách', 'DNS hỏng', 'Máy có IP tĩnh đúng'], 0, 'Đây là địa chỉ máy tự đặt khi không xin được DHCP. Kiểm tra cáp, VLAN, relay, rồi máy chủ.'),
  mcq('q-cl-helper', 2, 'm3-client', 'Đặt ip helper-address ở đâu?',
    ['Cổng hướng về máy chủ DHCP', 'Trên mọi cổng access của switch', 'Cổng lớp 3 hướng về máy khách, ví dụ SVI của VLAN đó', 'Trên máy chủ DHCP'], 2, 'Relay phải nhận được gói quảng bá Discover, nên nó nằm ở cổng lớp 3 của VLAN có máy khách.'),
  mcq('q-cl-linux', 1, 'm3-client', 'Trên Linux, lệnh nào xem cổng mặc định?',
    ['ipconfig /all', 'route print', 'netsh wlan show interfaces', 'ip route'], 3, 'ip route hiện dòng "default via ...". Ba lệnh kia là của Windows.'),
  mcq('q-cl-offer', 3, 'm3-client', 'Máy chủ DHCP trên router báo nhận nhiều Discover nhưng không gửi Offer nào. Nguyên nhân hợp lý nhất?',
    ['Cáp máy khách đứt', 'Pool hết địa chỉ hoặc không có pool cho mạng đó', 'Thiếu ip helper-address', 'Người dùng gõ sai mật khẩu'], 1, 'Discover tới được nghĩa là đường đi và relay ổn. Máy chủ không có gì để cấp thì xem show ip dhcp pool và binding.'),
  mcq('q-cl-wifi', 2, 'm3-client', 'Một máy tính cũ thấy tên Wi-Fi nhưng không vào được, mọi máy mới đều vào được. Nghi ngờ gì trước?',
    ['Máy không hỗ trợ kiểu bảo mật của mạng, ví dụ chỉ bật WPA3', 'AP đã tắt', 'Máy chủ DHCP hỏng', 'DNS sai'], 0, 'Thấy tên mạng nghĩa là sóng ổn. Chỉ máy cũ hỏng thì khác biệt nằm ở khả năng của máy: kiểu bảo mật hoặc driver.'),
  itv('i-cl-ladder', 1, 'm3-client', 'Người dùng gọi: "Mạng của tôi hỏng". Năm phút đầu bạn làm gì?',
    'Hỏi phạm vi: chỉ một người hay cả phòng, từ lúc nào, vừa thay đổi gì. Rồi đi từ dưới lên: đèn cổng hoặc Wi-Fi, địa chỉ IP, ping gateway, ping IP ngoài, tra tên, thử cổng của ứng dụng. Dừng ở bậc đầu tiên gãy. Ghi lại kết quả từng bậc vào ticket để người nhận tiếp không phải làm lại.',
    ['Bảo khởi động lại máy rồi đóng ticket', 'Không hỏi người bên cạnh có bị không']),

  /* ----- AAA, SCP, phần mềm ----- */
  mcq('q-df-local', 2, 'm3-devfiles', 'Có "aaa authentication login default group QUANTRI local". Máy chủ TACACS+ trả lời là sai mật khẩu. Thiết bị làm gì?',
    ['Thử tiếp tài khoản cục bộ', 'Từ chối, không thử tài khoản cục bộ', 'Cho vào với quyền thấp', 'Khóa cổng'], 1, 'Chỉ chuyển sang local khi máy chủ không trả lời. Câu trả lời "sai" là câu trả lời cuối.'),
  mcq('q-df-tftp', 1, 'm3-devfiles', 'Vì sao không nên sao lưu cấu hình bằng TFTP?',
    ['TFTP quá nhanh', 'TFTP chỉ chạy trên Linux', 'TFTP không chép được tệp văn bản', 'TFTP không mã hóa và không có đăng nhập'], 3, 'Cấu hình chứa khóa và mã băm mật khẩu. SCP và SFTP chạy trong SSH nên được mã hóa và có xác thực.'),
  mcq('q-df-md5', 1, 'm3-devfiles', 'Chép xong tệp phần mềm mới vào flash. Việc ngay sau đó là gì?',
    ['Khởi động lại', 'Xóa phần mềm cũ', 'So mã băm của tệp với mã trên trang của hãng', 'Đổi mật khẩu'], 2, 'Tệp hỏng hoặc bị sửa có thể làm thiết bị không khởi động được. Kiểm tra mã băm chỉ mất vài phút.'),
  mcq('q-df-replace', 3, 'm3-devfiles', 'Muốn đưa router về đúng cấu hình trước thay đổi, kể cả gỡ các dòng mới thêm. Dùng lệnh nào?',
    ['configure replace flash:truoc-thay-doi.cfg', 'copy flash:truoc-thay-doi.cfg running-config', 'write memory', 'show archive'], 0, 'configure replace đưa về đúng bản đã lưu. copy vào running-config chỉ trộn thêm, dòng mới vẫn còn.'),
  itv('i-df-aaa', 2, 'm3-devfiles', 'Bạn sắp bật AAA trên một router ở chi nhánh xa. Làm sao để không tự khóa mình ở ngoài?',
    'Tạo tài khoản cục bộ trước và thử nó. Có đường vào khác như console qua OOB. Giữ phiên SSH hiện tại, cấu hình xong thì mở phiên thứ hai để thử. Chỉ lưu khi cả tài khoản tập trung và tài khoản cục bộ đều vào được. Có thể đặt reload in 10 trước khi làm, để nếu mất đường vào thì router tự quay về cấu hình đã lưu; xong việc nhớ reload cancel.',
    ['Lưu cấu hình trước khi thử', 'Quên hủy lệnh hẹn khởi động lại']),

  /* ----- Ansible ----- */
  mcq('q-an-cmd', 1, 'm3-ansible', 'Muốn chạy lệnh show trên 50 switch Cisco IOS bằng Ansible, dùng module nào?',
    ['cisco.ios.ios_config', 'ansible.builtin.copy', 'cisco.ios.ios_command', 'ansible.builtin.reboot'], 2, 'ios_command chạy lệnh và trả kết quả về. ios_config dùng để thay đổi cấu hình.'),
  mcq('q-an-unreach', 1, 'm3-ansible', 'Kết quả: sw-a02 ok=0 changed=0 unreachable=1 failed=0. Hiểu thế nào?',
    ['Ansible không kết nối được sw-a02, chưa kiểm tra được gì', 'sw-a02 không có lỗi nào', 'sw-a02 đã được cấu hình đúng', 'Lệnh sai cú pháp trên sw-a02'], 0, 'failed=0 không có nghĩa là tốt. Thiết bị chưa được hỏi gì, phải xem đường quản lý, SSH và tài khoản.'),
  mcq('q-an-idem', 2, 'm3-ansible', 'Playbook dùng ios_config chạy lần nào cũng báo changed, dù cấu hình không đổi. Nguyên nhân thường gặp?',
    ['Thiếu inventory', 'Lệnh viết tắt, không khớp với dòng trong running-config', 'Thiết bị quá cũ', 'Dùng --check'], 1, 'Module so từng dòng với running-config. Viết "shut" thay cho "shutdown" thì không bao giờ khớp.'),
  mcq('q-an-limit', 2, 'm3-ansible', 'Sắp đẩy một thay đổi cho 200 switch. Cách làm an toàn nhất?',
    ['Chạy cho cả 200 rồi xem lỗi', 'Chạy lúc đông người để biết ngay', 'Tắt backup cho nhanh', 'Chạy --check --diff, rồi --limit một máy, kiểm tra, rồi mở rộng dần'], 3, 'Sai trên một máy thì sửa được. Sai trên 200 máy là sự cố lớn. Vẫn cần phiếu thay đổi và cách quay lui.'),
  itv('i-an-first', 2, 'm3-ansible', 'Nếu được giao dùng Ansible cho NOC, việc đầu tiên bạn tự động hóa là gì?',
    'Việc chỉ đọc và hay lặp lại: gom cổng err-disabled, lỗi CRC, phiên bản phần mềm, hoặc sao lưu cấu hình hằng đêm. Rủi ro thấp vì không đổi gì, kết quả dùng được ngay. Tài khoản chỉ có quyền đọc, mật khẩu để trong vault, playbook để trong kho mã có người soát. Khi đã tin cậy mới nghĩ tới thay đổi cấu hình.',
    ['Bắt đầu bằng thay đổi cấu hình trên toàn mạng', 'Ghi mật khẩu thẳng vào inventory']),

  /* ----- AI ----- */
  mcq('q-ai-agent', 1, 'm3-ainet', 'Điểm khác chính giữa agentic AI và một chatbot là gì?',
    ['Agent luôn trả lời đúng', 'Agent tự chia việc và gọi công cụ để đạt mục tiêu', 'Agent không cần dữ liệu', 'Chatbot chạy nhanh hơn'], 1, 'Agent nhận mục tiêu, lập kế hoạch, gọi công cụ, xem kết quả rồi đi tiếp. Vì nó hành động được nên quyền hạn và người duyệt quan trọng hơn.'),
  mcq('q-ai-data', 1, 'm3-ainet', 'Trước khi dán cấu hình router vào một AI bên ngoài, việc đầu tiên là gì?',
    ['Viết vai trò cho AI', 'Chọn dạng đầu ra', 'Hỏi AI xem có an toàn không', 'Phân loại dữ liệu và bỏ phần nhạy cảm'], 3, 'Dữ liệu đã gửi thì không lấy lại được. Khóa, mật khẩu, tên khách phải được bỏ; phần khác theo quy định công ty.'),
  mcq('q-ai-prompt', 2, 'm3-ainet', 'Câu lệnh: "Bạn là kỹ sư mạng. Trả về bảng ba cột: nguyên nhân, lệnh kiểm tra, kết quả mong đợi." Phần "bảng ba cột" là thành phần nào?',
    ['Dạng đầu ra', 'Vai trò', 'Phân loại dữ liệu', 'Bối cảnh'], 0, 'Dạng đầu ra nói kết quả phải trông thế nào. "Bạn là kỹ sư mạng" là vai trò.'),
  mcq('q-ai-approve', 2, 'm3-ainet', 'Việc nào nhất định phải có người duyệt trước khi AI làm?',
    ['Gom cảnh báo trùng nhau', 'Viết nháp nội dung ticket', 'Đổi chính sách định tuyến trên router lõi', 'Đọc số liệu CPU'], 2, 'Thay đổi trên lõi ảnh hưởng nhiều khách và có thể khó quay lui. Ba việc kia chỉ đọc hoặc chỉ tạo bản nháp.'),
  itv('i-ai-noc', 2, 'm3-ainet', 'Bạn sẽ dùng AI thế nào trong một ca trực NOC?',
    'Dùng để tóm tắt nhật ký dài, gợi ý nguyên nhân và lệnh kiểm tra, viết nháp ticket hoặc bàn giao ca. Chỉ dùng công cụ công ty cho phép và che dữ liệu nhạy cảm. Tôi kiểm tra lại mọi lệnh với tài liệu hãng, chạy lệnh show trước, và không để AI tự thay đổi thiết bị khi chưa có người duyệt.',
    ['Dán nguyên cấu hình của khách vào chatbot công cộng', 'Tin câu trả lời vì nó nghe chắc chắn']),
];
