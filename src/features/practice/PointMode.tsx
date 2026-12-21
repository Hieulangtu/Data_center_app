import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DEVICES } from '../../content/index.ts';
import type { Device } from '../../content/index.ts';
import styles from './Practice.module.css';

type Item =
  | { kind: 'part'; device: Device; partId: string; options: string[]; answer: string }
  | { kind: 'device'; device: Device };

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function build(): Item[] {
  const items: Item[] = [];
  for (const d of DEVICES) {
    items.push({ kind: 'device', device: d });
    for (const p of d.parts) {
      const others = shuffled(d.parts.filter((x) => x.id !== p.id)).slice(0, 3).map((x) => x.label);
      items.push({ kind: 'part', device: d, partId: p.id, options: shuffled([p.label, ...others]), answer: p.label });
    }
  }
  return shuffled(items).slice(0, 8);
}

export function PointMode() {
  const items = useMemo(() => build(), []);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });

  if (i >= items.length) {
    return (
      <main className={styles.page}>
        <div className={`panel ${styles.summary}`}>
          <h1>Xong lượt chỉ tay</h1>
          <span className={styles.summaryNum}>{score.right}/{score.total}</span>
          <p>câu nhận biết bộ phận đúng. Các câu "nói 30 giây" bạn tự chấm.</p>
          <div className={styles.actions}>
            <button type="button" className="btn" onClick={() => window.location.reload()}>Lượt mới</button>
            <Link to="/on-tap" className="btn btn-ghost">Về trang Ôn tập</Link>
          </div>
        </div>
      </main>
    );
  }

  const it = items[i];
  const next = () => { setPicked(null); setShown(false); setI((n) => n + 1); };

  return (
    <main className={styles.page}>
      <nav className={styles.crumbs}><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span>Chỉ tay</span></nav>
      <div className={styles.progress}>
        <span>{i + 1} / {items.length}</span>
        <div className={styles.progressBar}><div className={styles.progressFill} style={{ width: `${(i / items.length) * 100}%` }} /></div>
      </div>
      <div className={`panel ${styles.card}`}>
        {it.kind === 'part' ? (
          <div className={styles.quiz}>
            <p className={styles.lede}>Giám đốc chỉ vào một bộ phận của <strong>{it.device.nameVi}</strong> và hỏi nó làm gì. Mô tả sau là của bộ phận nào?</p>
            <p className={styles.qText}>{it.device.parts.find((p) => p.id === it.partId)?.role}</p>
            <ul className={styles.options}>
              {it.options.map((o) => {
                const done = picked !== null;
                const right = o === it.answer;
                const cls = !done ? '' : right ? styles.optRight : picked === o ? styles.optWrong : styles.optDim;
                return (
                  <li key={o}>
                    <button type="button" className={`${styles.option} ${cls}`} disabled={done} onClick={() => { setPicked(o); setScore((s) => ({ right: s.right + (right ? 1 : 0), total: s.total + 1 })); }}>
                      <span>{o}</span>
                      {done && right && <span className={styles.tag}>Đáp án đúng</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            {picked !== null && <div className={styles.actions}><button type="button" className="btn" onClick={next}>Tiếp tục</button></div>}
          </div>
        ) : (
          <>
            <p className={styles.lede}>Giám đốc chỉ vào thiết bị này. Bạn nói gì trong 30 giây?</p>
            <p className={styles.qText}>{it.device.nameVi}{it.device.abbr ? ` (${it.device.abbr})` : ''}</p>
            {!shown ? (
              <div className={styles.actions}><button type="button" className="btn" onClick={() => setShown(true)}>Tôi đã nói xong, hiện đáp án mẫu</button></div>
            ) : (
              <>
                <div className={styles.answerBox}><h3>Đáp án mẫu</h3><p>{it.device.answer30s}</p><p><Link to={`/thiet-bi/${it.device.id}`}>Mở thẻ thiết bị</Link></p></div>
                <div className={styles.actions}><button type="button" className="btn" onClick={next}>Tiếp tục</button></div>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
