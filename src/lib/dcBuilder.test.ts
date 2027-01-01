import { describe, expect, it } from 'vitest';
import { DC_MISSIONS, calc, canPut, dcDone, emptyDc, gradeDc, inhalesHot, inspectFloor, look, put, racksOf, runAll, sampleFloor } from './dcBuilder.ts';
import type { DcState } from './dcBuilder.ts';

const ids = (s: DcState) => inspectFloor(s).map((i) => i.id);
const pass = (s: DcState, id: string) => runAll(s).find((t) => t.id === id)!.pass;
const mission = (id: string) => DC_MISSIONS.find((m) => m.id === id)!;

const safe = { vesda: true, gas: true, leak: true, access: true, cctv: true, bms: true, compart: false };
const colo = (): DcState => sampleFloor(emptyDc({
  rackKw: 8, contain: 'hot', safe,
  power: { utility: 1, gens: 3, genKw: 150, fuelH: 24, paths: 2, mods: 2, modKw: 100, batteryMin: 5 },
  cool: { chillers: 3, chillerKw: 110, pumps: 3, loops: 2, crahKw: 60, buffer: false },
  net: { carriers: 2, entries: 2, spines: 2, dualTor: true },
}), 24, 5);

describe('mặt bằng', () => {
  it('không đặt chồng, không ra ngoài phòng, không chặn cửa', () => {
    const s = put(emptyDc(), 'rack', 5, 5, 'n');
    expect(canPut(s, 'rack', 5, 6, 'n')).toBe(false);
    expect(canPut(s, 'rack', 5, 15, 'n')).toBe(false);
    expect(canPut(s, 'rpp', 0, 14, 'n')).toBe(false);
  });
  it('đối mặt nhau thì tốt, quay cùng chiều thì dãy sau hút khí nóng của dãy trước', () => {
    const good = put(put(emptyDc(), 'rack', 5, 2, 's'), 'rack', 5, 6, 'n');
    expect(inhalesHot(good)).toHaveLength(0);
    expect(look(good, good.items[0], 'front').gap).toBe(2);
    const bad = put(put(emptyDc(), 'rack', 5, 2, 'n'), 'rack', 5, 6, 'n');
    expect(inhalesHot(bad).map((i) => i.uid)).toEqual([2]);
  });
  it('trộn khí làm tăng lạnh cần cấp và PUE', () => {
    const good = put(put(emptyDc(), 'rack', 5, 2, 's'), 'rack', 5, 6, 'n');
    const bad = put(put(emptyDc(), 'rack', 5, 2, 'n'), 'rack', 5, 6, 'n');
    expect(calc(bad).crahNeed).toBeGreaterThan(calc(good).crahNeed);
    expect(calc(bad).pue).toBeGreaterThan(calc(good).pue);
  });
  it('thiếu chỗ phía trước và bịt kín đường vào đều bị báo', () => {
    expect(ids(put(put(emptyDc(), 'rack', 5, 2, 's'), 'rack', 5, 5, 'n'))).toContain('front');
    // Một bức tường rack chắn ngang phòng: phía trên không có lối vào
    let s = emptyDc();
    for (let c = 0; c < 20; c++) s = put(s, 'rack', c, 8, 'n');
    expect(ids(s)).toContain('haul');
  });
});

describe('thử sự cố', () => {
  it('mất lưới: không máy phát hoặc không ắc quy thì tắt', () => {
    const s = colo();
    expect(pass(s, 'grid')).toBe(true);
    expect(pass({ ...s, power: { ...s.power, gens: 0 } }, 'grid')).toBe(false);
    expect(pass({ ...s, power: { ...s.power, batteryMin: 0 } }, 'grid')).toBe(false);
  });
  it('hai nhà mạng chung một lối vào vẫn mất mạng khi đứt cáp', () => {
    const s = colo();
    expect(pass({ ...s, net: { ...s.net, entries: 1 } }, 'carrier')).toBe(false);
  });
  it('2N chỉ đúng khi MỖI đường đủ gánh toàn bộ tải', () => {
    const s = colo();
    expect(pass(s, 'path')).toBe(true);
    const half = { ...s, power: { ...s.power, mods: 1 } };
    expect(pass(half, 'base')).toBe(true);
    expect(pass(half, 'path')).toBe(false);
  });
  it('chiller đủ nhưng thiếu bơm thì vẫn hỏng', () => {
    const s = colo();
    expect(pass({ ...s, cool: { ...s.cool, pumps: 2 } }, 'pump')).toBe(false);
  });
});

describe('đề bài giải được', () => {
  it('phòng máy doanh nghiệp đạt N+1', () => {
    const s = sampleFloor(emptyDc({
      rackKw: 4, contain: 'cold', safe,
      power: { utility: 1, gens: 2, genKw: 100, fuelH: 12, paths: 1, mods: 3, modKw: 25, batteryMin: 5 },
      cool: { chillers: 2, chillerKw: 50, pumps: 2, loops: 1, crahKw: 40, buffer: false },
    }), 10, 3);
    expect(racksOf(s)).toHaveLength(10);
    expect(inspectFloor(s).filter((i) => i.level === 'err')).toEqual([]);
    expect(gradeDc(s).level).toBe(2);
    expect(dcDone(s, mission('small'))).toBe(true);
  });
  it('phòng cho thuê đạt mức bảo trì không ngừng, kể cả với ngân sách siết', () => {
    const s = colo();
    expect(racksOf(s)).toHaveLength(24);
    expect(inspectFloor(s)).toEqual([]);
    expect(gradeDc(s)).toMatchObject({ level: 3 });
    expect(calc(s).cost).toBeLessThanOrEqual(230);
    expect(dcDone(s, mission('lean'))).toBe(true);
  });
  it('đề siết ngân sách không đạt nếu mua dư mọi thứ', () => {
    const s = colo();
    const fat = { ...s, power: { ...s.power, utility: 2, gens: 4, genKw: 250, mods: 4, batteryMin: 15 } };
    expect(dcDone(fat, mission('colo'))).toBe(true);
    expect(dcDone(fat, mission('lean'))).toBe(false);
  });
});
