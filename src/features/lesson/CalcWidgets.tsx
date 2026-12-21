import { useState } from 'react';
import { threePhaseKw, threePhaseKva, airflowM3h, waterFlowM3h, batteryMinutes, KW_PER_RT, KW_TO_BTUH, cop, kwPerRt, eer, voltDrop3ph, transformerIn, shortCircuitKa, kvarToCorrect, parseSubnet, oversubscription } from '../../lib/calc.ts';
import styles from './Widgets.module.css';

const nf = (n: number, d = 1) => (Number.isFinite(n) ? n.toLocaleString('vi-VN', { maximumFractionDigits: d }) : '-');

function Num({ label, value, set, step, min }: { label: string; value: number; set: (n: number) => void; step?: number; min?: number }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input type="number" min={min ?? 0} step={step ?? 1} value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );
}

export function Power3() {
  const [v, setV] = useState(400);
  const [a, setA] = useState(100);
  const [pf, setPf] = useState(0.95);
  const kw = threePhaseKw(v, a, pf);
  const kva = threePhaseKva(v, a);
  return (
    <div className={styles.widget}>
      <h4>Máy tính công suất điện ba pha</h4>
      <div className={styles.row}>
        <Num label="Điện áp dây (V)" value={v} set={setV} />
        <Num label="Dòng điện mỗi pha (A)" value={a} set={setA} />
        <Num label="Hệ số công suất (cosφ)" value={pf} set={setPf} step={0.01} />
      </div>
      <div className={styles.row}>
        <div className={styles.result}><span className={styles.big}>{nf(kw)} kW</span><span>công suất thực: phần thật sự làm việc và sinh nhiệt</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(kva)} kVA</span><span>công suất biểu kiến: phần mà dây, UPS, máy biến áp phải chịu</span></div>
      </div>
      <p className={styles.formula}>kW = √3 × U × I × cosφ / 1000. kVA = √3 × U × I / 1000. Cầu dao nên chọn sao cho dòng làm việc liên tục không vượt khoảng 80% định mức (quy tắc thông dụng, cần kiểm chứng theo tiêu chuẩn của bạn): với dòng này cần CB từ {nf(a / 0.8, 0)} A trở lên.</p>
    </div>
  );
}

export function Battery() {
  const [strings, setStrings] = useState(2);
  const [ah, setAh] = useState(100);
  const [volts, setVolts] = useState(480);
  const [load, setLoad] = useState(100);
  const [eff, setEff] = useState(0.95);
  const min = batteryMinutes(strings, ah, volts, 0.8, load, eff);
  return (
    <div className={styles.widget}>
      <h4>Ước lượng thời gian chạy ắc quy</h4>
      <div className={styles.row}>
        <Num label="Số dãy ắc quy song song" value={strings} set={setStrings} />
        <Num label="Dung lượng mỗi dãy (Ah)" value={ah} set={setAh} />
        <Num label="Điện áp thanh DC (V)" value={volts} set={setVolts} />
        <Num label="Tải của UPS (kW)" value={load} set={setLoad} />
        <Num label="Hiệu suất nghịch lưu" value={eff} set={setEff} step={0.01} />
      </div>
      <div className={styles.result}><span className={styles.big}>{nf(min, 0)} phút</span><span>ước lượng lý tưởng, ắc quy mới, nhiệt độ phòng đúng</span></div>
      <p className={styles.warn}>Thực tế ngắn hơn: ắc quy xả càng nhanh thì lấy ra được càng ít điện (hiệu ứng Peukert), ắc quy cũ mất dần dung lượng, và phần lớn UPS bảo vệ không xả hết 100%. Luôn dùng bảng thời gian chạy của hãng cho từng mức tải. Công thức dùng ở đây: năng lượng × 80% khả dụng × hiệu suất ÷ tải.</p>
    </div>
  );
}

