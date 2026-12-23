import type { Stage } from '../../lib/gasSuppression.ts';

/** Các bộ phận bấm được trong mô phỏng phòng chữa cháy khí. Trả lời năm câu: là gì, làm gì, ở đâu, hỏng thì sao, NOC làm gì. */
export type PartId = 'vesda' | 'spot-ceiling' | 'spot-floor' | 'facp' | 'release' | 'abort' | 'manual' | 'cylinders' | 'nozzle' | 'vent' | 'damper' | 'sounder' | 'door';

export interface Part {
  id: PartId;
  name: string;
  en: string;
  is: string;
  does: string;
  where: string;
  fail: string;
  noc: string;
  /** id thiết bị nhỏ trong thư viện, để mở trang phòng với thiết bị đã chọn */
  equip?: string;
}

export const PARTS: Record<PartId, Part> = {
  vesda: {
    id: 'vesda', name: 'Hút khói sớm (VESDA, HSSD)', en: 'Aspirating smoke detection (ASD)', equip: 'vesda',
    is: 'Quạt hút mẫu không khí liên tục qua mạng ống có nhiều lỗ lấy mẫu, đưa về buồng đo laser rất nhạy. VESDA là tên sản phẩm của một hãng; HSSD (High Sensitivity Smoke Detection, phát hiện khói độ nhạy cao) là cách gọi chung của loại này. Cùng nhóm ASD.',
    does: 'Thấy khói ở giai đoạn nung nóng, khi chưa có lửa. Thường có bốn mức báo: Alert, Action, Fire 1, Fire 2, mỗi mức có thể nối tới một việc khác nhau.',
    where: 'Thiết bị đặt ngoài hoặc sát vách phòng được bảo vệ. Ống hút chạy trên trần giả, dưới sàn nâng hoặc dọc hành lang nóng.',
    fail: 'Ống tắc, lọc bẩn hoặc lỗ lấy mẫu bị sơn bít thì độ nhạy giảm mà không ai biết. Bụi thi công làm báo mức Alert và Action giả.',
    noc: 'Alert và Action: cử người kiểm tra nguồn khói, đừng bỏ qua vì chưa thấy lửa, ghi giờ. Khi có thi công bụi, xin phối hợp cô lập tạm thời theo quy trình chứ không tự tắt.',
  },
  'spot-ceiling': {
    id: 'spot-ceiling', name: 'Đầu báo khói điểm trên trần', en: 'Ceiling spot smoke detector', equip: 'smoke-det',
    is: 'Đầu báo khói quang điện gắn trần, chia thành hai vùng độc lập (A và B).',
    does: 'Chỉ khi một đầu báo ở vùng A và một đầu báo ở vùng B cùng báo thì tủ mới bắt đầu đếm ngược xả khí. Quy tắc xác nhận chéo (cross-zone) này giảm xả nhầm.',
    where: 'Trên trần phòng máy, rải đều hai nhóm. Mỗi vùng nối về tủ báo cháy bằng một mạch riêng.',
    fail: 'Bẩn hoặc hỏng thì không báo. Một đầu báo đứng riêng báo giả không đủ điều kiện xả, nhưng vẫn kích hoạt còi và gửi cảnh báo.',
    noc: 'Một vùng báo: ghi lại, xem camera, cử người kiểm tra. Hai vùng báo: coi như cháy thật theo quy trình, sơ tán trước.',
  },
  'spot-floor': {
    id: 'spot-floor', name: 'Đầu báo dưới sàn nâng', en: 'Under-floor detector', equip: 'smoke-det',
    is: 'Đầu báo khói đặt trong khoảng hở dưới sàn nâng, nơi đi cáp điện và cáp mạng.',
    does: 'Phát hiện cháy ở lớp cáp mà đầu báo trên trần khó thấy, vì khói bị luồng gió lạnh thổi ngược xuống.',
    where: 'Dưới sàn nâng, thường cùng vùng với đầu báo trên trần ngay phía trên.',
    fail: 'Bụi dưới sàn làm báo giả. Cáp và thang cáp che đầu báo thì giảm độ nhạy.',
    noc: 'Báo vùng dưới sàn: đi kiểm tra có mùi khét hay cáp nóng không. Đừng mở tấm sàn bừa bãi khi đang có báo động.',
  },
  facp: {
    id: 'facp', name: 'Tủ trung tâm báo cháy', en: 'Fire alarm control panel (FACP)', equip: 'facp',
    is: 'Bộ não của hệ báo cháy: nhận tín hiệu từ mọi đầu báo, nút ấn, VESDA và gửi lệnh ra còi, đèn, cửa, quạt và tủ xả khí.',
    does: 'Chốt (latch) trạng thái báo động: dù khói đã tan, tủ vẫn giữ báo động cho tới khi có người reset. Gửi tín hiệu tới NOC và đội cứu hỏa.',
    where: 'Ngoài phòng máy, tại phòng bảo vệ hoặc phòng điều khiển, có bảng hiển thị phụ ở sảnh.',
    fail: 'Bị cô lập, hỏng nguồn hoặc cài chế độ test thì cháy không được báo. Báo sai liên tục khiến người ta bỏ qua cảnh báo.',
    noc: 'Xem vùng nào báo, xác nhận qua camera, gọi theo quy trình cháy. Không reset khi chưa được lệnh. Ghi giờ từng tín hiệu.',
  },
  release: {
    id: 'release', name: 'Tủ điều khiển xả khí', en: 'Gas release control panel', equip: 'gas-release',
    is: 'Tủ riêng nhận tín hiệu hai vùng từ tủ báo cháy, rồi đếm ngược và ra lệnh mở van bình khí.',
    does: 'Cho khoảng thời gian trễ để người rời phòng và có thể bị chặn bằng nút hủy. Hiển thị giờ đếm ngược, áp suất bình và lỗi.',
    where: 'Ngoài phòng bảo vệ, gần cửa vào, có đèn trạng thái xem được từ hành lang.',
    fail: 'Để ở chế độ MANUAL hoặc ISOLATE sau bảo trì thì cháy thật cũng không xả. Chế độ này phải có đèn cảnh báo và nằm trong bàn giao ca.',
    noc: 'Trước mỗi ca, biết tủ đang ở AUTO. Thấy đèn lỗi hoặc chế độ khác AUTO: báo ngay cho bộ phận PCCC và ghi lại.',
  },
  abort: {
    id: 'abort', name: 'Nút hủy', en: 'Abort switch', equip: 'abort-manual',
    is: 'Nút giữ để tạm dừng đếm ngược, chỉ có tác dụng trong lúc đang đếm.',
    does: 'Cho người trong phòng hoặc người vận hành chặn xả khi chắc chắn là báo nhầm. Tủ khác nhau xử lý khi nhả nút theo hai kiểu: đếm tiếp từ chỗ dừng, hoặc đếm lại từ đầu.',
    where: 'Gần lối ra của khu được bảo vệ, theo thiết kế của từng cơ sở. Vị trí và cách hoạt động phải ghi trong hướng dẫn tại cửa.',
    fail: 'Bị khóa, hỏng hoặc không ai biết ở đâu thì không dừng được xả nhầm. Giữ nút hủy khi đang cháy thật làm lửa lớn dần.',
    noc: 'Chỉ giữ hủy khi đã xác nhận không có cháy (camera, người tại chỗ, không mùi khét). Không chắc thì để xả: người đã sơ tán, thiết bị có thể mua lại, cháy lan thì không.',
  },
  manual: {
    id: 'manual', name: 'Nút xả tay', en: 'Manual release (pull station)', equip: 'abort-manual',
    is: 'Nút có nắp che, kéo hoặc ấn để xả khí ngay mà không cần chờ hai đầu báo.',
    does: 'Dùng khi người nhìn thấy cháy mà hệ tự động chưa kịp phản ứng. Thường bỏ qua nút hủy; nhiều thiết kế vẫn có báo động ngắn trước khi xả.',
    where: 'Ngoài khu được bảo vệ, cạnh cửa, có nắp hoặc kẹp niêm phong để tránh chạm nhầm.',
    fail: 'Chạm nhầm, hoặc người không biết hậu quả, gây một lần xả không cần thiết, tốn bình khí và có thể nguy hiểm cho người.',
    noc: 'Không tự kéo nút xả tay. Nếu thấy cháy mà tự động chưa chạy: báo trưởng ca và đội PCCC, làm theo quy trình của cơ sở.',
  },
  cylinders: {
    id: 'cylinders', name: 'Bình khí chữa cháy', en: 'Agent cylinders', equip: 'gas-cyl',
    is: 'Dàn bình chứa khí chữa cháy (FM-200, Novec 1230 hoặc khí trơ) nén áp suất cao, có van xả điều khiển bằng điện hoặc khí nén.',
    does: 'Giữ đủ lượng khí cho thể tích phòng, theo tính toán. Khi có lệnh thì mở van và đẩy khí qua ống tới đầu phun.',
    where: 'Phòng bình riêng sát phòng máy, để ống ngắn và khí vào nhanh. Dàn bình có đồng hồ áp suất hoặc cảm biến cân.',
    fail: 'Rò áp suất hoặc hụt khối lượng thì khi cháy không đủ khí. Van xả kẹt thì không xả dù tủ đã ra lệnh.',
    noc: 'Xem cảnh báo áp suất thấp hoặc lỗi van, báo PCCC ngay. Sau mỗi lần xả, bình phải được nạp lại hoặc thay trước khi coi phòng là được bảo vệ trở lại.',
  },
  nozzle: {
    id: 'nozzle', name: 'Đầu phun', en: 'Discharge nozzle', equip: 'gas-nozzle',
    is: 'Đầu phun gắn cuối ống, có lỗ tính sẵn để khí ra với lưu lượng và hướng đúng.',
    does: 'Làm khí hòa trộn đều khắp phòng để đạt cùng nồng độ ở mọi điểm, kể cả dưới sàn nâng nếu có nhóm đầu phun riêng.',
    where: 'Trên trần phòng, và dưới sàn nâng khi khoảng hở đó cũng được bảo vệ.',
    fail: 'Bị che, tắc hoặc đổi vị trí khi cải tạo thì có chỗ không đạt nồng độ. Thêm rack hay vách ngăn mới có thể làm thay đổi thể tích cần bảo vệ.',
    noc: 'Báo PCCC khi có thay đổi gần đầu phun hoặc khi bố trí lại rack. Không treo hay dựa vật vào ống và đầu phun.',
  },
  vent: {
    id: 'vent', name: 'Cửa xả áp', en: 'Pressure relief vent', equip: 'relief-vent',
    is: 'Cửa hoặc van một chiều trên vách, mở ra khi áp suất trong phòng tăng.',
    does: 'Khi xả, một lượng khí lớn vào phòng kín làm áp suất tăng đột ngột. Cửa xả áp cho áp suất thoát bớt để vách, trần và cửa không bị phồng hoặc vỡ. Khí trơ cần cửa lớn hơn vì xả nhiều thể tích hơn.',
    where: 'Trên vách ngoài hoặc cao gần trần, hướng ra nơi không có người đứng.',
    fail: 'Bị chặn hoặc kẹt thì phòng chịu áp xấp xỉ vỡ vách. Hở thường xuyên thì phòng không giữ được khí.',
    noc: 'Không dựng đồ trước cửa xả áp. Báo PCCC nếu thấy cửa hở, rách hoặc bị che.',
  },
  damper: {
    id: 'damper', name: 'Van gió chặn lửa và dừng CRAH', en: 'Fire damper and air handler shutdown', equip: 'fire-damper',
    is: 'Van đóng đường gió vào ra phòng, kèm lệnh dừng quạt cấp gió ngoài và có thể dừng CRAH.',
    does: 'Khi tủ bắt đầu đếm ngược thì dừng quạt và đóng van để phòng kín, khí không bị hút ra ngoài và không bị thổi loãng.',
    where: 'Ở các ống gió xuyên vách của phòng máy, nối với mạch báo cháy.',
    fail: 'Kẹt hở thì phòng thủng một lỗ lớn, nồng độ tụt nhanh. Dừng CRAH quá sớm làm nhiệt độ phòng tăng nếu hóa ra báo nhầm.',
    noc: 'Biết rằng khi báo cháy hai vùng, làm mát sẽ dừng. Sau báo nhầm, khôi phục CRAH theo thứ tự có kiểm soát và theo dõi nhiệt độ.',
  },
  sounder: {
    id: 'sounder', name: 'Còi, đèn và biển cảnh báo', en: 'Sounders, strobes and warning sign', equip: 'sounder-strobe',
    is: 'Còi khác âm với còi cháy thường báo "sắp xả khí", đèn nháy và biển "Xả khí, không vào" đặt ở mọi lối vào.',
    does: 'Cho người trong phòng biết còn bao lâu để ra, và người bên ngoài biết không được bước vào. Có thể đổi âm khi bắt đầu xả.',
    where: 'Trong phòng, ở hành lang và trên cửa. Biển sáng khi đếm ngược và khi đã xả.',
    fail: 'Còi khuất sau rack, hỏng đèn hoặc biển tắt thì người không hay biết, đặc biệt người ở khu nhiều tiếng ồn quạt.',
    noc: 'Thử còi đèn theo lịch. Khi biển báo xả khí sáng, tuyệt đối không cho ai vào cho tới khi người có thẩm quyền cho phép.',
  },
  door: {
    id: 'door', name: 'Cửa và vách kín', en: 'Room integrity (door, walls, penetrations)',
    is: 'Cả bao phòng: cửa tự đóng, vách đặc từ sàn lên trần thật, lỗ xuyên cáp được trám bít.',
    does: 'Giữ nồng độ khí ở mức dập cháy đủ lâu, thường là mười phút (thời gian ngâm), để bề mặt nóng nguội và lửa không bùng lại.',
    where: 'Toàn bộ vách, sàn, trần của phòng được bảo vệ. Độ kín được kiểm bằng phép thử quạt cửa (door fan test), dự đoán thời gian giữ khí.',
    fail: 'Chèn cửa mở, lỗ cáp chưa trám, tấm trần hở: khí thoát nhanh, nồng độ tụt dưới mức dập cháy giữa chừng, lửa tái cháy.',
    noc: 'Không bao giờ chèn cửa phòng được bảo vệ. Thấy lỗ xuyên vách mới hở sau khi thi công thì báo ngay. Cửa có tay thoát hiểm phía trong để người luôn ra được.',
  },
};

