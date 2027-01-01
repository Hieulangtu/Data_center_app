import type { Device } from '../types.ts';

export const crah: Device = {
  id: 'crah',
  nameVi: 'Máy xử lý không khí phòng máy dùng nước lạnh',
  nameEn: 'Computer Room Air Handler',
  abbr: 'CRAH',
  pillar: 'cooling',
  roomId: 'crah',
  oneLiner:
    'Tủ quạt thổi không khí nóng từ phòng máy qua dàn ống nước lạnh để làm nguội, rồi đẩy khí lạnh trở lại cho các rack.',
  upstream: [
    { label: 'Đường nước lạnh cấp từ chiller (chilled water supply)' },
    { label: 'Nguồn điện cho quạt và bộ điều khiển (đường A/B)' },
  ],
  downstream: [
    { label: 'Khí lạnh vào hàng rack (cold aisle)' },
    { label: 'Nước hồi ấm về chiller (chilled water return)' },
  ],
  parts: [
    {
      id: 'return-air',
      label: 'Cửa khí hồi',
      labelEn: 'Return air',
      role: 'Nơi không khí nóng từ phòng máy (hot aisle) được hút vào. Cảm biến nhiệt độ ở đây thường dùng để điều khiển công suất làm lạnh.',
    },
    {
      id: 'filter',
      label: 'Lọc bụi',
      labelEn: 'Air filter',
      role: 'Giữ bụi để không bám vào dàn lạnh và thiết bị. Lọc bẩn làm giảm lưu lượng khí và có thể gây báo động chênh áp.',
    },
    {
      id: 'coil',
      label: 'Dàn nước lạnh',
      labelEn: 'Chilled water coil',
      role: 'Dàn ống cánh tản nhiệt. Nước lạnh chảy trong ống, nhận nhiệt từ không khí đi qua rồi chảy ra ấm hơn. Đây là chỗ nhiệt thực sự được lấy ra khỏi phòng.',
    },
    {
      id: 'valve',
      label: 'Van điều khiển nước',
      labelEn: 'Control valve',
      role: 'Mở nhiều hay ít để điều chỉnh lượng nước lạnh qua dàn, tức điều chỉnh công suất lạnh theo tải nhiệt thực.',
    },
    {
      id: 'fan',
      label: 'Quạt EC',
      labelEn: 'EC fan',
      role: 'Đẩy không khí qua dàn lạnh và xuống sàn nâng. Tốc độ biến thiên theo nhu cầu nên tiết kiệm điện.',
    },
    {
      id: 'supply-air',
      label: 'Cửa khí cấp',
      labelEn: 'Supply air',
      role: 'Nơi khí lạnh ra, vào khoang sàn nâng rồi tới các ô sàn thoáng ở hàng lạnh. Nhiệt độ khí cấp là chỉ số chính cho thấy máy hoạt động tốt hay không.',
    },
    {
      id: 'controller',
      label: 'Bộ điều khiển',
      labelEn: 'Controller',
      role: 'Đọc cảm biến, điều khiển van và quạt, gửi cảnh báo lên hệ thống giám sát (BMS) qua giao thức như Modbus hoặc BACnet.',
    },
  ],
  specs: [
    {
      label: 'Công suất lạnh',
      value: 'kW',
      note: 'Quy đổi: 1 kW ≈ 3.412 BTU/h; 1 tấn lạnh (RT) ≈ 3,517 kW.',
    },
    {
      label: 'Lưu lượng khí',
      value: 'm³/h hoặc CFM',
      note: 'Lưu lượng khí của CRAH phải đủ cho tổng lưu lượng khí mà các máy chủ hút.',
    },
    {
      label: 'Nhiệt độ nước lạnh cấp / hồi',
      value: 'Truyền thống khoảng 7 °C cấp và 12 °C hồi; DC hiện đại thường dùng nước ấm hơn',
      note: 'Nước cấp càng cao thì chiller càng ít tốn điện và dễ dùng free cooling.',
      needsVerify: true,
    },
    {
      label: 'Nhiệt độ khí vào thiết bị IT được khuyến nghị',
      value: '18-27 °C',
      note: 'Dải khuyến nghị của ASHRAE TC 9.9 (bản thứ 5, 2021) cho lớp A1 đến A4. Lớp H1 cho máy chủ mật độ cao hẹp hơn: 18-22 °C. Dải cho phép của từng lớp rộng hơn, ví dụ A1 là 15-32 °C.',
    },
    {
      label: 'Khác CRAC ở đâu',
      value: 'Không có máy nén trong tủ',
      note: 'CRAC (Computer Room Air Conditioner) làm lạnh bằng gas và máy nén trong chính tủ. CRAH chỉ nhận nước lạnh làm sẵn từ chiller.',
    },
  ],
  failureModes: [
    {
      mode: 'Quạt hỏng',
      signs: 'Cảnh báo quạt hoặc lưu lượng khí thấp; nhiệt độ khí cấp tăng; cảm biến gần đó nóng lên.',
      impact: 'Mất một phần công suất lạnh. Với thiết kế N+1 thì các tủ còn lại bù, nhưng biên an toàn giảm.',
      nocAction:
        'Kiểm tra các CRAH lân cận có tăng tải không, xem nhiệt độ cold aisle ở các rack gần, báo bộ phận lạnh. Nếu nhiệt độ rack gần ngưỡng, nâng mức sự cố.',
    },
    {
      mode: 'Van điều khiển kẹt đóng hoặc không có nước lạnh',
      signs: 'Quạt vẫn chạy nhưng khí cấp không lạnh; chênh lệch nước vào ra (ΔT) gần bằng 0.',
      impact: 'Tủ thổi khí vẫn nóng, không làm lạnh. Nếu xảy ra ở nhiều tủ, nghi ngờ nguồn nước lạnh.',
      nocAction:
        'Kiểm tra các CRAH khác cùng đường ống có cùng triệu chứng không, nếu có thì báo ngay bộ phận chiller và bơm. Nếu chỉ một tủ, báo bảo trì van.',
    },
    {
      mode: 'Lọc bụi bẩn',
      signs: 'Cảnh báo chênh áp lọc; lưu lượng khí giảm từ từ.',
      impact: 'Giảm công suất lạnh một cách chậm rãi, khó thấy nếu không theo dõi.',
      nocAction: 'Ghi nhận và lên lịch thay lọc; không phải sự cố khẩn nếu nhiệt độ còn bình thường.',
    },
    {
      mode: 'Rò nước',
      signs: 'Cảm biến rò nước dưới sàn nâng báo động; có thể nghe hoặc thấy nước ở khu vực CRAH.',
      impact: 'Nước gần điện và cáp là rủi ro nghiêm trọng, có thể gây chập hoặc ngắt thiết bị.',
      nocAction:
        'Xác định vị trí từ bản đồ cảm biến, báo ngay bộ phận lạnh và an toàn, giữ người xa khu vực nếu có điện. Không tự lau hay đóng van nếu chưa được hướng dẫn.',
    },
  ],
  answer30s:
    'CRAH là tủ làm mát trong phòng máy, dùng nước lạnh từ chiller. Quạt hút không khí nóng ở hàng nóng, thổi qua dàn ống chứa nước lạnh để nhả nhiệt cho nước, rồi đẩy khí lạnh xuống sàn nâng ra hàng lạnh cho rack hút vào. Van điều khiển lượng nước theo tải nhiệt. Nó khác CRAC ở chỗ không có máy nén trong tủ. Nếu một tủ hỏng, các tủ còn lại bù nhờ dự phòng N+1. NOC thấy cảnh báo thì kiểm tra nhiệt độ khí cấp, nhiệt độ rack gần đó và báo bộ phận lạnh.',
  faq: [
    {
      q: 'CRAH khác CRAC thế nào?',
      a: 'CRAC có máy nén và gas lạnh ngay trong tủ, tự làm lạnh. CRAH không có máy nén, chỉ dùng nước lạnh do chiller bên ngoài làm ra. CRAH hợp với data center lớn dùng chiller trung tâm.',
    },
    {
      q: 'Vì sao nhiệt độ khí cấp cao hơn thì lại tiết kiệm điện?',
      a: 'Vì nước lạnh có thể cấp ở nhiệt độ cao hơn, chiller làm việc nhẹ hơn và có nhiều giờ dùng được free cooling. Giới hạn là nhiệt độ khí vào máy chủ không được vượt dải cho phép.',
    },
    {
      q: 'Điều gì xảy ra nếu bỏ panel che (blanking panel) ở rack?',
      a: 'Khí nóng từ phía sau chảy vòng lại phía trước qua khe hở, nhiệt độ khí vào máy chủ tăng dù CRAH vẫn lạnh bình thường. Đây là một lỗi hay gặp gây điểm nóng cục bộ.',
    },
  ],
  sources: [
    {
      title: 'ASHRAE TC 9.9: Thermal Guidelines for Data Processing Environments',
      org: 'ASHRAE',
      note: 'Bản thứ 5, 2021. Đối chiếu qua bài của Uptime Institute và Upsite, chưa đọc nguyên bản.',
    },
    {
      title: 'Tài liệu kỹ thuật hãng về CRAH và CRAC',
      org: 'Vertiv, Schneider Electric (whitepaper)',
    },
  ],
  colo:
    'Trong colocation, khách thường báo "rack nóng" trước khi NOC thấy cảnh báo. Cần biết ngưỡng nhiệt độ theo hợp đồng SLA và cách thông báo cho khách.',
  enterprise:
    'Trong doanh nghiệp, mật độ tải thường tăng dần khi thêm thiết bị. NOC cần quen với việc đối chiếu tải nhiệt với công suất lạnh còn lại.',
};
