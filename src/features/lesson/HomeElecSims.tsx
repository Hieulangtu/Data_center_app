// Mô phỏng điện dân dụng: công tắc và đèn, đo ổ cắm, khởi động từ, tìm lỗi.
import { useState } from 'react';
import s from './Sim.module.css';
import h from './HomeElecSims.module.css';
import { penLights, starter, switchState, voltsBetween } from '../../lib/homeElec.ts';
import type { Hole, SocketFault, SwitchMode } from '../../lib/homeElec.ts';
import { FAULTS } from './homeFaults.ts';

const Wire = ({ d, live }: { d: string; live: boolean }) => <path d={d} className={live ? s.wireOn : s.wireOff} />;
const Term = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="5" className={h.term} />;

const MODES: { id: SwitchMode; label: string }[] = [
  { id: 'one', label: 'Một công tắc (đúng)' },
  { id: 'one-wrong', label: 'Công tắc ở dây nguội (sai)' },
  { id: 'stair', label: 'Đèn cầu thang' },
];

export function HomeSwitch() {
  const [mode, setMode] = useState<SwitchMode>('one');
  const [s1, setS1] = useState(false);
  const [s2, setS2] = useState(false);
  const r = switchState(mode, s1, s2);
  const stair = mode === 'stair';
  const wrong = mode === 'one-wrong';
  const sw = (x: number, on: boolean, set: (v: boolean) => void, name: string) => (
    <g className={h.hit} role="switch" tabIndex={0} aria-checked={on} aria-label={name}
      onClick={() => set(!on)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!on); } }}>
      <rect x={x - 14} y="44" width="108" height="132" rx="10" className={h.box} />
      <text x={x + 40} y="166" className={s.tSub}>{name}</text>
    </g>
  );
  return (
    <figure className={s.sim}>
      <div className={s.head}>
        <h4>Công tắc và đèn: điện đi đâu</h4>
        <p>Bấm vào công tắc. Nét sáng chạy là đoạn dây đang có điện pha so với đất.</p>
      </div>
      <div className={s.controls} role="group" aria-label="Kiểu đấu">
        {MODES.map((m) => (<button key={m.id} type="button" className={s.pill} aria-pressed={mode === m.id} onClick={() => { setMode(m.id); setS1(false); setS2(false); }}>{m.label}</button>))}
      </div>
      <div className={h.scroll}>
        <svg viewBox="0 0 640 260" className={h.svg} role="group" aria-label={`Sơ đồ đấu đèn. Đèn đang ${r.lampOn ? 'sáng' : 'tắt'}.`}>
          <text x="12" y="80" className={h.label}>L (pha)</text>
          <text x="12" y="234" className={h.label}>N (nguội)</text>
          {stair ? (
            <>
              {sw(120, s1, setS1, 'Công tắc tầng 1')}
              {sw(330, s2, setS2, 'Công tắc tầng 2')}
              <Wire d="M70 100 H130" live />
              <Wire d="M190 80 H340" live={!s1} />
              <Wire d="M190 120 H340" live={s1} />
              <Wire d="M400 100 H520 V125" live={r.lampOn} />
              <Wire d={s1 ? 'M130 100 L190 120' : 'M130 100 L190 80'} live />
              <Wire d={s2 ? 'M400 100 L340 120' : 'M400 100 L340 80'} live={r.lampOn} />
              <Term x={130} y={100} /><Term x={190} y={80} /><Term x={190} y={120} />
              <Term x={340} y={80} /><Term x={340} y={120} /><Term x={400} y={100} />
              <Wire d="M70 230 H520 V175" live={false} />
            </>
          ) : wrong ? (
            <>
              <Wire d="M70 75 H520 V125" live />
              <Wire d="M520 175 V230 H340" live={!r.lampOn} />
              {sw(250, s1, setS1, 'Công tắc')}
              <Wire d={s1 ? 'M340 100 L260 100' : 'M340 100 L268 68'} live={false} />
              <Wire d="M340 100 V230" live={!r.lampOn} />
              <Wire d="M260 100 H230 V230 H70" live={false} />
              <Term x={260} y={100} /><Term x={340} y={100} />
            </>
          ) : (
            <>
              <Wire d="M70 75 H180 V100 H260" live />
              {sw(250, s1, setS1, 'Công tắc')}
              <Wire d={s1 ? 'M260 100 L340 100' : 'M260 100 L328 68'} live={s1} />
              <Wire d="M340 100 H520 V125" live={r.lampOn} />
              <Wire d="M70 230 H520 V175" live={false} />
              <Term x={260} y={100} /><Term x={340} y={100} />
            </>
          )}
          <circle cx="520" cy="150" r="25" className={r.lampOn ? h.lampOn : h.lamp} />
          <path d="M506 136 L534 164 M534 136 L506 164" className={h.filament} />
          <text x="556" y="155" className={h.label}>{r.lampOn ? 'Sáng' : 'Tắt'}</text>
        </svg>
      </div>
      <div className={`${s.verdict} ${!r.lampOn && r.holderLive ? s.vBad : s.vOk}`} aria-live="polite">
        {!r.lampOn && r.holderLive
          ? <>Đèn tắt nhưng đui đèn vẫn có điện<span>Thay bóng lúc này có thể bị giật. Công tắc phải cắt dây pha, không phải dây nguội.</span></>
          : r.lampOn
            ? <>Đèn sáng<span>{stair ? 'Cả hai công tắc đang chọn cùng một dây chuyển mạch. Đổi một trong hai là đèn tắt.' : 'Dây pha đi qua công tắc đến đèn rồi về dây nguội.'}</span></>
            : <>Đèn tắt, đui đèn không còn điện pha<span>{stair ? 'Hai công tắc chọn hai dây khác nhau nên mạch hở.' : 'Đây là cách đấu đúng. Trước khi sửa vẫn phải cắt aptomat và thử lại.'}</span></>}
      </div>
    </figure>
  );
}

