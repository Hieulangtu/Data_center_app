import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { LESSONS, LESSON_BY_ID, MODULES, PATHS, UPCOMING } from '../../content/index.ts';
import { useProgress } from '../../lib/progress.ts';
import styles from './LearnPage.module.css';

export function LearnPage() {
  const lessonsDone = useProgress((s) => s.lessonsDone);
  const pageRef = useRef<HTMLElement>(null);
  const setAll = (open: boolean) => pageRef.current?.querySelectorAll<HTMLDetailsElement>('details[data-mod]').forEach((d) => { d.open = open; });
  // mô-đun đầu tiên còn bài chưa học được mở sẵn
  const firstOpen = MODULES.find((m) => LESSONS.some((l) => l.module === m.id && !lessonsDone[l.id]))?.id ?? MODULES[0]?.id;
  return (
    <main className={styles.page} ref={pageRef}>
      <header className={styles.head}>
        <h1>Bài học</h1>
        <p className={styles.lede}>Bài ngắn, có hình, bảng và công cụ tính. Mỗi bài kết thúc bằng đáp án nói 30 giây và câu kiểm tra.</p>
      </header>

      <nav className={styles.jump} aria-label="Đi nhanh tới một mục">
        <div>
          <span className={styles.jumpLabel}>Theo chứng chỉ</span>
          <ul>
            {PATHS.filter((p) => p.blueprint.length > 0).map((p) => (<li key={p.id}><Link to={`/hoc#${p.id}`} className="chip">{p.title.split(':')[0]}</Link></li>))}
          </ul>
        </div>
        <div>
          <span className={styles.jumpLabel}>Theo mô-đun</span>
          <ul>
            {MODULES.map((m) => (<li key={m.id}><Link to={`/hoc#mod-${m.id}`} className="chip">{m.title.split(':')[0]}</Link></li>))}
          </ul>
        </div>
        <div className={styles.jumpBtns}>
          <button type="button" className="btn btn-ghost" onClick={() => setAll(true)}>Mở hết mô-đun</button>
          <button type="button" className="btn btn-ghost" onClick={() => setAll(false)}>Thu gọn hết</button>
        </div>
      </nav>

      {MODULES.map((m) => {
        const ls = LESSONS.filter((l) => l.module === m.id);
        const d = ls.filter((l) => lessonsDone[l.id]).length;
        return (
          <details key={m.id} id={`mod-${m.id}`} data-mod className={`panel ${styles.mod}`} open={m.id === firstOpen}>
            <summary className={styles.modSum}>
              <span className={styles.modTitle}>
                <h2>{m.title}</h2>
                <span className={styles.modBlurb}>{m.blurb}</span>
              </span>
              <span className="chip">{d}/{ls.length} bài</span>
            </summary>
            <ol className={styles.lessons}>
              {ls.map((l, i) => (
                <li key={l.id}>
                  <Link to={`/hoc/${l.id}`} className={`panel ${styles.lesson}`}>
                    <span className={`${styles.idx} ${lessonsDone[l.id] ? styles.idxDone : ''}`}>{lessonsDone[l.id] ? '✓' : i + 1}</span>
                    <span className={styles.lessonText}>
                      <strong>{l.title}</strong>
                      <span>{l.summary}</span>
                    </span>
                    <span className="chip">{l.minutes} phút</span>
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        );
      })}

      {UPCOMING.length > 0 && (
        <section aria-labelledby="up-h">
          <h2 id="up-h" className={styles.h2}>Mô-đun đang dựng</h2>
          <ul className={styles.upcoming}>
            {UPCOMING.map((u) => (<li key={u.title}><strong>{u.title}</strong><span>{u.note}</span></li>))}
          </ul>
        </section>
      )}

      <section aria-labelledby="cert-h">
        <h2 id="cert-h" className={styles.h2}>Lộ trình chứng chỉ và độ phủ</h2>
        <p className={styles.blurb}>Mỗi chứng chỉ có blueprint thi riêng. Dưới đây là các miền kiến thức và phần app đã phủ. Trọng số lấy theo blueprint tôi biết, cần đối chiếu với nguồn chính thức.</p>
        <div className={styles.paths}>
          {PATHS.filter((p) => p.blueprint.length > 0).map((p) => (
            <details key={p.id} id={p.id} className={`panel ${styles.path}`} open={false}>
              <summary>
                <span><strong>{p.title}</strong><em>{p.cert}</em></span>
                <span className="chip">{p.status === 'ready' ? 'Có bài học' : p.status === 'building' ? 'Đang dựng' : 'Sắp có'}</span>
              </summary>
              <p className={styles.honest}>{p.honestNote}</p>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead><tr><th scope="col">Miền kiến thức</th><th scope="col">Trọng số</th><th scope="col">Chủ đề</th><th scope="col">Bài học trong app</th></tr></thead>
                  <tbody>
                    {p.blueprint.map((d) => (
                      <tr key={d.name}>
                        <th scope="row">{d.name}</th>
                        <td>{d.weight ?? '-'}</td>
                        <td>{d.topics.join('; ')}</td>
                        <td>
                          {d.lessons && d.lessons.length > 0 ? (
                            <ul className={styles.lessonLinks}>
                              {d.lessons.map((id) => (
                                <li key={id}><Link to={`/hoc/${id}`}>{(LESSON_BY_ID[id]?.title ?? id).split(':')[0]}</Link></li>
                              ))}
                            </ul>
                          ) : d.module ? <Link to={`/hoc#mod-${d.module}`}>Xem mô-đun</Link> : <span className={styles.none}>Chưa có bài</span>}
                          {d.gaps && <p className={styles.gaps}>Chưa có bài riêng: {d.gaps}</p>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className={styles.src}>{p.blueprintSource}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
