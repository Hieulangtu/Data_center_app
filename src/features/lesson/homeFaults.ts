// Tình huống tìm lỗi điện trong nhà: xem triệu chứng, chọn phép kiểm tra, rồi kết luận.

export interface Fault {
  id: string;
  title: string;
  symptom: string;
  checks: { label: string; result: string }[];
  options: { t: string; right?: boolean; why: string }[];
  fix: string;
}

export const FAULTS: Fault[] = [
  {
    id: 'heater-leak',
    title: 'Bật bình nóng lạnh là nhảy RCBO',
    symptom: 'Cả nhà bình thường. Cứ bật bình nóng lạnh một lúc thì RCBO của nhánh đó cắt.',
    checks: [
      { label: 'Ngắt điện, đo cách điện thanh đốt với vỏ', result: 'Điện trở giữa cực thanh đốt và vỏ bình thấp bất thường.' },
      { label: 'Đo điện áp tại aptomat cấp bình', result: '220 V, nguồn cấp bình thường.' },
      { label: 'Xem dây và mối nối tới bình', result: 'Không thấy cháy sém hay lỏng.' },
    ],
    options: [
      { t: 'RCBO bị hỏng, thay loại lớn hơn hoặc bỏ đi', why: 'Sai và nguy hiểm: RCBO đang làm đúng việc. Bỏ nó thì dòng rò đi qua người tắm.' },
      { t: 'Thanh đốt bị rò ra vỏ', right: true, why: 'Cách điện thanh đốt giảm, dòng rò xuống nước và vỏ, RCBO phát hiện và cắt.' },
      { t: 'Quá tải vì bình công suất lớn', why: 'Quá tải làm cắt do nhiệt sau một thời gian, nhưng đo cách điện đã cho thấy rò.' },
    ],
    fix: 'Giữ ngắt điện, thay thanh đốt hoặc bình, kiểm tra dây nối đất của bình, rồi thử nút TEST của RCBO.',
  },
  {
    id: 'short',
    title: 'Gạt aptomat lên là cắt ngay, có tiếng nổ nhỏ',
    symptom: 'Aptomat nhánh ổ cắm phòng khách bật lên là rơi xuống tức thì.',
    checks: [
      { label: 'Rút hết thiết bị khỏi ổ cắm rồi ngắt điện, đo thông mạch L và N', result: 'Vẫn kêu bíp: L và N thông nhau dù không cắm gì.' },
      { label: 'Ngửi và nhìn từng ổ cắm', result: 'Một ổ sau tủ có vết cháy đen.' },
      { label: 'Cộng công suất thiết bị đang cắm', result: 'Chỉ có tivi và quạt.' },
    ],
    options: [
      { t: 'Ngắn mạch trong dây hoặc ổ cắm', right: true, why: 'Cắt tức thì là phần cắt từ của aptomat. L-N thông nhau khi đã rút hết thiết bị nghĩa là lỗi nằm trong dây hoặc ổ.' },
      { t: 'Quá tải', why: 'Quá tải cắt sau vài giây đến vài phút, không cắt tức thì, và tải ở đây rất nhỏ.' },
      { t: 'Aptomat yếu, thay loại dòng cao hơn', why: 'Nâng aptomat khi đang ngắn mạch có thể gây cháy.' },
    ],
    fix: 'Giữ aptomat ở OFF, khóa lại, tháo ổ bị cháy, thay ổ và đoạn dây hỏng, đo lại cách điện trước khi đóng.',
  },
  {
    id: 'overload',
    title: 'Nấu ăn được mươi phút thì mất điện bếp',
    symptom: 'Bếp điện, ấm siêu tốc và lò vi sóng cùng cắm một nhánh. Aptomat cắt sau vài phút.',
    checks: [
      { label: 'Kẹp ampe kìm đo dòng nhánh khi đang dùng', result: 'Dòng đo được cao hơn hẳn số ghi trên aptomat.' },
      { label: 'Ngắt điện, đo thông mạch L và N', result: 'Không thông: không có ngắn mạch.' },
      { label: 'Sờ mặt aptomat sau khi cắt', result: 'Ấm hơn bình thường.' },
    ],
    options: [
      { t: 'Quá tải: quá nhiều thiết bị công suất lớn trên một nhánh', right: true, why: 'Cắt trễ kèm dòng cao là phần cắt nhiệt đang bảo vệ dây.' },
      { t: 'Rò điện ở lò vi sóng', why: 'Rò điện làm RCD cắt, thường không liên quan tổng công suất.' },
      { t: 'Thay aptomat lớn hơn là xong', why: 'Aptomat bảo vệ dây. Nâng aptomat mà giữ dây cũ thì dây nóng và cháy trong tường.' },
    ],
    fix: 'Tách tải: kéo nhánh riêng cho bếp với dây và aptomat đúng cỡ, không dùng chung ổ nối dài.',
  },
  {
    id: 'no-neutral',
    title: 'Mất điện cả phòng nhưng bút thử vẫn sáng ở cả hai lỗ',
    symptom: 'Đèn và quạt một phòng không chạy. Bút thử điện sáng ở cả hai lỗ ổ cắm.',
    checks: [
      { label: 'Đo V giữa hai lỗ', result: '0 V.' },
      { label: 'Đo V giữa mỗi lỗ và dây nối đất', result: 'Cả hai lỗ đều khoảng 220 V so với đất.' },
      { label: 'Xem aptomat nhánh', result: 'Vẫn đóng, không cắt.' },
    ],
    options: [
      { t: 'Mất pha từ công tơ', why: 'Mất pha thì bút thử không sáng ở lỗ nào.' },
      { t: 'Đứt hoặc lỏng dây trung tính của nhánh (mất nguội)', right: true, why: 'Điện pha đi qua tải đang cắm sang dây trung tính bị đứt, nên hai lỗ cùng điện thế và hiệu điện thế bằng 0.' },
      { t: 'Ổ cắm bị ngắn mạch', why: 'Ngắn mạch thì aptomat đã cắt.' },
    ],
    fix: 'Cắt aptomat (dây vẫn có thể mang điện cho tới khi cắt), thử lại không còn điện, tìm mối nối trung tính lỏng ở hộp nối, cầu đấu và ổ đầu nhánh.',
  },
  {
    id: 'pump-hum',
    title: 'Máy bơm kêu ù nhưng không quay',
    symptom: 'Bơm nước một pha có điện, kêu ù ù, vỏ nóng dần, không ra nước.',
    checks: [
      { label: 'Ngắt điện, quay thử trục bằng tay', result: 'Trục quay được, hơi nhẹ, không kẹt.' },
      { label: 'Xả tụ rồi đo điện dung', result: 'Điện dung thấp hơn nhiều so với số ghi trên tụ.' },
      { label: 'Đo điện áp tới bơm', result: '220 V.' },
    ],
    options: [
      { t: 'Hỏng tụ khởi động hoặc tụ chạy', right: true, why: 'Động cơ một pha cần tụ để tạo mô-men quay. Tụ yếu thì có điện, ù, không quay.' },
      { t: 'Kẹt cơ khí', why: 'Trục quay tay được nên khả năng kẹt thấp.' },
      { t: 'Điện yếu', why: 'Đo được 220 V.' },
    ],
    fix: 'Ngắt điện, thay tụ đúng điện dung và điện áp ghi trên tụ cũ. Không để bơm ù lâu vì cuộn dây sẽ cháy.',
  },
];
