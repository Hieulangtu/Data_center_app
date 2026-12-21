import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LESSON_BY_ID, LESSONS, MODULES, QUESTIONS, DEVICE_BY_ID } from '../../content/index.ts';
import type { Block } from '../../content/index.ts';
import { useProgress } from '../../lib/progress.ts';
import { QuizCard } from '../practice/QuizCard.tsx';
import { Widget } from './Widgets.tsx';
import { Photo, PhotoRow } from './Figures.tsx';
import { Sim } from './Sims.tsx';
import { Diagram } from './Diagrams.tsx';
import styles from './LessonPage.module.css';

const LESSON_ID = /\bm\d[a-z]?-[a-z0-9]+(?:-[a-z0-9]+)*\b/g;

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

const NOTE_LABEL: Record<'tip' | 'warn' | 'verify' | 'colo', string> = {
  tip: 'Mẹo',
  warn: 'Lưu ý',
  verify: 'Cần kiểm chứng',
  colo: 'Góc nhìn thực tế',
};

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h': return <h2 key={i} id={`sec-${i}`} className={styles.h2}>{b.text}</h2>;
          case 'p': return <p key={i} className={styles.p}>{b.text}</p>;
          case 'ul': return <ul key={i} className={styles.ul}>{b.items.map((t) => <li key={t}>{t}</li>)}</ul>;
          case 'ol': return <ol key={i} className={styles.ol}>{b.items.map((t) => <li key={t}>{t}</li>)}</ol>;
          case 'note':
            return (
              <aside key={i} className={`${styles.note} ${styles[`note_${b.kind}`]}`}>
                <strong>{b.title ?? NOTE_LABEL[b.kind]}</strong>
                <p>{b.text}</p>
              </aside>
            );
          case 'table':
            return (
              <div key={i} className={styles.tableWrap}>
                <table className={styles.table}>
                  {b.caption && <caption>{b.caption}</caption>}
                  <thead><tr>{b.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>{b.rows.map((r) => <tr key={r.join('|')}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}><Cell text={c} /></td>))}</tr>)}</tbody>
                </table>
              </div>
            );
          case 'widget': return <Widget key={i} id={b.id} />;
          case 'sim': return <Sim key={i} id={b.id} />;
          case 'figure': return <Diagram key={i} id={b.id} caption={b.caption} />;
          case 'photo': return <Photo key={i} id={b.id} caption={b.caption} />;
          case 'photos': return <PhotoRow key={i} ids={b.ids} />;
          case 'link': return <p key={i}><Link className="btn btn-ghost" to={b.to}>{b.label}</Link></p>;
          case 'code':
            return (
              <figure key={i} className={styles.code}>
                <pre tabIndex={0}><code>{b.text}</code></pre>
                {b.caption && <figcaption>{b.caption}</figcaption>}
              </figure>
            );
          case 'answer30':
            return (
              <section key={i} className={styles.answer}>
                <h3>Trả lời 30 giây</h3>
                <p className={styles.answerHint}>Tự nói thành lời trước, rồi mở đáp án mẫu để so.</p>
                <details><summary>Mở đáp án mẫu</summary><p>{b.text}</p></details>
              </section>
            );
        }
      })}
    </>
  );
}

/** Thanh tiến độ đọc: mỏng, dính sát dưới thanh đầu trang; cập nhật trực tiếp vào DOM nên không làm trang giật. */
function ReadProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const r = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${r})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return <div className={styles.progress} aria-hidden="true" data-noprint><div ref={bar} className={styles.progressBar} /></div>;
}

