// Kịch bản ca trực mô phỏng. Mỗi kịch bản có vài bước; mỗi bước có tình huống, vài lựa chọn và phản hồi.
// Đáp án mang tính thực hành chung, quy trình thật phụ thuộc nơi làm việc.

import { SCENARIOS_CERT } from './scenarios-cert.ts';

export type Verdict = 'best' | 'ok' | 'bad';
export type Level = 'rất cao' | 'cao' | 'trung bình';

export interface Choice { text: string; verdict: Verdict; feedback: string }
export interface Line { time: string; level: 'info' | 'warn' | 'crit'; text: string }
export interface Step { situation: string; console: Line[]; choices: Choice[]; lesson?: string }
export interface Scenario {
  id: string;
  title: string;
  pillar: 'power' | 'cooling' | 'network' | 'safety' | 'ops';
  priority: string;
  intro: string;
  steps: Step[];
  takeaway: string;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'mat-luoi',
    title: 'Mất lưới điện lúc 02:14',
    pillar: 'power',
    priority: 'P1 nếu tải bị ảnh hưởng',
    intro: 'Bạn đang trực đêm. Màn hình giám sát bắt đầu nháy đỏ.',
    steps: [
      {
        situation: 'Nhiều cảnh báo bật lên cùng lúc. Việc đầu tiên bạn làm là gì?',
        console: [
          { time: '02:14:03', level: 'crit', text: 'Mất nguồn lưới tại tủ MSB-1' },
          { time: '02:14:03', level: 'warn', text: 'UPS-A, UPS-B: chuyển sang ắc quy' },
          { time: '02:14:05', level: 'info', text: 'ATS-1: ra lệnh khởi động máy phát' },
          { time: '02:14:18', level: 'info', text: 'Máy phát GEN-1: đang chạy, điện áp ổn định' },
        ],
        choices: [
          { text: 'Xác minh cả chuỗi: lưới mất thật chưa, máy phát đã lên chưa, ATS đã chuyển chưa, UPS còn bao lâu; ghi giờ.', verdict: 'best', feedback: 'Đúng. Đi theo chuỗi điện giúp biết bước nào đã xảy ra và bước nào chưa, rồi mới quyết định leo thang.' },
          { text: 'Gọi ngay toàn bộ khách hàng báo mất điện.', verdict: 'bad', feedback: 'Quá sớm và chưa biết tải có bị ảnh hưởng không. Xác minh trước, thông báo đúng nội dung sau.' },
          { text: 'Tắt tiếng cảnh báo và chờ vài phút xem điện có tự về không.', verdict: 'bad', feedback: 'Chờ không phải là kế hoạch. Mất lưới cần xác nhận chuỗi dự phòng đang làm việc.' },
        ],
      },
      {
        situation: 'Máy phát đã chạy nhưng ATS vẫn chưa chuyển tải sang máy phát. UPS báo còn khoảng 11 phút.',
        console: [
          { time: '02:15:10', level: 'crit', text: 'ATS-1: chờ chuyển, không chuyển được' },
          { time: '02:15:12', level: 'warn', text: 'UPS-A: còn 11 phút ắc quy' },
          { time: '02:15:12', level: 'warn', text: 'UPS-B: còn 11 phút ắc quy' },
        ],
        choices: [
          { text: 'Leo thang khẩn cho kỹ sư điện trực và quản lý ca, nêu rõ: máy phát chạy, ATS không chuyển, UPS còn 11 phút; ghi đồng hồ đếm ngược.', verdict: 'best', feedback: 'Đúng. Thông tin đủ ngắn gọn để người nhận hành động ngay, và có mốc thời gian.' },
          { text: 'Tự đến tủ ATS và chuyển tay để cứu tình hình.', verdict: 'bad', feedback: 'Thao tác tủ điện chỉ do người được ủy quyền, theo MOP và an toàn. Tự làm có thể gây hồ quang hoặc nối hai nguồn.' },
          { text: 'Leo thang nhưng chỉ nói "mất điện".', verdict: 'ok', feedback: 'Có leo thang là tốt, nhưng thiếu thông tin quan trọng nên người nhận mất thời gian hỏi lại.' },
        ],
      },
      {
        situation: 'Kỹ sư điện đang trên đường. Quản lý ca yêu cầu bạn thông báo khách hàng. Nội dung nào đúng?',
        console: [
          { time: '02:17:40', level: 'info', text: 'Kỹ sư điện xác nhận đang đến, dự kiến 12 phút' },
          { time: '02:17:45', level: 'warn', text: 'UPS còn 8 phút' },
        ],
        choices: [
          { text: 'Đang có sự cố nguồn lưới tại cơ sở; máy phát đã chạy, đang xử lý chuyển nguồn; tải hiện chạy bằng UPS; sẽ cập nhật lúc 02:35 hoặc sớm hơn nếu có thay đổi.', verdict: 'best', feedback: 'Đúng: chuyện gì, đang làm gì, khi nào cập nhật. Không hứa giờ khôi phục khi chưa chắc.' },
          { text: 'Sự cố nhỏ, sẽ xong trong 5 phút, không cần lo.', verdict: 'bad', feedback: 'Hứa giờ khôi phục khi chưa biết là sai lầm; nếu trễ, niềm tin của khách sẽ giảm.' },
          { text: 'Chưa thông báo vì chưa biết nguyên nhân.', verdict: 'bad', feedback: 'Không cần biết nguyên nhân mới thông báo. Khách cần biết có ảnh hưởng và khi nào có tin tiếp theo.' },
        ],
      },
    ],
    takeaway: 'Mất lưới: xác minh cả chuỗi, leo thang sớm với thông tin có số, không thao tác tủ điện khi không được phép, thông báo đúng ba điều.',
  },
  {
    id: 'ro-nuoc',
    title: 'Rò nước dưới sàn nâng và nhiệt độ lối nóng tăng',
    pillar: 'cooling',
    priority: 'P2, có thể lên P1',
    intro: 'Giữa buổi chiều, hai cảnh báo xuất hiện gần nhau ở cùng khu vực.',
    steps: [
      {
        situation: 'Hai cảnh báo cùng lúc. Bạn nên làm gì trước?',
        console: [
          { time: '15:41:20', level: 'warn', text: 'Cảm biến rò nước dưới sàn, khu C-04: có nước' },
          { time: '15:41:55', level: 'warn', text: 'CRAH-C3: cảnh báo van điều khiển' },
          { time: '15:43:10', level: 'info', text: 'Nhiệt độ lối lạnh dãy C: 23,5 °C (bình thường)' },
        ],
        choices: [
          { text: 'Xác định vị trí trên bản đồ cảm biến, xem camera nếu có, báo bộ phận lạnh và an toàn, theo dõi nhiệt độ dãy C.', verdict: 'best', feedback: 'Đúng. Nước gần điện là nguy hiểm, nên báo đúng người và theo dõi tác động lên làm mát.' },
          { text: 'Đi xuống ngay, mở ô sàn và lau nước.', verdict: 'bad', feedback: 'Nước gần cáp điện có thể nguy hiểm. Không tự xử lý khi chưa được hướng dẫn và chưa biết nguồn nước.' },
          { text: 'Ghi nhận và chờ cảnh báo tiếp theo.', verdict: 'bad', feedback: 'Rò nước có thể tăng nhanh. Báo sớm rẻ hơn nhiều so với hậu quả.' },
        ],
      },
      {
        situation: 'Kỹ thuật viên lạnh xác nhận một đường ống nối CRAH-C3 bị rò. Họ cần đóng van cấp nước cho CRAH-C3 và hỏi bạn tình hình làm mát.',
        console: [
          { time: '15:52:00', level: 'info', text: 'Dãy C: 25,0 °C, đang tăng chậm' },
          { time: '15:52:02', level: 'info', text: 'CRAH-C1, C2, C4: tải 78 phần trăm' },
          { time: '15:52:05', level: 'info', text: 'Cấu hình: N+1 cho dãy C' },
        ],
        choices: [
          { text: 'Báo: còn ba CRAH chạy, dự phòng N+1 đang dùng, nhiệt độ lối lạnh 25,0 °C và tăng chậm; đề nghị đóng van C3 và chúng ta theo dõi từng vài phút.', verdict: 'best', feedback: 'Đúng. Thông tin gọn, có số liệu; đóng van cô lập sự cố trong khi dự phòng gánh tải.' },
          { text: 'Yêu cầu không đóng van vì sẽ mất một CRAH.', verdict: 'bad', feedback: 'Để rò tiếp là rủi ro lớn hơn. Dự phòng N+1 tồn tại chính để cho phép cô lập thiết bị lỗi.' },
          { text: 'Nói "không rõ" vì không phải việc của NOC.', verdict: 'bad', feedback: 'NOC có dữ liệu giám sát; cung cấp thông tin làm mát cho đội hiện trường là việc cần thiết.' },
        ],
      },
      {
        situation: 'Sau khi đóng van, nhiệt độ lối lạnh dãy C là 26,3 °C và vẫn tăng nhẹ; ngưỡng cảnh báo là 27 °C. Một khách báo "rack của tôi nóng".',
        console: [
          { time: '16:03:00', level: 'warn', text: 'Dãy C: 26,3 °C' },
          { time: '16:03:30', level: 'info', text: 'Ticket khách: rack C-12 nóng' },
        ],
        choices: [
          { text: 'Trả lời khách: có sự cố làm mát cục bộ đang xử lý, nhiệt độ hiện tại, bạn đang theo dõi sát và sẽ cập nhật sau 15 phút; đồng thời báo quản lý và hỏi có thể giảm tải nhiệt hoặc chạy thêm làm mát không.', verdict: 'best', feedback: 'Đúng. Trung thực, có số, có mốc cập nhật, và bạn chủ động tìm phương án giảm rủi ro.' },
          { text: 'Nói khách là rack không nóng.', verdict: 'bad', feedback: 'Không trung thực với dữ liệu. Khách có thể đo ở rack của họ.' },
          { text: 'Chỉ trả lời "đã nhận ticket".', verdict: 'ok', feedback: 'Quá ít. Khách đang lo; đưa thông tin thật và mốc cập nhật sẽ giữ được niềm tin.' },
        ],
      },
    ],
    takeaway: 'Rò nước: báo đúng người, không tự xử lý gần điện, cô lập thiết bị lỗi nhờ dự phòng, thông tin làm mát cụ thể cho đội hiện trường và khách.',
  },
  {
    id: 'bao-tri-xung-dot',
    title: 'Nhà thầu đến bảo trì khi nhánh còn lại có cảnh báo',
    pillar: 'ops',
    priority: 'Quản lý thay đổi và rủi ro',
    intro: 'Một thay đổi đã được duyệt hôm trước: nhà thầu bảo trì UPS-A lúc 10:00. Bạn nhận ca lúc 09:30.',
    steps: [
      {
        situation: 'Khi xem bàn giao và màn hình, bạn thấy UPS-B có cảnh báo ắc quy. Nhà thầu đã đến cổng.',
        console: [
          { time: '09:32:00', level: 'warn', text: 'UPS-B: cảnh báo một chuỗi ắc quy, điện áp thấp' },
          { time: '09:32:10', level: 'info', text: 'CHG-2041: bảo trì UPS-A, 10:00 đến 12:00, đã duyệt' },
          { time: '09:32:15', level: 'info', text: 'Ca trước ghi: UPS-B cảnh báo từ 07:50, chưa có người xử lý' },
        ],
        choices: [
          { text: 'Báo ngay kỹ sư điện và quản lý ca: nếu cô lập UPS-A trong lúc UPS-B yếu thì chỉ còn một đường yếu. Đề nghị tạm hoãn bắt đầu bảo trì cho đến khi UPS-B được kiểm tra.', verdict: 'best', feedback: 'Đúng. Trước khi cô lập một nhánh phải xác nhận nhánh còn lại khỏe. Bảo trì đã duyệt không có nghĩa là luôn đủ điều kiện làm.' },
          { text: 'Cho nhà thầu vào và bắt đầu vì thay đổi đã được duyệt.', verdict: 'bad', feedback: 'Duyệt xảy ra trước khi có cảnh báo. Điều kiện đã thay đổi, nên phải đánh giá lại rủi ro.' },
          { text: 'Tự quyết định hủy thay đổi.', verdict: 'ok', feedback: 'Hướng đi đúng nhưng quyết định hoãn hay hủy thuộc người có thẩm quyền; NOC báo và đề xuất.' },
        ],
      },
      {
        situation: 'Quản lý ca đồng ý hoãn tới khi kiểm tra UPS-B. Nhà thầu phàn nàn vì đã đến sớm. Bạn xử lý thế nào?',
        console: [
          { time: '09:50:00', level: 'info', text: 'Quản lý ca: tạm dừng CHG-2041 để kiểm tra UPS-B' },
          { time: '09:50:30', level: 'info', text: 'Nhà thầu đang chờ ở khu lễ tân' },
        ],
        choices: [
          { text: 'Giải thích ngắn gọn lý do an toàn, cho biết khi nào có cập nhật, hỏi họ có thể chờ hay quay lại, ghi lại trong ticket thay đổi.', verdict: 'best', feedback: 'Đúng. Lịch sự, rõ lý do, và để lại bằng chứng trong hồ sơ thay đổi.' },
          { text: 'Nói nhà thầu cứ làm một phần ít rủi ro.', verdict: 'bad', feedback: 'Không có phần nào được thực hiện khi chưa có phê duyệt lại.' },
          { text: 'Đuổi nhà thầu về mà không nói gì.', verdict: 'bad', feedback: 'Thiếu chuyên nghiệp và không ghi lại; ảnh hưởng quan hệ nhà thầu.' },
        ],
      },
    ],
    takeaway: 'Thay đổi đã duyệt vẫn phải kiểm tra điều kiện trước khi làm: nhánh còn lại phải khỏe. Báo, đề xuất, ghi lại.',
  },
  {
    id: 'loi-mang',
    title: 'Khách báo mạng chậm, cổng uplink lỗi CRC',
    pillar: 'network',
    priority: 'P3, có thể lên P2',
    intro: 'Ticket đến từ một khách colocation, cùng lúc có cảnh báo trên một switch leaf.',
    steps: [
      {
        situation: 'Khách báo kết nối chậm từ rack E-07. Bạn nhìn thấy cảnh báo từ switch leaf E-LEAF-1.',
        console: [
          { time: '11:20:00', level: 'info', text: 'Ticket: rack E-07 mạng chậm, mất gói ngắt quãng' },
          { time: '11:20:30', level: 'warn', text: 'E-LEAF-1 Eth1/49 (uplink): CRC errors tăng nhanh' },
          { time: '11:20:30', level: 'info', text: 'E-LEAF-1 Eth1/50 (uplink): bình thường' },
        ],
        choices: [
          { text: 'Xem bộ đếm lỗi và mức ánh sáng quang của Eth1/49, so với Eth1/50, xem có phải một liên kết suy giảm không; kiểm tra có thay đổi gần đây.', verdict: 'best', feedback: 'Đúng. CRC tăng thường là vấn đề lớp vật lý như đầu quang bẩn, module hoặc cáp suy giảm. So sánh hai uplink giúp khoanh vùng.' },
          { text: 'Khởi động lại switch leaf ngay.', verdict: 'bad', feedback: 'Khởi động lại gây gián đoạn cho tất cả rack dưới switch và không sửa lỗi vật lý.' },
          { text: 'Báo khách "lỗi từ phía bạn".', verdict: 'bad', feedback: 'Chưa có bằng chứng. Dữ liệu cho thấy lỗi ở uplink của chúng ta.' },
        ],
      },
      {
        situation: 'Mức ánh sáng thu của Eth1/49 thấp hơn nhiều so với Eth1/50. ECMP vẫn đang chia tải qua cả hai đường.',
        console: [
          { time: '11:28:00', level: 'warn', text: 'Eth1/49: Rx power thấp bất thường' },
          { time: '11:28:10', level: 'info', text: 'Eth1/50: Rx power bình thường' },
        ],
        choices: [
          { text: 'Chuyển cho đội mạng với dữ liệu so sánh, đề xuất kiểm tra và làm sạch đầu quang hoặc thay module theo thay đổi được duyệt; trong lúc chờ giữ đường còn lại ổn định.', verdict: 'best', feedback: 'Đúng. Đội mạng xử lý theo thay đổi được duyệt; thông tin cụ thể giúp họ làm nhanh. Cẩn thận không làm ảnh hưởng đường còn lại.' },
          { text: 'Tự rút và cắm lại cáp quang tại phòng máy ngay.', verdict: 'bad', feedback: 'Có thể làm đường còn lại chịu cả tải và gây thêm gián đoạn; cần thay đổi được duyệt và người có thẩm quyền.' },
          { text: 'Tắt cổng Eth1/49 ngay không báo ai.', verdict: 'ok', feedback: 'Có thể là biện pháp giảm ảnh hưởng, nhưng chỉ khi được duyệt và biết đường còn lại đủ tải; không nên làm âm thầm.' },
        ],
      },
    ],
    takeaway: 'Mạng chậm kèm CRC: nghĩ lớp vật lý trước, so sánh với liên kết tốt, thay đổi qua quy trình, không khởi động lại bừa.',
  },
  {
    id: 'an-ninh',
    title: 'Người lạ đi theo khách vào khu rack',
    pillar: 'safety',
    priority: 'Sự cố an ninh vật lý',
    intro: 'Bạn thấy trên camera một người đi theo sát khách qua cửa kiểm soát ra vào, không quẹt thẻ.',
    steps: [
      {
        situation: 'Người đó đã vào khu vực phòng máy. Bạn nên làm gì?',
        console: [
          { time: '14:05:12', level: 'warn', text: 'Cửa C-2: 1 lần quẹt thẻ, 2 người đi qua' },
          { time: '14:05:20', level: 'info', text: 'Camera D-3: người không đeo thẻ khách trong khu rack' },
        ],
        choices: [
          { text: 'Gọi an ninh vật lý và nhân viên gần nhất kiểm tra ngay (không đối đầu một mình), giữ camera theo dõi, ghi lại thời gian và vị trí.', verdict: 'best', feedback: 'Đúng. Người đi theo (tailgating) là rủi ro thật; đưa người có thẩm quyền đến xác minh, không đối đầu một mình.' },
          { text: 'Chạy xuống và quát hỏi.', verdict: 'bad', feedback: 'Có thể gây nguy hiểm và không đúng quy trình. NOC không phải lực lượng an ninh.' },
          { text: 'Chờ xem người đó có làm gì không.', verdict: 'bad', feedback: 'Cho người lạ ở khu vực nhạy cảm là rủi ro lớn. Cần xác minh sớm.' },
        ],
      },
      {
        situation: 'An ninh xác nhận người đó là bạn đồng nghiệp của khách, không đăng ký. Khách nói "chỉ vào xem máy một lát".',
        console: [
          { time: '14:11:00', level: 'info', text: 'An ninh: người không có giấy phép, đi cùng khách C-xyz' },
        ],
        choices: [
          { text: 'Mời người đó ra khu tiếp khách và đăng ký theo quy trình; người nào chưa được duyệt thì không vào; ghi sự việc và báo quản lý, nhắc khách về quy định.', verdict: 'best', feedback: 'Đúng. Quy trình áp dụng với mọi người; ghi lại để có bằng chứng và rút kinh nghiệm.' },
          { text: 'Cho phép vì khách là khách VIP.', verdict: 'bad', feedback: 'Ngoại lệ là kẽ hở. An ninh vật lý phải nhất quán.' },
          { text: 'Phớt lờ vì không có thiệt hại.', verdict: 'bad', feedback: 'Suýt xảy ra vẫn phải báo và học để phòng lần sau.' },
        ],
      },
    ],
    takeaway: 'An ninh: không đối đầu một mình, gọi người có thẩm quyền, áp dụng quy trình nhất quán, ghi lại mọi việc kể cả suýt xảy ra.',
  },
  {
    id: 'bao-khoi',
    title: 'Báo khói sơ cấp trong phòng UPS',
    pillar: 'safety',
    priority: 'Khẩn, theo EOP cháy',
    intro: 'Hệ thống hút khói sớm báo mức thấp ở phòng UPS.',
    steps: [
      {
        situation: 'Hệ thống phát hiện khói sớm báo mức cảnh báo (pre-alarm) ở phòng UPS. Chưa có báo cháy chính thức. Bạn làm gì?',
        console: [
          { time: '03:22:10', level: 'warn', text: 'VESDA phòng UPS: mức cảnh báo 1 (Alert)' },
          { time: '03:22:30', level: 'info', text: 'Báo cháy thông thường: bình thường' },
          { time: '03:22:35', level: 'info', text: 'UPS-A: không có cảnh báo' },
        ],
        choices: [
          { text: 'Theo quy trình cháy: xem camera, gọi an ninh hoặc kỹ thuật viên đến kiểm tra an toàn tại chỗ, báo quản lý ca, chuẩn bị sẵn thông tin PCCC; theo dõi mức tiếp theo.', verdict: 'best', feedback: 'Đúng. Phát hiện sớm cho thời gian để xác minh. Người kiểm tra tại chỗ theo quy trình an toàn.' },
          { text: 'Bấm EPO ngay để chắc chắn.', verdict: 'bad', feedback: 'EPO cắt cả phòng máy, gây mất dịch vụ lớn. Chỉ dùng đúng tình huống theo quy trình khi có nguy hiểm tính mạng hoặc cháy lan.' },
          { text: 'Bỏ qua vì chỉ là cảnh báo mức thấp.', verdict: 'bad', feedback: 'Cảnh báo sớm có giá trị chính vì cho phép hành động trước khi bùng cháy.' },
        ],
      },
      {
        situation: 'Kỹ thuật viên đến phòng UPS, báo: mùi khét nhẹ từ khu ắc quy, một tủ ắc quy nóng bất thường, chưa có lửa.',
        console: [
          { time: '03:30:00', level: 'warn', text: 'VESDA phòng UPS: mức 2 (Action)' },
          { time: '03:30:20', level: 'info', text: 'Kỹ thuật viên: tủ ắc quy B3 nóng, mùi khét' },
        ],
        choices: [
          { text: 'Chuyển sang EOP cháy: kêu gọi hỗ trợ khẩn, báo quản lý và PCCC theo quy trình, kỹ thuật viên rời khu vực, kiểm tra dự phòng nguồn nếu cần cô lập UPS, và thông báo khách theo mẫu sự cố.', verdict: 'best', feedback: 'Đúng. Ắc quy quá nhiệt có thể dẫn đến cháy. An toàn người là ưu tiên, giám sát dự phòng và thông báo đúng quy trình.' },
          { text: 'Yêu cầu kỹ thuật viên ở lại và thử chạm vào tủ ắc quy.', verdict: 'bad', feedback: 'Nguy hiểm: điện áp cao và nguy cơ cháy nổ. Không chạm.' },
          { text: 'Chờ xem mùi khét có biến mất không.', verdict: 'bad', feedback: 'Tủ ắc quy đang nóng là dấu hiệu nguy hiểm, không chờ.' },
        ],
      },
    ],
    takeaway: 'Cháy: phát hiện sớm là cơ hội, không bấm EPO bừa bãi, an toàn người trước, theo EOP, báo đúng người đúng lúc.',
  },
  ...SCENARIOS_CERT,
];
