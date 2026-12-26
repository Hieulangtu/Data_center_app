// Trạng thái chat AI và cách đọc câu trả lời trả về dần dần từ máy chủ cục bộ.
import { create } from 'zustand';

const KEY = 'mat-cat-ai';

const saved = (): boolean => {
  try { return localStorage.getItem(KEY) === 'on'; } catch { return false; }
};

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  /** Lỗi hiện kèm câu trả lời; không gửi lại cho model */
  error?: string;
}

interface AiState {
  /** Mặc định tắt: mỗi máy tự bật khi muốn dùng (chat cần mạng và tốn phí API) */
  enabled: boolean;
  open: boolean;
  messages: ChatMessage[];
  setEnabled: (v: boolean) => void;
  setOpen: (v: boolean) => void;
  setMessages: (f: (m: ChatMessage[]) => ChatMessage[]) => void;
}

export const useAi = create<AiState>((set) => ({
  enabled: saved(),
  open: false,
  messages: [],
  setEnabled: (v) => {
    try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch { /* bỏ qua */ }
    set({ enabled: v, open: v });
  },
  setOpen: (v) => set({ open: v }),
  setMessages: (f) => set((s) => ({ messages: f(s.messages) })),
}));

export type ChatEvent = { type: 'delta'; text: string } | { type: 'error'; message: string } | { type: 'done' };

/** Tách các dòng JSON đã nhận đủ; phần dở dang trả lại để ghép với đợt sau. */
export function splitEvents(buffer: string): { events: ChatEvent[]; rest: string } {
  const lines = buffer.split('\n');
  const rest = lines.pop() ?? '';
  const events: ChatEvent[] = [];
  for (const l of lines) {
    if (!l.trim()) continue;
    try { events.push(JSON.parse(l) as ChatEvent); } catch { /* dòng hỏng thì bỏ */ }
  }
  return { events, rest };
}

/** Chỉ gửi những lượt có nội dung, không gửi phần báo lỗi. */
export const toWire = (messages: ChatMessage[]) => messages.filter((m) => m.content.trim()).map(({ role, content }) => ({ role, content }));

const OFFLINE = 'Không gọi được máy chủ cục bộ. Chạy app bằng chay-app.cmd hoặc npm run dev.';

export async function askChat(
  body: { messages: { role: string; content: string }[]; context: { title: string; text: string } | null },
  on: (e: ChatEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  let res: Response;
  try {
    res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  } catch (e) {
    if (signal.aborted) throw e;
    return on({ type: 'error', message: OFFLINE });
  }
  if (!res.ok || !res.body) {
    const j = (await res.json().catch(() => null)) as { error?: string } | null;
    return on({ type: 'error', message: j?.error ?? OFFLINE });
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let done = false;
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    const out = splitEvents(buf + dec.decode(chunk.value, { stream: true }));
    buf = out.rest;
    for (const e of out.events) { if (e.type !== 'delta') done = true; on(e); }
  }
  if (!done) on({ type: 'error', message: 'Mất kết nối giữa chừng. Hỏi lại để nhận câu trả lời đầy đủ.' });
}
