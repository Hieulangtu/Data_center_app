import { describe, expect, it } from 'vitest';
import { MISSIONS, autoCableAll, canPlace, effectiveAir, emptyRack, fillBlanks, inspect, missionDone, move, patchItem, patchLength, pduWatts, place, remove, simulate, survivors } from './rackLab.ts';
import type { RackState } from './rackLab.ts';

const ready = { level: true, anchor: true, earth: true };
const put = (s: RackState, list: [string, number][]) => list.reduce((st, [g, u]) => place(st, g, u), s);
const finish = (s: RackState) => {
  const c = autoCableAll(fillBlanks({ ...s, prep: ready }));
  return { ...c, items: c.items.map((x) => ({ ...x, labeled: true })) };
};
const mission = (id: string) => MISSIONS.find((m) => m.id === id)!;
const ids = (s: RackState) => inspect(s).map((i) => i.id);
const TOP: [string, number][] = [['leafE', 42], ['leafE', 41], ['oob', 40]];

describe('đặt thiết bị theo U', () => {
  it('không cho chồng nhau và không cho vượt đỉnh rack', () => {
    const s = place(emptyRack(), 'srv2u', 10);
    expect(canPlace(s, 'srv1u', 11)).toBe(false);
    expect(canPlace(s, 'srv1u', 12)).toBe(true);
    expect(canPlace(s, 'gpu8u', 36)).toBe(false);
    expect(canPlace(s, 'gpu8u', 35)).toBe(true);
  });
  it('dời máy được phép đè lên chỗ cũ của chính nó', () => {
    const s = place(emptyRack(), 'stor4u', 5);
    expect(move(s, s.items[0].uid, 6).items[0].u).toBe(6);
  });
  it('tháo switch thì cáp cắm vào nó cũng rời ra', () => {
    const s = autoCableAll(put(emptyRack(), [...TOP, ['srv1u', 1]]));
    const leaf = s.items.find((x) => x.gear === 'leafE')!;
    const srv = remove(s, leaf.uid).items.find((x) => x.gear === 'srv1u')!;
    expect(srv.net.filter((n) => n === null)).toHaveLength(1);
  });
  it('tấm che bị gỡ khi lắp máy vào đúng chỗ', () => {
    const s = place(fillBlanks(emptyRack()), 'srv2u', 3);
    expect(s.blanks).toHaveLength(40);
  });
});

describe('điện A/B', () => {
  it('định mức PDU: 230 V x 32 A = 7360 W; ba pha 32 A = 22080 W', () => {
    expect(pduWatts('1p32')).toBe(7360);
    expect(pduWatts('3p32')).toBe(22080);
  });
  it('bình thường chia đôi, mất nhánh A thì B gánh toàn bộ', () => {
    const s = autoCableAll(put(emptyRack(), [...TOP, ['srv2u', 1]]));
    const srv = s.items.find((x) => x.gear === 'srv2u')!;
    const b = srv.pwr[1]!.bank;
    const n = simulate(s).banks.B[b].amps;
    const f = simulate(s, { a: true }).banks.B[b].amps;
    expect(f).toBeGreaterThan(n);
    expect(survivors(s, { a: true }).lost).toEqual([]);
  });
  it('hai nguồn cùng một PDU thì mất PDU đó là tắt máy', () => {
    let s = autoCableAll(put(emptyRack(), [...TOP, ['srv1u', 1]]));
    const srv = s.items.find((x) => x.gear === 'srv1u')!;
    s = patchItem(s, srv.uid, { pwr: [{ pdu: 'A', bank: 0 }, { pdu: 'A', bank: 1 }] });
    expect(ids(s)).toContain('same-pdu');
    expect(survivors(s, { a: true }).lost).toContain(srv.uid);
  });
  it('tải trông an toàn lúc bình thường nhưng dồn sang một nhánh thì nhảy dây chuyền', () => {
    const s = autoCableAll(put(emptyRack({ coolKw: 20 }), [...TOP, ...Array.from({ length: 10 }, (_, i): [string, number] => ['srv2u', 1 + i * 2])]));
    expect(simulate(s).cascade).toEqual([]);
    expect(simulate(s, { a: true }).cascade.length).toBeGreaterThan(0);
    expect(ids(s)).toContain('failover');
  });
  it('máy GPU cần hai nguồn sống: mất một nhánh vẫn chạy nếu chia 2 + 2', () => {
    const s = autoCableAll(put(emptyRack({ depth: 1200, pdu: '3p32', coolKw: 15 }), [...TOP, ['gpu8u', 1]]));
    const gpu = s.items.find((x) => x.gear === 'gpu8u')!;
    expect(gpu.pwr.filter((o) => o?.pdu === 'A')).toHaveLength(2);
    expect(simulate(s, { b: true }).powered.has(gpu.uid)).toBe(true);
  });
});

