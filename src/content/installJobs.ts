// Nội dung xưởng "Lắp một thiết bị": phiếu việc, câu hỏi từng bước. Logic chấm ở src/lib/installLab.ts.
// Trình tự là thực hành chung tổng hợp từ hướng dẫn công khai của nhiều hãng; hướng dẫn đi kèm thiết bị luôn được ưu tiên.
import type { Job, Mount, Option } from '../lib/installLab.ts';

export const JOBS: Job[] = [
  {
    id: 'srv', title: 'Máy chủ 2U', ticket: 'CHG-1042: lắp SRV-DB-07 vào rack B04, vị trí U20-U21, mặt trước quay lối lạnh.',
    device: 'SRV-DB-07', u: 20, h: 2, kg: 28, mount: 'rail',
    cables: [
      { id: 'p1', port: 'Nguồn 1', answer: 'PDU A' }, { id: 'p2', port: 'Nguồn 2', answer: 'PDU B' },
      { id: 'n1', port: 'Cổng mạng 1', answer: 'Switch ToR 1' }, { id: 'n2', port: 'Cổng mạng 2', answer: 'Switch ToR 2' }, { id: 'm', port: 'Cổng quản lý (BMC)', answer: 'Switch quản lý OOB' },
    ],
    note: 'Phiếu cơ bản nhất: ray trượt, hai nguồn, hai đường mạng.',
  },
  {
    id: 'sw', title: 'Switch ToR 1U', ticket: 'CHG-1043: lắp SW-B04-2 vào rack B04, vị trí U41, cổng quay lối nóng.',
    device: 'SW-B04-2', u: 41, h: 1, kg: 9, mount: 'ears',
    cables: [
      { id: 'p1', port: 'Nguồn 1', answer: 'PDU A' }, { id: 'p2', port: 'Nguồn 2', answer: 'PDU B' },
      { id: 'n1', port: 'Uplink 1', answer: 'Spine 1' }, { id: 'n2', port: 'Uplink 2', answer: 'Spine 2' }, { id: 'm', port: 'Cổng quản lý', answer: 'Switch quản lý OOB' },
    ],
    note: 'Bắt bằng tai và ốc lồng (cage nut). Phải đúng hướng gió.',
  },
  {
    id: 'sto', title: 'Tủ đĩa 4U', ticket: 'CHG-1044: lắp STO-03 vào rack B05, vị trí U1-U4, mặt trước quay lối lạnh.',
    device: 'STO-03', u: 1, h: 4, kg: 62, mount: 'rail',
    cables: [
      { id: 'p1', port: 'Nguồn 1', answer: 'PDU A' }, { id: 'p2', port: 'Nguồn 2', answer: 'PDU B' },
      { id: 'n1', port: 'Bộ điều khiển 1', answer: 'Switch ToR 1' }, { id: 'n2', port: 'Bộ điều khiển 2', answer: 'Switch ToR 2' }, { id: 'm', port: 'Cổng quản lý', answer: 'Switch quản lý OOB' },
    ],
    note: 'Rất nặng. Sai cách nâng là tai nạn.',
  },
];

export const STEP_ORDER = ['prep', 'safe', 'mount', 'lift', 'slide', 'cable', 'power', 'close'] as const;
export type StepId = (typeof STEP_ORDER)[number];
export const STEP_TITLE: Record<StepId, string> = {
  prep: 'Chuẩn bị trước khi xuống phòng', safe: 'Giữ rack an toàn', mount: 'Chọn lỗ bắt', lift: 'Nâng thiết bị',
  slide: 'Đưa vào rack', cable: 'Đấu cáp', power: 'Đóng điện và thử', close: 'Dọn và ghi hồ sơ',
};

export const PREP: Option[] = [
  { id: 'chg', text: 'Yêu cầu thay đổi đã duyệt, đúng khung giờ', good: true, why: 'Không có thay đổi được duyệt thì không chạm vào rack đang chạy.' },
  { id: 'cap', text: 'Kiểm tra U trống, kW còn lại của từng PDU, tải trọng', good: true, why: 'Phát hiện rack hết điện sau khi đã khiêng máy tới là quá muộn.' },
  { id: 'sn', text: 'Đối chiếu model, số seri, bộ ray với phiếu giao hàng', good: true, why: 'Ray làm riêng cho từng dòng máy; sai ray là phải dừng việc.' },
  { id: 'guide', text: 'Đọc hướng dẫn lắp ray của đúng model', good: true, why: 'Vị trí chốt ray khác nhau giữa các hãng.' },
  { id: 'unbox', text: 'Mở thùng ở khu tháo dỡ, không mở trong phòng máy', good: true, why: 'Bụi giấy và xốp vào quạt, và bìa các tông là vật dễ cháy.' },
  { id: 'live', text: 'Cắm điện máy ngay trên xe đẩy trong lối nóng để thử trước', good: false, why: 'Dây kéo ngang lối đi, chưa nối đất, tải lạ trên PDU của khách.' },
  { id: 'alone', text: 'Đi một mình cho nhanh, khỏi báo NOC', good: false, why: 'NOC cần biết để phân biệt cảnh báo do bạn làm với sự cố thật, và để tìm bạn khi có chuyện.' },
];

