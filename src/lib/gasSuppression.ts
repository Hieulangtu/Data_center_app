/**
 * Mô hình giáo dục cho phòng máy có chữa cháy bằng khí sạch (clean agent) hoặc khí trơ (inert gas).
 * Hàm thuần: nhận trạng thái và đầu vào, trả trạng thái mới. Giao diện nằm ở features/lesson/GasSims.tsx.
 *
 * ĐÂY LÀ MÔ HÌNH MINH HỌA, không phải tính toán thiết kế. Mọi hằng số (nồng độ, thời gian trễ, tốc độ cháy,
 * thời gian rò) là số điển hình để học nguyên lý và cần đối chiếu với hồ sơ thiết kế của cơ sở thật.
 */

export type AgentId = 'hfc227' | 'fk5112' | 'ig541';
export type ScenarioId = 'real' | 'dust1' | 'dust2';
export type Stage = 'normal' | 'alert' | 'action' | 'alarm' | 'countdown' | 'discharge' | 'soak' | 'ventilate' | 'done';
export type OutcomeId = 'fire-out' | 'reignite' | 'spread' | 'false-saved' | 'false-discharged' | 'cleared';
export type AbortMode = 'resume' | 'restart';
export type Tone = 'info' | 'warn' | 'bad' | 'ok';

export interface Agent {
  id: AgentId;
  name: string;
  chem: string;
  kind: 'halocarbon' | 'inert';
  /** Nồng độ thiết kế minh họa, % thể tích. */
  design: number;
  /** Nồng độ tối thiểu để dập đám cháy loại A (minh họa), % thể tích. */
  min: number;
  /** Mức không thấy tác hại (NOAEL), % thể tích. */
  noael: number;
  /** Mức bắt đầu thấy tác hại (LOAEL), null nếu không xác định. */
  loael: number | null;
  /** Thời gian xả, giây. */
  dischargeSec: number;
  pressure: string;
  env: string;
  note: string;
}

export const AGENTS: Record<AgentId, Agent> = {
  hfc227: {
    id: 'hfc227', name: 'FM-200', chem: 'HFC-227ea', kind: 'halocarbon', design: 7, min: 6.25, noael: 9, loael: 10.5, dischargeSec: 10,
    pressure: 'Hóa lỏng, nén thêm khí nitơ (thường 25 hoặc 42 bar)',
    env: 'HFC có GWP cao, đang bị hạn chế dần theo Nghị định thư Kigali',
    note: 'Lưu trữ gọn, xả nhanh. Khi gặp lửa lớn có thể sinh sản phẩm phân hủy độc (như HF), nên dập sớm là quan trọng.',
  },
  fk5112: {
    id: 'fk5112', name: 'Novec 1230', chem: 'FK-5-1-12', kind: 'halocarbon', design: 5, min: 4.5, noael: 10, loael: null, dischargeSec: 10,
    pressure: 'Lỏng ở nhiệt độ phòng, nén thêm khí nitơ (thường 25 hoặc 42 bar)',
    env: 'GWP rất thấp (khoảng 1), tồn tại trong khí quyển rất ngắn',
    note: 'Nồng độ thiết kế thấp nên cần ít khí hơn. Là lựa chọn thay thế phổ biến khi muốn tránh HFC.',
  },
  ig541: {
    id: 'ig541', name: 'Khí trơ IG-541', chem: 'Nitơ 52%, argon 40%, CO2 8%', kind: 'inert', design: 38, min: 34, noael: 43, loael: 52, dischargeSec: 60,
    pressure: 'Khí nén áp suất rất cao (thường 150 đến 300 bar), nhiều bình hơn',
    env: 'Không phân hủy, không có GWP riêng, thân thiện môi trường',
    note: 'Hạ oxy trong phòng xuống mức không duy trì cháy nhưng người còn thở được trong thời gian ngắn. Cần nhiều bình và cửa xả áp lớn hơn, thời gian xả dài hơn.',
  },
};

