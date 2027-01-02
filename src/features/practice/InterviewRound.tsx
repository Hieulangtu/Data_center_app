import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LESSON_BY_ID } from '../../content/index.ts';
import { ROLES, isBookend, mmss, paceOf, summarize } from '../../lib/interview.ts';
import type { Answer, RoleId, RoundResult, Slot } from '../../lib/interview.ts';
import { useProgress, useSaved } from '../../lib/progress.ts';
import type { Grade } from '../../lib/srs.ts';
import s from './InterviewRound.module.css';

export const HISTORY_KEY = 'interview:history';
const KEEP = 20;
const PACE = { cut: 'hết giờ', short: 'nói quá ngắn', ok: 'vừa giờ' };
const GRADES: { g: Grade; label: string }[] = [{ g: 'again', label: 'Chưa tốt' }, { g: 'hard', label: 'Tạm được' }, { g: 'good', label: 'Tốt' }];

/** Dải thời gian: mỗi câu một đoạn dài đúng bằng số giây được nói. */
function Strip({ round, used, now }: { round: Slot[]; used: Answer[]; now?: number }) {
  return (
    <div className={s.strip} aria-hidden="true">
      {round.map((slot, i) => {
        const a = used[i];
        const fill = a ? a.used / a.seconds : i === used.length && now !== undefined ? now / slot.seconds : 0;
        return <span key={slot.q.id} className={s.seg} data-pace={a ? paceOf(a) : undefined} data-now={!a && i === used.length && now !== undefined ? '' : undefined} style={{ flexGrow: slot.seconds }}><i style={{ width: `${Math.min(1, fill) * 100}%` }} /></span>;
      })}
    </div>
  );
}

interface Props { round: Slot[]; role: RoleId; minutes: number; stream: MediaStream | null; onExit: () => void }

export function InterviewRound({ round, role, minutes, stream, onExit }: Props) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [clips, setClips] = useState<Record<string, string>>({});
  const urls = useRef<string[]>([]);

  // Bản ghi chỉ nằm trong bộ nhớ trang: rời vòng là tắt micro và xóa.
  useEffect(() => {
    const made = urls.current;
    return () => { made.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);
  const finished = answers.length === round.length;
  useEffect(() => { if (finished) stream?.getTracks().forEach((t) => t.stop()); }, [finished, stream]);

  if (finished) return <Review round={round} answers={answers} setAnswers={setAnswers} clips={clips} role={role} minutes={minutes} onExit={onExit} />;
  return (
    <Asking
      key={answers.length}
      round={round} answers={answers} stream={stream} onExit={onExit}
      onClip={(id, blob) => { const u = URL.createObjectURL(blob); urls.current.push(u); setClips((c) => ({ ...c, [id]: u })); }}
      onDone={(a) => setAnswers((all) => (all.some((x) => x.id === a.id) ? all : [...all, a]))}
    />
  );
}

function Asking({ round, answers, stream, onClip, onDone, onExit }: { round: Slot[]; answers: Answer[]; stream: MediaStream | null; onClip: (id: string, b: Blob) => void; onDone: (a: Answer) => void; onExit: () => void }) {
  const { q, seconds } = round[answers.length];
  const [used, setUsed] = useState(0);
  const start = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);
  const cb = useRef({ onDone, onClip });
  useEffect(() => { cb.current = { onDone, onClip }; });

  // Tính theo đồng hồ máy, không đếm nhịp: thẻ trình duyệt bị ẩn thì giờ vẫn đúng.
  useEffect(() => {
    start.current = performance.now();
    title.current?.focus();
    const t = window.setInterval(() => {
      const u = (performance.now() - start.current) / 1000;
      setUsed(Math.min(u, seconds));
      if (u >= seconds) { window.clearInterval(t); cb.current.onDone({ id: q.id, used: seconds, seconds, cut: true }); }
    }, 200);
    return () => window.clearInterval(t);
  }, [q.id, seconds]);

  useEffect(() => {
    if (!stream?.active) return;
    const rec = new MediaRecorder(stream);
    const parts: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    rec.onstop = () => { if (parts.length) cb.current.onClip(q.id, new Blob(parts, { type: rec.mimeType })); };
    rec.start();
    return () => { if (rec.state !== 'inactive') rec.stop(); };
  }, [stream, q.id]);

  const left = Math.ceil(seconds - used);
  const last = answers.length + 1 === round.length;
  return (
    <main className={s.page}>
      <Strip round={round} used={answers} now={used} />
      <p className={s.meta}>
        <span>Câu {answers.length + 1} trong {round.length}</span>
        {stream && <span className={s.rec}>Đang ghi âm</span>}
        <span className={s.clock} data-low={left <= 15 ? '' : undefined}>{mmss(left)}</span>
      </p>
      <span className="sr-only" role="status">{left <= 15 ? 'Còn dưới 15 giây' : ''}</span>
      <h1 ref={title} tabIndex={-1} className={s.ask}>{q.q}</h1>
      <div className={s.actions}>
        <button type="button" className="btn" onClick={() => onDone({ id: q.id, used: Math.min(seconds, (performance.now() - start.current) / 1000), seconds, cut: false })}>{last ? 'Trả lời xong, xem lại' : 'Trả lời xong, câu tiếp'}</button>
        <button type="button" className="btn btn-ghost" onClick={onExit}>Bỏ vòng này</button>
      </div>
      <p className={s.hint}>Nói thành tiếng. Hết giờ thì sang câu kế tiếp, đáp án mẫu chờ ở cuối vòng.</p>
    </main>
  );
}

