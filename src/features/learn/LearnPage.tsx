import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LESSONS, LESSON_BY_ID, MODULES, PATHS } from '../../content/index.ts';
import { splitTitle } from '../../lib/lessonLayout.ts';
import { useProgress } from '../../lib/progress.ts';
import styles from './LearnPage.module.css';

const short = (title: string) => splitTitle(title).main;
const CERTS = PATHS.filter((p) => p.blueprint.length > 0);
/** Nhóm mô-đun theo việc làm. Mô-đun chưa xếp nhóm rơi vào "Khác" để không bị mất. */
const PLAN: [string, string[]][] = [
  ['Bắt đầu', ['m0']],
  ['Hạ tầng', ['m1', 'm1e', 'm2', 'm3', 'm5', 'm6']],
  ['Vận hành', ['m4', 'm7']],
  ['An ninh', ['m8', 'm9', 'm10', 'm11']],
  ['Nghề tay trái', ['m1h']],
];
const placed = PLAN.flatMap(([, ids]) => ids);
const GROUPS = [...PLAN, ['Khác', MODULES.map((m) => m.id).filter((id) => !placed.includes(id))] as [string, string[]]]
  .map(([name, ids]) => ({ name, mods: ids.flatMap((id) => MODULES.find((m) => m.id === id) ?? []) }))
  .filter((g) => g.mods.length > 0);

/** Danh sách bài: chọn một mô-đun hoặc một chứng chỉ ở trái, chỉ nội dung của mục đó hiện ở phải. */
export function LearnPage() {
  const lessonsDone = useProgress((s) => s.lessonsDone);
  const navigate = useNavigate();
  const key = decodeURIComponent(useLocation().hash.slice(1));
  const upNext = GROUPS.flatMap((g) => g.mods).flatMap((m) => LESSONS.filter((l) => l.module === m.id)).find((l) => !lessonsDone[l.id]);
  const cert = CERTS.find((p) => p.id === key);
  const mod = MODULES.find((m) => `mod-${m.id}` === key) ?? MODULES.find((m) => m.id === upNext?.module) ?? MODULES[0];
  const active = cert ? cert.id : `mod-${mod.id}`;
  const count = (id: string) => { const ls = LESSONS.filter((l) => l.module === id); return `${ls.filter((l) => lessonsDone[l.id]).length}/${ls.length}`; };
  const item = (id: string, label: string, side?: string) => (
    <li key={id}><Link to={`/hoc#${id}`} aria-current={id === active ? 'true' : undefined}><span>{label}</span>{side && <small>{side}</small>}</Link></li>
  );

  return (
    <main className={styles.page}>
      <header className={styles.head}>
        <h1>Bài học</h1>
        {upNext && <Link to={`/hoc/${upNext.id}`} className="btn">Học tiếp: {short(upNext.title)}</Link>}
      </header>

      <label className={styles.pick}>
        <span>Chọn mô-đun hoặc chứng chỉ</span>
        <select value={active} onChange={(e) => navigate(`/hoc#${e.target.value}`)}>
          {GROUPS.map((g) => <optgroup key={g.name} label={g.name}>{g.mods.map((m) => <option key={m.id} value={`mod-${m.id}`}>{short(m.title)} ({count(m.id)})</option>)}</optgroup>)}
          <optgroup label="Theo chứng chỉ">{CERTS.map((p) => <option key={p.id} value={p.id}>{short(p.title)}</option>)}</optgroup>
        </select>
      </label>

      <nav className={styles.side} aria-label="Mô-đun và chứng chỉ">
        {GROUPS.map((g) => <div key={g.name}><h2>{g.name}</h2><ul>{g.mods.map((m) => item(`mod-${m.id}`, short(m.title), count(m.id)))}</ul></div>)}
        <div><h2>Theo chứng chỉ</h2><ul>{CERTS.map((p) => item(p.id, short(p.title)))}</ul></div>
      </nav>

      {cert ? <Cert p={cert} /> : (
        <section key={mod.id} id={`mod-${mod.id}`} className={styles.pane} aria-labelledby="pane-t">
          <h2 id="pane-t">{mod.title}</h2>
          <p className={styles.blurb}>{mod.blurb}</p>
          <ol className={styles.lessons}>
            {LESSONS.filter((l) => l.module === mod.id).map((l, i) => (
              <li key={l.id}>
                <Link to={`/hoc/${l.id}`}>
                  <span className={styles.no}>{i + 1}</span>
                  <span className={styles.what}><strong>{short(l.title)}</strong><span>{l.summary}</span></span>
                  <span className={styles.state}>{lessonsDone[l.id] ? <b>Đã học</b> : `${l.minutes} phút`}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}

function Cert({ p }: { p: (typeof CERTS)[number] }) {
  return (
    <section key={p.id} id={p.id} className={styles.pane} aria-labelledby="pane-t">
      <h2 id="pane-t">{p.title}</h2>
      <p className={styles.blurb}>{p.cert}</p>
      <p className={styles.honest}>{p.honestNote}</p>
      <ul className={styles.domains}>
        {p.blueprint.map((d) => (
          <li key={d.name}>
            <div>
              <h3>{d.name}{d.weight && <small>{d.weight}</small>}</h3>
              <p>{d.topics.join('; ')}</p>
            </div>
            <div>
              {d.lessons && d.lessons.length > 0
                ? <ul className={styles.links}>{d.lessons.map((id) => <li key={id}><Link to={`/hoc/${id}`}>{short(LESSON_BY_ID[id]?.title ?? id)}</Link></li>)}</ul>
                : d.module ? <Link to={`/hoc#mod-${d.module}`}>Xem mô-đun</Link> : <p>Chưa có bài</p>}
              {d.gaps && <p>Chưa có bài riêng: {d.gaps}</p>}
            </div>
          </li>
        ))}
      </ul>
      <p className={styles.src}>Trọng số cần đối chiếu với nguồn chính thức. {p.blueprintSource}</p>
    </section>
  );
}
