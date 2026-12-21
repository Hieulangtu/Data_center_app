import type { Pillar, Question } from '../types.ts';

/* Câu hỏi cho các bài m7 bổ sung (mức dịch vụ, ca kíp, an toàn, an ninh, tiến độ, môi trường, GRC) */

const mcq = (id: string, pillar: Pillar, level: 1 | 2 | 3, lessonId: string, q: string, options: string[], answer: number, shortAnswer: string, needsVerify?: boolean): Question => ({
  id, pillar, level, kind: 'mcq', lessonId, q, options, answer, shortAnswer, ...(needsVerify ? { needsVerify } : {}),
});
const itv = (id: string, pillar: Pillar, level: 1 | 2 | 3, lessonId: string, q: string, shortAnswer: string, pitfalls?: string[]): Question => ({
  id, pillar, level, kind: 'interview', lessonId, q, shortAnswer, ...(pitfalls ? { pitfalls } : {}),
});

export const QUESTIONS8: Question[] = [
  // m7-service
  mcq('q-svc-1', 'ops', 1, 'm7-service', 'SLA khác OLA ở điểm nào?', ['SLA giữa cơ sở và khách hàng, OLA giữa các đội trong cùng tổ chức', 'SLA là của nhà cung cấp, OLA là của khách', 'SLA chỉ nói về giá, OLA chỉ nói về kỹ thuật', 'Hai thứ giống nhau'], 0, 'SLA là cam kết với khách hàng; OLA là cam kết giữa các đội nội bộ để đỡ cho SLA.'),
  mcq('q-svc-2', 'ops', 2, 'm7-service', 'SLA hứa sửa máy lạnh trong 4 giờ nhưng hợp đồng với hãng chỉ cam kết "ngày làm việc kế tiếp". Vấn đề là gì?', ['Không có vấn đề gì', 'Cam kết với khách chặt hơn chuỗi hợp đồng bên dưới, cơ sở tự hứa điều không kiểm soát được', 'Hãng lỗi hợp đồng', 'SLA quá dài'], 1, 'Cam kết với khách không được chặt hơn OLA và hợp đồng nhà cung cấp (UC) đỡ phía dưới.'),
  mcq('q-svc-3', 'ops', 2, 'm7-service', 'Cam kết độ sẵn sàng 99,99% trong tháng 30 ngày cho phép dừng tối đa khoảng bao lâu?', ['43,2 phút', '21,6 phút', '4,32 phút', '26 giây'], 2, '43.200 phút x 0,0001 = 4,32 phút.'),
  mcq('q-svc-4', 'ops', 1, 'm7-service', 'Phân tích nhu cầu của khách bắt đầu bằng gì?', ['Chọn thiết bị', 'Hỏi dịch vụ nào của khách phụ thuộc vào cơ sở và mất thì thiệt hại thế nào', 'Báo giá', 'Ký hợp đồng'], 1, 'Hiểu nghiệp vụ và thiệt hại khi gián đoạn rồi mới chuyển thành chỉ số đo được.'),
  itv('q-svc-5', 'ops', 2, 'm7-service', 'Bạn làm gì khi khách đòi mức dịch vụ cao hơn năng lực hiện tại của cơ sở?', 'Nói rõ khoảng cách giữa nhu cầu và năng lực trước khi ký, đưa phương án (nâng cấp, tính phí khác, hạ kỳ vọng), không hứa điều chuỗi hỗ trợ không đáp ứng được.', ['Ký trước, tính sau', 'Hứa miệng ngoài hợp đồng']),

  // m7-staffing
  mcq('q-stf-1', 'ops', 2, 'm7-staffing', 'Một vị trí trực 24/7 với ca 8 giờ, 5 ngày mỗi tuần, sau khi trừ phép, lễ, ốm cần khoảng bao nhiêu người?', ['3 người', 'Khoảng 5 người', '10 người', '2 người'], 1, '1.095 ca mỗi năm chia cho khoảng 225 ca mỗi người ra khoảng 4,8, tức khoảng 5 người.'),
  mcq('q-stf-2', 'ops', 1, 'm7-staffing', 'Ma trận kỹ năng dùng để làm gì?', ['Tính lương', 'Biết ca nào đang thiếu người biết làm việc gì và phát hiện điểm yếu chỉ một người biết', 'Chấm điểm thi đua', 'Đặt tên thiết bị'], 1, 'Xác định lỗ hổng năng lực và điểm yếu chỉ một người biết, để xếp ca và lập kế hoạch đào tạo.'),
  mcq('q-stf-3', 'ops', 2, 'm7-staffing', 'Điều nào đúng về thuê ngoài?', ['Thuê ngoài chuyển hết trách nhiệm cho nhà thầu', 'Khách vẫn xem cơ sở là bên chịu trách nhiệm, nên cần SLA, hội nhập an toàn và giám sát nhà thầu', 'Không cần giữ ai nội bộ', 'Nhà thầu không cần tuân thủ quy trình ra vào'], 1, 'Trách nhiệm với khách không chuyển được; phải có SLA, đào tạo hội nhập và giám sát.'),
  mcq('q-stf-4', 'ops', 1, 'm7-staffing', 'Vì sao cần thời gian chồng giữa hai ca?', ['Để người ca trước đi sớm', 'Để bàn giao đầy đủ, không mất thông tin', 'Để tăng lương', 'Không cần thiết'], 1, 'Bàn giao 15 đến 30 phút giúp truyền tải việc đang dở và cảnh báo còn mở.'),
  itv('q-stf-5', 'ops', 3, 'm7-staffing', 'Làm thêm giờ kéo dài ở đội NOC nói lên điều gì và bạn xử lý thế nào?', 'Là dấu hiệu thiếu người hoặc xếp ca chưa tốt, dẫn đến mệt mỏi và sai sót. Tính lại số người cần theo giờ phải phủ, điều chỉnh ca, tuyển hoặc thuê hỗ trợ, và theo dõi giờ làm thêm như một chỉ số.'),

  // m7-ohs
  mcq('q-ohs-1', 'safety', 1, 'm7-ohs', 'Trong thang ưu tiên biện pháp kiểm soát rủi ro, lớp nào yếu nhất và dùng sau cùng?', ['Loại bỏ mối nguy', 'Biện pháp kỹ thuật', 'Biện pháp hành chính', 'Bảo hộ cá nhân (PPE)'], 3, 'PPE là lớp cuối cùng và yếu nhất; ưu tiên loại bỏ, thay thế và biện pháp kỹ thuật trước.'),
  mcq('q-ohs-2', 'safety', 2, 'm7-ohs', 'RAMS gồm những gì?', ['Bảng lương và hợp đồng', 'Đánh giá rủi ro và phương án thi công', 'Hóa đơn và biên bản nghiệm thu', 'Danh sách thiết bị'], 1, 'Risk Assessment and Method Statement: nhà thầu nộp trước khi làm việc.'),
  mcq('q-ohs-3', 'safety', 2, 'm7-ohs', 'Trong LOTO, ai tháo khóa khi công việc xong?', ['Trưởng ca', 'Bất kỳ ai có chìa', 'Mỗi người tự tháo khóa của mình', 'NOC'], 2, 'Mỗi người có khóa và chìa riêng và tự tháo khóa của mình, sau khi dọn dụng cụ và kiểm tra an toàn.'),
  mcq('q-ohs-4', 'safety', 2, 'm7-ohs', 'Mở cầu dao đầu vào UPS có đủ để coi bên trong vắng điện không?', ['Đủ', 'Không, ắc quy và tụ vẫn tích năng lượng', 'Đủ nếu chờ 1 phút', 'Đủ nếu có biển cảnh báo'], 1, 'Ắc quy và tụ vẫn có điện; chỉ người được đào tạo mới cách ly và đo vắng điện.'),
  mcq('q-ohs-5', 'safety', 1, 'm7-ohs', 'Suýt xảy ra tai nạn (near miss) nên được xử lý thế nào?', ['Bỏ qua vì không ai bị thương', 'Báo cáo, ghi lại và điều tra để học', 'Chỉ nhắc miệng', 'Giấu để không bị trách'], 1, 'Near miss là cơ hội học miễn phí; phải báo cáo và điều tra như tai nạn.'),
  itv('q-ohs-6', 'safety', 2, 'm7-ohs', 'Vai trò của NOC với giấy phép làm việc là gì?', 'Giữ sổ giấy phép còn hiệu lực, đối chiếu người vào với giấy phép, gọi trưởng ca khi thấy việc làm ngoài phạm vi. NOC không cấp phép điện và không tự cách ly điện nếu không được giao rõ.', ['Tự mở cầu dao cho nhà thầu']),
  mcq('q-ohs-7', 'safety', 2, 'm7-ohs', 'Khi vào không gian hạn chế (hầm cáp, bể chứa) điều nào là bắt buộc?', ['Vào nhanh rồi ra', 'Đo khí, có người canh bên ngoài và kế hoạch cứu hộ', 'Vào một mình cho đỡ lộn xộn', 'Chỉ cần đèn pin'], 1, 'Đo oxy và khí độc, có người canh, liên lạc và cứu hộ; không vào một mình.'),

  // m7-secmgmt
  mcq('q-sec-1', 'ops', 1, 'm7-secmgmt', 'Người lạ cầm hộp nặng nhờ bạn giữ cửa khu vực hạn chế. Cách xử lý đúng?', ['Giữ cửa giúp', 'Lịch sự chỉ đường tới quầy tiếp đón, mỗi người tự quẹt thẻ', 'Cho vào rồi báo sau', 'Mời vào uống nước'], 1, 'Đó là bám đuôi (tailgating); mỗi người phải tự xác thực.'),
  mcq('q-sec-2', 'ops', 2, 'm7-secmgmt', 'Người tự xưng kỹ thuật hãng đòi sửa gấp UPS, đưa số điện thoại để bạn xác nhận. Nên làm gì?', ['Gọi số họ đưa', 'Đối chiếu lịch và phiếu việc, gọi lại số đã đăng ký của hãng', 'Cho vào vì khẩn cấp', 'Hỏi tên rồi cho vào'], 1, 'Không dùng số do người đó đưa; xác minh qua kênh đã đăng ký.'),
  mcq('q-sec-3', 'ops', 2, 'm7-secmgmt', 'Vì sao cần rà soát quyền ra vào định kỳ?', ['Để thay thẻ mới', 'Vì quyền có xu hướng phình ra theo thời gian (người chuyển bộ phận, nhà thầu xong việc)', 'Để thu phí', 'Không cần'], 1, 'Rà soát thu hồi quyền không còn cần và tạo bằng chứng cho kiểm toán.'),
  mcq('q-sec-4', 'ops', 1, 'm7-secmgmt', 'Khi nhân viên báo mất thẻ ra vào, cần làm gì ngay?', ['Chờ sáng mai', 'Khóa thẻ ngay trong phút đó và ghi nhận sự cố', 'Cấp thẻ tạm không ghi chép', 'Không làm gì'], 1, 'Khóa thẻ ngay, ghi ticket, cấp thẻ thay thế theo quy trình.'),
  itv('q-sec-5', 'ops', 3, 'm7-secmgmt', 'Làm thế nào để nhân viên cấp thấp dám dừng một khách quan trọng không có thẻ?', 'Quy trình áp dụng cho mọi người, lãnh đạo công khai bảo vệ người làm đúng, tập huấn tình huống và có đường dây báo trưởng ca; xây dựng văn hóa dám hỏi, không trách người đã làm đúng quy trình.'),

  // m7-schedule
  mcq('q-sch-1', 'ops', 1, 'm7-schedule', 'Đường găng (critical path) là gì?', ['Chuỗi việc rẻ nhất', 'Chuỗi việc dài nhất quyết định thời gian ngắn nhất xong dự án', 'Việc nhiều người nhất', 'Việc làm đầu tiên'], 1, 'Là chuỗi việc dài nhất; việc trên đó trễ thì cả dự án trễ.'),
  mcq('q-sch-2', 'ops', 2, 'm7-schedule', 'Ước lượng ba điểm: lạc quan 4 ngày, khả dĩ nhất 6 ngày, bi quan 14 ngày. Thời gian kỳ vọng theo PERT?', ['6 ngày', '7 ngày', '8 ngày', '10 ngày'], 1, '(4 + 4 x 6 + 14) / 6 = 42 / 6 = 7 ngày.'),
  mcq('q-sch-3', 'ops', 2, 'm7-schedule', 'Dự án có ngân sách 100, kế hoạch đã xong 50%, thực tế xong 40%, đã chi 55. SPI bằng bao nhiêu và nói lên điều gì?', ['0,8: dự án chậm tiến độ', '1,25: dự án nhanh', '0,73: chi vượt', '1,0: đúng kế hoạch'], 0, 'SPI = EV / PV = 40 / 50 = 0,8, nghĩa là chậm; CPI = 40 / 55 khoảng 0,73 là vượt chi.'),
  mcq('q-sch-4', 'ops', 2, 'm7-schedule', 'Muốn rút ngắn dự án, nên tập trung vào đâu?', ['Việc có slack lớn', 'Việc nằm trên đường găng', 'Việc đơn giản nhất', 'Việc cuối cùng'], 1, 'Chỉ rút ngắn việc găng mới rút ngắn dự án; thêm người cho việc có slack không giúp gì.'),
  mcq('q-sch-5', 'ops', 1, 'm7-schedule', '"Phạm vi trôi" (scope creep) là gì?', ['Dự án xong sớm', 'Việc thêm lẻ tẻ không qua kiểm soát thay đổi', 'Đổi nhà thầu', 'Giảm ngân sách'], 1, 'Yêu cầu thêm không qua phiếu thay đổi làm trễ tiến độ và vượt ngân sách.'),

  // m7-envmgmt
  mcq('q-env-1', 'facility', 1, 'm7-envmgmt', 'ISO 50001 là chuẩn về gì?', ['Hệ thống quản lý năng lượng', 'An toàn thông tin', 'Chất lượng sản phẩm', 'An toàn lao động'], 0, 'ISO 50001 là hệ thống quản lý năng lượng; ISO 14001 là quản lý môi trường.'),
  mcq('q-env-2', 'facility', 2, 'm7-envmgmt', 'Vì sao tháp giải nhiệt cần chương trình xử lý nước và vệ sinh?', ['Để nước đẹp hơn', 'Nước ấm có thể nuôi Legionella gây bệnh phổi', 'Để tăng PUE', 'Để giảm tiếng ồn'], 1, 'Legionella phát triển trong nước ấm; cần xử lý nước, vệ sinh, xả đáy và ghi hồ sơ.'),
  mcq('q-env-3', 'facility', 2, 'm7-envmgmt', 'Ổ đĩa hỏng chứa dữ liệu khách cần xử lý thế nào trước khi thải bỏ?', ['Vứt vào thùng rác điện tử', 'Xóa an toàn hoặc hủy vật lý, lưu chứng nhận, bàn giao cho đơn vị được phép', 'Bán trên mạng', 'Mang về nhà'], 1, 'Phải xóa hoặc hủy dữ liệu, giữ chứng từ chuỗi bàn giao.'),
  mcq('q-env-4', 'facility', 1, 'm7-envmgmt', 'NOC có được nạp hoặc xả môi chất lạnh khi thấy áp suất thấp không?', ['Được, nếu cẩn thận', 'Không, chỉ thợ có chứng nhận; NOC báo cảnh báo cho kỹ thuật', 'Được vào ban đêm', 'Được nếu có găng'], 1, 'Thao tác môi chất cần chứng nhận; NOC ghi nhận và báo.'),
  itv('q-env-5', 'facility', 3, 'm7-envmgmt', 'Nêu ba cách giảm điện tiêu thụ của một phòng máy đang chạy.', 'Ngăn khí nóng và lạnh, đậy tấm trống, bịt khe hở; nâng nhiệt độ cấp khí trong dải ASHRAE; biến tần cho quạt và bơm; gỡ máy chủ không dùng; tận dụng làm mát tự nhiên khi thời tiết cho phép.'),

  // m7-grc
  mcq('q-grc-1', 'ops', 1, 'm7-grc', 'GRC viết tắt của gì?', ['Quản trị, rủi ro và tuân thủ', 'Giám sát, báo cáo, kiểm soát', 'Hệ thống chữa cháy', 'Chiller, rack, cáp'], 0, 'Governance, Risk and Compliance: quản trị, rủi ro, tuân thủ.'),
  mcq('q-grc-2', 'ops', 2, 'm7-grc', 'Trong mô hình ba tuyến, kiểm toán nội bộ là tuyến nào?', ['Tuyến một', 'Tuyến hai', 'Tuyến ba, độc lập với hai tuyến kia', 'Không thuộc tuyến nào'], 2, 'Tuyến ba độc lập đánh giá toàn hệ thống và báo cáo lên lãnh đạo.'),
  mcq('q-grc-3', 'ops', 2, 'm7-grc', 'Khi sắp kiểm toán bạn phát hiện thiếu một biên bản. Cách đúng?', ['Điền bổ sung giống như làm từ trước', 'Ghi nhận khoảng trống, khắc phục từ nay và giải trình trung thực', 'Hủy hồ sơ liên quan', 'Nhờ đồng nghiệp ký thay'], 1, 'Sửa lùi hồ sơ là gian lận, nghiêm trọng hơn nhiều so với thiếu sót ban đầu.'),
  mcq('q-grc-4', 'ops', 2, 'm7-grc', 'Sổ tuân thủ (compliance register) nên có những cột nào là chính?', ['Yêu cầu, nguồn, chủ sở hữu, bằng chứng, tần suất', 'Tên và ngày sinh', 'Giá thiết bị', 'Số điện thoại khách'], 0, 'Biến "chắc là có làm" thành "đây là bằng chứng" với chủ sở hữu và tần suất rõ ràng.'),
  itv('q-grc-5', 'ops', 3, 'm7-grc', 'Tài liệu chính sách, quy trình và biểu mẫu khác nhau thế nào?', 'Chính sách là nguyên tắc ngắn do lãnh đạo duyệt; tiêu chuẩn là yêu cầu bắt buộc cụ thể; quy trình là các bước thực hiện; biểu mẫu và hướng dẫn là công cụ làm việc. Mỗi tài liệu có chủ sở hữu, phiên bản và chu kỳ rà soát.'),
];
