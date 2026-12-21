import { useMemo, useState } from 'react';
import { computeCpm } from '../../lib/cpm.ts';
import type { CpmTask as Task } from '../../lib/cpm.ts';
import base from './OpsWidgets.module.css';
import styles from './PlanWidgets.module.css';

/* ---------- Đường găng (critical path) của một dự án mẫu ---------- */

const PROJECT: Task[] = [
  { id: 'A', name: 'Khảo sát hiện trạng', dur: 3, pre: [] },
  { id: 'B', name: 'Mua UPS mới (đặt hàng và giao)', dur: 20, pre: ['A'] },
  { id: 'C', name: 'Chuẩn bị nền, cáp, tủ phân phối', dur: 7, pre: ['A'] },
  { id: 'D', name: 'Duyệt thay đổi (CAB) và cửa sổ bảo trì', dur: 5, pre: ['A'] },
  { id: 'E', name: 'Lắp đặt UPS', dur: 5, pre: ['B', 'C'] },
  { id: 'F', name: 'Chạy thử không tải và có tải giả', dur: 2, pre: ['E'] },
  { id: 'G', name: 'Chuyển tải trong cửa sổ bảo trì', dur: 1, pre: ['F', 'D'] },
  { id: 'H', name: 'Nghiệm thu và hồ sơ hoàn công', dur: 3, pre: ['G'] },
];

export function CriticalPath() {
  const [dur, setDur] = useState<Record<string, number>>(() => Object.fromEntries(PROJECT.map((t) => [t.id, t.dur])));
  const tasks = useMemo(() => PROJECT.map((t) => ({ ...t, dur: dur[t.id] ?? t.dur })), [dur]);
  const { rows, total } = useMemo(() => computeCpm(tasks), [tasks]);
  const critical = rows.filter((r) => r.slack === 0);
  const set = (id: string, v: number) => setDur((d) => ({ ...d, [id]: Math.max(1, Math.min(60, Math.round(v) || 1)) }));
  return (
    <div className={base.widget}>
      <h4>Đường găng: việc nào làm chậm cả dự án</h4>
      <p className={base.help}>Dự án mẫu: thay một UPS trong cơ sở đang chạy. Đổi số ngày của từng việc và xem đường găng (các thanh màu đỏ) thay đổi thế nào. Việc nằm trên đường găng mà trễ một ngày thì cả dự án trễ một ngày; việc ngoài đường găng có "độ trễ cho phép" (slack).</p>
      <div className={styles.cpmWrap}>
        <table className={styles.cpmTable}>
          <thead>
            <tr><th scope="col">Việc</th><th scope="col">Ngày</th><th scope="col">Sau việc</th><th scope="col">Bắt đầu sớm</th><th scope="col">Slack</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={r.slack === 0 ? styles.crit : undefined}>
                <th scope="row"><span className={styles.tid}>{r.id}</span> {r.name}</th>
                <td><input type="number" min={1} max={60} value={dur[r.id] ?? r.dur} onChange={(e) => set(r.id, Number(e.target.value))} aria-label={`Số ngày của việc ${r.id}`} /></td>
                <td>{r.pre.length ? r.pre.join(', ') : '-'}</td>
                <td>{r.es}</td>
                <td>{r.slack}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={styles.gantt} role="img" aria-label={`Biểu đồ Gantt, tổng thời gian ${total} ngày`}>
          {rows.map((r) => (
            <div key={r.id} className={styles.gRow}>
              <span className={styles.gLabel}>{r.id}</span>
              <div className={styles.gTrack}>
                <div className={`${styles.gBar} ${r.slack === 0 ? styles.gCrit : ''}`} style={{ left: `${(r.es / total) * 100}%`, width: `${(r.dur / total) * 100}%` }} />
                {r.slack > 0 && <div className={styles.gSlack} style={{ left: `${(r.ef / total) * 100}%`, width: `${(r.slack / total) * 100}%` }} />}
              </div>
            </div>
          ))}
          <div className={styles.gAxis}><span>0</span><span>{Math.round(total / 2)}</span><span>{total} ngày</span></div>
        </div>
      </div>
      <div className={`${base.verdict} ${base.verdictOk}`}>
        <strong>Tổng thời gian: {total} ngày</strong>
        <span>Đường găng: {critical.map((r) => r.id).join(' → ')}. Muốn rút ngắn dự án phải rút ngắn việc trên đường này; tăng người cho việc ngoài đường găng không giúp gì.</span>
      </div>
    </div>
  );
}

