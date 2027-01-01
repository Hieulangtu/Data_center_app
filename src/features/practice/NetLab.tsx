import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { LABS } from '../../content/labs.ts';
import type { Lab } from '../../content/labs.ts';
import { makeDevice } from '../../lib/cli/device.ts';
import type { Device } from '../../lib/cli/device.ts';
import { complete, execute, prompt } from '../../lib/cli/engine.ts';
import styles from './NetLab.module.css';

const KEY = 'mat-cat-labs-v1';
const readDone = (): Record<string, boolean> => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, boolean>; } catch { return {}; }
};

interface Line { prompt?: string; text: string }
const WELCOME = 'Phòng lab mô phỏng giao diện dòng lệnh kiểu Cisco IOS. Gõ ? để xem lệnh, Tab để hoàn thành, mũi tên lên xuống để gọi lại lệnh. Lệnh có thể viết tắt (ví dụ conf t, int g0/0).';

function Runner({ lab, onExit, onDone }: { lab: Lab; onExit: () => void; onDone: () => void }) {
  const [dev, setDev] = useState<Device>(() => makeDevice(lab.preset));
  const [lines, setLines] = useState<Line[]>([{ text: WELCOME }]);
  const [input, setInput] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [hpos, setHpos] = useState(-1);
  const [hints, setHints] = useState<Record<number, boolean>>({});
  const [showSol, setShowSol] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => lab.tasks.map((t) => t.check(dev)), [lab, dev]);
  const doneCount = results.filter(Boolean).length;
  const allDone = doneCount === lab.tasks.length;

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [lines]);
  useEffect(() => { if (allDone) onDone(); }, [allDone, onDone]);

  const submit = () => {
    const text = input;
    const p = prompt(dev);
    const r = execute(dev, text);
    setDev(r.dev);
    setLines((l) => [...l, { prompt: p, text }, ...(r.out ? [{ text: r.out }] : [])]);
    if (text.trim()) setHist((h) => [...h, text]);
    setHpos(-1);
    setInput('');
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); submit(); }
    else if (e.key === 'Tab') { e.preventDefault(); const c = complete(dev, input); if (c) setInput(c); }
    else if (e.key === 'ArrowUp') {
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

  const reset = () => {
    setDev(makeDevice(lab.preset)); setLines([{ text: WELCOME }]); setInput(''); setHist([]); setHints({}); setShowSol(false);
  };

  return (
    <div className={styles.runner}>
      <pre className={styles.topo} tabIndex={0} aria-label="Sơ đồ mạng">{lab.topology}</pre>
      <section className={`panel ${styles.side}`} aria-label="Đề bài và nhiệm vụ">
        <h2>{lab.title}</h2>
        <p>{lab.scenario}</p>
        <h3>Nhiệm vụ ({doneCount}/{lab.tasks.length})</h3>
        <ul className={styles.tasks}>
          {lab.tasks.map((t, i) => (
            <li key={t.text} className={results[i] ? styles.done : ''}>
              <span className={styles.tick} aria-hidden="true">{results[i] ? '✓' : '○'}</span>
              <div>
                <span>{t.text}</span>
                <span className={styles.sr}>{results[i] ? ' (đã xong)' : ' (chưa xong)'}</span>
                {!results[i] && (
                  hints[i]
                    ? <p className={styles.hint}>{t.hint}</p>
                    : <button type="button" className={styles.linkBtn} onClick={() => setHints((h) => ({ ...h, [i]: true }))}>Gợi ý</button>
                )}
              </div>
            </li>
          ))}
        </ul>
        {allDone && <p className={styles.win} role="status">Hoàn thành bài lab. Hãy thử làm lại không nhìn gợi ý, hoặc chọn bài khác.</p>}
        <div className={styles.actions}>
          <button type="button" className="btn btn-ghost" onClick={reset}>Làm lại từ đầu</button>
          <button type="button" className="btn btn-ghost" onClick={() => setShowSol((s) => !s)} aria-expanded={showSol}>{showSol ? 'Ẩn lời giải' : 'Xem lời giải'}</button>
          <button type="button" className="btn btn-ghost" onClick={onExit}>Chọn bài khác</button>
        </div>
        {showSol && (
          <div className={styles.solution}>
            <p>Chuỗi lệnh mẫu (thử tự làm trước khi xem):</p>
            <pre>{lab.solution.join('\n')}</pre>
          </div>
        )}
      </section>
      <section className={styles.termWrap} aria-label="Cửa sổ dòng lệnh">
        <div className={styles.term} onClick={() => inputRef.current?.focus()} role="log" aria-live="polite">
          {lines.map((l, i) => (
            <div key={i} className={styles.row}>
              {l.prompt !== undefined ? <><span className={styles.prompt}>{l.prompt}</span>{l.text}</> : <span className={styles.out}>{l.text}</span>}
            </div>
          ))}
          <div className={styles.inputRow}>
            <span className={styles.prompt}>{prompt(dev)}</span>
            <input
              ref={inputRef}
              className={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              aria-label="Nhập lệnh"
            />
          </div>
          <div ref={endRef} />
        </div>
        <p className={styles.tip}>Mô phỏng một phần IOS: đủ để luyện các lệnh CCNA phổ biến. Thiết bị thật có nhiều lệnh, kết quả và hành vi hơn.</p>
      </section>
    </div>
  );
}

export function NetLab() {
  const [sel, setSel] = useState<Lab | null>(null);
  const [level, setLevel] = useState('Tất cả');
  const [done, setDone] = useState<Record<string, boolean>>(readDone);
  const markDone = (id: string) => {
    setDone((d) => {
      if (d[id]) return d;
      const n = { ...d, [id]: true };
      try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* bỏ qua */ }
      return n;
    });
  };
  const levels = ['Tất cả', ...(['Nền tảng', 'CCNA', 'CCNP', 'Xử lý sự cố'] as const).filter((lv) => LABS.some((l) => l.level === lv))];
  const shown = LABS.filter((l) => level === 'Tất cả' || l.level === level);
  return (
    <main className={styles.page}>
      <nav className={styles.crumbs} aria-label="Vị trí"><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span aria-current="page">Lab mạng</span></nav>
      <header>
        <h1>Lab mạng mô phỏng</h1>
        <p className={styles.lede}>Luyện lệnh CLI kiểu Cisco IOS ngay trong trình duyệt: cấu hình, kiểm tra bằng show, sửa lỗi. Mỗi bài có đề, sơ đồ, danh sách nhiệm vụ tự kiểm tra và gợi ý.</p>
      </header>
      {sel ? (
        <Runner key={sel.id} lab={sel} onExit={() => setSel(null)} onDone={() => markDone(sel.id)} />
      ) : (
        <>
          <div className={styles.filters} role="group" aria-label="Lọc theo cấp độ">
            {levels.map((lv) => (
              <button key={lv} type="button" className={`chip ${styles.filter} ${lv === level ? styles.filterOn : ''}`} aria-pressed={lv === level} onClick={() => setLevel(lv)}>
                {lv} ({lv === 'Tất cả' ? LABS.length : LABS.filter((l) => l.level === lv).length})
              </button>
            ))}
          </div>
          <div className={styles.list}>
            {shown.map((l) => (
              <button key={l.id} type="button" className={`panel ${styles.card}`} onClick={() => setSel(l)}>
                <span className={`chip ${styles.level}`}>{l.level}</span>
                <h2>{l.title}</h2>
                <p>{l.summary}</p>
                <span className={styles.meta}>{l.tasks.length} nhiệm vụ{done[l.id] ? ' · đã hoàn thành' : ''}</span>
              </button>
            ))}
          </div>
          <p className={styles.note}>Trạng thái hoàn thành lưu trong trình duyệt này. Lab là mô phỏng nên không thay thế Cisco Packet Tracer hay thiết bị thật khi luyện thi; hãy dùng thêm Packet Tracer để quen giao diện và topology nhiều thiết bị.</p>
        </>
      )}
    </main>
  );
}
