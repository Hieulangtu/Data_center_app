import { describe, expect, it } from 'vitest';
import { STORMS } from '../content/storms.ts';
import type { Storm } from '../content/storms.ts';
import { matchGroups, scoreStorm, secondsOf } from './storms.ts';
import type { Bucket, Group, StormAnswer } from './storms.ts';

/** Đáp án hoàn hảo, với tên nhóm tùy ý. */
function perfect(s: Storm, names: Group[]): StormAnswer {
  const g = Object.fromEntries(s.incidents.map((i, n) => [i.key, names[n]!])) as Record<string, Group>;
  return {
    assign: Object.fromEntries(s.alerts.map((a) => [a.id, a.inc === 'noise' ? 'noise' : g[a.inc]!])) as Record<string, Bucket>,
    roots: Object.fromEntries(s.incidents.map((i) => [g[i.key]!, i.root])),
    first: g[s.incidents.find((i) => i.order === 1)!.key]!,
    action: s.actions.findIndex((a) => a.verdict === 'best'),
  };
}

describe.each(STORMS.map((s) => [s.id, s] as const))('dữ liệu bão %s', (_id, s) => {
  it('mã không trùng, giờ tăng dần', () => {
    expect(new Set(s.alerts.map((a) => a.id)).size).toBe(s.alerts.length);
    const t = s.alerts.map((a) => secondsOf(a.at));
    expect(t).toEqual([...t].sort((a, b) => a - b));
  });
  it('mỗi cảnh báo thuộc một sự cố có thật hoặc là nhiễu, và có đủ cả hai loại', () => {
    const keys = new Set([...s.incidents.map((i) => i.key), 'noise']);
    for (const a of s.alerts) expect(keys.has(a.inc), a.id).toBe(true);
    for (const k of keys) expect(s.alerts.filter((a) => a.inc === k).length, k).toBeGreaterThan(1);
  });
  it('cảnh báo gốc là cảnh báo sớm nhất của sự cố', () => {
    for (const i of s.incidents) expect(s.alerts.find((a) => a.inc === i.key)!.id).toBe(i.root);
  });
  it('thứ tự xử lý là 1..n và có đúng một hành động tốt nhất', () => {
    expect(s.incidents.map((i) => i.order).sort()).toEqual(s.incidents.map((_, n) => n + 1));
    expect(s.actions.filter((a) => a.verdict === 'best')).toHaveLength(1);
  });
  it('đáp án đúng được 100 điểm dù đặt tên nhóm thế nào', () => {
    expect(scoreStorm(s, perfect(s, ['A', 'B'])).total).toBe(100);
    expect(scoreStorm(s, perfect(s, ['C', 'A'])).total).toBe(100);
  });
  it('dồn tất cả vào nhiễu thì không có điểm gốc, thứ tự, và liệt kê đủ cảnh báo bị bỏ sót', () => {
    const r = scoreStorm(s, { assign: Object.fromEntries(s.alerts.map((a) => [a.id, 'noise' as const])), roots: {}, first: null, action: null });
    expect(r.missed).toHaveLength(s.alerts.filter((a) => a.inc !== 'noise').length);
    expect(r.parts.root + r.parts.order + r.parts.action).toBe(0);
  });
});

describe('chấm bão cảnh báo', () => {
  const s = STORMS[0]!;
  it('gộp hai sự cố vào một nhóm thì chỉ sự cố lớn hơn được tính', () => {
    const assign = Object.fromEntries(s.alerts.map((a) => [a.id, a.inc === 'noise' ? 'noise' : 'A'])) as Record<string, Bucket>;
    expect(matchGroups(s, assign)).toEqual({ A: 'power' });
  });
  it('đuổi theo nhiễu được ghi riêng', () => {
    const p = perfect(s, ['A', 'B']);
    const r = scoreStorm(s, { ...p, assign: { ...p.assign, a10: 'A' } });
    expect(r.chased).toEqual(['a10']);
    expect(r.total).toBeLessThan(100);
  });
  it('chọn sai việc làm trước thì mất điểm thứ tự', () => {
    expect(scoreStorm(s, { ...perfect(s, ['A', 'B']), first: 'B' }).parts.order).toBe(0);
  });
});
