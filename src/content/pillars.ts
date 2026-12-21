import type { PillarMeta } from './types.ts';

export const PILLARS: Record<'power' | 'cooling' | 'network', PillarMeta> = {
  power: {
    id: 'power',
    nameVi: 'Điện',
    nameEn: 'Power',
    job: 'Đưa điện sạch, liên tục từ lưới đến từng ổ cắm trong rack, kể cả khi lưới mất.',
    ifLost:
      'Mọi thứ dừng: máy chủ tắt, switch tắt, và cả bơm lẫn quạt của hệ thống lạnh cũng dừng theo.',
    lineStyle: 'Nét liền, góc vuông, các xung sáng ngắn chạy dọc dây.',
  },
  cooling: {
    id: 'cooling',
    nameVi: 'Lạnh',
    nameEn: 'Cooling',
    job: 'Lấy toàn bộ nhiệt do thiết bị IT sinh ra ra khỏi phòng máy, để thiết bị chạy trong dải nhiệt độ cho phép.',
    ifLost:
      'Máy chủ vẫn có điện nhưng nóng lên rất nhanh và tự tắt hoặc hỏng để tự bảo vệ. Thời gian chịu được tùy thiết kế, thường chỉ tính bằng phút.',
    lineStyle: 'Hai nét song song (đi và về), chuyển động chậm, liên tục như chất lỏng.',
  },
  network: {
    id: 'network',
    nameVi: 'Mạng',
    nameEn: 'Network',
    job: 'Nối máy chủ với nhau và với thế giới bên ngoài, để dịch vụ chạy trên máy chủ đến được người dùng.',
    ifLost:
      'Máy chủ vẫn sống nhưng không ai truy cập được. Với người dùng, nó chẳng khác gì mất điện.',
    lineStyle: 'Nét chấm rời, các gói dữ liệu chạy từng đoạn, nút tròn ở điểm nối.',
  },
};

export const PILLAR_ORDER = ['power', 'cooling', 'network'] as const;
export type CorePillar = (typeof PILLAR_ORDER)[number];
