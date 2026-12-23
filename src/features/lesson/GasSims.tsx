import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import s from './Sim.module.css';
import g from './GasSims.module.css';
import { PARTS, STAGE_GUIDE, STEP_LABELS, stepIndex } from './gasParts.ts';
import type { PartId } from './gasParts.ts';
import { itemPath } from '../../content/itemRoom.ts';
import {
  AGENTS, DEFAULT_CFG, OUTCOMES, REACT_SEC, SCENARIOS, SOAK_SEC, WALK_SEC, ZONE,
  act, advance, agentOf, holdSeconds, initSim, levels,
} from '../../lib/gasSuppression.ts';
import type { Action, AgentId, GasCfg, GasSim, ScenarioId } from '../../lib/gasSuppression.ts';

interface Run { sim: GasSim; hist: [number, number][] }

const fresh = (cfg: GasCfg): Run => ({ sim: initSim(cfg), hist: [[0, 0]] });
const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* Đường đi của người trong phòng: từ giữa lối đi ra cửa. */
const PATH: [number, number][] = [[440, 235], [130, 235], [130, 380], [130, 414]];
function personAt(p: number): [number, number] {
  const lens = PATH.slice(1).map((pt, i) => Math.hypot(pt[0] - PATH[i]![0], pt[1] - PATH[i]![1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = clamp(p, 0, 1) * total;
  for (let i = 0; i < lens.length; i++) {
    const L = lens[i]!;
    if (d <= L || i === lens.length - 1) {
      const a = PATH[i]!, b = PATH[i + 1]!;
      const f = L === 0 ? 0 : Math.min(1, d / L);
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    d -= L;
  }
  return PATH[PATH.length - 1]!;
}

function Flame({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} aria-hidden="true">
      <g className={g.flame}>
        <path d="M0 4C-10 4-13-4-9-13C-7-9-5-9-4-11C-5-20 2-26 4-33C9-24 15-15 11-4C10 1 5 4 0 4Z" fill="var(--alert)" />
        <path d="M0 4C-5 4-6 0-4-5C-2-3-1-3 0-5C0-10 3-12 4-16C7-10 8-4 6-1C5 2 3 4 0 4Z" fill="var(--power)" />
      </g>
    </g>
  );
}

function Person({ x, y, bad }: { x: number; y: number; bad: boolean }) {
  const c = bad ? 'var(--alert)' : 'var(--power)';
  return (
    <g className={g.person} transform={`translate(${x} ${y})`} aria-hidden="true">
      <circle cx="0" cy="-12" r="5" fill={c} />
      <path d="M0-7V5M-6-3H6M0 5L-5 13M0 5L5 13" stroke={c} strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Part({ id, x, y, w, h, sel, onSel, children }: { id: PartId; x: number; y: number; w: number; h: number; sel: PartId | null; onSel: (v: PartId | null) => void; children: ReactNode }) {
  const toggle = () => onSel(sel === id ? null : id);
  return (
    <g
      className={g.part}
      role="button"
      tabIndex={0}
      aria-pressed={sel === id}
      aria-label={`${PARTS[id].name}. Bấm để xem chi tiết.`}
      onClick={toggle}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } }}
    >
      <rect className={g.hit} x={x} y={y} width={w} height={h} rx="6" />
      {children}
    </g>
  );
}

function Chart({ run, cfg }: { run: Run; cfg: GasCfg }) {
  const a = agentOf(cfg);
  const { sim, hist } = run;
  const tMax = Math.max(120, Math.ceil((sim.t + 10) / 60) * 60);
  const yMax = a.noael * 1.25;
  const X0 = 74, X1 = 980, Y0 = 18, Y1 = 158;
  const px = (t: number) => X0 + (t / tMax) * (X1 - X0);
  const py = (c: number) => Y1 - (c / yMax) * (Y1 - Y0);
  const pts = hist.map(([t, c]) => `${px(t).toFixed(1)},${py(c).toFixed(1)}`).join(' ');
  const ticks: number[] = [];
  const step = tMax > 600 ? 120 : 60;
  for (let t = 0; t <= tMax; t += step) ticks.push(t);
  return (
    <svg viewBox="0 0 1000 200" className={g.chartSvg} role="img" aria-label={`Biểu đồ nồng độ ${a.name} theo thời gian. Hiện tại ${sim.conc.toFixed(1)} phần trăm.`}>
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="none" stroke="var(--line)" />
      {sim.dischEnd !== null && (
        <g>
          <rect x={px(sim.dischEnd)} y={Y0} width={Math.max(0, px(Math.min(tMax, sim.dischEnd + SOAK_SEC)) - px(sim.dischEnd))} height={Y1 - Y0} fill="var(--cooling)" opacity="0.12" />
          <text x={px(sim.dischEnd) + 6} y={Y0 + 14} className={g.small}>thời gian ngâm 10 phút</text>
        </g>
      )}
      {sim.dischAt !== null && (
        <g>
          <line x1={px(sim.dischAt)} x2={px(sim.dischAt)} y1={Y0} y2={Y1} stroke="var(--alert)" strokeDasharray="4 3" />
          <text x={px(sim.dischAt) - 4} y={Y0 + 12} className={g.small} style={{ textAnchor: 'end' }}>xả</text>
        </g>
      )}
      <line x1={X0} x2={X1} y1={py(a.noael)} y2={py(a.noael)} stroke="var(--alert)" strokeDasharray="6 4" opacity="0.8" />
      <text x={X1 - 4} y={py(a.noael) - 4} className={`${g.small} ${g.halo}`} style={{ textAnchor: 'end', fill: 'var(--alert)' }}>giới hạn cho người (NOAEL) {a.noael}%</text>
      <line x1={X0} x2={X1} y1={py(a.design)} y2={py(a.design)} stroke="var(--cooling)" strokeDasharray="2 4" />
      <text x={X1 - 4} y={py(a.design) - 4} className={`${g.small} ${g.halo}`} style={{ textAnchor: 'end', fill: 'var(--cooling-ink)' }}>thiết kế {a.design}%</text>
      <line x1={X0} x2={X1} y1={py(a.min)} y2={py(a.min)} stroke="var(--ok)" strokeWidth="1.6" />
      <text x={X1 - 4} y={py(a.min) + 14} className={`${g.small} ${g.halo}`} style={{ textAnchor: 'end', fill: 'var(--ok)' }}>mức dập cháy tối thiểu {a.min}%</text>
      <polyline points={pts} fill="none" stroke="var(--primary-hi)" strokeWidth="3" strokeLinejoin="round" />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={px(t)} x2={px(t)} y1={Y1} y2={Y1 + 5} stroke="var(--line-strong)" />
          <text x={px(t)} y={Y1 + 20} className={g.small} style={{ textAnchor: 'middle' }}>{t < 60 ? `${t}s` : `${Math.round(t / 60)}p`}</text>
        </g>
      ))}
      <text x="10" y={Y0 + 12} className={g.small}>nồng độ</text>
      <text x="10" y={Y0 + 28} className={g.small}>khí (%)</text>
      <text x={X1} y="196" className={g.small} style={{ textAnchor: 'end' }}>thời gian từ lúc bắt đầu (s giây, p phút)</text>
    </svg>
  );
}