export interface StageGuide { title: string; what: string; noc: string; dont: string }

export const STAGE_GUIDE: Record<Stage, StageGuide> = {
  normal: {
    title: 'Bình thường',
    what: 'VESDA hút mẫu liên tục, các đầu báo im lặng, tủ xả khí ở chế độ tự động (AUTO), van bình đóng, cửa kín.',
    noc: 'Biết trạng thái bình thường trông thế nào: tủ ở AUTO, áp suất bình đúng, không có lỗi, cửa đóng. Có chuẩn này mới nhận ra bất thường.',
    dont: 'Không để tủ ở chế độ MANUAL hay ISOLATE sau bảo trì mà không ghi bàn giao.',
  },
  alert: {
    title: 'Cảnh báo sớm: VESDA mức 1 (Alert)',
    what: 'Hút thấy khói rất nhẹ, thường lâu trước khi có lửa. Chưa có còi, chưa có đếm ngược.',
    noc: 'Mở ticket, xem camera, gọi người trực gần nhất đi kiểm tra: mùi khét, thiết bị nóng, bụi thi công. Đây là lúc rẻ nhất để xử lý.',
    dont: 'Không bỏ qua chỉ vì chưa thấy lửa. Không tự tắt cảnh báo.',
  },
  action: {
    title: 'Cảnh báo cao: VESDA mức 2 (Action)',
    what: 'Khói tăng. Thường nối với cảnh báo lên NOC và đội PCCC, vẫn chưa xả.',
    noc: 'Có người tới hiện trường ngay. Cân nhắc cắt điện cục bộ rack nghi ngờ nếu quy trình cho phép và an toàn. Báo trưởng ca.',
    dont: 'Không mở cửa phòng rộng và để mở khi đang có khói. Không dùng bình chữa cháy nếu không được huấn luyện.',
  },
  alarm: {
    title: 'Báo động một vùng (Fire 1)',
    what: 'Một đầu báo ở một vùng báo. Tủ báo cháy chốt báo động, bật còi đèn, gửi tín hiệu tới NOC và đội cứu hỏa. Chưa xả, vì mới có một vùng.',
    noc: 'Xem camera, đối chiếu với VESDA. Thấy khói hoặc lửa thì sơ tán và coi như hai vùng sắp báo. Không thấy gì thì giữ đường sơ tán mở, chờ người kiểm tra.',
    dont: 'Không reset tủ khi đầu báo còn thấy khói, và không reset khi chưa có lệnh.',
  },
  countdown: {
    title: 'Đếm ngược xả khí',
    what: 'Hai vùng cùng báo. Quạt dừng, van gió đóng, biển cảnh báo sáng, đồng hồ đang đếm. Nút hủy có tác dụng trong khoảng này.',
    noc: 'Người trước thiết bị: kiểm đếm xem còn ai trong phòng không. Cùng lúc xác nhận qua camera đây là cháy thật hay báo nhầm. Quyết định giữ hủy hay để xả phải dựa trên bằng chứng.',
    dont: 'Không ở lại cứu thiết bị. Không giữ hủy khi chưa xác nhận, vì cháy thật vẫn lớn lên trong lúc tủ dừng đồng hồ.',
  },
  discharge: {
    title: 'Đang xả khí',
    what: 'Van bình mở, khí chạy theo ống tới các đầu phun và hòa vào phòng. Cửa xả áp mở. Phòng có tiếng ồn lớn, sương lạnh và tầm nhìn kém.',
    noc: 'Giữ mọi người xa cửa. Theo dõi trạng thái xả và báo trưởng ca. Gọi đội cứu hỏa nếu chưa gọi.',
    dont: 'Nút hủy đã vô tác dụng. Không mở cửa, không bước vào.',
  },
  soak: {
    title: 'Ngâm khí (soak time)',
    what: 'Khí đã vào đủ nồng độ. Phòng phải giữ nồng độ trên mức dập cháy khoảng mười phút để bề mặt nóng nguội xuống, nếu không lửa có thể bùng lại.',
    noc: 'Canh cửa và biển báo. Chờ đội cứu hỏa và người có thẩm quyền. Ghi giờ xả để làm báo cáo.',
    dont: 'Không mở cửa sớm để xem. Mở cửa là xả mất khí đang bảo vệ phòng.',
  },
  ventilate: {
    title: 'Chờ cho phép và thông gió',
    what: 'Hết thời gian ngâm. Phải thông gió để đưa khí ra, đo nồng độ rồi mới cho người vào. Với phòng cháy thật có thể còn khí độc từ sản phẩm cháy.',
    noc: 'Chỉ người có thẩm quyền, có thiết bị đo và đồ bảo hộ mới vào. NOC giữ người ngoài cửa và cập nhật khách hàng, báo cáo sự kiện.',
    dont: 'Không vào chỉ vì thấy khí đã tan. Không cấp điện lại khi chưa kiểm tra.',
  },
  done: {
    title: 'Kết thúc',
    what: 'Tình huống đã có kết quả, xem bảng bên dưới.',
    noc: 'Sau sự cố: nhật ký, ảnh, báo cáo nguyên nhân (RCA), đổi bình, kiểm tra độ kín lại, thử lại tủ trước khi coi phòng là được bảo vệ.',
    dont: 'Không coi phòng là an toàn trở lại khi bình chưa được nạp.',
  },
};

export const STEP_LABELS = ['Bình thường', 'Cảnh báo sớm', 'Báo một vùng', 'Đếm ngược', 'Xả khí', 'Ngâm khí', 'Thông gió'];

export function stepIndex(stage: Stage): number {
  switch (stage) {
    case 'normal': return 0;
    case 'alert':
    case 'action': return 1;
    case 'alarm': return 2;
    case 'countdown': return 3;
    case 'discharge': return 4;
    case 'soak': return 5;
    case 'ventilate': return 6;
    case 'done': return 7;
  }
}
