import type { Device } from '../types.ts';

const SRC_COOL = [
  { title: 'Tài liệu kỹ thuật hãng về chiller, tháp giải nhiệt và PDU', org: 'Carrier, Trane, Johnson Controls, Daikin, Vertiv, Schneider Electric, Raritan, Eaton (whitepaper)', note: 'Diễn đạt lại; thông số thật theo nhãn và hồ sơ thiết bị.' },
  { title: 'ASHRAE Handbook và Thermal Guidelines (TC 9.9)', org: 'ASHRAE', note: 'Cần đối chiếu phiên bản đang áp dụng.' },
];

export const chiller: Device = {
  id: 'chiller',
  nameVi: 'Máy làm lạnh nước',
  nameEn: 'Water-cooled chiller',
  abbr: 'Chiller',
  pillar: 'cooling',
  roomId: 'chiller',
  oneLiner: 'Làm lạnh nước xuống khoảng vài độ C bằng chu trình nén hơi, rồi bơm nước đó đi nuôi các CRAH trong phòng máy.',
  upstream: [{ label: 'Nước hồi ấm từ các CRAH', deviceId: 'crah' }, { label: 'Nước giải nhiệt từ tháp', deviceId: 'cooling-tower' }, { label: 'Nguồn điện cho máy nén và điều khiển' }],
  downstream: [{ label: 'Nước lạnh cấp tới các CRAH', deviceId: 'crah' }, { label: 'Nước giải nhiệt nóng lên tháp', deviceId: 'cooling-tower' }],
  parts: [
    { id: 'evaporator', label: 'Bình bay hơi', labelEn: 'Evaporator', role: 'Môi chất lạnh sôi ở áp suất thấp, hút nhiệt từ nước đi qua và làm nước lạnh xuống. Đây là nơi nước lạnh "ra đời".' },
    { id: 'compressor', label: 'Máy nén', labelEn: 'Compressor', role: 'Nén hơi môi chất lên áp suất cao và nhiệt độ cao. Là phần tiêu thụ nhiều điện nhất; có thể dùng biến tần để chạy theo tải.' },
    { id: 'condenser', label: 'Bình ngưng', labelEn: 'Condenser', role: 'Hơi môi chất nóng ngưng thành lỏng, nhả nhiệt cho nước giải nhiệt đi lên tháp.' },
    { id: 'expansion', label: 'Van tiết lưu', labelEn: 'Expansion valve', role: 'Giảm áp môi chất lỏng để nó lạnh đi trước khi vào bình bay hơi. Van điện tử điều chỉnh lượng môi chất theo tải.' },
    { id: 'panel', label: 'Tủ điều khiển', labelEn: 'Control panel', role: 'Điều khiển máy nén, giám sát nhiệt độ và áp suất, bảo vệ, báo lỗi và giao tiếp với BMS.' },
  ],
  specs: [
    { label: 'Công suất lạnh', value: 'kW hoặc RT', note: '1 RT khoảng 3,517 kW.' },
    { label: 'Nhiệt độ nước lạnh cấp / hồi', value: 'Truyền thống khoảng 7 / 12 °C; data center hiện đại thường nâng cấp cao hơn', needsVerify: true },
    { label: 'Loại máy nén', value: 'Xoắn ốc, trục vít, ly tâm (có thể có ổ từ không dầu)', note: 'Ly tâm cho công suất lớn.', needsVerify: true },
    { label: 'Hiệu suất', value: 'COP hoặc kW/RT', note: 'Ở tải một phần và điều kiện ngoài trời thay đổi, hiệu suất khác nhau.', needsVerify: true },
    { label: 'Môi chất lạnh', value: 'Xem nhãn máy', note: 'Quy định môi chất khác nhau theo thời gian và quốc gia.', needsVerify: true },
  ],
  failureModes: [
    { mode: 'Máy nén dừng do bảo vệ', signs: 'Chiller báo lỗi áp suất cao hoặc thấp, quá dòng; nhiệt độ nước cấp tăng.', impact: 'Mất công suất lạnh; nếu thiết kế N+1 thì chiller khác bù.', nocAction: 'Xem chiller dự phòng đã vào chưa, nhiệt độ nước cấp và nhiệt độ lối lạnh, báo bộ phận lạnh. Không tự reset nhiều lần.' },
    { mode: 'Mất nước giải nhiệt hoặc tháp lỗi', signs: 'Áp suất ngưng tăng, chiller giảm tải hoặc dừng.', impact: 'Giảm hoặc mất lạnh.', nocAction: 'Kiểm tra bơm giải nhiệt và tháp, báo lạnh, theo dõi nhiệt độ phòng.' },
    { mode: 'Đóng băng bình bay hơi hoặc lưu lượng nước thấp', signs: 'Báo lưu lượng thấp, nhiệt độ nước ra quá thấp.', impact: 'Có thể hỏng bình bay hơi.', nocAction: 'Báo ngay, kiểm tra bơm và van; không đẩy chạy lại khi chưa có lưu lượng.' },
    { mode: 'Mất điện hoặc khởi động lại chậm', signs: 'Chiller mất điện rồi khởi động lại có thời gian chờ.', impact: 'Khoảng trống làm lạnh sau sự cố điện; nhiệt độ phòng tăng nhanh.', nocAction: 'Theo dõi nhiệt độ, kiểm tra bể đệm nước lạnh, thông báo theo quy trình.' },
  ],
  answer30s: 'Chiller làm lạnh nước bằng chu trình nén hơi: môi chất bay hơi ở bình bay hơi hút nhiệt từ nước, máy nén nén lên, ngưng ở bình ngưng nhả nhiệt cho nước đi lên tháp, rồi van tiết lưu hạ áp để quay lại. Nước lạnh được bơm tới các CRAH trong phòng máy. Nếu một chiller dừng, chiller dự phòng bù. NOC theo dõi nhiệt độ nước cấp, nhiệt độ lối lạnh, và báo bộ phận lạnh khi có cảnh báo.',
  faq: [
    { q: 'Chiller khác điều hòa thường ở đâu?', a: 'Cùng nguyên lý, nhưng chiller làm lạnh nước dùng chung cho nhiều CRAH, còn điều hòa thường làm lạnh trực tiếp không khí của một phòng.' },
    { q: 'Vì sao có bể đệm nước lạnh?', a: 'Để có lạnh trong vài phút khi chiller dừng hoặc khởi động lại sau mất điện, giữ nhiệt độ phòng ổn định.' },
    { q: 'Vì sao nâng nhiệt độ nước cấp thì tiết kiệm điện?', a: 'Chênh nhiệt độ với môi trường nhỏ hơn nên máy nén làm ít công hơn, và có thể dùng làm mát tự nhiên nhiều giờ hơn.' },
  ],
  sources: SRC_COOL,
  colo: 'Ở colocation, nhiệt độ lối lạnh là cam kết SLA; chiller dự phòng cần luôn sẵn sàng.',
  enterprise: 'Ở doanh nghiệp, chiller có thể dùng chung với điều hòa tòa nhà; cần biết thứ tự ưu tiên khi thiếu lạnh.',
};