export interface GasCfg {
  agent: AgentId;
  scenario: ScenarioId;
  /** Thời gian trễ trước khi xả (giây). */
  delay: number;
  /** Cửa bị chèn mở. */
  door: boolean;
  /** Van gió chặn lửa không đóng. */
  damper: boolean;
  /** Lỗ xuyên tường và sàn chưa trám kín. */
  seals: boolean;
  /** Có một người trong phòng lúc bắt đầu. */
  person: boolean;
  abortMode: AbortMode;
}

export const DEFAULT_CFG: GasCfg = { agent: 'hfc227', scenario: 'real', delay: 30, door: false, damper: false, seals: false, person: true, abortMode: 'resume' };

/* ---------- Hằng số mô hình (minh họa) ---------- */
export const ALERT = 3; // mức khói VESDA mức 1
export const ACTION = 7; // mức 2
export const ZONE = 14; // đầu báo vùng báo động
export const CLEAR_ZONE = 7; // dưới mức này mới reset được
export const SOAK_SEC = 600; // thời gian ngâm, 10 phút
export const REACT_SEC = 8; // từ lúc nghe còi đến lúc bắt đầu di chuyển
export const WALK_SEC = 10; // đi ra tới cửa
export const MANUAL_DELAY = 3;
const FIRE_GROWTH = 0.8; // % mỗi giây
const VENT_RATE = 0.04; // 1/s
const T_GOOD = 900;
const T_DOOR = 40;
const T_DAMPER = 150;
const T_SEALS = 400;

export const SCENARIOS: Record<ScenarioId, { label: string; v: number; a: number; b: number; blurb: string }> = {
  real: { label: 'Cháy thật', v: 1.6, a: 1, b: 0.8, blurb: 'Một rack bắt đầu cháy âm ỉ rồi lớn dần. Lửa chỉ tắt khi khí vào đủ nồng độ và giữ đủ lâu.' },
  dust1: { label: 'Bụi một vùng', v: 1, a: 0.8, b: 0.3, blurb: 'Thợ cắt khoan gần vùng A làm bụi bốc lên. Chỉ vùng A báo, không có cháy.' },
  dust2: { label: 'Bụi cả hai vùng', v: 1, a: 0.85, b: 0.85, blurb: 'Bụi dày lan cả hai vùng làm hai đầu báo cùng báo. Không có cháy, nhưng tủ vẫn đếm ngược.' },
};

export interface Ev { t: number; text: string; tone: Tone }

export interface GasSim {
  t: number;
  stage: Stage;
  fire: number;
  smoke: number;
  conc: number;
  remaining: number;
  latched: boolean;
  aSeen: boolean;
  bSeen: boolean;
  alarmAt: number | null;
  manual: boolean;
  abortPrev: boolean;
  abortUsed: boolean;
  dischAt: number | null;
  dischEnd: number | null;
  hot: boolean;
  extinguished: boolean;
  reignited: boolean;
  soakBroken: boolean;
  ventOn: boolean;
  pPos: number;
  pOut: boolean;
  pExposed: boolean;
  outcome: OutcomeId | null;
  events: Ev[];
}

export function agentOf(cfg: GasCfg): Agent { return AGENTS[cfg.agent]; }

/** Tổng tốc độ rò, 1/s. Thời gian giữ được trên mức dập cháy là ln(design/min) chia cho tốc độ này. */
export function leakRate(cfg: GasCfg): number {
  const a = agentOf(cfg);
  return Math.log(a.design / a.min) * invHold(cfg);
}

function invHold(cfg: GasCfg): number {
  return 1 / T_GOOD + (cfg.door ? 1 / T_DOOR : 0) + (cfg.damper ? 1 / T_DAMPER : 0) + (cfg.seals ? 1 / T_SEALS : 0);
}

/** Thời gian nồng độ còn trên mức dập cháy sau khi xả đủ, giây. Đây là điều phép thử độ kín (door fan test) dự đoán. */
export function holdSeconds(cfg: GasCfg): number { return 1 / invHold(cfg); }

