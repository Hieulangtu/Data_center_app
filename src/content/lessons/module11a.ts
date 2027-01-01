import type { Block, Lesson, SourceRef } from '../types.ts';

/* Mô-đun m11 CERT thực chiến, phần 1: công cụ, thiết bị, thu thập và phân tích bằng chứng. */

const h = (text: string): Block => ({ t: 'h', text });
const p = (text: string): Block => ({ t: 'p', text });
const ul = (...items: string[]): Block => ({ t: 'ul', items });
const ol = (...items: string[]): Block => ({ t: 'ol', items });
const tb = (head: string[], rows: string[][], caption?: string): Block => ({ t: 'table', head, rows, ...(caption ? { caption } : {}) });
const code = (text: string, caption?: string): Block => ({ t: 'code', text, ...(caption ? { caption } : {}) });
const note = (kind: 'tip' | 'warn' | 'verify' | 'colo', title: string, text: string): Block => ({ t: 'note', kind, title, text });
const link = (label: string, to: string): Block => ({ t: 'link', label, to });

const OWN: SourceRef = { title: 'Diễn giải và ví dụ', org: 'Tác giả app', note: 'Viết lại bằng lời của mình. Kết quả lệnh trong bài là ví dụ dựng lại, rút gọn để đọc. Tên máy, địa chỉ là giả định.' };
const VOL: SourceRef = { title: 'Volatility 3: Windows plugins', org: 'Volatility Foundation', url: 'https://volatility3.readthedocs.io/en/latest/volatility3.plugins.windows.html' };
const VELO: SourceRef = { title: 'Velociraptor: hunting, offline collections', org: 'Velocidex', url: 'https://docs.velociraptor.app/docs/hunting/' };
const HAYA: SourceRef = { title: 'Hayabusa: command reference', org: 'Yamato Security', url: 'https://yamato-security.github.io/hayabusa/commands/' };
const PLASO: SourceRef = { title: 'Plaso: log2timeline và psort', org: 'log2timeline', url: 'https://plaso.readthedocs.io/en/latest/sources/user/Using-psort.html' };
const ZEEK: SourceRef = { title: 'Zeek: conn.log và Conn::Info', org: 'Zeek', url: 'https://docs.zeek.org/en/lts/logs/conn.html' };
const E4624: SourceRef = { title: 'Event 4624: An account was successfully logged on', org: 'Microsoft', url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624' };
const SYSMON: SourceRef = { title: 'Sysmon', org: 'Microsoft Sysinternals', url: 'https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon' };

const lesson = (id: string, title: string, summary: string, minutes: number, sources: SourceRef[], blocks: Block[]): Lesson => ({ id, module: 'm11', title, summary, minutes, pillar: 'ops', sources: [...sources, OWN], blocks });

export const MODULE11_A: Lesson[] = [
  lesson('m11-toolkit', 'Bộ công cụ của đội CERT: chọn gì, nối với nhau ra sao', 'Bản đồ công cụ theo việc phải làm, bộ tối thiểu cho đội nhỏ, và một vụ chạy qua cả dây chuyền.', 20, [VELO, HAYA, PLASO, { title: 'Timesketch: import CSV, JSONL', org: 'Timesketch', url: 'https://timesketch.org/guides/user/import-from-json-csv/' }], [
    p('Đừng học công cụ theo tên. Học theo câu hỏi: máy nào bị, chương trình nào đã chạy, nó nói chuyện với ai, ai đã đăng nhập. Mỗi câu có một hai công cụ trả lời tốt nhất.'),
    { t: 'figure', id: 'tool-chain' },
    h('Bản đồ công cụ theo việc'),
    tb(['Việc', 'Mã nguồn mở hoặc miễn phí', 'Loại thương mại hay gặp', 'Đầu ra'], [
      ['Hỏi và thu từ hàng nghìn máy', 'Velociraptor', 'EDR: Defender for Endpoint, CrowdStrike Falcon, SentinelOne', 'Bảng kết quả theo máy, gói hiện vật'],
      ['Thu gói hiện vật từ một máy', 'Velociraptor offline collector, UAC (Linux, macOS, ESXi), KAPE (xem giấy phép)', 'Magnet Response, Cyber Triage', 'Tệp zip có mã băm'],
      ['Thu bộ nhớ', 'WinPmem, AVML (Linux), FTK Imager', 'Magnet AXIOM', 'Tệp .raw, .lime'],
      ['Sao chép ổ đĩa', 'Guymager, ewfacquire, dc3dd', 'FTK, máy sao chép phần cứng Tableau', 'Ảnh E01 hoặc raw kèm mã băm'],
      ['Phân tích bộ nhớ', 'Volatility 3, MemProcFS', 'AXIOM', 'Tiến trình, kết nối, mã chèn'],
      ['Nhật ký sự kiện Windows', 'Hayabusa, Chainsaw, EvtxECmd', 'SIEM', 'Dòng thời gian có mức cảnh báo'],
      ['Hiện vật Windows', 'Bộ công cụ Eric Zimmerman (MFTECmd, PECmd, AmcacheParser, RECmd)', 'X-Ways, EnCase', 'CSV'],
      ['Siêu dòng thời gian', 'Plaso, Timesketch', 'AXIOM', 'Một dòng thời gian chung'],
      ['Mạng', 'Zeek, Suricata, Wireshark/tshark, Arkime', 'NDR: Corelight, ExtraHop', 'Nhật ký kết nối, cảnh báo, gói tin'],
      ['Mã độc', 'CAPE, Ghidra, capa, YARA, REMnux, FLARE-VM', 'IDA Pro, sandbox đám mây', 'Hành vi, chỉ dấu, luật'],
      ['Tình báo và chia sẻ', 'MISP, OpenCTI', 'Recorded Future, Mandiant', 'Chỉ dấu kèm ngữ cảnh, TLP'],
      ['Hồ sơ vụ việc', 'DFIR-IRIS', 'TheHive 5, ServiceNow SecOps', 'Việc, bằng chứng, dòng thời gian, báo cáo'],
    ], 'Tên sản phẩm để bạn nhận ra khi gặp, không phải khuyến nghị mua. Giấy phép đổi theo năm: kiểm tra trước khi dùng trong công ty, nhất là KAPE và TheHive.'),
    h('Bộ tối thiểu cho đội ba người'),
    ol(
      'Nơi gom nhật ký tách khỏi miền Windows: Wazuh, Elastic hoặc Security Onion. Kẻ tấn công có Domain Admins cũng không xóa được.',
      'Velociraptor: một máy chủ, agent trên mọi máy chủ. Đây là khoản đầu tư đáng nhất, vì nó đổi câu "máy nào bị" từ ba ngày xuống một giờ.',
      'Zeek và Suricata ở điểm ra Internet và ở mạng quản lý.',
      'DFIR-IRIS để giữ hồ sơ, MISP để giữ chỉ dấu.',
      'Một máy phân tích cách ly, hai ổ USB đã chuẩn bị, một write blocker.',
      'Kênh liên lạc ngoài: nhóm chat và danh bạ giấy không phụ thuộc hệ thống công ty.',
    ),
    h('Một vụ chạy qua dây chuyền'),
    p('10:00 có báo động trên máy WS-114. Đây là những gì người trực thật sự gõ.'),
    code(`-- Velociraptor: hỏi mọi máy xem có tệp này không (VQL, trong một Hunt)
SELECT OSPath, Size, Mtime, hash(path=OSPath).SHA256 AS SHA256
FROM glob(globs="C:/ProgramData/*.exe")

-- Velociraptor: máy nào đang nối tới IP điều khiển
SELECT Pid, Name, Laddr, Raddr, Status
FROM netstat()
WHERE Raddr.IP = "203.0.113.201"`, 'Hunt được tạo ở trạng thái tạm dừng, phải bấm chạy. Mặc định hết hạn sau một tuần, và máy đang tắt sẽ nhận khi bật lại trong thời gian đó.'),
    code(`# Nhật ký sự kiện thu về từ 12 máy: tạo dòng thời gian có chấm mức
hayabusa.exe update-rules
hayabusa.exe dfir-timeline -d C:\\case\\evtx -o C:\\case\\timeline.csv
hayabusa.exe logon-summary -d C:\\case\\evtx -o C:\\case\\logon.csv`, 'Từ bản 4, lệnh tạo dòng thời gian là dfir-timeline. Nhiều bài hướng dẫn cũ vẫn ghi csv-timeline.'),
    code(`# Ảnh đĩa: siêu dòng thời gian, rồi chỉ lấy 10 phút quanh mốc đã biết
log2timeline.py --storage-file ws114.plaso ws114.E01
psort.py --slice "2026-12-05T18:11:45" --slice_size 5 -w slice.csv ws114.plaso`, 'Giờ trong --slice mặc định là UTC. Ảnh đĩa lớn mất nhiều giờ: chạy qua đêm, trong lúc đó dùng kết quả Hayabusa.'),
    p('Muốn đưa CSV của bạn vào Timesketch để cả đội cùng ghi chú, tệp phải có ba cột: message, datetime (ISO 8601), timestamp_desc.'),
    h('Chuẩn bị trước, đừng đợi có sự cố'),
    ul('Tạo sẵn offline collector cho Windows và Linux, mã hóa bằng khóa công khai của đội, thử mỗi quý.', 'Lưu bản công cụ kèm mã băm trong kho riêng, có bản trên USB chống ghi: lúc sự cố có thể không có Internet.', 'Tài khoản riêng cho ứng phó, không thuộc nhóm quản trị thường ngày, mật khẩu niêm phong.', 'Chạy thử cả dây chuyền mỗi quý trên một máy lab. Công cụ chưa thử là công cụ không có.'),
    note('warn', 'Công cụ cũng để lại dấu', 'Chạy công cụ trên máy sống sẽ đổi bộ nhớ, tạo Prefetch, đẩy nhật ký cũ đi. Không tránh được, nhưng phải ghi: công cụ gì, phiên bản nào, ai chạy, lúc nào.'),
    link('Dùng ngay: phòng điều tra bốn vụ', '/thuc-hanh/dieu-tra'),
    { t: 'answer30', text: 'Tôi chọn công cụ theo câu hỏi. Hỏi nhiều máy thì Velociraptor hoặc EDR. Nhật ký Windows thì Hayabusa, bộ nhớ thì Volatility 3, mạng thì Zeek và Suricata, ghép lại bằng Plaso và Timesketch. Chỉ dấu giữ ở MISP, hồ sơ giữ ở IRIS. Quan trọng nhất là nhật ký gom ra ngoài miền, và cả dây chuyền được chạy thử mỗi quý.' },
  ]),

  lesson('m11-hardware', 'Thiết bị của CERT: túi ứng cứu, write blocker, máy phân tích, TAP', 'Cầm gì khi xuống phòng máy, chọn điểm đặt cảm biến, và tính trước thời gian sao chép cùng dung lượng lưu gói tin.', 18, [{ title: 'OpenText Forensic Equipment (Tableau)', org: 'OpenText', url: 'https://www.opentext.com/products/tableau-forensic' }, { title: 'SP 800-86: Guide to Integrating Forensic Techniques into Incident Response', org: 'NIST', url: 'https://csrc.nist.gov/pubs/sp/800/86/final' }], [
    h('Túi ứng cứu (jump bag)'),
    { t: 'figure', id: 'jump-bag' },
    tb(['Món', 'Dùng để', 'Lưu ý khi chọn'], [
      ['Write blocker phần cứng', 'Đọc ổ đĩa mà hệ điều hành không thể ghi vào', 'Đủ cổng SATA, SAS, USB; PCIe/NVMe thường cần đầu chuyển riêng. Ví dụ: dòng Tableau'],
      ['Máy sao chép (forensic duplicator)', 'Chép một ổ ra hai ổ, tự tính mã băm, không cần máy tính', 'Đáng tiền khi phải làm nhiều ổ tại hiện trường'],
      ['Ổ đích đã xóa sạch', 'Chứa ảnh đĩa và bộ nhớ', 'Dung lượng lớn hơn ổ nguồn lớn nhất. Ghi biên bản xóa trước khi dùng'],
      ['USB công cụ có khóa chống ghi', 'Chạy công cụ thu trên máy nghi nhiễm', 'Gạt khóa trước khi cắm, để mã độc không lây ngược'],
      ['Laptop ứng cứu, dây console, đầu chuyển USB-RS232', 'Vào switch, tường lửa, máy chủ không mạng', 'Không thuộc miền công ty'],
      ['TAP mạng hoặc switch nhỏ có SPAN', 'Bắt gói tại chỗ', 'Đúng tốc độ và loại cáp: đồng, LC đa mốt, đơn mốt'],
      ['Túi chống tĩnh điện, túi niêm phong, nhãn, tem', 'Giữ vật chứng', 'Tem có số, ghi vào biên bản'],
      ['Túi chắn sóng (Faraday)', 'Điện thoại, máy tính bảng, thiết bị có SIM', 'Để không bị xóa từ xa. Máy trong túi dò sóng nên tốn pin nhanh'],
      ['Máy ảnh, đèn, tua vít, găng, vòng ESD', 'Chụp hiện trường trước khi chạm', 'Chụp cả mặt sau và đường cáp'],
      ['Biên bản giấy, bút, danh bạ in', 'Khi hệ thống không dùng được', 'In lại mỗi quý'],
    ]),
    h('Sao chép ổ đĩa đúng cách'),
    ol('Chụp ảnh máy, số seri, vị trí khe của từng ổ. Với RAID phải ghi đúng thứ tự.', 'Hỏi: ổ có mã hóa không? BitLocker, LUKS hay ổ tự mã hóa mà tắt máy là mất khóa. Nếu có thì lấy khóa hoặc sao chép khi máy còn chạy.', 'Gắn qua write blocker, kiểm tra đèn báo chế độ chặn ghi.', 'Chép sang E01 (nén, có mã băm và thông tin vụ việc) hoặc raw.', 'So mã băm nguồn với ảnh. Làm việc trên bản sao thứ hai, cất bản đầu.'),
    code(`# Linux, ổ nguồn đã gắn qua write blocker là /dev/sdb
ewfacquire -t /evidence/HS-2026-014/ws114 -C HS-2026-014 -e "N.V.A" -E VC-03 -c deflate:fast -d sha256 /dev/sdb
ewfverify -d sha256 /evidence/HS-2026-014/ws114.E01

ewfverify: SUCCESS`, 'Với RAID phần cứng, chép từng ổ rời có thể không ghép lại được. Thường chép ổ logic khi máy đang chạy hoặc khởi động từ USB.'),
    h('Tính trước: bao lâu và bao nhiêu chỗ'),
    { t: 'widget', id: 'evidencecalc' },
    p('Đây là lý do thực tế khiến CERT không chép hết mọi ổ: một ổ quay 8 TB mất khoảng một ngày cho cả chép lẫn kiểm tra. Thu gói hiện vật vài trăm MB trước, chép cả ổ cho vài máy then chốt.'),
    h('Đặt cảm biến mạng ở đâu'),
    { t: 'figure', id: 'sensor-place' },
    tb(['', 'TAP', 'SPAN (mirror port)'], [
      ['Cách làm', 'Thiết bị chen giữa đường dây; loại quang thụ động chia ánh sáng', 'Switch chép lưu lượng ra một cổng'],
      ['Mất gói', 'Gần như không, kể cả gói lỗi', 'Có thể khi tổng hai chiều vượt tốc độ cổng đích, hoặc switch bận'],
      ['Ảnh hưởng đường thật', 'Cần ngắt khi lắp; phải tính suy hao quang', 'Không ngắt, chỉ đổi cấu hình'],
      ['Hợp với', 'Điểm cố định lâu dài: biên, lõi', 'Bắt nhanh trong sự cố, thiết bị đầu cuối'],
    ]),
    note('colo', 'Ba điểm nên có trong data center', 'Biên Internet, giữa mạng khách và mạng quản lý, và trước mạng BMS. Điểm thứ ba hay bị quên nhất mà lưu lượng lại rất ít, nên lưu được gói tin nhiều tháng với ổ nhỏ.'),
    h('Máy phân tích'),
    ul('Nhiều RAM và NVMe nhanh quan trọng hơn card đồ họa: mở ảnh bộ nhớ 64 GB và chạy nhiều máy ảo cùng lúc.', 'Mạng phân tích riêng, không có đường về mạng công ty. Mã độc chỉ ở trong máy ảo có snapshot.', 'Kho bằng chứng mã hóa, phân quyền theo vụ, có bản sao, có nhật ký truy cập.', 'Hai người có chìa khóa tủ vật chứng, sổ ra vào riêng.'),
    { t: 'answer30', text: 'Khi xuống phòng máy tôi mang write blocker, ổ đích đã xóa sạch, USB công cụ có khóa chống ghi, laptop ngoài miền với dây console, túi niêm phong và biên bản. Trước khi tháo ổ tôi hỏi về mã hóa và RAID. Tôi tính trước thời gian chép: nhiều máy thì lấy gói hiện vật, chỉ chép cả ổ máy then chốt. Cảm biến đặt ở biên, ranh giới mạng quản lý và trước BMS, ưu tiên TAP.' },
  ]),

  lesson('m11-collect', 'Thu thập tại hiện trường: lệnh thật, thứ tự, biên bản', 'Từ lúc ngồi trước máy nghi nhiễm đến khi có gói bằng chứng kèm mã băm, cho Windows, Linux, ESXi và máy ảo.', 20, [{ title: 'RFC 3227: Guidelines for Evidence Collection and Archiving', org: 'IETF', url: 'https://www.rfc-editor.org/rfc/rfc3227' }, VELO, { title: 'UAC: Unix-like Artifacts Collector', org: 'Dự án UAC', url: 'https://github.com/tclahr/uac' }], [
    h('Năm phút trước khi gõ lệnh đầu tiên'),
    ol('Ghi giờ trên màn hình máy và giờ chuẩn cùng lúc. Tính độ lệch.', 'Chụp ảnh màn hình, đèn, cáp, vị trí rack.', 'Hỏi chủ hệ thống: máy làm gì, tắt được không, có mã hóa ổ không, ai vừa đăng nhập.', 'Quyết định cô lập trước hay thu trước. Đang mã hóa hoặc đang gửi dữ liệu ra thì cô lập trước.', 'Mở nhật ký thao tác: từ giờ mọi lệnh đều được ghi.'),
    { t: 'figure', id: 'collect-order' },
    h('Windows'),
    code(`REM Cắm USB có khóa chống ghi (E:) và ổ đích (F:). Mở cmd quyền quản trị.
E:\\tools\\winpmem.exe F:\\HS014\\jump01.raw
E:\\tools\\Collector_Windows.exe

REM Không có collector thì lấy tay những thứ bay hơi nhanh nhất
netstat -anob > F:\\HS014\\netstat.txt
tasklist /v /fo csv > F:\\HS014\\tasklist.csv
query user > F:\\HS014\\users.txt
ipconfig /displaydns > F:\\HS014\\dns.txt
wevtutil epl Security F:\\HS014\\Security.evtx
wevtutil epl Microsoft-Windows-Sysmon/Operational F:\\HS014\\Sysmon.evtx

certutil -hashfile F:\\HS014\\jump01.raw SHA256`, 'Ghi ra ổ ngoài, không ghi lên ổ C: của máy, vì mỗi byte ghi vào có thể đè lên tệp đã xóa.'),
    h('Linux'),
    code(`# Ổ đích gắn ở /mnt/ev
./avml /mnt/ev/portal01.lime
./uac -p ir_triage /mnt/ev

# Lấy tay khi gấp
date -u; hostnamectl
ss -tupan                     > /mnt/ev/ss.txt
ps auxwwf                     > /mnt/ev/ps.txt
ls -l /proc/[0-9]*/exe 2>/dev/null | grep deleted
cp /proc/4711/exe /mnt/ev/pid4711.bin      # tệp đã xóa nhưng tiến trình còn chạy
sha256sum /mnt/ev/* > /mnt/ev/SHA256SUMS`, 'Dòng có chữ "deleted" là tiến trình đang chạy từ tệp đã bị xóa. Mã độc hay làm vậy. Còn tiến trình là còn lấy lại được tệp.'),
    h('Máy ảo và ESXi'),
    ul('Máy ảo: chụp snapshot có kèm bộ nhớ, sao chép tệp .vmem và .vmsn ra kho. Nhanh, ít động chạm, và khách bên trong không thấy.', 'Máy chủ ESXi: chạy vm-support để lấy gói nhật ký TRƯỚC khi khởi động lại. Nhật ký có thể nằm trong bộ nhớ tạm.', 'Không xóa snapshot của kẻ tấn công: bản thân nó là bằng chứng.'),
    h('Máy của khách thuê'),
    note('warn', 'Không tự vào', 'Ở colocation, máy và dữ liệu là của khách. Bạn thu phần của mình: lưu lượng ở cổng switch, nhật ký BMC nếu hợp đồng cho phép, thẻ ra vào, camera. Muốn thu từ trong máy phải có yêu cầu bằng văn bản của khách.'),
    h('Biên bản vật chứng'),
    code(`BIÊN BẢN VẬT CHỨNG                               Hồ sơ: HS-2026-014
Mã: VC-03    Loại: ảnh bộ nhớ    Tệp: jump01.raw    68.719.476.736 byte
Nguồn: jump01, seri SN7K2..., rack B04 U20
Thu lúc: 2026-12-05 22:20 UTC    Lệch đồng hồ máy: +0 phút 4 giây
Công cụ: winpmem, phiên bản ghi trên USB số 2
SHA-256: 9f2c...e71a
Người thu: N.V.A     Người chứng kiến: T.T.B

Giờ giao          Người giao   Người nhận   Lý do           Niêm phong số
2026-12-05 23:10  N.V.A        Tủ vật chứng Cất giữ         000417
2026-12-06 08:02  Tủ           L.M.C        Phân tích bản sao  000418`, 'Mẫu dùng được ngay. Mọi dòng chuyển giao phải liền mạch về thời gian.'),
    h('Lỗi làm hỏng bằng chứng'),
    ul('Đăng nhập vào máy nghi nhiễm bằng tài khoản Domain Admins: mật khẩu của bạn nằm lại trong bộ nhớ cho kẻ tấn công lấy.', 'Chạy phần mềm diệt virus quét toàn máy: đổi thời gian truy cập và xóa mẫu.', 'Khởi động lại "cho chắc".', 'Chép tệp bằng kéo thả: đổi mốc thời gian, không có mã băm.', 'Quên ghi múi giờ.'),
    { t: 'answer30', text: 'Trước khi gõ lệnh tôi ghi độ lệch đồng hồ, chụp ảnh, hỏi về mã hóa ổ. Thu bộ nhớ trước, rồi kết nối và tiến trình, rồi nhật ký và hiện vật, cuối cùng mới tới ổ đĩa. Ghi ra ổ ngoài, băm SHA-256 ngay, lập biên bản. Tôi không dùng tài khoản quản trị miền trên máy nghi nhiễm, và không vào máy của khách khi chưa có yêu cầu bằng văn bản.' },
  ]),

  lesson('m11-windows', 'Bằng chứng trên Windows: thứ gì chứng minh được điều gì', 'Đọc 4624, lần theo di chuyển ngang ở cả hai đầu, và tránh kết luận quá mức từ Amcache hay ShimCache.', 24, [E4624, SYSMON, HAYA, { title: 'Traces of Windows remote command execution', org: 'Synacktiv', url: 'https://www.synacktiv.com/publications/traces-of-windows-remote-command-execution' }], [
    h('Ai đã đăng nhập: sự kiện 4624'),
    p('Ghi ở máy đích. Trường đáng đọc nhất là LogonType: cho biết người ta vào bằng cách nào.'),
    tb(['Kiểu', 'Tên', 'Thường gặp', 'Đáng ngờ khi'], [
      ['2', 'Interactive', 'Ngồi tại máy, console', 'Máy chủ không ai tới gần'],
      ['3', 'Network', 'Chia sẻ tệp, PsExec, WMI, WinRM', 'Máy trạm nói với máy trạm'],
      ['4, 5', 'Batch, Service', 'Tác vụ theo lịch, dịch vụ', 'Tài khoản người dùng thường'],
      ['7', 'Unlock', 'Mở khóa màn hình', 'Ngoài giờ'],
      ['8', 'NetworkCleartext', 'Một số ứng dụng web cũ', 'Mật khẩu đi dạng rõ vào gói xác thực'],
      ['9', 'NewCredentials', 'runas /netonly', 'Dấu hiệu hay gặp của pass-the-hash'],
      ['10', 'RemoteInteractive', 'RDP', 'IP từ dải VPN nhà thầu, từ máy không phải máy nhảy'],
      ['11', 'CachedInteractive', 'Laptop ngoài công ty', 'Máy luôn có mạng tới domain controller'],
    ]),
    note('tip', 'LogonId là sợi chỉ', '4624 sinh ra một LogonId. Sự kiện 4672, 4688, 4662, 4663 sau đó mang cùng số. Nhờ vậy bạn nói được: phiên này, từ IP này, đã làm những việc này.'),
    h('Chương trình nào đã chạy'),
    { t: 'figure', id: 'exec-evidence' },
    tb(['Hiện vật', 'Ở đâu', 'Chứng minh được', 'Không chứng minh được'], [
      ['Sysmon 1, Security 4688', 'Nhật ký sự kiện', 'Đã chạy, lúc nào, dòng lệnh, tiến trình cha', 'Chỉ có nếu đã bật từ trước'],
      ['Prefetch', 'C:\\Windows\\Prefetch', 'Đã chạy, tới 8 lần gần nhất, số lần, tệp đã nạp', 'Ai chạy. Mặc định tắt trên Windows Server'],
      ['BAM', 'Registry SYSTEM, khóa bam', 'Lần chạy cuối theo từng người dùng', 'Dòng lệnh; dữ liệu cũ bị dọn sau vài ngày'],
      ['UserAssist', 'NTUSER.DAT', 'Người dùng mở chương trình có giao diện', 'Lệnh chạy từ cmd'],
      ['Amcache', 'Amcache.hve', 'Tệp từng có mặt, kèm SHA-1, đường dẫn', 'Chắc chắn đã chạy'],
      ['ShimCache', 'Registry SYSTEM, AppCompatCache', 'Hệ thống từng thấy tệp, mtime của tệp', 'Đã chạy (Windows 10 trở đi), giờ chạy'],
      ['SRUM', 'SRUDB.dat', 'Số byte gửi nhận theo ứng dụng, khoảng một tháng', 'Gửi tới đâu'],
      ['$MFT, $UsnJrnl', 'Ổ NTFS', 'Tệp tạo, đổi tên, xóa', 'Ai làm'],
    ]),
    note('warn', 'Lỗi hay gặp trong báo cáo', 'Nhiều tài liệu trên mạng viết Amcache và ShimCache là "bằng chứng đã thực thi". Viết như vậy trong báo cáo là sai mức. Viết: "tệp từng có mặt trên máy, SHA-1 là...; Prefetch xác nhận đã chạy lúc...".'),
    code(`# Bộ công cụ Eric Zimmerman: mỗi lệnh ra một CSV
EvtxECmd.exe -d F:\\HS014\\evtx --csv F:\\out --csvf evtx.csv
MFTECmd.exe -f F:\\HS014\\$MFT --csv F:\\out --csvf mft.csv
PECmd.exe -d F:\\HS014\\Prefetch --csv F:\\out
AmcacheParser.exe -f F:\\HS014\\Amcache.hve --csv F:\\out`, 'Mở bằng Timeline Explorer, lọc theo khung giờ đã biết từ Hayabusa.'),
    h('Di chuyển ngang: nhìn ở cả hai máy'),
    tb(['Kỹ thuật', 'Ở máy đích', 'Ở máy nguồn'], [
      ['PsExec', '4624 kiểu 3, 4672, System 7045 cài dịch vụ PSEXESVC, tệp trong ADMIN$', '4648 nếu nhập tài khoản khác, Prefetch PSEXEC.EXE'],
      ['Biến thể PsExec của Impacket', '7045 tên dịch vụ ngẫu nhiên ngắn', 'Thường là máy Linux: không có nhật ký Windows'],
      ['WMI', '4624 kiểu 3, WMI-Activity 5857, tiến trình có cha wmiprvse.exe', 'wmic.exe hoặc PowerShell'],
      ['WinRM, PSRemoting', '4624 kiểu 3, WinRM 91, tiến trình wsmprovhost.exe', 'PowerShell'],
      ['Tác vụ theo lịch từ xa', '4698 nếu bật kiểm toán, TaskScheduler/Operational', 'schtasks.exe'],
      ['RDP', '4624 kiểu 10, RemoteConnectionManager 1149, LocalSessionManager 21, 24, 25', 'Registry Terminal Server Client, Jump List của mstsc'],
    ]),
    h('Nhận ra tấn công Active Directory'),
    tb(['Kỹ thuật', 'Dấu vết', 'Loại trừ'], [
      ['Kerberoasting', 'Một người xin nhiều vé dịch vụ 4769 trong vài phút, mã hóa 0x17 (RC4)', 'Ứng dụng cũ còn dùng RC4'],
      ['AS-REP roasting', '4768 với kiểu tiền xác thực 0', 'Tài khoản cố ý tắt tiền xác thực'],
      ['DCSync', '4662 có quyền DS-Replication-Get-Changes-All, chủ thể không phải domain controller', 'Máy chủ đồng bộ Entra Connect'],
      ['Lấy mật khẩu từ LSASS', 'Sysmon 10 tới lsass.exe với quyền đọc bộ nhớ', 'Phần mềm diệt virus, EDR'],
      ['Xóa nhật ký', 'Security 1102, System 104', 'Không có lý do hợp lệ trên máy chủ'],
    ]),
    h('Đọc một đoạn dòng thời gian'),
    code(`Timestamp (UTC)      Computer  Ch/ID      Lvl   Details
2026-12-05 18:11:45  jump01    Sysmon/10  high  Src: C:\\ProgramData\\svchost.exe  Tgt: lsass.exe  Access: 0x1010
2026-12-05 18:20:33  dc01      Sec/4624   info  svc_backup  Type: 3  SrcIP: 10.30.1.15  LID: 0x5a1c2f
2026-12-05 18:21:05  dc01      Sec/4662   high  svc_backup  LID: 0x5a1c2f  Get-Changes-All`, 'Đọc thành câu: chín phút sau khi mật khẩu bị lấy trên jump01, tài khoản svc_backup từ chính máy đó xin nhân bản cả thư mục AD.'),
    link('Tự lần theo vụ này', '/thuc-hanh/dieu-tra/ransom'),
    { t: 'answer30', text: 'Tôi bắt đầu từ 4624: kiểu đăng nhập và LogonId, rồi nối LogonId với hành động sau đó. Chứng minh chương trình đã chạy tôi dựa vào Sysmon 1, 4688 hoặc Prefetch; Amcache và ShimCache chỉ nói tệp từng có mặt. Di chuyển ngang phải xem cả máy nguồn và máy đích: PsExec để lại 7045, WMI có cha là wmiprvse, RDP là kiểu 10. DCSync là 4662 từ tài khoản không phải domain controller.' },
  ]),

  lesson('m11-memory', 'Phân tích bộ nhớ với Volatility 3', 'Quy trình sáu bước, đọc kết quả từng plugin, phân biệt báo nhầm với mã chèn thật.', 18, [VOL], [
    p('Mã độc hiện đại có thể không để tệp trên ổ. Bộ nhớ thì không nói dối được lâu: muốn chạy thì phải nằm trong RAM. Một ảnh bộ nhớ cho biết tiến trình, dòng lệnh, kết nối, khóa và mã đã giải nén.'),
    { t: 'figure', id: 'memory-steps' },
    h('Bước 1 và 2: cây tiến trình'),
    code(`vol -f jump01.raw windows.info
vol -f jump01.raw windows.pstree

PID   PPID  ImageFileName   CreateTime            Path
604   512   wininit.exe     2026-11-20 01:02:11   C:\\Windows\\System32\\wininit.exe
* 712 604   services.exe    2026-11-20 01:02:12   C:\\Windows\\System32\\services.exe
** 884 712  svchost.exe     2026-11-20 01:02:14   C:\\Windows\\System32\\svchost.exe
4980  4911  explorer.exe    2026-12-05 17:44:40   C:\\Windows\\explorer.exe
* 6120 4980 svchost.exe     2026-12-05 17:59:12   C:\\ProgramData\\svchost.exe`, 'PID 6120 sai hai điều: cha là explorer.exe và đường dẫn là ProgramData.'),
    tb(['Tiến trình', 'Cha đúng', 'Số lượng', 'Điều bất thường'], [
      ['svchost.exe', 'services.exe', 'Nhiều', 'Không có tham số -k, chạy ngoài System32'],
      ['lsass.exe', 'wininit.exe', 'Một', 'Có hai, hoặc có tiến trình con'],
      ['services.exe', 'wininit.exe', 'Một', 'Cha khác'],
      ['explorer.exe', 'userinit.exe, đã thoát', 'Một mỗi người dùng', 'Kết nối ra Internet đều đặn'],
      ['wmiprvse.exe, wsmprovhost.exe', 'svchost.exe', 'Ít', 'Sinh ra cmd hoặc powershell: lệnh từ xa'],
    ], 'Học thuộc bảng này. Một nửa việc phân tích bộ nhớ Windows là biết bình thường trông thế nào.'),
    p('Chạy thêm windows.psscan và so với pstree: tiến trình có trong psscan mà không có trong pstree thì hoặc đã thoát, hoặc đang bị giấu.'),
    h('Bước 3: dòng lệnh và kết nối'),
    code(`vol -f jump01.raw windows.cmdline --pid 6120
vol -f jump01.raw windows.netscan

Proto LocalAddr   LocalPort ForeignAddr    ForeignPort State        PID   Owner
TCPv4 10.30.1.15  51877     203.0.113.201  443         ESTABLISHED  6120  svchost.exe`),
    h('Bước 4: mã chèn'),
    code(`vol -f jump01.raw windows.malware.malfind --pid 6120

PID   Process      Start VPN  End VPN    Protection               Hexdump
6120  svchost.exe  0x1f0000   0x22ffff   PAGE_EXECUTE_READWRITE   4d 5a 90 00 03 00 00 00   MZ......`, 'Ở các bản mới, malfind nằm trong nhóm windows.malware. Tên cũ windows.malfind đã được đánh dấu bỏ.'),
    ul('Vùng vừa ghi vừa chạy được (RWX) và bắt đầu bằng MZ: gần như chắc chắn là một tệp thực thi nạp thẳng vào bộ nhớ.', 'RWX nhưng không có MZ: có thể là shellcode, cũng có thể là .NET, trình duyệt, phần mềm diệt virus biên dịch lúc chạy. Xem mã máy rồi mới kết luận.', 'Không thấy gì cũng chưa phải sạch: kỹ thuật mới đổi quyền vùng nhớ về bình thường khi ngủ.'),
    h('Bước 5 và 6: lấy ra và săn rộng'),
    code(`vol -f jump01.raw -o out windows.dumpfiles --pid 6120
vol -f jump01.raw windows.handles --pid 6120
vol -f jump01.raw windows.svcscan
yara -r rules/ out/`, 'Từ tệp lấy ra: mã băm để hỏi Velociraptor trên mọi máy, chuỗi đặc trưng để viết luật YARA, IP để hỏi Zeek.'),
    h('Viết kết luận'),
    tb(['Thấy', 'Được viết', 'Không được viết'], [
      ['Kết nối ESTABLISHED tới IP điều khiển', 'Lúc thu (22:20 UTC) tiến trình 6120 đang kết nối tới 203.0.113.201', 'Kẻ tấn công đang điều khiển máy lúc 22:20'],
      ['malfind có MZ', 'Có tệp thực thi nạp trong bộ nhớ của tiến trình 6120', 'Là Cobalt Strike (khi chưa tách được cấu hình hay khớp luật)'],
      ['Không thấy gì lạ', 'Không phát hiện bất thường bằng các plugin đã liệt kê', 'Máy sạch'],
    ]),
    note('warn', 'Khi Volatility không đọc được', 'Thường do thiếu bảng ký hiệu đúng bản nhân (máy phân tích không có Internet để tải), hoặc ảnh bị hỏng khi thu. Với Linux phải tự tạo bảng ký hiệu đúng kernel: chuẩn bị sẵn cho các bản kernel công ty đang dùng.'),
    { t: 'answer30', text: 'Tôi đi sáu bước: cây tiến trình, tiến trình ẩn, dòng lệnh và kết nối, mã chèn, lấy mẫu ra, rồi săn trên toàn hệ thống. Tôi tìm thứ lệch so với bình thường: svchost không có cha là services.exe, sai đường dẫn, vùng nhớ RWX có MZ. malfind có báo nhầm với diệt virus và .NET nên phải đối chiếu thêm nguồn. Tôi chỉ viết điều thấy tại thời điểm thu.' },
  ]),

  lesson('m11-network', 'Phân tích mạng: beacon, tuồn dữ liệu, đường hầm DNS', 'Đọc Zeek và gói tin khi nội dung đã mã hóa, từ nhịp, kích thước và nơi đến.', 20, [ZEEK, { title: 'Suricata: EVE JSON', org: 'OISF', url: 'https://docs.suricata.io/en/latest/output/eve/eve-json-output.html' }], [
    p('Kẻ tấn công xóa được nhật ký trên máy, nhưng không xóa được bản ghi của cảm biến ngoài máy. Phần lớn lưu lượng nay là TLS nên ta đọc hành vi: ai, với ai, bao lâu một lần, bao nhiêu byte, chiều nào.'),
    h('conn.log: bảng quan trọng nhất'),
    tb(['Trường', 'Nghĩa', 'Dùng để'], [
      ['id.orig_h, id.resp_h', 'Bên mở kết nối, bên nhận', 'Ai bắt đầu'],
      ['orig_bytes, resp_bytes', 'Byte dữ liệu mỗi chiều', 'orig lớn hơn resp nhiều: tải lên, tuồn dữ liệu'],
      ['duration', 'Thời lượng', 'Kết nối nhiều giờ: đường hầm, điều khiển tương tác'],
      ['conn_state', 'S0 không ai trả lời, SF mở đóng bình thường, REJ bị từ chối, RSTO bên mở ngắt ngang', 'Nhiều S0, REJ tới nhiều đích: đang quét'],
      ['uid', 'Mã chung với dns.log, ssl.log, http.log, files.log', 'Xoay từ kết nối sang chi tiết'],
    ]),
    code(`# Từ gói tin ra nhật ký
zeek -C -r capture.pcap

# Ai gửi ra nhiều nhất (cộng theo cặp)
zeek-cut id.orig_h id.resp_h orig_bytes < conn.log \\
  | awk '{s[$1" "$2]+=$3} END {for (k in s) print s[k], k}' | sort -rn | head -3

41446711296 10.30.1.30 203.0.113.210
  902113008 10.30.1.50 192.0.2.10
   81203310 10.30.200.44 10.30.1.15`, 'Dòng đầu là 38,6 GB từ máy chủ tệp ra Internet. Bình thường máy chủ tệp không gửi gì ra ngoài: đường cơ sở biến con số thành bằng chứng.'),
    h('Tìm beacon'),
    { t: 'figure', id: 'beacon-pattern' },
    ol('Gom kết nối theo cặp nguồn, đích, cổng trong 24 giờ.', 'Tính khoảng cách giữa các lần. Beacon có khoảng cách quanh một giá trị, kể cả khi có dao động ngẫu nhiên (jitter) 20-30%.', 'Xem kích thước: lần gọi không có lệnh thì gần như bằng nhau.', 'Loại trừ thứ gọi đều hợp lệ: cập nhật, giám sát, NTP, phần mềm họp.', 'Hỏi: đích này có bao nhiêu máy khác trong công ty từng tới? Chỉ một máy thì đáng xem.'),
    p('RITA tự động hóa các bước này trên nhật ký Zeek. Nhưng phải tự làm tay vài lần thì mới biết khi nào nó báo nhầm.'),
    h('TLS: vẫn còn thứ để đọc'),
    ul('SNI (server_name trong ssl.log): tên miền máy khách muốn tới. Trống, hoặc là IP, thì lạ.', 'Chứng chỉ: tự ký, mới cấp vài giờ trước, tên ngẫu nhiên.', 'JA3, JA4: dấu vân tay cách máy khách bắt tay. Cùng một mã độc thường cùng dấu, nhưng trùng với phần mềm hợp lệ cũng có: dùng để gom nhóm, không để kết tội.', 'ECH đang dần giấu cả SNI, nên nhật ký tại máy càng quan trọng.'),
    code(`tshark -r capture.pcap -Y "tls.handshake.type == 1" \\
  -T fields -e frame.time_utc -e ip.src -e ip.dst -e tls.handshake.extensions_server_name`),
    h('Đường hầm DNS'),
    code(`zeek-cut ts id.orig_h qtype_name query < dns.log | grep upd.example

1796..  10.20.5.12  TXT  4a7f0c1e9b22d0...c8.t1.upd.example
1796..  10.20.5.12  TXT  91be77a0f3c41d...0e.t1.upd.example`, 'Dấu hiệu: tên rất dài và trông ngẫu nhiên, rất nhiều tên con khác nhau của một tên miền, tỷ lệ TXT cao, tổng số truy vấn vượt xa các máy khác.'),
    h('Suricata: cảnh báo là điểm bắt đầu'),
    code(`jq -c 'select(.event_type=="alert") | [.timestamp, .src_ip, .dest_ip, .alert.signature, .flow_id]' eve.json | tail`, 'Lấy flow_id rồi tìm mọi bản ghi khác cùng flow_id: http, tls, fileinfo. Một cảnh báo đứng riêng hiếm khi đủ kết luận.'),
    h('Bắt gói khi đang có sự cố'),
    code(`tcpdump -i eth1 -s 0 -G 3600 -w '/cap/hs014-%Y%m%d%H%M%S.pcap' host 10.30.1.15`, 'Xoay tệp mỗi giờ. Lọc theo máy để không đầy ổ. Nhớ tính mã băm và ghi biên bản như mọi vật chứng khác.'),
    note('colo', 'Ranh giới với khách', 'Với lưu lượng của khách, hợp đồng và luật thường cho phép xem siêu dữ liệu để vận hành và bảo vệ mạng, còn nội dung gói tin thì cần căn cứ. Hỏi pháp chế và viết sẵn vào quy định sử dụng trước khi có sự cố.'),
    link('Tập đọc nhịp beacon trong vụ web shell', '/thuc-hanh/dieu-tra/webshell'),
    { t: 'answer30', text: 'Khi nội dung đã mã hóa, tôi đọc hành vi trong conn.log. Gửi ra nhiều hơn nhận về là dấu hiệu tuồn dữ liệu; gọi đều một đích với kích thước gần bằng nhau là beacon; nhiều S0 và REJ là quét. Tôi so với đường cơ sở, loại trừ cập nhật và giám sát, rồi xoay theo uid sang dns.log và ssl.log. JA4 để gom nhóm, không để kết luận một mình.' },
  ]),

  lesson('m11-linux', 'Pháp y Linux, web shell và ESXi', 'Nơi cần xem, lệnh phát hiện từng kiểu bám trụ, và nhật ký ESXi khi máy chủ ảo hóa bị mã hóa.', 20, [{ title: 'Parsing ESXi Logs for Incident Response with QELP', org: 'LevelBlue', url: 'https://www.levelblue.com/blogs/spiderlabs-blog/parsing-esxi-logs-for-incident-response' }, { title: 'ausearch(8)', org: 'man7.org', url: 'https://man7.org/linux/man-pages/man8/ausearch.8.html' }], [
    h('Linux: bốn câu hỏi, bốn nhóm lệnh'),
    code(`# 1. Ai đã vào?
last -Faiw | head            # wtmp: đăng nhập thành công
lastb -Faiw | head           # btmp: thất bại
journalctl -u ssh --since "2026-11-16" -o short-iso-precise --utc

# 2. Đã chạy gì?
ausearch -k exec -ts 11/16/2026 19:00:00 -i      # chỉ có nếu đã đặt luật auditd
cat /home/*/.bash_history                        # không có giờ trừ khi đặt HISTTIMEFORMAT

# 3. Tệp nào đổi? Dùng ctime, không dùng mtime
find / -xdev -type f -newerct "2026-11-16 19:00" ! -newerct "2026-11-16 21:00" -ls
debsums -c        # Debian, Ubuntu: tệp hệ thống khác bản gốc
rpm -Va           # RHEL, Rocky

# 4. Còn gì đang chạy?
ss -tupan; ps auxwwf; ls -l /proc/[0-9]*/exe 2>/dev/null | grep deleted`, 'Chạy trên bản gắn chỉ đọc của ảnh đĩa khi có thể. Trên máy sống, lệnh có thể đã bị thay bằng bản giả: mang theo busybox biên dịch tĩnh.'),
    h('Nơi bám trụ trên Linux'),
    tb(['Nơi', 'Xem bằng', 'Dấu hiệu'], [
      ['Khóa SSH', '~/.ssh/authorized_keys của MỌI người dùng, kể cả www-data', 'Khóa không ai nhận, ctime trùng giờ sự cố'],
      ['Cron', '/var/spool/cron, /etc/cron.*, /etc/crontab', 'Chạy tệp trong /tmp, /dev/shm, thư mục bắt đầu bằng dấu chấm'],
      ['systemd', 'systemctl list-units, list-timers --all; /etc/systemd/system', 'Dịch vụ mới, tên na ná dịch vụ thật'],
      ['Nạp trước thư viện', '/etc/ld.so.preload', 'Tệp này bình thường không tồn tại'],
      ['Shell khởi động', '.bashrc, .profile, /etc/profile.d', 'Dòng curl, base64'],
      ['PAM, sshd', '/etc/pam.d, mã băm của sshd và thư viện pam', 'rpm -Va báo đổi'],
      ['Mô-đun nhân, eBPF', 'lsmod, bpftool prog', 'Mô-đun không thuộc gói nào: nghĩ tới rootkit, chuyển sang phân tích bộ nhớ'],
    ]),
    h('Săn web shell'),
    { t: 'figure', id: 'webshell-chain' },
    code(`# Tệp chạy được trong nơi chỉ nên có dữ liệu
find /var/www/*/uploads -regextype posix-extended -iregex '.*\\.(php[0-9]?|phtml|phar|jsp|aspx?)$' -ls

# Hàm nguy hiểm đi cùng dữ liệu người dùng gửi lên
grep -rPn --include='*.php' '(eval|assert|system|passthru|shell_exec|proc_open)\\s*\\(.*\\$_(GET|POST|REQUEST|COOKIE)' /var/www

# Đường dẫn chỉ một IP từng gọi, và chỉ toàn POST
awk '$6=="\\"POST" {print $7, $1}' access.log | sort | uniq -c | sort -n | head -20`, 'Web shell mã hóa chuỗi sẽ né được grep. So toàn bộ thư mục web với bản trong kho mã nguồn là cách chắc nhất.'),
    ul('Tiến trình web (nginx, php-fpm, w3wp, tomcat) sinh ra sh, cmd, curl, whoami: luật phát hiện giá trị cao nhất cho máy web.', 'Tìm thấy một web shell thì giả định có cái thứ hai.', 'Lấy lại nhật ký web từ trước khi có tệp: cần biết lỗ hổng, không chỉ tệp.'),
    h('ESXi: máy chủ không có EDR'),
    p('Một máy ESXi chứa hàng chục máy ảo, nên nhóm ransomware nhắm vào. Trên đó thường không cài được EDR thông thường, vì vậy nhật ký là tất cả.'),
    tb(['Tệp', 'Ghi gì', 'Câu hỏi trả lời được'], [
      ['auth.log', 'Đăng nhập thành công, thất bại, đổi mật khẩu', 'Ai vào, từ IP nào'],
      ['shell.log', 'Lệnh gõ trong ESXi Shell', 'Đã tắt máy ảo, chạy tệp gì'],
      ['hostd.log', 'Đăng nhập SSH, console, web; tác vụ máy ảo', 'Ai bật SSH, tắt máy nào'],
      ['vobd.log', 'Bật tắt SSH và shell, khởi động lại', 'Mốc thay đổi cấu hình'],
      ['vmkernel.log', 'Cảnh báo chạy tệp không thuộc gói cài, IP kết nối tới', 'Có chạy tệp lạ không'],
      ['rhttpproxy.log, vmauthd.log', 'IP kết nối tới', 'Máy nguồn'],
    ], 'Nằm ở /var/log, /var/run/log hoặc /scratch/log. Nếu chưa cấu hình lưu bền thì mất khi khởi động lại.'),
    ol('Không khởi động lại. Ngắt mạng quản lý của máy, giữ nguồn.', 'Chạy vm-support, chép gói ra ngoài, tính mã băm.', 'Kiểm tra SSH, execInstalledOnly, tài khoản lạ, tệp trong /tmp.', 'Kiểm tra mọi ESXi khác dùng chung mật khẩu root và cả vCenter.', 'Dựng lại từ bộ cài, không "dọn" ESXi bị chiếm.'),
    note('tip', 'Làm ngay tuần này', 'Đẩy syslog của ESXi ra ngoài, bật lockdown mode, tắt SSH, đặt giao diện quản lý vào VLAN riêng, mỗi máy một mật khẩu root. Năm việc không tốn tiền.'),
    { t: 'answer30', text: 'Trên Linux tôi hỏi bốn câu: ai vào, chạy gì, tệp nào đổi, còn gì đang chạy. Tôi dùng ctime vì mtime dễ giả. Chỗ bám trụ gồm authorized_keys, cron, systemd, ld.so.preload, PAM. Với web shell, dấu hiệu mạnh nhất là tiến trình web sinh ra shell. Với ESXi, tôi lấy gói vm-support trước khi khởi động lại, đọc auth.log, shell.log, hostd.log, rồi dựng lại chứ không dọn.' },
  ]),

  lesson('m11-identity', 'Điều tra danh tính: token, MFA, OAuth, hộp thư', 'Vì sao đổi mật khẩu không đuổi được kẻ tấn công trên đám mây, và năm việc phải làm cùng lúc.', 18, [{ title: 'Token theft playbook', org: 'Microsoft', url: 'https://learn.microsoft.com/en-us/security/operations/token-theft-playbook' }], [
    p('Ngày càng nhiều vụ không có mã độc nào: kẻ tấn công đăng nhập. Bằng chứng nằm trong nhật ký danh tính, không nằm trên ổ đĩa.'),
    { t: 'figure', id: 'token-theft' },
    h('Đọc nhật ký đăng nhập'),
    tb(['Trường', 'Hỏi gì', 'Dấu hiệu'], [
      ['IP, ASN, vị trí', 'Có phải nơi người này hay ở không?', 'Nhà cung cấp máy chủ thuê, VPN công cộng'],
      ['Yêu cầu MFA', 'MFA được hỏi thật hay thỏa bởi token?', 'Ứng dụng nhạy cảm, IP mới, không hỏi MFA'],
      ['Mã phiên', 'Phiên này có ở IP khác không?', 'Một phiên, hai nơi: token bị lấy'],
      ['Ứng dụng, loại máy khách', 'Giao thức cũ hay hiện đại?', 'IMAP, POP, SMTP AUTH né MFA'],
      ['Mã thiết bị', 'Thiết bị có quản lý không?', 'Trống hoặc mới đăng ký'],
      ['Mã lỗi', 'Sai mật khẩu hay bị chặn ở MFA?', 'Dừng ở MFA nghĩa là mật khẩu đã đúng, tức đã lộ'],
    ]),
    code(`// KQL, Microsoft Sentinel: một phiên dùng ở từ hai IP trở lên trong một ngày
union SigninLogs, AADNonInteractiveUserSignInLogs
| where TimeGenerated > ago(1d) and ResultType == "0"
| summarize IPs = make_set(IPAddress, 10), N = dcount(IPAddress) by UserPrincipalName, SessionId
| where N >= 2 and isnotempty(SessionId)`, 'Người đi đường đổi từ wifi sang 4G cũng có hai IP. So thêm ASN và quốc gia. Tên cột có thể đổi theo phiên bản: kiểm tra lược đồ bảng trong hệ của bạn.'),
    h('Kẻ tấn công để lại gì'),
    tb(['Cửa quay lại', 'Xem bằng', 'Gỡ bằng'], [
      ['Phiên và refresh token còn sống', 'Nhật ký đăng nhập không tương tác', 'Thu hồi phiên: Revoke-MgUserSignInSession'],
      ['Phương thức MFA mới', 'Nhật ký "registered security info"; Get-MgUserAuthenticationMethod', 'Xóa phương thức lạ, đăng ký lại có giám sát'],
      ['Ứng dụng OAuth được đồng ý', 'Nhật ký "Consent to application"; Get-MgOauth2PermissionGrant', 'Gỡ quyền, vô hiệu ứng dụng toàn tổ chức'],
      ['Quy tắc hộp thư, chuyển tiếp, ủy quyền', 'New-InboxRule, Set-Mailbox; Get-InboxRule', 'Chụp lại rồi xóa'],
      ['Thiết bị đăng ký mới', 'Nhật ký đăng ký thiết bị', 'Vô hiệu thiết bị'],
      ['Khóa bí mật thêm vào ứng dụng, service principal', 'Nhật ký cập nhật ứng dụng', 'Xóa khóa, xem ứng dụng có quyền gì'],
    ]),
    code(`# Xuất trước khi sửa: đây là bằng chứng
Search-UnifiedAuditLog -StartDate 2026-12-01 -EndDate 2026-12-16 -UserIds lan.vo@congty.example -ResultSize 5000 |
  Export-Csv lanvo-ual.csv
Get-InboxRule -Mailbox lan.vo@congty.example | Format-List Name, Description, Enabled`),
    h('Năm việc, làm trong vòng mười phút'),
    ol('Khóa tài khoản.', 'Thu hồi mọi phiên.', 'Gỡ phương thức MFA, thiết bị và ứng dụng lạ.', 'Xóa quy tắc hộp thư và chuyển tiếp, sau khi đã xuất.', 'Đặt mật khẩu mới, trao trực tiếp hoặc qua điện thoại đã biết, rồi mở lại.'),
    note('warn', 'Thứ tự có nghĩa', 'Đổi mật khẩu trước mà chưa thu hồi phiên thì kẻ tấn công vẫn đọc thư, biết mình bị lộ, và có thể chuyển sang tài khoản khác.'),
    h('Mở rộng phạm vi'),
    ul('Ai khác nhận cùng email lừa đảo? Ai đã bấm? Ai đăng nhập từ cùng IP hoặc ASN?', 'Từ hộp thư này kẻ tấn công đã gửi cho ai, bên trong và bên ngoài?', 'Thư nào đã bị đọc (MailItemsAccessed), có dữ liệu cá nhân không?', 'Tài khoản này có quyền quản trị ứng dụng, VPN, hay kho mã nguồn không?'),
    h('Phòng trước'),
    ul('MFA chống lừa đảo (khóa FIDO2, passkey) cho quản trị, kế toán, mua hàng trước tiên.', 'Truy cập có điều kiện: yêu cầu thiết bị do công ty quản lý cho ứng dụng nhạy cảm.', 'Không cho người dùng tự đồng ý ứng dụng OAuth.', 'Tắt giao thức xác thực cũ.'),
    link('Tự giải vụ lừa đảo chuyển tiền', '/thuc-hanh/dieu-tra/bec'),
    { t: 'answer30', text: 'Trên đám mây, token sống độc lập với mật khẩu nên đổi mật khẩu không đủ. Tôi tìm phiên dùng ở hai IP, đăng nhập thỏa MFA bằng token, phương thức MFA mới, ứng dụng OAuth, quy tắc hộp thư. Ngăn chặn gồm năm việc gần như cùng lúc: khóa tài khoản, thu hồi phiên, gỡ MFA và ứng dụng lạ, xóa quy tắc sau khi xuất bằng chứng, đặt mật khẩu mới trao trực tiếp.' },
  ]),

  lesson('m11-infra', 'Điều tra hạ tầng: BMC, BMS, switch, tường lửa, VPN', 'Mũi nhọn của người xuất thân data center: lấy bằng chứng từ thiết bị không cài được EDR.', 20, [{ title: 'Redfish Specification', org: 'DMTF', url: 'https://www.dmtf.org/standards/redfish' }, { title: 'IOS XE Forensic Data Collection Procedures', org: 'Cisco', url: 'https://sec.cloudapps.cisco.com/security/center/resources/forensic_guides/iosxe_forensic_guide.html' }, { title: 'Modbus và ICSNPP cho Zeek', org: 'CISA', url: 'https://github.com/cisagov/icsnpp-modbus' }], [
    p('Kẻ tấn công thích thiết bị hạ tầng vì không ai nhìn: không EDR, ít nhật ký, ít được vá, quyền cao. Người NOC data center lại biết chúng rõ nhất.'),
    { t: 'figure', id: 'infra-evidence' },
    h('BMC (iDRAC, iLO, XCC, IPMI)'),
    code(`# Lấy nhật ký TRƯỚC khi nạp lại firmware hay đặt lại
curl -sk -u cert_ro https://10.99.12.7/redfish/v1/Managers
curl -sk -u cert_ro https://10.99.12.7/redfish/v1/Systems

ipmitool -I lanplus -H 10.99.12.7 -U cert_ro sel time get     # so với giờ chuẩn
ipmitool -I lanplus -H 10.99.12.7 -U cert_ro sel elist
ipmitool -I lanplus -H 10.99.12.7 -U cert_ro user list 1`, 'Đi theo liên kết LogServices trong kết quả Redfish; đường dẫn cụ thể khác nhau theo hãng. SEL là nhật ký phần cứng; nhật ký đăng nhập web thường nằm ở mục riêng của hãng.'),
    tb(['Tìm', 'Vì sao'], [
      ['Người dùng BMC không có trong danh sách', 'Cửa quay lại sống qua cả cài lại hệ điều hành'],
      ['Gắn virtual media, đổi thứ tự khởi động, bật lại nguồn', 'Khởi động từ ảnh đĩa ngoài: hệ điều hành mất tin cậy'],
      ['Nhật ký trống hoặc có mục "log cleared"', 'Bị xóa dấu'],
      ['Phiên bản firmware khác kho chuẩn', 'Nạp lại từ tệp của hãng, so mã băm'],
      ['Mở IPMI over LAN trong khi không dùng', 'Giao thức cũ, có điểm yếu về xác thực đã biết rộng rãi'],
    ]),
    h('BMS, PLC và giao thức công nghiệp'),
    ul('Modbus TCP (502) và BACnet/IP (UDP 47808) thường không xác thực: ai tới được là đọc ghi được. Bằng chứng nằm ở mạng, không ở thiết bị.', 'Lệnh ghi Modbus: mã hàm 5, 6, 15, 16. Danh sách máy được phép ghi chỉ nên có máy chủ BMS và máy kỹ thuật.', 'So giá trị đặt hiện tại với hồ sơ vận hành đã duyệt, cho mọi thiết bị, không chỉ cái đang báo lỗi.', 'Lấy bản sao chương trình PLC và so với bản lưu, do người của hãng làm.'),
    code(`# Zeek có gói ICSNPP: lệnh ghi không đến từ máy chủ BMS
zeek-cut ts id.orig_h id.resp_h func < modbus.log \\
  | grep WRITE | grep -v "10.98.0.10"`, 'Một dòng luật này, chạy liên tục, đáng giá hơn nhiều sản phẩm đắt tiền cho phòng máy.'),
    note('warn', 'Không quét mạng OT', 'Quét cổng kiểu thông thường có thể làm treo PLC đời cũ. Nghe thụ động qua TAP. Cần hỏi trực tiếp thiết bị thì có người của hãng và người đứng tại máy.'),
    h('Switch và router'),
    code(`show clock detail
show users
show logging
show archive log config all        ! ai gõ lệnh cấu hình nào
show running-config
show mac address-table
show ip arp
show version
verify /sha512 flash:<tên ảnh>     ! so với mã băm của hãng`, 'Ví dụ kiểu Cisco IOS. Chạy qua console khi nghi thiết bị bị chiếm. MAC và ARP hết hạn nhanh: lấy trước. Nhật ký lệnh cấu hình chỉ có nếu đã bật trong mục archive. Máy chạy kiểu install phải so với tệp .bin gốc, không so packages.conf.'),
    ul('So cấu hình đang chạy với bản lưu tự động (Oxidized, RANCID): tìm người dùng mới, đường hầm GRE, mirror port lạ, ACL bị nới.', 'Kiểm tra máy chủ TACACS+ hoặc RADIUS: ai đăng nhập, từ đâu.', 'Thiết bị hết hỗ trợ của hãng mà nghi bị chiếm: thay, không cố dọn.'),
    h('Tường lửa và cổng VPN ở biên'),
    ol('Giữ hiện trạng: xuất nhật ký, cấu hình, chụp snapshot nếu là máy ảo.', 'Chạy công cụ kiểm tra toàn vẹn của hãng nếu có. Kết quả sạch không loại trừ hoàn toàn.', 'Vá không đuổi được ai. Nếu có dấu hiệu, đưa về mặc định nhà máy, cài bản đã vá, nạp cấu hình đã rà từng dòng.', 'Đổi mọi bí mật thiết bị từng giữ: mật khẩu cục bộ, tài khoản LDAP, khóa SAML, chứng chỉ TLS, khóa VPN site-to-site.', 'Săn bên trong: từ IP của thiết bị đã đi tới đâu, từ ngày lỗ hổng bắt đầu bị khai thác, không phải từ ngày hãng công bố.'),
    h('Nguồn vật lý'),
    ul('Hệ thẻ cửa, camera, nhật ký khóa rack, cảm biến cửa. Xuất ngay vì camera ghi đè.', 'Cổng switch sáng lên lúc nào là cách biết ai cắm gì vào đâu.', 'Luôn lập bảng đối chiếu đồng hồ: các hệ vật lý hay lệch nhiều phút.'),
    link('Tự giải vụ BMC và CRAH', '/thuc-hanh/dieu-tra/bmc'),
    { t: 'answer30', text: 'Thiết bị hạ tầng không có EDR nên bằng chứng nằm ở nhật ký riêng của nó, ở mạng xung quanh và ở hệ vật lý. Với BMC tôi lấy nhật ký và danh sách người dùng trước khi nạp lại firmware, chú ý virtual media. Với BMS tôi nghe thụ động, tìm lệnh ghi Modbus không đến từ máy chủ BMS, so giá trị đặt với hồ sơ. Với VPN biên, vá chưa đủ: phải dựng lại và đổi mọi bí mật nó từng giữ.' },
  ]),
];
