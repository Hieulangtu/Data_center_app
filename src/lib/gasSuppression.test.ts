import { describe, expect, it } from 'vitest';
import { AGENTS, DEFAULT_CFG, SOAK_SEC, act, advance, holdSeconds, initSim, smokeClear } from './gasSuppression.ts';
import type { GasCfg, GasSim } from './gasSuppression.ts';

interface Policy {
  abort?: (s: GasSim) => boolean;
  /** Gọi mỗi bước, trả về trạng thái sau khi làm thêm hành động. */
  after?: (s: GasSim, abort: boolean) => GasSim;
}

function run(cfg: GasCfg, p: Policy = {}, maxT = 4000): GasSim {
  let s = initSim(cfg);
  while (s.stage !== 'done' && s.t < maxT) {
    const abort = p.abort ? p.abort(s) : false;
    s = advance(s, cfg, 0.25, abort);
    if (p.after) s = p.after(s, abort);
    if (s.stage === 'ventilate' && !s.ventOn) s = act(s, cfg, 'vent');
  }
  return s;
}

const stagesSeen = (s: GasSim) => s.events.map((e) => e.text).join('\n');

describe('mô hình chữa cháy khí: số liệu tác nhân', () => {
  it('nồng độ thiết kế nằm giữa mức dập cháy và mức NOAEL', () => {
    for (const a of Object.values(AGENTS)) {
      expect(a.design).toBeGreaterThan(a.min);
      expect(a.design).toBeLessThanOrEqual(a.noael);
    }
  });
  it('phòng kín giữ được hơn thời gian ngâm, cửa mở thì không', () => {
    expect(holdSeconds(DEFAULT_CFG)).toBeGreaterThanOrEqual(SOAK_SEC);
    expect(holdSeconds({ ...DEFAULT_CFG, door: true })).toBeLessThan(SOAK_SEC);
    expect(holdSeconds({ ...DEFAULT_CFG, seals: true })).toBeLessThan(SOAK_SEC);
    expect(holdSeconds({ ...DEFAULT_CFG, door: true, damper: true, seals: true })).toBeLessThan(holdSeconds({ ...DEFAULT_CFG, door: true }));
  });
});

describe('cháy thật', () => {
  it('phòng kín, không hủy: dập tắt, người ra kịp, ngâm đủ', () => {
    const s = run(DEFAULT_CFG);
    expect(s.outcome).toBe('fire-out');
    expect(s.pExposed).toBe(false);
    expect(s.soakBroken).toBe(false);
    expect(s.extinguished).toBe(true);
    expect(stagesSeen(s)).toContain('xác nhận chéo');
  });

  it('dập được với cả ba loại khí khi phòng kín', () => {
    for (const agent of ['hfc227', 'fk5112', 'ig541'] as const) {
      expect(run({ ...DEFAULT_CFG, agent }).outcome).toBe('fire-out');
    }
  });

  it('trễ quá ngắn thì người chưa ra kịp lúc xả', () => {
    const s = run({ ...DEFAULT_CFG, delay: 10 });
    expect(s.pExposed).toBe(true);
  });

  it('trễ đủ dài thì người ra kịp', () => {
    const s = run({ ...DEFAULT_CFG, delay: 30 });
    expect(s.pExposed).toBe(false);
  });

  it('cửa chèn mở: lửa tắt lúc đầu nhưng tái cháy vì không giữ được khí', () => {
    const s = run({ ...DEFAULT_CFG, door: true });
    expect(s.outcome).toBe('reignite');
    expect(s.reignited).toBe(true);
  });

  it('lỗ xuyên tường chưa trám: không giữ đủ 10 phút nên tái cháy', () => {
    const s = run({ ...DEFAULT_CFG, seals: true });
    expect(s.outcome).toBe('reignite');
  });

  it('giữ nút hủy mãi khi đang cháy thật: cháy lan', () => {
    const s = run(DEFAULT_CFG, { abort: () => true });
    expect(s.outcome).toBe('spread');
    expect(s.dischAt).toBeNull();
  });

  it('chỉ hủy một lúc ngắn thì vẫn xả và vẫn dập được (kiểu tiếp tục đếm)', () => {
    let start: number | null = null;
    const s = run(DEFAULT_CFG, {
      abort: (x) => {
        if (x.stage !== 'countdown') return false;
        start ??= x.t;
        return x.t - start < 5;
      },
    });
    expect(s.abortUsed).toBe(true);
    expect(s.outcome).toBe('fire-out');
  });

  it('kiểu đếm lại từ đầu: nhả nút hủy thì đồng hồ về giá trị đầu', () => {
    const cfg: GasCfg = { ...DEFAULT_CFG, abortMode: 'restart' };
    let s = initSim(cfg);
    while (s.stage !== 'countdown') s = advance(s, cfg, 0.25, false);
    s = advance(s, cfg, 10, false);
    expect(s.remaining).toBeLessThan(cfg.delay - 9);
    s = advance(s, cfg, 1, true);
    s = advance(s, cfg, 0.25, false);
    expect(s.remaining).toBeGreaterThan(cfg.delay - 1);
  });

  it('xả tay bỏ qua nút hủy và xả sau vài giây', () => {
    const cfg = { ...DEFAULT_CFG, scenario: 'dust1' as const };
    let s = initSim(cfg);
    s = act(s, cfg, 'manual');
    s = advance(s, cfg, 4, true);
    expect(s.stage).toBe('discharge');
  });

  it('khi cửa mở và van gió hở, khí trơ không bao giờ đạt mức dập cháy', () => {
    const s = run({ ...DEFAULT_CFG, agent: 'ig541', door: true, damper: true, seals: true });
    expect(s.outcome).toBe('spread');
  });
});

