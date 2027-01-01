import type { Block, Lesson, SourceRef } from '../types.ts';

/* Mô-đun m11 CERT thực chiến, phần 2: phân tích, playbook, báo cáo. */

const h = (text: string): Block => ({ t: 'h', text });
const p = (text: string): Block => ({ t: 'p', text });
const ul = (...items: string[]): Block => ({ t: 'ul', items });
const ol = (...items: string[]): Block => ({ t: 'ol', items });
const tb = (head: string[], rows: string[][], caption?: string): Block => ({ t: 'table', head, rows, ...(caption ? { caption } : {}) });
const code = (text: string, caption?: string): Block => ({ t: 'code', text, ...(caption ? { caption } : {}) });
const note = (kind: 'tip' | 'warn' | 'verify' | 'colo', title: string, text: string): Block => ({ t: 'note', kind, title, text });
const link = (label: string, to: string): Block => ({ t: 'link', label, to });

const OWN: SourceRef = { title: 'Diễn giải và ví dụ', org: 'Tác giả app', note: 'Viết lại bằng lời của mình. Mốc thời gian trong playbook là mục tiêu để luyện, không phải quy định. Quy trình được duyệt của tổ chức bạn luôn ưu tiên.' };
const STOP: SourceRef = { title: '#StopRansomware Guide, phần 2: danh mục ứng phó (5/2023)', org: 'CISA, FBI, NSA, MS-ISAC', url: 'https://www.ic3.gov/CSA/2023/230523.pdf' };
const KRB: SourceRef = { title: 'AD Forest Recovery: Reset the krbtgt password', org: 'Microsoft', url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/forest-recovery-guide/ad-forest-recovery-reset-the-krbtgt-password' };
const N61: SourceRef = { title: 'SP 800-61 Rev. 3', org: 'NIST', url: 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r3.pdf' };

const lesson = (id: string, title: string, summary: string, minutes: number, sources: SourceRef[], blocks: Block[]): Lesson => ({ id, module: 'm11', title, summary, minutes, pillar: 'ops', sources: [...sources, OWN], blocks });

export const MODULE11_B: Lesson[] = [
  lesson('m11-analysis', 'Tư duy phân tích: giả thuyết cạnh tranh, độ tin cậy, khoảng trống', 'Cách một chuyên viên đi từ đống nhật ký tới một kết luận đứng vững trước câu hỏi của lãnh đạo và pháp chế.', 18, [N61, { title: 'Psychology of Intelligence Analysis (phương pháp ACH)', org: 'Richards J. Heuer, CIA', url: 'https://www.cia.gov/resources/csi/books-monographs/psychology-of-intelligence-analysis-2/' }], [
    p('Công cụ cho bạn dữ kiện. Nghề nằm ở chỗ biết dữ kiện đó đỡ được kết luận nào, và dừng lại đúng chỗ.'),
    h('Bảng giả thuyết cạnh tranh (ACH)'),
    p('Viết mọi cách giải thích hợp lý ra hàng ngang, bằng chứng ra hàng dọc. Mục tiêu là tìm bằng chứng BÁC BỎ, không phải tìm thêm thứ ủng hộ điều mình đã tin. Ví dụ với vụ CRAH-3 tự tăng lên 30 độ:'),
    tb(['Bằng chứng', 'A: Minh làm nhầm khi cập nhật firmware', 'B: cảm biến hoặc bộ điều khiển hỏng', 'C: có người lạ ghi vào bộ điều khiển'], [
      ['Giá trị đặt đổi từ 23 thành đúng 30,0', 'Trung tính', 'Bác bỏ: hỏng không ra số tròn', 'Ủng hộ'],
      ['Lệnh ghi Modbus từ 10.99.0.187', 'Bác bỏ: không phải máy của Minh', 'Bác bỏ', 'Ủng hộ mạnh'],
      ['CHG-2231 xong lúc 00:58', 'Bác bỏ: lệch hơn hai giờ', 'Trung tính', 'Trung tính'],
      ['Cổng MMR sáng 02:54 tới 03:31', 'Bác bỏ', 'Trung tính', 'Ủng hộ'],
    ], 'C còn lại vì không bị bằng chứng nào bác, không phải vì nghe hấp dẫn nhất.'),
    h('Ba mức: thấy, suy ra, đoán'),
    { t: 'figure', id: 'confidence' },
    tb(['Mức', 'Cần có', 'Cách viết'], [
      ['Xác nhận', 'Hai nguồn độc lập trở lên khớp nhau', '"Lúc 20:33 UTC, máy portal01 gửi 412 MB tới..."'],
      ['Tin cậy cao', 'Một nguồn mạnh cộng bối cảnh hợp lý, không có điều trái ngược', '"Chúng tôi đánh giá với độ tin cậy cao rằng..."'],
      ['Tin cậy vừa', 'Một nguồn, hoặc nhiều nguồn cùng gốc', '"Nhiều khả năng... vì... Chưa loại trừ..."'],
      ['Thấp, giả thuyết', 'Phù hợp nhưng chưa kiểm tra', '"Giả thuyết đang kiểm tra: ..." kèm cách kiểm tra'],
    ]),
    note('warn', 'Hai nguồn có thật sự độc lập không?', 'Cảnh báo EDR và dòng tương ứng trong SIEM là MỘT nguồn được chép hai lần. Nhật ký máy và NetFlow mới là hai nguồn.'),
    h('Khoảng trống cũng là kết quả'),
    p('Với mỗi câu hỏi lớn, lập bảng: nguồn nào trả lời được, có hay không, từ ngày nào. Ví dụ "dữ liệu có bị lấy không" cần NetFlow hoặc nhật ký proxy. Nếu NetFlow chỉ giữ bảy ngày mà kẻ tấn công vào từ ba tuần trước, câu trả lời là: không thể loại trừ cho mười bốn ngày đầu.'),
    h('Bẫy thường gặp'),
    tb(['Bẫy', 'Trông thế nào', 'Cách tránh'], [
      ['Neo vào điều đầu tiên', 'Lần đăng nhập 5/12 là lần đầu, vì đó là dòng mình thấy trước', 'Luôn hỏi: trước đó có gì nữa không?'],
      ['Xác nhận', 'Chỉ tìm thứ khớp giả thuyết', 'Giao một người đóng vai phản biện'],
      ['Trùng hợp với thay đổi', '"Chắc do CHG-2231"', 'So phạm vi, giờ, nguồn của thay đổi'],
      ['Thiếu tỷ lệ nền', 'Thấy PowerShell là kết luận tấn công', 'Hỏi: bình thường có bao nhiêu máy làm việc này?'],
      ['Gán tên nhóm tấn công', '"Là nhóm X vì dùng công cụ Y"', 'Công cụ dùng chung rất nhiều. Gán tên hiếm khi giúp khắc phục'],
    ]),
    h('Thói quen cuối mỗi ca'),
    ul('Ba điều chắc chắn nhất, kèm bằng chứng.', 'Ba câu hỏi chưa trả lời, kèm việc sẽ làm để trả lời.', 'Một điều nếu đúng thì làm sụp kết luận hiện tại. Đi kiểm tra điều đó trước.'),
    link('Luyện phân biệt thật và nhiễu', '/thuc-hanh/dieu-tra'),
    { t: 'answer30', text: 'Tôi viết ra mọi giả thuyết và tìm bằng chứng bác bỏ từng cái. Kết luận ghi kèm độ tin cậy: xác nhận cần hai nguồn thật sự độc lập. Tôi liệt kê cả khoảng trống, vì không thấy dấu hiệu khác với không xảy ra. Cuối ca tôi ghi ba điều chắc, ba điều chưa biết và một điều có thể làm sụp kết luận.' },
  ]),

  lesson('m11-pb-ransom', 'Playbook ransomware và đuổi kẻ tấn công khỏi Active Directory', 'Từng giờ làm gì, ai làm, điều kiện để chuyển bước, và trình tự giành lại miền.', 25, [STOP, KRB], [
    p('Playbook này dựng theo trình tự trong hướng dẫn StopRansomware (cô lập, tắt máy chỉ khi không cô lập được, phân loại khôi phục, rà cảnh báo cũ, săn tìm) rồi thêm phần của data center và phần giành lại AD.'),
    h('Kích hoạt khi'),
    ul('Nhiều tệp đổi đuôi trong vài phút, có ghi chú đòi tiền.', 'vssadmin, wbadmin, bcdedit xóa bản sao hoặc tắt khôi phục trên từ hai máy trở lên.', 'Nhiều máy ảo tắt cùng lúc trên một ESXi, kho dữ liệu có đuôi tệp lạ.', 'Phần mềm sao lưu báo xóa hàng loạt.'),
    h('0 đến 30 phút: dừng lan'),
    tb(['Việc', 'Ai', 'Kiểm tra xong khi'], [
      ['Ghi giờ phát hiện. Gọi chỉ huy sự cố. Mở kênh liên lạc ngoài hệ thống', 'NOC, người trực CERT', 'Có một người chỉ huy, có nhóm chat ngoài'],
      ['Cô lập ở tầng switch hoặc hypervisor, nhiều máy thì cắt cả vùng', 'NOC mạng', 'Máy nhiễm không còn kết nối mới trong Zeek'],
      ['Bảo vệ sao lưu: ngắt kho khỏi miền, khóa tài khoản sao lưu, kiểm tra bản bất biến', 'Đội hệ thống', 'Có người xác nhận tận mắt danh sách bản còn nguyên'],
      ['Ngắt VPN và truy cập từ xa của mọi người, rồi mở lại từng nhóm', 'Đội mạng', 'Không còn phiên lạ'],
      ['Không tắt máy, trừ khi đang mã hóa mà không ngắt mạng được', 'Tất cả', 'Ghi lý do nếu đã tắt'],
    ]),
    note('warn', 'Làm đồng loạt, đừng lộ từng bước', 'Kẻ tấn công thường đọc được email và chat nội bộ. Cắt lẻ từng máy báo cho chúng biết để ra tay nốt phần còn lại. Chuẩn bị danh sách rồi cắt cùng lúc.'),
    h('30 phút đến 6 giờ: hiểu phạm vi'),
    ol('Chọn hai tới ba máy đại diện: máy bị mã hóa sớm nhất, máy nhảy, một domain controller. Thu bộ nhớ và gói hiện vật.', 'Xác định họ ransomware từ ghi chú và đuôi tệp. Tra dự án No More Ransom xem có công cụ giải mã không. Chỉ nộp ghi chú và một tệp không nhạy cảm.', 'Săn theo danh sách của CISA: tài khoản AD mới hoặc mới lên quyền, đăng nhập VPN lạ, xóa shadow copy, beacon kiểu Cobalt Strike, phần mềm điều khiển từ xa không ai cài, PsTools, NTDSutil, rclone.', 'Tìm lần vào đầu tiên, không dừng ở lần vào gần nhất.', 'Trả lời: có dữ liệu ra ngoài không, bao nhiêu, từ máy nào.', 'Gửi thông báo ban đầu trong thời hạn luật, kể cả khi còn thiếu thông tin.'),
    h('6 đến 72 giờ: giành lại miền'),
    { t: 'figure', id: 'evict-sequence' },
    p('Nếu có dấu hiệu DCSync, ntds.dit bị chép, hoặc Domain Admins bị chiếm, coi mọi mật khẩu trong miền đã lộ. Trình tự:'),
    ol(
      'Dựng vùng mạng sạch, tách hoàn toàn. Máy quản trị mới cài, không nối với miền cũ.',
      'Chọn một domain controller để khôi phục từ bản trước lần xâm nhập đầu, hoặc dựng lại. Quét trước khi nối mạng.',
      'Xóa tài khoản và quyền lạ: thành viên nhóm đặc quyền, AdminSDHolder, quyền nhân bản, ủy quyền Kerberos, GPO mới, tác vụ trong GPO, mẫu chứng chỉ AD CS.',
      'Đổi mật khẩu krbtgt lần một. Đợi nhân bản xong và ít nhất 10 giờ (bằng thời hạn vé mặc định; nếu đã chỉnh thì theo giá trị của bạn). Đổi lần hai.',
      'Đổi mật khẩu quản trị, dịch vụ, tài khoản máy của domain controller, mật khẩu DSRM, rồi tới người dùng. Dùng gMSA cho dịch vụ khi được.',
      'Đổi các bí mật ngoài AD: root ESXi, vCenter, BMC, thiết bị mạng, sao lưu, khóa API, và quan hệ đồng bộ với đám mây.',
      'Đưa từng máy vào miền sạch sau khi cài lại. Không đưa máy cũ vào thẳng.',
    ),
    note('tip', 'Vì sao hai lần', 'krbtgt nhớ hai mật khẩu gần nhất để vé cũ không hỏng ngay. Đổi một lần thì vé giả ký bằng khóa cũ vẫn được chấp nhận. Trong lúc đang bị tấn công, chỉ huy có thể chọn đổi lần hai sớm hơn và chấp nhận mọi người phải đăng nhập lại: ghi lại quyết định đó.'),
    h('Khôi phục: điều kiện để bật từng hệ thống'),
    ul('Đã biết và đã đóng đường vào.', 'Bản sao lưu có trước lần xâm nhập đầu, hoặc dữ liệu đã quét trong vùng cách ly.', 'Hệ điều hành cài mới hoặc từ ảnh chuẩn, đã vá.', 'EDR và ghi nhật ký chạy trước khi nối mạng.', 'Mọi mật khẩu dùng trên đó là mật khẩu mới.', 'Có người theo dõi riêng 72 giờ đầu.'),
    p('Thứ tự: mạng và DNS, định danh, máy quản trị và sao lưu, giám sát, rồi mới tới dịch vụ khách theo mức quan trọng đã duyệt trước.'),
    h('Các quyết định khó'),
    tb(['Câu hỏi', 'Ai quyết', 'Bạn cung cấp'], [
      ['Cắt toàn bộ mạng, chấp nhận dừng dịch vụ?', 'Chỉ huy theo thẩm quyền viết trước', 'Tốc độ lan, thứ gì còn cứu được'],
      ['Trả tiền chuộc?', 'Lãnh đạo, pháp chế', 'Tình trạng sao lưu, thời gian khôi phục, rủi ro pháp lý, không có gì bảo đảm'],
      ['Báo khách lúc nào, nói gì?', 'Lãnh đạo, truyền thông', 'Sự thật đã xác nhận và giờ cập nhật tiếp'],
      ['Bật lại khi chưa biết đường vào?', 'Chỉ huy', 'Rủi ro bị mã hóa lần hai, phương án cô lập kèm giám sát'],
    ]),
    h('Đóng hồ sơ khi'),
    ul('Đường vào, thời gian nằm vùng, phạm vi đã có câu trả lời hoặc đã ghi rõ là không thể biết.', 'Hai tuần không có dấu hiệu quay lại, kể cả với tài khoản bẫy.', 'Báo cáo theo luật đã nộp đủ.', 'Có danh sách việc sửa, người nhận, hạn.'),
    link('Thử sức với vụ ransomware trọn vẹn', '/thuc-hanh/dieu-tra/ransom'),
    { t: 'answer30', text: 'Nửa giờ đầu tôi lo ba việc: cô lập đồng loạt, bảo vệ sao lưu, mở kênh liên lạc ngoài; chỉ tắt máy khi không cô lập được. Sáu giờ đầu tìm lần vào đầu tiên và dữ liệu bị lấy, gửi thông báo ban đầu. Nếu có DCSync, tôi coi mọi hash đã lộ: dựng vùng sạch, dọn quyền lạ trong AD, đổi krbtgt hai lần cách ít nhất 10 giờ, đổi mọi bí mật, rồi mới đưa máy cài mới vào.' },
  ]),

  lesson('m11-pb-edge', 'Playbook web shell và thiết bị biên bị khai thác', 'Hai tình huống hay mở đầu cho vụ lớn: máy chủ web bị đặt cửa hậu, và VPN hoặc tường lửa dính lỗ hổng đang bị khai thác.', 20, [STOP, { title: 'SSVC', org: 'CERT/CC', url: 'https://certcc.github.io/SSVC/' }], [
    { t: 'figure', id: 'edge-flow' },
    h('Phần A: web shell'),
    tb(['Mốc', 'Việc', 'Bẫy'], [
      ['0-30 phút', 'Chuyển máy sang VLAN cách ly, vẫn bật. Thu bộ nhớ, nhật ký web, thư mục web kèm ctime', 'Xóa tệp ngay: mất bằng chứng và báo động kẻ tấn công'],
      ['30 phút-2 giờ', 'Tìm yêu cầu đầu tiên tới web shell, lùi lại tìm yêu cầu đã tạo ra nó', 'Dừng ở tệp mà không tìm lỗ hổng'],
      ['2-6 giờ', 'Liệt kê bí mật máy này từng giữ: .env, khóa SSH, token đám mây. Đổi hết', 'Chỉ đổi mật khẩu cơ sở dữ liệu'],
      ['2-6 giờ', 'Lần theo đường ra: máy nào đã bị chạm từ đây', 'Cho rằng DMZ đã chặn'],
      ['6-24 giờ', 'Quét toàn bộ máy web bằng chỉ dấu và bằng hành vi (tiến trình web sinh shell)', 'Chỉ quét mã băm: kẻ tấn công đổi một ký tự'],
      ['Khôi phục', 'Dựng lại từ kho mã nguồn và ảnh chuẩn, vá lỗi, chặn chạy mã trong uploads, chặn đường ra mặc định', '"Dọn" máy cũ rồi dùng tiếp'],
    ]),
    h('Cấu hình chặn được cả họ tấn công'),
    code(`# nginx: không bao giờ chạy mã trong thư mục tải lên
location ^~ /uploads/ {
    location ~* \\.(php|phtml|phar)$ { deny all; }
    add_header X-Content-Type-Options nosniff;
}

# Tường lửa máy web: chỉ cho ra nơi cần
nft add rule inet filter output ip daddr { 10.20.6.20 } tcp dport 3306 accept
nft add rule inet filter output ct state established,related accept
nft add rule inet filter output log prefix \\"web-egress \\" drop`, 'Ví dụ rút gọn để thấy ý. Thử trên môi trường kiểm thử, nhớ mở DNS, NTP, kho cập nhật trước khi chặn.'),
    h('Luật phát hiện (Sigma)'),
    code(`title: Tiến trình web sinh ra shell
logsource: { category: process_creation, product: linux }
detection:
  parent:
    ParentImage|contains: ['php-fpm', '/nginx', '/httpd', '/apache2', '/java']
  child:
    Image|endswith: ['/sh', '/bash', '/dash', '/curl', '/wget', '/python3']
  condition: parent and child
falsepositives: [ứng dụng gọi lệnh hợp lệ, tác vụ triển khai]
level: high`),
    h('Phần B: thiết bị biên có lỗ hổng đang bị khai thác'),
    p('VPN, tường lửa, cổng truyền tệp, cổng thư: nằm ngay Internet, quyền cao, không có EDR. Khi hãng công bố "đã có khai thác thật", hãy chạy hai dòng việc song song: vá, và điều tra xem đã bị vào chưa.'),
    ol('Giờ thứ 0: kiểm kê. Có thiết bị nào, phiên bản nào, phơi ra đâu? Câu này mất quá một giờ tức là thiếu danh mục tài sản.', 'Giờ 1: xuất nhật ký và cấu hình ra ngoài TRƯỚC khi vá, vì nâng cấp có thể xóa dấu vết.', 'Giờ 1-4: áp giảm thiểu tạm của hãng; không có thì cân nhắc ngắt khỏi Internet.', 'Giờ 4-24: vá theo cặp dự phòng, kiểm tra toàn vẹn.', 'Ngày 1-3: săn lùi tới ngày lỗ hổng bắt đầu bị khai thác, thêm khoảng dư. Tìm tài khoản mới, phiên lạ, kết nối từ chính IP thiết bị vào bên trong.', 'Có dấu hiệu, hoặc không đủ nhật ký để loại trừ: đưa về mặc định nhà máy, cài lại, đổi mọi bí mật thiết bị từng giữ.'),
    tb(['Bí mật thiết bị biên thường giữ', 'Nếu không đổi'], [
      ['Tài khoản nối LDAP hoặc AD', 'Vào thẳng miền'],
      ['Khóa ký SAML, client secret', 'Giả làm bất kỳ người dùng nào'],
      ['Mật khẩu đã đi qua cổng đăng nhập', 'Dùng lại ở nơi khác'],
      ['Khóa VPN site-to-site, chứng chỉ TLS', 'Giải mã, giả mạo đường nối'],
      ['Token phiên đang sống', 'Vào lại mà không cần MFA'],
    ]),
    h('Điều kiện đóng'),
    ul('Biết yêu cầu đầu tiên đã khai thác, hoặc ghi rõ vì sao không thể biết.', 'Mọi bí mật trong danh sách đã đổi, có người ký xác nhận.', 'Luật phát hiện hành vi đã chạy và đã thử bằng ca giả lập.'),
    link('Giải vụ web shell', '/thuc-hanh/dieu-tra/webshell'),
    { t: 'answer30', text: 'Gặp web shell, tôi cách ly máy nhưng giữ bật, tìm yêu cầu đã tạo ra tệp để biết lỗ hổng, đổi mọi bí mật máy từng giữ, lần theo đường ra, rồi dựng lại từ mã nguồn. Gặp thiết bị biên bị khai thác, tôi xuất nhật ký trước khi vá, vá và điều tra song song, săn lùi tới ngày bắt đầu bị khai thác. Vá không đuổi được người đã vào.' },
  ]),

  lesson('m11-pb-bec', 'Playbook chiếm hộp thư, lừa chuyển tiền và rò rỉ dữ liệu', 'Cứu tiền trong giờ đầu, gỡ hết cửa quay lại, và trả lời câu "dữ liệu nào đã mất".', 18, [{ title: 'Token theft playbook', org: 'Microsoft', url: 'https://learn.microsoft.com/en-us/security/operations/token-theft-playbook' }], [
    h('Phần A: lừa chuyển tiền qua email'),
    { t: 'figure', id: 'money-first' },
    tb(['Mốc', 'Dòng tiền (kế toán, pháp chế)', 'Dòng kỹ thuật (CERT)'], [
      ['0-15 phút', 'Gọi ngân hàng chuyển: báo lừa đảo, yêu cầu tra soát, tạm giữ. Ghi tên người nghe, giờ, mã yêu cầu', 'Xuất nhật ký đăng nhập, quy tắc hộp thư, dấu vết thư'],
      ['15-60 phút', 'Gửi công văn, lệnh chuyển, sao kê. Gọi ngân hàng nhận nếu biết', 'Khóa tài khoản, thu hồi phiên, gỡ MFA, ứng dụng, quy tắc lạ'],
      ['1-4 giờ', 'Trình báo công an, kèm email gốc có đủ tiêu đề', 'Tìm người khác nhận cùng thư, đăng nhập cùng IP'],
      ['Trong ngày', 'Báo đối tác qua số điện thoại đã lưu: tạm dừng mọi thay đổi tài khoản', 'Tìm thư giả đã gửi cho bên ngoài, cảnh báo họ'],
      ['Tuần sau', 'Sửa quy trình: gọi lại khi đổi tài khoản, hai người duyệt', 'MFA chống lừa đảo, chặn tự đồng ý OAuth'],
    ]),
    note('warn', 'Đừng trả lời email đó', 'Mọi trao đổi qua hộp thư nghi bị chiếm đều đang bị đọc. Dùng điện thoại, gặp trực tiếp.'),
    p('Có ba kiểu nhìn giống nhau. Phân biệt đúng thì mới điều tra đúng chỗ.'),
    tb(['Kiểu', 'Nhận ra bằng', 'Điều tra ở'], [
      ['Hộp thư nội bộ bị chiếm', 'Thư gửi từ hệ thống của mình, có trong nhật ký gửi', 'Danh tính và hộp thư của mình'],
      ['Hộp thư đối tác bị chiếm', 'SPF, DKIM, DMARC của đối tác đều đạt, nằm trong chuỗi thư thật', 'Báo đối tác; xem mình đã lộ gì cho họ'],
      ['Tên miền giống', 'congty-vn.example thay vì congty.example; địa chỉ trả lời khác', 'Chặn tên miền, báo nhà đăng ký'],
    ]),
    h('Phần B: dữ liệu bị lấy'),
    p('Lãnh đạo sẽ hỏi một câu: "mất những gì?". Trả lời theo bốn tầng, từ chắc tới kém chắc.'),
    ol('Đường ra: NetFlow, proxy, nhật ký đám mây cho biết bao nhiêu byte, tới đâu, lúc nào.', 'Hành động trên máy: lệnh nén, rclone, curl, chép USB. Cho biết thư mục nào.', 'Truy cập tệp: Security 4663, nhật ký chia sẻ, MailItemsAccessed. Cho biết tệp nào đã mở.', 'Nội dung: dựng lại tệp nén đã xóa từ ổ đĩa, hoặc lấy danh sách kẻ tấn công công bố. Cho biết chính xác.'),
    code(`BẢNG DỮ LIỆU BỊ ẢNH HƯỞNG (mẫu)
Nguồn            Loại dữ liệu             Số người   Nhạy cảm   Mức chắc chắn   Căn cứ
file01 D:\\Share  Hợp đồng, CCCD scan      ~3.200     Có         Cao             lệnh rclone + NetFlow
db01 customers   Tên, email, điện thoại   48.210     Không      Xác nhận        lệnh mysqldump + byte
Hộp thư lan.vo   251 lượt thư             đang đếm   Chưa rõ    Vừa             MailItemsAccessed`, 'Pháp chế cần đúng bảng này để xác định nghĩa vụ thông báo. Số liệu là ví dụ.'),
    h('Nhân viên tự lấy dữ liệu'),
    ul('Nhân sự và pháp chế cùng vào từ đầu. CERT không tự theo dõi một người cụ thể khi chưa có yêu cầu bằng văn bản.', 'Chỉ xem dữ liệu công việc, trong phạm vi chính sách đã thông báo cho nhân viên.', 'Thu như vật chứng sẽ ra tòa: chuỗi bảo quản chặt, hai người.', 'Tìm cả lời giải thích vô tội: bàn giao việc, sao lưu cá nhân, được sếp yêu cầu.', 'Thời điểm khóa quyền phải khớp với buổi làm việc của nhân sự.'),
    h('Điều kiện đóng'),
    ul('Ngân hàng trả lời chính thức; hồ sơ công an có số.', 'Không còn phiên, thiết bị, ứng dụng, quy tắc lạ trên MỌI tài khoản liên quan.', 'Bảng dữ liệu bị ảnh hưởng đã giao cho pháp chế.'),
    { t: 'answer30', text: 'Với lừa chuyển tiền, cuộc gọi đầu tiên là cho ngân hàng, rồi mới tới kỹ thuật, và không trao đổi qua hộp thư nghi bị chiếm. Kỹ thuật thì xuất bằng chứng, khóa tài khoản, thu hồi phiên, gỡ MFA, OAuth và quy tắc lạ. Với dữ liệu bị lấy, tôi trả lời theo bốn tầng bằng chứng: byte đi ra, lệnh trên máy, tệp đã mở, nội dung, mỗi dòng kèm mức chắc chắn.' },
  ]),

  lesson('m11-pb-ddos', 'Playbook DDoS cho nhà cung cấp data center', 'Nhận dạng ba tầng tấn công, chọn vũ khí đúng, và không tự tay làm việc mà kẻ tấn công muốn.', 16, [{ title: 'RFC 8955: Dissemination of Flow Specification Rules', org: 'IETF', url: 'https://www.rfc-editor.org/rfc/rfc8955.html' }, { title: 'RFC 5635: Remote Triggered Black Hole Filtering with uRPF', org: 'IETF', url: 'https://www.rfc-editor.org/rfc/rfc5635' }, { title: 'SP 800-189: BGP Security and DDoS Mitigation', org: 'NIST', url: 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-189.pdf' }], [
    { t: 'figure', id: 'ddos-layers' },
    h('Mười phút đầu: là loại nào?'),
    tb(['Tầng', 'Đo bằng', 'Trông thế nào', 'Chặn ở'], [
      ['Băng thông', 'Gbps trên uplink', 'UDP từ cổng nguồn 53, 123, 389, 11211: phản xạ khuếch đại', 'Phía nhà mạng. Đường đã đầy thì chặn ở tường lửa của bạn vô ích'],
      ['Giao thức', 'Triệu gói mỗi giây, bảng trạng thái', 'SYN flood, ACK flood, gói phân mảnh', 'Router, SYN cookie, thiết bị chuyên dụng; bỏ tường lửa trạng thái ra khỏi đường đi'],
      ['Ứng dụng', 'Yêu cầu mỗi giây, CPU', 'GET vào trang tìm kiếm, đăng nhập; băng thông bình thường', 'WAF, giới hạn tốc độ, CDN, thử thách'],
    ]),
    code(`# nfdump: 5 phút gần nhất, ai nhận nhiều nhất và bằng giao thức gì
nfdump -M /flows/edge1 -t 2026/12/20.14:00:00-2026/12/20.14:05:00 -s dstip/bps -n 5
nfdump -M /flows/edge1 -t 2026/12/20.14:00:00-2026/12/20.14:05:00 \\
       -s srcport/bytes -n 5 'dst ip 203.0.113.10 and proto udp'`, 'Kết quả cần có sau mười phút: đích, giao thức, cổng nguồn, kích thước gói, Gbps, Mpps. Nhà mạng sẽ hỏi đúng các con số này.'),
    h('Chọn biện pháp'),
    tb(['Biện pháp', 'Làm gì', 'Được', 'Mất'], [
      ['RTBH theo đích', 'Báo nhà mạng bỏ mọi gói tới IP bị đánh', 'Cứu toàn bộ khách khác trong vài phút', 'IP đó tắt hẳn: kẻ tấn công đạt mục đích với khách này'],
      ['RTBH theo nguồn (cùng uRPF)', 'Bỏ gói từ danh sách nguồn', 'Đích vẫn sống', 'Vô ích khi nguồn giả mạo hoặc quá nhiều'],
      ['FlowSpec', 'Phát luật lọc qua BGP: đích, cổng, độ dài gói', 'Chính xác, nhanh', 'Cần nhà mạng hỗ trợ; luật sai có thể tự cắt dịch vụ'],
      ['Trung tâm lọc (scrubbing)', 'Kéo lưu lượng qua nơi lọc sạch rồi trả về', 'Chịu được tấn công lớn', 'Trễ tăng, cần hợp đồng và đường GRE sẵn'],
      ['CDN, WAF', 'Hứng thay máy gốc', 'Tốt cho web', 'Không giúp nếu IP gốc đã lộ'],
    ]),
    note('colo', 'Quyết định khó của nhà cung cấp', 'Một khách bị đánh 80 Gbps làm nghẽn đường chung của 200 khách. Black hole IP đó là đúng về vận hành, nhưng phải có trong hợp đồng và khách phải được báo ngay, kèm phương án khác.'),
    h('Trình tự'),
    ol('NOC xác nhận là tấn công, không phải lỗi định tuyến hay chiến dịch bán hàng của khách.', 'Gọi nhà mạng bằng số NOC đã lưu, đưa sáu con số.', 'Áp biện pháp nhẹ nhất đủ cứu đường chung. Ghi giờ bật, hẹn giờ xem lại.', 'Bảo vệ mặt phẳng quản lý: BGP, SSH, SNMP của router phải còn tới được qua đường ngoài băng.', 'SOC rà cảnh báo khác trong cùng giờ: DDoS đôi khi để che một vụ xâm nhập.', 'Cập nhật khách theo nhịp cố định. Lưu mẫu gói 60 giây làm bằng chứng.', 'Gỡ từng luật, theo dõi. Kẻ tấn công thường quay lại ngay sau khi bạn gỡ.'),
    h('Chuẩn bị từ trước'),
    ul('Thỏa thuận và thử RTBH, FlowSpec với từng nhà mạng. Thử thật, mỗi quý.', 'Biết đường cơ sở: Gbps, Mpps bình thường theo giờ.', 'Lọc nguồn giả từ mạng của bạn đi ra (BCP 38) để không góp phần tấn công người khác.', 'Giấu IP gốc của khách dùng CDN.', 'Kiểm tra dịch vụ hở có thể bị lợi dụng phản xạ trong dải IP của mình.'),
    h('Thư tống tiền kèm DDoS'),
    p('Nhiều thư chỉ là dọa. Không trả lời, giữ thư làm bằng chứng, báo lãnh đạo và cơ quan chức năng, nâng mức sẵn sàng với nhà mạng đúng ngày giờ chúng nêu.'),
    { t: 'answer30', text: 'Tôi xác định tầng trước: băng thông, giao thức hay ứng dụng, vì chặn sai chỗ là vô ích. Đường đã đầy thì phải nhờ nhà mạng. RTBH cứu khách khác nhưng hy sinh IP bị đánh; FlowSpec chính xác hơn; trung tâm lọc cho tấn công lớn. Song song, tôi giữ đường quản lý ngoài băng, rà xem có bị xâm nhập cùng lúc, và cập nhật khách đều đặn.' },
  ]),

  lesson('m11-pb-dc', 'Playbook hạ tầng data center: BMC, BMS, xâm nhập vật lý, máy của khách', 'Khi sự cố an ninh có thể làm tắt điện, mất lạnh hoặc đụng tới tài sản của khách.', 20, [{ title: 'SP 800-82 Rev. 3: Guide to Operational Technology (OT) Security', org: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/82/r3/final' }], [
    p('Điểm khác với sự cố IT: cô lập sai có thể gây hại hơn chính vụ tấn công. Thứ tự ưu tiên là an toàn con người, nhiệt độ và điện, dịch vụ khách, rồi mới tới bằng chứng.'),
    { t: 'figure', id: 'dc-parallel' },
    h('A. Hệ điều khiển bị can thiệp (BMS, EPMS, PLC)'),
    tb(['Mốc', 'An ninh', 'Cơ điện'], [
      ['0-5 phút', 'Gọi trưởng ca cơ điện trước khi chạm vào mạng', 'Cử người tới chiller, CRAH, UPS, máy phát. Đọc đồng hồ tại tủ'],
      ['5-15 phút', 'Hỏi: nếu ngắt mạng BMS, từng thiết bị sẽ giữ giá trị cuối, về mặc định, hay dừng?', 'Chuyển thiết bị quan trọng sang điều khiển tại chỗ, chụp giá trị cũ trước khi sửa'],
      ['15-60 phút', 'Ngắt đường từ mạng khác vào BMS. Bật bắt gói. Chưa tắt máy chủ BMS', 'Ghi tay mỗi 15 phút: nhiệt độ, áp, dòng'],
      ['1-4 giờ', 'So mọi giá trị đặt và chương trình với bản lưu', 'Người của hãng xác nhận logic PLC'],
      ['Khôi phục', 'Dựng lại máy chủ BMS, đổi mật khẩu, mở lại từng thiết bị có người đứng cạnh', 'Trả về tự động từng cái, theo dõi một chu kỳ'],
    ]),
    note('warn', 'Câu hỏi phải trả lời từ trước', 'Mất liên lạc với BMS thì từng chiller, CRAH, ATS làm gì? Nếu chưa ai biết, hãy thử trong kỳ bảo trì. Không có câu trả lời này thì không ai dám ra lệnh ngắt.'),
    h('B. BMC bị chiếm'),
    ol('Ngắt cổng switch OOB của BMC đó. Máy chủ vẫn chạy bình thường.', 'Xuất nhật ký, danh sách người dùng, phiên bản firmware.', 'Rà mọi BMC khác: đăng nhập từ cùng nguồn, cùng mật khẩu, có người dùng lạ không.', 'Có virtual media hoặc đổi thứ tự khởi động thì coi hệ điều hành đã bị xâm nhập. Báo chủ máy.', 'Nạp lại firmware từ hãng, đưa về mặc định, đặt mật khẩu riêng, bật NTP và syslog.', 'Nghi firmware bị sửa mà hãng không xác minh được: thay bo mạch.'),
    h('C. Có người lạ trong khu kỹ thuật'),
    ol('An toàn trước. Không tự khống chế. Hai người trở lên, giữ liên lạc với bảo vệ.', 'Xác định người đó còn bên trong không: thẻ, camera, đếm người.', 'Khóa thẻ, giữ nguyên hiện trường. Không rút thiết bị lạ vội: chụp ảnh, ghi cổng, xem lưu lượng, rồi mới tắt cổng switch.', 'Xuất camera và nhật ký cửa, kể cả 24 giờ trước và các ngày người đó từng vào.', 'Kiểm tra từng rack trong khu vực: niêm phong, USB, thiết bị cắm thêm giữa đường cáp.', 'Pháp chế quyết định mời công an.'),
    h('D. Máy của khách thuê bị chiếm hoặc đang tấn công người khác'),
    tb(['Tình huống', 'Được làm', 'Không được làm'], [
      ['Đang tấn công bên ngoài', 'Lọc hoặc ngắt cổng theo quy định sử dụng, báo khách trong thời hạn', 'Rút điện, đăng nhập vào máy'],
      ['Khách nhờ giúp điều tra', 'Làm theo phiếu yêu cầu có chữ ký, cử người tại chỗ, niêm phong ổ', 'Xem nội dung ngoài phạm vi yêu cầu'],
      ['Ảnh hưởng khách khác', 'Cô lập VLAN, báo các khách liên quan phần của họ', 'Nêu tên khách bị chiếm cho khách khác'],
      ['Cơ quan chức năng yêu cầu', 'Chuyển pháp chế, xác minh, làm theo văn bản, lập biên bản', 'Tự giao thiết bị'],
    ]),
    h('Bảng quyết định ngắt mạng'),
    code(`VÙNG             NGẮT THÌ MẤT GÌ                        AI CHO PHÉP           CÁCH NGẮT          THAY THẾ
Uplink khách X   Dịch vụ của khách X                   Trưởng ca NOC         shut cổng ae12     không
Mạng OOB         NOC mất console, BMC                  Trưởng ca NOC         tắt fw-oob         console tại chỗ
Mạng BMS         Mất giám sát lạnh, điện từ xa         Trưởng ca cơ điện     tắt cổng 1/0/48    người đi đo mỗi 15 phút
VPN              Kỹ sư ở nhà không vào được            Chỉ huy sự cố         tắt portal         gọi người lên trực
Toàn bộ Internet Mọi khách                             Giám đốc vận hành     theo SOP-NET-09    không`, 'Lập bảng này cho nơi bạn làm, in ra, để ở phòng NOC. Tên và mã là ví dụ. Một trong những thứ giá trị nhất mà người NOC có thể đóng góp cho đội CERT.'),
    link('Giải vụ BMC và CRAH', '/thuc-hanh/dieu-tra/bmc'),
    link('Kiến thức nền: CERT trong data center', '/hoc/m10-dc'),
    { t: 'answer30', text: 'Trong data center, ngắt mạng sai có thể gây hại hơn vụ tấn công. Với BMS bị can thiệp, tôi gọi cơ điện trước, cử người tới thiết bị, chuyển sang điều khiển tại chỗ, rồi mới chặn đường vào BMS. BMC bị chiếm thì ngắt cổng OOB, lấy nhật ký, coi hệ điều hành là không tin được nếu có virtual media. Với máy của khách, tôi chỉ làm trong phạm vi hợp đồng cho phép.' },
  ]),

  lesson('m11-report', 'Viết như chuyên gia: báo cáo, cập nhật tình hình, bàn giao bằng chứng', 'Bốn mẫu dùng ngay: sitrep, báo cáo lãnh đạo, báo cáo kỹ thuật, gói chỉ dấu chia sẻ.', 18, [N61, { title: 'Traffic Light Protocol 2.0', org: 'FIRST', url: 'https://www.first.org/tlp/' }], [
    p('Người đọc không thấy bạn đã phân tích giỏi ra sao, họ chỉ thấy tờ giấy. Bốn văn bản, bốn người đọc khác nhau.'),
    { t: 'figure', id: 'four-docs' },
    h('1. Cập nhật tình hình (sitrep), mỗi 30-60 phút'),
    code(`SITREP #4   HS-2026-014   06/12 07:00 (UTC+7)   TLP:AMBER+STRICT
TÌNH TRẠNG: đã ngăn lan, chưa khôi phục.
MỚI TỪ 06:00: xác nhận 38,6 GB rời file01 đêm qua. Kho sao lưu bất biến nguyên vẹn.
ẢNH HƯỞNG: 31 máy ảo trên esx03 dừng. Khách bị ảnh hưởng: 6. Dịch vụ khác bình thường.
ĐANG LÀM: rà 4 máy esx còn lại (Dũng, xong 08:00); dựng vùng sạch (Hà, xong 10:00).
CHƯA BIẾT: danh sách tệp bị lấy.
CẦN QUYẾT: cho phép dừng VPN toàn công ty tới trưa? Hạn trả lời 07:30.
CẬP NHẬT TIẾP: 08:00`, 'Dưới 120 từ. Dòng "mới từ" là dòng được đọc nhiều nhất: ghi thay đổi, đừng chép lại bản trước.'),
    h('2. Báo cáo cho lãnh đạo, một trang'),
    ol('Kết luận và độ tin cậy.', 'Ảnh hưởng: dịch vụ, dữ liệu, khách, tiền.', 'Diễn biến trong năm câu, không tên công cụ.', 'Điều chưa biết và khi nào biết.', 'Đã làm gì.', 'Cần quyết gì, kèm lựa chọn và khuyến nghị của bạn.'),
    tb(['Viết thế này', 'Đừng viết thế này'], [
      ['Kẻ tấn công lấy được mật khẩu của mọi nhân viên. Cần đổi toàn bộ trong hai ngày tới, mọi người sẽ phải đăng nhập lại.', 'Attacker thực hiện DCSync qua svc_backup, cần double reset krbtgt.'],
      ['Chưa thấy dấu hiệu dữ liệu thanh toán bị lấy. Nhật ký chỉ có từ 28/11 nên không loại trừ thời gian trước đó.', 'Dữ liệu thanh toán an toàn.'],
      ['Tài khoản nhà thầu không có xác thực hai lớp, được miễn từ năm 2024.', 'Do anh H bên điều hòa bất cẩn.'],
    ]),
    h('3. Báo cáo kỹ thuật'),
    code(`1. Tóm tắt (nửa trang, dùng lại từ báo cáo lãnh đạo)
2. Phạm vi và phương pháp: nguồn đã xem, khoảng thời gian, công cụ và phiên bản
3. Dòng thời gian (UTC), mỗi dòng có mã bằng chứng
     2026-12-05 18:21:05  DCSync từ jump01 bằng svc_backup   [VC-07, win:4662]
4. Phân tích theo chặng, ánh xạ MITRE ATT&CK
5. Nguyên nhân gốc và yếu tố góp phần
6. Khoảng trống và giả thuyết chưa kiểm tra
7. Chỉ dấu (IOC) kèm ngữ cảnh và hạn dùng
8. Khuyến nghị: việc, người nhận, hạn, cách kiểm chứng đã xong
Phụ lục: biên bản vật chứng, mã băm, câu truy vấn đã dùng`, 'Người khác cầm phụ lục phải chạy lại được và ra cùng kết quả. Đó là tiêu chuẩn của một báo cáo tốt.'),
    h('4. Gói chỉ dấu để chia sẻ'),
    code(`type,value,context,first_seen_utc,last_seen_utc,confidence,tlp,expire
ipv4,203.0.113.201,C2 của svchost giả trên máy nhảy,2026-12-05 18:00,2026-12-05 22:20,high,GREEN,2027-03-05
sha256,9f2c...e71a,C:\\ProgramData\\svchost.exe,2026-12-05 17:58,2026-12-05 22:20,high,GREEN,
ipv4,198.51.100.140,dò mật khẩu VPN rồi đăng nhập,2026-12-01 02:40,2026-12-05 22:03,medium,GREEN,2027-01-05`, 'Không kèm tên công ty, tên người, IP nội bộ. Chỉ dấu không có ngữ cảnh là rác: người nhận không biết phải làm gì.'),
    h('Họp rút kinh nghiệm'),
    ul('Trong hai tuần, khi còn nhớ. Mời cả NOC, cơ điện, truyền thông.', 'Hỏi "điều gì khiến việc đó trông hợp lý lúc ấy?", không hỏi "sao anh làm thế?".', 'Ba danh sách: phát hiện sớm hơn được ở đâu, xử lý nhanh hơn được ở đâu, may mắn ở đâu.', 'Mỗi việc sửa có một người, một ngày, một cách kiểm chứng. "Nâng cao nhận thức" không phải việc sửa.'),
    h('Tự rà trước khi gửi'),
    ol('Mọi giờ đều có múi giờ.', 'Mọi kết luận đều chỉ được về bằng chứng.', 'Không có từ "chắc chắn", "hoàn toàn", "toàn bộ" nếu chưa chứng minh.', 'Nhãn TLP ở đầu và cuối.', 'Một người không tham gia đọc hiểu được trang đầu.'),
    link('Viết báo cáo cho bốn vụ và so với bản mẫu', '/thuc-hanh/dieu-tra'),
    { t: 'answer30', text: 'Tôi viết bốn loại cho bốn người đọc: sitrep ngắn theo nhịp, báo cáo lãnh đạo một trang có phần cần quyết, báo cáo kỹ thuật mà người khác chạy lại được, và gói chỉ dấu có ngữ cảnh, nhãn TLP, hạn dùng. Mọi kết luận có bằng chứng và độ tin cậy, mọi giờ có múi giờ, điều chưa biết được nói thẳng, và không đổ lỗi cho cá nhân.' },
  ]),
];