export function levels(s: GasSim, cfg: GasCfg): { v: number; a: number; b: number } {
  const m = SCENARIOS[cfg.scenario];
  return { v: s.smoke * m.v, a: s.smoke * m.a, b: s.smoke * m.b };
}

export function smokeClear(s: GasSim, cfg: GasCfg): boolean {
  const l = levels(s, cfg);
  return l.a < CLEAR_ZONE && l.b < CLEAR_ZONE && l.v < ALERT;
}

export function initSim(cfg: GasCfg): GasSim {
  const real = cfg.scenario === 'real';
  return {
    t: 0, stage: 'normal', fire: real ? 1 : 0, smoke: real ? 1 : 0, conc: 0, remaining: cfg.delay,
    latched: false, aSeen: false, bSeen: false, alarmAt: null, manual: false, abortPrev: false, abortUsed: false,
    dischAt: null, dischEnd: null, hot: false, extinguished: false, reignited: false, soakBroken: false, ventOn: false,
    pPos: 0, pOut: !cfg.person, pExposed: false, outcome: null,
    events: [{ t: 0, text: real ? 'Phòng bình thường, một rack vừa bắt đầu âm ỉ nóng (chưa ai biết).' : 'Phòng bình thường, công việc thi công đang diễn ra gần phòng máy.', tone: 'info' }],
  };
}

function push(s: GasSim, text: string, tone: Tone = 'info'): void {
  s.events = [...s.events, { t: s.t, text, tone }];
}

/** Nồng độ không vượt mức thiết kế dù bước tích phân cuối chạy lố một chút. */
function clampConc(c: number, design: number): number {
  return Math.min(design, Math.max(0, c));
}

function startDischarge(n: GasSim, cfg: GasCfg): void {
  const a = agentOf(cfg);
  n.stage = 'discharge';
  n.dischAt = n.t;
  if (!n.pOut) {
    n.pExposed = true;
    push(n, 'Còn người trong phòng khi xả khí. Đây là lỗi nghiêm trọng nhất của quy trình sơ tán.', 'bad');
  }
  push(n, `XẢ KHÍ ${a.name}: bình mở, khí chạy trong ống tới các đầu phun trên trần.`, 'bad');
  push(n, 'Áp suất trong phòng tăng, cửa xả áp mở ra để phòng kín không bị phồng. Từ đây nút hủy không còn tác dụng.', 'info');
}

function finish(n: GasSim, outcome: OutcomeId, text: string, tone: Tone): void {
  n.stage = 'done';
  n.outcome = outcome;
  push(n, text, tone);
}