describe('báo giả do bụi', () => {
  it('chỉ một vùng báo: không đếm ngược, reset khi sạch khói', () => {
    const cfg: GasCfg = { ...DEFAULT_CFG, scenario: 'dust1' };
    let s = initSim(cfg);
    let sawCountdown = false;
    while (!smokeClear(s, cfg) || s.t < 25) {
      s = advance(s, cfg, 0.25, false);
      if (s.stage === 'countdown') sawCountdown = true;
      if (s.t > 200) break;
    }
    expect(sawCountdown).toBe(false);
    expect(s.stage).toBe('alarm');
    s = act(s, cfg, 'reset');
    expect(s.outcome).toBe('cleared');
  });

  it('không reset được khi còn khói', () => {
    const cfg: GasCfg = { ...DEFAULT_CFG, scenario: 'dust1' };
    let s = initSim(cfg);
    s = advance(s, cfg, 8, false);
    expect(s.stage).toBe('alarm');
    const before = s.stage;
    s = act(s, cfg, 'reset');
    expect(s.stage).toBe(before);
    expect(s.outcome).toBeNull();
  });

  it('hai vùng báo, không làm gì: xả nhầm dù khói đã tan', () => {
    const s = run({ ...DEFAULT_CFG, scenario: 'dust2' });
    expect(s.outcome).toBe('false-discharged');
    expect(s.extinguished).toBe(false);
  });

  it('hai vùng báo, giữ nút hủy rồi reset sau khi sạch khói: chặn được xả nhầm', () => {
    const cfg: GasCfg = { ...DEFAULT_CFG, scenario: 'dust2' };
    let s = initSim(cfg);
    while (s.stage !== 'countdown') s = advance(s, cfg, 0.25, false);
    // giữ nút hủy cho tới khi khói tan hết
    let guard = 0;
    while (!smokeClear(s, cfg) && guard++ < 2000) s = advance(s, cfg, 0.25, true);
    expect(s.stage).toBe('countdown');
    expect(s.dischAt).toBeNull();
    s = act(s, cfg, 'reset', true);
    expect(s.outcome).toBe('false-saved');
  });

  it('reset trong lúc đếm ngược mà không giữ nút hủy thì bị từ chối', () => {
    const cfg: GasCfg = { ...DEFAULT_CFG, scenario: 'dust2' };
    let s = initSim(cfg);
    while (s.stage !== 'countdown') s = advance(s, cfg, 0.25, false);
    s = act(s, cfg, 'reset', false);
    expect(s.stage).toBe('countdown');
  });
});
