import { describe, expect, it } from 'vitest';
import { downtimeHours, formatDowntime, pue, dcie, threePhaseKw, threePhaseKva, airflowM3h, waterFlowM3h, batteryMinutes } from '../src/lib/calc.ts';
import { schedule } from '../src/lib/srs.ts';

describe('calc', () => {
  it('99.99% ngừng khoảng 52,6 phút mỗi năm', () => {
    expect(downtimeHours(99.99) * 60).toBeCloseTo(52.56, 1);
  });
  it('99.9% ngừng khoảng 8,76 giờ', () => {
    expect(downtimeHours(99.9)).toBeCloseTo(8.76, 2);
  });
  it('100% không ngừng, 0% ngừng cả năm', () => {
    expect(downtimeHours(100)).toBe(0);
    expect(downtimeHours(0)).toBe(8760);
  });
  it('PUE và DCiE', () => {
    expect(pue(1200, 800)).toBeCloseTo(1.5, 6);
    expect(dcie(1200, 800)).toBeCloseTo(66.67, 1);
    expect(pue(1000, 0)).toBeNaN();
  });
  it('định dạng thời gian', () => {
    expect(formatDowntime(0.5)).toContain('phút');
    expect(formatDowntime(2)).toContain('giờ');
  });
});

describe('srs', () => {
  const t = 1_000_000;
  it('thẻ mới trả lời Tốt hẹn 1 ngày', () => {
    const c = schedule(undefined, 'good', t);
    expect(c.interval).toBe(1);
    expect(c.due - t).toBe(86_400_000);
  });
  it('Tốt liên tiếp tăng dần khoảng cách', () => {
    const a = schedule(undefined, 'good', t);
    const b = schedule(a, 'good', t);
    const c = schedule(b, 'good', t);
    expect(b.interval).toBe(3);
    expect(c.interval).toBeGreaterThan(b.interval);
  });
  it('Lại đặt về đầu, tăng số lần quên, hẹn 10 phút', () => {
    const a = schedule(schedule(undefined, 'good', t), 'good', t);
    const b = schedule(a, 'again', t);
    expect(b.reps).toBe(0);
    expect(b.lapses).toBe(1);
    expect(b.due - t).toBe(600_000);
    expect(b.ease).toBeLessThan(a.ease);
  });
  it('độ dễ không xuống dưới 1,3', () => {
    let c = schedule(undefined, 'again', t);
    for (let i = 0; i < 20; i++) c = schedule(c, 'again', t);
    expect(c.ease).toBeGreaterThanOrEqual(1.3);
  });
});

describe('tính điện, gió, nước, ắc quy', () => {
  it('ba pha 400 V, 100 A, cosφ 0,9 ≈ 62,35 kW', () => {
    expect(threePhaseKw(400, 100, 0.9)).toBeCloseTo(62.35, 1);
    expect(threePhaseKva(400, 100)).toBeCloseTo(69.28, 1);
  });
  it('mang đi 10 kW với ΔT 12 K cần khoảng 2.488 m³/h gió', () => {
    expect(airflowM3h(10, 12)).toBeCloseTo(2487.6, 0);
    expect(Number.isNaN(airflowM3h(10, 0))).toBe(true);
  });
  it('mang đi 1000 kW với ΔT 5 K cần khoảng 172 m³/h nước', () => {
    expect(waterFlowM3h(1000, 5)).toBeCloseTo(172, 0);
  });
  it('ắc quy 2 dãy 100 Ah 480 V, dùng 80%, tải 100 kW, hiệu suất 95% ≈ 43,8 phút', () => {
    expect(batteryMinutes(2, 100, 480, 0.8, 100, 0.95)).toBeCloseTo(43.8, 0);
  });
});

import { mergeProgress } from '../src/lib/merge.ts';
import { cop, kwPerRt, eer, transformerIn, shortCircuitKa, kvarToCorrect, voltDrop3ph, parseSubnet, oversubscription } from '../src/lib/calc.ts';

describe('mergeProgress', () => {
  const card = (last: number) => ({ ease: 2.5, interval: 1, reps: 1, lapses: 0, due: last + 1, last });
  it('gộp bài đã học, thẻ ôn gần nhất và ngày học', () => {
    const a = { lessonsDone: { x: 5 }, cards: { q1: card(10), q2: card(20) }, studyDays: ['2026-01-02'] };
    const b = { lessonsDone: { x: 9, y: 1 }, cards: { q1: card(30), q3: card(5) }, studyDays: ['2026-01-01', '2026-01-02'] };
    const m = mergeProgress(a, b);
    expect(m.lessonsDone).toEqual({ x: 9, y: 1 });
    expect(m.cards.q1.last).toBe(30);
    expect(Object.keys(m.cards).sort()).toEqual(['q1', 'q2', 'q3']);
    expect(m.studyDays).toEqual(['2026-01-01', '2026-01-02']);
  });
});

describe('lạnh, điện nâng cao, mạng', () => {
  it('COP, kW/RT và EER nhất quán', () => {
    expect(cop(1000, 200)).toBeCloseTo(5, 6);
    expect(kwPerRt(1000, 200)).toBeCloseTo(0.7034, 3);
    expect(eer(1000, 200)).toBeCloseTo(17.06, 1);
  });
  it('máy biến áp 1600 kVA, 400 V, 6%', () => {
    expect(transformerIn(1600, 400)).toBeCloseTo(2309.4, 0);
    expect(shortCircuitKa(1600, 400, 6)).toBeCloseTo(38.49, 1);
  });
  it('bù công suất phản kháng', () => {
    expect(kvarToCorrect(100, 0.8, 1)).toBeCloseTo(75, 5);
    expect(kvarToCorrect(100, 0.9, 0.95)).toBeCloseTo(48.43 - 32.87, 1);
    expect(kvarToCorrect(100, 1.2, 1)).toBeNaN();
  });
  it('sụt áp ba pha: cáp đồng 95 mm², 100 m, 200 A, cosφ 0,9', () => {
    const dv = voltDrop3ph(200, 100, 95, 0.0225, 0.08, 0.9);
    expect(dv).toBeGreaterThan(5);
    expect(dv).toBeLessThan(9);
  });
  it('tính mạng con IPv4', () => {
    const s = parseSubnet('192.168.10.77', 26)!;
    expect(s.network).toBe('192.168.10.64');
    expect(s.broadcast).toBe('192.168.10.127');
    expect(s.mask).toBe('255.255.255.192');
    expect(s.wildcard).toBe('0.0.0.63');
    expect(s.first).toBe('192.168.10.65');
    expect(s.last).toBe('192.168.10.126');
    expect(s.hosts).toBe(62);
    expect(parseSubnet('10.0.0.1', 31)!.hosts).toBe(2);
    expect(parseSubnet('10.0.0.1', 32)!.hosts).toBe(1);
    expect(parseSubnet('10.0.0.0', 0)!.mask).toBe('0.0.0.0');
    expect(parseSubnet('300.1.1.1', 24)).toBeNull();
    expect(parseSubnet('1.2.3', 24)).toBeNull();
  });
  it('oversubscription 48 x 25G xuống, 6 x 100G lên = 2:1', () => {
    expect(oversubscription(48, 25, 6, 100)).toBeCloseTo(2, 6);
  });
});
