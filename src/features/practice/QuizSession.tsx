import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QUESTIONS } from '../../content/index.ts';
import type { Question } from '../../content/index.ts';
import { useProgress } from '../../lib/progress.ts';
import { QuizCard } from './QuizCard.tsx';
import styles from './Practice.module.css';

const TOPICS: { id: 'all' | 'home' | Question['pillar']; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'facility', label: 'Tổng quan' },
  { id: 'power', label: 'Điện' },
  { id: 'cooling', label: 'Lạnh' },
  { id: 'network', label: 'Mạng' },
  { id: 'ops', label: 'Vận hành NOC' },
  { id: 'safety', label: 'An toàn' },
  { id: 'home', label: 'Điện dân dụng' },
];

/** Câu điện dân dụng có chủ đề riêng, không trộn vào "Điện" của data center */
const isHome = (q: Question) => q.lessonId?.startsWith('m1h-') ?? false;
const COUNTS = [5, 10, 20];

function pick<T>(arr: T[], n: number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export function QuizSession() {
  const { review } = useProgress();
  const [topic, setTopic] = useState<(typeof TOPICS)[number]['id']>('all');
  const [count, setCount] = useState(10);
  const [run, setRun] = useState<Question[] | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);

  const pool = QUESTIONS.filter((q) => q.kind === 'mcq' && (topic === 'all' || (topic === 'home' ? isHome(q) : q.pillar === topic && !isHome(q))));

  if (!run) {
    return (
      <main className={styles.page}>
        <nav className={styles.crumbs}><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span>Trắc nghiệm</span></nav>
        <h1>Trắc nghiệm</h1>
        <div className={`panel ${styles.card} ${styles.setup}`}>
          <div className={styles.setupRow} role="group" aria-label="Chủ đề">
            <span>Chủ đề</span>
            {TOPICS.map((t) => (<button key={t.id} type="button" className={styles.pill} aria-pressed={topic === t.id} onClick={() => setTopic(t.id)}>{t.label}</button>))}
          </div>
          <div className={styles.setupRow} role="group" aria-label="Số câu">
            <span>Số câu</span>
            {COUNTS.map((c) => (<button key={c} type="button" className={styles.pill} aria-pressed={count === c} onClick={() => setCount(c)}>{c}</button>))}
          </div>
          <p className={styles.lede}>{pool.length} câu có sẵn ở chủ đề này{pool.length < count ? `, sẽ dùng cả ${pool.length}` : ''}.</p>
          <div className={styles.actions}>
            <button type="button" className="btn" disabled={pool.length === 0} onClick={() => { setRun(pick(pool, count)); setI(0); setScore(0); }}>Bắt đầu</button>
          </div>
        </div>
      </main>
    );
  }

  if (i >= run.length) {
    return (
      <main className={styles.page}>
        <div className={`panel ${styles.summary}`}>
          <h1>Kết quả</h1>
          <span className={styles.summaryNum}>{score}/{run.length}</span>
          <p>{score === run.length ? 'Đúng hết.' : 'Những câu sai sẽ quay lại sớm trong Thẻ ghi nhớ.'}</p>
          <div className={styles.actions}>
            <button type="button" className="btn" onClick={() => setRun(null)}>Làm lại</button>
            <Link to="/on-tap" className="btn btn-ghost">Về trang Ôn tập</Link>
          </div>
        </div>
      </main>
    );
  }

  const q = run[i];
  return (
    <main className={styles.page}>
      <nav className={styles.crumbs}><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span>Trắc nghiệm</span></nav>
      <div className={styles.progress}>
        <span>{i + 1} / {run.length}</span>
        <div className={styles.progressBar}><div className={styles.progressFill} style={{ width: `${(i / run.length) * 100}%` }} /></div>
      </div>
      <div className={`panel ${styles.card}`}>
        <QuizCard
          key={q.id}
          question={q}
          onAnswered={(ok) => { if (ok) setScore((s) => s + 1); review(q.id, ok ? 'good' : 'again'); }}
          footer={<div className={styles.actions}><button type="button" className="btn" onClick={() => setI((n) => n + 1)}>{i + 1 === run.length ? 'Xem kết quả' : 'Câu tiếp theo'}</button></div>}
        />
      </div>
    </main>
  );
}
