import type { Figure, GNode, GNote } from './figures.ts';

/* Sơ đồ cho hai bài lắp rack (m5) và mô-đun CERT (m10). Số liệu bám theo chính văn bài. */

/** Trụ rack hai U: tâm lỗ cách mép dưới U lần lượt 6,35 - 22,225 - 38,1 mm. Tỉ lệ 3,2 px mỗi mm. */
const Y = (mm: number) => 320 - mm * 3.2;
const HOLES: GNode[] = [6.35, 22.225, 38.1, 50.8, 66.675, 82.55].map((mm, i) => ({ id: `h${i}`, x: 190, y: Y(mm), w: 26, h: 26, t: '', tone: i % 3 === 1 ? 'neutral' : 'power' }));
const DIMS: GNote[] = [
  { x: 222, y: Y(14.3) + 5, t: '15,9 mm', align: 'start' }, { x: 222, y: Y(30.2) + 5, t: '15,9 mm', align: 'start' },
  { x: 322, y: Y(44.45) + 5, t: '12,7 mm: ranh giới U nằm ở đây', align: 'start', tone: 'alert' },
  { x: 222, y: Y(58.7) + 5, t: '15,9 mm', align: 'start' }, { x: 222, y: Y(74.6) + 5, t: '15,9 mm', align: 'start' },
];

