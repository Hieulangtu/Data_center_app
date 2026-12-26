import { describe, expect, it, vi } from 'vitest';
import { splitEvents, toWire, askChat, type ChatEvent } from './ai.ts';
import { lessonText } from './lessonText.ts';
import { buildParams, parseChatRequest } from '../../server/chat.mjs';

describe('splitEvents', () => {
  it('giữ lại dòng chưa nhận đủ', () => {
    const a = splitEvents('{"type":"delta","text":"Xin"}\n{"type":"del');
    expect(a.events).toEqual([{ type: 'delta', text: 'Xin' }]);
    expect(splitEvents(a.rest + 'ta","text":" chào"}\n').events).toEqual([{ type: 'delta', text: ' chào' }]);
  });
});

describe('toWire', () => {
  it('bỏ lượt rỗng và phần báo lỗi', () => {
    expect(toWire([{ role: 'user', content: 'a' }, { role: 'assistant', content: '', error: 'x' }])).toEqual([{ role: 'user', content: 'a' }]);
  });
});

describe('lessonText', () => {
  it('gồm tiêu đề mục, bảng và tóm tắt', () => {
    const t = lessonText({
      id: 'x', module: 'm1h', title: 'T', summary: 'Tóm tắt', minutes: 1, pillar: 'power', sources: [],
      blocks: [{ t: 'h', text: 'Mục' }, { t: 'table', head: ['a', 'b'], rows: [['1', '2']] }, { t: 'sim', id: 'aisle' }],
    });
    expect(t).toBe('Tóm tắt\n\n## Mục\na | b\n1 | 2');
  });
});

describe('máy chủ chat', () => {
  it('từ chối yêu cầu sai dạng', () => {
    expect(parseChatRequest({})).toBeNull();
    expect(parseChatRequest({ messages: [{ role: 'system', content: 'x' }] })).toBeNull();
    expect(parseChatRequest({ messages: [{ role: 'assistant', content: 'x' }] })).toBeNull();
  });
  it('cắt lịch sử dài và vẫn bắt đầu bằng câu của người học', () => {
    const messages = Array.from({ length: 31 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: String(i) }));
    const r = parseChatRequest({ messages });
    expect(r?.messages[0]?.role).toBe('user');
    expect(r?.messages.at(-1)?.content).toBe('30');
    expect(r!.messages.length).toBeLessThanOrEqual(12);
  });
  it('gọi Haiku 5.5, không đặt tham số lấy mẫu, kèm bài đang mở', () => {
    const p = buildParams({ messages: [{ role: 'user', content: 'x' }], context: { title: 'Bài A', text: 'nội dung' } });
    expect(p.model).toBe('claude-haiku-5-5');
    expect(p).not.toHaveProperty('temperature');
    expect(p.system).toHaveLength(2);
  });
});

describe('askChat', () => {
  const run = async (lines: object[]) => {
    const body = lines.map((l) => JSON.stringify(l) + '\n').join('');
    vi.stubGlobal('fetch', async () => new Response(body));
    const events: ChatEvent[] = [];
    await askChat({ messages: [], context: null }, (e) => events.push(e), new AbortController().signal);
    vi.unstubAllGlobals();
    return events;
  };

  it('giữ nguyên thông báo lỗi của máy chủ, không báo thêm mất kết nối', async () => {
    expect(await run([{ type: 'error', message: 'chưa đăng nhập' }])).toEqual([{ type: 'error', message: 'chưa đăng nhập' }]);
  });

  it('báo mất kết nối khi luồng dừng giữa câu trả lời', async () => {
    const events = await run([{ type: 'delta', text: 'RCD là' }]);
    expect(events.at(-1)?.type).toBe('error');
  });
});
