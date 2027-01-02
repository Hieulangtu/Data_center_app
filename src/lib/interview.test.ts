import { describe, expect, it } from 'vitest';
import { LESSON_BY_ID, QUESTIONS } from '../content/index.ts';
import { CLOSER, MINUTES, OPENER, ROLES, buildRound, mmss, paceOf, poolFor, summarize } from './interview.ts';
import { schedule } from './srs.ts';

const moduleOf = (id: string) => LESSON_BY_ID[id]?.module;
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

describe('vòng phỏng vấn', () => {
  for (const role of ROLES) {
    for (const minutes of MINUTES) {
      it(`${role.id} ${minutes} phút: vừa giờ, không trùng, từ dễ tới khó`, () => {
        const round = buildRound(poolFor(role, QUESTIONS, moduleOf), {}, minutes, rng(7));
        const total = round.reduce((n, s) => n + s.seconds, 0);
        expect(total).toBeLessThanOrEqual(minutes * 60);
        expect(total).toBeGreaterThan(minutes * 60 - 120);
        expect(new Set(round.map((s) => s.q.id)).size).toBe(round.length);
        expect(round[0].q).toBe(OPENER);
        expect(round.at(-1)!.q).toBe(CLOSER);
        const levels = round.slice(1, -1).map((s) => s.q.level);
        expect(levels).toEqual([...levels].sort());
      });
    }
  }

  it('thực tập không gặp câu tình huống, không lẫn điện dân dụng', () => {
    const pool = poolFor(ROLES[0], QUESTIONS, moduleOf);
    expect(pool.every((q) => q.level < 3 && !q.lessonId?.startsWith('m1h'))).toBe(true);
  });

  it('câu từng trả lời chưa tốt được hỏi lại trước', () => {
    const pool = poolFor(ROLES[1], QUESTIONS, moduleOf);
    const weak = pool.filter((q) => q.pillar === 'power').at(-1)!;
    const cards = { [weak.id]: schedule(undefined, 'again', 1000) };
    for (let s = 1; s < 20; s++) expect(buildRound(pool, cards, 20, rng(s)).some((x) => x.q.id === weak.id)).toBe(true);
  });

  it('nhịp nói và tổng kết', () => {
    const a = { id: 'x', used: 60, seconds: 60, cut: true, grade: 'again' as const };
    const b = { id: 'y', used: 10, seconds: 60, cut: false, grade: 'good' as const };
    const c = { id: 'z', used: 45, seconds: 60, cut: false, grade: 'hard' as const };
    expect([a, b, c].map(paceOf)).toEqual(['cut', 'short', 'ok']);
    expect(summarize([a, b, c], 'noc', 10, 5)).toEqual({ at: 5, role: 'noc', minutes: 10, good: 1, ok: 1, bad: 1, cut: 1, total: 3 });
    expect(mmss(95)).toBe('1:35');
  });
});