const FAULT_LIST: { id: SocketFault; name: string; meaning: string }[] = [
  { id: 'none', name: 'Ổ tốt', meaning: 'L-N và L-PE khoảng 220 V, N-PE gần 0 V, bút chỉ sáng ở lỗ L.' },
  { id: 'broken-l', name: 'Đứt dây pha', meaning: 'Không lỗ nào có điện áp, bút không sáng. Kiểm tra aptomat rồi mối nối dây pha.' },
  { id: 'broken-n', name: 'Đứt trung tính', meaning: 'L-N bằng 0 nhưng cả hai lỗ đều có điện so với đất. Rất dễ tưởng nhầm là mất điện.' },
  { id: 'broken-pe', name: 'Mất nối đất', meaning: 'Thiết bị vẫn chạy nên khó phát hiện; chỉ đo L-PE mới thấy. Vỏ máy không còn được bảo vệ.' },
  { id: 'swapped', name: 'Đấu ngược L và N', meaning: 'L-N vẫn 220 V; phải đo với đất hoặc dùng bút thử mới phát hiện.' },
];
const PAIRS: [Hole, Hole][] = [['L', 'N'], ['L', 'PE'], ['N', 'PE']];
const HOLES: { id: Hole; x: number; y: number }[] = [{ id: 'L', x: 74, y: 100 }, { id: 'N', x: 166, y: 100 }, { id: 'PE', x: 120, y: 156 }];
const shuffled = () => FAULT_LIST[Math.floor(Math.random() * FAULT_LIST.length)].id;

