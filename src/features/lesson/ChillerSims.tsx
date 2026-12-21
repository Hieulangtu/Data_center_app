import { useState } from 'react';
import { Defs } from './PowerSims.tsx';
import { ST_COLOR } from './simShared.ts';
import type { St } from './simShared.ts';
import s from './Sim.module.css';

const COLD = 'var(--cooling)';
const HOT = 'var(--alert)';
const glow = (c: string) => ({ stroke: c, filter: `drop-shadow(0 0 4px ${c})` });

/** Hệ số COP minh họa theo mức tải (máy ly tâm có biến tần): cao nhất quanh tải trung bình. Không phải số đo của máy thật. */
const copAt = (load: number) => 7.2 - 5 * (load - 0.7) ** 2;

/* ---------- 1. Một chiller chạy từ lúc khởi động đến lúc dừng ---------- */
interface Stage { label: string; title: string; what: string; why: string; stuck: string }
const STAGES: Stage[] = [
  { label: 'Đang dừng', title: 'Đang dừng, sẵn sàng', what: 'Máy nén không chạy. Áp suất ở hai bình đã cân bằng với nhau vì môi chất lan đều khi không có ai nén. Các bơm và tháp chưa chạy. Chiller chỉ được gọi khi nước lạnh cấp cao hơn giá trị cài đặt (setpoint) và hệ thống cần thêm công suất. Chiller dự phòng N+1 nằm ở trạng thái này gần như cả ngày.', why: 'Máy dự phòng phải sẵn sàng chứ không phải đang chạy. "Sẵn sàng" nghĩa là không có lỗi tồn đọng và đã sẵn sàng nhận lệnh.', stuck: 'Máy báo Standby mà không được gọi chạy: xem chế độ Local hay Remote, Auto hay Manual, và danh sách lỗi đang khóa (lockout) trên màn hình.' },
  { label: 'Điều kiện cho phép', title: 'Bộ điều khiển kiểm tra điều kiện cho phép', what: 'Trước khi cho chạy, bộ điều khiển kiểm một chuỗi điều kiện gọi là permissives (interlock): không có lỗi tồn đọng, điện đủ pha và điện áp, công tắc ở chế độ tự động, dầu đã đủ nhiệt (máy có dầu), nhiệt độ nước không quá thấp, và bộ đếm chống khởi động liên tục (anti-short-cycle) đã hết.', why: 'Máy nén là bộ phận đắt nhất. Khởi động liên tục làm cuộn dây quá nóng, nên máy bắt buộc nghỉ một khoảng sau mỗi lần dừng.', stuck: 'Máy "chờ" mà không phải lỗi: thường là anti-short-cycle, cứ chờ hết giờ. Máy "lockout" thì phải đọc mã lỗi và xử lý nguyên nhân rồi mới reset.' },
  { label: 'Nước giải nhiệt và tháp', title: 'Chạy bơm nước giải nhiệt và tháp', what: 'Van cô lập mở, bơm nước giải nhiệt chạy, tháp mở van và chạy quạt theo nhiệt độ. Nước phải chảy qua bình ngưng trước để có nơi thải nhiệt cho môi chất. Nước giải nhiệt chưa nóng vì chưa có nhiệt nào chuyển sang.', why: 'Máy nén chạy khi bình ngưng không có nước thì áp suất ngưng tăng rất nhanh và máy ngắt vì áp cao.', stuck: 'Bơm không chạy (cầu dao, biến tần lỗi), van chưa mở hết (công tắc hành trình), tháp thiếu nước bù hoặc phao hỏng. Xem trạng thái từng thiết bị trên BMS trước khi nghi chiller.' },
  { label: 'Nước lạnh và flow switch', title: 'Chạy bơm nước lạnh, xác nhận có lưu lượng', what: 'Bơm nước lạnh chạy. Công tắc lưu lượng (flow switch) ở bình bay hơi và bình ngưng xác nhận nước đang chảy. Chỉ khi cả hai có tín hiệu thì bộ điều khiển mới cho máy nén chạy. Lúc này nước lạnh chưa lạnh, còn ở nhiệt độ hồi.', why: 'Nước đứng yên trong bình bay hơi sẽ đóng băng nhanh khi môi chất bay hơi, làm nứt ống. Công tắc lưu lượng là chốt chặn cuối cùng.', stuck: 'Báo Low flow hoặc Flow switch open: bơm dừng, van đóng nhầm, lọc nghẹt hoặc công tắc kẹt. Không bao giờ bắc cầu (bypass) công tắc lưu lượng để cho máy chạy.' },
  { label: 'Khởi động máy nén', title: 'Máy nén khởi động', what: 'Máy có dầu thì bơm dầu chạy trước để bôi trơn. Rồi máy nén khởi động ở mức tải thấp nhất, qua bộ khởi động mềm, biến tần hoặc kiểu khởi động giảm dòng tùy máy. Máy ly tâm mở từ từ cánh dẫn hướng, máy trục vít bắt đầu với van trượt ở vị trí tải thấp, máy scroll chạy từng máy nén nhỏ một.', why: 'Động cơ khởi động trực tiếp hút dòng gấp nhiều lần dòng định mức. Điều đó làm sụt áp và có thể làm máy phát hay UPS bị sốc tải.', stuck: 'Quá dòng (overcurrent), áp suất dầu thấp, rung. Không reset và thử lại liên tục: mỗi lần thử là một lần chịu dòng khởi động.' },
  { label: 'Kéo nhiệt độ xuống', title: 'Kéo nhiệt độ nước lạnh xuống', what: 'Môi chất bắt đầu bơm nhiệt: áp suất tách ra, bình bay hơi áp thấp và bình ngưng áp cao. Nước lạnh cấp giảm dần từ khoảng 12 xuống khoảng 7 °C trong vài phút, nhanh hay chậm tùy thể tích nước trong hệ. Máy nén tăng tải theo yêu cầu. Nước giải nhiệt hồi bắt đầu ấm lên vì giờ có nhiệt thải.', why: 'Đây là khoảng trống nguy hiểm: CRAH vẫn nhận nước chưa đủ lạnh. Vì thế khi mất điện rồi có điện lại, phòng máy vẫn nóng thêm một lúc trước khi lạnh trở lại.', stuck: 'Nước cấp không xuống: tải nhiệt quá lớn, van bypass mở, lưu lượng sai, hoặc máy tự giảm công suất vì áp suất ngưng cao (tháp kém).' },
  { label: 'Chạy theo tải', title: 'Chạy ổn định, bám theo tải', what: 'Bộ điều khiển giữ nước lạnh cấp ở giá trị cài đặt bằng cách đổi công suất máy nén. Tải giảm thì nước hồi bớt nóng, ΔT nhỏ lại, máy giảm công suất. Kéo thanh trượt để xem. Ở đây giả sử lưu lượng nước cố định. Tháp phải thải đủ cả nhiệt lấy từ nước lạnh lẫn điện của máy nén.', why: 'Nhiệt thải ra tháp luôn lớn hơn nhiệt lấy từ nước lạnh một lượng bằng điện máy nén (bảo toàn năng lượng). Mua thêm điện cho máy nén cũng là mua thêm việc cho tháp.', stuck: 'ΔT thấp mà tải cũng thấp là bình thường. ΔT thấp mà tải cao là bơm dư lưu lượng hoặc CRAH có van sai. Nước cấp cao hơn cài đặt dù máy nén đã tải đầy là chiller hết công suất.' },
  { label: 'Dừng máy', title: 'Dừng máy theo trình tự', what: 'Khi không cần nữa, máy nén giảm tải rồi dừng trước. Bơm nước và tháp chạy thêm một lúc (run-on) để mang nốt nhiệt còn lại. Bộ đếm anti-short-cycle bắt đầu đếm. Áp suất hai bình dần cân bằng.', why: 'Tắt bơm trước máy nén thì áp suất ngưng vọt lên hoặc nước bình bay hơi đóng băng. Khi mất điện đột ngột, máy nén dừng gấp, áp suất còn lệch nhau nên phải chờ cân bằng và hết giờ nghỉ mới chạy lại được.', stuck: 'Máy dừng mà bơm cũng dừng ngay: xem có phải mất điện không. Mất điện thì thời gian chờ khởi động lại cộng vào thời gian phòng máy không có lạnh.' },
];

