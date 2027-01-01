import { useState } from 'react';
import type { DragEvent, KeyboardEvent, MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  GEAR, GEAR_BY_ID, MISSIONS, PDUS, PLAN, RACK_U, autoCable, autoCableAll, canPlace, countNeed, emptyUnits, fillBlanks, gravityU, inspect, itemLabel,
  missionDone, move, outletCap, outletsUsed, patchItem, patchLength, pduWatts, place, portsUsed, remove, simulate, survivors, totalKg, totalWatts, usedU,
} from '../../lib/rackLab.ts';
import type { Fault, Gear, Outlet, PduType, Placed, RackState, Side, SimResult } from '../../lib/rackLab.ts';
import { useProgress, useSaved } from '../../lib/progress.ts';
import { IssueList, Meter } from './shared.tsx';
import { useUndo } from './useUndo.ts';
import { RackCables, GearFace } from './RackArt.tsx';
import { RACK_W, UH, yOf } from './rackGeometry.ts';
import base from './Build.module.css';
import styles from './RackLab.module.css';

type View = 'front' | 'rear';
type Held = { gear: string; uid?: string } | null;

const key = (id: string) => `rack:${id}`;
const nf = (n: number, d = 1) => n.toFixed(d).replace('.', ',');

export function RackLab() {
  const [mid, setMid] = useState('first');
  return <Workshop key={mid} mid={mid} onMission={setMid} />;
}