export const coolingTower: Device = {
  id: 'cooling-tower',
  nameVi: 'Tháp giải nhiệt',
  nameEn: 'Cooling tower',
  abbr: 'Tháp',
  pillar: 'cooling',
  roomId: 'chiller',
  oneLiner: 'Thải nhiệt của chiller ra không khí bằng cách cho một phần nước bay hơi khi chảy qua tấm tản nhiệt có quạt thổi gió.',
  upstream: [{ label: 'Nước giải nhiệt nóng từ bình ngưng của chiller', deviceId: 'chiller' }],
  downstream: [{ label: 'Nước giải nhiệt mát quay lại bình ngưng', deviceId: 'chiller' }],
  parts: [
    { id: 'spray', label: 'Hệ phun nước', labelEn: 'Water distribution', role: 'Phân phối nước nóng đều lên bề mặt tấm tản nhiệt. Vòi tắc làm nước chảy không đều, giảm hiệu quả.' },
    { id: 'fill', label: 'Tấm tản nhiệt', labelEn: 'Fill', role: 'Bề mặt rộng để nước chảy thành màng mỏng tiếp xúc với không khí. Một phần nước bay hơi, lấy nhiệt làm phần còn lại nguội đi.' },
    { id: 'fan', label: 'Quạt', labelEn: 'Fan', role: 'Hút hoặc thổi không khí qua tấm tản nhiệt. Có biến tần để chạy theo tải và nhiệt độ ngoài trời.' },
    { id: 'drift', label: 'Tấm chắn giọt nước', labelEn: 'Drift eliminator', role: 'Giữ các giọt nước nhỏ không bị cuốn theo luồng khí ra ngoài. Giảm hao nước và giảm nguy cơ phát tán vi khuẩn.' },
    { id: 'basin', label: 'Bể chứa', labelEn: 'Basin', role: 'Hứng nước đã nguội ở đáy để bơm giải nhiệt hút về chiller.' },
    { id: 'makeup', label: 'Cấp bù và xả đáy', labelEn: 'Make-up and blowdown', role: 'Cấp thêm nước để bù phần bay hơi, và xả một lượng nước cặn để nồng độ khoáng không tăng quá cao. Có xử lý hóa chất chống cặn và vi sinh.' },
  ],
  specs: [
    { label: 'Công suất thải nhiệt', value: 'kW hoặc RT', note: 'Lớn hơn công suất lạnh vì gồm cả điện máy nén.' },
    { label: 'Hao nước', value: 'Bay hơi, xả đáy, cuốn theo', note: 'Là cơ sở của chỉ số WUE.', needsVerify: true },
    { label: 'Nhiệt độ bầu ướt', value: 'Quyết định nhiệt độ nước mát tối thiểu', note: 'Trời ẩm thì tháp kém hiệu quả hơn.' },
    { label: 'Xử lý nước', value: 'Chống cặn, chống ăn mòn, diệt vi sinh', note: 'Liên quan an toàn sức khỏe (ví dụ vi khuẩn Legionella).', needsVerify: true },
  ],
  failureModes: [
    { mode: 'Quạt hỏng', signs: 'Báo lỗi quạt, nhiệt độ nước giải nhiệt tăng, áp suất ngưng của chiller tăng.', impact: 'Giảm khả năng thải nhiệt, chiller giảm tải.', nocAction: 'Kiểm tra các tháp còn lại bù không, báo bộ phận lạnh, theo dõi chiller.' },
    { mode: 'Mất cấp nước bù hoặc cạn bể', signs: 'Báo mức nước thấp.', impact: 'Bơm hút khí, chiller mất giải nhiệt.', nocAction: 'Báo ngay bộ phận lạnh, kiểm tra nguồn nước, đường cấp, kích hoạt phương án dự phòng nếu có.' },
    { mode: 'Đóng cặn hoặc vi sinh phát triển', signs: 'Hiệu suất giảm dần, nước đục.', impact: 'Giảm hiệu quả và có rủi ro sức khỏe.', nocAction: 'Ghi nhận, đảm bảo chương trình xử lý nước đúng lịch.' },
    { mode: 'Nhiệt độ ngoài trời cực cao hoặc độ ẩm cao', signs: 'Nhiệt độ nước giải nhiệt cao dù mọi thứ chạy.', impact: 'Chiller chạy nặng, có thể giảm công suất.', nocAction: 'Theo dõi sát nhiệt độ phòng, báo quản lý, chuẩn bị phương án giảm tải.' },
  ],
  answer30s: 'Tháp giải nhiệt thải nhiệt của chiller ra không khí. Nước nóng từ bình ngưng được phun lên tấm tản nhiệt, quạt thổi gió qua, một phần nước bay hơi lấy nhiệt nên phần còn lại nguội đi, rơi xuống bể chứa rồi bơm quay lại chiller. Nó hao nước vì bay hơi và xả đáy nên cần cấp bù và xử lý hóa chất. Nếu tháp lỗi, chiller không thải được nhiệt và giảm công suất, nên NOC cần xem tháp còn lại và nhiệt độ nước giải nhiệt.',
  faq: [
    { q: 'Vì sao tháp giải nhiệt dùng nước?', a: 'Nước bay hơi hút rất nhiều nhiệt, nên thải nhiệt hiệu quả hơn làm mát khô. Đổi lại tốn nước, cần xử lý, nên có chỉ số WUE.' },
    { q: 'Làm mát khô khác thế nào?', a: 'Dùng dàn trao đổi nhiệt với không khí, không bay hơi nước, tiết kiệm nước nhưng thường tốn điện hơn khi trời nóng.' },
    { q: 'Vì sao nhiệt độ bầu ướt quan trọng?', a: 'Nước không thể nguội hơn nhiệt độ bầu ướt của không khí, nên đó là giới hạn của tháp.' },
  ],
  sources: SRC_COOL,
  colo: 'Ở colocation, thông tin sử dụng nước và nguy cơ hạn chế nước là một phần của cam kết bền vững với khách.',
  enterprise: 'Ở doanh nghiệp, tháp có thể dùng chung cho tòa nhà; cần biết lịch xử lý nước và đơn vị phụ trách.',
};

