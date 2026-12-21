import { useState } from 'react';
import { Defs } from './PowerSims.tsx';
import { ST_COLOR } from './simShared.ts';
import type { St } from './simShared.ts';
import s from './Sim.module.css';

const COLD = 'var(--cooling)';
const HOT = 'var(--alert)';
const WARM = 'var(--power)';
const glow = (c: string) => ({ stroke: c, filter: `drop-shadow(0 0 4px ${c})` });

/* ---------- 1. Chu trình làm lạnh ---------- */
type Part = 'evap' | 'comp' | 'cond' | 'valve';
const PARTS: Record<Part, { name: string; what: string; state: string; fail: string; check: string }> = {
  evap: { name: 'Bình bay hơi (evaporator)', what: 'Môi chất lỏng lạnh, áp suất thấp, bay hơi và hấp thụ nhiệt từ nước lạnh (chiller) hoặc từ không khí (tủ DX). Đây là nơi tạo ra "lạnh" mà data center cần.', state: 'Vào: hỗn hợp lỏng và hơi, lạnh, áp thấp. Ra: hơi lạnh, áp thấp, nóng lên nhẹ ("quá nhiệt").', fail: 'Lưu lượng nước hoặc gió qua bình quá thấp thì môi chất không nhận đủ nhiệt, nhiệt độ bay hơi tụt xuống, nước có thể đóng băng làm nứt ống. Máy tự dừng để bảo vệ.', check: 'Nhiệt độ nước lạnh vào và ra (chênh lệch ΔT), áp suất bay hơi, lưu lượng nước, bộ lọc.' },
  comp: { name: 'Máy nén (compressor)', what: 'Nén hơi từ áp thấp lên áp cao, làm nhiệt độ hơi tăng mạnh. Là bộ phận tiêu thụ điện chính của chu trình và là "trái tim" làm môi chất tuần hoàn.', state: 'Vào: hơi lạnh áp thấp. Ra: hơi rất nóng, áp cao.', fail: 'Kẹt, quá dòng, quá nhiệt cuộn dây, mất dầu bôi trơn thì máy tự dừng. Đây là bộ phận đắt và lâu sửa nhất của chiller.', check: 'Dòng điện, nhiệt độ xả, áp suất dầu, độ rung, tiếng ồn bất thường.' },
  cond: { name: 'Bình ngưng (condenser)', what: 'Hơi nóng áp cao nhả nhiệt ra nước giải nhiệt (đưa lên tháp) hoặc ra không khí, rồi ngưng tụ thành lỏng.', state: 'Vào: hơi nóng áp cao. Ra: lỏng áp cao, nguội bớt.', fail: 'Ống bẩn, nước giải nhiệt nóng hoặc thiếu lưu lượng làm áp suất ngưng tăng cao. Chiller giảm công suất rồi ngắt vì áp suất cao.', check: 'Nhiệt độ nước giải nhiệt vào và ra, áp suất ngưng, chênh lệch nhiệt độ giữa nước ra và môi chất ngưng (approach).' },
  valve: { name: 'Van tiết lưu (expansion valve)', what: 'Hạ đột ngột áp suất của lỏng, làm nó lạnh đi mạnh và một phần hóa hơi. Đồng thời điều chỉnh lượng môi chất vào bình bay hơi cho vừa tải.', state: 'Vào: lỏng áp cao. Ra: hỗn hợp lỏng và hơi, lạnh, áp thấp.', fail: 'Kẹt hoặc nghẹt (cặn bẩn, lẫn ẩm, lọc hút ẩm nghẽn) thì môi chất không tới đủ bình bay hơi: áp suất hút tụt thấp, hiệu quả lạnh giảm.', check: 'Độ quá nhiệt (superheat), độ quá lạnh (subcooling), chênh nhiệt độ trước và sau bộ lọc hút ẩm.' },
};
type Lv = '↑' | '↓' | '≈';
interface Fault { id: string; label: string; bad?: boolean; suc: number; dis: number; hot?: Part; r: [Lv, Lv, Lv, Lv, Lv]; why: string; noc: string }
const FAULTS: Fault[] = [
  { id: 'ok', label: 'Bình thường', suc: 0.5, dis: 0.5, r: ['≈', '≈', '≈', '≈', '≈'], why: 'Mọi chỉ số nằm trong dải thiết kế. Người vận hành cần biết "bình thường" của máy mình để nhận ra độ lệch.', noc: 'Ghi chỉ số lúc máy khỏe làm mốc so sánh về sau.' },
  { id: 'under', label: 'Thiếu môi chất (rò gas)', bad: true, suc: 0.22, dis: 0.32, r: ['↓', '↓', '↑', '↓', '↓'], why: 'Rò rỉ ở mối nối, van hoặc ống. Ít môi chất nên cả hai áp suất đều thấp, hơi về máy nén bị quá nhiệt nhiều, lỏng ngưng ít nên độ quá lạnh thấp.', noc: 'NOC không nạp gas. Xác nhận cảnh báo áp suất thấp, đưa chiller này ra khỏi tải nếu có máy dự phòng, báo nhà thầu lạnh. Thao tác môi chất cần người có chứng chỉ.' },
  { id: 'head', label: 'Áp suất ngưng cao (bẩn, nóng)', bad: true, suc: 0.6, dis: 0.88, hot: 'cond', r: ['↑', '↑', '≈', '↑', '↓'], why: 'Ống bình ngưng bẩn hoặc đóng cặn, nước giải nhiệt quá nóng hoặc thiếu lưu lượng (tháp hỏng, bơm yếu). Nhiệt không thải đi được nên áp suất ngưng tăng, máy nén phải làm việc nặng hơn.', noc: 'Kiểm tra nhiệt độ và lưu lượng nước giải nhiệt, quạt tháp, bơm. Nếu máy sắp ngắt do áp cao, chuyển tải sang chiller dự phòng. Báo bảo trì làm vệ sinh.' },
  { id: 'restrict', label: 'Van tiết lưu hoặc lọc nghẽn', bad: true, suc: 0.18, dis: 0.46, hot: 'valve', r: ['↓', '≈', '↑', '↑', '↓'], why: 'Môi chất bị chặn trước bình bay hơi: bình bay hơi thiếu lỏng nên hơi quá nhiệt cao, áp suất hút thấp. Lỏng dồn lại phía trước làm độ quá lạnh cao.', noc: 'Báo nhà thầu. Dấu hiệu nhận biết ngoài hiện trường: một đoạn ống đóng sương hoặc lạnh bất thường ngay sau chỗ nghẽn.' },
  { id: 'weak', label: 'Máy nén yếu, rò van', bad: true, suc: 0.72, dis: 0.3, hot: 'comp', r: ['↑', '↓', '≈', '↓', '↓'], why: 'Máy nén không nén đủ: hơi rò từ phía cao áp về phía thấp áp, nên áp suất hút lên và áp suất xả xuống, hai áp gần nhau, lạnh yếu.', noc: 'So sánh với các chiller cùng loại để biết có bất thường không. Đưa ra khỏi tải, báo nhà thầu. Không cố khởi động lặp lại.' },
  { id: 'flow', label: 'Thiếu nước lạnh qua bình bay hơi', bad: true, suc: 0.2, dis: 0.35, hot: 'evap', r: ['↓', '↓', '↓', '≈', '↓'], why: 'Bơm nước lạnh yếu, van đóng hoặc lọc bẩn: ít nhiệt đến bình bay hơi nên môi chất lỏng chưa bay hơi hết, độ quá nhiệt thấp, nhiệt độ bay hơi tụt xuống và có nguy cơ đóng băng.', noc: 'Kiểm tra bơm nước lạnh, van, lọc, chuyển sang bơm dự phòng. Máy có bảo vệ đóng băng và sẽ tự dừng, cần biết cách xác nhận trạng thái trước khi khởi động lại.' },
];
const READ_LABELS = ['Áp suất hút (thấp)', 'Áp suất xả (cao)', 'Độ quá nhiệt', 'Độ quá lạnh', 'Hiệu quả làm lạnh'];

