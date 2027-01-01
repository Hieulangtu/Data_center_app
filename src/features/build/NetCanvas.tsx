import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { shortName } from '../../lib/cli/device.ts';
import { H, KIND_NAME, W, nameOf } from '../../lib/net/model.ts';
import type { Cable, NetNode, NetState, NodeKind } from '../../lib/net/model.ts';
import { lamp } from '../../lib/net/sim.ts';
import type { Net } from '../../lib/net/sim.ts';
import type { Ping } from '../../lib/net/trace.ts';
import styles from './NetBoard.module.css';

/* Mặt bàn: kéo thiết bị, bấm để chọn, gói tin chạy trên dây theo bước đang xem. */

function Glyph({ kind }: { kind: NodeKind }) {
  switch (kind) {
    case 'router': return (
      <g>
        <ellipse cx="0" cy="8" rx="38" ry="15" className={styles.body} /><path d="M-38 -6v14M38 -6v14" className={styles.edge} /><ellipse cx="0" cy="-6" rx="38" ry="15" className={styles.body} />
        <path d="M-24 -6h14m-5 -4l5 4l-5 4M24 -6h-14m5 -4l-5 4l5 4M0 -18v7m-4 -4l4 4l4 -4M0 6v-7m-4 4l4 -4l4 4" className={styles.mark} />
      </g>
    );
    case 'switch': return (
      <g>
        <rect x="-44" y="-16" width="88" height="32" rx="4" className={styles.body} />
        <path d="M-32 -6h24m-5 -4l5 4l-5 4M32 -6h-24m5 -4l-5 4l5 4" className={styles.mark} />
        {[-34, -24, -14, -4, 6, 16, 26].map((x) => <rect key={x} x={x} y="4" width="7" height="6" className={styles.port} />)}
      </g>
    );
    case 'pc': return <g><rect x="-26" y="-22" width="52" height="34" rx="3" className={styles.body} /><rect x="-21" y="-17" width="42" height="24" className={styles.screen} /><path d="M0 12v7M-14 20h28" className={styles.edge} /></g>;
    case 'server': return <g><rect x="-18" y="-26" width="36" height="48" rx="3" className={styles.body} />{[-19, -8, 3].map((y) => <g key={y}><path d={`M-12 ${y}h17`} className={styles.mark} /><circle cx="11" cy={y} r="2" className={styles.port} /></g>)}</g>;
  }
}

/** Hai đầu dây, lệch nhau khi có nhiều dây giữa cùng hai thiết bị. */
function ends(s: NetState, c: Cable, at: (id: string) => { x: number; y: number }) {
  const A = at(c.a), B = at(c.b);
  const same = s.cables.filter((q) => (q.a === c.a && q.b === c.b) || (q.a === c.b && q.b === c.a));
  const off = (same.indexOf(c) - (same.length - 1) / 2) * 26;
  const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
  // Pháp tuyến tính theo một chiều cố định để hai dây ngược chiều không đè nhau
  const dir = c.a < c.b ? 1 : -1;
  const ux = (B.x - A.x) / len, uy = (B.y - A.y) / len;
  const nx = -uy * off * dir, ny = ux * off * dir;
  const a = { x: A.x + nx, y: A.y + ny }, b = { x: B.x + nx, y: B.y + ny };
  const near = (p: { x: number; y: number }, sx: number, sy: number, d: number) => ({ x: p.x + sx * d, y: p.y + sy * d });
  // Ra khỏi hình và tên thiết bị rồi mới đặt đèn cổng: phía dưới có tên nên phải đi xa hơn
  const host = (id: string) => !!s.nodes.find((q) => q.id === id)?.host;
  const gap = (id: string, sy: number) => Math.min(len * 0.4, 8 + Math.min(54 / (Math.abs(ux) || 0.001), (sy > 0 ? (host(id) ? 68 : 50) : 30) / (Math.abs(uy) || 0.001)));
  return { a, b, la: near(a, ux, uy, gap(c.a, uy)), lb: near(b, -ux, -uy, gap(c.b, -uy)), ux, uy };
}

interface Props {
  s: NetState; net: Net; sel: string | null; linkFrom: string | null; linking: boolean;
  onPick: (id: string) => void; onCable: (id: string) => void; onMove: (id: string, x: number, y: number) => void; onRemove: (id: string) => void;
  trace: Ping | null; at: number;
}

