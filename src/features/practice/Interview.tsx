import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QUESTIONS, DEVICE_BY_ID, LESSON_BY_ID } from '../../content/index.ts';
import type { Question } from '../../content/index.ts';
import { MINUTES, ROLES, buildRound, poolFor } from '../../lib/interview.ts';
import type { RoleId, RoundResult, Slot } from '../../lib/interview.ts';
import { useProgress, useSaved } from '../../lib/progress.ts';
import type { Grade } from '../../lib/srs.ts';
import { HISTORY_KEY, InterviewRound } from './InterviewRound.tsx';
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

/** Hai cách luyện: cả vòng liên tục như thật, hoặc từng câu có đáp án ngay. */
export function Interview() {
  const [mode, setMode] = useState<'round' | 'single'>('round');
  return mode === 'round' ? <RoundSetup onSingle={() => setMode('single')} /> : <SingleDrill onRound={() => setMode('round')} />;
}

function RoundSetup({ onSingle }: { onSingle: () => void }) {
  const [roleId, setRoleId] = useState<RoleId>('intern');
  const [minutes, setMinutes] = useState<number>(10);
  const [record, setRecord] = useState(false);
  const [micError, setMicError] = useState('');
  const [starting, setStarting] = useState(false);
  const [run, setRun] = useState<{ round: Slot[]; stream: MediaStream | null } | null>(null);
  const [history] = useSaved<RoundResult[]>(HISTORY_KEY, () => []);
  const mic = useRef<MediaStream | null>(null);
  const alive = useRef(true);
  const stopMic = () => { mic.current?.getTracks().forEach((t) => t.stop()); mic.current = null; };
  useEffect(() => { alive.current = true; return () => { alive.current = false; stopMic(); }; }, []);

  const role = ROLES.find((r) => r.id === roleId)!;
  const start = async () => {
    setMicError('');
    let stream: MediaStream | null = null;
    if (record) {
      setStarting(true);
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch { setMicError('Không dùng được micro. Cho phép micro cho trang này trong trình duyệt, hoặc bỏ chọn ghi âm rồi bắt đầu lại.'); }
      setStarting(false);
      if (!stream) return;
      if (!alive.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      mic.current = stream;
    }
    const pool = poolFor(role, QUESTIONS, (id) => LESSON_BY_ID[id]?.module);
    setRun({ round: buildRound(pool, useProgress.getState().cards, minutes), stream });
  };

  if (run) return <InterviewRound round={run.round} stream={run.stream} role={roleId} minutes={minutes} onExit={() => { stopMic(); setRun(null); }} />;

  return (
    <main className={styles.page}>
      <nav className={styles.crumbs}><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span>Phỏng vấn</span></nav>
      <h1>Vòng phỏng vấn</h1>
      <p className={styles.lede}>Các câu nối tiếp nhau, mỗi câu có giờ, không xem đáp án giữa chừng. Cuối vòng bạn mới so với đáp án mẫu và tự chấm.</p>
      <div className={`panel ${styles.card} ${styles.setup}`}>
        <div className={styles.setupRow} role="group" aria-label="Vị trí">
          <span>Vị trí</span>
          {ROLES.map((r) => (<button key={r.id} type="button" className={styles.pill} aria-pressed={roleId === r.id} onClick={() => setRoleId(r.id)}>{r.label}</button>))}
        </div>
        <p>{role.hint}.</p>
        <div className={styles.setupRow} role="group" aria-label="Thời lượng">
          <span>Thời lượng</span>
          {MINUTES.map((m) => (<button key={m} type="button" className={styles.pill} aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} phút</button>))}
        </div>
        <label className={styles.check}>
          <input type="checkbox" checked={record} onChange={(e) => setRecord(e.target.checked)} />
          <span>Ghi âm để nghe lại. Bản ghi chỉ ở trong trang này, không lưu và không gửi đi đâu.</span>
        </label>
        {micError && <p role="alert">{micError}</p>}
        <div className={styles.actions}>
          <button type="button" className="btn" disabled={starting} onClick={() => void start()}>{starting ? 'Đang chờ quyền micro' : 'Bắt đầu vòng'}</button>
          <button type="button" className="btn btn-ghost" onClick={onSingle}>Luyện từng câu</button>
        </div>
      </div>
      {history.length > 0 && (
        <section>
          <h2 className={styles.histHead}>Các vòng gần đây</h2>
          <table className={styles.hist}>
            <thead><tr><th scope="col">Ngày</th><th scope="col">Vị trí</th><th scope="col">Tốt</th><th scope="col">Tạm được</th><th scope="col">Chưa tốt</th><th scope="col">Hết giờ</th></tr></thead>
            <tbody>
              {history.slice(-6).reverse().map((h) => (
                <tr key={h.at}><td>{new Date(h.at).toLocaleDateString('vi-VN')}</td><td>{ROLES.find((r) => r.id === h.role)?.label}, {h.minutes} phút</td><td>{h.good}</td><td>{h.ok}</td><td>{h.bad}</td><td>{h.cut}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}

function SingleDrill({ onRound }: { onRound: () => void }) {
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
        <h1>Luyện từng câu</h1>
        <p className={styles.lede}>Mỗi câu có đồng hồ {LIMIT} giây. Hãy nói thành tiếng, không chỉ nghĩ trong đầu, rồi mở đáp án mẫu để so và tự chấm.</p>
        <div className={`panel ${styles.card} ${styles.setup}`}>
          <div className={styles.setupRow} role="group" aria-label="Mức độ">
            <span>Mức</span>
            {LEVELS.map((l) => (<button key={l.id} type="button" className={styles.pill} aria-pressed={level === l.id} onClick={() => setLevel(l.id)}>{l.label}</button>))}
          </div>
          <p className={styles.lede}>{pool.length} câu có sẵn. Mỗi lượt lấy tối đa 5 câu ngẫu nhiên.</p>
          <div className={styles.actions}>
            <button type="button" className="btn" disabled={pool.length === 0} onClick={() => { setRun(shuffled(pool).slice(0, 5)); setI(0); setShown(false); setLeft(LIMIT); setTally({ bad: 0, ok: 0, good: 0 }); }}>Bắt đầu</button>
            <button type="button" className="btn btn-ghost" onClick={onRound}>Cả vòng liên tục</button>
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
