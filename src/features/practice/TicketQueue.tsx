import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HANDLE_MINUTES, IMPACT_HINT, IMPACT_LABEL, OWNERS, PRIO_INFO, RESPONSE_LIMIT, SHIFTS, URGENCY_HINT, URGENCY_LABEL } from '../../content/tickets.ts';
import type { Owner, Prio, Shift, Ticket } from '../../content/tickets.ts';
import { clockLabel, initialClock, nextClock, scoreShift, scoreTicket, simulate, waiting } from '../../lib/tickets.ts';
import type { Done } from '../../lib/tickets.ts';
import styles from './TicketQueue.module.css';

const PRIOS: Prio[] = [1, 2, 3, 4];
const OWNER_KEYS = Object.keys(OWNERS) as Owner[];
const PRIO_COLOR: Record<Prio, string> = { 1: 'var(--alert)', 2: 'var(--power)', 3: 'var(--primary-hi)', 4: 'var(--ink-faint)' };
const pcls = (p: Prio) => styles[`p${p}`] ?? '';

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/* ---------- Dòng thời gian của ca ---------- */
function Timeline({ shift, clock, done }: { shift: Shift; clock: number; done: Record<string, Done> }) {
  const W = 400;
  const PAD = 26;
  const SPAN = 40;
  const x = (m: number) => Math.min(W - PAD, PAD + (m / SPAN) * (W - 2 * PAD));
  const visible = shift.tickets.filter((t) => t.arrive <= clock);
  return (
    <svg viewBox="0 0 400 56" className={styles.timeline} role="img" aria-label={`Dòng thời gian của ca: đang là ${clockLabel(shift.start, clock)}, ${Object.keys(done).length} ticket đã xử lý`}>
      <line x1={PAD} x2={W - PAD} y1={34} y2={34} stroke="var(--line-strong)" />
      {[0, 10, 20, 30, 40].map((m) => (
        <g key={m}>
          <line x1={x(m)} x2={x(m)} y1={31} y2={38} stroke="var(--line-strong)" />
          <text x={x(m)} y={52} textAnchor="middle" fill="var(--ink-faint)" fontSize="10">{clockLabel(shift.start, m)}</text>
        </g>
      ))}
      {shift.tickets.map((t) => {
        const d = done[t.id];
        if (!d) return null;
        const late = scoreTicket(t, d).late;
        return <rect key={t.id} x={x(d.start)} y={25} width={Math.max(3, x(d.end) - x(d.start))} height={9} rx={2} fill={PRIO_COLOR[t.priority]} opacity={0.85} stroke={late ? 'var(--alert)' : 'none'} strokeWidth={late ? 2 : 0} />;
      })}
      {visible.map((t) => (
        <path key={t.id} d={`M${x(t.arrive)} 21 l-4.5 -9 h9 z`} fill={done[t.id] ? PRIO_COLOR[t.priority] : 'var(--ink-soft)'} />
      ))}
      <line x1={x(clock)} x2={x(clock)} y1={8} y2={40} stroke="var(--primary-hi)" strokeWidth={2} />
    </svg>
  );
}

