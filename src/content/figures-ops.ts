import type { Figure } from './figures.ts';

/* Sơ đồ cho các mô-đun vận hành NOC, máy chủ, thiết kế và quản lý cơ sở (m4 đến m7). Nội dung bám theo chính văn bài. */
export const FIGURES_OPS: Record<string, Figure> = {
  /* ---------------- m4: vận hành NOC ---------------- */
  'monitor-systems': {
    alt: 'Dữ liệu từ thiết bị hiện trường đi qua các hệ giám sát lên màn hình NOC',
    caption: 'Mỗi nhóm thiết bị có hệ giám sát riêng và nói giao thức riêng; DCIM gộp dữ liệu của BMS và EPMS để nhìn một chỗ. Giám sát điện nhẹ chi tiết hơn ở mô-đun Thiết kế.',
    spec: {
      kind: 'lanes',
      lanes: [
        { label: 'Lạnh, môi trường', tone: 'cooling', nodes: [{ t: 'Chiller, CRAH, cảm biến' }, { t: 'BACnet, Modbus', s: 'giao thức' }, { t: 'BMS', s: 'tòa nhà' }] },
        { label: 'Điện', tone: 'power', nodes: [{ t: 'Máy cắt, UPS, máy phát, ATS' }, { t: 'Modbus, SNMP', s: 'giao thức' }, { t: 'EPMS', s: 'giám sát điện' }] },
        { label: 'Mạng', tone: 'network', nodes: [{ t: 'Switch, router, firewall' }, { t: 'SNMP, syslog, NetFlow' }, { t: 'NMS', s: 'giám sát mạng' }] },
        { label: 'Gộp', tone: 'ok', nodes: [{ t: 'BMS, EPMS, API' }, { t: 'DCIM', s: 'sơ đồ rack, công suất, tài sản' }, { t: 'Màn hình NOC', s: 'một chỗ để nhìn' }] },
      ],
    },
  },
  'event-alarm-incident': {
    alt: 'Ba khái niệm sự kiện, cảnh báo, sự cố và ví dụ',
    caption: 'Sự kiện nhiều nhất, sự cố ít nhất. Phần lớn công việc của giám sát là lọc từ sự kiện ra cảnh báo thật, rồi từ cảnh báo ra sự cố cần xử lý.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Sự kiện (event)', s: 'điều đã xảy ra, thường bình thường. Ví dụ: máy phát chạy thử theo lịch', tone: 'neutral' },
        { t: 'Cảnh báo (alarm)', s: 'cần ai đó chú ý. Ví dụ: nhiệt độ lối nóng vượt ngưỡng', tone: 'power' },
        { t: 'Sự cố (incident)', s: 'mất hoặc suy giảm dịch vụ. Ví dụ: chiller dừng làm nhiệt độ tăng', tone: 'alert' },
      ],
    },
  },
  'alarm-levels': {
    alt: 'Bốn mức cảnh báo từ thông tin đến khẩn cấp',
    caption: 'Ngưỡng phân tầng cho NOC thời gian hành động trước khi tới mức nguy hiểm. Ví dụ nhiệt độ lối lạnh trong hình là minh họa, ngưỡng thật theo thiết kế của cơ sở.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Thông tin', s: 'trong dải khuyến nghị: ghi nhận, không cần làm gì', tone: 'ok' },
        { t: 'Cảnh báo sớm', s: 'vượt ngưỡng trên của dải khuyến nghị: có thời gian xử lý', tone: 'cooling' },
        { t: 'Nghiêm trọng', s: 'gần giới hạn cho phép của thiết bị: hành động ngay', tone: 'power' },
        { t: 'Khẩn cấp', s: 'vượt giới hạn, hoặc nhiều dãy cùng vượt: nguy cơ mất dịch vụ', tone: 'alert' },
      ],
    },
  },
  'itil-flow': {
    alt: 'Mối liên hệ giữa sự kiện, sự cố, vấn đề, thay đổi và cơ sở tri thức',
    caption: 'Sự cố được xử lý để khôi phục dịch vụ nhanh; vấn đề tìm nguyên nhân gốc để không lặp lại; sửa lâu dài thường là một thay đổi đi qua kiểm soát; sau đó cập nhật CMDB và tri thức.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Sự kiện', s: 'cảnh báo đến NOC, phân loại', tone: 'neutral' },
        { t: 'Sự cố', s: 'mở ticket, xử lý, khôi phục dịch vụ', tone: 'alert' },
        { t: 'Vấn đề', s: 'lặp lại hoặc nghiêm trọng: tìm nguyên nhân gốc (RCA)', tone: 'power' },
        { t: 'Thay đổi', s: 'sửa lâu dài, qua duyệt và MOP', tone: 'primary' },
        { t: 'CMDB, tri thức', s: 'cập nhật, ghi lại bài học', tone: 'ok' },
      ],
      loop: 'Vòng lặp cải tiến: tri thức mới giúp xử lý nhanh hơn và phân loại đúng hơn lần sau.',
    },
  },
  'escalation-two-way': {
    alt: 'Hai chiều chuyển bậc: theo chức năng và theo thứ bậc',
    caption: 'Chuyển bậc không phải thừa nhận thất bại mà là đưa việc tới người đủ năng lực hoặc thẩm quyền. Có hai chiều và có thể dùng cùng lúc.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'Theo chức năng', s: 'chuyển ngang', tone: 'cooling', rows: [
          { k: 'Hướng', v: 'Sang đội có chuyên môn' }, { k: 'Ví dụ', v: 'Từ NOC sang kỹ sư điện hoặc đội mạng' }, { k: 'Khi nào', v: 'Cần kiến thức hoặc quyền mà bậc hiện tại không có' } ] },
        { t: 'Theo thứ bậc', s: 'chuyển lên', tone: 'power', rows: [
          { k: 'Hướng', v: 'Lên cấp quản lý' }, { k: 'Ví dụ', v: 'Từ trưởng ca lên quản lý vận hành, giám đốc' }, { k: 'Khi nào', v: 'Sự cố lớn, nguy cơ ảnh hưởng hợp đồng, quyết định cần thẩm quyền' } ] },
      ],
    },
  },
  'call-script': {
    alt: 'Sáu phần của một cuộc gọi báo sự cố',
    caption: 'Một cuộc gọi báo sự cố tốt ngắn, có thứ tự, và kết thúc bằng xác nhận. Người nghe thường đang ngái ngủ hoặc đang bận: nói rõ cần họ làm gì.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Giới thiệu', s: 'tên, bộ phận, gọi vì sự cố gì' },
        { t: 'Hiện tượng', s: 'cái gì hỏng, từ lúc nào, ở đâu' },
        { t: 'Ảnh hưởng', s: 'ai, bao nhiêu, đã mất dịch vụ chưa, còn dự phòng không' },
        { t: 'Đã làm gì', s: 'những bước đã thử và kết quả' },
        { t: 'Cần gì', s: 'đến hiện trường, quyết định, hay chỉ để biết' },
        { t: 'Xác nhận', s: 'họ có nhận được không, bao lâu nữa đến, ghi giờ' },
      ],
    },
  },
  'handover-hub': {
    alt: 'Tám mục cần có trong một bản bàn giao ca',
    caption: 'Bàn giao tốt không dựa vào trí nhớ: có văn bản, người nhận đọc lại, và mục nào cũng phải được trả lời (kể cả "không có"). Thiếu một mục thường là nguồn của sự cố ca sau.',
    spec: {
      kind: 'hub',
      center: { t: 'Bàn giao ca', s: 'văn bản, đọc lại, hai bên xác nhận', tone: 'ok' },
      around: [
        { t: 'Sự cố đang mở', tone: 'alert' }, { t: 'Mất dự phòng, thiết bị lỗi', s: 'dù đã "không còn là sự cố"', tone: 'alert' },
        { t: 'Thay đổi, bảo trì', s: 'đang chạy hoặc sắp tới', tone: 'power' }, { t: 'Khách và nhà thầu', s: 'đang ở trong cơ sở', tone: 'primary' },
        { t: 'Chỉ số bất thường' }, { t: 'Cảnh báo đã tắt tạm', s: 'kèm lý do và hạn', tone: 'power' },
        { t: 'Việc còn dở' }, { t: 'Thông tin vận hành', s: 'thời tiết, lịch, ghi chú đặc biệt' },
      ],
    },
  },
  'doc-types': {
    alt: 'Năm loại tài liệu vận hành và khi nào dùng',
    caption: 'Chọn đúng loại tài liệu cho đúng tình huống: việc thường lệ dùng SOP, thay đổi cụ thể dùng MOP, khẩn cấp dùng EOP, phản ứng với một cảnh báo dùng runbook, giải pháp đã biết thì tra KB.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'SOP', s: 'quy trình chuẩn', tone: 'primary', rows: [{ k: 'Dùng khi', v: 'Việc lặp lại thường lệ' }, { k: 'Ví dụ', v: 'Vòng kiểm tra phòng máy, cho khách vào' }] },
        { t: 'MOP', s: 'phương pháp thực hiện', tone: 'power', rows: [{ k: 'Dùng khi', v: 'Một thay đổi hoặc bảo trì cụ thể' }, { k: 'Ví dụ', v: 'Bảo trì UPS-A; có điểm dừng và kế hoạch lui' }] },
        { t: 'EOP', s: 'quy trình khẩn cấp', tone: 'alert', rows: [{ k: 'Dùng khi', v: 'Tình huống khẩn cấp' }, { k: 'Ví dụ', v: 'Mất điện toàn bộ, cháy; ngắn, an toàn trên hết' }] },
        { t: 'Runbook', s: 'phản ứng với cảnh báo', tone: 'cooling', rows: [{ k: 'Dùng khi', v: 'Một cảnh báo hoặc loại sự cố' }, { k: 'Ví dụ', v: 'Nhiệt độ lối nóng vượt ngưỡng: kiểm tra, xử lý, chuyển bậc' }] },
        { t: 'KB', s: 'cơ sở tri thức', tone: 'ok', rows: [{ k: 'Dùng khi', v: 'Giải pháp đã biết cho vấn đề đã biết' }, { k: 'Ví dụ', v: 'Cổng switch báo CRC: vệ sinh đầu quang, thay patch cord' }] },
      ],
    },
  },
  'doc-lifecycle': {
    alt: 'Vòng đời một tài liệu vận hành',
    caption: 'Tài liệu không viết một lần rồi xong: sau mỗi sự cố hoặc thay đổi thiết bị phải cập nhật, và bản cũ phải được hủy để không ai làm theo nhầm.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Soạn', s: 'chuyên gia viết, người mới thử đọc theo' },
        { t: 'Duyệt', s: 'ghi phiên bản, ngày, người duyệt' },
        { t: 'Phân phối', s: 'một nơi duy nhất, có bản dùng khi mất mạng' },
        { t: 'Huấn luyện, diễn tập', s: 'dùng chính tài liệu này' },
        { t: 'Cập nhật', s: 'sau sự cố, đổi thiết bị, hoặc định kỳ' },
        { t: 'Hủy bản cũ', s: 'tránh nhầm bản hết hạn' },
      ],
    },
  },
  'rca-steps': {
    alt: 'Tám bước làm phân tích nguyên nhân gốc',
    caption: 'RCA đi từ dữ kiện tới hành động, và chỉ có giá trị nếu hành động được làm: mỗi hành động có một người chịu trách nhiệm và một hạn.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Thu thập dữ kiện', s: 'ticket, nhật ký, ảnh, lời kể' },
        { t: 'Dựng dòng thời gian', s: 'đồng bộ múi giờ và đồng hồ' },
        { t: 'Xác định tác động', s: 'thời gian ngừng, số khách, SLA' },
        { t: 'Phân tích nguyên nhân', s: '5 Whys, xương cá' },
        { t: 'Phân biệt nguyên nhân', s: 'trực tiếp, góp phần, gốc' },
        { t: 'Đề ra hành động', s: 'khắc phục, phòng ngừa, cải thiện phát hiện' },
        { t: 'Giao và theo dõi', s: 'một người, có hạn, đến khi xong' },
        { t: 'Chia sẻ bài học', s: 'cho các ca và bộ phận khác' },
      ],
    },
  },
  'five-whys': {
    alt: 'Ví dụ năm lần hỏi vì sao dẫn tới nguyên nhân gốc là quy trình thêm tải thiếu một bước',
    caption: 'Dừng ở "máy chủ bị chập" là dừng quá sớm. Nguyên nhân gốc nằm ở quy trình, nên hành động phòng ngừa là sửa quy trình và rà lại cả dãy, không phải nhắc nhở một người.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Rack C-12 mất điện A', s: 'lúc 02:14', tone: 'alert' },
        { t: 'Vì sao? Máy cắt nhánh nhảy', s: 'dòng vượt ngưỡng do một nguồn máy chủ bị chập', tone: 'neutral' },
        { t: 'Vì sao PDU phía trên cũng nhảy?', s: 'cài đặt cắt hai cấp quá gần nhau', tone: 'neutral' },
        { t: 'Vì sao chưa được xem xét?', s: 'sau khi thêm tải, không ai rà bảng phối hợp bảo vệ', tone: 'neutral' },
        { t: 'Nguyên nhân gốc', s: 'quy trình thêm tải thiếu bước kiểm tra phối hợp bảo vệ', tone: 'ok' },
      ],
    },
  },
  'fishbone': {
    alt: 'Biểu đồ xương cá với sáu nhánh nguyên nhân',
    caption: 'Khi chưa biết hướng, phân loại nguyên nhân khả dĩ vào các nhánh rồi loại trừ bằng dữ kiện. Sáu nhánh trên thường dùng cho data center.',
    spec: { kind: 'custom', id: 'fishbone' },
  },
  'postmortem-structure': {
    alt: 'Tám mục của một báo cáo sự cố',
    caption: 'Báo cáo không đổ lỗi: ghi cả điều làm tốt (dự phòng đã chạy, phát hiện sớm) lẫn điều chưa tốt, và mọi hành động có người chịu trách nhiệm và hạn.',
    spec: {
      kind: 'stack',
      layers: [
        { t: 'Tóm tắt', s: 'ba đến năm câu cho người không chuyên', tone: 'primary' },
        { t: 'Tác động', s: 'ai, bao lâu, bao nhiêu, vi phạm SLA nào', tone: 'alert' },
        { t: 'Dòng thời gian', s: 'từng sự kiện có giờ', tone: 'neutral' },
        { t: 'Nguyên nhân', s: 'trực tiếp, góp phần, gốc', tone: 'power' },
        { t: 'Điều làm tốt, điều chưa tốt', s: 'cái đã giảm thiệt hại và cái đã làm chậm hoặc tệ hơn', tone: 'ok' },
        { t: 'Hành động và bài học', s: 'từng việc, người chịu trách nhiệm, hạn, trạng thái', tone: 'cooling' },
      ],
    },
  },
  'defense-rings': {
    alt: 'Sáu lớp an ninh vật lý từ ngoài vào trong',
    caption: 'An ninh đi từ ngoài vào trong qua sáu lớp, mỗi lớp cần quyền riêng. Cửa hai lớp (mantrap) ở phòng máy ngăn người đi theo sau (tailgating) mà không quẹt thẻ.',
    spec: { kind: 'custom', id: 'defense-rings' },
  },
  'visitor-flow': {
    alt: 'Sáu bước khi khách hoặc nhà thầu vào cơ sở',
    caption: 'Không cho ai vào chỉ vì họ "nói là khách" hay "sếp bảo". Chỉ người trong danh sách được phê duyệt của khách mới được vào cho khách đó.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Yêu cầu trước', s: 'tên, công ty, thời gian, lý do, thiết bị' },
        { t: 'Tại sảnh', s: 'xuất trình giấy tờ, đối chiếu, nhận thẻ khách có ghi giờ' },
        { t: 'Phổ biến an toàn', s: 'lối thoát, nút báo cháy, quy định chụp ảnh' },
        { t: 'Đi cùng người dẫn', s: 'khi vào khu hạ tầng hoặc ngoài khu riêng của khách' },
        { t: 'Ghi nhật ký', s: 'giờ vào, giờ ra, khu vực đã vào' },
        { t: 'Kiểm tra khi ra', s: 'thiết bị mang ra đã được duyệt, trả thẻ' },
      ],
    },
  },
  'fire-three-steps': {
    alt: 'Ba bước ngăn, phát hiện, dập và công nghệ ở từng bước',
    caption: 'Phòng cháy tốt dồn sức vào hai bước đầu: ngăn cháy xảy ra và phát hiện thật sớm. Chữa cháy là lớp cuối; trong phòng máy, hệ chữa cháy được thiết kế để không phá hỏng thiết bị.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Ngăn', s: 'không để tải cháy tích tụ (carton, đồ giấy), kiểm soát nguồn nhiệt, vệ sinh, bảo trì ắc quy', tone: 'ok' },
        { t: 'Phát hiện sớm', s: 'đầu báo khói điểm, hút khói chủ động (ASD, VESDA), đầu báo nhiệt, phát hiện khí ắc quy', tone: 'power' },
        { t: 'Dập', s: 'khí sạch hoặc khí trơ, pre-action nước, sương nước, bình xách tay', tone: 'alert' },
      ],
    },
  },
  'foam-chain': {
    alt: 'Chuỗi tạo bọt chữa cháy từ nước và chất tạo bọt đến lớp bọt phủ mặt dầu',
    caption: 'Bọt chữa cháy là nước trộn chất tạo bọt, hút không khí để nở thành bọt, rồi phủ lên mặt dầu để cách ly không khí. Dùng cho dầu diesel, không dùng cho phòng máy chủ.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Nước chữa cháy', s: 'từ bể và bơm chữa cháy', tone: 'cooling' },
        { t: 'Bộ định lượng', s: 'trộn chất tạo bọt theo tỷ lệ cài sẵn (proportioner)', tone: 'primary' },
        { t: 'Dung dịch bọt', s: 'nước cộng chất tạo bọt, chưa có không khí', tone: 'neutral' },
        { t: 'Buồng bọt hoặc đầu phun', s: 'hút không khí vào để nở thành bọt', tone: 'power' },
        { t: 'Lớp bọt phủ mặt dầu', s: 'cách ly không khí, chặn hơi, làm mát', tone: 'ok' },
      ],
    },
  },
  'fire-sequence': {
    alt: 'Chuỗi hoạt động khi có cháy trong phòng máy',
    caption: 'Hệ chữa cháy khí cho phép người rời đi và có nút giữ hoặc hủy (hold, abort) trước khi xả. Không vào lại cho đến khi có người được phép đo và cho phép.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Cảnh báo mức 1', s: 'đầu báo hút khói báo sớm: NOC đi kiểm tra' },
        { t: 'Mức 2 hoặc hai vùng báo', s: 'báo động, còi, đèn, tín hiệu tới đội cứu hỏa' },
        { t: 'Tự động', s: 'đóng van gió, dừng quạt cấp gió ngoài, có thể dừng một số thiết bị' },
        { t: 'Sơ tán', s: 'có nút giữ (hold) hoặc hủy (abort) trong thời gian trễ' },
        { t: 'Xả khí', s: 'vào phòng kín, thoát áp qua van chuyên dụng' },
        { t: 'Không vào lại', s: 'đến khi được phép đo và cho phép' },
      ],
    },
  },
  'ticket-anatomy': {
    alt: 'Năm phần của một ticket tốt',
    caption: 'Một ticket tốt cho người nhận hiểu ngay mà không cần hỏi lại: việc gì, ở đâu, ảnh hưởng ai, đã làm gì, cần gì. Ticket mơ hồ làm mất thời gian đúng lúc cần nhanh.',
    spec: {
      kind: 'stack',
      layers: [
        { t: 'Tiêu đề', s: 'một dòng nêu hiện tượng và vị trí', tone: 'primary' },
        { t: 'Hiện tượng', s: 'cái gì hỏng, từ lúc nào, đang ra sao', tone: 'neutral' },
        { t: 'Phạm vi', s: 'thiết bị, rack, khách hàng bị ảnh hưởng', tone: 'power' },
        { t: 'Đã làm', s: 'các bước đã thử và kết quả', tone: 'ok' },
        { t: 'Cần', s: 'người nhận cần làm gì và trước hạn nào', tone: 'alert' },
      ],
    },
  },
  'scenario-loop': {
    alt: 'Khung xử lý chung cho các kịch bản: từ cảnh báo đến đóng sự cố',
    caption: 'Tám kịch bản khác nhau về chi tiết nhưng cùng một nhịp: xác nhận, phân loại, hành động theo runbook, chuyển bậc và thông báo, khôi phục, đóng và ghi chép.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Cảnh báo đến', s: 'ghi nhận giờ' },
        { t: 'Xác nhận', s: 'có thật không, ảnh hưởng gì' },
        { t: 'Phân loại', s: 'mức ưu tiên P1 đến P4' },
        { t: 'Hành động', s: 'theo runbook, an toàn trước' },
        { t: 'Chuyển bậc, thông báo', s: 'gọi đúng người, cập nhật theo nhịp' },
        { t: 'Khôi phục, đóng', s: 'xác nhận dịch vụ ổn, ghi chép, bàn giao' },
      ],
    },
  },
  'career-hub': {
    alt: 'Những hướng đi tiếp từ nghề NOC',
    caption: 'NOC là điểm xuất phát rộng: kỹ năng giám sát, xử lý sự cố và giao tiếp dùng được ở nhiều hướng. Chọn hướng dựa trên phần việc bạn thấy hứng thú nhất sau vài tháng làm thật.',
    spec: {
      kind: 'hub',
      center: { t: 'NOC', s: 'giám sát, xử lý sự cố, giao tiếp', tone: 'ok' },
      around: [
        { t: 'SOC analyst', s: 'giám sát an ninh', tone: 'alert' },
        { t: 'CERT, CSIRT', s: 'ứng phó sự cố an ninh', tone: 'alert' },
        { t: 'Kỹ sư mạng', s: 'CCNA, CCNP', tone: 'network' },
        { t: 'Kỹ sư điện hoặc lạnh', s: 'hạ tầng cơ sở', tone: 'power' },
        { t: 'Quản lý vận hành', s: 'facility manager', tone: 'primary' },
        { t: 'SRE, DevOps, cloud', s: 'hạ tầng đám mây', tone: 'cooling' },
      ],
    },
  },
  'ninety-days': {
    alt: 'Ba giai đoạn của kế hoạch thực tập ba tháng',
    caption: 'Đi từ quan sát đến làm có hướng dẫn rồi độc lập có giám sát. Không nhảy cóc: người mới gây sự cố vì làm việc ngoài khả năng chưa được kiểm chứng.',
    spec: {
      kind: 'timeline',
      items: [
        { when: 'Tháng 1', t: 'Quan sát và học bản đồ', s: 'đi cùng người cũ, học nhãn, sơ đồ, quy trình; chưa tự thao tác', tone: 'cooling' },
        { when: 'Tháng 2', t: 'Làm có hướng dẫn', s: 'thao tác dưới sự kèm của người có kinh nghiệm', tone: 'power' },
        { when: 'Tháng 3', t: 'Độc lập có giám sát', s: 'tự xử lý việc nhỏ, người cũ rà lại', tone: 'ok' },
      ],
    },
  },

  /* ---------------- m5: máy chủ, lưu trữ, ảo hóa ---------------- */
  'bmc-oob': {
    alt: 'Mạng quản lý ngoài băng tách khỏi mạng dữ liệu, nối cổng BMC của máy chủ tới switch quản lý và người vận hành',
    caption: 'BMC có cổng RJ45 riêng nối vào switch quản lý, tách hẳn mạng dữ liệu. Nhờ vậy khi mạng dữ liệu hoặc hệ điều hành chết, vẫn còn đường vào để bật, tắt và đọc nhật ký phần cứng. Mạng quản lý đặt sau firewall, không ra Internet.',
    spec: {
      kind: 'graph', w: 860, h: 322,
      groups: [
        { x: 270, y: 20, w: 330, h: 264, t: 'Máy chủ', tone: 'neutral' },
      ],
      nodes: [
        { id: 'ops', x: 70, y: 150, w: 110, h: 54, t: 'Người vận hành', s: 'VPN, bastion', tone: 'primary' },
        { id: 'fw', x: 215, y: 238, w: 100, h: 40, t: 'Firewall', tone: 'alert' },
        { id: 'oob', x: 745, y: 238, w: 150, h: 46, t: 'Switch quản lý', s: 'mạng OOB', tone: 'ok' },
        { id: 'os', x: 435, y: 82, w: 150, h: 46, t: 'Hệ điều hành, ứng dụng', tone: 'network' },
        { id: 'nic', x: 435, y: 150, w: 150, h: 40, t: 'Card mạng dữ liệu', tone: 'network' },
        { id: 'bmc', x: 435, y: 238, w: 150, h: 46, t: 'BMC (iDRAC, iLO...)', s: 'chip quản lý riêng', tone: 'ok' },
        { id: 'sw', x: 745, y: 150, w: 150, h: 46, t: 'Switch dữ liệu', s: 'leaf', tone: 'network' },
        { id: 'net', x: 745, y: 66, w: 150, h: 46, t: 'Mạng dữ liệu', s: 'khách, dịch vụ', tone: 'network' },
      ],
      edges: [
        { a: 'ops', b: 'fw', tone: 'ok', arrow: 'end' },
        { a: 'fw', b: 'bmc', tone: 'ok', arrow: 'end', label: 'HTTPS, Redfish' },
        { a: 'bmc', b: 'oob', tone: 'ok', arrow: 'both' },
        { a: 'nic', b: 'sw', tone: 'network', arrow: 'both' },
        { a: 'sw', b: 'net', tone: 'network', arrow: 'both' },
        { a: 'os', b: 'nic', tone: 'network' },
      ],
      notes: [
        { x: 275, y: 308, t: 'BMC chạy cả khi hệ điều hành treo hoặc máy đang tắt (còn nguồn chờ).', tone: 'ok' },
      ],
    },
  },
  'virt-layers': {
    alt: 'Các lớp từ máy chủ vật lý lên hypervisor và máy ảo, và so sánh với container',
    caption: 'Máy ảo mang theo hệ điều hành riêng nên nặng nhưng cách ly mạnh; container chia chung nhân của host nên nhẹ và khởi động trong giây. Một host vật lý hỏng kéo theo mọi VM hoặc pod trên nó.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'Máy ảo (VM)', s: 'hypervisor', tone: 'network', rows: [
          { k: 'Từ dưới lên', v: 'Phần cứng, hypervisor, mỗi VM có hệ điều hành riêng, rồi ứng dụng' },
          { k: 'Cách ly', v: 'Mạnh: mỗi VM tưởng mình là máy thật' },
          { k: 'Khi host hỏng', v: 'HA tự khởi động lại VM trên host khác (có gián đoạn ngắn)' } ] },
        { t: 'Container', s: 'Docker, Kubernetes', tone: 'cooling', rows: [
          { k: 'Từ dưới lên', v: 'Phần cứng, hệ điều hành của host, container engine, các container chứa ứng dụng và thư viện' },
          { k: 'Cách ly', v: 'Nhẹ hơn: dùng chung nhân hệ điều hành' },
          { k: 'Khi node hỏng', v: 'Kubernetes khởi động lại pod trên node khác' } ] },
        { t: 'Bare metal', s: 'máy chủ trần', tone: 'neutral', rows: [
          { k: 'Từ dưới lên', v: 'Phần cứng rồi hệ điều hành của khách, không lớp ảo hóa' },
          { k: 'Cách ly', v: 'Tối đa: khách thuê nguyên máy vật lý' },
          { k: 'Khi máy hỏng', v: 'Phải thay hoặc sửa máy; khách tự lo dự phòng' } ] },
      ],
    },
  },
  'backup-321': {
    alt: 'Quy tắc 3-2-1 trong sao lưu',
    caption: 'Ba bản dữ liệu, hai loại phương tiện, một bản ở nơi khác. Thêm một bản bất biến hoặc ngoại tuyến (air-gapped) để ransomware không mã hóa luôn các bản sao lưu.',
    spec: {
      kind: 'hub',
      center: { t: 'Dữ liệu sống', s: 'bản gốc đang chạy', tone: 'primary' },
      around: [
        { t: '3 bản', s: 'bản gốc và hai bản sao', tone: 'ok' },
        { t: '2 loại phương tiện', s: 'ví dụ đĩa và băng từ hoặc đám mây', tone: 'network' },
        { t: '1 bản ở nơi khác', s: 'khác tòa nhà hoặc khác địa điểm', tone: 'power' },
        { t: 'Bản bất biến hoặc ngoại tuyến', s: 'chống mã độc tống tiền', tone: 'alert' },
      ],
    },
  },
  'rpo-rto': {
    alt: 'Trục thời gian của một sự cố với RPO là lượng dữ liệu mất và RTO là thời gian khôi phục',
    caption: 'RPO là mốc sao lưu cuối cùng trước sự cố: dữ liệu sau mốc đó có thể mất. RTO là thời gian cho phép tính từ lúc sự cố tới khi dịch vụ chạy lại. Sao lưu càng thưa thì RPO càng lớn; khôi phục càng thủ công thì RTO càng dài.',
    spec: {
      kind: 'timeline',
      items: [
        { when: 'Trước', t: 'Bản sao lưu cuối cùng', s: 'đây là điểm khôi phục (RPO)', tone: 'ok' },
        { when: 'Khoảng cách RPO', t: 'Dữ liệu tạo ra sau bản sao lưu', s: 'có thể mất nếu không có cách khác', tone: 'power' },
        { when: 'Sự cố', t: 'Dịch vụ ngừng', s: 'đồng hồ RTO bắt đầu chạy', tone: 'alert' },
        { when: 'Khoảng cách RTO', t: 'Khôi phục', s: 'phát hiện, quyết định, phục hồi, kiểm tra', tone: 'cooling' },
        { when: 'Sau', t: 'Dịch vụ chạy lại', s: 'xác nhận dữ liệu đúng', tone: 'ok' },
      ],
    },
  },
  'patch-cycle': {
    alt: 'Sáu bước của quy trình vá lỗi',
    caption: 'Vá lỗi là một thay đổi có rủi ro, nên đi qua đánh giá, thử, duyệt, triển khai theo đợt và có kế hoạch lui. Firmware (BIOS, BMC, card RAID) cũng vậy.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Đánh giá', s: 'thông báo lỗ hổng, điểm CVSS, ảnh hưởng' },
        { t: 'Thử', s: 'trên môi trường kiểm thử' },
        { t: 'Phê duyệt', s: 'qua quy trình thay đổi, chọn cửa sổ bảo trì' },
        { t: 'Triển khai theo đợt', s: 'một phần nhỏ trước, theo dõi' },
        { t: 'Kế hoạch lui', s: 'sẵn sàng quay về bản cũ' },
        { t: 'Ghi nhận', s: 'cập nhật CMDB' },
      ],
    },
  },

  /* ---------------- m6: thiết kế, cáp, chiếu sáng, tuân thủ ---------------- */
  'build-lifecycle': {
    alt: 'Vòng đời một dự án data center từ nhu cầu đến vận hành',
    caption: 'Nghiệm thu (commissioning) là cơ hội duy nhất để thử những thứ mà sau này không dám thử khi đã có khách. Báo cáo nghiệm thu là bản gốc của hệ thống để NOC đối chiếu về sau.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Nhu cầu', s: 'kW IT, mức sẵn sàng, ngân sách', tone: 'primary' },
        { t: 'Chọn địa điểm', s: 'điện, mạng, rủi ro, nước, khí hậu', tone: 'neutral' },
        { t: 'Thiết kế', s: 'ý tưởng rồi chi tiết', tone: 'network' },
        { t: 'Mua sắm, thi công', tone: 'power' },
        { t: 'Nghiệm thu', s: 'năm mức thử', tone: 'alert' },
        { t: 'Bàn giao vận hành', s: 'tài liệu, huấn luyện, bảo trì', tone: 'ok' },
        { t: 'Vận hành, mở rộng', s: 'theo giai đoạn', tone: 'cooling' },
      ],
    },
  },
  'commissioning-levels': {
    alt: 'Năm mức nghiệm thu từ thử tại nhà máy đến thử tích hợp',
    caption: 'Mỗi mức tin cậy hơn mức trước và đắt hơn khi sai. Mức 5 mô phỏng sự cố thật (mất lưới, mất UPS, mất chiller) khi hệ thống đang chịu tải giả, để xem các phần phối hợp đúng không.',
    spec: {
      kind: 'stack',
      layers: [
        { t: 'Mức 5: thử tích hợp', s: 'mô phỏng sự cố thật khi đang chịu tải', tone: 'alert' },
        { t: 'Mức 4: thử từng hệ thống', s: 'điện, lạnh với tải giả (load bank), kiểm tra bảo vệ và báo động', tone: 'power' },
        { t: 'Mức 3: khởi động và thử chức năng', s: 'từng thiết bị', tone: 'cooling' },
        { t: 'Mức 2: kiểm tra lắp đặt', s: 'đúng vị trí, đấu nối, nhãn, bản vẽ', tone: 'network' },
        { t: 'Mức 1: thử tại nhà máy', s: 'factory witness test', tone: 'neutral' },
      ],
    },
  },
  'structured-cabling': {
    alt: 'Sơ đồ phân cấp cáp có cấu trúc theo TIA-942',
    caption: 'Cáp đi theo phân cấp: từ phòng đầu vào (ER), qua khu phân phối chính (MDA), khu phân phối ngang (HDA), khu phân phối vùng (ZDA, tùy chọn) tới khu thiết bị (EDA). Các khu này phản chiếu kiến trúc spine-leaf. Phân cấp giúp thêm hoặc đổi thiết bị mà không phải kéo lại cáp từ đầu.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Nhà mạng', s: 'cáp quang vào tòa nhà', tone: 'neutral' },
        { t: 'ER', s: 'phòng đầu vào, ranh giới (demarcation) với nhà mạng', tone: 'network' },
        { t: 'MDA', s: 'khu phân phối chính: switch lõi, router', tone: 'primary' },
        { t: 'HDA', s: 'khu phân phối ngang: switch tập hợp cho các dãy rack', tone: 'power' },
        { t: 'ZDA', s: 'khu phân phối vùng: điểm nối phụ, tùy chọn', tone: 'cooling' },
        { t: 'EDA', s: 'khu thiết bị: rack máy chủ (leaf ở đầu dãy, giữa dãy hoặc đỉnh rack)', tone: 'ok' },
      ],
    },
  },
  'lighting-three': {
    alt: 'Ba loại chiếu sáng và nguồn điện của từng loại',
    caption: 'Ba loại có nguồn điện khác nhau để mất điện chính thì vẫn thấy đường ra. Việc tách chiếu sáng khỏi UPS của tải IT là thông lệ thiết kế thường gặp, không phải chuẩn nào cũng bắt buộc.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'Chiếu sáng làm việc', tone: 'power', rows: [{ k: 'Để làm gì', v: 'Đọc nhãn, đấu cáp, thao tác an toàn' }, { k: 'Nguồn điện', v: 'Từ nguồn có máy phát dự phòng; thường không cấp từ UPS của tải IT' }] },
        { t: 'Chiếu sáng thoát hiểm', tone: 'alert', rows: [{ k: 'Để làm gì', v: 'Giúp mọi người thấy đường ra khi mất nguồn chính' }, { k: 'Nguồn điện', v: 'Ắc quy riêng, không dựa vào UPS của IT' }] },
        { t: 'Biển chỉ lối thoát', tone: 'ok', rows: [{ k: 'Để làm gì', v: 'Chỉ hướng ra, thấy cả khi mất điện' }, { k: 'Nguồn điện', v: 'Cùng hệ đèn thoát hiểm' }] },
      ],
    },
  },
  'audit-flow': {
    alt: 'Các bước của một cuộc kiểm toán và vai trò của NOC',
    caption: 'NOC là nguồn bằng chứng sống: người trực được hỏi "việc này bạn làm thế nào" và ticket, nhật ký ra vào, MOP, biên bản diễn tập được lấy mẫu. Không bao giờ sửa ngược bản ghi cũ cho "đẹp".',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Lập phạm vi, kế hoạch', s: 'với kiểm toán viên' },
        { t: 'Xem tài liệu', s: 'chính sách, quy trình, hồ sơ' },
        { t: 'Phỏng vấn', s: 'NOC trả lời việc mình làm' },
        { t: 'Lấy mẫu bằng chứng', s: 'ticket, nhật ký, MOP, biên bản diễn tập' },
        { t: 'Quan sát hiện trường', s: 'cửa, camera, khóa tủ, nhãn' },
        { t: 'Kết quả', s: 'phát hiện, mức độ, kế hoạch khắc phục có hạn' },
      ],
    },
  },

  /* ---------------- m1, m1e: điện ---------------- */
  'loto-steps': {
    alt: 'Sáu bước khóa treo LOTO',
    caption: 'Điểm sống còn là bước kiểm tra đã hết điện: đo thử trên chỗ biết có điện trước và sau. Mỗi người khóa bằng khóa cá nhân và chỉ tự tháo khóa của mình.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Thông báo', s: 'cho những người liên quan' },
        { t: 'Tắt thiết bị', s: 'theo trình tự' },
        { t: 'Cô lập', s: 'cầu dao, dao cách ly' },
        { t: 'Khóa và treo biển', s: 'khóa cá nhân, ghi tên, giờ' },
        { t: 'Đo kiểm không điện', s: 'thử trên chỗ có điện trước và sau' },
        { t: 'Làm việc, tháo khóa', s: 'mỗi người tháo khóa của mình' },
      ],
    },
  },
  'who-does-what': {
    alt: 'Ai được làm gì với thiết bị điện: NOC và kỹ thuật viên có phép',
    caption: 'NOC nhìn, đọc, báo và chuyển bậc; việc mở tủ điện và thao tác trong tủ dành cho người có phép và trang bị bảo hộ. EPO chỉ bấm khi có nguy hiểm tính mạng.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'NOC', tone: 'ok', rows: [
          { k: 'Được', v: 'Xem trạng thái và số đo trên giám sát; đọc đèn báo, nhìn mặt tủ từ xa' },
          { k: 'Không', v: 'Mở tủ điện, đo trong tủ; tự đóng lại cầu dao nhảy' },
          { k: 'EPO', v: 'Chỉ khi có nguy hiểm tính mạng' } ] },
        { t: 'Kỹ thuật viên có phép', tone: 'power', rows: [
          { k: 'Được', v: 'Mở tủ, đo trong tủ theo quy trình và trang bị bảo hộ' },
          { k: 'Đóng cầu dao', v: 'Có, sau khi tìm nguyên nhân' },
          { k: 'EPO', v: 'Theo quy trình' } ] },
      ],
    },
  },
  'vfd-cube': {
    alt: 'Công suất bơm hoặc quạt giảm theo lập phương của tốc độ',
    caption: 'Luật tỷ lệ của bơm và quạt ly tâm: lưu lượng tỷ lệ N, cột áp N², công suất N³. Giảm tốc 20% giảm công suất gần một nửa, vì vậy biến tần là cách tiết kiệm điện lớn nhất cho bơm và quạt. Đúng khi không có cột áp tĩnh lớn; thực tế tiết kiệm ít hơn.',
    spec: {
      kind: 'bars',
      unit: '% công suất so với 100% tốc độ',
      max: 100,
      items: [
        { t: 'Tốc độ 100%', v: 100, label: '100%', tone: 'alert' },
        { t: 'Tốc độ 90%', v: 73, label: '73%', tone: 'power' },
        { t: 'Tốc độ 80%', v: 51, label: '51%', tone: 'power' },
        { t: 'Tốc độ 70%', v: 34, label: '34%', tone: 'cooling' },
        { t: 'Tốc độ 50%', v: 12.5, label: '12,5%', tone: 'ok' },
      ],
    },
  },
  'vfd-blocks': {
    alt: 'Ba khối của biến tần: chỉnh lưu, tụ DC, nghịch lưu',
    caption: 'Biến tần đổi xoay chiều thành một chiều rồi tạo lại xoay chiều có tần số và điện áp điều chỉnh được (PWM). Giữ V/f gần hằng để từ thông động cơ ổn định khi đổi tốc độ.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Lưới 3 pha', s: 'tần số và điện áp cố định', tone: 'power' },
        { t: 'Chỉnh lưu', s: 'xoay chiều thành một chiều', tone: 'neutral' },
        { t: 'Tụ DC link', s: 'làm phẳng điện áp', tone: 'neutral' },
        { t: 'Nghịch lưu PWM', s: 'tạo ba pha tần số và điện áp điều chỉnh được', tone: 'primary' },
        { t: 'Động cơ', s: 'tốc độ thay đổi theo tần số', tone: 'cooling' },
      ],
    },
  },

  /* ---------------- m7: quản lý cơ sở ---------------- */
  'sla-ola-uc': {
    alt: 'Ba loại cam kết dịch vụ: SLA với khách, OLA giữa các đội, UC với nhà thầu',
    caption: 'Ba cam kết phải khớp nhau như các mắt xích: nếu SLA hứa với khách khắc phục trong 4 giờ mà hãng UPS chỉ cam kết đến nơi sau 8 giờ thì SLA đang hứa quá khả năng.',
    spec: {
      kind: 'graph', w: 860, h: 250,
      nodes: [
        { id: 'k', x: 100, y: 125, w: 150, h: 56, t: 'Khách hàng', s: 'thuê chỗ, điện, kết nối', tone: 'primary' },
        { id: 'c', x: 430, y: 125, w: 180, h: 66, t: 'Cơ sở vận hành', s: 'NOC, kỹ thuật, an ninh', tone: 'ok' },
        { id: 'o', x: 760, y: 50, w: 160, h: 52, t: 'Đội nội bộ khác', s: 'điện, lạnh, mạng', tone: 'cooling' },
        { id: 'u', x: 760, y: 200, w: 160, h: 52, t: 'Nhà thầu ngoài', s: 'hãng UPS, chiller, nhà mạng', tone: 'power' },
      ],
      edges: [
        { a: 'k', b: 'c', tone: 'primary', arrow: 'both', label: 'SLA' },
        { a: 'c', b: 'o', tone: 'cooling', arrow: 'both', label: 'OLA' },
        { a: 'c', b: 'u', tone: 'power', arrow: 'both', label: 'UC' },
      ],
      notes: [
        { x: 100, y: 190, t: 'Ví dụ: phản hồi P1 trong 15 phút', align: 'middle' },
        { x: 560, y: 24, t: 'Ví dụ: đội điện nhận việc trong 10 phút', align: 'middle' },
        { x: 560, y: 244, t: 'Ví dụ: hãng UPS đến trong 4 giờ, 24/7', align: 'middle' },
      ],
    },
  },
  'downtime-minutes': {
    alt: 'Phút dừng tối đa mỗi tháng theo độ sẵn sàng cam kết',
    caption: 'Mỗi chữ số 9 thêm vào cắt thời gian cho phép đi mười lần. Với 30 ngày (43.200 phút): 99,9% cho 43,2 phút; 99,99% chỉ còn 4,32 phút: quá ngắn để chờ người xử lý tay, nên phải dựa vào thiết kế dự phòng.',
    spec: {
      kind: 'bars',
      unit: 'phút dừng tối đa trong một tháng 30 ngày',
      max: 43.2,
      items: [
        { t: '99,9%', v: 43.2, label: '43,2 phút', tone: 'power' },
        { t: '99,95%', v: 21.6, label: '21,6 phút', tone: 'power' },
        { t: '99,99%', v: 4.32, label: '4,32 phút', tone: 'cooling' },
        { t: '99,999%', v: 0.43, label: '0,43 phút (khoảng 26 giây)', tone: 'ok' },
      ],
    },
  },
  'control-hierarchy': {
    alt: 'Thứ tự ưu tiên của biện pháp kiểm soát mối nguy',
    caption: 'Biện pháp càng ở trên càng mạnh vì nó không phụ thuộc vào việc con người nhớ và làm đúng. Bảo hộ cá nhân (PPE) là lớp cuối cùng và yếu nhất, không bao giờ là biện pháp duy nhất.',
    spec: {
      kind: 'stack',
      side: 'mạnh nhất ở trên',
      layers: [
        { t: '1. Loại bỏ mối nguy', s: 'cắt điện hoàn toàn rồi mới làm, hoặc thi công khi tắt tải', tone: 'ok' },
        { t: '2. Thay thế', s: 'dùng công cụ hạ áp, dung dịch ít độc', tone: 'cooling' },
        { t: '3. Biện pháp kỹ thuật', s: 'rào chắn, che chắn, thông gió: tấm che tủ điện, quạt hút', tone: 'network' },
        { t: '4. Biện pháp hành chính', s: 'quy trình, giấy phép, biển cảnh báo, đào tạo, toolbox talk', tone: 'power' },
        { t: '5. Bảo hộ cá nhân (PPE)', s: 'găng cách điện, kính, mũ, giày: lớp cuối, yếu nhất', tone: 'alert' },
      ],
    },
  },
  'ptw-flow': {
    alt: 'Năm bước của giấy phép làm việc',
    caption: 'Giấy phép chỉ có hiệu lực trong khung giờ ghi trên đó và đúng phạm vi. Hết hạn là dừng, xin lại.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Xin phép', s: 'mô tả việc, địa điểm, thời gian, mối nguy, biện pháp' },
        { t: 'Kiểm tra hiện trường', s: 'người có thẩm quyền xác nhận cách ly' },
        { t: 'Cấp phép', s: 'ký, hiệu lực trong khung giờ ghi trên giấy' },
        { t: 'Làm việc', s: 'đúng phạm vi; hết hạn là dừng' },
        { t: 'Đóng phép', s: 'dọn hiện trường, trả cách ly, ký đóng' },
      ],
    },
  },
  'access-lifecycle': {
    alt: 'Vòng đời quyền ra vào: vào, chuyển, nghỉ',
    caption: 'Rủi ro nằm ở hai đầu cuối của vòng đời: quyền cấp thừa lúc vào và quyền không thu hồi lúc chuyển hoặc nghỉ. Rà soát quyền định kỳ (ví dụ mỗi quý) là cách bắt được cả hai.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Vào', s: 'phê duyệt, kiểm tra nhận dạng, cấp thẻ đúng khu và đúng thời hạn. Lỗi hay gặp: cấp quyền "mọi khu vực" cho tiện', tone: 'ok' },
        { t: 'Chuyển bộ phận', s: 'thu hồi quyền cũ, cấp quyền mới. Lỗi hay gặp: quyền chồng quyền', tone: 'power' },
        { t: 'Nghỉ, hết hợp đồng', s: 'thu thẻ, tắt quyền ngày cuối, trả chìa. Lỗi hay gặp: quên tắt quyền nhà thầu', tone: 'alert' },
      ],
    },
  },
  'mac-flow': {
    alt: 'Bảy bước của quy trình thêm, di chuyển, thay đổi thiết bị (MAC)',
    caption: 'MAC là việc lặp lại nhiều nhất ở cơ sở đang chạy, nên cần quy trình nhất quán. Điểm hay sai: đánh giá thiếu (còn U nhưng hết công suất nhánh B) và nối nhầm nhánh A/B.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Yêu cầu', s: 'ticket kèm kích thước, công suất, số nguồn, cáp, tản nhiệt' },
        { t: 'Đánh giá khả thi', s: 'chỗ U, công suất nhánh A và B, làm mát, cổng mạng, đường cáp' },
        { t: 'Duyệt', s: 'theo mức rủi ro: thay đổi chuẩn hay thông thường' },
        { t: 'Chuẩn bị', s: 'nhãn, cáp, bộ nguồn, tấm chắn trống, chỗ để hàng' },
        { t: 'Thực hiện', s: 'theo MOP; hai nguồn A/B nối đúng nhánh; nhãn đúng' },
        { t: 'Kiểm tra sau', s: 'thiết bị lên, giám sát thấy, công suất, nhiệt độ' },
        { t: 'Cập nhật', s: 'tài liệu, DCIM, đóng ticket' },
      ],
    },
  },
  'procure-flow': {
    alt: 'Sáu bước mua sắm và đấu thầu',
    caption: 'Mua sắm tốt không chỉ chọn giá thấp nhất: đánh giá cả điều khoản bảo trì, thời gian đến nơi và khả năng cung cấp phụ tùng, rồi theo dõi hiệu suất sau khi ký.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Xác định nhu cầu' }, { t: 'Mời chào giá' }, { t: 'Đánh giá' }, { t: 'Đàm phán' }, { t: 'Ký hợp đồng' }, { t: 'Theo dõi' },
      ],
    },
  },
  'doc-hierarchy': {
    alt: 'Bốn bậc tài liệu từ chính sách đến hướng dẫn công việc',
    caption: 'Càng lên cao càng ngắn, ổn định và do cấp cao duyệt; càng xuống thấp càng chi tiết, đổi thường xuyên và do người quản lý trực tiếp duyệt.',
    spec: {
      kind: 'stack',
      side: 'ngắn, ổn định, cấp cao duyệt ở trên',
      layers: [
        { t: 'Chính sách (policy)', s: 'nguyên tắc và cam kết, ngắn gọn. Ví dụ: chính sách kiểm soát ra vào. Lãnh đạo cao nhất duyệt', tone: 'primary' },
        { t: 'Tiêu chuẩn (standard)', s: 'yêu cầu bắt buộc cụ thể. Ví dụ: thẻ báo mất phải khóa trong vòng một giờ', tone: 'network' },
        { t: 'Quy trình (procedure)', s: 'các bước thực hiện. Ví dụ: quy trình cấp thẻ nhà thầu', tone: 'power' },
        { t: 'Hướng dẫn, biểu mẫu', s: 'danh sách kiểm tra, mẫu ghi chép. Ví dụ: mẫu phiếu ra vào', tone: 'ok' },
      ],
    },
  },
  'three-lines': {
    alt: 'Mô hình ba tuyến phòng thủ',
    caption: 'Ba tuyến cùng bảo vệ tổ chức: người làm việc hằng ngày tự quản rủi ro, bộ phận chuyên trách đặt chuẩn và giám sát, kiểm toán nội bộ đánh giá độc lập và báo lên lãnh đạo.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Tuyến một', s: 'các đội vận hành (NOC, kỹ thuật, an ninh) tự quản lý rủi ro và tuân thủ hằng ngày' },
        { t: 'Tuyến hai', s: 'bộ phận rủi ro, tuân thủ, an toàn đặt chuẩn, hướng dẫn và giám sát' },
        { t: 'Tuyến ba', s: 'kiểm toán nội bộ: độc lập, đánh giá toàn bộ hệ thống, báo lên lãnh đạo' },
      ],
    },
  },
  'drill-types': {
    alt: 'Bốn loại diễn tập từ họp trên giấy đến thử chuyển sang địa điểm dự phòng',
    caption: 'Đi từ nhẹ và thường xuyên đến nặng và hiếm. Diễn tập nào cũng có mục tiêu, người quan sát, buổi rút kinh nghiệm, và phải thử cả những thứ "hiển nhiên" như số điện thoại, quyền truy cập từ xa, chìa khóa.',
    spec: {
      kind: 'timeline',
      items: [
        { when: 'Vài lần mỗi năm', t: 'Tabletop', s: 'họp, đưa kịch bản, đi qua từng bước trên giấy', tone: 'ok' },
        { when: 'Hằng năm hoặc theo thay đổi', t: 'Diễn tập chức năng', s: 'làm thật một phần: gọi theo cây gọi, thử chuyển máy phát', tone: 'cooling' },
        { when: 'Ít hơn vì tốn công', t: 'Diễn tập toàn phần', s: 'mô phỏng sự kiện lớn, gồm cả sơ tán, giao tiếp', tone: 'power' },
        { when: 'Theo chính sách, thường hằng năm', t: 'Thử DR', s: 'chuyển dịch vụ sang địa điểm dự phòng', tone: 'alert' },
      ],
    },
  },
  'pdca': {
    alt: 'Vòng PDCA với ví dụ bảo trì ắc quy',
    caption: 'Vòng cải tiến liên tục: thử ở quy mô nhỏ, đo, rồi chuẩn hóa nếu tốt. Ví dụ trong hình là bảo trì ắc quy: đo nội trở hằng quý trên một dãy thay vì hằng năm.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Plan', s: 'nhiều sự cố ắc quy yếu: mục tiêu là phát hiện sớm', tone: 'primary' },
        { t: 'Do', s: 'đo nội trở hằng quý trên một dãy thay vì hằng năm', tone: 'cooling' },
        { t: 'Check', s: 'phát hiện bình yếu sớm hơn mấy tháng', tone: 'power' },
        { t: 'Act', s: 'áp dụng cho mọi dãy, cập nhật SOP', tone: 'ok' },
      ],
      loop: 'Sau Act, quay lại Plan với mục tiêu mới.',
    },
  },
  'sld-example': {
    alt: 'Ví dụ bản vẽ một sợi của hệ điện 2N từ lưới tới máy chủ hai nguồn',
    caption: 'Ví dụ minh họa, không phải một cơ sở thật. Cách đọc bản vẽ một sợi: bắt đầu từ nguồn rồi đi xuống tải; tìm điểm chuyển đổi (ATS, máy cắt), điểm dự phòng (đường A và B) và điểm chung duy nhất (SPOF). Ở đây hai đường độc lập tới máy chủ hai nguồn; máy phát cấp cho cả hai qua ATS.',
    spec: {
      kind: 'graph', w: 860, h: 330,
      groups: [
        { x: 20, y: 14, w: 650, h: 112, t: 'Đường A', tone: 'power' },
        { x: 20, y: 204, w: 650, h: 112, t: 'Đường B', tone: 'cooling' },
      ],
      nodes: [
        { id: 'ga', x: 80, y: 76, w: 96, h: 44, t: 'Lưới A', tone: 'power' },
        { id: 'ta', x: 210, y: 76, w: 90, h: 44, t: 'MBA A', tone: 'power' },
        { id: 'aa', x: 340, y: 76, w: 100, h: 44, t: 'ATS, MSB A', tone: 'power' },
        { id: 'ua', x: 480, y: 76, w: 90, h: 44, t: 'UPS A', tone: 'power' },
        { id: 'pa', x: 610, y: 76, w: 90, h: 44, t: 'PDU A', tone: 'power' },
        { id: 'gb', x: 80, y: 266, w: 96, h: 44, t: 'Lưới B', tone: 'cooling' },
        { id: 'tb', x: 210, y: 266, w: 90, h: 44, t: 'MBA B', tone: 'cooling' },
        { id: 'ab', x: 340, y: 266, w: 100, h: 44, t: 'ATS, MSB B', tone: 'cooling' },
        { id: 'ub', x: 480, y: 266, w: 90, h: 44, t: 'UPS B', tone: 'cooling' },
        { id: 'pb', x: 610, y: 266, w: 90, h: 44, t: 'PDU B', tone: 'cooling' },
        { id: 'g', x: 340, y: 171, w: 112, h: 44, t: 'Máy phát', s: 'dự phòng', tone: 'alert' },
        { id: 'r', x: 780, y: 171, w: 110, h: 60, t: 'Máy chủ', s: 'hai nguồn A và B', tone: 'primary' },
      ],
      edges: [
        { a: 'ga', b: 'ta', tone: 'power', arrow: 'end' }, { a: 'ta', b: 'aa', tone: 'power', arrow: 'end' }, { a: 'aa', b: 'ua', tone: 'power', arrow: 'end' }, { a: 'ua', b: 'pa', tone: 'power', arrow: 'end' },
        { a: 'gb', b: 'tb', tone: 'cooling', arrow: 'end' }, { a: 'tb', b: 'ab', tone: 'cooling', arrow: 'end' }, { a: 'ab', b: 'ub', tone: 'cooling', arrow: 'end' }, { a: 'ub', b: 'pb', tone: 'cooling', arrow: 'end' },
        { a: 'g', b: 'aa', tone: 'alert', arrow: 'end', dash: true }, { a: 'g', b: 'ab', tone: 'alert', arrow: 'end', dash: true },
        { a: 'pa', b: 'r', tone: 'power', arrow: 'end' }, { a: 'pb', b: 'r', tone: 'cooling', arrow: 'end' },
      ],
    },
  },
};