export function GasRoom() {
  const [cfg, setCfg] = useState<GasCfg>(DEFAULT_CFG);
  const [run, setRun] = useState<Run>(() => fresh(DEFAULT_CFG));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [abortHeld, setAbortHeld] = useState(false);
  const [sel, setSel] = useState<PartId | null>(null);

  const { sim } = run;
  const stage = sim.stage;
  const abortOn = abortHeld && stage === 'countdown';
  const running = playing && stage !== 'done';

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRun((prev) => {
        if (prev.sim.stage === 'done') return prev;
        const st = prev.sim.stage;
        const mult = st === 'soak' || (st === 'ventilate' && prev.sim.ventOn) ? 30 : speed;
        const next = advance(prev.sim, cfg, 0.1 * mult, abortHeld && st === 'countdown');
        const last = prev.hist[prev.hist.length - 1];
        const hist = !last || next.t - last[0] >= 0.5 ? [...prev.hist, [next.t, next.conc] as [number, number]] : prev.hist;
        return { sim: next, hist };
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [running, speed, cfg, abortHeld]);

  const change = (patch: Partial<GasCfg>) => {
    const c = { ...cfg, ...patch };
    setCfg(c);
    setRun(fresh(c));
    setPlaying(false);
    setAbortHeld(false);
  };
  const restart = () => { setRun(fresh(cfg)); setPlaying(false); setAbortHeld(false); };
  const doAct = (a: Action) => setRun((prev) => ({ ...prev, sim: act(prev.sim, cfg, a, abortHeld && prev.sim.stage === 'countdown') }));

  const a = agentOf(cfg);
  const lv = levels(sim, cfg);
  const guide = STAGE_GUIDE[stage];
  const idx = stepIndex(stage);
  const alarmOn = (sim.latched || sim.manual) && stage !== 'normal' && stage !== 'done' && stage !== 'ventilate';
  const signOn = stage === 'countdown' || stage === 'discharge' || stage === 'soak' || stage === 'ventilate';
  const dischFrac = sim.dischAt === null ? 0 : clamp((sim.t - sim.dischAt) / a.dischargeSec, 0, 1);
  const ventOpen = stage === 'discharge' || (stage === 'soak' && sim.dischEnd !== null && sim.t - sim.dischEnd < 20);
  const closeCmd = stage === 'countdown' || stage === 'discharge' || stage === 'soak' || (stage === 'ventilate' && !sim.ventOn);
  const agentOp = Math.min(0.5, (sim.conc / a.design) * 0.42);
  const [px, py] = personAt(sim.pOut ? 1 : sim.pPos);
  const hold = holdSeconds(cfg);
  const holdOk = hold >= SOAK_SEC;
  const outcome = sim.outcome ? OUTCOMES[sim.outcome] : null;
  const fireSize = 0.35 + (sim.fire / 100) * 1.1;
  const smokeA = clamp(lv.a / 45, 0, 0.5);
  const smokeB = clamp(lv.b / 45, 0, 0.5);
  const part = sel ? PARTS[sel] : null;
  const partLink = part?.equip ? itemPath(part.equip) : undefined;

  const rackX = (i: number) => 90 + i * 58;
  const dpHeadline = stage === 'countdown' ? String(Math.ceil(sim.remaining)) : stage === 'discharge' ? 'XẢ' : stage === 'soak' ? 'NGÂM' : alarmOn ? 'BÁO' : 'AUTO';

  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Phòng máy chữa cháy bằng khí: từ khói đầu tiên đến lúc vào lại phòng</h4>
        <p>Chọn tình huống rồi bấm Chạy. Bạn là người trực NOC: xem camera, giữ nút hủy, reset tủ, hoặc để hệ thống tự xả. Bấm vào bất kỳ thiết bị nào trên hình để xem nó là gì, hỏng thì sao và NOC làm gì. Đổi loại khí hoặc độ kín phòng để thấy hậu quả.</p>
      </div>

      <div className={g.cfg}>
        <div className={g.cfgRow} role="group" aria-label="Tình huống">
          <span>Tình huống</span>
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((k) => (
            <button key={k} type="button" className={s.pill} aria-pressed={cfg.scenario === k} onClick={() => change({ scenario: k })}>{SCENARIOS[k].label}</button>
          ))}
        </div>
        <p className={g.hint}>{SCENARIOS[cfg.scenario].blurb}</p>
        <div className={g.cfgRow} role="group" aria-label="Loại khí">
          <span>Loại khí</span>
          {(Object.keys(AGENTS) as AgentId[]).map((k) => (
            <button key={k} type="button" className={s.pill} aria-pressed={cfg.agent === k} onClick={() => change({ agent: k })}>{AGENTS[k].name}</button>
          ))}
        </div>
        <div className={g.cfgRow}>
          <span>Thời gian trễ trước xả</span>
          <div className={g.cfgSlider}>
            <input type="range" min={10} max={60} step={5} value={cfg.delay} onChange={(e) => change({ delay: Number(e.target.value) })} aria-label="Thời gian trễ trước khi xả, giây" />
            <output>{cfg.delay} giây</output>
          </div>
        </div>
        <div className={g.cfgRow} role="group" aria-label="Độ kín của phòng">
          <span>Độ kín của phòng</span>
          <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={cfg.door} onClick={() => change({ door: !cfg.door })}>Cửa bị chèn mở</button>
          <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={cfg.damper} onClick={() => change({ damper: !cfg.damper })}>Van gió không đóng</button>
          <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={cfg.seals} onClick={() => change({ seals: !cfg.seals })}>Lỗ xuyên tường chưa trám</button>
        </div>
        <div className={g.cfgRow} role="group" aria-label="Người và nút hủy">
          <span>Người và nút hủy</span>
          <button type="button" className={s.pill} aria-pressed={cfg.person} onClick={() => change({ person: !cfg.person })}>Có một người trong phòng</button>
          <button type="button" className={s.pill} aria-pressed={cfg.abortMode === 'resume'} onClick={() => change({ abortMode: 'resume' })}>Nhả hủy: đếm tiếp</button>
          <button type="button" className={s.pill} aria-pressed={cfg.abortMode === 'restart'} onClick={() => change({ abortMode: 'restart' })}>Nhả hủy: đếm lại từ đầu</button>
        </div>
      </div>

      <ol className={g.steps} aria-label="Tiến trình">
        {STEP_LABELS.map((l, i) => (
          <li key={l} className={g.step} data-state={i < idx ? 'past' : i === idx ? 'now' : 'next'} aria-current={i === idx ? 'step' : undefined}>{l}</li>
        ))}
      </ol>

      <div className={s.stage} style={{ marginTop: 'var(--space-4)' }}>
        <svg viewBox="0 0 1000 440" className={g.gsvg} role="group" aria-label="Mặt bằng và mặt cắt đứng của phòng máy có chữa cháy bằng khí">
          {/* ===== MẶT BẰNG ===== */}
          <text x="4" y="16" className={g.labelB}>Mặt bằng (nhìn từ trên xuống)</text>
          <rect x="0" y="386" width="660" height="54" fill="var(--beton-faint)" />
          <text x="14" y="430" className={g.small}>Hành lang</text>
          <rect className={g.room} x="60" y="50" width="440" height="330" />
          <rect x="60" y="50" width="220" height="330" fill="var(--ink-faint)" opacity={smokeA} />
          <rect x="280" y="50" width="220" height="330" fill="var(--ink-faint)" opacity={smokeB} />
          {sim.aSeen && <rect x="60" y="50" width="220" height="330" fill="var(--alert)" opacity="0.1" />}
          {sim.bSeen && <rect x="280" y="50" width="220" height="330" fill="var(--alert)" opacity="0.1" />}
          <line className={g.zoneLine} x1="280" x2="280" y1="56" y2="374" />
          <text x="170" y="76" className={g.small} style={{ textAnchor: 'middle' }}>Vùng A</text>
          <text x="390" y="76" className={g.small} style={{ textAnchor: 'middle' }}>Vùng B</text>

          {/* Racks */}
          {[100, 128, 275, 303].map((y, r) =>
            Array.from({ length: 6 }, (_, i) => {
              const hot = r === 1 && i === 2 && sim.fire > 0;
              return <rect key={`${r}-${i}`} className={`${g.rack} ${hot ? g.rackHot : ''}`} x={rackX(i)} y={y} width="48" height="26" rx="2" />;
            }),
          )}
          <text x="300" y="352" className={g.small} style={{ textAnchor: 'middle' }}>Phòng máy chủ: khu được bảo vệ</text>

          {/* Agent */}
          <rect x="60" y="50" width="440" height="330" fill="var(--cooling)" opacity={agentOp} pointerEvents="none" />

          {/* Ống xả và đầu phun */}
          <path className={`${g.pipe} ${stage === 'discharge' ? g.pipeOn : ''}`} d="M520 185H150" />
          {[170, 260, 350, 440].map((x) => (
            <g key={x}>
              {stage === 'discharge' && <circle className={g.puff} cx={x} cy="185" r="7" />}
            </g>
          ))}
          <Part sel={sel} onSel={setSel} id="nozzle" x={150} y={170} w={310} h={30}>
            {[170, 260, 350, 440].map((x) => (
              <g key={x}>
                <circle cx={x} cy="185" r="8" fill="var(--surface-hi)" stroke="var(--cooling)" strokeWidth="2" />
                <path d={`M${x - 4} 181L${x + 4} 189M${x + 4} 181L${x - 4} 189`} stroke="var(--cooling)" strokeWidth="1.6" />
              </g>
            ))}
          </Part>
          <text x="155" y="168" className={g.small}>đường ống xả và đầu phun (trên trần)</text>

          {/* VESDA */}
          <path className={g.sample} d="M52 250H488" />
          <Part sel={sel} onSel={setSel} id="vesda" x={2} y={232} w={54} h={34}>
            <rect x="6" y="236" width="46" height="26" rx="4" fill="var(--surface-hi)" stroke="var(--draw)" strokeWidth="1.5" />
            <text x="29" y="253" className={g.small} style={{ textAnchor: 'middle', fill: 'var(--ink)' }}>VESDA</text>
          </Part>
          {[110, 170, 230, 290, 350, 410, 470].map((x) => <circle key={x} cx={x} cy="250" r="3" fill="var(--draw)" />)}
          <text x="240" y="268" className={g.small} style={{ textAnchor: 'middle' }}>ống hút mẫu khói, nhiều lỗ lấy mẫu</text>

          {/* Đầu báo trần */}
          {[150, 230, 330, 410].map((x, i) => {
            const on = i < 2 ? sim.aSeen : sim.bSeen;
            return (
              <Part sel={sel} onSel={setSel} key={x} id="spot-ceiling" x={x - 12} y={203} w={24} h={24}>
                {on && stage !== 'done' && <circle className={g.ring} cx={x} cy="215" r="8" />}
                <circle cx={x} cy="215" r="8" fill={on ? 'var(--alert)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.6" />
                <circle cx={x} cy="215" r="2.6" fill={on ? '#fff' : 'var(--draw)'} />
              </Part>
            );
          })}
          <text x="190" y="205" className={g.small} style={{ textAnchor: 'middle' }}>đầu báo trần</text>
          <text x="370" y="205" className={g.small} style={{ textAnchor: 'middle' }}>đầu báo trần</text>

          {/* Lửa */}
          {sim.fire > 0 && <Flame x={230} y={134} size={fireSize} />}

          {/* Cửa xả áp */}
          <Part sel={sel} onSel={setSel} id="vent" x={410} y={36} w={80} h={30}>
            <rect x="420" y="46" width="60" height="8" fill={ventOpen ? 'var(--power)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.5" />
            {[428, 440, 452, 464, 474].map((x) => <path key={x} d={ventOpen ? `M${x} 46L${x + 4} 38` : `M${x} 46V54`} stroke="var(--draw)" strokeWidth="1.4" />)}
            {ventOpen && <path d="M450 36V28M444 32L450 26L456 32" stroke="var(--power)" strokeWidth="2" fill="none" />}
          </Part>
          <text x="450" y="30" className={g.small} style={{ textAnchor: 'middle' }}>cửa xả áp</text>

          {/* Van gió */}
          <Part sel={sel} onSel={setSel} id="damper" x={96} y={36} w={72} h={30}>
            <rect x="100" y="46" width="64" height="8" fill="var(--surface-hi)" stroke="var(--draw)" strokeWidth="1.5" />
            {closeCmd && !cfg.damper
              ? <path d="M102 50H162" stroke="var(--ok)" strokeWidth="3" />
              : <path d={closeCmd && cfg.damper ? 'M104 56L160 42' : 'M132 42V58'} stroke={closeCmd && cfg.damper ? 'var(--alert)' : 'var(--draw)'} strokeWidth="3" />}
          </Part>
          <text x="132" y="30" className={g.small} style={{ textAnchor: 'middle' }}>van gió, CRAH</text>

          {/* Tường và cửa */}
          <path className={g.wall} d="M160 380H500V50H60V380H100" />
          <Part sel={sel} onSel={setSel} id="door" x={92} y={360} w={76} h={46}>
            {cfg.door ? (
              <g>
                <path d="M160 380V432" stroke="var(--alert)" strokeWidth="5" strokeLinecap="round" />
                <path d="M150 424L168 424L168 430Z" fill="var(--power)" />
                <text x="176" y="408" className={g.small} style={{ fill: 'var(--alert)' }}>cửa bị chèn mở</text>
              </g>
            ) : (
              <path d="M101 380H159" stroke="var(--primary-hi)" strokeWidth="5" strokeLinecap="round" />
            )}
          </Part>

          {/* Còi đèn */}
          {[[112, 362], [472, 362]].map(([x, y]) => (
            <Part sel={sel} onSel={setSel} key={x} id="sounder" x={x! - 12} y={y! - 12} w={24} h={24}>
              {alarmOn && <circle className={g.ring} cx={x} cy={y} r="7" />}
              <circle cx={x} cy={y} r="7" fill={alarmOn ? 'var(--alert)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.6" />
              <path d={`M${x! - 3} ${y! + 1}H${x! + 3}M${x} ${y! - 3}V${y! + 1}`} stroke={alarmOn ? '#fff' : 'var(--draw)'} strokeWidth="1.6" />
            </Part>
          ))}

          {/* Biển cảnh báo */}
          <Part sel={sel} onSel={setSel} id="sounder" x={170} y={390} w={130} h={26}>
            <rect className={signOn ? g.signOn : g.sign} x="172" y="392" width="126" height="22" rx="4" />
            <text x="235" y="407" className={`${g.signText} ${signOn ? g.signTextOn : ''}`}>XẢ KHÍ - KHÔNG VÀO</text>
          </Part>

          {/* Tủ xả khí */}
          <Part sel={sel} onSel={setSel} id="release" x={310} y={390} w={116} h={46}>
            <rect x="312" y="392" width="112" height="42" rx="5" fill="var(--surface-hi)" stroke="var(--draw)" strokeWidth="1.5" />
            <text x="368" y="425" className={g.digits} style={{ fontSize: stage === 'countdown' ? 22 : 15 }}>{dpHeadline}</text>
            <text x="318" y="403" className={g.small} style={{ fontSize: 10 }}>Tủ xả khí</text>
          </Part>
          <Part sel={sel} onSel={setSel} id="manual" x={436} y={394} w={32} h={34}>
            <circle cx="452" cy="411" r="11" fill="var(--alert)" stroke="#fff" strokeWidth="1.6" />
            <text x="452" y="415" className={g.small} style={{ textAnchor: 'middle', fill: '#fff', fontSize: 9, fontWeight: 800 }}>XẢ</text>
          </Part>
          <Part sel={sel} onSel={setSel} id="abort" x={170} y={340} w={34} h={34}>
            <circle cx="187" cy="357" r="11" fill={abortOn ? 'var(--power)' : 'var(--surface-hi)'} stroke="var(--power)" strokeWidth="2.2" />
            <text x="187" y="360" className={g.small} style={{ textAnchor: 'middle', fill: abortOn ? '#20170a' : 'var(--power-ink)', fontSize: 8, fontWeight: 800 }}>HỦY</text>
          </Part>

          {/* Phòng bình khí */}
          <rect x="520" y="50" width="130" height="200" fill="var(--surface)" stroke="var(--draw)" strokeWidth="4" />
          <text x="585" y="72" className={g.small} style={{ textAnchor: 'middle' }}>Phòng bình khí</text>
          <Part sel={sel} onSel={setSel} id="cylinders" x={524} y={84} w={122} h={130}>
            {[0, 1, 2, 3].map((i) => {
              const x = 530 + i * 30;
              return (
                <g key={i}>
                  <rect x={x} y="96" width="22" height="84" rx="9" fill="var(--surface-hi)" stroke="var(--draw)" strokeWidth="1.6" />
                  <rect x={x + 3} y={100 + 76 * dischFrac} width="16" height={Math.max(0, 76 * (1 - dischFrac))} rx="6" fill="var(--cooling)" opacity="0.8" />
                  <rect x={x + 6} y="88" width="10" height="8" fill="var(--draw)" />
                  <path d={`M${x + 11} 180V190`} stroke="var(--draw)" strokeWidth="2" />
                </g>
              );
            })}
            <path d="M541 190H631" stroke="var(--draw)" strokeWidth="2.4" />
          </Part>
          <path className={`${g.pipe} ${stage === 'discharge' ? g.pipeOn : ''}`} d="M541 190H500" />
          <text x="585" y="232" className={g.small} style={{ textAnchor: 'middle' }}>{a.name}</text>

          {/* Người */}
          {cfg.person && <Person x={px} y={py} bad={sim.pExposed && !sim.pOut} />}
          {cfg.person && !sim.pOut && sim.alarmAt === null && <text x={px} y={py + 46} className={g.small} style={{ textAnchor: 'middle' }}>người trong phòng</text>}

          {/* ===== MẶT CẮT ĐỨNG ===== */}
          <g transform="translate(690 0)">
            <text x="0" y="22" className={g.labelB}>Mặt cắt đứng</text>
            <rect x="0" y="62" width="300" height="68" fill="var(--beton-faint)" />
            <rect x="0" y="130" width="300" height="220" className={g.room} />
            <rect x="0" y="350" width="300" height="40" fill="var(--beton-faint)" />
            <rect x="0" y="130" width="300" height={clamp(lv.v * 3.2, 0, 150)} fill="var(--ink-faint)" opacity={clamp(lv.v / 60, 0, 0.5)} />
            <rect x="0" y="130" width="300" height="220" fill="var(--cooling)" opacity={agentOp} pointerEvents="none" />
            <path className={g.wall} d="M0 62V390M300 62V390" />
            <path d="M0 130H300" stroke="var(--line-strong)" strokeWidth="2" />
            <path d="M0 350H300" stroke="var(--line-strong)" strokeWidth="2" />
            <text x="150" y="80" className={g.small} style={{ textAnchor: 'middle' }}>khoảng hở trên trần giả</text>
            <text x="8" y="366" className={g.small}>dưới sàn nâng: đi cáp</text>

            {/* Racks mặt cắt */}
            {[40, 100, 160].map((x, i) => (
              <g key={x}>
                <rect className={`${g.rack} ${i === 1 && sim.fire > 0 ? g.rackHot : ''}`} x={x} y="230" width="44" height="120" rx="2" />
                {[244, 262, 280, 298, 316].map((y) => <path key={y} d={`M${x + 6} ${y}H${x + 38}`} stroke="var(--line-strong)" strokeWidth="1.2" />)}
              </g>
            ))}
            {sim.fire > 0 && <Flame x={122} y={232} size={fireSize} />}

            {/* Ống xả và đầu phun */}
            <path className={`${g.pipe} ${stage === 'discharge' ? g.pipeOn : ''}`} d="M0 96H300" />
            <Part sel={sel} onSel={setSel} id="nozzle" x={30} y={90} w={240} h={56}>
              {[60, 150, 240].map((x) => (
                <g key={x}>
                  <path d={`M${x} 96V126L${x - 6} 138H${x + 6}L${x} 126`} fill="var(--surface-hi)" stroke="var(--cooling)" strokeWidth="2" />
                  {stage === 'discharge' && <circle className={g.puff} cx={x} cy="140" r="6" />}
                </g>
              ))}
            </Part>

            {/* VESDA mặt cắt */}
            <path className={g.sample} d="M0 114H300" />
            <Part sel={sel} onSel={setSel} id="vesda" x={20} y={104} w={260} h={34}>
              {[90, 205].map((x) => <path key={x} d={`M${x} 114V128`} stroke="var(--draw)" strokeWidth="1.5" strokeDasharray="3 2" />)}
            </Part>

            {/* Đầu báo trần */}
            {[110, 230].map((x, i) => (
              <Part sel={sel} onSel={setSel} key={x} id="spot-ceiling" x={x - 12} y={128} w={24} h={26}>
                <path d={`M${x - 9} 130A9 9 0 0 0 ${x + 9} 130Z`} fill={(i === 0 ? sim.aSeen : sim.bSeen) ? 'var(--alert)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.6" />
              </Part>
            ))}
            <text x="170" y="170" className={g.small} style={{ textAnchor: 'middle' }}>đầu báo trần</text>

            {/* Đầu báo dưới sàn */}
            <Part sel={sel} onSel={setSel} id="spot-floor" x={120} y={356} w={130} h={32}>
              <path d="M127 372A9 9 0 0 0 145 372Z" fill={sim.aSeen || sim.bSeen ? 'var(--alert)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.6" />
              <path d="M8 382H180M8 387H180" stroke="var(--line-strong)" strokeWidth="1.4" />
              <text x="152" y="376" className={g.small}>đầu báo dưới sàn</text>
            </Part>
            {/* Cửa xả áp và van gió */}
            <Part sel={sel} onSel={setSel} id="vent" x={282} y={70} w={30} h={40}>
              <rect x="294" y="74" width="10" height="34" fill={ventOpen ? 'var(--power)' : 'var(--surface-hi)'} stroke="var(--draw)" strokeWidth="1.5" />
              {ventOpen && <path d="M306 91H322M316 85L322 91L316 97" stroke="var(--power)" strokeWidth="2" fill="none" />}
            </Part>
            <Part sel={sel} onSel={setSel} id="damper" x={-12} y={70} w={30} h={40}>
              <rect x="-4" y="74" width="10" height="34" fill="var(--surface-hi)" stroke="var(--draw)" strokeWidth="1.5" />
              <path d={closeCmd ? 'M-6 91H8' : 'M1 78V104'} stroke={closeCmd && cfg.damper ? 'var(--alert)' : closeCmd ? 'var(--ok)' : 'var(--draw)'} strokeWidth="3" />
            </Part>

            <text x="150" y="420" className={g.labelB} style={{ textAnchor: 'middle' }}>Nồng độ khí hiện tại: {sim.conc.toFixed(1)}%</text>
          </g>
        </svg>
      </div>

      {/* Bảng điều khiển */}
      <div className={g.deck}>
        <div className={g.deckRow}>
          <span className={g.deckTitle}>Chạy</span>
          <button type="button" className={`${g.btn} ${g.btnRun}`} onClick={() => (stage === 'done' ? (restart(), setPlaying(true)) : setPlaying((p) => !p))}>
            {stage === 'done' ? 'Chạy lại' : running ? 'Tạm dừng' : sim.t > 0 ? 'Chạy tiếp' : 'Chạy'}
          </button>
          <button type="button" className={g.btn} onClick={restart}>Làm lại</button>
          {[1, 2, 4].map((v) => (
            <button key={v} type="button" className={s.pill} aria-pressed={speed === v} onClick={() => setSpeed(v)}>Tốc độ {v}x</button>
          ))}
          <span className={g.hint}>Giai đoạn ngâm khí tự tua nhanh.</span>
        </div>
        <div className={g.deckRow}>
          <span className={g.deckTitle}>Thao tác của bạn</span>
          <button type="button" className={g.btn} disabled={stage === 'done'} onClick={() => doAct('inspect')}>Xem camera</button>
          <button type="button" className={`${g.btn} ${g.btnAbort}`} aria-pressed={abortOn} disabled={stage !== 'countdown'} onClick={() => setAbortHeld((v) => !v)}>
            {abortOn ? 'Đang giữ nút hủy (bấm để nhả)' : 'Giữ nút hủy (abort)'}
          </button>
          <button type="button" className={g.btn} disabled={stage !== 'alarm' && stage !== 'countdown'} onClick={() => doAct('reset')}>Reset tủ báo cháy</button>
          <button type="button" className={`${g.btn} ${g.btnManual}`} disabled={stage === 'discharge' || stage === 'soak' || stage === 'ventilate' || stage === 'done'} onClick={() => doAct('manual')}>Kéo nút xả tay</button>
          <button type="button" className={g.btn} disabled={stage !== 'ventilate' || sim.ventOn} onClick={() => doAct('vent')}>Thông gió phòng</button>
        </div>
        <p className={g.hint}>Nút hủy chỉ dùng được khi đang đếm ngược và là nút giữ: còn giữ thì đồng hồ dừng. Reset chỉ thành công khi đầu báo đã hết khói, và trong lúc đếm ngược thì phải đang giữ nút hủy. Người trong phòng nghe còi, sau khoảng {REACT_SEC} giây mới bắt đầu đi và cần khoảng {WALK_SEC} giây để ra tới cửa (số minh họa).</p>
      </div>

      {/* Số đo */}
      <div className={s.readout} style={{ paddingBottom: 0 }}>
        <div className={s.read}><span>Thời gian</span><strong>{mmss(sim.t)}</strong></div>
        <div className={s.read}>
          <span>Đồng hồ xả</span>
          <strong>{stage === 'countdown' ? `${Math.ceil(sim.remaining)}s` : stage === 'discharge' || stage === 'soak' || stage === 'ventilate' || (stage === 'done' && sim.dischAt !== null) ? 'Đã xả' : 'Chưa'}</strong>
        </div>
        <div className={s.read}><span>Quy mô đám cháy</span><strong style={{ color: sim.fire > 60 ? 'var(--alert)' : undefined }}>{Math.round(sim.fire)}%</strong></div>
        <div className={s.read}>
          <span>Khói (VESDA, vùng A, vùng B)</span>
          <strong style={{ fontSize: 'var(--step-1)' }}>{Math.round(lv.v)}, {Math.round(lv.a)}, {Math.round(lv.b)}</strong>
          <small>Báo động từ {ZONE}</small>
        </div>
        <div className={`${s.read} ${g.read}`}>
          <span>Giữ khí dự đoán</span>
          <strong className={holdOk ? g.ok : g.bad}>{hold >= 120 ? `${(hold / 60).toFixed(1)} phút` : `${Math.round(hold)} giây`}</strong>
          <small>{holdOk ? 'Đủ 10 phút ngâm' : 'Thiếu so với 10 phút ngâm'}</small>
        </div>
      </div>

      {/* Thẻ giai đoạn */}
      <div className={s.card} style={{ marginTop: 'var(--space-4)' }} aria-live="polite">
        <h5>{guide.title}</h5>
        <dl>
          <div><dt>Hệ thống đang làm gì</dt><dd>{guide.what}</dd></div>
          <div><dt>NOC làm gì</dt><dd>{guide.noc}</dd></div>
          <div><dt>Không làm</dt><dd>{guide.dont}</dd></div>
        </dl>
      </div>

      {outcome && (
        <div className={`${s.verdict} ${outcome.tone === 'ok' ? s.vOk : outcome.tone === 'bad' ? s.vBad : s.vWarn}`} aria-live="polite">
          Kết quả: {outcome.title}
          <span>{outcome.why}</span>
          {sim.pExposed && <span>Còn người trong phòng lúc xả khí. Đặt thời gian trễ đủ dài cho người ra kịp, và luôn kiểm đếm người trước khi để xả: an toàn người luôn đứng trước thiết bị.</span>}
          {sim.soakBroken && sim.outcome !== 'spread' && <span>Nồng độ đã tụt dưới mức dập cháy trước khi hết 10 phút ngâm. Độ kín của phòng được kiểm bằng phép thử quạt cửa (door fan test) trước khi nghiệm thu và theo định kỳ.</span>}
        </div>
      )}

      {part && (
        <div className={s.card} aria-live="polite">
          <h5>{part.name} <span style={{ color: 'var(--ink-faint)', fontWeight: 500, fontSize: '0.85em' }}>({part.en})</span></h5>
          <dl>
            <div><dt>Là gì</dt><dd>{part.is}</dd></div>
            <div><dt>Làm gì</dt><dd>{part.does}</dd></div>
            <div><dt>Nằm ở đâu</dt><dd>{part.where}</dd></div>
            <div><dt>Hỏng thì sao</dt><dd>{part.fail}</dd></div>
            <div><dt>NOC làm gì</dt><dd>{part.noc}</dd></div>
          </dl>
          {partLink && <Link className={g.partLink} to={partLink}>Xem trong phòng PCCC và khí chữa cháy</Link>}
        </div>
      )}

      <div className={g.logHead}>Nồng độ khí trong phòng so với ba mốc: mức dập cháy, mức thiết kế, giới hạn cho người</div>
      <div className={g.chartBox}><Chart run={run} cfg={cfg} /></div>

      <div className={g.logHead}>Nhật ký sự kiện (như màn hình giám sát NOC thấy)</div>
      <ol className={g.log} aria-label="Nhật ký sự kiện">
        {[...sim.events].reverse().map((e, i) => (
          <li key={`${e.t}-${i}`} data-tone={e.tone}><time>{mmss(e.t)}</time><span>{e.text}</span></li>
        ))}
      </ol>

      <div className={s.card}>
        <h5>Loại khí đang chọn: {a.name} ({a.chem})</h5>
        <table className={g.agentTable}>
          <tbody>
            <tr><th>Nhóm</th><td>{a.kind === 'halocarbon' ? 'Khí sạch hóa học (halocarbon): hấp thụ nhiệt, cắt phản ứng cháy' : 'Khí trơ (inert gas): hạ nồng độ oxy'}</td></tr>
            <tr><th>Nồng độ thiết kế và tối thiểu để dập (minh họa)</th><td>{a.design}% thiết kế, {a.min}% tối thiểu cho đám cháy loại A</td></tr>
            <tr><th>Giới hạn cho người (NOAEL, LOAEL)</th><td>{a.noael}% không thấy tác hại, {a.loael === null ? 'chưa xác định mức bắt đầu thấy tác hại' : `${a.loael}% bắt đầu thấy tác hại`}</td></tr>
            <tr><th>Thời gian xả</th><td>{a.dischargeSec} giây ({a.kind === 'halocarbon' ? 'khí sạch hóa học xả rất nhanh' : 'khí trơ xả chậm hơn nhiều'})</td></tr>
            <tr><th>Bình chứa</th><td>{a.pressure}</td></tr>
            <tr><th>Môi trường</th><td>{a.env}</td></tr>
            <tr><th>Ghi chú</th><td>{a.note}</td></tr>
          </tbody>
        </table>
      </div>

      <p className={g.foot}>Mô hình giáo dục đơn giản hóa, không phải tính toán thiết kế. Nồng độ, thời gian trễ, thời gian ngâm 10 phút, tốc độ cháy và tốc độ rò là số điển hình cần đối chiếu với tiêu chuẩn hiện hành (như NFPA 2001, EN 15004, TCVN) và hồ sơ thiết kế của cơ sở. Cách nút hủy hoạt động khác nhau theo tủ điều khiển và tiêu chuẩn: hãy đọc hướng dẫn ngay tại cửa phòng thật. Thiết kế và nghiệm thu hệ thống chữa cháy do đơn vị có chứng nhận thực hiện theo quy định PCCC của Việt Nam.</p>
    </div>
  );
}
