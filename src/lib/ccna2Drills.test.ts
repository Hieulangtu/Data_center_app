import { describe, expect, it } from 'vitest';
import { DNS_CASES, PROMPT_LOG, PROMPT_OPTIONS, PROMPT_PARTS, gradeMask } from '../content/ccna2-drills.ts';

describe('thám tử DNS', () => {
  it.each(DNS_CASES.map((c) => [c.id, c] as const))('%s: đáp án và bằng chứng hợp lệ', (_id, c) => {
    expect(c.options[c.answer]).toBeTruthy();
    expect(new Set(c.options).size).toBe(c.options.length);
    const ids = c.queries.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(c.evidence.length).toBeGreaterThan(0);
    for (const e of c.evidence) expect(ids).toContain(e);
  });
  it('đáp án không dồn vào một vị trí', () => {
    expect(new Set(DNS_CASES.map((c) => c.answer)).size).toBe(4);
  });
});

describe('phòng viết câu lệnh', () => {
  const ids = (s: string) => PROMPT_LOG.filter((p) => p.sens === s).map((p) => p.id!);
  it('che đủ phần bí mật thì đạt, dù có che phần tùy quy định hay không', () => {
    expect(gradeMask(ids('secret')).ok).toBe(true);
    expect(gradeMask([...ids('secret'), ...ids('ask')]).ok).toBe(true);
  });
  it('báo phần bỏ sót và phần che thừa', () => {
    expect(gradeMask([]).missed.map((p) => p.id)).toEqual(ids('secret'));
    const all = gradeMask(PROMPT_LOG.flatMap((p) => (p.id ? [p.id] : [])));
    expect(all.missed).toHaveLength(0);
    expect(all.over.map((p) => p.id)).toEqual(ids('ok'));
    expect(all.ok).toBe(false);
  });
  it('đúng một câu lệnh tốt, và chỉ câu đó đủ mọi thành phần', () => {
    expect(PROMPT_OPTIONS.filter((o) => o.good)).toHaveLength(1);
    for (const o of PROMPT_OPTIONS) {
      expect(o.has).toHaveLength(PROMPT_PARTS.length);
      expect(o.has.every(Boolean)).toBe(o.good);
    }
  });
});
