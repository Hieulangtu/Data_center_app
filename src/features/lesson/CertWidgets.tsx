import { useState } from 'react';
import { EXPLOIT, EXPOSURE, FIRST_PARAMS, IMPACT, SIM3_LEVELS, deadlines, imageHours, pcapTbPerDay, sim3Gaps, ssvc } from '../../lib/cert.ts';
import type { Exploit, Exposure, Impact, Priority } from '../../lib/cert.ts';
import { useSaved } from '../../lib/progress.ts';
import styles from './CertWidgets.module.css';

const EX: Record<Exploit, [string, string]> = { none: ['Chưa thấy', 'Không có bằng chứng khai thác, chưa có mã công khai'], poc: ['Có mã công khai', 'Có PoC hoặc cách khai thác ai cũng biết'], active: ['Đang bị khai thác', 'Có bằng chứng tấn công thật, ví dụ nằm trong danh mục KEV'] };
const XP: Record<Exposure, [string, string]> = { small: ['Nhỏ', 'Mạng cô lập, rất ít đường vào'], controlled: ['Có kiểm soát', 'Sau VPN, tường lửa, chỉ nội bộ'], open: ['Mở', 'Ra thẳng Internet'] };
const HI: Record<Impact, [string, string]> = { low: ['Thấp', 'Dịch vụ suy giảm nhẹ'], medium: ['Trung bình', 'Mất một chức năng thiết yếu'], high: ['Cao', 'Có thể gây thương tích nặng và hỏng chức năng thiết yếu'], 'very high': ['Rất cao', 'Chết người, hoặc tổ chức không làm được nhiệm vụ'] };
const OUT: Record<Priority, { t: string; d: string }> = {
  defer: { t: 'Hoãn (Defer)', d: 'Chưa cần vá lúc này. Ghi lại và xem lại khi có thông tin mới.' },
  scheduled: { t: 'Theo lịch (Scheduled)', d: 'Vá trong kỳ bảo trì thường lệ tiếp theo.' },
  'out-of-cycle': { t: 'Ngoài lịch (Out-of-Cycle)', d: 'Vá ở cơ hội sớm nhất, không chờ kỳ thường lệ, làm thêm giờ nếu cần.' },
  immediate: { t: 'Ngay lập tức (Immediate)', d: 'Dồn mọi nguồn lực để vá càng nhanh càng tốt, có thể phải dừng hoạt động thường ngày.' },
};
const PRESET: { t: string; v: [Exploit, Exposure, boolean, Impact] }[] = [
  { t: 'VPN biên, đang bị khai thác', v: ['active', 'open', true, 'high'] },
  { t: 'BMC trong mạng quản lý riêng, có PoC', v: ['poc', 'controlled', true, 'high'] },
  { t: 'Máy in văn phòng, chưa ai khai thác', v: ['none', 'controlled', false, 'low'] },
];

export function SsvcTree() {
  const [e, setE] = useState<Exploit>('poc');
  const [x, setX] = useState<Exposure>('open');
  const [a, setA] = useState(false);
  const [h, setH] = useState<Impact>('medium');
  const r = ssvc(e, x, a, h);
  return (
    <div className={`panel ${styles.w}`}>
      <p>Trả lời bốn câu về một lỗ hổng trên hệ thống của bạn. Kết quả là việc phải làm, không phải một con điểm.</p>
      <div className={styles.row}>{PRESET.map((p) => <button key={p.t} type="button" className={styles.chip} onClick={() => { setE(p.v[0]); setX(p.v[1]); setA(p.v[2]); setH(p.v[3]); }}>{p.t}</button>)}</div>
      <Choice q="Khai thác (Exploitation)" list={EXPLOIT} names={EX} v={e} set={setE} />
      <Choice q="Mức phơi bày của hệ thống (System Exposure)" list={EXPOSURE} names={XP} v={x} set={setX} />
      <Choice q="Kẻ tấn công tự động hóa được không (Automatable)" list={['no', 'yes'] as const} names={{ no: ['Không', 'Phải làm tay từng mục tiêu'], yes: ['Có', 'Quét và khai thác hàng loạt được'] }} v={a ? 'yes' : 'no'} set={(v) => setA(v === 'yes')} />
      <Choice q="Tác động tới con người và nhiệm vụ (Human Impact)" list={IMPACT} names={HI} v={h} set={setH} />
      <p className={styles.out} data-r={r} role="status"><strong>{OUT[r].t}</strong>{OUT[r].d}</p>
    </div>
  );
}
function Choice<T extends string>({ q, list, names, v, set }: { q: string; list: readonly T[]; names: Record<T, [string, string]>; v: T; set: (v: T) => void }) {
  return (
    <fieldset className={styles.q}>
      <legend>{q}</legend>
      <div className={styles.row}>{list.map((o) => <button key={o} type="button" className={styles.opt} aria-pressed={v === o} onClick={() => set(o)}>{names[o][0]}</button>)}</div>
      <small>{names[v][1]}</small>
    </fieldset>
  );
}