/* ---------- Số người cần cho một vị trí trực 24/7 ---------- */

export function ShiftStaffing() {
  const [posts, setPosts] = useState(1);
  const [shiftH, setShiftH] = useState(8);
  const [daysWeek, setDaysWeek] = useState(5);
  const [leave, setLeave] = useState(12);
  const [holidays, setHolidays] = useState(11);
  const [sick, setSick] = useState(10);
  const need = useMemo(() => {
    const shiftsNeeded = (24 / shiftH) * 365 * posts;
    const base = Math.round((365 / 7) * daysWeek);
    const avail = Math.max(1, base - leave - holidays - sick);
    const fte = shiftsNeeded / avail;
    const weekH = (daysWeek * shiftH);
    return { shiftsNeeded, base, avail, fte, weekH, people: Math.ceil(fte) };
  }, [posts, shiftH, daysWeek, leave, holidays, sick]);
  const over = need.weekH > 48;
  const num = (v: number, set: (n: number) => void, min: number, max: number, label: string) => (
    <label className={styles.f}><span>{label}</span><input type="number" min={min} max={max} value={v} onChange={(e) => set(Math.max(min, Math.min(max, Number(e.target.value) || min)))} /></label>
  );
  return (
    <div className={base.widget}>
      <h4>Bao nhiêu người cho một vị trí trực 24/7?</h4>
      <p className={base.help}>Một vị trí trực liên tục phải có người ngồi 8.760 giờ mỗi năm, nhưng một người không thể làm hết số ngày đó vì ngày nghỉ tuần, nghỉ phép, lễ, ốm và đào tạo. Đổi các số dưới đây theo quy định và thực tế của công ty.</p>
      <div className={styles.fields}>
        {num(posts, setPosts, 1, 10, 'Số vị trí trực cùng lúc')}
        <label className={styles.f}>
          <span>Độ dài ca</span>
          <select value={shiftH} onChange={(e) => setShiftH(Number(e.target.value))}>
            <option value={8}>8 giờ (3 ca)</option>
            <option value={12}>12 giờ (2 ca)</option>
          </select>
        </label>
        {num(daysWeek, setDaysWeek, 3, 6, 'Ngày làm mỗi tuần')}
        {num(leave, setLeave, 0, 30, 'Ngày phép năm')}
        {num(holidays, setHolidays, 0, 20, 'Ngày lễ được nghỉ')}
        {num(sick, setSick, 0, 30, 'Ốm, đào tạo, họp (ngày)')}
      </div>
      <div className={`${base.verdict} ${over ? base.verdictWarn : base.verdictOk}`}>
        <strong>Cần khoảng {need.fte.toFixed(1)} người, tức {need.people} người</strong>
        <span>{need.shiftsNeeded.toFixed(0)} ca cần phủ mỗi năm; mỗi người làm được khoảng {need.avail} ca (nền {need.base} ngày, trừ phép, lễ, ốm). Mỗi tuần làm {need.weekH} giờ.{over ? ' Vượt 48 giờ mỗi tuần, cần đối chiếu quy định về thời giờ làm việc và làm thêm giờ ở địa phương.' : ''}</span>
      </div>
      <p className={base.help}>Đây là phép tính cơ bản, chưa tính thời gian giao ca chồng nhau, người dự phòng khi nghỉ đột xuất, hay chuẩn nghỉ giữa các ca. Số ngày lễ và giờ làm tối đa theo luật lao động hiện hành: cần đối chiếu.</p>
    </div>
  );
}
