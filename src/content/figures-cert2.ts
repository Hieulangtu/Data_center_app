import type { Figure } from './figures.ts';

/* Sơ đồ cho mô-đun m11 CERT thực chiến. */
export const FIGURES_CERT2: Record<string, Figure> = {
  'tool-chain': {
    alt: 'Dây chuyền công cụ từ thu thập, phân tích tới hồ sơ và chia sẻ',
    caption: 'Ba dòng bằng chứng gặp nhau ở dòng thời gian chung. Hồ sơ và chỉ dấu đi tiếp sang đội khác.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Máy', tone: 'primary', nodes: [{ t: 'Velociraptor, EDR', s: 'hỏi, thu gói' }, { t: 'Hayabusa, Volatility', s: 'nhật ký, bộ nhớ' }, { t: 'Timesketch', s: 'dòng thời gian', tone: 'power' }] },
      { label: 'Mạng', tone: 'network', nodes: [{ t: 'TAP, NetFlow', s: 'nghe thụ động' }, { t: 'Zeek, Suricata', s: 'kết nối, cảnh báo' }, { t: 'Timesketch', s: 'dòng thời gian', tone: 'power' }] },
      { label: 'Kết quả', tone: 'ok', nodes: [{ t: 'DFIR-IRIS', s: 'hồ sơ, việc' }, { t: 'MISP', s: 'chỉ dấu, TLP' }, { t: 'Luật Sigma, YARA', s: 'quay lại SIEM' }] },
    ] },
  },
  'jump-bag': {
    alt: 'Năm nhóm đồ trong túi ứng cứu',
    caption: 'Kiểm túi mỗi quý: pin, dung lượng ổ trống, phiên bản công cụ, số tem niêm phong còn lại.',
    spec: { kind: 'hub', center: { t: 'Túi ứng cứu', s: 'luôn sẵn sàng', tone: 'primary' }, around: [{ t: 'Đọc', s: 'write blocker, đầu chuyển NVMe' }, { t: 'Chứa', s: 'ổ đã xóa sạch, mã hóa', tone: 'cooling' }, { t: 'Nối', s: 'dây console, TAP, cáp', tone: 'network' }, { t: 'Giữ', s: 'túi chống tĩnh điện, tem số', tone: 'power' }, { t: 'Ghi', s: 'máy ảnh, biên bản giấy', tone: 'ok' }] },
  },
  'sensor-place': {
    alt: 'Ba vị trí đặt cảm biến mạng: biên Internet, ranh giới mạng quản lý, trước mạng BMS',
    caption: 'Ba điểm nghe cho ba câu hỏi: có gì ra ngoài, ai chạm mạng quản lý, ai ra lệnh cho thiết bị.',
    spec: { kind: 'graph', w: 720, h: 330, nodes: [
      { id: 'net', x: 90, y: 60, w: 130, t: 'Internet' }, { id: 'core', x: 360, y: 60, w: 150, t: 'Lõi mạng', tone: 'network' }, { id: 'ten', x: 630, y: 60, w: 140, t: 'Mạng khách' },
      { id: 'oob', x: 250, y: 200, w: 170, t: 'Mạng quản lý', s: 'BMC, switch', tone: 'power' }, { id: 'bms', x: 520, y: 200, w: 170, t: 'Mạng BMS', s: 'chiller, CRAH', tone: 'cooling' },
      { id: 'z', x: 360, y: 295, w: 220, t: 'Cảm biến', s: 'Zeek, Suricata', tone: 'ok' },
    ], edges: [{ a: 'net', b: 'core', label: 'điểm 1' }, { a: 'core', b: 'ten' }, { a: 'core', b: 'oob', label: 'điểm 2' }, { a: 'core', b: 'bms', label: 'điểm 3' }, { a: 'oob', b: 'z', dash: true }, { a: 'bms', b: 'z', dash: true }] },
  },
  'collect-order': {
    alt: 'Thứ tự thu thập từ bộ nhớ tới ổ đĩa',
    caption: 'Đi từ thứ mất trong vài giây tới thứ còn lại nhiều tháng.',
    spec: { kind: 'flow', nodes: [{ t: 'Bộ nhớ', s: 'mất khi tắt máy', tone: 'alert' }, { t: 'Kết nối, tiến trình', s: 'đổi từng giây', tone: 'alert' }, { t: 'Nhật ký', s: 'bị ghi đè', tone: 'power' }, { t: 'Gói hiện vật', s: 'registry, $MFT', tone: 'primary' }, { t: 'Cả ổ đĩa', s: 'vài máy then chốt' }] },
  },
  'exec-evidence': {
    alt: 'So sánh hiện vật chứng minh đã chạy và hiện vật chỉ chứng minh có mặt',
    caption: 'Chọn đúng động từ trong báo cáo: "đã chạy" hay "từng có mặt".',
    spec: { kind: 'compare', cols: [
      { t: 'Đã chạy', s: 'bằng chứng mạnh', tone: 'ok', rows: [{ k: 'Nhật ký', v: 'Sysmon 1, Security 4688' }, { k: 'Trên đĩa', v: 'Prefetch (máy trạm)' }, { k: 'Registry', v: 'BAM, UserAssist' }] },
      { t: 'Từng có mặt', s: 'cần thêm nguồn', tone: 'power', rows: [{ k: 'Registry', v: 'ShimCache' }, { k: 'Trên đĩa', v: 'Amcache, $MFT' }, { k: 'Viết là', v: 'tệp tồn tại, SHA-1 là...' }] },
    ] },
  },
  'memory-steps': {
    alt: 'Sáu bước phân tích bộ nhớ',
    caption: 'Mỗi bước thu hẹp: từ trăm tiến trình xuống một, rồi từ một máy mở ra toàn hệ thống.',
    spec: { kind: 'steps', steps: [{ t: 'Cây tiến trình', s: 'pstree' }, { t: 'Tiến trình ẩn', s: 'psscan so pstree' }, { t: 'Dòng lệnh, mạng', s: 'cmdline, netscan' }, { t: 'Mã chèn', s: 'malware.malfind' }, { t: 'Lấy mẫu', s: 'dumpfiles, YARA' }, { t: 'Săn rộng', s: 'hỏi mọi máy' }] },
  },
  'beacon-pattern': {
    alt: 'So sánh nhịp kết nối của người dùng và của beacon',
    caption: 'Người dùng thì lộn xộn. Máy gọi về thì đều, và kích thước gần như không đổi.',
    spec: { kind: 'compare', cols: [
      { t: 'Người lướt web', tone: 'cooling', rows: [{ k: 'Khoảng cách', v: '2 giây, 40 giây, 11 phút' }, { k: 'Kích thước', v: '4 KB tới 9 MB' }, { k: 'Đích', v: 'hàng chục, nhiều máy cùng tới' }, { k: 'Ban đêm', v: 'im lặng' }] },
      { t: 'Beacon', tone: 'alert', rows: [{ k: 'Khoảng cách', v: '300 giây, lệch vài giây' }, { k: 'Kích thước', v: '1,18 KB, 1,19 KB, 1,18 KB' }, { k: 'Đích', v: 'một, chỉ máy này tới' }, { k: 'Ban đêm', v: 'vẫn đều' }] },
    ] },
  },
  'webshell-chain': {
    alt: 'Chuỗi web shell từ tải tệp tới chạy lệnh và các điểm chặn',
    caption: 'Chặn được ở bất kỳ mắt xích nào là vụ này không thành. Hàng dưới là cách chặn tương ứng.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Tấn công', tone: 'alert', nodes: [{ t: 'Tải tệp .php' }, { t: 'Gọi tệp qua web' }, { t: 'php-fpm sinh sh' }, { t: 'Gọi ra Internet' }] },
      { label: 'Chặn', tone: 'ok', nodes: [{ t: 'Kiểm tra loại tệp' }, { t: 'Cấm chạy trong uploads' }, { t: 'Luật phát hiện' }, { t: 'Chặn đường ra' }] },
    ] },
  },
  'token-theft': {
    alt: 'Trang giả đứng giữa chuyển tiếp mật khẩu và MFA, giữ lại token rồi dùng ở nơi khác',
    caption: 'Người dùng làm đúng mọi bước MFA. Thứ bị lấy là kết quả của MFA: token.',
    spec: { kind: 'flow', nodes: [{ t: 'Người dùng', s: 'bấm liên kết' }, { t: 'Trang đứng giữa', s: 'chuyển tiếp mật khẩu, MFA', tone: 'alert' }, { t: 'Trang đăng nhập thật', s: 'cấp token', tone: 'primary' }, { t: 'Token bị giữ lại', tone: 'alert' }, { t: 'Vào từ IP khác', s: 'không hỏi MFA', tone: 'alert' }] },
  },
  'infra-evidence': {
    alt: 'Nguồn bằng chứng quanh một thiết bị hạ tầng',
    caption: 'Thiết bị không nói nhiều về chính nó, nên hỏi những thứ đứng quanh nó.',
    spec: { kind: 'hub', center: { t: 'Thiết bị không có EDR', s: 'BMC, PLC, switch, VPN', tone: 'alert' }, around: [{ t: 'Nhật ký riêng', s: 'Redfish, syslog', tone: 'primary' }, { t: 'Mạng', s: 'Zeek, ARP, MAC', tone: 'network' }, { t: 'Cấu hình', s: 'so với bản lưu', tone: 'power' }, { t: 'Vật lý', s: 'thẻ, camera', tone: 'cooling' }, { t: 'Phiếu thay đổi', s: 'có ai được phép?', tone: 'ok' }] },
  },
  'confidence': {
    alt: 'Ba tầng từ điều thấy tới điều suy ra và giả thuyết',
    caption: 'Báo cáo được phép có cả ba tầng, miễn là người đọc biết câu nào thuộc tầng nào.',
    spec: { kind: 'stack', side: 'chắc hơn khi đi xuống', layers: [{ t: 'Giả thuyết', s: 'phù hợp, chưa kiểm tra', tone: 'power' }, { t: 'Suy ra', s: 'từ nhiều dữ kiện, có độ tin cậy', tone: 'primary' }, { t: 'Thấy', s: 'có dòng nhật ký, mã băm', tone: 'ok' }] },
  },
  'evict-sequence': {
    alt: 'Trình tự giành lại miền Active Directory',
    caption: 'Thứ tự quan trọng hơn tốc độ. Nối một máy bẩn vào miền sạch là phải làm lại từ đầu.',
    spec: { kind: 'timeline', items: [{ when: 'Bước 1', t: 'Dựng vùng sạch', s: 'mạng riêng, máy quản trị mới cài', tone: 'primary' }, { when: 'Bước 2', t: 'Khôi phục một domain controller', s: 'từ trước lần xâm nhập đầu', tone: 'primary' }, { when: 'Bước 3', t: 'Dọn quyền lạ', s: 'nhóm, GPO, quyền nhân bản, AD CS', tone: 'power' }, { when: 'Bước 4', t: 'krbtgt lần một', s: 'đợi nhân bản và ít nhất 10 giờ', tone: 'alert' }, { when: 'Bước 5', t: 'krbtgt lần hai', s: 'vé giả cũ hết hiệu lực', tone: 'alert' }, { when: 'Bước 6', t: 'Đổi mọi bí mật, đưa máy mới vào', s: 'dịch vụ, ESXi, BMC, mạng', tone: 'ok' }] },
  },
  'edge-flow': {
    alt: 'Hai dòng việc song song: vá và điều tra thiết bị biên',
    caption: 'Chỉ làm dòng trên là đóng cửa khi trộm còn trong nhà.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Vá', tone: 'primary', nodes: [{ t: 'Kiểm kê' }, { t: 'Giảm thiểu tạm' }, { t: 'Vá theo cặp' }, { t: 'Kiểm tra lại' }] },
      { label: 'Điều tra', tone: 'alert', nodes: [{ t: 'Xuất nhật ký', s: 'trước khi vá' }, { t: 'Săn lùi về trước' }, { t: 'Có dấu hiệu?', tone: 'power' }, { t: 'Dựng lại', s: 'đổi mọi bí mật' }] },
    ] },
  },
  'money-first': {
    alt: 'Dòng tiền chạy trước dòng kỹ thuật trong giờ đầu',
    caption: 'Hai dòng bắt đầu cùng lúc, hai người khác nhau. Cuộc gọi ngân hàng không đợi điều tra.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Tiền', tone: 'power', nodes: [{ t: 'Gọi ngân hàng', s: 'phút đầu tiên', tone: 'alert' }, { t: 'Công văn tra soát' }, { t: 'Trình báo công an' }] },
      { label: 'Kỹ thuật', tone: 'primary', nodes: [{ t: 'Xuất bằng chứng' }, { t: 'Khóa, thu hồi phiên' }, { t: 'Gỡ cửa quay lại' }] },
    ] },
  },
  'ddos-layers': {
    alt: 'Ba tầng DDoS và nơi chặn',
    caption: 'Chặn đúng nơi nghẽn. Lọc ở máy chủ không cứu được đường truyền đã đầy.',
    spec: { kind: 'compare', cols: [
      { t: 'Băng thông', s: 'Gbps', tone: 'alert', rows: [{ k: 'Nghẽn ở', v: 'đường tới nhà mạng' }, { k: 'Ví dụ', v: 'phản xạ DNS, NTP' }, { k: 'Chặn ở', v: 'nhà mạng, trung tâm lọc' }] },
      { t: 'Giao thức', s: 'Mpps', tone: 'power', rows: [{ k: 'Nghẽn ở', v: 'bảng trạng thái, CPU router' }, { k: 'Ví dụ', v: 'SYN flood' }, { k: 'Chặn ở', v: 'router, thiết bị chuyên dụng' }] },
      { t: 'Ứng dụng', s: 'yêu cầu/giây', tone: 'primary', rows: [{ k: 'Nghẽn ở', v: 'máy chủ web, cơ sở dữ liệu' }, { k: 'Ví dụ', v: 'GET trang tìm kiếm' }, { k: 'Chặn ở', v: 'WAF, CDN' }] },
    ] },
  },
  'dc-parallel': {
    alt: 'Cơ điện giữ dịch vụ trong khi an ninh cô lập',
    caption: 'Người tại chỗ có mặt trước, mạng bị ngắt sau.',
    spec: { kind: 'flow', nodes: [{ t: 'Gọi cơ điện', tone: 'alert' }, { t: 'Người tới thiết bị', s: 'chiller, UPS, CRAH', tone: 'cooling' }, { t: 'Điều khiển tại chỗ', s: 'chụp giá trị cũ', tone: 'cooling' }, { t: 'Ngắt đường vào BMS', tone: 'primary' }, { t: 'So với bản lưu', s: 'giá trị đặt, chương trình' }, { t: 'Mở lại từng cái', tone: 'ok' }] },
  },
  'four-docs': {
    alt: 'Bốn loại văn bản cho bốn người đọc',
    caption: 'Cùng một vụ, bốn độ dài, bốn giọng viết.',
    spec: { kind: 'compare', cols: [
      { t: 'Sitrep', tone: 'power', rows: [{ k: 'Cho', v: 'đội ứng phó' }, { k: 'Dài', v: 'dưới 120 từ' }, { k: 'Nhịp', v: '30-60 phút' }] },
      { t: 'Lãnh đạo', tone: 'alert', rows: [{ k: 'Cho', v: 'người ra quyết định' }, { k: 'Dài', v: 'một trang' }, { k: 'Nhịp', v: 'mỗi mốc lớn' }] },
      { t: 'Kỹ thuật', tone: 'primary', rows: [{ k: 'Cho', v: 'đội khác, kiểm toán' }, { k: 'Dài', v: 'đủ để làm lại' }, { k: 'Nhịp', v: 'khi khép vụ' }] },
      { t: 'Chỉ dấu', tone: 'ok', rows: [{ k: 'Cho', v: 'cộng đồng, CERT khác' }, { k: 'Dài', v: 'bảng có ngữ cảnh' }, { k: 'Nhịp', v: 'sớm nhất có thể' }] },
    ] },
  },
};