const noScores = (): Record<string, number> => ({});
export function Sim3Check() {
  const [v, setV] = useSaved<Record<string, number>>('cert:sim3', noScores);
  const gaps = sim3Gaps(v);
  return (
    <div className={`panel ${styles.w}`}>
      <p>Chấm đội của bạn (hoặc một đội giả định) theo 11 tham số bắt buộc khi xin vào FIRST. Vạch đậm là mức tối thiểu.</p>
      <ul className={styles.params}>
        {FIRST_PARAMS.map((p) => {
          const n = v[p.id] ?? 0;
          return (
            <li key={p.id} data-ok={n >= p.min}>
              <label htmlFor={`sim3-${p.id}`}><strong>{p.id} {p.vi}</strong> <span>({p.name})</span><small>{p.ask}</small></label>
              <div className={styles.scale} aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} data-on={i <= n} data-min={i === p.min} />)}</div>
              <select id={`sim3-${p.id}`} value={n} onChange={(e) => setV((s) => ({ ...s, [p.id]: Number(e.target.value) }))}>{SIM3_LEVELS.map((l, i) => <option key={l} value={i}>{i}: {l}</option>)}</select>
            </li>
          );
        })}
      </ul>
      <p className={styles.out} data-r={gaps.length ? 'out-of-cycle' : 'defer'} role="status">
        <strong>{11 - gaps.length}/11 tham số đạt mức tối thiểu</strong>
        {gaps.length ? `Làm trước: ${gaps.slice(0, 3).map((g) => `${g.id} ${g.vi.toLowerCase()} (thiếu ${g.gap} mức)`).join(', ')}. Từ mức 1 lên 2 là viết ra; từ 2 lên 3 là đưa người có thẩm quyền duyệt.` : 'Đủ ngưỡng tham số. FIRST còn yêu cầu hai thành viên bảo trợ và một buổi thăm đội.'}
      </p>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');
