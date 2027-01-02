import type { Pillar, Question } from '../types.ts';

/* Câu hỏi bù cho các bài trước đây có dưới ba câu. */

type Lv = 1 | 2 | 3;
const mcq = (pillar: Pillar, id: string, level: Lv, lessonId: string, q: string, options: string[], answer: number, shortAnswer: string): Question => ({
  id, pillar, level, kind: 'mcq', lessonId, q, options, answer, shortAnswer,
});
const itv = (pillar: Pillar, id: string, level: Lv, lessonId: string, q: string, shortAnswer: string, pitfalls: string[], followUps?: string[]): Question => ({
  id, pillar, level, kind: 'interview', lessonId, q, shortAnswer, pitfalls, followUps,
});

export const QUESTIONS20: Question[] = [
  /* ----- Tổng quan ----- */
  mcq('facility', 'q20-what-heat', 1, 'm0-what', 'Một phòng máy tiêu thụ 200 kW điện IT. Lượng nhiệt phải mang ra ngoài khoảng bao nhiêu?',
    ['Khoảng 20 kW', 'Khoảng 100 kW', 'Khoảng 200 kW', 'Không tính được nếu chưa biết loại máy chủ'], 2, 'Gần như toàn bộ điện vào thiết bị IT biến thành nhiệt, nên 200 kW điện là khoảng 200 kW nhiệt. Vì vậy thêm tải điện luôn phải kiểm tra cả làm lạnh.'),
  itv('facility', 'i20-what-room', 2, 'm0-what', 'Công ty đã có một phòng máy chủ nhỏ trong văn phòng. Vì sao vẫn cần data center?',
    'Phòng nhỏ thường chỉ có một đường điện, một máy điều hòa và một đường mạng, nên hỏng một thứ là dừng. Data center làm dư các phần đó, có người trực và quy trình, để một thiết bị hỏng không làm mất dịch vụ. Nếu dịch vụ dừng vài giờ vẫn chấp nhận được thì phòng nhỏ có thể đủ; quyết định dựa vào thiệt hại khi ngừng.',
    ['Nói data center không bao giờ ngừng', 'Chỉ nói về kích thước, không nói về dự phòng'], ['Độ sẵn sàng 99,99% cho phép ngừng bao lâu mỗi năm?']),

  mcq('facility', 'q20-evo-virt', 1, 'm0-evolution', 'Ảo hóa làm thay đổi phòng máy thế nào?',
    ['Mật độ rack giảm vì cần ít máy hơn', 'Một máy vật lý chạy nhiều máy ảo, tận dụng tốt hơn và mật độ rack tăng', 'Không còn cần máy chủ vật lý', 'Phòng máy không cần làm mát nữa'], 1, 'Mỗi máy vật lý làm việc nhiều hơn nên công suất trên mỗi rack tăng. Một máy vật lý hỏng cũng ảnh hưởng nhiều dịch vụ hơn, nên cần HA và di chuyển máy ảo.'),
  mcq('facility', 'q20-evo-ai', 2, 'm0-evolution', 'Vì sao rack GPU cho AI thúc đẩy làm mát bằng chất lỏng?',
    ['Vì chất lỏng rẻ hơn gió trong mọi trường hợp', 'Vì GPU không được tiếp xúc với không khí', 'Vì tiêu chuẩn cấm làm mát bằng gió', 'Vì mật độ lên tới hàng chục đến trăm kW mỗi rack, gió khó mang hết nhiệt'], 3, 'Chất lỏng mang nhiệt trên một đơn vị thể tích tốt hơn không khí rất nhiều. Ở mật độ thấp, làm mát bằng gió vẫn phổ biến và đơn giản hơn.'),
  itv('facility', 'i20-evo-job', 2, 'm0-evolution', 'Tự động hóa và AI ngày càng nhiều. Theo bạn nghề NOC sẽ thay đổi thế nào?',
    'Việc nhìn màn hình và làm lặp lại sẽ giảm, việc phân tích, xử lý ngoại lệ và phối hợp sẽ tăng. Công cụ đổi nhanh nhưng nguyên lý điện, lạnh, mạng vẫn giữ, và vẫn cần người chịu trách nhiệm quyết định. Tôi học chắc nền trước, rồi học thêm Python, công cụ tự động hóa và quy trình.',
    ['Nói NOC sẽ biến mất', 'Nói mọi thứ sẽ như cũ']),

  mcq('facility', 'q20-types-first', 2, 'm0-types', 'Ở data center colocation, khi có sự cố điện một dãy rack, câu hỏi đầu tiên về ảnh hưởng nên là gì?',
    ['Khách nào bị ảnh hưởng và SLA của họ nói gì?', 'Ứng dụng nào đang chạy trên từng máy chủ?', 'Máy chủ dùng hệ điều hành gì?', 'Có nên chuyển sang hyperscale không?'], 0, 'Nhà cung cấp colocation không quản lý ứng dụng của khách. Điều cần biết là khách nào, mất một phía hay cả hai phía nguồn, và cam kết thông báo, phản hồi trong SLA.'),

  mcq('facility', 'q20-roles-xc', 1, 'm0-roles', 'Khách mới cần một đường cáp nối tới nhà mạng trong cùng tòa nhà. Việc này thuộc dịch vụ nào và do ai lo?',
    ['Công suất điện, do đội điện', 'Cross-connect, do đội mạng và hạ tầng', 'Bảo trì phòng ngừa, do an ninh vật lý', 'Sao lưu, do đội hệ thống'], 1, 'Cross-connect là đường cáp nối trực tiếp giữa hai bên trong cùng cơ sở. Nó là dịch vụ có tính phí, nên phải có yêu cầu được duyệt và hồ sơ cáp.'),
  itv('facility', 'i20-roles-touch', 2, 'm0-roles', 'Bạn đi kiểm tra phòng máy và thấy một máy chủ của khách đang báo đèn lỗi ổ đĩa. Bạn làm gì?',
    'Tôi không chạm vào thiết bị. Tôi ghi lại rack, vị trí U, nhãn, đèn nào sáng và giờ thấy, chụp ảnh nếu quy định cho phép, rồi mở ticket và báo khách qua kênh đã thỏa thuận. Nếu khách muốn mình thay ổ thì cần yêu cầu remote hands được duyệt, ghi rõ khay nào.',
    ['Rút ổ đĩa ra cắm lại thử', 'Bỏ qua vì là máy của khách', 'Gửi ảnh qua nhóm chat cá nhân'], ['Khách gọi điện nhờ bạn khởi động lại máy. Bạn cần gì trước khi làm?']),

  mcq('facility', 'q20-journey-order', 2, 'm0-journey', 'Một yêu cầu từ điện thoại vào data center dùng kiến trúc spine-leaf. Thứ tự nào đúng?',
    ['Máy chủ, leaf, spine, firewall, router biên', 'Leaf, router biên, firewall, spine, máy chủ', 'Biên mạng (router, firewall), spine, leaf, máy chủ ứng dụng, cơ sở dữ liệu', 'Cơ sở dữ liệu, máy chủ ứng dụng, spine, leaf'], 2, 'Gói vào qua biên mạng, qua spine rồi xuống leaf ở đỉnh rack tới máy chủ. Máy chủ ứng dụng hỏi cơ sở dữ liệu, kết quả đi ngược lại. Vị trí chính xác của firewall tùy thiết kế.'),

  mcq('facility', 'q20-layout-grey', 1, 'm0-layout', 'Phòng UPS, phòng máy phát và phòng chiller thuộc khu vực nào?',
    ['White space', 'Grey space', 'Meet-me room', 'Cold aisle'], 1, 'Grey space là không gian cho hạ tầng hỗ trợ. White space là phòng đặt thiết bị IT. Meet-me room là nơi các nhà mạng nối vào.'),
  itv('facility', 'i20-layout-mmr', 2, 'm0-layout', 'Vì sao phòng kết nối nhà mạng (MMR) thường tách khỏi phòng máy chủ?',
    'Kỹ thuật viên nhà mạng cần vào MMR để làm cáp, nhưng họ không cần và không nên vào phòng đặt máy của khách. Tách phòng giúp cấp quyền đúng chỗ, và đặt gần điểm cáp vào tòa nhà cho dễ kéo. Cơ sở cần dự phòng cao thường có hai MMR với hai đường cáp vào khác hướng.',
    ['Chỉ nói "theo tiêu chuẩn" mà không giải thích'], ['Hai đường cáp khác nhà mạng nhưng chung một cống thì rủi ro gì?']),

  mcq('facility', 'q20-units-chain', 2, 'm0-units', 'Phòng có 60 rack, mỗi rack 6 kW. Cần khoảng bao nhiêu tấn lạnh (RT) chỉ cho nhiệt từ tải IT?',
    ['Khoảng 36 RT', 'Khoảng 102 RT', 'Khoảng 360 RT', 'Khoảng 1.266 RT'], 1, '60 x 6 = 360 kW nhiệt. 360 / 3,517 là khoảng 102 RT. Thực tế phải cộng thêm nhiệt từ quạt, đèn, tổn hao trong phòng và phần dự phòng.'),

  mcq('ops', 'q20-fail-latent', 2, 'm0-failures', 'Lưới điện chớp hai giây làm cả phòng máy tắt, vì ắc quy UPS đã yếu từ nhiều tháng mà không ai xử lý cảnh báo. Mô tả nào đúng nhất?',
    ['Nguyên nhân duy nhất là lưới điện', 'Không thể phòng tránh được', 'Lỗi của nhà cung cấp máy chủ', 'Lưới chớp là cái kích hoạt; dự phòng yếu và cảnh báo bị bỏ qua mới biến nó thành sự cố lớn'], 3, 'Chớp lưới là chuyện thường và UPS sinh ra để chịu nó. RCA phải đi tới phần vì sao ắc quy yếu không được thay và vì sao cảnh báo không có người xử lý.'),
  itv('ops', 'i20-fail-top', 2, 'm0-failures', 'Theo bạn điều gì gây sự cố data center nhiều nhất, và phòng bằng cách nào?',
    'Khảo sát ngành nhiều năm thường nêu điện là nhóm nguyên nhân hàng đầu của sự cố nặng, và sai sót quy trình góp phần đáng kể. Hiếm khi chỉ một lỗi: thường là một kích hoạt nhỏ gặp dự phòng đang yếu. Cách phòng là bảo trì, thử dự phòng bằng tải thật, xử lý cảnh báo sớm, quản lý thay đổi và diễn tập. Số phần trăm cụ thể tôi sẽ tra báo cáo mới nhất.',
    ['Nêu một con số phần trăm không nhớ nguồn', 'Đổ hết cho con người'], ['Kể một ví dụ sự cố lan truyền.']),

  /* ----- Điện ----- */
  itv('power', 'i20-cable-hot', 3, 'm1e-cable', 'Ảnh nhiệt một tủ phân phối cho thấy đầu cáp pha B nóng hơn pha A và C khoảng 35 độ, dòng ba pha gần bằng nhau. Bạn kết luận gì và làm gì?',
    'Dòng bằng nhau mà một đầu nóng hơn nhiều thì nghi điện trở tiếp xúc cao tại mối nối đó: lỏng, oxy hóa hoặc ép cốt kém. Tôi báo kỹ thuật điện ngay kèm ảnh, dòng từng pha và giờ chụp, kiểm tra nguồn phía còn lại còn tốt để có thể chuyển tải, và theo dõi sát. Siết lại là việc của người có phép, theo MOP, sau khi cô lập điện.',
    ['Tự mở tủ siết ốc', 'Chờ tới kỳ bảo trì sau vì chưa có cảnh báo', 'Kết luận quá tải dù dòng ba pha bằng nhau'], ['Vì sao mối nối lỏng càng để càng nóng?']),

  mcq('power', 'q20-career-sld', 1, 'm1e-career', 'Một đường trên bản vẽ một sợi (single-line diagram) thể hiện điều gì?',
    ['Một sợi cáp duy nhất ngoài thực tế', 'Cả mạch ba pha được vẽ gọn thành một đường', 'Chỉ dây trung tính', 'Đường đi của cáp trong tòa nhà theo tỷ lệ'], 1, 'Vẽ gọn để thấy cấu trúc: nguồn, máy biến áp, máy cắt, thanh cái, ATS, UPS, PDU. Nó không cho biết vị trí hay chiều dài thật.'),
  mcq('power', 'q20-career-isc', 3, 'm1e-career', 'Máy biến áp 1.000 kVA, 400 V, %Z = 5%. Dòng ngắn mạch lớn nhất ở thứ cấp, bỏ qua trở kháng lưới, khoảng bao nhiêu?',
    ['Khoảng 1,4 kA', 'Khoảng 7,2 kA', 'Khoảng 29 kA', 'Khoảng 72 kA'], 2, 'Dòng định mức là 1.000.000 / (1,732 x 400), khoảng 1.443 A. Chia cho 0,05 được khoảng 28,9 kA. Máy cắt ở tủ tổng phải có khả năng cắt cao hơn giá trị này.'),
  itv('power', 'i20-career-sld', 2, 'm1e-career', 'Tôi đưa bạn một bản vẽ một sợi chưa thấy bao giờ. Bạn đọc theo thứ tự nào?',
    'Tôi bắt đầu từ nguồn là lưới và máy phát, đi xuống tải. Trên đường đi tôi đánh dấu chỗ chuyển nguồn như ATS, STS, máy cắt liên lạc, rồi tô đường A và đường B để tìm điểm chung. Với từng thiết bị tôi hỏi: mất nó thì phía dưới còn nguồn không. Cuối cùng xem công suất định mức từng nhánh để biết chỗ nào là nút thắt.',
    ['Đọc ngẫu nhiên từng ký hiệu', 'Nói là có hai đường thì chắc chắn không có điểm chung'], ['Điểm chung duy nhất trên bản vẽ này nằm ở đâu?']),

  /* ----- Mạng ----- */
  mcq('network', 'q20-intro-ew', 1, 'm3-intro', 'Máy chủ web hỏi cơ sở dữ liệu trong cùng data center. Đây là lưu lượng hướng nào?',
    ['Bắc - Nam', 'Ngoài băng', 'Đông - Tây', 'Multicast'], 2, 'Đông - Tây là lưu lượng giữa các máy chủ bên trong. Bắc - Nam là lưu lượng vào ra data center.'),
  mcq('network', 'q20-intro-oob', 2, 'm3-intro', 'Mạng sản xuất bị sập do cấu hình sai ở lõi. Vì sao mạng quản lý ngoài băng (OOB) quan trọng lúc này?',
    ['Vì nó có băng thông lớn hơn', 'Vì nó chở hộ lưu lượng của khách', 'Vì nó tự sửa cấu hình sai', 'Vì vẫn vào được console của thiết bị để sửa, không phụ thuộc mạng đang hỏng'], 3, 'OOB chỉ có ích nếu thật sự độc lập: switch riêng, đường ra riêng, và được thử định kỳ. Nếu OOB đi chung mạng sản xuất thì nó hỏng cùng lúc.'),
  itv('network', 'i20-intro-path', 2, 'm3-intro', 'Hãy kể đường đi của một gói tin từ máy chủ trong rack ra tới Internet.',
    'Từ card mạng của máy chủ, gói qua cáp tới switch leaf ở đỉnh rack, lên spine hoặc lớp lõi, tới router biên. Trên đường có thể có firewall và bộ cân bằng tải. Từ router biên, gói sang nhà mạng qua cáp quang ở phòng Meet-Me. Mỗi chặng thường có đường thứ hai, nên mất một chặng thì giảm dự phòng chứ chưa chắc mất dịch vụ.',
    ['Bỏ qua phần ra nhà mạng', 'Nói spine nối trực tiếp với máy chủ'], ['Lưu lượng giữa hai máy chủ khác rack đi đường nào?']),

  mcq('network', 'q20-trouble-mac', 2, 'm3-trouble', 'Nhiều máy cùng VLAN chậm hẳn, CPU switch gần 100%, nhật ký báo địa chỉ MAC nhảy qua lại giữa hai cổng. Nghi gì đầu tiên?',
    ['Vòng lặp lớp 2', 'DNS sai', 'Hết địa chỉ IP', 'Lỗi giấy phép phần mềm'], 0, 'MAC flapping kèm CPU cao và broadcast lớn là dấu hiệu điển hình của vòng lặp. Tìm cổng vừa được cắm thêm hoặc có broadcast lớn nhất, ngắt nó theo đúng quyền hạn, rồi thêm BPDU guard và storm control.'),
  itv('network', 'i20-trouble-rack', 3, 'm3-trouble', 'Cả một rack mất kết nối cùng lúc. Bạn kiểm tra theo thứ tự nào?',
    'Nhiều máy cùng rack nên tôi nghi thứ dùng chung: điện của rack, switch ToR, hoặc uplink. Tôi thử vào switch ToR qua mạng OOB. Không vào được thì xem PDU và nguồn A, B của rack. Vào được thì xem uplink, công suất quang và nhật ký. Đồng thời tôi xem có thay đổi nào đang làm không, mở ticket và báo các khách trong rack.',
    ['Kiểm tra từng máy chủ một', 'Khởi động lại switch ngay khi chưa xem nhật ký'], ['Nếu chỉ một uplink mất thì ưu tiên mức nào?']),

  /* ----- Vận hành ----- */
  itv('ops', 'i20-cap-add', 3, 'm4-capacity', 'Khách muốn thêm một rack 8 kW. Bạn kiểm tra những gì trước khi trả lời là được?',
    'Tôi kiểm tra cả chuỗi. Điện: nhánh và PDU đủ cho tải liên tục, và nếu mất một phía thì phía còn lại gánh được toàn bộ 8 kW. Phía trên: UPS, máy biến áp còn dư sau khi trừ dự phòng. Lạnh: vùng đó mang được thêm khoảng 8 kW nhiệt. Rồi tới chỗ, tải trọng sàn, cổng mạng. Tôi dùng số đo thực tế, không chỉ nhìn nhãn, và cập nhật DCIM sau khi lắp.',
    ['Chỉ nhìn tổng công suất UPS còn trống', 'Cộng công suất cả hai phía A và B thành phần dùng được'], ['Điện còn nhiều nhưng lạnh ở khu đó đã hết. Gọi là gì?']),
  mcq('ops', 'q20-comm-ticket', 1, 'm4-comm', 'Tiêu đề ticket nào tốt nhất?',
    ['Mạng lỗi, gấp!!!', 'Nhờ anh em kiểm tra giúp', '[Mạng] Cổng Gi1/0/12 SW-A3 lỗi CRC tăng, rack C-07', 'Khách phàn nàn'], 2, 'Người nhận biết ngay loại việc, thiết bị, hiện tượng và vị trí mà chưa cần mở ticket.'),
  itv('ops', 'i20-scn-bypass', 3, 'm4-scenarios', 'Màn hình báo UPS phía A chuyển sang bypass. Tải vẫn chạy bình thường. Bạn có cần vội không?',
    'Cần, dù chưa ai mất điện. Trên bypass, tải phía A ăn thẳng điện lưới và mất bảo vệ của UPS, nên một lần chớp lưới là phía A rớt. Tôi xác nhận cảnh báo, xem lý do chuyển, kiểm tra phía B khỏe và đủ gánh tải, báo kỹ thuật điện và trưởng ca, thường là P2. Trong lúc đó tôi đề nghị hoãn mọi việc khác trên đường B. Tôi không tự bật lại UPS.',
    ['"Vẫn có điện nên để sáng mai"', 'Tự bấm chuyển về online nhiều lần'], ['Nếu rack chỉ có một nguồn cắm phía A thì sao?']),

  mcq('ops', 'q20-career-subnet', 2, 'm4-career', 'Câu phỏng vấn quen thuộc: 10.0.0.77/26 thuộc mạng nào?',
    ['10.0.0.0/26', '10.0.0.64/26', '10.0.0.72/26', '10.0.0.128/26'], 1, '/26 chia thành từng khối 64 địa chỉ: 0, 64, 128, 192. Số 77 nằm trong khối 64 tới 127, nên mạng là 10.0.0.64 và broadcast là 10.0.0.127.'),
  itv('ops', 'i20-career-dontknow', 2, 'm4-career', 'Trong ca trực, bạn gặp một cảnh báo chưa từng thấy và không có runbook. Bạn làm gì?',
    'Tôi nói rõ là chưa biết, nhưng không đứng yên. Tôi xem có ảnh hưởng tới an toàn hay dịch vụ không, dự phòng còn không, tra tài liệu của hãng và ticket cũ trong vài phút, rồi hỏi trưởng ca sớm kèm dữ kiện đã có. Tôi không thử lệnh hay bấm nút mình không hiểu. Xong việc tôi viết nháp runbook cho lần sau.',
    ['Đoán rồi làm thử trên thiết bị thật', 'Bỏ qua vì không có hướng dẫn', 'Giấu việc mình không biết'], ['Bao lâu thì bạn gọi người khác?']),

  mcq('ops', 'q20-exam-pass', 1, 'm7-exam', 'Theo thông tin công khai của EPI và EXIN, bài thi CDFOM có 60 câu và cần đúng ít nhất bao nhiêu?',
    ['30 câu', '36 câu', '42 câu', '54 câu'], 2, '42 trên 60 câu là 70%. Hình thức thi có thể đổi, nên xác nhận lại với đơn vị đào tạo trước khi đăng ký.'),
  mcq('ops', 'q20-exam-pace', 1, 'm7-exam', '60 câu trong 90 phút. Sau 45 phút bạn nên làm xong khoảng bao nhiêu câu để kịp giờ?',
    ['Khoảng 15 câu', 'Khoảng 20 câu', 'Khoảng 25 câu', 'Khoảng 30 câu hoặc hơn'], 3, 'Trung bình 1,5 phút một câu, nên nửa giờ thi là nửa số câu. Làm nhanh hơn một chút để còn thời gian xem lại các câu đã đánh dấu.'),
  itv('ops', 'i20-exam-manage', 2, 'm7-exam', 'CDCP và CDFOM khác nhau ở điểm nào, và vì sao nên học CDCP trước?',
    'CDCP cho cái nhìn tổng thể về hạ tầng: điện, lạnh, cáp, an toàn. CDFOM đi vào quản lý vận hành cơ sở: mức dịch vụ, tổ chức đội, bảo trì, nhà thầu, rủi ro, tuân thủ. Phải hiểu hạ tầng gồm gì thì mới lập kế hoạch bảo trì và rủi ro cho nó được, nên CDCP là bước trước hợp lý.',
    ['Nói CDFOM chỉ là bản khó hơn của CDCP']),

  /* ----- CERT ----- */
  itv('ops', 'i20-svc-soc', 2, 'm10-services', 'SOC và CERT khác nhau thế nào? Có thể gộp làm một không?',
    'SOC chủ yếu giám sát và phát hiện liên tục trong một tổ chức. CERT hoặc CSIRT tiếp nhận báo cáo, phân tích, điều phối xử lý sự cố, kể cả với bên ngoài, và làm phần phòng ngừa như cảnh báo lỗ hổng. Trong khung của FIRST, giám sát là một trong năm nhóm dịch vụ và thường do SOC đảm nhiệm. Đơn vị nhỏ có thể gộp, nhưng phải viết rõ ai làm vai nào khi có sự cố lớn.',
    ['Nói CERT là SOC cấp cao hơn', 'Liệt kê công cụ thay vì nhiệm vụ']),
  mcq('ops', 'q20-intel-pir', 2, 'm10-intel', 'Câu nào là một yêu cầu tình báo tốt?',
    ['Theo dõi ransomware', 'Thu thập càng nhiều IP độc hại càng tốt', 'Nhóm nào đang đánh nhà cung cấp hosting trong khu vực, vào bằng đường nào, và ta có đang mở đường đó không?', 'Đọc mọi bản tin an ninh mỗi sáng'], 2, 'Yêu cầu tốt là câu hỏi mà câu trả lời làm thay đổi một việc cụ thể, ở đây là đóng hay giữ một đường vào.'),
  itv('ops', 'i20-mal-stop', 3, 'm10-malware', 'Bạn đang phân tích một mẫu mã độc. Khi nào thì dừng được?',
    'Khi trả lời được ba câu: nó đã làm gì trên máy này, tìm nó trên máy khác thế nào, và chặn nó ra sao. Đa số vụ chỉ cần tới phân tích tĩnh hoặc chạy trong lab. Tôi chỉ dịch ngược khi cần giải mã giao thức điều khiển, tìm khả năng giải mã dữ liệu, hoặc mẫu hoàn toàn mới. Phần chưa biết tôi ghi rõ trong báo cáo.',
    ['Phải đọc hết mã mới được kết luận', 'Sandbox báo sạch là dừng']),
  mcq('ops', 'q20-ex-after', 2, 'm10-exercise', 'Sau một buổi diễn tập, kết quả nào cho thấy nó có ích?',
    ['Mọi người đều được điểm cao', 'Buổi diễn kết thúc đúng giờ', 'Có ảnh chụp và danh sách tham dự', 'Có danh sách việc phải sửa, mỗi việc có tên người và ngày, được kiểm lại ở lần sau'], 3, 'Diễn tập để tìm lỗ hổng. Chấm điểm cá nhân khiến người ta diễn cho đẹp thay vì diễn cho thật.'),
  mcq('ops', 'q20-certcareer-niche', 1, 'm10-career', 'Với nền NOC data center, mũi nhọn nào là lợi thế tự nhiên khi vào CERT?',
    ['An ninh hệ điều khiển và hạ tầng: BMS, BMC, mạng quản lý', 'Thiết kế giao diện', 'Bán hàng giải pháp', 'Mật mã học lý thuyết'], 0, 'Ít người làm an ninh hiểu cả điện, lạnh và mạng quản lý, trong khi bạn gặp các thiết bị đó mỗi ngày.'),
  itv('ops', 'i20-certcareer-vuln', 3, 'm10-career', 'Một lỗ hổng CVSS 9.8 nằm trên máy nội bộ cô lập, một lỗ hổng 7.5 nằm trên cổng VPN và đang bị khai thác ngoài thực tế. Bạn xử lý cái nào trước?',
    'VPN trước. Điểm CVSS nói mức nghiêm trọng kỹ thuật, không nói rủi ro của riêng mình. VPN phơi ra Internet, quyền cao, và đã có người khai thác thật. Tôi xuất nhật ký, áp giảm thiểu hoặc vá, và điều tra xem đã bị vào chưa. Máy nội bộ vẫn phải vá, theo lịch gần, sau khi xác nhận nó cô lập thật.',
    ['Chọn theo điểm CVSS cao hơn', 'Vá xong VPN là coi như hết việc'], ['Khung nào giúp ra quyết định này có hệ thống?']),

  mcq('ops', 'q20-edge-order', 2, 'm11-pb-edge', 'Hãng VPN công bố lỗ hổng đang bị khai thác và đã có bản vá. Việc nào nên làm ngay trước khi vá?',
    ['Xóa nhật ký cho nhẹ máy', 'Xuất nhật ký và cấu hình ra nơi khác', 'Chờ hãng gọi điện xác nhận', 'Đổi tên thiết bị'], 1, 'Nâng cấp hoặc khởi động lại có thể xóa dấu vết. Xuất ra trước rồi vá, và điều tra song song: vá không đuổi được người đã vào.'),
  itv('ops', 'i20-edge-secrets', 3, 'm11-pb-edge', 'Đã vá xong thiết bị VPN từng bị khai thác. Vì sao vẫn phải đổi hàng loạt mật khẩu và khóa?',
    'Thiết bị giữ nhiều bí mật: tài khoản nối LDAP hoặc AD, khóa ký SAML, khóa VPN giữa các điểm, chứng chỉ, mật khẩu người dùng đi qua cổng đăng nhập, và các phiên đang sống. Kẻ tấn công lấy được thì dùng tiếp mà không cần lỗ hổng nữa. Tôi lập danh sách bí mật thiết bị từng giữ, đổi hết, hủy phiên, và có người xác nhận từng dòng.',
    ['Vá xong là an toàn', 'Chỉ đổi mật khẩu quản trị của thiết bị']),
  mcq('ops', 'q20-bec-lookalike', 2, 'm11-pb-bec', 'Email đổi số tài khoản đến từ đối tác: SPF, DKIM, DMARC đều đạt và nằm đúng trong chuỗi thư thật. Khả năng cao nhất là gì?',
    ['Email an toàn vì đã xác thực', 'Tên miền giống tên miền đối tác', 'Lỗi của bộ lọc thư rác', 'Hộp thư của đối tác đã bị chiếm'], 3, 'Ba cơ chế đó chỉ xác nhận thư gửi từ hệ thống của tên miền, không xác nhận người gửi. Gọi đối tác bằng số điện thoại đã lưu, không dùng số trong thư.'),
  itv('ops', 'i20-bec-whatlost', 3, 'm11-pb-bec', 'Giám đốc hỏi: "Ta mất những dữ liệu gì?". Bạn mới có NetFlow cho thấy 38 GB đi ra. Trả lời thế nào?',
    'Tôi nói điều đã chắc và điều chưa: "Đã xác nhận khoảng 38 GB rời máy chủ tệp, lúc nào, tới đâu. Chưa biết danh sách tệp." Rồi nêu cách tìm tiếp: lệnh nén hoặc chép trên máy cho biết thư mục, nhật ký truy cập cho biết tệp, và giờ cập nhật kế tiếp. Mỗi dòng kèm mức chắc chắn. Tôi không suy ra nội dung chỉ từ số byte.',
    ['"Chắc là không có gì quan trọng"', 'Liệt kê toàn bộ dữ liệu trên máy như thể đã mất hết']),
  itv('ops', 'i20-ddos-rtbh', 3, 'm11-pb-ddos', 'Một khách bị DDoS 80 Gbps làm nghẽn đường chung của mọi khách. Bạn đề nghị gì?',
    'Đường vào đã đầy nên phải xử lý ở phía nhà mạng. Nếu có FlowSpec hoặc trung tâm lọc đã thỏa thuận thì dùng trước vì giữ được dịch vụ của khách. Nếu chưa đủ, black hole IP bị đánh để cứu các khách còn lại, sau khi người có quyền duyệt và theo đúng hợp đồng. Khách bị ảnh hưởng được báo ngay, kèm giờ xem lại. Tôi cũng rà xem có xâm nhập nào diễn ra cùng lúc.',
    ['Thêm luật chặn trên tường lửa của mình', 'Black hole mà không báo khách'], ['Cần chuẩn bị gì trước với nhà mạng?']),
  mcq('ops', 'q20-dc-tenant', 2, 'm11-pb-dc', 'Máy của một khách thuê đang tấn công ra ngoài. Nhà cung cấp data center nên làm gì?',
    ['Đăng nhập vào máy để xóa mã độc', 'Rút điện máy chủ ngay', 'Lọc hoặc ngắt cổng theo quy định sử dụng và báo khách', 'Kể tên khách đó cho các khách khác'], 2, 'Nhà cung cấp kiểm soát cổng mạng, không kiểm soát nội dung máy của khách. Rút điện còn làm mất bằng chứng trong bộ nhớ.'),
  itv('ops', 'i20-dc-stranger', 3, 'm11-pb-dc', 'Camera cho thấy một người lạ vừa cắm thiết bị nhỏ vào switch trong khu kỹ thuật. Bạn xử lý thế nào?',
    'An toàn trước: gọi bảo vệ, không tự khống chế, xác định người đó còn bên trong không. Khóa thẻ liên quan và giữ nguyên hiện trường. Với thiết bị, tôi không rút vội: chụp ảnh, ghi cổng, xem lưu lượng, rồi tắt cổng switch. Xuất camera và nhật ký cửa, cả các ngày trước, kiểm tra các rack lân cận, và để pháp chế quyết định mời công an.',
    ['Rút thiết bị ra cắm vào máy mình xem', 'Chạy tới giữ người một mình']),
  mcq('ops', 'q20-report-time', 1, 'm11-report', 'Câu nào viết đúng kiểu báo cáo sự cố?',
    ['Dữ liệu thanh toán hoàn toàn an toàn', 'Do anh H bất cẩn', 'Chưa thấy dấu hiệu dữ liệu thanh toán bị lấy; nhật ký chỉ có từ 28/11 nên không loại trừ thời gian trước đó', 'Kẻ tấn công chắc chắn là nhóm X'], 2, 'Nói điều thấy được, giới hạn của bằng chứng, không khẳng định quá và không đổ lỗi cá nhân.'),

  /* ----- Điện dân dụng ----- */
  mcq('power', 'q20-home-meter', 1, 'm1h-start', 'Dây trước công tơ bị chảy vỏ. Bạn làm gì?',
    ['Tự quấn băng keo cách điện', 'Giữ khoảng cách và gọi đơn vị điện lực', 'Cắt dây rồi nối lại', 'Thay bằng dây to hơn'], 1, 'Phần trước công tơ thuộc điện lực và không có aptomat trong nhà nào cắt được nó.'),
  mcq('power', 'q20-home-ferrule', 2, 'm1h-join', 'Dây mềm nhiều sợi đấu vào cọc vít cần làm gì trước?',
    ['Xoắn lại rồi nhét vào', 'Cắt bớt vài sợi cho vừa', 'Ép đầu cốt đúng cỡ', 'Quấn băng keo quanh ruột đồng'], 2, 'Không ép cốt thì sợi tòe ra, tiếp xúc kém, nóng dần, và sợi lẻ có thể chạm cọc bên cạnh. Siết xong phải kéo thử.'),
  mcq('power', 'q20-home-rccb', 2, 'm1h-panel', 'Một nhánh chỉ lắp RCCB 30 mA, không có MCB. Thiếu gì?',
    ['Không bảo vệ quá tải và ngắn mạch', 'Không phát hiện được dòng rò', 'Không thiếu gì', 'Chỉ thiếu đèn báo'], 0, 'RCCB chỉ so dòng đi và dòng về. Cần MCB đi kèm, hoặc dùng RCBO gộp cả hai chức năng.'),
  mcq('power', 'q20-home-led', 2, 'm1h-switch', 'Đèn LED vẫn sáng mờ khi đã tắt công tắc. Kiểm tra gì trước tiên?',
    ['Thay aptomat lớn hơn', 'Công suất của đèn', 'Độ dài dây nối đất', 'Công tắc có đang cắt dây pha không, hay cắt nhầm dây trung tính'], 3, 'Nếu công tắc cắt dây trung tính thì đèn vẫn nối với pha, vừa sáng mờ vừa nguy hiểm khi thay bóng. Đèn báo trong công tắc và dây chạy song song cũng có thể gây ra.'),
  mcq('power', 'q20-home-heater', 2, 'm1h-socket', 'Bếp từ 4 kW dùng điện 230 V một pha kéo dòng khoảng bao nhiêu, và ổ cắm 10 A có dùng được không?',
    ['Khoảng 9 A, dùng được', 'Khoảng 17 A, không dùng được', 'Khoảng 30 A, dùng được nếu dây ngắn', 'Khoảng 4 A, dùng được'], 1, '4.000 / 230 là khoảng 17,4 A, vượt xa 10 A. Cần nhánh riêng, dây và aptomat theo nhãn máy và hướng dẫn của hãng.'),
  mcq('power', 'q20-home-pipe', 1, 'm1h-earth', 'Vì sao không dùng ống nước làm dây nối đất?',
    ['Ống nước đắt hơn dây đồng', 'Ống nước làm điện áp tăng', 'Đường ống có thể đứt quãng bằng nhựa, và khi có lỗi thì vòi nước mang điện', 'Chỉ vì không đẹp'], 2, 'Dòng lỗi cần một đường chắc chắn xuống đất. Ống có đoạn nhựa thì không dẫn, còn người chạm vòi nước lại thành đường đi của dòng điện.'),
  mcq('power', 'q20-home-photo', 1, 'm1h-conduit', 'Trước khi trát tường che ống điện, việc nào không được bỏ qua?',
    ['Sơn ống cho đẹp', 'Đo thông mạch, đo cách điện và chụp ảnh tuyến ống có thước', 'Cắt bớt dây thừa sát hộp', 'Đóng điện cho chạy thử cả ngày'], 1, 'Sau khi trát, sửa lỗi là phải đục tường. Ảnh có thước giúp người sau tránh khoan vào dây.'),
  mcq('power', 'q20-home-restart', 2, 'm1h-motor', 'Bơm chạy qua khởi động từ có mạch tự giữ. Đang chạy thì mất điện, năm phút sau có lại. Bơm sẽ thế nào?',
    ['Tự chạy lại ngay', 'Chạy ngược chiều', 'Cháy cuộn hút', 'Đứng yên cho tới khi có người bấm ON'], 3, 'Mất điện thì cuộn hút nhả, tiếp điểm tự giữ mở ra. Có điện lại mạch vẫn hở, nên máy không tự chạy bất ngờ. Nếu dùng phao điều khiển thì hành vi khác.'),
  mcq('power', 'q20-home-neutral', 2, 'm1h-fault', 'Ổ cắm không chạy thiết bị nào, bút thử điện sáng ở cả hai lỗ. Nghi gì?',
    ['Đứt dây pha', 'Đứt dây trung tính', 'Aptomat quá lớn', 'Ổ cắm hoàn toàn bình thường'], 1, 'Pha đi qua thiết bị đang cắm rồi hiện ở phía trung tính vì đường về bị đứt. Điện vẫn nguy hiểm dù thiết bị không chạy: cắt aptomat rồi mới tìm chỗ đứt.'),
  mcq('power', 'q20-home-bigger', 2, 'm1h-job', 'Khách nói aptomat 16 A hay nhảy, nhờ thay loại 32 A cho tiện. Dây trong tường là 2,5 mm². Bạn làm gì?',
    ['Thay ngay theo ý khách', 'Thay loại 25 A cho trung hòa', 'Từ chối nâng, đo tìm nguyên nhân, đề nghị tách nhánh hoặc đi dây mới nếu tải thật sự lớn', 'Nối tắt aptomat'], 2, 'Aptomat bảo vệ dây. Nâng lên 32 A thì dây 2,5 mm² có thể quá nhiệt mà không bị cắt, và người thay phải chịu trách nhiệm khi cháy.'),
];
