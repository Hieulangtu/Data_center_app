import { describe, expect, it } from 'vitest';
import { computeCpm } from './cpm.ts';

describe('đường găng', () => {
  const tasks = [
    { id: 'A', name: 'a', dur: 3, pre: [] },
    { id: 'B', name: 'b', dur: 20, pre: ['A'] },
    { id: 'C', name: 'c', dur: 7, pre: ['A'] },
    { id: 'D', name: 'd', dur: 5, pre: ['A'] },
    { id: 'E', name: 'e', dur: 5, pre: ['B', 'C'] },
    { id: 'F', name: 'f', dur: 2, pre: ['E'] },
    { id: 'G', name: 'g', dur: 1, pre: ['F', 'D'] },
    { id: 'H', name: 'h', dur: 3, pre: ['G'] },
  ];
  it('tổng thời gian và slack của dự án mẫu', () => {
    const { rows, total } = computeCpm(tasks);
    expect(total).toBe(34);
    const slack = Object.fromEntries(rows.map((r) => [r.id, r.slack]));
    expect(slack).toEqual({ A: 0, B: 0, C: 13, D: 22, E: 0, F: 0, G: 0, H: 0 });
  });
  it('rút ngắn việc găng B đến mức đường găng chuyển sang C', () => {
    const { rows, total } = computeCpm(tasks.map((t) => (t.id === 'B' ? { ...t, dur: 5 } : t)));
    expect(total).toBe(3 + 7 + 5 + 2 + 1 + 3);
    expect(rows.find((r) => r.id === 'C')?.slack).toBe(0);
    expect(rows.find((r) => r.id === 'B')?.slack).toBe(2);
  });
});