function tick(s: GasSim, cfg: GasCfg, h: number, abort: boolean): GasSim {
  const n: GasSim = { ...s };
  const a = agentOf(cfg);
  const k = leakRate(cfg);
  n.t = s.t + h;

  /* 1. Lửa và khói */
  if (n.fire > 0) {
    n.fire = Math.min(100, n.fire + FIRE_GROWTH * h);
  }
  const target = cfg.scenario === 'real' ? n.fire : n.t < 20 ? 22 : 0;
  if (target > n.smoke) n.smoke = Math.min(target, n.smoke + 4 * h);
  else n.smoke = Math.max(target, n.smoke - 1.5 * h);

  if (n.fire >= 100 && n.stage !== 'done') {
    finish(n, 'spread', 'Lửa lan khắp rack và sang hàng bên cạnh: khí không kịp vào, thiệt hại rất lớn.', 'bad');
    return n;
  }

  const lv = levels(n, cfg);

  /* 2. Người trong phòng */
  if (!n.pOut && n.alarmAt !== null) {
    const el = n.t - n.alarmAt;
    if (el > REACT_SEC) {
      n.pPos = Math.min(1, (el - REACT_SEC) / WALK_SEC);
      if (n.pPos >= 1) {
        n.pOut = true;
        push(n, 'Người cuối cùng đã ra khỏi phòng và đóng cửa.', 'ok');
      }
    }
  }

  /* 3. Phát hiện và báo động */
  const pre = n.stage === 'normal' || n.stage === 'alert' || n.stage === 'action' || n.stage === 'alarm';
  if (pre) {
    if (n.stage === 'normal' && lv.v >= ALERT) { n.stage = 'alert'; push(n, 'VESDA mức 1 (Alert): hút thấy khói rất nhẹ. NOC nên cử người đi kiểm tra.', 'warn'); }
    if (n.stage === 'alert' && lv.v >= ACTION) { n.stage = 'action'; push(n, 'VESDA mức 2 (Action): khói tăng. Cần có người tới phòng ngay.', 'warn'); }
    if (!n.aSeen && lv.a >= ZONE) { n.aSeen = true; push(n, 'Đầu báo vùng A báo động.', 'bad'); }
    if (!n.bSeen && lv.b >= ZONE) { n.bSeen = true; push(n, 'Đầu báo vùng B báo động.', 'bad'); }
    if (!n.latched && (n.aSeen || n.bSeen)) {
      n.latched = true;
      n.stage = 'alarm';
      n.alarmAt = n.t;
      push(n, 'Một vùng báo: tủ báo cháy chốt báo động (Fire 1), còi và đèn hoạt động, tín hiệu tới NOC và đội PCCC. Chưa xả vì mới có một vùng.', 'bad');
    }
    if (n.latched && n.aSeen && n.bSeen) {
      n.stage = 'countdown';
      n.remaining = cfg.delay;
      push(n, `Hai vùng cùng báo (xác nhận chéo, cross-zone): tủ xả khí bắt đầu đếm ngược ${cfg.delay} giây.`, 'bad');
      push(n, 'Dừng quạt cấp gió, đóng van gió chặn lửa, khóa cửa thoát hiểm mở, biển cảnh báo xả khí sáng.', 'info');
      if (cfg.damper) push(n, 'Van gió không đóng hết: phòng đang hở, khí xả vào sẽ thoát ra ngoài.', 'warn');
      if (cfg.door) push(n, 'Cửa đang bị chèn mở: phòng không kín.', 'warn');
    } else if (!n.latched && (n.stage === 'alert' || n.stage === 'action') && lv.v < ALERT * 0.7) {
      n.stage = 'normal';
      push(n, 'VESDA trở về bình thường.', 'info');
    }
  }

  /* 4. Đếm ngược */
  if (n.stage === 'countdown') {
    if (abort && !n.manual) {
      if (!n.abortPrev) push(n, 'Nút hủy được giữ: đồng hồ đếm ngược dừng. Hãy kiểm tra thật nhanh bằng camera.', 'warn');
      n.abortUsed = true;
    } else {
      if (n.abortPrev && !abort && !n.manual) {
        if (cfg.abortMode === 'restart') {
          n.remaining = cfg.delay;
          push(n, `Nhả nút hủy: tủ đếm lại từ đầu, ${cfg.delay} giây.`, 'warn');
        } else {
          push(n, 'Nhả nút hủy: tủ đếm tiếp từ chỗ đã dừng.', 'warn');
        }
      }
      n.remaining = Math.max(0, n.remaining - h);
    }
    n.abortPrev = abort;
    if (n.remaining <= 0) startDischarge(n, cfg);
  } else {
    n.abortPrev = false;
  }

  /* 5. Xả khí */
  if (n.stage === 'discharge' && n.dischAt !== null) {
    n.conc = clampConc(n.conc + (a.design / a.dischargeSec - k * n.conc) * h, a.design);
    if (n.t - n.dischAt >= a.dischargeSec) {
      n.stage = 'soak';
      n.dischEnd = n.t;
      push(n, `Xả xong. Nồng độ trong phòng khoảng ${n.conc.toFixed(1)}% (mục tiêu thiết kế ${a.design}%). Bắt đầu thời gian ngâm khí (soak).`, 'info');
    }
  } else if (n.stage === 'soak' || n.stage === 'ventilate') {
    n.conc = n.stage === 'ventilate' && n.ventOn ? n.conc * Math.exp(-VENT_RATE * h) : n.conc * Math.exp(-k * h);
  }

  /* 6. Lửa tắt, tái cháy */
  if (n.fire > 0 && n.conc >= a.min) {
    n.fire = 0;
    n.hot = true;
    n.extinguished = true;
    push(n, `Nồng độ vượt mức dập cháy (${a.min}%): lửa tắt. Bề mặt vẫn còn nóng nên cần giữ khí đủ lâu.`, 'ok');
  }
  if (n.hot && n.fire === 0 && n.stage === 'soak' && n.conc < a.min && !n.reignited) {
    n.soakBroken = true;
    n.reignited = true;
    n.fire = 6;
    push(n, 'Nồng độ rơi xuống dưới mức dập cháy trước khi hết thời gian ngâm: bề mặt nóng bắt lửa lại, tái cháy.', 'bad');
    finish(n, 'reignite', 'Tái cháy khi khí đã xả hết: không còn lớp dập cháy tự động, phải gọi đội cứu hỏa.', 'bad');
    return n;
  }
  if (!n.soakBroken && n.stage === 'soak' && n.conc < a.min && n.dischEnd !== null && n.t - n.dischEnd > 1 && cfg.scenario !== 'real') {
    n.soakBroken = true;
    push(n, 'Phòng không giữ được khí: nồng độ rơi xuống dưới mức dập cháy.', 'warn');
  }

  /* 7. Hết thời gian ngâm */
  if (n.stage === 'soak' && n.dischEnd !== null && n.t - n.dischEnd >= SOAK_SEC) {
    n.stage = 'ventilate';
    push(n, 'Hết thời gian ngâm (10 phút). Chưa ai được vào: chờ người có thẩm quyền đo và cho phép thông gió.', 'info');
  }

  /* 8. Thông gió xong */
  if (n.stage === 'ventilate' && n.ventOn && n.conc < 0.1) {
    n.conc = 0;
    if (cfg.scenario === 'real') finish(n, 'fire-out', 'Phòng đã thông gió, đo đạt, cho phép vào lại. Lửa tắt và không tái cháy.', 'ok');
    else finish(n, 'false-discharged', 'Phòng đã thông gió xong, nhưng không có cháy: đây là một lần xả nhầm.', 'bad');
  }

  return n;
}

