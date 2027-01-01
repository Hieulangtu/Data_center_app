import type { ReactNode } from 'react';
import { GEAR_BY_ID, PDUS } from '../../lib/rackLab.ts';
import type { Gear, RackState, SimResult } from '../../lib/rackLab.ts';
import { RACK_W, UH, yOf } from './rackGeometry.ts';
import styles from './RackLab.module.css';

type LedState = 'idle' | 'on' | 'net' | 'off';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Vị trí cổng ở mặt sau, dùng chung cho hình vẽ và đường cáp. */
const PSU_W = 26;
const psuX = (i: number) => (i % 2 === 0 ? 8 + (i / 2) * (PSU_W + 3) : RACK_W - 8 - PSU_W - ((i - 1) / 2) * (PSU_W + 3));
const NET_X = [136, 152];
const MGMT_X = 172;

/** Hình mặt trước hoặc mặt sau của thiết bị, vẽ theo đúng số U. */
export function GearFace({ gear: g, rear, state }: { gear: Gear; rear: boolean; state: LedState }) {
  const H = g.u * UH;
  const m = H / 2;
  const led = <circle cx={RACK_W - 9} cy={Math.min(m, 10)} r="3.2" className={styles.led} data-s={state} />;
  const label = (x: number, y: number, t: string) => <text x={x} y={y} className={styles.faceText}>{t}</text>;
  let body: ReactNode;

  if (g.kind === 'patch') {
    body = range(24).map((i) => <rect key={i} x={24 + i * 10.4} y={6} width="7.6" height="8" rx="1" className={styles.hole} />);
  } else if (g.kind === 'organizer') {
    body = range(7).map((i) => <rect key={i} x={22 + i * 38} y={4} width="28" height="12" rx="5" className={styles.ring} />);
  } else if (g.kind === 'leaf' || g.kind === 'oob') {
    body = rear ? (
      <>
        {range(24).map((i) => [0, 1].map((r) => <rect key={`${i}-${r}`} x={44 + i * 8} y={3.4 + r * 7} width="6" height="5.6" rx="0.8" className={styles.hole} />))}
        {range(4).map((i) => <rect key={i} x={242 + i * 9} y={4} width="7" height="12" rx="1" className={styles.hole} />)}
        {g.psu > 0 && range(g.psu).map((i) => <rect key={i} x={i === 0 ? 8 : 24} y={4} width="13" height="12" rx="1.5" className={styles.inlet} />)}
      </>
    ) : (
      <>
        {range(5).map((i) => <g key={i}><rect x={90 + i * 32} y={2.5} width="28" height="15" rx="2" className={styles.hole} /><circle cx={104 + i * 32} cy={10} r="5.4" className={styles.fan} /></g>)}
        {label(10, 13.5, g.kind === 'oob' ? 'Quản lý' : 'Switch')}
      </>
    );
  } else if (rear) {
    body = (
      <>
        {range(g.psu).map((i) => <g key={i}><rect x={psuX(i)} y={H - 17} width={PSU_W} height="14" rx="1.5" className={styles.inlet} /><rect x={psuX(i) + 8} y={H - 13} width="10" height="6" rx="1" className={styles.hole} /></g>)}
        {g.u >= 2 && range(g.kind === 'gpu' ? 10 : 6).map((i) => <circle key={i} cx={38 + (i % (g.kind === 'gpu' ? 5 : 6)) * (g.kind === 'gpu' ? 56 : 45)} cy={g.kind === 'gpu' ? 34 + Math.floor(i / 5) * 54 : Math.min(H - 27, 12)} r={g.kind === 'gpu' ? 21 : 8} className={styles.fan} />)}
        {range(g.nic).map((i) => <rect key={i} x={NET_X[i] - 5} y={H - 14} width="10" height="9" rx="1" className={styles.portNet} />)}
        {g.mgmt && <rect x={MGMT_X - 5} y={H - 14} width="10" height="9" rx="1" className={styles.portMgmt} />}
      </>
    );
  } else if (g.kind === 'gpu') {
    body = (
      <>
        {range(8).map((i) => <rect key={i} x={16 + (i % 4) * 68} y={H / 2 - 30 + Math.floor(i / 4) * 52} width="62" height="46" rx="3" className={styles.bay} />)}
        {range(10).map((i) => <path key={i} d={`M16 ${10 + i * 3.6}H284`} className={styles.grille} />)}
        {label(16, H - 6, 'GPU 8U')}
      </>
    );
  } else {
    // Khay ổ đĩa phía trước: 1U một hàng ngang, 2U ổ đứng, 4U nhiều hàng
    const rows = g.u === 4 ? 4 : 1;
    const cols = g.u === 1 ? 8 : g.u === 2 ? 20 : 12;
    const w = 236 / cols, h = (H - 7) / rows;
    body = (
      <>
        {range(rows * cols).map((i) => <rect key={i} x={22 + (i % cols) * w} y={3.5 + Math.floor(i / cols) * h} width={w - 1.6} height={h - 1.6} rx="1" className={styles.bay} />)}
        <path d={`M262 5h18M262 9h18M262 13h18`} className={styles.grille} />
      </>
    );
  }
  return (
    <svg viewBox={`0 0 ${RACK_W} ${H}`} width={RACK_W} height={H} aria-hidden="true">
      <rect x="0.5" y="0.5" width={RACK_W - 1} height={H - 1} rx="2" className={styles.body} />
      <circle cx="4.5" cy={Math.min(6, m)} r="1.3" className={styles.screw} /><circle cx="4.5" cy={H - Math.min(6, m)} r="1.3" className={styles.screw} />
      <circle cx={RACK_W - 4.5} cy={H - Math.min(6, m)} r="1.3" className={styles.screw} />
      {body}
      {g.psu > 0 && led}
    </svg>
  );
}

