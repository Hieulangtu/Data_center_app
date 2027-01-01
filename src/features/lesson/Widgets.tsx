import { useState } from 'react';
import { downtimeHours, formatDowntime, pue, dcie, KW_TO_BTUH, KW_PER_RT } from '../../lib/calc.ts';
import type { WidgetId } from '../../content/index.ts';
import { Power3, Battery, Airflow, ChwFlow, Cop, VoltDrop, ShortCircuit, PfCorrection, SubnetCalc, Oversub } from './CalcWidgets.tsx';
import { PriorityMatrix, RiskMatrix, RaidCalc, TcoCalc, GlossaryBox, PmPlanner, RackPlanner } from './OpsWidgets.tsx';
import { CriticalPath, ShiftStaffing } from './PlanWidgets.tsx';
import { EvidenceCalc, ReportClock, Sim3Check, SsvcTree } from './CertWidgets.tsx';
import { HouseLoad } from './HouseLoad.tsx';
import styles from './Widgets.module.css';

const nf = (n: number, d = 2) => (Number.isFinite(n) ? n.toLocaleString('vi-VN', { maximumFractionDigits: d }) : '-');

function Availability() {
  const [pct, setPct] = useState(99.99);
  const hours = downtimeHours(pct);
  const presets = [99, 99.9, 99.99, 99.999];
  return (
    <div className={styles.widget}>
      <h4>Máy tính độ sẵn sàng</h4>
      <label className={styles.field}>
        <span>Độ sẵn sàng (%)</span>
        <input type="number" step="0.001" min="0" max="100" value={pct} onChange={(e) => setPct(Number(e.target.value))} />
      </label>
      <div className={styles.presets}>
        {presets.map((p) => (
          <button key={p} type="button" className={styles.preset} aria-pressed={pct === p} onClick={() => setPct(p)}>
            {nf(p, 3)}%
          </button>
        ))}
      </div>
      <div className={styles.result}>
        <span className={styles.big}>{formatDowntime(hours)}</span>
        <span>ngừng tối đa mỗi năm</span>
      </div>
      <div className={styles.bar} aria-hidden="true">
        <div className={styles.barFill} style={{ width: `${Math.max(0.6, Math.min(100, (hours / 8760) * 100))}%` }} />
      </div>
      <p className={styles.formula}>Công thức: (1 − độ sẵn sàng) × 8.760 giờ</p>
    </div>
  );
}

function Pue() {
  const [it, setIt] = useState(800);
  const [total, setTotal] = useState(1200);
  const p = pue(total, it);
  const overhead = total - it;
  return (
    <div className={styles.widget}>
      <h4>Máy tính PUE</h4>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>Điện thiết bị IT (kW)</span>
          <input type="number" min="0" value={it} onChange={(e) => setIt(Number(e.target.value))} />
        </label>
        <label className={styles.field}>
          <span>Tổng điện cả data center (kW)</span>
          <input type="number" min="0" value={total} onChange={(e) => setTotal(Number(e.target.value))} />
        </label>
      </div>
      <div className={styles.result}>
        <span className={styles.big}>PUE {nf(p, 2)}</span>
        <span>DCiE {nf(dcie(total, it), 1)}% · phần phụ trợ {nf(overhead, 0)} kW</span>
      </div>
      {total < it && <p className={styles.warn}>Tổng điện không thể nhỏ hơn điện IT: PUE luôn từ 1 trở lên.</p>}
      <div className={styles.stack} aria-hidden="true">
        <div className={styles.stackIt} style={{ flex: Math.max(it, 0) }}>IT</div>
        <div className={styles.stackOv} style={{ flex: Math.max(overhead, 0) }}>Phụ trợ</div>
      </div>
    </div>
  );
}

type Scheme = 'N' | 'N+1' | '2N' | '2N+1';
const SCHEMES: Record<Scheme, { systems: number; units: number; need: number; note: string }> = {
  N: { systems: 1, units: 2, need: 2, note: 'Chỉ đủ dùng: không dự phòng.' },
  'N+1': { systems: 1, units: 3, need: 2, note: 'Một hệ, thêm một thiết bị dự phòng chung.' },
  '2N': { systems: 2, units: 2, need: 2, note: 'Hai hệ độc lập, mỗi hệ đủ toàn tải.' },
  '2N+1': { systems: 2, units: 3, need: 2, note: 'Hai hệ độc lập, mỗi hệ còn thêm một thiết bị dự phòng.' },
};

