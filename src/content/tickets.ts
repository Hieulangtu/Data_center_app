// Hàng đợi ticket NOC mô phỏng. Mỗi "ca" có 6 ticket đến theo thời gian. Người học phân loại mức ưu tiên (P1-P4),
// chọn người nhận trước và việc đầu tiên. Mức ưu tiên suy ra từ ma trận tác động x mức khẩn của bài m4-incident
// (cùng ma trận với công cụ "Chọn mức ưu tiên sự cố" trong bài). Đáp án mang tính thực hành chung; quy trình và quyền hạn
// thật do nơi làm việc quy định.

export type Prio = 1 | 2 | 3 | 4;
/** Chỉ số 0 = Cao, 1 = Vừa, 2 = Thấp (cùng thứ tự với ma trận trong bài). */
export type Level3 = 0 | 1 | 2;

export const IMPACT_LABEL = ['Cao', 'Vừa', 'Thấp'] as const;
export const IMPACT_HINT = [
  'Nhiều khách hàng hoặc dịch vụ trọng yếu mất, hoặc nguy hiểm đến người',
  'Một khách hàng hoặc một hệ thống bị ảnh hưởng, hoặc mất cả một đường dự phòng chính',
  'Một thiết bị phụ, hoặc chưa có thiệt hại nào',
] as const;
export const URGENCY_LABEL = ['Cao', 'Vừa', 'Thấp'] as const;
export const URGENCY_HINT = [
  'Tình hình xấu đi từng phút, hoặc hết thời gian chịu đựng rất sớm',
  'Có thời gian vài giờ',
  'Có thể chờ đến giờ hành chính',
] as const;

/** Hàng = tác động, cột = mức khẩn. Giá trị 1 đến 4 là P1 đến P4. Phải trùng ma trận trong OpsWidgets. */
export const PRIORITY_MATRIX: readonly (readonly Prio[])[] = [
  [1, 2, 3],
  [2, 3, 4],
  [3, 4, 4],
];
export const priorityOf = (impact: Level3, urgency: Level3): Prio => PRIORITY_MATRIX[impact]![urgency]!;

export const PRIO_INFO: Record<Prio, { name: string; resp: string }> = {
  1: { name: 'P1 Nghiêm trọng', resp: 'Phản hồi trong vài phút, làm liên tục đến khi xong' },
  2: { name: 'P2 Cao', resp: 'Phản hồi trong khoảng 15 đến 30 phút' },
  3: { name: 'P3 Trung bình', resp: 'Xử lý trong ngày làm việc' },
  4: { name: 'P4 Thấp', resp: 'Xếp lịch, gom vào bảo trì' },
};

/** Hạn phản hồi dùng trong mô phỏng (phút kể từ lúc ticket đến). P3 và P4 không bị tính hạn trong một ca ngắn. */
export const RESPONSE_LIMIT: Record<Prio, number | null> = { 1: 10, 2: 20, 3: null, 4: null };
/** Mỗi ticket tốn bấy nhiêu phút mô phỏng để đọc, phân loại và chuyển đi. */
export const HANDLE_MINUTES = 5;

export type Owner = 'power' | 'cooling' | 'network' | 'datahall' | 'security' | 'fire' | 'shiftlead' | 'carrier' | 'service';
export const OWNERS: Record<Owner, { label: string; hint: string }> = {
  power: { label: 'Kỹ thuật điện trực', hint: 'UPS, ATS, máy phát, tủ điện, PDU' },
  cooling: { label: 'Kỹ thuật lạnh trực', hint: 'Chiller, bơm, tháp, CRAH, rò nước' },
  network: { label: 'Kỹ sư mạng trực', hint: 'Switch, uplink, BGP, cổng khách' },
  datahall: { label: 'Kỹ thuật phòng máy', hint: 'Rack, luồng khí cục bộ, smart hands' },
  security: { label: 'Bảo vệ tòa nhà', hint: 'Ra vào, camera, khu nhận hàng' },
  fire: { label: 'Quy trình báo cháy', hint: 'Số khẩn cấp, sơ tán, EOP cháy' },
  shiftlead: { label: 'Trưởng ca', hint: 'Quyết định, phê duyệt, điều phối' },
  carrier: { label: 'Nhà mạng', hint: 'Mở ticket và gọi hotline nhà mạng' },
  service: { label: 'Hỗ trợ khách hàng', hint: 'Service desk, tài khoản, portal' },
};

export type Verdict = 'best' | 'ok' | 'bad';
export interface TicketAction { text: string; verdict: Verdict; feedback: string }
export interface TicketLine { time: string; level: 'info' | 'warn' | 'crit'; text: string }
export type TicketSource = 'Giám sát (BMS)' | 'Khách hàng' | 'Bảo vệ' | 'Nhà thầu' | 'Nhà mạng';

export interface Ticket {
  id: string;
  /** Phút kể từ đầu ca */
  arrive: number;
  source: TicketSource;
  title: string;
  lines: TicketLine[];
  impact: Level3;
  urgency: Level3;
  /** Phải bằng priorityOf(impact, urgency); có test kiểm */
  priority: Prio;
  why: string;
  /** Khi nào mức ưu tiên đổi */
  note?: string;
  owner: Owner;
  alsoOk?: Owner[];
  ownerWhy: string;
  actions: TicketAction[];
}

export interface Shift {
  id: string;
  title: string;
  intro: string;
  /** Giờ bắt đầu ca, dạng HH:MM */
  start: string;
  tickets: Ticket[];
  takeaway: string;
}

const L = (time: string, level: TicketLine['level'], text: string): TicketLine => ({ time, level, text });
const act = (verdict: Verdict, text: string, feedback: string): TicketAction => ({ verdict, text, feedback });

