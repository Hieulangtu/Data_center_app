import type { Question } from '../types.ts';
import { QUESTIONS2 } from './bank2.ts';
import { QUESTIONS3 } from './bank3.ts';
import { QUESTIONS4 } from './bank4.ts';
import { QUESTIONS5 } from './bank5.ts';
import { QUESTIONS6 } from './bank6.ts';
import { QUESTIONS7 } from './bank7.ts';
import { QUESTIONS8 } from './bank8.ts';
import { QUESTIONS9 } from './bank9.ts';
import { QUESTIONS10 } from './bank10.ts';
import { QUESTIONS11 } from './bank11.ts';
import { QUESTIONS12 } from './bank12.ts';
import { QUESTIONS13 } from './bank13.ts';
import { QUESTIONS14 } from './bank14.ts';
import { QUESTIONS15 } from './bank15.ts';
import { QUESTIONS18 } from './bank18.ts';
import { QUESTIONS19 } from './bank19.ts';
import { QUESTIONS17 } from './bank17.ts';
import { QUESTIONS16 } from './bank16.ts';
import { QUESTIONS20 } from './bank20.ts';

/* ---------- Trắc nghiệm ---------- */
const MCQ: Question[] = [
  {
    id: 'q-avail-9999', pillar: 'facility', level: 1, kind: 'mcq', lessonId: 'm0-tier',
    q: 'Một hệ thống có độ sẵn sàng 99,99%. Thời gian ngừng tối đa mỗi năm xấp xỉ bao nhiêu?',
    options: ['Khoảng 8,8 giờ', 'Khoảng 52 phút', 'Khoảng 5 phút', 'Khoảng 4 ngày'],
    answer: 1,
    shortAnswer: '(1 − 0,9999) × 8.760 giờ ≈ 0,876 giờ ≈ 52,6 phút. 8,8 giờ là mức của 99,9%; 5 phút là mức của 99,999%.',
  },
  {
    id: 'q-tier3-4', pillar: 'facility', level: 2, kind: 'mcq', lessonId: 'm0-tier',
    q: 'Điểm khác cốt lõi giữa Tier III và Tier IV (Uptime Institute) là gì?',
    options: [
      'Tier III không có dự phòng, Tier IV có',
      'Tier III bảo trì được mà không ngừng tải; Tier IV còn chịu được một sự cố bất ngờ mà không mất tải',
      'Tier IV chỉ áp dụng cho hyperscale',
      'Tier III dùng máy phát, Tier IV dùng ắc quy',
    ],
    answer: 1,
    shortAnswer: 'Tier III là concurrently maintainable (bảo trì đồng thời). Tier IV là fault tolerant (chịu lỗi): chịu được một sự cố bất kỳ mà tải không bị ảnh hưởng.',
  },
  {
    id: 'q-tier-scope', pillar: 'facility', level: 2, kind: 'mcq', lessonId: 'm0-tier',
    q: 'Phân loại Tier của Uptime Institute đánh giá điều gì?',
    options: [
      'Hiệu quả năng lượng của tòa nhà',
      'Phần mềm và máy chủ chạy bên trong',
      'Cấu trúc và khả năng của hạ tầng tòa nhà (điện, lạnh, phân phối) và cách vận hành',
      'Số lượng rack trong tòa nhà',
    ],
    answer: 2,
    shortAnswer: 'Tier nói về hạ tầng site (điện, làm mát, phân phối) và khả năng vận hành, không nói về IT bên trong. Hiệu quả năng lượng là chuyện của PUE.',
  },
  {
    id: 'q-pue-calc', pillar: 'facility', level: 1, kind: 'mcq', lessonId: 'm0-pue',
    q: 'Thiết bị IT dùng 800 kW, PUE là 1,5. Tổng điện của cả data center là bao nhiêu?',
    options: ['1.200 kW', '1.500 kW', '800 kW', '1.600 kW'],
    answer: 0,
    shortAnswer: 'Tổng = PUE × điện IT = 1,5 × 800 = 1.200 kW. Phần phụ trợ (làm mát, hạ tầng) là 400 kW.',
  },
  {
    id: 'q-pue-meaning', pillar: 'facility', level: 2, kind: 'mcq', lessonId: 'm0-pue',
    q: 'Điều nào sau đây là giới hạn của PUE?',
    options: [
      'PUE luôn nhỏ hơn 1',
      'PUE cho biết máy chủ có dùng điện hiệu quả hay không',
      'PUE không cho biết thiết bị IT có dùng điện hiệu quả hay không',
      'PUE chỉ tính cho hệ thống lạnh',
    ],
    answer: 2,
    shortAnswer: 'PUE chỉ so điện tổng với điện IT. Máy chủ lãng phí điện vẫn có thể cho PUE đẹp. PUE luôn ≥ 1.',
  },
  {
    id: 'q-n1', pillar: 'power', level: 1, kind: 'mcq', lessonId: 'm0-redundancy',
    q: 'Tải cần 4 UPS chạy cùng lúc (N = 4). Cấu hình N+1 có bao nhiêu UPS?',
    options: ['4', '5', '8', '9'],
    answer: 1,
    shortAnswer: 'N+1 = N cộng một thiết bị dự phòng chung = 5. Cấu hình 2N sẽ là 8 (hai hệ độc lập, mỗi hệ 4).',
  },
  {
    id: 'q-2n', pillar: 'power', level: 2, kind: 'mcq', lessonId: 'm0-redundancy',
    q: 'Cấu hình 2N có nghĩa là gì?',
    options: [
      'Gấp đôi số thiết bị rồi dùng chung một tủ phân phối',
      'Hai hệ thống độc lập hoàn toàn, mỗi hệ đủ cấp toàn bộ tải',
      'Thêm hai thiết bị dự phòng',
      'Hai máy phát chạy luân phiên',
    ],
    answer: 1,
    shortAnswer: '2N là hai hệ thống độc lập, mỗi hệ đủ cho 100% tải. Mất cả một hệ vẫn chạy. Nếu hai hệ dùng chung một tủ phân phối thì tủ đó vẫn là điểm lỗi duy nhất, nên "gấp đôi" chưa phải 2N.',
  },
  {
    id: 'q-spof', pillar: 'facility', level: 1, kind: 'mcq', lessonId: 'm0-redundancy',
    q: 'SPOF là gì?',
    options: [
      'Một thành phần mà nếu hỏng thì cả hệ thống ngừng',
      'Một chuẩn đo hiệu quả điện',
      'Công tắc chuyển nguồn tĩnh',
      'Một loại cảnh báo nhiệt độ',
    ],
    answer: 0,
    shortAnswer: 'SPOF (single point of failure) là điểm lỗi duy nhất. Mục tiêu của dự phòng là loại SPOF, nhưng phải kiểm tra cả cấp đường, không chỉ cấp thiết bị.',
  },
  {
    id: 'q-ab-feed', pillar: 'power', level: 1, kind: 'mcq', lessonId: 'm0-redundancy',
    q: 'Máy chủ có hai nguồn, nối vào đường A và đường B, để làm gì?',
    options: [
      'Chạy nhanh hơn',
      'Mất một đường điện thì máy chủ vẫn chạy bằng đường còn lại',
      'Tiết kiệm điện',
      'Để dùng hai điện áp khác nhau',
    ],
    answer: 1,
    shortAnswer: 'Hai nguồn từ hai đường độc lập (2N từ phía rack). Mất một đường thì đường còn lại gánh toàn bộ tải, nên đường đó không được chạy quá đầy.',
  },
  {
    id: 'q-colo-own', pillar: 'facility', level: 1, kind: 'mcq', lessonId: 'm0-types',
    q: 'Trong data center colocation, ai thường sở hữu máy chủ?',
    options: ['Nhà cung cấp colocation', 'Từng khách hàng thuê', 'Nhà mạng', 'Nhà thầu điện'],
    answer: 1,
    shortAnswer: 'Khách hàng mang thiết bị riêng vào. Nhà cung cấp lo điện, làm mát, kết nối và an ninh, và cam kết bằng SLA.',
  },
  {
    id: 'q-white-space', pillar: 'facility', level: 1, kind: 'mcq', lessonId: 'm0-layout',
    q: '"White space" trong data center là khu vực nào?',
    options: [
      'Phòng chiller và máy phát',
      'Nơi đặt thiết bị IT (phòng máy chủ)',
      'Hành lang và phòng bảo vệ',
      'Kho vật tư',
    ],
    answer: 1,
    shortAnswer: 'White space là nơi đặt rack và thiết bị IT. Grey space là hạ tầng hỗ trợ: điện, UPS, máy phát, chiller, NOC.',
  },
  {
    id: 'q-pillar-net', pillar: 'network', level: 1, kind: 'mcq', lessonId: 'm0-pillars',
    q: 'Máy chủ vẫn bật, điện và làm mát bình thường, nhưng không ai truy cập được dịch vụ. Hệ thống nào có khả năng hỏng nhất?',
    options: ['Điện', 'Làm mát', 'Mạng', 'Chữa cháy'],
    answer: 2,
    shortAnswer: 'Mạng. Máy chủ sống nhưng đường nối ra ngoài đứt. Bước đầu: kiểm tra uplink, nhà mạng, switch biên.',
  },
  {
    id: 'q-pillar-cool', pillar: 'cooling', level: 2, kind: 'mcq', lessonId: 'm0-pillars',
    q: 'Điều gì xảy ra nếu hệ thống làm mát mất hoàn toàn nhưng điện và mạng vẫn tốt?',
    options: [
      'Không có gì, máy chủ không cần làm mát',
      'Máy chủ nóng lên nhanh rồi tự tắt hoặc hỏng để tự bảo vệ, thường sau vài phút đến vài chục phút tùy thiết kế',
      'Mạng chậm đi nhưng máy chủ vẫn chạy mãi',
      'UPS tự cấp lạnh',
    ],
    answer: 1,
    shortAnswer: 'Gần như toàn bộ điện IT biến thành nhiệt. Không lấy nhiệt đi thì nhiệt độ tăng nhanh. Thời gian chịu được phụ thuộc thiết kế và tải, nên coi mất lạnh là sự cố rất gấp.',
  },
  {
    id: 'q-ups-transfer', pillar: 'power', level: 2, kind: 'mcq', deviceId: 'ups-online',
    q: 'Vì sao UPS online hai lần biến đổi có thời gian chuyển sang ắc quy bằng 0?',
    options: [
      'Vì nó có máy phát bên trong',
      'Vì ắc quy luôn nối trên đường DC nuôi bộ nghịch lưu',
      'Vì nó dùng bypass tĩnh',
      'Vì nó không có ắc quy',
    ],
    answer: 1,
    shortAnswer: 'Tải luôn được cấp qua bộ nghịch lưu, nguồn của bộ này là đường DC có ắc quy nối sẵn. Mất điện vào thì chỉ nguồn của đường DC đổi từ bộ chỉnh lưu sang ắc quy, tải không thấy gián đoạn.',
  },
  {
    id: 'q-ups-battery', pillar: 'power', level: 2, kind: 'mcq', deviceId: 'ups-online',
    q: 'Vì sao ắc quy UPS thường chỉ được thiết kế chạy trong vài phút?',
    options: [
      'Vì ắc quy không giữ được điện lâu hơn',
      'Vì nhiệm vụ của nó là bắc cầu cho máy phát khởi động và nhận tải',
      'Vì luật cấm',
      'Vì UPS chỉ cần chạy khi thử nghiệm',
    ],
    answer: 1,
    shortAnswer: 'Ắc quy chỉ cần đủ để máy phát lên và nhận tải (cỡ mười mấy giây, cộng biên an toàn). Điện dài hạn là việc của máy phát. Dàn ắc quy chạy hàng giờ sẽ rất đắt và tốn chỗ.',
  },
  {
    id: 'q-kw-kva', pillar: 'power', level: 2, kind: 'mcq', lessonId: 'm1-basics',
    q: 'UPS 100 kVA có hệ số công suất 0,9. Công suất thực tối đa (kW) là bao nhiêu?',
    options: ['111 kW', '100 kW', '90 kW', '9 kW'],
    answer: 2,
    shortAnswer: 'kW = kVA × hệ số công suất = 100 × 0,9 = 90 kW. Chọn UPS phải xem cả hai thông số, vì tải IT tính bằng kW.',
  },
  {
    id: 'q-crah-crac', pillar: 'cooling', level: 2, kind: 'mcq', lessonId: 'm2-air', deviceId: 'crah',
    q: 'CRAH khác CRAC ở điểm nào?',
    options: [
      'CRAH không có quạt',
      'CRAH dùng nước lạnh từ chiller và không có máy nén trong tủ; CRAC có máy nén và gas lạnh riêng',
      'CRAH chỉ dùng cho mạng',
      'CRAC dùng nước lạnh, CRAH dùng gas',
    ],
    answer: 1,
    shortAnswer: 'CRAC (Air Conditioner) làm lạnh bằng máy nén trong tủ. CRAH (Air Handler) chỉ trao đổi nhiệt với nước lạnh do chiller bên ngoài làm ra.',
  },
  {
    id: 'q-blanking', pillar: 'cooling', level: 2, kind: 'mcq', lessonId: 'm2-air', deviceId: 'crah',
    q: 'Bỏ các panel che (blanking panel) ở các vị trí trống trong rack gây ra vấn đề gì?',
    options: [
      'Rack nặng hơn',
      'Khí nóng phía sau chảy vòng lại phía trước, làm tăng nhiệt độ khí vào thiết bị',
      'Mạng chậm đi',
      'Điện tiêu thụ giảm',
    ],
    answer: 1,
    shortAnswer: 'Khe hở cho khí nóng hồi lưu về mặt trước, tạo điểm nóng cục bộ dù CRAH vẫn lạnh bình thường. Đây là nguyên nhân phổ biến của "rack nóng" dù hệ thống lạnh không có lỗi.',
  },
  {
    id: 'q-ton', pillar: 'cooling', level: 2, kind: 'mcq',
    q: 'Một tấn lạnh (1 RT) xấp xỉ bao nhiêu kW?',
    options: ['1 kW', '3,5 kW', '12 kW', '35 kW'],
    answer: 1,
    shortAnswer: '1 RT ≈ 3,517 kW ≈ 12.000 BTU/h. Con số 12 là BTU/h tính theo nghìn, không phải kW.',
  },
  {
    id: 'q-spine-leaf', pillar: 'network', level: 2, kind: 'mcq', deviceId: 'leaf-switch',
    q: 'Trong kiến trúc spine-leaf, mỗi switch leaf nối với những switch nào?',
    options: [
      'Chỉ một switch spine',
      'Mọi switch spine',
      'Mọi switch leaf khác',
      'Chỉ máy chủ',
    ],
    answer: 1,
    shortAnswer: 'Mỗi leaf nối với mọi spine, nên mọi cặp máy chủ cách nhau cùng số bước nhảy và có nhiều đường song song. Mất một spine chỉ giảm băng thông.',
  },
  {
    id: 'q-switch-airflow', pillar: 'network', level: 2, kind: 'mcq', deviceId: 'leaf-switch',
    q: 'Switch có hướng gió ngược với hàng lạnh/hàng nóng của rack sẽ gây ra điều gì?',
    options: [
      'Không ảnh hưởng',
      'Switch hút khí nóng, có thể quá nhiệt',
      'Switch chạy nhanh hơn',
      'Cổng quang tự đổi tốc độ',
    ],
    answer: 1,
    shortAnswer: 'Hướng gió (trước ra sau hoặc sau ra trước) phải khớp với bố trí hàng. Ngược hướng thì switch hút khí nóng của hàng nóng và có thể cảnh báo nhiệt, tự khởi động lại.',
  },
];

