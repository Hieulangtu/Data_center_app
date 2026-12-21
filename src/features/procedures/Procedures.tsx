import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DEVICE_BY_ID, EQUIP_BY_ID, LESSON_BY_ID } from '../../content/index.ts';
import { PROC_ITEM_LINKS } from '../../content/procLinks.ts';
import { itemPath } from '../../content/itemRoom.ts';
import { PROCEDURES, PROC_BY_ID, PROC_CATS } from '../../content/procedures.ts';
import type { ProcCat, ProcKind, Procedure } from '../../content/procedures.ts';
import styles from './Procedures.module.css';

const KINDS: ProcKind[] = ['Checklist', 'Runbook', 'Quy trình', 'Biểu mẫu'];
const KEY = 'mat-cat-proc-v1';

const readTicks = (): Record<string, number[]> => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number[]>; } catch { return {}; }
};
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

function ProcCard({ p }: { p: Procedure }) {
  return (
    <Link to={`/quy-trinh/${p.id}`} className={`panel ${styles.card}`}>
      <span className={styles.chips}>
        <span className={`chip ${styles.kind}`} data-kind={p.kind}>{p.kind}</span>
        <span className={styles.scope}>{p.scope}</span>
      </span>
      <h3>{p.title}</h3>
      <p>{p.purpose}</p>
    </Link>
  );
}

export function ProceduresHub() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<ProcCat | 'all'>('all');
  const [kind, setKind] = useState<ProcKind | 'all'>('all');
  const list = useMemo(() => {
    const nq = norm(q.trim());
    return PROCEDURES.filter((p) => (cat === 'all' || p.cat === cat) && (kind === 'all' || p.kind === kind)
      && (nq === '' || norm(`${p.title} ${p.purpose} ${p.steps.join(' ')}`).includes(nq)));
  }, [q, cat, kind]);
  const counts = useMemo(() => Object.fromEntries(KINDS.map((k) => [k, PROCEDURES.filter((p) => p.kind === k).length])), []);
  return (
    <main className={styles.page}>
      <header>
        <h1>Thư viện quy trình NOC</h1>
        <p className={styles.lede}>Mỗi hoạt động trong cơ sở đều có quy trình. Ở đây gom {PROCEDURES.length} bản mẫu: checklist, runbook cho từng loại sự cố, quy trình hoạt động hằng ngày và biểu mẫu sao chép được. Mỗi bản ghi rõ NOC được làm gì, và gọi ai khi vượt quyền.</p>
      </header>
      <aside className={styles.disclaimer} role="note">
        <strong>Đây là bản mẫu chung của ngành.</strong> SOP thật của công ty luôn được ưu tiên. Thời gian, ngưỡng và tên chức danh trong bản mẫu chỉ là ví dụ; hãy đối chiếu với tài liệu của cơ sở nơi bạn thực tập.
      </aside>
      <div className={styles.filters}>
        <label className={styles.search}>
          <span className={styles.sr}>Tìm quy trình</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm: ups, rò nước, bàn giao, ra vào..." />
        </label>
        <div className={styles.chipRow} role="group" aria-label="Lọc theo loại tài liệu">
          <button type="button" className={styles.fbtn} aria-pressed={kind === 'all'} onClick={() => setKind('all')}>Tất cả loại</button>
          {KINDS.map((k) => <button key={k} type="button" className={styles.fbtn} aria-pressed={kind === k} onClick={() => setKind(k)}>{k} ({counts[k]})</button>)}
        </div>
        <div className={styles.chipRow} role="group" aria-label="Lọc theo nhóm hoạt động">
          <button type="button" className={styles.fbtn} aria-pressed={cat === 'all'} onClick={() => setCat('all')}>Mọi nhóm</button>
          {PROC_CATS.map((c) => <button key={c.id} type="button" className={styles.fbtn} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</button>)}
        </div>
      </div>
      {list.length === 0 && <p className={styles.empty}>Không có quy trình khớp. Thử bỏ bớt bộ lọc hoặc dùng từ khóa khác.</p>}
      {PROC_CATS.map((c) => {
        const items = list.filter((p) => p.cat === c.id);
        if (items.length === 0) return null;
        return (
          <section key={c.id} aria-labelledby={`cat-${c.id}`} className={styles.group}>
            <h2 id={`cat-${c.id}`}>{c.name}</h2>
            <p className={styles.blurb}>{c.blurb}</p>
            <div className={styles.cards}>{items.map((p) => <ProcCard key={p.id} p={p} />)}</div>
          </section>
        );
      })}
    </main>
  );
}