/** Chạy mô hình thêm dt giây, chia nhỏ để tích phân ổn định. */
export function advance(s: GasSim, cfg: GasCfg, dt: number, abort: boolean): GasSim {
  let cur = s;
  let left = dt;
  while (left > 1e-9 && cur.stage !== 'done') {
    const h = Math.min(0.25, left);
    cur = tick(cur, cfg, h, abort);
    left -= h;
  }
  return cur;
}

export type Action = 'manual' | 'reset' | 'vent' | 'inspect';

export function inspectText(s: GasSim, cfg: GasCfg): string {
  if (cfg.scenario === 'real') {
    if (s.fire <= 0) return 'Camera: không thấy lửa, không thấy khói.';
    if (s.fire < 8) return 'Camera: khói mờ trên hàng rack thứ hai, chưa thấy lửa. Chưa thể kết luận là cháy, nhưng cũng chưa được phép bỏ qua.';
    return 'Camera: thấy lửa và khói ở rack D3. Đây là cháy thật, không được hủy xả.';
  }
  if (s.smoke > 5) return 'Camera: thợ đang cắt khoan gần cửa, bụi dày nhưng không thấy lửa, không có mùi khét. Đây là báo giả do bụi.';
  return 'Camera: bụi đã lắng, không thấy lửa, không thấy khói.';
}