type Tone = 'ok' | 'warn' | 'idle';
type Chip = [string, Tone];
const toneColor = (t: Tone) => (t === 'ok' ? 'var(--ok)' : t === 'warn' ? 'var(--power)' : 'var(--ink-faint)');

function temps(stage: number, L: number): { cws: Chip; cwr: Chip; chws: Chip; chwr: Chip } {
  const dT = 5 * L;
  const f = (n: number) => `${Math.round(n * 10) / 10} °C`.replace('.', ',');
  if (stage <= 1) return { cws: ['Đứng yên', 'idle'], cwr: ['Đứng yên', 'idle'], chws: ['Đứng yên', 'idle'], chwr: ['Đứng yên', 'idle'] };
  if (stage === 2) return { cws: ['30 °C', 'ok'], cwr: ['30 °C', 'ok'], chws: ['Đứng yên', 'idle'], chwr: ['Đứng yên', 'idle'] };
  if (stage === 3 || stage === 4) return { cws: ['30 °C', 'ok'], cwr: ['30 °C', 'ok'], chws: ['Khoảng 12 °C', 'warn'], chwr: ['Khoảng 12 °C', 'ok'] };
  if (stage === 5) return { cws: ['30 °C', 'ok'], cwr: ['Tăng dần', 'warn'], chws: ['12 xuống 7 °C', 'warn'], chwr: ['Khoảng 12 °C', 'ok'] };
  if (stage === 6) return { cws: ['30 °C', 'ok'], cwr: [f(30 + dT), 'ok'], chws: ['7 °C', 'ok'], chwr: [f(7 + dT), 'ok'] };
  return { cws: ['30 °C', 'ok'], cwr: ['Giảm dần', 'warn'], chws: ['Tăng dần', 'warn'], chwr: ['Khoảng 12 °C', 'ok'] };
}

