import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOLES_MM, HOLE_TEXT, LIFT_NAME, POST_NAME, U_MM, firstWrong, hk, judgeLift, judgeMulti, judgePost, requiredHoles, score, tilt } from '../../lib/installLab.ts';
import type { HoleKey, Job, Lift, Option, Post } from '../../lib/installLab.ts';
import { CABLE_CHOICES, CLOSE, JOBS, POWER, PREP, SAFE, SLIDE, STEP_ORDER, STEP_TITLE } from '../../content/installJobs.ts';
import type { StepId } from '../../content/installJobs.ts';
import { useProgress } from '../../lib/progress.ts';
import { InstallScene } from './InstallScene.tsx';
import base from './Build.module.css';
import styles from './InstallLab.module.css';

const key = (id: string) => `install:${id}`;
const bestOf = (data: unknown): number | null => (typeof data === 'object' && data !== null && typeof (data as { best?: unknown }).best === 'number' ? (data as { best: number }).best : null);

export function InstallLab() {
  const [jid, setJid] = useState(JOBS[0].id);
  const [run, setRun] = useState(0);
  const saves = useProgress((s) => s.saves);
  const job = JOBS.find((j) => j.id === jid) ?? JOBS[0];
  return (
    <main className={base.page}>
      <nav className={base.crumbs} aria-label="Vị trí"><Link to="/thuc-hanh">Thực hành</Link><span aria-hidden="true">/</span><span>Lắp một thiết bị</span></nav>
      <header className={base.head}>
        <h1>Lắp một thiết bị</h1>
        <p className={base.lede}>Nhận phiếu việc và làm trọn tám bước: từ chuẩn bị, chọn lỗ, nâng, đấu cáp tới đóng hồ sơ. Mỗi lỗi trừ điểm, lỗi gây nguy hiểm trừ nặng hơn.</p>
      </header>
      <div className={base.pills} role="group" aria-label="Chọn phiếu việc">
        {JOBS.map((j) => { const b = bestOf(saves[key(j.id)]?.data); return <button key={j.id} type="button" className={base.pill} aria-pressed={j.id === jid} onClick={() => { setJid(j.id); setRun(run + 1); }}>{j.title}{b !== null && <span className={base.okMark}> {b}/100</span>}</button>; })}
      </div>
      <Run key={`${jid}-${run}`} job={job} onRestart={() => setRun(run + 1)} />
      <p className={base.row}><Link to="/hoc/m5-rackmount" className="btn btn-ghost">Đọc bài: lắp thiết bị vào rack</Link><Link to="/thuc-hanh/lap-rack" className="btn btn-ghost">Sang xưởng dựng tủ rack</Link></p>
    </main>
  );
}