export function HomeMeter() {
  const [fault, setFault] = useState<SocketFault>(shuffled);
  const [pair, setPair] = useState<[Hole, Hole] | null>(null);
  const [pen, setPen] = useState<Hole | null>(null);
  const [guess, setGuess] = useState<SocketFault | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const add = (line: string) => setLog((l) => (l.includes(line) ? l : [...l, line]));
  const measure = (p: [Hole, Hole]) => { setPair(p); setPen(null); add(`Đo ${p[0]}-${p[1]}: ${voltsBetween(fault, ...p)} V`); };
  const test = (x: Hole) => { setPen(x); setPair(null); add(`Bút thử lỗ ${x}: ${penLights(fault, x) ? 'sáng' : 'không sáng'}`); };
  const again = () => { setFault(shuffled()); setPair(null); setPen(null); setGuess(null); setLog([]); };
  const truth = FAULT_LIST.find((f) => f.id === fault)!;
  return (
    <figure className={s.sim}>
      <div className={s.head}>
        <h4>Đo ổ cắm: tìm ra lỗi bằng đồng hồ và bút thử</h4>
        <p>Ổ này được chọn ngẫu nhiên trong năm tình trạng, cùng nhánh đang có một bóng đèn bật. Đo rồi kết luận.</p>
      </div>
      <div className={h.bench}>
        <svg viewBox="0 0 240 220" className={h.socket} role="group" aria-label="Ổ cắm ba lỗ, bấm vào lỗ để thử bút">
          <rect x="24" y="44" width="192" height="156" rx="20" className={h.box} />
          {HOLES.map((o) => (
            <g key={o.id} className={h.hit} role="button" tabIndex={0} aria-label={`Thử bút vào lỗ ${o.id}`}
              onClick={() => test(o.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); test(o.id); } }}>
              <circle cx={o.x} cy={o.y} r="22" className={pair?.includes(o.id) ? h.holeOn : h.hole} />
              <text x={o.x} y={o.y + 5} className={s.tLabel}>{o.id}</text>
              {pen === o.id && <circle cx={o.x + 18} cy={o.y - 18} r="8" className={penLights(fault, o.id) ? h.penOn : h.penOff} />}
            </g>
          ))}
          <text x="120" y="28" className={s.tSub}>Bấm vào lỗ để thử bút điện</text>
        </svg>
        <div className={h.meter}>
          <output aria-live="polite">{pair ? `${voltsBetween(fault, ...pair)} V` : '--- V'}</output>
          <span>Thang đo V xoay chiều</span>
          <div className={h.row}>{PAIRS.map((p) => (<button key={p.join('')} type="button" className={s.pill} aria-pressed={pair?.join('') === p.join('')} onClick={() => measure(p)}>Đo {p[0]}-{p[1]}</button>))}</div>
          {log.length > 0 && <ul>{log.map((l) => <li key={l}>{l}</li>)}</ul>}
        </div>
      </div>
      <div className={s.controls} role="group" aria-label="Kết luận">
        {FAULT_LIST.map((f) => (<button key={f.id} type="button" className={s.pill} aria-pressed={guess === f.id} onClick={() => setGuess(f.id)}>{f.name}</button>))}
      </div>
      <div className={`${s.verdict} ${guess === null ? s.vWarn : guess === fault ? s.vOk : s.vBad}`} aria-live="polite">
        {guess === null ? <>Chưa kết luận<span>Đo đủ ba cặp và thử bút trước khi chọn.</span></>
          : guess === fault ? <>Đúng: {truth.name}<span>{truth.meaning}</span></>
            : <>Chưa đúng<span>Đối chiếu lại số đo: điện áp giữa từng cặp và lỗ nào làm bút sáng.</span></>}
      </div>
      <div className={s.controls}><button type="button" className={s.pill} onClick={again}>Đổi ổ cắm khác</button></div>
      <div className={s.gap} />
    </figure>
  );
}