export const SAFE: Option[] = [
  { id: 'stab', text: 'Kiểm tra rack đã bắt sàn hoặc đã hạ chân chống lật', good: true, why: 'Đây là thứ giữ rack không đổ khi máy trượt ra hết ray.' },
  { id: 'one', text: 'Không để máy nào khác đang kéo ra khỏi rack', good: true, why: 'Chỉ kéo một thiết bị tại một thời điểm, nếu không trọng tâm dồn ra trước.' },
  { id: 'esd', text: 'Đeo vòng chống tĩnh điện nối vào điểm nối đất của rack', good: true, why: 'Tĩnh điện làm hỏng linh kiện mà không thấy ngay.' },
  { id: 'bottom', text: 'Xác nhận máy nặng nằm phía dưới, máy mới không làm rack nặng đầu', good: true, why: 'Lắp từ dưới lên, nặng nhất ở dưới cùng.' },
  { id: 'climb', text: 'Đứng lên máy ở U thấp để với lên cao', good: false, why: 'Thiết bị gắn ray không phải bậc thang. Dùng thang cách điện.' },
  { id: 'ray', text: 'Kéo thử hai máy bên cạnh ra để lấy chỗ', good: false, why: 'Đó chính là cách làm đổ rack.' },
];

export const SLIDE: Record<Mount, { id: string; text: string }[]> = {
  rail: [
    { id: 'ext', text: 'Kéo hai ray trong ra hết cỡ tới khi chốt khóa' },
    { id: 'seat', text: 'Hạ máy thẳng xuống, cho các chốt hai bên vào khe ray' },
    { id: 'click', text: 'Kiểm tra lẫy khóa đã giữ máy trước khi buông tay' },
    { id: 'push', text: 'Nhả lẫy, đẩy máy vào đều hai bên tới khi chốt' },
    { id: 'screw', text: 'Siết vít giữ mặt trước để máy không trượt ra' },
  ],
  ears: [
    { id: 'dir', text: 'Kiểm tra hướng gió ghi trên quạt và nguồn khớp với lối lạnh, lối nóng' },
    { id: 'nut', text: 'Gài ốc lồng vào đúng lỗ vuông từ phía trong trụ, dùng dụng cụ gài' },
    { id: 'hold', text: 'Một người đỡ switch ngang vị trí, người kia bắt hai vít dưới' },
    { id: 'top', text: 'Bắt hai vít trên, rồi siết đều cả bốn theo lực của hãng' },
    { id: 'gnd', text: 'Nối dây đất của switch vào thanh đất của rack' },
  ],
};

export const POWER: { id: string; text: string }[] = [
  { id: 'noc', text: 'Báo NOC sắp đóng điện, đặt thiết bị vào chế độ bảo trì trên giám sát' },
  { id: 'a', text: 'Cắm nguồn 1 vào PDU A, xem đèn nguồn và dòng trên PDU' },
  { id: 'b', text: 'Cắm nguồn 2 vào PDU B, xem đèn nguồn và dòng trên PDU' },
  { id: 'on', text: 'Bật máy, vào BMC xem cảm biến và lỗi phần cứng' },
  { id: 'fail', text: 'Rút từng nguồn một để chứng minh máy vẫn chạy bằng nguồn kia' },
  { id: 'net', text: 'Ngắt từng đường mạng một, xác nhận vẫn còn kết nối' },
];

export const CLOSE: Option[] = [
  { id: 'label', text: 'Dán nhãn máy hai mặt và hai đầu mỗi sợi cáp', good: true, why: 'Người trực đêm sẽ tìm theo nhãn, không theo trí nhớ của bạn.' },
  { id: 'blank', text: 'Lắp tấm che vào U trống còn lại', good: true, why: 'Ngăn khí nóng vòng về mặt trước.' },
  { id: 'dcim', text: 'Cập nhật DCIM, CMDB: vị trí U, seri, ổ PDU, cổng switch', good: true, why: 'Hồ sơ sai làm lần sửa sau rút nhầm dây.' },
  { id: 'mon', text: 'Đưa máy vào giám sát, tắt chế độ bảo trì', good: true, why: 'Máy chạy mà không ai giám sát là điểm mù.' },
  { id: 'trash', text: 'Mang hết bao bì ra ngoài, đếm lại dụng cụ và ốc vít', good: true, why: 'Giấy dễ cháy; một con ốc rơi vào nguồn là chập điện.' },
  { id: 'door', text: 'Để cửa rack mở cho thoáng', good: false, why: 'Cửa lưới đã đủ thoáng; để mở là mất kiểm soát ra vào và làm hỏng che kín lối.' },
  { id: 'later', text: 'Đóng phiếu ngay, hồ sơ làm sau khi rảnh', good: false, why: 'Hồ sơ "làm sau" thường không bao giờ được làm.' },
];

export const CABLE_CHOICES: Record<string, string[]> = {
  srv: ['PDU A', 'PDU B', 'Switch ToR 1', 'Switch ToR 2', 'Switch quản lý OOB'],
  sw: ['PDU A', 'PDU B', 'Spine 1', 'Spine 2', 'Switch quản lý OOB'],
  sto: ['PDU A', 'PDU B', 'Switch ToR 1', 'Switch ToR 2', 'Switch quản lý OOB'],
};
