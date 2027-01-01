/**
 * Dữ liệu cho hai mô phỏng của bài CCNA 2.0: thám tử DNS và phòng viết câu lệnh AI.
 * Tình huống và kết quả lệnh là dựng lại; địa chỉ thuộc dải dành cho tài liệu.
 */
export interface DnsQuery { id: string; cmd: string; out: string }
export interface DnsCase {
  id: string; title: string; ticket: string;
  /** Điều đúng lấy từ tài liệu, để người học có cái mà so. */
  known: string[];
  queries: DnsQuery[];
  options: string[]; answer: number;
  /** Các câu hỏi chứa bằng chứng quyết định. */
  evidence: string[];
  why: string; fix: string;
}

export const DNS_CASES: DnsCase[] = [
  {
    id: 'cname', title: 'www không vào được',
    ticket: 'Khách gõ www.example.vn thì báo không tìm thấy trang. Gõ example.vn thì vào bình thường.',
    known: ['Máy chủ web: 203.0.113.10', 'Tuần trước đội web đổi nhà cung cấp CDN'],
    queries: [
      { id: 'a', cmd: 'dig example.vn A', out: 'status: NOERROR\nexample.vn.       3600  IN  A      203.0.113.10' },
      { id: 'www', cmd: 'dig www.example.vn A', out: 'status: NXDOMAIN\nwww.example.vn.   3600  IN  CNAME  example.cdn-cu.example.' },
      { id: 'mx', cmd: 'dig example.vn MX', out: 'status: NOERROR\nexample.vn.       3600  IN  MX     10 mail.example.vn.' },
      { id: 'ns', cmd: 'dig example.vn NS', out: 'status: NOERROR\nexample.vn.       86400 IN  NS     ns1.example.vn.\nexample.vn.       86400 IN  NS     ns2.example.vn.' },
    ],
    options: ['Máy chủ web tắt', 'Máy chủ DNS của example.vn không trả lời', 'CNAME của www trỏ tới một tên không còn tồn tại', 'www thiếu bản ghi AAAA'], answer: 2, evidence: ['www'],
    why: 'www có bản ghi CNAME, nhưng tên đích ở CDN cũ đã bị xóa nên kết quả cuối là NXDOMAIN. Tên gốc dùng bản ghi A riêng nên không bị ảnh hưởng.',
    fix: 'Đổi CNAME sang tên đích của nhà cung cấp mới, rồi chờ hết TTL 3600 giây.',
  },
  {
    id: 'mx', title: 'Không nhận được thư',
    ticket: 'Từ sáng nay không ai trong công ty nhận được thư từ bên ngoài. Thư nội bộ vẫn chạy.',
    known: ['Máy chủ thư đang dùng: mail2.example.vn, 203.0.113.26', 'Máy chủ thư cũ 203.0.113.25 đã tắt tối qua'],
    queries: [
      { id: 'mx', cmd: 'dig example.vn MX', out: 'status: NOERROR\nexample.vn.       86400 IN  MX     10 mail.example.vn.' },
      { id: 'old', cmd: 'dig mail.example.vn A', out: 'status: NOERROR\nmail.example.vn.  86400 IN  A      203.0.113.25' },
      { id: 'new', cmd: 'dig mail2.example.vn A', out: 'status: NOERROR\nmail2.example.vn. 3600  IN  A      203.0.113.26' },
      { id: 'ptr', cmd: 'dig -x 203.0.113.26', out: 'status: NOERROR\n26.113.0.203.in-addr.arpa.  3600  IN  PTR  mail2.example.vn.' },
    ],
    options: ['MX vẫn trỏ tới máy chủ thư cũ', 'Thiếu bản ghi PTR cho máy chủ mới', 'Tên mail2 chưa có địa chỉ', 'Tên miền hết hạn'], answer: 0, evidence: ['mx', 'old'],
    why: 'Người gửi bên ngoài hỏi MX, nhận tên mail.example.vn, rồi kết nối tới 203.0.113.25 là máy đã tắt. Máy mới hoàn toàn đúng nhưng không ai được chỉ tới đó.',
    fix: 'Sửa MX sang mail2.example.vn. TTL là 86400 giây, nên có nơi tới một ngày vẫn gửi về máy cũ: bật lại máy cũ để nhận và chuyển tiếp trong lúc chờ. Lần sau hạ TTL trước khi chuyển.',
  },
  {
    id: 'ptr', title: 'Thư gửi đi bị từ chối',
    ticket: 'Nhận thư bình thường, nhưng thư gửi tới một đối tác bị trả lại với lý do "reverse DNS lookup failed".',
    known: ['Máy chủ gửi thư: mail.example.vn, 203.0.113.40', 'Dải 203.0.113.0/24 thuê của nhà mạng'],
    queries: [
      { id: 'a', cmd: 'dig mail.example.vn A', out: 'status: NOERROR\nmail.example.vn.  3600  IN  A      203.0.113.40' },
      { id: 'mx', cmd: 'dig example.vn MX', out: 'status: NOERROR\nexample.vn.       3600  IN  MX     10 mail.example.vn.' },
      { id: 'ns', cmd: 'dig example.vn NS', out: 'status: NOERROR\nexample.vn.       86400 IN  NS     ns1.example.vn.\nexample.vn.       86400 IN  NS     ns2.example.vn.' },
      { id: 'ptr', cmd: 'dig -x 203.0.113.40', out: 'status: NXDOMAIN\n(không có bản ghi cho 40.113.0.203.in-addr.arpa.)' },
    ],
    options: ['MX trỏ sai máy', 'Bản ghi A của mail sai', 'Đối tác đang mất mạng', 'IP gửi thư không có bản ghi PTR'], answer: 3, evidence: ['ptr'],
    why: 'Nhiều máy chủ thư tra ngược IP của bên gửi. IP không có tên thì bị coi là đáng ngờ và bị từ chối. MX chỉ dùng cho chiều nhận nên không liên quan.',
    fix: 'Vùng tra ngược thuộc về đơn vị quản lý dải IP, ở đây là nhà mạng. Mở yêu cầu để họ tạo PTR 203.0.113.40 trỏ về mail.example.vn.',
  },
  {
    id: 'aaaa', title: 'Chỉ một số máy vào chậm hoặc không được',
    ticket: 'Cổng khách hàng portal.example.vn: người dùng mạng có IPv6 kêu rất chậm hoặc lỗi. Người dùng mạng chỉ có IPv4 thì bình thường.',
    known: ['portal đang chạy ở 203.0.113.50 và 2001:db8:50::50', 'Máy chủ được dời sang mạng mới tháng trước'],
    queries: [
      { id: 'a', cmd: 'dig portal.example.vn A', out: 'status: NOERROR\nportal.example.vn. 300  IN  A      203.0.113.50' },
      { id: 'aaaa', cmd: 'dig portal.example.vn AAAA', out: 'status: NOERROR\nportal.example.vn. 300  IN  AAAA   2001:db8:9::50' },
      { id: 'ns', cmd: 'dig example.vn NS', out: 'status: NOERROR\nexample.vn.       86400 IN  NS     ns1.example.vn.\nexample.vn.       86400 IN  NS     ns2.example.vn.' },
      { id: 'cname', cmd: 'dig portal.example.vn CNAME', out: 'status: NOERROR\n(phần trả lời rỗng)' },
    ],
    options: ['Thiếu CNAME cho portal', 'AAAA còn trỏ tới địa chỉ IPv6 cũ', 'Bản ghi A sai', 'TTL quá ngắn'], answer: 1, evidence: ['aaaa'],
    why: 'Khi dời máy, người ta sửa A mà quên AAAA. Máy có IPv6 thường thử IPv6 trước, gặp địa chỉ chết rồi mới lùi về IPv4, nên lúc chậm lúc lỗi.',
    fix: 'Sửa AAAA thành 2001:db8:50::50. Thêm bước "kiểm tra cả A lẫn AAAA" vào danh sách dời máy chủ.',
  },
  {
    id: 'ns', title: 'Lúc được lúc không',
    ticket: 'app.example.vn vừa đổi IP hôm qua. Hôm nay khoảng một nửa số lần thử vẫn tới máy cũ, dù TTL chỉ có 300 giây.',
    known: ['IP mới của app: 203.0.113.80', 'IP cũ: 203.0.113.70, đã tắt', 'Hai máy chủ có thẩm quyền: ns1 là chính, ns2 là phụ'],
    queries: [
      { id: 'ns', cmd: 'dig example.vn NS', out: 'status: NOERROR\nexample.vn.       86400 IN  NS     ns1.example.vn.\nexample.vn.       86400 IN  NS     ns2.example.vn.' },
      { id: 'n1', cmd: 'dig @ns1.example.vn app.example.vn A', out: 'status: NOERROR\napp.example.vn.   300   IN  A      203.0.113.80' },
      { id: 'n2', cmd: 'dig @ns2.example.vn app.example.vn A', out: 'status: NOERROR\napp.example.vn.   300   IN  A      203.0.113.70' },
      { id: 'soa', cmd: 'dig @ns2.example.vn example.vn SOA +short', out: 'ns1.example.vn. admin.example.vn. 2026122801 7200 3600 1209600 300\n(trên ns1, số serial là 2026123101)' },
    ],
    options: ['Bộ nhớ đệm trên máy người dùng', 'Bản ghi A trên ns1 sai', 'ns2 chưa nhận bản vùng mới từ ns1', 'Thiếu bản ghi AAAA'], answer: 2, evidence: ['n1', 'n2'],
    why: 'Hai máy chủ có thẩm quyền trả lời khác nhau. Serial của ns2 cũ hơn, nghĩa là việc chép vùng (zone transfer) từ ns1 đã dừng. Người dùng hỏi trúng máy nào thì nhận IP của máy đó.',
    fix: 'Tìm vì sao zone transfer hỏng: tường lửa chặn TCP 53 giữa hai máy, hoặc ns1 không cho phép ns2. Chép xong thì hai serial phải bằng nhau.',
  },
  {
    id: 'notdns', title: 'Web nội bộ báo lỗi kết nối',
    ticket: 'hr.example.vn không mở được từ sáng. Người dùng nói "chắc DNS lại hỏng".',
    known: ['hr đang chạy ở 10.0.10.20, cổng 443'],
    queries: [
      { id: 'a', cmd: 'nslookup hr.example.vn 10.0.0.53', out: 'Server:   10.0.0.53\nName:     hr.example.vn\nAddress:  10.0.10.20' },
      { id: 'a2', cmd: 'nslookup hr.example.vn 10.0.0.54', out: 'Server:   10.0.0.54\nName:     hr.example.vn\nAddress:  10.0.10.20' },
      { id: 'ping', cmd: 'ping 10.0.10.20', out: 'Reply from 10.0.10.20: bytes=32 time<1ms TTL=63' },
      { id: 'tcp', cmd: 'Test-NetConnection 10.0.10.20 -Port 443', out: 'ComputerName     : 10.0.10.20\nRemotePort       : 443\nPingSucceeded    : True\nTcpTestSucceeded : False' },
    ],
    options: ['Không phải DNS: dịch vụ ở cổng 443 không trả lời', 'Bản ghi A trỏ sai máy', 'Một trong hai máy chủ DNS hỏng', 'Máy chủ hr mất mạng hoàn toàn'], answer: 0, evidence: ['a', 'tcp'],
    why: 'Cả hai máy chủ DNS trả đúng IP, máy chủ vẫn trả lời ping, nhưng không kết nối được cổng 443. Lỗi nằm ở dịch vụ web, hoặc ở tường lửa chặn cổng đó.',
    fix: 'Chuyển cho đội hệ thống kèm bằng chứng: tên phân giải đúng, ping được, TCP 443 không mở. Đừng đụng vào DNS.',
  },
];