export function act(s: GasSim, cfg: GasCfg, action: Action, abort = false): GasSim {
  if (s.stage === 'done') return s;
  const n: GasSim = { ...s };
  if (action === 'inspect') {
    push(n, inspectText(s, cfg), 'info');
    return n;
  }
  if (action === 'manual') {
    if (n.stage === 'discharge' || n.stage === 'soak' || n.stage === 'ventilate') {
      push(n, 'Đã xả rồi, nút xả tay không còn tác dụng.', 'info');
      return n;
    }
    n.manual = true;
    if (n.alarmAt === null) n.alarmAt = n.t;
    if (n.stage !== 'countdown') {
      n.stage = 'countdown';
      n.remaining = MANUAL_DELAY;
    } else {
      n.remaining = Math.min(n.remaining, MANUAL_DELAY);
    }
    push(n, `Nút xả tay được kéo: tủ rút còn ${MANUAL_DELAY} giây và bỏ qua nút hủy. Nhiều thiết kế có thời gian báo động ngắn như vậy.`, 'bad');
    return n;
  }
  if (action === 'reset') {
    if (n.stage !== 'alarm' && n.stage !== 'countdown') {
      push(n, 'Chưa có báo động để reset.', 'info');
      return n;
    }
    if (n.manual) {
      push(n, 'Đã kéo nút xả tay, không thể reset.', 'warn');
      return n;
    }
    if (n.stage === 'countdown' && !abort) {
      push(n, 'Không reset được: phải giữ nút hủy trước, rồi mới reset tủ.', 'warn');
      return n;
    }
    if (!smokeClear(n, cfg)) {
      push(n, 'Không reset được: đầu báo vẫn còn thấy khói, tín hiệu báo động còn.', 'warn');
      return n;
    }
    n.latched = false;
    n.aSeen = false;
    n.bSeen = false;
    n.abortPrev = false;
    if (cfg.scenario === 'dust2') {
      finish(n, 'false-saved', 'Tủ đã reset, không xả. Bạn đã chặn được một lần xả nhầm bằng cách xác nhận không có cháy, giữ nút hủy và chỉ reset khi sạch khói.', 'ok');
    } else {
      finish(n, 'cleared', 'Tủ đã reset. Vì chỉ một vùng báo nên không có đếm ngược, không cần hủy. Cặp hai đầu báo đã làm đúng việc của nó.', 'ok');
    }
    return n;
  }
  /* vent */
  if (n.stage !== 'ventilate') {
    push(n, 'Chưa tới lúc thông gió: phải qua thời gian ngâm và có người có thẩm quyền cho phép.', 'info');
    return n;
  }
  n.ventOn = true;
  push(n, 'Thông gió phòng bằng quạt hút riêng (người được phép đã đo và cho phép).', 'info');
  return n;
}

export const OUTCOMES: Record<OutcomeId, { title: string; tone: 'ok' | 'warn' | 'bad'; why: string }> = {
  'fire-out': { title: 'Dập tắt thành công', tone: 'ok', why: 'Khí đạt nồng độ dập cháy, phòng đủ kín giữ được hết thời gian ngâm nên lửa không bùng lại. Rồi mới thông gió và vào lại.' },
  reignite: { title: 'Tái cháy', tone: 'bad', why: 'Lửa tắt lúc đầu nhưng phòng rò khí quá nhanh. Bề mặt còn nóng nên khi nồng độ tụt xuống dưới mức dập cháy thì cháy lại. Thời gian ngâm tồn tại để chống đúng việc này.' },
  spread: { title: 'Cháy lan', tone: 'bad', why: 'Khí không vào đủ nồng độ trước khi lửa lớn lên. Nguyên nhân thường là giữ nút hủy quá lâu khi đang cháy thật, hoặc phòng rò đến mức khí không đạt được nồng độ.' },
  'false-saved': { title: 'Chặn được xả nhầm', tone: 'ok', why: 'Báo ở cả hai vùng nhưng không có cháy. Xác nhận bằng camera, giữ nút hủy và reset sau khi sạch khói đã tránh một lần xả tốn kém.' },
  'false-discharged': { title: 'Xả nhầm', tone: 'bad', why: 'Không có cháy nhưng khí vẫn bị xả: tốn bình khí phải nạp lại, thời gian ngừng khu vực, rủi ro cho người, và có thể kéo theo dừng dịch vụ. Tủ đã chốt đếm ngược nên khói tan đi không hủy được xả.' },
  cleared: { title: 'Báo giả, không xả', tone: 'ok', why: 'Một vùng báo là chưa đủ điều kiện xả. Đây chính là lý do phòng máy dùng xác nhận chéo giữa hai vùng.' },
};
