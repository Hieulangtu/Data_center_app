import type { Pillar, Question } from '../types.ts';

/* Câu hỏi cho các bài CCNP bổ sung ở mô-đun m3 (OSPF nhiều vùng, EIGRP, multicast, QoS, đường hầm, SD-WAN, giám sát, Python, ACI, UCS, mạng lưu trữ) */

const N: Pillar = 'network';
const mcq = (id: string, level: 1 | 2 | 3, lessonId: string, q: string, options: string[], answer: number, shortAnswer: string, needsVerify?: boolean): Question => ({
  id, pillar: N, level, kind: 'mcq', lessonId, q, options, answer, shortAnswer, ...(needsVerify ? { needsVerify } : {}),
});
const itv = (id: string, level: 1 | 2 | 3, lessonId: string, q: string, shortAnswer: string, pitfalls?: string[]): Question => ({
  id, pillar: N, level, kind: 'interview', lessonId, q, shortAnswer, ...(pitfalls ? { pitfalls } : {}),
});

export const QUESTIONS9: Question[] = [
  // m3-ospf-adv
  mcq('q-osa-1', 1, 'm3-ospf-adv', 'Vùng nào là vùng trục của OSPF mà mọi vùng khác phải nối vào?', ['Vùng 1', 'Vùng 0', 'Vùng 100', 'Vùng nào cũng được'], 1, 'Vùng 0 là backbone; các vùng khác nối trực tiếp hoặc qua liên kết ảo.'),
  mcq('q-osa-2', 2, 'm3-ospf-adv', 'Hai router OSPF nối nhau, cả hai đều ở trạng thái ExStart rồi kẹt. Nguyên nhân thường gặp nhất là gì?', ['Khác số vùng', 'Lệch MTU giữa hai giao diện', 'Khác mật khẩu enable', 'Khác tên máy'], 1, 'Kẹt ExStart hoặc Exchange thường do MTU lệch nhau.'),
  mcq('q-osa-3', 2, 'm3-ospf-adv', 'Loại LSA nào do ABR tạo ra để quảng bá các mạng của một vùng sang vùng khác?', ['Loại 1', 'Loại 2', 'Loại 3', 'Loại 5'], 2, 'LSA loại 3 (Summary) do ABR tạo; loại 5 do ASBR tạo cho tuyến ngoài.'),
  mcq('q-osa-4', 2, 'm3-ospf-adv', 'Trên đoạn mạng Ethernet có sáu router OSPF, DR được chọn theo tiêu chí nào?', ['Router có địa chỉ IP nhỏ nhất', 'Priority cao nhất, nếu bằng nhau thì router ID lớn nhất', 'Router khởi động trước', 'Chọn ngẫu nhiên'], 1, 'Priority cao nhất thắng; bằng nhau thì router ID lớn nhất. Priority 0 không tham gia.'),
  itv('q-osa-5', 3, 'm3-ospf-adv', 'Láng giềng OSPF không lên. Bạn kiểm tra theo thứ tự nào?', 'Giao diện có bật OSPF và không passive không; cùng vùng; cùng mạng con và mặt nạ; hello và dead timer; xác thực; MTU và cờ vùng; router ID trùng; ACL chặn giao thức 89. Dùng show ip ospf neighbor và interface để xác nhận từng bước.'),

  // m3-eigrp
  mcq('q-eig-1', 1, 'm3-eigrp', 'Khoảng cách quản trị mặc định của EIGRP cho tuyến nội bộ là bao nhiêu?', ['90', '110', '120', '170'], 0, 'EIGRP nội bộ 90, ngoài 170, tuyến tóm tắt 5.'),
  mcq('q-eig-2', 2, 'm3-eigrp', 'Điều kiện nào để một láng giềng trở thành feasible successor?', ['Có băng thông lớn nhất', 'RD của nó nhỏ hơn FD của successor', 'Có ít bước nhảy nhất', 'Nằm cùng mạng con'], 1, 'Điều kiện khả thi: RD nhỏ hơn FD hiện tại, bảo đảm không vòng lặp.'),
  mcq('q-eig-3', 2, 'm3-eigrp', 'Hai router EIGRP không lên láng giềng. Nguyên nhân nào KHÔNG gây ra điều này?', ['Khác số AS', 'Khác giá trị K', 'Khác tên máy (hostname)', 'Giao diện đặt passive'], 2, 'Tên máy không ảnh hưởng. AS, K, mạng con, passive và xác thực mới ảnh hưởng.'),
  itv('q-eig-4', 3, 'm3-eigrp', 'Khác biệt chính giữa cách EIGRP và OSPF học đường là gì?', 'OSPF mọi router trong vùng giữ cùng bản đồ rồi tự chạy SPF. EIGRP là véc-tơ khoảng cách nâng cao: biết đường qua từng láng giềng và khoảng cách láng giềng báo, chọn bằng DUAL, có sẵn đường dự phòng (feasible successor) và cập nhật chỉ khi có thay đổi.'),

  // m3-multicast
  mcq('q-mul-1', 1, 'm3-multicast', 'Dải địa chỉ IPv4 multicast là gì?', ['10.0.0.0/8', '224.0.0.0/4', '192.168.0.0/16', '169.254.0.0/16'], 1, 'Lớp D: 224.0.0.0 đến 239.255.255.255.'),
  mcq('q-mul-2', 2, 'm3-multicast', 'IGMP snooping giúp gì cho switch lớp 2?', ['Mã hóa multicast', 'Chỉ gửi multicast đến cổng có người nhận thay vì mọi cổng', 'Chia VLAN', 'Chọn root bridge'], 1, 'Switch nghe IGMP để biết cổng nào có người tham gia nhóm.'),
  mcq('q-mul-3', 2, 'm3-multicast', 'Kiểm tra RPF trong PIM dùng để làm gì?', ['Mã hóa gói', 'Chỉ nhận gói multicast nếu nó đến từ cổng mà router dùng để đi về nguồn, tránh vòng lặp', 'Chọn RP', 'Đếm số người nhận'], 1, 'Gói chỉ được nhận qua cổng đúng hướng về nguồn.'),
  itv('q-mul-4', 3, 'm3-multicast', 'Người nhận không nhận được multicast. Bạn kiểm tra gì?', 'PIM bật trên các giao diện đường đi và láng giềng PIM lên; RP đạt được; RPF có khớp cổng nhận; IGMP snooping và người nhận có gửi báo tham gia; TTL và ACL ở biên. Dùng show ip mroute, show ip pim neighbor, show ip igmp groups.'),

  // m3-qos
  mcq('q-qos-1', 1, 'm3-qos', 'QoS có tác dụng khi nào?', ['Luôn luôn', 'Khi có nghẽn ở đường truyền', 'Chỉ với Wi-Fi', 'Chỉ khi dùng IPv6'], 1, 'Đường rảnh thì mọi gói đều đi hết; QoS quyết định thứ tự khi tắc.'),
  mcq('q-qos-2', 2, 'm3-qos', 'Giá trị DSCP nào thường dùng cho thoại?', ['0', '10', '26', '46 (EF)'], 3, 'EF (DSCP 46) cho thoại, ưu tiên cao nhất, trễ thấp.'),
  mcq('q-qos-3', 2, 'm3-qos', 'Khác biệt giữa policing và shaping?', ['Hai thứ giống nhau', 'Policing bỏ hoặc đánh dấu lại gói vượt tốc độ, shaping giữ lại trong bộ đệm gửi chậm hơn', 'Shaping bỏ gói, policing giữ gói', 'Policing chỉ dùng cho thoại'], 1, 'Policing không thêm trễ nhưng bỏ gói; shaping thêm trễ nhưng làm mượt.'),
  mcq('q-qos-4', 2, 'm3-qos', 'Hàng đợi LLQ dùng để làm gì?', ['Lưu nhật ký', 'Cho lưu lượng nhạy với trễ như thoại một hàng đợi ưu tiên nghiêm ngặt, có chặn trên', 'Mã hóa', 'Chia VLAN'], 1, 'LLQ là CBWFQ cộng hàng đợi ưu tiên cho thoại.'),
  itv('q-qos-5', 3, 'm3-qos', 'Thoại qua IP bị giật. Bạn kiểm tra điều gì ở mặt QoS?', 'Gói thoại có được đánh dấu EF đúng và tin cậy ở ranh giới không; hàng đợi ưu tiên có cấu hình và đủ băng thông; có mất gói, jitter cao ở chặng nghẽn không; shaping có khớp tốc độ nhà mạng không. Dùng show policy-map interface để xem gói bị bỏ ở lớp nào.'),

  // m3-tunnel
  mcq('q-tun-1', 1, 'm3-tunnel', 'VRF dùng để làm gì?', ['Mã hóa lưu lượng', 'Tạo nhiều bảng định tuyến độc lập trên một router', 'Chống vòng lặp lớp 2', 'Chia băng thông'], 1, 'Mỗi VRF là một bảng định tuyến riêng, cho phép trùng dải địa chỉ giữa các khách.'),
  mcq('q-tun-2', 2, 'm3-tunnel', 'GRE có mã hóa dữ liệu không?', ['Có, mặc định', 'Không, cần IPsec để mã hóa', 'Có nếu dùng cổng 443', 'Chỉ khi dùng IPv6'], 1, 'GRE chỉ đóng gói, không mã hóa; thường kết hợp với IPsec.'),
  mcq('q-tun-3', 2, 'm3-tunnel', 'Đường hầm lên nhưng ping nhỏ thông, truyền tệp lớn đứng. Nguyên nhân thường gặp?', ['Sai mật khẩu', 'Vấn đề MTU và phân mảnh', 'Hết địa chỉ IP', 'Sai VLAN'], 1, 'Tiêu đề đường hầm làm MTU hiệu dụng nhỏ đi; chỉnh MTU và MSS.'),
  mcq('q-tun-4', 2, 'm3-tunnel', 'IPsec dùng giao thức và cổng nào khi có NAT ở giữa?', ['Chỉ ESP', 'UDP 500 cho IKE và UDP 4500 cho NAT-T', 'TCP 443', 'ICMP'], 1, 'IKE dùng UDP 500; NAT-T đóng gói trong UDP 4500.'),

  // m3-sdwan
  mcq('q-sdw-1', 1, 'm3-sdwan', 'Ý chính của SD-WAN là gì?', ['Thay cáp quang bằng Wi-Fi', 'Tách điều khiển khỏi dữ liệu: bộ điều khiển trung tâm đẩy chính sách xuống thiết bị biên', 'Chỉ dùng một đường MPLS', 'Bỏ hoàn toàn Internet'], 1, 'Điều khiển tập trung, dùng nhiều đường truyền và chọn theo chất lượng đo thực tế.'),
  mcq('q-sdw-2', 2, 'm3-sdwan', 'SD-Access dùng công nghệ nào cho overlay và điều khiển?', ['MPLS và LDP', 'VXLAN cho dữ liệu và LISP cho điều khiển', 'GRE và OSPF', 'VLAN và STP'], 1, 'Overlay VXLAN, điều khiển LISP, chính sách theo nhóm bằng TrustSec.'),
  mcq('q-sdw-3', 2, 'm3-sdwan', 'ZTP trong SD-WAN là gì?', ['Quét cổng', 'Cắm thiết bị mới vào Internet là tự lấy cấu hình, không cần cấu hình tay', 'Mã hóa dữ liệu', 'Cân bằng tải'], 1, 'Zero Touch Provisioning giúp triển khai chi nhánh nhanh, ít sai sót.'),
  itv('q-sdw-4', 3, 'm3-sdwan', 'Vì sao doanh nghiệp bỏ dần WAN truyền thống để chuyển sang SD-WAN?', 'Cấu hình tay từng router chậm và dễ sai; mọi lưu lượng đi vòng qua trung tâm tốn tiền MPLS; khó dùng nhiều đường cùng lúc. SD-WAN cấu hình tập trung, tự cấp phát, chọn đường theo chất lượng đo thực tế cho từng ứng dụng.', ['Nên nhắc là tên sản phẩm có thể khác theo hãng và thời điểm.']),

  // m3-assurance
  mcq('q-asr-1', 1, 'm3-assurance', 'Mức syslog nào nghiêm trọng nhất?', ['0 (Emergency)', '3 (Error)', '6 (Informational)', '7 (Debug)'], 0, 'Số nhỏ là nghiêm trọng hơn: 0 Emergency đến 7 Debug.'),
  mcq('q-asr-2', 2, 'm3-assurance', 'Phiên bản SNMP nào có xác thực và mã hóa?', ['v1', 'v2c', 'v3', 'Không có'], 2, 'SNMPv3 (mức authPriv) có xác thực và mã hóa; v1, v2c chỉ có community gửi dạng chữ rõ.'),
  mcq('q-asr-3', 2, 'm3-assurance', 'Công cụ nào trả lời câu hỏi "ai đang dùng nhiều băng thông nhất"?', ['Syslog', 'NetFlow hoặc IPFIX', 'Ping', 'CDP'], 1, 'NetFlow ghi các luồng với nguồn, đích, cổng, giao thức.'),
  mcq('q-asr-4', 2, 'm3-assurance', 'SPAN dùng để làm gì?', ['Chia băng thông', 'Sao chép gói từ cổng hoặc VLAN sang một cổng để máy phân tích xem', 'Chống vòng lặp', 'Đồng bộ giờ'], 1, 'SPAN nhân bản lưu lượng sang cổng đích cho Wireshark hoặc IDS.'),
  itv('q-asr-5', 3, 'm3-assurance', 'Khác biệt giữa SNMP polling và streaming telemetry?', 'SNMP: máy giám sát hỏi định kỳ nên chậm và nặng khi nhiều thiết bị. Telemetry: thiết bị chủ động đẩy dữ liệu có cấu trúc (YANG, gRPC, gNMI) với tần suất cao, dễ đưa vào kho số liệu và dựng cảnh báo.'),

  // m3-python
  mcq('q-pyt-1', 1, 'm3-python', 'Thư viện nào thường dùng để vào thiết bị mạng qua SSH và gửi lệnh CLI?', ['requests', 'netmiko', 'json', 'matplotlib'], 1, 'netmiko chuyên cho SSH tới thiết bị mạng nhiều hãng.'),
  mcq('q-pyt-2', 2, 'm3-python', 'Vì sao không nên viết mật khẩu trực tiếp trong tệp mã?', ['Làm chậm chương trình', 'Dễ lộ khi chia sẻ hoặc đưa lên kho mã; nên dùng biến môi trường hoặc kho bí mật', 'Python không cho phép', 'Làm hỏng định dạng JSON'], 1, 'Mật khẩu trong mã dễ lộ; dùng biến môi trường hoặc vault.'),
  mcq('q-pyt-3', 2, 'm3-python', '"Idempotent" nghĩa là gì trong tự động hóa?', ['Chạy nhanh', 'Chạy nhiều lần cho kết quả như chạy một lần', 'Không cần mạng', 'Chỉ chạy trên Linux'], 1, 'Ansible và Terraform thiết kế để mô tả trạng thái mong muốn, chạy lại không gây thay đổi thừa.'),
  itv('q-pyt-4', 3, 'm3-python', 'Bạn được yêu cầu chạy một script đổi cấu hình trên 200 switch. Bạn làm gì trước?', 'Thử trong lab, chạy chế độ chỉ đọc trước, giới hạn nhóm nhỏ rồi mở rộng, có phiếu thay đổi và người duyệt, có cách quay lui, lưu mã và mẫu trong Git. Một script sai nhân lên trên nhiều thiết bị gây sự cố lớn hơn lỗi gõ tay.'),

  // m3-aci
  mcq('q-aci-1', 1, 'm3-aci', 'Thành phần nào là bộ điều khiển của fabric ACI?', ['NX-OS', 'APIC', 'Catalyst Center', 'ISE'], 1, 'APIC (Application Policy Infrastructure Controller), thường cụm ba máy.'),
  mcq('q-aci-2', 2, 'm3-aci', 'Mặc định, hai EPG khác nhau trong ACI nói chuyện với nhau thế nào?', ['Tự do', 'Không, cho đến khi có contract cho phép', 'Chỉ qua VLAN', 'Chỉ khi cùng subnet'], 1, 'ACI dùng mô hình danh sách trắng: cần contract giữa các EPG.'),
  mcq('q-aci-3', 2, 'm3-aci', 'Mất một APIC trong cụm ba máy thì lưu lượng dữ liệu ra sao?', ['Mất hoàn toàn', 'Vẫn chạy bình thường vì mặt phẳng dữ liệu nằm ở switch', 'Chỉ chạy một nửa', 'Chuyển sang STP'], 1, 'Dữ liệu vẫn chạy; chỉ ảnh hưởng thay đổi cấu hình, nặng hơn khi mất quá nửa.'),
  itv('q-aci-4', 3, 'm3-aci', 'Máy A không đến được máy B trong ACI. Bạn kiểm tra gì?', 'A và B thuộc EPG nào, có contract giữa hai EPG chưa và bộ lọc có cho phép cổng cần; bridge domain và cổng mặc định; EPG đã gắn đúng cổng vật lý (VLAN pool, domain, AAEP); fault trên APIC; endpoint tracker và bộ đếm gói bị hủy.'),

  // m3-ucs
  mcq('q-ucs-1', 1, 'm3-ucs', 'Fabric Interconnect trong UCS làm gì?', ['Làm lạnh phòng máy', 'Là cặp switch trung tâm nối mọi máy chủ và đưa lên mạng, đồng thời chạy quản lý', 'Lưu dữ liệu', 'Cấp điện'], 1, 'FI là trung tâm kết nối và quản lý, chạy cặp để dự phòng.'),
  mcq('q-ucs-2', 2, 'm3-ucs', 'Hồ sơ dịch vụ (service profile) có lợi gì?', ['Tăng tốc CPU', 'Gói danh tính máy chủ (MAC, WWPN, UUID, BIOS) để chuyển sang blade khác khi hỏng', 'Giảm điện', 'Mã hóa đĩa'], 1, 'Máy chủ không trạng thái: danh tính nằm trong hồ sơ, không gắn với phần cứng.'),
  mcq('q-ucs-3', 2, 'm3-ucs', 'Vì sao vMotion yêu cầu mạng giữ lớp 2 hoặc overlay?', ['Để tăng tốc', 'Để máy ảo chuyển sang host khác mà địa chỉ IP không đổi', 'Để mã hóa', 'Để giảm số VLAN'], 1, 'IP của máy ảo giữ nguyên, nên cần cùng miền lớp 2 hoặc overlay như VXLAN.'),
  itv('q-ucs-4', 3, 'm3-ucs', 'Vì sao đội mạng cần quan tâm đến Kubernetes?', 'Mỗi pod có IP riêng; số địa chỉ và mức thay đổi lớn hơn nhiều so với máy ảo; cần plugin mạng (CNI), dịch vụ và ingress; thường cần định tuyến (BGP) hoặc overlay phù hợp.'),

  // m3-storagenet
  mcq('q-sto-1', 1, 'm3-storagenet', 'SAN và NAS khác nhau thế nào?', ['Giống nhau', 'SAN cho truy cập theo khối, NAS cho truy cập theo tệp', 'SAN là Wi-Fi', 'NAS dùng cáp quang bắt buộc'], 1, 'SAN: block (ổ đĩa ở xa); NAS: file (NFS, SMB).'),
  mcq('q-sto-2', 2, 'm3-storagenet', 'Zoning trong Fibre Channel để làm gì?', ['Mã hóa dữ liệu', 'Quyết định initiator nào được thấy target nào', 'Chia băng thông', 'Đồng bộ giờ'], 1, 'Giống ACL cho SAN. Cách tốt: mỗi zone một initiator và một target.'),
  mcq('q-sto-3', 2, 'm3-storagenet', 'FCoE cần công nghệ nào để Ethernet không mất gói như FC?', ['STP', 'DCB gồm PFC, ETS và DCBX', 'NAT', 'BGP'], 1, 'DCB cho Ethernet không mất gói theo lớp ưu tiên.'),
  mcq('q-sto-4', 2, 'm3-storagenet', 'Một đường đến lưu trữ mất nhưng máy chủ vẫn chạy. Điều gì cần làm?', ['Không làm gì', 'Ghi nhận, báo bộ phận lưu trữ vì đã mất dự phòng', 'Khởi động lại máy chủ', 'Tắt đa đường'], 1, 'Đa đường che mất sự cố nên cần giám sát số đường còn sống.'),
  itv('q-sto-5', 3, 'm3-storagenet', 'Máy chủ không thấy LUN. Bạn kiểm tra gì?', 'Cổng và đèn quang, đăng nhập fabric (FLOGI); zone có đúng WWPN và zoneset đã kích hoạt; LUN masking trên hệ thống lưu trữ; đa đường và driver trên máy chủ; VSAN đúng.'),
];