export function HomeMotor() {
  const [power, setPower] = useState(true);
  const [selfHold, setSelfHold] = useState(true);
  const [tripped, setTripped] = useState(false);
  const [start, setStart] = useState(false);
  const [stop, setStop] = useState(false);
  const [held, setHeld] = useState(false);
  const inputs = { power, selfHold, tripped, startPressed: start, stopPressed: stop };
  // Cuộn hút nhớ trạng thái trước đó nên tính lại ngay khi đầu vào đổi
  const on = starter(held, inputs);
  if (on !== held) setHeld(on);

  const push = (set: (v: boolean) => void) => ({
    onPointerDown: () => set(true),
    onPointerUp: () => set(false),
    onPointerLeave: () => set(false),
    onPointerCancel: () => set(false),
    onKeyDown: (e: { key: string; preventDefault: () => void }) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(true); } },
    onKeyUp: () => set(false),
    onBlur: () => set(false),
  });
  const afterStop = power && !stop;
  const afterStart = afterStop && (start || (selfHold && on));
  return (
    <figure className={s.sim}>
      <div className={s.head}>
        <h4>Khởi động từ tự giữ cho máy bơm</h4>
        <p>Giữ nút ON hoặc OFF như nút thật (nhả tay là nút bật lại). Thử tắt tiếp điểm tự giữ, cho rơ-le nhiệt tác động, rồi cắt và có điện lại.</p>
      </div>
      <div className={h.scroll}>
        <svg viewBox="0 0 640 240" className={h.svg} role="img" aria-label={`Mạch điều khiển. Động cơ đang ${on ? 'chạy' : 'dừng'}.`}>
          <text x="12" y="65" className={h.label}>L</text>
          <Wire d="M30 60 H90" live={power} />
          <Wire d="M150 60 H220" live={afterStop} />
          <Wire d="M280 60 H390" live={afterStart} />
          <Wire d="M450 60 H500" live={afterStart && !tripped} />
          <Wire d="M560 60 H610 V150 H30" live={false} />
          <text x="12" y="155" className={h.label}>N</text>
          <Wire d="M200 60 V112 H220" live={afterStop} />
          <Wire d="M280 112 H300 V60" live={selfHold && on} />
          <rect x="90" y="42" width="60" height="36" rx="6" className={stop ? h.holeOn : h.box} /><text x="120" y="65" className={s.tLabel}>OFF</text>
          <rect x="220" y="42" width="60" height="36" rx="6" className={start ? h.holeOn : h.box} /><text x="250" y="65" className={s.tLabel}>ON</text>
          <rect x="220" y="94" width="60" height="36" rx="6" className={selfHold ? (on ? h.holeOn : h.box) : h.off} /><text x="250" y="117" className={s.tLabel}>K</text>
          <rect x="390" y="42" width="60" height="36" rx="6" className={tripped ? h.bad : h.box} /><text x="420" y="65" className={s.tLabel}>RN</text>
          <circle cx="530" cy="60" r="28" className={on ? h.holeOn : h.hole} /><text x="530" y="65" className={s.tLabel}>K</text>
          <text x="250" y="148" className={s.tSub}>tiếp điểm tự giữ</text>
          <text x="420" y="28" className={s.tSub}>rơ-le nhiệt</text>
          <text x="530" y="20" className={s.tSub}>cuộn hút</text>
          <circle cx="320" cy="200" r="28" className={on ? h.lampOn : h.hole} /><text x="320" y="205" className={s.tLabel}>M</text>
          <text x="370" y="205" className={h.label}>{on ? 'Động cơ đang chạy' : 'Động cơ dừng'}</text>
        </svg>
      </div>
      <div className={s.controls}>
        <button type="button" className={`${s.pill} ${h.push}`} aria-pressed={start} {...push(setStart)}>Giữ nút ON</button>
        <button type="button" className={`${s.pill} ${h.push}`} aria-pressed={stop} {...push(setStop)}>Giữ nút OFF</button>
        <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={tripped} onClick={() => setTripped(!tripped)}>{tripped ? 'Reset rơ-le nhiệt' : 'Cho quá tải'}</button>
        <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={!power} onClick={() => setPower(!power)}>{power ? 'Cắt nguồn' : 'Có điện lại'}</button>
        <button type="button" className={s.pill} aria-pressed={selfHold} onClick={() => setSelfHold(!selfHold)}>Tiếp điểm tự giữ: {selfHold ? 'có đấu' : 'không đấu'}</button>
      </div>
      <div className={`${s.verdict} ${tripped || !power ? s.vWarn : s.vOk}`} aria-live="polite">
        {!power ? <>Mất nguồn<span>Cuộn hút nhả. Khi có điện lại động cơ không tự chạy, phải bấm ON: đây là điểm an toàn của mạch tự giữ.</span></>
          : tripped ? <>Rơ-le nhiệt đã cắt<span>Tìm lý do quá tải (kẹt, mất nước, tụ hỏng) trước khi reset.</span></>
            : on ? <>Đang chạy<span>{selfHold ? 'Nhả nút ON, dòng vẫn tới cuộn hút qua tiếp điểm K.' : 'Chỉ chạy khi còn giữ nút.'}</span></>
              : <>Đang dừng<span>Bấm và nhả nút ON để thử.</span></>}
      </div>
    </figure>
  );
}

export function HomeFault() {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<string[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const f = FAULTS[i];
  const go = (n: number) => { setI(n); setSeen([]); setPick(null); };
  const chosen = pick === null ? null : f.options[pick];
  return (
    <figure className={s.sim}>
      <div className={s.head}>
        <h4>Tìm lỗi trong nhà</h4>
        <p>Đọc triệu chứng, chọn phép kiểm tra nên làm, rồi kết luận. Mọi phép đo thông mạch, cách điện đều làm khi đã cắt điện.</p>
      </div>
      <div className={s.controls} role="group" aria-label="Tình huống">
        {FAULTS.map((x, n) => (<button key={x.id} type="button" className={s.pill} aria-pressed={n === i} onClick={() => go(n)}>Ca {n + 1}</button>))}
      </div>
      <div className={h.case}>
        <h5>{f.title}</h5>
        <p>{f.symptom}</p>
        <ul>
          {f.checks.map((c) => (
            <li key={c.label}>
              <button type="button" aria-expanded={seen.includes(c.label)} onClick={() => setSeen((v) => (v.includes(c.label) ? v : [...v, c.label]))}>{c.label}</button>
              {seen.includes(c.label) && <p>{c.result}</p>}
            </li>
          ))}
        </ul>
        <h5>Bạn kết luận gì?</h5>
        <ul>
          {f.options.map((o, n) => (
            <li key={o.t}><button type="button" aria-pressed={pick === n} onClick={() => setPick(n)}>{o.t}</button></li>
          ))}
        </ul>
      </div>
      {chosen && (
        <div className={`${s.verdict} ${chosen.right ? s.vOk : s.vBad}`} aria-live="polite">
          {chosen.right ? 'Đúng' : 'Chưa đúng'}
          <span>{chosen.why}</span>
          {chosen.right && <span>Xử lý: {f.fix}</span>}
        </div>
      )}
      <div className={s.gap} />
    </figure>
  );
}
