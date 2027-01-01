// Sơ đồ cho mô-đun Điện dân dụng (m1h).
import type { Figure } from './figures.ts';

export const FIGURES_HOME: Record<string, Figure> = {
  'home-roadmap': {
    alt: 'Bốn chặng học nghề: nguyên lý và an toàn, học nghề có thực hành, phụ thợ, tự nhận việc nhỏ.',
    caption: 'App chỉ giúp được chặng đầu và một phần việc ôn lại ở các chặng sau.',
    spec: { kind: 'steps', steps: [
      { t: 'Nguyên lý và an toàn', s: 'đọc bài, chơi mô phỏng' },
      { t: 'Học nghề có thực hành', s: 'lớp sơ cấp, đấu trên bảng' },
      { t: 'Đi phụ thợ', s: 'làm thật có người kèm' },
      { t: 'Tự nhận việc nhỏ', s: 'nhà mình, người quen, rồi khách' },
    ] },
  },
  'home-safe-work': {
    alt: 'Trình tự làm việc an toàn: cắt, khóa và treo biển, thử bút trên nguồn biết chắc có điện, thử chỗ sắp làm, thử lại bút.',
    caption: 'Thử trước, thử chỗ làm, thử lại: để chắc rằng cái bút hay đồng hồ không hỏng.',
    spec: { kind: 'flow', nodes: [
      { t: 'Cắt', s: 'aptomat đúng nhánh', tone: 'alert' },
      { t: 'Khóa, treo biển', s: 'không ai đóng lại', tone: 'alert' },
      { t: 'Thử dụng cụ', s: 'trên chỗ có điện', tone: 'power' },
      { t: 'Thử chỗ làm', s: 'mọi cặp dây', tone: 'primary' },
      { t: 'Thử lại dụng cụ', s: 'rồi mới chạm', tone: 'ok' },
    ] },
  },
  'home-wires': {
    alt: 'So sánh dây pha, dây trung tính và dây nối đất: màu khuyến nghị và vai trò.',
    caption: 'Màu theo IEC 60445. Nhà cũ có thể đi sai màu: luôn đo, đừng tin màu.',
    spec: { kind: 'compare', cols: [
      { t: 'Pha (L)', tone: 'power', rows: [{ k: 'Màu', v: 'Nâu, đen hoặc xám (nhiều nơi dùng đỏ)' }, { k: 'Vai trò', v: 'Mang điện áp 220 V so với đất' }] },
      { t: 'Trung tính (N)', tone: 'cooling', rows: [{ k: 'Màu', v: 'Xanh dương' }, { k: 'Vai trò', v: 'Đường về của dòng điện' }] },
      { t: 'Nối đất (PE)', tone: 'ok', rows: [{ k: 'Màu', v: 'Vàng sọc xanh lá' }, { k: 'Vai trò', v: 'Dẫn dòng rò xuống đất, bình thường không có dòng' }] },
    ] },
  },
  'home-panel': {
    alt: 'Đường điện từ lưới qua công tơ, aptomat tổng, thiết bị chống rò, aptomat nhánh tới ổ và đèn.',
    caption: 'Phần trước công tơ và công tơ là của điện lực. Thợ trong nhà làm từ sau công tơ.',
    spec: { kind: 'flow', nodes: [
      { t: 'Lưới hạ thế', s: '220 V một pha', tone: 'neutral' },
      { t: 'Công tơ', s: 'của điện lực', tone: 'alert' },
      { t: 'Aptomat tổng', s: 'cắt cả nhà', tone: 'power' },
      { t: 'RCD / RCBO', s: 'chống rò', tone: 'ok' },
      { t: 'Aptomat nhánh', s: 'mỗi nhánh một cái', tone: 'power' },
      { t: 'Ổ cắm, đèn', s: 'tải', tone: 'primary' },
    ] },
  },
  'home-branches': {
    alt: 'Tủ điện chia thành các nhánh riêng cho đèn, ổ cắm, bình nóng lạnh, bếp, điều hòa và bơm.',
    caption: 'Ví dụ chia nhánh cho nhà ở. Số nhánh tùy nhà.',
    spec: { kind: 'hub', center: { t: 'Tủ điện trong nhà', tone: 'power' }, around: [
      { t: 'Đèn từng tầng' }, { t: 'Ổ cắm từng khu' }, { t: 'Bình nóng lạnh', s: 'RCBO riêng', tone: 'ok' },
      { t: 'Bếp từ', s: 'nhánh riêng' }, { t: 'Điều hòa', s: 'mỗi máy một nhánh' }, { t: 'Máy bơm', tone: 'cooling' },
    ] },
  },
  'home-appliances': {
    alt: 'So sánh yêu cầu đấu nối của bình nóng lạnh, bếp từ, điều hòa và máy bơm.',
    caption: 'Luôn đọc nhãn máy và hướng dẫn lắp đặt của hãng trước.',
    spec: { kind: 'compare', cols: [
      { t: 'Bình nóng lạnh', tone: 'alert', rows: [{ k: 'Bắt buộc nhớ', v: 'Chống rò và nối đất' }, { k: 'Lỗi hay gặp', v: 'Thanh đốt rò, đốt khô' }] },
      { t: 'Bếp từ', tone: 'power', rows: [{ k: 'Bắt buộc nhớ', v: 'Nhánh riêng, mối nối chắc' }, { k: 'Lỗi hay gặp', v: 'Cháy ổ, dây nhỏ' }] },
      { t: 'Điều hòa', tone: 'cooling', rows: [{ k: 'Bắt buộc nhớ', v: 'Nhánh riêng, dây liên kết đúng cọc' }, { k: 'Lỗi hay gặp', v: 'Lỏng cọc đấu, đấu nhầm' }] },
      { t: 'Máy bơm', tone: 'network', rows: [{ k: 'Bắt buộc nhớ', v: 'Phao điện, nối đất, chống rò' }, { k: 'Lỗi hay gặp', v: 'Hỏng tụ, chạy khô' }] },
    ] },
  },
  'home-earth': {
    alt: 'Khi dây pha chạm vỏ: không nối đất thì dòng đi qua người; có nối đất và chống rò thì dòng đi xuống đất và mạch bị cắt.',
    caption: 'Nối đất và chống rò bổ sung cho nhau, không thay nhau.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Không nối đất, không chống rò', tone: 'alert', nodes: [{ t: 'Dây pha chạm vỏ' }, { t: 'Vỏ có điện', s: 'không ai biết' }, { t: 'Người chạm vào', s: 'dòng qua người' }] },
      { label: 'Có nối đất và RCD', tone: 'ok', nodes: [{ t: 'Dây pha chạm vỏ' }, { t: 'Dòng rò xuống PE' }, { t: 'RCD cắt', s: 'trước khi ai chạm' }] },
    ] },
  },
  'home-conduit': {
    alt: 'Quy trình đi dây âm: vạch tuyến, cắt tường, đặt ống và hộp, luồn dây, đo kiểm, rồi mới trát.',
    caption: 'Đo thông mạch và cách điện trước khi trát, sửa lúc này rẻ nhất.',
    spec: { kind: 'flow', nodes: [
      { t: 'Vạch tuyến', s: 'thẳng đứng, nằm ngang' }, { t: 'Cắt, đục' }, { t: 'Đặt ống, hộp' }, { t: 'Luồn dây', s: 'đủ màu' }, { t: 'Đo kiểm', tone: 'ok' }, { t: 'Trát' }, { t: 'Lắp mặt' },
    ] },
  },
  'home-job': {
    alt: 'Một việc nhận của khách đi qua khảo sát, báo giá, thi công, đo kiểm và bàn giao.',
    caption: 'Giữ ảnh chụp đường dây trước khi trát và ghi số đo: đó là bằng chứng bảo vệ bạn.',
    spec: { kind: 'steps', steps: [
      { t: 'Khảo sát', s: 'xem tủ, tải, dây cũ' }, { t: 'Báo giá', s: 'tách vật tư và công' }, { t: 'Thi công', s: 'cắt điện, đúng nhánh' }, { t: 'Đo kiểm', s: 'thử RCD, thử tải' }, { t: 'Bàn giao', s: 'sơ đồ nhánh, bảo hành' },
    ] },
  },
};
