import { describe, expect, it } from 'vitest';
import { EXPLOIT, EXPOSURE, FIRST_PARAMS, IMPACT, deadlines, sim3Gaps, ssvc, imageHours, pcapTbPerDay } from './cert.ts';

describe('SSVC deployer', () => {
  it('khớp các dòng mốc của bảng gốc', () => {
    expect(ssvc('none', 'small', false, 'low')).toBe('defer');
    expect(ssvc('none', 'open', true, 'very high')).toBe('out-of-cycle');
    expect(ssvc('poc', 'open', false, 'very high')).toBe('out-of-cycle');
    expect(ssvc('active', 'controlled', true, 'very high')).toBe('out-of-cycle');
    expect(ssvc('active', 'open', false, 'very high')).toBe('immediate');
    expect(ssvc('active', 'open', true, 'high')).toBe('immediate');
  });
  it('có đủ 72 kết quả, 3 immediate, và tăng mức nghiêm trọng thì không bao giờ giảm ưu tiên', () => {
    const rank = { defer: 0, scheduled: 1, 'out-of-cycle': 2, immediate: 3 };
    let n = 0, imm = 0;
    EXPLOIT.forEach((e, i) => EXPOSURE.forEach((x, j) => [false, true].forEach((a) => IMPACT.forEach((h, k) => {
      const r = rank[ssvc(e, x, a, h)]; n++; if (r === 3) imm++;
      if (i < 2) expect(rank[ssvc(EXPLOIT[i + 1], x, a, h)]).toBeGreaterThanOrEqual(r);
      if (j < 2) expect(rank[ssvc(e, EXPOSURE[j + 1], a, h)]).toBeGreaterThanOrEqual(r);
      if (k < 3) expect(rank[ssvc(e, x, a, IMPACT[k + 1])]).toBeGreaterThanOrEqual(r);
    }))));
    expect([n, imm]).toEqual([72, 3]);
  });
});
describe('SIM3 và mốc báo cáo', () => {
  it('đủ 11 tham số, thiếu hụt xếp từ lớn tới nhỏ', () => {
    expect(FIRST_PARAMS).toHaveLength(11);
    expect(sim3Gaps(Object.fromEntries(FIRST_PARAMS.map((p) => [p.id, p.min])))).toEqual([]);
    expect(sim3Gaps({ 'O-1': 3 })).toHaveLength(10);
  });
  it('24 và 72 giờ tính từ lúc phát hiện', () => {
    const t = new Date('2026-10-05T02:00:00Z');
    const d = deadlines(t, { serious: true, urgent: true, personal: false });
    expect(d.map((x) => (x.at.getTime() - t.getTime()) / 3_600_000)).toEqual([0, 24, 72]);
    expect(deadlines(t, { serious: false, urgent: false, personal: true })).toHaveLength(2);
  });
});

describe('ước lượng thu thập', () => {
  it('ổ 8 TB ở 180 MB/s kèm kiểm tra khoảng 24,7 giờ; 1 Gbps là 10,8 TB mỗi ngày', () => {
    expect(imageHours(8, 180, true)).toBeCloseTo(24.69, 1);
    expect(imageHours(8, 180, false)).toBeCloseTo(12.35, 1);
    expect(pcapTbPerDay(1)).toBeCloseTo(10.8, 5);
  });
});