/** Cáp ở mặt sau: điện đi ra hai PDU dọc hai bên, mạng đi theo máng đứng lên switch. */
export function RackCables({ s, sel, sim }: { s: RackState; sel: string | null; sim: SimResult | null }) {
  const pdu = PDUS[s.pdu];
  const H = 42 * UH;
  const bankH = H / pdu.banks.length;
  const pos = (uid: string) => s.items.find((x) => x.uid === uid);
  return (
    <svg className={styles.cables} viewBox={`-34 0 ${RACK_W + 68} ${H}`} width={RACK_W + 68} height={H} aria-hidden="true">
      {(['A', 'B'] as const).map((side) => pdu.banks.map((b, i) => {
        const dead = sim?.banks[side][i].tripped || (sim && sim.banks[side].every((x) => x.amps === 0) && !sim.banks[side][i].amps);
        const x = side === 'A' ? -30 : RACK_W + 6;
        return (
          <g key={side + i}>
            <rect x={x} y={i * bankH + 3} width="24" height={bankH - 6} rx="4" className={styles.strip} data-dead={!!dead} />
            {range(Math.min(8, Math.floor((bankH - 34) / 14))).map((k) => <rect key={k} x={x + 7} y={i * bankH + 26 + k * 14} width="10" height="8" rx="1" className={styles.hole} />)}
            <text x={x + 12} y={i * bankH + 18} textAnchor="middle" className={styles.stripText}>{pdu.phases > 1 ? `L${b.phase + 1}` : i + 1}</text>
          </g>
        );
      }))}
      {s.items.map((p) => {
        const g = GEAR_BY_ID[p.gear];
        const bottom = yOf(p.u, g.u) + g.u * UH;
        const dim = sel !== null && sel !== p.uid;
        const isSw = g.ports > 0;
        return (
          <g key={p.uid} className={dim ? styles.dim : undefined}>
            {p.pwr.map((o, i) => {
              if (!o) return null;
              const x0 = isSw ? (i === 0 ? 14 : 30) : psuX(i) + PSU_W / 2;
              const y0 = bottom - 10;
              const x1 = o.pdu === 'A' ? -18 : RACK_W + 18;
              const y1 = Math.max(o.bank * bankH + 30, Math.min((o.bank + 1) * bankH - 12, y0));
              const edge = o.pdu === 'A' ? -3 : RACK_W + 3;
              return <path key={i} d={`M${x0} ${y0}H${edge}V${y1}H${x1}`} className={o.pdu === 'A' ? styles.wireA : styles.wireB} />;
            })}
            {p.net.map((n, i) => {
              const t = n ? pos(n) : undefined;
              if (!t) return null;
              const ty = yOf(t.u, 1) + 10;
              const lane = 214 + i * 7;
              return <path key={`n${i}`} d={`M${NET_X[i]} ${bottom - 9.5}V${bottom - 3}H${lane}V${ty}H${lane - 30}`} className={styles.wireNet} />;
            })}
            {p.mgmt && pos(p.mgmt) && <path d={`M${MGMT_X} ${bottom - 9.5}V${bottom - 4.5}H232V${yOf(pos(p.mgmt)!.u, 1) + 10}H206`} className={styles.wireMgmt} />}
          </g>
        );
      })}
    </svg>
  );
}
