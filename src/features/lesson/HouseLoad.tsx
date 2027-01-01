// Máy tính chọn dây và aptomat cho một nhánh trong nhà.
import { useState } from 'react';
import s from './Sim.module.css';
import { MARGIN, sizeBranch } from '../../lib/homeElec.ts';

/** Công suất điển hình để bấm nhanh; luôn đọc nhãn thiết bị thật */
const PRESETS = [
  { name: 'Đèn cả tầng', w: 400, cos: 0.9 },
  { name: 'Ổ cắm phòng ngủ', w: 1500, cos: 0.9 },
  { name: 'Bình nóng lạnh', w: 2500, cos: 1 },
  { name: 'Điều hòa 12000 BTU', w: 1200, cos: 0.85 },
  { name: 'Bếp từ đôi', w: 4000, cos: 1 },
  { name: 'Máy bơm 750 W', w: 1000, cos: 0.75 },
];

const nf = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

export function HouseLoad() {
  const [powerW, setPower] = useState(2500);
  const [cosPhi, setCos] = useState(1);
  const [lengthM, setLen] = useState(15);
  const r = sizeBranch({ powerW, cosPhi, lengthM });
  return (
    <figure className={s.sim}>
      <div className={s.head}>
        <h4>Chọn dây và aptomat cho một nhánh</h4>
        <p>Nhà một pha 220 V, dây đồng bọc PVC luồn ống. Sụt áp tối đa 3%.</p>
      </div>
      <div className={s.controls} role="group" aria-label="Thiết bị mẫu">
        {PRESETS.map((p) => (<button key={p.name} type="button" className={s.pill} aria-pressed={powerW === p.w && cosPhi === p.cos} onClick={() => { setPower(p.w); setCos(p.cos); }}>{p.name}</button>))}
      </div>
      <div className={s.slider}>
        <label>Công suất: <strong>{powerW.toLocaleString('vi-VN')} W</strong>
          <input type="range" min={100} max={9000} step={100} value={powerW} onChange={(e) => setPower(+e.target.value)} />
        </label>
        <label>Hệ số công suất cos φ: <strong>{nf(cosPhi)}</strong>
          <input type="range" min={0.6} max={1} step={0.05} value={cosPhi} onChange={(e) => setCos(+e.target.value)} />
        </label>
        <label>Chiều dài từ tủ đến thiết bị: <strong>{lengthM} m</strong>
          <input type="range" min={5} max={80} step={5} value={lengthM} onChange={(e) => setLen(+e.target.value)} />
        </label>
      </div>
      <div className={s.readout} aria-live="polite">
        <div className={s.read}><span>Dòng làm việc</span><strong>{nf(r.currentA)} A</strong><small>P / (220 x cos φ)</small></div>
        <div className={s.read}><span>Aptomat</span><strong>{r.breakerA ? `${r.breakerA} A` : '-'}</strong><small>Ít nhất bằng dòng x {MARGIN.toLocaleString('vi-VN')}</small></div>
        <div className={s.read}><span>Dây đồng</span><strong>{r.wireMm2 ? `${nf(r.wireMm2)} mm²` : '-'}</strong><small>Mỗi lõi, dây nối đất cùng cỡ</small></div>
        <div className={s.read}><span>Sụt áp</span><strong>{r.dropPct !== null ? `${nf(r.dropPct)}%` : '-'}</strong><small>Cả đi và về</small></div>
      </div>
      <div className={`${s.verdict} ${r.wireMm2 === null ? s.vBad : r.upsizedForDrop ? s.vWarn : s.vOk}`}>
        {r.wireMm2 === null ? <>Vượt phạm vi của công cụ<span>Tải quá lớn hoặc đường dây quá dài cho một nhánh một pha. Cần tính toán thiết kế riêng.</span></>
          : r.upsizedForDrop ? <>Phải tăng cỡ dây vì sụt áp<span>Dòng điện cho phép đủ với dây nhỏ hơn, nhưng đường dây dài làm điện áp cuối tụt quá 3%.</span></>
            : <>Đủ theo dòng và sụt áp<span>Giá trị thiên về an toàn để học. Làm thật phải tra catalogue hãng dây, số dây trong ống và nhiệt độ nơi đi dây.</span></>}
      </div>
    </figure>
  );
}
