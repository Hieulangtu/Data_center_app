import type { Figure } from './figures.ts';

/* Sơ đồ bù cho các bài trước đây chưa có hình. */
export const FIGURES_GAP: Record<string, Figure> = {
  'earth-bond': {
    alt: 'Rack, khay cáp, ống nước và chống sét lan truyền cùng nối về thanh nối đất chính rồi xuống cọc đất; trung tính nối đất một lần tại nguồn',
    caption: 'Hệ TN-S rút gọn. Mọi vật kim loại cùng về một thanh nên không có chênh áp giữa chúng. N và PE chỉ gặp nhau tại nguồn.',
    spec: { kind: 'graph', w: 720, h: 330, nodes: [
      { id: 'src', x: 95, y: 165, w: 150, h: 54, t: 'Nguồn', s: 'N nối PE tại đây', tone: 'power' },
      { id: 'rack', x: 280, y: 55, w: 130, h: 50, t: 'Tủ rack', s: 'vỏ kim loại' },
      { id: 'tray', x: 440, y: 55, w: 130, h: 50, t: 'Khay cáp', s: 'sàn nâng' },
      { id: 'pipe', x: 600, y: 55, w: 130, h: 50, t: 'Ống nước', s: 'kết cấu thép' },
      { id: 'met', x: 440, y: 165, w: 240, h: 54, t: 'Thanh nối đất chính', s: 'gom mọi dây PE', tone: 'ok' },
      { id: 'spd', x: 640, y: 275, w: 130, h: 50, t: 'SPD', s: 'xả xung sét', tone: 'alert' },
      { id: 'rod', x: 440, y: 280, w: 190, h: 50, t: 'Hệ cực nối đất', s: 'cọc, lưới đồng, móng', tone: 'ok' },
    ], edges: [
      { a: 'src', b: 'met', tone: 'ok', label: 'PE' }, { a: 'rack', b: 'met', tone: 'ok' }, { a: 'tray', b: 'met', tone: 'ok' }, { a: 'pipe', b: 'met', tone: 'ok' },
      { a: 'spd', b: 'met', tone: 'alert' }, { a: 'met', b: 'rod', tone: 'ok', arrow: 'end' },
    ] },
  },
  'sdwan-paths': {
    alt: 'Bộ điều khiển đẩy chính sách xuống thiết bị biên ở chi nhánh và trung tâm; hai bên nối nhau qua MPLS, Internet và LTE',
    caption: 'Nét đứt là điều khiển, nét liền là dữ liệu. Ví dụ minh họa: thoại đi đường ít trễ, sao lưu đi đường rẻ, LTE chờ sẵn.',
    spec: { kind: 'graph', w: 720, h: 330, nodes: [
      { id: 'ctl', x: 360, y: 40, w: 210, h: 50, t: 'Bộ điều khiển', s: 'chính sách, tuyến (OMP)', tone: 'primary' },
      { id: 'br', x: 90, y: 200, w: 140, h: 56, t: 'Chi nhánh', s: 'thiết bị biên', tone: 'network' },
      { id: 'hq', x: 630, y: 200, w: 140, h: 56, t: 'Trung tâm', s: 'thiết bị biên', tone: 'network' },
      { id: 'm', x: 360, y: 130, w: 170, h: 46, t: 'MPLS', s: 'thoại', tone: 'ok' },
      { id: 'i', x: 360, y: 205, w: 170, h: 46, t: 'Internet', s: 'web, sao lưu', tone: 'cooling' },
      { id: 'l', x: 360, y: 285, w: 170, h: 46, t: 'LTE', s: 'dự phòng' },
    ], edges: [
      { a: 'ctl', b: 'br', dash: true, arrow: 'end', tone: 'primary' }, { a: 'ctl', b: 'hq', dash: true, arrow: 'end', tone: 'primary' },
      { a: 'br', b: 'm', tone: 'ok' }, { a: 'm', b: 'hq', tone: 'ok' }, { a: 'br', b: 'i', tone: 'cooling' }, { a: 'i', b: 'hq', tone: 'cooling' }, { a: 'br', b: 'l' }, { a: 'l', b: 'hq' },
    ] },
  },
  'ccna2-weights': {
    alt: 'Tỷ trọng năm miền CCNA 2.0: hạ tầng và kết nối 25, chuyển mạch 25, định tuyến 20, dịch vụ và an ninh 20, AI và vận hành 10 phần trăm',
    caption: 'Hai miền đầu chiếm một nửa đề. Chia giờ học theo tỷ trọng này rồi cộng thêm cho phần bạn yếu.',
    spec: { kind: 'bars', unit: '%', max: 30, items: [
      { t: 'Hạ tầng và kết nối', v: 25, tone: 'network' }, { t: 'Chuyển mạch và truy cập', v: 25, tone: 'network' }, { t: 'Định tuyến IP', v: 20, tone: 'primary' }, { t: 'Dịch vụ và an ninh', v: 20, tone: 'primary' }, { t: 'AI và vận hành mạng', v: 10, tone: 'neutral' },
    ] },
  },
  'just-culture': {
    alt: 'So sánh cách xử lý sai sót thật và hành vi liều lĩnh có chủ ý',
    caption: 'Cùng một hậu quả có thể đến từ hai loại hành vi. Xem ý định và hoàn cảnh trước khi quyết định cách xử lý.',
    spec: { kind: 'compare', cols: [
      { t: 'Sai sót thật', s: 'không cố ý', tone: 'ok', rows: [{ k: 'Ví dụ', v: 'Rút nhầm dây vì hai nhãn giống nhau' }, { k: 'Với người', v: 'Hỗ trợ, cảm ơn vì đã báo' }, { k: 'Với hệ thống', v: 'Sửa nhãn, thêm bước kiểm tra chéo' }] },
      { t: 'Liều lĩnh có chủ ý', s: 'biết mà vẫn làm', tone: 'alert', rows: [{ k: 'Ví dụ', v: 'Gỡ khóa LOTO của người khác cho nhanh' }, { k: 'Với người', v: 'Xử lý nghiêm, công bằng' }, { k: 'Với hệ thống', v: 'Xem vì sao không ai ngăn được' }] },
    ] },
  },
  'cdfom-weeks': {
    alt: 'Kế hoạch ôn CDFOM sáu tuần từ nền tảng tới tổng ôn',
    caption: 'Tuần cuối không học bài mới, chỉ làm lại câu sai và luyện tốc độ: 60 câu trong 90 phút.',
    spec: { kind: 'timeline', items: [
      { when: 'Tuần 1', t: 'Nền tảng', s: 'Tier, dự phòng, điện và lạnh', tone: 'power' }, { when: 'Tuần 2', t: 'Mức dịch vụ, tổ chức', s: 'và an toàn lao động', tone: 'primary' }, { when: 'Tuần 3', t: 'An ninh, vận hành', s: 'làm tám kịch bản', tone: 'primary' },
      { when: 'Tuần 4', t: 'Bảo trì, dự án', s: 'ngân sách, nhà thầu', tone: 'primary' }, { when: 'Tuần 5', t: 'Môi trường, rủi ro', s: 'tuân thủ, liên tục', tone: 'cooling' }, { when: 'Tuần 6', t: 'Tổng ôn', s: 'câu sai, tốc độ', tone: 'ok' },
    ] },
  },
  'log-question': {
    alt: 'Bốn câu hỏi điều tra và nguồn nhật ký trả lời được, kèm điều nguồn đó không thấy',
    caption: 'Bắt đầu từ câu hỏi rồi mới chọn nguồn. Cột cuối là điểm mù, phải bù bằng nguồn khác.',
    spec: { kind: 'lanes', lanes: [
      { label: 'Ai đã vào?', tone: 'primary', nodes: [{ t: 'AD, VPN, SSO', s: '4624, 4625' }, { t: 'Không thấy', s: 'họ làm gì sau khi vào', tone: 'neutral' }] },
      { label: 'Máy đã chạy gì?', tone: 'power', nodes: [{ t: 'EDR, 4688, Sysmon 1', s: 'tiến trình, dòng lệnh' }, { t: 'Không thấy', s: 'máy chưa cài agent', tone: 'neutral' }] },
      { label: 'Nói chuyện với ai?', tone: 'network', nodes: [{ t: 'Firewall, DNS, proxy', s: 'IP, cổng, tên miền' }, { t: 'Không thấy', s: 'nội dung đã mã hóa', tone: 'neutral' }] },
      { label: 'Đổi gì trên đám mây?', tone: 'cooling', nodes: [{ t: 'CloudTrail, Entra ID', s: 'lời gọi API' }, { t: 'Không thấy', s: 'bên trong máy ảo', tone: 'neutral' }] },
    ] },
  },
  'malware-path': {
    alt: 'Đường đi của một mẫu đáng ngờ: băm, xem tĩnh, chạy cô lập, rút chỉ báo, săn toàn hệ thống',
    caption: 'Ba ô đầu là phân tích, hai ô sau là phần SOC dùng được. Dừng khi đã đủ chỉ báo để chặn và săn.',
    spec: { kind: 'flow', nodes: [
      { t: 'Băm SHA-256', s: 'tra mã băm, chưa tải mẫu lên', tone: 'neutral' }, { t: 'Xem tĩnh', s: 'loại tệp, chuỗi, hàm nhập', tone: 'primary' }, { t: 'Chạy cô lập', s: 'tiến trình, tệp, mạng', tone: 'alert' }, { t: 'Rút IOC', s: 'mã băm, tên miền, tác vụ', tone: 'power' }, { t: 'Chặn và săn', s: 'EDR, SIEM, proxy', tone: 'ok' },
    ], loop: 'săn thấy biến thể mới thì phân tích lại' },
  },
};