const local = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
export function ReportClock() {
  const [found, setFound] = useState(() => local(new Date()));
  const [i, setI] = useState({ serious: true, urgent: false, personal: false });
  const t = new Date(found);
  const ok = !Number.isNaN(t.getTime());
  return (
    <div className={`panel ${styles.w}`}>
      <p>Nhập giờ phát hiện và bản chất sự cố để thấy các mốc phải báo. Đồng hồ chạy từ lúc phát hiện, không phải từ lúc họp xong.</p>
      <label className={styles.when}>Thời điểm phát hiện <input type="datetime-local" value={found} onChange={(e) => setFound(e.target.value)} /></label>
      <div className={styles.checks}>
        {([['serious', 'Sự cố an ninh mạng nghiêm trọng'], ['urgent', 'Có dấu hiệu ảnh hưởng an ninh quốc gia, trật tự xã hội, hoặc hệ thống gián đoạn nghiêm trọng'], ['personal', 'Có dữ liệu cá nhân bị lộ, mất']] as const).map(([k, l]) => (
          <label key={k}><input type="checkbox" checked={i[k]} onChange={(e) => setI({ ...i, [k]: e.target.checked })} />{l}</label>
        ))}
      </div>
      {ok ? (
        <ol className={styles.clock}>
          {deadlines(t, i).map((d) => <li key={d.what} data-now={!!d.now}><strong>{d.now ? 'Ngay lập tức' : d.at.toLocaleString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</strong><span>{d.what}<small>{d.basis}</small></span></li>)}
        </ol>
      ) : <p>Nhập đủ ngày và giờ phát hiện để tính mốc.</p>}
      <p className={styles.soft}>Công cụ để luyện. Sự cố thật: pháp chế và trưởng đội xác định loại sự cố, nơi nhận và mẫu báo cáo.</p>
    </div>
  );
}

const DISKS = [{ id: 'hdd', t: 'Ổ quay SATA, khoảng 180 MB/s', v: 180 }, { id: 'ssd', t: 'SSD SATA, khoảng 480 MB/s', v: 480 }, { id: 'nvme', t: 'NVMe qua đầu chuyển, khoảng 1.000 MB/s', v: 1000 }];
const vn = (n: number, d = 1) => n.toLocaleString('vi-VN', { maximumFractionDigits: d });
export function EvidenceCalc() {
  const [d, setD] = useState({ tb: 8, disk: 'hdd', n: 4, par: 2, verify: true });
  const [c, setC] = useState({ gbps: 1, store: 100 });
  const one = imageHours(d.tb, DISKS.find((x) => x.id === d.disk)?.v ?? 180, d.verify);
  const total = one * Math.ceil(d.n / d.par);
  const day = pcapTbPerDay(c.gbps);
  const num = (v: string, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number(v) || lo));
  return (
    <div className={`panel ${styles.w}`}>
      <p><strong>Sao chép ổ đĩa</strong></p>
      <div className={styles.calc}>
        <label>Dung lượng mỗi ổ (TB)<input type="number" min={0.25} max={30} step={0.25} value={d.tb} onChange={(e) => setD({ ...d, tb: num(e.target.value, 0.25, 30) })} /></label>
        <label>Loại ổ<select value={d.disk} onChange={(e) => setD({ ...d, disk: e.target.value })}>{DISKS.map((x) => <option key={x.id} value={x.id}>{x.t}</option>)}</select></label>
        <label>Số ổ<input type="number" min={1} max={100} value={d.n} onChange={(e) => setD({ ...d, n: Math.round(num(e.target.value, 1, 100)) })} /></label>
        <label>Chép cùng lúc<input type="number" min={1} max={8} value={d.par} onChange={(e) => setD({ ...d, par: Math.round(num(e.target.value, 1, 8)) })} /></label>
      </div>
      <div className={styles.checks}><label><input type="checkbox" checked={d.verify} onChange={(e) => setD({ ...d, verify: e.target.checked })} />Đọc lại để kiểm tra mã băm</label></div>
      <p className={styles.calcOut} role="status">Mỗi ổ <strong>{vn(one)} giờ</strong>, cả lô <strong>{vn(total)} giờ</strong>{total > 24 && `, tức ${vn(total / 24)} ngày. Nên thu gói hiện vật trước`}.</p>
      <p><strong>Lưu toàn bộ gói tin</strong></p>
      <div className={styles.calc}>
        <label>Tải trung bình (Gbps)<input type="number" min={0.01} max={400} step={0.1} value={c.gbps} onChange={(e) => setC({ ...c, gbps: num(e.target.value, 0.01, 400) })} /></label>
        <label>Kho lưu (TB)<input type="number" min={1} max={100000} value={c.store} onChange={(e) => setC({ ...c, store: num(e.target.value, 1, 100000) })} /></label>
      </div>
      <p className={styles.calcOut} role="status">Mỗi ngày <strong>{vn(day)} TB</strong>, kho giữ được <strong>{vn(c.store / day)} ngày</strong>.{c.store / day < 7 && ' Quá ngắn so với thời gian kẻ tấn công nằm vùng: lưu nhật ký Zeek dài hạn, chỉ giữ gói tin ở điểm quan trọng.'}</p>
      <p className={styles.soft}>Tốc độ ổ là giá trị điển hình để ước lượng. Ổ hỏng, ổ gần đầy hoặc cổng USB chậm làm thời gian tăng nhiều lần.</p>
    </div>
  );
}