export function Airflow() {
  const [kw, setKw] = useState(10);
  const [dt, setDt] = useState(12);
  const m3h = airflowM3h(kw, dt);
  return (
    <div className={styles.widget}>
      <h4>Lưu lượng gió cần cho một rack</h4>
      <div className={styles.row}>
        <Num label="Tải nhiệt của rack (kW)" value={kw} set={setKw} />
        <Num label="Chênh nhiệt độ khí vào và ra (K)" value={dt} set={setDt} />
      </div>
      <div className={styles.row}>
        <div className={styles.result}><span className={styles.big}>{nf(m3h, 0)} m³/h</span><span>khoảng {nf(m3h * 0.5886, 0)} CFM</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(kw * KW_TO_BTUH, 0)} BTU/h</span><span>khoảng {nf(kw / KW_PER_RT, 2)} RT</span></div>
      </div>
      <p className={styles.formula}>Lưu lượng = kW × 3600 / (1,2 × 1,005 × ΔT). Rack nóng hơn hoặc ΔT nhỏ hơn thì cần nhiều gió hơn. Nếu gió cấp ít hơn mức máy chủ hút, máy chủ hút khí nóng từ phía sau về: đó là hồi lưu.</p>
    </div>
  );
}

export function ChwFlow() {
  const [kw, setKw] = useState(1000);
  const [dt, setDt] = useState(5);
  const m3h = waterFlowM3h(kw, dt);
  return (
    <div className={styles.widget}>
      <h4>Lưu lượng nước lạnh cho một tải nhiệt</h4>
      <div className={styles.row}>
        <Num label="Tải nhiệt (kW)" value={kw} set={setKw} />
        <Num label="Chênh nhiệt độ nước hồi và cấp (K)" value={dt} set={setDt} />
      </div>
      <div className={styles.row}>
        <div className={styles.result}><span className={styles.big}>{nf(m3h, 0)} m³/h</span><span>khoảng {nf((m3h * 1000) / 3600, 1)} lít/giây</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(kw / KW_PER_RT, 0)} RT</span><span>1 RT khoảng 3,517 kW</span></div>
      </div>
      <p className={styles.formula}>Lưu lượng = kW × 3,6 / (4,186 × ΔT). ΔT nhỏ thì cần nhiều nước hơn, bơm tốn điện hơn. Nếu ΔT thực tế thấp hơn thiết kế (hiện tượng "ΔT thấp"), hệ thống đang bơm nhiều hơn mức cần thiết.</p>
    </div>
  );
}

export function Cop() {
  const [q, setQ] = useState(1000);
  const [p, setP] = useState(180);
  return (
    <div className={styles.widget}>
      <h4>Hiệu suất làm lạnh: COP, kW/RT, EER</h4>
      <div className={styles.row}>
        <Num label="Công suất lạnh tạo ra (kW)" value={q} set={setQ} />
        <Num label="Điện tiêu thụ của chiller (kW)" value={p} set={setP} />
      </div>
      <div className={styles.row}>
        <div className={styles.result}><span className={styles.big}>{nf(cop(q, p), 2)}</span><span>COP: càng cao càng tốt</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(kwPerRt(q, p), 3)} kW/RT</span><span>càng thấp càng tốt</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(eer(q, p), 1)}</span><span>EER (BTU/h trên W)</span></div>
      </div>
      <p className={styles.formula}>COP = kW lạnh / kW điện. kW/RT = kW điện / (kW lạnh / 3,517). EER = COP × 3,412. Nhiệt phải xả ở bình ngưng = công suất lạnh + công suất điện của máy nén: với ví dụ này là {nf(q + p, 0)} kW, và tháp giải nhiệt phải gánh số đó.</p>
    </div>
  );
}