function Review({ round, answers, setAnswers, clips, role, minutes, onExit }: { round: Slot[]; answers: Answer[]; setAnswers: (f: (a: Answer[]) => Answer[]) => void; clips: Record<string, string>; role: RoleId; minutes: number; onExit: () => void }) {
  const review = useProgress((st) => st.review);
  const [history, setHistory] = useSaved<RoundResult[]>(HISTORY_KEY, () => []);
  const [saved, setSaved] = useState(false);
  const graded = answers.filter((a) => a.grade).length;
  const sum = useMemo(() => summarize(answers, role, minutes, 0), [answers, role, minutes]);
  const cut = answers.filter((a) => a.cut).length;
  const short = answers.filter((a) => paceOf(a) === 'short').length;

  const save = () => {
    for (const a of answers) if (a.grade && !isBookend(a.id)) review(a.id, a.grade);
    setHistory([...history, { ...sum, at: Date.now() }].slice(-KEEP));
    setSaved(true);
  };

  return (
    <main className={s.page}>
      <h1>Xem lại vòng phỏng vấn</h1>
      <p className={s.lede}>
        {ROLES.find((r) => r.id === role)!.label}, {round.length} câu. {cut === 0 && short === 0 ? 'Câu nào cũng nói vừa giờ.' : `${cut} câu hết giờ giữa chừng, ${short} câu nói quá ngắn.`} So từng câu với đáp án mẫu rồi tự chấm.
      </p>
      <Strip round={round} used={answers} />
      <ol className={s.list}>
        {round.map(({ q }, i) => {
          const a = answers[i];
          const lesson = q.lessonId ? LESSON_BY_ID[q.lessonId] : undefined;
          const pace = paceOf(a);
          return (
            <li key={q.id} className={s.item}>
              <h2>{q.q}</h2>
              <p className={s.pace} data-pace={pace}>Nói {mmss(a.used)} trên {mmss(a.seconds)}, {PACE[pace]}</p>
              {clips[q.id] && <audio controls preload="metadata" src={clips[q.id]} aria-label={`Bản ghi câu ${i + 1}`} />}
              <details>
                <summary>Đáp án mẫu</summary>
                <p>{q.shortAnswer}</p>
                {q.fullAnswer && <p>{q.fullAnswer}</p>}
                {q.pitfalls && q.pitfalls.length > 0 && <><h3>Đừng nói</h3><ul>{q.pitfalls.map((p) => <li key={p}>{p}</li>)}</ul></>}
                {q.followUps && q.followUps.length > 0 && <><h3>Có thể bị hỏi tiếp</h3><ul>{q.followUps.map((p) => <li key={p}>{p}</li>)}</ul></>}
                {q.needsVerify && <span className="verify">cần kiểm chứng</span>}
                {lesson && <p><Link to={`/hoc/${lesson.id}`} target="_blank">Đọc bài: {lesson.title.split(':')[0]} (mở thẻ mới)</Link></p>}
              </details>
              <div className={s.grades} role="group" aria-label={`Tự chấm câu ${i + 1}`}>
                {GRADES.map(({ g, label }) => (
                  <button key={g} type="button" data-g={g} aria-pressed={a.grade === g} disabled={saved} onClick={() => setAnswers((all) => all.map((x) => (x.id === a.id ? { ...x, grade: g } : x)))}>{label}</button>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      {saved ? (
        <div className={s.end} role="status">
          <p><strong>Đã lưu.</strong> Tốt {sum.good}, tạm được {sum.ok}, chưa tốt {sum.bad}. Câu chưa tốt sẽ được hỏi lại trước ở vòng sau.</p>
          <div className={s.actions}><button type="button" className="btn" onClick={onExit}>Vòng mới</button><Link to="/on-tap" className="btn btn-ghost">Về trang Ôn tập</Link></div>
        </div>
      ) : (
        <div className={s.end}>
          <p>Đã chấm {graded} trên {answers.length} câu.{Object.keys(clips).length > 0 && ' Bản ghi âm sẽ mất khi bạn rời trang này.'}</p>
          <div className={s.actions}><button type="button" className="btn" disabled={graded === 0} onClick={save}>Lưu kết quả</button><button type="button" className="btn btn-ghost" onClick={onExit}>Thoát, không lưu</button></div>
        </div>
      )}
    </main>
  );
}
