/**
 * Mô hình giáo dục về hệ chữa cháy nước trong phòng máy: ống ướt, ống khô và ba kiểu tiền tác động (pre-action).
 * Hàm thuần, giao diện ở features/lesson/WaterFireSims.tsx. Thời gian nước chạy đầy ống chỉ nêu "có" hoặc "không", không đưa số.
 */
export type SysType = 'wet' | 'dry' | 'pre-non' | 'pre-single' | 'pre-double';

export interface Inputs {
  /** Có đám cháy thật. */
  fire: boolean;
  /** Hệ phát hiện (đầu báo khói, VESDA) đã báo động. */
  smoke: boolean;
  /** Đầu phun đã nổ vì đủ nhiệt. */
  headFused: boolean;
  /** Ống hoặc đầu phun bị va đập, rò, làm mất áp khí. */
  pipeDamage: boolean;
}

export interface Result {
  /** Van chính (valve) có mở không. */
  valveOpen: boolean;
  /** Ống đang chứa nước hay khí. */
  pipeWater: boolean;
  /** Có một lỗ hở ở đường ống (đầu phun nổ hoặc ống hỏng). */
  opening: boolean;
  /** Nước đang chảy ra ở chỗ hở. */
  discharging: boolean;
  /** Nước ra mà không có cháy. */
  flooding: boolean;
  /** Có cháy và có nước vào đám cháy. */
  suppressing: boolean;
  /** Nước phải mất thời gian chạy đầy ống sau khi van mở (ống chưa đầy lúc đầu). */
  transitDelay: boolean;
  /** Cảnh báo lỗi ống (mất áp khí) mà không có nước. */
  troubleAlarm: boolean;
  /** Tín hiệu dòng nước (waterflow) về NOC. */
  waterflowAlarm: boolean;
  /** Tóm tắt một câu. */
  summary: string;
}

export const SYS: Record<SysType, { name: string; short: string; how: string; nocNote: string }> = {
  wet: {
    name: 'Ống ướt (wet pipe)', short: 'Ống ướt',
    how: 'Ống luôn đầy nước có áp. Đầu phun nổ vì nhiệt thì nước ra ngay.',
    nocNote: 'Rẻ, đơn giản, phản ứng nhanh, nhưng chỉ cần một đầu phun bị va hay mối nối rò là nước chảy lên thiết bị. Ít khi dùng trong phòng máy.',
  },
  dry: {
    name: 'Ống khô (dry pipe)', short: 'Ống khô',
    how: 'Ống chứa khí nén. Khi đầu phun nổ, khí thoát, áp giảm làm van mở và nước chạy vào ống.',
    nocNote: 'Dùng ở nơi lạnh. Với phòng máy vẫn có rủi ro: ống hỏng thì van mở và nước chạy ra, lại chậm vì nước phải chạy đầy ống.',
  },
  'pre-non': {
    name: 'Tiền tác động, không khóa (non-interlock)', short: 'Pre-action không khóa',
    how: 'Ống chứa khí. Van mở khi hệ phát hiện báo HOẶC khi mất áp khí vì đầu phun nổ.',
    nocNote: 'Bảo vệ tốt hơn ống khô vì ống đã đầy khi có khói, nhưng ống hỏng vẫn có thể làm van mở nên vẫn có rủi ro nước.',
  },
  'pre-single': {
    name: 'Tiền tác động, một khóa (single interlock)', short: 'Pre-action một khóa',
    how: 'Van chỉ mở khi hệ phát hiện báo. Ống hỏng chỉ gây cảnh báo lỗi, không có nước.',
    nocNote: 'Phổ biến cho phòng máy. Báo khói giả (bụi) làm ống đầy nước, nhưng nước chỉ ra khi đầu phun nổ vì nhiệt.',
  },
  'pre-double': {
    name: 'Tiền tác động, hai khóa (double interlock)', short: 'Pre-action hai khóa',
    how: 'Van chỉ mở khi có CẢ tín hiệu phát hiện LẪN mất áp khí (đầu phun đã nổ).',
    nocNote: 'An toàn nhất với nước ngoài ý muốn, nhưng khi cháy thật nước đến chậm hơn vì cần đủ hai điều kiện rồi nước mới chạy đầy ống.',
  },
};

export function evaluate(sys: SysType, i: Inputs): Result {
  const opening = i.headFused || i.pipeDamage;
  let valveOpen: boolean;
  switch (sys) {
    case 'wet': valveOpen = true; break;
    case 'dry': valveOpen = opening; break;
    case 'pre-non': valveOpen = i.smoke || opening; break;
    case 'pre-single': valveOpen = i.smoke; break;
    case 'pre-double': valveOpen = i.smoke && opening; break;
  }
  const pipeWater = sys === 'wet' || valveOpen;
  const discharging = pipeWater && opening;
  const flooding = discharging && !i.fire;
  const suppressing = discharging && i.fire;
  const transitDelay = discharging && sys !== 'wet' && (sys === 'dry' || sys === 'pre-double' || (sys === 'pre-non' && !i.smoke));
  const troubleAlarm = sys !== 'wet' && i.pipeDamage && !discharging;
  const waterflowAlarm = discharging;
  let summary: string;
  if (discharging && i.fire) summary = transitDelay ? 'Nước vào đám cháy, nhưng chậm hơn vì phải chạy đầy ống trước.' : 'Nước vào đám cháy ngay.';
  else if (discharging) summary = 'Nước chảy ra mà không có cháy: thiết bị bên dưới bị ướt.';
  else if (valveOpen && sys !== 'wet') summary = 'Van đã mở, ống đã đầy nước, đang chờ đầu phun nổ vì nhiệt. Chưa có nước ra.';
  else if (troubleAlarm) summary = 'Mất áp khí trong ống: chỉ có cảnh báo lỗi, van vẫn đóng, không có nước.';
  else if (i.fire && !discharging) summary = 'Có cháy nhưng nước chưa tới: đầu phun chưa nổ hoặc chưa đủ điều kiện mở van.';
  else if (i.smoke) summary = 'Hệ phát hiện đã báo, chưa có nước.';
  else summary = 'Bình thường, chưa có nước ra.';
  return { valveOpen, pipeWater, opening, discharging, flooding, suppressing, transitDelay, troubleAlarm, waterflowAlarm, summary };
}

export const SCENARIO_INPUTS: Record<'fire' | 'dust' | 'forklift' | 'leak', { label: string; blurb: string; i: Inputs }> = {
  fire: { label: 'Cháy thật', blurb: 'Khói được phát hiện, rồi nhiệt làm đầu phun nổ.', i: { fire: true, smoke: true, headFused: true, pipeDamage: false } },
  dust: { label: 'Báo khói giả do bụi', blurb: 'Đầu báo khói báo vì bụi thi công, không có lửa, đầu phun không nổ.', i: { fire: false, smoke: true, headFused: false, pipeDamage: false } },
  forklift: { label: 'Xe nâng va vỡ đầu phun', blurb: 'Một đầu phun bị va vỡ, không có cháy và không có khói.', i: { fire: false, smoke: false, headFused: false, pipeDamage: true } },
  leak: { label: 'Cháy, ống bị va trước', blurb: 'Một đầu phun bị va vỡ trước, rồi có cháy kèm khói.', i: { fire: true, smoke: true, headFused: false, pipeDamage: true } },
};
