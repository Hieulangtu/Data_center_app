import type { Device } from '../types.ts';

export const upsOnline: Device = {
  id: 'ups-online',
  nameVi: 'Bộ lưu điện online hai lần biến đổi',
  nameEn: 'Online double-conversion UPS',
  abbr: 'UPS',
  pillar: 'power',
  roomId: 'ups',
  oneLiner:
    'Thiết bị đứng giữa nguồn điện (lưới hoặc máy phát) và tải IT: nó lọc sạch điện vào và dùng ắc quy giữ điện liên tục khi nguồn mất.',
  upstream: [
    { label: 'Tủ điện hạ thế (LV switchboard)' },
    { label: 'ATS: lưới hoặc máy phát' },
  ],
  downstream: [
    { label: 'Tủ phân phối PDU / RPP' },
    { label: 'Rack PDU rồi đến máy chủ' },
  ],
  parts: [
    {
      id: 'input',
      label: 'Cầu dao đầu vào',
      labelEn: 'Input breaker',
      role: 'Nhận điện xoay chiều từ tủ điện hạ thế. Cắt cầu dao này để cô lập UPS khỏi nguồn.',
    },
    {
      id: 'rectifier',
      label: 'Bộ chỉnh lưu',
      labelEn: 'Rectifier',
      role: 'Đổi điện xoay chiều (AC) thành một chiều (DC). Phần DC này vừa nuôi bộ nghịch lưu, vừa sạc ắc quy.',
    },
    {
      id: 'battery',
      label: 'Ắc quy',
      labelEn: 'Battery string',
      role: 'Nối thẳng vào đường DC. Khi điện vào mất, ắc quy cấp điện cho bộ nghịch lưu ngay lập tức, nên tải không bị gián đoạn.',
    },
    {
      id: 'inverter',
      label: 'Bộ nghịch lưu',
      labelEn: 'Inverter',
      role: 'Đổi DC trở lại AC sạch, đúng điện áp và tần số. Đây là phần "lần biến đổi thứ hai", giúp tải luôn nhận điện ổn định.',
    },
    {
      id: 'static-bypass',
      label: 'Bypass tĩnh',
      labelEn: 'Static bypass switch',
      role: 'Công tắc bán dẫn nối thẳng điện vào ra tải khi UPS quá tải hoặc bộ nghịch lưu lỗi. Chuyển trong vài phần nghìn giây.',
    },
    {
      id: 'maint-bypass',
      label: 'Bypass bảo dưỡng',
      labelEn: 'Maintenance bypass',
      role: 'Cầu dao thao tác bằng tay để đưa tải sang nguồn trực tiếp, cho phép tắt và sửa UPS mà không mất điện tải.',
    },
    {
      id: 'output',
      label: 'Cầu dao đầu ra',
      labelEn: 'Output breaker',
      role: 'Đưa điện ra tủ phân phối. Trước khi mở để bảo dưỡng phải chắc tải đã có đường bypass.',
    },
    {
      id: 'controls',
      label: 'Bảng điều khiển và cảnh báo',
      labelEn: 'Control panel',
      role: 'Hiển thị chế độ chạy (online, bypass, ắc quy), tải %, thời gian ắc quy còn lại và nhật ký lỗi. NOC thường đọc các giá trị này qua SNMP.',
    },
  ],
  specs: [
    {
      label: 'Công suất',
      value: 'kVA và kW',
      note: 'kW = kVA × hệ số công suất. UPS đời mới thường có hệ số công suất gần 1, đời cũ khoảng 0,8-0,9.',
      needsVerify: true,
    },
    {
      label: 'Hiệu suất online hai lần biến đổi',
      value: 'Khoảng 94-97% (điển hình)',
      note: 'Phần thất thoát biến thành nhiệt trong phòng UPS, nên cũng là tải cho hệ thống lạnh.',
      needsVerify: true,
    },
    {
      label: 'Thời gian chuyển sang ắc quy',
      value: '0 ms',
      note: 'Ắc quy luôn nối trên đường DC nên không có khoảng ngắt. Đây là điểm khác chính với loại standby.',
    },
    {
      label: 'Thời gian chạy bằng ắc quy',
      value: 'Vài phút đến khoảng mười lăm phút ở tải đầy (điển hình)',
      note: 'Chỉ cần đủ để máy phát khởi động và nhận tải, không phải để chạy lâu.',
      needsVerify: true,
    },
    {
      label: 'Thời gian máy phát nhận tải',
      value: 'Mục tiêu thường gặp: trong khoảng 10 giây',
      note: 'Đây là khoảng ắc quy phải gánh. Nếu máy phát không lên, ắc quy cạn và tải mất.',
    },
  ],
  failureModes: [
    {
      mode: 'Ắc quy xuống cấp hoặc một cell hỏng',
      signs: 'Cảnh báo ắc quy yếu hoặc điện áp string thấp; kiểm tra định kỳ cho thời gian chạy ngắn hơn thiết kế.',
      impact: 'Khi mất điện lưới, UPS cạn điện sớm hơn dự kiến và tải có thể mất trước khi máy phát nhận tải.',
      nocAction:
        'Ghi lại cảnh báo, kiểm tra xem nguồn điện vào có bình thường không, báo bộ phận điện để kiểm tra ắc quy. Không tự thao tác trên UPS.',
    },
    {
      mode: 'Quá tải',
      signs: 'Tải vượt ngưỡng cảnh báo; UPS chuyển sang bypass tĩnh khi quá tải kéo dài.',
      impact:
        'Ở bypass tĩnh, tải chạy thẳng bằng điện vào và không còn được bảo vệ. Một sự cố điện lúc này sẽ ảnh hưởng thẳng đến rack.',
      nocAction:
        'Xác định đường nào quá tải (A hay B), kiểm tra có ai vừa thêm thiết bị hoặc đường còn lại có đang mất không, báo bộ phận điện và đội quản lý công suất.',
    },
    {
      mode: 'Lỗi bộ nghịch lưu hoặc chỉnh lưu',
      signs: 'Báo lỗi, UPS tự chuyển sang bypass hoặc tắt đầu ra.',
      impact:
        'Nếu có đường B độc lập (thiết kế 2N), rack hai nguồn vẫn sống bằng đường còn lại. Nếu không có, tải có thể mất.',
      nocAction:
        'Xác nhận đường còn lại đang chịu tải bao nhiêu phần trăm, nâng mức ưu tiên sự cố, báo bộ phận điện và nhà cung cấp UPS, theo dõi đường còn lại sát sao.',
    },
    {
      mode: 'Quạt hoặc nhiệt độ phòng UPS cao',
      signs: 'Cảnh báo nhiệt độ hoặc quạt; phòng UPS và phòng ắc quy nóng.',
      impact: 'Nhiệt độ cao làm ắc quy giảm tuổi thọ nhanh và có thể làm UPS giảm công suất hoặc tự bảo vệ.',
      nocAction: 'Kiểm tra hệ thống điều hòa phòng UPS, báo bộ phận lạnh và điện.',
    },
  ],
  answer30s:
    'UPS là bộ lưu điện nằm giữa nguồn điện, gồm lưới và máy phát, với tải IT. Loại online biến đổi hai lần: chỉnh lưu AC thành DC, rồi nghịch lưu về AC sạch, ắc quy nằm trên đường DC nên khi mất lưới tải không bị ngắt dù một giây. Ắc quy chỉ cần đủ cho máy phát khởi động. Nếu UPS hỏng và chỉ có một đường, rack mất điện, nên data center dùng hai đường A và B. NOC thấy cảnh báo thì kiểm tra chế độ chạy, thời gian ắc quy còn lại, và báo bộ phận điện.',
  faq: [
    {
      q: 'Vì sao ắc quy chỉ cần chạy vài phút mà không phải vài giờ?',
      a: 'Vì nhiệm vụ của nó là cầu nối cho máy phát khởi động. Giữ tải bằng ắc quy hàng giờ sẽ cần dàn ắc quy rất lớn, tốn chỗ và tiền. Điện dài hạn là việc của máy phát.',
    },
    {
      q: 'Online khác line-interactive và standby ở đâu?',
      a: 'Online luôn chạy tải qua bộ nghịch lưu, nên không có thời gian chuyển và điện ra luôn sạch, đổi lại hiệu suất thấp hơn. Line-interactive và standby cho tải chạy thẳng điện vào rồi mới chuyển sang ắc quy khi mất điện, nên có khoảng chuyển ngắn và hiệu suất cao hơn.',
    },
    {
      q: 'Bypass tĩnh khác bypass bảo dưỡng thế nào?',
      a: 'Bypass tĩnh là công tắc bán dẫn tự động, chuyển trong thời gian rất ngắn khi UPS lỗi hoặc quá tải. Bypass bảo dưỡng là cầu dao thao tác bằng tay, dùng khi người kỹ thuật cần tắt hẳn UPS để sửa mà tải vẫn có điện.',
    },
  ],
  sources: [
    {
      title: 'Tài liệu kỹ thuật hãng về cấu trúc UPS online double-conversion',
      org: 'Schneider Electric, Vertiv, Eaton (whitepaper)',
      note: 'Vertiv công bố hiệu suất hai lần biến đổi tới 97,1% cho dòng Trinergy; máy cũ hoặc tải thấp thì thấp hơn.',
    },
  ],
  colo:
    'Trong colocation, một UPS thường cấp điện cho nhiều khách hàng. Cảnh báo UPS vì thế có thể phải thông báo cho khách theo cam kết SLA, không chỉ xử lý nội bộ.',
  enterprise:
    'Trong doanh nghiệp, tải thường của một đơn vị. Thứ tự ưu tiên xử lý dựa nhiều vào mức độ quan trọng của ứng dụng đang chạy trên đường điện đó.',
};