export function NetCanvas({ s, net, sel, linkFrom, linking, onPick, onCable, onMove, onRemove, trace, at }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; x: number; y: number; moved: boolean } | null>(null);
  const pos = (id: string) => { if (drag?.id === id) return { x: drag.x, y: drag.y }; const n = s.nodes.find((q) => q.id === id)!; return { x: n.x, y: n.y }; };
  const pt = (e: PointerEvent) => { const m = svg.current!.getScreenCTM()!.inverse(); return { x: e.clientX * m.a + m.e, y: e.clientY * m.d + m.f }; };
  const clamp = (v: number, max: number) => Math.min(max - 50, Math.max(50, v));

  const down = (e: PointerEvent<SVGGElement>, n: NetNode) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pt(e);
    setDrag({ id: n.id, dx: n.x - p.x, dy: n.y - p.y, x: n.x, y: n.y, moved: false });
  };
  const move = (e: PointerEvent, n: NetNode) => {
    if (drag?.id !== n.id) return;
    const p = pt(e);
    const x = clamp(p.x + drag.dx, W), y = clamp(p.y + drag.dy, H);
    if (linking || (!drag.moved && Math.hypot(x - n.x, y - n.y) < 6)) return;
    setDrag({ ...drag, x, y, moved: true });
  };
  const up = (n: NetNode) => {
    if (drag?.id !== n.id) return;
    if (drag.moved) onMove(n.id, drag.x, drag.y); else onPick(n.id);
    setDrag(null);
  };
  const key = (e: KeyboardEvent, n: NetNode) => {
    const d = ({ ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] } as Record<string, [number, number]>)[e.key];
    if (d) { e.preventDefault(); onMove(n.id, n.x + d[0], n.y + d[1]); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(n.id); } else if (e.key === 'Delete') onRemove(n.id);
  };

  const step = trace?.steps[at];
  const used = new Map<string, 'go' | 'back'>();
  trace?.steps.slice(0, at + 1).forEach((q) => { if (q.cable) used.set(q.cable, q.leg); });
  const here = step && s.nodes.some((n) => n.id === step.node) ? pos(step.node) : null;

  return (
    <div className={styles.scroll}>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className={styles.canvas} data-linking={linking} role="group" aria-label={`Bàn nối mạng: ${s.nodes.length} thiết bị, ${s.cables.length} dây.`}>
        {s.cables.map((c) => {
          const g = ends(s, c, pos);
          const A = lamp(net, c.a, c.ap), B = lamp(net, c.b, c.bp);
          const host = (id: string) => !!net.nodes.get(id)?.host;
          // Nhãn cổng nằm về phía dây không đi qua
          const steep = Math.abs(g.uy) > 0.5, side = g.ux * g.uy < 0 ? -1 : 1;
          return (
            <g key={c.id} className={styles.cable} data-sel={sel === c.id} data-use={used.get(c.id)} data-down={A.on === 'down' || B.on === 'down'} role="button" tabIndex={0} aria-label={`Dây: ${A.text}. ${B.text}.`}
              onClick={() => onCable(c.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCable(c.id); } if (e.key === 'Delete') onRemove(c.id); }}>
              <path d={`M${g.a.x} ${g.a.y}L${g.b.x} ${g.b.y}`} className={styles.hit} />
              <path d={`M${g.a.x} ${g.a.y}L${g.b.x} ${g.b.y}`} className={styles.wire} />
              {([[g.la, A, c.a, c.ap, 1], [g.lb, B, c.b, c.bp, -1]] as const).map(([p, l, id, port, d]) => (
                <g key={id}>
                  {l.on === 'up' ? <circle cx={p.x} cy={p.y} r="5" className={styles.up} /> : l.on === 'block' ? <rect x={p.x - 5} y={p.y - 5} width="10" height="10" className={styles.block} /> : <path d={`M${p.x - 5} ${p.y - 5}l10 10m0 -10l-10 10`} className={styles.off} />}
                  {!host(id) && <text x={steep ? p.x + side * 10 : p.x + g.ux * d * 12} y={steep ? p.y + 8 : p.y - 9} textAnchor={steep ? (side > 0 ? 'start' : 'end') : 'middle'} className={styles.portName}>{shortName(port)}</text>}
                </g>
              ))}
            </g>
          );
        })}
        {s.nodes.map((n) => {
          const p = pos(n.id);
          const ip = n.host?.ip;
          return (
            <g key={n.id} transform={`translate(${p.x} ${p.y})`} className={styles.node} data-sel={sel === n.id} data-from={linkFrom === n.id} data-fail={trace?.fail?.node === n.id && at === trace.steps.length - 1} role="button" tabIndex={0}
              aria-label={`${KIND_NAME[n.kind]} ${nameOf(n)}${ip ? `, ${ip}` : ''}`} aria-pressed={sel === n.id}
              onPointerDown={(e) => down(e, n)} onPointerMove={(e) => move(e, n)} onPointerUp={() => up(n)} onPointerCancel={() => setDrag(null)} onKeyDown={(e) => key(e, n)}>
              <rect x="-50" y="-32" width="100" height="64" rx="8" className={styles.halo} />
              <Glyph kind={n.kind} />
              <text y="44" textAnchor="middle" className={styles.name}>{nameOf(n)}</text>
              {n.host && <text y="61" textAnchor="middle" className={styles.addr}>{ip || 'chưa có địa chỉ'}</text>}
            </g>
          );
        })}
        {step && here && (
          <g className={styles.packet} style={{ transform: `translate(${here.x}px, ${here.y - 40}px)` }} data-drop={step.kind === 'drop'} aria-hidden="true">
            <rect x="-17" y="-11" width="34" height="22" rx="3" /><path d={step.kind === 'drop' ? 'M-7 -6l14 12m0 -12l-14 12' : 'M-17 -11l17 12l17 -12'} />
          </g>
        )}
        {s.nodes.length === 0 && <text x={W / 2} y={H / 2} textAnchor="middle" className={styles.empty}>Bàn đang trống. Thêm thiết bị bằng các nút phía trên.</text>}
      </svg>
    </div>
  );
}
