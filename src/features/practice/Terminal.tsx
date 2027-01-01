import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import styles from './NetLab.module.css';

export interface Line { prompt?: string; text: string }

/** Cửa sổ dòng lệnh: Tab hoàn thành, mũi tên lên xuống gọi lại lệnh. Nội dung do nơi dùng giữ. */
export function Terminal({ prompt, lines, onRun, complete, label = 'Nhập lệnh', className }: { prompt: string; lines: Line[]; onRun: (text: string) => void; complete?: (text: string) => string | null; label?: string; className?: string }) {
  const [input, setInput] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [hpos, setHpos] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Chỉ cuộn bên trong cửa sổ, không kéo cả trang
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [lines]);

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onRun(input);
      if (input.trim()) setHist((h) => [...h, input]);
      setHpos(-1); setInput('');
    } else if (e.key === 'Tab' && !e.shiftKey && input.trim() && complete) {
      // Ô trống thì Tab vẫn chuyển sang phần tử kế tiếp, để không nhốt người dùng bàn phím
      e.preventDefault();
      const c = complete(input);
      if (c) setInput(c);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hist.length === 0) return;
      const n = hpos < 0 ? hist.length - 1 : Math.max(0, hpos - 1);
      setHpos(n); setInput(hist[n]!);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hpos < 0) return;
      const n = hpos + 1;
      if (n >= hist.length) { setHpos(-1); setInput(''); } else { setHpos(n); setInput(hist[n]!); }
    }
  };

  return (
    <div ref={box} className={`${styles.term} ${className ?? ''}`} onClick={() => { if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true }); }} role="log" aria-live="polite">
      {lines.map((l, i) => (
        <div key={i} className={styles.row}>
          {l.prompt !== undefined ? <><span className={styles.prompt}>{l.prompt}</span>{l.text}</> : <span className={styles.out} data-table={/\S {2,}\S/.test(l.text)}>{l.text}</span>}
        </div>
      ))}
      <div className={styles.inputRow}>
        <span className={styles.prompt}>{prompt}</span>
        <input ref={inputRef} className={styles.input} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" aria-label={label} />
      </div>
    </div>
  );
}
