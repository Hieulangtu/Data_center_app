import type { Device } from '../types.ts';

export const leafSwitch: Device = {
  id: 'leaf-switch',
  nameVi: 'Switch leaf (đặt đầu rack)',
  nameEn: 'Leaf switch (Top-of-Rack)',
  abbr: 'ToR / Leaf',
  pillar: 'network',
  roomId: 'hall',
  oneLiner:
    'Switch ở đầu rack nối các máy chủ trong rack, rồi nối lên toàn bộ các switch spine để đi ra phần còn lại của mạng.',
  upstream: [{ label: 'Switch spine (nối lên bằng cáp quang 100G hoặc hơn)' }],
  downstream: [
    { label: 'Máy chủ trong rack (cổng 10G hoặc 25G)' },
    { label: 'Hai nguồn điện A và B cho switch' },
  ],
  parts: [
    {
      id: 'downlinks',
      label: 'Cổng xuống máy chủ',
      labelEn: 'Downlink ports',
      role: 'Nối với card mạng của máy chủ, thường là 10G hoặc 25G (cắm module SFP+/SFP28 hoặc cáp DAC). Mỗi máy chủ thường nối vào hai leaf khác nhau để dự phòng.',
    },
    {
      id: 'uplinks',
      label: 'Cổng lên spine',
      labelEn: 'Uplink ports',
      role: 'Nối với từng switch spine, thường là 100G hoặc hơn (QSFP28). Leaf nối với mọi spine nên có nhiều đường đi song song.',
    },
    {
      id: 'mgmt',
      label: 'Cổng quản trị',
      labelEn: 'Management port',
      role: 'Cổng Ethernet riêng, nối vào mạng quản trị tách biệt (out-of-band) để vẫn truy cập được switch khi mạng dữ liệu hỏng.',
    },
    {
      id: 'console',
      label: 'Cổng console',
      labelEn: 'Console port',
      role: 'Cổng nối tiếp để cấu hình bằng cáp trực tiếp khi mất mọi kết nối mạng, ví dụ lần cấu hình đầu tiên hoặc khi khôi phục sự cố.',
    },
    {
      id: 'leds',
      label: 'Đèn trạng thái',
      labelEn: 'Status LEDs',
      role: 'Đèn từng cổng cho biết có tín hiệu và có lưu lượng chạy; đèn hệ thống cho biết nguồn, quạt và tình trạng chung. Là thứ đầu tiên người trực tại chỗ nhìn vào.',
    },
    {
      id: 'psu',
      label: 'Nguồn kép',
      labelEn: 'Redundant PSUs',
      role: 'Hai bộ nguồn thay nóng. Mỗi bộ nối vào một đường điện khác nhau (A và B) để mất một đường vẫn chạy bình thường.',
    },
    {
      id: 'fans',
      label: 'Quạt giải nhiệt',
      labelEn: 'Fan modules',
      role: 'Thổi khí xuyên qua switch. Hướng gió (từ trước ra sau hay sau ra trước) phải khớp với hướng hàng lạnh/hàng nóng của rack, nếu ngược thì switch hút khí nóng.',
    },
  ],
  specs: [
    {
      label: 'Cổng xuống / lên điển hình',
      value: 'Khoảng 48 cổng 10G hoặc 25G và vài cổng 100G',
      note: 'Cấu hình thay đổi theo hãng và đời; đây là dạng thường gặp.',
      needsVerify: true,
    },
    {
      label: 'Chiều cao',
      value: '1U',
      note: '1U = 44,45 mm trong rack 19 inch.',
    },
    {
      label: 'Nguồn',
      value: 'Hai nguồn thay nóng',
      note: 'Nối vào hai đường điện A và B.',
    },
    {
      label: 'Hướng gió',
      value: 'Trước ra sau hoặc sau ra trước',
      note: 'Phải chọn đúng loại khi đặt mua cho phù hợp bố trí hàng nóng/lạnh.',
    },
    {
      label: 'Mô hình kết nối',
      value: 'Mỗi leaf nối với mọi spine',
      note: 'Cho phép nhiều đường song song bằng nhau (ECMP); mất một spine chỉ giảm băng thông chứ không ngắt mạng.',
    },
  ],
  failureModes: [
    {
      mode: 'Một đường uplink lên spine mất',
      signs: 'Cảnh báo link down trên cổng uplink; lưu lượng dồn sang các uplink còn lại.',
      impact: 'Thường không mất dịch vụ nhờ nhiều đường song song, nhưng băng thông giảm và biên an toàn mỏng đi.',
      nocAction:
        'Xác định cổng và spine đầu bên kia, kiểm tra có link down ở phía spine không, báo đội mạng. Theo dõi mức sử dụng các uplink còn lại.',
    },
    {
      mode: 'Mất cả leaf (hỏng, mất nguồn, quạt)',
      signs: 'Switch không còn phản hồi; toàn bộ máy chủ phía dưới mất kết nối từ leaf đó.',
      impact:
        'Nếu máy chủ nối vào hai leaf thì chuyển sang leaf còn lại. Nếu chỉ nối một leaf thì mất cả rack.',
      nocAction:
        'Kiểm tra cảnh báo nguồn của rack (có phải mất một đường điện không), xem số máy chủ bị ảnh hưởng, báo đội mạng, chuẩn bị thông báo cho chủ hệ thống.',
    },
    {
      mode: 'Cổng bị lỗi gói (CRC) hoặc chập chờn',
      signs: 'Bộ đếm lỗi CRC tăng; cổng lúc lên lúc xuống (flapping).',
      impact: 'Dịch vụ chậm hoặc đứt quãng khó chẩn đoán. Thường do module quang bẩn, cáp lỏng hoặc hỏng.',
      nocAction: 'Ghi lại cổng và thời điểm, báo đội mạng hoặc hiện trường kiểm tra module và cáp; không rút cáp tùy tiện.',
    },
    {
      mode: 'Quá nhiệt do hướng gió ngược hoặc quạt hỏng',
      signs: 'Cảnh báo nhiệt độ hoặc quạt; switch tự khởi động lại hoặc tự giảm tải.',
      impact: 'Switch có thể tự tắt để bảo vệ, mất kết nối cả rack.',
      nocAction: 'Kiểm tra nhiệt độ khu vực rack, báo bộ phận lạnh nếu là vấn đề phòng, báo đội mạng nếu là quạt.',
    },
  ],
  answer30s:
    'Leaf switch là switch đặt ở đầu rack, nối các máy chủ trong rack, rồi nối lên mọi switch spine bằng cáp quang tốc độ cao. Mỗi leaf nối với tất cả spine nên có nhiều đường song song; mất một spine hay một uplink chỉ giảm băng thông, không ngắt mạng. Máy chủ quan trọng thường nối vào hai leaf. Nguồn kép nối vào hai đường điện A và B. NOC thấy cảnh báo thì xác định đó là uplink hay cả switch, số máy chủ bị ảnh hưởng, rồi báo đội mạng.',
  faq: [
    {
      q: 'Vì sao dùng spine-leaf thay vì mô hình ba tầng cũ?',
      a: 'Spine-leaf cho mọi cặp máy chủ cùng số bước nhảy và nhiều đường song song bằng nhau. Lưu lượng đông-tây (máy chủ nói chuyện với máy chủ), vốn chiếm phần lớn trong data center hiện đại, chạy hiệu quả hơn. Mô hình ba tầng cũ thiên về lưu lượng bắc-nam và dễ nghẽn ở tầng trên.',
    },
    {
      q: 'Hai leaf nối vào cùng một máy chủ có phải cấu hình đặc biệt không?',
      a: 'Có. Cần một cơ chế như MLAG, vPC hoặc EVPN multihoming để hai switch cùng đóng vai một điểm kết nối logic mà không tạo vòng lặp. Chi tiết nằm ở bài về kiến trúc DC mức CCNP.',
    },
    {
      q: 'Khác biệt giữa SFP, SFP+, SFP28 và QSFP28?',
      a: 'Cùng kích cỡ nhỏ gọn nhưng khác tốc độ: SFP khoảng 1G, SFP+ khoảng 10G, SFP28 khoảng 25G, QSFP28 khoảng 100G (gộp bốn làn 25G). Phải khớp tốc độ với cổng và với đầu bên kia.',
    },
  ],
  sources: [
    {
      title: 'Tài liệu kiến trúc spine-leaf',
      org: 'Cisco, Arista (whitepaper)',
      note: 'Cần đối chiếu cấu hình cổng điển hình theo dòng sản phẩm cụ thể.',
    },
  ],
  colo:
    'Trong colocation, switch trong rack của khách thường do khách sở hữu. NOC nhà cung cấp thường chỉ thấy tới cổng nối vào hạ tầng chung, nên cần biết ranh giới trách nhiệm.',
  enterprise:
    'Trong doanh nghiệp, đội mạng thường sở hữu toàn bộ switch, nên NOC có thể thấy và cảnh báo đến từng cổng.',
};
