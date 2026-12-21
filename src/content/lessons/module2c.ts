import type { Lesson } from '../types.ts';

const SRC_AC = [
  {
    title: 'Nguyên lý làm lạnh nén hơi và điều hòa không khí',
    org: 'ASHRAE Handbook (Refrigeration, HVAC Systems and Equipment), tài liệu kỹ thuật công khai của các hãng điều hòa và chiller',
    note: 'Diễn đạt lại bằng lời của tác giả. Số liệu nhiệt độ, áp suất mang tính minh họa; máy thật theo thông số hãng.',
  },
];

/** Mô-đun m2 bổ sung: bài nhập môn nguyên lý điều hòa từ đầu. */
export const MODULE2C: Lesson[] = [
  {
    id: 'm2-ac-basics',
    module: 'm2',
    title: 'Điều hòa hoạt động thế nào: giải thích từ đầu bằng ví dụ đời thường',
    summary: 'Vì sao bay hơi thì lạnh, vì sao nén thì nóng, bốn bộ phận của điều hòa, đường đi của không khí và của gas, nước ngưng, inverter, và những lỗi điều hòa hay gặp nhất.',
    minutes: 15,
    pillar: 'cooling',
    sources: SRC_AC,
    blocks: [
      { t: 'p', text: 'Điều hòa không "tạo ra lạnh". Nó chuyển nhiệt từ trong phòng ra ngoài trời, giống như bơm nước từ chỗ thấp lên chỗ cao. Muốn bơm nhiệt từ chỗ mát sang chỗ nóng hơn thì phải tốn công, và đó là lý do máy nén tiêu thụ điện. Hiểu ý này là hiểu được cả điều hòa gia đình, điều hòa chính xác của phòng máy và chiller lớn: cả ba dùng cùng một nguyên lý.' },
      { t: 'h', text: 'Hai hiện tượng vật lý quen thuộc' },
      { t: 'table', head: ['Hiện tượng', 'Bạn đã trải nghiệm', 'Điều gì xảy ra'], rows: [
        ['Bay hơi thì hút nhiệt (lạnh đi)', 'Bôi cồn lên da thấy mát; mồ hôi bay hơi làm người mát', 'Chất lỏng muốn chuyển thành hơi phải lấy nhiệt từ xung quanh, nên vật xung quanh lạnh đi'],
        ['Ngưng tụ thì tỏa nhiệt (nóng lên)', 'Hơi nước đọng trên nắp nồi nóng; nóng khi hơi nước đọng lại vào da', 'Hơi chuyển lại thành lỏng thì nhả nhiệt ra ngoài'],
        ['Nén khí thì nóng', 'Bơm xe đạp một lúc thì thân bơm nóng', 'Nén làm áp suất và nhiệt độ khí tăng'],
        ['Áp suất đổi điểm sôi', 'Ở trên núi cao nước sôi dưới 100 °C; nồi áp suất nấu ở nhiệt độ cao hơn', 'Áp suất thấp thì chất lỏng sôi ở nhiệt độ thấp; áp suất cao thì sôi ở nhiệt độ cao'],
      ] },
      { t: 'p', text: 'Điều hòa dùng một chất đặc biệt gọi là môi chất lạnh (refrigerant, thường gọi là gas), có điểm sôi rất thấp ở áp suất thường. Chỉ cần thay đổi áp suất, ta ép nó sôi ở nhiệt độ lạnh (để hút nhiệt phòng) hoặc ngưng ở nhiệt độ nóng (để thải nhiệt ra ngoài).' },
      { t: 'h', text: 'Bốn bộ phận và một vòng khép kín' },
      { t: 'sim', id: 'refrig-cycle' },
      { t: 'ol', items: [
        'Dàn lạnh (bình bay hơi, evaporator): gas lỏng áp suất thấp chảy qua dàn ống. Quạt thổi không khí nóng của phòng qua dàn. Gas sôi và hút nhiệt của không khí, không khí được làm lạnh.',
        'Máy nén (compressor): hút hơi gas áp suất thấp, nén lên áp suất cao. Gas nóng lên rất nhiều. Đây là "quả tim" và là thiết bị tiêu thụ nhiều điện nhất.',
        'Dàn nóng (bình ngưng, condenser): hơi gas nóng áp suất cao đi qua dàn ống bên ngoài. Quạt thổi không khí ngoài trời qua dàn. Gas nhả nhiệt cho không khí ngoài và ngưng thành lỏng.',
        'Van tiết lưu (expansion device): lỏng áp suất cao đi qua chỗ hẹp, áp suất tụt mạnh, một phần bay hơi ngay và gas lạnh đi. Có loại ống mao dẫn đơn giản, có loại van điện tử (EEV) điều chỉnh chính xác.',
      ] },
      { t: 'note', kind: 'tip', title: 'Mẹo nhớ', text: 'Đường đi là: Lạnh thu nhiệt (dàn lạnh) rồi Nén lên (máy nén) rồi Nóng thải nhiệt (dàn nóng) rồi Tiết lưu xuống (van). Nhiệt đi vào ở dàn lạnh và đi ra ở dàn nóng, cộng thêm phần điện của máy nén. Vì thế dàn nóng luôn tỏa nhiều nhiệt hơn lượng nhiệt phòng bị lấy.' },
      { t: 'h', text: 'Điều hòa treo tường (split) nhìn từ ngoài' },
      { t: 'table', head: ['Bộ phận thấy được', 'Nằm ở', 'Vai trò'], rows: [
        ['Dàn lạnh trong nhà', 'Máy treo tường', 'Dàn ống bay hơi, quạt, lưới lọc bụi, cánh đảo gió, cảm biến nhiệt độ, bảng điều khiển'],
        ['Dàn nóng ngoài trời', 'Máy đặt ngoài', 'Máy nén, dàn ngưng, quạt, mạch điều khiển'],
        ['Hai ống đồng bọc cách nhiệt', 'Nối hai dàn', 'Ống nhỏ dẫn gas lỏng, ống lớn dẫn hơi gas về máy nén (ống lớn thường lạnh và đọng nước)'],
        ['Ống thoát nước ngưng', 'Từ dàn lạnh', 'Dẫn nước đọng trên dàn lạnh ra ngoài'],
        ['Dây điện và dây tín hiệu', 'Giữa hai dàn', 'Cấp điện và điều khiển'],
      ] },
      { t: 'h', text: 'Vì sao có nước chảy ra' },
      { t: 'p', text: 'Dàn lạnh có bề mặt rất lạnh (thấp hơn điểm sương của không khí phòng), nên hơi nước trong không khí ngưng thành nước trên dàn, như giọt nước bám ngoài cốc nước đá. Điều hòa vì vậy cũng hút ẩm. Nước rơi xuống khay và theo ống thoát ra ngoài. Ống thoát tắc là nguyên nhân hàng đầu khiến điều hòa nhỏ nước vào phòng.' },
      { t: 'h', text: 'Cách máy tự điều chỉnh' },
      { t: 'ul', items: [
        'Máy thường (on/off): máy nén chạy hết công suất cho đến khi phòng đạt nhiệt độ cài, rồi tắt, rồi lại bật khi nóng lên. Nhiệt độ dao động, tốn điện khi khởi động lại.',
        'Máy inverter: dùng biến tần đổi tốc độ máy nén theo tải; chạy chậm khi gần đạt nhiệt độ. Nhiệt độ ổn định hơn, tiết kiệm điện hơn. Cùng nguyên lý với biến tần cho quạt và bơm ở chiller.',
        'Hai chiều (heat pump): thêm van đảo chiều để hai dàn đổi vai trò, dàn trong nhà thải nhiệt để sưởi ấm. Ít dùng ở Việt Nam nhưng là nguyên lý của bơm nhiệt.',
        'Chế độ hút ẩm (dry): chạy để giảm độ ẩm nhiều hơn là hạ nhiệt độ.',
      ] },
      { t: 'h', text: 'Từ điều hòa gia đình đến chiller' },
      { t: 'table', head: ['Hệ thống', 'Nơi thu nhiệt', 'Nơi thải nhiệt', 'Ghi chú'], rows: [
        ['Điều hòa split', 'Không khí phòng', 'Không khí ngoài trời', 'Một vòng gas riêng cho mỗi máy'],
        ['CRAC (điều hòa chính xác giãn nở trực tiếp)', 'Không khí phòng máy', 'Không khí ngoài hoặc nước giải nhiệt', 'Vòng gas nằm gọn trong tủ'],
        ['Chiller và CRAH', 'Chiller làm lạnh nước; CRAH dùng nước để làm lạnh không khí phòng', 'Nước giải nhiệt lên tháp hoặc không khí', 'Vòng gas chỉ ở chiller; cả tòa nhà dùng chung nước lạnh'],
      ] },
      { t: 'note', kind: 'colo', title: 'Vì sao phòng máy không dùng điều hòa dân dụng', text: 'Điều hòa dân dụng thiết kế cho người: hút ẩm nhiều, gió ít, chạy từng đợt, không dự phòng. Tải IT là nhiệt khô, cần lượng gió lớn, chạy 24/7. Xem bài điều hòa chính xác và bài CRAH, CRAC.' },
      { t: 'h', text: 'Con số minh họa' },
      { t: 'ul', items: [
        'Gas ở dàn lạnh sôi ở khoảng vài độ C đến chục độ C; không khí ra khỏi dàn thường khoảng chục độ C.',
        'Ở dàn nóng gas ngưng ở nhiệt độ cao hơn nhiệt độ ngoài trời một khoảng (thường cao hơn khoảng chục độ).',
        'Vì phải thải nhiệt ra không khí nóng, trời càng nóng thì điều hòa càng tốn điện và công suất lạnh càng giảm.',
      ] },
      { t: 'note', kind: 'verify', title: 'Con số cụ thể', text: 'Nhiệt độ và áp suất làm việc phụ thuộc loại môi chất (R32, R410A, R134a, R22 cũ, môi chất mới), loại máy và hãng. Xem nhãn và tài liệu máy khi cần số thật.' },
      { t: 'h', text: 'Lỗi hay gặp và việc kiểm tra ban đầu' },
      { t: 'table', head: ['Triệu chứng', 'Nguyên nhân thường gặp', 'Kiểm tra đầu tiên (an toàn)'], rows: [
        ['Lạnh yếu, gió ít', 'Lưới lọc bụi bẩn, dàn lạnh bẩn', 'Vệ sinh lưới lọc theo lịch'],
        ['Lạnh yếu, dàn nóng nóng bất thường', 'Dàn nóng bẩn hoặc bị che chắn, thiếu thông gió quanh dàn nóng, quạt hỏng', 'Nhìn và giữ thông thoáng quanh dàn nóng; báo thợ'],
        ['Nhỏ nước trong phòng', 'Ống thoát nước tắc, độ nghiêng sai', 'Báo bảo trì; lau sàn tránh trơn trượt và tránh xa thiết bị điện'],
        ['Dàn lạnh đóng băng', 'Thiếu gió (lọc bẩn), thiếu gas, nhiệt độ cài quá thấp', 'Tắt cho tan băng, kiểm tra lọc; báo nếu lặp lại'],
        ['Máy bật tắt liên tục', 'Quá nhiệt do dàn nóng bẩn, bảo vệ áp suất, sự cố điện', 'Ghi mã lỗi, báo bảo trì'],
        ['Mã lỗi trên màn hình', 'Cảm biến, quạt, giao tiếp, bảo vệ', 'Chụp ảnh mã lỗi, tra tài liệu của hãng, báo'],
        ['Ồn bất thường, rung', 'Lỏng vít, cánh quạt va, máy nén hỏng', 'Dừng nếu có tiếng kim loại; báo bảo trì'],
      ] },
      { t: 'note', kind: 'warn', title: 'Ranh giới an toàn', text: 'NOC có thể vệ sinh lưới lọc, ghi mã lỗi, kiểm tra thông thoáng, lau nước. Không mở nắp thiết bị có điện, không nạp hay xả gas (cần chứng chỉ, và môi chất có quy định về môi trường), không bắc tắt bảo vệ. Gas lạnh xả ra có thể gây bỏng lạnh và ngạt ở nơi kín.' },
      { t: 'h', text: 'Nối với phần còn lại của mô-đun' },
      { t: 'ul', items: [
        'Muốn nhìn kỹ hơn chu trình và các chỉ số quá nhiệt, quá lạnh: xem bài Chu trình làm lạnh nén hơi.',
        'Muốn hiểu áp suất, entanpi và COP: xem bài Đồ thị P-h.',
        'Muốn biết phiên bản công nghiệp: xem bài Chiller và bài Bên trong chiller và điều hòa.',
      ] },
      { t: 'answer30', text: 'Điều hòa không tạo ra lạnh, nó bơm nhiệt từ trong phòng ra ngoài. Gas lỏng bay hơi ở dàn lạnh nên hút nhiệt của không khí phòng, máy nén nén hơi lên áp suất cao, hơi nóng ngưng thành lỏng ở dàn nóng và thải nhiệt ra ngoài, rồi van tiết lưu hạ áp để quay lại. Dàn lạnh cũng hút ẩm nên có nước ngưng. Chiller và CRAC chính xác dùng cùng nguyên lý ở quy mô lớn hơn.' },
    ],
  },
];