describe('khí, cơ khí, mạng', () => {
  it('switch hút gió phía cổng, cổng quay ra sau thì ngược gió; xoay lại thì đúng', () => {
    const s = place(emptyRack(), 'leafI', 42);
    expect(effectiveAir(s.items[0])).toBe('b2f');
    expect(effectiveAir({ ...s.items[0], rev: true })).toBe('f2b');
  });
  it('máy GPU sâu 900 mm không vừa rack 1070, vừa rack 1200', () => {
    expect(ids(place(emptyRack(), 'gpu8u', 1))).toContain('depth');
    expect(ids(place(emptyRack({ depth: 1200 }), 'gpu8u', 1))).not.toContain('depth');
  });
  it('tủ đĩa nặng đặt cao bị báo lỗi, đặt thấp thì không', () => {
    expect(ids(place(emptyRack(), 'stor4u', 30))).toContain('heavy-high');
    expect(ids(place(emptyRack(), 'stor4u', 1))).not.toContain('heavy-high');
  });
  it('một switch chết: máy đấu hai switch vẫn còn mạng', () => {
    const s = autoCableAll(put(emptyRack(), [...TOP, ['srv1u', 1]]));
    const leaf = s.items.find((x) => x.gear === 'leafE')!;
    expect(survivors(s, { sw: leaf.uid }).lost).toEqual([]);
  });
  it('dây nhảy dài hơn khi hai thiết bị xa nhau', () => {
    const s = put(emptyRack(), [['leafE', 42], ['srv1u', 40], ['srv1u', 1]]);
    expect(patchLength(s.items[1], s.items[0])).toBeLessThan(patchLength(s.items[2], s.items[0]));
  });
});

describe('nhiệm vụ đều giải được', () => {
  it('rack đầu tiên', () => {
    const s = finish(put(mission('first').start(), [...TOP, ['srv1u', 1], ['srv1u', 2], ['srv1u', 3], ['srv1u', 4]]));
    expect(inspect(s).filter((i) => i.level !== 'tip')).toEqual([]);
    expect(missionDone(s, mission('first'))).toBe(true);
  });
  it('rack ảo hóa: PDU một pha không đủ, ba pha 16 A thì đủ', () => {
    const list: [string, number][] = [...TOP, ['stor4u', 1], ...Array.from({ length: 8 }, (_, i): [string, number] => ['srv2u', 5 + i * 2])];
    const base = put(mission('virt').start(), list);
    expect(missionDone(finish(base), mission('virt'))).toBe(false);
    const ok = finish({ ...base, pdu: '3p16' });
    expect(inspect(ok).filter((i) => i.level !== 'tip')).toEqual([]);
    expect(missionDone(ok, mission('virt'))).toBe(true);
  });
  it('rack GPU: cần rack 1200 và PDU ba pha 32 A', () => {
    const list: [string, number][] = [...TOP, ['gpu8u', 1], ['gpu8u', 9], ['srv1u', 17]];
    const ok = finish({ ...put(mission('gpu').start(), list), pdu: '3p32', depth: 1200 });
    expect(inspect(ok).filter((i) => i.level !== 'tip')).toEqual([]);
    expect(missionDone(ok, mission('gpu'))).toBe(true);
  });
  it('rack có lỗi: lúc đầu chứa đúng các lỗi đã cài, sửa xong thì đạt', () => {
    const s = mission('repair').start();
    for (const id of ['anchor', 'heavy-high', 'air', 'blank', 'same-pdu', 'same-sw', 'no-mgmt', 'label']) expect(ids(s)).toContain(id);
    const leafI = s.items.find((x) => x.gear === 'leafI')!;
    let t = remove(s, leafI.uid);
    t = place(t, 'leafE', 42);
    t = move(t, t.items.find((x) => x.gear === 'stor4u')!.uid, 10);
    t = { ...t, items: t.items.map((x) => ({ ...x, rev: false })) };
    expect(missionDone(finish(t), mission('repair'))).toBe(true);
  });
});
