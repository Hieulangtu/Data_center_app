import { describe, expect, it } from 'vitest';
import { LESSONS, MODULES } from '../content/lessons/index.ts';
import { currentPart, splitLesson, splitTitle } from './lessonLayout.ts';

describe('bố cục bài học', () => {
  it('không làm rơi khối nào của bất kỳ bài nào', () => {
    for (const l of LESSONS) {
      const s = splitLesson(l.blocks);
      const views = [...s.intro, ...s.parts.flatMap((p) => p.blocks)];
      const n = views.reduce((a, v) => a + (v.t === 'links' ? v.items.length : 1), 0) + s.parts.length + (s.answer ? 1 : 0);
      expect(n, l.id).toBe(l.blocks.length);
      expect(l.blocks.at(-1)?.t, l.id).toBe('answer30');
    }
  });
  it('tách tên bài, và tên ngắn không trùng nhau trong cùng mô-đun', () => {
    expect(splitTitle('A: b c')).toEqual({ main: 'A', sub: 'B c' });
    expect(splitTitle('Không có')).toEqual({ main: 'Không có', sub: '' });
    for (const m of MODULES) {
      const names = LESSONS.filter((l) => l.module === m.id).map((l) => splitTitle(l.title).main);
      expect(new Set(names).size, m.id).toBe(names.length);
    }
  });
  it('tìm đúng phần đang đọc', () => {
    expect(currentPart([300, 900], 200, false)).toBe(-1);
    expect(currentPart([-400, 150, 900], 200, false)).toBe(1);
    expect(currentPart([-400, 150, 900], 200, true)).toBe(2);
  });
});
