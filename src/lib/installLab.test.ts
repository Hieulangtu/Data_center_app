import { describe, expect, it } from 'vitest';
import { firstWrong, hk, holeMm, judgeLift, judgeMulti, judgePost, liftFor, requiredHoles, score, tilt } from './installLab.ts';
import { JOBS, STEP_ORDER } from '../content/installJobs.ts';

const job = JOBS.find((j) => j.mount === 'rail')!;

describe('lỗ bắt theo EIA-310', () => {
  it('khoảng cách 15,875 - 15,875 - 12,7 mm lặp lại mỗi 44,45 mm', () => {
    expect(holeMm(1, 1) - holeMm(1, 0)).toBeCloseTo(15.875);
    expect(holeMm(1, 2) - holeMm(1, 1)).toBeCloseTo(15.875);
    expect(holeMm(2, 0) - holeMm(1, 2)).toBeCloseTo(12.7);
    expect(holeMm(2, 0) - holeMm(1, 0)).toBeCloseTo(44.45);
  });
  it('nhận ra từng kiểu sai', () => {
    const u = job.u;
    expect(judgePost(job, [hk(u, 0), hk(u, 2)])).toBe('ok');
    expect(judgePost(job, [hk(u, 2), hk(u + 1, 0)])).toBe('cross');
    expect(judgePost(job, [hk(u, 0), hk(u, 1)])).toBe('shift');
    expect(judgePost(job, [hk(u + 1, 0), hk(u + 1, 2)])).toBe('wrongU');
    expect(judgePost(job, [hk(u, 0)])).toBe('count');
  });
  it('ray bắt bốn trụ, tai bắt vít hai trụ trước; lệch trụ thì nghiêng', () => {
    expect(requiredHoles(job).posts).toHaveLength(4);
    expect(requiredHoles(JOBS.find((j) => j.mount === 'ears')!).posts).toEqual(['fl', 'fr']);
    expect(tilt({ fl: [hk(5, 0)], rl: [hk(6, 0)] })).toBe(1);
  });
});

describe('nâng và chấm điểm', () => {
  it('theo dải cân nặng', () => {
    expect([12, 18, 31.9, 32, 54, 55].map(liftFor)).toEqual(['one', 'two', 'two', 'three', 'three', 'device']);
    expect(judgeLift(62, 'two').ok).toBe(false);
    expect(judgeLift(28, 'device').ok).toBe(true);
  });
  it('câu chọn nhiều và câu xếp thứ tự', () => {
    const o = [{ id: 'a', text: '', good: true, why: '' }, { id: 'b', text: '', good: false, why: '' }];
    expect(judgeMulti(o, ['a']).ok).toBe(true);
    expect(judgeMulti(o, ['b'])).toMatchObject({ ok: false, wrong: [{ id: 'b' }], missed: [{ id: 'a' }] });
    expect(firstWrong(['x', 'y'], ['x', 'y'])).toBe(-1);
    expect(firstWrong(['x', 'y'], ['y', 'x'])).toBe(0);
    expect(score(2, 1)).toBe(78);
    expect(score(50, 1)).toBe(0);
  });
  it('mỗi phiếu việc nằm gọn trong rack 42U và có đáp án cáp', () => {
    for (const j of JOBS) { expect(j.u + j.h - 1).toBeLessThanOrEqual(42); expect(j.cables.length).toBeGreaterThan(2); if (j.mount === 'ears') expect(j.h).toBe(1); }
    expect(new Set(STEP_ORDER).size).toBe(STEP_ORDER.length);
  });
});