export function VoltDrop() {
  const [a, setA] = useState(200);
  const [l, setL] = useState(100);
  const [s, setS] = useState(95);
  const [v, setV] = useState(400);
  const [pf, setPf] = useState(0.9);
  const dv = voltDrop3ph(a, l, s, 0.0225, 0.08, pf);
  const pct = (dv / v) * 100;
  return (
    <div className={styles.widget}>
      <h4>Sụt áp trên cáp đồng ba pha</h4>
      <div className={styles.row}>
        <Num label="Dòng tải (A)" value={a} set={setA} />
        <Num label="Chiều dài cáp (m)" value={l} set={setL} />
        <Num label="Tiết diện mỗi pha (mm²)" value={s} set={setS} />
        <Num label="Điện áp dây (V)" value={v} set={setV} />
        <Num label="cosφ" value={pf} set={setPf} step={0.01} />
      </div>
      <div className={styles.result}><span className={styles.big}>{nf(dv, 1)} V ({nf(pct, 2)}%)</span><span>{pct <= 3 ? 'trong mức thông dụng cho nhánh cấp tải' : pct <= 5 ? 'hơi cao, cần xem tiêu chuẩn áp dụng' : 'cao, nên tăng tiết diện hoặc rút ngắn tuyến'}</span></div>
      <p className={styles.formula}>ΔU = √3 × I × L × (R·cosφ + X·sinφ). Giả định cáp đồng: ρ = 0,0225 Ω·mm²/m ở nhiệt độ làm việc, X = 0,08 Ω/km (giá trị thông dụng, cần kiểm chứng theo cáp thực tế). Giới hạn sụt áp cho phép do tiêu chuẩn và thiết kế quy định, thường vài phần trăm. Công thức này chưa tính hệ số hiệu chỉnh nhiệt độ và cách lắp đặt.</p>
    </div>
  );
}

export function ShortCircuit() {
  const [kva, setKva] = useState(1600);
  const [v, setV] = useState(400);
  const [z, setZ] = useState(6);
  const inA = transformerIn(kva, v);
  const isc = shortCircuitKa(kva, v, z);
  return (
    <div className={styles.widget}>
      <h4>Dòng định mức và dòng ngắn mạch của máy biến áp</h4>
      <div className={styles.row}>
        <Num label="Công suất MBA (kVA)" value={kva} set={setKva} />
        <Num label="Điện áp thứ cấp (V)" value={v} set={setV} />
        <Num label="Điện áp ngắn mạch %Z" value={z} set={setZ} step={0.1} />
      </div>
      <div className={styles.row}>
        <div className={styles.result}><span className={styles.big}>{nf(inA, 0)} A</span><span>dòng định mức thứ cấp</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(isc, 1)} kA</span><span>dòng ngắn mạch tối đa gần đầu cực</span></div>
      </div>
      <p className={styles.formula}>In = kVA × 1000 / (√3 × U). Isc ≈ In / (%Z / 100), coi lưới phía trung thế rất mạnh. Mọi thiết bị đặt ở tủ hạ thế chính phải chịu được dòng này (khả năng cắt Icu của máy cắt, độ bền nhiệt và điện động của thanh cái). Dòng thực tế thấp hơn một chút do trở kháng lưới và cáp. Hai MBA chạy song song thì dòng ngắn mạch cộng lại.</p>
    </div>
  );
}

export function PfCorrection() {
  const [p, setP] = useState(500);
  const [pf1, setPf1] = useState(0.8);
  const [pf2, setPf2] = useState(0.95);
  const kvar = kvarToCorrect(p, pf1, pf2);
  return (
    <div className={styles.widget}>
      <h4>Bù hệ số công suất</h4>
      <div className={styles.row}>
        <Num label="Công suất thực P (kW)" value={p} set={setP} />
        <Num label="cosφ hiện tại" value={pf1} set={setPf1} step={0.01} />
        <Num label="cosφ mục tiêu" value={pf2} set={setPf2} step={0.01} />
      </div>
      <div className={styles.row}>
        <div className={styles.result}><span className={styles.big}>{nf(kvar, 0)} kvar</span><span>công suất tụ bù cần thêm</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(p / pf1, 0)} → {nf(p / pf2, 0)} kVA</span><span>công suất biểu kiến trước và sau khi bù</span></div>
      </div>
      <p className={styles.formula}>Qc = P × (tanφ1 − tanφ2). Bù xong, cùng một máy biến áp và dây dẫn tải được nhiều kW hơn. Máy chủ hiện đại đã có PFC nên cosφ đã cao, phần cần bù thường nằm ở động cơ bơm, quạt, chiller không dùng biến tần. Tụ bù trên lưới có hài phải dùng cuộn kháng chặn hài, tránh cộng hưởng.</p>
    </div>
  );
}

