import type { Figure } from './figures.ts';

/* Sơ đồ cho các mô-đun mạng (m3). Nội dung là kiến thức chuẩn, bám theo chính văn bài; số AS, địa chỉ chỉ là ví dụ minh họa. */
export const FIGURES_TECH: Record<string, Figure> = {
  'dc-spine-leaf': {
    alt: 'Kiến trúc spine-leaf: mỗi leaf nối tới mọi spine, router biên nối ra Internet, máy chủ nối vào leaf',
    caption: 'Mỗi leaf nối tới mọi spine nên đường giữa hai máy chủ ở hai rack bất kỳ luôn là leaf, spine, leaf (qua đúng một spine) và có nhiều đường song song. Lưu lượng đông-tây (giữa các máy chủ) đi qua spine; lưu lượng bắc-nam (ra vào Internet) đi qua router biên.',
    spec: {
      kind: 'graph', w: 860, h: 400,
      nodes: [
        { id: 'net', x: 430, y: 32, w: 150, h: 40, t: 'Internet, nhà mạng', shape: 'pill', tone: 'neutral' },
        { id: 'br', x: 430, y: 104, w: 150, h: 42, t: 'Router biên', s: 'border, edge', tone: 'alert' },
        { id: 's1', x: 280, y: 188, w: 110, h: 42, t: 'Spine 1', tone: 'primary' },
        { id: 's2', x: 580, y: 188, w: 110, h: 42, t: 'Spine 2', tone: 'primary' },
        { id: 'l1', x: 110, y: 278, w: 110, h: 42, t: 'Leaf 1', s: 'ToR', tone: 'network' },
        { id: 'l2', x: 330, y: 278, w: 110, h: 42, t: 'Leaf 2', s: 'ToR', tone: 'network' },
        { id: 'l3', x: 530, y: 278, w: 110, h: 42, t: 'Leaf 3', s: 'ToR', tone: 'network' },
        { id: 'l4', x: 750, y: 278, w: 110, h: 42, t: 'Leaf 4', s: 'ToR', tone: 'network' },
        { id: 'r1', x: 110, y: 362, w: 110, h: 38, t: 'Rack 1', tone: 'ok' },
        { id: 'r2', x: 330, y: 362, w: 110, h: 38, t: 'Rack 2', tone: 'ok' },
        { id: 'r3', x: 530, y: 362, w: 110, h: 38, t: 'Rack 3', tone: 'ok' },
        { id: 'r4', x: 750, y: 362, w: 110, h: 38, t: 'Rack 4', tone: 'ok' },
      ],
      edges: [
        { a: 'net', b: 'br', tone: 'neutral' }, { a: 'br', b: 's1', tone: 'network' }, { a: 'br', b: 's2', tone: 'network' },
        { a: 's1', b: 'l1', tone: 'network' }, { a: 's1', b: 'l2', tone: 'network' }, { a: 's1', b: 'l3', tone: 'network' }, { a: 's1', b: 'l4', tone: 'network' },
        { a: 's2', b: 'l1', tone: 'network' }, { a: 's2', b: 'l2', tone: 'network' }, { a: 's2', b: 'l3', tone: 'network' }, { a: 's2', b: 'l4', tone: 'network' },
        { a: 'l1', b: 'r1', tone: 'ok' }, { a: 'l2', b: 'r2', tone: 'ok' }, { a: 'l3', b: 'r3', tone: 'ok' }, { a: 'l4', b: 'r4', tone: 'ok' },
      ],
      notes: [
        { x: 520, y: 52, t: 'Bắc - Nam: ra vào data center' },
        { x: 20, y: 204, t: 'Đông - Tây: giữa các máy chủ,' },
        { x: 20, y: 220, t: 'qua leaf rồi spine rồi leaf' },
      ],
    },
  },
  'osi-stack': {
    alt: 'Bảy lớp của mô hình OSI với đơn vị dữ liệu và thiết bị điển hình',
    caption: 'Bảy lớp từ trên xuống: càng xuống thấp càng gần dây cáp. Khi xử lý sự cố, đi từ lớp 1 lên là cách chắc nhất: đèn cổng, cáp, quang trước; VLAN, MAC; rồi IP và định tuyến; cuối cùng mới đến cổng dịch vụ và ứng dụng.',
    spec: {
      kind: 'stack',
      side: 'gần người dùng ở trên, gần dây cáp ở dưới',
      layers: [
        { t: '7. Ứng dụng (Application)', s: 'HTTP, DNS, SSH, SNMP: giao thức mà ứng dụng nói với nhau', tone: 'primary' },
        { t: '6. Trình bày (Presentation)', s: 'định dạng, mã hóa, nén: TLS, JSON', tone: 'primary' },
        { t: '5. Phiên (Session)', s: 'mở, duy trì, đóng phiên làm việc', tone: 'primary' },
        { t: '4. Giao vận (Transport)', s: 'TCP, UDP: cổng, độ tin cậy. Đơn vị: segment (TCP), datagram (UDP). Firewall theo cổng', tone: 'power' },
        { t: '3. Mạng (Network)', s: 'IP: địa chỉ logic, định tuyến. Đơn vị: packet. Thiết bị: router, switch lớp 3', tone: 'network' },
        { t: '2. Liên kết dữ liệu (Data Link)', s: 'Ethernet, MAC, VLAN. Đơn vị: frame. Thiết bị: switch', tone: 'cooling' },
        { t: '1. Vật lý (Physical)', s: 'cáp đồng, cáp quang, SFP, tín hiệu. Đơn vị: bit', tone: 'ok' },
      ],
    },
  },
  'encapsulation': {
    alt: 'Đóng gói dữ liệu: mỗi lớp thêm tiêu đề của mình trước khi đưa xuống lớp dưới',
    caption: 'Bên gửi đi xuống và thêm tiêu đề ở mỗi lớp; bên nhận đi ngược lên và bóc từng lớp. Switch chỉ đọc tiêu đề Ethernet, router đọc tới tiêu đề IP, firewall có thể đọc tới cổng TCP hoặc UDP.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Dữ liệu', s: 'do ứng dụng tạo ra', tone: 'primary' },
        { t: 'Segment', s: '+ tiêu đề TCP hoặc UDP: cổng nguồn, cổng đích', tone: 'power' },
        { t: 'Packet', s: '+ tiêu đề IP: địa chỉ IP nguồn, đích', tone: 'network' },
        { t: 'Frame', s: '+ tiêu đề và đuôi Ethernet: MAC nguồn, đích', tone: 'cooling' },
        { t: 'Bit', s: 'tín hiệu điện hoặc ánh sáng trên cáp', tone: 'ok' },
      ],
    },
  },
  'tcp-handshake': {
    alt: 'Bắt tay ba bước của TCP: SYN, SYN-ACK, ACK',
    caption: 'Ba gói mở một kết nối TCP. Khi máy khách gửi SYN mà không bao giờ nhận được SYN-ACK, hãy nghi firewall chặn, dịch vụ không lắng nghe ở cổng đó, hoặc đường về bị hỏng.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'SYN', s: 'máy khách xin mở kết nối, kèm số thứ tự khởi đầu' },
        { t: 'SYN-ACK', s: 'máy chủ đồng ý và gửi số thứ tự của mình' },
        { t: 'ACK', s: 'máy khách xác nhận; kết nối được thiết lập, bắt đầu truyền dữ liệu' },
      ],
    },
  },
  'mac-learning': {
    alt: 'Bốn việc switch làm với mỗi khung: học, chuyển tiếp, tràn, lọc',
    caption: 'Switch tự xây bảng MAC bằng cách nhìn địa chỉ nguồn của mỗi khung đến. Khi chưa biết đích, nó tràn ra mọi cổng cùng VLAN (trừ cổng nhận); đó là lý do khung lạ và quảng bá lan rộng khi có vòng lặp.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'Học (learn)', tone: 'ok', rows: [{ k: 'Khi nào', v: 'Khung đến một cổng' }, { k: 'Làm gì', v: 'Ghi MAC nguồn gắn với cổng đó vào bảng MAC' }] },
        { t: 'Chuyển tiếp (forward)', tone: 'network', rows: [{ k: 'Khi nào', v: 'MAC đích đã có trong bảng' }, { k: 'Làm gì', v: 'Gửi ra đúng cổng đó' }] },
        { t: 'Tràn (flood)', tone: 'power', rows: [{ k: 'Khi nào', v: 'MAC đích chưa biết, hoặc là quảng bá' }, { k: 'Làm gì', v: 'Gửi ra mọi cổng cùng VLAN, trừ cổng nhận' }] },
        { t: 'Lọc (filter)', tone: 'neutral', rows: [{ k: 'Khi nào', v: 'MAC đích nằm cùng cổng nhận' }, { k: 'Làm gì', v: 'Bỏ khung, không gửi đi đâu' }] },
      ],
    },
  },
  'vlan-trunk': {
    alt: 'Hai switch nối bằng một đường trunk mang hai VLAN, mỗi switch có máy ở cổng access của từng VLAN',
    caption: 'Cổng access thuộc đúng một VLAN và khung không có thẻ; đường trunk mang nhiều VLAN trên một dây, mỗi khung gắn thẻ 802.1Q để bên kia biết thuộc VLAN nào. Hai máy cùng VLAN trên hai switch thấy nhau qua trunk; khác VLAN phải đi qua router hoặc switch lớp 3.',
    spec: {
      kind: 'graph', w: 860, h: 270,
      groups: [
        { x: 40, y: 20, w: 250, h: 230, t: 'Switch 1', tone: 'neutral' },
        { x: 570, y: 20, w: 250, h: 230, t: 'Switch 2', tone: 'neutral' },
      ],
      nodes: [
        { id: 'a', x: 165, y: 82, w: 160, h: 42, t: 'Máy A', s: 'access, VLAN 10', tone: 'network' },
        { id: 'b', x: 165, y: 184, w: 160, h: 42, t: 'Máy B', s: 'access, VLAN 20', tone: 'power' },
        { id: 'c', x: 695, y: 82, w: 160, h: 42, t: 'Máy C', s: 'access, VLAN 10', tone: 'network' },
        { id: 'd', x: 695, y: 184, w: 160, h: 42, t: 'Máy D', s: 'access, VLAN 20', tone: 'power' },
        { id: 'tx', x: 340, y: 133, w: 70, h: 40, t: 'Trunk', tone: 'primary', shape: 'pill' },
        { id: 'ty', x: 520, y: 133, w: 70, h: 40, t: 'Trunk', tone: 'primary', shape: 'pill' },
      ],
      edges: [
        { a: 'a', b: 'tx', tone: 'network' }, { a: 'b', b: 'tx', tone: 'power' },
        { a: 'tx', b: 'ty', tone: 'primary', arrow: 'both', label: '802.1Q' },
        { a: 'ty', b: 'c', tone: 'network' }, { a: 'ty', b: 'd', tone: 'power' },
      ],
      notes: [{ x: 430, y: 176, t: 'Một dây mang cả VLAN 10 và 20', align: 'middle' }],
    },
  },
  'stp-triangle': {
    alt: 'Ba switch nối vòng tam giác: STP chọn root bridge và chặn một cổng để không còn vòng lặp',
    caption: 'Ba switch nối vòng sẽ tạo vòng lặp lớp 2: khung quảng bá quay mãi và làm sập mạng. STP bầu một root bridge (Bridge ID thấp nhất) rồi chặn một cổng; nếu một đường hỏng, cổng bị chặn mở ra thay thế. Đường bị chặn không mang dữ liệu nhưng vẫn là dự phòng.',
    spec: {
      kind: 'graph', w: 860, h: 280,
      nodes: [
        { id: 'r', x: 430, y: 52, w: 180, h: 54, t: 'Switch 1: root bridge', s: 'Bridge ID thấp nhất', tone: 'primary' },
        { id: 'b', x: 190, y: 212, w: 170, h: 54, t: 'Switch 2', s: 'cổng gốc về root', tone: 'network' },
        { id: 'c', x: 670, y: 212, w: 170, h: 54, t: 'Switch 3', s: 'cổng gốc về root', tone: 'network' },
      ],
      edges: [
        { a: 'r', b: 'b', tone: 'ok', label: 'cổng gốc, chỉ định' },
        { a: 'r', b: 'c', tone: 'ok', label: 'cổng gốc, chỉ định' },
        { a: 'b', b: 'c', tone: 'alert', dash: true, bad: true, label: 'một đầu bị chặn' },
      ],
    },
  },
  'ad-bars': {
    alt: 'Khoảng cách quản trị (AD) mặc định của các nguồn đường: số nhỏ được ưu tiên',
    caption: 'Khi nhiều giao thức cùng biết một đích, router chọn nguồn có AD thấp nhất (mức tin cậy cao nhất). Giá trị là mặc định của Cisco; các hãng khác có thể khác. Đường tĩnh nổi đặt AD cao hơn (ví dụ 250) để làm dự phòng, chỉ vào bảng khi đường động mất.',
    spec: {
      kind: 'bars',
      unit: 'AD mặc định (nhỏ hơn thì được tin hơn)',
      max: 200,
      items: [
        { t: 'Kết nối trực tiếp', v: 0.5, label: '0', tone: 'ok' },
        { t: 'Đường tĩnh', v: 1, label: '1', tone: 'ok' },
        { t: 'eBGP', v: 20, label: '20', tone: 'ok' },
        { t: 'EIGRP (nội bộ)', v: 90, label: '90', tone: 'cooling' },
        { t: 'OSPF', v: 110, label: '110', tone: 'cooling' },
        { t: 'IS-IS', v: 115, label: '115', tone: 'cooling' },
        { t: 'RIP', v: 120, label: '120', tone: 'power' },
        { t: 'iBGP', v: 200, label: '200', tone: 'power' },
      ],
    },
  },
  'ospf-states': {
    alt: 'Các trạng thái hình thành quan hệ láng giềng OSPF từ Down đến Full',
    caption: 'Láng giềng OSPF kẹt ở trạng thái nào cho biết lỗi nằm đâu: kẹt ở Init thường do chỉ một chiều nhận được Hello (ACL, lỗi cáp một chiều); kẹt ở 2-Way là bình thường giữa hai router không phải DR hoặc BDR; kẹt ở ExStart hoặc Exchange thường do MTU khác nhau.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Down', s: 'chưa nhận Hello từ bên kia' },
        { t: 'Init', s: 'đã nhận Hello nhưng chưa thấy mình trong danh sách của bên kia' },
        { t: '2-Way', s: 'hai chiều: thấy nhau trong Hello; ở đây bầu DR và BDR' },
        { t: 'ExStart', s: 'chọn bên chủ và bên phụ để trao đổi' },
        { t: 'Exchange', s: 'trao tóm tắt cơ sở dữ liệu trạng thái liên kết (DBD)' },
        { t: 'Loading', s: 'xin các LSA còn thiếu' },
        { t: 'Full', s: 'hai cơ sở dữ liệu giống nhau, tuyến đã trao đổi xong' },
      ],
    },
  },
  'dhcp-dora': {
    alt: 'Bốn bước DHCP: Discover, Offer, Request, Acknowledge',
    caption: 'Máy khách chưa có địa chỉ nên Discover và Request được gửi quảng bá. Router không chuyển quảng bá giữa các VLAN, vì vậy khi máy chủ DHCP nằm ở mạng khác cần cấu hình chuyển tiếp (DHCP relay, lệnh ip helper-address).',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Discover', s: 'máy khách gửi quảng bá: "có máy chủ DHCP nào không?"' },
        { t: 'Offer', s: 'máy chủ đề nghị một địa chỉ cùng mặt nạ, cổng mặc định, DNS' },
        { t: 'Request', s: 'máy khách chọn một đề nghị và xin địa chỉ đó' },
        { t: 'Acknowledge', s: 'máy chủ xác nhận, địa chỉ được thuê trong một thời hạn' },
      ],
    },
  },
  'aaa-steps': {
    alt: 'Ba chữ A của AAA: xác thực, phân quyền, ghi nhận',
    caption: 'RADIUS thường dùng cho truy cập mạng của người dùng (802.1X, VPN); TACACS+ thường dùng cho quản trị thiết bị vì tách được xác thực, phân quyền, ghi nhận và cho phép kiểm soát từng lệnh. Ghi nhận cho biết ai đã làm gì lúc nào, là bằng chứng khi tra sự cố.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Xác thực', s: 'Authentication: bạn là ai?' },
        { t: 'Phân quyền', s: 'Authorization: bạn được làm gì?' },
        { t: 'Ghi nhận', s: 'Accounting: bạn đã làm gì, khi nào?' },
      ],
    },
  },
  'three-planes': {
    alt: 'Ba mặt phẳng của thiết bị mạng: quản lý, điều khiển, dữ liệu',
    caption: 'Thiết bị truyền thống chứa cả ba mặt phẳng; SDN tách mặt phẳng điều khiển ra bộ điều khiển tập trung. Mặt phẳng dữ liệu bị nghẽn thì gói rơi; mặt phẳng điều khiển hỏng thì bảng định tuyến sai; mặt phẳng quản lý hỏng thì vẫn chuyển tiếp nhưng bạn không vào được thiết bị.',
    spec: {
      kind: 'stack',
      layers: [
        { t: 'Quản lý (management plane)', s: 'cấu hình và giám sát thiết bị: SSH, SNMP, syslog, API', tone: 'primary' },
        { t: 'Điều khiển (control plane)', s: 'quyết định đường đi: giao thức định tuyến, STP, ARP; xây bảng định tuyến và bảng MAC', tone: 'power' },
        { t: 'Dữ liệu (data plane)', s: 'chuyển tiếp gói theo bảng đã có, ở tốc độ đường truyền', tone: 'network' },
      ],
    },
  },
  'vxlan-encap': {
    alt: 'Cấu trúc một gói VXLAN: khung gốc được bọc trong UDP và IP của underlay',
    caption: 'VTEP nguồn bọc nguyên khung Ethernet của máy chủ vào UDP (cổng đích 4789) và IP của underlay; VNI 24 bit nhận dạng mạng logic nên có khoảng 16 triệu mạng thay vì giới hạn 4094 VLAN. Underlay chỉ cần chuyển gói IP thường, VTEP đích bóc lớp ngoài trả về khung gốc.',
    spec: {
      kind: 'stack',
      side: 'ngoài cùng ở trên, khung gốc ở trong cùng',
      layers: [
        { t: 'Ethernet ngoài', s: 'MAC của hai thiết bị kề nhau trên underlay', tone: 'neutral' },
        { t: 'IP ngoài', s: 'địa chỉ IP của VTEP nguồn và VTEP đích', tone: 'network' },
        { t: 'UDP', s: 'cổng đích 4789 (cổng VXLAN)', tone: 'power' },
        { t: 'Tiêu đề VXLAN', s: 'VNI 24 bit: nhận dạng mạng logic', tone: 'primary' },
        { t: 'Khung Ethernet gốc của máy chủ', s: 'nguyên vẹn, không bị sửa', tone: 'ok' },
      ],
    },
  },
  'fabric-layers': {
    alt: 'Các tầng của một fabric overlay: underlay, mặt phẳng điều khiển overlay, mặt phẳng dữ liệu overlay, dịch vụ',
    caption: 'Fabric overlay tách việc "đi từ leaf này tới leaf kia" (underlay IP) khỏi việc "máy chủ nào ở đâu và thuộc mạng logic nào" (overlay). Sự cố ở tầng dưới kéo theo mọi tầng trên, nên xử lý từ underlay lên.',
    spec: {
      kind: 'stack',
      side: 'xử lý sự cố từ dưới lên',
      layers: [
        { t: 'Dịch vụ', s: 'VRF, mạng logic của khách, định tuyến ra ngoài', tone: 'primary' },
        { t: 'Overlay: mặt phẳng điều khiển', s: 'EVPN (BGP) quảng bá MAC, IP và vị trí máy chủ giữa các VTEP', tone: 'power' },
        { t: 'Overlay: mặt phẳng dữ liệu', s: 'VXLAN bọc khung giữa các VTEP', tone: 'network' },
        { t: 'Underlay', s: 'mạng IP giữa leaf và spine, chạy OSPF hoặc BGP, mọi đường đều định tuyến', tone: 'ok' },
      ],
    },
  },
  'bgp-dual-homed': {
    alt: 'Cơ sở nối hai nhà mạng bằng BGP: eBGP với từng nhà mạng và iBGP giữa các router biên',
    caption: 'Hai nhà mạng (dual-homed) cho dự phòng khi một nhà mạng hỏng: phiên eBGP tới mỗi nhà mạng, các router biên của cơ sở nối nhau bằng iBGP. Muốn ép lưu lượng ra qua nhà mạng A thay vì B dùng Local Preference. Số AS trong hình chỉ để minh họa.',
    spec: {
      kind: 'graph', w: 860, h: 270,
      groups: [{ x: 20, y: 60, w: 400, h: 150, t: 'Cơ sở của bạn (AS 65010, ví dụ)', tone: 'ok' }],
      nodes: [
        { id: 'e1', x: 100, y: 145, w: 110, h: 50, t: 'Router biên 1', tone: 'ok' },
        { id: 'e2', x: 340, y: 145, w: 110, h: 50, t: 'Router biên 2', tone: 'ok' },
        { id: 'ia', x: 590, y: 76, w: 150, h: 46, t: 'Nhà mạng A', s: 'AS 64500 (ví dụ)', tone: 'network' },
        { id: 'ib', x: 590, y: 196, w: 150, h: 46, t: 'Nhà mạng B', s: 'AS 64501 (ví dụ)', tone: 'power' },
        { id: 'net', x: 790, y: 135, w: 120, h: 46, t: 'Internet', shape: 'pill', tone: 'neutral' },
      ],
      edges: [
        { a: 'e1', b: 'e2', tone: 'ok', arrow: 'both', label: 'iBGP' },
        { a: 'e1', b: 'ia', tone: 'network', arrow: 'both', label: 'eBGP' },
        { a: 'e2', b: 'ib', tone: 'power', arrow: 'both', label: 'eBGP' },
        { a: 'ia', b: 'net', tone: 'neutral' }, { a: 'ib', b: 'net', tone: 'neutral' },
      ],
    },
  },
  'bottom-up': {
    alt: 'Xử lý sự cố mạng từ dưới lên: lớp 1, lớp 2, lớp 3, lớp 4 trở lên',
    caption: 'Đi từ dưới lên là cách chắc nhất khi chưa rõ nguyên nhân: mỗi tầng loại trừ được một nhóm lỗi trước khi sang tầng trên. Đừng nhảy lên cấu hình định tuyến khi cổng vật lý còn đang down.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Lớp 1: vật lý', s: 'cổng up hay down, đèn, cáp, module quang, ánh sáng (DOM)' },
        { t: 'Lớp 2: liên kết', s: 'đúng VLAN, MAC học được chưa, trunk, STP, lỗi CRC' },
        { t: 'Lớp 3: mạng', s: 'địa chỉ IP, cổng mặc định, ARP, bảng định tuyến, ping' },
        { t: 'Lớp 4 trở lên', s: 'cổng dịch vụ, firewall, ACL, ứng dụng, DNS' },
      ],
    },
  },
  'storage-types': {
    alt: 'Ba kiểu lưu trữ: DAS, SAN, NAS',
    caption: 'Khác nhau ở cách truy cập: DAS và SAN đưa cho máy chủ một "ổ đĩa" thô (mức khối), NAS đưa một thư mục chia sẻ (mức tệp). SAN dùng mạng riêng (Fibre Channel hoặc iSCSI) nên sự cố mạng lưu trữ có thể làm cả loạt máy chủ treo cùng lúc.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'DAS', s: 'gắn trực tiếp', tone: 'neutral', rows: [{ k: 'Cách truy cập', v: 'Đĩa gắn thẳng vào một máy chủ' }, { k: 'Mức', v: 'Khối, chỉ một máy dùng' }] },
        { t: 'SAN', s: 'mạng lưu trữ', tone: 'network', rows: [{ k: 'Cách truy cập', v: 'Máy chủ thấy ổ đĩa (LUN) từ hệ lưu trữ qua mạng riêng: Fibre Channel, iSCSI, NVMe-oF' }, { k: 'Mức', v: 'Khối, dùng chung nhiều máy chủ' }] },
        { t: 'NAS', s: 'lưu trữ gắn mạng', tone: 'cooling', rows: [{ k: 'Cách truy cập', v: 'Máy chủ gắn thư mục chia sẻ qua mạng thường: NFS, SMB' }, { k: 'Mức', v: 'Tệp' }] },
      ],
    },
  },
  'qos-pipeline': {
    alt: 'Chuỗi xử lý QoS: phân loại, đánh dấu, xếp hàng, kiểm soát tốc độ',
    caption: 'Phân loại và đánh dấu (ví dụ DSCP) nên làm gần nguồn, các thiết bị dọc đường chỉ việc tin nhãn rồi xếp hàng theo nhãn. Policing bỏ hoặc hạ nhãn gói vượt tốc độ; shaping làm trễ gói vượt để làm mượt.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Phân loại', s: 'nhận ra loại lưu lượng: thoại, dữ liệu, sao lưu', tone: 'primary' },
        { t: 'Đánh dấu', s: 'gắn nhãn DSCP (lớp 3) hoặc CoS (lớp 2)', tone: 'power' },
        { t: 'Xếp hàng', s: 'hàng đợi ưu tiên theo nhãn, tránh nghẽn', tone: 'network' },
        { t: 'Kiểm soát tốc độ', s: 'policing: bỏ gói vượt. Shaping: làm trễ gói vượt', tone: 'alert' },
      ],
    },
  },
  'aci-epg': {
    alt: 'Mô hình chính sách của ACI: các EPG trong một tenant nói chuyện với nhau qua contract',
    caption: 'ACI nhóm máy chủ vào EPG và cho phép giao tiếp giữa các EPG bằng contract; mặc định hai EPG không nói chuyện với nhau cho tới khi có contract. Đây là mô hình "danh sách trắng" thay cho ACL gắn vào từng cổng. Tên EPG trong hình là ví dụ.',
    spec: {
      kind: 'graph', w: 860, h: 230,
      groups: [{ x: 20, y: 14, w: 820, h: 196, t: 'Tenant (ví dụ: một khách hàng hoặc một hệ thống)', tone: 'primary' }],
      nodes: [
        { id: 'w', x: 150, y: 120, w: 170, h: 56, t: 'EPG Web', s: 'các máy chủ web', tone: 'network' },
        { id: 'a', x: 430, y: 120, w: 170, h: 56, t: 'EPG App', s: 'các máy chủ ứng dụng', tone: 'power' },
        { id: 'd', x: 710, y: 120, w: 170, h: 56, t: 'EPG DB', s: 'các máy chủ cơ sở dữ liệu', tone: 'cooling' },
      ],
      edges: [
        { a: 'w', b: 'a', tone: 'ok', arrow: 'both', label: 'contract' },
        { a: 'a', b: 'd', tone: 'ok', arrow: 'both', label: 'contract' },
      ],
      notes: [{ x: 430, y: 200, t: 'Web và DB không có contract: không giao tiếp trực tiếp', align: 'middle', tone: 'alert' }],
    },
  },

  'ipv6-anatomy': {
    alt: 'Cấu trúc một địa chỉ IPv6 /64: tiền tố định tuyến, subnet ID, interface ID',
    caption: 'Địa chỉ IPv6 dài 128 bit. Cách chia thông dụng cho mạng cuối: 48 bit đầu do nhà cung cấp cấp, 16 bit để mình chia mạng con (được 65.536 mạng /64), 64 bit sau nhận dạng giao diện. Mạng con LAN gần như luôn là /64.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: '48 bit đầu', s: 'tiền tố định tuyến toàn cầu, do nhà cung cấp cấp', tone: 'network' },
        { t: '16 bit tiếp', s: 'subnet ID: tự chia các mạng con', tone: 'power' },
        { t: '64 bit cuối', s: 'interface ID: nhận dạng giao diện trong mạng con (SLAAC, DHCPv6 hoặc đặt tay)', tone: 'ok' },
      ],
    },
  },
  'wlan-arch': {
    alt: 'Ba kiểu kiến trúc mạng không dây: tự quản, tập trung, quản lý từ đám mây',
    caption: 'Khác nhau ở chỗ cấu hình và điều khiển nằm đâu. Với mạng lớn, kiểu tập trung hoặc đám mây giúp cấu hình một lần cho mọi AP; đổi lại AP phụ thuộc vào bộ điều khiển hoặc đường ra đám mây để quản lý.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'Tự quản', s: 'autonomous', tone: 'neutral', rows: [{ k: 'Cấu hình', v: 'Từng AP được cấu hình riêng' }, { k: 'Hợp với', v: 'Mạng nhỏ, ít AP' }] },
        { t: 'Tập trung', s: 'lightweight AP với WLC', tone: 'network', rows: [{ k: 'Cấu hình', v: 'Bộ điều khiển (WLC) cấu hình và quản lý mọi AP' }, { k: 'Hợp với', v: 'Tòa nhà hoặc campus nhiều AP' }] },
        { t: 'Từ đám mây', s: 'cloud-based', tone: 'cooling', rows: [{ k: 'Cấu hình', v: 'Quản lý qua bảng điều khiển trên đám mây' }, { k: 'Hợp với', v: 'Nhiều chi nhánh nhỏ, ít nhân sự mạng' }] },
      ],
    },
  },
  'dual-terms': {
    alt: 'Bốn thuật ngữ của thuật toán DUAL trong EIGRP',
    caption: 'Điều kiện khả thi (RD của láng giềng nhỏ hơn FD của successor) bảo đảm đường dự phòng không đi vòng ngược lại qua chính mình, nên chuyển sang ngay không cần tính lại. Đây là lý do EIGRP hội tụ rất nhanh khi có feasible successor.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'Feasible Distance (FD)', tone: 'primary', rows: [{ k: 'Nghĩa', v: 'Thước đo tốt nhất từ router này đến đích' }] },
        { t: 'Reported Distance (RD)', tone: 'neutral', rows: [{ k: 'Nghĩa', v: 'Thước đo láng giềng báo cho router này: khoảng cách từ láng giềng đến đích' }] },
        { t: 'Successor', tone: 'ok', rows: [{ k: 'Nghĩa', v: 'Láng giềng trên đường tốt nhất, được đưa vào bảng định tuyến' }] },
        { t: 'Feasible Successor', tone: 'cooling', rows: [{ k: 'Nghĩa', v: 'Láng giềng dự phòng có RD nhỏ hơn FD của successor; thay thế được ngay' }] },
      ],
    },
  },
  'multicast-flow': {
    alt: 'Luồng multicast: nguồn gửi một lần, mạng nhân bản tới các máy đã đăng ký',
    caption: 'Nguồn chỉ gửi một luồng; router dựng cây phân phối bằng PIM và nhân bản tại các điểm rẽ nhánh. Máy thu xin nhận luồng bằng IGMP, và IGMP snooping giúp switch chỉ chuyển luồng tới cổng có máy đã đăng ký thay vì tràn ra mọi cổng.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Nguồn', s: 'gửi một luồng tới địa chỉ nhóm', tone: 'primary' },
        { t: 'Router (PIM)', s: 'dựng cây phân phối, nhân bản tại điểm rẽ', tone: 'network' },
        { t: 'Switch (IGMP snooping)', s: 'chỉ chuyển tới cổng có máy đã đăng ký', tone: 'cooling' },
        { t: 'Máy thu', s: 'xin tham gia nhóm bằng IGMP', tone: 'ok' },
      ],
    },
  },
  'gre-ipsec-stack': {
    alt: 'Thứ tự đóng gói của GRE over IPsec',
    caption: 'GRE tạo đường hầm và chở được định tuyến động nhưng không mã hóa; IPsec mã hóa nhưng chỉ chở gói IP đơn hướng. Kết hợp (GRE over IPsec) cho đường hầm vừa chạy được OSPF hoặc BGP vừa được mã hóa. Hình minh họa chế độ vận chuyển (transport); chế độ đường hầm (tunnel) thêm một tiêu đề IP ngoài.',
    spec: {
      kind: 'stack',
      side: 'ngoài cùng ở trên',
      layers: [
        { t: 'Tiêu đề IP của đường hầm', s: 'địa chỉ hai đầu đường hầm, đi qua Internet', tone: 'neutral' },
        { t: 'ESP (IPsec)', s: 'mã hóa và xác thực mọi thứ phía trong', tone: 'alert' },
        { t: 'GRE', s: 'đóng gói gói gốc, cho phép chở định tuyến động và multicast', tone: 'power' },
        { t: 'Gói IP gốc và dữ liệu', s: 'lưu lượng thật giữa hai mạng', tone: 'ok' },
      ],
    },
  },
  'syslog-levels': {
    alt: 'Tám mức nghiêm trọng của syslog từ 0 đến 7',
    caption: 'Số càng nhỏ càng nghiêm trọng. Khi cấu hình "ghi nhật ký tới mức 4" tức là nhận mức 0 đến 4. Lọc theo mức giúp NOC chỉ nhận cảnh báo đáng chú ý, tránh mệt mỏi vì cảnh báo.',
    spec: {
      kind: 'stack',
      side: 'nghiêm trọng nhất ở trên',
      layers: [
        { t: '0 Emergency', s: 'hệ thống không dùng được', tone: 'alert' },
        { t: '1 Alert', s: 'cần hành động ngay', tone: 'alert' },
        { t: '2 Critical', s: 'tình trạng nghiêm trọng', tone: 'alert' },
        { t: '3 Error', s: 'lỗi', tone: 'power' },
        { t: '4 Warning', s: 'cảnh báo', tone: 'power' },
        { t: '5 Notice', s: 'bình thường nhưng đáng chú ý', tone: 'cooling' },
        { t: '6 Informational', s: 'thông tin', tone: 'cooling' },
        { t: '7 Debug', s: 'gỡ lỗi, rất nhiều chi tiết, dùng có thời hạn', tone: 'neutral' },
      ],
    },
  },
  'automation-flow': {
    alt: 'Chuỗi tự động hóa cấu hình mạng: dữ liệu và mẫu sinh cấu hình, đẩy xuống thiết bị, kiểm tra, lưu vào Git',
    caption: 'Tách dữ liệu (thay đổi theo thiết bị) khỏi mẫu (cấu trúc giống nhau) để sinh cấu hình nhất quán. Luôn thử trên thiết bị kiểm thử hoặc một thiết bị trước, kiểm tra sau khi đẩy, và lưu mọi thay đổi vào Git để biết ai đổi gì và quay lại được.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Dữ liệu', s: 'YAML hoặc JSON: tên, địa chỉ, VLAN theo từng thiết bị', tone: 'primary' },
        { t: 'Mẫu', s: 'Jinja2: cấu trúc cấu hình dùng chung', tone: 'power' },
        { t: 'Đẩy xuống', s: 'Python với netmiko, NETCONF hoặc Ansible', tone: 'network' },
        { t: 'Kiểm tra', s: 'đọc lại trạng thái, so với dự kiến', tone: 'ok' },
        { t: 'Lưu vào Git', s: 'lịch sử thay đổi, quay lại được', tone: 'cooling' },
      ],
    },
  },
  'ucs-stateless': {
    alt: 'Máy chủ không trạng thái: hồ sơ dịch vụ mang danh tính và gắn được sang máy khác',
    caption: 'Danh tính của máy chủ (MAC, WWN, UUID, cấu hình BIOS, thứ tự khởi động) nằm trong hồ sơ dịch vụ, không nằm trong phần cứng. Khi lưỡi máy hỏng, gắn hồ sơ sang lưỡi dự phòng là máy "sống lại" với cùng danh tính, không phải sửa cấu hình mạng hay lưu trữ.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Hồ sơ dịch vụ', s: 'service profile: MAC, WWN, UUID, BIOS, thứ tự khởi động', tone: 'primary' },
        { t: 'Gắn vào máy chủ', s: 'một lưỡi hoặc máy chủ rack bất kỳ còn rảnh', tone: 'ok' },
        { t: 'Máy chủ hỏng', s: 'phần cứng chết, hồ sơ vẫn còn', tone: 'alert' },
        { t: 'Gắn sang máy khác', s: 'cùng danh tính, mạng và lưu trữ không phải đổi', tone: 'cooling' },
      ],
    },
  },
  'scope-ladder': {
    alt: 'Xác định phạm vi sự cố mạng: một máy, một VLAN, một rack, một phòng, cả cơ sở',
    caption: 'Phạm vi cho biết nên nghi cái gì trước: càng nhiều thứ hỏng cùng lúc thì càng nên nghi thứ chung ở phía trên chúng. Hỏi "hỏng cùng chung điểm nào" trước khi thay bất cứ thứ gì.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Một máy chủ', s: 'nghi cổng, cáp, card mạng, cấu hình máy' },
        { t: 'Một VLAN', s: 'nghi VLAN, trunk, gateway, DHCP' },
        { t: 'Cả một rack', s: 'nghi switch ToR, nguồn rack, uplink của rack' },
        { t: 'Một phòng', s: 'nghi spine, nguồn điện hoặc làm mát của phòng' },
        { t: 'Cả cơ sở', s: 'nghi router biên, nhà mạng, nguồn điện tổng' },
      ],
    },
  },
  'raci': {
    alt: 'Bốn vai trong ma trận RACI',
    caption: 'Mỗi việc có đúng một người Accountable (chịu trách nhiệm cuối) và có thể có nhiều người Responsible (làm). Ma trận rõ giúp tránh hai tình huống hay gặp: không ai làm vì ai cũng nghĩ người khác làm, hoặc ai cũng quyết nên không ai chịu trách nhiệm.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'R: Responsible', tone: 'ok', rows: [{ k: 'Là ai', v: 'Người trực tiếp làm việc' }] },
        { t: 'A: Accountable', tone: 'alert', rows: [{ k: 'Là ai', v: 'Người chịu trách nhiệm cuối cùng, duyệt kết quả; mỗi việc chỉ một người' }] },
        { t: 'C: Consulted', tone: 'cooling', rows: [{ k: 'Là ai', v: 'Người được hỏi ý kiến trước khi làm (hai chiều)' }] },
        { t: 'I: Informed', tone: 'neutral', rows: [{ k: 'Là ai', v: 'Người được báo kết quả (một chiều)' }] },
      ],
    },
  },
  'env-metrics': {
    alt: 'Bốn chỉ số môi trường của data center: PUE, WUE, CUE, ERF',
    caption: 'Bốn chỉ số cùng lấy điện IT làm mẫu số (trừ ERF) nên so được theo thời gian. PUE đo hiệu quả điện, WUE đo nước, CUE đo carbon, ERF đo phần năng lượng được tái sử dụng. Chỉ số chỉ có nghĩa khi ghi rõ cách đo và khoảng thời gian.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'PUE', s: 'hiệu quả sử dụng điện', tone: 'power', rows: [{ k: 'Tính', v: 'Tổng điện cơ sở chia điện IT' }, { k: 'Đơn vị', v: 'Không có; càng gần 1 càng tốt' }] },
        { t: 'WUE', s: 'hiệu quả sử dụng nước', tone: 'cooling', rows: [{ k: 'Tính', v: 'Nước dùng chia điện IT' }, { k: 'Đơn vị', v: 'Lít trên kWh' }] },
        { t: 'CUE', s: 'hiệu quả carbon', tone: 'neutral', rows: [{ k: 'Tính', v: 'Carbon thải ra chia điện IT' }, { k: 'Đơn vị', v: 'kg CO2 trên kWh' }] },
        { t: 'ERF', s: 'tái sử dụng năng lượng', tone: 'ok', rows: [{ k: 'Tính', v: 'Tỷ lệ năng lượng được tái sử dụng, ví dụ nhiệt thải' }, { k: 'Đơn vị', v: 'Phần trăm' }] },
      ],
    },
  },
};
