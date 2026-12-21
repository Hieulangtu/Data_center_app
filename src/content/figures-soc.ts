import type { Figure } from './figures.ts';

/* Sơ đồ cho mô-đun SOC (m8). Nội dung là kiến thức chuẩn phổ biến, bám theo chính văn bài; địa chỉ, tên máy, tên miền chỉ là ví dụ minh họa. */
export const FIGURES_SOC: Record<string, Figure> = {
  'soc-triad': {
    alt: 'SOC dựa trên ba thành phần con người, quy trình, công nghệ, và nhận thông tin về mối đe dọa',
    caption: 'Một SOC tốt không chỉ là công cụ. Công nghệ cho thấy tín hiệu, quy trình bảo đảm mọi người làm đồng đều, con người đưa ra phán đoán. Thiếu một trong ba thì hai phần còn lại cũng không cứu được.',
    spec: {
      kind: 'hub',
      center: { t: 'SOC', s: 'phát hiện, phân tích, ứng phó', tone: 'primary' },
      around: [
        { t: 'Con người', s: 'Tier 1, 2, 3, trưởng ca, quản lý', tone: 'ok' },
        { t: 'Quy trình', s: 'runbook, playbook, escalation, bàn giao', tone: 'power' },
        { t: 'Công nghệ', s: 'SIEM, EDR, NDR, SOAR, ticket', tone: 'network' },
        { t: 'Thông tin mối đe dọa', s: 'IOC, báo cáo, ATT&CK', tone: 'alert' },
      ],
    },
  },
  'soc-tiers': {
    alt: 'Ba bậc phân tích của SOC từ triage cảnh báo, điều tra sự cố đến săn mối đe dọa',
    caption: 'Công việc đi từ rộng và nhanh (Tier 1 xử lý nhiều cảnh báo, mỗi cái vài phút) sang hẹp và sâu (Tier 3 xử lý ít việc, mỗi việc vài ngày). Tên gọi và ranh giới khác nhau ở mỗi tổ chức.',
    spec: {
      kind: 'stack',
      side: 'sâu hơn và ít việc hơn khi đi lên',
      layers: [
        { t: 'Tier 3: săn mối đe dọa, kỹ thuật phát hiện, phân tích sâu', s: 'tìm điều chưa ai thấy, viết quy tắc mới, dẫn dắt sự cố lớn', tone: 'alert' },
        { t: 'Tier 2: điều tra sự cố', s: 'xác định phạm vi, nguyên nhân, đề xuất ngăn chặn', tone: 'power' },
        { t: 'Tier 1: triage cảnh báo', s: 'xác minh, làm giàu, đóng hoặc chuyển lên, ghi chép', tone: 'network' },
        { t: 'Nguồn tín hiệu', s: 'nhật ký, EDR, mạng, email, báo cáo người dùng', tone: 'neutral' },
      ],
    },
  },
  'cia-triad': {
    alt: 'Ba mục tiêu bảo mật: bí mật, toàn vẹn, sẵn sàng',
    caption: 'Mọi cảnh báo xâm phạm ít nhất một trong ba tính chất. Biện pháp bảo vệ thường kéo các tính chất ngược chiều nhau, ví dụ cô lập một máy chủ tăng an toàn nhưng giảm sẵn sàng.',
    spec: {
      kind: 'hub',
      center: { t: 'Dữ liệu và hệ thống', s: 'tài sản cần bảo vệ', tone: 'primary' },
      around: [
        { t: 'Bí mật', s: 'chỉ người được phép xem. Phá bởi: lộ dữ liệu, lộ mật khẩu', tone: 'alert' },
        { t: 'Toàn vẹn', s: 'không bị sửa trái phép. Phá bởi: sửa cấu hình, cấy mã độc', tone: 'power' },
        { t: 'Sẵn sàng', s: 'dùng được khi cần. Phá bởi: DDoS, ransomware', tone: 'network' },
      ],
    },
  },
  'kill-chain': {
    alt: 'Bảy bước của Cyber Kill Chain từ do thám đến hành động mục tiêu',
    caption: 'Càng phát hiện ở bước đầu thì càng rẻ để dừng; cảnh báo ở bước cuối thường đã có thiệt hại. Mỗi cảnh báo nên được đặt vào một bước để biết cần tìm gì ở trước và sau.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: '1. Do thám', s: 'thu thập thông tin mục tiêu', tone: 'neutral' },
        { t: '2. Vũ khí hóa', s: 'chuẩn bị mã độc, tài liệu độc', tone: 'neutral' },
        { t: '3. Phát tán', s: 'email, web, USB', tone: 'network' },
        { t: '4. Khai thác', s: 'mã chạy được trên máy', tone: 'power' },
        { t: '5. Cài đặt', s: 'bám trụ trên máy', tone: 'power' },
        { t: '6. Điều khiển (C2)', s: 'gọi về máy chủ kẻ tấn công', tone: 'alert' },
        { t: '7. Hành động mục tiêu', s: 'lấy dữ liệu, mã hóa, phá hoại', tone: 'alert' },
      ],
    },
  },
  'attack-tactics': {
    alt: 'Mười lăm chiến thuật của ATT&CK Enterprise nhóm theo giai đoạn: chuẩn bị, vào, mở rộng, đạt mục tiêu',
    caption: 'Chiến thuật là "kẻ tấn công muốn đạt điều gì ở giai đoạn này". Hình theo ma trận Enterprise từ ATT&CK v19 (15 chiến thuật; Defense Evasion cũ đã tách thành Stealth và Defense Impairment). Chia nhóm chỉ để dễ nhớ; trong thực tế thứ tự linh hoạt và kẻ tấn công quay lại các bước nhiều lần.',
    spec: {
      kind: 'lanes',
      lanes: [
        { label: 'Chuẩn bị', tone: 'neutral', nodes: [{ t: 'Reconnaissance', s: 'do thám' }, { t: 'Resource Development', s: 'chuẩn bị hạ tầng, công cụ' }] },
        { label: 'Vào và đứng chân', tone: 'power', nodes: [{ t: 'Initial Access', s: 'đường vào' }, { t: 'Execution', s: 'chạy mã' }, { t: 'Persistence', s: 'bám trụ' }, { t: 'Privilege Escalation', s: 'nâng quyền' }, { t: 'Stealth', s: 'giảm dấu vết, khó bị nhận ra' }, { t: 'Defense Impairment', s: 'vô hiệu hóa biện pháp bảo vệ' }] },
        { label: 'Mở rộng', tone: 'network', nodes: [{ t: 'Credential Access', s: 'lấy thông tin xác thực' }, { t: 'Discovery', s: 'khám phá môi trường' }, { t: 'Lateral Movement', s: 'di chuyển ngang' }, { t: 'Collection', s: 'thu gom dữ liệu' }] },
        { label: 'Đạt mục tiêu', tone: 'alert', nodes: [{ t: 'Command and Control', s: 'điều khiển từ xa' }, { t: 'Exfiltration', s: 'lấy dữ liệu ra' }, { t: 'Impact', s: 'phá hoại, mã hóa' }] },
      ],
    },
  },
  'pyramid-pain': {
    alt: 'Pyramid of Pain: sáu tầng chỉ báo từ mã băm đến hành vi và độ khó đối với kẻ tấn công',
    caption: 'Chặn tầng đáy thì kẻ tấn công đổi dễ dàng; chặn tầng đỉnh thì họ phải thay đổi cách làm. Phát hiện tốt kết hợp cả hai: tầng đáy rẻ và nhanh, tầng đỉnh bền.',
    spec: {
      kind: 'stack',
      side: 'càng lên cao càng bền và càng khó làm',
      layers: [
        { t: 'TTP: chiến thuật, kỹ thuật, quy trình', s: 'rất khó đổi: kẻ tấn công phải học cách làm mới', tone: 'alert' },
        { t: 'Công cụ', s: 'khó: phải tìm hoặc viết công cụ khác', tone: 'alert' },
        { t: 'Dấu vết mạng và máy', s: 'phiền: đổi mutex, khóa registry, mẫu lưu lượng', tone: 'power' },
        { t: 'Tên miền', s: 'đơn giản: đăng ký tên mới, tốn chút tiền và thời gian', tone: 'network' },
        { t: 'Địa chỉ IP', s: 'dễ: chuyển sang IP khác', tone: 'network' },
        { t: 'Mã băm tệp', s: 'tầm thường: đổi một byte là đổi mã băm', tone: 'ok' },
      ],
    },
  },
  'siem-pipeline': {
    alt: 'Đường đi của nhật ký trong SIEM từ nguồn qua thu thập, chuẩn hóa, làm giàu, lưu, quy tắc đến cảnh báo và điều tra',
    caption: 'Mỗi bước có thể hỏng riêng: nguồn không gửi, parser đọc sai trường, làm giàu thiếu dữ liệu, quy tắc quá rộng. Khi một cảnh báo hay lạ, hãy xem nó hỏng ở bước nào.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Nguồn', s: 'máy, mạng, ứng dụng, đám mây', tone: 'neutral' },
        { t: 'Thu thập', s: 'agent, syslog, API', tone: 'network' },
        { t: 'Chuẩn hóa', s: 'tách trường, đặt tên chung', tone: 'network' },
        { t: 'Làm giàu', s: 'vị trí IP, chủ tài khoản, IOC', tone: 'power' },
        { t: 'Lưu và lập chỉ mục', s: 'tìm kiếm nhanh', tone: 'primary' },
        { t: 'Quy tắc, tương quan', s: 'tạo cảnh báo', tone: 'alert' },
        { t: 'Hàng đợi, điều tra', s: 'người phân tích', tone: 'ok' },
      ],
      loop: 'Chỉnh quy tắc theo phản hồi của người phân tích: cảnh báo nhiễu thì chỉnh, bỏ sót thì thêm.',
    },
  },
  'triage-flow': {
    alt: 'Quy trình triage cảnh báo gồm hiểu, xác minh, làm giàu, đặt trong bối cảnh, quyết định và ghi chép',
    caption: 'Hai kết luận đóng được (báo nhầm, đúng nhưng vô hại) đều phải có lý do viết ra. Đúng và có hại, hoặc chưa đủ thông tin mà không loại trừ được rủi ro, thì chuyển lên; đóng nhầm một cảnh báo thật nặng hơn nhiều so với chuyển nhầm một cảnh báo giả.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Hiểu cảnh báo', s: 'quy tắc nào, điều kiện gì, tài sản nào', tone: 'neutral' },
        { t: 'Xác minh', s: 'mở nhật ký thô, đối chiếu', tone: 'network' },
        { t: 'Làm giàu', s: 'tra IOC, chủ máy, lịch sử', tone: 'power' },
        { t: 'Đặt trong bối cảnh', s: 'có thay đổi hoặc quét được duyệt không', tone: 'primary' },
        { t: 'Quyết định', s: 'báo nhầm, vô hại, có hại, thiếu thông tin', tone: 'alert' },
        { t: 'Ghi chép', s: 'đóng có lý do hoặc chuyển lên đủ thông tin', tone: 'ok' },
      ],
    },
  },
  'net-visibility': {
    alt: 'Vị trí các nguồn tín hiệu mạng: firewall, DNS và proxy, cảm biến IDS qua SPAN, EDR trên máy, và SIEM nhận tất cả',
    caption: 'Mỗi điểm nhìn thấy một phần. Firewall thấy ranh giới, cảm biến SPAN hoặc TAP thấy lưu lượng đi qua switch lõi, EDR thấy bên trong máy, DNS thấy ý định (hỏi tên miền nào). Ghép chúng trong SIEM mới có bức tranh đầy đủ.',
    spec: {
      kind: 'graph', w: 860, h: 340,
      nodes: [
        { id: 'net', x: 70, y: 170, w: 110, h: 40, t: 'Internet', shape: 'pill', tone: 'neutral' },
        { id: 'fw', x: 235, y: 170, w: 120, h: 50, t: 'Firewall', s: 'nhật ký kết nối', tone: 'alert' },
        { id: 'dns', x: 235, y: 60, w: 140, h: 46, t: 'DNS, proxy', s: 'nhật ký truy vấn, URL', tone: 'power' },
        { id: 'core', x: 430, y: 170, w: 120, h: 46, t: 'Switch lõi', tone: 'network' },
        { id: 'srv', x: 630, y: 80, w: 140, h: 50, t: 'Máy chủ', s: 'EDR, nhật ký máy', tone: 'ok' },
        { id: 'usr', x: 630, y: 260, w: 140, h: 50, t: 'Máy người dùng', s: 'EDR, nhật ký máy', tone: 'ok' },
        { id: 'ids', x: 430, y: 290, w: 150, h: 46, t: 'IDS, NDR', s: 'nhận bản sao qua SPAN, TAP', tone: 'primary' },
        { id: 'siem', x: 790, y: 170, w: 100, h: 52, t: 'SIEM', s: 'gộp và tương quan', tone: 'primary' },
      ],
      edges: [
        { a: 'net', b: 'fw', arrow: 'both', tone: 'neutral' },
        { a: 'fw', b: 'core', arrow: 'both', tone: 'network' },
        { a: 'core', b: 'srv', arrow: 'both', tone: 'network' },
        { a: 'core', b: 'usr', arrow: 'both', tone: 'network' },
        { a: 'core', b: 'ids', dash: true, arrow: 'end', tone: 'primary', label: 'bản sao lưu lượng' },
        { a: 'srv', b: 'siem', dash: true, arrow: 'end', tone: 'ok' },
        { a: 'usr', b: 'siem', dash: true, arrow: 'end', tone: 'ok' },
        { a: 'fw', b: 'dns', dash: true, tone: 'power' },
      ],
      notes: [
        { x: 430, y: 24, t: 'Firewall, DNS, proxy và IDS cũng gửi nhật ký về SIEM (không vẽ hết đường để hình gọn).', align: 'middle', tone: 'neutral' },
      ],
    },
  },
  'process-tree': {
    alt: 'Cây tiến trình đáng ngờ: outlook mở winword, winword sinh powershell tham số mã hóa, powershell kết nối ra ngoài, tạo tác vụ định kỳ và truy cập lsass',
    caption: 'Ví dụ minh họa. Mỗi mắt xích riêng có thể bình thường (mở thư, mở tài liệu) nhưng chuỗi winword sinh powershell là bất thường, và những gì powershell làm tiếp theo cho thấy mục đích: gọi ra ngoài, bám trụ, đánh cắp thông tin xác thực.',
    spec: {
      kind: 'graph', w: 860, h: 320,
      nodes: [
        { id: 'ol', x: 90, y: 160, w: 130, h: 50, t: 'outlook.exe', s: 'người dùng mở thư', tone: 'neutral' },
        { id: 'wd', x: 290, y: 160, w: 140, h: 50, t: 'winword.exe', s: 'mở tệp đính kèm', tone: 'neutral' },
        { id: 'ps', x: 500, y: 160, w: 170, h: 56, t: 'powershell.exe', s: 'tham số mã hóa, ẩn cửa sổ', tone: 'alert' },
        { id: 'c2', x: 740, y: 70, w: 190, h: 52, t: 'Kết nối tên miền mới đăng ký', s: 'nghi gọi về C2', tone: 'alert' },
        { id: 'task', x: 740, y: 160, w: 190, h: 52, t: 'Tạo tác vụ định kỳ', s: 'bám trụ', tone: 'alert' },
        { id: 'ls', x: 740, y: 250, w: 190, h: 52, t: 'Truy cập lsass.exe', s: 'nghi đánh cắp thông tin xác thực', tone: 'alert' },
      ],
      edges: [
        { a: 'ol', b: 'wd', arrow: 'end', tone: 'neutral' },
        { a: 'wd', b: 'ps', arrow: 'end', tone: 'alert', bad: true, label: 'bất thường' },
        { a: 'ps', b: 'c2', arrow: 'end', tone: 'alert' },
        { a: 'ps', b: 'task', arrow: 'end', tone: 'alert' },
        { a: 'ps', b: 'ls', arrow: 'end', tone: 'alert' },
      ],
      notes: [
        { x: 290, y: 245, t: 'Ứng dụng văn phòng thường không sinh trình thông dịch lệnh.', align: 'middle', tone: 'power' },
      ],
    },
  },
  'email-auth': {
    alt: 'So sánh SPF, DKIM và DMARC: kiểm tra gì, thông tin nằm ở đâu, kết quả nói lên điều gì',
    caption: 'Ba lớp bổ sung cho nhau. SPF và DKIM kiểm tra "ai gửi", DMARC quyết định làm gì khi hai cái đó không khớp với miền ghi trong From. Pass không có nghĩa thư lành, chỉ nói thư đến từ đúng miền đó.',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'SPF', s: 'Sender Policy Framework', tone: 'network', rows: [
          { k: 'Kiểm tra', v: 'IP của máy gửi có nằm trong danh sách được phép của miền không' },
          { k: 'Lưu ở', v: 'Bản ghi DNS (TXT) của miền' },
          { k: 'Hạn chế', v: 'Hỏng khi thư được chuyển tiếp qua máy chủ khác' } ] },
        { t: 'DKIM', s: 'DomainKeys Identified Mail', tone: 'power', rows: [
          { k: 'Kiểm tra', v: 'Chữ ký số trên thư còn đúng không (thư không bị sửa, do miền đó ký)' },
          { k: 'Lưu ở', v: 'Khóa công khai trong DNS, chữ ký trong tiêu đề thư' },
          { k: 'Hạn chế', v: 'Chỉ nói thư do miền ký; miền có thể là của kẻ tấn công' } ] },
        { t: 'DMARC', s: 'Domain-based Message Authentication', tone: 'ok', rows: [
          { k: 'Kiểm tra', v: 'SPF hoặc DKIM có khớp (alignment) với miền trong From không' },
          { k: 'Chính sách', v: 'none (chỉ báo cáo), quarantine (thư rác), reject (từ chối)' },
          { k: 'Hạn chế', v: 'Chính sách p=none không chặn gì; miền giống tên vẫn là miền khác' } ] },
      ],
    },
  },
  'phish-flow': {
    alt: 'Quy trình xử lý email lừa đảo được báo cáo, từ nhận mẫu đến phản hồi người báo',
    caption: 'Phần phạm vi (ai khác nhận, ai đã bấm) là chỗ biến một báo cáo lẻ thành xử lý cả chiến dịch. Bước phản hồi người báo cáo thường bị quên nhưng giữ cho họ tiếp tục báo.',
    spec: {
      kind: 'steps',
      steps: [
        { t: 'Nhận mẫu nguyên vẹn', s: 'tệp .eml hoặc .msg, không chuyển tiếp thường' },
        { t: 'Phân tích', s: 'tiêu đề, SPF, DKIM, DMARC, liên kết, tệp, trong môi trường cô lập' },
        { t: 'Xác định phạm vi', s: 'ai nhận, ai mở, ai bấm, ai nhập thông tin' },
        { t: 'Ngăn chặn', s: 'xóa thư, chặn người gửi, tên miền, URL, mã băm' },
        { t: 'Xử lý người đã bấm', s: 'kiểm tra máy, đổi mật khẩu, thu hồi phiên, chuyển Tier 2 nếu nghi nhiễm' },
        { t: 'Phản hồi và ghi lại', s: 'cảm ơn người báo, cập nhật bộ lọc và đào tạo' },
      ],
    },
  },
  'ioc-enrich': {
    alt: 'Quy trình làm giàu một chỉ báo: kiểm tra định dạng, tra danh tiếng, xem ngữ cảnh, tìm trong môi trường, quyết định',
    caption: 'Bước quan trọng nhất là kiểm tra chỉ báo có xuất hiện trong nhật ký của chính mình không. Danh tiếng xấu mà không có trong môi trường thì chỉ là thông tin; danh tiếng sạch cũng chưa phải bằng chứng lành.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Chỉ báo', s: 'IP, tên miền, URL, mã băm', tone: 'neutral' },
        { t: 'Tra danh tiếng', s: 'vài nguồn đã phê duyệt', tone: 'network' },
        { t: 'Xem ngữ cảnh', s: 'tuổi, dùng chung hay riêng, họ mã độc', tone: 'power' },
        { t: 'Tìm trong môi trường', s: 'ai đã kết nối, máy nào có tệp', tone: 'primary' },
        { t: 'Quyết định', s: 'chặn, theo dõi, bỏ qua, chuyển lên', tone: 'ok' },
      ],
    },
  },
  'ir-lifecycle': {
    alt: 'Vòng đời ứng phó sự cố của NIST gồm chuẩn bị, phát hiện và phân tích, ngăn chặn diệt trừ khôi phục, hoạt động sau sự cố',
    caption: 'Mô hình bốn giai đoạn của NIST SP 800-61 bản 2 (bản 3 năm 2025 gắn với các chức năng của CSF 2.0 nhưng ý nghĩa tương tự). Là một vòng, không phải đường thẳng: bài học sau mỗi sự cố quay về giai đoạn chuẩn bị. Trong lúc ngăn chặn thường phải quay lại phân tích vì phát hiện thêm máy bị ảnh hưởng.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: '1. Chuẩn bị', s: 'kế hoạch, công cụ, đào tạo, danh bạ', tone: 'neutral' },
        { t: '2. Phát hiện và phân tích', s: 'xác minh, phân loại, xác định phạm vi', tone: 'network' },
        { t: '3. Ngăn chặn, diệt trừ, khôi phục', s: 'dừng lan, loại bỏ, đưa về hoạt động', tone: 'alert' },
        { t: '4. Sau sự cố', s: 'rút kinh nghiệm, cải tiến', tone: 'ok' },
      ],
      loop: 'Bài học sau sự cố trở thành đầu vào của giai đoạn chuẩn bị lần sau.',
    },
  },
  'tier-compare': {
    alt: 'So sánh ba bậc SOC về trọng tâm, thời gian, kỹ năng và đầu ra',
    caption: 'Ranh giới là tương đối và khác nhau ở từng nơi. Điểm cần nhớ: Tier 1 quyết định "có đáng lo không", Tier 2 quyết định "chuyện gì đã xảy ra và làm gì", Tier 3 quyết định "làm sao không bỏ sót lần sau".',
    spec: {
      kind: 'compare',
      cols: [
        { t: 'Tier 1', s: 'triage', tone: 'network', rows: [
          { k: 'Trọng tâm', v: 'Hàng đợi cảnh báo, xử lý nhanh, đóng hoặc chuyển' },
          { k: 'Kỹ năng chính', v: 'Đọc nhật ký, SIEM cơ bản, quy trình, ghi chép' },
          { k: 'Đầu ra', v: 'Ticket đã quyết định, ghi chú rõ' } ] },
        { t: 'Tier 2', s: 'điều tra', tone: 'power', rows: [
          { k: 'Trọng tâm', v: 'Sự cố đã chuyển lên: phạm vi, nguyên nhân, ngăn chặn' },
          { k: 'Kỹ năng chính', v: 'Điều tra đa nguồn, Windows và AD, mã độc cơ bản, pháp y triage' },
          { k: 'Đầu ra', v: 'Dòng thời gian, báo cáo, đề xuất ngăn chặn, danh sách IOC' } ] },
        { t: 'Tier 3', s: 'chuyên gia', tone: 'alert', rows: [
          { k: 'Trọng tâm', v: 'Săn mối đe dọa, kỹ thuật phát hiện, sự cố lớn' },
          { k: 'Kỹ năng chính', v: 'Dịch ngược, DFIR sâu, lập trình, ATT&CK, tình báo' },
          { k: 'Đầu ra', v: 'Quy tắc phát hiện mới, phân tích sâu, cải tiến quy trình' } ] },
      ],
    },
  },
  'investigation-loop': {
    alt: 'Vòng điều tra gồm hiểu cảnh báo, đặt giả thuyết, thu thập, pivot, dòng thời gian, phạm vi, kết luận',
    caption: 'Điều tra là vòng lặp, không phải đường thẳng: mỗi pivot cho dữ liệu mới có thể làm thay đổi giả thuyết. Dừng khi trả lời được các câu hỏi chính với mức chắc chắn đủ cho người ra quyết định.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Hiểu cảnh báo gốc', tone: 'neutral' },
        { t: 'Đặt giả thuyết', s: 'và câu hỏi cần trả lời', tone: 'primary' },
        { t: 'Thu thập dữ liệu', s: 'SIEM, EDR, DNS, email, danh tính', tone: 'network' },
        { t: 'Pivot', s: 'từ chỉ báo này sang nguồn khác', tone: 'power' },
        { t: 'Dòng thời gian', s: 'theo UTC, có nguồn', tone: 'power' },
        { t: 'Phạm vi và tác động', s: 'ngược dòng và xuôi dòng', tone: 'alert' },
        { t: 'Kết luận', s: 'có mức chắc chắn', tone: 'ok' },
      ],
      loop: 'Dữ liệu mới làm đổi giả thuyết: quay lại bước đặt giả thuyết và thu thập.',
    },
  },
  'attack-timeline': {
    alt: 'Dòng thời gian ví dụ của một vụ xâm nhập từ email lừa đảo đến di chuyển ngang',
    caption: 'Ví dụ minh họa (sự cố giả định, giờ UTC). Khoảng cách giữa các mốc cho thấy cửa sổ để phát hiện và ngăn chặn: càng phát hiện sớm càng ít mốc phía sau xảy ra.',
    spec: {
      kind: 'timeline',
      items: [
        { when: '09:10', t: 'Email lừa đảo tới hộp thư', s: 'tệp Word đính kèm, người gửi bên ngoài', tone: 'network' },
        { when: '09:12', t: 'Người dùng mở tệp', s: 'winword sinh PowerShell mã hóa, tải thành phần thứ hai, tạo tác vụ định kỳ', tone: 'power' },
        { when: '09:14', t: 'Cảnh báo EDR', s: 'Tier 1 nhận cảnh báo, xác minh, chuyển Tier 2', tone: 'ok' },
        { when: '09:40', t: 'Tài khoản email của người khác bị đăng nhập từ IP lạ', s: 'người đó đã nhập mật khẩu vào trang giả', tone: 'alert' },
        { when: '10:05', t: 'Kết nối SMB tới máy chủ tập tin', s: 'dùng tài khoản quản trị cục bộ, dấu hiệu di chuyển ngang', tone: 'alert' },
        { when: '10:30', t: 'Cô lập máy, khóa tài khoản, săn chỉ báo', s: 'tìm ra máy thứ hai bị nhiễm', tone: 'ok' },
      ],
    },
  },
  'ad-attack-path': {
    alt: 'Đường đi điển hình của kẻ tấn công trong Active Directory: email lừa đảo, máy trạm, lấy thông tin xác thực, di chuyển ngang, máy chủ miền, ransomware',
    caption: 'Ví dụ khái quát kèm mã ATT&CK. Mỗi mũi tên là một cơ hội phát hiện; chiếm quyền trên máy chủ miền (DC) thường quyết định quy mô thiệt hại, nên nhật ký của DC là nguồn rất quan trọng.',
    spec: {
      kind: 'graph', w: 860, h: 340,
      nodes: [
        { id: 'ph', x: 100, y: 90, w: 150, h: 56, t: 'Email lừa đảo', s: 'T1566', tone: 'network' },
        { id: 'ws', x: 300, y: 90, w: 150, h: 56, t: 'Máy trạm bị chạy mã', s: 'T1059', tone: 'power' },
        { id: 'cred', x: 500, y: 90, w: 150, h: 56, t: 'Lấy thông tin xác thực', s: 'T1003, T1558.003', tone: 'power' },
        { id: 'lat', x: 700, y: 90, w: 150, h: 56, t: 'Di chuyển ngang', s: 'T1021, T1550.002', tone: 'alert' },
        { id: 'dc', x: 700, y: 250, w: 150, h: 56, t: 'Máy chủ miền (DC)', s: 'T1003.006 DCSync', tone: 'alert' },
        { id: 'adm', x: 500, y: 250, w: 150, h: 56, t: 'Quyền quản trị miền', s: 'tài khoản đặc quyền', tone: 'alert' },
        { id: 'imp', x: 300, y: 250, w: 150, h: 56, t: 'Tác động', s: 'T1486, ransomware', tone: 'alert' },
      ],
      edges: [
        { a: 'ph', b: 'ws', arrow: 'end', tone: 'network' },
        { a: 'ws', b: 'cred', arrow: 'end', tone: 'power' },
        { a: 'cred', b: 'lat', arrow: 'end', tone: 'alert' },
        { a: 'lat', b: 'dc', arrow: 'end', tone: 'alert' },
        { a: 'dc', b: 'adm', arrow: 'end', tone: 'alert' },
        { a: 'adm', b: 'imp', arrow: 'end', tone: 'alert' },
      ],
      notes: [
        { x: 60, y: 160, t: 'Cơ hội phát hiện: email, EDR, nhật ký xác thực (4624, 4625, 4769),', tone: 'ok' },
        { x: 60, y: 182, t: 'Sysmon 10 vào lsass, nhật ký của máy chủ miền (4662).', tone: 'ok' },
      ],
    },
  },
  'volatility-order': {
    alt: 'Thứ tự biến động của bằng chứng số từ dễ mất nhất đến bền nhất',
    caption: 'Thu thập từ trên xuống: thứ gì mất nhanh khi tắt máy hoặc theo thời gian thì lấy trước. Đây là lý do việc khởi động lại hoặc tắt nguồn máy nghi bị chiếm cần quyết định của người dẫn dắt ứng phó.',
    spec: {
      kind: 'stack',
      side: 'dễ mất nhất ở trên, bền nhất ở dưới',
      layers: [
        { t: 'Thanh ghi, bộ nhớ đệm', s: 'mất trong tích tắc, thực tế ít khi thu được', tone: 'alert' },
        { t: 'Bộ nhớ (RAM): tiến trình, kết nối, bảng ARP, khóa trong bộ nhớ', s: 'mất khi tắt hoặc khởi động lại', tone: 'alert' },
        { t: 'Trạng thái mạng và hệ thống đang chạy', s: 'kết nối, bảng định tuyến, tiến trình', tone: 'power' },
        { t: 'Tệp tạm và hoán đổi', s: 'có thể bị ghi đè khi máy chạy tiếp', tone: 'power' },
        { t: 'Đĩa', s: 'bền hơn nhưng vẫn đổi khi hệ thống chạy', tone: 'network' },
        { t: 'Nhật ký từ xa và dữ liệu giám sát', s: 'đã nằm ở nơi khác (SIEM, thiết bị mạng)', tone: 'ok' },
        { t: 'Cấu hình vật lý, sơ đồ mạng, phương tiện lưu trữ', s: 'bền nhất', tone: 'ok' },
      ],
    },
  },
  'contain-phases': {
    alt: 'Ba giai đoạn ngăn chặn, diệt trừ, khôi phục và việc chính của từng giai đoạn',
    caption: 'Ngăn chặn đi trước để dừng thiệt hại; diệt trừ loại bỏ nguyên nhân và đường vào; khôi phục đưa dịch vụ về, và giám sát tăng cường vì kẻ tấn công hay quay lại bằng cửa khác.',
    spec: {
      kind: 'lanes',
      lanes: [
        { label: 'Ngăn chặn', tone: 'alert', nodes: [{ t: 'Cô lập máy', s: 'EDR, VLAN' }, { t: 'Khóa tài khoản', s: 'thu hồi phiên' }, { t: 'Chặn chỉ báo', s: 'IP, tên miền, mã băm' }] },
        { label: 'Diệt trừ', tone: 'power', nodes: [{ t: 'Loại mã độc, bám trụ', s: 'tác vụ, dịch vụ, khóa SSH' }, { t: 'Bịt điểm vào', s: 'vá, đổi cấu hình' }, { t: 'Đổi thông tin xác thực', s: 'cả tài khoản dịch vụ' }] },
        { label: 'Khôi phục', tone: 'ok', nodes: [{ t: 'Dựng lại hoặc khôi phục', s: 'từ bản sạch' }, { t: 'Kiểm tra', s: 'không còn chỉ báo' }, { t: 'Giám sát tăng cường', s: 'tuần đầu và sau đó' }] },
      ],
    },
  },
  'detection-lifecycle': {
    alt: 'Vòng đời một use case phát hiện từ yêu cầu, nguồn dữ liệu, viết quy tắc, kiểm thử, triển khai đến chỉnh và bảo trì',
    caption: 'Phần lớn thời gian nằm ở kiểm thử và chỉnh, không phải ở viết quy tắc. Quy tắc không được bảo trì sẽ thành nhiễu hoặc thành điểm mù.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Yêu cầu', s: 'mối đe dọa, kỹ thuật ATT&CK, sự cố đã bỏ sót', tone: 'neutral' },
        { t: 'Nguồn dữ liệu', s: 'có nhật ký cần thiết chưa', tone: 'network' },
        { t: 'Viết quy tắc', s: 'điều kiện, ngưỡng, ngữ cảnh', tone: 'power' },
        { t: 'Kiểm thử', s: 'dữ liệu lịch sử, mô phỏng', tone: 'primary' },
        { t: 'Triển khai', s: 'kèm runbook cho Tier 1', tone: 'alert' },
        { t: 'Chỉnh, bảo trì, gỡ bỏ', s: 'đo báo nhầm và bỏ sót', tone: 'ok' },
      ],
      loop: 'Phản hồi từ Tier 1 và Tier 2 đưa quy tắc quay lại bước chỉnh.',
    },
  },
  'soar-flow': {
    alt: 'Playbook SOAR: cảnh báo vào, làm giàu tự động, quyết định, hành động có duyệt hoặc tự động, ghi ticket',
    caption: 'Phần làm giàu thường tự động hoàn toàn. Hành động có tác động (cô lập, khóa) nên có bước duyệt, hoặc chỉ tự động khi tài sản ít quan trọng và độ tin cậy cao. Mọi hành động tự động phải có nhật ký và công tắc dừng.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Cảnh báo vào', s: 'từ SIEM hoặc EDR', tone: 'neutral' },
        { t: 'Làm giàu tự động', s: 'danh tiếng IOC, chủ tài khoản, mức quan trọng', tone: 'network' },
        { t: 'Quyết định theo luật', s: 'hay chuyển cho người', tone: 'power' },
        { t: 'Hành động', s: 'cô lập, khóa, xóa thư, sau bước duyệt', tone: 'alert' },
        { t: 'Ticket và thông báo', s: 'ghi toàn bộ việc đã làm', tone: 'ok' },
      ],
    },
  },
  'dc-sec-zones': {
    alt: 'Các vùng mạng trong data center: vùng khách thuê cô lập, mạng quản lý chỉ vào qua máy nhảy, mạng OT tách riêng, và SIEM nhận nhật ký',
    caption: 'Ý chính là phân vùng. Internet chỉ chạm tới vùng khách; mạng quản lý chỉ vào được qua máy nhảy có MFA; mạng OT chỉ có một cổng nối được kiểm soát. Mỗi vùng gửi nhật ký về SIEM. Sơ đồ khái quát, thiết kế thật phụ thuộc từng cơ sở.',
    spec: {
      kind: 'graph', w: 860, h: 380,
      groups: [
        { x: 300, y: 20, w: 250, h: 130, t: 'Vùng khách thuê (cô lập từng khách)', tone: 'network' },
        { x: 300, y: 170, w: 250, h: 190, t: 'Mạng quản lý (out-of-band)', tone: 'ok' },
        { x: 590, y: 20, w: 250, h: 340, t: 'Mạng OT (BMS, EPMS)', tone: 'power' },
      ],
      nodes: [
        { id: 'net', x: 70, y: 100, w: 110, h: 40, t: 'Internet', shape: 'pill', tone: 'neutral' },
        { id: 'fw', x: 215, y: 100, w: 100, h: 46, t: 'Firewall', tone: 'alert' },
        { id: 'ops', x: 70, y: 215, w: 120, h: 52, t: 'Người vận hành', s: 'vào qua VPN + MFA', tone: 'primary' },
        { id: 'ka', x: 425, y: 62, w: 120, h: 34, t: 'Khách A', tone: 'network' },
        { id: 'kb', x: 425, y: 112, w: 120, h: 34, t: 'Khách B', tone: 'network' },
        { id: 'jump', x: 425, y: 225, w: 140, h: 48, t: 'Máy nhảy', s: 'MFA, ghi phiên', tone: 'ok' },
        { id: 'bmc', x: 425, y: 305, w: 160, h: 46, t: 'BMC, switch quản lý', tone: 'ok' },
        { id: 'gw', x: 700, y: 195, w: 130, h: 50, t: 'Cổng OT', s: 'firewall riêng', tone: 'power' },
        { id: 'bms', x: 710, y: 295, w: 140, h: 50, t: 'BMS, EPMS, PLC', s: 'ít xác thực', tone: 'power' },
        { id: 'siem', x: 215, y: 340, w: 140, h: 46, t: 'SIEM, SOC', s: 'nhận nhật ký mọi vùng', tone: 'primary' },
      ],
      edges: [
        { a: 'net', b: 'fw', arrow: 'both', tone: 'neutral' },
        { a: 'fw', b: 'ka', arrow: 'both', tone: 'network' },
        { a: 'fw', b: 'kb', arrow: 'both', tone: 'network' },
        { a: 'ops', b: 'jump', arrow: 'end', tone: 'ok' },
        { a: 'jump', b: 'bmc', arrow: 'end', tone: 'ok' },
        { a: 'jump', b: 'gw', arrow: 'end', tone: 'power' },
        { a: 'gw', b: 'bms', arrow: 'both', tone: 'power' },
        { a: 'fw', b: 'siem', dash: true, arrow: 'end', tone: 'primary' },
      ],
      notes: [
        { x: 20, y: 290, t: 'Internet không chạm', tone: 'ok' },
        { x: 20, y: 308, t: 'tới mạng quản lý.', tone: 'ok' },
      ],
    },
  },
  'metrics-timeline': {
    alt: 'Các mốc thời gian của một sự cố và các chỉ số MTTD, MTTA, MTTR đo giữa chúng',
    caption: 'MTTD đo từ lúc kẻ tấn công bắt đầu đến lúc phát hiện (thường chỉ biết sau điều tra), MTTA đo từ lúc có cảnh báo đến lúc có người nhận, MTTR đo từ lúc phát hiện đến lúc ngăn chặn hoặc khôi phục, tùy cách tổ chức định nghĩa. Hãy hỏi rõ định nghĩa trước khi so sánh số.',
    spec: {
      kind: 'timeline',
      items: [
        { when: 'T0', t: 'Kẻ tấn công vào mạng', s: 'thường chỉ biết được sau khi điều tra', tone: 'alert' },
        { when: 'T1', t: 'Cảnh báo đầu tiên xuất hiện', s: 'MTTD tính từ T0 đến lúc SOC phát hiện', tone: 'power' },
        { when: 'T2', t: 'Có người nhận xử lý', s: 'MTTA: từ cảnh báo đến lúc nhận', tone: 'network' },
        { when: 'T3', t: 'Xác nhận sự cố, chuyển Tier 2', s: 'chất lượng ghi chép ảnh hưởng tốc độ ở đây', tone: 'primary' },
        { when: 'T4', t: 'Ngăn chặn xong', s: 'MTTR theo nghĩa "respond"', tone: 'ok' },
        { when: 'T5', t: 'Khôi phục xong, đóng sự cố', s: 'MTTR theo nghĩa "resolve"', tone: 'ok' },
      ],
    },
  },
  'soc-roadmap': {
    alt: 'Lộ trình từ nền tảng đến Tier 1, Tier 2 và các hướng chuyên sâu',
    caption: 'Thời gian là ước lượng cho người đã có nền mạng và vận hành, vừa học vừa làm; thực tế tùy người. Mỗi giai đoạn nên có sản phẩm cụ thể (báo cáo lab, quy tắc đã viết) để chứng minh khi phỏng vấn.',
    spec: {
      kind: 'flow',
      nodes: [
        { t: 'Nền', s: 'mạng, Windows, Linux, nền an ninh, ATT&CK', tone: 'neutral' },
        { t: 'Tier 1', s: 'SIEM, triage, email, EDR, threat intel', tone: 'network' },
        { t: 'Tier 2', s: 'điều tra, AD, mã độc, pháp y, phát hiện', tone: 'power' },
        { t: 'Chuyên sâu', s: 'DFIR, kỹ sư phát hiện, săn mối đe dọa, an ninh data center và OT', tone: 'alert' },
      ],
    },
  },
};
