import { describe, expect, it } from 'vitest';
import { mergeProgress } from './merge.ts';

const base = { lessonsDone: {}, cards: {}, studyDays: [] };

describe('gộp tiến độ: bản dựng thực hành', () => {
  it('dữ liệu cũ không có saves vẫn gộp được', () => {
    expect(mergeProgress(base, base).saves).toEqual({});
    expect(mergeProgress(base, { ...base, saves: { a: { t: 1, data: 'x' } } }).saves).toEqual({ a: { t: 1, data: 'x' } });
  });
  it('cùng khóa thì lấy bản lưu sau, khác khóa thì giữ cả hai', () => {
    const r = mergeProgress({ ...base, saves: { a: { t: 5, data: 'mới' }, b: { t: 1, data: 1 } } }, { ...base, saves: { a: { t: 2, data: 'cũ' }, c: { t: 1, data: 2 } } });
    expect(r.saves).toEqual({ a: { t: 5, data: 'mới' }, b: { t: 1, data: 1 }, c: { t: 1, data: 2 } });
  });
});