/* ---------- Phản hồi sau khi gửi một ticket ---------- */
function Review({ t, d, shift }: { t: Ticket; d: Done; shift: Shift }) {
  const s = scoreTicket(t, d);
  const mine = t.actions[d.action]!;
  const best = t.actions.find((a) => a.verdict === 'best')!;
  const prioClass = s.prio.kind === 'exact' ? styles.best : s.prio.pts > 0 ? styles.ok : styles.bad;
  const ownerClass = s.owner === 2 ? styles.best : s.owner === 1 ? styles.ok : styles.bad;
  const prioText = s.prio.kind === 'exact'
    ? 'Chính xác.'
    : s.prio.danger
      ? 'Đánh giá thấp nguy hiểm: ticket này sẽ bị xếp sau những việc ít quan trọng hơn.'
      : s.prio.kind === 'over'
        ? s.prio.diff === -1 ? 'Bạn đánh giá cao hơn thực tế một bậc. An toàn, nhưng tốn nguồn lực và làm loãng những cuộc gọi thật sự khẩn.' : 'Lệch quá xa so với thực tế: phản ứng thái quá.'
        : 'Bạn đánh giá thấp hơn thực tế một bậc: rủi ro, vì ticket có thể bị xếp sau.';
  return (
    <div className={styles.review} role="status">
      <div className={`${styles.reviewRow} ${prioClass}`}>
        <h3>Mức ưu tiên <span>{s.prio.pts} / 4</span></h3>
        <p>Bạn chọn <strong>P{d.prio}</strong>, đáp án <strong>P{t.priority}</strong>. {prioText}</p>
        <p className={styles.sub}>Tác động <strong>{IMPACT_LABEL[t.impact]}</strong> ({IMPACT_HINT[t.impact].toLowerCase()}) kết hợp mức khẩn <strong>{URGENCY_LABEL[t.urgency]}</strong> ({URGENCY_HINT[t.urgency].toLowerCase()}) cho P{t.priority}. {t.why}</p>
        {t.note && <p className={styles.sub}>{t.note}</p>}
      </div>
      <div className={`${styles.reviewRow} ${ownerClass}`}>
        <h3>Chuyển cho ai <span>{s.owner} / 2</span></h3>
        <p>
          {s.owner === 2 ? 'Đúng người: ' : s.owner === 1 ? `Chấp nhận được, người tốt nhất là ${OWNERS[t.owner].label}. ` : `Chưa đúng. Người nên nhận trước: ${OWNERS[t.owner].label}. `}
          {s.owner === 2 && <strong>{OWNERS[t.owner].label}.</strong>}
        </p>
        <p className={styles.sub}>{t.ownerWhy}</p>
      </div>
      <div className={`${styles.reviewRow} ${styles[mine.verdict]}`}>
        <h3>Việc đầu tiên <span>{s.action} / 4</span></h3>
        <p>{mine.feedback}</p>
        {mine.verdict !== 'best' && <p className={styles.sub}>Phương án tốt nhất: {best.text}</p>}
      </div>
      {s.deadline !== null ? (
        <div className={`${styles.reviewRow} ${s.late ? styles.bad : styles.best}`}>
          <h3>Hạn phản hồi <span>{s.timely} / 2</span></h3>
          <p>
            {t.priority === 1 ? 'P1' : 'P2'} phải được phản hồi trong {RESPONSE_LIMIT[t.priority]} phút kể từ lúc đến ({clockLabel(shift.start, t.arrive)}), tức trước {clockLabel(shift.start, s.deadline)}. Bạn phản hồi lúc {clockLabel(shift.start, d.end)}:{' '}
            {s.late ? <span className={styles.danger}>quá hạn {d.end - s.deadline} phút.</span> : <strong>đúng hạn.</strong>}
          </p>
          {s.late && <p className={styles.sub}>Bạn bắt đầu ticket này lúc {clockLabel(shift.start, d.start)}, sau khi đã xử lý các việc khác. Ticket đã chờ {d.start - t.arrive} phút trong hàng đợi.</p>}
        </div>
      ) : (
        <div className={styles.reviewRow}>
          <h3>Hạn phản hồi <span>{s.timely} / 2</span></h3>
          <p className={styles.sub}>P{t.priority} không bị tính hạn trong một ca ngắn như thế này, nhưng trong thực tế vẫn phải xử lý trong khung thời gian của mức này.</p>
        </div>
      )}
      <p className={styles.ticketTotal}><strong>Ticket này: {s.total} / 12 điểm</strong></p>
    </div>
  );
}

