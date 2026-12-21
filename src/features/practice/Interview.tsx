import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QUESTIONS, DEVICE_BY_ID, LESSON_BY_ID } from '../../content/index.ts';
import type { Question } from '../../content/index.ts';
import { useProgress } from '../../lib/progress.ts';
import type { Grade } from '../../lib/srs.ts';
import styles from './Practice.module.css';

const LIMIT = 60;
const LEVELS = [{ id: 0, label: 'Mọi mức' }, { id: 1, label: 'Khái niệm' }, { id: 2, label: 'So sánh, vì sao' }, { id: 3, label: 'Tình huống' }];

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function Interview() {
  const { review } = useProgress();
  const [level, setLevel] = useState(0);
  const [run, setRun] = useState<Question[] | null>(null);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [left, setLeft] = useState(LIMIT);
  const [tally, setTally] = useState({ bad: 0, ok: 0, good: 0 });

  const pool = QUESTIONS.filter((q) => q.kind === 'interview' && (level === 0 || q.level === level));

  useEffect(() => {
    if (!run || shown) return;
    const t = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [run, shown, i]);

  if (!run) {
    return (
      <main className={styles.page}>
        <nav className={styles.crumbs}><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span>Phỏng vấn</span></nav>
        <h1>Mô phỏng phỏng vấn</h1>
        <p className={styles.lede}>Mỗi câu có đồng hồ {LIMIT} giây. Hãy nói thành tiếng, không chỉ nghĩ trong đầu, rồi mở đáp án mẫu để so và tự chấm.</p>
        <div className={`panel ${styles.card} ${styles.setup}`}>
          <div className={styles.setupRow} role="group" aria-label="Mức độ">
            <span>Mức</span>
            {LEVELS.map((l) => (<button key={l.id} type="button" className={styles.pill} aria-pressed={level === l.id} onClick={() => setLevel(l.id)}>{l.label}</button>))}
          </div>
          <p className={styles.lede}>{pool.length} câu có sẵn. Mỗi lượt lấy tối đa 5 câu ngẫu nhiên.</p>
          <div className={styles.actions}>
            <button type="button" className="btn" disabled={pool.length === 0} onClick={() => { setRun(shuffled(pool).slice(0, 5)); setI(0); setShown(false); setLeft(LIMIT); setTally({ bad: 0, ok: 0, good: 0 }); }}>Bắt đầu</button>
          </div>
        </div>
      </main>
    );
  }

  if (i >= run.length) {
    return (
      <main className={styles.page}>
        <div className={`panel ${styles.summary}`}>
          <h1>Xong lượt phỏng vấn</h1>
          <span className={styles.summaryNum}>{tally.good}/{run.length}</span>
          <p>trả lời tốt. Tạm được: {tally.ok} · Chưa tốt: {tally.bad}. Câu chưa tốt sẽ quay lại sớm trong Thẻ ghi nhớ.</p>
          <div className={styles.actions}>
            <button type="button" className="btn" onClick={() => setRun(null)}>Lượt mới</button>
            <Link to="/on-tap" className="btn btn-ghost">Về trang Ôn tập</Link>
          </div>
        </div>
      </main>
    );
  }

  const q = run[i];
  const grade = (g: Grade, key: 'bad' | 'ok' | 'good') => {
    review(q.id, g);
    setTally((t) => ({ ...t, [key]: t[key] + 1 }));
    setShown(false);
    setLeft(LIMIT);
    setI((n) => n + 1);
  };
  const device = q.deviceId ? DEVICE_BY_ID[q.deviceId] : undefined;
  const lesson = q.lessonId ? LESSON_BY_ID[q.lessonId] : undefined;

  return (
    <main className={styles.page}>
      <nav className={styles.crumbs}><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span>Phỏng vấn</span></nav>
      <div className={styles.progress}>
        <span>Câu {i + 1} / {run.length}</span>
        <div className={styles.progressBar}><div className={styles.progressFill} style={{ width: `${(i / run.length) * 100}%` }} /></div>
        {!shown && <span className={`${styles.timer} ${left <= 10 ? styles.timerLow : ''}`} aria-label={`Còn ${left} giây`}>{left}s</span>}
      </div>
      <div className={`panel ${styles.card}`}>
        <p className={styles.qText}>{q.q}</p>
        {!shown ? (
          <div className={styles.actions}><button type="button" className="btn" onClick={() => setShown(true)}>Tôi đã trả lời, hiện đáp án mẫu</button></div>
        ) : (
          <>
            <div className={styles.answerBox}>
              <h3>Đáp án mẫu</h3>
              <p>{q.shortAnswer}</p>
              {q.fullAnswer && (<><h3>Bổ sung</h3><p>{q.fullAnswer}</p></>)}
              {q.pitfalls && q.pitfalls.length > 0 && (<><h3>Đừng nói</h3><ul>{q.pitfalls.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {q.followUps && q.followUps.length > 0 && (<><h3>Người phỏng vấn có thể hỏi tiếp</h3><ul>{q.followUps.map((p) => <li key={p}>{p}</li>)}</ul></>)}
              {q.needsVerify && <span className="verify">cần kiểm chứng</span>}
              <p>
                {device && <Link to={`/thiet-bi/${device.id}`}>Xem thẻ {device.abbr ?? device.nameVi}</Link>}
                {device && lesson && ' · '}
                {lesson && <Link to={`/hoc/${lesson.id}`}>Đọc bài: {lesson.title}</Link>}
              </p>
            </div>
            <div className={styles.actions}>
              <button type="button" className={`${styles.grade} ${styles.gradeAgain}`} onClick={() => grade('again', 'bad')}>Chưa tốt<span>ôn lại sớm</span></button>
              <button type="button" className={styles.grade} onClick={() => grade('hard', 'ok')}>Tạm được<span>thiếu ý</span></button>
              <button type="button" className={`${styles.grade} ${styles.gradeGood}`} onClick={() => grade('good', 'good')}>Tốt<span>đủ ý, rõ ràng</span></button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