function Gauge({ cx, cy, level, title }: { cx: number; cy: number; level: number; title: string }) {
  const ang = -120 + level * 240;
  const color = level > 0.75 ? HOT : level < 0.3 ? COLD : 'var(--ok)';
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r="44" fill="url(#rc-g)" stroke="var(--line-strong)" strokeWidth="1.5" filter="url(#rc-sh)" />
      <path d="M-30 25A38 38 0 1 1 30 25" fill="none" stroke="var(--line-strong)" strokeWidth="5" strokeLinecap="round" />
      <path d="M-30 25A38 38 0 0 1 -34-14" fill="none" stroke={COLD} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      <path d="M34-14A38 38 0 0 1 30 25" fill="none" stroke={HOT} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      <g style={{ transform: `rotate(${ang}deg)`, transition: 'transform .6s cubic-bezier(.3,1.4,.5,1)' }}><path d="M0 4V-30" stroke={color} strokeWidth="3" strokeLinecap="round" /></g>
      <circle r="4.5" fill="var(--ink)" />
      <text y="62" className={s.tSub}>{title}</text>
    </g>
  );
}

export function RefrigCycle() {
  const [fid, setFid] = useState('ok');
  const [sel, setSel] = useState<Part | null>(null);
  const f = FAULTS.find((x) => x.id === fid)!;
  const col = (p: Part) => (f.hot === p ? HOT : sel === p ? 'var(--primary-hi)' : 'var(--line-strong)');
  const hit = (p: Part) => ({ role: 'button' as const, tabIndex: 0, 'aria-pressed': sel === p, 'aria-label': PARTS[p].name, onClick: () => setSel(sel === p ? null : p), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(sel === p ? null : p); } }, className: s.nodeBtn });
  return (
    <div className={s.sim}>
      <div className={s.head}><h4>Chu trình làm lạnh và cách nó hỏng</h4><p>Bấm vào từng bộ phận để xem trạng thái môi chất. Chọn một lỗi để thấy đồng hồ áp suất và các chỉ số thay đổi, đó chính là cách thợ lạnh "đọc" máy.</p></div>
      <div className={s.stage}>
        <svg viewBox="0 0 900 440" className={s.svg} role="group" aria-label="Chu trình làm lạnh nén hơi gồm bình bay hơi, máy nén, bình ngưng và van tiết lưu">
          <Defs id="rc" />
          <path d="M570 365H780V266" className={s.wireOn} style={glow('#6ec8ff')} />
          <path d="M780 174V75H570" className={s.wireOn} style={glow(HOT)} />
          <path d="M330 75H90V190" className={s.wireOn} style={glow(WARM)} />
          <path d="M90 250V365H330" className={s.wireOn} style={glow('#9fe3ff')} />
          <text x="610" y="388" className={s.tTiny}>hơi lạnh, áp thấp</text>
          <text x="795" y="120" className={s.tTiny}>hơi nóng, áp cao</text>
          <text x="130" y="64" className={s.tTiny}>lỏng, áp cao</text>
          <text x="104" y="320" className={s.tTiny}>lỏng và hơi, lạnh, áp thấp</text>
          <g {...hit('cond')}>
            <rect x="330" y="40" width="240" height="70" rx="12" fill="url(#rc-g)" stroke={col('cond')} strokeWidth="2" className={s.nodeBox} filter="url(#rc-sh)" />
            <path d="M350 62q10-10 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke={WARM} strokeWidth="2" opacity="0.7" />
            <text x="450" y="86" className={s.tLabel}>Bình ngưng</text><text x="450" y="101" className={s.tSub}>tỏa nhiệt ra ngoài</text>
          </g>
          <g {...hit('evap')}>
            <rect x="330" y="330" width="240" height="70" rx="12" fill="url(#rc-g)" stroke={col('evap')} strokeWidth="2" className={s.nodeBox} filter="url(#rc-sh)" />
            <path d="M350 352q10-10 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke={COLD} strokeWidth="2" opacity="0.8" />
            <text x="450" y="376" className={s.tLabel}>Bình bay hơi</text><text x="450" y="391" className={s.tSub}>hút nhiệt vào</text>
          </g>
          <g {...hit('comp')}>
            <circle cx="780" cy="220" r="46" fill="url(#rc-g)" stroke={col('comp')} strokeWidth="2" className={s.nodeBox} filter="url(#rc-sh)" />
            <path d="M762 238l18-36 18 36z" fill="none" stroke="var(--draw)" strokeWidth="2" strokeLinejoin="round" />
            <text x="780" y="292" className={s.tLabel}>Máy nén</text>
          </g>
          <g {...hit('valve')}>
            <circle cx="90" cy="220" r="36" fill="url(#rc-g)" stroke={col('valve')} strokeWidth="2" className={s.nodeBox} filter="url(#rc-sh)" />
            <path d="M72 205l36 30M72 235l36-30" stroke="var(--draw)" strokeWidth="2" strokeLinecap="round" />
            <text x="90" y="274" className={s.tLabel}>Van tiết lưu</text>
          </g>
          <Gauge cx={400} cy={225} level={f.suc} title="Áp suất hút" />
          <Gauge cx={500} cy={225} level={f.dis} title="Áp suất xả" />
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Tình trạng">
        {FAULTS.map((x) => (<button key={x.id} type="button" className={`${s.pill} ${x.bad ? s.pillBad : ''}`} aria-pressed={fid === x.id} onClick={() => setFid(x.id)}>{x.label}</button>))}
      </div>
      <div className={s.readout}>
        {f.r.map((v, i) => (
          <div key={READ_LABELS[i]} className={s.read}><span>{READ_LABELS[i]}</span><strong className={v === '↑' ? s.up : v === '↓' ? s.down : s.same}>{v === '↑' ? 'Cao hơn' : v === '↓' ? 'Thấp hơn' : 'Bình thường'}</strong></div>
        ))}
      </div>
      <div className={s.body}>
        <div><h5>Vì sao thành ra thế này</h5><p>{f.why}</p></div>
        <div><h5>NOC làm gì</h5><p>{f.noc}</p></div>
      </div>
      {sel && (
        <div className={s.card}>
          <h5>{PARTS[sel].name}</h5>
          <dl>
            <div><dt>Làm gì</dt><dd>{PARTS[sel].what}</dd></div>
            <div><dt>Môi chất ở đây</dt><dd>{PARTS[sel].state}</dd></div>
            <div><dt>Hỏng thì sao</dt><dd>{PARTS[sel].fail}</dd></div>
            <div><dt>Kiểm tra gì</dt><dd>{PARTS[sel].check}</dd></div>
          </dl>
        </div>
      )}
      <p className={s.slider} style={{ paddingBottom: 'var(--space-4)', color: 'var(--ink-faint)', fontSize: 'var(--step--1)' }}>Các xu hướng trên là quy tắc chung để chẩn đoán, thực tế còn phụ thuộc loại máy và môi chất. Luôn đối chiếu với tài liệu của hãng.</p>
    </div>
  );
}

