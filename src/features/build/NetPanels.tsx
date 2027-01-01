import { useEffect, useState } from 'react';
import { shortName } from '../../lib/cli/device.ts';
import { prefixToMask } from '../../lib/cli/net.ts';
import { complete, prompt } from '../../lib/cli/engine.ts';
import { KIND_NAME, hostErrors, nameOf } from '../../lib/net/model.ts';
import type { HostCfg, NetNode } from '../../lib/net/model.ts';
import { label, lamp, portUp } from '../../lib/net/sim.ts';
import type { Net } from '../../lib/net/sim.ts';
import type { Ping } from '../../lib/net/trace.ts';
import { Terminal } from '../practice/Terminal.tsx';
import type { Line } from '../practice/Terminal.tsx';
import base from './Build.module.css';
import styles from './NetBoard.module.css';

const HELLO_IOS: Line = { text: 'Gõ enable để bắt đầu. Dấu ? xem lệnh, Tab hoàn thành. Thử: show cdp neighbors, show ip interface brief.' };
const HELLO_PC: Line = { text: 'Cửa sổ lệnh của máy. Gõ help để xem các lệnh.' };

export function DevicePanel({ node, net, lines, onRun, onHost, onRemove }: { node: NetNode; net: Net; lines: Line[]; onRun: (t: string) => void; onHost: (h: HostCfg) => void; onRemove: () => void }) {
  const links = net.state.cables.filter((c) => c.a === node.id || c.b === node.id).map((c) => (c.a === node.id ? { port: c.ap, far: c.b, fp: c.bp } : { port: c.bp, far: c.a, fp: c.ap }));
  return (
    <section className={`panel ${base.box}`} aria-label={`Bảng điều khiển ${nameOf(node)}`}>
      <div className={styles.panelHead}><h2>{nameOf(node)}</h2><span className={base.soft}>{KIND_NAME[node.kind]}</span><button type="button" className={styles.textBtn} onClick={onRemove}>Xóa khỏi bàn</button></div>
      {node.host && <HostForm key={JSON.stringify(node.host)} host={node.host} onSave={onHost} />}
      <Terminal key={node.id} className={styles.term} prompt={node.dev ? prompt(node.dev) : 'C:\\>'} lines={[node.dev ? HELLO_IOS : HELLO_PC, ...lines]} onRun={onRun} complete={node.dev ? (t) => complete(node.dev!, t) : undefined} label={`Lệnh cho ${nameOf(node)}`} />
      {links.length > 0 && (
        <ul className={styles.links}>
          {links.map((l) => { const st = lamp(net, node.id, l.port); return <li key={l.port} data-on={st.on}><span>{node.host ? 'Card mạng' : shortName(l.port)} nối {label(net, l.far)}{net.nodes.get(l.far)?.host ? '' : ` ${shortName(l.fp)}`}</span><em>{st.on === 'up' ? 'Chạy' : st.on === 'block' ? 'STP chặn' : 'Tắt'}</em></li>; })}
        </ul>
      )}
    </section>
  );
}

function HostForm({ host, onSave }: { host: HostCfg; onSave: (h: HostCfg) => void }) {
  const [h, setH] = useState(host);
  const [tried, setTried] = useState(false);
  const norm = (): HostCfg => { const m = /^\/?(\d{1,2})$/.exec(h.mask.trim()); return { name: h.name.trim(), ip: h.ip.trim(), mask: m && Number(m[1]) <= 32 ? prefixToMask(Number(m[1])) : h.mask.trim(), gw: h.gw.trim() }; };
  const err = tried ? hostErrors(norm()) : {};
  const field = (k: keyof HostCfg, name: string, ph = '') => (
    <label className={base.field}>{name}
      <input value={h[k]} placeholder={ph} inputMode={k === 'name' ? 'text' : 'decimal'} aria-invalid={!!err[k]} onChange={(e) => setH({ ...h, [k]: e.target.value })} spellCheck={false} autoComplete="off" />
      {err[k] && <small className={styles.err} role="alert">{err[k]}</small>}
    </label>
  );
  return (
    <form className={styles.host} noValidate onSubmit={(e) => { e.preventDefault(); setTried(true); const n = norm(); if (Object.keys(hostErrors(n)).length === 0) onSave(n); }}>
      {field('name', 'Tên máy')}{field('ip', 'Địa chỉ IP', '192.168.1.10')}{field('mask', 'Mặt nạ', '255.255.255.0 hoặc /24')}{field('gw', 'Gateway', 'có thể để trống')}
      <button type="submit" className="btn btn-primary" disabled={JSON.stringify(h) === JSON.stringify(host)}>Lưu địa chỉ</button>
    </form>
  );
}

export function CablePanel({ net, id, onRemove }: { net: Net; id: string; onRemove: () => void }) {
  const c = net.state.cables.find((q) => q.id === id);
  if (!c) return null;
  const A = lamp(net, c.a, c.ap), B = lamp(net, c.b, c.bp);
  return (
    <section className={`panel ${base.box}`} aria-label="Dây đang chọn">
      <h2>Dây {label(net, c.a)} và {label(net, c.b)}</h2>
      <ul className={styles.links}>{[A, B].map((l) => <li key={l.text} data-on={l.on}><span>{l.text}</span></li>)}</ul>
      {!portUp(net, c.a, c.ap) && <p className={base.soft}>Dây chỉ sáng khi cổng ở cả hai đầu đều bật. Cổng router mặc định là shutdown.</p>}
      <div className={base.row}><button type="button" className="btn btn-ghost" onClick={onRemove}>Rút dây</button></div>
    </section>
  );
}