export function ProcedurePage() {
  const { procId = '' } = useParams();
  const p = PROC_BY_ID[procId];
  const [ticks, setTicks] = useState<Record<string, number[]>>(readTicks);
  const [copied, setCopied] = useState('');
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(ticks)); } catch { /* bỏ qua */ } }, [ticks]);
  if (!p) {
    return (
      <main className={styles.page}>
        <h1>Không có quy trình này</h1>
        <p><Link to="/quy-trinh">Quay về thư viện quy trình</Link></p>
      </main>
    );
  }
  const done = new Set(ticks[p.id] ?? []);
  const toggle = (i: number) => setTicks((t) => {
    const cur = new Set(t[p.id] ?? []);
    if (cur.has(i)) cur.delete(i); else cur.add(i);
    return { ...t, [p.id]: [...cur].sort((a, b) => a - b) };
  });
  const reset = () => setTicks((t) => ({ ...t, [p.id]: [] }));
  const copy = async (what: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); window.setTimeout(() => setCopied(''), 1800); } catch { setCopied('error'); }
  };
  const asText = `${p.title}\n\n${p.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
  const cat = PROC_CATS.find((c) => c.id === p.cat);
  const pct = Math.round((done.size / p.steps.length) * 100);
  return (
    <main className={styles.page}>
      <nav className={styles.crumbs} aria-label="Vị trí"><Link to="/quy-trinh">Quy trình</Link><span aria-hidden="true">/</span><span>{cat?.name}</span></nav>
      <header className={styles.head}>
        <span className={styles.chips}>
          <span className={`chip ${styles.kind}`} data-kind={p.kind}>{p.kind}</span>
          <span className={styles.scope}>NOC: {p.scope}</span>
        </span>
        <h1>{p.title}</h1>
        <p className={styles.lede}>{p.purpose}</p>
        <dl className={styles.meta}>
          <div><dt>Khi nào dùng</dt><dd>{p.when}</dd></div>
          <div><dt>Ai thực hiện</dt><dd>{p.who}</dd></div>
        </dl>
      </header>
      <aside className={styles.disclaimer} role="note">Bản mẫu chung. SOP thật của công ty được ưu tiên; con số và chức danh chỉ là ví dụ.</aside>

      {p.prep && (
        <section className={styles.block}>
          <h2>Chuẩn bị</h2>
          <ul className={styles.plain}>{p.prep.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      )}

      <section className={styles.block} aria-labelledby="steps-h">
        <div className={styles.stepsHead}>
          <h2 id="steps-h">{p.kind === 'Biểu mẫu' ? 'Cách dùng' : 'Các bước'}</h2>
          <span className={styles.progress} role="status">{done.size}/{p.steps.length} bước ({pct}%)</span>
        </div>
        <div className={styles.bar} aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
        <ol className={styles.steps}>
          {p.steps.map((s, i) => (
            <li key={s} className={done.has(i) ? styles.stepDone : ''}>
              <label>
                <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} />
                <span className={styles.num} aria-hidden="true">{i + 1}</span>
                <span>{s}</span>
              </label>
            </li>
          ))}
        </ol>
        <div className={styles.actions}>
          <button type="button" className="btn btn-ghost" onClick={reset}>Bỏ tick hết</button>
          <button type="button" className="btn btn-ghost" onClick={() => copy('steps', asText)}>{copied === 'steps' ? 'Đã sao chép' : 'Sao chép các bước'}</button>
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>In trang này</button>
        </div>
        <p className={styles.hint}>Tick chỉ để bạn luyện và theo dõi, lưu trong trình duyệt này. Khi làm thật, ghi vào ticket và nhật ký chính thức.</p>
      </section>

      {p.cautions && (
        <section className={`${styles.block} ${styles.warn}`}>
          <h2>Lưu ý quan trọng</h2>
          <ul className={styles.plain}>{p.cautions.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      )}
      {p.escalate && (
        <section className={`${styles.block} ${styles.esc}`}>
          <h2>Khi nào leo thang</h2>
          <ul className={styles.plain}>{p.escalate.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      )}
      {p.records && (
        <section className={styles.block}>
          <h2>Ghi lại gì</h2>
          <ul className={styles.plain}>{p.records.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      )}
      {p.template && (
        <section className={styles.block}>
          <h2>Văn bản mẫu</h2>
          <pre className={styles.tpl}>{p.template}</pre>
          <div className={styles.actions}>
            <button type="button" className="btn" onClick={() => copy('tpl', p.template ?? '')}>{copied === 'tpl' ? 'Đã sao chép' : 'Sao chép mẫu'}</button>
            {copied === 'error' && <span className={styles.hint}>Trình duyệt không cho sao chép; hãy chọn và sao chép thủ công.</span>}
          </div>
        </section>
      )}
      {(PROC_ITEM_LINKS[p.id] ?? []).length > 0 && (
        <section className={styles.block}>
          <h2>Thiết bị liên quan</h2>
          <ul className={styles.plain}>
            {(PROC_ITEM_LINKS[p.id] ?? []).map((id) => {
              const name = DEVICE_BY_ID[id]?.nameVi ?? EQUIP_BY_ID[id]?.nameVi;
              const to = itemPath(id);
              return name && <li key={id}>{to ? <Link to={to}>{name}</Link> : name}</li>;
            })}
          </ul>
          <p className={styles.hint}>Bấm tên thiết bị để xem nó trong sơ đồ phòng.</p>
        </section>
      )}
      {p.lessons && p.lessons.length > 0 && (
        <section className={styles.block}>
          <h2>Bài học liên quan</h2>
          <ul className={styles.plain}>
            {p.lessons.map((id) => LESSON_BY_ID[id] && <li key={id}><Link to={`/hoc/${id}`}>{LESSON_BY_ID[id]!.title.split(':')[0]}</Link></li>)}
          </ul>
        </section>
      )}
    </main>
  );
}