/* ---------- 2. Vòng nước chiller, tháp, CRAH ---------- */
type Sev = 'ok' | 'warn' | 'bad';
interface Loop { id: string; label: string; bad?: boolean; tower: St; cwp: St; chiller: St; chwp: St; m: { cws: [string, Sev]; cwr: [string, Sev]; chws: [string, Sev]; chwr: [string, Sev]; air: [string, Sev] }; what: string; noc: string[] }
const LOOPS: Loop[] = [
  { id: 'ok', label: 'Bình thường', tower: 'on', cwp: 'on', chiller: 'on', chwp: 'on', m: { cws: ['30 °C', 'ok'], cwr: ['35 °C', 'ok'], chws: ['7 °C', 'ok'], chwr: ['12 °C', 'ok'], air: ['22 đến 25 °C', 'ok'] }, what: 'Nhiệt đi một mạch từ máy chủ ra ngoài trời: không khí nóng của phòng máy truyền nhiệt cho nước lạnh ở CRAH, nước lạnh về chiller truyền nhiệt cho môi chất, môi chất truyền cho nước giải nhiệt, nước giải nhiệt thải nhiệt ra không khí ở tháp. Các con số là ví dụ thiết kế phổ biến, mỗi nơi một khác.', noc: ['Biết nhiệt độ nước cấp, nước hồi và chênh lệch (ΔT) lúc bình thường của hệ thống mình.', 'ΔT nhỏ bất thường nghĩa là nước chảy quá nhanh hoặc tải thấp, ΔT lớn là thiếu lưu lượng.'] },
  { id: 'chwp', label: 'Bơm nước lạnh dừng', bad: true, tower: 'on', cwp: 'on', chiller: 'off', chwp: 'off', m: { cws: ['30 °C', 'ok'], cwr: ['Giảm dần', 'warn'], chws: ['Không có lưu lượng', 'bad'], chwr: ['Tăng nhanh', 'bad'], air: ['Tăng dần', 'bad'] }, what: 'Nước lạnh ngừng chạy: CRAH không nhận được lạnh nữa dù chiller còn khỏe. Chiller ngắt vì lưu lượng thấp để chống đóng băng. Nhiệt độ phòng bắt đầu tăng ngay.', noc: ['Kiểm tra bơm dự phòng có tự chạy không. Nếu không, chạy tay theo quy trình.', 'Xem áp suất đường nước và trạng thái van.', 'Theo dõi nhiệt độ vào máy chủ từng phút. Báo sớm vì phòng nóng lên nhanh.'] },
  { id: 'cwp', label: 'Bơm nước giải nhiệt dừng', bad: true, tower: 'on', cwp: 'off', chiller: 'off', chwp: 'on', m: { cws: ['Không có lưu lượng', 'bad'], cwr: ['Không đo được', 'bad'], chws: ['Tăng dần', 'warn'], chwr: ['Tăng dần', 'warn'], air: ['Tăng dần', 'warn'] }, what: 'Nước không đưa nhiệt từ chiller lên tháp nên áp suất ngưng tăng vọt, chiller ngắt vì áp suất cao. Phía nước lạnh vẫn chạy nhưng không còn được làm lạnh.', noc: ['Xác nhận bơm giải nhiệt dừng do cầu dao nhảy hay hỏng cơ khí.', 'Chạy chiller dự phòng, nếu hệ thống chung bơm thì xem còn bơm nào.', 'Chỉ reset chiller sau khi hiểu nguyên nhân.'] },
  { id: 'tower', label: 'Quạt tháp hỏng hoặc tháp bẩn', bad: true, tower: 'off', cwp: 'on', chiller: 'alt', chwp: 'on', m: { cws: ['Tăng, 36 °C trở lên', 'bad'], cwr: ['Tăng', 'bad'], chws: ['Tăng nhẹ', 'warn'], chwr: ['Tăng nhẹ', 'warn'], air: ['Tăng nhẹ', 'warn'] }, what: 'Tháp không giải nhiệt được: nước giải nhiệt về chiller nóng hơn thiết kế. Chiller giảm công suất rồi có thể ngắt vì áp suất ngưng cao. Mùa nóng, độ ẩm cao thì khó hơn.', noc: ['Xem trạng thái quạt tháp, biến tần, cầu dao.', 'So nhiệt độ nước giải nhiệt cấp với nhiệt độ bầu ướt ngoài trời để biết tháp còn hiệu quả không.', 'Giảm tải hoặc khởi động thêm chiller trước khi máy ngắt.'] },
  { id: 'chiller', label: 'Chiller ngắt (lỗi bảo vệ)', bad: true, tower: 'on', cwp: 'on', chiller: 'off', chwp: 'on', m: { cws: ['Giảm', 'ok'], cwr: ['Giảm', 'ok'], chws: ['7 lên 12 °C', 'bad'], chwr: ['Tăng', 'bad'], air: ['Tăng dần', 'warn'] }, what: 'Chiller dừng nhưng bơm vẫn chạy, nước lạnh không còn lạnh nữa. Bể đệm nước lạnh (nếu có) giúp kéo dài thời gian vài phút. Nhiệt độ phòng tăng theo tải nhiệt.', noc: ['Đọc mã lỗi tại bảng điều khiển trước khi làm gì khác.', 'Khởi động chiller dự phòng (N+1) và theo dõi nhiệt độ nước cấp trở lại 7 °C.', 'Không reset liên tục: nhiều lỗi (áp cao, đóng băng) cần tìm nguyên nhân trước.'] },
  { id: 'power', label: 'Mất điện lưới, chờ máy phát', bad: true, tower: 'off', cwp: 'off', chiller: 'off', chwp: 'off', m: { cws: ['Đứng', 'warn'], cwr: ['Đứng', 'warn'], chws: ['Tăng dần', 'bad'], chwr: ['Tăng dần', 'bad'], air: ['Tăng dần, phụ thuộc bể đệm', 'bad'] }, what: 'Chiller, bơm và tháp thường không chạy qua UPS, nên khi mất lưới chúng dừng ngay. UPS giữ máy chủ sống nhưng làm mát không còn. Khi máy phát nhận tải, chiller cần vài phút để khởi động lại (có thời gian chờ an toàn của máy nén). Đây là giai đoạn nguy hiểm nhất về nhiệt.', noc: ['Tính xem phòng còn bao lâu: phụ thuộc mật độ tải, thể tích nước đệm và khí trong phòng.', 'Sau khi máy phát nhận tải, xác nhận từng thiết bị lạnh đã chạy lại theo thứ tự (bơm, tháp, chiller).', 'Nếu nhiệt độ tiến sát ngưỡng, báo để cân nhắc tắt bớt tải theo quy trình.'] },
];
export function ChilledLoop() {
  const [lid, setLid] = useState('ok');
  const L = LOOPS.find((x) => x.id === lid)!;
  const chip = (x: number, y: number, label: string, v: [string, Sev]) => {
    const c = v[1] === 'ok' ? 'var(--ok)' : v[1] === 'warn' ? 'var(--power)' : 'var(--alert)';
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x="-62" y="-26" width="124" height="38" rx="8" fill="var(--surface)" stroke={c} strokeWidth="1.4" />
        <text y="-11" className={s.tSub}>{label}</text>
        <text y="6" className={s.tLabel} style={{ fill: c, fontSize: 12 }}>{v[0]}</text>
      </g>
    );
  };
  const unit = (x: number, y: number, w: number, h: number, st: St, title: string, sub: string) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="12" fill="url(#cl-g)" stroke={ST_COLOR[st]} strokeWidth="2" filter="url(#cl-sh)" strokeDasharray={st === 'off' ? '5 4' : undefined} />
      <circle cx={w - 12} cy="12" r="4.5" fill={ST_COLOR[st]} />
      <text x={w / 2} y={h / 2 - 2} className={s.tLabel}>{title}</text>
      <text x={w / 2} y={h / 2 + 14} className={s.tSub} style={{ fill: ST_COLOR[st] }}>{sub}</text>
    </g>
  );
  const pump = (x: number, y: number, st: St, name: string) => (
    <g transform={`translate(${x} ${y})`}>
      <circle r="17" fill="url(#cl-g)" stroke={ST_COLOR[st]} strokeWidth="2" />
      <path d="M-7-7L9 0L-7 7z" fill={ST_COLOR[st]} opacity="0.85" />
      <text y="-26" className={s.tSub}>{name}</text>
    </g>
  );
  const cw = L.cwp === 'on' || L.cwp === 'alt';
  const chw = L.chwp === 'on' || L.chwp === 'alt';
  return (
    <div className={s.sim}>
      <div className={s.head}><h4>Vòng nước: tháp giải nhiệt, chiller, CRAH</h4><p>Nhiệt của máy chủ đi qua hai vòng nước để ra ngoài trời. Chọn một sự cố để thấy nhiệt độ nước và nhiệt độ phòng đổi ra sao.</p></div>
      <div className={s.stage}>
        <svg viewBox="0 0 1000 440" className={s.svg} role="group" aria-label="Sơ đồ vòng nước giải nhiệt và nước lạnh">
          <Defs id="cl" />
          <rect x="772" y="150" width="224" height="200" rx="14" fill="none" stroke="var(--line-strong)" strokeDasharray="6 6" />
          <text x="784" y="170" className={s.tTiny}>Phòng máy chủ</text>
          <path d="M230 140V215H380" className={cw ? s.wireOn : s.wireOff} style={cw ? glow('#6ec8ff') : undefined} />
          <path d="M380 245H30V90H60" className={cw ? s.wireOn : s.wireOff} style={cw ? glow(HOT) : undefined} />
          <path d="M640 290H740V215H800" className={chw ? s.wireOn : s.wireOff} style={chw ? glow('#9fe3ff') : undefined} />
          <path d="M880 330V390H600V330" className={chw ? s.wireOn : s.wireOff} style={chw ? glow(WARM) : undefined} />
          {unit(60, 40, 200, 100, L.tower, 'Tháp giải nhiệt', L.tower === 'off' ? 'Quạt dừng' : 'Quạt chạy')}
          {unit(380, 200, 260, 130, L.chiller, 'Chiller', L.chiller === 'off' ? 'Ngắt' : L.chiller === 'alt' ? 'Giảm công suất' : 'Đang chạy')}
          {unit(800, 190, 90, 140, L.chwp === 'off' && L.chiller === 'off' ? 'off' : 'on', 'CRAH', 'thổi khí lạnh')}
          <g transform="translate(910 215)"><rect width="70" height="90" rx="6" fill="url(#cl-g)" stroke="var(--line-strong)" strokeWidth="1.5" /><path d="M10 20H60M10 38H60M10 56H60M10 74H60" stroke="var(--draw)" strokeWidth="1.5" /><text x="35" y="108" className={s.tSub}>Rack</text></g>
          {pump(300, 215, L.cwp, 'Bơm giải nhiệt')}
          {pump(690, 290, L.chwp, 'Bơm nước lạnh')}
          {chip(160, 190, 'Nước giải nhiệt cấp', L.m.cws)}
          {chip(180, 285, 'Nước giải nhiệt hồi', L.m.cwr)}
          {chip(700, 190, 'Nước lạnh cấp', L.m.chws)}
          {chip(760, 405, 'Nước lạnh hồi', L.m.chwr)}
          {chip(870, 120, 'Khí vào rack', L.m.air)}
          <text x="12" y="430" className={s.tTiny}>Màu xanh đường nước: cấp (lạnh hơn). Màu đỏ hoặc vàng: hồi (nóng hơn).</text>
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Sự cố">
        {LOOPS.map((x) => (<button key={x.id} type="button" className={`${s.pill} ${x.bad ? s.pillBad : ''}`} aria-pressed={lid === x.id} onClick={() => setLid(x.id)}>{x.label}</button>))}
      </div>
      <div className={s.body}>
        <div><h5>Chuyện gì đang xảy ra</h5><p>{L.what}</p></div>
        <div><h5>NOC làm gì</h5><ol>{L.noc.map((t) => <li key={t}>{t}</li>)}</ol></div>
      </div>
    </div>
  );
}

