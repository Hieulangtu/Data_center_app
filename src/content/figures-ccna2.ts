import type { Figure } from './figures.ts';

/* Sơ đồ cho các bài CCNA 2.0 (module3e.ts). */
export const FIGURES_CCNA2: Record<string, Figure> = {
  'edge-ports': {
    alt: 'Ba kiểu cổng: access một VLAN cho máy tính, access kèm voice VLAN cho điện thoại, trunk cho máy chủ ảo hóa',
    caption: 'Khác nhau ở số VLAN và ở việc khung có gắn thẻ hay không.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Access', tone: 'network', nodes: [{ t: 'Máy tính, máy in, camera' }, { t: 'Một VLAN', s: 'khung không gắn thẻ' }] },
      { label: 'Access và voice', tone: 'power', nodes: [{ t: 'Điện thoại và máy tính' }, { t: 'Hai VLAN', s: 'thoại có thẻ, máy tính không' }] },
      { label: 'Trunk', tone: 'primary', nodes: [{ t: 'Máy chủ ảo hóa, AP tại chỗ' }, { t: 'Nhiều VLAN', s: 'khung gắn thẻ 802.1Q' }] },
    ] },
  },
  'ospfv3-topo': {
    alt: 'R1 và R2 nối nhau, mỗi bên có một mạng LAN. Hello OSPFv3 đi giữa hai địa chỉ fe80::1 và fe80::2',
    caption: 'Địa chỉ global dùng cho dữ liệu, địa chỉ fe80 dùng cho láng giềng. R1 học mạng của R2 với next hop fe80::2.',
    spec: { kind: 'graph', w: 720, h: 230, nodes: [
      { id: 'l1', x: 85, y: 110, w: 140, h: 56, t: 'LAN của R1', s: '2001:db8:10::/64', tone: 'neutral' },
      { id: 'r1', x: 265, y: 110, w: 120, h: 56, t: 'R1', s: 'ID 1.1.1.1', tone: 'network' },
      { id: 'r2', x: 455, y: 110, w: 120, h: 56, t: 'R2', s: 'ID 2.2.2.2', tone: 'network' },
      { id: 'l2', x: 635, y: 110, w: 140, h: 56, t: 'LAN của R2', s: '2001:db8:20::/64', tone: 'neutral' },
    ], edges: [{ a: 'l1', b: 'r1' }, { a: 'r1', b: 'r2', arrow: 'both', tone: 'ok' }, { a: 'r2', b: 'l2' }],
    groups: [{ x: 190, y: 20, w: 340, h: 190, t: 'Vùng 0', tone: 'primary' }],
    notes: [{ x: 360, y: 72, t: 'Hello tới ff02::5', tone: 'ok' }, { x: 265, y: 166, t: 'fe80::1' }, { x: 455, y: 166, t: 'fe80::2' }, { x: 360, y: 192, t: '2001:db8:12::/64' }] },
  },
  'l2-guards': {
    alt: 'Năm lớp bảo vệ trên cổng switch và trò giả mạo mà mỗi lớp chặn',
    caption: 'Đọc từ trái sang: kẻ xấu làm gì, switch chặn bằng gì, dựa vào đâu để biết là giả.',
    spec: { kind: 'lanes', lanes: [
      { label: 'DHCP', tone: 'network', nodes: [{ t: 'Máy chủ DHCP giả' }, { t: 'DHCP snooping', tone: 'ok' }, { t: 'Cổng trust', s: 'chỉ uplink được trả lời DHCP' }] },
      { label: 'ARP', tone: 'network', nodes: [{ t: 'ARP giả', s: 'nhận mình là gateway' }, { t: 'DAI', tone: 'ok' }, { t: 'Bảng của snooping', s: 'IP, MAC, cổng' }] },
      { label: 'IPv6', tone: 'network', nodes: [{ t: 'Router giả', s: 'phát RA' }, { t: 'RA guard', tone: 'ok' }, { t: 'Vai trò của cổng', s: 'host hoặc router' }] },
      { label: 'MAC', tone: 'network', nodes: [{ t: 'Máy lạ, tràn bảng MAC' }, { t: 'Port security', tone: 'ok' }, { t: 'Số MAC cho phép' }] },
      { label: 'Bão', tone: 'network', nodes: [{ t: 'Vòng lặp, card hỏng' }, { t: 'Storm control', tone: 'ok' }, { t: 'Ngưỡng lưu lượng' }] },
    ] },
  },
  'ra-rogue': {
    alt: 'Router thật và một máy tính cùng phát RA vào VLAN. Switch có RA guard chặn RA từ cổng của máy tính',
    caption: 'Cùng một loại gói RA, khác cổng vào. Switch cho gói từ cổng router đi qua và bỏ gói từ cổng máy trạm.',
    spec: { kind: 'graph', w: 700, h: 260, nodes: [
      { id: 'r', x: 110, y: 60, w: 150, h: 54, t: 'Router thật', s: 'cổng vai trò router', tone: 'ok' },
      { id: 'x', x: 110, y: 200, w: 150, h: 54, t: 'Máy phát RA', s: 'cổng vai trò host', tone: 'alert' },
      { id: 's', x: 380, y: 130, w: 150, h: 58, t: 'Switch', s: 'RA guard', tone: 'network' },
      { id: 'a', x: 610, y: 60, w: 130, h: 48, t: 'Máy trạm 1' }, { id: 'b', x: 610, y: 200, w: 130, h: 48, t: 'Máy trạm 2' },
    ], edges: [{ a: 'r', b: 's', arrow: 'end', tone: 'ok', label: 'RA' }, { a: 'x', b: 's', tone: 'alert', bad: true, label: 'RA giả' }, { a: 's', b: 'a', arrow: 'end', tone: 'ok' }, { a: 's', b: 'b', arrow: 'end', tone: 'ok' }] },
  },
  'dns-answers': {
    alt: 'Năm kiểu trả lời DNS và ý nghĩa: NOERROR có dữ liệu, NOERROR rỗng, NXDOMAIN, SERVFAIL, hết giờ',
    caption: 'NXDOMAIN và NOERROR rỗng hay bị đọc nhầm: cái đầu là tên không tồn tại, cái sau là tên có thật nhưng không có loại bản ghi bạn hỏi.',
    spec: { kind: 'lanes', lanes: [
      { label: 'NOERROR, có dữ liệu', tone: 'ok', nodes: [{ t: 'Có câu trả lời' }, { t: 'Kiểm tra giá trị', s: 'IP này có đúng máy không?' }] },
      { label: 'NOERROR, rỗng', tone: 'power', nodes: [{ t: 'Tên có, loại này không có' }, { t: 'Hỏi loại khác', s: 'ví dụ có A, không có AAAA' }] },
      { label: 'NXDOMAIN', tone: 'alert', nodes: [{ t: 'Tên không tồn tại' }, { t: 'Gõ sai, thiếu bản ghi', s: 'hoặc hỏi nhầm vùng' }] },
      { label: 'SERVFAIL', tone: 'alert', nodes: [{ t: 'Máy chủ không hỏi được' }, { t: 'Xem NS, DNSSEC', s: 'và máy chủ có thẩm quyền' }] },
      { label: 'Hết giờ', tone: 'neutral', nodes: [{ t: 'Không ai trả lời' }, { t: 'Xem đường mạng', s: 'UDP và TCP cổng 53' }] },
    ] },
  },
  'client-ladder': {
    alt: 'Thang sáu bậc: liên kết, địa chỉ IP, gateway, IP bên ngoài, tên miền, ứng dụng',
    caption: 'Leo từ bậc một. Bậc nào gãy thì sửa ở đó, chưa cần nghĩ tới các bậc trên.',
    spec: { kind: 'steps', steps: [
      { t: 'Liên kết', s: 'đèn cổng, sóng Wi-Fi, đúng SSID' }, { t: 'Địa chỉ IP', s: 'đúng mạng, không phải 169.254' }, { t: 'Gateway', s: 'ping cổng mặc định' },
      { t: 'IP bên ngoài', s: 'ping một IP ở xa' }, { t: 'Tên miền', s: 'nslookup' }, { t: 'Ứng dụng', s: 'thử đúng cổng TCP' },
    ] },
  },
  'dhcp-breaks': {
    alt: 'Đường đi của yêu cầu DHCP từ máy khách qua switch, router relay tới máy chủ, kèm lỗi thường gặp ở từng chặng',
    caption: 'Chữ nhỏ trong mỗi ô là chỗ hay gãy ở chặng đó. Gói trả lời đi ngược lại cùng đường, nên cũng có thể gãy ở chiều về.',
    spec: { kind: 'flow', nodes: [
      { t: 'Máy khách', s: 'card tắt, IP đặt tay', tone: 'neutral' }, { t: 'Cổng switch', s: 'sai VLAN, err-disabled', tone: 'network' }, { t: 'Trunk', s: 'thiếu VLAN, thiếu trust', tone: 'network' },
      { t: 'Router relay', s: 'thiếu helper, đặt sai cổng', tone: 'power' }, { t: 'Máy chủ DHCP', s: 'hết địa chỉ, không có pool', tone: 'alert' },
    ] },
  },
  'ios-upgrade': {
    alt: 'Bảy bước nạp phần mềm mới cho thiết bị mạng từ phiếu thay đổi tới theo dõi',
    caption: 'Bốn bước đầu không ảnh hưởng dịch vụ, có thể làm trước ngày hẹn. Chỉ bước khởi động lại mới gây gián đoạn.',
    spec: { kind: 'steps', steps: [
      { t: 'Đọc ghi chú phát hành', s: 'đúng dòng máy, lỗi đã biết' }, { t: 'Sao lưu cấu hình', s: 'ra máy chủ, bằng SCP' }, { t: 'Chép tệp mới', s: 'đủ chỗ trong flash' }, { t: 'So mã băm', s: 'khớp mới đi tiếp' },
      { t: 'Khởi động lại', s: 'trong khung giờ, có console' }, { t: 'Kiểm tra', s: 'phiên bản, cổng, láng giềng' }, { t: 'Giữ bản cũ', s: 'tới khi chạy ổn' },
    ] },
  },
  'ansible-run': {
    alt: 'Ansible đọc inventory và playbook, chạy module, vào thiết bị qua SSH rồi trả về tổng kết',
    caption: 'Thiết bị không cần cài gì thêm. Chỉ cần SSH và một tài khoản.',
    spec: { kind: 'flow', nodes: [
      { t: 'Inventory', s: 'máy nào', tone: 'neutral' }, { t: 'Playbook', s: 'làm gì, thứ tự nào', tone: 'primary' }, { t: 'Module', s: 'ios_command, ios_config', tone: 'primary' }, { t: 'Thiết bị', s: 'qua SSH', tone: 'network' }, { t: 'Tổng kết', s: 'ok, changed, failed', tone: 'ok' },
    ] },
  },
  'agent-loop': {
    alt: 'Vòng lặp của agentic AI: mục tiêu, lập kế hoạch, gọi công cụ, xem kết quả, đề xuất, người duyệt',
    caption: 'Bước "xem kết quả" có thể quay về "lập kế hoạch" nhiều lần. Thay đổi chỉ chạy sau khi có người duyệt.',
    spec: { kind: 'flow', nodes: [
      { t: 'Mục tiêu', s: 'vì sao chi nhánh 7 chậm?', tone: 'neutral' }, { t: 'Lập kế hoạch', s: 'chia thành việc nhỏ', tone: 'primary' }, { t: 'Gọi công cụ', s: 'SNMP, syslog, API', tone: 'network' },
      { t: 'Xem kết quả', s: 'đủ chưa, sai hướng không', tone: 'primary' }, { t: 'Đề xuất', s: 'kèm bằng chứng', tone: 'power' }, { t: 'Người duyệt', s: 'rồi mới thay đổi', tone: 'ok' },
    ], loop: 'chưa đủ dữ kiện thì lập kế hoạch lại' },
  },
  'agent-levels': {
    alt: 'Ba mức tự chủ của AI: tự làm khi chỉ đọc, làm khi được duyệt, chỉ tư vấn cho việc rủi ro cao',
    caption: 'Cách chia để tham khảo. Mỗi công ty tự đặt ranh giới và phải viết ra thành quy định.',
    spec: { kind: 'lanes', lanes: [
      { label: 'AI tự làm', tone: 'ok', nodes: [{ t: 'Việc chỉ đọc hoặc viết nháp', s: 'đọc số liệu, gom cảnh báo, nháp ticket' }] },
      { label: 'AI đề xuất, người duyệt', tone: 'power', nodes: [{ t: 'Thay đổi nhỏ, dễ quay lui', s: 'đổi mô tả cổng, thêm VLAN, mở lại cổng err-disabled' }] },
      { label: 'Người làm, AI tư vấn', tone: 'alert', nodes: [{ t: 'Thay đổi ảnh hưởng nhiều khách', s: 'định tuyến lõi, tường lửa, nâng cấp phần mềm' }] },
    ] },
  },
};