export const SHIFTS: Shift[] = [
  /* ------------------------------------------------------------------ */
  {
    id: 'ca-dem',
    title: 'Ca đêm: vài việc nhỏ và một việc không nhỏ',
    intro: 'Bạn trực một mình đến sáng. Hàng đợi có mấy việc lặt vặt, và sẽ có việc đến giữa chừng khi bạn đang bận. Nhìn lại hàng đợi sau mỗi ticket.',
    start: '02:00',
    takeaway: 'Việc đến giữa chừng có thể quan trọng hơn việc bạn đang cầm. Sau mỗi ticket hãy nhìn lại hàng đợi. Báo cháy chạy theo quy trình riêng, không theo hàng đợi. Mất một đường trong hệ hai nguồn là P2 dù dịch vụ chưa mất. Cửa khu rack bị giữ mở là sự cố an ninh đang diễn ra, không phải việc để sáng mai.',
    tickets: [
      {
        id: 'INC-3101', arrive: 0, source: 'Giám sát (BMS)', title: 'Leaf-07 cổng 23: lỗi CRC tăng',
        lines: [
          L('02:00', 'warn', 'leaf-07 Eth1/23 (khách E): 1.840 khung lỗi CRC trong 15 phút'),
          L('02:00', 'info', 'Cổng vẫn up, 10G, không flap'),
          L('02:00', 'info', 'Không có cảnh báo khác trên leaf-07; uplink bình thường'),
        ],
        impact: 2, urgency: 2, priority: 4,
        why: 'Một cổng của một khách, vẫn up, chưa thấy mất gói đáng kể. Tác động thấp, có thể chờ đến giờ hành chính.',
        note: 'Lên P3 nếu khách báo chậm hoặc lỗi tăng nhanh. Lên P2 nếu là cổng uplink.',
        owner: 'network', ownerWhy: 'Đội mạng kiểm tra cáp, module quang và cổng đối diện, có thể xếp lịch ban ngày.',
        actions: [
          act('best', 'Mở ticket P4, đính kèm số CRC và giờ lần đầu thấy lỗi, xếp cho đội mạng xử lý trong giờ hành chính.', 'Đúng: ghi nhận đủ dữ liệu cho người xử lý mà không đánh thức ai khi chưa cần.'),
          act('ok', 'Nhắn khách E báo có lỗi trên cổng và hỏi họ có thấy chậm không.', 'Chủ động là tốt, nhưng khi chưa có ảnh hưởng thì tin nhắn chỉ gây lo. Nên có ticket và dữ liệu trước.'),
          act('bad', 'Gọi kỹ sư mạng trực dậy ngay lúc 2 giờ sáng.', 'Quá mức cho một cổng chưa mất dịch vụ. Gọi sai mức làm mệt đội và làm giảm sức nặng của các cuộc gọi sau.'),
          act('bad', 'Tắt cổng để chặn lỗi lan.', 'Tắt cổng của khách khi họ vẫn chạy là tự gây mất dịch vụ. Mọi thay đổi trên cổng cần MOP và phê duyệt.'),
        ],
      },
      {
        id: 'INC-3102', arrive: 0, source: 'Khách hàng', title: 'Khách A: rack R12 nóng nhẹ',
        lines: [
          L('02:00', 'info', 'Email khách A: cảm biến của họ ở R12 báo 29 °C'),
          L('02:00', 'warn', 'BMS R12 mặt trước: tầng trên 29,1 °C, tầng dưới 24,0 °C'),
          L('02:00', 'info', 'BMS R10, R11, R13: 23 đến 24 °C'),
          L('02:00', 'info', 'Nhật ký thay đổi: hôm qua khách A lắp thêm 3 máy chủ vào R12'),
          L('02:00', 'info', 'Nước lạnh cấp 7,1 °C, tất cả CRAH đang chạy'),
        ],
        impact: 1, urgency: 1, priority: 3,
        why: 'Một rack của một khách, thiết bị còn chạy, các rack kề đều mát và vừa có thay đổi tại R12. Nghiêng về luồng khí cục bộ; còn vài giờ để xử lý.',
        note: 'Lên P2 nếu nhiệt độ tiếp tục tăng hoặc lan sang rack khác.',
        owner: 'datahall', ownerWhy: 'Một rack nóng trong khi các rack khác bình thường là luồng khí cục bộ (tấm che trống, ô sàn), thuộc kỹ thuật phòng máy.',
        actions: [
          act('best', 'Mở ticket P3, so R12 với các rack kề, ghi lại thay đổi hôm qua, nhờ kỹ thuật phòng máy kiểm tra tấm che trống và ô sàn tại R12, theo dõi xu hướng.', 'Đúng: đi từ gần phòng máy ra xa, tìm nguyên nhân cục bộ trước.'),
          act('ok', 'Báo kỹ thuật lạnh kiểm tra chiller vì nhiệt độ cao.', 'Chiller và nước cấp bình thường, các rack kề mát. Nguyên nhân gần như chắc chắn ở cục bộ, gọi sai đội mất thời gian.'),
          act('bad', 'Yêu cầu khách A tắt bớt máy chủ ngay.', 'Quyết định giảm tải thuộc người có thẩm quyền, và 29 °C chưa phải mức nguy hiểm. Không tự yêu cầu tắt máy chủ khách.'),
          act('bad', 'Hạ nhiệt độ đặt của CRAH xuống thấp để làm lạnh cả phòng.', 'Làm lạnh cả phòng tốn điện mà không sửa được luồng khí cục bộ. Thay đổi điều khiển phải qua quy trình.'),
        ],
      },
      {
        id: 'INC-3103', arrive: 0, source: 'Nhà thầu', title: 'Nhà thầu HVAC đến sớm xin vào phòng máy',
        lines: [
          L('02:00', 'info', 'Nhà thầu HVAC-Việt gọi từ cổng bảo vệ: đến bảo trì CRAH-02, xin vào ngay'),
          L('02:00', 'info', 'MOP-0412 đã duyệt: bảo trì CRAH-02, cửa sổ 03:00 đến 05:00'),
          L('02:00', 'info', 'Danh sách nhà thầu có tên 2 người, hiện đến đủ 2 người'),
          L('02:00', 'info', 'Người duyệt MOP là trưởng ca'),
        ],
        impact: 2, urgency: 2, priority: 4,
        why: 'Không có sự cố nào. Đây là yêu cầu vào sớm hơn cửa sổ đã duyệt, không ảnh hưởng dịch vụ.',
        owner: 'shiftlead', alsoOk: ['security'], ownerWhy: 'Vào ngoài cửa sổ MOP cần người có thẩm quyền đồng ý, không phải NOC tự quyết. Bảo vệ lo phần đón và đi cùng.',
        actions: [
          act('best', 'Mở ticket P4, đối chiếu MOP-0412 (cửa sổ 03:00 đến 05:00), hỏi trưởng ca có cho vào sớm không. Trong lúc chờ, nhà thầu ở khu chờ; vào khi được duyệt và có người đi cùng.', 'Đúng: MOP có cửa sổ thời gian, người duyệt quyết định, và nhà thầu luôn có người đi cùng.'),
          act('ok', 'Từ chối và bảo họ quay lại lúc 03:00.', 'An toàn nhưng cứng nhắc. Nên hỏi trưởng ca xem có thể duyệt vào sớm không.'),
          act('bad', 'Cho vào luôn vì MOP đã được duyệt.', 'MOP duyệt cho cửa sổ 03:00 đến 05:00. Ngoài cửa sổ thì chưa có phép.'),
          act('bad', 'Gọi kỹ thuật lạnh dậy hỏi có cho vào không.', 'Người quyết định là người duyệt MOP, không phải kỹ thuật lạnh, và đây chưa phải sự cố.'),
        ],
      },
      {
        id: 'INC-3104', arrive: 5, source: 'Giám sát (BMS)', title: 'Báo cháy: đầu báo khói hành lang tầng 1',
        lines: [
          L('02:05:12', 'crit', 'Hệ thống báo cháy: đầu báo khói Z1-C2 (hành lang tầng 1) kích hoạt'),
          L('02:05:14', 'warn', 'Chuông báo cháy khu hành lang tầng 1 đang kêu'),
          L('02:05:20', 'info', 'Phòng máy chủ: VESDA bình thường, chưa có đầu báo nào khác'),
          L('02:05:25', 'info', 'Camera hành lang: chưa thấy khói rõ, có người đi lại'),
        ],
        impact: 0, urgency: 0, priority: 1,
        why: 'Báo cháy kích hoạt: nguy hiểm đến người nên tác động cao, và tình hình có thể xấu nhanh. P1 và chạy quy trình cháy, không theo hàng đợi thường.',
        note: 'Hạ bậc chỉ sau khi người có thẩm quyền xác nhận báo nhầm.',
        owner: 'fire', alsoOk: ['security', 'shiftlead'], ownerWhy: 'Báo cháy chạy theo quy trình riêng (EOP cháy, số khẩn cấp), song song báo trưởng ca và bảo vệ.',
        actions: [
          act('best', 'Chạy quy trình báo cháy: xác minh nhanh bằng camera và bảo vệ, gọi số khẩn cấp và sơ tán theo EOP nếu xác nhận, báo trưởng ca. Không bấm EPO.', 'Đúng: an toàn người trước, xác minh song song, không cắt điện cả phòng khi chưa có lý do.'),
          act('ok', 'Gọi bảo vệ ra xem rồi mới quyết định báo ai.', 'Gọi bảo vệ là đúng hướng, nhưng quy trình cháy có thời gian ngắn: báo trưởng ca và chuẩn bị sơ tán song song, đừng chờ.'),
          act('bad', 'Bấm EPO để chắc chắn.', 'EPO cắt điện cả phòng máy và gây mất dịch vụ lớn. Chỉ dùng khi có nguy hiểm tính mạng hoặc cháy lan, theo quy trình.'),
          act('bad', 'Tắt chuông, ghi ticket P3 vì phòng máy chủ vẫn bình thường.', 'Báo cháy phải được xác minh, không bỏ qua chỉ vì phòng máy chưa có tín hiệu. Hành lang vẫn có người.'),
        ],
      },
      {
        id: 'INC-3105', arrive: 8, source: 'Giám sát (BMS)', title: 'RPP-2B mất điện đầu vào, 6 rack mất nguồn B',
        lines: [
          L('02:08', 'crit', 'RPP-2B: mất điện đầu vào; 6 rack hàng R2 mất nguồn B'),
          L('02:08', 'warn', 'Nguồn A của 6 rack đó: bình thường, tải tăng gần gấp đôi'),
          L('02:08', 'info', 'UPS-B không cảnh báo; ATS và lưới bình thường'),
          L('02:08', 'info', 'Cả 6 rack có thiết bị hai nguồn; chưa có dịch vụ nào mất'),
        ],
        impact: 1, urgency: 0, priority: 2,
        why: 'Chưa mất dịch vụ, nhưng 6 rack chỉ còn một đường. Nếu nguồn A hỏng hoặc quá tải thì mất cả 6 rack. Đó là mất cả một đường dự phòng, khẩn vì phải khôi phục nhanh.',
        note: 'Hạ P3 khi nguồn B khôi phục. Lên P1 nếu nguồn A cũng có cảnh báo.',
        owner: 'power', alsoOk: ['shiftlead'], ownerWhy: 'Tủ RPP và đường cấp điện thuộc kỹ thuật điện; trưởng ca cần biết là đang mất dự phòng.',
        actions: [
          act('best', 'Báo ngay kỹ thuật điện trực: RPP-2B mất đầu vào, 6 rack chạy một nguồn A. Kiểm tra tải nguồn A còn dưới ngưỡng cầu dao, báo trưởng ca đang mất dự phòng, theo dõi sát nguồn A.', 'Đúng: người sửa được gọi, tình trạng một đường được theo dõi, người điều phối biết.'),
          act('ok', 'Báo khách của 6 rack ngay rằng họ đã mất dự phòng nguồn, chưa gọi kỹ thuật điện.', 'Thông báo khách cần làm, nhưng người sửa phải được gọi trước.'),
          act('bad', 'Đóng ticket vì tất cả rack vẫn đang chạy.', 'Rack còn sống nhưng chỉ còn một đường: rủi ro tăng đột ngột. Dịch vụ chưa mất không có nghĩa là an toàn.'),
          act('bad', 'Ra tủ RPP-2B đóng lại cầu dao.', 'Đóng lại khi chưa biết nguyên nhân có thể gây hồ quang hoặc ngắn mạch. Chỉ người có phép, theo quy trình.'),
        ],
      },
      {
        id: 'INC-3106', arrive: 10, source: 'Giám sát (BMS)', title: 'Cửa khu rack C bị giữ mở hơn 6 phút',
        lines: [
          L('02:10', 'warn', 'Cửa khu rack C: mở quá 6 phút (door held open)'),
          L('02:10', 'info', 'Lần quẹt thẻ gần nhất: thẻ KH-B-017 (khách B) lúc 02:03, vào 1 người'),
          L('02:10', 'info', 'Camera cửa C: một người đứng gần cửa, tay giữ cửa, chưa thấy ai khác'),
          L('02:10', 'info', 'Không có thiết bị nào trong khu C báo lỗi'),
        ],
        impact: 2, urgency: 0, priority: 3,
        why: 'Chưa có mất mát hay thiết bị bị ảnh hưởng nên tác động thấp. Nhưng cửa khu rack bị giữ mở là lỗ hổng an ninh đang diễn ra, mức khẩn cao. Đó là lý do P3 mà không phải P4.',
        note: 'Lên P2 nếu có người lạ trong khu rack hoặc có thiết bị bị lấy.',
        owner: 'security', alsoOk: ['shiftlead'], ownerWhy: 'Bảo vệ tòa nhà ra kiểm tra tại chỗ; trưởng ca cần biết nếu có dấu hiệu vi phạm.',
        actions: [
          act('best', 'Xem camera xác nhận, gọi bảo vệ ra kiểm tra tại chỗ và nhắc đóng cửa, ghi nhật ký ra vào, đối chiếu người này với thẻ KH-B-017.', 'Đúng: xác nhận bằng camera rồi cử người ra xem, ghi nhận để có bằng chứng.'),
          act('ok', 'Gọi trưởng ca báo sự cố an ninh mức P1.', 'Quá mức: trưởng ca nên được biết, nhưng chưa có dấu hiệu xâm nhập nên chưa phải P1.'),
          act('bad', 'Ghi ticket P4 để sáng mai xem.', 'Cửa mở đang diễn ra, cần người ra xem ngay. Để đến sáng là bỏ lỗ hổng mở suốt đêm.'),
          act('bad', 'Khóa cửa từ xa để nhốt người đó lại.', 'Khóa từ xa khi chưa biết trong khu có ai có thể gây nguy hiểm và vi phạm quy trình thoát hiểm.'),
        ],
      },
    ],
  },
  /* ------------------------------------------------------------------ */
  {
    id: 'ca-sang',
    title: 'Ca sáng thứ Bảy: nhiều việc, một việc khẩn đến muộn',
    intro: 'Cuối tuần ít người, mọi thứ đều phải qua bạn. Hàng đợi bắt đầu với vài việc, rồi một việc khẩn đến khi bạn đang xử lý việc khác.',
    start: '07:00',
    takeaway: 'Khách báo mất dịch vụ là P2 dù chỉ một rack. Việc P1 đến sau vẫn phải được xếp lên trước, kể cả khi bạn đang cầm việc khác. Rò nước gần tủ điện: không đến gần. Thông báo bảo trì của nhà mạng hay giao hàng thì cần ghi nhận, không cần đánh thức ai.',
    tickets: [
      {
        id: 'INC-3201', arrive: 0, source: 'Nhà mạng', title: 'Nhà mạng thông báo bảo trì tuyến quang tối nay',
        lines: [
          L('07:00', 'info', 'Email ISP-X: bảo trì tuyến quang chiều 2 lúc 23:00 tối nay'),
          L('07:00', 'info', 'Dự kiến gián đoạn tối đa 30 phút, chiều 1 giữ nguyên'),
          L('07:00', 'info', 'Phiên BGP chiều 1 và chiều 2: cả hai đang Established'),
        ],
        impact: 2, urgency: 2, priority: 4,
        why: 'Bảo trì có kế hoạch, còn đường dự phòng, và sự kiện còn khoảng 16 giờ nữa.',
        owner: 'network', alsoOk: ['shiftlead'], ownerWhy: 'Đội mạng cần biết để xác nhận chiều 1 sẵn sàng trong cửa sổ bảo trì.',
        actions: [
          act('best', 'Ghi vào lịch thay đổi và bàn giao ca, báo kỹ sư mạng và trưởng ca để xác nhận chiều 1 sẵn sàng. Không cần hành động gấp.', 'Đúng: ghi nhận, chuyển đúng người, giữ trong lịch.'),
          act('ok', 'Gửi thông báo cho toàn bộ khách hàng ngay.', 'Thông báo khách phải do người được ủy quyền, đúng thời điểm và nội dung. Gửi rộng và sớm khi chưa cần là không hợp lý.'),
          act('bad', 'Yêu cầu nhà mạng hủy bảo trì.', 'NOC không tự quyết việc này. Bảo trì nhà mạng cần được kỹ sư mạng và quản lý đánh giá.'),
          act('bad', 'Bỏ qua vì còn lâu mới đến giờ.', 'Bảo trì nhà mạng ảnh hưởng đường vào ra. Phải ghi nhận và chuyển cho đội mạng chuẩn bị.'),
        ],
      },
      {
        id: 'INC-3202', arrive: 0, source: 'Giám sát (BMS)', title: 'PDU-R07-B: dòng 91% định mức cầu dao',
        lines: [
          L('07:00', 'warn', 'PDU-R07-B: 14,6 A trên cầu dao 16 A (91%)'),
          L('07:00', 'info', 'PDU-R07-A: 7,0 A'),
          L('07:00', 'info', 'Dòng B ổn định 30 phút qua, không tăng'),
          L('07:00', 'info', 'Rack R07 có hai nguồn; cả hai PDU hoạt động bình thường'),
        ],
        impact: 1, urgency: 1, priority: 3,
        why: 'Một rack, chưa vượt định mức nhưng quá ngưỡng thông lệ 80%, và A với B mất cân bằng: nếu B nhảy thì A phải gánh toàn bộ và cũng quá tải. Còn vài giờ để cân lại.',
        note: 'Lên P2 nếu dòng B tiến sát 16 A.',
        owner: 'power', ownerWhy: 'Cân tải giữa hai nguồn là việc của kỹ thuật điện, trong cửa sổ được duyệt.',
        actions: [
          act('best', 'Mở ticket P3 ghi dòng A và B cùng xu hướng, báo kỹ thuật điện và khách chủ rack đề xuất cân tải trong cửa sổ được duyệt, theo dõi dòng B.', 'Đúng: ghi số liệu, đưa đến người có quyền, có kế hoạch cân tải thay vì thao tác nóng.'),
          act('ok', 'Chỉ ghi ticket, để thứ Hai xem.', 'Quá chậm. Chưa cần gọi khẩn, nhưng kỹ thuật điện cần biết trong ngày để lên lịch.'),
          act('bad', 'Nhờ smart hands rút bớt dây nguồn khỏi PDU-B ngay.', 'Dồn tải sang A sẽ thành 21,6 A trên cầu dao 16 A, làm cả hai phía quá tải. Rút cắm nóng không có MOP là nguy hiểm.'),
          act('bad', 'Tắt các thiết bị không quan trọng trên rack để giảm dòng.', 'Thiết bị là của khách; NOC không tự tắt. Và việc phân biệt thiết bị quan trọng hay không không phải của NOC.'),
        ],
      },
      {
        id: 'INC-3203', arrive: 0, source: 'Khách hàng', title: 'Khách B: 6 máy chủ ở R20 mất mạng',
        lines: [
          L('07:00', 'info', 'Khách B gọi: 6 máy chủ ở R20 không ping được từ 06:58, đèn nguồn vẫn sáng'),
          L('07:00', 'warn', 'leaf-12: 6 cổng nối R20 cùng chuyển down lúc 06:58'),
          L('07:00', 'info', 'Các cổng khác của leaf-12 và hai uplink lên spine: up'),
          L('07:00', 'info', 'Nguồn rack R20 bình thường; lịch hôm nay không có thay đổi nào'),
        ],
        impact: 1, urgency: 0, priority: 2,
        why: 'Một khách đang mất dịch vụ hoàn toàn và không có thay đổi theo lịch. Tác động vừa (một khách), mức khẩn cao (đang mất ngay lúc này).',
        note: 'Lên P1 nếu nhiều khách cùng mất.',
        owner: 'network', ownerWhy: 'Dữ liệu cho thấy 6 cổng leaf-12 down cùng lúc: phía hạ tầng mạng, thuộc kỹ sư mạng.',
        actions: [
          act('best', 'Xác nhận bằng giám sát (6 cổng leaf-12 down từ 06:58, không có thay đổi theo lịch), mở ticket P2, gọi kỹ sư mạng trực kèm dữ liệu, trả lời khách đã nhận, có mã ticket và sẽ cập nhật.', 'Đúng: xác minh bằng dữ liệu, gọi đúng người kèm đủ thông tin, giữ liên lạc với khách.'),
          act('ok', 'Báo khách "đang xử lý" và mở ticket P2, chưa gọi kỹ sư mạng.', 'Phản hồi khách tốt nhưng chưa ai sửa. P2 cần chuyển bậc ngay.'),
          act('bad', 'Bảo khách tự kiểm tra máy chủ rồi gọi lại.', 'Giám sát cho thấy sự cố ở hạ tầng (6 cổng cùng down), không đẩy việc ngược cho khách.'),
          act('bad', 'Vào cấu hình leaf-12 để bật lại các cổng.', 'Thay đổi cấu hình ngoài quyền và ngoài MOP, có thể làm hỏng thêm.'),
        ],
      },
      {
        id: 'INC-3204', arrive: 3, source: 'Giám sát (BMS)', title: 'Rò nước dưới sàn nâng zone 3C gần RPP-3',
        lines: [
          L('07:03', 'crit', 'Cảm biến rò nước zone 3C (dưới sàn nâng): ướt'),
          L('07:03', 'info', 'CRAH-03 đang chạy bình thường, chưa có cảnh báo nhiệt độ'),
          L('07:03', 'warn', 'Cảm biến cách tủ RPP-3 khoảng 3 m'),
          L('07:03', 'info', 'Chưa biết nguồn rò: ống nước lạnh hay khay xả CRAH'),
        ],
        impact: 0, urgency: 1, priority: 2,
        why: 'Nước gần tủ điện có thể gây chập và nguy hiểm đến người, nhiều rack có thể bị ảnh hưởng nên tác động cao. Chưa xấu đi từng phút nên mức khẩn vừa.',
        note: 'Lên P1 nếu nước lan đến RPP-3 hoặc nhiệt độ bắt đầu tăng.',
        owner: 'cooling', alsoOk: ['power', 'shiftlead'], ownerWhy: 'Cô lập nguồn rò là việc của kỹ thuật lạnh; kỹ thuật điện cần biết vì RPP-3 ở gần.',
        actions: [
          act('best', 'Không đến gần vũng nước. Xem camera và vị trí cảm biến, gọi kỹ thuật lạnh trực cô lập nguồn rò, báo trưởng ca và kỹ thuật điện về RPP-3 ở gần, theo dõi các cảm biến lân cận.', 'Đúng: an toàn trước, gọi đúng người, và nghĩ đến điện ở gần.'),
          act('ok', 'Ghi ticket P3 và theo dõi cảm biến.', 'Quá nhẹ: rò gần tủ điện cần người đến ngay.'),
          act('bad', 'Vào lau nước và tìm chỗ rò.', 'Nước gần sàn có dây điện rất nguy hiểm. Dừng lại, báo, để người có phép cô lập điện và nước.'),
          act('bad', 'Đóng van tổng nước lạnh.', 'Đóng van lớn khi chưa hiểu hậu quả có thể cắt lạnh cả phòng. Chỉ người có phép làm.'),
        ],
      },
      {
        id: 'INC-3205', arrive: 6, source: 'Bảo vệ', title: 'Xe giao 4 thùng thiết bị cho khách C, chưa đăng ký',
        lines: [
          L('07:06', 'info', 'Bảo vệ: xe giao hàng ở cổng, 4 thùng thiết bị gửi cho khách C'),
          L('07:06', 'info', 'Người giao có phiếu giao hàng ghi tên khách C'),
          L('07:06', 'info', 'Lịch: không có đăng ký nhận hàng của khách C hôm nay'),
          L('07:06', 'info', 'Khu nhận hàng có người trực'),
        ],
        impact: 2, urgency: 2, priority: 4,
        why: 'Không phải sự cố: là yêu cầu nhận hàng chưa đăng ký. Không ảnh hưởng dịch vụ.',
        owner: 'security', ownerWhy: 'Bảo vệ lo kiểm soát cổng và khu nhận hàng; NOC xác minh với khách.',
        actions: [
          act('best', 'Xác minh với khách C qua liên hệ đã đăng ký trong hợp đồng. Nếu xác nhận thì nhận vào khu nhận hàng, ghi nhận và dán nhãn; chưa đưa vào phòng máy khi chưa có phiếu công việc.', 'Đúng: xác minh đúng kênh, nhận có kiểm soát, giữ hàng ngoài phòng máy cho đến khi có phiếu.'),
          act('ok', 'Từ chối nhận hàng vì chưa đăng ký.', 'An toàn nhưng cứng nhắc. Nên xác minh với khách trước khi từ chối.'),
          act('bad', 'Cho xe vào thẳng phòng máy cho khách đỡ chờ.', 'Hàng chưa xác minh không vào phòng máy. Cần phiếu công việc và người đi cùng.'),
          act('bad', 'Nhận hàng và để ngoài hành lang chờ khách đến.', 'Hàng không được để không giám sát. Phải vào khu nhận hàng có kiểm soát.'),
        ],
      },
      {
        id: 'INC-3206', arrive: 8, source: 'Giám sát (BMS)', title: 'Mất lưới, máy phát không khởi động',
        lines: [
          L('07:08:03', 'crit', 'Mất nguồn lưới tại MSB-1'),
          L('07:08:04', 'warn', 'UPS-A, UPS-B: chuyển sang ắc quy, còn khoảng 12 phút'),
          L('07:08:06', 'crit', 'ATS-1: đã gửi lệnh khởi động máy phát'),
          L('07:08:25', 'crit', 'GEN-1: lỗi khởi động (starter fail), không chạy'),
        ],
        impact: 0, urgency: 0, priority: 1,
        why: 'Toàn bộ tải sẽ mất khi ắc quy cạn, mỗi phút làm tình hình xấu đi và không còn nguồn dài hạn. Tác động cao, mức khẩn cao.',
        owner: 'power', alsoOk: ['shiftlead'], ownerWhy: 'Máy phát và chuyển nguồn thuộc kỹ thuật điện; trưởng ca điều phối song song.',
        actions: [
          act('best', 'Gọi ngay kỹ thuật điện trực và trưởng ca. Nói rõ: mất lưới, máy phát không khởi động, UPS còn khoảng 12 phút. Ghi giờ và bắt đầu đếm ngược.', 'Đúng: thông tin đủ ngắn và đủ để người nhận hành động ngay; có đồng hồ đếm ngược.'),
          act('ok', 'Gọi trưởng ca nói "mất điện", chưa gọi kỹ thuật điện.', 'Leo thang là đúng hướng nhưng thiếu thông tin và thiếu người sửa.'),
          act('bad', 'Tự ra phòng máy phát thử khởi động tay.', 'Thao tác máy phát chỉ do người được ủy quyền theo quy trình. Mất thời gian quý và có rủi ro an toàn.'),
          act('bad', 'Mở ticket P2 và chờ xem lưới có tự về không.', 'Chờ không phải kế hoạch. Ắc quy đang đếm ngược, phải leo thang ngay.'),
        ],
      },
    ],
  },
  /* ------------------------------------------------------------------ */
  {
    id: 'ca-chieu',
    title: 'Ca chiều nóng: nhiều thứ đang ổn nhưng đã mất dự phòng',
    intro: 'Chiều nóng, tải cao. Nhiều cảnh báo cho thấy hệ thống "vẫn chạy" dù đã mất dự phòng. Hãy phân biệt việc cần hành động với việc chỉ cần ghi nhận.',
    start: '14:00',
    takeaway: 'Hệ thống vẫn ổn không có nghĩa là an toàn: mất dự phòng bơm, UPS vào bypass, mất một đường ISP đều cần xử lý ngay. Chỉ số cần nhìn là khí vào máy chủ chứ không phải nhiệt độ hành lang nóng. Khi nhiều ticket cạnh tranh, P1 đi trước, rồi P2.',
    tickets: [
      {
        id: 'INC-3301', arrive: 0, source: 'Giám sát (BMS)', title: 'CHWP-1 lỗi biến tần, CHWP-2 đã tự chạy',
        lines: [
          L('14:00', 'warn', 'CHWP-1: biến tần báo lỗi, bơm dừng'),
          L('14:00', 'info', 'CHWP-2 (dự phòng): đã tự khởi động, lưu lượng và áp suất bình thường'),
          L('14:00', 'info', 'Nước lạnh cấp 7,1 °C; khí vào máy chủ 23 đến 24 °C'),
          L('14:00', 'info', 'Chiller-1 và Chiller-2 đang chạy; Chiller-3 dự phòng'),
        ],
        impact: 1, urgency: 1, priority: 3,
        why: 'Bơm dự phòng đã tự chạy và nhiệt độ ổn, giống trường hợp một chiller dừng nhưng còn máy dự phòng đủ tải: P3. Còn vài giờ để sửa.',
        note: 'Lên P2 nếu nhiệt độ nước cấp tăng hoặc CHWP-2 cũng báo lỗi (hết dự phòng bơm).',
        owner: 'cooling', ownerWhy: 'Biến tần và bơm nước lạnh thuộc kỹ thuật lạnh.',
        actions: [
          act('best', 'Xác nhận CHWP-2 chạy ổn (áp suất, lưu lượng), theo dõi nhiệt độ nước cấp, mở ticket P3 và báo kỹ thuật lạnh xử lý biến tần trong ngày. Ghi vào bàn giao: đang chạy mà không còn dự phòng bơm.', 'Đúng: xác minh dự phòng thật sự chạy, ghi rõ đang mất dự phòng, chuyển đúng người.'),
          act('ok', 'Gọi kỹ thuật lạnh khẩn như sự cố P1.', 'Quá mức khi bơm dự phòng đã gánh tải và nhiệt độ ổn. Nhưng báo sớm vẫn tốt hơn quên.'),
          act('bad', 'Reset biến tần CHWP-1 nhiều lần cho đến khi chạy.', 'Reset lặp lại khi chưa biết nguyên nhân có thể làm hỏng biến tần hoặc bơm.'),
          act('bad', 'Đóng ticket vì CHWP-2 đã tự chạy.', 'Hệ thống ổn nhưng đang mất dự phòng bơm. Phải ghi nhận và xử lý.'),
        ],
      },
      {
        id: 'INC-3302', arrive: 0, source: 'Khách hàng', title: 'Khách H không đăng nhập được portal',
        lines: [
          L('14:00', 'info', 'Khách H: không đăng nhập được cổng thông tin khách hàng (portal)'),
          L('14:00', 'info', 'Khách H vẫn truy cập máy chủ của họ bình thường'),
          L('14:00', 'info', 'Không khách nào khác báo lỗi portal'),
        ],
        impact: 2, urgency: 2, priority: 4,
        why: 'Chỉ là vấn đề tài khoản của một khách, dịch vụ chính vẫn chạy. Không liên quan đến hạ tầng.',
        owner: 'service', ownerWhy: 'Tài khoản và portal thuộc hỗ trợ khách hàng; hạ tầng không bị ảnh hưởng.',
        actions: [
          act('best', 'Mở ticket P4 và chuyển hỗ trợ khách hàng, hướng dẫn khách đặt lại mật khẩu theo quy trình. Hạ tầng không bị ảnh hưởng.', 'Đúng: chuyển đúng đội và không kéo đội hạ tầng vào.'),
          act('ok', 'Bảo khách thử lại sau rồi đóng ticket.', 'Không giải quyết vấn đề, khách sẽ gọi lại. Nên chuyển cho đội hỗ trợ khách hàng.'),
          act('bad', 'Báo kỹ sư mạng và kỹ thuật điện kiểm tra hạ tầng.', 'Dịch vụ chính vẫn chạy bình thường. Gọi sai đội làm phiền không cần thiết.'),
          act('bad', 'Cấp lại mật khẩu ngay qua điện thoại mà không xác minh người gọi.', 'Không xác minh danh tính là nguy cơ giả mạo. Phải theo quy trình xác minh.'),
        ],
      },
      {
        id: 'INC-3303', arrive: 0, source: 'Giám sát (BMS)', title: 'UPS-A vào bypass, tải 112%',
        lines: [
          L('14:00', 'warn', 'UPS-A: tải 112%, đã chuyển bypass tĩnh'),
          L('14:00', 'info', 'UPS-B: tải 54%, chế độ online bình thường'),
          L('14:00', 'info', 'Lưới điện bình thường, máy phát ở chế độ chờ'),
          L('14:00', 'info', 'Chưa có tải nào mất nguồn'),
        ],
        impact: 1, urgency: 0, priority: 2,
        why: 'Phía A đang chạy bypass: nếu lưới chập chờn lúc này thì tải phía A không có ắc quy bảo vệ. Chưa mất dịch vụ nhưng phía A mất bảo vệ, cần xử lý nhanh.',
        note: 'Lên P1 nếu mất lưới khi UPS-A còn đang bypass.',
        owner: 'power', alsoOk: ['shiftlead'], ownerWhy: 'UPS và phân tải thuộc kỹ thuật điện.',
        actions: [
          act('best', 'Báo ngay kỹ thuật điện và trưởng ca: UPS-A đang bypass, tải 112%. Xem tải từng PDU phía A và thay đổi gần đây. Không chuyển tải bằng tay.', 'Đúng: nêu rõ tình trạng mất bảo vệ, tìm nguyên nhân quá tải, không thao tác thử.'),
          act('ok', 'Ghi ticket P3 vì lưới điện đang bình thường.', 'Lưới bình thường nhưng tải phía A đang không có bảo vệ ắc quy. Quá nhẹ cho tình trạng này.'),
          act('bad', 'Chuyển UPS-A về online bằng tay từ màn hình để hết cảnh báo.', 'Quá tải 112%: ép về online có thể làm UPS ngắt hoặc hỏng. Thao tác UPS chỉ do người có phép.'),
          act('bad', 'Tắt bớt máy chủ phía A cho đỡ quá tải.', 'Thiết bị là của khách; NOC không tự tắt. Quyết định giảm tải thuộc người có thẩm quyền.'),
        ],
      },
      {
        id: 'INC-3304', arrive: 5, source: 'Giám sát (BMS)', title: 'Tuyến quang ISP-X chiều 1 mất tín hiệu',
        lines: [
          L('14:05', 'crit', 'Tuyến quang chiều 1 (ISP-X): mất tín hiệu (LOS)'),
          L('14:05', 'warn', 'Phiên BGP chiều 1: down; lưu lượng đã chuyển sang chiều 2'),
          L('14:05', 'info', 'Chiều 2 (ISP-Y): hoạt động, tải tăng lên 71%'),
          L('14:05', 'info', 'Độ trễ tăng nhẹ; chưa có khách báo mất kết nối'),
        ],
        impact: 1, urgency: 0, priority: 2,
        why: 'Chưa mất kết nối, nhưng mọi lưu lượng ra ngoài chạy trên một đường duy nhất và đường đó đã 71% tải. Mất cả một đường dự phòng chính, cần khôi phục nhanh.',
        note: 'Lên P1 nếu chiều 2 cũng gặp sự cố.',
        owner: 'network', alsoOk: ['carrier'], ownerWhy: 'Kỹ sư mạng theo dõi định tuyến; đồng thời cần mở ticket với nhà mạng để sửa tuyến.',
        actions: [
          act('best', 'Báo kỹ sư mạng trực và mở ticket với nhà mạng ISP-X (số hiệu tuyến, giờ LOS), theo dõi tải và phiên BGP chiều 2, báo trưởng ca đang mất dự phòng.', 'Đúng: cả hai bên được báo, chiều còn lại được theo dõi, người điều phối biết.'),
          act('ok', 'Chỉ mở ticket với nhà mạng, chưa báo kỹ sư mạng.', 'Cần cả hai: nhà mạng sửa tuyến, kỹ sư mạng bảo vệ đường còn lại.'),
          act('bad', 'Chờ nhà mạng tự khắc phục.', 'Chờ không phải kế hoạch. Còn một đường duy nhất đang tăng tải.'),
          act('bad', 'Khách chưa báo gì nên ghi P4.', 'Khách chưa thấy không có nghĩa là an toàn. Mất dự phòng là lúc rủi ro tăng đột ngột.'),
        ],
      },
      {
        id: 'INC-3305', arrive: 6, source: 'Giám sát (BMS)', title: 'Hành lang nóng zone D lên 38 °C',
        lines: [
          L('14:06', 'warn', 'Hành lang nóng zone D: 36 đến 38 °C trong 30 phút'),
          L('14:06', 'info', 'Mặt trước rack zone D (khí vào máy chủ): 24 đến 25 °C, ổn định'),
          L('14:06', 'info', 'Nước lạnh cấp 7,1 °C; tất cả CRAH zone D đang chạy'),
          L('14:06', 'info', 'Tải zone D tăng 8% so với tuần trước'),
        ],
        impact: 2, urgency: 2, priority: 4,
        why: 'Chỉ số quan trọng là nhiệt độ khí vào máy chủ (mặt trước rack) và nó bình thường. Hành lang nóng cao hơn là hệ quả của tải tăng, không phải nguy cơ trước mắt.',
        note: 'Lên P3 hoặc cao hơn nếu mặt trước rack bắt đầu tăng.',
        owner: 'cooling', ownerWhy: 'Kỹ thuật lạnh xem xu hướng trong giờ hành chính.',
        actions: [
          act('best', 'Mở ticket P4: ghi xu hướng và mức tải tăng, đặt theo dõi mặt trước rack, ghi vào bàn giao; kỹ thuật lạnh xem trong ngày.', 'Đúng: nhìn đúng chỉ số, ghi nhận mà không phản ứng thái quá.'),
          act('ok', 'Gọi kỹ thuật lạnh khẩn kiểm tra ngay.', 'Hơi sớm: khí vào máy chủ đang tốt. Ghi ticket và để xem xu hướng.'),
          act('bad', 'Báo P1 cho toàn đội lạnh.', 'Không có nguy hiểm nào: khí vào máy chủ bình thường. Phản ứng thái quá làm giảm sức nặng của cảnh báo thật.'),
          act('bad', 'Hạ nhiệt độ đặt CRAH zone D xuống thấp để giảm hành lang nóng.', 'Hành lang nóng cao không phải vấn đề. Làm lạnh thừa tốn điện, và đổi cài đặt phải qua quy trình.'),
        ],
      },
      {
        id: 'INC-3306', arrive: 9, source: 'Giám sát (BMS)', title: 'Chiller-1 và Chiller-2 cùng ngắt, nước lạnh cấp tăng',
        lines: [
          L('14:09', 'crit', 'Chiller-1 ngắt: áp suất ngưng cao'),
          L('14:09', 'crit', 'Chiller-2 ngắt: áp suất ngưng cao'),
          L('14:09', 'warn', 'Quạt tháp TW-1 và TW-2: mất điện (cầu dao nhảy)'),
          L('14:09', 'warn', 'Nước lạnh cấp: 7,1 lên 10,8 °C và đang tăng'),
          L('14:09', 'info', 'Chiller-3 (dự phòng): đang khởi động, chưa nhận tải'),
          L('14:09', 'warn', 'Khí vào máy chủ: 24 lên 27 °C trong 4 phút'),
        ],
        impact: 0, urgency: 0, priority: 1,
        why: 'Hai chiller cùng ngắt, nhiều rack sẽ nóng và nhiệt độ đang tăng từng phút. Tác động cao, mức khẩn cao.',
        owner: 'cooling', alsoOk: ['power', 'shiftlead'], ownerWhy: 'Chiller và tháp thuộc kỹ thuật lạnh; nguyên nhân gốc có thể là cầu dao quạt tháp nên cần báo cả kỹ thuật điện.',
        actions: [
          act('best', 'Gọi ngay kỹ thuật lạnh trực và trưởng ca, báo kỹ thuật điện về cầu dao quạt tháp, xác nhận Chiller-3 lên tải, theo dõi khí vào máy chủ mỗi vài phút, chuẩn bị thông báo khách theo mẫu P1.', 'Đúng: gọi người, nhìn đúng nguyên nhân (quạt tháp), theo dõi chỉ số cuối cùng quan trọng nhất, chuẩn bị thông báo.'),
          act('ok', 'Gọi kỹ thuật lạnh nhưng chưa báo trưởng ca.', 'Thiếu người điều phối. P1 cần trưởng ca ngay để chuẩn bị bridge và thông báo.'),
          act('bad', 'Reset cả hai chiller để chạy lại.', 'Áp cao do tháp mất quạt, reset không giải quyết nguyên nhân và có thể làm hỏng máy nén.'),
          act('bad', 'Mở cửa phòng máy cho thoáng.', 'Mở cửa tùy tiện làm luồng khí tệ hơn và là vấn đề an ninh. Không giải quyết mất làm mát.'),
        ],
      },
    ],
  },
];