export function ChillerRun() {
  const [stage, setStage] = useState(0);
  const [pct, setPct] = useState(70);
  const st = STAGES[stage]!;
  const L = pct / 100;
  const T = temps(stage, L);
  const cwOn = stage >= 2;
  const chwOn = stage >= 3;
  const run = stage >= 4 && stage <= 6;
  const compSt: St = stage === 4 ? 'alt' : run ? 'on' : 'idle';
  const pumpCw: St = cwOn ? 'on' : 'idle';
  const pumpChw: St = chwOn ? 'on' : 'idle';
  const ctrlSt: St = stage === 1 ? 'alt' : run ? 'on' : 'idle';
  const presSplit = run;
  const presSub = (hi: boolean) => (presSplit ? (hi ? 'áp suất cao' : 'áp suất thấp') : stage === 7 ? 'đang cân bằng dần' : 'áp suất cân bằng');
  const Q = 1000 * L;
  const W = Q / copAt(L);
  const rej = Q + W;
  const rd = (v: number) => `${Math.round(v).toLocaleString('vi-VN')} kW`;
  const compSub = stage === 4 ? 'đang khởi động' : stage === 5 ? 'tăng tải' : stage === 6 ? `${pct}% tải` : 'dừng';

  const chip = (x: number, y: number, label: string, v: Chip) => (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-62" y="-26" width="124" height="38" rx="8" fill="var(--surface)" stroke={toneColor(v[1])} strokeWidth="1.4" />
      <text y="-11" className={s.tSub}>{label}</text>
      <text y="6" className={s.tLabel} style={{ fill: toneColor(v[1]), fontSize: 12 }}>{v[0]}</text>
    </g>
  );
  const box = (x: number, y: number, w: number, h: number, title: string, sub: string, state: St) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="12" fill="url(#cr-g)" stroke={ST_COLOR[state]} strokeWidth="2" filter="url(#cr-sh)" strokeDasharray={state === 'idle' ? '5 4' : undefined} />
      <circle cx={w - 12} cy="12" r="4.5" fill={ST_COLOR[state]} />
      <text x={w / 2} y={h / 2 - 2} className={s.tLabel}>{title}</text>
      <text x={w / 2} y={h / 2 + 14} className={s.tSub} style={{ fill: ST_COLOR[state] }}>{sub}</text>
    </g>
  );
  const pump = (x: number, y: number, state: St, name: string, below = false) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r="17" fill="url(#cr-g)" stroke={ST_COLOR[state]} strokeWidth="2" />
      <path d="M-7-7L9 0L-7 7z" fill={ST_COLOR[state]} opacity="0.85" />
      <text y={below ? 36 : -26} className={s.tSub}>{name}</text>
    </g>
  );
  const wire = (d: string, on: boolean, color: string) => <path d={d} className={on ? s.wireOn : s.wireOff} style={on ? glow(color) : undefined} />;

  return (
    <div className={s.sim}>
      <div className={s.head}><h4>Một chiller chạy từ lúc khởi động đến lúc dừng</h4><p>Chọn từng bước để thấy thiết bị nào chạy, nước và môi chất đi đường nào, và nhiệt độ đổi ra sao. Ở bước "Chạy theo tải" bạn kéo thanh trượt để đổi tải.</p></div>
      <div className={s.stage}>
        <svg viewBox="0 0 1040 470" className={s.svg} role="group" aria-label="Sơ đồ chiller với bình ngưng, bình bay hơi, máy nén, van tiết lưu, nối với tháp giải nhiệt và CRAH">
          <Defs id="cr" />
          <rect x="260" y="30" width="460" height="410" rx="16" fill="none" stroke="var(--line-strong)" strokeDasharray="6 6" />
          <text x="276" y="52" className={s.tTiny}>Chiller</text>
          {wire('M120 350H300', chwOn, '#ffbf5e')}
          {wire('M300 380H120', chwOn, '#9fe3ff')}
          {wire('M680 80H880', cwOn, '#ff6b5e')}
          {wire('M880 120H680', cwOn, '#6ec8ff')}
          {wire('M400 330V270', run, '#6ec8ff')}
          {wire('M400 190V130', run, '#ff6b5e')}
          {wire('M600 130V204', run, '#ffbf5e')}
          {wire('M600 256V330', run, '#9fe3ff')}
          {box(300, 60, 380, 70, 'Bình ngưng', presSub(true), cwOn ? 'on' : 'idle')}
          {box(300, 330, 380, 70, 'Bình bay hơi', presSub(false), chwOn ? 'on' : 'idle')}
          <g>
            <circle cx="400" cy="230" r="40" fill="url(#cr-g)" stroke={ST_COLOR[compSt]} strokeWidth="2.5" filter="url(#cr-sh)" />
            <path d="M382 248l18-36 18 36z" fill="none" stroke={ST_COLOR[compSt]} strokeWidth="2" strokeLinejoin="round" />
            <text x="352" y="226" className={s.tLabel} style={{ textAnchor: 'end' }}>Máy nén</text>
            <text x="352" y="243" className={s.tSub} style={{ textAnchor: 'end', fill: ST_COLOR[compSt] }}>{compSub}</text>
          </g>
          <g>
            <circle cx="600" cy="230" r="26" fill="url(#cr-g)" stroke={run ? 'var(--ok)' : 'var(--line-strong)'} strokeWidth="2" filter="url(#cr-sh)" />
            <path d="M588 220l24 20M588 240l24-20" stroke="var(--draw)" strokeWidth="2" strokeLinecap="round" />
            <text x="636" y="234" className={s.tLabel} style={{ textAnchor: 'start' }}>Van tiết lưu</text>
          </g>
          {box(447, 202, 120, 56, 'Điều khiển', stage === 1 ? 'đang kiểm tra' : run ? 'đang chạy' : stage === 7 ? 'dừng máy' : 'chờ lệnh', ctrlSt)}
          <text x="410" y="170" className={s.tTiny}>hơi nóng</text>
          <text x="410" y="304" className={s.tTiny}>hơi lạnh</text>
          <text x="612" y="170" className={s.tTiny}>lỏng, áp cao</text>
          <text x="612" y="304" className={s.tTiny}>lỏng và hơi, lạnh</text>
          {box(20, 320, 100, 90, 'CRAH', 'phòng máy', chwOn ? 'on' : 'idle')}
          {box(880, 40, 140, 110, 'Tháp', 'giải nhiệt', cwOn ? 'on' : 'idle')}
          {pump(190, 350, pumpChw, 'Bơm nước lạnh')}
          {pump(790, 120, pumpCw, 'Bơm giải nhiệt', true)}
          {chip(190, 285, 'Nước lạnh hồi', T.chwr)}
          {chip(190, 430, 'Nước lạnh cấp', T.chws)}
          {chip(790, 48, 'Nước giải nhiệt hồi', T.cwr)}
          {chip(790, 205, 'Nước giải nhiệt cấp', T.cws)}
          <text x="12" y="462" className={s.tTiny}>Nét sáng chạy: đang có dòng chảy. Nét đứt mờ: đứng yên. Nhiệt độ là ví dụ thiết kế phổ biến, mỗi nơi một khác.</text>
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Các bước vận hành">
        {STAGES.map((x, i) => (<button key={x.label} type="button" className={s.pill} aria-pressed={stage === i} onClick={() => setStage(i)}>{i + 1}. {x.label}</button>))}
      </div>
      {stage === 6 && (
        <div className={s.slider}>
          <label>Tải của chiller: <strong>{pct}%</strong>
            <input type="range" min={20} max={100} step={5} value={pct} onChange={(e) => setPct(Number(e.target.value))} aria-label="Tải của chiller theo phần trăm công suất" />
          </label>
        </div>
      )}
      <div className={s.readout}>
        <div className={s.read}><span>Nhiệt lấy từ nước lạnh</span><strong>{stage === 6 ? rd(Q) : '-'}</strong></div>
        <div className={s.read}><span>Điện máy nén (minh họa)</span><strong>{stage === 6 ? rd(W) : '-'}</strong></div>
        <div className={s.read}><span>Nhiệt tháp phải thải</span><strong>{stage === 6 ? rd(rej) : '-'}</strong></div>
        <div className={s.read}><span>ΔT nước lạnh</span><strong>{stage === 6 ? `${(5 * L).toFixed(1).replace('.', ',')} K` : '-'}</strong></div>
      </div>
      <div className={s.body}>
        <div><h5>{st.title}</h5><p>{st.what}</p></div>
        <div><h5>Vì sao phải thế</h5><p>{st.why}</p></div>
        <div><h5>Nếu kẹt ở bước này</h5><p>{st.stuck}</p></div>
      </div>
      <p className={s.slider} style={{ paddingBottom: 'var(--space-4)', color: 'var(--ink-faint)', fontSize: 'var(--step--1)' }}>Con số công suất và COP là minh họa cho một chiller giả định 1.000 kW lạnh (khoảng 284 RT). Chiller thật có đường cong riêng của hãng và trình tự khởi động có thể khác.</p>
    </div>
  );
}

