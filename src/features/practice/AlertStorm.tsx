import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { SEV_LABEL, STORMS, SYS_LABEL } from '../../content/storms.ts';
import type { Storm, StormAlert, StormSev } from '../../content/storms.ts';
import { GROUPS, PART_MAX, scoreStorm, secondsOf } from '../../lib/storms.ts';
import type { Bucket, Group, StormResult } from '../../lib/storms.ts';
import styles from './AlertStorm.module.css';

const SEV_COLOR: Record<StormSev, string> = { crit: 'var(--alert)', warn: 'var(--power)', info: 'var(--ink-soft)' };
const BUCKETS: Bucket[] = [...GROUPS, 'noise'];
const bucketName = (b: Bucket) => (b === 'noise' ? 'Nhiễu' : `Nhóm ${b}`);

const NARROW = '(max-width: 44rem)';
const subscribeNarrow = (cb: () => void) => { const m = window.matchMedia(NARROW); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
const useNarrow = () => useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches);

/* ---------- Hình chính: cảnh báo rơi từ hàng "chưa xếp" xuống từng làn ---------- */
function Lanes({ storm, laneOf, lanes, onPick }: {
  storm: Storm;
  laneOf: (a: StormAlert) => string;
  lanes: { id: string; label: string }[];
  onPick?: (id: string) => void;
}) {
  const narrow = useNarrow();
  const W = narrow ? 360 : 1000;
  const LEFT = narrow ? 84 : 110;
  const ROW = narrow ? 22 : 27;
  const t0 = secondsOf(storm.alerts[0]!.at);
  const t1 = secondsOf(storm.alerts[storm.alerts.length - 1]!.at);
  const x = (a: StormAlert) => LEFT + 14 + ((secondsOf(a.at) - t0) / (t1 - t0)) * (W - LEFT - 32);
  const H = lanes.length * ROW + 22;
  const last: Record<string, number> = {};
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={styles.lanes} role="img" aria-label={lanes.map((l) => `${l.label}: ${storm.alerts.filter((a) => laneOf(a) === l.id).length} cảnh báo`).join(', ')}>
      {lanes.map((l, i) => (
        <g key={l.id}>
          <line x1={LEFT} x2={W - 6} y1={i * ROW + 18} y2={i * ROW + 18} stroke="var(--line-strong)" strokeDasharray={i === 0 && l.id === 'none' ? '3 4' : undefined} />
          <text x={4} y={i * ROW + 23} fill="var(--ink-soft)" fontSize={narrow ? 13 : 15}>{l.label}</text>
        </g>
      ))}
      {storm.alerts.map((a) => {
        const lane = laneOf(a);
        const li = Math.max(0, lanes.findIndex((l) => l.id === lane));
        // cảnh báo cách nhau vài giây thì giãn sang phải để không đè nhau, vẫn giữ thứ tự
        const cx = Math.min(W - 8, Math.max(x(a), (last[lane] ?? -99) + 14));
        last[lane] = cx;
        return (
          <g key={a.id} className={styles.mark} style={{ transform: `translate(${cx}px, ${li * ROW + 18}px)` }} onClick={onPick ? () => onPick(a.id) : undefined}>
            <title>{`${a.at} ${a.src}: ${a.text}`}</title>
            {a.sev === 'crit' ? <path d="M0 -7 L7 6 H-7 Z" fill={SEV_COLOR.crit} /> : a.sev === 'warn' ? <rect x={-5} y={-5} width={10} height={10} rx={1} fill={SEV_COLOR.warn} /> : <circle r={4.5} fill={SEV_COLOR.info} />}
          </g>
        );
      })}
      <text x={LEFT + 2} y={H - 1} fill="var(--ink-soft)" fontSize="12">{storm.alerts[0]!.at.slice(0, 5)}</text>
      <text x={W - 6} y={H - 1} textAnchor="end" fill="var(--ink-soft)" fontSize="12">{storm.alerts[storm.alerts.length - 1]!.at.slice(0, 5)}</text>
    </svg>
  );
}