export const FIGURES_CERT: Record<string, Figure> = {
  'rack-holes': {
    alt: 'Hai U trên trụ rack, mỗi U ba lỗ, khoảng cách 15,9 - 15,9 - 12,7 mm, ranh giới U ở giữa khoảng hẹp',
    caption: 'Hai U liền nhau, vẽ đúng tỉ lệ. Lỗ vàng là lỗ trên cùng và dưới cùng của mỗi U, nơi thường bắt ốc và ray. Hai lỗ vàng sát nhau ở giữa thuộc về hai U khác nhau.',
    spec: { kind: 'graph', w: 600, h: 350, nodes: HOLES, edges: [], groups: [{ x: 60, y: Y(88.9), w: 250, h: 142, t: 'U2', tone: 'network' }, { x: 60, y: Y(44.45), w: 250, h: 142, t: 'U1', tone: 'cooling' }], notes: DIMS },
  },
  'rack-install-flow': {
    alt: 'Trình tự lắp thiết bị vào rack từ phiếu thay đổi tới đóng hồ sơ',
    caption: 'Bốn bước đầu diễn ra trước khi nhấc máy. Phần lớn sự cố lắp đặt bắt nguồn từ việc bỏ qua chúng.',
    spec: { kind: 'steps', steps: [
      { t: 'Phiếu và công suất', s: 'thay đổi đã duyệt, U trống, kW, tải trọng' }, { t: 'Giữ rack', s: 'cân bằng, chống lật, nối đất' }, { t: 'Gắn ray hoặc ốc lồng', s: 'so độ cao cả bốn trụ' },
      { t: 'Chọn cách nâng', s: 'theo nhãn cân nặng' }, { t: 'Đưa vào và khóa', s: 'ray khóa, lẫy giữ, siết vít' }, { t: 'Đấu cáp A và B', s: 'nguồn, mạng, quản lý' }, { t: 'Rút thử', s: 'từng nguồn, từng đường mạng' }, { t: 'Hồ sơ', s: 'nhãn, DCIM, giám sát' },
    ] },
  },
  'rack-lift': {
    alt: 'Các dải cân nặng 18, 32 và 55 kg và cách nâng thường dùng',
    caption: 'Ngưỡng theo nhãn cảnh báo hay gặp; số người là thực hành phổ biến. Nhãn trên máy và quy định nơi làm việc luôn được ưu tiên.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Dưới 18 kg', tone: 'ok', nodes: [{ t: 'Một người', s: 'switch, máy chủ nhẹ' }] },
      { label: '18-32 kg', tone: 'primary', nodes: [{ t: 'Hai người', s: 'máy chủ 1U, 2U đầy ổ' }] },
      { label: '32-55 kg', tone: 'power', nodes: [{ t: 'Ba người hoặc xe nâng', s: 'máy 4U, tủ đĩa nhỏ' }] },
      { label: 'Từ 55 kg', tone: 'alert', nodes: [{ t: 'Xe nâng, người được huấn luyện', s: 'tủ đĩa đầy, máy GPU, khung blade' }] },
    ] },
  },
  'switch-airflow': {
    alt: 'So sánh switch có quạt đúng chiều và ngược chiều khi quay cổng về lối nóng',
    caption: 'Cùng quay cổng về lối nóng, chỉ khác mã quạt và nguồn. Màu tay cầm của khay quạt thường cho biết chiều gió; tra đúng tài liệu của hãng.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Đúng: thổi ra phía cổng', tone: 'ok', nodes: [{ t: 'Lối lạnh', s: 'khí mát', tone: 'cooling' }, { t: 'Vào phía nguồn' }, { t: 'Qua switch' }, { t: 'Ra phía cổng', s: 'lối nóng', tone: 'alert' }] },
      { label: 'Sai: hút vào phía cổng', tone: 'alert', nodes: [{ t: 'Lối nóng', s: 'khí nóng', tone: 'alert' }, { t: 'Vào phía cổng' }, { t: 'Switch quá nhiệt', tone: 'alert' }, { t: 'Thổi vào lối lạnh', s: 'làm nóng máy khác' }] },
    ] },
  },
  'rack-ab-load': {
    alt: 'Tải mỗi nhánh 40% thì khi mất một nhánh còn 80%, tải mỗi nhánh 60% thì nhánh còn lại lên 120%',
    caption: 'Hai thanh đầu an toàn. Hai thanh sau trông cũng ổn lúc bình thường, nhưng nhánh còn lại sẽ nhảy cầu dao.',
    spec: { kind: 'bars', unit: '%', max: 120, items: [
      { t: 'Kế hoạch tốt: mỗi nhánh lúc thường', v: 40, tone: 'ok' }, { t: 'Kế hoạch tốt: khi mất nhánh kia', v: 80, tone: 'ok' },
      { t: 'Kế hoạch xấu: mỗi nhánh lúc thường', v: 60, tone: 'power' }, { t: 'Kế hoạch xấu: khi mất nhánh kia', v: 120, tone: 'alert' },
    ] },
  },
  'rack-cabling': {
    alt: 'Một máy chủ nối hai nguồn vào PDU A và B, hai cổng mạng vào hai switch, cổng quản lý vào switch riêng',
    caption: 'Năm sợi cáp của một máy chủ, năm đích khác nhau. Hỏng bất kỳ hộp nào ở hàng dưới, máy vẫn chạy và vẫn liên lạc được.',
    spec: { kind: 'graph', w: 660, h: 250, nodes: [
      { id: 's', x: 330, y: 60, w: 210, h: 54, t: 'Máy chủ', s: '2 nguồn, 2 cổng mạng, 1 BMC', tone: 'primary' },
      { id: 'a', x: 70, y: 200, w: 112, h: 46, t: 'PDU A', tone: 'power' }, { id: 'b', x: 200, y: 200, w: 112, h: 46, t: 'PDU B', tone: 'power' },
      { id: 't1', x: 330, y: 200, w: 112, h: 46, t: 'ToR 1', tone: 'network' }, { id: 't2', x: 460, y: 200, w: 112, h: 46, t: 'ToR 2', tone: 'network' }, { id: 'm', x: 590, y: 200, w: 112, h: 46, t: 'Quản lý', s: 'mạng OOB', tone: 'neutral' },
    ], edges: [{ a: 's', b: 'a', tone: 'power' }, { a: 's', b: 'b', tone: 'power', dash: true }, { a: 's', b: 't1', tone: 'network' }, { a: 's', b: 't2', tone: 'network', dash: true }, { a: 's', b: 'm', dash: true }] },
  },

  /* ---------- CERT ---------- */
  'cert-history': {
    alt: 'Mốc lịch sử CERT từ sâu Morris 1988 tới NIST SP 800-61 bản 3 năm 2025',
    caption: 'Mỗi mốc là câu trả lời cho một lần thấy thiếu điều phối.',
    spec: { kind: 'timeline', items: [
      { when: '11/1988', t: 'Sâu Morris', s: 'Internet tê liệt, không có đầu mối', tone: 'alert' }, { when: 'Cuối 1988', t: 'CERT/CC ra đời', s: 'tại Đại học Carnegie Mellon', tone: 'primary' },
      { when: '1998', t: 'RFC 2350', s: 'mẫu giới thiệu một đội ứng phó', tone: 'network' }, { when: '2022', t: 'TLP 2.0', s: 'thống nhất cách chia sẻ', tone: 'ok' },
      { when: '2025', t: 'NIST SP 800-61 bản 3', s: 'gắn ứng phó vào quản lý rủi ro', tone: 'power' }, { when: '2026', t: 'Luật và nghị định mới ở Việt Nam', s: 'mốc báo cáo 24 và 72 giờ', tone: 'alert' },
    ] },
  },
  'cert-vs-soc': {
    alt: 'So sánh NOC, SOC và CERT theo câu hỏi, thời gian và người làm việc cùng',
    caption: 'Ba đội, ba câu hỏi. Ở tổ chức nhỏ có thể cùng một nhóm người, nhưng vẫn nên biết lúc này mình đang đội mũ nào.',
    spec: { kind: 'compare', cols: [
      { t: 'NOC', s: 'sẵn sàng', tone: 'cooling', rows: [{ k: 'Câu hỏi', v: 'Hệ thống có chạy không?' }, { k: 'Nhịp', v: 'phút' }, { k: 'Làm việc với', v: 'kỹ sư, nhà thầu, khách' }] },
      { t: 'SOC', s: 'phát hiện', tone: 'primary', rows: [{ k: 'Câu hỏi', v: 'Có ai đang lạm dụng nó không?' }, { k: 'Nhịp', v: 'phút tới giờ' }, { k: 'Làm việc với', v: 'chủ hệ thống, CERT' }] },
      { t: 'CERT', s: 'ứng phó, điều phối', tone: 'alert', rows: [{ k: 'Câu hỏi', v: 'Ai bị, ai cần biết, làm sao không lặp lại?' }, { k: 'Nhịp', v: 'giờ tới tháng' }, { k: 'Làm việc với', v: 'đội khác, hãng, pháp chế, cơ quan chức năng' }] },
    ] },
  },
  'cert-services': {
    alt: 'Năm nhóm dịch vụ CSIRT theo khung FIRST',
    caption: 'Quản lý sự cố là lõi. Các nhóm khác nuôi nó: phát hiện sớm hơn, ít lỗ hổng hơn, người biết việc hơn.',
    spec: { kind: 'hub', center: { t: 'Quản lý sự cố', s: 'lõi của mọi CSIRT', tone: 'alert' }, around: [
      { t: 'Quản lý sự kiện', s: 'giám sát, phân tích', tone: 'primary' }, { t: 'Quản lý lỗ hổng', s: 'tiếp nhận, điều phối, công bố', tone: 'power' },
      { t: 'Nhận thức tình huống', s: 'thu thập, tổng hợp, truyền đạt', tone: 'network' }, { t: 'Chuyển giao kiến thức', s: 'đào tạo, diễn tập, tư vấn', tone: 'ok' },
    ] },
  },
  'rfc2350': {
    alt: 'Bảy phần của tài liệu RFC 2350',
    caption: 'Một tài liệu ngắn, công khai. Người lạ đọc xong phải biết gửi gì cho ai và sẽ nhận lại điều gì.',
    spec: { kind: 'steps', steps: [{ t: 'Thông tin tài liệu', s: 'bản nào, ngày nào' }, { t: 'Liên hệ', s: 'email, điện thoại, khóa' }, { t: 'Điều lệ', s: 'phục vụ ai, quyền gì' }, { t: 'Chính sách', s: 'hỗ trợ gì, tiết lộ gì' }, { t: 'Dịch vụ', s: 'ứng phó, chủ động' }, { t: 'Mẫu báo cáo', s: 'cần thông tin gì' }, { t: 'Miễn trừ', s: 'giới hạn trách nhiệm' }] },
  },
  'sim3-levels': {
    alt: 'Năm mức SIM3 từ 0 đến 4',
    caption: 'Đi lên bằng giấy tờ và chữ ký, không bằng công cụ. Từ 1 lên 2 chỉ cần viết ra điều đang làm.',
    spec: { kind: 'stack', side: 'chính thức hơn khi đi lên', layers: [
      { t: 'Mức 4', s: 'được cấp trên trưởng đội kiểm tra định kỳ', tone: 'ok' }, { t: 'Mức 3', s: 'đã viết và trưởng đội trở lên duyệt', tone: 'primary' }, { t: 'Mức 2', s: 'đã viết, chưa được duyệt', tone: 'network' }, { t: 'Mức 1', s: 'có làm, nằm trong đầu mọi người', tone: 'power' }, { t: 'Mức 0', s: 'chưa có hoặc không biết', tone: 'alert' },
    ] },
  },
  'vn-law-map': {
    alt: 'Quan hệ giữa Luật An ninh mạng 2025, hai nghị định 2026, luật dữ liệu cá nhân và các cơ quan',
    caption: 'Luật đặt khung, nghị định cụ thể hóa. Một vụ lộ dữ liệu khách hàng đi cả hai nhánh.',
    spec: { kind: 'graph', w: 720, h: 330, nodes: [
      { id: 'l', x: 220, y: 45, w: 280, h: 54, t: 'Luật An ninh mạng 2025', s: 'số 116/2025/QH15, từ 1/7/2026', tone: 'primary' }, { id: 'd', x: 575, y: 45, w: 250, h: 54, t: 'Luật Bảo vệ dữ liệu cá nhân', s: 'số 91/2025/QH15', tone: 'network' },
      { id: 'n1', x: 120, y: 160, w: 180, h: 54, t: 'Nghị định 331/2026', s: 'cấp độ, báo cáo', tone: 'power' }, { id: 'n2', x: 320, y: 160, w: 180, h: 54, t: 'Nghị định 333/2026', s: 'hoạt động ứng phó', tone: 'power' },
      { id: 'o', x: 350, y: 280, w: 300, h: 60, t: 'Chủ quản hệ thống thông tin', s: 'báo cơ quan chuyên trách Bộ Công an', tone: 'alert' },
    ], edges: [{ a: 'l', b: 'n1', arrow: 'end' }, { a: 'l', b: 'n2', arrow: 'end' }, { a: 'n1', b: 'o', arrow: 'end', tone: 'alert' }, { a: 'n2', b: 'o', arrow: 'end', tone: 'alert' }, { a: 'd', b: 'o', arrow: 'end', tone: 'network' }] },
  },
  'vn-deadlines': {
    alt: 'Mốc báo cáo: ngay lập tức, 24 giờ, 72 giờ, rồi báo cáo kết thúc',
    caption: 'Theo Điều 31 khoản 2 điểm d Nghị định 331/2026. Mọi mốc đếm từ lúc phát hiện.',
    spec: { kind: 'timeline', items: [
      { when: 'Phát hiện', t: 'Ghi giờ chính xác', s: 'đồng hồ bắt đầu chạy', tone: 'neutral' }, { when: 'Ngay', t: 'Báo liền', s: 'nếu có dấu hiệu ảnh hưởng an ninh quốc gia, trật tự xã hội, gián đoạn nghiêm trọng', tone: 'alert' },
      { when: '24 giờ', t: 'Thông báo ban đầu', s: 'sự cố nghiêm trọng', tone: 'power' }, { when: '72 giờ', t: 'Báo cáo', s: 'nguyên nhân, phạm vi, khắc phục', tone: 'primary' }, { when: 'Sau đó', t: 'Cập nhật và kết thúc', s: 'với sự cố phức tạp', tone: 'ok' },
    ] },
  },
  'csf-ir': {
    alt: 'Sáu chức năng CSF 2.0 xếp thành lớp chuẩn bị và lớp ứng phó, cải tiến ở giữa',
    caption: 'Hàng dưới làm mỗi ngày, hàng trên làm khi có sự cố. Bài học đi xuống liên tục, không đợi sự cố kết thúc.',
    spec: { kind: 'graph', w: 680, h: 310, nodes: [
      { id: 'd', x: 120, y: 60, w: 170, h: 50, t: 'Phát hiện', s: 'Detect', tone: 'alert' }, { id: 'r', x: 340, y: 60, w: 170, h: 50, t: 'Ứng phó', s: 'Respond', tone: 'alert' }, { id: 'c', x: 560, y: 60, w: 170, h: 50, t: 'Khôi phục', s: 'Recover', tone: 'ok' },
      { id: 'i', x: 340, y: 158, w: 300, h: 48, t: 'Cải tiến liên tục', s: 'Improvement', tone: 'primary' },
      { id: 'g', x: 120, y: 256, w: 170, h: 50, t: 'Quản trị', s: 'Govern', tone: 'neutral' }, { id: 'n', x: 340, y: 256, w: 170, h: 50, t: 'Nhận diện', s: 'Identify', tone: 'neutral' }, { id: 'p', x: 560, y: 256, w: 170, h: 50, t: 'Bảo vệ', s: 'Protect', tone: 'neutral' },
    ], edges: [{ a: 'd', b: 'r', arrow: 'end' }, { a: 'r', b: 'c', arrow: 'end' }, { a: 'd', b: 'i', arrow: 'both', dash: true }, { a: 'r', b: 'i', arrow: 'both', dash: true }, { a: 'c', b: 'i', arrow: 'both', dash: true }, { a: 'i', b: 'g', arrow: 'both', dash: true }, { a: 'i', b: 'n', arrow: 'both', dash: true }, { a: 'i', b: 'p', arrow: 'both', dash: true }] },
  },
  'ir-command': {
    alt: 'Cơ cấu chỉ huy sự cố lớn: chỉ huy ở giữa, thư ký, kỹ thuật, truyền thông, pháp chế, NOC',
    caption: 'Mọi thông tin đi về chỉ huy, mọi quyết định đi ra từ chỉ huy. Kỹ sư không phải trả lời năm người cùng hỏi.',
    spec: { kind: 'hub', center: { t: 'Chỉ huy sự cố', s: 'mục tiêu, phân việc, nhịp họp', tone: 'alert' }, around: [
      { t: 'Trưởng kỹ thuật', s: 'điều tra, ngăn chặn', tone: 'primary' }, { t: 'Thư ký', s: 'nhật ký quyết định', tone: 'neutral' }, { t: 'Truyền thông', s: 'nhân viên, khách, báo chí', tone: 'network' }, { t: 'Pháp chế', s: 'nghĩa vụ báo cáo, hợp đồng', tone: 'power' }, { t: 'NOC và cơ điện', s: 'giữ dịch vụ, mắt tại chỗ', tone: 'cooling' },
    ] },
  },
  'cert-intake': {
    alt: 'Đường đi của một báo cáo sự cố từ tiếp nhận đến đóng hồ sơ',
    caption: 'Hai chỗ hay hỏng: không trả lời người báo, và đóng hồ sơ mà không báo lại kết quả.',
    spec: { kind: 'flow', nodes: [{ t: 'Nhận báo cáo', s: 'email, điện thoại, máy tự gửi' }, { t: 'Xác minh', s: 'ai báo, có thật không' }, { t: 'Phân loại', s: 'của mình không, mức nào', tone: 'power' }, { t: 'Cấp mã, trả lời', s: 'người phụ trách, hẹn giờ', tone: 'primary' }, { t: 'Điều phối', s: 'chủ hệ thống, hãng, đội khác', tone: 'network' }, { t: 'Đóng', s: 'kết quả, bài học', tone: 'ok' }] },
  },
  'tlp-levels': {
    alt: 'Năm nhãn TLP 2.0 từ RED tới CLEAR và phạm vi chia sẻ',
    caption: 'AMBER+STRICT dừng ở tổ chức của bạn; AMBER cho thêm khách hàng của bạn. Cả hai đều theo nguyên tắc cần biết.',
    spec: { kind: 'stack', side: 'rộng dần khi đi xuống', layers: [
      { t: 'TLP:RED', s: 'chỉ những người có mặt, không chuyển tiếp', tone: 'alert' }, { t: 'TLP:AMBER+STRICT', s: 'chỉ trong tổ chức của bạn', tone: 'power' }, { t: 'TLP:AMBER', s: 'trong tổ chức và khách hàng của bạn', tone: 'power' }, { t: 'TLP:GREEN', s: 'trong cộng đồng, không đăng công khai', tone: 'ok' }, { t: 'TLP:CLEAR', s: 'không giới hạn', tone: 'neutral' },
    ] },
  },
  'intel-cycle': {
    alt: 'Vòng tình báo mối đe dọa: yêu cầu, thu thập, xử lý, phân tích, phổ biến, phản hồi',
    caption: 'Vòng hỏng ở hai đầu: không có yêu cầu thì thu thập vô tận; không có phản hồi thì không biết ai dùng.',
    spec: { kind: 'flow', loop: 'phản hồi làm rõ yêu cầu cho vòng sau', nodes: [{ t: 'Yêu cầu', s: 'ai cần quyết định gì', tone: 'primary' }, { t: 'Thu thập', s: 'nội bộ, đối tác, công khai' }, { t: 'Xử lý', s: 'lọc trùng, chuẩn hóa' }, { t: 'Phân tích', s: 'đánh giá, mức tự tin', tone: 'power' }, { t: 'Phổ biến', s: 'đúng người, đúng TLP', tone: 'ok' }] },
  },
  'vuln-signals': {
    alt: 'CVE, CVSS, EPSS, KEV và bối cảnh của bạn đổ vào quyết định SSVC',
    caption: 'Bốn nguồn bên trái giống nhau với mọi người. Ô bối cảnh chỉ bạn mới biết, và nó hay đổi kết quả nhất.',
    spec: { kind: 'graph', w: 680, h: 320, nodes: [
      { id: 'c', x: 120, y: 40, w: 200, h: 46, t: 'CVE', s: 'lỗ hổng nào', tone: 'neutral' }, { id: 'v', x: 120, y: 105, w: 200, h: 46, t: 'CVSS', s: 'nặng tới đâu', tone: 'power' }, { id: 'e', x: 120, y: 170, w: 200, h: 46, t: 'EPSS', s: 'xác suất trong 30 ngày', tone: 'network' }, { id: 'k', x: 120, y: 235, w: 200, h: 46, t: 'KEV', s: 'đã bị khai thác', tone: 'alert' },
      { id: 's', x: 400, y: 138, w: 160, h: 60, t: 'SSVC', s: 'quyết định', tone: 'primary' }, { id: 'b', x: 400, y: 270, w: 220, h: 50, t: 'Bối cảnh của bạn', s: 'phơi bày, tác động', tone: 'cooling' }, { id: 'o', x: 600, y: 138, w: 120, h: 60, t: 'Việc làm', s: 'khi nào vá', tone: 'ok' },
    ], edges: [{ a: 'c', b: 's', arrow: 'end' }, { a: 'v', b: 's', arrow: 'end' }, { a: 'e', b: 's', arrow: 'end' }, { a: 'k', b: 's', arrow: 'end' }, { a: 'b', b: 's', arrow: 'end', tone: 'cooling' }, { a: 's', b: 'o', arrow: 'end' }] },
  },
  'cvd-flow': {
    alt: 'Các pha công bố lỗ hổng có phối hợp',
    caption: 'Người điều phối giữ cho các bên nói chuyện được với nhau và cùng nhắm một ngày công bố.',
    spec: { kind: 'flow', nodes: [{ t: 'Phát hiện', s: 'người tìm' }, { t: 'Báo cáo', s: 'tới hãng hoặc CERT', tone: 'primary' }, { t: 'Xác nhận, ưu tiên', s: 'hãng' }, { t: 'Sửa', s: 'bản vá, kiểm thử', tone: 'power' }, { t: 'Công bố', s: 'cảnh báo, mã CVE', tone: 'network' }, { t: 'Triển khai', s: 'người dùng vá', tone: 'ok' }] },
  },
  'dfir-loop': {
    alt: 'Vòng lặp xác định phạm vi: rút chỉ dấu, quét, thu, phân tích',
    caption: 'Mỗi vòng quét ra máy mới thì vòng sau có thêm chỉ dấu. Dừng khi một vòng trọn vẹn không ra gì mới.',
    spec: { kind: 'flow', loop: 'lặp tới khi không còn máy mới', nodes: [{ t: 'Máy đầu tiên', s: 'phân tích sâu', tone: 'alert' }, { t: 'Rút chỉ dấu', s: 'tệp, tài khoản, IP' }, { t: 'Quét toàn hệ thống', tone: 'primary' }, { t: 'Thu gói hiện vật', s: 'từ máy trúng' }, { t: 'Phân tích', s: 'thêm chỉ dấu', tone: 'power' }] },
  },
  'volatility-order': {
    alt: 'Thứ tự bay hơi của chứng cứ từ bộ nhớ tới bản lưu trữ',
    caption: 'Theo tinh thần RFC 3227: thu từ trên xuống.',
    spec: { kind: 'stack', side: 'bền hơn khi đi xuống', layers: [
      { t: 'Thanh ghi, bộ nhớ đệm CPU', s: 'mất trong tích tắc, hiếm khi thu được', tone: 'alert' }, { t: 'Bộ nhớ, tiến trình, kết nối, bảng ARP và định tuyến', s: 'mất khi tắt máy', tone: 'alert' }, { t: 'Tệp tạm', s: 'mất khi khởi động lại', tone: 'power' }, { t: 'Ổ đĩa', s: 'còn, nhưng bị ghi đè dần', tone: 'primary' }, { t: 'Nhật ký và giám sát từ xa', s: 'theo thời hạn lưu', tone: 'network' }, { t: 'Cấu hình vật lý, bản lưu trữ', s: 'bền nhất', tone: 'ok' },
    ] },
  },
  'malware-lab': {
    alt: 'Phòng lab mã độc: máy nạn nhân và máy giả Internet trong mạng cách ly, không nối mạng công ty',
    caption: 'Mẫu đi vào một chiều qua tệp nén có mật khẩu. Kết quả đi ra là chữ và luật phát hiện, không phải tệp chạy được.',
    spec: { kind: 'graph', w: 680, h: 280, nodes: [
      { id: 'c', x: 90, y: 150, w: 150, h: 56, t: 'Mạng công ty', tone: 'neutral' }, { id: 'v', x: 350, y: 95, w: 170, h: 52, t: 'Máy nạn nhân', s: 'Windows, có snapshot', tone: 'alert' }, { id: 'i', x: 560, y: 95, w: 170, h: 52, t: 'Internet giả', s: 'INetSim, FakeNet', tone: 'network' }, { id: 'r', x: 455, y: 205, w: 200, h: 52, t: 'Máy phân tích', s: 'REMnux, Ghidra', tone: 'primary' },
    ], edges: [{ a: 'c', b: 'v', bad: true, label: 'không nối' }, { a: 'v', b: 'i', arrow: 'both' }, { a: 'v', b: 'r' }, { a: 'i', b: 'r' }], groups: [{ x: 250, y: 30, w: 415, h: 230, t: 'Mạng lab cách ly', tone: 'ok' }] },
  },
  'malware-levels': {
    alt: 'Bốn mức phân tích mã độc từ tự động tới dịch ngược',
    caption: 'Leo lên chỉ khi mức dưới chưa trả lời được câu hỏi của vụ việc.',
    spec: { kind: 'stack', side: 'tốn công hơn khi đi lên', layers: [{ t: 'Dịch ngược', s: 'đọc mã, gỡ rối', tone: 'alert' }, { t: 'Phân tích động', s: 'chạy và theo dõi trong lab', tone: 'power' }, { t: 'Phân tích tĩnh', s: 'chuỗi, thư viện, cấu trúc', tone: 'network' }, { t: 'Tự động', s: 'mã băm, sandbox', tone: 'ok' }] },
  },
  'ransom-72h': {
    alt: 'Kế hoạch 72 giờ đầu của một vụ ransomware',
    caption: 'Ba dòng việc chạy song song: chặn, điều tra, báo cáo. Khôi phục bắt đầu khi biết đường vào đã đóng.',
    spec: { kind: 'timeline', items: [
      { when: '0-1 giờ', t: 'Cô lập', s: 'chia mạng, giữ bản sao lưu, kênh liên lạc ngoài', tone: 'alert' }, { when: '1-6 giờ', t: 'Xác định phạm vi', s: 'thu RAM, quét chỉ dấu, tìm đường vào', tone: 'power' }, { when: '6-24 giờ', t: 'Thông báo ban đầu', s: 'cơ quan chức năng, khách bị ảnh hưởng', tone: 'primary' },
      { when: '24-48 giờ', t: 'Đuổi ra', s: 'khóa tài khoản, đóng đường vào, vùng sạch', tone: 'network' }, { when: '48-72 giờ', t: 'Khôi phục và báo cáo', s: 'định danh trước, dịch vụ sau', tone: 'ok' },
    ] },
  },
  'recover-order': {
    alt: 'Thứ tự khôi phục sau ransomware',
    caption: 'Mỗi tầng dựa vào tầng trước. Bỏ qua tầng định danh là mời kẻ tấn công quay lại.',
    spec: { kind: 'steps', steps: [{ t: 'Vùng mạng sạch', s: 'tách khỏi vùng nhiễm' }, { t: 'Định danh', s: 'Active Directory, mật khẩu quản trị' }, { t: 'Hạ tầng', s: 'ảo hóa, lưu trữ, DNS, sao lưu' }, { t: 'Giám sát', s: 'EDR, nhật ký, trước khi có người dùng' }, { t: 'Dịch vụ cốt lõi', s: 'theo phân tích tác động' }, { t: 'Phần còn lại', s: 'quét trước khi đưa vào' }] },
  },
  'exercise-ladder': {
    alt: 'Bậc thang diễn tập từ trên bàn tới toàn diện',
    caption: 'Leo từng bậc. Diễn tập toàn diện khi chưa từng ngồi vào bàn chỉ tạo ra hỗn loạn đắt tiền.',
    spec: { kind: 'stack', side: 'thật hơn và tốn hơn khi đi lên', layers: [{ t: 'Toàn diện', s: 'nhiều đơn vị, thiết bị thật', tone: 'alert' }, { t: 'Chức năng', s: 'làm thật trong môi trường mô phỏng', tone: 'power' }, { t: 'Thao tác đơn lẻ', s: 'khôi phục một máy, gọi thử số khẩn', tone: 'network' }, { t: 'Trên bàn', s: 'nói xem sẽ làm gì', tone: 'ok' }] },
  },
  'dc-attack-map': {
    alt: 'Các điểm vào đặc thù của data center: BMC, BMS, cổng khách hàng, nhà thầu, cửa vật lý',
    caption: 'Năm đường vào mà một văn phòng bình thường không có. Nhà thầu từ xa là đường hay bị quên nhất.',
    spec: { kind: 'hub', center: { t: 'Hạ tầng data center', s: 'điện, lạnh, mạng, khách', tone: 'primary' }, around: [
      { t: 'BMC và mạng quản lý', s: 'nằm dưới hệ điều hành', tone: 'alert' }, { t: 'BMS, EPMS, chiller', s: 'hệ điều khiển cũ, ít vá', tone: 'cooling' }, { t: 'Nhà thầu từ xa', s: 'VPN, máy tính của họ', tone: 'power' }, { t: 'Máy của khách', s: 'bạn không có quyền vào', tone: 'network' }, { t: 'Cửa và rack', s: 'người, ổ đĩa, thiết bị lạ', tone: 'neutral' },
    ] },
  },
  'it-vs-ot': {
    alt: 'So sánh ứng phó sự cố trên hệ thống IT và hệ thống điều khiển OT',
    caption: 'Cùng một mã độc, hai cách xử lý. Lệnh đúng ở cột trái có thể gây mất lạnh ở cột phải.',
    spec: { kind: 'compare', cols: [
      { t: 'IT', s: 'máy chủ, máy trạm', tone: 'network', rows: [{ k: 'Ưu tiên', v: 'dữ liệu, rồi dịch vụ' }, { k: 'Cô lập', v: 'ngắt mạng ngay' }, { k: 'Vá', v: 'theo tuần' }, { k: 'Quét', v: 'thường xuyên' }] },
      { t: 'OT', s: 'BMS, PLC, chiller, UPS', tone: 'cooling', rows: [{ k: 'Ưu tiên', v: 'an toàn người, rồi vận hành' }, { k: 'Cô lập', v: 'khi đã có người tại chỗ' }, { k: 'Vá', v: 'theo cửa sổ bảo trì, với hãng' }, { k: 'Quét', v: 'chỉ nghe thụ động' }] },
    ] },
  },
  'cert-roadmap': {
    alt: 'Năm chặng nghề từ NOC tới chuyên gia CERT',
    caption: 'Chuyển chặng khi làm được việc của chặng, không phải khi đủ số năm.',
    spec: { kind: 'flow', nodes: [{ t: 'NOC', s: 'hiểu hạ tầng, quy trình', tone: 'cooling' }, { t: 'SOC Tier 1', s: 'triage', tone: 'network' }, { t: 'SOC Tier 2', s: 'điều tra', tone: 'primary' }, { t: 'Người xử lý sự cố', s: 'dẫn dắt, điều phối', tone: 'power' }, { t: 'Chuyên gia CERT', s: 'dựng đội, đào tạo', tone: 'alert' }] },
  },
};
