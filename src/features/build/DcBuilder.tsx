import { useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { COLS, DC_MISSIONS, DOOR, LEVELS, ROWS, TESTS, calc, canPut, dcDone, emptyDc, gradeDc, inhalesHot, inspectFloor, look, put, racksOf, removeAt, runAll, sampleFloor, sizeOf } from '../../lib/dcBuilder.ts';
import type { Containment, DcState, Face, Kind } from '../../lib/dcBuilder.ts';
import { useProgress, useSaved } from '../../lib/progress.ts';
import { IssueList, Meter } from './shared.tsx';
import { useUndo } from './useUndo.ts';
import { Chains } from './DcChains.tsx';
import base from './Build.module.css';
import styles from './DcBuilder.module.css';

type Tool = Kind | 'erase';
const T = 36; // px mỗi ô
const key = (id: string) => `dc:${id}`;
const nf = (n: number, d = 2) => n.toFixed(d).replace('.', ',');

export function DcBuilder() {
  const [mid, setMid] = useState('small');
  return <Site key={mid} mid={mid} onMission={setMid} />;
}

function Site({ mid, onMission }: { mid: string; onMission: (id: string) => void }) {
  const m = DC_MISSIONS.find((x) => x.id === mid) ?? DC_MISSIONS[0];
  const start = () => emptyDc({ rackKw: m.rackKw || 5 });
  const [saved, setSaved] = useSaved<DcState>(key(mid), start);
  const { state: s, set, undo, canUndo } = useUndo(saved, setSaved);
  const saves = useProgress((st) => st.saves);
  const [hit, setHit] = useState<string | null>(null);
  const [marked, setMarked] = useState<number[]>([]);

  const k = calc(s);
  const tests = runAll(s);
  const g = gradeDc(s);
  const issues = inspectFloor(s);
  const done = dcDone(s, m);
  const fail = hit ? tests.find((t) => t.id === hit) ?? null : null;

  const power = (p: Partial<DcState['power']>) => set({ ...s, power: { ...s.power, ...p } });
  const cool = (p: Partial<DcState['cool']>) => set({ ...s, cool: { ...s.cool, ...p } });
  const net = (p: Partial<DcState['net']>) => set({ ...s, net: { ...s.net, ...p } });
  const safe = (p: Partial<DcState['safe']>) => set({ ...s, safe: { ...s.safe, ...p } });

  return (
    <main className={base.page}>
      <nav className={base.crumbs} aria-label="Vị trí"><Link to="/thuc-hanh">Thực hành</Link><span aria-hidden="true">/</span><span>Xây data center</span></nav>
      <header className={base.head}>
        <h1>Xây data center</h1>
        <p className={base.lede}>Xếp phòng máy, chọn chuỗi điện, lạnh và mạng, rồi lần lượt phá từng thứ để xem khách có bị ngừng dịch vụ không.</p>
      </header>

      <div className={base.pills} role="group" aria-label="Chọn đề bài">
        {DC_MISSIONS.map((x) => { const st = saves[key(x.id)]?.data as DcState | undefined; return <button key={x.id} type="button" className={base.pill} aria-pressed={x.id === mid} onClick={() => onMission(x.id)}>{x.title}{st && dcDone(st, x) && <span className={base.okMark}> đạt</span>}</button>; })}
      </div>

      <section className={`panel ${base.brief}`}>
        <div>
          <h2>{m.title}</h2>
          <p>{m.brief}</p>
        </div>
        {m.racks > 0 && (
          <ul className={base.needs}>
            <li data-ok={k.racks >= m.racks}><strong>{k.racks}/{m.racks}</strong> rack</li>
            <li data-ok={s.rackKw >= m.rackKw}><strong>{s.rackKw}/{m.rackKw}</strong> kW mỗi rack</li>
            <li data-ok={g.level >= m.level}><strong>{g.level}/{m.level}</strong> mức dự phòng</li>
            {m.maxCost && <li data-ok={k.cost <= m.maxCost}><strong>{k.cost}</strong> trên tối đa {m.maxCost} điểm chi phí</li>}
            {m.maxPue && <li data-ok={k.pue > 0 && k.pue <= m.maxPue}><strong>{nf(k.pue)}</strong> trên tối đa {nf(m.maxPue)} PUE</li>}
          </ul>
        )}
        <div className={base.row}>
          <button type="button" className="btn btn-ghost" onClick={undo} disabled={!canUndo}>Hoàn tác</button>
          <button type="button" className="btn btn-ghost" onClick={() => { if (window.confirm('Xóa bản đang dựng và làm lại từ đầu?')) { set(start()); setHit(null); } }}>Làm lại</button>
        </div>
      </section>
      {done && <p className={base.win} role="status"><strong>Đạt yêu cầu.</strong> Thử đề tiếp theo, hoặc bỏ bớt thiết bị xem chỗ nào gãy trước.</p>}

      <div className={styles.top}>
        <Floor s={s} set={set} marked={marked} clearMarks={() => setMarked([])} />
        <div className={styles.col}>
          <section className={`panel ${base.box}`}>
            <h2>Mức đạt được</h2>
            <p className={styles.grade}>{LEVELS[g.level]}</p>
            <div className={styles.ladder} aria-hidden="true">{LEVELS.slice(1).map((l, i) => <i key={l} data-on={g.level > i} />)}</div>
            {g.next.length > 0 && <div><p className={base.soft}>Để lên mức sau, cần xử lý:</p><ul className={styles.next}>{g.next.slice(0, 6).map((n) => <li key={n}>{n}</li>)}</ul></div>}
            <p className={base.soft}>Thang này mượn ý tưởng dự phòng của các cấp Tier nhưng không phải đánh giá Tier. Chỉ Uptime Institute cấp chứng nhận Tier.</p>
          </section>
          <section className={`panel ${base.box}`}>
            <h2>Số đo</h2>
            <dl className={styles.nums}>
              <div><dt>Tải IT</dt><dd>{Math.round(k.itKw)} kW</dd></div><div><dt>Toàn cơ sở</dt><dd>{Math.round(k.totalKw)} kW</dd></div>
              <div><dt>PUE ước tính</dt><dd>{k.itKw ? nf(k.pue) : 'chưa có'}</dd></div><div><dt>Điểm chi phí</dt><dd>{k.cost}</dd></div>
            </dl>
            <Meter label={s.power.paths === 2 ? 'UPS, khi chỉ còn một đường' : 'UPS'} value={k.itKw} max={k.upsPerPath} unit="kW" />
            <Meter label="Máy phát" value={k.genNeed} max={k.genHave} unit="kW" />
            <Meter label="Chiller và bơm" value={k.chillNeed} max={k.chillHave} unit="kW" />
            <Meter label="CRAH trong phòng" value={k.crahNeed} max={k.crahHave} unit="kW" />
          </section>
          <section className={`panel ${base.box}`}>
            <h2>Kiểm tra mặt bằng</h2>
            {k.racks === 0 ? <p className={base.soft}>Chưa có rack. Chọn công cụ Rack rồi bấm hoặc kéo ngang trên mặt bằng.</p> : <IssueList issues={issues} onPick={(i) => setMarked(i.uids)} okText="Mặt bằng đạt: lối nóng lạnh tách nhau, đủ chỗ thao tác và vận chuyển." />}
          </section>
        </div>
      </div>

      <div className={styles.systems}>
        <section className={`panel ${base.box} ${styles.power}`}>
          <h2>Điện</h2>
          <Pick label="Nguồn lưới" v={s.power.utility} opts={[1, 2]} set={(v) => power({ utility: v })} unit="lộ" />
          <Pick label="Máy phát" v={s.power.gens} opts={[0, 1, 2, 3, 4]} set={(v) => power({ gens: v })} unit="máy" />
          <Pick label="Cỡ mỗi máy phát" v={s.power.genKw} opts={[50, 100, 150, 250, 400]} set={(v) => power({ genKw: v })} unit="kW" />
          <Pick label="Dầu dự trữ" v={s.power.fuelH} opts={[8, 12, 24, 48]} set={(v) => power({ fuelH: v })} unit="giờ" />
          <Pick label="Đường điện tới rack" v={s.power.paths} opts={[1, 2]} set={(v) => power({ paths: v as 1 | 2 })} unit="đường" />
          <Pick label="Mô-đun UPS mỗi đường" v={s.power.mods} opts={[1, 2, 3, 4]} set={(v) => power({ mods: v })} unit="mô-đun" />
          <Pick label="Cỡ mỗi mô-đun" v={s.power.modKw} opts={[25, 50, 100, 150]} set={(v) => power({ modKw: v })} unit="kW" />
          <Pick label="Ắc quy giữ được" v={s.power.batteryMin} opts={[0, 5, 10, 15]} set={(v) => power({ batteryMin: v })} unit="phút" />
          <p className={base.soft}>Thêm lộ lưới thứ hai giảm số lần phải chạy máy phát nhưng không nâng mức ở đây: lưới nằm ngoài tầm kiểm soát của bạn, nguồn đáng tin là máy phát tại chỗ.</p>
        </section>
        <section className={`panel ${base.box} ${styles.cooling}`}>
          <h2>Lạnh</h2>
          <Pick label="Chiller" v={s.cool.chillers} opts={[1, 2, 3, 4]} set={(v) => cool({ chillers: v })} unit="máy" />
          <Pick label="Cỡ mỗi chiller" v={s.cool.chillerKw} opts={[50, 80, 110, 150, 250]} set={(v) => cool({ chillerKw: v })} unit="kW" />
          <Pick label="Bơm nước lạnh" v={s.cool.pumps} opts={[1, 2, 3, 4]} set={(v) => cool({ pumps: v })} unit="bơm" />
          <Pick label="Tuyến ống" v={s.cool.loops} opts={[1, 2]} set={(v) => cool({ loops: v as 1 | 2 })} unit="tuyến" />
          <Pick label="Cỡ mỗi CRAH" v={s.cool.crahKw} opts={[30, 40, 60, 80]} set={(v) => cool({ crahKw: v })} unit="kW" />
          <Check label="Bể nước lạnh đệm (làm mát liên tục)" v={s.cool.buffer} set={(v) => cool({ buffer: v })} />
          <label className={base.field}>Che kín lối
            <select value={s.contain} onChange={(e) => set({ ...s, contain: e.target.value as Containment })}><option value="none">Chưa che</option><option value="cold">Che lối lạnh</option><option value="hot">Che lối nóng</option></select>
          </label>
          <label className={base.field}>Mật độ mỗi rack
            <select value={s.rackKw} onChange={(e) => set({ ...s, rackKw: Number(e.target.value) })}>{[2, 4, 5, 8, 12, 15].map((x) => <option key={x} value={x}>{x} kW</option>)}</select>
          </label>
        </section>
        <section className={`panel ${base.box} ${styles.network}`}>
          <h2>Mạng và an toàn</h2>
          <Pick label="Nhà mạng" v={s.net.carriers} opts={[1, 2, 3]} set={(v) => net({ carriers: v })} unit="nhà mạng" />
          <Pick label="Lối cáp vào tòa nhà" v={s.net.entries} opts={[1, 2]} set={(v) => net({ entries: v })} unit="lối" />
          <Pick label="Switch spine" v={s.net.spines} opts={[1, 2, 3, 4]} set={(v) => net({ spines: v })} unit="switch" />
          <Check label="Hai switch ToR mỗi rack" v={s.net.dualTor} set={(v) => net({ dualTor: v })} />
          <h3>An toàn và giám sát</h3>
          <Check label="Phát hiện khói sớm (hút mẫu khí)" v={s.safe.vesda} set={(v) => safe({ vesda: v })} />
          <Check label="Chữa cháy khí sạch" v={s.safe.gas} set={(v) => safe({ gas: v })} />
          <Check label="Cảm biến rò nước" v={s.safe.leak} set={(v) => safe({ leak: v })} />
          <Check label="Kiểm soát ra vào" v={s.safe.access} set={(v) => safe({ access: v })} />
          <Check label="Camera" v={s.safe.cctv} set={(v) => safe({ cctv: v })} />
          <Check label="Giám sát BMS và DCIM" v={s.safe.bms} set={(v) => safe({ bms: v })} />
          <Check label="Ngăn cháy giữa hai đường A và B" v={s.safe.compart} set={(v) => safe({ compart: v })} />
        </section>
      </div>

      <section className={`panel ${base.box}`} aria-labelledby="test-h">
        <h2 id="test-h">Phá thử</h2>
        <p className={base.soft}>Bấm một sự cố để thấy nó gãy ở đâu trong chuỗi.</p>
        <Chains s={s} fail={k.racks === 0 ? null : fail} />
        {k.racks === 0 ? <p>Đặt ít nhất một rack để bắt đầu phá thử.</p> : <div className={styles.tests}>
          {tests.map((t) => (
            <button key={t.id} type="button" className={styles.test} data-ok={t.pass} aria-pressed={hit === t.id} onClick={() => setHit(hit === t.id ? null : t.id)}>
              <span><strong>{t.name}</strong><em>{t.pass ? 'Vẫn chạy' : 'Gián đoạn'}</em></span>
              <small>{t.text}</small>
            </button>
          ))}
        </div>}
        <p className={base.soft}>{tests.filter((t) => t.pass).length}/{TESTS.length} phép thử vẫn chạy. Giả định: điện cho lạnh tính theo tỉ lệ tải IT, tổn hao UPS 6%, phụ trợ 4%, khí đi tắt 5-60% tùy cách che lối. Các số này để so sánh phương án, không dùng thiết kế thật.</p>
      </section>
      <p className={base.row}><Link to="/hoc/m0-layout" className="btn btn-ghost">Đọc bài: bố trí phòng máy</Link><Link to="/thuc-hanh/lap-rack" className="btn btn-ghost">Sang xưởng dựng tủ rack</Link></p>
    </main>
  );
}

function Pick({ label, v, opts, set, unit }: { label: string; v: number; opts: number[]; set: (v: number) => void; unit: string }) {
  return <label className={styles.pick}><span>{label}</span><select value={v} onChange={(e) => set(Number(e.target.value))}>{opts.map((o) => <option key={o} value={o}>{o} {unit}</option>)}</select></label>;
}
function Check({ label, v, set }: { label: string; v: boolean; set: (v: boolean) => void }) {
  return <label className={base.check}><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} />{label}</label>;
}