function Workshop({ mid, onMission }: { mid: string; onMission: (id: string) => void }) {
  const mission = MISSIONS.find((m) => m.id === mid) ?? MISSIONS[0];
  const [saved, setSaved] = useSaved<RackState>(key(mid), mission.start);
  const { state: s, set, undo, canUndo } = useUndo(saved, setSaved);
  const saves = useProgress((st) => st.saves);
  const [view, setView] = useState<View>('front');
  const [held, setHeld] = useState<Held>(null);
  const [hoverU, setHoverU] = useState<number | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [on, setOn] = useState(false);
  const [fault, setFault] = useState<string>('none');

  const pdu = PDUS[s.pdu];
  const issues = inspect(s);
  const done = missionDone(s, mission);
  const selected = s.items.find((p) => p.uid === sel) ?? null;
  const leafs = s.items.filter((p) => GEAR_BY_ID[p.gear].kind === 'leaf');
  const f: Fault = fault === 'a' ? { a: true } : fault === 'b' ? { b: true } : fault.startsWith('sw:') ? { sw: fault.slice(3) } : {};
  const sim = simulate(s, f);
  const blockers = issues.filter((i) => i.id === 'earth' || i.id === 'anchor' || i.id === 'level');

  /* ----- đặt và dời ----- */
  const heldGear = held ? GEAR_BY_ID[held.gear] : null;
  const fits = (u: number) => !!held && canPlace(s, held.gear, u, held.uid);
  const drop = (u: number) => {
    if (!held || !fits(u)) return;
    if (held.uid) set(move(s, held.uid, u));
    else { const n = place(s, held.gear, u); set(n); setSel(n.items[n.items.length - 1].uid); }
    if (held.uid) setHeld(null);
    setHoverU(null);
  };
  /** U thấp nhất của thiết bị đang cầm khi con trỏ nằm ở hàng trên cùng của nó */
  const uAt = (e: MouseEvent | DragEvent, el: HTMLElement) => {
    const row = Math.floor((e.clientY - el.getBoundingClientRect().top) / UH);
    const h = heldGear?.u ?? 1;
    return Math.max(1, Math.min(RACK_U - h + 1, RACK_U - row - h + 1));
  };
  const firstFit = (gear: string) => Array.from({ length: RACK_U }, (_, i) => i + 1).find((u) => canPlace(s, gear, u)) ?? 1;

  const onItemKey = (e: KeyboardEvent, p: Placed) => {
    const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
    if (d) { e.preventDefault(); set(move(s, p.uid, p.u + d)); }
    if (e.key === 'Delete') { set(remove(s, p.uid)); setSel(null); }
  };

  const resetAll = () => { if (window.confirm('Làm lại đề này từ đầu? Bản đang dựng sẽ bị thay.')) { set(mission.start()); setSel(null); setHeld(null); setOn(false); setFault('none'); } };

  return (
    <main className={base.page}>
      <nav className={base.crumbs} aria-label="Vị trí"><Link to="/thuc-hanh">Thực hành</Link><span aria-hidden="true">/</span><span>Dựng tủ rack</span></nav>
      <header className={base.head}>
        <h1>Dựng tủ rack</h1>
        <p className={base.lede}>Đặt thiết bị theo U, đấu hai đường điện và hai đường mạng, rồi cắt thử từng đường xem máy nào sống.</p>
      </header>

      <div className={base.pills} role="group" aria-label="Chọn đề bài">
        {MISSIONS.map((m) => {
          const st = saves[key(m.id)]?.data as RackState | undefined;
          const ok = !!st && missionDone(st, m) && m.need.length > 0;
          return <button key={m.id} type="button" className={base.pill} aria-pressed={m.id === mid} onClick={() => onMission(m.id)}>{m.title}{ok && <span className={base.okMark}> đạt</span>}</button>;
        })}
      </div>

      <section className={`panel ${base.brief}`}>
        <div>
          <h2>{mission.title}</h2>
          <p>{mission.brief}</p>
          <p className={base.soft}>Học được: {mission.learn}</p>
        </div>
        {mission.need.length > 0 && (
          <ul className={base.needs}>
            {mission.need.map((n) => { const c = countNeed(s, n); return <li key={n.label} data-ok={c >= n.n}><strong>{c}/{n.n}</strong> {n.label}</li>; })}
          </ul>
        )}
        <div className={base.row}>
          <button type="button" className="btn btn-ghost" onClick={undo} disabled={!canUndo}>Hoàn tác</button>
          <button type="button" className="btn btn-ghost" onClick={resetAll}>Làm lại</button>
        </div>
      </section>

      {done && <p className={base.win} role="status"><strong>Đạt yêu cầu.</strong> Đủ thiết bị, không còn lỗi, và mất một nhánh điện hay một switch thì mọi máy hai nguồn vẫn chạy.</p>}

      <div className={styles.bench}>
        {/* ----- Cột trái: rack và kho thiết bị ----- */}
        <div className={styles.side}>
          <section className={`panel ${base.box}`}>
            <h2>1. Chuẩn bị rack</h2>
            {([['level', 'Cân bằng, hạ chân chỉnh'], ['anchor', 'Gắn chân chống lật hoặc bắt sàn'], ['earth', 'Nối đất rack']] as const).map(([k, t]) => (
              <label key={k} className={base.check}><input type="checkbox" checked={s.prep[k]} onChange={(e) => set({ ...s, prep: { ...s.prep, [k]: e.target.checked } })} />{t}</label>
            ))}
            <label className={base.field}>Chiều sâu rack
              <select value={s.depth} onChange={(e) => set({ ...s, depth: Number(e.target.value) as RackState['depth'] })}><option value={1070}>1070 mm</option><option value={1200}>1200 mm</option></select>
            </label>
            <label className={base.field}>Cặp PDU A và B
              <select value={s.pdu} onChange={(e) => {
                const t = e.target.value as PduType;
                // Nhóm ổ cắm không còn tồn tại trên PDU mới thì cáp đó rời ra
                set({ ...s, pdu: t, items: s.items.map((p) => ({ ...p, pwr: p.pwr.map((o) => (o && o.bank < PDUS[t].banks.length ? o : null)) })) });
              }}>{Object.values(PDUS).map((p) => <option key={p.id} value={p.id}>{p.name}, {nf(pduWatts(p.id) / 1000)} kW</option>)}</select>
            </label>
            {mid === 'free' && (
              <label className={base.field}>Làm mát cho rack
                <select value={s.coolKw} onChange={(e) => set({ ...s, coolKw: Number(e.target.value) })}>{[5, 8, 10, 15, 25].map((k) => <option key={k} value={k}>{k} kW</option>)}</select>
              </label>
            )}
          </section>

          <section className={`panel ${base.box}`}>
            <h2>2. Kho thiết bị</h2>
            <p className={base.soft}>Kéo vào rack, hoặc bấm chọn rồi bấm vào U.</p>
            <ul className={styles.stock}>
              {GEAR.map((g) => (
                <li key={g.id}>
                  <button
                    type="button" draggable aria-pressed={held?.gear === g.id && !held.uid} className={styles.gear}
                    onClick={() => setHeld(held?.gear === g.id && !held.uid ? null : { gear: g.id })}
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', g.id); e.dataTransfer.effectAllowed = 'copy'; setHeld({ gear: g.id }); }}
                    onDragEnd={() => { setHeld(null); setHoverU(null); }}
                  >
                    <strong>{g.name}</strong>
                    <span>{g.u}U, {g.kg} kg{g.watts > 0 && `, ${g.watts} W`}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* ----- Giữa: rack ----- */}
        <div className={styles.center}>
          <div className={styles.toolbar}>
            <div className={base.pills} role="group" aria-label="Mặt rack">
              <button type="button" className={base.pill} aria-pressed={view === 'front'} onClick={() => setView('front')}>Mặt trước (lối lạnh)</button>
              <button type="button" className={base.pill} aria-pressed={view === 'rear'} onClick={() => setView('rear')}>Mặt sau (lối nóng)</button>
            </div>
          </div>
          <div className={styles.handSlot}>{held && heldGear ? (
            <HeldBar key={`${held.gear}-${held.uid ?? ''}`} gear={heldGear} first={firstFit(held.gear)} moving={!!held.uid} ok={fits} onPlace={drop} onCancel={() => { setHeld(null); setHoverU(null); }} />
          ) : <p className={base.soft}>Chọn một thiết bị ở kho để cầm lên, hoặc bấm vào máy đã có trong rack.</p>}</div>
          <div className={styles.rackScroll}>
            <div className={styles.rack} data-view={view} style={{ width: RACK_W + 68 }}>
              <div className={styles.rackTop} aria-hidden="true">{view === 'rear' ? <><span>PDU A</span><span>PDU B</span></> : <span>Rack {s.depth} mm</span>}</div>
              <div
                className={styles.field} data-held={!!held} style={{ height: RACK_U * UH }}
                onMouseMove={(e) => { if (held) setHoverU(uAt(e, e.currentTarget)); }}
                onMouseLeave={() => setHoverU(null)}
                onClick={(e) => { if (held) drop(uAt(e, e.currentTarget)); else setSel(null); }}
                onDragOver={(e) => { if (!held) return; e.preventDefault(); setHoverU(uAt(e, e.currentTarget)); }}
                onDrop={(e) => { e.preventDefault(); drop(uAt(e, e.currentTarget)); setHeld(null); }}
              >
                {Array.from({ length: RACK_U }, (_, i) => RACK_U - i).map((u) => (
                  <div key={u} className={styles.slot} style={{ top: yOf(u, 1), height: UH }} data-blank={s.blanks.includes(u)}>
                    <span className={styles.uNum}>{u}</span><i /><span className={styles.uNum}>{u}</span>
                  </div>
                ))}
                {s.items.map((p) => {
                  const g = GEAR_BY_ID[p.gear];
                  const state = !on || g.psu === 0 ? 'idle' : sim.online.has(p.uid) ? 'on' : sim.powered.has(p.uid) && p.uid !== f.sw ? 'net' : 'off';
                  const bad = issues.some((i) => i.level === 'err' && i.uids.includes(p.uid));
                  return (
                    <button
                      key={p.uid} type="button" draggable className={styles.item} data-sel={sel === p.uid} data-bad={bad}
                      style={{ top: yOf(p.u, g.u), height: UH * g.u, pointerEvents: held && held.uid !== p.uid ? 'none' : undefined }}
                      aria-label={`${itemLabel(s, p.uid)}${state === 'on' ? ', đang chạy' : state === 'net' ? ', có điện nhưng mất mạng' : state === 'off' ? ', tắt' : ''}`}
                      aria-pressed={sel === p.uid}
                      onClick={(e) => { if (held) return; e.stopPropagation(); setSel(sel === p.uid ? null : p.uid); }}
                      onKeyDown={(e) => onItemKey(e, p)}
                      onDragStart={(e) => { e.dataTransfer.setData('text/plain', p.uid); setHeld({ gear: p.gear, uid: p.uid }); setSel(p.uid); }}
                      onDragEnd={() => { setHeld(null); setHoverU(null); }}
                    >
                      <GearFace gear={g} rear={view === 'rear' ? !p.rev : p.rev} state={state} />
                    </button>
                  );
                })}
                {held && heldGear && hoverU !== null && (
                  <div className={styles.ghost} data-ok={fits(hoverU)} style={{ top: yOf(hoverU, heldGear.u), height: UH * heldGear.u }}>
                    {fits(hoverU) ? `U${hoverU}${heldGear.u > 1 ? `-U${hoverU + heldGear.u - 1}` : ''}` : 'Vướng thiết bị khác'}
                  </div>
                )}
                {view === 'rear' && <RackCables s={s} sel={sel} sim={on ? sim : null} />}
              </div>
            </div>
          </div>
          <div className={base.row}>
            <button type="button" className="btn btn-ghost" disabled={emptyUnits(s).length === 0} onClick={() => set(fillBlanks(s))}>Lắp tấm che vào U trống</button>
            <button type="button" className="btn btn-ghost" disabled={s.items.length === 0} onClick={() => { set(autoCableAll(s)); setView('rear'); }}>Đấu cả rack theo chuẩn A/B</button>
            <button type="button" className="btn btn-ghost" disabled={!s.items.some((p) => !p.labeled)} onClick={() => set({ ...s, items: s.items.map((p) => ({ ...p, labeled: true })) })}>Dán nhãn mọi cáp</button>
          </div>
        </div>

        {/* ----- Cột phải: thiết bị đang chọn, đồng hồ, lỗi ----- */}
        <div className={styles.side}>
          {selected
            ? <ItemPanel s={s} p={selected} leafs={leafs} set={set} onMove={() => setHeld({ gear: selected.gear, uid: selected.uid })} onRemove={() => { set(remove(s, selected.uid)); setSel(null); }} />
            : <section className={`panel ${base.box}`}><h2>3. Đấu nối từng máy</h2><p className={base.soft}>Bấm vào một thiết bị trong rack để xem chi tiết, dời chỗ, cắm điện và mạng.</p></section>}

          <section className={`panel ${base.box}`}>
            <h2>Số đo</h2>
            <Meter label="Chỗ" value={usedU(s)} max={RACK_U} unit="U" />
            <Meter label="Tải trọng" value={totalKg(s)} max={s.maxKg} unit="kg" />
            <Meter label="Nhiệt" value={totalWatts(s) / 1000} max={s.coolKw} unit="kW" digits={1} />
            <Meter label="Điện, khi chỉ còn một nhánh" value={totalWatts(s) / 1000} max={pduWatts(s.pdu) / 1000} unit="kW" digits={1} mark={PLAN} />
            {s.items.length > 0 && <p className={base.soft}>Trọng tâm thiết bị ở khoảng U{Math.round(gravityU(s))}. Vạch trên thanh điện là mức 80%.</p>}
          </section>

          <section className={`panel ${base.box}`}>
            <h2>4. Kiểm tra</h2>
            {s.items.length === 0 ? <p className={base.soft}>Rack đang trống. Lắp thiết bị đầu tiên để bắt đầu.</p> : <IssueList issues={issues} onPick={(i) => i.uids[0] && setSel(String(i.uids[0]))} okText="Không còn lỗi nào. Đóng điện và thử sự cố." />}
          </section>
        </div>
      </div>

      <section className={`panel ${base.box}`} aria-labelledby="pw-h">
        <h2 id="pw-h">5. Đóng điện và thử sự cố</h2>
        {blockers.length > 0 && !on
          ? <p>Chưa được đóng điện: {blockers.map((b) => b.title.toLowerCase()).join('; ')}.</p>
          : (
            <div className={base.row}>
              <button type="button" className="btn" disabled={s.items.length === 0} onClick={() => { setOn(!on); setFault('none'); }}>{on ? 'Cắt điện' : 'Đóng điện'}</button>
              {on && (
                <div className={base.pills} role="group" aria-label="Gây sự cố">
                  <button type="button" className={base.pill} aria-pressed={fault === 'none'} onClick={() => setFault('none')}>Bình thường</button>
                  <button type="button" className={base.pill} aria-pressed={fault === 'a'} onClick={() => setFault('a')}>Mất nhánh A</button>
                  <button type="button" className={base.pill} aria-pressed={fault === 'b'} onClick={() => setFault('b')}>Mất nhánh B</button>
                  {leafs.map((l) => <button key={l.uid} type="button" className={base.pill} aria-pressed={fault === `sw:${l.uid}`} onClick={() => setFault(`sw:${l.uid}`)}>Hỏng switch U{l.u}</button>)}
                </div>
              )}
            </div>
          )}
        {on && <PowerReport s={s} sim={sim} f={f} />}
        <div className={styles.pdus}>
          {(['A', 'B'] as const).map((side) => <PduPanel key={side} s={s} side={side} sim={sim} off={side === 'A' ? !!f.a : !!f.b} live={on} />)}
        </div>
        <p className={base.soft}>Giả định: 230 V, hệ số công suất bằng 1, các nguồn của một máy chia đều tải, cầu dao nhảy ngay khi quá định mức (thật thì chịu được quá tải nhẹ một lúc). Cân nặng, chiều sâu, công suất là số tiêu biểu để luyện, không phải của model cụ thể. {pdu.phases === 3 ? 'Nhóm ổ cắm ghi kèm pha L1, L2, L3.' : ''}</p>
      </section>

      <p className={base.row}>
        <Link to="/hoc/m5-rackmount" className="btn btn-ghost">Đọc bài: lắp thiết bị vào rack</Link>
        <Link to="/hoc/m5-rackpower" className="btn btn-ghost">Đọc bài: điện, cáp, nghiệm thu rack</Link>
      </p>
    </main>
  );
}

function HeldBar({ gear, first, moving, ok, onPlace, onCancel }: { gear: Gear; first: number; moving: boolean; ok: (u: number) => boolean; onPlace: (u: number) => void; onCancel: () => void }) {
  const [u, setU] = useState(first);
  return (
    <form className={styles.held} onSubmit={(e) => { e.preventDefault(); onPlace(u); }}>
      <span>{moving ? 'Đang dời' : 'Đang cầm'} <strong>{gear.name}</strong>. Bấm vào rack, hoặc nhập U thấp nhất:</span>
      <input type="number" min={1} max={RACK_U - gear.u + 1} value={u} onChange={(e) => setU(Number(e.target.value))} aria-label="U thấp nhất" />
      <button type="submit" className="btn" disabled={!ok(u)}>Lắp vào U{u}</button>
      <button type="button" className="btn btn-ghost" onClick={onCancel}>Bỏ xuống</button>
    </form>
  );
}

const enc = (o: Outlet | null) => (o ? `${o.pdu}${o.bank}` : '');

function ItemPanel({ s, p, leafs, set, onMove, onRemove }: { s: RackState; p: Placed; leafs: Placed[]; set: (s: RackState) => void; onMove: () => void; onRemove: () => void }) {
  const g = GEAR_BY_ID[p.gear];
  const pdu = PDUS[s.pdu];
  const up = (over: Partial<Placed>) => set(patchItem(s, p.uid, { labeled: false, ...over }));
  const oobs = s.items.filter((x) => GEAR_BY_ID[x.gear].kind === 'oob');
  return (
    <section className={`panel ${base.box}`} aria-live="polite">
      <h2>{g.name}</h2>
      <p className={base.soft}>{g.note}</p>
      <dl className={styles.facts}>
        <div><dt>Vị trí</dt><dd>{g.u === 1 ? `U${p.u}` : `U${p.u}-U${p.u + g.u - 1}`}</dd></div>
        <div><dt>Nặng</dt><dd>{g.kg} kg</dd></div>
        <div><dt>Sâu</dt><dd>{g.depth} mm</dd></div>
        {g.psu > 0 && <div><dt>Điện</dt><dd>{g.watts} W</dd></div>}
      </dl>
      <div className={base.row}>
        <button type="button" className="btn btn-ghost" onClick={onMove}>Dời chỗ</button>
        {g.air !== 'none' && <button type="button" className="btn btn-ghost" onClick={() => set(patchItem(s, p.uid, { rev: !p.rev }))}>Quay đầu</button>}
        <button type="button" className="btn btn-ghost" onClick={onRemove}>Tháo ra</button>
      </div>
      {g.psu > 0 && (
        <fieldset className={styles.wires}>
          <legend>Điện (phích {g.plug}, cắm vào ổ {g.plug === 'C14' ? 'C13' : 'C19'})</legend>
          {p.pwr.map((o, i) => (
            <label key={i} className={base.field}>Nguồn {i + 1}
              <select value={enc(o)} onChange={(e) => { const v = e.target.value; up({ pwr: p.pwr.map((x, j) => (j === i ? (v ? { pdu: v[0] as Side, bank: Number(v.slice(1)) } : null) : x)) }); }}>
                <option value="">Chưa cắm</option>
                {(['A', 'B'] as const).map((side) => (
                  <optgroup key={side} label={`PDU ${side}`}>
                    {pdu.banks.map((b, k) => <option key={k} value={`${side}${k}`}>PDU {side}, nhóm {k + 1}{pdu.phases > 1 ? ` (L${b.phase + 1})` : ''}, còn {outletCap(b, g.plug) - outletsUsed(s, side, k, g.plug)} ổ</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
      )}
      {(g.nic > 0 || g.mgmt) && (
        <fieldset className={styles.wires}>
          <legend>Mạng</legend>
          {p.net.map((n, i) => {
            const t = leafs.find((x) => x.uid === n);
            return (
              <label key={i} className={base.field}>Cổng dữ liệu {i + 1}
                <select value={n ?? ''} onChange={(e) => up({ net: p.net.map((x, j) => (j === i ? e.target.value || null : x)) })}>
                  <option value="">Chưa đấu</option>
                  {leafs.map((l) => <option key={l.uid} value={l.uid}>Switch ToR U{l.u}, {portsUsed(s, l.uid)} cổng đã dùng</option>)}
                </select>
                {t && <small>Dây nhảy khoảng {nf(patchLength(p, t), 1)} m</small>}
              </label>
            );
          })}
          {g.mgmt && (
            <label className={base.field}>Cổng quản lý
              <select value={p.mgmt ?? ''} onChange={(e) => up({ mgmt: e.target.value || null })}>
                <option value="">Chưa đấu</option>
                {oobs.map((l) => <option key={l.uid} value={l.uid}>Switch quản lý U{l.u}</option>)}
              </select>
            </label>
          )}
        </fieldset>
      )}
      {g.psu > 0 && (
        <div className={base.row}>
          <button type="button" className="btn btn-ghost" onClick={() => set(autoCable(s, p.uid))}>Đấu theo chuẩn A/B</button>
          <label className={base.check}><input type="checkbox" checked={p.labeled} onChange={(e) => set(patchItem(s, p.uid, { labeled: e.target.checked }))} />Đã dán nhãn cáp</label>
        </div>
      )}
    </section>
  );
}

function PowerReport({ s, sim, f }: { s: RackState; sim: SimResult; f: Fault }) {
  const all = s.items.filter((p) => GEAR_BY_ID[p.gear].psu > 0 && p.uid !== f.sw);
  const off = all.filter((p) => !sim.powered.has(p.uid));
  const noNet = all.filter((p) => sim.powered.has(p.uid) && !sim.online.has(p.uid));
  const lost = survivors(s, f).lost.length;
  const list = (ps: Placed[]) => ps.map((p) => itemLabel(s, p.uid)).join(', ');
  return (
    <div className={styles.report} data-ok={off.length + noNet.length === 0} role="status">
      <strong>{off.length + noNet.length === 0 ? `Cả ${all.length} thiết bị đều hoạt động.` : `${off.length + noNet.length} trên ${all.length} thiết bị ngừng phục vụ.`}</strong>
      {off.length > 0 && <p>Mất điện: {list(off)}.</p>}
      {noNet.length > 0 && <p>Có điện nhưng mất mạng: {list(noNet)}.</p>}
      {sim.cascade.length > 0 && <p>Cầu dao nhảy dây chuyền: {sim.cascade.join('. ')}.</p>}
      {off.length + noNet.length > 0 && lost === 0 && <p>Chỉ thiết bị một nguồn bị ảnh hưởng, đúng như dự tính.</p>}
    </div>
  );
}

function PduPanel({ s, side, sim, off, live }: { s: RackState; side: Side; sim: SimResult; off: boolean; live: boolean }) {
  const pdu = PDUS[s.pdu];
  return (
    <div className={styles.pdu} data-off={off}>
      <h3>PDU {side}{off && ': mất điện'}{!live && ' (dự tính)'}</h3>
      {pdu.banks.map((b, i) => {
        const x = sim.banks[side][i];
        return <Meter key={i} label={`Nhóm ${i + 1}${pdu.phases > 1 ? `, pha L${b.phase + 1}` : ''}${x.tripped ? ': đã nhảy' : ''}`} value={x.amps} max={b.amp} unit="A" digits={1} mark={PLAN} bad={x.tripped} />;
      })}
    </div>
  );
}
