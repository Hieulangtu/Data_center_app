import { describe, expect, it } from 'vitest';
import { CASES } from '../content/cases-b.ts';
import { asksOf, caseScore, emptyCase, filterRows, fmtUtc, pickResult, rowUtc, table, textOk, timeline } from './caseLab.ts';
import type { AskPick, AskText } from './caseLab.ts';

describe('dữ liệu vụ việc', () => {
  for (const c of CASES) {
    it(`${c.id}: bảng đủ cột, mã dòng không trùng, dẫn chứng có thật`, () => {
      const ids = c.evidence.flatMap((e) => e.rows.map((r) => r.id));
      expect(new Set(ids).size).toBe(ids.length);
      for (const e of c.evidence) for (const r of e.rows) expect(r.c.length, r.id + r.c.join()).toBe(e.cols.length);
      const asks = asksOf(c);
      expect(new Set(asks.map((a) => a.id)).size).toBe(asks.length);
      for (const a of asks) {
        for (const p of a.proof) expect(ids, `${a.id} ${p}`).toContain(p);
        if (a.kind === 'text') expect(textOk(a, a.accept[0])).toBe(true);
        else { const n = a.options.filter((o) => o.ok).length; expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(a.options.length); if (a.kind === 'pick') expect(n).toBe(1); }
      }
    });
    it(`${c.id}: nguồn có giờ thì mọi dòng đọc được giờ`, () => {
      for (const e of c.evidence) if (e.tz !== null) for (const r of e.rows) expect(rowUtc(e, r), r.id).not.toBeNull();
    });
  }
  it('đáp án IP, tài khoản thật sự nằm trong bằng chứng', () => {
    for (const [cid, aid] of [['webshell', 'ip'], ['webshell', 'c2'], ['ransom', 'acct'], ['ransom', 'pid'], ['bmc', 'port'], ['bmc', 'reg'], ['bec', 'dom']]) {
      const c = CASES.find((x) => x.id === cid)!; const a = asksOf(c).find((x) => x.id === aid) as AskText;
      expect(c.evidence.some((e) => filterRows(e.rows, a.accept[0]).length > 0), aid).toBe(true);
    }
  });
  it('số dung lượng khớp phép tính', () => {
    expect(432013312 / 1048576).toBe(412);
    expect((41446711296 / 1073741824).toFixed(1)).toBe('38.6');
  });
});

describe('công cụ', () => {
  const rows = table('x', 'a# 2026-01-01 00:00:00 | SSH Accepted root\n2026-01-01 00:01:00 | web GET\n2026-01-01 00:02:00 | SSH Failed root');
  it('lọc VÀ, HOẶC, loại trừ, cụm từ', () => {
    expect(filterRows(rows, 'ssh root').length).toBe(2);
    expect(filterRows(rows, 'ssh -failed').map((r) => r.id)).toEqual(['x:a']);
    expect(filterRows(rows, 'accepted|get').length).toBe(2);
    expect(filterRows(rows, '"ssh failed"').length).toBe(1);
    expect(filterRows(rows, '  ').length).toBe(3);
  });
  it('đổi múi giờ và trừ lệch đồng hồ khi dựng dòng thời gian', () => {
    const bmc = CASES.find((c) => c.id === 'bmc')!;
    const st = { ...emptyCase(), pins: ['bmc:log', 'sw:up', 'door:mmr'], skew: { bmc: 7 } };
    const tl = timeline(bmc, st);
    expect(tl.map((t) => t.row.id)).toEqual(['door:mmr', 'sw:up', 'bmc:log']);
    expect(fmtUtc(tl[2].utc!)).toBe('2026-12-08 19:59:31');
  });
  it('chấm nhiều lựa chọn và điểm', () => {
    const a = asksOf(CASES[0]).find((x) => x.id === 'persist') as AskPick;
    expect(pickResult(a, [0, 1, 2]).ok).toBe(true);
    expect(pickResult(a, [0, 1, 2, 3])).toEqual({ ok: false, right: 3, need: 3, extra: 1 });
    expect(caseScore({ ...emptyCase(), wrong: 2, hints: ['a'] })).toBe(90);
  });
});