export const rackPdu: Device = {
  id: 'rack-pdu',
  nameVi: 'Thanh phân phối điện trong rack',
  nameEn: 'Rack Power Distribution Unit',
  abbr: 'PDU rack',
  pillar: 'power',
  roomId: 'hall',
  oneLiner: 'Thanh ổ cắm gắn trong rack, nhận điện từ tủ phân phối hoặc busway và chia cho từng máy chủ, có thể đo công suất.',
  upstream: [{ label: 'Tủ phân phối RPP hoặc busway (nhánh A hoặc B)', deviceId: 'ups-online' }],
  downstream: [{ label: 'Bộ nguồn của máy chủ và thiết bị mạng' }],
  parts: [
    { id: 'input', label: 'Dây nguồn đầu vào', labelEn: 'Input cord', role: 'Nối từ ổ cắm công nghiệp hoặc hộp rẽ nhánh busway. Một PDU thuộc nhánh A hoặc nhánh B, không trộn.' },
    { id: 'breaker', label: 'Cầu dao nhóm', labelEn: 'Branch breaker', role: 'Chia ổ cắm thành các nhóm, mỗi nhóm có cầu dao riêng để một nhóm quá tải không làm mất cả thanh.' },
    { id: 'outlets', label: 'Ổ cắm', labelEn: 'Outlets (C13/C19)', role: 'Ổ chuẩn IEC cho máy chủ: C13 cho tải nhỏ, C19 cho tải lớn. Có loại khóa giữ phích cắm.' },
    { id: 'meter', label: 'Đồng hồ đo', labelEn: 'Metering', role: 'Hiển thị dòng, công suất, có loại đo từng ổ. Dữ liệu dùng để quản lý công suất và tính tiền điện cho khách.' },
    { id: 'network', label: 'Cổng mạng quản lý', labelEn: 'Network management', role: 'Cho phép đọc số liệu qua SNMP hoặc web, đặt ngưỡng cảnh báo, ở loại "switched" còn bật tắt từng ổ từ xa.' },
  ],
  specs: [
    { label: 'Dòng và điện áp', value: 'Ví dụ 16 A hoặc 32 A, một pha hoặc ba pha', note: 'Chọn theo tải rack; dùng không quá một phần của định mức để có biên.', needsVerify: true },
    { label: 'Loại', value: 'Cơ bản, có đo, có đo từng ổ, có điều khiển (switched)' },
    { label: 'Lắp đặt', value: 'Dọc (0U) hoặc ngang (1U, 2U)', note: 'Loại dọc ở sau rack tiết kiệm chỗ.' },
    { label: 'Nguyên tắc nguồn kép', value: 'Hai PDU A và B cho mỗi rack', note: 'Máy chủ có hai bộ nguồn, mỗi bộ cắm một PDU.' },
  ],
  failureModes: [
    { mode: 'Cầu dao nhóm nhảy', signs: 'Một nhóm ổ mất điện, cảnh báo quá dòng.', impact: 'Một số máy mất một nguồn; máy hai nguồn vẫn chạy nếu nhánh kia tốt.', nocAction: 'Xác nhận máy bị ảnh hưởng còn nguồn kia, báo khách hoặc đội CNTT, không tự đóng lại cho tới khi biết nguyên nhân.' },
    { mode: 'Quá tải', signs: 'Dòng vượt ngưỡng cảnh báo.', impact: 'Nguy cơ nhảy cầu dao, nóng dây.', nocAction: 'Báo quản lý công suất, yêu cầu giảm tải hoặc chuyển bớt sang PDU khác theo thay đổi được duyệt.' },
    { mode: 'Mất cân bằng A và B', signs: 'PDU A tải cao, B thấp hoặc ngược lại.', impact: 'Nếu một nhánh hỏng, nhánh còn lại quá tải.', nocAction: 'Báo quản lý công suất; tổng của hai nhánh không nên vượt định mức của một nhánh.' },
    { mode: 'Phích cắm lỏng hoặc ổ nóng', signs: 'Máy chủ mất một nguồn, ổ nóng bất thường.', impact: 'Mất dự phòng nguồn, nguy cơ cháy.', nocAction: 'Báo kỹ thuật viên kiểm tra tại chỗ, không tự cắm lại thiết bị khách.' },
  ],
  answer30s: 'PDU rack là thanh ổ cắm trong rack nhận điện từ RPP hoặc busway và chia cho máy chủ. Mỗi rack có hai PDU, A và B, nối hai nhánh điện độc lập; máy chủ hai nguồn cắm mỗi nguồn vào một PDU. Cầu dao nhóm bảo vệ từng nhóm ổ, đồng hồ đo cho dòng và công suất, cổng mạng cho giám sát. Khi một nhánh hỏng, nhánh kia gánh cả tải nên tổng của hai nhánh không được vượt định mức của một nhánh. NOC theo dõi tải và cân bằng A, B.',
  faq: [
    { q: 'Vì sao tổng tải A và B không được vượt định mức của một PDU?', a: 'Nếu một nhánh mất, toàn bộ tải dồn sang nhánh còn lại. Nếu vượt định mức, nhánh còn lại nhảy cầu dao và mất cả hai.' },
    { q: 'PDU và UPS khác nhau thế nào?', a: 'UPS giữ điện khi lưới mất và lọc điện, ở tầng phía trên. PDU chỉ phân phối điện từ tầng trên tới thiết bị, không lưu điện.' },
    { q: 'PDU "switched" dùng làm gì?', a: 'Bật tắt hoặc khởi động lại từng ổ từ xa, hữu ích để reboot máy treo mà không đến phòng máy. Ở colocation cần quyền của khách.' },
  ],
  sources: SRC_COOL,
  colo: 'Ở colocation, số liệu PDU thường là cơ sở tính tiền công suất; cần đảm bảo đo chính xác và khách không vượt cam kết.',
  enterprise: 'Ở doanh nghiệp, dữ liệu PDU đưa vào DCIM để lập kế hoạch công suất và tìm máy chủ không còn dùng.',
};