/* ---------- 3. Luồng khí hành lang lạnh và nóng ---------- */
export function Aisle() {
  const [gap, setGap] = useState(false);
  const [cont, setCont] = useState(false);
  const [tile, setTile] = useState(false);
  const base = cont ? [20, 20, 21] : [21, 22, 24];
  const add = (gap ? (cont ? [0, 1, 4] : [0, 2, 5]) : [0, 0, 0]).map((v, i) => v + (tile ? 2 : 0) + base[i]);
  const sev = (t: number) => (t > 27 ? HOT : t > 25 ? WARM : 'var(--ok)');
  const sevTxt = (t: number) => (t > 27 ? 'Quá ngưỡng khuyến nghị' : t > 25 ? 'Sát ngưỡng' : 'Tốt');
  const rows = [add[2], add[1], add[0]];
  const slots = [0, 1, 2, 3, 4, 5];
  const rack = (x: number) => (
    <g>
      <rect x={x} y="130" width="100" height="200" rx="6" fill="url(#ai-g)" stroke="var(--line-strong)" strokeWidth="1.6" filter="url(#ai-sh)" />
      {slots.map((i) => {
        const missing = gap && i < 2;
        return <rect key={i} x={x + 8} y={140 + i * 30} width="84" height="22" rx="3" fill={missing ? 'none' : 'var(--beton-deep)'} stroke={missing ? HOT : 'var(--line)'} strokeDasharray={missing ? '3 3' : undefined} />;
      })}
    </g>
  );
  return (
    <div className={s.sim}>
      <div className={s.head}><h4>Luồng khí trong phòng máy: hành lang lạnh và hành lang nóng</h4><p>Bật từng lỗi hay biện pháp để thấy nhiệt độ khí vào máy chủ thay đổi. Số liệu là xu hướng minh họa, không phải đo đạc thật.</p></div>
      <div className={s.stage}>
        <svg viewBox="0 0 900 400" className={s.svg} role="group" aria-label="Mặt cắt phòng máy với CRAH, sàn nâng, hai dãy rack và hai hành lang">
          <Defs id="ai" />
          <rect x="24" y="30" width="856" height="300" rx="6" fill="none" stroke="var(--line)" />
          <rect x="24" y="30" width="856" height="62" fill="var(--beton-deep)" opacity="0.5" /><text x="150" y="52" className={s.tTiny}>Khoảng trần hồi khí nóng</text>
          <rect x="24" y="330" width="856" height="50" fill="var(--cooling-wash)" /><text x="560" y="372" className={s.tTiny}>Sàn nâng: khoảng rỗng chứa khí lạnh áp dương</text>
          <path d="M24 330H450M510 330H880" stroke="var(--draw)" strokeWidth="2" />
          <path d="M450 330H510" stroke="var(--cooling)" strokeWidth="3" strokeDasharray="3 4" />
          {tile && <path d="M690 330H740" stroke="var(--cooling)" strokeWidth="3" strokeDasharray="3 4" />}
          <g><rect x="24" y="110" width="90" height="220" rx="8" fill="url(#ai-g)" stroke="var(--primary-hi)" strokeWidth="1.8" filter="url(#ai-sh)" /><text x="69" y="210" className={s.tLabel}>CRAH</text><text x="69" y="226" className={s.tSub}>xuống sàn</text></g>
          {rack(330)}{rack(530)}
          <text x="380" y="122" className={s.tSub}>Rack</text><text x="580" y="122" className={s.tSub}>Rack</text>
          {cont && <><rect x="430" y="124" width="100" height="6" fill={COLD} opacity="0.85" /><path d="M430 130V330M530 130V330" stroke={COLD} strokeWidth="2" strokeDasharray="2 5" opacity="0.7" /><text x="480" y="112" className={s.tLabel} style={{ fill: COLD }}>che hành lang lạnh</text></>}
          <text x="480" y="318" className={s.tTiny} style={{ textAnchor: 'middle' }}>hành lang lạnh</text>
          <text x="250" y="318" className={s.tTiny} style={{ textAnchor: 'middle' }}>hành lang nóng</text>
          <text x="720" y="318" className={s.tTiny} style={{ textAnchor: 'middle' }}>hành lang nóng</text>
          {/* khí lạnh: CRAH xuống sàn nâng, lên qua ô sàn, qua rack */}
          <path d="M69 330V352H480V308" className={s.wireOn} style={glow(COLD)} />
          <path d="M470 250H330" className={s.wireOn} style={glow(COLD)} />
          <path d="M490 250H630" className={s.wireOn} style={glow(COLD)} />
          {/* khí nóng: ra hành lang nóng, lên trần, về CRAH */}
          <path d="M330 250H260V70H80V108" className={s.wireOn} style={glow(HOT)} />
          <path d="M630 250H720V62H58V108" className={s.wireOn} style={glow(HOT)} />
          {gap && <><path d="M326 152H436" className={s.wireOn} style={glow(HOT)} /><path d="M634 152H524" className={s.wireOn} style={glow(HOT)} /></>}
          {tile && <path d="M715 352V230" className={s.wireOn} style={glow(COLD)} />}
          {tile && <text x="715" y="222" className={s.tSub} style={{ fill: COLD }}>khí lạnh bị hao phí</text>}
          {[0, 1, 2].map((i) => (<g key={i}><rect x="414" y={150 + i * 60} width="14" height="40" rx="3" fill={sev(rows[i])} opacity="0.85" /></g>))}
        </svg>
      </div>
      <div className={s.controls} role="group" aria-label="Điều chỉnh">
        <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={gap} onClick={() => setGap(!gap)}>Thiếu tấm che trống (blanking panel)</button>
        <button type="button" className={`${s.pill} ${s.pillBad}`} aria-pressed={tile} onClick={() => setTile(!tile)}>Đặt ô sàn thoáng vào hành lang nóng</button>
        <button type="button" className={s.pill} aria-pressed={cont} onClick={() => setCont(!cont)}>Che hành lang lạnh (containment)</button>
      </div>
      <div className={s.readout}>
        {['Trên cùng', 'Giữa', 'Dưới cùng'].map((n, i) => (
          <div key={n} className={s.read} style={{ borderColor: sev(rows[i]) }}><span>Khí vào máy chủ, {n.toLowerCase()}</span><strong style={{ color: sev(rows[i]) }}>{rows[i]} °C</strong><span>{sevTxt(rows[i])}</span></div>
        ))}
      </div>
      <div className={`${s.verdict} ${Math.max(...rows) > 27 ? s.vBad : Math.max(...rows) > 25 ? s.vWarn : s.vOk}`}>
        {Math.max(...rows) > 27 ? 'Thiết bị ở trên cùng đang nhận khí quá nóng' : 'Khí vào máy chủ trong mức chấp nhận'}
        <span>
          {gap && 'Lỗ hổng trong rack cho khí nóng chui ngược về phía trước (hồi lưu), nên máy chủ phía trên hút lại chính khí nóng của mình. '}
          {tile && 'Ô sàn thoáng ở hành lang nóng đẩy khí lạnh vào chỗ không có thiết bị, vừa tốn quạt vừa làm rack thiếu khí lạnh. '}
          {cont && 'Che hành lang lạnh ngăn khí nóng trộn vào khí lạnh, nhờ vậy có thể tăng nhiệt độ cấp để tiết kiệm điện. '}
          {!gap && !tile && !cont && 'Không có che chắn nên khí nóng vòng qua đỉnh rack và trộn vào khí lạnh, thiết bị cao nhất thường nóng hơn. Ngưỡng khuyến nghị 27 °C tham khảo ASHRAE, cần kiểm chứng theo phiên bản.'}
        </span>
      </div>
      <div className={s.gap} />
    </div>
  );
}
