import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SCENARIOS } from '../../content/scenarios.ts';
import type { Choice, Scenario, Verdict } from '../../content/scenarios.ts';
import { PILLARS } from '../../content/index.ts';
import styles from './ShiftSim.module.css';

const VERDICT_LABEL: Record<Verdict, string> = { best: 'Lựa chọn tốt nhất', ok: 'Chấp nhận được nhưng chưa tối ưu', bad: 'Chưa đúng' };
const POINTS: Record<Verdict, number> = { best: 2, ok: 1, bad: 0 };

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function Run({ sc, onExit }: { sc: Scenario; onExit: () => void }) {
  const orders = useMemo(() => sc.steps.map((s) => shuffled(s.choices.length)), [sc]);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [history, setHistory] = useState<{ step: number; choice: Choice }[]>([]);

  const finished = step >= sc.steps.length;
  const total = sc.steps.length * 2;
  const score = history.reduce((n, h) => n + POINTS[h.choice.verdict], 0);

  if (finished) {
    return (
      <section className={`panel ${styles.card}`} aria-live="polite">
        <h2>Kết thúc ca: {sc.title}</h2>
        <p className={styles.score}>{score} trên {total} điểm</p>
        <p>{score === total ? 'Rất tốt: mọi bước bạn đều chọn phương án tốt nhất.' : score >= total * 0.6 ? 'Khá: xem lại các bước chưa tối ưu bên dưới.' : 'Cần ôn thêm: đọc lại các bài liên quan và thử lần nữa.'}</p>
        <ol className={styles.review}>
          {history.map((h) => {
            const best = sc.steps[h.step]!.choices.find((c) => c.verdict === 'best');
            return (
              <li key={h.step}>
                <p className={styles.reviewStep}>Bước {h.step + 1}: {sc.steps[h.step]!.situation}</p>
                <p className={`${styles.reviewPick} ${styles[h.choice.verdict]}`}>Bạn chọn: {h.choice.text}</p>
                {h.choice.verdict !== 'best' && best && <p className={styles.reviewBest}>Phương án tốt nhất: {best.text}</p>}
              </li>
            );
          })}
        </ol>
        <div className={styles.takeaway}><strong>Điều rút ra.</strong> {sc.takeaway}</div>
        <div className={styles.actions}>
          <button type="button" className="btn" onClick={() => { setStep(0); setPicked(null); setHistory([]); }}>Làm lại kịch bản này</button>
          <button type="button" className="btn btn-ghost" onClick={onExit}>Chọn kịch bản khác</button>
        </div>
      </section>
    );
  }

  const cur = sc.steps[step]!;
  const order = orders[step]!;
  const chosen = picked === null ? null : cur.choices[order[picked]!]!;

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setHistory((h) => [...h, { step, choice: cur.choices[order[i]!]! }]);
  };
  const next = () => { setStep((s) => s + 1); setPicked(null); };

  return (
    <section className={`panel ${styles.card}`}>
      <div className={styles.progress} aria-label={`Bước ${step + 1} trên ${sc.steps.length}`}>
        <span>Bước {step + 1} / {sc.steps.length}</span>
        <div className={styles.bar}><div className={styles.fill} style={{ width: `${((step + (picked !== null ? 1 : 0)) / sc.steps.length) * 100}%` }} /></div>
        <span>{score} điểm</span>
      </div>
      <div className={styles.console} role="log" aria-label="Màn hình giám sát">
        {cur.console.map((l) => (
          <p key={l.time + l.text} className={`${styles.line} ${styles[l.level]}`}>
            <time>{l.time}</time>
            <span>{l.text}</span>
          </p>
        ))}
      </div>
      <p className={styles.situation}>{cur.situation}</p>
      <div className={styles.options} role="group" aria-label="Chọn hành động">
        {order.map((ci, i) => {
          const c = cur.choices[ci]!;
          const state = picked === null ? '' : i === picked ? styles[c.verdict] : '';
          return (
            <button key={ci} type="button" className={`${styles.option} ${state}`} disabled={picked !== null} aria-pressed={picked === i} onClick={() => choose(i)}>
              {c.text}
            </button>
          );
        })}
      </div>
      {chosen && (
        <div className={`${styles.feedback} ${styles[chosen.verdict]}`} role="status">
          <strong>{VERDICT_LABEL[chosen.verdict]}.</strong> {chosen.feedback}
          {chosen.verdict !== 'best' && (
            <p className={styles.best}>Phương án tốt nhất: {cur.choices.find((c) => c.verdict === 'best')?.text}</p>
          )}
        </div>
      )}
      <div className={styles.actions}>
        {chosen && <button type="button" className="btn" onClick={next}>{step + 1 < sc.steps.length ? 'Bước tiếp theo' : 'Xem kết quả'}</button>}
        <button type="button" className="btn btn-ghost" onClick={onExit}>Thoát</button>
      </div>
    </section>
  );
}

export function ShiftSim() {
  const [sel, setSel] = useState<Scenario | null>(null);
  return (
    <main className={styles.page}>
      <nav className={styles.crumbs} aria-label="Vị trí"><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span aria-current="page">Ca trực mô phỏng</span></nav>
      <header>
        <h1>Ca trực mô phỏng</h1>
        <p className={styles.lede}>Bạn là người trực NOC. Màn hình giám sát hiện cảnh báo, bạn chọn hành động ở mỗi bước và nhận phản hồi ngay. Đây là cách luyện phản xạ giống ca trực thật.</p>
      </header>
      {sel ? (
        <Run key={sel.id} sc={sel} onExit={() => setSel(null)} />
      ) : (
        <div className={styles.list}>
          {SCENARIOS.map((s) => {
            const pk = s.pillar === 'power' || s.pillar === 'cooling' || s.pillar === 'network' ? s.pillar : undefined;
            return (
              <button key={s.id} type="button" className={`panel ${styles.scenario}`} data-pillar={pk} onClick={() => setSel(s)}>
                <h2>{s.title}</h2>
                <p>{s.intro}</p>
                <span className={`chip ${styles.meta}`}>{pk ? PILLARS[pk].nameVi : 'Vận hành và an toàn'} · {s.steps.length} bước · {s.priority}</span>
              </button>
            );
          })}
        </div>
      )}
      <p className={styles.note}>Đáp án mang tính thực hành chung. Ở nơi làm thật, quy trình và quyền hạn của công ty là chuẩn cuối cùng.</p>
    </main>
  );
}
