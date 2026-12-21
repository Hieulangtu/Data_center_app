import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QUESTIONS } from '../../content/index.ts';
import type { Question } from '../../content/index.ts';
import { useProgress } from '../../lib/progress.ts';
import { isDue } from '../../lib/srs.ts';
import type { Grade } from '../../lib/srs.ts';
import styles from './Practice.module.css';

const NEW_LIMIT = 10;

function answerOf(q: Question): string {
  if (q.kind === 'mcq' && q.options && q.answer !== undefined) return `${q.options[q.answer]}. ${q.shortAnswer}`;
  return q.shortAnswer;
}

export function Flashcards() {
  const { cards, review } = useProgress();
  const [queue] = useState<Question[]>(() => {
    const now = Date.now();
    const due = QUESTIONS.filter((q) => isDue(cards[q.id], now));
    const fresh = QUESTIONS.filter((q) => !cards[q.id]).slice(0, NEW_LIMIT);
    return [...due, ...fresh];
  });
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [stats, setStats] = useState({ again: 0, hard: 0, good: 0, easy: 0 });

  if (queue.length === 0) {
    return (
      <main className={styles.page}>
        <div className={`panel ${styles.empty}`}>
          <h1>Hết thẻ cho hôm nay</h1>
          <p className={styles.lede}>Không có thẻ nào đến hạn và đã học hết câu mới. Quay lại sau, hoặc thử mô phỏng phỏng vấn.</p>
          <Link to="/on-tap" className="btn">Về trang Ôn tập</Link>
        </div>
      </main>
    );
  }

  if (i >= queue.length) {
    const total = queue.length;
    return (
      <main className={styles.page}>
        <div className={`panel ${styles.summary}`}>
          <h1>Xong phiên này</h1>
          <span className={styles.summaryNum}>{total}</span>
          <p>thẻ đã ôn. Lại: {stats.again} · Khó: {stats.hard} · Tốt: {stats.good} · Dễ: {stats.easy}</p>
          <Link to="/on-tap" className="btn">Về trang Ôn tập</Link>
        </div>
      </main>
    );
  }

  const q = queue[i];
  const grade = (g: Grade) => {
    review(q.id, g);
    setStats((s) => ({ ...s, [g]: s[g] + 1 }));
    setShown(false);
    setI((n) => n + 1);
  };

  return (
    <main className={styles.page}>
      <nav className={styles.crumbs}><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span>Thẻ ghi nhớ</span></nav>
      <div className={styles.progress}>
        <span>{i + 1} / {queue.length}</span>
        <div className={styles.progressBar}><div className={styles.progressFill} style={{ width: `${(i / queue.length) * 100}%` }} /></div>
      </div>
      <div className={`panel ${styles.card}`}>
        <p className={styles.qText}>{q.q}</p>
        {!shown ? (
          <div className={styles.actions}><button type="button" className="btn" onClick={() => setShown(true)}>Hiện đáp án</button></div>
        ) : (
          <>
            <div className={styles.answerBox}>
              <h3>Đáp án</h3>
              <p>{answerOf(q)}</p>
              {q.pitfalls && q.pitfalls.length > 0 && (<><h3>Đừng nói</h3><ul>{q.pitfalls.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {q.needsVerify && <span className="verify">cần kiểm chứng</span>}
            </div>
            <div className={styles.actions}>
              <button type="button" className={`${styles.grade} ${styles.gradeAgain}`} onClick={() => grade('again')}>Lại<span>quên, ôn sau 10 phút</span></button>
              <button type="button" className={styles.grade} onClick={() => grade('hard')}>Khó<span>nhớ lơ mơ</span></button>
              <button type="button" className={`${styles.grade} ${styles.gradeGood}`} onClick={() => grade('good')}>Tốt<span>nhớ được</span></button>
              <button type="button" className={styles.grade} onClick={() => grade('easy')}>Dễ<span>rất chắc</span></button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
