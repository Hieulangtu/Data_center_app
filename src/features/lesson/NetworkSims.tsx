import { useState } from 'react';
import { Defs } from './PowerSims.tsx';
import s from './Sim.module.css';

const NET = 'var(--network)';
const glow = (c: string) => ({ stroke: c, filter: `drop-shadow(0 0 4px ${c})` });

const SPINE_X = [150, 350, 550, 750];
const LEAF_X = [150, 350, 550, 750];
const SPINE_Y = 40;
const LEAF_Y = 175;
const SRV_Y = 318;
const NW = 112;
const NH = 54;
const GBPS = 100;

/** Spine-leaf: bấm vào spine, leaf hoặc từng liên kết để làm hỏng và xem các đường ECMP còn lại. */
export function SpineLeaf() {
  const [spineDown, setSpineDown] = useState<number[]>([]);
  const [leafDown, setLeafDown] = useState<number[]>([]);
  const [linkDown, setLinkDown] = useState<string[]>([]);
  const [dual, setDual] = useState(false);

  const toggle = <T,>(list: T[], v: T, set: (l: T[]) => void) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const lk = (l: number, sp: number) => `${l}-${sp}`;
  const leavesA = dual ? [0, 1] : [0];
  const leavesB = dual ? [2, 3] : [3];

  const paths: { la: number; sp: number; lb: number }[] = [];
  for (const la of leavesA) {
    if (leafDown.includes(la)) continue;
    for (const lb of leavesB) {
      if (leafDown.includes(lb)) continue;
      for (let sp = 0; sp < 4; sp++) {
        if (spineDown.includes(sp) || linkDown.includes(lk(la, sp)) || linkDown.includes(lk(lb, sp))) continue;
        paths.push({ la, sp, lb });
      }
    }
  }
  const baseline = leavesA.length * leavesB.length * 4;
  const pct = Math.round((paths.length / baseline) * 100);
  const failures = spineDown.length + leafDown.length + linkDown.length;
  const verdictCls = paths.length === 0 ? s.vBad : paths.length < baseline ? s.vWarn : s.vOk;

  const reset = () => { setSpineDown([]); setLeafDown([]); setLinkDown([]); };
  const preset = (sp: number[], lf: number[], lnk: string[]) => { setSpineDown(sp); setLeafDown(lf); setLinkDown(lnk); };

  const activeLinks = new Set(paths.flatMap((p) => [lk(p.la, p.sp), lk(p.lb, p.sp)]));
  const node = (x: number, y: number, label: string, sub: string, down: boolean, onClick: () => void, aria: string) => (
    <g key={label} className={s.nodeBtn} role="button" tabIndex={0} aria-pressed={down} aria-label={aria} onClick={onClick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}>
      <rect x={x - NW / 2} y={y} width={NW} height={NH} rx="10" fill="url(#sl-g)" stroke={down ? 'var(--alert)' : 'var(--ok)'} strokeWidth="1.7" strokeDasharray={down ? '5 4' : undefined} filter="url(#sl-sh)" opacity={down ? 0.7 : 1} />
      <text x={x} y={y + 24} className={s.tLabel}>{label}</text>
      <text x={x} y={y + 42} className={s.tSub} style={{ fill: down ? 'var(--alert)' : 'var(--ok)' }}>{down ? 'Đã hỏng' : sub}</text>
    </g>
  );

  return (
    <div className={s.sim}>
      <div className={s.head}>
        <h4>Spine-leaf: nhiều đường song song và cách mạng chịu lỗi</h4>
        <p>Máy chủ A gửi cho máy chủ B. Bấm vào một spine, một leaf hoặc một liên kết để làm hỏng nó, rồi xem còn bao nhiêu đường và bao nhiêu băng thông. Mỗi liên kết leaf-spine là 100 Gb/s.</p>
      </div>
      <div className={s.stage}>
        <svg viewBox="0 0 900 400" className={s.svg} role="group" aria-label="Sơ đồ spine-leaf gồm bốn spine, bốn leaf và hai máy chủ A và B">
          <Defs id="sl" />
          <text x="24" y="30" className={s.tTiny}>Lớp spine</text>
          <text x="24" y="165" className={s.tTiny}>Lớp leaf (ToR)</text>
          <text x="24" y="308" className={s.tTiny}>Máy chủ</text>
          {/* liên kết leaf-spine */}
          {LEAF_X.map((lx, l) => <g key={l}>{SPINE_X.map((sx, sp) => {
            const key = lk(l, sp);
            const off = linkDown.includes(key) || leafDown.includes(l) || spineDown.includes(sp);
            const onPath = activeLinks.has(key);
            const toggleLink = () => toggle(linkDown, key, setLinkDown);
            return (
              <g key={key} role="button" tabIndex={0} aria-pressed={linkDown.includes(key)} aria-label={`Liên kết leaf ${l + 1} đến spine ${sp + 1}${linkDown.includes(key) ? ', đang đứt' : ''}`} className={s.nodeBtn} onClick={toggleLink} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleLink(); } }}>
                <line x1={sx} y1={SPINE_Y + NH} x2={lx} y2={LEAF_Y} stroke="transparent" strokeWidth="14" />
                <line x1={sx} y1={SPINE_Y + NH} x2={lx} y2={LEAF_Y} className={off ? s.wireOff : onPath ? s.wireOn : s.wireOff} style={off ? { stroke: 'var(--alert)', opacity: 0.5 } : onPath ? glow(NET) : { stroke: 'var(--line-strong)', strokeDasharray: 'none' }} strokeWidth={onPath ? 3 : 1.5} />
              </g>
            );
          })}</g>)}
          {/* liên kết máy chủ */}
          {leavesA.map((l) => <line key={`a${l}`} x1={250} y1={SRV_Y} x2={LEAF_X[l]} y2={LEAF_Y + NH} className={s.wireOn} style={leafDown.includes(l) ? { stroke: 'var(--alert)', opacity: 0.4, animation: 'none' } : glow(NET)} strokeWidth="2.5" />)}
          {leavesB.map((l) => <line key={`b${l}`} x1={650} y1={SRV_Y} x2={LEAF_X[l]} y2={LEAF_Y + NH} className={s.wireOn} style={leafDown.includes(l) ? { stroke: 'var(--alert)', opacity: 0.4, animation: 'none' } : glow(NET)} strokeWidth="2.5" />)}
          {SPINE_X.map((x, i) => node(x, SPINE_Y, `Spine ${i + 1}`, 'Đang chạy', spineDown.includes(i), () => toggle(spineDown, i, setSpineDown), `Spine ${i + 1}, ${spineDown.includes(i) ? 'đã hỏng' : 'đang chạy'}`))}
          {LEAF_X.map((x, i) => node(x, LEAF_Y, `Leaf ${i + 1}`, 'Đang chạy', leafDown.includes(i), () => toggle(leafDown, i, setLeafDown), `Leaf ${i + 1}, ${leafDown.includes(i) ? 'đã hỏng' : 'đang chạy'}`))}
          {[{ x: 250, n: 'Máy chủ A' }, { x: 650, n: 'Máy chủ B' }].map((m) => (
            <g key={m.n}>
              <rect x={m.x - 60} y={SRV_Y} width="120" height="44" rx="8" fill="url(#sl-g)" stroke="var(--network)" strokeWidth="1.7" filter="url(#sl-sh)" />
              <text x={m.x} y={SRV_Y + 27} className={s.tLabel}>{m.n}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Chọn tình huống">
        <button type="button" className={s.pill} aria-pressed={failures === 0} onClick={reset}>Bình thường</button>
        <button type="button" className={s.pill} aria-pressed={spineDown.length === 1 && failures === 1} onClick={() => preset([1], [], [])}>Mất 1 spine</button>
        <button type="button" className={s.pill} aria-pressed={spineDown.length === 3 && failures === 3} onClick={() => preset([0, 1, 2], [], [])}>Mất 3 spine</button>
        <button type="button" className={s.pill} aria-pressed={linkDown.length === 1 && failures === 1} onClick={() => preset([], [], [lk(0, 2)])}>Đứt 1 liên kết</button>
        <button type="button" className={s.pill} aria-pressed={leafDown.length === 1 && failures === 1 && leafDown[0] === 0} onClick={() => preset([], [0], [])}>Mất leaf của máy chủ A</button>
        <button type="button" className={s.pill} aria-pressed={dual} onClick={() => setDual(!dual)}>Máy chủ nối 2 leaf (MLAG, vPC)</button>
      </div>
      <div className={s.readout}>
        <div className={s.read}><span>Số đường ECMP đang dùng</span><strong style={{ color: paths.length === 0 ? 'var(--alert)' : paths.length < baseline ? 'var(--power)' : 'var(--ok)' }}>{paths.length} / {baseline}</strong><span>giữa A và B</span></div>
        <div className={s.read}><span>Băng thông tối đa A đến B</span><strong>{paths.length * GBPS} Gb/s</strong><span>bình thường {baseline * GBPS} Gb/s</span></div>
        <div className={s.read}><span>Dung lượng còn lại</span><strong style={{ color: pct === 100 ? 'var(--ok)' : pct === 0 ? 'var(--alert)' : 'var(--power)' }}>{pct}%</strong><span>so với khi khỏe</span></div>
      </div>
      <div className={`${s.verdict} ${verdictCls}`}>
        {paths.length === 0 ? 'Máy chủ A và B không còn đường đến nhau' : paths.length < baseline ? `Vẫn thông, nhưng dung lượng giảm còn ${pct}%` : 'Mọi đường đều khỏe'}
        <span>
          {paths.length === 0 && !dual && 'Khi máy chủ chỉ nối một leaf, mất leaf đó là mất máy chủ, dù các spine vẫn khỏe. Đó là lý do máy chủ quan trọng nối hai leaf. '}
          {paths.length === 0 && dual && 'Cả hai leaf phía một máy chủ đều hỏng, hoặc không còn spine nào nối được hai phía. Cần xem dự phòng ở cả hai lớp. '}
          {paths.length > 0 && paths.length < baseline && 'Lưu lượng tự dồn sang các đường còn lại nhờ ECMP, không cần thao tác tay. Các đường còn lại chịu tải nhiều hơn nên nghẽn nếu thiết kế không chừa dư. '}
          {paths.length === baseline && 'Bốn spine chia đều lưu lượng nhiều luồng. Thử làm hỏng một thành phần để thấy ảnh hưởng. '}
          {dual && 'Hai leaf trông như một thiết bị đối với máy chủ nhờ MLAG hoặc vPC. '}
          NOC cần ghi nhận mất dự phòng ngay cả khi người dùng chưa thấy ảnh hưởng, vì lần hỏng kế tiếp mới gây sự cố.
        </span>
      </div>
    </div>
  );
}
