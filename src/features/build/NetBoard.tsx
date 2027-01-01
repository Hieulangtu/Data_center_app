import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NET_MISSIONS, SAMPLES, missionSolved } from '../../content/net-missions.ts';
import type { Fix, Mission } from '../../content/net-missions.ts';
import { prompt } from '../../lib/cli/engine.ts';
import { shortName } from '../../lib/cli/device.ts';
import { H, KIND_NAME, MAX_NODES, W, addNode, connect, emptyNet, freePorts, moveNode, nameOf, nodeOf, removeNode, setHost, suggestPort, unplug } from '../../lib/net/model.ts';
import type { NetState, NodeKind } from '../../lib/net/model.ts';
import { build, noLearn } from '../../lib/net/sim.ts';
import { ping } from '../../lib/net/trace.ts';
import type { Ping } from '../../lib/net/trace.ts';
import { runOn } from '../../lib/net/exec.ts';
import { useProgress, useSaved } from '../../lib/progress.ts';
import type { Line } from '../practice/Terminal.tsx';
import { NetCanvas } from './NetCanvas.tsx';
import { CablePanel, DevicePanel, TracePanel } from './NetPanels.tsx';
import { useUndo } from './useUndo.ts';
import base from './Build.module.css';
import styles from './NetBoard.module.css';

const FREE = 'tu-do';
const key = (id: string) => `net:${id}`;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function NetBoard() {
  const [id, setId] = useState(NET_MISSIONS[0]!.id);
  const saves = useProgress((s) => s.saves);
  const done = useMemo(() => new Set(NET_MISSIONS.filter((m) => { const d = saves[key(m.id)]?.data as NetState | undefined; return d && missionSolved(d, m); }).map((m) => m.id)), [saves]);
  return (
    <main className={base.page}>
      <nav className={base.crumbs} aria-label="Vị trí"><Link to="/thuc-hanh">Thực hành</Link><span aria-hidden="true">/</span><span>Bàn nối mạng</span></nav>
      <header className={base.head}>
        <h1>Bàn nối mạng</h1>
        <p className={base.lede}>Nối router, switch và máy bằng dây, cấu hình từng thiết bị bằng lệnh, rồi xem một gói tin đi qua từng chặng và mất ở đâu.</p>
      </header>
      <div className={styles.picker}>
        <label>Chọn bài
          <select value={id} onChange={(e) => setId(e.target.value)}>
            {(['Dựng', 'Sự cố'] as const).map((lv) => <optgroup key={lv} label={lv === 'Dựng' ? 'Dựng mạng' : 'Tìm sự cố'}>{NET_MISSIONS.filter((m) => m.level === lv).map((m) => <option key={m.id} value={m.id}>{m.title}{done.has(m.id) ? ' (đã đạt)' : ''}</option>)}</optgroup>)}
            <optgroup label="Tự do"><option value={FREE}>Bàn của tôi</option></optgroup>
          </select>
        </label>
        <span>{done.size}/{NET_MISSIONS.length} bài đã đạt</span>
        {id !== FREE && <button type="button" className="btn btn-ghost" onClick={() => setId(FREE)}>Sang bàn của tôi</button>}
      </div>
      <Board key={id} id={id} m={NET_MISSIONS.find((x) => x.id === id)} />
    </main>
  );
}