/* ---------------- Viết câu lệnh cho AI ---------------- */
export type Sens = 'secret' | 'ask' | 'ok';
export interface LogPiece { id?: string; text: string; sens?: Sens; mask?: string; why?: string }

/** secret: phải che. ask: tùy quy định công ty. ok: nên giữ vì AI cần để phân tích. */
export const PROMPT_LOG: LogPiece[] = [
  { text: 'Router ' }, { id: 'model', text: 'ISR 4431, IOS XE 17.9', sens: 'ok', why: 'AI cần dòng máy và phiên bản để nêu đúng cú pháp.' },
  { text: '\nKhách: ' }, { id: 'cust', text: 'Ngân hàng Sao Mai', sens: 'secret', mask: 'KHACH_A', why: 'Tên khách hàng thường bị hợp đồng bảo mật ràng buộc.' },
  { text: '\n\nsnmp-server community ' }, { id: 'snmp', text: 'N0c-R3ad-7', sens: 'secret', mask: '<đã xóa>', why: 'Chuỗi community là mật khẩu để đọc thiết bị.' },
  { text: ' RO\nusername admin secret 9 ' }, { id: 'hash', text: '$9$k2Vd8xQ1', sens: 'secret', mask: '<đã xóa>', why: 'Mã băm có thể bị dò ngược. Coi như mật khẩu.' },
  { text: '\n\nneighbor ' }, { id: 'pub', text: '198.51.100.9', sens: 'secret', mask: 'IP_NHA_MANG', why: 'IP công cộng cho biết chính xác đường kết nối của khách.' },
  { text: ' timers ' }, { id: 'timer', text: '10 30', sens: 'ok', why: 'Keepalive và hold time là manh mối chính của lỗi này.' },
  { text: '\nneighbor ' }, { id: 'priv', text: '10.20.0.5', sens: 'ask', mask: 'IP_NOI_BO', why: 'IP riêng ít nhạy cảm hơn, nhưng vẫn lộ sơ đồ mạng. Làm theo quy định công ty.' },
  { text: ' remote-as 65010\n\n' }, { id: 'err', text: '%BGP-3-NOTIFICATION: sent to neighbor 4/0 (hold time expired)', sens: 'ok', why: 'Thông báo lỗi là thứ AI cần nhất.' },
];

