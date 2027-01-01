import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CASES } from '../../content/cases-b.ts';
import { asksOf, caseDone, caseScore, currentAsk, emptyCase, filterRows, fmtUtc, pickResult, pinQuality, textOk, timeline } from '../../lib/caseLab.ts';
import type { Ask, AskPick, AskText, CaseFile, CaseState, Evidence } from '../../lib/caseLab.ts';
import { useProgress, useSaved } from '../../lib/progress.ts';
import base from './Build.module.css';
import styles from './CaseLab.module.css';

type Update = (fn: (s: CaseState) => CaseState) => void;

export function CaseHub() {
  const saves = useProgress((s) => s.saves);
  return (
    <main className={base.page}>
      <nav className={base.crumbs} aria-label="Vị trí"><Link to="/thuc-hanh">Thực hành</Link><span aria-hidden="true">/</span><span>Phòng điều tra</span></nav>
      <header className={base.head}>
        <h1>Phòng điều tra</h1>
        <p className={base.lede}>Bạn là người trực CERT. Mỗi vụ cho bạn nhật ký từ nhiều nguồn, lẫn cả dòng bình thường và dòng gây nhiễu. Tự lọc, ghim bằng chứng, dựng dòng thời gian, ra quyết định và viết báo cáo.</p>
      </header>
      <ul className={styles.cases}>
        {CASES.map((c) => {
          const st = saves[`case:${c.id}`]?.data as CaseState | undefined;
          const total = asksOf(c).length;
          return (
            <li key={c.id}>
              <Link to={`/thuc-hanh/dieu-tra/${c.id}`} className={`panel ${styles.caseCard}`}>
                <span className={styles.level}>{c.level}, khoảng {c.minutes} phút</span>
                <h2>{c.title}</h2>
                <p>{c.brief}</p>
                <span className="chip">{!st ? `${total} câu hỏi, ${c.evidence.length} nguồn bằng chứng` : caseDone(c, st) ? `Đã khép hồ sơ, ${caseScore(st)}/100` : `Đang làm ${st.done.length}/${total}`}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className={base.soft}>Mọi công ty, người và địa chỉ đều là giả định. Nhật ký được rút gọn cột để đọc trên màn hình; tên trường và mã sự kiện giữ đúng như ngoài đời.</p>
    </main>
  );
}

export function CasePage() {
  const { id } = useParams();
  const c = CASES.find((x) => x.id === id);
  if (!c) return <main className={base.page}><h1>Không có vụ này</h1><p><Link to="/thuc-hanh/dieu-tra">Về danh sách vụ</Link></p></main>;
  return <Room key={c.id} c={c} />;
}

function Room({ c }: { c: CaseFile }) {
  const [st, save] = useSaved<CaseState>(`case:${c.id}`, emptyCase);
  const [evId, setEvId] = useState(c.evidence[0].id);
  const [queries, setQueries] = useState<Record<string, string>>({});
  const [flash, setFlash] = useState<string[]>([]);
  const ev = c.evidence.find((e) => e.id === evId) ?? c.evidence[0];
  const evRef = useRef<HTMLElement>(null);
  const up: Update = (fn) => save((s) => fn(s));
  const show = (rowIds: string[]) => {
    const first = rowIds[0]?.split(':')[0];
    if (!first) return;
    setEvId(first);
    setQueries((q) => Object.fromEntries(Object.entries(q).filter(([k]) => !rowIds.some((r) => r.startsWith(`${k}:`)))));
    setFlash(rowIds);
    evRef.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return (
    <main className={base.page}>
      <nav className={base.crumbs} aria-label="Vị trí"><Link to="/thuc-hanh">Thực hành</Link><span aria-hidden="true">/</span><Link to="/thuc-hanh/dieu-tra">Phòng điều tra</Link><span aria-hidden="true">/</span><span>{c.title}</span></nav>
      <header className={base.head}><h1>{c.title}</h1></header>
      <section className={`panel ${styles.brief}`}>
        <div><h2>Tin báo</h2><p>{c.brief}</p><p><strong>Nhiệm vụ: </strong>{c.goal}</p></div>
        <details className={styles.assets}><summary>Máy và người liên quan</summary>
          <dl>{c.assets.map(([n, ip, what]) => <div key={n}><dt>{n} <code>{ip}</code></dt><dd>{what}</dd></div>)}</dl>
        </details>
      </section>
      <div className={styles.desk}>
        <section className={`panel ${styles.evidence}`} ref={evRef} aria-label="Bằng chứng">
          <div className={styles.tabs} role="group" aria-label="Chọn nguồn bằng chứng">
            {c.evidence.map((e) => { const n = st.pins.filter((p) => p.startsWith(`${e.id}:`)).length; return <button key={e.id} type="button" aria-pressed={e.id === ev.id} onClick={() => setEvId(e.id)}>{e.name}{n > 0 && <b>{n}</b>}</button>; })}
          </div>
          <EvidenceTable key={ev.id} ev={ev} st={st} up={up} flash={flash} query={queries[ev.id] ?? ''} setQuery={(q) => setQueries((o) => ({ ...o, [ev.id]: q }))} />
        </section>
        <Tasks c={c} st={st} up={up} show={show} />
      </div>
      {st.reported && !currentAsk(c, st) && <section className={`panel ${styles.closing}`} aria-label="Kết vụ"><Report c={c} st={st} up={up} /></section>}
      <Timeline c={c} st={st} up={up} />
      <p className={base.row}>{c.links.map(([l, to]) => <Link key={to} to={to} className="btn btn-ghost">{l}</Link>)}<button type="button" className="btn btn-ghost" onClick={() => { if (window.confirm('Xóa toàn bộ phần đã làm của vụ này và bắt đầu lại?')) { save(emptyCase()); setFlash([]); } }}>Làm lại từ đầu</button></p>
    </main>
  );
}

function EvidenceTable({ ev, st, up, query, setQuery, flash }: { ev: Evidence; st: CaseState; up: Update; query: string; setQuery: (q: string) => void; flash: string[] }) {
  const rows = useMemo(() => filterRows(ev.rows, query), [ev, query]);
  const toggle = (id: string) => up((s) => ({ ...s, pins: s.pins.includes(id) ? s.pins.filter((p) => p !== id) : [...s.pins, id] }));
  return (
    <>
      <div className={styles.meta}><p><strong>{ev.from}</strong>. {ev.tool}</p><p className={base.soft}>{ev.note}</p></div>
      <div className={styles.filter}>
        <label className={base.field}>Lọc dòng<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder='vd: 203.0.113 post -404' spellCheck={false} autoComplete="off" /></label>
        {ev.tz !== null && <label className={base.field}>Đồng hồ nhanh (phút)<input type="number" value={st.skew[ev.id] ?? 0} onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n) && Math.abs(n) <= 1440) up((s) => ({ ...s, skew: { ...s.skew, [ev.id]: n } })); }} /></label>}
        <span role="status">{rows.length}/{ev.rows.length} dòng</span>
      </div>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label={`Bảng ${ev.name}`}>
        <table>
          <thead><tr><th><span className={styles.sr}>Ghim</span></th>{ev.cols.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => { const on = st.pins.includes(r.id); return (
              <tr key={r.id} data-pin={on || undefined} data-flash={flash.includes(r.id) || undefined}>
                <td><button type="button" className={styles.pin} aria-pressed={on} aria-label={`${on ? 'Bỏ ghim' : 'Ghim'}: ${r.c.slice(0, 3).join(', ')}`} onClick={() => toggle(r.id)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h8v12l-4-3-4 3z" /></svg></button></td>
                {r.c.map((x, i) => <td key={i}>{x}</td>)}
              </tr>
            ); })}
            {rows.length === 0 && <tr><td colSpan={ev.cols.length + 1}>Không dòng nào khớp. Bớt một từ khóa.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className={base.soft}>Cách lọc: các từ cách nhau là VÀ, <code>a|b</code> là HOẶC, <code>-từ</code> là bỏ ra, <code>"cụm từ"</code> giữ khoảng trắng.</p>
    </>
  );
}

function Tasks({ c, st, up, show }: { c: CaseFile; st: CaseState; up: Update; show: (ids: string[]) => void }) {
  const cur = currentAsk(c, st);
  const all = asksOf(c);
  const last = all.filter((a) => st.done.includes(a.id)).at(-1);
  return (
    <section className={`panel ${styles.tasks}`} aria-label="Câu hỏi điều tra">
      <div className={styles.progress}><h2>Hồ sơ</h2><span>{st.done.length}/{all.length} câu, {caseScore(st)} điểm</span></div>
      {last && <div className={styles.solved} role="status"><strong>{last.title}</strong><p>{last.explain}</p>{last.proof.length > 0 && <button type="button" className="btn btn-ghost" onClick={() => show(last.proof)}>Xem dòng dẫn chứng</button>}</div>}
      {cur ? <AskBox key={cur.id} ask={cur} stage={c.stages.find((s) => s.asks.includes(cur))?.title ?? ''} st={st} up={up} /> : st.reported ? <p className={base.win}>Đã khép hồ sơ. Xem bản mẫu, ánh xạ ATT&amp;CK và bài học ở phần kết vụ bên dưới.</p> : <Report c={c} st={st} up={up} />}
      {st.done.length > 1 && (
        <details className={styles.past}><summary>Các kết luận trước</summary>
          <ol>{all.filter((a) => st.done.includes(a.id) && a !== last).map((a) => <li key={a.id}><strong>{a.title}</strong><p>{a.kind === 'text' ? a.accept[0] : a.options.filter((o) => o.ok).map((o) => o.text).join('; ')}</p></li>)}</ol>
        </details>
      )}
    </section>
  );
}

function AskBox({ ask, stage, st, up }: { ask: Ask; stage: string; st: CaseState; up: Update }) {
  const [msg, setMsg] = useState('');
  const [chosen, setChosen] = useState<number[]>([]);
  const [text, setText] = useState('');
  const pass = () => up((s) => (s.done.includes(ask.id) ? s : { ...s, done: [...s.done, ask.id] }));
  const miss = (m: string) => { setMsg(m); up((s) => ({ ...s, wrong: s.wrong + 1 })); };
  const submit = () => {
    if (ask.kind === 'text') {
      if (text.trim() === '') { setMsg('Nhập câu trả lời trước.'); return; }
      if (textOk(ask as AskText, text)) pass(); else miss('Chưa khớp. Kiểm tra lại dòng bằng chứng, múi giờ và định dạng.');
      return;
    }
    const a = ask as AskPick;
    if (chosen.length === 0) { setMsg('Chọn ít nhất một ý.'); return; }
    const r = pickResult(a, chosen);
    if (r.ok) { pass(); return; }
    if (a.kind === 'pick') miss(a.options[chosen[0]].why);
    else miss(`Đúng ${r.right}/${r.need} ý${r.extra > 0 ? `, chọn thừa ${r.extra}. ${a.options[chosen.find((i) => !a.options[i].ok) ?? 0].why}` : '. Còn thiếu.'}`);
  };
  const hinted = st.hints.includes(ask.id);
  return (
    <form className={styles.ask} onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <span className={styles.level}>{stage}</span>
      <h3>{ask.title}</h3>
      {ask.kind === 'text'
        ? <input aria-label="Câu trả lời" value={text} onChange={(e) => setText(e.target.value)} placeholder={ask.placeholder} spellCheck={false} autoComplete="off" />
        : <fieldset><legend className={styles.sr}>Lựa chọn</legend>{ask.options.map((o, i) => (
            <label key={o.text} className={base.check}><input type={ask.kind === 'pick' ? 'radio' : 'checkbox'} name={ask.id} checked={chosen.includes(i)} onChange={() => setChosen(ask.kind === 'pick' ? [i] : chosen.includes(i) ? chosen.filter((x) => x !== i) : [...chosen, i])} /><span>{o.text}</span></label>
          ))}</fieldset>}
      <div className={base.row}>
        <button type="submit" className="btn">Kiểm tra</button>
        {!hinted && <button type="button" className="btn btn-ghost" onClick={() => up((s) => ({ ...s, hints: [...s.hints, ask.id] }))}>Gợi ý (trừ 4)</button>}
      </div>
      {hinted && <p className={styles.hint}><strong>Gợi ý: </strong>{ask.hint}</p>}
      <p role="alert" className={styles.miss}>{msg}</p>
    </form>
  );
}

function Report({ c, st, up }: { c: CaseFile; st: CaseState; up: Update }) {
  const [text, setText] = useState(st.report);
  const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  const q = pinQuality(c, st);
  const keep = () => { if (text !== st.report) up((s) => ({ ...s, report: text })); };
  if (!st.reported) return (
    <div className={styles.ask}>
      <h3>Viết báo cáo cho giám đốc</h3>
      <p className={base.soft}>Khoảng nửa trang, người không kỹ thuật đọc xong biết chuyện gì xảy ra và phải quyết định gì. Viết xong mới mở bản mẫu để so.</p>
      <ul className={styles.checks}>{c.reportChecks.map((x) => <li key={x}>{x}</li>)}</ul>
      <textarea aria-label="Báo cáo của bạn" rows={12} value={text} onChange={(e) => setText(e.target.value)} onBlur={keep} />
      <div className={base.row}><button type="button" className="btn" disabled={words < 40} onClick={() => up((s) => ({ ...s, report: text, reported: true }))}>Nộp và so với bản mẫu</button><span className={base.soft}>{words} từ{words < 40 && ', cần ít nhất 40'}</span></div>
    </div>
  );
  return (
    <div className={styles.result}>
      <p className={base.win}>Đã khép hồ sơ với <strong>{caseScore(st)}/100</strong> điểm. Bạn ghim {q.total} dòng, {q.useful} dòng là dẫn chứng then chốt (cả vụ có {q.all}).</p>
      <section><h3>Tự chấm báo cáo</h3>
      {c.reportChecks.map((x) => <label key={x} className={base.check}><input type="checkbox" /><span>{x}</span></label>)}
      <details><summary>Báo cáo của bạn</summary><p className={styles.pre}>{st.report}</p></details>
      <details open><summary>Bản mẫu</summary><p className={styles.pre}>{c.report}</p></details></section>
      <section><h3>Ánh xạ ATT&amp;CK</h3>
      <dl className={styles.attack}>{c.attack.map(([ta, te, why]) => <div key={te}><dt>{te}</dt><dd>{ta}. {why}</dd></div>)}</dl>
      <h3>Bài học</h3>
      <ul className={styles.checks}>{c.lessons.map((x) => <li key={x}>{x}</li>)}</ul></section>
    </div>
  );
}

function Timeline({ c, st, up }: { c: CaseFile; st: CaseState; up: Update }) {
  const tl = timeline(c, st);
  return (
    <section className={`panel ${styles.timeline}`}>
      <h2>Dòng thời gian của bạn</h2>
      {tl.length === 0 ? <p className={base.soft}>Bấm biểu tượng ghim ở đầu dòng bằng chứng. Mọi nguồn được đổi về UTC và xếp chung tại đây, đã trừ phần đồng hồ chạy nhanh bạn nhập.</p> : (
        <ol>{tl.map(({ row, ev, utc }) => (
          <li key={row.id}>
            <time>{utc === null ? 'không có giờ' : fmtUtc(utc)}</time>
            <span><b>{ev.name}</b>{row.c.slice(ev.tz === null ? 0 : 1).join(', ')}</span>
            <button type="button" aria-label="Bỏ ghim" onClick={() => up((s) => ({ ...s, pins: s.pins.filter((p) => p !== row.id) }))}>×</button>
          </li>
        ))}</ol>
      )}
    </section>
  );
}