export function SubnetCalc() {
  const [ip, setIp] = useState('10.20.30.77');
  const [prefix, setPrefix] = useState(26);
  const r = parseSubnet(ip, prefix);
  const bits = r ? r.binary.replace(/\./g, '') : '';
  return (
    <div className={styles.widget}>
      <h4>Máy tính mạng con IPv4</h4>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>Địa chỉ IPv4</span>
          <input type="text" inputMode="decimal" value={ip} onChange={(e) => setIp(e.target.value)} aria-invalid={!r} />
        </label>
        <Num label="Độ dài tiền tố (/n)" value={prefix} set={setPrefix} />
      </div>
      {r ? (
        <>
          <p className={styles.formula} style={{ fontFamily: 'monospace', fontSize: '0.95rem', letterSpacing: '0.02em' }}>
            {[...bits].map((c, i) => (
              <span key={i} style={{ color: i < prefix ? 'var(--network)' : 'var(--ink-soft)' }}>{c}{i % 8 === 7 && i < 31 ? '.' : ''}</span>
            ))}
            <br />
            <small>Phần màu là bit mạng ({prefix} bit đầu), phần xám là bit máy (host, {32 - prefix} bit cuối).</small>
          </p>
          <div className={styles.row}>
            <div className={styles.result}><span className={styles.big}>{r.network}/{prefix}</span><span>địa chỉ mạng</span></div>
            <div className={styles.result}><span className={styles.big}>{r.broadcast}</span><span>địa chỉ broadcast</span></div>
            <div className={styles.result}><span className={styles.big}>{nf(r.hosts, 0)}</span><span>máy dùng được</span></div>
          </div>
          <div className={styles.row}>
            <div className={styles.result}><span className={styles.big}>{r.first} - {r.last}</span><span>dải máy dùng được</span></div>
            <div className={styles.result}><span className={styles.big}>{r.mask}</span><span>subnet mask</span></div>
            <div className={styles.result}><span className={styles.big}>{r.wildcard}</span><span>wildcard mask (dùng trong ACL và OSPF)</span></div>
          </div>
        </>
      ) : (
        <p className={styles.warn}>Địa chỉ hoặc độ dài tiền tố không hợp lệ. Nhập dạng 192.168.1.10 và số từ 0 đến 32.</p>
      )}
    </div>
  );
}

export function Oversub() {
  const [dp, setDp] = useState(48);
  const [dg, setDg] = useState(25);
  const [up, setUp] = useState(6);
  const [ug, setUg] = useState(100);
  const ratio = oversubscription(dp, dg, up, ug);
  return (
    <div className={styles.widget}>
      <h4>Tỷ lệ quá tải của switch leaf</h4>
      <div className={styles.row}>
        <Num label="Số cổng xuống server" value={dp} set={setDp} />
        <Num label="Tốc độ mỗi cổng xuống (Gb/s)" value={dg} set={setDg} />
        <Num label="Số cổng lên spine" value={up} set={setUp} />
        <Num label="Tốc độ mỗi cổng lên (Gb/s)" value={ug} set={setUg} />
      </div>
      <div className={styles.row}>
        <div className={styles.result}><span className={styles.big}>{nf(dp * dg, 0)} Gb/s</span><span>băng thông xuống server</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(up * ug, 0)} Gb/s</span><span>băng thông lên spine</span></div>
        <div className={styles.result}><span className={styles.big}>{nf(ratio, 2)} : 1</span><span>{ratio <= 1 ? 'không quá tải (non-blocking)' : ratio <= 3 ? 'mức thường gặp cho tải hỗn hợp' : 'cao, dễ nghẽn khi nhiều server cùng gửi'}</span></div>
      </div>
      <p className={styles.formula}>Tỷ lệ = (số cổng xuống × tốc độ) / (số cổng lên × tốc độ). Cụm tính toán AI hoặc lưu trữ tốc độ cao thường cần gần 1:1; cụm web hoặc ứng dụng thông thường chấp nhận 3:1 trở lên. Ngưỡng chấp nhận do thiết kế và tải thực tế quyết định.</p>
    </div>
  );
}