function AlertText({ a }: { a: StormAlert }) {
  return (
    <div className={styles.alertText}>
      <p className={styles.alertMeta}><time>{a.at}</time><span>{SYS_LABEL[a.sys]} ({a.sys})</span><span className={styles[a.sev]}>{SEV_LABEL[a.sev]}</span></p>
      <p><strong>{a.src}</strong>: {a.text}</p>
    </div>
  );
}

function Context({ storm }: { storm: Storm }) {
  return (
    <section className={styles.context} aria-label="Điều bạn đã biết">
      <h2>Điều bạn đã biết trước khi vào ca</h2>
      <ul>{storm.context.map((c) => <li key={c}>{c}</li>)}</ul>
    </section>
  );
}

/* ---------- Kết quả ---------- */
function Result({ storm, r, assign, action, onAgain, onExit }: { storm: Storm; r: StormResult; assign: Record<string, Bucket>; action: number; onAgain: () => void; onExit: () => void }) {
  const incidents = [...storm.incidents].sort((a, b) => a.order - b.order);
  const lanes = [...incidents.map((i) => ({ id: i.key, label: `Sự cố ${i.order}` })), { id: 'noise', label: 'Nhiễu' }];
  const act = storm.actions[action]!;
  const best = storm.actions.find((a) => a.verdict === 'best')!;
  const rows = [
    { k: 'Gom đúng nhóm', v: r.parts.group, m: PART_MAX.group },
    { k: 'Tìm cảnh báo gốc', v: r.parts.root, m: PART_MAX.root },
    { k: 'Chọn việc làm trước', v: r.parts.order, m: PART_MAX.order },
    { k: 'Hành động đầu tiên', v: r.parts.action, m: PART_MAX.action },
  ];
  return (
    <div className={styles.result}>
      <section className={`panel ${styles.block}`}>
        <h2 className={styles.score} role="status">{r.total}/100 điểm</h2>
        <dl className={styles.parts}>{rows.map((p) => <div key={p.k}><dt>{p.k}</dt><dd>{p.v}/{p.m}</dd></div>)}</dl>
        {r.missed.length > 0 && <p className={styles.bad}>Bạn bỏ sót {r.missed.length} cảnh báo thật vì cho là nhiễu. Ngoài đời đây là lỗi nặng nhất.</p>}
        {r.chased.length > 0 && <p>Bạn đưa {r.chased.length} cảnh báo nhiễu vào sự cố. Ít nguy hiểm hơn bỏ sót, nhưng làm người được gọi đi sai hướng.</p>}
        <p className={styles.takeaway}>{storm.takeaway}</p>
      </section>

      <section className={`panel ${styles.block}`}>
        <h2>Cùng những cảnh báo đó, sau khi xếp đúng</h2>
        <Lanes storm={storm} lanes={lanes} laneOf={(a) => a.inc} />
      </section>

      {[...incidents.map((i) => i.key), 'noise'].map((k) => {
        const inc = incidents.find((i) => i.key === k);
        return (
          <section key={k} className={`panel ${styles.block}`}>
            <h2>{inc ? `Sự cố ${inc.order}: ${inc.name}` : 'Nhiễu: không cần xử lý lúc này'}</h2>
            {inc && <><p>{inc.story}</p><p><strong>Vì sao xếp thứ {inc.order}:</strong> {inc.whyOrder}</p></>}
            <ul className={styles.review}>
              {storm.alerts.filter((a) => a.inc === k).map((a) => (
                <li key={a.id}>
                  <AlertText a={a} />
                  <p className={styles.why}>{inc?.root === a.id && <strong>Cảnh báo gốc. </strong>}{a.why}</p>
                  <p className={r.ok[a.id] ? styles.good : styles.bad}>{r.ok[a.id] ? 'Bạn xếp đúng' : `Bạn xếp vào ${bucketName(assign[a.id]!)}`}{inc?.root === a.id && (r.rootOk[k] ? ', và chọn đúng làm gốc' : ', chưa chọn làm gốc')}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className={`panel ${styles.block}`}>
        <h2>Hành động đầu tiên</h2>
        <p><strong>Bạn chọn:</strong> {act.text}</p>
        <p className={act.verdict === 'best' ? styles.good : act.verdict === 'bad' ? styles.bad : undefined}>{act.feedback}</p>
        {act.verdict !== 'best' && <p><strong>Nên làm:</strong> {best.text} {best.feedback}</p>}
      </section>
      <div className={styles.actions}>
        <button type="button" className="btn" onClick={onAgain}>Làm lại bài này</button>
        <button type="button" className="btn btn-ghost" onClick={onExit}>Chọn bài khác</button>
      </div>
    </div>
  );
}

/* ---------- Một lần chơi ---------- */
function Run({ storm, onExit, onAgain }: { storm: Storm; onExit: () => void; onAgain: () => void }) {
  const [assign, setAssign] = useState<Record<string, Bucket>>({});
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [roots, setRoots] = useState<Partial<Record<Group, string>>>({});
  const [first, setFirst] = useState<Group | null>(null);
  const [action, setAction] = useState<number | null>(null);
  // Xáo thứ tự lựa chọn một lần để đáp án đúng không luôn nằm đầu.
  const [order] = useState(() => storm.actions.map((_, i) => ({ i, r: Math.random() })).sort((a, b) => a.r - b.r).map((o) => o.i));

  const left = storm.alerts.filter((a) => !assign[a.id]).length;
  const used = GROUPS.filter((g) => storm.alerts.some((a) => assign[a.id] === g));
  const members = (g: Group) => storm.alerts.filter((a) => assign[a.id] === g);
  const rootValid = (g: Group) => roots[g] !== undefined && assign[roots[g]!] === g;
  const firstValid = first !== null && used.includes(first);
  const ready = used.length > 0 && used.every(rootValid) && firstValid && action !== null;
  const go = (s: 1 | 2 | 3) => { setStep(s); window.scrollTo({ top: 0, behavior: 'instant' }); };

  if (step === 3) return <Result storm={storm} r={scoreStorm(storm, { assign, roots, first, action })} assign={assign} action={action!} onAgain={onAgain} onExit={onExit} />;

  return (
    <div className={styles.run}>
      <section className={`panel ${styles.board} ${step === 1 ? styles.stick : ''}`}>
        <div className={styles.boardHead}>
          <h2>{storm.title}</h2>
          <p role="status">{left > 0 ? `Còn ${left} cảnh báo chưa xếp` : 'Đã xếp hết'}</p>
        </div>
        <Lanes storm={storm} lanes={[{ id: 'none', label: 'Chưa xếp' }, ...BUCKETS.map((b) => ({ id: b, label: bucketName(b) }))]} laneOf={(a) => assign[a.id] ?? 'none'} onPick={step === 1 ? (id) => document.getElementById(`al-${id}`)?.scrollIntoView({ block: 'center', behavior: 'instant' }) : undefined} />
        <p className={styles.legend}><span><i className={styles.tri} />Nghiêm trọng</span><span><i className={styles.sq} />Cảnh báo</span><span><i className={styles.dot} />Thông tin</span></p>
      </section>

      <Context storm={storm} />

      {step === 1 ? (
        <section>
          <h2>Bước 1: cảnh báo nào thuộc cùng một sự cố?</h2>
          <p className={styles.help}>Tên nhóm A, B, C do bạn tự quy ước, và có thể không cần đủ ba nhóm. Chọn Nhiễu khi cảnh báo đã có lý do rõ ràng và không cần ai xử lý lúc này.</p>
          <ol className={styles.feed}>
            {storm.alerts.map((a) => (
              <li key={a.id} id={`al-${a.id}`} className={assign[a.id] ? styles.sorted : undefined}>
                <AlertText a={a} />
                <div className={styles.seg} role="radiogroup" aria-label={`Xếp cảnh báo ${a.src} lúc ${a.at}`}>
                  {BUCKETS.map((b) => (
                    <label key={b} className={assign[a.id] === b ? styles.segOn : undefined}>
                      <input type="radio" name={`seg-${a.id}`} checked={assign[a.id] === b} onChange={() => setAssign((m) => ({ ...m, [a.id]: b }))} />
                      {b === 'noise' ? 'Nhiễu' : b}
                    </label>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <div className={styles.actions}>
            <button type="button" className="btn" disabled={left > 0 || used.length === 0} onClick={() => go(2)}>Sang bước 2</button>
            <button type="button" className="btn btn-ghost" onClick={onExit}>Thoát</button>
            {left > 0 ? <span className={styles.help}>Xếp nốt {left} cảnh báo để đi tiếp.</span> : used.length === 0 && <span className={styles.help}>Phải có ít nhất một nhóm sự cố.</span>}
          </div>
        </section>
      ) : (
        <section className={styles.decide}>
          <h2>Bước 2: gốc ở đâu, làm gì trước?</h2>
          {used.map((g) => (
            <fieldset key={g} className={`panel ${styles.group}`}>
              <legend>Nhóm {g}: cảnh báo nào là gốc, giải thích được các cảnh báo còn lại?</legend>
              {members(g).map((a) => (
                <label key={a.id} className={`${styles.pick} ${roots[g] === a.id ? styles.pickOn : ''}`}>
                  <input type="radio" name={`root-${g}`} checked={roots[g] === a.id} onChange={() => setRoots((m) => ({ ...m, [g]: a.id }))} />
                  <AlertText a={a} />
                </label>
              ))}
            </fieldset>
          ))}
          <fieldset className={`panel ${styles.group}`}>
            <legend>Bạn xử lý nhóm nào trước?</legend>
            <div className={styles.seg}>
              {used.map((g) => (
                <label key={g} className={first === g ? styles.segOn : undefined}>
                  <input type="radio" name="first" checked={first === g} onChange={() => setFirst(g)} />Nhóm {g}
                </label>
              ))}
            </div>
          </fieldset>
          {firstValid && (
            <fieldset className={`panel ${styles.group}`}>
              <legend>{storm.actionQ}</legend>
              {order.map((i) => (
                <label key={i} className={`${styles.pick} ${action === i ? styles.pickOn : ''}`}>
                  <input type="radio" name="action" checked={action === i} onChange={() => setAction(i)} />
                  <span>{storm.actions[i]!.text}</span>
                </label>
              ))}
            </fieldset>
          )}
          <div className={styles.actions}>
            <button type="button" className="btn" disabled={!ready} onClick={() => go(3)}>Xem kết quả</button>
            <button type="button" className="btn btn-ghost" onClick={() => go(1)}>Quay lại xếp nhóm</button>
          </div>
        </section>
      )}
    </div>
  );
}

export function AlertStorm() {
  const [sel, setSel] = useState<{ storm: Storm; n: number } | null>(null);
  return (
    <main className={styles.page}>
      <nav className={styles.crumbs} aria-label="Vị trí"><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span aria-current="page">Bão cảnh báo</span></nav>
      <header>
        <h1>Bão cảnh báo</h1>
        {!sel && <p className={styles.lede}>Một sự cố có thể sinh ra hàng chục cảnh báo từ nhiều hệ khác nhau. Việc của người trực là gom chúng lại, tìm cái gốc, loại nhiễu, rồi mới gọi người.</p>}
      </header>
      {sel ? (
        <Run key={`${sel.storm.id}-${sel.n}`} storm={sel.storm} onExit={() => setSel(null)} onAgain={() => { setSel({ storm: sel.storm, n: sel.n + 1 }); window.scrollTo({ top: 0, behavior: 'instant' }); }} />
      ) : (
        <div className={styles.list}>
          {STORMS.map((s) => (
            <button key={s.id} type="button" className={`panel ${styles.card}`} onClick={() => setSel({ storm: s, n: 0 })}>
              <h2>{s.title}</h2>
              <p>{s.intro}</p>
              <Lanes storm={s} lanes={[{ id: 'none', label: `${s.alerts.length} cảnh báo` }]} laneOf={() => 'none'} />
            </button>
          ))}
        </div>
      )}
      <p className={styles.help}>Thiết bị, địa chỉ và số đo trong các bài là minh họa. Muốn luyện xếp mức ưu tiên và chọn người nhận cho từng việc, xem <Link to="/on-tap/ticket">Hàng đợi ticket</Link>.</p>
    </main>
  );
}