const KIND_TEXT = { send: 'Gửi', switch: 'Chuyển khung', route: 'Định tuyến', arrive: 'Nhận', drop: 'Bỏ gói' } as const;

export function TracePanel({ net, trace, at, setAt, playing, setPlaying, onSend }: { net: Net; trace: Ping | null; at: number; setAt: (n: number) => void; playing: boolean; setPlaying: (b: boolean) => void; onSend: (from: string, ip: string) => void }) {
  const nodes = [...net.nodes.values()];
  const hosts = nodes.filter((x) => x.host);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const src = nodes.some((x) => x.id === from) ? from : (hosts[0] ?? nodes[0])?.id ?? '';
  const targets = [...hosts, ...nodes.filter((x) => x.dev)].flatMap((x) => (x.host ? (x.host.ip ? [{ ip: x.host.ip, text: `${nameOf(x)} (${x.host.ip})`, id: x.id }] : []) : x.dev!.ifaces.filter((i) => i.ip).map((i) => ({ ip: i.ip!, text: `${nameOf(x)} ${shortName(i.name)} (${i.ip})`, id: x.id })))).filter((t) => t.id !== src);
  const dst = targets.some((t) => t.ip === to) ? to : targets[0]?.ip ?? '';
  const last = trace ? trace.steps.length - 1 : 0;
  const step = trace?.steps[at];

  useEffect(() => {
    if (!playing || !trace) return;
    if (at >= last) { setPlaying(false); return; }
    const t = setTimeout(() => setAt(at + 1), 900);
    return () => clearTimeout(t);
  }, [playing, at, last, trace, setAt, setPlaying]);

  return (
    <section className={`panel ${base.box}`} aria-labelledby="trace-h">
      <h2 id="trace-h">Theo gói tin</h2>
      <form className={styles.sendRow} onSubmit={(e) => { e.preventDefault(); if (src && dst) onSend(src, dst); }}>
        <label className={base.field}>Ping từ<select value={src} onChange={(e) => setFrom(e.target.value)}>{[...hosts, ...nodes.filter((x) => x.dev)].map((x) => <option key={x.id} value={x.id}>{nameOf(x)}</option>)}</select></label>
        <label className={base.field}>Tới<select value={dst} onChange={(e) => setTo(e.target.value)}>{targets.map((t) => <option key={t.id + t.ip + t.text} value={t.ip}>{t.text}</option>)}</select></label>
        <button type="submit" className="btn btn-primary" disabled={!src || !dst}>Gửi gói</button>
      </form>
      {!dst && <p className={base.soft}>Đặt địa chỉ cho ít nhất hai thiết bị để gửi gói. Lệnh ping trong cửa sổ lệnh cũng hiện ở đây.</p>}
      {trace && step && (
        <>
          {trace.notes.map((n) => <p key={n} className={styles.verdict} data-ok="false">{n}</p>)}
          <p className={styles.verdict} data-ok={trace.ok} role="status">{trace.ok ? <><strong>Ping thành công.</strong> Gói đi và về đủ {trace.steps.length} bước.</> : <><strong>Gói mất ở {label(net, trace.fail!.node)}{trace.phase === 'back' ? ', trên chiều về' : ''}.</strong> {trace.fail!.why}</>}</p>
          {trace.fail && <details key={trace.fail.why} className={styles.fix}><summary>Cách sửa</summary><p>{trace.fail.fix}</p></details>}
          <div className={base.row}>
            <button type="button" className="btn btn-ghost" onClick={() => setAt(Math.max(0, at - 1))} disabled={at === 0}>Trước</button>
            <button type="button" className="btn btn-ghost" onClick={() => { if (playing) setPlaying(false); else { if (at >= last) setAt(0); setPlaying(true); } }}>{playing ? 'Dừng' : at >= last ? 'Phát lại' : 'Phát'}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setAt(Math.min(last, at + 1))} disabled={at >= last}>Sau</button>
            <span className={base.soft}>Bước {at + 1}/{last + 1}, chiều {step.leg === 'go' ? 'đi' : 'về'}</span>
          </div>
          <div className={styles.stepNow} data-drop={step.kind === 'drop'}>
            <h3>{label(net, step.node)}: {KIND_TEXT[step.kind].toLowerCase()}</h3>
            {step.arp && <p>{step.arp}</p>}
            <p>{step.text}</p>
            <dl className={styles.hdr}>
              {step.smac && <><div><dt>MAC nguồn</dt><dd>{step.smac}</dd></div><div><dt>MAC đích</dt><dd>{step.dmac}</dd></div><div><dt>Thẻ VLAN</dt><dd>{step.vlan ?? 'không'}</dd></div></>}
              <div><dt>IP nguồn</dt><dd>{step.src}</dd></div><div><dt>IP đích</dt><dd>{step.dst}</dd></div><div><dt>TTL</dt><dd>{step.ttl}</dd></div>
            </dl>
          </div>
          <ol className={styles.steps}>
            {trace.steps.map((q, k) => <li key={k} data-leg={q.leg}><button type="button" aria-current={k === at ? 'step' : undefined} data-drop={q.kind === 'drop'} onClick={() => { setPlaying(false); setAt(k); }}>{label(net, q.node)}<small>{KIND_TEXT[q.kind]}</small></button></li>)}
          </ol>
        </>
      )}
    </section>
  );
}