function Board({ id, m }: { id: string; m?: Mission }) {
  const start = () => (m ? m.start() : emptyNet());
  const [saved, save] = useSaved<NetState>(key(id), start);
  const { state: s, set, undo, canUndo } = useUndo(saved, save);
  const [learn, setLearn] = useState(noLearn);
  const [sel, setSel] = useState<string | null>(null);
  const [logs, setLogs] = useState<Record<string, Line[]>>({});
  const [trace, setTrace] = useState<Ping | null>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [link, setLink] = useState<{ a?: string; b?: string; ap?: string; bp?: string } | null>(null);
  const [say, setSay] = useState('');
  const net = useMemo(() => build(s, learn), [s, learn]);
  const goals = useMemo(() => (m ? m.goals.map((g) => g.check(net, s)) : []), [m, net, s]);
  const node = sel ? nodeOf(s, sel) : undefined;

  const show = (p: Ping | null) => { setTrace(p); const c = calm(); setAt(p && c ? p.steps.length - 1 : 0); setPlaying(!!p && !c); };
  /** Mọi thay đổi trên bàn: bảng ARP, MAC và dấu vết gói cũ không còn đúng nữa */
  const change = (n: NetState) => { set(n); setLearn(noLearn()); show(null); };

  const add = (kind: NodeKind) => {
    // Tìm chỗ trống trên lưới, từ trên xuống
    const row = kind === 'router' ? 90 : kind === 'switch' ? 240 : 420;
    const spots = [row, 90, 240, 420, 330, 160].flatMap((y) => [480, 300, 660, 130, 830].map((x) => ({ x, y })));
    const p = spots.find((q) => s.nodes.every((n) => Math.hypot(n.x - q.x, n.y - q.y) > 95)) ?? { x: W / 2, y: H / 2 };
    const n = addNode(s, kind, p.x, p.y);
    if (n === s) return setSay(`Bàn chứa tối đa ${MAX_NODES} thiết bị.`);
    change(n); setSel(n.nodes[n.nodes.length - 1]!.id);
  };
  const remove = (x: string) => {
    const n = nodeOf(s, x);
    change(n ? removeNode(s, x) : unplug(s, x));
    setSay(n ? `Đã xóa ${nameOf(n)}. Bấm Hoàn tác nếu lỡ tay.` : 'Đã rút dây.');
    if (sel === x) setSel(null);
    if (link) setLink({});
  };
  const pick = (x: string) => {
    if (!link) { setSel(x); return; }
    const n = nodeOf(s, x)!;
    if (freePorts(s, n).length === 0) return setSay(`${nameOf(n)} không còn cổng trống. Rút bớt dây hoặc chọn thiết bị khác.`);
    setSay('');
    if (!link.a || link.b) return setLink({ a: x });
    if (link.a === x) return setLink({});
    const A = nodeOf(s, link.a)!;
    setLink({ a: link.a, b: x, ap: suggestPort(s, A, n.kind), bp: suggestPort(s, n, A.kind) });
  };
  const run = (x: string, text: string) => {
    const before = nodeOf(s, x)!;
    const r = runOn(s, x, text, learn);
    if (r.state !== s) (r.changed ? set : save)(r.state);
    setLearn(r.learn);
    if (r.ping) show(r.ping); else if (r.changed) show(null);
    setLogs((l) => ({ ...l, [x]: [...(l[x] ?? []), { prompt: before.dev ? prompt(before.dev) : 'C:\\>', text }, ...(r.out ? [{ text: r.out }] : [])].slice(-200) }));
  };
  const load = (n: NetState) => { change(n); setSel(null); setLogs({}); setLink(null); setSay(''); };
  const allDone = goals.length > 0 && goals.every(Boolean);
  const A = link?.a ? nodeOf(s, link.a) : undefined, B = link?.b ? nodeOf(s, link.b) : undefined;

  return (
    <>
      <section className={`panel ${styles.brief}`}>
        {m ? (
          <>
            <div className={styles.task}>
              <h2>{m.title}</h2>
              <p>{m.brief}</p>
              <div className={styles.planBox}><table className={styles.plan}><thead><tr>{m.plan[0]!.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{m.plan.slice(1).map((r) => <tr key={r.join()}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody></table></div>
              {m.lessons.map((l) => <p key={l.id}><Link to={`/hoc/${l.id}`}>Đọc bài: {l.label}</Link></p>)}
            </div>
            <div className={styles.goals}>
              <h3>Cần đạt ({goals.filter(Boolean).length}/{goals.length})</h3>
              <ul>{m.goals.map((g, k) => <li key={g.text} data-ok={goals[k]}><span aria-hidden="true">{goals[k] ? '✓' : '○'}</span><div>{g.text}<span className={styles.sr}>{goals[k] ? ' (đã đạt)' : ' (chưa đạt)'}</span>{!goals[k] && <details><summary>Gợi ý</summary><p>{g.hint}</p></details>}</div></li>)}</ul>
              <details className={styles.solution}><summary>Xem lời giải</summary><ol>{m.fix.map((f, k) => <li key={k}><FixText f={f} s={s} /></li>)}</ol></details>
            </div>
          </>
        ) : (
          <div className={styles.task}>
            <h2>Bàn của tôi</h2>
            <p>Dựng mạng tùy ý, tối đa {MAX_NODES} thiết bị. Muốn bắt đầu nhanh thì mở một sơ đồ đang chạy sẵn rồi phá thử.</p>
            <div className={styles.samples}>{SAMPLES.map((x) => <div key={x.id}><button type="button" className="btn btn-ghost" onClick={() => { if (s.nodes.length === 0 || window.confirm('Thay bàn hiện tại bằng sơ đồ mẫu?')) load(x.make()); }}>{x.title}</button><p className={base.soft}>{x.text}</p></div>)}</div>
          </div>
        )}
      </section>
      {allDone && <p className={base.win} role="status"><strong>Đạt.</strong> Thử rút một dây hoặc tắt một cổng, rồi ping lại để xem gói mất ở đâu.</p>}

      <div className={styles.bench}>
        <div className={styles.left}>
          <section className={`panel ${styles.table}`} aria-label="Bàn">
            <div className={styles.tools}>
              <div className={base.row}>{(Object.keys(KIND_NAME) as NodeKind[]).map((k) => <button key={k} type="button" className="btn btn-ghost" onClick={() => add(k)}>Thêm {k === 'server' ? 'máy chủ' : k === 'pc' ? 'PC' : k}</button>)}</div>
              <div className={base.row}>
                <button type="button" className={`btn ${link ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={!!link} onClick={() => { setLink(link ? null : {}); setSay(''); }}>{link ? 'Xong nối cáp' : 'Nối cáp'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => { undo(); setLearn(noLearn()); show(null); setLink(link ? {} : null); }} disabled={!canUndo}>Hoàn tác</button>
                <button type="button" className="btn btn-ghost" onClick={() => { if (window.confirm(m ? 'Đưa bài về trạng thái ban đầu?' : 'Dọn sạch bàn?')) load(start()); }}>Làm lại</button>
              </div>
            </div>
            {link && (
              <div className={styles.linkBar}>
                {A && B ? (
                  <>
                    <label>{nameOf(A)} <select value={link.ap} onChange={(e) => setLink({ ...link, ap: e.target.value })}>{freePorts(s, A).map((p) => <option key={p} value={p}>{A.host ? 'Card mạng' : shortName(p)}</option>)}</select></label>
                    <label>{nameOf(B)} <select value={link.bp} onChange={(e) => setLink({ ...link, bp: e.target.value })}>{freePorts(s, B).map((p) => <option key={p} value={p}>{B.host ? 'Card mạng' : shortName(p)}</option>)}</select></label>
                    <button type="button" className="btn btn-primary" onClick={() => { change(connect(s, A.id, link.ap!, B.id, link.bp!)); setLink({}); setSay(`Đã nối ${nameOf(A)} với ${nameOf(B)}.`); }}>Nối</button>
                    <button type="button" className="btn btn-ghost" onClick={() => setLink({})}>Bỏ</button>
                  </>
                ) : <span>{A ? `${nameOf(A)}: bấm thiết bị ở đầu kia.` : 'Bấm thiết bị thứ nhất.'}</span>}
              </div>
            )}
            {say && <p className={styles.say} role="status">{say}</p>}
            <NetCanvas s={s} net={net} sel={sel} linkFrom={link?.a ?? null} linking={!!link} trace={trace} at={at} onPick={pick} onCable={(c) => { if (!link) setSel(c); }} onMove={(x, px, py) => set(moveNode(s, x, px, py))} onRemove={remove} />
            <ul className={styles.legend}><li><i data-on="up" />Cổng chạy</li><li><i data-on="block" />STP chặn</li><li><i data-on="down" />Cổng tắt</li><li>Kéo để dời thiết bị, bấm để mở cửa sổ lệnh</li></ul>
          </section>
          <TracePanel net={net} trace={trace} at={at} setAt={setAt} playing={playing} setPlaying={setPlaying} onSend={(from, ip) => { const l = structuredClone(learn); const p = ping(net, from, ip, l); setLearn(l); show(p); }} />
        </div>
        <div className={styles.right}>
          {node ? <DevicePanel node={node} net={net} lines={logs[node.id] ?? []} onRun={(t) => run(node.id, t)} onHost={(h) => change(setHost(s, node.id, h))} onRemove={() => remove(node.id)} />
            : s.cables.some((c) => c.id === sel) ? <CablePanel net={net} id={sel!} onRemove={() => remove(sel!)} />
              : <section className={`panel ${base.box}`}><h2>Chưa chọn thiết bị</h2><p>Bấm một router hoặc switch trên bàn để gõ lệnh, bấm một máy để đặt địa chỉ, bấm một dây để xem đèn hai đầu.</p></section>}
        </div>
      </div>
      <p className={base.soft}>Bàn tính được: VLAN, trunk, DTP, STP theo từng VLAN, PortFast và BPDU guard, ARP và proxy ARP, định tuyến tĩnh, router-on-a-stick, OSPF nhiều vùng. Chưa tính: ACL, NAT, DHCP, HSRP, EIGRP, BGP, IPv6, EtherChannel, switch lớp 3. Mạng hội tụ ngay, không có thời gian chờ như thiết bị thật. Khi luyện thi vẫn nên dùng thêm Packet Tracer hoặc CML.</p>
    </>
  );
}

function FixText({ f, s }: { f: Fix; s: NetState }) {
  const nm = (x: string) => { const n = nodeOf(s, x); return n ? nameOf(n) : x.toUpperCase(); };
  if ('cable' in f) return <>Nối {nm(f.cable[0])} {f.cable[1] === 'eth0' ? '' : shortName(f.cable[1])} với {nm(f.cable[2])} {f.cable[3] === 'eth0' ? '' : shortName(f.cable[3])}</>;
  if ('host' in f) return <>{nm(f.host)}: IP {f.ip}{f.gw ? `, gateway ${f.gw}` : ''}</>;
  return <>{nm(f.dev)}, sau khi gõ configure terminal:<pre>{f.lines.join('\n')}</pre></>;
}
