import { describe, expect, it } from 'vitest';
import { penLights, sizeBranch, starter, switchState, voltsBetween } from './homeElec.ts';
import { FAULTS } from '../features/lesson/homeFaults.ts';

describe('chọn dây và aptomat', () => {
  it('đèn nhỏ dùng dây 1,5 và aptomat 6 A', () => {
    const r = sizeBranch({ powerW: 600, cosPhi: 1, lengthM: 15 });
    expect([r.wireMm2, r.breakerA]).toEqual([1.5, 6]);
  });
  it('bình nóng lạnh 2500 W dùng dây 2,5 và aptomat 16 A', () => {
    const r = sizeBranch({ powerW: 2500, cosPhi: 1, lengthM: 15 });
    expect([r.wireMm2, r.breakerA]).toEqual([2.5, 16]);
  });
  it('đường dây dài phải tăng cỡ dây vì sụt áp', () => {
    const near = sizeBranch({ powerW: 3000, cosPhi: 1, lengthM: 10 });
    const far = sizeBranch({ powerW: 3000, cosPhi: 1, lengthM: 60 });
    expect(far.wireMm2!).toBeGreaterThan(near.wireMm2!);
    expect(far.upsizedForDrop).toBe(true);
    expect(far.dropPct!).toBeLessThanOrEqual(3);
  });
  it('tải quá lớn thì không đưa ra cỡ nào', () => {
    expect(sizeBranch({ powerW: 12000, cosPhi: 1, lengthM: 10 }).wireMm2).toBeNull();
  });
});

describe('công tắc', () => {
  it('công tắc đặt ở dây nguội: tắt đèn nhưng đui vẫn có điện', () => {
    expect(switchState('one-wrong', false, false)).toEqual({ lampOn: false, holderLive: true });
    expect(switchState('one', false, false)).toEqual({ lampOn: false, holderLive: false });
  });
  it('đèn cầu thang: đổi một công tắc bất kỳ thì đèn đổi trạng thái', () => {
    for (const a of [false, true]) for (const b of [false, true]) {
      expect(switchState('stair', !a, b).lampOn).toBe(!switchState('stair', a, b).lampOn);
      expect(switchState('stair', a, !b).lampOn).toBe(!switchState('stair', a, b).lampOn);
    }
  });
});

describe('đo ổ cắm', () => {
  it('đứt trung tính: hai lỗ 0 V với nhau nhưng bút sáng cả hai', () => {
    expect(voltsBetween('broken-n', 'L', 'N')).toBe(0);
    expect([penLights('broken-n', 'L'), penLights('broken-n', 'N')]).toEqual([true, true]);
  });
  it('đấu ngược: đo L-N vẫn 220 V nên phải đo với đất', () => {
    expect(voltsBetween('swapped', 'L', 'N')).toBe(220);
    expect(voltsBetween('swapped', 'L', 'PE')).toBe(0);
  });
  it('mất nối đất: L-PE không còn điện áp', () => {
    expect(voltsBetween('broken-pe', 'L', 'PE')).toBe(0);
    expect(voltsBetween('broken-pe', 'L', 'N')).toBe(220);
  });
});

describe('khởi động từ', () => {
  const base = { power: true, startPressed: false, stopPressed: false, tripped: false, selfHold: true };
  it('nhả nút ON vẫn chạy nhờ tự giữ', () => {
    const on = starter(false, { ...base, startPressed: true });
    expect(starter(on, base)).toBe(true);
    expect(starter(on, { ...base, selfHold: false })).toBe(false);
  });
  it('OFF, rơ-le nhiệt và mất điện đều làm dừng, có điện lại không tự chạy', () => {
    expect(starter(true, { ...base, stopPressed: true })).toBe(false);
    expect(starter(true, { ...base, tripped: true })).toBe(false);
    const off = starter(true, { ...base, power: false });
    expect(starter(off, base)).toBe(false);
  });
});

describe('tình huống tìm lỗi', () => {
  it('mỗi tình huống có đúng một kết luận đúng', () => {
    for (const f of FAULTS) expect(f.options.filter((o) => o.right)).toHaveLength(1);
  });
});