/* ---------- Phỏng vấn ---------- */
const INTERVIEW: Question[] = [
  {
    id: 'i-explain-dc', pillar: 'facility', level: 1, kind: 'interview', lessonId: 'm0-what',
    q: 'Bạn giải thích data center là gì cho một người không làm IT trong 30 giây thử xem.',
    shortAnswer: 'Data center là tòa nhà để chạy máy chủ liên tục, giống nhà máy nhưng sản phẩm là dịch vụ số. Nó cấp điện, làm mát và kết nối mạng cho thiết bị, và làm mọi thứ dư ra để một thiết bị hỏng không làm mất dịch vụ. Cái khó không phải là cắm máy chủ vào, mà là giữ cho nó chạy không ngừng.',
    pitfalls: ['Chỉ nói "chỗ để máy chủ", bỏ qua điện, lạnh, mạng.', 'Dùng thuật ngữ mà người nghe chưa biết.'],
    followUps: ['Nó khác phòng máy trong văn phòng ở đâu?'],
  },
  {
    id: 'i-three-pillars', pillar: 'facility', level: 1, kind: 'interview', lessonId: 'm0-pillars',
    q: 'Nói về ba hệ thống chính của data center và vì sao chúng phụ thuộc nhau.',
    shortAnswer: 'Điện, lạnh, mạng. Điện nuôi mọi thiết bị, kể cả bơm và quạt của hệ thống lạnh. Lạnh lấy đi nhiệt mà thiết bị IT sinh ra, nếu không thiết bị tự tắt. Mạng đưa dịch vụ ra ngoài và cho NOC thấy mọi thứ. Mất điện là ngừng tức thì, mất lạnh là ngừng sau vài phút, mất mạng là máy sống nhưng không ai vào được.',
    pitfalls: ['Liệt kê ba hệ thống mà không nói quan hệ giữa chúng.'],
    followUps: ['Hệ thống nào ngừng nhanh nhất khi mất?', 'Mất điện lưới thì lạnh bị ảnh hưởng thế nào?'],
  },
  {
    id: 'i-grid-loss', pillar: 'power', level: 3, kind: 'interview', lessonId: 'm0-pillars', deviceId: 'ups-online',
    q: 'Điện lưới mất đột ngột. Mô tả điều gì xảy ra, theo thứ tự.',
    shortAnswer: 'UPS phát hiện mất điện vào và chạy bằng ắc quy ngay lập tức, tải không gián đoạn. Máy phát nhận lệnh khởi động, mục tiêu thường gặp là có điện trong khoảng 10 giây. ATS chuyển nguồn sang máy phát. UPS chuyển về điện vào và sạc lại ắc quy. Chỗ cần cẩn thận là hệ thống lạnh: chiller và bơm cũng bị gián đoạn và phải khởi động lại, nên nhiệt độ có thể tăng trong khoảng đó.',
    fullAnswer: 'Điều quan trọng là phân biệt hai khoảng thời gian: ắc quy UPS bắc cầu cho khoảng máy phát khởi động, còn hệ thống lạnh có độ trễ riêng khi bơm và chiller khởi động lại, và đó là lý do nhiều thiết kế có dự trữ lạnh hoặc cho quạt và bơm chạy qua UPS.',
    pitfalls: ['Nói "máy phát chạy lên là xong" mà quên hệ thống lạnh.', 'Nói ắc quy chạy được hàng giờ.'],
    followUps: ['Nếu máy phát không khởi động được thì sao?', 'NOC phải nhìn vào đâu đầu tiên?'],
  },
  {
    id: 'i-ups-vs-gen', pillar: 'power', level: 1, kind: 'interview', deviceId: 'ups-online',
    q: 'UPS và máy phát khác nhau thế nào, vì sao cần cả hai?',
    shortAnswer: 'UPS phản ứng ngay lập tức nhưng chỉ giữ điện trong vài phút bằng ắc quy. Máy phát giữ điện lâu bằng nhiên liệu nhưng cần mười mấy giây để khởi động. Hai thứ bổ sung nhau: UPS bắc cầu cho đến khi máy phát lên và nhận tải.',
    pitfalls: ['Nói máy phát có thể thay UPS.'],
    followUps: ['Máy phát chạy được bao lâu?'],
  },
  {
    id: 'i-ups-bypass', pillar: 'power', level: 3, kind: 'interview', lessonId: 'm1-ups', deviceId: 'ups-online',
    q: 'Bạn đang trực và thấy cảnh báo UPS chuyển sang bypass. Bạn làm gì?',
    shortAnswer: 'Bypass nghĩa là tải đang chạy thẳng bằng điện vào, không còn được UPS bảo vệ. Việc đầu tiên: xác nhận đây là UPS nào, đường A hay B, và nguồn điện vào có bình thường không. Kiểm tra tải của UPS có quá mức không và đường còn lại đang chịu bao nhiêu. Ghi giờ, nâng mức ưu tiên, báo bộ phận điện và theo kênh escalation. Nếu là colocation thì xác định khách nào chạy trên đường này để chuẩn bị thông báo.',
    pitfalls: ['Tự thao tác nút trên UPS.', 'Coi là bình thường vì dịch vụ vẫn chạy.'],
    followUps: ['Nguyên nhân thường gặp là gì?', 'Khi nào đưa UPS về chế độ bình thường?'],
  },
  {
    id: 'i-nplus1-2n', pillar: 'power', level: 2, kind: 'interview', lessonId: 'm0-redundancy',
    q: 'N+1 khác 2N thế nào? Cái nào tốt hơn?',
    shortAnswer: 'N+1 thêm một thiết bị dự phòng chung, hỏng một cái vẫn chạy. 2N là hai hệ thống độc lập, mỗi hệ đủ cho toàn tải, mất cả một hệ vẫn chạy. 2N chịu lỗi tốt hơn, vì loại cả điểm lỗi duy nhất ở phân phối, nhưng đắt hơn nhiều. Không có "tốt nhất" tuyệt đối: chọn theo mức rủi ro và chi phí chấp nhận được.',
    pitfalls: ['Nói 2N chỉ là "gấp đôi thiết bị".'],
    followUps: ['N+1 còn điểm yếu nào?'],
  },
  {
    id: 'i-tier', pillar: 'facility', level: 2, kind: 'interview', lessonId: 'm0-tier',
    q: 'Tier III và Tier IV khác nhau thế nào?',
    shortAnswer: 'Tier III bảo trì đồng thời: sửa hay thay từng phần mà không phải ngừng tải. Tier IV chịu lỗi: còn chịu được một sự cố bất ngờ mà tải không ngừng. Cả hai đều có nhiều đường phân phối; Tier IV có các đường chạy cùng lúc. Tier là chứng nhận về hạ tầng site, không phải bảo đảm phần trăm sẵn sàng.',
    pitfalls: ['Gắn cứng một con số phần trăm như cam kết của Uptime.'],
    followUps: ['Còn Tier I, II?', 'TIA-942 gọi các mức này thế nào?'],
  },
  {
    id: 'i-pue', pillar: 'facility', level: 2, kind: 'interview', lessonId: 'm0-pue',
    q: 'PUE là gì? PUE 1,5 là tốt hay xấu?',
    shortAnswer: 'PUE là tổng điện của data center chia cho điện của thiết bị IT. PUE 1,5 nghĩa là cứ 1 kW cho IT tốn thêm 0,5 kW cho làm mát và hạ tầng. Nó gần mức trung bình ngành: khảo sát toàn cầu 2026 của Uptime Institute ghi trung bình 1,52, còn nếu tính theo trọng số quy mô thì khoảng 1,36, vì cơ sở lớn và mới hiệu quả hơn. Cần nói thêm: PUE không đo việc IT có dùng điện hiệu quả hay không, và thay đổi theo mùa và tải.',
    pitfalls: ['Nói PUE càng lớn càng tốt.', 'Nêu một con số "chuẩn" như tuyệt đối.'],
    followUps: ['Làm sao giảm PUE?'],
  },
  {
    id: 'i-crah-crac', pillar: 'cooling', level: 2, kind: 'interview', deviceId: 'crah',
    q: 'CRAH và CRAC khác nhau thế nào?',
    shortAnswer: 'CRAC có máy nén và gas lạnh ngay trong tủ, tự làm lạnh. CRAH không có máy nén, chỉ thổi khí qua dàn ống chứa nước lạnh do chiller bên ngoài làm ra. CRAH hợp với data center lớn có chiller trung tâm.',
    followUps: ['Điều khiển công suất CRAH bằng cách nào?'],
  },
  {
    id: 'i-hot-aisle', pillar: 'cooling', level: 2, kind: 'interview', deviceId: 'crah',
    q: 'Vì sao rack được xếp theo hàng nóng và hàng lạnh?',
    shortAnswer: 'Máy chủ hút khí mặt trước và thổi khí nóng ra phía sau. Xếp mặt trước đối mặt mặt trước tạo hàng lạnh, mặt sau đối mặt mặt sau tạo hàng nóng. Như vậy khí lạnh và khí nóng không trộn lẫn, làm mát hiệu quả hơn. Panel che và vách ngăn (containment) giúp giữ hai luồng khí tách biệt.',
    pitfalls: ['Nói để "đẹp" hoặc "gọn".'],
    followUps: ['Điều gì xảy ra nếu bỏ panel che?'],
  },
  {
    id: 'i-hot-rack', pillar: 'cooling', level: 3, kind: 'interview', deviceId: 'crah',
    q: 'NOC nhận cảnh báo nhiệt độ cao ở một hàng rack. Bạn làm gì?',
    shortAnswer: 'Xác định phạm vi: một rack, một hàng hay cả phòng. Nếu cả phòng, nghi ngờ nguồn lạnh (chiller, bơm, nước lạnh). Nếu một khu vực, kiểm tra CRAH gần đó có cảnh báo không, và có thay đổi gần đây như tải tăng hoặc panel bị tháo không. Nếu nhiệt độ tiến sát ngưỡng thì nâng mức sự cố ngay. Báo bộ phận lạnh, ghi lại, và theo dõi xu hướng thay vì chỉ nhìn một giá trị.',
    pitfalls: ['Chỉ nhìn một cảm biến.', 'Tự đổi cài đặt hệ thống lạnh.'],
    followUps: ['Làm sao biết đó là lỗi cảm biến hay nóng thật?'],
  },
  {
    id: 'i-water-leak', pillar: 'cooling', level: 3, kind: 'interview', deviceId: 'crah',
    q: 'Cảm biến rò nước dưới sàn nâng báo động. Bạn làm gì?',
    shortAnswer: 'Xác định vị trí từ bản đồ cảm biến, báo ngay bộ phận lạnh và an toàn. Nước gần điện và cáp là rủi ro nghiêm trọng, nên không để người đến gần khu vực có điện nếu chưa được hướng dẫn. Không tự lau hay đóng van nếu chưa được phép. Theo dõi các cảm biến lân cận để xem nước có lan không.',
    pitfalls: ['Tự chạy vào khu vực rò.', 'Không báo vì "chắc là báo nhầm".'],
  },
  {
    id: 'i-spine-leaf', pillar: 'network', level: 2, kind: 'interview', deviceId: 'leaf-switch',
    q: 'Vì sao data center hiện đại dùng spine-leaf thay vì mô hình ba tầng?',
    shortAnswer: 'Trong spine-leaf, mỗi leaf nối với mọi spine, nên mọi cặp máy chủ cách nhau cùng số bước nhảy và có nhiều đường song song bằng nhau. Lưu lượng đông-tây (máy chủ nói chuyện với máy chủ), chiếm phần lớn trong data center hiện đại, chạy hiệu quả hơn. Mất một spine hay một đường chỉ giảm băng thông chứ không ngắt mạng. Mô hình ba tầng cũ thiên về lưu lượng bắc-nam và dễ nghẽn ở tầng trên.',
    followUps: ['Cơ chế nào chia tải giữa các đường?'],
  },
  {
    id: 'i-uplink-down', pillar: 'network', level: 3, kind: 'interview', deviceId: 'leaf-switch',
    q: 'Cảnh báo link down trên một cổng uplink của một switch leaf. Bạn làm gì?',
    shortAnswer: 'Xác định cổng và spine đầu bên kia, kiểm tra cảnh báo ở phía spine. Một uplink mất thường không làm mất dịch vụ nhờ nhiều đường song song, nhưng băng thông giảm và biên an toàn mỏng đi, nên theo dõi mức sử dụng các uplink còn lại. Ghi lại, báo đội mạng, nghi ngờ module quang hoặc cáp. Không tự rút cáp.',
    pitfalls: ['Coi là không quan trọng vì dịch vụ chưa ngừng.'],
    followUps: ['Nếu mất cả hai uplink thì sao?'],
  },
  {
    id: 'i-oob', pillar: 'network', level: 2, kind: 'interview',
    q: 'Mạng quản trị out-of-band (OOB) là gì và vì sao cần?',
    shortAnswer: 'Đó là một mạng riêng, tách khỏi mạng dữ liệu, dùng để quản trị thiết bị. Khi mạng dữ liệu hỏng, bạn vẫn vào được thiết bị qua cổng quản trị hoặc console để chẩn đoán và sửa. Không có nó, sự cố mạng có thể khiến chính bạn không thể xử lý sự cố.',
    pitfalls: ['Nhầm với backup đường truyền dữ liệu.'],
  },
  {
    id: 'i-colo-vs-enterprise', pillar: 'ops', level: 2, kind: 'interview', lessonId: 'm0-types',
    q: 'Làm NOC ở data center colocation khác ở data center doanh nghiệp thế nào?',
    shortAnswer: 'Ở colocation, khách hàng sở hữu thiết bị IT, nên ranh giới trách nhiệm rõ ràng: mình lo hạ tầng (điện, lạnh, mạng chung), khách lo bên trong rack. Có SLA nên khi sự cố phải biết khách nào bị ảnh hưởng và thông báo. Ở doanh nghiệp chỉ một chủ, NOC thường thấy sâu hơn tới ứng dụng và ưu tiên theo mức quan trọng của dịch vụ.',
    pitfalls: ['Quên nhắc SLA và thông báo khách.'],
  },
  {
    id: 'i-noc-soc', pillar: 'ops', level: 1, kind: 'interview',
    q: 'NOC khác SOC thế nào?',
    shortAnswer: 'NOC (Network Operations Center) tập trung vào sẵn sàng và hiệu năng: hệ thống có chạy không, có chậm không, hạ tầng có lỗi không. SOC (Security Operations Center) tập trung vào an ninh: phát hiện và phản ứng với mối đe dọa. Hai bên làm việc gần nhau vì một số sự cố có cả hai mặt, ví dụ nghẽn mạng có thể do tấn công.',
    pitfalls: ['Nói SOC "cao cấp hơn".'],
    followUps: ['Bạn thấy mình đi theo hướng nào sau NOC?'],
  },
  {
    id: 'i-why-battery', pillar: 'power', level: 2, kind: 'interview', deviceId: 'ups-online',
    q: 'Vì sao ắc quy UPS chỉ chạy được vài phút? Không dùng ắc quy lớn hơn cho an toàn à?',
    shortAnswer: 'Vì nó chỉ cần bắc cầu cho máy phát khởi động, cỡ mười mấy giây, cộng biên an toàn. Ắc quy chạy hàng giờ rất đắt, nặng, tốn chỗ, phải bảo dưỡng và nhiệt độ cao làm giảm tuổi thọ. Điện dài hạn là việc của máy phát và nhiên liệu.',
    pitfalls: ['Nói ắc quy "không đủ công nghệ".'],
  },
];

export const QUESTIONS: Question[] = [...MCQ, ...INTERVIEW, ...QUESTIONS2, ...QUESTIONS3, ...QUESTIONS4, ...QUESTIONS5, ...QUESTIONS6, ...QUESTIONS7, ...QUESTIONS8, ...QUESTIONS9, ...QUESTIONS10, ...QUESTIONS11, ...QUESTIONS12, ...QUESTIONS13, ...QUESTIONS14, ...QUESTIONS15, ...QUESTIONS19, ...QUESTIONS18, ...QUESTIONS17, ...QUESTIONS16, ...QUESTIONS20];
export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
