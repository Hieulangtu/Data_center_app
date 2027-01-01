import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { LESSON_BY_ID, LESSONS, MODULES, QUESTIONS, DEVICE_BY_ID } from '../../content/index.ts';
import type { Lesson, Question } from '../../content/index.ts';
import { currentPart, splitLesson, splitTitle } from '../../lib/lessonLayout.ts';
import type { View } from '../../lib/lessonLayout.ts';
import { useProgress } from '../../lib/progress.ts';
import { QuizCard } from '../practice/QuizCard.tsx';
import { Widget } from './Widgets.tsx';
import { Photo, PhotoRow } from './Figures.tsx';
import { Sim } from './Sims.tsx';
import { Diagram } from './Diagrams.tsx';
import styles from './LessonPage.module.css';

const LESSON_ID = /\bm\d+[a-z]?-[a-z0-9]+(?:-[a-z0-9]+)*\b/g;

/** Ô bảng: mã bài học (ví dụ m3-osi) được đổi thành liên kết kèm tên bài; phần chữ còn lại giữ nguyên. */
function Cell({ text }: { text: string }) {
  const ids = (text.match(LESSON_ID) ?? []).filter((id) => LESSON_BY_ID[id]);
  if (ids.length === 0) return <>{text}</>;
  const rest = text
    .replace(LESSON_ID, '|')
    .split('|')
    .map((x) => x.replace(/^[\s,]+|[\s,]+$/g, '').replace(/^và\s+/, ''))
    .filter(Boolean)
    .join('; ');
  return (
    <>
      <ul className={styles.cellLinks}>
        {ids.map((id) => (
          <li key={id}><Link to={`/hoc/${id}`}>{LESSON_BY_ID[id].title.split(':')[0]}</Link></li>
        ))}
      </ul>
      {rest && <span className={styles.cellRest}>{rest}</span>}
    </>
  );
}