/* ---------- Kết quả cả ca ---------- */
function Summary({ shift, done, onAgain, onExit }: { shift: Shift; done: Record<string, Done>; onAgain: () => void; onExit: () => void }) {
  const sc = scoreShift(shift, done);
  const rows = shift.tickets.filter((t) => done[t.id]).sort((a, b) => done[a.id]!.start - done[b.id]!.start);
  const ideal = useMemo(() => {
    const byPriority = (q: Ticket[]) => [...q].sort((a, b) => a.priority - b.priority || a.arrive - b.arrive)[0]!;
    return simulate(shift, byPriority).order.map((id) => shift.tickets.find((t) => t.id === id)!);
  }, [shift]);
  const parts: { key: 'prio' | 'owner' | 'action' | 'timely'; label: string }[] = [
    { key: 'prio', label: 'Mức ưu tiên' },
    { key: 'owner', label: 'Chuyển đúng người' },
    { key: 'action', label: 'Việc đầu tiên' },
    { key: 'timely', label: 'Đúng hạn phản hồi' },
  ];
  const weakest = parts.map((p) => ({ ...p, r: sc.maxPart[p.key] === 0 ? 1 : sc.byPart[p.key] / sc.maxPart[p.key] })).sort((a, b) => a.r - b.r)[0]!;
  const advice: Record<string, { text: string; to: string; label: string }> = {
    prio: { text: 'Điểm yếu nhất là phân loại mức ưu tiên. Luyện lại ma trận tác động và mức khẩn.', to: '/hoc/m4-incident', label: 'Bài Quản lý sự cố và P1-P4' },
    owner: { text: 'Điểm yếu nhất là chọn người nhận. Ôn lại cây gọi theo loại sự cố.', to: '/hoc/m4-escalation', label: 'Bài Escalation' },
    action: { text: 'Điểm yếu nhất là việc đầu tiên. Ôn lại sổ tay xử lý sự cố của từng hệ thống.', to: '/hoc/m1-trouble', label: 'Sổ tay xử lý sự cố điện' },
    timely: { text: 'Điểm yếu nhất là thứ tự xử lý. Sau mỗi ticket hãy nhìn lại hàng đợi: P1 rồi P2 trước, dù chúng đến muộn hơn.', to: '/hoc/m4-incident', label: 'Bài Quản lý sự cố và P1-P4' },
  };
  const adv = advice[weakest.key]!;
  return (
    <section className={`panel ${styles.summary}`} aria-live="polite">
      <h2>Kết thúc ca: {shift.title}</h2>
      <p className={styles.score}>{sc.pct}%</p>
      <p>{sc.total} trên {sc.max} điểm. {sc.pct >= 90 ? 'Rất tốt: bạn xếp việc và xử lý như người trực có kinh nghiệm.' : sc.pct >= 70 ? 'Khá: xem lại các ticket chưa tối ưu bên dưới.' : 'Cần ôn thêm. Đọc lại phản hồi từng ticket và bài học liên quan.'}</p>
      {(sc.late > 0 || sc.danger > 0) && (
        <p className={styles.danger}>
          {sc.late > 0 && `${sc.late} ticket P1 hoặc P2 phản hồi quá hạn. `}
          {sc.danger > 0 && `${sc.danger} ticket bị đánh giá thấp nguy hiểm.`}
        </p>
      )}
      <div className={styles.parts}>
        {parts.map((p) => (
          <div key={p.key} className={styles.part}>
            <span>{p.label}</span>
            <div className={styles.track}><div className={styles.fill} style={{ width: `${sc.maxPart[p.key] === 0 ? 0 : (sc.byPart[p.key] / sc.maxPart[p.key]) * 100}%` }} /></div>
            <span>{sc.byPart[p.key]} / {sc.maxPart[p.key]}</span>
          </div>
        ))}
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <caption className="sr-only">Các ticket theo thứ tự bạn xử lý</caption>
          <thead><tr><th scope="col">Thứ tự bạn làm</th><th scope="col">Ticket</th><th scope="col">Bạn chọn</th><th scope="col">Đáp án</th><th scope="col">Điểm</th><th scope="col">Phản hồi</th></tr></thead>
          <tbody>
            {rows.map((t, i) => {
              const d = done[t.id]!;
              const s = scoreTicket(t, d);
              return (
                <tr key={t.id}>
                  <td className={styles.num}>{i + 1}. {clockLabel(shift.start, d.start)}</td>
                  <td>{t.id}: {t.title}</td>
                  <td><span className={`${styles.pChip} ${pcls(d.prio)}`}>P{d.prio}</span></td>
                  <td><span className={`${styles.pChip} ${pcls(t.priority)}`}>P{t.priority}</span></td>
                  <td className={styles.num}>{s.total} / 12</td>
                  <td>{s.deadline === null ? 'Không tính hạn' : s.late ? <span className={styles.lateTag}>Quá hạn {d.end - s.deadline} phút</span> : <span className={styles.okTag}>Đúng hạn</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div>
        <h3>Một thứ tự xử lý tốt cho ca này</h3>
        <p className={styles.hint}>Mỗi lần chọn ticket có mức cao nhất đang chờ, và nhìn lại hàng đợi sau mỗi ticket để việc P1, P2 đến sau được lên ngay:</p>
        <ol className={styles.hint} style={{ paddingLeft: '1.2rem', display: 'grid', gap: '0.25rem' }}>
          {ideal.map((t) => (<li key={t.id}><span className={`${styles.pChip} ${pcls(t.priority)}`}>P{t.priority}</span> {t.title}</li>))}
        </ol>
      </div>
      <div className={styles.takeaway}><strong>Điều rút ra.</strong> {shift.takeaway}</div>
      <p className={styles.hint}>{adv.text} <Link to={adv.to}>{adv.label}</Link></p>
      <div className={styles.actions}>
        <button type="button" className="btn" onClick={onAgain}>Làm lại ca này</button>
        <button type="button" className="btn btn-ghost" onClick={onExit}>Chọn ca khác</button>
      </div>
    </section>
  );
}

/* ---------- Một ca đang chạy ---------- */
function Run({ shift, onExit }: { shift: Shift; onExit: () => void }) {
  const orders = useMemo(() => Object.fromEntries(shift.tickets.map((t) => [t.id, shuffled(t.actions.length)])) as Record<string, number[]>, [shift]);
  const [clock, setClock] = useState(() => initialClock(shift));
  const [done, setDone] = useState<Record<string, Done>>({});
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ prio?: Prio; owner?: Owner; action?: number }>({});
  const [showSummary, setShowSummary] = useState(false);

  const doneIds = useMemo(() => new Set(Object.keys(done)), [done]);
  const queue = waiting(shift, clock, doneIds);
  const arrived = shift.tickets.filter((t) => t.arrive <= clock).sort((a, b) => a.arrive - b.arrive);
  const finished = doneIds.size === shift.tickets.length;
  const open = shift.tickets.find((t) => t.id === openId) ?? null;
  const openDone = open ? done[open.id] : undefined;
  const ready = draft.prio !== undefined && draft.owner !== undefined && draft.action !== undefined;

  const openTicket = (t: Ticket) => {
    setOpenId(t.id);
    setSeen((s) => new Set(s).add(t.id));
    setDraft({});
  };
  const submit = () => {
    if (!open || !ready || openDone) return;
    const d: Done = { prio: draft.prio!, owner: draft.owner!, action: draft.action!, start: clock, end: clock + HANDLE_MINUTES };
    const nextDone = { ...done, [open.id]: d };
    setDone(nextDone);
    setClock(nextClock(shift, d.end, new Set(Object.keys(nextDone))));
  };
  const restart = () => {
    setClock(initialClock(shift));
    setDone({});
    setSeen(new Set());
    setOpenId(null);
    setDraft({});
    setShowSummary(false);
  };

  if (finished && showSummary) return <Summary shift={shift} done={done} onAgain={restart} onExit={onExit} />;

  return (
    <>
      <section className={`panel ${styles.bar}`} aria-label="Đồng hồ ca">
        <div className={styles.clock}>
          <span className={styles.clockTime}>{clockLabel(shift.start, clock)}</span>
          <span className={styles.clockLabel}>Giờ trong ca</span>
        </div>
        <Timeline shift={shift} clock={clock} done={done} />
        <div className={styles.counts}>
          <span><strong>{doneIds.size}/{shift.tickets.length}</strong> đã xử lý</span>
          <span><strong>{queue.length}</strong> đang chờ</span>
        </div>
      </section>
      <p className="sr-only" role="status">Giờ trong ca {clockLabel(shift.start, clock)}. {queue.length} ticket đang chờ.</p>

      <div className={styles.layout}>
        <aside className={`panel ${styles.inbox}`} aria-label="Hàng đợi ticket">
          <h2>Hàng đợi</h2>
          {arrived.map((t) => {
            const d = done[t.id];
            const s = d ? scoreTicket(t, d) : null;
            const isNew = !d && !seen.has(t.id);
            return (
              <button key={t.id} type="button" className={`${styles.item} ${openId === t.id ? styles.current : ''} ${d ? styles.isDone : ''}`} style={{ borderLeftColor: d ? PRIO_COLOR[t.priority] : undefined }} aria-current={openId === t.id ? 'true' : undefined} onClick={() => openTicket(t)}>
                <span className={styles.itemTop}><span>{t.id}</span><span>đến {clockLabel(shift.start, t.arrive)}</span></span>
                <span className={styles.itemTitle}>{t.title}</span>
                <span className={styles.itemFoot}>
                  <span>{t.source}</span>
                  {isNew && <span className={styles.newTag}>Mới</span>}
                  {!d && !isNew && <span>chờ {clock - t.arrive} phút</span>}
                  {d && <span className={`${styles.pChip} ${pcls(t.priority)}`}>P{t.priority}</span>}
                  {s && (s.deadline === null ? <span>xong</span> : s.late ? <span className={styles.lateTag}>quá hạn</span> : <span className={styles.okTag}>đúng hạn</span>)}
                </span>
              </button>
            );
          })}
          {queue.length === 0 && !finished && <p className={styles.empty}>Hàng đợi đang trống. Ticket mới sẽ đến theo thời gian.</p>}
          {finished && <p className={styles.empty}>Đã xử lý hết hàng đợi.</p>}
        </aside>

        <section className={`panel ${styles.detail}`} aria-label="Chi tiết ticket">
          {!open && (
            <>
              <h2>Chọn một ticket để mở</h2>
              <p className={styles.hint}>Với mỗi ticket, bạn chọn <strong>mức ưu tiên</strong> (P1 đến P4), <strong>người nhận trước</strong> và <strong>việc đầu tiên</strong> bạn làm. Mức ưu tiên suy ra từ tác động và mức khẩn, giống công cụ trong bài Quản lý sự cố.</p>
              <p className={styles.hint}>Mỗi ticket tốn {HANDLE_MINUTES} phút trong ca, và ticket mới đến theo thời gian. Thứ tự xử lý cũng được tính: P1 phải được phản hồi trong {RESPONSE_LIMIT[1]} phút và P2 trong {RESPONSE_LIMIT[2]} phút kể từ lúc đến (số mô phỏng). Hãy nhìn cả hàng đợi trước khi chọn.</p>
              {finished && <button type="button" className="btn" onClick={() => setShowSummary(true)}>Xem kết quả cả ca</button>}
            </>
          )}
          {open && (
            <>
              <div className={styles.dHead}>
                <span className={styles.dId}>{open.id}</span>
                <span className="chip">{open.source}</span>
                <span>đến lúc {clockLabel(shift.start, open.arrive)}</span>
              </div>
              <h2>{open.title}</h2>
              <div className={styles.console} role="log" aria-label="Dữ liệu của ticket">
                {open.lines.map((l) => (
                  <p key={l.time + l.text} className={`${styles.line} ${styles[l.level]}`}><time>{l.time}</time><span>{l.text}</span></p>
                ))}
              </div>

              {openDone ? (
                <>
                  <Review t={open} d={openDone} shift={shift} />
                  <div className={styles.actions}>
                    {finished ? <button type="button" className="btn" onClick={() => setShowSummary(true)}>Xem kết quả cả ca</button> : <span className={styles.hint}>Chọn ticket kế tiếp trong hàng đợi. Nhớ nhìn lại cả hàng đợi.</span>}
                  </div>
                </>
              ) : (
                <form className={styles.form} onSubmit={(e) => { e.preventDefault(); submit(); }}>
                  <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Mức ưu tiên</legend>
                    <div className={`${styles.choices} ${styles.cols4}`}>
                      {PRIOS.map((p) => (
                        <label key={p} className={`${styles.choice} ${draft.prio === p ? styles.on : ''}`}>
                          <input type="radio" name="prio" checked={draft.prio === p} onChange={() => setDraft((d) => ({ ...d, prio: p }))} />
                          <span className={`${styles.choiceName} ${pcls(p)}`}>{PRIO_INFO[p].name}</span>
                          <span className={styles.choiceHint}>{PRIO_INFO[p].resp}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Chuyển cho ai trước</legend>
                    <div className={`${styles.choices} ${styles.cols3}`}>
                      {OWNER_KEYS.map((o) => (
                        <label key={o} className={`${styles.choice} ${draft.owner === o ? styles.on : ''}`}>
                          <input type="radio" name="owner" checked={draft.owner === o} onChange={() => setDraft((d) => ({ ...d, owner: o }))} />
                          <span className={styles.choiceName}>{OWNERS[o].label}</span>
                          <span className={styles.choiceHint}>{OWNERS[o].hint}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Việc đầu tiên bạn làm</legend>
                    <div className={styles.choices}>
                      {orders[open.id]!.map((ai) => (
                        <label key={ai} className={`${styles.choice} ${draft.action === ai ? styles.on : ''}`}>
                          <input type="radio" name="action" checked={draft.action === ai} onChange={() => setDraft((d) => ({ ...d, action: ai }))} />
                          <span className={styles.actionChoice}>{open.actions[ai]!.text}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className={styles.submitRow}>
                    <button type="submit" className="btn" disabled={!ready}>Gửi xử lý</button>
                    <span className={styles.cost}>Tốn {HANDLE_MINUTES} phút trong ca. {ready ? '' : 'Chọn đủ ba mục để gửi.'}</span>
                  </div>
                </form>
              )}
            </>
          )}
        </section>
      </div>
      <div className={styles.actions}>
        <button type="button" className="btn btn-ghost" onClick={onExit}>Thoát ca</button>
      </div>
    </>
  );
}

export function TicketQueue() {
  const [sel, setSel] = useState<Shift | null>(null);
  return (
    <main className={styles.page}>
      <nav className={styles.crumbs} aria-label="Vị trí"><Link to="/on-tap">Ôn tập</Link><span aria-hidden="true">/</span><span aria-current="page">Hàng đợi ticket</span></nav>
      <header>
        <h1>Hàng đợi ticket NOC</h1>
        <p className={styles.lede}>Ngoài một sự cố đi sâu, công việc NOC là một hàng đợi: nhiều ticket đến cùng lúc, cái nhẹ lẫn cái nặng, và cái nặng nhất có thể đến sau. Bạn phân loại mức ưu tiên, chọn người nhận và việc đầu tiên, trong khi đồng hồ ca chạy.</p>
      </header>
      {sel ? (
        <Run key={sel.id} shift={sel} onExit={() => setSel(null)} />
      ) : (
        <div className={styles.list}>
          {SHIFTS.map((s) => (
            <button key={s.id} type="button" className={`panel ${styles.shiftCard}`} onClick={() => setSel(s)}>
              <h2>{s.title}</h2>
              <p>{s.intro}</p>
              <span className={`chip ${styles.meta}`}>{s.tickets.length} ticket · ca bắt đầu {s.start}</span>
            </button>
          ))}
        </div>
      )}
      <p className={styles.note}>Mức ưu tiên theo ma trận tác động và mức khẩn trong bài Quản lý sự cố. Hạn phản hồi (P1 trong {RESPONSE_LIMIT[1]} phút, P2 trong {RESPONSE_LIMIT[2]} phút) và {HANDLE_MINUTES} phút mỗi ticket là số mô phỏng để luyện xếp thứ tự; SLA thật theo hợp đồng và quy trình của nơi bạn làm.</p>
    </main>
  );
}
