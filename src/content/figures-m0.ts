import type { Figure } from './figures.ts';

/* Sơ đồ cho mô-đun Tổng quan (m0). Nội dung bám theo chính văn các bài; không thêm số liệu mới. */
export const FIGURES_M0: Record<string, Figure> = {
  'building-section': {
    alt: 'Mặt cắt một data center với ba dòng chảy: điện, làm lạnh và dữ liệu',
    caption: 'Mặt cắt minh họa. Ba dòng chảy gặp nhau ở phòng máy: điện (vàng) đi từ lưới qua biến áp, tủ hạ thế, UPS; nước lạnh (xanh dương) từ chiller và bơm lên CRAH; cáp quang (tím) từ phòng MMR lên rack. Tòa nhà thật bố trí khác, hình chỉ để học nguyên tắc.',
    spec: { kind: 'custom', id: 'building-section' },
  },
  'click-journey': {
    alt: 'Ba làn đi song song: dữ liệu của một yêu cầu, điện nuôi chuỗi đó, và làm lạnh cho chuỗi đó',
    caption: 'Một cú bấm đi qua mười mấy thiết bị. Làn điện và làn lạnh không nằm trên đường đi của dữ liệu, nhưng thiếu một trong hai thì mọi thiết bị ở làn trên đứng lại.',
    spec: {
      kind: 'lanes',
      lanes: [
        { label: 'Dữ liệu', tone: 'network', nodes: [
          { t: 'Điện thoại', s: 'bấm "Xem số dư"' },
          { t: 'Nhà mạng', s: 'định tuyến, BGP' },
          { t: 'Phòng đầu vào', s: 'cáp quang vào tòa nhà' },
          { t: 'Firewall, cân bằng tải', s: 'vào mạng nội bộ' },
          { t: 'Spine, leaf', s: 'switch trong data center' },
          { t: 'Máy chủ, lưu trữ', s: 'ứng dụng, cơ sở dữ liệu' },
        ] },
        { label: 'Điện', tone: 'power', nodes: [
          { t: 'Lưới, máy phát' }, { t: 'ATS, tủ hạ thế' }, { t: 'UPS, ắc quy' }, { t: 'PDU trong rack', s: 'nguồn A và B' },
        ] },
        { label: 'Lạnh', tone: 'cooling', nodes: [
          { t: 'Chiller, tháp' }, { t: 'Bơm nước' }, { t: 'CRAH', s: 'thổi khí lạnh' }, { t: 'Mặt trước rack', s: 'máy chủ hút khí vào' },
        ] },
      ],
    },
  },
  'pillars-lanes': {
    alt: 'Ba chuỗi điện, lạnh, mạng gặp nhau ở rack, và lớp hệ thống hỗ trợ bên dưới',
    caption: 'Ba chuỗi chính kết thúc ở cùng một chỗ: rack. Bên dưới là các hệ hỗ trợ (giám sát điện nhẹ, an ninh, phòng cháy, chiếu sáng, tòa nhà) không nằm trong chuỗi nào nhưng thiếu chúng thì không biết ba chuỗi đang chạy ra sao.',
    spec: {
      kind: 'lanes',
      lanes: [
        { label: 'Điện', tone: 'power', nodes: [{ t: 'Lưới điện' }, { t: 'ATS, tủ hạ thế' }, { t: 'UPS' }, { t: 'PDU' }, { t: 'Rack', tone: 'primary' }] },
        { label: 'Lạnh', tone: 'cooling', nodes: [{ t: 'Chiller' }, { t: 'Bơm' }, { t: 'CRAH' }, { t: 'Khí vào rack', s: 'nước ấm quay về' }, { t: 'Rack', tone: 'primary' }] },
        { label: 'Mạng', tone: 'network', nodes: [{ t: 'Nhà mạng' }, { t: 'MMR' }, { t: 'Spine' }, { t: 'Leaf' }, { t: 'Rack', tone: 'primary' }] },
        { label: 'Hỗ trợ', tone: 'neutral', nodes: [{ t: 'Tòa nhà, kết cấu' }, { t: 'Giám sát (BMS, DCIM)' }, { t: 'An ninh ra vào' }, { t: 'Phòng cháy chữa cháy' }, { t: 'Chiếu sáng, thoát hiểm' }] },
      ],
    },
  },
  'dc-types': {
    alt: 'So sánh bốn loại data center theo ai sở hữu thiết bị IT và ai vận hành hạ tầng',
    caption: 'Cách phân loại hữu ích cho NOC không phải kích thước mà là hai câu hỏi: ai sở hữu thiết bị IT, và ai vận hành hạ tầng bên dưới. Hai câu hỏi này quyết định câu đầu tiên bạn hỏi khi có sự cố.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'Doanh nghiệp', s: 'enterprise', tone: 'primary', rows: [
          { k: 'Chủ thiết bị IT', v: 'Chính tổ chức đó' }, { k: 'Vận hành hạ tầng', v: 'Chính tổ chức đó' },
          { k: 'Ví dụ', v: 'Data center riêng của một ngân hàng' }, { k: 'Câu hỏi khi có sự cố', v: 'Ứng dụng nào ngừng, ai là chủ?' } ] },
        { t: 'Colocation', s: 'thuê chỗ', tone: 'network', rows: [
          { k: 'Chủ thiết bị IT', v: 'Từng khách hàng' }, { k: 'Vận hành hạ tầng', v: 'Nhà cung cấp colocation' },
          { k: 'Ví dụ', v: 'Khách thuê rack, lồng (cage) hoặc phòng' }, { k: 'Câu hỏi khi có sự cố', v: 'Khách nào bị ảnh hưởng, SLA nói gì?' } ] },
        { t: 'Hyperscale', s: 'quy mô rất lớn', tone: 'power', rows: [
          { k: 'Chủ thiết bị IT', v: 'Nhà vận hành đám mây' }, { k: 'Vận hành hạ tầng', v: 'Chính nhà đó' },
          { k: 'Ví dụ', v: 'Các trung tâm rất lớn của nhà cung cấp cloud' }, { k: 'Đặc điểm', v: 'Mở rộng theo từng khối giống hệt nhau' } ] },
        { t: 'Edge', s: 'gần người dùng', tone: 'cooling', rows: [
          { k: 'Chủ thiết bị IT', v: 'Tùy trường hợp' }, { k: 'Vận hành hạ tầng', v: 'Tùy trường hợp' },
          { k: 'Ví dụ', v: 'Phòng nhỏ đặt gần người dùng' }, { k: 'Mục đích', v: 'Giảm độ trễ' } ] },
      ],
    },
  },
  'roles-hub': {
    alt: 'NOC ở giữa và các đội mà NOC làm việc cùng',
    caption: 'NOC là đầu mối nhận mọi cảnh báo, nên làm việc với hầu hết các đội. Biết đội nào lo việc gì giúp gọi đúng người ngay lần đầu. Tên chức danh khác nhau theo công ty.',
    spec: {
      kind: 'hub',
      center: { t: 'NOC', s: 'giám sát, phân loại, điều phối xử lý sự cố', tone: 'ok' },
      around: [
        { t: 'Vận hành cơ sở', s: 'điện, lạnh, tòa nhà, bảo trì', tone: 'power' },
        { t: 'Mạng và hạ tầng', s: 'mạng lõi, nhà mạng, cross-connect', tone: 'network' },
        { t: 'Hệ thống và lưu trữ', s: 'máy chủ, ảo hóa, sao lưu', tone: 'primary' },
        { t: 'An ninh vật lý', s: 'bảo vệ, ra vào, camera', tone: 'alert' },
        { t: 'SOC, an ninh thông tin', s: 'lưu lượng bất thường' },
        { t: 'Khách hàng, hỗ trợ', s: 'yêu cầu, báo sự cố, thông báo bảo trì' },
        { t: 'Kỹ thuật và dự án', s: 'thiết kế, mở rộng, nghiệm thu' },
        { t: 'Ban quản lý', s: 'sự cố P1, nhà cung cấp' },
      ],
    },
  },
  'evolution-timeline': {
    alt: 'Dòng thời gian bảy thời kỳ từ máy tính lớn đến AI',
    caption: 'Mỗi thời kỳ để lại một thứ mà ngày nay vẫn còn trong data center: sàn nâng từ phòng máy tính lớn, rack 19 inch từ thời máy chủ nhỏ, Tier từ thời Internet bùng nổ, rồi làm mát chất lỏng từ AI. Mốc thời gian là bức tranh chung, không phải niên đại chính xác.',
    spec: {
      kind: 'timeline',
      items: [
        { when: 'Giữa thế kỷ 20', t: 'Máy tính lớn (mainframe)', s: 'Một máy lớn trong phòng riêng. Để lại: sàn nâng, điều hòa chuyên dụng, nguồn riêng.', tone: 'neutral' },
        { when: 'Thập niên 1990', t: 'Máy chủ - khách (client-server)', s: 'Mỗi ứng dụng một máy rẻ. Để lại: rack 19 inch, phòng máy mọc khắp nơi.', tone: 'primary' },
        { when: 'Khoảng năm 2000', t: 'Bùng nổ Internet', s: 'Hosting, colocation, đòi hỏi sẵn sàng. Để lại: Tier, TIA-942, công ty colocation.', tone: 'network' },
        { when: 'Thập niên 2000', t: 'Ảo hóa', s: 'Một máy vật lý chạy nhiều máy ảo. Để lại: mật độ rack tăng, tải biến động hơn.', tone: 'ok' },
        { when: 'Thập niên 2010', t: 'Đám mây công cộng, hyperscale', s: 'Thuê theo giờ. Để lại: cơ sở cực lớn, tự động hóa, quan tâm PUE.', tone: 'cooling' },
        { when: 'Edge và 5G', t: 'Xử lý gần người dùng', s: 'Nhiều cơ sở nhỏ, ít người, giám sát từ xa.', tone: 'power' },
        { when: 'Từ đầu thập niên 2020', t: 'AI và tính toán hiệu năng cao', s: 'GPU, rack chục đến trăm kW. Để lại: làm mát chất lỏng, điện là điểm nghẽn.', tone: 'alert' },
      ],
    },
  },
  'floor-plan': {
    alt: 'Mặt bằng data center nhìn từ trên xuống',
    caption: 'Mặt bằng minh họa. Vùng cam (điện), xanh dương (lạnh), tím (mạng) là grey space; phòng máy với các dãy rack là white space. Rack xếp xen kẽ hành lang lạnh và nóng; MMR tách khỏi phòng máy để cáp nhà mạng vào mà khách ngoài không phải đi qua phòng máy.',
    spec: { kind: 'custom', id: 'floor-plan' },
  },
  'security-layers': {
    alt: 'Các lớp an ninh vật lý đi từ ngoài vào trong',
    caption: 'Phòng thủ theo chiều sâu (defense in depth): mỗi lớp cần quyền riêng, nên một thẻ vào được sảnh chưa chắc vào được phòng máy, càng chưa chắc mở được rack.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Hàng rào, cổng', s: 'lớp ngoài cùng', tone: 'neutral' },
        { t: 'Sảnh, bảo vệ', s: 'đăng ký, nhận thẻ', tone: 'primary' },
        { t: 'Hành lang', s: 'chỉ nhân viên và khách có người dẫn', tone: 'primary' },
        { t: 'Phòng máy', s: 'quyền riêng theo khu', tone: 'alert' },
        { t: 'Từng rack', s: 'khóa rack của khách', tone: 'alert' },
      ],
      loop: 'Đi từ ngoài vào trong: mỗi lớp là một điểm kiểm soát và một nhật ký ra vào.',
    },
  },
  'rack-elevation': {
    alt: 'Rack 42U nhìn từ phía trước với các loại thiết bị và hai PDU',
    caption: 'Một rack 42U minh họa: switch ToR trên cùng, máy chủ ở giữa, thiết bị nặng đặt thấp, chỗ trống được che bằng tấm che để khí nóng không chảy ngược ra mặt trước. Mỗi máy cắm hai nguồn, một vào PDU A, một vào PDU B.',
    spec: { kind: 'custom', id: 'rack-elevation' },
  },
  'label-anatomy': {
    alt: 'Tấm nhãn thiết bị minh họa với sáu mục cần đọc và cách đọc mã vị trí',
    caption: 'Nhãn nối thế giới vật lý với dữ liệu trên giám sát và ticket. Sáu mục trên tấm nhãn cho biết thiết bị là gì và chạy ở thông số nào; mã vị trí cho biết nó nằm đâu. Nhãn trong hình là ví dụ, không phải thiết bị có thật.',
    spec: { kind: 'custom', id: 'label-anatomy' },
  },
  'tier-paths': {
    alt: 'Bốn mức Tier: số đường phân phối và dự phòng',
    caption: 'Tier tăng dần theo khả năng bảo trì và chịu lỗi: từ một đường không dự phòng (I), một đường có thiết bị dự phòng (II), nhiều đường một chạy một chờ cho phép bảo trì không ngừng tải (III), đến nhiều đường cùng chạy và tách biệt, chịu được một sự cố (IV). Đây là sơ đồ ý tưởng, không phải thiết kế.',
    spec: { kind: 'custom', id: 'tier-paths' },
  },
  'redundancy-ladder': {
    alt: 'Dự phòng N, N+1, 2N, 2N+1 với ví dụ hai UPS',
    caption: 'Với tải cần 2 UPS: N không có dư nên hỏng một là mất tải; N+1 có một dư; 2N nhân đôi cả chuỗi thành hai đường A và B; 2N+1 thêm một dự phòng nữa. Dự phòng chỉ thật khi được thử và giám sát.',
    spec: { kind: 'custom', id: 'redundancy-ladder' },
  },
  'pue-split': {
    alt: 'Ba thanh minh họa PUE 2,0, 1,5, 1,2',
    caption: 'PUE là tổng điện của cơ sở chia cho điện của thiết bị IT. Cùng 100 đơn vị cho IT, PUE càng thấp thì phần điện "lãng phí" cho làm mát và tổn hao càng nhỏ. Số liệu trong hình là ví dụ minh họa.',
    spec: { kind: 'custom', id: 'pue-split' },
  },
  'lifecycle-flow': {
    alt: 'Bảy giai đoạn vòng đời data center',
    caption: 'Hạ tầng điện lạnh sống hàng chục năm, còn thiết bị IT thay sau vài năm, nên vận hành và nâng cấp kéo dài nhất. Phản hồi của NOC trong giai đoạn vận hành là dữ liệu cho lần hoạch định và thiết kế kế tiếp.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Hoạch định', s: 'nhu cầu, địa điểm, Tier', tone: 'neutral' },
        { t: 'Thiết kế', s: 'điện, lạnh, mạng, bố cục', tone: 'neutral' },
        { t: 'Xây dựng', s: 'thi công, lắp đặt', tone: 'power' },
        { t: 'Nghiệm thu', s: 'thử từng hệ, thử tích hợp', tone: 'ok' },
        { t: 'Vận hành', s: 'giám sát, bảo trì, thay đổi', tone: 'primary' },
        { t: 'Nâng cấp', s: 'thay UPS, chiller, tăng mật độ', tone: 'cooling' },
        { t: 'Cuối vòng đời', s: 'xóa dữ liệu, tháo dỡ, tái chế', tone: 'alert' },
      ],
      loop: 'Vận hành và nâng cấp lặp lại nhiều lần; bài học vận hành quay về hoạch định cho lần mở rộng sau.',
    },
  },
  'units-chain': {
    alt: 'Bốn bước nhẩm từ rack kW sang nhiệt, tấn lạnh và điện cả cơ sở',
    caption: 'Cách nhẩm nhanh một rack: điện IT bao nhiêu thì nhiệt phải mang đi bấy nhiêu; đổi sang tấn lạnh bằng cách chia 3,517; nhân PUE để biết điện cả cơ sở. Các hệ số là giá trị gần đúng để nhẩm, không dùng làm số thiết kế.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Rack 5 kW', s: 'điện cho thiết bị IT', tone: 'primary' },
        { t: '5 kW nhiệt', s: 'gần như toàn bộ điện thành nhiệt', tone: 'alert' },
        { t: 'Khoảng 1,4 RT', s: '5 chia 3,517; 1 RT khoảng 12.000 BTU/h', tone: 'cooling' },
        { t: 'Nhân PUE', s: 'PUE 1,5 thì 5 kW IT thành 7,5 kW cả cơ sở', tone: 'power' },
      ],
    },
  },
  'cascade-flow': {
    alt: 'Sự cố lan truyền từ một chớp lưới đến mất tải và hồi phục khó',
    caption: 'Phần lớn sự cố nghiêm trọng là chuỗi nhiều lỗi nhỏ nối nhau, không phải một lỗi duy nhất. Mỗi mắt xích có thể được chặn bằng bảo trì, thử dự phòng và cảnh báo có người hành động.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Lưới chớp', s: 'một sự kiện bình thường', tone: 'neutral' },
        { t: 'Ắc quy UPS yếu', s: 'không giữ đủ thời gian', tone: 'power' },
        { t: 'Máy phát chậm', s: 'ắc quy khởi động yếu', tone: 'power' },
        { t: 'UPS cạn, tải mất', s: 'thiết bị lạnh dừng', tone: 'alert' },
        { t: 'Nhiệt tăng', s: 'máy chủ tự tắt', tone: 'alert' },
        { t: 'Hồi phục khó', s: 'dòng khởi động lớn, giao tiếp chậm', tone: 'alert' },
      ],
      loop: 'Chặn được bất kỳ mắt xích nào ở trên là chặn được cả chuỗi.',
    },
  },
  'firstday-steps': {
    alt: 'Năm bước của ngày đầu vào phòng máy',
    caption: 'Khi không chắc, dừng lại và hỏi. Chưa có sự cố nào do người mới hỏi một câu thừa; rất nhiều sự cố do người mới tự đoán.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Trước khi vào', s: 'có thẻ, biết thoát hiểm, EPO, người phụ trách' },
        { t: 'Kiểm tra đồ mang theo', s: 'không đồ ăn uống, carton, chất dễ cháy' },
        { t: 'Chống tĩnh điện', s: 'vòng ESD hoặc chạm khung nối đất trước khi cầm linh kiện' },
        { t: 'Làm đúng ticket', s: 'đọc to nhãn hai đầu trước khi rút cắm' },
        { t: 'Ghi chép và báo', s: 'giờ, thiết bị, hành động; sai thì báo ngay' },
      ],
    },
  },
};