type NoteKind = 'tip' | 'warn' | 'verify' | 'colo';
/** Mỗi loại ghi chú có tên, màu và hình riêng, luôn hiện đủ cả ba để không phải đoán. */
const NOTE: Record<NoteKind, { label: string; icon: ReactNode }> = {
  tip: { label: 'Mẹo', icon: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z" /> },
  warn: { label: 'Lưu ý', icon: <path d="M12 4 2.8 20h18.4L12 4Zm0 6v4.5M12 17.2v.3" /> },
  verify: { label: 'Cần kiểm chứng', icon: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2.9-1.2 1.8M12 16.6v.3" /> },
  colo: { label: 'Góc nhìn thực tế', icon: <path d="M4 21V5l9-2v18M13 9l7 2v10M2 21h20M7 8h2M7 12h2M7 16h2M16 14h1M16 17h1" /> },
};
const Icon = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;

function CodeBlock({ text, caption }: { text: string; caption?: string }) {
  const [msg, setMsg] = useState('');
  const copy = () => {
    const ok = navigator.clipboard?.writeText(text);
    if (!ok) { setMsg('Không chép được, hãy bôi đen'); return; }
    ok.then(() => setMsg('Đã chép'), () => setMsg('Không chép được, hãy bôi đen'));
  };
  useEffect(() => { if (!msg) return; const id = window.setTimeout(() => setMsg(''), 2500); return () => window.clearTimeout(id); }, [msg]);
  return (
    <figure className={styles.code}>
      <div className={styles.codeBar}>
        <figcaption>{caption ?? 'Ví dụ để đọc và chép'}</figcaption>
        <button type="button" onClick={copy} data-noprint><span role="status">{msg || 'Chép'}</span></button>
      </div>
      <pre tabIndex={0}><code>{text}</code></pre>
    </figure>
  );
}

/** Bảng: trên điện thoại mỗi hàng thành một khối có nhãn cột, nên không phải kéo ngang. */
function DataTable({ head, rows, caption }: { head: string[]; rows: string[][]; caption?: string }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table} role="table">
        {caption && <caption>{caption}</caption>}
        <thead role="rowgroup"><tr role="row">{head.map((h, i) => <th key={i} role="columnheader" scope="col">{h}</th>)}</tr></thead>
        <tbody role="rowgroup">
          {rows.map((r, n) => (
            <tr key={n} role="row">
              {r.map((c, j) => (j === 0
                ? <th key={j} role="rowheader" scope="row">{c}</th>
                : <td key={j} role="cell"><span className={styles.cellHead} aria-hidden="true">{head[j]}</span><div><Cell text={c} /></div></td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Try = ({ children }: { children: ReactNode }) => (
  <div className={styles.try}>
    <p className={styles.tryLabel}><Icon><path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V12m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L4.3 14.8a1.6 1.6 0 0 1 2.4-2.1L8 14" /></Icon>Tự tay thử</p>
    {children}
  </div>
);

function Blocks({ blocks }: { blocks: View[] }) {
  return blocks.map((b, i) => {
    switch (b.t) {
      case 'h': return null;
      case 'p': return <p key={i} className={styles.p}>{b.text}</p>;
      case 'ul': return <ul key={i} className={styles.ul}>{b.items.map((t, n) => <li key={n}>{t}</li>)}</ul>;
      case 'ol': return <ol key={i} className={styles.ol}>{b.items.map((t, n) => <li key={n}><span>{t}</span></li>)}</ol>;
      case 'note':
        return (
          <aside key={i} className={styles.note} data-kind={b.kind}>
            <p className={styles.noteKind}><Icon>{NOTE[b.kind].icon}</Icon>{NOTE[b.kind].label}</p>
            {b.title && b.title !== NOTE[b.kind].label && <strong>{b.title}</strong>}
            <p>{b.text}</p>
          </aside>
        );
      case 'table': return <DataTable key={i} head={b.head} rows={b.rows} caption={b.caption} />;
      case 'widget': return <Try key={i}><Widget id={b.id} /></Try>;
      case 'sim': return <Try key={i}><Sim id={b.id} /></Try>;
      case 'figure': return <Diagram key={i} id={b.id} caption={b.caption} />;
      case 'photo': return <Photo key={i} id={b.id} caption={b.caption} />;
      case 'photos': return <PhotoRow key={i} ids={b.ids} />;
      case 'code': return <CodeBlock key={i} text={b.text} caption={b.caption} />;
      case 'links':
        return (
          <div key={i} className={styles.more}>
            <p>Xem thêm</p>
            <ul>{b.items.map((l, n) => <li key={n}><Link to={l.to}>{l.label}</Link></li>)}</ul>
          </div>
        );
    }
  });
}

interface Stop { id: string; title: string }

/** Theo dõi phần đang đọc theo vị trí cuộn. */
function useCurrent(stops: Stop[]): number {
  const [cur, setCur] = useState(-1);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const tops = stops.map((s) => document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity);
      const room = document.documentElement.scrollHeight - window.innerHeight;
      setCur(currentPart(tops, window.innerHeight * 0.3, room > 40 && window.scrollY >= room - 4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, [stops]);
  return cur;
}

/** Thanh dẫn đường duy nhất của bài: hoặc các phần trong bài, hoặc danh sách bài của mô-đun, không hiện cả hai. */
function Guide({ lesson, stops, siblings, modTitle }: { lesson: Lesson; stops: Stop[]; siblings: Lesson[]; modTitle: string }) {
  const lessonsDone = useProgress((s) => s.lessonsDone);
  const [list, setList] = useState(false);
  const [open, setOpen] = useState(false);
  const cur = useCurrent(stops);
  const idx = siblings.findIndex((l) => l.id === lesson.id);
  const go = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    el?.focus({ preventScroll: true });
  };
  return (
    <aside className={styles.guide} data-open={open || undefined} data-noprint onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
      <button type="button" className={styles.here} aria-expanded={open} aria-controls="guide-body" onClick={() => setOpen((o) => !o)}>
        <span>{stops[cur]?.title ?? 'Các phần trong bài'}</span>
        <small>{cur >= 0 ? `${cur + 1}/${stops.length}` : `${stops.length} phần`}</small>
        <Icon><path d={open ? 'm6 15 6-6 6 6' : 'm6 9 6 6 6-6'} /></Icon>
      </button>
      <div id="guide-body" className={styles.guideBody}>
        <Link to={`/hoc#mod-${lesson.module}`} className={styles.guideMod}>{modTitle}</Link>
        <button type="button" className={styles.swap} aria-expanded={list} onClick={() => setList((v) => !v)}>
          <span>Bài {idx + 1} trong {siblings.length}</span><b>{list ? 'Về bài này' : 'Đổi bài'}</b>
        </button>
        {list ? (
          <nav aria-label="Các bài trong mô-đun">
            <ol className={styles.lessonList}>
              {siblings.map((l, i) => (
                <li key={l.id}>
                  <Link to={`/hoc/${l.id}`} aria-current={l.id === lesson.id ? 'page' : undefined}>
                    <span>{i + 1}</span><span>{splitTitle(l.title).main}{lessonsDone[l.id] && <em>Đã học</em>}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        ) : (
          <nav aria-label="Các phần trong bài">
            <ul className={styles.stops}>
              {stops.map((s, i) => <li key={s.id}><button type="button" data-past={i < cur || undefined} aria-current={i === cur ? 'location' : undefined} onClick={() => go(s.id)}>{s.title}</button></li>)}
            </ul>
          </nav>
        )}
      </div>
    </aside>
  );
}

/** Mỗi lúc một câu: trả lời xong mới hiện nút sang câu sau. */
function Quiz({ list, onAnswered }: { list: Question[]; onAnswered: (id: string, ok: boolean) => void }) {
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const top = useRef<HTMLParagraphElement>(null);
  const to = (n: number) => { setI(n); if (n === 0) setRight(0); top.current?.focus(); };
  const q = list[i];
  return (
    <div className={styles.quiz}>
      <p ref={top} tabIndex={-1} className={styles.quizNo}>{q ? `Câu ${i + 1} trong ${list.length}` : 'Kết quả'}</p>
      {q ? (
        <QuizCard
          key={q.id}
          question={q}
          onAnswered={(ok) => { if (ok) setRight((n) => n + 1); onAnswered(q.id, ok); }}
          footer={<div><button type="button" className="btn btn-ghost" onClick={() => to(i + 1)}>{i + 1 < list.length ? 'Câu tiếp' : 'Xem kết quả'}</button></div>}
        />
      ) : (
        <>
          <p><strong>Đúng {right} trong {list.length} câu.</strong> {right < list.length ? 'Câu sai đã được xếp vào mục Ôn tập.' : 'Bạn đã nắm bài này.'}</p>
          <div><button type="button" className="btn btn-ghost" onClick={() => to(0)}>Làm lại</button></div>
        </>
      )}
    </div>
  );
}

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const lesson = LESSON_BY_ID[lessonId];
  if (!lesson) {
    return (
      <main className={styles.missing}>
        <h1>Không có bài này</h1>
        <p><Link to="/hoc">Quay về danh sách bài học</Link></p>
      </main>
    );
  }
  return <LessonView key={lesson.id} lesson={lesson} />;
}

function LessonView({ lesson }: { lesson: Lesson }) {
  const { lessonsDone, setLessonDone, review } = useProgress();
  const navigate = useNavigate();
  const { intro, parts, answer } = useMemo(() => splitLesson(lesson.blocks), [lesson]);
  const quiz = useMemo(() => QUESTIONS.filter((q) => q.lessonId === lesson.id && q.kind === 'mcq'), [lesson]);
  const stops = useMemo<Stop[]>(() => [
    ...parts.map((p) => ({ id: p.id, title: p.title })),
    ...(answer ? [{ id: 'tra-loi', title: 'Trả lời 30 giây' }] : []),
    ...(quiz.length ? [{ id: 'kiem-tra', title: 'Kiểm tra nhanh' }] : []),
  ], [parts, answer, quiz]);

  const modTitle = splitTitle(MODULES.find((m) => m.id === lesson.module)?.title ?? '').main;
  const siblings = LESSONS.filter((l) => l.module === lesson.module);
  const idx = siblings.findIndex((l) => l.id === lesson.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const done = !!lessonsDone[lesson.id];
  const devices = (lesson.deviceIds ?? []).map((id) => DEVICE_BY_ID[id]).filter(Boolean);
  const title = splitTitle(lesson.title);

  return (
    <div className={styles.layout}>
      <Guide lesson={lesson} stops={stops} siblings={siblings} modTitle={modTitle} />
      <main className={styles.sheet}>
        <header className={styles.head}>
          <p className={styles.where}><Link to={`/hoc#mod-${lesson.module}`}>{modTitle}</Link>, bài {idx + 1}</p>
          <h1>{title.main}{title.sub && <><span className="sr-only">: </span><span className={styles.sub}>{title.sub}</span></>}</h1>
          <p className={styles.summary}>{lesson.summary}</p>
          <p className={styles.meta}>{lesson.minutes} phút đọc{quiz.length > 0 && `, ${quiz.length} câu kiểm tra`}{done && <span>Đã học</span>}</p>
        </header>

        {intro.length > 0 && <div className={styles.intro}><Blocks blocks={intro} /></div>}

        {parts.map((p) => (
          <section key={p.id} id={p.id} tabIndex={-1} className={styles.part} aria-labelledby={`${p.id}-t`}>
            <h2 id={`${p.id}-t`}>{p.title}</h2>
            <Blocks blocks={p.blocks} />
          </section>
        ))}

        {answer && (
          <section id="tra-loi" tabIndex={-1} className={styles.answer} aria-labelledby="tra-loi-t">
            <h2 id="tra-loi-t">Trả lời 30 giây</h2>
            <p>Giả sử có người chỉ vào và hỏi bạn về bài này. Nói thành lời trước, rồi mở đáp án mẫu để so.</p>
            <details><summary>Mở đáp án mẫu</summary><p>{answer}</p></details>
          </section>
        )}

        {quiz.length > 0 && (
          <section id="kiem-tra" tabIndex={-1} className={styles.part} aria-labelledby="kiem-tra-t">
            <h2 id="kiem-tra-t">Kiểm tra nhanh</h2>
            <Quiz list={quiz} onAnswered={(id, ok) => review(id, ok ? 'good' : 'again')} />
          </section>
        )}

        <footer className={styles.foot}>
          <div className={styles.finish}>
            {!done && next && <button type="button" className="btn" onClick={() => { setLessonDone(lesson.id, true); navigate(`/hoc/${next.id}`); }}>Học xong, sang bài tiếp</button>}
            <button type="button" className={`btn ${done || next ? 'btn-ghost' : ''}`} onClick={() => setLessonDone(lesson.id, !done)}>{done ? 'Bỏ đánh dấu đã học' : next ? 'Chỉ đánh dấu đã học' : 'Đánh dấu đã học'}</button>
          </div>
          <nav className={styles.pager} aria-label="Bài trước và bài tiếp">
            {prev && <Link to={`/hoc/${prev.id}`}><small>Bài trước</small>{splitTitle(prev.title).main}</Link>}
            {next && <Link to={`/hoc/${next.id}`} className={styles.next}><small>Bài tiếp</small>{splitTitle(next.title).main}</Link>}
          </nav>
          {devices.length > 0 && (
            <div className={styles.more}>
              <p>Thiết bị trong bài</p>
              <ul>{devices.map((d) => <li key={d.id}><Link to={`/thiet-bi/${d.id}`}>{d.nameVi}{d.abbr && ` (${d.abbr})`}</Link></li>)}</ul>
            </div>
          )}
          <details className={styles.sources}>
            <summary>Nguồn tham khảo ({lesson.sources.length})</summary>
            <ul>{lesson.sources.map((s, n) => <li key={n}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}{s.org && `, ${s.org}`}{s.note && `. ${s.note}`}</li>)}</ul>
          </details>
        </footer>
      </main>
    </div>
  );
}