/* ---------- Mặt bằng ---------- */
const NAMES: Record<Tool, string> = { rack: 'Rack', crah: 'CRAH', rpp: 'RPP', erase: 'Xóa' };

function Floor({ s, set, marked, clearMarks }: { s: DcState; set: (s: DcState) => void; marked: number[]; clearMarks: () => void }) {
  const [tool, setTool] = useState<Tool>('rack');
  const [face, setFace] = useState<Face>('s');
  const [cur, setCur] = useState<{ c: number; r: number } | null>(null);
  const [paint, setPaint] = useState<number | null>(null);
  const hot = new Set(inhalesHot(s).map((i) => i.uid));

  const act = (c: number, r: number) => { clearMarks(); set(tool === 'erase' ? removeAt(s, c, r) : put(s, tool, c, r, face)); };
  const cellOf = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return { c: Math.min(COLS - 1, Math.max(0, Math.floor(((e.clientX - b.left) / b.width) * COLS))), r: Math.min(ROWS - 1, Math.max(0, Math.floor(((e.clientY - b.top) / b.height) * ROWS))) };
  };
  const onKey = (e: KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const at = cur ?? { c: 2, r: 2 };
    if (d[e.key]) { e.preventDefault(); setCur({ c: Math.max(0, Math.min(COLS - 1, at.c + d[e.key][0])), r: Math.max(0, Math.min(ROWS - 1, at.r + d[e.key][1])) }); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(at.c, at.r); }
    else if (e.key.toLowerCase() === 'r') setFace(face === 'n' ? 's' : 'n');
    else if (e.key === 'Delete') set(removeAt(s, at.c, at.r));
  };

  // Lối lạnh trước mặt rack, lối nóng sau lưng: tô tối đa hai ô
  const zones: { c: number; r: number; hot: boolean }[] = [];
  for (const it of racksOf(s)) for (const side of ['front', 'rear'] as const) {
    const up = (it.face === 'n') === (side === 'front');
    const gap = Math.min(2, look(s, it, side).gap);
    for (let i = 0; i < gap; i++) zones.push({ c: it.c, r: up ? it.r - 1 - i : it.r + 2 + i, hot: side === 'rear' });
  }
  const size = tool !== 'erase' ? sizeOf(tool, face) : { w: 1, h: 1 };
  const okHere = cur && (tool === 'erase' || canPut(s, tool, cur.c, cur.r, face));

  return (
    <section className={`panel ${base.box} ${styles.floorBox}`}>
      <div className={styles.tools}>
        <div className={base.pills} role="group" aria-label="Công cụ">
          {(Object.keys(NAMES) as Tool[]).map((t) => <button key={t} type="button" className={base.pill} aria-pressed={tool === t} onClick={() => setTool(t)}>{NAMES[t]}</button>)}
        </div>
        <button type="button" className="btn btn-ghost" disabled={tool === 'erase'} onClick={() => setFace(face === 'n' ? 's' : 'n')}>{tool === 'rack' ? `Mặt trước quay ${face === 's' ? 'xuống' : 'lên'}` : `Đặt ${face === 's' ? 'dọc' : 'ngang'}`}</button>
      </div>
      <svg
        className={styles.floor} viewBox={`0 0 ${COLS * T} ${ROWS * T}`} tabIndex={0} role="application"
        aria-label={`Mặt bằng phòng máy, ${racksOf(s).length} rack. Dùng phím mũi tên để chọn ô, Enter để đặt, R để xoay, Delete để xóa.${cur ? ` Đang ở cột ${cur.c + 1}, hàng ${cur.r + 1}.` : ''}`}
        onKeyDown={onKey}
        onPointerDown={(e) => { const p = cellOf(e); e.currentTarget.setPointerCapture(e.pointerId); setCur(p); setPaint(p.r); act(p.c, p.r); }}
        onPointerMove={(e) => {
          const p = cellOf(e);
          if (cur && p.c === cur.c && p.r === cur.r) return;
          setCur(p);
          if (paint === null) return;
          // Kéo ngang để rải một dãy rack; công cụ xóa thì kéo đâu xóa đó
          if (tool === 'erase') act(p.c, p.r); else if (tool === 'rack') act(p.c, paint);
        }}
        onPointerUp={() => setPaint(null)} onPointerCancel={() => setPaint(null)} onPointerLeave={() => { if (paint === null) setCur(null); }}
      >
        <rect width={COLS * T} height={ROWS * T} className={styles.slab} />
        {zones.map((z, i) => <rect key={i} x={z.c * T} y={z.r * T} width={T} height={T} className={z.hot ? styles.hot : styles.cold} />)}
        {Array.from({ length: COLS - 1 }, (_, i) => <path key={`c${i}`} d={`M${(i + 1) * T} 0V${ROWS * T}`} className={styles.grid} />)}
        {Array.from({ length: ROWS - 1 }, (_, i) => <path key={`r${i}`} d={`M0 ${(i + 1) * T}H${COLS * T}`} className={styles.grid} />)}
        <rect x={DOOR.c * T} y={(ROWS - 2) * T} width={DOOR.w * T} height={2 * T} className={styles.door} />
        <text x={DOOR.w * T / 2} y={(ROWS - 1) * T + 5} textAnchor="middle" className={styles.doorText}>Cửa</text>
        {s.items.map((it) => {
          const { w, h } = sizeOf(it.kind, it.face);
          const x = it.c * T, y = it.r * T, W = w * T, H = h * T;
          return (
            <g key={it.uid} data-mark={marked.includes(it.uid) || hot.has(it.uid)} className={styles[it.kind]}>
              <rect x={x + 1.5} y={y + 1.5} width={W - 3} height={H - 3} rx="3" />
              {it.kind === 'rack' ? <path d={it.face === 'n' ? `M${x + 4} ${y + 6}h${T - 8}` : `M${x + 4} ${y + H - 6}h${T - 8}`} className={styles.frontEdge} />
                : <text x={x + W / 2} y={y + H / 2 + 4} textAnchor="middle" transform={h > w ? `rotate(-90 ${x + W / 2} ${y + H / 2})` : undefined}>{it.kind === 'crah' ? 'CRAH' : 'RPP'}</text>}
            </g>
          );
        })}
        {cur && <rect x={cur.c * T} y={cur.r * T} width={size.w * T} height={size.h * T} className={styles.cursor} data-ok={!!okHere} />}
      </svg>
      <ul className={styles.legend}>
        <li><i className={styles.kFront} />Mặt trước rack</li><li><i className={styles.kCold} />Lối lạnh</li><li><i className={styles.kHot} />Lối nóng</li><li>Mỗi ô 600 x 600 mm</li>
      </ul>
      <div className={base.row}>
        <button type="button" className="btn btn-ghost" onClick={() => { if (s.items.length === 0 || window.confirm('Thay mặt bằng hiện tại bằng mặt bằng mẫu?')) set(sampleFloor(s, 10, 3)); }}>Xếp mẫu 10 rack</button>
        <button type="button" className="btn btn-ghost" onClick={() => { if (s.items.length === 0 || window.confirm('Thay mặt bằng hiện tại bằng mặt bằng mẫu?')) set(sampleFloor(s, 24, 5)); }}>Xếp mẫu 24 rack</button>
      </div>
    </section>
  );
}