function Run({ job, onRestart }: { job: Job; onRestart: () => void }) {
  const [at, setAt] = useState(0);
  const [passed, setPassed] = useState(false);
  const [miss, setMiss] = useState({ n: 0, unsafe: 0 });
  const head = useRef<HTMLHeadingElement>(null);
  const finished = at >= STEP_ORDER.length;
  const step = STEP_ORDER[Math.min(at, STEP_ORDER.length - 1)];
  const pts = score(miss.n, miss.unsafe);

  const fail = (unsafe = false) => setMiss((m) => ({ n: m.n + 1, unsafe: m.unsafe + (unsafe ? 1 : 0) }));
  const ok = () => setPassed(true);
  const next = () => {
    if (at === STEP_ORDER.length - 1) {
      const st = useProgress.getState();
      const old = bestOf(st.saves[key(job.id)]?.data) ?? 0;
      st.save(key(job.id), { best: Math.max(old, pts) });
    }
    setAt(at + 1); setPassed(false);
    window.setTimeout(() => head.current?.focus(), 0);
  };
  const common = { ok, fail, passed };

  return (
    <div className={styles.work}>
      <ol className={styles.steps} aria-label="Các bước">
        {STEP_ORDER.map((s, i) => <li key={s} data-s={i < at ? 'done' : i === at ? 'now' : 'next'} aria-current={i === at ? 'step' : undefined}>{STEP_TITLE[s]}</li>)}
      </ol>
      <div className={styles.cols}>
        <div className={styles.scene}>
          <InstallScene job={job} done={at + (passed ? 1 : 0)} />
          <p className={base.soft}>{job.ticket} Nặng {job.kg} kg.</p>
          <p className={base.soft}>Điểm hiện tại: <strong>{pts}</strong>. Lần kiểm tra chưa đạt: {miss.n}{miss.unsafe > 0 && `, trong đó ${miss.unsafe} lỗi an toàn`}.</p>
        </div>
        <section className={`panel ${styles.task}`}>
          <h2 ref={head} tabIndex={-1}>{finished ? 'Hoàn tất phiếu việc' : STEP_TITLE[step]}</h2>
          {finished ? (
            <>
              <p>Bạn được <strong>{pts}/100</strong> điểm. {pts >= 90 ? 'Rất chắc tay.' : pts >= 70 ? 'Ổn, xem lại những bước phải làm lại.' : 'Nên đọc lại bài rồi làm lần nữa.'}</p>
              <p className={base.soft}>Ngoài đời còn một việc: bàn giao miệng cho ca trực sau, vì thiết bị mới hay lỗi nhất trong những ngày đầu.</p>
              <button type="button" className="btn" onClick={onRestart}>Làm lại phiếu này</button>
            </>
          ) : (
            <>
              <Task key={step} step={step} job={job} {...common} />
              {passed && <button type="button" className="btn" onClick={next}>{at === STEP_ORDER.length - 1 ? 'Đóng phiếu việc' : `Sang bước: ${STEP_TITLE[STEP_ORDER[at + 1]].toLowerCase()}`}</button>}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

interface TaskProps { ok: () => void; fail: (unsafe?: boolean) => void; passed: boolean }

function Task({ step, job, ...p }: TaskProps & { step: StepId; job: Job }) {
  switch (step) {
    case 'prep': return <Multi {...p} options={PREP} ask="Chọn mọi việc phải làm trước khi mang máy xuống phòng." />;
    case 'safe': return <Multi {...p} options={SAFE} unsafe ask="Chọn mọi việc giúp rack không đổ và thiết bị không hỏng vì tĩnh điện." />;
    case 'mount': return <Holes {...p} job={job} />;
    case 'lift': return <LiftTask {...p} job={job} />;
    case 'slide': return <Order {...p} items={SLIDE[job.mount]} ask="Bấm theo đúng thứ tự thực hiện." why={job.mount === 'rail' ? 'Chốt ray khóa rồi mới hạ máy, lẫy giữ máy rồi mới buông tay. Đảo hai bước này là rơi máy.' : 'Bắt vít dưới trước để switch tựa lên, rồi mới bắt vít trên. Nối đất trước khi cắm điện.'} />;
    case 'cable': return <Cables {...p} job={job} />;
    case 'power': return <Order {...p} items={POWER} swaps={[['a', 'b'], ['fail', 'net']]} ask="Xếp thứ tự đóng điện và thử dự phòng." why="Thử rút từng nguồn và từng đường mạng khi máy chưa phục vụ ai. Đó là lúc duy nhất phát hiện cắm nhầm mà không gây sự cố." />;
    default: return <Multi {...p} options={CLOSE} ask="Chọn mọi việc phải làm trước khi rời phòng." />;
  }
}

/* ----- Chọn nhiều ----- */
function Multi({ options, ask, ok, fail, passed, unsafe }: TaskProps & { options: Option[]; ask: string; unsafe?: boolean }) {
  const [pick, setPick] = useState<string[]>([]);
  const [res, setRes] = useState<ReturnType<typeof judgeMulti> | null>(null);
  const list = mix(options);
  const check = () => { const r = judgeMulti(options, pick); setRes(r); if (r.ok) ok(); else fail(unsafe && r.wrong.length > 0); };
  return (
    <>
      <p>{ask}</p>
      <div className={styles.opts}>
        {list.map((o) => (
          <label key={o.id} className={styles.opt} data-wrong={!!res?.wrong.includes(o)} data-right={passed && o.good}>
            <input type="checkbox" disabled={passed} checked={pick.includes(o.id)} onChange={(e) => { setRes(null); setPick(e.target.checked ? [...pick, o.id] : pick.filter((x) => x !== o.id)); }} />
            <span>{o.text}{(passed || res?.wrong.includes(o)) && <small>{o.why}</small>}</span>
          </label>
        ))}
      </div>
      {res && !res.ok && <p className={styles.bad} role="alert">{res.wrong.length > 0 && `${res.wrong.length} việc không nên làm, xem giải thích ngay dưới mục đó. `}{res.missed.length > 0 && `Còn thiếu ${res.missed.length} việc.`}</p>}
      {passed ? <p className={styles.good} role="status">Đủ và đúng.</p> : <button type="button" className="btn" disabled={pick.length === 0} onClick={check}>Kiểm tra</button>}
    </>
  );
}

/* ----- Xếp thứ tự ----- */
function Order({ items, ask, why, swaps = [], ok, fail, passed }: TaskProps & { items: { id: string; text: string }[]; ask: string; why: string; swaps?: [string, string][] }) {
  const [pick, setPick] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const check = () => {
    // Một số cặp làm trước hay sau đều được: đổi đáp án theo thứ tự người học đã chọn
    const ans = items.map((i) => i.id);
    for (const [a, b] of swaps) if (pick.indexOf(a) > pick.indexOf(b)) { const x = ans.indexOf(a), y = ans.indexOf(b); ans[x] = b; ans[y] = a; }
    const w = firstWrong(ans, pick);
    if (w === -1) { setMsg(''); ok(); } else { setMsg(`Bước thứ ${w + 1} chưa đúng chỗ. Các bước trước đó đã đúng.`); fail(); }
  };
  return (
    <>
      <p>{ask}</p>
      <ol className={styles.opts}>
        {mix(items).map((i) => {
          const n = pick.indexOf(i.id);
          return <li key={i.id}><button type="button" disabled={passed} className={styles.ord} aria-pressed={n >= 0} onClick={() => { setMsg(''); setPick(n >= 0 ? pick.filter((x) => x !== i.id) : [...pick, i.id]); }}><b>{n >= 0 ? n + 1 : ''}</b>{i.text}</button></li>;
        })}
      </ol>
      {msg && <p className={styles.bad} role="alert">{msg}</p>}
      {passed ? <p className={styles.good} role="status">{why}</p> : (
        <div className={base.row}>
          <button type="button" className="btn" disabled={pick.length !== items.length} onClick={check}>Kiểm tra</button>
          <button type="button" className="btn btn-ghost" disabled={pick.length === 0} onClick={() => { setPick([]); setMsg(''); }}>Xếp lại</button>
        </div>
      )}
    </>
  );
}

/* ----- Chọn lỗ trên trụ ----- */
const PX = 72 / U_MM;
function Holes({ job, ok, fail, passed }: TaskProps & { job: Job }) {
  const need = requiredHoles(job);
  const [picks, setPicks] = useState<Partial<Record<Post, HoleKey[]>>>({});
  const [lines, setLines] = useState(false);
  const [checked, setChecked] = useState(false);
  const lo = Math.max(1, job.u - 2), hi = Math.min(42, job.u + job.h + 1);
  const us = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const height = us.length * 72;
  const verdicts = need.posts.map((p) => judgePost(job, picks[p] ?? []));
  const lean = tilt(picks);
  const toggle = (p: Post, k: HoleKey) => { setChecked(false); const cur = picks[p] ?? []; setPicks({ ...picks, [p]: cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k] }); };
  const check = () => { setChecked(true); if (verdicts.every((v) => v === 'ok')) ok(); else fail(); };
  return (
    <>
      <p>{job.mount === 'rail'
        ? `Ray bắt vào cả bốn trụ. Thiết bị chiếm U${job.u}-U${job.u + job.h - 1}; đầu ray gài vào lỗ trên cùng và dưới cùng của U thấp nhất. Chọn hai lỗ trên mỗi trụ.`
        : `Switch bắt bằng tai vào hai trụ trước. Chọn lỗ trên cùng và dưới cùng của U${job.u} để gài ốc lồng.`}</p>
      <p className={base.soft}>Số U in cạnh lỗ giữa. Khoảng cách các lỗ vẽ đúng tỉ lệ: 15,9 - 15,9 - 12,7 mm.</p>
      <div className={styles.posts} style={{ gridTemplateColumns: `repeat(${need.posts.length}, minmax(0, 1fr))` }}>
        {need.posts.map((p, i) => (
          <div key={p} className={styles.postCol}>
            <h3>{POST_NAME[p]}</h3>
            <div className={styles.post} style={{ height }} role="group" aria-label={POST_NAME[p]}>
              {us.map((u) => (
                <div key={u}>
                  {lines && <i className={styles.uLine} style={{ bottom: (u - lo) * 72 }} />}
                  <span className={styles.uNo} style={{ bottom: (u - lo) * 72 + HOLES_MM[1] * PX }}>{u}</span>
                  {([0, 1, 2] as const).map((h) => {
                    const k = hk(u, h);
                    const on = (picks[p] ?? []).includes(k);
                    return <button key={h} type="button" disabled={passed} className={styles.hole} aria-pressed={on} aria-label={`U${u}, lỗ ${['dưới', 'giữa', 'trên'][h]}`} style={{ bottom: (u - lo) * 72 + HOLES_MM[h] * PX - 9 }} onClick={() => toggle(p, k)}><span /></button>;
                  })}
                </div>
              ))}
            </div>
            {checked && <p className={verdicts[i] === 'ok' ? styles.good : styles.bad}>{HOLE_TEXT[verdicts[i]]}</p>}
          </div>
        ))}
      </div>
      {checked && lean > 0 && <p className={styles.bad} role="alert">Các trụ lệch nhau {lean}U: ray nghiêng, máy không trượt vào được hoặc kẹt giữa chừng.</p>}
      {passed ? <p className={styles.good} role="status">Các trụ ngang nhau và đúng U{job.u}. Trước khi đặt máy lên, kéo thử ray để nghe tiếng chốt.</p> : (
        <div className={base.row}>
          <button type="button" className="btn" disabled={Object.values(picks).every((x) => !x?.length)} onClick={check}>Kiểm tra</button>
          <label className={base.check}><input type="checkbox" checked={lines} onChange={(e) => setLines(e.target.checked)} />Hiện ranh giới U</label>
        </div>
      )}
    </>
  );
}

/* ----- Nâng ----- */
function LiftTask({ job, ok, fail, passed }: TaskProps & { job: Job }) {
  const [res, setRes] = useState<{ pick: Lift; ok: boolean; text: string } | null>(null);
  const choose = (pick: Lift) => { const r = judgeLift(job.kg, pick); setRes({ pick, ...r }); if (r.ok) ok(); else fail(true); };
  return (
    <>
      <p>{job.device} nặng <strong>{job.kg} kg</strong>, phải đưa lên U{job.u}. Ai và cái gì sẽ nâng?</p>
      <div className={styles.opts}>
        {(Object.keys(LIFT_NAME) as Lift[]).map((l) => <button key={l} type="button" disabled={passed} className={styles.ord} aria-pressed={res?.pick === l} onClick={() => choose(l)}>{LIFT_NAME[l]}</button>)}
      </div>
      {res && <p className={res.ok ? styles.good : styles.bad} role={res.ok ? 'status' : 'alert'}>{res.text}</p>}
      <p className={base.soft}>Các dải 18, 32 và 55 kg hay in trên nhãn cảnh báo của hãng. Số người ứng với mỗi dải là thực hành phổ biến: luôn theo nhãn trên máy và quy định của nơi làm việc. Với tủ đĩa nặng, nhiều hãng cho rút ổ đĩa và nguồn ra trước cho nhẹ, nhớ đánh số thứ tự ổ.</p>
    </>
  );
}

/* ----- Đấu cáp ----- */
function Cables({ job, ok, fail, passed }: TaskProps & { job: Job }) {
  const [pick, setPick] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const wrong = job.cables.filter((c) => pick[c.id] !== c.answer);
  const sameFeed = pick.p1 && pick.p1 === pick.p2;
  const sameSw = pick.n1 && pick.n1 === pick.n2;
  return (
    <>
      <p>Chọn đầu kia cho từng cổng. Quy ước của phòng: cổng số 1 vào phía A hoặc thiết bị số 1, cổng số 2 vào phía B hoặc thiết bị số 2.</p>
      <div className={styles.cables}>
        {job.cables.map((c) => (
          <label key={c.id} className={base.field}>{c.port}
            <select disabled={passed} value={pick[c.id] ?? ''} data-wrong={checked && wrong.includes(c)} onChange={(e) => { setChecked(false); setPick({ ...pick, [c.id]: e.target.value }); }}>
              <option value="">Chọn nơi cắm</option>
              {CABLE_CHOICES[job.id].map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
        ))}
      </div>
      {checked && wrong.length > 0 && (
        <p className={styles.bad} role="alert">
          {sameFeed ? 'Hai nguồn đang vào cùng một PDU: mất nhánh đó là máy tắt. ' : ''}{sameSw ? 'Hai đường mạng đang vào cùng một thiết bị: hỏng nó là mất mạng. ' : ''}Sai {wrong.length} cổng: {wrong.map((c) => c.port.toLowerCase()).join(', ')}.
        </p>
      )}
      {passed ? <p className={styles.good} role="status">Hai đường điện và hai đường mạng tách hẳn nhau, quản lý đi mạng riêng nên vẫn vào được máy khi mạng chính hỏng.</p>
        : <button type="button" className="btn" disabled={job.cables.some((c) => !pick[c.id])} onClick={() => { setChecked(true); if (wrong.length === 0) ok(); else fail(); }}>Kiểm tra</button>}
    </>
  );
}

/** Trộn cố định để thứ tự trên màn hình không lộ đáp án mà vẫn giữ nguyên giữa các lần vẽ. */
function mix<T>(list: T[]): T[] {
  const order = [3, 0, 5, 2, 6, 1, 4];
  return order.filter((i) => i < list.length).map((i) => list[i]);
}
