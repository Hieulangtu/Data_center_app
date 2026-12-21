import { describe, expect, it } from 'vitest';
import { OWNERS, PRIORITY_MATRIX, SHIFTS, priorityOf } from '../content/tickets.ts';
import type { Owner, Ticket } from '../content/tickets.ts';
import { MAX_PER_TICKET, clockLabel, deadlineOf, initialClock, nextClock, scorePriority, scoreShift, scoreTicket, simulate, waiting } from './tickets.ts';

const all = SHIFTS.flatMap((s) => s.tickets);

describe('dữ liệu ticket NOC', () => {
  it('mã ticket và mã ca không trùng', () => {
    expect(new Set(all.map((t) => t.id)).size).toBe(all.length);
    expect(new Set(SHIFTS.map((s) => s.id)).size).toBe(SHIFTS.length);
  });

  it('mức ưu tiên khai báo khớp ma trận tác động x mức khẩn', () => {
    for (const t of all) expect(priorityOf(t.impact, t.urgency), t.id).toBe(t.priority);
  });

  it('ma trận trùng với ma trận trong công cụ của bài', () => {
    expect(PRIORITY_MATRIX).toEqual([[1, 2, 3], [2, 3, 4], [3, 4, 4]]);
  });

  it('mỗi ticket có đúng một đáp án tốt nhất và ít nhất ba phương án', () => {
    for (const t of all) {
      expect(t.actions.filter((a) => a.verdict === 'best').length, t.id).toBe(1);
      expect(t.actions.length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.actions.some((a) => a.verdict === 'bad'), t.id).toBe(true);
    }
  });

  it('người nhận hợp lệ và không lặp lại trong alsoOk', () => {
    for (const t of all) {
      expect(OWNERS[t.owner], t.id).toBeDefined();
      for (const o of t.alsoOk ?? []) {
        expect(OWNERS[o as Owner], t.id).toBeDefined();
        expect(o, t.id).not.toBe(t.owner);
      }
    }
  });

  it('mỗi ca có 6 ticket, có việc ngay từ đầu và đúng một P1 đến sau lúc bắt đầu', () => {
    for (const s of SHIFTS) {
      expect(s.tickets.length, s.id).toBe(6);
      expect(initialClock(s), s.id).toBe(0);
      const p1 = s.tickets.filter((t) => t.priority === 1);
      expect(p1.length, s.id).toBe(1);
      expect(p1[0]!.arrive, s.id).toBeGreaterThan(0);
      expect(s.tickets.filter((t) => t.arrive === 0).length, s.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('mỗi ca có ít nhất một ticket P1, P2 và P4', () => {
    for (const s of SHIFTS) {
      const ps = new Set(s.tickets.map((t) => t.priority));
      expect(ps.has(1) && ps.has(2) && ps.has(4), s.id).toBe(true);
    }
  });

  it('mọi dòng dữ liệu có giờ và nội dung, không dùng gạch dài', () => {
    const text = JSON.stringify(SHIFTS);
    expect(text.includes('\u2014')).toBe(false);
    for (const t of all) for (const l of t.lines) { expect(l.time.length).toBeGreaterThan(0); expect(l.text.length).toBeGreaterThan(0); }
  });
});

describe('đồng hồ và hàng đợi', () => {
  it('đổi giờ ca', () => {
    expect(clockLabel('02:00', 0)).toBe('02:00');
    expect(clockLabel('02:00', 7)).toBe('02:07');
    expect(clockLabel('23:50', 20)).toBe('00:10');
  });

  it('chỉ thấy ticket đã đến và chưa làm', () => {
    const s = SHIFTS[0]!;
    expect(waiting(s, 0, new Set()).map((t) => t.arrive)).toEqual([0, 0, 0]);
    expect(waiting(s, 5, new Set(['INC-3101'])).map((t) => t.id)).toContain('INC-3104');
    expect(waiting(s, 5, new Set(['INC-3101'])).map((t) => t.id)).not.toContain('INC-3101');
  });

  it('hàng đợi trống thì đồng hồ nhảy đến ticket kế tiếp', () => {
    const s = { ...SHIFTS[0]!, tickets: [{ ...SHIFTS[0]!.tickets[0]!, arrive: 0 }, { ...SHIFTS[0]!.tickets[1]!, arrive: 20 }] };
    expect(nextClock(s, 5, new Set([s.tickets[0]!.id]))).toBe(20);
  });

  it('hạn phản hồi chỉ áp cho P1 và P2', () => {
    for (const t of all) {
      const d = deadlineOf(t);
      if (t.priority <= 2) expect(d, t.id).not.toBeNull();
      else expect(d, t.id).toBeNull();
    }
  });
});

describe('chấm điểm', () => {
  it('mức ưu tiên: đúng, quá tay, đánh giá thấp', () => {
    expect(scorePriority(1, 1)).toMatchObject({ pts: 4, kind: 'exact' });
    expect(scorePriority(1, 2)).toMatchObject({ pts: 2, kind: 'over' });
    expect(scorePriority(3, 2)).toMatchObject({ pts: 1, kind: 'under', danger: false });
    expect(scorePriority(3, 1)).toMatchObject({ pts: 0, kind: 'under', danger: true });
    expect(scorePriority(1, 4)).toMatchObject({ pts: 0, kind: 'over', danger: false });
  });

  it('một ticket làm hoàn hảo và đúng hạn được điểm tối đa', () => {
    const t = all.find((x) => x.id === 'INC-3104')!;
    const best = t.actions.findIndex((a) => a.verdict === 'best');
    const s = scoreTicket(t, { prio: 1, owner: t.owner, action: best, start: 5, end: 10 });
    expect(s.total).toBe(MAX_PER_TICKET);
    expect(s.late).toBe(false);
  });

  it('quá hạn P1 mất điểm đúng hạn nhưng vẫn được các điểm khác', () => {
    const t = all.find((x) => x.id === 'INC-3104')!;
    const best = t.actions.findIndex((a) => a.verdict === 'best');
    const s = scoreTicket(t, { prio: 1, owner: t.owner, action: best, start: 20, end: 25 });
    expect(s.late).toBe(true);
    expect(s.total).toBe(MAX_PER_TICKET - 2);
  });
});

describe('thiết kế hàng đợi: thứ tự xử lý quan trọng', () => {
  const byArrival = (q: Ticket[]) => q[0]!;
  const byPriority = (q: Ticket[]) => [...q].sort((a, b) => a.priority - b.priority || a.arrive - b.arrive)[0]!;

  it('làm theo thứ tự đến: P1 bị quá hạn ở mọi ca', () => {
    for (const s of SHIFTS) {
      const r = simulate(s, byArrival);
      const p1 = s.tickets.find((t) => t.priority === 1)!;
      expect(scoreTicket(p1, r.done[p1.id]!).late, s.id).toBe(true);
    }
  });

  it('làm P1 rồi P2 trước: không ticket nào quá hạn và điểm tối đa', () => {
    for (const s of SHIFTS) {
      const r = simulate(s, byPriority);
      const sc = scoreShift(s, r.done);
      expect(sc.late, s.id).toBe(0);
      expect(sc.pct, s.id).toBe(100);
    }
  });
});