/* ---------- 2. Staging nhiều chiller, N+1 và free cooling ---------- */
const CAP = 1000;
const NCH = 4;
const NEED_AT = 0.9;

interface Plant { n: number; run: number[]; per: number; power: number; unmet: number }
function plant(mech: number, healthy: number[]): Plant {
  const need = mech <= 0 ? 0 : Math.ceil(mech / (NEED_AT * CAP));
  const n = Math.min(need, healthy.length);
  const served = Math.min(mech, n * CAP);
  const per = n ? served / (n * CAP) : 0;
  const power = n ? (served / copAt(per)) : 0;
  return { n, run: healthy.slice(0, n), per, power, unmet: Math.max(0, mech - n * CAP) };
}

export function ChillerStaging() {
  const [load, setLoad] = useState(1500);
  const [wb, setWb] = useState(24);
  const [fcOn, setFcOn] = useState(true);
  const [failed, setFailed] = useState<number[]>([]);
  const free = fcOn ? Math.min(1, Math.max(0, (16 - wb) / 8)) : 0;
  const mech = load * (1 - free);
  const healthy = [...Array(NCH).keys()].filter((i) => !failed.includes(i));
  const P = plant(mech, healthy);
  const base = plant(load, healthy);
  const spare = healthy.length - P.n;
  const save = base.power > 0 ? Math.round((1 - P.power / base.power) * 100) : 0;
  const toggle = (i: number) => setFailed((f) => (f.includes(i) ? f.filter((x) => x !== i) : [...f, i]));
  const fmt = (v: number) => Math.round(v).toLocaleString('vi-VN');
  const kind = P.unmet > 0 ? 'bad' : P.n > 0 && spare === 0 ? 'warn' : 'ok';

  return (
    <div className={s.sim}>
      <div className={s.head}><h4>Bốn chiller N+1: ai chạy, ai dự phòng</h4><p>Kéo tải của phòng máy để xem hệ thống thêm hoặc bớt chiller. Đánh hỏng một máy để thấy dự phòng biến mất. Hạ nhiệt độ bầu ướt ngoài trời để free cooling gánh bớt tải.</p></div>
      <div className={s.stage}>
        <svg viewBox="0 0 980 320" className={s.svg} role="group" aria-label="Bốn chiller với tải từng máy và thanh free cooling">
          <Defs id="cs" />
          {[...Array(NCH).keys()].map((i) => {
            const isRun = P.run.includes(i);
            const isBad = failed.includes(i);
            const state: St = isBad ? 'off' : isRun ? 'on' : 'idle';
            const x = 30 + i * 235;
            const h = 110 * (isRun ? P.per : 0);
            const qi = isRun ? P.per * CAP : 0;
            return (
              <g key={i} transform={`translate(${x} 30)`}>
                <rect width="215" height="190" rx="14" fill="url(#cs-g)" stroke={ST_COLOR[state]} strokeWidth="2" filter="url(#cs-sh)" strokeDasharray={isRun ? undefined : '6 5'} />
                <circle cx="198" cy="17" r="5" fill={ST_COLOR[state]} />
                <text x="18" y="32" className={s.tLabel} style={{ textAnchor: 'start' }}>Chiller {i + 1}</text>
                <text x="18" y="52" className={s.tSub} style={{ textAnchor: 'start', fill: ST_COLOR[state] }}>{isBad ? 'Hỏng, đã cô lập' : isRun ? 'Đang chạy' : 'Dự phòng, sẵn sàng'}</text>
                <rect x="22" y="68" width="30" height="110" rx="5" fill="var(--beton-deep)" stroke="var(--line-strong)" />
                <rect x="22" y={178 - h} width="30" height={h} rx="5" fill={P.per > 0.95 ? HOT : isRun ? COLD : 'none'} />
                <text x="70" y="102" className={s.tLabel} style={{ textAnchor: 'start', fontSize: 22 }}>{isRun ? `${Math.round(P.per * 100)}%` : '0%'}</text>
                <text x="70" y="124" className={s.tSub} style={{ textAnchor: 'start' }}>{fmt(qi)} kW lạnh</text>
                <text x="70" y="144" className={s.tSub} style={{ textAnchor: 'start' }}>điện {isRun ? fmt(qi / copAt(P.per)) : 0} kW</text>
              </g>
            );
          })}
          <g transform="translate(30 245)">
            <rect width="920" height="30" rx="8" fill="var(--beton-deep)" stroke="var(--line-strong)" />
            <rect width={920 * free} height="30" rx="8" fill={COLD} opacity="0.55" />
            <text x="12" y="20" className={s.tSub} style={{ textAnchor: 'start', fill: 'var(--ink)' }}>Free cooling gánh {Math.round(free * 100)}% tải: {fmt(load * free)} kW không cần máy nén</text>
          </g>
          <text x="30" y="305" className={s.tTiny}>Thêm máy khi các máy đang chạy vượt khoảng 90% công suất. Số liệu minh họa cho mỗi chiller 1.000 kW lạnh, thiết kế 3 chạy cộng 1 dự phòng.</text>
        </svg>
      </div>
      <div className={s.slider}>
        <label>Tải nhiệt của phòng máy: <strong>{fmt(load)} kW</strong>
          <input type="range" min={200} max={3600} step={100} value={load} onChange={(e) => setLoad(Number(e.target.value))} aria-label="Tải nhiệt của phòng máy" />
        </label>
        <label>Nhiệt độ bầu ướt ngoài trời: <strong>{wb} °C</strong>
          <input type="range" min={6} max={28} step={1} value={wb} onChange={(e) => setWb(Number(e.target.value))} aria-label="Nhiệt độ bầu ướt ngoài trời" />
        </label>
      </div>
      <div className={s.controls} role="group" aria-label="Tùy chọn">
        <button type="button" className={s.pill} aria-pressed={fcOn} onClick={() => setFcOn(!fcOn)}>Free cooling: {fcOn ? 'bật' : 'tắt'}</button>
        {[...Array(NCH).keys()].map((i) => (<button key={i} type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={failed.includes(i)} onClick={() => toggle(i)}>Chiller {i + 1} hỏng</button>))}
      </div>
      <div className={s.readout}>
        <div className={s.read}><span>Chiller đang chạy</span><strong>{P.n} trên {healthy.length} máy tốt</strong></div>
        <div className={s.read}><span>Máy dự phòng còn lại</span><strong className={spare === 0 && P.n > 0 ? s.up : s.same}>{spare}</strong></div>
        <div className={s.read}><span>Điện các chiller (minh họa)</span><strong>{fmt(P.power)} kW</strong></div>
        <div className={s.read}><span>Tiết kiệm nhờ free cooling</span><strong className={s.same}>{save}%</strong></div>
      </div>
      <div className={`${s.verdict} ${kind === 'bad' ? s.vBad : kind === 'warn' ? s.vWarn : s.vOk}`}>
        {kind === 'bad' ? 'Thiếu công suất lạnh' : kind === 'warn' ? 'Hết máy dự phòng' : 'Đủ công suất và còn dự phòng'}
        <span>
          {kind === 'bad' && `Còn thiếu khoảng ${fmt(P.unmet)} kW lạnh. Nước lạnh cấp sẽ tăng dần trên 7 °C và nhiệt độ vào máy chủ tăng theo. NOC phải báo sự cố, xem có tắt bớt tải theo quy trình hay không.`}
          {kind === 'warn' && 'Mọi chiller còn tốt đều đang chạy. Hỏng thêm một máy là thiếu lạnh. Cần báo bảo trì sửa gấp, tránh thay đổi lớn trong lúc này.'}
          {kind === 'ok' && 'Hệ thống có thể mất thêm một chiller mà vẫn đủ lạnh. Đó chính là ý nghĩa của N+1.'}
        </span>
      </div>
      <p className={s.slider} style={{ paddingBottom: 'var(--space-4)', color: 'var(--ink-faint)', fontSize: 'var(--step--1)' }}>Ngưỡng free cooling (đầy đủ dưới khoảng 8 °C, giảm dần đến 16 °C bầu ướt) là giả định minh họa. Thiết kế thật phụ thuộc nhiệt độ nước lạnh cấp, sai biệt tháp và thiết bị trao đổi nhiệt, phải lấy từ tài liệu của nơi bạn làm.</p>
    </div>
  );
}