export interface MaskGrade { missed: LogPiece[]; over: LogPiece[]; ask: LogPiece[]; ok: boolean }
export function gradeMask(masked: readonly string[]): MaskGrade {
  const set = new Set(masked);
  const pieces = PROMPT_LOG.filter((p) => p.id);
  const missed = pieces.filter((p) => p.sens === 'secret' && !set.has(p.id!));
  const over = pieces.filter((p) => p.sens === 'ok' && set.has(p.id!));
  const ask = pieces.filter((p) => p.sens === 'ask');
  return { missed, over, ask, ok: missed.length === 0 && over.length === 0 };
}

export const PROMPT_PARTS = ['Vai trò', 'Bối cảnh', 'Chỉ dẫn', 'Dạng đầu ra', 'Dữ liệu an toàn'] as const;
export interface PromptOption { text: string; has: boolean[]; good: boolean; why: string }
export const PROMPT_OPTIONS: PromptOption[] = [
  { text: 'BGP của tôi bị lỗi, sửa giúp.', has: [false, false, false, false, true], good: false,
    why: 'Không lộ gì, nhưng AI phải đoán hết: thiết bị nào, lỗi gì, muốn nhận lại cái gì. Câu trả lời sẽ chung chung.' },
  { text: 'Bạn là kỹ sư mạng giỏi nhất thế giới. Hãy viết ngay cấu hình để sửa lỗi BGP và giải thích thật chi tiết mọi khía cạnh của BGP.', has: [true, false, false, false, true], good: false,
    why: 'Có vai trò nhưng thiếu dữ kiện. Nó còn đòi cấu hình trước khi biết nguyên nhân, là cách nhanh nhất để nhận một lệnh sai mà trông hợp lý.' },
  { text: 'Bạn là kỹ sư mạng quen IOS XE. Router ISR 4431, bản 17.9. Phiên BGP với nhà mạng rớt ba lần trong một giờ, nhật ký ghi "hold time expired", timer 10 30. Nêu ba nguyên nhân có khả năng nhất, chỉ dùng lệnh show, chưa đề xuất cấu hình. Chỗ nào không chắc thì nói rõ. Trả về bảng: nguyên nhân, lệnh kiểm tra, kết quả nếu đúng.', has: [true, true, true, true, true], good: true,
    why: 'Đủ vai trò, bối cảnh, chỉ dẫn có giới hạn và dạng đầu ra dùng được ngay. Dữ liệu nhạy cảm đã bỏ.' },
  { text: 'Bạn là kỹ sư mạng. Đây là toàn bộ running-config của khách Ngân hàng Sao Mai, gồm cả khóa. Tìm lỗi BGP, trả về bảng nguyên nhân và lệnh kiểm tra.', has: [true, true, true, true, false], good: false,
    why: 'Cấu trúc câu lệnh tốt, nhưng đã gửi tên khách và khóa ra ngoài. Lỗi này nặng hơn mọi lỗi viết câu lệnh, và không thu hồi được.' },
];