/** "Trong bài này": nhảy tới từng mục mà không đổi địa chỉ trang (trang dùng # cho đường dẫn). */
function Outline({ blocks }: { blocks: Block[] }) {
  const items = blocks.map((b, i) => (b.t === 'h' ? { i, text: b.text } : null)).filter((x): x is { i: number; text: string } => x !== null);
  if (items.length < 3) return null;
  const go = (i: number) => {
    const el = document.getElementById(`sec-${i}`);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  return (
    <nav className={styles.outline} aria-label="Trong bài này">
      <p className={styles.outlineTitle}>Trong bài này</p>
      <ul>
        {items.map((x) => (<li key={x.i}><button type="button" onClick={() => go(x.i)}>{x.text}</button></li>))}
      </ul>
    </nav>
  );
}

/** Mục lục các bài trong mô-đun. Trên điện thoại mặc định thu gọn để nội dung bài lên trước. */
function Toc({ title, items, currentId, done }: { title?: string; items: { id: string; title: string }[]; currentId: string; done: Record<string, number | boolean | undefined> }) {
  const [open, setOpen] = useState(false);
  const idx = items.findIndex((l) => l.id === currentId);
  return (
    <aside className={styles.toc} aria-label="Các bài trong mô-đun">
      <p className={styles.tocTitle}>{title}</p>
      <button type="button" className={`btn btn-ghost ${styles.tocToggle}`} aria-expanded={open} aria-controls="toc-list" onClick={() => setOpen((o) => !o)}>
        {open ? 'Ẩn danh sách bài' : `Bài ${idx + 1}/${items.length}. Xem các bài trong mô-đun`}
      </button>
      <ol id="toc-list" className={open ? styles.tocOpen : styles.tocList}>
        {items.map((l, i) => (
          <li key={l.id}>
            <Link to={`/hoc/${l.id}`} className={`${styles.tocLink} ${l.id === currentId ? styles.tocActive : ''}`} aria-current={l.id === currentId ? 'page' : undefined}>
              <span className={`${styles.tocDot} ${done[l.id] ? styles.tocDone : ''}`} aria-hidden="true" />
              <span>{i + 1}. {l.title.split(':')[0]}</span>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  );
}

export function LessonPage() {
  const { lessonId = '' } = useParams();
  const lesson = LESSON_BY_ID[lessonId];
  const { lessonsDone, setLessonDone, review } = useProgress();

  if (!lesson) {
    return (
      <main className={styles.page}>
        <h1>Không có bài này</h1>
        <p><Link to="/hoc">Quay về danh sách bài học</Link></p>
      </main>
    );
  }

  const mod = MODULES.find((m) => m.id === lesson.module);
  const siblings = LESSONS.filter((l) => l.module === lesson.module);
  const idx = siblings.findIndex((l) => l.id === lesson.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const done = !!lessonsDone[lesson.id];
  const quiz = QUESTIONS.filter((q) => q.lessonId === lesson.id && q.kind === 'mcq');
  const devices = (lesson.deviceIds ?? []).map((id) => DEVICE_BY_ID[id]).filter(Boolean);

  return (
    <div className={styles.layout}>
      <Toc key={lesson.id} title={mod?.title} items={siblings} currentId={lesson.id} done={lessonsDone} />

      <ReadProgress />
      <main className={styles.page}>
        <nav className={styles.crumbs} aria-label="Vị trí">
          <Link to="/hoc">Bài học</Link><span aria-hidden="true">/</span><Link to={`/hoc#mod-${lesson.module}`}>{mod?.title}</Link>
        </nav>
        <header className={styles.head}>
          <h1>{lesson.title}</h1>
          <p className={styles.summary}>{lesson.summary}</p>
          <p className={styles.meta}><span className="chip">{lesson.minutes} phút đọc</span>{done && <span className="chip">Đã học</span>}</p>
        </header>

        <Outline blocks={lesson.blocks} />

        <Blocks blocks={lesson.blocks} />

        {devices.length > 0 && (
          <section className={styles.related}>
            <h2 className={styles.h2}>Xem thiết bị liên quan</h2>
            <ul className={styles.relList}>
              {devices.map((d) => (<li key={d.id}><Link to={`/thiet-bi/${d.id}`} className="btn btn-ghost">{d.abbr ?? d.nameVi}</Link></li>))}
            </ul>
          </section>
        )}

        {quiz.length > 0 && (
          <section className={styles.check}>
            <h2 className={styles.h2}>Kiểm tra nhanh</h2>
            {quiz.map((q) => (
              <QuizCard key={q.id} question={q} onAnswered={(ok) => review(q.id, ok ? 'good' : 'again')} />
            ))}
          </section>
        )}

        <footer className={styles.foot}>
          <button type="button" className={`btn ${done ? 'btn-ghost' : ''}`} onClick={() => setLessonDone(lesson.id, !done)}>
            {done ? 'Bỏ đánh dấu đã học' : 'Đánh dấu đã học'}
          </button>
          <div className={styles.pager}>
            {prev && <Link to={`/hoc/${prev.id}`} className="btn btn-ghost">Bài trước: {prev.title}</Link>}
            {next && <Link to={`/hoc/${next.id}`} className="btn">Bài tiếp: {next.title}</Link>}
          </div>
          <p className={styles.sources}>
            <strong>Nguồn: </strong>
            {lesson.sources.map((s) => `${s.title}${s.org ? ` (${s.org})` : ''}${s.note ? `. ${s.note}` : ''}`).join(' · ')}
          </p>
        </footer>
      </main>
    </div>
  );
}