function Redundancy() {
  const [scheme, setScheme] = useState<Scheme>('N+1');
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const cfg = SCHEMES[scheme];
  const key = (s: number, u: number) => `${s}-${u}`;
  const pick = (s: Scheme) => { setScheme(s); setFailed({}); };
  const systemsOk = Array.from({ length: cfg.systems }, (_, s) => {
    const working = Array.from({ length: cfg.units }, (_, u) => !failed[key(s, u)]).filter(Boolean).length;
    return working >= cfg.need;
  });
  const alive = systemsOk.some(Boolean);
  const failedCount = Object.values(failed).filter(Boolean).length;
  return (
    <div className={styles.widget}>
      <h4>Thử làm hỏng thiết bị</h4>
      <div className={styles.presets} role="group" aria-label="Chọn kiểu dự phòng">
        {(Object.keys(SCHEMES) as Scheme[]).map((s) => (
          <button key={s} type="button" className={styles.preset} aria-pressed={scheme === s} onClick={() => pick(s)}>{s}</button>
        ))}
      </div>
      <p className={styles.formula}>{cfg.note} Giả định tải cần {cfg.need} UPS chạy cùng lúc trong một hệ.</p>
      <div className={styles.systems}>
        {Array.from({ length: cfg.systems }, (_, s) => (
          <div key={s} className={`${styles.system} ${systemsOk[s] ? '' : styles.systemDown}`}>
            <span className={styles.sysLabel}>{cfg.systems > 1 ? `Hệ ${s === 0 ? 'A' : 'B'}` : 'Hệ'}{systemsOk[s] ? ' đủ tải' : ' không đủ tải'}</span>
            <div className={styles.units}>
              {Array.from({ length: cfg.units }, (_, u) => {
                const bad = !!failed[key(s, u)];
                return (
                  <button
                    key={u}
                    type="button"
                    className={`${styles.unit} ${bad ? styles.unitBad : ''}`}
                    aria-pressed={bad}
                    aria-label={`UPS ${u + 1} ${cfg.systems > 1 ? `hệ ${s === 0 ? 'A' : 'B'} ` : ''}${bad ? 'đã hỏng' : 'đang chạy'}`}
                    onClick={() => setFailed((f) => ({ ...f, [key(s, u)]: !f[key(s, u)] }))}
                  >
                    <span>UPS {u + 1}</span>
                    <span>{bad ? 'HỎNG' : 'chạy'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className={`${styles.verdict} ${alive ? styles.ok : styles.bad}`} role="status">
        {alive ? 'Tải vẫn được cấp điện' : 'MẤT TẢI'}
        <span>{failedCount} thiết bị hỏng. Bấm vào thiết bị để làm hỏng hoặc sửa lại.</span>
      </div>
      <p className={styles.formula}>Mô hình đơn giản, bỏ qua tủ phân phối chung. Trong thực tế, một tủ phân phối dùng chung vẫn có thể là điểm lỗi duy nhất.</p>
    </div>
  );
}

function Units() {
  const [kw, setKw] = useState(100);
  return (
    <div className={styles.widget}>
      <h4>Đổi đơn vị công suất lạnh</h4>
      <label className={styles.field}>
        <span>Công suất (kW)</span>
        <input type="number" min="0" value={kw} onChange={(e) => setKw(Number(e.target.value))} />
      </label>
      <div className={styles.result}>
        <span className={styles.big}>{nf(kw * KW_TO_BTUH, 0)} BTU/h</span>
        <span>{nf(kw / KW_PER_RT, 1)} tấn lạnh (RT)</span>
      </div>
      <p className={styles.formula}>1 kW ≈ 3.412 BTU/h; 1 RT ≈ 3,517 kW ≈ 12.000 BTU/h.</p>
    </div>
  );
}

export function Widget({ id }: { id: WidgetId }) {
  if (id === 'availability') return <Availability />;
  if (id === 'pue') return <Pue />;
  if (id === 'redundancy') return <Redundancy />;
  if (id === 'power3') return <Power3 />;
  if (id === 'battery') return <Battery />;
  if (id === 'airflow') return <Airflow />;
  if (id === 'chwflow') return <ChwFlow />;
  if (id === 'cop') return <Cop />;
  if (id === 'voltdrop') return <VoltDrop />;
  if (id === 'scc') return <ShortCircuit />;
  if (id === 'pfc') return <PfCorrection />;
  if (id === 'subnet') return <SubnetCalc />;
  if (id === 'oversub') return <Oversub />;
  if (id === 'priority') return <PriorityMatrix />;
  if (id === 'risk') return <RiskMatrix />;
  if (id === 'raid') return <RaidCalc />;
  if (id === 'tco') return <TcoCalc />;
  if (id === 'glossary') return <GlossaryBox />;
  if (id === 'pmplan') return <PmPlanner />;
  if (id === 'cpm') return <CriticalPath />;
  if (id === 'shiftstaff') return <ShiftStaffing />;
  if (id === 'evidencecalc') return <EvidenceCalc />;
  if (id === 'ssvc') return <SsvcTree />;
  if (id === 'sim3') return <Sim3Check />;
  if (id === 'reportclock') return <ReportClock />;
  if (id === 'houseload') return <HouseLoad />;
  if (id === 'rackplan') return <RackPlanner />;
  return <Units />;
}
