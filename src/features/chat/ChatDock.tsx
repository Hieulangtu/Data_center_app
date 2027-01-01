import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { LESSON_BY_ID } from '../../content/index.ts';
import { askChat, toWire, useAi } from '../../lib/ai.ts';
import { lessonText } from '../../lib/lessonText.ts';
import styles from './ChatDock.module.css';

/** Chỉ hiểu **đậm** và `mã`; phần còn lại giữ nguyên xuống dòng. Không dùng HTML thô. */
function rich(text: string): ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  });
}

const IN_LESSON = ['Giải thích bài này dễ hiểu hơn', 'Hỏi tôi 3 câu để kiểm tra bài này', 'Cho một ví dụ thực tế'];
const ELSEWHERE = ['UPS khác máy phát thế nào?', 'RCD và aptomat thường khác nhau ra sao?', 'Nên học bài nào trước?'];

export function ChatDock() {
  const { open, setOpen, messages, setMessages } = useAi();
  const { pathname } = useLocation();
  const lesson = LESSON_BY_ID[pathname.match(/^\/hoc\/([^/]+)/)?.[1] ?? ''];
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  /** Người học đã cuộn lên đọc lại thì không kéo xuống nữa */
  const stick = useRef(true);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { if (stick.current && list.current) list.current.scrollTop = list.current.scrollHeight; }, [messages, open]);

  const patchLast = (f: (content: string) => string, error?: string) =>
    setMessages((m) => {
      const last = m.at(-1);
      if (!last || last.role !== 'assistant') return m;
      return [...m.slice(0, -1), { ...last, content: f(last.content), error: error ?? last.error }];
    });

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    const history = [...toWire(messages), { role: 'user', content: q }];
    setMessages((m) => [...m, { role: 'user', content: q }, { role: 'assistant', content: '' }]);
    setDraft('');
    setBusy(true);
    stick.current = true;
    const ctl = new AbortController();
    abort.current = ctl;
    try {
      await askChat(
        { messages: history, context: lesson ? { title: lesson.title, text: lessonText(lesson) } : null },
        (e) => {
          if (e.type === 'delta') patchLast((c) => c + e.text);
          else if (e.type === 'error') patchLast((c) => c, e.message);
        },
        ctl.signal,
      );
    } catch {
      patchLast((c) => c, ctl.signal.aborted ? 'Đã dừng.' : 'Chat gặp lỗi. Hỏi lại.');
    } finally {
      setBusy(false);
      abort.current = null;
    }
  };

  const submit = (e: FormEvent) => { e.preventDefault(); void send(draft); };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft); }
  };

  if (!open) {
    return (
      <button type="button" className={`btn ${styles.fab}`} onClick={() => setOpen(true)} data-noprint>
        {lesson ? 'Hỏi về bài này' : 'Hỏi AI'}
      </button>
    );
  }

  return (
    <aside className={styles.dock} aria-label="Hỏi AI" data-noprint onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
      <header className={styles.head} data-layer={lesson?.pillar}>
        <div>
          <h2>Hỏi AI</h2>
          <p>{lesson ? `Đang đọc: ${lesson.title.split(':')[0]}` : 'Mở một bài học để AI trả lời sát bài hơn'}</p>
        </div>
        {messages.length > 0 && <button type="button" className={styles.tool} disabled={busy} onClick={() => setMessages(() => [])}>Xóa</button>}
        <button type="button" className={styles.tool} onClick={() => setOpen(false)}>Đóng</button>
      </header>

      <div className={styles.list} ref={list} onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60; }}>
        {messages.length === 0 && (
          <ul className={styles.starters}>
            {(lesson ? IN_LESSON : ELSEWHERE).map((s) => (<li key={s}><button type="button" onClick={() => void send(s)}>{s}</button></li>))}
          </ul>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? styles.me : styles.ai}>
            <span className="sr-only">{m.role === 'user' ? 'Bạn: ' : 'AI: '}</span>
            {m.content ? rich(m.content) : !m.error && <span className={styles.wait} role="status">Đang trả lời</span>}
            {m.error && <p className={styles.error} role="alert">{m.error}</p>}
          </div>
        ))}
      </div>

      <form className={styles.form} onSubmit={submit}>
        <textarea ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} rows={2} maxLength={4000} placeholder="Gõ câu hỏi, Enter để gửi" aria-label="Câu hỏi" />
        {busy
          ? <button type="button" className="btn btn-ghost" onClick={() => abort.current?.abort()}>Dừng</button>
          : <button type="submit" className="btn" disabled={!draft.trim()}>Gửi</button>}
      </form>
      <p className={styles.note}>AI có thể sai. Đừng thao tác trên điện thật chỉ theo câu trả lời này.</p>
    </aside>
  );
}
