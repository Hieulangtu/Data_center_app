import type { Pillar, Question } from '../types.ts';

/* Câu hỏi cho bài m4-fire-water: sprinkler, pre-action, bơm chữa cháy, bọt. Tên kiểu interlock theo cách gọi của NFPA 13, cần đối chiếu phiên bản hiện hành. */

const mcq = (id: string, pillar: Pillar, level: 1 | 2 | 3, q: string, options: string[], answer: number, shortAnswer: string, needsVerify?: boolean): Question => ({
  id, pillar, level, kind: 'mcq', lessonId: 'm4-fire-water', q, options, answer, shortAnswer, ...(needsVerify ? { needsVerify } : {}),
});
const itv = (id: string, pillar: Pillar, level: 1 | 2 | 3, q: string, shortAnswer: string, pitfalls?: string[]): Question => ({
  id, pillar, level, kind: 'interview', lessonId: 'm4-fire-water', q, shortAnswer, ...(pitfalls ? { pitfalls } : {}),
});

export const QUESTIONS15: Question[] = [
  mcq('q-fw-wet', 'safety', 1, 'Vì sao ống sprinkler ướt hiếm khi dùng ngay trên thiết bị IT?',
    ['Vì không có nước', 'Vì ống luôn đầy nước nên va hoặc rò là nước ra ngay lên thiết bị', 'Vì phản ứng quá chậm', 'Vì không nổ khi có nhiệt'], 1,
    'Ống ướt nhanh nhất nhưng rủi ro nước ngoài ý muốn cao nhất. Vùng thiết bị điện thường dùng khí hoặc pre-action.'),
  mcq('q-fw-preaction', 'safety', 2, 'Pre-action khác ống khô thông thường ở điểm nào?',
    ['Dùng bọt thay nước', 'Van chỉ mở khi hệ phát hiện (và có thể cả điều kiện khác) cho phép, không chỉ vì đầu phun nổ hay ống hỏng', 'Không cần đầu phun', 'Ống luôn đầy nước'], 1,
    'Pre-action thêm một lớp xác nhận từ hệ phát hiện trước khi nước vào ống, nên ống hỏng ít khi gây nước chảy.'),
  mcq('q-fw-single', 'safety', 2, 'Pre-action một khóa (single interlock): van mở khi nào?',
    ['Khi mất áp khí trong ống', 'Khi hệ phát hiện báo động', 'Khi cả hai điều kiện cùng đủ', 'Luôn mở'], 1,
    'Một khóa chỉ cần tín hiệu phát hiện. Ống hỏng chỉ gây cảnh báo lỗi. Báo khói giả làm ống đầy nước nhưng nước chỉ ra khi đầu phun nổ vì nhiệt.'),
  mcq('q-fw-double', 'safety', 2, 'Pre-action hai khóa (double interlock): van mở khi nào, và đánh đổi là gì?',
    ['Khi có khói; đổi lại tốn kém', 'Chỉ khi có cả tín hiệu phát hiện lẫn mất áp khí; nước ra nhầm hiếm nhất nhưng đến chậm hơn khi cháy thật', 'Khi mất áp khí; đổi lại nước chảy nhầm', 'Khi nút xả tay được bấm'], 1,
    'Hai khóa cần đủ cả hai điều kiện nên an toàn với nước nhầm, nhưng nước phải chạy đầy ống sau khi đủ điều kiện nên đến chậm hơn.'),
  mcq('q-fw-forklift', 'safety', 3, 'Xe nâng va vỡ một đầu phun, không có cháy và không có khói. Hệ nào gây nước ướt thiết bị?',
    ['Cả hai khóa và một khóa', 'Ống ướt, ống khô và pre-action không khóa', 'Chỉ hai khóa', 'Không hệ nào'], 1,
    'Một khóa và hai khóa cần tín hiệu phát hiện nên ống hỏng chỉ báo lỗi. Ống ướt, ống khô và pre-action không khóa có thể có nước ra.'),
  mcq('q-fw-waterflow', 'safety', 2, 'NOC thấy cảnh báo waterflow. Cách hiểu đúng?',
    ['Chắc chắn là báo nhầm', 'Coi là nước đang chảy trong ống cho tới khi kiểm tra xong, báo PCCC, xem camera', 'Tự đóng van cho nước ngừng', 'Reset tủ báo cháy ngay'], 1,
    'Waterflow có thể là sprinkler nổ vì cháy hoặc ống vỡ. NOC báo, xem camera, không tự thao tác van.'),
  mcq('q-fw-tamper', 'safety', 2, 'Cảnh báo tamper (phá niêm) nghĩa là gì và vì sao quan trọng?',
    ['Có người đóng van khóa; nếu quên mở lại thì cả vùng không được bảo vệ', 'Có cháy ở kho', 'Bơm đang chạy thử', 'Bình khí vừa được nạp'], 0,
    'Một van chữa cháy bị đóng làm hệ vô dụng mà không ai nhìn thấy. Tamper báo để tìm người đóng và mở lại hoặc bố trí tuần phòng cháy.'),
  mcq('q-fw-pump', 'safety', 2, 'Vì sao bộ bơm chữa cháy có cả bơm điện và bơm diesel, và thêm bơm duy trì áp (jockey)?',
    ['Để làm mát chiller', 'Bơm diesel vẫn chạy khi mất điện; bơm duy trì áp giữ áp ống để bơm chính không chạy vì rò nhỏ', 'Để tiết kiệm nước', 'Để lọc nước'], 1,
    'Cháy thường đi kèm mất điện nên cần bơm không phụ thuộc điện. Bơm duy trì áp bù rò nhỏ. Cả bộ phải chạy thử định kỳ.'),
  mcq('q-fw-foam-why', 'safety', 2, 'Vì sao dùng bọt thay vì nước cho dầu diesel cháy?',
    ['Bọt rẻ hơn', 'Dầu nhẹ hơn nước nên nổi lên và chảy lan; bọt phủ mặt dầu cách ly không khí và chặn hơi', 'Nước không dập được lửa', 'Bọt dẫn điện tốt hơn'], 1,
    'Nước phun vào dầu cháy làm dầu nổi lên và lan rộng. Bọt tạo lớp màng cách ly oxy và chặn hơi dầu bốc lên.'),
  mcq('q-fw-foam-room', 'safety', 2, 'Vì sao phòng máy chủ không dùng bọt chữa cháy?',
    ['Bọt gốc nước làm ướt, dẫn điện và làm bẩn thiết bị', 'Bọt đắt nhất', 'Bọt không chữa được cháy điện nhỏ', 'Bọt chỉ dùng ngoài trời'], 0,
    'Bọt dùng cho chất lỏng cháy ở kho dầu, bể ngày. Phòng thiết bị điện dùng khí hoặc pre-action.'),
  mcq('q-fw-pfas', 'safety', 3, 'Vì sao nhiều nơi bỏ bọt AFFF để chuyển sang bọt không flo?',
    ['Vì AFFF không dập được lửa', 'Vì AFFF chứa hợp chất PFAS bền trong môi trường và đang bị hạn chế', 'Vì bọt không flo rẻ hơn nhiều', 'Vì AFFF làm hỏng bơm'], 1,
    'PFAS tồn tại rất lâu trong môi trường và cơ thể nên bị siết quy định, ví dụ Quy định (EU) 2025/1988 hạn chế PFAS trong bọt chữa cháy. Xả thử bọt cũng phải thu gom đúng cách.'),
  mcq('q-fw-impair', 'safety', 3, 'Một hệ sprinkler phải ngắt để bảo trì. NOC cần lưu ý điều gì?',
    ['Không cần làm gì', 'Có thông báo và biện pháp thay thế như đi tuần phòng cháy (fire watch), theo quy định của cơ sở', 'Tắt luôn báo cháy', 'Báo cho khách hàng là đã an toàn'], 1,
    'Khi hệ bị vô hiệu hóa (impairment), cơ sở cử người đi tuần và thông báo bên liên quan. NFPA 25 đặt mốc ngừng quá 10 giờ trong 24 giờ, tính cộng dồn. Biết quy định cụ thể của nơi bạn làm.'),
  itv('i-fw-compare', 'safety', 3, 'Giải thích vì sao phòng máy chủ dùng khí còn hành lang dùng sprinkler, và pre-action nằm ở đâu giữa hai kiểu.',
    'Khí chữa cháy dập lửa mà không làm ướt thiết bị nên là lớp chính cho phòng máy, nhưng cần phòng kín và có hạn chế cho người. Hành lang và kho không có thiết bị IT nên dùng sprinkler ống ướt rẻ và nhanh. Pre-action nằm giữa: ống khô, van chỉ mở khi hệ phát hiện cho phép, nên ống hỏng ít khi làm ướt thiết bị, vẫn có nước khi cháy lan. Một khóa cân bằng, hai khóa an toàn nhất với nước nhầm nhưng nước đến chậm hơn.',
    ['Nói "dùng nước cho rẻ"', 'Quên đề cập chuỗi hai khóa']),
  itv('i-fw-waterflow', 'safety', 3, 'Cảnh báo waterflow báo lúc 3 giờ sáng ở phòng điện. Bạn làm gì?',
    'Coi là có nước chảy cho tới khi kiểm tra xong. Xem camera, báo trưởng ca và PCCC, mở sự cố mức cao. Nếu có nghi ngờ nước gần thiết bị điện, chuẩn bị cô lập điện cục bộ theo quy trình của cơ sở và với người có thẩm quyền. Cử người tới hiện trường khi an toàn, không đứng dưới ống đang chảy, không tự đóng van. Ghi giờ, vị trí, ảnh để làm báo cáo.',
    ['Tự đóng van chữa cháy', 'Bỏ qua vì chỉ là báo nhầm']),
];
